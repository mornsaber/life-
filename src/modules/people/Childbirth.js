/**
 * Childbirth by era: the birth itself, for a woman who gives birth and for the father, in the year
 * and the country it happens. PeopleEngine.births makes the baby and rolls the mother's risk; this
 * file gives the birth its day and sets how risky it was.
 *
 *   Where          at home with a midwife (a handywoman before Britain's Midwives Act 1902 took
 *                  hold in 1910, the dai in India, the partera, the Hebamme, the sage-femme) or a
 *                  doctor for those who could pay; then the hospital: about half of American births
 *                  in 1938 and 99% by 1970; a third of English births still at home in the 1950s,
 *                  1–2% by the 1990s; the Netherlands keeping the home birth (a third in 2000).
 *                  Before antisepsis a lying-in hospital was deadlier than home (childbed fever:
 *                  Semmelweis's chlorinated-lime handwashing in Vienna, 1847).
 *   Pain           chloroform (Simpson, 1847; Queen Victoria, 1853), America's "twilight sleep"
 *                  (morphine and scopolamine, 1914 to the 1960s), Minnitt's gas and air (1934; Entonox
 *                  from 1962), pethidine, the epidural (1970s on); the natural childbirth of
 *                  Grantly Dick-Read (1933, 1942) and Lamaze (1951; America from 1959).
 *   How            forceps (America's routine forceps to the 1960s), the caesarean: a last resort
 *                  most mothers died of before the 1880s, rare and dangerous to the 1920s, a third
 *                  of American births by 2009 and over half of Brazil's.
 *   After          the lying-in: a month in bed, churching, sitting the month (zuo yuezi), la
 *                  cuarentena, satogaeri, Dutch kraamzorg, ten days on a 1950s British ward;
 *                  childbed fever survived (or not) before antibiotics; postnatal depression, named
 *                  and screened for only from the 1980s (the Edinburgh scale, 1987); thalidomide
 *                  (1957–61, never licensed in the US).
 *   Fathers        sent out of the house, then to the fathers' waiting room with the cigars, and
 *                  into the delivery room from the 1970s.
 *   Leave          maternity and paternity leave by country and year (leaveOffer, for the
 *                  PeopleEngine prompt): the ILO's 1919 convention, Britain's 1975 Act and SMP,
 *                  Sweden's parental insurance (1974), America's FMLA (1993, unpaid).
 *
 * One choice, where it was one: where to have the baby and, later, what for the pain (an action
 * that opens a prompt; unchosen, the birth goes as most did then). The mother's death is rolled by
 * PeopleEngine through PeriodHealth.maternalRisk, which reads state.childbirth.risk set here.
 *
 * Money is written in today's dollars and priced for the era through ctx.today().
 * state.childbirth = { plan: { id, since } | null, births, last, pending, risk, seen }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { partnerOf, byId } from './People.js';
import { healthTier, medicineLag, available } from '../health/PeriodHealth.js';
import { hospitalShare, caesareanRate, forcepsRate, epiduralShare, hospitalStay, curve, isLatinAmerican, isSovietLand, isNordic } from '../health/ChildbirthEras.js';
import { NATIONAL_HEALTH_FROM, SICKNESS_FUND_FROM } from '../politics/StatuteBook.js';

const cc = (state) => state.character?.countryId ?? 'US';
const slice = (state) => (state.childbirth ??= { plan: null, births: 0, last: null, pending: null, risk: null, seen: {} });
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 11) * 9277) ^ (state.character.age * 613 + 0x2b7 + salt)) >>> 0);
const tierOf = (state) => healthTier(cc(state));
const COMMONWEALTH = ['GB', 'IE', 'AU', 'NZ', 'CA', 'ZA'];
const CHINESE = ['CN', 'TW', 'HK', 'MO', 'SG', 'VN'];
const CHURCHING = ['GB', 'IE', 'FR', 'IT', 'ES', 'PT', 'PL', 'BE', 'AT', 'MT'];
const US_SOUTH = ['AL', 'MS', 'GA', 'SC', 'NC', 'LA', 'AR', 'TN', 'VA', 'FL', 'TX', 'KY'];

/* ------------------------------------------------------------------ who, where */
/** The pregnancy that will be a birth (not an adoption or a surrogate's). */
function birthPregnancy(state) {
  const e = state.people?.expecting;
  if (!e || e.adopted || (e.via && e.via !== 'ivf')) return null;
  return e;
}
/** Who gives birth: 'you', the woman having your child, or null. */
function motherOf(state, e = state.people?.expecting) {
  if (state.character.gender === 'female') return 'you';
  if (!e || e.apart) return null;
  const m = (e.otherParentId ? byId(state, e.otherParentId) : null) ?? partnerOf(state);
  return m?.gender === 'female' && m.alive !== false ? m : null;
}

