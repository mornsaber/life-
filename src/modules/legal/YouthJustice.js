/**
 * The law of young offenders, by country and year (read by legal/JuvenileCourt.js and
 * legal/YoungOffenders.js). Pure tables: no state is changed here.
 *
 *   Age of criminal responsibility  England and Wales 7 (common law), 8 from the Children and Young
 *                 Persons Act 1933, 10 from the 1963 Act; between that age and 14 the court had to prove
 *                 the child knew it was seriously wrong (doli incapax) until the Crime and Disorder Act
 *                 1998. Scotland 8 until the Age of Criminal Responsibility (Scotland) Act 2019 (12, in
 *                 force December 2021). Ireland 7 until the Children Act 2001 (12, in force 2006).
 *                 Germany 12 (1871) then 14 (Jugendgerichtsgesetz 1923). France: no penal sanction
 *                 under 13 from the ordonnance of 1945. Canada 7, then 12 (Young Offenders Act 1984).
 *                 New Zealand 10 (Crimes Act 1961). Japan 14 (Penal Code 1907). South Africa 7, 10
 *                 (Child Justice Act, 2010), 12 (2022). Soviet Russia 14, lowered to 12 for serious
 *                 crimes by the decree of 7 April 1935, 14 again from 1960.
 *   Youth courts  Cook County, Illinois (1899) and every state by 1925 (Wyoming, the last, 1945);
 *                 Britain and Ireland (Children Act 1908); Canada (Juvenile Delinquents Act 1908);
 *                 France (tribunaux pour enfants 1912; juge des enfants 1945); Germany (1923); Japan
 *                 (Juvenile Law 1922). Before them a child stood in the dock with adults.
 *   Where a child was sent  Britain: gaol, then (Youthful Offenders Act 1854) a reformatory after
 *                 fourteen days in prison, and industrial schools (1857) for the young and destitute;
 *                 approved schools (1933–1969), community homes; borstal for 16–20 (1902–1982),
 *                 detention centres (1952–1988, the "short, sharp shock" of 1980), youth custody
 *                 (1983) and young offender institutions (1988). Ireland: the industrial schools and
 *                 reformatories run by religious orders into the 1970s (Artane to 1969, Daingean to
 *                 1973, Letterfrack to 1974), St Patrick's Institution for 16–21 (1956–2017),
 *                 Oberstown. America: houses of refuge (New York 1825), reform schools, state training
 *                 schools (Florida's at Marianna, the Dozier School from 1967, open 1900–2011),
 *                 juvenile hall.
 *   Due process   In re Gault (May 1967): notice, a lawyer, the right to confront witnesses and not
 *                 to incriminate yourself, for children too.
 *   Transfers     the "super-predator" years (about 1993–2005): almost every state made it easier to
 *                 try a child as an adult.
 *   The birch     a court in England, Wales and Scotland could order a boy birched until the Criminal
 *                 Justice Act 1948; on the Isle of Man until 1976 (Tyrer v. United Kingdom, 1978).
 *                 Singapore's courts still order the cane for boys.
 *   Probation     Massachusetts' probation law (1878), the Probation of Offenders Act 1907 in Britain;
 *                 before that a magistrate could only discharge you, bind you over or punish you.
 */
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';

const cc = (state) => state.character?.countryId ?? 'US';
const sid = (state) => { try { return stateIdOf(state); } catch { return null; } };

