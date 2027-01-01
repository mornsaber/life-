/**
 * A volunteer service's card, the head and one fold: the uniform on duty, the badge the unit issued
 * (struck metal, the rank on it, the number and the town, as a paid service's shield is shown), and
 * in the fold the dress uniform for parades and funerals and the service's emblem.
 */
import { esc, disclosure } from '../Components.js';
import { uniformSvg } from '../Uniform.js';
import { volunteerEmblem, volunteerBadgeOf } from '../VolunteerDress.js';

const figure = (svg, caption, style = '') => `<figure style="margin:0;text-align:center${style}">${svg}<figcaption class="fine muted" style="line-height:1.25">${caption}</figcaption></figure>`;
const enlarge = (svg, k = 1.5) => svg.replace(/width="([\d.]+)" height="([\d.]+)"/, (m, w, h) => `width="${(w * k).toFixed(1)}" height="${(h * k).toFixed(1)}"`);

/** The head of the card: the duty uniform and the badge (or, where the service issued none, its emblem). */
export function volunteerDressHead(state, svc, member) {
  const top = svc.ranks.length - 1;
  let duty = '';
  try { duty = uniformSvg(state, { volunteer: { serviceId: svc.id, rankIndex: member.rankIndex, top }, small: true }); } catch { duty = ''; }
  const b = volunteerBadgeOf(state, svc.id, member.rankIndex, top);
  const e = b ? null : volunteerEmblem(state, svc.id, member.rankIndex, top);
  const badge = b ? `<figure class="breast-badge" style="margin:0;text-align:center;max-width:110px;flex:0 0 auto"${b.note ? ` title="${esc(b.note)}"` : ''}>${enlarge(b.svg)}<figcaption class="fine" style="line-height:1.25">${esc(b.label)}</figcaption></figure>` : e ? figure(e.svg, esc(e.label), ';max-width:90px') : '';
  return `${duty ? figure(duty, '') : ''}${badge}`;
}

/** The fold: the dress uniform (where the service had one apart from its duty dress) and the emblem. */
export function volunteerDressFold(state, svc, member) {
  const top = svc.ranks.length - 1;
  const vol = { serviceId: svc.id, rankIndex: member.rankIndex, top };
  let duty = ''; let parade = '';
  try { duty = uniformSvg(state, { volunteer: vol, small: true }); parade = uniformSvg(state, { volunteer: vol, small: true, dress: true }); } catch { parade = ''; }
  const e = volunteerBadgeOf(state, svc.id, member.rankIndex, top) ? volunteerEmblem(state, svc.id, member.rankIndex, top) : null;
  const items = [parade && parade !== duty ? figure(parade, 'On parade, and at a member\'s funeral') : '', e ? figure(e.svg, esc(e.label), ';max-width:90px') : ''].filter(Boolean);
  if (!items.length) return '';
  return disclosure(`emergency.dress.${svc.id}`, '🎖️ Dress uniform and emblem', `<div style="display:flex;gap:.8rem;flex-wrap:wrap;align-items:flex-end">${items.join('')}</div>`);
}
