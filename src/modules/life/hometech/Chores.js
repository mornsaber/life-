/**
 * Housework without the machines. Time-use studies of the 1920s–50s (the US Bureau of Home
 * Economics, Mass-Observation in Britain) found a week's washing by hand took most of a day, and a
 * house without a tap meant hours carrying water. Each thing a home lacks adds hours to your week.
 *
 *   Who did it   before 1975 the housework fell on women; a man did a fraction. After, it was shared
 *                more (still not evenly). A house with servants (the well-off, to 1940) hardly felt it.
 *   Approximation: hours rounded from those studies; they apply only once you keep a home of your own.
 */
import { yearNow } from '../../world/Eras.js';
import { priceLevel } from '../../world/Countries.js';

/** Hours a week a home without it took. */
export const CHORE_HOURS = { water: 5, washer: 5, electric: 2, fridge: 1, vacuum: 1 };

export function extraChoreHours(state) {
  if ((state.character?.age ?? 0) < 18) return 0;
  const h = state.housing;
  if (!h?.rental && !(h?.properties ?? []).some((p) => p.use === 'primary')) return 0;
  const owned = state.homeGadgets?.owned ?? {};
  const raw = Object.entries(CHORE_HOURS).reduce((n, [id, hrs]) => n + (owned[id] ? 0 : hrs), 0);
  if (!raw) return 0;
  const y = yearNow(state);
  const servants = y < 1940 && (state.finances?.lastYear?.living ?? 0) > 30000 * priceLevel(state);
  const share = servants ? 0.2 : state.character.gender === 'female' ? (y < 1975 ? 1 : 0.7) : (y < 1975 ? 0.2 : 0.5);
  return Math.round(raw * share);
}

/** What the house is missing that costs you time: [{ id, hours }]. */
export const choresMissing = (state) => Object.entries(CHORE_HOURS).filter(([id]) => !state.homeGadgets?.owned?.[id]).map(([id, hours]) => ({ id, hours }));
