/**
 * The uniform meets the works: strikes, disasters and the inquiries that follow.
 *
 *   disasters  an explosion at the pit, a fire at the mill, a blast at the chemical works (from
 *              the industry model): if you wear a uniform you are sent: mine rescue, the fire
 *              crew, the ambulance
 *   strikes    a closing trade in your town walks out: the police hold the gates; where there is
 *              no paid police, or it is not enough, soldiers are sent in aid of the civil power.
 *              Your own family may be on the picket line
 *   inquiries  a disaster with deaths, or a riot that went wrong, brings a public inquiry the
 *              next year: tell the truth and the law may change (safety rules, building codes,
 *              oversight of the police); protect the service and it may not
 *
 * At most one of these a year. Its own random stream.
 *
 * state.civilPower = { strikes: [y], inquiries: [y], pending: { kind, year, law, value, what } }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { INDUSTRIES, industryOfProfession, emergent, industryName } from '../industry/IndustryEngine.js';
import { townTrade, unionsLawful } from '../industry/Sync.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { enact, levelValue } from '../politics/Laws.js';
import { serviceOfJob } from './Uniformed.js';
import { personDies } from '../people/PeopleEngine.js';

const cc = (state) => state.character?.countryId ?? 'US';
const where = (state) => (cc(state) === 'US' ? null : cc(state));
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 3301) ^ (state.character.age * 487 + 0xc1e)) >>> 0);
const RELATION = { sibling: 'your sibling', father: 'your father', child: 'your child', spouse: 'your spouse', cousin: 'your cousin', friend: 'an old friend' };
const KIN_WORD = { sibling: { male: 'your brother', female: 'your sister' }, child: { male: 'your son', female: 'your daughter' }, spouse: { male: 'your husband', female: 'your wife' } };
const kinWord = (p) => KIN_WORD[p.relation]?.[p.gender] ?? RELATION[p.relation];

/** Your uniform, if any: police, fire, ems, or a soldier at home. */
function uniform(state) {
  const s = serviceOfJob(state.career?.job);
  if (s && s !== 'corrections') return s;
  const svc = state.military?.service;
  if (svc && !svc.deployedThisYear && !state.war?.active) return 'military';
  return null;
}
/** Someone close to you who works in that industry. */
function kinIn(state, industry) {
  return (state.people?.list ?? []).find((p) => p.alive && p.career?.professionId && RELATION[p.relation] && (p.relationship ?? 0) > 30 && industryOfProfession(p.career.professionId, state) === industry);
}

const RESCUE = {
  police: { title: 'Keep the Crowds Back', text: (I) => `The whole town has come to the gates of the ${I.name.toLowerCase()} works. You are to keep order while the rescuers work.`, options: [
    { id: 'order', label: '🛡️ Keep the families back from the gates', hint: 'Hard to look them in the eye' },
    { id: 'help', label: '⛑️ Leave the line and help carry the injured', hint: 'Against orders' },
  ] },
  fire: { title: 'Called to the Works', text: (I) => `Fire and collapse at the ${I.name.toLowerCase()} works. You are first in.`, options: [
    { id: 'in', label: '🚒 Go in after the trapped', hint: 'The most dangerous work there is' },
    { id: 'contain', label: '🧯 Contain it and wait for the specialists', hint: 'Safer; slower' },
  ] },
  ems: { title: 'Mass Casualties', text: (I) => `The injured from the ${I.name.toLowerCase()} works are coming out faster than the ambulances can take them.`, options: [
    { id: 'triage', label: '🏷️ Triage: the ones who can be saved first', hint: 'You will remember the ones you passed' },
    { id: 'every', label: '🚑 Work on everyone you reach', hint: 'Heart over arithmetic' },
  ] },
  military: { title: 'Troops to the Disaster', text: (I) => `Your unit has been turned out to help at the ${I.name.toLowerCase()} disaster: digging, carrying, guarding.`, options: [
    { id: 'dig', label: '⛏️ Dig with the rescue parties', hint: 'Hard and dangerous' },
    { id: 'guard', label: '🪖 Guard the site', hint: 'Orders are orders' },
  ] },
};

