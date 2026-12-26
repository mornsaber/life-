/**
 * The mind after battle (military/WarMinds.js, military/WarMindsEras.js): the name of each age,
 * the treatment at the front, the court martial, LMF, help afterwards, the bombed cities.
 *
 *   node tests/warminds.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { enlist } from '../src/modules/military/MilitaryEngine.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { getCondition, CONDITIONS } from '../src/modules/health/Conditions.js';
import { WarMindsModule, warMindLabel } from '../src/modules/military/WarMinds.js';
import { warMindName, supportOf, bombedHere, treatEra } from '../src/modules/military/WarMindsEras.js';
import { warMindCard } from '../src/ui/views/WarMindCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, { age = 22, seed = 3, soldier = false, branch = 'army', war = null } = {}) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male', economy: 'historical' });
  state.character.age = age;
  state.prompts = [];
  const ctx = engine.context();
  if (soldier) {
    enlist(ctx, { branch, track: 'enlisted', component: 'active', specialty: branch === 'airforce' ? 'aviation' : 'infantry', cleared: true });
    state.prompts = [];
    if (state.military.service) Object.assign(state.military.service, { isNew: false, yearsOfService: 2 });
  }
  if (war) state.world.wars = { ...(state.world.wars ?? {}), [cc]: { id: war, phase: 'active', intensity: 4, front: 0, years: 1, startAge: age - 1, operation: 'the war' } };
  return { engine, state, ctx };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');
const shaken = (state, ctx, n = 60) => {
  ctx.emit('health:trauma', { amount: n, source: 'combat' });
  if (!getCondition(state, 'ptsd')) ctx.emit('health:addCondition', { id: 'ptsd', severity: 55 });
  return getCondition(state, 'ptsd');
};

const tests = {
  'each age has its word for it'() {
    assert.equal(warMindName(1863, 'US'), 'Nostalgia');
    assert.equal(warMindName(1880, 'US'), 'Soldier\'s heart');
    assert.equal(warMindName(1900, 'GB'), 'Disordered action of the heart');
    assert.equal(warMindName(1916, 'GB'), 'Shell shock');
    assert.match(warMindName(1916, 'DE'), /Kriegsneurose/);
    assert.equal(warMindName(1944, 'US'), 'Combat fatigue');
    assert.equal(warMindName(1944, 'GB'), 'Battle exhaustion');
    assert.equal(warMindName(1975, 'US', { vietnam: true }), 'Post-Vietnam syndrome');
    assert.equal(warMindName(1985, 'US'), 'PTSD');
    assert.equal(warMindName(1985, 'FR'), 'War neurosis');
    assert.equal(warMindName(1995, 'FR'), 'PTSD');
    assert.equal(treatEra(1916), 'greatWar');
    assert.equal(treatEra(2005), 'modern');
  },
  'who helps, by country and year'() {
    assert.equal(supportOf('US', 1975)[0], 'a Veterans Administration hospital');
    assert.equal(supportOf('US', 1979)[0], 'a Vet Center');
    assert.equal(supportOf('GB', 1918), null);
    assert.match(supportOf('GB', 1919)[0], /Ex-Services Welfare Society/);
    assert.equal(supportOf('GB', 2022)[0], 'Op COURAGE');
    assert.equal(supportOf('AU', 2019)[0], 'Open Arms');
    assert.match(supportOf('AU', 1985)[0], /Vietnam Veterans Counselling/);
    assert.ok(bombedHere('ww2', 'GB', 1940));
    assert.equal(bombedHere('ww2', 'US', 1942), null);
  },
  'the Great War: shell shock, and the treatments of 1916'() {
    const { engine, state, ctx } = life('GB', 1916, { soldier: true, war: 'ww1' });
    assert.ok(state.military.service, 'enlisted');
    const c = shaken(state, ctx);
    WarMindsModule.onAgeUp(ctx);
    assert.equal(warMindLabel(state), 'Shell shock');
    assert.equal(CONDITIONS.ptsd.name, 'Shell shock');
    const p = state.prompts.find((x) => x.type === 'warMinds.front');
    assert.ok(p, 'the nerve goes');
    const ids = p.options.map((o) => o.id);
    for (const id of ['rest', 'electric', 'hospital', 'refuse']) assert.ok(ids.includes(id), id);
    assert.match(p.options.find((o) => o.id === 'hospital').label, /Maghull/);
    const before = c.severity;
    engine.resolvePrompt(p.id, 'hospital');
    assert.ok(c.severity < before, 'the hospital helped');
    assert.match(flat(state), /Maghull/);
    assert.match(warMindCard(state), /War and the Mind/);
    setCurrentCountry('US');
  },
  'Australia\'s volunteers could not be shot: a refusal ends in prison, not a firing squad'() {
    let ran = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const { engine, state, ctx } = life('AU', 1917, { soldier: true, war: 'ww1', seed });
      if (!state.military.service) continue;
      shaken(state, ctx);
      state.warMinds = { combat: { first: 1916, last: 1917, years: 2, nation: 'AU', war: 'ww1' }, seen: {}, cared: {} };
      state.prompts = [];
      ctx.prompt({ type: 'warMinds.front', title: 'x', text: 'x', options: [{ id: 'refuse', label: 'x' }], data: {} });
      engine.resolvePrompt(state.prompts.at(-1).id, 'refuse');
      assert.ok(state.character.alive, `seed ${seed}: alive`);
      assert.ok(!state.military.service, 'discharged');
      ran += 1;
    }
    assert.ok(ran >= 3, `${ran} Australian soldiers`);
    setCurrentCountry('US');
  },
  'RAF aircrew, 1943: Lack of Moral Fibre'() {
    let seen = false;
    for (let seed = 1; seed <= 8 && !seen; seed++) {
      const { engine, state, ctx } = life('GB', 1943, { soldier: true, branch: 'airforce', war: 'ww2', seed });
      const svc = state.military.service;
      if (!svc || svc.branch !== 'airforce') continue;
      state.health.serviceTrauma = 50;
      for (let i = 0; i < 3 && !seen; i++) { WarMindsModule.onAgeUp(ctx); seen = state.prompts.some((p) => p.type === 'warMinds.lmf'); if (!seen) state.character.age += 1; }
      if (!seen) continue;
      engine.resolvePrompt(state.prompts.find((p) => p.type === 'warMinds.lmf').id, 'refuse');
      assert.ok(svc.lmf, 'marked LMF');
      assert.match(flat(state), /Lack of Moral Fibre/);
    }
    assert.ok(seen, 'asked to fly');
    setCurrentCountry('US');
  },
  'a Vietnam veteran: post-Vietnam syndrome, the Vet Centers, then real treatment'() {
    const { engine, state, ctx } = life('US', 1979, { age: 31 });
    state.warMinds = { combat: { first: 1968, last: 1969, years: 2, nation: 'US', war: 'vietnamWar' }, seen: {}, cared: {} };
    state.military.history.push({ branch: 'army', combatTours: 1, deployments: 1, endAge: 22 });
    const c = shaken(state, ctx, 0);
    c.diagnosed = true; c.severity = 60;
    assert.equal(warMindLabel(state), 'Post-Vietnam syndrome');
    state.prompts = [];
    for (let i = 0; i < 3; i++) WarMindsModule.onAgeUp(ctx);
    assert.match(flat(state), /Vet Centers/);
    // A decade on, help that works.
    state.character.age += 6; // 1985
    state.prompts = [];
    let p = null;
    for (let i = 0; i < 12 && !p; i++) { WarMindsModule.onAgeUp(ctx); p = state.prompts.find((x) => x.type === 'warMinds.help'); if (!p) { state.warMinds.cared = {}; state.prompts = []; state.character.age += 1; c.remission = false; c.severity = 60; } }
    assert.ok(p, 'the war comes home');
    assert.equal(warMindLabel(state), 'PTSD');
    engine.resolvePrompt(p.id, 'help');
    assert.ok(c.treated && c.care, 'in care');
  },
  'the Blitz: civilians carry the bombing too'() {
    const { state, ctx } = life('GB', 1940, { age: 30, war: 'ww2' });
    const t0 = state.health.trauma;
    for (let i = 0; i < 6; i++) { WarMindsModule.onAgeUp(ctx); state.character.age += 1; }
    assert.ok(state.health.trauma > t0, 'the nights left their mark');
    assert.match(flat(state), /the Blitz/);
    assert.equal(warMindCard(state), '', 'no combat card for a civilian');
    setCurrentCountry('US');
  },
  'Gulf War illness, 1991'() {
    let got = null;
    for (let seed = 1; seed <= 12 && !got; seed++) {
      const { state, ctx } = life('US', 1991, { age: 24, seed });
      state.world.seed = seed * 101;
      state.warMinds = { combat: { first: 1991, last: 1991, years: 1, nation: 'US', war: 'gulfWar' }, seen: {}, cared: {} };
      for (let i = 0; i < 6 && state.warMinds.gwi == null; i++) { WarMindsModule.onAgeUp(ctx); state.prompts = []; state.character.age += 1; }
      if (state.warMinds.gwi != null) got = state;
    }
    assert.ok(got, 'the illness came');
    assert.match(flat(got), /Gulf War illness/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
