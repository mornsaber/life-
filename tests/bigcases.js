/**
 * Big cases: lawyers asked onto history's landmark matters (tobacco, Brown, Minamata...), the
 * outcome on history's date, and the asbestos claim of a man dying of mesothelioma.
 *
 *   node tests/bigcases.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, ERA_DROPPED } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { BigCasesModule, casesOpen, CASES } from '../src/modules/law/BigCases.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function lawyer({ countryId = 'US', born = 1960, age = 34, area = 'injury', size = 'large' } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: born });
  state.character.age = age; state.legal.record = []; state.prompts = [];
  state.career.job = { professionId: 'law', levelId: 'associate', grade: 3, performance: 60, abilities: [], employer: { name: 'Hale & Morrow', size } };
  state.law = { area, reputation: 40, wins: 0, losses: 0, settled: 0, book: 0, hours: 2000, burnout: 0, seen: [] };
  return { engine, state };
}
const ageUp = (engine) => BigCasesModule.onAgeUp(engine.context());

const tests = {
  'an injury lawyer in 1994 can be asked onto the tobacco suits, and is paid when the MSA is signed'() {
    const { engine, state } = lawyer();
    assert.ok(casesOpen(state).includes('tobacco'));
    assert.ok(!casesOpen(state).includes('brown'), 'Brown is long over');
    let q;
    for (let i = 0; i < 4 && !q; i += 1) { ageUp(engine); q = state.prompts.find((p) => p.type === 'bigCases.join'); if (!q) state.character.age += 1; }
    assert.ok(q, 'asked onto the case');
    assert.equal(q.data.id, 'tobacco');
    engine.resolvePrompt(q.id, 'plaintiff');
    assert.equal(state.bigCases.active.ends, 1998);
    const cash = state.finances.cash;
    const rep = state.law.reputation;
    state.character.age = 1998 - 1960;
    ageUp(engine);
    assert.equal(state.bigCases.active, null);
    assert.ok(state.finances.cash > cash, 'the contingency bonus');
    assert.ok(state.law.reputation > rep);
    assert.ok(state.log.flatMap((b) => b.entries ?? []).some((l) => /Master Settlement Agreement/.test(l.text)));
    assert.deepEqual(ERA_DROPPED.filter((d) => /tobacco|Settlement/i.test(d.text)), [], 'no line dropped as out of era');
  },
  'cases are gated by country, years and practice'() {
    assert.deepEqual(lawyer({ area: 'corporate' }).state && casesOpen(lawyer({ area: 'corporate' }).state).filter((id) => id === 'tobacco'), []);
    assert.ok(casesOpen(lawyer({ born: 1920, age: 31, area: 'family' }).state).includes('brown'));
    assert.ok(casesOpen(lawyer({ countryId: 'JP', born: 1940, age: 30 }).state).includes('minamata'));
    assert.ok(!casesOpen(lawyer({ countryId: 'JP', born: 1940, age: 40 }).state).includes('minamata'));
    const pd = lawyer({ born: 1970, age: 35, size: 'small' });
    assert.ok(!casesOpen(pd.state).includes('guantanamo'), 'the habeas pro bono came from big firms');
    const s = lawyer({ born: 1970, age: 35 }).state;
    s.career.job = null;
    assert.deepEqual(casesOpen(s), [], 'not a lawyer');
    for (const c of Object.values(CASES)) assert.ok((c.ends ?? c.join[1] + (c.lasts ?? 0)) >= c.join[1], `${c.name}: outcome after joining`);
    setCurrentCountry('US');
  },
  'a man with mesothelioma can bring an asbestos claim'() {
    const { engine, state } = lawyer({ born: 1925, age: 65 });
    state.career.job = null;
    state.conditions = { seen: { mesothelioma: 64 }, asbestos: 20, dust: 0, injuries: 0 };
    ageUp(engine);
    const q = state.prompts.find((p) => p.type === 'bigCases.meso');
    assert.ok(q);
    assert.equal(q.data.trust, true, '1990: the Manville Trust is paying');
    const cash = state.finances.cash;
    engine.resolvePrompt(q.id, 'claim');
    assert.ok(state.finances.cash > cash);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
