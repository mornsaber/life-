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
  judge: { template: 'judiciary', levelId: 'judge', title: 'Judge', icon: '⚖️', oath: (j) => `You took the judicial oath and put on the robe: a judge of the ${j.employer?.name ?? 'trial court'}, with a courtroom, a docket and a clerk of your own.`, farewell: 'You heard your last case, signed your last orders and handed the docket to your successor.' },
  coroner: { template: 'coroner', levelId: 'coroner', title: 'Coroner', icon: '🩻', oath: (j) => `You were sworn in as Coroner: ${j.employer?.name ?? 'the office'}, its death investigators and every unexplained death in the county are yours to rule on.`, farewell: 'You signed your last death certificate as Coroner.' },
  constable: { template: 'constable', levelId: 'constable', title: 'Constable', icon: '⭐', oath: (j) => `You took the oath as Constable of ${j.employer?.name?.replace(/^.*County Constable, /, '') ?? 'the precinct'}: a peace officer's star, the precinct's warrants and civil papers, and your own deputies.`, farewell: 'You turned in the precinct\'s keys and your star to the new Constable.' },
  countyClerk: { template: 'countyClerk', levelId: 'countyClerk', title: 'County Clerk', icon: '📚', oath: (j) => `You were sworn in as County Clerk: the deeds, the marriage licences, the county's records and the people who keep them answer to you.`, farewell: 'You handed the seal of the County Clerk to your successor.' },
  countyTreasurer: { template: 'countyTreasurer', levelId: 'treasurer', title: 'County Treasurer', icon: '🏦', oath: () => 'You were sworn in as County Treasurer: the property-tax rolls, the county\'s bank accounts and its investment pool are in your keeping.', farewell: 'You balanced the books one last time and handed the vault keys to your successor.' },
  // An office that is not a career's head: the commissioner oversees the force but isn't a police officer.
  gb_pcc: { template: null, title: 'Police and Crime Commissioner', icon: '🚓', oath: () => 'You signed the declaration of acceptance as Police and Crime Commissioner: the force\'s budget, the police and crime plan, and the Chief Constable\'s job are yours to hold to account.', farewell: 'You handed over to the new Police and Crime Commissioner.' },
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
  // An oversight office with no career of its own: its calls, no job.
  if (!post.template) {
    if (state.sheriffOffice?.office === officeId) return null;
    state.sheriffOffice = { morale: 60, decided: -9, since: state.character.age, office: officeId };
    ctx.log(post.oath(null), post.icon, 'milestone');
    return null;
  }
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
  const held = ctx.state.sheriffOffice?.office;
  if (!job && held && POSTS[held] && !POSTS[held].template) {
    delete ctx.state.sheriffOffice;
    return ctx.log(POSTS[held].farewell, POSTS[held].icon);
  }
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
const US = (s) => (s.character.countryId ?? 'US') === 'US';

