/**
 * Volunteer emergency services' badges, drawn to the paid services' standard (ui/Badges.js): struck
 * metal with its bevel and highlights (ui/MetalFinish.js), enamel colours, the rank on the badge the
 * way the paid service shows it (the word on the scroll, the device in the centre), a badge number
 * where the unit issued one, and the unit's own name or town. What each badge is:
 *
 *   US and Canadian volunteer fire companies
 *     before 1870      the company's silver parade shield: crossed speaking trumpets, the number, the name
 *     from 1870        the company's Maltese cross: the rank on the top scroll, the company number (or
 *                      the officer's bugles) on the red centre, the member's number on the lower arm,
 *                      the town and "V.F.D." on the bottom scroll; gold from lieutenant up. Canada's
 *                      carry a maple leaf in the centre (Approximation: from 1965, the flag's leaf)
 *     the Auxiliary    the Ladies' (from 1980 just "the") Auxiliary's enamel pin
 *   US volunteer ambulance and rescue squads
 *                      a shield with the red cross (to 1973) or the blue Star of Life (from 1973),
 *                      the squad's town, the rank and number on the panel
 *   US auxiliary and reserve police
 *                      the department's shield lettered RESERVE (AUXILIARY in the war years), rank and number
 *   Britain
 *     Special Constabulary   the Brunswick star and crown lettered SPECIAL, the collar number; a crowned
 *                            "SC" lapel badge before the uniform of 1919
 *     RNLI                   the crew's badge: the Institution's flag under the crown, the station's name
 *     St John Ambulance      the eight-pointed cross in its ring, the lions and unicorns between the arms
 *     British Red Cross      the red cross in the ring, the Voluntary Aid Detachment's county and number
 *     ARP (1937–45)          the silver ARP lapel badge under the crown; the Civil Defence Corps's CD (1949–68)
 *   Germany and Austria
 *     Freiwillige Feuerwehr  the arm badge (Ärmelabzeichen) in the Land's colours, the emblem and the town
 *     THW                    the blue cogwheel and the Ortsverband's name on the sleeve
 *   Australia   the CFA's and the RFS's shoulder patches with the brigade's name; the SES's orange patch
 *   Elsewhere   the international civil defence triangle (from 1977), the Search and Rescue patch, and
 *               the mountain rescue cross
 *
 * The badges are simplified heraldic-style drawings, not copies of anyone's registered logo.
 */
import { metalize } from './MetalFinish.js';
import { policeShield, brunswickStar, rankDevice, departmentPatch } from './Badges.js';

const SILVER = { fill: '#c9ced6', edge: '#6d737c', deep: '#9aa1ab' };
const GOLD = { fill: '#d4a017', edge: '#7a5a10', deep: '#b0850f' };
const INK = '#1d2540';
const RED = '#b3202a';
const f2 = (n) => Math.round(n * 100) / 100;
const box = (w, h, body) => `<svg class="insignia-svg badge-svg vol-badge" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${metalize(body)}</svg>`;
const patchBox = (w, h, body) => `<svg class="insignia-svg patch-svg vol-patch" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Text fitted to a width: bold capitals run about 0.66 em wide; too long for the smallest size, it is squeezed, never cut. */
function fit(x, y, word, width, max, fill, weight = 800) {
  const w = esc(word);
  const n = Math.max(1, String(word).length);
  const size = Math.max(2, Math.min(max, width / (n * 0.66)));
  const squeeze = n * 0.66 * size > width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text x="${x}" y="${y}" font-size="${f2(size)}" font-weight="${weight}" text-anchor="middle" fill="${fill}" font-family="Arial, sans-serif"${squeeze}>${w}</text>`;
}
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };

