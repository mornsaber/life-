/**
 * Breast badges (ui/Badges.js via Insignia.serviceBadge): the city police shield (silver for
 * officers, gold from sergeant and for detectives), the sheriff's star, the fire service's Maltese
 * cross, the EMS Star of Life, the Brunswick star helmet plate, the Garda and continental cap badges;
 * numbers that stay with the job; the period before each.
 *
 *   node tests/badges.js
 */
import assert from 'node:assert/strict';
import { serviceBadge } from '../src/ui/Insignia.js';
import { setEraYear } from '../src/modules/world/Eras.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';

const badge = (pid, levelId, cc = 'US', y = 1990, extra = {}) => {
  setEraYear(y);
  const p = PROFESSIONS[pid];
  const l = p.levels.find((x) => x.id === levelId);
  return serviceBadge({ professionId: pid, levelId, track: l?.track, employer: { name: 'Metro City Police Department' }, startAge: 23, ...extra }, p, cc);
};

const tests = {
  'police: silver shield for officers, gold for sergeants and detectives, a number that stays'() {
    const off = badge('police', 'officer');
    assert.match(off.label, /Silver shield, No\. \d+/);
    assert.match(off.svg, /POLICE/);
    const det = badge('police', 'detective');
    assert.match(det.label, /^Gold detective's shield/);
    assert.match(badge('police', 'sergeant').svg, /SERGEANT/);
    assert.match(badge('police', 'sergeant').label, /^Gold/);
    assert.equal(badge('police', 'officer').label, badge('police', 'officer', 'US', 1995).label, 'the same number every year');
    assert.notEqual(badge('police', 'officer').label, badge('police', 'officer', 'US', 1990, { startAge: 31 }).label, 'another officer, another number');
    assert.ok(!/No\./.test(badge('police', 'chief').label), 'the chief\'s shield has no number');
  },
  'sheriffs wear the star, firefighters the Maltese cross, EMS the Star of Life'() {
    assert.match(badge('sheriff', 'deputy').label, /sheriff's star/i);
    assert.match(badge('fire', 'firefighter').label, /Silver Maltese cross/);
    assert.match(badge('fire', 'captain').label, /Gold Maltese cross/);
    assert.match(badge('ems', 'paramedic').label, /Star of Life/);
    assert.equal(badge('ems', 'paramedic', 'US', 1965), null, 'no Star of Life before 1973');
  },
  'Canadian paramedics: the service badge, no American rank word, device or number'() {
    for (const id of ['emt', 'paramedic', 'supervisor', 'captain', 'deputy', 'chief_cmd2', 'chief']) {
      const b = badge('ems', id, 'CA', 2010);
      assert.match(b.label, /paramedic service badge/, id);
      assert.doesNotMatch(b.label, /No\. \d/, id);
      assert.doesNotMatch(b.svg, /CAPTAIN|CHIEF|DEPUTY|EMT|SUPERVISOR/, id);
    }
    assert.match(badge('ems', 'chief', 'CA', 2010).label, /^Gold/);
    assert.match(badge('ems', 'paramedic', 'CA', 1985).label, /ambulance service badge/);
  },
  'abroad and in the past'() {
    assert.match(badge('police', 'officer', 'GB').label, /Brunswick star and crown/);
    assert.match(badge('police', 'officer', 'IE', 1990).label, /Garda/);
    assert.match(badge('police', 'officer', 'IE', 1910).label, /Brunswick/, 'the RIC before 1922');
    assert.match(badge('police', 'officer', 'DE', 1930).svg, /POLIZEI/, 'the plain police star before the Polizeistern');
    assert.match(badge('police', 'officer', 'US', 1885).label, /Patrolman's star/);
    assert.match(badge('fire', 'firefighter', 'US', 1860).label, /helmet front/);
    assert.match(badge('police', 'officer', 'GB', 1850).label, /Collar number/);
    const n1 = badge('police', 'officer', 'GB', 1850).svg;
    assert.equal(n1, badge('police', 'officer', 'GB', 1855).svg, 'the collar number stays the same');
  },
  'numbers run by seniority, at every rank but the top chairs'() {
    const n = (years, lvl = 'officer') => Number(badge('police', lvl, 'US', 1990, { yearsAtEmployer: years, yearsInLevel: years, employer: { name: 'Metro City Police Department', size: 'large' } }).label.match(/No\. (\d+)/)?.[1]);
    assert.ok(n(0) > n(10) && n(10) > n(25), `a recruit's number is high, a veteran's low (${n(0)}, ${n(10)}, ${n(25)})`);
    assert.ok(n(0, 'sergeant') < n(0), 'sergeants have their own, smaller series');
    for (const lvl of ['lieutenant', 'captain']) assert.match(badge('police', lvl).label, /No\. \d+/, `${lvl}: numbered among the command officers`);
    for (const lvl of ['deputyChief', 'chief']) assert.ok(!/No\./.test(badge('police', lvl).label), `${lvl}: the top chairs carry rank, no number`);
    assert.match(badge('police', 'captain').svg, /<rect[^>]+height="5.2"/, 'a captain\'s bars on the seal');
    assert.match(badge('fire', 'captain').label, /No\. \d+/, 'a fire captain\'s badge is numbered');
    assert.ok(!/No\./.test(badge('fire', 'chief').label), 'the fire chief\'s is not');
  },
  'continental police: the Polizeistern, the RF wreath, the gendarmes\' grenade, the Italian eagle, each from its year'() {
    assert.match(badge('police', 'officer', 'DE', 1990).label, /Polizeistern/);
    assert.doesNotMatch(badge('police', 'officer', 'DE', 1930).label, /Polizeistern/, 'the star is post-war');
    assert.match(badge('statePolice', 'trooper', 'FR', 1990).label, /Police nationale/);
    assert.doesNotMatch(badge('statePolice', 'trooper', 'FR', 1950).label, /RF/, 'the Police nationale dates from 1966');
    assert.match(badge('gendarmerie', PROFESSIONS.gendarmerie.levels[0].id, 'FR', 1990).label, /flaming grenade/);
    assert.match(badge('statePolice', 'trooper', 'IT', 1990).label, /Polizia di Stato/);
    assert.doesNotMatch(badge('statePolice', 'trooper', 'IT', 1970).label, /Polizia di Stato/, 'reformed in 1981');
  },
  'nothing for jobs that carry no badge'() {
    assert.equal(badge('policeStaff', 'clerk'), null);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
