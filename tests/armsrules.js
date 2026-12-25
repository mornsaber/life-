/**
 * Coats of arms, the rules: who is entitled to supporters, which orders put a circlet round the
 * shield, which insignia hang below it (never campaign medals), each badge drawn as its own order,
 * the rule of tincture, and no font glyphs or emoji in the drawing.
 *
 *   node tests/armsrules.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { armsOf, familyShield, tinctureOk, circletFor, badgeDesign, armsInsignia, supportersByHonour, supporterKind } from '../src/modules/world/Heraldry.js';
import { armsSvg } from '../src/ui/Arms.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc = 'GB', lastName = 'Ashdown') => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, lastName, gender: 'male' });
  setCurrentCountry('US');
  state.character.age = 55;
  state.prompts = [];
  state.arms = { granted: { age: 40, authority: 'x', how: 'grant' } };
  return state;
};
const R = (...c) => c.map((x) => [x, 1]);
const GCB = { id: 'gcb', source: 'order', country: 'GB', name: 'Knight Grand Cross of the Order of the Bath (GCB)', post: 'GCB', order: 'Order of the Bath', ribbon: R('#c8102e') };
const KCB = { id: 'kcb', source: 'order', country: 'GB', name: 'Knight Commander of the Order of the Bath (KCB)', post: 'KCB', order: 'Order of the Bath', ribbon: R('#c8102e') };
const MBE = { id: 'mbe', source: 'order', country: 'GB', name: 'Member of the Order of the British Empire (MBE)', post: 'MBE', order: 'Order of the British Empire', ribbon: R('#e0559a') };
const LH = { id: 'lh', source: 'order', country: 'FR', name: 'Grand-croix de la Légion d\'honneur', order: 'Légion d\'honneur', ribbon: R('#c8102e') };
// Text that a font would draw differently per phone: emoji and the old glyph charges.
const GLYPHS = /[\u2600-\u27BF\u2B00-\u2BFF\u{1F300}-\u{1FAFF}]/u;

const tests = {
  'supporters only by right: peers, royals, Garter and Grand Crosses, the Crown\'s representatives'() {
    const s = life();
    assert.equal(armsOf(s).supporters, null, 'a gentleman has none');
    s.character.style = { prefix: 'Sir' };
    s.honors.push(KCB);
    assert.equal(armsOf(s).supporters, null, 'a Knight Commander has none');
    s.politics.history.push({ officeId: 'gb_pm' });
    s.military.history.push({ branch: 'army', track: 'officer', grade: 9 });
    assert.equal(armsOf(s).supporters, null, 'leading a government or a field marshal\'s baton gives none by itself');
    s.honors.push(GCB);
    assert.equal(armsOf(s).supporters, 'lions', 'a Knight Grand Cross has them');
    assert.ok(!supportersByHonour({ ...GCB, source: 'foreign', name: 'Knight Grand Cross of the Order of the Bath (GCB) (honorary)' }), 'an honorary award gives none');
    const fr = life('FR');
    fr.honors.push(LH);
    assert.equal(armsOf(fr).supporters, null, 'a continental Grand Cross gives none by right');
    const us = life('US');
    us.politics.history.push({ officeId: 'jp_governor' });
    assert.equal(armsOf(us).supporters, null, 'a governor elsewhere is not vice-regal');
    assert.equal(supporterKind('anchor', 'GB'), 'sea-horses');
    assert.equal(supporterKind('mullet', 'DE'), 'eagles');
  },
  'the circlet: British-style orders and their entitled grades; the Légion d\'honneur hangs as a badge'() {
    assert.equal(circletFor(GCB).motto, 'TRIA JUNCTA IN UNO');
    assert.equal(circletFor(KCB).motto, 'TRIA JUNCTA IN UNO');
    assert.equal(circletFor(MBE), null, 'an MBE hangs the badge only');
    assert.equal(circletFor(LH), null, 'no circlet for the Légion d\'honneur');
    assert.match(circletFor({ name: 'Companion of the Order of Canada (CC)', order: 'Order of Canada', source: 'order' }).motto, /DESIDERANTES/);
    const fr = life('FR');
    fr.honors.push(LH);
    const a = armsOf(fr);
    assert.equal(a.circlet, null);
    assert.deepEqual(a.badges.map((b) => b.design), ['legion']);
    const gb = life();
    gb.honors.push(MBE, { ...GCB });
    const g = armsOf(gb);
    assert.equal(g.circlet.motto, 'TRIA JUNCTA IN UNO');
    assert.ok(g.badges.find((b) => b.pendant && /Bath/.test(b.name)), 'the circlet\'s badge hangs from it');
    const svg = armsSvg(g);
    assert.ok(svg.includes('TRIA JUNCTA IN UNO'), 'the motto is written in full');
  },
  'below the shield: orders and gallantry decorations, each its own design; no campaign or service medals'() {
    const list = [
      { name: 'Victoria Cross', source: 'military' }, { name: 'Military Cross', source: 'military' },
      { name: 'Operational Service Medal', source: 'military' }, { name: '1939–45 Star', source: 'military' },
      { name: 'Mention in Despatches', source: 'military' }, { name: 'Long Service and Good Conduct Medal', source: 'military' },
      { name: 'Life peer (Baron)', source: 'order', tier: 'peer' }, MBE,
    ];
    assert.deepEqual(armsInsignia(list).map((h) => h.name), ['Victoria Cross', 'Military Cross', MBE.name]);
    assert.equal(badgeDesign(LH), 'legion');
    assert.equal(badgeDesign(MBE), 'obe');
    assert.equal(badgeDesign({ name: 'Victoria Cross' }), 'vc');
    assert.equal(badgeDesign({ name: 'Knight Companion of the Order of the Garter (KG)', order: 'Order of the Garter' }), null, 'the Garter shows as its circlet');
    assert.equal(badgeDesign({ name: 'Croix de guerre' }), 'croixDeGuerre');
    const s = life();
    s.honors.push(...list);
    const svg = armsSvg(armsOf(s));
    assert.ok(svg.includes('data-badge="vc"') && svg.includes('data-badge="obe"'));
  },
  'the rule of tincture holds for every family; no chief on a divided field'() {
    const names = ['Smith', 'Patel', 'Okafor', 'García', 'Müller', 'Tanaka', 'Nguyen', 'Kowalski', 'Haddad', 'Silva', 'Ivanov', 'Kim', 'Rossi', 'Dubois', 'Jones', 'Brown', 'Wilson', 'Murphy', 'Cohen', 'Andersson'];
    for (let i = 0; i < 300; i++) names.push(`Name${i}`);
    for (const n of names) assert.ok(tinctureOk(familyShield(n)), `${n}: ${JSON.stringify(familyShield(n))}`);
  },
  'helm by rank, mantling in the livery, drawn behind; everything a shape, never a glyph'() {
    const s = life();
    let a = armsOf(s);
    assert.equal(a.helm, 'esquire');
    assert.ok(a.crest && a.mantling);
    assert.ok([a.field, a.second].includes(a.mantling.outside) && [a.field, a.second].includes(a.mantling.lining));
    let svg = armsSvg(a);
    assert.ok(svg.indexOf('data-part="mantling"') < svg.indexOf('data-part="shield"'), 'mantling is behind the shield');
    assert.ok(svg.indexOf('data-part="shield"') < svg.indexOf('data-part="helm"'), 'the helm sits on the shield');
    s.character.peerage = { rank: 'earl', place: 'Ashby', kind: 'hereditary' };
    s.military.history.push({ branch: 'navy', track: 'officer', grade: 8 });
    s.honors.push(GCB, { name: 'Victoria Cross', source: 'military' });
    a = armsOf(s);
    assert.equal(a.helm, 'peer');
    assert.deepEqual(a.mantling, { outside: 'gules', lining: 'ermine' });
    svg = armsSvg(a);
    assert.ok(svg.indexOf('data-part="supporters"') < svg.indexOf('data-part="shield"'));
    for (const n of ['Smith', 'Ashdown', 'Patel', 'Kowalski', 'Haddad', 'Tanaka']) {
      const t = life('GB', n);
      t.character.baronetcy = { number: 1 };
      t.royal = n === 'Tanaka' ? { reigning: true, line: 0 } : null;
      assert.doesNotMatch(armsSvg(armsOf(t)), GLYPHS, n);
    }
    assert.doesNotMatch(svg, GLYPHS);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n${failed} arms rule test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} arms rule tests passed`);
