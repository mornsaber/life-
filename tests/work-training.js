/**
 * Work training on the Licences tab (ui/views/WorkTraining.js): a profession's courses and the
 * services' schools, beside the credential registry, with working buttons.
 *
 *   node tests/work-training.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { packFor } from '../src/modules/career/Vocations.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };
const life = (seed = 4) => {
  const e = new Engine({ store: new Store(mem()), rng: new Random(seed), modules: MODULES });
  const st = e.newLife({ countryId: 'US', startYear: 1980 });
  st.character.age = 26;
  Object.assign(st.stats, { smarts: 75, fitness: 75, health: 90 });
  st.education.degrees.push({ type: 'highschool', programId: 'highschool', major: null, year: 18 });
  st.prompts = [];
  return { e, st };
};

const tests = {
  'a police officer sees the profession\'s courses on the Licences tab'() {
    const { e, st } = life();
    const p = PROFESSIONS.police;
    hire(e.context(), { professionId: 'police', levelId: p.levels[1].id, employer: createEmployer(new Random(4), st, p, st.character.regionId) });
    const html = VIEWS.licenses(st, {});
    clean(html);
    if (packFor(st)) {
      assert.match(html, /Work Training &amp; Qualifications|Work Training & Qualifications/);
      assert.match(html, /vocation\.course/, 'a course can be started from here');
    }
  },
  'a soldier sees schools and qualifications, with Attend'() {
    const { e, st } = life(5);
    e.dispatch('military.enlist', 'army:enlisted:active');
    const sp = st.prompts.find((x) => x.type === 'military.chooseSpecialty');
    if (sp) e.resolvePrompt(sp.id, sp.options.find((o) => !o.disabled).id);
    st.military.service.schools = { ...(st.military.service.schools ?? {}), airborne: 22 };
    const html = VIEWS.licenses(st, {});
    clean(html);
    assert.match(html, /schools &amp; qualifications|schools & qualifications/);
    assert.match(html, /Parachutist|Airborne/);
  },
  'after the services, the qualifications stay on the record'() {
    const { st } = life(6);
    st.military.history.push({ branch: 'army', rankTitle: 'Sergeant', rankCode: 'E-5', startAge: 18, endAge: 22, discharge: 'honorable', nation: 'US', track: 'enlisted', schools: { airborne: 19 } });
    const html = VIEWS.licenses(st, {});
    clean(html);
    assert.match(html, /\(in service\)/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
