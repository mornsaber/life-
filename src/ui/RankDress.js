/**
 * How rank changes what a civil uniformed service wears, by country, agency and era: the shirt
 * colour (the "white shirts" of lieutenants and above), the cut of the coat (the high-collared tunic,
 * the open tunic with shirt and tie, shirt-sleeve order), the cap's band, chinstrap and peak braid,
 * the metal of the buttons, and the fire helmet's colour and bands. Pure rules plus a small drawing
 * pass over the finished figure (ui/Uniform.js draws the figure; this file only adjusts it).
 * The armed forces are not dressed here.
 *
 *   rankBand(levelId, key, { cc, title })   'line' | 'super' | 'lt' | 'senior' | 'chief'
 *       line    constables, officers, deputies, troopers, firefighters, paramedics
 *       super   sergeants (and the fire service's lieutenants, EMS supervisors)
 *       lt      lieutenants, British inspectors and chief inspectors, fire captains
 *       senior  captains, majors, commanders, superintendents; battalion chiefs
 *       chief   deputy chiefs and up, chief officers (ACPO), wardens, sheriffs
 *   rankDress(spec)   what the band wears in its service, country and year (see RULES)
 *   rankCloth(c, rd)  the cloth with the band's shirt (and stab vest) applied
 *   rankFinish(rd, svg)  the figure with the band's collar, cap and helmet ornament drawn in
 *
 * Sources and approximations (departments differ; these are the patterns photographs most show):
 * - NYPD: navy shirts to 1972, powder blue 1972–94, navy again from 1994; lieutenants and above in
 *   white shirts, sergeants and above with gold shields. Philadelphia: powder blue from the 1970s to
 *   2025. Chicago: light-blue patrol shirts, white for lieutenants and above (approximate dates).
 *   LAPD: one blue for every rank. Many other US departments put lieutenants and up in white:
 *   Approximation: that is the default here for city, transit, campus, airport and federal police,
 *   and for jails and prisons (where many state DOCs and the Bureau of Prisons do the same).
 *   Sheriffs' offices, state police and the Border Patrol keep one colour for all ranks.
 * - US police wore the high-collared tunic to about 1925, the open tunic with shirt and tie to
 *   about 1950, the shirt after (approximate: a decade either way by city). Command caps: a gold
 *   strap from lieutenant, a row of gold on the peak from captain, the braided band and the
 *   "scrambled eggs" for chiefs.
 * - Britain: the high-collared tunic to the Met's open-necked tunic of 1948 (other forces within a
 *   few years: approximate); constables and sergeants in blue shirts until the 1980s, white after
 *   (the Met's change, c. 1985: approximate for other forces); inspectors and above always in white.
 *   Inspectors and above in the peaked cap with a plain black band; superintendents a row of silver
 *   on the peak, chief officers silver oak leaves. Chequered (Sillitoe) bands on peaked caps in
 *   Scotland from 1932 (Glasgow; the other Scottish forces followed by the 1940s), where constables
 *   wear the cap, not the helmet; in England and Wales on the peaked caps of constables and
 *   sergeants from about 1995 (approximate). From the 2000s constables patrol in the black wicking
 *   shirt and stab vest; superintendents and chief officers keep the tunic and white shirt.
 * - Germany and Austria: one uniform for every grade; the cap cord is silver for the upper service
 *   (gehobener Dienst) and gold for the senior (höherer Dienst). Approximation: Länder differ.
 * - France (police and gendarmerie): the kepi's rings (galons) for officers, silver; gold oak leaves
 *   for commissaires and generals. Approximation: ring counts are simplified.
 * - Fire, America: black helmets for firefighters; red for company officers (lieutenants and
 *   captains) from about 1930, white for chief officers. FDNY: company officers keep the black
 *   helmet with a white frontpiece; chiefs white with a gold one. Captains and up in white shirts
 *   in the station and dress uniform (FDNY from lieutenant); white dress caps for chief officers.
 * - Fire, Britain (from c. 1974, approximate): yellow (or black) helmets for firefighters; a narrow
 *   black band for a leading firefighter or crew manager; white helmets from sub or station officer
 *   (watch manager) up, with more and wider black bands for each step (station, group, area and
 *   brigade managers).
 * - EMS: navy for crews, white shirts for supervisors and up in American services (from the
 *   1970s); Britain's green for all, with white shirts for senior managers (approximate).
 */

