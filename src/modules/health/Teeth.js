/**
 * Your own teeth, in the year and country you live in.
 *
 *   Decay      rises with the sugar of the day (a third of today's in 1800; sweets on the ration
 *              in Britain 1942–53 and sugar in America 1942–47), slowed by brushing (William
 *              Addis's bone brushes; tooth powder; Colgate's tube 1896; the nylon brush 1938),
 *              fluoride toothpaste (Crest 1956 in America, the 1970s in most rich countries) and
 *              fluoridated water (Grand Rapids 1945; Ireland by law, 1964; most of Europe never).
 *   Losing     teeth rot out, break or are pulled; gum disease takes more after forty.
 *   The chair  one visit a year (teeth.visit): a check and clean, fillings, extraction, a plate
 *              or a full clearance with dentures, braces for a teenager, implants, whitening —
 *              each as it existed then, with the pain of the day (nothing before ether and
 *              laughing gas; cocaine 1884; Novocain 1905; lidocaine 1948) and the drill of the
 *              day (hand drills, the foot treadle 1871, electric, the air turbine 1957).
 *   Who pays   the patient, almost everywhere; free NHS dentistry in Britain 1948–51 then
 *              charges; New Zealand's school dental nurses from 1921; Medicaid's children only
 *              in America (EPSDT 1967) and employer dental plans from the 1970s.
 *   The gift   in Britain, Ireland, Australia and New Zealand a "full clearance" — every tooth out
 *              and a set of dentures — was a real 21st-birthday or wedding present into the 1960s.
 *
 * Effects go through the usual stats: looks (gaps, dentures, braces, whitening), happiness and
 * stress (toothache), health (abscesses, worse before antibiotics). Its own random stream.
 *
 * state.teeth = { decay 0–100, missing 0–32, fillings, dentures: null|'partial'|'full', implants,
 *   brush: null (the habit of the day)|'daily'|'rarely', braces: null|{ from, done }, white: age|null,
 *   looks (applied looks offset), lastVisit, seen: { [id]: year } }
 */
import { Random, clamp } from '../../core/Random.js';
import { bumpYearly, yearlyCount, isIncarcerated } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { medicineLag, available } from './PeriodHealth.js';
import { lifestyleOf } from './Lifestyle.js';
import { coverageId } from './Insurance.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { eraSum } from '../economy/EraEconomy.js';
import { vary } from '../../core/Variants.js';

/** Wordings taken in turn (core/Variants.js), so a life does not hear the same one twice running. */
const TOOTHACHE = [
  'Toothache kept you awake half the winter.',
  'A throbbing tooth spoiled weeks of sleep.',
  'A bad tooth ached on and off for months; cold water made you wince.',
  'You chewed on one side all year to spare an aching tooth.',
  { t: 'Toothache all winter; oil of cloves helped a little, and brandy more.', until: 1930 },
  { t: 'A cloth tied round your jaw against the toothache, for most of a winter.', until: 1930 },
  { t: 'A nagging toothache you kept meaning to see the dentist about.', from: 1950 },
];
const TWO_OUT = [
  'Two rotten teeth came out this year, one in a piece of bread.',
  'You lost two teeth this year, both rotten to the root.',
  'Two teeth gone this year: one pulled, one broken off on a crust.',
  { t: 'Two rotten teeth pulled this year, one by the blacksmith with his pincers.', until: 1900 },
  { t: 'Two rotten teeth had to come out this year; the dentist pulled them both at one sitting.', from: 1930 },
];
const ONE_OUT = [
  'A rotten back tooth finally came out. The ache went with it.',
  'A tooth that had ached for months came out at last, and good riddance.',
  'One more tooth gone, rotten through.',
  { t: 'A bad tooth pulled with a length of string tied to a door.', until: 1920 },
  { t: 'The dentist took out a rotten molar. The relief was immediate.', from: 1920 },
];

const cc = (state) => state.character?.countryId ?? 'US';
const sideRng = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 40387 + (state.character?.age ?? 0) * 3313 + 0xde7 + salt) >>> 0);
const pending = (state, type) => (state.prompts ?? []).some((p) => p.type === type);
/** Interpolate a [[year, value], ...] table (flat beyond its ends). */
function lerp(table, y) {
  if (y <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [y1, v1] = table[i];
    const [y0, v0] = table[i - 1];
    if (y <= y1) return v0 + ((v1 - v0) * (y - y0)) / (y1 - y0);
  }
  return table.at(-1)[1];
}
/** Development years behind the rich world (PeriodHealth's medicine lag). */
const lagged = (state) => yearNow(state) - medicineLag(state);

