/**
 * The secret world against real history (career/SpyLife.js): the public episodes of each
 * service, defection from the East, the double life, and agency names by era (world/Eras.js).
 *
 *   node tests/spylife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { episodesNow, SpyLifeModule } from '../src/modules/career/SpyLife.js';
import { periodText, setEraYear, setEraState } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, job, age = 40, seed = 3) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age });
  state.character.age = age;
  state.prompts = [];
  if (job) state.career.job = { professionId: job, levelId: 'officer', employer: { name: 'x', benefits: {} }, salary: 60000, performance: 60 };
  return { engine, state, ctx: engine.context() };
};
const until = (ctx, type, n = 200) => { for (let i = 0; i < n && !ctx.state.prompts.some((p) => p.type === type); i++) SpyLifeModule.onAgeUp(ctx); return ctx.state.prompts.find((p) => p.type === type); };

const tests = {
  'the episodes reach the services they touched, in their year'() {
    assert.deepEqual(episodesNow(life('GB', 1951, 'caseOfficer').state).map((e) => e.id), ['burgess']);
    assert.deepEqual(episodesNow(life('US', 1960, 'caseOfficer').state).map((e) => e.id), ['u2']);
    assert.equal(episodesNow(life('US', 1960, 'nursing').state).length, 0, 'not for a nurse');
    assert.equal(episodesNow(life('FR', 1951, 'caseOfficer').state).length, 0, 'not for the French');
    const { engine, state, ctx } = life('GB', 1985, 'caseOfficer');
    const p = until(ctx, 'spyLife.episode');
    assert.equal(p.title, 'Operation PIMLICO');
    engine.resolvePrompt(p.id, 'run');
    assert.ok(state.career.job.performance > 60);
    setCurrentCountry('US');
  },
  'a Soviet officer can come over to the West'() {
    const { engine, state, ctx } = life('RU', 1975, 'caseOfficer');
    const p = until(ctx, 'spyLife.defect', 400);
    assert.ok(p, 'offered a way out');
    engine.resolvePrompt(p.id, 'now');
    assert.ok(['US', 'GB'].includes(state.character.countryId ?? 'US'));
    assert.equal(state.spyLife.defected.year, 1975);
    setCurrentCountry('US');
  },
  'the double life: a handler, and the run for Moscow'() {
    let fled = false;
    for (let seed = 1; seed < 12 && !fled; seed++) {
      const { engine, state, ctx } = life('US', 1980, 'research', 40, seed);
      state.legal.investigations.push({ offenseId: 'espionage', context: 'x', discovery: 0.3, evidence: 0.85, yearsLeft: 99 });
      const p = until(ctx, 'spyLife.handler', 20);
      assert.ok(p.options.some((o) => o.id === 'flee'), 'running is possible in the Cold War');
      engine.resolvePrompt(p.id, 'flee');
      if (state.spyLife.fled) {
        fled = true;
        assert.equal(state.character.countryId, 'RU');
        assert.ok(!state.legal.investigations.some((i) => i.offenseId === 'espionage'));
      }
    }
    assert.ok(fled);
    const after = life('US', 2005, 'research');
    after.state.legal.investigations.push({ offenseId: 'espionage', context: 'x', discovery: 0.3, evidence: 0.85, yearsLeft: 99 });
    assert.ok(!until(after.ctx, 'spyLife.handler', 20).options.some((o) => o.id === 'flee'), 'nowhere to run after 1991');
    setCurrentCountry('US');
  },
  'the services carry the names of their day'() {
    const at = (cc, y, text) => { const { state } = life(cc, y); setEraState(state); setEraYear(y); const t = periodText(text); setEraYear(null); setEraState(null); return t; };
    assert.equal(at('RU', 1970, 'Foreign Intelligence Service (SVR)'), 'KGB First Chief Directorate');
    assert.equal(at('RU', 1950, 'Foreign Intelligence Service (SVR)'), 'MGB (foreign intelligence)');
    assert.equal(at('FR', 1970, 'DGSE — boulevard Mortier'), 'SDECE — boulevard Mortier');
    assert.equal(at('GB', 1955, 'SIS — Vauxhall Cross'), 'SIS — 54 Broadway');
    assert.equal(at('GB', 1942, 'GCHQ — Cheltenham'), 'GC&CS — Bletchley Park');
    assert.equal(at('KR', 1970, 'National Intelligence Service'), 'Korean Central Intelligence Agency');
    assert.equal(at('ES', 2010, 'Centro Nacional de Inteligencia (CNI)'), 'Centro Nacional de Inteligencia (CNI)', 'Spain\'s CNI is not Mexico\'s');
    assert.equal(at('MX', 1970, 'Centro Nacional de Inteligencia'), 'Dirección Federal de Seguridad');
    setCurrentCountry('US');
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
