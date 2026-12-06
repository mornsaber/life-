/**
 * Your crew: the watch, the shift, the section. Six to ten named people you work beside for years,
 * each with a temper, a record and their own fate, and one of them your partner.
 *
 *   tempers    steady · hothead · joker · old hand · bent · rookie
 *   the year   trust with your partner grows with time and good work and breaks over betrayal;
 *              at most one crew moment a year: a colleague promoted past you, a hothead's
 *              excessive force, a bent colleague's envelope, a partner who saves your life (or
 *              you theirs), a line-of-duty death and the funeral, an old hand retiring, a rookie
 *              arriving (a woman, once women may serve)
 *   the house  the station, the ship or the company keeps its own history: the names on the wall
 *
 * Who serves follows the law (womenInUniform); how dangerous the year is follows the town's crime
 * and fires (SafetyModel) or the war.
 *
 * Where the law has civilianised the service, the control room, the custody suite and the PCSOs
 * are on the shift too (members with `civilian`: their role).
 *
 * state.crew = { key, unit, since, members: [{ id, firstName, lastName, gender, temper, trust, joined, alive, left, civilian? }], partner, wall: [{ name, year, how }], said }
 */
import { Random, clamp } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { serviceOfJob } from './Uniformed.js';

const TEMPERS = {
  steady: { icon: '🧱', label: 'steady' },
  hothead: { icon: '🔥', label: 'hothead' },
  joker: { icon: '😄', label: 'joker' },
  oldHand: { icon: '🧓', label: 'old hand' },
  bent: { icon: '💰', label: 'on the take' },
  rookie: { icon: '🐣', label: 'rookie' },
};
const UNIT = { police: 'your shift', fire: 'your watch', ems: 'your crew', military: 'your section' };
const HOUSE = { police: 'the station', fire: 'the firehouse', ems: 'the ambulance station', military: 'the regiment' };
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 4409) ^ (state.character.age * 271 + 0xc3e)) >>> 0);
const cc = (state) => state.character?.countryId ?? 'US';

/** Which uniform, and where: a new crew when you change employer or service. */
function whereYouServe(state) {
  const svc = state.military?.service;
  if (svc) return { service: 'military', key: `mil:${svc.branch ?? ''}:${svc.unit ?? svc.nation ?? ''}` };
  const s = serviceOfJob(state.career?.job);
  if (!s || s === 'corrections') return null;
  const job = state.career.job;
  return { service: s, key: `${s}:${job.employer?.id ?? job.employer?.name ?? ''}` };
}

function recruit(state, rng, { temper } = {}) {
  const women = statuteIn(state, 'womenInUniform', cc(state));
  const gender = women && rng.chance(0.25) ? 'female' : 'male';
  const n = randomName(rng, gender);
  const m = { id: `cr${yearNow(state)}${rng.int(100, 999)}`, firstName: n.firstName, lastName: n.lastName, gender, temper: temper ?? rng.pick(['steady', 'steady', 'hothead', 'joker', 'oldHand', 'bent', 'rookie']), trust: rng.int(35, 60), joined: yearNow(state) - rng.int(0, 12), alive: true };
  // A rookie joined in the last couple of years; an old hand long ago.
  if (m.temper === 'rookie') m.joined = Math.max(m.joined, yearNow(state) - 2);
  if (m.temper === 'oldHand') m.joined = Math.min(m.joined, yearNow(state) - 15);
  return m;
}

/** Your crew as it is now (for the screens): { unit, house, members, partner, wall }. */
export function crewNow(state) {
  const c = state.crew;
  const w = whereYouServe(state);
  if (!c || !w || c.key !== w.key) return null;
  return { unit: UNIT[w.service], house: HOUSE[w.service], service: w.service, members: c.members.filter((m) => m.alive && !m.left), partner: c.members.find((m) => m.id === c.partner && m.alive && !m.left) ?? null, wall: c.wall ?? [], tempers: TEMPERS };
}

