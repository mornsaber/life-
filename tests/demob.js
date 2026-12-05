/**
 * After the war (military/Demobilization.js) and the pacing of repeated scenes (life/Pacing.js).
 *
 *   node tests/demob.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { enlist } from '../src/modules/military/MilitaryEngine.js';
import { takeDischarge, demobTurn, demobPoints, amnesties } from '../src/modules/military/Demobilization.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function soldier(cc = 'US', year = 1945, years = 2) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 22, gender: 'male' });
  state.character.age = 22;
  state.prompts = [];
  const ctx = engine.context();
  if (cc === 'US') enlist(ctx, { branch: 'army', track: 'enlisted', component: 'active', specialty: 'infantry', cleared: true });
  const svc = state.military.service;
  if (svc) Object.assign(svc, { isNew: false, yearsOfService: years, deployments: 0 });
  state.prompts = [];
  return { engine, state, ctx, svc };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');

const tests = {
  'America, 1945: 85 points go home at once; the rest wait their turn'() {
    const low = soldier('US', 1945, 1);
    assert.ok(demobPoints(low.state, low.svc) < 85);
    assert.ok(takeDischarge(low.ctx, low.svc));
    assert.ok(low.state.military.service?.demob, 'waiting');
    assert.match(flat(low.state), /Adjusted Service Rating/);
    low.state.character.age += 1;
    assert.ok(demobTurn(low.ctx, low.state.military.service));
    assert.ok(!low.state.military.service, 'home');
    const high = soldier('US', 1945, 4);
    high.svc.deployments = 4;
    assert.ok(demobPoints(high.state, high.svc) >= 85);
    takeDischarge(high.ctx, high.svc);
    assert.ok(!high.state.military.service, 'home on points');
  },
  'other wars: no points scheme'() {
    const { ctx, svc } = soldier('US', 1972, 2);
    assert.equal(takeDischarge(ctx, svc), false);
  },
  'Carter pardons the draft evaders in 1977, not the deserters; Ford offers clemency in 1974'() {
    const { state, ctx } = soldier('US', 1977, 2);
    state.legal.investigations.push({ offenseId: 'draftEvasion', yearsLeft: 5 }, { offenseId: 'desertion', yearsLeft: 5 });
    amnesties(ctx);
    assert.ok(!state.legal.investigations.some((i) => i.offenseId === 'draftEvasion'));
    assert.ok(state.legal.investigations.some((i) => i.offenseId === 'desertion'), 'deserters not included');
    const f = soldier('US', 1974, 2);
    f.state.legal.investigations.push({ offenseId: 'desertion', yearsLeft: 5 });
    amnesties(f.ctx);
    assert.ok(f.state.prompts.some((p) => p.type === 'demobilization.clemency'));
  },
  'pacing: a repeated scene waits its turn, and stops at its cap'() {
    const { state, ctx } = soldier('GB', 1970, 0);
    const ask = () => { state.prompts = []; ctx.prompt({ type: 'world.refugees', title: 'Refugees Arrive', text: 'x', options: [{ id: 'ok', label: 'ok' }] }); return state.prompts.length; };
    assert.equal(ask(), 1);
    state.character.age += 2;
    assert.equal(ask(), 0, 'too soon');
    state.character.age += 10;
    assert.equal(ask(), 1);
    state.character.age += 20;
    assert.equal(ask(), 0, 'two in a life');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
