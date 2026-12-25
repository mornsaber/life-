/**
 * Menu-list tabs (ui/views/MenuList.js): the Career tab shows your job's essentials and a list of
 * rows; a row opens its section on its own screen with a back button; the job board is one compact
 * row per job, and a job opens its own screen with Apply.
 *
 *   node tests/menulist.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { professionsFor } from '../src/modules/career/JobTrees.js';
import { applicationEligibility } from '../src/modules/career/CareerEngine.js';
import { Renderer, VIEWS } from '../src/ui/Renderer.js';
import { setFolds } from '../src/ui/Components.js';
import { subPath, sectionInfo } from '../src/ui/views/MenuList.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const solve = (engine, state) => { for (let g = 0; g < 30 && state.prompts.length; g++) { const p = state.prompts[0]; engine.resolvePrompt(p.id, (p.options.find((o) => !o.disabled) ?? p.options[0]).id); if (state.prompts[0] === p) state.prompts.shift(); } };

function worker(seed = 4) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'US' });
  for (let i = 0; i < 22; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
  state.prompts = [];
  state.stats.smarts = 85;
  const open = professionsFor(state).filter((p) => applicationEligibility(state, p.id).ok);
  for (let t = 0; t < 4 && !state.career.job; t++) for (const p of open.slice(0, 15)) { state.yearly = {}; engine.dispatch('career.apply', p.id); solve(engine, state); if (state.career.job) break; }
  state.prompts = [];
  return { engine, state };
}
const rowArgs = (html) => [...html.matchAll(/class="menu-row" data-action="ui.sub" data-arg="([^"]+)"/g)].map((m) => m[1]);

const { engine, state } = worker();
const r = new Renderer({ root: null, toastRoot: null, engine });
r.tab = 'career';

const tests = {
  'the career tab is the job on top and a list of rows below'() {
    assert.ok(state.career.job, 'got a job');
    setFolds({});
    try {
      r.ui.sub = null;
      const html = r.html(state);
      const rows = rowArgs(html);
      assert.ok(rows.includes('career:job') && rows.includes('career:board'), rows.join(' '));
      assert.ok(rows.length <= 7, `a handful of rows, not ${rows.length}`);
      assert.match(html, /class="menu-list section-list"/);
      assert.doesNotMatch(html, /data-key="job.ladder"/, 'the ladder is behind its row');
      assert.doesNotMatch(html, /class="menu-all"/, 'a live page builds only the list');
      assert.match(html, /data-action="career.workHarder"|class="action-grid"/, 'the main actions stay on top');
      assert.equal(new Set(rows).size, rows.length, 'row ids are unique');
    } finally { setFolds(null); }
  },
  'a row opens its section on its own screen, and back returns to the list'() {
    setFolds({});
    try {
      r.ui.sub = 'career:job';
      const sub = r.html(state);
      assert.match(sub, /class="sub-head"/);
      assert.doesNotMatch(sub, /class="page-head/, 'one header on a section screen, not two');
      assert.match(sub, /data-action="ui.sub" data-arg=""[^>]*>‹ Job/, 'back to the list');
      assert.match(sub, /class="tracks"/, 'the ladder itself');
      assert.doesNotMatch(sub, /data-key="job.ladder"/, 'shown open, not as a fold');
      assert.doesNotMatch(sub, /section-list/);
      // Every row opens without throwing and with a title bar.
      r.ui.sub = null;
      for (const arg of rowArgs(r.html(state))) {
        r.ui.sub = arg;
        assert.match(r.html(state), /class="sub-head"/, arg);
      }
      r.openSub('');
      assert.equal(r.ui.sub, null);
      assert.match(r.html(state), /section-list/);
      // Changing tab closes it.
      r.ui.sub = 'career:job';
      r.setTab('career');
      assert.equal(r.ui.sub, null);
      // An unknown row falls back to the list.
      r.ui.sub = 'career:nothing-here';
      assert.match(r.html(state), /section-list/);
    } finally { setFolds(null); r.ui.sub = null; r.tab = 'career'; }
  },
  'the job board is one compact row per job; a job opens with Apply and no internal band codes'() {
    setFolds({});
    try {
      r.ui.sub = 'career:board';
      const board = r.html(state);
      const picks = [...board.matchAll(/class="job-pick-btn" data-action="ui.sub" data-arg="(career:board\/[^"]+)"/g)].map((m) => m[1]);
      assert.ok(picks.length > 3, 'compact rows');
      assert.match(board, /class="job-pick-text"><b>[^<]+<\/b> <small class="muted">· \$[\d,]+\/yr/);
      r.ui.sub = picks[0];
      const job = r.html(state);
      assert.match(job, /data-action="career.apply"/);
      assert.match(job, /data-arg="career:board"[^>]*>‹ Job Board/, 'back to the board');
      const code = /.{0,80}\[[BG]\d+\].{0,40}/.exec(job.slice(job.indexOf('class="sub-head"')).replace(/<[^>]+>/g, ' '));
      assert.ok(!code, `no [B7]-style codes: ${code?.[0]}`);
      assert.deepEqual(subPath({ sub: picks[0] }, 'career'), ['board', picks[0].split('/')[1]]);
    } finally { setFolds(null); r.ui.sub = null; }
  },
  'the job\'s moves and shortcuts are one tap from the tab'() {
    setFolds({});
    try {
      r.ui.sub = null;
      const html = r.html(state);
      const top = html.slice(0, html.indexOf('class="menu-list section-list"'));
      for (const a of ['career.workHarder', 'career.askRaise', 'career.requestPromotion', 'career.quit']) assert.match(top, new RegExp(`data-action="${a.replace('.', '\\.')}"`), a);
      assert.match(top, /data-action="ui.sub" data-arg="career:board"/, 'find another job, above the rows');
      assert.match(top, /class="promo/, 'the promotion line');
    } finally { setFolds(null); }
  },
  'out of work, the job board is on the tab itself'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
    const s = engine.newLife({ countryId: 'US' });
    for (let i = 0; i < 20; i++) { s.prompts = []; s.stats.health = 90; engine.ageUp(); }
    s.prompts = [];
    if (s.career.job) s.career.job = null;
    const rr = new Renderer({ root: null, toastRoot: null, engine });
    rr.tab = 'career';
    setFolds({});
    try {
      const html = rr.html(s);
      assert.match(html, /id="job-search"/, 'the board, searchable, without a tap');
      assert.ok(!rowArgs(html).includes('career:board'), 'and no row for it');
      rr.ui.sub = 'career:board';
      assert.match(rr.html(s), /class="sub-head"/, 'its path still opens (a job opens from it)');
    } finally { setFolds(null); }
  },
  'without a live page every section is built (tests and headless builds)'() {
    const html = VIEWS.career(state, {});
    assert.match(html, /class="menu-all"/);
    assert.match(html, /data-key="job.ladder"/);
  },
  'a row reads its title and summary from the card it renders'() {
    const info = sectionInfo('<section class="card fold"><details class="card-fold" data-key="card.job-market"><summary class="card-head"><h3><span class="card-icon" aria-hidden="true">📨</span>Job Market</h3><span class="card-sum">3 offers</span></summary>');
    assert.deepEqual(info, { key: 'card.job-market', icon: '📨', title: 'Job Market', sum: '3 offers' });
    const fold = sectionInfo('<details class="disclosure" data-key="engine.route"><summary>✈️ Your Logbook <span class="count">Reserve</span></summary>');
    assert.deepEqual(fold, { key: 'engine.route', icon: '✈️', title: 'Your Logbook', sum: 'Reserve' });
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
