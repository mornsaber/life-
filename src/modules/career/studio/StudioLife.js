/**
 * Kitchens, hotels, fashion houses and drawing offices: the moments of those trades in their day.
 *
 *   Kitchens   the brigade at the pass; the lone diner who might be a Michelin inspector (only where
 *              and when the guide starred restaurants: StudioData.MICHELIN_FROM); television's call
 *              to a cook (the BBC's from 1937, America's from 1946) and the celebrity that follows;
 *              a backer who wants to open a restaurant around you (most new restaurants close).
 *   Hotels     the year's tips, by the custom of the country; the famous guest and the papers;
 *              the concierge's desk and the golden keys of Les Clefs d'Or (Paris 1929, worldwide 1952).
 *   Fashion    the season's collections (Paris, New York's Press Week 1943, Milan 1958, London 1984);
 *              copies under licence, then ready-to-wear and the licences; the cheap factory abroad
 *              and, after Rana Plaza (2013), the audit; a model told to lose weight; a model
 *              ageing out of the work in her late twenties.
 *   Drawing    articled pupils before the degree (to about 1900); the post-war housing drives and
 *              system-built towers (with Ronan Point, 1968, waiting for Britain's); Brutalism's raw
 *              concrete (1955–79); the skyscraper race; the drawings someone wants you to stamp
 *              unseen. And, in their year, the collapses and fires the whole profession heard of.
 *
 * Sums are today's US dollars (ctx.today). At most one of these prompts a year.
 *
 * state.studioLife = { tv: year|null, towers: year|null, ownPlace: year|null, aged: true, clefs: true, articled: true, seen: { key: 1 } }
 */
import { Random } from '../../../core/Random.js';
import { addHonor } from '../../../core/State.js';
import { yearNow } from '../../world/Eras.js';
import { addBuzz } from '../../life/Fame.js';
import { commitOffense } from '../../legal/JusticeSystem.js';
import { leaveJob } from '../CareerEngine.js';
import { michelinHere, tvCookFrom, tvShowOf, tippingOf, clefsFrom, showingOf, backdropsFor, housingDriveOf } from './StudioData.js';

