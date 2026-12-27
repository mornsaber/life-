/**
 * The world wars on history's dates: each country goes to war in its own year (Italy 1915, the
 * United States 1917 and 1941, the Soviet Union 1941, Japan in China from 1937), the neutrals
 * stay out, every front is fought through 1918 and 1945 and closed after, in a life on history's
 * dates and where the world runs itself alike; the world model's great wars keep the same years.
 *
 *   node tests/worldwardates.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { worldAt, GREAT_WARS } from '../src/modules/industry/IndustryEngine.js';
import { WW1_JOINS, WW2_JOINS } from '../src/modules/world/History.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** Live from `start` to `to`, recording, for every country, the years it was in each world war. */
function wartime(cc, start, to, seed, economy) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'female', countryId: cc, startYear: start, ...(economy ? { economy } : {}) });
  const seen = {};
  const note = () => { for (const [c, w] of Object.entries(state.world?.wars ?? {})) if (/^ww[12]$/.test(w.id)) ((seen[w.id] ??= {})[c] ??= []).push(yearNow(state)); };
  note();
  while (yearNow(state) < to && state.character.alive) {
    for (let g = 0; g < 40 && state.prompts.length; g++) { const p = state.prompts[0]; const o = p.options.filter((x) => !x.disabled); engine.resolvePrompt(p.id, (o.find((x) => x.tone !== 'danger') ?? o[0]).id); }
    state.character.health = 100;
    engine.ageUp();
    note();
  }
  return { state, seen, span: (id, c) => (seen[id]?.[c] ? [seen[id][c][0], seen[id][c].at(-1)] : null) };
}

const WW1 = { GB: 1914, FR: 1914, DE: 1914, RU: 1914, AT: 1914, BE: 1914, RS: 1914, CA: 1914, AU: 1914, NZ: 1914, ZA: 1914, IN: 1914, JP: 1914, TR: 1914, IT: 1915, BG: 1915, PT: 1916, RO: 1916, US: 1917, GR: 1917, CN: 1917, BR: 1917 };
const WW2 = { DE: 1939, PL: 1939, GB: 1939, FR: 1939, AU: 1939, NZ: 1939, ZA: 1939, CA: 1939, IN: 1939, CN: 1937, JP: 1937, NO: 1940, DK: 1940, NL: 1940, BE: 1940, IT: 1940, GR: 1940, RU: 1941, US: 1941, HU: 1941, RO: 1941, FI: 1941, RS: 1941, MX: 1942, BR: 1942, TH: 1942, TR: 1945 };
const NEUTRAL = { ww1: ['ES', 'NL', 'CH', 'SE', 'NO', 'DK'], ww2: ['SE', 'CH', 'ES', 'PT', 'IE'] };

const tests = {
  'the join tables say what history says'() {
    assert.equal(WW1_JOINS.IT, 1915);
    assert.equal(WW1_JOINS.US, 1917);
    assert.equal(WW2_JOINS.RU, 1941);
    assert.equal(WW2_JOINS.IT, 1940);
    assert.equal(WW2_JOINS.US, 1941);
  },
  'the world model fights the world wars on their dates, with no great war of its own before 1946'() {
    for (const v of [0, 1, 2]) {
      const wars = worldAt(v, 2000).great.wars;
      for (const g of GREAT_WARS) {
        const w = wars.find((x) => x.id === g.id);
        assert.ok(w, `${g.id} in world ${v}`);
        assert.equal(w.from, g.from);
        assert.equal(w.until, g.until);
        assert.ok(['aggressor', 'defender'].includes(w.winner));
      }
      assert.ok(wars.filter((x) => !GREAT_WARS.some((g) => g.id === x.id)).every((x) => x.from > 1945), `world ${v}: ${wars.map((x) => x.from)}`);
    }
  },
  'the Great War, country by country, on history\'s dates and in a world of its own'() {
    for (const economy of ['historical', undefined]) {
      const { state, span } = wartime('GB', 1912, 1921, 3, economy);
      const tag = economy ?? 'emergent';
      assert.equal(state.era.events.ww1.year, 1914, tag);
      assert.equal(state.era.events.ww1.ended, 1918, tag);
      for (const [c, y] of Object.entries(WW1)) assert.deepEqual(span('ww1', c), [y, 1918], `${tag}: ${c} in the Great War`);
      for (const c of NEUTRAL.ww1) assert.equal(span('ww1', c), null, `${tag}: ${c} stayed neutral`);
      assert.ok(!Object.values(state.world.wars).some((w) => w.id === 'ww1'), 'every front closed');
      if (economy) assert.equal(state.era.events.ww1.outcome, 'allies', 'the Allies won, on history\'s dates');
      const ru = state.world.history.find((h) => h.country === 'RU' && /Great War/.test(h.name));
      if (economy) assert.match(ru.outcome, /Brest-Litovsk/);
    }
  },
  'the Second World War, country by country: China and Japan from 1937, the neutrals out, every front closed after 1945'() {
    for (const [economy, seed] of [['historical', 2], [undefined, 5]]) {
      const { state, span } = wartime('US', 1934, 1947, seed, economy);
      const tag = economy ?? 'emergent';
      assert.equal(state.era.events.ww2.year, 1939, tag);
      assert.equal(state.era.events.ww2.ended, 1945, tag);
      for (const [c, y] of Object.entries(WW2)) assert.deepEqual(span('ww2', c), [y, 1945], `${tag}: ${c} in the Second World War`);
      for (const c of NEUTRAL.ww2) assert.equal(span('ww2', c), null, `${tag}: ${c} stayed neutral`);
      assert.ok(!Object.values(state.world.wars).some((w) => w.id === 'ww2'), 'no world war after 1945');
      if (economy) assert.equal(state.era.events.ww2.axisWon, false);
      // Japan's war in China is the world war's, not a second record.
      assert.ok(!state.world.history.some((h) => ['JP', 'CN'].includes(h.country) && /Sino-Japanese/.test(h.name)), 'one war for Japan and China');
    }
  },
  'a life begun mid-war picks the war up on its dates'() {
    const { state, span } = wartime('FR', 1916, 1920, 1, 'historical');
    assert.equal(state.era.events.ww1.year, 1914);
    // (Born into it: the war is picked up at the first birthday.)
    assert.deepEqual(span('ww1', 'FR'), [1917, 1918]);
    const late = wartime('DE', 1942, 1947, 1).state;
    assert.equal(late.era.events.ww2.year, 1939);
    assert.equal(late.era.events.ww2.ended, 1945);
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
