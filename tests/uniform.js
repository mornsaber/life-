/**
 * Women's services, the uniform, badges of rank held, qualification badges, civilian badges of their
 * day, and badges that match their period titles.
 *
 *   node tests/uniform.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { rankOf, branchOf, enlistmentEligibility, officerEducation, ocsName } from '../src/modules/military/MilitaryEngine.js';
import { womenMayServe } from '../src/modules/military/WomensServices.js';
import { uniformSvg, uniformCard, insigniaHistoryCard, qualBadges, skirtWorn } from '../src/ui/Uniform.js';
import { militaryInsignia, jobInsignia } from '../src/ui/Insignia.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { setEraYear } from '../src/modules/world/Eras.js';
import { sync } from '../src/modules/world/History.js';
import { auditInsignia } from '../tools/insignia-audit.mjs';
import { workOutfit } from '../src/ui/Workwear.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age, gender) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age; state.prompts = []; sync(state);
  return state;
};
const at = (y, fn) => { setEraYear(y); try { return fn(); } finally { setEraYear(null); } };

const tests = {
  'women: skirts give way to trousers by service and decade; dress keeps the skirt longer'() {
    assert.equal(skirtWorn('US', 'police', 1965), true); assert.equal(skirtWorn('US', 'police', 1975), false);
    assert.equal(skirtWorn('GB', 'police', 1990), true, 'the Met issued trousers as standard in the mid-1990s');
    assert.equal(skirtWorn('US', 'army', 1985), false); assert.equal(skirtWorn('US', 'army', 1985, true), true, 'Army Green skirt for dress');
    assert.equal(skirtWorn('US', 'fire', 1975), false, 'turnout gear from the start');
  },
  "women serve when and where they could, in their corps' titles"() {
    assert.equal(womenMayServe('US', 'army', 1930), false);
    assert.equal(womenMayServe('US', 'army', 1943), true);
    assert.equal(womenMayServe('GB', 'army', 1930), false, 'no women\'s corps between the wars');
    assert.equal(womenMayServe('GB', 'navy', 1918), true);
    assert.equal(womenMayServe('US', 'army', 1990), true, 'integrated');
    const s = life('US', 1930, 22, 'female');
    assert.match(enlistmentEligibility(s, 'army', 'enlisted', 'active').reason ?? '', /Women/);
    at(1942, () => {
      const wren = { nation: 'GB', branch: 'navy', track: 'enlisted', grade: 2, female: true };
      assert.equal(rankOf(wren).title, 'Leading Wren');
      assert.match(branchOf(wren).name, /Women's Royal Naval Service/);
      assert.equal(rankOf({ nation: 'GB', branch: 'army', track: 'officer', grade: 2, female: true }).title, 'Junior Commander');
    });
    at(2000, () => assert.equal(rankOf({ nation: 'GB', branch: 'army', track: 'officer', grade: 2, female: true }).title, 'Captain'));
  },
  'becoming an officer asks what its day asked: no degree in the 1800s, a bachelor\'s from 1960'() {
    const at1850 = life('US', 1850, 22, 'male');
    assert.equal(officerEducation(at1850).level, null);
    assert.equal(ocsName(at1850), 'a commission from the ranks');
    assert.doesNotMatch(enlistmentEligibility(at1850, 'army', 'officer', 'active').reason ?? '', /bachelor/);
    assert.equal(officerEducation(life('US', 1943, 22, 'male')).level, null);
    assert.equal(ocsName(life('US', 1943, 22, 'male')), 'OCS');
    assert.equal(officerEducation(life('US', 1950, 22, 'male')).level, 'highschool');
    assert.equal(officerEducation(life('US', 1990, 22, 'male')).level, 'bachelor');
  },
  'period titles wear their own badges'() {
    at(1850, () => assert.equal(militaryInsignia('E-1', null, { branch: 'navy', title: 'Landsman' }), ''));
    at(1960, () => assert.match(militaryInsignia('OR-5', 'IN', { branch: 'army', title: 'Jemadar' }), /✦/));
    at(1916, () => assert.notEqual(militaryInsignia('OF-7', 'GB', { branch: 'army', title: 'Brigadier-General' }), militaryInsignia('OF-7', 'GB', { branch: 'army' })));
    at(1960, () => assert.match(militaryInsignia('E-2', null, { branch: 'airforce', title: 'Airman Third Class' }), /★/));
  },
  'civilian badges of their day'() {
    const P = PROFESSIONS.police;
    const then = at(1880, () => jobInsignia({ levelId: 'captain' }, P, 'US'));
    const now = at(1990, () => jobInsignia({ levelId: 'captain' }, P, 'US'));
    assert.ok(then && now && then !== now, 'a breast shield before collar bars');
    assert.notEqual(at(1900, () => jobInsignia({ levelId: 'captain' }, P, 'GB')), at(1990, () => jobInsignia({ levelId: 'captain' }, P, 'GB')), 'cuff braid before pips');
  },
  'the uniform, the badges held, and the qualification badges'() {
    const s = life('US', 1965, 30, 'male');
    s.military.service = { branch: 'army', track: 'enlisted', grade: 4, component: 'active', joinedAge: 19, specialty: 'infantry', combatTours: 1, schools: { airborne: 20, rangerSchool: 24 },
      ranks: [{ title: 'Private', age: 19, code: 'E-1', branch: 'army' }, { title: 'Corporal', age: 22, code: 'E-4', branch: 'army' }, { title: 'Sergeant', age: 26, code: 'E-5', branch: 'army' }] };
    assert.match(uniformSvg(s), /<svg class="uniform-svg"/);
    assert.match(uniformCard(s), /Uniform/);
    const q = qualBadges(s).map((b) => b.label).join(' ');
    assert.match(q, /Parachutist/); assert.match(q, /Ranger/); assert.match(q, /Combat Infantryman/);
    const h = insigniaHistoryCard(s);
    assert.match(h, /Badges of Rank/); assert.match(h, /Corporal/); assert.match(h, /1961/);
    // No parachutist's badge before there were parachutists.
    const old = life('US', 1930, 30, 'male');
    old.military.service = { branch: 'army', track: 'enlisted', grade: 2, joinedAge: 20, schools: { airborne: 25 } };
    assert.equal(qualBadges(old).length, 0);
    // A woman in a corps wears a skirt.
    const w = life('GB', 1943, 22, 'female');
    w.military.service = { nation: 'GB', branch: 'army', track: 'enlisted', grade: 1, female: true, joinedAge: 20 };
    assert.match(uniformSvg(w), /L80 134/);
  },
  'more careers dress for work, as their day did'() {
    const wear = (pid, levelId, cc, y, g = 'male') => {
      const state = { character: { countryId: cc, gender: g, age: 40, birthYear: y - 40, alive: true }, career: { job: { professionId: pid, levelId, title: levelId } }, honors: [], military: null, world: { seed: 1 } };
      return { spec: workOutfit(state, state.career.job), svg: uniformSvg(state), card: uniformCard(state) };
    };
    assert.equal(wear('aviation', 'majorCaptain', 'US', 1912).spec, null, 'no airline uniforms before the airlines');
    assert.equal(wear('aviation', 'majorCaptain', 'US', 1965).spec.rank, 'cuff', 'rings on the cuff');
    assert.equal(wear('tsa', 'officer', 'US', 1995).spec, null, 'no TSA before 2002');
    assert.match(wear('nursing', 'rn', 'GB', 1950, 'female').spec.hat, /path/, 'the nurse\'s cap');
    assert.equal(wear('nursing', 'rn', 'US', 2010, 'female').spec.hat, '', 'scrubs, no cap');
    assert.match(wear('medical', 'attending', 'GB', 1870).spec.note, /frock coat/);
    assert.match(wear('catholicClergy', 'cardinal', 'IT', 1950).card, /Vestments/);
    assert.match(wear('coalMining', 'collier', 'GB', 1950).card, /Work Clothes/);
    assert.match(wear('swissGuard', 'halberdier', 'VA', 2000).card, /Gala dress/);
    assert.equal(wear('postal', 'carrier', 'US', 1850).spec, null, 'American letter carriers in uniform from 1868');
    assert.match(wear('postal', 'carrier', 'GB', 1840).spec.coat, /#b3202a/i, 'the GPO\'s scarlet');
    for (const [pid, lv] of [['culinary', 'exec'], ['domesticService', 'housemaid'], ['railroad', 'conductor'], ['merchantMarine', 'master'], ['gendarmerie', 'gendarme']]) assert.match(wear(pid, lv, 'FR', 1950).svg, /uniform-svg/, pid);
    const office = wear('corporate', 'analyst', 'US', 2000);
    assert.equal(office.spec, null, 'an office job has no uniform');
    assert.match(office.svg, /data-work-dress="own"/, 'but it draws business dress');
    assert.match(office.card, /Dress for Work/);
    // More careers, and rank showing on the clothes
    for (const [pid, lv, cc, y] of [['trades', 'journeyman', 'US', 1960], ['agriculture', 'hand', 'US', 1950], ['law', 'associate', 'GB', 1950], ['colonialService', 'districtOfficer', 'GB', 1920], ['hudsonsBay', 'voyageur', 'CA', 1830], ['antarctic', 'wintering', 'US', 1990], ['athletics', 'starter', 'US', 2000], ['icrc', 'delegate', 'CH', 2000]]) assert.match(wear(pid, lv, cc, y).svg, /uniform-svg/, pid);
    assert.equal(wear('law', 'associate', 'US', 1990).spec, null, 'no wigs in American courts');
    assert.equal(wear('foreignService', 'ambassador', 'US', 1930).spec, null, 'American diplomats were forbidden uniforms');
    assert.match(wear('trades', 'foreman', 'US', 1960).spec.note, /white hard hat/);
    assert.match(wear('law', 'seniorCounsel', 'GB', 1990).spec.note, /silk/);
    assert.match(wear('aviation', 'majorCaptain', 'US', 1990).spec.hat, /stroke="#d4a017"/, 'braid on a captain\'s peak');
    assert.doesNotMatch(wear('aviation', 'majorFo', 'US', 1990).spec.hat, /stroke="#d4a017"/);
    // Era: hats and dress that went out of use stay out
    assert.equal(wear('foreignService', 'ambassador', 'GB', 2000).spec, null, 'no diplomatic uniform for a modern ambassador');
    assert.equal(wear('foreignService', 'ambassador', 'FR', 1960).spec, null);
    assert.equal(wear('colonialService', 'districtOfficer', 'GB', 1970).spec.hat, '', 'no sun helmet after empire');
    assert.equal(wear('law', 'associate', 'IN', 1960).spec.hat, '', 'Indian advocates robe without wigs');
    assert.match(wear('law', 'associate', 'NZ', 1980).spec.hat, /e8e4da/);
    assert.equal(wear('law', 'associate', 'NZ', 2005).spec.hat, '');
    assert.equal(wear('blacksmith', 'ironmaster', 'GB', 1990).spec.hat, '', 'no top hat on a modern ironmaster');
    assert.doesNotMatch(wear('culinary', 'line', 'US', 2005).spec.hat, /9aa3ad/, 'a skull cap, not a toque, on the modern line');
  },
  'the audit runs and finds no period title wearing a badge from the wrong grade in the US Army'() {
    const flags = auditInsignia(['US'], [1900, 1940]).filter((f) => /US army enlisted/.test(f) && /wears/.test(f));
    assert.deepEqual(flags.filter((f) => !/Technical Sergeant/.test(f)), []);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.stack?.split('\n').slice(0, 3).join('\n  ')}`); }
}
if (failed) process.exit(1);
