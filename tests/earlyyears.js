/**
 * The early years, nought to five: the rite, the feeding, the minder, the jabs, the toy and the
 * book by era, country and means; the first-birthday grab; the earliest memory given back.
 *
 *   node tests/earlyyears.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { EarlyYearsModule, riteFor, feedingFor, minderFor, preschoolFor, vaccineLine, infantOdds, storyFor } from '../src/modules/people/EarlyYears.js';
import { earlyYearsCard } from '../src/ui/views/EarlyYearsCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const fake = ({ countryId = 'GB', year = 1900, age = 1, wealth = 'middle', upbringing = null, gender = 'male' } = {}) => ({
  character: { countryId, birthYear: year - age, age, gender, alive: true }, world: { seed: 3 }, people: { list: [], wealth }, community: { upbringing }, prompts: [], stats: {}, flags: {},
});
const run = (state) => {
  const logs = []; const prompts = [];
  EarlyYearsModule.onAgeUp({ state, log: (t, i, k) => logs.push({ t, i, k }), stat: () => {}, prompt: (p) => prompts.push(p) });
  return { logs, prompts };
};

const tests = {
  'the rite follows the faith, the sex and the regime'() {
    assert.match(riteFor(fake({ upbringing: 'orthodoxJewish' }))[0], /brit milah/);
    assert.match(riteFor(fake({ upbringing: 'orthodoxJewish', gender: 'female' }))[0], /Torah/);
    assert.match(riteFor(fake({ countryId: 'RU', year: 1970 }))[0], /register office.*baptised/);
    assert.match(riteFor(fake({ countryId: 'RU', year: 1890, upbringing: 'orthodoxChristian' }))[0], /forty days/);
    assert.match(riteFor(fake({ countryId: 'EG', upbringing: 'sunni' }))[0], /aqiqah/);
    assert.match(riteFor(fake({ countryId: 'IN', upbringing: 'hindu' }))[0], /namakarana/);
    assert.match(riteFor(fake({ countryId: 'NG' }))[0], /eighth day/);
    assert.match(riteFor(fake({ countryId: 'JP' }))[0], /omiyamairi/);
    assert.match(riteFor(fake({ countryId: 'US', upbringing: 'baptist' }))[0], /dedicated/);
  },
  'feeding: the wet nurse, the long-tube bottle, National Dried Milk, the formula ward'() {
    assert.match(feedingFor(fake({ countryId: 'FR', year: 1870, wealth: 'low' }))[0], /nourrice/);
    assert.match(feedingFor(fake({ countryId: 'RU', year: 1880, wealth: 'upper' }))[0], /kormilitsa/);
    assert.match(feedingFor(fake({ countryId: 'US', year: 1890, wealth: 'low' }))[0], /condensed milk/);
    assert.match(feedingFor(fake({ countryId: 'GB', year: 1955 }))[0], /National Dried Milk/);
    assert.match(feedingFor(fake({ countryId: 'NG', year: 1975 }))[0], /milk nurse/);
    assert.doesNotMatch(feedingFor(fake({ countryId: 'GB', year: 1990 }))[0], /National Dried Milk/);
  },
  'who minds you, and the school before school, by era and class'() {
    assert.match(minderFor(fake({ countryId: 'GB', year: 1900, age: 2, wealth: 'upper' }))[0], /Norland/);
    assert.match(minderFor(fake({ countryId: 'RU', year: 1970, age: 2 }))[0], /yasli/);
    assert.match(minderFor(fake({ countryId: 'US', year: 1944, age: 2 }))[0], /Lanham/);
    assert.match(preschoolFor(fake({ countryId: 'DE', year: 1900, age: 3 }))[0], /Froebel/);
    assert.equal(preschoolFor(fake({ countryId: 'DE', year: 1855, age: 3 })), null, 'Prussia banned the kindergarten, 1851–60');
    assert.match(preschoolFor(fake({ countryId: 'US', year: 1970, age: 4, wealth: 'low' }))[0], /Head Start/);
    assert.equal(preschoolFor(fake({ countryId: 'US', year: 1960, age: 4, wealth: 'low' })), null, 'no Head Start before 1965');
  },
  'vaccines come as they came here; picture books wait for their year'() {
    assert.match(vaccineLine(fake({ countryId: 'GB', year: 1900 }), 'smallpox')[0], /1853/);
    assert.equal(vaccineLine(fake({ countryId: 'US', year: 1975 }), 'smallpox'), null, 'routine smallpox jabs ended in 1972');
    assert.match(vaccineLine(fake({ countryId: 'GB', year: 1965 }), 'polio')[0], /sugar lump/);
    assert.match(vaccineLine(fake({ countryId: 'IN', year: 2000 }), 'polio')[0], /Pulse Polio/);
    assert.ok(infantOdds(fake({ countryId: 'GB', year: 1860 })) <= 8, 'one baby in five or so before 1870');
    assert.ok(infantOdds(fake({ countryId: 'SE', year: 2010 })) > 100);
    assert.equal(storyFor(fake({ countryId: 'US', year: 1940, age: 3 }))[1], 'Peter Rabbit', 'no Goodnight Moon before 1947');
  },
  'the module tells the first years once each, and the grab is asked in Korea'() {
    const s = fake({ countryId: 'KR', year: 1985, age: 1 });
    const a = run(s);
    assert.ok(s.earlyYears.temperament);
    assert.ok(a.logs.some((l) => /hundredth day/.test(l.t)));
    assert.equal(a.prompts.filter((p) => p.type === 'earlyYears.grab').length, 1);
    assert.ok(a.prompts[0].options.some((o) => o.id === 'wait'), 'a quiet answer');
    assert.equal(run(s).logs.filter((l) => /hundredth day/.test(l.t)).length, 0, 'once');
    s.character.age = 2; s.character.birthYear = 1983;
    const b = run(s);
    assert.ok(b.logs.some((l) => l.i === '🧑‍🍼'), 'who minded you');
  },
  'the earliest memory comes back decades later'() {
    const s = fake({ countryId: 'GB', year: 2000, age: 50 });
    s.earlyYears = { seen: {}, facts: {}, vaxTold: {}, temperament: 'easy', memory: { id: 'x', text: 'the lino in the kitchen', age: 3 } };
    let back = 0;
    for (let a = 35; a < 90; a += 1) { s.character.age = a; back += run(s).logs.filter((l) => /earliest memory/.test(l.t)).length; }
    assert.ok(back >= 1 && back <= 2, `came back ${back} times`);
  },
  'a real life: nought to six in several places, with the toy prompt answered and the card drawn'() {
    for (const [countryId, startYear] of [['GB', 1880], ['US', 1950], ['IN', 1990], ['CN', 1930], ['FR', 1860]]) {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
      const state = engine.newLife({ countryId, startYear });
      for (let i = 0; i < 6; i += 1) {
        for (const p of [...state.prompts]) if (p.type.startsWith('earlyYears.')) engine.resolvePrompt(p.id, p.options[0].id);
        engine.autoResolve(); state.prompts = []; state.stats.health = 100; engine.ageUp();
      }
      assert.ok(state.earlyYears?.temperament, `${countryId}: the module ran`);
      assert.ok(state.earlyYears.facts.fed && state.earlyYears.facts.minder, `${countryId}: fed and minded`);
      assert.ok(state.earlyYears.memory, `${countryId}: a memory kept`);
      assert.match(earlyYearsCard(state), /Early Years/);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
