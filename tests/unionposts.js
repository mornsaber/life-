/**
 * The union posts a career can offer (career/vocations: branch secretary, general secretary, the
 * miners', firefighters', pilots' and seafarers' unions) go only to union members; Britain's Police
 * Federation takes in every constable by law.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { UNION } from '../src/modules/career/vocations/blocks.js';
import { VOCATIONS } from '../src/modules/career/vocations/registry.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, y, professionId) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 40 });
  state.character.birthYear = y - 40; state.character.age = 40;
  state.career.job = { professionId, levelId: 'x', grade: 5, employer: { name: 'Somewhere' }, unionMember: false };
  return state;
};
const elite = (id) => Object.values(VOCATIONS).flatMap((v) => v.elite ?? []).find((e) => e.id === id);

const tests = {
  'no union post for someone who is not in the union'() {
    const s = life('GB', 1990, 'education');
    for (const e of UNION.elite) assert.equal(e.when(s), false, `${e.id} offered to a non-member`);
    s.career.job.unionMember = true;
    for (const e of UNION.elite) assert.equal(e.when(s), true, `${e.id} not offered to a member`);
  },
  'the miners\', firefighters\' and pilots\' unions likewise; the Police Federation is every constable\'s'() {
    for (const [id, pid] of [['minersPresident', 'coalMining'], ['brotherhood', 'aviation'], ['federationChair', 'fire']]) {
      const e = elite(id);
      assert.ok(e, id);
      const s = life('US', 1990, pid);
      assert.equal(e.when(s), false, `${id} offered to a non-member`);
      s.career.job.unionMember = true;
      assert.equal(e.when(s), true, `${id} not offered to a member`);
    }
    assert.equal(elite('federationChair').when(life('GB', 1990, 'police')), true, 'the Police Federation needs no joining');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} union-post test(s) failed`); process.exit(1); }
