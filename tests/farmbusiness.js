/**
 * Farming as a business through history: subsidies of the day (FarmPolicy), the Irish Land War and
 * land purchase, the penny auction, the marketing boards, the farm's arrangements card.
 *
 *   node tests/farmbusiness.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { regionsIn } from '../src/modules/life/Regions.js';
import { ensureFarm } from '../src/modules/farm/Farm.js';
import { policyOfDay } from '../src/modules/farm/FarmPolicy.js';
import { boardsAt } from '../src/modules/farm/FarmBusiness.js';
import { farmBusinessCard } from '../src/ui/views/FarmBusinessCard.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const grown = (cc, year, { age = 35, seed = 3, regionId } = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male' });
  state.character.age = age;
  state.character.regionId = regionId ?? (regionsIn(cc).find((r) => r.type === 'Rural') ?? regionsIn(cc)[0]).id;
  state.prompts = [];
  ensureFarm(state.farm);
  return { engine, state };
};
const logged = (state, re) => state.log.some((b) => b.entries.some((e) => re.test(e.text)));
const tick = (engine, state) => { state.prompts = []; engine.modules.find((m) => m.id === 'farmBiz').onAgeUp(engine.context()); };
const answer = (engine, state, type, option) => { const p = state.prompts.find((x) => x.type === type); assert.ok(p, `a ${type} prompt`); engine.resolvePrompt(p.id, option); };
const done = () => setCurrentCountry('US');
const season = (crops) => ({ crops, weather: { label: 'normal' }, base: 100000, net: 20000, rng: new Random(1), herdBase: 0 });

const tests = {
  'subsidies of the day: nothing before the New Deal, the AAA in 1934, deficiency payments in 1950s Britain, today\'s CAP in France'() {
    const corn = [{ id: 'corn', acres: 100, base: 90000, price: 0.8, revenue: 72000 }];
    const us1920 = grown('US', 1920).state;
    assert.deepEqual(policyOfDay(us1920, us1920.farm, season(corn), 'us', 400), []);
    const us1934 = grown('US', 1934).state;
    assert.ok(policyOfDay(us1934, us1934.farm, season(corn), 'us', 400).some((l) => /AAA/.test(l.label)));
    const us2026 = grown('US', 2026).state;
    assert.equal(policyOfDay(us2026, us2026.farm, season(corn), 'us', 400), null, 'today: Farm.js\'s own scheme');
    const fr1950 = grown('FR', 1950).state;
    assert.deepEqual(policyOfDay(fr1950, fr1950.farm, season(corn), 'eu', 400), [], 'no CAP before 1962');
    const fr1975 = grown('FR', 1975).state;
    assert.ok(policyOfDay(fr1975, fr1975.farm, season(corn), 'eu', 400).some((l) => /intervention/.test(l.label)));
    const gb1955 = grown('GB', 1955).state;
    assert.ok(policyOfDay(gb1955, gb1955.farm, season([{ id: 'wheat', acres: 100, base: 42000, price: 0.9, revenue: 37800 }]), 'gb', 400).some((l) => /Deficiency payment/.test(l.label)));
    done();
  },
  'the Land War: an Irish tenant meets the Land League, and later buys the holding under the Ashbourne Act'() {
    const { engine, state } = grown('IE', 1880);
    state.farm.leased = 40;
    tick(engine, state);
    answer(engine, state, 'farmBiz.landWar', 'strike');
    assert.ok(logged(state, /held the rent|battering ram/));
    const later = grown('IE', 1888);
    later.state.farm.leased = 40;
    later.state.farmBiz = { seen: { landWar: 1880, fairRent: 1882 }, fairRent: 1882 };
    let p;
    for (let i = 0; i < 40 && !p; i++) { later.state.world.seed = 200 + i; delete later.state.farmBiz.seen.ashbourne; tick(later.engine, later.state); p = later.state.prompts.find((x) => x.type === 'farmBiz.ashbourne'); }
    assert.ok(p, 'offered the purchase');
    later.engine.resolvePrompt(p.id, 'buy');
    assert.equal(later.state.farm.leased, 0);
    assert.ok(later.state.farm.acres >= 40);
    assert.equal(later.state.farmBiz.annuity.until, 1888 + 49);
    assert.match(farmBusinessCard(later.state), /Land annuity/);
    done();
  },
  'the penny auction: Iowa, 1932, the neighbours hand the farm back'() {
    const { engine, state } = grown('US', 1932, { regionId: 'decorah' });
    Object.assign(state.farm, { acres: 160, valuePerAcre: 3000, loan: { balance: 300000, payment: 28000, rate: 0.07 } });
    state.finances.cash = -5000;
    tick(engine, state);
    const p = state.prompts.find((x) => x.type === 'farmBiz.foreclose');
    assert.ok(p, 'a foreclosure notice');
    assert.ok(p.options.some((o) => o.id === 'penny'));
    engine.resolvePrompt(p.id, 'penny');
    assert.equal(state.farm.loan, null);
    assert.equal(state.farm.acres, 160);
    done();
  },
  'the Milk Marketing Board pools a bad year\'s milk price; it is gone after 1994'() {
    const { engine, state } = grown('GB', 1950);
    Object.assign(state.farm, { acres: 100, valuePerAcre: 2000, herd: { kind: 'dairy', head: 60 }, parlour: 60 });
    state.farm.prices.dairy = 0.8;
    state.farmBiz = { seen: { gb1947: 1947, landArmy: 1940 } };
    assert.ok(boardsAt(state).some(([id]) => id === 'mmb'));
    const before = state.finances.cash;
    tick(engine, state);
    assert.ok(state.finances.cash > before, 'a pool payment');
    assert.ok(logged(state, /Milk Marketing Board/));
    const late = grown('GB', 2000).state;
    assert.ok(!boardsAt(late).some(([id]) => id === 'mmb'));
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); done(); }
}
if (failed) process.exit(1);
