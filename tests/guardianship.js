/**
 * Godparents, guardianship and orphans: who takes a child in when the parents die (the will, a
 * godparent, family, or the workhouse, orphan asylum or foster care of the day), the eldest who
 * keeps the brothers and sisters together, being asked to stand godparent, and the guardian your
 * will names for your own children (people/Guardianship.js, people/GuardianshipData.js).
 *
 *   node tests/guardianship.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, familyCovers } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { godparentWays, institutionFor, courtFor, orphanBenefit } from '../src/modules/people/GuardianshipData.js';
import { guardianOf } from '../src/modules/people/Guardianship.js';
import { guardianshipCard } from '../src/ui/views/GuardianshipCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', born = 1890, age = 15, gender = 'female', seed = 7, sibs = [] } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: born, gender });
  state.character.gender = gender;
  state.character.age = age; state.legal.record = []; state.prompts = [];
  const ln = state.character.lastName;
  state.people.list = state.people.list.filter((p) => p.relation !== 'sibling');
  sibs.forEach((a, i) => state.people.list.push({ id: `sib${i}`, firstName: ['Nell', 'Tom', 'Kit'][i], lastName: ln, gender: i % 2 ? 'male' : 'female', relation: 'sibling', ageOffset: a - age, alive: true, relationship: 60, income: 0 }));
  return { engine, state };
}
const bury = (state) => { for (const p of state.people.list) if (p.relation === 'mother' || p.relation === 'father') { p.alive = false; p.diedAge = 40; } };
const others = (state) => { state.prompts = state.prompts.filter((p) => p.type.startsWith('guardianship.')); };
/** A year, clearing other modules' prompts so the year can turn. */
const year = (engine, state) => { state.prompts = []; engine.ageUp(); others(state); };
const fake = (countryId, y, extra = {}) => ({ character: { countryId, birthYear: y, age: 0 }, people: { wealth: 'low' }, ...extra });

