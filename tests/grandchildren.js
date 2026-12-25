/**
 * Grandchildren: a day out with one raises the bond; you can carry on the story as a grown
 * grandchild (their parent alive, you their late grandparent, your other children their aunts
 * and uncles); and whoever you continue as starts with a job of their own day if they're grown.
 *
 *   node tests/grandchildren.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { professionsFor } from '../src/modules/career/JobTrees.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function family({ startYear = 1950, countryId = 'US', seed = 3 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = 75; state.legal.record = []; state.prompts = [];
  const ln = state.character.lastName;
  state.people.list.push(
    { id: 'kid', firstName: 'Ruth', lastName: ln, gender: 'female', relation: 'child', ageOffset: -25, alive: true, relationship: 80, income: 0, kids: [{ firstName: 'Leo', gender: 'male', bornAge: 50, bond: 70 }, { firstName: 'Ada', gender: 'female', bornAge: 63 }] },
    { id: 'kid2', firstName: 'Tom', lastName: ln, gender: 'male', relation: 'child', ageOffset: -28, alive: true, relationship: 60, income: 0 },
  );
  return { engine, state };
}

const tests = {
  'pass the story on: this life ends the usual way and a grown child carries on'() {
    const { engine, state } = family();
    state.character.age = 52; // Ruth 27, Tom 24; Leo 2, Ada not yet born
    state.finances.cash = 80000;
    engine.dispatch('people.passOn');
    const q = state.prompts.find((p) => p.type === 'people.passOn');
    assert.ok(q, 'asked to confirm');
    assert.match(q.text, /one of your heirs/);
    engine.resolvePrompt(q.id, 'no');
    assert.ok(state.character.alive, 'not yet');
    engine.dispatch('people.passOn');
    engine.resolvePrompt(state.prompts.find((p) => p.type === 'people.passOn').id, 'yes');
    assert.equal(state.character.alive, false);
    assert.match(state.character.causeOfDeath, /Passed the story on at 52; lived \d+ more years?, offstage/);
    assert.ok(state.character.offstage.diedAge > 52, 'the life ran on offstage');
    assert.ok(state.legacy, 'the estate was settled');
    const heir = engine.continueAsChild('kid');
    assert.equal(heir?.character.firstName, 'Ruth');
    assert.ok(heir.character.alive);
    // The parent lives on in Ruth's life, to the year on the gravestone.
    const parent = heir.people.list.find((p) => ['mother', 'father'].includes(p.relation) && p.fatedAge);
    assert.ok(parent?.alive, 'the parent who passed it on is still alive');
    assert.equal(parent.fatedAge, state.character.offstage.diedAge);
  },
  'no one to pass it to: a young child, or none'() {
    const { engine, state } = family();
    state.character.age = 35; // Ruth 10, Tom 7
    engine.dispatch('people.passOn');
    assert.ok(!state.prompts.some((p) => p.type === 'people.passOn'));
    assert.ok(state.character.alive);
  },
  'a day with a grandchild brings you closer, once a year'() {
    const { engine, state } = family();
    engine.dispatch('lateLife.visitGrandchild', 'kid:0');
    const kid = state.people.list.find((p) => p.id === 'kid').kids[0];
    assert.equal(kid.bond, 78);
    engine.dispatch('lateLife.visitGrandchild', 'kid:0');
    assert.equal(kid.bond, 78, 'not twice in a year');
  },
  'you can carry on as a grown grandchild, with the family set right'() {
    const { engine } = family();
    engine.context().die('Old age');
    const heir = engine.continueAsChild('gk:kid:0');
    assert.ok(heir, 'the grandchild takes over');
    assert.equal(heir.character.firstName, 'Leo');
    assert.equal(heir.character.age, 25);
    const rel = (r) => heir.people.list.filter((p) => p.relation === r);
    assert.ok(rel('grandparent').some((p) => !p.alive), 'you, their late grandparent');
    assert.ok(rel('mother').some((p) => p.firstName === 'Ruth' && p.alive), 'their mother lives on');
    assert.ok(rel('uncle').some((p) => p.firstName === 'Tom'), 'your other child is their uncle');
    assert.ok(rel('sibling').some((p) => p.firstName === 'Ada'), 'their sister');
    assert.ok(heir.career.job, 'a grown grandchild has work');
    assert.equal(engine.continueAsChild('gk:kid:1'), null, 'a 12-year-old can\u2019t take over (and the life has moved on)');
  },
  'an heir with no job of their own finds work of their own day'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(1), modules: MODULES });
    const state = engine.newLife({ countryId: 'US', startYear: 1830 });
    state.character.age = 70; state.legal.record = []; state.prompts = [];
    state.people.list.push({ id: 'kid', firstName: 'Ed', lastName: state.character.lastName, gender: 'male', relation: 'child', ageOffset: -40, alive: true, relationship: 70, income: 0 });
    engine.context().die('Old age');
    const heir = engine.continueAsChild('kid');
    assert.ok(heir.career.job, 'not left unemployed');
    assert.ok(professionsFor(heir).some((p) => p.id === heir.career.job.professionId), `${heir.career.job.professionId} exists in 1900`);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