/** The midwife of the day and place. Approximation where the record is thin. */
export function midwifeOf(state, y = yearNow(state)) {
  const c = cc(state);
  if (c === 'GB') return y < 1910 ? 'the handywoman, the street\'s unqualified midwife' : y < 1937 ? 'a certified midwife (the Midwives Act 1902)' : 'the district midwife';
  if (c === 'IE') return y < 1918 ? 'the handywoman' : 'the district nurse-midwife';
  if (c === 'US') return y < 1935 ? (US_SOUTH.includes(stateIdOf(state)) ? 'a granny midwife' : 'a neighbourhood midwife') : y < 1975 ? 'a midwife' : 'a nurse-midwife';
  if (c === 'NL') return y < 1960 ? 'the vroedvrouw' : 'the verloskundige (midwife)';
  if (isNordic(c)) return 'the parish midwife';
  if (['DE', 'AT', 'CH'].includes(c)) return 'the Hebamme';
  if (['FR', 'BE', 'LU'].includes(c)) return 'the sage-femme';
  if (c === 'IT') return 'the levatrice';
  if (['PT', 'BR'].includes(c)) return 'the parteira';
  if (isLatinAmerican(c) || c === 'ES') return c === 'ES' ? 'the comadrona' : 'the partera';
  if (['IN', 'PK', 'BD', 'NP'].includes(c)) return 'the dai';
  if (c === 'JP') return y < 1948 ? 'the sanba (midwife)' : 'the josanpu (midwife)';
  if (c === 'CN') return y < 1950 ? 'the old-style birth woman (jieshengpo)' : y >= 1968 && y < 1985 ? 'the barefoot doctor' : 'the village midwife';
  if (isSovietLand(c)) return y < 1930 ? 'the povitukha (village midwife)' : 'the feldsher-midwife';
  if (tierOf(state) === 'poor') return 'a traditional birth attendant';
  return 'the midwife';
}
/** What the hospital is called. */
export function hospitalName(state, y = yearNow(state)) {
  const c = cc(state);
  if (y < 1900) return 'the lying-in hospital';
  if (c === 'GB') return y < 1948 ? 'the maternity home' : 'the NHS maternity unit';
  if (isSovietLand(c)) return 'the roddom (maternity home)';
  if (['FR', 'BE'].includes(c)) return 'the maternité';
  if (c === 'US') return 'the hospital';
  return 'the maternity ward';
}
/** When natural childbirth classes reached here (Dick-Read in the Commonwealth; Lamaze in France and, from 1959, America). Approximation. */
const naturalFrom = (state) => {
  const c = cc(state);
  if (COMMONWEALTH.includes(c)) return 1945;
  if (c === 'FR') return 1952;
  if (isSovietLand(c)) return 1951;
  if (c === 'US') return 1959;
  return tierOf(state) === 'rich' ? 1960 : tierOf(state) === 'middle' ? 1975 : 9999;
};
const naturalName = (state) => (COMMONWEALTH.includes(cc(state)) ? 'Dick-Read\'s method' : 'the Lamaze method');
const epiduralOpen = (state, y = yearNow(state)) => epiduralShare(y, cc(state), tierOf(state)) >= 0.05;
/** America's twilight sleep in hospital, 1914 to the 1960s. Approximation of its reach. */
const twilightShare = (state, y) => (cc(state) === 'US' ? curve([[1913, 0], [1920, 0.3], [1935, 0.6], [1955, 0.5], [1965, 0.15], [1970, 0]], y) : 0);

/* ------------------------------------------------------------------ the choice */
/** The real choices of where (and how) to give birth here this year; [] where there was none. */
export function planOptions(state) {
  const y = yearNow(state);
  const c = cc(state);
  const tier = tierOf(state);
  const share = hospitalShare(y, c, tier);
  const covered = coveredBy(state);
  const opts = [];
  const modernHome = tier === 'rich' && y >= 1975;
  if (share < 0.97 || modernHome || c === 'NL') {
    opts.push({ id: 'home', label: `🏠 ${modernHome ? 'A home birth' : 'At home'}, with ${midwifeOf(state, y)}`, hint: modernHome && c !== 'NL' ? 'Few do now; a hospital if anything goes wrong' : `${Math.round((1 - share) * 100)}% of babies here are born at home` });
  }
  if (tier !== 'poor' && y < 1950 && share < 0.9) opts.push({ id: 'doctor', label: '🎩 At home, with the doctor', hint: y >= 1853 ? 'Chloroform, if he thinks it right; a fee' : 'An accoucheur, for a fee' });
  if (share >= 0.05) {
    const pain = twilightShare(state, y) >= 0.3 ? 'Twilight sleep, likely' : COMMONWEALTH.includes(c) && y >= 1936 ? 'Gas and air' : y < 1880 ? 'Childbed fever is worse on the wards' : null;
    opts.push({ id: 'hospital', label: `🏥 ${hospitalName(state, y).replace(/^the /, 'The ')}`, hint: [pain, covered ? 'Covered' : null].filter(Boolean).join(' · ') || undefined });
    if (y >= naturalFrom(state)) opts.push({ id: 'natural', label: '🧘 Natural childbirth, in hospital', hint: `Classes in ${naturalName(state)}` });
    if (epiduralOpen(state, y)) opts.push({ id: 'epidural', label: '💉 In hospital, with an epidural', hint: `${Math.round(epiduralShare(y, c, tier) * 100)}% have one here` });
  }
  return opts.length >= 2 ? opts : [];
}

