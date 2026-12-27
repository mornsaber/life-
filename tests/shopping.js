/**
 * Shopping of the day: era-correct places to shop by country and year, the slate, the law of the
 * shop door, real openings in your city, and the queue in a shortage economy.
 *
 *   node tests/shopping.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { venuesNow, hoursNow, shopWayNow, plannedHere, openedHere, ShoppingModule } from '../src/modules/life/shopping/Shopping.js';
import { foodDressCards } from '../src/ui/views/FoodDressCards.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1950, age = 30, regionId = null, seed = 4 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age; state.prompts = [];
  if (regionId) state.character.regionId = regionId;
  return { engine, state, ctx: engine.context() };
}
const at = (state, year) => { state.character.birthYear = year - state.character.age; };
const ids = (state) => venuesNow(state).map((v) => v.id);
const logged = (state, re) => state.log.some((b) => (b.entries ?? []).some((l) => re.test(l.text)));

const tests = {
  'America: catalogue to mall to online, each in its years'() {
    const { state } = life({ countryId: 'US', startYear: 1850, regionId: 'chicago' });
    at(state, 1880);
    let v = ids(state);
    assert.ok(v.includes('dept') && v.includes('catalogue') && v.includes('market') && v.includes('corner'));
    assert.ok(!v.includes('supermarket') && !v.includes('mall') && !v.includes('online') && !v.includes('queue'));
    assert.match(venuesNow(state).find((x) => x.id === 'catalogue').label, /Montgomery Ward/);
    at(state, 1960);
    v = ids(state);
    assert.ok(v.includes('supermarket') && v.includes('mall') && v.includes('chain'));
    assert.match(venuesNow(state).find((x) => x.id === 'catalogue').label, /Sears/);
    at(state, 2010);
    v = ids(state);
    assert.ok(v.includes('online') && v.includes('bigBox') && !v.includes('catalogue'), 'the big book ended in 1993');
    assert.match(venuesNow(state).find((x) => x.id === 'online').text, /Prime/);
    setCurrentCountry('US');
  },
  'a child gets the Wish Book, not an order form'() {
    const { state } = life({ countryId: 'US', startYear: 1950, age: 9, regionId: 'smalltown' });
    at(state, 1960);
    const cat = venuesNow(state).find((x) => x.id === 'catalogue');
    assert.match(cat.label, /Wish Book/);
    assert.equal(cat.cost, 0);
    assert.ok(!ids(state).includes('dept'), 'no department store in a small town');
    setCurrentCountry('US');
  },
  'shortage economies: the queue and the hard-currency shop'() {
    const { state } = life({ countryId: 'DE', startYear: 1940, regionId: 'leipzig' });
    at(state, 1975);
    assert.ok(plannedHere(state));
    let v = ids(state);
    assert.ok(v.includes('queue') && v.includes('hard') && v.includes('coop'));
    assert.ok(!v.includes('supermarket') && !v.includes('online') && !v.includes('catalogue'));
    assert.match(venuesNow(state).find((x) => x.id === 'hard').label, /Intershop/);
    assert.match(shopWayNow(state), /Vitamin B/);
    const { state: s2 } = life({ countryId: 'DE', startYear: 1940, regionId: 'munich' });
    at(s2, 1975);
    assert.ok(!plannedHere(s2) && ids(s2).includes('supermarket') && !ids(s2).includes('hard'));
    setCurrentCountry('US');
  },
  'the law of the shop door changes, and is logged when it does'() {
    const { state, ctx } = life({ countryId: 'GB', startYear: 1940, age: 40, regionId: 'london' });
    at(state, 1993);
    assert.equal(hoursNow(state).id, 'gb2');
    ShoppingModule.onAgeUp(ctx);
    at(state, 1994);
    ShoppingModule.onAgeUp(ctx);
    assert.ok(logged(state, /Sunday Trading Act 1994/));
    state.character.regionId = 'edinburgh';
    assert.equal(hoursNow(state).id, 'scot');
    state.character.countryId = 'DE';
    at(state, 1960); assert.equal(hoursNow(state).id, 'de1');
    at(state, 2000); assert.equal(hoursNow(state).id, 'de2');
    at(state, 2010); assert.equal(hoursNow(state).id, 'de3');
    setCurrentCountry('US');
  },
  'real openings in your city, in their year'() {
    const { state, ctx } = life({ countryId: 'GB', startYear: 1870, regionId: 'london' });
    at(state, 1909);
    ShoppingModule.onAgeUp(ctx);
    assert.ok(logged(state, /Selfridges has opened/));
    assert.ok(openedHere(state).some((o) => o.y === 1849));
    assert.ok(!openedHere(state).some((o) => o.y === 1931));
    setCurrentCountry('US');
  },
  'shopping costs money once a year; short at the corner shop, it goes on the slate'() {
    const { engine, state, ctx } = life({ countryId: 'GB', startYear: 1900, age: 30, regionId: 'manchester' });
    at(state, 1930);
    state.finances.cash = 5000;
    engine.dispatch('shopDay.go', 'chain');
    const after = state.finances.cash;
    assert.ok(after < 5000);
    engine.dispatch('shopDay.go', 'chain');
    assert.equal(state.finances.cash, after, 'once a year');
    state.finances.cash = 0;
    engine.dispatch('shopDay.go', 'corner');
    assert.ok(state.shopDay.slate > 0);
    assert.ok(logged(state, /on tick/));
    ShoppingModule.onAgeUp(ctx);
    assert.equal(state.shopDay.slate, 0);
    assert.ok(state.finances.cash < 0, 'the book was settled');
    const html = foodDressCards(state);
    assert.match(html, /Shopping of the Day/);
    assert.match(html, /shopDay\.go/);
    setCurrentCountry('US');
  },
  'something has come in: the one prompt, in a shortage economy'() {
    let found = null;
    for (let seed = 1; seed < 40 && !found; seed++) {
      const l = life({ countryId: 'DE', startYear: 1940, regionId: 'leipzig', seed });
      l.state.world.seed = seed;
      at(l.state, 1978);
      ShoppingModule.onAgeUp(l.ctx);
      if (l.state.prompts.some((p) => p.type === 'shopDay.delivery')) found = l;
    }
    assert.ok(found, 'a delivery prompt');
    const p = found.state.prompts.find((x) => x.type === 'shopDay.delivery');
    found.engine.resolvePrompt(p.id, 'blat');
    assert.ok(logged(found.state, /manager|under the counter/));
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); setCurrentCountry('US'); }
}
if (failed) process.exit(1);
