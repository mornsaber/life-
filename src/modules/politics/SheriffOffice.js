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

/**
 * Elected (or appointed) offices that are the head of a career: holding the office is holding that
 * job. office id → the career (template), the rung (the top, unless named), the title, the oath.
 */
export const POSTS = {
  sheriff: { template: 'sheriff', title: 'Sheriff', icon: '⭐', oath: (j) => `You took the oath as Sheriff of ${j.employer?.name?.replace(/ Sheriff's Office$/, '') ?? 'the county'}: the star, the keys to the jail, and every deputy in the county answering to you.`, farewell: 'You handed the star to your successor and cleared out the Sheriff\'s office.' },
  districtAttorney: { template: 'prosecution', title: 'District Attorney', icon: '⚖️', oath: (j) => `You were sworn in as District Attorney: ${j.employer?.name ?? 'the office'}, its assistant DAs and every charging decision in the county are yours.`, farewell: 'You cleared your desk at the District Attorney\'s office and handed over the open cases.' },
  cityManager: { template: 'municipalAdmin', levelId: 'cityManager', title: 'City Manager', icon: '🏢', oath: (j) => `The council appointed you City Manager of ${j.employer?.name?.replace(/^City of /, '') ?? 'the city'}: every department head reports to you.`, farewell: 'Your contract as City Manager ended; the council thanked you at its last meeting.' },
};
const postOf = (state) => POSTS[state.politics?.office?.id] ? state.politics.office.id : null;
const isTemplate = (id, template) => { try { return (getProfession(id).template ?? id) === template; } catch { return false; } };

/** The job an office holds (sworn in, at its head), or null. */
export const officeJob = (state, officeId = null) => { const j = state.career?.job; return j?.electedOffice && (!officeId || j.electedOffice === officeId) ? j : null; };
export const sheriffJob = (state) => officeJob(state, 'sheriff');

/** Swear in: the career you were in, promoted to its head; or that career's office from outside. */
export function swearIn(ctx, officeId = 'sheriff') {
  const { state } = ctx;
  const post = POSTS[officeId];
  if (!post) return null;
  if (officeJob(state, officeId)) return officeJob(state, officeId);
  const prof = professionsFor(state).find((p) => (p.template ?? p.id) === post.template) ?? getProfession(post.template);
  const topOf = (pr, size) => (post.levelId && ladderFor(pr, size).find((l) => l.id === post.levelId)) || ladderFor(pr, size).at(-1);
  let job = state.career.job;
  if (!job || !isTemplate(job.professionId, post.template)) {
    if (job) leaveJob(ctx, `Took office as ${post.title}`);
    const employer = createEmployer(ctx.rng, state, prof, state.character.regionId);
    if (employer.size === 'micro' || employer.size === 'small') employer.size = 'medium';
    job = hire(ctx, { professionId: prof.id, levelId: topOf(prof, employer.size).id, employer, title: post.title });
    if (!job) return null;
  } else {
    if (job.employer.size === 'micro' || job.employer.size === 'small') job.employer.size = 'medium';
    const top = topOf(getProfession(job.professionId), job.employer.size);
    applyLevel(job, top);
    job.titleMap = { ...(job.titleMap ?? {}), [top.id]: post.title };
    job.title = post.title;
    job.appointedTitle = post.title;
  }
  job.electedOffice = officeId;
  job.elected = true;
  state.sheriffOffice = { morale: 60, decided: -9, since: state.character.age, office: officeId };
  ctx.log(post.oath(job), post.icon, 'milestone');
  return job;
}

/** The term over: the office's job goes with it. */
function leaveOffice(ctx) {
  const job = officeJob(ctx.state);
  if (!job) return;
  const post = POSTS[job.electedOffice];
  leaveJob(ctx, `Left office as ${post?.title ?? 'office-holder'}`);
  delete ctx.state.sheriffOffice;
  if (post) ctx.log(post.farewell, post.icon);
}

const approval = (state, d) => { const o = state.politics?.office; if (o) o.approval = Math.round(clamp((o.approval ?? 55) + d, 0, 100)); };
const morale = (state, d) => { const s = state.sheriffOffice; if (s) s.morale = Math.round(clamp(s.morale + d, 0, 100)); };
const perf = (state, d) => { const job = state.career?.job; if (job) job.performance = Math.round(clamp((job.performance ?? 60) + d, 0, 100)); };

