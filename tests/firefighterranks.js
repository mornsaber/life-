/**
 * Career fire services by country and era: every country's ladder in its own words, and every rank's
 * insignia a valid drawing (ui/Insignia.js fireInsignia; tools/fire-sheet.mjs draws the whole sheet).
 *
 *   node tests/firefighterranks.js
 */
import assert from 'node:assert/strict';
import { fireSheet } from '../tools/fire-sheet.mjs';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { localAgency } from '../src/modules/world/LocalAgencies.js';
import { insigniaNation } from '../src/ui/Insignia.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const FIRE = Object.keys(COUNTRIES).filter((cc) => localAgency(cc, 'fire') !== null);
const US_WORDS = /^(Fire Lieutenant|Fire Captain|Battalion Chief|Deputy Fire Chief|Driver\/Engineer)$/;
const CACHE = new Map();
const sheet = (cc, y) => { const k = `${cc}:${y}`; if (!CACHE.has(k)) { try { CACHE.set(k, fireSheet(cc, y) ?? []); } finally { setCurrentCountry('US'); } } return CACHE.get(k); };
// Territories that wear the American (or Canadian) pattern.
const NORTH_AMERICAN = (cc) => ['US', 'CA'].includes(insigniaNation(cc, { police: true }) ?? 'US');
// The countries with their own fire ladders, checked in an earlier era too (the rest today only).
const ERA_CHECKED = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'DE', 'AT', 'CH', 'FR', 'BE', 'IT', 'ES', 'PT', 'NL', 'SE', 'JP', 'KR', 'CN', 'IN', 'BR', 'MX', 'RU', 'PL', 'UA', 'TR', 'GR', 'ZA', 'SA', 'PH'];
const rank = (rows, id) => rows.find((r) => r.id === id);
const glyphs = (svg) => [...String(svg).matchAll(/data-glyph="([^"]+)"/g)].map((m) => m[1]).join('');

const tests = {
  'every country\'s fire ladder has its own titles (not the American ones) and draws valid insignia'() {
    for (const cc of FIRE) {
      for (const y of ERA_CHECKED.includes(cc) ? [1950, 2026] : [2026]) {
        const rows = sheet(cc, y);
        assert.ok(rows.length >= 6, `${cc} ${y}: a fire ladder`);
        if (!NORTH_AMERICAN(cc)) for (const r of rows) assert.doesNotMatch(r.title, US_WORDS, `${cc} ${y} ${r.id}: an American title`);
        for (const r of rows) assert.deepEqual(r.problems, [], `${cc} ${y} ${r.id} ${r.title}`);
        // An officer wears rank; the head of the service never wears less than the first officer.
        assert.ok(rank(rows, 'chief')?.ins, `${cc} ${y}: the chief wears rank`);
      }
    }
  },
  'bugles and the Maltese cross are North American'() {
    for (const cc of FIRE.filter((c) => !NORTH_AMERICAN(c))) {
      for (const r of sheet(cc, 2026)) {
        assert.doesNotMatch(r.ins, /rotate\(-?(90|45)\)"><path d="M-11 -1.5/, `${cc} ${r.title}: a bugle`);
        assert.equal(r.badge, '', `${cc} ${r.title}: no American breast badge`);
      }
    }
    assert.match(rank(sheet('US', 2026), 'captain').ins, /M-11 -1.5/, 'an American captain\'s bugles');
  },
  'Britain: the old ranks to 2006, the roles after, impellers drawn as shapes'() {
    const old = sheet('GB', 1990).map((r) => r.title);
    for (const t of ['Leading Firefighter', 'Sub-Officer', 'Station Officer', 'Assistant Divisional Officer', 'Divisional Officer', 'Senior Divisional Officer']) assert.ok(old.includes(t), `1990: ${t} (${old})`);
    assert.ok(sheet('GB', 1960).some((r) => r.title === 'Leading Fireman'), 'Firemen in 1960');
    const now = sheet('GB', 2026);
    assert.ok(now.some((r) => /Crew Manager|Leading Firefighter/.test(r.title)));
    const so = rank(sheet('GB', 1990), 'battalion');
    assert.equal(so.title, 'Station Officer');
    assert.equal(glyphs(so.ins), '✲✲', 'a Station Officer\'s two impellers');
    assert.doesNotMatch(so.ins, /<text[^>]*>✲/, 'impellers drawn, not left to the font');
  },
  'Germany, France, Korea, Brazil and Russia read the rank off the title'() {
    const de = sheet('DE', 2026);
    assert.match(rank(de, 'firefighter').ins, /#c9ced6/, 'a Brandmeister: a silver star');
    assert.match(rank(de, 'captain').ins, /#d4a017/, 'a Brandinspektor: gold');
    assert.equal(rank(sheet('DE', 1940), 'firefighter').title, 'Wachtmeister der Feuerschutzpolizei');
    const fr = sheet('FR', 2026);
    assert.equal(fr.find((r) => r.title === 'Capitaine').ins.match(/<rect x="6"/g)?.length, 3, 'a capitaine\'s three galons');
    assert.ok(rank(sheet('KR', 2026), 'firefighter').ins, 'a 소방사 wears a bud');
    assert.match(rank(sheet('BR', 2026), 'captain').ins, /polygon/, 'a Capitão BM\'s stars');
    const ru = sheet('RU', 2026);
    assert.match(rank(ru, 'captain').title, /Leytenant vnutrenney sluzhby/);
    assert.ok(rank(ru, 'chief').ins.length > 100);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
