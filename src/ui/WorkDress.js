/**
 * Dress for work drawn on the civilian figure (ui/Civilian.js), from its own wardrobe
 * (ui/CivilianDress.js dressPlan): the trades whose dress was a way of wearing ordinary clothes (the
 * cooper's leather apron, the herring girl's oilskin and headscarf, the Land Girl's breeches and
 * jersey, the Missionaries of Charity's white sari with its blue border), and business dress for the
 * office: the frock coat, then the lounge suit, the office girl's blouse and skirt, the power suit,
 * business casual from the 1990s and the hoodie in tech from the 2000s, set by class and rank.
 *
 *   workDress(state, job, K)  a trade's dress (kind 'work' | 'uniform' | 'vestments'), or null
 *   ownDress(state, job, K)   ordinary dress for the job (kind 'own': not a uniform), always
 *   facultyOf(state)          the faculty of your highest degree and its hood colour
 *
 * Each outfit carries `civilian`, a plan for the civilian figure, with the trade's kit drawn on top
 * (plan.overBody in figure coordinates, plan.overHead in the head's). K is ui/Workwear.js's parts.
 */
import { dressPlan, roll } from './CivilianDress.js';
import { yearNow } from '../modules/world/Eras.js';
import { getProfession } from '../modules/career/JobTrees.js';
import { faithTradition } from '../modules/people/Appearance.js';

