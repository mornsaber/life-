/**
 * Youth subcultures (life/Subcultures.js): which tribes are open where and when, joining one
 * (the kit, your parents' view), the historic moment of its day, and growing out of it.
 *
 *   node tests/subcultures.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { scenesOpen, SubcultureModule } from '../src/modules/life/Subcultures.js';
import { subcultureCard } from '../src/ui/views/SubcultureCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function teen({ countryId = 'GB', year = 1964, age = 17, gender = 'male', seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age; state.character.gender = gender; state.legal.record = []; state.prompts = [];
  state.finances.cash = 50000;
  return { engine, state, ctx: engine.context() };
}

const tests = {
  'the tribes of their day and place'() {
    assert.deepEqual(scenesOpen(teen({ year: 1964 }).state).sort(), ['mod', 'rocker']);
    assert.ok(scenesOpen(teen({ countryId: 'US', year: 1943 }).state).includes('zoot'));
    assert.ok(!scenesOpen(teen({ countryId: 'US', year: 1943 }).state).includes('swingKids'));
    assert.ok(scenesOpen(teen({ countryId: 'DE', year: 1940 }).state).includes('swingKids'));
    assert.ok(!scenesOpen(teen({ countryId: 'US', year: 1925 }).state).includes('flapper'), 'flappers were young women');
    assert.ok(scenesOpen(teen({ countryId: 'US', year: 1925, gender: 'female' }).state).includes('flapper'));
    assert.ok(scenesOpen(teen({ countryId: 'RU', year: 1955 }).state).includes('stilyagi'));
    assert.ok(scenesOpen(teen({ countryId: 'US', year: 1975 }).state).includes('hiphop'));
    assert.ok(!scenesOpen(teen({ countryId: 'GB', year: 1975 }).state).includes('hiphop'), 'not in Britain until the eighties');
    assert.deepEqual(scenesOpen(teen({ year: 1964, age: 40 }).state), [], 'a scene is for the young');
    setCurrentCountry('US');
  },
  'joining: the kit costs, the parents have views, the card folds to one line'() {
    const { engine, state } = teen();
    const parents = state.people.list.filter((p) => ['mother', 'father'].includes(p.relation) && p.alive);
    const before = parents.map((p) => p.relationship);
    const cash = state.finances.cash;
    engine.dispatch('subculture.join', 'mod');
    assert.equal(state.scene.id, 'mod');
    assert.ok(state.finances.cash < cash, 'the scooter and the suit cost money');
    parents.forEach((p, i) => assert.ok(p.relationship < before[i], 'parents were not thrilled'));
    assert.match(subcultureCard(state), /Your Scene/);
    engine.dispatch('subculture.night');
    assert.equal(state.scene.nights, 1);
    engine.dispatch('subculture.night');
    assert.equal(state.scene.nights, 1, 'once a year');
    setCurrentCountry('US');
  },
  'Whitsun 1964: the bank holiday on the coast'() {
    const { engine, state, ctx } = teen();
    engine.dispatch('subculture.join', 'mod');
    SubcultureModule.onAgeUp(ctx);
    const q = state.prompts.find((p) => p.type === 'subculture.moment');
    assert.ok(q, 'asked whether to ride down');
    assert.equal(q.title, 'Whitsun bank holiday');
    engine.resolvePrompt(q.id, 'go');
    setCurrentCountry('US');
  },
  'growing out of it, and remembering it at fifty'() {
    const { engine, state, ctx } = teen({ countryId: 'US', year: 1990, age: 18 });
    engine.dispatch('subculture.join', 'grunge');
    state.character.age = 30; state.scene.year = 1990; // 2002: grunge is long over
    SubcultureModule.onAgeUp(ctx);
    assert.equal(state.scene.id, null);
    assert.equal(state.scene.history[0].id, 'grunge');
    state.character.age = 50;
    for (let i = 0; i < 40 && !state.scene.recalled; i++) { state.character.age = 45 + (i % 20); SubcultureModule.onAgeUp(ctx); }
    assert.ok(state.scene.recalled, 'a memory in middle age');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
