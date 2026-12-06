/**
 * Slavery, and the long road out of it.
 *
 * Who is born into it: a Black child born where and when slavery was the law (the American South
 * before 1865, Britain's Caribbean colonies before 1834, the French islands before 1848, Dutch
 * Suriname and Curaçao before 1863, Puerto Rico before 1873, Cuba before 1886, Brazil before 1888,
 * the Spanish American republics before their abolitions), in proportion to how many Black people
 * there and then were held in bondage. "Free womb" laws freed children born after them (Brazil
 * 1871, Cuba and Puerto Rico 1870, most of Spanish America in the 1810s–20s). A player can choose
 * to be born free (the new-life form); otherwise history decides.
 *
 * The life: the game never makes holding people a way to get ahead, and an enslaved life is written
 * as one of survival, family, faith and the fight for freedom, not as a game of advantage. While
 * enslaved, the ordinary systems of a free life (school, wages, careers, property, politics) are
 * closed; family, health, faith and history go on. Each year brings work from childhood, the
 * ever-present danger of sale and separation (the domestic trade carried a million people from the
 * Upper South to the cotton states), marriage the law didn't recognise, children born into the same
 * condition, learning to read in secret where it was a crime, and the choices: endure, resist,
 * save toward self-purchase where hiring-out allowed it, or run (the Underground Railroad; after
 * the Fugitive Slave Act of 1850, on to Canada). The Civil War opens Union lines and, from 1863,
 * the US Colored Troops; freedom comes with Juneteenth and the Thirteenth Amendment (1865), or with
 * each country's abolition. After it: a surname of your choosing, the search for family sold away,
 * the Freedmen's Bureau schools, and every system of a free life, opened.
 *
 * Free Black Americans before 1865 (the North, or a free person of colour in the South): kidnappers
 * and the Fugitive Slave Act (1850), Dred Scott (1857), the vote denied in most states, the
 * Underground Railroad and the abolition movement, and the 54th Massachusetts.
 *
 * state.bondage = { status: 'enslaved'|'fugitive'|'free', where, since, work, savings, literate,
 *                   sold: [names], freedYear, how, surname }
 */
import { Random, clamp } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow, priceIndex } from './Eras.js';
import { stateIdOf, regionsInState, REGIONS } from '../life/Regions.js';
import { africanDescent } from '../people/Ancestry.js';
import { arrive } from './Migration.js';
import { hire } from '../career/CareerEngine.js';
import { getProfession } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 7919) ^ ((state.character.birthYear ?? 1800) * 131 + state.character.age * 97 + salt)) >>> 0);

/** American slave states (and the District, and Indian Territory's slaveholding nations). */
export const SLAVE_STATES = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA', 'KY', 'MD', 'MO', 'DE', 'DC', 'OK'];
/** The Upper South, which sold its people south; and the cotton states they were sold to. */
const UPPER_SOUTH = ['VA', 'MD', 'KY', 'MO', 'DE', 'DC', 'NC', 'TN'];
const DEEP_SOUTH = ['MS', 'LA', 'AL', 'TX', 'GA'];
/** The year freedom came where you were held (US: by state; elsewhere the law of abolition). */
const US_FREEDOM = { DC: 1862, MD: 1864, MO: 1865, '*': 1865 };
export const ABOLITION = {
  JM: 1838, BB: 1838, TT: 1838, BS: 1838, GY: 1838, MU: 1839, MQ: 1848, GP: 1848, VI: 1848, SR: 1863, CW: 1863,
  PR: 1873, CU: 1886, BR: 1888, CO: 1852, VE: 1854, PE: 1854, EC: 1851, AR: 1853, BO: 1861, UY: 1842, PY: 1869, MX: 1829, CL: 1823, DO: 1822,
};
/** Children born after these "free womb" laws were born free (if bound to serve their mother's owner for years). */
const FREE_WOMB = { BR: 1871, CU: 1870, PR: 1870, CO: 1821, VE: 1821, PE: 1821, EC: 1821, AR: 1813, CL: 1811, UY: 1825, PY: 1842, BO: 1831 };
/** Of the Black people born there before abolition, the share born into bondage (roughly, from the censuses). */
const SHARE = { US: 0.92, JM: 0.9, BB: 0.9, TT: 0.85, BS: 0.85, GY: 0.9, MU: 0.75, MQ: 0.85, GP: 0.85, VI: 0.85, SR: 0.85, CW: 0.8, PR: 0.3, CU: 0.6, BR: 0.45, '*': 0.15 };
/** In 1860 about half of Maryland's Black people were free, nine in ten of Delaware's, most of Washington's. */
const US_SHARE = { MD: 0.5, DE: 0.1, DC: 0.25, MO: 0.97, KY: 0.95, VA: 0.89, NC: 0.92 };
/** Britain's colonies: abolition in 1834, then "apprenticeship" (unpaid labour by another name) until 1838. */
const BRITISH = ['JM', 'BB', 'TT', 'BS', 'GY', 'MU'];

