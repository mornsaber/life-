/**
 * Pollution and the environmental movement: Chernobyl in Kyiv and the liquidators' call-up, the
 * Exxon Valdez, leaded petrol and asbestos bans, joining a green society, the new causes.
 *
 *   node tests/environmentlives.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { PollutionModule, LEAD_BAN, ASBESTOS_BAN, leadBanned } from '../src/modules/health/Pollution.js';
import { GreenMovementModule, societyHere, societiesHere } from '../src/modules/civic/GreenMovement.js';
import { greenCard } from '../src/ui/views/GreenCard.js';
import { CAUSES, causesNow } from '../src/modules/civic/Activism.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1950, age = 30, regionId = null, gender = 'male', seed = 3 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age; state.character.gender = gender; state.prompts = []; state.legal.record = [];
  if (regionId) state.character.regionId = regionId;
  return { engine, state };
}
const logText = (state) => JSON.stringify(state.log);
/** Re-roll the world seed until the module asks the question. */
function until(engine, state, mod, type, tries = 60) {
  for (let i = 0; i < tries; i++) {
    state.prompts = []; state.world.seed = 100 + i;
    mod.onAgeUp(engine.context());
    const p = state.prompts.find((x) => x.type === type);
    if (p) return p;
  }
  return null;
}

const tests = {
  'Kyiv, May 1986: the children go south, and it is remembered'() {
    try {
      const { engine, state } = life({ countryId: 'UA', startYear: 1950, age: 36, regionId: 'kyiv' });
      PollutionModule.onAgeUp(engine.context());
      const p = state.prompts.find((x) => x.type === 'pollution.kyiv');
      assert.ok(p, 'asked in May 1986');
      engine.resolvePrompt(p.id, 'away');
      assert.ok((state.lived ?? []).some((l) => l.id === 'pollution.kyiv86'));
    } finally { setCurrentCountry('US'); }
  },
  'the liquidators: called up in 1986, paid by the 1991 law'() {
    try {
      const { engine, state } = life({ countryId: 'UA', startYear: 1950, age: 36, regionId: 'kharkiv' });
      state.military = { ...(state.military ?? {}), service: { branch: 'army' } };
      const p = until(engine, state, PollutionModule, 'pollution.liquidator');
      assert.ok(p, 'called up');
      engine.resolvePrompt(p.id, 'go');
      assert.equal(state.pollution.liquidator, 1986);
      state.character.age = 41; state.prompts = [];
      PollutionModule.onAgeUp(engine.context());
      assert.match(logText(state), /Chernobyl law of 1991/);
    } finally { setCurrentCountry('US'); }
  },
  'no call-up for women, or outside the Union'() {
    try {
      const a = life({ countryId: 'UA', startYear: 1950, age: 36, gender: 'female' });
      a.state.military = { service: {} };
      assert.equal(until(a.engine, a.state, PollutionModule, 'pollution.liquidator', 20), null);
      const b = life({ countryId: 'PL', startYear: 1950, age: 36 });
      b.state.military = { service: {} };
      assert.equal(until(b.engine, b.state, PollutionModule, 'pollution.liquidator', 20), null);
    } finally { setCurrentCountry('US'); }
  },
  'the Exxon Valdez: Kodiak fishermen, and the damages twenty years on'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1950, age: 39, regionId: 'kodiak' });
    state.career.job = { professionId: 'fishing', salary: 40000 };
    PollutionModule.onAgeUp(engine.context());
    const p = state.prompts.find((x) => x.type === 'pollution.valdez');
    assert.ok(p, 'the spill');
    assert.ok(p.options.some((o) => o.id === 'boat'), 'a fisherman can charter his boat');
    engine.resolvePrompt(p.id, 'boat');
    assert.equal(state.pollution.valdez, 'fisher');
    state.character.age = 59; state.prompts = [];
    const cash = state.finances.cash;
    PollutionModule.onAgeUp(engine.context());
    assert.ok(state.finances.cash > cash, 'paid in 2009');
  },
  'leaded petrol and asbestos: banned on each country\'s own date'() {
    assert.equal(LEAD_BAN.JP, 1986);
    assert.equal(ASBESTOS_BAN.US, 2024);
    assert.equal(ASBESTOS_BAN.GB, 1999);
    const { state } = life({ countryId: 'US', startYear: 1950, age: 40 });
    assert.equal(leadBanned(state), false, 'US 1990: still leaded');
    state.character.age = 50;
    assert.equal(leadBanned(state), true, 'US 2000: gone');
  },
  'green societies of their day, and none under a one-party state'() {
    try {
      assert.equal(societyHere(life({ countryId: 'US', startYear: 1880, age: 30 }).state).org, 'the Sierra Club');
      assert.equal(societyHere(life({ countryId: 'CA', startYear: 1950, age: 30 }).state).org, 'Greenpeace');
      assert.match(societyHere(life({ countryId: 'IN', startYear: 1950, age: 25 }).state).org, /Chipko/);
      assert.equal(societyHere(life({ countryId: 'RU', startYear: 1950, age: 30 }).state), null);
    } finally { setCurrentCountry('US'); }
  },
  'joining up: the subscription is paid each year'() {
    try {
      const { engine, state } = life({ countryId: 'GB', startYear: 1945, age: 30 });
      state.green = { aware: true, seen: { silentSpring: 1962 }, campaigns: 0 };
      const p = until(engine, state, GreenMovementModule, 'greenMovement.join');
      assert.ok(p, 'asked to join');
      engine.resolvePrompt(p.id, 'join');
      assert.equal(state.green.member.org, 'Friends of the Earth');
      state.finances.cash = 5000;
      GreenMovementModule.onAgeUp(engine.context());
      assert.ok(state.finances.cash < 5000, 'dues');
    } finally { setCurrentCountry('US'); }
  },
  'the new causes: the environment, and disability rights won on each country\'s date'() {
    assert.ok(CAUSES.environment && CAUSES.disabilityRights);
    try {
      const { state } = life({ countryId: 'GB', startYear: 1950, age: 40 });
      assert.ok(causesNow(state, 1990, false).some(([id]) => id === 'disabilityRights'));
      assert.ok(!causesNow(state, 1996, false).some(([id]) => id === 'disabilityRights'), 'won with the DDA');
    } finally { setCurrentCountry('US'); }
  },
  'you can join Greenpeace yourself, from the Community and Volunteering tabs'() {
    try {
      const { engine, state } = life({ countryId: 'GB', startYear: 1955, age: 30 });
      const orgs = societiesHere(state).map((x) => x.org);
      assert.ok(orgs.includes('Greenpeace') && orgs.includes('Friends of the Earth'), orgs.join(', '));
      assert.match(greenCard(state), /Greenpeace/);
      engine.dispatch('greenMovement.join', 'Greenpeace');
      assert.equal(state.green.member.org, 'Greenpeace');
      assert.match(greenCard(state), /campaign/);
      engine.dispatch('greenMovement.leave');
      assert.equal(state.green.member, null);
      const old = life({ countryId: 'GB', startYear: 1900, age: 30 }).state;
      assert.ok(!societiesHere(old).some((x) => x.org === 'Greenpeace'), 'no Greenpeace in 1930');
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
