/**
 * The home front (world/HomeFront.js) and the frontier (world/Frontier.js): objectors by country,
 * enemy aliens, life under occupation, homesteads, gold rushes, Siberia, and whose land it was.
 *
 *   node tests/homefront.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { HomeFrontModule } from '../src/modules/world/HomeFront.js';
import { FrontierModule, homesteadOpen } from '../src/modules/world/Frontier.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, { age = 30, seed = 21, gender = 'male', ...extra } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  Object.assign(state.character, { age, birthYear: year - age }, extra);
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');
const war = (state, ...ccs) => { for (const c of ccs) state.world.wars[c] = { id: 'ww2', country: c, phase: 'active', intensity: 4, homeFront: 0.5, adversary: 'the Axis', front: 0, support: 60, casualties: 0, years: 1 }; };
const ask = (state, type) => state.prompts.find((p) => p.type === type);

export const tests = {
  'objectors: the draft board records it, and the country and war decide what it meant'() {
    const { engine, state, ctx } = life('GB', 1941, { age: 22 });
    ctx.prompt({ type: 'world.draft', title: 'x', text: 'x', options: [{ id: 'objector', label: 'x' }], data: {} });
    engine.resolvePrompt(state.prompts[0].id, 'objector');
    assert.equal(state.world.objected?.cc, 'GB');
    assert.ok(['granted', 'rejected'].includes(state.world.objected.outcome), 'Britain had a right of objection by 1941');
    // Civilian Public Service: unpaid, in the peace churches' camps.
    const us = life('US', 1943, { age: 22 });
    us.state.world.objected = { year: 1943, cc: 'US', war: 'ww2', outcome: 'granted' };
    HomeFrontModule.onAgeUp(us.ctx);
    assert.match(flat(us.state), /Civilian Public Service/);
    // Britain in the Second War: work of national importance, chosen.
    const gb = life('GB', 1941, { age: 22 });
    gb.state.world.objected = { year: 1941, cc: 'GB', war: 'ww2', outcome: 'granted' };
    HomeFrontModule.onAgeUp(gb.ctx);
    const q = ask(gb.state, 'homeFront.objector');
    assert.ok(q, 'asked which work');
    gb.engine.resolvePrompt(q.id, 'fau');
    assert.match(flat(gb.state), /Friends Ambulance Unit/);
  },
  'enemy aliens: "collar the lot", 1940'() {
    const { state, ctx } = life('GB', 1940, { age: 30 });
    state.migration = { ...(state.migration ?? {}), birthCountry: 'IT' };
    state.character.citizenships = ['IT'];
    war(state, 'GB', 'IT');
    HomeFrontModule.onAgeUp(ctx);
    assert.ok(state.homeFront?.interned || !state.character.alive || /Arandora Star/.test(flat(state)), 'interned, or lost at sea');
    // A British subject is not an enemy alien.
    const gb = life('GB', 1940, { age: 30 });
    war(gb.state, 'GB', 'IT');
    HomeFrontModule.onAgeUp(gb.ctx);
    assert.ok(!gb.state.homeFront?.interned);
  },
  'occupation: the STO, the October crossing, the islands\' wirelesses'() {
    const fr = life('FR', 1943, { age: 22 });
    war(fr.state, 'FR');
    HomeFrontModule.onAgeUp(fr.ctx);
    const q = ask(fr.state, 'homeFront.sto');
    assert.ok(q, 'the class of 1921 is called to Germany');
    fr.engine.resolvePrompt(q.id, 'hide');
    assert.match(flat(fr.state), /réfractaire/);
    const dk = life('DK', 1943, { age: 30 });
    war(dk.state, 'DK');
    HomeFrontModule.onAgeUp(dk.ctx);
    assert.ok(ask(dk.state, 'homeFront.crossing'));
    const je = life('JE', 1942, { age: 30 });
    war(je.state, 'GB');
    HomeFrontModule.onAgeUp(je.ctx);
    assert.ok(ask(je.state, 'homeFront.radio'));
    // No war, no occupation.
    const calm = life('FR', 1943, { age: 22 });
    HomeFrontModule.onAgeUp(calm.ctx);
    assert.ok(!ask(calm.state, 'homeFront.sto'));
  },
  'homesteads: who could file, the claim, and proving up'() {
    const { engine, state, ctx } = life('US', 1880, { age: 25 });
    assert.equal(homesteadOpen(state), 'US');
    ctx.prompt({ type: 'frontier.homestead', title: 'x', text: 'x', options: [{ id: 'file', label: 'x' }], data: { open: 'US', acres: 160 } });
    engine.resolvePrompt(state.prompts[0].id, 'file');
    assert.equal(state.frontier.homestead.acres, 160);
    assert.equal(state.character.regionId, 'rural');
    for (let i = 0; i < 6 && !state.frontier.homestead.patented && !state.frontier.homestead.gaveUp; i++) {
      state.character.age += 1;
      state.prompts = [];
      FrontierModule.onAgeUp(ctx);
    }
    const h = state.frontier.homestead;
    assert.ok(h.patented || h.gaveUp, 'proved up or gave up');
    if (h.patented) assert.equal(state.farm.acres, 160);
    // Chinese immigrants could not become citizens, so could not file; nor after 1934 in the lower 48.
    assert.equal(homesteadOpen(life('US', 1880, { age: 25, ancestry: 'chinese' }).state), null);
    assert.equal(homesteadOpen(life('US', 1950, { age: 25 }).state), null);
    assert.equal(homesteadOpen(life('CA', 1905, { age: 20 }).state), 'CA');
  },
  'gold and Siberia: the passage, the diggings, the returners'() {
    const { engine, state, ctx } = life('US', 1849, { age: 24 });
    ctx.prompt({ type: 'frontier.gold', title: 'x', text: 'x', options: [{ id: 'overland', label: 'x' }], data: { rush: 'california' } });
    engine.resolvePrompt(state.prompts[0].id, 'overland');
    assert.ok(!state.character.alive || state.character.regionId === 'sf', 'reached San Francisco, or died on the trail');
    const ru = life('RU', 1908, { age: 30 });
    ru.state.frontier = { seen: {}, siberia: { asked: 1908, home: ru.state.character.regionId } };
    ru.ctx.prompt({ type: 'frontier.siberia', title: 'x', text: 'x', options: [{ id: 'go', label: 'x' }], data: {} });
    ru.engine.resolvePrompt(ru.state.prompts[0].id, 'go');
    assert.equal(ru.state.frontier.siberia.went, 1908);
  },
  'whose land it was: Sand Creek, Treaty 6'() {
    const { state, ctx } = life('US', 1864, { age: 30, ancestry: 'native', regionId: 'denver' });
    FrontierModule.onAgeUp(ctx);
    assert.ok(/Sand Creek/.test(flat(state)) || !state.character.alive);
    const ca = life('CA', 1876, { age: 30, ancestry: 'native', regionId: 'moosejaw' });
    FrontierModule.onAgeUp(ca.ctx);
    assert.match(flat(ca.state), /Treaty 6/);
  },
};

if (process.argv[1]?.endsWith('homefront.js')) {
  let failed = 0;
  for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); } finally { setCurrentCountry('US'); }
  }
  if (failed) process.exit(1);
}
