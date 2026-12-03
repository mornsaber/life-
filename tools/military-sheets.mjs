// Contact sheets of every force's rank insignia: each nation, branch and period, every rank, drawn
// in a real browser. Flags a badge left as text (an undrawn glyph), one too big for a shoulder or
// sleeve (over 72×56), or one that renders with no visible size. With --shots DIR saves a sheet per nation.
//
//   node tools/military-sheets.mjs [--strict] [--shots DIR] [NATIONS…]
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import '../src/modules/registry.js';
import { militaryInsignia } from '../src/ui/Insignia.js';
import { setEraYear, PRESENT, branchExists } from '../src/modules/world/Eras.js';
import { FORCES } from '../src/modules/world/NationalForces.js';
import { BRANCHES } from '../src/modules/military/MilitaryEngine.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const at = args.indexOf('--shots');
const dir = at >= 0 ? args[at + 1] : null;
if (dir) mkdirSync(dir, { recursive: true });
const named = args.filter((a, i) => /^[A-Z]{2}$/.test(a) && args[i - 1] !== '--shots');
const NATIONS = named.length ? named : ['US', 'GB', 'FR', 'DE', 'RU', 'JP', 'IN', 'CN', 'IT', 'CA', 'AU', 'IL', 'BR', 'TR', 'KR'];
const YEARS = [1880, 1916, 1942, 1975, PRESENT];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
const flags = [];
for (const cc of NATIONS) {
  let html = '<body style="background:#eee;font:10px sans-serif;margin:6px">';
  for (const y of YEARS) {
    setEraYear(y);
    for (const branch of ['army', 'navy', 'airforce']) {
      const b = (cc === 'US' ? BRANCHES[branch] : FORCES[cc]?.branches?.[branch] ?? BRANCHES[branch]);
      if (!b || !branchExists({ character: { birthYear: y, age: 0 } }, cc, branch)) continue;
      for (const [track, n] of [['enlisted', b.enlisted?.length ?? 9], ['officer', b.officer?.length ?? 10]]) {
        const cells = Array.from({ length: n }, (_, g) => {
          const code = cc === 'US' ? `${track === 'enlisted' ? 'E' : 'O'}-${g + 1}` : `${track === 'enlisted' ? 'OR' : 'OF'}-${g + 1}`;
          let svg = '';
          try { svg = militaryInsignia(code, cc === 'US' ? null : cc, { branch }) || ''; } catch { svg = ''; }
          return `<span class="b" data-k="${cc} ${y} ${branch} ${code}" style="display:inline-block;margin:2px;vertical-align:middle">${svg}</span>`;
        }).join('');
        html += `<div><b style="display:inline-block;width:150px">${y < PRESENT ? y : 'now'} ${branch} ${track}</b>${cells}</div>`;
      }
    }
  }
  setEraYear(PRESENT);
  await page.setContent(html);
  const bad = await page.evaluate(() => [...document.querySelectorAll('.b')].flatMap((el) => {
    const svg = el.querySelector('svg');
    if (!svg) return [];
    const r = svg.getBoundingClientRect();
    const out = [];
    if (r.width > 72 || r.height > 56) out.push(`${el.dataset.k}: ${Math.round(r.width)}×${Math.round(r.height)} too big for a shoulder or sleeve`);
    if (r.width < 4 || r.height < 4) out.push(`${el.dataset.k}: no visible size`);
    const text = [...svg.querySelectorAll('text')].map((t) => t.textContent).join('');
    if (/[★✦♛⚜☸✿❀☪☾✠❂☀⚔⚓❦◆✶✷✵✱]/.test(text)) out.push(`${el.dataset.k}: glyph left as text`);
    return out;
  }));
  flags.push(...bad);
  if (dir) await page.screenshot({ path: `${dir}/military-${cc}.png`, fullPage: true });
}
await browser.close();
for (const f of flags.slice(0, 40)) console.log(`  ${f}`);
console.log(`${NATIONS.length} nations × ${YEARS.length} periods, ${flags.length} flags.`);
process.exit(flags.length && args.includes('--strict') ? 1 : 0);
