/**
 * Passing the story on: who can take it up when you end a life early (people/PeopleEngine.js
 * passOn). The same heirs the gravestone offers: living children and grandchildren aged 16 or older.
 */
import { livingChildren } from './People.js';
import { grandchildrenOf } from './LateLife.js';

export const PASS_ON_AGE = 16;

/** [{ name, age }] of the heirs old enough to carry on. */
export function heirsForPassOn(state) {
  const kids = livingChildren(state).map((p) => ({ name: p.firstName, age: state.character.age + (p.ageOffset ?? 0) })).filter((h) => h.age >= PASS_ON_AGE);
  const grands = grandchildrenOf(state).filter((g) => g.age >= PASS_ON_AGE).map((g) => ({ name: g.kid.firstName, age: g.age }));
  return [...kids, ...grands];
}
