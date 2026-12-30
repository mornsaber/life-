/**
 * Volunteer emergency services' uniforms by era, country and organisation, and each service's own
 * badge: the red bib shirt then rubber turnout coat then bunker gear, officers' white shirts; the
 * Star of Life only from 1973; CAP in khaki then Air Force blue; the RNLI's cork, kapok and
 * inflatable lifejackets; the AFS and NFS; the Special Constable's armband then "SC"; the
 * Feuerwehr's Land colours; THW; CFA and RFS; the shōbōdan's snow crystal.
 *
 *   node tests/volunteerdress.js
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { uniformSvg } from '../src/ui/Uniform.js';
import { volunteerDress, volunteerEmblem, companyNumber, EMBLEMS } from '../src/ui/VolunteerDress.js';
import { setEraYear, setEraState } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { SERVICES } from '../src/modules/emergency/EmergencyEngine.js';

function st(cc, y, { region = null, gender = 'male', emergency = {} } = {}) {
  return { character: { firstName: 'Sam', lastName: 'Reyes', countryId: cc, gender, age: 40, birthYear: y - 40, alive: true, regionId: region }, career: {}, military: {}, honors: [], world: { year: y }, emergency };
}
function dress(svc, cc, y, rankIndex, opts = {}) {
  setCurrentCountry(cc);
  const s = st(cc, y, opts);
  setEraState(s); setEraYear(y);
  try {
    const top = SERVICES[svc].ranks.length - 1;
    return { o: volunteerDress(s, { serviceId: svc, rankIndex, top }, y), svg: uniformSvg(s, { volunteer: { serviceId: svc, rankIndex, top }, small: true }), s };
  } finally { setEraYear(null); setCurrentCountry('US'); }
}

const tests = {
  'American volunteer fire: bib shirt, rubber coat, bunker gear; officers in white shirts'() {
    const old = dress('fire', 'US', 1860, 1, { emergency: { fire: { rankIndex: 1, unit: 'Hope Hose Company No. 3' } } });
    assert.equal(old.o.coat, '#b3202a');
    assert.match(old.o.over, /HOSE CO 3/, 'the belt names the company');
    assert.match(old.o.emblem.label, /Helmet front, company 3/, 'no Maltese cross badge before the 1870s');
    assert.match(dress('fire', 'US', 1930, 1).o.note, /rubber turnout coat/);
    assert.match(dress('fire', 'US', 1985, 1).o.note, /Nomex/);
    const lt = dress('fire', 'US', 1980, 4);
    assert.equal(lt.o.coat, '#f4f4f2', 'the lieutenant\'s white shirt');
    assert.notEqual(dress('fire', 'US', 1980, 2).o.coat, '#f4f4f2', 'firefighters are not in white');
    assert.match(lt.svg, /<svg/);
  },
  'ambulance squads: white with a red cross, the Star of Life only from 1973'() {
    assert.match(dress('ambulance', 'US', 1960, 2).o.emblem.label, /red cross/);
    assert.match(dress('ambulance', 'US', 1972, 2).o.emblem.label, /red cross/);
    assert.match(dress('ambulance', 'US', 1980, 2).o.emblem.label, /Star of Life/);
    assert.equal(dress('ambulance', 'US', 1960, 2).o.coat, '#f6f6f4');
  },
  'CAP, the Coast Guard Auxiliary, the Red Cross'() {
    assert.match(dress('cap', 'US', 1943, 2).o.note, /khaki/);
    assert.match(dress('cap', 'US', 1995, 4).o.note, /grey epaulettes/);
    assert.match(dress('auxiliary', 'US', 2010, 2).o.note, /Operational Dress/);
    assert.match(dress('redcross', 'US', 1950, 0, { gender: 'female' }).o.note, /Gray Lady/);
    assert.match(dress('redcross', 'US', 1943, 1).o.note, /Motor Corps/);
  },
  'Britain: RNLI lifejackets by period, St John, Specials, AFS and NFS'() {
    assert.match(dress('auxiliary', 'GB', 1880, 1, { region: 'cornwall' }).o.note, /cork/);
    assert.match(dress('auxiliary', 'GB', 1950, 1, { region: 'cornwall' }).o.note, /kapok/);
    assert.match(dress('auxiliary', 'GB', 2005, 1, { region: 'cornwall' }).o.note, /inflatable/);
    assert.equal(dress('auxiliary', 'GB', 1950, 1, { region: 'cornwall' }).o.emblem.label, 'The RNLI flag');
    assert.match(dress('ambulance', 'GB', 1950, 2).o.emblem.label, /eight-pointed/);
    assert.match(dress('police', 'GB', 1916, 1).o.note, /armband/);
    assert.match(dress('police', 'GB', 1960, 2).o.note, /"SC"/);
    assert.match(dress('fire', 'GB', 1940, 1).o.emblem.label, /AFS/);
    assert.match(dress('fire', 'GB', 1944, 1).o.emblem.label, /NFS/);
  },
  'Germany, Australia, Japan'() {
    assert.match(dress('fire', 'DE', 1990, 2, { region: 'munich' }).o.emblem.label, /Land/);
    assert.match(dress('cert', 'DE', 1990, 1, { region: 'munich' }).o.emblem.label, /THW/);
    assert.match(dress('fire', 'AU', 2010, 1, { region: 'melbourne' }).o.emblem.label, /CFA/);
    assert.match(dress('fire', 'AU', 2010, 1, { region: 'dubbo' }).o.emblem.label, /Rural Fire Service/);
    assert.doesNotMatch(dress('fire', 'AU', 1990, 1, { region: 'dubbo' }).o.emblem.label, /Rural Fire Service/, 'the RFS from 1997');
    assert.match(dress('fire', 'JP', 1990, 1).o.emblem.label, /snow crystal/);
    assert.match(dress('fire', 'JP', 1850, 1).o.note, /Edo/);
  },
  'every service draws in every era, with a badge, and the card emblem'() {
    for (const svc of Object.keys(SERVICES)) {
      for (const cc of ['US', 'GB', 'DE', 'AU', 'JP', 'FR']) {
        for (const y of [1880, 1945, 1975, 2020]) {
          const { o, svg } = dress(svc, cc, y, 1);
          assert.ok(o.coat && o.legs && o.note, `${svc} ${cc} ${y}`);
          assert.ok(!/NaN|undefined/.test(svg), `${svc} ${cc} ${y} clean`);
        }
      }
    }
    setEraYear(2000);
    const e = volunteerEmblem(st('US', 2000, { emergency: { fire: { rankIndex: 1, unit: 'Engine Company 7' } } }), 'fire', 1);
    setEraYear(null);
    assert.match(e.svg, /vol-emblem/);
    assert.equal(companyNumber('Tercera Compañía de Bomberos de Valparaíso'), 3);
    assert.equal(companyNumber('Hope Hose Company No. 12'), 12);
    assert.ok(EMBLEMS.starOfLife().includes('rotate(60'));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 12).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} volunteer-dress test(s) failed`); process.exit(1); }
