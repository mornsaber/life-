/**
 * Title to insignia, for known pairs: each rank wears its own badge, not the next one up. Found by
 * title, so a ladder that gains or loses a rung (a midshipman, a senior aircraftman, a vice chief of
 * staff) cannot shift the badges along it unnoticed.
 *
 *   node tests/insigniaorder.js
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { MODULES } from '../src/modules/registry.js';
import { militaryInsignia, jobInsignia } from '../src/ui/Insignia.js';
import { branchOf, rankOf } from '../src/modules/military/MilitaryEngine.js';
import { setEraYear, PRESENT } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const SILVER = '#c9ced6';
const GOLD = '#d4a017';
/** The badge for a title on a ladder today. */
function badge(cc, branch, track, title) {
  setEraYear(PRESENT);
  try {
    const svc = { nation: cc === 'US' ? undefined : cc, branch, track, grade: 0 };
    const n = branchOf(svc)?.[track]?.length ?? 0;
    for (let g = 0; g < n; g++) {
      const r = rankOf({ ...svc, grade: g });
      if (r.title === title) return militaryInsignia(r.code, cc === 'US' ? null : cc, { branch, title: r.title });
    }
  } finally { setEraYear(null); }
  throw new Error(`${cc} ${branch} ${track}: no "${title}"`);
}
/** Sleeve lace, bottom up: .5 a thin stripe, 1 a stripe, 2 a broad one. */
const lace = (svg) => [...svg.matchAll(/<rect x="4" y="[\d.]+" width="30" height="([\d.]+)"/g)].map((m) => ({ 1.8: 0.5, 3.2: 1, 6: 2 })[m[1]]);
/** Drawn glyphs by kind: ✦ pips, ♛ crowns, ★ stars. */
const glyphs = (svg, g) => (svg.match(new RegExp(`data-glyph="${g}"`, 'g')) ?? []).length;
const bars = (svg) => [...svg.matchAll(/<rect x="[\d.]+" y="7.5" width="7" height="19" rx="1.1" fill="([^"]+)"/g)].map((m) => m[1]);
// (Each chevron's own stroke: not the edge beneath it or the shine along it, ui/MetalFinish.js.)
const chevrons = (svg) => (svg.match(/stroke-width="3" stroke-linejoin="round"/g) ?? []).length;
const pips = (svg) => ({ pips: glyphs(svg, '✦'), crown: glyphs(svg, '♛') });

