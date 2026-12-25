/**
 * Belief as a life choice (community/BeliefLife.js, community/RiteEras.js): what converting cost,
 * persecution by era, a crisis of faith, and when pilgrimages were possible.
 *
 *   node tests/belieflife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { apostasyLaw, BeliefLifeModule } from '../src/modules/community/BeliefLife.js';
import { riteEraBlock } from '../src/modules/community/RiteEras.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, birth, age, seed = 4) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  engine.newLife({ countryId: cc, startYear: birth });
  for (let i = 0; i < age; i++) { engine.state.prompts = []; engine.state.stats.health = 90; engine.ageUp(); }
  // A life can still end young (accident, epidemic): try the next seed rather than test a dead person.
  if (!engine.state.character.alive && seed < 40) return life(cc, birth, age, seed + 1);
  return { engine, state: engine.state };
}
/** A grown person in a given year, without living the years (for the pure lookups). */
function at(cc, year) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
  engine.newLife({ countryId: cc, startYear: year - 20 });
  engine.state.character.age = 20;
  return engine.state;
}
const said = (state, re) => state.log.some((b) => b.entries.some((e) => re.test(e.text)));

const tests = {
  'apostasy: a crime in Iran after 1979, not before; an identity-card matter in Malaysia'() {
    try {
      assert.equal(apostasyLaw(at('IR', 1970)), null);
      assert.equal(apostasyLaw(at('IR', 1990)), 'crime');
      assert.equal(apostasyLaw(at('MY', 1990)), 'id');
      assert.equal(apostasyLaw(at('GB', 1990)), null);
    } finally { setCurrentCountry('US'); }
  },
  'pilgrimages by era: no Birthright in 1990, no Western Wall for Jews in 1960, Uman closed in Soviet times'() {
    assert.match(riteEraBlock(at('US', 1990), 'birthright'), /1999/);
    assert.equal(riteEraBlock(at('US', 2005), 'birthright'), null);
    assert.ok(riteEraBlock(at('US', 1960), 'kotel'));
    assert.equal(riteEraBlock(at('US', 1980), 'kotel'), null);
    assert.ok(riteEraBlock(at('US', 1970), 'uman'));
    assert.equal(riteEraBlock(at('US', 1970), 'hajj'), null);
  },
  'converting from Islam in Saudi Arabia asks you to hide it'() {
    try {
      const { engine, state } = life('SA', 1970, 25);
      state.prompts = [];
      state.community.upbringing = 'sunni';
      state.community.faith = { traditionId: 'evangelical', congregation: 'a house church', attendance: 'regular', devoutYears: 0 };
      state.community.former = [{ traditionId: 'sunni', leftAge: 25, why: 'converted to Evangelical' }];
      state.beliefLife = { seen: {}, lastFaith: 'sunni', group: null };
      BeliefLifeModule.onAgeUp(engine.context());
      const q = state.prompts.find((p) => p.type === 'beliefLife.apostasy');
      assert.ok(q, 'the apostasy prompt');
      engine.resolvePrompt(q.id, 'secret');
      assert.equal(state.beliefLife.secret, true);
    } finally { setCurrentCountry('US'); }
  },
  'the Cultural Revolution comes for the ancestral tablets'() {
    try {
      const { state } = life('CN', 1950, 18);
      assert.ok(state.beliefLife?.seen?.fourOlds, 'the Four Olds prompt came');
    } finally { setCurrentCountry('US'); }
  },
  'a crisis of faith can end in leaving'() {
    const { engine, state } = life('US', 1960, 40);
    state.prompts = [];
    state.community.faith = { traditionId: 'mainline', congregation: 'First Church', attendance: 'regular', devoutYears: 3, raised: false };
    engine.context();
    BeliefLifeModule.resolvers.doubt(engine.context(), {}, 'leave');
    assert.equal(state.community.faith, null);
    assert.ok(said(state, /stopped going to First Church/));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
