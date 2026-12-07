/**
 * Money audit: can an ordinary life make ends meet? Plays lives in many places, eras and
 * standings, with a plain job from 18 (the commonest work of the day), and reports what a player
 * would feel: cash at 30, 45 and 60, how many years were spent in debt, and whether the bare cost
 * of living outran the wage. A scenario where most lives sink into debt they can never clear is
 * "impossible" and flagged.
 *
 *   node tools/money-audit.mjs [lives=8] [--strict]
 */
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { eraWorkBlock, eraHidden } from '../src/modules/world/Eras.js';

const FIRST = process.argv.includes('--first');
const N = Number(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 8);
const STRICT = process.argv.includes('--strict');
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** [label, country, birth year, ancestry, job ids to try in order] */
const SCENARIOS = [
  ['US 1950 white', 'US', 1950, 'white', ['retail', 'manufacturing']],
  ['US 1930 Black (South)', 'US', 1930, 'black', ['agriculture', 'manufacturing', 'retail'], 'atlanta'],
  ['US 1990', 'US', 1990, undefined, ['retail']],
  ['GB 1900', 'GB', 1900, 'white', ['manufacturing', 'retail', 'agriculture']],
  ['GB 1950 Caribbean', 'GB', 1950, 'black', ['manufacturing', 'retail']],
  ['ZA 1940 Black', 'ZA', 1940, 'black', ['agriculture', 'manufacturing', 'retail']],
  ['ZA 1940 white', 'ZA', 1940, 'white', ['manufacturing', 'retail']],
  ['IN 1880', 'IN', 1880, undefined, ['agriculture', 'retail']],
  ['IN 1970', 'IN', 1970, undefined, ['agriculture', 'retail']],
  ['KE 1930 African', 'KE', 1930, 'black', ['agriculture', 'retail']],
  ['DZ 1920 sujet', 'DZ', 1920, undefined, ['agriculture', 'retail']],
  ['NG 1980', 'NG', 1980, undefined, ['agriculture', 'retail']],
  ['BR 1950 preto', 'BR', 1950, 'black', ['agriculture', 'retail']],
  ['AU 1930 Aboriginal', 'AU', 1930, 'indigenous', ['agriculture']],
  ['RU 1950', 'RU', 1950, undefined, ['manufacturing', 'agriculture']],
  ['MX 1960', 'MX', 1960, undefined, ['agriculture', 'retail']],
  ['JP 1960', 'JP', 1960, undefined, ['manufacturing', 'retail']],
  ['HT 1990', 'HT', 1990, undefined, ['agriculture', 'retail']],
  ['BD 1990', 'BD', 1990, undefined, ['agriculture', 'retail']],
  ['DE 1900', 'DE', 1900, undefined, ['manufacturing', 'agriculture']],
];

function takeJob(e, s, ids, seed) {
  for (const id of ids) {
    const p = PROFESSIONS[id];
    if (!p || eraHidden(s, p) || eraWorkBlock(s, p)) continue;
    try { if (hire(e.context(), { professionId: id, levelId: p.levels[0].id, employer: createEmployer(new Random(seed), s, p, s.character.regionId) }) && s.career.job) return id; } catch { /* the rules of the day */ }
  }
  return null;
}

