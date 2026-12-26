/**
 * A coat of arms drawn as one SVG, every part a shape (no font glyphs or emoji, which differ from
 * phone to phone). From the back to the front, as heraldic artists lay out an achievement:
 *
 *   mantling      flows from the helm down behind both sides of the shield, in the livery
 *                 colours (outside the colour, lined with the metal)
 *   behind        command insignia in saltire behind the shield, their ends showing
 *   supporters    beasts standing on a grassy compartment either side, facing the shield
 *   shield        field, division, ordinary and charges (counterchanged on a divided field)
 *   circlet       the order's ring round the shield, its motto reading round the top
 *   coronet       resting on the shield (or the circlet); the helm sits on it
 *   helm          by rank: a gentleman's closed in profile, a knight's open affronty, a peer's
 *                 barred silver, the sovereign's barred gold; the torse and crest on top
 *   badges        each order's own insignia on its ribbon, below the shield, clear of it
 *   motto         on a scroll at the foot
 *
 * What goes on the achievement is worked out in modules/world/Heraldry.js.
 */
import { TINCTURES, CHARGES } from '../modules/world/Heraldry.js';
import { swordAlong, batonAlong, drawGlyphs } from './InsigniaShapes.js';
import { MORE_CHARGES, labelSvg } from './ArmsCharges.js';

const GOLD = '#d4a017';
const GOLD_D = '#7a5a10';
const STEEL = '#b7bfc7';
const STEEL_D = '#4b535c';
const SILVER = '#d3d8de';
const INK = '#2b2118';
const ENAMEL = '#f7f5ef';
const METAL = { gold: GOLD, silver: SILVER, bronze: '#9a6a3a' };
const T = (t) => TINCTURES[t]?.hex ?? t;
const f = (n) => Math.round(n * 100) / 100;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let uid = 0;

/* ------------------------------------------------------------------ */
/* Small geometry                                                      */
/* ------------------------------------------------------------------ */

/** Points of a polygon given in a unit box, placed at (cx, cy) with half-size r, turned by deg. */
const place = (pts, cx, cy, r, deg = 0) => {
  const a = (deg * Math.PI) / 180; const cos = Math.cos(a); const sin = Math.sin(a);
  return pts.map(([x, y]) => `${f(cx + r * (x * cos - y * sin))},${f(cy + r * (x * sin + y * cos))}`).join(' ');
};
const poly = (pts, cx, cy, r, fill, deg = 0, extra = '') => `<polygon points="${place(pts, cx, cy, r, deg)}" fill="${fill}"${extra}/>`;
function starPts(n, inner, rot = -90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? inner : 1; const a = ((rot + (i * 180) / n) * Math.PI) / 180; out.push([rr * Math.cos(a), rr * Math.sin(a)]); }
  return out;
}
const edge = (w = 0.5) => ` stroke="rgba(0,0,0,.35)" stroke-width="${w}" stroke-linejoin="round"`;
/** A glyph from InsigniaShapes drawn as its shape (a crown, a maple leaf, an eagle). */
const glyph = (ch, cx, cy, r, c) => drawGlyphs(`<text x="${f(cx)}" y="${f(cy + (r / 0.42) * 0.36)}" font-size="${f(r / 0.42)}" text-anchor="middle" fill="${c}">${ch}</text>`);
/** A small crown: a band with three points and pearls (the crown that ensigns an order's badge). */
const littleCrown = (cx, cy, r, c = GOLD) => `<path d="M${f(cx - r)} ${f(cy + r * 0.5)} L${f(cx - r)} ${f(cy - r * 0.3)} L${f(cx - r * 0.5)} ${f(cy + r * 0.1)} L${f(cx)} ${f(cy - r * 0.6)} L${f(cx + r * 0.5)} ${f(cy + r * 0.1)} L${f(cx + r)} ${f(cy - r * 0.3)} L${f(cx + r)} ${f(cy + r * 0.5)} Z" fill="${c}"${edge(0.3)}/><circle cx="${f(cx)}" cy="${f(cy - r * 0.75)}" r="${f(r * 0.22)}" fill="${c}"/>`;

/* ------------------------------------------------------------------ */
/* Charges                                                             */
/* ------------------------------------------------------------------ */

