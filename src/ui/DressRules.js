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
 *                           then international (UN, NATO) and foreign awards. Unofficial prizes
 *                           (a charity's mentor award, a sports medal, Officer of the Year, a
 *                           Nobel) are not worn on uniform. An official medal recorded without
 *                           ribbon colours of its own (a Prisoner of War Medal, a UN or NATO medal,
 *                           a unit citation) is worn all the same, in the ribbon the medal case
 *                           gives it (ribbonFor).
 *   ribbonLayout(n)         how a rack of n ribbons is laid out on the left breast;
 *   medalLayout(n)          likewise for full-size medals on parade.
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
  // International (UN, NATO) medals after the national ones; then the awards of foreign bodies
  // (the Order of Malta, a dynastic order, the Order of St John's own medals). A foreign state's award
  // goes after all of these (wearOrder adds 10 for another country's).
  [7, (h) => h.source === 'international'],
  [9, (h) => h.source === 'foreign' && (!h.country || h.order == null)],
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
/** The bodies whose awards go on a uniform (not a charity's, a sport's, a studio's or an honorary rank). */
const OFFICIAL = ['military', 'civil', 'order', 'foreign', 'international', 'emergency'];
/** A name that is a decoration, a medal or an order's insignia... */
const MEDAL_NAME = /Medal|Médaille|Medaille|Medaglia|Medalla|Cross\b|Croix|Kreuz|\bStar\b|Order\b|Commendation|Citation|Combat Bar|Ribbon|Decoration|Hero of|Legion|\b(?:Knight|Dame|Companion|Officer|Member|Commander|Serving Brother|Serving Sister)\b.*\bof\b/i;
/** ...and one that is a prize, a title or a mention that is not worn. */
const NOT_WORN = /Prize|Award\b|of the Year|Promoted|^Honorary|Force Commander,|Named on|portrait|Regimental thanks|\blist\b|wings|Pilot-Cosmonaut|Father of|Mother of|Best Picture|Nobel|Hammarskj|Lasker|Society/i;
/** Worn on a uniform: an official award with a ribbon of its own, or an official medal recorded without one. */
export const wearable = (h) => Boolean(h) && !h.sport && h.source !== 'community' && h.wearable !== false
  && (Boolean(h.ribbon) || (OFFICIAL.includes(h.source) && MEDAL_NAME.test(h.name ?? '') && !NOT_WORN.test(h.name ?? '')));

export function wearOrder(honors, cc = null) {
  return (honors ?? []).filter(wearable)
    .map((h, i) => ({ h, i, k: (cc && h.country && h.country !== cc ? 10 : 0) + rankOf(h) }))
    .sort((a, b) => a.k - b.k || (a.h.precedence ?? 99) - (b.h.precedence ?? 99) || a.i - b.i)
    .map((x) => x.h);
}

/* Honours that don't define a ribbon get one of their own, worked out from the name so the same
   award always looks the same (in the medal case and on the uniform) and different awards never share the default. */
const RIBBON_PALETTE = ['#1f3f8f', '#c8102e', '#f2c400', '#0a7d3b', '#6b2c91', '#e8742a', '#00a3c4', '#7a1f1f', '#2e2e2e', '#ffffff', '#4a8c2a', '#d64f9b', '#8a6d3b', '#14335c'];
const hashOf = (str) => { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function ribbonFor(h) {
  if (Array.isArray(h.ribbon) && h.ribbon.length) return h.ribbon;
  const key = h.order ?? h.baseName ?? h.name ?? h.id ?? '';
  const n = hashOf(key);
  const pick = (i) => RIBBON_PALETTE[(n >>> (i * 4)) % RIBBON_PALETTE.length];
  const a = pick(0); let b = pick(1); let c = pick(2);
  if (b === a) b = RIBBON_PALETTE[(RIBBON_PALETTE.indexOf(a) + 5) % RIBBON_PALETTE.length];
  if (c === a || c === b) c = RIBBON_PALETTE[(RIBBON_PALETTE.indexOf(b) + 3) % RIBBON_PALETTE.length];
  switch (n % 5) {
    case 0: return [[a, 3], [b, 1], [a, 3]]; // a centre stripe
    case 1: return [[b, 1], [a, 4], [b, 1]]; // edge stripes
    case 2: return [[a, 1], [b, 1], [c, 1]]; // three bands
    case 3: return [[a, 2], [b, 1], [c, 1], [b, 1], [a, 2]]; // stripes within stripes
    default: return [[a, 1], [c, 1], [a, 1], [c, 1], [a, 1]]; // pinstripes
  }
}

/**
 * Where each ribbon of a rack of n goes on the left breast (the chest from x 62 to 79, below the
 * shoulder strap): three to a row up to nine, four to a row beyond (as the American services and
 * the Commonwealth's both mount a long rack), the senior ribbon at the top nearest the centre of the
 * chest and a part-filled top row centred over the one below. Four rows at most fit above the
 * pocket: a longer rack shows its sixteen senior ribbons, the rest counted (more: n - shown).
 * Approximation: real racks are cut to the lapel; this keeps every ribbon legible on the figure.
 */
export function ribbonLayout(n) {
  const per = n > 9 ? 4 : 3;
  const shown = Math.min(n, per * 4);
  const w = per === 3 ? 5.2 : 3.9;
  const step = per === 3 ? 5.8 : 4.3;
  const rows = Math.ceil(shown / per);
  const first = shown - (rows - 1) * per;
  const top = 60 - (Math.min(rows, 3) - 1) * 3.4;
  const at = Array.from({ length: shown }, (_, i) => {
    const row = i < first ? 0 : 1 + Math.floor((i - first) / per);
    const col = i < first ? i : (i - first) % per;
    const inRow = row === 0 ? first : per;
    return { x: 62 + col * step + ((per - inRow) * step) / 2, y: top + row * 3.4, w, h: 2.8 };
  });
  return { at, more: n - shown };
}

/**
 * Full-size medals on the dress tunic: four to a row up to eight; beyond, five to a row, overlapping
 * a little as medals court-mounted on one bar do, in up to three rows (fifteen medals) before the
 * belt. The senior nearest the centre of the chest, in the top row.
 */
export function medalLayout(n) {
  const per = n > 8 ? 5 : 4;
  const shown = Math.min(n, per * (per === 4 ? 2 : 3));
  const step = per === 4 ? 4.3 : 3.4;
  const at = Array.from({ length: shown }, (_, i) => ({ x: 62.2 + (i % per) * step, y: 53.5 + Math.floor(i / per) * 8.6 }));
  return { at, more: n - shown };
}

/** A ribbon's stripes as [colour, width] pairs, whether written as colours or as [colour, width]. */
export function stripesOf(h) {
  const r = h ? ribbonFor(h) : ['#8b0a1d'];
  return r.map((s) => (Array.isArray(s) ? [s[0], Number(s[1]) || 1] : [s, 1]));
}
