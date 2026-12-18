/**
 * Government House: the years at the top of a colonial service (careers-colonial.js, the
 * `governor` rung). A district officer's year is a dispute or a march (world/ColonialLife.js); a
 * governor's is the colony's: its council, its nationalists, its strikes and famines, the home
 * ministry's patience, and in the end the date for independence.
 *
 *   confidence  how the ministry at home rates you (the Colonial Office, the Ministry of the
 *               Colonies): too low and you are recalled
 *   unrest      the colony's temper: strikes, boycotts, and after 1945 the call for an emergency
 *   reforms     elected seats on the Legislative Council, ministers from the colony: each one
 *               cools the unrest and brings independence nearer (the colony's `pressure`)
 *   standing    how the colony's people see you (shared with ColonialLife's `state.colonial`)
 *
 * The choices also write the colony's record (`helped` / `loyal`), which the handover at
 * independence reads (world/History.js). Honours for the post (KCMG, GCMG) are world/Peerage.js's.
 *
 * state.governorship = { cc, ruler, since, confidence, unrest, reforms, emergency, inquiries, decided }
 */
import { Random, clamp } from '../../core/Random.js';
import { COUNTRIES } from './Countries.js';
import { rulerAdj, yearNow } from './Eras.js';
import { servingIn, recOf } from './ColonialLife.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { leaveJob } from '../career/CareerEngine.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x60e7 + salt)) >>> 0);
const cname = (cc) => (COUNTRIES[cc]?.name ?? cc).replace(/,.*$/, '');

/** The Governor's job, or null. */
export function governorJob(state) {
  const job = state.career?.job;
  return job && PROFESSIONS[job.professionId]?.colonial && (PROFESSIONS[job.professionId].template ?? job.professionId) === 'colonialService' && job.levelId === 'governor' && !job.nationalized ? job : null;
}

/** The ministry at home a governor answers to, in its year. */
export function homeMinistry(ruler, cc, y) {
  if (ruler === 'GB') return cc === 'IN' && y < 1947 ? 'the India Office' : 'the Colonial Office';
  if (ruler === 'FR') return y < 1946 ? 'the Ministry of the Colonies' : 'the Ministry of Overseas France';
  if (ruler === 'PT') return y < 1951 ? 'the Ministry of the Colonies' : 'the Overseas Ministry';
  return 'the Ministry of the Colonies';
}

const g = (state) => state.governorship;
function ensure(state, where) {
  const cur = state.governorship;
  if (cur && cur.cc === where.cc) return cur;
  state.governorship = { cc: where.cc, ruler: where.ruler, since: state.character.age, confidence: 60, unrest: yearNow(state) >= 1945 ? 40 : 25, reforms: 0, emergency: false, inquiries: 0, decided: -9 };
  return state.governorship;
}
const nudge = (gv, k, d) => { gv[k] = clamp(Math.round((gv[k] ?? 0) + d), 0, 100); };
const standing = (state, d) => { const c = (state.colonial ??= { standing: 50, inquiries: 0, leaveTaken: {} }); c.standing = clamp(c.standing + d, 0, 100); };

/** A visit from home: the sovereign where there is one, else a minister. */
const visitor = (ruler, y) => (ruler === 'GB' || ruler === 'NL' || ruler === 'BE' || (ruler === 'PT' && y < 1910) || (ruler === 'ES' && (y < 1931 || y >= 1975)) ? 'the sovereign' : ruler === 'FR' && y >= 1871 ? 'the President of the Republic' : 'a minister from home');

