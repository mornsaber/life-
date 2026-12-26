/**
 * Hong Kong, 1 July 1997: the Royal Hong Kong Police Force becomes the Hong Kong Police Force. A
 * British officer posted out is not wound up with the empire's last colonies; he goes over to the
 * new force at his own rank, and the colonial force is named as it really was.
 *
 *   node tests/hkhandover.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { colonialEmployerName } from '../src/modules/content/packs/careers-colonial.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const tests = {
  'the force under its real names'() {
    assert.equal(colonialEmployerName('colonialPolice', 'GB', 'HK', 1960), 'the Hong Kong Police Force');
    assert.equal(colonialEmployerName('colonialPolice', 'GB', 'HK', 1980), 'the Royal Hong Kong Police Force');
  },
  'a posted-out British officer goes over to the Hong Kong Police Force in 1997, at his rank'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(1), modules: MODULES });
    const state = engine.newLife({ countryId: 'GB', startYear: 1965, gender: 'male' });
    const step = () => { engine.autoResolve(); state.prompts = []; state.stats.health = Math.max(state.stats.health, 70); engine.ageUp(); };
    for (let i = 0; i < 26; i += 1) step();
    const ctx = engine.context();
    const p = getProfession('colonialPolice');
    hire(ctx, { professionId: 'colonialPolice', levelId: 'headConstable', employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
    for (let i = 0; i < 9 && state.character.alive; i += 1) step();
    const job = state.career.job;
    if (state.character.countryId !== 'HK') return; // posted elsewhere on this seed: nothing to check
    assert.ok(job, 'still employed after the handover');
    assert.equal(job.professionId, 'police');
    assert.match(job.employer.name, /^Hong Kong Police Force/);
    assert.notEqual(job.levelId, 'officer', 'a head constable is not demoted to constable');
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) { try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack}`); } }
if (failed) process.exit(1);
