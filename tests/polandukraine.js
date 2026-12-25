/**
 * Poland and Ukraine as full country packs: one source each, local institutions today, and the
 * governments, money and names of their day (partition, Sanation, occupation, the People's
 * Republic, martial law; the Ukrainian People's Republic, Soviet Ukraine, the militsiya).
 *
 *   node tests/polandukraine.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PACKS } from '../src/modules/world/packs/index.js';
import { eraLayer, setEraYear, setEraState, periodText } from '../src/modules/world/Eras.js';
import { CURRENCY_HISTORY } from '../src/modules/world/data/currencies.js';
import { LOCAL_AGENCIES } from '../src/modules/world/LocalAgencies.js';
import { AGENCIES } from '../src/modules/world/NationalAgencies.js';
import { LEGISLATURES } from '../src/modules/politics/NationalOffices.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, startYear) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  return engine.newLife({ countryId, startYear });
};
/** The government a country had in a year, in a world where history ran its usual course. */
const regimeIn = (state, cc, y, events) => {
  state.era.events = { ...state.era.events, ...events };
  state.era.year = y;
  setEraYear(y);
  const r = eraLayer({ ...state, character: { ...state.character, age: y - state.character.birthYear, countryId: cc, regionId: null } })[cc];
  setEraYear(null);
  return r?.name ?? '';
};

const tests = {
  'one full pack each, built on Germany, with local institutions'() {
    for (const id of ['PL', 'UA']) {
      const packs = PACKS.filter((p) => p.id === id);
      assert.equal(packs.length, 1, `${id} has one source`);
      assert.ok(!packs[0].nation, `${id} is a full pack`);
      assert.equal(packs[0].basedOn, 'DE');
    }
    assert.equal(LOCAL_AGENCIES.PL.statePolice.name, 'Policja');
    assert.match(LOCAL_AGENCIES.PL.fire.name, /Państwowa Straż Pożarna/);
    assert.equal(LEGISLATURES.PL.lower.name, 'Sejm');
    assert.equal(LEGISLATURES.UA.lower.name, 'Verkhovna Rada');
    assert.match(AGENCIES.UA.gendarmerie.name, /National Guard/);
    assert.match(AGENCIES.UA.intelligence.name, /SBU/);
    assert.equal(COUNTRIES.PL.currency.code, 'PLN');
    assert.equal(COUNTRIES.UA.currency.code, 'UAH');
  },
  'the money of the day: roubles before 1918, the karbovanets before the hryvnia'() {
    assert.equal(CURRENCY_HISTORY.PL[0][1], 'RUB');
    assert.ok(CURRENCY_HISTORY.UA.some(([until, code, , , rate]) => until === 1996 && code === 'UAK' && rate === 100000));
  },
  'Poland\'s governments: the Second Republic, Sanation, occupation, martial law'() {
    const state = life('PL', 1925);
    const ev = (o, ended = {}) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { year: v, ...(ended[k] ? { ended: ended[k] } : {}) }]));
    assert.match(regimeIn(state, 'PL', 1922, {}), /Second Polish Republic/);
    assert.match(regimeIn(state, 'PL', 1930, {}), /Sanation/);
    assert.match(regimeIn(state, 'PL', 1941, ev({ fascismDE: 1933, ww2: 1939 })), /occupied Poland/);
    assert.match(regimeIn(state, 'PL', 1982, ev({ fascismDE: 1933, ww2: 1939, russianRevolution: 1917, coldWar: 1947 }, { ww2: 1945 })), /martial law/);
    assert.match(regimeIn(state, 'PL', 1975, ev({ fascismDE: 1933, ww2: 1939, russianRevolution: 1917, coldWar: 1947 }, { ww2: 1945 })), /People's Republic/);
  },
  'Ukraine between the empires: the People\'s Republic and the civil war'() {
    const state = life('UA', 1915);
    // The empire's stage ended in 1918 (world/Eras.js records it as the years pass).
    state.era.colonies = { ...state.era.colonies, UA: { done: [0] } };
    assert.match(regimeIn(state, 'UA', 1919, {}), /Ukrainian People's Republic/);
  },
  'names of the day: militsiya, NFZ and police ranks'() {
    const pl = life('PL', 1975);
    setCurrentCountry('PL');
    try {
      setEraState(pl);
      setEraYear(1975);
      assert.match(periodText('Komenda Miejska Policji w Krakowie'), /Milicji Obywatelskiej/);
      assert.equal(periodText('Komisarz'), 'Porucznik MO');
      assert.match(periodText('the National Health Fund (NFZ)'), /ZOZ/);
      setEraYear(1930);
      assert.equal(periodText('Policja'), 'Policja Państwowa');
      setEraYear(2008);
      assert.match(periodText('National Police of Ukraine'), /Militsiya/);
      assert.equal(periodText('Kapitan politsii'), 'Kapitan militsii');
    } finally {
      setEraYear(null);
      setEraState(null);
      setCurrentCountry('US');
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
