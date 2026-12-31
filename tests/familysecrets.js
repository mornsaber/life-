/**
 * Family secrets (people/FamilySecrets.js): legitimation by later marriage, the DNA test and what
 * it brings out, the sister who was your mother, the teenage mother's baby raised as a sibling,
 * paternity fraud, a father's second family at his funeral, donor anonymity by country.
 *
 *   node tests/familysecrets.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { personDies } from '../src/modules/people/PeopleEngine.js';
import { dnaHere, donorOpen, legitimationAllowed, rollBirthSecret, reveal, setUpSisterMother, secretsOf, takeDnaTest } from '../src/modules/people/FamilySecrets.js';
import { familySecretsCard } from '../src/ui/views/FamilySecretsView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', born = 1950, age = 30, gender = 'female', seed = 9 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: born, gender });
  state.character.gender = gender;
  state.character.age = age;
  state.prompts = [];
  state.finances.cash = 100000;
  state.people.list = state.people.list.filter((p) => !['spouse', 'partner', 'fiance', 'child'].includes(p.relation));
  return { engine, state, ctx: engine.context() };
}
const add = (state, p) => { state.people.list.push({ lastName: 'Test', alive: true, relationship: 60, income: 0, ageOffset: 0, ...p }); return state.people.list.at(-1); };

const tests = {
  'legitimation by later marriage: England 1927, an adulterine child 1960; Ireland 1931; Scotland always'() {
    try {
      assert.equal(legitimationAllowed(life({ countryId: 'GB', born: 1890, age: 30 }).state), false, 'England 1920');
      assert.equal(legitimationAllowed(life({ countryId: 'GB', born: 1900, age: 30 }).state), true, 'England 1930');
      const e50 = life({ countryId: 'GB', born: 1920, age: 30 }).state;
      assert.equal(legitimationAllowed(e50, { adulterine: true }), false);
      assert.equal(legitimationAllowed(life({ countryId: 'GB', born: 1935, age: 30 }).state, { adulterine: true }), true);
      assert.equal(legitimationAllowed(life({ countryId: 'IE', born: 1900, age: 25 }).state), false, 'Ireland 1925');
      assert.equal(legitimationAllowed(life({ countryId: 'IE', born: 1910, age: 25 }).state), true, 'Ireland 1935');
      assert.equal(legitimationAllowed(life({ countryId: 'FR', born: 1850, age: 30 }).state), true, 'the Code civil');
    } finally { setCurrentCountry('US'); }
  },
  'marrying the other parent legitimates a child born outside marriage (via InheritanceLaw\'s flag)'() {
    try {
      const { engine, state, ctx } = life({ countryId: 'GB', born: 1920, age: 30 });
      const p = add(state, { id: 'pa', firstName: 'Alf', gender: 'male', relation: 'partner' });
      const k = add(state, { id: 'kid', firstName: 'Joan', gender: 'female', relation: 'child', ageOffset: -2, otherParentId: 'pa', bornOutside: 'natural' });
      p.relation = 'spouse';
      ctx.emit('people:married', { personId: 'pa' });
      assert.equal(k.bornOutside, undefined);
      assert.equal(k.legitimated, 1950);
      assert.ok(engine);
    } finally { setCurrentCountry('US'); }
  },
  'DNA tests: the US from 2012, Britain from 2015; donor anonymity ended in Britain in 2005, never nationally in the US'() {
    assert.equal(dnaHere(life({ born: 1960, age: 50 }).state), false);
    assert.equal(dnaHere(life({ born: 1960, age: 53 }).state), true);
    try {
      assert.equal(dnaHere(life({ countryId: 'GB', born: 1960, age: 53 }).state), false);
      assert.equal(dnaHere(life({ countryId: 'GB', born: 1960, age: 56 }).state), true);
    } finally { setCurrentCountry('US'); }
    assert.equal(donorOpen('GB', 2004), false);
    assert.equal(donorOpen('GB', 2006), true);
    assert.equal(donorOpen('SE', 1990), true);
    assert.equal(donorOpen('US', 2020), false);
  },
  'a DNA test brings out a misattributed father and an adoption nobody told you about'() {
    const { engine, state, ctx } = life({ born: 1960, age: 55 });
    secretsOf(state).list.push({ kind: 'misattributed', found: false }, { kind: 'collaborator', found: false });
    state.adoptee = { kind: 'closed', placedAge: 0, told: false };
    engine.dispatch('familySecrets.dnaTest');
    const f = state.familySecrets;
    assert.equal(f.tested, 2015);
    assert.ok(f.list.find((s) => s.kind === 'misattributed').found);
    assert.ok(!f.list.find((s) => s.kind === 'collaborator').found, 'genes do not show a collaborator');
    assert.equal(state.adoptee.told, true);
    const q = state.prompts.find((p) => p.type === 'familySecrets.father');
    assert.ok(q);
    engine.resolvePrompt(q.id, 'let');
    assert.match(familySecretsCard(state), /not your biological father/);
    assert.ok(ctx);
  },
  'the sister who was your mother: an older sister, and parents a generation older'() {
    try {
      let found = null;
      const base = life({ countryId: 'IE', born: 1940, age: 0 }).state;
      for (let seed = 1; seed < 4000 && !found; seed++) {
        const s = rollBirthSecret(base, new Random(seed));
        if (s?.kind === 'sisterMother') found = seed;
      }
      assert.ok(found, 'rolled somewhere');
      const { state, ctx } = life({ countryId: 'IE', born: 1940, age: 0, seed: 2 });
      const got = { kind: 'sisterMother', found: false };
      setUpSisterMother(ctx, got, new Random(4));
      const sis = state.people.list.find((p) => p.id === got.sisterId);
      assert.ok(sis.ageOffset >= 15 && sis.secretMother);
      for (const p of state.people.list.filter((x) => x.relation === 'mother' || x.relation === 'father')) assert.ok(p.ageOffset >= sis.ageOffset + 18 || p.ageOffset === 58);
      secretsOf(state).list.push(got);
      state.character.age = 20;
      reveal(ctx, got, 'certificate');
      assert.ok(state.prompts.some((p) => p.type === 'familySecrets.sister'));
    } finally { setCurrentCountry('US'); }
  },
  'a teenage mother in 1930s America: her mother raises the baby as her own, and the child may find out'() {
    const { engine, state } = life({ born: 1916, age: 17 });
    const mom = state.people.list.find((p) => p.relation === 'mother');
    mom.alive = true; mom.ageOffset = 22;
    state.people.expecting = { since: 17 };
    engine.ageUp();
    const q = state.prompts.find((p) => p.type === 'familySecrets.hide');
    assert.ok(q, 'the family offers to hide it');
    engine.resolvePrompt(q.id, 'family');
    const s = state.familySecrets.list.find((x) => x.kind === 'raisedAsSibling');
    assert.ok(s);
    const kid = state.people.list.find((p) => p.id === s.childId);
    assert.ok(kid.raisedAsSibling);
    reveal(engine.context(), s, 'certificate');
    assert.ok(s.found);
  },
  'paternity fraud: the child is still yours in law; confronting the spouse marks the fault'() {
    const { engine, state, ctx } = life({ born: 1970, age: 50, gender: 'male' });
    const sp = add(state, { id: 'sp', firstName: 'Ann', gender: 'female', relation: 'spouse', since: 25 });
    add(state, { id: 'k1', firstName: 'Tom', gender: 'male', relation: 'child', ageOffset: -22, otherParentId: 'sp' });
    const s = { kind: 'notYours', childId: 'k1', found: false };
    secretsOf(state).list.push(s);
    reveal(ctx, s, 'child');
    const q = state.prompts.find((p) => p.type === 'familySecrets.notYours');
    assert.ok(q);
    const before = sp.relationship;
    engine.resolvePrompt(q.id, 'confront');
    assert.ok(sp.relationship < before);
    assert.equal(state.people.fault?.who, 'them');
    assert.ok(state.people.list.find((p) => p.id === 'k1'), 'still in the family');
  },
  'a father\'s second family comes out at his funeral'() {
    const { state, ctx } = life({ born: 1950, age: 45 });
    const s = { kind: 'secondFamily', found: false, bigamous: true };
    secretsOf(state).list.push(s);
    const dad = state.people.list.find((p) => p.relation === 'father');
    dad.alive = true;
    let hit = false;
    for (let i = 0; i < 6 && !hit; i++) { s.found = false; dad.alive = true; state.character.age = 45 + i; personDies(ctx, dad, 'heart attack'); hit = s.found; }
    assert.ok(hit);
    assert.match(JSON.stringify(state.log), /bigamous/);
  },
  'a few years of a 1990s life run cleanly, with a DNA kit as a gift possible later'() {
    const { engine, state } = life({ born: 1995, age: 0 });
    delete state.familySecrets;
    for (let i = 0; i < 4; i++) { engine.ageUp(); state.prompts = []; }
    assert.ok(state.familySecrets.rolled);
    const ctx = engine.context();
    state.character.age = 20;
    takeDnaTest(ctx, { gift: true });
    assert.ok(state.familySecrets.tested);
  },
};

let failed = 0;
try {
  for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
  }
} finally { setCurrentCountry('US'); }
if (failed) process.exit(1);