const CROSS_FORMEE = [[-0.16, -0.16], [-0.42, -1], [0.42, -1], [0.16, -0.16], [1, -0.42], [1, 0.42], [0.16, 0.16], [0.42, 1], [-0.42, 1], [-0.16, 0.16], [-1, 0.42], [-1, -0.42]];
const fleur = (cx, cy, r, c) => {
  const P = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${f(cx + Number(x) * r)} ${f(cy + Number(y) * r)}`);
  const side = 'M0.1 0.08 C0.35 -0.35 0.95 -0.4 0.92 0.05 C0.9 0.32 0.62 0.32 0.58 0.12 C0.56 0.02 0.46 0 0.38 0.08 C0.3 0.16 0.24 0.24 0.14 0.3 Z';
  const mirror = side.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${-Number(x)} ${y}`);
  return `<g fill="${c}"${edge(0.4)}><path d="${P('M0 -1 C0.32 -0.62 0.34 -0.2 0.12 0.16 L-0.12 0.16 C-0.34 -0.2 -0.32 -0.62 0 -1 Z')}"/><path d="${P(side)}"/><path d="${P(mirror)}"/><path d="${P('M-0.12 0.3 L0.12 0.3 L0.22 0.8 C0.1 0.7 -0.1 0.7 -0.22 0.8 Z')}"/><rect x="${f(cx - 0.46 * r)}" y="${f(cy + 0.14 * r)}" width="${f(0.92 * r)}" height="${f(0.18 * r)}" rx="${f(0.05 * r)}"/></g>`;
};
function crescent(cx, cy, r, c) {
  // Horns upward: the outer circle less an inner one set higher.
  const R = r * 0.9; const oy = cy + r * 0.12; const ri = r * 0.72; const iy = cy - r * 0.2;
  const d = oy - iy; const y = (R * R - ri * ri + d * d) / (2 * d); const x = Math.sqrt(Math.max(0, R * R - y * y));
  const py = oy - y;
  return `<path d="M${f(cx - x)} ${f(py)} A${f(R)} ${f(R)} 0 1 0 ${f(cx + x)} ${f(py)} A${f(ri)} ${f(ri)} 0 0 1 ${f(cx - x)} ${f(py)} Z" fill="${c}"${edge(0.4)}/>`;
}
function rose(cx, cy, r, c) {
  let b = '';
  for (let i = 0; i < 5; i++) { const a = ((-54 + i * 72) * Math.PI) / 180; b += `<path d="M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a - 0.5) * r)} ${f(cy + Math.sin(a - 0.5) * r)} L${f(cx + Math.cos(a) * r * 1.02)} ${f(cy + Math.sin(a) * r * 1.02)} L${f(cx + Math.cos(a + 0.5) * r)} ${f(cy + Math.sin(a + 0.5) * r)} Z" fill="#2f7d3b"/>`; }
  for (let i = 0; i < 5; i++) { const a = ((-90 + i * 72) * Math.PI) / 180; b += `<circle cx="${f(cx + Math.cos(a) * r * 0.48)}" cy="${f(cy + Math.sin(a) * r * 0.48)}" r="${f(r * 0.44)}" fill="${c}"${edge(0.35)}/>`; }
  return `${b}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.24)}" fill="${c === T('or') ? '#c0242f' : T('or')}"${edge(0.3)}/>`;
}
function tower(cx, cy, r, c) {
  const x = (u) => f(cx + u * r); const y = (v) => f(cy + v * r);
  const merlons = [[-0.66, -0.36], [-0.15, 0.15], [0.36, 0.66]].map(([a, b]) => `<rect x="${x(a)}" y="${y(-1)}" width="${f((b - a) * r)}" height="${f(0.3 * r)}"/>`).join('');
  return `<g fill="${c}"${edge(0.45)}>${merlons}<rect x="${x(-0.66)}" y="${y(-0.72)}" width="${f(1.32 * r)}" height="${f(0.2 * r)}"/><rect x="${x(-0.52)}" y="${y(-0.54)}" width="${f(1.04 * r)}" height="${f(1.54 * r)}"/></g>`
    + `<path d="M${x(-0.2)} ${y(1)} V${y(0.55)} Q${x(0)} ${y(0.3)} ${x(0.2)} ${y(0.55)} V${y(1)} Z" fill="rgba(0,0,0,.55)"/><rect x="${x(-0.06)}" y="${y(-0.3)}" width="${f(0.12 * r)}" height="${f(0.32 * r)}" fill="rgba(0,0,0,.55)"/>`
    + `<path d="M${x(-0.52)} ${y(-0.1)} H${x(0.52)} M${x(-0.52)} ${y(0.3)} H${x(0.52)}" stroke="rgba(0,0,0,.25)" stroke-width="${f(r * 0.04)}"/>`;
}
function anchorShape(cx, cy, r, c) {
  const x = (u) => f(cx + u * r); const y = (v) => f(cy + v * r); const w = f(r * 0.14);
  return `<g stroke="${c}" fill="none" stroke-linecap="round"><circle cx="${x(0)}" cy="${y(-0.82)}" r="${f(r * 0.16)}" stroke-width="${f(r * 0.1)}"/><path d="M${x(0)} ${y(-0.66)} V${y(0.92)} M${x(-0.42)} ${y(-0.46)} H${x(0.42)}" stroke-width="${w}"/><path d="M${x(-0.74)} ${y(0.28)} Q${x(-0.62)} ${y(0.96)} ${x(0)} ${y(0.92)} Q${x(0.62)} ${y(0.96)} ${x(0.74)} ${y(0.28)}" stroke-width="${w}"/></g>`
    + `<path d="M${x(-0.86)} ${y(0.38)} L${x(-0.74)} ${y(0.1)} L${x(-0.6)} ${y(0.36)} Z M${x(0.86)} ${y(0.38)} L${x(0.74)} ${y(0.1)} L${x(0.6)} ${y(0.36)} Z" fill="${c}"/>`;
}
function sun(cx, cy, r, c) {
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const a = ((i * 22.5 - 90) * Math.PI) / 180; const L = i % 2 ? 0.78 : 1; const half = 0.1;
    rays += `<path d="M${f(cx + Math.cos(a - half) * r * 0.5)} ${f(cy + Math.sin(a - half) * r * 0.5)} L${f(cx + Math.cos(a) * r * L)} ${f(cy + Math.sin(a) * r * L)} L${f(cx + Math.cos(a + half) * r * 0.5)} ${f(cy + Math.sin(a + half) * r * 0.5)} Z"/>`;
  }
  const face = r >= 8 ? `<g fill="rgba(0,0,0,.4)"><circle cx="${f(cx - r * 0.16)}" cy="${f(cy - r * 0.08)}" r="${f(r * 0.05)}"/><circle cx="${f(cx + r * 0.16)}" cy="${f(cy - r * 0.08)}" r="${f(r * 0.05)}"/></g><path d="M${f(cx - r * 0.14)} ${f(cy + r * 0.16)} Q${f(cx)} ${f(cy + r * 0.26)} ${f(cx + r * 0.14)} ${f(cy + r * 0.16)}" stroke="rgba(0,0,0,.4)" stroke-width="${f(r * 0.04)}" fill="none"/>` : '';
  return `<g fill="${c}"${edge(0.35)}>${rays}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.46)}"/></g>${face}`;
}
const HEART = 'M0 0.9 C-0.9 0.2 -1 -0.5 -0.5 -0.8 C-0.2 -0.95 0 -0.7 0 -0.5 C0 -0.7 0.2 -0.95 0.5 -0.8 C1 -0.5 0.9 0.2 0 0.9 Z';
const unitPath = (d, cx, cy, r) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${f(cx + Number(x) * r)} ${f(cy + Number(y) * r)}`);
function key(cx, cy, r, c) {
  const x = (u) => f(cx + u * r); const y = (v) => f(cy + v * r);
  return `<g fill="${c}"${edge(0.4)}><path d="M${x(0)} ${y(0.42)} m${f(-0.3 * r)} 0 a${f(0.3 * r)} ${f(0.3 * r)} 0 1 0 ${f(0.6 * r)} 0 a${f(0.3 * r)} ${f(0.3 * r)} 0 1 0 ${f(-0.6 * r)} 0 Z M${x(0)} ${y(0.42)} m${f(-0.14 * r)} 0 a${f(0.14 * r)} ${f(0.14 * r)} 0 1 1 ${f(0.28 * r)} 0 a${f(0.14 * r)} ${f(0.14 * r)} 0 1 1 ${f(-0.28 * r)} 0 Z" fill-rule="evenodd"/><rect x="${x(-0.08)}" y="${y(-0.98)}" width="${f(0.16 * r)}" height="${f(1.1 * r)}"/><path d="M${x(0.06)} ${y(-0.98)} H${x(0.44)} V${y(-0.86)} H${x(0.3)} V${y(-0.74)} H${x(0.44)} V${y(-0.56)} H${x(0.06)} Z"/></g>`;
}

/* ------------------------------------------------------------------ */
/* Beasts: supporters, and the lion and horse as charges               */
/* ------------------------------------------------------------------ */

/*
 * Each beast is drawn facing dexter (the viewer's left), in a box 100 wide with its feet on y=100,
 * as parts: s = a stroked limb, e = an ellipse, p = a filled path. Every part is drawn once in the
 * outline colour and slightly thicker, then again in its tincture, so the beast reads as one
 * outlined silhouette; details (eyes, claws, tongue) go on top.
 */
const HIND = [['s', 'M62 72 Q74 84 66 93 L58 98', 7], ['s', 'M54 72 Q40 74 38 84 L30 83', 7]];
/** Forelegs raised and reaching out to dexter, clear of the head; hooved beasts' are bent at the knee. */
const PAWS_FORE = [['s', 'M38 32 Q24 26 9 24', 6], ['s', 'M42 41 Q28 47 13 44', 6]];
const HOOF_FORE = [['s', 'M40 33 Q28 30 22 37 L16 34', 6], ['s', 'M43 43 Q32 47 28 54 L22 52', 6]];
const BODY = [['e', 50, 50, 12, 25, -28], ['e', 40, 34, 12, 11, 0], ['e', 59, 68, 11, 10, 0]];
const LION_TAIL = [['s', 'M68 70 C92 72 94 46 80 38 C74 34 76 26 84 24', 3], ['p', 'M83 25 C78 19 84 11 91 13 C88 17 93 21 88 27 Z']];
/** The lion's mane: a ragged ring of locks round the head. */
const MANE = `M${starPts(13, 0.66).map(([x, y]) => `${f(37 + x * 16)} ${f(17 + y * 16)}`).join(' L')} Z`;
/** A horse's head and neck, ears pricked, the long muzzle down to dexter. */
const scaleD = (d, cx, cy, k) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${f(cx + (Number(x) - cx) * k)} ${f(cy + (Number(y) - cy) * k)}`);
const HORSE_HEAD = scaleD('M50 40 C48 28 43 15 37 8 L37 -1 L32 5 C26 6 19 10 13 16 C10 19 12 23 16 23 C21 22 26 20 31 21 C33 28 36 35 38 42 Z', 46, 32, 1.22);
const HORSE_EYES = (o) => `<circle cx="25.3" cy="6.4" r="1.5" fill="${o}"/><circle cx="8.2" cy="16.1" r="1" fill="${o}"/><path d="${scaleD('M38 4 C44 14 49 24 52 36', 46, 32, 1.22)}" stroke="${o}" stroke-width="2.6" fill="none" opacity=".45" stroke-linecap="round"/>`;
const BEASTS = {
  lion: {
    parts: [...LION_TAIL, ['p', MANE], ...BODY, ...HIND, ...PAWS_FORE, ['e', 32, 14, 9, 8.5, 0], ['e', 24, 17, 6.5, 5, 0]],
    details: (o) => `<circle cx="30" cy="11" r="1.4" fill="${o}"/><path d="M18 19 Q13 21 11 17" stroke="#c0242f" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M26 19 Q22 21 19 19" stroke="${o}" stroke-width=".8" fill="none"/>`,
    paws: [[9, 24], [13, 44], [30, 83], [58, 98]],
  },
  horse: {
    parts: [['s', 'M68 70 C86 74 92 88 84 100', 5], ...BODY, ...HIND, ...HOOF_FORE, ['p', HORSE_HEAD]],
    details: (o) => `${HORSE_EYES(o)}<path d="M70 74 C84 80 88 90 82 99" stroke="${o}" stroke-width="1" fill="none" opacity=".5"/>`,
    hooves: [[16, 34], [22, 52], [30, 83], [58, 98]],
  },
  stag: {
    parts: [['s', 'M36 8 C34 -1 38 -8 45 -14 M37 1 L29 -3 M39 -5 L33 -11 M42 -10 L48 -17', 2.4, '#8a6a3a'], ['s', 'M68 66 L74 61', 4], ...BODY, ...HIND, ...HOOF_FORE, ['s', 'M44 36 Q40 22 36 14', 10], ['e', 28, 14, 9.5, 5, -32], ['p', 'M36 10 L44 5 L40 14 Z']],
    details: (o) => `<circle cx="30" cy="11" r="1.1" fill="${o}"/>`,
    hooves: [[16, 34], [22, 52], [30, 83], [58, 98]],
  },
  griffin: {
    parts: [['p', 'M44 34 C48 14 62 2 86 0 C82 6 86 9 81 12 C87 15 82 20 77 20 C81 26 73 28 67 28 C67 34 59 38 50 40 Z'], ...LION_TAIL, ...BODY, ...HIND,
      ['s', 'M38 32 Q24 26 9 24', 4.5], ['s', 'M42 41 Q28 47 13 44', 4.5],
      ['s', 'M42 34 Q38 22 34 14', 9], ['e', 33, 11, 8, 7.5, 0], ['p', 'M27 7 L15 12 L18 17 L27 15 Z'], ['p', 'M36 5 L42 -3 L41 8 Z']],
    details: (o) => `<circle cx="30" cy="9" r="1.3" fill="${o}"/><path d="M52 34 C58 20 68 10 82 6 M56 36 C62 26 70 20 78 18" stroke="${o}" stroke-width=".8" fill="none" opacity=".6"/>`,
    talons: [[9, 24], [13, 44]], paws: [[30, 83], [58, 98]],
  },
  'sea-horse': {
    parts: [['p', 'M54 62 C70 76 60 90 72 96 C82 100 92 94 90 84 C89 78 83 77 80 82 C78 88 72 88 70 82 C68 74 72 68 62 56 Z'], ['p', 'M80 84 L94 76 L92 92 Z'],
      ['e', 50, 50, 12, 22, -28], ['e', 40, 34, 12, 11, 0], ...HOOF_FORE, ['p', HORSE_HEAD]],
    details: (o) => `${HORSE_EYES(o)}<path d="M40 6 L46 10 L44 15 L50 19 L48 25 L54 29" stroke="${o}" stroke-width="1.4" fill="none" opacity=".55"/><path d="M60 70 q4 2 6 0 M64 80 q4 2 6 0 M70 90 q4 2 6 0" stroke="${o}" stroke-width=".8" fill="none" opacity=".55"/>`,
    fins: [[16, 34], [22, 52]],
  },
  kangaroo: {
    parts: [['s', 'M60 80 C74 88 86 94 98 98', 8], ['e', 52, 58, 14, 25, -10], ['s', 'M46 36 Q44 28 41 23', 9], ['e', 39, 19, 8, 7, 0], ['e', 30, 22, 6, 4, -10],
      ['p', 'M40 14 L37 0 L45 12 Z'], ['p', 'M44 14 L47 1 L49 15 Z'], ['s', 'M44 46 Q34 48 28 44', 4], ['s', 'M46 54 Q36 58 30 56', 4], ['e', 58, 76, 11, 14, -20], ['s', 'M56 88 L36 98', 5], ['s', 'M64 88 L46 99', 5]],
    details: (o) => `<circle cx="37" cy="17" r="1.3" fill="${o}"/><circle cx="25" cy="21" r="1" fill="${o}"/>`,
  },
  eagle: {
    parts: [['p', 'M56 42 L66 28 L80 12 L96 -4 L92 8 L100 8 L90 18 L98 22 L86 28 L92 34 L78 36 L82 42 L68 44 L70 50 L58 50 Z'], ['p', 'M44 42 L34 28 L20 12 L4 -4 L8 8 L0 8 L10 18 L2 22 L14 28 L8 34 L22 36 L18 42 L32 44 L30 50 L42 50 Z'],
      ['p', 'M44 72 L38 96 L50 90 L62 96 L56 72 Z'], ['s', 'M46 74 L44 94', 4, GOLD], ['s', 'M54 74 L56 94', 4, GOLD], ['e', 50, 56, 13, 22, 0], ['e', 47, 36, 9, 8, 0], ['e', 44, 26, 8, 7.5, 0], ['p', 'M38 23 L28 27 L31 32 L38 30 Z', GOLD]],
    details: () => `<circle cx="42" cy="24" r="1.3" fill="#f4f1ea"/><path d="M28 30 Q25 33 27 35" stroke="#c0242f" stroke-width="1.4" fill="none"/><path d="M30 34 L18 26 M70 34 L82 26 M36 40 L22 34 M64 40 L78 34" stroke="rgba(255,255,255,.35)" stroke-width="1" fill="none"/>`,
    talons: [[44, 96], [56, 96]],
  },
};
function partSvg(p, fill, outline, out) {
  const [k] = p;
  const own = (k === 's' ? p[3] : k === 'p' ? p[2] : null) ?? fill;
  if (k === 's') return `<path d="${p[1]}" fill="none" stroke="${out ? outline : own}" stroke-width="${out ? p[2] + 2.4 : p[2]}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k === 'e') return `<ellipse cx="${p[1]}" cy="${p[2]}" rx="${p[3]}" ry="${p[4]}" transform="rotate(${p[5]} ${p[1]} ${p[2]})" fill="${out ? outline : own}"${out ? ` stroke="${outline}" stroke-width="2.4"` : ''}/>`;
  return `<path d="${p[1]}" fill="${out ? outline : own}"${out ? ` stroke="${outline}" stroke-width="2.4" stroke-linejoin="round"` : ''}/>`;
}
/** A beast in its 100-box (facing dexter). */
function beastBody(kind, fill) {
  const b = BEASTS[kind] ?? BEASTS.lion;
  const outline = fill === T('sable') || fill === '#26262b' ? '#000' : INK;
  const claws = (b.paws ?? []).map(([x, y]) => `<path d="M${x - 3} ${y} l-2 1.5 M${x - 3} ${y - 2} l-2.4 0 M${x - 3} ${y + 2} l-2 -0.5" stroke="${outline}" stroke-width=".9" fill="none"/>`).join('');
  const hooves = (b.hooves ?? []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${INK}"/>`).join('');
  const talons = (b.talons ?? []).map(([x, y]) => `<path d="M${x} ${y} l-4 3 M${x} ${y} l0 4 M${x} ${y} l4 3" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`).join('');
  const fins = (b.fins ?? []).map(([x, y]) => `<path d="M${x} ${y} l-6 -3 l2 5 l-5 2 Z" fill="${fill}" stroke="${outline}" stroke-width=".8"/>`).join('');
  return b.parts.map((p) => partSvg(p, fill, outline, true)).join('') + b.parts.map((p) => partSvg(p, fill, outline, false)).join('') + b.details(outline) + claws + hooves + talons + fins;
}
/** A beast as a charge, sized like the other charges (r: half its height). */
const beastCharge = (kind, cx, cy, r, c) => `<g transform="translate(${f(cx - r)} ${f(cy - r)}) scale(${f((2 * r) / 100)})">${beastBody(kind, c)}</g>`;

