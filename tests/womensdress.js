/**
 * Women's uniforms across services and eras: every variant draws cleanly (no NaN, nothing outside the
 * figure, as tools/svg-check.mjs checks a badge), with legs and shoes, never a skirt over trousers or a
 * trouser stripe under a skirt; and the women's cut of the day (the skirt until her service's trousers,
 * her own jacket and hat at sea, no combat dress while the skirt was her everyday wear).
 *
 *   node tests/womensdress.js
 */
import assert from 'node:assert/strict';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { uniformSvg, jobHasUniform, skirtWorn } from '../src/ui/Uniform.js';
import { setEraState } from '../src/modules/world/Eras.js';
import { womenMayServe } from '../src/modules/military/WomensServices.js';
import { checkSvg } from '../tools/svg-check.mjs';

/** A woman of thirty in the year: as much of a life as the uniform reads (a whole life is slow to make). */
function woman(cc, y) {
  const s = { character: { countryId: cc, gender: 'female', firstName: 'Ada', age: 30, birthYear: y - 30, alive: true }, career: { job: null, history: [] }, military: { service: null, history: [] }, honors: [], world: { seed: 1 } };
  setEraState(s);
  return s;
}
const serve = (s, cc, branch, track, grade = track === 'enlisted' ? 2 : 3) => {
  s.military.service = { branch, track, component: 'active', specialty: 'admin', grade, yearsInGrade: 1, yearsOfService: 6, eval: 70, joinedAge: 24, female: true, ...(cc !== 'US' ? { nation: cc } : {}) };
  return s;
};
const work = (s, pid, level = null) => {
  const p = PROFESSIONS[pid];
  const l = (level && p.levels.find((x) => x.id === level)) || p.levels[Math.floor(p.levels.length / 2)];
  s.career.job = { professionId: pid, levelId: l.id, title: l.title, grade: l.grade, track: l.track, sector: p.sector, yearsAtEmployer: 6, employer: { name: `${pid} service`, size: 'large', sector: p.sector, benefits: {} } };
  return s;
};

