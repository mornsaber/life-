/**
 * Your place in society: where the law and custom of the day put you by descent.
 *
 * Ancestry   every life has one: drawn at birth from where you're born, weighted by who lived
 *            there and matched to your skin tone (or chosen on the new-life form). Groups:
 *            white, black, native (the colonised majority, or the indios of Spanish America),
 *            indigenous (the first peoples of the settler states), mixed, indian (the South Asian
 *            diaspora), chinese, japanese. Jewish descent comes from the faith you were raised in.
 *
 * Standing   the legal category that ancestry put you in, here and now:
 *   South Africa   segregation, then apartheid's Population Registration Act (1950): White,
 *                  Coloured, Indian, "Native" (Bantu, Black); pass laws, the Group Areas Act,
 *                  Bantu Education, job reservation, the homelands; the vote in 1994.
 *   Settler rule   Kenya, the Rhodesias, South West Africa: the kipande and situpa passes, the
 *                  White Highlands and Land Apportionment Act, the "African scale" of pay.
 *   France         the code de l'indigénat (Algeria 1881, the empire 1887 to 1946): sujets, not
 *                  citizens; punished by the administrator without trial; the prestation (unpaid
 *                  road labour); citizenship by naturalisation, rarely granted. Algeria's Jews
 *                  were made citizens by the Crémieux decree (1870), stripped of it 1940–43.
 *   Portugal       the indigenato (1926–61): indígena or assimilado; chibalo, forced labour.
 *   Belgium        the Congo's colour bar; the évolués' carte du mérite civique (1948) and
 *                  immatriculation (1952); the chicotte until 1959.
 *   Netherlands    the Indies' three classes: Europeans, Foreign Orientals, Natives (Inlanders);
 *                  equalisation (gelijkstelling) with Europeans by petition.
 *   British India  Europeans, Anglo-Indians and Indians: the clubs, the first-class carriages,
 *                  the Ilbert Bill (1883), the slow Indianisation of the services.
 *   Spanish America  the sistema de castas before independence: peninsulares, criollos,
 *                  castas, indios (who paid tribute, long after independence in the Andes).
 *   Settler states  Australia's Aboriginal protection acts (wages held by the Protector,
 *                  children taken: the Stolen Generations; the federal vote 1962, the 1967
 *                  referendum); Canada's Indian Act (residential schools, the vote 1960);
 *                  American Indians (boarding schools, citizenship 1924); Māori Native Schools.
 *   Asian America  Chinese exclusion (1882–1943); Japanese American internment (1942–45) and
 *                  redress (1988); Japanese Canadians (1942–49).
 *   Jews           the Pale of Settlement (to 1917): pogroms, quotas, emigration to America;
 *                  the Soviet "fifth line" and the refuseniks. (Nazi persecution: community/FaithOfTheDay.js.)
 *   Endings        the pieds-noirs (1962), the retornados (1975), the Ugandan Asians (1972).
 *
 * Effects go through the game's own hooks: work barred (addEraWorkRule), pay on a lower scale,
 * promotion ceilings and the top posts kept for the ruler's men, the vote (legal/Rights.js), who
 * you may marry (Rights.js), and the scenes of a life. Its own random stream.
 *
 * state.character.ancestry = group id; state.standing = { seen: {}, naturalised, interned, ... }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonialHere, colonyStage, PRESENT, RULER_NAME, addEraWorkRule } from './Eras.js';
import { skinToneOf, personTone, toneRegion } from '../people/SkinTone.js';
import { TRADITIONS } from '../community/Religions.js';
import { stateIdOf } from '../life/Regions.js';
import { COUNTRIES } from './Countries.js';
import { wageScale } from '../economy/EraEconomy.js';
import { arrive } from './Migration.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { PROMO_FACTORS, addLevelGate } from '../career/CareerEngine.js';
import { PAY_RATES } from '../career/EraPay.js';

/* ------------------------------------------------------------------ ancestry */

export const GROUPS = ['white', 'black', 'native', 'indigenous', 'mixed', 'indian', 'chinese', 'japanese'];
/** Tone weights (1–5) by group; native and indigenous take the place's own. */
const GROUP_TONE = {
  white: [55, 33, 9, 2, 1], black: [0, 2, 13, 40, 45], mixed: [2, 14, 44, 32, 8], indian: [1, 8, 44, 40, 7],
  chinese: [30, 55, 14, 1, 0], japanese: [30, 55, 14, 1, 0],
};
const AFRICA = [0, 1, 6, 35, 58];
const AMERIND = [2, 15, 50, 28, 5];
const NATIVE_TONE = {
  ZA: AFRICA, NA: AFRICA, ZW: AFRICA, ZM: AFRICA, KE: AFRICA, UG: AFRICA, TZ: AFRICA, AO: AFRICA, MZ: AFRICA, CD: AFRICA,
  DZ: [6, 30, 44, 17, 3], TN: [6, 30, 44, 17, 3], MA: [6, 30, 44, 17, 3], IN: [1, 8, 44, 40, 7], PK: [1, 8, 44, 40, 7], BD: [1, 8, 44, 40, 7], LK: [1, 8, 44, 40, 7],
  MM: [4, 32, 50, 13, 1], ID: [4, 32, 50, 13, 1], MY: [4, 32, 50, 13, 1], SG: [4, 32, 50, 13, 1], FJ: [1, 6, 30, 45, 18],
};
const INDIGENOUS_TONE = { AU: [0, 1, 10, 40, 49], NZ: [2, 15, 45, 30, 8], US: AMERIND, CA: AMERIND };
const LATAM = { MX: [15, 40, 40, 5], PE: [12, 28, 56, 4], GT: [5, 40, 55, 0], BO: [10, 30, 60, 0], EC: [10, 35, 52, 3], CO: [20, 50, 10, 20], VE: [20, 55, 5, 20], AR: [70, 20, 8, 2], CL: [30, 60, 10, 0], UY: [85, 10, 0, 5], PY: [5, 85, 10, 0], CU: [55, 20, 0, 25], DO: [15, 65, 0, 20], HN: [10, 70, 20, 0], SV: [10, 75, 15, 0], NI: [15, 65, 15, 5], CR: [70, 25, 5, 0], PA: [15, 55, 10, 20] };
/** Who lived where, in shares (rough, over the period the game covers). */
const POP = {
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
const WEST_COAST = ['CA', 'OR', 'WA'];
const toneOf = (group, cc) => (group === 'native' ? NATIVE_TONE[cc] ?? (LATAM[cc] || cc === 'BR' ? AMERIND : null) : group === 'indigenous' ? INDIGENOUS_TONE[cc] ?? AMERIND : GROUP_TONE[group]) ?? [10, 30, 40, 15, 5];

const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const birthCountry = (state) => state.migration?.birthCountry ?? state.character.countryId ?? 'US';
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
const keyOf = (state) => `${state.character.firstName}${state.character.lastName}${state.character.birthYear}`;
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
  if ((p.relation === 'child' || p.relation === 'stepchild') && tone === skinToneOf(state)) return ancestryOf(state);
  return deriveGroup(p.countryId ?? state.character.countryId ?? 'US', tone, p.id ?? p.firstName, null);
}
/** Raised Jewish (the faith you were born into, practised or not). */
export const jewish = (state) => TRADITIONS[state.community?.upbringing ?? state.community?.faith?.traditionId]?.group === 'Jewish';
const personJewish = (p) => Boolean(p?.jewish) || TRADITIONS[p?.traditionId ?? p?.faith]?.group === 'Jewish';

