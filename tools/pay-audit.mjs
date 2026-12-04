/**
 * Pay that ignores its era or country: for every career, the year's earnings besides the salary
 * itself (overtime, allowances, bonuses, assignment pay), as a share of the salary, in a poor year
 * (and a poor country) against a rich one. A source that is a fair share of pay today but dwarfs a
 * 1930 salary (or an Indian one) is a fixed modern amount that was never scaled.
 *
 *   node tools/pay-audit.mjs [--quick] [--strict]
 */
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSION_LIST, getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const args = process.argv.slice(2);
const quick = args.includes('--quick');

function adult(cc, year) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(17), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 30, gender: 'male' });
  for (let i = 0; i < 30; i++) { state.prompts = []; state.stats.health = 95; engine.ageUp(); }
  return JSON.stringify(state);
}
/** Earnings by source over a few years in this job, each as a share of that year's salary. */
function shares(base, cc, pid) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = JSON.parse(base);
  engine.store.state = state;
  engine.hydrate(state);
  const p = getProfession(pid);
  const level = p.levels[Math.min(1, p.levels.length - 1)];
  const ctx = engine.context();
  try { hire(ctx, { professionId: pid, levelId: level.id, employer: createEmployer(new Random(3), state, p, state.character.regionId) }); } catch { return null; }
  if (state.career.job?.professionId !== pid) return null;
  const out = {};
  for (let i = 0; i < (quick ? 2 : 4); i++) {
    state.prompts = []; state.stats.health = 95;
    try { engine.ageUp(); } catch { return out; }
    const salary = state.career.job?.salary;
    if (!salary || state.career.job?.professionId !== pid) break;
    for (const e of state.finances.lastLedger?.income ?? []) {
      const src = String(e.source ?? e.reason ?? '').replace(/ — .*$/, '').replace(/\d[\d,]*/g, '#');
      // Cruise tips come from the passengers, at the passengers' rates, whatever the crew's home economy.
      if (/^Cruise gratuities/.test(src) && cc !== 'US') continue;
      if (/^Salary|^Commissions|^Wages|Military pay|Severance|Interest|Dividend|Sale|Social Security|Pension|Gift|Inheritance|Refund|Rent/i.test(src)) continue;
      (out[src] ??= []).push(e.amount / salary);
    }
  }
  return out;
}
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

const pairs = [['US', 1930, 'US', 2015], ['IN', 2015, 'US', 2015]];
const flags = [];
const pids = PROFESSION_LIST.map((p) => p.id).filter((id) => !quick || PROFESSION_LIST.findIndex((p) => p.id === id) % 3 === 0);
for (const [pcc, py, rcc, ry] of pairs) {
  const poor = adult(pcc, py); const rich = adult(rcc, ry);
  for (const pid of pids) {
    const a = shares(poor, pcc, pid); const b = shares(rich, rcc, pid);
    if (!a || !b) continue;
    for (const [src, xs] of Object.entries(a)) {
      const ma = mean(xs); const mb = b[src] ? mean(b[src]) : null;
      // Flag: in the poor setting the source is over half the salary, and over twice its share in the rich one.
      if (ma > 0.2 && (mb == null ? ma > 0.6 : ma > mb * 2.2)) flags.push(`${pid} · "${src}" is ${Math.round(ma * 100)}% of salary in ${pcc} ${py}${mb != null ? ` but ${Math.round(mb * 100)}% in ${rcc} ${ry}` : ''}`);
    }
  }
}
for (const f of flags) console.log('  ' + f);
console.log(`${pids.length} careers × ${pairs.length} comparisons, ${flags.length} flags.`);
if (args.includes('--strict') && flags.length) process.exit(1);
