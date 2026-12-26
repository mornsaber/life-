/**
 * Growing old by era and country (people/AgeingEras.js): assisted dying where the law allows,
 * the journey to Switzerland where it doesn't, the hospice by era, filial-support laws, the oldest old.
 *
 *   node tests/ageingeras.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { assistedDyingHere, filialLawHere, AgeingErasModule } from '../src/modules/people/AgeingEras.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life at a given age in a given year, one age-up away. */
function at(cc, year, age, seed = 4) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  setCurrentCountry(cc);
  engine.newLife({ countryId: cc, startYear: year - age });
  const s = engine.state;
  s.prompts = [];
  s.character.age = age - 1;
  s.stats.health = 95;
  return { engine, state: s };
}
const law = (cc, year) => { const { state } = at(cc, year, 70); state.character.age = 70; return assistedDyingHere(state); };
/** Just this module's year (an engine age-up could let the cancer win first). */
const tick = (engine) => { engine.state.character.age += 1; AgeingErasModule.onAgeUp(engine.context()); };
const terminal = (state) => { state.health.conditions.push({ id: 'cancer', severity: 95, since: state.character.age, hospice: true }); };

const tests = {
  'assisted dying follows the law by country and year'() {
    try {
      assert.ok(law('NL', 2005)); assert.ok(law('CA', 2017)); assert.ok(law('CH', 1990));
      assert.equal(law('CA', 2010), null);
      assert.equal(law('GB', 2020), null);
      assert.equal(law('US', 1990), null);
      assert.ok(law('AU', 1996)); assert.equal(law('AU', 2005), null);
    } finally { setCurrentCountry('US'); }
  },
  'filial-support laws: Singapore from 1996, not before'() {
    try {
      assert.ok(filialLawHere(at('SG', 2000, 70).state));
      assert.equal(filialLawHere(at('SG', 1990, 70).state), null);
    } finally { setCurrentCountry('US'); }
  },
  'a terminally ill Canadian in 2020 is offered MAID, and taking it ends the life'() {
    try {
      const { engine, state } = at('CA', 2020, 80);
      terminal(state);
      tick(engine);
      const p = state.prompts.find((q) => q.type === 'ageing.ending');
      assert.ok(p, 'offered');
      assert.ok(p.options.some((o) => o.id === 'here'));
      engine.resolvePrompt(p.id, 'here');
      assert.equal(state.character.alive, false);
      assert.match(state.character.causeOfDeath, /assistance in dying/);
    } finally { setCurrentCountry('US'); }
  },
  'a Briton in 2010 can only go to Switzerland; in 1960 nothing is offered'() {
    try {
      const { engine, state } = at('GB', 2010, 80);
      terminal(state);
      tick(engine);
      const p = state.prompts.find((q) => q.type === 'ageing.ending');
      assert.ok(p?.options.some((o) => o.id === 'abroad'));
      const old = at('GB', 1960, 80);
      terminal(old.state);
      tick(old.engine);
      assert.ok(!old.state.prompts.some((q) => q.type === 'ageing.ending'));
      assert.ok(old.state.ageing.seen.hospiceEra, 'the hospice of the day is told');
    } finally { setCurrentCountry('US'); }
  },
  'Japan\'s centenarian gets the silver sake cup'() {
    try {
      const { engine, state } = at('JP', 1990, 100);
      engine.ageUp();
      assert.ok(state.ageing?.seen?.sakazuki);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
