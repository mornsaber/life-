/**
 * The résumé lists volunteer emergency service (fire, reserves, ambulance, rescue…) with the rank
 * held, the ranks climbed, and the service's own uniform and rank insignia; the volunteer card
 * shows the uniform too.
 *
 *   node tests/resume-volunteer.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { resumeView } from '../src/ui/views/ResumeView.js';
import { emergencyView } from '../src/ui/views/ServiceViews.js';
import { volunteerOutfit } from '../src/ui/Workwear.js';
import { SERVICES } from '../src/modules/emergency/EmergencyEngine.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };
function volunteer(cc, year) {
  // A life can still end young (an 1890 cancer at 21), so try seeds until one reaches 22.
  let e, st;
  for (let seed = 3; ; seed++) {
    e = new Engine({ store: new Store(mem()), rng: new Random(seed), modules: MODULES });
    st = e.newLife({ countryId: cc, startYear: year });
    st.character.gender = 'male'; // (an American fire company of 1912 took only men: USVolunteerLife.js)
    while (st.character.alive && st.character.age < 22) { st.prompts = []; st.stats.health = 90; e.ageUp(); }
    if (st.character.alive || seed > 40) break;
  }
  st.prompts = [];
  e.dispatch('emergency.join', 'fire');
  e.dispatch('emergency.join', 'sar');
  for (let i = 0; i < 8 && st.character.alive; i++) {
    st.prompts = []; st.stats.health = 90;
    for (const id of ['fire', 'sar']) if (st.emergency[id]) st.emergency[id].xp += 400;
    e.ageUp();
  }
  st.prompts = [];
  return { e, st };
}

const tests = {
  'volunteer service is on the résumé with its rank, rank history and uniform'() {
    const { st } = volunteer('US', 1960);
    assert.ok(st.emergency.fire, 'joined the fire company');
    assert.ok(st.emergency.fire.ranks?.length >= 1, 'ranks noted');
    const html = resumeView(st);
    clean(html);
    assert.match(html, /Volunteer emergency service/);
    const sec = html.split('Volunteer emergency service')[1];
    assert.ok((sec.match(/uniform-svg/g) ?? []).length >= 2, 'a uniform per service');
    assert.ok(sec.includes(st.emergency.fire.unit), 'the company named');
  },
  'a service left is still on the résumé, with the rank held'() {
    const { e, st } = volunteer('GB', 1950);
    const unit = st.emergency.fire.unit;
    e.dispatch('emergency.resign', 'fire');
    assert.equal(st.emergency.fire, null, 'resigned');
    const h = st.emergency.history.at(-1);
    assert.ok(h.ranks?.length >= 1 && h.rankIndex != null, 'the ranks go with the record');
    const html = resumeView(st);
    clean(html);
    assert.ok(html.split('Volunteer emergency service')[1]?.includes(unit), 'the old company still listed');
  },
  'the volunteer card shows the uniform'() {
    const { st } = volunteer('US', 1890);
    const html = emergencyView(st, {});
    clean(html);
    assert.match(html, /uniform-svg/);
  },
  'every service has an outfit of its day'() {
    for (const id of Object.keys(SERVICES)) {
      for (const y of [1850, 1930, 1980, 2020]) {
        const o = volunteerOutfit(id, 1, { y, cc: 'US' });
        assert.ok(o.coat && o.legs && o.note, `${id} ${y}`);
      }
    }
    assert.equal(volunteerOutfit('fire', 0, { y: 1870 }).coat, '#b3202a', 'the red shirt of the old volunteer companies');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
