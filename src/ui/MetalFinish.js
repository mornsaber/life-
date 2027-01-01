/**
 * Metal finish for insignia: a stamped or cast badge of rank catches the light. Every gold, silver,
 * brass or bronze shape in a badge gets a darker edge (the die's bevel), a highlight along its lit
 * side and a shadow along the other, and a star or pip its facets (one side of each ray lit, the
 * other in shade), as the metal badges of rank are struck.
 *
 * Drawn with plain shapes and opacity, not gradients: an SVG gradient is looked up by id across the
 * whole page, and one defined inside a folded (display:none) card draws nothing in some browsers.
 * The highlights are marked class="sh" so that subdued (combat-dress) insignia can drop them.
 *
 *   metalize(body)   the badge body with its metal shaded (idempotent: shading is not re-shaded)
 *   unshine(svg)     the highlights removed (for black-on-olive subdued insignia)
 */
const f = (n) => Math.round(n * 100) / 100;
/** Metal colours and the darker shade of their bevel. */
const METALS = {
  '#d4a017': '#7e5a06', // gold (gilt, brass)
  '#c9ced6': '#6f7783', // silver (nickel, white metal)
  '#e0c060': '#8a6a16',
  '#c0c0c0': '#6e6e6e',
  '#d9d9d9': '#7a7a7a',
  '#b08d57': '#5e4522', // bronze (Israel's officers)
  '#ffd700': '#8a7000',
  '#e8c21a': '#80680a',
};
const edgeOf = (c) => METALS[String(c).toLowerCase()] ?? null;
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]));
const LIGHT = 'fill="#fff" fill-opacity=".42"';
const DARK = 'fill="#000" fill-opacity=".24"';
const sh = (d, paint, tf) => `<path class="sh" d="${d}" ${paint}${tf ? ` transform="${tf}"` : ''}/>`;
const box = (x0, y0, x1, y1) => `M${f(x0)} ${f(y0)} H${f(x1)} V${f(y1)} H${f(x0)} Z`;

/** A bar, galon or lace stripe: an edge, a lit ridge and a shaded side along its long axis. */
function rectSheen(a) {
  const x = Number(a.x ?? 0); const y = Number(a.y ?? 0); const w = Number(a.width); const h = Number(a.height);
  if (!(w > 0 && h > 0) || Math.min(w, h) < 1.5) return '';
  const tf = a.transform ?? '';
  if (w >= h) return sh(box(x + w * 0.05, y + h * 0.1, x + w * 0.95, y + h * 0.38), LIGHT, tf) + sh(box(x + w * 0.05, y + h * 0.72, x + w * 0.95, y + h * 0.92), DARK, tf);
  return sh(box(x + w * 0.12, y + h * 0.05, x + w * 0.4, y + h * 0.95), LIGHT, tf) + sh(box(x + w * 0.68, y + h * 0.05, x + w * 0.9, y + h * 0.95), DARK, tf);
}
/** A star's facets: the lit half of every ray (from the centre to its point, then to the next notch). */
function polygonSheen(a) {
  const pts = String(a.points ?? '').trim().split(/\s+/).map((p) => p.split(',').map(Number));
  if (pts.length < 8 || pts.length % 2 || pts.some((p) => p.length !== 2 || !p.every(Number.isFinite))) return '';
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length; const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const tf = a.transform ?? '';
  let lit = ''; let dark = '';
  for (let i = 0; i < pts.length; i += 2) {
    const tip = pts[i]; const next = pts[(i + 1) % pts.length]; const prev = pts[(i - 1 + pts.length) % pts.length];
    lit += `M${f(cx)} ${f(cy)} L${f(tip[0])} ${f(tip[1])} L${f(prev[0])} ${f(prev[1])} Z `;
    dark += `M${f(cx)} ${f(cy)} L${f(tip[0])} ${f(tip[1])} L${f(next[0])} ${f(next[1])} Z `;
  }
  return sh(lit.trim(), 'fill="#fff" fill-opacity=".3"', tf) + sh(dark.trim(), 'fill="#000" fill-opacity=".14"', tf);
}
/** A button, boss or pip centre: a glint up and to the left. */
function circleSheen(a) {
  const cx = Number(a.cx); const cy = Number(a.cy); const r = Number(a.r);
  if (!(r >= 1.2) || !Number.isFinite(cx) || !Number.isFinite(cy)) return '';
  return `<circle class="sh" cx="${f(cx - r * 0.3)}" cy="${f(cy - r * 0.3)}" r="${f(r * 0.38)}" fill="#fff" fill-opacity=".45"${a.transform ? ` transform="${a.transform}"` : ''}/>`;
}
const SHEEN = { rect: rectSheen, polygon: polygonSheen, circle: circleSheen };

/** Shade every metal shape in a badge body. Shapes with their own stroke keep it; a shape already shaded is left. */
export function metalize(body) {
  if (!body || /class="sh"/.test(body)) return body;
  return String(body).replace(/<(rect|polygon|circle|ellipse|path)\b([^>]*?)\/>/g, (whole, tag, rest) => {
    const a = attrs(rest);
    const edge = edgeOf(a.fill);
    if (!edge || a['fill-opacity'] || a.opacity) return whole;
    const stroked = a.stroke && a.stroke !== 'none';
    const sw = tag === 'rect' ? Math.min(0.6, Math.max(0.25, Math.min(Number(a.width) || 1, Number(a.height) || 1) * 0.12)) : 0.4;
    const shape = stroked ? whole : `<${tag}${rest} stroke="${edge}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    return shape + (SHEEN[tag]?.(a) ?? '');
  }).replace(/<path\b([^>]*?)fill="none"([^>]*?)\/>/g, (whole, pre, post) => {
    // A stroked line of metal (a chevron, a galon, a bugle's tube): a fine lit line along its top.
    const a = attrs(`${pre} ${post}`);
    if (!edgeOf(a.stroke) || a.class === 'sh' || !(Number(a['stroke-width']) >= 1.8)) return whole;
    const d = /\bd="([^"]+)"/.exec(whole)?.[1];
    return `<path d="${d}" fill="none" stroke="${edgeOf(a.stroke)}" stroke-width="${f(Number(a['stroke-width']) + 0.7)}"${a['stroke-linejoin'] ? ` stroke-linejoin="${a['stroke-linejoin']}"` : ''}${a.transform ? ` transform="${a.transform}"` : ''}/>${whole}<path class="sh" d="${d}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="${f(Number(a['stroke-width']) * 0.28)}"${a.transform ? ` transform="${a.transform}"` : ''} stroke-linejoin="round"/>`;
  });
}
/** Remove the highlights (and keep the rest). */
export const unshine = (svg) => String(svg ?? '').replace(/<(path|circle) class="sh"[^>]*\/>/g, '');
