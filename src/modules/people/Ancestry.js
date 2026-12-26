/**
 * Ancestry: who your people are, by descent (world/Standing.js turns it into the legal category of
 * the day). Drawn at birth from where you're born, weighted by who lived there and matched to your
 * skin tone, or chosen on the new-life form. Kept light (no game systems imported) so that any
 * module can ask it.
 *
 * Groups: white, black, native (the colonised majority, or the indios of Spanish America),
 * indigenous (the first peoples of the settler states), mixed, indian (the South Asian diaspora),
 * chinese, japanese, levantine (the Lebanese and Syrians of West Africa and the Caribbean).
 * Jewish descent comes from the faith you were raised in.
 */
import { Random } from '../../core/Random.js';
import { skinToneOf, personTone, toneRegion } from './SkinTone.js';
import { TRADITIONS } from '../community/Religions.js';
import { stateIdOf } from '../life/Regions.js';


export const GROUPS = ['white', 'black', 'native', 'indigenous', 'mixed', 'indian', 'chinese', 'japanese', 'levantine'];
/** Tone weights (1–5) by group; native and indigenous take the place's own. */
const GROUP_TONE = {
  white: [55, 33, 9, 2, 1], black: [0, 2, 13, 40, 45], mixed: [2, 14, 44, 32, 8], indian: [1, 8, 44, 40, 7],
  chinese: [30, 55, 14, 1, 0], japanese: [30, 55, 14, 1, 0], levantine: [8, 38, 42, 11, 1],
};
export const AFRICA = [0, 1, 6, 35, 58];
const AMERIND = [2, 15, 50, 28, 5];
export const NATIVE_TONE = {
  ZA: AFRICA, NA: AFRICA, ZW: AFRICA, ZM: AFRICA, KE: AFRICA, UG: AFRICA, TZ: AFRICA, AO: AFRICA, MZ: AFRICA, CD: AFRICA,
  DZ: [6, 30, 44, 17, 3], TN: [6, 30, 44, 17, 3], MA: [6, 30, 44, 17, 3], IN: [1, 8, 44, 40, 7], PK: [1, 8, 44, 40, 7], BD: [1, 8, 44, 40, 7], LK: [1, 8, 44, 40, 7],
  MM: [4, 32, 50, 13, 1], ID: [4, 32, 50, 13, 1], MY: [4, 32, 50, 13, 1], SG: [4, 32, 50, 13, 1], FJ: [1, 6, 30, 45, 18],
};
const INDIGENOUS_TONE = { AU: [0, 1, 10, 40, 49], NZ: [2, 15, 45, 30, 8], US: AMERIND, CA: AMERIND };
export const LATAM = { MX: [15, 40, 40, 5], PE: [12, 28, 56, 4], GT: [5, 40, 55, 0], BO: [10, 30, 60, 0], EC: [10, 35, 52, 3], CO: [20, 50, 10, 20], VE: [20, 55, 5, 20], AR: [70, 20, 8, 2], CL: [30, 60, 10, 0], UY: [85, 10, 0, 5], PY: [5, 85, 10, 0], CU: [55, 20, 0, 25], DO: [15, 65, 0, 20], HN: [10, 70, 20, 0], SV: [10, 75, 15, 0], NI: [15, 65, 15, 5], CR: [70, 25, 5, 0], PA: [15, 55, 10, 20] };
/** Who lived where, in shares (rough, over the period the game covers). */
export const POP = {
  ZA: { white: 20, mixed: 9, indian: 3, native: 68 }, NA: { white: 7, mixed: 5, native: 88 }, ZW: { white: 5, mixed: 0.5, indian: 0.3, native: 94 },
  ZM: { white: 2.5, indian: 0.5, native: 97 }, KE: { white: 0.7, indian: 2.5, native: 96.8 }, UG: { white: 0.1, indian: 1.2, native: 98.7 }, TZ: { white: 0.2, indian: 1, native: 98.8 },
  DZ: { white: 11, native: 89 }, TN: { white: 6, native: 94 }, MA: { white: 5, native: 95 }, AO: { white: 3, mixed: 1, native: 96 }, MZ: { white: 2, mixed: 0.5, indian: 0.3, native: 97.2 },
  CD: { white: 0.5, native: 99.5 }, IN: { white: 0.05, mixed: 0.08, native: 99.87 }, PK: { white: 0.03, mixed: 0.05, native: 99.92 }, BD: { white: 0.02, mixed: 0.03, native: 99.95 },
  LK: { white: 0.05, mixed: 0.5, native: 99.45 }, MM: { white: 0.1, indian: 7, chinese: 1, native: 91.9 }, ID: { white: 0.3, mixed: 0.2, chinese: 2, native: 97.5 },
  MY: { white: 1, chinese: 38, indian: 10, native: 51 }, SG: { white: 2, chinese: 75, indian: 9, native: 14 }, FJ: { white: 2, indian: 40, native: 58 },
  JM: { white: 2, mixed: 15, black: 79, indian: 2, chinese: 1 }, TT: { white: 2, mixed: 16, black: 44, indian: 36, chinese: 1 }, GY: { white: 2, mixed: 12, black: 35, indian: 45, indigenous: 6 },
  BB: { white: 5, mixed: 5, black: 90 }, BS: { white: 12, mixed: 5, black: 83 }, HT: { mixed: 5, black: 95 }, BR: { white: 45, mixed: 40, black: 14, native: 1 },
  US: { white: 86, black: 11, indigenous: 0.4, chinese: 0.2, japanese: 0.2 }, CA: { white: 96, indigenous: 2.5, chinese: 0.5, japanese: 0.2, black: 0.5 },
  AU: { white: 97, indigenous: 2.5, chinese: 0.5 }, NZ: { white: 90, indigenous: 9.5, chinese: 0.3 },
};
for (const [cc, [w, m, n, b]] of Object.entries(LATAM)) POP[cc] = { white: w, mixed: m, native: n, black: b };
// The Lebanese and Syrian traders of West Africa (a few in every town from the 1890s).
for (const [cc, share] of Object.entries({ SN: 0.5, CI: 0.4, SL: 0.4, GN: 0.2, GH: 0.1, NG: 0.05, LR: 0.2 })) POP[cc] = { white: 0.3, levantine: share, native: 100 - share - 0.3 };
export const WEST_COAST = ['CA', 'OR', 'WA'];
const toneOf = (group, cc) => (group === 'native' ? NATIVE_TONE[cc] ?? (LATAM[cc] || cc === 'BR' ? AMERIND : null) : group === 'indigenous' ? INDIGENOUS_TONE[cc] ?? AMERIND : GROUP_TONE[group]) ?? [10, 30, 40, 15, 5];

