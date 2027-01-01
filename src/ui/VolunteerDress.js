/**
 * What volunteer emergency services wore, by service, country, organisation and period, and each
 * service's own badge. Uniform.js draws the figure; this file says what goes on it, in the shape
 * Workwear.js uses ({ coat, legs, long, skirt, hat, over, rank, buttons, kind, note }), plus
 * `emblem` ({ svg, label }): the service's breast, cap or sleeve badge on its own.
 *
 * The badges are simplified heraldic-style drawings (a cross, a cogwheel, a flag), not copies of
 * anyone's logo. Each appears only from the year its service or emblem did:
 *   Maltese cross fire badge   US companies from about the 1870s (Approximation: shield and cross
 *                              badges spread with the paid departments after the Civil War); before,
 *                              the company's number on the leather helmet front only
 *   Star of Life               1973 (NHTSA); American rescue squads wore a red cross before it
 *   CAP triangle and propeller 1941 (Office of Civilian Defense); OCD triangle 1941–45; the CD
 *                              triangle of the Federal Civil Defense Administration 1950–79
 *   International civil defence sign (blue triangle on orange): 1977 (Additional Protocol I)
 *   RNLI flag                  1854 (the Institution renamed); the THW cogwheel 1950; the Technische
 *                              Nothilfe's 1919–45; CFA 1944; NSW RFS 1997; SES 1975
 *
 * Periods of dress (each said where it is used): the red bib-front shirt and leather helmet of the
 * American volunteer company (to about 1900), the rubber turnout coat and three-quarter boots (to
 * the 1970s), Nomex bunker gear with reflective trim (from about 1975); American fire and police
 * officers (lieutenant up) in white shirts from the 1950s; ambulance squads in white (to about
 * 1975) then navy; Civil Air Patrol in Army khaki (1941–48) then Air Force blue with CAP's grey
 * officer epaulettes; the Coast Guard Auxiliary in the service's blue with silver and the "A"; the
 * Red Cross's Gray Ladies (1918–1960s) and Motor Corps; CERT's green; RNLI cork (1854), kapok (from
 * 1904) then inflatable lifejackets (1970s) over oilskins; St John's black and white, then green;
 * the Special Constable's armband (to 1919), then the regulars' uniform with "SC"; the AFS and NFS
 * (1938–48); the Feuerwehr's dark blue with the Land's arm badge; THW blue; Australia's yellow
 * bushfire gear and SES orange; Japan's happi coats and the shōbōdan's navy with the snow crystal.
 */
import { volunteerOutfit } from './Workwear.js';
import { defByKey, defsFor, placeOf } from '../modules/emergency/abroad/index.js';
import { yearNow } from '../modules/world/Eras.js';
import { volunteerBadge, townOfUnit } from './VolunteerBadges.js';
import { SERVICES } from '../modules/emergency/EmergencyEngine.js';

const GOLD = '#d4a017';
const SILVER = '#c9ced6';
const WHITE = '#f6f6f4';
const NAVY = '#1d2540';
const RED = '#c0242f';
const CROWN = ['GB', 'IE', 'AU', 'NZ', 'IN', 'ZA', 'CA', 'MT'];

/* ---- Emblems: drawn in a 20×20 box ---- */
const arm8 = (fill) => [0, 90, 180, 270].map((r) => `<path d="M10 10 L6 1.2 L10 3.6 L14 1.2 Z" fill="${fill}" transform="rotate(${r} 10 10)"/>`).join('');
const txt = (s, x, y, size, fill, weight = 800) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="middle" fill="${fill}" font-family="Arial,sans-serif">${s}</text>`;
const shieldPath = 'M10 1 L18 4 V10 Q18 16.5 10 19 Q2 16.5 2 10 V4 Z';
const gearPath = (cx, cy, r, teeth = 10) => {
  const pts = [];
  for (let i = 0; i < teeth * 2; i += 1) {
    const a = (Math.PI * i) / teeth; const rr = i % 2 ? r * 0.8 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
};

export const EMBLEMS = {
  /** The fire service's Maltese cross with the company number: 'VOLUNTEER' companies' breast badge. */
  maltese: (n = 1, fill = SILVER, text = '#1d1d1d') => `${arm8(fill)}<circle cx="10" cy="10" r="3.6" fill="${fill}" stroke="${text}" stroke-width=".5"/>${txt(n, 10, 11.6, 4.4, text)}`,
  /** The volunteer company's leather helmet front (number and the company's initials). */
  front: (n = 1, fill = '#1d1d1d', ink = GOLD) => `<path d="M3 2 H17 L16 17 Q10 20 4 17 Z" fill="${fill}" stroke="${ink}" stroke-width=".8"/>${txt(n, 10, 13, 8, ink, 700)}`,
  starOfLife: () => `${[0, 60, 120].map((r) => `<rect x="7.6" y="1" width="4.8" height="18" rx=".5" fill="#1f5fbf" stroke="#fff" stroke-width=".5" transform="rotate(${r} 10 10)"/>`).join('')}<path d="M10 4 V16" stroke="#fff" stroke-width="1"/><path d="M8.6 6 Q11.6 7.4 8.6 9 Q11.6 10.6 8.6 12 Q11.6 13.4 9.4 14.6" stroke="#fff" stroke-width=".6" fill="none"/>`,
  redCross: (bg = WHITE) => `<circle cx="10" cy="10" r="9" fill="${bg}" stroke="${RED}" stroke-width=".6"/><path d="M8 3.5 H12 V8 H16.5 V12 H12 V16.5 H8 V12 H3.5 V8 H8 Z" fill="${RED}"/>`,
  /** St John's eight-pointed cross (white on black). */
  stJohn: () => `<circle cx="10" cy="10" r="9.6" fill="#141414"/>${arm8('#f4f4f4')}`,
  /** The Order of Malta's and the Johanniter's white eight-pointed cross on red. */
  orderCross: (shield = false) => `${shield ? `<path d="${shieldPath}" fill="${RED}"/>` : `<circle cx="10" cy="10" r="9.6" fill="${RED}"/>`}<g transform="translate(1.6 1.4) scale(.84)">${arm8('#fff')}</g>`,
  /** St Andrew's saltire (Scotland). */
  saltire: () => `<circle cx="10" cy="10" r="9.6" fill="#1d4f9a"/><path d="M4 4 L16 16 M16 4 L4 16" stroke="#fff" stroke-width="2.6"/><circle cx="10" cy="10" r="2" fill="${RED}"/>`,
  /** The Magen David Adom's red six-pointed star. */
  mda: () => `<circle cx="10" cy="10" r="9.6" fill="#fff" stroke="${RED}" stroke-width=".5"/><path d="M10 2.5 L16.5 14 H3.5 Z M10 17.5 L3.5 6 H16.5 Z" fill="none" stroke="${RED}" stroke-width="1.6"/>`,
  /** Civil Air Patrol: a white triangle on a blue disc, the red three-bladed propeller on it. */
  cap: () => `<circle cx="10" cy="10" r="9.6" fill="#1d3f8a"/><path d="M10 3 L17 15.4 H3 Z" fill="#fff"/>${[0, 120, 240].map((r) => `<path d="M10 11 Q9 8 10 6 Q11 8 10 11 Z" fill="${RED}" transform="rotate(${r} 10 11)"/>`).join('')}`,
  /** The Coast Guard Auxiliary: a silver shield with the red "A" in a blue ring. */
  cgAux: () => `<circle cx="10" cy="10" r="9.6" fill="#1d2f6b"/><circle cx="10" cy="10" r="7.4" fill="#fff"/><path d="M10 4 L15 6 V10 Q15 14 10 16 Q5 14 5 10 V6 Z" fill="${SILVER}" stroke="#1d2f6b" stroke-width=".5"/>${txt('A', 10, 13.6, 8, RED)}`,
  /** The Coast Guard's own diagonal stripe is the service's: the Auxiliary patch carries an anchor here. */
  anchor: (fill = '#1d2f6b', bg = '#fff') => `<circle cx="10" cy="10" r="9.6" fill="${bg}" stroke="${fill}" stroke-width=".8"/><path d="M10 4 V16 M6.5 7 H13.5 M4.8 12 Q6 16 10 16 Q14 16 15.2 12" stroke="${fill}" stroke-width="1.4" fill="none"/><circle cx="10" cy="4" r="1.3" fill="none" stroke="${fill}" stroke-width=".9"/>`,
  /** The RNLI's flag: St George's cross, a blue anchor in the centre. */
  rnli: () => `<rect x="1" y="4" width="18" height="12" fill="#fff" stroke="#999" stroke-width=".4"/><path d="M1 10 H19 M10 4 V16" stroke="${RED}" stroke-width="2.6"/><circle cx="10" cy="10" r="2.6" fill="#1d3f8a"/><path d="M10 8.4 V11.6 M8.8 11 Q10 12.4 11.2 11" stroke="#fff" stroke-width=".6" fill="none"/>`,
  /** A Feuerwehr arm badge: helmet over crossed axes on red, the Land's colours across the foot. */
  feuerwehr: (land = ['#fff', '#fff']) => `<path d="${shieldPath}" fill="${RED}"/><path d="M6 15 L14 6 M14 15 L6 6" stroke="#fff" stroke-width="1.3"/><path d="M6.4 9.6 Q6.4 4.6 10 4.4 Q13.6 4.6 13.6 9.6 Z" fill="#fff"/><rect x="5.6" y="9.4" width="8.8" height="1.4" fill="#fff"/><path d="M4.4 15.4 Q10 18.6 15.6 15.4 L15.4 14 H4.6 Z" fill="${land[0]}"/><path d="M7 16.9 Q10 17.9 13 16.9 L13.4 15.2 H6.6 Z" fill="${land[1]}"/>`,
  /** The THW's blue cogwheel. */
  thw: () => `<path d="${gearPath(10, 10, 9.6, 12)}" fill="#1d3f8a"/><circle cx="10" cy="10" r="5.8" fill="#fff"/>${txt('THW', 10, 11.6, 4.2, '#1d3f8a')}`,
  /** The Technische Nothilfe's grey cogwheel and hammer (1919–45). */
  tn: () => `<path d="${gearPath(10, 10, 9.6, 10)}" fill="#6b6f74"/><circle cx="10" cy="10" r="5.6" fill="#d8d8d8"/><path d="M7 13 L12.6 7.4 M11 6 L14 9" stroke="#333" stroke-width="1.4"/>`,
  /** Country fire brigades: a red shield lettered with the service's initials (CFA, CFS, BFB…). */
  letters: (s, bg = RED, ink = '#fff', shape = 'shield') => `${shape === 'shield' ? `<path d="${shieldPath}" fill="${bg}" stroke="#fff" stroke-width=".5"/>` : `<circle cx="10" cy="10" r="9.6" fill="${bg}"/>`}${txt(s, 10, s.length > 3 ? 12 : 12.6, s.length > 3 ? 4.4 : 5.6, ink)}`,
  /** A bush fire service: a red flame on yellow. */
  flame: (s = 'RFS') => `<circle cx="10" cy="10" r="9.6" fill="#f2c01e"/><path d="M10 2.6 Q14.6 7 13 11 Q12.4 9 11 8.4 Q12 11.6 10 13 Q8 11.6 9 8.4 Q7.4 9.4 7 11 Q5.4 7 10 2.6 Z" fill="${RED}"/>${txt(s, 10, 17.4, 4, '#1d1d1d')}`,
  /** The international civil defence sign: a blue triangle on orange (1977). */
  civilDefence: (s = '') => `<rect x="1" y="1" width="18" height="18" rx="2" fill="#f07a1a"/><path d="M10 3.4 L16.4 15.4 H3.6 Z" fill="#1d4fbf"/>${s ? txt(s, 10, 14.4, 3.6, '#fff') : ''}`,
  /** America's civil defence: the Office of Civilian Defense (1941–45) and the FCDA's "CD" (1950–79). */
  ocd: (s = '') => `<circle cx="10" cy="10" r="9.6" fill="#1d3f8a"/><path d="M10 3 L17 15.4 H3 Z" fill="#fff"/>${s ? txt(s, 10, 13.6, s.length > 1 ? 4.6 : 5.6, RED) : '<path d="M7 12.4 H13 M7.8 10.6 H12.2" stroke="#c0242f" stroke-width="1"/>'}`,
  /** Britain's wartime and Cold War civil services: a crown over the letters (ARP, AFS, NFS, CD). */
  crowned: (s, ink = SILVER, bg = '#1d1d1d') => `<circle cx="10" cy="11" r="8.6" fill="${bg}" stroke="${ink}" stroke-width=".7"/><path d="M5.6 6.4 L7 3 L8.6 5 L10 2.4 L11.4 5 L13 3 L14.4 6.4 Z" fill="${ink}"/>${txt(s, 10, 14.4, s.length > 2 ? 5 : 6, ink)}`,
  /** Japan's fire service snow crystal (shōbō no kishō, from 1948). */
  snow: (ink = GOLD, bg = '#1d2540') => `<circle cx="10" cy="10" r="9.6" fill="${bg}"/>${[0, 60, 120].map((r) => `<g transform="rotate(${r} 10 10)"><path d="M10 2 V18" stroke="${ink}" stroke-width="1.1"/><path d="M8 4.4 L10 6 L12 4.4 M8 15.6 L10 14 L12 15.6" stroke="${ink}" stroke-width=".8" fill="none"/></g>`).join('')}<circle cx="10" cy="10" r="2" fill="${ink}"/>`,
  /** An Edo fire brigade's crest (the kumi's mon): a white ring on indigo. */
  mon: (n = 1) => `<circle cx="10" cy="10" r="9.6" fill="#22305a"/><circle cx="10" cy="10" r="6.4" fill="none" stroke="#fff" stroke-width="1.4"/>${txt(n, 10, 12.4, 6.4, '#fff', 700)}`,
  /** Surf lifesaving's red-and-yellow quarters. */
  sls: () => `<circle cx="10" cy="10" r="9.6" fill="#f2c01e"/><path d="M10 10 V0.4 A9.6 9.6 0 0 1 19.6 10 Z M10 10 V19.6 A9.6 9.6 0 0 1 0.4 10 Z" fill="${RED}"/>`,
  /** A volunteer fire association's crest: helmet over crossed axes on a shield (Portugal, Argentina, Chile…). */
  crest: (bg = RED, ink = GOLD, s = '') => `<path d="${shieldPath}" fill="${bg}" stroke="${ink}" stroke-width=".6"/><path d="M6 15 L14 6 M14 15 L6 6" stroke="${ink}" stroke-width="1.2"/><path d="M6.6 9.4 Q6.6 4.6 10 4.4 Q13.4 4.6 13.4 9.4 Z" fill="${ink}"/>${s ? txt(s, 10, 17, 3.6, ink) : ''}`,
  /** A Chilean compañía's helmet front: its number on the company's colour. */
  compania: (n = 1, bg = RED, ink = '#fff') => `<path d="M3 3 H17 L16 16 Q10 19.4 4 16 Z" fill="${bg}" stroke="${ink}" stroke-width=".8"/>${txt(n, 10, 13, 8, ink, 700)}`,
  /** A police reserve shield (silver), the word on a scroll. */
  shield: (ink = SILVER, s = '') => `<path d="M4 3 Q10 0.6 16 3 L17 8 Q16.4 15 10 19 Q3.6 15 3 8 Z" fill="${ink}" stroke="#666" stroke-width=".5"/><circle cx="10" cy="9" r="3" fill="#e8e8e8" stroke="#888" stroke-width=".4"/>${s ? `<rect x="2" y="13" width="16" height="3.6" rx="1" fill="#1d2540"/>${txt(s, 10, 15.7, 2.6, '#fff')}` : ''}`,
  /** The police's star (the crowned Brunswick star of the British pattern), for the cap. */
  brunswick: (ink = SILVER) => `${[0, 45, 90, 135].map((r) => `<path d="M10 0.8 L11.4 10 L8.6 10 Z M10 19.2 L11.4 10 L8.6 10 Z" fill="${ink}" transform="rotate(${r} 10 10)"/>`).join('')}<circle cx="10" cy="10" r="4.4" fill="#1d2540" stroke="${ink}" stroke-width=".7"/>`,
  /** A sleeve or vest disc with initials (CERT, MRC, SAR…). */
  disc: (s, bg, ink = '#fff') => `<circle cx="10" cy="10" r="9.6" fill="${bg}" stroke="#fff" stroke-width=".6"/>${txt(s, 10, s.length > 3 ? 11.6 : 12, s.length > 3 ? 4.4 : 5.4, ink)}`,
  /** A ski patroller's cross (white on red: the patrol's own, since the 1940s). */
  skiCross: (ink = '#fff', bg = RED) => `<rect x="1" y="1" width="18" height="18" rx="3" fill="${bg}"/><path d="M10 3 V17 M3 10 H17" stroke="${ink}" stroke-width="4"/>`,
  /** A mountain rescue badge: a white peak on blue or red. */
  peak: (bg = RED) => `<circle cx="10" cy="10" r="9.6" fill="${bg}"/><path d="M3 15 L8 6 L11 11 L13 8 L17 15 Z" fill="#fff"/>`,
  /** The Bergwacht's edelweiss (on the red cross of the DRK). */
  edelweiss: () => `<circle cx="10" cy="10" r="9.6" fill="#fff" stroke="${RED}" stroke-width=".8"/>${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="10" cy="5.6" rx="1.8" ry="3.6" fill="#e6e6e0" stroke="#999" stroke-width=".4" transform="rotate(${r} 10 10)"/>`).join('')}<circle cx="10" cy="10" r="2.2" fill="#e8c21a"/>`,
  /** A forest-fire crew's pine on a shield. */
  pine: (bg = '#3e5b3a') => `<path d="${shieldPath}" fill="${bg}"/><path d="M10 3 L15 12 H11.4 V16 H8.6 V12 H5 Z" fill="#e8c21a"/>`,
};
/** An emblem as a standalone badge (for the service card). */
export const emblemSvg = (inner, px = 26) => `<svg class="vol-emblem" viewBox="0 0 20 20" width="${px}" height="${px}" role="img" style="vertical-align:middle">${inner}</svg>`;
/** An emblem placed on the figure (figure frame), its top-left at x, y, s units wide. */
const at = (inner, x, y, s = 9) => (inner ? `<g transform="translate(${x} ${y}) scale(${(s / 20).toFixed(3)})">${inner}</g>` : '');
// Marked, so that a metal badge or a patch can take the place of the plain emblem (volunteerDress).
const mark = (kind, svg) => (svg ? `<g data-vol-${kind}="1">${svg}</g>` : '');
const breast = (inner, s = 8.6) => mark('breast', at(inner, 65.4, 51, s));
const capFront = (inner, s = 7) => at(inner, 60 - s / 2, 22 - s / 2, s);
const sleeves = (inner, s = 8.4) => mark('sleeve', `${at(inner, 30.2, 48, s)}${at(inner, 81.4, 48, s)}`);
/** A whole badge (an <svg> with its own size) fitted into a box on the figure, centred. */
export function fitSvg(svg, x, y, w, h) {
  const m = /<svg[^>]*\bwidth="([\d.]+)"[^>]*\bheight="([\d.]+)"/.exec(svg ?? '');
  if (!m) return '';
  const k = Math.min(w / Number(m[1]), h / Number(m[2]));
  return `<g transform="translate(${(x + (w - Number(m[1]) * k) / 2).toFixed(2)} ${(y + (h - Number(m[2]) * k) / 2).toFixed(2)}) scale(${k.toFixed(3)})">${svg}</g>`;
}
/** Remove every group marked data-vol-<kind> (and what it holds). */
function strip(html, kind) {
  let out = String(html ?? '');
  const open = `<g data-vol-${kind}="1">`;
  for (let at0 = out.indexOf(open); at0 >= 0; at0 = out.indexOf(open)) {
    let depth = 0; let k = at0;
    const re = /<g\b|<\/g>/g; re.lastIndex = at0;
    for (let m = re.exec(out); m; m = re.exec(out)) { depth += m[0] === '</g>' ? -1 : 1; if (!depth) { k = m.index + 4; break; } }
    out = out.slice(0, at0) + out.slice(k);
  }
  return out;
}