/** The year freedom came to the place you were held. */
export function freedomYear(state) {
  const c = cc(state);
  if (c === 'US') return US_FREEDOM[stateIdOf(state)] ?? US_FREEDOM['*'];
  return ABOLITION[c] ?? null;
}
/** Whether this place held people in slavery in a given year. */
export function slaveSociety(state, y = yearNow(state)) {
  const c = cc(state);
  if (c === 'US') return SLAVE_STATES.includes(stateIdOf(state)) && y < (US_FREEDOM[stateIdOf(state)] ?? 1865);
  return ABOLITION[c] != null && y < ABOLITION[c];
}
/** Whether a life beginning here and now begins in bondage (seeded: the same life always gets the same answer). */
export function bornEnslaved(state) {
  if (state.flags?.bornFree) return false;
  const y = state.character.birthYear;
  const c = cc(state);
  if (!slaveSociety(state, y) || !africanDescent(state)) return false;
  if (FREE_WOMB[c] != null && y >= FREE_WOMB[c]) return false;
  if (BRITISH.includes(c) && y >= 1828) return false; // under six at abolition in 1834: freed at once
  const rng = new Random((((state.world?.seed ?? 7) * 104729) ^ (y * 31 + 0x51a7)) >>> 0);
  return rng.chance(c === 'US' ? US_SHARE[stateIdOf(state)] ?? SHARE.US : SHARE[c] ?? SHARE['*']);
}
export const isEnslaved = (state) => state.bondage?.status === 'enslaved';
export const isFugitive = (state) => state.bondage?.status === 'fugitive';

/* ---- While enslaved, only these systems run (family, health, faith, the world's history). ---- */
const RUNS_WHILE_ENSLAVED = new Set(['bondage', 'industry', 'people', 'health', 'mental', 'periodHealth', 'history', 'livingHistory', 'world', 'news', 'faithDay', 'disasters', 'disasterSeason', 'remembered', 'oldAge', 'fertility']);
const YEAR_END_WHILE_ENSLAVED = new Set([...RUNS_WHILE_ENSLAVED, 'life']);
/** What the guard says when a free life's action is tried. */
const NOT_WHILE_ENSLAVED = 'You are enslaved: the law makes you someone else\'s property, and this is closed to you.';

/** The great risings of the enslaved: who rose, where, and what followed. */
const REVOLTS = [
  { id: 'bussa', cc: 'BB', year: 1816, title: 'Bussa\'s Rising', text: 'Easter Sunday: word has gone round the estates of St Philip that the Registry Bill from England means freedom, and the planters are hiding it. Bussa, a head ranger, means to fire the cane and take it.', fate: 'The militia and the West India Regiment crushed the rising in three days. Around a hundred and twenty were killed in the fighting and over a hundred more executed afterwards.' },
  { id: 'vesey', cc: 'US', st: 'SC', year: 1822, title: 'Denmark Vesey\'s Plan', text: 'Denmark Vesey, a free carpenter who bought himself out of slavery with a lottery prize, is gathering men in Charleston for a night rising, then ships to Haiti.', fate: 'Someone talked. Vesey and thirty-four others were hanged; the African Methodist church was burned to the ground.' },
  { id: 'demerara', cc: 'GY', year: 1823, title: 'The Demerara Rising', text: 'On the east coast estates the word is that the King has sent orders to improve your lot and the planters are hiding them. Jack Gladstone and his father Quamina mean to lock up the managers and demand what is owed.', fate: 'The militia shot down hundreds; the leaders were hanged and their heads set on poles along the road, and the missionary John Smith died in prison under sentence of death.' },
  { id: 'turner', cc: 'US', st: 'VA', year: 1831, title: 'Nat Turner', text: 'In Southampton County a preacher named Nat Turner has seen a sign in the eclipse. He and a few men mean to go from farm to farm in August, and no one on those farms will be left to raise the alarm.', fate: 'The militia broke the rising in two days. Turner was hanged; white mobs killed scores of Black people who had nothing to do with it, and Virginia\'s laws grew harsher still.' },
  { id: 'baptist', cc: 'JM', year: 1831, title: 'The Christmas Rising', text: 'Samuel Sharpe, a Baptist deacon, has passed the word through the chapels: after Christmas, no one goes back to work unless they are paid. If the planters answer with guns, the cane will burn.', fate: 'The strike became a war in the western parishes. Some two hundred died in the fighting and over three hundred were hanged, Sharpe among them: "I would rather die upon yonder gallows than live in slavery." Parliament ended slavery within two years.' },
  { id: 'male', cc: 'BR', year: 1835, title: 'The Malê Rising', text: 'In Salvador the Muslim Africans, Hausa and Nagô, mean to rise at dawn at the end of Ramadan. There are amulets with verses from the Quran, and a plan to free the city.', fate: 'Betrayed the night before, the rising was fought out in the streets by morning. Seventy were killed; the rest were flogged, imprisoned or shipped back to Africa, and Bahia searched every African house for years after.' },
  { id: 'triunvirato', cc: 'CU', year: 1843, title: 'The Triunvirato Rising', text: 'On the Triunvirato estate near Matanzas, a woman called Carlota and the men of the sugar mill mean to rise with the drums, and carry the next estates with them.', fate: 'Spanish troops put the rising down in days; Carlota was pulled apart by horses. The next year the authorities invented a vast plot, La Escalera, and tortured thousands to confess to it.' },
  { id: 'stpierre', cc: 'MQ', year: 1848, title: 'May 1848', text: 'Paris has decreed abolition, but the decree has not arrived, and in Saint-Pierre a man has been arrested for drumming. Crowds are coming down from the estates.', fate: null },
];
const WORK = {
  US: [['field', '🌾', 'in the fields: cotton, tobacco, rice or cane, sunup to sundown'], ['house', '🏠', 'in the big house: cooking, washing, nursing the family\'s children'], ['skilled', '🔨', 'at a trade: a blacksmith, carpenter, cooper or seamstress, sometimes hired out']],
  '*': [['field', '🌾', 'in the cane fields and the sugar works'], ['house', '🏠', 'in the house'], ['skilled', '🔨', 'at a trade, sometimes hired out in town']],
};
const workName = (id) => ({ field: 'a field hand', house: 'a house servant', skilled: 'a skilled tradesperson' })[id] ?? 'a field hand';

