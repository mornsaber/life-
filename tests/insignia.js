/**
 * Insignia across the world and the centuries: every rank of every force has a badge, drawn as
 * shapes (no font glyphs left to look different on every phone), distinct within its ladder.
 *
 *   node tests/insignia.js
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { militaryInsignia, syncCrown } from '../src/ui/Insignia.js';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { DRAWN } from '../src/ui/InsigniaShapes.js';
import { setEraYear, PRESENT, setEraState } from '../src/modules/world/Eras.js';
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, startYear) => { const engine = new Engine({ store: new Store(memory()), rng: new Random(1), modules: MODULES }); const state = engine.newLife({ countryId: cc, startYear }); state.character.age = 30; return { engine, state }; };
import { branchOf, rankOf } from '../src/modules/military/MilitaryEngine.js';
import { auditInsignia } from '../tools/insignia-audit.mjs';

const NATIONS = ['US', 'GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'ZA', 'MT', 'IE', 'FR', 'DE', 'IT', 'ES', 'MX', 'BR', 'RU', 'CN', 'JP', 'KR', 'IL', 'TR', 'PL', 'NL', 'SE', 'NO', 'AT', 'GR', 'EG', 'ID', 'TW', 'PH', 'TH', 'NG', 'KE'];
const YEARS = [1820, 1880, 1916, 1940, 1970, PRESENT];
const BRANCHES = ['army', 'navy', 'airforce'];
const code = (nation, track, g) => (nation ? `${track === 'enlisted' ? 'OR' : 'OF'}-${g + 1}` : `${track === 'enlisted' ? 'E' : 'O'}-${g + 1}`);
const glyphLeft = (html) => (html.match(/<text[^>]*>([^<]*)<\/text>/g) ?? []).map((t) => t.replace(/<[^>]+>/g, '')).filter((t) => [...t].some((ch) => DRAWN.includes(ch) || /\p{Extended_Pictographic}/u.test(ch)));

const tests = {
  'every rank of every force in every period renders, drawn as shapes'() {
    let count = 0;
    const left = new Set();
    for (const cc of NATIONS) for (const y of YEARS) for (const b of BRANCHES) for (const track of ['enlisted', 'officer']) {
      setEraYear(y);
      try {
        const nation = cc === 'US' ? undefined : cc;
        const titles = branchOf({ nation, branch: b, track })?.[track] ?? [];
        titles.forEach((_, g) => {
          const title = rankOf({ nation, branch: b, track, grade: g }).title;
          const html = militaryInsignia(code(nation, track, g), nation ?? null, { branch: b, title });
          assert.equal(typeof html, 'string', `${cc} ${y} ${b} ${track} ${g}`);
          for (const t of glyphLeft(html)) left.add(`${cc} ${y} ${b}: ${t}`);
          count++;
        });
      } finally { setEraYear(null); }
    }
    assert.ok(count > 3000, `${count} badges`);
    assert.equal(left.size, 0, `glyphs left as text: ${[...left].slice(0, 12).join(' | ')}`);
  },
  'no two ranks side by side share a badge, and old ranks wear their own'() {
    const flags = auditInsignia(['US', 'GB', 'DE', 'FR', 'RU', 'JP', 'IT', 'IN', 'CA', 'AU', 'CN', 'PK', 'ZA', 'AT', 'PL', 'TR'], [1820, 1900, 1940, 1990]);
    assert.deepEqual(flags.slice(0, 8), []);
  },
  'the crown on the badge is the reigning monarch\'s, and comes off in a republic'() {
    const major = (state) => { setEraState(state); try { return militaryInsignia('OF-4', 'GB', { branch: 'army', title: 'Major' }); } finally { setEraState(null); } };
    const at = (y) => life('GB', y - 30).state;
    const queen = at(1960); const king = at(1930); const old = at(1890);
    syncCrown('GB'); // (each render syncs; these just check the styles come out different)
    const q = major(queen); const k = major(king); const v = major(old);
    assert.ok(q.includes('data-glyph="♛"'), 'a crown');
    assert.notEqual(q, k, 'St Edward\'s crown under a queen, the Tudor crown under a king');
    assert.notEqual(k, v, 'the small crown of a nineteenth-century reign');
    queen.world.republics = { ...(queen.world.republics ?? {}), GB: { year: 1960 } };
    const r = major(queen);
    assert.notEqual(r, q, 'no crown in a republic');
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
