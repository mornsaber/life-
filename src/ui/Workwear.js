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
import { SERVED_RANKS } from './Insignia.js';
import { benchDress, clergyRankDress } from './RankVestments.js';
import { moreOutfit } from './MoreWorkwear.js';
import { workDress, ownDress, facultyOf } from './WorkDress.js';

const GOLD = '#d4a017';
const WHITE = '#f6f6f4';
const NAVY = '#1d2540';
const SILVER_BTN = '#c9ced6';
const CROWN = ['GB', 'IE', 'AU', 'NZ', 'IN', 'ZA'];

/* Hats (headdress frame: the head's top is at y≈28). */
export const peakBraid = (rows) => [37.4, 39.4].slice(0, rows).map((y) => `<path d="M50 ${y} Q60 ${y + 4} 70 ${y}" stroke="${GOLD}" stroke-width="1.1" fill="none"/>`).join('');
const peaked = (crown, band = crown, badge = GOLD, peak = '#1d1d1d', braid = 0) => `<path d="M41 28 Q60 14 79 28 Q76 31 72 32 H48 Q44 31 41 28 Z" fill="${crown}"/><rect x="48" y="31" width="24" height="5" fill="${band}"/><path d="M48 36 Q60 42 72 36 Z" fill="${peak}"/>${badge ? `<circle cx="60" cy="27" r="2.2" fill="${badge}"/>` : ''}${braid ? peakBraid(braid) : ''}`;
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

const pith = (c = '#efe9d8', plume = null) => `<path d="M44 33 Q44 15 60 14 Q76 15 76 33 Z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/><path d="M38 33 Q60 28 82 33 Q60 38 38 33 Z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/><rect x="44" y="27" width="32" height="3" fill="${c === '#efe9d8' ? '#c9bfa6' : '#3a3a2a'}"/>${plume ? `<path d="M58 15 Q52 2 60 0 Q68 2 62 15 Z" fill="${plume}"/>` : ''}`;
const slouch = (c = '#7a6448', up = false) => `<path d="M48 31 Q48 17 60 16 Q72 17 72 31 Z" fill="${c}"/><path d="M36 32 Q60 27 84 32 Q60 37 36 32 Z" fill="${c}"/><rect x="48" y="27" width="24" height="2.6" fill="#3a2a1a"/>${up ? `<path d="M36 32 L40 20 L48 30 Z" fill="${c}"/>` : ''}`;
const strawHat = () => `<path d="M48 31 Q49 19 60 18 Q71 19 72 31 Z" fill="#e2cf8a"/><path d="M34 32 Q60 26 86 32 Q60 38 34 32 Z" fill="#e2cf8a"/><rect x="48" y="27" width="24" height="2.6" fill="#7a2a1a"/>`;
const turban = (c) => `<path d="M45 34 Q43 18 60 15 Q77 18 75 34 Z" fill="${c}"/><path d="M46 30 Q60 22 74 30 M45 25 Q60 17 75 25" stroke="rgba(0,0,0,.18)" stroke-width="1.2" fill="none"/><path d="M68 18 Q76 8 72 2" stroke="${c}" stroke-width="3" fill="none"/>`;
const bicorne = (feathers = false) => `<path d="M34 30 Q60 10 86 30 Q60 34 34 30 Z" fill="#16161a"/><circle cx="60" cy="24" r="2.4" fill="${GOLD}"/>${feathers ? `<path d="M40 27 Q60 18 80 27" stroke="#f4f4f4" stroke-width="3" fill="none"/>` : ''}`;
const wig = () => `<path d="M46 36 Q45 18 60 17 Q75 18 74 36 Z" fill="#e8e4da" stroke="#b8b2a4" stroke-width=".6"/>${[22, 26, 30, 34].map((y) => `<path d="M47 ${y} Q60 ${y - 3} 73 ${y}" stroke="#b8b2a4" stroke-width=".6" fill="none"/>`).join('')}<path d="M51 36 L50 46 M69 36 L70 46" stroke="#e8e4da" stroke-width="3"/>`;
const fur = (c = '#5a3a22') => `<path d="M45 34 Q44 18 60 16 Q76 18 75 34 Z" fill="${c}"/><rect x="44" y="28" width="32" height="6" rx="3" fill="${c}" opacity=".8"/>`;
const toqueKnit = (c) => `<path d="M47 33 Q47 16 60 15 Q73 16 73 33 Z" fill="${c}"/><path d="M60 15 Q68 6 74 12" stroke="${c}" stroke-width="4" fill="none"/>`;
const hood = (c) => `<path d="M42 38 Q40 14 60 12 Q80 14 78 38 Q72 26 60 25 Q48 26 42 38 Z" fill="${c}"/><path d="M45 37 Q47 27 60 26 Q73 27 75 37" stroke="#d8cfc0" stroke-width="3" fill="none"/>`;
const mortarboard = () => `<path d="M38 22 L60 14 L82 22 L60 30 Z" fill="#141414"/><path d="M48 25 L48 33 Q60 37 72 33 L72 25" fill="#141414"/><path d="M80 22 V34" stroke="${GOLD}" stroke-width="1.2"/>`;

const gown = (c = '#141414', silk = false) => `<path d="M38 46 L48 44 L46 140 L34 140 Z M82 46 L72 44 L74 140 L86 140 Z" fill="${c}"/>${silk ? `<path d="M47 46 L45 140 M73 46 L75 140" stroke="#2a2a2a" stroke-width="2"/>` : ''}`;
const nameBadge = (c = WHITE) => `<rect x="66" y="56" width="10" height="4" rx="1" fill="${c}" stroke="#888" stroke-width=".4"/>`;
const vest = (c) => `<path d="M42 48 L54 46 L57 104 L41 104 Z M78 48 L66 46 L63 104 L79 104 Z" fill="${c}"/>`;
const letters = (word, c = '#e8c21a') => `<text x="60" y="${word.length > 3 ? 80 : 82}" font-size="${word.length > 12 ? 3.4 : word.length > 8 ? 4.4 : word.length > 3 ? 7 : 9}" font-weight="800" text-anchor="middle" fill="${c}" font-family="sans-serif">${word}</text>`;
const earpiece = () => `<path d="M70 32 Q73 40 70 50" stroke="#c9c9c9" stroke-width=".8" fill="none"/><circle cx="66" cy="54" r="1" fill="${GOLD}"/>`;
const plateCarrier = () => `<rect x="44" y="52" width="32" height="34" rx="3" fill="#6b6248"/><rect x="47" y="58" width="8" height="10" fill="#5a523c"/><rect x="65" y="58" width="8" height="10" fill="#5a523c"/><rect x="54" y="30" width="12" height="3" rx="1.5" fill="#111"/>`;
const tabard = (c, cross) => `<path d="M44 48 L76 48 L76 104 L44 104 Z" fill="${c}"/>${cross}`;
const redCross = () => `<path d="M56 66 H64 V72 H70 V80 H64 V86 H56 V80 H50 V72 H56 Z" fill="#d22"/>`;
const maltese = () => `<path d="M60 76 L54 66 L60 69 L66 66 Z M60 76 L54 86 L60 83 L66 86 Z M60 76 L50 70 L53 76 L50 82 Z M60 76 L70 70 L67 76 L70 82 Z" fill="${WHITE}"/>`;
const leatherApron = () => `<path d="M46 52 L74 52 L77 130 L43 130 Z" fill="#6b4226"/><path d="M52 52 L50 44 M68 52 L70 44" stroke="#6b4226" stroke-width="2"/>`;
const sashFleche = () => `<rect x="40" y="86" width="42" height="7" fill="#b3202a"/>${[44, 50, 56, 62, 68, 74].map((x) => `<path d="M${x} 86 L${x + 3} 89.5 L${x} 93" stroke="#e0a020" stroke-width="1" fill="none"/>`).join('')}<path d="M70 93 L72 112 M74 93 L76 110" stroke="#b3202a" stroke-width="2"/>`;
const singlet = () => `<path d="M48 46 L72 46 L74 104 L46 104 Z" fill="#2f4f8a"/>`;
const goggles = () => `<rect x="52" y="27" width="16" height="4" rx="2" fill="#9ab" opacity=".85"/>`;
const embroidery = (amount) => `${amount >= 1 ? `<path d="M52 43 L60 48 L68 43" stroke="${GOLD}" stroke-width="2.4" fill="none"/>` : ''}${amount >= 1 ? `<rect x="28" y="86" width="12" height="4" fill="${GOLD}"/><rect x="80" y="86" width="12" height="4" fill="${GOLD}"/>` : ''}${amount >= 2 ? [54, 62, 70, 78].map((y) => `<path d="M52 ${y} q3 -3 6 0 M62 ${y} q3 -3 6 0" stroke="${GOLD}" stroke-width="1.2" fill="none"/>`).join('') : ''}`;
const palaka = () => [50, 56, 62, 68].map((x) => `<path d="M${x} 48 V104" stroke="#fff" stroke-width=".6" opacity=".7"/>`).join('') + [58, 68, 78, 88, 98].map((y) => `<path d="M42 ${y} H78" stroke="#fff" stroke-width=".6" opacity=".7"/>`).join('');
const dustCoat = (c) => `<path d="M38 46 L82 46 L84 128 L36 128 Z" fill="${c}"/><path d="M60 46 V128" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>`;