/** The family you were born into is enslaved with you: no jobs, no wages. */
function bindFamily(state) {
  for (const p of state.people?.list ?? []) {
    if (!['mother', 'father', 'sibling', 'grandparent', 'grandmother', 'grandfather'].includes(p.relation)) continue;
    p.enslaved = true;
    p.job = null;
    p.income = 0;
    delete p.employer;
  }
}
/** A family member taken away by sale. */
function sellAway(state, p, rng) {
  p.away = true;
  p.soldAway = yearNow(state);
  p.relationship = clamp((p.relationship ?? 60) + 10, 0, 100);
  (state.bondage.sold ??= []).push(p.firstName);
  const who = p.relation === 'sibling' ? (p.gender === 'female' ? 'sister' : 'brother') : p.relation === 'child' ? (p.gender === 'female' ? 'daughter' : 'son') : p.relation === 'spouse' ? (p.gender === 'female' ? 'wife' : 'husband') : p.relation;
  const where = cc(state) === 'US' ? (rng.chance(0.7) ? 'south, to a trader bound for the cotton country' : 'to a neighbouring planter') : cc(state) === 'BR' ? (rng.chance(0.6) ? 'to a coffee planter in the south, where the plantations were buying' : 'to a neighbouring estate') : rng.chance(0.5) ? 'to another estate across the island' : 'to a neighbouring estate';
  return `${p.firstName}, your ${who}, was sold ${where}. There was no goodbye worth the name.`;
}
/** Sold yourself: carried south (in America) or to another estate. */
function sellYou(ctx, rng) {
  const { state } = ctx;
  if (cc(state) === 'US') {
    const dest = rng.pick(DEEP_SOUTH);
    const r = regionsInState(dest);
    if (r.length) state.character.regionId = rng.pick(r).id;
  }
  for (const p of state.people?.list ?? []) if (p.alive !== false && !p.away && p.enslaved) { p.away = true; p.soldAway = yearNow(state); }
  state.bondage.work = 'field';
  ctx.stat('happiness', -20);
  ctx.stat('health', -6);
  return ctx.log(cc(state) === 'US' ? 'You were sold. A trader marched you south in a coffle, chained to strangers, to the cotton country. Everyone you knew is behind you.' : 'You were sold to another estate, away from everyone you knew.', '⛓️', 'bad');
}

/** Freedom: the law's, the purchase's, or the one you took. */
function free(ctx, how, text) {
  const { state } = ctx;
  const b = state.bondage;
  b.status = 'free';
  b.freedYear = yearNow(state);
  b.how = how;
  state.finances.cash = Math.max(0, b.savings ?? 0);
  for (const p of state.people?.list ?? []) if (p.enslaved) { p.enslaved = false; p.freed = true; }
  ctx.log(text, '🕊️', 'milestone');
  // Work for wages, at last: on the land (often the same land) or in service.
  if (state.character.age >= 14 && !state.career?.job && how !== 'the Union army') {
    try {
      const prof = getProfession(b.work === 'house' ? 'domesticService' : 'agriculture');
      if (prof) hire(ctx, { professionId: prof.id, levelId: prof.levels[0].id, employer: createEmployer(rngOf(state, 0x31e), state, prof, state.character.regionId) });
    } catch { /* the hiring rules of the day */ }
  }
  // A surname of your own choosing, and the search for those sold away.
  const lost = (state.people?.list ?? []).filter((p) => p.soldAway && p.alive !== false);
  ctx.prompt({ type: 'bondage.freedom', icon: '🕊️', title: 'Free', text: `${text}\nWhat do you do first?`, options: [
    { id: 'name', label: '✍️ Choose a surname of your own', hint: 'Many took names that meant something to them: Freeman, Lincoln, a grandparent\'s' },
    ...(lost.length ? [{ id: 'search', label: `🔎 Search for ${lost.length === 1 ? lost[0].firstName : 'family sold away'}`, hint: 'Notices in the Black newspapers: "Information Wanted"' }] : []),
    { id: 'school', label: '📖 Go to a freedmen\'s school', hint: 'Adults and children side by side' },
    { id: 'stay', label: '🏠 Stay close to home and family' },
  ], data: {} });
}

