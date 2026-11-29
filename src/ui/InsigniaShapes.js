/**
 * Insignia drawn as shapes, not font characters: a ★ or a ♛ in a font looks different on every
 * phone (and some fall back to coloured emoji). Every badge passes through drawGlyphs(), which
 * swaps a known glyph in a <text> for paths of the same size and place:
 *
 *   ★ star · ✦ the Bath star (a British pip) · ✶ ✷ ✵ ✱ six- and eight-pointed stars · ♛ a crown
 *   (the pattern of the day: see setCrownStyle) · ⚜ the royal arms · ☸ the Ashoka wheel · ✿ ❀ a
 *   flower · ☪ ☾ crescents · ✠ a Maltese cross · ❂ ☀ a sun · 🦅 an eagle · 🍁 a maple leaf ·
 *   ⚔ crossed swords · ⚓ an anchor · ❦ a leaf
 */
const f = (n) => Math.round(n * 100) / 100;
let crownStyle = 'tudor';
/** The crown on badges: 'victorian', 'tudor' (the King's crown), 'edward' (St Edward's), or 'republic' (no crown: the state's star). */
export const setCrownStyle = (style) => { crownStyle = style; };
export const crownStyleNow = () => crownStyle;

function starPoints(cx, cy, points, outer, inner, rot = -90) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = ((rot + (i * 180) / points) * Math.PI) / 180;
    pts.push(`${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`);
  }
  return pts.join(' ');
}
const star = (cx, cy, r, c, points = 5, inner = 0.42) => `<polygon points="${starPoints(cx, cy, points, r, r * inner)}" fill="${c}"/>`;
/** The British pip: the Order of the Bath's eight-pointed star with a round centre. */
const bath = (cx, cy, r, c) => `${star(cx, cy, r, c, 8, 0.55)}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.33)}" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="${f(r * 0.08)}"/>`;
function crown(cx, cy, r, c) {
  // A republic declared in this life: the crown comes off the badges, and the state's star goes on.
  if (crownStyle === 'republic') return star(cx, cy, r * 1.05, c, 8, 0.45);
  r *= 1.15;
  const w = r * 1.9; const x0 = cx - w / 2; const base = cy + r * 0.8; const band = r * 0.34; const sw = f(r * 0.17);
  // Tudor: high round arches; St Edward's: the arches dip in the middle; Victorian: small and squat.
  const peak = cy - r * (crownStyle === 'victorian' ? 0.45 : 0.75);
  const mid = crownStyle === 'edward' ? peak + r * 0.35 : peak - r * 0.05;
  const L = x0 + w * 0.08; const R = x0 + w * 0.92; const top = base - band;
  const cap = `<path d="M${f(L)} ${f(top)} C${f(L - r * 0.1)} ${f(peak)} ${f(cx - r * 0.3)} ${f(peak)} ${f(cx)} ${f(mid)} C${f(cx + r * 0.3)} ${f(peak)} ${f(R + r * 0.1)} ${f(peak)} ${f(R)} ${f(top)} Z" fill="${c}" opacity=".45"/>`;
  const arches = `<path d="M${f(L)} ${f(top)} C${f(L - r * 0.1)} ${f(peak)} ${f(cx - r * 0.3)} ${f(peak)} ${f(cx)} ${f(mid)} C${f(cx + r * 0.3)} ${f(peak)} ${f(R + r * 0.1)} ${f(peak)} ${f(R)} ${f(top)} M${f(cx)} ${f(mid)} V${f(top)}" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
  const jewels = [0.25, 0.5, 0.75].map((t) => `<circle cx="${f(x0 + w * t)}" cy="${f(top + band / 2)}" r="${f(band * 0.22)}" fill="rgba(0,0,0,.35)"/>`).join('');
  const orb = `<circle cx="${f(cx)}" cy="${f(mid - r * 0.2)}" r="${f(r * 0.16)}" fill="${c}"/><rect x="${f(cx - r * 0.05)}" y="${f(mid - r * 0.62)}" width="${f(r * 0.1)}" height="${f(r * 0.32)}" fill="${c}"/><rect x="${f(cx - r * 0.16)}" y="${f(mid - r * 0.52)}" width="${f(r * 0.32)}" height="${f(r * 0.1)}" fill="${c}"/>`;
  return `${cap}${arches}<rect x="${f(x0)}" y="${f(top)}" width="${f(w)}" height="${f(band)}" rx="${f(band * 0.3)}" fill="${c}"/>${jewels}${orb}`;
}
const arms = (cx, cy, r, c) => `<path d="M${f(cx - r * 0.75)} ${f(cy - r * 0.55)} H${f(cx + r * 0.75)} V${f(cy + r * 0.1)} Q${f(cx + r * 0.75)} ${f(cy + r * 0.85)} ${f(cx)} ${f(cy + r * 1.05)} Q${f(cx - r * 0.75)} ${f(cy + r * 0.85)} ${f(cx - r * 0.75)} ${f(cy + r * 0.1)} Z" fill="${c}"/><path d="M${f(cx)} ${f(cy - r * 0.5)} V${f(cy + r)} M${f(cx - r * 0.7)} ${f(cy + r * 0.15)} H${f(cx + r * 0.7)}" stroke="rgba(0,0,0,.35)" stroke-width="${f(r * 0.1)}"/>${crown(cx, cy - r * 0.95, r * 0.45, c)}`;
function wheel(cx, cy, r, c) {
  let b = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.85)}" fill="none" stroke="${c}" stroke-width="${f(r * 0.16)}"/>`;
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 12; b += `<path d="M${f(cx + Math.cos(a) * r * 0.8)} ${f(cy + Math.sin(a) * r * 0.8)} L${f(cx - Math.cos(a) * r * 0.8)} ${f(cy - Math.sin(a) * r * 0.8)}" stroke="${c}" stroke-width="${f(r * 0.07)}"/>`; }
  return b;
}
function flower(cx, cy, r, c) {
  let b = '';
  for (let i = 0; i < 5; i++) { const a = ((-90 + i * 72) * Math.PI) / 180; b += `<circle cx="${f(cx + Math.cos(a) * r * 0.5)}" cy="${f(cy + Math.sin(a) * r * 0.5)}" r="${f(r * 0.42)}" fill="${c}"/>`; }
  return `${b}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.25)}" fill="rgba(0,0,0,.3)"/>`;
}
function crescent(cx, cy, r, c, withStar) {
  const R = r * 0.95; const ri = r * 0.78; const d = r * 0.45;
  const x = (R * R - ri * ri + d * d) / (2 * d); const y = Math.sqrt(Math.max(0, R * R - x * x));
  const ox = cx - r * 0.15;
  return `<path d="M${f(ox + x)} ${f(cy - y)} A${f(R)} ${f(R)} 0 1 0 ${f(ox + x)} ${f(cy + y)} A${f(ri)} ${f(ri)} 0 1 1 ${f(ox + x)} ${f(cy - y)} Z" fill="${c}"/>${withStar ? star(ox + d + ri * 0.25, cy, r * 0.32, c) : ''}`;
}
const maltese = (cx, cy, r, c) => [0, 90, 180, 270].map((d) => `<path d="M${f(cx)} ${f(cy)} L${f(cx - r * 0.45)} ${f(cy - r)} L${f(cx)} ${f(cy - r * 0.75)} L${f(cx + r * 0.45)} ${f(cy - r)} Z" fill="${c}" transform="rotate(${d} ${f(cx)} ${f(cy)})"/>`).join('');
function sun(cx, cy, r, c) {
  let b = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.45)}" fill="${c}"/>`;
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; b += `<path d="M${f(cx + Math.cos(a) * r * 0.58)} ${f(cy + Math.sin(a) * r * 0.58)} L${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}" stroke="${c}" stroke-width="${f(r * 0.12)}"/>`; }
  return b;
}
const eagle = (cx, cy, r, c) => `<path d="M${f(cx)} ${f(cy - r * 0.55)} C${f(cx - r * 0.2)} ${f(cy - r * 0.55)} ${f(cx - r * 0.25)} ${f(cy - r * 0.2)} ${f(cx - r * 0.12)} ${f(cy)} L${f(cx - r)} ${f(cy - r * 0.6)} L${f(cx - r * 0.85)} ${f(cy - r * 0.05)} L${f(cx - r * 0.95)} ${f(cy + r * 0.1)} L${f(cx - r * 0.2)} ${f(cy + r * 0.35)} L${f(cx - r * 0.3)} ${f(cy + r)} L${f(cx)} ${f(cy + r * 0.7)} L${f(cx + r * 0.3)} ${f(cy + r)} L${f(cx + r * 0.2)} ${f(cy + r * 0.35)} L${f(cx + r * 0.95)} ${f(cy + r * 0.1)} L${f(cx + r * 0.85)} ${f(cy - r * 0.05)} L${f(cx + r)} ${f(cy - r * 0.6)} L${f(cx + r * 0.12)} ${f(cy)} C${f(cx + r * 0.25)} ${f(cy - r * 0.2)} ${f(cx + r * 0.2)} ${f(cy - r * 0.55)} ${f(cx)} ${f(cy - r * 0.55)} Z" fill="${c}"/>`;
const maple = (cx, cy, r, c) => {
  const P = [[0, -1], [0.15, -0.65], [0.45, -0.75], [0.35, -0.35], [0.85, -0.45], [0.7, -0.2], [0.95, 0.05], [0.4, 0.25], [0.5, 0.45], [0.06, 0.4], [0.06, 1], [-0.06, 1], [-0.06, 0.4], [-0.5, 0.45], [-0.4, 0.25], [-0.95, 0.05], [-0.7, -0.2], [-0.85, -0.45], [-0.35, -0.35], [-0.45, -0.75], [-0.15, -0.65]];
  return `<polygon points="${P.map(([x, y]) => `${f(cx + x * r)},${f(cy + y * r)}`).join(' ')}" fill="${c}"/>`;
};
const swords = (cx, cy, r, c) => `<path d="M${f(cx - r * 0.8)} ${f(cy + r * 0.8)} L${f(cx + r * 0.8)} ${f(cy - r * 0.8)} M${f(cx + r * 0.8)} ${f(cy + r * 0.8)} L${f(cx - r * 0.8)} ${f(cy - r * 0.8)}" stroke="${c}" stroke-width="${f(r * 0.16)}" stroke-linecap="round"/><path d="M${f(cx - r * 0.75)} ${f(cy + r * 0.35)} L${f(cx - r * 0.35)} ${f(cy + r * 0.75)} M${f(cx + r * 0.75)} ${f(cy + r * 0.35)} L${f(cx + r * 0.35)} ${f(cy + r * 0.75)}" stroke="${c}" stroke-width="${f(r * 0.14)}"/>`;
const anchor = (cx, cy, r, c) => `<circle cx="${f(cx)}" cy="${f(cy - r * 0.78)}" r="${f(r * 0.18)}" fill="none" stroke="${c}" stroke-width="${f(r * 0.1)}"/><path d="M${f(cx)} ${f(cy - r * 0.6)} V${f(cy + r * 0.85)} M${f(cx - r * 0.45)} ${f(cy - r * 0.4)} H${f(cx + r * 0.45)} M${f(cx - r * 0.75)} ${f(cy + r * 0.3)} Q${f(cx - r * 0.6)} ${f(cy + r * 0.95)} ${f(cx)} ${f(cy + r * 0.88)} Q${f(cx + r * 0.6)} ${f(cy + r * 0.95)} ${f(cx + r * 0.75)} ${f(cy + r * 0.3)}" stroke="${c}" stroke-width="${f(r * 0.13)}" fill="none" stroke-linecap="round"/>`;
const leaf = (cx, cy, r, c) => `<path d="M${f(cx)} ${f(cy - r)} C${f(cx + r * 0.9)} ${f(cy - r * 0.4)} ${f(cx + r * 0.7)} ${f(cy + r * 0.6)} ${f(cx)} ${f(cy + r)} C${f(cx - r * 0.7)} ${f(cy + r * 0.6)} ${f(cx - r * 0.9)} ${f(cy - r * 0.4)} ${f(cx)} ${f(cy - r)} Z" fill="${c}"/>`;

