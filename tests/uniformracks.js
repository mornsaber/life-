/**
 * The ribbon rack and the parade medals on a drawn uniform: every honour that is worn appears, in
 * its order of wear, however many there are (up to a full rack, the rest counted), including
 * official medals recorded without ribbon colours of their own (a POW Medal, a UN or NATO medal,
 * a fire brigade's Crown medal, the Order of St John's service medal).
 *
 *   node tests/uniformracks.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, addHonor } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { wearOrder, wearable, ribbonLayout, medalLayout } from '../src/ui/DressRules.js';
import { awardMedal } from '../src/modules/military/MedalEngine.js';
import { sync } from '../src/modules/world/History.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { esc } from '../src/ui/Components.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age) => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male' });
  state.character.age = age; state.prompts = []; sync(state);
  return state;
};
const drawn = (svg, kind) => (svg.match(new RegExp(`data-${kind}="`, 'g')) ?? []).length;
const titles = (svg, kind) => [...svg.matchAll(new RegExp(`data-${kind}="\\d+"><title>([^<]*)</title>`, 'g'))].map((m) => m[1]);
const more = (svg) => Number(/data-more="(\d+)"/.exec(svg)?.[1] ?? 0);

/** A retired sailor (service dress blues, not camouflage) with the medals of a long career. */
function veteran(cc) {
  const s = life(cc, 2012, 50);
  s.military.service = { nation: cc === 'US' ? null : cc, branch: 'navy', component: 'active', track: 'enlisted', grade: 6, eval: 70, yearsOfService: 22 };
  const ctx = { state: s, rng: new Random(1), log() {}, emit() {}, toast() {}, prompt() {} };
  for (const id of ['bronzeStar', 'purpleHeart', 'commendation', 'achievement', 'goodConduct', 'expeditionary', 'ndsm', 'humanitarian']) awardMedal(ctx, id, { branch: 'navy', citation: 'x' });
  addHonor(s, { id: 'mil.pow.30', source: 'military', name: 'Prisoner of War Medal', icon: '⛓️', prestige: 6, precedence: 30 });
  addHonor(s, { id: 'un.UNIFIL', source: 'international', name: 'UN Medal (UNIFIL)', icon: '🇺🇳', precedence: 7, prestige: 5 });
  addHonor(s, { id: 'nato.40', source: 'international', name: 'NATO Medal', icon: '🎗️', precedence: 7, prestige: 5 });
  s.military.history = [{ ...s.military.service, discharge: 'retired' }];
  s.military.service = null;
  return s;
}

