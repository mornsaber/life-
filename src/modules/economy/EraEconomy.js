/**
 * The economy of the era: how far money went. Amounts in the game are in today's dollars; a
 * life lived in 1850 earns, spends and saves far fewer of them, because the world was poorer.
 * Each kind of money follows how rich the place was (GDP per head against today, from
 * HistoricalData) by its own elasticity, the same curve MoneyOfTheDay's price basket uses:
 *
 *   wage    a year's pay (0.55: a US wage in 1850 about a fifth of today's, in 1950 a half)
 *   living  everyday costs, services, fines, fees (0.5)
 *   house   a house (0.85: far cheaper then, though not against a wage)
 *   rent    a month's rent (0.7)
 *
 * Today (2018 on) everything is 1, so present-day lives and their tests are unchanged.
 */
import { yearNow, getEraState } from '../world/Eras.js';
import { demographyAt } from '../world/HistoricalData.js';
import { knob } from '../../core/Difficulty.js';

export const ERA_ELASTICITY = { wage: 0.55, living: 0.5, house: 0.85, rent: 0.7 };
const BASE_YEAR = 2018;

/** GDP per head now against BASE_YEAR, for this place (1 today, about 0.05 for the US in 1850). */
export function eraRichness(state, country = state?.character?.countryId ?? 'US') {
  if (!state?.character) return 1;
  const y = yearNow(state);
  if (y >= BASE_YEAR) return 1;
  const then = demographyAt(country, y)?.gdp;
  const now = demographyAt(country, BASE_YEAR)?.gdp;
  if (!then || !now) return 1;
  return Math.min(1, Math.max(0.02, then / now));
}

/** How far this kind of money was scaled in this life's year and place. */
export function eraScale(state, kind = 'living') {
  const r = eraRichness(state);
  return r >= 1 ? 1 : r ** (ERA_ELASTICITY[kind] ?? 0.5);
}

/**
 * How rich the country is against the US in the year being lived (GDP per head at purchasing-power
 * parity, world/HistoricalData.js, 1900 to 2018; later years keep 2018's), by an elasticity of
 * 0.65. The city's market level counts only within the country (career/PayGrades.js). Without it a
 * cook in Lucknow earned what a cook in Ohio does. With it, pay today is about 0.9 of America's in
 * Germany, 0.8 in Japan, 0.45 in Mexico and 0.24 in India; and it follows each country's own
 * history: Korea at about a fifth of American pay in 1960 and two-thirds today, Hong Kong and
 * Singapore rising, Argentina falling back. Services priced at the local wage level follow it too
 * (Countries.priceLevel).
 */
const COUNTRY_E = 0.65;
const COUNTRY_CACHE = {};
/**
 * GDP-per-head ratios to the US where the demography series is wrong: Hong Kong's follows mainland
 * China's until 2000 (Maddison-style approximations: a fifth of America's before the war, half by
 * 1980, three-quarters by 1990).
 */
const RATIO_FIX = { HK: [[1900, 0.2], [1950, 0.22], [1960, 0.25], [1970, 0.37], [1980, 0.53], [1990, 0.73], [2000, 0.76], [2018, 0.89]] };
function gdpRatio(country, y) {
  const fix = RATIO_FIX[country];
  if (fix) {
    const i = Math.max(0, fix.findIndex(([fy], j) => fy <= y && (fix[j + 1]?.[0] ?? Infinity) > y));
    const [y0, r0] = fix[i];
    const [y1, r1] = fix[i + 1] ?? fix[i];
    return y1 === y0 ? r0 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  const here = demographyAt(country, y)?.gdp;
  const us = demographyAt('US', y)?.gdp;
  return here && us ? here / us : null;
}
export function countryWageFactor(state, country = state?.character?.countryId ?? 'US', year = null) {
  if (!country || country === 'US') return 1;
  const era = state ?? getEraState();
  const y = Math.round(Math.min(BASE_YEAR, Math.max(1900, year ?? (era?.character ? yearNow(era) : BASE_YEAR))));
  const k = `${country}|${y}`;
  if (COUNTRY_CACHE[k] == null) {
    const r = gdpRatio(country, y);
    COUNTRY_CACHE[k] = r ? Math.min(1.25, Math.max(0.06, r ** COUNTRY_E)) : 1;
  }
  return COUNTRY_CACHE[k];
}

/**
 * The one scale for money that is pay: a fixed amount written in today's American dollars (an
 * allowance, overtime per arrest, an office's salary, a tip, a stipend) priced as a salary is, for the
 * era, the country's wage level and the difficulty. recalcSalary applies the same three factors.
 */
export function wageScale(state) {
  if (!state?.character) return 1;
  return eraScale(state, 'wage') * countryWageFactor(state) * knob(state, 'income');
}

/**
 * A sum written in today's dollars, priced for the era and the country but not the difficulty:
 * ctx.today() (core/Engine.js). A bill shouldn't get cheaper on Brutal because pay is lower there.
 */
export function todayScale(state) {
  if (!state?.character) return 1;
  return eraScale(state, 'wage') * countryWageFactor(state);
}

/** "$25,000" today as the sum it was then and there, rounded the way a person would say it (prompt hints). */
export function eraSum(n, state = getEraState()) {
  const v = n * (state ? wageScale(state) : 1);
  const r = v < 20 ? Math.max(1, Math.round(v)) : v < 1000 ? Math.round(v / 10) * 10 : v < 10000 ? Math.round(v / 100) * 100 : Math.round(v / 1000) * 1000;
  return `$${r.toLocaleString('en-US')}`;
}
