/**
 * Holidays and travel by era (life/HolidaysOfTheDay.js): paid leave by law, the holiday at home
 * of its day, new outings (Wakes Week, KdF, putyovka, hippie trail, Interrail, Club Med), the Iron
 * Curtain and apartheid on the Move tab, and the laws told once.
 *
 *   node tests/holidaysbyera.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { paidLeave, homeHoliday, resortsNow, HolidaysOfTheDayModule } from '../src/modules/life/HolidaysOfTheDay.js';
import { leisureNow, activityLabel } from '../src/modules/life/LeisureOfTheDay.js';
import { ACTIVITIES, activityCost } from '../src/modules/life/Activities.js';
import { travelBlock } from '../src/modules/world/Travel.js';
import { yearNow } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const grown = (cc, year, age, seed = 1) => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'female' });
  state.character.age = age;
  state.prompts = [];
  return { engine, state };
};
const has = (state, id) => leisureNow(state).some((l) => l.id === id);
const vacation = ACTIVITIES.find((a) => a.id === 'vacation');

const tests = {
  'paid holidays by law: congés payés 1936, Holidays with Pay 1938, never by law in America'() {
    try {
      assert.equal(paidLeave(grown('FR', 1935, 30).state), null);
      assert.equal(paidLeave(grown('FR', 1936, 30).state).weeks, 2);
      assert.equal(paidLeave(grown('FR', 1985, 30).state).weeks, 5);
      assert.equal(paidLeave(grown('GB', 1930, 30).state), null);
      assert.match(paidLeave(grown('GB', 1940, 30).state).law, /Holidays with Pay/);
      assert.match(paidLeave(grown('US', 1960, 30).state).law, /no American law/);
      assert.equal(paidLeave(grown('RU', 1930, 30).state).weeks, 2);
    } finally { setCurrentCountry('US'); }
  },
  'the holiday at home of its day: a resort by railway, unpaid before the law, family along'() {
    try {
      const { engine, state } = grown('GB', 1890, 35);
      assert.ok(resortsNow(state).some((r) => /Blackpool/.test(r)));
      assert.ok(!resortsNow(state).some((r) => /Disney|Mallorca/.test(r)));
      state.career.job = { salary: 5200, title: 'Weaver', employer: { name: 'The Mill', benefits: {} } };
      const plan = homeHoliday(state);
      assert.equal(plan.unpaid, 100, 'a week\'s wages lost');
      assert.equal(activityCost(state, vacation), plan.cost);
      assert.equal(activityLabel(state, vacation), 'A week at the seaside');
      state.people.list.push({ id: 'sp', firstName: 'Ned', lastName: 'Ash', gender: 'male', relation: 'spouse', ageOffset: 2, relationship: 50, alive: true });
      state.finances.cash = 100000;
      engine.dispatch('activities.do', 'vacation');
      const sp = state.people.list.find((p) => p.id === 'sp');
      assert.ok(sp.relationship !== 50, 'the spouse came along');
      assert.match(JSON.stringify(state.log), /week's wages/, 'unpaid noted');
      // Today's game keeps today's holiday.
      const now = grown('US', 2026, 30).state;
      now.era = null;
      assert.equal(homeHoliday(now), null);
      assert.equal(activityLabel(now, vacation), 'Holiday at Home');
    } finally { setCurrentCountry('US'); }
  },
  'new outings, in their years and places'() {
    try {
      assert.ok(has(grown('GB', 1851, 30).state, 'cookExcursion'));
      assert.ok(has(grown('GB', 1900, 30).state, 'wakesWeek'));
      assert.ok(!has(grown('FR', 1900, 30).state, 'wakesWeek'));
      assert.ok(has(grown('DE', 1937, 30).state, 'kdf'));
      assert.ok(!has(grown('DE', 1950, 30).state, 'kdf'));
      assert.ok(has(grown('FR', 1937, 30).state, 'congesPayes'));
      assert.ok(has(grown('RU', 1960, 30).state, 'putyovka'));
      assert.ok(has(grown('GB', 1972, 19).state, 'hippieTrail'));
      assert.ok(!has(grown('GB', 1985, 25).state, 'hippieTrail'), 'closed by 1979');
      assert.ok(has(grown('GB', 1972, 19).state, 'interrail'));
      assert.ok(!has(grown('GB', 1980, 40).state, 'interrail'), 'for the young until 1998');
      assert.ok(has(grown('FR', 1955, 30).state, 'clubMed'));
      assert.ok(has(grown('GB', 1951, 30).state, 'package'), 'Horizon Holidays to Corsica, 1950');
      assert.ok(!has(grown('DE', 1951, 30).state, 'package'));
      assert.ok(has(grown('GB', 2000, 30).state, 'cityBreak'));
      assert.ok(!has(grown('GB', 1990, 30).state, 'cityBreak'));
    } finally { setCurrentCountry('US'); }
  },
  'the Iron Curtain lets you holiday inside the bloc only; apartheid passports refused'() {
    try {
      // A life that has lived through the Cold War and apartheid (set here, not aged into).
      const ru = grown('RU', 1970, 30).state;
      ru.era.events.coldWar = { year: 1947 };
      assert.equal(travelBlock(ru, 'BG'), null, 'the Black Sea in Bulgaria');
      assert.match(travelBlock(ru, 'FR') ?? '', /leave/, 'not the West');
      const za = grown('ZA', 1975, 30).state;
      za.era.events.apartheid = { year: 1948 };
      assert.match(travelBlock(za, 'NG') ?? '', /South African passports/);
      assert.doesNotMatch(travelBlock(za, 'BW') ?? '', /South African passports/);
      za.era.events.apartheidEnds = { year: 1994 };
      assert.doesNotMatch(travelBlock(za, 'NG') ?? '', /South African passports/);
    } finally { setCurrentCountry('US'); }
  },
  'the pandemic shuts borders in its first year'() {
    try {
      const { state } = grown('GB', 2020, 30);
      state.world.pandemic = { active: true, since: 30 };
      assert.match(travelBlock(state, 'ES') ?? '', /pandemic/);
      assert.equal(activityLabel(state, vacation), 'A staycation');
      state.character.age = 32;
      assert.doesNotMatch(travelBlock(state, 'ES') ?? '', /pandemic/);
    } finally { setCurrentCountry('US'); }
  },
  'the laws are told once, and stranded holidaymakers'() {
    try {
      const { state } = grown('FR', 1936, 30);
      const logs = [];
      const ctx = { state, log: (t) => logs.push(t), stat() {}, spend() { return true; } };
      HolidaysOfTheDayModule.onAgeUp(ctx);
      HolidaysOfTheDayModule.onAgeUp(ctx);
      assert.equal(logs.filter((t) => /congés payés/.test(t)).length, 1);
      // A British trip abroad in 2019: sometimes Thomas Cook goes bust under you.
      let stranded = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const g = grown('GB', 2020, 40, seed).state;
        assert.equal(yearNow(g), 2020);
        g.world.seed = seed;
        g.travel = { trips: [{ country: 'ES', age: 39, tier: 'standard' }], countries: ['ES'] };
        const out = [];
        HolidaysOfTheDayModule.onAgeUp({ state: g, log: (t) => out.push(t), stat() {}, spend() { return true; } });
        if (out.some((t) => /Thomas Cook/.test(t))) stranded++;
      }
      assert.ok(stranded > 0 && stranded < 40, `stranded ${stranded}/40`);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
