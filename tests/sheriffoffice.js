/**
 * The elected Sheriff (politics/SheriffOffice.js): sworn, at the head of the county's office, paid
 * once (through the job), wearing the star and five stars, with the Sheriff's own calls each year;
 * the job goes with the office.
 *
 *   node tests/sheriffoffice.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { serviceBadge, jobInsignia } from '../src/ui/Insignia.js';
import { uniformSvg } from '../src/ui/Uniform.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(pid = 'sheriff', levelId = 'sergeant', seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear: 1965, gender: 'male' });
  state.character.age = 45; state.prompts = [];
  Object.assign(state.stats, { health: 95, smarts: 70, fitness: 70 });
  const ctx = engine.context();
  hire(ctx, { professionId: pid, levelId, employer: createEmployer(ctx.rng, state, getProfession(pid), state.character.regionId) });
  return { engine, state, ctx };
}
const elect = (engine, state) => {
  state.politics.office = { id: 'sheriff', termYearsLeft: 4, terms: 1, approval: 60, startAge: state.character.age, fullTime: true };
  engine.bus.emit('politics:officeChanged', { ctx: engine.context(), officeId: 'sheriff' });
};

const tests = {
  'a deputy elected Sheriff is sworn in at the head of the office, still a sworn officer'() {
    const { engine, state } = life();
    const employer = state.career.job.employer.name;
    elect(engine, state);
    const job = state.career.job;
    assert.equal(job?.title, 'Sheriff');
    assert.equal(job.electedOffice, 'sheriff');
    assert.equal(job.employer.name, employer, 'the same county office');
    assert.ok(job.abilities.includes('command'), 'the head of a sworn office');
    assert.match(serviceBadge(job, getProfession(job.professionId), 'US').label, /^Gold sheriff's star/);
    assert.ok((jobInsignia(job, getProfession(job.professionId), 'US') ?? '').length > 0, 'the Sheriff\'s stars');
    assert.match(uniformSvg(state), /svg/);
  },
  'an outsider elected Sheriff joins the county office at the top'() {
    const { engine, state } = life('police', 'sergeant');
    elect(engine, state);
    assert.match(state.career.job?.professionId ?? '', /sheriff/);
    assert.equal(state.career.job.title, 'Sheriff');
  },
  'paid once, through the job, and the Sheriff\'s own calls come'() {
    const { engine, state } = life();
    elect(engine, state);
    const seen = [];
    for (let i = 0; i < 6; i += 1) {
      state.prompts = []; state.stats.health = 95;
      const before = (state.finances.lifetimeEarnings ?? 0);
      engine.ageUp();
      const earned = (state.finances.lifetimeEarnings ?? 0) - before;
      assert.ok(earned < 400000, `one salary, not two: ${earned}`);
      for (const q of state.prompts) seen.push(q.type);
      state.politics.office.termYearsLeft = 4;
    }
    assert.ok(seen.includes('sheriffOffice.call'), `the Sheriff's calls: ${seen.join(', ')}`);
  },
  'a District Attorney runs the prosecutors\' office; a City Manager the city\'s'() {
    for (const [office, pid, level, title, pattern] of [['districtAttorney', 'prosecution', 'ada', 'District Attorney', /prosecution/], ['cityManager', 'municipalAdmin', 'manager', 'City Manager', /municipalAdmin/]]) {
      const { engine, state } = life(pid, level);
      state.politics.office = { id: office, termYearsLeft: 4, terms: 1, approval: 60, startAge: 45, fullTime: true };
      engine.bus.emit('politics:officeChanged', { ctx: engine.context(), officeId: office });
      assert.equal(state.career.job?.title, title);
      assert.match(state.career.job.professionId, pattern);
      const seen = [];
      for (let i = 0; i < 6; i += 1) { state.prompts = []; state.stats.health = 95; engine.ageUp(); for (const q of state.prompts) seen.push(`${q.type}:${q.data?.office ?? ''}`); state.politics.office.termYearsLeft = 4; }
      assert.ok(seen.includes(`sheriffOffice.call:${office}`), `${office}'s calls: ${seen.join(', ')}`);
    }
  },
  'the job goes with the office'() {
    const { engine, state } = life();
    elect(engine, state);
    state.politics.office = null;
    engine.bus.emit('politics:officeChanged', { ctx: engine.context(), officeId: null });
    assert.notEqual(state.career.job?.electedOffice, 'sheriff');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} sheriff office test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} sheriff office tests passed`);