const studio = (state) => (state.studioLife ??= { tv: null, towers: null, ownPlace: null, seen: {} });
export const studioOf = (state) => state.studioLife ?? { seen: {} };
const side = (state, salt) => new Random(((state.world?.seed ?? 7) * 2654435761 + yearNow(state) * 7919 + salt) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const job = (state) => state.career?.job ?? null;
const perf = (state, n) => { const j = job(state); if (j) j.performance = Math.max(0, Math.min(100, (j.performance ?? 60) + n)); };
const grade = (j) => j?.grade ?? 1;

const KITCHEN = ['culinary'];
const HOTEL = ['hospitality'];
const BUILD = ['architecture', 'structuralEng', 'engineering'];

/* ------------------------------------------------------------------ */
/* The moments: each says when it can happen and what it asks          */
/* ------------------------------------------------------------------ */
const MOMENTS = {
  pass: {
    when: (s, y, j) => KITCHEN.includes(j.professionId) && grade(j) <= 3 && y >= 1890,
    spec: (s, y) => ({ icon: '🔥', title: 'The Pass', text: `Friday, two hundred covers. ${y < 1970 ? 'The chef' : 'Chef'} sends your plate back across the pass and shouts the kitchen silent: the sauce is split.`, options: [
      { id: 'oui', label: '🫡 "Oui, chef" — and do it again' },
      { id: 'answer', label: '🗯️ Answer back', tone: 'danger' },
    ] }),
  },
  inspector: {
    when: (s, y, j) => KITCHEN.includes(j.professionId) && grade(j) >= 3 && michelinHere(cc(s), y),
    spec: () => ({ icon: '⭐', title: 'A Table for One', text: 'A man dining alone orders the tasting menu, asks precise questions about the fish, and takes no notes you can see. The front of house is sure: an inspector.', options: [
      { id: 'same', label: '🍽️ Cook it like every other table' },
      { id: 'extra', label: '🎁 Send out extra courses' },
    ] }),
  },
  tv: {
    when: (s, y, j) => KITCHEN.includes(j.professionId) && grade(j) >= 4 && (j.performance ?? 60) >= 70 && y >= tvCookFrom(cc(s)) && !studio(s).tv,
    spec: (s, y) => ({ icon: '📺', title: 'The Television', text: `${tvShowOf(cc(s), y)}. The money is good; the kitchen will have to cope without you some days.`, options: [
      { id: 'yes', label: '🎬 Say yes' },
      { id: 'no', label: '🔪 Stay in the kitchen' },
    ] }),
  },
  ownPlace: {
    when: (s, y, j) => KITCHEN.includes(j.professionId) && grade(j) >= 3 && !(studio(s).ownPlace > y - 10),
    spec: (s, y, ctx) => {
      const stake = ctx.today(30000);
      return { icon: '🏪', title: 'Your Name Over the Door', text: 'A regular with money wants to back a restaurant of your own. He wants you to put in savings of your own too, so you care.', data: { stake }, options: [
        { id: 'open', label: `🍷 Put in your stake ($${stake.toLocaleString()})`, disabled: (s.finances?.cash ?? 0) < stake, hint: 'Most new restaurants close within a few years' },
        { id: 'no', label: '🙅 Keep cooking for someone else' },
      ] };
    },
  },
  vip: {
    when: (s, y, j) => HOTEL.includes(j.professionId),
    spec: (s, y) => {
      const who = y < 1920 ? 'a European prince travelling under another name' : y < 1960 ? 'a film star' : y < 1995 ? 'a rock band on tour' : 'a reality-television star';
      return { icon: '🛎️', title: 'A Famous Guest', text: `The hotel has ${who} staying, and the suite has been wrecked by morning. ${y < 1900 ? 'A newspaperman' : 'A reporter'} in the lobby is offering money for what you saw.`, options: [
        { id: 'discreet', label: '🤐 See nothing, say nothing' },
        { id: 'sell', label: '📰 Sell the story', tone: 'danger' },
      ] };
    },
  },
  clefs: {
    when: (s, y, j) => HOTEL.includes(j.professionId) && grade(j) >= 2 && grade(j) <= 5 && (j.yearsAtEmployer ?? 0) >= 3 && y >= clefsFrom(cc(s)) && !studio(s).clefs,
    spec: () => ({ icon: '🗝️', title: 'The Concierge\'s Desk', text: 'The hall porter is retiring. The manager wants you at the concierge\'s desk: theatre tickets at an hour\'s notice, a table nobody can get, a doctor at three in the morning. Your colleagues will put you up for the golden keys.', options: [
      { id: 'yes', label: '🗝️ Take the desk' },
      { id: 'no', label: '🙅 Stay where you are' },
    ] }),
  },
  showing: {
    when: (s, y, j) => (j.professionId === 'fashionDesign' && grade(j) >= 4) || (j.professionId === 'modelling' && grade(j) >= 3),
    spec: (s, y) => {
      const where = showingOf(cc(s), y);
      return s.career.job.professionId === 'modelling'
        ? { icon: '👠', title: 'The Collections', text: `It's the season: ${where}. A house wants you to close its show in a gown that weighs as much as you do.`, options: [{ id: 'walk', label: '👠 Walk it' }, { id: 'rest', label: '🛌 Turn it down; you\'re exhausted' }] }
        : { icon: '🪡', title: 'The Collection', text: `The season's collection goes before buyers and the press at ${where}. Play it safe, or show them something they haven't seen?`, options: [{ id: 'safe', label: '👗 What sells' }, { id: 'daring', label: '✨ Something new' }] };
    },
  },
  licence: {
    when: (s, y, j) => j.professionId === 'fashionDesign' && grade(j) >= 5 && y >= 1920,
    spec: (s, y) => ({ icon: '🏷️', title: y < 1966 ? 'Copies Under Licence' : y < 1985 ? 'Ready-to-Wear' : 'The Licences', text: y < 1966 ? 'A big department store wants to buy your models to make line-for-line copies at a fraction of the price.' : y < 1985 ? 'Couture loses money. Your backers want a ready-to-wear line in a boutique of its own.' : 'A licensing company wants your name on perfume, sunglasses and handbags.', data: { y }, options: [
      { id: 'sign', label: '✍️ Sign' },
      { id: 'refuse', label: '🙅 Keep the name rare' },
    ] }),
  },
  factory: {
    when: (s, y, j) => j.professionId === 'fashionDesign' && grade(j) >= 5 && y >= 1985,
    spec: (s, y) => ({ icon: '🧵', title: 'The Factory', text: `Production says a supplier abroad can make the line for a third of the price. ${y >= 2013 ? 'Since Rana Plaza, an audited factory under the building-safety accord costs more.' : 'Nobody has been to see the factory.'}`, options: [
      { id: 'cheap', label: '💲 The cheap factory', tone: 'danger' },
      { id: 'audited', label: '🔎 Pay for one you have inspected' },
    ] }),
  },
  weight: {
    when: (s, y, j) => j.professionId === 'modelling' && y >= 1965 && s.character.age <= 30,
    spec: (s, y) => ({ icon: '⚖️', title: 'The Measurements', text: `Your booker says the houses want you smaller: "Lose ten pounds before the season or they won't book you."${y >= 2006 ? ' Madrid turned away underweight models in 2006, and some shows now ask for a doctor\'s note.' : ''}`, options: [
      { id: 'starve', label: '🥬 Do what it takes', tone: 'danger' },
      { id: 'refuse', label: '🍝 Refuse' },
    ] }),
  },
  articles: {
    when: (s, y, j) => j.professionId === 'architecture' && y < 1900 && grade(j) <= 5 && !studio(s).articled,
    spec: (s, y, ctx) => {
      const fee = ctx.today(6000);
      return { icon: '📜', title: 'Articles', text: 'An eminent architect will take you as an articled pupil for three years: you pay him a premium, copy his drawings and learn the trade at his elbow. It is how architects are made.', data: { fee }, options: [
        { id: 'article', label: `📜 Pay the premium ($${fee.toLocaleString()})`, disabled: (s.finances?.cash ?? 0) < fee },
        { id: 'office', label: '✏️ Stay a paid draughtsman and learn as you go' },
      ] };
    },
  },
  estate: {
    when: (s, y, j) => BUILD.includes(j.professionId) && grade(j) >= 4 && Boolean(housingDriveOf(cc(s), y)) && !studio(s).towers,
    spec: (s, y) => ({ icon: '🏘️', title: 'The Housing Drive', text: `Your office has won a share of ${housingDriveOf(cc(s), y)}. The ministry wants homes fast and cheap: system-built towers of precast panels go up in weeks.`, options: [
      { id: 'towers', label: '🏢 Industrial towers: the future, and fast' },
      { id: 'low', label: '🏘️ Low-rise streets and terraces' },
    ] }),
  },
  brutal: {
    when: (s, y, j) => j.professionId === 'architecture' && grade(j) >= 5 && y >= 1955 && y < 1980,
    spec: () => ({ icon: '🧱', title: 'Béton Brut', text: 'The council wants a civic centre that says the future has arrived. The young men in your office want raw concrete, board-marked, uncompromising.', options: [
      { id: 'concrete', label: '🧱 Raw concrete' },
      { id: 'polite', label: '🏛️ Something the public will like' },
    ] }),
  },
  height: {
    when: (s, y, j) => ['architecture', 'structuralEng'].includes(j.professionId) && grade(j) >= 6 && ((cc(s) === 'US' && y >= 1885 && y <= 1931) || y >= 1990),
    spec: (s, y) => ({ icon: '🏙️', title: 'The Height Race', text: `Your client has learned a rival plans a taller tower ${y <= 1931 ? 'across town' : 'in the next city'}. He wants twenty more storeys, and the frame was designed for the height you drew.`, options: [
      { id: 'higher', label: '📈 Redesign for the record' },
      { id: 'hold', label: '🛑 Hold the design' },
    ] }),
  },
  stamp: {
    when: (s, y, j) => BUILD.includes(j.professionId) && grade(j) >= 6 && y >= (cc(s) === 'GB' && j.professionId === 'architecture' ? 1931 : 1907),
    spec: () => ({ icon: '🖋️', title: 'Sign Here', text: 'A developer wants your seal on drawings his own draughtsmen did. You never saw the site. It\'s an afternoon\'s work for a fat fee.', options: [
      { id: 'refuse', label: '🙅 Not without checking every sheet' },
      { id: 'sign', label: '🖋️ Stamp them', tone: 'danger', hint: 'Your licence, and the building, ride on it' },
    ] }),
  },
};

/** The moments open to this person this year. */
export function momentsFor(state) {
  const j = job(state);
  if (!j) return [];
  const y = yearNow(state);
  return Object.entries(MOMENTS).filter(([, m]) => m.when(state, y, j)).map(([id]) => id);
}

function ask(ctx, id) {
  const { state } = ctx;
  const spec = MOMENTS[id].spec(state, yearNow(state), ctx);
  ctx.prompt({ type: 'studio.moment', icon: spec.icon, title: spec.title, text: spec.text, data: { id, ...(spec.data ?? {}) }, options: spec.options });
}

/* ------------------------------------------------------------------ */
/* Every year: tips, the backdrop, the television, ageing models       */
/* ------------------------------------------------------------------ */
function yearly(ctx) {
  const { state } = ctx;
  const j = job(state);
  if (!j) return;
  const y = yearNow(state);
  const st = studio(state);
  for (const [, , , icon, text] of backdropsFor(cc(state), y, j.professionId)) {
    const key = `${y}.${text.slice(0, 12)}`;
    if (st.seen[key]) continue;
    st.seen[key] = 1;
    ctx.log(text, icon, 'warn');
  }
  // The front desk lives on tips, where the custom is to tip.
  if (HOTEL.includes(j.professionId) && grade(j) <= 2) {
    const t = tippingOf(cc(state), y);
    if (t.amount > 0) ctx.earn(ctx.today(Math.round(t.amount * (0.7 + side(state, 3).next() * 0.6))), 'Tips', { informal: true });
    if (!st.seen[`tips.${cc(state)}.${t.text.slice(0, 10)}`]) { st.seen[`tips.${cc(state)}.${t.text.slice(0, 10)}`] = 1; ctx.log(t.text, '🪙', 'info'); }
  }
  // A cook on television keeps earning from it while still at the stove.
  if (st.tv && KITCHEN.includes(j.professionId)) { ctx.earn(ctx.today(15000), 'Television and cookbooks'); addBuzz(state, 2); }
  // Models age out: bookings fall from the mid-twenties.
  if (j.professionId === 'modelling' && grade(j) < 8 && j.levelId !== 'booker' && j.levelId !== 'agencyHead') {
    const age = state.character.age;
    if (age >= 26) { perf(state, -6); if (age === 26) ctx.log('The bookings are slowing. The new faces at castings are nineteen.', '📉', 'warn'); }
    if (age >= 28 && !st.aged) {
      st.aged = true;
      return ctx.prompt({ type: 'studio.moment', icon: '🕰️', title: 'Ageing Out', text: 'At twenty-eight you are old for this work. Your booker suggests catalogues and knitwear, or something else entirely.', data: { id: 'aged' }, options: [
        { id: 'quit', label: '👋 Hang up the heels' },
        { id: 'stay', label: '🧶 Catalogues and knitwear it is' },
      ] });
    }
  }
  if (state.prompts.some((p) => p.type === 'studio.moment')) return;
  const rng = side(state, 11);
  if (!rng.chance(0.3)) return;
  const open = momentsFor(state);
  if (open.length) ask(ctx, rng.pick(open));
}

/* ------------------------------------------------------------------ */
/* Answers                                                             */
/* ------------------------------------------------------------------ */
function resolve(ctx, data, optionId) {
  const { state, rng } = ctx;
  const st = studio(state);
  const y = yearNow(state);
  const say = (text, icon, tone = 'info') => ctx.log(text, icon, tone);
  switch (`${data.id}:${optionId}`) {
    case 'pass:oui': perf(state, 4); ctx.stat('stress', 4); return say('You did it again, faster. By midnight the chef had forgotten; you hadn\'t.', '🫡');
    case 'pass:answer': perf(state, -8); ctx.stat('happiness', 2); return say('The kitchen went silent. You were on the pot-wash for a week.', '🗯️', 'warn');
    case 'inspector:same': perf(state, 4); return say('You cooked it the way you cook it. He paid, thanked the waiter and left.', '🍽️', 'good');
    case 'inspector:extra':
      if (rng.chance(0.45)) { perf(state, 7); return say('He ate every course and asked to meet the chef.', '⭐', 'good'); }
      perf(state, -4); return say('He was a salesman from out of town. The real inspector, it turned out, came the week the fish was late.', '🙃', 'warn');
    case 'tv:yes': st.tv = y; addBuzz(state, 12); ctx.earn(ctx.today(40000), 'Television fee'); ctx.stat('stress', 5); return say('The camera liked you. Strangers stop you in the street to ask about your sauce.', '📺', 'milestone');
    case 'tv:no': return say('You stayed at the stove. Someone else from the city got the show.', '🔪');
    case 'ownPlace:open': {
      st.ownPlace = y;
      if (!ctx.spend(data.stake, 'Stake in a restaurant of your own')) return say('You couldn\'t raise your stake. The backer found another chef.', '🏪', 'warn');
      ctx.stat('stress', 10);
      // Approximation: studies of new restaurants find most close within three years.
      if (rng.chance(0.4)) { ctx.earn(Math.round(data.stake * (2 + rng.next() * 3)), 'Your restaurant\'s profits'); perf(state, 6); addBuzz(state, 5); return say('Three years on, your restaurant is full every night and the backer has had his money back twice over.', '🍷', 'milestone'); }
      return say('The rent went up, the reviews were kind and the room stayed half empty. You closed in the second winter and lost your stake.', '🏚️', 'bad');
    }
    case 'ownPlace:no': return say('You kept cooking for someone else, and kept your savings.', '🙅');
    case 'vip:discreet': perf(state, 5); ctx.earn(ctx.today(800), 'A thank-you from a famous guest', { informal: true }); return say('The guest\'s manager pressed an envelope into your hand on the way out.', '🤐', 'good');
    case 'vip:sell':
      ctx.earn(ctx.today(5000), 'Sold a story to the papers', { informal: true });
      if (rng.chance(0.4)) { say('The story ran, and the manager knew exactly who had talked.', '📰', 'bad'); return leaveJob(ctx, 'sold a guest\'s story to the papers', { fired: true }); }
      return say('The story ran. Nobody worked out it was you.', '📰', 'warn');
    case 'clefs:yes':
      st.clefs = true; perf(state, 6);
      addHonor(state, { id: 'studio.clefsDor', source: 'civil', name: 'Les Clefs d\'Or (the golden keys)', icon: '🗝️', prestige: 4, precedence: 5, citation: 'Admitted to the society of hotel concierges.' });
      return say('Golden crossed keys on your lapels: there is nothing in this city you can\'t get.', '🗝️', 'milestone');
    case 'clefs:no': st.clefs = true; return say('Someone else took the desk.', '🛎️');
    case 'showing:walk': perf(state, 6); addBuzz(state, 3); ctx.stat('stress', 4); return say('You closed the show. The photographs ran everywhere.', '👠', 'good');
    case 'showing:rest': perf(state, -3); return say('Someone else closed the show. The booker was cool with you for a month.', '🛌');
    case 'showing:safe': perf(state, 3); return say('The buyers ordered; the press yawned.', '👗');
    case 'showing:daring':
      if (rng.chance(0.45)) { perf(state, 10); addBuzz(state, 6); return say('The press called it the collection of the season. The order books filled.', '✨', 'milestone'); }
      perf(state, -8); return say('The press savaged it. Two buyers cancelled.', '🥀', 'warn');
    case 'licence:sign': ctx.earn(ctx.today(rng.int(40, 150) * 1000), data.y < 1966 ? 'Licence fees for copies' : 'Licensing income'); return say(data.y < 1966 ? 'Your models went into department stores at a tenth of the price. The fees were very good.' : 'Your name is on things in every airport now. The money is very good; the purists sniff.', '🏷️', 'good');
    case 'licence:refuse': perf(state, 2); return say('You kept the name rare. The accountants despaired.', '🙅');
    case 'factory:cheap':
      ctx.earn(ctx.today(25000), 'Bonus on production savings');
      if (y >= 2005 && rng.chance(0.25)) { perf(state, -12); return say('Campaigners found your labels in a factory with locked fire doors and children at the machines. The house dropped the supplier, and you.', '📸', 'bad'); }
      return say('The margins were wonderful. You tried not to think about the factory.', '💲', 'warn');
    case 'factory:audited': perf(state, 2); return say('You went to see the factory yourself. It cost more. You sleep fine.', '🔎', 'good');
    case 'weight:starve': perf(state, 5); ctx.stat('health', -8); ctx.stat('happiness', -4); return say('You lost the weight, and got the bookings. You were cold all the time.', '🥬', 'warn');
    case 'weight:refuse': perf(state, -5); ctx.stat('happiness', 3); return say('You refused. Some houses stopped calling; a few didn\'t care.', '🍝');
    case 'aged:quit': say('You hung up the heels.', '👋'); return leaveJob(ctx, 'aged out of modelling');
    case 'aged:stay': return say('Catalogues and knitwear: steady work, and nobody screams at you.', '🧶');
    case 'articles:article':
      st.articled = true;
      if (!ctx.spend(data.fee, 'Premium for articles to an architect')) return say('You couldn\'t raise the premium.', '📜', 'warn');
      perf(state, 10); ctx.stat('smarts', 2); return say('Three years at the great man\'s elbow. You learned to draw a cornice, run an office and flatter a client.', '📜', 'good');
    case 'articles:office': st.articled = true; return say('You learned by drawing what you were told, one sheet at a time.', '✏️');
    case 'estate:towers':
      st.towers = y; perf(state, 6); ctx.earn(ctx.today(10000), 'Bonus on the housing contract');
      if (cc(state) === 'GB' && y < 1968) return say('The towers went up in months. The minister came to cut the ribbon. You hope the joints were grouted properly.', '🏢', 'good');
      return say('The towers went up in months and families moved in from the slums. In twenty years people will argue about them.', '🏢', 'good');
    case 'estate:low': perf(state, 2); ctx.stat('happiness', 3); return say('Slower, and smaller. The streets you drew are still lived in happily.', '🏘️', 'good');
    case 'brutal:concrete': perf(state, 6); addBuzz(state, 3); return say('The critics loved it. The public called it a bunker. In fifty years they will fight over whether to list it or knock it down.', '🧱', 'good');
    case 'brutal:polite': perf(state, 2); return say('The public liked it. The critics didn\'t notice it.', '🏛️');
    case 'height:higher':
      if (rng.chance(0.55)) { perf(state, 8); addBuzz(state, 6); return say('Twenty more storeys, a deeper foundation and a new wind analysis. For a while it was the tallest in the land.', '🏙️', 'milestone'); }
      perf(state, -10); ctx.stat('stress', 10); return say('The redesign ran late and over budget. The rival topped out first, and the client blamed you.', '🏗️', 'bad');
    case 'height:hold': perf(state, -2); return say('The client found another firm for the extension. Your tower stands as you drew it.', '🛑');
    case 'stamp:refuse': perf(state, -2); return say('The developer found someone less particular.', '🙅');
    case 'stamp:sign':
      ctx.earn(ctx.today(12000), 'Fee for stamping drawings');
      commitOffense(ctx, { offenseId: 'falsifiedInspection', discovery: 0.2, evidence: 0.8, context: 'sealing drawings you never checked' });
      return say('An afternoon, a seal, a cheque. The building is someone else\'s problem — until it isn\'t.', '🖋️', 'warn');
    default: return undefined;
  }
}

export const StudioLifeModule = {
  id: 'studio',
  order: 32.1,
  onAgeUp(ctx) { if (ctx.state.character.alive) yearly(ctx); },
  resolvers: { moment: resolve },
};
