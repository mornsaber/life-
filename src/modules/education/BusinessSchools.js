/**
 * When the MBA (and the executive MBA) could be had, country by country.
 *
 *   MBA             Harvard's Graduate School of Business Administration, 1908 (Tuck's Master of
 *                   Commercial Science from 1900); Western Ontario in Canada, 1950; abroad it came
 *                   with the post-war business schools: INSEAD (Fontainebleau) 1959, IIM Calcutta 1961
 *                   (a PGDM, the MBA in all but name), Melbourne 1963, IESE 1964, London and
 *                   Manchester 1965–66, the Asian Institute of Management 1968; Japan (Keio) 1978;
 *                   the communist world only after 1989 (China's first MBAs in 1991).
 *   Executive MBA   Chicago's, for working executives, 1943; elsewhere from the 1970s–80s.
 *
 * Approximation: a country not listed gets the mid-1960s, the era its first business school was
 * usually founded; the former Eastern bloc and the communist states 1990–91.
 */
import { yearNow } from '../world/Eras.js';

const MBA_FROM = {
  US: 1908, CA: 1950, FR: 1959, IN: 1961, AU: 1963, ES: 1964, GB: 1965, IE: 1964, PH: 1968, NL: 1970, IT: 1972, CH: 1972,
  BE: 1968, NZ: 1966, ZA: 1966, BR: 1966, MX: 1968, AR: 1968, IL: 1968, SG: 1969, HK: 1969, PK: 1955, TR: 1966,
  JP: 1978, KR: 1975, DE: 1990, AT: 1990, SE: 1985, NO: 1985, DK: 1985, FI: 1985,
  RU: 1990, PL: 1991, CZ: 1991, HU: 1990, RO: 1991, BG: 1991, UA: 1992, CN: 1991, VN: 1995,
  CU: 2100, KP: 2100,
};
/** Chicago, 1943; elsewhere about thirty years after its first MBA, never before 1970. Approximation. */
const EMBA_FROM = { US: 1943, CA: 1973, GB: 1981, FR: 1980, AU: 1982, CH: 1980, ES: 1980 };

export const mbaFrom = (cc = 'US') => MBA_FROM[cc] ?? 1965;
export const executiveMbaFrom = (cc = 'US') => EMBA_FROM[cc] ?? Math.max(1975, mbaFrom(cc) + 15);
const ccOf = (state) => state.character?.countryId ?? 'US';
/** Could you take an MBA here and now? */
export const mbaOffered = (state, cc = ccOf(state)) => yearNow(state) >= mbaFrom(cc);
/** Was there an executive MBA (taught at weekends to people already running things) here and now? */
export const executiveMbaOffered = (state, cc = ccOf(state)) => yearNow(state) >= executiveMbaFrom(cc);
/**
 * Could your employer offer to pay for an evening MBA? There must be one, you need a first degree
 * and no MBA yet, and you can't already be studying. Approximation: companies sponsored MBAs from
 * the 1930s (MIT's company-sponsored Sloan Fellows, 1931).
 */
export const sponsoredMbaOpen = (state) => mbaOffered(state) && yearNow(state) >= 1931 && !state.education?.enrolled
  && (state.education?.degrees ?? []).some((d) => ['bachelor', 'master', 'professional', 'doctorate'].includes(d.type))
  && !(state.education?.degrees ?? []).some((d) => d.programId === 'mba' || d.programId === 'jdmba');
