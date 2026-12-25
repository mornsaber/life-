/**
 * Science and invention in history: patent offices by country and era, inventions your employer
 * claims, a place on the team for a real discovery, astronaut selection by era, and the bomb
 * projects with their clearances and loyalty hearings.
 *
 *   node tests/science.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { patentOfficeOf, employerClaim } from '../src/modules/science/PatentOffices.js';
import { InventionsModule } from '../src/modules/business/Inventions.js';
import { DiscoveriesModule, discoveryOpen } from '../src/modules/science/Discoveries.js';
import { SpaceRaceModule, eligibility, admit, flightFor } from '../src/modules/science/SpaceRace.js';
import { AtomicModule, projectOpen } from '../src/modules/science/AtomicProject.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(year, { cc = 'US', age = 32, seed = 5, gender, major = 'physics' } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, ...(gender ? { gender } : {}) });
  state.character.age = age;
  if (gender) state.character.gender = gender;
  state.prompts = [];
  state.legal.record = [];
  Object.assign(state.stats, { health: 92, fitness: 85, smarts: 92, happiness: 70, stress: 20 });
  state.education.degrees.push({ type: 'highschool', programId: 'highschool', year: 18 }, { type: 'bachelor', programId: 'bachelor', major, year: 22 }, { type: 'doctorate', programId: 'phd', major, year: 27 });
  return { engine, state, ctx: engine.context() };
}
function job(ctx, state, professionId, levelId) {
  const p = getProfession(professionId);
  const employer = createEmployer(ctx.rng, state, p, state.character.regionId);
  return hire(ctx, { professionId, levelId: levelId ?? p.levels.find((l) => l.entry)?.id ?? p.levels[0].id, employer });
}
const logged = (state, re) => state.log.some((b) => b.entries?.some((e) => re.test(e.text)));
const year = (ctx, state, mod) => { state.character.age += 1; state.yearly = {}; mod.onAgeUp(ctx); };

const tests = {
  'patent offices by country and era'() {
    const at = (y, cc) => patentOfficeOf(life(y, { cc }).state);
    assert.equal(at(1890, 'NL').kind, 'none', 'the Netherlands had abolished patents');
    assert.equal(at(1920, 'NL').kind, 'patent');
    assert.equal(at(1880, 'CH').kind, 'none', 'no Swiss patent law before 1888');
    assert.equal(at(1960, 'RU').kind, 'certificate', 'Soviet author\'s certificates');
    assert.equal(at(1850, 'US').term, 14);
    assert.equal(at(1900, 'US').term, 17);
    assert.equal(at(2010, 'US').term, 20);
    assert.ok(at(1840, 'GB').feeMult > 3, 'letters patent before 1852 were ruinous');
    assert.equal(at(1880, 'FR').exam, false, 'sans garantie du gouvernement');
    assert.ok(at(1990, 'DE').europe, 'the European Patent Office');
  },
  'an employer claims what its researcher invents, and the law decides the pay'() {
    const de = life(1965, { cc: 'DE' });
    job(de.ctx, de.state, 'research');
    assert.equal(employerClaim(de.state)?.pay, 'statutory');
    const us = life(1965);
    assert.equal(employerClaim(us.state), null, 'no claim without an R&D job');
    job(us.ctx, us.state, 'research');
    assert.equal(employerClaim(us.state)?.pay, 'dollar');
    let prompt = null;
    for (let i = 0; i < 6 && !prompt; i++) {
      us.state.inventions = { projects: [{ id: `inv_t${i}`, name: 'Test Valve', field: 'gadget', progress: 99, quality: 70, spent: 0, startedAge: 30 }], patents: [], founding: null };
      us.state.finances.cash = 1e7;
      us.state.prompts = [];
      year(us.ctx, us.state, InventionsModule);
      prompt = us.state.prompts.find((p) => p.type === 'inventions.assign');
    }
    assert.ok(prompt, 'the employer asks for the notebooks');
    us.engine.resolvePrompt(prompt.id, 'handOver');
    assert.equal(us.state.inventions.patents[0]?.status, 'employer');
    assert.ok(typeof VIEWS.business(us.state, {}) === 'string');
  },
  'a place on the team when history happens'() {
    const { engine, state, ctx } = life(1946);
    job(ctx, state, 'research');
    assert.ok(discoveryOpen(state, 'transistor'), 'Bell Labs, 1946');
    assert.ok(!discoveryOpen(state, 'dna'), 'not in America, not yet');
    state.discoveries = { joined: {}, offered: {} };
    DiscoveriesModule.resolvers.offer(ctx, { id: 'transistor' }, 'join');
    year(ctx, state, DiscoveriesModule);
    state.prompts = [];
    assert.ok(['author', 'acknowledged'].includes(state.discoveries.joined.transistor.credit), 'the result went public in 1947');
    assert.ok(logged(state, /Bardeen/));
    assert.match(VIEWS.career(state, {}), /Science &amp; Space|Science & Space/);
    void engine;
  },
  'astronaut selection by era'() {
    const w65 = life(1965, { gender: 'female' });
    job(w65.ctx, w65.state, 'research');
    assert.ok(!eligibility(w65.state, 'nasa').ok, 'NASA took no women in 1965');
    const w78 = life(1978, { gender: 'female' });
    job(w78.ctx, w78.state, 'research');
    assert.ok(eligibility(w78.state, 'nasa').ok, eligibility(w78.state, 'nasa').reason);
    const m59 = life(1959, { gender: 'male' });
    job(m59.ctx, m59.state, 'research');
    assert.match(eligibility(m59.state, 'nasa').reason, /Military/);
    const r62 = life(1962, { cc: 'RU', gender: 'female' });
    job(r62.ctx, r62.state, 'research');
    assert.ok(!/women/.test(eligibility(r62.state, 'soviet').reason ?? ''), 'the 1962 Soviet group took women');
    // In: two years of training, then a crew.
    admit(w78.ctx, 'nasa');
    assert.equal(w78.state.space.status, 'candidate');
    w78.state.prompts = [];
    year(w78.ctx, w78.state, SpaceRaceModule);
    year(w78.ctx, w78.state, SpaceRaceModule);
    assert.equal(w78.state.space.status, 'astronaut');
    assert.equal(flightFor(w78.state, 'nasa', 1979), null, 'no American flights before the Shuttle');
    assert.equal(flightFor(w78.state, 'nasa', 1987), null, 'grounded after Challenger');
    assert.match(flightFor(w78.state, 'nasa', 1999).vehicle, /Shuttle/);
    assert.match(flightFor(w78.state, 'nasa', 2022).vehicle, /Dragon/);
    for (let i = 0; i < 12 && !w78.state.space.flights.length; i++) { w78.state.prompts = []; year(w78.ctx, w78.state, SpaceRaceModule); }
    assert.ok(w78.state.space.flights.length || w78.state.space.status === 'veteran', 'flew, or retired trying');
  },
  'the Manhattan Project: secrecy, clearance, the test and the hearings'() {
    const { engine, state, ctx } = life(1943);
    job(ctx, state, 'research');
    assert.ok(projectOpen(state, 'manhattan'));
    assert.ok(!projectOpen(life(1943, { cc: 'FR' }).state, 'manhattan'));
    AtomicModule.resolvers.offer(ctx, { id: 'manhattan' }, 'yes');
    assert.equal(state.atomic.active, true);
    assert.equal(state.publicService.clearance?.level, 'secret');
    assert.equal(state.career.job.clearance, 'secret');
    for (let i = 0; i < 4; i++) {
      state.prompts = [];
      year(ctx, state, AtomicModule);
      const pet = state.prompts.find((p) => p.type === 'atomic.petition');
      if (pet) engine.resolvePrompt(pet.id, 'sign');
    }
    assert.equal(state.atomic.active, false, 'the AEC took over in 1947');
    assert.ok(logged(state, /Trinity/), 'the Trinity test');
    assert.equal(state.career.job?.clearance ?? null, null, 'the project clearance came off the job');
    // A hearing: refusing to answer costs the clearance.
    state.publicService.clearance = { level: 'secret', status: 'active', sinceAge: 36, grantedAge: 33, lastInvestigationAge: 33 };
    AtomicModule.resolvers.hearing(ctx, { c: 'US' }, 'fifth');
    assert.equal(state.publicService.clearance, null);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n${failed} science test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} science tests passed`);