const lvl = (job) => job?.levelId ?? '';
const is = (job, ...ids) => ids.includes(lvl(job));
/** How far up its ladder the job is (0 at the bottom, 1 at the top). */
export function rankShare(job) {
  const levels = getProfession(job?.professionId)?.levels ?? [];
  const i = levels.findIndex((l) => l.id === job?.levelId);
  return i < 0 || levels.length < 2 ? 0 : i / (levels.length - 1);
}

/** The outfit for this job in this year, or null if the job had no uniform to speak of. */
/**
 * What the raid jacket says: the American agency's letters at home; abroad the national agency's own
 * (the NCA, the BKA), read off its name or its offices' names, else plain POLICE.
 */
function jacketWord(job, pid, cc) {
  if (cc === 'US') return pid === 'usms' ? 'POLICE' : pid.toUpperCase();
  const head = String(job.employer?.name ?? '').split(/\s+[—–-]\s+/)[0].trim();
  if (/^[A-ZÀ-Ý]{2,6}$/.test(head)) return head;
  const name = String(getProfession(job.professionId)?.name ?? '');
  const paren = /\(([A-ZÀ-Ý]{2,6})\)/.exec(name)?.[1];
  if (paren) return paren;
  const words = name.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w));
  const acr = words.map((w) => w[0]).join('');
  return words.length >= 2 && acr.length <= 5 ? acr : 'POLICE';
}

/** What you wear to work (see outfitFor), with a place for the badge of grade where the service has one (ui/Insignia.js SERVED_RANKS). */
export function workOutfit(state, job) {
  const o = tradeOutfit(state, job);
  // Dress worn only at ceremonies (a diplomat's court uniform, academic dress) is not the everyday uniform: jobDress() keeps it for the gala.
  if (o?.ceremonial) return null;
  if (o && o.kind === 'uniform' && !o.rank && SERVED_RANKS.has(getProfession(job.professionId)?.template ?? job.professionId)) return { ...o, rank: 'shoulder' };
  return o;
}
/** This file's outfits, then MoreWorkwear.js's, then the trades drawn on the civilian figure (WorkDress.js). */
function tradeOutfit(state, job) {
  if (!job) return null;
  const o = outfitFor(state, job);
  if (o) return o;
  const pid = getProfession(job.professionId)?.template ?? job.professionId;
  return moreOutfit(state, job, PARTS, { pid, y: yearNow(state), cc: state.character.countryId ?? 'US', female: state.character.gender === 'female', share: rankShare(job) }) ?? workDress(state, job, PARTS);
}
/**
 * What you wear to work, whatever the job: its uniform or dress of the trade (workOutfit), else ordinary
 * business or working dress for the era, class and rank (WorkDress.js ownDress, kind 'own': not a
 * uniform), with any ceremonial dress (court uniform, academic dress) kept as the gala.
 */
