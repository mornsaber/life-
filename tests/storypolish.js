/**
 * Story polish: era achievements, the local paper (you in it), and the obituary and epilogue.
 *
 *   node tests/storypolish.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { ACHIEVEMENTS } from '../src/modules/life/Achievements.js';
import { ERA_ACHIEVEMENTS } from '../src/modules/life/EraAchievements.js';
import { weddingNotice, clippingsOf } from '../src/modules/life/LocalPaper.js';
import { obituaryText, causeKind } from '../src/modules/people/Obituary.js';
import { writeEpilogue } from '../src/modules/people/Epilogue.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(countryId = 'US', startYear = 1950, seed = 4) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  return { engine, state };
}
/** A bare state at a given age and year, for the achievement tests. */
const at = (birthYear, age, countryId = 'US', extra = {}) => ({ ...extra, character: { birthYear, age, countryId, gender: 'male', alive: true, ...extra.character }, people: { list: [] } });

const tests = {
  'era achievements are merged in and gated by year'() {
    for (const id of Object.keys(ERA_ACHIEVEMENTS)) assert.ok(ACHIEVEMENTS[id], id);
    const A = ERA_ACHIEVEMENTS;
    assert.equal(A.threeCenturies.test(at(1898, 102)), true);
    assert.equal(A.threeCenturies.test(at(1900, 100)), false, 'born 1900 is not the 1800s');
    assert.equal(A.bothWars.test(at(1910, 35)), true);
    assert.equal(A.bothWars.test(at(1916, 40)), false, 'born after 1914');
    assert.equal(A.moonLanding.test(at(1960, 9)), true);
    assert.equal(A.moonLanding.test(at(1960, 9, 'CN')), false, 'not broadcast in China');
    assert.equal(A.moonLanding.test(at(1966, 3)), false, 'too young to remember');
    assert.equal(A.kittyHawk.test(at(1895, 74)), true);
    assert.equal(A.halley.test(at(1900, 86)), true);
    assert.equal(A.wallFell.test(at(1970, 19, 'DE')), true);
    assert.equal(A.wallFell.test(at(1970, 19, 'FR')), false);
    assert.equal(A.decimalDay.test(at(1950, 21, 'GB')), true);
    assert.equal(A.decimalDay.test(at(1950, 16, 'AU')), true, 'Australia went decimal in 1966');
    assert.equal(A.decimalDay.test(at(1950, 21, 'US')), false);
    assert.equal(A.euroDay.test(at(1970, 32, 'IT')), true);
    assert.equal(A.euroDay.test(at(1970, 32, 'GB')), false, 'Britain kept the pound');
    assert.equal(A.coronation.test(at(1945, 8, 'GB')), true);
  },
  'votes for women: the first election after suffrage, not a later one'() {
    const v = (birthYear, age, cc, gender = 'female') => ERA_ACHIEVEMENTS.firstVote.test(at(birthYear, age, cc, { character: { gender }, womenDay: { votedAt: birthYear + age } }));
    assert.equal(v(1880, 40, 'US'), true, 'America 1920');
    assert.equal(v(1880, 48, 'US'), false, 'eight years later');
    assert.equal(v(1900, 44, 'FR'), true, 'France 1944');
    assert.equal(v(1900, 44, 'FR', 'male'), false);
    assert.equal(v(1950, 21, 'CH'), true, 'Switzerland 1971');
    assert.equal(v(1950, 18, 'ZZ'), false, 'unknown country: not claimed');
  },
  'first on the street with a television'() {
    const s = at(1920, 35, 'US', { homeGadgets: { owned: { television: 1951 } } });
    assert.equal(ERA_ACHIEVEMENTS.tvFirst.test(s), true);
    s.homeGadgets.owned.television = 1975;
    assert.equal(ERA_ACHIEVEMENTS.tvFirst.test(s), false);
  },
  'every era achievement is false on a newborn and returns a boolean'() {
    const { state } = life('US', 1969);
    for (const [id, a] of Object.entries(ERA_ACHIEVEMENTS)) assert.equal(a.test(state), false, id);
    setCurrentCountry('US');
  },
  'the local paper reports your wedding in the voice of its day'() {
    const { engine, state } = life('GB', 1860);
    try {
      state.character.age = 26;
      const sp = { id: 'sp1', firstName: 'Ann', lastName: 'Brown', gender: state.character.gender === 'female' ? 'male' : 'female', relation: 'spouse', alive: true, ageOffset: -2 };
      state.people.list.push(sp);
      engine.bus.emit('people:married', { ctx: engine.context(), personId: 'sp1' });
      const story = state.news.current.find((x) => x.you && x.tier === 'local');
      assert.ok(story, 'a local story about you');
      assert.match(story.headline, /^MARRIAGE\.—On the \d+(st|nd|rd|th) inst\./);
      assert.match(story.headline, /Mr\. /);
      assert.equal(clippingsOf(state).length, 1);
      const modern = weddingNotice({ ...state, character: { ...state.character, birthYear: 1980, age: 30 } }, sp, new Random(1));
      assert.match(modern, /tie the knot/);
    } finally { setCurrentCountry('US'); }
  },
  'a conviction makes the court report; a hobby win makes the sports page'() {
    const { engine, state } = life('US', 1900, 9);
    state.character.age = 30;
    let found = null;
    state.news ??= { current: [], pages: [], seen: {} };
    for (let i = 0; i < 12 && !found; i++) {
      state.news.current = [];
      engine.bus.emit('legal:convicted', { ctx: engine.context(), offenseId: 'vandalism', severity: 'felony', name: 'Burglary' });
      found = state.news.current.find((x) => x.you);
      state.character.age += 1;
    }
    assert.ok(found, 'reported');
    assert.match(found.headline, /burglary/);
    state.hobbies = { running: { skill: 60, since: 10, wins: 0, best: null, bestTier: -1 } };
    engine.modules.find((m) => m.id === 'localPaper').onAgeUp(engine.context());
    state.hobbies.running = { ...state.hobbies.running, wins: 1, best: 'the county championships', bestTier: 2 };
    state.news.current = [];
    engine.modules.find((m) => m.id === 'localPaper').onAgeUp(engine.context());
    assert.ok(state.news.current.some((x) => /county championships/.test(x.headline)), 'the win is in the paper');
  },
  'the obituary speaks in its era, and the epilogue tells what came after'() {
    const { state } = life('GB', 1820, 2);
    try {
      state.character.age = 70;
      state.character.alive = false;
      state.character.causeOfDeath = 'Stomach cancer';
      const text = obituaryText(state);
      assert.match(text, /We regret to record the death of/);
      assert.match(text, /long and painful illness/);
      assert.match(text, /Friends will please accept this intimation/);
      const e = writeEpilogue(state);
      assert.ok(e.obituary);
      assert.ok(e.lines.some((l) => l.icon === '🏘️'), 'how the town remembers you');
    } finally { setCurrentCountry('US'); }
    assert.equal(causeKind('killed in action at the front', 1916), 'war');
    assert.equal(causeKind('Influenza', 1918), 'pandemic');
    assert.equal(causeKind('Influenza', 1957), 'disease');
    const modern = life('US', 1930, 3).state;
    modern.character.age = 85;
    modern.character.causeOfDeath = 'Old age';
    assert.match(obituaryText(modern), /peacefully, surrounded by family/);
    const killed = life('US', 1890, 3).state;
    killed.character.age = 40;
    killed.character.causeOfDeath = 'Lynched by a mob';
    assert.equal(obituaryText(killed), null, 'no paper printed a notice');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) { console.log(`\n${failed} story polish test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} story polish tests passed`);
