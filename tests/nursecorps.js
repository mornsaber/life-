/**
 * Before the women's corps, the nursing services (military/WomensServices.js): a registered nurse
 * can join as a nursing officer, and only as one; a woman without the training is told to get it;
 * before the nurse corps existed (the US Army's, 1901) nothing is open.
 *
 *   node tests/nursecorps.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { enlistmentEligibility } from '../src/modules/military/MilitaryEngine.js';
import { hasDirectPath, DIRECT_MAX_AGE, MOS } from '../src/modules/military/MOS.js';
import { grantCredential } from '../src/modules/credentials/LicensingEngine.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function woman(year, rn) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', startYear: year - 26, gender: 'female' });
  state.character.age = 25; engine.ageUp(); state.prompts = [];
  Object.assign(state.stats, { health: 90, fitness: 70, smarts: 70 });
  state.education.degrees.push({ type: 'highschool', programId: 'highschool', year: 18 });
  if (rn) grantCredential(engine.context(), 'rn', { silent: true });
  return { engine, state };
}
const officer = (state, branch = 'army') => enlistmentEligibility(state, branch, 'officer', 'active', { maxOfficerAge: hasDirectPath(state, branch) ? DIRECT_MAX_AGE : 39 });

const tests = {
  'a trained nurse joins the Army Nurse Corps in 1925, and is offered only nursing'() {
    const { engine, state } = woman(1925, true);
    assert.ok(officer(state).ok, officer(state).reason);
    engine.dispatch('military.enlist', 'army:officer:active');
    const p = state.prompts.find((x) => x.type === 'military.chooseSpecialty');
    assert.ok(p, 'the specialty choice');
    const open = p.options.filter((o) => o.id !== 'cancel' && !o.disabled).map((o) => MOS[o.id]);
    assert.ok(open.length >= 1, 'something to choose');
    assert.ok(open.every((m) => m?.direct === 'nurse'), `only nursing: ${open.map((m) => m?.id)}`);
  },
  'without the training, she is told what she needs; enlisted service is closed'() {
    const { state } = woman(1925, false);
    assert.match(officer(state).reason, /registered nurse/);
    assert.match(enlistmentEligibility(state, 'army', 'enlisted', 'active').reason, /nursing/);
  },
  'before the Army Nurse Corps, nothing; the Marines never had nurses of their own'() {
    const { state } = woman(1895, true);
    assert.match(officer(state).reason, /begins in 1901/);
    assert.match(officer(woman(1925, true).state, 'marines').reason, /no nursing service|no Black (recruits|officer)/);
  },
  'a hospital-diploma nurse is commissioned in 1960; by 1985 the corps wants a degree'() {
    assert.ok(officer(woman(1960, true).state).ok);
    assert.ok(!hasDirectPath(woman(1985, true).state, 'army'), 'no BSN, no direct commission');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