const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
export const birthCountry = (state) => state.migration?.birthCountry ?? state.character.countryId ?? 'US';
/** Where no table says otherwise: the region's own people, and a few Europeans in the colonised world. */
const REGION_POP = {
  africa: { white: 0.5, native: 99.5 }, horn: { white: 0.2, native: 99.8 }, mena: { white: 1, native: 99 }, south_asia: { white: 0.05, native: 99.95 },
  se_asia: { white: 0.2, chinese: 2, native: 97.8 }, east_asia: { white: 0.1, native: 99.9 }, central_asia: { white: 5, native: 95 }, pacific: { white: 2, native: 98 },
  caribbean: { white: 3, mixed: 15, black: 82 }, latam: { white: 20, mixed: 45, native: 30, black: 5 },
};
/** Shares of each group born here (a West Coast birth is likelier to be Asian American). */
function sharesFor(cc, state) {
  const p = POP[cc] ?? REGION_POP[toneRegion(cc)];
  if (!p) return null;
  if (cc === 'US' && state && WEST_COAST.includes(stateIdOf(state))) return { ...p, chinese: 1.2, japanese: 1.2 };
  return p;
}
/** The group a person of this tone, born here, is likeliest to belong to (steady for the same key). */
export function deriveGroup(cc, tone, key, state = null) {
  const p = sharesFor(cc, state);
  if (!p) return tone >= 4 ? 'black' : 'white';
  // America's colour line: Jim Crow, redlining and the rest already read a dark tone as Black.
  if (cc === 'US' && tone >= 4) return 'black';
  const groups = Object.keys(p);
  const w = groups.map((g) => p[g] * (toneOf(g, cc)[tone - 1] ?? 0));
  if (!w.some((x) => x > 0)) return groups.sort((a, b) => p[b] - p[a])[0];
  const rng = new Random(hash(`${cc}:${key}:anc`));
  return rng.weighted(groups, (g) => w[groups.indexOf(g)]) ?? groups[0];
}
/** A tone for someone of this group born here. */
export function toneForGroup(group, cc, key) {
  const w = toneOf(group, cc);
  return new Random(hash(`${cc}:${key}:tone`)).weighted([1, 2, 3, 4, 5], (t) => w[t - 1]) ?? 3;
}
export const keyOf = (state) => `${state.character.firstName}${state.character.lastName}${state.character.birthYear}`;
/** Your ancestry. */
export function ancestryOf(state) {
  const a = state.character.ancestry;
  if (GROUPS.includes(a)) return a;
  return deriveGroup(birthCountry(state), skinToneOf(state), keyOf(state), state);
}
const BLOOD = ['mother', 'father', 'parent', 'sibling', 'grandparent', 'grandchild', 'aunt', 'uncle', 'cousin', 'niece', 'nephew'];
/** Someone else's ancestry: blood kin share yours; anyone else is drawn from where you live, by their tone. */
export function personAncestry(state, p) {
  if (!p) return ancestryOf(state);
  if (GROUPS.includes(p.ancestry)) return p.ancestry;
  if (BLOOD.includes(p.relation)) return ancestryOf(state);
  const tone = personTone(state, p);
  if (p.relation === 'child') {
    // Your child: of you and their other parent, as the law of the place counted it.
    const other = p.otherParentId ? (state.people?.list ?? []).find((x) => x.id === p.otherParentId) : null;
    return other ? childGroup(ancestryOf(state), personAncestry(state, other), state.character.countryId ?? 'US') : ancestryOf(state);
  }
  if (p.relation === 'stepchild' && tone === skinToneOf(state)) return ancestryOf(state);
  return deriveGroup(p.countryId ?? state.character.countryId ?? 'US', tone, p.id ?? p.firstName, null);
}
const ONE_DROP = ['US'];
/**
 * A child's group from their parents', as the place counted it: America's "one drop" (a child with
 * any Black parent was Black); elsewhere a child of two groups was of mixed descent: Coloured in
 * South Africa, Indo in the Indies, Anglo-Indian in India, mestizo, mulato or zambo in Spanish America.
 */
