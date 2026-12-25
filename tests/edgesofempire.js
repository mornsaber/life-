/**
 * Edges of empire: colonial life from below (world/ColonialSubjects.js), remote places
 * (world/RemoteLife.js), small states' quirks (world/SmallStates.js), and the labour circular in a
 * colonial officer's year (world/ColonialLife.js).
 *
 *   node tests/edgesofempire.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { ColonialSubjectsModule } from '../src/modules/world/ColonialSubjects.js';
import { RemoteLifeModule, flyingDoctor, remoteKind } from '../src/modules/world/RemoteLife.js';
import { SmallStatesModule } from '../src/modules/world/SmallStates.js';
import { ColonialLifeModule } from '../src/modules/world/ColonialLife.js';
import { colonialForce } from '../src/modules/world/ColonialForces.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, age = 30, extra = {}, opts = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(opts.seed ?? 11), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: opts.gender ?? 'male' });
  Object.assign(state.character, { age, ...extra });
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
/** Run one module's year at successive seeds (its stream follows the world seed) until a prompt of this type appears. */
function provoke(mod, state, ctx, type, tries = 60) {
  for (let i = 0; i < tries; i++) {
    state.prompts = [];
    state.world.seed = 100 + i;
    mod.onAgeUp(ctx);
    const p = state.prompts.find((x) => x.type === type);
    if (p) return p;
  }
  return null;
}
const lastLog = (state) => JSON.stringify(state.log.slice(-3));
const answer = (engine, state, p, id) => engine.resolvePrompt(p.id, id);

const tests = {
  'the Congo Free State: the rubber quota, until Belgium annexes it'() {
    const { engine, state, ctx } = life('CD', 1900, 30, { ancestry: 'native' });
    const p = provoke(ColonialSubjectsModule, state, ctx, 'colonialSubjects.rubber');
    assert.ok(p, 'asked for the rubber');
    answer(engine, state, p, 'tap');
    assert.match(lastLog(state), /forest/);
    const later = life('CD', 1930, 30, { ancestry: 'native' });
    assert.equal(provoke(ColonialSubjectsModule, later.state, later.ctx, 'colonialSubjects.rubber', 15), null, 'no rubber regime in the Belgian Congo of 1930');
  },
  'British Africa: the hut tax, paid by selling a goat or by going to the estates'() {
    const { engine, state, ctx } = life('KE', 1925, 30, { ancestry: 'native' });
    const p = provoke(ColonialSubjectsModule, state, ctx, 'colonialSubjects.hutTax');
    assert.ok(p, 'the tax collector came');
    assert.match(p.title, /Poll tax/, 'Kenya\'s poll tax after 1910');
    const before = state.finances.ledger.income.length;
    answer(engine, state, p, 'work');
    assert.ok(state.finances.ledger.income.length > before, 'wages from the estates');
    const free = life('KE', 1975, 30, { ancestry: 'native' });
    assert.equal(provoke(ColonialSubjectsModule, free.state, free.ctx, 'colonialSubjects.hutTax', 15), null, 'no hut tax after independence');
  },
  'Mozambique: chibalo, or Wenela to the Rand'() {
    const { state, ctx } = life('MZ', 1940, 25, { ancestry: 'native' });
    const p = provoke(ColonialSubjectsModule, state, ctx, 'colonialSubjects.chibalo');
    assert.ok(p, 'the chefe de posto calls you idle');
    assert.ok(p.options.some((o) => o.id === 'wenela'));
  },
  'the colony\'s school, by ruler'() {
    const fr = life('SN', 1930, 7, { ancestry: 'native' });
    fr.state.schooling = { unschooled: false, literate: true };
    ColonialSubjectsModule.onAgeUp(fr.ctx);
    assert.match(lastLog(fr.state), /école indigène/);
    const nl = life('ID', 1920, 7, { ancestry: 'native' });
    nl.state.schooling = { unschooled: false, literate: true };
    ColonialSubjectsModule.onAgeUp(nl.ctx);
    assert.match(lastLog(nl.state), /desa school/);
  },
  'the outback: the Flying Doctor from 1928, and School of the Air'() {
    assert.equal(flyingDoctor(1920), null);
    assert.match(flyingDoctor(1930), /Aerial Medical Service/);
    assert.match(flyingDoctor(1960), /Royal Flying Doctor/);
    const { state, ctx } = life('AU', 1960, 6);
    state.character.regionId = 'alicesprings';
    assert.equal(remoteKind(state), 'outback');
    RemoteLifeModule.onAgeUp(ctx);
    assert.match(lastLog(state), /School of the Air/);
  },
  'Greenland, Sápmi and the islands'() {
    const gl = life('GL', 1982, 30);
    RemoteLifeModule.onAgeUp(gl.ctx);
    assert.match(lastLog(gl.state), /European Community/);
    const se = life('SE', 1930, 7);
    se.state.remoteLife = { seen: {}, sami: true };
    RemoteLifeModule.onAgeUp(se.ctx);
    assert.match(lastLog(se.state), /nomad school/);
    const tv = life('TV', 2026, 30);
    const p = provoke(RemoteLifeModule, tv.state, tv.ctx, 'remoteLife.leave', 5);
    assert.ok(p && /Falepili/.test(p.title));
  },
  'small states: Monaco\'s tax, Iceland\'s crash, Malta\'s Freedom Day'() {
    const mc = life('MC', 1990, 30);
    mc.state.career.job = mc.state.career.job ?? { title: 'Croupier', professionId: 'x' };
    SmallStatesModule.onAgeUp(mc.ctx);
    assert.match(lastLog(mc.state), /1869/);
    const is = life('IS', 2008, 40);
    SmallStatesModule.onAgeUp(is.ctx);
    const p = is.state.prompts.find((x) => x.type === 'smallStates.crash');
    assert.ok(p, 'the crash');
    is.engine.resolvePrompt(p.id, 'pots');
    assert.match(lastLog(is.state), /Althing/);
    const mt = life('MT', 1979, 30);
    SmallStatesModule.onAgeUp(mt.ctx);
    assert.match(lastLog(mt.state), /Freedom Day/);
  },
  'a district officer\'s year: the labour circular, and Nyasaland\'s regiment before the KAR'() {
    const { state } = life('MW', 1900, 30);
    assert.equal(colonialForce(state)?.army, 'the Central Africa Regiment');
    const k = life('KE', 1920, 35);
    k.state.era.colonies.KE ??= { done: [], pressure: 0 };
    ColonialLifeModule.resolvers.event(k.ctx, { id: 'labour', cc: 'KE', expat: false, ruler: 'GB' }, 'refuse');
    assert.match(lastLog(k.state), /forced labour/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
