// A rank sheet of every country's career fire service, as the game draws it: for each country and
// year, the fire ladder's titles of the day with their insignia and breast badge, plus a check of each
// drawing (empty, NaN, outside its viewBox). Writes one HTML page and, with --shots, PNGs.
//
//   node tools/fire-sheet.mjs [--out DIR] [--shots] [CC ...] [--years=1900,1960,...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setEraYear, PRESENT, periodText, periodTitle } from '../src/modules/world/Eras.js';
import { getProfession, professionsFor } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { jobInsignia, serviceBadge } from '../src/ui/Insignia.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { localAgency } from '../src/modules/world/LocalAgencies.js';
import { checkSvg } from './svg-check.mjs';

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const OUT = outAt >= 0 ? args[outAt + 1] : 'fire-sheets';
const named = args.filter((a, i) => /^[A-Z]{2}$/.test(a) && args[i - 1] !== '--out');
const YEARS = (args.find((a) => a.startsWith('--years='))?.slice(8) ?? `1900,1950,1990,${PRESENT}`).split(',').map(Number);
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The fire ladder's rungs (operational, lowest first) as a player in this country and year would see them. */
export function fireSheet(cc, y) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(y), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: y, gender: 'male' });
  state.character.birthYear = y - 30; state.character.age = 30; state.prompts = [];
  setEraYear(y);
  const p = professionsFor(state).find((x) => x.id === 'fire') ?? getProfession('fire');
  if (!p) return null;
  const rows = [];
  for (const l of p.levels.filter((x) => x.track !== 'ic')) {
    state.career.job = null;
    let ok = null;
    try { ok = hire(engine.context(), { professionId: 'fire', levelId: l.id, employer: createEmployer(new Random(7), state, p, state.character.regionId) }); } catch { ok = null; }
    const job = state.career.job;
    if (!ok || !job) continue;
    setEraYear(y);
    let ins = ''; let badge = '';
    try { ins = jobInsignia(job, p, cc) || ''; } catch (e) { ins = `ERR ${e.message}`; }
    try { badge = serviceBadge(job, p, cc)?.svg ?? ''; } catch (e) { badge = `ERR ${e.message}`; }
    rows.push({ id: l.id, title: periodText(periodTitle(job.title)), employer: periodText(job.employer?.name ?? ''), ins, badge, problems: [...checkSvg(ins, 'insignia'), ...checkSvg(badge, 'badge')] });
  }
  setEraYear(null);
  return rows;
}

const CSS = `body{background:#151a26;color:#dde;font:11px Arial,sans-serif;margin:10px;width:1560px}
h2{font-size:15px;background:#2a3350;padding:3px 8px;margin:12px 0 4px}h3{font-size:11px;margin:4px 0 2px;color:#f0c040}
.row{display:flex;flex-wrap:wrap;gap:4px}.c{width:118px;background:#1e2536;border-radius:6px;padding:3px;text-align:center}
.c.bad{outline:2px solid #e33}.ib{min-height:44px;display:flex;gap:3px;justify-content:center;align-items:center;background:#2c3446;border-radius:4px}
.ib svg{height:46px;width:auto;max-width:64px}.t{font-size:10px;line-height:1.15;overflow-wrap:anywhere}.p{color:#f66;font-size:9px}`;

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(OUT, { recursive: true });
  const nations = named.length ? named : Object.keys(COUNTRIES).filter((cc) => localAgency(cc, 'fire') !== null);
  let body = ''; let problems = 0;
  for (const cc of nations) {
    body += `<h2>${esc(COUNTRIES[cc]?.name ?? cc)} (${cc})</h2>`;
    for (const y of YEARS) {
      const rows = fireSheet(cc, y);
      if (!rows?.length) continue;
      problems += rows.filter((r) => r.problems.length).length;
      for (const r of rows) if (r.problems.length) console.log(`${cc} ${y} ${r.id} ${r.title}: ${r.problems.join('; ')}`);
      body += `<h3>${y >= PRESENT ? 'Today' : y} — ${esc(rows[0].employer)}</h3><div class="row">${rows.map((r) => `<div class="c${r.problems.length ? ' bad' : ''}"><div class="ib">${r.ins}${r.badge}</div><div class="t">${esc(r.title)}</div>${r.problems.length ? `<div class="p">${esc(r.problems.join('; '))}</div>` : ''}</div>`).join('')}</div>`;
    }
  }
  const html = `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${body}</body>`;
  writeFileSync(`${OUT}/fire-sheet.html`, html);
  console.log(`${OUT}/fire-sheet.html — ${problems} rung(s) with drawing problems`);
  if (args.includes('--shots')) {
    const { chromium } = createRequire(import.meta.url)('playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1580, height: 1000 } });
    await page.setContent(html);
    const blocks = await page.evaluate(() => [...document.querySelectorAll('h2')].map((h) => h.getBoundingClientRect().top + scrollY));
    const total = await page.evaluate(() => document.body.scrollHeight);
    // Pages of about 4,000px, cut at country headings.
    let start = 0; let n = 1;
    const cuts = [...blocks, total];
    for (let i = 1; i < cuts.length; i++) {
      if (cuts[i] - start > 4000 || i === cuts.length - 1) {
        const end = cuts[i] - start > 4000 && i > 1 && cuts[i - 1] > start ? cuts[i - 1] : cuts[i];
        await page.screenshot({ path: `${OUT}/fire-sheet-${String(n++).padStart(2, '0')}.png`, fullPage: true, clip: { x: 0, y: start, width: 1580, height: Math.max(10, end - start) } });
        start = end;
      }
    }
    await browser.close();
    console.log(`${n - 1} screenshots in ${OUT}`);
  }
}