const SHAPES = {
  '★': (x, y, r, c) => star(x, y, r, c, 5),
  '✦': (x, y, r, c) => bath(x, y, r * 1.2, c),
  '◆': (x, y, r, c) => `<rect x="${f(x - r * 0.6)}" y="${f(y - r * 0.6)}" width="${f(r * 1.2)}" height="${f(r * 1.2)}" transform="rotate(45 ${f(x)} ${f(y)})" fill="${c}"/>`,
  '✶': (x, y, r, c) => star(x, y, r, c, 6, 0.5),
  '✷': (x, y, r, c) => star(x, y, r, c, 8, 0.5),
  '✵': (x, y, r, c) => star(x, y, r, c, 8, 0.45),
  '✱': (x, y, r, c) => star(x, y, r, c, 8, 0.3),
  '♛': crown,
  '⚜': arms,
  '☸': wheel,
  '✿': flower,
  '❀': flower,
  '☪': (x, y, r, c) => crescent(x, y, r, c, true),
  '☾': (x, y, r, c) => crescent(x, y, r, c, false),
  '✠': maltese,
  '❂': sun,
  '☀': sun,
  '🦅': eagle,
  '🍁': maple,
  '⚔': swords,
  '⚓': anchor,
  '❦': leaf,
};
export const DRAWN = Object.keys(SHAPES);
const TEXT = /<text x="([\d.-]+)" y="([\d.-]+)" font-size="([\d.]+)" text-anchor="middle" fill="([^"]+)"(?: transform="([^"]*)")?>([^<]+)<\/text>/g;
/** Replace every glyph we can draw with its shape; leave anything else (letters, numbers) as text. */
export function drawGlyphs(body) {
  return body.replace(TEXT, (whole, xs, ys, ss, color, transform, raw) => {
    const chars = [...raw.replace(/[︎️]/g, '')];
    if (!chars.length || !chars.every((ch) => SHAPES[ch])) return whole;
    const size = Number(ss); const r = size * 0.42; const cy = Number(ys) - size * 0.36;
    const step = size * 0.92;
    const x0 = Number(xs) - ((chars.length - 1) * step) / 2;
    // Each shape keeps the glyph it draws (data-glyph): what the badge shows, for tests and screen readers.
    const drawn = chars.map((ch, i) => `<g data-glyph="${ch}">${SHAPES[ch](x0 + i * step, cy, r, color)}</g>`).join('');
    return transform ? `<g transform="${transform}">${drawn}</g>` : drawn;
  });
}
