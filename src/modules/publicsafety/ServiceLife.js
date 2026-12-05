/**
 * The service beyond the shift: what retirement brings, and family on the job.
 *
 *   Retired     leaving after ten years or more, you keep the badge (career/Keepsakes.js) and get a
 *               retired member's card: a photo ID from the 1960s, which for American police from
 *               2004 (with the yearly firearms qualification) is the LEOSA card that lets you carry
 *               anywhere in the country. It goes in Your Papers.
 *   Recalled    when the country goes to war (or the department is short in a crisis), retired
 *               officers and firefighters are asked back for the duration: Britain's War Reserve
 *               police, America's auxiliaries, the retired firefighters of the Blitz.
 *   Two in it   married to someone in the same line of work: the shifts, the scanner, the
 *               understanding; and if they're in your chain of command, policy says one of you
 *               moves (no family in the same chain).
 *   The line    each generation in the service is counted across lives: the third generation of
 *               the family in the department is noticed at roll call.
 *
 * state.retiredService = { service, employer, address, since, years, card, recalled, askedYear }
 * state.dynasty.serviceLine = { service, generations, names: [] }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { atWar } from '../world/War.js';
import { serviceOfJob } from './Uniformed.js';
import { finalBadge } from '../career/Keepsakes.js';
import { badgeTier } from '../career/BadgeNumbers.js';
import { spouseOf, living, ageOf } from '../people/People.js';
import { wageScale } from '../economy/EraEconomy.js';

const rngOf = (state, salt) => new Random((((state.world?.seed ?? 3) * 4441) ^ (state.character.age * 619 + salt)) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const WORD = { police: 'police', fire: 'fire service', ems: 'ambulance service', corrections: 'prison service' };
const MEMBER = { police: 'officer', fire: 'firefighter', ems: 'paramedic', corrections: 'officer' };

/** The card a retired member carries, by country and year (null before photo IDs). */
export function retiredCard(state, service) {
  const y = yearNow(state);
  if (y < 1960) return null;
  if (service === 'police' && cc(state) === 'US' && y >= 2004) return 'Retired law enforcement officer\'s photo ID (LEOSA): with the yearly firearms qualification, it lets you carry anywhere in the country';
  if (service === 'police' && ['GB', 'IE', 'AU', 'NZ'].includes(cc(state))) return 'Retired police officer\'s identity card';
  return `Retired ${MEMBER[service] ?? 'member'}'s identity card`;
}

/** The family line in a service, carried to the heir (people/Legacy.js). */
export function nextServiceLine(old) {
  const k = finalBadge(old);
  const service = serviceOfJob(old.career?.job) ?? (k ? serviceOfJob({ professionId: k.professionId }) : null);
  if (!service) return old.dynasty?.serviceLine ?? null;
  const prev = old.dynasty?.serviceLine;
  const name = `${old.character.firstName} ${old.character.lastName}`;
  return prev?.service === service ? { service, generations: prev.generations + 1, names: [...prev.names, name].slice(-6) } : { service, generations: 1, names: [name] };
}
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];

/** Retiring after long service: the card, and a place among the retired. */
function retire(ctx) {
  const { state } = ctx;
  if (state.retiredService || serviceOfJob(state.career?.job)) return;
  const k = finalBadge(state);
  if (!k || k.why !== 'leaving' || (k.yearsAtEmployer ?? 0) < 10) return;
  const service = serviceOfJob({ professionId: k.professionId });
  if (!service) return;
  const card = retiredCard(state, service);
  state.retiredService = { service, employer: k.employer, address: k.address, since: state.character.age, years: k.yearsAtEmployer, card, recalled: 0, askedYear: null };
  ctx.log(`${k.yearsAtEmployer} years with ${k.employer}, and a send-off at the station. You kept your badge${card ? `, and the department issued you a ${card.split(':')[0].replace(/^R/, 'r')}` : ', and a letter thanking you for your service'}.`, '🪪', 'milestone');
}

