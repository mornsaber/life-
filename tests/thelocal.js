/**
 * The local (life/TheLocal.js): the pub, bar, café or coffee house of the day and place, its house
 * rules (hours, who may come in, the drinking age, smoking), regulars who become friends, and the
 * year the law changed at the bar.
 *
 *   node tests/thelocal.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { localKind, theLocal, localRules, drinkingAge, sixOClock, holyHour, smokingInside, turnedAway, regulars } from '../src/modules/life/TheLocal.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1950, age = 30, regionId = null, gender = null, seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age;
  state.character.birthYear = startYear;
  state.character.regionId = regionId ?? ({ US: 'chicago', GB: 'london', FR: 'paris' }[countryId] ?? state.character.regionId);
  if (gender) state.character.gender = gender;
  state.legal.record = [];
  state.prompts = [];
  return { engine, state };
}
const logged = (state, re) => state.log.flatMap((b) => b.entries ?? []).some((e) => re.test(e.text));
const rules = (state) => localRules(state).join(' ');

const tests = {
  'the kind of place, by country and year'() {
    try {
      assert.equal(localKind(life({ startYear: 1880, age: 30 }).state), 'saloon');     // 1910
      assert.equal(localKind(life({ startYear: 1900, age: 25 }).state), 'dry');        // 1925, Prohibition
      assert.equal(localKind(life({ startYear: 1920, age: 30 }).state), 'tavern');     // 1950
      assert.equal(localKind(life({ countryId: 'GB', startYear: 1930, age: 30 }).state), 'pub');
      assert.equal(localKind(life({ countryId: 'FR', startYear: 1930, age: 30 }).state), 'cafe');
      assert.equal(localKind(life({ countryId: 'JP', startYear: 1960, age: 30 }).state), 'izakaya');
      assert.equal(localKind(life({ countryId: 'KR', startYear: 1940, age: 30 }).state), 'pojangmacha'); // 1970
      assert.equal(localKind(life({ countryId: 'RU', startYear: 1950, age: 30 }).state), 'beerStall');   // 1980
      const au = life({ countryId: 'AU', startYear: 1920, age: 30, regionId: 'sydney' }).state;
      assert.equal(localKind(au), 'hotel');
      assert.match(theLocal(au).name, /Hotel$/, 'an Australian pub is a hotel');
    } finally { setCurrentCountry('US'); }
  },
  'British licensing hours: DORA, afternoon closing, all-day 1988, 2005'() {
    try {
      assert.match(rules(life({ countryId: 'GB', startYear: 1925, age: 30 }).state), /afternoon.*1921|1921/);
      assert.match(rules(life({ countryId: 'GB', startYear: 1960, age: 30 }).state), /1988/);
      assert.match(rules(life({ countryId: 'GB', startYear: 1980, age: 30, regionId: 'london' }).state), /2003/);
      assert.match(rules(life({ countryId: 'GB', startYear: 1930, age: 30 }).state), /snug/);
      assert.equal(drinkingAge(life({ countryId: 'GB', startYear: 1890, age: 20 }).state), 14); // 1910
      assert.equal(drinkingAge(life({ countryId: 'GB', startYear: 1930, age: 20 }).state), 18);
    } finally { setCurrentCountry('US'); }
  },
  'six o\'clock swill and the holy hour, in their years and places'() {
    try {
      assert.ok(sixOClock(life({ countryId: 'AU', startYear: 1920, age: 30, regionId: 'sydney' }).state));     // 1950
      assert.ok(!sixOClock(life({ countryId: 'AU', startYear: 1930, age: 30, regionId: 'sydney' }).state));    // 1960
      assert.ok(sixOClock(life({ countryId: 'AU', startYear: 1930, age: 30, regionId: 'melbourne' }).state));  // 1960
      assert.ok(holyHour(life({ countryId: 'IE', startYear: 1950, age: 30 }).state));
      assert.ok(!holyHour(life({ countryId: 'IE', startYear: 1980, age: 30 }).state));                        // 2010
    } finally { setCurrentCountry('US'); }
  },
  'drinking age and smoking ban by year'() {
    assert.equal(drinkingAge(life({ startYear: 1950, age: 25 }).state), 18); // 1975
    assert.equal(drinkingAge(life({ startYear: 1970, age: 20 }).state), 21); // 1990
    try {
      assert.ok(smokingInside(life({ countryId: 'IE', startYear: 1973, age: 30 }).state));  // 2003
      assert.ok(!smokingInside(life({ countryId: 'IE', startYear: 1974, age: 30 }).state)); // 2004
      assert.equal(drinkingAge(life({ countryId: 'JP', startYear: 1950, age: 30 }).state), 20);
    } finally { setCurrentCountry('US'); }
  },
  'going out: once a tap, up to four a year; under age turned away; regulars become friends'() {
    const { engine, state } = life({ startYear: 1950, age: 30 });
    state.finances.cash = 100000;
    engine.rng.chance = () => true;
    for (let i = 0; i < 6; i++) engine.dispatch('theLocal.go');
    assert.equal(state.yearly['local.go'], 4);
    assert.ok(logged(state, /Your local:/));
    assert.ok(state.theLocal.visits === 4);
    assert.ok(regulars(state).length >= 1 && regulars(state).length <= 2, 'a regular or two');
    const kid = life({ startYear: 1950, age: 17 }).state;
    assert.match(turnedAway(kid), /21/);
  },
  'custom at the door: men-only coffee houses'() {
    try {
      const { engine, state } = life({ countryId: 'TR', startYear: 1950, age: 30, gender: 'female' });
      assert.equal(localKind(state), 'coffeeHouse');
      assert.match(turnedAway(state), /Men only/);
      engine.dispatch('theLocal.go');
      assert.ok(logged(state, /neighbour/));
    } finally { setCurrentCountry('US'); }
  },
  'the law changes at the bar: the year logs once'() {
    try {
      const { engine, state } = life({ countryId: 'IE', startYear: 1974, age: 29 });
      engine.ageUp();
      assert.ok(logged(state, /first national ban/), 'the Irish ban in 2004');
    } finally { setCurrentCountry('US'); }
  },
  'the card shows on Going Out'() {
    const { state } = life({ startYear: 1950, age: 30 });
    assert.match(VIEWS.activities(state, { actView: 'out' }), /Your Local/);
    assert.ok(localRules(state).length >= 2);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
