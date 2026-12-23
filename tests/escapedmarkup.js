/**
 * No screen prints its own markup as text: a fragment of HTML escaped into a plain-text line shows
 * the player "<small class=...>" (the family cards did, with the money-of-the-day note).
 *
 *   node tests/escapedmarkup.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS, TABS } from '../src/ui/Renderer.js';
import { setEraYear } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const ESCAPED = /&lt;\/?(small|b|span|div|p|br|strong|em|i)\b/;

const tests = {
  'every screen, for a working adult in 1960 and in 2015, renders without escaped tags'() {
    for (const year of [1960, 2015]) {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(6), modules: MODULES });
      const state = engine.newLife({ countryId: 'US', startYear: year - 40, gender: 'female' });
      for (let i = 0; i < 40 && state.character.alive; i++) { engine.autoResolve(); state.prompts = []; state.stats.health = 90; engine.ageUp(); }
      state.prompts = [];
      // A relative in paid work: their line carries a salary (and, in the past, its money of the day).
      const rel = state.people.list.find((p) => p.alive && ['mother', 'father', 'sibling'].includes(p.relation));
      if (rel) { rel.job ??= 'clerical'; rel.income = 42000; rel.life ??= {}; rel.life.employer ??= 'the county office'; }
      setEraYear(year);
      for (const t of TABS) {
        const html = VIEWS[t.id]?.(state, {}) ?? '';
        const i = html.search(ESCAPED);
        assert.ok(i < 0, `${year} ${t.id}: …${html.slice(Math.max(0, i - 60), i + 60)}…`);
      }
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack.split('\n').slice(0, 3).join('\n  ')}`); }
}
if (failed) process.exit(1);