/* ---- Devices ---- */
/** A speaking trumpet (the bugle of fire officers' rank), mouthpiece up, bell down. */
const bugle = (cx, cy, L, rot, fill) => `<path d="M-.32 ${f2(-L / 2)} L.32 ${f2(-L / 2)} L.6 ${f2(L / 2 - 1.5)} Q1.8 ${f2(L / 2 - 0.3)} 1.8 ${f2(L / 2)} L-1.8 ${f2(L / 2)} Q-1.8 ${f2(L / 2 - 0.3)} -.6 ${f2(L / 2 - 1.5)} Z" fill="${fill}" transform="translate(${f2(cx)} ${f2(cy)}) rotate(${rot})"/>`;
/** The bugles of rank on a badge: one a lieutenant, two side by side a captain, three to five crossed the chiefs. */
export function bugleDevice(n, cx, cy, fill, L = 7) {
  if (!(n > 0)) return '';
  if (n === 1) return bugle(cx, cy, L, 0, fill);
  if (n === 2) return bugle(cx - 1.7, cy, L, 0, fill) + bugle(cx + 1.7, cy, L, 0, fill);
  const a = { 3: [-38, 0, 38], 4: [-48, -16, 16, 48], 5: [-56, -28, 0, 28, 56] }[Math.min(5, n)];
  return a.map((r) => bugle(cx, cy, L, r, fill)).join('');
}
// Each arm struck with a lit facet and a shaded one (as ui/MetalFinish.js shades the stars of rank).
const crossArms = (m, cx = 20, cy = 22) => [0, 90, 180, 270].map((r) => `<path d="M${cx} ${cy} L${cx - 7} ${cy - 17} Q${cx} ${cy - 14} ${cx + 7} ${cy - 17} Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8" transform="rotate(${r} ${cx} ${cy})"/><path class="sh" d="M${cx} ${cy} L${cx - 6.2} ${cy - 16.2} Q${cx - 3} ${cy - 15} ${cx} ${cy - 14.6} Z" fill="#fff" fill-opacity=".34" transform="rotate(${r} ${cx} ${cy})"/><path class="sh" d="M${cx} ${cy} L${cx + 6.2} ${cy - 16.2} Q${cx + 3} ${cy - 15} ${cx} ${cy - 14.6} Z" fill="#000" fill-opacity=".12" transform="rotate(${r} ${cx} ${cy})"/>`).join('');
/** A glint across the upper left of a shield or ring. */
const glint = (cx, cy, rx, ry) => `<ellipse class="sh" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity=".22" transform="rotate(-30 ${cx} ${cy})"/>`;
const maple = (cx, cy, s, fill) => `<path d="M0 -5 L1 -3 L2.4 -3.6 L2 -1.2 L4.2 -2 L3.6 -.6 L5 0 L3 1.4 L3.4 2.6 L.6 2.2 L.5 4.6 H-.5 L-.6 2.2 L-3.4 2.6 L-3 1.4 L-5 0 L-3.6 -.6 L-4.2 -2 L-2 -1.2 L-2.4 -3.6 L-1 -3 Z" fill="${fill}" transform="translate(${cx} ${cy}) scale(${s})"/>`;
const starOfLife = (cx, cy, h, fill = '#1f5fb4') => `${[0, 60, 120].map((r) => `<rect x="${f2(cx - h * 0.1)}" y="${f2(cy - h / 2)}" width="${f2(h * 0.2)}" height="${h}" rx=".4" fill="${fill}" transform="rotate(${r} ${cx} ${cy})"/>`).join('')}<path d="M${cx} ${f2(cy - h * 0.38)} V${f2(cy + h * 0.38)}" stroke="#fff" stroke-width=".6"/><path d="M${f2(cx - 0.9)} ${f2(cy - h * 0.22)} Q${f2(cx + 1.2)} ${f2(cy - h * 0.12)} ${f2(cx - 0.9)} ${cy} Q${f2(cx + 1.2)} ${f2(cy + h * 0.12)} ${f2(cx - 0.6)} ${f2(cy + h * 0.24)}" stroke="#fff" stroke-width=".45" fill="none"/>`;
const greekCross = (cx, cy, r, fill) => `<path d="M${f2(cx - r * 0.34)} ${f2(cy - r)} H${f2(cx + r * 0.34)} V${f2(cy - r * 0.34)} H${f2(cx + r)} V${f2(cy + r * 0.34)} H${f2(cx + r * 0.34)} V${f2(cy + r)} H${f2(cx - r * 0.34)} V${f2(cy + r * 0.34)} H${f2(cx - r)} V${f2(cy - r * 0.34)} H${f2(cx - r * 0.34)} Z" fill="${fill}"/>`;
const eightPoint = (cx, cy, r, fill, stroke = 'none') => [0, 90, 180, 270].map((a) => `<path d="M${cx} ${cy} L${f2(cx - r * 0.5)} ${f2(cy - r)} L${cx} ${f2(cy - r * 0.72)} L${f2(cx + r * 0.5)} ${f2(cy - r)} Z" fill="${fill}" stroke="${stroke}" stroke-width=".4" transform="rotate(${a} ${cx} ${cy})"/>`).join('');
const crown = (cx, y, w, m) => `<path d="M${f2(cx - w / 2)} ${f2(y + w * 0.5)} L${f2(cx - w / 2 - 0.4)} ${f2(y + w * 0.08)} L${f2(cx - w / 4)} ${f2(y + w * 0.3)} L${cx} ${y} L${f2(cx + w / 4)} ${f2(y + w * 0.3)} L${f2(cx + w / 2 + 0.4)} ${f2(y + w * 0.08)} L${f2(cx + w / 2)} ${f2(y + w * 0.5)} Z" fill="${m.fill}" stroke="${m.edge}" stroke-width=".5"/><rect x="${f2(cx - w / 2)}" y="${f2(y + w * 0.48)}" width="${w}" height="${f2(w * 0.16)}" fill="${m.deep}"/>`;
/** A scroll across the top (or, flipped, the bottom) of a badge. */
const scroll = (x0, x1, y, h, fill, down = false) => {
  const mid = (x0 + x1) / 2; const bow = down ? 2.6 : -2.6;
  return `<path d="M${x0} ${y} Q${mid} ${f2(y + bow)} ${x1} ${y} L${f2(x1 - 0.6)} ${f2(y + h)} Q${mid} ${f2(y + h + bow)} ${f2(x0 + 0.6)} ${f2(y + h)} Z" fill="${fill}"/>`;
};

