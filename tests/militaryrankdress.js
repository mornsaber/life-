/**
 * Uniforms that change with rank, by country, service and era (ui/MilitaryRankDress.js): the
 * British staff's red tabs, oak leaves on the peak, an officer's pinks and greens against the
 * enlisted man's olive drab, square rig and fore-and-aft rig, the French navy's rings.
 *
 *   node tests/militaryrankdress.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { rankBand, militaryDress } from '../src/ui/MilitaryRankDress.js';
import { militaryInsignia } from '../src/ui/Insignia.js';
import { rankOf } from '../src/modules/military/MilitaryEngine.js';
import { setEraYear } from '../src/modules/world/Eras.js';
import { sync } from '../src/modules/world/History.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A serving member of `cc`'s `branch` in `year`, at a grade. */
const serving = (cc, year, branch, track, grade, opts = {}) => {
  setCurrentCountry(cc);
  try {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
    const s = engine.newLife({ countryId: cc, startYear: year - 45, gender: 'male' });
    s.character.age = 45; s.prompts = []; sync(s); s.honors = [];
    s.military.service = { branch, track, grade, component: 'active', specialty: 'infantry', yearsOfService: 15, joinedAge: 22, ranks: [], ...(cc === 'US' ? {} : { nation: cc }) };
    return { s, svg: uniformSvg(s, { mode: 'military', ...opts }) };
  } finally { setCurrentCountry('US'); }
};
const spec = (cc, year, branch, track, grade, dress = false) => {
  const rec = { branch, track, grade, ...(cc === 'US' ? {} : { nation: cc }) };
  setEraYear(year);
  try { return militaryDress({ rec, current: true, cc, y: year, dress, coat: '#000', legs: '#000' }).spec; } finally { setEraYear(null); }
};
const at = (y, fn) => { setEraYear(y); try { return fn(); } finally { setEraYear(null); } };