/** [fromYear, age] steps for each country (the last step that has started applies). */
const RESPONSIBILITY = {
  'GB-ENG': [[0, 7], [1933, 8], [1963, 10]],
  'GB-WLS': [[0, 7], [1933, 8], [1963, 10]],
  'GB-NIR': [[0, 7], [1950, 8], [1968, 10]], // Approximation: Northern Ireland followed England a few years later.
  'GB-SCT': [[0, 7], [1932, 8], [2021, 12]],
  IE: [[0, 7], [2006, 12]],
  DE: [[0, 7], [1871, 12], [1923, 14]],
  AT: [[0, 7], [1929, 14]],
  FR: [[0, 7], [1945, 13]], // Approximation: before 1945 the Code pénal asked only whether a child had acted "with discernment".
  CA: [[0, 7], [1984, 12]],
  NZ: [[0, 7], [1961, 10]],
  AU: [[0, 7], [1977, 10]], // Approximation: the states raised it to 10 at different dates (1977–2000).
  JP: [[0, 7], [1907, 14]],
  ZA: [[0, 7], [2010, 10], [2022, 12]],
  RU: [[0, 10], [1918, 14], [1935, 12], [1960, 14]],
  SE: [[0, 15]], NO: [[0, 14], [1987, 15]], DK: [[0, 15]], FI: [[0, 15]],
  IT: [[0, 9], [1930, 14]], ES: [[0, 9], [1995, 16], [2001, 14]],
  NL: [[0, 7], [1965, 12]], BE: [[0, 7], [1912, 18]], // Belgium: no criminal responsibility under 18 (youth protection law), with narrow exceptions.
  IN: [[0, 7]], SG: [[0, 7], [2019, 10]], IM: [[0, 7], [1963, 10]],
  US: [[0, 7]], // Approximation: the common-law age; most states set no minimum at all.
};
/** The age below which a child cannot be charged, here and now. */
export function ageOfResponsibility(state) {
  const y = yearNow(state);
  const c = cc(state);
  const key = c === 'GB' ? (sid(state) ?? 'GB-ENG') : c;
  const steps = RESPONSIBILITY[key] ?? RESPONSIBILITY[c] ?? (y < 1950 ? [[0, 7]] : [[0, 12]]); // Approximation for countries not listed.
  let age = steps[0][1];
  for (const [from, a] of steps) if (y >= from) age = a;
  return age;
}
/** Doli incapax: between the age of responsibility and 14 the prosecution must prove the child knew it was wrong. */
export function doliIncapax(state) {
  const c = cc(state);
  const age = state.character.age;
  if (!['GB', 'IE', 'US', 'AU', 'NZ', 'IN', 'CA', 'IM'].includes(c) || age >= 14 || age < ageOfResponsibility(state)) return false;
  const y = yearNow(state);
  if (c === 'GB' && y >= 1998 && sid(state) !== 'GB-SCT') return false; // Crime and Disorder Act 1998
  if (c === 'CA' && y >= 1984) return false;
  return true;
}

/** When a separate court for children opened. */
const YOUTH_COURT = { US: 1899, GB: 1908, IE: 1908, CA: 1908, AU: 1895, NZ: 1906, FR: 1912, DE: 1923, AT: 1929, JP: 1922, BE: 1912, NL: 1922, SE: 1902, IT: 1934, ES: 1918, IN: 1920, ZA: 1913, IM: 1908 };
export function youthCourtFrom(state) {
  const c = cc(state);
  if (c === 'US') {
    // Approximation: Illinois 1899, then state by state until every state had one by 1925 (Wyoming in 1945).
    const s = sid(state);
    return { IL: 1899, CO: 1903, NY: 1909, MA: 1906, CA: 1903, PA: 1903, OH: 1902, WY: 1945 }[s] ?? 1912;
  }
  return YOUTH_COURT[c] ?? 1950; // Approximation for countries not listed.
}
export const youthCourtHere = (state) => yearNow(state) >= youthCourtFrom(state);

/** A probation service existed (Massachusetts 1878, Britain 1907; approximated elsewhere). */
export function probationHere(state) {
  const c = cc(state);
  const y = yearNow(state);
  const from = { US: c === 'US' && sid(state) === 'MA' ? 1878 : 1905, GB: 1907, IE: 1907, CA: 1921, AU: 1890, NZ: 1886, FR: 1912, DE: 1923 }[c] ?? 1930;
  return y >= from;
}

