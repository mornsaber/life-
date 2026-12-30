/**
 * A career abroad (world/ExpatCareer.js): the graduate programme's rotations, running a region from
 * its hub, coming home to a filled job, and international experience counting toward the top.
 *
 *   node tests/expatcareer.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { intlFactor, intlSummary, _test } from '../src/modules/world/ExpatCareer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ seed = 5, age = 24, levelId = 'analyst', startYear = 1970 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear });
  state.character.age = age; state.prompts = [];
  Object.assign(state.stats, { health: 95, smarts: 100, happiness: 80 });
  state.finances.cash = 200000;
  state.education.degrees.push({ type: 'highschool', programId: 'highschool', year: 18 }, { type: 'bachelor', programId: 'bachelor', major: 'business', year: 22 });
  const ctx = engine.context();
  const p = getProfession('corporate');
  const employer = createEmployer(ctx.rng, state, p, state.character.regionId);
  employer.size = 'mega';
  const job = hire(ctx, { professionId: 'corporate', levelId, employer });
  Object.assign(job, { yearsAtEmployer: 2, performance: 100 });
  job.employer.offices = ['US', 'GB', 'DE', 'SG', 'JP'];
  job.employer.hq = 'US';
  state.prompts = [];
  return { engine, state };
}
const answer = (engine, state, type, option, data = {}) => {
  state.prompts.push({ id: `p_${type}`, type, title: 'x', options: [{ id: option, label: option }], data });
  engine.resolvePrompt(`p_${type}`, option);
};
const year = (engine, state) => { state.prompts = []; state.stats.health = 95; engine.ageUp(); state.prompts = []; };

const tests = {
  'the graduate programme: two offices abroad, then home a rung up'() {
    let ran = false;
    for (let seed = 1; seed <= 12 && !ran; seed += 1) {
      const { engine, state } = life({ seed });
      const start = state.career.job.levelId;
      answer(engine, state, 'expatCareer.programme', 'join');
      if (!state.intlCareer?.programme) continue;
      ran = true;
      const first = state.character.countryId;
      assert.notEqual(first ?? 'US', 'US', 'off to the first office abroad');
      assert.ok(['GB', 'DE', 'SG', 'JP'].includes(first), 'one of the firm\'s offices');
      year(engine, state);
      year(engine, state);
      year(engine, state);
      assert.equal(state.intlCareer.programme, null, 'the programme is over');
      assert.equal(state.character.countryId ?? 'US', 'US', 'home again');
      assert.ok(state.intlCareer.years >= 2, `years abroad counted: ${state.intlCareer.years}`);
      assert.ok(state.intlCareer.countries.length >= 2, `two countries: ${state.intlCareer.countries}`);
      assert.notEqual(state.career.job.levelId, start, 'a rung up');
      assert.match(intlSummary(state), /years abroad/);
    }
    assert.ok(ran, 'someone got onto the programme');
  },
  'running a region: promoted, posted to the hub, the assignment ends in the usual way'() {
    // A life whose job (and life) lasts the posting: in some worlds a recession's layoffs end it early, and the assignment with it.
    let engine; let state;
    for (const seed of [5, 6, 7, 8, 9, 10]) {
      ({ engine, state } = life({ seed, age: 42, levelId: 'opsManager' }));
      const up = _test.nextRung(state.career.job);
      assert.ok(up, 'a rung above');
      answer(engine, state, 'expatCareer.regional', 'go', { to: 'SG', region: 'Asia-Pacific', levelId: up.id });
      assert.equal(state.character.countryId, 'SG');
      assert.equal(state.career.job.levelId, up.id, 'promoted');
      assert.equal(state.migration.assignment?.region, 'Asia-Pacific');
      for (let i = 0; i < 5 && state.career.job && state.character.alive && !state.prompts.some((p) => p.type === 'expat.end'); i += 1) { state.stats.health = 95; engine.ageUp(); state.prompts = state.prompts.filter((p) => p.type === 'expat.end'); }
      if (state.career.job && state.character.alive) break;
    }
    const end = state.prompts.find((p) => p.type === 'expat.end');
    assert.ok(end, 'the assignment ends');
    assert.match(end.text, /running Asia-Pacific/);
    engine.resolvePrompt(end.id, 'home');
    assert.equal(state.character.countryId ?? 'US', 'US');
    assert.ok(state.intlCareer.cameHome != null, 'home to a filled job');
    state.prompts = []; state.stats.health = 95;
    engine.ageUp();
    assert.ok(state.prompts.some((p) => p.type === 'expatCareer.homecoming'), 'the old job has been filled');
  },
  'coming home: a rival pays for the experience'() {
    const { engine, state } = life({ age: 45, levelId: 'opsManager' });
    state.intlCareer = { years: 4, countries: ['SG'], programme: null, offeredAt: 40, cameHome: null };
    const was = state.career.job.employer.name;
    const level = state.career.job.levelId;
    answer(engine, state, 'expatCareer.homecoming', 'rival');
    assert.ok(state.career.job, 'hired');
    assert.notEqual(state.career.job.employer.name, was, 'a different firm');
    assert.equal(state.career.job.levelId, level, 'the same rung');
    assert.ok(state.career.job.payAdjust > 1.1, 'paid for the experience');
  },
  'international experience counts toward the top of a big firm'() {
    const { state } = life({ age: 45, levelId: 'opsManager', startYear: 1960 });
    const job = state.career.job;
    assert.equal(intlFactor(state, job, { grade: 5 }), 1, 'not for middle grades');
    assert.equal(intlFactor(state, job, { grade: 9 }), 0.8, 'the top of a multinational expects some');
    state.intlCareer = { years: 4, countries: ['GB', 'SG'] };
    assert.ok(intlFactor(state, job, { grade: 9 }) > 1.2, 'and rewards it');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
