/**
 * Insignia across the world and the centuries: every rank of every force has a badge, drawn as
 * shapes (no font glyphs left to look different on every phone), distinct within its ladder.
 *
 *   node tests/insignia.js
 */
import assert from 'node:assert/strict';
import { setCurrentCountry } from '../src/core/Locale.js';
import '../src/modules/registry.js';
import { militaryInsignia, syncCrown, jobInsignia, serviceBadge, volunteerInsignia, SAME_BY_DESIGN } from '../src/ui/Insignia.js';
import { SERVICES } from '../src/modules/emergency/EmergencyEngine.js';
import { VolunteerHonoursModule } from '../src/modules/emergency/VolunteerHonours.js';
import { PROFESSION_LIST, getProfession } from '../src/modules/career/JobTrees.js';
import { ladderFor, nextLevels } from '../src/modules/career/Ladder.js';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { DRAWN } from '../src/ui/InsigniaShapes.js';
import { serviceMarks, qualBadges, uniformCard, uniformSvg, unitFlashes, peakBadge, insigniaHistoryCard, ranksHeld } from '../src/ui/Uniform.js';
import { actingTitle } from '../src/modules/career/Advancement.js';
import { serviceMedal } from '../src/modules/publicservice/TopPosts.js';
import { periodTitle } from '../src/modules/world/Eras.js';
import { setEraYear, PRESENT, setEraState } from '../src/modules/world/Eras.js';
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, startYear) => { const engine = new Engine({ store: new Store(memory()), rng: new Random(1), modules: MODULES }); const state = engine.newLife({ countryId: cc, startYear }); state.character.age = 30; return { engine, state }; };
import { branchOf, rankOf } from '../src/modules/military/MilitaryEngine.js';
import { auditInsignia } from '../tools/insignia-audit.mjs';
import { VIEWS } from '../src/ui/Renderer.js';
import { insigniaCodexCard, crewCard } from '../src/ui/views/PublicSafetyView.js';
import { showResult } from '../src/modules/life/ResultCards.js';
import { promptModal } from '../src/ui/Components.js';

