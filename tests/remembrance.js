/**
 * Death and remembrance: the line a death brings in its time and place (a pandemic funeral, a war
 * grave, the FTC price list), the transplant coordinator, the executor, the anniversaries by faith,
 * donor cards and presumed consent, and a woodland burial among the funerals.
 *
 *   node tests/remembrance.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { deathLine, anniversaryLine, optOut, donorCardFrom } from '../src/modules/people/Remembrance.js';
import { funeralOptions } from '../src/modules/people/LoveCustoms.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const st = (countryId, year, { faith = null, age = 40, wealth = 'middle' } = {}) => ({ character: { countryId, gender: 'female', age, birthYear: year - age, alive: true }, community: faith ? { faith: { traditionId: faith } } : null, people: { wealth, list: [] } });
const kid = (extra = {}) => ({ firstName: 'Ann', gender: 'female', relation: 'child', diedAge: 30, ...extra });
const logText = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text)).join('\n');
function life(countryId, birth, age) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: birth, gender: 'female' });
  state.character.age = age; state.prompts = []; state.legal.record = [];
  return { engine, state };
}

const tests = {
  'a death brings the line of its day'() {
    assert.match(deathLine(st('GB', 2020), kid(), 'Heart failure').text, /thirty mourners/);
    assert.match(deathLine(st('IT', 2020, { faith: 'catholic' }), kid(), 'Covid-19').text, /forbidden/);
    assert.match(deathLine(st('US', 1918), kid(), 'Influenza').text, /board of health/);
    assert.match(deathLine(st('GB', 1917), kid({ gender: 'male', relation: 'sibling' }), 'Killed in action at the Somme').text, /Imperial War Graves Commission/);
    assert.match(deathLine(st('US', 1944), kid({ gender: 'male' }), 'Killed in action').text, /brought home/);
    assert.match(deathLine(st('US', 1990), kid(), 'Car crash accident').text, /Funeral Rule/);
    assert.match(deathLine(st('US', 1880), kid({ relation: 'mother' }), 'Old age').text, /embalmed/);
    assert.match(deathLine(st('GB', 1885, { wealth: 'low' }), kid({ relation: 'father' }), 'Old age').text, /Burial Acts/);
    const s = st('US', 1990);
    deathLine(s, kid(), 'Old age');
    assert.ok(!/Funeral Rule/.test(deathLine(s, kid(), 'Old age')?.text ?? ''), 'told once');
  },
  'anniversaries by faith and country'() {
    const a = (c, y, faith) => { const s = st(c, y, { faith }); s.remembrance = { seen: {}, dead: [{ name: 'Jan', rel: 'father', year: y - 5 }] }; return anniversaryLine(s, y); };
    assert.equal(a('PL', 1990, 'catholic').id, 'zaduszki');
    assert.equal(a('US', 1990, 'reformJewish').id, 'yahrzeit');
    assert.equal(a('KR', 1990).id, 'seongmyo');
    assert.equal(a('IN', 1990).id, 'shraddha');
    assert.equal(a('FR', 1990, 'catholic').id, 'toussaint');
  },
  'organ donation: presumed consent by law, donor cards before it'() {
    assert.equal(optOut(st('ES', 1978)), false);
    assert.equal(optOut(st('ES', 1980)), true);
    assert.equal(optOut(st('GB', 2019)), false);
    assert.equal(optOut(st('GB', 2021)), true);
    assert.equal(donorCardFrom(st('JP', 1990)), 1997);
  },
  'a woodland burial in Britain from 1994, not before'() {
    assert.ok(funeralOptions(st('GB', 2005)).some((o) => o.id === 'green'));
    assert.ok(!funeralOptions(st('GB', 1980)).some((o) => o.id === 'green'));
  },
  'a sudden death: the transplant coordinator asks; the last parent: you are executor'() {
    const { engine, state } = life('GB', 1950, 45);
    const ctx = engine.context();
    for (const p of state.people.list.filter((x) => ['mother', 'father'].includes(x.relation))) p.alive = false;
    const dad = { id: 'dad', firstName: 'Bill', lastName: 'X', gender: 'male', relation: 'father', ageOffset: 25, alive: false, diedAge: 68, relationship: 70, income: 0 };
    state.people.list.push(dad);
    let asked = false;
    for (let i = 0; i < 6 && !asked; i++) {
      state.remembrance = null;
      ctx.emit('people:died', { person: dad, cause: 'A sudden heart attack' });
      asked = state.prompts.some((q) => q.type === 'remembrance.organs');
      state.character.age += 1;
    }
    assert.ok(state.remembrance.executor, 'named executor');
    assert.match(logText(state), /executor/);
    assert.ok(asked, 'the hospital asked');
    const q = state.prompts.find((x) => x.type === 'remembrance.organs');
    engine.resolvePrompt(q.id, 'yes');
    assert.match(logText(state), /went to strangers/);
    setCurrentCountry('US');
  },
  'a few years of a life run without error'() {
    const { engine, state } = life('PL', 1960, 40);
    state.remembrance = { seen: {}, dead: [{ name: 'Jan', rel: 'father', year: 1995 }], donor: null, legacy: null };
    for (let i = 0; i < 4; i++) { state.prompts = []; engine.ageUp(); }
    assert.ok(state.character.alive);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
