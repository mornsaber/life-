/**
 * Money shocks lived (economy/MoneyShocks.js): runs on uninsured banks, the corralito, the Cyprus
 * bail-in, Black Monday, wages in a hyperinflation and savings in years of high inflation.
 *
 *   node tests/moneyshocks.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { MoneyShocksModule, depositsInsured, highHere, HIGHS, REFORMS } from '../src/modules/economy/MoneyShocks.js';
import { HYPERS } from '../src/modules/economy/MoneyOfTheDay.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life whose current year is `year`, with a clean slate of prompts. */
function at(countryId, year, { age = 40, cash = 100000, seed = 1 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'male', economy: 'historical', countryId, startYear: year - age });
  state.character.age = age;
  state.prompts = [];
  state.finances.cash = cash;
  return { engine, state, ctx: engine.context(), tick: () => MoneyShocksModule.onAgeUp(engine.context()) };
}
const answer = (engine, state, type, id) => { const p = state.prompts.find((x) => x.type === type); assert.ok(p, `asked ${type}`); engine.resolvePrompt(p.id, id); };
const logged = (state, re) => state.log.some((y) => y.entries.some((e) => re.test(e.text)));

const tests = {
  'deposit insurance by country and year'() {
    assert.equal(depositsInsured(at('US', 1933).state), false);
    assert.equal(depositsInsured(at('US', 1934).state), true);
    assert.equal(depositsInsured(at('GB', 1981).state), false);
    assert.equal(depositsInsured(at('GB', 1990).state), true);
  },
  'a run on an uninsured bank asks; an insured one never does'() {
    const safe = at('US', 1960);
    for (let i = 0; i < 20; i++) { safe.state.economy.cause = { id: 'financial', since: i }; safe.tick(); }
    assert.ok(!safe.state.prompts.some((p) => p.type === 'moneyShocks.bankRun'));
    const { engine, state, tick } = at('US', 1907);
    for (let i = 0; i < 30 && !state.prompts.some((p) => p.type === 'moneyShocks.bankRun'); i++) { state.economy.cause = { id: 'financial', since: i }; tick(); }
    const p = state.prompts.find((x) => x.type === 'moneyShocks.bankRun');
    assert.match(p.text, /Knickerbocker/);
    const before = state.finances.cash;
    engine.resolvePrompt(p.id, 'trust');
    assert.ok(state.finances.cash <= before && state.finances.cash >= before * 0.4);
  },
  'the corralito: dollars left in the bank are pesified at a loss'() {
    const leave = at('AR', 2001);
    leave.tick();
    answer(leave.engine, leave.state, 'moneyShocks.corralito', 'leave');
    leave.state.character.age += 1;
    const before = leave.state.finances.cash;
    leave.tick();
    assert.ok(leave.state.finances.cash < before * 0.6, `${leave.state.finances.cash} of ${before}`);
    const out = at('AR', 2001, { seed: 4 });
    out.tick();
    answer(out.engine, out.state, 'moneyShocks.corralito', 'out');
    out.state.character.age += 1;
    const kept = out.state.finances.cash;
    out.tick();
    assert.equal(out.state.finances.cash, kept);
  },
  'the Cyprus bail-in takes from deposits over the limit only'() {
    const small = at('CY', 2013, { cash: 20000 });
    small.tick();
    assert.equal(small.state.finances.cash, 20000);
    const big = at('CY', 2013);
    big.state.finances.cash = big.ctx.today(500000);
    big.tick();
    assert.ok(big.state.finances.cash < big.ctx.today(500000) && big.state.finances.cash > big.ctx.today(130000));
  },
  'Black Monday: holding through it on Wall Street came back'() {
    const { engine, state, tick } = at('US', 1987);
    state.investing.holdings.index = { value: 50000, basis: 40000, lastBuyAge: 30 };
    tick();
    answer(engine, state, 'moneyShocks.blackMonday', 'hold');
    assert.ok(Math.abs(state.investing.holdings.index.value - 50000) < 50);
    const nz = at('NZ', 1987);
    nz.state.investing.holdings.index = { value: 50000, basis: 40000, lastBuyAge: 30 };
    nz.tick();
    answer(nz.engine, nz.state, 'moneyShocks.blackMonday', 'hold');
    assert.ok(nz.state.investing.holdings.index.value < 30000);
  },
  'hyperinflation: pay is eaten unless you spend it at once; the new money arrives'() {
    const run = (choice) => {
      const { engine, state, tick } = at('DE', 1923, { cash: 50000 });
      const job = state.career.job;
      state.career.job = { ...(job ?? {}), professionId: job?.professionId ?? 'clerk', salary: 20000 };
      tick();
      answer(engine, state, 'moneyShocks.payday', choice);
      state.prompts = [];
      const before = state.finances.cash;
      state.moneyShocks.done['reform.weimar'] = undefined;
      tick();
      return { lost: before - state.finances.cash, state };
    };
    const fast = run('run');
    const slow = run('nothing');
    assert.ok(fast.lost < slow.lost, `${fast.lost} < ${slow.lost}`);
    assert.ok(logged(slow.state, /Rentenmark/));
    assert.ok(HYPERS.every((h) => REFORMS[h.id]), 'every hyperinflation has its ending');
  },
  'high inflation: dollars keep savings, local money loses them'() {
    assert.equal(highHere(at('IL', 1975).state), null);
    assert.equal(highHere(at('AR', 1989).state), null, 'a hyperinflation year is MoneyOfTheDay\'s');
    const lost = (choice) => {
      const { engine, state, tick } = at('IL', 1982);
      tick();
      answer(engine, state, 'moneyShocks.high', choice);
      const before = state.finances.cash;
      tick();
      return before - state.finances.cash;
    };
    assert.ok(lost('dollars') < lost('local'));
    assert.ok(HIGHS.every((h) => h.years[0] <= h.years[1] && h.text));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
