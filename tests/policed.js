/**
 * Being policed (legal/Policed.js): who gets stopped, by the law of the day; where complaints go.
 *
 *   node tests/policed.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { stopOdds, complaintsBody, PolicedModule } from '../src/modules/legal/Policed.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function person(cc, year, { tone = 2, gender = 'male', age = 19 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender, skinTone: tone });
  state.character.age = age;
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}

const tests = {
  'young Black men are stopped far more; women and the old far less'() {
    const black = person('US', 2008, { tone: 5 }).state;
    const white = person('US', 2008, { tone: 1 }).state;
    const woman = person('US', 2008, { tone: 1, gender: 'female' }).state;
    assert.ok(stopOdds(black) >= 3 * stopOdds(white));
    assert.ok(stopOdds(woman) < stopOdds(white));
    assert.equal(stopOdds(person('US', 2008, { tone: 5, age: 60 }).state), 0);
  },
  'by the law of the day: no street stops in America before Terry (1968); Britain\'s "sus" until 1981, a gap, then PACE'() {
    assert.equal(stopOdds(person('US', 1950, { tone: 5 }).state), 0);
    assert.ok(stopOdds(person('GB', 1975, { tone: 5 }).state) > 0);
    assert.equal(stopOdds(person('GB', 1982, { tone: 5 }).state), 0);
    assert.ok(stopOdds(person('GB', 1990, { tone: 5 }).state) > 0);
  },
  'complaints go to the body of the day'() {
    assert.equal(complaintsBody(person('GB', 1970).state), null);
    assert.match(complaintsBody(person('GB', 1980).state), /Police Complaints Board/);
    assert.match(complaintsBody(person('GB', 2010).state), /Independent Police Complaints Commission/);
    assert.match(complaintsBody(person('US', 2000).state), /Civilian Complaint Review Board/);
  },
  'a stop comes up, and each answer resolves'() {
    const { state, ctx } = person('US', 2008, { tone: 5 });
    let asked = false;
    for (let i = 0; i < 40 && !asked; i++) { state.character.age = 16 + (i % 9); state.world.seed = i; PolicedModule.onAgeUp(ctx); asked = state.prompts.some((p) => p.type === 'policed.stop'); }
    assert.ok(asked, 'stopped at least once');
    for (const id of ['comply', 'number', 'complain', 'argue']) PolicedModule.resolvers.stop(ctx, {}, id);
    assert.ok(state.policed.complaints >= 1);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