/* ---- Hats (the headdress frame: the head's top at y≈28) ---- */
const H = {
  /** The American fire helmet: long back brim, a front shield with the number or rank. */
  usFire: (c, frontFill, ink, text) => `<path d="M44 32 Q44 14 60 13 Q76 14 76 32 Q82 34 86 38 Q60 34 34 38 Q38 34 44 32 Z" fill="${c}"/><path d="M60 13 V31" stroke="rgba(255,255,255,.18)" stroke-width="2"/><path d="M53.6 14 H66.4 L65.6 27 Q60 29.6 54.4 27 Z" fill="${frontFill}" stroke="${ink}" stroke-width=".7"/>${txt(text, 60, String(text).length > 3 ? 23 : 24, String(text).length > 3 ? 3.4 : 6, ink, 800)}`,
  /** A European fire helmet: the 19th-century brass or leather one with a comb, the later steel ones. */
  euroFire: (c, comb = null, band = null) => `<path d="M45 32 Q44 13 60 12 Q76 13 75 32 L78 35 Q60 31 42 35 Z" fill="${c}"/>${comb ? `<path d="M50 15 Q60 6 70 15" stroke="${comb}" stroke-width="2.6" fill="none"/>` : ''}${band ? `<path d="M45.4 27 Q60 24 74.6 27" stroke="${band}" stroke-width="1.6" fill="none"/>` : ''}`,
  /** The rounded modern fire helmet with its visor (France's F1 from 1985; most of Europe after). */
  visor: (c, stripe = null) => `<path d="M44 33 Q43 12 60 11 Q77 12 76 33 Z" fill="${c}"/><path d="M47 29 Q60 34 73 29 L72 34 Q60 38 48 34 Z" fill="#c9b16a" opacity=".75"/>${stripe ? `<path d="M44.6 22 Q60 18 75.4 22" stroke="${stripe}" stroke-width="1.6" fill="none"/>` : ''}`,
  /** The Brodie steel helmet (1938–), lettered on the front. */
  brodie: (c, s = '', ink = '#fff') => `<ellipse cx="60" cy="29" rx="20" ry="3.6" fill="${c}"/><path d="M47 29 Q47 16 60 16 Q73 16 73 29 Z" fill="${c}"/>${s ? txt(s, 60, 26, s.length > 2 ? 5 : 7, ink, 800) : ''}`,
  peaked: (crown, band = crown, badge = '', braid = 0, peak = '#1d1d1d') => `<path d="M41 28 Q60 14 79 28 Q76 31 72 32 H48 Q44 31 41 28 Z" fill="${crown}"/><rect x="48" y="31" width="24" height="5" fill="${band}"/><path d="M48 36 Q60 42 72 36 Z" fill="${peak}"/>${badge ? mark('cap', at(badge, 56.4, 23.4, 7.2)) : ''}${[37.4, 39.4].slice(0, braid).map((y) => `<path d="M50 ${y} Q60 ${y + 4} 70 ${y}" stroke="${braid > 2 ? GOLD : SILVER}" stroke-width="1.1" fill="none"/>`).join('')}`,
  side: (c, badge = '') => `<path d="M47 35 L73 35 L70 26 Q60 22 50 27 Z" fill="${c}"/>${badge ? at(badge, 50.5, 27, 5.8) : ''}`,
  ball: (c, badge = '') => `<path d="M47 31 Q47 17 60 17 Q73 17 73 31 Z" fill="${c}"/><path d="M47 29 Q36 30 34 33 Q47 33 52 31 Z" fill="${c}"/>${badge ? at(badge, 56, 20.6, 8) : ''}`,
  hard: (c, badge = '', stripe = null) => `<path d="M45 32 Q45 15 60 14 Q75 15 75 32 Z" fill="${c}"/><rect x="41" y="30" width="38" height="3.4" rx="1.7" fill="${c}"/>${stripe ? `<path d="M45.6 26 Q60 23.6 74.4 26" stroke="${stripe}" stroke-width="1.8" fill="none"/>` : ''}${badge ? at(badge, 56, 18.6, 8) : ''}`,
  knit: (c, band = null) => `<path d="M47 31 Q47 15 60 15 Q73 15 73 31 Z" fill="${c}"/><rect x="47" y="27" width="26" height="4" fill="${band ?? c}" opacity=".8"/>`,
  souwester: (c) => `<path d="M46 31 Q46 15 60 15 Q74 15 74 31 Z" fill="${c}"/><path d="M40 31 Q60 26 80 31 L84 38 Q60 33 36 38 Z" fill="${c}"/>`,
  beret: (c, badge = '') => `<path d="M46 34 Q44 20 60 18 Q79 18 79 27 Q76 32 70 34 Z" fill="${c}"/>${badge ? at(badge, 49.4, 24, 6.4) : ''}`,
  /** A Gray Lady's (or a nursing sister's) veil, a red cross or the order's cross on the brow. */
  veil: (c, badge = '') => `<path d="M46 31 Q47 17 60 17 Q73 17 74 31 L78 48 L72 48 L70 30 Q60 26 50 30 L48 48 L42 48 Z" fill="${c}"/><rect x="48" y="27.6" width="24" height="3" fill="#fbfbfb"/>${badge ? at(badge, 57, 21.6, 6) : ''}`,
  nurse: (badge = '') => `<path d="M47 34 Q47 23 60 22 Q73 23 73 34 Z" fill="#fbfbfb" stroke="#8a96a3" stroke-width=".8"/>${badge ? at(badge, 57, 25, 6) : ''}`,
  /** The quartered cap of the surf lifesavers, tied under the chin. */
  slsCap: () => `<path d="M47 32 Q47 16 60 16 Q73 16 73 32 Z" fill="#f2c01e"/><path d="M60 16 Q73 16 73 24 H60 Z M60 24 H47 Q47 32 47 32 H60 Z" fill="${RED}"/>`,
  /** The Edo fire brigades' quilted hood (zukin), and a headband for the Meiji shōbōgumi. */
  zukin: () => `<path d="M45 34 Q44 14 60 13 Q76 14 75 34 L78 46 L70 44 L69 32 Q60 28 51 32 L50 44 L42 46 Z" fill="#2a3a64"/><path d="M48 24 Q60 19 72 24" stroke="#fff" stroke-width="1" fill="none" stroke-dasharray="2 1.6"/>`,
  hachimaki: () => '<path d="M48 30 Q60 26 72 30 L72 33 Q60 29 48 33 Z" fill="#f4f4f4"/><path d="M72 31 L77 27 M72 31 L78 33" stroke="#f4f4f4" stroke-width="1.4"/>',
  none: () => '',
};

