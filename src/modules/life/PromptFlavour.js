/**
 * Small, shared facts for wording everyday prompts by era and country: whether the household had a
 * telephone, whether a friend could text, whether you'd drive over, what number you'd ring in an
 * emergency, what you'd offer a guest. Pure functions of (state); no randomness, no state.
 *
 * Approximation: household-technology dates are rough national averages (telephones were in most
 * American homes by about 1940 but most British homes only in the early 1970s, and in most homes
 * in the rest of the world only with the mobile phone).
 */
import { yearNow } from '../world/Eras.js';

export const ccOf = (state) => state.character?.countryId ?? 'US';
export const yearOf = (state) => yearNow(state);

export const NORTH_AMERICA = ['US', 'CA'];
export const WEST = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ', 'FR', 'DE', 'AT', 'NL', 'BE', 'CH', 'SE', 'NO', 'DK', 'FI', 'IT', 'ES', 'PT'];
export const BRIT = ['GB', 'IE', 'AU', 'NZ'];
export const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'KG', 'TJ', 'TM', 'MD', 'EE', 'LV', 'LT'];
export const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP', 'LK'];
export const WEST_AFRICA = ['NG', 'GH', 'SN', 'CI', 'ML', 'NE', 'BF', 'CM'];
export const EAST_AFRICA = ['KE', 'TZ', 'UG', 'ET', 'RW'];
export const LATAM = ['MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'VE', 'CU', 'EC', 'BO', 'UY', 'PY', 'GT'];
export const ARAB = ['EG', 'SA', 'IQ', 'SY', 'JO', 'MA', 'DZ', 'TN', 'LY', 'SD', 'AE', 'KW', 'QA', 'BH', 'OM', 'YE', 'LB'];
export const EAST_ASIA = ['CN', 'JP', 'KR', 'TW', 'HK', 'VN'];

const rich = (c) => WEST.includes(c) || ['JP', 'KR', 'TW', 'HK', 'SG', 'IL'].includes(c);

/** A telephone at home (or in your pocket). */
export function homePhone(state) {
  const y = yearOf(state), c = ccOf(state);
  if (NORTH_AMERICA.includes(c)) return y >= 1940;
  if (rich(c)) return y >= 1970;
  if (SOVIET.includes(c)) return y >= 1985;
  return y >= 2000;
}

/** Text messages between friends (approximation: SMS became everyday around 2000 in rich countries, 2005 elsewhere). */
export const texting = (state) => yearOf(state) >= (rich(ccOf(state)) ? 2000 : 2005);

/** Social media in everyday life. */
export const socialLife = (state) => yearOf(state) >= 2008;

/** Whether an ordinary household would have a car to drive over in. */
export function familyCar(state) {
  const y = yearOf(state), c = ccOf(state);
  if (NORTH_AMERICA.includes(c) || ['AU', 'NZ'].includes(c)) return y >= 1930;
  if (rich(c)) return y >= 1965;
  return y >= 2005 && !['IN', 'PK', 'BD', 'NG', 'KE', 'EG', 'ET', 'VN', 'ID', 'PH'].includes(c);
}

/** The emergency number you'd ring here and now, or null where there was none to ring. */
export function emergencyNumber(state) {
  const y = yearOf(state), c = ccOf(state);
  if (c === 'US') return y >= 1968 ? '911' : null;
  if (c === 'CA') return y >= 1972 ? '911' : null;
  if (c === 'GB') return y >= 1937 ? '999' : null;
  if (c === 'AU') return y >= 1961 ? '000' : null;
  if (c === 'NZ') return y >= 1958 ? '111' : null;
  if (c === 'IN') return y >= 2000 ? '100' : null; // Approximation: police 100 / ambulance 102 long before 112.
  if (c === 'JP') return y >= 1950 ? '119' : null;
  if (c === 'KR') return y >= 1980 ? '119' : null;
  if (c === 'CN') return y >= 1990 ? '120' : null;
  if (SOVIET.includes(c)) return y >= 1930 && homePhone(state) ? '03' : null; // Soviet ambulance 03 until 2010s.
  if (['FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'AT', 'PL', 'SE', 'DK', 'FI', 'PT', 'IE', 'CH', 'NO'].includes(c)) return y >= 1991 ? '112' : null;
  return null;
}

/** How you'd help when someone collapses: ring the number, or send someone running. */
export function callForHelp(state) {
  const n = emergencyNumber(state);
  if (n && homePhone(state)) return { label: `📞 Ring ${n}`, did: `You rang ${n}` };
  if (homePhone(state)) return { label: '📞 Telephone for the doctor', did: 'You telephoned for the doctor' };
  return { label: '🏃 Send a child running for the doctor', did: 'You sent a boy running for the doctor' };
}

/** What you'd sit down over with an old friend. */
export function drinkWith(state) {
  const c = ccOf(state), y = yearOf(state);
  if (BRIT.includes(c) || SOUTH_ASIA.includes(c) || EAST_AFRICA.includes(c) || ['TR', 'IR', 'RU', 'UA', 'CN', 'JP'].includes(c)) return 'tea';
  if (ARAB.includes(c)) return 'coffee and a water pipe';
  if (NORTH_AMERICA.includes(c) && y < 1950) return 'a cup of coffee at the lunch counter';
  return 'coffee';
}

/** A note, a call, or a text: the easiest way to keep in touch here and now. */
export function message(state) {
  if (texting(state)) return { noun: 'a text', verb: 'texted' };
  if (homePhone(state)) return { noun: 'a phone call', verb: 'rang' };
  return { noun: 'a note', verb: 'sent a note to' };
}
