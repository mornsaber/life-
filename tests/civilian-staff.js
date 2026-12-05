/**
 * Civilian staff inside the agencies (career/CivilianStaff.js): moving between sworn and civilian
 * posts in the same department, light duty, the academy, veterans' posts, and the Settings switch
 * that turns the whole thing off. Also: with several uniforms, the one you wear now comes first.
 *
 *   node tests/civilian-staff.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS, getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { crossings } from '../src/modules/career/CivilianStaff.js';
import { GAME_OPTIONS, eraHidden, eraWorkBlock } from '../src/modules/world/Eras.js';
import { uniformCard } from '../src/ui/Uniform.js';
import { VIEWS } from '../src/ui/Renderer.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };
function worker(pid, lvl = 2, { age = 30, seed = 3 } = {}) {
  const e = new Engine({ store: new Store(mem()), rng: new Random(seed), modules: MODULES });
  const st = e.newLife({ countryId: 'US', startYear: 1960 });
  st.character.age = age;
  Object.assign(st.stats, { health: 90, fitness: 70, smarts: 70 });
  const p = PROFESSIONS[pid];
  hire(e.context(), { professionId: pid, levelId: p.levels[Math.min(lvl, p.levels.length - 1)].id, employer: createEmployer(new Random(seed), st, p, st.character.regionId) });
  st.career.job.yearsAtEmployer = 6;
  st.prompts = [];
  return { e, st };
}

const tests = {
  'a police officer can move to a civilian post in the same department, keeping the years'() {
    const { e, st } = worker('police', 3);
    const employer = st.career.job.employer.name;
    const opts = crossings(st);
    assert.deepEqual(opts.map((o) => o.to).sort(), ['crimeScene', 'policeStaff']);
    e.dispatch('civilianStaff.cross', 'policeStaff');
    assert.equal(st.career.job.professionId, 'policeStaff');
    assert.equal(st.career.job.employer.name, employer, 'same department');
    assert.equal(st.career.job.yearsAtEmployer, 6, 'years of service kept');
    clean(VIEWS.career(st, {}));
  },
  'civilian staff can go to the academy if young and fit enough'() {
    const { e, st } = worker('policeStaff', 1, { age: 28 });
    const c = crossings(st).find((x) => x.kind === 'sworn');
    assert.ok(c && !c.disabled);
    e.dispatch('civilianStaff.cross', 'police');
    assert.equal(st.career.job.professionId, 'police');
    assert.equal(st.career.job.levelId, PROFESSIONS.police.levels[0].id, 'starts as a recruit');
    const old = worker('fireCivilian', 1, { age: 52 }).st;
    assert.ok(crossings(old).find((x) => x.kind === 'sworn')?.disabled, 'too old for the academy');
  },
  'an injured firefighter is offered light duty in a civilian post'() {
    const { e, st } = worker('fire', 3);
    st.stats.health = 30;
    e.ageUp();
    const p = st.prompts.find((x) => x.type === 'civilianStaff.lightDuty');
    assert.ok(p, 'light duty offered');
    e.resolvePrompt(p.id, 'fireCivilian');
    assert.equal(st.career.job.professionId, 'fireCivilian');
  },
  'a veteran still out of work a year on is offered a defence civilian post'() {
    const e = new Engine({ store: new Store(mem()), rng: new Random(9), modules: MODULES });
    const st = e.newLife({ countryId: 'US', startYear: 1975 });
    st.character.age = 26;
    st.prompts = [];
    // What the discharge leaves behind (tests/military.js runs real discharges): an offer for next year.
    st.civilianOffer = { veteran: 'defenseCivilian' };
    e.ageUp();
    const p = st.prompts.find((x) => x.type === 'civilianStaff.veteran');
    assert.ok(p, 'offered the next year');
    e.resolvePrompt(p.id, 'take');
    assert.equal(st.career.job?.professionId, 'defenseCivilian');
  },
  'switched off in Settings: hidden, not offered; a job already held stays'() {
    const { st } = worker('policeStaff', 1);
    GAME_OPTIONS.civilianStaff = false;
    try {
      assert.ok(eraHidden(st, getProfession('policeStaff')));
      assert.ok(eraHidden(st, getProfession('gb_defenseCivilian')), 'country versions too');
      assert.ok(eraWorkBlock(st, getProfession('crimeScene')));
      assert.deepEqual(crossings(st), []);
      assert.equal(st.career.job.professionId, 'policeStaff', 'still employed');
      const cop = worker('police', 3).st;
      assert.deepEqual(crossings(cop), [], 'no civilian moves offered');
    } finally { GAME_OPTIONS.civilianStaff = true; }
    assert.ok(!eraHidden(st, getProfession('policeStaff')));
  },
  'with more than one uniform, the one you wear now is drawn first and the others beside it'() {
    const { e, st } = worker('fire', 3);
    st.military.history.push({ branch: 'army', rankTitle: 'Sergeant', rankCode: 'E-5', startAge: 18, endAge: 22, discharge: 'honorable', nation: 'US', track: 'enlisted' });
    e.dispatch('emergency.join', 'police');
    e.dispatch('emergency.join', 'sar');
    const html = uniformCard(st);
    clean(html);
    const [main, rest] = html.split('Your other uniforms');
    assert.ok(rest, 'the other uniforms shown');
    assert.ok(main.includes(st.career.job.title), 'the firefighter\'s uniform first, not the old army one');
    assert.ok(!/Sergeant/.test(main));
    assert.equal((rest.match(/uniform-svg/g) ?? []).length, 2, 'one per volunteer service');
    // Civilian staff wear no uniform: only the volunteer ones show.
    const civ = worker('policeStaff', 1).st;
    assert.equal(uniformCard(civ), '');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