/** Is a birth free here: a national health service, or a sickness fund that covers a working family. */
function coveredBy(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (NATIONAL_HEALTH_FROM[c] && y >= NATIONAL_HEALTH_FROM[c]) return true;
  const working = Boolean(state.career?.job) || (partnerOf(state)?.income ?? 0) > 0;
  return Boolean(SICKNESS_FUND_FROM[c] && y >= SICKNESS_FUND_FROM[c] && working);
}

/* ------------------------------------------------------------------ the birth */
/**
 * How a birth goes: { place, attendant, pain, mode, transferred, risk: { mult, floor }, cost }.
 * planId: 'home' | 'doctor' | 'hospital' | 'natural' | 'epidural' | null (as most did then).
 */
export function birthScene(state, planId, rng) {
  const y = yearNow(state);
  const c = cc(state);
  const tier = tierOf(state);
  const eff = y - medicineLag(state);
  const share = hospitalShare(y, c, tier);
  let place; let attendant;
  if (planId === 'home') place = 'home';
  else if (planId === 'doctor') { place = 'home'; attendant = 'doctor'; }
  else if (planId) place = 'hospital';
  else place = rng.chance(share) ? 'hospital' : 'home';
  // An American home birth between the wars was as likely a doctor's as a midwife's; elsewhere the doctor came for those who paid.
  if (place === 'home' && !attendant) attendant = !planId && tier !== 'poor' && y >= 1880 && y < 1960 && rng.chance(c === 'US' ? 0.5 : 0.15) ? 'doctor' : 'midwife';
  let transferred = false;
  // A modern home birth that needs a hospital (Birthplace, 2011: about one in five, most of them first babies). Approximation.
  if (place === 'home' && tier === 'rich' && y >= 1975 && rng.chance(0.15)) { place = 'hospital'; transferred = true; }
  if (place === 'hospital') attendant = hospitalAttendant(state, y);

  // Pain relief.
  let pain = 'none';
  if (planId === 'natural') pain = 'natural';
  else if (planId === 'epidural' && epiduralOpen(state, y)) pain = 'epidural';
  else if (place === 'hospital') {
    if (rng.chance(epiduralShare(y, c, tier))) pain = 'epidural';
    else if (rng.chance(twilightShare(state, y))) pain = 'twilight';
    else if (y >= 1936 && rng.chance(COMMONWEALTH.includes(c) ? 0.6 : tier === 'rich' && y >= 1950 ? 0.35 : 0)) pain = 'gasAir';
    else if (y >= 1947 && tier !== 'poor' && rng.chance(0.3)) pain = 'pethidine';
    else if (y >= 1853 && y < 1950 && tier !== 'poor' && rng.chance(0.5)) pain = 'chloroform';
  } else if (attendant === 'doctor' && y >= 1853 && rng.chance(0.5)) pain = 'chloroform';
  else if (COMMONWEALTH.includes(c) && y >= 1936 && rng.chance(curve([[1936, 0.05], [1946, 0.2], [1958, 0.5]], y))) pain = 'gasAir';

  // How the baby came.
  const csAll = caesareanRate(y, c, tier);
  const cs = place === 'hospital' ? Math.min(0.7, csAll / Math.max(share, 0.5)) : csAll * 0.3;
  let mode = rng.chance(cs) ? 'caesarean' : 'normal';
  if (mode === 'normal' && (place === 'hospital' || attendant === 'doctor')) {
    const f = forcepsRate(y, c, tier) * (pain === 'twilight' || pain === 'epidural' ? 1.3 : pain === 'natural' ? 0.7 : 1);
    if (rng.chance(f)) mode = 'forceps';
  }

  // The risk to the mother, around the rate of the day (PeriodHealth.maternalRisk reads it). Approximation.
  let mult = 1; let floor = 0;
  if (place === 'hospital' && eff < 1880) mult *= 3; // lying-in hospital fever
  if (attendant === 'doctor' && place === 'home' && eff < 1880) mult *= 1.3; // a doctor's hands, straight from other patients
  if (tier !== 'rich' && y >= 1950) mult *= place === 'hospital' ? 0.7 : 1.2; // a skilled attendant, or none
  if (mode === 'caesarean') {
    floor = eff < 1882 ? 0.5 : eff < 1920 ? 0.1 : eff < 1940 ? 0.03 : 0;
    if (eff >= 1940) mult *= 2.5;
  }
  if (mode === 'forceps' && eff < 1940) mult *= 1.2;
  return { place, attendant, pain, mode, transferred, risk: { mult, floor }, cost: birthCost(state, place, attendant, pain, y) };
}

function hospitalAttendant(state, y) {
  const c = cc(state);
  if (c === 'US') return y < 1950 ? 'doctor' : 'obstetrician';
  if (['GB', 'IE', 'NL', 'AU', 'NZ'].includes(c) || isNordic(c)) return 'midwife';
  return 'doctor';
}

/** What the birth costs the family, in today's dollars (priced by ctx.today later). Approximation. */
function birthCost(state, place, attendant, pain, y) {
  if (coveredBy(state)) return 0;
  const us = cc(state) === 'US';
  if (place === 'hospital') return us ? (y < 1940 ? 1500 : 3000) + (pain === 'epidural' ? 800 : 0) : 1200;
  if (attendant === 'doctor') return us ? 1200 : 800;
  if (tierOf(state) === 'poor') return 40;
  return us && y >= 1975 ? 4000 : us ? 300 : 150;
}

