/**
 * Which military roles were open to women, by country and year. Serving at all is WomensServices.js
 * (the corps and when each branch took women); this is what a woman could do once in:
 *
 *   combat arms    infantry, armour and the like (ground close combat): Canada 1989, Norway 1985,
 *                  Denmark 1988, Germany 2001 (after the Kreil judgment), France 1998, Spain 1999,
 *                  New Zealand 2000, Israel 2000 (mixed battalions), Australia 2016, the US 2016,
 *                  Britain 2018, Japan 2017; still closed in India, Pakistan, China and Turkey. The
 *                  Soviet Union sent women to the front (snipers, tank crews) in 1941–45, then shut it.
 *   combat engineers  the US in 1994 (most engineering) and Britain in 1992; elsewhere with combat arms.
 *   combat flying  the US 1993, Britain 1994, Canada 1989, Norway 1985, Israel 1995, France 1995,
 *                  Germany 2001, Japan 1993 (fighters 2015), India 1991 (transports; fighters 2016),
 *                  China 1952; the Soviet night bombers of 1941–45, then not again until 2017.
 *   special forces with combat arms (the US 2016, Britain 2018).
 *   force protection (security police, a coast guard's boarding teams) opened with the branch
 *                  itself: these were never "combat arms".
 */
const COMBAT = { US: 2016, GB: 2018, CA: 1989, AU: 2016, NZ: 2000, NO: 1985, DK: 1988, SE: 1989, FI: 1995, DE: 2001, NL: 1979, BE: 1981, FR: 1998, ES: 1999, IT: 2000, PT: 1992, IL: 2000, JP: 2017, KR: 2019, ZA: 1996, IE: 1992, AT: 1998, CH: 1995, PL: 2003, CZ: 2000, IN: 9999, PK: 9999, CN: 9999, TR: 9999, SA: 9999, IR: 9999, EG: 9999, default: 2018 };
const ENGINEERS = { US: 1994, GB: 1992 };
const FLYING = { US: 1993, GB: 1994, CA: 1989, AU: 1987, NZ: 1987, NO: 1985, SE: 1989, DK: 1988, DE: 2001, FR: 1995, IT: 2000, ES: 1988, NL: 1980, BE: 1981, IL: 1995, JP: 1993, KR: 1997, IN: 1991, PK: 2006, CN: 1952, TR: 1992, ZA: 1993, default: 1995 };
/** The wartime exceptions: [country, from, until] when women went to the front (the Soviet Union's war). */
const WARTIME = [['RU', 1941, 1946]];
const RU_FLYING_AGAIN = 2017;

const wartime = (cc, y) => WARTIME.some(([c, a, b]) => c === cc && y >= a && y < b);

/**
 * Why this role is closed to a woman this year, or null if it's open.
 * `specialty` is the game's specialty id (SPECIALTIES in MilitaryEngine.js).
 */
export function roleClosedToWomen(cc, branch, specialty, year) {
  cc = cc ?? 'US';
  if (wartime(cc, year)) return null;
  const combatArms = specialty === 'infantry' && ['army', 'marines'].includes(branch);
  if (combatArms) {
    const from = COMBAT[cc] ?? COMBAT.default;
    return year < from ? (from >= 9999 ? 'Combat arms are closed to women here' : `Combat arms are closed to women until ${from}`) : null;
  }
  // A navy's special warfare (the SEALs, the SBS) went with combat arms.
  if (specialty === 'infantry' && branch === 'navy') {
    const from = COMBAT[cc] ?? COMBAT.default;
    return year < from ? `Special warfare is closed to women until ${from >= 9999 ? 'further notice' : from}` : null;
  }
  if (specialty === 'engineer' && ['army', 'marines'].includes(branch)) {
    const from = ENGINEERS[cc] ?? COMBAT[cc] ?? COMBAT.default;
    return year < from ? `Combat engineering is closed to women until ${from >= 9999 ? 'further notice' : from}` : null;
  }
  if (specialty === 'aviation') {
    const from = cc === 'RU' ? RU_FLYING_AGAIN : FLYING[cc] ?? FLYING.default;
    return year < from ? `Military flying is closed to women until ${from}` : null;
  }
  return null;
}
/** Special forces selection: open to women with combat arms. */
export function specialForcesClosedToWomen(cc, year) {
  cc = cc ?? 'US';
  if (wartime(cc, year)) return null;
  const from = COMBAT[cc] ?? COMBAT.default;
  return year < from ? `Special forces selection is closed to women${from >= 9999 ? '' : ` until ${from}`}` : null;
}
