/**
 * No going home in a war (military/Separation.js stopLoss): a contract that runs out is extended,
 * conscripts serve on, retirement and early separation are refused; at peace they go as before.
 *
 *   node tests/stoploss.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { enlist } from '../src/modules/military/MilitaryEngine.js';
import { openContractReview } from '../src/modules/military/ActiveDuty.js';
import { stopLoss, holdName } from '../src/modules/military/Separation.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function soldier(year = 2004, war = true) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear: year - 26, gender: 'male' });
  state.character.age = 26;
  state.prompts = [];
  const ctx = engine.context();
  enlist(ctx, { branch: 'army', track: 'enlisted', component: 'active', specialty: 'infantry', cleared: true });
  const svc = state.military.service;
  Object.assign(svc, { isNew: false, yearsOfService: 4, contractYearsLeft: 0 });
  state.prompts = [];
  if (war) state.world.wars.US = { country: 'US', phase: 'active', intensity: 1 };
  else delete state.world.wars.US;
  return { engine, state, ctx, svc };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');

const tests = {
  'a contract that runs out in a war is extended: stop-loss'() {
    const { state, ctx, svc } = soldier(2004);
    assert.ok(stopLoss(state, svc));
    assert.equal(holdName(state, svc), 'stop-loss');
    openContractReview(ctx, svc);
    assert.ok(!state.prompts.some((p) => p.type === 'military.contractEnd'), 'no way out offered');
    assert.equal(svc.contractYearsLeft, 1);
    assert.ok(state.military.service, 'still serving');
    assert.match(flat(state), /stop-loss/);
  },
  'in 1943 it is "for the duration"'() {
    const { state, svc } = soldier(1943);
    assert.equal(holdName(state, svc), 'held for the duration');
  },
  'retirement and early separation are refused in a war'() {
    const { engine, state, svc } = soldier(2004);
    svc.yearsOfService = 22;
    engine.dispatch('military.retire');
    assert.ok(state.military.service, 'not retired');
    engine.dispatch('military.leaveService');
    const q = state.prompts.find((p) => p.type === 'military.leaveService');
    assert.ok(q?.options.find((o) => o.id === 'separate')?.disabled, 'early separation closed');
  },
  'at peace, the contract review is offered as before'() {
    const { state, ctx, svc } = soldier(2004, false);
    openContractReview(ctx, svc);
    assert.ok(state.prompts.some((p) => p.type === 'military.contractEnd'));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
