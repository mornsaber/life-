/**
 * Choices for the quiet years (life/LifeStages.js): cards by age, era and country, each once a life.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { eligibleCards, LifeStagesModule } from '../src/modules/life/LifeStages.js';
import { setEraState } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const at = (countryId, y, age) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(2), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - age });
  state.character.birthYear = y - age; state.character.age = age; state.prompts = []; setEraState(state);
  return { engine, state };
};
const ids = (s) => eligibleCards(s).map((c) => c.id);

const tests = {
  'cards by age, era and country'() {
    assert.ok(ids(at('GB', 1940, 3).state).includes('measles'));
    assert.ok(!ids(at('GB', 1990, 3).state).includes('measles'), 'no measles card after the vaccine in Britain');
    assert.ok(ids(at('KE', 2015, 30).state).includes('keMpesa'));
    assert.ok(!ids(at('KE', 2000, 30).state).includes('keMpesa'), 'no M-Pesa before 2007');
    assert.ok(ids(at('NG', 1990, 40).state).includes('ngLight'));
    assert.ok(ids(at('US', 2015, 80).state).includes('scam'));
    assert.ok(!ids(at('US', 2015, 30).state).includes('ngLight'));
  },
  'a choice can come back years later'() {
    const { engine, state } = at('GB', 1960, 10);
    state.stages = { seen: {}, later: [{ due: 11, text: 'The neighbour finally worked out whose ball broke the window.', fx: { happiness: -3 } }] };
    state.character.age = 11;
    LifeStagesModule.onAgeUp(engine.context());
    assert.equal(state.stages.later.length, 0);
    assert.ok(state.log.some((e) => /whose ball/.test(e.text ?? e.message ?? JSON.stringify(e))));
  },
  'a card is offered once and resolves'() {
    const { engine, state } = at('MX', 1990, 30);
    for (let i = 0; i < 40 && !state.prompts.some((p) => p.type === 'stages.card'); i++) { state.character.age += 1; LifeStagesModule.onAgeUp(engine.context()); }
    const p = state.prompts.find((x) => x.type === 'stages.card');
    assert.ok(p, 'a card came');
    engine.resolvePrompt(p.id, p.options[0].id);
    assert.ok(state.stages.seen[p.data.id] != null);
    assert.ok(!eligibleCards(state).some((c) => c.id === p.data.id), 'not offered again');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} life-stage test(s) failed`); process.exit(1); }
