/**
 * The stock market in its era and country (investing/Exchanges.js, MarketHistory.js): exchanges
 * that opened, shut and reopened, the index and fund of the day, dated crashes, no manias where
 * no exchange existed.
 *
 *   node tests/stockmarketeras.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { exchangeAt, indexAt, fundAt, regulatorAt, investorRoute, marketYear, assetNameHere } from '../src/modules/investing/Exchanges.js';
import { companyDef } from '../src/modules/investing/StockMarket.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, startYear, seed = 4) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear });
  return { engine, state };
}
const ageTo = (engine, state, year, each) => { while (state.character.birthYear + state.character.age < year && state.character.alive) { state.prompts = []; state.stats.health = 90; each?.(state); engine.ageUp(); } state.prompts = []; };
const lines = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text));

const tests = {
  'exchanges open, shut and reopen on their dates'() {
    assert.equal(exchangeAt('KE', 1900), null, 'no Nairobi exchange before 1954');
    assert.match(exchangeAt('KE', 1960).name, /Nairobi Stock Exchange/);
    assert.equal(exchangeAt('JP', 1947), null, 'Tokyo shut 1945–49');
    assert.match(exchangeAt('JP', 1950).name, /Tokyo Stock Exchange/);
    assert.equal(exchangeAt('CN', 1970), null, 'no Shanghai exchange 1949–90');
    assert.match(exchangeAt('CN', 1925).name, /Shanghai/);
    assert.equal(exchangeAt('RU', 1950), null);
    assert.match(exchangeAt('DE', 1900).name, /Berlin/);
    assert.match(exchangeAt('US', 1850).name, /New York Stock & Exchange Board/);
  },
  'the index, the fund and the regulator of the day'() {
    assert.equal(indexAt('GB', 1970), 'FT 30');
    assert.equal(indexAt('GB', 1995), 'FTSE 100');
    assert.equal(indexAt('US', 1900), 'Dow Jones Industrial Average');
    assert.equal(indexAt('US', 1880), null);
    assert.equal(fundAt('US', 1920), null, 'no mutual funds before 1924');
    assert.equal(fundAt('US', 1950), 'Mutual fund');
    assert.equal(fundAt('GB', 1950), 'Unit trust');
    assert.equal(regulatorAt('US', 1930), 'the state securities commissioner (the blue-sky laws)');
    assert.equal(regulatorAt('US', 1940), 'the SEC');
    assert.match(investorRoute('US', 1927), /margin/);
    assert.match(investorRoute('US', 1900), /bucket shop/);
    assert.equal(marketYear('KE', 1929).length, 0, 'no Wall Street Crash on an exchange that did not exist');
    assert.ok(marketYear('JP', 1990).some((m) => /Nikkei/.test(m.text)));
  },
  'fund names follow the era, company names the country'() {
    const s = { character: { countryId: 'US', birthYear: 1920, age: 30 } };
    assert.equal(assetNameHere(s, 'index', 'S&P 500 Index Fund'), 'Mutual fund');
    s.character.birthYear = 1960;
    assert.equal(assetNameHere(s, 'index', 'S&P 500 Index Fund'), 'S&P 500 index fund');
    setCurrentCountry('JP');
    try { assert.match(companyDef('meridian').name, /K\.K\.$/); } finally { setCurrentCountry('US'); }
    assert.ok(!/K\.K\./.test(companyDef('meridian').name));
  },
  'no manias or share issues in Kenya before it had an exchange'() {
    const { engine, state } = life('KE', 1878);
    setCurrentCountry('KE');
    try {
      ageTo(engine, state, 1905, (st) => { st.finances.cash = Math.max(st.finances.cash, 50000); });
      const bad = lines(state).filter((t) => /mania|bubble burst|Flotation|New issue|IPO/.test(t));
      assert.deepEqual(bad, []);
    } finally { setCurrentCountry('US'); }
  },
  'an investor in 1929 New York lives through the Crash'() {
    const { engine, state } = life('US', 1890, 5);
    ageTo(engine, state, 1928);
    state.investing.holdings.index = { value: 20000, basis: 20000, lastBuyAge: state.character.age };
    state.prompts = [];
    engine.ageUp();
    assert.equal(state.character.birthYear + state.character.age, 1929);
    assert.ok(lines(state).some((t) => /Wall Street Crash/.test(t)), 'the Crash is in the log');
    assert.ok(state.economy.returns.index <= -0.3, `the year's market fell: ${state.economy.returns.index}`);
    const html = VIEWS.money(state);
    assert.match(html, /New York Stock Exchange/, 'the market card names the exchange');
    assert.match(html, /Dow Jones/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
