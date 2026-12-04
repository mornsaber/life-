// Phone-width (375px) check of the newer pieces: women's uniforms by decade (skirt or trousers, hair
// under the cap), the rank history strip on Honours, pay "in YEAR money", and a territorial delegate's
// Politics tab. Screenshots each, reports any horizontal overflow and page errors.
//
//   PORT=8765 node server.js &
//   node tools/playtest-z4.mjs <outdir>
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire, promote } from '../src/modules/career/CareerEngine.js';
import { getProfession, PROFESSION_LIST } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { mkdirSync } from 'node:fs';
const pw = await import('/opt/node-tools/node_modules/playwright/index.js').catch(() => import('playwright'));
const chromium = pw.chromium ?? pw.default.chromium;

const OUT = process.argv[2] ?? 'playtest';
mkdirSync(OUT, { recursive: true });

/** A life aged to `age`, then shaped by `shape`; returns the saved storage. */
function life({ cc = 'US', start, age, gender = 'female', region = null }, shape) {
  const storage = new Map();
  const mem = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) };
  const engine = new Engine({ store: new Store(mem), rng: new Random(7), modules: MODULES });
  const s = engine.newLife({ countryId: cc, startYear: start, firstName: 'Ada', lastName: 'Marsh', gender, ...(region ? { regionId: region } : {}) });
  if (region) s.character.regionId = region;
  while (engine.state.character.age < age) { engine.state.prompts = []; engine.state.stats.health = 92; engine.ageUp(); }
  engine.state.prompts = [];
  shape(engine, engine.state, engine.context());
  engine.state.prompts = [];
  engine.store.save();
  return Object.fromEntries(storage);
}
/** Hired into a profession and promoted up `rungs` times, a year apart. */
function career(engine, st, ctx, template, rungs) {
  const prof = PROFESSION_LIST.find((p) => (p.template ?? p.id) === template && (p.country ?? 'US') === (st.character.countryId ?? 'US')) ?? getProfession(template);
  const emp = createEmployer(ctx.rng, st, prof, st.character.regionId);
  emp.size = 'large';
  hire(ctx, { professionId: prof.id, levelId: prof.levels[0].id, employer: emp });
  for (let i = 0; i < rungs; i++) {
    st.prompts = []; st.stats.health = 92;
    engine.ageUp();
    const j = st.career.job;
    if (!j) break;
    try { promote(engine.context(), prof.levels[Math.min(prof.levels.length - 1, prof.levels.findIndex((l) => l.id === j.levelId) + 1)].id); } catch { /* the ladder's own rules */ }
  }
}

const lives = {
  policewoman1965: life({ start: 1925, age: 34 }, (e, st, ctx) => career(e, st, ctx, 'police', 6)),
  policewoman1985: life({ start: 1945, age: 34 }, (e, st, ctx) => career(e, st, ctx, 'police', 6)),
  nurse1935: life({ start: 1905, age: 30 }, (e, st, ctx) => career(e, st, ctx, 'nursing', 0)),
  delegate1950: life({ start: 1905, age: 45, gender: 'male', region: 'anchorage' }, (e, st) => { e.context().emit('politics:take', { officeId: 'territorialDelegate', appointed: true }); st.politics.recognition = 60; }),
};
const shots = { policewoman1965: ['honors', 'career'], policewoman1985: ['honors'], nurse1935: ['career', 'honors'], delegate1950: ['politics'] };

const b = await chromium.launch();
const errors = [];
for (const [name, saved] of Object.entries(lives)) {
  const c = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1 });
  const page = await c.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`); });
  await c.addInitScript((data) => { for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, saved);
  await page.goto('http://localhost:8765/', { waitUntil: 'networkidle' });
  for (const tab of shots[name]) {
    await page.evaluate((t) => { const x = document.createElement('button'); x.dataset.action = 'ui.tab'; x.dataset.arg = t; x.style.display = 'none'; document.body.appendChild(x); x.click(); }, tab);
    await page.waitForTimeout(350);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.screenshot({ path: `${OUT}/${name}-${tab}.png`, fullPage: true });
    for (const title of ['Badges of Rank', 'Uniform', 'Your Job', 'Office', 'Offices']) {
      const el = page.locator('.card', { has: page.locator('h2, h3, .card-title', { hasText: title }) }).first();
      if (await el.count()) await el.screenshot({ path: `${OUT}/${name}-${tab}-${title.replace(/\s/g, '')}.png` }).catch(() => {});
    }
    const text = await page.evaluate(() => document.body.innerText);
    const strip = await page.locator('.rank-strip li').count();
    console.log(name, tab, 'overflow', overflow, '| strip badges', strip, '|', ['money)', 'Delegate to Congress', 'Statehood', 'Badges of Rank'].filter((w) => text.includes(w)).join(', '));
  }
  await c.close();
}
console.log('errors:', errors.slice(0, 8));
await b.close();
