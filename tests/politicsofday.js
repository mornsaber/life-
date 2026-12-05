/**
 * Politics and government work of their day: pay, qualifications, the Senate before 1913, the
 * secret ballot, patronage and the spoils system, continuing education done for you.
 *
 *   node tests/politicsofday.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { sync } from '../src/modules/world/History.js';
import { periodText, periodTitle } from '../src/modules/world/Eras.js';
import { voteBar, raceCost, officePay, standCheck, senateByLegislature, secretBallot, patronageBonus, meritHere, campaignWords, endorsementNow, neutralityBar } from '../src/modules/politics/PoliticsOfTheDay.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age = 40) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(6), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, firstName: 'Ada', lastName: 'Penrose', gender: 'male' });
  state.character.age = age; state.prompts = []; sync(state);
  return { engine, state };
};

const tests = {
  'British MPs unpaid before 1911; councillors before 1974'() {
    assert.equal(officePay(life('GB', 1890).state, 'gb_mp', 138000), 0);
    assert.ok(officePay(life('GB', 1950).state, 'gb_mp', 138000) > 0, 'paid, at the wages of the day');
    assert.equal(officePay(life('GB', 1960).state, 'cityCouncil', 35000), 0);
    const sen = officePay(life('US', 1890).state, 'usSenator', 174000);
    assert.ok(sen > 0 && sen < 174000, 'senators paid in 1890, at 1890 wages');
  },
  'the property qualification before 1858'() {
    const { state } = life('GB', 1850);
    state.housing.properties = []; state.finances.cash = 100;
    assert.match(standCheck(state, 'gb_mp') ?? '', /landed property/);
    assert.equal(standCheck(life('GB', 1880).state, 'gb_mp'), null);
  },
  'US senators chosen by the legislature before 1913'() {
    const { state } = life('US', 1900);
    assert.ok(senateByLegislature(state, 'usSenator'));
    assert.match(standCheck(state, 'usSenator') ?? '', /state legislature/);
    assert.ok(!senateByLegislature(life('US', 1920).state, 'usSenator'));
  },
  'the secret ballot, and the campaign of its day'() {
    const old = life('GB', 1860).state;
    assert.ok(!secretBallot(old));
    assert.ok(secretBallot(life('GB', 1880).state));
    assert.match(campaignWords(old).ad, /Posters/);
    assert.ok(campaignWords(old).treat);
    assert.match(campaignWords(life('US', 1970).state).ad, /TV/);
    assert.ok(!endorsementNow(old, 'lawEnforcement'), 'no police unions in 1860');
  },
  'patronage before merit hiring; the Hatch Act from 1939'() {
    const { state } = life('US', 1870);
    const prof = { sector: 'federal' };
    assert.ok(!meritHere(state, 'federal'));
    const without = patronageBonus(state, prof);
    state.civic ??= {}; state.civic.party = { bloc: 'labor', role: 'member' };
    assert.ok(patronageBonus(state, prof) > without);
    assert.equal(patronageBonus(life('US', 1950).state, prof), 0);
    const s2 = life('US', 1930).state;
    s2.career.job = { sector: 'federal' };
    assert.equal(neutralityBar(s2), null, 'no Hatch Act yet');
    const s3 = life('US', 1950).state;
    s3.career.job = { sector: 'federal' };
    assert.match(neutralityBar(s3), /Hatch Act/);
  },
  'historical jobs carry the titles of their day'() {
    const s = life('GB', 1870).state;
    const html = VIEWS.career(s, {});
    const shown = periodText(html);
    assert.doesNotMatch(shown, /VP of Retail Operations|Certified Nursing Assistant|Culinary Director|CNC Machinist/);
    assert.match(periodTitle('Medical Resident'), /House Surgeon/);
    sync(life('US', 2020).state);
    assert.equal(periodTitle('Medical Resident'), 'Medical Resident');
  },
  'an 1880 campaign runs end to end: convention, posters, treating, costs of the day'() {
    const { engine, state } = life('US', 1880, 35);
    state.finances.cash = 1e6; state.character.residencySince = 0;
    state.civic ??= {}; state.civic.party = { bloc: 'business', role: 'member' };
    assert.ok(raceCost(state, { cost: 100000 }) < 20000);
    for (let t = 0; t < 4 && !state.politics.campaign; t += 1) {
      for (const id of ['stateRep', 'usRep', 'mayor']) { engine.dispatch('politics.run', id); if (state.politics.campaign) break; }
      if (!state.politics.campaign) { state.prompts = []; engine.ageUp(); state.prompts = []; }
    }
    assert.ok(state.politics.campaign, 'running');
    for (let i = 0; i < 4 && state.politics.campaign; i += 1) {
      state.yearly = {};
      for (const a of ['politics.fundraise', 'politics.canvass', 'politics.treat', 'politics.debate', 'politics.oppo']) engine.dispatch(a);
      engine.dispatch('politics.ad', 'positive');
      const html = VIEWS.politics(state, {});
      assert.doesNotMatch(html, /TV ad|Primary projection/);
      state.prompts = []; engine.ageUp(); state.prompts = [];
    }
    assert.ok(raceCost(life('GB', 1870).state, { cost: 100 }) > 100, 'unreformed British elections were dear');
  },
  'who may vote: age, property, Jim Crow; pocket boroughs and the machine'() {
    const young = life('GB', 1950, 19).state;
    assert.match(voteBar(young) ?? '', /voting age is 21/);
    assert.equal(voteBar(life('GB', 1990, 19).state), null);
    const tenant = life('GB', 1850, 30).state; tenant.housing.properties = []; tenant.housing.withParents = true;
    assert.match(voteBar(tenant) ?? '', /householders/);
    const { engine, state } = life('GB', 1830, 25);
    state.finances.cash = 1e8;
    engine.dispatch('politicsOfTheDay.buySeat');
    assert.equal(state.politics.office?.id, 'gb_mp');
    const ny = life('US', 1900, 30);
    ny.state.character.regionId = 'nyc'; // Tammany's city; a small town has no machine
    ny.engine.dispatch('politicsOfTheDay.machine');
    assert.equal(ny.state.politics.machine.rank, 0);
    assert.match(VIEWS.politics(ny.state, {}), /Ward heeler/);
  },
  'the politics tab renders in 1860 and 2000'() {
    for (const [cc, y] of [['GB', 1860], ['US', 1880], ['US', 2000]]) assert.ok(VIEWS.politics(life(cc, y).state, {}).length > 100);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) process.exit(1);