/* ------------------------------------------------------------------ the words */
const PAIN_TEXT = {
  none: (y, c, state, scene) => (y < 1847 ? 'There was nothing for the pain but a twisted sheet to pull on.' : scene?.attendant === 'midwife' ? 'Nothing for the pain but the midwife\'s hands and your own strength.' : 'Nothing for the pain: you were told to bear it.'),
  chloroform: () => 'The doctor gave chloroform on a cloth, as Queen Victoria had famously had in 1853.',
  twilight: () => 'Twilight sleep: morphine and scopolamine. You woke with a baby and no memory of the birth, and bruises from the straps on the bed.',
  gasAir: (y, c) => (!COMMONWEALTH.includes(c) ? 'Nitrous oxide, through a mask held in your own hand.' : y < 1962 ? 'Gas and air from the Minnitt machine, through a mask held in your own hand.' : 'Gas and air (Entonox), through a mouthpiece held in your own hand.'),
  pethidine: (y, c) => (c === 'US' ? 'A shot of Demerol took the edge off, and left you woozy.' : 'An injection of pethidine took the edge off, and left you woozy.'),
  epidural: () => 'An epidural: a needle in your back and, after a while, numbness from the waist down.',
  natural: (y, c, state) => `No drugs: you breathed through it as the classes taught (${naturalName(state)}).`,
};
/** A caesarean's anaesthetic: none before 1846, then ether or chloroform, a general anaesthetic, a spinal from the 1980s. Approximation. */
const CAESAREAN_PAIN = (state, eff) => (eff < 1847 ? 'There was no anaesthetic.' : eff < 1900 ? 'They put you under with chloroform.' : eff < 1985 || tierOf(state) !== 'rich' ? 'They put you under a general anaesthetic.' : 'Under a spinal block, awake.');
const MODE_TEXT = {
  normal: '',
  forceps: 'In the end the doctor reached for the forceps.',
  caesarean: (eff) => (eff < 1882 ? 'The baby would not come: the surgeon cut, a last resort that few mothers lived through.' : eff < 1940 ? 'The baby would not come: an emergency caesarean, still a dangerous operation.' : 'The baby came by caesarean section.'),
};

/** The father's part, by era: the women's room, the waiting room, the delivery room. */
function fatherLine(state, scene, { you }) {
  const y = yearNow(state);
  const pt = you ? partnerOf(state) : null;
  if (you && !pt) return '';
  const word = pt ? (pt.relation === 'spouse' ? (pt.gender === 'male' ? 'husband' : 'wife') : 'partner') : '';
  const c = cc(state);
  const tier = tierOf(state);
  if (scene.place === 'home') {
    if (y < 1965 || tier !== 'rich') return you ? `Your ${word} boiled water and waited downstairs: birth was women's business.` : `You were sent for the ${scene.attendant === 'doctor' ? 'doctor' : 'midwife'}, then out of the way: birth was women's business, and the women of the street came in.`;
    return you ? `Your ${word} was there, in your own bedroom, when the baby came.` : 'You were there, in your own bedroom, when the baby came.';
  }
  // Fathers into the delivery room: America's hospitals mostly in the 1970s, Britain's from about 1970. Approximation.
  const presentFrom = (tier === 'rich' ? (c === 'US' ? 1973 : 1970) : tier === 'middle' ? 1995 : 2010) - (scene.pain === 'natural' ? 5 : 0);
  if (y >= presentFrom && !(scene.mode === 'caesarean' && y < 1985)) return you ? `Your ${word} was there, holding your hand.` : 'You were in the delivery room, and cut the cord.';
  if (you) return pt.gender !== 'male' ? `Your ${word} waited outside.` : c === 'US' && y >= 1925 ? `Your ${word} waited in the fathers' room down the hall, with a box of cigars.` : `Your ${word} was sent home: fathers weren't allowed on the ward.`;
  if (c === 'US' && y >= 1925) return 'You paced the fathers\' waiting room with the other husbands until a nurse came out. Then the cigars.';
  if (tier === 'rich') return 'Fathers weren\'t allowed on the ward: you went home, and rang in the morning to hear the news.';
  return 'Fathers waited outside the ward for the news.';
}

/** The weeks after: the lying-in, by era and custom. */
function lyingIn(state, scene, { you }) {
  const y = yearNow(state);
  const c = cc(state);
  const tier = tierOf(state);
  const her = you ? 'You' : 'She';
  const parts = [];
  if (scene.place === 'hospital') {
    const days = hospitalStay(y, c, tier) + (scene.mode === 'caesarean' ? 3 : 0);
    parts.push(`${her} ${you ? 'were' : 'was'} kept in ${days === 1 ? 'a day' : `${days} days`}.`);
    if (tier === 'rich' && y >= 1940 && y < 1975) parts.push('The babies slept in the nursery and were brought round every four hours.');
  } else if (y < 1940 || tier === 'poor') parts.push(`${her} lay in for a fortnight, as women did.`);
  if (CHINESE.includes(c)) parts.push(`${her} sat the month (zuo yuezi): no washing hair, nothing cold, ginger and chicken soup.`);
  else if (c === 'KR') parts.push(y >= 1996 ? 'Two weeks at a sanhujoriwon, a postnatal care centre, then sanhujori at home.' : 'Three weeks of sanhujori: seaweed soup and warmth.');
  else if (c === 'JP') parts.push(`${her} went home to ${you ? 'your' : 'her'} mother's house for the weeks after (satogaeri).`);
  else if (c === 'BR') parts.push(`${her} kept the resguardo, forty days' rest.`);
  else if (isLatinAmerican(c)) parts.push(`${her} kept la cuarentena, forty days' rest, while ${you ? 'your' : 'her'} mother ran the house.`);
  else if (c === 'NL' && y >= 1930) parts.push('A kraamverzorgster (maternity nurse) came every day for the first week.');
  if (you && CHURCHING.includes(c) && y < 1965 && rngOf(state, 2).chance(['GB'].includes(c) ? (y < 1914 ? 0.7 : 0.3) : 0.7)) parts.push('Before going out again you were churched.');
  return parts.join(' ');
}