export const CivilPowerModule = {
  id: 'civilPower',
  order: 31.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    const me = uniform(state);
    const cp = (state.civilPower ??= { strikes: [], inquiries: [] });
    const y = yearNow(state);
    const rng = rngOf(state);
    if (state.prompts.some((p) => p.type.startsWith('civilPower.'))) return;
    // Last year's inquiry sits this year.
    if (cp.pending && cp.pending.year < y) {
      const p = cp.pending;
      delete cp.pending;
      if (me || p.involved) return void ctx.prompt({ type: 'civilPower.inquiry', icon: '⚖️', title: 'The Public Inquiry', text: `The inquiry into ${p.what} has called you to give evidence. The lawyers for ${p.blame} sit on one side; the families on the other.`, options: [
        { id: 'truth', label: '🗣️ Tell it as it happened', hint: 'The law may change; some will not forgive you' },
        { id: 'protect', label: '🤐 Protect the service and say little', hint: 'Safe for you' },
      ], data: p });
      return void inquiryVerdict(ctx, p, rng.chance(0.4));
    }
    if (!me || !state.industry) return;
    const events = (state.industry.yearEvents ?? []).filter((e) => e.cc === cc(state));
    const town = townTrade(state);
    // A disaster in the country; yours to attend if it is in your town's trade, or sometimes elsewhere.
    const d = events.find((e) => e.kind === 'disaster');
    if (d && (town?.id === d.industry || rng.chance(0.3))) {
      const I = INDUSTRIES[d.industry];
      const r = RESCUE[me];
      const kin = kinIn(state, d.industry);
      return void ctx.prompt({ type: 'civilPower.disaster', icon: '🚨', title: r.title, text: `${r.text(I)}${kin ? ` ${kin.firstName}, ${kinWord(kin)}, was on that shift.` : ''}`, options: r.options, data: { industry: d.industry, me, kin: kin?.id ?? null } });
    }
    // A strike in a closing trade in your town.
    const strikeLikely = town && INDUSTRIES[town.id].union >= 0.5 && town.jobs < -0.3;
    if ((me === 'police' || me === 'military') && strikeLikely && !cp.strikes.some((s) => y - s < 6) && rng.chance(0.2 * INDUSTRIES[town.id].union)) {
      cp.strikes = [...cp.strikes.slice(-5), y];
      const police = statuteIn(state, 'professionalPolice', cc(state));
      if (me === 'military' && police && rng.chance(0.7)) return; // the police hold it; the army stays in barracks
      const kin = kinIn(state, town.id);
      const lawful = unionsLawful(state);
      return void ctx.prompt({ type: 'civilPower.strike', icon: '🪧', title: me === 'military' ? 'In Aid of the Civil Power' : 'Sent to the Gates', text: `${lawful ? 'The men' : 'Men with no lawful union'} at the ${industryName(state, town.id).toLowerCase()} works have walked out against ${town.jobs < -0.5 ? 'the closure' : 'a cut in wages'}. ${me === 'military' ? `${police ? 'The police cannot hold them; your company' : 'There is no police force worth the name; your company'} has been sent in with fixed bayonets.` : 'You are sent to keep the gates open for the men still working.'}${kin ? ` ${kin.firstName}, ${kinWord(kin)}, is on the picket line.` : ''}`, options: [
        { id: 'firm', label: me === 'military' ? '🪖 Clear the road as ordered' : '🛡️ Keep the gates open', hint: 'Duty; the town will remember' },
        { id: 'soft', label: '🤝 Keep it calm: talk, give ground, no charges', hint: 'Your officers may not like it' },
        ...(kin ? [{ id: 'kin', label: `👋 Find ${kin.firstName} and warn them off`, hint: 'Family first' }] : []),
      ], data: { me, industry: town.id, kin: kin?.id ?? null, lawful } });
    }
  },
  resolvers: {
    disaster(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const job = state.career?.job;
      const I = INDUSTRIES[data.industry];
      ctx.stat('stress', 10);
      ctx.emit('health:trauma', { amount: 7, source: `the ${I.name.toLowerCase()} disaster` });
      const brave = ['in', 'help', 'every', 'dig'].includes(optionId);
      if (brave && rng.chance(0.2)) ctx.stat('health', -rng.int(6, 20));
      if (job) job.performance = clamp((job.performance ?? 60) + (brave ? 6 : 2) - (optionId === 'help' ? 4 : 0), 0, 100);
      const kin = data.kin ? state.people.list.find((p) => p.id === data.kin) : null;
      if (kin) {
        if (rng.chance(brave ? 0.75 : 0.55)) ctx.log(`${kin.firstName} came out alive${brave ? ': you were there when they brought them up' : ''}.`, '🙏', 'good');
        else personDies(ctx, kin, `the ${I.name.toLowerCase()} disaster`);
      }
      ctx.log({ order: 'You held the families back from the gates for two days while the rescuers worked. Some of them spat at you.', help: 'You left the line to carry stretchers. The sergeant put you on a charge; the town will not forget.', in: 'You went in through the smoke and the fallen beams and brought men out.', contain: 'You held the fire at the edge of the works until the specialists came.', triage: 'You sorted the living from the dying with a pencil and tags.', every: 'You worked on everyone you could reach until your hands shook.', dig: 'Your company dug in shifts for three days alongside the miners.', guard: 'You stood guard at the cordon while others dug.' }[optionId] ?? 'You did your part.', '🚨', brave ? 'milestone' : 'info');
      // A disaster with deaths brings an inquiry next year.
      (state.civilPower ??= { strikes: [], inquiries: [] }).pending = { kind: 'disaster', year: ctx.state.character.birthYear + ctx.state.character.age, what: `the ${I.name.toLowerCase()} disaster`, blame: 'the company', law: 'workplaceSafety', involved: true };
    },
    strike(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const job = state.career?.job;
      const kin = data.kin ? state.people.list.find((p) => p.id === data.kin) : null;
      ctx.stat('stress', 8);
      if (optionId === 'firm') {
        const ugly = rng.chance(data.me === 'military' ? 0.35 : 0.2);
        if (job) job.performance = clamp((job.performance ?? 60) + 4, 0, 100);
        if (kin) kin.relationship = Math.max(0, (kin.relationship ?? 50) - 25);
        ctx.emit('health:trauma', { amount: ugly ? 10 : 4, source: 'the strike' });
        if (ugly) {
          ctx.log(`It went wrong. ${data.me === 'military' ? 'Someone fired; men fell in the road.' : 'The charge turned into a beating at the gates.'} The papers call it a massacre.`, '🩸', 'bad');
          (state.civilPower ??= { strikes: [], inquiries: [] }).pending = { kind: 'riot', year: state.character.birthYear + state.character.age, what: 'the shootings at the works gates', blame: data.me === 'military' ? 'the army' : 'the police', law: 'policeOversight', involved: true };
          return;
        }
        return ctx.log(`You held the gates. The blacklegs went in under your protection; the strike broke in a month.${kin ? ` ${kin.firstName} has not spoken to you since.` : ''}`, '🛡️', 'warn');
      }
      if (optionId === 'kin') {
        if (kin) kin.relationship = clamp((kin.relationship ?? 50) + 15, 0, 100);
        if (job && rng.chance(0.4)) { job.performance = clamp((job.performance ?? 60) - 10, 0, 100); return ctx.log(`You found ${kin?.firstName} and got them away before the charge. Someone saw you, and it went in your record.`, '👋', 'warn'); }
        return ctx.log(`You found ${kin?.firstName} in the crowd and got them home before it turned.`, '👋', 'good');
      }
      if (rng.chance(0.6)) { if (job) job.performance = clamp((job.performance ?? 60) + 2, 0, 100); return ctx.log('You kept it calm: a word with the strike leaders, a little ground given, no charges. The day passed without blood.', '🤝', 'good'); }
      if (job) job.performance = clamp((job.performance ?? 60) - 6, 0, 100);
      ctx.log('You tried to keep it calm; your inspector thought you soft and said so in your record.', '🤝', 'warn');
    },
    inquiry(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (optionId === 'truth') {
        ctx.stat('stress', 6); ctx.stat('happiness', 3);
        if (job) job.boss = clamp((job.boss ?? 50) - 10, 0, 100);
        ctx.log(`You told the inquiry what you saw. ${data.blame === 'the company' ? 'The company\'s barrister' : 'Your own side'} went for you for an afternoon.`, '⚖️', 'info');
        return inquiryVerdict(ctx, data, true);
      }
      if (job) job.boss = clamp((job.boss ?? 50) + 5, 0, 100);
      ctx.log('You said as little as you could. The families watched you leave.', '🤐', 'info');
      inquiryVerdict(ctx, data, false);
    },
  },
};