/** A trial judge's calls. */
const JUDGE_CALLS = [
  { id: 'donor', when: () => true, title: 'A Donor\'s Case', icon: '⚖️',
    text: 'A lawyer who raised money for your last campaign has a big civil case on your docket. Nothing in the rules forces you off it.',
    options: [
      { id: 'recuse', label: '🚪 Step aside: send it to another judge', fx: { approval: 1, perf: 2 }, log: 'You recused yourself. The lawyer stopped returning your campaign\'s calls.' },
      { id: 'hear', label: '⚖️ Hear it: you\'ll rule on the law', fx: { perf: -1 }, log: 'You kept the case.', risk: { chance: 0.3, fx: { approval: -10 }, log: 'You ruled for the donor\'s client. A reporter added up the contributions.' } },
    ] },
  { id: 'bail', when: () => true, title: 'The Bail Hearing', icon: '🔒',
    text: 'A man charged with beating his girlfriend asks for release. He has no record, a job and a lawyer who says he\'s no danger. She says he is.',
    options: [
      { id: 'hold', label: '🔒 Hold him', fx: { approval: 1, happy: -1 }, log: 'You denied bail. He lost his job while he waited for trial.' },
      { id: 'release', label: '🔓 Release him with a no-contact order', fx: { approval: -1 }, log: 'You released him with conditions.', risk: { chance: 0.2, fx: { approval: -14 }, log: 'He went to her apartment two nights later. Your name led the evening news.' } },
    ] },
  { id: 'warrant', when: (s, y) => y >= 1961, title: 'The Late-Night Warrant', icon: '📜',
    text: 'Midnight, at your kitchen table: a detective with a search warrant affidavit. The informant is anonymous and the details are thin.',
    options: [
      { id: 'sign', label: '✍️ Sign it', fx: { perf: -1 }, log: 'You signed it.', risk: { chance: 0.25, fx: { approval: -6 }, log: 'The raid hit the wrong house. The family\'s lawyer subpoenaed your affidavit file.' } },
      { id: 'refuse', label: '🚫 Send him back for more', fx: { perf: 2 }, log: 'You told him to come back with corroboration. He did, two days later.' },
    ] },
  { id: 'sentence', when: (s, y) => y >= 1975, title: 'The Sentence', icon: '🧑‍⚖️',
    text: 'A nineteen-year-old pleaded guilty to selling drugs near a school. The sentencing law asks for years; the probation report asks for treatment.',
    options: [
      { id: 'law', label: '📖 Impose what the law prescribes', fx: { approval: 1, happy: -2 }, log: 'You imposed the sentence the statute called for. His mother wept in the gallery.' },
      { id: 'mercy', label: '🌱 Go to the bottom of the range, with treatment', fx: { approval: -1, happy: 2, perf: 1 }, log: 'You gave him the lowest term you could and a treatment program.' },
    ] },
  { id: 'jury', when: () => true, title: 'The Juror', icon: '🗳️',
    text: 'Three weeks into a murder trial, the bailiff tells you a juror has been reading about the case online.',
    options: [
      { id: 'mistrial', label: '🔁 Declare a mistrial', fx: { approval: -1, perf: 2 }, log: 'You declared a mistrial. The victim\'s family will sit through it all again.' },
      { id: 'alternate', label: '🪑 Excuse the juror and seat an alternate', fx: { perf: 1 }, log: 'You seated an alternate and instructed the jury again.', risk: { chance: 0.2, fx: { approval: -6 }, log: 'The appeals court reversed the conviction: the juror had talked.' } },
    ] },
];

/** The Coroner's calls. */
const CORONER_CALLS = [
  { id: 'custody', when: () => true, title: 'Death in Custody', icon: '🩻',
    text: 'A man died in the county jail after deputies restrained him. The Sheriff\'s people want a quick finding of natural causes. Your pathologist isn\'t sure.',
    options: [
      { id: 'homicide', label: '📋 Rule it a homicide: death at the hands of others', fx: { approval: 1, perf: 3, morale: -2 }, log: 'You ruled it a homicide. The Sheriff endorsed your opponent.' },
      { id: 'undetermined', label: '❔ Rule it undetermined', fx: { approval: -1 }, log: 'You ruled the manner undetermined.', risk: { chance: 0.3, fx: { approval: -10 }, log: 'The family\'s independent autopsy found compression of the neck. The papers asked what you were protecting.' } },
    ] },
  { id: 'overdoses', when: (s, y) => y >= 1999 && US(s), title: 'The Overdoses', icon: '💊',
    text: 'Your office is counting overdose deaths faster than ever. The morgue is full and the investigators are exhausted.',
    options: [
      { id: 'alarm', label: '📣 Publish the numbers every week and name the drug', fx: { approval: 2, perf: 2, morale: -1 }, log: 'You put out weekly counts. The county board found money for treatment and a refrigerated trailer.' },
      { id: 'quiet', label: '🗂️ Keep to the annual report', fx: { approval: -1, morale: 1 }, log: 'You kept to the annual report.' },
    ] },
  { id: 'insurance', when: () => true, title: 'Accident or Suicide', icon: '📝',
    text: 'A man drove into a bridge pier on a dry night. His widow begs you not to call it suicide: the life insurance won\'t pay if you do.',
    options: [
      { id: 'evidence', label: '🔬 Rule on the evidence', fx: { perf: 2, happy: -2 }, log: 'You ruled on what the evidence showed. You didn\'t sleep well.' },
      { id: 'accident', label: '🕊️ Give her the benefit of the doubt: accident', fx: { happy: 1, perf: -2 }, log: 'You ruled it an accident.', risk: { chance: 0.2, fx: { approval: -6 }, log: 'The insurer sued and subpoenaed your file. The note the police found was in it.' } },
    ] },
  { id: 'heat', when: () => true, title: 'The Heat Wave', icon: '🌡️',
    text: 'A week of heat has filled the morgue with old people who died alone in shut apartments. The county wants to keep the count down.',
    options: [
      { id: 'count', label: '📊 Count every heat death as one', fx: { approval: 1, perf: 3 }, log: 'You counted them all. The number shocked the county into opening cooling centres.' },
      { id: 'narrow', label: '✂️ Count only clear cases', fx: { approval: 1, perf: -2 }, log: 'You counted only the clear cases. The official toll was small.' },
    ] },
];

