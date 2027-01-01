/**
 * Inheritance law by country and era: the parts world/SuccessionLaw.js (which law family, the
 * reserve, the farāʾiḍ, coverture, entail) and people/Succession.js (houses in kind, the family
 * home, contested wills) leave out.
 *
 *   Death duties   the tax of its day on an estate, not today's rate scaled: Britain's estate
 *                  duty (Harcourt, 1894: 1% to 8%, a slab rate on the whole estate) up to 80% on
 *                  the largest estates from 1949, capital transfer tax (1975), inheritance tax
 *                  (1986); the US federal estate tax from 1916 (10%) to 77% (1941–76), none in
 *                  2010; Australia's federal duty to 1979, Canada's to 1972, India's 1953–85
 *                  (top 85%), New Zealand's to 1992, Sweden's to 2004; Japan's 90% top rate in
 *                  1950; Germany's family exemption until 1919; France taxing the widow until 2007.
 *                  The spouse's share was taxed under the old duties (the US marital deduction
 *                  came in 1948, unlimited 1982; Britain exempted spouses fully in 1975).
 *   Avoidance      gifts escape duty only if the giver outlives the look-back (Britain: a year
 *                  from 1894, 3 years 1910, 5 years 1946, 7 years 1968; US gifts "in contemplation
 *                  of death": 2, then 3 years); a discretionary settlement escaped estate duty in
 *                  Britain until 1969 and a generation-skipping trust the US tax until 1976.
 *   The widow      common law: dower (a third of her husband's land for life) until the Dower Act
 *                  1833 let a will bar it; nothing then until the Inheritance (Family Provision)
 *                  Act 1938. Scotland's legal rights (jus relictae and legitim) never went away.
 *                  The US: dower, then the elective share; half the community in the community-
 *                  property states. New Zealand's Testator's Family Maintenance Act (1900) first.
 *   Born outside   a child born outside marriage inherited nothing from its father in England
 *   marriage       until the Family Law Reform Act 1969 (in force 1970; full equality 1987);
 *                  France: half a share for a recognised natural child from 1896, equal from 1972,
 *                  an adulterine child's half share until 2001; Japan half a share until 2013;
 *                  the US: from the mother only, until Trimble v. Gordon (1977).
 *   Daughters      India: nothing beside a son in the joint family before the Hindu Succession Act
 *                  1956, equal coparceners from 2005; China: sons only under the Qing code, equal
 *                  under the Republic's Civil Code (1931), the PRC and its Succession Law (1985);
 *                  Japan: the eldest son took the household (katoku) under the Meiji Code until
 *                  1947; Korea: the eldest son's extra half share until 1991.
 *   Titles         a British peerage runs to heirs male: with no son it goes to a cousin in the
 *                  male line (the Succession to the Crown Act 2013 changed only the Crown); Spanish
 *                  titles pass to the eldest child, daughters too, from 2006.
 *
 * Money: thresholds are written in years of average pay of their day, so a band set in 1894
 * pounds keeps its weight against an estate in this game's money. Approximation throughout: the
 * schedules are compressed to a handful of bands, and the average wage behind each is a round
 * figure for the regime's middle years (noted per regime).
 *
 * Its own random stream; one prompt (handing the estate on before the duty falls).
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { todayScale } from '../economy/EraEconomy.js';
import { successionLaw } from '../world/SuccessionLaw.js';
import { living, livingChildren, spouseOf, ageOf, byId, clampRel } from './People.js';
import { REGIONS } from '../life/Regions.js';
import { TRADITIONS } from '../community/Religions.js';

/** A year's average pay today in game money (2018 dollars; the era and country scale it). Approximation. */
export const AVG_PAY_TODAY = 55000;
const cc = (state) => state?.character?.countryId ?? 'US';
const regionState = (state) => REGIONS[state?.character?.regionId]?.state ?? null;
/** One "year of average pay" in this life's money, here and now. */
export const payYear = (state) => AVG_PAY_TODAY * todayScale(state);

