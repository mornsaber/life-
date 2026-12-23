/**
 * The Public Service section (Jobs, Exams & Vetting, Agencies, International), the careers it gained
 * (customs, immigration, parks, the central bank), the pay schedules' own grade names by country and
 * year, and the union posts above the local.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession, professionsFor, PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { officialGrade } from '../src/modules/career/PaySchedules.js';
import { payGradeLabel } from '../src/modules/career/PayGrades.js';
import { centralBankOf } from '../src/modules/content/packs/careers-public.js';
import { periodTitle, setEraYear } from '../src/modules/world/Eras.js';
import { myUnion, roleTitle, rolePay, runEligibility } from '../src/modules/career/LaborUnions.js';
import { VIEWS, SECTIONS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };
const life = (countryId, region, y) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 30, gender: 'male' });
  state.character.birthYear = y - 30; state.character.age = 30; state.character.regionId = region; state.prompts = [];
  return { engine, state };
};
const grades = (pid, cc, y) => { const p = getProfession(pid); return Object.fromEntries(p.levels.map((l) => [l.id, officialGrade(p, l.grade, { levelId: l.id, title: l.title, track: l.track }, cc, y)])); };

const tests = {
  'Public Service is its own section: jobs, exams, agencies, international'() {
    const sec = SECTIONS.find((s) => s.id === 'public');
    assert.deepEqual(sec.tabs.map((t) => t.id), ['gov', 'govexams', 'agencies', 'intlorgs']);
    assert.ok(!SECTIONS.find((s) => s.id === 'work').tabs.some((t) => t.id === 'gov'), 'no longer under Work');
    const { state } = life('US', 'nyc', 2000);
    for (const t of sec.tabs) clean(VIEWS[t.id](state, {}));
    const career = VIEWS.career(state, { jobField: 'all' });
    const gov = VIEWS.gov(state, { jobField: 'all' });
    assert.ok(career.includes('Public Service jobs'), 'the career board points to the government jobs');
    assert.ok(!career.includes('U.S. Border Patrol'), 'government jobs left the Career board');
    assert.ok(gov.includes('U.S. Border Patrol') && gov.includes('Police'), 'and are on the Public Service board');
    assert.ok(career.includes('Teachers') || career.includes('K-12') || career.includes('Teaching'), 'teaching stays on the Career board too');
    assert.ok(VIEWS.agencies(state).includes('New York City Police Department'), "the city's agencies are listed");
  },
  'customs and immigration in the words of their day'() {
    const { engine, state } = life('US', 'nyc', 1920);
    const job = hire(engine.context(), { professionId: 'immigration', levelId: 'officer', employer: createEmployer(new Random(1), state, getProfession('immigration'), 'nyc') });
    assert.match(job.employer.name, /Ellis Island/);
    try {
      setEraYear(1920);
      assert.equal(periodTitle('Immigration Services Officer', 'male', 'immigration'), 'Immigrant Inspector');
      setEraYear(1960);
      assert.equal(periodTitle('Immigration Services Officer', 'male', 'immigration'), 'Immigration Inspector');
      setEraYear(1930);
      assert.equal(periodTitle('Port Director', 'male', 'customs'), 'Collector of Customs');
      setEraYear(2010);
      assert.equal(periodTitle('Port Director', 'male', 'customs'), 'Port Director');
      setEraYear(1960);
      assert.equal(periodTitle('Counselor (FS-1)', 'male', 'foreignService'), 'Counselor (FSO-2)');
      setEraYear(1990);
      assert.equal(periodTitle('Director (AD14)', 'male', 'euInstitutions'), 'Director (A2)');
    } finally { setEraYear(null); }
  },
  'each country has its own central bank, from its founding'() {
    assert.equal(centralBankOf('GB', 1960), 'Bank of England');
    assert.equal(centralBankOf('DE', 1950), 'Bank deutscher Länder');
    assert.equal(centralBankOf('US', 1900), null);
    const gb = life('GB', 'london', 1960);
    assert.ok(professionsFor(gb.state).some((p) => p.id === 'centralBank'), 'British citizens at home can apply');
    const us = life('US', 'nyc', 1900);
    assert.ok(!professionsFor(us.state).some((p) => p.id === 'centralBank'), 'no Federal Reserve before 1914');
    assert.ok(PROFESSIONS.parksRecreation && PROFESSIONS.customs, 'the new careers are on the books');
  },
  'pay grades carry the schedule names of their service and year'() {
    assert.equal(grades('fbi', 'US', 1960).sac, 'GS-17', 'supergrades before the SES');
    assert.equal(grades('fbi', 'US', 2000).sac, 'SES');
    assert.match(grades('ministry', 'US', 1940).analyst, /^P-\d$/, 'the Classification Act of 1923');
    assert.equal(grades('foreignService', 'US', 1960).fs3, 'FSO-4');
    assert.equal(grades('foreignService', 'US', 2000).mc, 'FE-MC');
    assert.equal(grades('postal', 'US', 2000).carrier, 'PS-5');
    assert.equal(grades('gb_ministry', 'GB', 1960).analyst, 'Executive Class');
    assert.equal(grades('gb_ministry', 'GB', 1990).chief, 'Grade 5');
    assert.equal(grades('gb_ministry', 'GB', 2010).chief, 'SCS Pay Band 1');
    assert.equal(grades('de_ministry', 'DE', 2000).chief, 'A 16');
    assert.equal(grades('in_ministry', 'IN', 2020).chief, 'Pay Level 14');
    assert.ok(Object.values(grades('unSecretariat', 'US', 2000)).includes('ASG') && Object.values(grades('unSecretariat', 'US', 2000)).includes('P-3'));
    assert.ok(Object.values(grades('unSecretariat', 'US', 1930)).every((g) => g === null), 'no P-grades in the League of Nations');
    assert.ok(Object.values(grades('euInstitutions', 'FR', 1990)).some((g) => g === 'A2'), 'A-grades before the 2004 reform');
    const { engine, state } = life('GB', 'london', 2010);
    hire(engine.context(), { professionId: 'gb_ministry', levelId: 'specialist', employer: createEmployer(new Random(1), state, getProfession('gb_ministry'), 'london') });
    assert.equal(payGradeLabel(state.career.job, 'GB'), 'HEO');
  },
  'a union career goes past the local, with its own names'() {
    const { engine, state } = life('GB', 'london', 1985);
    const prof = PROFESSIONS.education;
    const employer = createEmployer(new Random(2), state, prof, 'london');
    employer.union ??= { name: prof.union.name, strike: false, duesRate: 0.013, agencyFee: false, contractYearsLeft: 3 };
    hire(engine.context(), { professionId: 'education', levelId: prof.levels[0].id, employer });
    engine.dispatch('career.joinUnion');
    const u = myUnion(state);
    assert.ok(u, 'a member of the teachers\' union');
    assert.equal(roleTitle(state, 'general'), 'General Secretary');
    assert.equal(roleTitle(state, 'president'), 'Branch Secretary');
    const mine = state.unions.mine;
    mine.role = 'president'; mine.standing = 90;
    assert.ok(runEligibility(state, 'regional').ok);
    assert.ok(!runEligibility(state, 'general').ok, 'one step at a time');
    assert.ok(rolePay(u, 'general') > rolePay(u, 'regional') && rolePay(u, 'regional') > rolePay(u, 'steward'));
    engine.dispatch('unions.run', 'regional');
    assert.equal(mine.candidacy, 'regional');
    for (let i = 0; i < 10 && mine.role !== 'regional'; i++) {
      if (!mine.candidacy && mine.role !== 'regional') { mine.standing = 95; engine.dispatch('unions.run', 'regional'); }
      engine.ageUp(); state.prompts = [];
      if (!state.career.job) break;
    }
    if (state.career.job) {
      assert.equal(mine.role, 'regional', 'the convention elects you');
      assert.ok(!u.president.player, 'the branch passes to its vice-chair');
      clean(VIEWS.career(state));
    }
  },
  'chosen as the CIA\'s deputy director, you hold the post by its real title, then hand it back'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
    const state = engine.newLife({ countryId: 'US', startYear: 1945, gender: 'male' });
    for (let i = 0; i < 50; i++) { engine.autoResolve(); state.prompts = []; state.stats.health = 100; engine.ageUp(); }
    state.prompts = [];
    const ctx = engine.context();
    const p = getProfession('intelligence');
    hire(ctx, { professionId: 'intelligence', levelId: 'divisionChief', employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
    const before = state.career.job.salary;
    state.prompts.push({ id: 'dd', type: 'vocation.elite', title: 'x', options: [{ id: 'accept' }, { id: 'decline' }], data: { pack: 'agencies', id: 'director', name: 'Deputy Director of Central Intelligence' } });
    engine.resolvePrompt('dd', 'accept');
    const job = state.career.job;
    assert.equal(job.levelId, 'deputyDirector', 'raised to the top rung');
    assert.equal(job.title, 'Deputy Director of Central Intelligence');
    assert.ok(job.salary > before, 'paid as one');
    clean(VIEWS.career(state, {}));
    assert.doesNotMatch(VIEWS.career(state, {}), /next: Deputy Director for/, 'no subordinate post as the next step');
    // The term runs out: the rung stays, the title goes back.
    state.vocation.agencies.elite.until = state.character.age;
    for (let i = 0; i < 3 && job.appointedTitle; i++) { state.prompts = []; engine.ageUp(); }
    assert.ok(!job.appointedTitle);
    assert.equal(job.title, 'Deputy Director');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} public-service test(s) failed`); process.exit(1); }