/** A precinct Constable's calls. */
const CONSTABLE_CALLS = [
  { id: 'writs', when: () => true, title: 'The Writs', icon: '📜',
    text: 'The justice court has issued a stack of eviction writs. Your deputies execute them. One is for a disabled veteran.',
    options: [
      { id: 'serve', label: '📜 Execute them as ordered', fx: { approval: 1, morale: 1 }, log: 'Your deputies executed every writ. One of them paid the veteran\'s storage unit out of his own pocket.' },
      { id: 'help', label: '🤝 Serve them, with a social worker along', fx: { approval: 2, morale: -1, happy: 2 }, log: 'You sent a caseworker out with every eviction team. A few families found somewhere to go.' },
    ] },
  { id: 'contract', when: (s, y) => y >= 1980, title: 'The Contract Patrol', icon: '🏘️',
    text: 'A wealthy subdivision offers to pay for three deputies to patrol only its streets. The rest of the precinct is short of cover.',
    options: [
      { id: 'sign', label: '✍️ Sign the contract: it pays for itself', fx: { approval: 1, morale: 3 }, log: 'You signed it. The subdivision got its patrols; the apartments across the highway noticed.' },
      { id: 'refuse', label: '🚫 Deputies patrol the whole precinct', fx: { approval: -1, morale: -2, perf: 2 }, log: 'You turned the contract down.' },
    ] },
  { id: 'tickets', when: (s, y) => y >= 1960, title: 'The Ticket Quota', icon: '🚗',
    text: 'The county wants your deputies writing more traffic tickets on the highway through the precinct: the fines fund the courts.',
    options: [
      { id: 'write', label: '🧾 Write the tickets', fx: { approval: -1, morale: -1 }, log: 'Your deputies wrote the tickets. Truckers started calling the stretch a speed trap.' },
      { id: 'safety', label: '🛑 Enforce for safety, not revenue', fx: { approval: 1, perf: 1 }, log: 'You told the commissioners your deputies weren\'t tax collectors.' },
    ] },
  { id: 'sheriff', when: () => true, title: 'The Sheriff\'s Turf', icon: '⭐',
    text: 'The Sheriff wants your deputies off patrol and back to serving papers. Two badges, one county, and an election next year.',
    options: [
      { id: 'fight', label: '📣 Fight it in public', fx: { approval: 2, morale: 3 }, log: 'You took the turf war to the voters.' },
      { id: 'deal', label: '🤝 Divide the work: you take the warrants', fx: { approval: -1, morale: -1, perf: 2 }, log: 'You and the Sheriff split the work. It held, mostly.' },
    ] },
];