/** Postnatal depression, by what the day called it. */
function pndText(state, { you, severe }) {
  const y = yearNow(state);
  const rich = tierOf(state) === 'rich';
  const who = you ? 'You' : 'She';
  if (y < 1900) return severe ? `${who} fell into a dark melancholy; the doctor wrote "puerperal insanity".` : `${who} wept for weeks after; the women said it would pass.`;
  if (y < 1987 || !rich) return severe ? `${who} sank, and stayed sunk. The doctor called it nerves and prescribed rest.` : `The "baby blues", people said: weeks of tears ${you ? 'you' : 'she'} couldn't explain.`;
  const screener = ['GB', 'IE', 'NZ', 'AU'].includes(cc(state)) ? 'the health visitor' : 'the doctor';
  return `${screener.replace(/^t/, 'T')} ran the Edinburgh scale (1987): postnatal depression, and treatable.${severe ? ' It took months.' : ''}`;
}

/* ------------------------------------------------------------------ thalidomide */
/** [first birth year, last birth year, rate among births] where thalidomide was sold (1957–61, later in a few places). Approximation of the rate. */
export const THALIDOMIDE = {
  DE: [1958, 1962, 0.0015], GB: [1958, 1962, 0.0005], IE: [1959, 1962, 0.0004], AU: [1959, 1962, 0.0004], NZ: [1959, 1962, 0.0003], CA: [1960, 1962, 0.0003],
  SE: [1959, 1962, 0.0005], NL: [1959, 1962, 0.0002], BE: [1959, 1962, 0.0003], IT: [1959, 1963, 0.0002], ES: [1959, 1963, 0.0002], JP: [1959, 1963, 0.0002],
  BR: [1959, 1966, 0.0002], AT: [1958, 1962, 0.0003], CH: [1958, 1962, 0.0002], DK: [1959, 1962, 0.0002], NO: [1959, 1962, 0.0002], FI: [1959, 1962, 0.0002],
};
export function thalidomideRisk(state, y = yearNow(state)) {
  const t = THALIDOMIDE[cc(state)];
  return t && y >= t[0] && y <= t[1] ? t[2] : 0;
}

/* ------------------------------------------------------------------ leave */
/**
 * The leave a job gives a new mother or father here: { weeks, paid, protectedJob, text } (paid = weeks
 * at full pay, what a part-paid scheme is worth). weeks 0: none to speak of. Approximation: national
 * law, not every employer's own scheme.
 */
