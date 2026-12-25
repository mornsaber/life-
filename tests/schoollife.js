/**
 * School life beyond the classroom (education/SchoolLife.js): paddling bans by American state,
 * uniforms, desegregation, the gaokao's return, cyberbullying.
 *
 *   node tests/schoollife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { caneHere } from '../src/modules/education/SchoolDays.js';
import { usPaddleBanned, uniformHere, SchoolLifeModule } from '../src/modules/education/SchoolLife.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, birth, age, seed = 4, region = null) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  engine.newLife({ countryId: cc, startYear: birth });
  if (region) engine.state.character.regionId = region;
  for (let i = 0; i < age; i++) { engine.state.prompts = []; engine.state.stats.health = 90; engine.ageUp(); }
  return { engine, state: engine.state };
}
const said = (state, re) => state.log.some((b) => b.entries.some((e) => re.test(e.text)));

const tests = {
  'the paddle: Massachusetts banned it in 1971, Texas never did'() {
    const ma = life('US', 1975, 9, 4, 'boston').state;
    assert.equal(usPaddleBanned(ma), true);
    assert.equal(caneHere(ma), false);
    const ma60 = life('US', 1952, 9, 4, 'boston').state;
    assert.equal(usPaddleBanned(ma60), false);
    const tx = life('US', 1975, 9, 4, 'houston').state;
    assert.equal(usPaddleBanned(tx), false);
    assert.equal(caneHere(tx), true);
  },
  'uniforms: a gakuran in Japan, a smock in 1950s France, none at a 1980 American public school'() {
    const jp = life('JP', 1960, 7).state; jp.character.gender = 'male';
    assert.match(uniformHere(jp), /gakuran/);
    assert.match(uniformHere(life('FR', 1950, 7).state), /smock/);
    const us = life('US', 1973, 7).state; us.community.upbringing = 'baptist'; us.k12.type = 'public';
    assert.equal(uniformHere(us), null);
  },
  'China 1977: the gaokao returns, and passing it records an entrance score'() {
    const { engine, state } = life('CN', 1955, 22);
    state.prompts = [];
    state.schoolLife = { seen: {} };
    state.stats.smarts = 100;
    const ctx = engine.context();
    SchoolLifeModule.onAgeUp(ctx);
    const q = state.prompts.find((p) => p.type === 'schoolLife.gaokao');
    assert.ok(q, 'offered the exam');
    assert.match(q.text, /5\.7 million/);
    let passed = false;
    for (let s = 0; s < 40 && !passed; s++) { state.world.seed = s; SchoolLifeModule.resolvers.gaokao(ctx, q.data, 'sit'); passed = state.education.entrance?.exam === 'the gaokao'; }
    assert.ok(passed, 'some candidates pass');
  },
  'no gaokao prompt in 1970 China, and the Cultural Revolution closes the schools'() {
    const { state } = life('CN', 1956, 14);
    assert.ok(!state.prompts.some((p) => p.type === 'schoolLife.gaokao'));
    assert.ok(said(state, /suspended "to make revolution"/));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