/* ------------------------------------------------------------------ the place */

const cc = (state) => state.character.countryId ?? 'US';
const historic = (state) => Boolean(state.era) && yearNow(state) < PRESENT;
const ruledBy = (state) => colonialHere(state)?.ruler ?? null;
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

const SA_LABEL = (y) => ({ white: 'White', mixed: 'Coloured', indian: 'Indian', chinese: 'Coloured (Chinese)', japanese: y >= 1961 ? 'an "honorary white" (Japanese)' : 'Coloured (Japanese)', native: y >= 1978 ? 'Black' : y >= 1951 ? 'Bantu' : 'Native', black: 'Native', indigenous: 'Native' });
const SETTLER = { KE: [1902, 1963], ZW: [1923, 1980], ZM: [1924, 1964], NA: [1920, 1990] };
const FRENCH_INDIGENAT = (c) => (c === 'DZ' ? [1881, 1944] : [1887, 1946]);
const TRIBUTE_UNTIL = { PE: 1854, BO: 1882, EC: 1857, GT: 1871, MX: 1821, CO: 1832 };
const PALE = ['UA', 'BY', 'LT', 'MD', 'PL', 'LV'];
const RUSSIAN = (state) => { const c = cc(state); return c === 'RU' || ((PALE.includes(c)) && colonyStage(state, c)?.ruler === 'RU'); };
const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];

/**
 * Your standing, or null where the law doesn't single you out:
 * { system, label, text, rows: [{ icon, text, bad }], work, pay, ceiling: [grade, factor], top, vote }
 */
