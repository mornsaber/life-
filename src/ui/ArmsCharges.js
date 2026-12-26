/**
 * More heraldic charges, each drawn as SVG shapes (never a font glyph): the charges heralds use
 * for a name, a calling, a home and a faith (modules/world/HeraldicDesign.js), and the marks of
 * cadency. Every function draws at (cx, cy) with half-size r, in the fill given, in the same unit
 * box as the charges in ui/Arms.js (y downward, beasts and birds facing dexter, the viewer's left).
 */
const f = (n) => Math.round(n * 100) / 100;
const edge = (w = 0.4) => ` stroke="rgba(0,0,0,.35)" stroke-width="${w}" stroke-linejoin="round"`;
const PAIR = /(-?\d*\.?\d+) (-?\d*\.?\d+)/g;
/** A path given in the unit box, placed at (cx, cy) with half-size r. */
const U = (d, cx, cy, r) => d.replace(PAIR, (_, x, y) => `${f(cx + Number(x) * r)} ${f(cy + Number(y) * r)}`);
/** A unit path turned by deg, scaled by k and moved to (ox, oy), still in the unit box. */
const turn = (d, deg, ox = 0, oy = 0, k = 1) => {
  const a = (deg * Math.PI) / 180; const co = Math.cos(a); const si = Math.sin(a);
  return d.replace(PAIR, (_, x, y) => `${f(ox + k * (Number(x) * co - Number(y) * si))} ${f(oy + k * (Number(x) * si + Number(y) * co))}`);
};
const path = (d, cx, cy, r, c, extra = '') => `<path d="${U(d, cx, cy, r)}" fill="${c}"${edge()}${extra}/>`;
const line = (d, cx, cy, r, c, w) => `<path d="${U(d, cx, cy, r)}" fill="none" stroke="${c}" stroke-width="${f(r * w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A stroke with a dark outline under it, so it reads on a charge of its own tincture. */
const outlined = (d, cx, cy, r, c, w) => `<path d="${U(d, cx, cy, r)}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="${f(r * w + 0.8)}" stroke-linecap="round"/>${line(d, cx, cy, r, c, w)}`;
const circle = (x, y, rr, c, extra = edge()) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${c}"${extra}/>`;
const ring = (x, y, rr, c, w) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="none" stroke="${c}" stroke-width="${f(w)}"/>`;
const DARK = 'rgba(0,0,0,.45)';
const FLAME = '#e8742a';
const LEAF = 'M0 -1 C0.5 -0.95 0.55 -0.35 0 0 C-0.55 -0.35 -0.5 -0.95 0 -1 Z';

/* Canines and birds: one silhouette each, facing dexter. */
const CANINE = 'M-0.95 -0.3 L-0.7 -0.4 L-0.62 -0.64 L-0.52 -0.42 C-0.3 -0.38 -0.25 -0.2 -0.1 -0.2 C0.25 -0.25 0.5 -0.2 0.66 -0.12 L0.7 0.05 L0.7 0.6 L0.6 0.6 L0.55 0.15 L0.4 0.2 L0.42 0.6 L0.32 0.6 L0.25 0.2 C0 0.25 -0.2 0.2 -0.35 0.15 L-0.38 0.6 L-0.48 0.6 L-0.5 0.12 L-0.6 0.1 L-0.62 0.6 L-0.72 0.6 L-0.68 -0.05 C-0.78 -0.12 -0.86 -0.18 -0.95 -0.3 Z';
const WOLF_TAIL = 'M0.62 -0.14 C0.86 -0.06 0.96 0.2 0.93 0.46 L0.84 0.44 C0.84 0.22 0.74 0.08 0.62 0.02 Z';
const FOX_TAIL = 'M0.6 -0.16 C0.96 -0.28 1.06 0.16 0.98 0.48 C0.84 0.46 0.74 0.3 0.62 0.06 Z';
const MARTLET = 'M-0.96 -0.22 C-0.82 -0.44 -0.56 -0.46 -0.44 -0.3 C-0.2 -0.34 0.2 -0.26 0.46 -0.1 L1 -0.36 L0.76 0.04 L1 0.24 L0.46 0.16 C0.1 0.4 -0.4 0.36 -0.56 0.06 L-0.6 -0.12 Z';
const MARTLET_WING = 'M-0.22 -0.2 C0 -0.7 0.4 -0.86 0.72 -0.8 C0.52 -0.54 0.3 -0.3 0.1 -0.14 Z';
const SWAN = 'M-0.55 -0.9 C-0.75 -0.92 -0.9 -0.82 -0.98 -0.72 L-0.72 -0.74 C-0.62 -0.6 -0.7 -0.3 -0.6 -0.05 C-0.62 0.3 -0.3 0.55 0.15 0.55 C0.6 0.55 0.9 0.35 1 0 C0.8 0.1 0.6 0.05 0.5 -0.15 C0.3 -0.3 -0.1 -0.2 -0.35 -0.05 C-0.45 -0.3 -0.4 -0.6 -0.42 -0.75 C-0.44 -0.86 -0.5 -0.9 -0.55 -0.9 Z';
const SWAN_WING = 'M-0.15 0 C0.1 -0.45 0.5 -0.62 0.86 -0.5 C0.66 -0.3 0.42 -0.04 0.26 0.1 Z';
const CRANE = 'M-0.3 -0.12 C-0.1 -0.36 0.5 -0.3 0.76 -0.16 L0.96 0 C0.6 0.16 0.1 0.26 -0.16 0.12 Z M-0.3 -0.12 C-0.46 -0.36 -0.38 -0.6 -0.46 -0.72 L-0.33 -0.78 C-0.25 -0.6 -0.3 -0.36 -0.14 -0.18 Z M-0.33 -0.88 C-0.24 -0.88 -0.2 -0.74 -0.3 -0.7 L-0.96 -0.68 L-0.42 -0.8 C-0.42 -0.85 -0.38 -0.88 -0.33 -0.88 Z';
const COCK = 'M-0.6 -0.45 C-0.55 -0.2 -0.45 0.2 -0.1 0.35 C0.25 0.45 0.55 0.3 0.6 0.05 C0.7 -0.2 0.65 -0.5 0.55 -0.7 C0.85 -0.6 1 -0.3 0.95 0 C1 -0.45 0.85 -0.85 0.5 -0.96 C0.4 -0.6 0.2 -0.3 -0.2 -0.35 C-0.3 -0.55 -0.35 -0.7 -0.5 -0.72 C-0.62 -0.72 -0.68 -0.62 -0.66 -0.52 L-0.86 -0.48 L-0.62 -0.42 Z';
const MAPLE = [[0, -1], [0.12, -0.74], [0.28, -0.82], [0.22, -0.38], [0.42, -0.58], [0.5, -0.45], [0.8, -0.52], [0.68, -0.26], [0.86, -0.18], [0.48, 0.14], [0.55, 0.32], [0.07, 0.24], [0.07, 0.8], [-0.07, 0.8], [-0.07, 0.24], [-0.55, 0.32], [-0.48, 0.14], [-0.86, -0.18], [-0.68, -0.26], [-0.8, -0.52], [-0.5, -0.45], [-0.42, -0.58], [-0.22, -0.38], [-0.28, -0.82], [-0.12, -0.74]];
const poly = (pts) => `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')} Z`;

