/**
 * Passing the story on: who can take it up when you end a life early (people/PeopleEngine.js
 * passOn). The same heirs the gravestone offers: living children and grandchildren aged 16 or older.
 */
import { livingChildren } from './People.js';
import { grandchildrenOf } from './LateLife.js';
import { demographyAt } from '../world/HistoricalData.js';
import { yearNow } from '../world/Eras.js';

export const PASS_ON_AGE = 16;

/** [{ name, age }] of the heirs old enough to carry on. */
export function heirsForPassOn(state) {
  const kids = livingChildren(state).map((p) => ({ name: p.firstName, age: state.character.age + (p.ageOffset ?? 0) })).filter((h) => h.age >= PASS_ON_AGE);
  const grands = grandchildrenOf(state).filter((g) => g.age >= PASS_ON_AGE).map((g) => ({ name: g.kid.firstName, age: g.age }));
  return [...kids, ...grands];
}

/**
 * After the story passes on, the life goes on out of sight: the years left, from the period's life
 * expectancy (at birth, so an adult who has come this far gets about eight years more), at least two.
 */
export function offstageYears(state, rng) {
  const life = demographyAt(state.character.countryId ?? 'US', yearNow(state))?.life ?? 75;
  const expected = Math.max(2, Math.round(life + 8 - state.character.age));
  const years = Math.max(2, Math.min(45, Math.round(expected * (rng?.float ? rng.float(0.6, 1.3) : 1))));
  return { years, diedAge: state.character.age + years, diedYear: yearNow(state) + years };
}