/** The year's decisions, each { id, when, build } — one at most a year. */
const DECISIONS = [
  { id: 'council', when: (s, gv, y) => y >= 1900, build: (s, gv) => ({
    title: 'The Legislative Council', icon: '🏛️',
    text: `Petitions from across ${cname(gv.cc)} ask for elected members on the Legislative Council. Your officials sit on it by right; ${homeMinistry(gv.ruler, gv.cc, yearNow(s))} wants to know what you recommend.`,
    options: [{ id: 'reform', label: '🗳️ Recommend elected seats', hint: 'Cools the colony; the old hands call it weakness' }, { id: 'refuse', label: '🚫 Advise against: the colony isn\'t ready', hint: 'London is comfortable; the petitioners are not' }] }) },
  { id: 'leader', when: (s, gv, y) => y >= 1920, build: (s, gv) => ({
    title: 'The Nationalist Leader', icon: '📣',
    text: `The leader of ${cname(gv.cc)}'s nationalist party draws crowds of thousands. Your Special Branch wants him detained; his lawyers want a meeting with you.`,
    options: [{ id: 'meet', label: '🤝 Receive him at Government House', hint: 'Talks; the settlers will be furious' }, { id: 'detain', label: '🔒 Detain him without trial', hint: 'Quiet for a year; a martyr for ten' }] }) },
  { id: 'strike', when: (s, gv, y) => y >= 1920, build: (s, gv) => ({
    title: 'The General Strike', icon: '⚒️',
    text: `The docks and the railway in ${cname(gv.cc)} have stopped. The unions want a living wage; the companies want the police.`,
    options: [{ id: 'arbitrate', label: '⚖️ Appoint a commission and lean on the companies', hint: 'Wages rise; the companies complain at home' }, { id: 'police', label: '🚔 Send in the police', hint: 'Order restored, perhaps', tone: 'danger' }] }) },
  { id: 'famine', when: () => true, build: (s, gv) => ({
    title: 'The Harvest Failed', icon: '🌾',
    text: `The rains failed across ${cname(gv.cc)}. The treasury is thin and ${homeMinistry(gv.ruler, gv.cc, yearNow(s))} has told every governor to balance the books.`,
    options: [{ id: 'relief', label: '🍲 Remit the taxes and import grain', hint: 'Lives saved; the ministry counts the cost' }, { id: 'books', label: '📒 Keep to the budget and the exports', hint: 'The ministry is pleased; the cost falls on the villages' }] }) },
  { id: 'tax', when: (s, gv, y) => y < 1960, build: (s, gv) => ({
    title: 'The Hut Tax', icon: '🛖',
    text: `The colony must pay its own way. Your treasurer proposes raising the hut and poll tax, which drives men into wage work on the estates.`,
    options: [{ id: 'raise', label: '📈 Raise it', hint: 'Revenue and labour for the estates; anger in the villages' }, { id: 'hold', label: '✋ Hold it, and cut Government House\'s own budget', hint: 'The ministry will notice the shortfall' }] }) },
  { id: 'emergency', when: (s, gv, y) => y >= 1945 && gv.unrest >= 55 && !gv.emergency, build: (s, gv) => ({
    title: 'A State of Emergency?', icon: '🚨',
    text: `Attacks on farms and police posts, a settler killed, a chief assassinated. Your security chiefs want a state of emergency: detention without trial, troops from home.`,
    options: [{ id: 'declare', label: '🚨 Declare the emergency', hint: 'Order by force; camps, trials, inquiries', tone: 'danger' }, { id: 'politics', label: '🕊️ Refuse, and open talks', hint: 'London may think you weak' }] }) },
  { id: 'independence', when: (s, gv, y) => y >= 1945 && (gv.ruler !== 'PT' || y >= 1974) && gv.reforms >= 1, build: (s, gv) => ({
    title: 'A Date for Independence', icon: '🗓️',
    text: `The colony's ministers ask for a date. ${homeMinistry(gv.ruler, gv.cc, yearNow(s))} asks you, privately, whether ${cname(gv.cc)} is ready.`,
    options: [{ id: 'soon', label: '🗓️ Advise an early date', hint: 'Hand over while there is goodwill' }, { id: 'later', label: '⏳ Advise waiting a decade', hint: 'More time to "prepare"; the nationalists won\'t wait quietly' }] }) },
  { id: 'visit', when: () => true, build: (s, gv) => ({
    title: 'A Visit from Home', icon: '👑',
    text: `${visitor(gv.ruler, yearNow(s)).replace(/^./, (c) => c.toUpperCase())} is to tour ${cname(gv.cc)}: a durbar, a garden party at Government House, a parade.`,
    options: [{ id: 'grand', label: '🎺 Lay on every ceremony', hint: 'The ministry loves it; the cost falls on the colony' }, { id: 'people', label: '🤝 Plan visits to the towns and the schools', hint: 'Fewer plumes, more handshakes' }] }) },
];