/* ---- Over the body (figure frame) ---- */
const O = {
  shirt: (c = WHITE, tie = null) => `<path d="M54 43 L60 54 L66 43 Z" fill="${c}"/>${tie ? `<path d="M59 45 L61 45 L62.4 63 L60 66 L57.6 63 Z" fill="${tie}"/>` : ''}`,
  open: (under = WHITE) => `<path d="M53 42 L60 51 L67 42 L64 41 L60 46 L56 41 Z" fill="${under}"/>`,
  /** The bib-front shirt: a shield of cloth buttoned over the chest, the company's number on it. */
  bib: (n, trim = WHITE) => `<path d="M48.6 47 L71.4 47 L71 77 Q60 83 49 77 Z" fill="rgba(0,0,0,.12)" stroke="${trim}" stroke-width="1.1"/>${[50, 58, 66, 74].map((y) => `<circle cx="50.4" cy="${y}" r=".9" fill="${trim}"/><circle cx="69.6" cy="${y}" r=".9" fill="${trim}"/>`).join('')}${txt(n, 60, 69, 12, trim, 700)}`,
  /** A leather belt with the company's name on it. */
  belt: (s, c = '#1d1d1d', ink = '#f2f2f2') => `<rect x="39.6" y="87" width="42.8" height="5.4" fill="${c}"/>${txt(s, 61, 91.2, s.length > 10 ? 3.2 : 3.8, ink, 700)}`,
  /** A rubber turnout coat's clasps (and the long coat drawn by `long`). */
  clasps: (c = '#c9ced6') => [56, 66, 76, 86, 96].map((y) => `<path d="M58 ${y} H64" stroke="${c}" stroke-width="1.6"/>`).join('') + '<path d="M60 46 V104" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>',
  /** Reflective trim on bunker gear (from about 1975; lime-yellow and silver). */
  /** Triple trim: lime-yellow, silver, lime-yellow (NFPA 1971 gear, from about 1990). */
  triple: () => `<g opacity=".95">${[[39, 91, 44], [28.6, 81, 11], [80.4, 81, 11], [45, 133, 13], [62, 133, 13]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="3.6" fill="#d8e03a"/><rect x="${x}" y="${y + 1.2}" width="${w}" height="1.2" fill="#e4e8ee"/>`).join('')}</g>`,
  trim: (c = '#d8e03a') => `<g fill="${c}" opacity=".92"><rect x="39" y="92" width="44" height="2.6"/><rect x="39" y="96" width="44" height="1.2" fill="#d8dde3"/><rect x="28.6" y="82" width="11" height="2.4"/><rect x="80.4" y="82" width="11" height="2.4"/><rect x="45" y="134" width="13" height="2.4"/><rect x="62" y="134" width="13" height="2.4"/></g>`,
  vest: (c, s = '', ink = '#fff') => `<path d="M42 48 L52 46 L56 104 L41 104 Z M78 48 L68 46 L64 104 L79 104 Z" fill="${c}"/><rect x="41" y="84" width="15" height="2.6" fill="#d8dde3"/><rect x="64" y="84" width="15" height="2.6" fill="#d8dde3"/>${s ? txt(s, 47.6, 64, s.length > 4 ? 3 : 3.8, ink) : ''}`,
  tabard: (c, badge = '') => `<path d="M44 46 L76 46 L77 104 L43 104 Z" fill="${c}" stroke="rgba(0,0,0,.1)"/>${badge ? at(badge, 53, 58, 14) : ''}`,
  apron: (badge = '') => `<rect x="51" y="49" width="18" height="16" fill="#fbfbfb"/><path d="M46 66 L74 66 L77 118 L43 118 Z" fill="#fbfbfb" stroke="rgba(0,0,0,.08)"/>${badge ? at(badge, 55.5, 51.5, 9) : ''}`,
  collarWhite: () => '<path d="M50 43 L60 50 L70 43 L72 47 L60 54 L48 47 Z" fill="#fbfbfb"/><rect x="28.6" y="88" width="11" height="4" fill="#fbfbfb"/><rect x="80.4" y="88" width="11" height="4" fill="#fbfbfb"/>',
  sam: (c = '#5a3a1e') => `<path d="M44 48 L76 90" stroke="${c}" stroke-width="2"/><rect x="39.6" y="88" width="42.8" height="3.6" fill="${c}"/>`,
  armband: (c, s = '', ink = '#fff') => `<rect x="80.2" y="60" width="11.4" height="7" fill="${c}"/>${s ? txt(s, 85.9, 65.2, s.length > 3 ? 2.6 : 3.6, ink) : ''}`,
  /** Cork lifejacket (Captain Ward's, 1854): blocks of cork sewn on canvas, round the chest. */
  cork: () => `${[50, 59, 68, 77].map((y) => [44, 52, 60, 68].map((x) => `<rect x="${x}" y="${y}" width="7.4" height="8" rx="1" fill="#c9a56b" stroke="#7a5a2b" stroke-width=".6"/>`).join('')).join('')}<rect x="42" y="85" width="36" height="2.4" fill="#7a5a2b"/>`,
  /** Kapok lifejacket (from 1904): quilted pads. */
  kapok: (c = '#e8e2c8') => `<path d="M44 47 L76 47 L77 88 L43 88 Z" fill="${c}" stroke="#8a8370" stroke-width=".6"/>${[56, 66, 76].map((y) => `<path d="M43.4 ${y} H76.6" stroke="#8a8370" stroke-width=".6"/>`).join('')}<path d="M60 47 V88" stroke="#8a8370" stroke-width=".6"/>`,
  /** The inflatable lifejacket's yoke (1970s on). */
  yoke: (c = '#f2c01e') => `<path d="M48 44 Q44 60 50 76 L56 76 Q53 60 56 45 Z M72 44 Q76 60 70 76 L64 76 Q67 60 64 45 Z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width=".5"/><rect x="48" y="80" width="24" height="2.4" fill="#2a2a2a"/>`,
  /** A happi coat's lapels, lettered white, the kumi's mon on the chest. */
  happi: (mon = '') => `<path d="M55 43 L51 106 M65 43 L69 106" stroke="#f4f4f4" stroke-width="3.2"/>${[56, 66, 76, 86, 96].map((y) => `<path d="M49.6 ${y} H52.4 M67.6 ${y} H70.4" stroke="#22305a" stroke-width=".8"/>`).join('')}<path d="M40 100 H82" stroke="#f4f4f4" stroke-width="1.4"/>${mon ? at(mon, 70.6, 56, 8) : ''}`,
  letters: (s, ink = '#fff', y = 72) => txt(s, 60, y, s.length > 6 ? 4 : 5.4, ink),
  epaulettes: (c) => `<path d="M41 47 L53 44 L54 49 L42 52 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/><path d="M79 47 L67 44 L66 49 L78 52 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>`,
  rocker: (s, bg = NAVY, ink = '#f2f2f2') => `<path d="M29.4 57.4 Q34.6 55.6 39.6 57.4 V60.4 Q34.6 58.6 29.4 60.4 Z" fill="${bg}"/><path d="M80.4 57.4 Q85.4 55.6 90.6 57.4 V60.4 Q85.4 58.6 80.4 60.4 Z" fill="${bg}"/>${txt(s, 34.5, 59.6, 1.9, ink)}${txt(s, 85.5, 59.6, 1.9, ink)}`,
};

