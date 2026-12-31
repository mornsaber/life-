/**
 * Your rights, by country and year: the law that decided what you could do beyond work.
 *
 *   Credit        before the equal-credit laws (America's Equal Credit Opportunity Act 1974,
 *                 Britain's Sex Discrimination Act 1975, French wives' own bank accounts 1965…),
 *                 a bank wanted a husband's signature, and a single woman was often turned away.
 *   Custody       the father's right to his children (England until the Custody of Infants Act
 *                 1839, France's puissance paternelle until 1970); then the "tender years" rule
 *                 that gave young children to their mother; then the child's best interests, and
 *                 joint custody from about 1980.
 *   Mixed marriage  barred by race laws: most American states at one time (sixteen still in 1967,
 *                 until Loving v. Virginia), South Africa's Prohibition of Mixed Marriages Act
 *                 1949–85, the Nuremberg Laws 1935–45.
 *   Partnerships  two men or two women: registered partnerships before marriage (Denmark 1989,
 *                 France's PACS 1999, Britain's civil partnership 2005…).
 *   The vote, property, divorce and private life come from the statute book (politics/StatuteBook.js).
 *
 * Everything here is read by other modules (CreditCards, PeopleEngine) and shown in one place,
 * the "Your Rights" card on the Legal tab.
 */
import { yearNow, PRESENT } from '../world/Eras.js';
import { statuteIn, womenVoteHere, suffrageYearHere, SUFFRAGE_FROM, WIVES_OWN, DIVORCE_FROM, NO_FAULT_FROM, DECRIMINALIZED, SAME_SEX_MARRIAGE } from '../politics/StatuteBook.js';
import { skinToneOf, personTone } from '../people/SkinTone.js';
import { africanDescent } from '../people/Ancestry.js';
import { stateIdOf } from '../life/Regions.js';
import { spouseOf } from '../people/People.js';
import { reproductionRows } from '../people/ReproductiveLaw.js';
import { standingVote, mixedByLaw } from '../world/Standing.js';
import { statuteOverride, CIVIL_UNION_FROM, WOMEN_CREDIT_FROM } from '../politics/StatuteBook.js';
export { CIVIL_UNION_FROM, WOMEN_CREDIT_FROM };

const cc = (state) => state.character?.countryId ?? 'US';
const historic = (state) => Boolean(state?.era) && yearNow(state) < PRESENT;
const female = (state) => state.character.gender === 'female';

/** The year a woman could get credit in her own name. */

/** A reason a woman can't open credit here and now, or null. */
export function womenCreditBlock(state) {
  if (!female(state) || !historic(state)) return null;
  const from = WOMEN_CREDIT_FROM[cc(state)] ?? WOMEN_CREDIT_FROM['*'];
  if (statuteIn(state, 'womensCredit')) return null;
  return spouseOf(state)
    ? null // in her husband's name, with his signature: see creditInHusbandsName
    : `Banks won't give credit to a single woman without a man to co-sign (until ${from})`;
}
/** A married woman's card or loan is in her husband's name before the equal-credit law. */
export const creditInHusbandsName = (state) => female(state) && historic(state) && Boolean(spouseOf(state)) && !statuteIn(state, 'womensCredit');

/* ------------------------------------------------------------------ custody */
const FATHERS_RIGHT_UNTIL = { GB: 1839, IE: 1839, US: 1850, CA: 1855, AU: 1860, NZ: 1860, FR: 1970, DE: 1958, IT: 1975, ES: 1981, PT: 1977, BE: 1974, NL: 1947, CH: 1978, JP: 1947, '*': 1900 };
const BEST_INTERESTS_FROM = { GB: 1973, IE: 1997, US: 1975, CA: 1986, AU: 1975, NZ: 1980, FR: 1987, DE: 1980, SE: 1983, '*': 1985 };
/** How the courts decide who keeps the children: 'father' | 'tender' | 'best'. */
export function custodyRule(state) {
  const y = yearNow(state);
  if (!historic(state)) return 'best';
  const c = cc(state);
  if (y < (FATHERS_RIGHT_UNTIL[c] ?? FATHERS_RIGHT_UNTIL['*'])) return 'father';
  if (y < (BEST_INTERESTS_FROM[c] ?? BEST_INTERESTS_FROM['*'])) return 'tender';
  return 'best';
}
/** Added to the custody roll (higher: the children are likelier to go to the other parent). */
export function custodyTilt(state) {
  const rule = custodyRule(state);
  const her = female(state);
  if (rule === 'father') return her ? 0.7 : -0.6;
  if (rule === 'tender') return her ? -0.3 : 0.3;
  return 0;
}
export const jointCustodyExists = (state) => custodyRule(state) === 'best';

