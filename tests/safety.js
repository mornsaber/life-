/**
 * Crime, fire and emergencies from the world: indices that follow the town and the laws, services
 * made by governments, era moments that come with their causes.
 *
 *   node tests/safety.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { enact } from '../src/modules/politics/Laws.js';
import { statuteIn } from '../src/modules/politics/StatuteBook.js';
import { crimeIndex, fireIndex, callsIndex } from '../src/modules/publicsafety/SafetyModel.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { crewCard } from '../src/ui/views/PublicSafetyView.js';
import { forensicsNow, FORENSICS } from '../src/modules/publicsafety/DetectiveCases.js';
import { MOMENTS, eraNote } from '../src/modules/publicsafety/ServiceEras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, startYear, seed = 1, economy) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear, ...(economy ? { economy } : {}) });
  return { engine, state };
};
const pass = (state, lawId, value) => enact(state, { level: 'federal', where: state.character.countryId === 'US' ? null : state.character.countryId, lawId, value, sponsor: 'you', age: state.character.age });

const tests = {
  'the indices stay in range and move with the law'() {
    const { state } = life('US', 1900, 2);
    for (const f of [crimeIndex, fireIndex, callsIndex]) { const v = f(state); assert.ok(v >= 0.3 && v <= 2.5, `${f.name} ${v}`); }
    pass(state, 'prohibition', false);
    const before = crimeIndex(state);
    pass(state, 'prohibition', true);
    assert.ok(crimeIndex(state) > before, 'prohibition makes gangs rich');
    pass(state, 'buildingCode', false);
    const f0 = fireIndex(state);
    pass(state, 'buildingCode', true);
    assert.ok(fireIndex(state) < f0, 'codes cut fires');
  },
  'a modern country has the services its own governments built'() {
    let police = 0;
    for (const seed of [1, 2, 3]) {
      const { state } = life('GB', 1990, seed);
      if (statuteIn(state, 'professionalPolice', 'GB')) police++;
      const book = state.laws.nations?.GB ?? {};
      for (const id of ['professionalPolice', 'municipalFireBrigade', 'publicAmbulance', 'emergencyNumber']) assert.equal(statuteIn(state, id, 'GB'), book[id] === true, id);
    }
    assert.ok(police >= 2, `police in ${police} of 3`);
  },
  'era moments come with their causes where the world runs itself'() {
    const { state } = life('US', 1850, 1);
    const prohibition = MOMENTS.find((m) => m.id === 'prohibition');
    pass(state, 'prohibition', true);
    assert.ok(prohibition.react(state), 'bootleggers wherever prohibition is the law');
    pass(state, 'prohibition', false);
    assert.ok(!prohibition.react(state));
    pass(state, 'professionalPolice', false);
    assert.match(eraNote(state, 'police'), /watchmen/);
    pass(state, 'municipalFireBrigade', false);
    assert.match(eraNote(state, 'fire'), /insurance/i);
  },
  'a constable in a pit town meets strikes, disasters and inquiries'() {
    const seen = new Set();
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { engine, state } = life('GB', 1860, seed);
      state.character.regionId = 'cardiff';
      for (let i = 0; i < 20; i++) { engine.autoResolve(); state.prompts = []; state.stats.health = 100; engine.ageUp(); }
      const ctx = engine.context();
      const p = getProfession('police');
      hire(ctx, { professionId: p.id, levelId: p.levels[0].id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
      for (let i = 0; i < 40 && state.character.alive; i++) {
        for (const q of state.prompts) if (/^(civilPower|safety)\./.test(q.type)) { seen.add(q.type); engine.resolvePrompt(q.id, q.options[0].id); }
        engine.autoResolve(); state.prompts = []; state.stats.health = 100;
        if (!state.career.job) hire(ctx, { professionId: p.id, levelId: p.levels[0].id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
        engine.ageUp();
      }
    }
    assert.ok(seen.size >= 2, [...seen].join(', '));
  },
  'a firefighter has a crew with names, and a budget that follows the economy'() {
    const seen = new Set();
    let crewSeen = 0;
    for (const seed of [1, 2, 3]) {
      const { engine, state } = life('GB', 1930, seed);
      for (let i = 0; i < 20; i++) { engine.autoResolve(); state.prompts = []; state.stats.health = 100; engine.ageUp(); }
      const ctx = engine.context();
      const p = getProfession('fire');
      const job = () => hire(ctx, { professionId: p.id, levelId: p.levels[0].id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
      job();
      for (let i = 0; i < 35 && state.character.alive; i++) {
        for (const q of state.prompts) if (/^(crew|serviceBudget)\./.test(q.type)) { seen.add(q.type); engine.resolvePrompt(q.id, q.options[0].id); }
        engine.autoResolve(); state.prompts = []; state.stats.health = 100;
        if (!state.career.job) job();
        engine.ageUp();
        if (crewCard(state)) crewSeen++;
      }
      assert.ok(state.serviceBudget.history.length > 10);
      assert.ok(state.serviceBudget.fire >= 0.6 && state.serviceBudget.fire <= 1.35);
    }
    assert.ok(crewSeen > 30, `crew card ${crewSeen}`);
    assert.ok(seen.size >= 1, [...seen].join(', '));
  },
  'detectives work cases for years; the science of the day reopens cold ones and clears the wrongly convicted'() {
    const { engine, state } = life('US', 1900, 3);
    state.investigations = { open: [], cold: [{ id: 'c1', kind: 'murder', victim: 'Ann Lee', year: 1910, leads: 0, evidence: 0, suspects: [{ name: 'Joe Bloggs', guilty: true }] }], solved: 0, wrongful: [{ name: 'Sam Doe', year: 1915, kind: 'murder', cleared: null }], forensics: ['fingerprints'], year: 1899 };
    const before = forensicsNow(state);
    assert.ok(!before.includes('dna'), 'no DNA in 1900');
    // The world invents what DNA needs: the case reopens and the wrong man is cleared.
    state.investigations.forensics = before.filter((id) => id !== 'dna');
    const dna = FORENSICS.dna;
    const ready = dna.ready;
    dna.ready = () => true;
    try {
      const ctx = engine.context();
      MODULES.find((m) => m.id === 'detectiveCases').onAgeUp(ctx);
      assert.ok(state.investigations.wrongful[0].cleared, 'cleared by DNA');
    } finally { dna.ready = ready; }
  },
  'every moment has its cause'() {
    for (const m of MOMENTS) assert.equal(typeof m.react, 'function', m.id);
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
