// A static check of an insignia SVG string: a positive finite viewBox, no NaN or undefined, something
// drawn, every plain coordinate inside the viewBox, and no glyph left to the viewer's fonts (a symbol
// that InsigniaShapes does not draw renders as an emoji, a box or nothing, depending on the device).
// Returns a list of problems (empty when it is fine). An empty string is "no insignia", not a problem.

const NUM = /-?\d*\.?\d+(?:e-?\d+)?/gi;
export function checkSvg(svg, what = 'svg') {
  if (!svg) return [];
  const out = [];
  if (typeof svg !== 'string') return [`${what}: not a string`];
  if (/NaN|undefined|Infinity|\[object/.test(svg)) out.push(`${what}: NaN/undefined in markup`);
  const vb = /^<svg[^>]*viewBox="([^"]+)"/.exec(svg);
  if (!vb) return [...out, `${what}: no viewBox`];
  const [x0, y0, w, h] = vb[1].split(/\s+/).map(Number);
  if (![x0, y0, w, h].every(Number.isFinite) || w <= 0 || h <= 0) out.push(`${what}: bad viewBox ${vb[1]}`);
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  if (!/<(path|rect|circle|ellipse|polygon|polyline|line|text|image|use)\b/.test(inner)) out.push(`${what}: nothing drawn`);
  for (const m of inner.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) {
    // Letters, digits and punctuation are fine as text (a badge's number, a slide's word); symbols are not.
    if (/[^\x20-\x7E\u00A0-\u024F\u0370-\u03FF\u0400-\u04FF\u3000-\u9FFF\uAC00-\uD7AF]/u.test(m[1])) out.push(`${what}: undrawn glyph "${m[1]}"`);
  }
  // Plain coordinates on top-level shapes (not inside a transformed group or a nested svg) must sit in the box.
  const flat = inner.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<g [^>]*transform[\s\S]*?<\/g>/g, '');
  const slack = Math.max(2, w * 0.08);
  for (const m of flat.matchAll(/<(rect|circle|ellipse|text|line)\b([^>]*)>/g)) {
    const a = Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]));
    if (a.transform) continue;
    const xs = ['x', 'cx', 'x1', 'x2'].filter((k) => a[k] != null).map((k) => Number(a[k]));
    const ys = ['y', 'cy', 'y1', 'y2'].filter((k) => a[k] != null).map((k) => Number(a[k]));
    if (m[1] === 'rect') { if (a.width != null) xs.push(Number(a.x ?? 0) + Number(a.width)); if (a.height != null) ys.push(Number(a.y ?? 0) + Number(a.height)); }
    if (xs.some((v) => !Number.isFinite(v) || v < x0 - slack || v > x0 + w + slack) || ys.some((v) => !Number.isFinite(v) || v < y0 - slack || v > y0 + h + slack)) {
      out.push(`${what}: <${m[1]}> outside the ${w}×${h} box`);
      break;
    }
  }
  for (const m of flat.matchAll(/<path\b[^>]*\bd="([^"]+)"/g)) {
    if (/[a-z]/.test(m[1].replace(/e-?\d/g, ''))) continue; // relative commands: skip
    const n = (m[1].match(NUM) ?? []).map(Number);
    if (n.some((v) => !Number.isFinite(v) || v < Math.min(x0, y0) - slack || v > Math.max(x0 + w, y0 + h) + slack)) { out.push(`${what}: path outside the ${w}×${h} box`); break; }
  }
  return out;
}
