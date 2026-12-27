/**
 * Who could read, and where they could borrow a book, by country and year.
 *
 *   Literacy      the share of adults who could read: Britain about half in 1820 and nearly
 *                 everyone by 1900; Russia 21% at the 1897 census; India 5% in 1901 and 74% in
 *                 2011. (Black Americans: about one in five in 1870, after slavery forbade it.)
 *                 Approximation: points from the long-run estimates (census returns, marriage-
 *                 register signatures, UNESCO), joined by straight lines.
 *   Libraries     before free libraries, the subscription and circulating libraries (Mudie's
 *                 Select Library in London, 1842–1937, a guinea a year; the cabinet de lecture;
 *                 the Leihbibliothek); then the free public library (Britain's Public Libraries
 *                 Act 1850; Boston 1854; Argentina's bibliotecas populares 1870; Japan's Library
 *                 Ordinance 1899); Andrew Carnegie's 2,509 library buildings (1883–1929).
 *   The colour bar  the Jim Crow South's public libraries were for whites; a "colored branch"
 *                 (Louisville's Western Branch, 1905, the first) where a town had one, often none
 *                 (the Alexandria sit-in, 21 August 1939). Apartheid South Africa's libraries,
 *                 under the Separate Amenities Act (1953–90). Jews under Nazi rule, barred from
 *                 public libraries from late 1938.
 *
 * A near-leaf: no modules with yearly logic are imported (life/Activities.js uses it).
 */
import { Random } from '../../../core/Random.js';
import { yearNow } from '../../world/Eras.js';
import { jimCrowSport } from '../../sport/SportGates.js';
import { groupHere, africanDescent } from '../../people/Ancestry.js';
import { TRADITIONS } from '../../community/Religions.js';
import { stateIdOf } from '../Regions.js';
import { demographyAt } from '../../world/HistoricalData.js';

const cc = (state) => state.character?.countryId ?? 'US';