export function standingOf(state) {
  if (!historic(state)) return null;
  const y = yearNow(state);
  const c = cc(state);
  const g = groupHere(state);
  const st = state.standing ?? {};
  const col = colonialHere(state);
  const ruler = col?.ruler ?? colonyStage(state, c)?.ruler;
  const rName = RULER_NAME[ruler] ?? COUNTRIES[ruler]?.name ?? ruler;
  // South Africa (and South West Africa under it).
  if ((c === 'ZA' && y >= 1910 && y < 1994) || (c === 'NA' && ruler === 'ZA' && y >= 1920)) {
    const apartheid = y >= 1948;
    const label = SA_LABEL(y)[g] ?? 'Coloured';
    if (g === 'white') return { system: apartheid ? 'apartheid' : 'segregation', label, text: apartheid ? 'Classified White under the Population Registration Act: the vote, the good jobs, the suburbs and the beaches are yours by law.' : 'White: the vote, the land and the skilled trades are kept for you.', rows: [] };
    const native = g === 'native';
    const rows = [
      native && y >= 1923 && y < 1986 ? { icon: '🪪', text: 'You must carry a pass ("dompas") everywhere: without it, arrest.', bad: true } : null,
      apartheid && y < 1991 ? { icon: '🏘️', text: 'The Group Areas Act decides where you may live; the beaches, buses, benches and hospitals are separate.', bad: true } : null,
      native && y >= 1913 ? { icon: '🌾', text: 'The Natives Land Act: Africans may own land only in the reserves (a tenth of the country, later 13%).', bad: true } : null,
      native && y >= 1953 && y < 1980 ? { icon: '📕', text: 'Bantu Education: schooling for "hewers of wood and drawers of water".', bad: true } : null,
    ].filter(Boolean);
    return { system: apartheid ? 'apartheid' : 'segregation', label, text: `Classified ${label}${apartheid ? ' under the Population Registration Act' : ''}.`, rows, work: 'apartheid', pay: native ? 0.5 : 0.65, ceiling: [4, 0.25], vote: saVote(y, g) };
  }
  // Settler colonies: Kenya, the Rhodesias.
  if (SETTLER[c] && c !== 'NA' && y >= SETTLER[c][0] && y < SETTLER[c][1]) {
    if (g === 'white') return { system: 'settler', label: 'European settler', text: 'A European: the Highlands, the club and the colony\'s council are yours.', rows: [] };
    const label = g === 'indian' ? 'Asian' : g === 'mixed' ? 'Coloured' : 'African';
    const pass = c === 'KE' ? (y >= 1920 && y < 1950 ? 'the kipande, a registration certificate in a metal case worn round your neck' : null) : y < 1960 ? 'a pass (the situpa)' : null;
    return {
      system: 'settler', label, text: `${label}: a subject of the colony, ruled by its settlers.`,
      rows: [pass && g === 'native' ? { icon: '🪪', text: `You must carry ${pass}.`, bad: true } : null,
        { icon: '🌾', text: c === 'KE' ? 'The White Highlands are for Europeans only.' : 'The Land Apportionment Act keeps the best land for Europeans.', bad: true }].filter(Boolean),
      pay: g === 'native' ? 0.6 : 0.8, ceiling: [5, 0.3], top: true,
      vote: g === 'white' ? null : (c === 'KE' && y >= 1957) || (c === 'ZM' && y >= 1962) ? null : 'The colony\'s vote is for its Europeans',
    };
  }
  // The Pale of Settlement (Jews in the Russian Empire).
  if (jewish(state) && RUSSIAN(state) && y < 1917) {
    return { system: 'pale', label: 'A Jew of the Russian Empire', text: 'You may live only in the Pale of Settlement (unless a merchant of the first guild, a graduate or a licensed artisan).', rows: [
      y >= 1887 ? { icon: '🎓', text: 'The universities take Jews only up to a quota (10% in the Pale, 3% in the capitals).', bad: true } : null,
      y >= 1882 ? { icon: '📜', text: 'The May Laws: no new homes in the villages, no trading on Sundays.', bad: true } : null,
      { icon: '🎖️', text: 'No commission in the army, and no post in the state\'s service.', bad: true },
    ].filter(Boolean), work: 'pale' };
  }
  // The Soviet "fifth line".
  if (jewish(state) && SOVIET.includes(c) && y >= 1932 && y < 1991 && colonyStage(state, c)?.ruler !== 'DE') {
    return { system: 'fifthLine', label: 'Jewish ("the fifth line")', text: 'Your internal passport says "Jew" on its fifth line: the quiet quotas at the good universities and the institutes.', rows: [], ceiling: [7, y >= 1948 ? 0.6 : 0.85] };
  }
  // Settler states: the first peoples.
  if (g === 'indigenous' && c === 'AU' && y < 1972) {
    const act = y >= 1869;
    return { system: 'aboriginal', label: 'Aboriginal', text: act ? 'Under the state\'s Aborigines Act: the Protector decides where you live, whom you marry and who holds your wages.' : 'Aboriginal: dispossessed, and not counted in the census.', rows: [
      act && y < 1970 ? { icon: '💷', text: 'Your wages are paid to the Protector, to hold "in trust".', bad: true } : null,
      y < 1967 ? { icon: '📋', text: 'Not counted as part of the population (until the 1967 referendum).', bad: true } : null,
      act && y < 1970 ? { icon: '👶', text: 'Children can be taken from their families by the Board.', bad: true } : null,
    ].filter(Boolean), pay: act && y < 1970 ? 0.4 : 0.7, vote: y < 1962 ? 'Aboriginal people may not vote in federal elections (until 1962)' : null };
  }
  if (g === 'indigenous' && c === 'CA' && y >= 1876) {
    return { system: 'indianAct', label: 'Status Indian, under the Indian Act', text: 'Registered under the Indian Act: the Indian Agent runs the reserve.', rows: [
      y >= 1883 && y < 1996 ? { icon: '🏫', text: 'Children are sent to residential schools.', bad: true } : null,
      y >= 1885 && y < 1951 ? { icon: '🪶', text: 'The potlatch and the Sun Dance are banned.', bad: true } : null,
      y >= 1885 && y < 1941 ? { icon: '🪪', text: 'On the Prairies, a pass from the Agent to leave the reserve.', bad: true } : null,
    ].filter(Boolean), vote: y < 1960 ? 'Status Indians may vote only by giving up their status (until 1960)' : null };
  }
  if (g === 'indigenous' && c === 'US' && y < 1968) {
    return { system: 'nativeAmerican', label: 'American Indian', text: y < 1924 ? 'A ward of the government, not a citizen.' : 'A citizen since 1924, under the Bureau of Indian Affairs.', rows: [
      y >= 1879 && y < 1935 ? { icon: '🏫', text: 'Indian children are sent to boarding schools: "Kill the Indian, save the man."', bad: true } : null,
      y >= 1887 && y < 1934 ? { icon: '🌾', text: 'Allotment: tribal land cut up, and the "surplus" sold.', bad: true } : null,
    ].filter(Boolean), vote: y < 1924 ? 'American Indians aren\'t citizens (until 1924)' : y < 1948 && ['AZ', 'NM'].includes(stateIdOf(state)) ? 'The state still bars Indians from voting (until 1948)' : null };
  }
  if (g === 'indigenous' && c === 'NZ' && y < 1970) {
    return { system: 'maori', label: 'Māori', text: 'Māori: four seats of your own in Parliament, and the Native Land Court deciding your land.', rows: [
      y >= 1900 && y < 1960 ? { icon: '🏫', text: 'Children are punished at school for speaking te reo.', bad: true } : null,
    ].filter(Boolean) };
  }
  // Asian Americans and Canadians.
  if ((g === 'chinese' || g === 'japanese') && (c === 'US' || c === 'CA')) {
    const interned = st.interned && !st.interned.released;
    const born = birthCountry(state) === c;
    const rows = [
      g === 'chinese' && c === 'US' && y >= 1882 && y < 1943 && !born ? { icon: '🚫', text: 'The Chinese Exclusion Act: you can never be naturalised.', bad: true } : null,
      g === 'chinese' && c === 'CA' && y >= 1885 && y < 1947 ? { icon: '💰', text: y < 1923 ? 'The head tax on every Chinese arrival ($500 from 1903).' : 'The Chinese Immigration Act: no more Chinese may come.', bad: true } : null,
      c === 'US' && ['CA', 'WA', 'OR'].includes(stateIdOf(state)) && y >= 1913 && y < 1952 && !born ? { icon: '🌾', text: 'The alien land law: as an alien "ineligible for citizenship", you may not own farmland.', bad: true } : null,
      interned ? { icon: '🏚️', text: `Interned at ${st.interned.camp}, behind barbed wire.`, bad: true } : null,
    ].filter(Boolean);
    if (!rows.length) return null;
    return { system: 'asianAmerican', label: g === 'chinese' ? `Chinese ${c === 'US' ? 'American' : 'Canadian'}` : `Japanese ${c === 'US' ? 'American' : 'Canadian'}`, text: interned ? 'Removed from the coast as "enemy aliens" and "non-aliens".' : 'The law draws a line round Asians.', rows, work: interned ? 'interned' : null, vote: c === 'CA' && y < (g === 'chinese' ? 1947 : 1949) && stateIdOf(state) === 'BC' ? 'British Columbia keeps Asians off the voters\' list' : null };
  }
  // Spanish America under the Crown: the castas.
  if (ruler === 'ES' && LATAM[c]) {
    const peninsular = g === 'white' && birthCountry(state) === 'ES';
    const label = peninsular ? 'Peninsular (born in Spain)' : g === 'white' ? 'Criollo (Spanish, born here)' : g === 'native' ? 'Indio' : g === 'black' ? 'Negro or mulato (a casta)' : 'Mestizo (a casta)';
    return { system: 'castas', label, text: peninsular ? 'Born in Spain: the viceroyalty\'s highest posts are yours.' : g === 'white' ? 'A criollo: rich perhaps, but the top posts go to men born in Spain.' : g === 'native' ? 'An indio: you pay the Crown\'s tribute, under your own república de indios.' : 'One of the castas: "impure blood" bars the university, the priesthood and the professions.', rows: [],
      work: !['white'].includes(g) && g !== 'native' ? 'castas' : g === 'native' ? 'castas' : null, ceiling: peninsular ? null : [6, g === 'white' ? 0.6 : 0.2], top: !peninsular };
  }
  if (g === 'native' && TRIBUTE_UNTIL[c] && y < TRIBUTE_UNTIL[c] && !col) return { system: 'tribute', label: 'Indígena', text: 'The republic still collects the old tribute from its Indians (the "contribución de indígenas").', rows: [] };
  // Algeria's Jews: citizens by the Crémieux decree (1870), stripped of it under Vichy (1940–43).
  if (c === 'DZ' && jewish(state) && ruler === 'FR' && y >= 1870) {
    if (y >= 1940 && y < 1943) return { system: 'cremieux', label: 'Jew of Algeria, citizenship revoked', text: 'Vichy has abolished the Crémieux decree: you are a citizen no longer, and the schools have expelled Jewish children.', rows: [], vote: 'Your citizenship was taken away in 1940 (restored 1943)', work: 'vichy' };
    return { system: 'cremieux', label: 'French citizen (by the Crémieux decree)', text: 'A Jew of Algeria, made a French citizen in 1870.', rows: [] };
  }
  // Colonial rule: the ruler's own people, and the ruled.
  if (col) {
    const local = g !== 'white';
    if (!local) return { system: 'colonial', label: ruler === 'NL' ? 'European (Europeaan)' : ruler === 'FR' ? 'French citizen' : ruler === 'PT' ? 'Civilizado (European)' : 'European', text: `One of the colony's Europeans: the top of its society, by law and custom.`, rows: [] };
    return colonialStanding(state, { y, c, g, ruler, rName, st });
  }
  return null;
}

function saVote(y, g) {
  if (g === 'native') return 'Only White South Africans vote (until 1994)';
  if (g === 'mixed' && y < 1956) return null; // the Cape's Coloured voters, until the Separate Representation of Voters Act
  if ((g === 'mixed' || g === 'indian') && y >= 1984) return null; // the tricameral parliament's own houses
  return 'Only White South Africans vote (until 1994)';
}

