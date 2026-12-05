/**
 * Substance use and licences (health/HealthEngine.js): a licensing board suspends the licences you hold,
 * but you lose the job only when one of them is a licence the job requires; and opioid addiction is a
 * narrow road, not a likely one.
 *
 *   node tests/substance-licences.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { onsetChance } from '../src/modules/health/HealthEngine.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(pid, creds, seed = 3) {
  const e = new Engine({ store: new Store(mem()), rng: new Random(seed), modules: MODULES });
  const st = e.newLife({ countryId: 'US', startYear: 1960 });
  st.character.age = 35;
  for (const id of creds) st.credentials.held[id] = { status: 'active', earnedAge: 25 };
  const p = PROFESSIONS[pid];
  hire(e.context(), { professionId: pid, levelId: p.levels[1].id, employer: createEmployer(new Random(seed), st, p, st.character.regionId) });
  st.prompts = [];
  st.health.conditions.push({ id: 'opioids', severity: 70, diagnosed: true, treated: false, since: 30 });
  return { e, st };
}
const yearsUntilFired = (e, st, n = 12) => {
  for (let i = 0; i < n && st.character.alive; i++) {
    st.prompts = []; st.stats.health = 80; e.ageUp();
    if (!st.career.job || st.career.history.some((h) => /substance use/.test(h.reason ?? ''))) return st.career.history.find((h) => /substance use/.test(h.reason ?? ''));
  }
  return null;
};

const tests = {
  'a police officer with an EMT card keeps the job when the card is suspended'() {
    const { e, st } = life('police', ['emt']);
    const fired = yearsUntilFired(e, st);
    assert.ok(!fired, `fired: ${fired?.reason}`);
  },
  'an ambulance paramedic whose paramedic licence is suspended loses the job'() {
    const p = PROFESSIONS.ems;
    const need = [...(p.entry?.credentials ?? []), ...(p.levels[1].req?.credentials ?? []), ...(p.levels[0].req?.credentials ?? [])];
    if (!need.some((id) => ['emt', 'paramedic'].includes(id))) return;
    let fired = null;
    for (let seed = 1; seed < 8 && !fired; seed++) { const { e, st } = life('ems', ['emt', 'paramedic'], seed); fired = yearsUntilFired(e, st); }
    assert.ok(fired && /licence the job requires/.test(fired.reason), 'the job needs the licence');
  },
  'opioid addiction is uncommon over a working life, even with a bad back'() {
    const { st } = life('police', []);
    st.health.conditions = [{ id: 'backInjury', severity: 40, diagnosed: true, treated: true, since: 20 }];
    const p = onsetChance(st, 'opioids', st.health);
    const lifetime = 1 - (1 - p) ** 30;
    assert.ok(lifetime < 0.2, `${Math.round(lifetime * 100)}% over thirty years with a bad back`);
    st.health.conditions = [];
    assert.ok(1 - (1 - onsetChance(st, 'opioids', st.health)) ** 30 < 0.03, 'without an injury, rare');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