/* ---- The badges ---- */
/** The volunteer company's Maltese cross. */
export function companyCross({ gold = false, rank = 'FIREFIGHTER', n = 1, number = null, bugles = 0, town = '', word = 'V.F.D.', leaf = false } = {}) {
  const m = gold ? GOLD : SILVER;
  const centre = bugles
    ? `${bugleDevice(bugles, 20, 20.6, m.fill, 6.4)}${fit(20, 27.2, `CO. ${n}`, 8, 2.4, '#fff')}`
    : leaf ? `${maple(20, 19.2, 0.62, '#fff')}${fit(20, 27, String(n), 7, 4.4, '#fff')}` : `${fit(20, 18.8, 'CO.', 6, 2.4, '#fff')}${fit(20, 26.4, String(n), 9, 7.4, '#fff')}`;
  return box(40, 46, `${crossArms(m)}
    <circle cx="20" cy="22" r="8.6" fill="${m.deep}" stroke="${m.edge}" stroke-width=".6"/><circle cx="20" cy="22" r="7" fill="${RED}"/>${centre}
    ${scroll(5, 35, 3.2, 5.4, INK)}${fit(20, 6.4, rank, 25, 3.2, m.fill)}
    ${number != null ? fit(20, 34.6, `No. ${number}`, 8, 2.8, INK) : ''}
    ${scroll(4, 36, 37, 5.6, INK, true)}${fit(20, 41.6, `${town ? `${town} ` : ''}${word}`.trim(), 28, 3.4, m.fill)}`);
}
/** The nineteenth-century company's silver parade shield: crossed speaking trumpets over the number. */
export function paradeShield({ company = 'HOSE CO.', n = 1, town = '' } = {}) {
  const m = SILVER;
  const body = 'M7 9 Q13 5 20 7 Q27 5 33 9 Q35 22 20 40 Q5 22 7 9 Z';
  return box(40, 44, `<path d="${body}" fill="${m.fill}" stroke="${m.edge}" stroke-width=".9"/>${glint(13, 14, 4, 7)}<path d="${body}" fill="none" stroke="${m.deep}" stroke-width="1.4" transform="translate(20 22) scale(.84) translate(-20 -22)"/>
    ${bugle(20, 22, 20, -34, m.deep)}${bugle(20, 22, 20, 34, m.deep)}
    <circle cx="20" cy="21" r="5.6" fill="${RED}" stroke="${m.edge}" stroke-width=".5"/>${fit(20, 23.8, String(n), 8, 7, '#fff')}
    ${scroll(4, 36, 2.8, 5, INK)}${fit(20, 6, company, 26, 3.2, m.fill)}
    ${town ? `${scroll(9, 31, 31.6, 4.6, INK, true)}${fit(20, 35.6, town, 19, 3, m.fill)}` : ''}`);
}
/** The Auxiliary's enamel pin: a red Maltese cross on white in a gilt ring. */
export function auxiliaryPin({ ladies = true, town = '' } = {}) {
  const m = GOLD;
  return box(40, 40, `<circle cx="20" cy="20" r="18" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/>${glint(13, 14, 5, 3)}<circle cx="20" cy="20" r="14.4" fill="#f4f4f2"/>
    ${[0, 90, 180, 270].map((r) => `<path d="M20 20 L16.4 11 Q20 12.6 23.6 11 Z" fill="${RED}" transform="rotate(${r} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="2.2" fill="#f4f4f2"/>
    ${fit(20, 6.2, ladies ? 'LADIES AUX.' : 'AUXILIARY', 18, 3, INK)}${fit(20, 36.2, town || 'V.F.D.', 18, 2.8, INK)}`);
}
/** The volunteer ambulance or rescue squad's shield: the red cross (to 1973) or the Star of Life. */
export function squadShield({ gold = false, rank = 'EMT', number = null, town = '', word = 'RESCUE SQUAD', sol = true, bugles = 0, device = null } = {}) {
  const m = gold ? GOLD : SILVER;
  const body = 'M6 6 Q20 1.6 34 6 Q36.4 27 20 43 Q3.6 27 6 6 Z';
  const centre = sol ? `<circle cx="20" cy="19.4" r="8.2" fill="#f4f4f2" stroke="${m.edge}" stroke-width=".5"/>${starOfLife(20, 19.4, 14)}` : `<circle cx="20" cy="19.4" r="8.2" fill="#f4f4f2" stroke="${m.edge}" stroke-width=".5"/>${greekCross(20, 19.4, 6, '#c0242f')}`;
  const mark = bugles ? bugleDevice(bugles, 20, 30.8, m.edge, 4.4) : device ? rankDevice(device, 20, 30.8, m.edge) : '';
  return box(40, 46, `<path d="${body}" fill="${m.fill}" stroke="${m.edge}" stroke-width=".9"/>${glint(11, 16, 3.4, 8)}${centre}
    ${fit(20, 9.4, town ? town.toUpperCase() : word, 17, 3, INK)}
    ${mark}<rect x="8.6" y="33.6" width="22.8" height="5.4" rx="1" fill="${INK}"/>${fit(20, 37.7, number != null ? `${rank} ${number}` : rank, 21, 3.4, m.fill)}
    ${town && !mark ? fit(20, 31.4, word, 14, 2.2, INK) : ''}`);
}
/** The crowned "SC" lapel badge of the Great War's Special Constables. */
export function scLapel() {
  const m = SILVER;
  return box(40, 40, `${crown(20, 3, 14, m)}<circle cx="20" cy="24" r="12" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/>${glint(13, 14, 5, 3)}<circle cx="20" cy="24" r="9.2" fill="${INK}"/>${fit(20, 27.6, 'SC', 12, 10, m.fill)}${fit(20, 37.8, 'SPECIAL CONSTABLE', 22, 2.4, m.edge)}`);
}
/** The RNLI crew's badge: the flag (St George's cross, the blue anchor roundel) under the crown, the station round it. */
export function rnliBadge({ gold = false, station = '', rank = '' } = {}) {
  const m = gold ? GOLD : SILVER;
  return box(40, 46, `${crown(20, 1.6, 12, m)}<circle cx="20" cy="23" r="15" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/>${glint(13, 14, 5, 3)}<circle cx="20" cy="23" r="11.6" fill="${INK}"/>
    <rect x="11.6" y="17.6" width="16.8" height="10.8" fill="#fff"/><path d="M11.6 23 H28.4 M20 17.6 V28.4" stroke="#c0242f" stroke-width="2.4"/><circle cx="20" cy="23" r="2.4" fill="#1d3f8a"/><path d="M20 21.6 V24.6 M18.9 24 Q20 25.2 21.1 24" stroke="#fff" stroke-width=".5" fill="none"/>
    ${fit(20, 14.6, 'R.N.L.I.', 10, 2.6, m.fill)}${fit(20, 33.4, station ? station.toUpperCase() : 'LIFEBOAT', 13, 2.4, m.fill)}
    ${rank ? `${scroll(6, 34, 39, 5, INK, true)}${fit(20, 43.2, rank, 24, 3, m.fill)}` : ''}`);
}
/** The Order of St John's cap badge: the eight-pointed cross in its ring, the lions and unicorns between the arms. */
export function stJohnBadge({ word = 'ST JOHN AMBULANCE', gold = false } = {}) {
  const m = gold ? GOLD : SILVER;
  const beasts = [45, 135, 225, 315].map((a) => { const r = (a * Math.PI) / 180; return `<circle cx="${f2(20 + 9.6 * Math.cos(r))}" cy="${f2(20 + 9.6 * Math.sin(r))}" r="1.5" fill="${m.fill}" stroke="${m.edge}" stroke-width=".3"/>`; }).join('');
  return box(40, 44, `<circle cx="20" cy="20" r="17.4" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/>${glint(13, 14, 5, 3)}<circle cx="20" cy="20" r="14" fill="#141414"/>${eightPoint(20, 20, 12, m.fill, m.edge)}${beasts}
    ${scroll(3, 37, 36.4, 5.6, '#141414', true)}${fit(20, 41, word, 30, 3, m.fill)}`);
}
/** A Red Cross society's badge: the red cross on white enamel in a metal ring, the society's name, the detachment below. */
export function redCrossBadge({ society = 'RED CROSS', sub = '', gold = false } = {}) {
  const m = gold ? GOLD : SILVER;
  return box(40, 44, `<circle cx="20" cy="19" r="17" fill="${m.fill}" stroke="${m.edge}" stroke-width=".8"/>${glint(13, 14, 5, 3)}<circle cx="20" cy="19" r="11.4" fill="#f6f6f4"/>${greekCross(20, 19, 8.4, '#c8102e')}
    ${fit(20, 6.4, society, 20, 2.6, INK)}${fit(20, 34.2, sub ? '' : 'VOLUNTEER', 16, 2.4, INK)}
    ${sub ? `${scroll(5, 35, 35.4, 5.6, INK, true)}${fit(20, 40, sub, 27, 3, m.fill)}` : ''}`);
}
/** A crowned civil defence lapel badge: ARP (1936–45, silver) or the Civil Defence Corps's CD (1949–68, gilt on blue). */
export function crownedLetters({ letters = 'ARP', gold = false, field = null, word = '' } = {}) {
  const m = gold ? GOLD : SILVER;
  return box(40, 42, `${crown(20, 2, 14, m)}<path d="M8 13 H32 L30 30 Q20 40 10 30 Z" fill="${field ?? m.fill}" stroke="${m.edge}" stroke-width=".8"/>${fit(20, 26, letters, 17, 9, field ? m.fill : m.edge)}${word ? fit(20, 40.6, word, 30, 2.4, m.edge) : ''}`);
}

/* ---- Cloth patches ---- */
const shieldOutline = 'M3 3 H33 V24 Q33 36 18 42 Q3 36 3 24 Z';
/** A Freiwillige Feuerwehr arm badge: the Land's colours, the helmet and crossed axes, the brigade's town. */
export function feuerwehrPatch({ land = ['#fff', '#fff'], town = '', ddr = false, word = 'FEUERWEHR' } = {}) {
  const emblem = ddr ? `<circle cx="18" cy="21" r="7.4" fill="${RED}" stroke="#fff" stroke-width=".8"/>${fit(18, 23.6, 'FF', 10, 7, '#fff')}`
    : `<path d="M11 14 H25 V22 Q25 28 18 30.6 Q11 28 11 22 Z" fill="${RED}" stroke="#fff" stroke-width=".6"/><path d="M13.6 27 L22.4 16.4 M22.4 27 L13.6 16.4" stroke="#fff" stroke-width="1.1"/><path d="M14.6 21 Q14.6 16.4 18 16.2 Q21.4 16.4 21.4 21 Z" fill="#e8c21a"/>`;
  return patchBox(36, 44, `<path d="${shieldOutline}" fill="${land[0]}" stroke="#1d1d1d" stroke-width="1.2"/><path d="M3 24 V3 H18 V42 Q3 36 3 24 Z" fill="${land[1]}" opacity=".85"/><rect x="3" y="3" width="30" height="8.4" fill="#1d2540"/>${fit(18, 9.2, word, 27, 4, '#fff')}${emblem}<rect x="6" y="32" width="24" height="5.2" rx="1" fill="#1d2540"/>${fit(18, 36, town.toUpperCase(), 22, 3.2, '#fff')}`);
}
/** The THW's sleeve badge: the blue cogwheel, and the Ortsverband's name beneath. */
export function thwPatch({ town = '' } = {}) {
  const pts = []; for (let i = 0; i < 24; i++) { const a = (Math.PI * i) / 12; const r = i % 2 ? 9.4 : 11.4; pts.push(`${f2(18 + r * Math.cos(a))} ${f2(17 + r * Math.sin(a))}`); }
  return patchBox(36, 44, `<rect x="1" y="1" width="34" height="42" rx="4" fill="#1d3f8a" stroke="#f4f4f4" stroke-width="1"/><path d="M${pts.join(' L')} Z" fill="#f4f4f4"/><circle cx="18" cy="17" r="7" fill="#1d3f8a"/>${fit(18, 19.2, 'THW', 11, 5.4, '#f4f4f4')}${fit(18, 35, `OV ${town}`.toUpperCase(), 30, 3.6, '#f4f4f4')}`);
}
/** A lettered shoulder patch: a brigade's or unit's initials and its name (CFA, RFS, SES, CD, SAR). */
export function letterPatch({ letters, name = '', bg = RED, fg = '#fff', mark = '' } = {}) {
  return patchBox(36, 44, `<path d="M3 8 Q3 2 18 2 Q33 2 33 8 V34 Q18 44 3 34 Z" fill="${bg}" stroke="${fg}" stroke-width="1.4"/>${mark}${fit(18, mark ? 29.4 : 24, letters, 24, mark ? 7 : 10, fg)}${name ? fit(18, mark ? 35.4 : 33, name.toUpperCase(), 24, 3, fg) : ''}`);
}
const flame = (fill) => `<path d="M18 6 Q24.6 12 22.4 18 Q21.6 15.4 19.6 14.6 Q21 19 18 21 Q15 19 16.4 14.6 Q14.2 16 13.6 18 Q11.4 12 18 6 Z" fill="${fill}"/>`;
const cdTriangle = '<path d="M18 5 L26 19 H10 Z" fill="#1d4fbf"/>';
/** The mountain rescue cross (Approximation: each team has its own badge; the white cross is the Alpine rescue services' sign). */
export function mountainCross({ name = '', bg = '#c0242f' } = {}) {
  return patchBox(36, 44, `<circle cx="18" cy="18" r="16" fill="${bg}" stroke="#f4f4f4" stroke-width="1.2"/>${greekCross(18, 18, 10, '#f4f4f4')}<circle cx="18" cy="18" r="12.6" fill="none" stroke="#e8c21a" stroke-width=".9" stroke-dasharray="1.6 1"/><rect x="3" y="35" width="30" height="7" rx="2" fill="#1d1d1d"/>${fit(18, 40.2, (name || 'MOUNTAIN RESCUE').toUpperCase(), 28, 3.4, '#f4f4f4')}`);
}

/* ---- Which badge a volunteer wears ---- */
/** The word on a badge's rank scroll, from the rank's title (Approximation: abbreviated as badges are). */
export function badgeWord(title = '') {
  let t = String(title).toUpperCase().replace(/\s*\(.*\)\s*$/, '');
  for (const [re, w] of [[/DRIVER\/OPERATOR/, 'DRIVER'], [/EMERGENCY MEDICAL RESPONDER/, 'EMR'], [/EMERGENCY MEDICAL TECHNICIAN/, 'EMT'], [/VOLUNTEER FIRE CHIEF|^FIRE CHIEF$/, 'CHIEF'], [/^CHIEF OF EMS$/, 'CHIEF'], [/^PROBATIONARY /, 'PROB. '], [/^SENIOR /, 'SR. '], [/^ASSISTANT /, 'ASST. '], [/\bRESERVE /g, ''], [/^AUXILIARY /, 'AUX. '], [/^SQUAD CHIEF$/, 'CHIEF']]) t = t.replace(re, w);
  return t.trim() || 'MEMBER';
}
/** A number that stays with the member: from the unit, the service and the age joined. */
export const memberNumber = (unit, serviceId, joinedAge, lo, hi) => lo + (hash(`${unit}|${serviceId}|${joinedAge ?? ''}`) % (hi - lo + 1));
/** The town in an American unit's name ("Cedar Falls Volunteer Fire Department", "Station 3 — Cedar Falls …"). */
export function townOfUnit(unit = '', fallback = '') {
  const u = String(unit).replace(/^(Station|Flotilla)\s+\d+\s+—\s+/, '').replace(/^American Red Cross\s+—\s+/, '');
  const m = /^(.+?)\s+(Colored\s+)?(Volunteer|Hose|Engine|Hook|Rescue|First Aid|Police|Composite|Senior|Cadet|CERT|Neighborhood|Medical|Search|Mountain|Ski|Chapter|Fire)\b/.exec(u);
  return (m?.[1] ?? fallback ?? '').trim();
}
const LAND = { 'DE-BY': ['#fff', '#1f6fbf'], 'DE-BW': ['#1d1d1d', '#e8c21a'], 'DE-NW': ['#2f8a3a', '#fff'], 'DE-NI': ['#1d1d1d', '#c0242f'], 'DE-HE': ['#c0242f', '#fff'], 'DE-SN': ['#fff', '#2f8a3a'], 'DE-TH': ['#fff', '#c0242f'], 'DE-RP': ['#1d1d1d', '#e8c21a'], 'DE-SH': ['#1f4f9a', '#fff'], 'DE-MV': ['#1f4f9a', '#e8c21a'], 'DE-ST': ['#e8c21a', '#1d1d1d'], 'DE-BB': ['#c0242f', '#fff'], 'DE-BE': ['#c0242f', '#fff'], 'DE-HH': ['#c0242f', '#fff'], 'DE-HB': ['#c0242f', '#fff'], 'DE-SL': ['#1f4f9a', '#fff'] };
const DE_EAST = ['DE-SN', 'DE-TH', 'DE-ST', 'DE-BB', 'DE-MV'];
/** The bugles on an American fire or rescue officer's badge by the rank's place on the ladder (lieutenant, captain, chief). */
const bugleCount = (i, top) => (i >= top ? 5 : i === top - 1 ? 2 : i === top - 2 ? 1 : 0);
/** Police reserve devices by the rank's title (as the paid shield's seal). */
const policeDevice = (t) => (/Corporal/.test(t) ? 'chev2' : /Sergeant/.test(t) ? 'chev3' : /Lieutenant/.test(t) ? 'bar1' : /Captain/.test(t) ? 'bar2' : /Inspector/.test(t) ? 'leaf1' : null);

/**
 * The badge a volunteer wears: { svg, label, at ('breast' | 'cap' | 'none'), patch?, note? } or null.
 * x: { serviceId, cc, y, i, top, title, unit, town, name (the organisation of the day), stateId, officer, chief, n, joinedAge, female }
 */
export function volunteerBadge(x) {
  const { serviceId, cc, y, i = 0, top = 6, unit = '', name = '', officer, stateId } = x;
  const title = x.title ?? '';
  const town = x.town || townOfUnit(unit) || '';
  const n = x.n ?? 1;
  const num = (lo, hi) => memberNumber(unit || town, serviceId, x.joinedAge, lo, hi);
  const word = badgeWord(title);
  const out = (o) => ({ at: 'breast', ...o });
  if (serviceId === 'fire' || (serviceId === 'wildland' && cc === 'AU')) {
    if (cc === 'US' || cc === 'CA') {
      const patch = y >= 1955 ? departmentPatch(`${town || 'Town'} Volunteer Fire Department`, 'fire') : null;
      if (y < 1870) return out({ svg: paradeShield({ company: /Hook/.test(unit) ? 'H. & L. CO.' : /Engine/.test(unit) ? 'ENGINE CO.' : 'HOSE CO.', n, town: town.toUpperCase() }), label: `The company's silver parade shield, No. ${n}`, note: 'Worn on the parade shirt; at a fire the company\'s number was on the helmet front.' });
      const gold = officer || i >= top - 2;
      const number = i >= top ? null : num(1, 60);
      const leaf = cc === 'CA' && y >= 1965;
      const svg = companyCross({ gold, rank: word, n, number, bugles: bugleCount(i, top), town: town.toUpperCase(), word: cc === 'CA' ? 'V.F.D.' : y < 1900 ? 'FIRE CO.' : 'V.F.D.', leaf });
      return out({ svg, label: `${gold ? 'Gold' : 'Silver'} Maltese cross, company ${n}${number != null ? `, No. ${number}` : ''}`, note: 'The company\'s own badge: the rank on the scroll, the town below.', patch });
    }
    if (cc === 'DE' || cc === 'AT') {
      const land = cc === 'AT' ? ['#c0242f', '#fff'] : LAND[stateId] ?? ['#fff', '#d8dde3'];
      const ddr = /DDR/.test(name) || (cc === 'DE' && DE_EAST.includes(stateId) && y >= 1949 && y < 1990);
      if (y < 1938) return null;
      const t = town || (unit.replace(/^Freiwillige Feuerwehr\s+/, '').split(/\s+[—-]\s+/)[0]);
      return { at: 'none', svg: feuerwehrPatch({ land, town: t, ddr, word: ddr ? 'FEUERWEHR' : 'FREIW. FEUERWEHR' }), label: `The Ärmelabzeichen${ddr ? ' of the DDR\'s Freiwillige Feuerwehr' : cc === 'DE' && LAND[stateId] ? ' in the Land\'s colours' : ''}, ${t}`, patch: 'self', patchOn: 'left' };
    }
    if (cc === 'AU') {
      const vic = stateId === 'AU-VIC' && y >= 1944; const nsw = stateId === 'AU-NSW' && y >= 1997;
      if (y < 1944 && !nsw) return null;
      const brigade = town || unit.split(/\s+(Rural|Fire|Brigade|—)/)[0];
      const svg = vic ? letterPatch({ letters: 'CFA', name: brigade, bg: RED }) : nsw ? letterPatch({ letters: 'RFS', name: brigade, bg: '#f2c01e', fg: '#1d1d1d', mark: flame(RED) }) : letterPatch({ letters: stateId === 'AU-SA' && y >= 1976 ? 'CFS' : 'BFB', name: brigade, bg: RED });
      return { at: 'none', svg, label: `${vic ? 'The CFA' : nsw ? 'The Rural Fire Service' : 'The brigade'} shoulder patch, ${brigade}`, patch: 'self' };
    }
    return null;
  }
  if (serviceId === 'ambulance') {
    if (cc === 'US') {
      if (y < 1930) return null;
      const sol = y >= 1973;
      const gold = i >= 4;
      const number = i >= top ? null : num(1, 80);
      const squad = /First Aid/.test(unit) ? 'FIRST AID SQUAD' : /Ambulance Corps/.test(unit) ? 'AMBULANCE CORPS' : 'RESCUE SQUAD';
      return out({ svg: squadShield({ gold, rank: word, number, town, word: squad, sol, bugles: i >= 4 ? bugleCount(i, top) : 0, device: i === 3 ? 'chev3' : null }), label: `${gold ? 'Gold' : 'Silver'} ${sol ? 'Star of Life' : 'red cross'} shield${number != null ? `, No. ${number}` : ''}`, patch: y >= 1960 ? departmentPatch(`${town || 'Town'} Rescue Squad`, 'ems') : null });
    }
    if (/St\.? John|Hato Hone/.test(name) || (['GB', 'AU', 'NZ', 'CA', 'ZA', 'MT'].includes(cc) && !/Andrew|Malta|Malteser|Johanniter|Samariter|Rotes|DRK/.test(name))) {
      if (y < 1887) return null;
      return { at: 'cap', svg: stJohnBadge({ word: y < 1974 && cc === 'GB' ? 'ST JOHN AMB. BRIGADE' : 'ST JOHN AMBULANCE' }), label: 'The St John cap badge: the eight-pointed cross, the lions and unicorns' };
    }
    return null;
  }
  if (serviceId === 'police') {
    if (cc === 'US' || cc === 'CA') {
      const war = cc === 'US' && y >= 1941 && y < 1946;
      const gold = i >= 5;
      const number = i >= top ? null : num(100, 999);
      return out({ svg: policeShield({ gold, rank: war ? 'AUX. POLICE' : word, number, word: war ? 'AUXILIARY' : 'RESERVE', device: policeDevice(title), tier: i >= 5 ? 'command' : i >= 3 ? 'supervisor' : 'line', eagleTop: y >= 1900 }), label: `${gold ? 'Gold' : 'Silver'} ${war ? 'auxiliary police' : 'reserve'} shield${number != null ? `, No. ${number}` : ''}`, patch: y >= 1955 && !war ? departmentPatch(`${town || 'Town'} Police Department`, 'police') : null });
    }
    if (['GB', 'AU', 'NZ'].includes(cc) && !/Ulster|RUC|PSNI/.test(name)) {
      if (y < 1919) return out({ svg: scLapel(), label: 'The crowned SC lapel badge' });
      const number = i >= 3 ? null : num(1, 999);
      return { at: 'cap', svg: brunswickStar({ crown: true, word: 'SPECIAL', number }), label: `The Special Constabulary's cap badge${number != null ? `, No. ${number}` : ''}` };
    }
    return null;
  }
  if (serviceId === 'auxiliary' && /RNLI|Preservation of Life/.test(name) && y >= 1854) {
    const station = unit.replace(/\s+Lifeboat Station.*$/, '') || town;
    return { at: 'none', svg: rnliBadge({ gold: i >= top - 1, station, rank: i >= 2 ? word : '' }), label: `The RNLI crew badge, ${station}${i >= 2 && title ? ` (${title})` : ''}` };
  }
  if (serviceId === 'redcross') {
    if (cc === 'GB' && y >= 1909) return out({ svg: redCrossBadge({ society: 'BRITISH RED CROSS', sub: y < 1990 ? `V.A.D. ${(x.area ?? town).toUpperCase()} ${num(2, 120)}` : town.toUpperCase(), gold: i >= top }), label: y < 1990 ? 'The British Red Cross badge and the Voluntary Aid Detachment\'s number' : 'The British Red Cross badge' });
    if (cc === 'US' && y >= 1905) return out({ svg: redCrossBadge({ society: 'AMERICAN RED CROSS', sub: x.female && y >= 1918 && y < 1965 ? 'GRAY LADY' : word, gold: i >= top }), label: 'The American Red Cross volunteer\'s badge' });
    return null;
  }
  if (serviceId === 'cert') {
    if (cc === 'GB' && /Air Raid/.test(name)) return out({ svg: crownedLetters({ letters: 'ARP', word: 'AIR RAID PRECAUTIONS' }), label: 'The silver ARP badge (1936–45)' });
    if (cc === 'GB' && /Civil Defence/.test(name)) return { at: 'cap', svg: crownedLetters({ letters: 'CD', gold: true, field: '#1d2540', word: 'CIVIL DEFENCE' }), label: 'The Civil Defence Corps badge (1949–68)' };
    if (cc === 'DE' && /THW/.test(name)) return { at: 'none', svg: thwPatch({ town: town || unit.replace(/^THW-Ortsverband\s+/, '') }), label: 'The THW sleeve badge and the Ortsverband\'s name', patch: 'self', patchOn: 'left' };
    if ((cc === 'AU' || cc === 'NZ') && y >= 1975 && !/Civil Defence/.test(name)) return { at: 'none', svg: letterPatch({ letters: 'SES', name: town, bg: '#f07a1a', fg: '#fff', mark: cdTriangle }), label: 'The SES orange shoulder patch', patch: 'self' };
    if (cc !== 'US' && y >= 1977) return { at: 'none', svg: letterPatch({ letters: 'CD', name: town, bg: '#f07a1a', mark: cdTriangle }), label: 'The international civil defence sign (1977)', patch: 'self' };
    return null;
  }
  if (serviceId === 'sar') {
    if (/Mountain|Berg|Alpine|CNSAS|Andino|Bergrettung/.test(`${name} ${unit}`) && y >= 1947) return { at: 'none', svg: mountainCross({ name: /Bergwacht/.test(name) ? 'BERGWACHT' : 'MOUNTAIN RESCUE', bg: /Bergwacht|Bergrettung/.test(name) ? '#c0242f' : '#2f6b3a' }), label: 'The mountain rescue cross', patch: 'self' };
    if (y >= 1965 && !(cc === 'AU' && /SES/.test(name))) return { at: 'none', svg: letterPatch({ letters: 'SAR', name: town, bg: '#d9541e' }), label: 'The Search and Rescue patch', patch: 'self' };
    return null;
  }
  return null;
}