function colonialStanding(state, { y, c, g, ruler, rName, st }) {
  // France: citizens and subjects.
  if (ruler === 'FR') {
    const [from, until] = FRENCH_INDIGENAT(c);
    if (st.naturalised) return { system: 'indigenat', label: 'French citizen (naturalised)', text: 'You applied, and were made a French citizen: the indigénat no longer touches you.', rows: [] };
    if (y < from) return { system: 'colonial', label: 'Subject of France', text: 'Ruled by French officers and the chiefs they appoint.', rows: [], ceiling: [5, 0.4], top: true };
    if (y < until) {
      return { system: 'indigenat', label: 'Sujet français (indigène)', text: 'A French subject, not a citizen: under the code de l\'indigénat, an administrator can fine or jail you without trial.', rows: [
        { icon: '⛏️', text: 'The prestation: days of unpaid labour on the roads each year, or the tax instead.', bad: true },
        { icon: '🪪', text: 'You need a permit to travel outside your district.', bad: true },
      ], pay: 0.6, ceiling: [5, 0.35], top: true, vote: c === 'DZ' && y >= 1919 ? null : 'Subjects have no vote' };
    }
    if (c === 'DZ' && y < 1958) return { system: 'twoColleges', label: 'Muslim French citizen (the second college)', text: 'A citizen since 1946, but voting in the second college: nine million Muslims elect as many deputies as a million Europeans.', rows: [], pay: 0.7, ceiling: [5, 0.5], top: true };
    return { system: 'frenchUnion', label: 'Citizen of the French Union', text: 'The indigénat and forced labour are gone (1946); citizenship is yours, in a second-class way.', rows: [], pay: 0.8, ceiling: [6, 0.6], top: true };
  }
  if (ruler === 'PT') {
    if (st.naturalised || (y >= 1961)) return { system: 'indigenato', label: y >= 1961 ? 'Portuguese citizen' : 'Assimilado', text: y >= 1961 ? 'The indigenato was abolished in 1961: everyone is a citizen now, on paper.' : 'An assimilado: you passed the tests (Portuguese, a trade, "civilised habits") and have a citizen\'s rights.', rows: [], pay: 0.8, ceiling: [6, 0.5], top: true };
    return { system: 'indigenato', label: y >= 1926 ? 'Indígena' : 'Native', text: 'An indígena under the Native Statute: no citizenship, and liable to chibalo, forced labour for the state or a planter.', rows: [
      { icon: '🪪', text: 'You must carry a caderneta, your native pass book.', bad: true },
    ], pay: 0.5, ceiling: [4, 0.2], top: true, vote: 'Indígenas have no vote' };
  }
  if (ruler === 'BE') {
    if (st.naturalised) return { system: 'evolue', label: y >= 1952 ? 'Immatriculé (an évolué)' : 'Évolué (carte du mérite civique)', text: 'An évolué: registered as "civilised", tried in European courts, spared the chicotte, and still not allowed in the European quarter after dark.', rows: [], pay: 0.7, ceiling: [5, 0.3], top: true };
    return { system: 'congo', label: 'Congolese (indigène)', text: 'A subject of the Belgian Congo: the colour bar keeps you out of the European town after dark, and there are no Congolese officers or graduates.', rows: [
      y < 1959 ? { icon: '🩸', text: 'The chicotte, the hippo-hide whip, is still a lawful punishment.', bad: true } : null,
    ].filter(Boolean), pay: 0.5, ceiling: [4, 0.15], top: true, vote: y < 1957 ? 'Congolese have no vote (the first town elections are in 1957)' : null };
  }
  if (ruler === 'NL') {
    if (g === 'mixed') return { system: 'indies', label: 'European (an Indo)', text: 'An Indo-European, counted as European by law, if not always by the Dutch.', rows: [], ceiling: [7, 0.8] };
    if (st.naturalised) return { system: 'indies', label: 'European by equalisation (gelijkgesteld)', text: 'Your petition for equalisation was granted: you are counted a European in law.', rows: [], ceiling: [6, 0.7] };
    if (g === 'chinese' || g === 'indian') return { system: 'indies', label: 'Foreign Oriental (Vreemde Oosterling)', text: 'A Foreign Oriental: until 1919, the pass system and the quarter system kept you to the Chinese quarter.', rows: [], pay: 0.8, ceiling: [6, 0.5] };
    return { system: 'indies', label: 'Native (Inlander)', text: 'A Native, the lowest of the Indies\' three classes in law: separate courts, separate schools, and pay on the native scale.', rows: [], pay: 0.5, ceiling: [5, 0.3], top: true };
  }
  if (ruler === 'GB') {
    const india = ['IN', 'PK', 'BD', 'LK', 'MM'].includes(c);
    const label = g === 'mixed' ? (c === 'LK' ? 'Burgher' : india ? 'Anglo-Indian (a "Eurasian")' : 'Coloured') : g === 'indian' ? 'Asian' : g === 'chinese' ? 'Chinese' : india ? 'Indian' : g === 'black' ? 'Black' : 'Native';
    const raised = india ? (y >= 1920 ? 0.7 : 0.4) : y >= 1950 ? 0.6 : 0.3;
    return { system: 'british', label, text: `A British subject, ${g === 'mixed' && india ? 'reserved a place on the railways, in the telegraphs and customs, and in neither world' : 'but in practice behind the colour bar: the club, the hotel, the first-class carriage, the senior posts are for Europeans'}.`, rows: [], pay: india ? 0.75 : 0.6, ceiling: [6, raised], top: true };
  }
  // Other rulers: subject, not citizen.
  return { system: 'colonial', label: `Subject of ${rName}`, text: `Ruled from ${rName}: the top posts go to men sent out from there.`, rows: [], ceiling: [5, 0.4], top: true };
}

/* ------------------------------------------------------------------ hooks */

