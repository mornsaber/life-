/**
 * The rules of the British honours that other code keeps tripping over: who may be made a Knight
 * Bachelor, who gets a substantive award and who an honorary one, and what the honours lists
 * were called.
 *
 *   Knight Bachelor   the knighthood of those knighted outside the orders of chivalry. A man already
 *                     knighted in an order (KBE, KCB, KCMG, KCVO, a grand cross, the Garter) is not
 *                     made a Knight Bachelor afterwards; a Knight Bachelor can later be appointed to
 *                     an order (and many were). It carries no letters: "Kt" is an informal usage, and
 *                     "KB" meant a Knight of the Bath before 1815.
 *   Substantive       British subjects: citizens of the United Kingdom (and of the colonies), before
 *   or honorary       1949 every citizen of a dominion, and citizens of a realm in the years its
 *                     government still asked for British honours (Canada not since the Nickle
 *                     Resolution of 1919, except under Bennett; Australia's states until 1992; New
 *                     Zealand until its own order in 1996; the smaller realms on their own lists).
 *                     A dual citizen of the United Kingdom qualifies through that citizenship. Anyone
 *                     else is a foreign national: an honorary appointment to an order (an honorary
 *                     KBE in place of a knighthood), which gives no "Sir" or "Dame" but whose letters
 *                     may be used; never a Knight Bachelor, a baronetcy or a peerage. It is usually
 *                     presented by the British ambassador (the high commissioner in a Commonwealth
 *                     country), not at a palace investiture.
 *   The lists         New Year Honours and the Sovereign's Birthday Honours (twice-yearly lists in the
 *                     London Gazette, approximated here from 1890), dissolution honours for members
 *                     leaving the Commons at an election, and other countries' own occasions:
 *                     Australia Day, Canada's lists at the turn of the year and midsummer, France's
 *                     promotions of 1 January, Easter and 14 July, Japan's spring and autumn
 *                     conferments, India's Republic Day list.
 */
import { citizenshipsOf, isCitizen } from './Countries.js';
import { dominionMode, honoursSystem, AFTER_INDEPENDENCE } from './HonoursOfTheDay.js';
import { DOMINION_HONOURS } from '../politics/StatuteBook.js';
import { yearNow, colonyStage } from './Eras.js';

/** Letters of a knighthood or damehood in an order of chivalry (not a Knight Bachelor's, which has none). */
export const ORDER_KNIGHT_POSTS = new Set(['KG', 'LG', 'KT', 'LT', 'KP', 'GCB', 'KCB', 'DCB', 'GCSI', 'KCSI', 'GCMG', 'KCMG', 'DCMG', 'GCIE', 'KCIE', 'GCVO', 'KCVO', 'DCVO', 'GBE', 'KBE', 'DBE', 'AK', 'AD', 'GNZM', 'KNZM', 'DNZM']);
const ORDER_KNIGHT_NAME = /^(Knight|Dame) (Grand Cross|Grand Commander|Commander|Companion)\b|^Lady Companion|^Knight of the (Garter|Thistle|Order of St Patrick)|^(Knight|Dame) of the Order of (Australia|New Zealand)/;
const live = (h) => !h.honorary && !h.forfeited && !h.declined;

/** Knighted (or made a dame) in an order of chivalry, substantively. */
export const isOrderKnight = (state) => (state.honors ?? []).some((h) => live(h) && (ORDER_KNIGHT_POSTS.has(h.post) || ORDER_KNIGHT_NAME.test(h.name ?? '')));
/** Already a Knight Bachelor. */
export const isKnightBachelor = (state) => (state.honors ?? []).some((h) => live(h) && (/^Knight Bachelor/.test(h.name ?? '') || (h.country === 'GB' && h.tier === 'knight' && !h.order)));

const BRITISH = ['british', 'dual', 'realm'];
/**
 * How the Crown treats you on its honours list this year: 'full' (a British subject: any award,
 * titles included), 'noTitles' (a subject whose own government objects to titles) or 'honorary'
 * (a foreign national).
 */
