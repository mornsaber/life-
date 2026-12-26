/**
 * Trans lives: say so, live as yourself under a new name, the clinic, the papers; the law by
 * country and year; hijra in South Asia.
 *
 *   node tests/genderlives.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { legalHere, careHere, protectedHere, wordFor } from '../src/modules/people/GenderLives.js';
import { genderChip } from '../src/ui/views/GenderLine.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'GB', startYear = 1990, age = 20, gender = 'male', seed = 5 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear, gender });
  state.character.age = age; state.character.birthYear = startYear - age; state.prompts = [];
  return { engine, state };
}

const tests = {
  'the law by country and year'() {
    const { state } = life({ countryId: 'GB', startYear: 2000 });
    const probe = (c, y) => { state.character.countryId = c; state.character.birthYear = y - state.character.age; return legalHere(state); };
    assert.equal(probe('GB', 2003), null, 'no recognition in Britain before the 2004 Act came in');
    assert.match(probe('GB', 2006), /Gender Recognition Act 2004/);
    assert.match(probe('SE', 1973), /first/);
    assert.match(probe('AR', 2013), /registry/);
    assert.equal(probe('RU', 2024), null, 'banned in 2023');
    assert.equal(probe('HU', 2021), null, 'Section 33');
    state.character.countryId = 'DE'; state.character.birthYear = 1925 - state.character.age;
    assert.match(careHere(state).home, /Hirschfeld/);
    state.character.birthYear = 1940 - state.character.age;
    assert.equal(careHere(state), null, 'the Institute is gone and nowhere else is open');
    state.character.countryId = 'US'; state.character.birthYear = 2021 - state.character.age;
    assert.ok(protectedHere(state), 'Bostock');
    assert.equal(wordFor(1930), null);
    assert.equal(wordFor(1970), 'transsexual');
    setCurrentCountry('US');
  },
  'saying so, then living as yourself under a new name'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1990, age: 25 });
    assert.match(genderChip(state), /I&#39;m trans|I'm trans/);
    engine.dispatch('genderLives.identify');
    assert.equal(state.genderLives.identity, 'female');
    for (let i = 0; i < 12 && !state.genderLives.living; i++) {
      const q = state.prompts.find((p) => p.type === 'genderLives.live');
      if (q) { engine.resolvePrompt(q.id, q.options[0].id); break; }
      state.prompts = []; engine.ageUp();
    }
    const q = state.prompts.find((p) => p.type === 'genderLives.live');
    if (q) engine.resolvePrompt(q.id, q.options[0].id);
    assert.ok(state.genderLives.living, 'came out within a dozen years');
    assert.equal(state.character.gender, 'female');
    assert.equal(state.character.firstName, state.genderLives.name.to);
    assert.match(genderChip(state), /⚧️/);
    setCurrentCountry('US');
  },
  'the clinic and the papers, in Britain after 2005'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 2006, age: 30 });
    state.genderLives = { seen: {}, trans: true, assigned: 'male', identity: 'female', living: 2006 };
    state.character.gender = 'female';
    const seen = new Set();
    for (let i = 0; i < 15; i++) {
      for (const q of [...state.prompts]) {
        if (q.type?.startsWith('genderLives.')) { seen.add(q.type); engine.resolvePrompt(q.id, q.options[0].id); }
      }
      state.prompts = []; engine.ageUp();
    }
    assert.ok(seen.has('genderLives.medical'), 'offered the clinic');
    assert.ok(state.genderLives.medical, 'on the list');
    assert.ok(seen.has('genderLives.papers'), 'offered a gender recognition certificate');
    setCurrentCountry('US');
  },
  'a hijra house in India'() {
    const { engine, state } = life({ countryId: 'IN', startYear: 1995, age: 15 });
    engine.dispatch('genderLives.identify');
    for (let i = 0; i < 15 && state.genderLives.hijra == null; i++) {
      const q = state.prompts.find((p) => p.type === 'genderLives.hijra');
      if (q) { engine.resolvePrompt(q.id, 'join'); break; }
      for (const p of [...state.prompts]) if (p.type === 'genderLives.live') engine.resolvePrompt(p.id, 'wait');
      state.prompts = []; engine.ageUp();
    }
    assert.ok(state.genderLives.hijra, 'joined a guru\'s house');
    assert.equal(state.character.gender, 'female');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