export function childGroup(a, b, cc) {
  if (a === b) return a;
  if (ONE_DROP.includes(cc)) {
    if (a === 'black' || b === 'black') return 'black';
    if (a === 'white') return b;
    if (b === 'white') return a;
  }
  return 'mixed';
}
/** Raised Jewish (the faith you were born into, practised or not). */
export const jewish = (state) => TRADITIONS[state.community?.upbringing ?? state.community?.faith?.traditionId]?.group === 'Jewish';
export const personJewish = (p) => Boolean(p?.jewish) || TRADITIONS[p?.traditionId ?? p?.faith]?.group === 'Jewish';


const cc = (state) => state.character.countryId ?? 'US';
/**
 * The group you count as here: your own where the place knows it; a European is "white" in a
 * colony, an Indian in Kenya is "Asian", an African in South Africa is "Native".
 */
export function groupHere(state) {
  const a = ancestryOf(state);
  const here = cc(state);
  const from = birthCountry(state);
  const p = POP[here] ?? REGION_POP[toneRegion(here)];
  if (!p || (from === here && p[a] != null)) return a;
  // Someone from elsewhere: what they count as here depends on where they came from.
  const region = toneRegion(from);
  const african = ['africa', 'horn', 'caribbean'].includes(region) || a === 'black';
  let g = a;
  if (a === 'native') g = region === 'south_asia' ? 'indian' : region === 'east_asia' ? (from === 'JP' ? 'japanese' : 'chinese') : african ? 'black' : region === 'latam' ? 'mixed' : region === 'mena' ? 'white' : 'native';
  if (p[g] != null) return g;
  if (g === 'black') return p.native != null && NATIVE_TONE[here] === AFRICA ? 'native' : p.black != null ? 'black' : p.mixed != null ? 'mixed' : 'native';
  if (g === 'japanese' && p.chinese != null) return 'chinese';
  return g;
}


/** Of African descent, as the colour line of the day saw it: Black, or of mixed descent and dark. */
export function africanDescent(state) {
  const a = ancestryOf(state);
  if (a === 'black') return true;
  if (a === 'mixed') return skinToneOf(state) >= 4;
  if (a === 'native') return ['africa', 'horn', 'caribbean'].includes(toneRegion(birthCountry(state)));
  return false;
}

