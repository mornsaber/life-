/**
 * The elected Sheriff (politics/Offices.js `sheriff`): a sworn officer at the head of the county's
 * Sheriff's Office, not a politician who resigned their badge. Taking office makes you the head of
 * the sheriff's career: a serving deputy is sworn in where they stand; anyone else joins the county's
 * office at the top. The job pays the salary (the office's own salary and pension are skipped while
 * you hold it: politics/PoliticsEngine.js), and the street work, insignia and the star come with it.
 *
 * The year brings the Sheriff's own calls, beside the office's issue votes: the jail, evictions,
 * the federal immigration hold, concealed-carry permits, a deputy's shooting, the county budget,
 * and the endorsement politics of a department you also run for. Choices move approval (the next
 * election) and the office's morale.
 *
 * state.sheriffOffice = { morale, decided, since }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { getProfession, professionsFor } from '../career/JobTrees.js';
import { ladderFor } from '../career/Ladder.js';
import { hire, applyLevel, leaveJob } from '../career/CareerEngine.js';
import { createEmployer } from '../career/Employers.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x54e7 + salt)) >>> 0);
const isSheriffProf = (id) => (getProfession(id)?.template ?? id) === 'sheriff';

/** The Sheriff's job (sworn, at the head of the office), or null. */
export const sheriffJob = (state) => (state.career?.job?.electedOffice === 'sheriff' ? state.career.job : null);
/** Holding the elected office. */
const inOffice = (state) => state.politics?.office?.id === 'sheriff';

/** Swear in: the deputy you were, promoted to the head; or the county's office from outside. */
export function swearIn(ctx) {
  const { state } = ctx;
  if (sheriffJob(state)) return sheriffJob(state);
  const prof = professionsFor(state).find((p) => (p.template ?? p.id) === 'sheriff') ?? getProfession('sheriff');
  let job = state.career.job;
  if (!job || !isSheriffProf(job.professionId)) {
    if (job) leaveJob(ctx, 'Took office as Sheriff');
    const employer = createEmployer(ctx.rng, state, prof, state.character.regionId);
    if (employer.size === 'micro' || employer.size === 'small') employer.size = 'medium';
    const top = ladderFor(prof, employer.size).at(-1);
    job = hire(ctx, { professionId: prof.id, levelId: top.id, employer, title: 'Sheriff' });
    if (!job) return null;
  } else {
    const top = ladderFor(getProfession(job.professionId), job.employer.size).at(-1) ?? ladderFor(getProfession(job.professionId), 'medium').at(-1);
    if (job.employer.size === 'micro' || job.employer.size === 'small') job.employer.size = 'medium';
    applyLevel(job, top);
    job.titleMap = { ...(job.titleMap ?? {}), [top.id]: 'Sheriff' };
    job.title = 'Sheriff';
    job.appointedTitle = 'Sheriff';
  }
  job.electedOffice = 'sheriff';
  job.elected = true;
  state.sheriffOffice = { morale: 60, decided: -9, since: state.character.age };
  ctx.log(`You took the oath as Sheriff of ${job.employer?.name?.replace(/ Sheriff's Office$/, '') ?? 'the county'}: the star, the keys to the jail, and every deputy in the county answering to you.`, '⭐', 'milestone');
  return job;
}

/** The term over: the office's job goes with it. */
function leaveOffice(ctx) {
  const job = sheriffJob(ctx.state);
  if (!job) return;
  leaveJob(ctx, 'Left office as Sheriff');
  delete ctx.state.sheriffOffice;
  ctx.log('You handed the star to your successor and cleared out the Sheriff\'s office.', '⭐');
}

const approval = (state, d) => { const o = state.politics?.office; if (o) o.approval = Math.round(clamp((o.approval ?? 55) + d, 0, 100)); };
const morale = (state, d) => { const s = state.sheriffOffice; if (s) s.morale = Math.round(clamp(s.morale + d, 0, 100)); };
const perf = (state, d) => { const job = state.career?.job; if (job) job.performance = Math.round(clamp((job.performance ?? 60) + d, 0, 100)); };

