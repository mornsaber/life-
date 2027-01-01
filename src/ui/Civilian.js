/**
 * The whole person in their own clothes, drawn: the figure of ui/Figure.js (skin, hair, beard, faith
 * headwear, build and height) dressed by ui/CivilianDress.js for the era, the country, the class,
 * the sex, the age and the occasion. A baby in a long gown, a boy in a sailor suit, a girl in a
 * gymslip on school days, a frock coat and top hat, a sari, a Mao suit, a shell suit, a stick at
 * eighty.
 *
 *   civilianSvg(state, { occasion, small })   the full figure (120×160)
 *   civilianPortrait(state)                   the head and shoulders, for the avatar (memoised)
 *   personPortrait(state, p, { y, age })      someone in your life, as a small <img> (memoised)
 *   portraitMode / setPortraitMode            the setting: 'figure' (default) or 'emoji'
 *
 * Children are drawn smaller, with a larger head for their size. Figures are 120×160: the head a
 * circle of radius 11 at (60, 30), the feet on y = 158.
 */
import { figureLook, headShift } from './Figure.js';
import { dressPlan, schoolUniformKind, mix } from './CivilianDress.js';
import { yearNow } from '../modules/world/Eras.js';
import { classNow } from '../modules/life/ClassOfTheDay.js';
import { smartness } from '../modules/life/DressOfTheDay.js';
import { faithTradition, npcAppearance } from '../modules/people/Appearance.js';
import { personTone } from '../modules/people/SkinTone.js';
import { birthCountry } from '../modules/people/Ancestry.js';
import { upbringing } from '../modules/community/Religions.js';
import { Random } from '../core/Random.js';

/* ------------------------------------------------------------------ the setting */
export const portraitMode = { value: 'figure' };
export const setPortraitMode = (m) => { portraitMode.value = m === 'emoji' ? 'emoji' : 'figure'; };
export const figuresOn = () => portraitMode.value !== 'emoji';