import { stateIdHook } from '../modules/life/StateIdHook.js';

const GOLD = '#d4a017';
const SILVER = '#c9ced6';
const WHITE = '#f4f4f2';
const BLACK = '#141414';
const NAVY = '#1f2a44';
const POWDER = '#a9c4e3';
const LIGHT_BLUE = '#9fb8d8';
const BANDS = ['line', 'super', 'lt', 'senior', 'chief'];
const at = (band) => BANDS.indexOf(band);
/** Police forces of the British pattern (silver metal, the helmet, the plain black band). */
const CROWN = ['GB', 'IE', 'AU', 'NZ', 'HK', 'SG', 'MY', 'KE', 'NG', 'GH', 'JM', 'BS', 'MT', 'CY', 'ZA', 'LK', 'BD', 'PK', 'IN'];
const FIRE_KEYS = /^(fire|airportFire|stateFire|privateFire|fireCivilian)$/;
const EMS_KEYS = /^(ems|privateEms)$/;
const PRISON_KEYS = /^(corrections|jail|federalPrisons|privatePrisons)$/;

/* ---------------------------------------------------------------- */
/* Rank bands                                                        */
/* ---------------------------------------------------------------- */

const CHIEF_IDS = /^(chief|superintendent|undersheriff|director|administrator|regional|chiefPatrol|commissioner|deputyIG|ig|general|state|acc|dac|dcc|depCom|chiefDeputy|cso|vp|vpOps|portDirector|dfo|commandant|unitChief|warden|siteManager)$/;
const SENIOR_IDS = /^(captain|detCaptain|major|commander|watch|pail|chiefSupt|associateWarden|deputyWarden|asp|seniorSuperintendent|ltColonel|colonel|chiefOfSecurity|assistantPort|viceCommissioner|district)$/;
const LT_IDS = /^(lieutenant|detLieutenant|inspector|shiftLieutenant|chief_?inspector)$/;
const SUPER_IDS = /^(sergeant|detSergeant|supervisory|supervisor|lead|headConstable|subInspector|adjutant|brigadier|viceBrigadier|chiefBrigadier|fmo)$/;

function fireBand(id) {
  if (/_cmd\d$/.test(id) || /^(deputyChief|unitChief|chief|director|vp)$/.test(id)) return 'chief';
  if (/^(battalion|division)$/.test(id)) return 'senior';
  if (/^(captain|siteChief)$/.test(id)) return 'lt';
  if (/^(lieutenant|helitack)$/.test(id)) return 'super';
  return 'line';
}
function emsBand(id) {
  if (/_cmd\d$/.test(id) || /^(chief|director)$/.test(id)) return 'chief';
  if (id === 'deputy') return 'senior';
  if (/^(captain|manager)$/.test(id)) return 'lt';
  if (/^(supervisor|fto)$/.test(id)) return 'super';
  return 'line';
}

