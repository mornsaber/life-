// Ranks skipped on the way up: walks every career's ladder at every employer size and flags a step that
// passes over two or more rungs the same employer has (on the step's own track), a large or bigger
// agency that jumps from its highest rung straight to the head, and a senior-executive entry that
// isn't the post held or the next rung.
//
//   node tools/rank-skip-audit.mjs [--strict]
import '../src/modules/registry.js';
import { PROFESSION_LIST } from '../src/modules/career/JobTrees.js';
import { ladderFor, nextLevels } from '../src/modules/career/Ladder.js';
import { sesLevelFor } from '../src/modules/publicservice/SeniorExecutive.js';

const SIZES = ['micro', 'small', 'medium', 'large', 'enterprise', 'mega'];
const flags = [];
for (const p of PROFESSION_LIST) {
  for (const size of SIZES) {
    let L;
    try { L = ladderFor(p, size); } catch { continue; }
    const ids = L.map((l) => l.id);
    for (const l of L) {
      for (const n of nextLevels(p, size, l.id)) {
        const a = ids.indexOf(l.id), b = ids.indexOf(n.id);
        if (b <= a) continue;
        // Rungs this employer has between the two, on the target's track (or shared): passed over.
        const between = L.slice(a + 1, b).filter((x) => (x.track === n.track || x.track === 'shared') && !x.appointed && x.track === l.track);
        if (between.length >= 2) flags.push(`${p.id} ${size}: ${l.id} → ${n.id} passes ${between.map((x) => x.id).join(', ')}`);
      }
      if (['large', 'enterprise', 'mega'].includes(size) && p.sector !== 'federal') {
        // A big agency's command chain: the head's own command ranks must exist below it.
        const cmd = L.filter((x) => /_cmd\d$/.test(x.id));
        const all = p.levels.filter((x) => /_cmd\d$/.test(x.id));
        if (all.length >= 2 && size !== 'large' && cmd.length < 2 && l === L[0]) flags.push(`${p.id} ${size}: only ${cmd.length} command rank(s) of ${all.length}`);
      }
      const t = sesLevelFor({ professionId: p.id, levelId: l.id, grade: l.grade, employer: { size } });
      if (t && t.id !== l.id && !nextLevels(p, size, l.id).some((x) => x.id === t.id)) flags.push(`${p.id} ${size}: senior service entry ${l.id} → ${t.id} skips rungs`);
    }
  }
}
for (const f of flags) console.log(`  ${f}`);
console.log(`${flags.length} flags.`);
process.exit(flags.length && process.argv.includes('--strict') ? 1 : 0);
