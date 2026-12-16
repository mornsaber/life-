/**
 * The Crown's customary rewards for its great posts (world/Peerage.js): a colonial governor knighted
 * in St Michael and St George on appointment, a viceroy of India's viscountcy, life baronies after
 * 1958 for the chiefs of staff and the Metropolitan Police Commissioner; for British subjects only.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { PeerageModule } from '../src/modules/world/Peerage.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, region, y, citizenships = ['GB']) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 50, gender: 'male' });
  state.character.birthYear = y - 50; state.character.age = 50; state.character.regionId = region; state.prompts = [];
  state.character.citizenships = citizenships;
  return { engine, state };
};
/** Run the peerage year until the Crown offers (a few years at most at these odds). */
const offerWithin = (engine, state, years = 40) => {
  for (let i = 0; i < years; i++) {
    state.prompts = [];
    PeerageModule.onAgeUp(engine.context());
    const p = state.prompts.find((x) => x.type === 'peerage.creation');
    if (p) return p;
    state.peerageOffers = {};
  }
  return null;
};

const tests = {
  'a colonial governor is knighted on appointment, and may be offered a barony'() {
    const { engine, state } = life('KE', 'nairobi', 1930);
    hire(engine.context(), { professionId: 'colonialService', levelId: 'governor', employer: createEmployer(new Random(1), state, getProfession('colonialService'), 'nairobi') });
    PeerageModule.onAgeUp(engine.context());
    assert.ok(state.honors.some((h) => h.tier === 'smg_kcmg'), 'KCMG on taking up the governorship');
    assert.equal(state.character.style?.prefix, 'Sir');
    assert.equal(state.greatPosts.governor != null, true);
    const p = offerWithin(engine, state);
    assert.ok(p, 'a peerage offered in the end');
    assert.match(p.title, /Hereditary/, 'before 1958, a hereditary barony');
  },
  'a viceroy of India is offered a viscountcy'() {
    const { engine, state } = life('IN', 'delhi', 1925);
    hire(engine.context(), { professionId: 'colonialService', levelId: 'governor', employer: createEmployer(new Random(1), state, getProfession('colonialService'), 'delhi') });
    const p = offerWithin(engine, state);
    assert.ok(p && /viceroyalty/.test(p.text), p?.text);
    assert.match(p.text, /Viscount/);
  },
  'after 1958, a chief of staff is offered a life peerage'() {
    const { engine, state } = life('GB', 'london', 1985);
    state.military.service = { nation: 'GB', branch: 'army', track: 'officer', grade: 9, component: 'active' };
    const p = offerWithin(engine, state);
    assert.ok(p, 'offered');
    assert.match(p.title, /Life Peerage/);
    engine.resolvePrompt(p.id, 'life');
    assert.equal(state.character.peerage?.kind, 'life');
  },
  'no titles for those who are not British subjects'() {
    const { engine, state } = life('KE', 'nairobi', 1930, ['KE']);
    hire(engine.context(), { professionId: 'colonialService', levelId: 'governor', employer: createEmployer(new Random(1), state, getProfession('colonialService'), 'nairobi') });
    PeerageModule.onAgeUp(engine.context());
    assert.ok(!state.honors.some((h) => h.tier === 'smg_kcmg'));
    assert.equal(offerWithin(engine, state, 15), null);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} great-post test(s) failed`); process.exit(1); }