/* ------------------------------------------------------------------ */
/* Diet                                                                */
/* ------------------------------------------------------------------ */

/**
 * Sugar in the diet against today's rich-world level. Approximation: British and American sugar
 * per head rose from about 8 kg a year in 1800 to about 40 by 1900 and roughly 45–50 by the 1970s;
 * poorer countries follow the curve years later.
 */
const SUGAR = [[1800, 0.3], [1850, 0.45], [1900, 0.85], [1930, 0.95], [1960, 1.0], [1980, 1.05], [2000, 1.0], [2020, 0.95]];
export function sugarLevel(state) {
  const y = yearNow(state);
  let s = lerp(SUGAR, lagged(state));
  if (cc(state) === 'GB' && y >= 1942 && y <= 1953) s *= 0.7; // sweets on the ration, July 1942 – 5 February 1953 (briefly off in 1949)
  else if (cc(state) === 'GB' && y >= 1940 && y < 1942) s *= 0.85; // sugar rationed from January 1940
  if (cc(state) === 'US' && y >= 1942 && y <= 1947) s *= 0.85; // sugar: the first food rationed (May 1942) and the last freed (June 1947)
  return s;
}
export const rationedSweets = (state) => cc(state) === 'GB' && yearNow(state) >= 1942 && yearNow(state) <= 1953;

/* ------------------------------------------------------------------ */
/* Fluoride                                                            */
/* ------------------------------------------------------------------ */

/**
 * Share of people here on fluoridated water, by year. Approximation: national shares are rounded
 * from public-health counts; a 0 after a positive figure is a country that stopped.
 */
export const WATER_FLUORIDE = {
  US: [[1944, 0], [1945, 0.01], [1955, 0.25], [1965, 0.45], [1980, 0.55], [2000, 0.65], [2012, 0.74], [2024, 0.72], [2025, 0.67]],
  CA: [[1944, 0], [1945, 0.01], [1960, 0.25], [1975, 0.4], [2000, 0.43], [2012, 0.37], [2024, 0.38]],
  GB: [[1963, 0], [1964, 0.02], [1975, 0.1], [2024, 0.1]],
  IE: [[1963, 0], [1964, 0.3], [1970, 0.6], [2024, 0.73]],
  AU: [[1952, 0], [1953, 0.005], [1965, 0.3], [1977, 0.66], [2008, 0.7], [2012, 0.9], [2024, 0.89]],
  NZ: [[1953, 0], [1954, 0.02], [1965, 0.4], [1990, 0.55], [2024, 0.5]],
  NL: [[1952, 0], [1953, 0.01], [1960, 0.3], [1972, 0.6], [1973, 0]],
  IL: [[1980, 0], [1981, 0.3], [2002, 0.7], [2014, 0.7], [2015, 0]],
  HK: [[1960, 0], [1961, 1]],
  SG: [[1955, 0], [1956, 0.5], [1958, 1]],
  MY: [[1971, 0], [1972, 0.3], [2000, 0.75]],
  BR: [[1952, 0], [1953, 0.005], [1975, 0.2], [2000, 0.45], [2024, 0.6]],
  CL: [[1984, 0], [1985, 0.05], [2000, 0.5], [2024, 0.7]],
  // Short-lived town schemes: Basel 1962–2003, Kuopio 1959–1992, Norrköping 1952–61.
  CH: [[1961, 0], [1962, 0.03], [2003, 0.03], [2004, 0]],
  FI: [[1958, 0], [1959, 0.02], [1992, 0.02], [1993, 0]],
  SE: [[1951, 0], [1952, 0.01], [1961, 0.01], [1962, 0]],
};
/** Fluoridated table salt instead of water (Switzerland from 1955, France 1986, Germany 1991...). Approximation: Colombia's year. */
export const SALT_FLUORIDE = { CH: 1955, FR: 1986, DE: 1991, AT: 1983, MX: 1991, CO: 1989, JM: 1987, CR: 1987 };