/** What a decision does: [confidence, unrest, standing, reforms, record, log, kind]. */
const EFFECTS = {
  'council.reform': [-5, -10, 8, 1, 'helped', 'You recommended elected seats. The first elections to the Legislative Council were held the next year.', 'good'],
  'council.refuse': [4, 8, -6, 0, 'loyal', 'You advised against. The ministry agreed; the petitioners started organising.'],
  'leader.meet': [-4, -8, 8, 0, 'helped', 'You received him on the veranda of Government House. He was courteous, and he did not give an inch.', 'good'],
  'leader.detain': [3, -5, -12, 0, 'loyal', 'He was detained under the regulations. The crowds stopped; his portrait went up in every market.', 'warn'],
  'strike.arbitrate': [-4, -8, 6, 0, 'helped', 'Your commission awarded a wage rise. The companies wrote to their friends in Parliament.', 'good'],
  'strike.police': [3, 6, -8, 0, 'loyal', 'The police cleared the docks. The strike broke; the bitterness didn\'t.', 'warn'],
  'famine.relief': [-8, -6, 12, 0, 'helped', 'You remitted the taxes and bought grain abroad. Fewer died than anyone feared; the ministry wrote about the deficit.', 'good'],
  'famine.books': [5, 12, -15, 0, 'loyal', 'The books balanced. The famine camps filled. Some of the dead were counted; most were not.', 'bad'],
  'tax.raise': [4, 8, -8, 0, 'loyal', 'The tax went up. Men walked to the estates to pay it.', 'warn'],
  'tax.hold': [-3, -3, 5, 0, 'helped', 'You held the tax and sold the second Government House car. The ministry noted the shortfall.'],
  'emergency.declare': [6, -10, -18, 0, 'loyal', 'You declared a state of emergency. Troops came from home; the detention camps filled.', 'bad'],
  'emergency.politics': [-10, -6, 10, 1, 'helped', 'You refused the emergency and opened talks. The settlers called for your recall; the talks held.', 'good'],
  'independence.soon': [-3, -15, 10, 1, 'helped', 'You advised an early date. The ministry took your advice; the conference began in the spring.', 'good'],
  'independence.later': [4, 12, -10, 0, 'loyal', 'You advised waiting. The nationalists heard, as they always do.', 'warn'],
  'visit.grand': [6, 2, -2, 0, null, 'The visit went off in a blaze of plumes and bunting. The ministry was delighted; the bill went to the colony.', 'good'],
  'visit.people': [2, -3, 6, 0, null, 'The visit went to the schools and the markets. The crowds were bigger than anyone expected.', 'good'],
};

/** Moments of the post, between decisions. */
const MOMENTS = [
  ['You took the salute at the sovereign\'s birthday parade in the white uniform and the plumed helmet.', '🎖️'],
  ['A garden party at Government House for four hundred: the chiefs, the merchants, the missionaries and the club.', '🫖'],
  ['You toured the far province by launch and lorry for a month, sitting under trees to hear petitions.', '🚤'],
  ['A cyclone took the roof off the hospital wing. You spent the week in gumboots.', '🌀'],
  ['You opened the colony\'s first university college. The students asked pointed questions at the reception.', '🎓'],
];

