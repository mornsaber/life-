/**
 * Women in the forces of 1918, and the airlines before Imperial Airways. No woman is an enlisted
 * soldier of the US Army in 1918 (by her own enlistment, a call-up, or as a relative): the Navy's
 * Yeomen (F) and the Marine Reservists (F) took women in the ranks, the nurse corps nurses, and
 * the WAAC opened the Army in 1942. Britain's airlines fly from 1919.
 *
 *   node tests/womenservice.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { enlistmentEligibility, enlist, branchOf } from '../src/modules/military/MilitaryEngine.js';
import { womenMayJoin } from '../src/modules/military/WomensServices.js';
import { enlist as relativeEnlist } from '../src/modules/people/RelativeService.js';
import { firmsFor } from '../src/modules/world/NamedFirms.js';
import { yearNow, setEraYear } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function woman(year, countryId = 'US') {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - 22 });
  state.character.age = 22; state.character.gender = 'female'; state.prompts = [];
  state.stats.health = 90; state.stats.fitness = 70; state.stats.smarts = 70;
  state.legal.record = [];
  return { engine, state };
}

const tests = {
  'a woman of 1918 joins the Navy or the Marines in the ranks, not the Army'() {
    const { engine, state } = woman(1918);
    assert.equal(yearNow(state), 1918);
    assert.equal(enlistmentEligibility(state, 'army', 'enlisted', 'active').ok, false);
    assert.equal(enlistmentEligibility(state, 'navy', 'enlisted', 'active').ok, true, 'the Yeomen (F)');
    assert.equal(womenMayJoin('US', 'marines', 'enlisted', 1918), true, 'the Marine Reservists (F)');
    assert.equal(enlistmentEligibility(state, 'navy', 'officer', 'active').ok, false, 'no woman was commissioned but a nurse');
    // A call-up or any other road in stops at the same gate.
    assert.equal(enlist(engine.context(), { branch: 'army', track: 'enlisted', component: 'active', specialty: 'infantry', conscript: true }), false);
    assert.equal(state.military.service, null);
    assert.ok(enlist(engine.context(), { branch: 'navy', track: 'enlisted', component: 'active', specialty: 'logistics' }));
    setEraYear(1918);
    assert.match(branchOf(state.military.service).name, /Yeoman \(F\)/);
  },
  'the women\'s corps open the Army in 1942, and the nurse corps take nurses before'() {
    assert.equal(womenMayJoin('US', 'army', 'enlisted', 1941), false);
    assert.equal(womenMayJoin('US', 'army', 'officer', 1918, { nurse: true }), true, 'the Army Nurse Corps');
    assert.equal(womenMayJoin('US', 'army', 'enlisted', 1918, { nurse: true }), false);
    assert.equal(womenMayJoin('US', 'army', 'enlisted', 1942), true, 'the WAAC');
    assert.equal(womenMayJoin('US', 'army', 'enlisted', 1944), true, 'the WAC');
    assert.equal(womenMayJoin('US', 'navy', 'enlisted', 1925), false, 'the Yeomen (F) were released in 1919');
    assert.equal(womenMayJoin('GB', 'army', 'enlisted', 1918), true, 'Queen Mary\'s Army Auxiliary Corps');
    assert.equal(womenMayJoin('GB', 'army', 'enlisted', 1930), false);
    assert.equal(womenMayJoin('FR', 'army', 'enlisted', 1918), false);
  },
  'a daughter or a sister of 1918 who joins up is never an Army private'() {
    const { state } = woman(1918);
    state.character.gender = 'male';
    let joined = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const p = { id: `d${seed}`, firstName: 'Ada', gender: 'female', relation: 'sibling', alive: true };
      const svc = relativeEnlist(state, p, new Random(seed));
      if (!svc) continue;
      joined += 1;
      assert.notEqual(svc.branch, 'army', 'no women in the Army\'s ranks');
      assert.equal(svc.track, 'enlisted');
      assert.ok(svc.female);
    }
    assert.ok(joined > 0, 'the Navy and the Marines took some');
    const brother = relativeEnlist(state, { id: 'b', firstName: 'Ed', gender: 'male', relation: 'sibling', alive: true }, new Random(3));
    assert.ok(brother, 'men still join');
    setCurrentCountry('US');
  },
  'British airlines fly before Imperial Airways'() {
    for (let y = 1919; y <= 1940; y++) assert.ok(firmsFor('aviation', 'GB', y).some((f) => f.air), `an airline in ${y}`);
    const names = firmsFor('aviation', 'GB', 1921).map((f) => f.names[0][2]);
    assert.ok(names.includes('Handley Page Transport') && names.includes('Instone Air Line'), names.join(', '));
    assert.ok(firmsFor('aviation', 'GB', 1925).some((f) => f.id === 'imperial'));
    assert.ok(!firmsFor('aviation', 'GB', 1925).some((f) => f.id === 'instone'), 'merged into Imperial in 1924');
    for (const [cc, y] of [['DE', 1922], ['IT', 1928], ['US', 1922], ['BE', 1920], ['CA', 1923], ['ES', 1928]]) assert.ok(firmsFor('aviation', cc, y).some((f) => f.air), `${cc} ${y}`);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
