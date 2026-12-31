/**
 * School years and teen years: named teachers, subjects of the day, reports in the country's own
 * form, the exam of the era (CSE for the secondary modern), the cane's end, and the teen laws of
 * the day (tobacco, drink, driving), within the five-decision cap.
 *
 *   node tests/schoolyears.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { subjectsHere, reportFor, dinnerHere, teacherTitle } from '../src/modules/education/SchoolYears.js';
import { leavingExam } from '../src/modules/education/SchoolDays.js';
import { tobaccoAge } from '../src/modules/life/TeenYears.js';
import { schoolRecordCard } from '../src/ui/views/SchoolRecordView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(countryId = 'US', startYear = 1950, seed = 5) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  return { engine, state };
}
const at = (state, year, age) => { state.character.age = age; state.currentYear = year; state.character.birthYear = year - age; };

const tests = {
  'a school childhood: a named first teacher, subjects, reports, and no more than five decisions a year'() {
    for (const [cc, y, seed] of [['GB', 1950, 3], ['US', 1960, 4], ['FR', 1925, 6], ['JP', 1975, 7]]) {
      const { engine, state } = life(cc, y, seed);
      engine.promptBudget = 5;
      const lines = [];
      let mine = 0;
      for (let a = 0; a < 17 && state.character.alive; a++) {
        engine.ageUp();
        for (const e of state.log.at(-1).entries) lines.push(e.text);
        assert.ok(state.prompts.length <= 5, `${cc}: ${state.prompts.length} prompts at ${state.character.age}`);
        mine += state.prompts.filter((p) => /^(schoolYears|teenYears)\./.test(p.type)).length;
        for (let g = 0; g < 20 && state.prompts.length; g++) { const p = state.prompts[0]; engine.resolvePrompt(p.id, p.options.find((o) => o.tone !== 'danger')?.id ?? p.options[0].id); if (state.prompts[0] === p) state.prompts.shift(); }
      }
      assert.ok(mine <= 1, `${cc}: at most one school-years decision a life`);
      if (state.schoolYears?.seen?.firstTeacher) {
        assert.ok(state.schoolYears.teachers.some((t) => t.role === 'first' && t.name), `${cc}: first teacher named`);
        assert.ok(lines.some((t) => /teacher|schoolmaster/i.test(t)), `${cc}: teacher line`);
        assert.ok(state.schoolYears.fav && state.schoolYears.worst && state.schoolYears.fav !== state.schoolYears.worst, `${cc}: subjects`);
      }
    }
    setCurrentCountry('US');
  },
  'subjects follow the era and the country'() {
    const { state } = life('GB', 1930);
    at(state, 1930, 10);
    state.character.gender = 'female';
    assert.ok(subjectsHere(state).includes('needlework') || subjectsHere(state).includes('domestic science'));
    assert.ok(!subjectsHere(state).includes('computers'));
    at(state, 1995, 10);
    assert.ok(subjectsHere(state).includes('computers'));
    assert.ok(!subjectsHere(state).includes('needlework'));
    const r = life('PL', 1965).state; at(r, 1965, 12);
    assert.ok(subjectsHere(r).includes('Russian'));
    setCurrentCountry('US');
  },
  'reports come in the form of the country'() {
    const rng = new Random(9);
    const fr = life('FR', 1960).state; at(fr, 1960, 12);
    assert.match(reportFor(fr, rng).text, /bulletin.*out of 20/);
    const de = life('DE', 1960).state; at(de, 1960, 12);
    assert.match(reportFor(de, rng).text, /Zeugnis/);
    const ru = life('RU', 1960).state; at(ru, 1960, 12);
    assert.match(reportFor(ru, rng).text, /dnevnik/);
    const us = life('US', 1955).state; at(us, 1955, 12);
    assert.match(reportFor(us, rng).text, /report card.*deportment/);
    setCurrentCountry('US');
  },
  'teacher titles and school dinners of the day'() {
    const de = life('DE', 1960).state; at(de, 1960, 8);
    assert.equal(teacherTitle(de, true, false, { first: 'Anna', last: 'Becker' }), 'Fräulein Becker');
    at(de, 1990, 8);
    assert.equal(teacherTitle(de, true, false, { first: 'Anna', last: 'Becker' }), 'Frau Becker');
    const gb = life('GB', 1900).state; at(gb, 1900, 8);
    assert.match(dinnerHere(gb), /no school dinners/);
    at(gb, 1960, 8);
    assert.match(dinnerHere(gb), /semolina/);
    const us = life('US', 1940).state; at(us, 1940, 8);
    assert.match(dinnerHere(us), /pail/);
    at(us, 1960, 8);
    assert.match(dinnerHere(us), /National School Lunch Act/);
    setCurrentCountry('US');
  },
  'the CSE for the secondary modern, O-levels for the grammar, GCSEs from 1988'() {
    const { state } = life('GB', 1970);
    at(state, 1970, 16);
    state.schooling = { ...(state.schooling ?? {}), track: 'general' };
    assert.equal(leavingExam(state), 'CSEs');
    state.schooling.track = 'academic';
    assert.equal(leavingExam(state), 'O-levels');
    at(state, 1960, 16); state.schooling.track = 'general';
    assert.equal(leavingExam(state), 'O-levels');
    at(state, 1990, 16);
    assert.equal(leavingExam(state), 'GCSEs');
    setCurrentCountry('US');
  },
  'the age to buy tobacco by law and year'() {
    const gb = life('GB', 1950).state; at(gb, 1950, 15);
    assert.equal(tobaccoAge(gb), 16);
    at(gb, 2010, 15);
    assert.equal(tobaccoAge(gb), 18);
    at(gb, 1905, 15);
    assert.equal(tobaccoAge(gb), null);
    const us = life('US', 2021).state; at(us, 2021, 15);
    assert.equal(tobaccoAge(us), 21);
    const jp = life('JP', 1950).state; at(jp, 1950, 15);
    assert.equal(tobaccoAge(jp), 20);
    setCurrentCountry('US');
  },
  'the school record card folds and shows the laws of the day'() {
    const { state } = life('GB', 1960);
    at(state, 1960, 14);
    state.schoolYears = { seen: {}, teachers: [{ role: 'first', name: 'Miss Wood' }], fav: 'history', worst: 'French', reports: [{ age: 13, text: 'Your school report: "Must try harder."' }], cane: true };
    const html = schoolRecordCard(state);
    assert.match(html, /School Record/);
    assert.match(html, /Miss Wood/);
    assert.match(html, /Must try harder/);
    assert.match(html, /Buy tobacco at/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
