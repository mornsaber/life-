/**
 * Rank changes the civil uniform, by service, country and era: the NYPD's lieutenants in white
 * shirts and its officers in blue (powder blue 1972–94), the LAPD's one blue for all; the 1900 tunic
 * with its stand collar and the shirt of 2010; Britain's inspector in the peaked cap with a plain
 * black band while the constable wears the helmet, chief officers' silver on the peak and their
 * tunic when constables wear the stab vest; Scotland's chequered cap band; fire helmets by rank.
 *
 *   node tests/rankdress.js
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { rankBand, rankDress } from '../src/ui/RankDress.js';
import { setEraYear, setEraState } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';

const WHITE = '#f4f4f2';
function draw(cc, y, pid, levelId, { agencyId = null, title = null, dress = false } = {}) {
  setCurrentCountry(cc);
  const st = { character: { firstName: 'Sam', lastName: 'Reyes', countryId: cc, gender: 'male', age: 40, birthYear: y - 40, alive: true }, career: { job: { professionId: pid, levelId, title: title ?? PROFESSIONS[pid].levels.find((l) => l.id === levelId)?.title, track: 'line', grade: 5, yearsAtEmployer: 6, employer: { name: `${cc} ${pid}`, size: 'large', agencyId } } }, military: {}, honors: [], world: { year: y } };
  setEraState(st); setEraYear(y);
  try { return uniformSvg(st, { dress }); } finally { setEraYear(null); setCurrentCountry('US'); }
}
const torso = (svg) => /<path d="M40 46 Q60 38 80 46 L82 106 L38 106 Z" fill="([^"]+)"/.exec(svg)?.[1];
const hat = (svg) => svg.slice(svg.indexOf('<g transform="translate(0 -9)">'));

const tests = {
  'rank bands: sergeants, lieutenants and inspectors, captains and superintendents, chiefs'() {
    assert.equal(rankBand('officer', 'police'), 'line');
    assert.equal(rankBand('sergeant', 'police'), 'super');
    assert.equal(rankBand('lieutenant', 'police'), 'lt');
    assert.equal(rankBand('captain', 'police'), 'senior');
    assert.equal(rankBand('deputyChief_insp2', 'police'), 'senior', "the NYPD's inspectors");
    assert.equal(rankBand('chief_cmd2', 'police'), 'chief');
    assert.equal(rankBand('deputyChief', 'police', { cc: 'GB', title: 'Superintendent' }), 'senior', "Britain's superintendent is not a chief officer");
    assert.equal(rankBand('lieutenant', 'police', { cc: 'CA', title: 'Staff Sergeant' }), 'super', "Canada's staff sergeant on the lieutenant's rung");
    assert.equal(rankBand('captain', 'fire'), 'lt');
    assert.equal(rankBand('battalion', 'fire'), 'senior');
    assert.equal(rankBand('supervisor', 'ems'), 'super');
  },
  'NYPD: a lieutenant in a white shirt, an officer in blue (powder blue 1972–94, navy after)'() {
    assert.equal(torso(draw('US', 2010, 'police', 'lieutenant', { agencyId: 'nypd' })), WHITE);
    assert.equal(torso(draw('US', 2010, 'police', 'officer', { agencyId: 'nypd' })), '#1f2a44');
    assert.equal(torso(draw('US', 1985, 'police', 'officer', { agencyId: 'nypd' })), '#a9c4e3');
    assert.notEqual(torso(draw('US', 2010, 'police', 'sergeant', { agencyId: 'nypd' })), WHITE, 'sergeants stay in blue');
    assert.notEqual(torso(draw('US', 2010, 'police', 'lieutenant', { agencyId: 'lapd' })), WHITE, 'the LAPD keeps one blue');
  },
  'command caps: a gold strap from lieutenant, braid from captain, the braided band for chiefs'() {
    const off = hat(draw('US', 1985, 'police', 'officer', { agencyId: 'nypd' }));
    const chief = hat(draw('US', 2010, 'police', 'chief', { agencyId: 'nypd', dress: true }));
    assert.match(off, /data-rank-cap="line"><path d="M48.4 35.6 H71.6" stroke="#141414"/);
    assert.match(chief, /<rect x="48" y="31" width="24" height="5" fill="#d4a017"\/>/);
    assert.equal((chief.match(/stroke-dasharray/g) ?? []).length, 2, 'two rows of oak leaves');
  },
  '1900: the stand-collared tunic; 1935 the open tunic and shirt; 2010 the shirt'() {
    assert.match(draw('US', 1900, 'police', 'officer'), /data-cut="high"/);
    assert.match(draw('US', 1935, 'police', 'captain'), /data-cut="open"><path d="M54.4 42.6 L60 53 L65.6 42.6 Z" fill="#f4f4f2"/);
    assert.match(draw('US', 2010, 'police', 'officer'), /data-cut="shirt"/);
    assert.match(draw('GB', 1920, 'police', 'officer', { title: 'Police Constable' }), /data-cut="high"/);
    assert.match(draw('GB', 1970, 'police', 'officer', { title: 'Police Constable' }), /data-cut="open"><path[^>]*fill="#9fb8d8"/, 'constables in blue shirts before the 1980s');
  },
  'Britain: the inspector in a peaked cap with a black band, the constable in the helmet'() {
    const pc = hat(draw('GB', 1970, 'police', 'officer', { title: 'Police Constable' }));
    const insp = hat(draw('GB', 1970, 'police', 'lieutenant', { title: 'Inspector' }));
    assert.match(pc, /M46 34 Q46 10 60 8/, 'custodian helmet');
    assert.doesNotMatch(pc, /M48 36 Q60 42 72 36/);
    assert.match(insp, /<rect x="48" y="31" width="24" height="5" fill="#141414"\/>/);
    assert.match(draw('GB', 1970, 'police', 'lieutenant', { title: 'Inspector' }), /data-cut="open"><path[^>]*fill="#f4f4f2"/, "the inspector's white shirt");
    const cc = draw('GB', 2015, 'police', 'chief', { title: 'Chief Constable' });
    assert.doesNotMatch(cc, /y="62.2"[^>]*>POLICE</, 'a chief constable in the tunic, not the stab vest');
    assert.match(draw('GB', 2015, 'police', 'officer', { title: 'Police Constable' }), /y="62.2"[^>]*>POLICE</, 'the constable in the vest');
    assert.match(hat(cc), /stroke="#c9ced6"[^>]*stroke-dasharray/, 'silver leaves on the peak');
  },
  'Scotland: peaked caps with the Sillitoe chequer from 1932'() {
    const rd = rankDress({ cc: 'GB', y: 1960, key: 'police', levelId: 'officer', title: 'Police Constable', scottish: true });
    assert.equal(rd.chequer, true); assert.equal(rd.peaked, true);
    assert.equal(rankDress({ cc: 'GB', y: 1925, key: 'police', levelId: 'officer', scottish: true }).chequer, false);
  },
  'fire helmets: black firefighter, red company officer, white chief; FDNY officers black with a white front'() {
    const shell = (svg) => /fill="([^"]+)" data-rank-helmet/.exec(svg)?.[1];
    assert.equal(shell(draw('US', 2010, 'fire', 'firefighter')), '#1a1a1a');
    assert.equal(shell(draw('US', 2010, 'fire', 'captain')), '#b3202a');
    assert.equal(shell(draw('US', 2010, 'fire', 'captain', { agencyId: 'fdny' })), '#1a1a1a');
    assert.equal(shell(draw('US', 1920, 'fire', 'captain')), '#1a1a1a', 'red officers\u2019 helmets came later');
    const gb = draw('GB', 1995, 'fire', 'captain', { title: 'Station Officer' });
    assert.equal(shell(gb), WHITE, 'a British station officer\u2019s white helmet');
    assert.match(gb, /M41.3 27.4 Q60 24.6 78.7 27.4/, 'with its black band');
  },
  'corrections and EMS: lieutenants and supervisors in white'() {
    assert.equal(torso(draw('US', 2010, 'corrections', 'lieutenant')), WHITE);
    assert.notEqual(torso(draw('US', 2010, 'corrections', 'officer')), WHITE);
    assert.equal(torso(draw('US', 2010, 'ems', 'supervisor')), WHITE);
    assert.notEqual(torso(draw('US', 2010, 'sheriff', 'lieutenant')), WHITE, 'sheriffs keep the tan');
  },
  'Germany: the cap cord silver for the upper service, gold for the senior'() {
    assert.equal(rankDress({ cc: 'DE', y: 2010, key: 'statePolice', levelId: 'trooper' }).strap, '#141414');
    assert.equal(rankDress({ cc: 'DE', y: 2010, key: 'statePolice', levelId: 'lieutenant' }).strap, '#c9ced6');
    assert.equal(rankDress({ cc: 'DE', y: 2010, key: 'statePolice', levelId: 'major' }).strap, '#d4a017');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 12).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} rank-dress test(s) failed`); process.exit(1); }