/** Skilled work reserved for White South Africans (job reservation). */
export const APARTHEID_RESERVED = ['trades', 'plumbing', 'welding', 'carpentry', 'ironworking', 'craneOperator', 'lineworker', 'railroad', 'aviation', 'airTrafficControl', 'manufacturing', 'mechanicalEng', 'electricalEng'];
const GOV = ['federal', 'state', 'municipal'];
const PROFESSIONS_OF_LEARNING = /^(law|medicine|clergy|catholicClergy|anglicanClergy|jesuits|university|professor|academic|judiciary|courts|prosecution)/;
/** Why this work is closed to you by your standing, or null. */
export function standingWorkBlock(state, profession) {
  const s = standingOf(state);
  if (!s?.work || !profession) return null;
  const id = profession.template ?? profession.id;
  if (s.work === 'apartheid') return APARTHEID_RESERVED.includes(profession.id) || APARTHEID_RESERVED.includes(id) ? 'Reserved for White workers (job reservation)' : null;
  if (s.work === 'pale') return GOV.includes(profession.sector) || /officer|officerCorps/.test(profession.id) || (id === 'law' && yearNow(state) >= 1889) ? 'Closed to Jews in the Russian Empire' : null;
  if (s.work === 'castas') return PROFESSIONS_OF_LEARNING.test(id) ? 'Closed without proof of limpieza de sangre ("pure" Spanish blood)' : null;
  if (s.work === 'interned') return 'You are interned in a camp';
  if (s.work === 'vichy') return GOV.includes(profession.sector) || PROFESSIONS_OF_LEARNING.test(id) ? 'Closed to Jews under Vichy\'s statut des Juifs' : null;
  return null;
}
/** Pay on the scale for your kind (the "native" or "African" scale), in the jobs where it applied. */
export function standingPay(state, job) {
  const s = standingOf(state);
  if (!s?.pay || !job) return 1;
  // The gap was a matter of the separate scales of the state's services, the mines and the big firms.
  const scaled = GOV.includes(job.sector) || PROFESSIONS[job.professionId]?.colonial || ['large', 'enterprise', 'mega'].includes(job.employer?.size) || s.system === 'apartheid' || s.system === 'aboriginal';
  return scaled ? s.pay : Math.min(1, s.pay + 0.25);
}
/** The ceiling: senior posts were for the ruler's men, or the right colour. */
export function standingPromo(state, job, target) {
  const s = standingOf(state);
  if (!s?.ceiling || (target?.grade ?? 0) < s.ceiling[0]) return 1;
  return s.ceiling[1];
}
/** The top of a colonial service: governors and commissioners were sent out from the ruling country. */
export function standingTopGate(state, level) {
  const s = standingOf(state);
  if (!s?.top || (level?.grade ?? 0) < 10) return null;
  return 'The governorships go to men sent out from the ruling country';
}
/** Why you can't vote here by your standing, or null. */
export const standingVote = (state) => standingOf(state)?.vote ?? null;

/** Marriage across the line, for a law that drew it by descent: { a, b } groups to compare. */
export function mixedByLaw(state, person) {
  const c = cc(state);
  if (c === 'ZA' || c === 'NA') return (groupHere(state) === 'white') !== (personAncestry(state, person) === 'white');
  if (c === 'DE' || c === 'AT') return jewish(state) !== personJewish(person);
  return null;
}

/* ------------------------------------------------------------------ the scenes */

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 6151) ^ (state.character.age * 733 + 0x57a7 + salt)) >>> 0);
const ensure = (state) => (state.standing ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key]) return false; s.seen[key] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('standing.'));
const kin = (state, rels) => (state.people?.list ?? []).filter((p) => rels.includes(p.relation) && p.alive !== false);
/** A sum in today's money, in the year's. */
const sum = (state, today) => Math.round(today * wageScale(state));

function childhood(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  const c = cc(state);
  const g = groupHere(state);
  // The Stolen Generations (about 1910–1970).
  if (c === 'AU' && g === 'indigenous' && y >= 1910 && y < 1970 && a >= 1 && a <= 12 && !ensure(state).seen.removed && rng.chance(0.03)) {
    once(state, 'removed');
    for (const p of kin(state, ['mother', 'father'])) p.relationship = Math.min(p.relationship ?? 50, 15);
    ctx.stat('happiness', -20);
    ctx.stat('stress', 12);
    return void ctx.log('A man from the Aborigines Protection Board came with a policeman and took you from your mother. You were sent to a children\'s home far away, given a new name, and told your family didn\'t want you.', '🚓', 'bad');
  }
  // Residential and boarding schools.
  if (g === 'indigenous' && a === 6 && once(state, 'school')) {
    if (c === 'CA' && y >= 1883 && y < 1996 && rng.chance(y < 1970 ? 0.6 : 0.2)) {
      ensure(state).residential = y;
      ctx.stat('happiness', -15);
      ctx.stat('health', -4);
      return void ctx.log('The Indian Agent came for you with the RCMP. At the residential school they cut your hair, gave you a number, and strapped you for speaking your own language.', '🏫', 'bad');
    }
    if (c === 'US' && y >= 1879 && y < 1970 && rng.chance(y < 1935 ? 0.45 : 0.15)) {
      ctx.stat('happiness', -12);
      return void ctx.log('You were sent away to an Indian boarding school: a uniform, a new English name, drill on the parade ground, and a beating for a word of your own language.', '🏫', 'bad');
    }
    if (c === 'NZ' && y >= 1900 && y < 1960 && rng.chance(0.5)) return void ctx.log('At the Native School you were caned for speaking Māori in the playground. English only.', '🏫', 'warn');
  }
  if ((c === 'ZA' || c === 'NA') && g === 'native' && a === 7 && y >= 1955 && y < 1980 && once(state, 'bantuEd')) {
    return void ctx.log('You started at a Bantu Education school: sixty to a class, and lessons in Afrikaans meant to fit you for labour.', '📕', 'warn');
  }
  if (standingOf(state)?.system === 'cremieux' && y >= 1940 && y < 1943 && a >= 6 && a <= 17 && once(state, 'vichySchool')) {
    return void ctx.log('Vichy\'s quota expelled you from your school, with the other Jewish children.', '🏫', 'bad');
  }
}