export function jobDress(state, job) {
  if (!job) return null;
  const o = workOutfit(state, job);
  if (o) return o;
  const own = ownDress(state, job);
  const cer = tradeOutfit(state, job);
  if (!cer?.ceremonial) return own;
  const civilian = cer.duty ? { ...own.civilian, overBody: `${own.civilian.overBody ?? ''}${cer.duty}` } : own.civilian;
  return { ...cer, kind: 'own', civilian, gala: cer.gala ?? { hat: cer.hat, over: cer.over }, note: `${own.note} ${cer.note}` };
}
function outfitFor(state, job) {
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
      const cap = /captain|Captain|checkAirman|chiefPilot|dfo|corporatePilot|leadPilot|flightDeptManager|vpFlightOps/.test(lvl(job));
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD, '#1d1d1d', cap ? (is(job, 'chiefPilot', 'dfo', 'vpFlightOps', 'flightDeptManager') ? 2 : 1) : 0), over: shirtTie() + doubleBreast(), buttons: null, rank: 'cuff', wings: 'pilot', note: `Airline uniform, cut on the navy's: the company's gold wings on the breast, rings of gold braid on the cuffs, four for a captain${cap ? ', and gold braid on the peak of the cap' : ''}.` };
    }
    case 'flightAttendant': {
      if (y < 1930) return null;
      const coat = y >= 1966 && y < 1980 ? '#2b7fa8' : '#1f2f55';
      const hat = female ? (y < 1960 ? sideCap(coat) : y < 1976 ? pillbox(coat) : '') : y < 1970 ? peaked(coat, coat, GOLD) : '';
      return { kind: 'uniform', coat, legs: coat, skirt: female, hat, over: female ? (y >= 1976 ? scarf('#c0242f') : neckerchief(WHITE)) : shirtTie(), buttons: SILVER_BTN, rank: 'cuff', ...(is(job, 'trainee') ? {} : { wings: 'cabin' }), note: female ? (y < 1960 ? 'The stewardess\'s suit and cap of the early airlines.' : y < 1976 ? 'The jet age: a fitted suit and pillbox hat.' : 'The cabin crew suit and scarf.') : 'The steward\'s jacket, rings on the cuff.' };
    }
    case 'merchantMarine': case 'maritimeFaculty': {
      if (is(job, 'thirdMate', 'chiefMate', 'master', 'portCaptain', 'thirdAE', 'firstAE', 'chiefEngineer') || pid === 'maritimeFaculty') return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD, '#1d1d1d', is(job, 'master', 'portCaptain', 'chiefEngineer') ? 1 : 0), over: shirtTie() + doubleBreast(), buttons: null, rank: 'cuff', note: 'A merchant officer\'s reefer jacket and cap; the rings of rank on the cuff (with purple between them for engineers, in the British tradition).' };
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
      const skull = y >= 1990 && is(job, 'prep', 'line');
      return { kind: 'uniform', coat: WHITE, legs: y >= 1900 ? '#3a3a3a' : WHITE, hat: skull ? `<path d="M47 33 Q47 19 60 18 Q73 19 73 33 Z" fill="#1d1d1d"/>` : toque(h), over: neckerchief(is(job, 'exec', 'cdc', 'director', 'masterChef') ? '#2f4f7a' : WHITE) + doubleBreast('#ddd') + (y >= 1900 ? checks() : '') + apron(WHITE, false, 116), buttons: null, rank: null, note: `Chef's whites${y >= 1900 ? ' and checked trousers' : ''}; the taller the toque, the higher the rank.` };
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
      // The conductor's cap plate stays on the cap; on the coat, gold braid round each cuff (one band for a
      // conductor, none for a trainee). Approximation: roads differed (some wore silver, some service stars).
      // Railway officers wear as many cuff bands as their cap has (Insignia RAILWAY: trainmaster and road
      // foreman one, superintendent two, general manager three).
      const bands = { conductor: 1, trainmaster: 1, roadForeman: 1, superintendent: 2, gm: 3 }[lvl(job)] ?? 0;
      const braid = Array.from({ length: bands }, (_, i) => `<rect x="28.4" y="${86 - i * 3}" width="11.2" height="1.6" fill="${GOLD}"/><rect x="80.4" y="${86 - i * 3}" width="11.2" height="1.6" fill="${GOLD}"/>`).join('');
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD), over: shirtTie() + doubleBreast(GOLD) + braid, buttons: null, rank: 'cap', note: is(job, 'conductor') ? 'The conductor\'s blue suit: the cap plate, and gold braid on the cuffs.' : bands ? 'A railway officer\'s blue suit: gold bands on the cap and on each cuff.' : 'The conductor\'s blue suit and cap.' };
    }
    case 'railwayStations': {
      // Station staff in the company's (from 1948 British Railways') uniform: the porter's sleeved waistcoat and
      // cap badge, the foreman's and stationmaster's gold-lettered cap, the principal stationmaster's frock
      // coat and top hat. Approximations: the companies' colours varied; dark blue serge stands for them all;
      // the BR corporate blue from 1965 and the high-visibility vest on the platform from the 1990s.
      const serge = y >= 1965 && y < 1990 ? '#2a3a5e' : NAVY;
      const vest = y >= 1992 ? hiVis() : '';
      if (is(job, 'routeDirector', 'opsDirector') || (is(job, 'areaManager') && y >= 1975)) return { kind: 'work', coat: '#2a2a30', legs: '#2a2a30', hat: y < 1955 ? bowler() : '', over: shirtTie('#3d1f2a'), buttons: null, rank: null, note: 'A railway officer\'s suit: the line is run from an office now.' };
      if (is(job, 'areaManager') || (is(job, 'stationManager') && y < 1930)) return { kind: 'uniform', coat: '#16161a', legs: '#2e2e33', long: true, hat: topHat(), over: shirtTie('#16161a'), buttons: null, rank: null, note: 'The stationmaster of a great station: frock coat and top hat, to see the expresses away.' };
      if (is(job, 'stationManager', 'supervisor')) return { kind: 'uniform', coat: serge, legs: serge, hat: peaked(serge, serge, GOLD, '#1d1d1d', is(job, 'stationManager') ? 2 : 1), over: shirtTie() + doubleBreast(GOLD) + vest, buttons: null, rank: null, note: is(job, 'stationManager') ? 'The stationmaster\'s uniform: gold lace on the cap and brass buttons.' : 'The station foreman: "FOREMAN" in gold on the cap.' };
      if (is(job, 'signaller', 'seniorSignaller')) return y < 1985
        ? { kind: 'work', coat: WHITE, legs: serge, hat: '', over: `<path d="M44 46 L76 46 L78 98 L42 98 Z" fill="${serge}"/>${[58, 66, 74, 82, 90].map((yy) => `<circle cx="60" cy="${yy}" r="1" fill="${GOLD}"/>`).join('')}`, buttons: null, rank: null, note: 'The signalman\'s waistcoat and shirtsleeves: the levers are polished, and you never touch them with bare hands.' }
        : { kind: 'work', coat: serge, legs: '#2a2a30', hat: '', over: shirtTie(serge), buttons: null, rank: null, note: 'A signaller\'s company jumper in the box.' };
      // The porters: the lad porter is the junior grade.
      if (y < 1914) return { kind: 'uniform', coat: WHITE, legs: '#6b5a3a', hat: peaked(serge, serge, GOLD), over: `<path d="M44 46 L76 46 L78 100 L42 100 Z" fill="${serge}"/>${[56, 64, 72, 80, 88].map((yy) => `<circle cx="60" cy="${yy}" r="1.1" fill="${GOLD}"/>`).join('')}`, buttons: null, rank: null, note: is(job, 'junior') ? 'The lad porter: the company\'s cap and sleeved waistcoat over corduroys, and a barrow bigger than you.' : 'The porter\'s sleeved waistcoat, corduroys and the company cap badge.' };
      return { kind: 'uniform', coat: serge, legs: serge, hat: peaked(serge, serge, y >= 1965 ? SILVER_BTN : GOLD), over: shirtTie() + vest, buttons: y >= 1965 ? SILVER_BTN : GOLD, rank: null, note: is(job, 'junior') ? 'The lad porter\'s serge jacket and cap: "PORTER" on the badge, and the parcels to load.' : 'The porter\'s serge uniform and cap badge.' };
    }
    case 'steamRailway': {
      if (is(job, 'inspector', 'shedMaster', 'superintendent')) return { kind: 'work', coat: '#1d1d1d', legs: '#2a2a2a', hat: y < 1960 ? bowler() : '', over: shirtTie('#1d1d1d'), buttons: null, rank: null, note: 'A locomotive man promoted to the bowler hat.' };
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
    case 'judiciary': {
      // England's bench by rank (ui/RankVestments.js).
      const bench = benchDress(cc, y, lvl(job));
      if (bench) return { kind: 'vestments', ...bench, buttons: null, rank: null, ribbons: false };
      // The bench: a plain black robe over a white shirt and tie (American trial judges have worn no wig or bands).
      return { kind: 'vestments', coat: '#0d0d0d', legs: '#2a2a2a', long: true, hat: '', over: gown('#0d0d0d', true) + shirtTie('#1d1d1d'), buttons: null, rank: null, ribbons: false, note: 'The judge\'s black robe, worn on the bench.' };
    }
    case 'clergy': {
      return { kind: 'vestments', coat: '#141414', legs: '#141414', long: y < 1900, hat: '', over: y >= 1865 ? romanCollar() : bands(), buttons: null, rank: null, note: y >= 1865 ? 'Clerical black and the collar.' : 'Clerical black and preaching bands.' };
    }
    case 'anglicanClergy': {
      const bishop = is(job, 'suffragan', 'bishop', 'archbishop');
      const o = { kind: 'vestments', coat: bishop && y >= 1900 ? '#5b2a6b' : '#141414', legs: bishop && y >= 1900 ? '#5b2a6b' : '#141414', long: true, hat: '', over: (y >= 1865 ? romanCollar() : bands()) + (bishop ? pectoral() : ''), buttons: null, rank: null, note: bishop ? 'A bishop\'s purple cassock and pectoral cross.' : 'The cassock and collar.' };
      // Archdeacons, deans and bishops in apron and gaiters, to the 1960s (ui/RankVestments.js).
      const gaiters = clergyRankDress(pid, y, lvl(job));
      return gaiters ? { ...o, long: false, legs: gaiters.legs, over: gaiters.over + o.over, note: `${o.note} ${gaiters.note}` } : o;
    }
    case 'catholicClergy': case 'jesuits': case 'romanCuria': case 'holySeeDiplomacy': {
      const cardinal = is(job, 'cardinal', 'prefect', 'secState');
      const bishop = is(job, 'auxBishop', 'bishop', 'archbishop', 'secretary', 'general', 'nuncio', 'seniorNuncio', 'relations');
      const mons = is(job, 'monsignor', 'vicarGeneral', 'underSecretary', 'adjunct', 'auditor', 'counsellor', 'firstCounsellor');
      const trim = cardinal ? '#c0242f' : bishop ? '#8a2252' : mons ? '#8a2252' : null;
      const jesuit = pid === 'jesuits';
      return { kind: 'vestments', coat: cardinal ? '#b3202a' : '#141414', legs: cardinal ? '#b3202a' : '#141414', long: true, hat: cardinal ? zucchetto('#c0242f') : bishop && !jesuit ? zucchetto('#7a1f5a') : '', over: romanCollar() + (trim && !jesuit ? piping(trim) + sash(cardinal ? '#c0242f' : '#7a1f5a') : jesuit ? sash('#141414') : '') + ((bishop || cardinal) && !jesuit ? pectoral() : ''), buttons: null, rank: null, note: cardinal ? 'A cardinal\'s scarlet.' : bishop && !jesuit ? 'A bishop\'s cassock with amaranth piping, purple sash and zucchetto.' : mons ? 'A monsignor\'s piped cassock and purple sash.' : jesuit ? 'The Jesuit cassock and cincture.' : 'The cassock and Roman collar.' };
    }
    case 'privateSecurity': {
      if (is(job, 'executive', 'lossPrevention', 'director', 'cso')) return null;
      return y < 2000 ? { kind: 'uniform', coat: '#5a6270', legs: '#2a2f3a', hat: peaked('#2a2f3a', '#2a2f3a', SILVER_BTN), over: shirtTie('#1d1d1d', '#5a6270'), buttons: SILVER_BTN, rank: 'shoulder', note: 'The security officer\'s shirt and cap.' } : { kind: 'uniform', coat: '#1d1d1d', legs: '#1d1d1d', hat: '', over: '<rect x="66" y="52" width="10" height="4" fill="#ddd"/>' + belt('#111'), buttons: null, rank: 'shoulder', note: 'Security black.' };
    }
    case 'communityOfficer': {
      if (crown) {
        // The PCSO: the police uniform with a blue hat band (not the chequered one) and the
        // high-visibility jacket with its PCSO panel.
        const blue = '#2f6fb3';
        return { kind: 'uniform', coat: '#14161c', legs: '#14161c', hat: female ? `${bowler('#14161c')}<rect x="43" y="27" width="34" height="3" fill="${blue}"/>` : peaked('#14161c', blue, SILVER_BTN), over: hiVis() + `<rect x="47" y="58" width="26" height="6" fill="#1d2540"/><text x="60" y="62.4" font-size="3.6" font-weight="800" text-anchor="middle" fill="#cfe3f7" font-family="sans-serif">PCSO</text>`, buttons: SILVER_BTN, rank: 'shoulder', note: 'The PCSO\'s uniform: like a constable\'s, but with a blue hat band and "Police Community Support Officer" on the jacket.' };
      }
      // America's community service officers: a light shirt, navy trousers and the department's patch, no gun.
      return { kind: 'uniform', coat: '#b9c9dc', legs: NAVY, hat: '', over: shirtTie(NAVY, '#b9c9dc') + belt('#1d1d1d'), buttons: '#c9ced6', rank: 'shoulder', note: 'The community service officer\'s light shirt and patch: a police uniform without the gun.' };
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

    case 'trades': case 'plumbing': case 'hvac': case 'automotive': case 'transitMaintenance': case 'renewableEnergy': {
      if (mgmt || is(job, 'estimator', 'pm', 'owner', 'advisor', 'serviceManager', 'fixedOps', 'gm', 'inspector', 'chiefInspector', 'superintendent') || /superintendent_/.test(lvl(job))) return null;
      const boss = is(job, 'foreman', 'super', 'generalForeman');
      if (pid === 'automotive') return { kind: 'work', coat: y < 1960 ? '#3f4a5a' : '#2f3f5a', legs: y < 1960 ? '#3f4a5a' : '#2f3f5a', hat: y < 1960 ? peaked('#3f4a5a', '#3f4a5a', null) : '', over: smudges() + nameBadge('#f2f2f2'), buttons: null, rank: null, note: y < 1960 ? 'A garageman\'s overalls and cap.' : 'The mechanic\'s coveralls, name on the chest.' };
      const site = pid === 'trades' || pid === 'renewableEnergy' || pid === 'transitMaintenance';
      return { kind: 'work', coat: pid === 'plumbing' ? '#3f5f8a' : '#4a6a9a', legs: '#2f3f5a', hat: site ? (y < 1933 ? flatCap() : hardHat(boss ? WHITE : y < 1960 ? '#b8bcc2' : '#e8c21a')) : y < 1960 ? flatCap() : '', over: (site && y >= 1995 ? hiVis() : '') + (pid === 'plumbing' ? hickory().slice(0, 0) : ''), buttons: null, rank: null, note: boss ? 'The foreman\'s white hard hat.' : site ? (y < 1933 ? 'Work clothes and a cap.' : `A hard hat${y >= 1995 ? ' and high-visibility vest' : ''}.`) : 'Work clothes.' };
    }
    case 'manufacturing': case 'millWork': case 'waterUtility': case 'publicWorks': case 'dot': {
      if (mgmt || rankShare(job) > 0.7) return null;
      const boss = is(job, 'supervisor', 'overlooker', 'foreman', 'quality', 'chief', 'superintendent', 'cityEngineer', 'district');
      if (pid === 'millWork' && female && y < 1950) return { kind: 'work', coat: '#7a6a8a', legs: '#7a6a8a', skirt: true, hat: '', over: apron('#d8cfb8') + `<path d="M40 46 Q60 40 80 46 L76 66 Q60 60 44 66 Z" fill="#5a4a3a"/>`, buttons: null, rank: null, note: 'A mill girl\'s dress, apron and shawl.' };
      if (boss && ['manufacturing', 'millWork'].includes(pid)) return { kind: 'work', coat: y < 1970 ? '#7a5a3a' : WHITE, legs: '#3a3a3a', hat: '', over: dustCoat(y < 1970 ? '#7a5a3a' : WHITE) + shirtTie(), buttons: null, rank: null, note: y < 1970 ? 'The foreman\'s brown dust coat: the mark of authority on the shop floor.' : 'The supervisor\'s white coat.' };
      const outdoor = ['waterUtility', 'publicWorks', 'dot'].includes(pid);
      return { kind: 'work', coat: outdoor && y >= 1985 ? '#e8742a' : '#3f5f8a', legs: '#2f3f5a', hat: outdoor ? (y < 1950 ? flatCap() : hardHat(boss ? WHITE : '#e8c21a')) : y < 1950 ? flatCap('#3a3530') : '', over: (outdoor && y >= 1990 ? hiVis() : '') + (y >= 1975 && !outdoor ? goggles() : ''), buttons: null, rank: null, note: outdoor ? (y >= 1985 ? 'Safety orange.' : 'Work clothes.') : y < 1950 ? 'Overalls and a cap.' : 'Coveralls and safety glasses.' };
    }
    case 'agriculture': case 'hawaiiSugar': case 'plantation': {
      if (pid === 'plantation') {
        if (is(job, 'labourer')) return null;
        return { kind: 'work', coat: '#c9b98a', legs: '#c9b98a', hat: y < 1960 ? pith() : slouch('#7a6448'), over: shirtTie('#5a4a2a', '#d8ccaa'), buttons: '#6b4a2b', rank: null, note: y < 1960 ? 'The planter\'s khaki drill and sun helmet.' : 'The estate manager\'s khaki and hat.' };
      }
      if (pid === 'hawaiiSugar') return is(job, 'luna', 'headLuna') ? { kind: 'work', coat: '#c9b98a', legs: '#6b5a3a', hat: slouch('#6b5a3a'), over: '', buttons: '#6b4a2b', rank: null, note: 'The luna\'s khaki and hat: the overseer rode the fields.' } : rankShare(job) > 0.6 ? null : { kind: 'work', coat: '#3a5a9a', legs: '#2f3f5a', hat: strawHat(), over: palaka(), buttons: null, rank: null, note: 'The palaka work shirt and straw hat of the cane fields.' };
      if (mgmt || rankShare(job) > 0.5) return null;
      if (cc === 'GB' && y < 1900) return { kind: 'work', coat: '#d8ccaa', legs: '#5a4a3a', long: true, hat: flatBrim('#3a3530'), over: [52, 56, 60, 64, 68].map((x) => `<path d="M${x} 50 V70" stroke="#b8ac8a" stroke-width=".7"/>`).join(''), buttons: null, rank: null, note: 'The farm labourer\'s smock-frock.' };
      return { kind: 'work', coat: '#c9b48a', legs: '#3f5f8a', hat: cc === 'US' ? (y >= 1975 ? `<path d="M47 32 Q47 18 60 18 Q73 18 73 32 Z" fill="#2f5a2f"/><path d="M60 32 Q74 31 82 35 Q70 36 60 34 Z" fill="#2f5a2f"/><rect x="53" y="22" width="14" height="6" fill="#f2f2f2"/>` : strawHat()) : ['IN', 'PK', 'BD', 'NP', 'LK'].includes(cc) ? turban('#f2efe6') : flatCap(), over: `<path d="M48 64 L72 64 L72 104 L48 104 Z" fill="#3f5f8a"/><path d="M50 48 L52 66 M70 48 L68 66" stroke="#3f5f8a" stroke-width="2.4"/>`, buttons: null, rank: null, note: 'Bib overalls.' };
    }
    case 'retail': case 'hospitality': case 'cosmetology': {
      if (mgmt || rankShare(job) > 0.5) return null;
      if (pid === 'cosmetology') return { kind: 'work', coat: y >= 1970 ? '#1d1d1d' : WHITE, legs: '#1d1d1d', hat: '', over: '', buttons: null, rank: null, note: y >= 1970 ? 'The salon\'s black tunic.' : 'A white salon smock.' };
      if (pid === 'hospitality') return { kind: 'uniform', coat: '#2a2f45', legs: '#2a2f45', hat: '', over: shirtTie('#8a1f2a') + nameBadge(GOLD), buttons: GOLD, rank: null, note: 'The hotel\'s blazer and name badge.' };
      if (y < 1980) return { kind: 'work', coat: y < 1950 ? '#e8e2d2' : '#f2f2f2', legs: '#3a3a3a', hat: '', over: shirtTie('#3a3a3a') + apron(WHITE, false, 112), buttons: null, rank: null, note: 'The shop assistant\'s coat and apron.' };
      return { kind: 'work', coat: '#5f7fb0', legs: '#2a2a3a', hat: '', over: vest('#2f5aa8') + nameBadge(), buttons: null, rank: null, note: 'The store vest and name badge.' };
    }
    case 'athletics': case 'fitness': {
      if (is(job, 'gm', 'president', 'clubGm', 'regional', 'fitnessManager', 'frontDesk')) return null;
      const coach = is(job, 'assistant', 'coordinator', 'headCoach', 'coach', 'trainer', 'senior', 'master');
      if (pid === 'fitness' || coach) return { kind: 'work', coat: '#2f4f8a', legs: '#2f4f8a', hat: '', over: `<path d="M44 48 L44 104 M76 48 L76 104" stroke="#fff" stroke-width="1.6"/>${pid === 'athletics' ? '<circle cx="60" cy="60" r="1.6" fill="#ccc"/><path d="M60 46 V58" stroke="#ccc" stroke-width=".6"/>' : ''}`, buttons: null, rank: null, note: pid === 'athletics' ? 'The coach\'s tracksuit, and a whistle.' : 'The trainer\'s tracksuit.' };
      return { kind: 'uniform', coat: '#b3202a', legs: WHITE, hat: '', over: `<text x="60" y="80" font-size="14" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">${(job.levelId?.length ?? 2) + 7}</text>${is(job, 'allStar') ? '<rect x="80" y="56" width="12" height="4" fill="#e8c21a"/><text x="86" y="59.4" font-size="3" text-anchor="middle" fill="#111" font-weight="700">C</text>' : ''}`, buttons: null, rank: null, note: is(job, 'allStar') ? 'Team colours, and the captain\'s armband.' : 'Team colours.' };
    }
    case 'law': case 'prosecution': case 'publicDefender': {
      // Wigs: England and Wales, Australia, Hong Kong, Jamaica, Kenya, Nigeria; Ireland to 2011, New Zealand to the
      // 1990s, India to independence. South Africa's advocates robe without them.
      const wigs = ['GB', 'AU', 'JM', 'HK', 'KE', 'NG'].includes(cc) || (cc === 'IE' && y < 2011) || (cc === 'NZ' && y < 1995) || (cc === 'IN' && y < 1947);
      const robed = wigs || ['ZA', 'NZ', 'IE', 'IN'].includes(cc);
      if (!robed || is(job, 'clerk')) return null;
      const silk = is(job, 'seniorCounsel', 'partner', 'seniorPartner', 'practiceChair', 'managingPartner', 'chiefDeputy', 'first') || /first_/.test(lvl(job));
      return { kind: 'vestments', coat: '#141414', legs: '#2a2a2a', hat: wigs ? wig() : '', over: gown('#141414', silk) + bands(), buttons: null, rank: null, note: silk ? `Court dress of ${['GB', 'NZ', 'JM'].includes(cc) || (['AU', 'HK', 'IE', 'IN', 'KE', 'NG', 'ZA'].includes(cc) && y < ({ IE: 1922, IN: 1947, ZA: 1961, KE: 1963, NG: 1960, HK: 1997, AU: 1993 }[cc] ?? 0)) ? `${y >= 1952 && y < 2022 ? 'Queen' : 'King'}'s Counsel` : 'Senior Counsel'}: the silk gown that gives "taking silk" its name.` : `Court dress: ${wigs ? 'the wig, ' : ''}the bands and the stuff gown of a junior barrister${wigs ? '' : ' (no wig here)'}.` };
    }
    case 'education': case 'university': case 'college': {
      if (pid === 'education' && (!CROWN.includes(cc) || y >= 1965 || rankShare(job) > 0.6)) return null;
      if (pid !== 'education' && !is(job, 'professor', 'fullProfessor', 'chair', 'dean', 'provost', 'president', 'vc', 'chancellor', 'distinguished', 'emeritus')) return null;
      return { kind: 'vestments', coat: '#3a3a42', legs: '#3a3a42', hat: pid === 'education' ? '' : mortarboard(), over: gown('#141414') + shirtTie('#1d1d1d') + (pid === 'education' ? '' : `<path d="M44 46 Q60 66 76 46" stroke="${facultyOf(state).colour}" stroke-width="4" fill="none"/>`), buttons: null, rank: null, note: pid === 'education' ? 'The schoolmaster\'s gown, worn in class until the 1960s.' : `Academic dress: gown, square cap, and the hood in ${facultyOf(state).name}.` };
    }
    case 'colonialService': case 'colonialMedical': case 'canalZone': {
      if (pid === 'canalZone') {
        if (is(job, 'pilot', 'pilotTrainee', 'marineDirector')) return { kind: 'uniform', coat: WHITE, legs: WHITE, hat: peaked(WHITE, NAVY, GOLD, '#1d1d1d', is(job, 'marineDirector') ? 1 : 0), over: doubleBreast(GOLD), buttons: null, rank: null, note: 'The canal pilot\'s whites.' };
        if (rankShare(job) > 0.6) return null;
        return { kind: 'work', coat: '#c9b98a', legs: '#5a5a4a', hat: y < 1950 ? pith() : hardHat('#e8c21a'), over: '', buttons: null, rank: null, note: 'Work khaki in the Zone\'s heat.' };
      }
      if (is(job, 'clerk', 'seniorClerk', 'dresser', 'hospitalAssistant')) return { kind: 'work', coat: WHITE, legs: WHITE, hat: '', over: '', buttons: '#ccc', rank: null, note: 'White drill for the tropics.' };
      const governor = is(job, 'governor', 'chiefSecretary', 'dms');
      return { kind: 'uniform', coat: governor ? WHITE : '#d8ccaa', legs: governor ? WHITE : '#d8ccaa', hat: y < 1965 || is(job, 'governor') ? pith(WHITE.replace('f6f6f4', 'fbfbf8'), is(job, 'governor') ? '#e8e8e8' : null) : '', over: governor ? embroidery(1) : shirtTie('#5a4a2a', '#e8e0cc'), buttons: GOLD, rank: governor ? null : 'shoulder', ribbons: true, note: is(job, 'governor') ? 'A governor\'s white full dress and the sun helmet with its plume of swan feathers.' : governor ? 'White dress uniform with gold lace.' : y < 1965 ? 'Khaki drill and the sun helmet.' : 'Khaki drill.' };
    }
    case 'colonialTroops': case 'gurkhaContingent': {
      const vco = is(job, 'jemadar', 'subedar', 'subedarMajor', 'stationInspector', 'asp', 'dsp');
      if (pid === 'gurkhaContingent') return { kind: 'uniform', coat: '#2f3f5a', legs: '#2f3f5a', hat: slouch('#3f4a33', true), over: '<path d="M78 60 L86 90" stroke="#6b4a2b" stroke-width="3"/>', buttons: SILVER_BTN, rank: vco ? 'shoulder' : 'sleeve', note: 'The Gurkha slouch hat, and the kukri.' };
      return { kind: 'uniform', coat: y < 1885 ? '#b3202a' : '#8a7a4a', legs: y < 1885 ? '#1d1d2b' : '#8a7a4a', hat: turban(y < 1885 ? '#1d2b4f' : '#8a7a4a'), over: '<rect x="40" y="88" width="42" height="3.5" fill="#6b4a2b"/>', buttons: GOLD, rank: vco ? 'shoulder' : 'sleeve', ribbons: true, note: `${y < 1885 ? 'Scarlet' : 'Khaki'} and the pagri: the turban of the Indian Army.${vco ? ' A viceroy\'s commissioned officer wears his rank on the shoulder.' : ''}` };
    }
    case 'hudsonsBay': case 'klondike': case 'sheepStation': case 'antarctic': {
      if (pid === 'antarctic') return y < 1950 ? { kind: 'work', coat: '#8a7a5a', legs: '#5a4a3a', hat: hood('#8a7a5a'), over: '', buttons: null, rank: null, note: 'Burberry gabardine windproofs and furs.' } : { kind: 'work', coat: cc === 'US' || cc === 'NZ' ? '#c0242f' : '#e8742a', legs: '#2a2a3a', hat: hood(cc === 'US' || cc === 'NZ' ? '#c0242f' : '#e8742a'), over: goggles(), buttons: null, rank: null, note: 'The big red parka of the ice.' };
      if (pid === 'hudsonsBay') return is(job, 'factor', 'commissioner', 'postmaster', 'clerk') ? { kind: 'work', coat: '#1d1d1d', legs: '#3a3a3a', long: true, hat: is(job, 'clerk') ? fur() : y < 1900 ? topHat() : '', over: shirtTie('#1d1d1d'), buttons: null, rank: null, note: is(job, 'clerk') ? 'A clerk in town clothes and a fur cap.' : 'The factor\'s frock coat: a gentleman of the Company.' } : { kind: 'work', coat: '#e8e2d2', legs: '#3a3a42', long: true, hat: toqueKnit('#b3202a'), over: sashFleche() + '<path d="M38 60 H82 M38 64 H82" stroke="#2f4f8a" stroke-width="2"/>', buttons: null, rank: null, note: 'The voyageur\'s capote, red toque and arrow sash.' };
      if (pid === 'klondike') return is(job, 'owner', 'king') ? { kind: 'work', coat: '#5a3a22', legs: '#2a2a2a', long: true, hat: topHat(), over: '<path d="M38 46 L82 46" stroke="#7a5a3a" stroke-width="6"/>', buttons: GOLD, rank: null, note: 'A Klondike king\'s fur coat and silk hat.' } : { kind: 'work', coat: '#8a2a2a', legs: '#4a4a3a', hat: slouch('#5a4a3a'), over: '<path d="M44 48 L48 104 M76 48 L72 104" stroke="#3a2a1a" stroke-width="2"/>', buttons: null, rank: null, note: 'A flannel shirt, braces and a slouch hat.' };
      if (is(job, 'shearer', 'gunShearer')) return { kind: 'work', coat: '#d9c2a3', legs: '#3a3a3a', hat: '', over: singlet(), buttons: null, rank: null, note: 'The shearer\'s navy singlet.' };
      return { kind: 'work', coat: is(job, 'overseer', 'manager', 'grazier') ? '#7a6a4a' : '#c9c0aa', legs: '#d8ccaa', hat: slouch('#6b5a3a'), over: '', buttons: '#6b4a2b', rank: null, note: is(job, 'grazier') ? 'The grazier\'s tweed and hat.' : 'Moleskins and a wide-brimmed hat.' };
    }
    case 'tailoring': {
      if (mgmt) return null;
      const tape = '<path d="M50 46 Q52 70 48 92 M70 46 Q68 70 72 92" stroke="#e8c21a" stroke-width="1.4" fill="none"/>';
      return female ? { kind: 'work', coat: '#4a4a6a', legs: '#4a4a6a', skirt: true, hat: '', over: tape, buttons: null, rank: null, note: 'A plain dress and the tape measure round the neck.' }
        : { kind: 'work', coat: '#f2efe6', legs: '#3a3a3a', hat: '', over: vest('#3a3a3a') + tape, buttons: null, rank: null, note: 'Shirtsleeves, waistcoat and the tape measure.' };
    }
    case 'shoemaking': {
      if (mgmt) return null;
      return { kind: 'work', coat: '#e8e2d2', legs: '#3a3530', hat: y < 1950 ? flatCap() : '', over: apron('#6b4a2b'), buttons: null, rank: null, note: 'The cobbler\'s leather apron.' };
    }
    case 'baking': {
      if (mgmt) return null;
      return { kind: 'work', coat: WHITE, legs: '#3a3a3a', hat: `<path d="M48 32 Q48 22 60 21 Q72 22 72 32 Z" fill="${WHITE}"/>`, over: apron(WHITE, false), buttons: null, rank: null, note: 'Whites, apron and cap, and flour on everything.' };
    }
    case 'handloom': case 'traditionalHealing': {
      const south = ['IN', 'PK', 'BD', 'NP', 'LK'].includes(cc);
      return { kind: 'work', coat: '#e8e0cc', legs: '#e8e0cc', long: true, skirt: female, hat: south && !female ? turban('#f2efe6') : '', over: '', buttons: null, rank: null, note: pid === 'handloom' ? 'Homespun cloth, as you weave it.' : 'Your own clothes; the healer is known by the bag of medicines.' };
    }
    case 'marketTrading': {
      return { kind: 'work', coat: female ? '#c0503a' : '#6a7a5a', legs: '#3a3530', skirt: female, hat: female && ['NG', 'GH', 'SN', 'CI', 'TG', 'BJ'].includes(cc) ? '<path d="M44 26 Q60 8 76 26 Q60 20 44 26 Z" fill="#e8a020"/>' : '', over: apron('#d8cfb8', false, 104), buttons: null, rank: null, note: 'A trader\'s apron with the money pocket.' };
    }
    case 'carrying': {
      if (mgmt) return null;
      return { kind: 'work', coat: '#d8d0bc', legs: '#d8d0bc', hat: ['JP', 'CN', 'VN'].includes(cc) ? strawHat() : '<path d="M46 28 Q60 22 74 28" stroke="#f2efe6" stroke-width="4" fill="none"/>', over: '', buttons: null, rank: null, note: ['IN', 'PK', 'BD'].includes(cc) ? 'A vest, a lungi, and a cloth twisted round the head.' : 'Light cotton, and a hat against the sun.' };
    }
    case 'pastoralism': {
      const shuka = ['KE', 'TZ'].includes(cc);
      return { kind: 'work', coat: shuka ? '#b3202a' : '#8a7a5a', legs: shuka ? '#b3202a' : '#5a4a3a', long: true, hat: '', over: shuka ? '<path d="M44 50 L76 90 M76 50 L44 90" stroke="#1d3f7a" stroke-width="1.6"/>' : '', buttons: null, rank: null, note: shuka ? 'The red shuka, and a herding stick.' : 'A herder\'s cloak and stick.' };
    }
    case 'midwifery': {
      if (is(job, 'wetNurse', 'attendant')) return null;
      return { kind: 'uniform', coat: '#5a7ab0', legs: '#5a7ab0', skirt: true, hat: y < 1980 ? `<path d="M48 30 Q60 18 72 30 Z" fill="${WHITE}"/>` : '', over: apron(WHITE), buttons: null, rank: null, note: y < 1980 ? 'The district midwife\'s blue dress, apron and cap, and the black bag.' : 'Midwife\'s scrubs.' };
    }
    case 'fineArt': {
      return { kind: 'work', coat: '#7a8aa0', legs: '#3a3a3a', long: true, hat: y < 1960 ? '<ellipse cx="60" cy="24" rx="13" ry="5" fill="#2a2a2a"/>' : '', over: '<circle cx="52" cy="70" r="1.8" fill="#b3202a"/><circle cx="68" cy="80" r="1.6" fill="#2f5aa8"/><circle cx="58" cy="90" r="1.4" fill="#e8c21a"/>', buttons: null, rank: null, note: `A painter's smock${y < 1960 ? ' and beret' : ''}, paint on everything.` };
    }
    case 'pullmanPorter': {
      return { kind: 'uniform', coat: WHITE, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD), over: '', buttons: GOLD, rank: null, note: 'The Pullman porter\'s white jacket on duty, and the cap with "PULLMAN PORTER" in brass.' };
    }
    case 'negroLeagues': {
      if (is(job, 'manager', 'owner')) return null;
      return { kind: 'uniform', coat: '#e8e2d2', legs: '#e8e2d2', hat: peaked('#1d3f7a', '#1d3f7a', null), over: '<text x="60" y="66" font-size="8" font-weight="800" text-anchor="middle" fill="#1d3f7a" font-family="serif">M</text>', buttons: null, rank: null, note: 'Flannel uniform and cap: the barnstorming bus came with it.' };
    }
    case 'blacksmith': {
      if (is(job, 'ironmaster', 'forgeMaster')) return { kind: 'work', coat: '#1d1d1d', legs: '#4a4a52', long: y < 1910, hat: y < 1910 ? topHat() : y < 1955 ? bowler() : '', over: shirtTie('#1d1d1d'), buttons: null, rank: null, note: 'The ironmaster in frock coat and top hat.' };
      return { kind: 'work', coat: '#d8ccaa', legs: '#3a3530', hat: is(job, 'striker', 'apprentice') && y < 1960 ? flatCap() : '', over: leatherApron() + smudges(), buttons: null, rank: null, note: 'Shirtsleeves and the leather apron.' };
    }
    case 'animalControl': {
      if (rankShare(job) > 0.6) return null;
      return { kind: 'uniform', coat: '#8a7a5a', legs: '#2f3f2f', hat: y < 1990 ? peaked('#2f3f2f', '#2f3f2f', GOLD) : '', over: shirtTie('#2f3f2f', '#8a7a5a'), buttons: '#6b4a2b', rank: 'sleeve', note: 'The animal control officer\'s uniform.' };
    }
    case 'customs': {
      const shield = `<path d="M47 55 L51 53.5 L55 55 V59 Q55 62 51 63.5 Q47 62 47 59 Z" fill="${GOLD}"/>`;
      // Port officers are uniformed; import specialists work in an office, and the top of the service in a suit.
      // The early cut (the inspector's tunic and peaked cap) is approximate: dress rules varied by port.
      if (is(job, 'specialist') || rankShare(job) > 0.75) return null;
      if (y >= 2003) return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: '', over: belt('#111') + shield, buttons: null, rank: 'shoulder', note: 'The navy of Customs and Border Protection, from 2003: the officer\'s badge and patch, rank on the collar and shoulders.' };
      if (y >= 1970) return { kind: 'uniform', coat: '#a9c2e0', legs: NAVY, hat: '', over: shirtTie(NAVY, '#a9c2e0') + shield, buttons: null, rank: 'shoulder', note: 'The Customs inspector\'s light blue shirt and badge.' };
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: peaked(NAVY, NAVY, GOLD), over: shirtTie(), buttons: GOLD, rank: 'shoulder', note: 'The Customs inspector\'s tunic and cap, with the service\'s badge.' };
    }
    case 'fbi': case 'dea': case 'atf': case 'usms': case 'usss': {
      if (rankShare(job) > 0.55) return null;
      if (pid === 'usss') return { kind: 'work', coat: '#1d1d22', legs: '#1d1d22', hat: '', over: shirtTie('#1d1d1d') + (y >= 1965 ? earpiece() : ''), buttons: null, rank: null, note: `The dark suit${y >= 1965 ? ', the earpiece and the lapel pin' : ''} of the protective detail.` };
      if (y < 1980) return null;
      return { kind: 'work', coat: NAVY, legs: '#3a3a3a', hat: y >= 1995 ? `<path d="M46 32 Q46 17 60 17 Q74 17 74 32 Z" fill="${NAVY}"/><path d="M60 32 Q72 32 80 35 Q70 36 60 34 Z" fill="${NAVY}"/>` : '', over: letters(jacketWord(job, pid, cc)), buttons: null, rank: null, note: 'The raid jacket: plain clothes, until the door goes in.' };
    }
    case 'privateMilitary': {
      if (y < 1990 || is(job, 'programManager', 'vpOps')) return null;
      return { kind: 'work', coat: '#a39a7a', legs: '#8a7a5a', hat: '', over: plateCarrier(), buttons: null, rank: null, note: 'Contractor kit: khakis, plate carrier and wraparound sunglasses.' };
    }
    case 'icrc': case 'maltaRelief': {
      if (rankShare(job) > 0.5 || y < 1960) return null;
      return pid === 'icrc' ? { kind: 'work', coat: '#8a8f99', legs: '#3a3f4a', hat: '', over: tabard(WHITE, redCross()), buttons: null, rank: null, note: 'The delegate\'s white bib with the red cross: protection, not decoration.' } : { kind: 'work', coat: '#b3202a', legs: '#2a2a3a', hat: '', over: maltese(), buttons: null, rank: null, note: 'The relief jacket with the eight-pointed cross.' };
    }
    case 'research': case 'forensics': case 'nationalLab': {
      if (rankShare(job) > 0.6) return null;
      if (pid === 'forensics' && is(job, 'csi') && y >= 1990) return { kind: 'work', coat: WHITE, legs: WHITE, hat: `<path d="M45 34 Q45 17 60 16 Q75 17 75 34 Z" fill="${WHITE}" stroke="#bbb" stroke-width=".6"/>`, over: '<rect x="52" y="40" width="16" height="6" rx="2" fill="#d8dde3"/>', buttons: null, rank: null, note: 'The scene suit: so you leave nothing of your own behind.' };
      return { kind: 'work', coat: WHITE, legs: '#3a3a4a', long: true, hat: '', over: shirtTie('#4a5a7a') + (y >= 1960 ? goggles() : ''), buttons: '#ccc', rank: null, note: 'The lab coat.' };
    }
    case 'spaceIndustry': {
      if (!is(job, 'candidate', 'astronaut', 'commander', 'chiefAstronaut') || y < 1959) return null;
      return { kind: 'uniform', coat: '#2f4f8a', legs: '#2f4f8a', hat: '', over: '<circle cx="70" cy="56" r="4" fill="#1d2b6f"/><path d="M66 56 Q70 52 74 56" stroke="#c0242f" stroke-width="1"/><rect x="47" y="54" width="9" height="5" fill="#fff"/><rect x="47" y="54" width="9" height="2.5" fill="#b3202a"/>', buttons: null, rank: null, note: is(job, 'commander', 'chiefAstronaut') ? 'The blue flight suit, with the mission patches of a commander.' : 'The blue flight suit.' };
    }
    case 'childcare': case 'caregiving': case 'dentalHygiene': case 'imaging': case 'physicalTherapy': case 'respiratoryTherapy': case 'occupationalTherapy': case 'speechPathology': case 'dietitian': {
      if (rankShare(job) > 0.6) return null;
      if (pid === 'childcare') return CROWN.includes(cc) && y < 1990 ? { kind: 'uniform', coat: '#7a5a3a', legs: '#7a5a3a', skirt: female, hat: y < 1960 ? flatBrim('#5a3a22') : '', over: belt('#5a3a22'), buttons: null, rank: null, note: 'The nursery nurse\'s uniform, Norland brown.' } : null;
      if (y < 1965) return pid === 'caregiving' ? null : { kind: 'work', coat: WHITE, legs: WHITE, skirt: female, hat: '', over: '', buttons: '#ccc', rank: null, note: 'Hospital whites.' };
      const col = { caregiving: '#6f9f8a', dentalHygiene: '#7a6fa8', imaging: '#3f6f8a', physicalTherapy: '#2f4f6a', respiratoryTherapy: '#4a7aa8', occupationalTherapy: '#5a8a6a', speechPathology: '#6a5a8a', dietitian: '#8a6a4a' }[pid];
      return { kind: 'work', coat: col, legs: y >= 1990 ? col : NAVY, hat: '', over: pid === 'caregiving' ? nameBadge() : '', buttons: null, rank: null, note: y >= 1990 ? 'Scrubs, in the colour of the trade.' : 'A clinical tunic.' };
    }
    case 'svalbardCoal': {
      if (is(job, 'mineManager', 'director')) return null;
      return { kind: 'work', coat: '#2f2f2f', legs: '#2a2a2a', hat: y < 1920 ? flatCap('#2a2a2a') : hardHat(is(job, 'shiftLeader') ? '#f2f2f2' : '#e8742a', true), over: smudges(), buttons: null, rank: null, note: 'Pit clothes at 78° north.' };
    }
    case 'paratransit': {
      if (!is(job, 'driver', 'senior', 'trainer') || y < 1975) return null;
      return { kind: 'work', coat: '#3f6f9a', legs: NAVY, hat: '', over: nameBadge(), buttons: null, rank: null, note: 'The driver\'s polo shirt.' };
    }
    default: return null;
  }
}

