/**
 * Decisions per year: over the player's limit, low-stakes moments are answered quietly with a
 * safe choice and noted; anything that matters still asks.
 *
 *   node tests/decisions.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { MINOR, quietChoice, safeChoice, stakes, MAX_DECISIONS, DECISION_LEVELS } from '../src/core/Routine.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (seed, budget) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  engine.promptBudget = budget;
  engine.newLife({});
  return engine;
};
const answer = (engine) => {
  const s = engine.state;
  for (let i = 0; i < 30 && s.prompts.length; i++) { const p = s.prompts[0]; const o = p.options.filter((x) => !x.disabled); engine.resolvePrompt(p.id, (o.find((x) => x.tone !== 'danger') ?? o[0] ?? p.options[0]).id); }
};

const tests = {
  'over the limit, only important decisions are left, and the quiet ones are noted'() {
    let trimmed = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const engine = life(seed, 2);
      const s = engine.state;
      for (let y = 0; y < 70 && s.character.alive; y++) {
        answer(engine);
        engine.ageUp();
        if (s.prompts.length > 2) assert.ok(!s.prompts.some((p) => quietChoice(p)), `seed ${seed} age ${s.character.age}: a low-stakes decision left over the limit`);
        trimmed += (s.log.at(-1)?.entries ?? []).filter((e) => e.icon === '🫥').length;
      }
    }
    assert.ok(trimmed > 0, 'some busy years were trimmed');
  },
  'never more than five decisions a year; weighty ones wait a year instead of being decided for you'() {
    let waited = 0; let cameBack = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const engine = life(seed, MAX_DECISIONS);
      const s = engine.state;
      for (let y = 0; y < 70 && s.character.alive; y++) {
        answer(engine);
        const later = (s.promptsLater ?? []).map((p) => p.id);
        engine.ageUp();
        assert.ok(s.prompts.length <= MAX_DECISIONS, `seed ${seed} age ${s.character.age}: ${s.prompts.length} decisions`);
        cameBack += s.prompts.filter((p) => later.includes(p.id)).length;
        for (const p of s.promptsLater ?? []) { waited += 1; assert.ok(!safeChoice(p) || p.deferred > 1, `${p.type} had a safe answer but waited`); }
      }
    }
    void cameBack; void waited;
    assert.equal(DECISION_LEVELS.all.budget, MAX_DECISIONS, 'the highest setting is capped too');
  },
  'over the limit, weighty decisions wait a year and come back first'() {
    const engine = life(1, MAX_DECISIONS);
    const s = engine.state;
    answer(engine);
    const answered = [];
    engine.resolvers.set('legal.testCase', (ctx, data, id) => answered.push(id));
    const opts = [{ id: 'fight', label: '⚖️ Fight it' }, { id: 'settle', label: '🤝 Settle' }];
    for (let i = 0; i < 7; i++) s.prompts.push({ id: `t${i}`, type: 'legal.testCase', title: `Case ${i}`, options: opts });
    engine.trimPrompts();
    assert.equal(s.prompts.length, MAX_DECISIONS, 'five shown');
    assert.equal(s.promptsLater.length, 2, 'two wait');
    assert.equal(answered.length, 0, 'none decided for you');
    const waiting = s.promptsLater.map((p) => p.id);
    s.prompts = [];
    engine.trimPrompts();
    assert.deepEqual(s.prompts.map((p) => p.id), waiting, 'they come back the next year');
  },
  'stakes: service, the law and health outrank a neighbour'() {
    const opt = [{ id: 'skip', label: 'x' }, { id: 'go', label: 'y' }];
    assert.equal(stakes({ type: 'conscription.universal', options: opt }), 3);
    assert.equal(stakes({ type: 'legal.trial', options: opt }), 3);
    assert.equal(stakes({ type: 'civic.neighbor', options: opt }), 1);
    assert.equal(stakes({ type: 'homeGadgets.offer', options: opt }), 2);
    assert.equal(stakes({ type: 'homeGadgets.offer', options: [...opt, { id: 'steal', label: 'z', tone: 'danger' }] }), 3, 'a risky option makes it weighty');
    assert.equal(safeChoice({ type: 'conscription.universal', options: opt }), null, 'a call-up is never answered for you');
    assert.equal(safeChoice({ type: 'homeGadgets.offer', options: opt }), 'skip');
  },
  'every decision still asks when the limit is off'() {
    const engine = life(3, Infinity);
    const s = engine.state;
    for (let y = 0; y < 60 && s.character.alive; y++) { answer(engine); engine.ageUp(); assert.ok(!(s.log.at(-1)?.entries ?? []).some((e) => e.icon === '🫥')); }
  },
  'quiet answers are safe: never illegal, never the risky option'() {
    for (const type of MINOR) {
      const p = { type, options: [{ id: 'drive', label: 'x', tone: 'danger' }, { id: 'skip', label: 'y' }, { id: 'go', label: 'z' }, { id: 'kit', label: 'k' }] };
      const id = quietChoice(p);
      assert.ok(id && id !== 'drive', `${type}: ${id}`);
    }
    assert.equal(quietChoice({ type: 'career.interview', options: [{ id: 'skip', label: 'x' }] }), null, 'work decisions are never quiet');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n${failed} decision test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} decision tests passed`);
