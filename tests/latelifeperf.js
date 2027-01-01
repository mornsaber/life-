/**
 * A long, full life stays quick: the story's folded years are drawn only when opened, drawn years
 * are remembered, undo snapshots are taken only when the debug undo is on, the save stays compact,
 * and the home screen and a year's age-up keep within a (generous) time budget.
 *
 *   node tests/latelifeperf.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, compactLog, addHonor, LOG_DETAIL_YEARS } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { Renderer } from '../src/ui/Renderer.js';
import { logView, setFolds, LOG_OPEN_YEARS, LOG_OPEN_LINES } from '../src/ui/Components.js';
import { COUNTRIES, localizeTerms } from '../src/modules/world/Countries.js';
import { setNameCountry } from '../src/core/State.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const KINDS = ['info', 'good', 'bad', 'milestone', 'finance', 'info', 'info', 'honor'];

/** An 85-year-old with a full story, a big family and a chestful of honours (built, not played: seconds, not minutes). */
function longLife(seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'GB', startYear: 1920 });
  state.prompts = [];
  state.log = [];
  for (let age = 0; age <= 85; age++) {
    state.log.push({ age, year: 1920 + age, entries: Array.from({ length: 40 }, (_, i) => ({ text: `Year ${age}, moment ${i}: a day at the works in Sheffield.`, icon: '•', kind: KINDS[i % KINDS.length] })) });
    compactLog(state);
  }
  state.character.age = 85;
  const kin = state.people.list[0];
  for (let i = 0; i < 250; i++) state.people.list.push({ ...structuredClone(kin), id: `kin${i}`, firstName: `Kin${i}`, relation: i % 3 ? 'grandchild' : 'child', ageOffset: -20 - (i % 40), alive: true });
  for (let i = 0; i < 40; i++) addHonor(state, { id: `merit${i}`, name: `Long Service Medal ${i}`, source: 'civil', icon: '🎖️' });
  return { engine, state };
}
const median = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const time = (fn, n = 5) => median(Array.from({ length: n }, () => { const t = performance.now(); fn(); return performance.now() - t; }));

const tests = {
  'the story keeps full detail for recent years and headlines for older ones'() {
    const { state } = longLife();
    assert.equal(state.log.length, 86);
    const old = state.log.slice(0, state.log.length - LOG_DETAIL_YEARS);
    assert.ok(old.every((y) => y.compacted && y.entries.length <= 4), 'older years keep their headlines');
    assert.ok(state.log.slice(-LOG_DETAIL_YEARS).every((y) => y.entries.length === 40), 'recent years in full');
  },
  'on screen, a folded year is drawn as its headline until it is opened; a search draws them all'() {
    const { state } = longLife();
    const lis = (html) => (html.match(/<li /g) ?? []).length;
    try {
      setFolds({});
      const light = logView(state.log, { limit: 30 });
      // Years of 40 lines: the latest opens, and the next ones only while the open lines stay within the budget.
      const OPEN = Math.max(1, Math.min(LOG_OPEN_YEARS, Math.floor(LOG_OPEN_LINES / 40)));
      assert.equal(lis(light), OPEN * 40, 'only the open years carry their lines');
      assert.equal((light.match(/data-lazy/g) ?? []).length, 30 - OPEN);
      const opened = state.log[state.log.length - 10];
      setFolds({ [`log.${opened.age}`]: true });
      const one = logView(state.log, { limit: 30 });
      assert.equal(lis(one), OPEN * 40 + opened.entries.length, 'a year you opened is drawn');
      assert.ok(lis(logView(state.log, { limit: 30, full: true })) > 30 * 4, 'a search reaches every year');
      setFolds(null);
      assert.ok(!logView(state.log, { limit: 30 }).includes('data-lazy'), 'tests and tools build everything');
    } finally { setFolds(null); }
  },
  'drawn years are remembered, and redrawn when a line is added'() {
    const { state } = longLife();
    const a = logView(state.log, { limit: 30 });
    assert.equal(logView(state.log, { limit: 30 }), a);
    state.log.at(-1).entries.push({ text: 'A late letter from an old friend.', icon: '✉️', kind: 'good' });
    const b = logView(state.log, { limit: 30 });
    assert.notEqual(b, a);
    assert.match(b, /A late letter from an old friend/);
  },
  'the home screen of a long life is light and quick to draw'() {
    const { engine, state } = longLife();
    const r = new Renderer({ root: null, toastRoot: null, engine });
    r.settings = { tips: true };
    r.tab = 'life';
    try {
      setFolds({});
      const html = r.html(state);
      assert.ok(html.length < 90_000, `home page ${html.length} chars`);
      const ms = time(() => r.html(state));
      // Budget: about 10 ms here on a quiet machine; generous for a busy one.
      assert.ok(ms < 150, `home drawn in ${ms.toFixed(0)} ms`);
    } finally { setFolds(null); }
  },
  'no undo snapshot unless the debug undo is on'() {
    const was = process.env.LIFE_SKIP_SAVES;
    process.env.LIFE_SKIP_SAVES = '0';
    try {
      const { engine, state } = longLife(7);
      engine.keepUndo = false;
      state.prompts = [];
      engine.ageUp();
      assert.equal(engine.undoStack.length, 0);
      engine.keepUndo = true;
      state.prompts = [];
      if (state.character.alive) {
        engine.ageUp();
        assert.equal(engine.undoStack.length, 1);
      }
    } finally {
      if (was === undefined) delete process.env.LIFE_SKIP_SAVES; else process.env.LIFE_SKIP_SAVES = was;
    }
  },
  'a long life ages up within budget, and its save stays compact'() {
    const { engine, state } = longLife(9);
    state.prompts = [];
    engine.ageUp(); // the world's economy is replayed once per process
    const ms = [];
    for (let i = 0; i < 3 && state.character.alive; i++) {
      state.prompts = [];
      state.stats.health = 90;
      const t = performance.now();
      engine.ageUp();
      ms.push(performance.now() - t);
    }
    // Budget: 20–50 ms a year here on a quiet machine; generous for a busy one.
    assert.ok(median(ms) < 600, `age-up ${ms.map((x) => x.toFixed(0)).join(', ')} ms`);
    const size = JSON.stringify(state).length;
    assert.ok(size < 1_500_000, `save ${size} chars`);
  },
  'country wording is remembered, and the same as worked out afresh'() {
    setNameCountry('GB');
    try {
      const gb = COUNTRIES.GB;
      const line = 'You Owe the IRS after the county jail stay; call 911.';
      const first = localizeTerms(line, gb);
      assert.equal(localizeTerms(line, gb), first);
      assert.notEqual(first, line);
      assert.equal(localizeTerms(line, COUNTRIES.US), line);
    } finally { setNameCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
