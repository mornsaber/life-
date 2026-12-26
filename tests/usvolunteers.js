/**
 * The American volunteer fire company and rescue squad in their day: calls of their era, who could
 * join (men only before the 1970s but for the war years; segregated companies under Jim Crow),
 * juniors and the Auxiliary, mutual aid to real disasters, LOSAP, life membership, the hiring edge
 * of FF II and an EMT card, and the card that shows it.
 *
 *   node tests/usvolunteers.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { joinEligibility } from '../src/modules/emergency/EmergencyEngine.js';
import { USVolunteerLifeModule, juniorEligibility, auxiliaryEligibility, womenFireOpen } from '../src/modules/emergency/USVolunteerLife.js';
import { hiringEdge } from '../src/modules/emergency/PaidOpportunities.js';
import { jimCrowHere } from '../src/modules/world/History.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (year, { gender = 'male', age = 25, regionId = 'watertown', skinTone = 1, seed = 7 } = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear: year - age, skinTone });
  state.character.age = age;
  state.character.gender = gender;
  state.character.regionId = regionId;
  state.legal.record = [];
  state.prompts = [];
  Object.assign(state.stats, { fitness: 90, health: 95, smarts: 85 });
  return { engine, state, tick: () => USVolunteerLifeModule.onAgeUp(engine.context()) };
};
const logText = (state) => state.log.flatMap((y) => y.entries ?? []).map((e) => e.text).join('\n');
const callsSeen = (engine, state, n = 50) => {
  const seen = new Set();
  for (let i = 0; i < n; i++) {
    state.yearly = {};
    state.prompts = [];
    engine.dispatch('emergency.shift', 'fire');
    for (const p of state.prompts.filter((x) => x.type === 'emergency.dispatch')) { seen.add(p.data.callId); for (const o of p.options) seen.add(`opt:${o.id}`); }
  }
  return seen;
};

const tests = {
  'calls are of their day: no car wrecks or CO alarms in 1880, no bucket brigades in 2020'() {
    const old = life(1880);
    old.engine.dispatch('emergency.join', 'fire');
    const then = callsSeen(old.engine, old.state);
    for (const id of ['mva', 'co', 'cardiac', 'hazmat', 'elevator', 'opt:extricate', 'opt:code']) assert.ok(!then.has(id), `${id} in 1880`);
    assert.ok(['bucket', 'steamer', 'livery', 'lamp', 'rival'].some((id) => then.has(id)), 'an early call came');
    const now = life(2020);
    now.engine.dispatch('emergency.join', 'fire');
    const today = callsSeen(now.engine, now.state);
    for (const id of ['bucket', 'rival', 'steamer', 'livery', 'lamp', 'opt:pry']) assert.ok(!today.has(id), `${id} in 2020`);
  },
  'women: the Auxiliary before the 1970s, the company in the war years and from 1972'() {
    assert.equal(womenFireOpen(1950), false);
    assert.equal(womenFireOpen(1943), true);
    const f = life(1950, { gender: 'female' });
    assert.match(joinEligibility(f.state, 'fire').reason, /Auxiliary/);
    assert.equal(joinEligibility(f.state, 'ambulance').ok, true, 'rescue squads are open');
    assert.equal(auxiliaryEligibility(f.state).ok, true);
    f.engine.dispatch('usVolunteer.joinAuxiliary');
    assert.match(f.state.usVol.auxiliary.name, /Watertown Volunteer Fire Department Ladies' Auxiliary/);
    assert.equal(joinEligibility(life(1943, { gender: 'female' }).state, 'fire').ok, true);
    assert.equal(joinEligibility(life(1985, { gender: 'female' }).state, 'fire').ok, true);
    assert.equal(auxiliaryEligibility(life(1950).state).ok, false, 'a man joins the company itself');
  },
  'under Jim Crow a Black volunteer joins the segregated company'() {
    const { engine, state } = life(1940, { regionId: 'atlanta', skinTone: 5 });
    engine.hydrate(state);
    assert.ok(jimCrowHere(state), 'a Black life in Atlanta in 1940');
    engine.dispatch('emergency.join', 'fire');
    assert.match(state.emergency.fire.unit, /Colored Volunteer Fire Company/);
    assert.match(joinEligibility(state, 'police').reason, /Jim Crow/);
  },
  'mutual aid: a New York volunteer is called to the World Trade Center'() {
    const { engine, state, tick } = life(2001);
    engine.dispatch('emergency.join', 'fire');
    state.prompts = [];
    tick();
    const p = state.prompts.find((x) => x.type === 'usVolunteer.aid');
    assert.ok(p, 'the call came');
    assert.equal(p.data.id, 'wtc2001');
    engine.resolvePrompt(p.id, 'go');
    assert.equal(state.usVol.wtc, true);
    assert.ok(state.honors.some((h) => h.id === 'aid.wtc2001'));
    state.prompts = [];
    tick();
    assert.ok(!state.prompts.some((x) => x.type === 'usVolunteer.aid'), 'once');
  },
  'juniors: years at 14 and 15 count when you join at 16'() {
    const { engine, state, tick } = life(1990, { age: 14 });
    assert.equal(juniorEligibility(state).ok, true);
    engine.dispatch('usVolunteer.joinJunior');
    tick(); state.character.age = 15; tick();
    assert.equal(state.usVol.junior.years, 2);
    state.character.age = 16;
    engine.dispatch('emergency.join', 'fire');
    const xp = state.emergency.fire.xp;
    tick();
    assert.equal(state.emergency.fire.xp, xp + 30);
    assert.equal(state.usVol.junior, null);
    assert.equal(juniorEligibility(life(1960, { age: 14, gender: 'female' }).state).ok, false, 'boys only before 1971');
  },
  'long service: life membership at twenty years, LOSAP from 65'() {
    const { engine, state, tick } = life(2010);
    engine.dispatch('emergency.join', 'fire');
    state.emergency.fire.years = 20;
    tick();
    assert.ok(state.honors.some((h) => h.id === 'lifeMember.fire'));
    state.usVol.losap = { 'Watertown VFD': 22 };
    state.character.age = 66;
    tick();
    assert.match(logText(state), /LOSAP benefit began: 22 years/);
  },
  'career departments hire FF II and EMT holders first'() {
    const { state } = life(2020);
    assert.match(hiringEdge(state, 'fire').missing, /Firefighter II/);
    assert.equal(hiringEdge(life(1960).state, 'fire').bonus, 0);
  },
  'the card: one fold for company life, juniors and the Auxiliary under Join'() {
    const { engine, state } = life(2015);
    engine.dispatch('emergency.join', 'fire');
    const h = VIEWS.emergency(state, {});
    assert.match(h, /Company life/);
    assert.match(h, /Life membership after 20 years/);
    const f = life(1950, { gender: 'female' });
    assert.match(VIEWS.emergency(f.state, {}), /Ladies(&#39;|')? Auxiliary/);
  },
  'a year in the company runs cleanly across eras'() {
    for (const year of [1850, 1925, 1965, 1995, 2020]) {
      const { engine, state } = life(year, { seed: year });
      engine.dispatch('emergency.join', 'fire');
      for (let i = 0; i < 4; i++) { state.prompts = []; assert.ok(engine.ageUp()); while (state.prompts.length) engine.resolvePrompt(state.prompts[0].id, state.prompts[0].options.find((o) => !o.disabled).id) || state.prompts.shift(); }
      assert.ok(state.usVol.seen, `${year}`);
    }
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) process.exit(1);