/* ---- The year, for an enslaved life ---- */
function enslavedYear(ctx) {
  const { state } = ctx;
  const b = state.bondage;
  const age = state.character.age;
  const y = yearNow(state);
  const rng = rngOf(state, 0xb0d);
  const c = cc(state);
  bindFamily(state);
  state.finances.cash = 0;
  // Ageing, as a life of forced labour wore it.
  if (age > 25) ctx.stat('fitness', -rng.int(0, 2));
  if (age > 35) ctx.stat('health', -rng.int(0, 2));
  if (age >= 10 && age <= 60) ctx.stat('health', -rng.int(0, 1));
  state.stats.stress = clamp(Math.max(state.stats.stress ?? 40, 55) + rng.int(-5, 5), 0, 100);
  // The law's end, where it came.
  const fy = freedomYear(state);
  // Martinique, May 1848: the rising came before the decree did (the rising frees you below).
  const stPierre = c === 'MQ' && y === 1848 && age >= 16 && !b.risings?.stpierre;
  if (fy && y >= fy && !stPierre) {
    if (BRITISH.includes(c) && y < 1838) return;
    return free(ctx, 'abolition', c === 'US'
      ? (stateIdOf(state) === 'TX' ? 'On the nineteenth of June, 1865, Union soldiers landed at Galveston and read the order: all slaves are free. Juneteenth.' : 'The war is over and the Thirteenth Amendment is the law: slavery is ended. You are free.')
      : c === 'BR' ? 'Princess Isabel signed the Lei Áurea: slavery is abolished in Brazil. You are free.'
        : c === 'CU' ? 'The royal decree of 1886 ended the patronato: slavery in Cuba is over. You are free.'
          : BRITISH.includes(c) ? 'The first of August, 1838: "apprenticeship" is over, and with it slavery in the British colonies. Full free.'
            : 'The law of abolition is proclaimed. You are free.');
  }
  // Britain's apprenticeship: abolition on paper (1834), unpaid work in fact until 1838.
  if (BRITISH.includes(c) && y === 1834 && !b.apprentice) {
    b.apprentice = true;
    ctx.log('The Abolition Act is in force, and the planters have been paid £20 million for their "property". You are now an "apprentice": forty-five hours a week of unpaid work for the same master, for four more years.', '📜', 'warn');
  }
  // Brazil's and Cuba's laws for the old: freed at sixty (or sixty-five) after years more of "service".
  if ((c === 'BR' && y >= 1885 && age >= 60) || (c === 'CU' && y >= 1870 && age >= 60)) return free(ctx, 'old age', c === 'BR' ? 'The Saraiva-Cotegipe law frees those over sixty. You have outlived your bondage.' : 'The Moret law frees those over sixty. You have outlived your bondage.');
  // Childhood: work begins early.
  if (age === 6) ctx.log('You were set to work: carrying water to the fields, minding the babies, scaring birds off the seed.', '🧺', 'info');
  if (age === 12 && !b.work) {
    b.work = rng.pick(['field', 'field', 'field', 'house', 'skilled']);
    const w = (WORK[c] ?? WORK['*']).find(([id]) => id === b.work) ?? WORK['*'][0];
    ctx.log(`At twelve you were put to full work, ${w[2]}.`, w[1], 'info');
  }
  // The danger of sale, highest in the Upper South while the cotton country bought people.
  if (age >= 8) {
    const trade = c === 'US' ? (UPPER_SOUTH.includes(stateIdOf(state)) && y >= 1815 ? 0.06 : 0.03) : 0.02;
    const kin = (state.people?.list ?? []).filter((p) => p.enslaved && p.alive !== false && !p.away);
    if (kin.length && rng.chance(trade * 1.5)) ctx.log(sellAway(state, rng.pick(kin), rng), '💔', 'bad');
    else if (age >= 14 && rng.chance(trade * 0.6)) sellYou(ctx, rng);
  }
  // Hiring out: a skilled worker in town, hired to others, sometimes allowed to keep a little.
  if (b.work === 'skilled' && age >= 16 && rng.chance(0.5)) {
    const kept = Math.round(rng.int(10, 40) / Math.max(0.01, priceIndex(y)));
    b.savings = (b.savings ?? 0) + kept;
  }
  if (state.prompts.some((p) => p.type.startsWith('bondage.'))) return;
  // The great risings, where and when they came.
  const rising = REVOLTS.find((r) => r.cc === c && r.year === y && (!r.st || r.st === stateIdOf(state)));
  if (rising && age >= 16 && !(b.risings ??= {})[rising.id]) {
    b.risings[rising.id] = 1;
    return void ctx.prompt({ type: 'bondage.rising', icon: '🔥', title: rising.title, text: rising.text, options: [
      { id: 'join', label: '🔥 Rise with them', tone: 'danger' },
      { id: 'help', label: '🤫 Carry messages, hide what you\'re asked to hide', hint: 'Less danger, not none' },
      { id: 'out', label: '🫂 Keep your family out of it' },
    ], data: { id: rising.id } });
  }
  // The Civil War: Union lines, and from 1863 the US Colored Troops.
  if (c === 'US' && y >= 1861 && y < fy && age >= 14 && rng.chance(0.55)) {
    const men = state.character.gender === 'male' && age >= 18 && age <= 45 && y >= 1863;
    return void ctx.prompt({ type: 'bondage.war', icon: '🪖', title: 'The Union Army Is Near', text: `${y >= 1863 ? 'The Emancipation Proclamation says that everyone held in the rebelling states is free, if the Union army can make it so.' : 'Union troops are camped within a few days\' walk. People who reach their lines are being taken in as "contraband of war".'} Some on the place have already gone.`, options: [
      { id: 'go', label: '🏃 Make for the Union lines', hint: 'The patrols are out; the camps are hungry and crowded' },
      ...(men ? [{ id: 'enlist', label: '🪖 Reach the lines and enlist in the US Colored Troops', hint: 'Fight for your own freedom and everyone\'s' }] : []),
      { id: 'wait', label: '⏳ Wait for the army to come to you' },
    ], data: {} });
  }
  // Marriage the law did not recognise.
  const spouse = (state.people?.list ?? []).find((p) => p.relation === 'spouse' && p.alive !== false);
  if (!spouse && age >= 18 && age <= 35 && !b.courted && rng.chance(0.25)) {
    b.courted = true;
    const g = state.character.gender === 'male' ? 'female' : 'male';
    const n = randomName(rng, g);
    return void ctx.prompt({ type: 'bondage.marry', icon: '💞', title: 'Jumping the Broom', text: `${n.firstName} ${rng.chance(0.5) ? 'lives on your place' : 'is held on a farm a few miles off, and walks over on Saturday nights'}. ${g === 'female' ? 'She' : 'He'} wants to marry you. No court will record it, and either of you could be sold, but the people around you will stand witness.`, options: [
      { id: 'yes', label: '🧹 Marry, and jump the broom', hint: 'A family is something they can\'t give or take back, even if they can break it' },
      { id: 'no', label: '🙅 Not now' },
    ], data: { firstName: n.firstName, gender: g } });
  }
  // Children follow their mother's condition (partus sequitur ventrem).
  if (spouse && age >= 18 && age <= 42 && rng.chance(0.18)) {
    const g = rng.chance(0.5) ? 'female' : 'male';
    const n = randomName(rng, g);
    const born = !(FREE_WOMB[c] != null && y >= FREE_WOMB[c]);
    state.people.list.push({ id: `bond_${y}_${n.firstName}`, firstName: n.firstName, lastName: state.character.lastName, relation: 'child', gender: g, alive: true, relationship: 80, ageOffset: -age, enslaved: born });
    ctx.log(`Your ${g === 'female' ? 'daughter' : 'son'} ${n.firstName} was born${born ? ', and by the law of this place, born a slave' : ', free under the new law, though bound to serve until twenty-one'}.`, '👶', 'milestone');
  }
  // Learning to read, where it was a crime to teach you.
  if (!state.schooling?.literate && age >= 8 && age <= 40 && !b.readAsked && rng.chance(0.12)) {
    b.readAsked = true;
    return void ctx.prompt({ type: 'bondage.read', icon: '📖', title: 'Letters', text: `${rng.chance(0.5) ? 'An old man who learned somehow' : 'The master\'s child, playing school'} could teach you your letters, in secret. ${c === 'US' && y >= 1830 ? 'The law here punishes it: lashes for you, fines or worse for whoever teaches.' : 'It is forbidden.'}`, options: [
      { id: 'learn', label: '📖 Learn, in secret', hint: 'Frederick Douglass: "the pathway from slavery to freedom"' },
      { id: 'no', label: '🙅 Too dangerous' },
    ], data: {} });
  }
  // The year's choice, now and then.
  if (age >= 16 && rng.chance(0.3)) {
    const near = c === 'US' && UPPER_SOUTH.includes(stateIdOf(state));
    const price = selfPrice(state);
    return void ctx.prompt({ type: 'bondage.choice', icon: '⛓️', title: 'Another Year in Bondage', text: `${near ? 'The free states are not so far: north across the river, or up the Chesapeake.' : 'Freedom is hundreds of miles away, across country full of patrols.'}${b.savings ? ` You have put by ${money(b.savings)} from hiring out; your owner's price for your freedom is about ${money(price)}.` : ''}`, options: [
      { id: 'endure', label: '🫂 Endure, for the family', hint: 'Keep your people together as long as you can' },
      { id: 'resist', label: '🐢 Resist quietly: work slow, break tools, take back a little', hint: 'Everyday resistance; risky if caught' },
      { id: 'faith', label: '🙏 Steal away to the hush harbor at night', hint: 'Worship of your own, out of the overseer\'s hearing' },
      ...(b.savings >= price ? [{ id: 'buy', label: `💵 Buy your freedom (${money(price)})`, hint: 'If the owner keeps his word' }] : []),
      { id: 'run', label: near ? '🌟 Run for the North' : '🌲 Run: for the swamps, or the long road north', hint: near ? 'Follow the North Star; the Underground Railroad may help' : 'The odds are long', tone: 'danger' },
    ], data: {} });
  }
}
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
/** The price an owner put on your freedom, in today's dollars (about $800–$1,200 in the 1850s). */
function selfPrice(state) {
  const y = yearNow(state);
  const period = y < 1830 ? 400 : y < 1850 ? 700 : 1000;
  const age = state.character.age;
  return Math.round((period * (age > 45 ? 0.5 : 1)) / Math.max(0.01, priceIndex(y)));
}

