/**
 * Flying and computing by era (career/eras/Aviation.js, career/eras/TechEras.js).
 *
 *   node tests/airtech.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { marriageBar } from '../src/modules/career/EraPay.js';
import { AviationErasModule, flagCarrier, AIR_MOMENTS } from '../src/modules/career/eras/Aviation.js';
import { TechErasModule, betEra, TECH_MOMENTS, BET_ERAS } from '../src/modules/career/eras/TechEras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A worker in a given job at a given age; the year is birth + age. */
function worker(cc, birth, age, professionId, levelId, gender = 'male') {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: birth, economy: 'historical' });
  for (let i = 0; i < 18; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
  state.prompts = [];
  state.character.gender = gender;
  state.character.age = age;
  const ctx = engine.context();
  const prof = getProfession(professionId);
  hire(ctx, { professionId, levelId: levelId ?? prof.levels[0].id, employer: createEmployer(ctx.rng, state, prof, state.character.regionId) });
  return { engine, state, ctx };
}

const tests = {
  'the flag carrier of its day'() {
    assert.equal(flagCarrier('GB', 1930), 'Imperial Airways');
    assert.equal(flagCarrier('GB', 1950), 'BOAC');
    assert.equal(flagCarrier('GB', 1990), 'British Airways');
    assert.equal(flagCarrier('IN', 1940), 'Tata Air Lines');
    assert.equal(flagCarrier('IN', 1950), 'Air-India International');
    assert.equal(flagCarrier('DE', 1950), null, 'no Lufthansa between 1945 and 1955');
    assert.equal(flagCarrier('US', 1995), null, 'Pan Am is gone');
  },
  'every era moment has an id, a test, a text and an icon'() {
    for (const m of [...AIR_MOMENTS, ...TECH_MOMENTS]) assert.ok(typeof m[0] === 'string' && typeof m[1] === 'function' && m[2] && m[3], String(m[0]));
    assert.equal(new Set(AIR_MOMENTS.map((m) => m[0])).size, AIR_MOMENTS.length);
    assert.equal(new Set(TECH_MOMENTS.map((m) => m[0])).size, TECH_MOMENTS.length);
  },
  'an American stewardess is grounded at 32 in 1960, not in 1975'() {
    const a = worker('US', 1928, 32, 'flightAttendant', 'line', 'female');
    assert.equal(yearNow(a.state), 1960);
    assert.ok(a.state.career.job);
    AviationErasModule.onAgeUp(a.ctx);
    assert.equal(a.state.career.job, null, 'grounded by the age rule');
    const b = worker('US', 1943, 32, 'flightAttendant', 'line', 'female');
    AviationErasModule.onAgeUp(b.ctx);
    assert.ok(b.state.career.job, 'no age ceiling in 1975');
  },
  'the no-marriage rule binds stewardesses until 1968'() {
    const a = worker('US', 1935, 25, 'flightAttendant', 'line', 'female');
    assert.ok(marriageBar(a.state, getProfession('flightAttendant')), '1960: a bar');
    const b = worker('US', 1950, 25, 'flightAttendant', 'line', 'female');
    assert.equal(marriageBar(b.state, getProfession('flightAttendant')), null, '1975: none');
  },
  'a US airline captain meets the age-60 rule in 1985, not in 2010'() {
    const a = worker('US', 1925, 60, 'aviation', 'captain');
    a.state.prompts = [];
    AviationErasModule.onAgeUp(a.ctx);
    const p = a.state.prompts.find((x) => x.type === 'airEras.age60');
    assert.ok(p, 'the age-60 prompt');
    a.engine.resolvePrompt(p.id, 'retire');
    const b = worker('US', 1950, 60, 'aviation', 'captain');
    b.state.prompts = [];
    AviationErasModule.onAgeUp(b.ctx);
    assert.ok(!b.state.prompts.some((x) => x.type === 'airEras.age60'), 'the rule went at the end of 2007');
  },
  'a controller who strikes in 1981 is fired'() {
    const a = worker('US', 1950, 31, 'airTrafficControl');
    assert.ok(a.state.career.job, 'a controller');
    a.state.prompts = [];
    AviationErasModule.onAgeUp(a.ctx);
    const p = a.state.prompts.find((x) => x.type === 'airEras.patco');
    assert.ok(p, 'the PATCO prompt');
    a.engine.resolvePrompt(p.id, 'strike');
    assert.equal(a.state.career.job, null);
  },
  'start-ups of their era'() {
    assert.equal(betEra(1965, 'US').id, 'chips');
    assert.equal(betEra(1965, 'GB'), null);
    assert.equal(betEra(1998, 'IN').id, 'dotcom');
    assert.equal(betEra(2003, 'US'), null, 'nobody is starting a dot-com in 2003');
    assert.equal(betEra(2015, 'SG').id, 'apps');
    for (const b of BET_ERAS) assert.ok(b.win > 0 && b.win < 0.5, b.id);
  },
  'a dot-com bet is settled by 2002'() {
    const a = worker('US', 1972, 30, 'tech', 'swe');
    assert.equal(yearNow(a.state), 2002);
    a.state.techEras = { seen: {}, bet: { era: 'dotcom', joined: 1999, employer: a.state.career.job.employer.name, settleBy: 2099 } };
    const before = a.state.finances.cash;
    TechErasModule.onAgeUp(a.ctx);
    assert.equal(a.state.techEras.bet, null, 'settled');
    assert.ok(!a.state.career.job || a.state.finances.cash > before, 'bust (job gone) or bought (paid)');
  },
  'an Indian engineer of the 1990s sees the Bangalore boom'() {
    const a = worker('IN', 1970, 26, 'tech', 'swe');
    const fits = TECH_MOMENTS.filter(([, when]) => when(a.state, 1996, 'IN')).map((m) => m[0]);
    assert.ok(fits.includes('bangalore') && fits.includes('onsite'), fits.join());
    assert.ok(!fits.includes('offshored'));
  },
  'a few years in the jet age and the dot-com years run cleanly'() {
    for (const [cc, birth, prof, lvl] of [['GB', 1930, 'aviation', 'captain'], ['US', 1972, 'tech', 'swe'], ['US', 1975, 'flightAttendant', 'line']]) {
      const a = worker(cc, birth, 25, prof, lvl);
      for (let i = 0; i < 6; i++) { a.state.prompts = []; a.state.stats.health = 90; a.engine.ageUp(); }
      assert.ok(a.state.airEras || a.state.techEras, `${cc} ${prof} kept a record`);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
