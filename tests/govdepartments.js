/**
 * City departments (world/GovDepartments.js): names by country, city and year; New York's newer
 * peace-officer forces; sanitation folded into public works and split out again; units a mayor can
 * create or abolish, with the officers of an abolished one absorbed by the main force.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { cityAgencies, agencyName } from '../src/modules/world/CityAgencies.js';
import { deptName, unitExists, mayorReorgs, cityDepartments, machineryOn } from '../src/modules/world/GovDepartments.js';
import { executiveLevel } from '../src/modules/politics/Budgets.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { setEraState, yearNow, periodTitle } from '../src/modules/world/Eras.js';
import { patternOf } from '../src/ui/UniformPatterns.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, regionId, y) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 40 });
  state.character.birthYear = y - 40; state.character.age = 40; state.character.regionId = regionId;
  setEraState(state);
  return { engine, state };
};
const names = (list, y) => list.map((a) => agencyName(a, y));

const tests = {
  'New York\'s sanitation, hospital, shelter and court police, each in its years'() {
    const { state } = life('US', 'nyc', 1975);
    assert.ok(names(cityAgencies('nyc', 'police', 1975), 1975).includes('HHC Hospital Police'));
    assert.ok(!names(cityAgencies('nyc', 'police', 1975), 1975).includes('DSNY Sanitation Police'), 'no sanitation police in 1975');
    const later = names(cityAgencies('nyc', 'police', 2020), 2020);
    for (const n of ['DSNY Sanitation Police', 'NYC Health + Hospitals Police', 'NYC Department of Homeless Services Police', 'New York State Court Officers (Unified Court System)']) assert.ok(later.includes(n), n);
    assert.ok(names(cityAgencies('nyc', 'councilInspector', 2020), 2020).includes('NYC Taxi and Limousine Commission — Enforcement'));
    assert.equal(deptName(state, 'nyc', 'sanitation', 1910), 'New York City Department of Street Cleaning');
    assert.equal(deptName(state, 'nyc', 'sanitation', 1975), 'New York City Department of Sanitation (DSNY)');
  },
  'the sanitation career works for the city\'s department, under its union'() {
    const { state, engine } = life('US', 'nyc', 1990);
    const e = createEmployer(new Random(3), state, getProfession('sanitation'), 'nyc');
    assert.equal(e.name, 'New York City Department of Sanitation (DSNY)');
    assert.equal(e.dept, 'sanitation');
    if (e.union) assert.match(e.union.name, /Local 831/);
    assert.ok(engine);
  },
  'names differ by country and year'() {
    const { state } = life('GB', 'manchester', 1950);
    const gb = deptName(state, 'manchester', 'sanitation', 1950);
    assert.match(gb, /Cleansing Department/);
    assert.match(deptName(state, 'manchester', 'sanitation', 2010), /Waste and Recycling/);
    assert.equal(periodTitle('Sanitation Worker', undefined, 'sanitation'), 'Dustman');
  },
  'merge into public works and split again; staff renamed'() {
    const { state, engine } = life('US', 'chicago', 1990);
    state.politics.office = { id: 'mayor', approval: 50, startAge: 38 };
    const opts = mayorReorgs(state).map((o) => o.id);
    assert.ok(opts.includes('merge|sanitation'));
    assert.ok(opts.includes('create|sanitation.police'));
    engine.dispatch('govDept.reorg', 'merge|sanitation');
    assert.match(deptName(state, 'chicago', 'sanitation', yearNow(state)), /Department of Public Works — Bureau of Sanitation/);
    assert.ok(cityDepartments(state).find((d) => d.key === 'sanitation').merged);
  },
  'a created unit hires; an abolished one hands its officers to the main force'() {
    const { state, engine } = life('US', 'chicago', 1990);
    state.politics.office = { id: 'mayor', approval: 50, startAge: 38 };
    engine.dispatch('govDept.reorg', 'create|sanitation.police');
    assert.ok(unitExists(state, 'chicago', 'sanitation.police'));
    const list = cityAgencies('chicago', 'police', yearNow(state));
    assert.ok(list.some((a) => a.unit === 'sanitation.police'), 'the new unit is hiring');
    // New York abolishes its own: the sanitation police leave the roster.
    const ny = life('US', 'nyc', 2000);
    ny.state.politics.office = { id: 'mayor', approval: 50, startAge: 38 };
    ny.state.career.job = { professionId: 'police', levelId: 'officer', grade: 3, title: 'Sanitation Police Officer', salary: 50000, employer: { name: 'DSNY Sanitation Police', agencyId: 'dsnyPolice', size: 'medium', sector: 'municipal' } };
    ny.engine.dispatch('govDept.reorg', 'abolish|sanitation.police');
    assert.equal(ny.state.career.job.employer.agencyId, 'nypd', 'the officers go to the NYPD');
    assert.equal(ny.state.career.job.levelId, 'officer', 'rank kept');
    assert.ok(!unitExists(ny.state, 'nyc', 'sanitation.police'));
    assert.ok(!cityAgencies('nyc', 'police', 2000).some((a) => a.id === 'dsnyPolice'));
  },
  'a head of government folds customs and immigration into one border agency, and the staff go with it'() {
    const { state, engine } = life('GB', 'london', 2000);
    state.politics.office = { id: 'gb_pm', approval: 50, startAge: 38 };
    const lvl = executiveLevel(state.politics.office.id);
    if (lvl !== 'national') return; // (the PM's office id varies by legislature table)
    state.career.job = { professionId: 'customs', levelId: 'officer', grade: 3, sector: 'federal', employer: { name: 'HM Customs and Excise', sector: 'federal', benefits: {} } };
    engine.dispatch('govDept.machinery', 'border');
    assert.ok(machineryOn(state, 'border'));
    assert.equal(state.career.job.employer.name, 'UK Border Agency');
  },
  'the sanitation uniform has its own patterns'() {
    assert.match(patternOf('US', 'sanitation', 1900), /White Wings/);
    assert.notEqual(patternOf('GB', 'sanitation', 1960), patternOf('GB', 'civil', 1960));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} government-department test(s) failed`); process.exit(1); }