/** The County Clerk's calls. */
const CLERK_CALLS = [
  { id: 'licences', when: (s, y) => y >= 2015 && US(s), title: 'The Marriage Licences', icon: '💍',
    text: 'The Supreme Court has ruled: same-sex couples can marry. Two of your deputy clerks say issuing the licences violates their faith.',
    options: [
      { id: 'issue', label: '✍️ Issue them, and let the objectors swap desks', fx: { approval: 1, perf: 3 }, log: 'You issued the licences that afternoon and moved the two clerks to recording.' },
      { id: 'refuse', label: '🚫 Stop issuing licences to anyone', fx: { approval: -2, perf: -6 }, log: 'You stopped issuing licences.', risk: { chance: 0.6, fx: { approval: -15 }, log: 'A federal judge ordered you to issue them, then held you in contempt.' } },
    ] },
  { id: 'recount', when: (s, y) => y >= 1960, title: 'The Recount', icon: '🗳️',
    text: 'A county race came down to forty votes. Your office counts, and both sides have lawyers in your lobby.',
    options: [
      { id: 'open', label: '👀 Count in public, every ballot on camera', fx: { approval: 2, perf: 2 }, log: 'You counted in the open. The loser grumbled, but conceded.' },
      { id: 'fast', label: '⏱️ Certify fast and move on', fx: { approval: -1 }, log: 'You certified quickly.', risk: { chance: 0.3, fx: { approval: -10 }, log: 'A box of uncounted ballots turned up in a storeroom.' } },
    ] },
  { id: 'threats', when: (s, y) => y >= 2020 && US(s), title: 'The Threats', icon: '📞',
    text: 'After the election your office gets threats every day. Half your election staff want to quit.',
    options: [
      { id: 'protect', label: '🛡️ Ask the county for security and stand by your staff', fx: { approval: 1, morale: 4, happy: -2 }, log: 'You got guards for the office and stood up for your clerks at the board meeting.' },
      { id: 'quiet', label: '🤐 Keep your head down', fx: { morale: -4 }, log: 'You said nothing. Two of your best people left.' },
    ] },
  { id: 'records', when: (s, y) => y >= 1995, title: 'The Old Deeds', icon: '🗄️',
    text: 'Your office is putting a century of land records online. Some of the old deeds carry covenants barring sale to Black or Jewish buyers.',
    options: [
      { id: 'flag', label: '🏷️ Flag them as void and say so publicly', fx: { approval: 1, perf: 2 }, log: 'You flagged every racial covenant as unenforceable and published the count.' },
      { id: 'scan', label: '📠 Just scan them: records are records', fx: { perf: 1 }, log: 'You scanned them as they were.' },
    ] },
];

/** The County Treasurer's calls. */
const TREASURER_CALLS = [
  { id: 'pool', when: (s, y) => y >= 1985, title: 'The Investment Pool', icon: '📈',
    text: 'A Wall Street salesman offers to lift the county\'s investment returns with leveraged notes. The board loves the numbers.',
    options: [
      { id: 'safe', label: '🛡️ Stick to Treasuries and CDs', fx: { approval: -1, perf: 3 }, log: 'You kept the money in safe paper. The board grumbled about returns.' },
      { id: 'leverage', label: '🎲 Take the higher yield', fx: { approval: 2, perf: -2 }, log: 'You took the yield.', risk: { chance: 0.3, fx: { approval: -20 }, log: 'Rates rose. The notes collapsed, and the county\'s pool lost hundreds of millions.' } },
    ] },
  { id: 'foreclosure', when: () => true, title: 'The Tax Sale', icon: '🏚️',
    text: 'An eighty-year-old widow owes three years of property tax. The law says her house goes to the tax sale.',
    options: [
      { id: 'plan', label: '🤝 Find her a payment plan and an exemption', fx: { approval: 2, happy: 2, perf: 1 }, log: 'You found her a senior exemption and a payment plan.' },
      { id: 'sale', label: '🔨 Send it to the sale', fx: { approval: -2, perf: 1 }, log: 'The house went to auction. An investor bought it for the back taxes.' },
    ] },
  { id: 'bank', when: (s, y) => y < 1934 && US(s), title: 'The Shaky Bank', icon: '🏦',
    text: 'A local bank holding a third of the county\'s deposits is rumoured to be in trouble. Pulling the money out could cause a run.',
    options: [
      { id: 'pull', label: '🏃 Move the county\'s money now', fx: { perf: 3, approval: -1 }, log: 'You moved the deposits. The bank closed its doors a month later; the county\'s money was safe.' },
      { id: 'stay', label: '🤞 Stand by the bank', fx: { approval: 1 }, log: 'You stood by the bank.', risk: { chance: 0.4, fx: { approval: -15 }, log: 'The bank failed. The county\'s deposits went with it.' } },
    ] },
  { id: 'disaster', when: () => true, title: 'After the Storm', icon: '🌪️',
    text: 'A tornado tore through the county. The tax bills go out next month.',
    options: [
      { id: 'delay', label: '📆 Push back the deadline for the hardest-hit', fx: { approval: 2, happy: 1 }, log: 'You extended the deadline for damaged properties.' },
      { id: 'collect', label: '🧾 Collect on time: the schools need it', fx: { approval: -1, perf: 1 }, log: 'You collected on schedule.' },
    ] },
];