function adulthood(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  const c = cc(state);
  const g = groupHere(state);
  const s = standingOf(state);
  const st = ensure(state);
  const male = state.character.gender !== 'female';
  // Endings: the vote at last.
  if (c === 'ZA' && y === 1994 && g !== 'white' && a >= 18 && once(state, 'vote1994')) {
    ctx.stat('happiness', 15);
    return void ctx.log(`You voted for the first time, at ${a}, in a queue that wound round the block for hours. Nobody minded the wait.`, '🗳️', 'milestone');
  }
  if (c === 'US' && g === 'indigenous' && y === 1924 && once(state, 'citizen1924')) return void ctx.log('The Indian Citizenship Act: you are an American citizen now, by an act of Congress, in the land your people always lived in.', '🦅', 'info');
  // Redress.
  if (st.interned && c === 'US' && y === 1990 && once(state, 'redress')) {
    ctx.earn(sum(state, 48000), 'Redress for wartime internment');
    return void ctx.log('A cheque for $20,000 from the government, with a letter of apology signed by the President: redress, under the Civil Liberties Act, for the camp.', '✉️', 'good');
  }
  if (st.interned && c === 'CA' && y === 1988 && once(state, 'redress')) {
    ctx.earn(sum(state, 45000), 'Japanese Canadian redress');
    return void ctx.log('Ottawa apologised for the internment and the selling-off of your family\'s property: $21,000 in redress.', '✉️', 'good');
  }
  if (st.residential && c === 'CA' && y === 2008 && once(state, 'cep')) {
    ctx.earn(sum(state, 10000 + 3000 * 8), 'Residential schools settlement');
    return void ctx.log('The Common Experience Payment arrived, under the residential schools settlement; the Prime Minister apologised in the House of Commons.', '✉️', 'info');
  }
  // Departures at independence: the pieds-noirs, the retornados, Amin's expulsion.
  if (g === 'white' && c === 'DZ' && y === 1962 && once(state, 'exodus')) return void exodusPrompt(ctx, 'FR', 'La Valise ou le Cercueil', '"The suitcase or the coffin": Algeria is independent, and the Europeans are leaving by the boatload for Marseille.');
  if (g === 'white' && ['AO', 'MZ'].includes(c) && y === 1975 && once(state, 'exodus')) return void exodusPrompt(ctx, 'PT', 'The Air Bridge', 'Independence and civil war: the Portuguese are leaving on the air bridge to Lisbon, as retornados.');
  if (g === 'indian' && c === 'UG' && y === 1972 && once(state, 'exodus')) {
    return void ctx.prompt({ type: 'standing.expelled', icon: '✈️', title: 'Ninety Days', text: 'Idi Amin has given Uganda\'s Asians ninety days to leave. You may take one suitcase and £55; the shop, the house and the car stay behind.', options: [
      { id: 'GB', label: '🇬🇧 Go to Britain, on your British passport', hint: 'A resettlement camp, then a new life' },
      { id: 'CA', label: '🇨🇦 Go to Canada', hint: 'Trudeau has offered places' },
    ], data: {} });
  }
  if (!s || a < 16 || state.legal?.incarceration) return;
  if (st.interned && !st.interned.released) {
    if (c === 'US' && y === 1943 && once(state, 'loyalty')) {
      return void ctx.prompt({ type: 'standing.loyalty', icon: '📝', title: 'The Loyalty Questionnaire', text: 'Question 27: will you serve in the armed forces wherever ordered? Question 28: will you swear unqualified allegiance to the United States, and forswear the Emperor of Japan?', options: [
        { id: 'yes', label: '✅ Yes, and yes', hint: male && a <= 38 ? 'And the 442nd is recruiting' : 'Loyal, on paper' },
        { id: 'no', label: '✖️ No, and no: not from behind this wire', hint: 'Tule Lake, the segregation centre', tone: 'danger' },
      ], data: {} });
    }
    return void ctx.log(rng.pick([`A dust storm through the barracks at ${st.interned.camp}; a family to a room, a blanket for a wall.`, `Another year at ${st.interned.camp}: school in a barracks, a baseball league, the guard towers.`]), '🏚️', 'warn');
  }
  // The Pale: pogroms and the boat to America.
  if (s.system === 'pale') {
    const wave = (y >= 1881 && y <= 1884) ? '1881' : (y >= 1903 && y <= 1906) ? '1903' : null;
    if (wave && once(state, `pogrom${wave}`) && rng.chance(0.4)) {
      ctx.stat('stress', 15);
      ctx.stat('happiness', -10);
      ctx.spend(Math.min(state.finances.cash, sum(state, 2000)), 'Your home looted in the pogrom', { allowDebt: false });
      return void ctx.log(wave === '1881' ? 'After the Tsar\'s murder the mobs came through the Jewish streets: feather beds slit open in the road, the shop smashed, the police looking on.' : 'A pogrom: two days of it, with the police and the Black Hundreds looking on. Neighbours you had known all your life were killed.', '🔥', 'bad');
    }
    if (y >= 1881 && y <= 1914 && (st.askedEmigrate == null || y - st.askedEmigrate >= 8) && rng.chance(0.2) && !pending(state)) {
      st.askedEmigrate = y;
      return void ctx.prompt({ type: 'standing.emigrate', icon: '🚢', title: 'A Ticket to America', text: 'Two million Jews are leaving the Russian Empire: steerage from Hamburg or Bremen to Ellis Island, a cousin in New York with a bed and a job in the garment trade.', options: [
        { id: 'US', label: '🗽 Go to America', hint: 'The goldene medine' },
        { id: 'GB', label: '🇬🇧 Go to London\'s East End', hint: 'Nearer, poorer' },
        { id: 'stay', label: '🕯️ Stay', hint: 'Home, such as it is' },
      ], data: {} });
    }
    return;
  }
  // Refuseniks.
  if (s.system === 'fifthLine' && y >= 1970 && y < 1989 && a >= 20 && (st.askedEmigrate == null || y - st.askedEmigrate >= 10) && rng.chance(0.12) && !pending(state)) {
    st.askedEmigrate = y;
    return void ctx.prompt({ type: 'standing.refusenik', icon: '✡️', title: 'An Invitation from Israel', text: 'A cousin in Israel has sent a vyzov, an invitation. You could apply to OVIR for an exit visa. If they refuse, you will be a refusenik: no job, and watched.', options: [
      { id: 'apply', label: '📄 Apply for an exit visa', hint: 'Freedom, or limbo', tone: 'danger' },
      { id: 'stay', label: '🤐 Stay, and stay quiet', hint: 'The quotas, the quiet career' },
    ], data: {} });
  }
  // South Africa: the pass and the bulldozers.
  if (s.system === 'apartheid' || s.system === 'segregation') {
    if (g === 'native' && y >= 1923 && y < 1986 && (st.lastPass == null || y - st.lastPass >= 5) && rng.chance(0.15) && !pending(state)) {
      st.lastPass = y;
      return void ctx.prompt({ type: 'standing.pass', icon: '🪪', title: '"Dompas!"', text: 'Two policemen at the station entrance, checking passes. Yours is in your pocket; whether it is "in order" is up to them.', options: [
        { id: 'show', label: '🪪 Hand it over and wait', hint: 'Usually it is enough' },
        { id: 'run', label: '🏃 Slip away into the crowd', hint: 'A night in the cells if they catch you', tone: 'danger' },
      ], data: {} });
    }
    if (g !== 'white' && y >= 1958 && y < 1985 && rng.chance(0.04) && once(state, 'removal')) {
      ctx.stat('happiness', -15);
      ctx.stat('stress', 10);
      return void ctx.log(`Your neighbourhood was declared a White group area. The trucks came; the bulldozers followed. You were moved to a new township ${c === 'ZA' && rng.chance(0.5) ? 'out on the Cape Flats' : 'twenty miles from town'}, and the house you knew was flattened.`, '🚜', 'bad');
    }
    if (g === 'native' && c === 'ZA' && y >= 1976 && y <= 1981 && once(state, 'homeland')) return void ctx.log('A homeland was declared "independent" (Transkei, Bophuthatswana, Venda, Ciskei): Pretoria has made you its citizen, and a foreigner in South Africa.', '🏳️', 'bad');
    return;
  }
  // The indigénat.
  if (s.system === 'indigenat' && s.label.startsWith('Sujet')) {
    if (rng.chance(0.06) && !pending(state)) {
      return void ctx.prompt({ type: 'standing.indigenat', icon: '⚖️', title: 'The Administrator', text: 'The commandant de cercle has fined you fifteen days\' wages for "disrespect towards an agent of authority": you didn\'t stand when he passed. No court, no appeal: the code de l\'indigénat.', options: [
        { id: 'pay', label: '💰 Pay', hint: 'And keep your head down' },
        { id: 'refuse', label: '✋ Refuse to pay', hint: 'Prison, without trial', tone: 'danger' },
      ], data: {} });
    }
    if (male && rng.chance(0.08) && once(state, `prestation${Math.floor(y / 5)}`)) { ctx.stat('stress', 3); return void ctx.log('The prestation: twelve days\' unpaid labour on the road to the administrative post, under a guard.', '⛏️', 'warn'); }
  }
  // Petitions to cross the line: naturalisation, assimilação, the carte du mérite civique, gelijkstelling.
  const petition = petitionFor(state, s);
  if (petition && a >= 21 && a <= 55 && !st.naturalised && (st.petitioned == null || y - st.petitioned >= 10) && rng.chance(0.12) && !pending(state)) {
    st.petitioned = y;
    return void ctx.prompt({ type: 'standing.petition', icon: '📜', title: petition.title, text: petition.text, options: [
      { id: 'apply', label: `📜 ${petition.apply}`, hint: petition.hint },
      { id: 'no', label: '🙅 Not at that price', hint: 'Stay who you are' },
    ], data: { odds: petition.odds } });
  }
  // The colour bar, everyday.
  if (s.system !== 'castas' && s.ceiling && rng.chance(0.04) && once(state, `bar${Math.floor(y / 6)}`)) {
    ctx.stat('happiness', -4);
    const scenes = [
      'At the station a European told the guard to have you put out of the first-class carriage. Your ticket said first class. You went.',
      'The sign on the club gate says what it always says. You walked round to the servants\' entrance with the parcel.',
      `A man ten years your junior, sent out from ${RULER_NAME[ruledBy(state)] ?? 'the mother country'}, was made your superior. Nobody thought to explain.`,
      'The hotel was full, the clerk said, with the key rack behind him full of keys.',
    ];
    return void ctx.log(rng.pick(scenes), '🚫', 'warn');
  }
  // The tribute.
  if ((s.system === 'castas' || s.system === 'tribute') && g === 'native' && male && rng.chance(0.12) && once(state, `tribute${Math.floor(y / 5)}`)) {
    ctx.spend(Math.min(state.finances.cash, sum(state, 300)), 'The Indian tribute');
    return void ctx.log(s.system === 'castas' ? 'The corregidor\'s collector came for the tribute every Indian man owes the Crown, twice a year, in silver or in kind.' : 'The republic still collects the Indians\' "contribution", the old tribute under a new name.', '🪙', 'warn');
  }
  // The settler pass.
  if (s.system === 'settler' && g === 'native' && s.rows.some((r) => r.icon === '🪪') && rng.chance(0.06) && once(state, `kipande${Math.floor(y / 6)}`)) {
    ctx.stat('stress', 4);
    return void ctx.log(c === 'KE' ? 'An askari stopped you on the road to Nairobi and read your kipande, and your last employer\'s remarks in it, before he let you pass.' : 'A policeman demanded your situpa at the mine gate, and kept you waiting an hour in the sun.', '🪪', 'warn');
  }
  // The chicotte.
  if (s.system === 'congo' && yearNow(state) < 1959 && rng.chance(0.03) && once(state, `chicotte${Math.floor(y / 8)}`)) {
    ctx.stat('health', -6);
    return void ctx.log('Eight strokes of the chicotte, in the yard of the territorial administrator, for being late with the cotton quota.', '🩸', 'bad');
  }
  // The Protector's trust account.
  if (s.system === 'aboriginal' && state.career?.job && rng.chance(0.08) && once(state, `trust${Math.floor(y / 8)}`)) {
    return void ctx.log('You asked the Protector for some of your own wages, held "in trust". The form came back: refused. Your boss\'s cheque goes to the Board.', '💷', 'bad');
  }
}

