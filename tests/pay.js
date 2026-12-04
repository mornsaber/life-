/**
 * One price for pay: the salary, the extras paid on top of it, an office's salary, military pay and
 * the pay breakdown all follow the era, the country's wage level and the difficulty together.
 *
 *   node tests/pay.js
 */
import assert from 'node:assert/strict';
import { wageScale } from '../src/modules/economy/EraEconomy.js';
import { officePay } from '../src/modules/politics/PoliticsOfTheDay.js';
import { judgeSalary } from '../src/modules/legal/Judiciary.js';
import { monthlyBasePay } from '../src/modules/military/MilitaryEngine.js';
import { setEraState } from '../src/modules/world/Eras.js';
import { MISSIONS, openMissions, missionAllowance } from '../src/modules/career/IntlService.js';

const at = (cc, year) => ({ character: { countryId: cc, birthYear: year - 40, age: 40 }, era: { start: year - 40 }, career: { job: { professionId: 'police', levelId: 'officer', abilities: ['arrest'], performance: 80, yearsAtEmployer: 10 }, history: [] } });

const tests = {
  'fixed amounts are priced like a salary'() {
    assert.ok(wageScale(at('US', 1900)) < 0.5, 'a 1900 wage is a fraction of today\'s');
    assert.ok(wageScale(at('IN', 2020)) < 0.3, 'an Indian wage is a fraction of an American one');
    assert.ok(Math.abs(wageScale(at('US', 2020)) - 1) < 0.05);
  },
  'an office pays what its day paid'() {
    assert.ok(officePay(at('US', 1860), 'mayor', 140000) < 70000, 'no $140,000 mayors in 1860');
    assert.ok(officePay(at('US', 2020), 'mayor', 140000) > 120000);
  },
  'judges and soldiers too'() {
    assert.ok(judgeSalary(at('US', 1900), { salary: 185000 }) < 90000);
    const svc = { track: 'enlisted', grade: 2, yearsOfService: 4 };
    const today = monthlyBasePay(svc);
    setEraState(at('US', 1930));
    try { assert.ok(monthlyBasePay(svc) < today * 0.7, 'a 1930 private was paid as 1930 paid'); } finally { setEraState(null); }
  },
  'international postings run when they ran, at the pay of their day'() {
    const s = at('US', 1928);
    assert.ok(!openMissions(s).includes('unmiss'), 'no UN mission in South Sudan in 1928');
    assert.ok(openMissions(at('US', 2015)).includes('unmiss'));
    assert.ok(!openMissions(at('AU', 2020)).includes('pacific'), 'RAMSI ended in 2017');
    assert.ok(missionAllowance(at('IN', 2015), MISSIONS.unficyp) < MISSIONS.unficyp.allowance);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
