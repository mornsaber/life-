/**
 * Crime, fire and emergencies from the world: indices that follow the town and the laws, services
 * made by governments, era moments that come with their causes.
 *
 *   node tests/safety.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { enact } from '../src/modules/politics/Laws.js';
import { statuteIn } from '../src/modules/politics/StatuteBook.js';
import { crimeIndex, fireIndex, callsIndex } from '../src/modules/publicsafety/SafetyModel.js';
import { MOMENTS, eraNote } from '../src/modules/publicsafety/ServiceEras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, startYear, seed = 1, economy) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear, ...(economy ? { economy } : {}) });
  return { engine, state };
};
const pass = (state, lawId, value) => enact(state, { level: 'federal', where: state.character.countryId === 'US' ? null : state.character.countryId, lawId, value, sponsor: 'you', age: state.character.age });

const tests = {
  'the indices stay in range and move with the law'() {
    const { state } = life('US', 1900, 2);
    for (const f of [crimeIndex, fireIndex, callsIndex]) { const v = f(state); assert.ok(v >= 0.3 && v <= 2.5, `${f.name} ${v}`); }
    pass(state, 'prohibition', false);
    const before = crimeIndex(state);
    pass(state, 'prohibition', true);
    assert.ok(crimeIndex(state) > before, 'prohibition makes gangs rich');
    pass(state, 'buildingCode', false);
    const f0 = fireIndex(state);
    pass(state, 'buildingCode', true);
    assert.ok(fireIndex(state) < f0, 'codes cut fires');
  },
  'a modern country has the services its own governments built'() {
    let police = 0;
    for (const seed of [1, 2, 3]) {
      const { state } = life('GB', 1990, seed);
      if (statuteIn(state, 'professionalPolice', 'GB')) police++;
      const book = state.laws.nations?.GB ?? {};
      for (const id of ['professionalPolice', 'municipalFireBrigade', 'publicAmbulance', 'emergencyNumber']) assert.equal(statuteIn(state, id, 'GB'), book[id] === true, id);
    }
    assert.ok(police >= 2, `police in ${police} of 3`);
  },
  'era moments come with their causes where the world runs itself'() {
    const { state } = life('US', 1850, 1);
    const prohibition = MOMENTS.find((m) => m.id === 'prohibition');
    pass(state, 'prohibition', true);
    assert.ok(prohibition.react(state), 'bootleggers wherever prohibition is the law');
    pass(state, 'prohibition', false);
    assert.ok(!prohibition.react(state));
    pass(state, 'professionalPolice', false);
    assert.match(eraNote(state, 'police'), /watchmen/);
    pass(state, 'municipalFireBrigade', false);
    assert.match(eraNote(state, 'fire'), /insurance/i);
  },
  'every moment has its cause'() {
    for (const m of MOMENTS) assert.equal(typeof m.react, 'function', m.id);
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