export function waterFluoride(state) {
  const t = WATER_FLUORIDE[cc(state)];
  if (!t) return 0;
  const y = yearNow(state);
  // Utah (May 2025) and Florida (July 2025) banned it statewide.
  if (cc(state) === 'US' && y >= 2025 && ['UT', 'FL'].includes(stateIdOf(state))) return 0;
  return clamp(lerp(t, y), 0, 1);
}
export const saltFluoride = (state) => yearNow(state) >= (SALT_FLUORIDE[cc(state)] ?? 9999);

/** When fluoride toothpaste became what people bought here. Crest: test 1955, national 1956, ADA seal 1960. */
const FLUORIDE_PASTE = { US: 1956, CA: 1962, GB: 1970, IE: 1972, AU: 1968, NZ: 1968 };
export const fluoridePasteYear = (state) => FLUORIDE_PASTE[cc(state)] ?? 1972 + medicineLag(state);
export const fluoridePaste = (state) => yearNow(state) >= fluoridePasteYear(state);

/**
 * The year a daily brush was usual for ordinary people. Approximation: brushing spread with the
 * nylon brush (1938) and the armies of the Second World War, which issued brushes and drilled it.
 */
export const brushingUsualYear = (state) => ({ US: 1935, CA: 1940, GB: 1945, AU: 1945, NZ: 1945 })[cc(state)] ?? 1950 + medicineLag(state);
export const brushesDaily = (state) => {
  const b = state.teeth?.brush;
  return b ? b === 'daily' : yearNow(state) >= brushingUsualYear(state);
};
/** What you brush with. */
export function brushKit(state) {
  const y = yearNow(state);
  const brush = y >= 1938 ? 'a nylon toothbrush' : 'a bone-handled brush of hog bristle';
  const paste = fluoridePaste(state) ? 'fluoride toothpaste' : y >= 1896 ? 'toothpaste from a tube' : y >= 1873 ? 'tooth paste from a jar' : 'tooth powder of chalk and soot';
  return `${brush} and ${paste}`;
}

/* ------------------------------------------------------------------ */
/* The dentist of the day                                              */
/* ------------------------------------------------------------------ */

/**
 * Trained, registered dentists for ordinary people. Baltimore College of Dental Surgery 1840;
 * Britain's Dentists Register 1878 (unqualified practice banned only in 1921). Approximation elsewhere.
 */
const QUALIFIED = { US: 1845, GB: 1880, IE: 1880, CA: 1870, AU: 1885, NZ: 1885, FR: 1892, DE: 1870 };
export const qualifiedYear = (state) => QUALIFIED[cc(state)] ?? 1890 + medicineLag(state);
export const dentistHere = (state) => yearNow(state) >= qualifiedYear(state);

/** What deadens the pain. */
export function anaesthetic(state) {
  const y = lagged(state);
  if (y >= 1948) return { id: 'lidocaine', name: 'an injection of lidocaine', pain: 1 };
  if (y >= 1905) return { id: 'novocain', name: 'an injection of Novocain', pain: 2 };
  if (y >= 1884) return { id: 'cocaine', name: 'cocaine on the gum', pain: 3 };
  if (y >= 1846) return { id: 'gas', name: 'laughing gas or ether, for extractions only', pain: 5 };
  return { id: 'none', name: 'nothing but a glass of gin and two men to hold you', pain: 8 };
}
/** The drill. */
export function drill(state) {
  const y = lagged(state);
  if (y >= 1960) return 'the whining high-speed air-turbine drill';
  if (y >= 1905) return 'the electric drill on its pulleys';
  if (y >= 1871) return 'the foot-treadle drill, the dentist pumping away';
  return 'a hand drill, turned between the fingers';
}
const amalgamOk = (state) => yearNow(state) >= Math.max(1840, qualifiedYear(state));
/** Vulcanite plates (Goodyear's rubber, 1850s) made dentures cheap; before that, ivory or "Waterloo teeth". */
const denturesOk = (state) => lagged(state) >= 1855;
/** Brånemark's titanium implant, first fitted in 1965; accepted after the 1982 Toronto conference, common from the 1990s. */
export const implantsOk = (state) => lagged(state) >= 1988;
/** Haywood and Heymann's night-guard bleaching, 1989. */
export const whiteningOk = (state) => lagged(state) >= 1989;
/** Angle's bands and wires from about 1900, but rare until bonded brackets in the 1970s. */
export const bracesCommon = (state) => lagged(state) >= 1972;
const bracesOk = (state) => lagged(state) >= 1915;