const rows = [];
let flagged = 0;
for (const [label, cc, born, ancestry, jobs, region] of SCENARIOS) {
  const res = [];
  for (let i = 0; i < N; i++) {
    const e = new Engine({ store: new Store(memory()), rng: new Random(9000 + i * 31), modules: MODULES });
    const s = e.newLife({ countryId: cc, startYear: born, gender: i % 2 ? 'male' : 'female' });
    if (ancestry) s.character.ancestry = ancestry;
    if (region) s.character.regionId = region;
    const pickRng = new Random(77 + i * 13);
    const r = { cash: {}, debtYears: 0, years: 0, job: null, gross: [], living: [], idle: 0, spend: {}, happy: [], peak: 0 };
    while (s.character.alive && s.character.age < 60) {
      // Take whatever the year offers (the first, safest option), and keep a job.
      for (let k = 0; k < 12 && s.prompts.length; k++) {
        const q = s.prompts[0];
        // A player who chooses as people do: any open option, a risky one now and then (--first: always the first safe one).
        const open = q.options.filter((x) => !x.disabled);
        const safe = open.filter((x) => x.tone !== 'danger');
        const o = FIRST ? (safe[0] ?? q.options[0]) : (pickRng.chance(0.15) && open.length ? pickRng.pick(open) : safe.length ? pickRng.pick(safe) : q.options[0]);
        try { e.resolvePrompt(q.id, o.id); } catch { /* */ }
        if (s.prompts[0] === q) s.prompts.shift();
      }
      if (s.character.age >= 18 && !s.career.job && !s.legal?.incarceration && !s.bondage?.status) { const got = takeJob(e, s, jobs, 4 + i + s.character.age); r.job ??= got; }
      s.stats.health = Math.max(s.stats.health, 40);
      e.ageUp();
      if (s.character.age >= 20) {
        r.years += 1;
        if (s.finances.cash < 0) r.debtYears += 1;
        const ly = s.finances.lastYear ?? {};
        if (ly.gross != null) r.gross.push(ly.gross);
        if (ly.living != null) r.living.push(ly.living);
        if (!s.career.job) r.idle += 1;
        r.happy.push(s.stats.happiness);
        const lv = PROFESSIONS[s.career.job?.professionId]?.levels ?? [];
        if (lv.length) r.peak = Math.max(r.peak, (lv.findIndex((l) => l.id === s.career.job.levelId) + 1) / lv.length);
        for (const x of s.finances.lastLedger?.expenses ?? []) { const k = String(x.reason).replace(/\d[\d,.]*/g, '#').slice(0, 40); r.spend[k] = (r.spend[k] ?? 0) + x.amount; }
      }
      for (const a of [30, 45, 60]) if (s.character.age === a) r.cash[a] = Math.round(s.finances.cash);
    }
    res.push(r);
  }
  const med = (xs) => { const v = xs.filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
  const debtShare = res.reduce((a, r) => a + r.debtYears / Math.max(1, r.years), 0) / res.length;
  const sunk = res.filter((r) => (r.cash[45] ?? 0) < 0 && (r.cash[60] ?? r.cash[45] ?? 0) < (r.cash[45] ?? 0)).length / res.length;
  const ratio = med(res.map((r) => (r.gross.length ? r.living.reduce((a, b) => a + b, 0) / Math.max(1, r.gross.reduce((a, b) => a + b, 0)) : null)));
  const bad = sunk >= 0.5 || debtShare >= 0.6;
  if (bad) flagged += 1;
  const idle = res.reduce((a, r) => a + r.idle / Math.max(1, r.years), 0) / res.length;
  const spend = {};
  for (const r of res) for (const [k, v] of Object.entries(r.spend)) spend[k] = (spend[k] ?? 0) + v;
  const grossAll = res.reduce((a, r) => a + r.gross.reduce((x, y) => x + y, 0), 0) || 1;
  const top = Object.entries(spend).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${(v / grossAll * 100).toFixed(0)}%`).join('; ');
  rows.push(`${bad ? '✘' : '✔'} ${label.padEnd(24)} cash@30 ${String(med(res.map((r) => r.cash[30]))).padStart(9)}  @45 ${String(med(res.map((r) => r.cash[45]))).padStart(9)}  @60 ${String(med(res.map((r) => r.cash[60]))).padStart(9)}  years in debt ${(debtShare * 100).toFixed(0).padStart(3)}%  sinking ${(sunk * 100).toFixed(0).padStart(3)}%  living/gross ${ratio == null ? '  -' : ratio.toFixed(2)}  job ${res.map((r) => r.job ?? '-').filter((v, k, a) => a.indexOf(v) === k).join('/')}  idle ${(idle * 100).toFixed(0)}%  happy ${Math.round(res.reduce((a, r) => a + r.happy.reduce((x, y) => x + y, 0) / Math.max(1, r.happy.length), 0) / res.length)}  peak ${Math.round(med(res.map((r) => r.peak)) * 100)}%${bad || process.argv.includes('--why') ? `\n      biggest outgoings (share of all income): ${top}` : ''}`);
}
console.log(rows.join('\n'));
console.log(`\n${flagged} of ${SCENARIOS.length} scenarios where an ordinary life can't make ends meet.`);
if (STRICT && flagged) process.exit(1);