/** The band of a rung: by its level id, with the local title read abroad (Canada's Staff Sergeant on the lieutenant's rung). */
export function rankBand(levelId, key = 'police', { cc = 'US', title = '' } = {}) {
  const id = String(levelId ?? '');
  if (FIRE_KEYS.test(key)) return fireBand(id);
  if (EMS_KEYS.test(key)) return emsBand(id);
  const t = String(title ?? '');
  if (cc !== 'US' && t) {
    if (/^(chief constable|deputy chief constable|assistant chief constable|commander\b|(deputy |assistant |deputy assistant )?commissioner|inspector[- ]general|chief of police|director)/i.test(t)) return 'chief';
    if (/^(chief )?superintendent|^staff superintendent/i.test(t)) return 'senior';
    if (/^(detective )?(chief )?inspector\b/i.test(t)) return 'lt';
    if (/^(detective )?((staff|senior|station) )?sergeant/i.test(t)) return 'super';
    if (/constable$/i.test(t) && !/chief/i.test(t)) return 'line';
  }
  if (/_insp\d$/.test(id)) return 'senior';
  if (/_cmd\d$/.test(id)) return 'chief';
  if (key === 'colonialPolice') return /^(deputyIG|ig)$/.test(id) ? 'chief' : /superintendent|asp/i.test(id) ? 'senior' : id === 'inspector' ? 'lt' : /subInspector|headConstable/.test(id) ? 'super' : 'line';
  if (key === 'gameWarden' && id === 'warden') return 'line';
  if (key === 'constable' && id === 'constable') return 'chief';
  // Britain's Superintendent sits on the deputy chief's rung: a senior officer, not a chief officer.
  if (id === 'deputyChief') return CROWN.includes(cc) ? 'senior' : 'chief';
  if (CHIEF_IDS.test(id)) return 'chief';
  if (SENIOR_IDS.test(id)) return 'senior';
  if (LT_IDS.test(id)) return 'lt';
  if (SUPER_IDS.test(id)) return 'super';
  return 'line';
}

/* ---------------------------------------------------------------- */
/* The rules                                                         */
/* ---------------------------------------------------------------- */

/** The line's shirt by agency and year: [from, until, colour]. */
const LINE_SHIRT = {
  nypd: [[1950, 1972, NAVY], [1972, 1994, POWDER], [1994, 9999, NAVY]],
  ppd: [[1950, 1975, NAVY], [1975, 2025, POWDER], [2025, 9999, NAVY]],
  cpd: [[1965, 9999, LIGHT_BLUE]],
  lapd: [[1950, 9999, '#22304f']],
};
/** The band from which an agency's officers wear the white shirt (null: never). Agency first, then service. */
const WHITE_FROM_AGENCY = { lapd: null, lasd: null, laspd: null, lasdCustody: null, nypd: 'lt', cpd: 'lt', ppd: 'lt', mpd: 'lt', bpd: 'lt', fdny: 'super' };
const WHITE_FROM_KEY = { police: 'lt', transitPolice: 'lt', universityPolice: 'lt', airportPolice: 'lt', federalPolice: 'lt', privatePolice: 'lt', corrections: 'lt', jail: 'lt', federalPrisons: 'lt', privatePrisons: 'lt', sheriff: null, statePolice: null, borderPatrol: null, constable: null, gameWarden: null, fire: 'lt', airportFire: 'lt', stateFire: null, privateFire: 'lt', ems: 'super', privateEms: 'super', privateSecurity: 'super' };

/** How the coat is cut in its country and year: 'high' (the stand collar), 'open' (lapels, shirt and tie) or 'shirt'. */
function cutOf(cc, y, family, dress) {
  if (family === 'ems') return y >= 1970 && !dress ? 'shirt' : 'open';
  if (cc === 'US' || cc === 'CA') return y < 1925 ? 'high' : y < 1950 || dress ? 'open' : 'shirt';
  if (CROWN.includes(cc)) return y < 1948 ? 'high' : ['AU', 'NZ'].includes(cc) && y >= 1980 && !dress ? 'shirt' : 'open';
  if (cc === 'DE' || cc === 'AT') return y < 1950 ? 'high' : 'open';
  if (cc === 'RU' || cc === 'UA' || cc === 'BY') return y < 1958 ? 'high' : 'open';
  if (cc === 'JP') return y < 1946 ? 'high' : 'open';
  if (cc === 'CN') return y < 1984 ? 'high' : 'open';
  if (cc === 'FR') return y < 1940 ? 'high' : 'open';
  return y < 1930 ? 'high' : 'open';
}

/**
 * What this rank wears: { band, cut, shirt, coat, vest, tie, metal, buttons, strap, capBand, braid,
 * leaves, chequer, peaked, crown, helmet, kepi, note }. `spec`: { cc, y, key, civil, look, levelId,
 * title, agencyId, dress, work, female, scottish }.
 */
