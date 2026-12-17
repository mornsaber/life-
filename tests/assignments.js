/**
 * Postings within a rank (career/Assignments.js): a detective is a constable or a sergeant posted
 * to CID, not a separate ladder.
 *
 *   node tests/assignments.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire, applyLevel } from '../src/modules/career/CareerEngine.js';
import { getProfession, PROFESSION_LIST } from '../src/modules/career/JobTrees.js';
import { ladderFor, levelById } from '../src/modules/career/Ladder.js';
import { assignmentsFor, migrateAssignmentLevel, assignedTitle, applyAssignment } from '../src/modules/career/Assignments.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { jobInsignia } from '../src/ui/Insignia.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function cop(countryId = 'US', levelId = 'officer', year = 1990, pid = 'police') {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - 30 });
  state.character.age = 30;
  state.prompts = [];
  const ctx = engine.context();
  const prof = PROFESSION_LIST.find((p) => (p.template ?? p.id) === pid && (p.country ?? 'US') === countryId) ?? getProfession(pid);
  const employer = createEmployer(ctx.rng, state, prof, state.character.regionId);
  employer.size = 'large';
  hire(ctx, { professionId: prof.id, levelId, employer });
  state.career.job.yearsAtEmployer = 6;
  state.career.job.performance = 95;
  state.career.job.boss = 95;
  state.prompts = [];
  return { engine, state };
}
const post = (engine, state, id) => { for (let i = 0; i < 30 && state.career.job.assignment?.id !== id; i++) { state.yearly = {}; engine.dispatch('assignments.request', id); } };

const tests = {
  'a detective rises through the grades: NYPD Third, Second and First Grade, LAPD I to III, each paying more'() {
    const st = { character: { countryId: 'US' } };
    const nypd = { detective: 'Detective Third Grade', seniorDetective: 'Detective First Grade' };
    const t = (g, tm = nypd, base = 'Police Officer') => assignedTitle(st, { professionId: 'police', levelId: 'officer', titleMap: tm, assignment: { id: 'cid', since: 20, grade: g } }, base);
    assert.deepEqual([0, 1, 2].map((g) => t(g)), ['Detective Third Grade', 'Detective Second Grade', 'Detective First Grade']);
    assert.deepEqual([0, 1, 2].map((g) => t(g, { detective: 'Detective I', seniorDetective: 'Detective III' }, 'Police Officer II')), ['Detective I', 'Detective II', 'Detective III']);
    const job = { professionId: 'police', levelId: 'officer', title: 'Police Officer', titleMap: nypd, abilities: [], assignment: { id: 'cid', since: 20, grade: 0 } };
    applyAssignment(st, job);
    const pay0 = job.assignmentPay;
    job.assignment.grade = 2;
    applyAssignment(st, job);
    assert.ok(job.assignmentPay > pay0, 'first grade pays more than third');
    assert.equal(job.title, 'Detective First Grade');
  },
  'no one is promoted onto a separate detective ladder'() {
    const ladder = ladderFor(getProfession('police'), 'enterprise').map((l) => l.id);
    for (const id of ['detective', 'seniorDetective', 'detSergeant', 'detLieutenant', 'detCaptain']) assert.ok(!ladder.includes(id), id);
    assert.ok(ladder.includes('sergeant') && ladder.includes('lieutenant'));
    const fire = ladderFor(getProfession('fire'), 'large').map((l) => l.id);
    assert.ok(!fire.includes('investigator') && !fire.includes('inspector'));
  },
  'a Detective (the old detective rung) posted to the bureau stays a Detective, not a "Detective Detective"'() {
    const { engine, state } = cop('US', 'detective');
    post(engine, state, 'cid');
    assert.doesNotMatch(state.career.job.title, /Detective Detective/);
  },
  'an American officer posted to the Detective Bureau is a Detective; a sergeant a Detective Sergeant'() {
    const { engine, state } = cop('US', 'officer');
    post(engine, state, 'cid');
    assert.equal(state.career.job.title, 'Detective');
    assert.equal(state.career.job.levelId, 'officer', 'the rank stays');
    const s = cop('US', 'sergeant');
    post(s.engine, s.state, 'cid');
    assert.equal(s.state.career.job.title, 'Detective Sergeant');
    s.engine.dispatch('assignments.leave');
    assert.equal(s.state.career.job.title, 'Sergeant');
  },
  'a British constable becomes a Detective Constable, and keeps a constable\'s badge'() {
    const { engine, state } = cop('GB', 'officer');
    const before = jobInsignia(state.career.job, getProfession(state.career.job.professionId), 'GB');
    post(engine, state, 'cid');
    assert.match(state.career.job.title, /^Detective Constable/);
    assert.equal(jobInsignia(state.career.job, getProfession(state.career.job.professionId), 'GB'), before);
  },
  'postings of their day: no armed response in 1930, no dogs before 1946'() {
    const { state } = cop('GB', 'officer', 1930);
    const by = Object.fromEntries(assignmentsFor(state).map((o) => [o.def.id, o]));
    assert.equal(by.armed.ok, false);
    assert.equal(by.k9.ok, false);
    assert.equal(by.cid.ok, true);
  },
  'promoted while in CID: Detective Sergeant'() {
    const { engine, state } = cop('US', 'senior');
    post(engine, state, 'cid');
    const job = state.career.job;
    applyLevel(job, levelById(getProfession(job.professionId), 'sergeant'));
    engine.context().emit('career:promoted', { job });
    assert.equal(job.title, 'Detective Sergeant');
  },
  'an old save on the detective ladder becomes a posted rank'() {
    const { state } = cop('US', 'officer');
    const job = state.career.job;
    applyLevel(job, levelById(getProfession('police'), 'detSergeant'));
    assert.ok(migrateAssignmentLevel(state, job, applyLevel));
    assert.equal(job.levelId, 'sergeant');
    assert.equal(job.assignment.id, 'cid');
    assert.equal(job.title, 'Detective Sergeant');
  },
  'the career tab shows postings'() {
    const { state } = cop('US', 'officer');
    assert.match(VIEWS.career(state, {}), /Postings/);
  },
  'a posting has a life: moments, a call to make, a dog that retires'() {
    let saw = { log: false, prompt: false };
    for (const [cc, lvl, pid, postId] of [['US', 'officer', 'police', 'traffic'], ['US', 'agent', 'borderPatrol', 'borstar'], ['US', 'officer', 'corrections', 'gang'], ['US', 'firefighter', 'fire', 'prevention']]) {
      const { engine, state } = cop(cc, lvl, 2005, pid);
      post(engine, state, postId);
      assert.equal(state.career.job.assignment?.id, postId, `${pid} posted to ${postId}`);
      for (let i = 0; i < 12; i++) {
        state.prompts = [];
        engine.ageUp();
        const pr = (state.prompts ?? []).find((x) => x.type === 'postingLife.choice');
        if (pr) { saw.prompt = true; engine.resolvePrompt(pr.id, pr.options[0].id); }
        if (!state.career.job?.assignment) break;
      }
      if ((state.log ?? state.history ?? []).length) saw.log = true;
    }
    assert.ok(saw.prompt, 'a posting\'s decision came up in twelve years');
    const k = cop('US', 'officer', 1990, 'police');
    post(k.engine, k.state, 'k9');
    k.state.career.job.assignment.since -= 9;
    for (let i = 0; i < 6 && !k.state.career.job.assignment?.dogRetired; i++) { k.state.prompts = []; k.engine.ageUp(); }
    assert.ok(k.state.career.job.assignment?.dogRetired, 'the dog retires');
  },
  'border patrol, prisons and game wardens: specialist work is a posting, not a rung'() {
    const b = cop('US', 'agent', 2005, 'borderPatrol');
    const ladder = ladderFor(getProfession(b.state.career.job.professionId), 'large').map((l) => l.id);
    assert.ok(!ladder.includes('bortac'), 'BORTAC is not a promotion');
    post(b.engine, b.state, 'bortac');
    assert.equal(b.state.career.job.title, 'BORTAC Tactical Unit Agent', 'a posted agent takes the unit\'s title');
    assert.ok(!assignmentsFor(cop('US', 'agent', 1980, 'borderPatrol').state).find((o) => o.def.id === 'bortac').ok, 'no BORTAC before 1984');
    const c = cop('US', 'officer', 2000, 'corrections');
    post(c.engine, c.state, 'gang');
    assert.equal(c.state.career.job.title, 'Gang Intelligence Officer');
    const w = cop('US', 'warden', 1990, 'gameWarden');
    post(w.engine, w.state, 'aviation');
    assert.equal(w.state.career.job.title, 'Warden Pilot');
    // A sergeant posted keeps the rank's title and adds the unit.
    const sg = cop('US', 'sergeant', 2000, 'corrections');
    post(sg.engine, sg.state, 'cert');
    assert.equal(sg.state.career.job.title, 'Corrections Sergeant, Emergency Response Team');
  },
  'fire and ambulance postings share a section with their teams, kept in step'() {
    const { engine, state } = cop('US', 'firefighter', 1995, 'fire');
    assert.ok(state.fireLife, 'firehouse life set up');
    const html = VIEWS.career(state, {});
    assert.match(html, /Postings (&amp;|&) special teams/);
    assert.ok(!/fireLife\.team[^>]*techRescue/.test(html), 'technical rescue shows once, as a posting');
    post(engine, state, 'rescue');
    assert.ok(state.fireLife.teams.techRescue, 'the rescue posting puts you on the rescue team');
    engine.dispatch('fireLife.team', 'techRescue');
    assert.equal(state.career.job.assignment, undefined, 'leaving the team ends the posting');
    const m = cop('US', 'paramedic', 2000, 'ems');
    assert.ok(m.state.ems, 'ambulance life set up');
    assert.match(VIEWS.career(m.state, {}), /Postings (&amp;|&) special assignments/);
    post(m.engine, m.state, 'tactical');
    assert.ok(m.state.ems.assignments.tactical, 'the tactical posting is the tactical medic assignment');
    m.engine.dispatch('assignments.leave');
    assert.ok(!m.state.ems.assignments.tactical, 'leaving the posting leaves the assignment');
  },
  'police postings and specialty units are one list, kept in step'() {
    const { engine, state } = cop('US', 'officer');
    const html = VIEWS.career(state, {});
    assert.match(html, /Postings &amp; specialty units|Postings & specialty units/);
    assert.ok(!/<h3[^>]*>[^<]*Postings<\/h3>/.test(html) && !/card-title[^>]*>[^<]*🗂️ Postings</.test(html), 'no separate Postings card for a police officer');
    assert.ok(!html.includes("'police.unit', 'k9'") && !/police\.unit[^>]*k9/.test(html), 'K-9 shows once, as a posting');
    post(engine, state, 'k9');
    assert.equal(state.police.unit, 'k9', 'the K-9 posting puts you in the dog unit');
    engine.dispatch('assignments.leave');
    assert.equal(state.police.unit, null, 'leaving the posting leaves the unit');
    post(engine, state, 'traffic');
    for (let i = 0; i < 30 && state.police.unit !== 'narcotics'; i++) { state.yearly = {}; engine.dispatch('police.unit', 'narcotics'); }
    assert.equal(state.police.unit, 'narcotics');
    assert.equal(state.career.job.assignment, undefined, 'joining another unit ends the posting');
    assert.ok(!/,/.test(state.career.job.title), `back to the rank's own title: ${state.career.job.title}`);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
