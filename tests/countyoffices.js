/**
 * The county courthouse offices (politics/SheriffOffice.js POSTS, content/packs/careers-county.js):
 * an elected judge, coroner, constable, county clerk or treasurer is sworn in at the head of that
 * office's own career; each is elected only where the state elects it; the UK's Police and Crime
 * Commissioner (2012+) has its own calls but no police job.
 *
 *   node tests/countyoffices.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession, professionsFor } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { runEligibility } from '../src/modules/politics/Campaigns.js';
import { serviceBadge } from '../src/ui/Insignia.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ cc = 'US', regionId = 'houston', startYear = 1965, age = 45, seed = 5 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear, gender: 'female' });
  state.character.regionId = regionId;
  state.character.age = age; state.prompts = [];
  Object.assign(state.stats, { health: 95, smarts: 80, fitness: 70 });
  return { engine, state, ctx: engine.context() };
}
const elect = (engine, state, officeId) => {
  state.politics.office = { id: officeId, termYearsLeft: 4, terms: 1, approval: 60, startAge: state.character.age, fullTime: true };
  engine.bus.emit('politics:officeChanged', { ctx: engine.context(), officeId });
};

const tests = {
  'each county office is sworn in at the head of its own career'() {
    for (const [officeId, title, pid] of [['judge', 'Judge', 'judiciary'], ['coroner', 'Coroner', 'coroner'], ['constable', 'Constable', 'constable'], ['countyClerk', 'County Clerk', 'countyClerk'], ['countyTreasurer', 'County Treasurer', 'countyTreasurer']]) {
      const { engine, state } = life();
      elect(engine, state, officeId);
      const job = state.career.job;
      assert.equal(job?.title, title, officeId);
      assert.equal(job.professionId, pid, `${officeId}: the office's own career`);
      assert.equal(job.electedOffice, officeId);
      // The term ends: the job goes with it.
      state.politics.office = null;
      engine.bus.emit('politics:officeChanged', { ctx: engine.context(), officeId: null });
      assert.equal(state.career.job, null, `${officeId}: leaving office leaves the job`);
    }
  },
  'a Harris County judge sits in a District Court; a Los Angeles one in the Superior Court'() {
    const tx = life();
    elect(tx.engine, tx.state, 'judge');
    assert.match(tx.state.career.job.employer.name, /County District Court$/);
    const ca = life({ regionId: 'losangeles' });
    elect(ca.engine, ca.state, 'judge');
    assert.match(ca.state.career.job.employer.name, /County Superior Court$/);
  },
  'a deputy constable elected Constable keeps the star and the precinct'() {
    const { engine, state, ctx } = life();
    const p = getProfession('constable');
    hire(ctx, { professionId: 'constable', levelId: 'sergeant', employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
    const name = state.career.job.employer.name;
    elect(engine, state, 'constable');
    assert.equal(state.career.job.employer.name, name, 'the same precinct office');
    assert.match(name, /Constable, Precinct \d/);
    assert.match(serviceBadge(state.career.job, p, 'US').label, /constable's star/);
  },
  'elected only where the state elects it'() {
    const houston = life({ startYear: 1960, age: 50 });
    const boston = life({ regionId: 'boston', startYear: 1960, age: 50 });
    assert.match(runEligibility(boston.state, 'coroner').reason ?? '', /medical examiner/, 'Massachusetts has medical examiners');
    assert.match(runEligibility(boston.state, 'constable').reason ?? '', /Texas and Arizona/);
    assert.match(runEligibility(boston.state, 'judge').reason ?? '', /appointed/, 'Massachusetts appoints its judges');
    assert.doesNotMatch(runEligibility(houston.state, 'coroner').reason ?? '', /medical examiner/);
    assert.doesNotMatch(runEligibility(houston.state, 'constable').reason ?? '', /Texas and Arizona/);
    // The careers themselves only exist where the offices do.
    assert.ok(professionsFor(houston.state).some((p) => p.id === 'constable'));
    assert.ok(!professionsFor(boston.state).some((p) => p.id === 'constable'));
    assert.ok(!professionsFor(boston.state).some((p) => p.id === 'coroner'));
  },
  'the Police and Crime Commissioner: England and Wales from 2012, not London, not a police officer, no job'() {
    try {
      setCurrentCountry('GB');
      const early = life({ cc: 'GB', regionId: 'cornwall', startYear: 1950, age: 50 });
      assert.match(runEligibility(early.state, 'gb_pcc').reason ?? '', /until 2012/);
      const later = life({ cc: 'GB', regionId: 'cornwall', startYear: 1970, age: 45 });
      assert.doesNotMatch(runEligibility(later.state, 'gb_pcc').reason ?? '', /until 2012|Mayor/);
      const london = life({ cc: 'GB', regionId: 'london', startYear: 1970, age: 45 });
      assert.match(runEligibility(london.state, 'gb_pcc').reason ?? '', /Mayor/);
      const { engine, state } = later;
      elect(engine, state, 'gb_pcc');
      assert.equal(state.career.job, null, 'a commissioner, not a constable');
      assert.equal(state.sheriffOffice?.office, 'gb_pcc');
      let calls = 0;
      for (let i = 0; i < 6; i += 1) {
        state.prompts = []; state.stats.health = 95;
        engine.ageUp();
        const c = state.prompts.find((p) => p.type === 'sheriffOffice.call');
        if (c) { calls += 1; assert.equal(c.data.office, 'gb_pcc'); engine.resolvePrompt(c.id, c.options[0].id); }
      }
      assert.ok(calls >= 1, 'the commissioner\'s own calls');
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