/* ------------------------------------------------------------------ drawing helpers */
const SK = ' stroke="rgba(0,0,0,.3)" stroke-width=".5" stroke-linejoin="round"';
const P = (d, c, extra = '') => `<path d="${d}" fill="${c}"${SK}${extra}/>`;
const F = (d, c, extra = '') => `<path d="${d}" fill="${c}"${extra}/>`;
const L = (d, c, w = 0.6, o = 0.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round"/>`;
const R = (x, y, w, h, c, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${extra}/>`;
const dk = (c, t = 0.25) => mix(c, '#000000', t);
const lt = (c, t = 0.3) => mix(c, '#ffffff', t);
const round = (v) => +v.toFixed(2);
/** The same path on the other side (x → 120 − x), for absolute M/L/Q/C/H/V/Z paths. */
const mirror = (d) => {
  let i = 0;
  let cmd = 'M';
  return d.replace(/[MLQCHVZ]|-?\d+(\.\d+)?/g, (t) => {
    if (/[MLQCHVZ]/.test(t)) { i = 0; cmd = t; return t; }
    if (cmd === 'V') return t;
    if (cmd === 'H') return String(round(120 - Number(t)));
    return i++ % 2 === 0 ? String(round(120 - Number(t))) : t;
  });
};
const both = (d, c, extra = '') => P(d, c, extra) + P(mirror(d), c, extra);
const bothF = (d, c, extra = '') => F(d, c, extra) + F(mirror(d), c, extra);
const bothL = (d, c, w, o) => L(d, c, w, o) + L(mirror(d), c, w, o);

/* ------------------------------------------------------------------ patterns */
const pid = (kind, ...cs) => `cv-${kind}-${cs.map((c) => String(c).replace('#', '')).join('')}`;
function patternDef(kind, c, c2) {
  const id = pid(kind, c, c2);
  const box = (w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${c}"/>${body}</pattern>`;
  switch (kind) {
    case 'check': return [id, box(6, 6, `<rect width="3" height="6" fill="${c2}" opacity=".45"/><rect width="6" height="3" fill="${c2}" opacity=".35"/><path d="M0 1.5 H6 M4.5 0 V6" stroke="#fff" stroke-width=".3" opacity=".4"/>`)];
    case 'dots': return [id, box(5, 5, `<circle cx="2.5" cy="2.5" r=".9" fill="${c2}" opacity=".75"/>`)];
    case 'stripesH': return [id, box(4, 4, `<rect y="2" width="4" height="2" fill="${c2}"/>`)];
    case 'wax': return [id, box(8, 8, `<circle cx="4" cy="4" r="2.4" fill="${c2}"/><circle cx="4" cy="4" r="1" fill="${c}"/><circle cx="0" cy="0" r="1.2" fill="${c2}" opacity=".7"/><circle cx="8" cy="8" r="1.2" fill="${c2}" opacity=".7"/>`)];
    case 'batik': return [id, box(7, 7, `<path d="M0 3.5 Q1.75 1 3.5 3.5 T7 3.5" stroke="${c2}" stroke-width=".7" fill="none"/><circle cx="3.5" cy="6" r=".6" fill="${c2}"/>`)];
    case 'kente': return [id, box(8, 8, `<rect width="4" height="4" fill="#2a7a3a"/><rect x="4" y="4" width="4" height="4" fill="#a01c1c"/><rect x="4" width="4" height="1" fill="#111"/><rect y="4" width="4" height="1" fill="#111"/>`)];
    case 'floral': return [id, box(9, 9, `<circle cx="3" cy="3" r="1.4" fill="${c2}" opacity=".8"/><circle cx="7" cy="7" r="1" fill="${c2}" opacity=".6"/>`)];
    case 'kasuri': return [id, box(5, 5, `<path d="M1.5 2.5 H3.5 M2.5 1.5 V3.5" stroke="${c2}" stroke-width=".5"/>`)];
    default: return [id, ''];
  }
}

/* ------------------------------------------------------------------ hats (head coordinates) */
export function hatSvg(h) {
  if (!h) return '';
  const c = h.c ?? '#1a1a1a';
  const c2 = h.c2 ?? dk(c, 0.4);
  const band = (y, hh = 2.4, w = 17.6) => R(round(60 - w / 2), y, w, hh, dk(c, 0.5));
  const flap = 'M46.6 23 L50 22 L50.6 38 L47 36.6 Z';
  switch (h.kind) {
    case 'topHat': return P('M51.5 21 L50.6 4.6 Q60 3.2 69.4 4.6 L68.5 21 Z', c) + band(17.2, 2.6, 17.4) + P('M45 22.4 Q46 19.6 60 19.8 Q74 19.6 75 22.4 Q60 24.2 45 22.4 Z', c);
    case 'lowHat': return P('M50.6 21.6 L51.4 13.6 Q60 12.6 68.6 13.6 L69.4 21.6 Z', c) + P('M43 22.6 Q45 19.8 60 20.2 Q75 19.8 77 22.6 Q60 24.6 43 22.6 Z', c);
    case 'bowler': return P('M50 21.6 Q49.4 9.6 60 9.4 Q70.6 9.6 70 21.6 Z', c) + band(18.6, 2.2, 20) + P('M46.4 22.6 Q47 20 60 20.4 Q73 20 73.6 22.6 Q60 24.4 46.4 22.6 Z', c);
    case 'cholaBowler': return `<g transform="rotate(-4 60 16)">${P('M53.4 17.6 Q53 8.6 60 8.4 Q67 8.6 66.6 17.6 Z', c)}${P('M50.4 18.4 Q51 16.6 60 16.8 Q69 16.6 69.6 18.4 Q60 19.8 50.4 18.4 Z', c)}</g>`;
    case 'homburg': return P('M50.6 21.6 L51.4 11.8 Q60 9.4 68.6 11.8 L69.4 21.6 Z', c) + L('M54 11.6 Q60 13.4 66 11.6', '#000', 0.6, 0.5) + band(18.2) + P('M45.4 21.4 Q45 19.4 47.4 20.2 Q60 19.2 72.6 20.2 Q75 19.4 74.6 21.4 Q60 24.2 45.4 21.4 Z', c);
    case 'trilby': case 'broadHat': return P('M50.6 21.6 L51.6 12.6 Q55.6 10.2 60 12 Q64.4 10.2 68.4 12.6 L69.4 21.6 Z', c) + band(18.2) + P(h.kind === 'broadHat' ? 'M41.6 22.6 Q43 19.4 60 20 Q77 19.4 78.4 22.6 Q60 25 41.6 22.6 Z' : 'M44.6 22.6 Q46 19.8 60 20.4 Q74 19.8 75.4 22.6 Q70 24.4 60 23.6 Q50 24.4 44.6 22.6 Z', c);
    case 'boater': { const straw = c === '#1a1a1a' ? '#e3c98a' : c; return R(50.5, 13.6, 19, 8.2, straw, SK) + R(50.5, 17.4, 19, 2.6, h.c2 ?? '#1a1a1a') + `<ellipse cx="60" cy="21.8" rx="16.5" ry="2.3" fill="${straw}"${SK}/>`; }
    case 'flatCap': case 'peakedCap': return P('M48.4 24 Q47.4 15.2 60 14.6 Q73 15 72.6 21 Q72 23.4 71.4 24 Z', c) + P('M48.6 23.6 Q60 21.2 71.6 23.4 Q73 25.4 70.4 26 Q60 24.4 49.4 25.4 Z', dk(c, 0.3)) + (h.kind === 'peakedCap' ? band(20.6, 2, 22) : L('M50 18.6 Q60 15.8 71 18.6', '#000', 0.5, 0.35));
    case 'fieldCap': return P('M49 23.6 Q48.6 15.6 60 15.2 Q71.4 15.6 71 23.6 Z', c) + P('M49 23.2 Q60 21.6 71 23.2 Q71.6 25.4 60 25 Q48.4 25.4 49 23.2 Z', dk(c, 0.25));
    case 'gakuranCap': return P('M48.8 21.6 Q48 13.4 60 13 Q72 13.4 71.2 21.6 Z', c) + band(19.2, 2.4, 22.4) + P('M49.4 22.4 Q60 20.8 70.6 22.4 Q71 25 60 24.6 Q49 25 49.4 22.4 Z', '#0a0a0a') + '<circle cx="60" cy="17.4" r="1.6" fill="#d4a017"/>';
    case 'maoCap': return P('M48.6 22 Q48 13.2 60 12.6 Q72.6 13.4 71.6 22 Z', c) + P('M49.2 22.2 Q60 20.8 70.8 22.2 Q71.6 25 60 24.6 Q48.4 25 49.2 22.2 Z', dk(c, 0.3));
    case 'schoolCap': return P('M49.4 23.2 Q49 15.2 60 14.8 Q71 15.2 70.6 23.2 Z', c) + L('M60 15 V23 M54.6 15.8 L55.4 23 M65.4 15.8 L64.6 23', lt(c, 0.6), 0.5, 0.7) + P('M50 23 Q60 21.6 70 23 Q70.4 25 60 24.6 Q49.6 25 50 23 Z', dk(c, 0.3)) + '<circle cx="60" cy="19" r="1.3" fill="#e3b23c"/>';
    case 'beretSchool': return `<ellipse cx="61" cy="18" rx="12.6" ry="4.4" fill="${c}"${SK}/><circle cx="61" cy="17.6" r="1.3" fill="#e3b23c"/>`;
    case 'sailorHat': return P('M49 22 Q49 14.6 60 14.2 Q71 14.6 71 22 Z', c) + R(49, 19.6, 22, 2.8, '#1f2a4a') + L('M69 21 L73 27', '#1f2a4a', 0.9, 1);
    case 'beanie': return P('M48.6 26 Q47.6 13.4 60 13 Q72.4 13.4 71.4 26 Z', c) + R(48.4, 22.2, 23.2, 4, dk(c, 0.2)) + L('M51 22.4 V26 M54 22.4 V26 M57 22.4 V26 M60 22.4 V26 M63 22.4 V26 M66 22.4 V26 M69 22.4 V26', '#000', 0.3, 0.3);
    case 'baseballCap': return P('M48.6 24 Q48 14.4 60 14 Q72 14.4 71.4 24 Z', c) + P('M48.6 23.6 Q60 21.6 71.4 23.6 Q73 27.4 60 26.8 Q47 27.4 48.6 23.6 Z', dk(c, 0.3));
    case 'mobCap': return P('M47.4 28.4 Q46.2 14.6 60 14.2 Q73.8 14.6 72.6 28.4 Q60 22.8 47.4 28.4 Z', c) + [[48.2, 27.4], [50.6, 24.6], [54, 22.8], [58, 22], [62, 22], [66, 22.8], [69.4, 24.6], [71.8, 27.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${c}"${SK}/>`).join('');
    case 'babyBonnet': return P('M47 34 Q45 15.6 60 15 Q75 15.6 73 34 L70.6 33 Q70.6 22 60 21.6 Q49.4 22 49.4 33 Z', c) + L('M48.4 34 Q54 40 58 41 M71.6 34 Q66 40 62 41', '#d8c8c0', 0.7, 0.9);
    case 'bonnet': return P('M44.6 36 Q41.6 12.4 60 11.2 Q78.4 12.4 75.4 36 L72 35 Q73 20.6 60 20 Q47 20.6 48 35 Z', c) + L('M47 35.4 Q52 40 57 41.6 M73 35.4 Q68 40 63 41.6', c2, 1, 1) + P('M57 41 L60 43 L63 41 L63 45 L60 43.4 L57 45 Z', c2) + L('M46 24 Q60 14 74 24', c2, 1.4, 0.8);
    case 'smallHat': return `<g transform="rotate(-10 60 16)">${P('M51.6 19.6 Q52 12.4 60 12.2 Q68 12.4 68.4 19.6 Z', c)}${P('M47.6 20.2 Q49 18.6 60 18.8 Q71 18.6 72.4 20.2 Q60 22.2 47.6 20.2 Z', c)}${h.c2 ? `<path d="M66 13 Q72 8 74 12" stroke="${h.c2}" stroke-width="1.2" fill="none"/>` : ''}</g>`;
    case 'pictureHat': return `<ellipse cx="60" cy="19.4" rx="23" ry="4.2" fill="${c}"${SK}/>` + P('M51 19.2 Q51 10.4 60 10 Q69 10.4 69 19.2 Z', c) + `<circle cx="53" cy="15.6" r="2.4" fill="${c2}"/><circle cx="56.6" cy="13.6" r="2" fill="${lt(c2, 0.3)}"/>` + L('M64 14 Q74 6 80 12', '#f6f4ee', 1.4, 0.9);
    case 'cloche': return P('M47.4 29.6 Q45.6 13.4 60 13 Q74.4 13.4 72.6 29.6 Q71 26.4 60 25.8 Q49 26.4 47.4 29.6 Z', c) + L('M47.8 25 Q60 21 72.2 25', dk(c, 0.5), 1.6, 0.9) + `<circle cx="67" cy="23.6" r="1.4" fill="${lt(c, 0.4)}"/>`;
    case 'pillbox': return R(51.5, 12.2, 17, 8.2, c, `${SK} rx="2.2"`);
    case 'turbanScarf': return P('M47.6 27.6 Q46 13.8 60 13.2 Q74 13.8 72.4 27.6 Q60 22.4 47.6 27.6 Z', c) + P('M57 14 Q60 10.6 63 14 Q60 16.4 57 14 Z', dk(c, 0.2));
    case 'kosynka': case 'headscarf': return P('M47.4 29 Q45.8 14.2 60 13.6 Q74.2 14.2 72.6 29 Q70.4 21.6 60 21 Q49.6 21.6 47.4 29 Z', c) + L('M49 24 Q60 17 71 24', dk(c, 0.4), 0.5, 0.5);
    case 'babushka': return P('M46.2 38.4 Q43.2 13.2 60 12.4 Q76.8 13.2 73.8 38.4 L71.2 37.4 Q72 21 60 20.4 Q48 21 48.8 37.4 Z', c) + P('M56.8 41 L63.2 41 L60 46 Z', dk(c, 0.15)) + L('M50 20 Q60 15 70 20', dk(c, 0.4), 0.5, 0.5);
    case 'snood': return P('M48.4 30 Q47.2 15.6 60 15 Q72.8 15.6 71.6 30 Q72.6 35 70 37 L68.4 30 Q68 21.4 60 21.2 Q52 21.4 51.6 30 L50 37 Q47.4 35 48.4 30 Z', c) + L('M49 22 Q60 17 71 22', lt(c, 0.3), 0.8, 0.6);
    case 'gandhiCap': return P('M49.8 22.2 L51.6 14.6 L68.4 14.6 L70.2 22.2 Q60 20.8 49.8 22.2 Z', c) + L('M51.2 18.4 H68.8', '#000', 0.4, 0.3);
    case 'karakul': return P('M50.6 21.6 L51.2 12.6 L68.8 12.6 L69.4 21.6 Z', c) + L('M51 14 Q60 18 69 14', '#000', 0.5, 0.4) + [53, 57, 61, 65].map((x) => `<circle cx="${x}" cy="16" r=".9" fill="${lt(c, 0.2)}"/>`).join('');
    case 'turban': case 'wrapCap': return P(h.kind === 'wrapCap' ? 'M48.6 24 Q47.6 14.4 60 13.8 Q72.4 14.4 71.4 24 Q60 20.6 48.6 24 Z' : 'M47 26.4 Q44.4 12 60 10.8 Q75.6 12 73 26.4 Q60 21.6 47 26.4 Z', c) + L('M47.6 22 Q56 15.6 68 14.6 M48.6 17.6 Q58 12 70 18.6 M72 22.6 Q64 17 53 16', dk(c, 0.35), 0.7, 0.5);
    case 'pakol': return P('M49.4 22 Q49.2 15 60 14.6 Q70.8 15 70.6 22 Z', c) + `<ellipse cx="60" cy="21.4" rx="12" ry="2.8" fill="${dk(c, 0.1)}"${SK}/>`;
    case 'ghutra': {
      const cloth = c === 'check' ? '#f4f0ec' : c;
      const red = c === 'check' ? L('M46.6 30 L48.6 50 M73.4 30 L71.4 50 M48 18 L72 18', '#b01c1c', 0.7, 0.55) + L('M45.6 36 L49 40 M74.4 36 L71 40 M50 15 L70 15', '#b01c1c', 0.7, 0.5) : '';
      return `${P('M45.8 34 Q44.2 13.6 60 13 Q75.8 13.6 74.2 34 L77.6 52 L71 49 Q71.6 36 70.6 24.6 Q60 21 49.4 24.6 Q48.4 36 49 49 L42.4 52 Z', cloth)}${red}<ellipse cx="60" cy="17.2" rx="11.6" ry="2.4" fill="none" stroke="#111" stroke-width="1.5"/><ellipse cx="60" cy="19.4" rx="12" ry="2.4" fill="none" stroke="#111" stroke-width="1.3"/>`;
    }
    case 'kufi': return P('M50.2 22 Q50 14.2 60 14 Q70 14.2 69.8 22 Q60 20.4 50.2 22 Z', c) + [53, 56.5, 60, 63.5, 67].map((x) => `<circle cx="${x}" cy="18.6" r=".5" fill="${dk(c, 0.3)}"/>`).join('');
    case 'fila': return P('M49.6 22 Q49.2 12.4 61 12 Q73 12.8 70.6 22 Z', c) + L('M60 12.4 Q66 14 70 19', dk(c, 0.4), 0.6, 0.6);
    case 'fez': return P('M53 21.4 L54.4 9.6 Q60 8.6 65.6 9.6 L67 21.4 Q60 22.4 53 21.4 Z', c) + L('M60 9.4 Q65 9.6 67.6 16', '#111', 0.7, 1) + '<circle cx="67.6" cy="16.6" r=".9" fill="#111"/>';
    case 'sidara': return P('M50.6 21.6 L52 13.6 Q60 11.2 68 13.6 L69.4 21.6 Z', c) + L('M60 11.6 V21.4', '#000', 0.5, 0.6);
    case 'kolah': return P('M51.6 21.6 L53.6 7.6 Q60 6.6 66.4 7.6 L68.4 21.6 Z', c);
    case 'kalpak': return P('M50 22 L54.6 7.6 Q60 6.4 65.4 7.6 L70 22 Z', c) + P('M50 22 L49 18 L53.6 20 Z M70 22 L71 18 L66.4 20 Z', '#111') + L('M52 20 L56 9 M68 20 L64 9', '#111', 0.5, 0.6);
    case 'doppa': case 'skullcap': return P('M50.6 21.6 L51.4 14.6 Q60 12.8 68.6 14.6 L69.4 21.6 Q60 20.6 50.6 21.6 Z', c) + (h.kind === 'doppa' ? [54, 60, 66].map((x) => L(`M${x - 1.6} 18.6 Q${x} 15.4 ${x + 1.6} 18.6 Q${x} 20 ${x - 1.6} 18.6`, '#f6f6f2', 0.6, 0.9)).join('') : '<circle cx="60" cy="13.8" r="1.2" fill="#a01c1c"/>');
    case 'songkok': return R(50.6, 12.8, 18.8, 9.2, c, `${SK} rx="1"`);
    case 'gat': return P('M54.2 21 L54.8 7 Q60 6 65.2 7 L65.8 21 Z', c, ' fill-opacity=".85"') + `<ellipse cx="60" cy="21" rx="21" ry="3" fill="${c}" fill-opacity=".5"${SK}/>` + L('M50 24 Q52 36 56.6 41 M70 24 Q68 36 63.4 41', '#222', 0.5, 0.7);
    case 'khanDong': return P('M48.2 25 Q47.4 15 60 14.6 Q72.6 15 71.8 25 Q60 22 48.2 25 Z', c) + L('M48.6 22.4 Q60 18.4 71.4 22.4 M49 19.4 Q60 15.8 71 19.4', '#333', 0.6, 0.8);
    case 'conical': return P('M38.6 24.6 L60 5.6 L81.4 24.6 Q60 28.4 38.6 24.6 Z', c) + L('M44 21 Q60 24 76 21 M49.6 16 Q60 18.4 70.4 16 M55 11 Q60 12.6 65 11', dk(c, 0.3), 0.5, 0.6) + L('M50 25 Q53 36 56.6 41 M70 25 Q67 36 63.4 41', '#5a4a2a', 0.5, 0.7);
    case 'sombrero': return `<ellipse cx="60" cy="21.6" rx="27" ry="4.8" fill="${c}"${SK}/>` + P('M51.4 21 Q51 6 60 5.4 Q69 6 68.6 21 Z', c) + R(51.2, 17, 17.6, 2.6, '#7a2a1a');
    case 'chullo': return P('M47.4 32 Q45.8 13.4 60 13 Q74.2 13.4 72.6 32 L70.8 38 L69.6 30 Q68 23.6 60 23.4 Q52 23.6 50.4 30 L49.2 38 Z', c) + L('M47.8 22 Q60 15 72.2 22 M47.4 27 Q60 20 72.6 27', c2, 1.2, 0.9) + L('M49.2 38 L49.6 44 M70.8 38 L70.4 44', c2, 0.8, 1);
    case 'montera': return `<ellipse cx="60" cy="17" rx="15" ry="3.6" fill="${c}"${SK}/>` + P('M53 17 Q53 11 60 10.8 Q67 11 67 17 Z', c);
    case 'gele': return P('M46.6 29 Q44 13 60 11.2 Q77 11.6 73.4 29 Q60 22.2 46.6 29 Z', c) + P('M58 12 Q68 2 78 10 Q72 11 65 17 Z', c2) + P('M44 20 Q46 10 56 12 Q50 15 48 22 Z', c2) + L('M48.6 24 Q60 17 71.6 24 M49 19 Q60 13 71 19', dk(c, 0.45), 0.6, 0.5);
    case 'prisonCap': return P('M49.4 22.4 Q49 14.6 60 14.4 Q71 14.6 70.6 22.4 Z', c) + (h.c2 ? L('M49.6 19.6 H70.4 M50 16.8 H70', h.c2, 1.2, 1) : '');
    case 'ushanka': return P('M47.6 24 Q47 11.4 60 11 Q73 11.4 72.4 24 Z', c) + P(flap, dk(c, 0.15)) + P(mirror(flap), dk(c, 0.15)) + R(48, 21, 24, 3.6, dk(c, 0.2));
    default: return '';
  }
}

/* ------------------------------------------------------------------ the body */
const ARM = 'M40.6 45.8 Q31.4 46 29 52.6 L28.6 93 L39.6 93 L40.4 52 Z';
function sleevePath(kind, s = 0) {
  switch (kind) {
    case 'short': return 'M40.6 45.8 Q31.4 46 29 52.6 L28.8 64 L40 64 L40.4 52 Z';
    case 'puffShort': case 'puff': return 'M40.6 45.8 Q26 44 26.4 56 Q27.4 62.4 32 62.6 L40 62 L40.4 52 Z';
    case 'elbow': return 'M40.6 45.8 Q31.4 46 29 52.6 L28.6 74 L40 74 L40.4 52 Z';
    case 'leg': return 'M40.6 45.8 Q21.6 42 23 60 Q24.4 72.4 30 74 L29.4 93 L39.6 93 L40.4 52 Z';
    case 'bishop': return 'M40.6 45.8 Q31.4 46 29 52.6 L25.6 86 Q29.6 92.6 39.6 90.6 L40.4 52 Z';
    case 'pagoda': case 'bell': return 'M40.6 45.8 Q31.4 46 29 52.6 L22.6 88 L40.2 88 L40.4 52 Z';
    case 'wide': case 'kimono': return 'M40.6 45.8 Q30 46 26 52 L22.6 94 Q29 99 40.2 97 L40.4 52 Z';
    case 'furisode': return 'M40.6 45.8 Q30 46 26 52 L23 124 Q30 128 40.2 124 L40.4 52 Z';
    case 'butterfly': return 'M40.6 45.8 L28.6 38.6 Q24.6 48 29.6 58.6 L40.2 58 Z';
    default: return `M40.6 45.8 Q${round(31.4 - s)} ${round(46 - s * 0.4)} ${round(29 - s)} 52.6 L28.6 93 L39.6 93 L40.4 52 Z`;
  }
}
/** Sleeves that leave the forearm bare (the skin arm is drawn under them). */
const BARE_ARM = new Set(['short', 'puffShort', 'puff', 'elbow', 'butterfly', 'none']);

function legsSvg(legs, skin, hosiery, fade) {
  const c = fade(legs.c ?? '#2a2a2a');
  const sk = (x, w = 8) => R(x, 104, w, 48, skin);
  switch (legs.kind) {
    case 'none': return '';
    case 'bare': return sk(47) + sk(65) + (legs.socks ? R(47, 140, 8, 12, legs.socks) + R(65, 140, 8, 12, legs.socks) : '');
    case 'hosiery': return R(47, 104, 8, 48, legs.c ?? hosiery) + R(65, 104, 8, 48, legs.c ?? hosiery);
    case 'pantalettes': return R(46, 104, 9, 46, '#f6f4ee', SK) + R(65, 104, 9, 46, '#f6f4ee', SK) + L('M46 146 H55 M65 146 H74', '#c8c0b0', 0.8, 0.9);
    case 'breeches': return R(45, 104, 13, 24, c) + R(62, 104, 13, 24, c) + R(46, 128, 11, 24, '#ece6d8') + R(63, 128, 11, 24, '#ece6d8') + L('M45.4 127 H57.6 M62.4 127 H74.6', '#000', 0.6, 0.35);
    case 'knickers': return R(46.6, 128, 9.6, 24, legs.socks ?? '#3a3a3a') + R(63.8, 128, 9.6, 24, legs.socks ?? '#3a3a3a') + both('M44 104 L59 104 L59.4 127 Q52 133 44.4 127 Z', c);
    case 'shorts': return sk(47) + sk(65) + (legs.socks ? R(47, 138, 8, 14, legs.socks) + R(65, 138, 8, 14, legs.socks) : '') + both('M44 104 L59 104 L59 121 L44 121 Z', c);
    case 'narrow': return R(46.4, 104, 11.4, 48, c) + R(62.2, 104, 11.4, 48, c);
    case 'leggings': return R(47, 104, 10.2, 48, c) + R(62.8, 104, 10.2, 48, c);
    case 'wide': return both('M43.6 104 L58.8 104 L59.4 152 L42.4 152 Z', c);
    case 'flares': return both('M45 104 L58 104 L58 128 L59.6 152 L41.4 152 L45 128 Z', c);
    case 'gathered': return both('M43 104 L59 104 L58.2 147 L46.6 147 Z', c) + both('M46.6 146.4 L58.2 146.4 L57.8 152 L47 152 Z', dk(c, 0.15)) + bothL('M48 110 Q50 128 49 144 M55 110 Q56 128 55 144', '#000', 0.4, 0.2);
    case 'dhoti': return sk(47) + sk(65) + P('M42 104 L78 104 L77 140 L66 144 L61.4 118 L58.6 118 L54 144 L43 140 Z', c) + L('M50 106 Q52 124 50 140 M70 106 Q68 124 70 140 M60 104 L60 118', '#000', 0.4, 0.22);
    case 'hakama': return P('M40 100 L80 100 L84 152 L36 152 Z', c) + L('M60 118 V152 M48 102 L45 150 M54 102 L53 150 M66 102 L67 150 M72 102 L75 150', '#000', 0.5, 0.3);
    case 'jeans': {
      const base = legs.flare ? both('M45 104 L58 104 L58 128 L59.6 152 L41.4 152 L45 128 Z', c) : legs.slim ? R(46.4, 104, 11.4, 48, c) + R(62.2, 104, 11.4, 48, c) : R(45, 104, 13, 48, c) + R(62, 104, 13, 48, c);
      return base + bothL('M48.4 106 V150', lt(c, 0.5), 0.5, 0.6) + (legs.ripped ? R(48.4, 126, 6, 2.2, skin) + R(65.6, 132, 5, 1.8, skin) : '');
    }
    case 'joggers': return R(45, 104, 13, 44, c) + R(62, 104, 13, 44, c) + R(45.6, 146, 11.8, 6, dk(c, 0.25)) + R(62.6, 146, 11.8, 6, dk(c, 0.25)) + (legs.c2 ? R(45, 104, 2, 42, legs.c2) + R(73, 104, 2, 42, legs.c2) : '');
    default: {
      if (legs.stripes) { const [id, def] = patternDef('stripesH', c, legs.stripes); return `<defs>${def}</defs>${R(45, 104, 13, 48, `url(#${id})`, SK)}${R(62, 104, 13, 48, `url(#${id})`, SK)}`; }
      return R(45, 104, 13, 48, c) + R(62, 104, 13, 48, c) + (legs.rolled ? R(45.4, 136, 12.2, 3, dk(c, 0.2)) + R(62.4, 136, 12.2, 3, dk(c, 0.2)) + R(46.6, 139, 9.6, 13, skin) + R(63.8, 139, 9.6, 13, skin) : '');
    }
  }
}

function shoesSvg(kind, skin) {
  const pair = (svg) => svg + svg.replace(/x="([\d.]+)"/g, (_, x) => `x="${round(Number(x) + 18)}"`);
  const feet = `<ellipse cx="51" cy="154.6" rx="5.4" ry="3" fill="${skin}"/><ellipse cx="69" cy="154.6" rx="5.4" ry="3" fill="${skin}"/>`;
  switch (kind) {
    case 'none': return '';
    case 'bare': return feet;
    case 'sandals': return `${feet}${pair(R(45.4, 156.4, 11.2, 1.8, '#6a4a2a'))}${L('M47 153 L55 153 M65 153 L73 153', '#6a4a2a', 0.9, 1)}`;
    case 'geta': return pair(R(45.6, 150, 10.8, 5, '#f6f6f2')) + pair(R(44.6, 155, 12.8, 2, '#8a6a3a'));
    case 'babouche': return pair(R(44.6, 152, 12.8, 6, '#d8b040', ' rx="3"'));
    case 'trainers': return pair(R(44, 151, 14, 6, '#f4f4f4', `${SK} rx="2.4"`)) + pair(R(44, 156, 14, 2, '#9a9a9a', ' rx="1"')) + L('M47 154 L53 152 M65 154 L71 152', '#1f3a7a', 0.8, 0.9);
    case 'boots': return pair(R(44.4, 144, 13.2, 14, '#2a1e14', ' rx="2"'));
    case 'tallBoots': return pair(R(44.4, 128, 13.2, 30, '#1a1410', ' rx="2"'));
    case 'whiteBoots': return pair(R(46, 132, 9, 26, '#f6f6f2', `${SK} rx="2"`));
    case 'heels': return pair(R(46, 152.4, 10, 4.6, '#1d1d1d', ' rx="2"')) + pair(R(54.4, 155, 2, 3, '#1d1d1d'));
    case 'flats': return pair(R(45.6, 153, 11, 4.6, '#3a2a2a', ' rx="2"'));
    case 'platforms': return pair(R(45, 149, 12, 9, '#4a2a1a', ' rx="2"'));
    case 'creepers': return pair(R(44, 151.6, 14, 4.4, '#1a1a2a', ' rx="2"')) + pair(R(43.6, 156, 14.8, 2.4, '#d8c8a0'));
    case 'brown': return pair(R(44, 152, 14, 6, '#5a3a22', ' rx="2"'));
    default: return pair(R(44, 152, 14, 6, '#1d1d1d', ' rx="2"'));
  }
}

function skirtSvg(k, fade, defs) {
  const c = fade(k.c);
  const { hy, wh } = k;
  const wy = k.pinafore ? 86 : k.wy;
  const wt = k.pinafore ? 15 : k.wt;
  let fill = c;
  const pat = k.check ? ['check', k.check] : k.print ? ['dots', '#ffffff'] : k.batik ? ['batik', lt(c, 0.5)] : k.wax ? ['wax', k.wax] : null;
  if (pat) { const [id, def] = patternDef(pat[0], c, pat[1]); defs.add(def); fill = `url(#${id})`; }
  const l = 60 - wt; const r = 60 + wt; const bl = 60 - wh; const br = 60 + wh;
  let d;
  let extra = '';
  switch (k.shape) {
    case 'dome': d = `M${l} ${wy} Q${bl + 2} ${wy + 4} ${bl} ${hy - 6} Q${bl} ${hy} ${bl + 2} ${hy} L${br - 2} ${hy} Q${br} ${hy} ${br} ${hy - 6} Q${br - 2} ${wy + 4} ${r} ${wy} Z`; break;
    case 'bell': case 'full': d = `M${l} ${wy} Q${round(bl + wh * 0.2)} ${round(wy + (hy - wy) * 0.35)} ${bl} ${hy} L${br} ${hy} Q${round(br - wh * 0.2)} ${round(wy + (hy - wy) * 0.35)} ${r} ${wy} Z`; break;
    case 'hobble': d = `M${l} ${wy} Q${l - 4} ${(wy + hy) / 2} ${bl} ${hy} L${br} ${hy} Q${r + 4} ${(wy + hy) / 2} ${r} ${wy} Z`; break;
    case 'bustle':
      d = `M${l} ${wy} L${bl} ${hy} L${br} ${hy} L${r} ${wy} Z`;
      // The bustle stands out behind, seen past the hip; the overskirt draped up over it.
      extra = P(`M${r - 1} ${wy} Q${r + 22} ${wy + 2} ${r + 15} ${wy + 24} Q${br + 8} ${wy + 36} ${br + 1} ${hy} L${br - 7} ${hy} Z`, dk(c, 0.08)) + P(`M${l} ${wy + 1} Q60 ${wy + 26} ${r + 6} ${wy + 6} L${r + 4} ${wy + 16} Q60 ${wy + 38} ${l + 1} ${wy + 14} Z`, lt(c, 0.12)) + L(`M${l + 3} ${wy + 10} Q60 ${wy + 28} ${r + 3} ${wy + 10}`, '#000', 0.5, 0.3);
      break;
    default: d = `M${l} ${wy} L${bl} ${hy} L${br} ${hy} L${r} ${wy} Z`;
  }
  // The bustle's back first, so the front of the skirt lies over it.
  let out = (k.shape === 'bustle' ? extra.slice(0, extra.indexOf('/>') + 2) : '') + P(d, fill) + (k.shape === 'bustle' ? extra.slice(extra.indexOf('/>') + 2) : '');
  const at = (f) => ({ yy: wy + (hy - wy) * f, half: wt + (wh - wt) * f });
  if (k.flounces) for (let i = 1; i <= k.flounces; i++) { const { yy, half } = at(i / (k.flounces + 1)); out += L(`M${round(60 - half)} ${round(yy)} Q60 ${round(yy + 3)} ${round(60 + half)} ${round(yy)}`, '#000', 0.6, 0.3); }
  if (k.tiers) for (const f of [0.35, 0.65]) { const { yy, half } = at(f); out += P(`M${round(60 - half)} ${round(yy)} Q60 ${round(yy + 3)} ${round(60 + half)} ${round(yy)} L${round(60 + half + 1)} ${round(yy + 2.4)} Q60 ${round(yy + 5.4)} ${round(60 - half - 1)} ${round(yy + 2.4)} Z`, lt(c, 0.3)); }
  if (k.pleats) out += [-0.6, -0.3, 0, 0.3, 0.6].map((f) => L(`M${round(60 + wt * f)} ${wy + 3} L${round(60 + wh * f)} ${hy - 1}`, '#000', 0.5, 0.28)).join('');
  if (k.border) out += F(`M${bl} ${hy - 5} L${br} ${hy - 5} L${br} ${hy} L${bl} ${hy} Z`, k.border);
  if (k.lace) out += L(`M${bl + 1} ${hy - 2} L${br - 1} ${hy - 2}`, '#d8d0c8', 1.6, 0.9);
  if (k.pinafore) out += P(`M49.6 ${k.wy} L70.4 ${k.wy} L72 88 L48 88 Z`, fill) + L('M50.4 52 L46 45.6 M69.6 52 L74 45.6', c, 2.2, 1);
  if (k.mod) out += `<circle cx="60" cy="${wy - 18}" r="7" fill="#f6f6f2"/><circle cx="60" cy="${wy - 18}" r="4.4" fill="${dk(c, 0.5)}"/>`;
  return out;
}

/** The garment on the torso: a jacket or shirt to the hip, a bodice to the waist, a coat to the knee, a robe to the ankle. */
function torsoPath(t, skirt) {
  const sh = t.broad ? 3 : t.square ? 2 : 0;
  const lS = 40 - sh; const rS = 80 + sh;
  if (t.agbada) return `M40 46 Q60 40 80 46 Q96 56 104 104 L82 110 L83 ${t.agbada} L37 ${t.agbada} L38 110 L16 104 Q24 56 40 46 Z`;
  if (t.toga) return `M41 58 Q46 54 50 46 Q62 40 80 46 Q91 48 92 56 L93 96 L83 104 L86 ${t.long} L34 ${t.long} L37 104 L38 66 Z`;
  if (t.cape) return `M45 37 Q60 30 75 37 Q86 44 90 100 L88 ${t.long} L32 ${t.long} L30 100 Q34 44 45 37 Z`;
  if (t.robe) {
    if (t.kimono) return `M40 46 Q60 40 80 46 L80.6 104 L81.6 ${t.long} L38.4 ${t.long} L39.4 104 Z`;
    const w = round(Math.min(26, 23 + (t.long - 104) * 0.08));
    return `M40 46 Q60 40 80 46 L83 104 L${60 + w} ${t.long} L${60 - w} ${t.long} L37 104 Z`;
  }
  if (t.fitted) return `M40 46 Q60 40 80 46 L75 84 L78.6 102 L77.6 ${t.long} L42.4 ${t.long} L41.4 102 L45 84 Z`;
  if (t.jeogori) return `M40 46 Q60 40 80 46 L79 ${t.fit} Q60 ${t.fit + 4} 41 ${t.fit} Z`;
  if (t.fit && skirt) {
    const wt = t.straight ? 20 : skirt.pinafore ? 15 : skirt.wt ?? 15;
    if (t.straight || t.fit >= 100) return `M40 46 Q60 40 80 46 L80 ${t.fit} L40 ${t.fit} Z`;
    return `M${lS} 46 Q60 40 ${rS} 46 L${60 + wt + 1} ${t.fit} L${60 - wt - 1} ${t.fit} Z`;
  }
  const hem = t.long ?? 106;
  if (hem > 106) return `M${lS} 46 Q60 40 ${rS} 46 L82 106 L${round(84 + (hem - 106) * 0.08)} ${hem} L${round(36 - (hem - 106) * 0.08)} ${hem} L38 106 Z`;
  if (t.crop) return `M${lS} 46 Q60 40 ${rS} 46 L80 ${t.fit ?? 74} L40 ${t.fit ?? 74} Z`;
  return `M${lS} 46 Q60 40 ${rS} 46 L${t.baggy ? 84 : 82} ${hem} L${t.baggy ? 36 : 38} ${hem} Z`;
}

/* ------------------------------------------------------------------ necklines */
function neckSvg(plan, c, skin) {
  const shirt = plan.shirt ?? '#f4f1ea';
  const [tieC, tieStripe] = String(plan.tie ?? '#1a1a1a').split(':');
  const tie = (top = 46, bottom = 66) => P(`M58.8 ${top} L61.2 ${top} L62.2 ${bottom - 3} L60 ${bottom} L57.8 ${bottom - 3} Z`, tieC) + P('M58.4 44 L61.6 44 L61.2 47 L58.8 47 Z', dk(tieC, 0.2)) + (tieStripe ? L('M58.4 52 L61.8 50 M58.2 57 L62 55 M58.2 62 L61.6 60', '#f6f6f2', 0.7, 0.8) : '');
  const lapels = (col) => both(`M54 43 L60 62 L${plan.top.wide ? 53 : 56} 74 L${plan.top.wide ? 44 : 47.6} 50 Z`, col);
  const shirtV = (to = 60) => F(`M54.4 43.6 L60 ${to} L65.6 43.6 Z`, shirt);
  switch (plan.neck) {
    case 'collar': case 'polo': return both('M54 43.4 L60 48.4 L57.4 51 L52.8 45.4 Z', plan.neck === 'polo' ? c : lt(c, 0.08)) + L('M60 48.6 V60', '#000', 0.5, 0.3) + `<circle cx="60" cy="52" r=".7" fill="${dk(c, 0.3)}"/><circle cx="60" cy="57" r=".7" fill="${dk(c, 0.3)}"/>`;
    case 'collarless': return L('M53.6 44.2 Q60 47 66.4 44.2', '#000', 0.6, 0.4) + L('M60 46.6 V58', '#000', 0.5, 0.3) + '<circle cx="60" cy="48" r=".7" fill="#d8d0c0"/>';
    case 'kerchief': return P('M53 43 Q60 49 67 43 L66 46.4 Q60 51.6 54 46.4 Z', '#a0301c') + P('M58 48 L62 48 L60.6 54 L59.4 54 Z', '#a0301c');
    case 'cravat': return (plan.vest ? F('M54 44 L66 44 L66 72 L54 72 Z', plan.vest) : '') + lapels(dk(c, 0.18)) + P('M52.8 38.6 L67.2 38.6 L67 46 Q60 49 53 46 Z', '#f6f4ee') + P('M55.6 46 L60 48.4 L64.4 46 L64 51 L60 48.8 L56 51 Z', '#f6f4ee');
    case 'stock': return (plan.vest ? F('M54 44 L66 44 L66 72 L54 72 Z', plan.vest) : '') + lapels(dk(c, 0.18)) + P('M53.4 39 L66.6 39 L66.4 45.6 Q60 47.6 53.6 45.6 Z', '#151515') + both('M54 39.4 L53 35.6 L56 38.8 Z', '#f6f4ee');
    case 'bootlace': return shirtV(60) + L('M59.4 46 L58.6 62 M60.6 46 L61.4 62', '#111', 0.6, 1) + lapels(plan.top.velvet ? '#151515' : dk(c, 0.18));
    case 'lapelsTie': case 'lapelsOpen': case 'lapelsBlouse': return `${plan.vest && plan.vest !== c ? F('M54 44 L66 44 L66 74 L54 74 Z', plan.vest) : ''}${shirtV(plan.neck === 'lapelsBlouse' ? 56 : 60)}${plan.neck === 'lapelsTie' ? tie() : plan.neck === 'lapelsOpen' ? F('M57.6 44 L60 49 L62.4 44 Z', skin) : ''}${lapels(dk(c, 0.18))}`;
    case 'collarTie': return both('M54 43.4 L60 48 L57.2 50.6 L52.8 45.4 Z', shirt === c ? lt(c, 0.1) : shirt) + tie(48, 68);
    case 'crew': return L('M53.6 43.8 Q60 48.4 66.4 43.8', '#000', 0.8, 0.4);
    case 'hood': return P('M44.8 48 Q45 38.6 60 39 Q75 38.6 75.2 48 Q68 44.2 60 45.4 Q52 44.2 44.8 48 Z', dk(c, 0.15)) + L('M57.4 46 L57 60 M62.6 46 L63 60', '#f6f6f2', 0.6, 0.9);
    case 'zip': return R(53.6, 40.6, 12.8, 5.4, dk(c, 0.1), SK) + L('M60 41 V104', '#c8c8c8', 0.7, 0.9);
    case 'wideCollar': return F('M55 44 L60 55 L65 44 Z', skin) + both('M54.6 43.4 L60 52 L53 60 L47.4 47.6 Z', lt(c, 0.1));
    case 'open': return F('M55 44 L60 54 L65 44 Z', skin);
    case 'scoop': return F('M49.6 45.4 Q60 57 70.4 45.4 Z', skin);
    case 'scoopHigh': return F('M53 44.2 Q60 49.4 67 44.2 Z', skin);
    case 'dropNeck': return F('M50 45.4 Q60 60 70 45.4 Z', skin);
    case 'vNeck': return F('M53 44.4 L60 58 L67 44.4 Z', skin);
    case 'vNeckWhite': return F('M53 44.4 L60 60 L67 44.4 Z', '#f6f4ee') + L('M55 48 L60 57 L65 48', '#d8d0c0', 0.6, 0.9);
    case 'slip': return F('M43.6 46 Q60 41 76.4 46 L75 56 Q60 60 45 56 Z', skin) + L('M47 56 L46 46 M73 56 L74 46', c, 0.8, 1);
    case 'collarWhite': case 'peterPan': return P('M51.6 44 Q52.6 50.4 60 48.8 Q67.4 50.4 68.4 44 Q60 47 51.6 44 Z', '#f8f6f0');
    case 'collarWhiteOpen': return shirtV(58) + both('M54 43.4 L60 49 L56.8 51 L52.6 45.4 Z', '#f8f6f0');
    case 'highCollar': return R(54.4, 37.2, 11.2, 8, ['#f6f4ee', '#e8e2d2'].includes(plan.top.c) ? '#f6f4ee' : c, SK) + L('M54.6 40 H65.4', '#d8d0c8', 0.5, 0.8);
    case 'bertha': return F('M42 46.4 Q60 53 78 46.4 L78 47.8 Q60 55.4 42 47.8 Z', skin) + P('M40 48 Q60 57 80 48 L80.6 54.6 Q60 65 39.4 54.6 Z', lt(c, 0.18));
    case 'standCollar': case 'mandarin': case 'thobe': return R(53.6, 40, 12.8, 5.4, dk(c, 0.12), SK) + (plan.neck === 'mandarin' ? L('M60 45.4 Q66 47 72 52', '#000', 0.6, 0.4) : L('M60 45.4 V72', '#000', 0.5, 0.35) + [50, 56, 62].map((y) => `<circle cx="60" cy="${y}" r=".7" fill="${dk(c, 0.3)}"/>`).join(''));
    case 'maoCollar': return both('M53.4 40.6 L60 44.6 L60 47 L52.6 44.4 Z', dk(c, 0.12)) + L('M60 46 V104', '#000', 0.5, 0.35);
    case 'sideCollar': return R(53.6, 40.4, 12.8, 5, dk(c, 0.1), SK) + L('M56 45 V62', '#000', 0.6, 0.5) + L('M53.8 41.6 H66.2', '#a01c1c', 0.8, 0.8) + [49, 54, 59].map((y) => `<circle cx="56" cy="${y}" r=".7" fill="#d8c8a0"/>`).join('');
    case 'kimonoV': return P('M53.2 43.4 L56 43 L61.4 56.4 L59.4 58 Z', '#f6f6f2') + P('M64 43 L66.8 43.4 L55.4 80 L53 78.4 Z', dk(c, 0.08)) + L('M66.6 43.6 L55.2 79.6', '#f6f6f2', 0.9, 0.9);
    case 'hanbok': return P('M53.2 43.4 L56 43 L61 53.4 L59 55 Z', '#f6f6f2') + P('M64.4 43 L67 43.6 L57.4 60 L55.2 59 Z', '#f6f6f2');
    case 'placket': return L('M60 45 V96', '#000', 0.5, 0.35) + [52, 60, 68, 76].map((y) => `<circle cx="60" cy="${y}" r=".7" fill="${dk(c, 0.35)}"/>`).join('');
    case 'embroidered': return L('M51.8 44.4 Q60 53 68.2 44.4', '#e3b23c', 1.8, 0.95) + L('M60 52.6 V66', '#e3b23c', 1.4, 0.9);
    case 'panuelo': return F('M39.6 47.4 Q60 41.6 80.4 47.4 L60 76 Z', '#f8f6f0', ' fill-opacity=".85"') + F('M53 44.4 Q60 49 67 44.4 Z', skin);
    case 'collarBarong': return both('M54 43.4 L60 47.6 L57.6 50 L52.8 45.4 Z', '#f4eedc');
    case 'sailor': case 'sailorScarf': {
      const col = ['#1f2a4a', '#1a2238'].includes(c) ? '#f6f6f2' : '#1f2a4a';
      const stripe = col === '#f6f6f2' ? '#1f2a4a' : '#f6f6f2';
      return F('M55 44 L60 58 L65 44 Z', skin) + both('M54.4 43.2 L60 60 L52 66 L42 50 L44 46.4 Z', col) + bothL('M44 49 L52.4 63 M45.2 47.4 L53.6 61.2', stripe, 0.6, 0.95) + P('M57 58 L63 58 L61.2 66 L60 70 L58.8 66 Z', plan.neck === 'sailorScarf' ? '#a01c1c' : '#151515');
    }
    case 'pioneerScarf': return P('M53 43.6 Q60 50 67 43.6 L64 46.6 L61 56 L60 60 L59 56 L56 46.6 Z', '#2a5aa8') + `<circle cx="60" cy="49" r="1.6" fill="#2a5aa8"${SK}/>`;
    default: return '';
  }
}

/* ------------------------------------------------------------------ overlays */
function extrasSvg(plan, c, defs) {
  let out = '';
  for (const e of plan.extras) {
    const [kind, a, b] = e.split(':');
    switch (kind) {
      case 'smocking': out += L('M48 56 L50 58 L52 56 L54 58 L56 56 L58 58 L60 56 L62 58 L64 56 L66 58 L68 56 L70 58 L72 56 M48 61 L50 63 L52 61 L54 63 L56 61 L58 63 L60 61 L62 63 L64 61 L66 63 L68 61 L70 63 L72 61', dk(c, 0.35), 0.5, 0.7); break;
      case 'watchChain': out += L('M55 70 Q58 74 63 70', '#d4a017', 0.6, 1); break;
      case 'beads': out += L('M52.4 46.6 Q60 60 67.6 46.6', '#f6f4ee', 1.4, 0.9) + L('M54 46.6 Q60 66 66 46.6', '#e3b23c', 1, 0.8); break;
      case 'fringe': out += bothL('M29.4 60 L26.6 61 M29.2 66 L26.4 67 M29 72 L26.2 73 M28.9 78 L26 79', dk(c, 0.3), 0.6, 0.8); break;
      case 'shellPanel': out += F('M40 60 L60 76 L80 60 L80 70 L60 86 L40 70 Z', plan.top.c2 ?? '#f6f6f2', ' fill-opacity=".9"'); break;
      case 'braces': out += L('M56 46 L55 60 M64 46 L65 60', '#a01c1c', 1, 0.9); break;
      case 'pouch': out += P('M48 86 L72 86 L74 100 L46 100 Z', dk(c, 0.08)); break;
      case 'apron': out += P('M46.4 84 L73.6 84 L76 132 L44 132 Z', a ?? '#efe9dc') + L('M46.4 84.4 H73.6', dk(a ?? '#efe9dc', 0.2), 1.2, 0.9); break;
      case 'apronBib': out += P('M50 54 L70 54 L71 86 L74 124 L46 124 L49 86 Z', a) + L('M50 54 L45 46 M70 54 L75 46', a, 1.6, 1); break;
      case 'pinafore': out += P('M49 54 L71 54 L72 90 L76 126 L44 126 L48 90 Z', '#f8f6f0') + both('M49 54 Q44 52 42 47 L47 46 Q49 50 51 54 Z', '#f8f6f0'); break;
      case 'shawl': out += P('M38.4 47 Q60 40 81.6 47 L84 60 L60 80 L36 60 Z', a) + L('M38 60 L60 79 L82 60', lt(a, 0.3), 0.6, 0.7); break;
      case 'netela': out += P('M38.4 47 Q60 40 81.6 47 L84 66 Q60 74 36 66 Z', '#f8f8f4') + L('M36.4 64 Q60 72 83.6 64', a, 1.6, 0.9); break;
      case 'dupatta': out += P('M39.6 48 Q60 66 80.4 48 L82 56 Q60 76 38 56 Z', a, ' fill-opacity=".92"') + P('M80 48 L84 52 L86 100 L82 100 Z', a, ' fill-opacity=".92"'); break;
      case 'pallu': out += P('M70 104 L80.6 96 L49 43.6 L41 47.6 Z', a) + L('M80.6 96 L49 43.6', b, 2.2, 1) + L('M70 104 L41 47.6', b, 1, 0.7) + L('M56 104 L56 150 M60 104 L60 150 M64 104 L64 150', dk(a, 0.3), 0.5, 0.35); break;
      case 'sash': out += R(44, 82, 32, 6, a, SK) + P('M68 88 L72 100 L66 98 Z', a); break;
      case 'belt': { const yy = plan.top.long > 106 ? 88 : plan.top.fit && plan.top.fit < 100 ? plan.top.fit - 3 : 84; out += R(44.6, yy, 30.8, 3, a, SK) + R(58.4, yy - 0.4, 3.2, 3.8, '#c8a040'); break; }
      case 'girdle': out += L('M48 86 Q60 88 72 86 M70 86 L71 98', '#e3b23c', 0.9, 1); break;
      case 'obi': out += R(39.6, 76, 40.8, 14, a, SK) + R(39.6, 81.4, 40.8, 2.4, dk(a, 0.3)); break;
      case 'haori': out += both('M40 46 Q50 42 56 43.4 L56 104 L38.6 104 Z', dk(c, 0.2)) + L('M57 64 L63 64', '#f6f6f2', 0.8, 0.9); break;
      case 'goreum': out += P('M62 56 L70 57 L69 60 Z', a) + P('M63 57 L66 74 L63.6 74 Z', a) + P('M64 57 L70 71 L67.6 72 Z', a); break;
      case 'pin': out += `<circle cx="70" cy="56" r="1.6" fill="${a}"/>`; break;
      case 'brooch': out += `<circle cx="60" cy="52" r="1.5" fill="#d4a017"${SK}/><circle cx="60" cy="60" r="1.2" fill="#d4a017"/>`; break;
      case 'sampin': out += P('M40 100 L80 100 L80 128 L40 128 Z', a) + L('M40 106 H80', lt(a, 0.4), 0.6, 0.6); break;
      case 'embroideryV': out += L('M54 48 L60 70 L66 48 M52 54 L58 76 M68 54 L62 76', '#c8bc98', 0.6, 0.9); break;
      case 'embroidery': out += L('M60 66 V100', a, 1.4, 0.8) + L('M50 104 Q60 108 70 104', a, 1.2, 0.6); break;
      case 'stripesV': out += L('M46 50 L42 150 M52 46 L50 150 M60 46 V150 M68 46 L70 150 M74 50 L78 150', a, 1.4, 0.7); break;
      case 'pleats': out += L('M48 50 L42 152 M54 46 L52 152 M60 46 V152 M66 46 L68 152 M72 50 L78 152', '#000', 0.4, 0.2); break;
      case 'pockets4': out += both('M44.6 56 L54 56 L54 64 L44.6 64 Z', dk(c, 0.08)) + both('M44 84 L55 84 L55 96 L44 96 Z', dk(c, 0.08)); break;
      case 'buttons5': case 'brass5': out += [52, 62, 72, 82, 92].map((y) => `<circle cx="60" cy="${y}" r="${kind === 'brass5' ? 1.3 : 0.9}" fill="${kind === 'brass5' ? '#d4a017' : dk(c, 0.4)}"/>`).join(''); break;
      case 'buttons2': out += [54, 62, 70, 78].map((y) => `<circle cx="55" cy="${y}" r="1" fill="#d4a017"/><circle cx="65" cy="${y}" r="1" fill="#d4a017"/>`).join(''); break;
      case 'frogs': out += [52, 58, 64].map((y) => L(`M${round(60 + (y - 46) * 0.7)} ${y} h3`, '#e3b23c', 0.8, 0.9)).join(''); break;
      case 'slit': out += L('M77 118 L77.6 138', '#000', 0.6, 0.5); break;
      case 'kasuri': case 'floral': { const [id, def] = patternDef(kind, c, kind === 'floral' ? lt(c, 0.5) : '#f6f6f2'); defs.add(def); out += F(torsoPath(plan.top, plan.skirt), `url(#${id})`, ' opacity=".55"'); break; }
      case 'wax': { const [id, def] = patternDef('wax', c, a); defs.add(def); out += F(torsoPath(plan.top, plan.skirt), `url(#${id})`, ' opacity=".6"'); break; }
      case 'jambiya': out += R(44, 86, 32, 4, '#5a3a1a', SK) + P('M58.6 88 L61.4 88 Q64 96 61 102 L59 101 Q61 95 58.6 88 Z', '#c8a040'); break;
      case 'tzitzit': out += L('M40 104 L39.6 116 M41.4 104 L41.4 117 M78.6 104 L78.6 117 M80 104 L80.4 116', '#f6f6f2', 0.6, 1); break;
      case 'sarape': out += P('M42 46 Q52 42 58 44 L84 96 L80 104 L40 56 Z', '#a01c1c') + L('M44 50 L80 98 M47 48 L82 94 M50 46 L84 90', '#e3b23c', 1.1, 0.9) + L('M41.4 53 L79 102', '#1f3a5a', 1.2, 0.9); break;
      case 'poncho': out += P('M40.6 45.6 Q60 38.4 79.4 45.6 L90 104 L60 116 L30 104 Z', a) + L('M33 96 L60 107 L87 96 M35 88 L60 99 L85 88', '#f6f4ee', 1.3, 0.9) + L('M34.6 92 L60 103 L85.4 92', '#e3b23c', 1, 0.9) + F('M55 43 Q60 46 65 43 L63 48 Q60 49.6 57 48 Z', dk(a, 0.3)); break;
      case 'cardigan': out += both('M40 46 Q50 42 55.4 43.6 L56.6 106 L38 106 Z', a) + both(ARM, a) + [60, 70, 80, 90].map((y) => `<circle cx="55.4" cy="${y}" r=".9" fill="${dk(a, 0.4)}"/>`).join(''); break;
      case 'bigShoulders': out += both('M40.6 45.8 Q30 43 27 52 L34 53 Z', dk(c, 0.1)); break;
      case 'crest': out += P('M66 56 L72 56 L72 62 Q69 65 66 62 Z', '#e3b23c'); break;
      case 'nameTag': out += R(64, 56, 8, 2.6, '#f6f6f2', SK); break;
      case 'pioneerTie': out += P('M53 43.6 Q60 50 67 43.6 L64 46.6 L61 56 L60 60 L59 56 L56 46.6 Z', '#c0281c'); break;
      case 'arrows': out += [[48, 62], [68, 78], [50, 92], [50, 120], [66, 134]].map(([x, y]) => L(`M${x} ${y + 4} L${x} ${y} M${x - 2} ${y + 2} L${x} ${y} L${x + 2} ${y + 2}`, '#1a1a1a', 0.7, 0.9)).join(''); break;
      case 'number': out += R(64, 56, 10, 4.4, '#f6f6f2', SK) + L('M65.4 58.2 H72.6', '#1a1a1a', 0.8, 0.7); break;
      case 'sleevesRolled': out += bothF('M29 76 L40 76 L40 80 L29 80 Z', dk(c, 0.15)); break;
      case 'poppers': out += [60, 70, 80, 90, 100].map((y) => `<circle cx="60" cy="${y}" r=".8" fill="#f6f6f2"/>`).join(''); break;
      default: break;
    }
  }
  return out;
}

function jacketSvg(j) {
  if (!j) return '';
  const c = j.c;
  switch (j.kind) {
    case 'leather': return both('M40 46 Q50 42 56 43.6 L58 106 L38 106 Z', c) + both(ARM, c) + both('M54.6 43.4 L58 56 L50 62 L47 48 Z', dk(c, 0.2)) + L('M44 74 L46 96', '#c8c8c8', 0.6, 0.7);
    case 'parka': return P('M40 46 Q60 40 80 46 L83 106 L84 118 L36 118 L37 106 Z', c) + both(ARM, c) + P('M45 47 Q45 39 60 39.4 Q75 39 75 47 Q68 44 60 45.6 Q52 44 45 47 Z', '#c8b890') + L('M60 46 V118', '#000', 0.6, 0.35) + both('M44 90 L54 90 L54 100 L44 100 Z', dk(c, 0.1));
    case 'bomber': return both('M40 46 Q50 42 57 43.6 L58 100 L39 100 Z', c) + both(ARM, c) + R(39, 100, 42, 6, dk(c, 0.3)) + R(53.6, 41, 12.8, 4, dk(c, 0.3));
    case 'puffer': return P('M39 46 Q60 39 81 46 L84 108 L36 108 Z', c) + both('M40.6 45.8 Q30 46 27.6 52.6 L27 93 L40.4 93 L40.4 52 Z', c) + L('M37.4 60 H82.6 M37 72 H83 M36.6 84 H83.4 M36.4 96 H83.6 M27.4 62 H40 M27.2 74 H40 M27 86 H40 M80 62 H92.6 M80 74 H92.8 M80 86 H93', '#000', 0.6, 0.3) + R(53, 39.6, 14, 6, dk(c, 0.1), SK) + L('M60 46 V108', '#c8c8c8', 0.6, 0.7);
    case 'nehru': return both('M40.6 46.4 Q50 42.6 57 43.6 L58.6 112 L39 112 Z', c) + R(53.6, 40.2, 12.8, 5, dk(c, 0.15), SK) + [54, 64, 74, 84, 94].map((y) => `<circle cx="59.6" cy="${y}" r=".9" fill="#d4a017"/>`).join('');
    case 'magua': return P('M40 46 Q60 40 80 46 L82 94 L38 94 Z', c) + both('M40.6 45.8 Q30 46 27 52 L25.6 86 L40.2 86 L40.4 52 Z', c) + [52, 62, 72, 82].map((y) => L(`M58 ${y} H62`, '#e3b23c', 0.8, 0.9)).join('');
    case 'openJacket': return both('M40 46 Q50 42 56 43.6 L57 108 L38 108 Z', c) + both(ARM, c) + both('M54 43 L57 60 L49 64 L47 48 Z', dk(c, 0.2));
    default: return '';
  }
}

/** The chadri's face panel: the whole face covered, a mesh over the eyes. */
const faceCover = (c) => P('M48.4 25 Q49 18.2 60 17.8 Q71 18.2 71.6 25 L72 41.6 Q60 45.6 48 41.6 Z', c) + R(53.4, 27.6, 13.2, 5.6, dk(c, 0.25)) + L('M54.6 27.8 V33 M56.8 27.8 V33 M59 27.8 V33 M61.2 27.8 V33 M63.4 27.8 V33 M65.6 27.8 V33 M53.6 30.4 H66.4', lt(c, 0.35), 0.4, 0.8) + L('M52 36 L51 42 M56 36.6 L55.6 43.4 M60 37 V44 M64 36.6 L64.4 43.4 M68 36 L69 42', dk(c, 0.3), 0.5, 0.5);

/* ------------------------------------------------------------------ the figure */
/** A child's height and head size as fractions of an adult's. */
const GROW = [[0, 0.34, 0.6], [1, 0.42, 0.64], [2, 0.48, 0.68], [4, 0.57, 0.73], [6, 0.65, 0.78], [8, 0.72, 0.82], [10, 0.79, 0.86], [12, 0.86, 0.9], [14, 0.93, 0.95], [16, 0.98, 0.98], [18, 1, 1]];
export function growth(age) {
  if (!(age < 18)) return { h: 1, hs: 1 };
  const a = Math.max(0, age);
  const i = GROW.findIndex(([g]) => g > a);
  const [a0, h0, s0] = GROW[i - 1];
  const [a1, h1, s1] = GROW[i];
  const t = (a - a0) / (a1 - a0);
  return { h: h0 + (h1 - h0) * t, hs: s0 + (s1 - s0) * t };
}

/** The dress for this life now: the class, how smart, the occasion (a school uniform on school days, prison clothes inside). */
export function dressFor(state, { occasion = null, y = yearNow(state), cc = state.character.countryId ?? 'US' } = {}) {
  const c = state.character;
  const age = c.age ?? 30;
  let cls = 'middle';
  try { cls = state.dressTier ?? classNow(state); } catch { cls = 'middle'; }
  let smart = 50;
  try { smart = state.dressDay ? smartness(state) : 50; } catch { smart = 50; }
  const tier = smart < 20 ? 'rags' : cls === 'lowerMiddle' ? 'middle' : cls;
  const female = c.gender === 'female';
  const k = state.k12;
  const schooling = k && !k.done && !k.dropout && !k.expelled && !state.schooling?.unschooled;
  const catholic = ['catholic', 'tradCatholic'].includes(state.community?.upbringing) || k?.type === 'religious';
  const district = y >= 1994 && k?.type !== 'private' && ((state.world?.seed ?? 0) >>> 0) % 7 === 0;
  const school = age >= 5 && age < 18 && (schooling || state.npcSchool) ? schoolUniformKind(cc, y, female, { catholic, district }) : null;
  const occ = occasion ?? (state.legal?.incarceration ? 'prison' : school ? 'school' : smart >= 80 ? 'best' : 'everyday');
  return dressPlan({ y, cc, female, age, tier, occasion: occ, key: `${c.firstName}${c.lastName}${c.birthYear}`, trad: faithTradition(state), school });
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The full figure, dressed. */
export function civilianSvg(state, { occasion = null, small = false, y = yearNow(state), cc = state.character.countryId ?? 'US', plan: given = null, portrait = false } = {}) {
  const age = state.character.age ?? 30;
  const plan = given ?? dressFor(state, { occasion, y, cc });
  const wearer = figureLook(state, { y, cc, regulated: null, hatOn: Boolean(plan.hat), cloth: plan.top.c, veil: plan.veil });
  const skin = wearer.skin;
  // Rags: the colours faded, a patch or two, a frayed hem.
  const fade = plan.rags ? (col) => (col?.startsWith('#') ? mix(col, '#7a7468', 0.35) : col) : (col) => col;
  const defs = new Set();
  const top = { ...plan.top, c: fade(plan.top.c) };
  let topFill = top.c;
  const topPat = top.pattern === 'check' ? ['check', dk(top.c, 0.45)] : top.stripes ? ['stripesH', top.stripes] : top.kente ? ['kente', '#e3b23c'] : null;
  if (topPat) { const [id, def] = patternDef(topPat[0], top.c, topPat[1]); defs.add(def); topFill = `url(#${id})`; }
  const { h, hs } = growth(age);
  const kid = h < 1;
  // A portrait of a grown person shows nothing below the chest: leave out what the crop cuts off.
  const upper = portrait && h >= 0.9;
  const sleeves = plan.sleeves ?? 'long';
  const noArms = top.cape || top.agbada;
  const gloves = plan.extras.includes('gloves');
  const handsSvg = noArms ? '' : `<circle cx="34" cy="96.6" r="4.7" fill="${gloves ? '#f6f4ee' : skin}"${gloves ? SK : ''}/><circle cx="86" cy="96.6" r="4.7" fill="${gloves ? '#f6f4ee' : skin}"${gloves ? SK : ''}/>`;
  const wideSleeve = ['wide', 'kimono', 'furisode', 'pagoda', 'bell'].includes(sleeves);
  const armSkin = (BARE_ARM.has(sleeves) || top.toga) && !noArms ? bothF(ARM, skin) : '';
  const sleeveSvg = noArms || sleeves === 'none' ? '' : top.toga ? P(mirror(ARM), topFill) : both(sleevePath(sleeves, top.broad ? 3 : top.square ? 2 : 0), top.sheer ? top.c : topFill, top.sheer ? ' fill-opacity=".85"' : '') + (sleeves === 'pagoda' ? bothF('M24 84 Q30 92 39.4 88 L39.6 92 Q30 96 25 89 Z', '#f6f4ee') : '');
  const legs = upper ? '' : legsSvg(plan.legs ?? { kind: 'trousers' }, skin, wearer.hosiery, fade);
  const shoes = upper ? '' : shoesSvg(plan.shoes, skin);
  const skirt = plan.skirt && !(upper && plan.skirt.wy > 70) ? skirtSvg(plan.skirt, fade, defs) : '';
  const tails = top.tails ? both('M40 86 L46 88 L47 132 L42 131 Z', dk(top.c, 0.05)) : '';
  const hood = top.hood ? P('M44 46 Q60 38 76 46 L70 60 L60 66 L50 60 Z', dk(top.c, 0.12)) : '';
  // A midriff under a short blouse (the choli), and the undershirt under a sheer barong.
  const under = top.crop ? F('M40 70 L80 70 L80 96 L40 96 Z', skin) : top.sheer ? P(torsoPath({ ...top, sheer: false }, plan.skirt), '#fbfaf6') : '';
  const torso = P(torsoPath(top, plan.skirt), topFill, top.sheer ? ' fill-opacity=".8"' : '');
  const slits = top.slits ? bothF(`M${top.fitted ? 41.6 : 38.8} 104 L${top.fitted ? 45 : 43} 104 L${top.fitted ? 43.4 : 40.6} ${top.long} L${top.fitted ? 41.2 : 37} ${top.long} Z`, fade(plan.legs?.c ?? '#f6f6f2')) : '';
  const coatLine = top.long > 110 && !top.robe && !top.fitted && !top.cape ? L(`M60 ${top.open ? 46 : 96} V${top.long}`, '#000', 0.6, 0.35) : '';
  const quilt = top.quilt ? L('M40 58 H80 M39.6 70 H80.4 M39.4 82 H80.6 M39 94 H81', '#000', 0.6, 0.3) : '';
  const opened = top.open && !top.robe ? (top.under ? F('M55.4 46 L64.6 46 L65 106 L55 106 Z', top.under) : '') + both('M54 43 L57.4 60 L50 64 L47.4 48 Z', dk(top.c, 0.18)) : '';
  const buttons = top.db ? [64, 74, 84].map((yy) => `<circle cx="55.6" cy="${yy}" r="1.1" fill="${dk(top.c, 0.5)}"/><circle cx="64.4" cy="${yy}" r="1.1" fill="${dk(top.c, 0.5)}"/>`).join('') : ['lapelsTie', 'lapelsOpen', 'bootlace', 'cravat', 'stock'].includes(plan.neck) && !top.open ? [78, 88, 98].map((yy) => `<circle cx="60" cy="${yy}" r="1.1" fill="${dk(top.c, 0.5)}"/>`).join('') : '';
  const neck = neckSvg(plan, top.c, skin);
  const extras = extrasSvg(plan, top.c, defs);
  const jacket = jacketSvg(plan.jacket ? { ...plan.jacket, c: fade(plan.jacket.c) } : null);
  const patchLegs = ['trousers', 'breeches'].includes(plan.legs?.kind) ? R(48, 124, 7, 7, dk(fade(plan.legs.c ?? '#444'), 0.3), SK) : '';
  const fray = plan.skirt ? `M${60 - plan.skirt.wh + 2} ${plan.skirt.hy - 1} l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2` : 'M40 105 l2 -2 l2 2 l2 -2 l2 2 l2 -2';
  const patches = plan.rags ? `${R(46, 66, 7, 6, dk(top.c, 0.3), SK)}${L('M46.6 66.6 L52.4 71.4', '#000', 0.4, 0.4)}${patchLegs}${L(fray, '#000', 0.5, 0.45)}` : '';
  const cane = plan.extras.includes('cane') ? L('M87 98 L91 157', '#5a3a1a', 1.8, 1) + L('M84.4 97 Q87 94.6 88.6 98', '#5a3a1a', 1.8, 1) : '';
  // The head: hair, face and beard, a veil or a dastar; then the hat (none over a veil, a head-tie or a dastar).
  const covered = ['hijab', 'headwrap'].includes(wearer.style) || wearer.turban;
  const headPallu = plan.extras.find((e) => e.startsWith('headPallu:'));
  const hat = covered ? '' : headPallu ? P('M45.6 36 Q43.6 13.6 60 13 Q76.4 13.6 74.4 36 L72 32 Q71 20.4 60 20 Q49 20.4 48 32 Z', headPallu.split(':')[1]) : hatSvg(plan.hat);
  const turban = wearer.turban ? `<g transform="translate(0 -9)">${wearer.turban}</g>` : '';
  const kidHead = kid ? ` transform="translate(60 44) scale(${round(hs / h)}) translate(-60 -44)"` : '';
  const head = `<g data-hair="${wearer.style}" data-beard="${wearer.beard}"${wearer.headLocal ? ` transform="${wearer.headLocal}"` : ''}>${wearer.back}<circle cx="60" cy="30" r="11" fill="${skin}"/>${wearer.front}<circle cx="56" cy="31" r="1.1" fill="#2a1d14"/><circle cx="64" cy="31" r="1.1" fill="#2a1d14"/><path d="M57 35.5 Q60 37.3 63 35.5" stroke="${wearer.mouth}" stroke-width=".9" fill="none" stroke-linecap="round"/>${wearer.face}${turban}${hat}${plan.faceCover && plan.veil ? faceCover(plan.veil) : ''}${plan.overHead ?? ''}</g>`;
  const neckSkin = top.cape ? '' : `<rect x="54" y="36" width="12" height="8" fill="${skin}"/>`;
  const order = `${hood}${tails}${legs}${shoes}${skirt}${armSkin}${under}${torso}${slits}${coatLine}${quilt}${wearer.belly(top.c)}${wideSleeve ? '' : handsSvg}${sleeveSvg}${wideSleeve ? handsSvg : ''}${neckSkin}${opened}${neck}${buttons}${extras}${jacket}${patches}${cane}${plan.overBody ?? ''}<g${kidHead}>${head}</g>`;
  const body = `<g data-build="${wearer.build}"${wearer.outer ? ` transform="${wearer.outer}"` : ''}>${order}</g>`;
  const grown = kid ? `<g transform="translate(60 158) scale(${round(h)}) translate(-60 -158)">${body}</g>` : body;
  return `<svg class="civilian-svg" viewBox="0 0 120 160" width="${small ? 75 : 150}" height="${small ? 100 : 200}" role="img" aria-label="${esc(plan.name || 'Your clothes')}" data-dress="${plan.id}">${defs.size ? `<defs>${[...defs].join('')}</defs>` : ''}${grown}</svg>`;
}

/** The head-and-shoulders crop of a figure (the avatar's frame), for a child too. */
export function cropBox(state) {
  const { h, hs } = growth(state.character.age ?? 30);
  let dy = 0;
  try { dy = headShift(state); } catch { dy = 0; }
  const hcBody = 44 - (14 - dy) * (hs / h);
  const centre = 158 - (158 - hcBody) * h;
  const s = 58 * hs;
  return [round(60 - s / 2), round(centre - 27 * hs), round(s), round(s)];
}
const crop = (svg, state) => svg.replace(/class="civilian-svg" viewBox="0 0 120 160" width="\d+" height="\d+"/, `class="civilian-svg avatar-figure-svg" viewBox="${cropBox(state).join(' ')}" width="100%" height="100%"`);

/* ------------------------------------------------------------------ memo */
const MEMO = new Map();
const MEMO_MAX = 600;
const BLOBS = new Map();
function memo(key, make) {
  if (MEMO.has(key)) return MEMO.get(key);
  const v = make();
  if (MEMO.size >= MEMO_MAX) {
    const old = MEMO.keys().next().value;
    MEMO.delete(old);
    if (BLOBS.has(old)) { try { URL.revokeObjectURL(BLOBS.get(old)); } catch { /* gone */ } BLOBS.delete(old); }
  }
  MEMO.set(key, v);
  return v;
}
/**
 * The image's address: in the browser a blob: URL made once per portrait (the page's HTML carries a
 * short link, and the decoded image is reused on every redraw); elsewhere a data: URI.
 */
function imageUrl(key, svg) {
  if (typeof URL?.createObjectURL === 'function' && typeof Blob === 'function' && typeof document !== 'undefined') {
    try { const u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); BLOBS.set(key, u); return u; } catch { /* fall through */ }
  }
  // A light data URI: single quotes inside, and only the characters a URI can't carry escaped.
  return `data:image/svg+xml,${svg.replace(/"/g, "'").replace(/\s+/g, ' ').replace(/[%#<>&{}]/g, (ch) => encodeURIComponent(ch))}`;
}
export const portraitCacheSize = () => MEMO.size;

/** Your head and shoulders, in your own clothes now (the avatar). */
export function civilianPortrait(state) {
  const c = state.character;
  const y = yearNow(state);
  let plan;
  try { plan = dressFor(state, { y }); } catch { return ''; }
  const key = `you|${c.firstName}|${c.lastName}|${c.birthYear}|${c.age}|${c.gender}|${c.skinTone}|${c.countryId}|${y}|${plan.id}|${plan.name}|${plan.rags ? 1 : 0}|${c.appearance ? JSON.stringify(c.appearance) : ''}|${state.community?.faith?.traditionId ?? state.community?.upbringing ?? ''}|${state.health?.lifestyle?.bmi ?? ''}|${state.people?.expecting ? 1 : 0}|${(state.stats?.health ?? 80) >= 40 ? 1 : 0}|${state.stats?.fitness < 30 ? 1 : 0}`;
  return memo(key, () => { try { return crop(civilianSvg(state, { y, plan, portrait: true }), state); } catch { return ''; } });
}

const hashId = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const HOUSEHOLD = ['mother', 'father', 'sibling', 'child', 'spouse', 'partner', 'fiance', 'grandparent', 'grandchild', 'aunt', 'uncle', 'cousin', 'stepchild'];
const ELDER_KIN = ['mother', 'father', 'sibling', 'grandparent', 'aunt', 'uncle', 'cousin'];
/** A stand-in life for someone you know, so their figure can be drawn: their looks, faith and place, and their class. */
export function npcState(state, p, { y, age }) {
  const c = state.character;
  const cc = p.livesIn ?? c.countryId ?? 'US';
  const kin = HOUSEHOLD.includes(p.relation);
  const born = ELDER_KIN.includes(p.relation) ? birthCountry(state) : p.countryId ?? cc;
  let trad = kin ? state.community?.faith?.traditionId ?? state.community?.upbringing ?? null : null;
  if (!kin) { try { trad = upbringing(new Random(hashId(`${p.id}:faith`)), cc); } catch { trad = null; } }
  // Class: your household's for your family and partner; their own means for the rest (in today's dollars).
  let cls = 'middle';
  try { cls = classNow(state); } catch { cls = 'middle'; }
  if (!kin || (['child', 'sibling'].includes(p.relation) && age >= 25)) cls = (p.wealth ?? 0) > 3e6 ? 'upper' : (p.income ?? 0) >= 70000 ? 'middle' : (p.income ?? 0) > 0 || p.job ? 'lowerMiddle' : (kin ? cls : 'working');
  const partner = ['spouse', 'partner', 'fiance'].includes(p.relation);
  let appearance = null;
  try { appearance = npcAppearance(state, p); } catch { appearance = null; }
  return {
    character: { firstName: p.firstName, lastName: p.lastName ?? c.lastName, birthYear: y - age, age, gender: p.gender, countryId: cc, skinTone: personTone(state, p), appearance, alive: true },
    migration: { birthCountry: born },
    community: trad ? { faith: { traditionId: trad } } : {},
    stats: { health: p.health ?? 80, fitness: 55 },
    people: { expecting: partner && p.gender === 'female' && c.gender !== 'female' ? state.people?.expecting ?? null : null },
    health: {},
    dressTier: cls,
    npcSchool: age >= 5 && age < 18 && !p.dropout,
    world: state.world,
    era: state.era,
  };
}

/**
 * Someone in your life as a small portrait: an <img> of the head and shoulders, so a long list costs
 * one element each and the browser decodes only what scrolls into view. `y` and `age`: when and how
 * old to draw them (the dead as they were at the end). '' when it can't be drawn.
 */
export function personPortrait(state, p, { y = yearNow(state), age = null, cls = 'person-fig' } = {}) {
  if (!p || !p.firstName) return '';
  const ag = age ?? (state.character.age + (p.ageOffset ?? 0));
  if (!Number.isFinite(ag) || ag < 0) return '';
  const key = `p|${p.id}|${p.firstName}|${p.gender}|${ag}|${y}|${p.livesIn ?? ''}|${p.skinTone ?? ''}|${p.relation}|${p.income ?? 0}|${state.character.countryId}|${state.character.lastName}|${['spouse', 'partner', 'fiance'].includes(p.relation) && state.people?.expecting ? 1 : 0}|${cls}`;
  return memo(key, () => {
    try {
      const s = npcState(state, p, { y, age: ag });
      const svg = crop(civilianSvg(s, { y, cc: s.character.countryId, portrait: true }), s).replace('width="100%" height="100%"', 'width="64" height="64"').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      const url = imageUrl(key, svg.replace(/ (role|aria-label|data-[a-z-]+)="[^"]*"/g, ''));
      return `<img class="${cls}" src="${url}" width="32" height="32" alt="" loading="lazy" decoding="async">`;
    } catch { return ''; }
  });
}
