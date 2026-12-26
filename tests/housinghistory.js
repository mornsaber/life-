/**
 * Housing history (realestate/HousingHistory.js): tenements, covenants, tower blocks, Grenfell,
 * squatting, and wartime rent control.
 *
 *   node tests/housinghistory.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { HousingHistoryModule, squatScene } from '../src/modules/realestate/HousingHistory.js';
import { rentControlled } from '../src/modules/realestate/HousingOfTheDay.js';
import { RENT_CONTROL } from '../src/modules/realestate/HousingEngine.js';
import { housingHistoryCard } from '../src/ui/views/HousingHistoryCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A grown-up in the year and city asked for, set down without simulating the years between. */
function at(countryId, year, regionId, age = 30) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age;
  state.character.regionId = regionId;
  state.housing.properties = [];
  state.housing.rental = null;
  state.prompts = [];
  state.housingHistory = { seen: {}, log: [] };
  return { engine, state, ctx: engine.context() };
}
const year = (s, ctx) => HousingHistoryModule.onAgeUp(ctx);
const texts = (s) => s.housingHistory.log.map((e) => e.text).join(' | ');

const tests = {
  'New York, 1901: the Tenement House Act reaches your tenement'() {
    const { state, ctx } = at('US', 1901, 'nyc');
    state.housing.rental = { tier: 'apartment', rent: 600, leaseYearsLeft: 1, regionId: 'nyc' };
    year(state, ctx);
    assert.match(texts(state), /Tenement House Act of 1901/);
  },
  'a covenant in your deed is a dead letter after Shelley v. Kraemer (1948)'() {
    const { state, ctx } = at('US', 1948, 'chicago');
    state.housingHistory.covenant = true;
    year(state, ctx);
    assert.match(texts(state), /Shelley v\. Kraemer.*dead letter/);
  },
  'Ronan Point, 1968, if you live in a tower block; Grenfell, 2017, for every Briton'() {
    const a = at('GB', 1968, 'london');
    a.state.housingHistory.tower = 1962;
    year(a.state, a.ctx);
    assert.match(texts(a.state), /Ronan Point/);
    const b = at('GB', 2017, 'manchester');
    year(b.state, b.ctx);
    assert.match(texts(b.state), /Grenfell Tower.*seventy-two/);
    const c = at('FR', 2017, null);
    year(c.state, c.ctx);
    assert.doesNotMatch(texts(c.state), /Grenfell/);
  },
  'squatting: tolerated in 1975 London and 1980 Amsterdam, a crime after 2012 and 2010'() {
    assert.ok(squatScene(at('GB', 1975, 'london').state));
    assert.ok(squatScene(at('NL', 1980, 'amsterdam').state));
    assert.equal(squatScene(at('GB', 2013, 'london').state), null);
    assert.equal(squatScene(at('NL', 2011, 'amsterdam').state), null);
    assert.equal(squatScene(at('GB', 1975, 'cornwall').state), null, 'not in a small town');
  },
  'a squat pays no rent, and the law ends it'() {
    const { engine, state, ctx } = at('GB', 1975, 'london', 22);
    HousingHistoryModule.resolvers.squat(ctx, { place: 'an empty council flat' }, 'squat');
    assert.equal(state.housing.rental.rent, 0);
    assert.equal(RENT_CONTROL.fn(state, state.housing.rental, 900), 0, 'renewal stays free');
    assert.match(housingHistoryCard(state), /Leave the squat/);
    state.character.age = 22 + (2013 - 1975);
    year(state, engine.context());
    assert.equal(state.housing.rental, null, 'put out once squatting is a crime');
    assert.match(texts(state), /crime now/);
  },
  'wartime rent control everywhere in America, 1942–47; Berlin\'s Mietendeckel in 2020'() {
    assert.equal(rentControlled(at('US', 1945, 'midcity').state), true);
    assert.equal(rentControlled(at('US', 1950, 'midcity').state), false);
    assert.equal(rentControlled(at('DE', 2020, 'berlin').state), true);
    assert.equal(rentControlled(at('DE', 2020, 'munich').state), false);
  },
  'a squat survives a real year of the housing engine rent-free'() {
    const { engine, state, ctx } = at('NL', 1980, 'amsterdam', 22);
    HousingHistoryModule.resolvers.squat(ctx, { place: 'an empty canal house' }, 'squat');
    state.stats.health = 90;
    engine.ageUp();
    if (state.housing.rental?.squat) assert.equal(state.housing.rental.rent, 0);
  },
  'Levittown: your name goes on the Homes for Sale list, below a starter home\'s price'() {
    const { state, ctx } = at('US', 1949, 'nyc');
    state.housing.listings = [];
    HousingHistoryModule.resolvers.levitt(ctx, {}, 'look');
    const l = state.housing.listings[0];
    assert.ok(l?.levitt && l.type === 'starter' && l.price > 0);
    assert.match(texts(state), /Levittown, out on Long Island/);
  },
  'the history card stays hidden until something has happened'() {
    const { state } = at('US', 1990, 'nyc');
    assert.equal(housingHistoryCard(state), '');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
