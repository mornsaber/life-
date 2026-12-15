/**
 * The colonial services' badges climb their ladders on their own (no rung falls back on seniority
 * bars under a badge it shares with the rung below), in Britain's empire and France's; and where bars
 * are still needed they are drawn to the badge's size.
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { jobInsignia } from '../src/ui/Insignia.js';
import { setEraYear } from '../src/modules/world/Eras.js';

const ladder = (pid, cc) => getProfession(pid).levels.map((l) => [l.id, jobInsignia({ professionId: pid, levelId: l.id, title: l.title, grade: l.grade }, getProfession(pid), cc) ?? '']);

const tests = {
  'colonial ladders need no seniority bars'() {
    setEraYear(1920);
    try {
      for (const cc of ['GB', 'KE', 'IN', 'FR']) {
        for (const pid of ['colonialService', 'colonialPolice', 'colonialTroops', 'colonialMedical']) {
          for (const [id, svg] of ladder(pid, cc)) assert.ok(!svg.includes('seniority'), `${cc} ${pid} ${id} falls back on bars`);
        }
      }
      const fr = Object.fromEntries(ladder('colonialTroops', 'FR'));
      assert.notEqual(fr.lanceNaik, fr.naik, 'a naik is not a lance naik');
    } finally { setEraYear(null); }
  },
  'seniority bars, where still needed, are sized to the badge'() {
    const police = Object.fromEntries(ladder('police', 'GB'));
    const barred = Object.values(police).find((s) => s.includes('seniority'));
    if (!barred) return;
    const w = Number(/viewBox="0 0 ([\d.]+)/.exec(barred)[1]);
    const bar = Number(/<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)"/.exec(barred.slice(barred.lastIndexOf('</svg><rect')))?.[1] ?? 0);
    assert.ok(bar >= w * 0.25, `bar ${bar} on a badge ${w} wide`);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} colonial-insignia test(s) failed`); process.exit(1); }