/** How dangerous this year is for the crew. */
function danger(state, service) {
  if (service === 'military') return state.war?.active || state.military?.service?.deployedThisYear ? 3 : 0.4;
  const s = state.safety ?? {};
  return service === 'police' ? (s.crime ?? 1) : service === 'fire' ? (s.fire ?? 1) : (s.calls ?? 1) * 0.5;
}

/** The civilian staff who work a shift beside the sworn, by the law of the day. */
function civiliansFor(state, service) {
  const c = cc(state);
  const y = yearNow(state);
  const out = [];
  if (service === 'police' && statuteIn(state, 'policeCivilians', c)) {
    out.push(y >= 1970 ? 'control room operator' : 'station clerk');
    if (c === 'GB' && y >= 2002) out.push('detention officer');
    if (statuteIn(state, 'communitySupportOfficers', c)) out.push(c === 'GB' ? 'PCSO' : 'community service officer');
  }
  if (service === 'fire' && statuteIn(state, 'fireSafetyCivilians', c)) out.push('fire safety inspector');
  return out;
}
const sworn = (m) => !m.civilian;

const he = (m) => (m.gender === 'female' ? 'she' : 'he');
const his = (m) => (m.gender === 'female' ? 'her' : 'his');

export const CrewModule = {
  id: 'crew',
  order: 31.35,
  onAgeUp(ctx) {
    const { state } = ctx;
    const w = whereYouServe(state);
    if (!w) return;
    const rng = rngOf(state);
    const y = yearNow(state);
    // A new posting: a new crew.
    if (state.crew?.key !== w.key) {
      const size = rng.int(6, 9);
      const members = Array.from({ length: size }, () => recruit(state, rng));
      // The civilians on the shift, where the law has them (career/CivilianStaff.js): their own random stream.
      const crng = new Random((((state.world?.seed ?? 1) * 7027) ^ (y * 13 + 0xc1)) >>> 0);
      for (const role of civiliansFor(state, w.service)) members.push({ ...recruit(state, crng, { temper: crng.pick(['steady', 'joker', 'oldHand']) }), civilian: role });
      state.crew = { key: w.key, service: w.service, since: y, members, partner: members.find((m) => m.temper !== 'bent' && sworn(m))?.id ?? members[0].id, wall: state.crew?.service === w.service && state.crew?.key?.split(':')[1] === w.key.split(':')[1] ? state.crew.wall : [] };
      const p = members.find((m) => m.id === state.crew.partner);
      return void ctx.log(`You joined ${UNIT[w.service]}: ${members.length} of them. You're paired with ${p.firstName} ${p.lastName}, ${TEMPERS[p.temper].label === 'rookie' ? 'as green as you' : `${TEMPERS[p.temper].label === 'old hand' ? 'an old hand' : `a ${TEMPERS[p.temper].label}`}`}.`, '👥', 'info');
    }
    const c = state.crew;
    const live = c.members.filter((m) => m.alive && !m.left);
    const partner = live.find((m) => m.id === c.partner);
    const job = state.career?.job;
    // Trust with your partner: time, and how you both do.
    if (partner) partner.trust = clamp(partner.trust + 3 + ((job?.performance ?? 60) - 60) / 20, 0, 100);
    for (const m of live) if (m !== partner) m.trust = clamp(m.trust + rng.int(-2, 3), 0, 100);
    // A rookie is a rookie for a year or three.
    for (const m of live) if (m.temper === 'rookie' && y - m.joined >= 3) m.temper = 'steady';
    if (state.prompts.some((p) => p.type.startsWith('crew.'))) return;
    if (!rng.chance(0.45)) return;
    const d = danger(state, w.service);
    // A line-of-duty death.
    if (rng.chance(0.04 * d)) {
      const m = rng.pick(live.filter(sworn));
      m.alive = false; m.left = y;
      c.wall = [...(c.wall ?? []).slice(-11), { name: `${m.firstName} ${m.lastName}`, year: y, how: w.service === 'military' ? 'killed in action' : w.service === 'fire' ? 'lost at a fire' : w.service === 'police' ? 'killed on duty' : 'killed on a call' }];
      if (m.id === c.partner) c.partner = live.find((x) => x !== m && x.temper !== 'bent' && sworn(x))?.id ?? null;
      ctx.stat('happiness', m === partner ? -15 : -6);
      ctx.emit('health:trauma', { amount: m === partner ? 15 : 7, source: 'losing a colleague' });
      return void ctx.prompt({ type: 'crew.funeral', icon: '🕯️', title: `${m.firstName} ${m.lastName}`, text: `${m.firstName} ${m.lastName}${m === partner ? ', your partner,' : ''} was ${c.wall.at(-1).how}. ${HOUSE[w.service].replace(/^./, (x) => x.toUpperCase())} has put ${his(m)} name on the wall.`, options: [
        { id: 'family', label: `🤝 Look after ${his(m)} family`, hint: 'Money, and years of visits' },
        { id: 'speak', label: '🎙️ Speak at the funeral' },
        { id: 'drink', label: '🥃 Drink it away with the others' },
      ], data: { name: m.firstName, partner: m === partner } });
    }
    const bent = live.find((m) => m.temper === 'bent' && sworn(m) && !c.said?.[m.id]);
    if (bent && w.service !== 'military' && rng.chance(0.35)) {
      (c.said ??= {})[bent.id] = y;
      const oversight = statuteIn(state, 'policeOversight', cc(state));
      return void ctx.prompt({ type: 'crew.bent', icon: '💰', title: 'The Envelope', text: `You saw ${bent.firstName} ${bent.lastName} take an envelope from ${w.service === 'police' ? 'a man who runs the betting shop' : 'a contractor'}. ${he(bent)[0].toUpperCase() + he(bent).slice(1)} saw you see it.${oversight ? ' There is an outside body you could go to.' : ' Complaints go to the chief, who drinks with him.'}`, options: [
        { id: 'report', label: oversight ? '📞 Report it to the complaints body' : '📝 Report it to the chief', hint: 'The crew may never forgive you' },
        { id: 'confront', label: '🗣️ Tell him to stop, between the two of you' },
        { id: 'silent', label: '🤐 Say nothing', hint: 'The canteen culture' },
      ], data: { id: bent.id, oversight } });
    }
    const hot = live.find((m) => m.temper === 'hothead');
    if (hot && ['police', 'military'].includes(w.service) && rng.chance(0.25 * d)) {
      return void ctx.prompt({ type: 'crew.force', icon: '🔥', title: 'Too Far', text: `${hot.firstName} ${hot.lastName} went too far with a prisoner: a beating after he was already cuffed${w.service === 'military' ? ' (a prisoner of war)' : ''}. You were there.`, options: [
        { id: 'report', label: '📝 Write it up as it happened', hint: 'You break the code' },
        { id: 'stop', label: '✋ Step in and stop it next time; nothing on paper' },
        { id: 'cover', label: '🙈 Back his story', hint: 'If it comes out, you go down with him' },
      ], data: { id: hot.id } });
    }
    // Your partner saves your life, or you save theirs.
    if (partner && rng.chance(0.06 * d)) {
      const you = rng.chance(0.5);
      partner.trust = clamp(partner.trust + 20, 0, 100);
      if (!you) ctx.stat('health', -rng.int(3, 10));
      return void ctx.log(you ? `You pulled ${partner.firstName} out when it went wrong. ${he(partner)[0].toUpperCase() + he(partner).slice(1)} will not forget it.` : `${partner.firstName} got you out when it went wrong. You owe ${he(partner) === 'she' ? 'her' : 'him'} your life.`, '🫂', 'milestone');
    }
    // Promoted past you.
    const senior = live.find((m) => m.temper !== 'rookie' && sworn(m) && y - m.joined > (y - (c.since ?? y)) && !m.promoted);
    if (senior && job && rng.chance(0.15)) {
      senior.promoted = y; senior.left = y;
      return void ctx.log(`${senior.firstName} ${senior.lastName} made ${w.service === 'fire' ? 'officer' : 'sergeant'} and moved on.${job.grade && job.grade < 3 ? ' You are still where you were.' : ''}`, '⬆️', 'info');
    }
    // An old hand retires; a rookie arrives.
    const old = live.find((m) => m.temper === 'oldHand' && y - m.joined > 20);
    if (old && rng.chance(0.4)) {
      old.left = y;
      const r = recruit(state, rng, { temper: 'rookie' });
      c.members.push(r);
      return void ctx.log(`${old.firstName} ${old.lastName} retired after ${y - old.joined} years; the send-off went on till dawn. A rookie, ${r.firstName} ${r.lastName}, takes ${his(old)} place.${r.gender === 'female' ? ' One of the first women here.' : ''}`, '🎉', 'info');
    }
    if (live.length < 6) { const r = recruit(state, rng, { temper: 'rookie' }); c.members.push(r); ctx.log(`A new face: ${r.firstName} ${r.lastName}${r.gender === 'female' ? ', one of the first women on the crew' : ''}.`, '🐣', 'info'); }
  },
  resolvers: {
    funeral(ctx, data, optionId) {
      if (optionId === 'family') { ctx.spend(Math.round((ctx.state.career?.job?.salary ?? 500) * 0.05), 'For a fallen colleague\'s family', { credit: true }); ctx.stat('happiness', 3); return ctx.log(`You looked after ${data.name}'s family: the money, and the visits for years after.`, '🤝', 'good'); }
      if (optionId === 'speak') { ctx.stat('stress', 3); return ctx.log(`You spoke at ${data.name}'s funeral. The whole service lined the street.`, '🎙️', 'info'); }
      ctx.stat('health', -2);
      ctx.log(`You drank to ${data.name} with the crew until the bar shut, and for a good many nights after.`, '🥃', 'info');
    },
    bent(ctx, data, optionId) {
      const { state } = ctx;
      const c = state.crew;
      const m = c?.members.find((x) => x.id === data.id);
      const rng = rngOf(state);
      if (!m) return;
      if (optionId === 'report') {
        for (const x of c.members) if (x !== m) x.trust = clamp(x.trust - 15, 0, 100);
        if (rng.chance(data.oversight ? 0.7 : 0.3)) { m.left = yearNow(state); return ctx.log(`${m.firstName} ${m.lastName} was dismissed. Some of the crew stopped speaking to you; one shook your hand.`, '📞', 'warn'); }
        return ctx.log(`Your report went nowhere. ${m.firstName} is still here, and now everyone knows what you did.`, '📝', 'bad');
      }
      if (optionId === 'confront') { m.trust = clamp(m.trust - 10, 0, 100); return ctx.log(`You told ${m.firstName} to stop. ${he(m)[0].toUpperCase() + he(m).slice(1)} laughed, but you have not seen another envelope.`, '🗣️', 'info'); }
      ctx.stat('stress', 3);
      ctx.log('You said nothing. It is how things are done here.', '🤐', 'info');
    },
    force(ctx, data, optionId) {
      const { state } = ctx;
      const c = state.crew;
      const m = c?.members.find((x) => x.id === data.id);
      const job = state.career?.job;
      const rng = rngOf(state);
      if (!m) return;
      if (optionId === 'report') { for (const x of c.members) if (x !== m) x.trust = clamp(x.trust - 12, 0, 100); m.left = yearNow(state); return ctx.log(`You wrote it up. ${m.firstName} ${m.lastName} was disciplined and moved on; the crew calls you a grass behind your back.`, '📝', 'warn'); }
      if (optionId === 'stop') { m.temper = 'steady'; return ctx.log(`Next time, you stepped in before ${m.firstName} could start. ${he(m)[0].toUpperCase() + he(m).slice(1)} cooled down, in the end.`, '✋', 'good'); }
      if (rng.chance(0.2)) { if (job) job.performance = clamp((job.performance ?? 60) - 20, 0, 100); ctx.emit('legal:offense', { offenseId: 'officialMisconduct', context: 'backing a colleague\'s false account', discovery: 1, evidence: 0.7 }); return ctx.log('It came out. You backed a lie, and now you are in it too.', '⚖️', 'bad'); }
      ctx.log(`You backed ${m.firstName}'s story. It held.`, '🙈', 'info');
    },
  },
};
