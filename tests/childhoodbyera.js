/**
 * Childhood by era: the toy and the programme of the day by country, the street, the labour laws,
 * the smacking bans, and the walk to school alone.
 *
 *   node tests/childhoodbyera.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { ChildhoodByEraModule, toysFor, programmeFor, SMACKING_BAN } from '../src/modules/people/ChildhoodByEra.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const fake = ({ countryId = 'GB', year = 1960, age = 7, regionId = null, extra = {} } = {}) => ({
  character: { countryId, birthYear: year - age, age, regionId, gender: 'male' }, world: { seed: 5 }, people: { list: [], wealth: 'middle' }, flags: {}, ...extra,
});
const run = (state) => {
  const logs = []; const prompts = [];
  ChildhoodByEraModule.onAgeUp({ state, log: (t, i, k) => logs.push({ t, i, k }), stat: () => {}, prompt: (p) => prompts.push(p) });
  return { logs, prompts };
};

const tests = {
  'the toy of the decade fits the year and the country'() {
    assert.ok(toysFor(fake({ countryId: 'GB', year: 1910 })).slice(0, 2).some((t) => t[0] === 'meccano'));
    assert.ok(toysFor(fake({ countryId: 'US', year: 1960 })).slice(0, 2).some((t) => t[0] === 'barbie'));
    assert.ok(toysFor(fake({ countryId: 'GB', year: 1968 })).slice(0, 2).some((t) => t[0] === 'actionMan'));
    assert.ok(toysFor(fake({ countryId: 'JP', year: 1997 })).slice(0, 2).some((t) => t[0] === 'tamagotchi'));
    assert.ok(toysFor(fake({ countryId: 'RU', year: 1986 })).slice(0, 2).some((t) => t[0] === 'nuPogodi'));
    assert.ok(!toysFor(fake({ countryId: 'US', year: 1955 })).some((t) => ['lego', 'barbie'].includes(t[0])), 'no Lego or Barbie in 1955 America');
  },
  'children\'s programmes need the set, and keep to their years'() {
    assert.equal(programmeFor(fake({ countryId: 'GB', year: 1935 }))[0], 'childrensHour');
    assert.ok(['sesameUS', 'rogers', 'saturdayCartoons', 'kangaroo'].includes(programmeFor(fake({ countryId: 'US', year: 1975 }))[0]));
    assert.equal(programmeFor(fake({ countryId: 'GB', year: 1960, extra: { homeGadgets: { owned: { wireless: true } } } }))[0], 'childrensHour', 'no television: the wireless');
    assert.equal(programmeFor(fake({ countryId: 'US', year: 1940, extra: { homeGadgets: { owned: {} } } })), null, 'no set, no programme');
    assert.equal(programmeFor(fake({ countryId: 'ZA', year: 1970 })), null, 'no television in South Africa until 1976');
  },
  'labour-law news: the 1833 Factory Act and the Fair Labor Standards Act'() {
    const gb = run(fake({ countryId: 'GB', year: 1833, age: 30 }));
    assert.ok(gb.logs.some((l) => /Factory Act/.test(l.t)));
    const us = run(fake({ countryId: 'US', year: 1938, age: 30 }));
    assert.ok(us.logs.some((l) => /Fair Labor Standards/.test(l.t)));
    assert.ok(!run(fake({ countryId: 'FR', year: 1938, age: 30 })).logs.some((l) => /Fair Labor/.test(l.t)));
  },
  'smacking: Sweden first in 1979; no smacking moment once it is banned'() {
    assert.equal(SMACKING_BAN.SE, 1979);
    assert.ok(Object.values(SMACKING_BAN).every((y) => y >= 1979));
    assert.ok(run(fake({ countryId: 'SE', year: 1979, age: 30 })).logs.some((l) => /first country/.test(l.t)));
    for (let y = 1990; y < 2010; y += 1) {
      const s = fake({ countryId: 'SE', year: y, age: 7 });
      assert.ok(!run(s).logs.some((l) => /slipper|belt|switch|smack\b/.test(l.t)), `no smacking in Sweden in ${y}`);
    }
  },
  'the New York newsboys strike in 1899, for a poor boy in New York'() {
    const { logs } = run(fake({ countryId: 'US', year: 1899, age: 12, regionId: 'nyc' }));
    assert.ok(logs.some((l) => /newsboys are on strike/.test(l.t)));
  },
  'as a parent: let a nine-year-old walk to school alone'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
    const state = engine.newLife({ countryId: 'US', startYear: 1960 });
    state.character.age = 38; state.prompts = [];
    state.people.list.push({ id: 'kid', firstName: 'Amy', lastName: state.character.lastName, gender: 'female', relation: 'child', ageOffset: -29, alive: true, relationship: 70, income: 0, parenting: { wellbeing: 60, lessons: [] } });
    const ctx = engine.context();
    ChildhoodByEraModule.onAgeUp(ctx);
    const q = state.prompts.find((p) => p.type === 'childhoodEra.walk');
    assert.ok(q, 'asked');
    engine.resolvePrompt(q.id, 'yes');
    const kid = state.people.list.find((p) => p.id === 'kid');
    assert.equal(kid.walkAlone, 'yes');
    assert.ok(kid.parenting.wellbeing > 60);
    ChildhoodByEraModule.onAgeUp(engine.context());
    assert.ok(!state.prompts.some((p) => p.type === 'childhoodEra.walk'), 'only once');
  },
  'a few childhood years run cleanly in several countries'() {
    for (const [countryId, startYear] of [['GB', 1930], ['DE', 1965], ['JP', 1990], ['BR', 1980], ['US', 1880]]) {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
      const state = engine.newLife({ countryId, startYear });
      for (let i = 0; i < 11; i += 1) { engine.autoResolve(); state.prompts = []; state.stats.health = 100; engine.ageUp(); }
      assert.ok(state.childhoodEra, `${countryId}: the module ran`);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
