/**
 * Military life abroad: every country's forces have their own pension scheme, and the purges of the officer
 * corps where history had them (military/Purges.js).
 *
 *   node tests/purges.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { purgeFor, purgeOdds } from '../src/modules/military/Purges.js';
import { milPensionPlan } from '../src/modules/world/MilitaryLocal.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function officer(cc, year, grade = 4) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 35, gender: 'male' });
  state.character.age = 34; engine.ageUp(); state.prompts = [];
  state.military.service = { branch: 'army', track: 'officer', grade, nation: cc, component: 'active', joinedAge: 22, specialty: 'infantry', yearsOfService: 12, yearsInGrade: 2, eval: 80, disciplinary: 0, contractYearsLeft: 3, deployments: 0, combatTours: 0 };
  return { engine, state };
}

const tests = {
  'every country\u2019s forces pay a career pension under their own scheme'() {
    assert.match(milPensionPlan('GB').name, /AFPS/);
    const missing = Object.keys(COUNTRIES).filter((c) => c !== 'US' && !milPensionPlan(c));
    assert.deepEqual(missing, []);
    assert.equal(milPensionPlan('US'), null, 'America keeps its own retired pay');
  },
  'a Red Army officer in 1937 lives through the purge; a senior one is likelier named'() {
    try {
      const { state } = officer('RU', 1937, 5);
      const p = purgeFor(state);
      assert.equal(p?.id, 'greatPurge');
      const junior = officer('RU', 1937, 1).state;
      assert.ok(purgeOdds(state, p) > purgeOdds(junior, p));
      assert.equal(purgeFor(officer('RU', 1950).state), null, 'not after it');
      assert.equal(purgeFor(officer('GB', 1937).state), null, 'not in Britain');
    } finally { setCurrentCountry('US'); }
  },
  'named in a purge: the choices play out'() {
    try {
      const { engine, state } = officer('TR', 2016, 5);
      let named = null;
      const purges = engine.modules.find((m) => m.id === 'purges');
      for (let k = 1; k < 200 && !named; k++) { state.prompts = []; delete state.yearly['purges.named']; state.world.seed = k; purges.onAgeUp(engine.context()); named = state.prompts.find((q) => q.type === 'purges.named'); }
      assert.ok(named, 'a name on the list');
      engine.resolvePrompt(named.id, 'denounce');
      assert.equal(state.military.purged[0].outcome, 'denounced others');
      assert.ok(state.military.service, 'kept the post');
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
