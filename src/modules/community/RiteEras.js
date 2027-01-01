/**
 * When each rite and pilgrimage in FaithBodies.RITES could be made (FaithInstitutions.riteCheck
 * asks riteEraBlock). Pure data and one helper, so the Community tab can use it.
 *
 *   Lourdes      the apparitions were in 1858; the bishop recognised them in 1862.
 *   Uman         Rebbe Nachman's grave, a pilgrimage since 1811, closed by the Soviet state;
 *                Approximation: reopened to the mass pilgrimage from 1989.
 *   The Kotel    Jews barred from the Western Wall under Jordanian rule, 1948–67.
 *   Karbala      Arbaeen processions banned under the Baath regime; Approximation: 1977–2003.
 *   Birthright   free trips from 1999. A Holy Land tour: Thomas Cook's from 1869.
 *   Vipassana    the ten-day courses taught from 1969. Short-term mission trips: from the 1960s.
 *   UU General Assembly: the Unitarian Universalist Association was formed in 1961.
 *   Bat mitzvah  the first, Judith Kaplan's, in 1922.
 */
import { yearNow } from '../world/Eras.js';
import { hajjBlock } from '../world/lived/Pilgrimage.js';

/** riteId: [from, until?, why closed (for the window, or before 'from')] */
export const RITE_ERAS = {
  lourdes: [1862, null, 'Not yet a place of pilgrimage'],
  uman: [1811, null, 'The Soviet state forbids the pilgrimage', [1917, 1989]],
  kotel: [1800, null, 'Jordan bars Jews from the Western Wall', [1948, 1967]],
  karbala: [1800, null, 'The regime has banned the Arbaeen walk', [1977, 2003]],
  birthright: [1999, null, 'Not yet founded (1999)'],
  holyLand: [1869, null, 'No tours yet'],
  vipassana: [1969, null, 'These courses began in 1969'],
  missionTrip: [1960, null, 'Not yet done (from the 1960s)'],
  ga: [1961, null, 'The UUA was formed in 1961'],
  templeMarriage: [1846, null, 'No temple yet'],
  // Coming of age (FaithInstitutions.comingOfAge): Judith Kaplan's bat mitzvah, New York, 1922, the first;
  // Approximation: Orthodox girls' bat mitzvah celebrations from the mid-1970s.
  batMitzvah: [1922, null, 'No bat mitzvah for girls yet (the first was in 1922)'],
  batMitzvahOrth: [1975, null, 'No bat mitzvah for Orthodox girls yet'],
};

/** Why a rite can't be made in this year (null: it can). */
export function riteEraBlock(state, riteId) {
  if (riteId === 'hajj') return hajjBlock(state);
  const e = RITE_ERAS[riteId];
  if (!e || !state?.era) return null;
  const y = yearNow(state);
  if (y < e[0]) return e[2];
  if (e[3] && y >= e[3][0] && y < e[3][1]) return e[2];
  return null;
}
