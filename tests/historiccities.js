/**
 * Historic cities (life/historiccity/HistoricCity.js): Victorian London, Belle Époque Paris,
 * Weimar Berlin, Shanghai between the wars and Jazz Age New York — the district by class, the
 * year's events, the choices that mattered, the scene, and the card on the Home tab.
 *
 *   node tests/historiccities.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { setEraYear, setEraState } from '../src/modules/world/Eras.js';
import { CITIES, MOMENTS } from '../src/modules/life/historiccity/CityData.js';
import { HistoricCityModule, cityHere, districtOf, districtsAt, moveCheck } from '../src/modules/life/historiccity/HistoricCity.js';
import { historicCityCard } from '../src/ui/views/HistoricCityCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A grown life in `region` in year `y` (after one tick of the module). */
function life(countryId, region, y, { age = 30, cash = 2000, ancestry, tick = true } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - age, ...(ancestry ? { ancestry } : {}) });
  state.character.birthYear = y - age; state.character.age = age; state.character.regionId = region;
  state.prompts = []; state.legal.record = []; state.finances.cash = cash;
  setEraYear(y); setEraState(state);
  if (tick) HistoricCityModule.onAgeUp(engine.context());
  return { engine, state };
}
const texts = (state) => state.historicCity.log.map((e) => e.text).join('\n');