/** Draw a charge at (cx, cy), `size` its overall height (the old font size). */
export function chargeSvg(kind, cx, cy, size, fill) {
  const r = size * 0.46;
  switch (kind) {
    case 'mullet': return poly(starPts(5, 0.4), cx, cy + r * 0.08, r, fill, 0, edge(0.4));
    case 'estoile': {
      // Six wavy rays.
      const pts = starPts(6, 0.24);
      let d = `M${f(cx + pts[1][0] * r)} ${f(cy + pts[1][1] * r)}`;
      for (let i = 0; i < 6; i++) {
        const tip = pts[(2 * i + 2) % 12]; const inn = pts[(2 * i + 3) % 12]; const prev = pts[(2 * i + 1) % 12];
        const m1 = [(prev[0] + tip[0]) / 2 + tip[1] * 0.12, (prev[1] + tip[1]) / 2 - tip[0] * 0.12];
        const m2 = [(inn[0] + tip[0]) / 2 - tip[1] * 0.12, (inn[1] + tip[1]) / 2 + tip[0] * 0.12];
        d += ` Q${f(cx + m1[0] * r)} ${f(cy + m1[1] * r)} ${f(cx + tip[0] * r)} ${f(cy + tip[1] * r)} Q${f(cx + m2[0] * r)} ${f(cy + m2[1] * r)} ${f(cx + inn[0] * r)} ${f(cy + inn[1] * r)}`;
      }
      return `<path d="${d} Z" fill="${fill}"${edge(0.4)}/>`;
    }
    case 'crescent': return crescent(cx, cy, r, fill);
    case 'fleur': return fleur(cx, cy, r, fill);
    case 'rose': return rose(cx, cy, r * 0.95, fill);
    case 'tower': return tower(cx, cy, r, fill);
    case 'horse': return beastCharge('horse', cx, cy + r * 0.05, r * 1.3, fill);
    case 'lion': return beastCharge('lion', cx, cy + r * 0.05, r * 1.3, fill);
    case 'cross': return poly(CROSS_FORMEE, cx, cy, r * 0.9, fill, 0, edge(0.4));
    case 'anchor': return anchorShape(cx, cy, r, fill);
    case 'sun': return sun(cx, cy, r, fill);
    case 'heart': return `<path d="${unitPath(HEART, cx, cy, r * 0.92)}" fill="${fill}"${edge(0.4)}/>`;
    case 'key': return key(cx, cy, r, fill);
    case 'stag': return beastCharge('stag', cx, cy + r * 0.1, r * 1.25, fill);
    case 'eagle': return beastCharge('eagle', cx, cy + r * 0.05, r * 1.2, fill);
    default: return (MORE_CHARGES[kind] ?? ((x, y, rr, c) => poly(starPts(5, 0.4), x, y, rr, c)))(cx, cy, r, fill);
  }
}

/* ------------------------------------------------------------------ */
/* The shield                                                          */
/* ------------------------------------------------------------------ */

const SHIELD = 'M65 70 H135 V112 Q135 140 100 152 Q65 140 65 112 Z';
/** The part of the field in the second tincture, by division. */
const SECOND = {
  perPale: 'M100 60 H140 V160 H100 Z', perFess: 'M60 108 H140 V160 H60 Z', perBend: 'M60 64 L140 158 L60 158 Z',
  quarterly: 'M100 60 H140 V108 H100 Z M60 108 H100 V160 H60 Z', perChevron: 'M60 160 L100 100 L140 160 Z',
};
const ORDINARY = {
  fess: '<rect x="60" y="98" width="80" height="22"/>', pale: '<rect x="89" y="60" width="22" height="100"/>',
  bend: '<path d="M52 66 L66 54 L148 150 L134 162 Z"/>', chevron: '<path d="M56 146 L100 98 L144 146 L144 128 L100 80 L56 128 Z"/>',
  cross: '<rect x="91" y="60" width="18" height="100"/><rect x="60" y="100" width="80" height="18"/>',
  saltire: '<path d="M56 64 L68 56 L144 150 L132 158 Z M144 64 L132 56 L56 150 L68 158 Z"/>', chief: '<rect x="60" y="60" width="80" height="36"/>',
};
const SPOTS = {
  none: { 1: [[100, 108, 34]], 2: [[83, 104, 22], [117, 104, 22]], 3: [[82, 90, 20], [118, 90, 20], [100, 126, 20]] },
  fess: { 2: [[100, 84, 16], [100, 134, 16]], 3: [[82, 84, 15], [118, 84, 15], [100, 135, 15]] },
  pale: { 2: [[77, 106, 16], [123, 106, 16]], 3: [[77, 88, 15], [123, 88, 15], [77, 124, 15]] },
  bend: { 2: [[119, 84, 16], [80, 128, 16]], 3: [[112, 80, 14], [127, 97, 14], [80, 128, 15]] },
  chevron: { 3: [[80, 82, 15], [120, 82, 15], [100, 134, 15]] },
  cross: { 2: [[80, 85, 14], [120, 130, 14]], 3: [[80, 85, 14], [120, 85, 14], [80, 130, 14]] },
  saltire: { 2: [[100, 80, 14], [100, 136, 14]], 3: [[100, 80, 14], [77, 108, 14], [123, 108, 14]] },
  chief: { 1: [[100, 83, 18]], 2: [[86, 83, 15], [114, 83, 15]], 3: [[79, 83, 14], [100, 83, 14], [121, 83, 14]] },
};

/** Below a chief that bears its own charges. */
const UNDER_CHIEF = { 1: [[100, 124, 30]], 2: [[83, 122, 20], [117, 122, 20]], 3: [[81, 112, 17], [119, 112, 17], [100, 137, 15]] };
/** The masks a divided coat needs, under its key. */
const coatDefs = (a, id) => (a.division !== 'plain' ? `<clipPath id="second${id}"><path d="${SECOND[a.division]}"/></clipPath><mask id="first${id}"><rect x="0" y="0" width="200" height="220" fill="#fff"/><path d="${SECOND[a.division]}" fill="#000"/></mask>` : '');
function shieldBody(a, id) {
  const chief = a.chief && a.division === 'plain' ? a.chief : null;
  const spots = chief ? UNDER_CHIEF[a.count] ?? UNDER_CHIEF[1] : SPOTS[a.ordinary]?.[a.count] ?? SPOTS[a.ordinary]?.[3] ?? SPOTS.none[a.count] ?? SPOTS.none[1];
  const charges = (fill) => spots.map(([x, y, s]) => `<g data-charge="${a.charge}">${chargeSvg(a.charge, x, y, s, fill)}</g>`).join('');
  const marks = (fill) => `<g fill="${fill}">${ORDINARY[a.ordinary] ?? ''}</g>${charges(fill)}`;
  let b = `<rect x="60" y="60" width="80" height="100" fill="${T(a.field)}"/>`;
  if (a.division === 'plain') {
    if (a.ordinary === 'chief') b += `<g fill="${T(a.second)}">${ORDINARY.chief}</g>${charges(T(a.field))}`;
    else b += marks(T(a.second));
    if (chief) b += `<g fill="${T(chief.tincture)}" data-part="chief">${ORDINARY.chief}</g>${(SPOTS.chief[chief.count] ?? SPOTS.chief[1]).map(([x, y, sz]) => `<g data-charge="${chief.charge}">${chargeSvg(chief.charge, x, y, sz, T(chief.of))}</g>`).join('')}`;
  } else {
    // Counterchanged: each half shows the marks in the other half's tincture.
    b += `<path d="${SECOND[a.division]}" fill="${T(a.second)}"/>`;
    b += `<g mask="url(#first${id})">${marks(T(a.second))}</g><g clip-path="url(#second${id})">${marks(T(a.field))}</g>`;
  }
  return b;
}
/**
 * The shield's whole field: one coat, or two marshalled — impaled (the husband's on the dexter
 * half, the wife's on the sinister) or quartered (1 and 4 your own, 2 and 3 an heiress mother's).
 * Approximation: an impaled coat is narrowed to its half (its charges a little narrower too).
 * Returns { defs, body } in the shield's coordinates (60–140 by 60–160).
 */
