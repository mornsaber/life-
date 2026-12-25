/**
 * Prison and jail ladders read in a sensible order: a county jail's command ranks sit under its own
 * Jail Administrator (not a state's Deputy Commissioner of Corrections), the Bureau of Prisons has no
 * commissioner, and the game's own grade codes (G11) never show as if they were a rank.
 *
 *   node tests/correctionsladder.js
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { ladderFor } from '../src/modules/career/Ladder.js';
import { gradeName } from '../src/modules/career/PayGrades.js';
import { trackLadder } from '../src/ui/Components.js';

const titles = (pid, size) => ladderFor(getProfession(pid), size).filter((l) => l.track === 'mgmt').map((l) => l.title);

const tests = {
  'a big county jail: commander, major, chiefs, then the Jail Administrator'() {
    const t = titles('jail', 'mega');
    assert.deepEqual(t.slice(-5), ['Jail Commander', 'Detention Major', 'Deputy Chief of Detention', 'Assistant Jail Administrator', 'Jail Administrator']);
    assert.ok(!t.some((x) => /Commissioner|Warden|Regional/.test(x)), t.join(' · '));
  },
  'a state prison system: wardens, a regional director, the deputy director under the director'() {
    const t = titles('corrections', 'mega');
    assert.deepEqual(t.slice(-6), ['Deputy Warden', 'Warden', 'Complex Warden', 'Regional Director', 'Deputy Director of Corrections', 'Director of Corrections']);
  },
  'the Bureau of Prisons: complex warden and deputy regional director under the Regional Director'() {
    const t = titles('federalPrisons', 'large');
    assert.ok(!t.some((x) => /Commissioner/.test(x)), t.join(' · '));
    assert.equal(t.at(-1), 'Regional Director');
    assert.ok(t.indexOf('Deputy Regional Director') > t.indexOf('Complex Warden'));
  },
  'no bare G11 in a ladder: real grade names only'() {
    const p = getProfession('jail');
    const job = { professionId: 'jail', sector: p.sector };
    assert.equal(gradeName(job, 11, { levelId: 'administrator' }), '');
    const html = trackLadder(ladderFor(p, 'mega'), 'officer', undefined, (l) => gradeName(job, l.grade, { levelId: l.id }));
    assert.ok(!/>G\d+<|\[G\d+\]/.test(html), 'no G-codes on the rungs');
    assert.equal(gradeName({ professionId: 'federalPrisons', sector: 'federal' }, 9, { levelId: 'warden' }) !== '', true, 'a real schedule keeps its name (SES)');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} corrections-ladder test(s) failed`); process.exit(1); }
