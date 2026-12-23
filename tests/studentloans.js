/**
 * Student loans and fees of their day (world/Eras.js studentLoansExist, tuitionEraFactor): no student
 * loans in 1950s America or 1980 Britain; university free in Britain before 1998; fees priced for their
 * era, so a 1965 state university costs a fraction of today's.
 *
 *   node tests/studentloans.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { studentLoansExist, tuitionEraFactor } from '../src/modules/world/Eras.js';
import { annualTuition } from '../src/modules/education/EducationEngine.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function at(cc, year) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(2), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 18 });
  state.character.age = 17; engine.ageUp(); state.prompts = [];
  return state;
}

const tests = {
  'student loans begin in their own year in each country'() {
    try {
      assert.ok(!studentLoansExist(at('US', 1950)), 'none before the 1958 NDEA loans');
      assert.ok(studentLoansExist(at('US', 1975)));
      assert.ok(!studentLoansExist(at('GB', 1980)), 'Britain: grants, not loans, before 1990');
      assert.ok(studentLoansExist(at('GB', 2010)));
    } finally { setCurrentCountry('US'); }
  },
  'fees are priced for their era: free in 1980s Britain, a fraction of today in 1965 America'() {
    try {
      assert.equal(tuitionEraFactor(at('GB', 1980)), 0);
      const then = annualTuition('bachelor', 'state', at('US', 1965));
      const now = annualTuition('bachelor', 'state', at('US', 2024));
      assert.ok(then > 0 && then < now * 0.3, `1965 ${then} vs today ${now}`);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
