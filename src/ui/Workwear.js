/**
 * What people wore to work, for the careers that had a uniform or a dress of the trade, by era and
 * country. The figure is drawn by Uniform.js; this file only says what goes on it:
 *
 *   { coat, legs, long, skirt, buttons, hat, over, rank, ribbons, gala, kind, note }
 *
 *   coat/legs  colours; long: a coat to the shins (a cassock, a doctor's coat, a greatcoat)
 *   hat        drawn in the headdress frame (shifted up 9), like Uniform.js's caps and helmets
 *   over       drawn over the body: aprons, collars, ties, stethoscopes, vests, stripes
 *   rank       where the job's rank insignia goes: 'cuff' (airline and merchant officers' rings),
 *              'shoulder' (epaulettes), 'sleeve' (chevrons), 'cap' (a cap band), or null
 *   gala       a second, ceremonial version (the Swiss Guard's gala uniform and morion)
 *
 * Dates: airline uniforms from the 1920s; stewardesses from 1930 (the pillbox in the 1960s); the
 * nurse's cap gone by the 1980s in America and the 1990s in Britain, scrubs after; the doctor's white
 * coat from the 1890s (the black frock coat before); the Roman collar from 1865; hard hats from 1933;
 * high-visibility vests from the 1990s; America's letter carriers in uniform from 1868; Britain's
 * postmen in scarlet to 1855; the TSA from 2002 (white shirts, royal blue from 2008).
 */
import { yearNow } from '../modules/world/Eras.js';
import { getProfession } from '../modules/career/JobTrees.js';

const GOLD = '#d4a017';
const WHITE = '#f6f6f4';
const NAVY = '#1d2540';
const SILVER_BTN = '#c9ced6';
const CROWN = ['GB', 'IE', 'AU', 'NZ', 'IN', 'ZA'];

/* Hats (headdress frame: the head's top is at y≈28). */
const peaked = (crown, band = crown, badge = GOLD, peak = '#1d1d1d') => `<path d="M41 28 Q60 14 79 28 Q76 31 72 32 H48 Q44 31 41 28 Z" fill="${crown}"/><rect x="48" y="31" width="24" height="5" fill="${band}"/><path d="M48 36 Q60 42 72 36 Z" fill="${peak}"/>${badge ? `<circle cx="60" cy="27" r="2.2" fill="${badge}"/>` : ''}`;
const flatCap = (c = '#4a4038') => `<path d="M45 31 Q57 20 75 25 L79 30 Q62 34 45 31 Z" fill="${c}"/>`;
const topHat = (c = '#16161a', cockade = false) => `<rect x="49" y="12" width="22" height="20" rx="1" fill="${c}"/><rect x="45" y="30" width="30" height="4" rx="1" fill="${c}"/>${cockade ? `<circle cx="51" cy="24" r="2.6" fill="#222" stroke="#888" stroke-width=".6"/>` : ''}`;
const bowler = (c = '#1a1a1a') => `<path d="M47 31 Q47 16 60 16 Q73 16 73 31 Z" fill="${c}"/><rect x="43" y="29" width="34" height="4" rx="2" fill="${c}"/>`;
const hardHat = (c, lamp = false) => `<path d="M45 32 Q45 15 60 14 Q75 15 75 32 Z" fill="${c}"/><rect x="41" y="30" width="38" height="3.4" rx="1.7" fill="${c}"/><path d="M60 14 V30" stroke="rgba(0,0,0,.18)" stroke-width="2"/>${lamp ? `<rect x="56" y="22" width="8" height="5" rx="1" fill="#555"/><circle cx="60" cy="24.5" r="2" fill="#ffe27a"/>` : ''}`;
const knit = (c) => `<path d="M47 31 Q47 15 60 15 Q73 15 73 31 Z" fill="${c}"/><rect x="47" y="27" width="26" height="4" fill="${c}" opacity=".75"/>`;
const flatBrim = (c) => `<ellipse cx="60" cy="31" rx="21" ry="3.6" fill="${c}"/><path d="M50 31 L51 17 Q55 14 60 17 Q65 14 69 17 L70 31 Z" fill="${c}"/><rect x="50" y="27" width="20" height="2" fill="#3a2a1a"/>`;
const pillbox = (c) => `<path d="M50 34 L51 24 Q60 22 69 24 L70 34 Z" fill="${c}"/><rect x="50" y="31" width="20" height="2" fill="${GOLD}"/>`;
const sideCap = (c) => `<path d="M47 35 L73 35 L70 26 Q60 22 50 27 Z" fill="${c}"/>`;
const nurseCap = () => `<path d="M47 34 Q47 23 60 22 Q73 23 73 34 Z" fill="#fbfbfb" stroke="#8a96a3" stroke-width=".8"/><rect x="46" y="31" width="28" height="3" fill="#fbfbfb" stroke="#8a96a3" stroke-width=".6"/>`;
const maidCap = () => `<path d="M48 33 Q60 21 72 33 Z" fill="#fbfbfb" stroke="#8a96a3" stroke-width=".7"/>${[50, 54, 58, 62, 66, 70].map((x) => `<circle cx="${x}" cy="33" r="2" fill="#fbfbfb" stroke="#8a96a3" stroke-width=".4"/>`).join('')}`;
const toque = (h) => `<rect x="49" y="${30 - h}" width="22" height="${h}" rx="${Math.min(7, h / 2)}" fill="${WHITE}" stroke="#9aa3ad" stroke-width=".6"/><rect x="49" y="27" width="22" height="4" fill="#eee" stroke="#9aa3ad" stroke-width=".4"/>`;
const zucchetto = (c) => `<path d="M51 31 Q60 22 69 31 Z" fill="${c}"/>`;
const beret = (c) => `<path d="M46 34 Q44 20 60 18 Q79 18 79 27 Q76 32 70 34 Z" fill="${c}"/>`;
const souwester = (c) => `<path d="M46 31 Q46 15 60 15 Q74 15 74 31 Z" fill="${c}"/><path d="M40 31 Q60 26 80 31 L84 38 Q60 33 36 38 Z" fill="${c}"/>`;
const morion = () => `<path d="M44 30 Q46 15 60 13 Q74 15 76 30 Q80 25 83 29 Q60 37 37 29 Q40 25 44 30 Z" fill="#c9ced6" stroke="#8a8f96" stroke-width=".6"/><path d="M56 13 Q52 0 60 2 Q68 0 64 13 Z" fill="#c0242f"/>`;
const leatherHelmet = () => `<path d="M46 34 Q46 15 60 15 Q74 15 74 34 L70 36 Q60 32 50 36 Z" fill="#6b4a2b"/><rect x="50" y="22" width="20" height="4" rx="2" fill="#9ab"/>`;