/* ---- Volunteer emergency services: what each wore, by service and period ---- */
const fireHelmet = (c, front = GOLD) => `<path d="M44 32 Q44 14 60 13 Q76 14 76 32 Q82 34 86 38 Q60 34 34 38 Q38 34 44 32 Z" fill="${c}"/><rect x="56" y="16" width="8" height="10" rx="1" fill="${front}"/>`;
const ballCap = (c, peak = c) => `<path d="M47 31 Q47 17 60 17 Q73 17 73 31 Z" fill="${c}"/><path d="M47 29 Q36 30 34 33 Q47 33 52 31 Z" fill="${peak}"/>`;
const plus = (c = WHITE) => `<path d="M57 64 H63 V70 H69 V76 H63 V82 H57 V76 H51 V70 H57 Z" fill="${c}"/>`;
/**
 * The volunteer's own uniform: the red flannel shirt and leather helmet of the 19th-century volunteer
 * fireman, the special constable's tunic and peaked cap, the ski patrol's red jacket and white cross.
 * Officer ranks (the upper half of the ladder) wear rank on the shoulder; the rest on the sleeve.
 */
export function volunteerOutfit(serviceId, rankIndex, { y = 2000, cc = 'US', female = false, top = 6 } = {}) {
  const officer = rankIndex >= Math.max(2, Math.ceil(top / 2));
  const rank = officer ? 'shoulder' : 'sleeve';
  const crown = CROWN.includes(cc);
  switch (serviceId) {
    case 'fire':
      if (y < 1900) return { kind: 'uniform', coat: '#b3202a', legs: '#1d1d1d', hat: fireHelmet('#1d1d1d'), over: doubleBreast(WHITE), buttons: null, rank, note: 'The volunteer fireman\'s red flannel shirt with its bib front, and the leather helmet with the company\'s number on the frontpiece.' };
      return { kind: 'uniform', coat: NAVY, legs: NAVY, hat: fireHelmet(rankIndex >= top ? WHITE : officer ? '#b3202a' : y < 1975 ? '#1d1d1d' : '#e3c21a', officer ? GOLD : '#c9ced6'), over: shirtTie('#1d1d1d', '#e9edf3'), buttons: officer ? GOLD : SILVER_BTN, rank, note: `Station uniform${officer ? ', with the officer\'s coloured helmet' : ''}${y >= 1975 && rankIndex >= top ? ' (the chief\'s white helmet)' : ''}.` };
    case 'police':
      return { kind: 'uniform', coat: crown ? '#141a26' : '#26344f', legs: crown ? '#141a26' : '#26344f', hat: female && crown && y >= 1940 ? bowler('#141a26') : peaked(crown ? '#141a26' : '#26344f', crown ? '#141a26' : '#26344f', '#c9ced6'), over: shirtTie(), buttons: SILVER_BTN, rank, skirt: female && y < 1990, note: crown ? 'The special constable\'s tunic and cap: the regulars\' uniform, with "SC" on the shoulder.' : 'The police reserve uniform, the department\'s own, with "Reserve" on the patch.' };
    case 'ambulance':
      if (y < 1970) return { kind: 'uniform', coat: crown ? '#141414' : WHITE, legs: crown ? '#141414' : NAVY, hat: peaked(crown ? '#141414' : WHITE, crown ? '#141414' : NAVY, '#c9ced6'), over: crown ? maltese() : '', buttons: SILVER_BTN, rank, note: crown ? 'The St John Ambulance Brigade\'s black uniform with the eight-pointed cross.' : 'The ambulance attendant\'s white coat.' };
      return { kind: 'uniform', coat: crown ? '#2f5d3a' : '#1f3b5a', legs: crown ? '#2f5d3a' : '#1f3b5a', hat: '', over: hiVis() + nameBadge(), buttons: null, rank, note: 'Ambulance crew uniform under a reflective jacket.' };
    case 'sar': return { kind: 'work', coat: '#d9541e', legs: '#3a3a3a', hat: y >= 1960 ? hardHat('#d9541e') : knit('#d9541e'), over: y >= 1960 ? letters('SAR', WHITE) : '', buttons: null, rank, note: 'Search and rescue orange: seen from a helicopter, and from across a ravine.' };
    case 'wildland': return { kind: 'work', coat: y >= 1970 ? '#e3c21a' : '#7a6a4a', legs: y >= 1970 ? '#3e5b3a' : '#4a4a40', hat: hardHat(y >= 1970 ? '#e3c21a' : '#8a7a5a'), over: '', buttons: null, rank, note: y >= 1970 ? 'The yellow Nomex shirt and green trousers of the wildland crews.' : 'Work clothes and a tin hat: the fire crews before fire-resistant cloth.' };
    case 'auxiliary': return { kind: 'uniform', coat: '#2a3f6b', legs: '#2a3f6b', hat: y >= 1995 ? ballCap('#2a3f6b') : peaked(NAVY, NAVY, '#c9ced6'), over: y >= 1995 ? '' : shirtTie(), buttons: SILVER_BTN, rank, note: 'The Auxiliary wears the service\'s uniform with silver, not gold, and the "A" on the insignia.' };
    case 'cap': return { kind: 'uniform', coat: '#4a5f8a', legs: '#2f3e5e', hat: sideCap('#4a5f8a'), over: shirtTie('#2f3e5e', '#9fb3d1'), buttons: SILVER_BTN, rank, note: 'Civil Air Patrol blues, the Air Force\'s uniform with CAP\'s own badges.' };
    case 'cert': return { kind: 'work', coat: '#6b6f78', legs: '#3b4a6b', hat: hardHat('#3f9b3f'), over: vest('#3f9b3f') + letters('CERT', WHITE), buttons: null, rank, note: 'The team\'s green helmet and vest over your own clothes.' };
    case 'redcross': return { kind: 'work', coat: '#5a5a5a', legs: '#3b4a6b', hat: '', over: tabard(WHITE, redCross()), buttons: null, rank, note: 'The Red Cross tabard: the emblem the Geneva Conventions protect.' };
    case 'skiPatrol': return { kind: 'work', coat: '#c62828', legs: '#1d1d1d', hat: y >= 1990 ? hardHat('#c62828') : knit('#c62828'), over: plus(WHITE), buttons: null, rank, note: 'The patroller\'s red jacket with the white cross.' };
    case 'mrc': return { kind: 'work', coat: NAVY, legs: '#8a8f99', hat: '', over: stethoscope() + nameBadge(), buttons: null, rank, note: 'The Medical Reserve Corps polo and ID badge.' };
    default: return { kind: 'work', coat: '#5a5a5a', legs: '#3b4a6b', hat: '', over: hiVis(), buttons: null, rank, note: 'A volunteer\'s reflective vest.' };
  }
}

