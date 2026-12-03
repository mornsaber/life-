/**
 * Women's lives by era (people/WomenOfTheDay.js).
 *
 *   node tests/womenera.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { roleClosedToWomen, specialForcesClosedToWomen } from '../src/modules/military/WomenRoles.js';
import { womenAdmitted } from '../src/modules/career/WorkByEra.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, birth, age) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  engine.newLife({ countryId: cc, startYear: birth, gender: 'female' });
  for (let i = 0; i < age && engine.state.character.alive; i++) { engine.state.prompts = []; engine.state.stats.health = 95; engine.ageUp(); }
  return engine.state;
}

const tests = {
  'combat arms, combat flying and special forces open to women when each country opened them'() {
    assert.ok(roleClosedToWomen('US', 'army', 'infantry', 2010));
    assert.equal(roleClosedToWomen('US', 'army', 'infantry', 2016), null);
    assert.ok(roleClosedToWomen('GB', 'army', 'infantry', 2017));
    assert.equal(roleClosedToWomen('CA', 'army', 'infantry', 1990), null, 'Canada from 1989');
    assert.ok(roleClosedToWomen('US', 'airforce', 'aviation', 1985), 'no combat flying before 1993');
    assert.equal(roleClosedToWomen('US', 'airforce', 'aviation', 1995), null);
    assert.equal(roleClosedToWomen('RU', 'army', 'infantry', 1943), null, 'the Soviet front, 1941–45');
    assert.ok(roleClosedToWomen('RU', 'army', 'infantry', 1960));
    assert.ok(roleClosedToWomen('IN', 'army', 'infantry', 2024), 'still closed');
    assert.equal(roleClosedToWomen('US', 'airforce', 'infantry', 1990), null, 'security forces were never combat arms');
    assert.equal(roleClosedToWomen('GB', 'army', 'medic', 1960), null);
    assert.ok(specialForcesClosedToWomen('GB', 2010));
    assert.equal(specialForcesClosedToWomen('US', 2020), null);
  },
  'civilian callings open by country: priests, airline captains, federal agents'() {
    const st = (cc, y) => ({ character: { countryId: cc, gender: 'female', birthYear: y - 30, age: 30 } });
    assert.equal(womenAdmitted(st('GB', 1990), getProfession('anglicanClergy')), 1994);
    assert.equal(womenAdmitted(st('US', 1990), getProfession('catholicClergy')), 9999);
    assert.equal(womenAdmitted(st('US', 1970), getProfession('aviation')), 1973);
    assert.equal(womenAdmitted(st('US', 1970), getProfession('fbi')), 1972);
  },
  'a British woman born 1890 first votes after 1918, not before'() {
    const s = life('GB', 1890, 40);
    if (!s.character.alive) return;
    assert.ok(s.womenDay?.votedAt >= 1918, String(s.womenDay?.votedAt));
  },
  'a man has no women\'s moments'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
    engine.newLife({ countryId: 'GB', startYear: 1900, gender: 'male' });
    for (let i = 0; i < 30; i++) { engine.state.prompts = []; engine.ageUp(); }
    assert.equal(engine.state.womenDay, undefined);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
