/**
 * Every uniformed ladder draws each rank apart from the next: the whole figure differs, and so
 * does the badge wherever the two ranks really wore different badges. The allow-lists below are
 * the pairs history dressed alike, each with its reason.
 *
 *   node tests/rankdiff.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { militaryInsignia } from '../src/ui/Insignia.js';
import { rankOf } from '../src/modules/military/MilitaryEngine.js';
import { nationalBranchIds } from '../src/modules/world/NationalForces.js';
import { sync } from '../src/modules/world/History.js';
import { branchExists, getEraState, setEraState, setEraYear } from '../src/modules/world/Eras.js';
import { colonialRuler } from '../src/modules/world/ColonialForces.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { benchDress, clergyRankDress } from '../src/ui/RankVestments.js';
import { jobInsignia, volunteerInsignia } from '../src/ui/Insignia.js';
import { SERVICES } from '../src/modules/emergency/EmergencyEngine.js';
import { serviceOpen } from '../src/modules/emergency/abroad/index.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, y) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const s = engine.newLife({ countryId: cc, startYear: y, gender: 'male' });
  s.character.birthYear = y - 45; s.character.age = 45; s.prompts = []; sync(s); s.honors = []; s.career.job = null;
  return s;
};

/** Adjacent ranks that history dressed alike: [country or '*', regex on "lower / upper", reason]. */
const SAME = [
  ['*', /Warrant Officer Class 1.* \/ (Regimental Sergeant Major|Warrant Officer Class 1 \()/, 'an RSM is an appointment of a WO1, with the same royal arms'],
  ['GB', /^Regimental Sergeant Major \(Warrant Officer\) \/ Regimental Sergeant Major$/, 'the same rank, renamed'],
  ['*', /^(Ordinary Seaman|Seaman|Ordinary Rate|Able Rating \(in training\)|Seaman 2nd Class|Sailor \(Agniveer\)) \/ (Able Seaman|Able Rate|Able Rating|Seaman 1)$/, 'the Commonwealth navies give no badge below leading rate'],
  ['*', /^Aircraftman 2nd Class \/ Aircraftman 1st Class$/, 'neither aircraftman wore a badge'],
  ['*', /^Warrant Officer( \(\w+\))? \/ Warrant Officer \(\w+\)$/, 'Base, Wing, Command and Fleet are appointments of the one warrant rank'],
  ['CA', /^Private \(Basic\) \/ Private \(Trained\)$|^Acting Sub-Lieutenant \/ Sub-Lieutenant$/, 'no badge for either private; an acting sub-lieutenant wore the full stripe'],
  ['FR', /^Général de division/, 'before 1921 a général de division wore his three stars whatever he commanded'],
  ['IL', /^Aluf \(Major General\) \/ Aluf \(General Staff\)$/, 'the same rank: the General Staff is a post'],
  ['IN', /\/ Vice Chief of the/, 'the Vice Chief is a lieutenant general'],
  ['IT', /^Capo di 1ª classe \/ Capo di 1ª classe \(scelto\)$/, 'approximation: the scelto qualification is not drawn'],
  ['JP', /\/ Chief of Staff, Joint Staff$|^Taishō/, 'the chiefs of staff are all four-star; a Gensui wore a Taishō\'s insignia with the marshal\'s badge'],
  ['US', /^Private \(PV1\) \/ Private \(PV2\)$|^Private \(PV2\) \/ Private First Class$/, 'no badge for a private before 1920 (PFC) and 1968 (PV2)'],
  ['US', /^Master Sergeant \/ Sergeant Major$|^Colonel \/ Colonel Commandant$|^Landsman \/ Ordinary Seaman$|^Sergeant \/ Staff Sergeant$/, 'the nineteenth century: one badge for both (the Commandant was a colonel; no seaman\'s stripes before 1886)'],
];
const allowed = (cc, pair) => SAME.some(([c, re]) => (c === '*' || c === cc) && re.test(pair));
// The PLA wore no ranks from 1965 to 1988.
const rankless = (cc, y) => cc === 'CN' && y >= 1965 && y < 1988;

const NATIONS = ['US', 'GB', 'CA', 'AU', 'IN', 'FR', 'DE', 'RU', 'JP', 'KR', 'IL', 'IE', 'IT'];
const YEARS = [1870, 1912, 1943, 1975, 2015];

const tests = {
  'every military ladder: adjacent ranks draw differently, in each era'() {
    const bad = [];
    for (const cc of NATIONS) for (const y of YEARS) {
      setCurrentCountry(cc);
      try {
        const s = life(cc, y);
        // A colony's people served its ruler's forces: their ladders are the ruler's.
        if (colonialRuler(getEraState(), cc) || rankless(cc, y)) continue;
        const branches = (cc === 'US' ? ['army', 'navy', 'marines', 'airforce', 'coastguard'] : nationalBranchIds(cc)).filter((b) => ['army', 'navy', 'marines', 'airforce'].includes(b) && branchExists(s, cc, b));
        for (const branch of branches) for (const track of ['enlisted', 'officer']) {
          const base = { branch, track, grade: 0, component: 'active', specialty: 'infantry', yearsOfService: 2, joinedAge: 22, ranks: [], ...(cc === 'US' ? {} : { nation: cc }) };
          let prev = null;
          for (let g = 0; g < 12; g++) {
            const ro = rankOf({ ...base, grade: g });
            if (g > ro.max) break;
            s.military.service = { ...base, grade: g };
            const svg = uniformSvg(s, { mode: 'military' });
            const ins = militaryInsignia(ro.code, cc === 'US' ? null : cc, { branch, title: ro.title });
            if (prev && prev.title !== ro.title && (prev.svg === svg || prev.ins === ins) && !allowed(cc, `${prev.title} / ${ro.title}`)) bad.push(`${cc} ${y} ${branch}/${track}: "${prev.title}" and "${ro.title}" ${prev.svg === svg ? 'draw alike' : 'share a badge'}`);
            prev = { title: ro.title, svg, ins };
          }
        }
      } finally { setCurrentCountry('US'); setEraState(null); }
    }
    assert.deepEqual(bad.slice(0, 12), []);
  },
  'every civil uniformed ladder: a rank with a badge of its own draws apart from the one below'() {
    // Appointments that wear their rank's badge: a German fire chief is a Leitender Branddirektor, a
    // Polizeipräsident's post sits on the Vizepräsident's grade; Britain's Border Force directors; the NYPD's bureau chiefs (the Chief of Patrol
    // among them) all wear three stars. Approximation: abroad, the head of a force and the chief under him
    // share the top grade's badge (the head is an appointment of it).
    const CIVIL_SAME = /^(Leitender Branddirektor \/ Leiter der Berufsfeuerwehr|Polizeivizepräsident \/ Polizeipräsident|Regional Director \/ Director, Border Force Operations|Bureau Chief \/ Chief of Patrol|Chief of Department \/ Chief of Police|Directeur de la sécurité \/ Directeur de la police municipale|Director of Fire Services \/ State Operations Head)$/;
    const bad = [];
    for (const [cc, y] of [['US', 1960], ['US', 2015], ['GB', 1960], ['GB', 2015], ['DE', 2015], ['FR', 2015], ['IN', 2015], ['AU', 2015]]) {
      setCurrentCountry(cc);
      try {
        const s = life(cc, y);
        for (const pid of ['police', 'fire', 'ems', 'corrections', 'jail', 'sheriff', 'statePolice', 'transitPolice', 'customs', 'borderPatrol']) {
          const P = getProfession(pid);
          let prev = null;
          // (Detective rungs are plain-clothes posts that keep their uniformed twin's rank.)
          for (const l of (P?.levels ?? []).filter((x) => !/^det[A-Z]/.test(x.id))) {
            s.career.job = { professionId: pid, levelId: l.id, title: l.title, grade: l.grade, track: l.track, sector: P.sector, yearsAtEmployer: 3, employer: { name: `${pid} service`, size: 'large', sector: P.sector, benefits: {} } };
            const ins = jobInsignia(s.career.job, P, cc) ?? '';
            const svg = uniformSvg(s, { mode: 'job' }) + uniformSvg(s, { mode: 'job', dress: true });
            // (Ordinary business dress at the top of a service carries no rank: WorkDress.js ownDress.)
            if (!svg || /data-work-dress="own"/.test(svg)) { prev = null; continue; }
            const base = (t) => t.replace(/\s*\(.*\)$/, '');
            if (prev && ins && prev.ins && base(prev.title) !== base(l.title) && (ins === prev.ins || svg === prev.svg) && !CIVIL_SAME.test(`${prev.title} / ${l.title}`)) bad.push(`${cc} ${y} ${pid}: "${prev.title}" and "${l.title}" ${svg === prev.svg ? 'draw alike' : 'share a badge'}`);
            prev = { title: l.title, ins, svg };
          }
        }
      } finally { setCurrentCountry('US'); setEraState(null); }
    }
    assert.deepEqual(bad.slice(0, 12), []);
  },
  'every volunteer ladder: a rank with a badge of its own draws apart from the next, on duty or on parade'() {
    const REGION = { US: 'smalltown', GB: 'kendal', DE: 'munich', AU: 'melbourne', CA: null, AT: 'innsbruck' };
    const bad = [];
    for (const cc of ['US', 'GB', 'DE', 'AU', 'CA', 'AT']) for (const y of [1890, 1943, 1965, 1990, 2020]) for (const svcId of Object.keys(SERVICES)) {
      setCurrentCountry(cc);
      const s = { character: { firstName: 'Sam', lastName: 'Reyes', countryId: cc, gender: 'male', age: 40, birthYear: y - 40, alive: true, regionId: svcId === 'auxiliary' && cc === 'GB' ? 'cornwall' : REGION[cc] }, career: {}, military: {}, honors: [], world: { year: y }, emergency: {}, prompts: [] };
      setEraState(s); setEraYear(y);
      try {
        if (!serviceOpen(s, svcId).ok) continue;
        const ranks = SERVICES[svcId].ranks; const top = ranks.length - 1;
        let prev = null;
        for (let i = 0; i <= top; i++) {
          const vol = { serviceId: svcId, rankIndex: i, top };
          const svg = uniformSvg(s, { volunteer: vol }) + uniformSvg(s, { volunteer: vol, dress: true });
          const ins = volunteerInsignia(svcId, i, cc, ranks[i].title);
          if (prev && (prev.ins || ins) && (prev.svg === svg || (prev.ins && prev.ins === ins))) bad.push(`${cc} ${y} ${svcId}: "${prev.title}" and "${ranks[i].title}" ${prev.svg === svg ? 'draw alike' : 'share a badge'}`);
          prev = { title: ranks[i].title, svg, ins };
        }
      } finally { setEraYear(null); setEraState(null); setCurrentCountry('US'); }
    }
    assert.deepEqual(bad.slice(0, 12), []);
  },
  'subdued rank on combat dress keeps gold apart from silver (brown and black)'() {
    const s = life('US', 2015);
    const draw = (grade) => { s.military.service = { branch: 'army', track: 'officer', grade, component: 'active', specialty: 'infantry', yearsOfService: 8, joinedAge: 22, ranks: [] }; return uniformSvg(s, { mode: 'military' }); };
    assert.notEqual(draw(0), draw(1), 'a second lieutenant and a first lieutenant');
    assert.notEqual(draw(3), draw(4), 'a major and a lieutenant colonel');
  },
  'a lieutenant (j.g.) is not a lieutenant, and a rear admiral (lower half) not a rear admiral'() {
    const s = life('US', 1975);
    const ins = (grade) => { const ro = rankOf({ branch: 'navy', track: 'officer', grade }); return militaryInsignia(ro.code, null, { branch: 'navy', title: ro.title }); };
    void s;
    assert.notEqual(ins(1), ins(2));
    assert.notEqual(ins(6), ins(7));
  },
  'England\'s bench by rank: violet for a circuit judge, scarlet for the High Court, tabs after 2008, suits for the Supreme Court'() {
    assert.equal(benchDress('US', 1990, 'circuit'), null, 'America: one black robe');
    const c = benchDress('GB', 1990, 'circuit'); const h = benchDress('GB', 1990, 'high');
    assert.notEqual(c.coat, h.coat);
    assert.match(c.hat, /ebe7dc/, 'the bench wig');
    assert.equal(benchDress('GB', 2015, 'high').hat, '', 'no wig in the civil robe');
    assert.notEqual(benchDress('GB', 2015, 'circuit').over, benchDress('GB', 2015, 'appeal').over, 'lilac tabs, gold tabs');
    assert.equal(benchDress('GB', 2015, 'supreme').long, false);
  },
  'the Church of England\'s dignitaries in apron and gaiters until the 1960s'() {
    assert.ok(clergyRankDress('anglicanClergy', 1930, 'archdeacon'));
    assert.equal(clergyRankDress('anglicanClergy', 1930, 'vicar'), null);
    assert.equal(clergyRankDress('anglicanClergy', 1990, 'bishop'), null);
  },
  'colonial service officers wear their rank on the shoulder'() {
    setCurrentCountry('GB');
    try {
      const s = life('KE', 1935);
      const P = getProfession('colonialService');
      const draw = (id) => { const l = P.levels.find((x) => x.id === id); s.career.job = { professionId: 'colonialService', levelId: id, title: l.title, grade: l.grade, track: l.track, sector: P.sector, employer: { name: 'Colonial Service', size: 'large', sector: P.sector, benefits: {} } }; return uniformSvg(s, { mode: 'job' }); };
      assert.notEqual(draw('districtOfficer'), draw('districtCommissioner'));
    } finally { setCurrentCountry('US'); setEraState(null); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 16).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} rank-diff test(s) failed`); process.exit(1); }