/* ---- Specialist postings: what a posting changes about the uniform ---- */
const fedora = (c = '#3a3a40') => `<path d="M47 30 Q47 18 60 18 Q73 18 73 30 Z" fill="${c}"/><path d="M37 30 Q60 25 83 30 Q60 35 37 30 Z" fill="${c}"/><rect x="47" y="26" width="26" height="2.4" fill="#1d1d1d"/>`;
const tacHelmet = (c = '#2b2f36') => `<path d="M45 33 Q44 15 60 14 Q76 15 75 33 L71 35 Q60 31 49 35 Z" fill="${c}"/>`;
const flightHelmet = () => `<path d="M45 34 Q44 14 60 13 Q76 14 75 34 Z" fill="#f2f2f2"/><rect x="50" y="24" width="20" height="5" rx="2" fill="#1d1d1d" opacity=".8"/>`;
const k9Patch = () => `<rect x="64" y="58" width="12" height="7" rx="1" fill="#1d1d1d"/><text x="70" y="63.2" font-size="4" font-weight="800" text-anchor="middle" fill="#f2c94c" font-family="Arial">K-9</text>`;
/**
 * The outfit a posting brings, or null where the posting keeps the ordinary uniform: plain clothes for
 * detectives (the badge on the belt), the armed units' tactical kit, traffic's high-visibility jacket,
 * the rescue and hazmat crews' kit, the flight suit of the air ambulance.
 */
