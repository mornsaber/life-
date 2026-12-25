/**
 * Technology at home and leisure by era: ownership curves by country, the family home filling up
 * as the curve passes it, housework without the machines, shared broadcasts, social media of its
 * day and place, and the leisure of its day.
 *
 *   node tests/hometech.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { householdShare, diffusionDates, shareWords } from '../src/modules/life/hometech/Diffusion.js';
import { arrivesAt, gadgetsTick, GADGETS } from '../src/modules/life/HomeGadgets.js';
import { extraChoreHours } from '../src/modules/life/hometech/Chores.js';
import { screensTick, networkFor } from '../src/modules/life/hometech/Screens.js';
import { fixedHours } from '../src/modules/life/TimeBudget.js';
import { leisureNow } from '../src/modules/life/LeisureOfTheDay.js';
import { homeTechCard } from '../src/ui/views/HomeTechView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const grown = (cc, year, age = 30, { gender = 'male', seed = 3 } = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  state.prompts = [];
  return { engine, state };
};
const logged = (state, re) => state.log.some((b) => b.entries.some((e) => re.test(e.text)));
const leisureIds = (cc, year) => leisureNow(grown(cc, year).state).map((l) => l.id);

const tests = {
  'ownership spreads on each country\'s curve, and some countries leapfrog'() {
    assert.ok(householdShare('television', 'US', 1960) > 0.8, 'most American homes had a set by 1960');
    assert.ok(householdShare('television', 'IN', 1960) < 0.01, 'almost no Indian homes did');
    assert.equal(householdShare('television', 'ZA', 1970), 0, 'no television in South Africa before 1976');
    assert.equal(householdShare('colourTv', 'GB', 1966), 0, 'no colour broadcasts in Britain before 1967');
    assert.equal(householdShare('smartphone', 'US', 2005), 0, 'nothing before it was invented');
    assert.ok(householdShare('mobile', 'IN', 2015) > 5 * householdShare('telephone', 'IN', 2015), 'India went straight to the mobile');
    assert.ok(householdShare('fridge', 'IT', 1965) > 0 && householdShare('fridge', 'PL', 1965) > 0, 'countries without a curve borrow a peer\'s');
    assert.ok(diffusionDates('car', 'US').common < diffusionDates('car', 'GB').common, 'Americans motored first');
    assert.match(shareWords(0.31), /3 homes in 10/);
  },
  'the gadgets reach ordinary homes on the curve, not on one date'() {
    const gb = grown('GB', 1950).state;
    const ind = grown('IN', 1950).state;
    assert.ok(arrivesAt(gb, 'television').common < arrivesAt(ind, 'television').common);
    assert.ok(arrivesAt(ind, 'smartphone').common < 2025, 'India\'s smartphones came quickly');
    assert.ok(GADGETS.console && GADGETS.smartphone);
  },
  'a family home fills up as the curve passes its place in the queue'() {
    let tv1965 = 0;
    let tv1952 = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const early = grown('US', 1952, 8, { seed });
      gadgetsTick(early.engine.context());
      if (early.state.homeGadgets.owned.television) tv1952 += 1;
      const later = grown('US', 1965, 10, { seed });
      gadgetsTick(later.engine.context());
      if (later.state.homeGadgets.owned.television) tv1965 += 1;
    }
    assert.ok(tv1965 >= 4, `most families had a set by 1965 (${tv1965}/6)`);
    assert.ok(tv1952 <= tv1965, 'fewer in 1952');
  },
  'housework without the machines takes hours out of the week'() {
    const { state } = grown('GB', 1930, 30, { gender: 'female' });
    state.housing.rental = state.housing.rental ?? { rent: 100 };
    state.homeGadgets = { owned: {}, declined: {}, hp: [] };
    const before = fixedHours(state);
    assert.ok(extraChoreHours(state) >= 10, 'a woman with no tap and no machine');
    state.homeGadgets.owned = { water: 1930, washer: 1930, electric: 1930, fridge: 1930, vacuum: 1930 };
    assert.equal(extraChoreHours(state), 0);
    assert.ok(fixedHours(state) < before, 'the machines gave the hours back');
    state.homeGadgets.owned = {};
    state.character.gender = 'male';
    assert.ok(extraChoreHours(state) < 5, 'before 1975 the housework fell on women');
  },
  'the Moon landing on the family television, once'() {
    const { engine, state } = grown('FR', 1969, 20);
    state.homeGadgets = { owned: { electric: 1950, television: 1960 }, declined: {}, hp: [] };
    screensTick(engine.context());
    screensTick(engine.context());
    assert.ok(logged(state, /Moon/));
    assert.equal(state.log.flatMap((b) => b.entries).filter((e) => /Moon/.test(e.text)).length, 1);
  },
  'social media of its day and place, and what heavy use costs'() {
    assert.equal(networkFor(grown('CN', 2015).state), 'WeChat');
    assert.equal(networkFor(grown('BR', 2008).state), 'Orkut');
    assert.equal(networkFor(grown('US', 2019, 16).state), 'TikTok');
    assert.equal(networkFor(grown('IN', 2021, 16).state), 'Instagram', 'TikTok banned in India from 2020');
    assert.equal(networkFor(grown('US', 1999).state), null);
    const { engine, state } = grown('GB', 2014, 16, { seed: 5 });
    state.homeGadgets = { owned: { electric: 1950, computer: 2005, internet: 2006 }, declined: {}, hp: [] };
    screensTick(engine.context());
    const p = state.prompts.find((x) => x.type === 'screens.join');
    assert.ok(p, 'asked to sign up');
    engine.resolvePrompt(p.id, 'heavy');
    assert.equal(state.screens.social.network, 'Instagram');
    state.stats.happiness = 70; state.stats.stress = 20;
    screensTick(engine.context());
    assert.ok(state.stats.stress > 20, 'heavy use is stressful');
    assert.match(homeTechCard(state), /Instagram/);
    engine.dispatch('screens.quit');
    assert.equal(state.screens.social, null);
  },
  'leisure of its day: karaoke, bowling, arcades and internet cafés'() {
    assert.ok(leisureIds('JP', 1980).includes('karaoke'));
    assert.ok(!leisureIds('US', 1980).includes('karaoke'), 'karaoke reached America later');
    assert.ok(leisureIds('JP', 2005).includes('arcade'), 'Japan\'s game centres lived on');
    assert.ok(!leisureIds('US', 2005).includes('arcade'));
    assert.ok(leisureIds('US', 1960).includes('bowling'));
    assert.ok(leisureIds('KR', 2000).includes('internetCafe'));
    assert.ok(!leisureIds('KR', 2020).includes('internetCafe'));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
