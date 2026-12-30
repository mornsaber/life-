/**
 * The bench as a career (legal/CareerBench.js): cases on the docket, a knighthood for an English
 * High Court judge, and the ministry's telephone call where elections aren't free.
 *
 *   node tests/careerbench.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { careerJudge, leansOnJudges } from '../src/modules/legal/CareerBench.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function judge(cc, year, pick, seed = 3) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 50 });
  state.character.age = 49; engine.ageUp(); state.prompts = [];
  const p = PROFESSIONS.judiciary;
  const level = pick(p.levels);
  const job = hire(engine.context(), { professionId: 'judiciary', levelId: level.id, employer: createEmployer(new Random(2), state, p, state.character.regionId) });
  return { engine, state, job };
}

const tests = {
  'a career judge hears cases, and the court above can reverse them'() {
    try {
      const { engine, state } = judge('US', 2010, (ls) => ls[1]);
      assert.equal(careerJudge(state)?.tier, 'trial');
      let seen = null;
      for (let i = 0; i < 3 && !seen; i++) { state.prompts = []; engine.ageUp(); seen = state.prompts.find((q) => q.type === 'careerBench.case'); }
      assert.ok(seen, 'a case on the docket');
      engine.resolvePrompt(seen.id, seen.options[0].id);
      assert.equal(state.careerBench.rulings, 1);
    } finally { setCurrentCountry('US'); }
  },
  'an English High Court judge is knighted'() {
    try {
      const { engine, state } = judge('GB', 2010, (ls) => ls.find((l) => /High Court/.test(l.title)) ?? ls.at(-2));
      state.prompts = []; engine.ageUp();
      assert.ok(state.honors.some((h) => h.id === 'judiciary.knighthood'), state.career.job?.title);
    } finally { setCurrentCountry('US'); }
  },
  'where elections aren\u2019t free the ministry calls; refusing can cost the seat'() {
    try {
      // The call comes in a quiet year (few other decisions pending); which years are quiet depends on the life, so a few lives.
      let engine; let state; let call = null;
      for (let seed = 3; seed < 9 && !call; seed++) {
        ({ engine, state } = judge('RU', 2015, (ls) => ls[2], seed));
        assert.ok(leansOnJudges(state), 'Russia leans on its judges');
        for (let i = 0; i < 25 && !call && state.career.job; i++) { state.prompts = []; engine.ageUp(); call = state.prompts.find((q) => q.type === 'careerBench.pressure'); }
      }
      assert.ok(call, 'the telephone call');
      engine.resolvePrompt(call.id, 'judge');
      assert.equal(state.careerBench.refused, 1);
      const { state: free } = judge('GB', 2015, (ls) => ls[2]);
      assert.ok(!leansOnJudges(free), 'not in Britain');
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
