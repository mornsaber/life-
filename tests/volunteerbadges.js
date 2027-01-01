/**
 * Volunteer emergency services' badges to the paid services' standard: struck metal (shaded), the
 * rank on the badge, the number and the town; placed on the uniform (breast, cap, sleeve patch), in
 * the card and on the résumé; the dress uniform for parades.
 *
 *   node tests/volunteerbadges.js
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { volunteerDress, volunteerBadgeOf } from '../src/ui/VolunteerDress.js';
import { companyCross, badgeWord, townOfUnit, bugleDevice } from '../src/ui/VolunteerBadges.js';
import { volunteerInsignia } from '../src/ui/Insignia.js';
import { volunteerDressHead, volunteerDressFold } from '../src/ui/views/VolunteerBadgeCard.js';
import { setEraYear, setEraState } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { SERVICES } from '../src/modules/emergency/EmergencyEngine.js';

const st = (cc, y, region, emergency = {}, gender = 'male') => ({ character: { firstName: 'Sam', lastName: 'Reyes', countryId: cc, gender, age: 40, birthYear: y - 40, alive: true, regionId: region }, career: {}, military: {}, honors: [], world: { year: y }, emergency, prompts: [] });
function at(cc, y, region, fn, emergency, gender) {
  setCurrentCountry(cc);
  const s = st(cc, y, region, emergency, gender);
  setEraState(s); setEraYear(y);
  try { return fn(s); } finally { setEraYear(null); setEraState(null); setCurrentCountry('US'); }
}
const top = (svc) => SERVICES[svc].ranks.length - 1;

const tests = {
  'an American volunteer company\'s Maltese cross: metal shading, the rank, the number, the town; gold from lieutenant'() {
    const unit = 'Station 3 — Cedar Falls Volunteer Fire Company';
    const ff = at('US', 1995, 'smalltown', (s) => volunteerBadgeOf(s, 'fire', 1, top('fire')), { fire: { rankIndex: 1, unit, joinedAge: 22 } });
    const lt = at('US', 1995, 'smalltown', (s) => volunteerBadgeOf(s, 'fire', 4, top('fire')), { fire: { rankIndex: 4, unit, joinedAge: 22 } });
    assert.match(ff.svg, /class="sh"/, 'shaded as struck metal');
    assert.match(ff.svg, /FIREFIGHTER I/);
    assert.match(ff.svg, /CEDAR FALLS V\.F\.D\./, 'the town on the scroll');
    assert.match(ff.label, /Silver Maltese cross, company 3, No\. \d+/);
    assert.match(lt.label, /^Gold/);
    assert.match(lt.svg, /LIEUTENANT/);
    assert.equal(townOfUnit(unit), 'Cedar Falls');
    assert.ok(bugleDevice(2, 20, 20, '#fff').split('<path').length === 3, 'a captain\'s two bugles');
    assert.doesNotMatch(companyCross({ rank: 'CHIEF', n: 1 }), /No\./, 'no number for the chief');
  },
  'by era: the parade shield before 1870, the red cross before the Star of Life'() {
    const old = at('US', 1860, 'smalltown', (s) => volunteerBadgeOf(s, 'fire', 1, top('fire')), { fire: { rankIndex: 1, unit: 'Cedar Falls Hose Company No. 3' } });
    assert.match(old.label, /parade shield, No\. 3/);
    const sq65 = at('US', 1965, 'smalltown', (s) => volunteerBadgeOf(s, 'ambulance', 2, top('ambulance')));
    const sq95 = at('US', 1995, 'smalltown', (s) => volunteerBadgeOf(s, 'ambulance', 2, top('ambulance')));
    assert.match(sq65.label, /red cross/);
    assert.match(sq95.label, /Star of Life/);
    assert.equal(at('US', 1995, 'smalltown', (s) => volunteerBadgeOf(s, 'police', 1, top('police'))).label.startsWith('Silver reserve shield'), true);
  },
  'Britain, Germany, Australia: their own badges'() {
    assert.match(at('GB', 1975, 'kendal', (s) => volunteerBadgeOf(s, 'police', 1, top('police'))).label, /Special Constabulary's cap badge/);
    assert.match(at('GB', 1915, 'kendal', (s) => volunteerBadgeOf(s, 'police', 1, top('police'))).label, /SC lapel/);
    assert.match(at('GB', 2010, 'cornwall', (s) => volunteerBadgeOf(s, 'auxiliary', 2, top('auxiliary')), { auxiliary: { rankIndex: 2, unit: 'Falmouth Lifeboat Station (RNLI)' } }).label, /RNLI crew badge, Falmouth \(Helm\)/);
    assert.match(at('GB', 1960, 'kendal', (s) => volunteerBadgeOf(s, 'ambulance', 1, top('ambulance'))).label, /St John cap badge/);
    assert.match(at('GB', 1941, 'kendal', (s) => volunteerBadgeOf(s, 'cert', 1, top('cert'))).label, /ARP/);
    assert.match(at('DE', 1995, 'munich', (s) => volunteerBadgeOf(s, 'fire', 2, top('fire'))).label, /Ärmelabzeichen/);
    assert.match(at('DE', 2010, 'munich', (s) => volunteerBadgeOf(s, 'cert', 1, top('cert'))).label, /THW/);
    assert.match(at('AU', 2010, 'melbourne', (s) => volunteerBadgeOf(s, 'fire', 1, top('fire'))).label, /CFA/);
    assert.match(at('AU', 2010, 'melbourne', (s) => volunteerBadgeOf(s, 'cert', 1, top('cert'))).label, /SES/);
  },
  'worn on the uniform: the breast badge, the cap badge, the sleeve patch'() {
    const lt = at('US', 1995, 'smalltown', (s) => volunteerDress(s, { serviceId: 'fire', rankIndex: 4, top: 6, title: 'Lieutenant' }, 1995));
    assert.match(lt.over, /data-vol-badge="breast"/);
    assert.match(lt.over, /data-vol-patch/);
    assert.doesNotMatch(lt.over, /data-vol-breast/, 'the plain emblem gives way to the badge');
    const sc = at('GB', 1975, 'kendal', (s) => volunteerDress(s, { serviceId: 'police', rankIndex: 1, top: 6 }, 1975));
    assert.match(sc.hat, /data-vol-badge="cap"/);
    const ff = at('DE', 1995, 'munich', (s) => volunteerDress(s, { serviceId: 'fire', rankIndex: 4, top: 6 }, 1995));
    assert.match(ff.over, /data-vol-patch/);
    // A SAR team leader's rank tab on the chest of the jacket.
    assert.match(at('US', 2000, 'smalltown', (s) => uniformSvg(s, { volunteer: { serviceId: 'sar', rankIndex: 3, top: 6 } })), /data-vol-rank="chest"/);
  },
  'rank insignia by title: the Feuerwehr, the Specials, St John\'s Brigade, the RNLI'() {
    setEraYear(1995);
    try {
      assert.notEqual(volunteerInsignia('fire', 4, 'DE', 'Löschmeister'), volunteerInsignia('fire', 5, 'DE', 'Brandmeister'));
      assert.equal(volunteerInsignia('fire', 0, 'DE', 'Feuerwehrmann-Anwärter'), '');
      assert.match(volunteerInsignia('fire', 4, 'AT', 'Löschmeister'), /data-worn="collar"/, 'Austria\'s on the collar');
      assert.notEqual(volunteerInsignia('police', 4, 'GB', 'Sub-Divisional Officer'), volunteerInsignia('police', 5, 'GB', 'Divisional Officer'));
      assert.match(volunteerInsignia('auxiliary', 3, 'GB', 'Coxswain'), /data-worn="helmet"/);
    } finally { setEraYear(null); }
    setEraYear(1960);
    try { assert.notEqual(volunteerInsignia('ambulance', 2, 'GB', 'Corporal'), volunteerInsignia('ambulance', 3, 'GB', 'Sergeant')); } finally { setEraYear(null); }
    assert.equal(badgeWord('Driver/Operator'), 'DRIVER');
    assert.equal(badgeWord('Senior Reserve Officer'), 'SR. OFFICER');
  },
  'the dress uniform for parades and funerals, and the card'() {
    const card = at('US', 1995, 'smalltown', (s) => {
      const svc = SERVICES.fire; const m = { rankIndex: 5, unit: 'Cedar Falls Volunteer Fire Department', joinedAge: 22 };
      s.emergency.fire = m;
      return { head: volunteerDressHead(s, svc, m), fold: volunteerDressFold(s, svc, m), dress: volunteerDress(s, { serviceId: 'fire', rankIndex: 5, top: 6, dress: true }, 1995) };
    });
    assert.match(card.dress.note, /Class A/);
    assert.match(card.head, /breast-badge/);
    assert.match(card.head, /CAPTAIN/);
    assert.match(card.fold, /On parade/);
    assert.match(at('DE', 1995, 'munich', (s) => volunteerDress(s, { serviceId: 'fire', rankIndex: 2, top: 6, dress: true }, 1995)).note, /Dienstuniform/);
    assert.equal(at('US', 1995, 'smalltown', (s) => volunteerDress(s, { serviceId: 'fire', rankIndex: 1, top: 6, dress: true }, 1995)).skirt, false);
    assert.equal(at('US', 1980, 'smalltown', (s) => volunteerDress(s, { serviceId: 'fire', rankIndex: 1, top: 6, dress: true }, 1980), {}, 'female').skirt, true, 'the women\'s Class A skirt of its day');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 12).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} volunteer-badge test(s) failed`); process.exit(1); }