/** The Sheriff's calls: { id, when(state, y), title, icon, text, options: [{ id, label, hint, fx: { approval, morale, perf, happy }, log, risk? }] }. */
const CALLS = [
  { id: 'jail', when: () => true, title: 'The County Jail', icon: '🔒',
    text: 'The jail is at 140% of capacity. A man died of an untreated infection in his cell last month; his family has a lawyer.',
    options: [
      { id: 'medical', label: '🩺 Fund a proper medical contract, whatever the commissioners say', fx: { approval: -2, morale: 2, perf: 4 }, log: 'You signed the contract and went to the commissioners for the money. Deaths in custody fell.' },
      { id: 'cut', label: '💰 Keep costs down: the voters want lean government', fx: { approval: 3, perf: -2 }, log: 'You held the line on costs.', risk: { chance: 0.3, fx: { approval: -10 }, log: 'Another inmate died. The lawsuit named you personally, and the papers ran the jail\'s logbook.' } },
    ] },
  { id: 'eviction', when: () => true, title: 'The Evictions', icon: '🏚️',
    text: 'The court has signed a stack of eviction orders. Your deputies serve them. It\'s January, and one is a family of six.',
    options: [
      { id: 'serve', label: '📜 Serve them as ordered: the law is the law', fx: { approval: 1, morale: 1 }, log: 'The deputies served every order. One of them asked to be taken off eviction duty afterwards.' },
      { id: 'delay', label: '❄️ Hold winter evictions until the thaw', fx: { approval: 2, morale: -1, happy: 3 }, log: 'You held the winter evictions. The landlords\' association promised to remember it at the next election.' },
    ] },
  { id: 'detainer', when: (s, y) => y >= 1997 && (s.character.countryId ?? 'US') === 'US', title: 'The Federal Hold', icon: '🛂',
    text: 'Federal immigration agents want your jail to hold people past their release date for pickup. Half your county wants you to; the other half calls it unconstitutional.',
    options: [
      { id: 'honor', label: '🤝 Honor the detainers', fx: { approval: 2, morale: 1 }, log: 'Your jail honored the detainers. Some of your county stopped calling the police.' },
      { id: 'warrant', label: '⚖️ Only with a judge\'s warrant', fx: { approval: -1 }, log: 'You told the agents to bring a warrant. You were on the evening news for a week.' },
    ] },
  { id: 'permit', when: (s, y) => y >= 1970 && (s.character.countryId ?? 'US') === 'US', title: 'The Gun Permit', icon: '🔫',
    text: 'A major campaign donor wants a concealed-carry permit his background check doesn\'t quite support. The permits are yours to sign.',
    options: [
      { id: 'refuse', label: '🚫 Refuse it', fx: { approval: -1, perf: 3 }, log: 'You refused the permit. The donor gave to your opponent next time.' },
      { id: 'sign', label: '✍️ Sign it: he\'s a friend of the office', fx: { approval: 1, perf: -3 }, log: 'You signed it.', risk: { chance: 0.25, fx: { approval: -14 }, log: 'A reporter matched permits to donations. The story ran under your photograph.' } },
    ] },
  { id: 'shooting', when: () => true, title: 'A Deputy\'s Shooting', icon: '🚨',
    text: 'One of your deputies shot and killed a man at a traffic stop. The video is ambiguous. The deputies\' association wants you to stand by him; the family wants answers.',
    options: [
      { id: 'independent', label: '🔍 Hand it to an outside agency and release the video', fx: { approval: 2, morale: -6, perf: 3 }, log: 'The state police took the investigation. Your deputies were angry; the county calmed.' },
      { id: 'backup', label: '🛡️ Stand by your deputy', fx: { approval: -2, morale: 6 }, log: 'You stood at the deputy\'s side at the press conference.', risk: { chance: 0.3, fx: { approval: -12 }, log: 'A second video surfaced. It was not ambiguous.' } },
    ] },
  { id: 'budget', when: () => true, title: 'The County Budget', icon: '📒',
    text: 'The county commissioners want to cut your budget by 8% and leave two patrol beats unstaffed at night.',
    options: [
      { id: 'fight', label: '📣 Fight it in public: tell the voters which roads go unpatrolled', fx: { approval: 3, morale: 3 }, log: 'You took it to the voters. The commissioners found the money, and stopped returning your calls.' },
      { id: 'cut', label: '✂️ Absorb the cut: overtime and the training budget go', fx: { approval: -1, morale: -4 }, log: 'You absorbed the cut. The training budget was the first to go.' },
    ] },
  { id: 'endorse', when: () => true, title: 'The Endorsement', icon: '🗳️',
    text: 'Election year. The deputies\' association will endorse you if you promise a raise and an end to the new body cameras.',
    options: [
      { id: 'deal', label: '🤝 Take the deal', fx: { approval: 2, morale: 8, perf: -2 }, log: 'The association endorsed you. The body cameras stayed in their boxes.' },
      { id: 'no', label: '🚫 Run without it', fx: { approval: -2, morale: -4, perf: 2 }, log: 'You ran without the association. Some deputies put your opponent\'s sign on their lawns.' },
    ] },
];

function year(ctx) {
  const { state } = ctx;
  if (inOffice(state) && !sheriffJob(state)) swearIn(ctx);
  if (!inOffice(state) && sheriffJob(state)) return leaveOffice(ctx);
  if (!sheriffJob(state) || state.prompts.some((p) => p.type === 'sheriffOffice.call')) return;
  const s = state.sheriffOffice ??= { morale: 60, decided: -9, since: state.character.age };
  const rng = rngOf(state);
  // A department that doesn't trust its Sheriff shows it: sick-outs, leaks, a rival's campaign.
  if (s.morale < 30) approval(state, -2);
  if (state.character.age - s.decided < 1 || !rng.chance(0.55)) return;
  const y = yearNow(state);
  const pool = CALLS.filter((c) => c.when(state, y));
  const c = rng.pick(pool);
  s.decided = state.character.age;
  ctx.prompt({ type: 'sheriffOffice.call', icon: c.icon, title: c.title, text: c.text, data: { id: c.id }, options: c.options.map((o) => ({ id: o.id, label: o.label })) });
}

export const SheriffOfficeModule = {
  id: 'sheriffOffice',
  order: 31.5,
  setup(engine) {
    engine.bus.on('politics:officeChanged', ({ ctx, officeId }) => {
      if (!ctx) return;
      if (officeId === 'sheriff') swearIn(ctx);
      else if (sheriffJob(ctx.state)) leaveOffice(ctx);
    });
  },
  onAgeUp(ctx) { year(ctx); },
  resolvers: {
    call(ctx, data, optionId) {
      const { state } = ctx;
      const c = CALLS.find((x) => x.id === data?.id);
      const o = c?.options.find((x) => x.id === optionId);
      if (!o) return;
      const fx = o.fx ?? {};
      approval(state, fx.approval ?? 0);
      morale(state, fx.morale ?? 0);
      perf(state, fx.perf ?? 0);
      if (fx.happy) ctx.stat('happiness', fx.happy);
      ctx.log(o.log, c.icon);
      if (o.risk && rngOf(state, 41).chance(o.risk.chance)) {
        approval(state, o.risk.fx.approval ?? 0);
        ctx.log(o.risk.log, c.icon, 'bad');
      }
    },
  },
};