/** A court may order a boy birched (Britain to 1948, the Isle of Man to 1976, Singapore's cane today). */
export function birchHere(state) {
  if (state.character.gender !== 'male') return null;
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'GB' && y >= 1850 && y < 1948) return 'six strokes of the birch, given by a police sergeant in the station yard';
  if (c === 'IM' && y < 1977) return 'three strokes of the birch at the police station in Castletown, your father watching';
  if (c === 'SG' && y >= 1965) return 'strokes of the cane in the presence of a doctor';
  if (c === 'US' && sid(state) === 'DE' && y < 1953) return 'lashes at the whipping post in the county workhouse yard';
  return null;
}

/** After In re Gault (1967) an American child had a right to a lawyer; elsewhere by era (approximated). */
export function counselRight(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'US') return y >= 1967;
  return y >= 1970; // Approximation: legal aid in youth courts spread in the 1960s–70s.
}

/** Prosecutors' appetite for trying a child as an adult (the "super-predator" years in America). */
export function transferFactor(state) {
  const y = yearNow(state);
  if (cc(state) !== 'US') return y < 1990 ? 0.6 : 1;
  if (y >= 1993 && y < 2006) return 1.5;
  if (y < 1960) return 0.5;
  return 1;
}

/** Where a court sends a child (or a young adult up to 21 where the law gives them their own institution). */
export function youthFacility(state, { years = 1, city = 'the city', age = state.character.age } = {}) {
  const y = yearNow(state);
  const c = cc(state);
  const s = sid(state);
  if (c === 'GB') {
    const scot = s === 'GB-SCT';
    if (age >= 16 && y >= 1902 && y < 1983) return { facility: scot ? 'Polmont Borstal' : 'HM Borstal Institution', era: 'borstal' };
    if (age >= 15 && y >= 1988) return { facility: scot ? 'HM Young Offenders Institution Polmont' : 'a Young Offender Institution', era: 'yoi' };
    if (age >= 15 && y >= 1983) return { facility: 'a youth custody centre', era: 'yoi' };
    if (y < 1854) return { facility: 'the county gaol, among grown men', era: 'gaol' };
    if (y < 1933) return { facility: years <= 1 && age < 14 ? 'an industrial school' : 'a reformatory school', era: 'reformatory' };
    if (y < 1970) return { facility: 'an approved school', era: 'approved' };
    if (age >= 14 && y >= 1952 && y < 1988 && years <= 1) return { facility: 'a detention centre', era: 'detention' };
    return { facility: 'a community home with education', era: 'home' };
  }
  if (c === 'IE') {
    if (age >= 16 && y >= 1956 && y < 2017) return { facility: 'St Patrick\'s Institution, Dublin', era: 'yoi' };
    if (y < 1858) return { facility: 'the county gaol, among grown men', era: 'gaol' };
    if (y < 1975) return { facility: age >= 12 && years > 1 ? (y >= 1940 && y < 1973 ? 'St Conleth\'s Reformatory, Daingean' : 'a reformatory school') : (y < 1970 ? 'Artane Industrial School' : 'an industrial school run by a religious order'), era: 'industrial' };
    return { facility: y >= 2017 ? 'Oberstown Children Detention Campus' : 'a children\'s detention school', era: 'modern' };
  }
  if (c === 'US') {
    if (y < 1825) return { facility: `the ${city} jail, among grown men`, era: 'gaol' };
    if (s === 'FL' && y >= 1900 && y < 2012) return { facility: y >= 1967 ? 'the Arthur G. Dozier School for Boys, Marianna' : 'the Florida Industrial School for Boys, Marianna', era: 'dozier' };
    if (y < 1850) return { facility: 'the House of Refuge', era: 'refuge' };
    if (y < 1940) return { facility: 'the state reform school', era: 'reform' };
    if (y < 1975) return { facility: 'the state training school for boys'.replace('boys', state.character.gender === 'female' ? 'girls' : 'boys'), era: 'training' };
    return { facility: `${city} Youth Detention Centre`, era: 'modern' };
  }
  if (y < youthCourtFrom(state)) return { facility: 'the town gaol, among grown men', era: 'gaol' };
  return { facility: y < 1970 ? 'a reformatory for juveniles' : `${city} Youth Detention Centre`, era: y < 1970 ? 'reform' : 'modern' }; // Approximation elsewhere.
}