function cog(cx, cy, r, c) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const b = i * 36 - 90;
    for (const [rr, da] of [[0.78, -13], [1, -7], [1, 7], [0.78, 13]]) { const a = ((b + da) * Math.PI) / 180; pts.push([rr * Math.cos(a), rr * Math.sin(a)]); }
  }
  const hole = r * 0.3;
  return `<path d="${U(poly(pts.map(([x, y]) => [f(x), f(y)])), cx, cy, r)} M${f(cx - hole)} ${f(cy)} a${f(hole)} ${f(hole)} 0 1 0 ${f(2 * hole)} 0 a${f(hole)} ${f(hole)} 0 1 0 ${f(-2 * hole)} 0 Z" fill="${c}" fill-rule="evenodd"${edge()}/>`;
}
function fern(cx, cy, r, c) {
  let b = line('M0.1 1 C0.05 0.4 -0.05 -0.3 0.1 -1', cx, cy, r, c, 0.09);
  for (let i = 0; i < 9; i++) {
    const t = i / 9; const y = 0.85 - t * 1.75; const x = 0.08 - t * 0.04; const k = 0.42 * (1 - t * 0.75);
    b += `<path d="${U(turn('M0 0 C0.3 -0.2 0.8 -0.12 1 0 C0.8 0.12 0.3 0.2 0 0 Z', -28, x, y, k), cx, cy, r)}" fill="${c}"${edge(0.3)}/>`;
    b += `<path d="${U(turn('M0 0 C0.3 -0.2 0.8 -0.12 1 0 C0.8 0.12 0.3 0.2 0 0 Z', 208, x, y, k), cx, cy, r)}" fill="${c}"${edge(0.3)}/>`;
  }
  return b;
}
function wattle(cx, cy, r, c) {
  let b = line('M0.2 1 C0.1 0.4 -0.1 -0.2 -0.2 -0.9', cx, cy, r, c, 0.08);
  for (const [x, y, d] of [[0.1, 0.45, 35], [-0.02, 0.05, -35], [-0.1, -0.35, 30]]) b += `<path d="${U(turn('M0 0 C0.2 -0.1 0.55 -0.08 0.7 0 C0.55 0.08 0.2 0.1 0 0 Z', d, x, y, 1), cx, cy, r)}" fill="${c}"${edge(0.3)}/>`;
  for (const [x, y] of [[-0.45, -0.6], [-0.15, -0.85], [0.2, -0.62], [-0.5, -0.15], [0.35, -0.2], [0.45, 0.2]]) b += circle(cx + x * r, cy + y * r, r * 0.17, c, edge(0.3));
  return b;
}

