/**
 * A relative's workplace follows their job (a correctional officer isn't "at a tech company"), named as
 * the year had it; a child's passports show as flags, not as escaped HTML.
 *
 *   node tests/relativework.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { employerFor } from '../src/modules/people/NpcLives.js';
import { startCareer } from '../src/modules/people/NpcCareers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, y) => {
  const e = new Engine({ store: new Store(mem()), rng: new Random(5), modules: MODULES });
  const st = e.newLife({ countryId: cc, startYear: y });
  return { e, st };
};

const tests = {
  'a correctional officer works at a jail or prison, not a tech company'() {
    const { e, st } = life('US', 1990);
    const kid = { id: 'kid1', firstName: 'Sam', relation: 'child', alive: true };
    startCareer(new Random(1), st, kid, getProfession('jail'), { age: 18 });
    const where = employerFor(st, kid);
    assert.match(where, /Jail|Detention|Corrections|Sheriff/i, where);
    void e;
  },
  'an old save\'s random workplace is named afresh from the job'() {
    const { e, st } = life('US', 1990);
    for (let i = 0; i < 30; i++) { st.prompts = []; st.stats.health = 90; e.ageUp(); }
    const p = st.people.list.find((x) => x.alive && x.career && x.life && !['spouse', 'partner', 'fiance'].includes(x.relation));
    if (!p) return;
    p.life.employer = 'a tech company'; delete p.life.employerOf;
    st.prompts = []; e.ageUp();
    if (p.job && p.career) assert.notEqual(p.life.employer, 'a tech company');
  },
  'a child\'s passports show as flags'() {
    const { st } = life('US', 1990);
    const mom = st.people.list.find((p) => p.relation === 'mother');
    st.people.list.push({ ...mom, id: 'kidF', firstName: 'Ana', relation: 'child', citizenships: ['US', 'GB'] });
    const html = VIEWS.people(st, {});
    assert.ok(!/&lt;img/.test(html), 'no escaped flag markup');
    assert.match(html, /🛂 <img/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (err) { failed += 1; console.log(`  ✘ ${name}\n    ${err.stack.split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) process.exit(1);
