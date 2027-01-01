/**
 * What the job was like (career/JobDays.js) and the occupations of the day
 * (content/packs/careers-daywork.js): lines by era and country, a rare decision with a quiet
 * answer, and the carter, the conductor, the griot and the zemstvo on the board where they were.
 *
 *   node tests/jobdays.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS, JOB_FIELDS, professionsFor } from '../src/modules/career/JobTrees.js';
import { hire, applicationEligibility } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { JOB_DAYS, JobDaysModule, linesNow } from '../src/modules/career/JobDays.js';
import { safeChoice } from '../src/core/Routine.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, age = 30, gender = 'male') {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  engine.keepUndo = false;
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age; state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
function employ(w, pid) {
  const p = PROFESSIONS[pid];
  hire(w.ctx, { professionId: pid, levelId: p.levels[0].id, employer: createEmployer(w.ctx.rng, w.state, p, w.state.character.regionId) });
  assert.ok(w.state.career.job, `hired as ${pid}`);
}

const tests = {
  'every table is a real career, its lines well formed and its decision has three options and a quiet one'() {
    assert.ok(Object.keys(JOB_DAYS).length >= 40);
    for (const [pid, t] of Object.entries(JOB_DAYS)) {
      assert.ok(PROFESSIONS[pid], `${pid} is a career`);
      assert.ok(t.lines.length >= (t.ask ? 7 : 4), `${pid} has lines`);
      for (const [from, until, where, text, icon] of t.lines) {
        assert.ok(from < until && typeof text === 'string' && text.length > 20 && icon, `${pid}: ${text}`);
        assert.ok(where === null || Array.isArray(where) || typeof where === 'function');
        assert.doesNotMatch(text, /\$\d/, 'no bare dollars');
      }
      if (!t.ask) continue;
      assert.ok(t.ask.options.length >= 3, `${pid} offers three choices`);
      // A weighty one (a risky option) waits for a quieter year; the rest settle on their quiet answer.
      assert.ok(safeChoice({ type: 'jobDays.ask', options: t.ask.options.filter((o) => o.tone !== 'danger') }), `${pid} has a quiet answer`);
    }
  },
  'a lineman in 1940s America sees the rural lines, not the bucket truck'() {
    const w = life('US', 1945);
    employ(w, 'lineworker');
    const texts = linesNow(w.state).map(([, l]) => l[3]).join(' ');
    assert.match(texts, /rural electrification/);
    assert.doesNotMatch(texts, /bucket truck lifts/);
    setCurrentCountry('US');
  },
  'a few years on the job: a line or two a year, each once, and a decision resolves'() {
    const w = life('US', 1995);
    employ(w, 'dispatch');
    for (let i = 0; i < 6; i++) { w.state.log.push({ age: w.state.character.age, entries: [] }); w.state.career.job.yearsAtEmployer = 2; JobDaysModule.onAgeUp(w.ctx); w.state.character.age += 1; }
    const seen = w.state.jobDays.seen.dispatch;
    assert.ok(seen.length >= 3, 'lines were told');
    assert.equal(new Set(seen).size, seen.length, 'never the same line twice');
    const p = w.state.prompts.find((x) => x.type === 'jobDays.ask') ?? (w.ctx.prompt({ type: 'jobDays.ask', title: 't', text: 't', options: JOB_DAYS.dispatch.ask.options.map(({ id, label }) => ({ id, label })), data: { pid: 'dispatch' } }), w.state.prompts.at(-1));
    const before = w.state.stats.stress;
    w.engine.resolvePrompt(p.id, 'debrief');
    assert.ok(w.state.stats.stress <= before, 'the debrief eased the stress');
  },
  'occupations of the day: on the board in their era and place, and gone after'() {
    const has = (cc, year, id, gender = 'male') => { const w = life(cc, year, 20, gender); const ok = professionsFor(w.state).some((p) => p.id === id) && applicationEligibility(w.state, id).ok; setCurrentCountry('US'); return ok; };
    assert.ok(has('GB', 1880, 'carting'), 'a carter in Victorian Britain');
    assert.ok(!has('GB', 1880, 'carting', 'female'), 'carting took on men only');
    assert.ok(has('GB', 1900, 'busConductor', 'female') || has('GB', 1900, 'busConductor'), 'a conductor in 1900');
    assert.ok(!has('KE', 1880, 'busConductor'), 'no buses in Kenya in 1880');
    assert.ok(has('IN', 2010, 'busConductor'), 'Indian buses still carry conductors');
    assert.ok(has('ML', 1950, 'griot'), 'a griot in Mali');
    assert.ok(!has('GB', 1950, 'griot'), 'but not in Britain');
    assert.ok(has('RU', 1890, 'zemstvo'), 'the zemstvo before the revolution');
    assert.ok(!has('RU', 1925, 'zemstvo'), 'and not after it');
    assert.ok(has('RU', 1975, 'bytService') && !has('RU', 1975, 'sovietArtel'), 'the everyday-services combine after the artels were nationalised');
    assert.ok(has('GB', 1916, 'munitionsGreatWar', 'female') && !has('GB', 1925, 'munitionsGreatWar', 'female'), 'munitions in the Great War only');
    assert.ok(has('GB', 1942, 'landArmy', 'female') && !has('GB', 1942, 'landArmy') && !has('GB', 1930, 'landArmy', 'female'), 'the Land Army: women, in wartime');
    assert.ok(has('GB', 1890, 'schoolmistress', 'female'), 'a pupil-teacher route without a degree');
    assert.ok(has('RU', 1950, 'mtsTractor') && !has('RU', 1965, 'mtsTractor'), 'the MTS until 1958');
    assert.ok(has('RU', 1970, 'feldsher', 'female') && has('RU', 1970, 'partyApparatus'), 'the feldsher and the apparatus');
    assert.ok(!has('LT', 1930, 'partyApparatus') && !has('RU', 1950, 'boardingHouse'), 'no Soviet posts in independent Lithuania, no private lodgings in the USSR');
    for (const id of ['carting', 'cooperage', 'iceTrade', 'chimneySweep', 'busConductor', 'laundry', 'muleteer', 'caravanPorter', 'griot', 'zemstvo', 'sovietArtel', 'bytService', 'schoolmistress', 'boardingHouse', 'fishTrade', 'munitionsGreatWar', 'munitionsWar', 'landArmy', 'mtsTractor', 'feldsher', 'partyApparatus']) {
      assert.ok(JOB_DAYS[id], `${id} has work lines`);
      assert.equal(Object.values(JOB_FIELDS).filter((f) => f.ids.includes(id)).length, 1, `${id} is in one job-board field`);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
