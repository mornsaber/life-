/**
 * Openings and the street: the opt-in systems offered once, as a line and a lit-up menu row (two
 * big turns as a question with a quiet "no"), and the fire engine, the house next door and the
 * new road reaching ordinary lives, each in its own day and country.
 *
 *   node tests/openings.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { safeChoice } from '../src/core/Routine.js';
import { MODULES } from '../src/modules/registry.js';
import { openingsTick } from '../src/modules/life/Openings.js';
import { liveOpenings, openingFor } from '../src/modules/life/OpeningsState.js';
import { streetLinesNow, streetLifeTick } from '../src/modules/life/StreetLife.js';
import { nextSteps } from '../src/modules/life/Guide.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 1965, age = 30, seed = 11 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age; state.legal.record = []; state.prompts = [];
  Object.assign(state.stats, { fitness: 70, health: 85, smarts: 60 });
  return { engine, state, ctx: engine.context() };
}
const lines = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text));

const tests = {
  'openings come as lines and lit-up rows, once each, at most one a year and six a life'() {
    const { state, ctx } = life({ age: 20 });
    let years = 0;
    for (let a = 20; a <= 70; a++) {
      state.character.age = a;
      const before = Object.keys(state.openings?.made ?? {}).length;
      openingsTick(ctx);
      state.prompts = [];
      const made = Object.keys(state.openings?.made ?? {}).length;
      assert.ok(made - before <= 1, 'one a year at most');
      if (made > before) years++;
    }
    assert.ok(years >= 2, `some openings were made (${years})`);
    assert.ok(Object.keys(state.openings.made).length <= 6);
  },
  'the fire company recruits at the fair; the row lights up and goes out once you join'() {
    for (let seed = 1; seed < 40; seed++) {
      const { state, ctx } = life({ age: 24, seed });
      for (let a = 24; a < 50 && !state.openings?.made?.fireCompany; a++) { state.character.age = a; openingsTick(ctx); state.prompts = []; }
      if (!state.openings?.made?.fireCompany) continue;
      assert.ok(lines(state).some((t) => /fair.*fire company|fire company.*fair|county fair/.test(t)), 'the line in the story');
      assert.equal(openingFor(state, 'emergency')?.id, 'fireCompany', 'the Emergency Services row is lit');
      assert.ok(nextSteps(state, 8).some((x) => x.tab === 'emergency'), 'and it is among the ideas');
      state.emergency.fire = { rankIndex: 0 };
      assert.equal(openingFor(state, 'emergency'), null, 'closed once you join');
      return;
    }
    assert.fail('never offered in 40 lives');
  },
  'the lay bench is a rare question with a quiet no, and "apply" goes to the advisory committee'() {
    for (let seed = 1; seed < 60; seed++) {
      const { engine, state, ctx } = life({ countryId: 'GB', year: 1990, age: 40, seed });
      for (let a = 40; a < 60 && !state.prompts.some((p) => p.type === 'openings.bench'); a++) { state.character.age = a; state.prompts = state.prompts.filter((p) => p.type === 'openings.bench'); openingsTick(ctx); }
      const q = state.prompts.find((p) => p.type === 'openings.bench');
      if (!q) continue;
      assert.ok(q.options.length >= 3);
      assert.equal(safeChoice(q), 'decline', 'a busy year says no quietly');
      state.prompts = [q];
      engine.resolvePrompt(q.id, 'apply');
      assert.ok(state.judiciary.lay || lines(state).some((t) => /advisory committee/.test(t)), 'applied');
      setCurrentCountry('US');
      return;
    }
    setCurrentCountry('US');
    assert.fail('never asked in 60 lives');
  },
  'a pastime on retiring is a line and the Hobbies row lit, not a question; taking one up puts it out'() {
    for (let seed = 1; seed < 60; seed++) {
      const { state, ctx } = life({ year: 1990, age: 65, seed });
      state.retirement.retired = true; state.career.job = null; state.hobbies = {};
      for (let a = 65; a < 75 && !state.openings?.made?.pastime; a++) { state.character.age = a; state.prompts = []; openingsTick(ctx); }
      if (!state.openings?.made?.pastime) continue;
      assert.ok(!state.prompts.some((p) => /^openings\./.test(p.type) && p.type !== 'openings.bench'), 'no question');
      assert.equal(openingFor(state, 'activities', 'actView=hobbies')?.id, 'pastime');
      state.hobbies.chess = { skill: 5 };
      assert.equal(openingFor(state, 'activities', 'actView=hobbies'), null);
      return;
    }
    assert.fail('never offered in 60 lives');
  },
  'the bench question waits for a quiet year: in a busy one it is only a line'() {
    for (let seed = 1; seed < 60; seed++) {
      const { state, ctx } = life({ countryId: 'GB', year: 1990, age: 40, seed });
      const busy = { id: 'busy', type: 'bonds.moment', title: 'x', options: [{ id: 'skip', label: 'x' }] };
      for (let a = 40; a < 60 && !state.openings?.made?.bench; a++) { state.character.age = a; state.prompts = [busy]; openingsTick(ctx); }
      if (!state.openings?.made?.bench) continue;
      assert.ok(!state.prompts.some((p) => p.type === 'openings.bench'));
      assert.equal(openingFor(state, 'legal')?.id, 'bench');
      setCurrentCountry('US');
      return;
    }
    setCurrentCountry('US');
    assert.fail('never offered in 60 lives');
  },
  'the street in its day: prefabs in 1946 Britain, not America; Ash Wednesday in 1983 Australia'() {
    const gb = life({ countryId: 'GB', year: 1946, age: 20 }).state;
    const ids = (s) => streetLinesNow(s).map(([id]) => id);
    assert.ok(ids(gb).includes('prefabs'));
    assert.ok(!ids(gb).includes('us911') && !ids(gb).includes('rightToBuy'));
    const us = life({ countryId: 'US', year: 1946, age: 20 }).state;
    assert.ok(!ids(us).includes('prefabs') && !ids(us).includes('us911'));
    const au = life({ countryId: 'AU', year: 1983, age: 20 }).state;
    assert.ok(ids(au).includes('ashWednesday'));
    setCurrentCountry('US');
  },
  'street lines come at most once a life'() {
    const { state, ctx } = life({ countryId: 'GB', year: 1960, age: 10 });
    for (let a = 10; a < 80; a++) { state.character.age = a; streetLifeTick(ctx); }
    const seen = state.streetLife.seen;
    assert.ok(seen.length >= 3, `some lines (${seen.length})`);
    assert.equal(new Set(seen).size, seen.length, 'no repeats');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