export function rankDress({ cc = 'US', y = 2000, key = 'police', civil = 'police', look = civil, levelId = '', title = '', agencyId = null, dress = false, work = false, female = false, scottish = false } = {}) {
  const band = rankBand(levelId, key, { cc, title });
  const n = at(band);
  const family = FIRE_KEYS.test(key) || civil === 'fire' ? 'fire' : EMS_KEYS.test(key) || civil === 'ems' ? 'ems' : 'police';
  const us = cc === 'US' || cc === 'CA';
  const crown = CROWN.includes(cc);
  const rd = { band, family, cut: null, shirt: null, coat: null, tie: BLACK, metal: null, buttons: null, strap: null, capBand: null, braid: 0, leaves: false, chequer: false, peaked: false, crown: null, helmet: null, kepi: 0, notes: [] };
  // Gold from sergeant in America (the gold shield); silver in the British pattern; gold for officers elsewhere.
  rd.metal = us ? (n >= 1 || family === 'fire' ? GOLD : SILVER) : crown ? SILVER : n >= 2 ? GOLD : SILVER;
  if (['DE', 'AT'].includes(cc)) rd.metal = n >= 3 ? GOLD : SILVER;
  if (cc === 'FR') rd.metal = n >= 4 ? GOLD : SILVER;
  // Cap: strap, peak braid, band.
  rd.strap = n >= 2 ? rd.metal : BLACK;
  rd.braid = n >= 4 ? 2 : n >= 3 ? 1 : 0;
  rd.leaves = n >= 4;
  if (crown) { rd.strap = BLACK; if (n >= 2) rd.capBand = BLACK; }
  if (us && family === 'police' && n >= 4) rd.capBand = GOLD;
  if (us && family === 'police' && n < 4) rd.capBand = '#1d2540';
  if (['DE', 'AT'].includes(cc)) rd.strap = n >= 3 ? GOLD : n >= 2 ? SILVER : BLACK;
  // Scotland's Sillitoe tartan from 1932, every rank, on the cap (no helmet); England and Wales on constables' caps from c. 1995.
  if (cc === 'GB' && family === 'police' && !female) {
    if (scottish && y >= 1932) { rd.chequer = true; rd.peaked = true; rd.capBand = null; }
    else if (y >= 1995 && n <= 1) rd.chequer = true;
  }
  if (work) {
    // A work outfit (rangers, wardens, security, customs): its own cloth; only cap ornament and, for security supervisors, the white shirt.
    if (key === 'privateSecurity' && n >= 1 && y >= 1960) { rd.coat = WHITE; rd.notes.push('Supervisors in white shirts.'); }
    rd.capBand = null;
    return rd;
  }
  rd.cut = cutOf(cc, y, family, dress);
  rd.buttons = cc === 'US' && family === 'police' && y >= 1950 ? (n >= 1 ? GOLD : SILVER) : crown || ['DE', 'AT'].includes(cc) ? SILVER : null;
  // The shirt.
  const whiteFrom = agencyId && agencyId in WHITE_FROM_AGENCY ? WHITE_FROM_AGENCY[agencyId] : WHITE_FROM_KEY[key] ?? null;
  const line = LINE_SHIRT[agencyId]?.find(([a, b]) => y >= a && y < b)?.[2] ?? null;
  if (us) {
    const white = whiteFrom && n >= at(whiteFrom) && y >= (family === 'ems' ? 1975 : 1920);
    rd.shirt = white ? WHITE : line ?? (family === 'police' && y >= 1975 ? LIGHT_BLUE : '#3a4a6a');
    if (rd.cut === 'shirt') {
      if (white) { rd.coat = WHITE; rd.notes.push(band === 'chief' ? 'Command staff in white shirts.' : 'White shirt: a lieutenant and up.'); }
      else if (line) rd.coat = line;
    }
  } else if (crown) {
    // Inspectors and above always in white; constables and sergeants in blue until the 1980s.
    rd.shirt = n >= 2 || female || (cc === 'GB' && y >= 1985) || (cc !== 'GB' && y >= 1990) ? WHITE : LIGHT_BLUE;
    if (family === 'ems') rd.shirt = WHITE;
    if (rd.cut === 'shirt' && n >= 2 && ['AU', 'NZ'].includes(cc)) rd.coat = WHITE;
    // Superintendents and chief officers keep the tunic when constables go into wicking shirts and stab vests.
    if (cc === 'GB' || cc === 'IE') rd.vest = n >= 3 ? false : null;
    if (family === 'ems' && cc === 'GB' && y >= 2000 && n >= 4 && !dress) { rd.cut = 'shirt'; rd.coat = WHITE; }
  } else if (['DE', 'AT'].includes(cc)) {
    rd.shirt = y < 1976 ? '#c9c6a8' : y < 2005 ? '#d8cfa8' : LIGHT_BLUE;
  } else if (cc === 'FR') {
    rd.shirt = LIGHT_BLUE;
    if (/kepi|police|gendarm/.test(key + look)) rd.kepi = band === 'lt' ? 2 : band === 'senior' ? 4 : band === 'chief' ? 5 : 0;
  } else {
    rd.shirt = family === 'police' && ['IN', 'PK', 'BD', 'LK', 'NP'].includes(cc) ? '#c9b48a' : LIGHT_BLUE;
  }
  if (look === 'prison' || look === 'customs') { rd.shirt = WHITE; rd.tie = BLACK; }
  // Fire: the helmet by rank; white shirts and white dress caps for officers.
  if (family === 'fire') {
    // Turnout gear and the station kit show no collar; the dress uniform does.
    if (!dress) rd.cut = null;
    if (us) {
      const fdny = agencyId === 'fdny';
      const shellFor = band === 'chief' || band === 'senior' ? WHITE : (band === 'lt' || band === 'super') && y >= 1930 ? (fdny ? '#1a1a1a' : '#b3202a') : '#1a1a1a';
      rd.helmet = { kind: 'us', shell: shellFor, front: fdny && (band === 'lt' || band === 'super') ? WHITE : GOLD };
      rd.crown = dress && n >= 3 ? WHITE : dress ? '#141b30' : null;
      rd.capBand = dress ? (n >= 2 ? GOLD : BLACK) : null;
      rd.strap = n >= 1 ? GOLD : BLACK;
    } else if (crown) {
      const banded = y >= 1974;
      const shell = y < 1937 ? null : n >= 2 ? WHITE : null;
      const bands = !banded ? [] : [[], ['n'], ['n'], ['n', 'n'], ['w', 'n']][n];
      rd.helmet = { kind: 'crest', shell, bands: band === 'chief' && /^chief$/.test(levelId) ? ['w', 'w'] : bands };
      rd.strap = BLACK;
    }
  }
  return rd;
}