function fieldSvg(a, id) {
  const m = a.marshal;
  if (!m) return { defs: coatDefs(a, id), body: shieldBody(a, id) };
  const parts = m.kind === 'impaled'
    ? [[m.dexter, 60, 60, 40, 100, 80, 110, 0.56, 0.8], [m.sinister, 100, 60, 40, 100, 120, 110, 0.56, 0.8]]
    : [[m.one, 60, 60, 40, 50, 80, 90, 0.5, 0.5], [m.two, 100, 60, 40, 50, 120, 90, 0.5, 0.5], [m.two, 60, 110, 40, 50, 80, 131, 0.5, 0.5], [m.one, 100, 110, 40, 50, 120, 131, 0.5, 0.5]];
  let defs = ''; let body = '';
  parts.forEach(([coat, x, y, w, h, qx, qy, sx, sy], i) => {
    const k = `${id}m${i}`;
    defs += `<clipPath id="part${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>${coatDefs(coat, k)}`;
    body += `<g clip-path="url(#part${k})" data-coat="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${T(coat.field)}"/><g transform="translate(${qx} ${qy}) scale(${sx} ${sy}) translate(-100 -110)">${shieldBody(coat, k)}</g></g>`;
  });
  body += m.kind === 'impaled' ? '<path d="M100 60 V160" stroke="rgba(0,0,0,.4)" stroke-width=".8"/>' : '<path d="M100 60 V160 M60 110 H140" stroke="rgba(0,0,0,.4)" stroke-width=".8"/>';
  return { defs, body };
}
/** A cadency mark at the honour point, a Scottish cadet's bordure, an augmentation's canton. */
function marksSvg(a, outline) {
  let b = '';
  if (a.bordure) b += `<path d="${outline}" fill="none" stroke="${T(a.bordure)}" stroke-width="14" data-part="bordure"/>`;
  if (a.augmentation) b += `<g data-part="canton"><rect x="60" y="60" width="30" height="34" fill="${T(a.augmentation.tincture)}" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>${chargeSvg(a.augmentation.charge, 76, 80, 20, T(a.augmentation.of))}</g>`;
  if (a.cadency) b += a.cadency === 'label' ? labelSvg(T(a.cadencyTincture ?? 'argent')) : `<g data-mark="${a.cadency}">${chargeSvg(a.cadency, 100, 80, 13, T(a.cadencyTincture ?? 'argent'))}</g>`;
  return b;
}
/** A woman's lozenge, with the coat set within it. */
const LOZENGE = 'M100 62 L138 111 L100 160 L62 111 Z';

/** A baronet's badge: argent, a sinister hand couped at the wrist and appaumy gules, on an escutcheon in the centre chief. */
function ulster() {
  const fingers = [[-3.3, -9.5], [-1.1, -10.5], [1.1, -10], [3.3, -8.5]].map(([x, top]) => `<rect x="${f(x - 1)}" y="${top}" width="2" height="${f(-3 - top)}" rx="1"/>`).join('');
  return `<g transform="translate(100 82)" data-charge="ulster"><path d="M-11 -12 H11 V2 Q11 12 0 16 Q-11 12 -11 2 Z" fill="#f1f1ee" stroke="#3a3a3a" stroke-width="1"/><g fill="#c0242f">${fingers}<path d="M-4.4 -5 H4.4 V5 Q4.4 9 0 9 Q-4.4 9 -4.4 5 Z"/><path d="M-4.2 0 L-8.2 -4.4 Q-9 -5.2 -8 -6 Q-7.2 -6.4 -6.4 -5.6 L-3.4 -2.4 Z"/><rect x="-3.6" y="9" width="7.2" height="2.6"/></g></g>`;
}

/* ------------------------------------------------------------------ */
/* Helm, torse, crest and mantling                                     */
/* ------------------------------------------------------------------ */

