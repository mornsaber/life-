/**
 * A foreign force is paid out of its own country's wage level (military/MilitaryEngine.js
 * forcePayLevel), as civilians there are: a private earns about a factory wage, a colonel a few
 * times one, in a rich country or a poor one, in 1950 or 2015. The old flat fraction of American
 * pay put a Haitian private on ten times a factory wage and a Kenyan colonel on forty.
 *
 *   node tests/militarypay.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { annualActivePay, forcePayLevel } from '../src/modules/military/MilitaryEngine.js';
import { countryWageFactor } from '../src/modules/economy/EraEconomy.js';
import { nationalWageLevel } from '../src/modules/career/PayGrades.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

function ratios(cc, year) {
  setCurrentCountry(cc);
  try {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
    const state = engine.newLife({ countryId: cc, startYear: year - 30 });
    state.character.age = 29; engine.ageUp(); state.prompts = [];
    const p = PROFESSIONS.manufacturing;
    const job = hire(engine.context(), { professionId: 'manufacturing', levelId: p.levels[1].id, employer: createEmployer(new Random(2), state, p, state.character.regionId) });
    const pay = (track, grade, yos) => annualActivePay({ track, grade, yearsOfService: yos, component: 'active', nation: cc === 'US' ? null : cc });
    return { private: pay('enlisted', 0, 0) / job.salary, colonel: pay('officer', 5, 22) / job.salary };
  } finally {
    setCurrentCountry('US');
  }
}

const tests = {
  'a force abroad is paid on its civilians\u2019 scale, with at most half again for a poor one'() {
    for (const cc of ['GB', 'DE', 'IN', 'KE', 'HT', 'BR', 'PH']) {
      const civilian = countryWageFactor(null, cc) * nationalWageLevel(cc);
      const r = forcePayLevel(cc) / civilian;
      assert.ok(r >= 1 && r <= 1.5, `${cc}: ${r.toFixed(2)}× the civilian level`);
    }
  },
  'a private earns about a factory wage and a colonel a few, rich country or poor, then or now'() {
    for (const [cc, year] of [['US', 2015], ['GB', 1950], ['IN', 1950], ['KE', 1950], ['HT', 1950], ['HT', 2015], ['NG', 2015]]) {
      const r = ratios(cc, year);
      assert.ok(r.private > 0.4 && r.private < 2.2, `${cc} ${year}: private ${r.private.toFixed(1)}× a factory wage`);
      assert.ok(r.colonel > 3 && r.colonel < 13, `${cc} ${year}: colonel ${r.colonel.toFixed(1)}× a factory wage`);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
