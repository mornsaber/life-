/**
 * The dry years (crime/DryYears.js): national, state and provincial prohibition, liquor routes of
 * the day, a speakeasy of your own, the outfit's cut, and Repeal.
 *
 *   node tests/dryyears.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { dryInfo, routesHere, exportWindow } from '../src/modules/crime/DryYears.js';
import { racketOpen, outfitsHere } from '../src/modules/legal/Underworld.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1900, age = 25, regionId = null, seed = 5 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age;
  state.character.birthYear = startYear;
  state.character.regionId = regionId ?? (countryId === 'US' ? 'chicago' : state.character.regionId);
  state.legal.record = [];
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const logged = (state, re) => state.log.flatMap((b) => b.entries ?? []).some((e) => re.test(e.text));
const mod = MODULES.find((m) => m.id === 'dry');

const tests = {
  'national, state and provincial prohibition, each in its years'() {
    assert.equal(dryInfo(life({ startYear: 1900, age: 25 }).state)?.scope, 'national'); // 1925
    assert.equal(dryInfo(life({ startYear: 1900, age: 15 }).state), null);             // 1915, a wet state
    assert.equal(dryInfo(life({ startYear: 1900, age: 12, regionId: 'nashville' }).state)?.scope, 'state'); // Tennessee 1912
    assert.equal(dryInfo(life({ startYear: 1900, age: 36, regionId: 'nashville' }).state)?.scope, 'state'); // still dry in 1936
    assert.equal(dryInfo(life({ startYear: 1900, age: 40, regionId: 'nashville' }).state), null);           // 1940
    assert.equal(dryInfo(life({ startYear: 2000, age: 25 }).state), null);
    setCurrentCountry('CA');
    try {
      assert.equal(dryInfo(life({ countryId: 'CA', startYear: 1900, age: 22, regionId: 'toronto' }).state)?.scope, 'province');
      const montreal = life({ countryId: 'CA', startYear: 1900, age: 25, regionId: 'montreal' }).state; // 1925: wet, but the US is dry
      assert.equal(dryInfo(montreal), null);
      assert.ok(exportWindow(montreal));
      assert.deepEqual(routesHere(montreal), ['export']);
    } finally { setCurrentCountry('US'); }
  },
  'liquor routes of the day pay, and bootlegging is a racket wherever it is dry'() {
    const { engine, state } = life({ startYear: 1900, age: 26 });
    assert.ok(routesHere(state).includes('rumrow') && routesHere(state).includes('detroit'));
    const cash = state.finances.cash;
    engine.rng.chance = () => false;
    engine.dispatch('dry.run', 'rumrow');
    assert.ok(state.finances.cash > cash);
    assert.ok(logged(state, /twelve-mile limit/));
    assert.equal(state.dry.runs, 1);
    engine.dispatch('dry.run', 'detroit');
    assert.equal(state.dry.runs, 1, 'once a year');
    assert.ok(racketOpen(state, 'bootlegging'));
    const tn = life({ startYear: 1900, age: 37, regionId: 'nashville' }).state; // 1937: dry Tennessee after Repeal
    assert.ok(racketOpen(tn, 'bootlegging'));
    assert.ok(!routesHere(tn).includes('rumrow') && routesHere(tn).includes('still'));
  },
  'a speakeasy of your own, and Repeal'() {
    const { engine, state, ctx } = life({ startYear: 1900, age: 30 });
    state.finances.cash = 1e6;
    engine.dispatch('dry.openJoint');
    assert.ok(state.dry.joint);
    mod.onAgeUp(ctx);
    assert.match(VIEWS.underworld(state, {}), /The Dry Years/);
    state.character.age = 34; // 1934
    mod.onAgeUp(ctx);
    assert.ok(logged(state, /Twenty-first Amendment/));
    assert.equal(state.dry.joint, null, 'went legitimate');
  },
  'the outfit wants a cut, or wants you'() {
    const { engine, state, ctx } = life({ startYear: 1900, age: 26 });
    outfitsHere(state, engine.rng);
    state.dry.runs = 3;
    for (let i = 0; i < 10 && !state.prompts.some((p) => p.type === 'dry.cut'); i++) { state.prompts = []; mod.onAgeUp(ctx); state.character.age += 1; }
    const q = state.prompts.find((p) => p.type === 'dry.cut');
    assert.ok(q);
    engine.resolvePrompt(q.id, 'join');
    assert.ok(state.underworld.me);
  },
  'Finland\'s repeal and Iceland\'s Beer Day'() {
    setCurrentCountry('FI');
    try {
      const { state, ctx } = life({ countryId: 'FI', startYear: 1900, age: 31 });
      mod.onAgeUp(ctx);
      state.character.age = 32;
      mod.onAgeUp(ctx);
      assert.ok(logged(state, /Alko/));
    } finally { setCurrentCountry('US'); }
    setCurrentCountry('IS');
    try {
      const { state, ctx } = life({ countryId: 'IS', startYear: 1950, age: 39 });
      mod.onAgeUp(ctx);
      assert.ok(logged(state, /Beer Day/));
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} dry years test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} dry years tests passed`);