/* Over the body (figure frame). */
const shirtTie = (tie = '#1d1d1d', shirt = WHITE) => `<path d="M54 43 L60 56 L66 43 Z" fill="${shirt}"/><path d="M59 45 L61 45 L62.4 63 L60 66 L57.6 63 Z" fill="${tie}"/>`;
const bowTie = (c = '#111') => `<path d="M54 43 L60 52 L66 43 Z" fill="${WHITE}"/><path d="M56 44 L60 46 L64 44 L64 48 L60 46 L56 48 Z" fill="${c}"/>`;
const apron = (c = WHITE, bib = true, to = 122) => `${bib ? `<rect x="52" y="50" width="16" height="17" fill="${c}"/>` : ''}<path d="M46 66 L74 66 L77 ${to} L43 ${to} Z" fill="${c}" stroke="rgba(0,0,0,.08)"/>`;
const romanCollar = () => `<rect x="54" y="41" width="12" height="3.2" rx="1" fill="#1d1d1d"/><rect x="58" y="41.2" width="4" height="2.8" fill="${WHITE}"/>`;
const bands = () => `<path d="M57 43 L56 52 L59.6 52 L59.6 43 Z M60.4 43 L60.4 52 L64 52 L63 43 Z" fill="${WHITE}"/>`;
const stethoscope = () => `<path d="M52 46 Q48 62 56 68 M68 46 Q72 62 64 68" stroke="#2a2a2a" stroke-width="1.2" fill="none"/><circle cx="60" cy="71" r="2.4" fill="#9aa"/><path d="M56 68 Q60 72 64 68" stroke="#2a2a2a" stroke-width="1.2" fill="none"/>`;
const hiVis = () => `<path d="M42 48 L52 46 L56 104 L41 104 Z M78 48 L68 46 L64 104 L79 104 Z" fill="#d6ef2a"/><rect x="41" y="84" width="15" height="2.6" fill="#d8dde3"/><rect x="64" y="84" width="15" height="2.6" fill="#d8dde3"/>`;
const doubleBreast = (c = GOLD) => [64, 74, 84, 94].map((y) => `<circle cx="54" cy="${y}" r="1.3" fill="${c}"/><circle cx="66" cy="${y}" r="1.3" fill="${c}"/>`).join('');
const pectoral = () => `<path d="M54 46 Q60 58 66 46" stroke="${GOLD}" stroke-width=".7" fill="none"/><path d="M60 57 V67 M56.5 60.5 H63.5" stroke="${GOLD}" stroke-width="1.6"/>`;
const sash = (c) => `<rect x="40" y="90" width="42" height="5" fill="${c}"/><rect x="66" y="94" width="5" height="18" fill="${c}"/>`;
const piping = (c) => `<path d="M60 46 V118" stroke="${c}" stroke-width="1.2"/>`;
const neckerchief = (c) => `<path d="M54 43 L66 43 L60 51 Z" fill="${c}"/>`;
const scarf = (c) => `<path d="M53 43 L67 43 L64 50 L60 47 L56 50 Z" fill="${c}"/><path d="M63 48 L67 56 L62 52 Z" fill="${c}"/>`;
const ruff = () => `<ellipse cx="60" cy="43" rx="9" ry="3" fill="${WHITE}" stroke="#ddd" stroke-width=".6"/>`;
const swissStripes = () => {
  const cols = ['#1f3f8f', '#e0a020', '#1f3f8f', '#c0242f', '#1f3f8f', '#e0a020', '#1f3f8f'];
  const body = cols.map((c, i) => `<rect x="${41 + i * 6}" y="48" width="6" height="58" fill="${c}"/>`).join('');
  const legs = ['#1f3f8f', '#e0a020', '#c0242f', '#1f3f8f'].map((c, i) => `<rect x="${45 + i * 3.3}" y="104" width="3.3" height="44" fill="${c}"/><rect x="${62 + i * 3.3}" y="104" width="3.3" height="44" fill="${c}"/>`).join('');
  return body + legs;
};
const hickory = () => [47, 51, 55, 64, 68, 72].map((x) => `<path d="M${x} 66 V150" stroke="rgba(255,255,255,.55)" stroke-width=".6"/>`).join('') + `<rect x="50" y="62" width="20" height="16" fill="#3d5a80"/><path d="M51 48 L53 64 M69 48 L67 64" stroke="#3d5a80" stroke-width="2.2"/>`;
const checks = () => [110, 118, 126, 134, 142].flatMap((y) => [48, 54, 65, 71].map((x) => `<rect x="${x}" y="${y}" width="2" height="2" fill="#ddd"/>`)).join('');
const smudges = () => `<circle cx="52" cy="70" r="3" fill="#000" opacity=".25"/><circle cx="70" cy="88" r="4" fill="#000" opacity=".2"/><circle cx="56" cy="30" r="2" fill="#000" opacity=".18"/>`;
const belt = (c = '#2a2a2a') => `<rect x="40" y="88" width="42" height="3.5" fill="${c}"/>`;
const buckle = () => `<rect x="40" y="88" width="42" height="3.5" fill="${NAVY}"/><rect x="56" y="86.5" width="8" height="6" rx="1.5" fill="#c9ced6"/>`;

