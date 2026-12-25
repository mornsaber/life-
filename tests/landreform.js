/**
 * Land reform and the crossing: China's work teams and the Great Leap, the kolkhoz, the kibbutz,
 * the ejido, Zimbabwe's fast track, the new seed; Ellis Island, Angel Island and the paper son,
 * the boat camps and the Mediterranean hotspot.
 *
 *   node tests/landreform.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { regionsIn } from '../src/modules/life/Regions.js';
import { arrive } from '../src/modules/world/Migration.js';
import { chineseClass } from '../src/modules/farm/LandReform.js';
import { arrivalHall } from '../src/modules/world/Crossings.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const grown = (cc, year, age = 30, { gender = 'male', seed = 3, rural = true } = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  if (rural) state.character.regionId = (regionsIn(cc).find((r) => r.type === 'Rural') ?? regionsIn(cc)[0]).id;
  state.prompts = [];
  return { engine, state };
};
const logged = (state, re) => state.log.some((b) => b.entries.some((e) => re.test(e.text)));
const answer = (engine, state, type, option) => { const p = state.prompts.find((x) => x.type === type); assert.ok(p, `a ${type} prompt`); engine.resolvePrompt(p.id, option); };
/** Run one year of the module's tick directly (the rest of the year is other modules'). */
const tick = (engine, state, id) => { state.prompts = []; engine.modules.find((m) => m.id === id).onAgeUp(engine.context()); };
const done = () => setCurrentCountry('US');

const tests = {
  'China 1950: a landlord on the platform, a poor peasant with a land certificate'() {
    const poor = grown('CN', 1951, 30);
    poor.state.era.events.prc = 1949;
    poor.state.farm.acres = 0; poor.state.farm.leased = 0;
    assert.equal(chineseClass(poor.state), 'poor');
    tick(poor.engine, poor.state, 'landReform');
    answer(poor.engine, poor.state, 'landReform.cnReform', 'speak');
    assert.ok(poor.state.farm.acres >= 2, 'land shared out by head');
    const rich = grown('CN', 1951, 45);
    rich.state.era.events.prc = 1949;
    rich.state.farm.acres = 80; rich.state.farm.valuePerAcre = 500;
    assert.equal(chineseClass(rich.state), 'landlord');
    tick(rich.engine, rich.state, 'landReform');
    answer(rich.engine, rich.state, 'landReform.cnReform', 'yield');
    assert.ok(rich.state.farm.acres <= 2, 'the land was taken');
    done();
  },
  'the Great Leap: the harvest report you sign feeds the famine'() {
    const { engine, state } = grown('CN', 1959, 35);
    state.era.events.prc = 1949;
    state.farmDay = { seen: {}, collective: true };
    state.landReform = { seen: { cnReform: 1950, cnCoop: 1954, cnLeap: 1958 } };
    tick(engine, state, 'landReform');
    answer(engine, state, 'landReform.cnReport', 'inflate');
    assert.ok(state.landReform.inflated);
    done();
  },
  'the kolkhoz: "Dizzy with Success" lets you walk out, for a season'() {
    const { engine, state } = grown('RU', 1930, 40);
    state.farmDay = { seen: {}, collective: true };
    tick(engine, state, 'landReform');
    answer(engine, state, 'landReform.dizzy', 'leave');
    assert.equal(state.farmDay.collective, false);
    assert.ok(state.farm.acres > 0, 'your strip back');
    done();
  },
  'the kibbutz takes your savings and keeps you'() {
    const { engine, state } = grown('IL', 1960, 22, { seed: 11 });
    state.finances.cash = 200000;
    state.landReform = { seen: {} };
    let p;
    for (let i = 0; i < 40 && !p; i++) { state.world.seed = 100 + i; state.landReform.seen = {}; tick(engine, state, 'landReform'); p = state.prompts.find((x) => x.type === 'landReform.kibbutz'); }
    assert.ok(p, 'offered a place on a kibbutz');
    engine.resolvePrompt(p.id, 'join');
    assert.ok(state.landReform.kibbutz, 'a member');
    assert.ok(state.finances.cash < 200000 / 2, 'savings to the common purse');
    done();
  },
  'Zimbabwe 2000: the farm is taken; the landless get an A1 plot'() {
    const { engine, state } = grown('ZW', 2001, 35);
    state.farm.acres = 0;
    if (state.landReform?.seen) delete state.landReform.seen.zwA1;
    tick(engine, state, 'landReform');
    const p = state.prompts.find((x) => x.type === 'landReform.zwA1' || x.type === 'landReform.zwFarm');
    assert.ok(p, 'the fast track reached you');
    engine.resolvePrompt(p.id, p.type === 'landReform.zwA1' ? 'take' : 'leave');
    if (p.type === 'landReform.zwA1') assert.equal(state.farm.acres, 15);
    else assert.equal(state.farm.acres, 0);
    done();
  },
  'Ellis Island inspects a steerage arrival; after 1924 the visa came from the consulate'() {
    const { engine, state } = grown('IT', 1905, 24);
    assert.equal(arrivalHall(state, 'IT', 'US'), 'Ellis Island');
    const ctx = engine.context();
    arrive(ctx, 'US', { reason: 'Emigrated' });
    answer(engine, state, 'crossings.ellis', 'cousin');
    assert.ok(logged(state, /Ellis Island|Registry|manifest|Board|steamship|inspector/));
    done();
    const later = grown('IT', 1930, 24);
    arrive(later.engine.context(), 'US', { reason: 'Emigrated' });
    assert.ok(logged(later.state, /consulate/), 'inspection abroad after 1924');
    assert.ok(!later.state.prompts.some((x) => x.type === 'crossings.ellis'));
    done();
  },
  'a paper son through Angel Island'() {
    const { engine, state } = grown('CN', 1925, 20);
    state.crossings = { seen: {} };
    let p;
    for (let i = 0; i < 80 && !p; i++) { state.character.age = 16 + (i % 14); state.crossings.seen = {}; tick(engine, state, 'crossings'); p = state.prompts.find((x) => x.type === 'crossings.paperSon'); }
    assert.ok(p, 'offered a slot');
    state.character.age = 20;
    engine.resolvePrompt(p.id, 'buy');
    assert.equal(state.character.countryId ?? 'US', 'US', 'sailed to America');
    const a = state.prompts.find((x) => x.type === 'crossings.angel');
    assert.ok(a?.data.paper, 'detained on Angel Island as a paper son');
    engine.resolvePrompt(a.id, 'study');
    assert.ok(logged(state, /Angel Island|barracks|Board|appeal|deported/));
    done();
  },
  'the Mediterranean: Libya to Lampedusa, and the fingerprints at the hotspot'() {
    const { engine, state } = grown('NG', 2016, 25, { rural: false });
    arrive(engine.context(), 'IT', { visa: 'irregular' });
    assert.ok(logged(state, /Lampedusa|Valletta|rubber boat/));
    answer(engine, state, 'crossings.hotspot', 'register');
    assert.ok(logged(state, /fingerprints/));
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); done(); }
}
if (failed) process.exit(1);
