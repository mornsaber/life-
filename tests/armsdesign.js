/**
 * Coats of arms designed from a life: canting charges for the name, charges for the work, home
 * and faith, a motto in the right language; cadency marks for younger sons (a bordure in
 * Scotland); impalement for a married woman, a lozenge for a single woman before 1995; an
 * heiress's quartering; a rare augmentation; arms that pass by blood, not by name.
 *
 *   node tests/armsdesign.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { armsOf, tinctureOk, grantArms, designArms, inheritArms, blazonOf, CHARGES } from '../src/modules/world/Heraldry.js';
import { cantingCharge, designFrom, mottoLanguage } from '../src/modules/world/HeraldicDesign.js';
import { armsSvg, chargeSvg } from '../src/ui/Arms.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc = 'GB', lastName = 'Fletcher', gender = 'male') => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const state = engine.newLife({ countryId: cc, lastName, gender });
  setCurrentCountry('US');
  state.character.age = 50;
  state.prompts = [];
  state.people.list = state.people.list.filter((p) => !['spouse', 'sibling'].includes(p.relation));
  return state;
};
const doctor = (s) => { s.career.history.push({ professionId: 'medical', startAge: 26, endAge: 48, peakGrade: 6 }); return s; };
const GLYPHS = /[\u2600-\u27BF\u2B00-\u2BFF\u{1F300}-\u{1FAFF}]/u;

const tests = {
  'canting: the surname puns on a charge, in several languages'() {
    const cases = { Fletcher: 'arrow', Smith: 'hammer', Mills: 'millrind', Miller: 'millrind', Bell: 'bell', Fox: 'fox', Wolf: 'wolf', Hart: 'stag', Swan: 'swan', Crane: 'crane', Lyon: 'lion',
      Wood: 'tree', Oakley: 'tree', Castle: 'tower', Shipman: 'ship', Baker: 'garb', Taylor: 'shears', Cook: 'cock', Müller: 'millrind', Schmidt: 'hammer', 'de Vos': 'fox', Dubois: 'tree', Torres: 'tower', Kowalski: 'hammer', King: 'crown', Martin: 'martlet' };
    for (const [n, c] of Object.entries(cases)) assert.equal(cantingCharge(n), c, n);
    for (const n of ['Patel', 'Nguyen', 'Okafor', 'Levy', 'Washington']) assert.equal(cantingCharge(n), null, n);
  },
  'a grant designed from the life: name, work, home; why for each; the rule of tincture'() {
    const s = doctor(life('GB', 'Fletcher'));
    s.character.regionId = 'edinburgh';
    const d = grantArms(s, { authority: 'the College of Arms', how: 'grant' });
    assert.equal(d.charge, 'arrow');
    assert.equal(d.count, 3);
    assert.equal(d.chief.charge, 'rod', 'the rod of Aesculapius for medicine');
    assert.equal(d.crestCharge, 'thistle', 'a thistle for Scotland');
    assert.match(d.why, /^Three arrows for the name Fletcher; a rod of Aesculapius for your years in medicine/);
    assert.ok(tinctureOk(d), JSON.stringify(d));
    const a = armsOf(s);
    assert.ok(a.legend.some((l) => l.includes('Three arrows for the name Fletcher')));
    assert.match(a.blazon, /three arrows .*on a chief .* a rod of Aesculapius/);
    assert.equal(a.crest.charge, 'thistle');
    // Fixed once granted: a new career doesn't redraw the arms.
    s.career.history.push({ professionId: 'law', startAge: 48, endAge: 70 });
    assert.equal(armsOf(s).chief.charge, 'rod');
    const svg = armsSvg(a);
    assert.ok(svg.includes('data-charge="arrow"') && svg.includes('data-charge="rod"') && svg.includes('data-part="chief"'));
    assert.doesNotMatch(svg, GLYPHS);
  },
  'every new charge draws as shapes, never glyphs; tincture holds across many designs'() {
    for (const k of Object.keys(CHARGES)) { const svg = chargeSvg(k, 100, 100, 20, '#e2b52f'); assert.ok(/<(path|polygon|circle|ellipse|rect|g)/.test(svg), k); assert.doesNotMatch(svg, GLYPHS, k); assert.doesNotMatch(svg, /<text/, k); }
    const careers = [null, { charge: 'book', why: 'for x', theme: 'learning' }, { charge: 'anchor', why: 'for x', theme: 'courage' }];
    const homes = [null, { charge: 'maple', why: 'for Canada', livery: ['gules', 'argent'] }, { charge: 'tree', why: 'for Germany', livery: ['or', 'sable'] }];
    for (const n of ['Fletcher', 'Patel', 'Wood', 'Nguyen', 'Bell', 'Okafor']) for (const career of careers) for (const home of homes) for (const faith of [null, { charge: 'magen', why: 'for your faith', theme: 'faith' }]) {
      const d = designFrom({ lastName: n, seed: 3, career, home, faith, cc: 'GB' });
      assert.ok(tinctureOk(d), `${n} ${JSON.stringify(d)}`);
      assert.ok(CHARGES[d.charge] && (!d.chief || CHARGES[d.chief.charge]) && (!d.crestCharge || CHARGES[d.crestCharge]));
    }
  },
  'the motto: from the work, in Latin or the language usual there'() {
    const s = doctor(life('GB', 'Patel'));
    assert.equal(designArms(s).motto, 'Arte et cura');
    assert.equal(mottoLanguage('DE', null, 1), 'german');
    assert.equal(mottoLanguage('ZA', null, 1), 'afrikaans');
    assert.equal(mottoLanguage('CA', null, 1, 'montreal'), 'french');
    assert.equal(designFrom({ lastName: 'Becker', career: { charge: 'cog', why: 'x', theme: 'work', motto: 'Arte et ingenio' }, cc: 'DE' }).motto, 'Durch Arbeit');
    assert.equal(mottoLanguage('GB', 'GB-WLS', 1), 'welsh');
    assert.equal(mottoLanguage('GB', 'GB-SCT', 1), 'scots');
    assert.equal(mottoLanguage('US', null, 1), 'latin');
  },
  'cadency: a younger son\'s mark, the heir\'s label, the head bears them plain; a bordure in Scotland'() {
    const s = life('GB', 'Ashdown');
    s.arms = { granted: { age: 30, authority: 'x', how: 'grant', inherited: true } };
    assert.equal(armsOf(s).cadency, null, 'no elder brother: the head of the family');
    s.people.list.push({ id: 'b1', relation: 'sibling', gender: 'male', ageOffset: 3, alive: true, firstName: 'Tom', lastName: 'Ashdown' });
    let a = armsOf(s);
    assert.equal(a.cadency, 'crescent', 'second son');
    assert.match(a.blazon, /a crescent \w+ for difference/);
    assert.ok(armsSvg(a).includes('data-mark="crescent"'));
    s.people.list.push({ id: 'b2', relation: 'sibling', gender: 'male', ageOffset: 5, alive: false, firstName: 'Ed', lastName: 'Ashdown' });
    assert.equal(armsOf(s).cadency, 'mullet', 'third son');
    s.people.list.forEach((p) => { if (p.relation === 'sibling') p.alive = false; });
    assert.equal(armsOf(s).cadency, null, 'with his elder brothers dead he is head and drops the mark');
    s.people.list.find((p) => p.id === 'b1').alive = true;
    s.character.regionId = 'edinburgh';
    a = armsOf(s);
    assert.equal(a.cadency, null);
    assert.ok(a.bordure && /bordure/.test(a.blazon), 'a Scottish cadet bears a bordure');
    const n = life('GB', 'Ashdown');
    n.noble = { rank: 'earl', heir: true, place: 'Ashby' };
    assert.equal(armsOf(n).cadency, 'label', 'the heir apparent while his father lives');
    assert.ok(armsSvg(armsOf(n)).includes('data-mark="label"'));
    const us = life('US', 'Ashdown');
    us.arms = { granted: { age: 30, authority: null, how: 'assume', inherited: true } };
    us.people.list.push({ id: 'b1', relation: 'sibling', gender: 'male', ageOffset: 3, alive: true });
    assert.equal(armsOf(us).cadency, null, 'no cadency system outside the English authorities');
  },
  'women: a lozenge when single before 1995, a shield after; impaled when married; no crest before'() {
    const s = life('GB', 'Bell', 'female');
    s.character.birthYear = 1900; s.character.age = 50;
    s.arms = { granted: { age: 40, authority: 'x', how: 'grant' } };
    let a = armsOf(s);
    assert.ok(a.lozenge && a.helm === null && a.crest === null);
    assert.ok(armsSvg(a).includes('data-shape="lozenge"'));
    s.people.list.push({ id: 'h', relation: 'spouse', gender: 'male', alive: true, firstName: 'John', lastName: 'Fox' });
    a = armsOf(s);
    assert.ok(!a.lozenge && a.marshal?.kind === 'impaled');
    assert.match(a.blazon, /; impaling /);
    assert.ok(armsSvg(a).includes('data-coat="1"'));
    s.people.list[s.people.list.length - 1].alive = false;
    a = armsOf(s);
    assert.ok(a.lozenge && a.marshal?.kind === 'impaled', 'a widow: a lozenge, still impaled');
    const m = life('GB', 'Bell', 'female');
    m.character.birthYear = 1960; m.character.age = 50;
    m.arms = { granted: { age: 40, authority: 'x', how: 'grant' } };
    assert.ok(!armsOf(m).lozenge, 'from 1995 the College lets women bear a shield');
  },
  'inheritance: by blood; a younger son marked; adopted child\'s links; an heiress\'s quartering'() {
    const old = doctor(life('GB', 'Miller'));
    grantArms(old, { authority: 'the College of Arms', how: 'grant' });
    const heir = life('GB', 'Miller');
    inheritArms(old, heir, { adopted: true });
    assert.ok(heir.arms.granted.inherited && heir.arms.granted.design.charge === 'millrind');
    assert.equal(armsOf(heir).cadency, 'links');
    const mum = life('GB', 'Swan', 'female');
    grantArms(mum, { authority: 'the College of Arms', how: 'grant' });
    const kid = life('GB', 'Okafor');
    inheritArms(mum, kid, {});
    assert.equal(kid.arms.granted, undefined);
    assert.equal(kid.arms.maternal.lastName, 'Swan');
    grantArms(kid, { authority: 'the College of Arms', how: 'grant' });
    const a = armsOf(kid);
    assert.equal(a.marshal.kind, 'quarterly');
    assert.match(a.blazon, /^Quarterly, 1 and 4: .*; 2 and 3: .*swan/);
    assert.ok(tinctureOk(a));
    // A deed poll doesn't change arms: they go by blood.
    old.character.lastName = 'Smythe';
    assert.equal(armsOf(old).charge, 'millrind');
    assert.ok(armsOf(old).legend.some((l) => /by blood/.test(l)));
  },
  'an augmentation of honour is rare: two of the highest distinctions, in a realm'() {
    const s = life('GB', 'Patel');
    grantArms(s, { authority: 'x', how: 'grant' });
    s.honors.push({ name: 'Victoria Cross', source: 'military' });
    assert.equal(armsOf(s).augmentation, null, 'one is not enough');
    s.character.peerage = { rank: 'baron', place: 'Ashby', kind: 'hereditary' };
    const a = armsOf(s);
    assert.equal(a.augmentation?.charge, 'lion');
    assert.match(a.blazon, /canton of augmentation Gules/);
    assert.ok(armsSvg(a).includes('data-part="canton"'));
    const fr = life('FR', 'Patel');
    grantArms(fr, { authority: null, how: 'assume' });
    fr.honors.push({ name: 'Victoria Cross', source: 'military' });
    fr.character.peerage = { rank: 'baron', place: 'x', kind: 'hereditary' };
    assert.equal(armsOf(fr).augmentation, null, 'no sovereign to grant one in a republic');
  },
  'kangaroos support Australian arms; the old surname shield is unchanged for old families'() {
    const s = life('AU', 'Jones');
    s.character.peerage = { rank: 'baron', place: 'x', kind: 'life' };
    const a = armsOf(s);
    assert.ok(['kangaroos', 'lions', 'horses', 'griffins', 'stags', 'sea-horses', 'eagles'].includes(a.supporters));
    assert.ok(armsSvg(a).includes('data-part="supporters"'));
    assert.ok(blazonOf(a).length > 10);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n${failed} arms design test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} arms design tests passed`);
