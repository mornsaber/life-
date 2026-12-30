/**
 * The United States Marine Corps, beyond its branch table (MilitaryEngine.js BRANCHES.marines):
 * who it took and where it trained them, year by year, and where it went in peacetime.
 *
 *  - Founded as the Continental Marines in 1775 (disbanded 1783), re-established in 1798.
 *  - No Black Marines until June 1942: recruits then trained apart at Montford Point, North
 *    Carolina, until the Corps integrated in 1949; the first Black officer was commissioned in
 *    November 1945.
 *  - Women: the Marine Corps Reserve (Female) of 1918–19, the Women's Reserve from 1943, Women
 *    Marines from 1948 (WomensServices.js); women recruits trained at Parris Island from 1949, and
 *    at San Diego from 2021. Combat arms opened in 2016 (WomenRoles.js).
 *  - Recruits: at the Navy yards' Marine barracks, then recruit depots (1911), Port Royal/Parris
 *    Island for the East from 1915, San Diego for the West from 1923 (Mare Island before it).
 *  - Officers: the School of Application, then the Basic School at Quantico (from 1917, Quantico
 *    from 1918 on), Officer Candidates School there from 1941 (the Platoon Leaders Class from 1935).
 */
import { getEraState, yearNow } from '../world/Eras.js';
import { ancestryOf } from '../people/Ancestry.js';
import { REGIONS } from '../life/Regions.js';

/** States that recruit to the western depot (San Diego, Mare Island before 1923): west of the Mississippi. */
const WESTERN = new Set(['WA', 'OR', 'CA', 'NV', 'ID', 'MT', 'WY', 'UT', 'AZ', 'NM', 'CO', 'ND', 'SD', 'NE', 'KS', 'OK', 'TX', 'MN', 'IA', 'MO', 'AR', 'LA', 'AK', 'HI']);
const western = (state) => WESTERN.has(REGIONS[state?.character?.regionId]?.state ?? '');
const blackAmerican = (state) => { try { return ancestryOf(state) === 'black'; } catch { return false; } };
const usMarine = (state, branchId) => branchId === 'marines' && (state.character.countryId ?? 'US') === 'US';

/** Why the Marine Corps won't take you this year (null if it will). */
export function marineBar(state, branchId, track) {
  if (!usMarine(state, branchId)) return null;
  const y = yearNow(state);
  if (!blackAmerican(state)) return null;
  if (y < 1942) return 'The Marine Corps takes no Black recruits (the first enlist at Montford Point in 1942)';
  if (track !== 'enlisted' && y < 1946) return 'The Marine Corps has commissioned no Black officer yet (Frederick Branch, November 1945)';
  return null;
}

/** Where a new US Marine trained, for the year, coast, sex and (until 1949) race. Null: the branch's own words. */
export function marineSchool(svc, state = getEraState()) {
  if (!state || svc.branch !== 'marines' || svc.nation || svc.direct) return null;
  const y = yearNow(state);
  if (svc.track === 'officer') {
    if (y < 1891) return 'a commission from the Naval Academy';
    if (y < 1917) return 'the Marine Officers\' School of Application';
    if (y < 1935) return 'the Basic School';
    if (y < 1941) return 'the Platoon Leaders Class and the Basic School at Quantico';
    return 'Officer Candidates School and The Basic School at Quantico';
  }
  if (svc.track !== 'enlisted') return null;
  if (svc.female) {
    if (y < 1943) return 'enrolment at Headquarters Marine Corps (clerical duty; no recruit training)';
    if (y < 1949) return 'the Women\'s Reserve schools at Camp Lejeune';
    if (y >= 2021 && western(state)) return 'Recruit Training at MCRD San Diego';
    return 'Recruit Training at Parris Island (4th Recruit Training Battalion)';
  }
  if (y >= 1942 && y < 1949 && blackAmerican(state)) return 'recruit training at Camp Montford Point, North Carolina';
  if (y < 1911) return 'recruit instruction at a Navy yard\'s Marine barracks';
  if (y < 1915) return western(state) ? 'the recruit depot at Mare Island' : 'the recruit depot at Norfolk';
  if (y < 1923) return western(state) ? 'the recruit depot at Mare Island' : y < 1919 ? 'the recruit depot at Port Royal (Parris Island)' : 'Recruit Training at Parris Island';
  if (western(state)) return y < 1948 ? 'Recruit Training at the Recruit Depot, San Diego' : 'Recruit Training at MCRD San Diego';
  return y < 1946 ? 'Recruit Training at Parris Island' : 'Recruit Training at MCRD Parris Island';
}

/**
 * Where the Corps sent its Marines in peacetime, by era (the wars are Campaigns.js): ships'
 * detachments, the Banana Wars and the China Marines; Mediterranean floats; the Unit Deployment
 * Program to Okinawa (from 1977) and the Marine Rotational Force in Darwin (from 2012).
 */
const PEACETIME = [
  [1898, ['aboard ship with the Mediterranean Squadron', 'aboard ship with the West India Squadron (anti-piracy patrol)', 'aboard ship with the Brazil Squadron', 'aboard ship with the Asiatic Squadron']],
  [1912, ['the Philippines', 'the Legation Guard, Peking', 'Cuba (the occupation)', 'Panama (the canal guard)']],
  [1934, ['Nicaragua (the Guardia Nacional)', 'Haiti (the Gendarmerie d\'Haïti)', 'the Dominican Republic (the occupation)', 'the Legation Guard, Peking', 'the 4th Marines, Shanghai']],
  [1941, ['the 4th Marines, Shanghai', 'the Legation Guard, Peking', 'Guantánamo Bay, Cuba', 'Marine Barracks Pearl Harbor']],
  [1958, ['a Mediterranean float with the Sixth Fleet', 'the Caribbean (amphibious ready group)', 'Guantánamo Bay, Cuba', 'Vieques, Puerto Rico (amphibious exercises)']],
  [1977, ['a Mediterranean float with the Sixth Fleet', 'Camp Schwab, Okinawa', 'the Caribbean (amphibious ready group)', 'Guantánamo Bay, Cuba']],
  [2012, ['a MEU float in the Mediterranean', 'Camp Schwab, Okinawa (Unit Deployment Program)', 'Camp Hansen, Okinawa (Unit Deployment Program)', 'a MEU float in the Arabian Sea']],
  [9999, ['Camp Schwab, Okinawa (Unit Deployment Program)', 'Camp Hansen, Okinawa (Unit Deployment Program)', 'Darwin, Australia (Marine Rotational Force)', 'a MEU float in the Western Pacific']],
];
export function marineTheaters(y) {
  return PEACETIME.find(([until]) => y < until)?.[1] ?? null;
}
