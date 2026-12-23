/**
 * Working in industry and owning it: disasters and strikes in your trade, jobs only where the
 * industry is, your own concern from founding to nationalisation.
 *
 *   node tests/industrylife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession, professionsFor } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { enact } from '../src/modules/politics/Laws.js';
import { foundable, marginParts } from '../src/modules/industry/Concerns.js';
import { businessPaths } from '../src/ui/views/BusinessView.js';
import { townTrade } from '../src/modules/industry/Sync.js';
import { industryOfProfession } from '../src/modules/industry/IndustryEngine.js';
import { VIEWS, GROUPS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, startYear, years, seed = 1) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear, gender: 'male' });
  for (let i = 0; i < years && state.character.alive; i++) { engine.autoResolve(); state.prompts = []; state.stats.health = 100; engine.ageUp(); }
  engine.autoResolve(); state.prompts = [];
  return { engine, state };
};
const work = (engine, state, prof) => { const ctx = engine.context(); const p = getProfession(prof); hire(ctx, { professionId: prof, levelId: p.levels[0].id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) }); };

const tests = {
  'no pits in Switzerland, no whalers in Bolivia'() {
    const ch = life('CH', 1900, 25);
    assert.ok(!professionsFor(ch.state).some((p) => p.id === 'coalMining'), 'no coal');
    const gb = life('GB', 1900, 25);
    assert.ok(professionsFor(gb.state).some((p) => p.id === 'coalMining'), 'British pits');
  },
  'a miner\'s working life brings its trade\'s troubles'() {
    const seen = new Set();
    for (const seed of [1, 2, 3, 4]) {
      const { engine, state } = life('GB', 1860, 18, seed);
      work(engine, state, 'coalMining');
      for (let i = 0; i < 40 && state.character.alive; i++) {
        for (const p of state.prompts) if (p.type.startsWith('industrialLife.')) { seen.add(p.type); engine.resolvePrompt(p.id, p.options[0].id); }
        engine.autoResolve(); state.prompts = []; state.stats.health = 100;
        if (!state.career.job) work(engine, state, 'coalMining');
        engine.ageUp();
      }
    }
    assert.ok(seen.size >= 2, [...seen].join(','));
  },
  'found a colliery, run it, and lose it to nationalisation with compensation'() {
    const { engine, state } = life('GB', 1880, 30, 2);
    state.finances.cash = 5e6;
    assert.ok(foundable(state).some(([id]) => id === 'coal'));
    engine.dispatch('concerns.found', { kind: 'coal' });
    assert.equal(state.concerns.length, 1);
    assert.match(state.concerns[0].name, /Collieries/);
    assert.match(VIEWS.business(state, {}), /Industrial Concerns/);
    state.prompts = []; engine.ageUp(); engine.autoResolve(); state.prompts = [];
    assert.ok(state.concerns[0].lastProfit !== undefined);
    enact(state, { level: 'federal', where: 'GB', lawId: 'ownership_coal', value: true, sponsor: 'you', age: 30 });
    const cash = state.finances.cash;
    engine.ageUp();
    assert.equal(state.concerns.length, 0, 'nationalised');
    assert.ok(state.finances.cash > cash, 'compensated');
  },
  'towns live by what they are suited to, and a welder works in the town\'s trade'() {
    const { state } = life('US', 1900, 20, 1);
    state.character.regionId = 'pittsburgh';
    assert.equal(townTrade(state).id, 'ironSteel');
    const gb = life('GB', 1950, 20, 1).state;
    gb.character.regionId = 'glasgow';
    assert.equal(townTrade(gb).id, 'shipbuilding');
    assert.equal(industryOfProfession('welding', gb), 'shipbuilding');
    gb.character.regionId = 'cardiff';
    assert.notEqual(industryOfProfession('welding', gb), 'shipbuilding');
  },
  'a strike at your works resolves'() {
    const { engine, state } = life('GB', 1900, 30, 3);
    state.finances.cash = 5e6;
    engine.dispatch('concerns.found', { kind: 'textiles' });
    const c = state.concerns[0];
    state.prompts.push({ id: 'k1', type: 'concerns.strike', data: { id: c.id }, options: [{ id: 'concede' }, { id: 'lockout' }, { id: 'blacklegs' }] });
    engine.resolvePrompt('k1', 'lockout');
    assert.ok(state.concerns.length === 1);
  },
  'a concern ages, modernises, floats, and meets disaster and a bid'() {
    const { engine, state } = life('GB', 1880, 30, 4);
    state.finances.cash = 5e6;
    engine.dispatch('concerns.found', { kind: 'coal' });
    const c = state.concerns[0];
    // Old plant drags the margin until it is modernised.
    c.plant = c.since - 25;
    assert.ok(marginParts(state, c).some(([k, d]) => /worked-out/i.test(k) && d < 0), 'worn ground');
    state.finances.cash = 5e6;
    engine.dispatch('concerns.modernise', c.id);
    assert.ok(!marginParts(state, c).some(([k]) => /worked-out/i.test(k)), 'new shafts');
    engine.dispatch('concerns.setStyle', `${c.id}:model`);
    assert.equal(c.style, 'model');
    const before = state.finances.cash;
    engine.dispatch('concerns.float', c.id);
    assert.equal(c.ownerPct, 0.6);
    assert.ok(state.finances.cash > before, 'flotation pays');
    state.prompts.push({ id: 'd1', type: 'concerns.disaster', data: { id: c.id, dead: 9 }, options: [{ id: 'compensate' }, { id: 'inquiry' }] });
    engine.resolvePrompt('d1', 'inquiry');
    assert.ok(c.grievance, 'the men remember');
    state.prompts.push({ id: 'b1', type: 'concerns.bid', data: { id: c.id, offer: 1e6 }, options: [{ id: 'accept' }, { id: 'refuse' }] });
    const cash = state.finances.cash;
    engine.resolvePrompt('b1', 'accept');
    assert.equal(state.concerns.length, 0);
    assert.ok(state.finances.cash > cash);
  },
  'the Business tab: five ways in, big industry among them'() {
    const { state } = life('GB', 1880, 30, 2);
    state.finances.cash = 5e6;
    assert.ok(businessPaths(state).includes('industry'));
    const page = VIEWS.business(state, { bizPath: 'industry' });
    assert.match(page, /Get into Business/);
    assert.match(page, /Found an Industrial Concern/);
    assert.match(page, /concerns\.found/);
    assert.match(VIEWS.business(state, {}), /Start a Business/, 'starting one is the default path');
  },
  'Activities: sections you can open straight from the menu'() {
    const { state } = life('US', 1990, 25, 1);
    const hobbies = VIEWS.activities(state, { actView: 'hobbies' });
    assert.match(hobbies, /Hobbies &(amp;)? Sport/);
    assert.doesNotMatch(hobbies, /leisure\.go/, 'only the chosen section');
    assert.match(hobbies, /<optgroup/, 'take-up list grouped, not a wall of buttons');
    const rows = GROUPS.activities.items.filter((i) => i.tab === 'activities');
    assert.ok(rows.length >= 4 && rows.every((i) => i.set?.startsWith('actView=')));
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
