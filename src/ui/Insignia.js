/**
 * Rank insignia, drawn as small SVGs: what a uniform actually shows.
 *
 *   US military   enlisted chevrons and rockers (a diamond or star at the top), warrant bars, gold
 *                 and silver bars, oak leaves, the eagle, and one to five stars
 *   Commonwealth  officers' pips (Bath stars) and crowns; generals' crossed sword and baton;
 *                 other ranks' chevrons
 *   Police        US: chevrons for corporals and sergeants, bars, oak leaves and stars for command;
 *                 UK: chevrons, pips and crowns, crossed tipstaves for chief officers
 *   Fire          bugles: one for a lieutenant, two for a captain, two crossed for a battalion chief,
 *                 more for the chiefs
 */
import { localAgency } from '../modules/world/LocalAgencies.js';
import { drawGlyphs, setCrownStyle, swordAlong, batonAlong } from './InsigniaShapes.js';
import { metalize } from './MetalFinish.js';
import { crownOf } from '../modules/world/Crown.js';
import { eraYear, PRESENT, getEraState, periodRank, periodText, periodTitle } from '../modules/world/Eras.js';
import { stateIdHook } from '../modules/life/StateIdHook.js';
/** The Länder of the GDR, for the Volkspolizei's badge (world/PeriodRungs.js has its ranks). */
const EAST_LAENDER = ['DE-SN', 'DE-TH', 'DE-BB', 'DE-ST', 'DE-MV'];
import { colonialRuler } from '../modules/world/ColonialForces.js';
import { PACKS } from '../modules/world/packs/index.js';
import { branchOf } from '../modules/military/MilitaryEngine.js';
import { astronautWings as drawnAstronautWings } from './Wings.js';
const GOLD = '#d4a017';
const SILVER = '#c9ced6';
import { policeShield, sheriffStar, fireCross, emsShield, brunswickStar, capStar, polizeistern, rfWreath, flamingGrenade, itEagle, militsiyaCockade } from './Badges.js';
import { badgeNumber, seniorityNumber, rankWord, badgeTier, badgeDevice, TOP_BADGE } from '../modules/career/BadgeNumbers.js';

const svg = (w, body, h = 34) => `<svg class="insignia-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${metalize(drawGlyphs(body))}</svg>`;
/** A badge that is worn on the collar (a collar tab, a gorget patch, collar lace), the cuff or the chest: ui/RankPlacement.js reads the mark. */
const wornOn = (where, html) => String(html).replace('<svg class="insignia-svg"', `<svg class="insignia-svg" data-worn="${where}"`);

/* --- primitives ---------------------------------------------------- */
const chevrons = (n, rockers = 0, center = '', color = GOLD) => {
  let body = '';
  for (let i = 0; i < n; i++) body += `<path d="M4 ${10 + i * 5} L17 ${2 + i * 5} L30 ${10 + i * 5}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
  for (let i = 0; i < rockers; i++) body += `<path d="M4 ${22 + i * 4} Q17 ${30 + i * 4} 30 ${22 + i * 4}" fill="none" stroke="${color}" stroke-width="3"/>`;
  if (center === 'star') body += `<text x="17" y="${12 + n * 5}" font-size="9" text-anchor="middle" fill="${color}">★</text>`;
  if (center === 'diamond') body += `<rect x="14" y="${8 + n * 5}" width="6" height="6" transform="rotate(45 17 ${11 + n * 5})" fill="${color}"/>`;
  return svg(34, body, 40);
};
/**
 * American bars of rank, as struck: each bar 3/8 by 1 inch (here 7 by 19), with a raised rim; a
 * captain's two joined at the ends into one piece ("railroad tracks"). Elsewhere (Italy's and
 * Indonesia's, Israel's bronze) the bars stand apart.
 */
const bars = (n, color, { joined = n === 2, rimless = false } = {}) => {
  // (Round the width so the viewBox stays on whole units.)
  const W = 7; const gap = 3.5; const w = 10 + n * W + (n - 1) * gap;
  const x = (i) => 5 + i * (W + gap);
  const bar = (i) => `<rect x="${x(i)}" y="7.5" width="${W}" height="19" rx="1.1" fill="${color}"/>${rimless ? '' : `<rect x="${x(i) + 1.3}" y="8.8" width="${W - 2.6}" height="16.4" rx=".6" fill="none" stroke="rgba(0,0,0,.28)" stroke-width=".45"/>`}`;
  const bridges = joined && n > 1 ? Array.from({ length: n - 1 }, (_, i) => `<path d="M${x(i) + W - 0.2} 8.4 H${x(i + 1) + 0.2} V10 H${x(i) + W - 0.2} Z M${x(i) + W - 0.2} 24 H${x(i + 1) + 0.2} V25.6 H${x(i) + W - 0.2} Z" fill="${color}"/>`).join('') : '';
  return svg(w, `${bridges}${Array.from({ length: n }, (_, i) => bar(i)).join('')}`);
};
const warrant = (n) => svg(34, `<rect x="5" y="11" width="24" height="12" rx="2" fill="${SILVER}"/>${Array.from({ length: n }, (_, i) => `<rect x="${8 + i * 6}" y="14" width="4" height="6" fill="#1d2b4f"/>`).join('')}`);
/** The American oak leaf (a major's gold, a lieutenant colonel's silver): a lobed leaf on its stem, the veins struck in. */
const OAK = (() => {
  const r = (v) => Math.round(v * 100) / 100;
  // Lobes down each side: [y, half-width at the lobe's tip, half-width in the notch below it].
  const L = [[7, 5.2, 3.2], [12.2, 8.4, 5], [17.6, 9.4, 5.6], [23, 8, 4], [27.2, 4.4, 1.2]];
  const segs = []; let at = [0, 2.4];
  L.forEach(([y, out, inn], i) => {
    const yn = (L[i + 1]?.[0] ?? 30) - 1.8;
    segs.push([at, [out + 1.4, y - 2.4], [out, y]]); segs.push([[out, y], [out - 0.4, y + 2.2], [inn, yn]]);
    at = [inn, yn];
  });
  const right = segs.map(([, c, e]) => `Q${r(15 + c[0])} ${r(c[1])} ${r(15 + e[0])} ${r(e[1])}`).join(' ');
  const left = [...segs].reverse().map(([st, c]) => `Q${r(15 - c[0])} ${r(c[1])} ${r(15 - st[0])} ${r(st[1])}`).join(' ');
  return `M15 2.4 ${right} L15.8 31.6 H14.2 L${r(15 - at[0])} ${r(at[1])} ${left} Z`;
})();
const leaf = (color) => svg(30, `<path d="${OAK}" fill="${color}"/><path d="M15 5 V30 M15 12 L20.5 10 M15 17.5 L21.5 16 M15 23 L20.5 22 M15 12 L9.5 10 M15 17.5 L8.5 16 M15 23 L9.5 22" stroke="rgba(0,0,0,.3)" stroke-width=".8" fill="none"/>`);
const eagle = () => svg(36, `<text x="18" y="25" font-size="22" text-anchor="middle" fill="${SILVER}">🦅</text>`);
const stars = (n, color = SILVER) => svg(Math.max(16, n * 13 + 4), Array.from({ length: n }, (_, i) => `<text x="${9 + i * 13}" y="23" font-size="15" text-anchor="middle" fill="${color}">★</text>`).join(''));
const pips = (n, crown = false, color = GOLD, emblem = '♛', pip = '✦') => svg(10 + (n + (crown ? 1 : 0)) * 12, `${crown ? `<text x="11" y="23" font-size="15" text-anchor="middle" fill="${color}">${emblem}</text>` : ''}${Array.from({ length: n }, (_, i) => `<text x="${(crown ? 23 : 11) + i * 12}" y="23" font-size="13" text-anchor="middle" fill="${color}">${pip}</text>`).join('')}`);
/** A field marshal: two batons crossed in a wreath of laurel, the crown (or the nation's emblem) above. */
const laurel = (side) => { const k = side < 0 ? -1 : 1; let d = `<path d="M19 38 Q${19 + k * 17} 33 ${19 + k * 15} 14" fill="none" stroke="${GOLD}" stroke-width="1.3"/>`; for (let i = 0; i < 5; i++) { const t = 0.15 + i * 0.18; const x = 19 + k * (17 * 2 * t * (1 - t) + 15 * t * t); const y = 38 * (1 - t) * (1 - t) + 33 * 2 * t * (1 - t) + 14 * t * t; d += `<ellipse cx="${(x + k * 2).toFixed(1)}" cy="${(y - 1).toFixed(1)}" rx="1.4" ry="2.8" transform="rotate(${k * (40 - i * 12)} ${(x + k * 2).toFixed(1)} ${(y - 1).toFixed(1)})" fill="${GOLD}"/>`; } return d; };
const marshalWreath = (emblem = '♛') => svg(38, `${laurel(-1)}${laurel(1)}${batonAlong(28, 33, 10, 15, GOLD)}${batonAlong(10, 33, 28, 15, GOLD)}<text x="19" y="12" font-size="11" text-anchor="middle" fill="${GOLD}">${emblem}</text>`, 40);
/** A general officer's crossed sabre and baton (any star or crown for the grade goes beneath). */
const swordBaton = (extra = '') => svg(38, `${batonAlong(29, 22, 9, 4, GOLD)}${swordAlong(9, 23, 30, 2, GOLD)}${extra}`, extra ? 38 : 26);
/** A fire service bugle (speaking trumpet): mouthpiece, tube and bell. */
const bugle = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-11 -1.5 L5 -2.5 L11 -7 L11 7 L5 2.5 L-11 1.5 Z" fill="${GOLD}"/><rect x="-13" y="-2.5" width="3" height="5" rx="1" fill="${GOLD}"/></g>`;
const bugles = (n, crossed = false) => {
  if (!crossed) return svg(n * 11 + 10, Array.from({ length: n }, (_, i) => bugle(10 + i * 11, 17, -90)).join(''));
  const extra = Math.max(0, n - 2);
  return svg(34 + extra * 10, `${bugle(17, 17, -45)}${bugle(17, 17, 45)}${Array.from({ length: extra }, (_, i) => bugle(36 + i * 10, 17, -90)).join('')}`);
};

/** The Indian Army's junior commissioned officers' stripe (red, gold, red) beneath their stars or emblem. */
function jcoStripe(badge) {
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(badge);
  if (!m) return badge;
  const w = Math.max(22, Number(m[1])); const h = Number(m[2]);
  const inner = badge.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg class="insignia-svg" viewBox="0 0 ${w} ${h + 6}" width="${w}" height="${h + 6}" aria-hidden="true"><svg x="${(w - Number(m[1])) / 2}" y="0" width="${m[1]}" height="${h}" viewBox="0 0 ${m[1]} ${h}">${inner}</svg><rect x="3" y="${h + 0.5}" width="${w - 6}" height="1.6" fill="#b3202a"/><rect x="3" y="${h + 2.1}" width="${w - 6}" height="1.6" fill="${GOLD}"/><rect x="3" y="${h + 3.7}" width="${w - 6}" height="1.6" fill="#b3202a"/></svg>`;
}

/* --- national patterns ---------------------------------------------- */
/** German police: blue stars for the Meister ranks, silver for Kommissare, gold for the Räte. */
const BLUE = '#5b8def';
const deStars = (n, color) => svg(n * 11 + 8, Array.from({ length: n }, (_, i) => `<text x="${9 + i * 11}" y="22" font-size="13" text-anchor="middle" fill="${color}">✶</text>`).join(''));
/**
 * A shoulder board on the Russian/Soviet pattern (also China, Vietnam, the former USSR):
 * cross stripes for sergeants, a lengthwise stripe for a sergeant-major, one or two
 * lengthwise gaps for junior and senior officers, a zigzag for generals; then stars.
 */
const boardDrawn = ({ cross = 0, wide = false, wideCross = false, vstars = 0, gaps = 0, small = 0, big = 0, zigzag = false, huge = false, chev = 0 }, color = '#3d4f6e') => {
  let b = `<rect x="6" y="2" width="20" height="36" rx="4" fill="${color}" stroke="${GOLD}" stroke-width="1"/>`;
  for (let i = 0; i < cross; i++) b += `<rect x="7" y="${28 - i * 5}" width="18" height="3" fill="${GOLD}"/>`;
  if (wide) b += `<rect x="13" y="4" width="6" height="32" fill="${GOLD}"/>`;
  if (wideCross) b += `<rect x="7" y="24" width="18" height="7" fill="${GOLD}"/>`;
  for (let i = 0; i < vstars; i++) b += `<text x="16" y="${33 - i * 9}" font-size="8" text-anchor="middle" fill="${GOLD}">★</text>`;
  for (let i = 0; i < chev; i++) b += `<path d="M8 ${30 - i * 5} L16 ${25 - i * 5} L24 ${30 - i * 5}" stroke="${GOLD}" stroke-width="2.2" fill="none"/>`;
  if (gaps === 1) b += `<rect x="15" y="3" width="2" height="34" fill="${GOLD}"/>`;
  if (gaps === 2) b += `<rect x="11" y="3" width="2" height="34" fill="${GOLD}"/><rect x="19" y="3" width="2" height="34" fill="${GOLD}"/>`;
  if (zigzag) b += `<path d="M8 6 L12 10 L8 14 L12 18 L8 22 L12 26 L8 30 M24 6 L20 10 L24 14 L20 18 L24 22 L20 26 L24 30" stroke="${GOLD}" stroke-width="1.2" fill="none"/>`;
  const sp = [[16, 30], [10, 22], [22, 22], [16, 14]];
  for (let i = 0; i < small; i++) b += `<text x="${sp[i][0]}" y="${sp[i][1]}" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`;
  if (huge) b += `<text x="16" y="26" font-size="17" text-anchor="middle" fill="${GOLD}">★</text>`;
  // Four big stars (a Vietnamese senior colonel's, a general's) sit closer and a little smaller.
  const bp = big >= 4 ? [[16, 34], [16, 26], [16, 18], [16, 10]] : [[16, 32], [16, 22], [16, 12]];
  for (let i = 0; i < Math.min(4, big); i++) b += `<text x="${bp[i][0]}" y="${bp[i][1]}" font-size="${big >= 4 ? 9 : 11}" text-anchor="middle" fill="${GOLD}">★</text>`;
  return svg(32, b, 40);
};
/** Korean police: mugunghwa (rose of Sharon) leaves and flowers; Japanese police: a rank plate with bars and stars. */
const flowers = (n, leaf = false, color = SILVER) => svg(n * 12 + 8, Array.from({ length: n }, (_, i) => `<text x="${10 + i * 12}" y="23" font-size="${leaf ? 11 : 14}" text-anchor="middle" fill="${color}">${leaf ? '❦' : '✿'}</text>`).join(''));
const plate = (bars, stars, color = GOLD) => svg(40, `<rect x="2" y="6" width="36" height="22" rx="3" fill="#1d2b4f" stroke="${color}"/>${Array.from({ length: bars }, (_, i) => `<rect x="5" y="${9 + i * 4}" width="30" height="2" fill="${color}"/>`).join('')}${Array.from({ length: stars }, (_, i) => `<text x="${12 + i * 8}" y="25" font-size="7" text-anchor="middle" fill="${color}">★</text>`).join('')}`);

/** Private companies' slide-on epaulettes: plain for officers, then one to four bars. */
export const epaulette = (bars, color = SILVER) => svg(26, `<rect x="5" y="2" width="16" height="32" rx="3" fill="#20242c" stroke="#888"/><circle cx="13" cy="7" r="2" fill="${color}"/>${Array.from({ length: bars }, (_, i) => `<rect x="7" y="${28 - i * 5}" width="12" height="3" fill="${color}"/>`).join('')}`, 36);

/** Vice-regal and royal badges: a crown, alone (the sovereign) or over a lion (the Crown's representative). */
export const crownBadge = (kind = 'sovereign') => svg(34, kind === 'viceRegal'
  ? `<circle cx="17" cy="19" r="13" fill="#1d2b6f" stroke="${GOLD}"/><text x="17" y="15" font-size="10" text-anchor="middle" fill="${GOLD}">♛</text><text x="17" y="28" font-size="10" text-anchor="middle" fill="${GOLD}">🦁</text>`
  : kind === 'heir' ? `<text x="17" y="24" font-size="18" text-anchor="middle" fill="${SILVER}">⚜</text>` : kind === 'royal' ? `<text x="17" y="24" font-size="16" text-anchor="middle" fill="${SILVER}">♛</text>` : `<text x="17" y="25" font-size="22" text-anchor="middle" fill="${GOLD}">♛</text>`, 36);

/* --- military ------------------------------------------------------- */
/** Russian/Soviet-pattern shoulder boards. */
const SHOULDER = ['RU', 'BY', 'UA', 'KZ', 'UZ', 'AZ', 'AM', 'KG', 'TJ', 'MN', 'VN', 'KP', 'LA'];
const HISPANIC = ['ES', 'MX', 'AR', 'CO', 'PE', 'CL', 'VE', 'EC', 'BO', 'UY', 'PY', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'DO', 'CU'];
/**
 * An officer ladder's shape, read from its titles in the words of the year: how many company officers,
 * field officers and generals (or flag officers) it has. Ladders differ: Belarus and Kazakhstan have
 * four company grades (junior lieutenant to captain), Ukraine three from lieutenant, Vietnam four
 * field grades, Argentina and Mexico four company grades, Poland's navy no commodore. Drawing by
 * index alone gave a captain a major's star and a colonel a general's board. Null when unreadable.
 */
const FIELD_TITLE = /\b(ma[iy]or|major|maior|sojwa|comandante|kapitan 3|captain 3rd|lieutenant[ -]commander|squadron leader|capitán de corbeta|capitaine de corvette|capitano di corvetta|komandor podporucznik)\b/i;
const FLAG_TITLE = /(general|generał|tướng|admiral|admirał|amiral|almirante|ammiraglio|đô đốc|brigadier|komodor|kommodor|commodore|jang\b)/i;
const ONE_STAR_FLAG = /(commodore|komodor|kommodor|\(LH\)|lower half|flotill)/i;
export function ladderShape(nation, branch, track = 'officer') {
  if (!nation) return null;
  let titles = [];
  try { titles = (branchOf({ nation, branch })?.[track] ?? []).map((t, i) => periodRank(nation, branch, track, i, t)); } catch { return null; }
  const c = titles.findIndex((t) => FIELD_TITLE.test(t));
  const s = titles.findIndex((t, i) => i > c && FLAG_TITLE.test(t));
  if (c < 1 || s <= c) return null;
  // The rank each title is, for counting flag grades: an appointment held at a rank (India's Vice Chief
  // of the Naval Staff is a vice admiral, Nigeria's "Vice Admiral (Chief of Naval Staff)" too) is not a
  // grade of its own, or the admiral above it would be drawn a star too many.
  const ranks = titles.map((t) => String(t).replace(/\s*\((Chief[^)]*|Navy|Army|Air Force)\)\s*$/, '').trim());
  ranks.forEach((t, i) => { if (i > 0 && /^Vice Chief of the .*Staff$/i.test(t)) ranks[i] = ranks[i - 1]; });
  return { titles, ranks, c, f: s - c, g: titles.length - s, commodore: ONE_STAR_FLAG.test(titles[s]) };
}
/** Flag officer k's place among its ladder's distinct flag ranks (a rank held at two grades wears one badge). */
const flagStep = (shape, k) => new Set(shape.ranks.slice(shape.c + shape.f, shape.c + shape.f + k + 1)).size;
/** A ladder's title at index i, in the words of the year ('' when unreadable). */
function ladderTitle(nation, branch, track, i) {
  if (!nation || i < 0) return '';
  try { const t = branchOf({ nation, branch })?.[track]?.[i]; return t == null ? '' : String(periodRank(nation, branch, track, i, t)); } catch { return ''; }
}
const six = (n, color = GOLD) => svg(n * 12 + 8, Array.from({ length: n }, (_, i) => `<text x="${10 + i * 12}" y="23" font-size="14" text-anchor="middle" fill="${color}">✶</text>`).join(''));
const eight = (n, color = GOLD) => svg(n * 13 + 8, Array.from({ length: n }, (_, i) => `<text x="${10 + i * 13}" y="23" font-size="16" text-anchor="middle" fill="${color}">✷</text>`).join(''));
const diamonds = (n, color = SILVER) => svg(n * 12 + 8, Array.from({ length: n }, (_, i) => `<text x="${10 + i * 12}" y="23" font-size="13" text-anchor="middle" fill="${color}">◆</text>`).join(''));
const slashes = (n, color = '#c0392b') => svg(n * 7 + 14, Array.from({ length: n }, (_, i) => `<rect x="${7 + i * 7}" y="7" width="4" height="20" transform="rotate(20 ${9 + i * 7} 17)" fill="${color}"/>`).join(''));
/**
 * National military patterns built from the shared pieces. Each takes ('E'|'W'|'O', grade) and returns
 * the badge ('' for none); undefined falls back to the US / Commonwealth / Soviet patterns.
 */
const MIL_STYLES = {
  // People's Liberation Army: chevrons for enlisted on a green board, a stripe and stars for company
  // officers, two stripes for field officers, a gold board with stars for generals.
  CN: (k, n) => {
    const g = '#3f5b2c';
    if (k !== 'O') return board(n <= 2 ? { chev: n } : n <= 4 ? { chev: 2, cross: n - 2 } : { chev: 3, cross: Math.min(5, n - 4) }, g);
    return board([{ gaps: 1, vstars: 1 }, { gaps: 1, vstars: 2 }, { gaps: 1, vstars: 3 }, { gaps: 2, vstars: 1 }, { gaps: 2, vstars: 2 }, { gaps: 2, vstars: 3 }, { gaps: 2, small: 4 }, { zigzag: true, vstars: 1 }, { zigzag: true, vstars: 2 }, { zigzag: true, vstars: 3 }, { zigzag: true, huge: true }][Math.min(10, n - 1)], g);
  },
  // India: Commonwealth pips (five-pointed stars) with the Ashoka lion emblem in place of the crown.
  IN: (k, n) => {
    if (eraYear() < 1950) return undefined;
    const lion = '☸';
    // Sepoy plain; Lance Naik, Naik, Havildar chevrons; the junior commissioned officers stars, then the emblem.
    // The junior commissioned officers (Naib Subedar to Subedar Major) wear theirs on the red-and-gold JCO stripe; honorary officers wear an officer's plain stars.
    if (k !== 'O') return ['', chevrons(1), chevrons(2), chevrons(3), jcoStripe(pips(1, false, GOLD, lion, '★')), jcoStripe(pips(2, false, GOLD, lion, '★')), jcoStripe(pips(0, true, GOLD, lion)), pips(2, false, GOLD, lion, '★'), pips(3, false, GOLD, lion, '★')][Math.min(8, n - 1)];
    // Lieutenant two stars, captain three, major the national emblem, then emblem and stars to brigadier.
    // Major general a star, lieutenant general the emblem (the Vice Chief is one), the Chief (a general) emblem and star.
    if (n >= 7) return swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${GOLD}">${['★', '☸', '☸', '☸★'][Math.min(3, n - 7)]}</text>`);
    return [pips(2, false, GOLD, lion, '★'), pips(3, false, GOLD, lion, '★'), pips(0, true, GOLD, lion), pips(1, true, GOLD, lion, '★'), pips(2, true, GOLD, lion, '★'), pips(3, true, GOLD, lion, '★')][n - 1];
  },
  // Spain and Spanish America: six-pointed stars for lieutenants and captains, eight-pointed for field
  // officers, crossed sword and baton for generals; red slashes for corporals, gold for sergeants.
  ...Object.fromEntries(HISPANIC.map((cc) => [cc, (k, n, branch = 'army', nation = cc) => {
    if (k === 'E') return n <= 1 ? '' : n <= 3 ? slashes(n - 1) : n <= 6 ? slashes(n - 3, GOLD) : chevrons(3, n - 6);
    if (k === 'W') return six(1, SILVER);
    // Spain has three company grades; Argentina and Mexico four (a teniente primero, a capitán segundo):
    // read the ladder so a capitán keeps six-pointed stars and a coronel his eight-pointed ones.
    // Approximation: stars counted up within each tier.
    const sh = ladderShape(nation, branch ?? 'army');
    if (sh && n - 1 < sh.c) return six(Math.min(4, n));
    if (sh && n - 1 < sh.c + sh.f) return eight(Math.min(4, n - sh.c));
    if (sh) return swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${GOLD}">${'✷'.repeat(Math.min(4, flagStep(sh, n - 1 - sh.c - sh.f)))}</text>`);
    if (n >= 7) return swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${GOLD}">${'✷'.repeat(Math.min(4, n - 6))}</text>`);
    return [six(1), six(2), six(3), eight(1), eight(2), eight(3)][n - 1];
  }])),
  // Israel: chevrons for enlisted; officers' bars, then fallafel leaves; generals a sword, olive and leaves.
  IL: (k, n, branch, nation, title = '') => {
    if (k === 'E') return n <= 1 ? '' : chevrons(Math.min(3, n - 1), Math.max(0, n - 4));
    if (k === 'W') return bars(1, SILVER);
    if (n <= 3) return bars(n, '#b08d57', { joined: false });
    if (n <= 6) return svg(n * 9, Array.from({ length: n - 3 }, (_, i) => `<path d="M${10 + i * 12} 4 C${18 + i * 12} 10 ${18 + i * 12} 22 ${10 + i * 12} 30 C${2 + i * 12} 22 ${2 + i * 12} 10 ${10 + i * 12} 4 Z" fill="#b08d57"/>`).join(''));
    // By the title: a Tat-Aluf one leaf, an Aluf two (whether or not he sits on the General Staff), the
    // Rav-Aluf three; counting rungs gave the General Staff's Aluf the Chief of Staff's badge.
    const leaves = /^Rav-Aluf/.test(title) ? 3 : /^Aluf\b/.test(title) ? 2 : /^Tat-Aluf/.test(title) ? 1 : Math.min(3, n - 6);
    return swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${GOLD}">${'❦'.repeat(leaves)}</text>`);
  },
  // South Korea: bars for private to sergeant, diamonds for company officers, mugunghwa for field
  // officers, stars for generals.
  KR: (k, n) => {
    if (k === 'E') return n <= 4 ? svg(n * 7 + 12, Array.from({ length: n }, (_, i) => `<rect x="${6 + i * 7}" y="6" width="4" height="22" fill="${SILVER}"/>`).join('')) : chevrons(Math.min(3, n - 4), Math.max(0, n - 7), '', SILVER);
    if (k === 'W') return diamonds(1, GOLD);
    if (n <= 3) return diamonds(n);
    if (n <= 6) return flowers(n - 3);
    return stars(Math.min(4, n - 6), GOLD);
  },
  // Japan Self-Defense Forces: gold plates — one bar and stars for company officers, two for field,
  // none for generals; enlisted chevron-plates.
  JP: (k, n) => {
    if (k === 'E') return n <= 1 ? plate(0, 0, SILVER) : plate(Math.min(3, n - 1), Math.max(0, n - 4), SILVER);
    if (k === 'W') return plate(1, 0);
    if (n <= 3) return plate(1, n);
    // Field officers: two bars and one to three stars; generals the plain board, Shōho two stars, Shō three, the chiefs of staff four.
    if (n <= 6) return plate(2, Math.min(3, n - 3));
    return plate(0, Math.min(4, n - 5));
  },
  // The Bundeswehr: pips for lieutenants and captains, an oak wreath for field officers, gold oak and
  // pips for generals; enlisted slants and chevrons.
  DE: (k, n) => {
    if (k === 'E') return n <= 1 ? '' : n <= 3 ? slashes(n - 1, SILVER) : chevrons(Math.min(3, n - 3), Math.max(0, n - 6), '', SILVER);
    if (k === 'W') return deStars(1, SILVER);
    const wreath = (body, color) => svg(48, `<path d="M6 30 Q24 38 42 30" stroke="${color}" stroke-width="3" fill="none"/>${body}`);
    if (n <= 3) return deStars(n, SILVER);
    if (n <= 6) return wreath(Array.from({ length: n - 3 }, (_, i) => `<text x="${14 + i * 10}" y="22" font-size="12" text-anchor="middle" fill="${SILVER}">✶</text>`).join(''), SILVER);
    return wreath(Array.from({ length: Math.min(4, n - 6) }, (_, i) => `<text x="${12 + i * 9}" y="22" font-size="11" text-anchor="middle" fill="${GOLD}">✶</text>`).join(''), GOLD);
  },
};
const COMMONWEALTH = ['GB', 'AU', 'NZ', 'CA', 'IN', 'PK', 'ZA', 'IE', 'HK', 'SG', 'MY', 'NG', 'KE', 'GH', 'MT', 'GM', 'MW', 'BN', 'JM', 'BS', 'LK', 'BD', 'PG', 'SB', 'VU', 'TO', 'NP', 'BT', 'ET', 'SO', 'SS'];
/**
 * Commonwealth pips and crowns: monarchies keep the crown; republics wear their own emblem in its
 * place (Pakistan's crescent, Bangladesh's water lily, Malta's cross, Nigeria's eagle).
 */
const CW_EMBLEM = { HK: '✿', PK: '☪', ZA: '✵', IE: '✦', SG: '✶', NG: '🦅', KE: '⚔', GH: '★', MT: '✠', GM: '✵', MW: '☀', LK: '❂', BD: '✿', VU: '✵', NP: '⚔', BT: '☸', ET: '✵', SO: '★', SS: '✵' };
/** The year each became a republic (or took its own emblem): before it, the King's crown. */
const CW_REPUBLIC = { HK: 1997, PK: 1956, ZA: 1961, IE: 1922, SG: 1965, NG: 1963, KE: 1964, GH: 1960, MT: 1974, GM: 1970, MW: 1966, LK: 1972, BD: 1971, VU: 1980, SS: 2011 };
const cwEmblem = (cc) => {
  const st = getEraState();
  // A republic declared in this life wears its emblem at once, whatever the date.
  if (st?.world?.republics?.[cc]) return CW_EMBLEM[cc] ?? '✵';
  return CW_REPUBLIC[cc] && eraYear() < CW_REPUBLIC[cc] ? '♛' : CW_EMBLEM[cc] ?? '♛';
};

/* --- national families ------------------------------------------------ */
/*
 * Most of the world's armies wear one of a few families of rank, each with national touches.
 *   french      galons: stripes for officers (a lieutenant-colonel's alternate silver), stars for
 *               generals; red chevrons for corporals, gold slants for sergeants (France, francophone
 *               Africa, Haiti, Romania, Switzerland; the Portuguese galões are the same idea)
 *   italian     stellette for company officers, a gold frame for field officers, the greca for generals
 *   arab        stars, then the national emblem (Egypt's eagle, the Saudi swords, Jordan's crown,
 *               Lebanon's cedar), then crossed sword and scimitar for generals
 *   stars       a country's stars for company officers; for field officers the stars sit on a bar,
 *               two bars, a laurel, inside a frame or under an emblem; generals wear the country's
 *               own mark (crossed sword and baton, an emblem, a laurel, the Polish zigzag)
 *   own glyphs  Indonesia's bars, melati and stars; Taiwan's plum blossoms; the Philippines'
 *               triangles, suns and stars
 */
const RED_CHEVRON = '#c0392b';
const row = (n, glyph, color, { y = 21, size = 13, step = 12, x0 = 0, w = 0 } = {}) => {
  const start = x0 || (w ? w / 2 - ((n - 1) * step) / 2 : 10);
  return Array.from({ length: n }, (_, i) => `<text x="${start + i * step}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${glyph}</text>`).join('');
};
/** Stars (or blossoms, roses…) with an optional field-officer mark beneath or around them. */
function starsWith(n, glyph, color, mark = null, emblem = '') {
  const w = Math.max(30, n * 12 + 12);
  let b = '';
  if (mark === 'frame') b += `<rect x="2" y="4" width="${w - 4}" height="26" rx="3" fill="none" stroke="${color}" stroke-width="2"/>`;
  if (emblem) b += `<text x="${w / 2}" y="13" font-size="10" text-anchor="middle" fill="${color}">${emblem}</text>`;
  b += row(n, glyph, color, { y: emblem ? 27 : mark && mark !== 'frame' ? 18 : 22, size: emblem ? 10 : 13, step: emblem ? 10 : 12, w });
  if (mark === 'bar') b += `<rect x="5" y="25" width="${w - 10}" height="3.5" rx="1" fill="${color}"/>`;
  if (mark === 'bars2') b += `<rect x="5" y="24" width="${w - 10}" height="2.6" rx="1" fill="${color}"/><rect x="5" y="29" width="${w - 10}" height="2.6" rx="1" fill="${color}"/>`;
  if (mark === 'wreath') b += `<path d="M4 25 Q${w / 2} 36 ${w - 4} 25" stroke="${color}" stroke-width="3" fill="none"/>`;
  if (mark === 'zigzag') b += `<path d="${Array.from({ length: Math.floor((w - 8) / 4) + 1 }, (_, i) => `${i ? 'L' : 'M'}${4 + i * 4} ${i % 2 ? 25 : 30}`).join(' ')}" stroke="${color}" stroke-width="1.8" fill="none"/>`;
  return svg(w, b);
}
const galonsN = (n, { mixed = false, color = GOLD, thick = false } = {}) => svg(34, Array.from({ length: n }, (_, i) => `<rect x="5" y="${30 - i * 5}" width="24" height="${thick ? 4 : 3}" rx="1" fill="${mixed && i % 2 ? SILVER : color}"/>`).join(''));
const triangles = (n, color = GOLD) => svg(n * 12 + 8, row(n, '▲', color, { size: 12 }));
const suns = (n, color = GOLD) => svg(n * 13 + 8, row(n, '☀', color, { size: 14, step: 13 }));