/* ------------------------------------------------------------------ */
/* Cost and who pays                                                   */
/* ------------------------------------------------------------------ */

/** Treatments, in today's US dollars before any cover (ctx.today prices them for the era and country). */
export const TREATMENT = {
  checkup: { label: '🪥 A check and a clean', cost: 150 },
  fill: { label: '🔩 Fill the bad teeth', cost: 400 },
  pull: { label: '🦷 Pull the bad ones', cost: 200 },
  plate: { label: '😬 A partial plate for the gaps', cost: 1500 },
  clearance: { label: '😁 Full clearance and dentures', cost: 2500 },
  implant: { label: '🔧 Implants for the gaps', cost: 8000 },
  braces: { label: '🦷 Braces', cost: 5500 },
  whiten: { label: '✨ Whitening', cost: 500 },
};
const COSMETIC = new Set(['implant', 'whiten']);

/** The share of the bill you pay yourself, and who pays the rest. Approximation: national rules simplified. */
export function dentalCover(state, kind) {
  const y = yearNow(state);
  const c = cc(state);
  const age = state.character.age;
  if (COSMETIC.has(kind) || (kind === 'braces' && age >= 18)) return { share: 1, who: 'You pay privately' };
  if (c === 'GB' && y >= 1948) {
    if (age < 18) return { share: 0, who: 'Free on the NHS for children' };
    if (y < 1951) return { share: 0, who: 'Free on the NHS' };
    if (['plate', 'clearance'].includes(kind)) return { share: 0.5, who: 'NHS, with the denture charge (since 1951)' };
    return { share: y >= 1952 ? 0.3 : 0, who: 'NHS, with the treatment charge (since 1952)' };
  }
  if (c === 'NZ' && y >= 1921 && age < 16) return { share: 0, who: 'The School Dental Service: a dental nurse in a clinic at school' };
  if (c === 'AU' && y >= 1974 && age < 16) return { share: 0, who: 'The school dental scheme' };
  if (c === 'CA' && y >= 2024 && (age >= 65 || age < 18) && !state.career?.job) return { share: 0.3, who: 'The Canadian Dental Care Plan' };
  if (['SE', 'NO', 'DK', 'FI'].includes(c) && y >= 1945 && age < 18) return { share: 0, who: 'Public dental care, free for children' };
  if (c === 'SE' && y >= 1974) return { share: 0.5, who: 'National dental insurance (tandvårdsförsäkring)' };
  if (c === 'JP' && y >= 1961) return { share: 0.3, who: 'National health insurance' };
  if (c === 'DE' && y >= 1900) return { share: kind === 'clearance' || kind === 'plate' ? 0.5 : 0.1, who: 'Your Krankenkasse' };
  if (c === 'US') {
    const plan = y >= 1966 ? coverageId(state) : 'none';
    if (y >= 1967 && age < 21 && plan === 'medicaid') return { share: 0, who: 'Medicaid (children\'s dental, EPSDT)' };
    if (plan === 'medicaid') return { share: 0.7, who: 'Medicaid (adult dental is optional; your state pays little)' };
    if (y >= 1970 && state.career?.job && !['plate', 'clearance'].includes(kind)) return { share: 0.4, who: 'Your employer\'s dental plan' };
    return { share: 1, who: age >= 65 && y >= 1966 ? 'You pay: Medicare doesn\'t cover teeth' : 'You pay the dentist yourself' };
  }
  if (c !== 'US' && statuteIn(state, 'nationalHealth', c)) return { share: 0.6, who: 'Partly covered by the health system' };
  return { share: 1, who: dentistHere(state) ? 'You pay the dentist yourself' : 'You pay the tooth-drawer' };
}
/** What you'd pay, in today's dollars. Before trained dentists the tooth-drawer charged pennies. */
export function treatmentCost(state, kind) {
  const base = TREATMENT[kind]?.cost ?? 0;
  const cheap = !dentistHere(state) && kind === 'pull' ? 0.15 : 1;
  const rareBraces = kind === 'braces' && !bracesCommon(state) ? 2 : 1;
  return Math.round(base * cheap * rareBraces * dentalCover(state, kind).share);
}

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