export function assignmentOutfit(assignmentId, { y = 2000, cc = 'US', female = false, coat = NAVY, service = 'police' } = {}) {
  const crown = CROWN.includes(cc);
  switch (assignmentId) {
    // Special Branch, the intelligence division: plain clothes, and nothing on show.
    case 'special': return { kind: 'uniform', coat: y < 1970 ? '#33302c' : '#2a2d33', legs: y < 1970 ? '#33302c' : '#24272c', hat: y < 1965 && !female ? fedora('#2a2a2e') : '', over: shirtTie(y < 1970 ? '#2a2a2a' : '#3b3f47'), buttons: '#444', rank: null, noBadge: true, skirt: female && y < 1975, note: 'Plain clothes, and nothing on show: Special Branch and the intelligence officers keep their warrant cards in their pockets.' };
    // The training school: the instructor's campaign hat (American and Canadian academies) or the cap.
    case 'training': return { kind: 'uniform', coat, legs: coat, hat: service === 'fire' ? peaked(coat, coat, GOLD) : ['US', 'CA'].includes(cc) && y >= 1920 ? flatBrim('#6b5a3a') : peaked(coat, coat, '#c9ced6'), over: letters('INSTRUCTOR', '#f2f2f2') + belt('#1d1d1d'), buttons: '#c9ced6', rank: 'sleeve', note: ['US', 'CA'].includes(cc) && service !== 'fire' ? 'The training school: the instructor\'s campaign hat, and a voice that carries across the drill square.' : 'The training school: the ordinary uniform, marked INSTRUCTOR.' };
    // Fire prevention: the inspector's light uniform shirt, the badge on the chest.
    case 'prevention': return { kind: 'uniform', coat: y >= 1960 ? '#e6ecf3' : coat, legs: NAVY, hat: '', over: y >= 1960 ? shirtTie('#1d2540', '#e6ecf3') : '', buttons: '#c9ced6', rank: 'sleeve', note: 'Fire prevention: the inspector\'s uniform shirt, a clipboard and the authority to close the building.' };
    // Fire investigation: a dark jacket marked for the job.
    case 'investigation': return { kind: 'uniform', coat: '#22324a', legs: '#22324a', hat: '', over: letters(cc === 'US' ? 'FIRE MARSHAL' : 'FIRE INVESTIGATION', '#e8c21a'), buttons: null, rank: 'sleeve', note: 'Fire investigation: the marked jacket over plain clothes, and boots for the ashes.' };
    case 'cid': return { kind: 'uniform', coat: y < 1970 ? '#4a4540' : '#3d4048', legs: y < 1970 ? '#4a4540' : '#2f3238', hat: y < 1965 && !female ? fedora() : '', over: shirtTie(y < 1970 ? '#6b1f1f' : '#2a4a7a'), buttons: '#555', rank: null, badgeAt: 'belt', skirt: female && y < 1975, note: y < 1965 ? 'Plain clothes: a suit and a hat, the badge clipped to the belt.' : 'Plain clothes: the suit, the badge on the belt beside the gun.' };
    case 'armed': case 'tactical': case 'bortac': case 'cert': return y < 1968 ? null : { kind: 'uniform', coat: '#2b2f36', legs: '#2b2f36', hat: tacHelmet(), over: plateCarrier(), buttons: null, rank: 'sleeve', note: 'Tactical dress: the helmet and the plate carrier over the dark uniform.' };
    case 'traffic': return y < 1925 ? null : { kind: 'uniform', coat, legs: coat, hat: crown ? peaked('#f6f6f4', '#1d1d1d', '#c9ced6') : ['US', 'CA'].includes(cc) && y >= 1995 ? '' : peaked(coat, coat, '#c9ced6'), over: y >= 1975 ? hiVis() : belt('#f6f6f4'), buttons: '#c9ced6', rank: 'sleeve', note: y >= 1975 ? 'Traffic: the high-visibility jacket over the uniform.' : crown ? 'Traffic: the white cap of the motor patrols.' : 'Traffic: a white Sam Browne belt for the road.' };
    case 'k9': return { kind: 'uniform', coat, legs: coat, hat: ['US', 'CA'].includes(cc) && y >= 1995 ? '' : peaked(coat, coat, '#c9ced6'), over: k9Patch() + belt('#1d1d1d'), buttons: '#c9ced6', rank: 'sleeve', note: 'The dog section: the ordinary uniform with the K-9 patch.' };
    case 'rescue': return { kind: 'work', coat: '#d9541e', legs: '#2b2b2b', hat: hardHat('#d9541e'), over: letters('RESCUE', '#fff'), buttons: null, rank: null, note: 'Technical rescue: the orange coverall and helmet.' };
    case 'hazmat': return y < 1975 ? null : { kind: 'work', coat: '#e6d33a', legs: '#e6d33a', hat: hood('#e6d33a'), over: '', buttons: null, rank: null, note: 'Hazardous materials: the encapsulating suit.' };
    case 'air': return { kind: 'work', coat: '#2d3a4a', legs: '#2d3a4a', hat: flightHelmet(), over: nameBadge(), buttons: null, rank: null, note: 'The air ambulance: a flight suit and helmet.' };
    default: return null;
  }
}

/** The drawing parts, for MoreWorkwear.js and WorkDress.js. */
export const PARTS = { peaked, flatCap, topHat, bowler, hardHat, knit, flatBrim, pillbox, sideCap, beret, pith, slouch, turban, bicorne, wig, mortarboard, hood, shirtTie, bowTie, apron, romanCollar, bands, stethoscope, hiVis, doubleBreast, sash, piping, neckerchief, belt, buckle, gown, nameBadge, vest, letters, embroidery, smudges, leatherApron, dustCoat };