const NATIONS = ['US', 'GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'ZA', 'MT', 'IE', 'FR', 'DE', 'IT', 'ES', 'MX', 'BR', 'RU', 'CN', 'JP', 'KR', 'IL', 'TR', 'PL', 'NL', 'SE', 'NO', 'AT', 'GR', 'EG', 'ID', 'TW', 'PH', 'TH', 'NG', 'KE'];
const YEARS = [1820, 1880, 1916, 1940, 1970, PRESENT];
const BRANCHES = ['army', 'navy', 'airforce'];
const code = (nation, track, g) => (nation ? `${track === 'enlisted' ? 'OR' : 'OF'}-${g + 1}` : `${track === 'enlisted' ? 'E' : 'O'}-${g + 1}`);
const glyphLeft = (html) => (html.match(/<text[^>]*>([^<]*)<\/text>/g) ?? []).map((t) => t.replace(/<[^>]+>/g, '')).filter((t) => [...t].some((ch) => DRAWN.includes(ch) || /\p{Extended_Pictographic}/u.test(ch)));

const tests = {
  'Indian Navy: no badge for an Agniveer or a Seaman 1; the Leading Seaman wears the first'() {
    for (const c of ['OR-1', 'OR-2']) assert.equal(militaryInsignia(c, 'IN', { branch: 'navy' }), '', c);
    assert.match(militaryInsignia('OR-3', 'IN', { branch: 'navy' }), /<svg/);
  },
  'every rank of every force in every period renders, drawn as shapes'() {
    let count = 0;
    const left = new Set();
    for (const cc of NATIONS) for (const y of YEARS) for (const b of BRANCHES) for (const track of ['enlisted', 'officer']) {
      setEraYear(y);
      try {
        const nation = cc === 'US' ? undefined : cc;
        const titles = branchOf({ nation, branch: b, track })?.[track] ?? [];
        titles.forEach((_, g) => {
          const title = rankOf({ nation, branch: b, track, grade: g }).title;
          const html = militaryInsignia(code(nation, track, g), nation ?? null, { branch: b, title });
          assert.equal(typeof html, 'string', `${cc} ${y} ${b} ${track} ${g}`);
          for (const t of glyphLeft(html)) left.add(`${cc} ${y} ${b}: ${t}`);
          count++;
        });
      } finally { setEraYear(null); }
    }
    assert.ok(count > 3000, `${count} badges`);
    assert.equal(left.size, 0, `glyphs left as text: ${[...left].slice(0, 12).join(' | ')}`);
  },
  'a ladder\'s badges follow its shape, not its index (a captain is no major, a colonel no general)'() {
    const at = (cc, branch, code) => militaryInsignia(code, cc, { branch });
    const stars = (s) => (s.match(/data-glyph="★"/g) ?? []).length;
    setEraYear(PRESENT);
    // Belarus: junior lieutenant one star … captain four small stars; the colonel's three big stars, not a general's zigzag.
    assert.equal(stars(at('BY', 'army', 'OF-4')), 4);
    assert.doesNotMatch(at('BY', 'army', 'OF-7'), /M8 6 L12 10/);
    assert.match(at('BY', 'army', 'OF-8'), /M8 6 L12 10/);
    // Ukraine starts at lieutenant (two stars); Vietnam's Đại tá wears four big stars on two stripes.
    assert.equal(stars(at('UA', 'army', 'OF-1')), 2);
    assert.equal(stars(at('VN', 'army', 'OF-7')), 4);
    assert.doesNotMatch(at('VN', 'army', 'OF-7'), /M8 6 L12 10/);
    // Argentina: a capitán's six-pointed stars, a coronel's eight-pointed, generals from the general de brigada.
    assert.notEqual(at('AR', 'army', 'OF-4'), at('AR', 'army', 'OF-5'));
    assert.doesNotMatch(at('AR', 'army', 'OF-7'), /baton|sword/i);
    // Poland: bars, not chevrons, for a kapral.
    assert.doesNotMatch(at('PL', 'army', 'OR-3'), /<path d="M\d+ \d+ L/);
    setEraYear(null);
  },
  'no two ranks side by side share a badge, and old ranks wear their own'() {
    const flags = auditInsignia(['US', 'GB', 'DE', 'FR', 'RU', 'JP', 'IT', 'IN', 'CA', 'AU', 'CN', 'PK', 'ZA', 'AT', 'PL', 'TR'], [1820, 1900, 1940, 1990]);
    assert.deepEqual(flags.slice(0, 8), []);
  },
  'the crown on the badge is the reigning monarch\'s, and comes off in a republic'() {
    const major = (state) => { setEraState(state); try { return militaryInsignia('OF-4', 'GB', { branch: 'army', title: 'Major' }); } finally { setEraState(null); } };
    const at = (y) => life('GB', y - 30).state;
    const queen = at(1960); const king = at(1930); const old = at(1890);
    syncCrown('GB'); // (each render syncs; these just check the styles come out different)
    const q = major(queen); const k = major(king); const v = major(old);
    assert.ok(q.includes('data-glyph="♛"'), 'a crown');
    assert.notEqual(q, k, 'St Edward\'s crown under a queen, the Tudor crown under a king');
    assert.notEqual(k, v, 'the small crown of a nineteenth-century reign');
    queen.world.republics = { ...(queen.world.republics ?? {}), GB: { year: 1960 } };
    const r = major(queen);
    assert.notEqual(r, q, 'no crown in a republic');
  },
  'a change of pattern while you hold a rank shows in the badge history (the crown of 1953)'() {
    const { state } = life('GB', 1910);
    state.character.age = 50;
    state.military.service = { branch: 'army', track: 'officer', grade: 3, nation: 'GB', component: 'active', joinedAge: 22, specialty: 'infantry', yearsOfService: 28, ranks: [{ title: 'Major', age: 35, code: 'OF-4', branch: 'army', nation: 'GB' }] };
    const rows = ranksHeld(state).filter((r) => r.title === 'Major');
    assert.equal(rows.length, 2, 'promoted in 1945, re-badged in 1953');
    assert.ok(rows[1].repattern && rows[1].year === 1953 && rows[1].was && rows[1].was !== rows[1].badge);
  },
  'the sleeve tells the record: stripes, wounds, tours; wings only once there is flight'() {
    const { state } = life('US', 1980);
    state.military.service = { branch: 'army', track: 'enlisted', grade: 4, yearsOfService: 9, wounds: 1, deployments: 2, specialty: 'infantry', schools: { airborne: 20 }, joinedAge: 19 };
    const marks = serviceMarks(state).map((m) => m.label).join(' · ');
    assert.match(marks, /Service stripes: 9 years/);
    assert.match(marks, /Overseas bars \(2\)/);
    assert.match(marks, /Wound stripe/);
    assert.ok(qualBadges(state).some((b) => /Parachut/.test(b.label)), 'jump wings in an age of flight');
    // The branch colour is told only where it's worn: the garrison cap's piping (1942-2001), not today's beret.
    assert.doesNotMatch(uniformCard(state), /your arm's colour/);
    const sixties = life('US', 1935).state;
    sixties.military.service = { ...state.military.service };
    assert.match(uniformCard(sixties), /Infantry \(Light blue\): your arm's colour, the piping on your garrison cap/);
    // A world without aircraft has no jump wings, whatever the course was called.
    const early = life('GB', 1820).state;
    early.military.service = { branch: 'army', nation: 'GB', track: 'enlisted', grade: 1, yearsOfService: 9, specialty: 'infantry', schools: { airborne: 20 }, joinedAge: 19 };
    assert.ok(!qualBadges(early).some((b) => /Parachut/.test(b.label)), 'no wings before flight');
    assert.match(serviceMarks(early).map((m) => m.label).join(' '), /Good-conduct chevrons/);
  },
  'every uniformed civilian service renders its badges in every country and period'() {
    const SERVICES = /police|sheriff|trooper|fire|ems|corrections|jail|prison|border|warden|forester|park|transit|probation|tsa|security|usms|atf|gendarm/i;
    let n = 0;
    try {
      for (const y of [1850, 1890, 1925, 1960, PRESENT]) {
        setEraYear(y);
        for (const p of PROFESSION_LIST.filter((x) => SERVICES.test(x.id))) for (const cc of ['US', 'GB', 'CA', 'AU', 'IE', 'FR', 'DE', 'IT', 'JP', 'IN', 'BR', 'RU', 'ZA']) for (const l of p.levels ?? []) {
          const b = jobInsignia({ professionId: p.id, levelId: l.id }, p, cc);
          if (!b) continue;
          n++;
          assert.deepEqual(glyphLeft(b), [], `${p.id}/${l.id} ${cc} ${y}`);
        }
      }
    } finally { setEraYear(PRESENT); }
    assert.ok(n > 5000, `${n} badges`);
    const at = (y, id, lv, cc) => { setEraYear(y); try { return jobInsignia({ professionId: id, levelId: lv }, getProfession(id), cc); } finally { setEraYear(PRESENT); } };
    const sb = (y, id, lv, cc) => { setEraYear(y); try { return serviceBadge({ professionId: id, levelId: lv }, getProfession(id), cc); } finally { setEraYear(PRESENT); } };
    // Rank and badge are apart: a constable has no rank, but wore a collar number; an agent no rank, but a badge.
    assert.ok(!at(1880, 'police', 'officer', 'GB') && sb(1880, 'police', 'officer', 'GB'), 'a Victorian constable: no rank, a collar number');
    assert.ok(!at(PRESENT, 'police', 'officer', 'GB') && /Brunswick star/.test(sb(PRESENT, 'police', 'officer', 'GB')?.label ?? ''), 'a constable wears no rank, only the helmet plate');
    assert.ok(!at(1860, 'fire', 'firefighter', 'US') && sb(1860, 'fire', 'firefighter', 'US'), 'a volunteer fireman\'s helmet front');
    assert.ok(sb(1920, 'transit', 'operator', 'GB') && !sb(PRESENT, 'transit', 'operator', 'GB'), 'the tram driver\'s cap plate went with the cap');
    assert.ok(at(1920, 'transit', 'superintendent', 'GB'), 'an inspector\'s braid is rank');
    assert.ok(at(PRESENT, 'ems', 'paramedic', 'GB') && !at(PRESENT, 'ems', 'paramedic', 'US'), 'paramedic slides in Britain');
    assert.ok(at(PRESENT, 'corrections', 'warden', 'GB'));
    for (const lv of ['agent', 'sac']) assert.ok(!at(PRESENT, 'usms', lv, 'US') && sb(PRESENT, 'usms', lv, 'US'), `marshals: badge, no rank (${lv})`);
    assert.notEqual(sb(PRESENT, 'usms', 'agent', 'US').svg, sb(PRESENT, 'usms', 'sac', 'US').svg, 'gold for a supervisor');
    assert.ok(!at(PRESENT, 'parkService', 'ranger', 'US') && sb(PRESENT, 'parkService', 'ranger', 'US'));
    assert.notEqual(at(PRESENT, 'fire', 'firefighter', 'FR'), at(PRESENT, 'fire', 'engineer', 'FR'));
    // Sourced patterns: old British fire ranks; Italy's rails and frets; Japan's lines and emblems; Madrid's helmets.
    assert.notEqual(at(1990, 'fire', 'lieutenant', 'GB'), at(PRESENT, 'fire', 'lieutenant', 'GB'), 'a Leading Firefighter\'s one bar, a Crew Manager\'s two');
    assert.equal(at(1990, 'fire', 'captain', 'GB'), at(PRESENT, 'fire', 'lieutenant', 'GB'), 'a Sub-Officer\'s two bars passed to the Crew Manager');
    for (const cc of ['IT', 'ES', 'JP']) {
      const p = getProfession('fire');
      const seen = p.levels.map((l) => at(PRESENT, 'fire', l.id, cc)).filter(Boolean);
      assert.equal(new Set(seen).size, seen.length, `${cc}: each fire rank its own badge`);
    }
    const old = getProfession('police').levels.map((l) => at(1880, 'police', l.id, 'GB')).filter((b) => b && /rect x="3"/.test(b));
    assert.ok(old.length >= 6, 'Victorian braid');
  },
  'generals cross a drawn sabre and baton; a field marshal\'s batons sit in a laurel wreath'() {
    setEraYear(PRESENT);
    const gen = militaryInsignia('OF-9', 'GB', { branch: 'army' });
    assert.match(gen, /<circle[^>]*r="1\.\d+"/, 'a sword with a pommel');
    assert.match(gen, /#9b1c26/, 'a red baton');
    const fm = militaryInsignia('OF-11', 'GB', { branch: 'army' });
    assert.match(fm, /<ellipse/, 'laurel leaves');
    assert.ok(!/M8 28 L30 6/.test(gen), 'not two plain lines');
  },
  'big forces keep their command ranks: no jump from captain straight to chief'() {
    setCurrentCountry('US'); // the American ladders (Britain's declares its own chief officer ranks)
    for (const id of ['police', 'sheriff', 'airportPolice', 'probation', 'dispatch', 'fire']) {
      const p = getProfession(id);
      for (const size of ['enterprise', 'mega']) {
        const L = ladderFor(p, size);
        const cmd = L.filter((l) => /_cmd\d$/.test(l.id));
        assert.ok(cmd.length >= 2, `${id} ${size}: ${cmd.length} command ranks`);
        // Each command rank leads to the next, in order.
        for (const c of cmd.slice(0, -1)) assert.match(nextLevels(p, size, c.id)[0]?.id ?? '', /_cmd\d$/, `${id} ${size} ${c.id}`);
      }
    }
  },
  'acting and temporary ranks, unit flashes, exams passed, parade dress and the gravestone badge'() {
    const { state } = life('GB', 1990);
    const p = getProfession('police');
    const job = { professionId: 'police', levelId: 'sergeant', grade: 5, track: 'mgmt', title: 'Sergeant', employer: { name: 'Thames Valley Police', size: 'large' } };
    assert.equal(actingTitle(state, job, p.levels.find((l) => l.id === 'lieutenant')), 'Temporary Inspector'.replace('Inspector', p.levels.find((l) => l.id === 'lieutenant').title));
    const us = life('US', 1990).state;
    assert.match(actingTitle(us, job, p.levels.find((l) => l.id === 'lieutenant')), /^Acting /);
    state.police = { unit: 'swat' };
    state.fireLife = { teams: { hazmat: 30 } };
    assert.deepEqual(unitFlashes(state).map((f) => f.label), ['SWAT', 'HAZMAT']);
    state.career.job = { ...job, qualified: { lieutenant: 28 }, rungs: [{ levelId: 'officer', age: 22 }, { levelId: 'sergeant', age: 27 }] };
    assert.match(insigniaHistoryCard(state), /Promotion exams passed/);
    assert.match(insigniaHistoryCard(state), /Unit flashes/);
    assert.ok(peakBadge(state), 'a badge for the stone');
    assert.notEqual(uniformSvg(state), uniformSvg(state, { dress: true }), 'parade dress differs');
  },
  'police and fire medals of their day, in the Crown\'s realms only'() {
    assert.equal(serviceMedal(1900, 'police', 'GB'), null, 'none before 1909');
    assert.match(serviceMedal(1920, 'police', 'GB').name, /King's Police Medal/);
    assert.match(serviceMedal(1945, 'fire', 'GB').name, /King's Police and Fire Services Medal/);
    assert.match(serviceMedal(1990, 'police', 'GB').name, /Queen's Police Medal/);
    assert.match(serviceMedal(2024, 'fire', 'AU').name, /King's Fire Service Medal/);
    assert.equal(serviceMedal(1990, 'police', 'US'), null);
    assert.equal(serviceMedal(1990, 'police', 'IE'), null, 'not the Republic');
  },
  'every volunteer service has its badges, entry ranks bare, each rung its own, drawn as shapes'() {
    setEraYear(PRESENT);
    for (const cc of ['US', 'GB', 'DE', 'AU', 'FR', 'JP']) for (const [id, svc] of Object.entries(SERVICES)) {
      const badges = svc.ranks.map((_, i) => volunteerInsignia(id, i, cc));
      assert.equal(badges[0], '', `${cc} ${id}: the entry rank wears nothing`);
      const worn = badges.filter(Boolean);
      for (const b of worn) assert.deepEqual(glyphLeft(b), [], `${cc} ${id}`);
      assert.equal(new Set(worn).size, worn.length, `${cc} ${id}: each rung its own badge`);
    }
    assert.ok(volunteerInsignia('cert', 2, 'DE').includes('#1d3a8b'), 'THW blue');
    assert.match(volunteerInsignia('police', 3, 'GB'), />SC</, 'Special Constabulary');
    assert.equal(volunteerInsignia('auxiliary', 3, 'GB'), '', 'the RNLI wears no rank');
  },
  'volunteers are honoured for long service, the way their country does it'() {
    const { engine, state } = life('AU', 2000);
    state.emergency.fire = { years: 16, rankIndex: 3 };
    VolunteerHonoursModule.onAgeUp(engine.context());
    assert.ok(state.honors.some((h) => h.name === 'National Medal'), 'Australia: the National Medal at fifteen years');
    const gb = life('GB', 1990);
    gb.state.emergency.police = { years: 10, rankIndex: 1 };
    VolunteerHonoursModule.onAgeUp(gb.engine.context());
    assert.ok(gb.state.honors.some((h) => /Special Constabulary Long Service/.test(h.name)));
  },
  'no two ranks of a service wear the same badge (detectives match their uniformed rank)'() {
    const dupes = [];
    for (const cc of ['US', 'GB', 'DE', 'FR', 'IN', 'JP', 'AU']) {
      for (const p of PROFESSION_LIST) {
        const seen = new Map();
        for (const l of p.levels) {
          const s = jobInsignia({ professionId: p.id, levelId: l.id, title: l.title }, p, cc) ?? '';
          if (!s) continue;
          const prev = seen.get(s);
          const base = (x) => x.replace(/^det([A-Z])/, (q, c) => c.toLowerCase());
          // (The NYPD's bureau chiefs, the Chief of Patrol among them, all wear three stars.)
          const bureau = cc === 'US' && prev?.id === 'chief_cmd2' && l.id === 'chief_cmd3';
          if (prev && !bureau && base(prev.id) !== base(l.id) && (prev.grade ?? 0) < (l.grade ?? 0) && !SAME_BY_DESIGN.test(p.id)) dupes.push(`${cc} ${p.id}: ${prev.id} = ${l.id}`);
          else if (!prev) seen.set(s, l);
        }
      }
    }
    assert.deepEqual(dupes, []);
    assert.notEqual(jobInsignia({ professionId: 'fire', levelId: 'chief_cmd2' }, getProfession('fire'), 'US'), jobInsignia({ professionId: 'fire', levelId: 'chief_cmd3' }, getProfession('fire'), 'US'));
  },
  'women in the police before integration'() {
    life('US', 1940);
    setEraYear(1950);
    try {
      assert.equal(periodTitle('Police Officer', 'female', 'police'), 'Policewoman');
      setEraYear(1895);
      assert.equal(periodTitle('Police Officer', 'female', 'police'), 'Police Matron');
    } finally { setEraYear(PRESENT); }
  },
  'the codex shows the whole ladder; a promotion card carries the new badge'() {
    const { engine, state } = life('GB', 1990);
    state.military.service = { branch: 'army', nation: 'GB', track: 'enlisted', grade: 2, yearsOfService: 6, specialty: 'infantry', joinedAge: 19, ranks: [{ code: 'OR-1' }, { code: 'OR-3' }] };
    const codex = insigniaCodexCard(state);
    assert.match(codex, /Insignia Codex/);
    assert.match(codex, /Officers/);
    assert.match(codex, /OR-3 · now/);
    assert.match(codex, /OR-1 · ✔/);
    assert.match(VIEWS.honors(state), /Insignia Codex/, 'the codex lives under Honours');
    assert.doesNotMatch(VIEWS.military(state), /Insignia Codex/);
    const ctx = engine.context();
    showResult(ctx, { title: 'Promoted', big: 'Corporal', rank: { code: 'OR-4', nation: 'GB', branch: 'army', title: 'Corporal' } });
    const p = state.prompts.find((q) => q.type === 'results.card');
    assert.ok(p, 'a card');
    assert.match(promptModal(p), /result-badge[\s\S]*<svg/);
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
