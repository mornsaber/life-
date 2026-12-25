/**
 * Achievements for living through history: the firsts of an era and the milestones you were
 * there for. Merged into ACHIEVEMENTS (Achievements.js), so they are checked every year like the
 * rest. A country-gated one is tested while the year is the event's year (or the one after, so a
 * moment late in a year is never missed): you had to be there, in that country, at the time.
 *
 *   First on the Street      a television before ordinary homes here had one (HomeGadgets arrival).
 *   Votes for Women          a woman's first vote, in the first years after women here won it.
 *   One Small Step           old enough to remember 20 July 1969, somewhere it was broadcast.
 *   Through Both Wars        alive in 1914 and still alive in 1945.
 *   Three Centuries          born in the 1800s, alive in the 2000s.
 *   Halley's Comet, Twice    old enough to see it come round twice (1835/1910 or 1910/1986).
 *   Kitty Hawk to the Moon   old enough to remember 1903, alive in 1969.
 *   The Wall Comes Down      in Germany in November 1989, old enough to know what it meant.
 *   Decimal Day              there on the day the old pounds, shillings and pence went.
 *   Paying in Euros          there when the national currency gave way to euro notes and coins.
 *   The Coronation           in Britain for the 1953 Coronation, the first most people watched.
 */
import { arrivesAt } from './HomeGadgets.js';
import { SUFFRAGE_FROM, STATE_SUFFRAGE } from '../politics/StatuteBook.js';
import { stateIdHook } from './StateIdHook.js';

const yr = (s) => (s.character.birthYear ?? 0) + s.character.age;
const cc = (s) => s.character.countryId ?? 'US';
/** In country `cs` (or any) during [from, from + 1], aged at least `minAge` in `from`. */
const there = (s, from, cs, minAge = 0) => yr(s) >= from && yr(s) <= from + 1 && (!cs || cs.includes(cc(s))) && from - (s.character.birthYear ?? 0) >= minAge;
/** Born early enough to be `minAge` in year `a`, and alive in year `b`. */
const spanned = (s, a, b, minAge = 0) => (s.character.birthYear ?? 9999) <= a - minAge && yr(s) >= b;

/** Where it wasn't shown live: the Soviet Union showed only clips later; China and North Korea didn't report it. */
const NO_MOON = ['RU', 'SU', 'CN', 'KP', 'AL'];
/** Decimalisation of the pound (and rand): South Africa 14 Feb 1961, Australia 14 Feb 1966, New Zealand 10 Jul 1967, Britain and Ireland 15 Feb 1971. */
const DECIMAL = { ZA: 1961, AU: 1966, NZ: 1967, GB: 1971, IE: 1971 };
/** Euro notes and coins: the first twelve on 1 Jan 2002, then each newcomer. */
const EURO = { AT: 2002, BE: 2002, FI: 2002, FR: 2002, DE: 2002, IE: 2002, IT: 2002, LU: 2002, NL: 2002, PT: 2002, ES: 2002, GR: 2002, SI: 2007, CY: 2008, MT: 2008, SK: 2009, EE: 2011, LV: 2014, LT: 2015, HR: 2023 };

/** The year women here first could vote, or null where the game doesn't know it precisely. */
function suffrageStart(s, at) {
  if (cc(s) === 'US') {
    const span = (STATE_SUFFRAGE[stateIdHook.of(s)] ?? []).find(([f, u = Infinity]) => at >= f && at < u);
    return span ? Math.min(span[0], 1920) : 1920;
  }
  // Approximation: Britain counts from 1928 (equal franchise), as the statute book does; women
  // over thirty had first voted in December 1918.
  return SUFFRAGE_FROM[cc(s)] ?? null;
}
function firstVote(s) {
  const at = s.womenDay?.votedAt;
  if (s.character.gender !== 'female' || !at || at !== yr(s)) return false;
  const start = suffrageStart(s, at);
  if (start == null || at > start + 4) return false;
  // She was already of age when the law changed: this was the first election she, or any woman, could vote in.
  return start - (s.character.birthYear ?? 0) >= (start < 1970 ? 21 : 18);
}
function tvFirst(s) {
  const got = s.homeGadgets?.owned?.television;
  if (got == null) return false;
  return got < arrivesAt(s, 'television').common && got - (s.character.birthYear ?? 0) >= 18;
}

export const ERA_ACHIEVEMENTS = {
  tvFirst: { name: 'First on the Street', icon: '📺', tier: 'bronze', desc: 'Buy a television before ordinary homes here had one, and have the neighbours round to watch.', test: tvFirst },
  firstVote: { name: 'Votes for Women', icon: '🗳️', tier: 'silver', desc: 'Vote in the first election women in your country could vote in.', test: firstVote },
  moonLanding: { name: 'One Small Step', icon: '🌕', tier: 'bronze', desc: 'Be old enough to remember the Moon landing (20 July 1969), somewhere it was broadcast live.', test: (s) => there(s, 1969, null, 5) && !NO_MOON.includes(cc(s)) },
  bothWars: { name: 'Through Both Wars', icon: '🕊️', tier: 'silver', desc: 'Be alive when the Great War began in 1914, and still alive when the Second World War ended in 1945.', test: (s) => spanned(s, 1914, 1945) },
  threeCenturies: { name: 'Three Centuries', icon: '⏳', tier: 'gold', desc: 'Be born in the 1800s and live into the 2000s.', test: (s) => (s.character.birthYear ?? 9999) <= 1899 && yr(s) >= 2000 }, // Approximation: the popular reckoning (1899 to 2000), not the strict one (2001).
  halley: { name: 'Halley\'s Comet, Twice', icon: '☄️', tier: 'silver', desc: 'See Halley\'s Comet come round twice (1835 and 1910, or 1910 and 1986).', test: (s) => spanned(s, 1835, 1910, 5) || spanned(s, 1910, 1986, 5) },
  kittyHawk: { name: 'From Kitty Hawk to the Moon', icon: '✈️', tier: 'gold', desc: 'Be old enough to remember the first powered flight (1903), and live to see men walk on the Moon (1969).', test: (s) => spanned(s, 1903, 1969, 5) },
  wallFell: { name: 'The Wall Comes Down', icon: '🧱', tier: 'silver', desc: 'Be in Germany, and at least ten, when the Berlin Wall opened in November 1989.', test: (s) => there(s, 1989, ['DE'], 10) },
  decimalDay: { name: 'Decimal Day', icon: '🪙', tier: 'bronze', desc: 'Be there when the old pounds, shillings and pence gave way to decimal money (Britain and Ireland 1971, Australia 1966, New Zealand 1967, South Africa 1961).', test: (s) => DECIMAL[cc(s)] != null && there(s, DECIMAL[cc(s)], null, 12) },
  euroDay: { name: 'Paying in Euros', icon: '💶', tier: 'bronze', desc: 'Be there, grown up enough to have used the old money, when your country\'s currency gave way to euro notes and coins.', test: (s) => EURO[cc(s)] != null && there(s, EURO[cc(s)], null, 12) },
  coronation: { name: 'The Coronation', icon: '👑', tier: 'bronze', desc: 'Be in Britain for the Coronation of June 1953, the first that most people watched on television.', test: (s) => there(s, 1953, ['GB'], 4) },
};