/* ------------------------------------------------------------- mixed marriage */
/** US states and the year their ban on marriage across the colour line ended. */
const US_BANS = { AL: 1967, AR: 1967, DE: 1967, FL: 1967, GA: 1967, KY: 1967, LA: 1967, MS: 1967, MO: 1967, NC: 1967, OK: 1967, SC: 1967, TN: 1967, TX: 1967, VA: 1967, WV: 1967, MD: 1967, CA: 1948, OR: 1951, MT: 1953, ND: 1955, CO: 1957, SD: 1957, ID: 1959, NV: 1959, AZ: 1962, NE: 1963, UT: 1963, IN: 1965, WY: 1965 };
const NATIONAL_BANS = { ZA: [1949, 1985, 'the Prohibition of Mixed Marriages Act'], DE: [1935, 1945, 'the Nuremberg Laws'] };
/** The law against marrying across the colour line here: { until, name } or null. */
export function mixedMarriageBan(state) {
  if (!historic(state)) return null;
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'US') {
    const st = stateIdOf(state);
    const until = US_BANS[st];
    return until && y < until ? { until, name: 'the state\'s law against "miscegenation"' } : null;
  }
  const b = NATIONAL_BANS[c];
  return b && y >= b[0] && y < b[1] ? { until: b[1], name: b[2] } : null;
}
/** Why you can't marry this person under the race laws, or null. */
export function mixedMarriageBlock(state, person) {
  const ban = mixedMarriageBan(state);
  if (!ban || !person) return null;
  // South Africa's law went by the population register, Germany's by descent (world/Standing.js).
  const byLaw = mixedByLaw(state, person);
  if (byLaw != null) return byLaw ? `${['DE', 'AT'].includes(cc(state)) ? 'Marriage between Jews and "Germans"' : 'Marriage across the colour line'} is against ${ban.name} (until ${ban.until})` : null;
  const a = skinToneOf(state);
  const b = personTone(state, person);
  return Math.abs(a - b) >= 2 && (a >= 4 || b >= 4) ? `Marriage across the colour line is against ${ban.name} (until ${ban.until})` : null;
}

/* ------------------------------------------------------------- partnerships */
const sameSex = (state, person) => person && person.gender && person.gender === state.character.gender;
/** 'marriage' | 'partnership' | null: what two men or two women can have here. */
export function sameSexUnion(state) {
  if (!historic(state)) return 'marriage';
  if (statuteIn(state, 'sameSexMarriage')) return 'marriage';
  return statuteIn(state, 'civilPartnerships') ? 'partnership' : null;
}
/** Other reasons you can't marry (a vow of celibacy: community/Celibacy.js): (state, person) => reason | null. */
export const MARRIAGE_RULES = [];
/** Why you can't marry this partner, or null. */
export function marriageBlock(state, person) {
  if (sameSex(state, person) && !sameSexUnion(state)) return 'Two men or two women can\'t marry here, nor register a partnership';
  for (const rule of MARRIAGE_RULES) { const why = rule(state, person); if (why) return why; }
  return mixedMarriageBlock(state, person);
}
export const isCivilPartnership = (state, person) => sameSex(state, person) && sameSexUnion(state) === 'partnership';