/** The cloth with the band's shirt applied (for shirt-sleeve order and the stab vest). */
export function rankCloth(c, rd) {
  if (!rd) return c;
  let out = c;
  if (rd.coat && !c.turnout) out = { ...out, coat: rd.coat };
  if (rd.vest === false && c.vest) out = { ...out, vest: false, coat: '#16161a', tie: false };
  return out;
}

/* ---------------------------------------------------------------- */
/* Drawing                                                           */
/* ---------------------------------------------------------------- */

const CAP_BAND = /<rect x="48" y="31" width="24" height="5" fill="[^"]+"\/>/;
const CAP_CROWN = /(<path d="M41 28 Q60 14 79 28 Q76 31 72 32 H48 Q44 31 41 28 Z" fill=")[^"]+"/;
const CAP_PEAK = /<path d="M48 36 Q60 42 72 36 Z" fill="[^"]+"\/>/;
const CUSTODIAN = /<path d="M46 34 Q46 10 60 8 Q74 10 74 34 Z" fill="[^"]+"\/><circle cx="60" cy="9" r="2.4" fill="[^"]+"\/><text x="60" y="27"[^>]*>✶<\/text>/;
const US_SHELL = /(<path d="M42 32 Q41 13 60 11 Q79 13 78 32 Q60 28 42 32 Z" fill=")[^"]+"/;
const US_BRIM = /(<path d="M35 32 Q60 26 85 32 Q86 35 82 35 Q60 30 38 35 Q34 35 35 32 Z" fill=")[^"]+"/;
const US_FRONT = /(<path d="M54 14 H66 L65 26 Q60 28 55 26 Z" fill=")[^"]+"/;
const CREST = /(<path d="M40 34 Q42 14 60 12 Q78 14 80 34 Z" fill=")([^"]+)("\/><path d="M60 12 V30"[^>]*\/>)/;
const KEPI = /<path d="M47 34 L49 16 Q60 13 71 16 L73 34 Z" fill="[^"]+"\/>/;
const BUTTON = /<circle cx="60" cy="(60|70|80|90)" r="1.4" fill="#d4a017"\/>/g;
const HAT_FRAME = '<g transform="translate(0 -9)">';