const tests = {
  'US Army officers: gold bar, silver bar, two bars, gold leaf, silver leaf, eagle'() {
    assert.deepEqual(bars(badge('US', 'army', 'officer', 'Second Lieutenant')), [GOLD]);
    assert.deepEqual(bars(badge('US', 'army', 'officer', 'First Lieutenant')), [SILVER]);
    assert.deepEqual(bars(badge('US', 'army', 'officer', 'Captain')), [SILVER, SILVER]);
    assert.match(badge('US', 'army', 'officer', 'Major'), new RegExp(`<path d="M15 2.4 Q[^"]*" fill="${GOLD}"`));
    assert.match(badge('US', 'army', 'officer', 'Lieutenant Colonel'), new RegExp(`<path d="M15 2.4 Q[^"]*" fill="${SILVER}"`));
    assert.equal(glyphs(badge('US', 'army', 'officer', 'Colonel'), '🦅'), 1);
    assert.equal(glyphs(badge('US', 'army', 'officer', 'Brigadier General'), '★'), 1);
    assert.equal(glyphs(badge('US', 'army', 'officer', 'General'), '★'), 4);
  },
  'US Navy officers: ensign one stripe, lieutenant two, captain four'() {
    assert.deepEqual(lace(badge('US', 'navy', 'officer', 'Ensign')), [1]);
    assert.deepEqual(lace(badge('US', 'navy', 'officer', 'Lieutenant')), [1, 1]);
    assert.deepEqual(lace(badge('US', 'navy', 'officer', 'Captain')), [1, 1, 1, 1]);
  },
  'British Army officers: one, two, three pips; a crown; crown and pip; crown and two'() {
    const want = { 'Second Lieutenant': [1, 0], Lieutenant: [2, 0], Captain: [3, 0], Major: [0, 1], 'Lieutenant Colonel': [1, 1], Colonel: [2, 1], Brigadier: [3, 1] };
    for (const [t, [p, c]] of Object.entries(want)) assert.deepEqual(pips(badge('GB', 'army', 'officer', t)), { pips: p, crown: c }, t);
  },
  'British Army other ranks: lance corporal one chevron, corporal two, sergeant three'() {
    assert.equal(chevrons(badge('GB', 'army', 'enlisted', 'Lance Corporal')), 1);
    assert.equal(chevrons(badge('GB', 'army', 'enlisted', 'Corporal')), 2);
    assert.equal(chevrons(badge('GB', 'army', 'enlisted', 'Sergeant')), 3);
  },
  'Commonwealth navies: no lace for a midshipman, one stripe for a sub-lieutenant, two for a lieutenant'() {
    for (const cc of ['GB', 'AU', 'PK']) {
      assert.equal(badge(cc, 'navy', 'officer', 'Midshipman'), '', `${cc} midshipman`);
      assert.deepEqual(lace(badge(cc, 'navy', 'officer', 'Sub-Lieutenant')), [1], `${cc} sub-lieutenant`);
      assert.deepEqual(lace(badge(cc, 'navy', 'officer', 'Lieutenant')), [1, 1], `${cc} lieutenant`);
      assert.deepEqual(lace(badge(cc, 'navy', 'officer', 'Lieutenant Commander')), [1, 0.5, 1], `${cc} lieutenant commander`);
      assert.deepEqual(lace(badge(cc, 'navy', 'officer', 'Commodore')), [2], `${cc} commodore`);
    }
    assert.deepEqual(lace(badge('IN', 'navy', 'officer', 'Sub Lieutenant')), [1]);
    assert.deepEqual(lace(badge('CA', 'navy', 'officer', 'Acting Sub-Lieutenant')), [0.5]);
    assert.deepEqual(lace(badge('CA', 'navy', 'officer', 'Sub-Lieutenant')), [1]);
    assert.deepEqual(lace(badge('NZ', 'navy', 'officer', 'Ensign')), [0.5]);
  },
  'an appointment is not a grade: India\'s Vice Chief is a vice admiral, its Admiral four'() {
    assert.deepEqual(lace(badge('IN', 'navy', 'officer', 'Vice Chief of the Naval Staff')), lace(badge('IN', 'navy', 'officer', 'Vice Admiral')));
    assert.deepEqual(lace(badge('IN', 'navy', 'officer', 'Admiral')), [2, 1, 1, 1]);
    assert.deepEqual(lace(badge('IN', 'airforce', 'officer', 'Air Chief Marshal')), [2, 1, 1, 1]);
  },
  'Commonwealth air forces: pilot officer a thin stripe, flying officer one, flight lieutenant two'() {
    for (const cc of ['GB', 'AU', 'NZ']) {
      assert.deepEqual(lace(badge(cc, 'airforce', 'officer', 'Pilot Officer')), [0.5], `${cc} pilot officer`);
      assert.deepEqual(lace(badge(cc, 'airforce', 'officer', 'Flying Officer')), [1], `${cc} flying officer`);
      assert.deepEqual(lace(badge(cc, 'airforce', 'officer', 'Flight Lieutenant')), [1, 1], `${cc} flight lieutenant`);
      assert.deepEqual(lace(badge(cc, 'airforce', 'officer', 'Squadron Leader')), [1, 0.5, 1], `${cc} squadron leader`);
      assert.deepEqual(lace(badge(cc, 'airforce', 'officer', 'Air Commodore')), [2], `${cc} air commodore`);
      assert.deepEqual(lace(badge(cc, 'airforce', 'officer', 'Air Vice-Marshal')), [2, 1], `${cc} air vice-marshal`);
    }
    // India has no pilot officer: its flying officer still wears one stripe.
    assert.deepEqual(lace(badge('IN', 'airforce', 'officer', 'Flying Officer')), [1]);
    assert.deepEqual(lace(badge('IN', 'airforce', 'officer', 'Flight Lieutenant')), [1, 1]);
    assert.deepEqual(lace(badge('CA', 'airforce', 'officer', 'Captain')), [1, 1]);
    assert.deepEqual(lace(badge('CA', 'airforce', 'officer', 'Brigadier-General')), [2]);
  },
  'airmen without a senior aircraftman: the corporal wears two chevrons, the warrant officer the arms'() {
    for (const cc of ['AU', 'NZ']) {
      assert.equal(badge(cc, 'airforce', 'enlisted', 'Corporal'), badge('GB', 'airforce', 'enlisted', 'Corporal'), `${cc} corporal`);
      assert.equal(badge(cc, 'airforce', 'enlisted', 'Sergeant'), badge('GB', 'airforce', 'enlisted', 'Sergeant'), `${cc} sergeant`);
      assert.equal(badge(cc, 'airforce', 'enlisted', 'Warrant Officer'), badge('GB', 'airforce', 'enlisted', 'Warrant Officer'), `${cc} warrant officer`);
    }
    assert.equal(chevrons(badge('GB', 'airforce', 'enlisted', 'Corporal')), 2);
  },
  'Canada\'s sailors wear the Forces\' chevrons, rung for rung with the army'() {
    const army = ['Private (Basic)', 'Private (Trained)', 'Corporal', 'Master Corporal', 'Sergeant', 'Warrant Officer', 'Master Warrant Officer', 'Chief Warrant Officer'];
    const navy = ['Sailor Third Class', 'Sailor Second Class', 'Sailor First Class', 'Master Sailor', 'Petty Officer 2nd Class', 'Petty Officer 1st Class', 'Chief Petty Officer 2nd Class', 'Chief Petty Officer 1st Class'];
    navy.forEach((t, i) => assert.equal(badge('CA', 'navy', 'enlisted', t), badge('CA', 'army', 'enlisted', army[i]), t));
  },
  'Soviet-pattern boards: junior lieutenant one star, captain four, major one big star'() {
    assert.equal(glyphs(badge('RU', 'army', 'officer', 'Junior Lieutenant'), '★'), 1);
    assert.equal(glyphs(badge('RU', 'army', 'officer', 'Lieutenant'), '★'), 2);
    assert.equal(glyphs(badge('RU', 'army', 'officer', 'Senior Lieutenant'), '★'), 3);
    assert.equal(glyphs(badge('RU', 'army', 'officer', 'Captain'), '★'), 4);
    assert.equal(glyphs(badge('RU', 'army', 'officer', 'Major'), '★'), 1);
    assert.equal(glyphs(badge('RU', 'army', 'officer', 'Colonel'), '★'), 3);
  },
  'police: a US sergeant three chevrons, lieutenant one bar, captain two; a British inspector two pips'() {
    const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
    const at = (cc, levelId) => {
      setCurrentCountry(cc);
      try {
        const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
        const state = engine.newLife({ countryId: cc, startYear: PRESENT - 30 });
        state.character.age = 30;
        const p = getProfession('police');
        hire(engine.context(), { professionId: 'police', levelId, employer: createEmployer(new Random(7), state, p, state.character.regionId) });
        return { badge: jobInsignia(state.career.job, p, cc) ?? '', title: state.career.job.title };
      } finally { setCurrentCountry('US'); setEraYear(null); }
    };
    assert.equal(chevrons(at('US', 'sergeant').badge), 3);
    assert.deepEqual(bars(at('US', 'lieutenant').badge), [GOLD]);
    assert.deepEqual(bars(at('US', 'captain').badge), [GOLD, GOLD]);
    const gb = (id, want) => { const r = at('GB', id); assert.deepEqual(pips(r.badge), want, `${r.title}`); };
    assert.equal(chevrons(at('GB', 'sergeant').badge), 3);
    gb('lieutenant', { pips: 2, crown: 0 }); // Inspector
    gb('captain', { pips: 3, crown: 0 }); // Chief Inspector
    gb('deputyChief', { pips: 0, crown: 1 }); // Superintendent
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} insignia-order test(s) failed`); process.exit(1); }