/** A crisis: the retired are asked back. */
function recall(ctx) {
  const { state } = ctx;
  const rs = state.retiredService;
  if (!rs || state.career?.job || state.character.age > 67 || state.character.age - rs.since < 1 || state.prompts.some((p) => p.type === 'serviceLife.recall')) return;
  const y = yearNow(state);
  if (!atWar(state) || (rs.askedYear != null && y - rs.askedYear < 4)) return;
  if (!rngOf(state, 0x2ec).chance(0.35)) return;
  rs.askedYear = y;
  const what = rs.service === 'police' ? (cc(state) === 'GB' ? 'the War Reserve' : 'the reserve') : rs.service === 'fire' ? 'the auxiliary fire service' : 'the reserve';
  ctx.prompt({ type: 'serviceLife.recall', icon: '📯', title: 'Called Back', text: `With the young ones called up, ${rs.employer} is asking its retired ${MEMBER[rs.service]}s to come back for the duration, in ${what}. Your old ${rs.service === 'fire' ? 'watch' : 'shift'} would be glad to see you.`, options: [
    { id: 'back', label: '🫡 Put the uniform back on', hint: 'A year back on the job; your pension keeps paying' },
    { id: 'no', label: '🏡 You\'ve done your part' },
  ], data: {} });
}

/** Two in the same line of work. */
function twoInIt(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const mine = serviceOfJob(job);
  const sp = spouseOf(state);
  if (!mine || !sp?.career) return;
  const theirs = serviceOfJob({ professionId: sp.career.professionId });
  if (!theirs) return;
  const sl = (state.serviceFamily ??= {});
  const rng = rngOf(state, 0x51f);
  if (sl.spouseNoted !== sp.id) {
    sl.spouseNoted = sp.id;
    return ctx.log(theirs === mine ? `${sp.firstName} is in the ${WORD[theirs]} too. Nobody else understands the job the way you two do.` : `${sp.firstName} works in the ${WORD[theirs]}: two of you on call, and the kitchen scanner always on.`, '👮', 'good');
  }
  // Same service, and you're their supervisor: no family in the same chain of command.
  if (theirs === mine && badgeTier(job.levelId) !== 'line' && !sl.chainAsked && rng.chance(0.25)) {
    sl.chainAsked = state.character.age;
    return ctx.prompt({ type: 'serviceLife.chain', icon: '⚖️', title: 'The Same Chain of Command', text: `${sp.firstName} has been assigned to your ${mine === 'fire' ? 'watch' : 'squad'}. The department's policy is plain: no family in the same chain of command.`, options: [
      { id: 'them', label: `🔁 Ask for ${sp.firstName} to be moved`, hint: 'They may not thank you' },
      { id: 'me', label: '🔁 Ask to be moved yourself', hint: 'A new post, the same rank' },
      { id: 'keep', label: '🤐 Say nothing and keep it professional', hint: 'Someone will complain', tone: 'danger' },
    ], data: { id: sp.id } });
  }
  if (rng.chance(0.12)) {
    ctx.log(rng.pick([`You and ${sp.firstName} were on opposite shifts all month: notes on the fridge, and a kiss at the changeover.`, `${sp.firstName} heard your call on the scanner at home and didn't sleep until you texted.`.replace('texted', yearNow(state) >= 2000 ? 'texted' : 'rang'), `A bad call. ${sp.firstName} didn't ask what happened; just put the kettle on.`]), '🏠', 'info');
    ctx.stat('happiness', 1);
  }
}