function petitionFor(state, s) {
  const lit = state.schooling?.literate !== false && !state.schooling?.unschooled;
  const rich = ['middle', 'upper'].includes(state.people?.wealth);
  const y = yearNow(state);
  if (s.system === 'indigenat' && s.label.startsWith('Sujet') && lit) {
    return { title: 'Become a French Citizen?', text: cc(state) === 'DZ' ? 'A Muslim of Algeria can become a citizen, but only by renouncing Muslim personal status: in your family\'s eyes, renouncing Islam. Few apply, and fewer are accepted.' : 'A literate subject can petition for French citizenship: a dossier, testimonials, years of waiting on the commandant\'s word.', apply: 'Submit a dossier', hint: 'A long shot', odds: 0.12 + (rich ? 0.1 : 0) };
  }
  if (s.system === 'indigenato' && s.label === 'Indígena' && lit) return { title: 'The Assimilado Test', text: 'With Portuguese, a trade, and a European way of living, an indígena can apply to be an assimilado: a citizen\'s rights, the end of chibalo. The administrator inspects your house and your table manners.', apply: 'Apply for assimilação', hint: 'Under 1% ever were', odds: 0.25 + (rich ? 0.2 : 0) };
  if (s.system === 'congo' && y >= 1948 && lit) return { title: 'The Carte du Mérite Civique', text: 'An évolué can apply for the civic merit card (and from 1952, registration as "civilised"): a commission inspects your home to see whether you live like a European.', apply: 'Apply', hint: 'Spared the chicotte, if granted', odds: 0.3 + (rich ? 0.2 : 0) };
  if (s.system === 'indies' && s.label.startsWith('Native') && lit && y >= 1890 && y < 1942) return { title: 'Equalisation with Europeans', text: 'A Native of education can petition the Governor-General for gelijkstelling, equalisation with Europeans in law: European courts, European pay scales.', apply: 'Petition the Governor-General', hint: 'Mostly for the well-connected', odds: 0.2 + (rich ? 0.25 : 0) };
  return null;
}

function exodusPrompt(ctx, to, title, text) {
  ctx.prompt({ type: 'standing.exodus', icon: '🧳', title, text, options: [
    { id: 'go', label: `🧳 Leave for ${COUNTRIES[to]?.name ?? to}`, hint: 'Everything you can carry' },
    { id: 'stay', label: '🏠 Stay', hint: 'Your home, in a new country' },
  ], data: { to } });
}

const CAMPS = ['Manzanar', 'Tule Lake', 'Heart Mountain', 'Poston', 'Gila River', 'Topaz', 'Minidoka', 'Granada (Amache)', 'Rohwer', 'Jerome'];
function intern(ctx) {
  const { state } = ctx;
  const ca = cc(state) === 'CA';
  const camp = ca ? new Random(hash(state.lifeId)).pick(['Tashme', 'Slocan', 'Lemon Creek', 'New Denver', 'Greenwood']) : new Random(hash(state.lifeId)).pick(CAMPS);
  ensure(state).interned = { since: yearNow(state), camp };
  if (state.career?.job) ctx.emit('career:resign', { reason: 'Removed under Executive Order 9066' });
  const lost = Math.round(state.finances.cash * 0.3);
  if (lost > 0) ctx.spend(lost, 'Sold up in a week, at a loss, before the evacuation');
  ctx.stat('happiness', -18);
  ctx.stat('stress', 15);
  ctx.log(ca ? `The government removed every Japanese Canadian from the coast. You were sent to a camp at ${camp}; the Custodian of Enemy Property sold your family's home without asking.` : `Executive Order 9066: notices on the telephone poles, a week to sell up, one suitcase each. You were sent to a camp at ${camp}, in the desert, behind barbed wire.`, '🏚️', 'bad');
}

/* ------------------------------------------------------------------ the module */

