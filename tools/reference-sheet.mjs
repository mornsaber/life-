// A reference sheet of every rank, insignia, badge and uniform, as the game draws them: one PNG per
// country, sorted by era, then service, then rank (lowest first). Each cell: the uniform at that
// rank, the rank insignia, the breast or cap badge, and the title of the day.
//
//   node tools/reference-sheet.mjs [--out DIR] [CC ...] [--years=1860,1900,...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setEraYear, PRESENT, branchExists, eraHidden, eraWorkBlock, periodText } from '../src/modules/world/Eras.js';
import { professionsFor } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { BRANCHES, rankOf, branchOf } from '../src/modules/military/MilitaryEngine.js';
import { FORCES } from '../src/modules/world/NationalForces.js';
import { SERVICES } from '../src/modules/emergency/EmergencyEngine.js';
import { militaryInsignia, jobInsignia, serviceBadge, volunteerInsignia } from '../src/ui/Insignia.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const OUT = outAt >= 0 ? args[outAt + 1] : 'reference-sheets';
mkdirSync(OUT, { recursive: true });
const named = args.filter((a, i) => /^[A-Z]{2}$/.test(a) && args[i - 1] !== '--out');
const NATIONS = named.length ? named : ['US', 'GB', 'CA', 'AU', 'IE', 'DE', 'FR', 'IT', 'JP', 'IN', 'RU'];
const YEARS = (args.find((a) => a.startsWith('--years='))?.slice(8) ?? `1860,1900,1940,1975,${PRESENT}`).split(',').map(Number);
// The uniformed careers the game offers there and then (tools/ranks-civil.mjs uses the same test).
const UNIFORMED = /police|fire|sheriff|marshal|guard|correct|jail|prison|constab|gendarm|warden|coast|trooper|ranger|ems|ambulance|colonial|customs|border/i;
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const small = (svg, k = 1) => (svg ? svg.replace(/width="([\d.]+)" height="([\d.]+)"/, (m, w, h) => `width="${(w * k).toFixed(0)}" height="${(h * k).toFixed(0)}"`) : '');
const cell = (title, fig, ins, badge) => `<div class="c">${fig ? small(fig, 0.5) : '<div class="nofig"></div>'}<div class="ib">${ins || ''}${badge ? small(badge, 0.8) : ''}</div><div class="t">${esc(title)}</div></div>`;

function lifeAt(cc, y) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(y), modules: MODULES });
  // Born in the sheet's year, so the world's history up to then is already written (colonies freed,
  // regimes changed); then made thirty, with the clock left at the sheet's year.
  const state = engine.newLife({ countryId: cc, startYear: y, gender: 'male' });
  state.character.birthYear = y - 30;
  state.character.age = 30;
  state.prompts = [];
  state.honors = [];
  // A new life sets the era to its birth year: draw as of the sheet's year.
  setEraYear(y);
  return { engine, state };
}

function militarySection(cc, y) {
  let html = '';
  for (const branch of ['army', 'navy', 'airforce', 'marines']) {
    const b = cc === 'US' ? BRANCHES[branch] : FORCES[cc]?.branches?.[branch];
    if (!b || !branchExists({ character: { birthYear: y, age: 0 } }, cc, branch)) continue;
    for (const track of ['enlisted', 'warrant', 'officer']) {
      // The game opens the warrant track in 1949 (MilitaryEngine.enlistmentEligibility).
      if (track === 'warrant' && y < 1949) continue;
      const n = (cc === 'US' ? b[track] : b[track] ?? BRANCHES[branch]?.[track])?.length ?? 0;
      if (!n) continue;
      const { state } = lifeAt(cc, y);
      const cells = [];
      let lastTitle = null;
      for (let g = 0; g < n; g++) {
        const svc = { nation: cc === 'US' ? undefined : cc, branch, track, grade: g, component: 'active', joinedAge: 20, yearsOfService: g + 1, ranks: [] };
        let r = null; try { r = rankOf(svc); } catch { r = null; }
        if (!r || r.title === lastTitle) continue;
        lastTitle = r.title;
        state.military.service = svc;
        let ins = ''; let fig = '';
        try { ins = militaryInsignia(r.code, cc === 'US' ? null : cc, { branch, title: r.title }) || ''; } catch { ins = ''; }
        try { fig = uniformSvg(state); } catch { fig = ''; }
        cells.push(cell(r.title, fig, ins, ''));
      }
      let name = branch; try { name = branchOf({ nation: cc === 'US' ? undefined : cc, branch })?.name ?? branch; } catch { /* */ }
      if (cells.length) html += `<h3>${esc(name)} — ${track}</h3><div class="row">${cells.join('')}</div>`;
    }
  }
  return html;
}

