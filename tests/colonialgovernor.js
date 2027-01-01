/**
 * Government House (world/ColonialGovernor.js): a colonial governor's years are the colony's
 * (its council, nationalists, strikes, famines, an emergency, the date for independence), not a
 * district officer's; the card shows the ministry's confidence and the unrest; a governor is His
 * Excellency; and a ministry that loses confidence recalls them.
 *
 *   node tests/colonialgovernor.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { sync } from '../src/modules/world/History.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { governorSummary, homeMinistry } from '../src/modules/world/ColonialGovernor.js';
import { officialStyle } from '../src/modules/world/Styles.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function governor(cc = 'KE', y = 1950, seed = 4) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: y - 55, gender: 'male' });
  state.character.age = 55; state.prompts = []; sync(state);
  Object.assign(state.stats, { smarts: 85, health: 95 });
  const ctx = engine.context();
  hire(ctx, { professionId: 'colonialService', levelId: 'governor', employer: createEmployer(ctx.rng, state, getProfession('colonialService'), state.character.regionId) });
  return { engine, state };
}
const years = (engine, state, n, pick = 0) => {
  const seen = [];
  for (let i = 0; i < n && state.career.job?.levelId === 'governor'; i += 1) {
    state.stats.health = 95;
    engine.ageUp();
    for (let k = 0; k < 10 && state.prompts.length; k += 1) {
      const q = state.prompts[0];
      seen.push(q.type);
      engine.resolvePrompt(q.id, (q.options[Math.min(pick, q.options.length - 1)] ?? q.options[0]).id);
    }
  }
  return seen;
};

const tests = {
  'a governor governs: the colony\'s decisions, not a district\'s'() {
    // (A life can still lose the post early, e.g. to a breakdown: health/Psychiatry.js. Take one that keeps it.)
    let engine; let state; let seen;
    for (let seed = 4; seed < 20; seed++) {
      ({ engine, state } = governor('KE', 1950, seed));
      seen = years(engine, state, 6);
      if (state.career.job?.levelId === 'governor') break;
    }
    assert.ok(seen.includes('colonialGovernor.decide'), `the colony's decisions came: ${seen.join(', ')}`);
    assert.ok(!seen.includes('colonialLife.event'), 'no district officer\'s land disputes for the Governor');
    const g = governorSummary(state);
    assert.ok(g && /^Kenya/.test(g.colony) && g.ministry === 'the Colonial Office', JSON.stringify(g));
  },
  'Government House on the career screen, and His Excellency'() {
    const { engine, state } = governor();
    years(engine, state, 1);
    const html = VIEWS.career(state, {});
    assert.match(html, /Government House/);
    assert.match(html, /Colonial Office/);
    assert.match(officialStyle(state)?.excellency ?? '', /His Excellency/);
  },
  'reforms cool the colony; a ministry that loses confidence recalls the Governor'() {
    const { engine, state } = governor();
    years(engine, state, 8, 0);
    const reformer = governorSummary(state);
    const hard = governor('KE', 1950, 4);
    years(hard.engine, hard.state, 8, 1);
    const g = governorSummary(hard.state);
    if (reformer && g) assert.ok(reformer.reforms > g.reforms, 'the reformer reformed');
    const r = governor('KE', 1950, 9);
    r.state.governorship = { cc: 'KE', ruler: 'GB', since: 55, confidence: 10, unrest: 90, reforms: 0, emergency: false, inquiries: 0, decided: -9 };
    years(r.engine, r.state, 1);
    assert.notEqual(r.state.career.job?.levelId, 'governor', 'recalled');
  },
  'each empire\'s ministry by its year'() {
    assert.equal(homeMinistry('GB', 'IN', 1930), 'the India Office');
    assert.equal(homeMinistry('FR', 'SN', 1930), 'the Ministry of the Colonies');
    assert.equal(homeMinistry('FR', 'SN', 1950), 'the Ministry of Overseas France');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} colonial governor test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} colonial governor tests passed`);
