/**
 * The badge across a life (career/Keepsakes.js): a promotion retires the old badge to a drawer and the
 * card shows old and new with the ceremony; the badge comes home when you leave; it goes on the
 * gravestone and down to the heirs. Calls come in by rank and number (career/BadgeNumbers.js radioCall).
 *
 *   node tests/keepsakes.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire, promote, leaveJob } from '../src/modules/career/CareerEngine.js';
import { finalBadge } from '../src/modules/career/Keepsakes.js';
import { radioCall } from '../src/modules/career/BadgeNumbers.js';
import { startScene } from '../src/modules/career/Scenes.js';
import { heirloomsFrom } from '../src/modules/people/FamilyLegacy.js';
import { shieldOnStone, keepsakeCard } from '../src/ui/Uniform.js';
import { promptModal } from '../src/ui/Components.js';
import { setEraYear } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function officer(year = 1985, pid = 'police', lvl = 1) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear: year - 30, gender: 'female' });
  state.character.age = 30;
  state.prompts = [];
  setEraYear(year);
  const p = PROFESSIONS[pid];
  hire(engine.context(), { professionId: pid, levelId: p.levels[lvl].id, employer: createEmployer(new Random(4), state, p, state.character.regionId) });
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}

const tests = {
  'a promotion keeps the old badge and the card shows the ceremony, old beside new'() {
    const { state, ctx } = officer();
    const job = state.career.job;
    const from = job.title;
    const next = PROFESSIONS.police.levels.find((l) => l.id === 'sergeant');
    assert.ok(promote(ctx, next.id), 'promoted');
    assert.equal(state.keepsakes?.length, 1, 'one badge kept');
    assert.equal(state.keepsakes[0].title, from);
    const card = state.prompts.find((p) => p.type === 'results.card');
    assert.ok(card, 'a result card');
    assert.ok(card.data.card.prev, 'the old badge travels with the card');
    assert.match(card.data.card.ceremony, /pinned the new badge on you/);
    const html = promptModal(card);
    assert.match(html, /result-ceremony/);
    assert.match(html, /→/);
    assert.match(keepsakeCard(state), /Badges Kept/);
  },
  'leaving brings the last badge home; it goes on the stone and to the heirs'() {
    const { state, ctx } = officer();
    leaveJob(ctx, 'Retired');
    const k = finalBadge(state);
    assert.ok(k, 'kept on leaving');
    const stone = shieldOnStone(state);
    assert.ok(stone?.svg, 'a shield on the stone');
    assert.match(stone.label, /Smith|[A-Z][a-z]+/);
    const heir = heirloomsFrom(state);
    assert.ok(heir.some((h) => /badge/.test(h.name) && h.story.includes(k.employer)), 'the badge passes down');
  },
  'fired: no badge to take home'() {
    const { state, ctx } = officer();
    leaveJob(ctx, 'Fired', { fired: true });
    assert.equal(finalBadge(state), null);
  },
  'calls come in by rank and number; before radio cars, by call box'() {
    const { state, ctx } = officer(1985);
    assert.match(radioCall(state, 'traffic stop', 'Route 9'), /^📻 “Officer [A-Z][a-z]+, shield \d+: traffic stop, Route 9\.”$/);
    startScene(ctx, 'police.stop');
    assert.match(state.prompts[0].text, /^📻 “Officer /);
    const old = officer(1910);
    assert.match(radioCall(old.state, 'a disturbance') ?? '', /^📞/);
    const clerk = officer(1985, 'policeStaff', 0);
    assert.equal(radioCall(clerk.state, 'x'), null, 'no rank, no call sign');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setEraYear(null);
if (failed) process.exit(1);
