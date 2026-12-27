/**
 * Degrees earned through work (education/SponsoredDegrees.js): a company-paid MBA is a real
 * degree record (school, year, field, level) on the résumé and the Education tab, meets an
 * MBA requirement, keeps its bond, comes back on old saves, and keeps its dates by country.
 *
 *   node tests/sponsoredmba.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, meetsEducation } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { VOCATIONS, vocationOf, courseOptions } from '../src/modules/career/Vocations.js';
import { leaveJob } from '../src/modules/career/CareerEngine.js';
import { hasMba } from '../src/modules/org/Executives.js';
import { syncCourseDegrees, SponsoredDegreesModule } from '../src/modules/education/SponsoredDegrees.js';
import { mbaFrom, mbaOffered, sponsoredMbaOpen } from '../src/modules/education/BusinessSchools.js';
import { enrollmentEligibility } from '../src/modules/education/EducationEngine.js';
import { resolveWorkEvent } from '../src/modules/career/WorkplaceEvents.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const BIZ = VOCATIONS.business;

function executive({ cc = 'US', year = 1995, level = 'specialist', size = 'enterprise', seed = 2 } = {}) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'male', countryId: cc, startYear: year - 30 });
  state.character.age = 30; state.prompts = []; engine.ageUp(); state.prompts = [];
  const ctx = engine.context();
  Object.assign(state.stats, { smarts: 80, health: 90 });
  state.education.degrees.push({ type: 'bachelor', programId: 'bachelor', major: 'business', schoolId: 'state', gpa: 3.4, year: 22 });
  const p = getProfession('corporate');
  const employer = createEmployer(ctx.rng, state, p, state.character.regionId);
  employer.size = size;
  hire(ctx, { professionId: 'corporate', levelId: level, employer });
  state.finances.cash = 200000;
  return { engine, state, ctx };
}
const finishCourse = (engine, state) => { for (let i = 0; i < 3; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); } state.prompts = []; };

const tests = {
  'a company MBA from the business pack is a real degree: résumé, Education tab, MBA requirement'() {
    const { engine, state } = executive();
    const opt = courseOptions(state, BIZ).find((o) => o.course.id === 'mba');
    assert.ok(opt && !opt.reason, `MBA open: ${opt?.reason}`);
    assert.equal(opt.cost, 0, 'an enterprise employer pays the whole MBA');
    const cash = state.finances.cash;
    engine.dispatch('vocation.course', 'business:mba');
    assert.equal(state.finances.cash, cash, 'nothing out of your pocket');
    assert.ok(vocationOf(state, BIZ).inCourse?.id === 'mba', 'under way');
    finishCourse(engine, state);
    const d = state.education.degrees.find((x) => x.programId === 'mba');
    assert.ok(d, 'the finished MBA is in state.education.degrees');
    assert.equal(d.type, 'master');
    assert.equal(d.major, 'business');
    assert.ok(d.schoolName, 'an institution');
    assert.ok(Number.isInteger(d.year), 'a year');
    assert.ok(d.sponsor?.bondUntil > d.year, 'a bond after it');
    assert.ok(meetsEducation(state, { program: 'mba' }), 'counts for an MBA-required post');
    assert.ok(meetsEducation(state, { level: 'master' }), "counts as a master's");
    assert.ok(hasMba(state), 'boards see it');
    assert.match(VIEWS.school(state), /Master of Business Administration/, 'on the Education tab');
    assert.match(VIEWS.resume(state), /Master of Business Administration/, 'on the résumé');
    assert.equal(state.education.degrees.filter((x) => x.programId === 'mba').length, 1, 'recorded once');
  },
  'leaving before the bond is served repays a share; a redundancy waives it'() {
    const { engine, state, ctx } = executive({ seed: 4 });
    engine.dispatch('vocation.course', 'business:mba');
    finishCourse(engine, state);
    const d = state.education.degrees.find((x) => x.programId === 'mba');
    assert.ok(d?.sponsor?.paid > 0, 'the employer paid');
    const cash = state.finances.cash;
    leaveJob(ctx, 'Quit');
    assert.ok(state.finances.cash < cash, 'repaid part of the tuition');
    assert.ok(d.sponsor.settled);
    const b = executive({ seed: 5 });
    b.engine.dispatch('vocation.course', 'business:mba');
    finishCourse(b.engine, b.state);
    const cash2 = b.state.finances.cash;
    leaveJob(b.ctx, 'Laid off in a restructuring');
    assert.equal(b.state.finances.cash, cash2, 'a layoff waives the bond');
  },
  'an old save with a finished company MBA gets its degree on load'() {
    const { state } = executive({ seed: 6 });
    const v = vocationOf(state, BIZ);
    v.courses.mba = 28; v.history.push('mba');
    assert.ok(!state.education.degrees.some((x) => x.programId === 'mba'), 'the old bug: no degree');
    SponsoredDegreesModule.init(state);
    const d = state.education.degrees.find((x) => x.programId === 'mba');
    assert.ok(d && d.year === 28 && d.type === 'master', 'migrated with its year');
    assert.equal(syncCourseDegrees(state).length, 0, 'and only once');
  },
  'the work event "Company-Paid MBA?" enrols you part-time, the company pays, and you graduate with the degree'() {
    const { engine, state, ctx } = executive({ seed: 7 });
    assert.ok(sponsoredMbaOpen(state));
    resolveWorkEvent(ctx, { eventId: 'bz.mba' }, 'yes');
    const e = state.education.enrolled;
    assert.ok(e?.programId === 'mba' && e.pace === 'part' && e.sponsor, 'enrolled part-time, sponsored');
    const loans = state.finances.loans;
    for (let i = 0; i < 6 && state.education.enrolled; i++) { state.prompts = []; state.stats.health = 90; state.stats.smarts = 85; state.education.enrolled.studiedThisYear = true; engine.ageUp(); }
    assert.equal(state.finances.loans, loans, 'no student loans: the company paid');
    const d = state.education.degrees.find((x) => x.programId === 'mba');
    assert.ok(d, 'graduated with an MBA');
    assert.ok(d.partTime && d.sponsor?.paid > 0 && d.sponsor.bondUntil === d.year + 3, 'sponsored, with a three-year bond');
    assert.ok(meetsEducation(state, { program: 'mba' }));
  },
  'MBAs keep their dates: Harvard 1908, INSEAD 1959, London 1965'() {
    assert.equal(mbaFrom('US'), 1908);
    assert.equal(mbaFrom('FR'), 1959);
    assert.equal(mbaFrom('GB'), 1965);
    const fr = executive({ cc: 'FR', year: 1950, seed: 8 });
    assert.ok(!mbaOffered(fr.state), 'no MBA in France in 1950');
    assert.ok(!courseOptions(fr.state, BIZ).some((o) => o.course.id === 'mba'), 'not offered as a course');
    assert.ok(!enrollmentEligibility(fr.state, 'mba', 'state_FR', 'business').ok, 'nor at university');
    const us = executive({ cc: 'US', year: 1950, seed: 9 });
    assert.ok(mbaOffered(us.state), 'an American MBA in 1950');
    setCurrentCountry('US');
  },
  'a doctorate a lab put you through, an MPH, and a 1950s Diploma in Public Health are on the record'() {
    const { state } = executive({ seed: 10 });
    state.vocation ??= {};
    state.vocation.science = { courses: { phd: 33 }, history: ['phd'], postings: [], awards: [], record: [] };
    state.vocation.social = { courses: { mph: 31 }, history: ['mph'], postings: [], awards: [], record: [] };
    syncCourseDegrees(state);
    assert.ok(state.education.degrees.some((d) => d.programId === 'phd' && d.type === 'doctorate'));
    assert.ok(state.education.degrees.some((d) => d.programId === 'mph'), 'an MPH in the 1990s');
    const old = executive({ year: 1955, seed: 11 }).state;
    old.vocation ??= {};
    old.vocation.medicine = { courses: { publicHealth: 30 }, history: ['publicHealth'], postings: [], awards: [], record: [] };
    syncCourseDegrees(old);
    const dph = old.education.degrees.find((d) => d.viaWork === 'publicHealth');
    assert.ok(dph && dph.type === 'certificate' && /Diploma in Public Health/.test(dph.label), 'a diploma before the MPH was usual');
    assert.match(VIEWS.resume(old), /Diploma in Public Health/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