const fresh = () => ({ decay: 0, missing: 0, fillings: 0, dentures: null, implants: 0, brush: null, braces: null, white: null, looks: 0, lastVisit: null, seen: {} });
export const teethOf = (state) => state.teeth ?? fresh();
function ensure(state) { return (state.teeth ??= fresh()); }
export const ownTeeth = (t) => (t.dentures === 'full' ? 0 : 32 - t.missing);
export const decayLabel = (d) => (d >= 75 ? 'Rotten, aching' : d >= 50 ? 'Toothache' : d >= 25 ? 'Some cavities' : d >= 10 ? 'A little decay' : 'Sound');

/** Looks from the mouth: gaps cost, dentures restore most, straight and white teeth add. */
export function looksTarget(state) {
  const t = teethOf(state);
  let v = -Math.min(12, (t.dentures === 'full' ? 0 : t.missing) * 0.6);
  if (t.dentures === 'partial') v = Math.min(0, v + 5);
  if (t.dentures === 'full') v = -3; // false teeth: better than gaps, and everyone can tell
  if (t.braces?.done) v += 3;
  if (t.braces && !t.braces.done) v -= 2;
  if (t.white != null && state.character.age - t.white <= 3) v += 2;
  if (t.decay >= 60) v -= 2;
  return Math.round(v);
}
function settleLooks(ctx) {
  const t = ensure(ctx.state);
  const target = looksTarget(ctx.state);
  if (target !== t.looks) { ctx.stat('looks', target - t.looks); t.looks = target; }
}

/** One year of decay. Exported for tests. */
export function decayRate(state) {
  const l = state.health?.lifestyle;
  let r = 5 * sugarLevel(state);
  r *= brushesDaily(state) ? 0.65 : 1;
  if (fluoridePaste(state)) r *= 0.75;
  r *= 1 - (state.character.age < 18 ? 0.35 : 0.25) * waterFluoride(state);
  if (saltFluoride(state)) r *= 0.85;
  if (l?.diet === 'poor') r *= 1.3; else if (l?.diet === 'good') r *= 0.8;
  if (l?.smoking === 'current') r *= 1.15;
  return r;
}

function yearOfTeeth(ctx, rng) {
  const { state } = ctx;
  const t = ensure(state);
  const age = state.character.age;
  if (age < 6 || t.dentures === 'full') return;
  t.decay = clamp(Math.round(t.decay + decayRate(state) * (0.6 + rng.next() * 0.8)), 0, 100);
  // A tooth goes: rotted to the root, broken on a crust, or pulled at home with string.
  if (t.decay >= 75 && t.missing < 32) {
    const n = rng.chance(0.5) ? 2 : 1;
    t.missing = Math.min(32, t.missing + n);
    t.decay = clamp(t.decay - 25 * n, 0, 100);
    ctx.log(n > 1 ? vary(state, 'teeth.two', TWO_OUT) : vary(state, 'teeth.one', ONE_OUT), '🦷', 'warn');
  }
  // Gum disease after forty; much less with a daily brush and modern care.
  const gums = age >= 60 ? 0.2 : age >= 40 ? 0.12 : 0;
  if (gums && t.missing < 32 && rng.chance(gums * (brushesDaily(state) ? 0.5 : 1) * (lagged(state) >= 1970 ? 0.6 : 1))) t.missing += 1;
  // Toothache and abscesses.
  if (t.decay >= 50) {
    ctx.stat('happiness', -2); ctx.stat('stress', 2);
    if (rng.chance(0.35)) ctx.log(vary(state, 'teeth.ache', TOOTHACHE), '😖', 'warn');
  }
  if (t.decay >= 80 && rng.chance(0.3)) {
    const ab = available(state, 'antibiotics');
    ctx.stat('health', ab ? -2 : -6);
    ctx.log(ab ? 'An abscess under a tooth: a swollen face and a course of penicillin.' : 'An abscess under a tooth swelled your face shut. Before antibiotics a bad one can kill; this one burst.', '🤕', 'bad');
  }
  if (t.braces && !t.braces.done && age - t.braces.from >= 2) {
    t.braces.done = true;
    ctx.log('The braces came off. You couldn\'t stop running your tongue over your straight teeth.', '😁', 'good');
    ctx.stat('happiness', 4);
  }
  if (t.white != null && age - t.white === 4) t.white = null;
}