export function leaveOffer(state, job, mother) {
  const y = yearNow(state);
  const c = cc(state);
  const tier = tierOf(state);
  const at = (spans) => { let hit = null; for (const s of spans) if (y >= s[0]) hit = s; return hit; };
  const o = (weeks, paid, protectedJob, text) => ({ weeks, paid: Math.min(weeks, Math.round(paid)), protectedJob, text });
  if (c === 'US') {
    const st = stateIdOf(state);
    const statePaid = [['CA', 2004, 6], ['CA', 2020, 8], ['NJ', 2009, 6], ['NJ', 2020, 12], ['RI', 2014, 4], ['NY', 2018, 8], ['NY', 2021, 12], ['WA', 2020, 12], ['MA', 2021, 12], ['CT', 2022, 12], ['OR', 2024, 12], ['CO', 2024, 12]]
      .filter(([s, from]) => s === st && y >= from).reduce((m, [, , w]) => Math.max(m, w), 0) * 0.6;
    const big = ['large', 'enterprise'].includes(job.employer?.size);
    if (y >= 1993) {
      const own = job.sector === 'federal' ? (y >= 2020 ? 12 : 0) : job.sector !== 'private' ? (mother ? 6 : 0) : big ? (mother ? 8 : 2) : 0;
      const covered = job.employer?.size !== 'small';
      return o(12, Math.max(own, statePaid), covered, `${covered ? 'The FMLA (1993) holds your job for 12 weeks, unpaid' : 'Too small an employer for the FMLA'}${own ? `; ${job.employer.name} pays ${own} weeks` : ''}${statePaid ? '; the state\'s paid family leave pays part' : ''}.`);
    }
    if (!mother) return o(0, 0, false, '');
    if (y >= 1978) return o(6, big || job.sector !== 'private' ? 6 : 0, true, 'Under the Pregnancy Discrimination Act (1978) pregnancy counts as any other disability: six weeks, paid only if your employer pays disability leave.');
    return o(6, 0, false, 'No law protects a pregnant woman\'s job: many employers expect you to leave once you show.');
  }
  const nothing = mother ? o(6, 0, false, 'No law holds your job: many women gave up work when the baby came.') : o(0, 0, false, '');
  if (!mother) {
    const s = at({
      GB: [[2003, 2, 1, 'Two weeks\' paternity leave, at the statutory rate (2003).']],
      SE: [[1974, 4, 3.6, 'Swedish parental insurance (1974) is for fathers too, at 90% of pay.'], [1995, 4, 3.2, 'A "daddy month" of parental leave is yours alone (1995).'], [2002, 8, 6.4, 'Two months of parental leave are kept for fathers (2002).'], [2016, 13, 10.4, 'Three months of parental leave are kept for fathers (2016).']],
      NO: [[1993, 4, 4, 'The fathers\' quota (1993): four weeks at full pay.'], [2009, 10, 10, 'The fathers\' quota: ten weeks at full pay.'], [2018, 15, 15, 'The fathers\' quota: fifteen weeks at full pay.']],
      DK: [[1984, 2, 2, 'Two weeks\' paternity leave.']], FI: [[1985, 2, 2, 'Paternity leave of two weeks.']], IS: [[2001, 13, 10, 'Three months of leave are a father\'s own (2000 Act).']],
      DE: [[2007, 8, 5, 'Elterngeld (2007): two partner months at two-thirds of pay.']],
      FR: [[2002, 2, 2, 'The congé de paternité (2002): eleven days.'], [2021, 4, 4, 'The congé de paternité: 28 days (2021).']],
      ES: [[2007, 2, 2, 'Two weeks\' paternity leave (2007).'], [2019, 8, 8, 'Eight weeks of paternity leave.'], [2021, 16, 16, 'Sixteen weeks of birth leave, the same as the mother\'s (2021).']],
      CA: [[2001, 5, 3, 'Shared parental benefits (2001): the father can take some of the 35 weeks.']],
      JP: [[1992, 4, 0, 'The Childcare Leave Act (1992) lets fathers take leave; few do.'], [2007, 4, 2, 'Childcare leave, half paid; few fathers take it.']],
      AU: [[2013, 2, 1, 'Dad and Partner Pay (2013): two weeks at the minimum wage.']], NZ: [[2002, 2, 0, 'Two weeks\' unpaid partner\'s leave.']],
    }[c] ?? (tier === 'rich' ? [[2005, 2, 2, 'Two weeks\' paternity leave.']] : []));
    return s ? o(s[1], s[2], true, s[3]) : nothing;
  }
  const s = at({
    GB: [[1948, 18, 6, 'National Insurance pays a Maternity Allowance for 18 weeks (1948), but nothing holds your job.'], [1977, 18, 12, 'The Employment Protection Act (1975): six weeks at 90% of pay, and your job back.'], [1987, 18, 10, 'Statutory Maternity Pay (1987): 18 weeks, six of them at 90%.'], [2003, 26, 12, 'Six months\' paid maternity leave (2003).'], [2007, 39, 19, 'Nine months\' Statutory Maternity Pay (2007), and a year off if you want it.']],
    SE: [[1939, 12, 0, 'Since 1939 no employer may dismiss a woman for pregnancy.'], [1955, 13, 13, 'Maternity insurance (1955): three months paid.'], [1974, 26, 23, 'Parental insurance (1974): six months at 90% of pay, to share.'], [1980, 39, 35, 'Parental insurance: nine months at 90% of pay.'], [1989, 52, 46, 'Parental insurance: a year at 90% of pay.']],
    DE: [[1927, 12, 6, 'Mutterschutz: six weeks before and after the birth, half paid.'], [1952, 14, 14, 'The Mutterschutzgesetz (1952): fourteen weeks on full pay.'], [1979, 26, 20, 'Mutterschaftsurlaub (1979): six months.'], [1986, 52, 20, 'Erziehungsurlaub (1986): a year, on a small allowance.'], [2007, 52, 35, 'Elterngeld (2007): a year at two-thirds of pay.']],
    FR: [[1909, 8, 0, 'The law of 1909 holds your job for eight weeks, unpaid.'], [1928, 12, 6, 'Social insurance (1928) pays half wages for twelve weeks.'], [1945, 14, 7, 'Fourteen weeks\' maternity leave at half pay.'], [1966, 14, 13, 'Fourteen weeks\' maternity leave at 90%.'], [1980, 16, 16, 'Sixteen weeks\' congé de maternité, on full pay.']],
    CA: [[1971, 15, 10, 'Unemployment Insurance pays 15 weeks of maternity benefits (1971).'], [1990, 25, 15, 'Maternity and parental benefits: 25 weeks (1990).'], [2001, 50, 28, 'Maternity and parental benefits: a year, at 55% (2001).']],
    JP: [[1947, 12, 7, 'The Labour Standards Act (1947): twelve weeks, paid at 60% by health insurance.'], [1992, 52, 10, 'The Childcare Leave Act (1992): a year off, barely paid.'], [2007, 52, 26, 'Childcare leave: a year at half pay.']],
    AU: [[1979, 52, 0, 'The Maternity Leave Test Case (1979): a year\'s unpaid leave, with your job held.'], [2011, 52, 9, 'Paid Parental Leave (2011): eighteen weeks at the minimum wage.']],
    NZ: [[1980, 26, 0, 'Six months\' unpaid maternity leave.'], [1987, 52, 0, 'The Parental Leave Act (1987): a year, unpaid.'], [2002, 52, 6, 'Paid parental leave (2002): twelve weeks at a capped rate.'], [2020, 52, 13, 'Paid parental leave: 26 weeks at a capped rate.']],
    CN: [[1951, 8, 8, 'Labour insurance (1951): 56 days on full pay.'], [1988, 13, 13, 'Ninety days\' maternity leave (1988).'], [2016, 18, 18, 'Maternity leave of four months or more, by province (2016).']],
  }[c] ?? (isSovietLand(c) ? [[1918, 16, 16, 'Soviet law: eight weeks before and eight after the birth, paid.'], [1938, 10, 10, 'Maternity leave cut to ten weeks (1938).'], [1956, 16, 16, 'Sixteen weeks\' paid maternity leave again (1956).'], [1982, 52, 20, 'A year\'s leave, partly paid (1982).']]
    : isNordic(c) ? [[1960, 12, 12, 'Twelve weeks\' paid maternity leave.'], [1980, 18, 18, 'Eighteen weeks\' paid maternity leave.'], [2000, 40, 40, 'Most of a year of paid parental leave.']]
      : tier === 'rich' ? [[1920, 12, 0, 'The ILO\'s Maternity Protection Convention (1919): twelve weeks with your job held, unpaid.'], [1950, 14, 14, 'Fourteen weeks\' paid maternity leave.']]
        : tier === 'middle' ? [[1950, 12, 12, 'Twelve weeks\' paid maternity leave, in a formal job.']]
          : [[1960, 12, 12, 'Twelve weeks\' maternity leave in the labour code, in a formal job.']]));
  return s ? o(s[1], s[2], !/nothing holds/.test(s[3]) && (s[2] > 0 || /job|dismiss/.test(s[3])), s[3]) : nothing;
}

