/**
 * Gambling by country and era (life/Gambling.js): what was legal where and when, a flutter that
 * costs money on average, and a habit that can become an addiction.
 *
 *   node tests/gambling.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { lotteryHere, bookieHere, casinoHere, slotsHere, onlineHere, poolsHere, gamesHere } from '../src/modules/life/Gambling.js';
import { gamblingCard } from '../src/ui/views/GamblingCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function at(countryId, year, { age = 30, regionId, seed = 1 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'female', countryId, startYear: year - age });
  state.character.age = age;
  state.prompts = [];
  if (regionId) state.character.regionId = regionId;
  return { engine, state };
}

const tests = {
  'Britain: no lottery from 1826 to 1994; betting shops from 1961; the pools from 1923'() {
    assert.equal(lotteryHere(at('GB', 1950).state), null);
    assert.match(lotteryHere(at('GB', 1995).state).name, /National Lottery/);
    assert.equal(bookieHere(at('GB', 1950).state).illegal, true);
    assert.match(bookieHere(at('GB', 1962).state).name, /betting shop/);
    assert.match(poolsHere(at('GB', 1935).state).name, /pools/);
    assert.match(casinoHere(at('GB', 1965).state).name, /gaming club/);
  },
  'America: Nevada from 1931, the numbers before the state lottery, sportsbooks after 2018'() {
    assert.ok(casinoHere(at('US', 1940, { regionId: 'lasvegas' }).state));
    assert.equal(casinoHere(at('US', 1960, { regionId: 'nyc' }).state), null);
    assert.equal(lotteryHere(at('US', 1960, { regionId: 'nyc' }).state).illegal, true);
    assert.match(lotteryHere(at('US', 1970, { regionId: 'nyc' }).state).name, /New York State Lottery/);
    assert.equal(lotteryHere(at('US', 2000, { regionId: 'lasvegas' }).state).illegal, true, 'Nevada has no lottery');
    assert.equal(bookieHere(at('US', 2010, { regionId: 'nyc' }).state).illegal, true);
    assert.ok(!bookieHere(at('US', 2020, { regionId: 'nyc' }).state).illegal);
    assert.equal(onlineHere(at('US', 2010, { regionId: 'nyc' }).state).illegal, true);
  },
  'elsewhere: banned, communist, pachinko, Monte Carlo'() {
    assert.deepEqual(gamesHere(at('SA', 2000).state), []);
    assert.equal(casinoHere(at('CN', 1970).state), null);
    assert.equal(lotteryHere(at('CN', 1970).state), null);
    assert.ok(lotteryHere(at('CN', 1995).state));
    assert.match(slotsHere(at('JP', 1960).state).name, /pachinko/);
    assert.equal(casinoHere(at('JP', 2020).state), null);
    assert.match(casinoHere(at('MC', 1900).state).name, /Monte-Carlo/);
    assert.match(lotteryHere(at('ES', 1900).state).name, /Lotería Nacional/);
    assert.deepEqual(gamesHere(at('GB', 2000, { age: 15 }).state), [], 'not for children');
  },
  'a flutter costs money on average and feeds a habit'() {
    const { engine, state } = at('GB', 2005);
    state.finances.cash = 1_000_000;
    const start = state.finances.cash;
    for (let i = 0; i < 40; i++) {
      for (const g of gamesHere(state)) engine.dispatch('gambling.play', g.id);
      state.yearly = {};
      state.gambling.hook = Math.min(state.gambling.hook, 20);
    }
    assert.ok(state.gambling.played >= 40 * 5);
    assert.ok(state.finances.cash < start, 'the house wins');
    assert.ok(state.gambling.net < 0);
    // Once it has its hooks in, an addiction follows.
    state.gambling.hook = 95;
    for (let i = 0; i < 60 && !state.health.conditions.some((c) => c.id === 'gambling'); i++) { engine.dispatch('gambling.play', 'online'); state.yearly = {}; state.gambling.hook = 95; }
    assert.ok(state.health.conditions.some((c) => c.id === 'gambling'), 'a gambling addiction');
  },
  'the card'() {
    const { state } = at('AU', 1990);
    const html = gamblingCard(state);
    assert.match(html, /A Flutter/);
    assert.match(html, /pokies/);
    assert.doesNotMatch(html, /undefined|NaN/);
    assert.equal(gamblingCard(at('SA', 1990).state), '');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
