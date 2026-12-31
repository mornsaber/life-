/**
 * Where on the uniform each honour is worn, beyond the medal bar, and how it is drawn there.
 *
 *   placementOf(h)   'neck'      a neck badge at the collar (the Medal of Honor from its neck
 *                                ribbon, the Knight's Cross, the Pour le Mérite, the companions and
 *                                commanders of orders: CB, CMG, CVO, CBE, OM, CH, the Légion
 *                                d'honneur's commandeur, the Orders of Canada and Australia's
 *                                companions and officers, the Großes Verdienstkreuz)
 *                    'neckStar'  a neck badge and a breast star (knights and dames commander:
 *                                KBE, DBE, KCB, KCMG, KCVO; the Großes Verdienstkreuz mit Stern)
 *                    'sash'      the sash (riband) and the breast star of a grand cross
 *                    'star'      a breast star alone (the Knight Bachelor's badge, the Rising
 *                                Sun's Gold and Silver Star), on the left breast; 'starRight' the
 *                                French grand officier's, on the right
 *                    'pinned'    a cross pinned to the left breast below the medals (the Iron
 *                                Cross 1st Class, the Verdienstkreuz 1. Klasse)
 *                    'hero'      the Soviet Gold Star, worn above every other award, on every
 *                                uniform but combat dress
 *                    'breast'    on the medal bar with the rest
 *   arrange(honours) { breast, neck, stars, sash, heroes }  in order of wear
 *   The sash goes over the right shoulder to the left hip (the Garter's and the Thistle's over the
 *   left); breast stars on the left breast below the medals.
 *   When: neck badges, sashes and stars in full dress (parade, mess dress, formal occasions), not
 *   on service or combat dress, where the ribbon stands for them; the Gold Star on all but combat dress.
 *   Approximation: women wear neck badges at the collar as men do (in plain clothes they go on a bow
 *   at the left shoulder); at most two neck badges and two stars are drawn.
 */
import { badgeOnly } from './HonourPatterns.js';
import { stripesOf } from './DressRules.js';

const GOLD = '#d4a017';
const name = (h) => `${h?.name ?? ''}`;