const tests = {
  'rank bands read off the title where ladders differ (the French navy\'s capitaine de vaisseau is a colonel\'s equal)'() {
    assert.equal(rankBand({ track: 'officer', grade: 6, title: 'Capitaine de vaisseau', branch: 'navy' }), 'colonel');
    assert.equal(rankBand({ track: 'officer', grade: 3, title: 'Lieutenant de vaisseau', branch: 'navy' }), 'company');
    assert.equal(rankBand({ track: 'officer', grade: 4, title: 'Lieutenant Colonel' }), 'field');
    assert.equal(rankBand({ track: 'officer', grade: 5, title: 'Captain', branch: 'navy' }), 'colonel');
    assert.equal(rankBand({ track: 'officer', grade: 7, title: 'Air Vice-Marshal', branch: 'airforce' }), 'general');
    assert.equal(rankBand({ track: 'officer', grade: 9, title: 'Marshal of the Soviet Union' }), 'marshal');
    assert.equal(rankBand({ track: 'enlisted', grade: 6, title: 'Chief Petty Officer', branch: 'navy' }), 'chief');
    assert.equal(rankBand({ track: 'enlisted', grade: 4, title: 'Chief Petty Officer', branch: 'navy' }), 'chief', 'the Royal Navy\'s CPO sits lower on its ladder');
    assert.equal(rankBand({ track: 'enlisted', grade: 3, title: 'Specialist' }), 'junior');
  },
  'a British colonel wears the red gorget patches and cap band; a captain neither'() {
    const col = serving('GB', 1943, 'army', 'officer', 5).svg;
    const capt = serving('GB', 1943, 'army', 'officer', 2).svg;
    assert.match(col, /data-gorget="#b3202a"/);
    assert.match(col, /<rect x="48" y="31" width="24" height="5" fill="#b3202a"/, 'the red band');
    assert.doesNotMatch(capt, /data-gorget/);
    assert.doesNotMatch(capt, /<rect x="48" y="31" width="24" height="5" fill="#b3202a"/);
    // A general's tabs carry gold oak leaves, a colonel's the crimson line; neither before khaki (1902).
    assert.equal(spec('GB', 1943, 'army', 'officer', 7).gorget.line, '#d4a017');
    assert.equal(spec('GB', 1943, 'army', 'officer', 5).gorget.line, '#6e0f1a');
    assert.equal(spec('GB', 1890, 'army', 'officer', 7).gorget, undefined);
  },
  'peaks: a US general two rows of oak leaves, a colonel one, a captain none; Army caps plain before 1954 (approximation)'() {
    assert.match(serving('US', 1985, 'army', 'officer', 7, { dress: true }).svg, /data-peak-rows="2"/);
    assert.match(serving('US', 1985, 'army', 'officer', 5, { dress: true }).svg, /data-peak-rows="1"/);
    assert.doesNotMatch(serving('US', 1985, 'army', 'officer', 2, { dress: true }).svg, /data-peak-rows/);
    assert.equal(spec('US', 1943, 'army', 'officer', 7).peak.rows, 0);
    // The Navy: commanders and captains one row, flag officers two, a lieutenant commander none.
    assert.equal(spec('US', 1990, 'navy', 'officer', 4).peak.rows, 1);
    assert.equal(spec('US', 1990, 'navy', 'officer', 3).peak.rows, 0);
    assert.equal(spec('US', 1990, 'navy', 'officer', 6).peak.rows, 2);
    // The Air Force's are silver.
    assert.equal(spec('US', 1990, 'airforce', 'officer', 7).peak.colour, '#c9ced6');
  },
  '1943: an enlisted soldier in olive drab, an officer in greens and pinks with cuff braid and the cloth belt'() {
    const pvt = spec('US', 1943, 'army', 'enlisted', 0);
    const capt = spec('US', 1943, 'army', 'officer', 2);
    assert.equal(pvt.cloth.coat, pvt.cloth.legs, 'one shade top and bottom');
    assert.notEqual(capt.cloth.coat, capt.cloth.legs, 'the officer\'s pinks');
    assert.equal(capt.belt, 'cloth');
    assert.equal(spec('US', 1940, 'army', 'officer', 2).belt, 'samBrowne', 'the Sam Browne to 1942');
    assert.ok(capt.cuff && !pvt.cuff);
    const svgP = serving('US', 1943, 'army', 'enlisted', 0).svg;
    const svgO = serving('US', 1943, 'army', 'officer', 2).svg;
    assert.match(svgO, /data-cuff=/); assert.doesNotMatch(svgP, /data-cuff=/);
    assert.match(svgO, /fill="#a89a80"/, 'pinks');
  },
  'British ranks in battledress (1938–60) while officers keep service dress and the Sam Browne'() {
    const pte = spec('GB', 1943, 'army', 'enlisted', 0);
    assert.equal(pte.battledress, true); assert.equal(pte.collar, 'closed');
    assert.equal(spec('GB', 1952, 'army', 'enlisted', 0).collar, 'open', 'the 1949 pattern with collar and tie');
    const capt = spec('GB', 1943, 'army', 'officer', 2);
    assert.ok(!capt.battledress); assert.equal(capt.collar, 'open'); assert.equal(capt.belt, 'samBrowne');
    assert.equal(spec('GB', 1916, 'army', 'officer', 2).cuffRank, true, 'cuff rank 1902–20');
    assert.ok(!spec('GB', 1925, 'army', 'officer', 2).cuffRank);
  },
  'navies: ratings in square rig, chiefs and officers in the reefer; the US Navy\'s 1973–80 experiment'() {
    assert.match(serving('US', 1943, 'navy', 'enlisted', 1).svg, /data-rig="square"/);
    const cpo = serving('US', 1943, 'navy', 'enlisted', 6).svg;
    assert.doesNotMatch(cpo, /data-rig="square"/);
    assert.match(cpo, /M48 36 Q60 42 72 36 Z/, 'the peaked cap');
    assert.equal(spec('US', 1976, 'navy', 'enlisted', 1).peakedCap, true);
    assert.equal(spec('US', 1985, 'navy', 'enlisted', 1).collar, 'square');
    assert.equal(spec('GB', 1960, 'navy', 'officer', 2).cuffRank, true, 'lace on the cuff');
  },
  'generals\' trousers: Wehrmacht and Soviet generals in Lampassen, US Marine generals without the blood stripe'() {
    assert.equal(spec('DE', 1940, 'army', 'officer', 7).trousers.double, true);
    assert.equal(spec('DE', 1975, 'army', 'officer', 7).trousers, 'none', 'not the Bundeswehr');
    assert.match(serving('RU', 1975, 'army', 'officer', 7).svg, /data-trouser-stripe="double"/);
    assert.equal(spec('US', 1990, 'marines', 'officer', 7, true).trousers, 'none');
    assert.equal(spec('US', 1990, 'marines', 'enlisted', 4, true).trousers.colour, '#b3202a');
    assert.equal(spec('US', 1990, 'marines', 'enlisted', 1, true).trousers, 'none');
    assert.equal(spec('US', 2012, 'army', 'officer', 2, true).trousers.wide, true, 'ASU gold stripe');
  },
  'field dress stays rank-neutral'() {
    const a = serving('US', 2012, 'army', 'officer', 7).svg;
    assert.doesNotMatch(a, /data-rank-dress|data-peak-rows|data-gorget/);
  },
  'the French navy: one ring for an enseigne up to five for a capitaine de vaisseau; stars for admirals'() {
    const rings = (g) => at(1990, () => { const r = rankOf({ nation: 'FR', branch: 'navy', track: 'officer', grade: g }); const s = militaryInsignia(r.code, 'FR', { branch: 'navy', title: r.title }); return [(s.match(/<rect x="5"/g) ?? []).length, (s.match(/★/g) ?? []).length]; });
    assert.deepEqual([1, 2, 3, 4, 5, 6].map((g) => rings(g)[0]), [1, 2, 3, 4, 5, 5]);
    assert.equal(rings(7)[1], 2, 'contre-amiral two stars');
  },
  'colonial troops in the tropics: khaki drill, the fez for askaris and the sun helmet for officers'() {
    const askari = serving('KE', 1930, 'army', 'enlisted', 0).svg;
    const capt = serving('KE', 1930, 'army', 'officer', 2).svg;
    assert.match(askari, /fill="#c2a66e"/);
    assert.match(askari, /L51 17 Q60 15 69 17/, 'the fez');
    assert.match(capt, /M37 33 Q60 27 83 33/, 'the sun helmet');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.stack?.split('\n').slice(0, 3).join('\n  ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