/** The helm, base on y = 0, about 31 high. */
function helmSvg(kind) {
  const gorget = (fill, stroke) => `<path d="M-15 -1 H15 L13 4 H-13 Z" fill="${fill}" stroke="${stroke}" stroke-width=".7"/>`;
  const profileShell = 'M-12 -1 C-13 -5 -12 -8 -15 -11 C-17 -15 -16 -20 -13 -22 C-11 -28 -4 -32 3 -31 C11 -30 15 -24 15 -16 C15 -9 13 -4 12 -1 Z';
  const affronty = 'M-13 -1 C-15 -10 -14 -27 0 -31 C14 -27 15 -10 13 -1 Z';
  switch (kind) {
    case 'esquire': // a gentleman's or esquire's: steel, in profile, the visor closed
      return `${gorget(STEEL, STEEL_D)}<path d="${profileShell}" fill="${STEEL}" stroke="${STEEL_D}" stroke-width=".9"/><path d="M-15.5 -15 L-1 -16 M-14 -11 L-2 -11.5" stroke="${STEEL_D}" stroke-width="1.3" stroke-linecap="round"/><path d="M-3 -26 C3 -29 10 -26 12 -18" stroke="#fff" stroke-width="1.2" opacity=".5" fill="none"/>${[[-8, -6], [-5, -6], [-2, -6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="${STEEL_D}"/>`).join('')}`;
    case 'knight': // a knight's or baronet's: steel, affronty, the visor raised and open
      return `${gorget(STEEL, STEEL_D)}<path d="${affronty}" fill="${STEEL}" stroke="${STEEL_D}" stroke-width=".9"/><path d="M-8 -4 C-9.5 -10 -9 -16 -7.5 -18.5 H7.5 C9 -16 9.5 -10 8 -4 Z" fill="#1d1f23"/><path d="M-10 -19 Q0 -25 10 -19 L9 -16 Q0 -21 -9 -16 Z" fill="#cfd6dd" stroke="${STEEL_D}" stroke-width=".7"/><path d="M0 -30 V-25" stroke="${STEEL_D}" stroke-width=".9"/><path d="M-6 -27 C-2 -29 3 -29 6 -27" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/>`;
    case 'peer': // a peer's: silver, garnished gold, with five gold bars, in profile
      return `${gorget(GOLD, GOLD_D)}<path d="${profileShell}" fill="${SILVER}" stroke="${GOLD_D}" stroke-width=".9"/><path d="M-14.5 -21 C-16.5 -15 -15.5 -8 -12 -4 L-1 -4 L-1 -22 Z" fill="#1d1f23"/>${[-13, -10.3, -7.6, -4.9, -2.2].map((x) => `<path d="M${x} -21.5 V-4" stroke="${GOLD}" stroke-width="1.3"/>`).join('')}<path d="M-14 -22 C-11 -29 -4 -32 3 -31" stroke="${GOLD}" stroke-width="1.2" fill="none"/>`;
    case 'royal': // the sovereign's: gold, affronty, barred
      return `${gorget(GOLD, GOLD_D)}<path d="${affronty}" fill="${GOLD}" stroke="${GOLD_D}" stroke-width=".9"/><path d="M-8 -4 C-9.5 -10 -9 -16 -7.5 -19 H7.5 C9 -16 9.5 -10 8 -4 Z" fill="#1d1f23"/>${[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) => `<path d="M${x} -19 V-4" stroke="${GOLD}" stroke-width="1.2"/>`).join('')}<path d="M-6 -27 C-2 -29 3 -29 6 -27" stroke="#fff" stroke-width="1" opacity=".45" fill="none"/>`;
    default: return '';
  }
}
/** The torse (wreath of the colours): six twists, metal first, on the crown of the helm (y = -31). */
function torseSvg(wreath) {
  const [m, c] = wreath.map(T);
  let s = '';
  for (let i = 0; i < 6; i++) { const x0 = -12 + i * 4; s += `<path d="M${x0} -26.5 L${x0 + 1.6} -32 L${x0 + 5.6} -32 L${x0 + 4} -26.5 Z" fill="${i % 2 ? c : m}" stroke="${INK}" stroke-width=".4"/>`; }
  return s;
}
/**
 * The mantling, flowing from the helm behind the shield: each side sweeps out from under the torse
 * and falls in three scalloped lobes, its curled ends showing the lining. top: where it leaves the
 * helm; bottom: where it ends; half: the half-width of what it falls behind.
 */
function mantlingSvg(m, top, bottom, half) {
  const out = T(m.outside); const lin = T(m.lining);
  const h = bottom - top; const X = (u) => f(100 + u); const Y = (v) => f(top + v * h);
  const H = half;
  const side = `M${X(4)} ${Y(0)} C${X(20)} ${Y(-0.06)} ${X(H + 4)} ${Y(0.02)} ${X(H + 14)} ${Y(0.2)} C${X(H + 22)} ${Y(0.3)} ${X(H + 20)} ${Y(0.4)} ${X(H + 9)} ${Y(0.41)}`
    + ` C${X(H + 17)} ${Y(0.47)} ${X(H + 24)} ${Y(0.58)} ${X(H + 15)} ${Y(0.7)} C${X(H + 9)} ${Y(0.74)} ${X(H + 15)} ${Y(0.82)} ${X(H + 11)} ${Y(0.9)}`
    + ` C${X(H + 7)} ${Y(0.98)} ${X(H)} ${Y(1.01)} ${X(H - 6)} ${Y(0.98)} L${X(H - 12)} ${Y(0.55)} L${X(-1)} ${Y(0.55)} L${X(-1)} ${Y(0)} Z`;
  const curl = (x1, y1, cx1, cy1, cx2, cy2, x2, y2) => `<path d="M${X(x1)} ${Y(y1)} C${X(cx1)} ${Y(cy1)} ${X(cx2)} ${Y(cy2)} ${X(x2)} ${Y(y2)} C${X((cx2 + x1) / 2)} ${Y((cy2 + y1) / 2 + 0.02)} ${X(x1)} ${Y(y1)} ${X(x1)} ${Y(y1)} Z" fill="${lin}" stroke="${INK}" stroke-width=".5"/>`;
  const curls = curl(H + 9, 0.41, H + 17, 0.4, H + 19, 0.33, H + 16, 0.27) + curl(H + 15, 0.7, H + 9, 0.73, H + 10, 0.79, H + 13, 0.84) + curl(H - 6, 0.98, H, 1.0, H + 6, 0.97, H + 9, 0.92);
  const folds = `<path d="M${X(14)} ${Y(0.04)} C${X(H)} ${Y(0.1)} ${X(H + 8)} ${Y(0.2)} ${X(H + 6)} ${Y(0.34)} M${X(H - 2)} ${Y(0.48)} C${X(H + 10)} ${Y(0.54)} ${X(H + 12)} ${Y(0.62)} ${X(H + 6)} ${Y(0.7)} M${X(H - 4)} ${Y(0.78)} C${X(H + 4)} ${Y(0.84)} ${X(H + 4)} ${Y(0.9)} ${X(H)} ${Y(0.95)}" stroke="rgba(0,0,0,.32)" stroke-width=".9" fill="none"/>`;
  const ermine = m.lining === 'ermine' ? [[H + 17, 0.33], [H + 11, 0.79], [H + 3, 0.98]].map(([u, v]) => `<path d="M${X(u)} ${f(top + v * h - 1.4)} l-.8 2.4 h1.6 Z" fill="#1d1d1d"/>`).join('') : '';
  // Filled whole, but outlined only along its free edge (the two halves meet unseen at the centre).
  const free = side.slice(0, side.indexOf(' L'));
  const one = `<path d="${side}" fill="${out}"/><path d="${free}" fill="none" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>${folds}${curls}${ermine}`;
  return `<g data-part="mantling">${one}<g transform="translate(200 0) scale(-1 1)">${one}</g></g>`;
}

/* ------------------------------------------------------------------ */
/* Coronets, hats, the chapeau                                         */
/* ------------------------------------------------------------------ */

/** Coronets of rank and the crowns: the band from y + 6 to y + 14 rests on what's below. */
function coronet(kind, y = 58, continental = false) {
  const band = `<rect x="78" y="${y + 6}" width="44" height="8" rx="2" fill="${GOLD}" stroke="${GOLD_D}" stroke-width=".6"/><g fill="#a3122a">${[86, 100, 114].map((x) => `<rect x="${x - 2}" y="${y + 8.5}" width="4" height="3" rx="1"/>`).join('')}</g>`;
  const pearl = (x, py = y + 3, r = 2.6) => `<circle cx="${x}" cy="${py}" r="${r}" fill="#f4f1ea" stroke="#999" stroke-width=".5"/>`;
  const leaf = (x) => `<path d="M${x - 4} ${y + 6} Q${x} ${y - 6} ${x + 4} ${y + 6} Z" fill="${GOLD}" stroke="${GOLD_D}" stroke-width=".5"/>`;
  const spike = (x, r = 2.6) => `<path d="M${x} ${y + 6} L${x} ${y - 4}" stroke="${GOLD}" stroke-width="1.5"/>${pearl(x, y - 6, r)}`;
  const crossP = (x, py, r) => poly(CROSS_FORMEE, x, py, r, GOLD, 0, edge(0.3));
  const fleurOn = (x, py, r) => fleur(x, py, r, GOLD);
  if (continental && ['baron', 'viscount', 'earl', 'marquess', 'duke'].includes(kind)) {
    // Continental coronets of rank: pearls on points for a baron (7) and a count (9); a viscount's
    // four pearls; a marquis's leaves and pearl trefoils; a duke's five leaves.
    switch (kind) {
      case 'baron': return band + [82, 88, 94, 100, 106, 112, 118].map((x) => spike(x, 2)).join('');
      case 'earl': return band + [80, 85, 90, 95, 100, 105, 110, 115, 120].map((x) => `<path d="M${x} ${y + 6} L${x} ${y - 2}" stroke="${GOLD}" stroke-width="1.2"/>${pearl(x, y - 4, 2)}`).join('');
      case 'viscount': return band + [84, 95, 105, 116].map((x) => pearl(x, y + 2, 3)).join('');
      case 'marquess': return band + [84, 100, 116].map(leaf).join('') + [92, 108].map((x) => pearl(x, y - 1, 1.8) + pearl(x - 2.4, y + 2.5, 1.8) + pearl(x + 2.4, y + 2.5, 1.8)).join('');
      default: return band + [80, 90, 100, 110, 120].map(leaf).join('');
    }
  }
  switch (kind) {
    case 'baron': return band + [84, 95, 105, 116].map((x) => pearl(x)).join('');
    case 'viscount': return band + [82, 88, 94, 100, 106, 112, 118].map((x) => pearl(x, y + 3, 2)).join('');
    case 'earl': return band + [83, 100, 117].map((x) => spike(x)).join('') + [91, 109].map(leaf).join('');
    case 'marquess': return band + [86, 114].map(leaf).join('') + spike(100) + pearl(93, y + 3, 2) + pearl(107, y + 3, 2);
    case 'duke': return band + [84, 100, 116].map(leaf).join('') + [92, 108].map((x) => `<path d="M${x - 3} ${y + 6} Q${x} ${y - 2} ${x + 3} ${y + 6} Z" fill="${GOLD}"/>`).join('');
    case 'royal': return band + [84, 100, 116].map((x) => crossP(x, y + 1.5, 4.2)).join('') + [92, 108].map((x) => fleurOn(x, y + 2, 4)).join('');
    case 'heir': return band + [84, 100, 116].map((x) => crossP(x, y + 1.5, 4)).join('') + [92, 108].map((x) => fleurOn(x, y + 2, 3.6)).join('') + `<path d="M80 ${y + 6} Q100 ${y - 14} 120 ${y + 6}" fill="none" stroke="${GOLD}" stroke-width="2.4"/>${crossP(100, y - 12, 3.4)}`;
    case 'sovereign': return `<path d="M78 ${y + 6} Q78 ${y - 18} 100 ${y - 18} Q122 ${y - 18} 122 ${y + 6} Z" fill="#a3122a"/>${band}${[84, 100, 116].map((x) => crossP(x, y + 1.5, 4)).join('')}<path d="M80 ${y + 6} Q100 ${y - 22} 120 ${y + 6} M100 ${y - 20} V${y + 6}" fill="none" stroke="${GOLD}" stroke-width="2.4"/><circle cx="100" cy="${y - 21}" r="2.6" fill="${GOLD}"/>${crossP(100, y - 26, 3.2)}`;
    default: return '';
  }
}

/** Ecclesiastical hats (the galero) with their tassels, and the papal tiara, over a shield whose top is at y = 70. */
function hat(kind) {
  if (kind === 'tiara') return `<path d="M90 64 Q88 32 100 26 Q112 32 110 64 Z" fill="#f4f1ea" stroke="#999"/>${[38, 48, 58].map((y) => `<rect x="${y === 38 ? 93 : 90}" y="${y}" width="${y === 38 ? 14 : 20}" height="4" fill="${GOLD}"/>`).join('')}${poly(CROSS_FORMEE, 100, 22, 3.6, GOLD)}`;
  const colour = { priest: '#1d1d1d', bishop: '#1f6b3a', cardinal: '#b3121f' }[kind];
  const rows = { priest: 1, bishop: 3, cardinal: 5 }[kind];
  let t = '';
  for (let r = 0; r < rows; r++) for (let i = 0; i <= r; i++) for (const side of [-1, 1]) t += `<circle cx="${f(100 + side * (40 + (i - r / 2) * 7))}" cy="${70 + r * 8}" r="3" fill="${colour}"/>`;
  return `<path d="M100 44 L${100 - 40} 70 M100 44 L${100 + 40} 70" stroke="${colour}" stroke-width="1.2"/><ellipse cx="100" cy="46" rx="26" ry="5" fill="${colour}"/><path d="M88 46 Q88 30 100 30 Q112 30 112 46 Z" fill="${colour}"/>${t}`;
}
/** A feudal baron's chapeau: a red cap of maintenance turned up ermine. */
const chapeauSvg = (y) => `<path d="M84 ${y + 8} Q84 ${y - 3} 100 ${y - 4} Q116 ${y - 3} 116 ${y + 8} Z" fill="#c0242f" stroke="#6b1018" stroke-width=".8"/><path d="M76 ${y + 9} Q76 ${y + 3} 84 ${y + 4} H116 Q124 ${y + 3} 124 ${y + 9} Q100 ${y + 15} 76 ${y + 9} Z" fill="#f4f1ea" stroke="#999" stroke-width=".6"/>${[82, 92, 102, 112, 120].map((x) => `<path d="M${x} ${y + 6.5} l-1 3 h2 Z" fill="#1d1d1d"/>`).join('')}`;

/* ------------------------------------------------------------------ */
/* Behind the shield                                                   */
/* ------------------------------------------------------------------ */

/** A fouled-free anchor along a line: ring and stock at (x1, y1), the arms and flukes at (x2, y2). */
function anchorAlong(x1, y1, x2, y2, c) {
  const L = Math.hypot(x2 - x1, y2 - y1); const ux = (x2 - x1) / L; const uy = (y2 - y1) / L; const nx = -uy; const ny = ux;
  const at = (t, o = 0) => `${f(x1 + ux * t + nx * o)} ${f(y1 + uy * t + ny * o)}`;
  const ring = `<circle cx="${f(x1 - ux * 4)}" cy="${f(y1 - uy * 4)}" r="4" fill="none" stroke="${c}" stroke-width="2"/>`;
  const shank = `<path d="M${at(0)} L${at(L)}" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`;
  const stock = `<path d="M${at(8, -11)} L${at(8, 11)}" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`;
  const arms = `<path d="M${at(L - 18, -15)} Q${at(L + 2, -13)} ${at(L)} Q${at(L + 2, 13)} ${at(L - 18, 15)}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`;
  const flukes = `<path d="M${at(L - 22, -16)} L${at(L - 13, -21)} L${at(L - 13, -11)} Z M${at(L - 22, 16)} L${at(L - 13, 21)} L${at(L - 13, 11)} Z" fill="${c}"/>`;
  return `<g stroke-linejoin="round">${ring}${shank}${stock}${arms}${flukes}</g>`;
}
/** Command insignia in saltire behind the shield, reaching past its corners (top, bottom, half: what they cross behind). */
function behind(kind, top, bottom, half) {
  const L = 100 - half - 10; const R = 100 + half + 10; const tY = top - 10; const bY = bottom + 4;
  switch (kind) {
    case 'swords': return swordAlong(L, bY, R, tY, STEEL, 1.6) + swordAlong(R, bY, L, tY, STEEL, 1.6);
    case 'batons': return batonAlong(L, bY, R, tY, GOLD, '#1f3f8f', 1.6) + batonAlong(R, bY, L, tY, GOLD, '#1f3f8f', 1.6);
    case 'anchors': return anchorAlong(L, tY, R, bY, GOLD) + anchorAlong(R, tY, L, bY, GOLD);
    case 'wings': { const y = top + (bottom - top) * 0.3; return `<path d="M${100 - half + 2} ${y} C${100 - half - 26} ${y - 12} ${100 - half - 40} ${y + 4} ${100 - half - 44} ${y + 22} C${100 - half - 30} ${y + 14} ${100 - half - 18} ${y + 16} ${100 - half} ${y + 18} Z" fill="${STEEL}" stroke="${STEEL_D}" stroke-width=".7"/><path d="M${100 + half - 2} ${y} C${100 + half + 26} ${y - 12} ${100 + half + 40} ${y + 4} ${100 + half + 44} ${y + 22} C${100 + half + 30} ${y + 14} ${100 + half + 18} ${y + 16} ${100 + half} ${y + 18} Z" fill="${STEEL}" stroke="${STEEL_D}" stroke-width=".7"/>`; }
    default: return '';
  }
}

