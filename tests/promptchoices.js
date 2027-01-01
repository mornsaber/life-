/**
 * The prompts seen most: three real choices, one of them safe enough to settle quietly in a busy
 * year, and wording that fits the year and the country (people/Bonds.js, life/Neighbourhood.js,
 * life/LifeStages.js, civic/Neighbors.js, life/PromptFlavour.js).
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setEraState } from '../src/modules/world/Eras.js';
import { momentPool } from '../src/modules/people/Bonds.js';
import { MOMENTS } from '../src/modules/life/Neighbourhood.js';
import { SITUATIONS } from '../src/modules/civic/Neighbors.js';
import { LifeStagesModule, eligibleCards } from '../src/modules/life/LifeStages.js';
import { quietChoice, safeChoice } from '../src/core/Routine.js';
import { emergencyNumber, homePhone } from '../src/modules/life/PromptFlavour.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const at = (countryId, y, age) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - age });
  state.character.birthYear = y - age; state.character.age = age; state.prompts = []; setEraState(state);
  return { engine, state };
};
const friendOf = (state) => {
  const p = state.people.list.find((x) => x.alive && x.relation !== 'self') ?? state.people.list[0];
  p.relation = 'friend'; p.relationship = 30; p.birthYear = state.character.birthYear; p.age = state.character.age;
  return p;
};

const tests = {
  'every moment offers three choices, one quiet'() {
    for (const [cc, y] of [['GB', 1860], ['US', 2015], ['IN', 1950], ['RU', 1970], ['NG', 1990]]) {
      const { state } = at(cc, y, 30);
      const p = friendOf(state);
      for (const m of momentPool(state, p, 30)) {
        assert.ok(m.options.length >= 3, `${cc} ${y} ${m.id}: ${m.options.length} options`);
        const prompt = { type: 'bonds.moment', options: m.options };
        assert.ok(quietChoice(prompt) || safeChoice(prompt), `${cc} ${y} ${m.id}: a quiet answer`);
      }
    }
  },
  'moments are worded for the year'() {
    const old = at('GB', 1860, 30);
    const pool = momentPool(old.state, friendOf(old.state), 30);
    const trouble = pool.find((m) => m.id === 'trouble');
    assert.ok(!/text|voicemail|2 a\.m\./i.test(trouble.text + JSON.stringify(trouble.options)), 'no phones in 1860');
    const now = at('US', 2015, 30);
    const reconnect = momentPool(now.state, friendOf(now.state), 30).find((m) => m.id === 'reconnect');
    assert.match(reconnect.text, /messages you/);
    const soviet = at('RU', 1970, 30);
    assert.match(momentPool(soviet.state, friendOf(soviet.state), 30).find((m) => m.id === 'wedding').text, /registry office/);
  },
  'every new choice resolves'() {
    const { engine, state } = at('GB', 1990, 30);
    const p = friendOf(state);
    for (const [momentId, optionId] of [['birthday', 'help'], ['wedding', 'decline'], ['falling', 'quiet'], ['reconnect', 'write'], ['loan', 'part']]) {
      const before = state.log.length + (state.log.at(-1)?.entries?.length ?? 0);
      engine.resolvers.get('bonds.moment')(engine.context(), { personId: p.id, momentId }, optionId);
      const after = state.log.length + (state.log.at(-1)?.entries?.length ?? 0);
      assert.ok(after > before, `${momentId}.${optionId} logged something`);
    }
  },
  'the neighbourhood by era and country'() {
    const soviet = at('RU', 1970, 40).state;
    const centre = MOMENTS.find((m) => m.id === 'centre');
    assert.equal(centre.title(soviet), 'A House of Culture');
    assert.equal(centre.options(soviet).length, 3);
    const old = at('GB', 1880, 40).state;
    assert.equal(centre.title(old), 'A Reading Room');
    for (const m of MOMENTS) assert.ok(m.options(old).length >= 3, `${m.id} has three choices`);
    assert.ok(!/WhatsApp|juice bar/.test(MOMENTS.find((m) => m.id === 'shop').text(old)));
  },
  'help next door rings the local number'() {
    const gb = at('GB', 1980, 40).state;
    assert.equal(emergencyNumber(gb), '999');
    const s = SITUATIONS.find((x) => x.id === 'emergency');
    assert.match(s.options.find((o) => o.id === 'call').label(gb), /999/);
    assert.ok(s.options.length >= 3);
    const old = at('IN', 1960, 40).state;
    assert.equal(homePhone(old), false);
  },
  'the festival is named for the country'() {
    const { engine, state } = at('IN', 1990, 30);
    state.stages = { seen: {} };
    for (let i = 0; i < 60 && !state.prompts.some((p) => p.type === 'stages.card'); i++) {
      state.character.age = 30 + (i % 40);
      for (const c of eligibleCards(state)) if (c.id !== 'festival') state.stages.seen[c.id] = 1;
      LifeStagesModule.onAgeUp(engine.context());
    }
    const p = state.prompts.find((x) => x.type === 'stages.card');
    assert.ok(p, 'the festival card came');
    assert.match(p.text, /Diwali/);
    assert.equal(p.options.length, 3);
    engine.resolvePrompt(p.id, 'quiet');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} prompt-choice test(s) failed`); process.exit(1); }