const chequerBand = () => {
  let s = '<rect x="48" y="31" width="24" height="5" fill="#f2f2f2"/>';
  for (let i = 0; i < 8; i++) for (let r = 0; r < 2; r++) if ((i + r) % 2 === 0) s += `<rect x="${48 + i * 3}" y="${31 + r * 2.5}" width="3" height="2.5" fill="#141414"/>`;
  return s;
};
/** The peak's ornament: the chinstrap above it, rows of braid on it (oak leaves for chiefs). */
function peakOrnament(rd) {
  const metal = rd.metal ?? GOLD;
  const strap = `<path d="M48.4 35.6 H71.6" stroke="${rd.strap ?? BLACK}" stroke-width="1.1"/>`;
  // Along the peak's edge (it curves from y 36 at the sides to 39 at the centre), and a second row inside it.
  const rows = [['M48.8 36.4 Q60 41.2 71.2 36.4'], ['M51 36.3 Q60 39.6 69 36.3']].slice(0, rd.braid).map(([d]) => `<path d="${d}" stroke="${metal}" stroke-width="${rd.leaves ? 1.2 : 0.9}" fill="none"${rd.leaves ? ' stroke-dasharray="1.4 .6"' : ''}/>`).join('');
  return `<g data-rank-cap="${rd.band}">${strap}${rows}</g>`;
}
const bandPath = (kind, i) => (i === 0
  ? `<path d="M41.3 27.4 Q60 24.6 78.7 27.4" stroke="#141414" stroke-width="${kind === 'w' ? 2.4 : 1.1}" fill="none"/>`
  : `<path d="M40.7 30.4 Q60 27.6 79.3 30.4" stroke="#141414" stroke-width="${kind === 'w' ? 2.4 : 1.1}" fill="none"/>`);

/** The neck: the stand collar, or the open tunic's shirt and tie, or the shirt's collar. */
function neck(rd, coat) {
  if (rd.cut === 'high') return `<g data-cut="high"><path d="M53 41 H67 L67.4 46 Q60 47.4 52.6 46 Z" fill="${coat}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/><circle cx="55.4" cy="43.8" r=".9" fill="${rd.metal ?? SILVER}"/><circle cx="64.6" cy="43.8" r=".9" fill="${rd.metal ?? SILVER}"/></g>`;
  if (rd.cut === 'open') return `<g data-cut="open"><path d="M54.4 42.6 L60 53 L65.6 42.6 Z" fill="${rd.shirt ?? WHITE}"/><path d="M54.4 42.6 L60 53 M65.6 42.6 L60 53" stroke="rgba(0,0,0,.35)" stroke-width=".6"/><path d="M59.2 44 L60.8 44 L61.3 50.4 L60 52 L58.7 50.4 Z" fill="${rd.tie ?? BLACK}"/></g>`;
  if (rd.cut === 'shirt') return `<g data-cut="shirt"><path d="M54 42.6 L57.6 47 L60 44.2 L62.4 47 L66 42.6 Z" fill="${rd.coat ?? coat}" stroke="rgba(0,0,0,.3)" stroke-width=".5"/></g>`;
  return '';
}

/**
 * The finished figure with the band's dress drawn in: collar and shirt at the neck, the cap's band,
 * strap and braid, the helmet's colour and bands, the kepi's rings, the metal of the buttons.
 */