/* ------------------------------------------------------------------ */
/* Circlet, badges, compartment, motto                                 */
/* ------------------------------------------------------------------ */

/** The circlet: a ring round the shield (outer radii A × B, band w), its motto reading round over the top; the Garter's with its buckle. */
function circletSvg(c, id, cy, A, B, w) {
  const am = A - w / 2; const bm = B - w / 2;
  const fs = f(w * 0.6); const tr = [am - w * 0.2, bm - w * 0.2];
  const p = (deg, [ra, rb] = [am, bm]) => { const t = (deg * Math.PI) / 180; return `${f(100 + ra * Math.sin(t))} ${f(cy - rb * Math.cos(t))}`; };
  const band = `<ellipse cx="100" cy="${cy}" rx="${f(am)}" ry="${f(bm)}" fill="none" stroke="${c.colour}" stroke-width="${w}"/><ellipse cx="100" cy="${cy}" rx="${A}" ry="${B}" fill="none" stroke="${GOLD}" stroke-width=".9"/><ellipse cx="100" cy="${cy}" rx="${A - w}" ry="${B - w}" fill="none" stroke="${GOLD}" stroke-width=".9"/>`;
  const text = `<path id="circ${id}" d="M${p(-150, tr)} A${f(tr[0])} ${f(tr[1])} 0 1 1 ${p(150, tr)}" fill="none"/><text font-size="${fs}" font-weight="700" font-family="Georgia, 'Times New Roman', serif" fill="${GOLD}" letter-spacing=".9"><textPath href="#circ${id}" startOffset="50%" text-anchor="middle">${esc(c.motto)}</textPath></text>`;
  // The Garter's buckle at the foot, its end hanging down; other circlets close with a clasp.
  const foot = c.garter
    ? `<g transform="translate(${p(-168)}) rotate(-12)"><rect x="-6" y="-${w / 2 + 1}" width="12" height="${w + 2}" rx="1.5" fill="none" stroke="${GOLD}" stroke-width="1.6"/><path d="M-1 -${w / 2} V${w / 2}" stroke="${GOLD}" stroke-width="1.4"/></g><path d="M${f(100 - 4)} ${f(cy + B - 2)} L${f(100 - 9)} ${f(cy + B + 14)} L${f(100 - 3)} ${f(cy + B + 19)} L${f(100 + 3)} ${f(cy + B + 13)} L${f(100 + 4)} ${f(cy + B - 2)} Z" fill="${c.colour}" stroke="${GOLD}" stroke-width=".8"/>`
    : `<circle cx="100" cy="${f(cy + bm)}" r="${f(w * 0.42)}" fill="${GOLD}" stroke="${GOLD_D}" stroke-width=".6"/>`;
  return `<g data-part="circlet">${band}${text}${foot}</g>`;
}
/** A short length of the honour's own ribbon: its stripes, left to right. */
function ribbonRect(stripes, x, y, w, h) {
  const total = stripes.reduce((s, [, sw]) => s + sw, 0) || 1;
  let at = x;
  return stripes.map(([c, sw]) => { const width = (w * sw) / total; const r = `<rect x="${f(at)}" y="${f(y)}" width="${f(width)}" height="${f(h)}" fill="${c}"/>`; at += width; return r; }).join('') + `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="none" stroke="#5a3d0c" stroke-width=".3"/>`;
}
/** An n-armed star of bifurcated (swallow-tailed) arms, as on the Légion d'honneur and St Michael and St George. */
function forkedStar(cx, cy, r, n, fill, metal) {
  const arm = [[-0.08, -0.26], [-0.3, -1], [0, -0.8], [0.3, -1], [0.08, -0.26]];
  let s = '';
  for (let i = 0; i < n; i++) s += poly(arm, cx, cy, r, fill, (360 / n) * i, ` stroke="${metal}" stroke-width="${f(r * 0.09)}" stroke-linejoin="round"`);
  for (let i = 0; i < n * 2; i++) { const a = ((-90 + (360 / n) * Math.floor(i / 2) + (i % 2 ? 1 : -1) * (180 / n) * 0.55) * Math.PI) / 180; s += `<circle cx="${f(cx + Math.cos(a) * r * 1.02)}" cy="${f(cy + Math.sin(a) * r * 1.02)}" r="${f(r * 0.07)}" fill="${metal}"/>`; }
  return s;
}
const maltese = (cx, cy, r, fill, metal) => [0, 90, 180, 270].map((d) => poly([[0, 0], [-0.48, -1], [0, -0.74], [0.48, -1]], cx, cy, r, fill, d, ` stroke="${metal}" stroke-width="${f(r * 0.08)}" stroke-linejoin="round"`)).join('');
const pattee = (cx, cy, r, fill, metal, w = 0.09) => poly(CROSS_FORMEE, cx, cy, r, fill, 0, ` stroke="${metal}" stroke-width="${f(r * w)}" stroke-linejoin="round"`);
const PATONCE = [[-0.13, -0.13], [-0.26, -0.72], [-0.48, -0.86], [-0.2, -0.86], [0, -1], [0.2, -0.86], [0.48, -0.86], [0.26, -0.72], [0.13, -0.13]];
const patonce = (cx, cy, r, fill, metal) => [0, 90, 180, 270].map((d) => poly(PATONCE, cx, cy, r, fill, d, ` stroke="${metal}" stroke-width="${f(r * 0.08)}" stroke-linejoin="round"`)).join('');
const disc = (cx, cy, r, fill, ring = null, ringW = 0.22) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${ring ? ` stroke="${ring}" stroke-width="${f(r * ringW)}"` : edge(0.3)}/>`;
/** Each order's badge, drawn as it looks (b.design from Heraldry.js badgeDesign). */
function badgeArt(b, cx, cy, r) {
  const m = METAL[b.metal] ?? GOLD;
  switch (b.design) {
    case 'legion': { // five double-pointed arms of white enamel, a green wreath between, ensigned by a wreath (or the crown, under the Empires and the kings)
      const y = b.year ?? 2000; const crowned = (y >= 1804 && y < 1848) || (y >= 1852 && y < 1871);
      const wreath = [0, 1, 2, 3, 4].map((i) => { const a = ((-54 + i * 72) * Math.PI) / 180; return `<circle cx="${f(cx + Math.cos(a) * r * 0.55)}" cy="${f(cy + Math.sin(a) * r * 0.55)}" r="${f(r * 0.13)}" fill="#2f7d3b"/>`; }).join('');
      const top = crowned ? littleCrown(cx, cy - r * 1.22, r * 0.38, m) : `<ellipse cx="${f(cx)}" cy="${f(cy - r * 1.18)}" rx="${f(r * 0.4)}" ry="${f(r * 0.22)}" fill="none" stroke="#2f7d3b" stroke-width="${f(r * 0.14)}"/>`;
      return `${top}${wreath}${forkedStar(cx, cy, r, 5, ENAMEL, m)}${disc(cx, cy, r * 0.3, m, '#1f3f8f', 0.3)}`;
    }
    case 'onm': return `${forkedStar(cx, cy, r, 6, '#1f5fbf', m)}${disc(cx, cy, r * 0.28, m, '#1f5fbf', 0.25)}`;
    case 'obe': return `${patonce(cx, cy, r, b.metal === 'silver' ? SILVER : '#c9ccd2', m)}${disc(cx, cy, r * 0.3, m, '#c2406f', 0.3)}`;
    case 'bath': return /Military/.test(b.name) ? `${maltese(cx, cy, r, ENAMEL, m)}${disc(cx, cy, r * 0.3, m, '#b3122a', 0.3)}` : `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.72)}" ry="${f(r * 0.92)}" fill="${m}"${edge(0.3)}/>${disc(cx, cy, r * 0.4, '#b3122a', m, 0.2)}`;
    case 'smg': return `${littleCrown(cx, cy - r * 1.2, r * 0.38, m)}${forkedStar(cx, cy, r, 7, ENAMEL, m)}${disc(cx, cy, r * 0.32, '#1f5fbf', '#b3122a', 0.25)}`;
    case 'rvo': return `${maltese(cx, cy, r, ENAMEL, m)}<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.28)}" ry="${f(r * 0.36)}" fill="#b3122a" stroke="#1f3f8f" stroke-width="${f(r * 0.1)}"/>`;
    case 'om': return `${littleCrown(cx, cy - r * 1.2, r * 0.4, GOLD)}${pattee(cx, cy, r, '#b3122a', GOLD)}${disc(cx, cy, r * 0.36, '#1f3f8f', GOLD, 0.2)}`;
    case 'ch': return `${littleCrown(cx, cy - r * 1.22, r * 0.4, GOLD)}<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.7)}" ry="${f(r * 0.95)}" fill="${GOLD}"${edge(0.3)}/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.45)}" ry="${f(r * 0.68)}" fill="#2f7d3b"/>`;
    case 'dso': return `<path d="${[0, 90, 180, 270].map((d) => { const a = (d * Math.PI) / 180; const pt = (x, y) => `${f(cx + r * (x * Math.cos(a) - y * Math.sin(a)))} ${f(cy + r * (x * Math.sin(a) + y * Math.cos(a)))}`; return `M${pt(-0.14, -0.14)} L${pt(-0.42, -0.92)} Q${pt(0, -1.1)} ${pt(0.42, -0.92)} L${pt(0.14, -0.14)} Z`; }).join(' ')}" fill="${ENAMEL}" stroke="${GOLD}" stroke-width="${f(r * 0.1)}"/>${disc(cx, cy, r * 0.32, '#b3122a', '#2f7d3b', 0.3)}${littleCrown(cx, cy + r * 0.04, r * 0.16, GOLD)}`;
    case 'kb': return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.74)}" ry="${f(r * 0.96)}" fill="#c8102e" stroke="${GOLD}" stroke-width="${f(r * 0.16)}"/><path d="M${f(cx)} ${f(cy - r * 0.7)} V${f(cy + r * 0.7)} M${f(cx - r * 0.3)} ${f(cy + r * 0.3)} H${f(cx + r * 0.3)}" stroke="${GOLD}" stroke-width="${f(r * 0.14)}"/>`;
    case 'australia': return `${littleCrown(cx, cy - r * 1.18, r * 0.38, GOLD)}${disc(cx, cy, r * 0.92, GOLD, '#1f5fbf', 0.24)}${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3; return `<circle cx="${f(cx + Math.cos(a) * r * 0.35)}" cy="${f(cy + Math.sin(a) * r * 0.35)}" r="${f(r * 0.12)}" fill="#f2c400"/>`; }).join('')}`;
    case 'canada': return `${littleCrown(cx, cy - r * 1.2, r * 0.38, GOLD)}${[0, 60, 120].map((d) => `<rect x="${f(cx - r * 0.26)}" y="${f(cy - r)}" width="${f(r * 0.52)}" height="${f(r * 2)}" rx="${f(r * 0.1)}" fill="${ENAMEL}" stroke="${GOLD}" stroke-width="${f(r * 0.07)}" transform="rotate(${d} ${f(cx)} ${f(cy)})"/>`).join('')}${disc(cx, cy, r * 0.42, '#fff', '#c8102e', 0.14)}${glyph('🍁', cx, cy, r * 0.28, '#c8102e')}`;
    case 'nzom': return `${pattee(cx, cy, r, ENAMEL, GOLD)}${disc(cx, cy, r * 0.32, '#2f7d3b', GOLD, 0.2)}`;
    case 'bvk': return `${pattee(cx, cy, r, '#c8102e', GOLD, 0.12)}${disc(cx, cy, r * 0.34, GOLD)}${glyph('🦅', cx, cy, r * 0.24, '#1d1d1d')}`;
    case 'omri': return `${pattee(cx, cy, r, ENAMEL, GOLD, 0.12)}${disc(cx, cy, r * 0.32, GOLD, '#1f6f43', 0.25)}`;
    case 'risingSun': return `${[...Array(16)].map((_, i) => { const a = ((i * 22.5 - 90) * Math.PI) / 180; return `<path d="M${f(cx + Math.cos(a - 0.14) * r * 0.36)} ${f(cy + Math.sin(a - 0.14) * r * 0.36)} L${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)} L${f(cx + Math.cos(a + 0.14) * r * 0.36)} ${f(cy + Math.sin(a + 0.14) * r * 0.36)} Z" fill="${ENAMEL}" stroke="${GOLD}" stroke-width="${f(r * 0.05)}"/>`; }).join('')}${disc(cx, cy, r * 0.32, '#c8102e', GOLD, 0.18)}`;
    case 'star': return `${poly(starPts(8, 0.5), cx, cy, r, m, 0, edge(0.3))}${disc(cx, cy, r * 0.34, b.colour, m, 0.18)}`;
    case 'rose': return rose(cx, cy, r * 0.9, '#b3122a');
    case 'eagle': return `${maltese(cx, cy, r, b.colour, m)}${disc(cx, cy, r * 0.36, m)}${glyph('🦅', cx, cy, r * 0.26, '#1d1d1d')}`;
    case 'vc': return `${pattee(cx, cy, r, METAL.bronze, '#5e3c1c', 0.1)}${littleCrown(cx, cy - r * 0.05, r * 0.26, '#6e4824')}`;
    case 'gc': return `<path d="M${f(cx - r * 0.2)} ${f(cy - r)} H${f(cx + r * 0.2)} V${f(cy - r * 0.2)} H${f(cx + r)} V${f(cy + r * 0.2)} H${f(cx + r * 0.2)} V${f(cy + r)} H${f(cx - r * 0.2)} V${f(cy + r * 0.2)} H${f(cx - r)} V${f(cy - r * 0.2)} H${f(cx - r * 0.2)} Z" fill="${SILVER}"${edge(0.3)}/>${disc(cx, cy, r * 0.38, '#5f86c4', SILVER, 0.2)}`;
    case 'moh': return `${disc(cx, cy, r * 0.95, 'none', '#2f7d3b', 0.14)}${poly(starPts(5, 0.42, 90), cx, cy, r, GOLD, 0, edge(0.3))}`;
    case 'mc': return `${pattee(cx, cy, r * 0.95, SILVER, '#7d848c', 0.08)}${[0, 90, 180, 270].map((d) => { const a = ((d - 90) * Math.PI) / 180; return littleCrown(cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98, r * 0.2, SILVER); }).join('')}`;
    case 'dfc': return `${[0, 90, 180, 270].map((d) => poly([[-0.12, -0.12], [-0.12, -0.7], [-0.32, -0.86], [-0.12, -0.84], [0, -1], [0.12, -0.84], [0.32, -0.86], [0.12, -0.7], [0.12, -0.12]], cx, cy, r, SILVER, d, edge(0.25))).join('')}<path d="M${f(cx - r * 0.95)} ${f(cy - r * 0.05)} Q${f(cx - r * 0.5)} ${f(cy - r * 0.35)} ${f(cx)} ${f(cy)} Q${f(cx + r * 0.5)} ${f(cy - r * 0.35)} ${f(cx + r * 0.95)} ${f(cy - r * 0.05)}" stroke="${SILVER}" stroke-width="${f(r * 0.22)}" fill="none"/>`;
    case 'croixDeGuerre': return `${swordAlong(cx - r * 0.9, cy + r * 0.9, cx + r * 0.9, cy - r * 0.9, METAL.bronze, r / 9)}${swordAlong(cx + r * 0.9, cy + r * 0.9, cx - r * 0.9, cy - r * 0.9, METAL.bronze, r / 9)}${pattee(cx, cy, r * 0.8, METAL.bronze, '#5e3c1c', 0.1)}${disc(cx, cy, r * 0.28, METAL.bronze, '#5e3c1c', 0.15)}`;
    case 'dsc': return `${pattee(cx, cy, r * 0.95, SILVER, '#7d848c', 0.08)}${disc(cx, cy, r * 0.3, SILVER)}`;
    case 'cgc': return `${disc(cx, cy, r * 0.75, 'none', '#7d848c', 0.12)}${pattee(cx, cy, r * 0.95, SILVER, '#7d848c', 0.08)}`;
    case 'viceRegal': return `${littleCrown(cx, cy - r * 1.18, r * 0.4, GOLD)}${disc(cx, cy, r, '#1f2b6f', GOLD, 0.14)}${beastCharge('lion', cx, cy, r * 0.62, GOLD)}`;
    case 'medal': return disc(cx, cy, r * 0.85, m, 'rgba(0,0,0,.3)', 0.1);
    default: return `${pattee(cx, cy, r, b.colour, m)}${disc(cx, cy, r * 0.3, m)}`;
  }
}
function badgeSvg(b, x, top, big = false) {
  const w = big ? 7.5 : 6.4; const h = big ? 8 : 7; const r = big ? 7 : 5.4;
  return `<g data-badge="${esc(b.design)}">${ribbonRect(b.ribbon ?? [[b.colour, 1]], x - w / 2, top, w, h)}${badgeArt(b, x, top + h + r * 1.05, r)}</g>`;
}
const motto = (text, id, y) => `<g transform="translate(0 ${f(y - 184)})"><path d="M40 192 Q48 184 56 190 L144 190 Q152 184 160 192 Q152 206 144 202 L56 202 Q48 206 40 192 Z" fill="#f4ecd6" stroke="#8a7a5a"/><path d="M48 193 L56 190 L56 202 Z M152 193 L144 190 L144 202 Z" fill="#d9ccaa"/><path id="motto${id}" d="M50 199 H150" fill="none"/><text font-size="8" font-style="italic" font-family="Georgia, serif" fill="#3a2e1a"><textPath href="#motto${id}" startOffset="50%" text-anchor="middle">${esc(text)}</textPath></text></g>`;

