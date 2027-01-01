/**
 * The person inside the drawn uniform (ui/Uniform.js): skin, hair, beard, headwear and the shape
 * of the body, from the traits in people/Appearance.js and the day's fashions and regulations.
 *
 *   figureLook(state, { y, cc, regulated, branch, hatOn })
 *     skin, mouth      the face's and hands' colours (a shade within the emoji tone, with its undertone)
 *     back, front      hair behind the face and over it (or a hijab, which covers the hair)
 *     face             beard and moustache, eyebrows, the lines of age
 *     turban           a Sikh's dastar where worn in place of the cap (in the cap's frame), or null
 *     outer            the body's transform (build and height), or '' when average
 *     headLocal, hatLocal  the head's and cap's transforms inside the body's: the head keeps its size
 *     belly(coat)      a heavy figure's belly or a pregnancy, in the coat's cloth
 *     dy               how far the head sits below the usual (a short figure, a stoop)
 *   veil             a colour: cover the hair in it (the dress calls for it: a chador, an abaya)
 *   regulated: 'military' | 'navy' | 'police' | 'fire' | 'work' (a work uniform) | null (own clothes)
 *
 * Coordinates are the figure's 120×160 box: the head a circle of radius 11 at (60, 30); the cap
 * frame is drawn 9 higher (translate(0 -9)).
 */
import { appearanceOf, bodyOf, faithGroup, faithTradition, HAIR_COLOURS } from '../modules/people/Appearance.js';
import { skinToneOf } from '../modules/people/SkinTone.js';
import { birthCountry } from '../modules/people/Ancestry.js';

/* ------------------------------------------------------------------ skin */
/** A neutral ramp from very light to very dark; the emoji tone picks the stretch, the shade the point on it. */
const RAMP = ['#fae7d8', '#f1d3b6', '#e2b993', '#cc9d72', '#b07f55', '#93653f', '#774e2f', '#5d3a22', '#452a18', '#2f1c10'];
const UNDER = { cool: [1.03, 0.96, 0.99], neutral: [1, 1, 1], warm: [1.01, 1, 0.88], olive: [0.95, 0.98, 0.84] };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
export function skinHex(tone = 3, shade = 0, undertone = 'neutral') {
  // Tone 1 covers ramp 0–2, tone 5 ramp 7–9; the shade moves within (and a little past) the stretch.
  const p = Math.max(0, Math.min(RAMP.length - 1, (tone - 1) * 1.8 + 0.9 + shade * 0.95));
  const i = Math.min(RAMP.length - 2, Math.floor(p));
  const base = rgb(mix(RAMP[i], RAMP[i + 1], p - i));
  const u = UNDER[undertone] ?? UNDER.neutral;
  // The undertone shows less in the darkest skin.
  const k = 1 - Math.max(0, p - 6) / 6;
  return hex(base.map((v, j) => v * (1 + (u[j] - 1) * k)));
}

/* ------------------------------------------------------------------ hair colour */
export function hairHex(a, age) {
  const base = HAIR_COLOURS[a.hair] ?? HAIR_COLOURS.darkBrown;
  const t = Math.max(0, Math.min(1, (age - a.greyAt) / 26));
  if (t <= 0) return base;
  // Salt and pepper first, then white.
  return t < 0.6 ? mix(base, '#9d9a96', t / 0.6) : mix('#9d9a96', '#e6e4e0', (t - 0.6) / 0.4);
}