const SKIRT = /<path d="M44 104 L76 104 L80 134 L40 134 Z" fill="([^"]+)"/;
const TROUSER_LEG = /<rect x="45" y="104" width="13" height="48"/;
/** What is wrong with one drawn figure: svg-check's static checks, then the women's-cut geometry. */
function faults(svg) {
  // A symbol left to the viewer's fonts is the insignia's business (tests/insignia.js), not the cut's.
  const out = checkSvg(svg, 'figure').filter((p) => !/undrawn glyph/.test(p));
  if ((svg.match(/<rect x="(44|62)" y="152" width="14" height="6"/g) ?? []).length !== 2) out.push('no shoes');
  const skirt = SKIRT.test(svg);
  if (skirt && TROUSER_LEG.test(svg)) out.push('skirt over trousers');
  if (!skirt && !TROUSER_LEG.test(svg)) out.push('no legs');
  if (skirt) {
    if ((svg.match(/<rect x="(47|65)" y="134" width="8" height="18"/g) ?? []).length !== 2) out.push('no legs below the skirt');
    // Outside the badges: nothing long and thin down the legs (a trouser stripe), nothing on the stockings.
    const flat = svg.replace(/<svg class="insignia[\s\S]*?<\/svg>/g, '');
    for (const m of flat.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
      const [x, y, w, h] = m.slice(1).map(Number);
      if (x >= 40 && x + w <= 80 && y >= 102 && h >= 30 && w < 6) { out.push(`trouser stripe under a skirt at x ${x}`); break; }
    }
  }
  return out;
}
const sweep = (list) => {
  const bad = [];
  for (const [label, make] of list) {
    for (const dress of [false, true]) {
      let svg = '';
      try { svg = uniformSvg(make(), { dress }); } catch (e) { bad.push(`${label}: ${e.message}`); continue; }
      if (!svg) continue;
      for (const f of faults(svg)) bad.push(`${label}${dress ? ' (dress)' : ''}: ${f}`);
    }
  }
  return bad;
};

const tests = {
  "women in the services, every branch and era, draw cleanly"() {
    const list = [];
    for (const cc of ['US', 'GB', 'AU', 'CA', 'RU', 'FR', 'DE', 'JP', 'IL']) for (const y of [1918, 1943, 1968, 1980, 1992, 2015]) for (const branch of ['army', 'navy', 'airforce', ...(cc === 'US' ? ['marines', 'coastguard'] : [])]) {
      if (!womenMayServe(cc, branch, y)) continue;
      for (const track of ['enlisted', 'officer']) list.push([`${cc} ${y} ${branch} ${track}`, () => serve(woman(cc, y), cc, branch, track)]);
    }
    assert.ok(list.length > 100, `only ${list.length} variants`);
    assert.deepEqual(sweep(list).slice(0, 10), []);
  },
  'women in civilian uniforms and volunteer services draw cleanly'() {
    const list = [];
    const PIDS = ['police', 'fire', 'ems', 'sheriff', 'jail', 'customs', 'postal', 'railroad', 'transit', 'nursing', 'flightAttendant', 'medical', 'law', 'education', 'clergy', 'culinary', 'retail', 'privateSecurity', 'parkService', 'domesticService'];
    for (const cc of ['US', 'GB', 'DE', 'JP', 'IN']) for (const y of [1910, 1950, 1970, 1990, 2015]) for (const pid of PIDS) {
      if (!PROFESSIONS[pid]) continue;
      for (const level of [PROFESSIONS[pid].levels[0].id, null]) {
        const s = work(woman(cc, y), pid, level);
        if (jobHasUniform(s)) list.push([`${cc} ${y} ${pid}/${level ?? 'mid'}`, () => work(woman(cc, y), pid, level)]);
      }
    }
    const bad = sweep(list);
    for (const cc of ['US', 'GB']) for (const y of [1915, 1945, 1985]) for (const serviceId of ['fire', 'police', 'ambulance', 'redcross', 'cap', 'auxiliary', 'cert', 'sar']) {
      for (const rankIndex of [0, 4]) {
        let svg = '';
        try { svg = uniformSvg(woman(cc, y), { volunteer: { serviceId, rankIndex, top: 5, cc } }); } catch (e) { bad.push(`${cc} ${y} ${serviceId}: ${e.message}`); }
        if (svg) for (const f of faults(svg)) bad.push(`${cc} ${y} ${serviceId} ${rankIndex}: ${f}`);
      }
    }
    assert.ok(list.length > 200, `only ${list.length} variants`);
    assert.deepEqual(bad.slice(0, 10), []);
  },
  'the skirt until her service issued trousers; the trousers after'() {
    const skirted = (s, opts) => SKIRT.test(uniformSvg(s, opts));
    assert.ok(skirted(serve(woman('US', 1943), 'US', 'army', 'enlisted')), 'the WAAC and WAC');
    assert.ok(skirted(serve(woman('GB', 1943), 'GB', 'airforce', 'enlisted')), 'the WAAF');
    assert.ok(!skirted(serve(woman('US', 1992), 'US', 'army', 'enlisted')), 'trousers from 1981');
    assert.ok(skirted(work(woman('US', 1965), 'police', 'recruit')), 'a policewoman of 1965');
    assert.ok(!skirted(work(woman('US', 1990), 'police', 'recruit')), 'an American officer of 1990');
    assert.ok(skirted(work(woman('GB', 1990), 'police', 'recruit')), 'the Met issued trousers in the mid-1990s');
    assert.ok(skirted(work(woman('US', 1960), 'postal', 'carrier')), 'a postwoman of 1960');
    assert.ok(!skirted(work(woman('US', 1995), 'postal', 'carrier')), 'a letter carrier of 1995');
    assert.ok(skirted(work(woman('GB', 1950), 'medical')), 'a woman doctor under her white coat, 1950');
    assert.ok(skirted(work(woman('US', 1950), 'customs', 'inspector')) || !jobHasUniform(work(woman('US', 1950), 'customs', 'inspector')), 'a customs officer, 1950');
    assert.ok(skirted(work(woman('US', 1965), 'flightAttendant')), 'the stewardess');
    assert.ok(!skirted(work(woman('GB', 1943), 'welding')), 'the wartime welder in overalls');
    assert.ok(skirted(woman('GB', 1915), { volunteer: { serviceId: 'police', rankIndex: 0, top: 5, cc: 'GB' } }), 'a woman special of 1915');
    // Parade dress keeps the skirt a generation longer; a firewoman's to the 1990s.
    assert.equal(skirtWorn('GB', 'fire', 1980, true), true); assert.equal(skirtWorn('GB', 'fire', 1980), false);
    assert.equal(skirtWorn('GB', 'ems', 1970), true); assert.equal(skirtWorn('US', 'ems', 1985), false);
  },
  'the skirt is cut from the trousers\' cloth, and no trouser stripe runs under it'() {
    const sheriff = uniformSvg(work(woman('US', 1955), 'sheriff', 'deputy'));
    assert.equal(SKIRT.exec(sheriff)?.[1], '#3b4a33', 'the sheriff\'s green, not the tan shirt');
    const lt = uniformSvg(work(woman('US', 1965), 'police', 'lieutenant'));
    assert.notEqual(SKIRT.exec(lt)?.[1], '#f4f4f2', 'no white skirt under a lieutenant\'s white shirt');
    const wrac = uniformSvg(serve(woman('GB', 1968), 'GB', 'army', 'officer'), { dress: true });
    assert.ok(SKIRT.test(wrac)); assert.deepEqual(faults(wrac), []);
    const post = uniformSvg(work(woman('US', 1960), 'postal', 'carrier'));
    assert.doesNotMatch(post, /<rect x="45" y="104" width="2" height="48"/, 'the carrier\'s trouser stripe');
  },
  'at sea a woman wears her jacket and her own hat, never square rig'() {
    for (const [cc, y] of [['US', 1918], ['US', 1943], ['US', 1968], ['GB', 1943], ['GB', 1968], ['AU', 1955]]) {
      const svg = uniformSvg(serve(woman(cc, y), cc, 'navy', 'enlisted'));
      assert.doesNotMatch(svg, /data-rig="square"/, `${cc} ${y}: a rating's sailor collar`);
      assert.match(svg, /data-collar="open"/, `${cc} ${y}: the jacket, shirt and tie`);
    }
    // No Dixie cup on an American woman; the Wren officer's tricorne.
    assert.doesNotMatch(uniformSvg(serve(woman('US', 1943), 'US', 'navy', 'enlisted')), /fill="#f4f1ea" stroke="#cfcac0"/);
    assert.match(uniformSvg(serve(woman('GB', 1943), 'GB', 'navy', 'officer')), /M40.6 30 Q44 25.6 50 28.2/);
  },
  'no combat dress while the skirt was her everyday uniform'() {
    for (const y of [1944, 1970]) {
      const svg = uniformSvg(serve(woman('US', y), 'US', 'marines', 'enlisted'));
      assert.ok(SKIRT.test(svg), `Women Marines ${y}: the green skirt`);
      assert.doesNotMatch(svg, /opacity="\.8(5)?"\/><(circle|ellipse|rect)/, `Women Marines ${y}: no camouflage`);
    }
    assert.ok(SKIRT.test(uniformSvg(serve(woman('GB', 1987), 'GB', 'army', 'enlisted'))), 'the WRAC before 1990');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${String(e.message ?? e).split('\n').slice(0, 14).join('\n  ')}`); }
}
if (failed) process.exit(1);
