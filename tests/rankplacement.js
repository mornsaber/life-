/**
 * Where rank is worn (ui/RankPlacement.js) and how its metal is drawn (ui/MetalFinish.js): the chest
 * tab of combat dress, collar brass on police shirts, epaulettes for British police, cuff lace for air
 * force officers, the fire helmet's front piece, the Imperial Japanese Army's collar patches, and the
 * collar badges that are not rank (American brass, Italian stars, German and Soviet patches).
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setEraYear } from '../src/modules/world/Eras.js';
import { rankPlacement, PLACEMENT_RULES } from '../src/ui/RankPlacement.js';
import { metalize, unshine } from '../src/ui/MetalFinish.js';
import { militaryInsignia } from '../src/ui/Insignia.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { checkSvg } from '../tools/svg-check.mjs';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const at = (k) => rankPlacement({ y: 2000, officer: false, field: false, dress: false, worn: null, chevron: false, collar: 'open', ...k });
function soldier(cc, y, branch, track, grade) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(y), modules: MODULES });
  const s = engine.newLife({ countryId: cc, startYear: y, gender: 'male' });
  s.character.birthYear = y - 30; s.character.age = 30; s.prompts = []; s.honors = [];
  setEraYear(y);
  s.military.service = { nation: cc === 'US' ? undefined : cc, branch, track, grade, component: 'active', joinedAge: 20, yearsOfService: grade + 1, ranks: [] };
  try { return uniformSvg(s); } finally { setEraYear(null); }
}

const tests = {
  'every placement rule is named and returns places or collar badges'() {
    for (const [name, when, set] of PLACEMENT_RULES) { assert.equal(typeof name, 'string'); assert.equal(typeof when, 'function'); assert.equal(typeof set({ cc: 'US', y: 2000 }), 'object', name); }
  },
  'officers on the shoulders, the ranks on the sleeves'() {
    assert.deepEqual(at({ cc: 'US', service: 'army', officer: true }).at, ['shoulder']);
    assert.deepEqual(at({ cc: 'US', service: 'army', chevron: true }).at, ['sleeve']);
    assert.deepEqual(at({ cc: 'RU', service: 'army', worn: 'shoulder' }).at, ['shoulder'], 'a Soviet private\'s boards are on his shoulders');
  },
  'combat dress: the collar (1968), the ACU chest tab (2005), the MTP chest slide (2010)'() {
    assert.deepEqual(at({ cc: 'US', service: 'army', officer: true, field: true, y: 1975 }).at, ['collar']);
    assert.deepEqual(at({ cc: 'US', service: 'army', officer: true, field: true, y: 2010 }).at, ['chest']);
    assert.deepEqual(at({ cc: 'US', service: 'marines', officer: true, field: true, y: 2010 }).at, ['collar'], 'Marines keep the collar');
    assert.deepEqual(at({ cc: 'US', service: 'airforce', officer: true, field: true, y: 2010 }).at, ['shoulder'], 'the Air Force before the OCP');
    assert.deepEqual(at({ cc: 'GB', service: 'army', chevron: true, field: true, y: 2015 }).at, ['chest']);
  },
  'police and fire: collar brass on American shirts, epaulettes in Britain, the helmet on turnout gear'() {
    const lt = at({ cc: 'US', service: 'police', officer: true, y: 2020, collar: 'shirt' });
    assert.deepEqual(lt.at, ['collar']); assert.equal(lt.collar, 'shirt');
    assert.deepEqual(at({ cc: 'US', service: 'police', chevron: true, y: 2020 }).at, ['sleeve'], 'a sergeant\'s stripes stay on the sleeves');
    assert.deepEqual(at({ cc: 'US', service: 'police', officer: true, y: 1920 }).at, ['shoulder'], 'the tunic before the shirt');
    assert.deepEqual(at({ cc: 'GB', service: 'police', chevron: true, y: 2020 }).at, ['shoulder']);
    assert.deepEqual(at({ cc: 'GB', service: 'police', chevron: true, y: 1960 }).at, ['sleeve']);
    const ff = at({ cc: 'US', service: 'fire', officer: true, y: 2020, turnout: true });
    assert.deepEqual(ff.at, []); assert.equal(ff.helmet, true);
  },
  'cuffs: Commonwealth air force officers, French officers to 1945'() {
    assert.deepEqual(at({ cc: 'GB', service: 'airforce', officer: true, y: 2020 }).at, ['cuff']);
    assert.deepEqual(at({ cc: 'GB', service: 'airforce', officer: true, y: 2020, field: true }).at, ['chest']);
    assert.deepEqual(at({ cc: 'FR', service: 'army', officer: true, y: 1916 }).at, ['cuff']);
    assert.deepEqual(at({ cc: 'FR', service: 'army', officer: true, y: 1960 }).at, ['shoulder']);
  },
  'collar badges: American brass, Italian stars, Kragenspiegel, Soviet tabs'() {
    assert.equal(at({ cc: 'US', service: 'army', officer: true, y: 1944 }).brass, 'US');
    assert.equal(at({ cc: 'US', service: 'army', y: 1944, chevron: true }).brass, 'disc');
    assert.equal(at({ cc: 'US', service: 'army', officer: true, y: 1890 }).brass, null);
    assert.equal(at({ cc: 'IT', service: 'army', y: 2020, field: true }).stellette, true);
    assert.equal(at({ cc: 'DE', service: 'army', officer: true, y: 2020 }).spiegel, 'line');
    assert.equal(at({ cc: 'DE', service: 'army', officer: true, flag: true, y: 2020 }).spiegel, 'general');
    assert.equal(at({ cc: 'RU', service: 'army', officer: true, y: 1980, collar: 'open' }).petlitsy, true);
  },
  'the figure: the IJA captain\'s collar patches, the ACU chest tab, the British colonel\'s gorget'() {
    const jp = soldier('JP', 1940, 'army', 'officer', 2);
    assert.match(jp, /data-rank-at="collar"/);
    assert.doesNotMatch(jp, /data-rank-at="shoulder"/);
    const jp30 = soldier('JP', 1930, 'army', 'officer', 2);
    assert.match(jp30, /data-rank-at="shoulder"/, 'shoulder boards before 1938');
    const acu = soldier('US', 2022, 'army', 'officer', 2);
    assert.match(acu, /data-rank-at="chest"/);
    assert.doesNotMatch(acu.slice(acu.indexOf('data-rank-at="chest"')), /class="sh"/, 'subdued rank has no shine');
    assert.match(soldier('US', 1944, 'army', 'officer', 2), /data-collar-brass="US"/);
    assert.match(soldier('IT', 2022, 'army', 'officer', 2), /data-stellette/);
  },
  'metal: bevelled bars, faceted stars, the shine can be taken off'() {
    const capt = militaryInsignia('O-3', null, { branch: 'army' });
    assert.match(capt, /class="sh"/);
    assert.match(capt, /<path d="M[\d.]+ 8.4 H/, 'a captain\'s bars joined at the ends');
    assert.doesNotMatch(militaryInsignia('OF-2', 'IL', { branch: 'army' }), /<path d="M[\d.]+ 8.4 H/, 'an Israeli seren\'s bars stand apart');
    assert.match(militaryInsignia('O-7', null, { branch: 'army' }), /<polygon[^>]*stroke="#6f7783"/, 'a silver star with its edge');
    assert.doesNotMatch(unshine(capt), /class="sh"/);
    assert.equal(metalize(metalize('<rect x="1" y="1" width="8" height="3" fill="#d4a017"/>')).match(/class="sh"/g).length, 2, 'shaded once');
    for (const code of ['O-1', 'O-4', 'O-6', 'E-5', 'E-9']) assert.deepEqual(checkSvg(militaryInsignia(code, null, { branch: 'army' })), [], code);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 12).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} rank-placement test(s) failed`); process.exit(1); }