const lrng = (state) => {
  state.inheritLaw ??= {};
  state.inheritLaw.seed = ((state.inheritLaw.seed ?? (((state.world?.seed ?? 5) * 2246822519) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(state.inheritLaw.seed);
};

/* ------------------------------------------------------------------ */
/* Death duties                                                        */
/* ------------------------------------------------------------------ */

/**
 * [from, until) regimes. Bands in years of average pay.
 *   slab      [threshold, rate]: the rate of the highest band reached falls on the WHOLE estate
 *             (Britain's estate duty worked so); otherwise marginal [upper, rate] above `ex`.
 *   ex        exempt amount (years of pay); spouse 'taxed' | 'half' (half deductible) | 'exempt';
 *   perHeir   taxed on each heir's share (the civil-law inheritance taxes);
 *   none      a note: no death duty then.
 */
const GB_RULES = [
  // Finance Act 1894 (Harcourt). Average pay about £55. Bands £100…£1m.
  { from: 1800, until: 1894, name: 'Probate, legacy and succession duty', ex: 2, bands: [[Infinity, 0.02]], spouse: 'taxed', note: 'Children paid 1% legacy duty (1% succession duty on land from 1853) and probate duty on the personal estate. Approximation: one flat 2%.' },
  { from: 1894, until: 1909, name: 'Estate duty (Harcourt, 1894)', slab: true, ex: 2, bands: [[2, 0.01], [9, 0.02], [18, 0.03], [180, 0.04], [450, 0.045], [900, 0.05], [1800, 0.06], [4500, 0.065], [9000, 0.07], [18000, 0.08]], spouse: 'taxed' },
  // The People's Budget: higher rates above £5,000, 15% over £1m. Average pay about £65.
  { from: 1909, until: 1914, name: 'Estate duty', slab: true, ex: 1.5, bands: [[1.5, 0.01], [8, 0.02], [15, 0.03], [77, 0.04], [154, 0.05], [300, 0.06], [770, 0.07], [1540, 0.08], [2300, 0.1], [7700, 0.12], [15400, 0.15]], spouse: 'taxed' },
  { from: 1914, until: 1919, name: 'Estate duty', slab: true, ex: 1.3, bands: [[1.3, 0.01], [7, 0.02], [13, 0.03], [67, 0.04], [133, 0.06], [400, 0.08], [1330, 0.1], [2000, 0.12], [6700, 0.16], [13300, 0.2]], spouse: 'taxed' },
  // 40% over £2m (1919), 50% (1930), 65% (1940). Average pay about £160, then £220.
  { from: 1919, until: 1930, name: 'Estate duty', slab: true, ex: 0.6, bands: [[0.6, 0.01], [6, 0.02], [31, 0.04], [62, 0.06], [310, 0.12], [625, 0.16], [1560, 0.22], [3100, 0.28], [6250, 0.34], [12500, 0.4]], spouse: 'taxed' },
  { from: 1930, until: 1940, name: 'Estate duty', slab: true, ex: 0.6, bands: [[0.6, 0.01], [6, 0.02], [31, 0.04], [62, 0.07], [310, 0.14], [625, 0.2], [1560, 0.28], [3100, 0.35], [6250, 0.42], [12500, 0.5]], spouse: 'taxed' },
  { from: 1940, until: 1946, name: 'Estate duty', slab: true, ex: 0.45, bands: [[0.45, 0.01], [4.5, 0.02], [23, 0.05], [45, 0.08], [230, 0.17], [450, 0.24], [1130, 0.33], [2300, 0.43], [4500, 0.53], [9000, 0.65]], spouse: 'taxed' },
  // Dalton (1946): nothing below £2,000, 75% over £1m. Cripps (1949): 80%. Average pay £300, £450, £1,000.
  { from: 1946, until: 1949, name: 'Estate duty', slab: true, ex: 6.7, bands: [[6.7, 0.01], [33, 0.08], [170, 0.2], [330, 0.3], [830, 0.45], [1700, 0.6], [3300, 0.75]], spouse: 'taxed' },
  { from: 1949, until: 1962, name: 'Estate duty', slab: true, ex: 6, bands: [[6, 0.01], [22, 0.08], [110, 0.25], [220, 0.35], [560, 0.5], [1100, 0.65], [2200, 0.8]], spouse: 'taxed' },
  { from: 1962, until: 1975, name: 'Estate duty', slab: true, ex: 8, bands: [[8, 0.01], [20, 0.1], [50, 0.25], [100, 0.35], [250, 0.5], [500, 0.65], [1000, 0.8]], spouse: 'taxed', note: 'Approximation: the £15,000 spouse relief of 1972 is left out.' },
  // Capital transfer tax (deaths from 13 March 1975): spouses exempt; 75% top, 60% from 1984. Average pay £3,500–£8,000.
  { from: 1975, until: 1984, name: 'Capital transfer tax', ex: 5, bands: [[8, 0.1], [15, 0.2], [35, 0.3], [65, 0.4], [155, 0.5], [305, 0.6], [575, 0.7], [Infinity, 0.75]], spouse: 'exempt' },
  { from: 1984, until: 1988, name: 'Capital transfer tax', ex: 7, bands: [[12, 0.3], [22, 0.35], [32, 0.4], [47, 0.45], [67, 0.5], [Infinity, 0.6]], spouse: 'exempt', renamed: [1986, 'Inheritance tax (1986)'] },
];
// After 1988 the single 40% rate of today's inheritance tax (CountryLaw) applies.

const US_RULES = [
  { from: 1800, until: 1916, none: 'No federal estate tax (only brief war-time levies in 1862–70 and 1898–1902); some states taxed inheritances lightly.' },
  // Revenue Act 1916: $50,000 exempt, 1% to 10% over $5m. Average pay about $750.
  { from: 1916, until: 1917, name: 'Federal estate tax (1916)', ex: 67, bands: [[67, 0.01], [200, 0.02], [333, 0.03], [600, 0.04], [1330, 0.05], [2660, 0.06], [4000, 0.07], [5300, 0.08], [6700, 0.09], [Infinity, 0.1]], spouse: 'taxed', charity: 1918 },
  { from: 1917, until: 1924, name: 'Federal estate tax', ex: 45, bands: [[45, 0.02], [140, 0.04], [450, 0.08], [900, 0.12], [2700, 0.15], [4500, 0.18], [9000, 0.22], [Infinity, 0.25]], spouse: 'taxed', charity: 1918 },
  { from: 1924, until: 1926, name: 'Federal estate tax', ex: 38, bands: [[40, 0.01], [190, 0.05], [770, 0.12], [1500, 0.2], [3800, 0.3], [7700, 0.35], [Infinity, 0.4]], spouse: 'taxed', charity: 1918 },
  { from: 1926, until: 1932, name: 'Federal estate tax', ex: 74, bands: [[37, 0.01], [185, 0.03], [740, 0.07], [1850, 0.12], [3700, 0.15], [7400, 0.18], [Infinity, 0.2]], spouse: 'taxed', charity: 1918 },
  { from: 1932, until: 1934, name: 'Federal estate tax', ex: 45, bands: [[9, 0.01], [90, 0.07], [450, 0.15], [900, 0.22], [2700, 0.3], [4500, 0.37], [9100, 0.42], [Infinity, 0.45]], spouse: 'taxed', charity: 1918 },
  { from: 1934, until: 1935, name: 'Federal estate tax', ex: 45, bands: [[9, 0.01], [90, 0.08], [450, 0.18], [900, 0.27], [2700, 0.37], [4500, 0.45], [9100, 0.53], [Infinity, 0.6]], spouse: 'taxed', charity: 1918 },
  { from: 1935, until: 1942, name: 'Federal estate tax', ex: 33, bands: [[9, 0.02], [90, 0.1], [450, 0.22], [900, 0.3], [2700, 0.4], [4500, 0.5], [8300, 0.6], [42000, 0.67], [Infinity, 0.7]], spouse: 'taxed', charity: 1918 },
  // $60,000 exempt, 77% over $10m (1942–1976). Average pay about $2,500, then $6,000. Marital deduction (half) from 1948.
  { from: 1942, until: 1955, name: 'Federal estate tax', ex: 24, bands: [[2, 0.03], [8, 0.11], [40, 0.3], [100, 0.35], [400, 0.53], [1000, 0.63], [2000, 0.69], [4000, 0.74], [Infinity, 0.77]], spouse: (y) => (y >= 1948 ? 'half' : 'taxed'), charity: 1918 },
  { from: 1955, until: 1977, name: 'Federal estate tax', ex: 10, bands: [[0.8, 0.03], [3.5, 0.11], [17, 0.3], [40, 0.35], [170, 0.53], [420, 0.63], [830, 0.69], [1670, 0.74], [Infinity, 0.77]], spouse: 'half', charity: 1918 },
  // Tax Reform Act 1976: one unified scale, 70% over $5m. ERTA 1981: unlimited marital deduction, 55% top by 1984.
  { from: 1977, until: 1982, name: 'Federal estate tax', ex: 12, bands: [[8, 0.3], [20, 0.34], [45, 0.39], [85, 0.45], [210, 0.53], [420, 0.65], [Infinity, 0.7]], spouse: 'half', charity: 1918 },
  { from: 1982, until: 1987, name: 'Federal estate tax', ex: 25, bands: [[8, 0.34], [30, 0.39], [70, 0.45], [130, 0.5], [Infinity, 0.55]], spouse: 'exempt', charity: 1918, note: 'Approximation: the top rate fell from 65% (1982) to 55% (1984).' },
  { from: 1987, until: 2002, name: 'Federal estate tax', ex: 27, bands: [[10, 0.39], [25, 0.43], [45, 0.45], [60, 0.49], [85, 0.53], [Infinity, 0.55]], spouse: 'exempt', charity: 1918 },
  { from: 2002, until: 2006, name: 'Federal estate tax', ex: 32, bands: [[20, 0.41], [Infinity, 0.47]], spouse: 'exempt', charity: 1918 },
  { from: 2006, until: 2010, name: 'Federal estate tax', ex: 65, bands: [[Infinity, 0.45]], spouse: 'exempt', charity: 1918 },
  { from: 2010, until: 2011, none: 'No federal estate tax in 2010: it was repealed for that one year (heirs took over the dead person\'s cost basis instead).' },
  { from: 2011, until: 2013, name: 'Federal estate tax', ex: 120, bands: [[Infinity, 0.35]], spouse: 'exempt', charity: 1918 },
  { from: 2013, until: 2018, name: 'Federal estate tax', ex: 118, bands: [[Infinity, 0.4]], spouse: 'exempt', charity: 1918 },
];

const RULES = {
  GB: GB_RULES,
  // Ireland kept the British duties until independence (its own estate duty ran to 1975; not modelled).
  IE: GB_RULES.filter((r) => r.from < 1923).map((r) => ({ ...r, until: Math.min(r.until, 1923) })),
  US: US_RULES,
  AU: [
    { from: 1800, until: 1914, name: 'Probate and succession duty (colonial, then state)', ex: 2, bands: [[50, 0.02], [500, 0.05], [Infinity, 0.1]], spouse: 'half' },
    // Approximation: the Commonwealth's duty (top 27.9%) and the states' together.
    { from: 1914, until: 1979, name: 'Estate duty (Commonwealth and state)', ex: 5, bands: [[20, 0.1], [100, 0.2], [500, 0.3], [Infinity, 0.35]], spouse: (y) => (y >= 1977 ? 'exempt' : 'half') },
    { from: 1979, until: PRESENT + 1, none: 'Commonwealth estate and gift duty was abolished in 1979; the states had all followed by 1982.' },
  ],
  CA: [
    { from: 1800, until: 1892, none: 'No succession duty yet (Ontario and Quebec brought theirs in 1892).' },
    { from: 1892, until: 1941, name: 'Provincial succession duty', ex: 3, bands: [[100, 0.03], [1000, 0.08], [Infinity, 0.15]], spouse: 'half' },
    { from: 1941, until: 1972, name: 'Dominion succession duty, then the federal estate tax (1958)', ex: 6, bands: [[10, 0.1], [50, 0.2], [200, 0.35], [1000, 0.45], [Infinity, 0.54]], spouse: (y) => (y >= 1968 ? 'exempt' : 'half') },
    { from: 1972, until: PRESENT + 1, none: 'The federal estate tax ended in 1972: capital gains are taxed at death instead (Ontario\'s succession duty ran to 1979, Quebec\'s to 1985).' },
  ],
  NZ: [
    { from: 1800, until: 1866, none: 'No estate duty yet (the Deceased Persons\' Estates Duties Act came in 1866).' },
    { from: 1866, until: 1909, name: 'Estate duty', ex: 3, bands: [[50, 0.02], [500, 0.05], [Infinity, 0.1]], spouse: 'half' },
    { from: 1909, until: 1993, name: 'Estate duty', ex: 5, bands: [[20, 0.1], [100, 0.25], [500, 0.35], [Infinity, 0.4]], spouse: 'half' },
    { from: 1993, until: PRESENT + 1, none: 'Estate duty was abolished for deaths from 17 December 1992.' },
  ],
  IN: [
    { from: 1800, until: 1953, none: 'No estate duty: only court fees on probate. A Hindu joint family\'s property passed to the surviving coparceners by survivorship.' },
    // Estate Duty Act 1953: top 85% (over Rs 20 lakh). Approximation of the bands.
    { from: 1953, until: 1985, name: 'Estate duty (Estate Duty Act 1953)', ex: 25, bands: [[25, 0.075], [75, 0.15], [200, 0.3], [500, 0.5], [Infinity, 0.85]], spouse: 'taxed' },
    { from: 1985, until: PRESENT + 1, none: 'India abolished estate duty in 1985.' },
  ],
  SE: [
    { from: 1800, until: 1914, name: 'Arvsskatt (inheritance stamp duty)', perHeir: true, ex: 1, bands: [[Infinity, 0.01]], spouse: 'half' },
    { from: 1914, until: 1948, name: 'Arvsskatt', perHeir: true, ex: 2, bands: [[20, 0.03], [100, 0.08], [500, 0.15], [Infinity, 0.2]], spouse: 'half' },
    { from: 1948, until: 2005, name: 'Arvsskatt', perHeir: true, ex: 2, bands: [[10, 0.1], [40, 0.2], [Infinity, 0.3]], spouse: 'half', note: 'Approximation: the estate tax (kvarlåtenskapsskatt) of 1948–58 is left out.' },
    { from: 2005, until: PRESENT + 1, none: 'Sweden abolished inheritance and gift tax in 2004 (for deaths from 17 December 2004).' },
  ],
  DE: [
    { from: 1800, until: 1906, name: 'State inheritance tax (children and spouses exempt)', perHeir: true, family: 0, ex: 1, bands: [[Infinity, 0.04]], spouse: 'exempt' },
    { from: 1906, until: 1919, name: 'Reich inheritance tax of 1906 (children and spouses exempt)', perHeir: true, family: 0, ex: 1, bands: [[Infinity, 0.04]], spouse: 'exempt' },
    { from: 1919, until: 1974, name: 'Erbschaftsteuer (since 1919 on children too)', perHeir: true, ex: 3, bands: [[10, 0.02], [50, 0.05], [200, 0.1], [1000, 0.2], [Infinity, 0.3]], spouse: 'half' },
    { from: 1974, until: 2018, name: 'Erbschaftsteuer (ErbStG 1974)', perHeir: true, ex: 5, bands: [[3, 0.03], [10, 0.07], [50, 0.11], [200, 0.15], [1000, 0.25], [Infinity, 0.35]], spouse: 'half', note: 'Approximation: the top rate for children was cut to 30% in 1996.' },
  ],
  JP: [
    { from: 1800, until: 1905, none: 'No inheritance tax until 1905, when one was brought in to pay for the war with Russia.' },
    { from: 1905, until: 1950, name: 'Inheritance tax (sōzokuzei, 1905)', ex: 2, bands: [[50, 0.012], [500, 0.05], [Infinity, 0.14]], spouse: 'half' },
    // The Shoup reforms: a 90% top rate (1950–53).
    { from: 1950, until: 1953, name: 'Inheritance tax (Shoup reform)', perHeir: true, ex: 5, bands: [[5, 0.25], [20, 0.4], [100, 0.6], [500, 0.8], [Infinity, 0.9]], spouse: 'half' },
    { from: 1953, until: 1988, name: 'Inheritance tax (sōzokuzei)', perHeir: true, ex: 8, bands: [[5, 0.1], [20, 0.25], [100, 0.45], [500, 0.6], [Infinity, 0.7]], spouse: 'half' },
    { from: 1988, until: 2003, name: 'Inheritance tax (sōzokuzei)', perHeir: true, ex: 10, bands: [[5, 0.1], [20, 0.3], [100, 0.5], [Infinity, 0.7]], spouse: 'half', note: 'Approximation: the 75% top rate of 1988–93 is folded into 70%.' },
    { from: 2003, until: 2015, name: 'Inheritance tax (sōzokuzei)', perHeir: true, ex: 12, bands: [[5, 0.15], [20, 0.3], [60, 0.4], [Infinity, 0.5]], spouse: 'half' },
  ],
  FR: [
    // The law of 22 frimaire an VII (1798): 1% in the direct line.
    { from: 1800, until: 1901, name: 'Droits de mutation par décès (1% in the direct line)', perHeir: true, ex: 0, bands: [[Infinity, 0.01]], spouse: 'half' },
    { from: 1901, until: 1918, name: 'Droits de succession (progressive from 1901)', perHeir: true, ex: 0, bands: [[1, 0.01], [50, 0.015], [500, 0.02], [Infinity, 0.025]], spouse: 'half' },
    { from: 1918, until: 1952, name: 'Droits de succession', perHeir: true, ex: 1, bands: [[10, 0.03], [100, 0.08], [1000, 0.15], [Infinity, 0.25]], spouse: 'half', note: 'Approximation: the inter-war schedules are compressed.' },
    { from: 1952, until: 1983, name: 'Droits de succession', perHeir: true, ex: 3, bands: [[3, 0.05], [10, 0.1], [30, 0.15], [Infinity, 0.2]], spouse: 'half' },
    // The surviving spouse was exempted by the loi TEPA (August 2007).
    { from: 1983, until: 2011, name: 'Droits de succession', perHeir: true, ex: 3, bands: [[1, 0.05], [3, 0.1], [5, 0.15], [30, 0.2], [50, 0.3], [100, 0.35], [Infinity, 0.4]], spouse: (y) => (y >= 2007 ? 'exempt' : 'half') },
  ],
};

/** The death-duty regime here and now, or null where today's law (world/CountryLaw.js) applies. */
export function dutyRegime(state, country = cc(state)) {
  const y = yearNow(state);
  if (!state?.era || y >= PRESENT) return null;
  const r = (RULES[country] ?? []).find((x) => y >= x.from && y < x.until);
  if (!r) return null;
  const spouse = typeof r.spouse === 'function' ? r.spouse(y) : r.spouse;
  const name = r.renamed && y >= r.renamed[0] ? r.renamed[1] : r.name;
  return { ...r, name, spouse, year: y };
}

function bandTax(r, amount) {
  if (amount <= 0) return 0;
  if (r.slab) {
    if (amount < r.ex) return 0;
    let rate = 0;
    for (const [at, k] of r.bands) if (amount >= at) rate = k;
    return amount * rate;
  }
  let tax = 0;
  let lower = 0;
  const over = Math.max(0, amount - r.ex);
  for (const [upper, rate] of r.bands) {
    if (over <= lower) break;
    tax += (Math.min(over, upper) - lower) * rate;
    lower = upper;
  }
  return tax;
}

/** The top rate of the regime (for the card and the prompt). */
export const topRate = (r) => (r?.bands ? r.bands.at(-1)[1] : 0);

/** Look-back for gifts: a gift made fewer than this many years before death is taxed as part of the estate. */
export function giftLookback(state, country = cc(state)) {
  const y = yearNow(state);
  if (country === 'GB' || country === 'IE') return y < 1894 ? 0 : y < 1910 ? 1 : y < 1946 ? 3 : y < 1968 ? 5 : y < 1975 ? 7 : y < 1986 ? 10 : 7;
  if (country === 'US') return y < 1916 ? 0 : y < 1950 ? 2 : y < 1982 ? 3 : 0;
  if (country === 'AU' || country === 'NZ' || country === 'CA') return dutyRegime(state, country)?.bands ? 3 : 0;
  return dutyRegime(state, country)?.bands ? 3 : 0;
}

/** Whether settling money on a discretionary or generation-skipping trust took it out of the duty. */
export function trustShelters(state, country = cc(state)) {
  const y = yearNow(state);
  if (country === 'GB' || country === 'IE') return y < 1969;
  if (country === 'US') return y >= 1916 && y < 1976;
  return false;
}

/**
 * The death duty of its day on an estate: { total, name, note } or null (today's law applies).
 * `gross` is the taxable estate in game money; `spouseShare` and `charityShare` the parts left
 * to the spouse and to charity; `heirs` the number of other heirs (for per-heir taxes); `gifts`
 * whether gifts inside the look-back are added back (EstatePlanning's giftLog).
 */
export function historicDeathDuty(state, gross, { spouseShare = 0, charityShare = 0, heirs = 1, gifts = true } = {}) {
  const r = dutyRegime(state);
  if (!r) return null;
  if (r.none) return { total: 0, federal: 0, state: 0, name: null, note: r.none };
  const unit = payYear(state);
  if (!(unit > 0)) return null;
  // Gifts made within the look-back come back into the estate for the tax.
  const back = gifts ? clawedBack(state) : 0;
  const base = Math.max(0, gross) + back;
  const charityFree = r.charity == null || r.year >= r.charity ? charityShare : 0;
  const spouseFree = r.spouse === 'exempt' ? spouseShare : r.spouse === 'half' ? spouseShare / 2 : 0;
  const taxedShare = Math.max(0, 1 - spouseFree - charityFree);
  let total;
  if (r.family === 0) total = 0;
  else if (r.slab) {
    // Estate duty: the rate is set by the size of the whole estate, then charged on what is taxed.
    const years = base / unit;
    total = (bandTax(r, years) / Math.max(years, 1e-9)) * base * taxedShare;
  } else if (r.perHeir) {
    const n = Math.max(1, heirs);
    total = bandTax(r, (base * taxedShare) / n / unit) * unit * n;
  } else total = bandTax(r, (base * taxedShare) / unit) * unit;
  total = Math.round(Math.max(0, total));
  return { total, federal: total, state: 0, name: r.name, note: r.note ?? null, clawedBack: back };
}

/** Gifts (EstatePlanning's giftLog) inside the look-back, less what a sheltering trust took out. */
function clawedBack(state) {
  if (!state.people?.plan) return 0;
  const look = giftLookback(state);
  const age = state.character?.age ?? 0;
  return (state.people?.plan?.giftLog ?? []).filter((g) => !(g.trust && trustShelters(state)) && age - g.age < look).reduce((a, g) => a + g.amount, 0);
}

/** Duty on a parent's estate (what you inherit): the whole of it passing to the children. */
export const dutyOnParents = (state, gross, heirs) => historicDeathDuty(state, gross, { heirs, gifts: false });

/* ------------------------------------------------------------------ */
/* Heirs: the widow, children born outside marriage, daughters         */
/* ------------------------------------------------------------------ */

const COMMUNITY_PROPERTY = { CA: 1850, TX: 1845, AZ: 1912, NV: 1864, NM: 1912, LA: 1812, WA: 1889, ID: 1890, WI: 1986 };

/** What a surviving spouse is owed whatever the will says: { floor, name } or null. */
export function spouseRight(state) {
  const law = successionLaw(state);
  const c = cc(state);
  const y = yearNow(state);
  const region = regionState(state);
  if (c === 'GB' && region === 'GB-SCT') return { floor: livingChildren(state).length ? 1 / 3 : 1 / 2, name: 'jus relictae / jus relicti (Scots legal rights)', approx: true };
  if (law.family !== 'common') return null;
  if (c === 'US') {
    const cp = COMMUNITY_PROPERTY[region];
    if (cp && y >= cp) return { floor: 0.5, name: 'community property (half is the spouse\'s already)' };
    return { floor: 1 / 3, name: y < 1930 ? 'dower or curtesy' : 'the elective share' };
  }
  if (c === 'GB') return y < 1834 ? { floor: 0.2, name: 'dower (a third of the land, for life)' } : y >= 1938 ? { floor: 0.25, name: 'family provision (Inheritance (Family Provision) Act 1938)' } : null;
  if (c === 'IE') return y < 1834 ? { floor: 0.2, name: 'dower' } : y >= 1967 ? { floor: livingChildren(state).length ? 1 / 3 : 1 / 2, name: 'the legal right share (Succession Act 1965)' } : null;
  if (c === 'NZ') return y >= 1900 ? { floor: 0.25, name: 'family maintenance (Testator\'s Family Maintenance Act 1900)' } : null;
  if (c === 'AU') return y >= 1916 ? { floor: 0.25, name: 'family provision (testator\'s family maintenance acts)' } : null;
  if (c === 'CA') return y < 1920 ? { floor: 0.2, name: 'dower' } : { floor: 0.25, name: 'dependants\' relief' };
  return null;
}

/** Scotland's legitim: the children's third (a half with no spouse) of the moveable estate. */
export function legitim(state) {
  if (cc(state) !== 'GB' || regionState(state) !== 'GB-SCT') return 0;
  return spouseOf(state) ? 1 / 3 : 1 / 2;
}

/**
 * A child born outside marriage, against a child born in it (1 = equal, 0 = nothing).
 * `fromMother`: whether the dead parent is the child's mother. `adulterine`: born while the
 * parent was married to someone else.
 */
export function outsideShare(country, y, { fromMother = false, adulterine = false, islamic = false } = {}) {
  if (islamic) return fromMother ? 1 : 0;
  if (country === 'GB') return y >= 1970 ? 1 : fromMother && y >= 1927 ? 1 : 0;
  if (country === 'IE') return y >= 1988 ? 1 : 0;
  if (country === 'FR') return adulterine ? (y >= 2002 ? 1 : y >= 1972 ? 0.5 : 0) : y >= 1972 ? 1 : y >= 1896 ? 0.5 : 0;
  if (country === 'DE') return fromMother || y >= 1970 ? 1 : 0;
  if (country === 'JP') return y >= 2013 ? 1 : 0.5;
  if (country === 'PH') return 0.5;
  if (country === 'US') return fromMother || y >= 1977 ? 1 : 0;
  // Approximation: elsewhere, from the mother always and from the father once the 1970s reforms came.
  return fromMother || y >= 1975 ? 1 : 0;
}

const isMuslim = (state) => TRADITIONS[state.community?.faith?.traditionId ?? state.community?.upbringing]?.group === 'Muslim';

/**
 * How the law weighs a child in an intestate (or, for the household, any) estate: a weight per
 * child, or null to leave the shares alone. `kids` are { id, gender, age }.
 */
export function lineWeights(state, kids, { intestate = true } = {}) {
  const c = cc(state);
  const y = yearNow(state);
  const sons = kids.filter((k) => k.gender === 'male');
  const eldestSon = [...sons].sort((a, b) => b.age - a.age)[0];
  if (!kids.length) return null;
  // Japan's Meiji Civil Code (1898–1947): the household and its property went to the household heir.
  if (c === 'JP' && y < 1947 && eldestSon) return { w: kids.map((k) => (k === eldestSon ? 1 : 0)), note: 'Under the household system (ie seido) the eldest son succeeded as head of the household and took its property (katoku sōzoku).' };
  if (!intestate) return null;
  if (c === 'IN') {
    if (isMuslim(state)) return { w: kids.map((k) => (k.gender === 'male' ? 2 : 1)), note: 'Under Muslim personal law (the Shariat Act 1937) a son took twice a daughter\'s share.' };
    if (y < 1956 && sons.length) return { w: kids.map((k) => (k.gender === 'male' ? 1 : 0)), note: 'Under Mitakshara law the sons, as coparceners of the joint family, took the property; daughters had a marriage portion.' };
    if (y < 2005 && sons.length) return { w: kids.map((k) => (k.gender === 'male' ? 1 : 0.75)), note: 'Under the Hindu Succession Act 1956 daughters shared their father\'s own property equally, but not the joint family\'s (until 2005). Approximation: three-quarters of a son\'s share.' };
    return null;
  }
  if (c === 'CN' && y < 1931 && sons.length) return { w: kids.map((k) => (k.gender === 'male' ? 1 : 0)), note: 'Under the Qing code the sons divided the family property equally; daughters had their dowries.' };
  if (c === 'KR' && eldestSon) {
    if (y < 1960) return { w: kids.map((k) => (k === eldestSon ? 2 : k.gender === 'male' ? 1 : 0)), note: 'By custom the eldest son, as heir to the ancestral rites, took the larger share; daughters little or nothing. Approximation.' };
    if (y < 1979) return { w: kids.map((k) => (k === eldestSon ? 1.5 : k.gender === 'male' ? 1 : 0.5)), note: 'The Civil Code of 1960: the eldest son (the household heir) took half as much again; a daughter half a son\'s share.' };
    if (y < 1991) return { w: kids.map((k) => (k === eldestSon ? 1.5 : 1)), note: 'The 1977 amendments: daughters equal to sons, but the household heir still took half as much again (until 1991).' };
  }
  return null;
}

/** Re-divide what goes to the children among them by weights (the total to the children is unchanged). */
function reweigh(shares, ids, weights) {
  const total = shares.filter((s) => ids.includes(s.to)).reduce((a, s) => a + s.share, 0);
  const wsum = weights.reduce((a, w) => a + w, 0);
  if (!(total > 0) || !(wsum > 0)) return shares;
  const rest = shares.filter((s) => !ids.includes(s.to));
  const kids = ids.map((id, i) => ({ ...(shares.find((s) => s.to === id) ?? { to: id }), share: (total * weights[i]) / wsum }));
  return [...rest, ...kids];
}

/** Raise one heir to a floor, cutting the others back pro rata. */
function floorFor(shares, id, floor, label) {
  const have = shares.filter((s) => s.to === id).reduce((a, s) => a + s.share, 0);
  if (have >= floor - 1e-9) return shares;
  const others = shares.filter((s) => s.to !== id);
  const otherTotal = others.reduce((a, s) => a + s.share, 0);
  if (!(otherTotal > 0)) return shares;
  const k = (otherTotal - (floor - have)) / otherTotal;
  return [...others.map((s) => ({ ...s, share: s.share * k })), { to: id, label, share: floor }];
}

/**
 * The player's estate: the will's shares (after Legacy's wishes and the reserve) adjusted for the
 * spouse's rights, Scotland's legitim, children born outside marriage and the law of the line.
 */
export function adjustShares(state, shares) {
  if (!shares?.length) return shares;
  const y = yearNow(state);
  const c = cc(state);
  const law = successionLaw(state);
  const intestate = !state.people?.will;
  const kids = livingChildren(state).filter((k) => k.relation === 'child');
  const fromMother = state.character?.gender === 'female';
  let out = shares;
  // Children born outside marriage, by the law of their day.
  const born = kids.filter((k) => out.some((s) => s.to === k.id));
  if (born.some((k) => k.bornOutside)) {
    const w = born.map((k) => (k.bornOutside ? outsideShare(c, y, { fromMother, adulterine: k.bornOutside === 'adulterine', islamic: law.family === 'islamic' }) : 1));
    if (w.some((x) => x < 1)) {
      // What an excluded child loses goes to the others (all of it to the next of kin if none are left).
      if (w.every((x) => x === 0)) {
        const lost = out.filter((s) => born.some((k) => k.id === s.to)).reduce((a, s) => a + s.share, 0);
        const rest = out.filter((s) => !born.some((k) => k.id === s.to));
        const restTotal = rest.reduce((a, s) => a + s.share, 0);
        if (restTotal > 0) out = rest.map((s) => ({ ...s, share: s.share + (s.share / restTotal) * lost }));
      } else out = reweigh(out, born.map((k) => k.id), born.map((k, i) => (out.find((s) => s.to === k.id)?.share ?? 0) * w[i]));
    }
  }
  // The law of the line: daughters, the eldest son, the household.
  if (law.family !== 'islamic') {
    const inShares = kids.filter((k) => out.some((s) => s.to === k.id));
    const line = lineWeights(state, inShares.map((k) => ({ id: k.id, gender: k.gender, age: ageOf(state, k) })), { intestate });
    if (line) out = reweigh(out, inShares.map((k) => k.id), line.w);
  }
  // A spouse cut out of the will is owed their part all the same.
  const spouse = spouseOf(state);
  const right = spouse && !intestate ? spouseRight(state) : null;
  if (right) out = floorFor(out, spouse.id, right.floor, `${spouse.firstName} ${spouse.lastName ?? ''}`.trim());
  // Scotland: the children's legitim.
  const lg = legitim(state);
  if (lg && kids.length && !intestate) {
    const toKids = out.filter((s) => kids.some((k) => k.id === s.to)).reduce((a, s) => a + s.share, 0);
    if (toKids < lg - 1e-9) for (const k of kids) out = floorFor(out, k.id, Math.max(lg / kids.length, out.filter((s) => s.to === k.id).reduce((a, s) => a + s.share, 0)), `${k.firstName} ${k.lastName ?? ''}`.trim());
  }
  return out.filter((s) => s.share > 1e-9);
}

/**
 * Your parents' estate (people/Succession.js): the law of the line on the children's shares.
 * `kids` are { id, gender, age } with 'you' among them. Returns { shares, note } (note null when untouched).
 */
export function parentLineShares(state, kids, shares) {
  const line = lineWeights(state, kids, { intestate: true });
  if (!line) return { shares, note: null };
  const wsum = line.w.reduce((a, w) => a + w, 0);
  if (!(wsum > 0)) return { shares, note: null };
  return { shares: kids.map((k, i) => ({ to: k.id, share: line.w[i] / wsum })), note: line.note };
}

/** Who takes a hereditary title: the eldest son; a daughter only where the patent or the law allows. */
export function titleHeir(peerage, kids, year) {
  const sons = kids.filter((k) => k.gender === 'male');
  const country = peerage?.cc ?? 'GB';
  // Ley 33/2006: Spanish noble titles to the eldest child regardless of sex.
  if (country === 'ES' && year >= 2006) return kids[0] ?? null;
  if (peerage?.kind === 'royal') return sons[0] ?? kids[0] ?? null;
  if (sons[0]) return sons[0];
  // Approximation: a few old Scottish peerages and baronies by writ can pass through a daughter.
  return peerage?.femaleLine ? kids[0] ?? null : null;
}

/* ------------------------------------------------------------------ */
/* The card's lines                                                    */
/* ------------------------------------------------------------------ */

/** Plain lines on the law here and now, for the Title & Inheritance card. */
export function inheritanceLawLines(state) {
  const lines = [];
  const r = dutyRegime(state);
  const unit = payYear(state);
  if (r?.none) lines.push(r.none);
  else if (r?.bands) {
    const from = Math.round(r.ex * unit);
    lines.push(`${r.name}: from ${r.ex ? `about $${from.toLocaleString()}` : 'the first dollar'}, rising to ${Math.round(topRate(r) * 100)}% on the largest estates${r.slab ? ' (one rate on the whole estate, set by its size)' : r.perHeir ? ' (on each heir\'s share)' : ''}. ${r.spouse === 'exempt' ? 'What you leave your spouse is free of it.' : r.spouse === 'half' ? 'Half of what you leave your spouse is free of it.' : 'Your spouse\'s share is taxed like anyone\'s.'}`);
    const look = giftLookback(state);
    if (look) lines.push(`A gift escapes the duty only if you live ${look} year${look > 1 ? 's' : ''} after making it.${trustShelters(state) ? ' Money settled on a discretionary trust escapes it now.' : ''}`);
  }
  const right = spouseRight(state);
  if (right && spouseOf(state)) lines.push(`Your spouse is owed ${right.floor === 0.5 ? 'half' : right.floor >= 0.33 ? 'a third' : 'a share'} of your estate whatever your will says: ${right.name}.`);
  if (legitim(state) && livingChildren(state).length) lines.push('Your children are owed their legitim (Scots law): a third of your moveable estate, a half if you leave no spouse.');
  const outside = livingChildren(state).filter((k) => k.bornOutside);
  if (outside.length) {
    const w = outsideShare(cc(state), yearNow(state), { fromMother: state.character.gender === 'female', adulterine: outside[0].bornOutside === 'adulterine', islamic: successionLaw(state).family === 'islamic' });
    lines.push(w >= 1 ? `${outside[0].firstName}, born outside marriage, inherits as your other children do.` : w > 0 ? `${outside[0].firstName}, born outside marriage, takes only part of a child's share under the law.` : `${outside[0].firstName}, born outside marriage, has no right to inherit from you in law.`);
  }
  const line = lineWeights(state, livingChildren(state).map((k) => ({ id: k.id, gender: k.gender, age: ageOf(state, k) })), { intestate: !state.people?.will });
  if (line) lines.push(line.note);
  if (state.character?.peerage?.kind === 'hereditary') {
    const heir = titleHeir(state.character.peerage, livingChildren(state), yearNow(state));
    lines.push(heir ? `Your title passes to ${heir.firstName}.` : 'With no son, your title will pass to the nearest heir male: a brother, a nephew or a cousin.');
  }
  // A baronetcy follows the same rule of heirs male (not a peerage: no seat goes with it).
  const bt = state.character?.baronetcy;
  if (bt) {
    const kids = livingChildren(state);
    const heir = kids.find((k) => k.gender === 'male') ?? (bt.remainder === 'heirsGeneral' ? kids[0] : null);
    lines.push(heir ? `Your baronetcy passes to ${heir.firstName}.` : 'With no son, your baronetcy passes to the nearest heir male of the line, or becomes extinct if there is none.');
  }
  return lines;
}

/* ------------------------------------------------------------------ */
/* The module                                                          */
/* ------------------------------------------------------------------ */

/** At a birth: was the child born outside marriage (and while you were married to someone else)? */
export function markBirth(state, child) {
  if (!child || child.relation !== 'child') return;
  const spouse = spouseOf(state);
  if (!spouse) child.bornOutside = 'natural';
  else if (child.otherParentId && child.otherParentId !== spouse.id) child.bornOutside = 'adulterine';
}

/** Hand the estate on before the duty falls: once, late in a wealthy life, where the duty was heavy. */
function dutyPlanning(ctx) {
  const { state } = ctx;
  const il = (state.inheritLaw ??= {});
  if (il.planned || state.character.age < 62 || state.character.age > 82) return;
  const r = dutyRegime(state);
  if (!r?.bands || topRate(r) < 0.3) return;
  const heir = living(state).filter((p) => p.relation === 'child' && ageOf(state, p) >= 18).sort((a, b) => ageOf(state, b) - ageOf(state, a))[0];
  const cash = Math.max(0, state.finances?.cash ?? 0);
  const est = historicDeathDuty(state, cash, { heirs: 1 });
  if (!heir || !est || est.total < cash * 0.15 || !lrng(state).chance(0.35)) return;
  il.planned = true;
  const look = giftLookback(state);
  const gift = Math.round(cash / 3);
  ctx.prompt({
    type: 'inheritLaw.planning', icon: '🏛️', title: 'Before the Duty Falls',
    text: `Your solicitor reckons ${r.name.toLowerCase()} would take about $${est.total.toLocaleString()} of your money as things stand. Give it away and the duty may not reach it${look ? `, if you live ${look} more year${look > 1 ? 's' : ''}` : ''}.`,
    data: { heirId: heir.id, gift },
    options: [
      { id: 'give', label: `🎁 Hand ${heir.firstName} a third now ($${gift.toLocaleString()})`, hint: look ? `Free of duty if you live ${look} years` : 'Out of the estate' },
      ...(trustShelters(state) ? [{ id: 'trust', label: '📜 Settle it on a discretionary trust for the family', hint: 'Lawyers\' fees; out of the duty\'s reach now' }] : []),
      { id: 'keep', label: '🗝️ Keep it: it is yours until you die' },
    ],
  });
}

export const InheritanceLawModule = {
  id: 'inheritLaw',
  order: 16.6,
  init(state) { state.inheritLaw ??= {}; },
  setup(engine) {
    engine.bus.on('people:born', ({ ctx, person, adopted }) => { if (!adopted && ctx?.state?.character) markBirth(ctx.state, person); });
  },
  onAgeUp(ctx) {
    if (!ctx.state.character.alive) return;
    dutyPlanning(ctx);
  },
  resolvers: {
    planning(ctx, data, optionId) {
      const { state } = ctx;
      const heir = byId(state, data.heirId);
      if (optionId === 'keep' || !heir?.alive) return ctx.log('You kept your money. The duty can take its share when it must.', '🗝️', 'info');
      const amount = Math.min(data.gift, Math.max(0, state.finances.cash));
      if (!(amount > 0)) return;
      const trust = optionId === 'trust';
      const fees = trust ? Math.round(amount * 0.03) : 0;
      ctx.spend(amount + fees, trust ? 'Settled on a family trust' : `Gift to ${heir.firstName}`);
      const plan = (state.people.plan ??= { trust: false, ilit: false, minorsTrust: false, beneficiary: null, exemptionUsed: 0, gifts: {}, giftedThisYear: {} });
      plan.gifts ??= {};
      plan.gifts[heir.id] = (plan.gifts[heir.id] ?? 0) + amount;
      (plan.giftLog ??= []).push({ age: state.character.age, amount, to: heir.id, trust });
      heir.relationship = clampRel((heir.relationship ?? 50) + 8);
      ctx.log(trust ? `Your lawyers settled $${amount.toLocaleString()} on a discretionary trust for the family. The duty cannot reach it.` : `You handed ${heir.firstName} $${amount.toLocaleString()}. ${giftLookback(state) ? `If you live ${giftLookback(state)} more years, the duty will never touch it.` : ''}`.trim(), trust ? '📜' : '🎁', 'good');
    },
  },
};
