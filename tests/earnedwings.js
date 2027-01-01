/**
 * Earned wings follow the flyer: recorded where and when they were won (modules/military/EarnedWings.js)
 * and worn by the rules of the later service (ui/WornWings.js). A USAAF pilot who stays on into the
 * USAF; an RAF pilot trained in Canada under the BCATP; an American officer with German exchange
 * wings; an RAF pilot who later flies for an airline.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { sync } from '../src/modules/world/History.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { setEraYear } from '../src/modules/world/Eras.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { recordWings, trainingOf } from '../src/modules/military/EarnedWings.js';
import { earnedWings, wornWings, wingsLine } from '../src/ui/WornWings.js';
import { uniformSvg, qualBadges } from '../src/ui/Uniform.js';
import { resumeView } from '../src/ui/views/ResumeView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age = 30) => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male' });
  state.character.age = age; state.prompts = [];
  if (state.industry) state.industry.mode = 'history';
  sync(state);
  return { engine, state };
};
const pilot = (state, cc, branch, yos, extra = {}) => { state.military.service = { ...(cc === 'US' ? {} : { nation: cc }), branch, track: 'officer', grade: 2, component: 'active', joinedAge: state.character.age - yos, yearsOfService: yos, specialty: 'aviation', mos: null, schools: {}, ...extra }; return state.military.service; };
const never = { chance: () => false, int: (a) => a };
const wingsOn = (svg) => [...svg.matchAll(/data-wings="([^"]*)"/g)].map((m) => m[1]);

const tests = {
  'a USAAF pilot who stays on into the USAF keeps his rating and wears the Air Force\'s wings'() {
    try {
      const { state } = life('US', 1943, 24);
      const svc = pilot(state, 'US', 'army', 1);
      recordWings(state, 1943, never);
      assert.equal(state.military.wings.length, 1);
      assert.deepEqual([state.military.wings[0].branch, state.military.wings[0].year], ['army', 1943]);
      // 1947: the Army Air Forces become the Air Force; he goes with them.
      svc.branch = 'airforce'; svc.yearsOfService = 16; state.character.age = 40;
      const w = wornWings(state, svc, 1959);
      assert.ok(w.own, 'wings worn');
      assert.match(w.own.label, /Command pilot/, 'fifteen years on: command pilot');
      // A general who no longer flies still wears them.
      svc.grade = 7; svc.specialty = 'intel';
      assert.match(wornWings(state, svc, 1959).own.label, /Command pilot/);
    } finally { setCurrentCountry('US'); }
  },
  'a BCATP-trained RAF pilot: RAF wings, trained in Canada, on the record'() {
    try {
      const { state } = life('GB', 1942, 21);
      pilot(state, 'GB', 'airforce', 1);
      setEraYear(1942);
      recordWings(state, 1942, never);
      const e = state.military.wings[0];
      assert.equal(e.trainedAt, 'CA'); assert.match(e.scheme, /Commonwealth Air Training Plan/);
      assert.match(wingsLine(e), /RAF pilot's wings.*1942.*trained in Canada/);
      assert.deepEqual(trainingOf('GB', 'airforce', 1950).trainedAt, 'GB', 'after the war, at home');
      assert.deepEqual(wingsOn(uniformSvg(state, { mode: 'military' })), ['commonwealth']);
      assert.ok(qualBadges(state).some((b) => /trained in Canada/.test(b.label)), 'the service record says where');
    } finally { setCurrentCountry('US'); setEraYear(null); }
  },
  'an American officer with German exchange wings: his own on the left breast, the German over the right pocket'() {
    try {
      const { state } = life('US', 1990, 34);
      const svc = pilot(state, 'US', 'airforce', 10);
      state.military.wings = [
        { cc: 'US', branch: 'airforce', service: 'U.S. Air Force', role: 'pilot', year: 1981, trainedAt: 'US', scheme: null, foreign: false },
        { cc: 'DE', branch: 'airforce', service: 'Luftwaffe', role: 'pilot', year: 1986, trainedAt: 'DE', scheme: 'exchange', foreign: true },
      ];
      setEraYear(1990);
      const w = wornWings(state, svc, 1990);
      assert.match(w.own.label, /pilot/i);
      assert.equal(w.foreign.entry.cc, 'DE');
      const fig = uniformSvg(state, { mode: 'military' });
      assert.equal(wingsOn(fig).length, 1, 'one pair of his own');
      assert.match(fig, /data-wings-foreign="bw"/, 'the Bundeswehr\'s badge on the right breast');
      assert.match(wingsLine(state.military.wings[1]), /exchange tour/);
      // An RAF officer with American exchange wings keeps them in the record only.
      const gb = life('GB', 1990, 34).state;
      const rs = pilot(gb, 'GB', 'airforce', 10);
      gb.military.wings = [{ cc: 'GB', branch: 'airforce', role: 'pilot', year: 1981, foreign: false }, { cc: 'US', branch: 'airforce', role: 'pilot', year: 1986, scheme: 'exchange', foreign: true }];
      const g = wornWings(gb, rs, 1990);
      assert.equal(g.foreign, null); assert.equal(g.kept.length, 1);
    } finally { setCurrentCountry('US'); setEraYear(null); }
  },
  'an RAF pilot who joins an airline wears the airline\'s wings on its uniform; the RAF\'s stay on the record'() {
    try {
      const { engine, state } = life('GB', 1975, 40);
      const rec = { nation: 'GB', branch: 'airforce', track: 'officer', grade: 3, component: 'active', joinedAge: 22, yearsOfService: 16, specialty: 'aviation', mos: null, schools: {}, startAge: 22, endAge: 38, discharge: 'honorable' };
      state.military.history.push(rec);
      state.military.wings = [{ cc: 'GB', branch: 'airforce', service: 'Royal Air Force', role: 'pilot', year: 1958, trainedAt: 'GB', scheme: null, foreign: false }];
      const ctx = engine.context(); const p = getProfession('aviation');
      hire(ctx, { professionId: 'aviation', levelId: 'majorCaptain', employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
      setEraYear(1975);
      assert.deepEqual(wingsOn(uniformSvg(state)), ['airline']);
      assert.equal(earnedWings(state).length, 1);
      assert.match(resumeView(state), /Flying badges[\s\S]*RAF pilot.{0,6}s wings · Royal Air Force, 1958/);
    } finally { setCurrentCountry('US'); setEraYear(null); }
  },
  'Luftwaffe pilots trained in America from 1956 earn the USAF\'s wings as well'() {
    const { state } = life('DE', 1990, 26);
    try {
      pilot(state, 'DE', 'airforce', 1);
      recordWings(state, 1990, never);
      assert.deepEqual(state.military.wings.map((w) => w.cc).sort(), ['DE', 'US']);
      assert.equal(wornWings(state, state.military.service, 1990).foreign.entry.cc, 'US');
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 12).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} earned-wings test(s) failed`); process.exit(1); }
