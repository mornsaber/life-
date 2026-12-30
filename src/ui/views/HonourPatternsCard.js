/**
 * The Honours tab's "As Awarded" card: every decoration drawn as it was issued in its year (the
 * ribbon, the badge, the sovereign or regime that gave it), a note wherever the pattern has changed
 * since (the VC's naval blue turning crimson in 1920, the OBE's purple turning rose-pink in 1937, the
 * 1957 Iron Cross), and the full-dress medal group as worn in the current year, in order of wear.
 * The patterns themselves are in ui/HonourPatterns.js.
 */
import { esc, card } from '../Components.js';
import { wearOrder, wearable, ribbonFor } from '../DressRules.js';
import { wornAt, regimeOf, medalArt, medalSvg, familyOf } from '../HonourPatterns.js';
import { yearNow } from '../../modules/world/Eras.js';

/** The service an honour was won in: recorded on it, else the tour it fell in, else the latest. */
function branchFor(state, h) {
  if (h.branch) return h.branch;
  if (h.source !== 'military') return null;
  const svc = state.military?.service;
  if (svc && (svc.joinedAge ?? 0) <= (h.age ?? 0)) return svc.branch;
  const tours = (state.military?.history ?? []).filter((t) => (t.startAge ?? 0) <= (h.age ?? 0));
  return (tours.at(-1) ?? state.military?.history?.at(-1) ?? svc)?.branch ?? null;
}
export const ctxFor = (state, h) => ({ branch: branchFor(state, h), military: h.source === 'military' || /\(Military\)/.test(h.baseName ?? h.name ?? '') });

/** An honour with no period pattern of its own: its ribbon as recorded, and a plain badge. */
function plainPattern(h) {
  const order = Boolean(h.order) || h.source === 'order' || /\bOrder\b/.test(h.name ?? '');
  const cross = /Cross|Kreuz|Croix|Star\b/.test(h.name ?? '');
  const ribbon = ribbonFor(h).map((s) => (Array.isArray(s) ? [s[0], Number(s[1]) || 1] : [s, 1]));
  const badge = { shape: order || cross ? 'pattee' : 'disc', metal: order ? 'gold' : /Bronze/i.test(h.name ?? '') ? 'bronze' : 'silver', ...(order ? { fill: '#f4f4f0' } : {}) };
  return { label: h.name, ribbon, badge, design: '', plain: true };
}

/** How each honour looks: as awarded, and as worn in year y. */
export function honourLooks(state, h, y = yearNow(state)) {
  const ctx = ctxFor(state, h);
  const w = familyOf(h, ctx) ? wornAt(h, y, ctx) : null;
  if (!w) { const p = plainPattern(h); return { awarded: p, worn: p, changed: false, newer: false, banned: false, notes: [] }; }
  return { awarded: w.awarded, worn: w, changed: w.changed, newer: w.newer, banned: w.banned, notes: w.notes, issuedNow: w.issuedNow };
}

/**
 * The honours with their ribbons as worn in the current year (`'worn'`) or as awarded (`'awarded'`),
 * for the ribbon rack and the medal case. An honour without a period pattern is unchanged.
 */
export function periodRibbons(state, honors, when = 'worn') {
  const y = yearNow(state);
  return honors.map((h) => {
    const ctx = ctxFor(state, h);
    if (!familyOf(h, ctx)) return h;
    const w = wornAt(h, y, ctx);
    const r = when === 'awarded' ? w?.awarded?.ribbon : w?.ribbon;
    return r ? { ...h, ribbon: r } : h;
  });
}

const shortName = (h) => {
  if (h.post && typeof h.post === 'string') return h.post;
  const m = /\(([A-Z]{2,5})\)/.exec(h.name ?? '');
  if (m) return m[1];
  const n = String(h.name ?? '').replace(/^(the|an?) /i, '');
  return n.length > 18 ? `${n.slice(0, 16)}…` : n;
};
const shortRegime = (r) => (r ?? '').replace(/^the reign of /, '').replace(/^the /, '').replace(/ \(.*\)$/, '');

