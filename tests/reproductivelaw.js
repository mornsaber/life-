/**
 * The law of sex and reproduction by country and year (people/ReproductiveLaw.js): the abortion
 * regime in detail, the ways open when it is a crime, contraception law, the one-child policy.
 *
 *   node tests/reproductivelaw.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { abortionRegime, contraceptionLaw, endOptions, methodAvailable, ageOfConsent, birthQuota } from '../src/modules/people/ReproductiveLaw.js';
import { rightsSummary } from '../src/modules/legal/Rights.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function woman({ countryId = 'US', year = 1960, age = 25, seed = 3, regionId = null, married = true } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age; state.character.gender = 'female'; state.legal.record = []; state.prompts = [];
  if (regionId) state.character.regionId = regionId;
  state.people.list = state.people.list.filter((p) => !['spouse', 'partner', 'fiance', 'child'].includes(p.relation));
  if (married) state.people.list.push({ id: 'hub', firstName: 'Tom', lastName: state.character.lastName, gender: 'male', relation: 'spouse', ageOffset: 2, alive: true, relationship: 80, income: 0 });
  return { engine, state };
}
const regime = (o) => { const { state } = woman(o); assert.equal(yearNow(state), o.year); return abortionRegime(state).regime; };

const tests = {
  'abortion law follows each country\'s dates'() {
    try {
      assert.equal(regime({ countryId: 'GB', year: 1950 }), 'narrow', 'Bourne');
      assert.equal(regime({ countryId: 'GB', year: 1970 }), 'grounds', 'Abortion Act');
      assert.equal(regime({ countryId: 'RU', year: 1925 }), 'lawful', 'Soviet 1920');
      assert.equal(regime({ countryId: 'RU', year: 1940 }), 'banned', 'Stalin 1936');
      assert.equal(regime({ countryId: 'RU', year: 1960 }), 'lawful', '1955 repeal');
      assert.equal(regime({ countryId: 'RO', year: 1970 }), 'banned', 'Decree 770');
      assert.equal(regime({ countryId: 'RO', year: 1962 }), 'lawful', 'before Decree 770');
      assert.equal(regime({ countryId: 'IE', year: 2010 }), 'banned');
      assert.equal(regime({ countryId: 'IE', year: 2020 }), 'lawful');
      assert.equal(regime({ countryId: 'FR', year: 1976 }), 'lawful', 'loi Veil');
      assert.equal(regime({ countryId: 'PL', year: 1980 }), 'lawful');
      assert.equal(regime({ countryId: 'PL', year: 2000 }), 'narrow');
      assert.equal(regime({ countryId: 'US', year: 1990, regionId: 'sunbelt' }), 'lawful', 'Roe');
      assert.equal(regime({ countryId: 'US', year: 2023, regionId: 'sunbelt' }), 'banned', 'Texas after Dobbs');
      assert.equal(regime({ countryId: 'US', year: 2023, regionId: 'chicago' }), 'lawful', 'Illinois after Dobbs');
      assert.equal(regime({ countryId: 'US', year: 1840 }), 'quickening');
    } finally { setCurrentCountry('US'); }
  },
  'where it is a crime: doctors, the boat to England, or a back room'() {
    try {
      const { state } = woman({ countryId: 'IE', year: 1975 });
      const ids = endOptions(state).map((o) => o.id);
      assert.deepEqual(ids, ['endTravel', 'endBackstreet']);
      assert.match(endOptions(state)[0].label, /England/);
      const gb = woman({ countryId: 'GB', year: 1950 }).state;
      assert.ok(endOptions(gb).some((o) => o.id === 'endDoctors'), 'Bourne: a doctor may certify');
      const ro = woman({ countryId: 'RO', year: 1975 }).state;
      assert.deepEqual(endOptions(ro).map((o) => o.id), ['endBackstreet'], 'no way out of Ceaușescu\'s Romania');
    } finally { setCurrentCountry('US'); }
  },
  'an unplanned pregnancy prompt resolves by the law of its day'() {
    try {
      const { engine, state } = woman({ countryId: 'IE', year: 1975, seed: 9 });
      state.finances.cash = 100000;
      state.repro = { method: 'none', seen: {} };
      let q = null;
      for (let i = 0; i < 12 && !q; i++) { state.prompts = []; engine.ageUp(); q = state.prompts.find((p) => p.type === 'repro.pregnancy'); if (state.people.expecting) state.people.expecting = null; }
      assert.ok(q, 'with nothing used, a pregnancy came within a few years');
      assert.ok(q.options.some((o) => o.id === 'endTravel'));
      for (const p of [...state.prompts]) if (p.id !== q.id) engine.resolvePrompt(p.id, p.options[0].id);
      engine.resolvePrompt(q.id, 'endTravel');
      assert.ok(state.log.flatMap((y) => y.entries).some((e) => /boat to England/.test(e.text)));
    } finally { setCurrentCountry('US'); }
  },
  'contraception law: Comstock, Ireland 1979, the unmarried'() {
    try {
      assert.equal(contraceptionLaw(woman({ countryId: 'US', year: 1900 }).state).status, 'banned');
      assert.equal(contraceptionLaw(woman({ countryId: 'US', year: 1975 }).state).status, 'open');
      const ie = woman({ countryId: 'IE', year: 1981, married: false }).state;
      assert.equal(contraceptionLaw(ie).status, 'restricted');
      assert.equal(methodAvailable(ie, 'pill').ok, false, 'bona fide family planning: married couples');
      assert.equal(methodAvailable(woman({ countryId: 'IE', year: 1981 }).state, 'pill').ok, true);
      assert.equal(ageOfConsent(woman({ countryId: 'GB', year: 1890 }).state).age, 16);
      assert.ok(rightsSummary(woman({ countryId: 'IE', year: 1960 }).state).some((r) => r.label === 'Contraception' && r.bad));
    } finally { setCurrentCountry('US'); }
  },
  'the one-child policy: one birth, then fines'() {
    try {
      const { engine, state } = woman({ countryId: 'CN', year: 1990 });
      assert.equal(birthQuota(state), 1);
      state.people.list.push({ id: 'k1', firstName: 'Mei', lastName: state.character.lastName, gender: 'female', relation: 'child', ageOffset: -25, alive: true, relationship: 80, income: 0 });
      state.people.expecting = { since: state.character.age - 1 };
      state.prompts = [];
      engine.ageUp();
      const q = state.prompts.find((p) => p.type === 'repro.outOfPlan');
      assert.ok(q, 'an out-of-plan birth is reported');
      const cash = state.finances.cash;
      engine.resolvePrompt(q.id, 'pay');
      assert.ok(state.finances.cash < cash, 'fined');
      assert.equal(birthQuota(woman({ countryId: 'CN', year: 2018 }).state), 2);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