/* ---- Caste (India and Nepal, for those raised Hindu) and confession (Northern Ireland) ---- */
const raisedIn = (state) => state.community?.upbringing ?? state.community?.faith?.traditionId ?? null;
/**
 * Your caste, where it was the law's and the village's business: dalit (the "untouchables", the
 * Scheduled Castes of 1950), adivasi (the Scheduled Tribes), backward (the Other Backward Classes),
 * or upper (the "twice-born"). Steady for the same life; null outside South Asia's Hindus.
 */
export function casteOf(state) {
  if (state.character.caste) return state.character.caste;
  const from = birthCountry(state);
  if (!['IN', 'NP'].includes(from) || ancestryOf(state) !== 'native') return null;
  if (raisedIn(state) && raisedIn(state) !== 'hindu') return null;
  const rng = new Random(hash(`${from}:${keyOf(state)}:caste`));
  return rng.weighted(['dalit', 'adivasi', 'backward', 'upper'], (c) => ({ dalit: 16, adivasi: 8, backward: 46, upper: 30 })[c]);
}
/** Catholic or Protestant, by upbringing (Northern Ireland's line). */
export const confessionOf = (state) => { const t = raisedIn(state); return t === 'catholic' ? 'catholic' : TRADITIONS[t]?.group === 'Christian' ? 'protestant' : null; };

/* ---- Nationality inside an empire: the Ottoman millets and the Soviet passport's "fifth line" ---- */
/** Shares of each minority people by birthplace (the rest are the majority, null). */
const PEOPLES = {
  TR: { armenian: 8, greek: 7, assyrian: 1 },
  RU: { german: 1, chechen: 0.4, korean: 0.1, kalmyk: 0.1 },
  UA: { crimeanTatar: 0.6, german: 0.8 },
  KZ: { german: 3, korean: 0.6 },
  GE: { meskhetian: 1.5 },
  // The Roma (and the Sinti of the German lands): Europe's largest minority.
  RO: { roma: 2.5 }, HU: { roma: 3 }, SK: { roma: 4 }, CZ: { roma: 1.5 }, BG: { roma: 4.5 }, RS: { roma: 2 }, MK: { roma: 2.7 },
  // The Burakumin, descendants of Tokugawa Japan's outcast status (approximation: 1-3 million, ~1.5%).
  JP: { buraku: 1.5 },
  ES: { roma: 1.5 }, GR: { roma: 1 }, HR: { roma: 0.4 }, FR: { roma: 0.4 }, IT: { roma: 0.2 }, DE: { roma: 0.1 }, AT: { roma: 0.1 }, PL: { roma: 0.1 },
};
const PEOPLE_FAITH = { armenian: 'orthodoxChristian', greek: 'orthodoxChristian', assyrian: 'orthodoxChristian', chechen: 'sunni', crimeanTatar: 'sunni', meskhetian: 'sunni', german: 'lutheran' };
/**
 * Your people inside the empire you were born in: Armenian, Greek or Assyrian in Ottoman Anatolia;
 * Volga German, Chechen, Crimean Tatar, Korean, Kalmyk or Meskhetian Turk in the Russian and Soviet
 * lands. Steady for the same life; null for the majority. (Jewish descent: jewish().)
 */
export function nationalityOf(state) {
  if (state.character.nationality !== undefined) return state.character.nationality;
  const from = birthCountry(state);
  const p = PEOPLES[from];
  if (!p) return null;
  const faith = raisedIn(state);
  const rng = new Random(hash(`${from}:${keyOf(state)}:people`));
  // After 1915–23 few Armenians, Greeks or Assyrians were left in Anatolia.
  const scale = from === 'TR' && (state.character.birthYear ?? 0) > 1922 ? 0.08 : 1;
  const roll = rng.float(0, 100) / scale;
  let acc = 0;
  for (const [id, share] of Object.entries(p)) {
    // A Christian-raised child of Anatolia is likelier Armenian or Greek; a Muslim one, not.
    const w = faith && PEOPLE_FAITH[id] ? (TRADITIONS[faith]?.group === TRADITIONS[PEOPLE_FAITH[id]]?.group ? share * 6 : share * 0.1) : share;
    acc += w;
    if (roll < acc) return id;
  }
  return null;
}
export const PEOPLE_NAMES = { armenian: 'Armenian', greek: 'Greek (Rum)', assyrian: 'Assyrian', german: 'Soviet German', chechen: 'Chechen', korean: 'Koryo-saram (Soviet Korean)', kalmyk: 'Kalmyk', crimeanTatar: 'Crimean Tatar', meskhetian: 'Meskhetian Turk', roma: 'Roma', buraku: 'Burakumin' };