const tests = {
  'the eldest at 15 in 1905 can keep the little ones together, at the cost of school'() {
    const { engine, state } = life({ age: 15, sibs: [11, 9] });
    bury(state);
    year(engine, state);
    const q = state.prompts.find((p) => p.type === 'guardianship.together');
    assert.ok(q, 'asked whether to keep the family together');
    assert.ok(q.options.some((o) => o.id === 'institution'), 'in 1906 the orphan asylum is there to take them');
    engine.resolvePrompt(q.id, 'together');
    const g = state.guardianship;
    assert.deepEqual(g.caring.ids, ['sib0', 'sib1']);
    assert.ok(!guardianOf(state), 'nobody keeps you: you keep them');
    for (let i = 0; i < 9 && state.guardianship.caring; i++) year(engine, state);
    assert.equal(g.caring, null, 'they grew up');
    const raised = state.people.list.filter((p) => p.raisedByYou);
    assert.ok(raised.length >= 1, 'the ones you raised remember it');
    assert.ok(raised.every((p) => p.memories?.some((m) => m.kind === 'raised')));
    setCurrentCountry('US');
  },
  'an orphan of 8 in 1880 England is taken in by someone, and that someone pays the bills'() {
    const { engine, state } = life({ countryId: 'GB', born: 1872, age: 8, sibs: [] });
    state.people.wealth = 'low';
    bury(state);
    year(engine, state);
    const g = state.guardianship;
    assert.ok(g.orphaned, 'placed');
    const gd = guardianOf(state);
    assert.ok(gd, `a guardian (${g.orphaned.by})`);
    if (g.orphaned.by === 'institution') assert.match(g.orphaned.label, /workhouse|Barnardo/);
    assert.ok(familyCovers(state, 50), 'a child\'s small bills are paid by whoever keeps them');
    assert.ok(guardianshipCard(state).includes('Raised by'));
    setCurrentCountry('US');
  },
  'a grown eldest is asked to take on the minor brothers and sisters'() {
    const { engine, state } = life({ born: 1970, age: 24, sibs: [12] });
    bury(state);
    year(engine, state);
    const q = state.prompts.find((p) => p.type === 'guardianship.together');
    assert.ok(q, 'asked');
    assert.ok(q.options.some((o) => o.id === 'foster'), 'in 1995, foster care');
    engine.resolvePrompt(q.id, 'foster');
    assert.ok(state.people.list.find((p) => p.id === 'sib0').splitFrom, 'they go into care');
    year(engine, state);
    assert.ok(!state.prompts.some((p) => p.type === 'guardianship.together'), 'asked once');
    setCurrentCountry('US');
  },
  'asked to stand godparent: a godchild, and their parent a compadre'() {
    const { engine, state } = life({ countryId: 'MX', born: 1950, age: 30, sibs: [33] });
    engine.context().emit('people:godparentAsked', { parent: state.people.list.find((p) => p.id === 'sib0'), gender: 'male' });
    const q = state.prompts.find((p) => p.type === 'guardianship.godparent');
    assert.ok(q, 'asked');
    assert.match(q.title, /Madrina/);
    engine.resolvePrompt(q.id, 'yes');
    assert.equal(state.guardianship.godchildren.length, 1);
    assert.equal(state.guardianship.godchildren[0].kind, 'compadrazgo');
    setCurrentCountry('US');
  },
  'you die young: the guardian your will named takes your child'() {
    const { engine, state } = life({ born: 1960, age: 40, sibs: [44] });
    state.people.list = state.people.list.filter((p) => !['spouse', 'partner', 'fiance'].includes(p.relation));
    state.people.list.push({ id: 'kid', firstName: 'Ruth', lastName: state.character.lastName, gender: 'female', relation: 'child', ageOffset: -31, alive: true, relationship: 80, income: 0, custody: 'you' });
    state.finances.cash = 10000;
    engine.dispatch('guardianship.name', 'sib0');
    assert.equal(state.guardianship.named.firstName, 'Nell');
    engine.context().die('An accident');
    const heir = engine.continueAsChild('kid');
    assert.ok(heir?.guardianship?.inherited?.named, 'the will travels with the child');
    heir.prompts = [];
    engine.ageUp();
    assert.equal(heir.guardianship.orphaned.by, 'named');
    const gd = guardianOf(heir);
    assert.equal(gd.firstName, 'Nell');
  },
  'godparents by faith and country'() {
    assert.equal(godparentWays(fake('MX', 1950)).kind, 'compadrazgo');
    assert.equal(godparentWays(fake('PH', 1950)).godfather, 'ninong');
    assert.equal(godparentWays(fake('GR', 1950)).godfather, 'nonos');
    assert.equal(godparentWays(fake('GB', 1950)).count, 3, 'two of the child\'s sex and one of the other');
    assert.equal(godparentWays(fake('IL', 1990)).kind, 'sandek');
    assert.equal(godparentWays(fake('IN', 1990)), null, 'no godparents in Hindu custom');
    assert.equal(godparentWays(fake('GB', 2010), { secular: true }).kind, 'guide');
    assert.notEqual(godparentWays(fake('GB', 1990), { secular: true }).kind, 'guide', 'not before about 2000');
  },
  'where an orphan with no one went, by era'() {
    assert.equal(institutionFor(fake('GB', 1820)).label, 'the parish poorhouse');
    assert.equal(institutionFor(fake('GB', 1880)).kind, 'workhouse');
    assert.ok(institutionFor(fake('GB', 1880)).barnardo, 'Barnardo\'s from 1867');
    assert.ok(!institutionFor(fake('GB', 1860)).barnardo);
    assert.match(institutionFor(fake('GB', 1955)).text, /Children Act 1948/);
    assert.ok(institutionFor(fake('US', 1900)).train, 'the orphan trains ran 1854–1929');
    assert.ok(!institutionFor(fake('US', 1935)).train);
    assert.equal(institutionFor(fake('US', 1980)).kind, 'foster');
    assert.equal(institutionFor(fake('IE', 1950)).kind, 'industrial');
    assert.equal(institutionFor(fake('RO', 1980)).kind, 'leagan');
    assert.equal(institutionFor(fake('RO', 2005)).kind, 'foster');
    assert.match(courtFor(fake('US', 1900), 'PA'), /Orphans' Court/);
    assert.match(courtFor({ ...fake('GB', 1850), people: { wealth: 'upper' } }), /ward in Chancery/);
    assert.equal(orphanBenefit(fake('US', 1930)), null, 'no survivors\' benefits before 1940');
    assert.ok(orphanBenefit(fake('US', 1950)));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); setCurrentCountry('US'); }
}
if (failed) process.exit(1);