/* -------------------------------------------------------------- the vote */
/** Can you vote here? { ok, why } */
export function voteHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (state.character.age < 21 && y < 1970) return { ok: false, why: 'Not until 21' };
  if (state.character.age < 18) return { ok: false, why: 'Not until 18' };
  if (female(state) && !womenVoteHere(state)) return { ok: false, why: `Women can't vote here (until ${suffrageYearHere(state)})` };
  // Descent: apartheid, the indigénat, the first peoples, the Pale... (world/Standing.js).
  const barred = historic(state) ? standingVote(state) : null;
  if (barred) return { ok: false, why: barred };
  if (historic(state) && c === 'US' && y < 1965 && africanDescent(state) && ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA'].includes(stateIdOf(state))) {
    return { ok: false, why: 'Poll taxes and literacy tests keep Black voters off the rolls (until the Voting Rights Act, 1965)' };
  }
  return { ok: true, why: null };
}

/** Everything in one list, for the Rights card: [{ icon, label, text, bad }]. */
export function rightsSummary(state) {
  const y = yearNow(state);
  const c = cc(state);
  const her = female(state);
  const rows = [];
  const vote = voteHere(state);
  rows.push({ icon: '🗳️', label: 'The vote', text: vote.ok ? 'You can vote.' : `${vote.why}.`, bad: !vote.ok && state.character.age >= 18 });
  if (her) {
    const own = statuteIn(state, 'marriedWomensProperty');
    const credit = WOMEN_CREDIT_FROM[c] ?? WOMEN_CREDIT_FROM['*'];
    const noCredit = historic(state) && !statuteIn(state, 'womensCredit');
    rows.push({ icon: '👛', label: 'Your money', text: `${own ? 'A married woman owns her own property and wages.' : `Marry, and your property and wages become your husband's (until ${WIVES_OWN[c] ?? 'reform'}).`} ${noCredit ? `Credit needs a husband's signature${y < credit ? ` (until ${credit})` : ''}.` : 'You can get credit in your own name.'}`, bad: !own || noCredit });
  }
  const ban = mixedMarriageBan(state);
  const union = sameSexUnion(state);
  rows.push({ icon: '💍', label: 'Who you may marry', text: `${ban ? `Not across the colour line: ${ban.name} (until ${ban.until}). ` : ''}${union === 'marriage' ? 'Two men or two women may marry.' : union === 'partnership' ? `Two men or two women may register a partnership, but not marry${SAME_SEX_MARRIAGE[c] ? ` (until ${SAME_SEX_MARRIAGE[c]})` : ''}.` : 'Two men or two women cannot marry.'}`, bad: Boolean(ban) || union !== 'marriage' });
  const divorce = statuteIn(state, 'divorce');
  const noFault = statuteIn(state, 'noFaultDivorce');
  rows.push({ icon: '💔', label: 'Divorce', text: !divorce ? `No divorce here${DIVORCE_FROM[c] && DIVORCE_FROM[c] < 9999 ? ` (until ${DIVORCE_FROM[c]})` : ': only annulment or legal separation'}.` : noFault ? 'A marriage can end without anyone at fault.' : `Only on grounds: adultery, cruelty or desertion${NO_FAULT_FROM[c] ? ` (no-fault from ${NO_FAULT_FROM[c]})` : ''}.`, bad: !divorce });
  const rule = custodyRule(state);
  rows.push({ icon: '🧸', label: 'Custody', text: rule === 'father' ? 'Children belong to their father: a divorced mother may lose them.' : rule === 'tender' ? 'Young children usually go to their mother; fathers get visits.' : 'The court decides by the child\'s best interests; joint custody is common.', bad: (rule === 'father' && her) || (rule === 'tender' && !her) });
  if (statuteIn(state, 'sodomyLaw') && historic(state)) rows.push({ icon: '🚫', label: 'Private life', text: `Sex between men is a crime${DECRIMINALIZED[c] ? ` (until ${DECRIMINALIZED[c]})` : ''}.`, bad: !her });
  // Abortion, contraception and the age of consent, in the detail of the day (people/ReproductiveLaw.js).
  rows.push(...reproductionRows(state, { her: her || state.people?.list?.some((p) => p.relation === 'spouse' && p.gender === 'female') }));
  return rows;
}
