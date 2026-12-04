// Age-up responsiveness in the browser: how long from tapping Age to the page (and any decision card)
// being on screen, and where the time goes (a CPU profile, self time by function).
//
//   PORT=8765 node server.js &
//   node tools/perf-browser.mjs [years] [--cpu 4]
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
const pw = await import('/opt/node-tools/node_modules/playwright/index.js').catch(() => import('playwright'));
const chromium = pw.chromium ?? pw.default.chromium;

const args = process.argv.slice(2);
const YEARS = Number(args.find((a) => /^\d+$/.test(a)) ?? 12);
const cpu = Number(args[args.indexOf('--cpu') + 1] ?? 4) || 4;
const storage = new Map();
const mem = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) };
const engine = new Engine({ store: new Store(mem), rng: new Random(11), modules: MODULES });
engine.newLife({ countryId: 'US', startYear: 1960, gender: 'female' });
while (engine.state.character.age < 30) { engine.state.prompts = []; engine.state.stats.health = 92; engine.ageUp(); }
engine.state.prompts = [];
engine.store.save();
const saved = Object.fromEntries(storage);

const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 390, height: 844 } });
await c.addInitScript((data) => { for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, saved);
const page = await c.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:8765/', { waitUntil: 'networkidle' });
await page.waitForTimeout(Number(process.env.SETTLE ?? 3000));
const cdp = await c.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await cdp.send('Profiler.start');
const times = [];
for (let i = 0; i < YEARS; i++) {
  // Answer anything open first (the first option), as a quick player does.
  for (let k = 0; k < 4; k++) {
    const opt = page.locator('.modal-options [data-action="engine.resolve"]:not(.illegal)').first();
    if (!(await opt.count())) break;
    await opt.click().catch(() => {});
    await page.waitForTimeout(30);
  }
  const ms = await page.evaluate(() => new Promise((resolve) => {
    const btn = document.querySelector('[data-action="engine.ageUp"]:not([disabled])');
    if (!btn) return resolve(-1);
    const t0 = performance.now();
    btn.click();
    requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - t0)));
  }));
  times.push(Math.round(ms));
  console.error(`year ${i}: ${Math.round(ms)} ms`);
}
const { profile } = await cdp.send('Profiler.stop');
// Self time by function (and file).
const self = new Map();
const dt = profile.timeDeltas;
const byId = new Map(profile.nodes.map((n) => [n.id, n]));
profile.samples.forEach((id, i) => {
  const n = byId.get(id);
  const f = n.callFrame;
  const key = `${f.functionName || '(anon)'} ${(f.url.split('/src/')[1] ?? f.url.split('/').pop() ?? '')}:${f.lineNumber + 1}`;
  self.set(key, (self.get(key) ?? 0) + (dt[i] ?? 0) / 1000);
});
console.log(`age-up to painted (CPU ×${cpu}), ms:`, times.join(' '), '| mean', Math.round(times.filter((t) => t >= 0).reduce((a, x) => a + x, 0) / times.length));
console.log([...self.entries()].filter(([k]) => !/^\((idle|program|garbage collector)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${v.toFixed(0).padStart(6)} ms  ${k}`).join('\n'));
console.log('idle/program/gc:', [...self.entries()].filter(([k]) => /^\((idle|program|garbage collector)\)/.test(k)).map(([k, v]) => `${k.split(' ')[0]} ${v.toFixed(0)}`).join(', '));
console.log('errors:', errors.slice(0, 3));
await b.close();