function year(ctx) {
  const { state } = ctx;
  const job = governorJob(state);
  if (!job) { if (state.governorship && !state.career?.job) delete state.governorship; return; }
  const where = servingIn(state);
  if (!where) return;
  const gv = ensure(state, where);
  const rng = rngOf(state);
  const y = yearNow(state);
  // The colony's temper rises after the war, more slowly with each reform; an emergency holds it down, at a price.
  nudge(gv, 'unrest', (y >= 1945 ? rng.int(1, 6) : rng.int(-2, 3)) - Math.min(gv.reforms, 3) * 1.5 - (gv.emergency ? 4 : 0));
  // The ministry's patience: an emergency that drags on, or a colony that boils over, wears it thin.
  if (gv.unrest >= 75) nudge(gv, 'confidence', -6);
  if (gv.confidence <= 15) {
    leaveJob(ctx, `Recalled by ${homeMinistry(gv.ruler, gv.cc, y)}`);
    delete state.governorship;
    return void ctx.log(`${homeMinistry(gv.ruler, gv.cc, y).replace(/^./, (c) => c.toUpperCase())} recalled you. A cable, a farewell parade at half strength, and the mail boat home.`, '📨', 'bad');
  }
  if (state.prompts.some((p) => p.type === 'colonialGovernor.decide')) return;
  const pool = DECISIONS.filter((d) => d.when(state, gv, y));
  if (pool.length && state.character.age - gv.decided >= 1 && rng.chance(0.7)) {
    const d = gv.emergency === false && pool.find((x) => x.id === 'emergency') && rng.chance(0.6) ? pool.find((x) => x.id === 'emergency') : rng.pick(pool);
    gv.decided = state.character.age;
    const b = d.build(state, gv);
    return void ctx.prompt({ type: 'colonialGovernor.decide', icon: b.icon, title: b.title, text: b.text, options: b.options, data: { id: d.id, cc: gv.cc } });
  }
  const [text, icon] = rng.pick(MOMENTS);
  ctx.log(text, icon);
}

export const ColonialGovernorModule = {
  id: 'colonialGovernor',
  order: 61.5,
  onAgeUp(ctx) { year(ctx); },
  resolvers: {
    decide(ctx, data, optionId) {
      const { state } = ctx;
      const gv = g(state);
      const fx = EFFECTS[`${data?.id}.${optionId}`];
      if (!gv || !fx) return;
      const [conf, unrest, stand, reforms, record, log, kind] = fx;
      nudge(gv, 'confidence', conf);
      nudge(gv, 'unrest', unrest);
      standing(state, stand);
      gv.reforms += reforms;
      if (data.id === 'emergency' && optionId === 'declare') gv.emergency = true;
      const rec = state.era?.colonies ? recOf(state, gv.cc) : null;
      if (rec && record === 'helped') { rec.helped = true; rec.pressure = (rec.pressure ?? 0) + 1 + reforms; }
      if (rec && record === 'loyal') rec.loyal = true;
      ctx.log(log, '🏛️', kind);
      // Force has a way of coming back: an inquiry into the shootings or the camps.
      const rng = rngOf(state, 77);
      if ((optionId === 'police' || optionId === 'declare' || optionId === 'detain') && rng.chance(optionId === 'declare' ? 0.35 : 0.2)) {
        gv.inquiries += 1;
        nudge(gv, 'confidence', -12);
        ctx.emit('fame:buzz', { amount: 6 });
        ctx.log(optionId === 'declare' ? 'Reports from the detention camps reached the newspapers at home. A commission of inquiry was appointed, and your name was in its terms of reference.' : 'Men were shot. An inquiry was ordered, and its report blamed the Governor\'s orders.', '📰', 'bad');
      }
    },
  },
};

/** For the career card: the colony, the years, the ministry's confidence, the temper. */
export function governorSummary(state) {
  const gv = g(state);
  if (!gv || !governorJob(state)) return null;
  const y = yearNow(state);
  return {
    colony: cname(gv.cc), ruler: rulerAdj(gv.ruler), ministry: homeMinistry(gv.ruler, gv.cc, y), years: state.character.age - gv.since,
    confidence: gv.confidence, unrest: gv.unrest, reforms: gv.reforms, emergency: gv.emergency, inquiries: gv.inquiries, standing: state.colonial?.standing ?? 50,
  };
}