/* ---- Free Black life in America before 1865 ---- */
function freeBlackYear(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const rng = rngOf(state, 0xf2ee);
  if (age < 14 || y >= 1866 || state.prompts.some((p) => p.type.startsWith('bondage.'))) return;
  const seen = (state.bondage.seen ??= {});
  if (y >= 1850 && y <= 1852 && !seen.fsa) {
    seen.fsa = 1;
    return void ctx.prompt({ type: 'bondage.fsa', icon: '📜', title: 'The Fugitive Slave Act', text: 'Congress has passed the Fugitive Slave Act. Any Black person can be seized as a runaway on a sworn word, with no jury and no right to testify; the commissioner is paid ten dollars to send you south and five to set you free. Kidnappers are already watching the docks.', options: [
      { id: 'papers', label: '📄 Carry your free papers everywhere, and stay', hint: 'Papers can be torn up' },
      { id: 'vigilance', label: '✊ Join the vigilance committee', hint: 'Watch for slave catchers; hide those who need it' },
      { id: 'canada', label: '🍁 Go to Canada, as thousands are', hint: 'Canada West: British law, and no Fugitive Slave Act' },
    ], data: {} });
  }
  if (y >= 1857 && y <= 1858 && !seen.dred) {
    seen.dred = 1;
    return void ctx.log('The Supreme Court ruled in Dred Scott v. Sandford: no Black person, free or enslaved, can be a citizen of the United States, with "no rights which the white man was bound to respect."', '⚖️', 'bad');
  }
  if (y >= 1861 && y <= 1865 && state.character.gender === 'male' && age >= 18 && age <= 45 && !seen.enlist && y >= 1863) {
    seen.enlist = 1;
    return void ctx.prompt({ type: 'bondage.enlistFree', icon: '🪖', title: 'Men of Color, To Arms!', text: 'Frederick Douglass is recruiting for the 54th Massachusetts and the new US Colored Troops. The pay is less than white soldiers get, and the Confederacy says it will enslave or kill Black prisoners.', options: [
      { id: 'enlist', label: '🪖 Enlist', hint: 'Fight to end slavery' },
      { id: 'no', label: '🙅 Stay home' },
    ], data: {} });
  }
  if (y < 1861 && rng.chance(0.18) && !(y >= 1850 && seen.station)) {
    return void ctx.prompt({ type: 'bondage.railroad', icon: '🌟', title: 'A Knock After Dark', text: `${rng.chance(0.5) ? 'A woman and two children' : 'A young man, footsore and half-starved'}, escaped from ${rng.pick(['Maryland', 'Virginia', 'Kentucky'])}, has been sent to your door by the vigilance committee. ${y >= 1850 ? 'Hiding them is now a federal crime: six months in jail and a thousand-dollar fine.' : 'Slave catchers are in town.'}`, options: [
      { id: 'hide', label: '🏠 Hide them and pass them north', hint: 'A station on the Underground Railroad' },
      { id: 'money', label: '💵 Give money for the journey' },
      { id: 'no', label: '🚪 You can\'t risk it' },
    ], data: {} });
  }
  if (rng.chance(0.05) && !seen.vote) {
    seen.vote = 1;
    const sid = stateIdOf(state);
    ctx.log(sid === 'PA' && y >= 1838 ? 'Pennsylvania\'s new constitution takes the vote from Black men: only white men may vote now.' : ['MA', 'NH', 'VT', 'ME', 'RI'].includes(sid) ? 'Here, a Black man may vote, one of the few states that allows it.' : sid === 'NY' ? 'In New York a Black man may vote only if he owns $250 of property, a rule for no one else.' : 'Black men may not vote here.', '🗳️', 'info');
  }
}

