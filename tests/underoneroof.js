/**
 * Under one roof: household norms by country and era, moving in with the in-laws where that is
 * the custom, taking in a widowed parent, and the card.
 *
 *   node tests/underoneroof.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { roofNorm, grannyFlatHere, UnderOneRoofModule } from '../src/modules/people/UnderOneRoof.js';
import { underOneRoofCard } from '../src/ui/views/UnderOneRoofCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function at(cc, year, age, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  setCurrentCountry(cc);
  engine.newLife({ countryId: cc, startYear: year - age });
  const s = engine.state;
  s.prompts = [];
  s.character.age = age - 1;
  return { engine, state: s };
}
const tick = (engine) => { engine.state.character.age += 1; UnderOneRoofModule.onAgeUp(engine.context()); };

const tests = {
  'household norms follow country and era'() {
    assert.equal(roofNorm('IN', 1950).kind, 'joint');
    assert.ok(roofNorm('IN', 1950).patrilocal);
    assert.equal(roofNorm('JP', 1930).kind, 'ie');
    assert.match(roofNorm('JP', 1930).text, /Meiji Civil Code/);
    assert.equal(roofNorm('JP', 1890).text.includes('Meiji'), false, 'no Meiji Code before 1898');
    assert.equal(roofNorm('JP', 2000).patrilocal, false);
    assert.equal(roofNorm('US', 1955).kind, 'suburb');
    assert.equal(roofNorm('US', 2015).kind, 'boomerang');
    assert.equal(roofNorm('US', 1990).kind, 'nuclear');
    assert.equal(roofNorm('GB', 1880).kind, 'victorian');
    assert.equal(roofNorm('IE', 1920).kind, 'stem');
    assert.equal(roofNorm('IE', 1980).kind, 'nuclear');
    assert.equal(roofNorm('SA', 1990).kind, 'compound');
    assert.equal(roofNorm('RU', 1970).kind, 'babushka');
    assert.equal(roofNorm('IT', 2010).kind, 'south');
    assert.ok(roofNorm('KR', 1970).text.includes('hoju'));
    assert.ok(!roofNorm('KR', 2010).text.includes('hoju'), 'the hoju register is gone from 2008');
  },
  'granny flats only where and when they existed'() {
    try {
      assert.equal(grannyFlatHere(at('US', 2010, 50).state), null);
      assert.match(grannyFlatHere(at('US', 2020, 50).state).name, /ADU/);
      assert.equal(grannyFlatHere(at('GB', 1970, 50).state), null);
      assert.match(grannyFlatHere(at('GB', 1990, 50).state).name, /annexe/);
      assert.equal(grannyFlatHere(at('FR', 2020, 50).state), null);
    } finally { setCurrentCountry('US'); }
  },
  'an Indian bride in 1960 is asked to move in with her husband\'s family; living there shares costs and shows on the card'() {
    try {
      const { engine, state } = at('IN', 1960, 22);
      state.character.gender = 'female';
      state.housing.properties = [];
      state.people.list.push({ id: 'sp', firstName: 'Ravi', lastName: 'K', gender: 'male', relation: 'spouse', ageOffset: 3, alive: true, relationship: 70, income: 0 });
      state.underRoof = { seen: {}, joint: null, takenIn: [], flat: false, widowedParent: null, shared: 0, pendingMarriage: true };
      tick(engine);
      const p = state.prompts.find((q) => q.type === 'underRoof.inLaws');
      assert.ok(p, 'asked');
      engine.resolvePrompt(p.id, 'move');
      assert.equal(state.underRoof.joint.side, 'his');
      const cash = state.finances.cash;
      tick(engine);
      assert.ok(state.underRoof.shared > 0);
      assert.ok(state.finances.cash > cash - 1, 'shared costs credited');
      const html = underOneRoofCard(state);
      assert.match(html, /Under One Roof/);
      assert.match(html, /Ravi&#39;s parents|Ravi's parents/);
    } finally { setCurrentCountry('US'); }
  },
  'an American marrying in 1990 is not asked'() {
    try {
      const { engine, state } = at('US', 1990, 26);
      state.people.list.push({ id: 'sp', firstName: 'Dana', lastName: 'K', gender: 'female', relation: 'spouse', ageOffset: 0, alive: true, relationship: 70, income: 0 });
      (state.underRoof ??= { seen: {}, joint: null, takenIn: [], flat: false, widowedParent: null, shared: 0 }).pendingMarriage = true;
      tick(engine);
      assert.ok(!state.prompts.some((q) => q.type === 'underRoof.inLaws'));
    } finally { setCurrentCountry('US'); }
  },
  'a widowed mother can be taken in, and minds the baby'() {
    try {
      const { engine, state } = at('GB', 1995, 40);
      state.housing.withParents = false;
      for (const p of state.people.list) if (['mother', 'father'].includes(p.relation)) p.alive = false;
      state.people.list.push(
        { id: 'mum', firstName: 'Joan', lastName: 'K', gender: 'female', relation: 'mother', ageOffset: 28, alive: true, relationship: 60, income: 0 },
        { id: 'baby', firstName: 'Amy', lastName: 'K', gender: 'female', relation: 'child', ageOffset: -40, alive: true, relationship: 80, income: 0 },
      );
      state.underRoof = { seen: {}, joint: null, takenIn: [], flat: false, widowedParent: 'mum', shared: 0 };
      tick(engine);
      const p = state.prompts.find((q) => q.type === 'underRoof.widowed');
      assert.ok(p, 'asked');
      engine.resolvePrompt(p.id, 'take');
      assert.deepEqual(state.underRoof.takenIn, ['mum']);
      tick(engine);
      assert.ok(state.underRoof.seen.grannyCare, 'grandmother minds the baby');
      assert.match(underOneRoofCard(state), /Joan/);
    } finally { setCurrentCountry('US'); }
  },
  'a Victorian childhood is told once at six'() {
    try {
      const { engine, state } = at('GB', 1870, 6);
      tick(engine);
      assert.ok(state.underRoof.seen.childhood);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
