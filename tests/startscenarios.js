/**
 * Start scenarios (life/StartScenarios.js): each starts a valid life in its city and year with
 * history on its real dates; the custom start's city, family and history mode; the start form.
 *
 *   node tests/startscenarios.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { START_SCENARIOS, startScenarioOptions, startCities, withCity } from '../src/modules/life/StartScenarios.js';
import { REGIONS } from '../src/modules/life/Regions.js';
import { FOREIGN_CITIES } from '../src/modules/world/Countries.js';
import { bornIn } from '../src/modules/world/Habitation.js';
import { EARLIEST, PRESENT } from '../src/modules/world/Eras.js';
import { newLifeForm } from '../src/ui/Components.js';
import { startExtras } from '../src/ui/views/StartScenariosCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const start = (opts, seed = 5) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  return { engine, state: engine.newLife(opts) };
};
const form = (o) => ({ get: (k) => o[k] ?? null });
const countryOf = (id) => FOREIGN_CITIES[id]?.country ?? 'US';

const tests = {
  'every scenario names a real city of its country, in a year a life can begin there'() {
    assert.ok(START_SCENARIOS.length >= 30, `${START_SCENARIOS.length} scenarios`);
    assert.equal(new Set(START_SCENARIOS.map((s) => s.id)).size, START_SCENARIOS.length, 'ids unique');
    for (const s of START_SCENARIOS) {
      assert.ok(REGIONS[s.regionId], `${s.id}: city ${s.regionId}`);
      assert.equal(countryOf(s.regionId), s.countryId, `${s.id}: ${s.regionId} is in ${s.countryId}`);
      assert.ok(s.startYear >= EARLIEST && s.startYear < PRESENT, `${s.id}: year`);
      assert.ok(bornIn(s.countryId, s.startYear), `${s.id}: born in ${s.countryId} in ${s.startYear}`);
      assert.ok(s.hook && s.expect, `${s.id}: hook and what to expect`);
    }
  },
  'each scenario starts a life in its place and year, history on its dates, and the years run'() {
    try {
      for (const s of START_SCENARIOS) {
        // A royal choice on the form doesn't carry over: the scenario is an ordinary birth.
        const { engine, state } = start({ royalLevel: 'heir', ...startScenarioOptions(s.id) });
        assert.equal(state.character.countryId ?? 'US', s.countryId, s.id);
        assert.equal(state.character.regionId, s.regionId, s.id);
        assert.equal(state.character.birthYear, s.startYear, s.id);
        assert.equal(state.industry?.mode, 'historical', `${s.id}: history mode`);
        assert.equal(state.start?.scenario, s.id);
        assert.equal(state.royal, null, `${s.id}: not royal`);
        if (s.bg) assert.equal(state.people.wealth, s.bg, `${s.id}: family`);
        if (s.bg === 'low') assert.ok(state.flags.poorStart, `${s.id}: poor`);
        // The group of the day: 'black' in the US, apartheid's 'native' in South Africa.
        if (s.ancestry) assert.ok(state.character.ancestry && state.character.ancestry !== 'white', `${s.id}: background ${state.character.ancestry}`);
        for (let i = 0; i < 2; i++) { state.prompts = []; engine.ageUp(); }
        assert.ok(state.character.age >= 1, `${s.id}: aged`);
        assert.equal(state.character.regionId, s.regionId, `${s.id}: still there`);
      }
    } finally { setCurrentCountry('US'); }
  },
  'the form background overrides a preset family; a scenario keeps its own ancestry'() {
    const o = startScenarioOptions('manchester1830', { background: 'upper', ancestry: 'jewish' });
    assert.equal(o.background, 'upper');
    assert.equal(o.ancestry, 'jewish');
    assert.equal(startScenarioOptions('harlem1915', { ancestry: 'white' }).ancestry, 'black');
    try {
      const { state } = start(o);
      assert.equal(state.people.wealth, 'upper');
      assert.ok(!state.flags.poorStart);
    } finally { setCurrentCountry('US'); }
  },
  'custom start: country, year and city, a family background and history mode'() {
    assert.ok(startCities('FR').some((c) => c.id === 'lyon'));
    assert.ok(startCities('US').some((c) => c.id === 'chicago'));
    assert.deepEqual(startCities('DE@leipzig,goerlitz').map((c) => c.id), ['leipzig', 'goerlitz']);
    assert.equal(withCity('FR', 'lyon'), 'FR@lyon');
    assert.equal(withCity('DE@leipzig,goerlitz', 'goerlitz'), 'DE@goerlitz');
    assert.equal(withCity('FR', 'chicago'), 'FR', 'a city of another country is ignored');
    assert.equal(withCity('US', 'boston'), 'US@boston');
    const extras = startExtras(form({ birth: 'ordinary', startCity: 'lyon', background: 'low', historical: 'on' }), { countryId: 'FR', startYear: 1870 });
    assert.deepEqual(extras, { countryId: 'FR@lyon', background: 'low', economy: 'historical' });
    try {
      const { state } = start({ countryId: 'FR', startYear: 1870, ...extras });
      assert.equal(state.character.countryId, 'FR');
      assert.equal(state.character.regionId, 'lyon');
      assert.equal(state.character.birthYear, 1870);
      assert.equal(state.industry.mode, 'historical');
      assert.equal(state.people.wealth, 'low');
    } finally { setCurrentCountry('US'); }
    // A scenario on the form wins over the custom fields; a Challenge with a fixed start wins over it.
    assert.equal(startExtras(form({ startScenario: 'prague1945', startCity: 'lyon' }), { countryId: 'FR' }).countryId, 'CZ@prague');
    assert.equal(startExtras(form({ startScenario: 'prague1945', challenge: 'ragsToRiches' }), { countryId: 'FR' }).startScenario, undefined);
    // Nothing chosen: nothing changes.
    assert.deepEqual(startExtras(form({}), { countryId: 'FR' }), {});
  },
  'the start form offers the scenarios, the city and the family'() {
    const html = newLifeForm({ firstName: 'A', lastName: 'B' });
    assert.match(html, /Born into history/);
    assert.match(html, /name="startScenario" value="paris1840"/);
    assert.match(html, /id="start-city"/);
    assert.match(html, /name="background"/);
    assert.match(html, /name="historical"/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (err) { failed += 1; console.error(`✘ ${name}\n  ${err.stack}`); }
}
if (failed) process.exit(1);