/** What the inquiry finds, and whether the law changes. */
function inquiryVerdict(ctx, p, damning) {
  const { state } = ctx;
  const cp = (state.civilPower ??= { strikes: [], inquiries: [] });
  cp.inquiries = [...(cp.inquiries ?? []).slice(-5), yearNow(state)];
  const rng = rngOf(state);
  if (!damning || !rng.chance(0.7)) return void ctx.emit('news:story', { tier: 'national', headline: `Inquiry into ${p.what}: no one to blame`, weight: 4, icon: '⚖️' });
  // Only where the world makes its own laws does the inquiry make one.
  if (!emergent(state)) return void ctx.emit('news:story', { tier: 'national', headline: `Inquiry into ${p.what} blames ${p.blame}`, weight: 6, icon: '⚖️' });
  let law = p.law; let value = true;
  if (law === 'workplaceSafety') {
    const now = levelValue(state, 'workplaceSafety', 'federal', where(state)) ?? 'lax';
    value = now === 'lax' ? 'standard' : 'strict';
    if (now === 'strict') law = 'workmensCompensation', value = true;
  }
  if (law === 'workmensCompensation' || law === 'policeOversight' || law === 'buildingCode') { if (statuteIn(state, law, cc(state))) return void ctx.emit('news:story', { tier: 'national', headline: `Inquiry into ${p.what} blames ${p.blame}`, weight: 6, icon: '⚖️' }); }
  enact(state, { level: 'federal', where: where(state), lawId: law, value, sponsor: 'the government', age: state.character.age });
  ctx.emit('news:story', { tier: 'national', headline: `After the inquiry into ${p.what}, the government acts`, weight: 7, icon: '⚖️' });
  ctx.log(`The inquiry into ${p.what} blamed ${p.blame}. The government has changed the law${p.involved ? '. Your evidence was quoted in the report' : ''}.`, '⚖️', 'milestone');
}