export const BondageModule = {
  id: 'bondage',
  order: 6.4,
  init(state) {
    if (state.bondage !== undefined) return;
    state.bondage = null;
    // Only a life just beginning: a save from before this was written keeps the life it had.
    if ((state.character.age ?? 0) > 0 || !bornEnslaved(state)) return;
    state.bondage = { status: 'enslaved', where: cc(state), since: state.character.birthYear, work: null, savings: 0 };
    state.schooling ??= {};
    state.schooling.unschooled = true;
    state.schooling.literate = false;
    state.finances.cash = 0;
    bindFamily(state);
  },
  setup(engine) {
    // While enslaved, a free life's systems stand still; the prompts they'd raise are not yours to answer.
    (engine.runFilters ??= []).push((state, m, phase) => !isEnslaved(state) || (phase === 'yearEnd' ? YEAR_END_WHILE_ENSLAVED : RUNS_WHILE_ENSLAVED).has(m.id));
    (engine.promptFilters ??= []).push((state, spec) => !isEnslaved(state) || String(spec.type).startsWith('bondage.'));
    // What an enslaved person's care cost was the enslaver's account, not theirs.
    (engine.spendFilters ??= []).push((state) => isEnslaved(state));
  },
  guard(state, actionId) {
    if (isEnslaved(state) && !actionId.startsWith('bondage.')) return NOT_WHILE_ENSLAVED;
    return null;
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (isEnslaved(state)) return enslavedYear(ctx);
    // Free Black Americans before the war (in the North, or free people of colour in the South).
    const y = yearNow(state);
    if (cc(state) === 'US' && y < 1866 && africanDescent(state) && !slaveSociety(state)) {
      state.bondage ??= { status: 'free', where: 'US', since: state.character.birthYear, born: 'free' };
      freeBlackYear(ctx);
    }
    // A fugitive in the North: the slave catchers after 1850.
    if (isFugitive(state) && y >= 1850 && y < 1865 && cc(state) === 'US' && rngOf(state, 0xca7).chance(0.04)) {
      ctx.log('A slave catcher came asking after you by name. Friends got you out the back and onto a northbound train.', '🚂', 'warn');
      ctx.stat('stress', 10);
    }
  },
  onYearEnd(ctx) {
    const { state } = ctx;
    // Medical bills and the like are the enslaver's: an enslaved person owns nothing but what's hidden.
    if (isEnslaved(state)) state.finances.cash = 0;
  },
  actions: {
    /** Time with your people: the one thing that is yours. */
    family(ctx) {
      const { state } = ctx;
      if ((state.yearly ??= {})['bondage.family']) return ctx.toast('Once a year', 'warn');
      state.yearly['bondage.family'] = 1;
      for (const p of state.people?.list ?? []) if (p.alive !== false && !p.away) p.relationship = clamp((p.relationship ?? 60) + 4, 0, 100);
      ctx.stat('happiness', 4);
      ctx.log('Sunday, the one day that was nearly yours: you tended the garden patch with your family, and the old people told the stories.', '🫂', 'good');
    },
  },
  resolvers: {
    choice(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0xc401);
      const b = state.bondage;
      if (optionId === 'endure') { ctx.stat('happiness', -2); return ctx.log('You kept your head down and your family close.', '🫂', 'info'); }
      if (optionId === 'faith') { ctx.stat('happiness', 5); ctx.stat('stress', -6); return ctx.log('Deep in the woods, under wet quilts to hold in the sound, you sang and prayed with the others: "Steal away to Jesus."', '🙏', 'good'); }
      if (optionId === 'resist') {
        if (rng.chance(0.25)) { ctx.stat('health', -10); ctx.stat('happiness', -6); return ctx.log('The overseer caught you at it. The punishment was in front of everyone, to make an example.', '⛓️', 'bad'); }
        ctx.stat('happiness', 3);
        return ctx.log('A broken hoe, a "lame" mule, a slow row: small ways of saying they did not own all of you.', '🐢', 'info');
      }
      if (optionId === 'buy') {
        const price = selfPrice(state);
        if ((b.savings ?? 0) < price) return ctx.log('You haven\'t saved enough.', '💵', 'info');
        if (rng.chance(0.2)) { b.savings = 0; return ctx.log('He took your savings, all of it, and then said the price had gone up. The law gave you no claim.', '💔', 'bad'); }
        b.savings -= price;
        return free(ctx, 'self-purchase', `You paid for your own freedom, years of hired-out Sundays and nights, and the deed of manumission is in your hand.${cc(state) === 'US' && yearNow(state) >= 1806 && stateIdOf(state) === 'VA' ? ' Virginia law gives you a year to leave the state.' : ''}`);
      }
      if (optionId === 'run') {
        const c = cc(state);
        const near = c === 'US' && UPPER_SOUTH.includes(stateIdOf(state));
        const kids = (state.people?.list ?? []).some((p) => p.relation === 'child' && p.alive !== false && !p.away);
        let odds = c === 'US' ? (near ? 0.38 : 0.1) : 0.15;
        if (state.character.gender === 'female') odds *= 0.75;
        if (kids) odds *= 0.7;
        if (rng.chance(odds)) {
          if (c === 'US') {
            const r = regionsInState(rng.pick(['PA', 'NY', 'MA', 'OH']));
            if (r.length) state.character.regionId = rng.pick(r).id;
            b.status = 'fugitive';
            b.freedYear = yearNow(state);
            b.how = 'escape';
            for (const p of state.people?.list ?? []) if (p.enslaved) p.away = true;
            state.finances.cash = Math.max(0, b.savings ?? 0);
            ctx.log(`You ran. Nights walking by the North Star, days hidden in swamps and barns, then a Quaker farmhouse, a wagon with a false bottom, and a vigilance committee in ${REGIONS[state.character.regionId]?.name ?? 'the North'}. You are out of slavery, though the law still calls you property.`, '🌟', 'milestone');
            return undefined;
          }
          return free(ctx, 'escape', c === 'BR' ? 'You reached a quilombo in the backlands, a free community of people who had run before you.' : 'You reached the maroons in the hills, people who had made their own freedom.');
        }
        ctx.stat('health', -15);
        ctx.stat('happiness', -12);
        ctx.log('The patrollers and their dogs caught you three days out. You were brought back, punished, and watched.', '🐕', 'bad');
        if (rng.chance(0.4)) sellYou(ctx, rng);
      }
      return undefined;
    },
    rising(ctx, data, optionId) {
      const { state } = ctx;
      const r = REVOLTS.find((x) => x.id === data.id);
      const rng = rngOf(state, 0x7e7a);
      if (!r) return undefined;
      if (r.id === 'stpierre') return free(ctx, 'abolition', `On the twenty-second of May the crowds filled Saint-Pierre${optionId === 'out' ? '' : ', and you with them'}, and the next day the governor proclaimed abolition rather than wait for the decree from Paris. You are free.`);
      if (optionId === 'out') { ctx.stat('stress', 8); return ctx.log(`${r.fate ?? ''} Your family kept out of it, and the reprisals fell on everyone anyway.`, '🔥', 'bad'); }
      if (rng.chance(optionId === 'join' ? 0.3 : 0.08)) { ctx.log(r.fate, '🔥', 'bad'); return void ctx.die(`Executed after ${r.title.replace(/^The /, 'the ')}`); }
      ctx.stat('health', optionId === 'join' ? -15 : -5);
      ctx.stat('happiness', -6);
      state.bondage.rose = r.id;
      ctx.log(`${r.fate} ${optionId === 'join' ? 'You came through it alive, with the marks of the punishment on your back, and the knowledge that you had stood up.' : 'No one gave your name.'}`, '🔥', 'bad');
    },
    marry(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'yes') return ctx.log('You told them not yet.', '💞', 'info');
      state.people.list.push({ id: `bond_sp_${yearNow(state)}`, firstName: data.firstName, lastName: '', relation: 'spouse', gender: data.gender, alive: true, relationship: 85, ageOffset: 0, enslaved: true, unrecognised: true });
      ctx.stat('happiness', 10);
      ctx.log(`You and ${data.firstName} jumped the broom in front of everyone you loved. The law says it is no marriage; you know better.`, '🧹', 'milestone');
    },
    read(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'learn') return ctx.log('You let the chance go.', '📖', 'info');
      if (rngOf(state, 0x4ead).chance(0.15)) { ctx.stat('health', -8); return ctx.log('You were caught with a spelling book. The book was burned, and you were punished.', '🔥', 'bad'); }
      state.schooling.literate = true;
      ctx.stat('smarts', 8);
      ctx.log('By candle-ends and scraps of newspaper, you learned to read. No one can take it back.', '📖', 'milestone');
    },
    war(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0x3a12);
      if (optionId === 'wait') return ctx.log('You waited, and watched the road.', '⏳', 'info');
      if (rng.chance(0.25)) { ctx.stat('health', -10); return ctx.log('The patrol caught you short of the lines and brought you back.', '🐕', 'bad'); }
      if (optionId === 'enlist') {
        state.bondage.usct = yearNow(state);
        ctx.stat('fitness', 5);
        return free(ctx, 'the Union army', 'You reached the Union lines and enlisted in the United States Colored Troops. You are a soldier now, and free: whatever happens, you will not go back.');
      }
      return free(ctx, 'the Union lines', 'You reached the Union lines. The camp is crowded and hungry and the work is hard, but no one there owns you.');
    },
    freedom(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0xf4ee);
      if (optionId === 'name') {
        const name = rng.pick(['Freeman', 'Freedman', 'Lincoln', 'Liberty', 'Washington', 'Jackson', 'Johnson', 'Brown', 'Douglass', state.character.lastName].filter(Boolean));
        state.character.lastName = name;
        state.bondage.surname = name;
        return ctx.log(`You took the name ${name}, and gave it to the clerk at the Freedmen's Bureau yourself.`, '✍️', 'milestone');
      }
      if (optionId === 'search') {
        const lost = (state.people?.list ?? []).filter((p) => p.soldAway && p.alive !== false);
        const found = lost.find(() => rng.chance(0.25));
        if (found) { found.away = false; found.relationship = 95; ctx.stat('happiness', 20); return ctx.log(`Your notice was read aloud in a church in ${rng.pick(['Louisiana', 'Mississippi', 'Texas', 'Alabama'])}, and ${found.firstName} heard it. After all these years, you are together again.`, '🫂', 'milestone'); }
        return ctx.log('You placed the notice and asked every traveller. No word, yet. You will keep asking.', '🔎', 'info');
      }
      if (optionId === 'school') { state.schooling ??= {}; state.schooling.literate = true; ctx.stat('smarts', 6); return ctx.log('You sat in a freedmen\'s schoolroom with people three times your age and three times younger, learning to read.', '📖', 'good'); }
      ctx.log('You stayed near the people you knew. Freedom, for now, was the right to stay together.', '🏠', 'info');
    },
    fsa(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'canada') {
        try { arrive(ctx, 'CA', { reason: 'the Fugitive Slave Act' }); } catch { /* the move's own rules */ }
        return ctx.log('You crossed into Canada West with the thousands leaving after the Act. British law here says a person cannot be property.', '🍁', 'milestone');
      }
      if (optionId === 'vigilance') { state.bondage.vigilance = true; ctx.stat('happiness', 3); return ctx.log('You joined the vigilance committee: lookouts at the docks and the depot, money for lawyers, and safe rooms.', '✊', 'good'); }
      ctx.log('You sewed your free papers into your coat and kept going.', '📄', 'info');
    },
    railroad(ctx, data, optionId) {
      const { state } = ctx;
      (state.bondage.seen ??= {}).station = 1;
      if (optionId === 'hide') { ctx.stat('happiness', 6); ctx.stat('stress', 5); return ctx.log('They slept in your loft two nights, and left before dawn in a farmer\'s wagon for the next station north.', '🌟', 'good'); }
      if (optionId === 'money') { ctx.spend(Math.round(5 / Math.max(0.01, priceIndex(yearNow(state)))), 'For a family\'s journey north', { allowDebt: false }); return ctx.log('You gave what you could for their fare north.', '💵', 'good'); }
      ctx.log('You turned them away, and thought about it for years.', '🚪', 'info');
    },
    enlistFree(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'enlist') return ctx.log('You stayed home.', '🏠', 'info');
      state.bondage.usct = yearNow(state);
      ctx.stat('fitness', 4);
      ctx.log('You enlisted. At Fort Wagner, at Port Hudson, at the Crater, Black regiments proved what everyone on your side already knew.', '🪖', 'milestone');
    },
  },
};