/* ------------------------------------------------------------------ hair shapes */
const P = (d, c, extra = '') => `<path d="${d}" fill="${c}"${extra}/>`;
const line = (d, c, w = 0.5, o = 0.45) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round"/>`;
const dark = (c) => mix(c, '#000000', 0.45);
const light = (c) => mix(c, '#ffffff', 0.25);
/** Small curls along the hairline, for curly and coily hair. */
const curls = (c, pts, r = 1.1) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="${dark(c)}" opacity=".5"/>`).join('');
const HAIRLINE = [[50.2, 26], [52.6, 22.8], [56, 20.8], [60, 20.2], [64, 20.8], [67.4, 22.8], [69.8, 26]];

const SHORT = 'M49.2 29.5 Q48.6 20.4 60 19.4 Q71.4 20.4 70.8 29.5 L69.6 27.6 Q68.8 23.4 60 23 Q51.2 23.4 50.4 27.6 Z';
const CREW = 'M49.6 27.6 Q49.4 20.6 60 19.8 Q70.6 20.6 70.4 27.6 L69.8 26 Q68.6 22.4 60 22 Q51.4 22.4 50.2 26 Z';
const SIDEPART = 'M49.2 29.5 Q48.2 19.8 57.4 19 Q71.8 19.2 70.8 29.5 L69.6 27 Q68.4 22.8 57 22.4 Q51.2 23.6 50.4 27.6 Z';
const CENTRE_LONG = 'M48.4 35 Q47.4 19.8 60 19.2 Q72.6 19.8 71.6 35 L70.2 37 Q70.2 25.4 60.6 23.8 L60 20.6 L59.4 23.8 Q49.8 25.4 49.8 37 Z';
const SWEPT = 'M48.6 31 Q48 21 60 19.6 Q72 21 71.4 31 L70 34 Q69.6 26 60 25.2 Q50.4 26 50 34 Z';

/**
 * Hair falling to `e` (the jaw is at 41, the shoulders at 46): two locks either side of the neck,
 * tapering to rounded ends, so the collar and the chest stay clear.
 */
const falls = (e, w = 0) => `M${48 - w} 27 Q49 19.4 60 18.8 Q71 19.4 ${72 + w} 27 Q${74.4 + w} ${(27 + e) / 2 + 3} ${73.6 + w} ${e - 2} Q${72 + w / 2} ${e} 69.4 ${e} Q67 ${e} 66.6 ${e - 3} L65.8 40 L54.2 40 L53.4 ${e - 3} Q53 ${e} 50.6 ${e} Q${48 - w / 2} ${e} ${46.4 - w} ${e - 2} Q${45.6 - w} ${(27 + e) / 2 + 3} ${48 - w} 27 Z`;

/** Men's styles: [back, front]. */
const MEN = {
  short: (c) => ['', P(SHORT, c)],
  crew: (c) => ['', P(CREW, c)],
  buzz: (c) => ['', P(CREW, c, ' fill-opacity=".55"')],
  sidePart: (c) => ['', P(SIDEPART, c) + line('M56.8 19.4 L55.6 22.6', dark(c), 0.6, 0.6)],
  slick: (c) => ['', P(SIDEPART, c) + line('M53 21.6 Q60 19.8 68 22', light(c), 0.7, 0.55)],
  tousled: (c) => ['', P(SHORT, c) + P('M50 25 Q52 19.6 55 22 Q57 18.4 60.4 21.4 Q63.6 18.2 65.6 21.8 Q68.6 19.6 70 25 Q65 22.6 60 23 Q55 22.6 50 25 Z', c)],
  pompadour: (c) => ['', P(SHORT, c) + P('M50 25 Q49.6 14.2 60 13.6 Q70.6 14 70.2 22.4 Q64.4 18.6 56 20.6 Q51.8 22 50 25 Z', c) + line('M53 18.4 Q60 14.8 67.6 17.6', light(c), 0.6, 0.5)],
  mop: (c) => ['', P('M48.8 31 Q47.8 19 60 18.6 Q72.2 19 71.2 31 L70.2 30 Q69.6 26.8 66 27.4 L54 27.4 Q50.4 26.8 49.8 30 Z', c)],
  long: (c) => [P(falls(45), c), P(CENTRE_LONG, c)],
  // Business in front, party at the back: the long hair falls behind the shoulders, either side of the neck.
  mullet: (c) => [P('M50.4 31 Q49.4 45.6 53.2 47.6 L54.2 47.6 L54.2 38.4 Q51.8 36 51.6 31 Z', c) + P('M69.6 31 Q70.6 45.6 66.8 47.6 L65.8 47.6 L65.8 38.4 Q68.2 36 68.4 31 Z', c), P(SHORT, c)],
  curtains: (c) => ['', P('M49 31 Q48.4 19.6 60 19.2 Q71.6 19.6 71 31 L69.8 29 Q68.4 23 61.2 26.6 L60 22.6 L58.8 26.6 Q51.6 23 50.2 29 Z', c)],
  spiky: (c) => ['', P(CREW, c) + P('M50.6 24 L51.6 18.4 L54 21.4 L55.8 16.8 L58 20.4 L60.4 16 L62.4 20.4 L64.6 17 L66.2 21.2 L68.6 18.6 L69.4 24 Z', c)],
  undercut: (c) => ['', P(CREW, c, ' fill-opacity=".45"') + P('M50.6 25.4 Q50 16.2 60 15.8 Q70.6 16.2 69.8 24.4 L68.2 22.6 Q62 20.2 52.2 23.6 Z', c)],
  shortCoily: (c) => ['', P(CREW, c) + curls(c, HAIRLINE, 0.9)],
  fade: (c) => ['', P(CREW, c, ' fill-opacity=".6"') + P('M51.6 24 Q51.6 19.4 60 19 Q68.4 19.4 68.4 24 Q60 21.6 51.6 24 Z', c) + curls(c, [[53, 21.6], [57, 19.8], [61, 19.6], [65, 20.4], [67.6, 22.6]], 0.8)],
  highTop: (c) => [P('M49.8 24 L49.8 10.6 Q50 8 53 8 L67 8 Q70 8 70.2 10.6 L70.2 24 Z', c), P(CREW, c) + curls(c, [[52, 10], [56, 9.2], [60, 9], [64, 9.2], [68, 10]], 0.9)],
  afro: (c) => [`<circle cx="60" cy="25" r="15.4" fill="${c}"/>${curls(c, Array.from({ length: 15 }, (_, i) => { const t = Math.PI * (0.92 + i * 0.083); return [+(60 + 15.2 * Math.cos(t)).toFixed(2), +(25 + 15.2 * Math.sin(t)).toFixed(2)]; }), 1.2)}`, P(SHORT, c) + curls(c, HAIRLINE)],
  locs: (c) => [[[47.4, 0], [49.8, 1.6], [52.2, 2.8], [67.8, 2.8], [70.2, 1.6], [72.6, 0]].map(([x, d]) => line(`M${x} 24 Q${x < 60 ? x - 1.6 : x + 1.6} 38 ${x < 60 ? x - 0.6 : x + 0.6} ${50 - d}`, c, 2.3, 1) + line(`M${x + 0.4} 28 V${47 - d}`, light(c), 0.4, 0.35)).join(''), P(SHORT, c) + [52, 56, 60, 64, 68].map((x) => line(`M${x} 20.6 V${x === 60 ? 23 : 24.4}`, dark(c), 0.7, 0.5)).join('')],
  cornrows: (c) => ['', P(CREW, c) + [52.4, 55.6, 58.8, 62, 65.2, 68.2].map((x) => line(`M${x} ${x < 55 || x > 66 ? 23.6 : 21} Q${x + (x < 60 ? -0.6 : 0.6)} ${x < 55 || x > 66 ? 21.4 : 20} ${x} 19.6`, dark(c), 0.6, 0.55)).join('')],
  // The queue (China under the Qing, to 1911): the forehead shaved, the rest grown and plaited.
  queue: (c) => [line('M66 36 Q71.6 46 70.6 66', c, 3, 1) + [40, 45, 50, 55, 60].map((yy) => line(`M68.8 ${yy} L71.2 ${yy + 1.8}`, dark(c), 0.5, 0.6)).join('') + `<path d="M69.2 66 L72 66 L71.8 70 L69.4 70 Z" fill="#1a1a1a"/>`, P('M51.2 23.4 Q60 18.2 68.8 23.4 Q60 20.8 51.2 23.4 Z', c) + P('M49.2 29.5 Q49 25 50.6 23.6 L51.4 24.6 Q50.6 27 50.6 30 Z', c) + P('M70.8 29.5 Q71 25 69.4 23.6 L68.6 24.6 Q69.4 27 69.4 30 Z', c)],
  // The chonmage (Japan, to 1871) and the sangtu (Korea, to 1895): the topknot.
  topknot: (c) => [`<rect x="58.4" y="12.4" width="3.2" height="8.6" rx="1.5" fill="${c}"/>`, P('M49.2 29.5 Q48.6 22 52 20.6 L53.4 22.4 Q50.8 24.6 50.6 29.6 Z', c) + P('M70.8 29.5 Q71.4 22 68 20.6 L66.6 22.4 Q69.2 24.6 69.4 29.6 Z', c)],
  receding: (c) => ['', P('M49.2 29.5 Q48.6 21.4 52.8 20.2 Q56.4 22.6 60 21.8 Q63.6 22.6 67.2 20.2 Q71.4 21.4 70.8 29.5 L69.6 27.6 Q69.2 24.4 66.6 24 Q60 24.8 53.4 24 Q50.8 24.4 50.4 27.6 Z', c)],
  thinning: (c) => ['', P(SHORT, c, ' fill-opacity=".38"') + P('M49.2 29.5 Q48.8 24 51 22.4 L53 23.6 Q51 25.6 50.6 29.6 Z M70.8 29.5 Q71.2 24 69 22.4 L67 23.6 Q69 25.6 69.4 29.6 Z', c)],
  // A baby's first hair: a few wisps.
  baby: (c) => ['', line('M55 20.6 Q57 18.4 59 20 M59.6 19.6 Q61.4 17.6 63.4 19.8 M63.6 20.4 Q65.6 19.4 66.6 21.4', c, 0.8, 0.9)],
  horseshoe: (c) => ['', P('M48.8 31 Q48.4 25 50.6 23.4 L51.6 24.6 Q50.6 27 50.8 31 Z M71.2 31 Q71.6 25 69.4 23.4 L68.4 24.6 Q69.4 27 69.2 31 Z', c)],
};

/** Women's styles: [back, front]. */
const LOW_BUN = (c) => `<ellipse cx="60" cy="33" rx="12.6" ry="7.5" fill="${c}"/>`;
const WOMEN = {
  bunLow: (c) => [LOW_BUN(c), P(SWEPT, c)],
  ponytail: (c) => [P('M68 24 Q77 27 74 41 Q71 35 67.5 31 Z', c), P(SWEPT, c)],
  topBun: (c) => [`<circle cx="60" cy="15.6" r="5.2" fill="${c}"/>`, P(SWEPT, c)],
  centrePart: (c) => [LOW_BUN(c), P(CENTRE_LONG, c)],
  ringlets: (c) => [LOW_BUN(c), P(CENTRE_LONG, c) + [33.6, 37, 40.4].map((yy) => `<circle cx="48.2" cy="${yy}" r="1.9" fill="${c}"/><circle cx="71.8" cy="${yy}" r="1.9" fill="${c}"/>`).join('')],
  gibson: (c) => [`<ellipse cx="60" cy="22" rx="14" ry="9"/>`.replace('/>', ` fill="${c}"/>`) + `<circle cx="60" cy="12.6" r="4" fill="${c}"/>`, P('M48.2 30 Q46.4 16.6 60 15.4 Q73.6 16.6 71.8 30 L70.4 28 Q69 23.4 60 23 Q51 23.4 49.6 28 Z', c) + line('M52 19.6 Q60 16.2 68 19.6', dark(c), 0.5, 0.4)],
  bob: (c) => [P('M47.8 24 Q46.4 38 48.6 39.6 L71.4 39.6 Q73.6 38 72.2 24 Z', c), P('M48.2 39 Q46.8 19.4 60 18.8 Q73.2 19.4 71.8 39 L70.2 39 L70 28 Q69.6 26 66 25.6 L54 25.6 Q50.4 26 50 28 L49.8 39 Z', c)],
  waves: (c) => [P('M47.8 26 Q45.4 42 49.6 46.4 Q53.8 44.4 55 41 L65 41 Q66.2 44.4 70.4 46.4 Q74.6 42 72.2 26 Z', c), P('M48.6 32 Q48 20.4 60 19.6 Q72 20.4 71.4 32 L70 33 Q69.6 26 60 25 Q50.4 26 50 33 Z', c) + `<circle cx="53.4" cy="20.8" r="3.6" fill="${c}"/><circle cx="66.6" cy="20.8" r="3.6" fill="${c}"/>` + line('M51 20 Q53.4 18.2 55.8 20 M64.2 20 Q66.6 18.2 69 20', dark(c), 0.5, 0.5)],
  setCurls: (c) => ['', P('M48.8 31 Q48.2 20.6 60 19.6 Q71.8 20.6 71.2 31 L70 29.6 Q69.4 25 60 24.6 Q50.6 25 50 29.6 Z', c) + curls(c, [[49.2, 29], [49.4, 25.4], [51.4, 22], [54.6, 19.8], [58.2, 18.8], [61.8, 18.8], [65.4, 19.8], [68.6, 22], [70.6, 25.4], [70.8, 29]], 2)],
  beehive: (c) => [`<ellipse cx="60" cy="15.6" rx="12" ry="10.6" fill="${c}"/>`, P('M48.6 33 Q47.2 12 60 10.4 Q72.8 12 71.4 33 L70 31 Q69.6 24 60 24 Q50.4 24 50 31 Z', c) + line('M50 16 Q60 11.4 70 16', light(c), 0.6, 0.4)],
  pixie: (c) => ['', P('M49 31 Q48 19.6 58 19 Q72 19.4 71 30 L69.8 28 Q67.6 23 56 23.6 Q52 25.8 51.4 28.6 L50.6 32 Z', c)],
  longStraight: (c) => [P(falls(57), c), P(CENTRE_LONG, c)],
  feathered: (c) => [P(falls(50, 1.2), c), P('M48.4 35 Q46.8 18.8 60 18.4 Q73.2 18.8 71.6 35 Q69.2 31 68.8 26.4 Q64.4 23.4 60 24.6 Q55.6 23.4 51.2 26.4 Q50.8 31 48.4 35 Z', c) + line('M49.6 30 Q52 27 55 26.4 M70.4 30 Q68 27 65 26.4', light(c), 0.6, 0.5)],
  // Big and curly round the top and down to the shoulders, but open at the neck: the chin is never framed like a hood.
  perm: (c) => [P('M43.6 30 Q43 14 60 12.6 Q77 14 76.4 30 Q77 42 72.6 47 L66.4 46.4 L66 39 Q60 41.2 54 39 L53.6 46.4 L47.4 47 Q43 42 43.6 30 Z', c) + curls(c, [[44.6, 26], [44.4, 34], [45.6, 42], [48.4, 46], [71.6, 46], [74.4, 42], [75.6, 34], [75.4, 26], [71, 16.6], [60, 13.6], [49, 16.6]], 2.4), P(SHORT, c) + curls(c, HAIRLINE, 1.6)],
  rachel: (c) => [P(falls(47, 0.6), c) + line('M48.6 44 L50.4 41 M71.4 44 L69.6 41', dark(c), 0.5, 0.4), P('M48.4 35 Q47.4 19.4 57 18.8 Q72.6 19.2 71.6 35 L70.2 36 Q70 25.6 57.2 23.6 Q50 26.2 49.8 36 Z', c)],
  afro: MEN.afro,
  puff: (c) => [`<circle cx="60" cy="15.4" r="6.4" fill="${c}"/>${curls(c, [[56, 11], [60, 9.6], [64, 11]], 1.2)}`, P(SWEPT, c) + curls(c, HAIRLINE, 0.9)],
  braids: (c) => [P(falls(57), c) + [48, 50, 52, 68, 70, 72].map((x) => line(`M${x} 34 V54`, dark(c), 0.6, 0.55)).join(''), P(CENTRE_LONG, c) + [51, 54, 66, 69].map((x) => line(`M${x} ${x < 60 ? 24.6 : 24.6} L${x < 60 ? x - 1 : x + 1} 34`, dark(c), 0.5, 0.45)).join('')],
  locs: (c) => MEN.locs(c),
  baby: (c) => MEN.baby(c),
  // A girl's hair worn down, tied with a ribbon (children before the 1920s).
  ribbon: (c) => [P(falls(50), c), P(CENTRE_LONG, c) + '<path d="M64.6 19.6 L68.8 16.8 L69 21.6 Z M64.6 19.6 L67.6 23.8 L63.8 22.8 Z" fill="#c0392b"/>'],
  cornrowBun: (c) => [LOW_BUN(c), P(SWEPT, c) + [53, 56.5, 60, 63.5, 67].map((x) => line(`M${x} ${x === 60 ? 20 : 21} Q${x + (x < 60 ? 0.6 : x > 60 ? -0.6 : 0)} 23 ${x} 25.2`, dark(c), 0.55, 0.55)).join('')],
};

/* ------------------------------------------------------------------ headwear */
const hijab = (c) => [P('M46.6 30 Q45.6 14.8 60 14.2 Q74.4 14.8 73.4 30 Q74.4 41 69.6 47 L50.4 47 Q45.6 41 46.6 30 Z', c) + line('M50 44 Q60 48 70 44', dark(c), 0.6, 0.4),
  P('M48.6 31 Q48.2 18.8 60 18.2 Q71.8 18.8 71.4 31 L70.2 31 Q69.8 21.8 60 21.2 Q50.2 21.8 49.8 31 Z', c) + line('M50.4 29 Q50.6 22.6 60 21.8', light(c), 0.5, 0.4)];
/** The head-tie (the gele of West Africa; the head-wrap of the Caribbean and the American South). */
const headwrap = (c, c2) => P('M47 29 Q44.6 13 60 11.6 Q76.6 12 73 29 Q60 22.4 47 29 Z', c) + P('M60 12 Q70 4 76 12 Q70 11 64 16 Z', c2) + line('M48.6 24 Q60 17 71.6 24 M49 19 Q60 13 71 19', dark(c), 0.6, 0.5);
/** The dastar, in the cap's frame (9 above the head's). */
export const dastar = (c) => `<g data-headwear="dastar">${P('M46.6 36.4 Q44.6 20 60 16.8 Q75.4 20 73.4 36.4 Q66.4 32.6 60 34.4 Q53.6 32.6 46.6 36.4 Z', c)}${P('M60 34.4 L56.6 21 Q60 17.6 63.4 21 Z', dark(c), ' opacity=".35"')}${line('M47.6 30.6 Q54 24 63 21.6 M48.4 25.6 Q56 19.6 66.6 19.8 M72.4 30.6 Q66 25 58 24', dark(c), 0.7, 0.45)}</g>`;
const kippah = (c) => `<ellipse cx="60" cy="19.8" rx="5.4" ry="2" fill="${c}"/>`;
const peyot = (c) => line('M49.4 29 Q47.6 33 49.2 36 Q50.6 38.6 48.8 41 M70.6 29 Q72.4 33 70.8 36 Q69.4 38.6 71.2 41', c, 1.2, 1);

/* ------------------------------------------------------------------ beards */
const MOUSTACHE = 'M55.2 34.6 Q57.6 33 60 34 Q62.4 33 64.8 34.6 Q62.6 35.6 60 35 Q57.4 35.6 55.2 34.6 Z';
const BEARD = 'M49.4 30 Q49 41.4 55 43 Q60 44.8 65 43 Q71 41.4 70.6 30 L69.4 31 Q68.6 37.6 64 38.8 Q60 38.2 56 38.8 Q51.4 37.6 50.6 31 Z';
const FACIAL = {
  none: () => '',
  moustache: (c) => P(MOUSTACHE, c),
  toothbrush: (c) => P('M58 33.8 H62 V35.2 H58 Z', c),
  pencil: (c) => line('M56.4 34.4 Q60 33.4 63.6 34.4', c, 0.6, 1),
  handlebar: (c) => P(MOUSTACHE, c) + line('M55.4 34.6 Q53 34.8 52.8 32.8 M64.6 34.6 Q67 34.8 67.2 32.8', c, 0.8, 1),
  walrus: (c) => P('M54.2 36.2 Q54.6 32.6 60 33.4 Q65.4 32.6 65.8 36.2 Q63 35.2 60 35.4 Q57 35.2 54.2 36.2 Z', c),
  sideburns: (c) => P('M49.2 27 L51 27 L51.2 34 Q50 34.4 49.4 33.6 Z M70.8 27 L69 27 L68.8 34 Q70 34.4 70.6 33.6 Z', c),
  muttonChops: (c) => P('M49.4 28 Q49 38 53.6 40 Q56 39.2 55.6 36.4 Q52.2 35.4 51.2 28 Z M70.6 28 Q71 38 66.4 40 Q64 39.2 64.4 36.4 Q67.8 35.4 68.8 28 Z', c) + P(MOUSTACHE, c),
  chinCurtain: (c) => P(BEARD, c),
  fullBeard: (c) => P(BEARD, c) + P(MOUSTACHE, c),
  longBeard: (c) => P('M49.4 30 Q48.6 44 54 48 Q60 53 66 48 Q71.4 44 70.6 30 L69.4 31 Q68.6 37.6 64 38.8 Q60 38.2 56 38.8 Q51.4 37.6 50.6 31 Z', c) + P(MOUSTACHE, c) + line('M57 44 Q60 48 63 44', dark(c), 0.5, 0.4),
  goatee: (c) => P('M57.2 38.2 Q60 42.6 62.8 38.2 Q60 39.2 57.2 38.2 Z', c) + P(MOUSTACHE, c),
  stubble: (c) => P('M49.6 31 Q50 38.6 55 40.4 Q60 41.8 65 40.4 Q70 38.6 70.4 31 L69.4 31.6 Q68.6 37 64 38.4 Q60 38 56 38.4 Q51.4 37 50.6 31.6 Z', c, ' fill-opacity=".3"') + P(MOUSTACHE, c, ' fill-opacity=".4"'),
};

/* ------------------------------------------------------------------ choosing */
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
/** A steady roll in [0, 1) for this person and this question (a style kept through a decade). */
const roll = (key, what) => (hash(`${key}:${what}`) % 10007) / 10007;
const choose = (r, list) => list[Math.min(list.length - 1, Math.floor(r * list.length))];

const MUSLIM_LANDS = ['SA', 'IR', 'AF', 'YE', 'QA', 'KW', 'OM', 'AE', 'BH', 'JO', 'EG', 'PK', 'BD', 'MY', 'ID', 'SD', 'LY', 'IQ', 'SY', 'PS', 'MA', 'DZ', 'TN', 'TR', 'SN', 'ML', 'NE', 'SO', 'DJ', 'MV', 'BN', 'UZ', 'TJ', 'KG', 'KZ', 'TM', 'AZ', 'AL', 'XK', 'BA', 'LB', 'GM', 'GN', 'TD', 'MR'];
/** How many Muslim women covered their hair, by country and year. (Approximation: broad shares; mandatory where the law required it.) */
function hijabShare(cc, y, age) {
  if (cc === 'IR') return y >= 1981 ? 1 : y >= 1936 && y < 1941 ? 0 : y < 1936 ? 0.9 : y < 1979 ? 0.45 : 0.8;
  if (['SA', 'YE', 'AF'].includes(cc)) return cc === 'AF' && y >= 1960 && y < 1992 ? 0.6 : 1;
  if (['QA', 'KW', 'OM', 'AE', 'BH', 'LY', 'SD', 'PK', 'MV', 'BN'].includes(cc)) return 0.85;
  if (MUSLIM_LANDS.includes(cc)) {
    // The twentieth century's bare-headed decades in the cities, and the revival from the 1970s.
    if (y >= 1985) return 0.7;
    if (y >= 1925 && y < 1975) return age >= 50 ? 0.6 : 0.3;
    return 0.75;
  }
  return y >= 1980 ? 0.4 : y >= 1950 ? 0.15 : 0.5;
}
/** Where a uniform could be worn with a hijab or a dastar, and from when. (Approximation: the first national or leading forces to allow it.) */
const HIJAB_UNIFORM = { GB: 2001, CA: 2016, US: 2017, SE: 2006, AU: 2004, NZ: 2020, TR: 2016, ID: 2015, TN: 2011, IE: 2019, ZA: 2000, KE: 1990, NG: 2000 };
const DASTAR_UNIFORM = { IN: 1800, PK: 1800, GB: 1860, HK: 1865, SG: 1870, MY: 1870, KE: 1900, CA: 1990, US: 2016, AU: 2000, NZ: 2000, ZA: 1990 };
const allowed = (table, cc, y, muslimLand = false) => (muslimLand && MUSLIM_LANDS.includes(cc) && !(cc in table)) || (cc in table && y >= table[cc]);

function manStyle(a, { key, age, y, cc, born, regulated, hatOn, tex }) {
  const r = roll(key, `m${Math.floor(y / 10)}`);
  const coily = tex === 'coily';
  if (age < 2) return 'baby';
  if (age < 13 && !regulated) return coily ? 'shortCoily' : y >= 1964 && y < 1980 ? choose(r, ['mop', 'short']) : y >= 1990 && y < 2005 ? choose(r, ['short', 'curtains', 'spiky']) : tex === 'curly' ? 'tousled' : choose(r, ['short', 'sidePart']);
  // The queue under the Qing; the topknot in Japan to the Dampatsurei (1871) and Korea to 1895.
  if (['CN', 'HK', 'TW'].includes(born) && y < 1912 && age >= 14) return 'queue';
  if (born === 'JP' && y < 1872 && age >= 15) return 'topknot';
  if (born === 'KR' && y < 1896 && age >= 18) return 'topknot';
  const bald = a.baldAt != null && age >= a.baldAt ? Math.min(3, 1 + Math.floor((age - a.baldAt) / 9)) : 0;
  if (bald >= 3) return 'horseshoe';
  if (bald === 2) return 'thinning';
  if (bald === 1) return 'receding';
  if (regulated && regulated !== 'work') {
    if (coily) return y >= 1985 && r < 0.5 ? 'fade' : 'shortCoily';
    if (regulated === 'military' || regulated === 'navy') return y >= 1940 ? choose(r, ['crew', 'short', 'sidePart', 'buzz']) : choose(r, ['short', 'sidePart', 'slick']);
    return y >= 1920 && y < 1960 ? choose(r, ['slick', 'sidePart']) : choose(r, ['short', 'sidePart', 'crew']);
  }
  const old = age >= 50;
  let s;
  if (y < 1830) s = choose(r, ['tousled', 'short', 'sidePart']);
  else if (y < 1900) s = choose(r, ['sidePart', 'short', 'sidePart']);
  else if (y < 1920) s = choose(r, ['sidePart', 'short']);
  else if (y < 1946) s = choose(r, ['slick', 'sidePart', 'slick']);
  else if (y < 1964) s = old ? 'sidePart' : choose(r, ['pompadour', 'crew', 'sidePart', 'slick']);
  else if (y < 1970) s = old ? 'sidePart' : choose(r, ['mop', 'sidePart', 'short']);
  else if (y < 1980) s = old ? choose(r, ['sidePart', 'long']) : choose(r, ['long', 'long', 'sidePart', 'mop']);
  else if (y < 1990) s = old ? 'sidePart' : choose(r, ['mullet', 'short', 'sidePart', 'curtains']);
  else if (y < 2000) s = old ? 'short' : choose(r, ['curtains', 'short', 'spiky']);
  else if (y < 2010) s = old ? 'short' : choose(r, ['spiky', 'short', 'buzz']);
  else s = old ? 'short' : choose(r, ['undercut', 'short', 'sidePart', 'crew']);
  if (coily) {
    s = y >= 1965 && y < 1982 && !old ? choose(r, ['afro', 'afro', 'shortCoily'])
      : y >= 1986 && y < 1996 && !old ? choose(r, ['highTop', 'fade', 'shortCoily'])
        : y >= 1996 && y < 2010 && !old ? choose(r, ['cornrows', 'fade', 'shortCoily'])
          : y >= 2010 && !old ? choose(r, ['fade', 'locs', 'shortCoily']) : 'shortCoily';
    // Rastafari locks in Jamaica from the 1930s, widely worn from the 1970s.
    if (['JM', 'TT', 'BB', 'BS'].includes(cc) && y >= 1970 && roll(key, 'locs') < 0.25) s = 'locs';
  }
  if (tex === 'curly' && ['short', 'sidePart', 'slick'].includes(s) && y >= 1960) s = 'tousled';
  // Under a cap or a helmet nothing tall or long.
  if (hatOn && ['afro', 'highTop', 'pompadour', 'long', 'locs'].includes(s)) s = coily ? 'shortCoily' : 'short';
  if (regulated === 'work' && ['long', 'mullet', 'locs', 'afro', 'highTop'].includes(s)) s = coily ? 'shortCoily' : 'short';
  return s;
}

function womanStyle(a, { key, age, y, born, regulated, hatOn, tex }) {
  const r = roll(key, `w${Math.floor(y / 10)}`);
  const coily = tex === 'coily';
  if (age < 2) return 'baby';
  // Girls: hair down with a ribbon before the bob; then bobs, plaits and ponytails.
  if (age < 13 && !regulated) return coily ? choose(r, ['puff', 'braids', 'cornrowBun']) : y < 1920 ? 'ribbon' : y < 1945 ? choose(r, ['bob', 'bob', 'ribbon']) : choose(r, ['ponytail', 'bob', 'longStraight', 'ponytail']);
  if (regulated) {
    // Pinned up off the collar, whatever the decade: braids and cornrows allowed in the American forces from 2014.
    if (coily && y >= 2014 && r < 0.5) return 'cornrowBun';
    return y >= 1970 && r < 0.2 && regulated !== 'work' ? 'pixie' : 'bunLow';
  }
  const old = age >= 60;
  let s;
  if (['CN', 'HK', 'TW', 'KR'].includes(born) && y < 1912) s = born === 'KR' ? 'centrePart' : 'bunLow';
  else if (born === 'JP' && y < 1890) s = 'gibson';
  else if (y < 1835) s = choose(r, ['ringlets', 'centrePart']);
  else if (y < 1870) s = choose(r, ['centrePart', 'ringlets', 'centrePart']);
  else if (y < 1895) s = choose(r, ['centrePart', 'topBun']);
  else if (y < 1920) s = old ? 'topBun' : choose(r, ['gibson', 'gibson', 'topBun']);
  else if (y < 1935) s = old ? 'bunLow' : choose(r, ['bob', 'bob', 'waves']);
  else if (y < 1950) s = old ? 'setCurls' : choose(r, ['waves', 'waves', 'setCurls']);
  else if (y < 1959) s = old ? 'setCurls' : choose(r, ['setCurls', 'ponytail', 'bob']);
  else if (y < 1968) s = old ? 'setCurls' : choose(r, ['beehive', 'pixie', 'bob', 'beehive']);
  else if (y < 1980) s = old ? 'setCurls' : choose(r, y >= 1975 ? ['feathered', 'longStraight', 'feathered'] : ['longStraight', 'longStraight', 'pixie']);
  else if (y < 1990) s = old ? 'setCurls' : choose(r, ['perm', 'perm', 'feathered', 'bob']);
  else if (y < 2000) s = old ? 'bob' : choose(r, ['rachel', 'longStraight', 'bob']);
  else if (y < 2010) s = old ? 'bob' : choose(r, ['longStraight', 'ponytail', 'rachel']);
  else s = old ? choose(r, ['bob', 'pixie']) : choose(r, ['longStraight', 'topBun', 'bob', 'pixie']);
  if (coily) {
    // Pressed or relaxed straight through most of the century; natural styles from the late 1960s and again from the 2000s.
    if (y >= 1966 && y < 1982 && !old) s = choose(r, ['afro', 'afro', s]);
    else if (y >= 1990 && y < 2005 && !old) s = choose(r, ['braids', s]);
    else if (y >= 2005 && !old) s = choose(r, ['afro', 'braids', 'locs', 'puff']);
  }
  if (hatOn && ['afro', 'beehive', 'gibson', 'perm', 'topBun', 'puff'].includes(s)) s = coily ? 'puff' : 'bunLow';
  if (hatOn && s === 'puff') s = 'bunLow';
  return s;
}

function beardStyle(a, { key, age, y, born, regulated, branch, faith, cc }) {
  if (age < 18) return 'none';
  const sikh = faith === 'Sikh';
  if (sikh) return 'fullBeard';
  let k = a.beard + (faith === 'Muslim' ? 0.3 : 0) + (['orthodoxJewish', 'hasidic'].includes(faith) ? 1 : 0);
  if (['CN', 'JP', 'KR', 'TW', 'VN', 'TH', 'PH', 'ID', 'MY'].includes(born)) k -= 0.3;
  const r = roll(key, `b${Math.floor(y / 10)}`);
  if (regulated === 'military' || regulated === 'navy') {
    // The British Army's moustache, compulsory from 1860 to 1916; the navies' "full set"; beards out of
    // most armies from the First World War (the gas mask), the US Navy's allowed 1970–1984.
    if (regulated === 'navy' && (cc !== 'US' || y < 1917 || (y >= 1970 && y < 1985))) return k > 0.65 ? 'fullBeard' : 'none';
    if (['GB', 'IN', 'AU', 'NZ', 'CA', 'ZA'].includes(cc) && y >= 1860 && y < 1917) return k > 0.7 && y < 1900 ? 'walrus' : y >= 1890 && r < 0.4 ? 'handlebar' : 'moustache';
    if (y < 1900) return k > 0.85 ? 'fullBeard' : k > 0.35 ? choose(r, ['moustache', 'handlebar', 'walrus']) : 'none';
    if (y < 1917) return k > 0.4 ? choose(r, ['moustache', 'handlebar']) : 'none';
    if (MUSLIM_LANDS.includes(cc) && faith === 'Muslim' && k > 0.9) return 'fullBeard';
    return k > 0.62 ? (y >= 1930 && y < 1950 ? 'pencil' : 'moustache') : 'none';
  }
  if (regulated === 'police' || regulated === 'fire') {
    if (y < 1900) return k > 0.8 ? 'fullBeard' : k > 0.3 ? choose(r, ['moustache', 'walrus']) : 'none';
    if (y < 1920) return k > 0.35 ? choose(r, ['moustache', 'handlebar']) : 'none';
    // Firefighters clean-shaven where the breathing apparatus must seal (from the 1970s).
    if (regulated === 'fire' && y >= 1970) return k > 0.55 ? 'moustache' : 'none';
    if (y >= 1995 && k > 0.88) return 'fullBeard';
    return k > 0.58 ? 'moustache' : 'none';
  }
  if (['orthodoxJewish', 'hasidic'].includes(faith)) return age >= 30 ? 'longBeard' : 'fullBeard';
  let s = 'none';
  if (y < 1830) s = k > 0.5 ? 'sideburns' : 'none';
  else if (y < 1850) s = k > 0.75 ? 'chinCurtain' : k > 0.45 ? 'muttonChops' : k > 0.3 ? 'sideburns' : 'none';
  else if (y < 1880) s = k > 0.78 ? (age >= 45 ? 'longBeard' : 'fullBeard') : k > 0.55 ? 'fullBeard' : k > 0.4 ? 'muttonChops' : k > 0.25 ? 'moustache' : 'none';
  else if (y < 1915) s = k > 0.78 ? 'fullBeard' : k > 0.35 ? (age >= 45 ? 'walrus' : y >= 1890 && r < 0.5 ? 'handlebar' : 'moustache') : 'none';
  else if (y < 1930) s = k > 0.72 ? choose(r, ['moustache', 'toothbrush']) : 'none';
  else if (y < 1960) s = k > 0.8 ? (y < 1950 ? 'pencil' : 'moustache') : 'none';
  else if (y < 1970) s = k > 0.86 ? choose(r, ['goatee', 'fullBeard']) : k > 0.75 ? 'sideburns' : 'none';
  else if (y < 1990) s = k > 0.78 ? 'fullBeard' : k > 0.45 ? 'moustache' : 'none';
  else if (y < 2005) s = k > 0.8 ? 'goatee' : k > 0.7 ? 'fullBeard' : k > 0.6 ? 'stubble' : 'none';
  else s = k > 0.68 ? 'fullBeard' : k > 0.45 ? 'stubble' : 'none';
  if (regulated === 'work' && ['longBeard', 'chinCurtain'].includes(s)) s = 'fullBeard';
  if (age < 21 && !['none', 'moustache', 'stubble', 'sideburns'].includes(s)) s = 'stubble';
  return s;
}

/* ------------------------------------------------------------------ the body */
const BUILD_X = { slim: 0.9, average: 1, stocky: 1.1, heavy: 1.2 };
const HEIGHT_Y = { short: 0.94, average: 1, tall: 1.03 };
const n = (v) => Number(v.toFixed(4));
function shapeOf(state) {
  const body = bodyOf(state);
  const female = state.character.gender === 'female';
  const sx = n((BUILD_X[body.build] ?? 1) * (female ? 0.95 : 1));
  const sy = n((HEIGHT_Y[body.height] ?? 1) * (female ? 0.975 : 1));
  // Shorter figures stand on the same ground; a tall one grows both ways, so the cap stays in the frame.
  const ya = sy > 1 ? 92 : 158;
  const dy = n((40 - ya) * (sy - 1) + (body.stoop ? 2.2 : 0));
  return { ...body, sx, sy, dy, ya };
}
/** How far the head sits below the usual (for the portrait's crop). */
export const headShift = (state) => { try { return shapeOf(state).dy; } catch { return 0; } };

/* ------------------------------------------------------------------ the look */
const VEIL = ['#1d1d1f', '#2b3550', '#5a2a3a', '#3d4a3a', '#6a5a4a', '#e8e2d6', '#7a2a2a'];
const WRAP = [['#c0392b', '#f1c40f'], ['#1f6f8b', '#e67e22'], ['#6c3483', '#f4d03f'], ['#117a65', '#f5b041'], ['#d4ac0d', '#7b241c']];

export function figureLook(state, { y = 2000, cc = state.character.countryId ?? 'US', regulated = null, branch = null, hatOn = false, cloth = '#1d2540', veil = null } = {}) {
  const c = state.character;
  const a = appearanceOf(state);
  const age = c.age ?? 30;
  const female = c.gender === 'female';
  const key = `${c.firstName}${c.lastName}${c.birthYear}`;
  const born = birthCountry(state);
  const group = faithGroup(state);
  const trad = faithTradition(state);
  const faith = group === 'Sikh' ? 'Sikh' : group === 'Muslim' ? 'Muslim' : ['orthodoxJewish', 'hasidic'].includes(trad) ? trad : group;
  const tone = skinToneOf(state) ?? 2;
  const skin = skinHex(tone, a.shade, a.undertone);
  const hc = hairHex(a, age);
  const mouth = tone >= 5 ? '#8c4a3c' : tone >= 4 ? '#5e2e20' : '#7a3f2c';
  // The whites of the eyes (so the eyes read on every skin) and a catchlight.
  const eyes = `<ellipse cx="56" cy="31" rx="1.75" ry="1.2" fill="#f3eee6"/><ellipse cx="64" cy="31" rx="1.75" ry="1.2" fill="#f3eee6"/>`;
  const glint = '<circle cx="56.4" cy="30.6" r=".33" fill="#fff"/><circle cx="64.4" cy="30.6" r=".33" fill="#fff"/>';
  const ctx = { key, age, y, cc, born, regulated, branch, hatOn, tex: a.texture, faith };
  let back = '';
  let front = '';
  let turban = null;
  let style = null;
  // Headwear that replaces the hair where worn: the hijab, the dastar.
  const inUniform = Boolean(regulated);
  if (veil && female && age >= 12 && !inUniform) {
    // A veil the dress itself calls for (the chador, the abaya's shayla): this colour, whatever the faith's share.
    [back, front] = hijab(veil);
    style = 'hijab';
  } else if (female && faith === 'Muslim' && age >= 12 && roll(key, `hijab${Math.floor(y / 10)}`) < hijabShare(cc, y, age) && (!inUniform || allowed(HIJAB_UNIFORM, cc, y, true))) {
    [back, front] = hijab(inUniform ? (regulated === 'work' ? cloth : '#1d1d1f') : VEIL[hash(key) % VEIL.length]);
    style = 'hijab';
  } else if (!female && faith === 'Sikh' && age >= 12 && (!inUniform || allowed(DASTAR_UNIFORM, cc, y))) {
    const col = inUniform ? (regulated === 'fire' ? null : mix(cloth, '#000000', 0.1)) : ['#1f3a93', '#c0392b', '#f39c12', '#1d1d1f', '#f4f4f4', '#6c3483'][hash(key) % 6];
    if (col) { turban = dastar(col); style = 'dastar'; }
  }
  // The head-tie: the gele of West Africa, the head-wrap of the Caribbean and of the American South before 1900.
  const WEST_AFRICA = ['NG', 'GH', 'SN', 'CI', 'CM', 'BJ', 'TG', 'SL', 'LR', 'GM', 'GN', 'ML'];
  const tied = WEST_AFRICA.includes(born) || ['JM', 'HT', 'TT', 'BB', 'BS'].includes(born) || (born === 'US' && y < 1900);
  if (!style && female && !inUniform && !hatOn && a.texture === 'coily' && tied && age >= 16 && roll(key, `wrap${Math.floor(y / 10)}`) < (y < 1950 ? 0.55 : 0.3)) {
    const [w1, w2] = WRAP[hash(key) % WRAP.length];
    front = headwrap(w1, w2); style = 'headwrap';
  }
  if (!style) {
    style = female ? womanStyle(a, ctx) : manStyle(a, ctx);
    [back, front] = (female ? WOMEN : MEN)[style](hc);
  }
  const beard = female ? 'none' : beardStyle(a, ctx);
  const brow = mix(hc, '#000000', 0.2);
  const brows = `${line('M54.2 28.4 Q56 27.4 57.8 28.2', brow, 0.75, 0.85)}${line('M62.2 28.2 Q64 27.4 65.8 28.4', brow, 0.75, 0.85)}`;
  const lines = age >= 60 ? line(`M52.4 32.4 L51.2 33 M67.6 32.4 L68.8 33${age >= 70 ? ' M55.6 38 Q57 39 58 38.6 M64.4 38 Q63 39 62 38.6' : ''}`, '#000', 0.4, 0.28) : '';
  const extras = !female && !hatOn && !turban && ['orthodoxJewish', 'hasidic'].includes(faith) ? `${kippah('#1d1d1f')}${trad === 'hasidic' ? peyot(hc) : ''}` : '';
  const face = `${glint}${brows}${lines}${FACIAL[beard](hc)}${extras}`;
  const sh = shapeOf(state);
  const identity = sh.sx === 1 && sh.sy === 1 && sh.dy === 0;
  const outer = identity ? '' : `translate(60 ${sh.ya}) scale(${sh.sx} ${sh.sy}) translate(-60 -${sh.ya})`;
  const headLocal = identity ? '' : `translate(60 ${sh.ya}) scale(${n(1 / sh.sx)} ${n(1 / sh.sy)}) translate(-60 ${n(-sh.ya + sh.dy)})`;
  const hatLocal = identity ? '' : `translate(0 9) ${headLocal} translate(0 -9)`;
  const belly = (coat) => {
    if (sh.pregnant) return `<g data-body="pregnant"><path d="M41 80 Q33.6 96 39 108 L81 108 Q86.4 96 79 80 Z" fill="${coat}" stroke="rgba(0,0,0,.3)" stroke-width=".5"/><ellipse cx="58" cy="92" rx="13" ry="12" fill="#fff" opacity=".1"/>${line('M46.4 80 Q40.6 94 46 106 M73.6 80 Q79.4 94 74 106', '#000', 0.7, 0.22)}${line('M47 105.4 Q60 111 73 105.4', '#000', 0.7, 0.28)}</g>`;
    if (sh.build === 'heavy') return `<g data-body="heavy"><path d="M40.6 90 Q36.8 99 38.6 107 L81.4 107 Q83.2 99 79.4 90 Z" fill="${coat}" stroke="rgba(0,0,0,.28)" stroke-width=".5"/>${line('M44 103.4 Q60 108.4 76 103.4', '#000', 0.6, 0.22)}</g>`;
    return '';
  };
  return { skin, mouth, hosiery: mix(skin, '#d9c2a3', 0.3), hair: hc, style, beard, back, front: `${front}${eyes}`, face, turban, outer, headLocal, hatLocal, belly, dy: sh.dy, build: sh.build, height: sh.height, stoop: sh.stoop, pregnant: sh.pregnant };
}

/** Every hairstyle and beard by name (for the tests and the look book). */
export const STYLES = { men: Object.keys(MEN), women: Object.keys(WOMEN), beards: Object.keys(FACIAL) };
/** The hairstyles themselves, [back, front] by colour (for the tests' geometry checks). */
export const HAIRSTYLES = { men: MEN, women: WOMEN };
