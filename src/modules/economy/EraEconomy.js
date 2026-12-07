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
 * How rich the country is against the US (GDP per head at purchasing-power parity, 2018), by an
 * elasticity of 0.65: wages there are the city's price level times this. Without it a cook in
 * Lucknow earned what a cook in Ohio does, in real terms. With it, pay is about 0.8 of America's
 * in Germany, 0.55 in Japan, 0.23 in Brazil, 0.1 in Mexico and 0.05 in India, roughly the real
 * nominal ratios. Services priced at the local wage level follow it too (Countries.priceLevel).
 */
const COUNTRY_E = 0.65;
const COUNTRY_CACHE = {};
export function countryWageFactor(state, country = state?.character?.countryId ?? 'US') {
  if (!country || country === 'US') return 1;
  if (COUNTRY_CACHE[country] == null) {
    const here = demographyAt(country, BASE_YEAR)?.gdp;
    const us = demographyAt('US', BASE_YEAR)?.gdp;
    COUNTRY_CACHE[country] = here && us ? Math.min(1.25, Math.max(0.06, (here / us) ** COUNTRY_E)) : 1;
  }
  return COUNTRY_CACHE[country];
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
