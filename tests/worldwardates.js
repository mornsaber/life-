/**
 * The world wars on history's dates: each country goes to war in its own year (Italy 1915, the
 * United States 1917 and 1941, the Soviet Union 1941, Japan in China from 1937), the neutrals
 * stay out, every front is fought through 1918 and 1945 and closed in that year, in a life on
 * history's dates and where the world runs itself alike; the world model's great wars keep the same
 * years. Each country's war carries its real toll and the name it was known by there and then.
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
import { WORLD_WAR_DEAD, worldWarName } from '../src/modules/world/data/worldWarDead.js';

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
  // The years a country was in the war: the record's, from the year it joined to the year its front closed.
  const rec = (id, c) => state.world.history.find((h) => h.id === id && h.country === c);
  const span = (id, c) => (rec(id, c) ? [rec(id, c).from, rec(id, c).until] : seen[id]?.[c] ? [seen[id][c][0], seen[id][c].at(-1)] : null);
  const ends = state.log.flatMap((yr) => yr.entries.filter((e) => /^📰 .* (ended|gave way)/.test(e.text)).map((e) => ({ year: yr.year, text: e.text })));
  return { state, seen, span, rec, ends };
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
      const { state, span, seen, ends } = wartime('GB', 1912, 1921, 3, economy);
      const tag = economy ?? 'emergent';
      assert.equal(state.era.events.ww1.year, 1914, tag);
      assert.equal(state.era.events.ww1.ended, 1918, tag);
      for (const [c, y] of Object.entries(WW1)) assert.deepEqual(span('ww1', c), [y, 1918], `${tag}: ${c} in the Great War`);
      // Fought through 1918, and over in it: no front is still open in the year after.
      for (const c of Object.keys(WW1)) assert.ok(!seen.ww1?.[c]?.includes(1919), `${tag}: ${c}'s front closed in 1918`);
      for (const c of NEUTRAL.ww1) assert.equal(span('ww1', c), null, `${tag}: ${c} stayed neutral`);
      assert.ok(!Object.values(state.world.wars).some((w) => w.id === 'ww1'), 'every front closed');
      if (economy) assert.equal(state.era.events.ww1.outcome, 'allies', 'the Allies won, on history\'s dates');
      const ru = state.world.history.find((h) => h.country === 'RU' && /Great War/.test(h.name));
      if (economy) assert.match(ru.outcome, /Brest-Litovsk/);
      // The news of the end comes in 1918, after four years, with Britain's real toll.
      const end = ends.find((e) => /Great War/.test(e.text));
      assert.equal(end?.year, 1918, `${tag}: ${end?.year} ${end?.text}`);
      assert.match(end.text, /after 4 years and 886,000 military dead/);
      if (economy) assert.match(end.text, /11 November 1918/);
    }
  },
  'the Second World War, country by country: China and Japan from 1937, the neutrals out, every front closed in 1945'() {
    for (const [economy, seed] of [['historical', 2], [undefined, 5]]) {
      const { state, span, rec, ends } = wartime('US', 1934, 1947, seed, economy);
      const tag = economy ?? 'emergent';
      assert.equal(state.era.events.ww2.year, 1939, tag);
      assert.equal(state.era.events.ww2.ended, 1945, tag);
      for (const [c, y] of Object.entries(WW2)) assert.deepEqual(span('ww2', c), [y, 1945], `${tag}: ${c} in the Second World War`);
      for (const c of NEUTRAL.ww2) assert.equal(span('ww2', c), null, `${tag}: ${c} stayed neutral`);
      assert.ok(!Object.values(state.world.wars).some((w) => w.id === 'ww2'), 'no world war after 1945');
      if (economy) assert.equal(state.era.events.ww2.axisWon, false);
      // Japan's war in China is the world war's, not a second record.
      assert.ok(!state.world.history.some((h) => ['JP', 'CN'].includes(h.country) && /Sino-Japanese/.test(h.name)), 'one war for Japan and China');
      // America's war is World War II, over in 1945 after four years, with its real dead; the Soviet Union's is the Great Patriotic War.
      const end = ends.find((e) => /World War II/.test(e.text));
      assert.equal(end?.year, 1945, `${tag}: ${end?.text}`);
      assert.match(end.text, /^📰 World War II ended in victory .*after 4 years and 405,400 military dead/);
      if (economy) assert.match(end.text, /Japan's surrender in August 1945/);
      assert.equal(rec('ww2', 'RU')?.name, 'the Great Patriotic War');
      assert.equal(rec('ww2', 'RU')?.casualties, 8_700_000);
    }
  },
  'a life begun mid-war picks the war up on its dates'() {
    const { state, span } = wartime('FR', 1916, 1920, 1, 'historical');
    assert.equal(state.era.events.ww1.year, 1914);
    // (Born into it: the war is picked up at the first birthday.)
    // (The record counts France's war from 1914, and its whole toll.)
    assert.deepEqual(span('ww1', 'FR'), [1914, 1918]);
    assert.equal(state.world.history.find((h) => h.id === 'ww1' && h.country === 'FR').casualties, 1_398_000);
    const late = wartime('DE', 1942, 1947, 1).state;
    assert.equal(late.era.events.ww2.year, 1939);
    assert.equal(late.era.events.ww2.ended, 1945);
  },
  'each country\'s toll is its own real figure, in the right order of magnitude'() {
    const order = (n) => (n ? Math.floor(Math.log10(n)) : -1);
    const ww1 = { GB: 5, FR: 6, DE: 6, RU: 6, IT: 5, US: 5, AU: 4, CA: 4, NZ: 4, IN: 4, TR: 5, AT: 5 };
    const ww2 = { GB: 5, US: 5, FR: 5, DE: 6, IT: 5, RU: 6, JP: 6, CN: 6, AU: 4, CA: 4, NZ: 4, IN: 4, PL: 5 };
    for (const [c, o] of Object.entries(ww1)) assert.equal(order(WORLD_WAR_DEAD.ww1[c]), o, `ww1 ${c}`);
    for (const [c, o] of Object.entries(ww2)) assert.equal(order(WORLD_WAR_DEAD.ww2[c]), o, `ww2 ${c}`);
    assert.ok(WORLD_WAR_DEAD.ww1.GB > 800_000 && WORLD_WAR_DEAD.ww2.GB < 400_000);
    assert.ok(WORLD_WAR_DEAD.ww2.RU > 8_000_000 && WORLD_WAR_DEAD.ww2.DE > 5_000_000);
    for (const id of ['ww1', 'ww2']) for (const c of Object.keys(id === 'ww1' ? WW1_JOINS : WW2_JOINS)) assert.ok(WORLD_WAR_DEAD[id][c] != null, `${id} ${c} has a figure`);
  },
  'the wars are called what they were called, where and when'() {
    assert.equal(worldWarName('ww1', 'GB', 1916), 'the Great War');
    assert.equal(worldWarName('ww1', 'GB', 1950), 'the First World War');
    assert.equal(worldWarName('ww1', 'US', 1918), 'the World War');
    assert.equal(worldWarName('ww1', 'US', 1950), 'World War I');
    assert.equal(worldWarName('ww2', 'RU', 1943), 'the Great Patriotic War');
    assert.equal(worldWarName('ww2', 'US', 1943), 'World War II');
    assert.equal(worldWarName('ww2', 'GB', 1943), 'the Second World War');
  },
  'America\'s Mexican border war is its own, over before the Great War, not carried into it'() {
    const { ends, rec } = wartime('US', 1915, 1919, 3);
    assert.ok(!ends.some((e) => /Mexican Civil War|gave way/.test(e.text)), ends.map((e) => e.text).join(' | '));
    const end = ends.find((e) => /the World War/.test(e.text));
    assert.equal(end?.year, 1918);
    assert.match(end.text, /^📰 the World War ended in victory .*after 1 year and 116,700 military dead/);
    assert.equal(rec('ww1', 'US').from, 1917);
  },
  'Japan\'s war: China from 1937, America and Britain from December 1941, the surrender in 1945'() {
    const { state, ends, span } = wartime('JP', 1936, 1946, 3);
    assert.deepEqual(span('ww2', 'JP'), [1937, 1945]);
    assert.ok(state.log.some((yr) => yr.year === 1941 && yr.entries.some((e) => /Pearl Harbor/.test(e.text))), 'Pearl Harbor');
    const end = ends.find((e) => /Second World War/.test(e.text));
    assert.equal(end?.year, 1945, ends.map((e) => `${e.year} ${e.text}`).join(' | '));
    assert.match(end.text, /ended in defeat and occupation .*after 8 years and 2,100,000 military dead/);
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
