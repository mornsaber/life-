/**
 * Wings: every pilot's, aircrew's, parachutist's and airline's badge draws as a clean SVG inside its
 * box, in its country's and year's pattern, and a flyer's uniform wears exactly one pair, on the
 * left breast above the ribbons (a Fleet Air Arm flyer's on the cuff); mechanics wear none.
 *
 *   node tests/wings.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store, addHonor } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { uniformSvg, qualBadges, flyingRole } from '../src/ui/Uniform.js';
import { militaryWings, wingCatalogue, jumpBadge } from '../src/ui/Wings.js';
import { sync } from '../src/modules/world/History.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age = 30) => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male' });
  state.character.age = age; state.prompts = [];
  if (state.industry) state.industry.mode = 'history';
  sync(state);
  return { engine, state };
};
const flyer = (cc, year, branch, mos, { track = 'officer', yos = 5 } = {}) => {
  const { state } = life(cc, year);
  state.military.service = { ...(cc === 'US' ? {} : { nation: cc }), branch, track, grade: track === 'enlisted' ? 4 : 2, component: 'active', joinedAge: 30 - yos, yearsOfService: yos, specialty: 'aviation', mos, schools: {} };
  return state;
};
const wingsOn = (svg) => [...svg.matchAll(/data-wings="([^"]*)"/g)].map((m) => m[1]);

/** Strip transformed groups (innermost first), leaving what is drawn in the badge's own coordinates. */
function untransformed(svg) {
  let s = svg; let prev;
  do { prev = s; s = s.replace(/<g transform="[^"]*">(?:(?!<g[\s>])[\s\S])*?<\/g>/, ''); } while (s !== prev);
  return s;
}
/** Every point an untransformed path visits (absolute M L C Q H V and relative h v). */
function pathPoints(d) {
  const out = []; let x = 0; let y = 0;
  for (const [, cmd, args] of d.matchAll(/([MLCQHVZhv])([^MLCQHVZhv]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if ('MLCQ'.includes(cmd)) for (let i = 0; i + 1 < n.length; i += 2) { x = n[i]; y = n[i + 1]; out.push([x, y]); }
    else if (cmd === 'H') for (const v of n) { x = v; out.push([x, y]); }
    else if (cmd === 'V') for (const v of n) { y = v; out.push([x, y]); }
    else if (cmd === 'h') for (const v of n) { x += v; out.push([x, y]); }
    else if (cmd === 'v') for (const v of n) { y += v; out.push([x, y]); }
  }
  return out;
}
function assertClean(key, svg) {
  assert.doesNotMatch(svg, /NaN|undefined|null|Infinity/, `${key}: no broken numbers`);
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(svg);
  assert.ok(vb, `${key}: has a viewBox and size`);
  const [w, h] = [Number(vb[1]), Number(vb[2])];
  assert.equal(Number(vb[3]), w, `${key}: width matches viewBox`);
  assert.equal(Number(vb[4]), h, `${key}: height matches viewBox`);
  assert.equal((svg.match(/<g[\s>]/g) ?? []).length, (svg.match(/<\/g>/g) ?? []).length, `${key}: balanced groups`);
  const flat = untransformed(svg);
  const inside = (px, py, what) => assert.ok(px >= -0.01 && px <= w + 0.01 && py >= -0.01 && py <= h + 0.01, `${key}: ${what} (${px.toFixed(2)},${py.toFixed(2)}) inside 0 0 ${w} ${h}`);
  for (const [, d] of flat.matchAll(/<path d="([^"]*)"/g)) for (const [px, py] of pathPoints(d)) inside(px, py, 'path point');
  for (const [, cx, cy, r] of flat.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"/g)) { inside(Number(cx) - Number(r), Number(cy) - Number(r), 'circle'); inside(Number(cx) + Number(r), Number(cy) + Number(r), 'circle'); }
  for (const [, x, y, rw, rh] of flat.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) { inside(Number(x), Number(y), 'rect'); inside(Number(x) + Number(rw), Number(y) + Number(rh), 'rect'); }
  for (const [, pts] of flat.matchAll(/<polygon points="([^"]*)"/g)) for (const p of pts.split(' ')) { const [px, py] = p.split(',').map(Number); inside(px, py, 'star point'); }
}

const tests = {
  'every wing variant draws as a valid SVG inside its box'() {
    const all = wingCatalogue();
    assert.ok(all.length > 300, `${all.length} variants`);
    const designs = new Set();
    for (const v of all) { assertClean(v.key, v.svg); designs.add(v.svg); }
    assert.ok(designs.size >= 40, `${designs.size} distinct designs`);
  },
  'wings of their country and their year'() {
    const kind = (spec, y) => /data-wing-kind="([^"]*)"/.exec(militaryWings(spec, y)?.svg ?? '')?.[1] ?? null;
    // No wings before there were any: the Army's badge 1913, its shield wings 1917, the Navy's 1917, the RFC's 1913.
    assert.equal(kind({ cc: 'US', branch: 'army' }, 1912), null);
    assert.equal(kind({ cc: 'US', branch: 'army' }, 1914), 'us-1913');
    assert.equal(kind({ cc: 'US', branch: 'army' }, 1918), 'us');
    assert.equal(kind({ cc: 'US', branch: 'navy' }, 1916), null);
    assert.equal(kind({ cc: 'US', branch: 'marines' }, 1944), 'naval');
    assert.equal(kind({ cc: 'US', branch: 'airforce', yos: 16 }, 1960), 'us-command');
    assert.equal(kind({ cc: 'US', branch: 'airforce', yos: 8 }, 1960), 'us-senior');
    assert.equal(kind({ cc: 'US', branch: 'airforce', role: 'aircrew' }, 1941), null, 'no American aircrew wings before 1942');
    assert.match(militaryWings({ cc: 'GB', branch: 'army' }, 1915).label, /Royal Flying Corps/);
    assert.match(militaryWings({ cc: 'GB', branch: 'airforce' }, 1918).label, /^RAF/);
    assert.match(militaryWings({ cc: 'AU', branch: 'airforce' }, 1943).label, /^RAAF/);
    assert.match(militaryWings({ cc: 'CA', branch: 'airforce' }, 1922).label, /^RAF/, 'Canadians wore the RAF\'s wings before the RCAF (1924)');
    assert.match(militaryWings({ cc: 'GB', branch: 'airforce', role: 'aircrew', trade: 'engineer' }, 1944).label, /Flight engineer/);
    assert.match(militaryWings({ cc: 'GB', branch: 'airforce', role: 'aircrew' }, 1940).label, /Air gunner/);
    assert.equal(militaryWings({ cc: 'GB', branch: 'navy' }, 1985).at, 'cuff');
    // The King's crown to 1953, St Edward's after; none on the Indian Air Force's after the Republic.
    assert.notEqual(militaryWings({ cc: 'GB', branch: 'airforce' }, 1950).svg, militaryWings({ cc: 'GB', branch: 'airforce' }, 1960).svg);
    assert.doesNotMatch(militaryWings({ cc: 'IN', branch: 'airforce' }, 1960).svg, /#8b0a1d/);
    assert.equal(kind({ cc: 'DE', branch: 'airforce' }, 1930), null, 'no German air force under Versailles');
    assert.equal(kind({ cc: 'DE', branch: 'airforce' }, 1940), 'luftwaffe');
    assert.equal(kind({ cc: 'DE', branch: 'airforce' }, 1950), null);
    assert.equal(kind({ cc: 'DE', branch: 'airforce' }, 1990), 'bw');
    assert.equal(kind({ cc: 'FR', branch: 'airforce' }, 1915), null);
    assert.equal(kind({ cc: 'FR', branch: 'airforce' }, 1917), 'fr');
    assert.equal(kind({ cc: 'RU', branch: 'airforce' }, 1943), 'su');
    assert.equal(kind({ cc: 'RU', branch: 'airforce' }, 2005), 'ru');
    assert.match(jumpBadge('airborne', 'DE'), /de-jump/);
  },
  'pilots and aircrew fly; mechanics and controllers do not'() {
    assert.deepEqual(flyingRole({ mos: 'airforce.11F' }), { role: 'pilot' });
    assert.deepEqual(flyingRole({ mos: 'navy.1310' }), { role: 'pilot' });
    assert.equal(flyingRole({ mos: 'airforce.1A1' }).role, 'aircrew');
    assert.equal(flyingRole({ mos: 'airforce.2A5' }), null);
    assert.equal(flyingRole({ mos: 'airforce.1C1' }), null);
    try {
      assert.equal(qualBadges(flyer('US', 2010, 'airforce', 'airforce.2A5', { track: 'enlisted' })).length, 0, 'an aircraft mechanic earns no wings');
      assert.equal(wingsOn(uniformSvg(flyer('US', 2010, 'airforce', 'airforce.2A5', { track: 'enlisted' }), { mode: 'military' })).length, 0);
    } finally { setCurrentCountry('US'); }
  },
  'a pilot\'s uniform wears exactly one pair of the right wings, above the ribbons'() {
    try {
      for (const [cc, year, branch, mos, want] of [['GB', 1940, 'airforce', 'airforce.11F', 'commonwealth'], ['US', 1944, 'navy', 'navy.1310', 'naval'], ['US', 1960, 'airforce', 'airforce.11F', 'us'], ['DE', 1940, 'airforce', 'airforce.11F', 'luftwaffe'], ['FR', 1960, 'airforce', 'airforce.11F', 'fr']]) {
        const s = flyer(cc, year, branch, mos);
        addHonor(s, { id: 'test.medal', source: 'military', name: 'Test Medal', icon: '🎖️', prestige: 3, precedence: 20 });
        const q = qualBadges(s).filter((b) => b.id === 'wings');
        assert.equal(q.length, 1, `${cc} ${year}: one wings badge earned`);
        for (const dress of [false, true]) {
          const svg = uniformSvg(s, { mode: 'military', dress });
          const on = wingsOn(svg);
          assert.equal(on.length, 1, `${cc} ${year} ${dress ? 'parade' : 'service'} dress: exactly one pair (${on})`);
          assert.ok(on[0].startsWith(want), `${cc} ${year}: ${on[0]} is ${want}`);
          assert.doesNotMatch(svg, /NaN/);
          // The wings sit on the left breast (viewer's right) below the shoulder strap; the ribbons or medals below them.
          const at = /data-wings="[^"]*"><g transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)"/.exec(svg);
          const [x, y, k] = at.slice(1).map(Number);
          assert.ok(x >= 62 && x + 64 * k <= 79.2 && y >= 51.5, `${cc}: wings at ${x},${y}`);
          const drop = Number(/<g transform="translate\(0 ([\d.]+)\)"><g data-(?:ribbon|medal)/.exec(svg)?.[1] ?? NaN);
          const first = Number(/data-(?:ribbon|medal)="0"><title>[^<]*<\/title><rect x="[\d.]+" y="([\d.]+)"/.exec(svg)?.[1] ?? NaN);
          assert.ok(first + drop >= y + 20 * k - 0.01, `${cc}: ribbons (${first + drop}) below the wings (${y + 20 * k})`);
        }
      }
      // A Fleet Air Arm pilot's wings on the left cuff.
      assert.deepEqual(wingsOn(uniformSvg(flyer('GB', 1985, 'navy', 'navy.1310'), { mode: 'military' })), ['faa']);
      // No wings before the first were given; the RFC's for a pilot trained in 1912, given in 1913.
      assert.equal(wingsOn(uniformSvg(flyer('US', 1912, 'army', 'army.15A'), { mode: 'military' })).length, 0);
      const rfc = qualBadges(flyer('GB', 1916, 'army', 'army.15A', { yos: 6 })).find((b) => b.id === 'wings');
      assert.equal(rfc.year, 1913); assert.match(rfc.label, /Royal Flying Corps/);
    } finally { setCurrentCountry('US'); }
  },
  'airline pilots wear their company\'s gold wings, cabin crew silver'() {
    try {
      for (const [prof, level, want] of [['aviation', 'majorCaptain', 'airline'], ['flightAttendant', 'line', 'cabin']]) {
        const { engine, state } = life('US', 1965, 34);
        const ctx = engine.context(); const p = getProfession(prof);
        hire(ctx, { professionId: prof, levelId: level, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
        assert.deepEqual(wingsOn(uniformSvg(state)), [want], `${prof}: ${want} wings`);
      }
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.message}`); }
}
if (failed) process.exit(1);