/* ------------------------------------------------------------------ */
/* News of the day, once each                                         */
/* ------------------------------------------------------------------ */

const NEWS = [
  { id: 'grandRapids', where: ['US'], year: 1945, text: 'Grand Rapids, Michigan, has become the first city to add fluoride to its water, to see whether its children\'s teeth decay less.' },
  { id: 'crest', where: ['US'], year: 1956, text: 'Crest, the first toothpaste with fluoride, is on sale everywhere. "Look, Mom — no cavities!"' },
  { id: 'nhsCharges', where: ['GB'], year: 1951, text: 'Charges for NHS dentures and spectacles: Aneurin Bevan has resigned from the government over them.' },
  { id: 'sweets', where: ['GB'], year: 1953, text: '5 February: sweets are off the ration. Children queued round the block at the sweetshop, and the dentists braced themselves.' },
  { id: 'ieFluoride', where: ['IE'], year: 1964, text: 'Dublin\'s water now carries fluoride, under the 1960 Act. The Supreme Court threw out the challenge that it violated the family\'s rights.' },
  { id: 'nlStop', where: ['NL'], year: 1973, text: 'The Hoge Raad has ruled that the water companies had no legal power to add fluoride. The Netherlands stops fluoridating.' },
  { id: 'ilStop', where: ['IL'], year: 2015, text: 'Israel has ended mandatory fluoridation of drinking water.' },
  { id: 'usBans', where: ['US'], year: 2025, text: 'Utah, then Florida, ban fluoride in public water: the first states to do so in eighty years of fluoridation.' },
  { id: 'euAmalgam', where: ['FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'IE', 'SE', 'DK', 'FI', 'AT', 'PL', 'PT', 'GR', 'CZ', 'HU', 'RO', 'BG', 'HR', 'SK', 'SI', 'LT', 'LV', 'EE', 'LU', 'MT', 'CY'], year: 2025, text: 'From 1 January the EU bans silver amalgam fillings: mercury, out of the mouth. New fillings are white composite.' },
];

function news(ctx) {
  const { state } = ctx;
  const t = ensure(state);
  const y = yearNow(state);
  if (state.character.age < 10) return;
  for (const n of NEWS) {
    if (t.seen[n.id] || !n.where.includes(cc(state)) || y !== n.year) continue;
    t.seen[n.id] = y;
    ctx.log(n.text, '🦷', 'info');
  }
}

/* ------------------------------------------------------------------ */
/* The 21st-birthday or wedding "full clearance"                       */
/* ------------------------------------------------------------------ */

/**
 * Approximation: how common the gift was isn't counted anywhere; it's offered to anyone in these
 * countries and years with poor teeth, and to most people before 1950, when it was common advice.
 */
export const CLEARANCE_LANDS = ['GB', 'IE', 'AU', 'NZ'];
export function clearanceGiftDue(state) {
  const t = teethOf(state);
  const y = yearNow(state);
  const age = state.character.age;
  if (!CLEARANCE_LANDS.includes(cc(state)) || y < 1900 || y > 1965 || t.dentures === 'full' || t.seen.gift) return null;
  const married = (state.people?.list ?? []).some((p) => p.alive !== false && p.relation === 'spouse');
  const occasion = age === 21 ? 'birthday' : married && age >= 18 && age <= 30 ? 'wedding' : null;
  if (!occasion) return null;
  return t.decay >= 25 || t.missing >= 3 || y < 1950 ? occasion : null;
}

/* ------------------------------------------------------------------ */
/* Treatments                                                          */
/* ------------------------------------------------------------------ */

/** What the dentist (or the tooth-drawer) could do for you today. */
export function chairOptions(state) {
  const t = teethOf(state);
  const age = state.character.age;
  const out = [];
  if (t.dentures === 'full') {
    out.push('checkup');
    return out;
  }
  if (dentistHere(state)) out.push('checkup');
  if (t.decay >= 15 && amalgamOk(state) && t.missing < 32) out.push('fill');
  if (t.decay >= 15 && t.missing < 32) out.push('pull');
  if (denturesOk(state) && t.missing >= 3 && !t.dentures) out.push('plate');
  if (denturesOk(state) && age >= 16 && (t.missing >= 6 || t.decay >= 40 || CLEARANCE_LANDS.includes(cc(state)))) out.push('clearance');
  if (implantsOk(state) && t.missing >= 1 && age >= 18) out.push('implant');
  if (bracesOk(state) && age >= 10 && age <= 17 && !t.braces && dentistHere(state)) out.push('braces');
  if (whiteningOk(state) && age >= 16) out.push('whiten');
  return out;
}

function painOf(ctx, kind) {
  const a = anaesthetic(ctx.state);
  // Gas and ether worked for a pull, not for drilling.
  const p = a.id === 'gas' && kind !== 'pull' && kind !== 'clearance' ? 7 : a.pain;
  ctx.stat('stress', p);
  if (p >= 6) ctx.stat('happiness', -2);
  return a;
}

/** Do the work. Exported for tests. */
export function treat(ctx, kind) {
  const { state } = ctx;
  const t = ensure(state);
  const age = state.character.age;
  const a = kind === 'whiten' || kind === 'checkup' || kind === 'braces' ? null : painOf(ctx, kind);
  switch (kind) {
    case 'checkup':
      t.decay = clamp(t.decay - 10, 0, 100);
      if (t.dentures === 'full') return ctx.log('The dentist checked how your dentures fit and sent you on your way.', '😁', 'info');
      return ctx.log(`A scale and polish${dentistHere(state) && lagged(state) >= 1950 ? ' and an X-ray' : ''}. "Keep brushing."`, '🪥', 'good');
    case 'fill': {
      const n = Math.max(1, Math.round(t.decay / 15));
      t.fillings += n; t.decay = 5;
      const what = yearNow(state) >= 2025 && NEWS.find((x) => x.id === 'euAmalgam').where.includes(cc(state)) ? 'white composite' : lagged(state) >= 1990 ? 'amalgam or white composite' : 'silver amalgam';
      return ctx.log(`${n} filling${n > 1 ? 's' : ''} in ${what}, with ${a.name} and ${drill(state)}.`, '🔩', 'good');
    }
    case 'pull': {
      const n = Math.max(1, Math.round(t.decay / 25));
      t.missing = Math.min(32, t.missing + n); t.decay = 0;
      return ctx.log(dentistHere(state) ? `${n} teeth out, with ${a.name}. The gaps healed in a fortnight.` : `The ${yearNow(state) < 1850 ? 'blacksmith' : 'tooth-drawer'} pulled ${n} with his pliers, with ${a.name}.`, '🦷', a.pain >= 6 ? 'warn' : 'info');
    }
    case 'plate':
      t.dentures = 'partial';
      ctx.stat('happiness', 3);
      return ctx.log(`A ${lagged(state) >= 1950 ? 'pink acrylic' : 'vulcanite'} plate with false teeth fills the gaps. You can smile in photographs again.`, '😬', 'good');
    case 'clearance':
      t.dentures = 'full'; t.missing = 32; t.decay = 0; t.implants = 0;
      ctx.stat('happiness', 2); ctx.stat('health', 1);
      return ctx.log(`Every tooth out at one sitting, with ${a.name}. A few weeks of soup, and then a set of ${lagged(state) >= 1950 ? 'acrylic' : 'vulcanite'} dentures. No more toothache, ever.`, '😁', 'info');
    case 'implant': {
      const n = Math.min(t.missing, 2);
      t.missing -= n; t.implants += n;
      ctx.stat('happiness', 4);
      return ctx.log(`${n} titanium implant${n > 1 ? 's' : ''} screwed into the jaw, crowns on top. Months of healing, then teeth that feel like your own.`, '🔧', 'good');
    }
    case 'braces':
      t.braces = { from: age, done: false };
      return ctx.log(bracesCommon(state) ? 'Braces: brackets and wires for two years, and a retainer at night after.' : 'Braces: gold and steel bands round every tooth, a rare and costly thing. The other children stared.', '🦷', 'info');
    case 'whiten':
      t.white = age;
      ctx.stat('happiness', 2);
      return ctx.log('Bleaching trays every night for two weeks: teeth whiter than they have ever been.', '✨', 'good');
    default:
  }
  return undefined;
}

/** Pay for a treatment. False if you can't. */
function pay(ctx, kind) {
  const cost = ctx.today(treatmentCost(ctx.state, kind));
  if (cost <= 0) return true;
  return ctx.spend(cost, kind === 'checkup' ? 'Dentist' : `Dentist: ${TREATMENT[kind].label.replace(/^\S+\s/, '').toLowerCase()}`, { credit: true });
}

export const TeethModule = {
  id: 'teeth',
  order: 52.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.health) return;
    const rng = sideRng(state);
    ensure(state);
    yearOfTeeth(ctx, rng);
    news(ctx);
    const gift = clearanceGiftDue(state);
    if (gift && !pending(state, 'teeth.gift')) {
      state.teeth.seen.gift = yearNow(state);
      ctx.prompt({
        type: 'teeth.gift', icon: '🎁', title: gift === 'birthday' ? 'A Present for Your 21st' : 'Before the Wedding',
        text: gift === 'birthday'
          ? 'Your parents\' present for your twenty-first: every tooth out and a full set of dentures. "It saves you the dentist\'s bills and the toothache for the rest of your life," your mother says. Half your friends have had it done.'
          : 'Your family offers to pay for a full clearance before the wedding: all your teeth out and a set of dentures, so your new household never has a dentist\'s bill. It is what people do.',
        options: [
          { id: 'yes', label: '😁 Have them all out', hint: 'Dentures for life; no more toothache' },
          { id: 'no', label: '🦷 Keep your own teeth' },
        ],
        data: { occasion: gift },
      });
    }
    settleLooks(ctx);
  },

  actions: {
    /** Once a year: go to the dentist and choose what to have done. */
    visit(ctx) {
      const { state } = ctx;
      if (!state.health || state.character.age < 4) return ctx.toast('Too young for the dentist.', 'warn');
      if (isIncarcerated?.(state)) return ctx.toast('The prison dentist only pulls teeth, and only when you beg.', 'warn');
      if (yearlyCount(state, 'teeth.visit')) return ctx.toast('You\'ve been this year.', 'info');
      const opts = chairOptions(state);
      if (!opts.length) return ctx.toast('Your teeth are sound; there\'s nothing to be done.', 'info');
      bumpYearly(state, 'teeth.visit');
      const t = ensure(state);
      t.lastVisit = state.character.age;
      const who = dentistHere(state) ? 'the dentist' : yearNow(state) < 1850 ? 'the blacksmith, who also draws teeth' : 'the travelling tooth-drawer';
      ctx.prompt({
        type: 'teeth.chair', icon: '🦷', title: 'In the Chair',
        text: `You went to ${who}. ${t.dentures === 'full' ? 'Your dentures are fine.' : `Your teeth: ${decayLabel(t.decay).toLowerCase()}, ${ownTeeth(t)} of 32 left.`}${dentistHere(state) || t.decay >= 15 ? ` For pain there is ${anaesthetic(state).name}.` : ''}`,
        options: [
          ...opts.map((k) => {
            const c = treatmentCost(state, k);
            return { id: k, label: TREATMENT[k].label, hint: `${c ? eraSum(c, state) : 'Free'} · ${dentalCover(state, k).who}` };
          }),
          { id: 'leave', label: '🚪 Nothing today' },
        ],
        data: {},
      });
    },
    /** Arg 'daily' | 'rarely': your brushing habit. */
    brush(ctx, level) {
      if (!['daily', 'rarely'].includes(level)) return;
      ensure(ctx.state).brush = level;
      ctx.toast(level === 'daily' ? `You brush every day, with ${brushKit(ctx.state)}.` : 'You don\'t bother brushing much.', 'info');
    },
  },

  resolvers: {
    chair(ctx, _data, optionId) {
      if (optionId === 'leave' || !TREATMENT[optionId]) return ctx.log('You left without having anything done.', '🚪', 'info');
      if (!chairOptions(ctx.state).includes(optionId)) return undefined;
      if (!pay(ctx, optionId)) return ctx.log('You couldn\'t afford it, and went home with the ache.', '💸', 'warn');
      treat(ctx, optionId);
      settleLooks(ctx);
      return undefined;
    },
    gift(ctx, data, optionId) {
      if (optionId !== 'yes') {
        ctx.log('You kept your own teeth. Your mother thinks you\'ll regret it.', '🦷', 'info');
        return;
      }
      treat(ctx, 'clearance');
      ctx.log(data?.occasion === 'wedding' ? 'You walked down the aisle with a brand-new smile.' : 'The dentures were your twenty-first present. Everyone said how nice you looked.', '🎁', 'info');
      settleLooks(ctx);
    },
  },
};