export function rankFinish(rd, svg) {
  if (!rd) return svg;
  let out = svg;
  const i = out.indexOf(HAT_FRAME);
  if (i < 0) return out;
  let head = out.slice(0, i);
  let hat = out.slice(i);
  // Buttons in the band's metal (silver for the line, gold for supervisors in America; chrome in Britain).
  if (rd.buttons) head = head.replace(BUTTON, (m) => m.replace(GOLD, rd.buttons));
  const coat = /<path d="M40 46 Q60 38 80 46 L82 106 L38 106 Z" fill="([^"]+)"/.exec(head)?.[1] ?? NAVY;
  const vest = /<text x="60" y="62.2"[^>]*>POLICE<\/text>/.test(hat);
  if (rd.cut && !vest && !/fill="#b59a5a"/.test(coat)) head += neck(rd, coat);
  // Scotland: the peaked cap with the chequered band, for constables too.
  if (rd.peaked) hat = hat.replace(CUSTODIAN, '<path d="M41 28 Q60 14 79 28 Q76 31 72 32 H48 Q44 31 41 28 Z" fill="#1d2540"/><rect x="48" y="31" width="24" height="5" fill="#1d2540"/><path d="M48 36 Q60 42 72 36 Z" fill="#1d1d1d"/>');
  if (CAP_PEAK.test(hat)) {
    if (rd.crown) hat = hat.replace(CAP_CROWN, `$1${rd.crown}"`);
    if (rd.chequer) hat = hat.replace(CAP_BAND, chequerBand());
    else if (rd.capBand) hat = hat.replace(CAP_BAND, `<rect x="48" y="31" width="24" height="5" fill="${rd.capBand}"/>`);
    hat = hat.replace(CAP_PEAK, (m) => m + peakOrnament(rd));
  }
  if (rd.helmet?.kind === 'us' && US_SHELL.test(hat)) {
    const brim = rd.helmet.shell === WHITE ? '#ddd' : rd.helmet.shell === '#b3202a' ? '#8a1a20' : '#111';
    hat = hat.replace(US_SHELL, `$1${rd.helmet.shell}" data-rank-helmet="${rd.band}"`).replace(US_BRIM, `$1${brim}"`).replace(US_FRONT, `$1${rd.helmet.front}"`);
  }
  if (rd.helmet?.kind === 'crest' && CREST.test(hat)) {
    hat = hat.replace(CREST, (m, a, fill, b) => `${a}${rd.helmet.shell ?? fill}" data-rank-helmet="${rd.band}"${b}${(rd.helmet.bands ?? []).map(bandPath).join('')}`);
  }
  if (rd.kepi && KEPI.test(hat)) {
    const rings = Array.from({ length: Math.min(5, rd.kepi) }, (_, k) => `<path d="M47.6 ${32.4 - k * 1.1} H72.4" stroke="${rd.kepi >= 5 ? GOLD : SILVER}" stroke-width=".55"/>`).join('');
    hat = hat.replace(/(<rect x="47" y="28" width="26" height="4" fill="[^"]+"\/>)/, `$1<g data-kepi="${rd.kepi}">${rings}</g>`);
  }
  return head + hat;
}

/** A line for the uniform card: what the rank's dress says ('' when nothing). */
export const rankDressNote = (rd) => (rd?.notes ?? []).join(' ');

/**
 * The rank dress for the figure Uniform.js is drawing, or null: civil uniformed services only (not
 * the armed forces, not a volunteer service, not plain clothes).
 */
export function rankDressOf(state, job, { last = null, vol = null, civil = null, look = null, pid = null, work = null, dress = false, cc = 'US', y = 2000 } = {}) {
  if (last || vol || !job) return null;
  if (!civil && work?.kind !== 'uniform') return null;
  if (work && (!work.rank || work.noBadge || work.badgeAt === 'belt')) return null;
  let scottish = false;
  try { scottish = cc === 'GB' && stateIdHook.of(state) === 'GB-SCT'; } catch { scottish = false; }
  return rankDress({ cc, y, key: pid ?? job.professionId, civil: civil ?? 'police', look: look ?? civil, levelId: job.acting?.levelId ?? job.levelId, title: job.title, agencyId: job.employer?.agencyId ?? null, dress, work: Boolean(work), female: state?.character?.gender === 'female', scottish });
}