/* ------------------------------------------------------------------ the module */
/** At PeopleEngine's 'people:born': the scene, the risk the mother now runs, and what to say. */
function atBirth(ctx, person) {
  const { state } = ctx;
  const e = birthPregnancy(state);
  if (!e || person?.relation !== 'child') return;
  const cb = slice(state);
  if (cb.pending?.age === state.character.age) { cb.pending.twins = true; return; }
  const mother = motherOf(state, e);
  if (!mother) return;
  const plan = cb.plan?.since === e.since ? cb.plan.id : null;
  cb.plan = null;
  const rng = rngOf(state);
  const scene = birthScene(state, plan, rng);
  cb.risk = scene.risk;
  cb.pending = { age: state.character.age, year: yearNow(state), childId: person.id, motherId: mother === 'you' ? null : mother.id, plan, ...scene };
  const you = mother === 'you';
  const y = yearNow(state);
  const eff = y - medicineLag(state);
  const where = scene.place === 'home'
    ? `at home, with ${scene.attendant === 'doctor' ? 'the doctor' : midwifeOf(state, y)}`
    : `in ${hospitalName(state, y)}${scene.transferred ? ' (the home birth ended in an ambulance)' : ''}`;
  const lines = [`The birth was ${where}.`];
  if (you) lines.push(scene.mode === 'caesarean' ? CAESAREAN_PAIN(state, eff) : PAIN_TEXT[scene.pain](y, cc(state), state, scene));
  const m = MODE_TEXT[scene.mode];
  if (m) lines.push(typeof m === 'function' ? m(eff) : m);
  lines.push(fatherLine(state, scene, { you }));
  if (cc(state) === 'AT' && y >= 1847 && y <= 1849 && scene.place === 'hospital') lines.push('At the Vienna General Hospital a Dr Semmelweis has the students wash their hands in chlorinated lime.');
  cb.pending.text = lines.filter(Boolean).join(' ');
}

