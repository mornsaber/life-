/**
 * Life beyond the shift (publicsafety/ServiceLife.js): the retired member's card, being called back
 * in a war, two in the same service and the chain-of-command rule, and the family line counted
 * across generations.
 *
 *   node tests/servicelife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire, leaveJob } from '../src/modules/career/CareerEngine.js';
import { retiredCard, nextServiceLine, ServiceLifeModule } from '../src/modules/publicsafety/ServiceLife.js';
import { walletCard } from '../src/ui/views/TitlesView.js';
import { setEraYear } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(year = 2010, cc = 'US') {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 50, gender: 'female' });
  state.character.age = 50;
  state.prompts = [];
  setEraYear(year);
  return { engine, state, ctx: engine.context() };
}
const joinPolice = (engine, state, lvl = 'officer') => hire(engine.context(), { professionId: 'police', levelId: lvl, employer: createEmployer(new Random(4), state, PROFESSIONS.police, state.character.regionId) });
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');

const tests = {
  'retiring after long service: the card of the day, in Your Papers'() {
    const { engine, state, ctx } = life(2010);
    joinPolice(engine, state);
    state.career.job.yearsAtEmployer = 25;
    leaveJob(ctx, 'Retired');
    ServiceLifeModule.onAgeUp(ctx);
    assert.ok(state.retiredService, 'retired');
    assert.match(state.retiredService.card, /LEOSA/);
    assert.match(flat(state), /25 years with/);
    assert.match(walletCard(state), /Retired law enforcement officer/);
    const at = (y) => ({ ...state, character: { ...state.character, birthYear: y - state.character.age } });
    assert.equal(retiredCard(at(1950), 'police'), null, 'no photo ID before the 1960s');
    assert.doesNotMatch(retiredCard(at(1990), 'police'), /LEOSA/, 'LEOSA is 2004');
  },
  'a short stint or a firing: no retired card'() {
    const { engine, state, ctx } = life(2010);
    joinPolice(engine, state);
    state.career.job.yearsAtEmployer = 4;
    leaveJob(ctx, 'Left');
    ServiceLifeModule.onAgeUp(ctx);
    assert.equal(state.retiredService, undefined);
  },
  'a war calls the retired back'() {
    const { state, ctx } = life(1942, 'GB');
    state.retiredService = { service: 'police', employer: 'Metropolitan Police', address: 'Constable Hale', since: 48, years: 25, card: null, recalled: 0, askedYear: null };
    state.world.wars ??= {};
    let asked = false;
    for (let i = 0; i < 12 && !asked; i++) {
      state.character.age = 50 + i;
      state.world.wars[state.character.countryId] = { country: state.character.countryId, phase: 'active', intensity: 2, homeFront: 1 };
      ServiceLifeModule.onAgeUp(ctx);
      asked = state.prompts.some((p) => p.type === 'serviceLife.recall');
      if (!asked) state.retiredService.askedYear = null;
    }
    assert.ok(asked, 'asked back during the war');
    const q = state.prompts.find((p) => p.type === 'serviceLife.recall');
    assert.match(q.text, /War Reserve/);
    ServiceLifeModule.resolvers.recall(ctx, {}, 'back');
    assert.equal(state.retiredService.recalled, 1);
  },
  'married to a colleague you supervise: no family in the same chain of command'() {
    const { engine, state, ctx } = life(2010);
    joinPolice(engine, state, 'sergeant');
    state.people.list.push({ id: 'sp1', firstName: 'Dan', lastName: 'X', relation: 'spouse', gender: 'male', alive: true, ageOffset: 0, relationship: 80, career: { professionId: 'police', levelId: 'officer' } });
    ServiceLifeModule.onAgeUp(ctx);
    assert.match(flat(state), /Dan is in the police too/);
    let asked = false;
    for (let i = 0; i < 30 && !asked; i++) { state.character.age += 1; ServiceLifeModule.onAgeUp(ctx); asked = state.prompts.some((p) => p.type === 'serviceLife.chain'); }
    assert.ok(asked, 'the chain-of-command rule comes up');
    ServiceLifeModule.resolvers.chain(ctx, { id: 'sp1' }, 'keep');
    ServiceLifeModule.resolvers.chain(ctx, { id: 'sp1' }, 'me');
  },
  'the family line in the service is counted across lives'() {
    const { engine, state, ctx } = life(2010);
    joinPolice(engine, state);
    state.dynasty = { heirlooms: [], serviceLine: { service: 'police', generations: 2, names: ['Ada Penrose', 'Tom Penrose'] } };
    const line = nextServiceLine(state);
    assert.equal(line.generations, 3);
    leaveJob(ctx, 'Retired');
    state.serviceFamily = {};
    joinPolice(engine, state);
    assert.match(flat(state), /third generation of the .* family in the police/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setEraYear(null);
if (failed) process.exit(1);