let wired = false;
/** Where you can choose your background on the new-life form: map the choice to a group here. */
export function chooseAncestry(state, choice) {
  const c = birthCountry(state);
  const p = POP[c] ?? {};
  const pick = {
    white: 'white', black: p.black != null ? 'black' : p.native != null && NATIVE_TONE[c] === AFRICA ? 'native' : 'black',
    asian: p.chinese != null && (p.indian == null || p.chinese > p.indian) ? 'chinese' : p.indian != null ? 'indian' : p.japanese != null ? 'japanese' : 'chinese',
    indigenous: p.indigenous != null ? 'indigenous' : p.native != null ? 'native' : 'indigenous',
    mixed: 'mixed',
  }[choice];
  return pick ?? null;
}

export const StandingModule = {
  id: 'standing',
  order: 14.5,
  init(state) {
    const ch = state.character;
    if ((ch.age ?? 0) > 0 || GROUPS.includes(ch.ancestry)) return;
    // A background chosen on the form (or drawn by where you're born).
    const chosen = ch.ancestryChoice;
    delete ch.ancestryChoice;
    if (chosen === 'jewish') {
      const c = state.community;
      if (c && TRADITIONS[c.upbringing]?.group !== 'Jewish') {
        c.upbringing = 'orthodoxJewish';
        if (c.faith) c.faith.traditionId = 'orthodoxJewish';
      }
      ch.ancestry = 'white';
    } else {
      const g = chooseAncestry(state, chosen);
      if (g) {
        ch.ancestry = g;
        if (!ch.skinTone) ch.skinTone = toneForGroup(g, birthCountry(state), keyOf(state));
      } else ch.ancestry = ancestryOf(state);
    }
  },
  setup() {
    // Once, however many engines are made: the hooks are the game's own lists.
    if (wired) return;
    wired = true;
    addEraWorkRule(standingWorkBlock);
    PROMO_FACTORS.push(standingPromo);
    addLevelGate(standingTopGate);
    PAY_RATES.push(standingPay);
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    // Internment took whole families, children too.
    const c = cc(state);
    if (groupHere(state) === 'japanese' && !state.standing?.interned && ((c === 'US' && WEST_COAST.includes(stateIdOf(state))) || (c === 'CA' && stateIdOf(state) === 'BC')) && yearNow(state) >= 1942 && yearNow(state) < 1945) return void intern(ctx);
    const camp = state.standing?.interned;
    if (camp && !camp.released && yearNow(state) >= (c === 'CA' ? 1949 : 1945)) {
      camp.released = yearNow(state);
      return void ctx.log(`Released from ${camp.camp} with $25 and a train ticket. The farm, the shop and the house are gone.`, '🚉', 'warn');
    }
    if (state.character.age < 16) return void childhood(ctx, rng);
    adulthood(ctx, rng);
  },
  resolvers: {
    pass(ctx, data, optionId) {
      const rng = rngOf(ctx.state, 1);
      ctx.stat('stress', 4);
      if (optionId === 'show') {
        if (rng.chance(0.15)) { ctx.stat('stress', 6); return ctx.log('Your pass was "not in order": the right stamp missing. A night in the cells and a fine, and you were endorsed out: 72 hours to leave the town.', '🪪', 'bad'); }
        return ctx.log('He turned your pass over, read your employer\'s signature twice, and handed it back without a word.', '🪪', 'info');
      }
      if (rng.chance(0.5)) { ctx.spend(Math.min(ctx.state.finances.cash, sum(ctx.state, 150)), 'A pass-law fine'); return ctx.log('They caught you at the corner. A night in the cells, ten minutes before a magistrate, and a fine. A hundred thousand people a year go through the pass courts.', '🚓', 'bad'); }
      return ctx.log('You were gone into the crowd before they looked up.', '🏃', 'warn');
    },
    indigenat(ctx, data, optionId) {
      if (optionId === 'pay') { ctx.spend(Math.min(ctx.state.finances.cash, sum(ctx.state, 400)), 'An indigénat fine'); return ctx.log('You paid the fine. The commandant didn\'t look up.', '💰', 'info'); }
      ctx.stat('stress', 8);
      ctx.stat('health', -3);
      return ctx.log('Fifteen days in the cells at the post, without a hearing, then sent home.', '⛓️', 'bad');
    },
    petition(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'apply') return ctx.log('You didn\'t apply.', '📜', 'info');
      if (rngOf(state, 2).chance(data.odds ?? 0.15)) {
        ensure(state).naturalised = yearNow(state);
        ctx.stat('happiness', 6);
        return ctx.log(`Your petition was granted: ${standingOf(state)?.label ?? 'a new status'}. Some at home call it betrayal; some ask you to write their letters.`, '📜', 'milestone');
      }
      ctx.stat('happiness', -4);
      return ctx.log('Two years later, a single line: your application was "not favourably received".', '📜', 'bad');
    },
    loyalty(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'yes') return ctx.log(state.character.gender !== 'female' && state.character.age <= 38 ? 'Yes and yes. The 442nd Regimental Combat Team is recruiting in the camps: "Go for broke".' : 'Yes and yes. You stayed in the camp, loyal on paper, behind the same wire.', '✅', 'info');
      ensure(state).interned.camp = 'Tule Lake';
      ctx.stat('stress', 6);
      return ctx.log('No and no. You were moved to Tule Lake, the segregation centre for the "disloyal".', '✖️', 'warn');
    },
    emigrate(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed. The letters from America come with photographs and, sometimes, dollars.', '🕯️', 'info');
      return goTo(ctx, optionId, optionId === 'US' ? 'You crossed in steerage and came through Ellis Island, your name spelled however the clerk heard it.' : 'You landed at the London docks with a bundle and an address in Whitechapel.');
    },
    refusenik(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'apply') return ctx.log('You stayed, and stayed quiet.', '🤐', 'info');
      const y = yearNow(state);
      if (rngOf(state, 3).chance(y >= 1987 ? 0.8 : y < 1980 ? 0.45 : 0.15)) return goTo(ctx, 'IL', 'OVIR granted the exit visa. You gave up your citizenship and your flat, and flew to Vienna, then Tel Aviv.');
      ensure(state).refusenik = y;
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Dismissed after applying to emigrate' });
      ctx.stat('stress', 12);
      return ctx.log('Refused: "state secrets", they said. You lost your job the next week. You are a refusenik now, and the KGB knows your friends.', '✡️', 'bad');
    },
    exodus(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed. The streets have new names now.', '🏠', 'info');
      return goTo(ctx, data.to, data.to === 'FR' ? 'You left with two suitcases for Marseille, a pied-noir in a France you had never lived in.' : 'You flew to Lisbon with what you could carry: a retornado, in a country that didn\'t want you.');
    },
    expelled(ctx, data, optionId) {
      return goTo(ctx, optionId, optionId === 'GB' ? 'You flew to Stansted and spent the winter in a resettlement camp, then found a corner shop in Leicester.' : 'You flew to Canada with one suitcase, and started again.');
    },
  },
};

function goTo(ctx, to, reason) {
  if (!COUNTRIES[to]) return ctx.log(reason, '🧳', 'info');
  try { return arrive(ctx, to, { visa: 'resident', reason }); } catch { return ctx.log(reason, '🧳', 'info'); }
}