/** A relative in your own chain of command: a child or sibling who joined your department. */
function kinInChain(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const mine = serviceOfJob(job);
  if (!mine || badgeTier(job.levelId) === 'line') return;
  const sl = (state.serviceFamily ??= {});
  const kin = living(state).find((p) => ['child', 'sibling'].includes(p.relation) && p.career && serviceOfJob({ professionId: p.career.professionId }) === mine && !(sl.kinAsked ?? []).includes(p.id) && ageOf(state, p) >= 18);
  if (!kin || !rngOf(state, 0xc4a).chance(0.2)) return;
  (sl.kinAsked ??= []).push(kin.id);
  ctx.prompt({ type: 'serviceLife.chain', icon: '⚖️', title: 'Family on Your Shift', text: `Your ${kin.relation === 'child' ? (kin.gender === 'female' ? 'daughter' : 'son') : (kin.gender === 'female' ? 'sister' : 'brother')} ${kin.firstName} has been posted to your command. People are already talking about favours.`, options: [
    { id: 'them', label: `🔁 Have ${kin.firstName} posted elsewhere`, hint: 'Fair to everyone, and hard on them' },
    { id: 'keep', label: '🤐 Keep them, and be harder on them than anyone', hint: 'It will be noticed either way', tone: 'danger' },
  ], data: { id: kin.id } });
}

export const ServiceLifeModule = {
  id: 'serviceLife',
  order: 41.6,
  setup(engine) {
    // Joining the service your family has served in: the generations are counted at roll call.
    engine.bus.on('career:hired', ({ ctx, job, returning }) => {
      if (!ctx || returning) return;
      const { state } = ctx;
      const line = state.dynasty?.serviceLine;
      const service = serviceOfJob(job);
      if (!line || !service || line.service !== service || state.serviceFamily?.lineNoted) return;
      (state.serviceFamily ??= {}).lineNoted = true;
      const gen = line.generations + 1;
      ctx.log(`The ${ORDINAL[gen] ?? `${gen}th`} generation of the ${state.character.lastName} family in the ${WORD[service]}${line.names.length ? `, after ${line.names.slice(-2).join(' and ')}` : ''}. At roll call, the old hands asked whose ${gen > 2 ? 'grandchild' : 'child'} you were.`, '🛡️', 'milestone');
    });
  },
  onAgeUp(ctx) {
    retire(ctx);
    recall(ctx);
    twoInIt(ctx);
    kinInChain(ctx);
  },
  resolvers: {
    recall(ctx, data, optionId) {
      const { state } = ctx;
      const rs = state.retiredService;
      if (!rs) return undefined;
      if (optionId !== 'back') return ctx.log('You stayed retired. You followed it all on the news, and felt it.', '🏡', 'info');
      rs.recalled += 1;
      ctx.earn(Math.round(22000 * wageScale(state)), 'Recalled to service (for the duration)');
      ctx.stat('happiness', 4);
      ctx.stat('stress', 6);
      return ctx.log(`You put the uniform back on for the duration. Older, slower, and more use than you expected: the young ones asked you everything.`, '🫡', 'milestone');
    },
    chain(ctx, data, optionId) {
      const { state } = ctx;
      const p = (state.people?.list ?? []).find((x) => x.id === data.id);
      const name = p?.firstName ?? 'They';
      if (optionId === 'them') { if (p) p.relationship = Math.max(0, (p.relationship ?? 60) - 6); return ctx.log(`${name} was moved to another ${state.career?.job && serviceOfJob(state.career.job) === 'fire' ? 'station' : 'precinct'}. Cold at dinner for a week; better for both of you after.`, '🔁', 'info'); }
      if (optionId === 'me') { if (state.career?.job) state.career.job.assignment = null; return ctx.log('You asked to be moved, and were: a new post at the same rank, and nobody can say you took a favour.', '🔁', 'good'); }
      const job = state.career?.job;
      if (job && rngOf(state, 0x7a1).chance(0.5)) { job.warnings = (job.warnings ?? 0) + 1; return ctx.log('A complaint went to internal affairs: a family member in your own chain of command. A note on your file.', '📝', 'bad'); }
      return ctx.log(`You kept it professional, and were harder on ${name} than on anyone. They noticed. So did everyone else.`, '🤐', 'warn');
    },
  },
};
