/**
 * Race relations beyond the US: Britain after the Race Relations Acts, the 1967 and 2023
 * referendums in Australia, the Land March in Aotearoa, the Burakumin, the Roma.
 *
 *   node tests/racerelations.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { standingOf } from '../src/modules/world/Standing.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId, startYear, age = 30, seed = 4, set = {} }) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age; state.character.birthYear = startYear - age; state.prompts = [];
  Object.assign(state.character, set);
  return { engine, state };
}
const year = (engine) => { engine.state.prompts = []; engine.ageUp(); };
const logged = (state, re) => state.log.some((y) => (y.entries ?? []).some((e) => re.test(e.text ?? '')));

const tests = {
  'Britain, 1967–69: the second Race Relations Act and Rivers of Blood'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1967, set: { ancestry: 'black' } });
    for (let i = 0; i < 3; i++) year(engine);
    assert.ok(state.raceRelations?.seen?.riversOfBlood || state.raceRelations?.seen?.rra1968, 'one of 1968\u2019s turns was seen');
    setCurrentCountry('US');
  },
  'Australia, 1967: everyone votes in the referendum'() {
    const { engine, state } = life({ countryId: 'AU', startYear: 1966 });
    year(engine);
    let q = state.prompts.find((p) => p.type === 'raceRelations.vote');
    if (!q) { state.prompts = []; engine.ageUp(); q = state.prompts.find((p) => p.type === 'raceRelations.vote'); }
    assert.ok(q, 'asked to vote');
    engine.resolvePrompt(q.id, 'yes');
    assert.ok(logged(state, /90\.77/));
    setCurrentCountry('US');
  },
  'Aotearoa, 1975: the Land March'() {
    const { engine, state } = life({ countryId: 'NZ', startYear: 1974, set: { ancestry: 'indigenous' } });
    let q;
    for (let i = 0; i < 2 && !q; i++) { year(engine); q = state.prompts.find((p) => p.type === 'raceRelations.landMarch'); }
    assert.ok(q, 'invited on the hīkoi');
    engine.resolvePrompt(q.id, 'walk');
    assert.ok(logged(state, /Waitangi Tribunal/));
    setCurrentCountry('US');
  },
  'the Burakumin: a standing, and the 1975 lists'() {
    const { engine, state } = life({ countryId: 'JP', startYear: 1974, set: { nationality: 'buraku' } });
    assert.equal(standingOf(state)?.system, 'buraku');
    for (let i = 0; i < 2; i++) year(engine);
    assert.ok(state.raceRelations?.seen?.chimei, 'the address lists');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
