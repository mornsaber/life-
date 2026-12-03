// The insignia codex of every uniformed service, rendered at phone width (390px) in a real browser:
// flags any badge row that overflows its card (a clipped or cramped badge) and, with --shots, saves a
// screenshot per country into the given directory.
//
//   node tools/codex-shots.mjs [--strict] [--shots DIR]
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { insigniaCodexCard } from '../src/ui/views/PublicSafetyView.js';
import { setEraState } from '../src/modules/world/Eras.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const shotsAt = process.argv.indexOf('--shots');
const dir = shotsAt > 0 ? process.argv[shotsAt + 1] : null;
if (dir) mkdirSync(dir, { recursive: true });
const SERVICES = ['police', 'fire', 'ems', 'sheriff', 'corrections', 'federalPrisons', 'borderPatrol', 'tsa', 'gameWarden', 'stateFire'];
const COUNTRIES = [['US', 2020], ['GB', 2020], ['GB', 1890], ['FR', 2020], ['DE', 2020], ['DE', 1900], ['JP', 2020], ['IN', 2020], ['RU', 2020], ['IT', 2020], ['ES', 2020], ['CA', 2020]];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
const flags = [];
for (const [cc, year] of COUNTRIES) {
  let html = '';
  for (const id of SERVICES) {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(1), modules: MODULES });
    const state = engine.newLife({ countryId: cc, startYear: year - 30 });
    state.character.age = 30;
    setEraState(state);
    const has = (x) => { try { return Boolean(getProfession(x)); } catch { return false; } };
    const nat = has(`${cc.toLowerCase()}_${id}`) ? `${cc.toLowerCase()}_${id}` : id;
    const p = has(nat) ? getProfession(nat) : null;
    if (!p) continue;
    state.career.job = { professionId: nat, levelId: p.levels[1]?.id ?? p.levels[0].id, title: p.levels[1]?.title ?? '', track: 'shared', grade: 2, employer: { name: '—', size: 'mega' } };
    const card = insigniaCodexCard(state);
    if (card) html += `<section data-svc="${id}">${card}</section>`;
  }
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body><main style="padding:8px">${html}</main></body></html>`);
  // Open every disclosure so the rows lay out.
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  const over = await page.evaluate(() => [...document.querySelectorAll('section[data-svc] li')].filter((li) => li.scrollWidth > li.clientWidth + 2 || li.getBoundingClientRect().right > window.innerWidth).map((li) => `${li.closest('section').dataset.svc}: ${li.textContent.trim().slice(0, 50)}`));
  // A badge pushed onto a line of its own (above its title) is a cramped row too.
  const stacked = await page.evaluate(() => [...document.querySelectorAll('section[data-svc] .codex-row')].filter((li) => { const b = li.querySelector('.codex-badge'); const t = li.querySelector('.codex-title'); if (!b || !t) return true; const rb = b.getBoundingClientRect(); const rt = t.getBoundingClientRect(); return rt.left < rb.right - 1 || rt.top > rb.bottom; }).map((li) => `${li.closest('section[data-svc]').dataset.svc}: badge not beside "${li.textContent.trim().slice(0, 40)}"`));
  for (const o of stacked) flags.push(`${cc} ${year} ${o}`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  for (const o of over) flags.push(`${cc} ${year} ${o}`);
  if (wide) flags.push(`${cc} ${year}: the page scrolls sideways`);
  if (dir) await page.screenshot({ path: `${dir}/codex-${cc}-${year}.png`, fullPage: true });
}
await browser.close();
for (const f of flags) console.log(`  ${f}`);
console.log(`${COUNTRIES.length} codex pages at 390px, ${flags.length} flags.`);
process.exit(flags.length && process.argv.includes('--strict') ? 1 : 0);
