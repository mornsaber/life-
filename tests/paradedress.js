/**
 * Parade dress: the belt and sword each service wears, and medals in their order of wear on military
 * and civil (police, fire, ambulance, prison) dress uniforms.
 *
 *   node tests/paradedress.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { paradeBelt, paradeSword, wearOrder, ribbonsOnDuty, stripesOf } from '../src/ui/DressRules.js';
import { ServiceMedalsModule } from '../src/modules/publicsafety/ServiceMedals.js';
import { sync } from '../src/modules/world/History.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age, gender = 'male') => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age; state.prompts = []; sync(state);
  return state;
};
const BROWN_STRAP = /M46 46\.5 L79 95" stroke="#6b3e1e"/;
const ctxOf = (state) => ({ state, log() {}, emit() {} });

const tests = {
  'belts: naval and post-war air force officers wear a sword belt, never a brown cross-strap'() {
    for (const cc of ['AU', 'GB', 'CA', 'NZ', 'US', 'FR', 'IN']) {
      assert.equal(paradeBelt(cc, 'navy', 2000, { officer: true }), 'sword', `${cc} navy`);
      assert.equal(paradeBelt(cc, 'airforce', 2000, { officer: true }), 'sword', `${cc} air force`);
    }
    assert.equal(paradeBelt('GB', 'airforce', 1930, { officer: true }), 'samBrowne', 'the RAF\'s Sam Browne between the wars');
    assert.equal(paradeBelt('AU', 'army', 1990, { officer: true }), 'samBrowne', 'Commonwealth army officers');
    assert.equal(paradeBelt('GB', 'marines', 1990, { officer: true }), 'samBrowne');
    assert.equal(paradeBelt('US', 'army', 1930, { officer: true }), 'samBrowne');
    assert.equal(paradeBelt('US', 'army', 1990, { officer: true }), 'none', 'the US Army gave it up in the war');
    assert.equal(paradeBelt('DE', 'army', 1990, { officer: true }), 'none');
    assert.equal(paradeBelt('AU', 'navy', 1990, { officer: false }), 'white', 'ratings on parade');
  },
  'belts and swords in civil services: South Asian police officers\' cross-strap; no swords, no straps for fire and ambulance'() {
    assert.equal(paradeBelt('IN', null, 2000, { officer: true, civil: 'police' }), 'policeSam');
    assert.equal(paradeBelt('AU', null, 2000, { officer: true, civil: 'police' }), 'none');
    assert.equal(paradeBelt('GB', null, 2000, { officer: true, civil: 'fire' }), 'none');
    assert.equal(paradeBelt('CA', null, 2000, { officer: true, civil: 'ems' }), 'none');
    assert.equal(paradeSword('GB', null, 2000, { officer: true, civil: 'police' }), false);
    assert.equal(paradeSword('AU', 'navy', 2000, { officer: true }), true);
    assert.equal(paradeSword('US', 'army', 2000, { officer: true }), false);
  },
  'a former RAN commander in parade dress: no Sam Browne, the sword at the left hip (the viewer\'s right)'() {
    const s = life('AU', 2010, 50);
    s.military.service = null;
    s.military.history = [{ nation: 'AU', branch: 'navy', track: 'officer', grade: 4, rankCode: 'O-5', rankTitle: 'Commander', specialty: 'infantry', discharge: 'retired', yearsOfService: 25 }];
    const svg = uniformSvg(s, { dress: true, mode: 'military' });
    assert.ok(svg, 'drawn');
    assert.doesNotMatch(svg, BROWN_STRAP, 'no brown cross-strap on a naval officer');
    const scabbard = /<path d="M83 95\.6 L89\.4 142" stroke="(#[0-9a-f]+)"/.exec(svg);
    assert.ok(scabbard, 'the sword hangs from the left hip');
    assert.equal(scabbard[1], '#141414', 'a black scabbard in the navy');
    // A British Army officer still wears the Sam Browne.
    const a = life('GB', 1990, 40);
    a.military.service = null;
    a.military.history = [{ nation: 'GB', branch: 'army', track: 'officer', grade: 3, rankCode: 'O-4', rankTitle: 'Major', specialty: 'infantry', discharge: 'retired', yearsOfService: 16 }];
    assert.match(uniformSvg(a, { dress: true, mode: 'military' }), BROWN_STRAP);
  },
  'order of wear: orders, gallantry, distinguished service, commemorative, then long service; no unofficial ribbons'() {
    const R = [['#123456', 1]];
    const honors = [
      { id: 'nm', name: 'National Medal', source: 'civil', precedence: 70, ribbon: R },
      { id: 'jub', name: 'Queen Elizabeth II Golden Jubilee Medal', source: 'civil', precedence: 40, ribbon: R },
      { id: 'mentor', name: 'Mentor of the Year', source: 'community', precedence: 40, ribbon: R },
      { id: 'apm', name: 'Australian Police Medal', source: 'civil', precedence: 14, ribbon: R },
      { id: 'bm', name: 'Bravery Medal', source: 'civil', precedence: 16, ribbon: R },
      { id: 'oam', name: 'Medal of the Order of Australia (OAM)', source: 'order', order: 'oa', precedence: 20, ribbon: R },
      { id: 'oty', name: 'Officer of the Year', source: 'civil', precedence: 40 },
      { id: 'npsm', name: 'National Police Service Medal', source: 'civil', precedence: 70, ribbon: R },
    ];
    assert.deepEqual(wearOrder(honors, 'AU').map((h) => h.id), ['oam', 'bm', 'apm', 'jub', 'nm', 'npsm']);
    assert.deepEqual(stripesOf({ ribbon: [['#111111', 2], ['#222222', 1]] }), [['#111111', 2], ['#222222', 1]]);
    assert.deepEqual(stripesOf({ ribbon: ['#111111', '#222222'] }), [['#111111', 1], ['#222222', 1]]);
  },
  'civil dress uniforms carry their medals; the working dress only where the service wears ribbons on duty'() {
    assert.equal(ribbonsOnDuty('police', 'US'), true, 'American commendation bars on the duty shirt');
    assert.equal(ribbonsOnDuty('police', 'GB'), false);
    assert.equal(ribbonsOnDuty('fire', 'AU'), false);
    assert.equal(ribbonsOnDuty(null, 'AU'), true, 'the forces wear ribbons on service dress');
    const s = life('AU', 2015, 45);
    s.career.job = { professionId: 'police', levelId: 'constable', title: 'Senior Constable', yearsAtEmployer: 20, performance: 70, employer: { name: 'Victoria Police' }, grade: 2, track: 'ic' };
    s.honors = [{ id: 'svc.long.National Medal', name: 'National Medal', source: 'civil', precedence: 70, ribbon: [['#d4a017', 1], ['#1d2a5a', 1], ['#d4a017', 1], ['#1d2a5a', 1], ['#d4a017', 1]] }];
    const parade = uniformSvg(s, { dress: true });
    const day = uniformSvg(s);
    assert.ok(parade && day, 'both drawn');
    assert.match(parade, /fill="#1d2a5a"/, 'the National Medal on the dress tunic');
    assert.doesNotMatch(day, /fill="#1d2a5a"\/>/, 'not on the working shirt');
  },
  'service medals: prison, ambulance and corrections medals in their countries and years'() {
    const run = (cc, year, professionId, years) => {
      const s = life(cc, year, 45);
      s.career.job = { professionId, levelId: 'x', title: 'Officer', yearsAtEmployer: years, performance: 70, grade: 2, track: 'ic' };
      s.legal = { record: [] };
      ServiceMedalsModule.onAgeUp(ctxOf(s));
      return s.honors.map((h) => h.name);
    };
    assert.ok(run('AU', 2000, 'corrections', 16).includes('National Medal'), 'corrective services earn the National Medal');
    assert.ok(run('CA', 1990, 'corrections', 21).includes('Corrections Exemplary Service Medal'));
    assert.ok(!run('CA', 1980, 'corrections', 21).includes('Corrections Exemplary Service Medal'), 'not before 1984');
    assert.ok(run('GB', 2000, 'ems', 21).some((n) => /Ambulance Service \(Emergency Duties\) Long Service/.test(n)));
    assert.ok(!run('GB', 1990, 'ems', 21).some((n) => /Ambulance Service \(Emergency Duties\)/.test(n)), 'not before 1996');
    const s = life('GB', 2000, 45);
    s.career.job = { professionId: 'police', levelId: 'x', title: 'Constable', yearsAtEmployer: 23, performance: 70, grade: 2, track: 'ic' };
    s.legal = { record: [] };
    ServiceMedalsModule.onAgeUp(ctxOf(s));
    const lsgc = s.honors.find((h) => /Police Long Service/.test(h.name));
    assert.ok(lsgc, 'the Police LS&GC after 22 years');
    assert.equal(lsgc.precedence, 70, 'long service worn after the decorations');
  },
  'an American officer\'s department commendations become a ribbon, one award each'() {
    const s = life('US', 2005, 40);
    s.career.job = { professionId: 'police', levelId: 'x', title: 'Officer', yearsAtEmployer: 8, performance: 60, grade: 2, track: 'ic' };
    s.police = { ...(s.police ?? {}), commendations: 2 };
    s.legal = { record: [] };
    ServiceMedalsModule.onAgeUp(ctxOf(s));
    s.police.commendations = 3;
    ServiceMedalsModule.onAgeUp(ctxOf(s));
    const bars = s.honors.filter((h) => h.id === 'svc.commendation');
    assert.equal(bars.length, 1);
    assert.equal(bars[0].awards, 3);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.stack?.split('\n').slice(0, 3).join('\n  ')}`); }
}
if (failed) process.exit(1);