const WHITE = '#f6f6f4';
const NAVY = '#1d2540';
const GOLD = '#d4a017';
const WEST = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'ZA', 'FR', 'BE', 'NL', 'DE', 'AT', 'CH', 'DK', 'SE', 'NO', 'FI', 'IS', 'LU', 'IT', 'ES', 'PT', 'GR', 'AR', 'UY', 'CL', 'BR', 'IL'];
const SOVIET = ['RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'TJ', 'KG', 'TM'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'LK', 'NP'];
const CROWN = ['GB', 'IE', 'AU', 'NZ', 'IN', 'ZA'];
const pick = (key, what, list) => list[Math.floor(roll(key, what) * list.length) % list.length];

/* ------------------------------------------------------------------ kit (figure coordinates) */
const headset = (boom = true) => `<path d="M48.4 27 Q49 15.6 60 15.2 Q71 15.6 71.6 27" stroke="#9aa0a8" stroke-width="1.5" fill="none"/><rect x="69.4" y="25.2" width="4.6" height="7" rx="1.8" fill="#1d1d1d" stroke="#9aa0a8" stroke-width=".5"/>${boom ? '<path d="M71 31 Q70.6 37 64.4 37.2" stroke="#2a2a2a" stroke-width=".9" fill="none"/><circle cx="64" cy="37.2" r="1.2" fill="#2a2a2a"/>' : ''}`;
const lanyard = (c = '#1f4f8a') => `<path d="M54.6 44 L58.4 62 M65.4 44 L61.6 62" stroke="${c}" stroke-width=".9"/><rect x="56.6" y="61.6" width="6.8" height="8.6" rx=".8" fill="#f6f6f2" stroke="#888" stroke-width=".4"/><rect x="57.6" y="62.8" width="4.8" height="3" fill="#8fa9c8"/>`;
const beltBadge = () => `<rect x="43" y="92" width="34" height="2.6" fill="#1d1d1d"/><path d="M67 90 L70 89 L73 90 V93.4 Q73 95.4 70 96.6 Q67 95.4 67 93.4 Z" fill="${GOLD}" stroke="rgba(0,0,0,.4)" stroke-width=".4"/>`;
const camera = (press = false) => `<path d="M48 46 L56 62 M72 46 L64 62" stroke="#2a2a2a" stroke-width=".8"/><rect x="52" y="60" width="16" height="10" rx="1.4" fill="#2a2a2e"/><circle cx="60" cy="65" r="3.4" fill="#5a6a7a" stroke="#111" stroke-width=".8"/>${press ? '<rect x="66" y="52" width="6" height="8" rx="1" fill="#c9ced6"/><circle cx="69" cy="52" r="3" fill="#e8e8e0" stroke="#888" stroke-width=".4"/>' : ''}`;
const sampleCase = (c = '#5a3a22') => `<rect x="80" y="100" width="15" height="12" rx="1.2" fill="${c}" stroke="#2a1a10" stroke-width=".5"/><path d="M84.6 100 Q87.5 96.6 90.4 100" stroke="#2a1a10" stroke-width="1" fill="none"/>`;
const sleeveProtectors = () => '<path d="M28.7 74 L39.7 74 L39.6 93 L28.6 93 Z M80.3 74 L91.3 74 L91.4 93 L80.4 93 Z" fill="#1c1c20" stroke="rgba(0,0,0,.4)" stroke-width=".4"/>';
const eyeshade = () => '<path d="M46.6 25.6 Q60 19.4 73.4 25.6 L76 30 Q60 24.6 44 30 Z" fill="#2f8a4a" fill-opacity=".8"/><path d="M48 25.4 Q60 18.6 72 25.4" stroke="#1d1d1d" stroke-width=".8" fill="none"/>';
const whistle = () => '<path d="M55 44 L60 60 L65 44" stroke="#c0281c" stroke-width=".8" fill="none"/><rect x="58.2" y="59.6" width="4.6" height="2.4" rx="1" fill="#c9ced6"/>';
const tongs = () => '<path d="M86 100 L90 118 M86 100 L82 118 M82 118 Q86 124 90 118" stroke="#3a3a3a" stroke-width="1.4" fill="none"/>';
const iceBlock = () => '<rect x="78" y="112" width="16" height="12" fill="#cfe6f2" fill-opacity=".9" stroke="#8ab4c8" stroke-width=".6"/>';
const shoulderPad = () => '<path d="M74 46 Q86 44 90 54 L88 70 L76 66 Z" fill="#6b4226" stroke="#3a2210" stroke-width=".5"/>';
const iceSaw = () => '<path d="M86 96 L96 146" stroke="#8a8f96" stroke-width="2.4"/><path d="M84 92 L90 92" stroke="#5a3a1a" stroke-width="2.4"/>';
const whip = () => '<path d="M86 98 L94 56 Q100 40 88 30" stroke="#3a2a1a" stroke-width="1" fill="none"/>';
const sweepBrush = () => '<path d="M92 100 L98 40" stroke="#5a3a1a" stroke-width="1.6"/><circle cx="98" cy="36" r="6" fill="#1d1d1d"/><path d="M92 36 H104 M98 30 V42 M94 32 L102 40 M102 32 L94 40" stroke="#333" stroke-width=".8"/><circle cx="28" cy="90" r="4.4" fill="none" stroke="#3a3a3a" stroke-width="1.2"/>';
const soot = () => '<circle cx="52" cy="70" r="3.6" fill="#000" opacity=".28"/><circle cx="68" cy="88" r="4.4" fill="#000" opacity=".22"/><circle cx="50" cy="120" r="3" fill="#000" opacity=".2"/>';
const sootFace = () => '<circle cx="55" cy="34" r="2.4" fill="#000" opacity=".25"/><circle cx="66" cy="27" r="2" fill="#000" opacity=".2"/>';
const leatherApron = () => '<path d="M46 54 L74 54 L77 132 L43 132 Z" fill="#6b4226" stroke="#3a2210" stroke-width=".5"/><path d="M52 54 L50 45 M68 54 L70 45" stroke="#6b4226" stroke-width="2"/>';
const adze = () => '<path d="M86 98 L88 118" stroke="#5a3a1a" stroke-width="2"/><path d="M84 117 Q88 122 93 117" stroke="#8a8f96" stroke-width="2.4" fill="none"/>';
const loadOnHead = (c = '#c8b48a') => `<rect x="47" y="8" width="26" height="10" rx="2" fill="${c}" stroke="#6b5a3a" stroke-width=".6"/><path d="M47 13 H73 M60 8 V18" stroke="#6b5a3a" stroke-width=".6"/>`;
const bundleOnHead = () => '<ellipse cx="60" cy="14" rx="15" ry="6.6" fill="#f2eee4" stroke="#b8b0a0" stroke-width=".6"/><path d="M50 12 Q60 18 70 12" stroke="#b8b0a0" stroke-width=".6" fill="none"/>';
const rifle = () => '<path d="M88 100 L96 34" stroke="#3a2a1a" stroke-width="2"/><path d="M94 46 L97 24" stroke="#4a4a4a" stroke-width="1.2"/>';
const kora = () => '<circle cx="40" cy="108" r="10" fill="#b8863a" stroke="#6b4a1a" stroke-width=".8"/><path d="M40 98 L30 40" stroke="#6b4a1a" stroke-width="1.6"/><path d="M36 102 L31 46 M44 102 L32 44" stroke="#e8e0c8" stroke-width=".3"/>';
const staff = () => '<path d="M88 100 L92 44" stroke="#5a3a1a" stroke-width="1.8"/><circle cx="92" cy="43" r="2" fill="#d4a017"/>';
const creel = () => '<path d="M74 48 L92 50 L90 82 L76 80 Z" fill="#9a7a4a" stroke="#5a4020" stroke-width=".6"/><path d="M75 56 L91 58 M75 64 L91 66 M75 72 L90 74" stroke="#5a4020" stroke-width=".5"/>';
const cloots = () => '<path d="M30.6 95 H37.4 M30.6 97.6 H37.4 M82.6 95 H89.4 M82.6 97.6 H89.4" stroke="#f6f4ee" stroke-width="1.2"/>';
const oilskinApron = (c = '#8a7a4a') => `<path d="M48 52 L72 52 L74 88 L78 142 L42 142 L46 88 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/><path d="M48 52 L45 46 M72 52 L75 46" stroke="${c}" stroke-width="1.6"/>`;
const gutKnife = () => '<path d="M86 100 L88 108" stroke="#5a3a1a" stroke-width="2"/><path d="M88 108 L90 114" stroke="#c9ced6" stroke-width="1.4"/>';
const canary = () => '<circle cx="60" cy="30" r="11" fill="#e8c838" opacity=".32"/>';
const armband = (c = '#2f5a2f', mark = '#c0281c') => `<rect x="80.4" y="58" width="11" height="5" fill="${c}"/><circle cx="85.9" cy="60.5" r="1.4" fill="${mark}"/>`;
const crucifix = () => '<path d="M72 48 V56 M69.4 50.6 H74.6" stroke="#1d1d1d" stroke-width="1.1"/>';
const bigCross = () => '<path d="M60 54 V66 M56 58 H64" stroke="#1d1d1d" stroke-width="1.4"/><path d="M55 44 L60 54 L65 44" stroke="#1d1d1d" stroke-width=".5" fill="none"/>';
const book = () => '<rect x="80" y="96" width="9" height="12" rx=".6" fill="#1d1d1d"/><path d="M84.5 99 V105 M82.6 101 H86.4" stroke="#d4a017" stroke-width=".6"/>';
const tyvekHood = () => '<path d="M46.6 38 Q44 16 60 15 Q76 16 73.4 38 L70.6 35 Q71 23 60 22.6 Q49 23 49.4 35 Z" fill="#f6f6f2" stroke="#b8bcc2" stroke-width=".5"/><rect x="54" y="33" width="12" height="6" rx="2" fill="#e8ecef" stroke="#9aa3ad" stroke-width=".4"/>';
const tyvekSeams = () => '<path d="M60 44 V104 M40 104 H80" stroke="#c8ccd2" stroke-width=".5"/>';
const gloves = () => '<circle cx="34" cy="96.6" r="4.9" fill="#4a7ab8"/><circle cx="86" cy="96.6" r="4.9" fill="#4a7ab8"/>';
const backWord = (w, c = '#e8c21a') => `<text x="60" y="${w.length > 8 ? 78 : 80}" font-size="${w.length > 14 ? 3.2 : w.length > 8 ? 4.2 : 6}" font-weight="800" text-anchor="middle" fill="${c}" font-family="sans-serif">${w}</text>`;
const tacVest = (w) => `<path d="M42 48 L78 48 L79 100 L41 100 Z" fill="#1d1f22" stroke="#000" stroke-width=".4"/><rect x="46" y="84" width="9" height="10" fill="#2a2d31"/><rect x="65" y="84" width="9" height="10" fill="#2a2d31"/>${backWord(w)}`;
const polo = (c) => `<path d="M54 43.4 L60 48.4 L57.4 51 L52.8 45.4 Z M66 43.4 L60 48.4 L62.6 51 L67.2 45.4 Z" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width=".4"/>`;
const crest = (c = '#e8c21a') => `<path d="M66 56 L72 56 L72 61 Q69 64 66 61 Z" fill="${c}"/>`;
const iron = () => '<path d="M80 106 L94 106 L92 98 Q86 96 82 100 Z" fill="#3a3a3a"/><path d="M84 98 Q87 93 90 98" stroke="#5a3a1a" stroke-width="1.2" fill="none"/>';
const pinCushion = () => '<circle cx="34" cy="90.6" r="2.6" fill="#c0281c"/><path d="M33 88.6 L32 87 M35 88.6 L36 87" stroke="#c9ced6" stroke-width=".4"/>';
const tape = () => '<path d="M50 46 Q52 70 48 92 M70 46 Q68 70 72 92" stroke="#e8c21a" stroke-width="1.4" fill="none"/>';
const notebook = () => '<rect x="81" y="94" width="8" height="10" fill="#f2eee4" stroke="#888" stroke-width=".4"/><path d="M82.4 97 H87.6 M82.4 99.4 H87.6" stroke="#888" stroke-width=".3"/>';
const pressCard = () => '<rect x="64" y="20.4" width="5" height="3.4" fill="#f6f6f2" stroke="#888" stroke-width=".3"/>';
const badgePin = (c = '#c0281c') => `<path d="M69 54 L73 54 L73 57.4 L71 58.6 L69 57.4 Z" fill="${c}" stroke="${GOLD}" stroke-width=".5"/>`;
const clipboard = () => '<rect x="80" y="92" width="11" height="14" rx=".8" fill="#8a6a3a"/><rect x="81.4" y="94" width="8.2" height="11" fill="#f6f6f2"/>';
const tripod = () => '<path d="M92 100 L88 150 M92 100 L96 150 M92 100 L100 148" stroke="#c8a040" stroke-width="1.2"/><rect x="88" y="94" width="8" height="6" fill="#2a2a2e"/>';
const vestOver = (c) => `<path d="M41 48 Q50 44 55.6 44 L57 104 L40 104 Z M79 48 Q70 44 64.4 44 L63 104 L80 104 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>`;
const coatOver = (c, hem = 120) => `<path d="M39 46 Q60 40 81 46 L84 ${hem} L36 ${hem} Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/><path d="M60 46 V${hem}" stroke="rgba(0,0,0,.25)" stroke-width=".7"/><path d="M40.6 45.8 Q31.4 46 29 52.6 L28.6 93 L39.6 93 L40.4 52 Z M79.4 45.8 Q88.6 46 91 52.6 L91.4 93 L80.4 93 L79.6 52 Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>`;
const pocketSquare = () => '<path d="M66.4 56 L72.6 55 L71.6 52.4 L69.6 54 L68.4 52 Z" fill="#f6f6f2" stroke="#b8b0a0" stroke-width=".3"/><path d="M65.6 56.2 L73.4 55" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>';
const pearls = () => `<path d="M53.4 44.6 Q60 52 66.6 44.6" fill="none" stroke="#f6f4ee" stroke-width="1.5" stroke-dasharray="1.1 .5" stroke-linecap="round"/>`;
const headHat = (svg) => `<g transform="translate(0 -9)">${svg}</g>`;
const NOHAT = { kind: 'none' };

/* ------------------------------------------------------------------ plans */
const baseP = () => ({ id: 'work', name: '', top: { c: '#f2eee4' }, sleeves: 'long', neck: 'collar', legs: { kind: 'trousers', c: '#2e2f33' }, skirt: null, shoes: 'black', hat: null, veil: null, extras: [] });
const mk = (o) => ({ ...baseP(), ...o, extras: (o.extras ?? []).filter(Boolean) });
const S = (wy, hy, c, shape = 'a', more = {}) => ({ wy, hy, wt: 14, wh: 22, shape, c, ...more });

/** The job as the drawings see it. */
function ctxOf(state, job) {
  const c = state.character;
  const p = getProfession(job.professionId);
  const levels = p?.levels ?? [];
  const lv = job.acting?.levelId ?? job.levelId ?? '';
  const i = levels.findIndex((l) => l.id === lv);
  const share = i < 0 || levels.length < 2 ? 0 : i / (levels.length - 1);
  const y = yearNow(state);
  const age = Math.max(26, c.age ?? 35);
  return {
    state, job, p, pid: p?.template ?? job.professionId, lv, share, y, cc: c.countryId ?? 'US', female: c.gender === 'female', age,
    mgmt: job.track === 'mgmt' || levels[i]?.track === 'mgmt', key: `${c.firstName}${c.lastName}${c.birthYear}`,
    fy: age >= 55 ? y - Math.min(20, Math.round((age - 45) * 0.6)) : y, trad: faithTradition(state),
  };
}
const civ = (x, tier = 'middle', occasion = 'everyday') => dressPlan({ y: x.y, cc: x.cc, female: x.female, age: x.age, tier, occasion, key: x.key, trad: x.trad });
const west = (plan, x) => WEST.includes(x.cc) && !['kapote', 'tzniut'].includes(plan.id);

/* ------------------------------------------------------------------ business dress */
const CASUAL = new Set(['flares', 'jeansJacket', 'shellSuit', 'baggy', 'grunge', 'jeansTee', 'hoodie', 'athleisure', 'hippie', 'greaser', 'teddyBoy', 'mod', 'oxfordBags', 'flaresWoman', 'maxiDress', 'leggings80', 'jeans90s', 'slipDress', 'lowRise', 'jeansTop', 'skinnyJeans', 'wideLeg', 'miniSkirt', 'workman1900', 'workman1930', 'workman1950', 'fustian', 'smockFrock', 'labourer1800', 'printDress1850', 'bedgown', 'warWork']);
const SUITS = ['#1c1c22', '#262b40', '#2e2f33', '#33363d'];
const manSuit = (x, name, more = {}) => { const c = pick(x.key, `bsuit${Math.floor(x.fy / 10)}`, SUITS); return mk({ id: 'businessSuit', name, neck: 'lapelsTie', tie: pick(x.key, 'btie', ['#5a1a1a', '#1a2a4a', '#2a2a2a', '#6a4a1a']), legs: { kind: x.fy >= 2005 ? 'narrow' : 'trousers', c }, shoes: 'black', ...more, top: { c, ...(more.top ?? {}) } }); };
const womanSuit = (x, name, more = {}) => { const c = pick(x.key, `wsuit${Math.floor(x.fy / 10)}`, ['#1c1c22', '#262b40', '#3a3a40', '#5a2a3a', '#2a3a4a']); return mk({ id: 'skirtSuit', name, top: { c, fit: 104, square: x.fy >= 1980 && x.fy < 1995 }, neck: 'lapelsBlouse', skirt: S(104, x.fy < 1960 ? 134 : 128, c, 'straight', { wt: 16, wh: 17 }), legs: { kind: 'hosiery' }, shoes: 'heels', ...more }); };
const officeBlouse = (x, hem = 152) => mk({ id: 'officeBlouse', name: 'the office girl\'s white blouse and dark skirt', top: { c: '#f6f4ee', fit: 86 }, sleeves: x.fy < 1900 ? 'leg' : 'bishop', neck: x.fy < 1915 ? 'highCollar' : 'collarWhite', skirt: S(86, hem, pick(x.key, 'obs', ['#1c1c22', '#2a2f40', '#3a2e28']), x.fy < 1915 ? 'a' : 'straight', { wt: 13, wh: x.fy < 1915 ? 26 : 20 }), legs: { kind: 'hosiery' }, shoes: 'black', extras: ['belt:#1a1a1a'] });
const blouseTrousers = (x) => mk({ id: 'blouseTrousers', name: 'a blouse and tailored trousers', top: { c: pick(x.key, 'btb', ['#f2eee4', '#dfe8f2', '#e8d8e0', '#2d3436']) }, neck: 'collar', legs: { kind: 'narrow', c: pick(x.key, 'btl', ['#1c1c22', '#3a3a40', '#4a4038']) }, shoes: 'flats' });
const businessCasual = (x) => mk({ id: 'businessCasual', name: 'business casual: chinos and an open collar', top: { c: pick(x.key, 'oxf', ['#dfe8f2', '#f2eee4', '#c8d8e8']) }, neck: 'collar', legs: { kind: 'trousers', c: '#b8a880' }, shoes: 'brown' });

/**
 * Business dress for this job, era and place: the civilian wardrobe at the job's class, with the office's
 * rules laid over it in the West (no flares or jeans at the desk; a suit for the law and the City).
 */
function businessPlan(x, style, tier) {
  const formal = style === 'formal' || tier === 'upper';
  const plan = civ(x, tier, formal ? 'best' : 'everyday');
  if (!west(plan, x)) return plan;
  const { fy, female } = x;
  const junior = x.share < 0.5 && !x.mgmt;
  if (style === 'tech' && !female) {
    if (fy >= 1955 && fy < 1975) return manSuit(x, 'the white shirt, dark suit and narrow tie of the computer room');
    if (fy >= 2005 && !x.mgmt) return mk({ id: 'techHoodie', name: 'a hoodie, jeans and trainers: the tech uniform', top: { c: pick(x.key, 'thd', ['#2d3436', '#3a3a4a', '#4a5a6a', '#1f3a5a']) }, neck: 'hood', legs: { kind: 'jeans', c: '#34496e', slim: fy >= 2008 }, shoes: 'trainers', extras: ['pouch'] });
    if (fy >= 2005) return mk({ id: 'blazerTee', name: 'a blazer over a T-shirt', top: { c: '#2d3436' }, neck: 'crew', legs: { kind: 'jeans', c: '#34496e', slim: true }, shoes: 'brown', jacket: { c: pick(x.key, 'bzt', ['#262b40', '#33363d']), kind: 'openJacket' } });
    if (fy >= 1975) return businessCasual(x);
  }
  if (style === 'tech' && female && fy >= 2005) return mk({ id: 'techWoman', name: 'jeans and a hoodie', top: { c: pick(x.key, 'thw', ['#2d3436', '#5a4a6a', '#4a5a6a']) }, neck: 'hood', legs: { kind: 'jeans', c: '#34496e', slim: true }, shoes: 'trainers' });
  if (!female) {
    if (formal && fy >= 1990) {
      // The City and the law kept the suit and tie; Wall Street's fleece vest over a shirt from about 2010.
      if (style === 'formal' && x.pid === 'finance' && x.cc === 'US' && fy >= 2010 && x.share < 0.8) return { ...businessCasual(x), id: 'fleeceVest', name: 'the fleece vest over a button-down shirt', legs: { kind: 'narrow', c: '#2e2f33' }, shoes: 'black', overBody: vestOver('#1f2a3a') };
      return manSuit(x, fy >= 2010 ? 'a slim dark suit and tie' : 'a dark suit and tie');
    }
    if (CASUAL.has(plan.id)) {
      if (fy < 1965) return manSuit(x, 'a lounge suit');
      if (fy < 1980) return manSuit(x, 'a suit with wide lapels and a wide tie', { top: { wide: true }, legs: { kind: 'flares', c: pick(x.key, `bsuit${Math.floor(fy / 10)}`, SUITS) } });
      if (fy < 1990) return manSuit(x, 'a power suit', { top: { broad: true } });
      return junior || fy >= 2000 ? businessCasual(x) : manSuit(x, 'a dark suit and tie');
    }
    return plan;
  }
  // Women at work: the typewriter brought them into the office from the 1880s.
  if (fy >= 1880 && fy < 1915) return officeBlouse(x);
  if (fy >= 1930 && fy < 1941 && plan.id === 'biasCut') return officeBlouse(x, 136);
  if (formal && fy >= 1941) {
    if (fy >= 2010) return { ...blouseTrousers(x), id: 'trouserSuit', name: 'a trouser suit', jacket: { c: pick(x.key, 'tsj', ['#1c1c22', '#262b40', '#3a3a40']), kind: 'openJacket' } };
    if (fy >= 1980 && fy < 1990) return womanSuit(x, 'a power suit with shoulder pads', { top: { c: pick(x.key, 'pw', ['#c0392b', '#1f3a93', '#151515', '#6c3483']), broad: true, fit: 108 } });
    return womanSuit(x, fy < 1990 ? 'a tailored skirt suit' : 'a skirt suit');
  }
  if (CASUAL.has(plan.id)) {
    if (fy < 1880) return plan;
    if (fy < 1970) return officeBlouse(x, 128);
    if (fy < 1980) return { ...blouseTrousers(x), id: 'trouserSuit70', name: 'a trouser suit with flares', legs: { kind: 'flares', c: pick(x.key, 'ts70', ['#6a4a2a', '#2a3a5a', '#5a2a2a']) }, jacket: { c: pick(x.key, 'ts70', ['#6a4a2a', '#2a3a5a', '#5a2a2a']), kind: 'openJacket' } };
    if (fy < 1990) return womanSuit(x, 'a power suit with shoulder pads', { top: { c: pick(x.key, 'pw', ['#c0392b', '#1f3a93', '#151515', '#6c3483']), broad: true, fit: 108 } });
    return junior && roll(x.key, 'wbc') < 0.5 ? blouseTrousers(x) : womanSuit(x, 'a skirt and jacket');
  }
  return plan;
}

const FORMAL = new Set(['law', 'prosecution', 'publicDefender', 'finance', 'foreignService', 'maltaDiplomacy', 'centralBank', 'intlFinance', 'intlJustice', 'courts', 'legislativeService', 'ministry', 'unSecretariat', 'euInstitutions', 'nato', 'oecd', 'wto', 'interpol', 'commonwealthSec', 'africanUnion', 'aseanSec', 'oas', 'councilOfEurope', 'accounting', 'actuary', 'caseOfficer', 'regulatory', 'oig', 'nizamService', 'stateCivilService', 'tradingCompany', 'revenue', 'countyTreasurer']);
const TECH = new Set(['tech', 'gameDevelopment', 'aiOps', 'cybersecurity', 'dataScience', 'sigint']);
const CREATIVE = new Set(['letters', 'photography', 'acting', 'music', 'design', 'fashionDesign', 'modelling', 'contentCreator', 'sexWork', 'journalism', 'architecture', 'griot']);
const CASUAL_JOBS = new Set(['aidWorker', 'nonprofit', 'childcare', 'counseling', 'socialWork', 'cps', 'library', 'elections', 'parksRecreation', 'schoolBus', 'boardingHouse']);
const LABOUR = new Set(['trucking', 'logistics', 'schoolBus', 'sanitation', 'carting', 'cooperage', 'iceTrade', 'chimneySweep', 'laundry', 'muleteer', 'caravanPorter', 'sovietArtel', 'mtsTractor', 'fishTrade', 'munitionsGreatWar', 'munitionsWar', 'landArmy', 'boardingHouse', 'bytService', 'agriculture', 'plantation', 'hawaiiSugar', 'coalMining', 'docks', 'manufacturing', 'millWork', 'trades', 'plumbing', 'hvac', 'automotive', 'carrying', 'pastoralism', 'marketTrading', 'handloom', 'fishing', 'whaling', 'ironworking', 'carpentry', 'welding', 'oilGas', 'lineworker', 'craneOperator', 'sheepStation', 'klondike', 'svalbardCoal', 'publicWorks', 'waterUtility', 'dot', 'transitMaintenance', 'renewableEnergy', 'shoemaking', 'tailoring', 'baking', 'blacksmith', 'lamplighter', 'domesticService', 'coachman', 'caregiving', 'railroad', 'steamRailway', 'railwayStations', 'milkRound', 'busConductor', 'transit', 'postal', 'retail', 'hospitality', 'culinary', 'parksRecreation']);
/** Plain clerks' touches: sleeve protectors (to the 1950s), the American green eyeshade (to the 1930s), the ID card on a lanyard (from the 1990s). */
const CLERKISH = new Set(['accounting', 'insurance', 'corporate', 'countyClerk', 'countyTreasurer', 'revenue', 'benefitsClaims', 'ministry', 'defenseCivilian', 'legalSupport', 'courts', 'tradingCompany', 'centralBank', 'municipalAdmin', 'elections', 'policeStaff', 'fireCivilian', 'stateCivilService', 'actuary', 'typingPool']);
const LANYARD = new Set(['defenseCivilian', 'policeStaff', 'fireCivilian', 'benefitsClaims', 'ministry', 'regulatory', 'oig', 'sigint', 'intelligence', 'caseOfficer', 'unSecretariat', 'unAgencies', 'euInstitutions', 'nato', 'intlFinance', 'oecd', 'wto', 'interpol', 'commonwealthSec', 'africanUnion', 'aseanSec', 'oas', 'councilOfEurope', 'tech', 'aiOps', 'cybersecurity', 'dataScience', 'corporate', 'humanResources', 'publicHealth', 'cps', 'emergencyManagement', 'municipalAdmin', 'planning', 'environmental', 'courts', 'legislativeStaff', 'legislativeService', 'centralBank', 'library', 'dispatch', 'coroner', 'crimeScene']);

/** The job's class for its clothes: working at the bottom of a manual trade, upper at the top of any ladder. */
function tierOf(x) {
  if (x.share >= 0.8 && (x.mgmt || x.share >= 0.95)) return 'upper';
  if (LABOUR.has(x.pid) && x.share < 0.5 && !x.mgmt) return 'working';
  return 'middle';
}
const styleOf = (x) => (FORMAL.has(x.pid) ? 'formal' : TECH.has(x.pid) ? 'tech' : CREATIVE.has(x.pid) ? 'creative' : CASUAL_JOBS.has(x.pid) ? 'casual' : 'office');

/** Ordinary dress for the job: never null, never a uniform (jobHasUniform stays false). */
export function ownDress(state, job) {
  const x = ctxOf(state, job);
  const tier = tierOf(x);
  const style = styleOf(x);
  let plan = tier === 'working' ? civ(x, 'working') : style === 'creative' || style === 'casual' ? civ(x, tier, tier === 'upper' ? 'best' : 'everyday') : businessPlan(x, style, tier);
  let kit = plan.overBody ?? '';
  let head = plan.overHead ?? '';
  const clerk = CLERKISH.has(x.pid) && x.share < 0.4 && !x.mgmt && tier !== 'working';
  if (clerk && x.y >= 1870 && x.y < 1950 && !plan.jacket) kit += sleeveProtectors();
  if (clerk && x.cc === 'US' && x.y >= 1880 && x.y < 1935 && !x.female && !plan.hat) head += eyeshade();
  if (LANYARD.has(x.pid) && x.y >= 1995 && tier !== 'upper') kit += lanyard();
  // The top of the ladder dresses the part: a silk square in the breast pocket, pearls.
  if (tier === 'upper' && /lapels/.test(plan.neck ?? '')) kit += x.female ? pearls() : pocketSquare();
  // A few jobs carry their kit in their own clothes.
  if (x.pid === 'probation' && x.cc === 'US' && x.y >= 1970 && !x.female) kit += beltBadge();
  if (x.pid === 'interpreter' && /conference|chief|diplomatic/.test(x.lv) && x.y >= 1945) head += headset(false);
  if (x.pid === 'travellingSales' && x.share < 0.8) kit += sampleCase();
  if (x.pid === 'photography' && /press|photojournalist/.test(x.lv) && x.y >= 1890) kit += camera(x.y >= 1925 && x.y < 1965);
  if (x.pid === 'journalism' && /cub|reporter|senior|investigative|correspondent/.test(x.lv)) { kit += notebook(); if (plan.hat && x.y < 1965) head += pressCard(); }
  if (x.pid === 'surveying' && x.share < 0.5 && !x.mgmt) kit += tripod();
  if (x.pid === 'partyApparatus' || (x.pid === 'sovietArtel' && x.mgmt)) kit += badgePin(x.y >= 1947 && /organiser|secretary|instructor/.test(x.lv) ? '#c0281c' : '#b01c1c');
  if (['councilInspector', 'publicHealth', 'environmental'].includes(x.pid) && x.share < 0.5) kit += clipboard();
  if (x.pid === 'architecture' && x.y >= 1960 && west(plan, x)) plan = mk({ ...plan, id: 'architectBlack', name: 'the architect\'s black polo-neck and black trousers', top: { c: '#151515' }, neck: 'crew', legs: { kind: 'narrow', c: '#151515' }, skirt: null, shoes: 'black', jacket: null, extras: [] });
  plan = { ...plan, overBody: kit || undefined, overHead: head || undefined };
  const what = plan.name ? plan.name.replace(/^./, (c) => c.toUpperCase()) : 'Your own clothes';
  return { kind: 'own', civilian: plan, rank: null, note: `${what}: ${tier === 'working' ? 'working clothes of the day, your own' : style === 'creative' || style === 'casual' ? 'your own clothes; the job has no dress of its own' : 'business dress of the day'}.` };
}

/* ------------------------------------------------------------------ faculties */
/**
 * The faculty of your highest degree, and its hood colour (the American Intercollegiate Code of 1895:
 * white for arts and letters, gold for science, purple for law, green for medicine, dark blue for a
 * Ph.D.). Approximation: Britain's hoods are by university, not faculty; the American colours stand in.
 */
const FACULTY = {
  arts: ['white (arts and letters)', '#f4f4f0'], science: ['golden yellow (science)', '#e3b23c'], law: ['purple (law)', '#5b2a6b'], medicine: ['green (medicine)', '#2f7a3a'],
  engineering: ['orange (engineering)', '#e0782a'], education: ['light blue (education)', '#8fc0e8'], business: ['drab (business)', '#b8a27a'], philosophy: ['dark blue (philosophy)', '#1d2b6f'],
  theology: ['scarlet (theology)', '#c0281c'], nursing: ['apricot (nursing)', '#f0b080'], fineArts: ['brown (fine arts)', '#6b4226'], publicAdmin: ['peacock blue (public administration)', '#1f6f8b'],
  socialWork: ['citron (social work)', '#d8d040'], journalism: ['crimson (journalism)', '#9a1c2a'], agriculture: ['maize (agriculture)', '#f2d060'], economics: ['copper (economics)', '#b87333'],
};
const MAJOR_FACULTY = { computerScience: 'science', engineering: 'engineering', nursing: 'nursing', biology: 'science', business: 'business', accounting: 'business', economics: 'economics', politicalScience: 'arts', internationalRelations: 'arts', criminalJustice: 'arts', education: 'education', publicAdministration: 'publicAdmin', environmentalScience: 'science', urbanStudies: 'arts', paramedicine: 'science', fireScience: 'science', aviation: 'science', marineTransportation: 'science', communications: 'journalism', socialWork: 'socialWork', hospitalityMgmt: 'business', religiousStudies: 'theology', agriculture: 'agriculture', mathematics: 'science', forensicScience: 'science', arts: 'fineArts', architecture: 'fineArts', kinesiology: 'education', marketing: 'business', earlyChildhood: 'education', supplyChain: 'business', physics: 'science', chemistry: 'science', history: 'arts', english: 'arts', psychology: 'science', nutrition: 'science', atmosphericScience: 'science', geomatics: 'engineering', communicationDisorders: 'science', languages: 'arts', classics: 'arts', liberalArts: 'arts' };
const RANK = { associate: 2, bachelor: 3, master: 4, professional: 5, doctorate: 5 };
export function facultyOf(state) {
  const degrees = [...(state?.education?.degrees ?? [])].sort((a, b) => (RANK[b.type] ?? 0) - (RANK[a.type] ?? 0));
  const top = degrees[0];
  const prog = top?.programId ?? '';
  const f = prog === 'jd' ? 'law' : ['md', 'do', 'imd', 'mdphd'].includes(prog) ? 'medicine' : top?.type === 'doctorate' ? 'philosophy' : MAJOR_FACULTY[top?.major] ?? 'arts';
  const [name, colour] = FACULTY[f];
  return { id: f, name, colour, doctor: ['doctorate', 'professional'].includes(top?.type) };
}

/* ------------------------------------------------------------------ the trades */
const out = (kind, plan, note) => ({ kind, civilian: plan, rank: null, note });
const shawlOn = (c) => `shawl:${c}`;

/** A trade's dress on the civilian figure, or null when the job has none (ownDress then dresses it). */
export function workDress(state, job, K) {
  const x = ctxOf(state, job);
  const { pid, lv, y, cc, female, key } = x;
  const is = (...ids) => ids.includes(lv);
  const low = x.share < 0.5 && !x.mgmt;
  const own = (tier = tierOf(x)) => civ(x, tier);
  switch (pid) {
    case 'switchboard': {
      if (!is('learner', 'operator', 'senior', 'monitor', 'supervisor')) return null;
      const p = businessPlan(x, 'office', 'middle');
      if (is('monitor', 'supervisor')) return out('work', p, 'The monitor walks behind the operators\' chairs, listening in: no headset of her own.');
      // The receiver on a headband and the horn mouthpiece on a breastplate, until the light headsets of the 1940s.
      const chest = y < 1945;
      return out('work', { ...p, overHead: headset(!chest), overBody: chest ? '<path d="M54 44 L54 52 L66 52 L66 44" stroke="#2a2a2a" stroke-width=".8" fill="none"/><path d="M57 52 L63 52 L62 58 L58 58 Z" fill="#2a2a2a"/>' : undefined }, chest ? 'The operator\'s receiver on its headband and the mouthpiece on a breastplate: "Number, please."' : 'The operator\'s headset and the plugboard: "Number, please."');
    }
    case 'dispatch': {
      if (!is('trainee', 'telecommunicator', 'senior', 'training', 'supervisor')) return null;
      const p = y >= 1995 ? mk({ id: 'dispatchPolo', name: 'the centre\'s navy polo shirt', top: { c: NAVY }, neck: 'polo', legs: { kind: 'trousers', c: '#2e2f33' }, shoes: 'black' }) : businessPlan(x, 'office', 'middle');
      return out('work', { ...p, overHead: headset(true), overBody: y >= 1995 ? crest('#c9ced6') + lanyard() : undefined }, 'The dispatcher\'s headset, for the calls and the radio at once.');
    }
    case 'airTrafficControl': {
      if (!is('trainee', 'cpc', 'center', 'supervisor')) return null;
      const p = y < 1990 ? mk({ id: 'shirtTie', name: 'a short-sleeved white shirt and tie', top: { c: '#f6f6f2' }, sleeves: 'short', neck: 'collarTie', tie: pick(key, 'atct', ['#1a2a4a', '#2a2a2a', '#5a1a1a']), legs: { kind: 'trousers', c: '#2e2f33' }, shoes: 'black' }) : businessPlan(x, 'office', 'middle');
      if (female && y < 1990) Object.assign(p, { skirt: S(96, 130, '#2e2f33', 'straight'), legs: { kind: 'hosiery' }, neck: 'collarWhite', shoes: 'heels' });
      return out('work', { ...p, overHead: headset(true) }, y < 1990 ? 'Shirt and tie at the scope, and the headset: controllers have no uniform of their own.' : 'Ordinary clothes at the scope, and the headset.');
    }
    case 'meteorology': {
      if (!low) return null;
      return out('own', { ...businessPlan(x, 'office', 'middle') }, 'The forecaster\'s shirt and tie: no uniform (the Met Office\'s wartime forecasters excepted).');
    }
    case 'typingPool': {
      if (is('messenger')) return out('work', mk({ id: 'messengerBoy', name: 'the office messenger\'s buttoned jacket and cap', top: { c: NAVY }, neck: 'standCollar', legs: { kind: 'trousers', c: NAVY }, hat: { kind: 'peakedCap', c: NAVY }, extras: ['brass5'] }), 'The office messenger boy\'s buttoned jacket and cap.');
      return null;
    }
    case 'trucking': {
      if (!low) return null;
      const p = own('working');
      const hat = y >= 1970 ? { kind: 'baseballCap', c: pick(key, 'trc', ['#a01c1c', '#1f3a93', '#2a4a2a', '#1a1a1a']) } : y < 1960 ? { kind: 'peakedCap', c: '#2a2a2a' } : p.hat;
      return out('work', { ...p, hat, overBody: y >= 1995 ? K.hiVis() : undefined }, y >= 1995 ? 'The driver\'s cap and the reflective vest for the loading bay.' : y >= 1970 ? 'The trucker\'s cap from the feed store.' : 'The driver\'s peaked cap and work clothes.');
    }
    case 'logistics': {
      if (!is('associate', 'forklift', 'lead', 'inventory', 'supervisor')) return null;
      if (y < 1990) return out('work', { ...own('working'), overBody: coatOver('#7a5a3a', 118) + notebook() }, 'The storeman\'s brown warehouse coat.');
      return out('work', { ...own('working'), overBody: K.hiVis() + (is('supervisor', 'inventory') ? clipboard() : '') }, 'The warehouse\'s high-visibility vest and steel toecaps.');
    }
    case 'schoolBus': {
      if (!is('trainee', 'driver', 'lead')) return null;
      const p = own('working');
      return out('work', { ...p, hat: y < 1960 ? { kind: 'peakedCap', c: '#2a2a2a' } : p.hat, overBody: y >= 1995 ? K.hiVis() : undefined }, y >= 1995 ? 'The driver\'s reflective vest, for the kerb.' : y < 1960 ? 'The driver\'s cap.' : 'The driver\'s own clothes: the bus is the uniform.');
    }
    case 'crimeScene': {
      if (!is('evidence', 'tech', 'csi', 'latent', 'senior')) return null;
      if (y >= 1990 && !is('latent')) return out('work', mk({ id: 'tyvek', name: 'a white Tyvek scene suit, hood, mask and overshoes', top: { c: '#f6f6f2' }, neck: 'zip', legs: { kind: 'trousers', c: '#f6f6f2' }, shoes: 'whiteBoots', hat: NOHAT, overHead: tyvekHood(), overBody: tyvekSeams() + gloves() + camera() }), 'The Tyvek scene suit: it keeps you from leaving anything of your own at the scene.');
      return out('work', { ...businessPlan(x, 'office', 'middle'), overBody: camera(y >= 1925 && y < 1965) + (y >= 1995 ? lanyard() : '') }, is('latent') ? 'The latent-print examiner works at the bench: ordinary clothes and a magnifier.' : 'Ordinary clothes and the camera: the scene suit came in the 1990s.');
    }
    case 'coroner': {
      if (is('pathologist')) return out('work', y >= 1970 ? mk({ id: 'scrubsApron', name: 'scrubs, apron and gloves', top: { c: '#4a7a9a' }, neck: 'vNeck', legs: { kind: 'trousers', c: '#4a7a9a' }, shoes: 'black', extras: ['apron:#f2f2ee'], overBody: gloves() }) : mk({ id: 'whiteCoat', name: 'the white coat and rubber apron', top: { c: WHITE, long: 124 }, neck: 'collarTie', tie: '#2a2a2a', legs: { kind: 'trousers', c: '#3a3a4a' }, extras: ['apron:#2a2a2a'] }), 'The pathologist in the autopsy suite.');
      if (!is('investigator', 'senior') || y < 1980) return null;
      return out('work', mk({ id: 'coronerJacket', name: 'the navy jacket marked CORONER', top: { c: NAVY }, neck: 'zip', legs: { kind: 'trousers', c: '#2e2f33' }, shoes: 'black', overBody: backWord('CORONER') + lanyard() }), 'The death investigator\'s jacket: CORONER across it in yellow, so the scene knows who you are.');
    }
    case 'policeStaff': {
      if (x.mgmt || x.share >= 0.5) return null;
      if (CROWN.includes(cc) && y >= 2000 && is('clerk', 'senior')) return out('work', mk({ id: 'policeStaff', name: 'the police staff uniform: white shirt, black trousers and POLICE STAFF on the epaulettes', top: { c: '#f6f6f2' }, neck: 'collar', legs: { kind: 'trousers', c: '#141414' }, shoes: 'black', skirt: null, overBody: '<rect x="30" y="50" width="9" height="3.4" fill="#141414"/><rect x="81" y="50" width="9" height="3.4" fill="#141414"/>' + lanyard('#141414') }), 'Police staff at the front counter: a uniform that is plainly not a constable\'s.');
      return null;
    }
    case 'bailBonds': {
      if (!is('recovery', 'teamLead') || y < 1990) return null;
      return out('work', { ...own('working'), overBody: tacVest(cc === 'US' ? 'BAIL ENFORCEMENT' : 'RECOVERY') + beltBadge() }, 'The fugitive-recovery agent\'s vest: BAIL ENFORCEMENT across it, not POLICE (the law forbids that).');
    }
    case 'emergencyManagement': {
      if (!is('officer', 'senior', 'planner', 'volunteerServices') || y < 1990) return null;
      return out('work', mk({ id: 'emJacket', name: 'the navy deployment jacket', top: { c: NAVY }, neck: 'zip', legs: { kind: 'trousers', c: '#b8a880' }, shoes: 'boots', overBody: backWord('EMERGENCY MGMT') + lanyard() }), 'The deployment jacket, for the emergency operations centre and the field.');
    }
    case 'councilInspector': {
      if (!is('codeOfficer', 'inspector', 'senior') || y < 1995) return null;
      return out('work', { ...businessPlan(x, 'office', 'middle'), hat: NOHAT, overHead: headHat(K.hardHat('#f6f6f4')), overBody: K.hiVis() + clipboard() }, 'On site: the inspector\'s white hard hat, the vest and the clipboard.');
    }
    case 'surveying': {
      if (!low || y < 1990) return null;
      return out('work', { ...own('working'), overBody: K.hiVis() + tripod() }, 'The field crew\'s vest and the total station on its tripod.');
    }
    case 'aidWorker': {
      if (!is('volunteer', 'assistant', 'field', 'programme', 'projectMgr') || y < 1980) return null;
      return out('work', { ...civ(x, 'middle'), overBody: `<path d="M42 48 L78 48 L79 100 L41 100 Z" fill="#f6f6f2" stroke="#bbb" stroke-width=".4"/><circle cx="60" cy="70" r="6" fill="none" stroke="#1f4f8a" stroke-width="1.6"/>${lanyard()}` }, 'The agency\'s white vest and its emblem: to be seen, and to be known for what you are.');
    }
    case 'chiropractic': {
      if (!low && !is('chiropractor', 'sports', 'teamChiro')) return null;
      return out('work', mk({ id: 'clinicJacket', name: y >= 1990 && is('assistant') ? 'scrubs' : 'the white clinic jacket', top: { c: y >= 1990 && is('assistant') ? '#4a6a8a' : WHITE }, neck: 'collar', legs: { kind: 'trousers', c: y >= 1990 && is('assistant') ? '#4a6a8a' : '#3a3a4a' }, shoes: 'black' }), 'The clinic\'s white jacket.');
    }
    case 'fashionDesign': {
      if (is('petiteMain', 'sketcher', 'assistant', 'premiere')) return out('work', { ...civ(x, 'middle'), overBody: coatOver('#f8f6f0', 118) + tape() + pinCushion() }, is('premiere') ? 'The première d\'atelier\'s white coat, the scissors and the last word on the toile.' : 'The atelier\'s white coat (la blouse blanche), the tape and the pincushion on the wrist.');
      return null;
    }
    case 'photography': {
      if (!is('darkroom')) return null;
      return out('work', { ...civ(x, 'middle'), extras: [...(civ(x, 'middle').extras ?? []), 'apron:#2a2a2a'] }, 'The darkroom\'s rubber apron, and the smell of fixer.');
    }
    case 'parksRecreation': {
      if (is('lifeguard')) return out('work', y < 1930 ? mk({ id: 'woolSuit', name: 'a wool bathing suit', top: { c: '#1d2540' }, sleeves: 'none', neck: 'scoopHigh', legs: { kind: 'shorts', c: '#1d2540' }, shoes: 'bare', overBody: whistle() }) : mk({ id: 'lifeguard', name: 'the lifeguard\'s red suit and whistle', top: { c: '#c0281c' }, sleeves: 'none', neck: 'crew', legs: { kind: 'shorts', c: '#c0281c' }, shoes: 'bare', hat: y >= 1960 ? { kind: 'baseballCap', c: '#c0281c' } : null, overBody: whistle() + `<text x="60" y="72" font-size="4.6" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">GUARD</text>` }), 'The lifeguard\'s red, and the whistle.');
      if (is('aide', 'leader')) return out('work', y >= 1960 ? mk({ id: 'rec', name: 'the recreation department\'s T-shirt and shorts', top: { c: '#2f6a3a' }, sleeves: 'short', neck: 'crew', legs: { kind: 'shorts', c: '#2e2f33' }, shoes: 'trainers', overBody: whistle() }) : { ...civ(x, 'working'), overBody: whistle() }, 'The playground leader\'s whistle.');
      return null;
    }
    case 'moc': {
      // The Missionaries of Charity (1950): the white cotton sari with three blue stripes on the border, a
      // crucifix pinned at the left shoulder. Approximation: novices wear the sari without the stripes.
      if (!female) return out('vestments', mk({ id: 'mcBrother', name: 'plain shirt and trousers, a crucifix on the shoulder', top: { c: '#f2eee4' }, neck: 'collar', legs: { kind: 'trousers', c: '#6a6a60' }, shoes: 'sandals', overBody: crucifix() }), 'The Missionary of Charity Brothers (from 1963): no habit, a crucifix on the shoulder.');
      const border = is('postulant', 'novice') ? '#f8f8f4' : '#2a5ab0';
      return out('vestments', mk({ id: 'mcSari', name: 'the white sari with the blue border', top: { c: '#f8f8f4', fit: 74 }, sleeves: 'elbow', neck: 'scoopHigh', skirt: { wy: 92, hy: 154, wt: 16, wh: 21, shape: 'straight', c: '#f8f8f4', border, pleats: true }, legs: { kind: 'bare' }, shoes: 'sandals', extras: [`pallu:#f8f8f4:${border}`, 'headPallu:#f8f8f4'], overBody: crucifix() }), is('postulant', 'novice') ? 'The novice\'s plain white sari: the blue stripes come with the vows.' : 'The white cotton sari with three blue stripes on the border, and the crucifix on the left shoulder.');
    }
    case 'missionTeaching': {
      if (x.mgmt || x.share >= 0.9) return null;
      const p = female ? mk({ id: 'whiteDress', name: 'a white cotton dress', top: { c: '#f6f4ee', fit: 86 }, sleeves: 'elbow', neck: 'collarWhite', skirt: S(86, 140, '#f6f4ee'), legs: { kind: 'hosiery' }, shoes: 'black' })
        : mk({ id: 'whiteDrill', name: is('pupilTeacher') ? 'a white shirt and khaki shorts' : 'white drill', top: { c: '#f6f4ee' }, neck: is('pupilTeacher') ? 'collar' : 'standCollar', legs: { kind: is('pupilTeacher') ? 'shorts' : 'trousers', c: is('pupilTeacher') ? '#c8b48a' : '#ece6d8' }, shoes: 'black' });
      return out('work', { ...p, overBody: is('catechist') ? bigCross() + book() : book() }, is('catechist') ? 'The catechist\'s white, the cross and the book: teacher and preacher at once.' : 'The mission school\'s white drill for the heat, and the primer.');
    }
    case 'carting': {
      if (x.mgmt) return null;
      const p = own('working');
      if (!WEST.includes(cc)) return out('work', { ...p, overBody: whip() }, 'The carter\'s own clothes, and the goad or the whip.');
      if (cc === 'GB' && y < 1880 && is('carter', 'carrier')) return out('work', mk({ id: 'carterSmock', name: 'the carter\'s smock frock', top: { c: '#d9ceb2', long: 128 }, neck: 'collarless', legs: { kind: 'trousers', c: '#6b5a3e' }, shoes: 'boots', hat: { kind: 'lowHat', c: '#3a3026' }, extras: ['smocking'], overBody: whip() }), 'The carter\'s smock frock and whip.');
      if (is('foreman')) return out('work', { ...p, hat: y < 1950 ? { kind: 'bowler', c: '#1a1a1a' } : p.hat }, 'The yard foreman\'s bowler.');
      return out('work', { ...p, hat: y < 1960 ? { kind: 'flatCap', c: '#3a3a3a' } : p.hat, overBody: (is('drayman') ? leatherApron() : '') + whip() }, is('drayman') ? 'The drayman\'s leather apron, for the barrels.' : 'The carman\'s cap and whip.');
    }
    case 'cooperage': {
      if (x.mgmt) return null;
      const p = own('working');
      return out('work', { ...p, hat: is('head', 'master') && y < 1955 ? { kind: 'bowler', c: '#1a1a1a' } : y < 1960 ? { kind: 'flatCap', c: '#3a3a3a' } : null, extras: [...p.extras.filter((e) => !e.startsWith('apron')), 'sleevesRolled'], overBody: leatherApron() + adze() }, is('head') ? 'The head cooper\'s bowler over the leather apron.' : 'Shirtsleeves, the cooper\'s leather apron and the adze.');
    }
    case 'iceTrade': {
      if (x.mgmt) return null;
      const p = own('working');
      if (is('cutter', 'plough')) return out('work', { ...p, hat: { kind: 'beanie', c: '#3a3a4a' }, shoes: 'boots', overBody: iceSaw() }, 'The ice cutter\'s wool and the long saw, on the frozen pond.');
      return out('work', { ...p, hat: { kind: 'flatCap', c: '#3a3a3a' }, overBody: shoulderPad() + tongs() + iceBlock() }, 'The iceman\'s leather shoulder pad and the tongs.');
    }
    case 'chimneySweep': {
      // The German-speaking sweep's guild dress: black, brass buttons, a top hat and the white neckerchief.
      const guild = ['DE', 'AT', 'CH', 'CZ', 'PL', 'HU', 'DK', 'NL'].includes(cc);
      if (is('boy') && cc === 'GB' && y < 1875) return out('work', { ...civ(x, 'rags'), overBody: soot(), overHead: sootFace() }, 'A climbing boy: rags, soot and the chimney\'s inside (until Shaftesbury\'s Act of 1875).');
      if (guild || is('master', 'district')) return out('work', mk({ id: 'sweepGuild', name: 'the sweep\'s black, brass buttons and top hat', top: { c: '#151515' }, neck: 'kerchief', legs: { kind: 'trousers', c: '#151515' }, shoes: 'boots', hat: { kind: 'topHat', c: '#111111' }, extras: ['brass5'], overBody: sweepBrush() + soot() }), 'The sweep\'s black and the top hat: good luck to meet one.');
      return out('work', { ...own('working'), hat: { kind: 'flatCap', c: '#1d1d1d' }, overBody: sweepBrush() + soot(), overHead: sootFace() }, 'Sooty clothes, the cap, and the rods and brushes.');
    }
    case 'laundry': {
      if (x.mgmt) return null;
      if (SOUTH_ASIA.includes(cc)) return out('work', { ...own('working'), overHead: bundleOnHead() }, 'The dhobi: the bundle of washing to the ghat and back.');
      if (is('forewoman')) return out('work', mk({ id: 'forewoman', name: 'a dark dress and a white apron', top: { c: '#2a2a35', fit: 86 }, neck: 'collarWhite', skirt: S(86, 148, '#2a2a35'), legs: { kind: 'hosiery' }, extras: ['apron:#f6f4ee'] }), 'The forewoman: dark dress, white apron, no cap.');
      if (!female) return out('work', { ...own('working'), extras: ['sleevesRolled', 'apron:#e8e2d2'] }, 'Shirtsleeves and an apron in the steam.');
      const p = mk({ id: 'washerwoman', name: 'a print dress, sleeves rolled, an apron and a cap', top: { c: pick(key, 'ww', ['#6a6a7a', '#7a5a4a', '#4f5f6f']), fit: 88 }, neck: 'collarWhite', skirt: S(88, y < 1920 ? 150 : 132, pick(key, 'ws', ['#5a4a4a', '#3a3a4a'])), legs: { kind: 'hosiery' }, hat: y < 1940 ? { kind: 'mobCap', c: '#f4f1ea' } : { kind: 'headscarf', c: '#8a9ab0' }, extras: ['sleevesRolled', 'apron:#efe9dc'] });
      return out('work', { ...p, overBody: is('ironer') ? iron() : undefined }, is('ironer') ? 'The ironer\'s apron, and the flat iron hot off the stove.' : 'Rolled sleeves, an apron and a cap over the hair: the washtub and the mangle.');
    }
    case 'muleteer': {
      if (x.mgmt) return null;
      const boss = is('caporal', 'madrinero');
      if (cc === 'MX') return out('work', mk({ id: 'arriero', name: 'white cotton, a sarape and a sombrero', top: { c: '#f2eee4' }, neck: 'collarless', legs: { kind: 'trousers', c: '#f2eee4' }, shoes: 'sandals', hat: { kind: 'sombrero', c: boss ? '#6b4a2b' : '#d8c08a' }, extras: ['sarape', 'sash:#a01c1c'], overBody: whip() }), 'The arriero\'s white cotton, the sarape over the shoulder and the sombrero.');
      if (['ES', 'PT'].includes(cc)) return out('work', mk({ id: 'arrieroEs', name: 'a black sash, a waistcoat and a broad hat', top: { c: '#f2eee4' }, neck: 'collarless', vest: '#2a2a2a', legs: { kind: 'breeches', c: '#3a3026' }, shoes: 'boots', hat: { kind: 'broadHat', c: '#1a1a1a' }, extras: ['sash:#1a1a1a'], overBody: whip() }), 'The arriero\'s black faja and broad hat.');
      return out('work', mk({ id: 'tropeiro', name: 'a poncho, boots and a wide-brimmed leather hat', top: { c: '#e8e0cc' }, neck: 'collarless', legs: { kind: 'trousers', c: '#5a4a3a' }, shoes: 'tallBoots', hat: { kind: 'broadHat', c: '#6b4a2b' }, extras: [`poncho:${boss ? '#5a2a1a' : '#7a5a3a'}`], overBody: whip() }), cc === 'BR' ? 'The tropeiro\'s poncho, boots and leather hat, and the whip for the mule train.' : 'The muleteer\'s poncho and hat, and the whip.');
    }
    case 'caravanPorter': {
      if (is('porter')) return out('work', mk({ id: 'mpagazi', name: 'a cloth wrap, and the load on the head', top: { c: '#e0d6bc' }, sleeves: 'none', neck: 'collarless', skirt: { wy: 96, hy: 132, wt: 18, wh: 20, shape: 'straight', c: '#d8ccaa' }, legs: { kind: 'bare' }, shoes: 'bare', overHead: loadOnHead() }), 'The mpagazi\'s wrap and his sixty-pound load, on the caravan road to the coast.');
      const kanzu = { id: 'kanzu', name: 'a white kanzu', top: { c: '#f6f4ee', long: 146, robe: true }, neck: 'thobe', legs: { kind: 'trousers', c: '#f2eee4' }, shoes: 'sandals' };
      if (is('askari')) return out('work', mk({ ...kanzu, name: 'a kanzu, a sash and a rifle', hat: { kind: 'fez', c: '#a01c1c' }, extras: ['sash:#a01c1c'], overBody: rifle() }), 'The caravan askari: the kanzu, the fez and the rifle.');
      return out('work', mk({ ...kanzu, name: 'a kanzu, a dark coat and a turban', hat: { kind: 'turban', c: '#f2eee4' }, jacket: { c: '#2a2a35', kind: 'openJacket' }, overBody: staff() }), is('leader') ? 'The caravan leader\'s kanzu, coat and turban.' : 'The headman\'s (the nyampara\'s) kanzu and coat: he keeps the porters to the road.');
    }
    case 'griot': {
      const rich = is('keeper', 'belen');
      const c = rich ? pick(key, 'gb', ['#1f3a7a', '#f2eee4', '#5a2a6a']) : '#e8e0cc';
      const p = mk({ id: 'boubou', name: rich ? 'a grand boubou, embroidered' : 'a boubou', top: { c, agbada: rich ? 150 : 132 }, neck: 'embroidered', legs: { kind: 'trousers', c: '#f2eee4' }, shoes: 'babouche', hat: { kind: 'kufi', c: rich ? c : '#f2eee4' }, extras: rich ? ['embroideryV'] : [] });
      if (female) Object.assign(p, { name: 'a boubou and head-tie', hat: { kind: 'gele', c: pick(key, 'gg', ['#e3b23c', '#a01c1c', '#1f3a7a']) } });
      return out('work', { ...p, overBody: is('kora', 'jeli') ? kora() : is('belen') ? staff() : undefined }, is('belen') ? 'The belen-tigi, the spokesman, in the grand boubou, with the staff.' : is('kora', 'jeli') ? 'The jeli\'s boubou and the kora of twenty-one strings.' : 'The pupil\'s boubou: years at the master\'s feet before the kora.');
    }
    case 'fishTrade': {
      if (x.mgmt) return null;
      if (is('curer')) return out('work', { ...own('middle'), hat: y < 1950 ? { kind: 'bowler', c: '#1a1a1a' } : null, extras: ['apron:#e8e2d2'] }, 'The curer\'s bowler and apron: he buys the herring and pays the crews.');
      if (!female) return out('work', { ...own('working'), overBody: oilskinApron('#3a3026') + gutKnife() }, 'An oilskin apron and the gutting knife.');
      if (is('fishwife')) return out('work', mk({ id: 'fishwife', name: 'striped petticoats, a shawl and the creel', top: { c: '#2a3a5a', fit: 86 }, neck: 'scoopHigh', skirt: S(86, 140, '#c8503a', 'a', { wh: 26 }), legs: { kind: 'hosiery' }, shoes: 'black', hat: { kind: 'headscarf', c: '#f2eee4' }, extras: [shawlOn('#8a3a2a'), 'apron:#e8d8c0'], overBody: creel() }), 'The fishwife\'s striped petticoats and the creel on her back, crying the catch in the streets.');
      return out('work', mk({ id: 'herringGirl', name: 'an oilskin apron, a jersey, a headscarf, and rags bound round the fingers', top: { c: '#2a2a35', fit: 88 }, neck: 'crew', skirt: S(88, 138, '#3a3a40'), legs: { kind: 'hosiery' }, shoes: 'boots', hat: { kind: 'headscarf', c: pick(key, 'hg', ['#8a2a2a', '#2a4a6a', '#5a5a4a']) }, extras: ['sleevesRolled'], overBody: oilskinApron() + cloots() + gutKnife() }), 'The herring girl: oilskin apron, boots, and the cloots, rags bound round the fingers against the knife and the salt.');
    }
    case 'munitionsGreatWar': {
      if (is('supervisor')) return out('work', { ...own('middle'), overBody: armband('#1d2540', '#f6f6f2') }, 'The welfare supervisor\'s own clothes and armband.');
      const tnt = is('hand', 'operator') && ['GB', 'CA', 'AU', 'NZ', 'FR', 'US'].includes(cc);
      if (!female) return out('work', { ...own('working'), overBody: coatOver('#5a5a4a', 116) }, 'The shop\'s overalls.');
      return out('work', mk({ id: 'munitionette', name: 'the munitions overall and mob cap', top: { c: '#c8b07a', long: 122 }, neck: 'collar', legs: { kind: 'trousers', c: '#8a7a5a' }, shoes: 'boots', hat: { kind: 'mobCap', c: '#efe6cf' }, extras: ['belt:#8a7a5a'], overHead: tnt ? canary() : undefined }), tnt ? 'A canary girl: the buff overall and mob cap, no metal about you, and skin turned yellow by the TNT.' : is('charge') ? 'The charge hand\'s overall and cap.' : 'The munitions overall and mob cap.');
    }
    case 'munitionsWar': {
      if (is('supervisor')) return out('work', { ...own('middle'), overBody: armband('#1d2540', '#f6f6f2') + clipboard() }, 'The shop supervisor: her own clothes and the clipboard.');
      if (!female) return out('work', { ...own('working'), overBody: coatOver(is('setter', 'lead') ? '#7a5a3a' : '#3a4a5a', 116) }, is('setter', 'lead') ? 'The setter\'s brown coat.' : 'Boiler suit for the works.');
      if (cc === 'US') return out('work', mk({ id: 'rosie', name: 'a blue work shirt, slacks and a red polka-dot bandana', top: { c: '#3f6f9a' }, neck: 'collar', legs: { kind: 'wide', c: '#2a3a5a' }, shoes: 'black', hat: { kind: 'turbanScarf', c: '#c0281c' }, extras: ['sleevesRolled'] }), 'The riveter\'s work shirt and bandana: hair tied up, away from the machines.');
      if (SOVIET.includes(cc) || cc === 'DE') return out('work', mk({ id: 'warWorkEast', name: 'a work smock and headscarf', top: { c: '#4a4a52', long: 118 }, neck: 'collar', legs: { kind: 'trousers', c: '#3a3a3a' }, shoes: 'boots', hat: { kind: 'kosynka', c: '#a01c1c' } }), 'The work smock and headscarf of the war factories.');
      return out('work', mk({ id: 'boilerSuit', name: 'a boiler suit and a turban headscarf', top: { c: '#3a4a5a' }, neck: 'collar', legs: { kind: 'trousers', c: '#3a4a5a' }, shoes: 'black', hat: { kind: 'turbanScarf', c: pick(key, 'ts', ['#c0392b', '#2e86c1', '#e3b23c']) }, extras: ['pockets4'] }), 'The boiler suit and the turban: hair up and away from the lathe.');
    }
    case 'landArmy': {
      if (is('organiser') && x.share >= 0.9) return out('own', { ...own('middle'), overBody: armband('#2f5a2f', '#c0281c') }, 'The county organiser: her own clothes and the Land Army badge.');
      // Britain's Land Army was disbanded in 1919 and re-formed in June 1939.
      if (cc === 'GB' && y >= 1920 && y < 1939) return null;
      const fore = is('forewoman');
      if (cc === 'US') return out('uniform', mk({ id: 'wlaUS', name: 'blue denim overalls and a light-blue shirt', top: { c: '#a8c0d8' }, neck: 'collar', legs: { kind: 'trousers', c: '#3b5b8a' }, shoes: 'boots', hat: { kind: 'broadHat', c: '#8a6a3a' }, extras: ['apronBib:#3b5b8a'] }), 'The Women\'s Land Army of America: denim overalls, a blue shirt and a sun hat.');
      if (cc === 'AU') return out('uniform', mk({ id: 'awla', name: 'khaki shirt and dungarees, and the slouch hat', top: { c: '#b8a070' }, neck: 'collar', legs: { kind: 'trousers', c: '#8a7a4a' }, shoes: 'boots', hat: { kind: 'broadHat', c: '#7a6448' } }), 'The Australian Women\'s Land Army: khaki and the slouch hat.');
      if (y < 1920) return out('uniform', mk({ id: 'wla1917', name: 'the land girl\'s smock, breeches and gaiters', top: { c: '#b8a070', long: 122 }, neck: 'collar', legs: { kind: 'breeches', c: '#8a7a5a' }, shoes: 'tallBoots', hat: { kind: 'broadHat', c: '#8a7a5a' }, extras: ['belt:#6b4a2b'], overBody: armband('#2f5a2f', '#c0281c') }), 'The Women\'s Land Army of 1917: the knee-length smock, breeches, boots and gaiters, and the armband.');
      return out('uniform', mk({ id: 'wla1939', name: 'the green jersey, corduroy breeches and the brown felt hat', top: { c: '#3f5f3a' }, neck: 'collarTie', shirt: '#d8c8a0', tie: '#3f5f3a', legs: { kind: 'breeches', c: '#c8b48a' }, shoes: 'brown', hat: { kind: 'broadHat', c: '#6b4a2b' }, overBody: armband('#2f5a2f', fore ? '#d4a017' : '#c0281c') + (fore ? '<path d="M81 66 L86 68 L91 66 M81 69 L86 71 L91 69" stroke="#c0281c" stroke-width=".8" fill="none"/>' : '') }), fore ? 'The forewoman\'s Land Army uniform, with the forewoman\'s diamonds on the armband.' : 'The Land Girl: green jersey, fawn shirt, corduroy breeches, the brown felt hat and the armband with the crown.');
    }
    case 'mtsTractor': {
      if (is('director')) return null;
      if (is('brigadier')) return out('work', mk({ id: 'gymnastyorka', name: 'a belted tunic, breeches and boots', top: { c: '#7a7a5a', long: 112 }, neck: 'standCollar', legs: { kind: 'breeches', c: '#3a3a3a' }, shoes: 'tallBoots', hat: { kind: 'peakedCap', c: '#3a3a3a' }, extras: ['belt:#3a2a1a'] }), 'The brigade leader\'s belted tunic and cap.');
      return out('work', mk({ id: 'tractorist', name: 'overalls and a cap', top: { c: '#3a4a5a' }, neck: 'collar', legs: { kind: 'trousers', c: '#3a4a5a' }, shoes: 'tallBoots', hat: female ? { kind: 'kosynka', c: '#a01c1c' } : { kind: 'flatCap', c: '#2a2a2a' }, overBody: soot() }), female ? 'The tractor girl\'s overalls and red kerchief.' : 'The tractor driver\'s oily overalls and cap.');
    }
    case 'feldsher': case 'zemstvo': {
      const medic = pid === 'feldsher' || is('feldsher', 'doctor');
      if (!medic) return null;
      if (pid === 'zemstvo' && y < 1890) return out('work', { ...own('middle'), overBody: K.stethoscope() }, 'The zemstvo doctor in his frock coat: the white coat had not yet come to the village.');
      const cap = is('orderly') ? { kind: 'kosynka', c: '#f6f6f2' } : NOHAT;
      const kolpak = is('orderly') ? undefined : `<path d="M48 24 L49 12 Q60 9 71 12 L72 24 Q60 21 48 24 Z" fill="#f8f8f4" stroke="#b8bcc2" stroke-width=".5"/>${is('nurse') && y < 1960 ? '<path d="M60 13 V20 M56.6 16.4 H63.4" stroke="#c0281c" stroke-width="1.6"/>' : ''}`;
      return out('work', mk({ id: 'khalat', name: 'the white khalat and cap', top: { c: '#f8f8f4', long: 124 }, neck: 'collar', legs: female ? { kind: 'hosiery' } : { kind: 'trousers', c: '#3a3a4a' }, shoes: 'black', hat: cap, overHead: kolpak, overBody: is('orderly') ? undefined : K.stethoscope() }), is('orderly') ? 'The sanitarka\'s white khalat and kerchief.' : 'The white khalat and the medical cap: the feldsher is the village\'s doctor.');
    }
    case 'sovietArtel': case 'bytService': {
      if (x.mgmt || is('head')) return null;
      const c = pid === 'bytService' ? '#3a5a8a' : '#2a3a5a';
      return out('work', { ...civ(x, 'working'), overBody: coatOver(c, 118) + (pid === 'bytService' ? tape() : '') }, pid === 'bytService' ? 'The atelier\'s blue work coat, the khalat, and the tape measure.' : 'The artel\'s work smock.');
    }
    case 'partyApparatus': {
      if (y >= 1953) return null;
      const skirt = female ? { skirt: S(100, 134, '#3a3a30', 'straight'), legs: { kind: 'hosiery' }, hat: { kind: 'kosynka', c: '#a01c1c' } } : {};
      return out('work', mk({ id: 'stalinka', name: female ? 'the party worker\'s tunic, a dark skirt, boots and the red kerchief' : 'the party worker\'s tunic, breeches and boots', top: { c: '#5a5a48', ...(female ? { fit: 100, straight: true } : {}) }, neck: 'standCollar', legs: { kind: 'breeches', c: '#3a3a30' }, shoes: 'tallBoots', hat: { kind: 'peakedCap', c: '#3a3a30' }, extras: ['pockets4', 'buttons5'], overBody: badgePin(), ...skirt }), 'The cadre\'s tunic (the stalinka), breeches and boots, and the badge on the breast: the leader\'s own style.');
    }
    case 'nizamService': {
      const high = x.share >= 0.5;
      const top = x.share >= 0.85;
      return out('uniform', mk({ id: 'sherwani', name: top ? 'the black sherwani with gold, and the dastar' : high ? 'the black sherwani and the Rumi topi' : 'a sherwani and the Rumi topi', top: { c: high ? '#151517' : '#d8d0c0', long: 130 }, neck: 'standCollar', legs: { kind: 'narrow', c: '#f2eee4' }, shoes: 'black', hat: top ? { kind: 'turban', c: '#f2eee4' } : { kind: 'fez', c: '#9a1c1c' }, extras: [high ? 'brass5' : 'buttons5', top ? 'embroideryV' : ''] }), 'Court dress at Hyderabad: the sherwani buttoned to the throat, and the Rumi topi (the dastar for the great officers).');
    }
    case 'boardingHouse': {
      if (is('maid')) return out('work', mk({ id: 'lodgingMaid', name: 'a print dress, apron and cap', top: { c: pick(key, 'bm', ['#6a6a7a', '#7a5a4a']), fit: 88 }, neck: 'collarWhite', skirt: S(88, y < 1920 ? 150 : 130, '#4a4a5a'), legs: { kind: 'hosiery' }, hat: y < 1950 ? { kind: 'mobCap', c: '#f4f1ea' } : null, extras: ['apron:#efe9dc'] }), 'The lodging-house maid\'s print dress and apron.');
      if (is('cook')) return out('work', { ...own('working'), extras: ['apronBib:#f4f1ea', 'sleevesRolled'] }, 'The cook\'s white apron.');
      if (is('keeper')) return out('work', { ...own('middle'), overBody: '<path d="M66 86 V98" stroke="#c9ced6" stroke-width="1"/><circle cx="66" cy="100" r="1.8" fill="#c9ced6"/>' }, 'The landlady\'s keys at her waist.');
      return null;
    }
    case 'schoolmistress': {
      if (is('inspector')) return null;
      const c = pick(key, 'sm', ['#1c1c22', '#2a2f40', '#3a2e28']);
      const p = female ? mk({ id: 'schoolmistress', name: 'a plain dark dress and a white collar', top: { c, fit: 86 }, sleeves: 'long', neck: y < 1915 ? 'highCollar' : 'collarWhite', skirt: S(86, y < 1915 ? 152 : 136, c), legs: { kind: 'hosiery' }, shoes: 'black', extras: ['brooch'] }) : businessPlan(x, 'office', 'middle');
      return out('work', { ...p, overBody: is('head') && y >= 1880 ? K.gown('#141414') : undefined }, is('head') && y >= 1880 ? 'The headmistress\'s gown over her dark dress: the mark of a graduate.' : 'The schoolmistress\'s plain dark dress and white collar.');
    }
    default: return null;
  }
}
