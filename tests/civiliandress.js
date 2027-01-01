/**
 * Everyone drawn in their own clothes (ui/CivilianDress.js, ui/Civilian.js): by era, country, class,
 * sex, age and occasion; children and babies; the school uniform; prison clothes; the avatar, the
 * people list and the family tree use the figure, and the emoji stays as a setting. No hairstyle's
 * back layer covers the neck (it is drawn before the hair).
 *
 *   node tests/civiliandress.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setEraState } from '../src/modules/world/Eras.js';
import { dressPlan } from '../src/ui/CivilianDress.js';
import { civilianSvg, civilianPortrait, personPortrait, setPortraitMode, dressFor, cropBox } from '../src/ui/Civilian.js';
import { avatarHtml } from '../src/ui/Avatar.js';
import { HAIRSTYLES } from '../src/ui/Figure.js';
import { peopleView } from '../src/ui/views/PeopleView.js';
import { familyTreeHtml } from '../src/ui/views/FamilyTreeView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
const BASE = {};
let n = 0;
function life({ cc = 'US', y = 2000, age = 30, gender = 'male' } = {}) {
  BASE[cc + gender] ??= engine.newLife({ countryId: cc, startYear: 1970, gender });
  const s = structuredClone(BASE[cc + gender]);
  Object.assign(s.character, { age, birthYear: y - age, firstName: `Sam${n++}` });
  delete s.character.appearance;
  s.prompts = [];
  setEraState(s);
  return s;
}
const ids = (o, k = 24) => new Set(Array.from({ length: k }, (_, i) => dressPlan({ key: `k${i}`, ...o }).id));

const tests = {
  'Western dress changes with the era, for both sexes and every class'() {
    const men = new Set(); const women = new Set();
    for (let y = 1800; y <= 2025; y += 5) for (const tier of ['working', 'middle', 'upper']) {
      for (const id of ids({ y, cc: 'GB', tier, age: 24 }, 6)) men.add(id);
      for (const id of ids({ y, cc: 'GB', tier, female: true, age: 24 }, 6)) women.add(id);
    }
    assert.ok(men.size >= 25, `men's looks: ${[...men]}`);
    assert.ok(women.size >= 22, `women's looks: ${[...women]}`);
    for (const [o, id] of [[{ y: 1850 }, 'frockCoat'], [{ y: 1860, female: true }, 'crinoline'], [{ y: 1885, female: true }, 'bustle'], [{ y: 1926, female: true }, 'flapper'], [{ y: 1955, female: true }, 'newLook'], [{ y: 1988, female: true, tier: 'upper' }, 'powerSuitWoman'], [{ y: 1830, tier: 'working', cc: 'GB' }, 'smockFrock']]) {
      assert.ok(ids({ cc: 'GB', tier: 'middle', age: 30, ...o }, 40).has(id), `${id} in ${o.y}`);
    }
    assert.ok(ids({ y: 1956, cc: 'GB', tier: 'working', age: 18 }, 60).has('teddyBoy'), 'teddy boys in 1950s Britain');
    assert.ok(!ids({ y: 1956, cc: 'US', tier: 'working', age: 18 }, 60).has('teddyBoy'), 'but not in America');
    assert.ok(ids({ y: 1965, cc: 'GB', age: 19 }, 60).has('mod'), 'mods');
    assert.ok(ids({ y: 1967, cc: 'GB', age: 19, female: true }, 10).has('miniSkirt'), 'the mini-skirt for the young');
    assert.ok(!ids({ y: 1967, cc: 'GB', age: 50, female: true }, 30).has('miniSkirt'), 'not for their mothers');
    assert.ok(ids({ y: 1988, cc: 'GB', tier: 'working', age: 30 }, 60).has('shellSuit'), 'shell suits');
    assert.ok(ids({ y: 1993, cc: 'US', age: 20 }, 60).has('grunge'), 'grunge');
    assert.ok(ids({ y: 2015, cc: 'US', age: 20 }, 40).has('hoodie'), 'hoodies');
    assert.equal(dressPlan({ y: 1942, cc: 'GB', tier: 'middle', key: 'u1' }).id === 'utilitySuit' || dressPlan({ y: 1942, cc: 'GB', key: 'u1' }).name.includes('utility'), true, 'utility wear');
  },
  'the country\'s own dress where it was worn'() {
    const has = (o, id, k = 40) => assert.ok(ids({ age: 35, tier: 'middle', ...o }, k).has(id), `${id}: ${[...ids({ age: 35, tier: 'middle', ...o }, k)]}`);
    has({ cc: 'IN', y: 1950, female: true }, 'sari');
    has({ cc: 'IN', y: 1930, tier: 'working' }, 'dhotiKurta');
    has({ cc: 'IN', y: 1955, tier: 'middle' }, 'nehruJacket');
    has({ cc: 'PK', y: 1990, female: true }, 'salwarKameez');
    has({ cc: 'JP', y: 1920, female: true }, 'kimono');
    assert.ok(!ids({ cc: 'JP', y: 1990, female: true, age: 30 }).has('kimono'), 'Western dress in Japan by the 1990s');
    has({ cc: 'CN', y: 1935, female: true }, 'qipao');
    has({ cc: 'CN', y: 1965 }, 'maoSuit');
    assert.ok(!ids({ cc: 'CN', y: 1940 }).has('maoSuit'), 'no Mao suits before the People\'s Republic');
    has({ cc: 'KR', y: 1900, female: true }, 'hanbok');
    has({ cc: 'NG', y: 1970, tier: 'upper' }, 'agbada');
    has({ cc: 'GH', y: 1957, tier: 'upper' }, 'kente');
    has({ cc: 'SN', y: 1970 }, 'grandBoubou');
    has({ cc: 'SA', y: 1990 }, 'thobe');
    has({ cc: 'SA', y: 1990, female: true }, 'abaya');
    has({ cc: 'BO', y: 1950, female: true, tier: 'working' }, 'pollera');
    has({ cc: 'PE', y: 1950, tier: 'working' }, 'poncho');
    has({ cc: 'PH', y: 1930 }, 'barong');
    has({ cc: 'RU', y: 1900, tier: 'working' }, 'kosovorotka');
    has({ cc: 'RU', y: 1970 }, 'sovietSuit');
    has({ cc: 'MA', y: 1950, tier: 'working' }, 'djellaba');
    has({ cc: 'IR', y: 1930 }, 'pahlaviHat');
    has({ cc: 'VN', y: 1960, female: true }, 'aoDai');
    const abaya = civilianSvg(life({ cc: 'SA', y: 1990, gender: 'female' }), { plan: dressPlan({ cc: 'SA', y: 1990, female: true, key: 'a' }) });
    assert.match(abaya, /data-hair="hijab"/, 'the abaya with the hair covered');
    const sikh = life({ cc: 'IN', y: 1960 });
    sikh.community = { faith: { traditionId: 'sikh' } };
    assert.match(civilianSvg(sikh), /data-headwear="dastar"/, 'a Sikh\'s dastar');
    assert.doesNotMatch(civilianSvg(sikh), /data-dress="[^"]*"[^>]*>.*topHat/, 'no hat over the dastar');
  },
  'babies, children, school days, old age, rags and prison'() {
    assert.equal(dressPlan({ cc: 'US', y: 1880, age: 0, key: 'b' }).id, 'infantGown');
    assert.equal(dressPlan({ cc: 'US', y: 2000, age: 1, key: 'b' }).id, 'babygrow');
    assert.ok(ids({ cc: 'US', y: 1900, age: 7, tier: 'middle' }, 40).has('sailorSuit'), 'sailor suits');
    assert.equal(dressPlan({ cc: 'US', y: 1880, age: 3, key: 'b' }).id, 'unbreeched', 'little boys in frocks before breeching');
    const kid = life({ cc: 'GB', y: 1955, age: 10 });
    kid.k12 = { type: 'public', done: false };
    assert.equal(dressFor(kid).id, 'schoolBlazer', 'a British schoolboy\'s blazer on school days');
    const jp = life({ cc: 'JP', y: 1975, age: 15, gender: 'female' });
    jp.k12 = { type: 'public', done: false };
    assert.equal(dressFor(jp).id, 'sailorFuku');
    const us = life({ cc: 'US', y: 1975, age: 10 });
    us.k12 = { type: 'public', done: false };
    assert.notEqual(dressFor(us).id.startsWith('school'), true, 'no uniform at an American public school in 1975');
    assert.ok(dressPlan({ cc: 'GB', y: 1990, age: 80, key: 'o' }).extras.includes('cane'), 'a stick at eighty');
    const poor = dressPlan({ cc: 'GB', y: 1850, age: 30, tier: 'rags', key: 'r' });
    assert.ok(poor.rags && /patched/.test(poor.name));
    assert.equal(dressPlan({ cc: 'US', y: 2000, occasion: 'prison', key: 'p' }).id, 'jumpsuit');
    assert.equal(dressPlan({ cc: 'US', y: 1900, occasion: 'prison', key: 'p' }).id, 'convictStripes');
    // A child is drawn smaller, with a head large for the body; the crop still frames the head.
    const baby = life({ cc: 'US', y: 2000, age: 0 });
    assert.match(civilianSvg(baby), /scale\(0\.34\)/);
    for (const age of [0, 4, 12, 40, 90]) {
      const [x, y, w] = cropBox(life({ age }));
      assert.ok(w > 30 && w <= 58 && x > 20 && y > -10 && y < 120, `crop at ${age}: ${x} ${y} ${w}`);
    }
  },
  'every combination draws'() {
    for (const cc of ['US', 'GB', 'FR', 'DE', 'IN', 'PK', 'AF', 'SA', 'IR', 'EG', 'MA', 'TR', 'RU', 'UZ', 'PL', 'CN', 'JP', 'KR', 'KP', 'VN', 'TH', 'ID', 'PH', 'NG', 'GH', 'SN', 'KE', 'ET', 'MX', 'BO', 'GT', 'BR', 'WS']) {
      for (const y of [1810, 1880, 1925, 1960, 1990, 2020]) for (const age of [0, 6, 15, 35, 80]) for (const female of [false, true]) for (const tier of ['rags', 'working', 'upper']) {
        const plan = dressPlan({ cc, y, age, female, tier, key: `${cc}${y}${age}` });
        assert.ok(plan.id && plan.name, `${cc} ${y} ${age} ${female}`);
      }
      const s = life({ cc, y: 1930, gender: 'female' });
      const svg = civilianSvg(s);
      assert.match(svg, /^<svg class="civilian-svg"/);
      assert.doesNotMatch(svg, /undefined|NaN/, `${cc}: ${svg.match(/.{40}(undefined|NaN).{20}/)?.[0]}`);
      // Well-formed as a standalone image: no attribute twice on one element.
      for (const el of svg.match(/<[a-z]+ [^>]*>/g)) { const names = [...el.matchAll(/ ([a-z-]+)="/g)].map((m) => m[1]); assert.equal(new Set(names).size, names.length, `${cc}: ${el.slice(0, 120)}`); }
    }
  },
  'no hairstyle\'s back layer covers the neck'() {
    // The neck (54–66 × 36–44) is drawn before the hair: hair behind the head must leave the neck's
    // centre line clear, or it reads as a hood round the chin.
    const inside = (svg, px, py) => {
      for (const m of svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) if ((px - m[1]) ** 2 + (py - m[2]) ** 2 < m[3] ** 2) return true;
      for (const m of svg.matchAll(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/g)) if (((px - m[1]) / m[3]) ** 2 + ((py - m[2]) / m[4]) ** 2 < 1) return true;
      for (const m of svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) if (px > +m[1] && px < +m[1] + +m[3] && py > +m[2] && py < +m[2] + +m[4]) return true;
      for (const m of svg.matchAll(/<path d="([^"]+)" fill="(?!none)/g)) {
        // Flatten M/L/Q paths into polygons and test each (even-odd).
        const pts = []; const polys = [];
        const t = m[1].match(/[MLQZ]|-?\d+(\.\d+)?/g);
        let cmd = 'M'; let cur = [0, 0];
        for (let i = 0; i < t.length;) {
          if (/[MLQZ]/.test(t[i])) { cmd = t[i++]; if (cmd === 'Z') { polys.push(pts.splice(0)); } if (cmd === 'M' && pts.length) polys.push(pts.splice(0)); continue; }
          if (cmd === 'Q') { const [cx, cy, x, y] = t.slice(i, i + 4).map(Number); for (let k = 1; k <= 8; k++) { const u = k / 8; pts.push([(1 - u) ** 2 * cur[0] + 2 * (1 - u) * u * cx + u * u * x, (1 - u) ** 2 * cur[1] + 2 * (1 - u) * u * cy + u * u * y]); } cur = [x, y]; i += 4; } else { cur = [Number(t[i]), Number(t[i + 1])]; pts.push(cur); i += 2; if (cmd === 'M') cmd = 'L'; }
        }
        if (pts.length) polys.push(pts);
        for (const poly of polys) {
          let c = false;
          for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) if ((poly[a][1] > py) !== (poly[b][1] > py) && px < ((poly[b][0] - poly[a][0]) * (py - poly[a][1])) / (poly[b][1] - poly[a][1]) + poly[a][0]) c = !c;
          if (c) return true;
        }
      }
      return false;
    };
    for (const [sex, table] of Object.entries(HAIRSTYLES)) for (const [name, fn] of Object.entries(table)) {
      const [back] = fn('#4a3020');
      for (const py of [43, 44, 45, 46]) assert.ok(!inside(back, 60, py), `${sex} ${name}: back hair covers the neck at (60, ${py})`);
    }
  },
  'portraits are memoised, the setting falls back to the emoji, and big families stay quick'() {
    const s = life({ cc: 'GB', y: 1960, age: 40 });
    s.people.list = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, firstName: `Kin${i}`, lastName: 'Test', gender: i % 2 ? 'female' : 'male', relation: ['child', 'sibling', 'friend', 'grandchild', 'cousin'][i % 5], ageOffset: (i % 5 === 0 ? -20 : i % 5 === 3 ? -38 : 0) + (i % 7) - 3, alive: i % 9 !== 0, diedAge: 60, relationship: 60, income: 30000 }));
    setPortraitMode('figure');
    const a = civilianPortrait(s);
    assert.ok(a.includes('avatar-figure-svg'));
    assert.equal(civilianPortrait(s), a, 'the same string from the memo');
    assert.match(avatarHtml(s), /avatar-drawn/);
    const img = personPortrait(s, s.people.list[1]);
    for (const p of s.people.list.slice(0, 20)) {
      const svg = decodeURIComponent(personPortrait(s, p).match(/src="data:image\/svg\+xml,([^"]*)"/)[1]);
      for (const el of svg.match(/<[a-z]+ [^>]*>/g)) { const names = [...el.matchAll(/ ([a-z-]+)='/g)].map((m) => m[1]); assert.equal(new Set(names).size, names.length, el.slice(0, 120)); }
      assert.doesNotMatch(svg, /"/, 'no double quotes inside the image\'s attribute');
    }
    assert.match(img, /^<img class="person-fig" src="data:image\/svg\+xml,/);
    let t = performance.now();
    const view = peopleView(s, {});
    const cold = performance.now() - t;
    t = performance.now();
    peopleView(s, {});
    const warm = performance.now() - t;
    assert.ok(/person-fig/.test(view), 'the people list draws faces');
    assert.ok(warm < 400, `a warm re-render of 60 people: ${warm.toFixed(0)}ms (cold ${cold.toFixed(0)}ms)`);
    assert.match(familyTreeHtml(s), /ft-face/);
    setPortraitMode('emoji');
    assert.doesNotMatch(avatarHtml(s), /avatar-drawn/, 'the emoji when chosen');
    assert.doesNotMatch(peopleView(s, {}), /person-fig/);
    setPortraitMode('figure');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.message}`); }
}
if (failed) process.exit(1);