/* ---- Which unit: the organisation of the day, and the company number ---- */
const inEra = (d, y) => y >= d.from && (d.until == null || y < d.until);
const ORD = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima', 'undécima', 'duodécima'];
/** The company's number: the digits in the unit's name, or its Spanish ordinal; 1 otherwise. */
export function companyNumber(unit = '') {
  const d = /(?:No\.?|Company|Co\.|Station|Sub-Station|Compañía|#)\s*(\d{1,3})\b/i.exec(unit) ?? /\b(\d{1,2})\b/.exec(unit);
  if (d) return Number(d[1]);
  const o = ORD.findIndex((w) => new RegExp(`^${w}\\b`, 'i').test(unit.trim()));
  return o >= 0 ? o + 1 : 1;
}

/**
 * The organisation a volunteer uniform belongs to: the member's own unit era when it is the one
 * in force that year, else the first era in force for the country (and state) then.
 */
export function volunteerOrg(state, vol, yNow) {
  const cc = vol.cc ?? state.character?.countryId ?? 'US';
  const y = vol.year ?? yNow;
  const member = state.emergency?.[vol.serviceId];
  const mine = member && (member.countryId ?? state.character?.countryId ?? 'US') === cc;
  let stateId = null;
  try { const p = placeOf(state); if (p.stateId && String(p.stateId).startsWith(`${cc}-`)) stateId = p.stateId; } catch { stateId = null; }
  let d = mine ? defByKey(member.abroadKey) : null;
  if (d && !inEra(d, y)) d = null;
  if (!d && cc !== 'US') {
    // The era in force here (a unit in this town and state) first, then any in force in the country.
    try {
      const p = placeOf(state);
      const here = (x) => (!x.only || x.only.includes(p.cityId)) && !(x.except ?? []).includes(p.cityId) && (!x.states || x.states.includes(stateId));
      const live = (defsFor(cc, vol.serviceId, stateId) ?? []).filter((x) => inEra(x, y));
      d = live.find(here) ?? live.find((x) => !x.only && !x.states) ?? live[0] ?? null;
    } catch { d = null; }
  }
  if (d?.key && !stateId) { const st = d.key.split('.')[2]; if (st && st !== '*') stateId = st; }
  const unit = (mine ? member.unit : vol.unit) ?? '';
  return { cc, y, name: d?.name ?? '', stateId, unit, n: companyNumber(unit) };
}

/* ---- The Länder's colours on the Feuerwehr arm badge (Approximation: two colours of each Land's flag) ---- */
const LAND = { 'DE-BY': ['#fff', '#1f6fbf'], 'DE-BW': ['#1d1d1d', '#e8c21a'], 'DE-NW': ['#2f8a3a', '#fff'], 'DE-NI': ['#1d1d1d', RED], 'DE-HE': [RED, '#fff'], 'DE-SN': ['#fff', '#2f8a3a'], 'DE-TH': ['#fff', RED], 'DE-RP': ['#1d1d1d', '#e8c21a'], 'DE-SH': ['#1f4f9a', '#fff'], 'DE-MV': ['#1f4f9a', '#e8c21a'], 'DE-ST': ['#e8c21a', '#1d1d1d'], 'DE-BB': [RED, '#fff'], 'DE-BE': [RED, '#fff'], 'DE-HH': [RED, '#fff'], 'DE-HB': [RED, '#fff'], 'DE-SL': ['#1f4f9a', '#fff'] };
const DE_EAST = ['DE-SN', 'DE-TH', 'DE-ST', 'DE-BB', 'DE-MV'];
/** Chile's compañías: each its own helmet colour (Approximation: the common red, white, blue, black and green). */
const COMPANIA = ['#b3202a', '#f4f4f4', '#1f3f8a', '#1d1d1d', '#2f6b3a', '#e8c21a'];

// rank 'auto': on the shoulder for officers, the sleeve below (settled in volunteerDress).
const out = (o) => ({ kind: 'uniform', buttons: null, rank: 'auto', ...o });

/* ---- The services ---- */
function fire(x) {
  const { cc, y, n, name, stateId, i, officer, chief, top } = x;
  // The helmet front: the rank for officers, else the company number (Approximation: a probationer's marked "PROBIE", an engineer's "ENG", from the 1950s).
  const rankWord = chief ? 'CHIEF' : i >= top - 1 ? 'CAPT' : officer ? 'LT' : y >= 1950 && i === 0 ? 'PROBIE' : y >= 1950 && i === 3 ? 'ENG' : n;
  if (cc === 'US' || cc === 'CA') {
    const badge = y >= 1870 ? EMBLEMS.maltese(n, officer ? GOLD : SILVER) : '';
    const emblem = y >= 1870 ? { svg: EMBLEMS.maltese(n, officer ? GOLD : SILVER), label: `Maltese cross, company ${n}${officer ? ' (gold, an officer\'s)' : ''}` } : { svg: EMBLEMS.front(n), label: `Helmet front, company ${n}` };
    if (y < 1900) {
      // The parade and fire shirt of the volunteer companies: red flannel, the bib buttoned on, the belt lettered.
      const front = officer ? WHITE : '#1d1d1d';
      return out({ coat: '#b3202a', legs: '#1d1d1d', hat: H.usFire('#1d1d1d', front, officer ? '#1d1d1d' : GOLD, chief ? 'CHIEF' : officer ? (i >= top - 1 ? 'FOREMAN' : 'ASST') : n), over: O.bib(n) + O.belt(cc === 'CA' ? 'VOLUNTEER' : `HOSE CO ${n}`) + breast(y >= 1870 ? badge : EMBLEMS.front(n), 8), rank: null, emblem, note: `The volunteer fireman's red flannel shirt with its bib front and the company's number, a belt with the company's name, and the leather helmet with its front piece${officer ? ` marked for the ${chief ? 'chief engineer' : 'foreman'}` : ''}.` });
    }
    // Lieutenants and up: the officer's white shirt (from the 1950s), the badge in gold, collar brass.
    if (officer && y >= 1950) {
      return out({ coat: '#f4f4f2', legs: '#141b30', hat: chief || y < 1980 ? H.peaked(chief ? WHITE : '#141b30', '#141b30', EMBLEMS.maltese('', GOLD), chief ? 2 : 1) : '', over: O.shirt('#f4f4f2', y < 1990 ? '#141414' : null) + breast(badge, 9) + sleeves(EMBLEMS.letters(cc === 'CA' ? 'VFD' : 'VFD', '#141b30', GOLD, 'circle'), 8), buttons: GOLD, emblem, note: `The officer's white uniform shirt${y < 1990 ? ' and black tie' : ''}, the gold Maltese cross and the ${chief ? 'chief\'s five bugles' : 'bugles of rank'} on the collar; the ${chief ? 'chief\'s white helmet' : 'officer\'s red helmet'} rides in the car for the fire.` });
    }
    // Firefighters: the rubber turnout coat, then Nomex bunker gear with reflective trim.
    const helmet = chief ? WHITE : officer ? '#b3202a' : y >= 1975 && i <= 1 ? '#e3c21a' : '#1d1d1d';
    const frontFill = chief ? '#1d1d1d' : officer ? WHITE : '#1d1d1d';
    const ink = chief ? GOLD : officer ? '#1d1d1d' : WHITE;
    if (y < 1975) return out({ coat: '#1d1d1d', legs: '#1d1d1d', long: true, hat: H.usFire(helmet, frontFill, ink, rankWord), over: O.clasps() + breast(badge, 8), rank: null, emblem, note: `The rubber turnout coat with its clasps, three-quarter boots${y < 1930 ? ' pulled up to the hip' : ''}, and the ${y < 1935 ? 'leather' : 'leather or aluminium'} helmet with the company's front piece${officer ? '' : ` (number ${n})`}.` });
    const tan = y >= 1990;
    return out({ coat: tan ? '#c8a95e' : '#2a2a2a', legs: tan ? '#c8a95e' : '#2a2a2a', long: true, hat: H.usFire(helmet, frontFill, ink, rankWord), over: O.clasps('#555') + (y >= 1990 ? O.triple() : O.trim()) + breast(badge, 7.4) + O.letters(cc === 'CA' ? 'VFD' : 'VFD', '#e8e03a', 112), rank: null, emblem, note: `Bunker gear: the ${tan ? 'tan PBI' : 'black'} Nomex coat with ${y >= 1990 ? 'triple reflective trim' : 'a reflective band'}, ${y >= 1985 ? 'SCBA,' : ''} and the helmet in the colour of the rank${helmet === '#e3c21a' ? ' (yellow for a probationer)' : ''}.` });
  }
  if (cc === 'GB' || cc === 'IE') {
    if (cc === 'GB' && name === 'Auxiliary Fire Service') return out({ coat: '#141a26', legs: '#141a26', hat: H.brodie('#1d1d1d', 'AFS'), over: O.belt('', '#1d1d1d') + breast(EMBLEMS.crowned('AFS', '#e8e8e8', RED)), buttons: SILVER, emblem: { svg: EMBLEMS.crowned('AFS', '#e8e8e8', RED), label: 'The AFS badge' }, note: 'The Auxiliary Fire Service: the navy tunic, axe belt and steel helmet lettered AFS, and the red AFS badge on the breast. Taxis towed the trailer pumps.' });
    if (cc === 'GB' && name === 'National Fire Service') return out({ coat: '#141a26', legs: '#141a26', hat: officer ? H.peaked('#141a26', '#141a26', EMBLEMS.crowned('NFS', GOLD, '#141a26'), i >= top ? 2 : 0) : H.brodie('#1d1d1d', 'NFS'), over: O.belt('', '#1d1d1d') + breast(EMBLEMS.crowned('NFS', SILVER, '#141a26')), buttons: SILVER, emblem: { svg: EMBLEMS.crowned('NFS', SILVER, '#141a26'), label: 'The NFS badge' }, note: 'The National Fire Service (1941–48): one uniform for every brigade, the NFS badge, and the steel helmet at the fire.' });
    // Retained (and earlier volunteer) brigades: the brigade's tunic and helmet; officers' white helmets.
    const helmet = y < 1938 ? (officer ? '#d4a017' : '#b8862a') : officer && i >= top - 1 ? WHITE : y >= 1985 ? '#e8d21a' : '#1d1d1d';
    const bands = y >= 1938 && !(officer && i >= top - 1) && i >= 3 ? '#1d1d1d' : null;
    const crest = EMBLEMS.crowned(y < 1938 ? 'FB' : 'FRS', SILVER, '#141a26');
    if (y >= 1975) return out({ coat: y >= 1995 ? '#1d2028' : '#141a26', legs: '#141a26', hat: H.visor(helmet === '#1d1d1d' ? '#e8d21a' : helmet, bands), over: O.trim() + breast(crest), emblem: { svg: crest, label: 'The brigade\'s crest' }, note: `The retained firefighter's fire kit${officer ? ', the officer\'s white helmet' : ''}${bands ? ' with the leading firefighter\'s band' : ''}, and a pager.` });
    return out({ coat: '#141a26', legs: '#141a26', hat: H.euroFire(helmet, y < 1938 ? GOLD : '#2a2a2a', bands ? WHITE : null), over: O.belt('', '#1d1d1d') + breast(crest), buttons: y < 1938 ? GOLD : SILVER, emblem: { svg: crest, label: 'The brigade\'s crest' }, note: y < 1938 ? 'The town brigade\'s double-breasted tunic and brass Merryweather helmet, polished for the parade.' : 'The fire tunic, axe belt and black cork helmet; officers in white.' });
  }
  if (cc === 'DE' || cc === 'AT') {
    const land = cc === 'AT' ? [RED, '#fff'] : LAND[stateId] ?? ['#fff', '#fff'];
    const ddr = name.includes('DDR') || (cc === 'DE' && DE_EAST.includes(stateId) && y >= 1949 && y < 1990);
    const mark = ddr ? EMBLEMS.letters('FF', RED, '#fff', 'circle') : EMBLEMS.feuerwehr(land);
    const emblem = { svg: mark, label: ddr ? 'The DDR fire brigade\'s FF badge' : `The Feuerwehr arm badge${cc === 'DE' && LAND[stateId] ? ', in the Land\'s colours' : ''}` };
    if (y < 1938) return out({ coat: '#26304a', legs: '#26304a', hat: H.euroFire(officer ? '#c9a23a' : '#1d1d1d', officer ? GOLD : '#c9a23a'), over: O.belt('', '#1d1d1d') + sleeves(mark, 7), buttons: '#c9a23a', emblem, note: 'The Freiwillige Feuerwehr\'s dark blue Litewka tunic, the belt with its hook and hatchet, and the black leather helmet with its brass comb.' });
    if (y < 1945) return out({ coat: '#2a3530', legs: '#2a3530', hat: H.euroFire('#1d1d1d', null, SILVER), over: O.belt('', '#1d1d1d') + sleeves(mark, 7), buttons: SILVER, emblem, note: 'As auxiliary police (1938–45): the Feuerschutzpolizei\'s cut, the steel helmet with the comb removed, the brigade badge on the sleeve.' });
    const helmet = y >= 2005 ? (officer ? '#f4f4f4' : '#e8d21a') : '#1d1d1d';
    const stripe = y < 2005 ? (i >= top ? RED : officer ? '#e8c21a' : '#d8dde3') : null;
    return out({ coat: '#1d2540', legs: '#1d2540', hat: y >= 2005 ? H.visor(helmet, officer ? RED : null) : H.euroFire(helmet, null, stripe), over: (y >= 1975 ? O.trim('#e8d21a') : O.belt('', '#1d1d1d')) + sleeves(mark, 7), emblem, note: `The dark blue ${y >= 1975 ? 'fire kit with yellow reflective bands' : 'uniform'}${ddr ? ' of the DDR\'s Freiwillige Feuerwehr' : ''}, the brigade's arm badge${y < 2005 ? ', and the helmet\'s stripe for the grade' : ', the officer\'s white helmet'}.` });
  }
  if (cc === 'AU') {
    const vic = stateId === 'AU-VIC' && y >= 1944; const nsw = stateId === 'AU-NSW'; const sa = stateId === 'AU-SA';
    const mark = vic ? EMBLEMS.letters('CFA') : nsw && y >= 1997 ? EMBLEMS.flame('RFS') : sa && y >= 1976 ? EMBLEMS.letters('CFS') : EMBLEMS.flame(nsw ? 'BFB' : 'FIRE');
    const emblem = { svg: mark, label: vic ? 'The CFA badge' : nsw && y >= 1997 ? 'The Rural Fire Service badge' : 'The brigade\'s badge' };
    if (y < 1975) return out({ kind: 'work', coat: '#a08a5a', legs: '#6b5a3a', hat: y < 1950 ? `<ellipse cx="60" cy="31" rx="20" ry="3.4" fill="#7a6a4a"/><path d="M49 31 L50 18 Q60 14 70 18 L71 31 Z" fill="#7a6a4a"/>` : H.hard('#f4f4f4'), over: O.open('#b9a374') + breast(mark), rank: officer ? 'shoulder' : null, emblem, note: 'A bush brigade in its own khaki work clothes, wet hessian bags and knapsack sprays: fire-resistant cloth came later.' });
    return out({ kind: 'work', coat: '#e8c21a', legs: '#e8c21a', hat: H.hard(officer ? WHITE : '#e8c21a', '', officer ? RED : null), over: O.trim('#d8dde3') + breast(mark), rank: 'shoulder', emblem, note: `The yellow bushfire overalls (personal protective clothing) and helmet${officer ? ', white with the officer\'s stripe' : ''}.` });
  }
  if (cc === 'JP') {
    const snow = EMBLEMS.snow();
    if (y < 1872) return out({ kind: 'work', coat: '#22305a', legs: '#22305a', long: true, hat: H.zukin(), over: O.happi(EMBLEMS.mon(n)), rank: null, emblem: { svg: EMBLEMS.mon(n), label: `The kumi's crest, ${n}` }, note: 'An Edo fire brigade\'s quilted indigo coat and hood, soaked in water before the fire, the kumi\'s crest on the back; the matoi standard goes up on the roof.' });
    if (y < 1939) return out({ kind: 'work', coat: '#22305a', legs: '#22305a', hat: H.hachimaki(), over: O.happi(EMBLEMS.mon(n)), rank: null, emblem: { svg: EMBLEMS.mon(n), label: 'The shōbōgumi\'s crest' }, note: 'The shōbōgumi\'s indigo happi coat lettered with the gumi\'s name, a headband, and the town\'s hand pump.' });
    if (y < 1948) return out({ coat: '#6b6040', legs: '#6b6040', hat: H.brodie('#5a5236'), over: O.belt('', '#3a2a1a'), emblem: { svg: EMBLEMS.disc('KBD', '#5a5236'), label: 'The keibōdan\'s badge' }, note: 'The keibōdan (1939–48): khaki national civilian dress, puttees and a steel helmet, for air-raid duty as much as fires.' });
    const newKit = y >= 2014;
    return out({ coat: '#1d2540', legs: '#1d2540', hat: newKit ? H.hard('#f4f4f4', snow) : H.peaked('#1d2540', '#1d2540', snow, officer ? 1 : 0), over: (newKit ? O.trim('#f07a1a') : O.belt('', '#1d1d1d')) + breast(snow, 8), emblem: { svg: snow, label: 'The fire service\'s snow crystal' }, note: newKit ? 'The shōbōdan\'s activity uniform (2014 standard): navy with orange reflective lines, the snow crystal on the helmet.' : 'The shōbōdan\'s navy uniform and cap with the snow crystal, the badge of Japan\'s fire services.' });
  }
  if (cc === 'CL') {
    const col = COMPANIA[(n - 1) % COMPANIA.length];
    const ink = col === '#f4f4f4' || col === '#e8c21a' ? '#1d1d1d' : '#fff';
    return out({ coat: y >= 1990 ? '#1d1d1d' : '#1d2540', legs: '#1d1d1d', long: y >= 1990, hat: H.euroFire(col, y < 1950 ? GOLD : null), over: (y >= 1990 ? O.trim('#e8d21a') : O.belt('', '#1d1d1d')) + breast(EMBLEMS.compania(n, col, ink)), emblem: { svg: EMBLEMS.compania(n, col, ink), label: `The ${['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta'][(n - 1) % 6] ?? ''} Compañía's number and colour` }, note: `Bomberos de Chile: unpaid, and every compañía with its own colour on the helmet (${n === 1 ? 'the first' : `number ${n}`} here)${y >= 1990 ? ', over the black fire coat' : ''}.` });
  }
  if (cc === 'PT' || cc === 'BR' || cc === 'AR' || cc === 'PE' || cc === 'CO') {
    const mark = EMBLEMS.crest(RED, GOLD, 'BV');
    return out({ coat: '#1d2540', legs: '#1d2540', hat: y < 1960 ? H.euroFire('#c9a23a', GOLD) : y < 1995 ? H.euroFire('#1d1d1d', null, WHITE) : H.visor(officer ? WHITE : '#e8d21a'), over: (y >= 1990 ? O.trim('#e8d21a') : O.belt('', '#1d1d1d')) + breast(mark), buttons: y < 1990 ? GOLD : null, emblem: { svg: mark, label: 'The volunteer association\'s crest' }, note: `${cc === 'PT' || cc === 'BR' ? 'Bombeiros Voluntários' : 'Bomberos Voluntarios'}: the association's navy ${y < 1960 ? 'tunic and brass helmet' : y < 1990 ? 'uniform and helmet' : 'fire kit with yellow bands'}, its crest on the breast.` });
  }
  if (cc === 'FR' && y >= 1985) return out({ coat: '#1d2540', legs: '#1d2540', hat: H.visor('#c9ced6', officer ? '#c0242f' : null), over: O.trim('#e8d21a') + breast(EMBLEMS.crest('#1d2540', SILVER)), emblem: { svg: EMBLEMS.crest('#1d2540', SILVER), label: 'The sapeurs-pompiers\' grenade' }, note: 'The sapeur-pompier volontaire\'s F1 helmet (from 1985), chromed, and the navy fire kit.' });
  // Elsewhere: a town brigade's navy tunic, leather or brass helmet, then fire kit with reflective bands.
  const mark = EMBLEMS.crest('#1d2540', SILVER);
  return out({ coat: NAVY, legs: NAVY, hat: y < 1940 ? H.euroFire(officer ? '#c9a23a' : '#1d1d1d', '#c9a23a') : y < 1990 ? H.euroFire('#1d1d1d', null, officer ? WHITE : null) : H.visor(officer ? WHITE : '#e8d21a'), over: (y >= 1975 ? O.trim() : O.belt('', '#1d1d1d')) + breast(mark), buttons: y < 1975 ? SILVER : null, emblem: { svg: mark, label: 'The brigade\'s badge' }, note: `The volunteer brigade's navy ${y < 1975 ? 'tunic and helmet' : 'fire kit with reflective bands'}${officer ? ', the officer\'s helmet marked' : ''}.` });
}

function police(x) {
  const { cc, y, i, top, officer, name, female } = x;
  if (cc === 'IE') return out({ coat: '#1d2a40', legs: '#1d2a40', skirt: female && y < 1990, hat: H.peaked('#1d2a40', '#1d2a40', EMBLEMS.brunswick()), over: O.shirt('#a8c0dc', '#1d2a40') + O.rocker('RESERVE'), buttons: SILVER, emblem: { svg: EMBLEMS.letters('GR', '#1d2a40', SILVER, 'circle'), label: 'The Garda Reserve shoulder flash' }, note: 'The Garda Reserve (from 2006): the Garda\'s uniform, with "Reserve" on the shoulder.' });
  if (cc === 'IN') return out({ coat: '#a48e5c', legs: '#a48e5c', hat: H.beret('#7a2a2a', EMBLEMS.letters('HG', '#7a2a2a', GOLD, 'circle')), over: O.shirt('#b49e6c') + O.belt('', '#3a2a1a') + sleeves(EMBLEMS.letters('HG', '#7a2a2a', GOLD, 'circle'), 7), buttons: '#8a6a3a', emblem: { svg: EMBLEMS.letters('HG', '#7a2a2a', GOLD, 'circle'), label: 'The Home Guards badge' }, note: 'The Home Guards\' khaki, with the beret and the HG badge.' });
  if (cc === 'GB' || cc === 'AU' || cc === 'NZ') {
    const ulster = /Ulster|RUC|PSNI/.test(name);
    const star = EMBLEMS.brunswick();
    if (y < 1919 && !ulster) return out({ kind: 'work', coat: '#3a3530', legs: '#3a3530', skirt: female, hat: female ? '' : `<path d="M47 31 Q47 16 60 16 Q73 16 73 31 Z" fill="#1a1a1a"/><rect x="43" y="29" width="34" height="4" rx="2" fill="#1a1a1a"/>`, over: O.shirt(WHITE, '#3a2a2a') + O.armband('#1d3f8a', 'SC') + `<path d="M80.6 62 H91.2 M80.6 65 H91.2" stroke="#fff" stroke-width=".6"/>`, rank: null, emblem: { svg: EMBLEMS.letters('SC', '#1d2540', SILVER, 'circle'), label: 'The duty armband' }, note: 'A special constable of the Great War: his own suit, the blue-and-white duty armband, a truncheon and a warrant card.' });
    const collar = `${txt('SC', 51.5, 45.6, 3.2, SILVER)}${txt('SC', 68.5, 45.6, 3.2, SILVER)}`;
    // The chequered (Sillitoe) cap band: Scotland's from the 1930s, England's and Wales's forces from the 1990s.
    const chequer = !ulster && (y >= 1995 || (x.stateId === 'GB-SCT' && y >= 1932)) && cc === 'GB';
    const band = H.peaked(ulster ? '#1d2a24' : '#141a26', '#141a26', star, i >= top ? 1 : 0) + (chequer ? [48, 52, 56, 60, 64, 68].map((xx, k) => `<rect x="${xx}" y="${k % 2 ? 33.5 : 31}" width="4" height="2.5" fill="${WHITE}"/>`).join('') : '');
    return out({ coat: ulster ? '#1d2a24' : '#141a26', legs: ulster ? '#1d2a24' : '#141a26', skirt: female && y < 1990, hat: female && y >= 1940 && !ulster ? `<path d="M47 31 Q47 18 60 18 Q73 18 73 31 Z" fill="#141a26"/><rect x="43" y="29" width="34" height="4" rx="2" fill="#141a26"/>${at(star, 56.5, 20.6, 7)}` : band, over: (y >= 1995 && !ulster ? O.vest('#141414', '') : O.shirt(WHITE, '#141414')) + (ulster ? '' : collar), buttons: SILVER, emblem: { svg: EMBLEMS.letters('SC', '#141a26', SILVER, 'circle'), label: ulster ? 'The force\'s harp-and-crown badge' : '"SC" on the collar and epaulette' }, note: ulster ? 'The part-time constables wear the regulars\' rifle-green uniform.' : `The regulars' uniform, with "SC" on the collar and epaulettes${y >= 1995 ? ', the chequered cap band and the stab vest' : ''}${i >= top ? ', and the Chief Officer\'s braid on the peak' : ''}.` });
  }
  if (cc === 'US' || cc === 'CA') {
    if (cc === 'US' && y >= 1941 && y < 1946) return out({ kind: 'work', coat: '#3a3a40', legs: '#3a3a40', hat: H.brodie(WHITE, ''), over: O.shirt(WHITE, '#2a2a2a') + O.armband('#1d3f8a') + at(EMBLEMS.ocd('P'), 81.6, 60, 7) + breast(EMBLEMS.shield(SILVER, 'AUX')), rank: null, emblem: { svg: EMBLEMS.ocd('P'), label: 'The Office of Civilian Defense insignia (auxiliary police)' }, note: 'Wartime auxiliary police (1941–45): the Office of Civilian Defense armband and the white helmet, for blackouts and air-raid drills.' });
    const white = i >= 5 && y >= 1950;
    const shield = EMBLEMS.shield(white ? GOLD : SILVER, 'RESERVE');
    return out({ coat: white ? '#f4f4f2' : '#26344f', legs: '#26344f', hat: y >= 1995 ? '' : H.peaked('#26344f', '#26344f', EMBLEMS.shield(white ? GOLD : SILVER), white ? 1 : 0), over: O.shirt(white ? '#f4f4f2' : '#26344f', y < 1975 ? '#141414' : null) + breast(shield, 8) + O.rocker('RESERVE') + `<rect x="40" y="88" width="42" height="3.6" fill="#141414"/>`, buttons: white ? GOLD : SILVER, rank: i >= 5 ? 'shoulder' : 'sleeve', emblem: { svg: shield, label: `The reserve officer's ${white ? 'gold' : 'silver'} shield` }, note: `The department's uniform with "RESERVE" on the shield and the shoulder${white ? ', and the white shirt and gold badge of a lieutenant and up' : ''}.` });
  }
  return null;
}

function ambulance(x) {
  const { cc, y, i, top, officer, female, name } = x;
  const stJohnLike = /St\.? John|Hato Hone/.test(name) || (!name && ['GB', 'AU', 'NZ', 'IN', 'ZA', 'MT', 'CA'].includes(cc));
  if (stJohnLike) {
    const cross = EMBLEMS.stJohn();
    const emblem = { svg: cross, label: 'The eight-pointed cross of St John' };
    // Approximation: the operational green replaced black in Britain about 2008, in Australia and New Zealand in the 2000s.
    const green = y >= (cc === 'GB' ? 2008 : 2000);
    if (green) return out({ coat: '#2f5d3a', legs: '#1d1d1d', hat: '', over: O.vest('#2f5d3a') + O.trim('#d8dde3') + breast(cross), emblem, note: 'St John\'s green operational uniform with reflective bands and the eight-pointed cross.' });
    if (female && y < 1980) return out({ coat: '#8a8d93', legs: '#8a8d93', skirt: true, hat: y < 1960 ? H.veil('#fbfbfb', cross) : H.nurse(cross), over: O.apron(cross) + O.collarWhite(), buttons: null, emblem, note: 'A St John nursing member\'s grey dress, white apron with the cross on the bib, and the head-dress.' });
    return out({ coat: '#141414', legs: '#141414', hat: H.peaked('#141414', '#141414', cross, officer ? (i >= top ? 2 : 1) : 0), over: O.shirt(WHITE, '#141414') + O.belt('', WHITE) + sleeves(cross, 7), buttons: SILVER, emblem, note: `St John Ambulance${y < 1974 && cc === 'GB' ? ' Brigade' : ''}: the black uniform, white belt and gloves, the eight-pointed cross on cap and sleeve${officer ? ', and the officer\'s silver on the peak' : ''}.` });
  }
  if (/Andrew/.test(name)) return out({ coat: '#1d2540', legs: '#1d2540', hat: H.peaked('#1d2540', '#1d2540', EMBLEMS.saltire()), over: O.shirt(WHITE, '#1d2540') + sleeves(EMBLEMS.saltire(), 7), buttons: SILVER, emblem: { svg: EMBLEMS.saltire(), label: 'St Andrew\'s saltire' }, note: 'St Andrew\'s First Aid: navy with the saltire.' });
  if (/Malta|Malteser|Johanniter/.test(name)) { const m = EMBLEMS.orderCross(/Malteser/.test(name)); return out({ coat: y >= 1990 ? RED : '#3a4250', legs: y >= 1990 ? '#1d2540' : '#3a4250', hat: '', over: (y >= 1990 ? O.trim('#e8d21a') : O.armband(WHITE)) + breast(m), emblem: { svg: m, label: 'The white eight-pointed cross on red' }, note: y >= 1990 ? 'The red rescue jacket with yellow bands and the order\'s cross.' : 'Grey uniform with the order\'s cross.' }); }
  if (/Magen David|Hatzalah/.test(name)) { const m = /Hatzalah/.test(name) ? EMBLEMS.disc('UH', '#f07a1a') : EMBLEMS.mda(); return out({ kind: 'work', coat: /Hatzalah/.test(name) ? '#f07a1a' : WHITE, legs: '#1d2540', hat: '', over: breast(m) + (y >= 1995 ? O.vest('#f07a1a') : ''), rank: null, emblem: { svg: m, label: /Hatzalah/.test(name) ? 'United Hatzalah\'s badge' : 'The red Magen David' }, note: /Hatzalah/.test(name) ? 'United Hatzalah\'s orange vest; the volunteers ride ambucycles.' : 'The red Magen David on the white shirt (Approximation: the volunteers\' dress varied).' }); }
  if (/Misericordia/.test(name) && y < 1950) return out({ kind: 'vestments', coat: '#141414', legs: '#141414', long: true, hat: '<path d="M44 40 Q42 12 60 10 Q78 12 76 40 Z" fill="#141414"/><ellipse cx="56" cy="31" rx="2" ry="1.4" fill="#2a2a2a"/><ellipse cx="64" cy="31" rx="2" ry="1.4" fill="#2a2a2a"/>', over: '', rank: null, emblem: { svg: EMBLEMS.letters('M', '#141414', '#fff', 'circle'), label: 'The Misericordia\'s black robe' }, note: 'The Misericordia\'s black robe and hood (la buffa), worn so that the brother who carries the sick stays unknown.' });
  if (cc === 'DE' || cc === 'AT' || cc === 'CH' || /Samariter|Rotes Kreuz|DRK/.test(name)) {
    const asb = /Samariter/.test(name);
    const m = asb ? `<circle cx="10" cy="10" r="9.6" fill="#fff" stroke="${RED}" stroke-width=".6"/><path d="M8 3.5 H12 V8 H16.5 V12 H12 V16.5 H8 V12 H3.5 V8 H8 Z" fill="${RED}"/><path d="M6 14 L14 6" stroke="#fff" stroke-width="1"/>` : EMBLEMS.redCross();
    if (y < 1950) return out({ coat: '#5f6168', legs: '#5f6168', hat: H.peaked('#5f6168', '#5f6168', m), over: O.armband(WHITE) + at(EMBLEMS.redCross(), 82.4, 60.4, 6.6) + O.belt('', '#3a2a1a'), buttons: SILVER, emblem: { svg: m, label: asb ? 'The Samaritan cross' : 'The Red Cross' }, note: `The ${asb ? 'Samariter' : 'Sanitätskolonne'}'s grey uniform and the Red Cross armband.` });
    return out({ coat: y >= 1995 ? '#d8342a' : WHITE, legs: y >= 1995 ? '#1d2540' : WHITE, hat: '', over: (y >= 1995 ? O.trim('#e8d21a') : '') + breast(m), emblem: { svg: m, label: asb ? 'The Samaritan cross' : 'The Red Cross' }, note: y >= 1995 ? 'Rescue service red-and-yellow, reflective, with the organisation\'s cross.' : 'The ambulance crew\'s whites.' });
  }
  if (cc === 'US') {
    const sol = y >= 1973;
    const m = sol ? EMBLEMS.starOfLife() : EMBLEMS.redCross();
    const emblem = { svg: m, label: sol ? 'The Star of Life (from 1973)' : 'The rescue squad\'s red cross patch' };
    if (y < 1975) return out({ coat: WHITE, legs: y < 1950 ? WHITE : '#f0f0ee', hat: y < 1965 ? H.peaked(WHITE, NAVY, EMBLEMS.redCross(), officer ? 1 : 0) : '', over: O.shirt(WHITE, y < 1960 ? '#141414' : null) + sleeves(m) + O.rocker('RESCUE SQUAD', RED), buttons: '#ccc', emblem, note: `The rescue squad's ${y >= 1955 ? 'white uniform (or jumpsuit)' : 'white duck jacket and cap'}${sol ? ', and the new Star of Life on the sleeve' : ', the red cross on the sleeve (the Red Cross objected: the Star of Life replaced it in 1973)'}.` });
    const white = officer && i >= 4;
    return out({ coat: white ? '#f4f4f2' : '#1f3b5a', legs: '#1d2540', hat: '', over: (y >= 2008 ? O.vest('#d6ef2a') : '') + O.shirt(white ? '#f4f4f2' : '#1f3b5a') + sleeves(m) + breast(EMBLEMS.shield(white ? GOLD : SILVER), 7.4), rank: officer ? 'shoulder' : 'sleeve', emblem, note: `The squad's navy uniform with the Star of Life${white ? ', the officer\'s white shirt and gold badge' : ''}${y >= 2008 ? ', and the ANSI reflective vest on the highway' : ''}.` });
  }
  return null;
}

function lifeboat(x) {
  const { cc, y, name, i, top } = x;
  const rnli = /RNLI|Preservation of Life/.test(name);
  const mark = rnli && y >= 1854 ? EMBLEMS.rnli() : /DGzRS/.test(name) ? `<rect x="1" y="4" width="18" height="12" fill="#fff" stroke="#999" stroke-width=".4"/><path d="M1 10 H19 M10 4 V16" stroke="#1d1d1d" stroke-width="3.4"/><path d="M1 10 H19 M10 4 V16" stroke="${RED}" stroke-width="2"/>` : EMBLEMS.anchor('#1d3f8a');
  const emblem = { svg: mark, label: rnli ? 'The RNLI flag' : `The ${name || 'lifeboat society'}'s flag` };
  const cox = i >= top - 1;
  if (y < 1904) return out({ kind: 'work', coat: '#1d2540', legs: '#1d2540', hat: H.souwester('#2a2a20'), over: O.cork() + (rnli ? at(mark, 51, 89, 8) : ''), rank: null, emblem, note: `The lifeboatman's gansey, a sou'wester and the cork lifejacket${rnli ? ' (Captain Ward\'s pattern, 1854)' : ''}: no one could swim in the sea he went out in.` });
  if (y < 1970) return out({ kind: 'work', coat: '#e2c21a', legs: '#e2c21a', long: true, hat: H.souwester('#e2c21a'), over: O.kapok() + at(mark, 54, 70, 12), rank: null, emblem, note: `Yellow oilskins, sea boots and the kapok lifejacket${cox ? ' — the coxswain\'s is the same as the crew\'s' : ''}.` });
  return out({ kind: 'work', coat: '#e8c21a', legs: '#e8c21a', hat: H.hard(i >= 2 ? WHITE : '#e8c21a', '', i >= 3 ? '#1d3f8a' : null), over: O.yoke('#f07a1a') + O.trim('#d8dde3') + at(mark, 63, 52, 9), rank: i >= top ? 'shoulder' : null, emblem, note: `All-weather kit: yellow jacket and salopettes${y >= 1990 ? ' (a drysuit on the inshore boat)' : ''}, the inflatable lifejacket and a helmet${i >= 3 ? ', white with the coxswain\'s blue band' : i === 2 ? ', the helm\'s white' : ''}.` });
}

function auxiliary(x) {
  const { cc, y, name, i, top, officer, female } = x;
  if (cc === 'US' || (cc === 'CA' && !name)) {
    const m = EMBLEMS.cgAux();
    const emblem = { svg: m, label: 'The Auxiliary\'s emblem, the red "A"' };
    if (y >= 2004) return out({ coat: '#22325c', legs: '#22325c', hat: H.ball('#22325c', m), over: breast(at(EMBLEMS.anchor(SILVER, '#22325c'), 0, 0, 20), 7.6) + sleeves(m, 7.6), emblem, note: 'The Operational Dress Uniform (from 2004), the Auxiliary\'s silver rank with the red "A", and the ball cap.' });
    const blues = y >= 1974;
    return out({ coat: blues ? '#2a3f6b' : '#141a2e', legs: blues ? '#2a3f6b' : '#141a2e', skirt: female && y < 1990, hat: H.peaked(blues ? '#2a3f6b' : y < 1946 ? '#141a2e' : WHITE, blues ? '#141414' : '#141a2e', m, officer ? (i >= top ? 2 : 1) : 0), over: O.shirt(blues ? '#a8c0dc' : WHITE, '#141414') + sleeves(m, 7.6), buttons: SILVER, emblem, note: `${blues ? 'The Coast Guard\'s blue' : 'Navy blue, with the white cap cover in summer'} — silver, not gold, buttons and lace, and the "A" on the insignia${officer ? ' of the elected officer' : ''}.` });
  }
  if (cc === 'AU' && /Surf/.test(name)) return out({ kind: 'work', coat: y >= 1980 ? '#f2c01e' : '#1d2540', legs: y >= 1980 ? RED : '#1d2540', hat: H.slsCap(), over: (y >= 1980 ? `<path d="M40 46 Q60 40 80 46 L81 72 L39 72 Z" fill="${RED}"/>` : '') + breast(EMBLEMS.sls(), 8.4), rank: null, emblem: { svg: EMBLEMS.sls(), label: 'Surf lifesaving\'s red and yellow' }, note: y >= 1980 ? 'The patrol\'s red-and-yellow shirt and the quartered cap, between the flags.' : 'The club\'s woollen costume and the red-and-yellow quartered cap, the reel and line on the beach.' });
  if (/DLRG|Wasserrettung|SLRG|Cruz Roja del Mar/.test(name)) { const m = EMBLEMS.disc(/DLRG/.test(name) ? 'DLRG' : /SLRG/.test(name) ? 'SLRG' : 'ÖWR', RED, '#f2c01e'); return out({ kind: 'work', coat: RED, legs: '#f2c01e', hat: y >= 1990 ? H.ball(RED) : '', over: breast(m), rank: null, emblem: { svg: m, label: 'The water rescue badge' }, note: 'The lifeguards\' red and yellow.' }); }
  return lifeboat(x);
}

function sar(x) {
  const { cc, y, name, i, officer, top } = x;
  if (cc === 'AU' && /SES/.test(name)) return ses(x);
  const berg = /Bergwacht/.test(name);
  const m = berg ? EMBLEMS.edelweiss() : /Mountain|Berg|CNSAS|Alpine|SAC|Andino/.test(name) || (cc === 'US' && y < 1970) ? EMBLEMS.peak(/Mountain Rescue$/.test(name) ? '#1d4f9a' : RED) : EMBLEMS.disc('SAR', '#d9541e');
  const emblem = { svg: m, label: berg ? 'The Bergwacht\'s edelweiss' : 'The team\'s badge' };
  if (y < 1965) return out({ kind: 'work', coat: '#6b5a44', legs: '#4a4a40', hat: H.knit(RED), over: O.armband(RED, 'SAR') + breast(m, 7.4), rank: null, emblem, note: 'A tweed jacket or anorak, breeches and nailed boots: the team\'s armband is the uniform, the stretcher the kit.' });
  const red = /Mountain|Berg|Alpine|CNSAS|SAC|Andino|Bergrettung/.test(name) || cc === 'GB';
  return out({ kind: 'work', coat: red ? RED : '#d9541e', legs: '#2a2a2a', hat: H.hard(officer ? WHITE : red ? RED : '#d9541e', '', i >= top ? GOLD : null), over: O.letters(berg ? 'BERGWACHT' : red ? 'RESCUE' : 'SAR', '#fff') + breast(m), rank: null, emblem, note: `The team's ${red ? 'red' : 'orange'} jacket — seen from a helicopter and across a ravine — and a ${officer ? 'white team leader\'s' : 'climbing'} helmet.` });
}

function ses(x) {
  const { y, officer, i, top, name } = x;
  if (/Civil Defence/.test(name) || y < 1975) return out({ coat: '#5a6b4a', legs: '#5a6b4a', hat: H.beret('#1d2540', EMBLEMS.letters('CD', '#1d2540', GOLD, 'circle')), over: breast(EMBLEMS.letters('CD', '#1d2540', GOLD, 'circle')), emblem: { svg: EMBLEMS.letters('CD', '#1d2540', GOLD, 'circle'), label: 'The Civil Defence badge' }, note: 'Civil Defence overalls and beret, drilled for the bomb and used for the floods.' });
  const m = y >= 1977 ? EMBLEMS.civilDefence('SES') : EMBLEMS.disc('SES', '#f07a1a');
  return out({ kind: 'work', coat: '#f07a1a', legs: '#f07a1a', hat: H.hard(officer ? WHITE : '#f07a1a', '', i >= top ? '#1d4fbf' : null), over: O.trim('#d8dde3') + breast(m), emblem: { svg: m, label: 'The SES badge (the international civil defence triangle)' }, note: `SES orange overalls${officer ? ', the controller\'s white helmet' : ''}: storms, floods and roof tarps.` });
}

function cert(x) {
  const { cc, y, name, i, top, officer } = x;
  if (cc === 'US') { const m = EMBLEMS.disc('CERT', '#3f9b3f'); return out({ kind: 'work', coat: '#6b6f78', legs: '#3b4a6b', hat: H.hard('#3f9b3f', m), over: O.vest('#3f9b3f', 'CERT') + breast(m, 7), rank: null, emblem: { svg: m, label: 'The CERT badge' }, note: 'The team\'s green helmet and vest over your own clothes.' }); }
  if (cc === 'GB' && /Air Raid/.test(name)) { const m = EMBLEMS.crowned('ARP'); return out({ kind: 'work', coat: y >= 1940 ? '#1d2540' : '#4a4540', legs: y >= 1940 ? '#1d2540' : '#4a4540', hat: H.brodie(officer ? WHITE : '#1d1d1d', officer ? 'SW' : 'W', officer ? '#1d1d1d' : '#fff'), over: (y < 1940 ? O.armband('#1d2540', 'ARP') : '') + breast(m, 7), rank: null, emblem: { svg: m, label: 'The silver ARP badge' }, note: y >= 1940 ? 'The warden\'s blue serge battledress and the steel helmet with "W" on it (white for a senior warden).' : 'An armband, the silver ARP badge, a whistle and a steel helmet with the "W".' }); }
  if (cc === 'GB' && /Civil Defence/.test(name)) { const m = EMBLEMS.crowned('CD', GOLD, '#1d2540'); return out({ coat: '#1d2540', legs: '#1d2540', hat: H.beret('#1d2540', m), over: breast(m), emblem: { svg: m, label: 'The Civil Defence Corps badge' }, note: 'The Civil Defence Corps\' navy battledress and beret (1949–68), drilled for the H-bomb.' }); }
  if (cc === 'DE' && /THW/.test(name)) { const m = EMBLEMS.thw(); return out({ kind: 'work', coat: '#1d3f8a', legs: '#1d3f8a', hat: H.hard(officer ? WHITE : '#1d3f8a', m, i >= top ? '#e8c21a' : null), over: (y >= 1990 ? O.trim('#e8d21a') : '') + O.letters('THW', '#fff', 64) + sleeves(m, 7.4), rank: 'shoulder', emblem: { svg: m, label: 'The THW cogwheel' }, note: `The THW's blue${y >= 1990 ? ' with yellow reflective bands' : ''} and the cogwheel badge${officer ? ', and a leader\'s white helmet' : ''}.` }); }
  if (cc === 'DE' && /Nothilfe/.test(name)) { const m = EMBLEMS.tn(); return out({ coat: '#5f6662', legs: '#5f6662', hat: H.peaked('#5f6662', '#3a3a3a', m), over: sleeves(m, 7.4) + O.belt('', '#3a2a1a'), emblem: { svg: m, label: 'The Technische Nothilfe\'s cogwheel' }, note: 'The Technische Nothilfe\'s grey uniform and cogwheel (1919–45): founded to keep the power stations running through strikes.' }); }
  if (/Zivilverteidigung/.test(name)) return out({ coat: '#6b6b5a', legs: '#6b6b5a', hat: H.side('#6b6b5a'), over: '', emblem: { svg: EMBLEMS.civilDefence(), label: 'The civil defence triangle' }, note: 'The DDR\'s Zivilverteidigung in grey-green.' });
  if (cc === 'AU' || cc === 'NZ') return ses(x);
  if (cc === 'JP') return out({ kind: 'work', coat: '#5a5f68', legs: '#3b4a6b', hat: H.hard('#f4f4f4'), over: O.armband('#f07a1a'), rank: null, emblem: { svg: EMBLEMS.disc('BŌSAI', '#f07a1a'), label: 'The neighbourhood bōsai armband' }, note: 'The neighbourhood disaster group: your own clothes, a white helmet and the armband.' });
  const m = y >= 1977 ? EMBLEMS.civilDefence() : EMBLEMS.disc('CD', '#1d2540');
  return out({ kind: 'work', coat: y >= 1985 ? '#f07a1a' : '#5a6b4a', legs: '#1d2540', hat: H.hard(y >= 1985 ? '#f07a1a' : WHITE), over: (y >= 1985 ? O.trim('#d8dde3') : '') + breast(m), rank: null, emblem: { svg: m, label: y >= 1977 ? 'The international civil defence sign' : 'The civil defence badge' }, note: `The ${name || 'civil protection'} volunteers' ${y >= 1985 ? 'orange' : 'drab'} kit, with the civil defence badge.` });
}

function redcross(x) {
  const { cc, y, female, officer } = x;
  const m = EMBLEMS.redCross();
  const emblem = { svg: m, label: 'The Red Cross (the emblem the Geneva Conventions protect)' };
  if (cc === 'US') {
    if (female && y >= 1918 && y < 1965) return out({ coat: '#9a9ca2', legs: '#9a9ca2', skirt: true, hat: H.veil('#9a9ca2', m), over: O.collarWhite() + breast(m, 7.4), buttons: null, emblem, note: 'A Gray Lady (the Red Cross\'s hospital volunteers, 1918 to the 1960s): the grey dress, white collar and cuffs, and the grey veil with the red cross.' });
    if (y >= 1917 && y < 1965) return out({ coat: '#8a7a5a', legs: '#8a7a5a', skirt: female, hat: H.peaked('#8a7a5a', '#5a4a3a', m), over: O.sam() + O.shirt('#d8ccb0', '#5a4a3a') + sleeves(m, 7), buttons: '#8a6a3a', emblem, note: 'The Red Cross Motor Corps: the khaki uniform, Sam Browne belt and cap, to drive the ambulances, canteens and blood.' });
    if (y >= 1990) return out({ kind: 'work', coat: '#5a5a5a', legs: '#3b4a6b', hat: officer ? H.ball(RED) : '', over: O.vest(RED, 'RED CROSS') + breast(m, 7.6), rank: null, emblem, note: 'The disaster team\'s red vest with the Red Cross on it, over your own clothes.' });
  }
  if (cc === 'GB' && y >= 1909 && y < 1990) {
    if (female) return out({ coat: '#3f5f9a', legs: '#3f5f9a', skirt: true, hat: H.veil('#fbfbfb', m), over: O.apron(m), buttons: null, emblem, note: 'A Voluntary Aid Detachment member: the blue dress, the white apron with the red cross on the bib, and the head-square.' });
    return out({ coat: '#6b5f40', legs: '#6b5f40', hat: H.peaked('#6b5f40', '#6b5f40', m), over: O.armband(WHITE) + at(m, 82.4, 60.4, 6.6), buttons: '#8a6a3a', emblem, note: 'A Red Cross detachment man\'s khaki, the armband with the red cross.' });
  }
  if (cc === 'JP' && female && y < 1990) return out({ coat: WHITE, legs: WHITE, skirt: true, hat: H.nurse(m), over: breast(m, 7), buttons: '#ccc', emblem, note: 'The Japanese Red Cross nurse\'s white, the cap with the red cross.' });
  if (y < 1990) return out({ kind: 'work', coat: '#5a5a5a', legs: '#3b4a6b', hat: '', over: O.armband(WHITE) + at(m, 82.4, 60.4, 6.6), rank: null, emblem, note: 'The Red Cross armband over everyday clothes.' });
  return out({ kind: 'work', coat: '#5a5a5a', legs: '#3b4a6b', hat: '', over: O.tabard(WHITE, m), rank: null, emblem, note: 'The Red Cross tabard: the emblem the Geneva Conventions protect.' });
}

function cap(x) {
  const { cc, y, i, top, officer, female } = x;
  const m = EMBLEMS.cap();
  const emblem = { svg: m, label: 'Civil Air Patrol\'s triangle and propeller' };
  if (cc === 'CA') return out({ kind: 'work', coat: '#e8731a', legs: '#e8731a', hat: H.ball('#1d2540'), over: breast(EMBLEMS.disc('CASARA', '#1d2540'), 8), rank: null, emblem: { svg: EMBLEMS.disc('CASARA', '#1d2540'), label: 'CASARA\'s badge' }, note: 'The spotter\'s orange flight suit.' });
  if (y < 1948) return out({ coat: '#a48e5c', legs: '#a48e5c', skirt: female, hat: H.side('#a48e5c', m), over: O.shirt('#c4ae7c', '#6b5a3a') + O.epaulettes(RED) + sleeves(m, 7.4), buttons: '#8a6a3a', emblem, note: 'Civil Air Patrol in the Army\'s khaki with red shoulder loops and the CAP triangle and propeller (1941–48): the coastal patrols flew bombs under their light planes.' });
  const grey = officer && i >= 2;
  return out({ coat: '#4a5f8a', legs: '#2f3e5e', skirt: female && y < 1990, hat: H.side('#4a5f8a', m), over: O.shirt('#9fb3d1', '#2f3e5e') + (grey ? O.epaulettes('#8a8d93') : '') + sleeves(m, 7.4), buttons: SILVER, rank: i <= 1 ? 'sleeve' : 'shoulder', emblem, note: `The Air Force's blue with Civil Air Patrol's own distinctions${grey ? ': the grey epaulettes of a CAP officer' : ': the cadet\'s CAP cutouts'}, and the triangle and propeller on the shoulder${i >= top ? ', the incident commander\'s oak leaf' : ''}.` });
}

function skiPatrol(x) {
  const { y, officer, i } = x;
  const m = EMBLEMS.skiCross();
  const emblem = { svg: m, label: 'The patroller\'s cross' };
  if (y < 1960) return out({ kind: 'work', coat: '#2f3a4a', legs: '#2f3a4a', hat: H.knit('#7a2a1a'), over: O.armband('#a0391a') + at(EMBLEMS.skiCross('#fff', '#a0391a'), 82, 60, 7), rank: null, emblem: { svg: EMBLEMS.skiCross('#fff', '#a0391a'), label: 'The rust-coloured armband with the cross' }, note: 'Ski clothes of the day and the patrol\'s rust-coloured armband with the cross: the parka came later.' });
  return out({ kind: 'work', coat: '#c62828', legs: '#1d1d1d', hat: y >= 1995 ? H.hard('#c62828', '', officer ? GOLD : null) : H.knit('#c62828'), over: breast(EMBLEMS.skiCross(officer ? GOLD : '#fff', '#c62828'), 9) + O.letters('PATROL', '#fff', 84), rank: null, emblem, note: `The patroller's red parka with the ${officer ? 'gold' : 'white'} cross${i >= 3 ? ' of a hill captain' : ''}.` });
}

function wildland(x) {
  const { cc, y, i, officer, top } = x;
  const m = EMBLEMS.pine();
  const emblem = { svg: m, label: 'The crew\'s badge' };
  if (cc === 'AU') return fire({ ...x });
  const hard = i >= 4 ? WHITE : '#e8c21a';
  if (y < 1935) return out({ kind: 'work', coat: '#6b6a5a', legs: '#4a4a40', hat: `<ellipse cx="60" cy="31" rx="20" ry="3.4" fill="#6b5a3a"/><path d="M49 31 L50 18 Q60 14 70 18 L71 31 Z" fill="#6b5a3a"/>`, over: O.open('#8a8a7a'), rank: null, emblem, note: 'Work clothes, a felt hat and a shovel: the fire crews before hard hats.' });
  // (Approximation: the supervisors' white hard hat, and the stripes, from the first hard hats of the 1930s.)
  if (y < 1972) return out({ kind: 'work', coat: '#7a6a4a', legs: '#3a4a5a', hat: H.hard(i >= 4 ? WHITE : '#8a7a5a', '', { 2: '#1d1d1d', 3: RED, 5: RED }[i] ?? (i >= top ? GOLD : null)), over: O.open('#8a7a5a') + breast(m, 7), rank: null, emblem, note: 'Denim and work shirts and the tin hat: the crews before fire-resistant cloth.' });
  return out({ kind: 'work', coat: '#e3c21a', legs: '#3e5b3a', hat: H.hard(hard, '', { 2: '#1d1d1d', 3: RED, 5: RED }[i] ?? (i >= top ? GOLD : null)), over: breast(m, 7), rank: null, emblem, note: `The yellow Nomex shirt and green trousers; the ${hard === WHITE ? 'white hard hat of a crew boss and above' : 'yellow hard hat of the crew'}${i === 3 ? ', a squad boss\'s stripe' : ''}.` });
}

function mrc(x) {
  const m = EMBLEMS.disc('MRC', '#1d3f8a');
  return out({ kind: 'work', coat: x.officer ? '#e8ecf2' : NAVY, legs: '#8a8f99', hat: '', over: O.open(x.officer ? '#e8ecf2' : '#2a3460') + breast(m, 7.6) + '<path d="M52 46 Q48 62 56 68 M68 46 Q72 62 64 68" stroke="#2a2a2a" stroke-width="1.2" fill="none"/><circle cx="60" cy="71" r="2.4" fill="#9aa"/>', rank: null, emblem: { svg: m, label: 'The Medical Reserve Corps badge' }, note: `The Medical Reserve Corps ${x.officer ? 'coordinator\'s light shirt' : 'navy polo'} and ID badge.` });
}

const BY_SERVICE = { fire, police, ambulance, auxiliary, sar, cert, redcross, cap, skiPatrol, wildland, mrc };

/**
 * Dress uniform, for parades, inspections and funerals: the company's Class A, the brigade's
 * undress tunic, the Feuerwehr's Dienstuniform, the RNLI's station jersey. null: the service wore
 * its duty dress on parade too (the bush brigades' overalls, the SAR teams' jackets).
 */
const PARADE = {
  fire(x) {
    const { cc, y, i, top, officer, chief, female } = x;
    if ((cc === 'US' || cc === 'CA') && y >= 1900) {
      // Approximation: women in the company's Class A wore the skirt to about 1990.
      const cap = H.peaked(chief ? WHITE : '#141b30', '#141b30', EMBLEMS.maltese('', officer ? GOLD : SILVER), chief ? 2 : officer ? 1 : 0);
      return out({ coat: '#141b30', legs: '#141b30', skirt: female && y < 1990, hat: cap, over: O.shirt(WHITE, '#141414') + breast(EMBLEMS.maltese(x.n, officer ? GOLD : SILVER)) + O.belt('', '#141414'), buttons: officer ? GOLD : SILVER, rank: officer ? 'shoulder' : null, note: `The company's Class A for parades, inspections and funerals: the navy tunic, white shirt and black tie, the ${chief ? 'chief\'s white-crowned cap with two rows of gold' : officer ? 'officer\'s cap with its gold band' : 'bell-crowned cap'} and the badge on the breast.` });
    }
    if ((cc === 'GB' || cc === 'IE') && y >= 1948) {
      const crest = EMBLEMS.crowned(cc === 'IE' ? 'FS' : 'FRS', SILVER, '#141a26');
      return out({ coat: '#141a26', legs: '#141a26', skirt: female && y < 1995, hat: H.peaked(officer && i >= top - 1 ? WHITE : '#141a26', '#141a26', crest, i >= top ? 1 : 0), over: O.shirt(WHITE, '#141414') + breast(crest), buttons: SILVER, rank: 'shoulder', note: 'The undress tunic and peaked cap of the brigade, the rank on the epaulettes: worn for the station\'s open day, inspections and firefighters\' funerals.' });
    }
    if ((cc === 'DE' || cc === 'AT') && y >= 1950) {
      const land = cc === 'AT' ? [RED, '#fff'] : LAND[x.stateId] ?? ['#fff', '#fff'];
      return out({ coat: '#1d2540', legs: '#1d2540', skirt: female && y < 2000, hat: H.peaked('#1d2540', '#1d2540', EMBLEMS.feuerwehr(land), officer ? 1 : 0), over: O.shirt('#e8eef6', '#1d2540') + sleeves(EMBLEMS.feuerwehr(land), 7), buttons: SILVER, rank: 'shoulder', note: 'The Dienstuniform: the dark blue jacket and Schirmmütze, the Ärmelabzeichen on the left sleeve and the rank on the shoulder, for the Feuerwehrfest, the Florian mass and funerals.' });
    }
    return null;
  },
  ambulance(x) {
    const { cc, y, officer, female } = x;
    if (cc === 'US' && y >= 1950) return out({ coat: '#1f2f4f', legs: '#1f2f4f', skirt: female && y < 1990, hat: H.peaked(officer ? WHITE : '#1f2f4f', '#1f2f4f', EMBLEMS.starOfLife(), officer ? 1 : 0), over: O.shirt(WHITE, '#141414') + breast(EMBLEMS.starOfLife()), buttons: officer ? GOLD : SILVER, rank: officer ? 'shoulder' : 'sleeve', note: 'The squad\'s Class A for the Memorial Day parade and the county convention: navy, the white shirt and tie, the badge and the cap.' });
    return null;
  },
  police(x) {
    const o = police(x);
    if (!o || !(x.cc === 'US' || x.cc === 'CA') || x.y < 1946) return o;
    const white = x.i >= 5;
    return { ...o, hat: H.peaked('#26344f', '#26344f', EMBLEMS.shield(white ? GOLD : SILVER), white ? 1 : 0), note: `${o.note} On parade, the peaked cap.` };
  },
  auxiliary(x) {
    const { y, name, i, top } = x;
    if (!/RNLI/.test(name) || y < 1920) return null;
    return out({ coat: '#1d2540', legs: '#1d2540', hat: H.peaked('#1d2540', '#141414', EMBLEMS.rnli(), i >= top - 1 ? 1 : 0), over: breast(EMBLEMS.rnli()), buttons: null, rank: null, note: `The station's navy jersey and the RNLI cap badge${i >= top - 1 ? ', the cap\'s band for the coxswain and the operations manager' : ''}: for the naming of a new lifeboat, Flag Day and a crewman's funeral.` });
  },
};

/** From which rung a service's members are its officers (white shirts, gold badges, rank on the shoulder). */
const OFFICER_FROM = { fire: 4, ambulance: 4, wildland: 4 };

/** Put the metal badge where the plain emblem was (breast or cap), and the unit's patch on the sleeves. */
function placeBadge(o, b) {
  let over = o.over ?? ''; let hat = o.hat ?? '';
  let placed = false;
  if (b.at === 'breast' && !o.long && over.includes('data-vol-breast')) { over = `${strip(over, 'breast')}<g data-vol-badge="breast">${fitSvg(b.svg, 64.2, 49.4, 11, 12.8)}</g>`; placed = true; }
  if (b.at === 'cap' && hat.includes('data-vol-cap')) { hat = `${strip(hat, 'cap')}<g data-vol-badge="cap">${fitSvg(b.svg, 55.8, 22, 8.4, 9.4)}</g>`; placed = true; }
  const patch = b.patch === 'self' ? b.svg : b.patch;
  // (Not on a long turnout coat: the patch is the station uniform's.)
  if (patch && !o.long) {
    over = strip(over, 'sleeve');
    over += `<g data-vol-patch="1">${b.patchOn === 'left' ? fitSvg(patch, 81, 46.5, 10, 9.5) : `${fitSvg(patch, 29, 46.5, 10, 9.5)}${fitSvg(patch, 81, 46.5, 10, 9.5)}`}</g>`;
    placed = true;
  }
  return { ...o, over, hat, badge: { svg: b.svg, label: b.label, note: b.note ?? null, worn: placed } };
}

/**
 * The volunteer's uniform, era by era (see the head of the file). `vol` is the uniform request
 * Uniform.js gets ({ serviceId, rankIndex, top, cc, year, unit, title, dress }); yNow the game year.
 * The outfit carries `badge` ({ svg, label, note, worn }) when the service wore one (ui/VolunteerBadges.js).
 */
export function volunteerDress(state, vol, yNow) {
  const female = state.character?.gender === 'female';
  const top = vol.top ?? 6;
  let o = null;
  try {
    const org = volunteerOrg(state, vol, yNow);
    const i = vol.rankIndex ?? 0;
    const from = top >= 6 && OFFICER_FROM[vol.serviceId] ? OFFICER_FROM[vol.serviceId] : Math.max(2, Math.ceil(top / 2));
    const x = { ...org, i, top, female, officer: i >= from, chief: i >= top, title: vol.title || (SERVICES[vol.serviceId]?.ranks[i]?.title ?? ''), dress: Boolean(vol.dress) };
    let place = null;
    try { place = placeOf(state); } catch { place = null; }
    const here = place && place.town !== 'your town' ? place.town : '';
    const member = state.emergency?.[vol.serviceId];
    let b = null;
    try { b = volunteerBadge({ ...x, serviceId: vol.serviceId, town: townOfUnit(org.unit) || here, area: place?.area ?? null, joinedAge: member?.joinedAge }); } catch { b = null; }
    o = (x.dress ? PARADE[vol.serviceId]?.(x) : null) ?? BY_SERVICE[vol.serviceId]?.(x) ?? null;
    if (o?.rank === 'auto') o.rank = x.officer ? 'shoulder' : 'sleeve';
    if (o && b) o = placeBadge(o, b);
  } catch { o = null; }
  return o ?? volunteerOutfit(vol.serviceId, vol.rankIndex, { y: vol.year ?? yNow, cc: vol.cc ?? state.character?.countryId ?? 'US', female, top });
}

/** The volunteer's badge on its own, for the service card and the résumé: { svg, label, note, worn } or null. */
export function volunteerBadgeOf(state, serviceId, rankIndex = 0, top = 6, extra = {}) {
  try {
    const o = volunteerDress(state, { serviceId, rankIndex, top, ...extra }, extra.year ?? yearNow(state));
    return o?.badge ?? null;
  } catch { return null; }
}

/** The service's badge on its own, for the service card: { svg, label } or null. */
export function volunteerEmblem(state, serviceId, rankIndex = 0, top = 6) {
  try {
    const y = yearNow(state);
    const o = volunteerDress(state, { serviceId, rankIndex, top }, y);
    return o?.emblem ? { svg: emblemSvg(o.emblem.svg), label: o.emblem.label } : null;
  } catch { return null; }
}
