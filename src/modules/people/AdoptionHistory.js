/**
 * Adoption as it was, by country and year: pure data and helpers (no module imports beyond the
 * calendar and the region lookup), so Fertility.js, the adoptee module and the views can share them.
 *
 *   International   where children came from, and when each door opened and shut: Greece after
 *                   its civil war, South Korea from 1955 (the Holt programme), Colombia and India
 *                   from the 1970s, Romania 1990–2001, China 1992–2024, Russia until the 2012
 *                   ban on Americans, Guatemala until 2008, Ethiopia until 2018
 *   Same-sex        when two men or two women could adopt a child together
 *   Baby scoop      the decades when unmarried mothers were pressed to give up their babies:
 *                   the US 1945–1973, Britain to 1976, Canada and Australia to 1975, New Zealand to
 *                   1985, and Ireland's mother-and-baby homes, 1922–1998
 *   Records         when an adult adoptee could see their original birth certificate
 */
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';

const cc = (state) => state.character.countryId ?? 'US';

/** Countries whose families adopted from abroad in numbers. */
export const RECEIVING = ['US', 'CA', 'GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'SE', 'NO', 'DK', 'FI', 'IS', 'IT', 'ES', 'CH', 'AT', 'AU', 'NZ'];

/**
 * Sending countries: [from, to) in years; `until` overrides `to` for some receiving countries.
 * `wait`: extra years of waiting in a period. Approximation: the doors here are national averages;
 * each receiving country opened and shut its own agreements a year or two either side.
 */
export const INTL_SOURCES = {
  GR: { name: 'Greece', from: 1948, to: 1963, only: ['US'], note: 'a Greek orphanage, after the civil war' },
  KR: { name: 'South Korea', from: 1955, to: 9999, note: 'an agency in Seoul (the Holt programme began in 1955)', wait: (y) => (y >= 2013 ? 2 : 0) },
  CO: { name: 'Colombia', from: 1970, to: 9999, note: 'the Colombian family welfare institute (ICBF)' },
  IN: { name: 'India', from: 1970, to: 9999, note: 'an Indian children\'s home', wait: (y) => (y >= 2015 ? 2 : 0) },
  VN: { name: 'Vietnam', from: 1990, to: 2009, note: 'an orphanage in Vietnam' },
  RO: { name: 'Romania', from: 1990, to: 2001, note: 'a Romanian state orphanage, after Ceaușescu fell' },
  RU: { name: 'Russia', from: 1992, to: 2022, until: { US: 2013 }, note: 'a Russian baby house' },
  CN: { name: 'China', from: 1992, to: 2024, note: 'a Chinese social welfare institute (almost always a baby girl)', wait: (y) => (y >= 2007 ? 3 : 0) },
  GT: { name: 'Guatemala', from: 1990, to: 2008, only: ['US', 'CA'], note: 'a Guatemalan notary\'s private adoption' },
  ET: { name: 'Ethiopia', from: 1999, to: 2018, note: 'an Ethiopian orphanage' },
};

/** The sending countries open to a family here this year. */
export function intlSourcesOpen(state, y = yearNow(state)) {
  const here = cc(state);
  if (!RECEIVING.includes(here)) return [];
  return Object.entries(INTL_SOURCES)
    .filter(([id, s]) => id !== here && y >= s.from && y < (s.until?.[here] ?? s.to) && (!s.only || s.only.includes(here)))
    .map(([id]) => id);
}

/** When two men or two women could adopt jointly. Unlisted: not yet. */
export const SAME_SEX_ADOPTION = {
  NL: 2001, ZA: 2002, SE: 2003, ES: 2005, GB: 2005, CA: 2005, BE: 2006, IS: 2006, IL: 2008, NO: 2009, UY: 2009,
  DK: 2010, AR: 2010, BR: 2010, FR: 2013, NZ: 2013, MT: 2014, AD: 2014, LU: 2015, CO: 2015, MX: 2015, US: 2016,
  PT: 2016, AT: 2016, IE: 2017, FI: 2017, DE: 2017, AU: 2018, CR: 2020, CH: 2022, SI: 2022, CL: 2022, TW: 2023, EE: 2024, GR: 2024,
};
/**
 * US states that allowed it before the whole country (Mississippi's ban fell in 2016).
 * Approximation: dates of the first appellate rulings or statutes; county practice varied.
 */
const US_SAME_SEX_ADOPTION = { VT: 1993, MA: 1993, NY: 1995, DC: 1995, NJ: 1997, CA: 2003, CT: 2000, IL: 1995 };
/**
 * Approximation for Canada and Australia: provinces and states came one by one (British Columbia
 * 1996, Ontario 2000…; Western Australia 2002 … the Northern Territory last, in 2018).
 */
export function sameSexAdoptionYear(state) {
  const here = cc(state);
  if (here === 'US') return US_SAME_SEX_ADOPTION[stateIdOf(state)] ?? SAME_SEX_ADOPTION.US;
  return SAME_SEX_ADOPTION[here] ?? 9999;
}
export const sameSexAdoptionLegal = (state) => yearNow(state) >= sameSexAdoptionYear(state);

/** The baby-scoop years: [from, to] when unmarried mothers were pressed to give their babies up. */
export const BABY_SCOOP = { US: [1945, 1973], GB: [1949, 1976], IE: [1922, 1998], CA: [1945, 1975], AU: [1950, 1975], NZ: [1955, 1985] };
export function babyScoop(state, y = yearNow(state)) {
  const r = BABY_SCOOP[cc(state)];
  return Boolean(r) && y >= r[0] && y <= r[1];
}

/**
 * When an adult adoptee could see their original birth certificate. 0: always open.
 * Unlisted: sealed (a court order, or an intermediary, or nothing).
 * Approximation for Britain: England and Wales from 1976 (Children Act 1975; Scotland had allowed
 * it since 1930); Australia: New South Wales 1990, the other states between 1984 and 1994;
 * Canada: by province (Ontario 2009).
 */
export const RECORDS_OPEN = { GB: 1976, NZ: 1986, AU: 1990, SE: 0, NO: 0, DK: 0, FI: 0, IS: 0, IE: 2022, KR: 2012, CA: 2009 };
/** US states that opened original birth certificates (Kansas and Alaska never sealed them). */
const US_RECORDS_OPEN = { KS: 0, AK: 0, OR: 2000, AL: 2000, NH: 2005, ME: 2009, IL: 2011, RI: 2012, CO: 2014, NY: 2020, CT: 2021 };
export function recordsOpen(state, y = yearNow(state)) {
  const here = cc(state);
  const from = here === 'US' ? US_RECORDS_OPEN[stateIdOf(state)] : RECORDS_OPEN[here];
  return from != null && y >= from;
}
/** Consumer DNA tests big enough to find relatives (AncestryDNA's database grew from 2012). */
export const dnaEra = (state, y = yearNow(state)) => y >= 2012;