const tests = {
  'Victorian London, 1888: a district by class, the year\'s events, and the card'() {
    const { state } = life('GB', 'london', 1888);
    assert.ok(cityHere(state), 'London is in its span');
    const d = districtOf(state);
    assert.ok(d.tier <= 1, `a working Londoner lives in ${d.name}`);
    assert.match(texts(state), /Whitechapel/);
    assert.match(texts(state), /match-girls/);
    const html = historicCityCard(state);
    assert.match(html, /Victorian London/);
    assert.match(html, /Underground/, 'the Underground runs by 1888');
    assert.doesNotMatch(html, /Twopenny Tube/);
    setCurrentCountry('US');
  },
  'out of its span, nothing: London in 1905, Berlin in 1912'() {
    const a = life('GB', 'london', 1905);
    assert.equal(cityHere(a.state), null);
    assert.equal(historicCityCard(a.state), '');
    const b = life('DE', 'berlin', 1912);
    assert.equal(b.state.historicCity, undefined);
    setCurrentCountry('US');
  },
  'the rookery of St Giles is cleared: you move on'() {
    const { engine, state } = life('GB', 'london', 1840, { cash: -50 });
    state.career.job = null;
    state.historicCity.district = 'stGiles';
    state.character.age += 8; // 1848
    setEraYear(1848); setEraState(state);
    HistoricCityModule.onAgeUp(engine.context());
    assert.notEqual(state.historicCity.district, 'stGiles');
    assert.match(texts(state), /pulled down/);
    setCurrentCountry('US');
  },
  'move up a district, once a year, if you can pay'() {
    const { engine, state } = life('FR', 'paris', 1895, { cash: 0 });
    const from = districtOf(state);
    assert.ok(from.tier < 3);
    const poor = moveCheck(state, 'up', engine.context().today);
    assert.equal(poor.ok, false, 'no money, no move');
    state.finances.cash = 1e6;
    engine.dispatch('historicCity.move', 'up');
    assert.equal(districtOf(state).tier, from.tier + 1);
    assert.equal(moveCheck(state, 'up', engine.context().today).reason, 'You moved this year');
    setCurrentCountry('US');
  },
  'the colour line in 1920s New York: Black New Yorkers live in Harlem'() {
    const black = life('US', 'nyc', 1925, { ancestry: 'black' });
    assert.ok(districtOf(black.state).black, `${districtOf(black.state).name} is in Harlem`);
    const white = life('US', 'nyc', 1925, { ancestry: 'white' });
    assert.ok(!districtOf(white.state).black, `${districtOf(white.state).name}`);
    assert.match(historicCityCard(black.state), /work but not sit/, 'the Cotton Club\'s colour line');
  },
  'the Kapp general strike: a choice, remembered'() {
    const { engine, state } = life('DE', 'berlin', 1920);
    const p = state.prompts.find((x) => x.type === 'historicCity.moment');
    assert.ok(p, 'asked about the general strike');
    engine.resolvePrompt(p.id, 'strike');
    assert.equal(state.historicCity.flags.struck, true);
    assert.match(texts(state), /Kapp had fled/);
    setCurrentCountry('US');
  },
  'the cabaret world closes in 1933'() {
    const { engine, state } = life('DE', 'berlin', 1928);
    engine.dispatch('historicCity.scene');
    assert.equal(state.historicCity.scene, true);
    state.character.age += 5; setEraYear(1933); setEraState(state);
    state.prompts = [];
    HistoricCityModule.onAgeUp(engine.context());
    assert.equal(state.historicCity.scene, false);
    assert.match(texts(state), /Eldorado/);
    setCurrentCountry('US');
  },
  'buying on margin in 1928, and Black Tuesday'() {
    const { engine, state } = life('US', 'nyc', 1928, { cash: 50000 });
    const p = state.prompts.find((x) => x.type === 'historicCity.moment');
    engine.resolvePrompt(p.id, 'margin');
    state.character.age += 1; setEraYear(1929); setEraState(state);
    state.prompts = [];
    const before = state.finances.cash;
    HistoricCityModule.onAgeUp(engine.context());
    assert.ok(state.finances.cash < before);
    assert.match(texts(state), /margin call/i);
  },
  'Shanghai 1937: going west to the interior'() {
    const { engine, state } = life('CN', 'shanghai', 1937);
    const p = state.prompts.find((x) => x.type === 'historicCity.moment');
    assert.ok(p, 'the Battle of Shanghai');
    engine.resolvePrompt(p.id, 'interior');
    assert.equal(state.character.regionId, 'chengdu');
    setCurrentCountry('US');
  },
  'a few real years in London, 1849–1853, through the engine'() {
    const { engine, state } = life('GB', 'london', 1848, { tick: false });
    for (let i = 0; i < 5 && state.character.alive; i += 1) {
      for (let n = 0; n < 20 && state.prompts.length; n += 1) { const p = state.prompts[0]; engine.resolvePrompt(p.id, p.options.find((o) => !o.disabled).id); }
      state.prompts = [];
      engine.ageUp();
    }
    if (state.character.alive) assert.match(texts(state), /Great Exhibition|cholera/i);
    setCurrentCountry('US');
  },
  'the data holds together: events in span, a district for every tier and year'() {
    for (const [id, c] of Object.entries(CITIES)) {
      for (const y of Object.keys(c.events).map(Number)) assert.ok(y >= c.from && y <= c.to, `${id} ${y}`);
      for (let y = c.from; y <= c.to; y += 1) {
        for (const black of id === 'nyc' ? [false, true] : [false]) {
          const fake = { character: { countryId: c.country, regionId: id, ancestryChoice: black ? 'black' : 'white', skinTone: black ? 5 : 1 }, people: { list: [] } };
          const city = { id, ...c };
          const tiers = [0, 1, 2, 3].filter((t) => districtsAt(fake, city, t, y).length);
          assert.ok(tiers.includes(0) && tiers.includes(1), `${id} ${y} ${black ? 'black' : ''}: tiers ${tiers}`);
        }
        assert.ok(c.transport(y).length && c.nightlife(y, false).length, `${id} ${y}`);
      }
    }
    for (const key of Object.keys(MOMENTS)) {
      const [id, y] = key.split(':');
      assert.ok(CITIES[id] && +y >= CITIES[id].from && +y <= CITIES[id].to, key);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
  setCurrentCountry('US');
}
if (failed) process.exit(1);
