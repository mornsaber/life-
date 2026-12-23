/**
 * How you spend (life/Finances.js SPENDING): frugal saves far more than comfortable on the same pay,
 * lavish less; living with your parents leaves more to put by.
 *
 *   node tests/spending.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function saved(spending, atHome = false) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear: 1981 });
  state.character.age = 23; state.character.regionId = 'nyc'; engine.ageUp(); state.character.regionId = 'nyc'; state.prompts = [];
  state.education.degrees.push({ type: 'highschool', programId: 'highschool', year: 18 });
  if (spending) engine.dispatch('finances.spending', spending);
  state.housing.withParents = atHome;
  const p = PROFESSIONS.corrections;
  hire(engine.context(), { professionId: 'corrections', levelId: 'officer', employer: createEmployer(new Random(2), state, p, 'nyc') });
  const start = state.finances.cash;
  for (let i = 0; i < 5; i++) { state.prompts = []; state.housing.withParents = atHome; engine.ageUp(); }
  return state.finances.cash - start;
}

const tests = {
  'frugal saves more than comfortable, comfortable more than lavish'() {
    const f = saved('frugal'); const c = saved('comfortable'); const l = saved('lavish');
    assert.ok(f > c + 10000, `frugal ${f} vs comfortable ${c}`);
    assert.ok(c > l, `comfortable ${c} vs lavish ${l}`);
  },
  'a New York prison officer living at home can put money by'() {
    assert.ok(saved(null, true) > 30000, 'five years at home, on the default');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
