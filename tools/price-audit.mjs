/**
 * Prices that ignore their era or country: the year's spending by source (rent, fees, dues,
 * premiums, upkeep, fines), as a share of a typical wage there and then, in a poor year (and a
 * poor country) against a rich one. A cost that is a fair share of pay today but swallows a 1930
 * wage (or an Indian one) is a fixed modern price that was never scaled.
 *
 *   node tools/price-audit.mjs [--quick] [--strict]
 */
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { wageScale } from '../src/modules/economy/EraEconomy.js';

// Every cost charged, whatever its ledger line: wrap the context's spend.
let spent = [];
const context = Engine.prototype.context;
Engine.prototype.context = function (...a) {
  const ctx = context.apply(this, a);
  const spend = ctx.spend;
  ctx.spend = (amount, reason, ...rest) => { spent.push([amount, reason]); return spend.call(ctx, amount, reason, ...rest); };
  return ctx;
};
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const args = process.argv.slice(2);
const quick = args.includes('--quick');
const verbose = args.includes('--verbose');
// What a typical full-time wage is today in America, before the era and country scale it.
const TYPICAL_WAGE = 55000;
// Costs a person chooses in the ledger by name (a house, a car, a holiday, a gift): their price is
// the player's choice, not a fixed fee; and taxes, which follow income by design.
const CHOSEN = /^(Bought|Purchase|Down payment|Gift|Holiday|Vacation|Trip|Wedding|Donation|Investment|Deposit|Tax|Income tax|Payroll|Savings|Transfer|Loan repayment|Mortgage|Moneylender|Investing in)/i;

/** Spending by source over some adult years in a life, each as a share of the typical wage then and there. */
function shares(cc, year, seed) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 26, gender: seed % 2 ? 'male' : 'female' });
  const out = {};
  const rng = new Random(seed * 7 + 1);
  for (let i = 0; i < 26 + (quick ? 8 : 16); i++) {
    state.stats.health = 95;
    spent = [];
    // Answer what the year asks, at random: the costs live behind the choices.
    for (let k = 0; k < 6 && state.prompts.length; k++) {
      const p = state.prompts[0];
      const opt = p.options?.length ? rng.pick(p.options).id : null;
      try { if (!engine.resolvePrompt(p.id, opt)) state.prompts.shift(); } catch { state.prompts.shift(); }
    }
    state.prompts = [];
    try { engine.ageUp(); } catch { return out; }
    if (state.character.age < 22) continue;
    const wage = TYPICAL_WAGE * wageScale(state);
    for (const [amount, reason] of spent) {
      if (!(amount > 0)) continue;
      const src = String(reason ?? '').replace(/ — .*$/, '').replace(/\d[\d,.]*/g, '#').trim();
      // Shares of someone's income, not prices: a spouse's own spending, wages sent home.
      if (!src || CHOSEN.test(src) || /personal spending$|^Sent home|^Deferred pay/.test(src)) continue;
      (out[src] ??= []).push(amount / wage);
    }
  }
  return out;
}
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const merge = (rows) => { const o = {}; for (const r of rows) for (const [k, v] of Object.entries(r)) (o[k] ??= []).push(...v); return o; };

const pairs = [['US', 1935, 'US', 2015], ['IN', 2015, 'US', 2015], ['GB', 1925, 'GB', 2015]];
const seeds = quick ? [3, 8, 21] : [3, 8, 21, 34, 55, 89];
const flags = [];
let sources = 0;
for (const [pcc, py, rcc, ry] of pairs) {
  const poor = merge(seeds.map((s) => shares(pcc, py, s)));
  const rich = merge(seeds.map((s) => shares(rcc, ry, s)));
  for (const [src, xs] of Object.entries(poor)) {
    sources += 1;
    const ma = mean(xs); const mb = rich[src] ? mean(rich[src]) : null;
    if (verbose) console.log(`  ${pcc} ${py} · ${src}: ${Math.round(ma * 100)}%${mb != null ? ` vs ${Math.round(mb * 100)}%` : ''}`);
    // Flag: a cost over a fifth of a year's wage in the poor setting, and over two and a half times its share in the rich one.
    if (ma > 0.2 && (mb == null ? ma > 0.6 : ma > mb * 2.5)) flags.push(`"${src}" is ${Math.round(ma * 100)}% of a typical wage in ${pcc} ${py}${mb != null ? ` but ${Math.round(mb * 100)}% in ${rcc} ${ry}` : ''}`);
  }
}
for (const f of flags) console.log('  ' + f);
console.log(`${sources} costs × ${pairs.length} comparisons, ${flags.length} flags.`);
if (args.includes('--strict') && flags.length) process.exit(1);
