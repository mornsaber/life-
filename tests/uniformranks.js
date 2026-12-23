/**
 * Uniformed careers wear their rank: U.S. Customs port officers have a uniform and badges of rank
 * for the supervisors up, a county constable's office is in police uniform with its chief deputy and
 * elected constable badged, and the Vatican's Chief Brigadier is set apart from a Brigadier.
 *
 *   node tests/uniformranks.js
 */
import assert from 'node:assert/strict';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { jobInsignia } from '../src/ui/Insignia.js';
import { workOutfit } from '../src/ui/Workwear.js';
import { setEraYear } from '../src/modules/world/Eras.js';
import '../src/modules/registry.js';

const job = (pid, levelId) => ({ professionId: pid, levelId, title: PROFESSIONS[pid].levels.find((l) => l.id === levelId).title, employer: { size: 'large' }, abilities: [] });
const badge = (pid, levelId, cc = 'US') => jobInsignia(job(pid, levelId), PROFESSIONS[pid], cc);
const at = (y) => ({ character: { countryId: 'US', gender: 'male', age: 40 }, world: { year: y }, year: y });

const tests = {
  'a Customs officer is uniformed in every era, and the supervisors and port directors wear rank'() {
    for (const y of [1930, 1985, 2015]) {
      setEraYear(y);
      try { assert.equal(workOutfit(at(y), job('customs', 'officer'))?.kind, 'uniform', `${y}`); } finally { setEraYear(null); }
    }
    assert.equal(badge('customs', 'officer'), null, 'a line officer wears no rank');
    const ranks = ['supervisory', 'chief', 'assistantPort', 'portDirector', 'dfo'].map((id) => badge('customs', id));
    assert.ok(ranks.every(Boolean), 'each rung from supervisor up has a badge');
    assert.equal(new Set(ranks).size, ranks.length, 'and each its own');
    assert.equal(workOutfit(at(2015), job('customs', 'specialist')), null, 'an import specialist works in an office');
  },
  'a constable\u2019s office wears police rank up to the elected constable'() {
    assert.ok(badge('constable', 'sergeant'));
    assert.ok(badge('constable', 'chiefDeputy'));
    assert.ok(badge('constable', 'constable'));
    assert.notEqual(badge('constable', 'chiefDeputy'), badge('constable', 'constable'));
  },
  'the Vatican\u2019s Chief Brigadier outranks a Brigadier on the sleeve'() {
    const b = badge('vaticanGendarmerie', 'brigadier', 'VA');
    const c = badge('vaticanGendarmerie', 'chiefBrigadier', 'VA');
    assert.ok(b && c && b !== c);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
