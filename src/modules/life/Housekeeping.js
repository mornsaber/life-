/**
 * Keeping long games light: the save grows with every year of world history, organisation
 * minutes and local ballot results. Once a decade, trim the oldest entries of lists that only
 * ever look back a few years. (The yearly log already folds old years into summaries.)
 *
 * A new generation starts from a fresh world, so a dynasty's save stays about the size of one life.
 */
const CAPS = { world: 50, org: 40, union: 40, local: 60 };
const trim = (list, n) => (Array.isArray(list) && list.length > n ? list.splice(0, list.length - n).length : 0);

/**
 * The world's war record keeps every war of the countries this life belongs to (where you live,
 * your citizenships: your medals, your veterans' benefits, your memoir read it), and the latest of
 * everyone else's. (A world war alone ends a war in some two hundred countries and colonies.)
 */
function trimWars(state) {
  const list = state.world?.history;
  if (!Array.isArray(list) || list.length <= CAPS.world) return 0;
  const own = new Set([state.character?.countryId, ...(state.character?.citizenships ?? [])].filter(Boolean));
  const others = list.filter((h) => !own.has(h.country));
  const drop = new Set(others.slice(0, Math.max(0, others.length - CAPS.world)));
  if (!drop.size) return 0;
  state.world.history = list.filter((h) => !drop.has(h));
  return drop.size;
}

export function prune(state) {
  let dropped = 0;
  dropped += trimWars(state);
  for (const o of Object.values(state.orgs?.byId ?? {})) dropped += trim(o?.history, CAPS.org);
  for (const u of Object.values(state.unions?.byId ?? {})) dropped += trim(u?.history, CAPS.union);
  for (const place of Object.values(state.civic?.local ?? {})) dropped += trim(place?.history, CAPS.local);
  return dropped;
}

export const HousekeepingModule = {
  id: 'housekeeping',
  order: 999,
  onAgeUp(ctx) {
    if (ctx.state.character.age % 10 === 0) prune(ctx.state);
  },
};
