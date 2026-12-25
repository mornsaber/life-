/**
 * Food and dress of the day: the ration book by country and year, McDonald's by its real opening
 * year, eating out once a year, the wardrobe, and the dress laws.
 *
 *   node tests/foodanddress.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { rationNow, mcdonaldsHere, plateNow, treatsNow } from '../src/modules/life/FoodOfTheDay.js';
import { dressNow, garmentsNow, smartness } from '../src/modules/life/DressOfTheDay.js';
import { foodDressCards } from '../src/ui/views/FoodDressCards.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1950, age = 30, gender = 'male', seed = 4 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear, gender });
  state.character.age = age; state.prompts = [];
  return { engine, state };
}
const at = (state, year) => { state.character.birthYear = year - state.character.age; };
const yearOf = (engine) => engine.state.character.birthYear + engine.state.character.age;

const tests = {
  'rationing by country and year'() {
    const { state } = life({ countryId: 'GB', startYear: 1900 });
    at(state, 1943); assert.equal(rationNow(state)?.id, 'gb');
    at(state, 1954); assert.equal(rationNow(state)?.id, 'gb', 'meat came off in July 1954');
    at(state, 1955); assert.equal(rationNow(state), null);
    state.character.countryId = 'US';
    at(state, 1944); assert.equal(rationNow(state)?.id, 'us');
    at(state, 1948); assert.equal(rationNow(state), null);
    state.character.countryId = 'CU';
    at(state, 1961); assert.equal(rationNow(state), null, 'the libreta began in 1962');
    at(state, 1993); assert.match(rationNow(state).text(1993, state), /Special Period/);
    state.character.countryId = 'CN';
    at(state, 1970); assert.equal(rationNow(state)?.id, 'cn');
    at(state, 1994); assert.equal(rationNow(state), null);
    setCurrentCountry('US');
  },
  'McDonald\'s by the year it opened here'() {
    const { state } = life({ countryId: 'RU', startYear: 1960 });
    at(state, 1989); assert.ok(!mcdonaldsHere(state));
    at(state, 1990); assert.ok(mcdonaldsHere(state));
    at(state, 2023); assert.ok(!mcdonaldsHere(state), 'left Russia in 2022');
    state.character.countryId = 'GB';
    at(state, 1973); assert.ok(!mcdonaldsHere(state));
    at(state, 1974); assert.ok(mcdonaldsHere(state));
    state.character.countryId = 'NG';
    at(state, 2010); assert.ok(!mcdonaldsHere(state));
    setCurrentCountry('US');
  },
  'a ration year shows on the card and the plate is of its day'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1900, age: 30 });
    at(state, 1943);
    state.stats.health = 80;
    engine.ageUp();
    assert.equal(state.foodDay?.ration?.id, 'gb');
    assert.match(plateNow(state), /ration/);
    const html = foodDressCards(state);
    assert.match(html, /Food of the Day/);
    assert.match(html, /ration book/);
    setCurrentCountry('US');
  },
  'eating out: once a year, and only what existed'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1900, age: 30 });
    at(state, 1930);
    let ids = treatsNow(state).map((t) => t.id);
    assert.ok(ids.includes('automat') && ids.includes('diner'));
    assert.ok(!ids.includes('tvDinner') && !ids.includes('mcdonalds'));
    at(state, 1960);
    ids = treatsNow(state).map((t) => t.id);
    assert.ok(ids.includes('tvDinner') && ids.includes('mcdonalds'));
    state.finances.cash = 5000;
    engine.dispatch('foodDay.eat', 'diner');
    const after = state.finances.cash;
    assert.ok(after < 5000);
    engine.dispatch('foodDay.eat', 'diner');
    assert.equal(state.finances.cash, after, 'once a year');
  },
  'the wardrobe: a hat before the sixties, a suit lifts you, it wears out'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1900, age: 30 });
    at(state, 1935);
    assert.ok(dressNow(state).hat);
    assert.ok(garmentsNow(state).some((g) => g.id === 'hat'));
    at(state, 1985);
    assert.equal(dressNow(state).hat, null);
    assert.ok(!garmentsNow(state).some((g) => g.id === 'hat'));
    const before = smartness(state);
    state.finances.cash = 1e6;
    engine.dispatch('dressDay.buy', 'suit');
    assert.ok(smartness(state) > before);
    const bought = smartness(state);
    state.prompts = [];
    engine.ageUp();
    assert.ok(smartness(state) < bought, 'clothes wear out');
  },
  'country dress and dress laws'() {
    const { engine, state } = life({ countryId: 'CN', startYear: 1900, age: 30 });
    at(state, 1965);
    assert.match(dressNow(state).everyday, /Mao suit/);
    const { engine: e2, state: s2 } = life({ countryId: 'TR', startYear: 1890, age: 30, gender: 'male' });
    at(s2, 1924);
    for (let i = 0; i < 2; i++) { s2.prompts = []; s2.stats.health = 90; e2.ageUp(); }
    assert.ok(s2.dressDay.seen.trHat, `Hat Law seen in ${yearOf(e2)}`);
    assert.ok(s2.log.some((b) => (b.entries ?? []).some((l) => /Hat Law/.test(l.text))));
    const { state: s3 } = life({ countryId: 'IN', startYear: 1950, age: 25, gender: 'female' });
    assert.match(dressNow(s3).everyday, /sari/);
    void engine;
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); setCurrentCountry('US'); }
}
if (failed) process.exit(1);