/** French galons (and the Portuguese galões). */
const frenchStyle = (k, n) => {
  if (k === 'E') return n <= 1 ? '' : n <= 4 ? chevrons(n - 1, 0, '', RED_CHEVRON) : n <= 6 ? slashes(n - 3, GOLD) : n === 7 ? galonsN(1, { color: SILVER }) : galonsN(1, { thick: n >= 9 });
  if (k === 'W') return galonsN(1, { color: SILVER });
  if (n <= 4) return galonsN(n);
  if (n === 5) return galonsN(5, { mixed: true });
  if (n === 6) return galonsN(5);
  return stars(Math.min(5, n - 5), SILVER);
};
/** Italy: stellette, a gold frame (the binario) for field officers, the greca for generals. */
const italianStyle = (k, n) => {
  if (k === 'E') return n <= 1 ? '' : chevrons(Math.min(3, n - 1), Math.max(0, n - 4), '', n >= 5 ? GOLD : RED_CHEVRON);
  if (k === 'W') return starsWith(1, '★', SILVER, 'bar');
  if (n <= 3) return starsWith(n, '★', SILVER);
  if (n <= 6) return starsWith(n - 3, '★', SILVER, 'frame');
  return starsWith(Math.min(4, n - 6), '★', SILVER, 'zigzag');
};
/** The Arab pattern: stars, the national emblem, crossed sword and scimitar for generals. */
const arabStyle = (emblem) => (k, n) => {
  // Warrant officers wear the emblem: in gold, and the senior-most in silver.
  if (k === 'E') return n <= 1 ? '' : n <= 4 ? chevrons(n - 1) : n <= 7 ? chevrons(3, n - 4) : n === 8 ? pips(0, true, GOLD, emblem) : pips(0, true, SILVER, emblem);
  if (k === 'W') return pips(1, true, SILVER, emblem, '★');
  if (n <= 3) return pips(n, false, GOLD, emblem, '★');
  if (n <= 7) return pips(n - 4, true, GOLD, emblem, '★');
  if (n >= 11) return marshalWreath(emblem);
  return swordBaton(`<text x="19" y="33" font-size="8" text-anchor="middle" fill="${GOLD}">${emblem}${'★'.repeat(n - 8)}</text>`);
};
/**
 * Stars and bars: company officers' stars; field officers' stars over a mark; generals' own mark.
 * gen: 'swordBaton' | 'zigzag' | 'wreath' | 'emblem'; field: 'bar' | 'bars2' | 'wreath' | 'frame' | 'emblem'.
 */
const starsStyle = ({ glyph = '★', field = 'bar', gen = 'swordBaton', emblem = '', color = GOLD, enlisted = GOLD } = {}) => (k, n) => {
  if (k === 'E') return n <= 1 ? '' : chevrons(Math.min(3, n - 1), Math.max(0, n - 4), '', enlisted);
  if (k === 'W') return starsWith(1, glyph, SILVER, 'bar');
  if (n <= 3) return starsWith(n, glyph, color);
  if (n <= 6) return field === 'emblem' ? starsWith(n - 3, glyph, color, null, emblem) : starsWith(n - 3, glyph, color, field);
  const m = Math.min(4, n - 6);
  if (gen === 'swordBaton') return swordBaton(`<text x="19" y="33" font-size="8" text-anchor="middle" fill="${color}">${emblem}${glyph.repeat(m)}</text>`);
  if (gen === 'emblem') return starsWith(m, glyph, color, null, emblem || '♛');
  return starsWith(m, glyph, color, gen);
};
const SILVER_PL = SILVER;
/** A Polish soldier's shoulder strap: bars, a sergeant's galon, a chorąży's edging and stars. */
const plStrapDrawn = (n, branch = 'army') => {
  if (n <= 1) return '';
  // The navy's straps are dark blue with gold (yellow) bars; the army's and air force's silver on their colour.
  const naval = branch === 'navy';
  const SILVER = naval ? GOLD : SILVER_PL;
  let b = `<rect x="6" y="2" width="20" height="36" rx="4" fill="${naval ? '#1d2b4f' : branch === 'airforce' ? '#5b6f8c' : '#4b5a3a'}" stroke="#2c3524" stroke-width="1"/>`;
  const barsAt = (k, from = 30) => Array.from({ length: k }, (_, i) => `<rect x="8" y="${from - i * 5}" width="16" height="3" fill="${SILVER}"/>`).join('');
  if (n <= 3) b += barsAt(n - 1);
  else if (n <= 6) b += `<rect x="7" y="5" width="18" height="2.4" fill="${SILVER}"/>${barsAt(n - 3)}`;
  else {
    b += `<rect x="7.5" y="3.5" width="17" height="33" rx="3" fill="none" stroke="${SILVER}" stroke-width="1.4"/>`;
    const k = n === 7 ? 1 : 3;
    b += Array.from({ length: k }, (_, i) => `<text x="16" y="${33 - i * 8}" font-size="7" text-anchor="middle" fill="${SILVER}">★</text>`).join('');
    if (n >= 9) b += `<rect x="9" y="7" width="14" height="2.4" fill="${SILVER}"/>`;
  }
  return svg(32, b, 40);
};
/** Indonesia: gold bars, then melati (jasmine), then stars. */
const idStyle = (k, n) => {
  if (k === 'E') return n <= 1 ? '' : chevrons(Math.min(3, n - 1), Math.max(0, n - 4), '', n >= 5 ? GOLD : RED_CHEVRON);
  if (k === 'W') return bars(1, SILVER);
  if (n <= 3) return bars(n, GOLD, { joined: false });
  if (n <= 6) return svg((n - 3) * 13 + 8, row(n - 3, '✿', GOLD, { size: 14, step: 13 }));
  return stars(Math.min(4, n - 6), GOLD);
};
/** Taiwan (ROC): plum blossoms; field officers' on a bar; generals stars. */
const twStyle = (k, n) => {
  if (k === 'E') return n <= 1 ? '' : chevrons(Math.min(3, n - 1), Math.max(0, n - 4), '', GOLD);
  if (k === 'W') return starsWith(1, '❀', SILVER, 'bar');
  if (n <= 3) return starsWith(n, '❀', GOLD);
  if (n <= 6) return starsWith(n - 3, '❀', GOLD, 'bar');
  return stars(Math.min(4, n - 6), GOLD);
};
/** The Philippines: triangles, suns, stars. */
const phStyle = (k, n) => {
  if (k === 'E') return n <= 1 ? '' : chevrons(Math.min(3, n - 1), Math.max(0, n - 4), n >= 8 ? 'star' : '', GOLD);
  if (k === 'W') return triangles(1, SILVER);
  if (n <= 3) return triangles(n);
  if (n <= 6) return suns(n - 3);
  return stars(Math.min(4, n - 6), GOLD);
};
const FAMILY = {
  ...Object.fromEntries(['FR', 'CD', 'CF', 'CI', 'DJ', 'ML', 'NE', 'SN', 'TD', 'HT', 'RO', 'CH', 'PT', 'GW', 'MZ'].map((cc) => [cc, frenchStyle])),
  IT: italianStyle,
  ...Object.fromEntries(Object.entries({ EG: '🦅', SA: '⚔', AE: '🦅', IQ: '🦅', SY: '🦅', JO: '♛', KW: '🦅', QA: '⚔', BH: '♛', OM: '⚔', YE: '🦅', LY: '☪', SD: '🦅', PS: '🦅', LB: '🌲', MA: '♛', AF: '✵', IR: '☫' }).map(([cc, e]) => [cc, arabStyle(e)])),
  NL: starsStyle({ glyph: '✶', field: 'bar', gen: 'swordBaton' }),
  BE: starsStyle({ glyph: '✶', field: 'bar', gen: 'emblem', emblem: '♛' }),
  LU: starsStyle({ glyph: '✶', field: 'bar', gen: 'emblem', emblem: '♛' }),
  NO: starsStyle({ glyph: '✦', field: 'bar', gen: 'wreath', color: SILVER }),
  SE: starsStyle({ glyph: '✦', field: 'bar', gen: 'emblem', emblem: '♛♛♛' }),
  DK: starsStyle({ glyph: '✶', field: 'bar', gen: 'wreath', color: SILVER }),
  FI: starsStyle({ glyph: '✿', field: 'bar', gen: 'emblem', emblem: '♌', enlisted: SILVER }),
  // Poland: no chevrons. Privates and corporals wear silver bars (belki) across the shoulder strap,
  // sergeants a galon over them, warrant officers (chorążowie) stars inside a galon edging.
  // Approximation: the galon drawn as a band at the strap's top, the senior warrant's extra bar ours.
  PL: (k, n, branch) => k === 'E' ? plStrap(n, branch) : starsStyle({ glyph: '★', field: 'bars2', gen: 'zigzag', color: SILVER, enlisted: SILVER })(k, n),
  EE: starsStyle({ glyph: '★', field: 'bar', gen: 'wreath' }),
  LV: starsStyle({ glyph: '★', field: 'bar', gen: 'wreath' }),
  LT: starsStyle({ glyph: '★', field: 'bar', gen: 'wreath' }),
  BA: starsStyle({ glyph: '★', field: 'bar', gen: 'wreath' }),
  XK: starsStyle({ glyph: '★', field: 'bar', gen: 'wreath' }),
  AT: starsStyle({ glyph: '✱', field: 'frame', gen: 'wreath', color: SILVER }),
  GR: starsStyle({ glyph: '★', field: 'emblem', emblem: '❂', gen: 'swordBaton' }),
  CY: starsStyle({ glyph: '★', field: 'emblem', emblem: '❂', gen: 'swordBaton' }),
  TR: starsStyle({ glyph: '★', field: 'wreath', gen: 'emblem', emblem: '☾' }),
  BR: starsStyle({ glyph: '★', field: 'emblem', emblem: '✦', gen: 'emblem' }),
  TH: starsStyle({ glyph: '★', field: 'wreath', gen: 'swordBaton', emblem: '♛' }),
  KH: starsStyle({ glyph: '★', field: 'wreath', gen: 'swordBaton' }),
  MM: starsStyle({ glyph: '★', field: 'wreath', gen: 'swordBaton' }),
  ID: idStyle,
  TW: twStyle,
  PH: phStyle,
};
Object.assign(MIL_STYLES, FAMILY);
// Israel Police wear the IDF's family of rank (bars, then leaves).
FAMILY.IL = MIL_STYLES.IL;
/** Police and other uniformed services wear their country's family too: rank keys as military grades. */
const AS_GRADE = { cpl: ['E', 4], sgt: ['E', 5], ssgt: ['E', 7], lt: ['O', 2], capt: ['O', 3], major: ['O', 4], col: ['O', 6], '1star': ['O', 7], '2star': ['O', 8], '3star': ['O', 9], '4star': ['O', 10] };
const familyDraw = (rank, cc) => (FAMILY[cc] && AS_GRADE[rank] ? FAMILY[cc](...AS_GRADE[rank]) : undefined);

/* --- naval ranks ---------------------------------------------------- */
/*
 * Navies wear rank on the sleeve (or on shoulder boards carrying the same lace):
 *   officers   gold stripes, a thin stripe between for the half-grades (Lieutenant (j.g.),
 *              Lieutenant Commander); flag officers one broad stripe and a narrow one per star.
 *              Above the lace, a device: the U.S. Navy's star, the Coast Guard's shield, NOAA's
 *              triangle, the PHS anchor-and-caduceus; Commonwealth and most other navies loop the
 *              top stripe into the executive curl.
 *   enlisted   U.S.: group-rate stripes for seamen, then the crow (eagle over red chevrons),
 *              a rocker and anchor for chiefs, stars for senior and master chiefs.
 *              Commonwealth: a fouled anchor for a leading rating, crossed anchors for petty
 *              officers, a crown over them for chiefs, then the warrant officers' crown and arms.
 */
export const NAVAL_BRANCHES = ['navy', 'coastguard', 'noaa', 'usphs'];
const NAVY = '#1d2b4f';
const RED = '#c0392b';
const AIR_BLUE = '#a9c4e8';
const DEVICE = { navy: '★', coastguard: '⛨', noaa: '▲', usphs: '⚕' };
/** Lace for officer grade n: 1 full stripe, .5 thin, 2 broad. */
const LACE = [[1], [1, 0.5], [1, 1], [1, 0.5, 1], [1, 1, 1], [1, 1, 1, 1], [2], [2, 1], [2, 1, 1], [2, 1, 1, 1], [2, 1, 1, 1, 1]];
function navalLace(n, device = '', curl = false, color = GOLD) {
  // n 0: a midshipman's or guardiamarina's single thin stripe, below an ensign's.
  const lace = n <= 0 ? [0.5] : LACE[Math.min(10, n - 1)];
  let y = 38;
  let body = '';
  for (const w of lace) {
    const h = w === 2 ? 6 : w === 1 ? 3.2 : 1.8;
    y -= h;
    body += `<rect x="4" y="${y}" width="30" height="${h}" rx="0.8" fill="${color}"/>`;
    y -= 2.2;
  }
  const top = y + 2.2;
  if (curl) body += `<circle cx="19" cy="${top - 4.5}" r="4" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
  else if (device) body += `<text x="19" y="${top - 1.5}" font-size="9" text-anchor="middle" fill="${GOLD}">${device}</text>`;
  return svg(38, body, 40);
}
const crow = (n, { rocker = false, starsAbove = 0, color = RED } = {}) => {
  let body = `<text x="17" y="${starsAbove ? 15 : 11}" font-size="10" text-anchor="middle" fill="${SILVER}">🦅</text>`;
  if (starsAbove) body += Array.from({ length: starsAbove }, (_, i) => `<text x="${starsAbove === 1 ? 17 : 11 + i * 12}" y="6" font-size="6" text-anchor="middle" fill="${SILVER}">★</text>`).join('');
  const top = starsAbove ? 17 : 13;
  if (rocker) body += `<path d="M4 ${top + 3} Q17 ${top - 5} 30 ${top + 3}" fill="none" stroke="${color}" stroke-width="2.6"/>`;
  for (let i = 0; i < n; i++) body += `<path d="M4 ${top + 6 + i * 5} L17 ${top + 14 + i * 5} L30 ${top + 6 + i * 5}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/>`;
  return svg(34, body, Math.max(34, top + 18 + n * 5));
};
const groupRate = (n) => svg(30, Array.from({ length: n }, (_, i) => `<rect x="${6 + i * 7}" y="6" width="4" height="22" transform="rotate(-30 ${8 + i * 7} 17)" fill="${SILVER}" stroke="${NAVY}" stroke-width="0.6"/>`).join(''));
const anchors = (crossed, crown = '') => svg(34, `${crown ? `<text x="17" y="10" font-size="9" text-anchor="middle" fill="${GOLD}">${crown}</text>` : ''}${crossed ? `<text x="12" y="28" font-size="15" text-anchor="middle" fill="${GOLD}" transform="rotate(-25 12 22)">⚓</text><text x="22" y="28" font-size="15" text-anchor="middle" fill="${GOLD}" transform="rotate(25 22 22)">⚓</text>` : `<text x="17" y="28" font-size="17" text-anchor="middle" fill="${GOLD}">⚓</text>`}`);

/**
 * The lace a navy's officer wears, by the ladder's shape rather than its index (LACE is the US Navy's,
 * ensign to admiral with a commodore): a navy with four junior grades (guardiamarina, teniente de
 * corbeta, de fragata, de navío) has its lieutenant on two stripes and its capitán de navío on four,
 * and one without a commodore (Poland's, Argentina's) has its rear admiral on a broad stripe and one.
 */
/**
 * A Commonwealth air officer's lace by the title (the RAF's pattern): a pilot officer's thin stripe, a
 * flying officer's one, a flight lieutenant's two, a squadron leader's two and a half, then three and
 * four; the air commodore's broad band, with one, two and three stripes above it for the air marshals.
 * Read off the title so a ladder that starts at flying officer (India's) keeps the air commodore's
 * broad band apart from the air vice-marshal's. null where the title is not one of these.
 */
const AIR_LACE = [[/^Pilot Officer$/, 0], [/^Flying Officer$/, 1], [/^Flight Lieutenant$/, 3], [/^Squadron Leader$/, 4], [/^Wing Commander$/, 5], [/^Group Captain$/, 6], [/^Air Commodore$/, 7], [/^Air Vice[- ]Marshal$/, 8], [/^Air Marshal$/, 9], [/^Air Chief Marshal$/, 10], [/^Marshal of the .*Air Force$/, 11]];
const airLace = (title) => (title ? AIR_LACE.find(([re]) => re.test(String(title).replace(/^(Acting|Temporary|Local) /, '').replace(/\s*\(Brevet [^)]*\)\s*$/, '').trim()))?.[1] ?? null : null);
function laceGrade(nation, branch, n) {
  const sh = nation ? ladderShape(nation, branch) : null;
  if (!sh || sh.f !== 3) return n;
  const i = n - 1;
  if (i < sh.c) {
    // The Commonwealth pattern has no stripe-and-a-half: a sub-lieutenant (a flying officer, an RCAF
    // lieutenant) wears one stripe, a lieutenant (a flight lieutenant, an RCAF captain) two, and the
    // rung below a sub-lieutenant (an acting sub-lieutenant, an ensign, a pilot officer) one thin
    // stripe. A midshipman or cadet wears no lace (white patches, not drawn). Counting from the US
    // ensign put every one of them a stripe up.
    if (COMMONWEALTH.includes(nation)) {
      if (/^(Midshipman|Cadet|Kadet)/i.test(sh.titles[i])) return -1;
      return [0, 1, 3][3 - (sh.c - i)] ?? 0;
    }
    return Math.max(0, 3 - (sh.c - 1 - i));
  }
  if (i < sh.c + sh.f) return 4 + (i - sh.c);
  // An air force's first air rank is its one-star (an air commodore, an RCAF brigadier-general); its
  // air vice-marshal is a two-star, not a vice admiral.
  if (branch === 'airforce') return Math.min(11, 6 + flagStep(sh, i - sh.c - sh.f));
  // Flag officers count from the vice admiral (a broad stripe and two) where the ladder has one: a navy
  // with two grades below him (Iran's) gives the lower both the commodore's single broad stripe.
  const flags = sh.titles.slice(sh.c + sh.f);
  const kv = flags.findIndex((t) => /vice|vitse|wicead/i.test(t) && !/^Vice Chief/i.test(t));
  const step = flagStep(sh, i - sh.c - sh.f);
  if (kv >= 0) return Math.min(11, Math.max(7, 9 + step - flagStep(sh, kv)));
  return Math.min(11, (sh.commodore ? 6 : 7) + step);
}
function navalInsignia(kind, n, nation, branch, title = null) {
  const commonwealth = COMMONWEALTH.includes(nation ?? '');
  if (kind === 'W') return warrant(Math.max(1, n));
  if (kind === 'O') { const g = laceGrade(nation, branch, n); return g < 0 ? '' : navalLace(g, nation ? '' : DEVICE[branch] ?? '★', Boolean(nation)); }
  if (nation && !commonwealth) return null;
  if (commonwealth) {
    // Canada's sailors since unification (1968) wear the Forces' chevrons and maple leaf, not anchors.
    if (nation === 'CA' && eraYear() >= 1968) return cwEnlisted(n, 'navy', 'CA');
    // Able rating, leading rating, petty officer, chief, then the warrant officers. Read off the title
    // where it names the rate: a ladder without an ordinary rate (South Africa's) would otherwise give
    // its leading seaman nothing, and Australia's and New Zealand's Warrant Officer (their only one,
    // the coat of arms) the class-2 crown.
    // (The rank's own title where it is given: a territory's ladder is not its sovereign's.)
    const t = String(title ?? ladderTitle(nation, branch, 'enlisted', n - 1)).replace(/^Acting /, '').trim();
    const ring = svg(30, `<circle cx="15" cy="17" r="12" fill="none" stroke="#5fa35a" stroke-width="2"/><text x="15" y="22" font-size="13" text-anchor="middle" fill="${GOLD}">♛</text>`);
    const byTitle = [[/^Leading (Rating|Rate|Seaman|Hand)$/, () => anchors(false)], [/^Petty Officer$/, () => anchors(true)], [/^Chief Petty Officer$/, () => anchors(true, '♛')],
      [/^Warrant Officer (Class 2|II)$/, () => ring], [/^Warrant Officer (Class 1|I)$/, () => royalArms()],
      [/^Warrant Officer( \((Command|Fleet)\))?$/, () => (['AU', 'NZ'].includes(nation) ? royalArms() : undefined)],
      // South Africa's senior warrant officers above class 1 (approximation: the arms, a star, a wreath).
      [/^Senior Chief Warrant Officer$/, () => overlay(royalArms(), `<text x="15" y="8" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`)], [/^Master Chief Warrant Officer$/, () => wreathedArms()],
      [/^Sea Power Warrant Officer$/, () => overlay(wreathedArms(), `<text x="17" y="8" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`)]].find(([re]) => re.test(t))?.[1]();
    if (byTitle !== undefined) return byTitle;
    if (n <= 2) return '';
    return [anchors(false), anchors(true), anchors(true, '♛'), svg(30, `<circle cx="15" cy="17" r="12" fill="none" stroke="#5fa35a" stroke-width="2"/><text x="15" y="22" font-size="13" text-anchor="middle" fill="${GOLD}">♛</text>`), svg(30, `<text x="15" y="25" font-size="20" text-anchor="middle" fill="${GOLD}">⚜</text>`), overlay(svg(30, `<text x="15" y="25" font-size="20" text-anchor="middle" fill="${GOLD}">⚜</text>`), `<text x="15" y="8" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`), wreathedArms()][Math.min(6, n - 3)];
  }
  if (n <= 3) return groupRate(n);
  if (n <= 6) return crow(n - 3);
  // Chiefs add the rocker over three chevrons; stars for senior and master chief.
  return crow(3, { rocker: true, starsAbove: Math.min(2, n - 7) });
}

/** Insignia for a military rank code (E-5, O-6, W-3, OR-6, OF-3), on its nation's pattern; naval branches wear sleeve lace. */

/**
 * Whose pattern of rank a territory's people wear: its sovereign's. A Bermudian, a Falkland Islander or
 * a Jerseyman in uniform wears British pips and crowns; a Guamanian American chevrons and bars; a
 * Martinican or a Kanak gendarme French galons; an Aruban marine Dutch stars; a Cook Islander New
 * Zealand's; Greenland and the Faroes Denmark's; Western Sahara Morocco's. Hong Kong's and Macau's
 * police keep the British and Portuguese patterns after the handovers; the garrisons are the PLA's.
 */
const SOVEREIGN_PATTERN = {
  GI: 'GB', GG: 'GB', JE: 'GB', IM: 'GB', BM: 'GB', KY: 'GB', AI: 'GB', VG: 'GB', TC: 'GB', MS: 'GB', FK: 'GB', SH: 'GB',
  PR: 'US', GU: 'US', VI: 'US', AS: 'US', MP: 'US',
  GF: 'FR', GP: 'FR', MQ: 'FR', RE: 'FR', YT: 'FR', NC: 'FR', PF: 'FR',
  AW: 'NL', CW: 'NL', SX: 'NL', CK: 'NZ', GL: 'DK', FO: 'DK', EH: 'MA',
  XS: 'GB', XW: 'GB', XQ: 'CA', XC: 'ES', XF: 'BE', XD: 'IQ', XR: 'BA',
  PN: 'GB', IO: 'GB', GS: 'GB', NU: 'NZ', TK: 'NZ', NF: 'AU', CX: 'AU', CC: 'AU', HM: 'AU', WF: 'FR', PM: 'FR', BL: 'FR', MF: 'FR', TF: 'FR', BQ: 'NL', SJ: 'NO', BV: 'NO', AX: 'FI', UM: 'US',
};
export function insigniaNation(cc, { police = false } = {}) {
  if (!cc) return cc;
  const y = eraYear() ?? PRESENT;
  if (cc === 'HK') return police || y < 1997 ? 'GB' : 'CN';
  if (cc === 'MO') return police || y < 1999 ? 'PT' : 'CN';
  // The kingdoms that wore the British pattern of pips and crowns: royal Egypt (to 1953), Iraq (to 1958),
  // Libya (to 1969) and Imperial Iran (its own crown over the stars, to 1979).
  if (!police && ((cc === 'EG' && y < 1953) || (cc === 'IQ' && y < 1958) || (cc === 'LY' && y >= 1951 && y < 1969) || (cc === 'IR' && y < 1979))) return 'GB';
  return SOVEREIGN_PATTERN[cc] ?? cc;
}
/**
 * The crown of the day, for the badges drawn next: the reigning monarch's in this life (a queen's
 * St Edward's crown, a king's Tudor crown, the small crown of a nineteenth-century reign), or none
 * where this life's country has become a republic. Without a life, history's: Victoria's to 1901,
 * the King's to 1952, St Edward's to 2022, the King's again after.
 */
let BADGE_YEAR = null;
/** Draw badges as of a past year of this life (null: the life's own year). */
export const setBadgeYear = (y) => { BADGE_YEAR = y ?? null; };
export function syncCrown(cc = null) {
  const st = getEraState();
  // A badge drawn for an earlier year of the life (the badge history, setBadgeYear) wears that year's crown.
  const y = BADGE_YEAR ?? (st?.character ? st.character.birthYear + st.character.age : eraYear() ?? PRESENT);
  const dated = y < 1902 ? 'victorian' : y < 1953 ? 'tudor' : y < 2023 ? 'edward' : 'tudor';
  if (!st?.world || BADGE_YEAR != null) return setCrownStyle(dated);
  const home = cc ?? st.character?.countryId ?? 'GB';
  if (st.world.republics?.[home]) return setCrownStyle('republic');
  let id = null;
  try { id = crownOf(st, home) ?? crownOf(st, 'GB'); } catch { id = null; }
  const m = id ? st.world.crowns?.[id]?.monarch : null;
  if (!m) return setCrownStyle(dated);
  if (m.realFrom != null && m.realFrom < 1901) return setCrownStyle('victorian');
  return setCrownStyle(m.gender === 'female' ? 'edward' : 'tudor');
}

export function militaryInsignia(code, nation = null, { branch = null, title = null } = {}) {
  syncCrown(nation);
  nation = insigniaNation(nation);
  if (nation === 'US') nation = null;
  // A colony's force wears its ruler's badges of rank (the King's African Rifles wear British pips).
  nation = (nation && colonialRuler(getEraState(), nation)) ?? nation;
  const m = /^(E|W|O|OR|OF)-(\d+)/.exec(code ?? '');
  if (!m) return '';
  const n = Number(m[2]);
  // A rank of its period (a Landsman, a Jemadar, an Airman Third Class) wears its own badge; one whose
  // title lives on in today's ladder at another grade wears the badge that title wears today.
  if (title && eraYear() < PRESENT) {
    const byTitle = periodTitleBadge(title, { prefix: m[1], n, nation, branch });
    if (byTitle !== undefined) return byTitle;
  }
  const old = periodInsignia(m[1] === 'OR' || m[1] === 'E' ? 'E' : m[1] === 'W' ? 'W' : 'O', n, nation, branch);
  if (old !== undefined) return old;
  if (nation === 'RU' && !NAVAL_BRANCHES.includes(branch) && (m[1] === 'OF' || m[1] === 'O')) {
    // Junior lieutenant one star, lieutenant two, senior lieutenant three, captain four; field officers
    // big stars on two stripes; generals on the zigzag; a general of the army one great star.
    return board([{ gaps: 1, small: 1 }, { gaps: 1, small: 2 }, { gaps: 1, small: 3 }, { gaps: 1, small: 4 }, { gaps: 2, big: 1 }, { gaps: 2, big: 2 }, { gaps: 2, big: 3 }, { zigzag: true, big: 1 }, { zigzag: true, big: 2 }, { zigzag: true, big: 3 }, { zigzag: true, huge: true }][Math.min(10, n - 1)], '#4b5a3a');
  }
  const commonwealth = COMMONWEALTH.includes(nation ?? '');
  // Commonwealth air forces: officers wear pale-blue lace on the naval pattern, without the curl.
  if (branch === 'airforce' && commonwealth && (m[1] === 'OF' || m[1] === 'O')) return navalLace(airLace(title) ?? laceGrade(nation, 'airforce', n), '', false, AIR_BLUE);
  // The French navy's officers (and the navies of its pattern): the aspirant's thin ring, then one ring
  // for each grade from the enseigne de 2e classe to the capitaine de corvette's four; five for the
  // capitaine de frégate (three gold, two silver) and de vaisseau; stars for the admirals (five for an amiral).
  if (NAVAL_BRANCHES.includes(branch) && (m[1] === 'OF' || m[1] === 'O') && MIL_STYLES[nation ?? ''] === frenchStyle) {
    const t = title ?? ladderTitle(nation, branch, 'officer', n - 1) ?? '';
    if (/vaisseau|corvette|frégate|amiral|Aspirant/i.test(t)) return /^Aspirant/i.test(t) ? navalLace(0) : /^Amiral$/i.test(t) ? stars(5, SILVER) : frenchStyle('O', n - 1);
  }
  // A health corps abroad wears its army's rank (Defence Medical Services, Sanitätsdienst).
  if (NAVAL_BRANCHES.includes(branch) && !SHOULDER.includes(nation ?? '') && !(nation && branch === 'usphs')) {
    const naval = navalInsignia(m[1] === 'OR' ? 'E' : m[1] === 'OF' ? 'O' : m[1], n, nation, branch, title);
    if (naval != null) return naval;
  }
  if (SHOULDER.includes(nation ?? '')) {
    const army = NAVAL_BRANCHES.includes(branch) ? NAVY : '#4b5a3a';
    // A private's board is plain; then cross stripes, then the sergeant-major's lengthwise stripe.
    // Private plain; lance-corporal one stripe; junior sergeant two; sergeant three; senior sergeant a
    // wide stripe; starshina the lengthwise stripe; warrant officers (praporshchik) stars down the middle.
    if (m[1] === 'OR' || m[1] === 'E') return board([{}, { cross: 1 }, { cross: 2 }, { cross: 3 }, { wideCross: true }, { wide: true }, { vstars: 2 }, { vstars: 3 }, { vstars: 3, wideCross: true }][Math.min(8, n - 1)], army);
    if (m[1] === 'W') return board({ small: Math.min(3, n + 1) }, army);
    // Soviet-pattern boards by the ladder's own shape: company officers' small stars on one stripe
    // (junior lieutenant one, lieutenant two, senior lieutenant three, captain four), field officers'
    // big stars on two (Vietnam's senior colonel four), generals' and admirals' on the zigzag (a
    // general of the army, or a Vietnamese Đại tướng, the most).
    const sh = ladderShape(nation, branch);
    if (sh) {
      const i = n - 1;
      if (i < sh.c) {
        // A ladder that starts at lieutenant (Ukraine's) has no one-star rung; one that skips the
        // senior lieutenant (Vietnam's, North Korea's) goes from two stars to the captain's four.
        const junior = /junior|mladsh|molodsh|thiếu úy|second|sowi/i.test(sh.titles[0]);
        const smallStars = sh.c >= 4 ? i + 1 : sh.c === 3 ? (junior ? [1, 2, 4] : [2, 3, 4])[i] : i + 1;
        return board({ gaps: 1, small: Math.min(4, smallStars) }, army);
      }
      if (i < sh.c + sh.f) return board({ gaps: 2, big: Math.min(4, i - sh.c + 1) }, army);
      const title = sh.titles[i] ?? '';
      if (/general armii|general of the army|army general|marshal|marshal/i.test(title)) return board({ zigzag: true, huge: true }, army);
      if (/đại tướng/i.test(title)) return board({ zigzag: true, big: 4 }, army);
      return board({ zigzag: true, big: Math.min(4, flagStep(sh, i - sh.c - sh.f)) }, army);
    }
    // Junior lieutenant one star, lieutenant two, captain four; a major's single big star on two stripes.
    return board([{ gaps: 1, small: 1 }, { gaps: 1, small: 2 }, { gaps: 1, small: 4 }, { gaps: 2, big: 1 }, { gaps: 2, big: 2 }, { gaps: 2, big: 3 }, { zigzag: true, big: 1 }, { zigzag: true, big: 2 }, { zigzag: true, big: 3 }, { zigzag: true, huge: true }, { zigzag: true, huge: true, small: 1 }][Math.min(10, n - 1)], army);
  }
  const own = MIL_STYLES[nation ?? '']?.(m[1] === 'OR' || m[1] === 'E' ? 'E' : m[1] === 'W' ? 'W' : 'O', n, branch, nation, title ?? '');
  if (own !== undefined) return own;
  if (m[1] === 'OF' && commonwealth) {
    // Second lieutenant to brigadier: pips and crowns; generals: crossed sword and baton.
    // Major-general a pip, lieutenant-general a crown, general a crown and pip, over the crossed sword and baton.
    // OF-1 second lieutenant … OF-7 brigadier; OF-8 major-general and up.
    // A field marshal: crossed batons in a wreath under the crown.
    const em = cwEmblem(nation);
    if (n >= 11) return marshalWreath(em);
    // (Where the republic's emblem is itself a pip, Ireland's, the general officers count pips.
    // Approximation: the Defence Forces' own designs are not drawn.)
    if (n >= 8) return swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${GOLD}">${(em === '✦' ? ['✦', '✦✦', '✦✦✦'] : ['✦', em, `${em}✦`])[Math.min(2, n - 8)]}</text>`);
    return [pips(1), pips(1), pips(2), pips(3), pips(0, true, GOLD, em), pips(1, true, GOLD, em), pips(2, true, GOLD, em), pips(3, true, GOLD, em)][n];
  }
  // OR-/OF- codes here are the grade itself (OF-1 = second lieutenant), like E-/O-.
  const kind = m[1] === 'OR' ? 'E' : m[1] === 'OF' ? 'O' : m[1];
  const g = n;
  if (kind === 'E') {
    if (commonwealth) return cwEnlisted(g, branch, nation, title);
    return ['', chevrons(1), chevrons(1, 1), chevrons(2), chevrons(3), chevrons(3, 1), chevrons(3, 2), chevrons(3, 3, 'diamond'), chevrons(3, 3, 'star')][Math.max(0, g - 1)] ?? chevrons(3, 3, 'star');
  }
  if (kind === 'W') return warrant(Math.max(1, g));
  // Officers: O-1 gold bar … O-10 four stars, five stars above.
  return [bars(1, GOLD), bars(1, SILVER), bars(2, SILVER), leaf(GOLD), leaf(SILVER), eagle(), stars(1), stars(2), stars(3), stars(4), stars(5, GOLD)][Math.max(0, g - 1)] ?? stars(5, GOLD);
}

