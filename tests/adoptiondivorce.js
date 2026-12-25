/**
 * Adoption and divorce by era and country: the baby-scoop years, same-sex adoption law, the
 * doors of international adoption, the search for a birth mother, and the ways out of a marriage
 * where divorce was barred, hard, or religious (people/Adoptees.js, people/DivorceWays.js).
 *
 *   node tests/adoptiondivorce.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { intlSourcesOpen } from '../src/modules/people/AdoptionHistory.js';
import { searchOdds } from '../src/modules/people/Adoptees.js';
import { waysOut } from '../src/modules/people/DivorceWays.js';
import { divorceBarred } from '../src/modules/legal/LawOfTheDay.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', born = 1940, age = 30, gender = 'female', seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: born, gender });
  state.character.gender = gender;
  state.character.age = age; state.legal.record = []; state.prompts = [];
  state.finances.cash = 500000;
  return { engine, state };
}
const marry = (state, gender = 'male') => {
  state.people.list = state.people.list.filter((p) => !['spouse', 'partner', 'fiance'].includes(p.relation));
  state.people.list.push({ id: 'sp', firstName: 'Sam', lastName: 'Vale', gender, relation: 'spouse', ageOffset: 0, alive: true, relationship: 30, income: 0, since: state.character.age - 5 });
  return state.people.list.at(-1);
};

const tests = {
  'an unmarried mother in 1960 America is pressed to sign; in 1990 she is not'() {
    const { engine, state } = life({ born: 1940, age: 20 });
    state.people.expecting = { since: 20 };
    engine.ageUp();
    const q = state.prompts.find((p) => p.type === 'adoptees.scoop');
    assert.ok(q, 'the papers are put in front of her');
    const before = state.people.list.filter((p) => p.relation === 'child').length;
    engine.resolvePrompt(q.id, 'sign');
    assert.equal(state.people.list.filter((p) => p.relation === 'child').length, before - 1, 'the baby is gone');
    assert.equal(state.adoptions.relinquished.length, 1);
    const later = life({ born: 1970, age: 20 });
    later.state.people.expecting = { since: 20 };
    later.engine.ageUp();
    assert.ok(!later.state.prompts.some((p) => p.type === 'adoptees.scoop'));
  },
  'two men may adopt together in Britain from 2005, not before'() {
    const { engine, state } = life({ countryId: 'GB', born: 1960, age: 40, gender: 'male' });
    marry(state, 'male');
    engine.dispatch('fertility.adopt', 'infant');
    assert.ok(!state.people.expecting, 'not in 2000');
    const later = life({ countryId: 'GB', born: 1970, age: 40, gender: 'male' });
    marry(later.state, 'male');
    later.engine.dispatch('fertility.adopt', 'infant');
    assert.ok(later.state.people.expecting?.adopted, 'in 2010');
  },
  'international adoption opens and shuts by country'() {
    const at = (countryId, y) => { setCurrentCountry(countryId); const { state } = life({ countryId, born: y - 30 }); return intlSourcesOpen(state, y); };
    assert.ok(['RO', 'CN', 'RU'].every((c) => at('US', 1995).includes(c)));
    assert.ok(!at('US', 2005).includes('RO'), 'Romania closed in 2001');
    assert.ok(!at('US', 2015).includes('RU'), 'Russia closed to Americans');
    assert.ok(at('IT', 2015).includes('RU'), 'but not to Italians');
    assert.deepEqual(at('US', 1950), ['GR']);
    assert.deepEqual(at('BR', 2000), [], 'Brazil sent children, it did not receive them');
  },
  'an adoptee can search once told, and DNA makes it likelier'() {
    const { state } = life({ born: 1955, age: 40 });
    state.adoptee = { kind: 'closed', placedAge: 0, told: false };
    assert.equal(searchOdds(state), 0, 'nothing to search for until you know');
    state.adoptee.told = true;
    const sealed = searchOdds(state);
    state.character.age = 60; // 2015
    assert.ok(searchOdds(state) > sealed + 0.3);
  },
  'no divorce in the Philippines, even today: separation or annulment'() {
    const { engine, state } = life({ countryId: 'PH', born: 1990, age: 35 });
    const sp = marry(state);
    assert.match(divorceBarred(state), /no divorce/i);
    const ways = waysOut(state);
    assert.ok(ways.separate && ways.annul && !ways.reno);
    engine.dispatch('divorceWays.separate');
    assert.ok(sp.separated);
    assert.equal(sp.relation, 'spouse', 'still married');
  },
  'a Reno divorce in 1950; gone after no-fault'() {
    const { engine, state } = life({ born: 1920, age: 30 });
    const sp = marry(state);
    assert.ok(waysOut(state).reno);
    engine.dispatch('divorceWays.migrate', 'reno');
    assert.equal(sp.relation, 'ex');
    const later = life({ born: 1960, age: 30 });
    marry(later.state);
    assert.ok(!waysOut(later.state).reno);
  },
  'instant triple talaq in India before 2017, void after'() {
    const { engine, state } = life({ countryId: 'IN', born: 1980, age: 30, gender: 'male' });
    state.community.faith = { traditionId: 'sunni' };
    const sp = marry(state, 'female');
    assert.ok(waysOut(state).triple);
    engine.dispatch('divorceWays.talaq', 'triple');
    assert.equal(sp.relation, 'ex');
    const later = life({ countryId: 'IN', born: 1990, age: 30, gender: 'male' });
    later.state.community.faith = { traditionId: 'sunni' };
    const sp2 = marry(later.state, 'female');
    assert.ok(!waysOut(later.state).triple && waysOut(later.state).talaq);
    later.engine.dispatch('divorceWays.talaq', 'triple');
    assert.equal(sp2.relation, 'spouse');
  },
  'an English wife in 1900 must prove more than her unhappiness'() {
    const { engine, state } = life({ countryId: 'GB', born: 1870, age: 30 });
    const sp = marry(state);
    engine.dispatch('people.fileForDivorce');
    assert.equal(sp.relation, 'spouse');
    state.people.fault = { who: 'them', age: 29 };
    engine.dispatch('people.fileForDivorce');
    assert.equal(sp.relation, 'ex');
  },
};

let failed = 0;
try {
  for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
  }
} finally { setCurrentCountry('US'); }
if (failed) process.exit(1);
