/**
 * Childbirth by era (people/Childbirth.js, health/ChildbirthEras.js): where babies were born, the
 * mother's risk by country and year, the choice of where to give birth, the father's place, the
 * leave a job gave, and thalidomide's years.
 *
 *   node tests/childbirth.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { maternalRisk } from '../src/modules/health/PeriodHealth.js';
import { hospitalShare, maternalMortality, caesareanRate } from '../src/modules/health/ChildbirthEras.js';
import { planOptions, birthScene, leaveOffer, thalidomideRisk, midwifeOf } from '../src/modules/people/Childbirth.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 1950, age = 26, seed = 5, gender = 'female' } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age; state.character.gender = gender; state.legal.record = []; state.prompts = [];
  state.people.list = state.people.list.filter((p) => !['spouse', 'partner', 'fiance', 'child'].includes(p.relation));
  state.people.list.push({ id: 'sp', firstName: gender === 'female' ? 'Tom' : 'Ann', lastName: state.character.lastName, gender: gender === 'female' ? 'male' : 'female', relation: 'spouse', ageOffset: 1, alive: true, relationship: 80, income: 0 });
  return { engine, state };
}
const allLog = (state) => state.log.flatMap((y) => y.entries.map((e) => e.text)).join('\n');
const fixed = (v) => ({ chance: (p) => v < p, int: (a) => a, pick: (xs) => xs[0] });

const tests = {
  'where babies were born, by country and year'() {
    assert.ok(Math.abs(hospitalShare(1938, 'US', 'rich') - 0.5) < 0.02, 'US about half in 1938');
    assert.ok(hospitalShare(1965, 'US', 'rich') > 0.97);
    const gbHome = 1 - hospitalShare(1955, 'GB', 'rich');
    assert.ok(gbHome > 0.3 && gbHome < 0.45, `GB 1950s about a third at home (${gbHome})`);
    assert.ok(1 - hospitalShare(1995, 'GB', 'rich') < 0.03, 'GB 1990s home births ~1–2%');
    assert.ok(1 - hospitalShare(2000, 'NL', 'rich') > 0.25, 'the Netherlands keeps the home birth');
    assert.ok(caesareanRate(2015, 'BR', 'middle') > 0.5 && caesareanRate(1910, 'US', 'rich') < 0.01);
  },
  'a mother\'s risk by era and country'() {
    try {
      const us1900 = maternalMortality(1900, 'US', 'rich') * 1e5;
      assert.ok(us1900 >= 600 && us1900 <= 900, `US 1900 ${us1900}`);
      assert.ok(maternalMortality(2005, 'GB', 'rich') * 1e5 < 10, 'UK 2000s ~7/100k');
      assert.ok(maternalMortality(2020, 'NG', 'poor') > 0.009, 'Nigeria still ~1,000/100k');
      const { state } = life({ countryId: 'US', year: 1910 });
      const base = maternalRisk(state);
      state.childbirth = { risk: { mult: 1, floor: 0.1 } };
      assert.equal(maternalRisk(state), 0.1, 'a caesarean before the 1920s');
      state.childbirth = null;
      assert.equal(maternalRisk(state), base);
    } finally { setCurrentCountry('US'); }
  },
  'the choice of where to give birth, where there was one'() {
    try {
      const ids = (o) => planOptions(life(o).state).map((x) => x.id);
      const us1950 = ids({ countryId: 'US', year: 1950 });
      assert.ok(us1950.includes('home') && us1950.includes('hospital'), us1950.join());
      assert.ok(!us1950.includes('epidural'));
      assert.ok(ids({ countryId: 'US', year: 1995 }).includes('epidural'));
      assert.ok(ids({ countryId: 'GB', year: 1955 }).includes('natural'), 'Dick-Read classes');
      assert.ok(!ids({ countryId: 'GB', year: 1890 }).includes('hospital'), 'no maternity hospitals to speak of');
      assert.ok(ids({ countryId: 'GB', year: 1890 }).includes('doctor'), 'midwife or doctor at home');
      assert.match(midwifeOf(life({ countryId: 'GB', year: 1905 }).state), /handywoman/);
      assert.match(midwifeOf(life({ countryId: 'GB', year: 1950 }).state), /district midwife/);
    } finally { setCurrentCountry('US'); }
  },
  'a caesarean was nearly always fatal before the 1880s'() {
    try {
      const { state } = life({ countryId: 'GB', year: 1860 });
      const s = birthScene(state, 'hospital', fixed(0));
      assert.equal(s.mode, 'caesarean');
      assert.ok(s.risk.floor >= 0.5 && s.risk.mult >= 3, 'and the lying-in hospital was deadlier than home');
      const modern = birthScene(life({ countryId: 'GB', year: 2010 }).state, 'hospital', fixed(0.99));
      assert.equal(modern.risk.floor, 0);
      assert.equal(modern.cost, 0, 'free on the NHS');
    } finally { setCurrentCountry('US'); }
  },
  'the birth is told in its day: waiting room in 1955, delivery room in 1990'() {
    try {
      for (const [year, re] of [[1955, /waiting room|cigars/], [1990, /delivery room|home/]]) {
        const { engine, state } = life({ countryId: 'US', year, gender: 'male', age: 30 });
        state.people.expecting = { since: state.character.age, otherParentId: 'sp' };
        engine.ageUp();
        const log = allLog(state);
        assert.match(log, re, `${year}: ${log}`);
        assert.equal(state.childbirth.births, state.people.list.find((p) => p.id === 'sp').alive ? 1 : 0);
        assert.equal(state.childbirth.pending, null);
      }
    } finally { setCurrentCountry('US'); }
  },
  'a mother chooses, and the plan is kept'() {
    try {
      const { engine, state } = life({ countryId: 'GB', year: 1956 });
      state.people.expecting = { since: state.character.age };
      engine.dispatch('childbirth.plan');
      const q = state.prompts.find((p) => p.type === 'childbirth.plan');
      assert.ok(q, 'asked where');
      engine.resolvePrompt(q.id, 'home');
      assert.equal(state.childbirth.plan.id, 'home');
      engine.ageUp();
      assert.equal(yearNow(state), 1957);
      if (state.character.alive) assert.ok(['home', 'hospital'].includes(state.childbirth.last.place));
      assert.equal(state.childbirth.last?.plan ?? 'home', 'home');
    } finally { setCurrentCountry('US'); }
  },
  'leave by country and year'() {
    try {
      const job = (size = 'small', sector = 'private') => ({ employer: { name: 'Acme', size }, sector, salary: 50000 });
      const us95 = leaveOffer(life({ countryId: 'US', year: 1995 }).state, job('large'), true);
      assert.equal(us95.weeks, 12);
      assert.ok(us95.protectedJob && /FMLA/.test(us95.text));
      assert.equal(leaveOffer(life({ countryId: 'US', year: 1950 }).state, job(), true).protectedJob, false);
      assert.equal(leaveOffer(life({ countryId: 'US', year: 1950 }).state, job(), false).weeks, 0, 'no paternity leave in 1950');
      const se = leaveOffer(life({ countryId: 'SE', year: 1976 }).state, job(), false);
      assert.ok(se.weeks > 0 && se.paid > 0, 'Swedish parental insurance (1974) for fathers');
      assert.equal(leaveOffer(life({ countryId: 'GB', year: 2010 }).state, job(), true).weeks, 39);
      assert.equal(leaveOffer(life({ countryId: 'GB', year: 1960 }).state, job(), true).protectedJob, false, 'Maternity Allowance, no job back');
    } finally { setCurrentCountry('US'); }
  },
  'thalidomide: 1957–61 outside America'() {
    try {
      assert.ok(thalidomideRisk(life({ countryId: 'DE', year: 1960 }).state) > 0);
      assert.equal(thalidomideRisk(life({ countryId: 'US', year: 1960 }).state), 0);
      assert.equal(thalidomideRisk(life({ countryId: 'GB', year: 1966 }).state), 0);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
