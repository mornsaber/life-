/**
 * A dependency-free meeting point between the business engine and the named firms
 * (world/NamedFirms.js registers; business/BusinessEngine.js asks), so neither has to import the
 * other and load order never matters.
 */
let buyer = null;
export const setGreatBuyer = (fn) => { buyer = fn; };
/** A great firm of the day in these lines of work that might buy a business: its name, or null. */
export const greatBuyer = (professions, cc, y, pickIndex) => buyer?.(professions, cc, y, pickIndex) ?? null;

let lookup = { byId: () => null, nameOf: () => null, boards: () => [] };
export const setFirmLookup = (l) => { lookup = { ...lookup, ...l }; };
/** A named firm by id: { id, ngo, intl, kind } (null: none). */
export const firmInfo = (id) => (id ? lookup.byId(id) : null);
/** A named firm's name in year y (null: not trading then). */
export const firmNameAt = (id, y) => lookup.nameOf(id, y);
/** Names of firms (or charities) trading in a country in a year, for board seats. */
export const boardFirms = (cc, y, ngo) => lookup.boards(cc, y, ngo);
