/**
 * Ranks and orders of their day: every armed force in its own rank words (RankFamilies.js), Ottoman,
 * Egyptian and Imperial Iranian ranks before their reforms, and orders by regime (PeriodOrders.js).
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { FORCES } from '../src/modules/world/NationalForces.js';
import { genericForces } from '../src/modules/world/RankFamilies.js';
import { setEraYear, periodRank } from '../src/modules/world/Eras.js';
import { ordersAt } from '../src/modules/world/HonoursOfTheDay.js';

const names = (o) => (o ? o.ladder.tiers.map((t) => (typeof t.name === 'string' ? t.name : t.name.male)).join('; ') : '');

const tests = {
  'every sovereign force with an army has its own ranks, nine enlisted and ten officer grades'() {
    // Left generic: places with no armed forces of their own (territories, microstates) and a few not yet written.
    const allowed = new Set(['ET', 'SO', 'KH', 'MM', 'CR', 'LR', 'MH', 'PA', 'AD', 'IS', 'LI', 'SM', 'AZ', 'GE', 'TM', 'ER', 'SR', 'FM', 'LA', 'MN', 'PW', 'VA',
      // Bangladesh's officers' ranks are the English ones the generic table uses (Brigadier General included).
      'BD']);
    const left = genericForces(FORCES).filter((cc) => !allowed.has(cc) && FORCES[cc]?.sovereign !== false && cc.length === 2);
    const territories = left.filter((cc) => !['HK', 'MO', 'FO', 'GL', 'KY', 'PR', 'AS', 'AW', 'CK', 'CW', 'EH', 'GF', 'GP', 'GU', 'MP', 'MQ', 'NC', 'PF', 'RE', 'SX', 'VI', 'YT', 'AQ', 'AX', 'BL', 'BQ', 'BV', 'CC', 'CX', 'GS', 'HM', 'IO', 'MF', 'NF', 'NU', 'PM', 'PN', 'SJ', 'TF', 'TK', 'UM', 'WF', 'XF', 'XQ', 'XS'].includes(cc));
    assert.deepEqual(territories, [], `still generic: ${territories.join(' ')}`);
    for (const [cc, f] of Object.entries(FORCES)) {
      for (const [b, t] of Object.entries(f.branches ?? {})) {
        if (!t?.enlisted?.length || !t?.officer?.length) continue;
        assert.ok(t.enlisted.length >= 9 && t.officer.length >= 10, `${cc} ${b}: ${t.enlisted.length}/${t.officer.length}`);
      }
    }
    assert.equal(FORCES.TR.branches.army.officer[4], 'Yarbay');
    assert.equal(FORCES.PL.branches.navy.officer[5], 'Komandor');
    assert.equal(FORCES.SA.branches.army.officer[3], 'Ra\'id (Major)');
    assert.equal(FORCES.SN.branches.army.enlisted[4], 'Sergent');
    assert.equal(FORCES.PK.branches.army.enlisted[4], 'Naib Subedar');
    assert.equal(FORCES.PK.branches.airforce.officer[3], 'Squadron Leader');
  },
  'Ottoman, royal Egyptian and Imperial Iranian ranks before their reforms'() {
    const at = (cc, y, i) => { setEraYear(y); return periodRank(cc, 'army', 'officer', i, FORCES[cc].branches.army.officer[i]); };
    assert.equal(at('TR', 1920, 5), 'Miralay');
    assert.equal(at('TR', 1950, 5), 'Albay');
    // Royal Egypt: a Sagh was a major, a Bimbashi (Nasser in 1952) a lieutenant-colonel, a Miralai a brigadier.
    assert.equal(at('EG', 1940, 3), 'Sagh');
    assert.equal(at('EG', 1940, 4), 'Bimbashi');
    assert.equal(at('EG', 1940, 6), 'Miralai');
    assert.notEqual(at('EG', 1940, 6), at('EG', 1940, 7));
    assert.equal(at('IR', 1970, 9), 'Arteshbod');
    assert.match(at('IR', 1990, 9), /^Sepahbod/);
    setEraYear(null);
  },
  'Ukraine kept the Soviet ranks until its reforms; the navies\' flag ranks match the armies\''() {
    const at = (cc, b, t, y, i) => { setEraYear(y); return periodRank(cc, b, t, i, FORCES[cc].branches[b][t][i]); };
    assert.equal(at('UA', 'army', 'officer', 2005, 6), 'General-maior');
    assert.equal(at('UA', 'army', 'officer', 2005, 9), 'General armii Ukrainy');
    assert.equal(at('UA', 'army', 'enlisted', 2005, 6), 'Praporshchyk');
    assert.equal(at('UA', 'army', 'officer', 2022, 6), 'Brygadnyi general');
    assert.equal(at('UA', 'navy', 'officer', 2010, 6), 'Kontr-admiral');
    assert.equal(at('UA', 'navy', 'officer', 2022, 6), 'Komodor');
    // Iran: the naval Sarvan is a lieutenant; grade for grade with the army's Sartips and Sepahbod.
    assert.match(at('IR', 'navy', 'officer', 1990, 2), /^Navsarvan \(Lieutenant\)/);
    assert.match(at('IR', 'navy', 'officer', 1990, 9), /^Daryabod/);
    assert.equal(at('IR', 'navy', 'officer', 1970, 9), 'Daryasalar');
    // Vietnam: Thượng tá below Đại tá, glossed so.
    assert.match(at('VN', 'army', 'officer', 2020, 5), /Thượng tá \(Colonel\)/);
    assert.match(at('VN', 'army', 'officer', 2020, 6), /Đại tá \(Senior Colonel\)/);
    assert.equal(at('AR', 'army', 'enlisted', 1980, 0), 'Soldado conscripto');
    setEraYear(null);
  },
  'orders of the regime of the day'() {
    assert.match(names(ordersAt('RU', 1880)), /St\. Anna/);
    assert.equal(ordersAt('RU', 1925), null, 'between the revolution and the first Soviet order');
    assert.match(names(ordersAt('RU', 1960)), /Order of Lenin/);
    assert.doesNotMatch(names(ordersAt('RU', 1960)), /Friendship of Peoples|St\. Andrew/);
    assert.match(names(ordersAt('RU', 2000)), /St\. Andrew/);
    assert.match(names(ordersAt('TR', 1900)), /Medjidie/);
    assert.equal(ordersAt('TR', 1960), null, 'the Republic gave no orders until 1988');
    assert.match(names(ordersAt('AT', 1900)), /Franz Joseph/);
    assert.match(names(ordersAt('PL', 1970)), /Builders of People's Poland/);
    assert.doesNotMatch(names(ordersAt('PL', 1970)), /White Eagle/);
    assert.match(names(ordersAt('IR', 1950)), /Homayoun/);
    assert.match(names(ordersAt('HR', 1970)), /Yugoslav Star/);
    assert.doesNotMatch(names(ordersAt('CN', 1970)), /Medal of the Republic/);
  },
  'Japanese women: the Precious Crown until 2003'() {
    const woman = { character: { gender: 'female', countryId: 'JP' } };
    assert.match(ordersAt('JP', 1980, woman).ladder.order, /Precious Crown/);
    assert.match(ordersAt('JP', 2010, woman).ladder.order, /Rising Sun/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} ranks/orders test(s) failed`); process.exit(1); }
