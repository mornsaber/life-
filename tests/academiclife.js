/**
 * The academic workplace: the REF, the UCU strikes, student protests from the lectern, the
 * adjunct's year and the grant squeeze.
 *
 *   node tests/academiclife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { AcademicLifeModule } from '../src/modules/academia/AcademicLife.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function faculty({ countryId = 'US', year = 2014, age = 40, professionId = 'university', levelId = 'assistant', seed = 7 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age; state.legal.record = []; state.prompts = [];
  state.career.job = null;
  state.education.degrees.push({ type: 'highschool', programId: 'highschool', year: 18 }, { type: 'bachelor', programId: 'bachelor', major: 'history', schoolId: 'state', gpa: 3.8, year: 22 }, { type: 'doctorate', programId: 'phd', major: 'history', schoolId: 'state', year: 28 });
  const ctx = engine.context();
  const p = getProfession(professionId);
  hire(ctx, { professionId, levelId, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
  assert.ok(state.career.job, 'hired');
  return { engine, state, ctx, job: state.career.job };
}
const logText = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text)).join('\n');

const tests = {
  'the REF: outputs in, or left out of the submission'() {
    const { state, ctx, job } = faculty({ countryId: 'GB', year: 2014 });
    state.science.papers = 10;
    state.academicLife = { seen: {}, lastPapers: 4 };
    const before = job.performance;
    AcademicLifeModule.onAgeUp(ctx);
    assert.match(logText(state), /2014: the REF\. Your outputs went in/);
    assert.ok(job.performance > before);
    const thin = faculty({ countryId: 'GB', year: 2021 });
    thin.state.science.papers = 3;
    thin.state.academicLife = { seen: {}, lastPapers: 3 };
    AcademicLifeModule.onAgeUp(thin.ctx);
    assert.match(logText(thin.state), /left out of the submission/);
    assert.match(logText(thin.state), /2029/);
    setCurrentCountry('US');
  },
  'the 2022 UCU strike: a prompt, and the pay docked if you strike'() {
    const { state, ctx, engine } = faculty({ countryId: 'GB', year: 2022 });
    AcademicLifeModule.onAgeUp(ctx);
    const p = state.prompts.find((q) => q.type === 'academicLife.strike');
    assert.ok(p, 'asked to strike');
    engine.resolvePrompt(p.id, 'strike');
    assert.ok(state.finances.ledger.expenses.some((e) => /Strike deductions/.test(e.reason)));
    assert.match(logText(state), /picket line/);
    setCurrentCountry('US');
  },
  'Kent State, seen from the lectern; nothing in a quiet year'() {
    const { state, ctx, engine } = faculty({ countryId: 'US', year: 1970, levelId: 'associate' });
    AcademicLifeModule.onAgeUp(ctx);
    const p = state.prompts.find((q) => q.type === 'academicLife.protest');
    assert.ok(p, 'the protest');
    assert.equal(p.title, 'Kent State');
    engine.resolvePrompt(p.id, 'teach');
    assert.match(logText(state), /Jackson State/);
    const quiet = faculty({ countryId: 'US', year: 1977, levelId: 'associate' });
    quiet.state.academicLife = { seen: {}, lastPolitics: 39 };
    AcademicLifeModule.onAgeUp(quiet.ctx);
    assert.ok(!quiet.state.prompts.some((q) => q.type === 'academicLife.protest'));
  },
  'an adjunct in America: the freeway flyer, the Affordable Care Act cap'() {
    const { state, ctx } = faculty({ countryId: 'US', year: 2014, professionId: 'communityCollege', levelId: 'adjunct' });
    AcademicLifeModule.onAgeUp(ctx);
    assert.match(logText(state), /freeway flyer/);
    assert.match(logText(state), /Affordable Care Act/);
    assert.ok(!/REF/.test(logText(state)));
  },
  'the grant squeeze: the 2013 sequester; the ERC in Europe'() {
    const { state, ctx } = faculty({ countryId: 'US', year: 2013 });
    AcademicLifeModule.onAgeUp(ctx);
    assert.match(logText(state), /sequester/);
    const de = faculty({ countryId: 'DE', year: 2008 });
    AcademicLifeModule.onAgeUp(de.ctx);
    assert.match(logText(de.state), /European Research Council/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
