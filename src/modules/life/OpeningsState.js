/**
 * Openings you were offered and haven't taken up yet (life/Openings.js makes them): read by the
 * menus, which highlight the row that leads to each one, and by the "This Year" ideas.
 * A leaf: no imports, so any view can use it.
 *
 * state.openings = { made: { [id]: age }, live: [{ id, tab, set, icon, label, why, until }] }
 */

const count = (o) => Object.keys(o ?? {}).length;
/** Taken up: the opening closes the moment you're in, not at your next birthday. */
export const TAKEN = {
  schoolSide: (s) => count(s.hobbies) > 0,
  pastime: (s) => count(s.hobbies) > 0,
  fireCompany: (s) => Boolean(s.emergency?.fire),
  ownShop: (s) => Boolean(s.business?.current),
  writing: (s) => Boolean(s.works?.list?.length),
  volunteering: (s) => count(s.service?.roles) > 0,
  society: (s) => Boolean(s.society),
  bench: (s) => Boolean(s.judiciary?.lay),
};

/** The openings still standing this year (each stays a few years, or until you take it up). */
export function liveOpenings(state) {
  const age = state?.character?.age ?? 0;
  return (state?.openings?.live ?? []).filter((o) => o.until >= age && !TAKEN[o.id]?.(state));
}

/** The opening a menu row leads to (same tab, and the same sub-screen when the row has one). */
export function openingFor(state, tab, set) {
  return liveOpenings(state).find((o) => o.tab === tab && (o.set ?? '') === (set ?? '')) ?? null;
}
