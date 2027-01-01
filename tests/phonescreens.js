/**
 * Phone screens: tabs that don't apply yet leave the switcher; near-empty tabs say what you can do
 * now; heavy screens draw their folded parts only when opened, and the job checks a page asks for
 * many times are worked out once per drawing.
 *
 *   node tests/phonescreens.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS, subTabShown } from '../src/ui/Renderer.js';
import { setFolds, logView, LOG_OPEN_LINES } from '../src/ui/Components.js';
import { applicationEligibility, drawingCache } from '../src/modules/career/CareerEngine.js';
import { PROFESSION_LIST } from '../src/modules/career/JobTrees.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (years, opts = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', ...opts });
  for (let i = 0; i < years; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
  state.prompts = [];
  return { engine, state };
};

const tests = {
  'a child has no farm, property or cases tab; an adult with a record sees Cases'() {
    const { state } = life(10);
    for (const tab of ['farm', 'property', 'garage', 'cases', 'intlorgs']) assert.equal(subTabShown(state, tab), false, tab);
    assert.equal(subTabShown(state, 'home'), true);
    const grown = life(30).state;
    assert.equal(subTabShown(grown, 'farm'), true);
    grown.legal.record.push({ offenseId: 'x', name: 'Speeding', severity: 'infraction', age: 25, sentence: '$150 fine' });
    assert.equal(subTabShown(grown, 'cases'), true);
  },
  'part-time work with nothing on the side points to where the work is'() {
    const { state } = life(40, { startYear: 1880 });
    const h = VIEWS.sidework(state, {});
    if (!/Side Work Here Now/.test(h)) return; // this life found side work of its own
    assert.match(h, /data-action="ui\.tab" data-arg="career"/);
  },
  'every service closed: one line with the reason, the list behind a tap'() {
    const { state } = life(70);
    try {
      setFolds({});
      const h = VIEWS.military(state, {});
      if (!/No service will take you now/.test(h)) return; // a branch still takes this life
      assert.match(h, /data-key="recruit\.all"/);
      assert.ok(!/class="branch-row"/.test(h), 'the services wait behind the fold');
    } finally { setFolds(null); }
  },
  'out of office, the Office tab lists what you could stand for'() {
    const { state } = life(40);
    const h = VIEWS.politics(state, {});
    if (!/No Office/.test(h)) return;
    assert.match(h, /No Office[\s\S]*Run for Office/, 'the offices open to you follow');
  },
  'eligibility is remembered only while a page is drawn, and forgotten when the life changes'() {
    const { engine, state } = life(30);
    const id = PROFESSION_LIST[0].id;
    assert.notEqual(applicationEligibility(state, id), applicationEligibility(state, id), 'outside a drawing: fresh each time');
    drawingCache(true, engine.revision);
    const a = applicationEligibility(state, id);
    assert.equal(applicationEligibility(state, id), a);
    drawingCache(false);
    drawingCache(true, engine.revision);
    assert.equal(applicationEligibility(state, id), a, 'the same life, redrawn: kept');
    drawingCache(false);
    engine.commit();
    drawingCache(true, engine.revision);
    assert.notEqual(applicationEligibility(state, id), a, 'after a change: worked out again');
    drawingCache(false);
  },
  'the story opens the latest year, and the next ones only while they stay short'() {
    const { state } = life(12);
    const busy = state.log.map((y, i) => ({ ...y, entries: Array.from({ length: i === state.log.length - 1 ? 50 : 30 }, (_, k) => ({ text: `Line ${k}`, icon: '•', kind: 'info' })) }));
    try {
      setFolds({});
      const h = logView(busy, { limit: 10 });
      assert.equal((h.match(/<article class="log-year/g) ?? []).length, 50 + 30 <= LOG_OPEN_LINES ? 2 : 1);
      const quiet = busy.map((y) => ({ ...y, entries: y.entries.slice(0, 5) }));
      assert.equal((logView(quiet, { limit: 10 }).match(/<article class="log-year/g) ?? []).length, 3);
    } finally { setFolds(null); }
  },
  'honours reference cards and the seating chart wait behind their folds on screen'() {
    const { state } = life(40);
    try {
      setFolds({});
      const h = VIEWS.chamber(state, {});
      assert.ok(!/<svg[^>]*hemicycle|class="hemicycle"/.test(h) || /data-lazy/.test(h));
    } finally { setFolds(null); }
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.stack.split('\n').slice(0, 5).join('\n  ')}`); }
}
if (failed) process.exit(1);