/** The Sheriff's calls: { id, when(state, y), title, icon, text, options: [{ id, label, hint, fx: { approval, morale, perf, happy }, log, risk? }] }. */
const SHERIFF_CALLS = [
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

/** The District Attorney's calls. */
const DA_CALLS = [
  { id: 'plea', when: () => true, title: 'The Plea Offer', icon: '🤝',
    text: 'A man who shot a shopkeeper offers to plead to manslaughter. A trial might get murder; it might get nothing, and the widow would have to testify.',
    options: [
      { id: 'take', label: '🤝 Take the plea', fx: { approval: -1, perf: 2 }, log: 'He pleaded. The widow was spared the stand; the papers called it a bargain.' },
      { id: 'trial', label: '⚖️ Try him for murder', fx: { approval: 2, perf: 1 }, log: 'You tried him for murder.', risk: { chance: 0.3, fx: { approval: -8 }, log: 'The jury acquitted. He walked out of the courthouse past the widow.' } },
    ] },
  { id: 'officer', when: (s, y) => y >= 1970, title: 'The Officer Who Fired', icon: '🚔',
    text: 'A police officer shot an unarmed man. The union says it was by the book; the video says otherwise to some, not to others.',
    options: [
      { id: 'charge', label: '📜 Take it to a grand jury and charge him', fx: { approval: 1, perf: 2 }, log: 'You charged him. The police union endorsed your opponent the same week.' },
      { id: 'decline', label: '🚫 Decline to prosecute', fx: { approval: -2 }, log: 'You declined. There were marches outside your office for a month.' },
    ] },
  { id: 'death', when: (s, y) => y >= 1977 && (s.character.countryId ?? 'US') === 'US', title: 'Life or Death', icon: '⚰️',
    text: 'A double murder with no doubt about who did it. The victims\' families are split on whether you should seek the death penalty.',
    options: [
      { id: 'seek', label: '⚰️ Seek death', fx: { approval: 2, happy: -3 }, log: 'You sought death. The appeals will outlast your time in office.' },
      { id: 'life', label: '🔒 Seek life without parole', fx: { approval: -1, happy: 2 }, log: 'You sought life without parole. Half the families thanked you; the other half didn\'t speak to you again.' },
    ] },
  { id: 'bail', when: (s, y) => y >= 2015, title: 'Cash Bail', icon: '💵',
    text: 'Hundreds are held in the county jail on low-level charges because they can\'t post a few hundred dollars.',
    options: [
      { id: 'end', label: '🔓 Stop asking for cash bail on low-level charges', fx: { approval: -1, perf: 2 }, log: 'You stopped asking for cash bail on minor charges. The jail emptied by a fifth.', risk: { chance: 0.25, fx: { approval: -10 }, log: 'A man released under your policy was arrested for a shooting. Every station led with it.' } },
      { id: 'keep', label: '🔒 Keep the old practice', fx: { approval: 1 }, log: 'You kept the practice. Reformers launched a campaign against you.' },
    ] },
  { id: 'innocence', when: (s, y) => y >= 1995, title: 'The Old Conviction', icon: '🧬',
    text: 'New DNA results cast doubt on a murder conviction your office won twenty years ago. The prosecutor who won it now runs your homicide unit.',
    options: [
      { id: 'reopen', label: '🔍 Reopen it', fx: { approval: 1, perf: 3, happy: 2 }, log: 'You reopened the case. A man who had spent twenty years inside walked free.' },
      { id: 'defend', label: '🛡️ Defend the conviction', fx: { approval: -1, perf: -2 }, log: 'You defended the conviction.', risk: { chance: 0.35, fx: { approval: -12 }, log: 'A judge freed him anyway, and called your office\'s conduct a disgrace.' } },
    ] },
];

/** The City Manager's calls. */
const CITY_MANAGER_CALLS = [
  { id: 'deficit', when: () => true, title: 'The Deficit', icon: '📉',
    text: 'Sales tax came in under forecast. The budget is short, and the council wants your plan by Friday.',
    options: [
      { id: 'cut', label: '✂️ Cut library hours and the parks crews', fx: { approval: -2, perf: 2 }, log: 'You closed the branch libraries on Mondays. The budget balanced.' },
      { id: 'fees', label: '🧾 Raise fees and draw on the reserves', fx: { approval: 1, perf: -2 }, log: 'You raised fees and drew down the reserves. The rating agency took note.' },
    ] },
  { id: 'stadium', when: (s, y) => y >= 1960, title: 'The Stadium', icon: '🏟️',
    text: 'The team will leave town unless the city builds it a new stadium. The owner wants a public subsidy.',
    options: [
      { id: 'build', label: '🏗️ Negotiate the subsidy', fx: { approval: 3, perf: -2 }, log: 'The city financed the stadium. The team stayed; the bonds will be paid for thirty years.' },
      { id: 'refuse', label: '🚫 Refuse public money', fx: { approval: -3, perf: 2 }, log: 'You refused. The team left for the suburbs.' },
    ] },
  { id: 'chief', when: () => true, title: 'The Police Chief', icon: '🚓',
    text: 'The police chief you appointed is at the centre of a scandal over doctored crime statistics.',
    options: [
      { id: 'fire', label: '📨 Ask for his resignation', fx: { approval: 2, perf: 2 }, log: 'The chief resigned. The union was furious; the council relieved.' },
      { id: 'back', label: '🛡️ Back him pending an inquiry', fx: { approval: -2 }, log: 'You backed him.', risk: { chance: 0.35, fx: { approval: -10 }, log: 'The inquiry found worse than the papers had. The council asked why you had waited.' } },
    ] },
  { id: 'water', when: () => true, title: 'The Water Mains', icon: '🚰',
    text: 'The water mains are a century old. A break flooded downtown last spring. Replacing them means a bond and higher bills.',
    options: [
      { id: 'bond', label: '🏦 Put the bond to the voters', fx: { approval: -1, perf: 3 }, log: 'The bond passed narrowly. The digging began the next summer.' },
      { id: 'patch', label: '🩹 Patch them for now', fx: { approval: 1, perf: -2 }, log: 'You patched the worst stretches.', risk: { chance: 0.3, fx: { approval: -8 }, log: 'A main burst under the hospital. The council asked what you had known.' } },
    ] },
];
const CALLS_BY = { sheriff: SHERIFF_CALLS, districtAttorney: DA_CALLS, cityManager: CITY_MANAGER_CALLS };

function year(ctx) {
  const { state } = ctx;
  const officeId = postOf(state);
  if (officeId && !officeJob(state, officeId)) swearIn(ctx, officeId);
  if (!officeId && officeJob(state)) return leaveOffice(ctx);
  const job = officeJob(state);
  if (!job || state.prompts.some((p) => p.type === 'sheriffOffice.call')) return;
  const s = state.sheriffOffice ??= { morale: 60, decided: -9, since: state.character.age, office: job.electedOffice };
  const rng = rngOf(state);
  // A department that doesn't trust its head shows it: sick-outs, leaks, a rival's campaign.
  if (s.morale < 30) approval(state, -2);
  if (state.character.age - s.decided < 1 || !rng.chance(0.55)) return;
  const y = yearNow(state);
  const pool = (CALLS_BY[job.electedOffice] ?? []).filter((c) => c.when(state, y));
  if (!pool.length) return;
  const c = rng.pick(pool);
  s.decided = state.character.age;
  ctx.prompt({ type: 'sheriffOffice.call', icon: c.icon, title: c.title, text: c.text, data: { id: c.id, office: job.electedOffice }, options: c.options.map((o) => ({ id: o.id, label: o.label })) });
}

export const SheriffOfficeModule = {
  id: 'sheriffOffice',
  order: 31.5,
  setup(engine) {
    engine.bus.on('politics:officeChanged', ({ ctx, officeId }) => {
      if (!ctx) return;
      if (POSTS[officeId]) swearIn(ctx, officeId);
      else if (officeJob(ctx.state)) leaveOffice(ctx);
    });
  },
  onAgeUp(ctx) { year(ctx); },
  resolvers: {
    call(ctx, data, optionId) {
      const { state } = ctx;
      const c = (CALLS_BY[data?.office ?? 'sheriff'] ?? []).find((x) => x.id === data?.id);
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