/** A kamon: the family crest in a ring (the imperial chrysanthemum for the imperial house). */
export function monSvg(a, { size = 140, title = 'Kamon' } = {}) {
  const petals = a.imperial ? Array.from({ length: 16 }, (_, i) => `<ellipse cx="100" cy="62" rx="7" ry="30" fill="${GOLD}" stroke="${GOLD_D}" stroke-width=".8" transform="rotate(${i * 22.5} 100 100)"/>`).join('') + `<circle cx="100" cy="100" r="14" fill="${GOLD}" stroke="${GOLD_D}"/>` : '';
  const body = a.imperial ? petals : `<circle cx="100" cy="100" r="62" fill="#f4f1ea"/><circle cx="100" cy="100" r="62" fill="none" stroke="#1d1d1d" stroke-width="9"/>${chargeSvg(a.charge, 100, 100, 68, '#1d1d1d')}`;
  return `<svg class="arms-svg" viewBox="30 30 140 140" width="${size}" height="${size}" role="img" aria-label="${esc(title)}">${body}</svg>`;
}

/* ------------------------------------------------------------------ */
/* The whole achievement                                               */
/* ------------------------------------------------------------------ */

/** Where the badges go: the circlet's own hangs from its foot at the centre, the rest in rows below the shield, between the supporters' feet. */
function badgeLayout(list, top, width) {
  const gap = 14;
  const pendant = list.find((b) => b.pendant);
  const rest = list.filter((b) => !b.pendant);
  const perRow = Math.max(2, Math.floor(width / gap) + 1);
  const out = [];
  let rowTop = top;
  if (pendant) {
    // The pendant at the centre; the first others either side of it, the rest in rows below.
    out.push({ b: pendant, x: 100, top: rowTop, big: true });
    const beside = rest.splice(0, Math.min(rest.length, (perRow - 1) & ~1));
    beside.forEach((b, i) => out.push({ b, x: 100 + (i % 2 ? 1 : -1) * gap * (Math.floor(i / 2) + 1.2), top: rowTop + 2 }));
    rowTop += 24;
  }
  for (let i = 0; i < rest.length; i += perRow) {
    const row = rest.slice(i, i + perRow);
    row.forEach((b, j) => out.push({ b, x: 100 + (j - (row.length - 1) / 2) * gap, top: rowTop }));
    rowTop += 20;
  }
  return { items: out, bottom: out.length ? rowTop : top };
}