function civilSection(cc, y) {
  let html = '';
  const probe = lifeAt(cc, y).state;
  // Only the careers a citizen there could join (not the Gurkhas or the Swiss Guard for a German).
  const joinable = (p) => { try { return !p.eligible || p.eligible(probe)?.ok !== false; } catch { return true; } };
  const offered = professionsFor(probe).filter((p) => (UNIFORMED.test(p.id) || UNIFORMED.test(p.name ?? '')) && !eraHidden(probe, p) && !eraWorkBlock(probe, p) && joinable(p));
  for (const p of offered) {
    const pid = p.id;
    const levels = p.levels.filter((l) => !/_cmd\d/.test(l.id)).sort((a, b) => (a.grade ?? 0) - (b.grade ?? 0) || (a.track === 'mgmt') - (b.track === 'mgmt'));
    const cells = [];
    let svcName = p.name;
    for (const l of levels) {
      const { engine, state } = lifeAt(cc, y);
      let ok = null;
      try { ok = hire(engine.context(), { professionId: pid, levelId: l.id, employer: createEmployer(new Random(7), state, p, state.character.regionId) }); } catch { ok = null; }
      const job = state.career.job;
      if (!ok || !job) continue;
      svcName = job.employer?.name ?? svcName;
      let ins = ''; let badge = ''; let fig = '';
      try { ins = jobInsignia(job, p, cc) || ''; } catch { ins = ''; }
      try { badge = serviceBadge(job, p, cc)?.svg ?? ''; } catch { badge = ''; }
      try { fig = uniformSvg(state); } catch { fig = ''; }
      cells.push(cell(job.title, fig, ins, badge));
    }
    if (cells.length) html += `<h3>${esc(p.name)} <small>(${esc(svcName)})</small></h3><div class="row">${cells.join('')}</div>`;
  }
  return html;
}

function volunteerSection(cc, y) {
  let html = '';
  const { state } = lifeAt(cc, y);
  for (const svc of Object.values(SERVICES)) {
    const cells = svc.ranks.map((r, i) => {
      let ins = ''; let fig = '';
      try { ins = volunteerInsignia(svc.id, i, cc) || ''; } catch { ins = ''; }
      try { fig = uniformSvg(state, { volunteer: { serviceId: svc.id, rankIndex: i, cc, top: svc.ranks.length - 1, year: y } }); } catch { fig = ''; }
      return cell(r.title, fig, ins, '');
    });
    html += `<h3>Volunteer: ${esc(svc.name)}</h3><div class="row">${cells.join('')}</div>`;
  }
  return html;
}

const CSS = `body{background:#151a26;color:#dde;font:11px Arial,sans-serif;margin:10px;width:1560px}
h1{font-size:24px;margin:4px 0 8px}h2{font-size:18px;background:#2a3350;padding:4px 8px;margin:16px 0 4px}
h3{font-size:12px;margin:8px 0 2px;color:#f0c040}h3 small{color:#99a;font-weight:normal}
.row{display:flex;flex-wrap:wrap;gap:4px}.c{width:96px;background:#1e2536;border-radius:6px;padding:3px;text-align:center}
.c svg{max-width:90px}.ib{min-height:30px;display:flex;gap:2px;justify-content:center;align-items:center;flex-wrap:wrap}
.ib svg{max-height:40px}.t{font-size:10px;line-height:1.15;overflow-wrap:anywhere}.nofig{height:100px}
.era{font-size:11px;color:#99a}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1580, height: 1000 } });
for (const cc of NATIONS) {
  let body = `<h1>${esc(COUNTRIES[cc]?.name ?? cc)} — ranks, insignia, badges and uniforms</h1><div class="era">Sorted by era, then service, then rank (lowest first). Each cell: the uniform at that rank, the rank insignia and the badge, and the title of the day.</div>`;
  for (const y of YEARS) {
    setEraYear(y);
    const label = y >= PRESENT ? 'Today' : String(y);
    const mil = militarySection(cc, y);
    const civ = civilSection(cc, y);
    const vol = y >= 1900 ? volunteerSection(cc, y) : '';
    // Worded as the game words it that year (world/Eras.js periodText): the militsiya, not the police, in 1975.
    setEraYear(y);
    body += periodText(`<section class="eraBlock" data-era="${label}"><h2>${COUNTRIES[cc]?.name ?? cc} — ${label}</h2>${mil ? `<h3 style="color:#8fb8ff;font-size:14px">Armed forces</h3>${mil}` : ''}${civ ? `<h3 style="color:#8fb8ff;font-size:14px">Police, fire, ambulance and other uniformed services</h3>${civ}` : ''}${vol ? `<h3 style="color:#8fb8ff;font-size:14px">Volunteer emergency services</h3>${vol}` : ''}</section>`);
  }
  setEraYear(null);
  const html = `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${body}</body>`;
  writeFileSync(`${OUT}/${cc}.html`, html);
  await page.setContent(html);
  await page.screenshot({ path: `${OUT}/${cc}.png`, fullPage: true });
  // One image per era too, cut into parts under 7,800px (image viewers and uploads choke on taller).
  const eras = await page.evaluate(() => [...document.querySelectorAll('.eraBlock')].map((el) => { const r = el.getBoundingClientRect(); return { label: el.dataset.era, top: r.top + scrollY, height: r.height }; }));
  for (const e of eras) {
    const parts = Math.ceil(e.height / 7800);
    for (let i = 0; i < parts; i++) {
      const h = Math.min(7800, e.height - i * 7800);
      await page.screenshot({ path: `${OUT}/${cc}-${e.label}${parts > 1 ? `-part${i + 1}` : ''}.png`, fullPage: true, clip: { x: 0, y: e.top + i * 7800, width: 1580, height: h } });
    }
  }
  console.log(`${cc}: ${OUT}/${cc}.png`);
}
await browser.close();
