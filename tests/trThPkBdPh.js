/**
 * Türkiye, Thailand, Pakistan and Bangladesh as full packs (no leftover nation() entry), the Philippines'
 * Commonwealth and occupation; the governments, names, money, call-ups and episodes of their day.
 *
 *   node tests/trThPkBdPh.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PACKS } from '../src/modules/world/packs/index.js';
import { eraLayer, setEraYear, setEraState, periodText, COLONIES } from '../src/modules/world/Eras.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { FORCES } from '../src/modules/world/NationalForces.js';
import { LOCAL_AGENCIES } from '../src/modules/world/LocalAgencies.js';
import { AGENCIES } from '../src/modules/world/NationalAgencies.js';
import { LEGISLATURES } from '../src/modules/politics/NationalOffices.js';
import { COUNTRY_EPISODES } from '../src/modules/world/CountryEpisodes.js';
import { ERA_CONSCRIPTION } from '../src/modules/world/Conscription.js';
import { CURRENCY_HISTORY } from '../src/modules/world/data/currencies.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, startYear) => new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES }).newLife({ countryId, startYear, gender: 'male' });
const regimeIn = (state, cc, y) => {
  state.era.year = y;
  setEraYear(y);
  const r = eraLayer({ ...state, character: { ...state.character, age: y - state.character.birthYear, countryId: cc, regionId: null } })[cc];
  setEraYear(null);
  return r?.name ?? '';
};

const tests = {
  'one full pack each, built on the Philippines, with local institutions'() {
    for (const id of ['TR', 'TH', 'PK', 'BD']) {
      const mine = PACKS.filter((p) => p.id === id);
      assert.equal(mine.length, 1, `${id} listed once`);
      assert.ok(!mine[0].nation, `${id} is a full pack`);
      assert.equal(mine[0].basedOn, 'PH');
    }
    assert.match(LOCAL_AGENCIES.TR.police.name, /Emniyet/);
    assert.match(AGENCIES.TR.gendarmerie.name, /Jandarma/);
    assert.match(AGENCIES.TR.intelligence.name, /MİT/);
    assert.equal(LOCAL_AGENCIES.TH.police.name, 'Royal Thai Police');
    assert.match(AGENCIES.PK.fbi.name, /FIA/);
    assert.match(AGENCIES.PK.gendarmerie.name, /Rangers/);
    assert.match(LOCAL_AGENCIES.PK.fire.name, /Rescue 1122/);
    assert.match(LOCAL_AGENCIES.BD.fire.name, /Fire Service and Civil Defence/);
    assert.match(LEGISLATURES.BD.lower.name, /Jatiya Sangsad/);
    assert.match(LEGISLATURES.TR.lower.name, /Grand National Assembly/);
    assert.equal(FORCES.TR.conscription.months, 6);
    assert.equal(FORCES.TH.conscription.kind, 'lottery');
    assert.equal(FORCES.PK.conscription, null);
    assert.match(FORCES.TH.branches.army.officer[6], /Phan Ek Phiset/);
    assert.equal(FORCES.PK.branches.army.officer[6], 'Brigadier');
    assert.equal(FORCES.BD.branches.army.officer[6], 'Brigadier General');
    assert.equal(COUNTRIES.BD.currency.code, 'BDT');
  },
  'governments of their day'() {
    const s = life('TR', 1900);
    s.era.events = { ...s.era.events, ottomanEnd: { year: 1922 } };
    assert.match(regimeIn(s, 'TR', 1935), /one-party/);
    assert.match(regimeIn(s, 'TR', 1955), /Democrat Party/);
    assert.match(regimeIn(s, 'TR', 1981), /12 September/);
    const th = life('TH', 1900);
    assert.match(regimeIn(th, 'TH', 1920), /absolute monarchy/);
    assert.match(regimeIn(th, 'TH', 1960), /Sarit/);
    assert.match(regimeIn(th, 'TH', 1974), /14 October/);
    const pk = life('PK', 1950);
    assert.match(regimeIn(pk, 'PK', 1960), /Ayub/);
    assert.match(regimeIn(pk, 'PK', 1980), /Zia/);
    const bd = life('BD', 1960);
    bd.era.colonies = { ...bd.era.colonies, BD: { done: [0, 1] } };
    assert.match(regimeIn(bd, 'BD', 1985), /Ershad/);
    assert.match(regimeIn(bd, 'BD', 1995), /democracy/);
  },
  'the Philippines: Insular Government, Commonwealth, occupation, restoration'() {
    const names = COLONIES.PH.map((st) => `${st.ruler} ${st.name} ${st.until}`);
    assert.equal(names.length, 5);
    assert.match(names[2], /^US the Commonwealth.*1942$/);
    assert.match(names[3], /^JP .*occupied.*1945$/);
    assert.ok(ERA_CONSCRIPTION.PH.some((p) => p.from === 1936));
    assert.ok(ERA_CONSCRIPTION.TR.some((p) => p.from === 1927 && p.scheme.months.male === 24));
  },
  'names of the day'() {
    const s = life('PK', 1960);
    try {
      setEraState(s);
      setCurrentCountry('PK');
      setEraYear(1970);
      assert.equal(periodText('Federal Investigation Agency (FIA)'), 'Special Police Establishment (SPE)');
      assert.equal(periodText('Faisalabad'), 'Lyallpur');
      assert.equal(periodText('Dhaka'), 'Dacca');
      assert.equal(periodText('Bangladesh Police'), 'East Pakistan Police');
      setEraYear(1985);
      assert.equal(periodText('Philippine National Police'), 'Philippine Constabulary–Integrated National Police (PC-INP)');
      assert.equal(periodText('Royal Thai Police'), 'the Police Department (Ministry of Interior)');
      assert.match(periodText('YKS (the higher education exam, ÖSYM)'), /ÖSS/);
      setEraYear(1925);
      assert.equal(periodText('Royal Thai Army'), 'Royal Siamese Army');
      // An acronym is renamed only in its own country.
      setEraYear(1970);
      assert.equal(periodText('SGK'), 'SGK');
    } finally {
      setEraYear(null);
      setEraState(null);
      setCurrentCountry('US');
    }
  },
  'money of the day and episodes'() {
    assert.ok(CURRENCY_HISTORY.TR.some(([until, code]) => until === 2005 && code === 'TRL'));
    assert.ok(CURRENCY_HISTORY.BD.some(([until, code]) => until === 1972 && code === 'PKR'));
    const ids = new Set(COUNTRY_EPISODES.map((e) => e.id));
    for (const id of ['tr.alphabet', 'tr.gezi', 'th.1932', 'th.oct14', 'pk.chagai', 'bd.ekushey', 'bd.july2024', 'ph.bataan', 'ph.martial']) assert.ok(ids.has(id), id);
    assert.equal(ids.size, COUNTRY_EPISODES.length, 'episode ids are unique');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`ok - ${name}`); } catch (e) { failed++; console.log(`not ok - ${name}\n  ${e.stack.split('\n').slice(0, 4).join('\n  ')}`); }
}
if (failed) { console.log(`${failed} failed`); process.exit(1); }