/** The charges, by key (as in world/Heraldry.js CHARGES). */
export const MORE_CHARGES = {
  arrow: (cx, cy, r, c) => path('M0 -1 L0.24 -0.6 L0.08 -0.62 L0.08 0.5 L0.26 0.72 L0.26 1 L0 0.78 L-0.26 1 L-0.26 0.72 L-0.08 0.5 L-0.08 -0.62 L-0.24 -0.6 Z', cx, cy, r, c),
  hammer: (cx, cy, r, c) => path('M-0.62 -0.98 L0.5 -0.98 L0.62 -0.86 L0.62 -0.56 L0.12 -0.56 L0.12 1 L-0.12 1 L-0.12 -0.56 L-0.62 -0.56 Z', cx, cy, r, c),
  millrind: (cx, cy, r, c) => path('M-0.2 -0.22 C-0.3 -0.55 -0.6 -0.62 -0.85 -0.88 C-0.55 -1 -0.2 -0.9 0 -0.62 C0.2 -0.9 0.55 -1 0.85 -0.88 C0.6 -0.62 0.3 -0.55 0.2 -0.22 L0.2 0.22 C0.3 0.55 0.6 0.62 0.85 0.88 C0.55 1 0.2 0.9 0 0.62 C-0.2 0.9 -0.55 1 -0.85 0.88 C-0.6 0.62 -0.3 0.55 -0.2 0.22 Z M-0.09 -0.09 L0.09 -0.09 L0.09 0.09 L-0.09 0.09 Z', cx, cy, r, c, ' fill-rule="evenodd"'),
  bell: (cx, cy, r, c) => path('M-0.12 -0.82 C-0.12 -0.98 0.12 -0.98 0.12 -0.82 C0.48 -0.76 0.52 -0.3 0.56 0.3 C0.6 0.55 0.82 0.62 0.86 0.74 L-0.86 0.74 C-0.82 0.62 -0.6 0.55 -0.56 0.3 C-0.52 -0.3 -0.48 -0.76 -0.12 -0.82 Z', cx, cy, r, c) + circle(cx, cy + r * 0.86, r * 0.15, c),
  fox: (cx, cy, r, c) => path(FOX_TAIL, cx, cy + r * 0.1, r, c) + path(CANINE, cx, cy + r * 0.1, r, c) + circle(cx - r * 0.72, cy - r * 0.22, r * 0.05, DARK, ''),
  wolf: (cx, cy, r, c) => path(WOLF_TAIL, cx, cy + r * 0.1, r, c) + path(CANINE, cx, cy + r * 0.1, r, c) + circle(cx - r * 0.72, cy - r * 0.22, r * 0.05, DARK, ''),
  martlet: (cx, cy, r, c) => path(MARTLET, cx, cy + r * 0.1, r, c) + path(MARTLET_WING, cx, cy + r * 0.1, r, c) + path('M-0.25 0.3 L-0.3 0.52 L-0.14 0.32 Z M0 0.33 L-0.02 0.55 L0.1 0.33 Z', cx, cy + r * 0.1, r, c) + circle(cx - r * 0.72, cy - r * 0.2, r * 0.05, DARK, ''),
  swan: (cx, cy, r, c) => path(SWAN, cx, cy + r * 0.15, r, c) + path(SWAN_WING, cx, cy + r * 0.15, r, c) + circle(cx - r * 0.6, cy - r * 0.68, r * 0.05, DARK, ''),
  crane: (cx, cy, r, c) => line('M0.04 0.14 L0.04 1 M0.14 0.14 L0.28 0.56 L0.08 0.6', cx, cy, r, c, 0.07) + path(CRANE, cx, cy, r, c) + circle(cx - r * 0.34, cy - r * 0.8, r * 0.04, DARK, ''),
  cock: (cx, cy, r, c) => line('M-0.2 0.3 L-0.24 0.92 L-0.4 0.96 M0.1 0.36 L0.1 0.92 L-0.06 0.96', cx, cy, r, c, 0.08) + path(COCK, cx, cy, r, c) + path('M-0.62 -0.7 L-0.6 -0.88 L-0.52 -0.76 L-0.46 -0.92 L-0.42 -0.74 Z M-0.7 -0.44 C-0.72 -0.3 -0.62 -0.28 -0.6 -0.4 Z', cx, cy, r, '#c0242f') + circle(cx - r * 0.56, cy - r * 0.6, r * 0.04, DARK, ''),
  tree: (cx, cy, r, c) => `<g fill="${c}"${edge()}>${path('M-0.12 -0.1 L0.12 -0.1 L0.12 0.6 L0.5 0.95 L0.22 0.95 L0 0.76 L-0.22 0.95 L-0.5 0.95 L-0.12 0.6 Z', cx, cy, r, c)}${[[-0.42, -0.36, 0.36], [0.42, -0.36, 0.36], [0, -0.62, 0.4], [0, -0.22, 0.38]].map(([x, y, rr]) => circle(cx + x * r, cy + y * r, rr * r, c)).join('')}</g>`,
  ship: (cx, cy, r, c) => line('M-0.45 0.48 L-0.62 0.9 M0 0.48 L-0.17 0.9 M0.45 0.48 L0.28 0.9', cx, cy, r, c, 0.08)
    + path('M-0.98 0.08 L-1 -0.16 L-0.86 0.08 L0.98 0.08 L0.72 0.5 L-0.72 0.5 Z', cx, cy, r, c) + path('M-0.05 -0.95 L0.05 -0.95 L0.05 0.08 L-0.05 0.08 Z', cx, cy, r, c)
    + path('M-0.5 -0.78 L0.5 -0.78 L0.56 -0.12 L-0.56 -0.12 Z', cx, cy, r, c) + path('M0.05 -0.96 L0.44 -0.88 L0.05 -0.8 Z', cx, cy, r, c),
  garb: (cx, cy, r, c) => path('M-0.12 0.1 C-0.5 -0.2 -0.75 -0.6 -0.6 -0.95 C-0.3 -0.7 -0.15 -0.4 0 -0.2 C0.15 -0.4 0.3 -0.7 0.6 -0.95 C0.75 -0.6 0.5 -0.2 0.12 0.1 L0.42 0.95 L-0.42 0.95 Z', cx, cy, r, c)
    + `<ellipse cx="${f(cx)}" cy="${f(cy - r * 0.56)}" rx="${f(r * 0.16)}" ry="${f(r * 0.4)}" fill="${c}"${edge()}/>` + `<rect x="${f(cx - r * 0.26)}" y="${f(cy + r * 0.08)}" width="${f(r * 0.52)}" height="${f(r * 0.16)}" fill="${DARK}"/>`,
  shears: (cx, cy, r, c) => path('M-0.42 0.32 L0.18 -1 L0.28 -0.94 L-0.24 0.4 Z', cx, cy, r, c) + path('M0.42 0.32 L-0.18 -1 L-0.28 -0.94 L0.24 0.4 Z', cx, cy, r, c) + ring(cx - r * 0.42, cy + r * 0.64, r * 0.26, c, r * 0.13) + ring(cx + r * 0.42, cy + r * 0.64, r * 0.26, c, r * 0.13),
  fish: (cx, cy, r, c) => path('M0.5 0 L0.98 -0.42 L0.86 0 L0.98 0.42 Z', cx, cy, r, c) + path('M-0.96 0 C-0.6 -0.44 0.2 -0.46 0.56 0 C0.2 0.46 -0.6 0.44 -0.96 0 Z', cx, cy, r, c) + circle(cx - r * 0.7, cy - r * 0.06, r * 0.06, DARK, ''),
  wheel: (cx, cy, r, c) => `${ring(cx, cy, r * 0.84, c, r * 0.16)}${line([0, 45, 90, 135].map((d) => { const a = (d * Math.PI) / 180; return `M${f(Math.cos(a) * 0.84)} ${f(Math.sin(a) * 0.84)} L${f(-Math.cos(a) * 0.84)} ${f(-Math.sin(a) * 0.84)}`; }).join(' '), cx, cy, r, c, 0.09)}${circle(cx, cy, r * 0.2, c)}`,
  cog,
  sword: (cx, cy, r, c) => path('M0 -1 L0.1 -0.84 L0.1 0.44 L-0.1 0.44 L-0.1 -0.84 Z', cx, cy, r, c) + path('M-0.44 0.44 L0.44 0.44 L0.44 0.56 L-0.44 0.56 Z M-0.06 0.56 L0.06 0.56 L0.06 0.84 L-0.06 0.84 Z', cx, cy, r, c) + circle(cx, cy + r * 0.92, r * 0.1, c),
  book: (cx, cy, r, c) => path('M0 -0.45 C-0.3 -0.66 -0.7 -0.66 -0.96 -0.5 L-0.96 0.56 C-0.7 0.4 -0.3 0.4 0 0.62 C0.3 0.4 0.7 0.4 0.96 0.56 L0.96 -0.5 C0.7 -0.66 0.3 -0.66 0 -0.45 Z', cx, cy, r, c)
    + line('M0 -0.45 L0 0.6 M-0.78 -0.3 L-0.2 -0.24 M-0.78 -0.05 L-0.2 0.01 M-0.78 0.2 L-0.2 0.26 M0.2 -0.24 L0.78 -0.3 M0.2 0.01 L0.78 -0.05 M0.2 0.26 L0.78 0.2', cx, cy, r, DARK, 0.05),
  scales: (cx, cy, r, c) => outlined('M0 -0.82 L0 0.82 M-0.36 0.86 L0.36 0.86 M-0.8 -0.6 L0.8 -0.6 M-0.8 -0.6 L-0.98 0.08 M-0.8 -0.6 L-0.62 0.08 M0.8 -0.6 L0.62 0.08 M0.8 -0.6 L0.98 0.08', cx, cy, r, c, 0.08)
    + path('M-1 0.06 C-0.92 0.36 -0.68 0.36 -0.6 0.06 Z M0.6 0.06 C0.68 0.36 0.92 0.36 1 0.06 Z', cx, cy, r, c) + circle(cx, cy - r * 0.88, r * 0.1, c),
  rod: (cx, cy, r, c) => path('M-0.07 -0.98 L0.07 -0.98 L0.07 0.98 L-0.07 0.98 Z', cx, cy, r, c) + outlined('M0.32 0.84 C-0.46 0.7 -0.46 0.46 0 0.36 C0.46 0.26 0.46 0.02 0 -0.08 C-0.46 -0.18 -0.46 -0.44 0 -0.54 C0.34 -0.62 0.38 -0.78 0.16 -0.86', cx, cy, r, c, 0.13)
    + `<ellipse cx="${f(cx + r * 0.12)}" cy="${f(cy - r * 0.88)}" rx="${f(r * 0.14)}" ry="${f(r * 0.1)}" fill="${c}"${edge()}/>`,
  lamp: (cx, cy, r, c) => path('M0.86 -0.12 C0.7 -0.42 0.92 -0.62 0.86 -0.98 C1.06 -0.62 1.06 -0.36 0.86 -0.12 Z', cx, cy, r, FLAME) + ring(cx - r * 0.86, cy + r * 0.04, r * 0.16, c, r * 0.09)
    + path('M-0.84 0.1 C-0.86 0.44 0.5 0.5 0.74 0.14 L0.96 -0.06 L0.6 -0.06 C0.4 -0.16 -0.5 -0.16 -0.84 0.1 Z M-0.3 0.4 L-0.4 0.66 L0.3 0.66 L0.2 0.4 Z', cx, cy, r, c),
  quill: (cx, cy, r, c) => path('M0.8 -1 C0.1 -0.85 -0.35 -0.3 -0.45 0.4 L-0.3 0.45 C-0.1 0 0.3 -0.3 0.56 -0.46 C0.42 -0.48 0.3 -0.48 0.2 -0.42 C0.5 -0.6 0.7 -0.8 0.8 -1 Z M-0.45 0.4 L-0.76 0.96 L-0.3 0.45 Z', cx, cy, r, c)
    + line('M0.6 -0.8 L-0.38 0.42', cx, cy, r, DARK, 0.04),
  ladder: (cx, cy, r, c) => path('M-0.5 -1 L-0.34 -1 L-0.34 1 L-0.5 1 Z M0.34 -1 L0.5 -1 L0.5 1 L0.34 1 Z M-0.34 -0.72 L0.34 -0.72 L0.34 -0.6 L-0.34 -0.6 Z M-0.34 -0.28 L0.34 -0.28 L0.34 -0.16 L-0.34 -0.16 Z M-0.34 0.16 L0.34 0.16 L0.34 0.28 L-0.34 0.28 Z M-0.34 0.6 L0.34 0.6 L0.34 0.72 L-0.34 0.72 Z', cx, cy, r, c),
  thistle: (cx, cy, r, c) => path('M-0.06 0.3 L0.06 0.3 L0.06 1 L-0.06 1 Z M0 0.56 C-0.4 0.4 -0.76 0.56 -0.92 0.4 C-0.76 0.76 -0.3 0.82 0 0.7 Z M0 0.56 C0.4 0.4 0.76 0.56 0.92 0.4 C0.76 0.76 0.3 0.82 0 0.7 Z', cx, cy, r, c)
    + path('M-0.38 -0.08 L-0.46 -0.86 L-0.2 -0.36 L-0.16 -0.96 L0 -0.42 L0.16 -0.96 L0.2 -0.36 L0.46 -0.86 L0.38 -0.08 Z', cx, cy, r, c)
    + `<ellipse cx="${f(cx)}" cy="${f(cy + r * 0.06)}" rx="${f(r * 0.4)}" ry="${f(r * 0.32)}" fill="${c}"${edge()}/>` + line('M-0.28 -0.12 L0.24 0.3 M0.28 -0.12 L-0.24 0.3', cx, cy, r, DARK, 0.04),
  shamrock: (cx, cy, r, c) => line('M0 0.1 C0.05 0.5 0.2 0.8 0.36 1', cx, cy, r, c, 0.12) + [0, 120, 240].map((d) => path(turn(LEAF, d, 0, -0.08, 0.55), cx, cy, r, c)).join(''),
  maple: (cx, cy, r, c) => path(poly(MAPLE), cx, cy, r, c),
  wattle,
  fern,
  crown: (cx, cy, r, c) => path('M-0.86 0.5 L-0.86 -0.3 L-0.46 0.08 L0 -0.6 L0.46 0.08 L0.86 -0.3 L0.86 0.5 Z M-0.86 0.56 L0.86 0.56 L0.86 0.78 L-0.86 0.78 Z', cx, cy, r, c) + [[-0.86, -0.42], [0, -0.74], [0.86, -0.42]].map(([x, y]) => circle(cx + x * r, cy + y * r, r * 0.13, c)).join(''),
  magen: (cx, cy, r, c) => `<path d="${U('M0 -0.96 L0.84 0.48 L-0.84 0.48 Z M0 0.96 L-0.84 -0.48 L0.84 -0.48 Z', cx, cy, r)}" fill="none" stroke="${c}" stroke-width="${f(r * 0.16)}" stroke-linejoin="miter"/>`,
  annulet: (cx, cy, r, c) => ring(cx, cy, r * 0.62, c, r * 0.24),
  crossMoline: (cx, cy, r, c) => [0, 90, 180, 270].map((d) => path(turn('M-0.12 0 L-0.12 -0.6 C-0.3 -0.7 -0.5 -0.66 -0.56 -0.94 C-0.3 -0.92 -0.12 -0.86 0 -0.7 C0.12 -0.86 0.3 -0.92 0.56 -0.94 C0.5 -0.66 0.3 -0.7 0.12 -0.6 L0.12 0 Z', d), cx, cy, r, c)).join(''),
  octofoil: (cx, cy, r, c) => [...Array(8)].map((_, i) => { const a = (i * 45 * Math.PI) / 180; return circle(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.32, c); }).join('') + circle(cx, cy, r * 0.3, DARK, ''),
  links: (cx, cy, r, c) => `<ellipse cx="${f(cx - r * 0.3)}" cy="${f(cy)}" rx="${f(r * 0.5)}" ry="${f(r * 0.3)}" fill="none" stroke="${c}" stroke-width="${f(r * 0.16)}"/><ellipse cx="${f(cx + r * 0.3)}" cy="${f(cy)}" rx="${f(r * 0.5)}" ry="${f(r * 0.3)}" fill="none" stroke="${c}" stroke-width="${f(r * 0.16)}"/>`,
};

/** A label of three points across the chief of the shield (in the shield's own coordinates, 60–140 wide). */
export const labelSvg = (c) => `<g data-mark="label" fill="${c}"${edge(0.4)}><path d="M74 74 L126 74 L126 79 L74 79 Z"/>${[84, 100, 116].map((x) => `<path d="M${x - 3} 79 L${x + 3} 79 L${x + 4} 89 L${x - 4} 89 Z"/>`).join('')}</g>`;
