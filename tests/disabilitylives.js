/**
 * Disability lives by era: the oral deaf school after Milan, sign language recognised, the
 * institution and the eugenics laws, the 504 sit-in, the rights laws, war and polio.
 *
 *   node tests/disabilitylives.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { DisabilityLivesModule } from '../src/modules/health/DisabilityLives.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1950, age = 30, kind = 'mobility', cause = 'birth', seed = 3 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age; state.prompts = []; state.legal.record = [];
  state.disability = { kind, since: startYear, cause, seen: {} };
  return { engine, state };
}
const tick = (engine, state) => { state.prompts = []; DisabilityLivesModule.onAgeUp(engine.context()); };
const logText = (state) => JSON.stringify(state.log);

const tests = {
  'a deaf child in 1930s Britain: the oral method, hands punished'() {
    try {
      const { engine, state } = life({ countryId: 'GB', startYear: 1930, age: 6, kind: 'deaf' });
      tick(engine, state);
      assert.match(logText(state), /Milan congress of 1880/);
    } finally { setCurrentCountry('US'); }
  },
  'a deaf child in 1990s Sweden: taught in a recognised sign language'() {
    try {
      const { engine, state } = life({ countryId: 'SE', startYear: 1990, age: 6, kind: 'deaf' });
      tick(engine, state);
      assert.match(logText(state), /Swedish Sign Language is recognised in law/);
    } finally { setCurrentCountry('US'); }
  },
  'the 504 sit-in, 1977'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1950, age: 27 });
    state.disability.seen = { work: 1970 };
    tick(engine, state);
    const p = state.prompts.find((x) => x.type === 'disabilityLives.rights');
    assert.ok(p, 'asked');
    engine.resolvePrompt(p.id, 'join');
    assert.match(logText(state), /regulations were signed/);
  },
  'the rights law arrives on its date, and not before'() {
    try {
      const { engine, state } = life({ countryId: 'GB', startYear: 1950, age: 40 });
      state.disability.seen = { work: 1970, dan: 1993 };
      tick(engine, state);
      assert.doesNotMatch(logText(state), /Disability Discrimination Act is law/);
      state.character.age = 46;
      tick(engine, state);
      assert.match(logText(state), /Disability Discrimination Act is law/);
    } finally { setCurrentCountry('US'); }
  },
  'in an institution under Sweden\'s sterilisation law'() {
    try {
      let hit = false;
      for (let i = 0; i < 40 && !hit; i++) {
        const { engine, state } = life({ countryId: 'SE', startYear: 1930, age: 18, kind: 'intellectual' });
        state.disability.institution = { since: 1935 };
        state.disability.seen = { advised: 1935 };
        state.world.seed = 200 + i;
        tick(engine, state);
        hit = Boolean(state.health?.sterilised && state.institutions?.seen?.sterilised);
      }
      assert.ok(hit, 'sterilised, on the record Aftermaths reads');
    } finally { setCurrentCountry('US'); }
  },
  'polio and war make you disabled through the existing conditions'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1940, age: 20 });
    state.disability = null;
    state.health.conditions.push({ id: 'polioParalysis', onsetAge: 10, severity: 50, diagnosed: true });
    tick(engine, state);
    assert.equal(state.disability?.cause, 'polio');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
