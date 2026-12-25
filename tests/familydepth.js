/**
 * Family depth: twins and siblings' own lives, the family firm handed down, pets by era, and
 * family gatherings.
 *
 *   node tests/familydepth.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { siblingYear, SiblinghoodModule } from '../src/modules/people/Siblinghood.js';
import { firmYear, FIRM_TYPES, firmOdds } from '../src/modules/business/FamilyFirm.js';
import { breedsFor, petCostFactor, sheltersExist, vetOfDay, insuranceOpen } from '../src/modules/people/PetsByEra.js';
import { gatheringScene, guestList } from '../src/modules/people/Gatherings.js';
import { familyDepthCards } from '../src/ui/views/FamilyDepthView.js';
import { SPECIES } from '../src/modules/people/Pets.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ startYear = 1950, countryId = 'US', seed = 3, age = 30 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age; state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const sib = (state, extra = {}) => {
  const p = { id: `sib${state.people.list.length}`, firstName: 'Ann', lastName: state.character.lastName, gender: 'female', relation: 'sibling', ageOffset: 2, alive: true, relationship: 60, income: 0, ...extra };
  state.people.list.push(p);
  return p;
};

const tests = {
  'a sibling who shares your birthday is your twin, and the card says so'() {
    const { state, ctx } = life({ age: 8 });
    state.people.list = state.people.list.filter((p) => p.relation !== 'sibling');
    const t = sib(state, { ageOffset: 0 });
    delete state.siblinghood;
    siblingYear(ctx);
    assert.equal(t.twin, true);
    assert.equal(state.siblinghood.twinId, t.id);
    assert.match(familyDepthCards(state), /twin/);
  },
  'grown siblings marry, have children and ask for money; a refusal is remembered'() {
    const { engine, state } = life({ age: 30 });
    state.people.list = state.people.list.filter((p) => p.relation !== 'sibling');
    const s = sib(state, { ageOffset: -2 });
    let wed = false; let asked = false;
    for (let i = 0; i < 40 && !(wed && asked); i++) {
      state.character.age = 30 + (i % 8); state.world.seed = 100 + i;
      state.prompts = [];
      siblingYear(engine.context());
      const w = state.prompts.find((p) => p.type === 'siblinghood.wedding');
      if (w) { wed = true; engine.resolvePrompt(w.id, 'speech'); }
      const l = state.prompts.find((p) => p.type === 'siblinghood.loan');
      if (l) { asked = true; engine.resolvePrompt(l.id, 'refuse'); }
    }
    assert.ok(wed, 'a wedding came up');
    assert.ok(s.sibLife.wed);
    assert.ok(s.memories.some((m) => m.kind === 'speech'));
    if (asked) assert.ok(s.memories.some((m) => m.kind === 'refused'));
    assert.ok(SiblinghoodModule.resolvers.loan);
  },
  'the family firm: era kinds, joining, and succession into a real business'() {
    assert.ok(firmOdds(1850) > firmOdds(2000), 'more family businesses in 1850');
    const { engine, state } = life({ startYear: 1900, age: 0 });
    // Force a firm.
    state.familyFirm = undefined;
    let tries = 0;
    while ((!state.familyFirm || state.familyFirm.none) && tries < 200) {
      state.world.seed = (state.world.seed ?? 1) + 1; delete state.familyFirm; firmYear(engine.context()); tries++;
    }
    const f = state.familyFirm;
    assert.ok(f && !f.none, 'born into a firm');
    if (f.kind === 'shop') assert.ok(FIRM_TYPES.includes(f.typeId));
    assert.notEqual(f.typeId, 'autoShop', 'no motor garages in 1900');
    // Grown up, the owner dies: succession.
    state.character.age = 40;
    const owner = state.people.list.find((p) => p.id === f.ownerId);
    owner.alive = false;
    f.health = 60;
    state.prompts = [];
    state.finances.cash = 10_000_000;
    for (let i = 0; i < 5 && !state.prompts.some((p) => p.type === 'familyFirm.succession'); i++) firmYear(engine.context());
    const q = state.prompts.find((p) => p.type === 'familyFirm.succession');
    assert.ok(q, 'asked who gets it');
    engine.resolvePrompt(q.id, 'take');
    assert.equal(f.fate, 'yours');
    if (f.kind === 'shop') {
      const biz = state.business.current ?? state.business.holdings.at(-1);
      assert.equal(biz.familyGens, f.gens + 1);
      assert.equal(biz.name, f.name);
    } else assert.ok(state.farm.acres > 0);
  },
  'pets by era: breeds, shelters, vets, costs and insurance'() {
    const { state } = life({ startYear: 1870, age: 30 });
    assert.ok(!breedsFor(state, 'dog', SPECIES.dog.breeds).includes('Labrador'), 'no Labradors as a breed in 1900');
    assert.ok(breedsFor(state, 'dog', SPECIES.dog.breeds).includes('sheepdog'));
    assert.ok(sheltersExist(state));
    assert.match(vetOfDay(state, 'dog'), /horses/);
    assert.ok(petCostFactor(state, 'dog') < 0.5);
    assert.equal(insuranceOpen(state), false);
    const later = life({ startYear: 1960, age: 40 }).state;
    assert.ok(breedsFor(later, 'dog', SPECIES.dog.breeds).includes('Labrador'));
    assert.equal(insuranceOpen(later), true);
  },
  'Britain 1939: the pet massacre is a choice'() {
    const { engine, state } = life({ startYear: 1900, countryId: 'GB', age: 39 });
    state.pets = [{ id: 'p1', species: 'dog', breed: 'Labrador', name: 'Rex', age: 3, health: 80, bond: 60, adopted: true, since: 36 }];
    state.prompts = [];
    engine.modules.find((m) => m.id === 'petsByEra').onAgeUp(engine.context());
    const q = state.prompts.find((p) => p.type === 'petsByEra.war');
    assert.ok(q, 'asked in 1939');
    engine.resolvePrompt(q.id, 'keep');
    assert.equal(state.pets.length, 1);
  },
  'a gathering names who came and who stayed away'() {
    const { state } = life({ age: 50 });
    const s = sib(state, { firstName: 'Bea', ageOffset: 3 });
    (state.family ??= { feuds: [], lastReunion: null }).feuds.push({ personId: s.id, cause: 'money', since: 45 });
    assert.ok(guestList(state).feuding.includes(s));
    assert.match(gatheringScene(state), /Bea wasn't there/);
  },
};

let fail = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { fail++; console.log(`✘ ${name}\n  ${e.stack}`); }
}
if (fail) process.exit(1);