export function honourPatternsCard(state) {
  const all = (state.honors ?? []).filter((h) => !h.declined && (wearable(h) || familyOf(h, ctxFor(state, h))));
  if (!all.length) return '';
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const rows = [...all].sort((a, b) => (a.year ?? 0) - (b.year ?? 0)).map((h) => ({ h, ...honourLooks(state, h, y), regime: regimeOf(h.country ?? cc, h.year ?? y) }));
  const strip = `<ol class="rank-strip" aria-label="Honours as awarded">${rows.map((r) => `<li title="${esc(`${r.h.name} · ${r.h.year}${r.regime ? ` · ${r.regime}` : ''}${r.awarded.design ? ` · ${r.awarded.design}` : ''}`)}"><span class="badge">${medalSvg(r.awarded, { width: 24, title: r.h.name })}</span><small><b>${esc(shortName(r.h))}</b><br>${r.h.year}${r.regime ? `<br>${esc(shortRegime(r.regime))}` : ''}${r.changed || r.newer || r.banned ? '<br><i>new pattern</i>' : ''}</small></li>`).join('')}</ol>`;
  // Only what has changed gets a line: the rest is in the strip.
  const notes = rows.filter((r) => r.changed || r.newer || r.banned).map((r) => {
    const was = `${r.awarded.design}${r.awarded.badge?.cypherText ? `, cypher ${r.awarded.badge.cypherText}` : ''}`;
    const now = r.banned ? 'not to be worn' : r.changed ? `worn now: ${r.notes.join('; ') || r.worn.design}` : '';
    // A change of cypher or effigy only: say just that, not the whole design again.
    const sameDesign = r.issuedNow && r.issuedNow.design === r.awarded.design;
    const cy = r.issuedNow?.badge?.cypherText;
    const issued = r.newer && r.issuedNow ? `new awards: ${sameDesign ? (cy && cy !== r.awarded.badge?.cypherText ? `cypher ${cy}` : 'a later pattern') : r.issuedNow.design}` : '';
    return `<li style="display:flex;gap:6px;align-items:flex-start;margin:0 0 4px">${medalSvg(r.worn, { width: 14, title: r.h.name })}<span><b>${esc(shortName(r.h))}</b> ${r.h.year}: ${esc([was, now, issued].filter(Boolean).join(' · '))}</span></li>`;
  }).join('');
  // The full-dress group as worn this year: neck badges at the collar, the rest court-mounted on one bar.
  const worn = wearOrder(state.honors, cc).map((h) => ({ h, ...honourLooks(state, h, y) })).filter((r) => !r.banned);
  const neck = worn.filter((r) => r.worn.badge?.neck);
  const bar = worn.filter((r) => !r.worn.badge?.neck).slice(0, 12);
  const more = worn.length - neck.length - bar.length;
  const step = 13;
  const width = Math.max(1, neck.length * 20 + (neck.length && bar.length ? 4 : 0) + (bar.length ? (bar.length - 1) * step + 20 : 0));
  const group = worn.length
    ? `<div style="overflow-x:auto"><svg class="honour-group" viewBox="0 0 ${width} 34" width="${Math.min(width * 1.5, 340)}" height="${Math.round(Math.min(width * 1.5, 340) * 34 / width)}" role="img" aria-label="Medals as worn in ${y}">${neck.map((r, i) => `<g data-worn="${i}"><title>${esc(r.h.name)} (at the neck)</title>${medalArt(r.worn, i * 20, 0)}</g>`).join('')}${bar.length ? `<rect x="${neck.length * 20 + (neck.length ? 4 : 0) + 3}" y="0" width="${(bar.length - 1) * step + 14}" height="1" fill="#8a7a4a"/>` : ''}${bar.map((r, i) => `<g data-worn="${neck.length + i}"><title>${esc(r.h.name)}</title>${medalArt(r.worn, neck.length * 20 + (neck.length ? 4 : 0) + i * step, 0)}</g>`).join('')}</svg></div>${more > 0 ? `<p class="fine">+${more} more</p>` : ''}`
    : '<p class="fine muted">Nothing here is worn on uniform.</p>';
  const changedCount = rows.filter((r) => r.changed || r.newer).length;
  return card('As Awarded', `${strip}${notes ? `<ul class="fine" style="list-style:none;padding:0;margin:2px 0 6px">${notes}</ul>` : ''}<h4 class="sub">Full dress, ${y}</h4>${group}<p class="fine">Each honour as it was issued in its year and under whom; below, the group as worn today, senior first. A neck decoration is worn at the collar.</p>`, { icon: '🎖️', summary: changedCount ? `${changedCount} new pattern${changedCount > 1 ? 's' : ''}` : `${rows.length}` });
}
