/**
 * Everyday extras: clubs of their day (who could join), holidays by faith, country and era,
 * fundraising and the great appeals, and language at home, at school and in your accent.
 *
 *   node tests/everyday.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { clubEligibility } from '../src/modules/community/FaithOfTheDay.js';
import { holidaysNow, eidMonth } from '../src/modules/community/Holidays.js';
import { appealsNow, redNoseYear, challengeKind, saleKind, fundraisingOf } from '../src/modules/civic/Fundraising.js';
import { suppression, schoolLanguage, homeTongueOdds } from '../src/modules/world/LanguageLife.js';
import { languagesSpoken } from '../src/modules/world/Languages.js';
import { newCommunity } from '../src/modules/community/Religions.js';
import { everydayCards } from '../src/ui/views/EverydayCards.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const grown = (cc, year, age, opts = {}, seed = 1) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male', ...opts });
  state.character.age = age;
  state.prompts = [];
  return { engine, state };
};
const faith = (state, t) => Object.assign(state.community, newCommunity(t, 'St Mary', 0));
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };

const tests = {
  'clubs: race bars, Black lodges, Scouts banned under dictators, girls in the BSA from 2019'() {
    try {
      let { state } = grown('US', 1960, 30);
      state.character.ancestry = 'black';
      assert.match(clubEligibility(state, 'elks').reason, /Whites only \(until 1973\)/);
      assert.ok(clubEligibility(state, 'princeHall').ok);
      assert.ok(clubEligibility(state, 'bowling').ok, 'the ABC dropped its Caucasian clause in 1950');
      state.character.ancestry = 'white';
      assert.equal(clubEligibility(state, 'princeHall').reason, 'For Black Americans');
      ({ state } = grown('US', 2010, 12, { gender: 'female' }));
      assert.equal(clubEligibility(state, 'scouts').reason, 'Men only');
      ({ state } = grown('US', 2020, 12, { gender: 'female' }));
      assert.ok(clubEligibility(state, 'scouts').ok);
      ({ state } = grown('DE', 1938, 12));
      assert.equal(clubEligibility(state, 'scouts').reason, 'Banned here');
      ({ state } = grown('RU', 1970, 11));
      assert.ok(clubEligibility(state, 'pioneers').ok);
      assert.equal(clubEligibility(state, 'scouts').reason, 'Banned here');
      ({ state } = grown('GB', 1950, 30));
      assert.match(clubEligibility(state, 'games').reason, /Founded in 1975/);
    } finally { setCurrentCountry('US'); }
  },
  'holidays by faith, country and era'() {
    try {
      let { state } = grown('GB', 1850, 30);
      faith(state, 'anglican');
      assert.match(holidaysNow(state).find((h) => h.id === 'christmas').note, /1848/);
      ({ state } = grown('RU', 1931, 30));
      faith(state, 'orthodoxChristian');
      assert.match(holidaysNow(state).find((h) => h.id === 'christmas').note, /banned/);
      ({ state } = grown('CN', 1970, 30));
      faith(state, 'chineseFolk');
      assert.match(holidaysNow(state).find((h) => h.id === 'lunarNewYear').note, /revolutionised/);
      ({ state } = grown('US', 1940, 30));
      assert.match(holidaysNow(state).find((h) => h.id === 'thanksgiving').note, /Franksgiving/);
      ({ state } = grown('IE', 1950, 30));
      assert.match(holidaysNow(state).find((h) => h.id === 'nationalDay').note, /pubs shut/);
      assert.equal(eidMonth(2024), 'April');
      assert.equal(eidMonth(2015), 'July');
    } finally { setCurrentCountry('US'); }
  },
  'fundraising: appeals of their day, Live Aid once, sales and sponsored runs'() {
    try {
      assert.ok(redNoseYear(1988) && !redNoseYear(1990) && redNoseYear(1991));
      let { engine, state } = grown('GB', 1985, 20);
      assert.ok(appealsNow(state).some((a) => a[0] === 'cin'));
      assert.match(challengeKind(state).name, /London Marathon/);
      // Live Aid, 13 July 1985: asked once, in the year it happened.
      ({ engine, state } = grown('GB', 1984, 19, {}, 2));
      engine.ageUp();
      const live = state.prompts.find((p) => p.type === 'fundraising.liveAid');
      assert.ok(live, 'asked about Live Aid in 1985');
      engine.resolvePrompt(live.id, 'go');
      assert.ok(fundraisingOf(state).seen.liveAid);
      state.prompts = [];
      engine.dispatch('fundraising.sale');
      assert.ok(fundraisingOf(state).raised > 0);
      engine.dispatch('fundraising.sale');
      assert.equal(fundraisingOf(state).events.length, 1, 'one sale a year');
      ({ state } = grown('US', 1890, 20));
      assert.equal(saleKind(state).name, 'a church bazaar');
      assert.equal(challengeKind(state), null);
      assert.equal(appealsNow(state).length, 0);
    } finally { setCurrentCountry('US'); }
  },
  'language: the Welsh Not, Franco, Kurdish; school languages; the home tongue counts as spoken'() {
    try {
      assert.match(suppression('Welsh', 'GB', 1880).school, /Welsh Not/);
      assert.equal(suppression('Welsh', 'GB', 1990), null);
      assert.match(suppression('Basque', 'ES', 1950).public, /Franco/);
      assert.equal(suppression('Basque', 'ES', 1980), null);
      assert.match(suppression('Kurdish', 'TR', 1985).public, /banned by law/);
      let { state } = grown('PL', 1970, 12);
      assert.equal(schoolLanguage(state).lang, 'Russian');
      ({ state } = grown('PL', 1995, 12));
      assert.equal(schoolLanguage(state).lang, 'English');
      ({ state } = grown('GB', 1880, 3, { regionId: 'aberystwyth' }));
      state.character.regionId = 'aberystwyth';
      assert.equal(homeTongueOdds(state).lang, 'Welsh');
      state.languageLife = { tongue: 'Welsh', speaks: true, seen: {} };
      assert.ok(languagesSpoken(state).includes('Welsh'));
      assert.ok(languagesSpoken(state).includes('English'));
    } finally { setCurrentCountry('US'); }
  },
  'a Welsh child in the 1880s: the school prompt, and the cards render'() {
    try {
      let found = false;
      for (let seed = 1; seed <= 6 && !found; seed++) {
        const { engine, state } = grown('GB', 1878, 5, {}, seed);
        state.character.regionId = 'aberystwyth';
        delete state.languageLife;
        for (let i = 0; i < 4 && !found; i++) {
          engine.ageUp();
          state.prompts = state.prompts.filter((p) => p.type === 'languageLife.school');
          if (state.prompts.length) { found = true; engine.resolvePrompt(state.prompts[0].id, 'keep'); assert.ok(state.languageLife.speaks); }
        }
        clean(everydayCards(state));
      }
      assert.ok(found, 'some Aberystwyth child met the Welsh Not');
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