/* --- insignia of their time -------------------------------------------- */
/*
 * Before today's insignia:
 *   epaulettes     every army's officers until the mid-19th century: plain for company officers,
 *                  heavy bullion for field officers, stars on the strap for generals
 *   Britain        1855–1902: no badge for a second lieutenant, a star for a lieutenant, two for a
 *                  captain, a crown for a major (the 1880 pattern); pips and crowns as now from 1902
 *   United States  chevrons point down before 1902; a second lieutenant's plain strap before 1917
 *   Russia         the Tsar's shoulder boards (no stars for a colonel or a full general); the Red
 *                  Army's collar tabs, 1918–1943: triangles, squares, bars and diamonds
 */
const bullionEpauletteDrawn = (n) => {
  const heavy = n >= 4;
  const device = n === 2 ? `<rect x="11" y="18" width="12" height="2" fill="${SILVER}"/>` : n === 3 ? `<rect x="11" y="16.5" width="12" height="2" fill="${SILVER}"/><rect x="11" y="20.5" width="12" height="2" fill="${SILVER}"/>`
    : n === 4 ? `<text x="17" y="23" font-size="8" text-anchor="middle" fill="${SILVER}">✶</text>` : n === 5 ? `<text x="17" y="23" font-size="8" text-anchor="middle" fill="${SILVER}">♛</text>` : n === 6 ? `<text x="13" y="23" font-size="7" text-anchor="middle" fill="${SILVER}">♛</text><text x="21" y="23" font-size="7" text-anchor="middle" fill="${SILVER}">✶</text>` : '';
  const fringe = Array.from({ length: heavy ? 9 : 6 }, (_, i) => `<rect x="${(heavy ? 5 : 8) + i * (heavy ? 3 : 3.4)}" y="25" width="${heavy ? 2.2 : 1.4}" height="${heavy ? 12 : 8}" rx="1" fill="${GOLD}"/>`).join('');
  const k = Math.min(4, n - 6);
  const starsOn = n >= 7 ? Array.from({ length: k }, (_, i) => `<text x="${17 - (k - 1) * 2.8 + i * 5.6}" y="19" font-size="6" text-anchor="middle" fill="${SILVER}">★</text>`).join('') : '';
  return svg(34, `<rect x="12" y="2" width="10" height="14" rx="3" fill="${GOLD}" opacity=".85"/><ellipse cx="17" cy="20" rx="13" ry="6" fill="${GOLD}"/><ellipse cx="17" cy="20" rx="9" ry="3.5" fill="#7a5b10"/>${starsOn}${device}${fringe}`, 40);
};
/** A Red Army collar tab: crimson with the badges of rank. */
const collarTabDrawn = (shape, count) => {
  const draw = (i) => {
    const x = 7 + i * 7;
    if (shape === 'triangle') return `<path d="M${x} 21 L${x + 3} 13 L${x + 6} 21 Z" fill="${GOLD}"/>`;
    if (shape === 'square') return `<rect x="${x}" y="13" width="5" height="5" fill="#a01818" stroke="${GOLD}" stroke-width="1"/>`;
    if (shape === 'bar') return `<rect x="${x + 1}" y="11" width="4" height="10" fill="#a01818" stroke="${GOLD}" stroke-width="1"/>`;
    return `<rect x="${x + 1}" y="13" width="5" height="5" transform="rotate(45 ${x + 3.5} 15.5)" fill="#a01818" stroke="${GOLD}" stroke-width="1"/>`;
  };
  return svg(38, `<path d="M3 8 H35 L31 26 H3 Z" fill="#c62828" stroke="#111" stroke-width="1.5"/>${Array.from({ length: count }, (_, i) => draw(i)).join('')}`);
};
/** Flip a drawing upside down: chevrons pointing down. */
const pointDown = (html) => html.replace(/(<svg[^>]*viewBox="0 0 (\d+) (\d+)"[^>]*>)([\s\S]*)(<\/svg>)/, (_, open, w, h, body, close) => `${open}<g transform="translate(0 ${h}) scale(1 -1)">${body}</g>${close}`);

/** A Luftwaffe collar tab (1935–45): gulls in a row, braid for NCOs, oak for officers, gold for generals. */
const lwTabDrawn = (gulls, { braid = false, oak = 0, gold = false } = {}) => {
  const ink = gold ? GOLD : SILVER;
  let b = `<rect x="3" y="6" width="32" height="22" rx="3" fill="${gold ? '#f2f2f2' : '#e8c400'}"${braid ? ` stroke="${SILVER}" stroke-width="2.2"` : ''}/>`;
  for (let i = 0; i < oak; i++) b += `<path d="M${6 + i * 5} 25 Q${8 + i * 5} 18 ${11 + i * 5} 25 Z" fill="${ink}"/>`;
  const x0 = 19 - ((gulls - 1) * 5) / 2 + (oak ? 3 : 0);
  for (let i = 0; i < gulls; i++) b += `<path d="M${x0 + i * 5 - 2.4} 14 Q${x0 + i * 5} 11 ${x0 + i * 5} 15 Q${x0 + i * 5} 11 ${x0 + i * 5 + 2.4} 14" fill="none" stroke="${ink}" stroke-width="1.3"/>`;
  if (gold) b += `<path d="M7 25 Q19 31 31 25" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
  return svg(38, b);
};
/** Add a drawing on top of a badge. */
const overlay = (html, body) => html.replace('</svg>', `${drawGlyphs(body)}</svg>`);
/** The Spieß's two cuff rings (Kolbenringe), shown as rings across the strap. */
const cuffRings = (html) => overlay(html, `<rect x="2" y="34" width="30" height="2" fill="${SILVER}"/><rect x="2" y="37" width="30" height="2" fill="${SILVER}"/>`);

/**
 * The German shoulder strap, 1866–1945 (Prussia, the Kaiser's army, the Reichswehr, the Wehrmacht):
 * flat braid for lieutenants and captains, twisted cord for field officers, gold-and-silver plaited
 * cord for generals; rank told by the pips (zero, one or two; generals up to three), crossed batons
 * for a field marshal. NCOs wore lace (Tresse) round the strap, and Feldwebel ranks pips on it.
 */
const germanStrapDrawn = (kind, pips = 0) => {
  const base = '#5b6248';
  let b = `<rect x="7" y="2" width="18" height="34" rx="8" fill="${base}"/>`;
  if (kind === 'flat') for (let i = 0; i < 4; i++) b += `<rect x="${9 + i * 3.6}" y="4" width="2.4" height="30" rx="1.2" fill="${SILVER}"/>`;
  if (kind === 'twist') for (let i = 0; i < 8; i++) b += `<path d="M9 ${5 + i * 3.8} Q16 ${2 + i * 3.8} 23 ${5 + i * 3.8}" stroke="${SILVER}" stroke-width="2.2" fill="none"/>`;
  if (kind === 'general') for (let i = 0; i < 8; i++) b += `<path d="M9 ${5 + i * 3.8} Q16 ${2 + i * 3.8} 23 ${5 + i * 3.8}" stroke="${i % 2 ? SILVER : GOLD}" stroke-width="2.4" fill="none"/>`;
  if (kind === 'tresse') b += `<rect x="7.5" y="2.5" width="17" height="33" rx="8" fill="none" stroke="${SILVER}" stroke-width="2.4"/>`;
  // A Generalfeldmarschall's crossed batons.
  if (kind === 'batons') b += `${batonAlong(10, 30, 22, 8, SILVER, '#a01e2a', 0.7)}${batonAlong(22, 30, 10, 8, SILVER, '#a01e2a', 0.7)}`;
  const at = [[16, 24], [16, 16], [16, 8]];
  for (let i = 0; i < Math.min(3, pips); i++) b += `<rect x="${at[i][0] - 3}" y="${at[i][1] - 3}" width="6" height="6" transform="rotate(45 ${at[i][0]} ${at[i][1]})" fill="${kind === 'general' ? SILVER : GOLD}"/>`;
  return svg(32, b, 40);
};
/** The Imperial Japanese Army's red collar patch: gold bands (none, one, two, or a gold field) and stars. */
const ijaTabDrawn = (band, n) => {
  const field = band === 3 ? GOLD : '#b3202a';
  let b = `<rect x="2" y="7" width="36" height="20" rx="2" fill="${field}"/>`;
  if (band === 1) b += `<rect x="2" y="15" width="36" height="4" fill="${GOLD}"/>`;
  // An NCO's narrow yellow stripe, and the lance corporal's (Heichō, 1940) thinner one.
  if (band === 'nco' || band === 'lance') b += `<rect x="2" y="${band === 'lance' ? 24.4 : 15.6}" width="36" height="${band === 'lance' ? 1.4 : 2.6}" fill="#f1c40f"/>`;
  if (band === 2) b += `<rect x="2" y="11" width="36" height="3" fill="${GOLD}"/><rect x="2" y="20" width="36" height="3" fill="${GOLD}"/>`;
  for (let i = 0; i < n; i++) b += `<text x="${11 + i * 9}" y="21" font-size="9" text-anchor="middle" fill="${band === 3 ? '#b3202a' : '#f1c40f'}">★</text>`;
  return svg(40, b);
};
/** The Nationalist (ROC) army's collar tab, 1936–49: triangles, with bars for officers and a gold field for generals. */
const rocTabDrawn = (bars, n, gold = false) => {
  let b = `<rect x="2" y="7" width="36" height="20" rx="2" fill="${gold ? GOLD : '#b3202a'}" stroke="${GOLD}"/>`;
  for (let i = 0; i < bars; i++) b += `<rect x="${4 + i * 4}" y="7" width="2" height="20" fill="${GOLD}"/>`;
  const step = n > 3 ? 6 : 8;
  for (let i = 0; i < n; i++) b += `<path d="M${14 + i * step} 22 L${17 + i * step} 13 L${20 + i * step} 22 Z" fill="${gold ? '#b3202a' : GOLD}"/>`;
  return svg(40, b);
};
/** The PLA's red collar tab without rank (1949–55 and 1965–88, when ranks were abolished). */
const plaTabDrawn = () => svg(40, `<rect x="2" y="7" width="36" height="20" rx="2" fill="#c62828"/><text x="20" y="22" font-size="11" text-anchor="middle" fill="${GOLD}">★</text>`);
/** Austria-Hungary's collar patch in the regiment's facing: stars, gold lace for field officers, the zigzag for generals. */
const kukCollarDrawn = (n, lace = 0, star = '#f4f4f4') => {
  let b = `<path d="M2 26 L34 26 L34 8 Z" fill="#b3202a"/>`;
  if (lace === 1) b += `<path d="M2 26 L34 26" stroke="${GOLD}" stroke-width="3"/>`;
  if (lace === 2) b += `<path d="M4 25 L8 22 L12 25 L16 22 L20 25 L24 22 L28 25 L32 22" stroke="${GOLD}" stroke-width="2" fill="none"/>`;
  for (let i = 0; i < n; i++) b += `<text x="${18 + i * 6}" y="${22 - i * 3}" font-size="7" text-anchor="middle" fill="${star}">✶</text>`;
  return svg(36, b);
};
/** Armies whose badges of rank changed with the times (army only; navies keep their lace). */
const PERIOD_ARMY = {
  DE: (kind, n, y) => {
    if (y >= 1945) return undefined;
    if (kind === 'O') return n >= 11 ? germanStrap('batons') : n >= 7 ? germanStrap('general', n - 7) : n >= 4 ? germanStrap('twist', n - 4) : germanStrap('flat', n - 1);
    if (kind === 'W') return germanStrap('tresse', 3);
    return ['', pointDown(chevrons(1, 0, '', SILVER)), pointDown(chevrons(2, 0, '', SILVER)), germanStrap('tresse'), germanStrap('tresse'), germanStrap('tresse', 1), germanStrap('tresse', 2), germanStrap('tresse', 3), cuffRings(germanStrap('tresse', 3))][Math.min(8, n - 1)];
  },
  JP: (kind, n, y) => {
    if (y >= 1945) return undefined;
    if (kind === 'O') return n >= 7 ? ijaTab(3, Math.min(3, n - 6)) : n >= 4 ? ijaTab(2, n - 3) : ijaTab(1, n);
    if (kind === 'W') return ijaTab(1, 0);
    return n <= 3 ? ijaTab(0, n) : ijaTab(1, Math.min(3, n - 3));
  },
  CN: (kind, n, y) => {
    if (y < 1949) {
      if (kind === 'O') return n >= 7 ? rocTab(0, Math.min(4, n - 6), true) : n >= 4 ? rocTab(2, n - 3) : rocTab(1, n);
      return n <= 3 ? rocTab(0, n) : n <= 6 ? rocTab(1, n - 3) : rocTab(2, Math.min(3, n - 6));
    }
    if (y < 1955 || (y >= 1965 && y < 1988)) return plaTab();
    return undefined;
  },
  AT: (kind, n, y) => {
    if (y >= 1918) return undefined;
    if (kind === 'O') return n >= 10 ? kukCollar(3, 2, GOLD) : n >= 7 ? kukCollar(Math.min(3, n - 6), 2, SILVER) : n >= 4 ? kukCollar(n - 3, 1, GOLD) : kukCollar(n, 0, GOLD);
    if (kind === 'W') return kukCollar(3, 1, SILVER);
    return n <= 1 ? kukCollar(0) : n <= 4 ? kukCollar(n - 1) : n <= 7 ? kukCollar(n - 4, 1) : kukCollar(n >= 9 ? 3 : 2, 2, n >= 9 ? GOLD : SILVER);
  },
};
PERIOD_ARMY.HU = PERIOD_ARMY.AT;

/* --- badges by period title ----------------------------------------- */
const stripTitle = (t) => String(t).replace(/^Acting /, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
/** A naval warrant officer's thin gold lace (from 1918; buttons before, drawn the same). */
const thinLace = (n = 1) => svg(36, Array.from({ length: n }, (_, i) => `<rect x="3" y="${12 + i * 6}" width="30" height="2.4" fill="${GOLD}"/>`).join(''));
/** The royal arms of a first-class warrant officer (and a fleet chief petty officer). */
/** The royal arms in a wreath: the senior soldier of an army. */
const wreathedArms = () => svg(34, `<path d="M6 28 Q17 34 28 28" fill="none" stroke="${GOLD}" stroke-width="2"/><text x="17" y="23" font-size="17" text-anchor="middle" fill="${GOLD}">⚜</text>`);
const royalArms = () => svg(30, `<text x="15" y="25" font-size="20" text-anchor="middle" fill="${GOLD}">⚜</text>`);
/** A petty officer's rate badge of the sailing navy: an anchor, with chevrons for the senior rates. */
const anchorBadge = (k = 0, color = GOLD) => svg(34, `<text x="17" y="16" font-size="14" text-anchor="middle" fill="${color}">⚓</text>${Array.from({ length: k }, (_, i) => `<path d="M6 ${24 + i * 5} L17 ${18 + i * 5} L28 ${24 + i * 5}" fill="none" stroke="${color}" stroke-width="2.4"/>`).join('')}`, 40);
/** Ranks that no longer exist, by title: [pattern, (ctx) => badge]. Checked before today's ladder. */
const PERIOD_TITLE_BADGES = [
  // The Imperial Japanese Army's collar tabs (1938–45; the shoulder boards of 1905–38 counted the same
  // stars): privates one to three stars on red, NCOs a yellow stripe and one to three, the warrant
  // officer the officer's gold stripe alone. Approximation: the Heichō's thin stripe and three stars.
  [/^(Nitōhei|Ittōhei|Jōtōhei|Heichō|Gochō|Gunsō|Sōchō|Jun-i)$/, ({ title, y, naval }) => (naval || y >= 1946 ? undefined
    : { Nitōhei: ijaTab(0, 1), Ittōhei: ijaTab(0, 2), Jōtōhei: ijaTab(0, 3), Heichō: ijaTab('lance', 3), Gochō: ijaTab('nco', 1), Gunsō: ijaTab('nco', 2), Sōchō: ijaTab('nco', 3), 'Jun-i': ijaTab(1, 0) }[title])],
  // The Imperial Japanese Navy's seamen (1942 pattern): the cherry blossom, with a bar for a seaman first
  // class and two for a superior seaman. Approximation: drawn as the rating badge with its chevrons.
  [/^(Nitō Hei|Ittō Hei|Jōtō Hei)$/, ({ title, naval, y }) => (naval && y < 1946 ? overlay(svg(34, `<text x="17" y="16" font-size="13" text-anchor="middle" fill="#f1c40f">✿</text>`, 40), Array.from({ length: /Jōtō/.test(title) ? 2 : /Ittō/.test(title) ? 1 : 0 }, (_, i) => `<rect x="7" y="${24 + i * 5}" width="20" height="2.4" fill="#f1c40f"/>`).join('')) : undefined)],
  // American seamen from 1886: white stripes on the cuff for the classes below petty officer (one for a
  // landsman or apprentice, two for an ordinary seaman or seaman second class, three for a seaman or
  // seaman first class; the group rate marks of 1941 on). None before 1886.
  [/^(Landsman|Apprentice Seaman|Ordinary Seaman|Seaman Second Class|Seaman First Class)$/, ({ title, naval, y, nation }) => (naval && !nation && y >= 1886 ? navalInsignia('E', /^(Landsman|Apprentice)/.test(title) ? 1 : /^(Ordinary|Seaman Second)/.test(title) ? 2 : 3, null, 'navy') : undefined)],
  // The Tsar's sailors: a seaman first class one stripe across the shoulder board, then the petty
  // officers' two and three (approximation for the quartermaster's and the boatswain's mate's), the
  // boatswain the wide stripe, the senior boatswain the stripe along the board.
  [/^(Matros 1st Class|Kvartirmeyster|Botsmanmat|Botsman|Senior Botsman)$/, ({ title, naval, y, nation }) => (naval && nation === 'RU' && y < 1918 ? board({ 'Matros 1st Class': { cross: 1 }, Kvartirmeyster: { cross: 2 }, Botsmanmat: { cross: 3 }, Botsman: { wideCross: true }, 'Senior Botsman': { wide: true } }[title], NAVY) : undefined)],
  // The Kaiser's Sergeant: the Unteroffizier's collar lace with the large button on the collar (the
  // Sergeantenknopf); the Wehrmacht's Unterfeldwebel: the lace closed across the strap's foot.
  [/^(Sergeant|Unterfeldwebel)$/, ({ title, nation, naval, y }) => (nation !== 'DE' || naval ? undefined : title === 'Sergeant' && y < 1919 ? overlay(germanStrap('tresse'), `<circle cx="16" cy="26" r="3.2" fill="${SILVER}"/>`) : title === 'Unterfeldwebel' && y >= 1935 && y < 1946 ? overlay(germanStrap('tresse'), `<rect x="8" y="30.4" width="16" height="2.6" fill="${SILVER}"/>`) : undefined)],
  // The Kriegsmarine's Bootsmann: the petty officers' anchor gives way to the tresse on the shoulder strap.
  [/^Bootsmann$/, ({ nation, naval, y }) => (nation === 'DE' && naval && y < 1946 ? germanStrap('tresse').replace('#5b6248', NAVY) : undefined)],
  // An American first sergeant before 1920: three chevrons and a lozenge (point down to 1902); a sergeant
  // major of the 1870s three chevrons and an arc of three bars.
  [/^First Sergeant$/, ({ nation, y }) => (!nation && y < 1920 ? (y < 1902 ? pointDown : String)(chevrons(3, 0, 'diamond')) : undefined)],
  [/^Sergeant Major$/, ({ nation, y, cw }) => (!nation && !cw && y < 1902 ? pointDown(chevrons(3, 3)) : undefined)],
  // A Royal Navy chief warrant officer (later the commissioned officer from warrant rank): the
  // sub-lieutenant's ring, where the warrant officer had the thin one. Approximation before 1920.
  [/^Chief Warrant Officer$/, ({ naval, cw, y }) => (naval && cw && y < 1949 ? navalLace(1, '', true) : undefined)],
  [/^(Landsman|Ordinary Seaman|Apprentice Seaman|Seaman Second Class|Seaman First Class|Matros 2nd Class|Matros 1st Class|Krasnoflotets|Krasnoarmeyets|Musketier|Sepoy|Worker|Auxiliary)\b/, () => ''],
  [/^Able Seaman$/, ({ naval, y }) => (naval && y < 1890 ? '' : undefined)],
  [/^Quartermaster$/, ({ naval }) => (naval ? anchorBadge(0) : undefined)],
  [/^(Coxswain|Boatswain's Mate|Kvartirmeyster|Botsmanmat)$/, () => anchorBadge(1)],
  [/^Colonel Commandant$/, () => eagle()],
  [/^Aircraftman (1st|2nd) Class$/, () => ''],
  // The Kriegsmarine's ratings: chevrons, point down, on the left sleeve.
  [/^Matrosen(gefreiter|obergefreiter|hauptgefreiter|stabsgefreiter)$/, ({ title }) => pointDown(chevrons(/stabs/.test(title) ? 3 : /haupt/.test(title) ? 3 : /ober/.test(title) ? 2 : 1, 0, /stabs/.test(title) ? 'star' : '', GOLD))],
  [/^Stabsoberbootsmann$/, () => anchorBadge(3)],
  [/^(Master-at-Arms|Botsman|Senior Botsman)$/, () => anchorBadge(2)],
  [/^(Gunner|Boatswain|Deckoffizier|Konduktor|Heisōchō)\b|^Master$|^(Chief )?Warrant Officer$/, ({ naval, y, cw, nation, title }) => (naval && y < 1949 && (cw || !nation || !/Warrant/.test(title)) ? thinLace(1) : undefined)],
  [/^Fleet Chief Petty Officer$/, () => royalArms()],
  // (Not Ireland's: its army has no royal arms, and its RSM keeps his own badge above the BQMS's.)
  [/^(Regimental|Garrison) Sergeant Major( of the Army)?$/, ({ cw, n, nation }) => (nation === 'IE' ? undefined : cw ? (n >= 9 ? wreathedArms() : royalArms()) : chevrons(3, 3))],
  [/^Battalion Sergeant Major$/, () => chevrons(3, 2)],
  [/^Quartermaster Sergeant$/, () => chevrons(3, 1)],
  [/^Sergeant Major$/, ({ cw, y }) => (cw && y < 1881 ? chevrons(4) : cw && y < 1915 ? svg(30, `<text x="15" y="24" font-size="18" text-anchor="middle" fill="${GOLD}">♛</text>`) : undefined)],
  [/^Colour Sergeant$/, () => svg(34, `<text x="17" y="9" font-size="8" text-anchor="middle" fill="${GOLD}">♛</text>${[0, 1, 2].map((k) => `<path d="M4 ${17 + k * 5} L17 ${11 + k * 5} L30 ${17 + k * 5}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>`).join('')}`, 40)],
  [/^Jemadar$/, () => pips(1, false, GOLD)],
  // A WRNS officer's lace was blue, with a diamond in place of the curl.
  [/^(Third|Second|First|Chief) Officer$|^Superintendent$|^Commandant$/, ({ naval, n }) => (naval ? navalLace(Math.max(1, n - 1), '', false, '#4a7fd4') : undefined)],
  [/^Brigadier-General$/, () => swordBaton()],
  [/^Colonel-Commandant$/, () => pips(3, true)],
  [/^Airman (Third|Second|First) Class$/, ({ title }) => chevrons({ Third: 1, Second: 2, First: 3 }[/(Third|Second|First)/.exec(title)[1]], 0, 'star', SILVER)],
  [/^(Kaptenarmus|Feldfebel|Zauryad-Praporshchik|Podpraporshchik)$/, () => undefined],
  // An Imperial Japanese Navy rating: an anchor and cherry blossom, with chevrons for petty officers.
  [/Heisō|^Heichō$/, ({ title, naval }) => !naval ? undefined : anchorBadge(/Jōtō Heisō/.test(title) ? 3 : /Ittō Heisō/.test(title) ? 2 : /Nitō Heisō/.test(title) ? 1 : 0)],
];
/** An American airman before the Air Force had ranks of its own (to 1952): the Army's stripes. */
const usAirArmyStripes = (n) => ['', chevrons(1), chevrons(2), chevrons(3), chevrons(3, 1), chevrons(3, 2), chevrons(3, 3), chevrons(3, 3, 'diamond'), chevrons(3, 3)][Math.max(0, n - 1)] ?? chevrons(3, 3);

function periodTitleBadge(rawTitle, { prefix, n, nation, branch }) {
  const title = stripTitle(rawTitle);
  // The rung's own name, qualifier kept: "Lieutenant (j.g.)" and "Rear Admiral (lower half)" are
  // ranks of their own, not the Lieutenant and Rear Admiral a rung above (only a brevet is dropped).
  const full = String(rawTitle).replace(/^(Acting|Temporary|Local) /, '').replace(/\s*\(Brevet [^)]*\)\s*$/, '').trim();
  // (Other qualifiers name an appointment of the rank, "Général de division (commandant de corps
  // d'armée)", and keep the rank's badge.)
  const grade = /\((j\.g\.|junior grade|lower half|lower nine|upper half|LH|UH|PV\d)\)/i.test(full);
  const rungOf = (list) => { const i = list.indexOf(full); return i >= 0 || grade ? i : list.findIndex((t) => stripTitle(t) === title); };
  const y = eraYear();
  const naval = NAVAL_BRANCHES.includes(branch);
  const cw = COMMONWEALTH.includes(nation ?? '');
  const enlisted = prefix === 'E' || prefix === 'OR';
  if (enlisted && branch === 'airforce' && !nation && y < 1952) return usAirArmyStripes(n);
  for (const [re, draw] of PERIOD_TITLE_BADGES) if (re.test(title)) { const b = draw({ title, y, naval, cw, n, nation }); if (b !== undefined) return b; }
  // Art of its own for this period already (the Kaiser's tresse, Red Army collar tabs, epaulettes): keep it.
  const kind = enlisted ? 'E' : prefix === 'W' ? 'W' : 'O';
  if (periodInsignia(kind, n, nation, branch) !== undefined) return undefined;
  // A title that lives on in today's ladder at another grade wears that grade's badge.
  let ladder = [];
  try { ladder = branchOf({ nation: nation ?? undefined, branch: branch ?? 'army', track: enlisted ? 'enlisted' : prefix === 'W' ? 'warrant' : 'officer' })?.[enlisted ? 'enlisted' : prefix === 'W' ? 'warrant' : 'officer'] ?? []; } catch { ladder = []; }
  // Canada before unification wore Britain's ranks and badges: look in the British ladder first.
  if (nation === 'CA' && y < 1968) {
    let gb = [];
    try { gb = branchOf({ nation: 'GB', branch: branch ?? 'army', track: enlisted ? 'enlisted' : 'officer' })?.[enlisted ? 'enlisted' : 'officer'] ?? []; } catch { gb = []; }
    const g = rungOf(gb);
    if (g >= 0) return militaryInsignia(`${prefix}-${g + 1}`, 'GB', { branch });
  }
  const at = rungOf(ladder);
  if (at >= 0 && at !== n - 1) return militaryInsignia(`${prefix}-${at + 1}`, nation, { branch });
  // The dominions and India wore Britain's badges under Britain's titles (Canada until 1968).
  if (at < 0 && cw && nation !== 'GB') {
    let gb = [];
    try { gb = branchOf({ nation: 'GB', branch: branch ?? 'army', track: enlisted ? 'enlisted' : 'officer' })?.[enlisted ? 'enlisted' : 'officer'] ?? []; } catch { gb = []; }
    const g = rungOf(gb);
    if (g >= 0) return militaryInsignia(`${prefix}-${g + 1}`, 'GB', { branch });
  }
  return undefined;
}

/**
 * The British pattern for other ranks (and the dominions'): one, two, three chevrons; a crown over
 * three for a staff sergeant; the crown alone for a warrant officer class 2; the royal arms for a
 * class 1. The RAF's aircraftmen wear a propeller (two blades, then three), then chevrons.
 */
function cwEnlisted(g, branch, nation, title = null) {
  const crownTxt = (y = 9) => `<text x="17" y="${y}" font-size="9" text-anchor="middle" fill="${GOLD}">${cwEmblem(nation)}</text>`;
  const chev = (k, y0 = 6) => Array.from({ length: k }, (_, i) => `<path d="M4 ${y0 + 8 + i * 5} L17 ${y0 + i * 5} L30 ${y0 + 8 + i * 5}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>`).join('');
  const crownOverThree = svg(34, crownTxt() + chev(3, 12), 40);
  const crownAlone = svg(30, `<text x="15" y="24" font-size="18" text-anchor="middle" fill="${GOLD}">${cwEmblem(nation)}</text>`);
  const arms = svg(30, `<text x="15" y="25" font-size="20" text-anchor="middle" fill="${GOLD}">⚜</text>`);
  const prop = (blades) => svg(34, `<circle cx="17" cy="17" r="2.5" fill="${GOLD}"/>${Array.from({ length: blades }, (_, i) => `<ellipse cx="17" cy="9" rx="2.6" ry="8" fill="${GOLD}" transform="rotate(${(360 / blades) * i} 17 17)"/>`).join('')}`, 34);
  // Canada since unification (1968): a maple leaf for the master corporal and the sergeant, the crown in a wreath for a master warrant officer.
  if (nation === 'CA' && eraYear() >= 1968) {
    const leaf = (k) => svg(34, `<text x="17" y="${k === 3 ? 9 : 10}" font-size="8" text-anchor="middle" fill="${GOLD}">🍁\uFE0E</text>${chev(k, 12)}`, 40);
    const wreathed = svg(34, `<path d="M6 26 Q17 34 28 26" fill="none" stroke="${GOLD}" stroke-width="2"/><text x="17" y="22" font-size="15" text-anchor="middle" fill="${GOLD}">${cwEmblem(nation)}</text>`, 34);
    return ['', chevrons(1), chevrons(2), leaf(2), leaf(3), crownAlone, wreathed, arms, svg(34, `<text x="17" y="24" font-size="18" text-anchor="middle" fill="${GOLD}">⚜</text><path d="M6 28 Q17 34 28 28" fill="none" stroke="${GOLD}" stroke-width="2"/>`, 34)][Math.max(0, Math.min(8, g - 1))];
  }
  if (branch !== 'airforce' && title) {
    // An army's ranks by their title where it names one: a territory's or a dominion's ladder skips
    // or doubles rungs (a Master Corporal, a Staff Sergeant), so counting rungs gave two ranks one badge.
    const t = String(title).replace(/^(Acting|Temporary|Local) /, '').replace(/\s*\(Brevet [^)]*\)\s*$/, '').trim();
    const named = [[/^(Private|Rifleman|Trooper|Gunner|Sapper|Signaller|Guardsman|Fusilier|Craftsman|Kingsman|Recruit)$/, () => ''], [/^Lance[- ](Corporal|Bombardier)$/, () => chevrons(1)], [/^(Corporal|Bombardier)$/, () => chevrons(2)], [/^Sergeant$/, () => chevrons(3)],
      [/^Staff Sergeant$/, () => crownOverThree], [/^Warrant Officer (Class 2|II)$/, () => crownAlone], [/^Warrant Officer (Class 1|I)$/, () => arms]].find(([re]) => re.test(t));
    if (named) return named[1]();
  }
  if (branch === 'airforce') {
    // By the title where it names the rank: Australia's, New Zealand's and Nigeria's air forces have no
    // senior aircraftman, so by index their corporal wore his three-bladed propeller and their warrant
    // officer a flight sergeant's crown. (The rank's own title where given: a territory's ladder is not its sovereign's.)
    const t = String(title ? stripTitle(title) : ladderTitle(nation, 'airforce', 'enlisted', g - 1)).replace(/^Acting /, '').trim();
    const named = [[/^Leading Aircraft(man|woman)$/, () => prop(2)], [/^Senior Aircraft(man|woman)$/, () => prop(3)], [/^Lance Corporal$/, () => chevrons(1)], [/^Corporal$/, () => chevrons(2)],
      [/^Sergeant$/, () => chevrons(3)], [/^(Flight|Staff) Sergeant$|^Junior Warrant Officer$/, () => crownOverThree],
      // The Irish Air Corps' flight quartermaster sergeant, a step above the flight sergeant (approximation: his badge with a bar below).
      [/^Flight Quartermaster Sergeant$/, () => overlay(crownOverThree, `<rect x="6" y="35" width="22" height="2.4" fill="${GOLD}"/>`)], [/^Master Warrant Officer$/, () => overlay(arms, `<text x="15" y="9" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`)], [/^Warrant Officer (Class 2|II)$/, () => crownAlone], [/^Warrant Officer (Class 1|I)$/, () => arms], [/^Warrant Officer( \((Wing|Base|Command)\))?$/, () => arms]].find(([re]) => re.test(t));
    if (named) return named[1]();
  }
  if (branch === 'airforce') return ['', prop(2), prop(3), chevrons(2), chevrons(3), crownOverThree, arms, overlay(arms, `<text x="15" y="9" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`), wreathedArms()][Math.max(0, Math.min(8, g - 1))];
  const armsStar = overlay(arms, `<text x="15" y="9" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`);
  return ['', chevrons(1), chevrons(2), chevrons(3), crownOverThree, crownAlone, arms, armsStar, wreathedArms()][Math.max(0, Math.min(8, g - 1))];
}

