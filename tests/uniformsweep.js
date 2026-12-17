/**
 * Every uniformed career, rung by rung, drawn in service and parade dress across countries and eras:
 * no crash, no blank figure, and nothing undefined or NaN in the drawing (a negative shape index once
 * left half of all shoulder patches without an outline).
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { uniformSvg, jobHasUniform } from '../src/ui/Uniform.js';
import { departmentPatch } from '../src/ui/Badges.js';
import { setEraState } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const PROFS = ['police', 'fire', 'ems', 'sheriff', 'statePolice', 'jail', 'corrections', 'transitPolice', 'sanitation', 'postal', 'nursing', 'borderPatrol', 'parkService', 'privateSecurity', 'flightAttendant'];

const tests = {
  'every department patch has an outline'() {
    for (let i = 0; i < 400; i++) assert.doesNotMatch(departmentPatch(`Town ${i} Police Department`), /undefined|NaN/, `patch ${i}`);
  },
  'every uniformed rung draws cleanly'() {
    const bad = [];
    for (const cc of ['US', 'GB', 'DE', 'JP', 'IN', 'RU']) for (const y of [1910, 1960, 2010]) {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
      const s = engine.newLife({ countryId: cc, startYear: y - 35 });
      s.character.birthYear = y - 35; s.character.age = 35; s.prompts = []; setEraState(s);
      for (const pid of PROFS) for (const l of PROFESSIONS[pid]?.levels ?? []) {
        s.career.job = { professionId: pid, levelId: l.id, title: l.title, grade: l.grade, track: l.track, sector: PROFESSIONS[pid].sector, employer: { name: `${cc} ${pid} ${l.id}`, size: 'large', sector: PROFESSIONS[pid].sector, benefits: {} } };
        try {
          if (!jobHasUniform(s)) continue;
          const svg = uniformSvg(s) + uniformSvg(s, { dress: true });
          if (svg.length < 400 || /NaN|undefined/.test(svg)) bad.push(`${cc} ${y} ${pid}/${l.id}`);
        } catch (e) { bad.push(`${cc} ${y} ${pid}/${l.id}: ${e.message}`); }
      }
    }
    assert.deepEqual(bad.slice(0, 10), []);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 12).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} uniform-sweep test(s) failed`); process.exit(1); }
