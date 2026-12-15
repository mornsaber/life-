/**
 * The civil servant's life (publicservice/CivilServiceLife.js, Departments.js), local and NHS grades
 * (PaySchedules.js), fast streams (DirectEntry.js), the legislature's staff and elections offices, and
 * union life beyond the table (career/UnionLife.js).
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession, professionsFor } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { officialGrade } from '../src/modules/career/PaySchedules.js';
import { directEntryRoutes, directEntryInEra } from '../src/modules/career/DirectEntry.js';
import { transferOptions, patronagePost, CivilServiceModule } from '../src/modules/publicservice/CivilServiceLife.js';
import { headOf, deptHistory } from '../src/modules/publicservice/Departments.js';
import { unionNameIn, federationOf, worksCouncilOf } from '../src/modules/career/UnionLife.js';
import { periodText } from '../src/modules/world/Eras.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };
const life = (countryId, region, y) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 30, gender: 'male' });
  state.character.birthYear = y - 30; state.character.age = 30; state.character.regionId = region; state.prompts = [];
  return { engine, state };
};
const job = (engine, state, pid, levelId, region) => hire(engine.context(), { professionId: pid, levelId, employer: createEmployer(new Random(1), state, getProfession(pid), region) });
const grade = (pid, levelId, cc, y, stateId) => { const p = getProfession(pid); const l = p.levels.find((x) => x.id === levelId); return officialGrade(p, l.grade, { levelId, title: l.title, track: l.track, stateId }, cc, y); };

const tests = {
  'councils, states and the NHS have their own grades'() {
    assert.equal(grade('municipalAdmin', 'clerk', 'GB', 1990), 'Scale 3');
    assert.match(grade('municipalAdmin', 'clerk', 'GB', 2010), /^NJC Grade/);
    assert.match(grade('planning', 'tech', 'DE', 1990), /^BAT /);
    assert.match(grade('planning', 'tech', 'DE', 2010), /^E /);
    assert.match(grade('revenue', 'agent', 'US', 2000, 'NY'), /^SG-/);
    assert.equal(grade('revenue', 'agent', 'US', 2000, 'CA'), null, 'no numbered schedule modelled for California');
    assert.equal(grade('nursing', 'rn', 'GB', 1995), 'D');
    assert.equal(grade('nursing', 'rn', 'GB', 2010), 'Band 5');
    assert.equal(grade('medical', 'resident', 'GB', 2010), 'FY1–FY2');
    assert.equal(grade('medical', 'head', 'GB', 1970), 'Consultant', 'no clinical directors before 1990');
    assert.equal(grade('police', 'sergeant', 'GB', 2000), 'Sergeant scale', 'the police on their own scales, not the council\'s');
  },
  'fast streams open and close in their years'() {
    const gb = life('GB', 'london', 1990);
    assert.ok(directEntryRoutes(gb.state, 'gb_ministry').some((r) => r.id === 'fastStream'));
    assert.ok(directEntryInEra(gb.state, 'fastStream') && !directEntryInEra(gb.state, 'adminTrainee'));
    const fr = life('FR', 'paris', 1980);
    assert.ok(directEntryInEra(fr.state, 'ena') && !directEntryInEra(fr.state, 'insp'));
    const us = life('US', 'dc', 1970);
    assert.ok(!directEntryInEra(us.state, 'pmi'), 'the Presidential Management Interns began in 1977');
  },
  'a desk officer can transfer between departments, keeping grade and step'() {
    const { engine, state } = life('US', 'dc', 2000);
    const j = job(engine, state, 'ministry', 'specialist', 'dc');
    j.performance = 100; j.step = 4;
    const opts = transferOptions(state);
    assert.ok(opts.length && opts.every((o) => o.level.grade <= j.grade), opts.map((o) => o.p.id).join());
    let moved = false;
    for (let i = 0; i < 12 && !moved; i++) { state.yearly = {}; engine.dispatch('civilService.transfer', opts[0].p.id); moved = state.career.job?.professionId === opts[0].p.id; }
    assert.ok(moved);
    assert.equal(state.career.job.step, 4);
  },
  'before 1883 federal jobs were the party\'s'() {
    const { engine, state } = life('US', 'nyc', 1860);
    job(engine, state, 'customs', 'officer', 'nyc');
    assert.ok(patronagePost(state, state.career.job));
    state.prompts = [];
    const ctx = engine.context();
    CivilServiceModule.resolvers.spoils(ctx, {}, 'go');
    assert.ok(!state.career.job, 'cleared the desk');
    const later = life('US', 'nyc', 1900);
    job(later.engine, later.state, 'customs', 'officer', 'nyc');
    assert.ok(!patronagePost(later.state, later.state.career.job), 'the merit system from the Pendleton Act');
  },
  'departments have heads and histories'() {
    const { engine, state } = life('US', 'dc', 1960);
    job(engine, state, 'fbi', 'agent', 'dc');
    assert.equal(headOf(state).name, 'J. Edgar Hoover');
    const c = life('US', 'nyc', 2005);
    job(c.engine, c.state, 'customs', 'officer', 'nyc');
    assert.ok(deptHistory(c.state).some((r) => r.year === 2003), 'Homeland Security');
    clean(VIEWS.agencies(c.state));
    assert.ok(VIEWS.agencies(c.state).includes('Homeland Security'));
  },
  'the legislature\'s staff and the elections office, in each country\'s words'() {
    const gb = life('GB', 'london', 1990);
    assert.ok(professionsFor(gb.state).some((p) => p.id === 'legislativeService'));
    const j = job(gb.engine, gb.state, 'legislativeService', 'clerk', 'london');
    assert.equal(periodText(j.title), 'Clerk of the House of Commons');
    assert.match(j.employer.name, /House of Commons/);
    const e = job(gb.engine, gb.state, 'elections', 'registrar', 'london');
    assert.equal(periodText(e.title), 'Electoral Services Manager');
  },
  'unions under their old names; federations and works councils by year'() {
    assert.equal(unionNameIn('Unison', 1980), 'NALGO');
    assert.equal(unionNameIn('Unison', 2000), 'Unison');
    assert.equal(unionNameIn('ver.di', 1990), 'ÖTV');
    assert.equal(federationOf('US', 1950), 'the AFL Executive Council');
    assert.equal(federationOf('US', 1960), 'the AFL-CIO Executive Council');
    assert.equal(federationOf('DE', 1940), null, 'no free unions under the Nazis');
    const { engine, state } = life('DE', 'berlin', 1998);
    job(engine, state, 'manufacturing', getProfession('manufacturing').levels[0].id, 'berlin');
    assert.equal(worksCouncilOf(state), 'Betriebsrat');
    let won = false;
    for (let i = 0; i < 15 && !won; i++) { state.yearly = {}; engine.dispatch('unionLife.standCouncil'); won = Boolean(state.unions?.council); }
    assert.ok(won, 'elected to the works council');
    clean(VIEWS.career(state));
    assert.ok(VIEWS.career(state).includes('Betriebsrat'));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} civil-service test(s) failed`); process.exit(1); }