export function britishStanding(state, y = yearNow(state)) {
  const cits = citizenshipsOf(state);
  if (cits.includes('GB')) return 'full';
  let best = null;
  for (const c of cits) {
    const m = dominionMode(c, y, state);
    if (BRITISH.includes(m)) return 'full';
    // A British colony's people were British subjects (citizens of the UK and Colonies from 1949).
    if (!m && colonyStage(state, c)?.ruler === 'GB') return 'full';
    if (m === 'britishNoTitles') best = 'noTitles';
    // Before the British Nationality Act 1948 (in force 1949) every dominion's citizen was a British subject.
    else if (y < 1949 && (DOMINION_HONOURS[c] || AFTER_INDEPENDENCE[c])) best ??= m === 'none' || m === 'national' ? 'noTitles' : 'full';
  }
  // Living where the British list applies, as a citizen of the place (a colony, a realm).
  const home = state.character.countryId ?? 'US';
  if (!best && isCitizen(state, home)) {
    const sys = honoursSystem(state).find((x) => x.via === 'GB');
    if (sys) return 'full';
  }
  return best ?? 'honorary';
}

/** Substantive or honorary for any country's honours: a citizen, or a subject on its list (a colony's, a dominion's). */
export function standingFor(state, cc, y = yearNow(state)) {
  if (cc === 'GB') return britishStanding(state, y);
  if (isCitizen(state, cc)) return 'full';
  const home = state.character.countryId ?? 'US';
  if (isCitizen(state, home) && honoursSystem(state).some((x) => x.via === cc)) return 'full';
  return 'honorary';
}

/** May this life be made a Knight Bachelor now? */
export function mayBeKnightBachelor(state) {
  if (state.character.gender === 'female') return false;
  if (isOrderKnight(state) || isKnightBachelor(state)) return false;
  return britishStanding(state) === 'full';
}

/** The honorary grade a foreign national is given in place of a title. */
export const HONORARY_KNIGHT = {
  male: { name: 'Honorary Knight Commander of the Order of the British Empire (KBE)', post: 'KBE' },
  female: { name: 'Honorary Dame Commander of the Order of the British Empire (DBE)', post: 'DBE' },
  order: 'Order of the British Empire', grade: 3,
};

/**
 * The list an award appeared in: 'the New Year Honours 1966', 'the 14 July promotion'. Deterministic
 * (from the year and the world's seed) so it draws on no random stream.
 */
export function honoursListName(state, cc, { dissolution = false, sovereign = null } = {}) {
  const y = yearNow(state);
  const half = (((state.world?.seed ?? 1) >>> 0) + y) % 2;
  const realmList = (queenly) => (half ? `the New Year Honours ${y}` : `the ${queenly ? 'Queen\'s' : 'King\'s'} Birthday Honours ${y}`);
  // The sovereign of this world, where the caller knows it (a world's own reign can differ from history's).
  const queenly = sovereign ? /Queen/.test(sovereign) : queenOn(y);
  if (cc === 'GB') {
    if (dissolution) return `the Dissolution Honours ${y}`;
    // Approximation: twice-yearly lists in the Gazette from 1890; before that, honours were gazetted as they were made.
    return y >= 1890 ? realmList(queenly) : `the London Gazette, ${y}`;
  }
  if (cc === 'AU') return half && y >= 1976 ? `the Australia Day Honours ${y}` : `the ${queenly ? 'Queen\'s' : 'King\'s'} Birthday Honours ${y}`;
  if (cc === 'NZ') return realmList(queenly);
  if (cc === 'CA') return half ? `the appointments announced at the new year, ${y}` : `the appointments announced at midsummer, ${y}`;
  if (cc === 'FR') return ['the promotion of 1 January', 'the Easter promotion', 'the promotion of 14 July'][(((state.world?.seed ?? 1) >>> 0) + y) % 3] + ` ${y}`;
  if (cc === 'JP') return y >= 1964 ? `the ${half ? 'spring (29 April)' : 'autumn (3 November)'} conferment of ${y}` : null;
  if (cc === 'IN') return `the Republic Day honours ${y}`;
  return null;
}
/** The British sovereign was a queen in these years (Victoria, Elizabeth II). */
const queenOn = (y) => (y >= 1837 && y < 1901) || (y >= 1952 && y < 2022);