const lvl = (job) => job?.levelId ?? '';
const is = (job, ...ids) => ids.includes(lvl(job));

/** The outfit for this job in this year, or null if the job had no uniform to speak of. */
export function workOutfit(state, job) {
  if (!job) return null;
  const p = getProfession(job.professionId);
  const pid = p?.template ?? job.professionId;
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const female = state.character.gender === 'female';
  const mgmt = job.track === 'mgmt';
  const crown = CROWN.includes(cc);

  switch (pid) {
    case 'aviation': case 'charterAviation': {
      if (y < 1919) return null;
      if (y < 1930) return { kind: 'uniform', coat: '#6b4a2b', legs: '#5a4a3a', hat: leatherHelmet(), over: neckerchief(WHITE), buttons: null, rank: null, note: 'A pilot of the 1920s: the leather coat and helmet of the open cockpit.' };
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD), over: shirtTie() + doubleBreast(), buttons: null, rank: 'cuff', note: 'Airline uniform, cut on the navy\'s: rings of gold braid on the cuffs, four for a captain.' };
    }
    case 'flightAttendant': {
      if (y < 1930) return null;
      const coat = y >= 1966 && y < 1980 ? '#2b7fa8' : '#1f2f55';
      const hat = female ? (y < 1960 ? sideCap(coat) : y < 1976 ? pillbox(coat) : '') : y < 1970 ? peaked(coat, coat, GOLD) : '';
      return { kind: 'uniform', coat, legs: coat, skirt: female, hat, over: female ? (y >= 1976 ? scarf('#c0242f') : neckerchief(WHITE)) : shirtTie(), buttons: SILVER_BTN, rank: 'cuff', note: female ? (y < 1960 ? 'The stewardess\'s suit and cap of the early airlines.' : y < 1976 ? 'The jet age: a fitted suit and pillbox hat.' : 'The cabin crew suit and scarf.') : 'The steward\'s jacket, rings on the cuff.' };
    }
    case 'merchantMarine': case 'maritimeFaculty': {
      if (is(job, 'thirdMate', 'chiefMate', 'master', 'portCaptain', 'thirdAE', 'firstAE', 'chiefEngineer') || pid === 'maritimeFaculty') return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD), over: shirtTie() + doubleBreast(), buttons: null, rank: 'cuff', note: 'A merchant officer\'s reefer jacket and cap; the rings of rank on the cuff (with purple between them for engineers, in the British tradition).' };
      return { kind: 'work', coat: '#5b7fb0', legs: '#2f4a7a', hat: knit(NAVY), over: '', buttons: null, rank: null, note: 'A seaman\'s dungarees and watch cap.' };
    }
    case 'cruise': {
      if (is(job, 'hotelDirector', 'vpHotelOps')) return { kind: 'uniform', coat: WHITE, legs: WHITE, hat: peaked(WHITE, NAVY, GOLD), over: doubleBreast(GOLD), buttons: null, rank: 'shoulder', note: 'The ship\'s officers\' whites.' };
      if (is(job, 'host', 'asstCd', 'cruiseDirector')) return { kind: 'uniform', coat: NAVY, legs: '#8a8f99', hat: '', over: shirtTie('#c0242f'), buttons: GOLD, rank: null, note: 'The cruise staff blazer.' };
      return { kind: 'uniform', coat: WHITE, legs: '#1d1d1d', hat: '', over: bowTie(), buttons: '#ddd', rank: null, note: 'The steward\'s white mess jacket.' };
    }
    case 'nursing': case 'travelNursing': {
      const sister = is(job, 'charge', 'manager', 'director', 'cno');
      const capOff = cc === 'US' ? 1982 : 1995;
      if (y >= 1995) {
        if (cc === 'US' || !crown) return { kind: 'work', coat: sister ? '#26406b' : '#6f9fd2', legs: sister ? '#26406b' : '#6f9fd2', hat: '', over: is(job, 'cna') ? '' : stethoscope(), buttons: null, rank: null, note: 'Scrubs.' };
        return { kind: 'uniform', coat: sister ? NAVY : '#3f6fb8', legs: NAVY, hat: '', over: (sister ? buckle() : belt('#3f6fb8')) + stethoscope(), buttons: null, rank: null, note: sister ? 'The navy tunic of a sister or charge nurse.' : 'The nurse\'s tunic; the colour says the grade.' };
      }
      if (!female) return { kind: 'uniform', coat: WHITE, legs: y >= 1960 ? WHITE : '#2a2a3a', hat: '', over: y >= 1950 ? stethoscope() : '', buttons: '#ccc', rank: null, note: 'The male nurse\'s white tunic.' };
      if (y < 1860) return { kind: 'work', coat: '#4a4a4a', legs: '#4a4a4a', skirt: true, hat: maidCap(), over: apron(WHITE), buttons: null, rank: null, note: 'Before Nightingale: a plain dress and an apron.' };
      const dress = y >= 1975 ? WHITE : sister && crown ? NAVY : crown ? '#6f9fd8' : WHITE;
      return { kind: 'uniform', coat: dress, legs: dress, skirt: true, hat: y < capOff ? nurseCap() : '', over: (y < 1975 ? apron(WHITE) : '') + (sister && crown ? buckle() : '') + (y >= 1950 && !is(job, 'cna') ? stethoscope() : ''), buttons: null, rank: null, note: y < capOff ? 'The nurse\'s dress, apron and cap: the cap of her training school.' : 'The white uniform, the cap gone.' };
    }
    case 'medical': case 'physicianAssistant': case 'veterinary': case 'dentistry': case 'pharmacy': case 'optometry': {
      if (y < 1890) return pid === 'medical' ? { kind: 'work', coat: '#1d1d1d', legs: '#55555f', long: true, hat: '', over: shirtTie('#1d1d1d'), buttons: null, rank: null, note: 'A physician\'s black frock coat: the white coat came with antisepsis, in the 1890s.' } : null;
      const short = pid === 'dentistry' || pid === 'pharmacy';
      return { kind: 'work', coat: WHITE, legs: '#3a3a4a', long: !short, hat: '', over: shirtTie('#2f4f7a') + (['medical', 'physicianAssistant', 'veterinary'].includes(pid) ? stethoscope() : ''), buttons: '#ccc', rank: null, note: short ? 'The short white coat.' : 'The white coat.' };
    }
    case 'culinary': {
      if (y < 1820) return { kind: 'work', coat: '#e8e0cc', legs: '#5a4a3a', hat: flatCap(WHITE), over: apron(WHITE, false), buttons: null, rank: null, note: 'A cook\'s apron and cap.' };
      const h = is(job, 'prep', 'line') ? 6 : is(job, 'partie', 'pastry') ? 11 : 17;
      return { kind: 'uniform', coat: WHITE, legs: y >= 1900 ? '#3a3a3a' : WHITE, hat: toque(h), over: neckerchief(is(job, 'exec', 'cdc', 'director', 'masterChef') ? '#2f4f7a' : WHITE) + doubleBreast('#ddd') + (y >= 1900 ? checks() : '') + apron(WHITE, false, 116), buttons: null, rank: null, note: `Chef's whites${y >= 1900 ? ' and checked trousers' : ''}; the taller the toque, the higher the rank.` };
    }
    case 'domesticService': {
      if (female) {
        if (is(job, 'housekeeper', 'steward')) return { kind: 'work', coat: '#1d1d1d', legs: '#1d1d1d', skirt: true, hat: '', over: `<path d="M66 66 V82" stroke="#c9ced6" stroke-width="1"/><circle cx="66" cy="84" r="1.8" fill="#c9ced6"/>`, buttons: null, rank: null, note: 'The housekeeper\'s black silk, keys at her waist: no apron, no cap.' };
        if (y >= 1945) return { kind: 'work', coat: '#6f7f99', legs: '#6f7f99', skirt: true, hat: y < 1970 ? maidCap() : '', over: apron(WHITE, false), buttons: null, rank: null, note: 'A housekeeping overall.' };
        if (is(job, 'scullery', 'kitchen', 'cook')) return { kind: 'work', coat: '#9a8fb5', legs: '#9a8fb5', skirt: true, hat: maidCap(), over: apron(is(job, 'cook') ? WHITE : '#d8cfb8'), buttons: null, rank: null, note: 'A print dress and apron: the morning uniform.' };
        return { kind: 'uniform', coat: '#1d1d1d', legs: '#1d1d1d', skirt: true, hat: maidCap(), over: apron(WHITE), buttons: null, rank: null, note: 'The afternoon uniform: black dress, white apron and cap.' };
      }
      if (is(job, 'scullery', 'kitchen')) return { kind: 'work', coat: '#3a3a3a', legs: '#3a3530', hat: '', over: `<path d="M54 43 L60 52 L66 43 Z" fill="${WHITE}"/>`, buttons: '#888', rank: null, note: 'A hall boy\'s shirtsleeves and waistcoat.' };
      if (is(job, 'housemaid', 'headHousemaid') && y < 1940) return { kind: 'uniform', coat: '#2f4f7a', legs: y < 1914 ? '#efe6cf' : '#1d1d1d', hat: '', over: bowTie(WHITE) + `<rect x="54" y="52" width="12" height="20" fill="#e0c060"/><path d="M54 52 V72 M58 52 V72 M62 52 V72 M66 52 V72" stroke="#2f4f7a" stroke-width=".7"/>`, buttons: GOLD, rank: null, note: `A footman's livery in the house colours${y < 1914 ? ', with plush breeches' : ''}.` };
      return { kind: 'work', coat: '#141414', legs: '#2a2a2a', long: is(job, 'housekeeper', 'steward'), hat: '', over: is(job, 'housekeeper', 'steward', 'cook') ? bowTie('#111') : shirtTie('#111'), buttons: null, rank: null, note: is(job, 'housekeeper', 'steward') ? 'The butler\'s black tailcoat.' : 'A valet\'s black coat.' };
    }
    case 'coachman': {
      if (is(job, 'stableboy', 'ostler', 'groom')) return { kind: 'work', coat: '#5a4a3a', legs: '#7a6a4a', hat: flatCap(), over: `<path d="M54 43 L60 52 L66 43 Z" fill="${WHITE}"/>`, buttons: '#888', rank: null, note: 'Stable dress.' };
      if (is(job, 'postilion')) return { kind: 'uniform', coat: '#b3202a', legs: '#efe6cf', hat: `<path d="M48 31 Q48 18 60 17 Q72 18 72 31 Z" fill="#1d1d1d"/><path d="M48 31 Q60 35 74 31" stroke="#1d1d1d" stroke-width="2" fill="none"/>`, over: '', buttons: GOLD, rank: null, note: 'A postilion\'s short jacket and cap.' };
      if (is(job, 'guard')) return { kind: 'uniform', coat: '#b3202a', legs: '#1d1d2b', long: true, hat: topHat('#1d1d1d', true), over: '', buttons: GOLD, rank: null, note: 'The mail guard\'s scarlet, the Royal Mail\'s colour.' };
      return { kind: 'uniform', coat: '#3a2f2a', legs: '#efe6cf', long: true, hat: topHat('#16161a', !is(job, 'proprietor')), over: `<path d="M40 46 Q60 40 80 46 L84 64 Q60 70 36 64 Z" fill="#4a3f3a"/>`, buttons: GOLD, rank: null, note: is(job, 'proprietor') ? 'A coach proprietor\'s greatcoat and top hat.' : 'The coachman\'s caped greatcoat and a top hat with the cockade.' };
    }
    case 'postal': {
      if (!is(job, 'cca', 'carrier', 'bid')) return null;
      if (cc === 'US') {
        if (y < 1868) return null;
        const c = y < 1955 ? '#7f8b99' : '#6f87a3';
        return { kind: 'uniform', coat: c, legs: c, hat: y < 1990 ? peaked(c, '#1d1d1d', SILVER_BTN) : '', over: `<rect x="34" y="66" width="18" height="22" rx="2" fill="#6b4a2b" transform="rotate(-8 43 77)"/>${y >= 1955 ? '<rect x="45" y="104" width="2" height="48" fill="#1d1d1d"/><rect x="73" y="104" width="2" height="48" fill="#1d1d1d"/>' : ''}`, buttons: SILVER_BTN, rank: null, note: y < 1955 ? 'The letter carrier\'s grey, from 1868.' : 'The letter carrier\'s blue-grey, with the stripe.' };
      }
      if (cc === 'GB' && y < 1855) return { kind: 'uniform', coat: '#b3202a', legs: '#1d1d2b', hat: topHat('#16161a'), over: '', buttons: GOLD, rank: null, note: 'The General Post Office\'s scarlet coat.' };
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: cc === 'GB' && y < 1932 ? `<path d="M48 34 L50 14 H70 L72 34 Z" fill="${NAVY}"/><rect x="47" y="30" width="26" height="4" fill="#b3202a"/>` : y < 1995 ? peaked(NAVY, '#b3202a') : '', over: '<path d="M60 46 V104" stroke="#b3202a" stroke-width="1"/>', buttons: GOLD, rank: null, note: cc === 'GB' && y < 1932 ? 'The postman\'s navy with red piping, and the shako.' : 'The postman\'s navy and red.' };
    }
    case 'railroad': {
      if (is(job, 'brakeman', 'engineer', 'senior', 'expressEngineer')) {
        if (y >= 1990) return { kind: 'work', coat: '#4a6a9a', legs: '#2f3f5a', hat: knit('#2f3f5a'), over: hiVis(), buttons: null, rank: null, note: 'A railroader\'s high-visibility vest.' };
        return { kind: 'work', coat: '#4a5a6a', legs: '#3d5a80', hat: `<path d="M46 32 Q46 17 60 17 Q74 17 74 32 Z" fill="#3d5a80"/><path d="M50 18 V32 M55 17 V32 M60 17 V32 M65 17 V32 M70 18 V32" stroke="#fff" stroke-width=".6" opacity=".7"/><path d="M44 32 Q60 36 76 32" stroke="#3d5a80" stroke-width="3" fill="none"/>`, over: hickory(), buttons: null, rank: null, note: 'Hickory-stripe overalls and cap: the engineman\'s dress.' };
      }
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD), over: shirtTie() + doubleBreast(GOLD), buttons: null, rank: 'cap', note: 'The conductor\'s blue suit and cap.' };
    }
    case 'steamRailway': {
      if (is(job, 'inspector', 'shedMaster', 'superintendent')) return { kind: 'work', coat: '#1d1d1d', legs: '#2a2a2a', hat: bowler(), over: shirtTie('#1d1d1d'), buttons: null, rank: null, note: 'A locomotive man promoted to the bowler hat.' };
      return { kind: 'work', coat: '#2f4a7a', legs: '#2f4a7a', hat: peaked('#141414', '#141414', null), over: smudges() + neckerchief(WHITE), buttons: '#888', rank: null, note: 'Blue cotton jacket and overalls, and the greasetop cap.' };
    }
    case 'transit': {
      if (!is(job, 'trainee', 'operator', 'senior', 'rail')) return null;
      return y < 1990 ? { kind: 'uniform', coat: '#46566e', legs: '#46566e', hat: peaked('#46566e', '#1d1d1d', SILVER_BTN), over: shirtTie(), buttons: SILVER_BTN, rank: null, note: 'The operator\'s jacket and cap.' } : { kind: 'uniform', coat: '#8fb3d9', legs: NAVY, hat: '', over: shirtTie(NAVY, '#8fb3d9'), buttons: null, rank: null, note: 'The operator\'s shirt and tie.' };
    }
    case 'telegraph': {
      if (!is(job, 'messenger') || y < 1870) return null;
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: pillbox(NAVY), over: '<rect x="40" y="88" width="42" height="3" fill="#6b4a2b"/>', buttons: GOLD, rank: null, note: 'The telegraph boy\'s tunic and pillbox cap.' };
    }
    case 'milkRound': {
      if (!is(job, 'boy', 'roundsman', 'relief', 'senior')) return null;
      return { kind: 'work', coat: WHITE, legs: '#3a3a4a', hat: y < 1990 ? peaked(NAVY, NAVY, null) : '', over: shirtTie(NAVY), buttons: '#ccc', rank: null, note: 'The roundsman\'s white coat.' };
    }
    case 'docks': {
      if (is(job, 'foreman', 'superintendent')) return y < 1965 ? { kind: 'work', coat: '#2a2a2a', legs: '#2a2a2a', hat: bowler(), over: shirtTie('#1d1d1d'), buttons: null, rank: null, note: 'The dock foreman\'s bowler: the hat that picked the men at the call-on.' } : null;
      if (is(job, 'dockmaster', 'portManager')) return null;
      return { kind: 'work', coat: '#3a3530', legs: '#3a3530', hat: y >= 1975 ? hardHat('#e8c21a') : flatCap(), over: (y >= 1995 ? hiVis() : `<path d="M54 43 L60 52 L66 43 Z" fill="#c9c0aa"/>`) + `<path d="M74 60 l6 8" stroke="#888" stroke-width="1.4"/>`, buttons: null, rank: null, note: y >= 1975 ? 'Hard hat and work clothes.' : 'A docker\'s flat cap, waistcoat and hook.' };
    }
    case 'coalMining': {
      if (is(job, 'undermanager', 'manager', 'agent')) return null;
      const official = is(job, 'deputy', 'overman');
      return { kind: 'work', coat: '#2f2f2f', legs: '#2a2a2a', hat: y < 1920 ? flatCap('#2a2a2a') : hardHat(official ? '#f2f2f2' : '#1a1a1a', true), over: smudges() + (y >= 1995 ? hiVis() : '') + (official ? '<rect x="70" y="80" width="7" height="12" rx="2" fill="#c9ced6"/>' : ''), buttons: null, rank: null, note: y < 1920 ? 'Pit clothes and a cloth cap.' : official ? 'A pit official\'s white helmet, cap lamp and flame safety lamp.' : 'Pit clothes, helmet and cap lamp.' };
    }
    case 'ironworking': case 'carpentry': case 'craneOperator': case 'lineworker': case 'oilGas': case 'welding': {
      if (mgmt) return null;
      const oil = pid === 'oilGas';
      return { kind: 'work', coat: oil && y >= 1990 ? '#b3202a' : '#4a6a9a', legs: oil && y >= 1990 ? '#b3202a' : '#2f3f5a', hat: y < 1933 ? flatCap() : hardHat(y < 1960 ? '#b8bcc2' : pid === 'lineworker' ? WHITE : '#e8c21a'), over: (y >= 1995 && !oil ? hiVis() : '') + (pid === 'lineworker' ? '<rect x="40" y="88" width="42" height="4" fill="#6b4a2b"/>' : ''), buttons: null, rank: null, note: y < 1933 ? 'Work clothes and a cap.' : `A hard hat${y >= 1995 ? ' and high-visibility vest' : ''}.` };
    }
    case 'fishing': case 'whaling': {
      if (is(job, 'captain', 'fleetCaptain', 'mate', 'agent', 'fleetManager')) return is(job, 'agent', 'fleetManager') ? null : { kind: 'work', coat: NAVY, legs: '#2a2a3a', hat: y < 1950 ? peaked(NAVY, NAVY, null) : knit(NAVY), over: doubleBreast('#222'), buttons: null, rank: null, note: 'A skipper\'s pea coat.' };
      const oil = y < 1900 ? '#3a3a2a' : '#e8c21a';
      return { kind: 'work', coat: oil, legs: oil, hat: souwester(oil), over: '', buttons: null, rank: null, note: y < 1900 ? 'Tarred oilskins and a sou\'wester.' : 'Yellow oilskins and a sou\'wester.' };
    }
    case 'funeral': {
      return { kind: 'work', coat: '#111', legs: y < 1950 ? '#4a4a52' : '#111', long: y < 1950, hat: y < 1950 ? topHat() : '', over: shirtTie('#111'), buttons: null, rank: null, note: y < 1950 ? 'Mourning dress: the black coat and top hat.' : 'The undertaker\'s black.' };
    }
    case 'clergy': {
      return { kind: 'vestments', coat: '#141414', legs: '#141414', long: y < 1900, hat: '', over: y >= 1865 ? romanCollar() : bands(), buttons: null, rank: null, note: y >= 1865 ? 'Clerical black and the collar.' : 'Clerical black and preaching bands.' };
    }
    case 'anglicanClergy': {
      const bishop = is(job, 'suffragan', 'bishop', 'archbishop');
      return { kind: 'vestments', coat: bishop && y >= 1900 ? '#5b2a6b' : '#141414', legs: bishop && y >= 1900 ? '#5b2a6b' : '#141414', long: true, hat: '', over: (y >= 1865 ? romanCollar() : bands()) + (bishop ? pectoral() : ''), buttons: null, rank: null, note: bishop ? 'A bishop\'s purple cassock and pectoral cross.' : 'The cassock and collar.' };
    }
    case 'catholicClergy': case 'jesuits': case 'romanCuria': {
      const cardinal = is(job, 'cardinal', 'prefect');
      const bishop = is(job, 'auxBishop', 'bishop', 'archbishop', 'secretary', 'general');
      const mons = is(job, 'monsignor', 'vicarGeneral', 'underSecretary', 'adjunct', 'auditor');
      const trim = cardinal ? '#c0242f' : bishop ? '#8a2252' : mons ? '#8a2252' : null;
      const jesuit = pid === 'jesuits';
      return { kind: 'vestments', coat: cardinal ? '#b3202a' : '#141414', legs: cardinal ? '#b3202a' : '#141414', long: true, hat: cardinal ? zucchetto('#c0242f') : bishop && !jesuit ? zucchetto('#7a1f5a') : '', over: romanCollar() + (trim && !jesuit ? piping(trim) + sash(cardinal ? '#c0242f' : '#7a1f5a') : jesuit ? sash('#141414') : '') + ((bishop || cardinal) && !jesuit ? pectoral() : ''), buttons: null, rank: null, note: cardinal ? 'A cardinal\'s scarlet.' : bishop && !jesuit ? 'A bishop\'s cassock with amaranth piping, purple sash and zucchetto.' : mons ? 'A monsignor\'s piped cassock and purple sash.' : jesuit ? 'The Jesuit cassock and cincture.' : 'The cassock and Roman collar.' };
    }
    case 'privateSecurity': {
      if (is(job, 'executive', 'lossPrevention', 'director', 'cso')) return null;
      return y < 2000 ? { kind: 'uniform', coat: '#5a6270', legs: '#2a2f3a', hat: peaked('#2a2f3a', '#2a2f3a', SILVER_BTN), over: shirtTie('#1d1d1d', '#5a6270'), buttons: SILVER_BTN, rank: 'shoulder', note: 'The security officer\'s shirt and cap.' } : { kind: 'uniform', coat: '#1d1d1d', legs: '#1d1d1d', hat: '', over: '<rect x="66" y="52" width="10" height="4" fill="#ddd"/>' + belt('#111'), buttons: null, rank: 'shoulder', note: 'Security black.' };
    }
    case 'tsa': {
      if (y < 2002 || is(job, 'airMarshal')) return null;
      const shirt = y < 2008 ? '#f2f2f2' : '#3a5aa8';
      return { kind: 'uniform', coat: shirt, legs: NAVY, hat: '', over: shirtTie(NAVY, shirt), buttons: null, rank: 'shoulder', note: y < 2008 ? 'The TSA\'s first white shirts.' : 'The royal blue shirt and metal badge, from 2008.' };
    }
    case 'swissGuard': {
      return { kind: 'uniform', coat: '#1f3f8f', legs: '#1f3f8f', hat: beret('#1d1d1d'), over: swissStripes() + ruff(), buttons: null, rank: 'sleeve', ribbons: true, gala: { hat: morion(), over: swissStripes() + ruff() + `<path d="M30 92 L22 140" stroke="#c9ced6" stroke-width="2"/>` }, note: 'The Guard\'s blue, red and yellow, worn on duty with the black beret; on gala days the morion with its plume and the ruff.' };
    }
    case 'parkService': case 'forester': case 'gameWarden': {
      if (pid === 'parkService' && y < 1916) return null;
      const us = cc === 'US';
      if (!us) return { kind: 'uniform', coat: '#4a5a3a', legs: '#4a5a3a', hat: ['DE', 'AT'].includes(cc) ? `<path d="M47 31 Q48 16 60 15 Q72 16 73 31 Z" fill="#3f4f33"/><ellipse cx="60" cy="31" rx="17" ry="3" fill="#3f4f33"/><path d="M70 22 L78 12" stroke="#2f6b3a" stroke-width="2"/>` : peaked('#3f4f33', '#3f4f33', GOLD), over: shirtTie('#2a3a22', '#c9c6a8'), buttons: GOLD, rank: 'sleeve', note: ['DE', 'AT'].includes(cc) ? 'The forester\'s green loden and feathered hat.' : 'The forest service\'s green.' };
      const coat = pid === 'parkService' ? '#a39c86' : pid === 'forester' ? '#5f6a4a' : '#6b6a4a';
      return { kind: 'uniform', coat, legs: '#3f4f33', hat: pid === 'gameWarden' && y >= 1970 ? peaked('#3f4f33', '#3f4f33', GOLD) : flatBrim('#8a6f4a'), over: shirtTie('#3f4f33', coat), buttons: '#6b4a2b', rank: 'sleeve', note: pid === 'parkService' ? 'The ranger\'s grey and green, and the flat hat.' : 'Green and khaki, and the flat hat.' };
    }
    case 'lamplighter': {
      if (!is(job, 'lamplighter', 'stoker')) return null;
      return { kind: 'work', coat: '#4a3f33', legs: '#3a3530', hat: flatCap('#2a2a2a'), over: is(job, 'lamplighter') ? '<path d="M84 50 L96 12" stroke="#6b4a2b" stroke-width="2"/><circle cx="96" cy="11" r="1.6" fill="#ffb84a"/>' : smudges(), buttons: '#888', rank: null, note: is(job, 'lamplighter') ? 'A lamplighter with his pole.' : 'Retort-house clothes.' };
    }
    default: return null;
  }
}
