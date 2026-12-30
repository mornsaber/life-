/**
 * Honours drawn as they were: the VC's naval blue (to 1920), the OBE's purple ribbon (to 1937) and
 * its Britannia badge, the Military Cross's cypher by reign, the Medal of Honor's 1904 design, the
 * Légion d'honneur by regime, the Iron Cross of 1939 and its 1957 version, the Empire Gallantry
 * Medal exchanged for the George Cross, Soviet orders on the pentagon from 1943; and the Honours
 * tab's card with the full-dress group as worn today.
 *
 *   node tests/honourpatterns.js
 */
import assert from 'node:assert/strict';
import { patternAt, wornAt, regimeOf, cypherOf, medalSvg, familyOf } from '../src/ui/HonourPatterns.js';
import { honourPatternsCard, periodRibbons } from '../src/ui/views/HonourPatternsCard.js';

const VC = { source: 'military', name: 'Victoria Cross', country: 'GB' };
const colours = (p) => p.ribbon.map(([c]) => c);
const life = (year, honors, cc = 'GB') => ({ character: { birthYear: year - 60, age: 60, countryId: cc }, world: { year }, honors, military: { history: [] } });

const tests = {
  'Victoria Cross: dark blue for the Navy until 1918, crimson for all from 1920 (holders too)'() {
    const navy = { ...VC, year: 1900, branch: 'navy' };
    assert.deepEqual(colours(patternAt(navy, 1900, { branch: 'navy' })), ['#1d2f6f']);
    assert.deepEqual(colours(patternAt({ ...VC, year: 1900 }, 1900, { branch: 'army' })), ['#8b0a1d']);
    const w = wornAt(navy, 1930, { branch: 'navy' });
    assert.deepEqual(colours(w), ['#8b0a1d'], 'the naval holder wears crimson after 1920');
    assert.ok(w.changed);
    assert.ok(!wornAt(navy, 1915, { branch: 'navy' }).changed, 'still blue in 1915');
  },
  'OBE: purple to 1937 with Britannia; rose-pink and pearl grey after, a grey centre stripe for the military'() {
    const obe = { source: 'civil', name: 'Officer of the Order of the British Empire (OBE)', order: 'Order of the British Empire', country: 'GB', year: 1925 };
    assert.deepEqual(colours(patternAt(obe)), ['#5b2a86']);
    const mil = { ...obe, source: 'military', name: 'Officer of the Order of the British Empire (Military)' };
    assert.deepEqual(colours(patternAt(mil, 1925, { military: true })), ['#5b2a86', '#c8102e', '#5b2a86'], 'scarlet centre stripe 1918–36');
    const w = wornAt(obe, 1950, {});
    assert.deepEqual(colours(w), ['#a9adb3', '#e0559a', '#a9adb3']);
    assert.equal(w.badge.centre.glyph, 'Ψ', 'the badge stays as issued (Britannia)');
    assert.equal(w.issuedNow.badge.centre.glyph, '♔', 'new awards bear George V and Queen Mary');
    assert.deepEqual(colours(wornAt(mil, 1950, { military: true })), ['#a9adb3', '#e0559a', '#a9adb3', '#e0559a', '#a9adb3']);
  },
  'Military Cross: the cypher of the reign it was awarded in; a new pattern today'() {
    const mc = { source: 'military', name: 'Military Cross', country: 'GB', year: 1917 };
    assert.equal(patternAt(mc).badge.cypherText, 'GVR');
    assert.equal(cypherOf(1944), 'GVIR');
    assert.equal(cypherOf(1990), 'EIIR');
    assert.equal(cypherOf(2024), 'CIIIR');
    const w = wornAt(mc, 2026, {});
    assert.ok(!w.changed && w.newer, 'holders keep their cross; new ones carry the new cypher');
  },
  'Empire Gallantry Medal exchanged for the George Cross in 1940'() {
    const egm = { source: 'civil', name: 'Empire Gallantry Medal', country: 'GB', year: 1930 };
    const w = wornAt(egm, 1945, {});
    assert.deepEqual(colours(w), ['#1f3f8f']);
    assert.equal(w.badge.shape, 'plain');
    assert.equal(patternAt({ ...egm, year: 1930 }, 1950), null, 'no longer issued');
  },
  'Medal of Honor: flag ribbon, then the 1904 Army design on the neck ribbon'() {
    const moh = { source: 'military', name: 'Medal of Honor', country: 'US', year: 1864 };
    assert.equal(familyOf(moh, { branch: 'navy' }).id, 'mohNavy');
    assert.equal(familyOf(moh, { branch: 'army' }).id, 'mohArmy');
    const w = wornAt(moh, 1950, { branch: 'army' });
    assert.ok(w.badge.neck && w.badge.wreath && w.stars, '1904 design, neck ribbon with stars');
    assert.ok(!patternAt(moh, 1864, { branch: 'army' }).badge.neck);
  },
  'Purple Heart from 1932; the wound chevron exchanged'() {
    const ch = { source: 'military', name: 'Wound Chevron', country: 'US', year: 1918 };
    assert.equal(patternAt(ch).ribbon, null);
    assert.equal(wornAt(ch, 1940, {}).badge.shape, 'heart');
  },
  "Légion d'honneur by regime: Napoléon, Henri IV, Marianne"() {
    const lh = (y) => patternAt({ source: 'order', name: "Chevalier de la Légion d'honneur", country: 'FR', year: y });
    assert.equal(lh(1810).badge.centre.glyph, 'N');
    assert.equal(lh(1820).badge.centre.glyph, 'H');
    assert.equal(lh(1840).badge.top, 'royal');
    assert.equal(lh(1860).badge.top, 'imperial');
    assert.equal(lh(1900).badge.centre.glyph, 'M');
    const w = wornAt({ source: 'order', name: "Chevalier de la Légion d'honneur", country: 'FR', year: 1820 }, 1900, {});
    assert.ok(!w.changed && w.newer, 'kept as issued');
    assert.equal(regimeOf('FR', 1840), 'the July Monarchy (Louis-Philippe)');
    assert.equal(regimeOf('FR', 1920), 'the Third Republic');
  },
  'Iron Cross: the 1914 and 1939 crosses; not worn 1945–57; the 1957 version after'() {
    const ic = (y) => ({ source: 'military', name: 'Iron Cross, 2nd Class', country: 'DE', year: y });
    assert.equal(patternAt(ic(1916)).badge.mark, '1914');
    assert.equal(patternAt(ic(1871)).badge.mark, '1870');
    assert.ok(patternAt(ic(1940)).badge.centre.swastika);
    assert.ok(wornAt(ic(1940), 1950, {}).banned);
    const later = wornAt(ic(1940), 1970, {});
    assert.ok(!later.banned && later.badge.centre.oak && !later.badge.centre.swastika && later.changed);
    assert.ok(!wornAt(ic(1916), 1970, {}).changed, 'the 1914 cross is worn as it was');
    assert.equal(regimeOf('DE', 1916), 'the German Empire (Wilhelm II)');
  },
  'Order of Lenin: screw-back to 1943, then on the pentagon'() {
    const ol = { source: 'order', name: 'Order of Lenin', country: 'RU', year: 1938 };
    assert.equal(patternAt(ol).ribbon, null);
    assert.ok(wornAt(ol, 1950, {}).ribbon);
    assert.equal(regimeOf('RU', 1938), 'the Soviet Union');
  },
  'sovereigns: the reign the award was made in'() {
    assert.equal(regimeOf('GB', 1900), 'the reign of Victoria');
    assert.equal(regimeOf('GB', 1925), 'the reign of George V');
    assert.equal(regimeOf('GB', 1936), 'the reign of Edward VIII');
    assert.equal(regimeOf('CA', 1980), 'the reign of Elizabeth II');
    assert.equal(regimeOf('IN', 1930), 'George V, King-Emperor');
  },
  'the card: the strip, the notes for changed patterns, the full-dress group in order of wear'() {
    const honors = [
      { id: 'moh', source: 'military', name: 'Victoria Cross', post: 'VC', country: 'GB', year: 1917, age: 30, branch: 'navy', precedence: 1, ribbon: [['#8b0a1d', 1]] },
      { source: 'civil', name: 'Officer of the Order of the British Empire (OBE)', post: 'OBE', order: 'Order of the British Empire', grade: 1, country: 'GB', year: 1925, age: 38, ribbon: [['#e0559a', 1]] },
      { source: 'military', name: 'Military Cross', post: 'MC', country: 'GB', year: 1916, age: 29, precedence: 3, ribbon: [['#fff', 1]] },
    ];
    const st = life(1960, honors);
    const html = honourPatternsCard(st);
    assert.match(html, /As Awarded/);
    assert.match(html, /new pattern/);
    assert.equal((html.match(/data-worn="/g) ?? []).length, 3);
    assert.match(html, /George V/);
    assert.ok(html.indexOf('<title>Victoria Cross') < html.indexOf('<title>Officer of the Order'), 'the VC senior');
    const rack = periodRibbons(st, honors);
    assert.deepEqual(rack[0].ribbon, [['#8b0a1d', 1]], 'crimson by 1960');
    assert.deepEqual(periodRibbons(st, honors, 'awarded')[0].ribbon, [['#1d2f6f', 1]], 'blue as awarded');
    assert.equal(honourPatternsCard(life(1960, [])), '');
    assert.match(medalSvg(patternAt(honors[0], 1917, { branch: 'navy' })), /^<svg/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 8).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} honour-pattern test(s) failed`); process.exit(1); }