/** Historical insignia for a rank (kind E/W/O, grade n), or undefined to use today's. */
export function periodInsignia(kind, n, nation, branch) {
  const y = eraYear();
  if (y >= PRESENT) return undefined;
  const cc = nation ?? 'US';
  const naval = NAVAL_BRANCHES.includes(branch);
  if (cc === 'RU' && !naval) {
    if (y < 1917) {
      if (kind === 'O') return board([{ gaps: 1, small: 1 }, { gaps: 1, small: 2 }, { gaps: 1, small: 3 }, { gaps: 1, small: 4 }, { gaps: 1 }, { gaps: 2, small: 3 }, { gaps: 2 }, { zigzag: true, big: 2 }, { zigzag: true, big: 3 }, { zigzag: true }][Math.min(9, n - 1)], '#4b5a3a');
      return undefined;
    }
    if (y < 1943) {
      if (kind === 'E') return n <= 1 ? collarTab('triangle', 0) : n === 2 ? overlay(collarTab('triangle', 0), `<rect x="4" y="15" width="28" height="3" fill="${GOLD}"/>`) : n >= 7 ? overlay(collarTab('triangle', 4), `<path d="M3 8 H35" stroke="${GOLD}" stroke-width="2"/>`) : collarTab('triangle', Math.min(4, n - 2));
      if (kind === 'W') return collarTab('triangle', 4);
      return [collarTab('square', 1), collarTab('square', 2), collarTab('square', 3), collarTab('bar', 1), collarTab('bar', 2), collarTab('bar', 3), collarTab('bar', 4), collarTab('diamond', 1), collarTab('diamond', 2), collarTab('diamond', 3), collarTab('diamond', 4)][Math.min(10, n - 1)];
    }
    return undefined;
  }
  // The Luftwaffe, 1935–45: gulls on a yellow collar tab, silver braid round it for NCOs, an oak
  // sprig for officers, a gold wreath for generals.
  if (cc === 'DE' && branch === 'airforce' && y >= 1935 && y < 1945) {
    if (kind === 'E') return n <= 4 ? lwTab(n) : n >= 9 ? cuffRings(lwTab(4, { braid: true })) : lwTab(Math.min(4, n - 4), { braid: true });
    if (kind === 'W') return lwTab(4, { braid: true });
    return n <= 3 ? lwTab(n, { oak: 1 }) : n <= 6 ? lwTab(n - 3, { oak: 2 }) : lwTab(Math.min(4, n - 6), { gold: true });
  }
  // Armies whose badges changed with the times (Imperial Germany and the Wehrmacht, Imperial Japan,
  // Nationalist China and the rankless PLA, Austria-Hungary).
  if (!naval && PERIOD_ARMY[cc] && !(kind === 'O' && y < 1855)) {
    const p = PERIOD_ARMY[cc](kind, n, y);
    if (p !== undefined) return p;
  }
  // Epaulettes: the officer's badge of rank before shoulder straps and pips.
  if (kind === 'O' && !naval && y < (cc === 'US' ? 1832 : 1855)) return bullionEpaulette(n);
  if (cc === 'GB' || (COMMONWEALTH.includes(cc) && y < 1947)) {
    if (kind === 'O' && !naval && branch !== 'airforce' && y < 1902 && n <= 7) {
      const em = '♛';
      return [svg(16, `<rect x="4" y="4" width="8" height="26" rx="2" fill="none" stroke="${GOLD}" stroke-width="1.2"/>`), pips(1), pips(2), pips(0, true, GOLD, em), pips(1, true, GOLD, em), pips(2, true, GOLD, em), swordBaton()][Math.max(0, n - 1)];
    }
    return undefined;
  }
  if (cc === 'US') {
    if (kind === 'E' && !naval && y < 1902) {
      // A private wore none; a corporal two stripes, a sergeant three, a first sergeant's lozenge, a sergeant major's arcs.
      const old = ['', '', '', chevrons(2), chevrons(3), chevrons(3), chevrons(3, 0, 'diamond'), chevrons(3, 3), chevrons(3, 3)][Math.min(8, Math.max(0, n - 1))];
      return old ? pointDown(old) : old;
    }
    // A private's single stripe (E-2) came in 1968 (1958 in the Marines); a private first class wore
    // one chevron from 1920 (1917 in the Marines) and only later the rocker below it.
    if (kind === 'E' && !naval && branch !== 'airforce') {
      const pv2 = branch === 'marines' ? 1958 : 1968;
      if (n === 2 && y < pv2) return '';
      if (n === 3 && y < pv2) return y < (branch === 'marines' ? 1917 : 1920) ? '' : chevrons(1);
    }
    if (kind === 'O' && !naval && n === 1 && y < 1917) return svg(16, `<rect x="4" y="4" width="8" height="26" rx="2" fill="none" stroke="${GOLD}" stroke-width="1.2"/>`);
  }
  return undefined;
}

/* --- civilian uniformed services ------------------------------------ */
/*
 * A uniformed career's insignia comes from its rank (the level id, the same in every country),
 * not its translated title, and is drawn in the country's style:
 *   us       chevrons, bars, oak leaves, the eagle, stars (police, sheriffs, corrections, EMS, wardens)
 *   uk       chevrons, pips and crowns, crossed tipstaves for chief officers (Commonwealth police)
 *   galons   stripes on the shoulder (France, Italy, Spain, Belgium, Portugal, Latin America)
 *   fire     bugles everywhere
 *   stripes  sleeve or shoulder stripes for ship's officers and pilots
 */
