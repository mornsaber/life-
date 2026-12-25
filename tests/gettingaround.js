/**
 * Getting around and things of their day: real car models by country and era (vehicles/CarModels.js,
 * RoadsOfTheDay.js), the rules of the road arriving in their year, a city's metro opening
 * (transit/TransitHistory.js), the childhood craze and the attic (life/Collecting.js), and the first
 * state pensions (retirement/PensionHistory.js).
 *
 *   node tests/gettingaround.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { carModelFor, roadLawsNow } from '../src/modules/vehicles/CarModels.js';
import { metroHere, commuteThen } from '../src/modules/transit/TransitHistory.js';
import { fadsNow, FADS } from '../src/modules/life/Collecting.js';
import { pensionAgeThen } from '../src/modules/retirement/PensionHistory.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age, { seed = 2, regionId, gender = 'male' } = {}) => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  if (regionId) state.character.regionId = regionId;
  state.prompts = [];
  return { engine, state };
};
const logText = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text)).join('\n');

const tests = {
  'the car you buy is a real model of its time and place'() {
    try {
      assert.equal(carModelFor(life('US', 1915, 30).state, 'motorCar').name, 'Ford Model T');
      assert.equal(carModelFor(life('GB', 1962, 30).state, 'beater').name, 'Austin Mini');
      assert.equal(carModelFor(life('DE', 1955, 30, { regionId: 'munich' }).state, 'sedan').id, 'kaefer');
      assert.equal(carModelFor(life('DE', 1975, 30, { regionId: 'leipzig' }).state, 'sedan').id, 'trabant', 'Saxony was in the GDR');
      assert.equal(carModelFor(life('RU', 1975, 30).state, 'sedan').id, 'zhiguli');
      assert.equal(carModelFor(life('RU', 1975, 30).state, 'sports'), null, 'no Porsches in the Soviet Union');
      assert.equal(carModelFor(life('IN', 1970, 30).state, 'sedan').id, 'ambassador');
      assert.equal(carModelFor(life('AU', 1950, 30).state, 'sedan').id, 'holdenFX');
      assert.equal(carModelFor(life('US', 1915, 30).state, 'yacht'), null, 'boats have no car model');
    } finally { setCurrentCountry('US'); }
  },
  'buying a car names the model in the story'() {
    try {
      const { engine, state } = life('GB', 1960, 30);
      state.finances.cash = 1e6;
      state.credentials.held.driverLicense = { since: 20 };
      engine.dispatch('vehicles.buy', 'beater:cash');
      assert.equal(state.vehicles.owned.length, 1, 'bought');
      engine.ageUp();
      assert.equal(state.vehicles.owned[0].model, 'mini');
      assert.match(logText(state), /Austin Mini/);
    } finally { setCurrentCountry('US'); }
  },
  'seat belts, the breathalyser and the first motorway arrive in their year'() {
    try {
      assert.equal(roadLawsNow(life('GB', 1982, 30).state).seatbelt, false);
      assert.equal(roadLawsNow(life('GB', 1984, 30).state).seatbelt, true);
      assert.equal(roadLawsNow(life('GB', 1966, 30).state).drink, false);
      const { engine, state } = life('GB', 1982, 30);
      state.finances.cash = 1e6;
      state.credentials.held.driverLicense = { since: 20 };
      engine.dispatch('vehicles.buy', 'sedan:cash');
      engine.ageUp(); // into 1983
      assert.match(logText(state), /Seat belts are now compulsory/);
    } finally { setCurrentCountry('US'); }
  },
  'the city opens its underground in its year'() {
    try {
      assert.equal(metroHere(life('FR', 1899, 30, { regionId: 'paris' }).state).open, false);
      assert.equal(metroHere(life('FR', 1901, 30, { regionId: 'paris' }).state).open, true);
      const { engine, state } = life('GB', 1862, 20, { regionId: 'london' });
      engine.ageUp();
      assert.match(logText(state), /Metropolitan Railway/);
      assert.match(commuteThen(life('US', 1960, 30).state), /suburbs/);
    } finally { setCurrentCountry('US'); }
  },
  'childhood crazes of their day, and the attic decades later'() {
    try {
      assert.ok(fadsNow(life('US', 1997, 10).state).some((f) => f.id === 'beanies'));
      assert.ok(!fadsNow(life('US', 1960, 10).state).some((f) => f.id === 'beanies'));
      assert.ok(fadsNow(life('GB', 1925, 10).state).some((f) => f.id === 'cigaretteCards'));
      assert.ok(!fadsNow(life('US', 1925, 10).state).some((f) => f.id === 'cigaretteCards'));
      assert.equal(FADS.beanies.later(2010, new Random(1))[0], 0, 'Beanie Babies are worthless after the crash');
      const { engine, state } = life('US', 2000, 55);
      state.collecting = { fad: 'topps', at: 10, year: 1955, kept: true, cleared: false };
      const mod = MODULES.find((m) => m.id === 'collecting');
      for (let i = 0; i < 200 && !state.prompts.some((p) => p.type === 'collecting.attic'); i++) { state.world.seed = 100 + i; mod.onAgeUp(engine.context()); }
      const q = state.prompts.find((p) => p.type === 'collecting.attic');
      assert.ok(q, 'found the box in the attic');
      const cash = state.finances.cash;
      engine.resolvePrompt(q.id, 'sell');
      assert.ok(state.finances.cash > cash, 'sold for something');
    } finally { setCurrentCountry('US'); }
  },
  'an appraiser finds the fakes before the buyer does'() {
    const { engine, state } = life('US', 1999, 50);
    state.finances.cash = 1e6;
    state.estate = { villas: [], collection: [{ kind: 'stamps', paid: 20000, value: 21000, year: 1990, fake: true }], claims: {} };
    engine.dispatch('collecting.appraise');
    assert.equal(state.estate.collection[0].exposed, true);
    assert.ok(state.estate.collection[0].value < 2000);
    assert.match(logText(state), /Antiques Roadshow/);
  },
  'the first state pensions, in their year and at their age'() {
    try {
      assert.equal(pensionAgeThen(life('GB', 1910, 70).state), 70);
      assert.equal(pensionAgeThen(life('GB', 1930, 65).state), 65);
      assert.equal(pensionAgeThen(life('DE', 1900, 70).state), 70);
      assert.equal(pensionAgeThen(life('DE', 1920, 65).state), 65);
      const { engine, state } = life('GB', 1908, 40);
      if (state.industry) state.industry.mode = 'history'; // history's laws, not this world's own politics
      delete state.laws.nations.GB.statePension;
      state.pensionHistory = { without: true }; // (a life lived from birth saw the years without one)
      engine.ageUp(); // into 1909
      assert.match(logText(state), /five shillings a week/);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
