/**
 * What kind of prison you are in, by place and year, and the rules of release and study that go
 * with it (read by legal/Prison.js, legal/JusticeSystem.js and crime/PrisonLife.js; the yearly
 * life of each regime is in legal/PrisonEras.js).
 *
 *   regimeOf    lease (convict leasing, US South to 1928), chaingang (to the 1950s), transport
 *               (a convict in Australia before a ticket of leave), bagne (French Guiana),
 *               gulag, robben (Robben Island's political section, 1962–1991), supermax (a
 *               security housing unit, the US from 1983).
 *   paroleBar   why the parole board (or the yearly early-release roll) doesn't apply: no parole
 *               for transported convicts, from the bagne, in the camps, for Robben Island's
 *               politicals; none for federal crimes after 1 November 1987 (the Sentencing Reform
 *               Act of 1984: good-conduct time instead); none before parole boards spread in
 *               the US (Elmira, New York, 1876; most states by the 1910s).
 *   collegeBar  Pell grants for prisoners: 1972–1994, cut off by the 1994 crime bill, restored
 *               in 2023. In between almost every prison college program in America closed.
 */
import { yearNow } from '../world/Eras.js';

const cc = (state) => state.character?.countryId ?? 'US';

export function regimeOf(state, inc = state.legal?.incarceration) {
  if (!inc || inc.deathRow) return null;
  const f = inc.facility ?? '';
  if (inc.shu) return 'supermax';
  if (inc.robben) return 'robben';
  if (/^leased by the state/.test(f)) return 'lease';
  if (f === 'a county chain gang') return 'chaingang';
  if (inc.transported && !inc.ticket) return 'transport';
  if (/Guiana|Devil/.test(f)) return 'bagne';
  if (/Gulag/.test(f)) return 'gulag';
  return null;
}

/** A reason there is no parole this year, or null. */
export function paroleBar(state, inc = state.legal?.incarceration) {
  if (!inc) return null;
  const regime = regimeOf(state, inc);
  if (regime === 'transport') return 'A transported convict waits for a ticket of leave, not a parole board';
  if (regime === 'bagne') return 'No parole from the bagne: a pardon at best';
  if (regime === 'gulag') return 'No parole board in the camps: you serve the term, or an amnesty comes';
  if (regime === 'robben' || (inc.robben && inc.political)) return 'Political prisoners on Robben Island served every day of their sentences';
  if (cc(state) === 'US' && inc.kind === 'federal' && (inc.since ?? 0) >= 1988) return 'No federal parole for crimes after 1 November 1987: good-conduct time instead (release at about 85% of the term)';
  // A political prisoner of a regime (legal/PrisonDays.js) waits for an amnesty, not a board.
  if (inc.polKey) return 'No parole for political prisoners: an amnesty, a pardon, or the regime\'s fall';
  // Britain and Ireland: no parole board before the Criminal Justice Act 1967 (legal/PrisonDays.js has the remission).
  if (['GB', 'IE'].includes(cc(state)) && yearNow(state) < 1968) return 'No parole board until 1967: remission for good conduct, or a licence, instead';
  // Approximation: state parole boards spread from Elmira (1876) to most states by the 1910s.
  if (cc(state) === 'US' && yearNow(state) < 1900) return 'No parole board here yet: only a governor\'s pardon lets you out early';
  return null;
}

/** A reason prison college isn't on offer this year, or null. */
export function collegeBar(state) {
  const y = yearNow(state);
  if (cc(state) === 'US' && y >= 1995 && y < 2023) return 'The 1994 crime bill ended Pell grants for prisoners, and the college program closed. You read what the library had and kept the habit of study.';
  return null;
}
