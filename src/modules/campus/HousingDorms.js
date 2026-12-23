/**
 * Dorms: campus housing as provided housing. Room & board is billed with
 * tuition (cash first, then student loans; the GI Bill housing allowance and
 * academies cover it). Housing status reads 'dorm' while you live there.
 */
import { onCampus } from './Network.js';
import { yearNow } from '../world/Eras.js';

/**
 * Where a student lives, as it was: the American dorm (cinderblock and a meal plan after the 1950s
 * building boom), a room in hall in Britain and the dominions, and on the Continent, before the
 * postwar residences, a rented student room in a landlady's flat. Approximate dates.
 */
function lodgingWords(state) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  if (['US', 'CA'].includes(cc)) return y >= 1955 ? 'You moved into a dorm — cinderblock walls, a roommate and a meal plan.' : 'You moved into a residence hall: a shared room, a housemother and meals in the commons.';
  if (['GB', 'IE', 'AU', 'NZ', 'ZA', 'IN'].includes(cc)) return 'You took a room in hall: a gas ring, a shared bathroom down the corridor and dinner in hall.';
  if (y < 1950) return 'You took a student room in a landlady\'s flat near the university: a bed, a desk, a stove and her rules about visitors.';
  return 'You moved into a student residence: a small room of your own and a shared kitchen on the corridor.';
}

export const ROOM_AND_BOARD = { state: 12500, private: 15500, elite: 17500, academy: 0 };

export function moveIntoDorm(ctx, { quiet = false } = {}) {
  const { state } = ctx;
  if (!onCampus(state)) return ctx.toast('Dorms are for full-time students at a residential campus.', 'warn');
  if (state.campus.housing === 'dorm') return;
  if (state.housing.rental) {
    ctx.log('You gave up your apartment for student lodgings.', '🔑');
    state.housing.rental = null;
  }
  state.campus.housing = 'dorm';
  if (!quiet) ctx.log(state.campus.academy ? 'You moved into the barracks.' : lodgingWords(state), '🛏️');
}

export function leaveDorm(ctx, reason) {
  const { state } = ctx;
  if (state.campus.housing !== 'dorm') return;
  state.campus.housing = null;
  // Students go back home unless they rent or own something.
  if (!state.housing.rental && !state.housing.properties.some((p) => p.use === 'primary')) state.housing.withParents = true;
  if (reason) ctx.log(reason, '📦');
}

/** Yearly room & board while in the dorms. */
export function dormTick(ctx) {
  const { state } = ctx;
  const e = state.education.enrolled;
  if (state.campus.housing !== 'dorm') return;
  if (!onCampus(state)) return leaveDorm(ctx, 'You moved out of the dorms.');
  const cost = ROOM_AND_BOARD[e.schoolId] ?? 0;
  if (!cost || e.giBillThisYear) return;
  const fromCash = Math.max(0, Math.min(cost, Math.floor(state.finances.cash) - 1000));
  if (fromCash) ctx.spend(fromCash, 'Room & board');
  if (cost > fromCash) state.finances.loans += cost - fromCash;
}
