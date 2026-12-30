/**
 * The US Marine Corps (ranks, depots, who it took) and the standard posting abroad: a Marine sent
 * to Okinawa lives in Japan for the tour, sees yen, gains no Japanese residency, and comes home.
 *
 *   node tests/usmc.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { rankOf, enlistmentEligibility, entrySchool, BRANCHES } from '../src/modules/military/MilitaryEngine.js';
import { marineTheaters } from '../src/modules/military/USMC.js';
import { postAbroad, endPosting, postingOf, whereNow, postedMoneyCountry, standardisePosting, liveAtPosting } from '../src/modules/world/Posting.js';
import { COUNTRIES, FOREIGN_CITIES, localizeHtml, localizeMoney } from '../src/modules/world/Countries.js';
import { residencyOf, naturalizationYearsLeft } from '../src/modules/world/Immigration.js';
import { womenMayServe } from '../src/modules/military/WomensServices.js';
import { campaignsFor } from '../src/modules/military/Campaigns.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function at(year, age = 19, opts = {}, seed = 5) {
  setCurrentCountry('US');
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', gender: 'male', startYear: year - age, ...opts });
  state.character.age = age;
  state.prompts = [];
  Object.assign(state.stats, { smarts: 70, fitness: 85, health: 95 });
  state.education.degrees.push({ type: 'highschool', programId: 'highschool', major: null, year: 18 });
  return { engine, state, ctx: engine.context() };
}
const marine = (state, track = 'enlisted', grade = 0) => {
  state.military.service = { branch: 'marines', track, component: 'active', grade, yearsInGrade: 0, yearsOfService: 1, eval: 60, deployments: 0, combatTours: 0, wounds: 0, disciplinary: 0 };
  return state.military.service;
};

const tests = {
  'a Marine enlistee climbs the Corps\' own ranks, era by era'() {
    const { state } = at(2010);
    const svc = marine(state);
    const titles = BRANCHES.marines.enlisted.map((_, g) => { svc.grade = g; return rankOf(svc).title; });
    assert.deepEqual(titles.slice(0, 7), ['Private', 'Private First Class', 'Lance Corporal', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Gunnery Sergeant']);
    svc.track = 'officer'; svc.grade = 0;
    assert.equal(rankOf(svc).title, 'Second Lieutenant');
    svc.track = 'enlisted';
    assert.match(entrySchool(svc), /Parris Island|San Diego/);
    // No lance corporals before 1958.
    const old = at(1950);
    const s2 = marine(old.state, 'enlisted', 2);
    assert.notEqual(rankOf(s2).title, 'Lance Corporal');
    setCurrentCountry('US');
  },
  'the Corps took no Black recruits before 1942, and trained them at Montford Point until 1949'() {
    const { state } = at(1930, 19, { ancestry: 'black' });
    state.character.ancestry = 'black';
    assert.match(enlistmentEligibility(state, 'marines', 'enlisted', 'active').reason ?? '', /Montford Point|Black recruits/);
    const w = at(1944, 19);
    w.state.character.ancestry = 'black';
    assert.equal(enlistmentEligibility(w.state, 'marines', 'enlisted', 'active').ok, true);
    assert.match(entrySchool(marine(w.state)), /Montford Point/);
    // Women: the Marinettes of 1918, then nothing until 1943.
    assert.equal(womenMayServe('US', 'marines', 1918), true);
    assert.equal(womenMayServe('US', 'marines', 1930), false);
    setCurrentCountry('US');
  },
  'Marine campaigns and peacetime deployments are the Corps\' own'() {
    const { state } = at(1918, 25);
    const camps = campaignsFor(state, marine(state), { id: 'ww1', name: 'World War I' }).map((c) => c.id);
    assert.ok(camps.includes('belleau'));
    assert.ok(marineTheaters(1925).some((t) => /Nicaragua|Haiti/.test(t)));
    assert.ok(marineTheaters(2015).some((t) => /Okinawa/.test(t)));
    assert.ok(!marineTheaters(1950).some((t) => /Schwab/.test(t)), 'Camp Schwab opened in 1959');
    setCurrentCountry('US');
  },
  'a deployment to Okinawa puts you in Japan, in yen, and brings you home to the US with no Japanese residency'() {
    const { state, ctx } = at(2015, 22);
    marine(state);
    const homeRegion = state.character.regionId;
    const p = postAbroad(ctx, { place: 'Camp Schwab, Okinawa (Unit Deployment Program)', kind: 'deployment', years: 1 });
    assert.equal(p.countryId, 'JP');
    assert.equal(p.regionId, 'okinawa');
    assert.equal(p.accompanied, false, 'a deployment is unaccompanied');
    assert.deepEqual(p.homeAt, { countryId: 'US', regionId: homeRegion });
    assert.equal(whereNow(state).countryId, 'JP');
    assert.equal(state.character.countryId ?? 'US', 'US', 'home and citizenship stay American');
    assert.equal(residencyOf(state), null);
    assert.equal(state.migration?.residences?.JP, undefined, 'no Japanese residency');
    // Japan's residents see yen: so does the Marine while there.
    assert.equal(postedMoneyCountry(state), 'JP');
    assert.match(localizeMoney('$1,000', COUNTRIES.JP), /¥/);
    assert.match(localizeHtml('<b>$1,000</b>', COUNTRIES.US, COUNTRIES[postedMoneyCountry(state)]), /¥/);
    assert.doesNotMatch(localizeHtml('<b>The IRS</b>', COUNTRIES.US, COUNTRIES.JP), /tax authority/, 'home terms stay home');
    endPosting(ctx);
    assert.equal(postingOf(state), null);
    assert.equal(whereNow(state).countryId, 'US');
    assert.equal(state.character.regionId, homeRegion);
    assert.equal(postedMoneyCountry(state), null);
    assert.equal(state.migration?.residences?.JP, undefined);
    // Okinawa under American rule ran on dollars (to 1972).
    const old = at(1965, 22);
    postAbroad(old.ctx, { place: 'Camp Schwab, Okinawa', kind: 'tour', years: 2 });
    assert.equal(postedMoneyCountry(old.state), 'US');
    setCurrentCountry('US');
  },
  'a year passes on the deployment, and the year after you are home'() {
    const { engine, state, ctx } = at(2015, 22);
    postAbroad(ctx, { place: 'Camp Hansen, Okinawa (Unit Deployment Program)', kind: 'deployment', years: 1 });
    engine.ageUp();
    for (let i = 0; i < 30 && state.prompts.length; i++) { const q = state.prompts[0]; engine.resolvePrompt(q.id, (q.options.find((o) => !o.disabled) ?? q.options[0]).id); }
    assert.equal(postingOf(state), null, 'the deployment ended');
    assert.equal(state.character.countryId ?? 'US', 'US');
    assert.equal(state.migration?.residences?.JP, undefined);
    setCurrentCountry('US');
  },
  'an old save\'s posting is standardised; a colonial tour\'s residence never naturalises'() {
    const { state, ctx } = at(2015, 30);
    state.character.posting = { place: 'Ramstein Air Base', country: 'Germany', countryId: 'DE', regionId: 'kaiserslautern', language: 'German', atSea: false, kind: 'tour', since: 29, until: 32 };
    standardisePosting(state);
    assert.equal(state.character.posting.v, 2);
    assert.equal(state.character.posting.accompanied, true);
    assert.equal(state.character.posting.homeAt.countryId, 'US');
    endPosting(ctx);
    const p = postAbroad(ctx, { place: 'Nairobi', country: COUNTRIES.KE.name, kind: 'colonial', years: 3 });
    assert.equal(p?.countryId, 'KE');
    assert.equal(FOREIGN_CITIES[p.regionId]?.country, 'KE');
    {
      assert.ok(liveAtPosting(ctx, p));
      assert.equal(state.character.countryId, 'KE');
      assert.equal(residencyOf(state)?.posted, true);
      assert.equal(naturalizationYearsLeft(state), null);
      endPosting(ctx);
      assert.equal(state.character.countryId ?? 'US', 'US');
      assert.equal(state.migration.residences.KE, undefined);
    }
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
