/**
 * The pit and the line (industry/PitAndLine.js, content/packs/careers-railway-stations.js): the named
 * disasters and strikes in their years and places, women barred from underground, black lung claims,
 * the stations-and-signal-box ladder in the words of its day, Beeching and Rule 55.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { eraWorkBlock, periodTitle, setEraYear } from '../src/modules/world/Eras.js';
import { PitAndLineModule, PIT_DISASTERS } from '../src/modules/industry/PitAndLine.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, region, y, gender = 'male') => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 30, gender });
  state.character.birthYear = y - 30; state.character.age = 30; state.character.regionId = region; state.prompts = [];
  return { engine, state };
};
const job = (engine, state, pid, levelId = null, region = state.character.regionId) => hire(engine.context(), { professionId: pid, levelId: levelId ?? getProfession(pid).levels[0].id, employer: createEmployer(new Random(1), state, getProfession(pid), region) });
const texts = (state) => state.log.flatMap((e) => (e.entries ?? []).map((x) => x.text));

const tests = {
  'the disasters are real, dated and placed'() {
    for (const [id, cc, y, , dead, text] of PIT_DISASTERS) assert.ok(cc && y >= 1900 && y <= 2014 && dead > 0 && text.length > 40, id);
    const sen = PIT_DISASTERS.find((d) => d[0] === 'senghenydd');
    assert.deepEqual([sen[1], sen[2], sen[4]], ['GB', 1913, 439]);
  },
  'Senghenydd comes to a Welsh pit in 1913'() {
    let prompted = false;
    for (let seed = 1; seed < 12 && !prompted; seed++) {
      const { engine, state } = life('GB', 'cardiff', 1913);
      state.world.seed = seed;
      job(engine, state, 'coalMining');
      PitAndLineModule.onAgeUp(engine.context());
      const p = state.prompts.find((x) => x.type === 'pitAndLine.disaster');
      if (p) { prompted = true; assert.match(p.text, /Senghenydd/); PitAndLineModule.resolvers.disaster(engine.context(), {}, 'leave'); assert.ok(!state.career.job); }
      else assert.ok(texts(state).some((t) => /Senghenydd/.test(t)), 'the news, at least');
    }
  },
  'the 1926 lockout and the General Strike'() {
    const { engine, state } = life('GB', 'cardiff', 1926);
    job(engine, state, 'coalMining');
    state.pitAndLine = { seen: { tinBath: 1900, welfare: 1900, pitheadBaths: 1925 }, pitYears: 5 };
    PitAndLineModule.onAgeUp(engine.context());
    const p = state.prompts.find((x) => x.type === 'pitAndLine.strike');
    assert.equal(p?.data.id, 'lockout');
    const cash = state.finances.cash;
    PitAndLineModule.resolvers.strike(engine.context(), p.data, 'out');
    assert.ok(state.finances.cash < cash, 'months without pay');
    const r = life('GB', 'london', 1926);
    job(r.engine, r.state, 'railwayStations');
    r.state.pitAndLine = { seen: {}, pitYears: 0 };
    PitAndLineModule.onAgeUp(r.engine.context());
    assert.equal(r.state.prompts.find((x) => x.type === 'pitAndLine.strike')?.data.id, 'generalStrike');
  },
  'Blair Mountain only in West Virginia'() {
    const wv = life('US', 'appalachia', 1921);
    job(wv.engine, wv.state, 'coalMining');
    PitAndLineModule.onAgeUp(wv.engine.context());
    assert.equal(wv.state.prompts.find((x) => x.type === 'pitAndLine.strike')?.data.id, 'blairMountain');
    const oh = life('US', 'midcity', 1921);
    job(oh.engine, oh.state, 'coalMining');
    PitAndLineModule.onAgeUp(oh.engine.context());
    assert.ok(!oh.state.prompts.some((x) => x.type === 'pitAndLine.strike'));
  },
  'women barred underground by the Mines Act, but not before it'() {
    const gb = life('GB', 'cardiff', 1900, 'female');
    assert.match(eraWorkBlock(gb.state, getProfession('coalMining')) ?? '', /1842/);
    const early = life('GB', 'cardiff', 1835, 'female');
    assert.ok(!/underground/.test(eraWorkBlock(early.state, getProfession('coalMining')) ?? ''));
    const us = life('US', 'appalachia', 1980, 'female');
    assert.ok(!/underground/.test(eraWorkBlock(us.state, getProfession('coalMining')) ?? ''), 'American women underground from 1973');
    const war = life('GB', 'london', 1942, 'female');
    assert.equal(eraWorkBlock(war.state, getProfession('railwayStations')), null, 'women porters in wartime');
  },
  'black lung: a claim in America, a pension in Britain'() {
    const { engine, state } = life('US', 'appalachia', 1975);
    state.pitAndLine = { seen: {}, pitYears: 20 };
    state.conditions = { seen: { 'disease.copd': 50 }, asbestos: 0, dust: 6, injuries: 0 };
    PitAndLineModule.onAgeUp(engine.context());
    assert.ok(state.prompts.some((p) => p.type === 'pitAndLine.blackLung'));
    const gb = life('GB', 'cardiff', 1970);
    gb.state.pitAndLine = { seen: {}, pitYears: 20 };
    gb.state.conditions = { seen: { 'disease.copd': 50 }, asbestos: 0, dust: 6, injuries: 0 };
    PitAndLineModule.onAgeUp(gb.engine.context());
    assert.ok(texts(gb.state).some((t) => /Pneumoconiosis Medical Panel/.test(t)));
  },
  'the stations ladder in the words of its day'() {
    const p = getProfession('railwayStations');
    assert.ok(p && p.levels.length >= 8 && !p.countries.includes('US'));
    setEraYear(1930);
    assert.equal(periodTitle('Station Manager', 'male', 'railwayStations'), 'Stationmaster');
    assert.equal(periodTitle('Signaller', 'male', 'railwayStations'), 'Signalman');
    assert.equal(periodTitle('Senior Signaller', 'male', 'railwayStations'), 'Class 1 Signalman');
    setEraYear(2020);
    assert.equal(periodTitle('Signaller', 'male', 'railwayStations'), 'Signaller');
    setEraYear(null);
    const big4 = life('GB', 'london', 1930);
    const j = job(big4.engine, big4.state, 'railwayStations');
    assert.match(j.employer.name, /Great Western|London, Midland|London and North Eastern|Southern Railway/);
  },
  'Beeching and Rule 55 come to the traffic grades'() {
    let beeching = false;
    for (let seed = 1; seed < 40 && !beeching; seed++) {
      const { engine, state } = life('GB', 'london', 1965);
      state.world.seed = seed;
      job(engine, state, 'railwayStations');
      state.pitAndLine = { seen: { 'rail.beeching': 1963, 'rail.br1948': 1948, 'rail.grouping': 1923 }, pitYears: 0 };
      PitAndLineModule.onAgeUp(engine.context());
      if (state.prompts.some((p) => p.type === 'pitAndLine.beeching')) {
        beeching = true;
        PitAndLineModule.resolvers.beeching(engine.context(), {}, 'redundancy');
        assert.ok(!state.career.job);
      }
    }
    assert.ok(beeching, 'some country station closed under Beeching');
    let rule = false;
    for (let seed = 1; seed < 60 && !rule; seed++) {
      const { engine, state } = life('GB', 'london', 1955);
      state.world.seed = seed;
      job(engine, state, 'railwayStations', 'signaller');
      state.pitAndLine = { seen: { 'rail.br1948': 1948, 'rail.grouping': 1923 }, pitYears: 0 };
      PitAndLineModule.onAgeUp(engine.context());
      rule = state.prompts.some((p) => p.type === 'pitAndLine.rule55' && /Quintinshill/.test(p.text));
    }
    assert.ok(rule, 'the signalman meets Rule 55');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} pit-and-line test(s) failed`); process.exit(1); }
