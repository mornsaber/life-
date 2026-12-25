/**
 * What goes on a uniform in parade (dress) order, apart from the cloth: the belt, and the medals and
 * ribbons in their order of wear. Pure rules, kept apart from the drawing (ui/Uniform.js) so they
 * can be checked.
 *
 *   paradeBelt(cc, branch, y, { officer, civil })
 *     'samBrowne'  the brown waist belt with the cross-strap over the right shoulder: army officers
 *                  of Britain and the Commonwealth (and the Royal Marines) from 1900; every army's and
 *                  air force's officers before the Second World War (the RAF's until 1940; America's
 *                  Army until 1942)
 *     'policeSam'  the cross-strap of South Asian police officers (khaki, brown leather), and of
 *                  American and Canadian police before 1960 (black leather)
 *     'sword'      naval officers (and air force officers since the war): the sword belt is worn
 *                  under the jacket (black, or gold lace for full ceremonial), so only its slings
 *                  show at the left hip; never a brown cross-strap
 *     'white'      the white belt of ratings, airmen and soldiers on parade, and constables'
 *     'none'       officers of other armies since 1945, fire and ambulance officers
 *   Approximation: departments and forces vary; these are the patterns most photographs show.
 *
 *   wearOrder(honors, cc)   the honours that go on a uniform, most senior first, in the
 *                           Commonwealth/American order of wear: the highest awards, orders,
 *                           gallantry, distinguished service, campaign and operational service,
 *                           commendations, commemorative medals, long service and good conduct,
 *                           then foreign awards. Unofficial prizes with a ribbon (a charity's
 *                           mentor award, a sports medal) are not worn on uniform.
 */

const COMMONWEALTH = ['GB', 'CA', 'AU', 'NZ', 'IN', 'PK', 'BD', 'ZA', 'LK'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'LK', 'NP'];

export function paradeBelt(cc, branch, y, { officer = false, civil = null } = {}) {
  if (civil) {
    if (civil !== 'police' || !officer) return civil === 'police' ? 'white' : 'none';
    if (SOUTH_ASIA.includes(cc)) return 'policeSam';
    if (['US', 'CA'].includes(cc) && y < 1960) return 'policeSam';
    return 'none';
  }
  if (!officer) return 'white';
  if (['navy', 'coastguard'].includes(branch)) return 'sword';
  if (branch === 'airforce') {
    // The RAF and the air forces formed from it wore the Sam Browne until 1940; a sword belt since.
    return y < 1940 ? 'samBrowne' : 'sword';
  }
  // Armies and marines.
  if (COMMONWEALTH.includes(cc) && y >= 1900) return 'samBrowne';
  if (cc === 'US') return y < 1942 ? 'samBrowne' : 'none';
  return y < 1945 ? 'samBrowne' : 'none';
}

/** Whether a drawn sword goes with this parade order: officers of the forces only, never police, fire or ambulance. */
export function paradeSword(cc, branch, y, { officer = false, civil = null } = {}) {
  if (!officer || civil) return false;
  // The US Army gave up the sword after the 1930s, the Soviet and German armies after 1945; navies,
  // marines and Commonwealth forces carry one still.
  return ['GB', 'CA', 'AU', 'NZ', 'IN', 'FR', 'PK', 'BD'].includes(cc) || ['navy', 'marines', 'coastguard'].includes(branch) || y < 1940;
}

/** Whether ribbons go on this service's working dress (not only on the dress tunic). */
export function ribbonsOnDuty(civil, cc) {
  if (!civil) return true;
  // American and Canadian police wear their commendation bars on the duty shirt; Commonwealth and
  // European police, fire and ambulance services wear medals and ribbons on the dress tunic only.
  return civil === 'police' && ['US', 'CA'].includes(cc);
}

const RANK = [
  [0, (h) => /Victoria Cross|George Cross|Medal of Honor|Cross of Valour/.test(h.name ?? '')],
  [1, (h) => Boolean(h.order) || h.source === 'order'],
  [6, (h) => /Long Service|Good Conduct|Exemplary Service|National Medal|National Police Service Medal|Ehrenzeichen|Médaille d'honneur|service badge|Imperial Service Medal/i.test(h.name ?? '')],
  [5, (h) => /Jubilee|Coronation|Centenary|Independence Medal|Commemorat/i.test(h.name ?? '')],
  [4.5, (h) => h.source !== 'military' && /Commendation|Citation|Lifesaving|Achievement/i.test(h.name ?? '')],
  // Civil awards for gallantry, then the forces' decorations and medals by their own precedence (the
  // forces' modules rank them; campaign and operational medals come after the decorations there), then
  // civil awards for distinguished and meritorious service.
  [2, (h) => h.source !== 'military' && /Gallantry|Bravery|Valou?r|Courage|George Medal|Purple Heart/i.test(h.name ?? '')],
  [2.5, (h) => h.source === 'military'],
  [3, (h) => /Distinguished|Police Medal|Fire Service|Fire Services Medal|Ambulance Service Medal|Corrections Medal|Meritorious|Public Service Medal|Emergency Services Medal|Royal Victorian Medal|KPFSM/i.test(h.name ?? '')],
];
const rankOf = (h) => RANK.find(([, f]) => f(h))?.[0] ?? 4.8;
/** Worn on a uniform: an official award with a ribbon of its own. */
export const wearable = (h) => Boolean(h?.ribbon) && !h.sport && h.source !== 'community' && h.wearable !== false;

export function wearOrder(honors, cc = null) {
  return (honors ?? []).filter(wearable)
    .map((h, i) => ({ h, i, k: (cc && h.country && h.country !== cc ? 10 : 0) + rankOf(h) }))
    .sort((a, b) => a.k - b.k || (a.h.precedence ?? 99) - (b.h.precedence ?? 99) || a.i - b.i)
    .map((x) => x.h);
}

/** A ribbon's stripes as [colour, width] pairs, whether written as colours or as [colour, width]. */
export function stripesOf(h) {
  const r = Array.isArray(h?.ribbon) ? h.ribbon : ['#8b0a1d'];
  return r.map((s) => (Array.isArray(s) ? [s[0], Number(s[1]) || 1] : [s, 1]));
}