/** A Police and Crime Commissioner's calls (England and Wales, from 2012). */
const PCC_CALLS = [
  { id: 'precept', when: () => true, title: 'The Precept', icon: '💷',
    text: 'The force says it needs more money. You set the policing precept on everyone\'s council tax.',
    options: [
      { id: 'raise', label: '⬆️ Raise it to the cap for more officers', fx: { approval: -2, morale: 4 }, log: 'You raised the precept to the cap. The panel approved it, narrowly.' },
      { id: 'freeze', label: '🧊 Freeze it', fx: { approval: 2, morale: -3 }, log: 'You froze the precept. The Chief Constable warned of cuts.' },
    ] },
  { id: 'chief', when: () => true, title: 'The Chief Constable', icon: '👮',
    text: 'You\'ve lost confidence in the Chief Constable over a botched investigation. The law lets you ask for their resignation.',
    options: [
      { id: 'remove', label: '📨 Begin the process to remove them', fx: { approval: 1, morale: -4 }, log: 'You started the process. The police and crime panel held a stormy hearing.' },
      { id: 'back', label: '🤝 Back them with an improvement plan', fx: { approval: -1, morale: 2 }, log: 'You kept the Chief Constable and set them a plan.' },
    ] },
  { id: 'stations', when: () => true, title: 'The Front Counters', icon: '🏢',
    text: 'The force wants to close half its station front counters to save money and put officers on the street.',
    options: [
      { id: 'close', label: '🔒 Agree: officers over counters', fx: { approval: -2, morale: 2 }, log: 'The counters closed. The villages wrote letters.' },
      { id: 'keep', label: '🏘️ Keep them open', fx: { approval: 2, morale: -2 }, log: 'You kept the counters open and found the savings elsewhere.' },
    ] },
  { id: 'victims', when: () => true, title: 'Victims\' Services', icon: '🤲',
    text: 'You commission the area\'s victims\' services. The domestic abuse charities want more; so does the rape crisis centre.',
    options: [
      { id: 'fund', label: '💰 Fund both, from the reserves', fx: { approval: 2, happy: 2 }, log: 'You funded both and drew down the reserves.' },
      { id: 'split', label: '⚖️ Split what there is', fx: { approval: -1 }, log: 'You split the budget. Neither charity was happy.' },
    ] },
];
const CALLS_BY = { sheriff: SHERIFF_CALLS, districtAttorney: DA_CALLS, cityManager: CITY_MANAGER_CALLS, judge: JUDGE_CALLS, coroner: CORONER_CALLS, constable: CONSTABLE_CALLS, countyClerk: CLERK_CALLS, countyTreasurer: TREASURER_CALLS, gb_pcc: PCC_CALLS };

function year(ctx) {
  const { state } = ctx;
  const officeId = postOf(state);
  const jobless = officeId && !POSTS[officeId].template;
  if (officeId && !jobless && !officeJob(state, officeId)) swearIn(ctx, officeId);
  if (jobless && state.sheriffOffice?.office !== officeId) swearIn(ctx, officeId);
  if (!officeId && (officeJob(state) || (state.sheriffOffice && !POSTS[state.sheriffOffice.office]?.template))) return leaveOffice(ctx);
  const job = officeJob(state);
  const active = job?.electedOffice ?? (jobless ? officeId : null);
  if (!active || state.prompts.some((p) => p.type === 'sheriffOffice.call')) return;
  const s = state.sheriffOffice ??= { morale: 60, decided: -9, since: state.character.age, office: active };
  const rng = rngOf(state);
  // A department that doesn't trust its head shows it: sick-outs, leaks, a rival's campaign.
  if (s.morale < 30) approval(state, -2);
  if (state.character.age - s.decided < 1 || !rng.chance(0.55)) return;
  const y = yearNow(state);
  const pool = (CALLS_BY[active] ?? []).filter((c) => c.when(state, y));
  if (!pool.length) return;
  const c = rng.pick(pool);
  s.decided = state.character.age;
  ctx.prompt({ type: 'sheriffOffice.call', icon: c.icon, title: c.title, text: c.text, data: { id: c.id, office: active }, options: c.options.map((o) => ({ id: o.id, label: o.label })) });
}

export const SheriffOfficeModule = {
  id: 'sheriffOffice',
  order: 31.5,
  setup(engine) {
    engine.bus.on('politics:officeChanged', ({ ctx, officeId }) => {
      if (!ctx) return;
      if (POSTS[officeId]) swearIn(ctx, officeId);
      else if (officeJob(ctx.state) || ctx.state.sheriffOffice) leaveOffice(ctx);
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
