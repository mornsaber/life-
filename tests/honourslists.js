/**
 * Honours lists as the occasions they were: the New Year and Birthday Honours, the Dissolution
 * Honours, other countries' own days, and India's years without awards.
 *
 *   node tests/honourslists.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { award, ORDERS } from '../src/modules/world/Honours.js';
import { honoursSystem, honoursNote } from '../src/modules/world/HonoursOfTheDay.js';
import { honoursListName } from '../src/modules/world/HonoursRules.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(year, countryId = 'GB', age = 55) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(year), modules: MODULES });
  const state = engine.newLife({ countryId, gender: 'male', startYear: year - age });
  state.character.age = age;
  state.legal.record = [];
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const ids = (year, cc) => honoursSystem(life(year, cc).state).map((x) => x.ladder.tiers.map((t) => t.id).join(','));

const tests = {
  'a British award is gazetted in the New Year or Birthday Honours of its year; a retiring member in the Dissolution Honours'() {
    const { state, ctx } = life(1965);
    award(ctx, 'GB', ORDERS.GB.tiers.find((t) => t.id === 'cbe'));
    const h = state.honors.find((x) => x.tier === 'cbe');
    assert.match(h.list, /^the (New Year Honours|(King|Queen)'s Birthday Honours) 1965$/);
    assert.match(h.citation, /^In the /);
    assert.equal(honoursListName(state, 'GB', { dissolution: true }), 'the Dissolution Honours 1965');
    assert.match(honoursListName(life(1880).state, 'GB'), /London Gazette/, 'no twice-yearly lists yet');
  },
  'other countries\' occasions: Australia Day, the 14 July promotion, Japan\'s spring and autumn conferments'() {
    assert.match(honoursListName(life(1990, 'AU').state, 'AU'), /Australia Day|Birthday/);
    assert.match(honoursListName(life(1990, 'FR').state, 'FR'), /1 January|Easter|14 July/);
    assert.match(honoursListName(life(1990, 'JP').state, 'JP'), /spring|autumn/);
    assert.equal(honoursListName(life(1950, 'JP').state, 'JP'), null, 'before living conferments resumed in 1964');
  },
  'India: no Padma awards or Bharat Ratna in 1978–79, none again 1993–97 but the Bharat Ratna of 1997'() {
    assert.deepEqual(ids(1978, 'IN'), []);
    assert.match(honoursNote(life(1978, 'IN').state), /Janata/);
    assert.match(ids(1981, 'IN')[0], /^padmashri/);
    assert.deepEqual(ids(1995, 'IN'), []);
    assert.deepEqual(ids(1997, 'IN'), ['bharatratna']);
    assert.match(ids(1998, 'IN')[0], /^padmashri/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} honours lists test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} honours lists tests passed`);
