/**
 * The period-wording shortcut (world/Eras.js: a cheap substring test before each regex) must never
 * change what a page says: render every tab of lives in several countries and years with it on and
 * off, and compare.
 *
 *   node tests/period-prefilter.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { periodText, periodTitle, setRenamePrefilter } from '../src/modules/world/Eras.js';
import { PROFESSION_LIST } from '../src/modules/career/JobTrees.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
let pages = 0;
for (const [cc, start] of [['US', 1830], ['GB', 1850], ['US', 1900], ['DE', 1880], ['GB', 1960], ['JP', 1890], ['FR', 1840], ['IN', 1900]]) {
  const e = new Engine({ store: new Store(mem()), rng: new Random(5), modules: MODULES });
  e.newLife({ countryId: cc, startYear: start, gender: start % 20 ? 'female' : 'male' });
  while (e.state.character.age < 30 && e.state.character.alive) { e.state.prompts = []; e.state.stats.health = 95; e.ageUp(); }
  for (const k of Object.keys(VIEWS)) {
    let h = '';
    try { h = VIEWS[k](e.state, {}); } catch { continue; }
    setRenamePrefilter(false); const slow = periodText(h);
    setRenamePrefilter(true); const fast = periodText(h);
    assert.equal(fast, slow, `${cc} ${start + 30} ${k}`);
    pages += 1;
  }
  // Every job title of every career, as the ladder shows it.
  for (const p of PROFESSION_LIST) for (const l of p.levels) {
    setRenamePrefilter(false); const slow = periodTitle(l.title, 'male', p.id);
    setRenamePrefilter(true);
    assert.equal(periodTitle(l.title, 'male', p.id), slow, `${cc} ${p.id} ${l.title}`);
  }
}
console.log(`  ✔ the shortcut changes nothing (${pages} pages, every title)`);