export function placementOf(h) {
  const n = name(h);
  if (!h) return 'breast';
  if (/^Hero of (the Soviet Union|Socialist Labour|the Russian Federation|Labour)/.test(n)) return 'hero';
  if (/Medal of Honor/.test(n)) return h.pattern?.badge ? (h.pattern.badge.neck ? 'neck' : 'breast') : (h.year ?? 1944) >= 1904 ? 'neck' : 'breast';
  if (/Knight's Cross of the Iron Cross|Ritterkreuz/.test(n)) return 'neck';
  if (/Pour le Mérite/.test(n)) return 'neck';
  if (/Iron Cross, 1st Class|Eisernes Kreuz 1|[Vv]erdienstkreuz 1\. Klasse/.test(n)) return 'pinned';
  if (/Knight Bachelor/.test(n)) return 'star';
  if (/Garter|Thistle/.test(n) && /Knight|Lady|Companion/.test(n)) return 'sash';
  if (/Grand Cross|Grand Commander|Großkreuz|Grand-croix|Gran Croce|Gran Cruz|Grand Cordon|\b(GCB|GCMG|GCVO|GBE|GCSI|GCIE)\b/.test(n)) return 'sash';
  if (/Knight Commander|Dame Commander|Knight of the Order of Australia|Dame of the Order of Australia|\b(KBE|DBE|KCB|DCB|KCMG|DCMG|KCVO|DCVO|KCSI|KCIE)\b|mit Stern|Grande Ufficiale/.test(n)) return 'neckStar';
  if (/Grand officier|Grand Officer|Gold and Silver Star/.test(n)) return /Grand officier/.test(n) ? 'starRight' : 'star';
  if (/Companion of the Order of the Bath|Companion of the Order of St Michael|Companion of the Order of the (Star of India|Indian Empire)|Companions? of Honour|Order of Merit \(OM\)|^Commander of the (Order of the British Empire|Royal Victorian Order)|\b(CB|CMG|CVO|CBE|CH|OM)\)/.test(n)) return 'neck';
  if (/(Companion|Officer) of the Order of (Canada|Australia)/.test(n)) return 'neck';
  if (/^Commandeur|Commander's Cross|Komturkreuz|Commendatore|Großes Verdienstkreuz|Neck Ribbon|St\. Anna, 2nd/.test(n)) return 'neck';
  return 'breast';
}

/** The honours sorted by where they go (each list keeps the order of wear). */
export function arrange(honours) {
  const out = { breast: [], neck: [], stars: [], sash: null, heroes: [] };
  for (const h of honours ?? []) {
    const p = placementOf(h);
    if (p === 'hero') out.heroes.push(h);
    else if (p === 'neck') out.neck.push(h);
    else if (p === 'neckStar') { out.neck.push(h); out.stars.push({ h, side: 'left' }); }
    else if (p === 'sash') { if (!out.sash) out.sash = h; else out.neck.push(h); out.stars.push({ h, side: 'left' }); }
    else if (p === 'star' || p === 'starRight') out.stars.push({ h, side: p === 'starRight' ? 'right' : 'left' });
    else if (p === 'pinned') out.stars.push({ h, side: 'left', pinned: true });
    else out.breast.push(h);
  }
  return out;
}

/** The badge an honour is drawn with: its period pattern's, else a cross in the ribbon's colours. */
function badgeOf(h) {
  if (h.pattern?.badge?.shape) return h.pattern.badge;
  const s = stripesOf(h);
  const main = s.reduce((a, b) => (b[1] > a[1] ? b : a), s[0])[0];
  const n = name(h);
  if (/Bath/.test(n)) return { shape: 'maltese', metal: 'gold', fill: '#f4f4f0', centre: { fill: '#c8102e', glyph: '' } };
  if (/Iron Cross|Ritterkreuz|Eisernes/.test(n)) return { shape: 'pattee', metal: 'silver', fill: '#111111' };
  if (/Companions? of Honour/.test(n)) return { shape: 'disc', metal: 'gold', ring: '#1f6f43' };
  if (/Order of Merit \(OM\)/.test(n)) return { shape: 'pattee', metal: 'gold', fill: '#c8102e', centre: { fill: '#1f3f8f', glyph: '' } };
  if (/Verdienst/.test(n)) return { shape: 'pattee', metal: 'gold', fill: '#c8102e' };
  return { shape: 'pattee', metal: 'gold', fill: '#f4f4f0', centre: { fill: main, glyph: '' } };
}
const ribbonCol = (h) => {
  if (h.pattern?.stars) return '#3f8fd2';
  const s = stripesOf(h);
  return s.reduce((a, b) => (b[1] > a[1] ? b : a), s[0])[0];
};
const f = (n) => Number(n.toFixed(2));

/** The neck badges: the ribbon round the collar, each badge below the knot (the second lower). */
export function neckSvg(list) {
  return list.slice(0, 2).map((h, i) => {
    const col = ribbonCol(h);
    const by = 49.6 + i * 6.2;
    const stars = h.pattern?.stars ? [57.6, 60, 62.4].map((x) => `<circle cx="${x}" cy="${f(by - 3.6)}" r=".38" fill="#fff"/>`).join('') : '';
    const pad = i === 0
      ? `<path d="M54.4 41.6 Q57 45.6 59.2 ${f(by - 2.6)} L60.8 ${f(by - 2.6)} Q63 45.6 65.6 41.6" fill="none" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/>${h.pattern?.stars ? `<rect x="56.8" y="${f(by - 4.6)}" width="6.4" height="2" rx=".4" fill="${col}"/>${stars}` : ''}`
      : `<path d="M58.6 ${f(by - 5.2)} V${f(by - 2.4)} M61.4 ${f(by - 5.2)} V${f(by - 2.4)}" stroke="${col}" stroke-width="1.2"/>`;
    return `<g data-neck="${i}"><title>${h.name ?? ''}</title>${pad}${badgeOnly(badgeOf(h), 60, by, 2.5)}</g>`;
  }).join('');
}

/** The sash of a grand cross, over the right shoulder (the viewer's left) to the left hip; the Garter's and the Thistle's the other way. */
export function sashSvg(h) {
  if (!h) return '';
  const s = stripesOf(h);
  const left = /Garter|Thistle/.test(name(h));
  const [x1, y1, x2, y2] = left ? [74.6, 46.2, 43.4, 94.4] : [45.4, 46.2, 76.6, 94.4];
  const dx = x2 - x1; const dy = y2 - y1; const len = Math.hypot(dx, dy);
  const nx = -dy / len; const ny = dx / len;
  const total = s.reduce((a, [, w]) => a + w, 0);
  const W = 4.6;
  let at = -W / 2;
  const bands = s.map(([c, w]) => {
    const bw = (W * w) / total; const mid = at + bw / 2; at += bw;
    return `<path d="M${f(x1 + nx * mid)} ${f(y1 + ny * mid)} L${f(x2 + nx * mid)} ${f(y2 + ny * mid)}" stroke="${c}" stroke-width="${f(bw + 0.05)}"/>`;
  }).join('');
  const bx = x2 + (left ? 1.4 : -1.4); const by = y2 - 1;
  return `<g data-sash="${left ? 'left' : 'right'}"><title>${h.name ?? ''}</title>${bands}<path d="M${f(x1 + nx * W / 2)} ${f(y1 + ny * W / 2)} L${f(x2 + nx * W / 2)} ${f(y2 + ny * W / 2)} M${f(x1 - nx * W / 2)} ${f(y1 - ny * W / 2)} L${f(x2 - nx * W / 2)} ${f(y2 - ny * W / 2)}" stroke="rgba(0,0,0,.25)" stroke-width=".3"/><circle cx="${f(bx)}" cy="${f(by - 2.4)}" r="1.6" fill="${s[0][0]}" stroke="rgba(0,0,0,.3)" stroke-width=".3"/>${badgeOnly(badgeOf(h), f(bx), f(by + 1), 2.4)}</g>`;
}

/** Breast stars (and pinned crosses) on the left breast below the medals, the French grand officier's on the right. */
export function starsSvg(stars, top) {
  const left = stars.filter((s) => s.side === 'left').slice(0, 2);
  const right = stars.filter((s) => s.side === 'right').slice(0, 1);
  const y = f(Math.max(71, top));
  const draw = ({ h, pinned }, cx) => (pinned
    ? `<g data-pinned="1"><title>${h.name ?? ''}</title>${badgeOnly(badgeOf(h), cx, y, 2.6)}</g>`
    : `<g data-star="1"><title>${h.name ?? ''}</title>${badgeOnly({ shape: 'star8', metal: /Bath|Garter|British Empire|Michael/.test(name(h)) ? 'silver' : 'gold' }, cx, y, 3.6)}<circle cx="${cx}" cy="${y}" r="1.4" fill="${ribbonCol(h)}" stroke="${GOLD}" stroke-width=".35"/></g>`);
  return left.map((s, i) => draw(s, f(72.6 - i * 7.8))).join('') + right.map((s) => draw(s, 47.4)).join('');
}

/** The Gold Stars above the ribbons: each on its red pad. Returns { svg, h } (the height they take). */
export function heroSvg(heroes, y = 52.4) {
  if (!heroes.length) return { svg: '', h: 0 };
  const shown = heroes.slice(0, 3);
  const svg = shown.map((h, i) => {
    const cx = f(76 - i * 4.4);
    return `<g data-hero="${i}"><title>${h.name ?? ''}</title><rect x="${f(cx - 1.4)}" y="${y}" width="2.8" height="1.5" fill="#c8102e" stroke="${GOLD}" stroke-width=".2"/>${badgeOnly({ shape: 'goldStar', metal: 'gold' }, cx, f(y + 3.4), 1.9)}</g>`;
  }).join('');
  return { svg, h: 6 };
}
