/**
 * Housing markets by country (realestate/HousingMarkets.js): real price cycles, the rates and
 * loans of their day, negative equity, recourse, MIRAS and the Bausparvertrag.
 *
 *   node tests/housingmarkets.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { HousingMarketsModule } from '../src/modules/realestate/HousingMarkets.js';
import { pathRate, PRICE_PATHS, pathLevel } from '../src/modules/realestate/HousingMarketsData.js';
import { loansFor, quote, foreclose, refinance, LOAN_TYPES } from '../src/modules/realestate/MortgageSystem.js';
import { housingMarketCard } from '../src/ui/views/HousingMarketCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function at(countryId, year, regionId, age = 35) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, economy: 'historical' });
  state.character.age = age;
  if (regionId) state.character.regionId = regionId;
  state.housing.properties = [];
  state.prompts = [];
  state.housingMarkets = { seen: {}, log: [], saver: {} };
  return { engine, state, ctx: engine.context() };
}
const year = (ctx) => HousingMarketsModule.onAgeUp(ctx);
const texts = (s) => s.housingMarkets.log.map((e) => e.text).join(' | ');
const home = (state, value, balance, type = 'conv30', extra = {}) => {
  const p = { id: 'p1', type: 'family', typeName: 'House', regionId: state.character.regionId, value, purchasePrice: value, purchaseAge: 30, condition: 80, use: 'primary', tenants: [], mortgage: { type, rate: 0.06, balance, payment: 20000, mip: 0, yearsLeft: 25, termYears: 30, delinquent: 0, armResetIn: null, ...extra } };
  state.housing.properties.push(p);
  return p;
};

const tests = {
  'mortgage rates of their day: 16.6% in the US in 1981, 15% in Britain in 1990'() {
    assert.ok(pathRate('US', 1981) > 0.16);
    assert.ok(pathRate('GB', 1990) >= 0.15);
    assert.ok(pathRate('JP', 2016) < 0.02);
    const { state, ctx } = at('US', 1981, 'midcity');
    year(ctx);
    assert.ok(Math.abs(state.housing.rates.base - 0.166) < 0.001, `base ${state.housing.rates.base}`);
  },
  'the subprime crash: Las Vegas falls further than the country'() {
    const seg = PRICE_PATHS.US[2];
    const fall = (id) => pathLevel(seg, id, 2011) / pathLevel(seg, id, 2006);
    assert.ok(fall('lasvegas') < fall('midcity'), 'sand states fell hardest');
    assert.ok(fall('midcity') < 0.75);
    const { state, ctx } = at('US', 2007, 'lasvegas');
    year(ctx);
    const before = state.housing.market.lasvegas;
    const p = home(state, 300000, 280000);
    state.character.age += 1;
    year(ctx);
    assert.ok(state.housing.market.lasvegas < before * 0.9, 'prices fell in 2008');
    assert.ok(p.value < 300000);
  },
  'loans of their day: the FHA\'s first 20-year terms, subprime 2/28s in 2005 and not in 2010'() {
    const a = at('US', 1935, 'midcity');
    const fha = quote(a.state, 5000, 'fha');
    assert.equal(fha.years, 20);
    assert.match(fha.name, /FHA-insured/);
    assert.ok(loansFor('family', at('US', 2005, 'midcity').state).includes('subprime'));
    assert.ok(!loansFor('family', at('US', 2010, 'midcity').state).includes('subprime'));
  },
  'Britain: a building society loan in 1930 and 1975 (queue for savers), fixes and 125% in 2005'() {
    assert.deepEqual(loansFor('family', at('GB', 1930, 'london').state).slice(0, 1), ['GB_bsoc']);
    const b = at('GB', 1975, 'london');
    assert.deepEqual(loansFor('family', b.state), ['GB_bsoc']);
    b.state.finances.cash = 1e7;
    assert.match(quote(b.state, 20000, 'GB_bsoc').reason ?? '', /own savers/);
    HousingMarketsModule.actions.save(b.ctx);
    b.state.character.age += 1;
    assert.doesNotMatch(quote(b.state, 20000, 'GB_bsoc').reason ?? '', /own savers/);
    const c = loansFor('family', at('GB', 2005, 'london').state);
    assert.ok(c.includes('GB_fix2') && c.includes('GB_together') && !c.includes('GB_bsoc'));
    setCurrentCountry('US');
  },
  'MIRAS pays relief in 1990 and not in 2001'() {
    const a = at('GB', 1990, 'manchester');
    home(a.state, 100000, 60000, 'GB_bsoc');
    const cash = a.state.finances.cash;
    year(a.ctx);
    assert.ok(a.state.finances.cash > cash);
    assert.match(texts(a.state), /MIRAS/);
    const b = at('GB', 2001, 'manchester');
    home(b.state, 100000, 60000, 'GB_fix2');
    year(b.ctx);
    assert.doesNotMatch(texts(b.state), /MIRAS/);
    setCurrentCountry('US');
  },
  'Germany: the Bauspar loan waits seven years after signing'() {
    const { state, ctx } = at('DE', 2000, 'berlin');
    assert.match(quote(state, 100000, 'DE_bauspar').reason, /Bausparvertrag/);
    HousingMarketsModule.actions.save(ctx);
    state.character.age += 3;
    assert.match(quote(state, 100000, 'DE_bauspar').reason, /allotted in 4 more years/);
    setCurrentCountry('US');
  },
  'China: no mortgages before 1998; the work unit sells you your flat'() {
    assert.deepEqual(loansFor('family', at('CN', 1990, 'beijing').state), []);
    const { state, ctx } = at('CN', 1998, 'beijing');
    state.housing.rental = { tier: 'apartment', rent: 100, leaseYearsLeft: 1, regionId: 'beijing' };
    year(ctx);
    const p = state.prompts.find((x) => x.type === 'housingMarkets.danwei');
    assert.ok(p, 'the reform prompt');
    HousingMarketsModule.resolvers.danwei(ctx, {}, 'buy');
    assert.ok(state.housing.listings[0].danwei);
    assert.ok(loansFor('family', state).includes('CN_bank'));
    setCurrentCountry('US');
  },
  'negative equity is named, blocks a refinance, and Spain\'s lenders pursue the shortfall'() {
    const { state, ctx } = at('ES', 2012, 'madrid');
    const p = home(state, 100000, 150000, 'ES_euribor');
    year(ctx);
    assert.match(texts(state), /worth .* you owe/);
    refinance(ctx, p);
    assert.equal(p.mortgage.type, 'ES_euribor', 'no refinance underwater');
    const loans = state.finances.loans ?? 0;
    foreclose(ctx, p);
    assert.ok(state.finances.loans > loans, 'the shortfall is still owed');
    assert.ok(LOAN_TYPES.ES_euribor.variable);
    setCurrentCountry('US');
  },
  'the market card shows the rate and the rules'() {
    const { state, ctx } = at('GB', 1990, 'london');
    year(ctx);
    const html = housingMarketCard(state);
    assert.match(html, /The Housing Market/);
    assert.match(html, /MIRAS/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
  setCurrentCountry('US');
}
if (failed) process.exit(1);