/** Adult literacy, % : [[year, pct], ...]. */
const LIT = {
  GB: [[1800, 50], [1820, 53], [1870, 76], [1900, 96], [1930, 99]],
  IE: [[1841, 47], [1871, 67], [1901, 86], [1926, 95], [1950, 99]],
  US: [[1800, 60], [1870, 80], [1900, 89], [1930, 96], [1960, 98]],
  CA: [[1850, 75], [1900, 89], [1930, 95], [1960, 98]],
  AU: [[1850, 70], [1900, 92], [1930, 98]], NZ: [[1850, 70], [1900, 94], [1930, 98]],
  FR: [[1800, 37], [1830, 45], [1870, 69], [1900, 83], [1930, 94], [1960, 99]],
  DE: [[1800, 50], [1830, 75], [1870, 88], [1900, 98]], AT: [[1830, 50], [1880, 80], [1910, 92], [1950, 99]],
  CH: [[1830, 75], [1880, 95]], NL: [[1800, 65], [1880, 90], [1910, 98]], BE: [[1830, 50], [1880, 70], [1920, 92], [1950, 98]],
  SE: [[1800, 75], [1850, 90], [1900, 99]], NO: [[1800, 70], [1880, 96]], DK: [[1800, 70], [1880, 96]], FI: [[1880, 80], [1930, 98]],
  IT: [[1800, 22], [1871, 31], [1901, 52], [1931, 76], [1951, 87], [1981, 97]],
  ES: [[1800, 20], [1877, 32], [1900, 44], [1930, 69], [1950, 82], [1981, 93], [2000, 98]],
  PT: [[1878, 21], [1900, 26], [1930, 38], [1960, 69], [1981, 79], [2011, 95]],
  GR: [[1880, 25], [1928, 59], [1951, 75], [1981, 91], [2011, 97]],
  RU: [[1800, 5], [1897, 21], [1926, 51], [1939, 81], [1959, 98]],
  PL: [[1880, 35], [1921, 67], [1931, 77], [1960, 97]],
  JP: [[1800, 35], [1870, 45], [1900, 80], [1930, 95], [1950, 98]],
  KR: [[1910, 10], [1945, 22], [1960, 71], [1980, 93], [2000, 98]],
  CN: [[1800, 15], [1900, 20], [1950, 20], [1964, 43], [1982, 66], [2000, 91], [2020, 97]],
  IN: [[1800, 3], [1901, 5], [1931, 9], [1951, 18], [1971, 34], [1991, 52], [2011, 74]],
  PK: [[1951, 16], [1981, 26], [2000, 43], [2017, 59]], BD: [[1951, 21], [1981, 29], [2001, 47], [2020, 75]],
  EG: [[1800, 3], [1907, 7], [1947, 20], [1976, 44], [2000, 56], [2017, 71]],
  TR: [[1927, 11], [1950, 33], [1980, 68], [2000, 87], [2020, 97]],
  IR: [[1956, 15], [1976, 47], [1996, 80], [2016, 88]],
  BR: [[1872, 16], [1900, 35], [1950, 49], [1980, 75], [2000, 86], [2020, 94]],
  MX: [[1895, 18], [1930, 38], [1950, 57], [1980, 83], [2000, 90], [2020, 95]],
  AR: [[1869, 22], [1895, 47], [1914, 65], [1947, 86], [1980, 94]],
  CU: [[1899, 43], [1953, 76], [1961, 96]],
  ZA: [[1900, 20], [1950, 45], [1980, 70], [2000, 82], [2020, 95]],
  NG: [[1950, 10], [1990, 55], [2018, 62]], KE: [[1960, 20], [1990, 70], [2018, 82]], ET: [[1960, 5], [1994, 27], [2017, 52]],
  ID: [[1930, 7], [1961, 47], [1980, 67], [2000, 90]], PH: [[1903, 20], [1948, 60], [1980, 83], [2000, 93]],
  VN: [[1945, 10], [1979, 84], [2000, 90]], TH: [[1937, 31], [1960, 70], [1980, 88], [2000, 93]],
};
const LIT_BLACK_US = [[1870, 20], [1890, 43], [1910, 70], [1930, 84], [1950, 90], [1970, 97]];
const SOVIET_SPACE = ['UA', 'BY', 'LT', 'LV', 'EE', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MD'];

function lerp(points, y) {
  if (y <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [y1, p1] = points[i];
    const [y0, p0] = points[i - 1];
    if (y <= y1) return p0 + (p1 - p0) * ((y - y0) / (y1 - y0));
  }
  return Math.max(points.at(-1)[1], Math.min(99, points.at(-1)[1] + (y - points.at(-1)[0]) * 0.5));
}

/** The share (0–100) of adults here who can read this year. */
export function literacyRate(state, y = yearNow(state)) {
  let c = cc(state);
  if (SOVIET_SPACE.includes(c) && !LIT[c]) c = 'RU';
  if (LIT[c]) return Math.round(lerp(LIT[c], y));
  // Approximation elsewhere: from how rich the country was, with a floor rising over the century.
  const gdp = demographyAt(c, y)?.gdp ?? 2000;
  const byWealth = Math.min(99, 10 + Math.log2(Math.max(500, gdp) / 500) * 18);
  const floor = y < 1900 ? 5 : y < 1950 ? 10 : y < 1980 ? 30 : 55;
  return Math.round(Math.max(floor, Math.min(y < 1900 ? 40 : 99, byWealth)));
}
/** Among Black Americans, before the gap closed (null elsewhere and later). */
export function blackLiteracyUS(state, y = yearNow(state)) {
  if (cc(state) !== 'US' || y >= 1960 || y < 1865 || !africanDescent(state)) return null;
  return Math.round(lerp(LIT_BLACK_US, y));
}

/* ---- Libraries ---- */

/** When free public libraries opened in towns here. Approximation: the first city's date; small towns came later. */
const PUBLIC_FROM = { GB: 1852, IE: 1855, US: 1854, CA: 1883, AU: 1856, NZ: 1880, ZA: 1818, FR: 1880, BE: 1900, NL: 1899, DE: 1899, AT: 1900, CH: 1900, DK: 1920, SE: 1905, NO: 1902, FI: 1928, IT: 1900, ES: 1931, PT: 1950, JP: 1899, KR: 1955, RU: 1920, PL: 1946, CN: 1950, IN: 1948, AR: 1870, MX: 1921, BR: 1937, CU: 1961, IL: 1950, TR: 1950, EG: 1950 };
/** Carnegie money built libraries here (1883–1929): the share of towns with one. */
const CARNEGIE = { US: 0.55, GB: 0.4, IE: 0.35, CA: 0.35, NZ: 0.25, AU: 0.1, ZA: 0.1, JM: 0.2, TT: 0.2, BB: 0.2, FJ: 0.2, MU: 0.2 };
const SUBSCRIPTION = {
  GB: (y) => (y >= 1842 ? 'Mudie\'s Select Library' : 'the circulating library'), IE: () => 'the circulating library',
  US: () => 'the subscription library (the Athenaeum)', FR: () => 'the cabinet de lecture', BE: () => 'the cabinet de lecture',
  DE: () => 'the Leihbibliothek (lending library)', AT: () => 'the Leihbibliothek (lending library)', CH: () => 'the Leihbibliothek (lending library)',
};
const NAMES = { FR: 'the bibliothèque municipale', BE: 'the bibliothèque communale', DE: 'the Stadtbücherei', AT: 'the Städtische Bücherei', CH: 'the Stadtbibliothek', NL: 'the openbare bibliotheek', ES: 'the biblioteca pública', MX: 'the biblioteca pública', AR: 'the biblioteca popular', BR: 'the biblioteca pública', PT: 'the biblioteca municipal', IT: 'the biblioteca civica', JP: 'the public library (toshokan)', RU: 'the district library' };
const NAZI_LIB = { DE: 1938, AT: 1938, CZ: 1939, PL: 1939, NL: 1941, FR: 1941, BE: 1941, HU: 1944 };
const SOVIET = ['RU', ...SOVIET_SPACE, 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'AL', 'CN', 'KP', 'VN', 'CU'];

function jewishHere(state) {
  const tid = state.community?.faith?.traditionId ?? state.community?.upbringing;
  const from = NAZI_LIB[cc(state)];
  const y = yearNow(state);
  return TRADITIONS[tid]?.group === 'Jewish' && from && y >= from && y < 1945;
}
/** A coin toss fixed for this life and town: whether there's a Carnegie building or a colored branch. */
const townChance = (state, salt, p) => new Random(((state.world?.seed ?? 1) * 7841 + [...String(state.character?.regionId ?? '')].reduce((h, ch) => h * 31 + ch.charCodeAt(0), 7) % 100003 + salt) >>> 0).chance(p);

/**
 * The library open to you here and now:
 * { kind: 'subscription'|'public', name, fee (today's $ a year), lesser, barred, note }
 * barred: why you may not join (null if you may). lesser: a poorer, separate library.
 */
export function libraryHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const from = PUBLIC_FROM[c] ?? (y >= 1975 ? 1975 : (demographyAt(c, y)?.gdp ?? 0) >= 3000 ? 1930 : 9999);
  if (y < from) {
    const sub = SUBSCRIPTION[c];
    const poor = (demographyAt(c, y)?.gdp ?? 2000) < 1500 && !sub;
    if (poor) return { kind: 'none', name: 'a mission or reading-room shelf', fee: 0, lesser: true, barred: 'There is no library within reach: books are read aloud from the one copy in the village.', note: '' };
    // Approximation: a guinea a year at Mudie's (about $160 today); the others similar or cheaper.
    return { kind: 'subscription', name: sub ? sub(y) : 'the subscription library', fee: c === 'GB' && y >= 1842 ? 160 : 100, lesser: false, barred: null, note: c === 'GB' && y >= 1842 ? 'Mudie\'s chooses its books with care: a three-volume novel, one volume at a time, and nothing improper.' : 'A yearly subscription, and the newest novels for members.' };
  }
  const carnegie = CARNEGIE[c] && y >= 1890 && townChance(state, 1, CARNEGIE[c]);
  const name = carnegie ? 'the Carnegie library' : NAMES[c] ?? 'the public library';
  const base = { kind: 'public', name, fee: 0, lesser: false, barred: null, note: carnegie ? 'Built with Andrew Carnegie\'s money: "Let there be light" over the door.' : '' };
  if (SOVIET.includes(c) && ((y >= 1922 && y < 1990) || (['CN', 'KP', 'VN', 'CU'].includes(c) && y >= 1950))) base.note = 'The forbidden books are locked away in the special collection (the spetskhran); you need a permit even to ask.';
  if (jimCrowSport(state)) {
    // Louisville's Western Colored Branch (1905) was the first; most Southern towns had nothing.
    if (y >= 1905 && townChance(state, 2, 0.45)) return { ...base, name: 'the colored branch', lesser: true, note: 'The main library is for whites only. The colored branch has a room, a few thousand worn books, and a librarian who orders what she can.' };
    return { ...base, barred: 'The public library is for whites only, and there is no branch for Black readers in town.' };
  }
  // Apartheid: the Separate Amenities Act (1953–90). Approximation: segregated by custom from 1948.
  if (c === 'ZA' && y >= 1948 && y < 1991 && groupHere(state) !== 'white') {
    if (y >= 1960 && townChance(state, 3, 0.5)) return { ...base, name: 'the township library', lesser: true, note: 'The city library is for whites only. The township library is one room with a tin roof.' };
    return { ...base, barred: 'The library is for whites only under the Separate Amenities Act.' };
  }
  if (jewishHere(state)) return { ...base, barred: 'Jews are barred from the public libraries and reading rooms.' };
  return base;
}

/** The Alexandria library sit-in (21 August 1939) is news to readers in Virginia. */
export const inVirginia = (state) => cc(state) === 'US' && stateIdOf(state) === 'VA';