/** Later in the same year: the lying-in, the bill, fever, the blues, thalidomide. Only if the mother lived. */
function afterBirth(ctx) {
  const { state } = ctx;
  const cb = state.childbirth;
  const b = cb?.pending;
  if (!b || b.age !== state.character.age || b.done) return;
  b.done = true;
  cb.risk = null;
  const you = !b.motherId;
  const mother = you ? null : byId(state, b.motherId);
  if (b.text) ctx.log(b.text, b.place === 'home' ? '🏠' : '🏥', 'info');
  if (!you && mother?.alive === false) return finish(cb, b);
  const rng = rngOf(state, 1);
  const y = yearNow(state);
  const eff = y - medicineLag(state);
  // The bill (or the benefit).
  if (b.cost) ctx.spend(ctx.today(b.cost), b.place === 'hospital' ? 'Hospital birth' : b.attendant === 'doctor' ? 'Doctor\'s fee for the birth' : 'Midwife\'s fee', { allowDebt: true });
  if (cc(state) === 'GB' && y >= 1913 && y < 1987) {
    const insured = y >= 1948 || Boolean(state.career?.job) || (partnerOf(state)?.income ?? 0) > 0;
    if (insured) ctx.earn(ctx.today(y < 1948 ? 900 : y < 1969 ? 700 : 200), y < 1948 ? 'Maternity Benefit (30s, National Insurance)' : 'Maternity Grant');
  }
  // The body.
  const fever = !available(state, 'antibiotics') ? (b.place === 'hospital' && eff < 1880 ? 0.1 : 0.03) : 0.005;
  const hadFever = rng.chance(fever);
  if (you) ctx.stat('health', -(b.mode === 'caesarean' ? 8 : b.mode === 'forceps' ? 4 : 2) - (hadFever ? 12 : 0));
  const notes = [lyingIn(state, b, { you })];
  if (hadFever) notes.push(available(state, 'antibiotics') ? `${you ? 'You' : 'She'} ran a fever on the third day; antibiotics cleared it.` : `On the third day the fever came: childbed fever. ${you ? 'You' : 'She'} pulled through, barely.`);
  ctx.log(notes.filter(Boolean).join(' '), '🛏️', hadFever ? 'warn' : 'info');
  // Thalidomide, for a mother given it for morning sickness.
  const child = byId(state, b.childId);
  if (child && rng.chance(thalidomideRisk(state, y))) {
    child.thalidomide = true;
    ctx.stat('happiness', -12);
    ctx.stat('stress', 12);
    ctx.log(`${child.firstName} was born with shortened arms. The tablets for morning sickness had been thalidomide.`, '💊', 'bad');
  } else if (thalidomideRisk(state, y) && y >= 1961 && !cb.seen.thalidomide) {
    cb.seen.thalidomide = y;
    ctx.log('The papers are full of thalidomide: the morning-sickness pill has been withdrawn for deforming babies. You checked every bottle in the house.', '📰', 'info');
  } else if (cc(state) === 'US' && y === 1962 && !cb.seen.thalidomide) {
    cb.seen.thalidomide = y;
    ctx.log('Thalidomide, the pill deforming babies in Europe, was never licensed here: an FDA reviewer, Frances Kelsey, held it up.', '📰', 'info');
  }
  // The blues, or worse (about one mother in eight; Approximation).
  if (rng.chance(0.12)) {
    const severe = rng.chance(0.2);
    ctx.log(pndText(state, { you, severe }), '🌧️', 'warn');
    if (you) {
      ctx.stat('happiness', severe ? -10 : -4);
      ctx.stat('stress', severe ? 8 : 4);
      if (severe) ctx.emit('health:addCondition', { id: 'depression', severity: 30 });
    } else {
      ctx.stat('stress', 4);
      if (mother) mother.relationship = Math.max(0, (mother.relationship ?? 50) - 4);
    }
  }
  return finish(cb, b);
}
function finish(cb, b) {
  cb.births = (cb.births ?? 0) + 1;
  cb.last = { age: b.age, year: b.year, place: b.place, attendant: b.attendant, pain: b.pain, mode: b.mode, plan: b.plan };
  cb.pending = null;
}

export const ChildbirthModule = {
  id: 'childbirth',
  // Straight after PeopleEngine (8): the births are this year's.
  order: 8.05,
  setup(engine) {
    engine.bus.on('people:born', ({ ctx, person, adopted }) => { if (!adopted && ctx?.state?.character?.alive) atBirth(ctx, person); });
  },
  onAgeUp(ctx) {
    if (!ctx.state.character.alive) return;
    afterBirth(ctx);
  },
  actions: {
    /** Where to have the baby (and what for the pain), where there was a choice. */
    plan(ctx) {
      const { state } = ctx;
      const e = birthPregnancy(state);
      if (!e || !motherOf(state, e)) return ctx.toast('No baby on the way', 'warn');
      const options = planOptions(state);
      if (!options.length) return ctx.toast('Here and now babies are born one way: as everyone\'s are', 'info');
      const y = yearNow(state);
      const share = Math.round(hospitalShare(y, cc(state), tierOf(state)) * 100);
      ctx.prompt({ type: 'childbirth.plan', icon: '🤰', title: 'Where to Have the Baby', text: `${share < 3 ? 'Almost every baby here is born at home.' : share > 97 ? 'Almost every baby here is born in hospital.' : `About ${share}% of babies here are born in hospital now.`} ${motherOf(state, e) === 'you' ? 'Your' : 'Her'} choice.`, options, data: { since: e.since } });
      return undefined;
    },
  },
  resolvers: {
    plan(ctx, data, optionId) {
      const { state } = ctx;
      const cb = slice(state);
      cb.plan = { id: optionId, since: data.since };
      const label = planOptions(state).find((o) => o.id === optionId)?.label.replace(/^\S+\s/, '') ?? optionId;
      return ctx.log(`The plan: ${label.charAt(0).toLowerCase()}${label.slice(1)}.`, '🤰');
    },
  },
};

/** What the plan is now, for the button (null: none chosen). */
export function currentPlan(state) {
  const e = birthPregnancy(state);
  const p = state.childbirth?.plan;
  if (!e || !p || p.since !== e.since) return null;
  return planOptions(state).find((o) => o.id === p.id) ?? null;
}
/** Is there a birth to plan, here and now? */
export const canPlanBirth = (state) => Boolean(birthPregnancy(state) && motherOf(state) && planOptions(state).length);