const UK_STYLE = ['GB', 'IE', 'AU', 'NZ', 'SG', 'MY', 'IN', 'HK', 'CA', 'PK', 'KE', 'NG', 'GH', 'ZA', 'MT', 'GM', 'MW', 'BN', 'JM', 'BS', 'LK', 'BD', 'PG', 'SB', 'VU', 'TO', 'NP', 'BT', 'ET', 'SO', 'SS'];
const GALONS = ['FR', 'IT', 'ES', 'BE', 'PT', 'LU', 'MC', 'MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'VA', 'CH', 'CD', 'CF', 'CI', 'DJ', 'ML', 'NE', 'SN', 'TD', 'HT', 'RO', 'GW', 'MZ', 'CR', 'GT', 'PA', 'VE'];

// Countries from sketches (world/packs/Sketch.js) wear their family's pattern: Soviet shoulder boards,
// the Warsaw Pact's stars on bars, French galons, Commonwealth pips (the national emblem in a republic),
// Spanish America's six- and eight-pointed stars.
const EAST_STARS = starsStyle({ glyph: '★', field: 'bars2', gen: 'zigzag', color: SILVER, enlisted: SILVER });
const MICRO_STARS = starsStyle({ glyph: '✶', field: 'bar', gen: 'wreath' });
for (const p of PACKS) {
  const cc = p.id;
  if (!p.sketch || SHOULDER.includes(cc) || UK_STYLE.includes(cc)) continue;
  const fam = p.sketch;
  if (fam === 'latin') { if (!GALONS.includes(cc)) GALONS.push(cc); MIL_STYLES[cc] ??= MIL_STYLES.ES; continue; }
  if (MIL_STYLES[cc]) continue;
  if (GALONS.includes(cc)) { MIL_STYLES[cc] = fam === 'micro' ? MICRO_STARS : frenchStyle; continue; }
  if (fam === 'postSoviet' || (fam === 'asia' && p.country.languages?.[0] !== 'Dhivehi')) SHOULDER.push(cc);
  else if (fam === 'eastBloc' || fam === 'yugoslav') { MIL_STYLES[cc] = EAST_STARS; FAMILY[cc] = EAST_STARS; }
  else if (fam === 'micro' || fam === 'asia') { MIL_STYLES[cc] = MICRO_STARS; FAMILY[cc] = MICRO_STARS; }
  else if (fam === 'francoAfrica' || fam === 'maghreb' || fam === 'lusoAfrica') { MIL_STYLES[cc] = frenchStyle; FAMILY[cc] = frenchStyle; GALONS.push(cc); }
  else { COMMONWEALTH.push(cc); UK_STYLE.push(cc); if (!p.monarchy) CW_EMBLEM[cc] ??= '✵'; }
}

/** A row of shoulder stripes (galons, or a pilot's / ship's officer's bars). */
const galons = (n, color = GOLD) => svg(34, Array.from({ length: n }, (_, i) => `<rect x="5" y="${6 + i * 5}" width="24" height="3" rx="1" fill="${i === 1 && n === 5 ? SILVER : color}"/>`).join(''));
/** Sleeve stripes; a ship's engineers wear purple between theirs. */
const sleeve = (n, color = GOLD, between = null) => svg(34, `${between && n > 1 ? `<rect x="4" y="${29.4 - (n - 1) * 6}" width="26" height="${(n - 1) * 6 - 3.4}" fill="${between}"/>` : ''}${Array.from({ length: n }, (_, i) => `<rect x="4" y="${26 - i * 6}" width="26" height="3.4" rx="1" fill="${color}"/>`).join('')}`);

/** Rank keys: cpl (senior officer/corporal), sgt, ssgt (senior NCO), lt, capt, major, col, 1star…4star; fire: f1…f5. */
const CMD = (id) => { const m = /_cmd(\d)$/.exec(id); return m ? Number(m[1]) : 0; };
const TOP = /^(chief|superintendent|undersheriff|administrator|director|regional|usMarshal|chiefPatrol|fsd)$/;
function policeRank(id, key) {
  // Senior patrol officers, senior troopers and senior detention officers wear a corporal's two chevrons.
  if (/^(senior|corporal|seniorTrooper)$/.test(id) && key !== 'gameWarden') return 'cpl';
  if (/^(sergeant|detSergeant|corporalSergeant)$/.test(id)) return 'sgt';
  if (/^(lieutenant|detLieutenant|supervisory)$/.test(id)) return 'lt';
  if (/^(captain|detCaptain|chiefOfSecurity|watch)$/.test(id)) return 'capt';
  if (/^(major|commander|deputyWarden|associateWarden|pail)$/.test(id)) return 'major';
  if (id === 'warden' && key !== 'gameWarden') return 'col';
  if (id === 'deputyChief') return '1star';
  // A constable's office copies the sheriff's: the chief deputy a step under the elected head's five stars.
  if (key === 'constable' && id === 'chiefDeputy') return '4star';
  if (key === 'constable' && id === 'constable') return '5star';
  const c = CMD(id);
  if (c) return ['major', 'col', '2star', '3star'][c - 1];
  if (TOP.test(id)) return '4star';
  return null;
}
/**
 * Ranks along a service's own ladder: each rung above the last wears the next rank up when its name
 * alone would give it the same badge as a rung below it (a deputy warden and the first deputy
 * director both "major"). Detective rungs keep their uniformed twin's rank.
 */
const POLICE_SEQ = ['cpl', 'sgt', 'ssgt', 'lt', 'capt', 'major', 'col', '1star', '2star', '3star', '4star', '5star'];
const FIRE_SEQ = ['f1', 'f2', 'f2x', 'f3', 'f4', 'f4w', 'f5', 'f5w'];
const isTwin = (id) => /^det[A-Z]/.test(id);
const LADDERS = new Map();
/**
 * The ladder's command block (from `fromRank` up, in the ladder's own order) wears distinct ranks
 * rising to the top one: where names alone would repeat or go backwards, the block is fitted so the
 * head of the service wears the highest rank and each rung below it the next one down.
 */
function ladderRank(profession, id, key, fn, seq, fromRank) {
  if (!profession?.levels) return fn(id, key);
  const ck = `${profession.id}|${key}|${seq[0]}`;
  let map = LADDERS.get(ck);
  if (!map) {
    map = {};
    const named = profession.levels.filter((l) => !isTwin(l.id)).map((l) => [l, fn(l.id, key)]);
    const from = seq.indexOf(fromRank);
    const block = named.filter(([, r]) => r && seq.indexOf(r) >= from);
    const idx = block.map(([, r]) => seq.indexOf(r));
    const rising = idx.every((v, i) => i === 0 || v > idx[i - 1]);
    if (!rising) {
      const k = block.length;
      const start = Math.max(from, Math.min(idx[0], seq.length - k));
      block.forEach(([l], i) => { map[l.id] = seq[Math.min(seq.length - 1, start + i)]; });
    }
    LADDERS.set(ck, map);
  }
  if (map[id]) return map[id];
  // A detective rung wears its uniformed twin's rank.
  const twin = isTwin(id) ? id.replace(/^det([A-Z])/, (q, c) => c.toLowerCase()) : null;
  return (twin && map[twin]) || fn(id, key);
}
const policeLadder = (profession, id, key) => ladderRank(profession, id, key, policeRank, POLICE_SEQ, 'major');
const fireLadder = (profession, id) => ladderRank(profession, id, null, (x) => fireRank(x), FIRE_SEQ, 'f2x');
function fireRank(id) {
  if (/^(lieutenant|helitack)$/.test(id)) return 'f1';
  if (/^(captain|siteChief)$/.test(id)) return 'f2';
  if (/^(battalion)$/.test(id)) return 'f2x';
  if (/^(division|deputyChief|unitChief)$/.test(id)) return 'f3';
  const c = CMD(id);
  if (c) return c >= 2 ? 'f4' : 'f3';
  if (/^(chief|director)$/.test(id)) return 'f5';
  return null;
}
function emsRank(id) {
  if (id === 'supervisor') return 'lt';
  if (id === 'captain' || id === 'manager') return 'capt';
  if (id === 'deputy') return '1star';
  const c = CMD(id);
  if (c) return ['col', '2star', '3star'][c - 1] ?? '3star';
  if (id === 'chief' || id === 'director') return '4star';
  return null;
}
const US_DRAW = { '5star': () => stars(5, GOLD), cpl: () => chevrons(2, 0, '', SILVER), sgt: () => chevrons(3, 0, '', SILVER), ssgt: () => chevrons(3, 1, '', SILVER), lt: () => bars(1, GOLD), capt: () => bars(2, GOLD), major: () => leaf(GOLD), col: () => eagle(), '1star': () => stars(1, GOLD), '2star': () => stars(2, GOLD), '3star': () => stars(3, GOLD), '4star': () => stars(4, GOLD) };
const UK_DRAW = { cpl: () => '', sgt: () => chevrons(3, 0, '', SILVER), ssgt: () => chevrons(3, 0, 'star', SILVER), lt: () => pips(2, false, SILVER), capt: () => pips(3, false, SILVER), major: (cc) => pips(0, true, SILVER, cwEmblem(cc)), col: (cc) => pips(1, true, SILVER, cwEmblem(cc)), '1star': () => swordBaton(), '2star': () => swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${SILVER}">✦</text>`), '3star': (cc) => swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${SILVER}">${cwEmblem(cc)}</text>`), '4star': (cc) => swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${SILVER}">${cwEmblem(cc)}✦</text>`) };
const GALON_DRAW = { cpl: () => chevrons(1), sgt: () => chevrons(2), ssgt: () => chevrons(3), lt: () => galons(2), capt: () => galons(3), major: () => galons(4), col: () => galons(5), '1star': () => stars(2, GOLD), '2star': () => stars(3, GOLD), '3star': () => stars(4, GOLD), '4star': () => stars(5, GOLD) };
const CN_DRAW = { cpl: () => board({ chev: 2 }), sgt: () => board({ chev: 3 }), ssgt: () => board({ chev: 3, cross: 1 }), lt: () => board({ gaps: 1, vstars: 1 }), capt: () => board({ gaps: 1, vstars: 3 }), major: () => board({ gaps: 2, vstars: 1 }), col: () => board({ gaps: 2, vstars: 3 }), '1star': () => board({ zigzag: true, vstars: 1 }), '2star': () => board({ zigzag: true, vstars: 2 }), '3star': () => board({ zigzag: true, vstars: 3 }), '4star': () => board({ zigzag: true, huge: true }) };
const IN_DRAW = { cpl: () => chevrons(2, 0, '', SILVER), sgt: () => chevrons(3, 0, '', SILVER), ssgt: () => chevrons(3, 0, 'star', SILVER), lt: () => pips(1, false, SILVER, '☸', '★'), capt: () => pips(3, false, SILVER, '☸', '★'), major: () => pips(0, true, SILVER, '☸'), col: () => pips(1, true, SILVER, '☸', '★'), '1star': () => pips(3, true, SILVER, '☸', '★'), '2star': () => swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${SILVER}">★</text>`), '3star': () => swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${SILVER}">☸</text>`), '4star': () => swordBaton(`<text x="19" y="33" font-size="9" text-anchor="middle" fill="${SILVER}">☸★</text>`) };
const DE_DRAW = { cpl: () => deStars(2, BLUE), sgt: () => deStars(3, BLUE), ssgt: () => deStars(4, BLUE), lt: () => deStars(1, SILVER), capt: () => deStars(2, SILVER), major: () => deStars(3, SILVER), col: () => deStars(1, GOLD), '1star': () => deStars(2, GOLD), '2star': () => deStars(3, GOLD), '3star': () => deStars(4, GOLD), '4star': () => svg(56, `<circle cx="28" cy="17" r="15" fill="none" stroke="${GOLD}" stroke-dasharray="2 2"/>${Array.from({ length: 4 }, (_, i) => `<text x="${13 + i * 10}" y="22" font-size="12" text-anchor="middle" fill="${GOLD}">✶</text>`).join('')}`) };
const BOARD_DRAW = { cpl: () => board({ cross: 2 }), sgt: () => board({ cross: 3 }), ssgt: () => board({ wide: true }), lt: () => board({ gaps: 1, small: 2 }), capt: () => board({ gaps: 1, small: 4 }), major: () => board({ gaps: 2, big: 1 }), col: () => board({ gaps: 2, big: 3 }), '1star': () => board({ zigzag: true, big: 1 }), '2star': () => board({ zigzag: true, big: 2 }), '3star': () => board({ zigzag: true, big: 3 }), '4star': () => board({ zigzag: true, huge: true }) };
const KR_DRAW = { cpl: () => flowers(2, true), sgt: () => flowers(3, true), ssgt: () => flowers(4, true), lt: () => flowers(1), capt: () => flowers(2), major: () => flowers(3), col: () => flowers(4), '1star': () => flowers(1, false, GOLD), '2star': () => flowers(2, false, GOLD), '3star': () => flowers(3, false, GOLD), '4star': () => flowers(4, false, GOLD) };
const JP_DRAW = { cpl: () => plate(1, 0, SILVER), sgt: () => plate(1, 1, SILVER), ssgt: () => plate(1, 2, SILVER), lt: () => plate(2, 1), capt: () => plate(2, 2), major: () => plate(2, 3), col: () => plate(3, 1), '1star': () => plate(3, 2), '2star': () => plate(3, 3), '3star': () => plate(3, 4), '4star': () => plate(4, 4) };
/** A chief's bugles inside a laurel wreath (the senior chief officers of the big departments). */
const wreathed = (badge) => { const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(badge); const w = Number(m[1]) + 12; const h = Number(m[2]) + 4; const inner = badge.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); return `<svg class="insignia-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="M4 8 Q1 ${h - 6} ${w / 2} ${h - 1} Q${w - 1} ${h - 6} ${w - 4} 8" fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="3 1.5"/><svg x="6" y="0" width="${m[1]}" height="${m[2]}" viewBox="0 0 ${m[1]} ${m[2]}">${inner}</svg></svg>`; };
const FIRE_DRAW = { f1: () => bugles(1), f2: () => bugles(2), f2x: () => bugles(2, true), f3: () => bugles(3, true), f4: () => bugles(4, true), f4w: () => wreathed(bugles(4, true)), f5: () => bugles(5, true), f5w: () => wreathed(bugles(5, true)) };
const draw = (rank, cc) => {
  if (!rank) return '';
  // Countries with a family of their own (and not a police pattern above) draw it.
  if (!UK_STYLE.includes(cc) && !GALONS.includes(cc) && FAMILY[cc]) { const own = familyDraw(rank, cc); if (own !== undefined) return own; }
  const table = cc === 'CN' ? CN_DRAW : cc === 'IN' ? IN_DRAW : UK_STYLE.includes(cc) ? UK_DRAW : GALONS.includes(cc) ? GALON_DRAW : cc === 'DE' ? DE_DRAW : SHOULDER.includes(cc) ? BOARD_DRAW : cc === 'KR' ? KR_DRAW : cc === 'JP' ? JP_DRAW : US_DRAW;
  // Five stars (the head of the biggest services) only where the pattern has them; else the top it has.
  return (table[rank] ?? (rank === '5star' && table !== US_DRAW ? table['4star'] : null) ?? US_DRAW[rank])?.(cc) ?? '';
};

const POLICE_LIKE = ['police', 'federalPolice', 'sheriff', 'constable', 'statePolice', 'transitPolice', 'airportPolice', 'universityPolice', 'privatePolice', 'borderPatrol', 'corrections', 'jail', 'federalPrisons', 'privatePrisons', 'gameWarden'];
const FIRE_LIKE = ['fire', 'airportFire', 'stateFire', 'privateFire'];
const EMS_LIKE = ['ems'];
/** Officers' stripes at sea and in the air (deck and engine; first officers and captains). */
const STRIPES = {
  maritimeFaculty: { instructor: 2, professor: 3, deptHead: 3, trainingShipMaster: 4, commandant: 4, superintendent: 4 },
  merchantMarine: { thirdMate: 1, thirdAE: 1, firstAE: 3, chiefMate: 3, chiefEngineer: 4, master: 4, portCaptain: 4 },
  cruise: { asstCd: 2, cruiseDirector: 3, hotelDirector: 4, vpHotelOps: 4, maitred: 2 },
  aviation: { cfi: 2, fo: 3, majorFo: 3, captain: 4, majorCaptain: 4, widebodyCaptain: 4, checkAirman: 4, chiefPilot: 4, dfo: 4 },
  charterAviation: { charterFo: 3, cargoFo: 3, charterCaptain: 4, cargoCaptain: 4, corporatePilot: 4, leadPilot: 4, flightDeptManager: 4 },
  tsa: { officer: 2, lead: 3, bdo: 3, inspector: 3, supervisor: 4, manager: 4 },
  // Cabin crew: pursers and inflight managers wear sleeve stripes (silver), line crew their wings.
  flightAttendant: { purser: 1, intlPurser: 2, supervisor: 2, baseManager: 3, director: 3 },
};
const SILVER_STRIPES = ['tsa', 'flightAttendant'];
const ENGINEERS = /AE$|Engineer$/;
/** Clerical dress as rank: a priest's collar, a monsignor's purple piping, a bishop's purple skullcap and pectoral cross, a cardinal's scarlet, a pope's white. */
const collar = (trim = '#111') => svg(34, `<rect x="6" y="8" width="22" height="20" rx="4" fill="${trim}"/><rect x="14" y="10" width="6" height="5" rx="1" fill="#fff"/>`);
const zucchetto = (color, cross = false, archi = false) => svg(34, `<path d="M6 22 Q17 4 28 22 Z" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="0.8"/>${cross ? `<path d="M17 ${archi ? 22 : 24} V33 M13.5 ${archi ? 28 : 27} H20.5${archi ? ' M14.6 24.6 H19.4' : ''}" stroke="#d4a017" stroke-width="${archi ? 2 : 2.4}" stroke-linecap="round"/>` : ''}`);
const PURPLE = '#7b2d8b';
const SCARLET = '#c0182c';
/** An astronaut's wings: gold wings over a shooting star. */
const astronautWings = (color = GOLD) => drawnAstronautWings(color);

/** Ranks of the Vatican's and Singapore's own services, and the Swiss Guard. */
/** A railway officer's cap: gold braid bands round the peak (one for an inspector, more up the line); a conductor's cap plate. */
const capBand = (n) => svg(40, `<path d="M6 22 Q20 6 34 22 Z" fill="#1d2433" stroke="#888"/><rect x="5" y="22" width="30" height="7" fill="#11151d"/>${Array.from({ length: n }, (_, i) => `<rect x="5" y="${22 + i * 2.4}" width="30" height="1.6" fill="${GOLD}"/>`).join('')}<path d="M5 29 Q20 34 35 29" fill="none" stroke="#000" stroke-width="2"/>`);
const capPlate = (word) => svg(44, `<rect x="2" y="12" width="40" height="11" rx="2" fill="${SILVER}"/><text x="22" y="20.5" font-size="6.4" text-anchor="middle" fill="#222" font-family="sans-serif">${word}</text>`);
/** Railway grades that wore braid (both the British companies and the American roads). */
const RAILWAY = {
  steamRailway: { inspector: () => capBand(1), shedMaster: () => capBand(2), superintendent: () => capBand(3) },
  railroad: { trainmaster: () => capBand(1), roadForeman: () => capBand(1), superintendent: () => capBand(2), gm: () => capBand(3) },
};
/** Forestry services in the German-speaking countries wear rank: green stars, then silver and gold for the senior grades. */
const FOREST_GREEN = '#5f9b4f';
const FORESTER = { forester: () => deStars(1, FOREST_GREEN), senior: () => deStars(2, FOREST_GREEN), fmo: () => deStars(3, FOREST_GREEN), district: () => deStars(1, SILVER), state_cmd1: () => deStars(2, SILVER), state_cmd2: () => deStars(1, GOLD), state_cmd3: () => deStars(2, GOLD), state: () => deStars(3, GOLD) };
/** Nurses' epaulettes (Britain, Ireland and the Commonwealth services that copied them): bands for the grade. */
const NURSE_BLUE = '#9fc3ea';
const NURSING = { rn: () => epaulette(1, NURSE_BLUE), seniorRn: () => epaulette(2, NURSE_BLUE), icu: () => epaulette(2, NURSE_BLUE), flightNurse: () => epaulette(2, NURSE_BLUE), cns: () => epaulette(3, NURSE_BLUE), np: () => epaulette(3, NURSE_BLUE), charge: () => epaulette(3, '#ffffff'), manager: () => epaulette(4, '#ffffff'), director: () => epaulette(2, GOLD), cno: () => epaulette(3, GOLD) };
/**
 * Before epaulettes (to about 1990) a nurse's grade was her belt and buckle: a staff nurse's petersham
 * belt, a sister's navy belt and silver buckle, a matron's ornate one.
 */
const belt = (color, buckle = null, ornate = false) => svg(44, `<rect x="2" y="13" width="40" height="8" rx="1.5" fill="${color}"/>${buckle ? `<ellipse cx="22" cy="17" rx="${ornate ? 8 : 6}" ry="${ornate ? 6.5 : 5}" fill="${buckle}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/><ellipse cx="22" cy="17" rx="${ornate ? 5 : 3.6}" ry="${ornate ? 3.8 : 2.6}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>${ornate ? `<path d="M15 17 h-3 M29 17 h3" stroke="${buckle}" stroke-width="1.6"/>` : ''}` : ''}`);
const NURSE_BELT = { rn: () => belt('#4f7fbf'), seniorRn: () => belt('#2f5f9f'), icu: () => belt('#1d2b4f', SILVER), cns: () => belt('#1d2b4f', SILVER), np: () => belt('#2f5f9f', SILVER), charge: () => belt('#1d2b4f', SILVER), manager: () => belt('#1d2b4f', SILVER, true), director: () => belt('#1d2b4f', GOLD, true), cno: () => belt('#5a1d4f', GOLD, true) };
const NURSE_EPAULETTES = ['GB', 'IE', 'AU', 'NZ', 'ZA', 'MT'];

/** An agency badge (plain-clothes federal agents carry a badge, not rank): gold shield, or the Marshals' star in a ring. */
const agencyShield = (color = GOLD, mark = '♛') => svg(30, `<path d="M15 3 L26 7 V17 Q26 27 15 32 Q4 27 4 17 V7 Z" fill="${color}" stroke="#7a5a10" stroke-width=".8"/><circle cx="15" cy="16" r="5" fill="#1d2b4f"/><text x="15" y="19" font-size="7" text-anchor="middle" fill="${color}">${mark === '♛' ? '★' : mark}</text>`, 36);
const marshalStar = (color = SILVER) => svg(34, `<circle cx="17" cy="17" r="14" fill="none" stroke="${color}" stroke-width="2.6"/><text x="17" y="24" font-size="20" text-anchor="middle" fill="${color}">★</text>`);
/** The National Park Service: the ranger's flat hat badge, silver for rangers, gold for superintendents. */
const rangerBadge = (color = SILVER) => svg(32, `<path d="M16 3 L27 9 L24 27 L16 32 L8 27 L5 9 Z" fill="${color}" stroke="#555" stroke-width=".8"/><path d="M16 9 L21 22 H11 Z" fill="#5a4a2a"/><circle cx="16" cy="15" r="2" fill="#2f6b3a"/>`, 36);
/** Paramedics in Britain and the Commonwealth: green epaulette slides with the clinical grade on them. */
const slideDrawn = (word, bars = 0, barColor = SILVER) => svg(46, `<rect x="2" y="9" width="42" height="16" rx="4" fill="#2f6b3a"/>${word ? `<text x="23" y="${bars ? 16.5 : 19.6}" font-size="${word.length > 9 ? 5 : 6}" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif" letter-spacing=".3">${word}</text>` : ''}${Array.from({ length: bars }, (_, i) => `<rect x="${23 - bars * 4 + i * 8 + 1}" y="${word ? 19 : 14}" width="6" height="${word ? 3 : 6}" rx="1" fill="${barColor}"/>`).join('')}`);
const EMS_SLIDES = { emt: () => slide('ECA'), paramedic: () => slide('PARAMEDIC'), criticalCare: () => slide('CRIT CARE'), flight: () => slide('HEMS'), fto: () => slide('EDUCATOR'),
  supervisor: () => slide('', 1), captain: () => slide('', 2), deputy: () => slide('', 3), chief_cmd1: () => slide('', 1, GOLD), chief_cmd2: () => slide('', 2, GOLD), chief_cmd3: () => slide('', 3, GOLD), chief: () => slide('', 4, GOLD) };
const SLIDE_EMS = ['GB', 'IE', 'AU', 'NZ', 'ZA'];
const navySlideDrawn = (word, bars = 0) => svg(46, `<rect x="2" y="9" width="42" height="16" rx="4" fill="#1d2b4f"/>${word ? `<text x="23" y="${bars ? 16.5 : 19.6}" font-size="5.6" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">${word}</text>` : ''}${Array.from({ length: bars }, (_, i) => `<rect x="${23 - bars * 4 + i * 8 + 1}" y="${word ? 19 : 14}" width="6" height="${word ? 3 : 6}" rx="1" fill="${GOLD}"/>`).join('')}`);
const CA_EMS = { emt: () => navySlide('PCP'), paramedic: () => navySlide('ACP'), criticalCare: () => navySlide('CCP'), flight: () => navySlide('FLIGHT'), fto: () => navySlide('EDUCATOR'),
  supervisor: () => navySlide('', 1), captain: () => navySlide('', 2), deputy: () => navySlide('', 3), chief_cmd1: () => navySlide('', 3), chief_cmd2: () => navySlide('DEP CHIEF', 2), chief_cmd3: () => navySlide('DEP CHIEF', 3), chief: () => navySlide('CHIEF', 4) };
const EMS_AS_FIRE = { emt: 'firefighter', paramedic: 'engineer', criticalCare: 'lieutenant', flight: 'lieutenant', fto: 'lieutenant', supervisor: 'captain', captain: 'battalion', deputy: 'deputyChief', chief_cmd1: 'chief_cmd1', chief_cmd2: 'chief_cmd2', chief_cmd3: 'chief_cmd3', chief: 'chief' };
/** British prison service: officers' epaulettes, then governors' crowns and pips. */
const GB_PRISON = {
  senior: () => epaulette(1), sergeant: () => epaulette(2), lieutenant: () => epaulette(3),
  captain: () => pips(1, false, SILVER), commander: () => pips(1, false, SILVER), chiefOfSecurity: () => pips(1, false, SILVER),
  deputyWarden: () => pips(2, false, SILVER), associateWarden: () => pips(2, false, SILVER),
  warden: () => pips(0, true, SILVER), administrator_cmd1: () => pips(0, true, SILVER),
  director_cmd1: () => pips(1, true, SILVER), administrator_cmd2: () => pips(1, true, SILVER), regional_cmd1: () => pips(1, true, SILVER),
  director_cmd2: () => tipstaves(), director_cmd3: () => tipstaves(), administrator_cmd3: () => tipstaves(), regional_cmd2: () => tipstaves(), regional_cmd3: () => tipstaves(), vpOps: () => tipstaves(),
  director: () => tipstaves('♛'), administrator: () => tipstaves('♛'), regional: () => tipstaves('♛'),
};
/** HM Prison Service (the national ladder): a Senior/Supervising Officer's two bars, a Principal Officer's or Custodial Manager's three; governors' pips and crowns. */
const GB_PRISON_HMPS = { ...GB_PRISON, senior: () => epaulette(1), lieutenant: () => epaulette(2), captain: () => epaulette(3), associateWarden: () => pips(2, false, SILVER), warden: () => pips(0, true, SILVER), regional_cmd1: () => pips(1, true, SILVER), regional_cmd2: () => tipstaves(), regional_cmd3: () => tipstaves('✦'), regional: () => tipstaves('♛') };
const PRISON_LIKE = ['corrections', 'jail', 'federalPrisons', 'privatePrisons'];
/** Forest services that wear rank (India's Forest Service and the Russian forest guard): their country's officer pattern. */
const FOREST_RANK = { forester: 'lt', senior: 'capt', fmo: 'major', district: 'col', state_cmd1: '1star', state_cmd2: '2star', state_cmd3: '3star', state: '3star' };
/** Trams and buses: a cap plate for the platform staff in the age of caps, braid for the inspectors and the management. */
const transitCap = (id) => {
  const y = eraYear();
  if (['trainee', 'operator', 'senior', 'rail'].includes(id)) return null;
  return { controller: () => capBand(1), streetSupervisor: () => capBand(1), superintendent: () => capBand(2), gm_cmd1: () => capBand(3), gm_cmd2: () => capBand(4), gm_cmd3: () => capBand(5), gm: () => capBand(6) }[id]?.() ?? null;
};
const OWN = {
  // National gendarmeries (the Carabinieri, the Gendarmerie nationale, the Guardia Civil, the Jandarma, the Marechaussee):
  // military ranks on their country's pattern.
  // A lieutenant-colonel's five galons have two of silver; a colonel's are all gold.
  gendarmerie: { corporal: 'cpl', sergeant: 'sgt', adjutant: 'ssgt', lieutenant: 'lt', captain: 'capt', major: 'major', ltColonel: 'col', colonel: (cc) => (GALONS.includes(cc) ? galonsN(5) : draw('col', cc)), general: '2star' },
  catholicClergy: { deacon: () => collar(), vicar: () => collar(), pastor: () => collar(), monsignor: () => collar(PURPLE), vicarGeneral: () => collar(PURPLE), auxBishop: () => zucchetto(PURPLE, true), bishop: () => zucchetto(PURPLE, true), archbishop: () => zucchetto(PURPLE, true, true), cardinal: () => zucchetto(SCARLET, true, true) },
  anglicanClergy: { deacon: () => collar(), curate: () => collar(), vicar: () => collar(), canon: () => collar(), ruralDean: () => collar(), archdeacon: () => collar(), dean: () => collar(), suffragan: () => zucchetto(PURPLE, true), bishop: () => zucchetto(PURPLE, true), archbishop: () => zucchetto(PURPLE, true, true) },
  jesuits: { priest: () => collar(), tertian: () => collar(), professed: () => collar(), rector: () => collar(), socius: () => collar(), provincial: () => collar(), assistantGeneral: () => collar(), general: () => collar() },
  clergy: { associate: () => collar(), minister: () => collar(), chaplain: () => collar(), seniorChaplain: () => collar(), senior: () => collar(), dean: () => collar(), regional: () => collar(), national: () => collar() },
  spaceIndustry: { astronaut: () => astronautWings(SILVER), commander: () => astronautWings(), chiefAstronaut: () => astronautWings() },
  vaticanGendarmerie: { viceBrigadier: 'sgt', brigadier: 'ssgt', chiefBrigadier: 'ssgt', inspector: 'lt', viceCommissioner: 'capt', commissioner: 'major', commandant: 'col' },
  swissGuard: { viceCorporal: () => chevrons(1), corporal: () => chevrons(2), sergeant: () => chevrons(3), sergeantMajor: () => chevrons(3, 1), lieutenant: () => galons(2), captain: () => galons(3), ltColonel: () => galons(4), commandant: () => galons(5) },
  gurkhaContingent: { corporal: () => chevrons(2, 0, '', SILVER), sergeant: () => chevrons(3, 0, '', SILVER), staffSergeant: () => chevrons(3, 0, 'star', SILVER), seniorStaffSergeant: () => chevrons(3, 1, 'star', SILVER), stationInspector: () => pips(2, false, SILVER), asp: () => pips(3, false, SILVER), dsp: () => pips(0, true, SILVER) },
  // Contract guard forces: a lead officer's two chevrons, a supervisor's three, then officers' bars.
  // Airport security: bars on slide-on epaulettes, gold for the federal security directors.
  // Community service / support officers: in Britain the PCSO epaulette (blue lettering, the collar
  // number below), bars for the senior grades and supervisors (forces' own marks varied); in America a
  // CSO's slide-on epaulettes.
  communityOfficer: { trainee: () => csoEp(0), officer: () => csoEp(0), senior: () => csoEp(1), supervisor: () => csoEp(2), coordinator: () => csoEp(3) },
  tsa: { lead: () => epaulette(1), bdo: () => epaulette(1), inspector: () => epaulette(2), airMarshal: () => epaulette(2), supervisor: () => epaulette(2), manager: () => epaulette(3), fsd_cmd1: () => epaulette(1, GOLD), fsd_cmd2: () => epaulette(2, GOLD), fsd_cmd3: () => epaulette(3, GOLD), fsd: () => epaulette(4, GOLD) },
  // Private companies use their own system: slide-on epaulettes with bars.
  privateSecurity: { lead: () => epaulette(1), supervisor: () => epaulette(2), shiftLieutenant: () => epaulette(3), siteManager: () => epaulette(4), director: () => epaulette(4, GOLD) },
  privateEms: { fto: () => epaulette(1, '#6fcf6f'), supervisor: () => epaulette(2, '#6fcf6f'), manager: () => epaulette(3, '#6fcf6f'), regional: () => epaulette(4, '#6fcf6f'), director: () => epaulette(4, GOLD) },
  privateMilitary: { teamLead: () => epaulette(2, '#c2a46a'), detailLead: () => epaulette(3, '#c2a46a'), programManager: () => epaulette(4, '#c2a46a') },
  // Uniformed probation departments and animal services wear police-pattern rank.
  probation: { supervisor: 'lt', chief_cmd1: 'major', chief_cmd2: 'col', chief_cmd3: '1star', chief: '2star' },
  // U.S. Customs port officers (CBP's Office of Field Operations from 2003): bars for the supervisors and
  // chiefs, oak leaf and eagle for the port directors, stars for the directors of field operations.
  // The rungs' badges are approximate: CBP's own collar insignia differ in detail.
  customs: { supervisory: 'lt', chief: 'capt', assistantPort: 'major', portDirector: 'col', dfo_cmd1: '1star', dfo_cmd2: '2star', dfo_cmd3: '3star', dfo: '4star' },
  animalControl: { senior: 'cpl', supervisor: 'sgt', director_cmd1: 'lt', director_cmd2: 'capt', director_cmd3: 'major', director: 'col' },
};

/**
 * Colonial services wear the ruling power's pattern (`country` is the ruler): rank keys drawn in
 * its style, or (British-pattern native ranks) chevrons, pips and the crown of the Indian Army's
 * VCOs and the Imperial Police. A Governor wears the vice-regal crown.
 */
const VCO = {
  lanceNaik: () => chevrons(1, 0, '', SILVER), naik: () => chevrons(2, 0, '', SILVER), havildar: () => chevrons(3, 0, '', SILVER),
  havildarMajor: () => pips(0, true, SILVER), jemadar: () => pips(1, false, GOLD), subedar: () => pips(2, false, GOLD), subedarMajor: () => pips(1, true, GOLD),
};
const COLONIAL_RANKS = {
  colonialPolice: { headConstable: 'sgt', subInspector: 'ssgt', inspector: 'lt', asp: 'capt', superintendent: 'major', seniorSuperintendent: 'col', deputyIG: '1star', ig: '3star' },
  colonialTroops: { lanceNaik: 'cpl', naik: 'cpl', havildar: 'sgt', havildarMajor: 'ssgt', jemadar: 'lt', subedar: 'capt', subedarMajor: 'major' },
  colonialService: { cadet: 'lt', districtOfficer: 'capt', seniorDistrictOfficer: 'major', districtCommissioner: 'col', resident: '1star', colonialSecretary: '2star', chiefSecretary: '3star', governor: () => crownBadge('viceRegal') },
  colonialMedical: { subAssistantSurgeon: 'lt', medicalOfficer: 'capt', civilSurgeon: 'major', seniorMO: 'col', pmo: '1star', deputyDms: '1star', dms: '2star' },
};
/** France's tirailleurs: chevrons for the rank and file, a sergeant's galon, then the native officers' galons. */
const TIRAILLEUR = { lanceNaik: () => chevrons(1), naik: () => chevrons(2), havildar: () => chevrons(3), havildarMajor: () => galons(1), jemadar: () => galons(2), subedar: () => galons(3), subedarMajor: () => galons(4) };
function colonialInsignia(key, id, country) {
  if (key === 'colonialTroops' && !GALONS.includes(country)) return VCO[id]?.() ?? null;
  if (key === 'colonialTroops') return TIRAILLEUR[id]?.() ?? null;
  const r = COLONIAL_RANKS[key]?.[id];
  if (!r) return null;
  return (typeof r === 'function' ? r() : draw(r, country)) || null;
}

/* ------------------------------------------------------------------ */
/* Police and fire ranks by country                                    */
/* ------------------------------------------------------------------ */

/** Crossed tipstaves in a wreath: a British chief police officer (with a pip or crown above for the senior two). */
/** Crossed tipstaves in a wreath: a British chief police officer (with a pip or crown above for the senior two). A tipstaff is a short staff with a crowned head. */
const tipstaff = (x1, y1, x2, y2) => { const dx = x2 - x1; const dy = y2 - y1; const L = Math.hypot(dx, dy); const ux = dx / L; const uy = dy / L; return `<path d="M${x1} ${y1} L${x2 - ux * 3} ${y2 - uy * 3}" stroke="rgba(0,0,0,.35)" stroke-width="2.9" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2 - ux * 3} ${y2 - uy * 3}" stroke="${SILVER}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x2 - ux * 1.6}" cy="${y2 - uy * 1.6}" r="2.3" fill="${SILVER}" stroke="rgba(0,0,0,.35)" stroke-width=".4"/><path d="M${x1 + ux * 6 - uy * 1.3} ${y1 + uy * 6 + ux * 1.3} L${x1 + ux * 6 + uy * 1.3} ${y1 + uy * 6 - ux * 1.3}" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>`; };
const tipstaves = (above = '') => svg(40, `${above ? `<text x="20" y="11" font-size="9" text-anchor="middle" fill="${SILVER}">${above}</text>` : ''}${tipstaff(11, 31, 29, 13)}${tipstaff(29, 31, 11, 13)}<path d="M6 19 Q3 30 14 34 M34 19 Q37 30 26 34" fill="none" stroke="${SILVER}" stroke-width="1.6"/><path d="M5.5 22 l-2 -1 M5 26 l-2 0 M7 30 l-2 1 M34.5 22 l2 -1 M35 26 l2 0 M33 30 l2 1" stroke="${SILVER}" stroke-width="1.1" stroke-linecap="round"/>`);
/** British police from sergeant to chief constable. */
const GB_POLICE = {
  sergeant: () => chevrons(3, 0, '', SILVER), detSergeant: () => chevrons(3, 0, '', SILVER),
  lieutenant: () => pips(2, false, SILVER), detLieutenant: () => pips(2, false, SILVER),
  captain: () => pips(3, false, SILVER), detCaptain: () => pips(3, false, SILVER),
  deputyChief: () => pips(0, true, SILVER), major: () => pips(0, true, SILVER),
  chief_cmd1: () => pips(1, true, SILVER), superintendent_cmd1: () => pips(1, true, SILVER),
  chief_cmd2: () => tipstaves(), chief_cmd3: () => tipstaves(), superintendent_cmd2: () => tipstaves(), superintendent_cmd3: () => tipstaves(),
  chief_cmd4: () => tipstaves('✦'), superintendent_cmd4: () => tipstaves('✦'),
  chief: () => tipstaves('♛'), superintendent: () => tipstaves('♛'),
  // Britain's own ladder (world/LocalAgencies.js): the chief officer ranks by name.
  chiefSupt: () => pips(1, true, SILVER), acc: () => tipstaves(), dac: () => tipstaves('✦'), dcc: () => tipstaves('✦'), depCom: () => tipstaves('♛✦'),
};
/**
 * British chief officers by title: an Assistant Chief Constable or Commander the plain tipstaves and
 * wreath; a pip above for a Deputy Chief Constable or Deputy Assistant Commissioner; the crown for a
 * Chief Constable or Assistant Commissioner; crown and pip for the Met's Deputy Commissioner, crown and
 * two pips for its Commissioner.
 */
const GB_CHIEF_OFFICERS = [
  [/^deputy assistant commissioner/i, '✦'], [/^deputy commissioner/i, '♛✦'], [/^assistant commissioner/i, '♛'], [/^commissioner/i, '♛✦✦'],
  [/^assistant chief constable/i, ''], [/^deputy chief constable/i, '✦'], [/^chief constable/i, '♛'], [/^commander/i, ''],
];

/** German police: blue stars for the middle grades, silver for the upper (gehobener Dienst), gold for the senior (höherer Dienst). */
const DE_POLICE = {
  trooper: () => deStars(1, BLUE), senior: () => deStars(2, BLUE), sergeant: () => deStars(3, BLUE),
  lieutenant: () => deStars(1, SILVER), investigator: () => deStars(2, SILVER), captain: () => deStars(3, SILVER), majorCrimes: () => deStars(3, SILVER), detSergeant: () => deStars(4, SILVER),
  major: () => deStars(1, GOLD), detLieutenant: () => deStars(1, GOLD), superintendent_cmd1: () => deStars(2, GOLD), superintendent_cmd2: () => deStars(3, GOLD), detCaptain: () => deStars(3, GOLD),
  superintendent_cmd3: () => deStars(4, GOLD), superintendent_cmd4: () => DE_DRAW['4star'](), superintendent: () => DE_DRAW['4star'](),
};

/** Indian police below the gazetted ranks: stars. */
const IN_POLICE = { investigator: () => stars(1, SILVER), sergeant: () => stars(2, SILVER), majorCrimes: () => stars(2, SILVER), lieutenant: () => stars(3, SILVER), detSergeant: () => stars(3, SILVER), detLieutenant: () => stars(3, SILVER) };

/**
 * National forces built on a plain-clothes agency's ladder (the RCMP, the Carabinieri, the Gendarmerie,
 * Japan's National Police Agency and Imperial Guard, Italy's Polizia di Stato, the CRPF, the AFP, the UK
 * Border Force): they wear rank, read from the rung's own title. Most specific titles first.
 */
const UNIFORMED_NATIONAL = new Set(['ca_fbi', 'jp_fbi', 'it_fbi', 'au_fbi', 'gb_borderPatrol', 'jp_usss', 'ps_usss', 'it_usms', 'fr_usms', 'in_usms']);
const TITLE_RANK = [
  [/Behavioural|Analyst|Task Force|Close Protection|Tactical Team|trainee|Trainee|Élève|Allievo/, null],
  [/Director-General|Director General|Commissioner|Head of Protection|Chief Superintendent|Deputy Inspector General|Général|Generale|^Questore/, '2star'],
  [/Deputy Director|Director of Operations/, '1star'],
  [/Head of Unit|Colonel|Colonnello|Senior Superintendent|Vice Questore|Superintendent of Police|Deputy Head|^Commander/, 'col'],
  [/Commandant|Chef d'escadron|Maggiore|Deputy Commander|Port Director|Superintendent(?! of)/, 'major'],
  [/Deputy Superintendent|Capitaine|Capitano|Captain|Commissario|Duty Manager|Team Leader|Assistant Inspector|Sub-Inspector/, null],
  [/Ispettore/, 'ssgt'],
  [/Inspector/, 'capt'],
  [/Lieutenant|Tenente|Supervisor/, 'lt'],
  [/Adjudant|Maresciallo|Staff Sergeant|Maréchal des logis-chef|Senior (Border |Protection )?Officer/, 'ssgt'],
  [/Sergeant|Brigadiere|Brigadier/, 'sgt'],
  [/Corporal|Appuntato|Caporal/, 'cpl'],
];
/** Ranks for titles the list above leaves to a second look (company officers below the field ranks). */
const TITLE_RANK_2 = [[/Deputy Superintendent|Capitaine|Capitano|Captain|Commissario|Duty Manager/, 'capt'], [/Team Leader|Assistant Inspector|Sub-Inspector/, 'lt']];
/** The Garda's commissioners: the general officers' pattern, with the Garda's emblem. */
const IE_TOP = [[/^deputy commissioner/i, '3star'], [/^assistant commissioner/i, '2star'], [/^garda commissioner/i, '4star']];
const POLICE_MIL = [[/lieutenant colonel|lieutenant general|major general|brigadier/i, null], [/sub-?lieutenant/i, 'lt'], [/\blieutenant\b/i, 'lt'], [/\bcaptain\b/i, 'capt'], [/\bmajor\b/i, 'major']];
const GB_BORDER = { agent: () => epaulette(1), bortac: () => epaulette(1), senior: () => epaulette(2), supervisory: () => epaulette(3), watch: () => epaulette(4), pail: () => epaulette(1, GOLD), chiefPatrol_cmd1: () => epaulette(2, GOLD), chiefPatrol_cmd2: () => epaulette(3, GOLD), chiefPatrol_cmd3: () => epaulette(4, GOLD), chiefPatrol: () => epaulette(5, GOLD) };
/** Australian and New Zealand police below inspector (approximate): [title pattern, badge]. */
const ANZ_POLICE = [
  [/^(detective )?leading senior constable/i, () => chevrons(2, 1, '', SILVER)],
  [/^(detective )?senior constable/i, () => chevrons(2, 0, '', SILVER)],
  [/^(detective )?senior sergeant/i, () => chevrons(3, 0, 'star', SILVER)],
  [/^(detective )?sergeant/i, () => chevrons(3, 0, '', SILVER)],
];
const GB_POLICE_TITLE = [[/^chief superintendent/i, 'col'], [/^(assistant chief constable|deputy chief constable|chief constable|commander|commissioner)/i, null], [/^superintendent/i, 'major'], [/^chief inspector/i, 'capt'], [/^inspector/i, 'lt'], [/^(police )?sergeant/i, 'sgt']];
function titleRank(title) {
  const t = String(title ?? '');
  for (const [re, rank] of TITLE_RANK) if (re.test(t)) return rank ?? TITLE_RANK_2.find(([r]) => r.test(t))?.[1] ?? null;
  return null;
}

/** A British fire officer's impellers (a wreath round them for principal officers; a bar beneath for an area manager). */
const impellers = (n, wreath = false, bar = false) => {
  const w = 14 + n * 12 + (wreath ? 10 : 0); const x0 = (w - n * 12) / 2 + 6;
  const leaves = wreath ? [14, 20, 26].map((yy, i) => `<ellipse cx="${3.4 + i * 0.6}" cy="${yy}" rx="1.2" ry="2.6" fill="${SILVER}" transform="rotate(-20 ${3.4 + i * 0.6} ${yy})"/><ellipse cx="${w - 3.4 - i * 0.6}" cy="${yy}" rx="1.2" ry="2.6" fill="${SILVER}" transform="rotate(20 ${w - 3.4 - i * 0.6} ${yy})"/>`).join('') : '';
  return svg(w, `${wreath ? `<path d="M5 9 Q2 28 ${w / 2 - 3} 32 M${w - 5} 9 Q${w - 2} 28 ${w / 2 + 3} 32" fill="none" stroke="${SILVER}" stroke-width="1.5"/>${leaves}` : ''}${Array.from({ length: n }, (_, i) => `<text x="${x0 + i * 12}" y="${bar ? 20 : 22}" font-size="12" text-anchor="middle" fill="${SILVER}">✲</text>`).join('')}${bar ? `<rect x="${x0 - 6}" y="25" width="${n * 12}" height="2.5" fill="${SILVER}"/>` : ''}`);
};
const epaulettebars = (n) => svg(30, Array.from({ length: n }, (_, i) => `<rect x="5" y="${10 + i * 7}" width="20" height="3.5" rx="1" fill="${SILVER}"/>`).join(''));
/** British fire and rescue roles. */
const GB_FIRE = {
  lieutenant: () => epaulettebars(2), captain: () => impellers(2), battalion: () => impellers(3), deputyChief: () => impellers(1, true),
  chief_cmd1: () => impellers(1, true, true), chief_cmd2: () => impellers(2, true), chief_cmd3: () => impellers(3, true), chief: () => impellers(4, true),
};
/** French, Italian and Spanish-pattern fire services: army galons, in silver. */
/** A sapeur-pompier's shoulder patch: silver galons on a dark patte (the lieutenant-colonel's alternate silver and gold; an adjudant's has a red line). */
const patte = (stripes) => svg(30, `<rect x="4" y="3" width="22" height="30" rx="3" fill="#1d2433"/>${stripes.map((c, i) => `<rect x="7" y="${27 - i * 5}" width="16" height="3" rx=".6" fill="${c === 'r' ? SILVER : c}"/>${c === 'r' ? `<rect x="7" y="${28.1 - i * 5}" width="16" height=".9" fill="${RED_CHEVRON}"/>` : ''}`).join('')}`, 36);
const GALON_FIRE = {
  engineer: () => chevrons(2, 0, '', RED_CHEVRON), lieutenant: () => patte([SILVER]), captain: () => patte(['r']), battalion: () => patte([SILVER, SILVER]), deputyChief: () => patte([SILVER, SILVER, SILVER]),
  chief_cmd1: () => patte([SILVER, SILVER, SILVER, SILVER]), chief_cmd2: () => patte([SILVER, GOLD, SILVER, GOLD, SILVER]), chief_cmd3: () => patte([SILVER, SILVER, SILVER, SILVER, SILVER]), chief: () => stars(2, SILVER),
};
/** German-speaking fire services: stars stepping from red (the middle grades) to silver and gold. */
const DE_FIRE = {
  firefighter: () => deStars(1, RED_CHEVRON), engineer: () => deStars(2, RED_CHEVRON), lieutenant: () => deStars(3, RED_CHEVRON), captain: () => deStars(1, SILVER), battalion: () => deStars(2, SILVER),
  deputyChief: () => deStars(1, GOLD), chief_cmd1: () => deStars(2, GOLD), chief_cmd2: () => deStars(3, GOLD), chief_cmd3: () => deStars(4, GOLD), chief: () => deStars(4, GOLD),
};
/**
 * Italy's Vigili del Fuoco (DM 10 febbraio 2012): gold rails (binari) for the capi squadra and capi reparto,
 * a gold bar with stars for the direttivi, a fret (greca) with stars for the dirigenti.
 */
const rails = (n, color = GOLD) => svg(30, `<rect x="4" y="3" width="22" height="30" rx="3" fill="#1d2433"/>${Array.from({ length: n }, (_, i) => `<rect x="7" y="${25 - i * 6}" width="16" height="1.6" fill="${color}"/><rect x="7" y="${27.6 - i * 6}" width="16" height="1.6" fill="${color}"/>`).join('')}`, 36);
const greca = (n, edge = false) => svg(34, `<rect x="3" y="3" width="28" height="30" rx="3" fill="#1d2433"${edge ? ` stroke="${RED_CHEVRON}" stroke-width="1.6"` : ''}/><path d="M6 28 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h2" fill="none" stroke="${GOLD}" stroke-width="1.4"/>${Array.from({ length: n }, (_, i) => `<text x="${17 - (n - 1) * 4.5 + i * 9}" y="19" font-size="9" text-anchor="middle" fill="${GOLD}">★</text>`).join('')}`, 36);
const barStars = (n) => svg(30, `<rect x="4" y="3" width="22" height="30" rx="3" fill="#1d2433"/><rect x="7" y="26" width="16" height="3" fill="${GOLD}"/>${Array.from({ length: n }, (_, i) => `<text x="15" y="${20 - i * 8}" font-size="8" text-anchor="middle" fill="${GOLD}">★</text>`).join('')}`, 36);
const IT_FIRE = {
  engineer: () => chevrons(1, 0, '', RED_CHEVRON), lieutenant: () => rails(1), captain: () => rails(3), battalion: () => barStars(1), deputyChief: () => barStars(2),
  chief_cmd1: () => greca(1), chief_cmd2: () => greca(2), chief_cmd3: () => greca(2, true), chief: () => greca(3, true),
};
/** Spain's municipal fire corps tell rank by the helmet (Madrid's pattern): black, black with a red band, red, silver-grey, white; gold bands above. */
const helmet = (color, band = null, golds = 0) => svg(36, `<path d="M4 26 Q4 8 18 7 Q32 8 32 26 Z" fill="${color}" stroke="#333" stroke-width=".8"/><rect x="2" y="25" width="32" height="4" rx="1.5" fill="${color}" stroke="#333" stroke-width=".8"/>${band ? `<path d="M18 7 V26" stroke="${band}" stroke-width="3.4"/>` : ''}${Array.from({ length: golds }, (_, i) => `<rect x="8" y="${20 - i * 4}" width="20" height="2" fill="${GOLD}"/>`).join('')}`, 32);
const ES_FIRE = {
  lieutenant: () => helmet('#1a1a1a', RED_CHEVRON), captain: () => helmet('#c0242f'), battalion: () => helmet('#a9adb3'), deputyChief: () => helmet('#f4f4f4'),
  chief_cmd1: () => helmet('#f4f4f4', null, 1), chief_cmd2: () => helmet('#f4f4f4', null, 2), chief_cmd3: () => helmet('#f4f4f4', null, 3), chief: () => helmet('#f4f4f4', GOLD, 3),
};
/**
 * Japan's fire ranks (階級準則, 1962): black with gold lines and silver fire emblems up to shōbōshichō, gold with black
 * lines for the shirei grades, all gold with emblems for shōbōkan and above.
 */
const jpFire = (base, line, lines, emblems) => svg(40, `<rect x="2" y="9" width="36" height="16" rx="2" fill="${base}"/><rect x="2" y="9" width="36" height="1.4" fill="${base === '#111' ? GOLD : '#111'}"/><rect x="2" y="23.6" width="36" height="1.4" fill="${base === '#111' ? GOLD : '#111'}"/>${Array.from({ length: lines }, (_, i) => `<rect x="4" y="${16.4 + (i - (lines - 1) / 2) * 3}" width="${emblems ? 10 : 32}" height="1.2" fill="${line}"/>`).join('')}${Array.from({ length: emblems }, (_, i) => `<text x="${20 + i * 6 - (lines ? 0 : 6)}" y="20.5" font-size="7" text-anchor="middle" fill="${base === '#111' ? SILVER : '#7a7a7a'}">✲</text>`).join('')}`);
const JP_FIRE = {
  firefighter: () => jpFire('#111', GOLD, 1, 1), engineer: () => jpFire('#111', GOLD, 1, 2), lieutenant: () => jpFire('#111', GOLD, 1, 3),
  captain: () => jpFire(GOLD, '#111', 2, 1), battalion: () => jpFire(GOLD, '#111', 2, 2), deputyChief: () => jpFire(GOLD, '#111', 2, 3),
  chief_cmd1: () => jpFire(GOLD, GOLD, 0, 1), chief_cmd2: () => jpFire(GOLD, GOLD, 0, 2), chief_cmd3: () => jpFire(GOLD, GOLD, 0, 3), chief: () => jpFire(GOLD, GOLD, 0, 4),
};
/** British brigades before the 2006 roles: a Leading Firefighter's one bar, a Sub-Officer's two; before 1941, police ranks. */
const GB_FIRE_OLD = { lieutenant: () => epaulettebars(1), captain: () => epaulettebars(2), battalion: () => impellers(2), deputyChief: () => impellers(3), chief_cmd1: () => impellers(1, true), chief_cmd2: () => impellers(1, true, true), chief_cmd3: () => impellers(2, true), chief: () => impellers(4, true) };
/** Fire services that wear their country's police or army pattern (Japan, Korea, China, the former Soviet states, India). */
const FIRE_AS_RANK = { lieutenant: 'sgt', captain: 'lt', battalion: 'capt', deputyChief: 'major', chief_cmd1: 'col', chief_cmd2: '1star', chief_cmd3: '2star', chief: '3star' };
const RANKED_FIRE = ['JP', 'KR', 'CN', 'TW', 'IN', 'RU'];
/** The fire insignia for a rung in this country (bugles are the American and Canadian pattern). */
const FIRE_ALIAS = { helitack: 'lieutenant', division: 'battalion', unitChief: 'deputyChief', siteChief: 'battalion', director: 'chief', vp: 'chief', director_cmd1: 'chief_cmd1', director_cmd2: 'chief_cmd2', director_cmd3: 'chief_cmd3', driver: 'engineer' };
/** Bugles (speaking trumpets) are the North American pattern: the United States and Canada. */
const BUGLE_FIRE = ['US', 'CA'];
/** The fire rungs from the first officer up, in order (the default slide counts along them). */
const FIRE_RUNGS = ['lieutenant', 'captain', 'battalion', 'deputyChief', 'chief_cmd1', 'chief_cmd2', 'chief_cmd3', 'chief'];
/**
 * Fire services the game has no regulations for (the Nordic, Dutch, Baltic, Gulf and many Asian
 * services): a dark red shoulder slide, silver bars for the crew and station officers, gold stars for
 * the chief officers. A game convention, not any one service's pattern.
 */
const fireSlide = (k) => { const gold = k > 3; const n = gold ? k - 3 : k; return svg(26, `<rect x="5" y="2" width="16" height="32" rx="3" fill="#4a1a1d" stroke="#888"/>${gold ? Array.from({ length: Math.min(5, n) }, (_, i) => `<text x="13" y="${30 - i * 5.6}" font-size="7" text-anchor="middle" fill="${GOLD}">★</text>`).join('') : Array.from({ length: n }, (_, i) => `<rect x="7" y="${28 - i * 4}" width="12" height="2.4" fill="${SILVER}"/>`).join('')}`, 36); };
/** A German fire officer's shoulder board: stars in silver (the middle grades) or gold (the upper), a gold edge for the senior service. */
const deBoardDrawn = (n, color, edge = false) => svg(Math.max(26, n * 9 + 10), `<rect x="2" y="9" width="${Math.max(26, n * 9 + 10) - 4}" height="16" rx="5" fill="#1d2433" stroke="${edge ? GOLD : '#6a7280'}" stroke-width="${edge ? 1.8 : 0.8}"/>${Array.from({ length: n }, (_, i) => `<text x="${Math.max(26, n * 9 + 10) / 2 - (n - 1) * 4.5 + i * 9}" y="21.4" font-size="9" text-anchor="middle" fill="${color}">✶</text>`).join('')}`);
/**
 * Fire ranks read off the title of the day, pattern by pattern. Each row: [title, (cc, year) => badge].
 *
 *   British   bars for a Leading Fireman (one; two for a Crew Manager from 2006) and a Sub-Officer;
 *             impellers (the fire services' pip) for the station officers; impellers in a laurel
 *             wreath for the principal officers, a bar beneath for the senior divisional and area
 *             grades. Also Ireland, Australia, New Zealand and the Commonwealth brigades.
 *             Approximation: brigades and states differ in detail (an Australian Inspector wears
 *             three impellers here, a Superintendent the wreath).
 */
const BRITISH_FIRE = [
  [/\b(Trainee|Recruit|Probationer|Learner)\b|\((recruit|trainee)\)|\(driver|Driver\)|Driver\/Mechanic|^(Qualified |Competent )?Fire(man|fighter)$/i, () => null],
  [/Senior Assistant Chief/i, () => impellers(2, true, true)],
  [/Deputy Assistant Commissioner|Senior Divisional (Officer|Chief|Commander)|Area Manager|Chief Superintendent|Region(al)? (Manager|Commander)/i, () => impellers(1, true, true)],
  [/Assistant Divisional Officer|Station (Manager|Commander)|Senior Station Officer|^(Fire )?Inspector$/i, () => impellers(3)],
  [/Assistant Chief( Fire)? Officer|Assistant Commissioner|Assistant (Director|Controller)/i, () => impellers(2, true)],
  [/Deputy (Chief|Commissioner|Director|National Commander|Firemaster)/i, () => impellers(3, true)],
  [/Divisional (Fire )?(Officer|Commander|Chief)|Group (Manager|Commander)|District (Officer|Manager|Commander)|Branch Inspector|^Superintendent$|^(Assistant )?Area Commander/i, () => impellers(1, true)],
  [/^(Senior )?Sub Officer$/i, () => impellers(1)],
  [/Sub-?Officer|Crew (Manager|Commander)|Platoon Commander|Shift Commander|Sub-Station Officer/i, () => epaulettebars(2)],
  [/Station Officer|Watch (Manager|Commander)/i, () => impellers(2)],
  [/^Leading Fire(man|fighter)\b|^Senior Fire(man|fighter)$/i, (cc, y) => epaulettebars(['GB', 'IE'].includes(cc) && y >= 2006 ? 2 : 1)],
  [/Chief( Fire)? Officer|Commissioner|Firemaster|Chief Executive|National Commander|Director|Controller|Chief of the Fire/i, () => impellers(4, true)],
];
/**
 *   German    the Berufsfeuerwehren (and Vienna's): silver stars for the middle grades (Brandmeister
 *             to Hauptbrandmeister), gold for the upper (Brandinspektor to Brandamtsrat), gold on a
 *             gold-edged board for the senior service (Brandrat up). Before the Federal Republic's
 *             grades, the professional brigades' own names on the same steps; the Feuerschutzpolizei
 *             (1938–45) and the GDR's Feuerwehr (Volkspolizei ranks) wear the police's pattern.
 *             Approximation: each Land's boards differ in detail (some add a bar, Bavaria oak leaves).
 */
const DE_FIRE_T = [
  [/anwärter|in Ausbildung|\(Probe\)|^Feuerwehrmann\b/i, () => null],
  [/^Oberfeuerwehrmann|^Hauptfeuerwehrmann/, (cc) => (cc === 'AT' ? deBoard(1, RED_CHEVRON) : null)],
  [/^Leitender Branddirektor|^Leiter der Berufsfeuerwehr|^Landesbranddirektor|^Oberbranddirektor/, () => deBoard(4, GOLD, true)],
  [/^Branddirektor/, () => deBoard(3, GOLD, true)], [/^Brandoberrat|^Oberbrandrat|^Oberbaurat/, () => deBoard(2, GOLD, true)], [/^Brandrat|^Baurat/, () => deBoard(1, GOLD, true)],
  [/^Brandamtsrat/, () => deBoard(4, GOLD)], [/^Brandamtmann/, () => deBoard(3, GOLD)], [/^Brandoberinspektor|^Oberbrandinspektor/, () => deBoard(2, GOLD)], [/^Brandinspektor/, () => deBoard(1, GOLD)],
  [/^Hauptbrandmeister/, () => deBoard(3, SILVER)], [/^Oberbrandmeister|^Oberlöschmeister/, () => deBoard(2, SILVER)], [/^Brandmeister|^Löschmeister/, () => deBoard(1, SILVER)],
];
/**
 *   French    the sapeurs-pompiers' army pattern: red chevrons for the sapeur de 1re classe and the
 *             caporaux, silver bars for the sergents, the adjudant's silver with a red line; the
 *             officers' silver galons (a lieutenant-colonel's alternate silver and gold), stars for the
 *             contrôleurs généraux. Belgium, Luxembourg, Monaco and the francophone services alike.
 */
const offGalons = (n, alt = false) => svg(30, `<rect x="4" y="3" width="22" height="30" rx="3" fill="#1d2433"/>${Array.from({ length: n }, (_, i) => `<rect x="6" y="${27 - i * 5.4}" width="18" height="3.6" rx=".6" fill="${alt && i % 2 ? GOLD : SILVER}"/>`).join('')}`, 36);
const FR_FIRE_T = [
  [/stagiaire|^Sapeur de 2e|^Sapeur(-pompier)?$|^Sapeur-pompier volontaire$/i, () => null],
  [/^Sapeur/, () => chevrons(1, 0, '', RED_CHEVRON)], [/^Caporal-chef/, () => chevrons(3, 0, '', RED_CHEVRON)], [/^Caporal/, () => chevrons(2, 0, '', RED_CHEVRON)],
  [/^Sergent-chef/, () => patte([SILVER, SILVER])], [/^Sergent/, () => patte([SILVER])], [/^Adjudant-chef/, () => patte(['r', 'r'])], [/^Adjudant/, () => patte(['r'])], [/^Major$/, () => patte(['r', 'r', 'r'])],
  [/^Sous-lieutenant|^Aspirant/, () => offGalons(1)], [/^Lieutenant-colonel/, () => offGalons(5, true)], [/^Lieutenant/, () => offGalons(2)], [/^Capitaine/, () => offGalons(3)], [/^Commandant/, () => offGalons(4)],
  [/^Colonel hors classe/, () => offGalons(5)], [/^Colonel/, () => offGalons(5)],
  [/Contrôleur général d'État|Général de division|Général commandant/i, () => stars(3, SILVER)], [/Contrôleur général|Général de brigade|^Directeur/i, () => stars(2, SILVER)],
];
/**
 *   Spanish   Latin America's and Andorra's bomberos: red chevrons for the cabos and sargentos, silver
 *             bars for the company officers, gold for the commanders, stars for the generals.
 *             Approximation: each country's corps (and Chile's and Peru's volunteer companies) differ.
 */
const ES_FIRE_T = [
  [/aspirante|en prácticas|^Bombero( raso| voluntario)?$|^Seccionario/i, () => null], [/maquinista|conductor/i, () => chevrons(1, 0, '', RED_CHEVRON)],
  [/^Cabo/, () => chevrons(2, 0, '', RED_CHEVRON)], [/^Sargento/, () => chevrons(3, 0, '', RED_CHEVRON)], [/^Suboficial/, () => chevrons(3, 1, '', RED_CHEVRON)],
  [/^Subteniente|^Alférez/, () => offGalons(1)], [/^Teniente Brigadier/, () => galons(1)], [/^Teniente( coronel)?/i, (cc, y, t) => (/coronel/i.test(t) ? galons(3) : offGalons(2))], [/^Capitán/, () => offGalons(3)],
  [/^Mayor|^Brigadier Mayor/, () => galons(2)], [/^Subcomandante/, () => galons(3)], [/^Comandante General|General|^Superintendente/, () => stars(2, GOLD)], [/^Brigadier/, () => galons(2)], [/^(Comandante|Director|Primer Superintendente)/, () => galons(4)],
];
/** Brazil's Corpos de Bombeiros Militares and Portugal's bombeiros by title. */
const PT_FIRE_T = [
  [/estagiário|recruta|^Bombeiro de 3/i, () => null], [/^Bombeiro de 2/, () => chevrons(1, 0, '', RED_CHEVRON)], [/^Bombeiro de 1/, () => chevrons(2, 0, '', RED_CHEVRON)],
  [/^Subchefe/, () => chevrons(3, 0, '', RED_CHEVRON)], [/^Chefe/, () => patte([SILVER])], [/^Oficial bombeiro/, () => offGalons(2)], [/^Adjunto de comando/, () => offGalons(3)],
  [/^Segundo-comandante|^2\.º comandante/, () => offGalons(4)], [/^Comandante nacional|^Presidente/, () => stars(2, SILVER)], [/^Comandante/, () => offGalons(5)],
];
/**
 * Fire services with army or police ranks in the title: Singapore's SCDF, the Arab states' civil
 * defence (Jundi, Arif, Raqib, Mulazim, Naqib, Ra'id, Muqaddam, Aqid, Amid, Liwa), Switzerland's
 * brigades (the army's names), the Feuerschutzpolizei and the GDR's Feuerwehr: the rank in the
 * country's own army or police pattern. [title, rank key].
 */
const MIL_FIRE_T = [
  [/\b(Jundi|Private|Soldat|Feuerwehrmann)\b|^Firefighter \(trainee/i, null],
  [/Lance Corporal|\bArif\b|Gefreiter|^Corporal|\bKorporal|Unterwachtmeister/i, 'cpl'],
  [/Staff Sergeant|Raqib Awwal|Oberwachtmeister|Feldweibel|Hauptwachtmeister|Meister der|Warrant Officer/i, 'ssgt'],
  [/Sergeant|\bRaqib\b|Wachtmeister|^Sergent/i, 'sgt'],
  [/Lieutenant-?Colonel|Lieutenant Colonel|Muqaddam|Oberstleutnant|Locotenent-colonel/i, 'col'],
  [/Mulazim Awwal|Oberleutnant|(First |1st )?Lieutenant\b|Mulazim|Leutnant|Unterleutnant|^Locotenent/i, 'lt'],
  [/Captain|Naqib|Hauptmann|^Căpitan/i, 'capt'],
  [/Major(?! General)|Ra'?id|Major der|^Maior/i, 'major'],
  [/\bAqid\b|\bColonel\b|\bOberst\b/i, '1star'],
  [/Senior Assistant Commissioner|\bAmid\b|Generalmajor|Brigadier|general de brigad/i, '2star'],
  // Singapore's SCDF commissioners; an Arab civil defence's director-general is a major general (liwa).
  [/^Commissioner, SCDF|\bLiwa\b|Major General|^Director-General of the (.*Civil Defen[cs]e|Kuwait Fire Force)/i, '3star'],
];
/** The Soviet pattern's ranks "of the internal service" (Russia's MChS and its neighbours'), by title. */
const RU_FIRE_T = [
  [/General-polkovnik/i, () => board({ zigzag: true, big: 3 })], [/General-leytenant/i, () => board({ zigzag: true, big: 2 })], [/General-mayor/i, () => board({ zigzag: true, big: 1 })],
  [/Ryadovoy|Ryadovyi/i, () => ''], [/Mladshiy serzhant/i, () => board({ cross: 2 })], [/Starshiy serzhant/i, () => board({ wide: true })], [/Starshina/i, () => board({ wideCross: true })], [/Serzhant/i, () => board({ cross: 3 })],
  [/Starshiy praporshchik/i, () => board({ vstars: 3, small: 3 })], [/Praporshchik/i, () => board({ small: 2 })],
  [/Mladshiy leytenant/i, () => board({ gaps: 1, small: 1 })], [/Starshiy leytenant/i, () => board({ gaps: 1, small: 3 })], [/Leytenant/i, () => board({ gaps: 1, small: 2 })], [/Kapitan/i, () => board({ gaps: 1, small: 4 })],
  [/Mayor/i, () => board({ gaps: 2, big: 1 })], [/Podpolkovnik/i, () => board({ gaps: 2, big: 2 })], [/Polkovnik/i, () => board({ gaps: 2, big: 3 })],
];
/** Korea's fire ranks (소방공무원 계급장): silver buds for 소방사 to 소방장, silver flowers for 소방위 to 소방정, gold for 소방준감 up. */
const KR_FIRE_T = [
  [/Sobangchonggam/i, () => flowers(4, false, GOLD)], [/Sobangjeonggam/i, () => flowers(3, false, GOLD)], [/Sobangjunggam/i, () => flowers(1, false, GOLD)], [/Sobanggam/i, () => flowers(2, false, GOLD)],
  [/Sobangjeong/i, () => flowers(4)], [/Sobangryeong/i, () => flowers(3)], [/Sobangkyeong/i, () => flowers(2)], [/Sobangwi/i, () => flowers(1)],
  [/Sobangjang/i, () => flowers(3, true)], [/Sobanggyo/i, () => flowers(2, true)], [/Sobangsa/i, () => flowers(1, true)],
];
const hit = (table, t) => table.find(([re]) => re.test(t));
/** Which pattern a country's fire service wears (the default slide where none is known). */
/** The Arab states, whose civil defence and fire services are headed by a general. */
const ARAB_FIRE = new Set(PACKS.filter((p) => p.country?.languages?.[0] === 'Arabic').map((p) => p.id));
function firePattern(cc) {
  if (BUGLE_FIRE.includes(cc)) return 'bugles';
  if (['GB', 'IE', 'AU', 'NZ'].includes(cc) || (UK_STYLE.includes(cc) && !['IN', 'SG', 'CA', 'HK'].includes(cc))) return 'british';
  if (['DE', 'AT', 'LI'].includes(cc)) return 'german';
  if (['JP', 'IT', 'ES', 'KR', 'BR'].includes(cc)) return cc;
  if (['PT', 'AO', 'MZ', 'GW', 'CV', 'ST'].includes(cc)) return 'portuguese';
  if (GALONS.includes(cc) && cc !== 'CH') return 'galons';
  if (RANKED_FIRE.includes(cc) || SHOULDER.includes(cc)) return 'ranked';
  return 'slide';
}
function fireInsignia(id, country, profession = null, title = '') {
  const y = eraYear() ?? PRESENT;
  const t = String(title ?? '');
  id = FIRE_ALIAS[id] ?? id;
  const pattern = firePattern(country);
  if (pattern === 'JP' && y >= 1962) return JP_FIRE[id]?.() ?? null;
  if (pattern === 'IT' && y >= 1940) return IT_FIRE[id]?.() ?? null;
  if (pattern === 'ES') return ES_FIRE[id]?.() ?? null;
  if (pattern === 'KR' && hit(KR_FIRE_T, t)) return hit(KR_FIRE_T, t)[1]();
  // Brazil's military fire corps wear the army's (and the PM's) pattern: chevrons, then stars.
  if (pattern === 'BR') { const r = brPmRank(/\bBM\b/.test(t) ? t : `${t} BM`); if (r !== undefined) return r; }
  // Brigades were police branches until the National Fire Service (1941): they wore the police's ranks.
  if (['GB', 'IE'].includes(country) && y < 1941) { const pid = { lieutenant: 'sergeant', captain: 'lieutenant', battalion: 'captain' }[id] ?? id; return periodCivilBadge('police', pid, 'GB') ?? GB_POLICE[pid]?.() ?? null; }
  if (pattern === 'bugles') return fireRank(id) ? FIRE_DRAW[fireLadder(profession, id)]() : null;
  // Read off the title: the country's own words first, then any pattern the title names.
  const own = pattern === 'german' ? hit(DE_FIRE_T, t) : pattern === 'galons' ? hit(FR_FIRE_T, t) ?? hit(ES_FIRE_T, t) : pattern === 'portuguese' ? hit(PT_FIRE_T, t) : null;
  if (own) return own[1](country, y, t) || null;
  const ru = (pattern === 'ranked' || pattern === 'slide') && hit(RU_FIRE_T, t);
  if (ru) return ru[1]() || null;
  const de = hit(DE_FIRE_T, t);
  if (de && pattern !== 'british') return de[1](country, y, t) || null;
  const mil = pattern !== 'british' && (hit(MIL_FIRE_T, t) || (ARAB_FIRE.has(country) && /^Director-General/.test(t) && [t, '3star']));
  if (mil && !mil[1]) return null;
  // On galons a colonel wears the colonel's five (the key's general's stars are for the commonwealth crowns' pattern).
  if (mil) { const r = GALONS.includes(country) && /\bcolonel\b/i.test(t) && !/locotenent|lieutenant/i.test(t) ? 'col' : mil[1]; return draw(r, country) || fireSlide(Math.min(8, Math.max(1, POLICE_SEQ.indexOf(r) - 2))); }
  // A British rung below the officers (a Senior Firefighter, a driver) wears none, whatever the title.
  if (pattern === 'british' && ['recruit', 'firefighter', 'engineer'].includes(id) && !/^Leading Fire/i.test(t)) return null;
  const br = pattern === 'british' && hit(BRITISH_FIRE, t);
  if (br) return br[1](country, y, t) || null;
  if (pattern === 'british') return (['GB', 'IE'].includes(country) && y < 2006 ? GB_FIRE_OLD[id] : GB_FIRE[id])?.() ?? null;
  if (pattern === 'german') return DE_FIRE[id]?.() ?? null;
  if (pattern === 'galons' || pattern === 'portuguese') {
    if (id === 'firefighter' || id === 'recruit') return null;
    return (id === 'engineer' ? GALON_FIRE.engineer() : GALON_FIRE[id]?.()) ?? null;
  }
  if (pattern === 'ranked' || pattern === 'JP' || pattern === 'KR') {
    if (id === 'firefighter' || id === 'recruit') return null;
    if (id === 'engineer') return draw('cpl', country) || null;
    return draw(FIRE_AS_RANK[id], country) || null;
  }
  const k = FIRE_RUNGS.indexOf(id);
  return k >= 0 ? fireSlide(Math.min(8, k + 1)) : null;
}

/**
 * Seniority bars beneath a badge: where a service's own pattern has run out of distinct badges (a
 * port captain above a master, a fourth tier of chiefs), each rung above a lower one with the same
 * badge adds a bar, as services do for "senior" grades.
 */
function withBars(badge, n) {
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(badge);
  if (!m) return badge;
  const w = Number(m[1]); const h = Number(m[2]);
  const inner = badge.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  // Seniority bars: a row of short gold braid bars under the badge, wide enough to read as deliberate.
  // Sized to the badge (about three fifths of its width between them), so they still read when it is drawn small.
  const W = w; const gap = Math.max(2, w * 0.06); const total = w * 0.6; const bw = (total - (n - 1) * gap) / n;
  const bars = Array.from({ length: n }, (_, i) => `<rect x="${(W - total) / 2 + i * (bw + gap)}" y="${h + 2}" width="${bw}" height="${Math.max(3.5, h * 0.12)}" rx=".8" fill="${GOLD}" stroke="rgba(0,0,0,.45)" stroke-width=".5"/>`).join('');
  const bh = Math.max(3.5, h * 0.12) + 3;
  return `<svg class="insignia-svg seniority" viewBox="0 0 ${W} ${h + bh}" width="${W}" height="${h + bh}" aria-hidden="true"><svg x="${(W - w) / 2}" y="0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>${bars}</svg>`;
}
/**
 * Dress that is not rank (a priest's collar is a priest's at every grade), and wings or rings that
 * every captain wears alike: a port captain wears a master's four rings, a chief astronaut the same
 * wings as a commander, a cruise line's vice-president the hotel director's rings.
 */
export const SAME_BY_DESIGN = /^(clergy|catholicClergy|anglicanClergy|jesuits|aviation|charterAviation|merchantMarine|maritimeFaculty|cruise|flightAttendant|spaceIndustry|railroad|tsa)$/;
const RAWS = new Map();
/** Insignia for a job, if its people wear rank (null otherwise). */
/**
 * Agencies whose titles don't sit on the generic ladder's ranks (world/CityAgencies.js). New York's
 * Department of Correction has no sergeants or lieutenants: an officer's next rank is Captain (two
 * bars), then the wardens (Assistant Deputy Warden a gold leaf, Deputy Warden a silver leaf, Warden
 * an eagle) and the chiefs' stars; the Commissioner is a civilian appointee. (The chiefs' star counts
 * are our best reading, not certain.) The LAFD has no lieutenants: Captain I and II both wear a
 * captain's bugles.
 */
const AGENCY_RANKS = {
  nycDoc: {
    trainee: null, officer: null, senior: null, classification: null, reentry: null,
    sergeant: () => bars(2, GOLD), lieutenant: () => leaf(GOLD), commander: () => leaf(SILVER),
    administrator_cmd1: () => eagle(), administrator_cmd2: () => stars(2, GOLD), administrator_cmd3: () => stars(4, GOLD), administrator: null,
  },
  lafd: { lieutenant: () => FIRE_DRAW.f2() },
};
export function jobInsignia(job, profession, country = 'US') {
  // The elected Sheriff outranks everyone in the office: five stars (sheriffs choose their own; five is common).
  if (job?.elected && (profession?.template ?? profession?.id) === 'sheriff') return draw('5star', country) || null;
  // The NYPD's inspectors, between captain and the chiefs: a Deputy Inspector's oak leaf, an Inspector's eagle.
  if (country === 'US' && /_insp1$/.test(job?.levelId ?? '')) return draw('major', country) || null;
  if (country === 'US' && /_insp2$/.test(job?.levelId ?? '')) return draw('col', country) || null;
  // Above the Inspector's eagle the chiefs wear stars (the NYPD's pattern): a Deputy Chief one, an
  // Assistant Chief two, the bureau chiefs (the Chief of Patrol among them) three, the Chief of
  // Department four, the head of the force five. Without this the Deputy Chief wore the Inspector's eagle.
  if (country === 'US' && profession?.levels?.some((l) => /_insp2$/.test(l.id))) {
    const star = { deputyChief: '1star', chief_cmd1: '2star', chief_cmd2: '3star', chief_cmd3: '3star', chief_cmd4: '4star', chief: '5star' }[job?.acting?.levelId ?? job?.levelId];
    if (star) return draw(star, country) || null;
  }
  const own = AGENCY_RANKS[job?.employer?.agencyId];
  if (own && job?.levelId in own) return own[job.levelId]?.() ?? null;
  const raw = rawJobInsignia(job, profession, country) ?? servedRank(job, profession, country) ?? sergeantStripes(job, profession, country);
  const levels = profession?.levels;
  const key = profession?.template ?? profession?.id;
  if (!raw || !levels || SAME_BY_DESIGN.test(key ?? '') || job?.acting) return raw;
  const me = levels.find((l) => l.id === job.levelId);
  if (!me) return raw;
  const ck = `${profession.id}|${country}|${eraYear()}|${job?.employer?.agencyId ?? ''}|${Object.values(job?.titleMap ?? job?.employer?.titleMap ?? {}).join(',').length}`;
  let all = RAWS.get(ck);
  if (!all) { all = {}; for (const l of levels) all[l.id] = rawJobInsignia({ ...job, levelId: l.id, acting: null }, profession, country) ?? ''; RAWS.set(ck, all); if (RAWS.size > 400) RAWS.clear(); }
  const base = (x) => x.replace(/^det([A-Z])/, (q, c) => c.toLowerCase());
  const at = levels.indexOf(me);
  // A rung needs its own badge only over one it outranks: earlier on the ladder and of a lower grade (side-by-side specialisms share).
  const below = levels.filter((l, i) => i < at && (l.grade ?? 0) < (me.grade ?? 0) && base(l.id) !== base(me.id) && all[l.id] === raw);
  // Two rungs that are the same rank by name (detectives) or by grade share a badge, as they should.
  const distinctBelow = new Set(below.map((l) => base(l.id))).size;
  return distinctBelow ? withBars(raw, Math.min(5, distinctBelow)) : raw;
}
/**
 * Uniformed services with no rank system of their own in the game (rangers, foresters, postmen,
 * transit crews, ships' hotel staff, canal pilots, porters, wardens): a badge for every grade above
 * the working rank, so the senior grades show. Silver bars on a slide for the senior grades, gold for
 * the management; cuff rings where the service wears them. Recruits, the working rank itself and
 * plain-clothes investigators stay bare. A game convention, not any one service's regulations.
 */
export const SERVED_RANKS = new Set(['parkService', 'forester', 'postal', 'transit', 'cruise', 'canalZone', 'pullmanPorter', 'midwifery', 'railroad', 'animalControl', 'gameWarden', 'tsa', 'privateSecurity', 'customs', 'maritimeFaculty', 'flightAttendant', 'charterAviation', 'spaceIndustry', 'swissGuard']);
const SERVED_ENTRY = /^(recruit|trainee|cadet|seasonal|cca|kennel|candidate|messenger|pupil|extra|halberdier|tech|pilotTrainee|steward|waiter|bartender|host|reserve|line|agPilot|launchTech|fireWatch|constable|gendarme|private)$/;
const PLAIN_CLOTHES = /detective|investigator|majorCrimes|^pilot$|^isb$|^sis$|caseManager|classification|reentry|contracts|lossPrevention|airMarshal|executive|^vpOps$|^gang$|^civil$|^agent$|^inspector$/;
const CUFF_SERVICES = new Set(['maritimeFaculty', 'flightAttendant', 'charterAviation', 'cruise']);
/** A police sergeant by title whom no pattern above badges (South Africa's, a force's own ladder): three chevrons. */
function sergeantStripes(job, profession, country) {
  const key = profession?.template ?? profession?.id;
  if (!POLICE_LIKE.includes(key)) return null;
  const t = String((job?.titleMap ?? job?.employer?.titleMap)?.[job?.levelId] ?? localAgency(country, key)?.titles?.[job?.levelId] ?? profession?.levels?.find((l) => l.id === job?.levelId)?.title ?? '');
  return /^(?:(?:police|prison|corrections|shift|warden|patrol) )?sergeant$/i.test(t.trim()) ? chevrons(3, 0, '', SILVER) : null;
}
function servedRank(job, profession, country) {
  const key = profession?.template ?? profession?.id;
  // American police and fire senior grades too; their badges abroad are each country's own (some, deliberately, none).
  if (!(SERVED_RANKS.has(key) || (country === 'US' && (POLICE_LIKE.includes(key) || FIRE_LIKE.includes(key)))) || !profession?.levels) return null;
  const ladder = profession.levels.filter((l) => !l.founder && (!l.onlyIn || l.onlyIn.includes(country)) && !l.notIn?.includes(country));
  const working = ladder.find((l) => !SERVED_ENTRY.test(l.id) && !PLAIN_CLOTHES.test(l.id));
  const eligible = ladder.filter((l) => l !== working && !SERVED_ENTRY.test(l.id) && !PLAIN_CLOTHES.test(l.id));
  const me = eligible.find((l) => l.id === job?.levelId);
  const gradeOf = (l) => l.grade ?? 0;
  // A specialism at the working grade (a court deputy, a flight medic) wears the working rank: nothing.
  if (!me || (working && gradeOf(me) <= gradeOf(working))) return null;
  const mgmt = (l) => l.track === 'mgmt' || gradeOf(l) >= 9 || /_cmd\d$/.test(l.id);
  // One step for each grade on the ladder; rungs at one grade share a badge.
  const grades = [...new Set(eligible.map(gradeOf))].sort((a, b) => a - b);
  const k = grades.indexOf(gradeOf(me)) + 1;
  if (CUFF_SERVICES.has(key)) return k <= 4 ? sleeve(k, GOLD) : gradeSlide(k, GOLD);
  return gradeSlide(k, mgmt(me) ? GOLD : SILVER);
}
/** A grade slide: a dark slide with a star at the head, bars for the first five grades, then stars. */
const gradeSlide = (k, color) => svg(26, `<rect x="5" y="2" width="16" height="32" rx="3" fill="#2a2f3a" stroke="#888"/><text x="13" y="10" font-size="7" text-anchor="middle" fill="${color}">★</text>${k <= 5 ? Array.from({ length: k }, (_, i) => `<rect x="7" y="${28 - i * 4}" width="12" height="2.4" fill="${color}"/>`).join('') : Array.from({ length: Math.min(4, k - 5) }, (_, i) => `<text x="13" y="${30 - i * 6}" font-size="7" text-anchor="middle" fill="${color}">★</text>`).join('')}`, 36);
function rawJobInsignia(job, profession, country = 'US') {
  syncCrown(country);
  country = insigniaNation(country, { police: true }) ?? 'US';
  const key = profession?.template ?? profession?.id ?? job?.professionId;
  const id = job?.levelId;
  if (!key || !id) return null;
  if (COLONIAL_RANKS[key]) return colonialInsignia(key, id, country);
  if (RAILWAY[key]) return RAILWAY[key][id]?.() ?? null;
  if (key === 'forester') return ['DE', 'AT', 'CH', 'LI'].includes(country) ? FORESTER[id]?.() ?? null : ['IN', 'RU'].includes(country) || SHOULDER.includes(country) ? draw(FOREST_RANK[id], country) || null : null;
  // American state game wardens: a state police's colonel-topped ranks (sergeant to colonel; the chief a colonel's
  // eagle in most states, a star in a few), so the major, lieutenant colonel and colonel above the captain.
  if (key === 'gameWarden' && country === 'US') return { sergeant: () => chevrons(3, 0, '', SILVER), lieutenant: () => bars(1, GOLD), captain: () => bars(2, GOLD), chief_cmd1: () => leaf(GOLD), chief_cmd2: () => leaf(SILVER), chief_cmd3: () => eagle(), chief: () => stars(1, GOLD) }[id]?.() ?? null;
  if (key === 'transit') return transitCap(id);
  if (EMS_LIKE.includes(key) && SLIDE_EMS.includes(country) && eraYear() >= 1970) return EMS_SLIDES[id]?.() ?? null;
  // Canada's paramedic services: navy slides, gold bars for the superintendents and chiefs.
  if (EMS_LIKE.includes(key) && country === 'CA' && eraYear() >= 1975) return CA_EMS[id]?.() ?? null;
  // Japan's ambulance crews are firefighters: they wear the fire service's ranks.
  if (EMS_LIKE.includes(key) && country === 'JP' && eraYear() >= 1962) return JP_FIRE[EMS_AS_FIRE[id]]?.() ?? null;
  // Germany's Rettungsdienst and France's SAMU are civilian (hospital and aid-society) staff: no rank insignia.
  if (EMS_LIKE.includes(key) && ['DE', 'AT', 'CH', 'FR'].includes(country)) return null;
  if (EMS_LIKE.includes(key) && SLIDE_EMS.includes(country)) return null;
  if (key === 'federalPrisons' && BRITISH_POLICE.includes(country) && GB_PRISON_HMPS[id]) return GB_PRISON_HMPS[id]();
  if (PRISON_LIKE.includes(key) && BRITISH_POLICE.includes(country) && GB_PRISON[id]) return GB_PRISON[id]();
  if (key === 'nursing' && NURSE_EPAULETTES.includes(country) && eraYear() < 1990) return NURSE_BELT[id]?.() ?? null;
  if (key === 'nursing') return NURSE_EPAULETTES.includes(country) ? NURSING[id]?.() ?? null : null;
  const own = OWN[key]?.[id];
  if (own) return (typeof own === 'function' ? own(country) : draw(own, key === 'vaticanGendarmerie' ? 'VA' : country)) || null;
  if (OWN[key]) return null;
  if (STRIPES[key]) return STRIPES[key][id] ? sleeve(STRIPES[key][id], SILVER_STRIPES.includes(key) ? SILVER : GOLD, ENGINEERS.test(id) ? '#7b4fa0' : null) : null;
  // British police: pips and crowns, then a chief officer's crossed tipstaves.
  // UK Border Force: bars on slides, gold from the deputy directors up (approximate: the real slides differ in detail).
  if (key === 'borderPatrol' && country === 'GB' && (eraYear() ?? PRESENT) >= 2012) return GB_BORDER[id]?.() ?? null;
  // Australian and New Zealand police: chevrons for the senior constables and sergeants, the British pips and
  // crowns above (approximate: each state's force differs in detail).
  if (POLICE_LIKE.includes(key) && ['AU', 'NZ'].includes(country)) {
    const t = String((job?.titleMap ?? job?.employer?.titleMap)?.[id] ?? localAgency(country, key)?.titles?.[id] ?? profession?.levels?.find((l) => l.id === id)?.title ?? '');
    const anz = ANZ_POLICE.find(([re]) => re.test(t));
    if (anz) return anz[1]();
  }
  if (UNIFORMED_NATIONAL.has(profession?.id)) {
    const rank = titleRank(profession.levels.find((l) => l.id === id)?.title);
    // A police corporal wears two chevrons even where the army's corporal pattern draws none.
    return draw(rank, profession.country ?? country) || (rank === 'cpl' ? chevrons(2, 0, '', SILVER) : null);
  }
  // Badges of their day (civilian services changed theirs too).
  const old = periodCivilBadge(key, id, country);
  if (old !== undefined) return old;
  // British and Irish police: the rank the title says (BTP's Chief Inspector on a command rung, the Garda's Superintendent).
  if (POLICE_LIKE.includes(key) && ['GB', 'IE'].includes(country)) {
    const t = String((job?.titleMap ?? job?.employer?.titleMap)?.[id] ?? localAgency(country, key)?.titles?.[id] ?? profession?.levels?.find((l) => l.id === id)?.title ?? '');
    const r = (country === 'IE' ? IE_TOP.find(([re]) => re.test(t))?.[1] : null) ?? GB_POLICE_TITLE.find(([re]) => re.test(t))?.[1];
    if (r) return draw(r, country) || null;
    // Chief officers wear crossed tipstaves in a wreath, read off the title (the Met's names differ from the counties').
    const chiefOfficer = GB_CHIEF_OFFICERS.find(([re]) => re.test(t));
    if (chiefOfficer) return tipstaves(chiefOfficer[1]);
  }
  if (POLICE_LIKE.includes(key) && country === 'GB') return GB_POLICE[id]?.() ?? (draw(policeLadder(profession, id, key), country) || null);
  if (POLICE_LIKE.includes(key) && ['DE', 'AT'].includes(country)) return DE_POLICE[id]?.() ?? (draw(policeLadder(profession, id, key), country) || null);
  // Brazil's Civil Police (the detective rungs) wear no military rank; India's inspectors wear stars.
  if (POLICE_LIKE.includes(key) && country === 'BR' && profession?.levels?.find((l) => l.id === id)?.track === 'ic') return null;
  if (POLICE_LIKE.includes(key) && country === 'IN' && IN_POLICE[id]) return IN_POLICE[id]();
  // Italy's police (the Polizia di Stato's pattern of 1981, which the Polizia Locale follows closely): silver
  // chevrons for the agenti and assistenti, bars for the sovrintendenti, stars for the ispettori, gold towers
  // for the commissari, and a laurel for the dirigenti.
  if (POLICE_LIKE.includes(key) && country === 'IT' && (eraYear() ?? PRESENT) >= 1981) {
    const t = String(localAgency(country, key)?.titles?.[id] ?? profession?.levels?.find((l) => l.id === id)?.title ?? '').replace(/\s*\(.*\)$/, '');
    const r = itPoliceRank(t);
    if (r !== undefined) return r;
  }
  // Brazil's state military police wear the army's pattern: chevrons, then stars (with a bar for field officers).
  if (POLICE_LIKE.includes(key) && country === 'BR') {
    const t = String(localAgency(country, key)?.titles?.[id] ?? profession?.levels?.find((l) => l.id === id)?.title ?? '');
    const r = brPmRank(t);
    if (r !== undefined) return r;
  }
  // Titles that name their rank (Poland's police and fire service; the Soviet-pattern shoulder boards of
  // Ukraine and Vietnam): the rank the title names, whatever rung of the ladder carries it.
  if ((POLICE_LIKE.includes(key) || FIRE_LIKE.includes(key)) && TITLED_RANKS[country]) {
    const t = String((job?.titleMap ?? job?.employer?.titleMap)?.[id] ?? localAgency(country, key)?.titles?.[id] ?? profession?.levels?.find((l) => l.id === id)?.title ?? '');
    const r = TITLED_RANKS[country](t, key);
    if (r !== undefined) return r;
  }
  // A detective rung with a uniformed rank's title (France's Capitaine, Italy's Commissario) wears that rank.
  if (POLICE_LIKE.includes(key)) {
    const titles = localAgency(country, key)?.titles;
    const base = (t) => String(t ?? '').replace(/\s*\(.*\)$/, '');
    const twin = titles && profession?.levels?.find((l) => l.track === 'mgmt' && l.id !== id && base(titles[l.id]) && base(titles[l.id]) === base(titles[id]));
    if (twin) return draw(policeLadder(profession, twin.id, key), country) || null;
  }
  // Police with army ranks in their titles ("Police Captain", "Police Major"): the rank the title names.
  if (POLICE_LIKE.includes(key) && !['US', 'GB', 'IE', 'AU', 'NZ', 'CA'].includes(country)) {
    const t = String((job?.titleMap ?? job?.employer?.titleMap)?.[id] ?? localAgency(country, key)?.titles?.[id] ?? profession?.levels?.find((l) => l.id === id)?.title ?? '');
    const r = /^Police /.test(t) ? POLICE_MIL.find(([re]) => re.test(t))?.[1] : null;
    if (r) return draw(r, country) || null;
  }
  if (POLICE_LIKE.includes(key)) return draw(policeLadder(profession, id, key), country) || null;
  if (FIRE_LIKE.includes(key)) return fireInsignia(id, country, profession, periodText(periodTitle(String((job?.titleMap ?? job?.employer?.titleMap)?.[id] ?? localAgency(country, key)?.titles?.[id] ?? profession?.levels?.find((l) => l.id === id)?.title ?? ''), undefined, key)));
  // Ranks along the service's own ladder, so a deputy chief never wears less than the rung below.
  if (EMS_LIKE.includes(key)) return draw(ladderRank(profession, id, 'ems', (x) => emsRank(x), POLICE_SEQ, 'major'), country) || null;
  return null;
}

/**
 * Ranks read off the title, for services whose titles name the rank (undefined: no rank in the title,
 * the ladder's pattern applies).
 *   Poland    the Policja and the PSP (silver): belki (bars) for the posterunkowi and strażacy, a galon
 *             above them for the senior NCOs, stars edged in braid for the aspiranci, one to three stars
 *             for the junior officers (podkomisarz/młodszy kapitan to nadkomisarz/starszy kapitan), stars
 *             on two bars for the senior officers, a zigzag (wężyk) for the generals. The militia's
 *             army ranks (1945–90) wore the same stars by rung (podporucznik MO one, porucznik two…).
 *             Approximation: the NCO bars and the aspirants' edging are simplified; the State Police
 *             of 1919–39 is drawn on the same pattern.
 *   Ukraine   the Soviet boards of the militsiya and National Police (and the DSNS fire service):
 *   Vietnam   stripes for sergeants, one lengthwise stripe and small stars for company officers, two
 *             stripes and big stars for field officers, a zigzag for generals (Vietnam's four-star grades).
 */
const plBelki = (n, galon = 0) => svg(30, `${Array.from({ length: galon }, (_, i) => `<rect x="5" y="${6 + i * 7}" width="20" height="4.5" rx="1" fill="${SILVER}"/>`).join('')}${Array.from({ length: n }, (_, i) => `<rect x="5" y="${6 + galon * 7 + i * 5}" width="20" height="2.6" rx="1" fill="${SILVER}"/>`).join('')}`, 36);
const PL_TITLED = [
  // The militia's and the ZSP's army ranks (1945–91), and the State Police's przodownicy (1919–44), as the day words them.
  [/^Szeregowy/, () => ''], [/^Kapral/, () => plBelki(2)], [/^Starszy przodownik/, () => plBelki(1, 1)], [/^Przodownik/, () => plBelki(3)], [/^Chorąży/, () => starsWith(1, '★', SILVER, 'frame')],
  [/^Podporucznik/, () => starsWith(1, '★', SILVER)], [/^Porucznik/, () => starsWith(2, '★', SILVER)], [/^Kapitan (MO|pożarnictwa)/, () => starsWith(3, '★', SILVER)],
  [/^Major/, () => starsWith(1, '★', SILVER, 'bars2')], [/^Podpułkownik/, () => starsWith(2, '★', SILVER, 'bars2')], [/^Pułkownik|\(pułkownik pożarnictwa\)/, () => starsWith(3, '★', SILVER, 'bars2')],
  [/^Generał brygady/, () => starsWith(1, '★', SILVER, 'zigzag')], [/^Generał dywizji/, () => starsWith(2, '★', SILVER, 'zigzag')],
  [/^Starszy posterunkowy/, () => plBelki(2)], [/^Posterunkowy/, () => plBelki(1)],
  [/^Sierżant sztabowy/, () => plBelki(2, 1)], [/^Starszy sierżant/, () => plBelki(1, 1)], [/^Sierżant/, () => plBelki(3)],
  [/^Strażak/, () => ''], [/^Starszy strażak/, () => plBelki(1)], [/^Starszy sekcyjny/, () => plBelki(3)], [/^Sekcyjny/, () => plBelki(2)],
  [/^Starszy ogniomistrz/, () => plBelki(1, 2)], [/^Ogniomistrz/, () => plBelki(1, 1)],
  [/^Aspirant sztabowy/, () => starsWith(4, '★', SILVER, 'frame')], [/^Starszy aspirant/, () => starsWith(3, '★', SILVER, 'frame')],
  [/^Młodszy aspirant/, () => starsWith(1, '★', SILVER, 'frame')], [/^Aspirant/, () => starsWith(2, '★', SILVER, 'frame')],
  [/^(Podkomisarz|Młodszy kapitan)/, () => starsWith(1, '★', SILVER)], [/^(Nadkomisarz|Starszy kapitan)/, () => starsWith(3, '★', SILVER)], [/^(Komisarz|Kapitan)/, () => starsWith(2, '★', SILVER)],
  [/^(Podinspektor|Młodszy brygadier)/, () => starsWith(1, '★', SILVER, 'bars2')], [/^(Młodszy inspektor|Brygadier)/, () => starsWith(2, '★', SILVER, 'bars2')],
  [/^(Inspektor|Starszy brygadier)/, () => starsWith(3, '★', SILVER, 'bars2')],
  [/^(Nadinspektor|Nadbrygadier)/, () => starsWith(1, '★', SILVER, 'zigzag')], [/^(Generalny inspektor|Generał brygadier)/, () => starsWith(2, '★', SILVER, 'zigzag')],
];
const UA_TITLED = [
  [/\bRyadovyi\b/i, () => ''], [/\bMolodshyi serzhant\b/i, () => board({ cross: 2 })], [/\bStarshyi serzhant\b/i, () => board({ wide: true })], [/\bSerzhant\b/i, () => board({ cross: 3 })],
  [/\bMolodshyi leitenant\b/i, () => board({ gaps: 1, small: 1 })], [/\bStarshyi leitenant\b/i, () => board({ gaps: 1, small: 3 })], [/\bleitenant\b/i, () => board({ gaps: 1, small: 2 })],
  [/\bkapitan\b/i, () => board({ gaps: 1, small: 4 })], [/\bmaior\b/i, () => board({ gaps: 2, big: 1 })], [/\bpidpolkovnyk\b/i, () => board({ gaps: 2, big: 2 })], [/\bpolkovnyk\b/i, () => board({ gaps: 2, big: 3 })],
  [/3rd rank/i, () => board({ zigzag: true, big: 1 })], [/2nd rank/i, () => board({ zigzag: true, big: 2 })], [/1st rank/i, () => board({ zigzag: true, big: 3 })],
];
const VN_TITLED = [
  [/Hạ sĩ/, () => board({ cross: 1 })], [/Trung sĩ/, () => board({ cross: 2 })], [/Thượng sĩ/, () => board({ cross: 3 })],
  [/Thiếu úy/, () => board({ gaps: 1, small: 1 })], [/Trung úy/, () => board({ gaps: 1, small: 2 })], [/Thượng úy/, () => board({ gaps: 1, small: 3 })], [/Đại úy/, () => board({ gaps: 1, small: 4 })],
  [/Thiếu tá/, () => board({ gaps: 2, big: 1 })], [/Trung tá/, () => board({ gaps: 2, big: 2 })], [/Thượng tá/, () => board({ gaps: 2, big: 3 })], [/Đại tá/, () => board({ gaps: 2, big: 4 })],
  [/Thiếu tướng/, () => board({ zigzag: true, big: 1 })], [/Trung tướng/, () => board({ zigzag: true, big: 2 })], [/Thượng tướng/, () => board({ zigzag: true, big: 3 })], [/Đại tướng/, () => board({ zigzag: true, big: 4 })],
];
const PL_LSRG = [[/^Dowódca zmiany/, () => gradeSlide(1, SILVER)], [/^Kierownik zmiany/, () => gradeSlide(2, SILVER)], [/^Zastępca kierownika/, () => gradeSlide(3, GOLD)], [/^Kierownik Lotniskowej/, () => gradeSlide(4, GOLD)]];
const byTable = (table) => (t) => { const hit = table.find(([re]) => re.test(t)); return hit ? hit[1]() : undefined; };
const TITLED_RANKS = {
  // An airport's own fire service (Lotniskowa Służba Ratowniczo-Gaśnicza) is the airport's staff, not the PSP: the
  // game's grade slides for its supervisors (a game convention, as for the services with no ranks of their own).
  // Read as the day words it (the militia's Sierżant MO for today's Aspirant); a fire post with no rank in its
  // title (the municipal brigades before 1950) wears none rather than an American bugle.
  PL: (t, key) => (key === 'airportFire' ? PL_LSRG.find(([re]) => re.test(t))?.[1]() ?? null : byTable(PL_TITLED)(periodText(t)) ?? (FIRE_LIKE.includes(key) ? null : undefined)),
  UA: (t) => byTable(UA_TITLED)(t),
  VN: (t) => byTable(VN_TITLED)(t),
};

/** Italian police rank by title (undefined: not an Italian police title). */
const itTowers = (n, bar = false) => svg(Math.max(16, n * 12 + 4), `${Array.from({ length: n }, (_, i) => `<path d="M${4 + i * 12} 24 V12 H${6 + i * 12} V9 H${8 + i * 12} V12 H${10 + i * 12} V9 H${12 + i * 12} V12 H${14 + i * 12} V24 Z" fill="${GOLD}"/>`).join('')}${bar ? `<rect x="3" y="27" width="${n * 12}" height="2.4" fill="${GOLD}"/>` : ''}`);
const itLaurel = (n) => svg(Math.max(24, n * 12 + 8), `<path d="M4 28 Q${n * 6 + 4} 36 ${n * 12 + 4} 28" fill="none" stroke="${GOLD}" stroke-width="2"/>${Array.from({ length: n }, (_, i) => `<text x="${10 + i * 12}" y="22" font-size="13" text-anchor="middle" fill="${GOLD}">★</text>`).join('')}`);
function itPoliceRank(t) {
  const R = [
    [/^(Allievo agente|Agente in prova|Agente)$/, () => null],
    [/^Agente scelto$/, () => chevrons(1, 0, '', SILVER)],
    [/^Assistente capo$/, () => chevrons(3, 0, '', SILVER)],
    [/^Assistente$/, () => chevrons(2, 0, '', SILVER)],
    [/^Vice sovrintendente$/, () => bars(1, SILVER)],
    [/^Sovrintendente capo$/, () => bars(3, SILVER)],
    [/^Sovrintendente$/, () => bars(2, SILVER, { joined: false })],
    [/^Vice ispettore$/, () => stars(1)],
    [/^Ispettore superiore$/, () => stars(3)],
    [/^Ispettore capo$/, () => stars(2)],
    [/^Ispettore$/, () => stars(1)],
    [/^Vice commissario$/, () => itTowers(1)],
    [/^Commissario capo$/, () => itTowers(3)],
    [/^Commissario$/, () => itTowers(2)],
    [/^Vice questore aggiunto$/, () => itTowers(2, true)],
    [/^Vice questore$/, () => itTowers(3, true)],
    [/^(Primo dirigente|Dirigente di settore|Vice comandante)$/, () => itLaurel(1)],
    [/^(Dirigente superiore|Vice comandante generale|Comandante vicario)$/, () => itLaurel(2)],
    [/^(Questore|Comandante della Polizia Locale|Dirigente generale)/, () => itLaurel(3)],
  ];
  const hit = R.find(([re]) => re.test(t));
  return hit ? hit[1]() : undefined;
}

/** Brazilian military police (PM) and military fire corps (BM) by title; undefined for the Polícia Civil's plain-clothes rungs. */
const brStars = (n, bar = false) => svg(Math.max(18, n * 12 + 6), `${Array.from({ length: n }, (_, i) => `<text x="${9 + i * 12}" y="20" font-size="13" text-anchor="middle" fill="${GOLD}">★</text>`).join('')}${bar ? `<rect x="3" y="25" width="${n * 12 + 2}" height="3" fill="${GOLD}"/>` : ''}`);
function brPmRank(t) {
  if (!/\b(PM|BM)\b|da PM$|Corpo de Bombeiros/.test(t)) return undefined;
  const R = [
    [/^Soldado/, () => null], [/^Cabo/, () => chevrons(2, 0, '', GOLD)], [/^(3º )?Sargento/, () => chevrons(3, 0, '', GOLD)], [/^Subtenente/, () => svg(18, `<text x="9" y="20" font-size="13" text-anchor="middle" fill="${GOLD}">◆</text>`)],
    [/^(2º |Segundo-)?[Tt]enente(?!-)/, () => brStars(1)], [/^(1º |Primeiro-)[Tt]enente/, () => brStars(2)], [/^Capitão/, () => brStars(3)],
    [/^Major/, () => brStars(1, true)], [/^Tenente-coronel/, () => brStars(2, true)], [/^Coronel|^Comandante-geral|^Subcomandante-geral/, () => brStars(3, true)],
  ];
  const hit = R.find(([re]) => re.test(t));
  return hit ? hit[1]() : undefined;
}

/* --- civilian ranks of their day ----------------------------------- */
/** An American officer's breast shield before collar insignia (to about 1900): gold, with his rank's bars on it. */
const officerShield = (n = 1, color = GOLD) => svg(30, `<path d="M15 3 L26 7 V17 Q26 27 15 32 Q4 27 4 17 V7 Z" fill="${color}" stroke="#7a5a10" stroke-width=".8"/>${Array.from({ length: n }, (_, i) => `<rect x="${15 - (n * 4 - 1.5) + i * 8}" y="12" width="5" height="12" rx="1" fill="#fff8e0"/>`).join('')}`, 36);
/** A Prussian NCO's collar lace (Tresse), with the senior grade's button. */
const collarLaceDrawn = (n, button = false) => svg(36, `<rect x="3" y="10" width="30" height="16" rx="3" fill="#1d2b4f"/>${Array.from({ length: n }, (_, i) => `<rect x="3" y="${12 + i * 5}" width="30" height="2.6" fill="${GOLD}"/>`).join('')}${button ? `<circle cx="26" cy="20" r="2.6" fill="${GOLD}"/>` : ''}`);
/** Imperial Japanese police: gold lines on the cuff, a star above for the inspectors (keibu) and up. */
const jpSleeveDrawn = (n, stars) => svg(34, `${Array.from({ length: stars }, (_, i) => `<text x="${17 - (stars - 1) * 4 + i * 8}" y="10" font-size="8" text-anchor="middle" fill="${GOLD}">★</text>`).join('')}${Array.from({ length: n }, (_, i) => `<rect x="3" y="${14 + i * 4.5}" width="28" height="2.2" fill="${GOLD}"/>`).join('')}`);
/** British police officers' cuff braid before shoulder pips (to about 1930): silver rings. */
const cuffBraidDrawn = (n, mark = '') => svg(36, `${mark ? `<text x="18" y="9" font-size="8" text-anchor="middle" fill="${SILVER}">${mark}</text>` : ''}${Array.from({ length: n }, (_, i) => `<rect x="3" y="${(mark ? 12 : 10) + i * (n > 4 ? 4.6 : 6)}" width="30" height="${n > 4 ? 2.4 : 3}" rx="1" fill="${SILVER}"/>`).join('')}`, mark ? 38 : 36);
/** A fireman's rank before bugles (to about 1870, the volunteer companies): a foreman's speaking-trumpet badge. */
const BRITISH_POLICE = ['GB', 'IE', 'AU', 'NZ'];
/** A British constable's collar number (worn on the high collar until shoulder numbers replaced it). */
const collarNumber = (n = 101) => svg(34, `<rect x="3" y="10" width="28" height="14" rx="2" fill="#1d2540"/><text x="17" y="21" font-size="9" text-anchor="middle" fill="${SILVER}" font-family="serif">${n}</text>`);
/** An American patrolman's six-pointed breast star (before the shield badge). */
const patrolStar = () => svg(32, `<path d="M16 2 L20 10 L29 10 L23 16 L29 24 L20 23 L16 31 L12 23 L3 24 L9 16 L3 10 L12 10 Z" fill="${SILVER}" stroke="#666" stroke-width=".8"/><circle cx="16" cy="16" r="3" fill="#ddd"/>`, 34);
/** A volunteer fire company's leather helmet front. */
const helmetFront = (n = 1) => svg(32, `<path d="M4 6 H28 L26 28 Q16 33 6 28 Z" fill="#1d1d1d" stroke="${GOLD}" stroke-width="1"/><text x="16" y="21" font-size="10" text-anchor="middle" fill="${GOLD}" font-family="serif">${n}</text>`, 34);
function periodCivilBadge(key, id, country) {
  const y = eraYear();
  if (y >= PRESENT) return undefined;
  const us = !['GB', 'IE', 'AU', 'NZ', 'DE', 'AT', 'FR', 'IT', 'ES', 'IN', 'BR', 'JP', 'CN', 'KR', 'RU'].includes(country);
  if (POLICE_LIKE.includes(key)) {
    // The Kaiser's Schutzmannschaft (to 1919): a Wachtmeister's collar lace; officers the army's shoulder cords and stars.
    if (['DE', 'AT'].includes(country) && y < 1919) {
      const r = policeRank(id, key);
      if (!r) return undefined;
      return { cpl: () => collarLace(1), sgt: () => collarLace(2), ssgt: () => collarLace(2, true), lt: () => germanStrap('flat', 0), capt: () => germanStrap('flat', 2), major: () => germanStrap('twist', 0), col: () => germanStrap('twist', 2) }[r]?.() ?? germanStrap('general', 0);
    }
    // Imperial Japan's police (to 1946): gold sleeve lines by grade, a star for the inspectors' grades.
    if (country === 'JP' && y < 1946) {
      const r = policeRank(id, key);
      if (!r) return undefined;
      const [n, stars] = { cpl: [1, 0], sgt: [2, 0], ssgt: [3, 0], lt: [1, 1], capt: [2, 1], major: [3, 1], col: [3, 2], '1star': [3, 3], '2star': [4, 3], '3star': [4, 3], '4star': [4, 4] }[r] ?? [4, 4];
      return jpSleeve(n, stars);
    }
    // America before about 1900: sergeants wore chevrons; officers a gold shield on the breast.
    if (us && y < 1900) {
      const r = policeRank(id, key);
      if (!r || ['cpl', 'sgt', 'ssgt'].includes(r)) return undefined;
      return officerShield({ lt: 1, capt: 2, major: 3 }[r] ?? 3);
    }
    // British police before about 1930: inspectors and above wore braid on the cuff, not pips.
    if (BRITISH_POLICE.includes(country) && y < 1930) {
      // Superintendents up: more braid, then the chief officers' star and crown above it.
      const n = { lieutenant: 1, detLieutenant: 1, captain: 2, detCaptain: 2, deputyChief: 3, major: 3, chief_cmd1: 3, superintendent_cmd1: 3 }[id] ?? (/^(chief|superintendent)/.test(id) ? 4 : 0);
      const mark = { chief_cmd1: '✦', superintendent_cmd1: '✦', chief_cmd3: '✦', superintendent_cmd3: '✦', chief_cmd4: '♛', superintendent_cmd4: '♛', chief: '♛', superintendent: '♛' }[id] ?? '';
      const more = { chief_cmd4: 4, superintendent_cmd4: 4, chief: 5, superintendent: 5 }[id];
      return n ? cuffBraid(more ?? n, mark) : undefined;
    }
  }
  if (FIRE_LIKE.includes(key) && us && y < 1870) {
    // The volunteer companies: the foreman carried a speaking trumpet; the chief engineer a gilt one.
    const r = FIRE_AS_RANK[id];
    if (!r) return undefined;
    return ['sgt', 'lt', 'capt'].includes(r) ? FIRE_DRAW.f1() : FIRE_DRAW.f2();
  }
  return undefined;
}

/**
 * Volunteer services' insignia, by rank index (the ladders in emergency/*.js, with local titles from
 * world/CountryLaw.js), on the pattern of the country and the service:
 *   fire        the country's own fire service pattern (bugles, a Crew Manager's bars, German red
 *               stars, French galons, Japanese plates…); Australia's Rural Fire Service bars
 *   police      reserves on the police pattern; Britain's Special Constabulary bars on an "SC"
 *               epaulette; France's reservists in gendarmerie galons
 *   sar         Germany's THW blue epaulettes; Australia's SES orange bars; elsewhere role tabs
 *   ambulance   St John Ambulance's black slides with the white cross (Britain and the Commonwealth)
 *   wildland    helmet colours (yellow crews, white bosses); Australia's RFS bars
 *   auxiliary   the Coast Guard Auxiliary's silver lace; Britain's RNLI wears none
 *   cap         Civil Air Patrol cadet stripes and senior members' Air Force-style grades
 *   cert, redcross, mrc, skiPatrol   role tabs and patches, not rank: what they wear on the vest
 * Entry ranks wear nothing.
 */
// A driver isn't a rank in most services (no badge of its own); Germany's and Japan's volunteer ladders step through more grades.
const FIRE_IDS = ['recruit', 'firefighter', 'engineer', null, 'lieutenant', 'captain', 'chief'];
const FIRE_IDS_LONG = ['recruit', 'firefighter', 'engineer', 'lieutenant', 'captain', 'battalion', 'deputyChief'];
/** A vest or helmet role tab (no rank: what the team leader wears so others can find them). */
const roleTab = (word, color, text = '#111') => svg(46, `<rect x="2" y="10" width="42" height="14" rx="2" fill="${color}"/><text x="23" y="19.6" font-size="${word.length > 8 ? 5 : 6}" font-weight="700" text-anchor="middle" fill="${text}" font-family="sans-serif">${word}</text>`);
const csoEp = (n) => (['GB', 'IE'].includes(getEraState()?.character?.countryId) ? bandEp(n, '#1d2540', '#8fc0ee', 'PCSO') : epaulette(n));
const bandEp = (n, base, bar = SILVER, mark = '') => svg(26, `<rect x="5" y="2" width="16" height="32" rx="3" fill="${base}" stroke="#666"/>${mark ? `<text x="13" y="11" font-size="5.5" font-weight="700" text-anchor="middle" fill="${bar}" font-family="sans-serif">${mark}</text>` : ''}${Array.from({ length: n }, (_, i) => `<rect x="7" y="${28 - i * 5}" width="12" height="3" fill="${bar}"/>`).join('')}`, 36);
const thw = (bars, stars = 0) => svg(26, `<rect x="5" y="2" width="16" height="32" rx="3" fill="#1d3a8b"/>${Array.from({ length: bars }, (_, i) => `<rect x="7" y="${28 - i * 4.5}" width="12" height="2.4" fill="${SILVER}"/>`).join('')}${Array.from({ length: stars }, (_, i) => `<text x="13" y="${12 + i * 7}" font-size="7" text-anchor="middle" fill="${SILVER}">✶</text>`).join('')}`, 36);
const helmetTop = (color, stripe = null) => wornOn('helmet', svg(36, `<path d="M4 26 Q4 8 18 7 Q32 8 32 26 Z" fill="${color}" stroke="#333" stroke-width=".8"/><rect x="2" y="25" width="32" height="4" rx="1.5" fill="${color}" stroke="#333" stroke-width=".8"/>${stripe ? `<path d="M5 20 H31" stroke="${stripe}" stroke-width="2.6"/>` : ''}`, 32));
const stJohn = (bars, crest = false) => svg(26, `<rect x="5" y="2" width="16" height="32" rx="3" fill="#141414"/><path d="M13 6 L15.5 9 L13 12 L10.5 9 Z M9 9 L13 9 L13 13 L9 11 Z" fill="#f4f4f4"/>${Array.from({ length: bars }, (_, i) => `<rect x="7" y="${28 - i * 5}" width="12" height="3" fill="${SILVER}"/>`).join('')}${crest ? `<circle cx="13" cy="18" r="3.4" fill="none" stroke="${SILVER}" stroke-width="1.2"/>` : ''}`, 36);
const skiCross = (gold = false, bars = 0) => svg(30, `<rect x="3" y="3" width="24" height="24" rx="4" fill="#c0242f"/><path d="M15 6 V24 M6 15 H24" stroke="${gold ? GOLD : '#fff'}" stroke-width="5"/>${Array.from({ length: bars }, (_, i) => `<rect x="5" y="${29 + i * 3}" width="20" height="2" fill="${GOLD}"/>`).join('')}`, 36);
const redCross = (word) => svg(46, `<rect x="2" y="9" width="42" height="16" rx="2" fill="#f4f4f4" stroke="#c0242f"/><path d="M9 13 V21 M5 17 H13" stroke="#c0242f" stroke-width="2.6"/><text x="29" y="19.6" font-size="${word.length > 6 ? 4.6 : 5.6}" font-weight="700" text-anchor="middle" fill="#c0242f" font-family="sans-serif">${word}</text>`);

/**
 * Volunteer ranks, by service, country and era, read off the rank's title where the ladders differ
 * (the Special Constabulary's old and new grades, the Feuerwehr's, St John's Brigade and its later
 * ladder). Rungs that wore no badge in their day return '' (a probationer and a firefighter alike).
 *   US and Canadian fire     a lieutenant's one bugle, a captain's two, a chief's five crossed
 *   Freiwillige Feuerwehr    (Approximation: the Länder's patterns differ in detail) silver bars for the
 *                            Feuerwehrmann grades, silver stars for the Löschmeister, a gold star for
 *                            the Brandmeister and gold for the Wehrführer, on the shoulder (Bavaria's on
 *                            the upper arm); Austria's on the red collar patch
 *   Special Constabulary     "SC" on the epaulette, bars by grade (a crown for the Chief Officer)
 *   St John Ambulance        the Brigade's chevrons for corporals and sergeants, the officers' pips
 *                            (the divisional superintendent's three, the county commissioner's crown
 *                            and pip, as the army's); from 1974 the slides with bars
 *   RNLI                     the helmet: a crew member's yellow, the helm's and coxswain's white, the
 *                            coxswain's with a blue band (Approximation); the operations manager's
 *                            epaulette
 *   CFA and RFS              the epaulette's bars (a Group Captain's three); the SES's orange ones
 *   THW                      the blue epaulettes, bars for the leaders, a star for the Ortsbeauftragter
 */
const ffSlide = (bars = 0, stars = 0, color = SILVER, base = '#1d2433', oak = false) => svg(26, `<rect x="5" y="2" width="16" height="32" rx="3" fill="${base}" stroke="#6a7280" stroke-width=".6"/>${Array.from({ length: bars }, (_, i) => `<rect x="7" y="${28 - i * 4}" width="12" height="2.4" fill="${color}"/>`).join('')}${Array.from({ length: stars }, (_, i) => `<text x="13" y="${(bars ? 16 : 27) - i * 7}" font-size="7.4" text-anchor="middle" fill="${color}">✶</text>`).join('')}${oak ? `<path d="M8 31 Q13 26 18 31" fill="none" stroke="${GOLD}" stroke-width="1.6"/>` : ''}`, 36);
const atKragen = (stars = 0, color = SILVER, bar = false) => wornOn('collar', svg(34, `<rect x="3" y="9" width="28" height="16" rx="2" fill="#b3202a"/>${bar ? `<rect x="5" y="21" width="24" height="2" fill="${color}"/>` : ''}${Array.from({ length: stars }, (_, i) => `<text x="${17 - (stars - 1) * 5 + i * 10}" y="20" font-size="9" text-anchor="middle" fill="${color}">✶</text>`).join('')}`));
const DE_FF = [
  [/anwärter|^Anwärter$|Probe/i, () => ''],
  [/^Feuerwehrmann$|^Feuerwehrfrau$/, () => ffSlide(1)], [/^Oberfeuerwehr/, () => ffSlide(2)], [/^Hauptfeuerwehr/, () => ffSlide(3)],
  [/^Löschmeister/, () => ffSlide(0, 1)], [/^Oberlöschmeister/, () => ffSlide(0, 2)], [/^Hauptlöschmeister/, () => ffSlide(0, 3)],
  [/^Brandmeister/, () => ffSlide(1, 1, GOLD)], [/^Oberbrandmeister/, () => ffSlide(1, 2, GOLD)],
  [/^Wehrführer|^Kommandant/, () => ffSlide(0, 2, GOLD, '#1d2433', true)],
];
const AT_FF = [
  [/^Probe|anwärter/i, () => ''], [/^Feuerwehrmann$/, () => atKragen(1)], [/^Oberfeuerwehr/, () => atKragen(2)], [/^Hauptfeuerwehr/, () => atKragen(3)],
  [/^Löschmeister/, () => atKragen(1, SILVER, true)], [/^Oberbrandinspektor/, () => atKragen(2, GOLD, true)], [/^Hauptbrandinspektor/, () => atKragen(3, GOLD, true)],
];
const SPECIALS = [
  [/Commandant|Chief Officer/, () => bandEp(4, '#1d2540', GOLD, 'SC')], [/Sub-Divisional/, () => bandEp(3, '#1d2540', SILVER, 'SC')], [/Divisional Officer|Chief Inspector/, () => bandEp(4, '#1d2540', SILVER, 'SC')],
  [/Inspector/, () => bandEp(3, '#1d2540', SILVER, 'SC')], [/Section Officer|Sergeant/, () => bandEp(2, '#1d2540', SILVER, 'SC')],
  [/Leading|Independent Patrol/, () => bandEp(1, '#1d2540', SILVER, 'SC')], [/^Special Constable$/, () => bandEp(0, '#1d2540', SILVER, 'SC')],
];
const ST_JOHN_BRIGADE = [
  [/^Corporal/, () => chevrons(2, 0, '', SILVER)], [/^Sergeant/, () => chevrons(3, 0, '', SILVER)], [/Ambulance Officer|Divisional Officer/, () => pips(1, false, SILVER)],
  [/Divisional Superintendent|Superintendent/, () => pips(3, false, SILVER)], [/Commissioner/, () => pips(1, true, SILVER)],
];
const hitT = (table, t) => table.find(([re]) => re.test(t))?.[1]?.() ?? null;
function volunteerFor(serviceId, i, cc, title = '') {
  const y = eraYear();
  const t = String(title ?? '');
  switch (serviceId) {
    case 'fire':
      // Australia's Rural Fire Service and the CFA: a Deputy Captain one bar, a Captain two, a Group Captain three.
      if (cc === 'AU') return [null, null, null, null, () => bandEp(1, '#1d1d1d', SILVER), () => bandEp(2, '#1d1d1d', SILVER), () => bandEp(3, '#1d1d1d', SILVER)][i]?.() ?? '';
      if (cc === 'US' || cc === 'CA') return { 4: () => FIRE_DRAW.f1(), 5: () => FIRE_DRAW.f2(), 6: () => FIRE_DRAW.f5() }[i]?.() ?? '';
      if (cc === 'DE' && y >= 1945) {
        const r = hitT(DE_FF, t);
        if (r != null) { let st = null; try { st = stateIdHook.of(getEraState()); } catch { st = null; } return r && st === 'DE-BY' ? wornOn('sleeve', r) : r; }
      }
      if (cc === 'AT' && y >= 1945) { const r = hitT(AT_FF, t); if (r != null) return r; }
      // The National Fire Service (1941–48): bars for the leading fireman and section leader, then the officers' impellers (Approximation).
      if (cc === 'GB' && y >= 1941 && y < 1948) { const r = hitT([[/^Leading Fireman/, () => epaulettebars(1)], [/^Section Leader/, () => epaulettebars(2)], [/^Company Officer/, () => impellers(1)], [/^Column Officer/, () => impellers(2)]], t); if (r) return r; }
      if (cc === 'FR' && i === 3 && !t) return chevrons(3, 0, '', RED_CHEVRON);
      { const id = (['DE', 'AT', 'CH', 'JP'].includes(cc) ? FIRE_IDS_LONG : FIRE_IDS)[i]; return id || t ? fireInsignia(id ?? 'engineer', cc, null, t) ?? '' : ''; }
    case 'police':
      // Britain's Special Constabulary: "SC" on the epaulette, bars by grade.
      if (['GB', 'IE', 'AU', 'NZ'].includes(cc)) {
        if (cc === 'GB' && y < 1919) return '';
        const r = t ? hitT(SPECIALS, t) : null;
        if (r) return r;
        // (A probationer's epaulette is drawn bare: the entry rank wears no badge of rank.)
        return [null, () => bandEp(0, '#1d2540', SILVER, 'SC'), () => bandEp(1, '#1d2540', SILVER, 'SC'), () => bandEp(2, '#1d2540', SILVER, 'SC'), () => bandEp(3, '#1d2540', SILVER, 'SC'), () => bandEp(4, '#1d2540', SILVER, 'SC'), () => bandEp(4, '#1d2540', GOLD, 'SC')][i]?.() ?? '';
      }
      if (cc === 'FR') return draw([null, null, 'cpl', 'sgt', 'ssgt', 'lt', 'capt'][i], 'FR') || '';
      return draw([null, null, null, 'cpl', 'sgt', 'lt', 'capt'][i], cc) || '';
    case 'sar':
      if (cc === 'AU') return [null, null, () => bandEp(1, '#e8731a', '#fff'), () => bandEp(2, '#e8731a', '#fff'), () => bandEp(3, '#e8731a', '#fff'), () => bandEp(4, '#e8731a', '#fff'), () => bandEp(4, '#e8731a', GOLD)][i]?.() ?? '';
      return [null, null, null, () => roleTab('TEAM LEADER', '#e8c21a'), () => roleTab('FIELD COORD', '#e8731a'), () => roleTab('OPERATIONS', '#c0242f', '#fff'), () => roleTab('COMMAND', '#1d1d1d', '#fff')][i]?.() ?? '';
    case 'ambulance':
      if (['GB', 'AU', 'NZ', 'IE', 'ZA', 'MT'].includes(cc)) {
        // St John Ambulance Brigade (to 1974 in Britain): the army's chevrons and pips.
        const brigade = t ? hitT(ST_JOHN_BRIGADE, t) : null;
        if (brigade) return brigade;
        return [null, null, null, () => stJohn(1), () => stJohn(2), () => stJohn(3), () => stJohn(3, true)][i]?.() ?? '';
      }
      // American squads wear the fire service's pattern: a crew chief's chevrons, then the bugles.
      if (cc === 'US' || cc === 'CA') return { 3: () => chevrons(3, 0, '', SILVER), 4: () => FIRE_DRAW.f1(), 5: () => FIRE_DRAW.f2(), 6: () => FIRE_DRAW.f5() }[i]?.() ?? '';
      // The German services' slides (ASB, DRK): bars for the leaders (Approximation: each organisation's own pattern).
      if (['DE', 'AT', 'CH'].includes(cc)) return [null, null, null, () => bandEp(1, '#7a1f2a', SILVER), () => bandEp(2, '#7a1f2a', SILVER), () => bandEp(3, '#7a1f2a', SILVER), () => bandEp(3, '#7a1f2a', GOLD)][i]?.() ?? '';
      return draw([null, null, null, 'sgt', 'lt', 'capt', 'major'][i], cc) || '';
    case 'wildland':
      // (No hard hats before the 1930s: felt hats, whatever the job.)
      if (cc !== 'AU' && y < 1935) return '';
      if (cc === 'AU') return [null, null, null, () => bandEp(1, '#1d1d1d', SILVER), () => bandEp(2, '#1d1d1d', SILVER), () => bandEp(3, '#1d1d1d', SILVER), () => bandEp(3, '#1d1d1d', GOLD)][i]?.() ?? '';
      // Hard hats: yellow for the crews, a stripe for squad bosses, white for crew bosses and above.
      return [null, null, () => helmetTop('#e8c21a', '#1d1d1d'), () => helmetTop('#e8c21a', '#c0242f'), () => helmetTop('#f4f4f4'), () => helmetTop('#f4f4f4', '#c0242f'), () => helmetTop('#f4f4f4', GOLD)][i]?.() ?? '';
    case 'auxiliary':
      if (cc === 'GB' || cc === 'IE') {
        if (/Operations Manager/.test(t)) return bandEp(1, '#1d2540', GOLD, 'RNLI');
        // (Helmets from the 1970s; before, the sou'wester for all. A trainee and a crew member wear the same yellow.)
        if (y < 1970) return '';
        if (/Coxswain/.test(t)) return helmetTop('#f4f4f4', '#1d3f8a');
        if (/Helm/.test(t)) return helmetTop('#f4f4f4');
        return '';
      }
      if (cc !== 'US' && cc !== 'CA') return '';
      return { 3: () => sleeve(2, SILVER), 4: () => sleeve(3, SILVER) }[i]?.() ?? '';
    case 'cap':
      if (cc !== 'US') return '';
      // Cadets wear Air Force-style stripes; senior members Air Force officer grades.
      return [null, () => chevrons(3, 1, '', SILVER), () => bars(1, GOLD), () => bars(1, SILVER), () => bars(2, SILVER), () => leaf(GOLD)][i]?.() ?? '';
    // Germany's THW: blue epaulettes, bars for the leaders, stars for the local and regional heads.
    case 'cert':
      if (cc === 'DE') return [null, () => thw(1), () => thw(3), () => thw(0, 1)][i]?.() ?? '';
      // Australia's SES: orange epaulettes with white bars.
      if (cc === 'AU') return [null, () => bandEp(1, '#e8731a', '#fff'), () => bandEp(2, '#e8731a', '#fff'), () => bandEp(3, '#e8731a', '#fff')][i]?.() ?? '';
      // Britain's wardens and the Civil Defence Corps: white bars on the shoulder (Approximation: a senior warden one, a post warden two, the head warden three).
      if (cc === 'GB' && y >= 1937 && y < 1946) return [null, () => bandEp(1, '#1d2540', '#f4f4f4'), () => bandEp(2, '#1d2540', '#f4f4f4'), () => bandEp(3, '#1d2540', '#f4f4f4')][i]?.() ?? '';
      if (cc === 'GB' && y >= 1949 && y < 1968) return [null, () => bandEp(1, '#1d2540', GOLD, 'CD'), () => bandEp(2, '#1d2540', GOLD, 'CD'), () => bandEp(3, '#1d2540', GOLD, 'CD')][i]?.() ?? '';
      return [null, () => roleTab('TEAM LEAD', '#3f9b3f', '#fff'), () => roleTab('SECTION', '#e8731a'), () => roleTab('COORDINATOR', '#1d1d1d', '#fff')][i]?.() ?? '';
    case 'redcross': return y < 1863 ? '' : [null, () => redCross('LEAD'), () => redCross('SHELTER'), () => redCross('MANAGER')][i]?.() ?? '';
    case 'mrc': return [null, () => roleTab('CLINIC LEAD', '#2f6b9b', '#fff'), () => roleTab('MED BRANCH', '#7a1f3d', '#fff'), () => roleTab('COORDINATOR', '#1d1d1d', '#fff')][i]?.() ?? '';
    case 'skiPatrol': return [null, null, () => skiCross(true), () => skiCross(true, 1), () => skiCross(true, 2)][i]?.() ?? '';
    default: return '';
  }
}
/** A volunteer's badge of rank (the rank's title, where given, picks it out on ladders that changed). */
export function volunteerInsignia(serviceId, rankIndex, cc = 'US', title = '') {
  syncCrown(cc);
  try { return volunteerFor(serviceId, rankIndex, insigniaNation(cc, { police: true }) ?? cc, title) || ''; } catch { return ''; }
}

/** For the insignia sheet: a rank key drawn in a country's style. */
export const rankInsignia = (rank, cc = 'US') => (rank?.startsWith('f') ? FIRE_DRAW[rank]?.() ?? '' : draw(rank, cc));

/** Honorary and royal military ranks come as titles ("Honorary Colonel", "Air Vice-Marshal"): the rank's insignia, on the country's pattern. */
const TITLE_GRADE = [
  // Most specific first: "Rear Admiral" and "Lieutenant General" also contain the four-star words.
  [/Field Marshal|Admiral of the Fleet|Marshal of the Royal Air Force/, 11],
  [/Lieutenant General|Vice Admiral|Air Marshal/, 9], [/Major General|Rear Admiral|Air Vice-Marshal/, 8], [/Air Chief Marshal|(^|\s)General(?! Officer)|(^|\s)Admiral/, 10], [/Brigadier|Commodore|Air Commodore/, 7],
  [/Lieutenant Colonel|Wing Commander|(^|\s)Commander/, 5], [/Colonel|Captain \(Navy\)|Group Captain|Honorary Captain/, 6], [/Major|Squadron Leader|Lieutenant Commander/, 4],
  [/Captain|Flight Lieutenant|(^|\s)Lieutenant/, 3],
];
export function titleInsignia(title, cc = 'US') {
  syncCrown(cc);
  const hit = TITLE_GRADE.find(([re]) => re.test(title ?? ''));
  if (!hit) return '';
  const commonwealth = COMMONWEALTH.includes(cc) || SHOULDER.includes(cc);
  const naval = /Admiral|(^|\s)Commodore|Captain \(Navy\)|Lieutenant Commander|(^|\s)Commander(?!.*Air)|Navy|Naval/.test(title) && !/Air Commodore|Wing Commander/.test(title);
  const air = /Air (Chief |Vice-)?Marshal|Air Commodore|Group Captain|Wing Commander|Squadron Leader|Flight Lieutenant|Royal Air Force/.test(title);
  if (hit[1] === 11 && !commonwealth && !naval && !air) return stars(5, GOLD);
  return militaryInsignia(`${commonwealth ? 'OF' : 'O'}-${hit[1]}`, cc, { branch: naval ? 'navy' : air ? 'airforce' : null });
}
/** The forces on the Commonwealth pattern (for service marks and the like). */
export const COMMONWEALTH_FORCES = COMMONWEALTH;

/**
 * The service badge: who you are, not your grade. The same at every rung (a plain-clothes agent's
 * badge, a park ranger's hat badge, a constable's collar number, a tram driver's cap plate); it may
 * turn gold for supervisors, but it is not rank. Shown on the uniform card, apart from the rank.
 * Returns { svg, label } or null.
 */

/**
 * What a badge says for a service that isn't the police: the service's own name (a New Zealand
 * Fishery Officer's badge says FISHERY OFFICER, not POLICE). null: a police force, so the police word.
 */
function serviceWordOf(job, key, country) {
  if (/^(police|statePolice|transitPolice|airportPolice|universityPolice|privatePolice|federalPolice|sheriff|gendarmerie)$/.test(key)) return null;
  const name = String(localAgency(country, key)?.name ?? '');
  const fixed = { gameWarden: 'WILDLIFE OFFICER', borderPatrol: 'BORDER GUARD', probation: 'PROBATION', customs: 'CUSTOMS' }[key] ?? null;
  if (!name) return fixed;
  const head = name.split(/\s+(?:&|and)\s+/)[0].replace(/\bOfficers\b/, 'Officer').replace(/\bWardens\b/, 'Warden').replace(/\bRangers\b/, 'Ranger');
  // "Fisheries" alone names the service: say what the officer is.
  const word = /Officer|Warden|Ranger|Guard|Service|Police/.test(head) ? head : `${head.replace(/ies$/, 'y')} Officer`;
  return word.length > 20 ? fixed ?? word.split(/\s+/)[0] : word.toUpperCase();
}

/* --- Breast badges (ui/Badges.js): the shield, the star, the Maltese cross --------------- */
const SERVICE_WORD = { police: 'POLICE', transitPolice: 'TRANSIT', universityPolice: 'CAMPUS', airportPolice: 'AIRPORT', privatePolice: 'SPECIAL', corrections: 'CORRECTION', jail: 'CORRECTION', federalPrisons: 'CORRECTION', privatePrisons: 'CORRECTION', gameWarden: 'WARDEN', borderPatrol: 'BORDER PATROL', probation: 'PROBATION', statePolice: 'STATE POLICE', constable: 'CONSTABLE' };
const POLICE_WORD = { DE: 'POLIZEI', AT: 'POLIZEI', CH: 'POLIZEI', FR: 'POLICE', BE: 'POLICE', IT: 'POLIZIA', ES: 'POLICÍA', PT: 'POLÍCIA', BR: 'POLÍCIA', NL: 'POLITIE', MX: 'POLICÍA', AR: 'POLICÍA' };
const GOLD_RANKS = /sergeant|Sergeant|lieutenant|Lieutenant|captain|Captain|chief|Chief|major|super|warden|undersheriff|commander|administrator|detective|Detective|investigator|majorCrimes|supervis|watch|pail|regional|battalion|deputy(?!$)|director/;
const TOP_RANK = TOP_BADGE;
/** undefined: no opinion (fall through); null: no badge; otherwise { svg, label }. */
/** How seniority numbers work, shown beside a numbered badge rather than in its name. */
const SENIORITY_NOTE = 'Numbered by seniority: the number falls as those above you leave.';
function breastBadge(job, key, id, country, y, us) {
  const police = POLICE_LIKE.includes(key) || key === 'probation' || key === 'gendarmerie';
  const fire = FIRE_LIKE.includes(key);
  const ems = key === 'ems' || key === 'privateEms';
  if (!police && !fire && !ems) return undefined;
  // (A game warden's "warden" is the line rank, not a prison's governor.)
  const lineWarden = key === 'gameWarden' && id === 'warden';
  // An American detective carries the gold shield (New York's famously), whatever the grade.
  const goldShield = us && job?.assignment?.id === 'cid' && /Detective/.test(job?.title ?? '');
  const gold = (GOLD_RANKS.test(id) && !lineWarden) || job?.track === 'mgmt' || titledRank(job)?.tier === 'command' || goldShield;
  // An EMS service's "deputy" is its deputy director, not a deputy sheriff on the line.
  const top = (TOP_RANK.test(id) && !lineWarden) || (key === 'ems' && id === 'deputy');
  const metal = gold ? 'gold' : 'silver';
  // Prison officers and customs officers abroad wear their own service's cap badge, not the police star.
  if (police && !us && ['corrections', 'jail', 'federalPrisons', 'privatePrisons'].includes(key)) {
    const word = country === 'GB' ? (y < 1963 ? 'H.M. PRISON' : 'PRISON SERVICE') : country === 'IE' ? 'PRISON SERVICE' : 'CORRECTIONS';
    return { svg: capStar({ gold, word }), label: `${gold ? 'Gold ' : ''}Prison Service cap badge`, ...(gold ? { note: 'Gold for the governor grades.' } : {}) };
  }
  if (police && !us && key === 'borderPatrol') {
    const word = country === 'GB' ? (y < 2008 ? 'H.M. CUSTOMS' : 'BORDER FORCE') : 'CUSTOMS';
    return { svg: capStar({ gold, word }), label: `${gold ? 'Gold ' : ''}${word === 'BORDER FORCE' ? 'Border Force' : 'Customs'} cap badge` };
  }
  if (police && !us) {
    // A service that isn't the police (fishery officers, wildlife rangers, probation): its own cap badge.
    const own = serviceWordOf(job, key, country);
    if (own) return { svg: capStar({ gold, word: own }), label: `${gold ? 'Gold' : 'Silver'} cap badge, ${own.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}` };
    if (BRITISH_POLICE.includes(country)) {
      if (y < 1870) return { svg: collarNumber(badgeNumber(job, 21, 499)), label: 'Collar number' };
      // An Garda Síochána (1923): its own cap badge, no crown.
      if (country === 'IE' && y >= 1923) return { svg: capStar({ gold, word: 'GARDA' }), label: 'Garda cap badge' };
      const crown = country !== 'IE' || y < 1922;
      const word = 'POLICE';
      const t = badgeTier(id);
      const n = t === 'command' || top ? null : seniorityNumber(job, t);
      return { svg: brunswickStar({ crown, word, number: n }), label: `Brunswick star${crown ? ' and crown' : ''} helmet plate${n != null ? `, No. ${n}` : ''}`, ...(n != null ? { note: SENIORITY_NOTE } : {}) };
    }
    // The badges of their own forces: the Polizeistern, the RF wreath, the gendarmes' grenade, the Italian eagle.
    if (country === 'RU' && y >= 1918 && y < 2011) return { svg: militsiyaCockade({ soviet: y < 1992 }), label: 'Militsiya cockade', note: y < 1992 ? 'The red star on a gold oval.' : 'In the Russian tricolour.' };
    // The Volkspolizei (1949–90): the VP badge, the GDR's hammer and compasses on the star, in the East German Länder.
    if (country === 'DE' && y >= 1949 && y < 1990 && EAST_LAENDER.includes(stateIdHook.of(getEraState()))) return { svg: capStar({ gold, word: 'VP' }), label: `${gold ? 'Gold ' : ''}Volkspolizei star`, note: 'With the GDR\'s hammer and compasses.' };
    if (['DE', 'AT'].includes(country) && y >= 1950) return { svg: polizeistern({ gold, blue: y >= 2000 }), label: `${gold ? 'Gold ' : ''}Polizeistern`, note: `The state's arms on the eight-pointed star${gold ? '; gold for the senior service' : ''}.` };
    if (key === 'gendarmerie' && ['FR', 'BE', 'LU', 'IT', 'ES', 'PT', 'NL'].includes(country)) return { svg: flamingGrenade({ gold, mark: country === 'IT' ? 'RI' : '' }), label: `${country === 'IT' ? 'Carabinieri' : 'Gendarmerie'} flaming grenade` };
    if (country === 'FR' && y >= 1966) return { svg: rfWreath({ gold }), label: `${gold ? 'Gold ' : ''}Police nationale cap badge`, note: 'RF in oak and laurel.' };
    if (country === 'IT' && y >= 1981) return { svg: itEagle({ gold: true }), label: 'Polizia di Stato cap badge', note: 'The eagle and the RI shield.' };
    const word = serviceWordOf(job, key, country) ?? POLICE_WORD[country] ?? 'POLICE';
    return { svg: capStar({ gold, word }), label: `${gold ? 'Gold ' : ''}${word.charAt(0)}${word.slice(1).toLowerCase()} cap star` };
  }
  if (!us) return undefined;
  const word = SERVICE_WORD[key] ?? 'POLICE';
  // An agency with its own titles (NYC Correction's Captain on the sergeant rung): the badge reads the title.
  const titled = titledRank(job);
  const tier = titled?.tier ?? badgeTier(id);
  const number = top ? null : seniorityNumber(job, tier);
  const device = titled ? titled.device : badgeDevice(id);
  const numberNote = number != null ? `, No. ${number}` : '';
  const seniority = number != null ? { note: tier === 'supervisor' ? `${SENIORITY_NOTE} Sergeants are numbered among themselves.` : tier === 'command' ? `${SENIORITY_NOTE} Command officers are numbered among themselves.` : SENIORITY_NOTE } : {};
  if (key === 'sheriff') return { svg: sheriffStar({ gold, rank: titled?.word ?? rankWord(id, 'DEPUTY'), number, device }), label: `${metal[0].toUpperCase()}${metal.slice(1)} sheriff's star${numberNote}`, ...seniority };
  // Texas and Arizona constables wear a star too, lettered for the precinct.
  if (key === 'constable') return { svg: sheriffStar({ gold, rank: id === 'constable' ? 'CONSTABLE' : titled?.word ?? rankWord(id, 'DEPUTY'), number, device }), label: `${metal[0].toUpperCase()}${metal.slice(1)} constable's star${numberNote}`, ...seniority };
  if (police) {
    if (y < 1900 && !gold) return { svg: patrolStar(), label: 'Patrolman\'s star' };
    const rank = titled?.word ?? rankWord(id, ['officer', 'senior', 'agent'].includes(id) && key !== 'police' ? (key.includes('Prison') || key === 'corrections' || key === 'jail' ? 'OFFICER' : word) : word);
    return { svg: policeShield({ gold, rank, number, word, device, tier, eagleTop: key !== 'universityPolice' && key !== 'privatePolice' }), label: `${gold ? 'Gold' : 'Silver'} ${gold && (/detective/i.test(id) || job?.assignment?.id === 'cid') ? 'detective\'s ' : ''}shield${numberNote}`, ...seniority };
  }
  if (fire) {
    // The Maltese cross breast badge is North America's; brigades elsewhere wear a helmet or cap badge, not drawn here.
    if (!BUGLE_FIRE.includes(country)) return null;
    if (y < 1870) return ['firefighter', 'engineer', 'recruit'].includes(id) ? { svg: helmetFront(badgeNumber(job, 1, 9)), label: 'Company helmet front' } : undefined;
    return { svg: fireCross({ gold, rank: titled?.word ?? rankWord(id, 'FIREFIGHTER'), number, device }), label: `${gold ? 'Gold' : 'Silver'} Maltese cross${numberNote}`, ...seniority };
  }
  if (y < 1973) return undefined;
  // Canada's paramedic services wear the service's own badge: the word, no American rank word or
  // bars and stars on it (rank goes on the navy epaulette slides) and no seniority number.
  // Gold from the superintendents up, as on the slides. Approximation: services' crests vary; one
  // generic Star of Life badge stands for them all ("AMBULANCE" before the paramedic services, c. 1990s).
  if (country === 'CA') {
    const word = y < 1995 ? 'AMBULANCE' : 'PARAMEDIC';
    const senior = gold && !['fto'].includes(id);
    return { svg: emsShield({ gold: senior, rank: word }), label: `${senior ? 'Gold' : 'Silver'} ${word === 'PARAMEDIC' ? 'paramedic service' : 'ambulance service'} badge`, note: 'Rank is worn on the epaulette slides, not the badge.' };
  }
  return { svg: emsShield({ gold, rank: titled?.word ?? rankWord(id, 'EMT'), number, device }), label: `${gold ? 'Gold' : 'Silver'} Star of Life shield${numberNote}`, ...seniority };
}
/**
 * The rank on a badge from an agency's own title, for agencies whose titles don't follow the
 * generic rungs: { word, device, tier } (null: no agency titles, or a title with no rank in it).
 */
const TITLED = [
  [/^(county |high )?sheriff$/i, 'SHERIFF', 'star4'], [/^undersheriff$/i, 'UNDERSHERIFF', 'star4'],
  [/assistant deputy warden/i, 'A.D.W.', 'leaf1'], [/deputy warden/i, 'DEP. WARDEN', 'leaf1'], [/\bwarden\b/i, 'WARDEN', 'star1'],
  [/battalion chief/i, 'BATT. CHIEF', 'leaf1'], [/chief deputy/i, 'CHIEF DEPUTY', 'star1'], [/lieutenant colonel/i, 'LT. COLONEL', 'leaf1'], [/\bcolonel\b/i, 'COLONEL', null],
  [/commissioner/i, 'COMMISSIONER', 'star4'], [/assistant chief/i, 'ASST. CHIEF', 'star2'], [/deputy chief/i, 'DEP. CHIEF', 'star1'], [/bureau chief|division chief/i, 'CHIEF', 'star3'],
  [/chief/i, 'CHIEF', 'star4'], [/deputy inspector/i, 'DEP. INSPECTOR', 'leaf1'], [/^(?!.*\b(fire|building|health|food|fire protection)\b).*\binspector\b/i, 'INSPECTOR', 'leaf1'], [/major/i, 'MAJOR', 'leaf1'],
  [/captain/i, 'CAPTAIN', 'bar2'], [/lieutenant/i, 'LIEUTENANT', 'bar1'], [/sergeant/i, 'SERGEANT', 'chev3'], [/detective/i, 'DETECTIVE', null],
];
function titledRank(job) {
  if (!job?.title && !job?.titleMap && !job?.employer?.titleMap) return null;
  const t = String((job.acting?.levelId && (job.titleMap ?? job.employer?.titleMap)?.[job.acting.levelId]) || job.title || '');
  const hit = TITLED.find(([re]) => re.test(t));
  if (!hit) return null;
  const [, word, device] = hit;
  return { word, device, tier: device === 'chev3' ? 'supervisor' : device || word === 'COLONEL' ? 'command' : 'line' };
}
export function serviceBadge(job, profession, country = 'US') {
  country = insigniaNation(country, { police: true }) ?? 'US';
  const key = profession?.template ?? profession?.id ?? job?.professionId;
  // Acting rank: the badge of the post you're filling ("A/SERGEANT"), back to your own when it ends.
  const id = job?.acting?.levelId ?? job?.levelId;
  if (!key || !id) return null;
  const y = eraYear();
  const us = !['GB', 'IE', 'AU', 'NZ', 'DE', 'AT', 'FR', 'IT', 'ES', 'IN', 'BR', 'JP', 'CN', 'KR', 'RU'].includes(country);
  const senior = /^(ssa|asac|sac|usMarshal|district|chief|superintendent)/.test(id);
  const AGENCY = { usms: 'U.S. Marshal\'s star', atf: 'ATF special agent\'s badge', fbi: 'FBI special agent\'s badge', dea: 'DEA special agent\'s badge', usss: 'Secret Service star' };
  if (AGENCY[key] && country === 'US' && id !== 'trainee') return { svg: key === 'usms' ? marshalStar(senior ? GOLD : SILVER) : agencyShield(senior ? GOLD : SILVER, key === 'usss' ? '★' : '♛'), label: `${AGENCY[key]}${senior ? ', in gold for a supervisor' : ''}` };
  if (key === 'parkService' && country === 'US' && id !== 'seasonal') return { svg: rangerBadge(senior ? GOLD : SILVER), label: `Park ranger's badge${senior ? ', in gold' : ''}` };
  const breast = breastBadge(job, key, id, country, y, us);
  if (breast && job?.acting?.levelId) return { svg: breast.svg.replace(/(<text[^>]*>)([A-Z. ]+)(<\/text>)/, (m, a, w, b) => `${a}A/${w}${b}`), label: `${breast.label} — acting rank: the badge goes back when the post does`, acting: true };
  if (breast !== undefined) return breast;
  if (key === 'transit' && ['trainee', 'operator', 'senior', 'rail'].includes(id) && y < 1970) { const w = id === 'rail' || y < 1930 ? 'MOTORMAN' : 'DRIVER'; return { svg: capPlate(w), label: `Cap plate (${w.toLowerCase()})` }; }
  if (key === 'railroad' && id === 'conductor') return { svg: capPlate('CONDUCTOR'), label: 'Conductor\'s cap plate' };
  return null;
}

/* Where these badges are worn (ui/RankPlacement.js): marked on the drawing itself. */
const collarTab = (...a) => wornOn('collar', collarTabDrawn(...a));
const lwTab = (...a) => wornOn('collar', lwTabDrawn(...a));
const ijaTab = (...a) => wornOn('collar', ijaTabDrawn(...a));
const rocTab = (...a) => wornOn('collar', rocTabDrawn(...a));
const plaTab = (...a) => wornOn('collar', plaTabDrawn(...a));
const kukCollar = (...a) => wornOn('collar', kukCollarDrawn(...a));
const collarLace = (...a) => wornOn('collar', collarLaceDrawn(...a));
const cuffBraid = (...a) => wornOn('cuff', cuffBraidDrawn(...a));
const jpSleeve = (...a) => wornOn('cuff', jpSleeveDrawn(...a));
const slide = (...a) => wornOn('shoulder', slideDrawn(...a));
const navySlide = (...a) => wornOn('shoulder', navySlideDrawn(...a));
const board = (...a) => wornOn('shoulder', boardDrawn(...a));
const germanStrap = (...a) => wornOn('shoulder', germanStrapDrawn(...a));
const plStrap = (...a) => wornOn('shoulder', plStrapDrawn(...a));
const deBoard = (...a) => wornOn('shoulder', deBoardDrawn(...a));
const bullionEpaulette = (...a) => wornOn('shoulder', bullionEpauletteDrawn(...a));