/** The whole achievement. size: the drawn width in px. */
export function armsSvg(a, { size = 180, title = 'Coat of arms' } = {}) {
  if (a.mon) return monSvg(a, { size: Math.round(size * 0.8), title });
  const id = ++uid;
  const cy = 111;
  const ring = Boolean(a.circlet);
  // Inside a circlet the shield is drawn smaller, so the ring clears its corners.
  const s = ring ? 0.82 : 1;
  const RA = 52; const RB = 60; const RW = 10;
  const shTop = cy - 41 * s; const shBot = cy + 41 * s; const shHalf = 35 * s;
  const top = ring ? cy - RB : shTop; const bottom = ring ? cy + RB : shBot; const half = ring ? RA : shHalf;
  const helmKind = a.hat ? null : a.helm;

  // Upwards from the shield (or the circlet). A peer's coronet rests on the shield and the helm on
  // the coronet; a feudal baron's chapeau likewise. Royal crowns and coronets go on the helm itself,
  // in place of the torse, with the crest on top (as in the royal arms).
  const royalCrown = ['sovereign', 'heir', 'royal'].includes(a.coronet) && Boolean(helmKind);
  const coronetY = top - 12;
  const helmBase = a.coronet && !royalCrown ? top - 12 : a.chapeau ? top - 12 : ring ? top - 3 : top - 2;
  let minY = top - 4;
  let upper = '';
  let mantle = '';
  if (a.hat) { upper = `<g transform="translate(0 ${f(top - 70)})">${hat(a.hat)}</g>`; minY = top - 48; }
  else {
    if (helmKind) {
      const crownY = helmBase - 44; // its band (y + 6 to y + 14) on the crown of the helm
      const crestY = royalCrown ? crownY - (a.coronet === 'royal' ? 8 : 38) : helmBase - 42;
      const helmPart = `<g transform="translate(100 ${f(helmBase)})" data-part="helm" data-helm="${helmKind}">${helmSvg(helmKind)}${a.crest && !royalCrown ? torseSvg(a.crest.wreath) : ''}</g>`;
      const crest = a.crest ? `<g data-part="crest">${chargeSvg(a.crest.charge, 100, crestY, 22, T(a.crest.tincture))}</g>` : '';
      upper += helmPart + crest + (royalCrown ? coronet(a.coronet, crownY, false) : '');
      minY = Math.min(minY, a.crest ? crestY - 14 : helmBase - 34, royalCrown ? crownY - 30 : Infinity);
      if (a.mantling) mantle = mantlingSvg(a.mantling, helmBase - 26, top + (bottom - top) * 0.74, half);
    }
    if (a.coronet && !royalCrown) { upper += coronet(a.coronet, coronetY, a.continental); minY = Math.min(minY, coronetY - 28); }
    else if (a.chapeau) upper = chapeauSvg(top - 14) + upper;
  }

  // Supporters stand on a compartment just below the shield; the badges hang between their feet.
  const sup = Boolean(a.supporters);
  // Their forepaws touch the shield's edge; heads and bodies stand clear of it.
  const k = 0.88;
  const oxL = 100 - half - 3 - 84 * k;
  const compY = bottom + 10;
  // Below a circlet the badges hang from its foot; the Garter's buckle-end hangs there, so they go lower.
  const hasPendant = (a.badges ?? []).some((b) => b.pendant);
  const layout = badgeLayout(a.badges ?? [], !ring ? shBot + 1 : hasPendant ? bottom - 4 : a.circlet.garter ? bottom + 20 : bottom + 3, sup ? 2 * (100 - (oxL + 70 * k)) - 8 : 120);
  const mottoY = Math.max(layout.bottom + 2, sup ? compY + 4 : bottom + 6);
  const maxY = mottoY + 22;
  let minX = 0;
  let supporters = '';
  let compartment = '';
  if (sup) {
    const kind = { lions: 'lion', horses: 'horse', griffins: 'griffin', stags: 'stag', 'sea-horses': 'sea-horse', eagles: 'eagle', kangaroos: 'kangaroo' }[a.supporters] ?? 'lion';
    const fill = { lion: T('or'), griffin: T('or'), stag: '#8b5a2b', horse: T('argent'), 'sea-horse': T('argent'), eagle: T('sable'), kangaroo: '#a8683a' }[kind];
    const oy = compY - 100 * k;
    // The dexter supporter faces the shield (turned to sinister); the sinister one is its mirror image.
    const left = `<g transform="translate(${f(oxL + 100 * k)} ${f(oy)}) scale(${-k} ${k})">${beastBody(kind, fill)}</g>`;
    supporters = `<g data-part="supporters" data-supporter="${kind}">${left}<g transform="translate(200 0) scale(-1 1)">${left}</g></g>`;
    minX = Math.min(0, oxL - 2);
    minY = Math.min(minY, oy - (kind === 'stag' ? 14 : 2) * k);
    const L = oxL + 18 * k; const R = 200 - L;
    compartment = `<path d="M${f(L - 6)} ${f(compY + 9)} C${f(L - 2)} ${f(compY - 3)} ${f(L + 30)} ${f(compY - 2)} 100 ${f(compY - 1)} C${f(R - 30)} ${f(compY - 2)} ${f(R + 2)} ${f(compY - 3)} ${f(R + 6)} ${f(compY + 9)} Z" fill="#3f7d3a" stroke="#24502a" stroke-width=".8"/>${[0.12, 0.3, 0.7, 0.88].map((t) => { const x = L + (R - L) * t; return `<path d="M${f(x - 3)} ${f(compY + 1)} l1.5 -4 l1.5 4 l1.5 -3.5 l1.5 3.5" stroke="#5fa35a" stroke-width=".8" fill="none"/>`; }).join('')}`;
  }

  const outline = a.lozenge ? LOZENGE : SHIELD;
  const field = fieldSvg(a, id);
  const defs = `<defs><clipPath id="shield${id}"><path d="${outline}"/></clipPath>${field.defs}</defs>`;
  // On a lozenge the coat is set a little smaller, over its field (and division) drawn full size.
  const underlay = a.lozenge ? (a.marshal ? `<rect x="60" y="60" width="80" height="100" fill="${T((a.marshal.sinister ?? a.marshal.one).field)}"/>` : `<rect x="60" y="60" width="80" height="100" fill="${T(a.field)}"/>${a.division !== 'plain' ? `<path d="${SECOND[a.division]}" fill="${T(a.second)}"/>` : ''}`) : '';
  const inner = `${field.body}${marksSvg(a, SHIELD)}${a.baronet ? ulster() : ''}`;
  const fieldG = a.lozenge ? `${underlay}<g transform="translate(100 111) scale(.74) translate(-100 -111)">${inner}</g>` : inner;
  // The keys of Peter, gold and silver, crossed behind the shield.
  const keyLine = (colour, flip) => `<g transform="${flip ? 'translate(200 0) scale(-1 1)' : ''}" stroke="${colour}" fill="none" stroke-width="4" stroke-linecap="round"><path d="M56 168 L146 60"/><circle cx="50" cy="175" r="8"/><path d="M140 67 L148 74 M133 75 L141 82"/></g>`;
  const keys = a.hat === 'tiara' ? keyLine(GOLD, false) + keyLine('#c9ced6', true) : '';
  const shieldG = `<g transform="translate(100 ${cy}) scale(${s}) translate(-100 -${cy})" data-part="shield" data-shape="${a.lozenge ? 'lozenge' : 'shield'}"><g clip-path="url(#shield${id})">${fieldG}</g><path d="${outline}" fill="none" stroke="#3a3a3a" stroke-width="${f(1.4 / s)}"/></g>`;
  const badges = layout.items.map(({ b, x, top: t, big }) => badgeSvg(b, x, t, big)).join('');

  const X0 = f(minX); const W = f(200 - 2 * minX); const Y0 = f(minY - 2); const H = f(maxY - minY + 4);
  return `<svg class="arms-svg" viewBox="${X0} ${Y0} ${W} ${H}" width="${size}" height="${Math.round((size * H) / W)}" role="img" aria-label="${esc(title)}">${defs}
    ${mantle}${behind(a.behind, top, bottom, half)}${keys}${compartment}${supporters}
    ${shieldG}${ring ? circletSvg(a.circlet, id, cy, RA, RB, RW) : ''}${upper}${badges}${motto(a.motto, id, mottoY)}</svg>`;
}