const tests = {
  'a veteran\'s whole rack is worn, in five countries: every ribbon on service dress, every medal on parade'() {
    try {
      for (const cc of ['US', 'GB', 'CA', 'AU', 'FR']) {
        const s = veteran(cc);
        const worn = wearOrder(s.honors, cc);
        assert.ok(worn.length >= 9, `${cc}: ${worn.length} worn`);
        assert.equal(worn.length, s.honors.length, `${cc}: every one of these honours is worn`);
        const duty = uniformSvg(s, { mode: 'military' });
        const dress = uniformSvg(s, { dress: true, mode: 'military' });
        assert.equal(drawn(duty, 'ribbon'), worn.length, `${cc}: ribbons drawn`);
        assert.equal(drawn(dress, 'medal'), worn.length, `${cc}: medals drawn`);
        assert.deepEqual(titles(duty, 'ribbon'), worn.map((h) => esc(h.name)), `${cc}: in order of wear`);
        // UN and NATO medals after the national ones.
        const names = worn.map((h) => h.name);
        assert.ok(names.indexOf('NATO Medal') > names.indexOf('Prisoner of War Medal'), `${cc}: NATO after the POW Medal`);
      }
    } finally { setCurrentCountry('US'); }
  },
  'a British watch manager\'s parade tunic: the QFSM, St John and a unit citation join the two with ribbons'() {
    try {
      const s = life('GB', 2015, 55);
      s.career.job = { professionId: 'fire', levelId: 'x', title: 'Watch Manager', yearsAtEmployer: 25, performance: 70, employer: { name: 'London Fire Brigade' }, grade: 3, track: 'ic' };
      addHonor(s, { id: 'svc.long', source: 'civil', name: 'Fire Brigade Long Service and Good Conduct Medal', precedence: 70, ribbon: [['#c8102e', 1], ['#ffd100', 1], ['#c8102e', 1]] });
      addHonor(s, { id: 'crown.jubilee.2012', source: 'civil', name: 'Queen Elizabeth II Diamond Jubilee Medal', precedence: 40, ribbon: [['#002868', 1], ['#c8102e', 1], ['#ffffff', 1]] });
      addHonor(s, { id: 'fire.qfsm', source: 'civil', name: "Queen's Fire Service Medal", precedence: 20 });
      addHonor(s, { id: 'stJohn.sm', source: 'foreign', from: 'the Order of St John', name: 'Service Medal of the Order of St John', precedence: 21 });
      addHonor(s, { id: 'mi.3', source: 'civil', name: 'Unit Citation — the Grenfell Tower fire', precedence: 52 });
      addHonor(s, { id: 'fire.fty', source: 'civil', name: 'Firefighter of the Year', precedence: 40 });
      const dress = uniformSvg(s, { dress: true });
      assert.equal(drawn(dress, 'medal'), 5, 'five medals, not two; Firefighter of the Year is not worn');
      assert.match(titles(dress, 'medal')[0], /Fire Service Medal/, 'the QFSM senior');
    } finally { setCurrentCountry('US'); }
  },
  'an American sergeant\'s duty shirt carries every commendation bar, unit citations included'() {
    const s = life('US', 2010, 48);
    s.career.job = { professionId: 'police', levelId: 'x', title: 'Sergeant', yearsAtEmployer: 22, performance: 70, employer: { name: 'Springfield Police Department' }, grade: 3, track: 'ic' };
    addHonor(s, { id: 'police.valor', source: 'civil', name: 'Police Medal of Valor', precedence: 15, ribbon: [['#1a2e5a', 2], ['#c9a227', 2], ['#1a2e5a', 2]] });
    addHonor(s, { id: 'police.lifesaving', source: 'civil', name: 'Police Lifesaving Medal', precedence: 45, ribbon: [['#c62828', 2], ['#ffffff', 1], ['#c62828', 2]] });
    addHonor(s, { id: 'svc.commendation', source: 'civil', name: 'Department Commendation', precedence: 50, awards: 4, ribbon: [['#2e6b3a', 2], ['#ffffff', 1], ['#2e6b3a', 2]] });
    addHonor(s, { id: 'mi.1', source: 'civil', name: 'Unit Citation — the Riverside floods', precedence: 52 });
    addHonor(s, { id: 'mi.2', source: 'civil', name: 'Unit Citation — the Union Station siege', precedence: 52 });
    const duty = uniformSvg(s);
    assert.equal(drawn(duty, 'ribbon'), 5);
  },
  'prizes, titles and mentions are not worn; official medals without colours are'() {
    for (const [source, name] of [['civil', 'Lasker Award'], ['international', 'Nobel Peace Prize'], ['military', 'Promoted General of the Army'], ['military', 'Dag Hammarskjöld Medal'], ['civil', 'Top Doctors list'], ['civil', 'Named on the National Law Enforcement Officers Memorial'], ['honoraryRank', 'Honorary Colonel'], ['community', 'Mentor of the Year Medal']]) {
      assert.equal(wearable({ source, name }), false, name);
    }
    for (const [source, name] of [['military', 'Prisoner of War Medal'], ['international', 'NATO Medal'], ['military', 'the Atlantic Star'], ['civil', 'Kenya Independence Medal'], ['foreign', 'Service Medal of the Order of St John']]) {
      assert.equal(wearable({ source, name }), true, name);
    }
  },
  'a long rack: four to a row beyond nine, sixteen at most on the chest and the rest counted; medals likewise'() {
    assert.equal(ribbonLayout(9).at.length, 9);
    assert.equal(new Set(ribbonLayout(9).at.map((r) => r.y)).size, 3, 'nine in three rows');
    assert.equal(new Set(ribbonLayout(12).at.map((r) => r.y)).size, 3, 'twelve in three rows of four');
    const r = ribbonLayout(20);
    assert.equal(r.at.length, 16); assert.equal(r.more, 4);
    for (const { x, w, y } of r.at) { assert.ok(x >= 62 && x + w <= 79.2, `on the chest: ${x}`); assert.ok(y > 52, 'below the shoulder strap'); }
    // No two ribbons overlap.
    for (const a of r.at) for (const b of r.at) if (a !== b) assert.ok(a.y !== b.y || Math.abs(a.x - b.x) >= a.w, 'no overlap');
    const m = medalLayout(20);
    assert.equal(m.at.length, 15); assert.equal(m.more, 5);
    for (const { x, y } of m.at) assert.ok(x >= 62 && x + 3.6 <= 79.4 && y + 7 < 88, 'medals on the chest, above the belt');
    try {
      const s = veteran('US');
      for (let i = 0; i < 9; i++) addHonor(s, { id: `x${i}`, source: 'military', name: `Campaign Medal ${i}`, precedence: 36 + i, ribbon: [['#123456', 1]] });
      const duty = uniformSvg(s, { mode: 'military' });
      assert.equal(drawn(duty, 'ribbon'), 16);
      assert.equal(more(duty), wearOrder(s.honors, 'US').length - 16);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.stack?.split('\n').slice(0, 3).join('\n  ')}`); }
}
if (failed) process.exit(1);
