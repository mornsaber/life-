/**
 * Your papers, issued and retired over a life: the staff pass, the warrant card, the military ID,
 * the union card with its stamps, the licences and tickets of your trade, the volunteer's
 * membership card, the birth and marriage certificates, the ration book, the draft card, the
 * national ID of the state that issued it. Each is described as its issuer made it in its year
 * (a works pass before the 1950s, a photo badge, then a smartcard on a lanyard) and drawn in
 * ui/views/PapersView.js.
 *
 * Each year the papers you hold now are compared with those on file: a new one is issued, one
 * whose design changed is superseded, one past its term is renewed (the old passport comes back
 * with its corners cut), and one you no longer hold goes to the archive with the reason (a pass
 * stamped VOID, a warrant card surrendered, a licence lapsed, the state that issued it gone).
 *
 * state.papers = { held: { [key]: paper }, old: [paper + { to, why }], mil: n, v: 1 }
 *   paper = { key, line, group, kind, cc, design, head, sub, lines: [[k, v]], note, since, from,
 *             polity?, seal?, stamps?, valid? }
 *
 * The same paper keeps its key while only its details change (a promotion rewrites the grade on
 * the pass); the key changes with the design, so each design of a life is kept once. Saves from
 * before this module derive their archive from the career, service, volunteer and marriage
 * histories and the credentials that lapsed.
 */
import { yearNow, cityStateOfDay, brokeUp } from '../world/Eras.js';
import { COUNTRIES, citizenshipsOf } from '../world/Countries.js';
import { passportsOf } from '../world/Passports.js';
import { CREDENTIALS } from '../credentials/CredentialRegistry.js';
import { serviceOfJob } from '../publicsafety/Uniformed.js';
import { branchOf, rankOf } from '../military/MilitaryEngine.js';
import { SERVICES, rankOfMember } from '../emergency/EmergencyEngine.js';
import { myUnion } from '../career/LaborUnions.js';
import { rationNow } from './FoodOfTheDay.js';
import { papersLine } from './migration/InternalMigration.js';
import { degreeLabel } from '../education/Catalog.js';
import { STATES } from './States.js';
import { REGIONS } from './Regions.js';

const ccOf = (state) => state.character.countryId ?? 'US';
const born = (state) => state.character.birthYear ?? (yearNow(state) - state.character.age);
const at = (state, age) => (age == null ? null : born(state) + age);
const nameOf = (state) => `${state.character.firstName} ${state.character.lastName}`;
/** A stable number for a paper (the same every year for the same holder and issuer). */
export const paperNo = (state, salt, n = 8) => { let h = 7; for (const ch of `${state.character.firstName}${state.character.lastName}${born(state)}${salt}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return String(h).padStart(10, '0').slice(0, n); };
const stateName = (state) => STATES[REGIONS[state.character.regionId]?.state]?.name ?? null;
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'LT', 'LV', 'EE', 'MD', 'KG', 'TJ', 'TM'];
const inGDR = (state) => ccOf(state) === 'DE' && /East Germany/.test(cityStateOfDay(state, state.character.regionId)?.name ?? '');
const initials = (s) => String(s).replace(/^the /i, '').split(/[\s—–-]+/).filter((w) => /^[A-Z]/.test(w) && !/^(Of|And|The|For)$/.test(w)).map((w) => w[0]).join('').slice(0, 4);

/* ------------------------------------------------------------------ */
/* Work                                                                */
/* ------------------------------------------------------------------ */

const RAIL = ['railroad', 'steamRailway', 'railwayStations', 'pullmanPorter', 'transitPolice'];
const MINES = ['coalMining', 'svalbardCoal'];
const GOV = ['federal', 'state', 'municipal'];

/** The staff pass of its day: a works pass or letter, a photo badge (from about 1950), a smartcard (from about 1995). */
export function workDesign(y, job, cc) {
  if (cc === 'US' && job.sector === 'federal' && y >= 2006) return 'piv';
  return y < 1950 ? 'paper' : y < 1995 ? 'badge' : 'smart';
}

/** The pass or card your job gives you, or null (a small firm before the photo-ID years gave none). */
export function workPaper(state, job, y = yearNow(state), cc = ccOf(state), { since = null } = {}) {
  if (!job?.employer?.name && !job?.employerName) return null;
  const employer = job.employer?.orgName ?? job.employer?.name ?? job.employerName;
  const service = serviceOfJob(job);
  const no = paperNo(state, `work${employer}`, 6);
  const base = { group: 'work', cc, since, lines: [['Name', nameOf(state)], [service ? 'Rank' : 'Grade', job.title ?? ''], ['No.', no]], seal: GOV.includes(job.sector) ? initials(employer) || null : null };
  const id = job.employer?.id ?? employer;
  if (service === 'police') {
    // The warrant card: Britain's and the Commonwealth's "warrant", America's photo ID behind the badge.
    const commonwealth = ['GB', 'IE', 'AU', 'NZ', 'IN', 'CA', 'ZA', 'HK', 'SG', 'MY'].includes(cc);
    const design = y < 1950 ? 'paper' : 'wallet';
    return { ...base, kind: 'warrant', line: `work:${id}`, key: `work:${id}:warrant:${design}`, design, head: commonwealth ? 'Warrant Card' : cc === 'US' ? 'Police Identification' : { DE: 'Dienstausweis', AT: 'Dienstausweis', FR: 'Carte professionnelle', IT: 'Tessera di riconoscimento', ES: 'Carné profesional', RU: 'Служебное удостоверение' }[cc] ?? 'Police ID', sub: employer, note: commonwealth ? 'Shown on demand: it is your authority, not the uniform.' : 'Carried in the badge wallet.', badge: 'police' };
  }
  if (service === 'fire' || service === 'ems' || service === 'corrections') {
    const design = y < 1950 ? 'paper' : y < 1995 ? 'badge' : 'smart';
    return { ...base, kind: 'serviceid', line: `work:${id}`, key: `work:${id}:${service}:${design}`, design, head: { fire: cc === 'US' ? 'Firefighter Identification' : 'Fire Service Identity Card', ems: 'Ambulance Service ID', corrections: 'Prison Service ID' }[service], sub: employer, badge: service };
  }
  if (MINES.includes(job.professionId)) {
    // The lamp check: a brass tally with your number, handed in for a lamp at the start of a shift.
    // Approximation: tallies from the 1880s, when safety lamps were issued from a lamp room.
    if (y < 1880) return null;
    return { ...base, kind: 'lamp', line: `work:${id}`, key: `work:${id}:lamp`, design: 'tally', head: employer, lines: [['', no.slice(-3)]], note: 'Hand it in for your lamp; if it is not back on the board at the end of the shift, they come looking.' };
  }
  if (job.professionId === 'merchantMarine' || job.professionId === 'docks') {
    if (job.professionId === 'merchantMarine') {
      const head = cc === 'GB' ? 'Discharge Book (Dis. A)' : cc === 'US' ? (y >= 2009 ? 'Merchant Mariner Credential' : y >= 1942 ? 'Merchant Mariner\'s Document' : 'Continuous Discharge Book') : 'Seaman\'s Book';
      return { ...base, kind: 'seabook', line: `work:${id}`, key: `work:${id}:sea:${head}`, design: 'booklet', bg: cc === 'GB' ? '#3b4f3a' : '#2a3a55', head, sub: cc === 'GB' ? 'Board of Trade' : cc === 'US' ? 'U.S. Coast Guard' : 'Shipping office', lines: [['Name', nameOf(state)], ['Rating', job.title ?? ''], ['Book No.', no]], note: 'Every voyage signed off: ship, dates, and "Very Good" for conduct.' };
    }
  }
  if (RAIL.includes(job.professionId) && job.professionId !== 'transitPolice') {
    // Railway staff travel free or at quarter fare: the pass and the privilege ticket.
    const head = cc === 'GB' ? (y < 1948 ? `${employer} — Free Pass` : 'British Railways — Staff Pass') : cc === 'US' ? 'Annual Pass' : 'Railway Staff Pass';
    return { ...base, kind: 'railpass', line: `work:${id}`, key: `work:${id}:rail:${workDesign(y, job, cc)}`, design: y < 1950 ? 'paper' : workDesign(y, job, cc), head, sub: employer, note: cc === 'GB' ? 'And privilege tickets at a quarter of the fare.' : 'Good over the company\'s lines.' };
  }
  if (job.professionId === 'journalism' && y >= 1900) {
    // Approximation: America's police-issued press cards, Britain's NUJ card and from 1992 the UK Press Card.
    const head = cc === 'GB' ? (y >= 1992 ? 'UK Press Card' : 'NUJ Press Card') : cc === 'US' ? 'Press — Police Department Press Card' : cc === 'FR' ? 'Carte de presse' : 'Press Card';
    return { ...base, kind: 'press', line: `work:${id}`, key: `work:${id}:press:${y < 1950 ? 'paper' : 'card'}`, design: y < 1950 ? 'paper' : 'card', bg: y < 1950 ? '#efe6c8' : '#f6f2e6', head, sub: employer, note: 'Behind the lines, past the tape.' };
  }
  const design = workDesign(y, job, cc);
  // Before the photo badge, only the big works (and the state) gave a pass.
  if (design === 'paper' && !['enterprise', 'mega'].includes(job.employer?.size) && !GOV.includes(job.sector)) return null;
  return { ...base, kind: 'workid', line: `work:${id}`, key: `work:${id}:${design}`, design, head: design === 'piv' ? 'PIV — Personal Identity Verification' : employer, sub: design === 'piv' ? employer : design === 'paper' ? 'Works pass' : design === 'smart' ? 'Staff pass' : 'Employee identification', note: design === 'paper' ? 'Show at the gate.' : design === 'piv' ? 'HSPD-12 (2004): a smartcard for federal buildings and networks.' : '' };
}

const MIL_ID = (cc, y, svc) => {
  const reserve = svc.component === 'reserve';
  if (cc === 'US') {
    // Approximations: DD Form 2 from 1949, the Common Access Card from 2001.
    if (y >= 2001) return { head: 'Common Access Card', design: 'smart', bg: '#f3f5f8' };
    if (y >= 1949) return { head: `DD Form 2 — Armed Forces of the United States`, design: 'card', bg: reserve ? '#f0c8c8' : '#cfe3cf', note: reserve ? 'Red: the reserves.' : 'Green: active duty.' };
    return svc.track === 'enlisted' ? null : { head: 'WD AGO Form 65-1 — Identification Card', design: 'paper', bg: '#e8e0c6' };
  }
  if (cc === 'GB') return y < 1946 ? { head: svc.branch === 'airForce' ? 'RAF Form 1250' : 'Soldier\'s Service and Pay Book (AB 64)', design: 'booklet', bg: '#a48a5c' } : y >= 1970 ? { head: 'MOD Form 90 — Identity Card', design: 'card', bg: '#e9eef2' } : { head: 'Service Identity Card', design: 'paper', bg: '#e6e1cf' };
  if (cc === 'DE') return y < 1946 ? (y >= 1935 ? { head: 'Soldbuch', design: 'booklet', bg: '#7d6e55' } : null) : { head: 'Truppenausweis', design: 'card', bg: '#e3e8d8' };
  if (SOVIET.includes(cc) && y < 1992) return { head: 'Военный билет', sub: 'Military card', design: 'booklet', bg: '#4a5a3a' };
  if (cc === 'FR') return { head: 'Carte d\'identité militaire', design: y < 1960 ? 'paper' : 'card', bg: '#e4e8f0' };
  return y < 1950 ? { head: 'Military paybook', design: 'booklet', bg: '#7a6a4c' } : { head: 'Military identity card', design: 'card', bg: '#e6e9ee' };
};

function militaryPaper(state, svc, y = yearNow(state), cc = svc.nation ?? ccOf(state)) {
  const d = MIL_ID(cc, y, svc);
  if (!d) return null;
  let rank = '';
  try { rank = rankOf(svc).title; } catch { rank = svc.rankTitle ?? ''; }
  let branch = '';
  try { branch = branchOf(svc)?.name ?? ''; } catch { branch = ''; }
  return { group: 'work', kind: 'milid', line: `mil:${cc}`, key: `mil:${cc}:${d.head}`, cc, design: d.design, bg: d.bg, head: d.head, sub: d.sub ?? branch, lines: [['Name', nameOf(state)], ['Rank', rank], ['Service No.', paperNo(state, `mil${cc}`, 8)]], note: d.note ?? '', since: at(state, svc.joinedAge), seal: cc === 'US' ? 'DoD' : null };
}

function clearancePass(state, y, cc) {
  const c = state.publicService?.clearance;
  if (!c || !['active', 'current'].includes(c.status) || state.military?.service) return null;
  const job = state.career.job;
  // Federal staff carry the PIV (above); contractors and others a building pass that shows the clearance.
  if (cc === 'US' && y >= 2006 && job?.sector === 'federal') return null;
  if (y < 1950) return null;
  const level = String(c.level ?? '').replace(/([A-Z])/g, ' $1').replace(/^./, (x) => x.toUpperCase());
  return { group: 'work', kind: 'clearance', line: 'clearance', key: `clearance:${y < 1995 ? 'badge' : 'smart'}`, cc, design: y < 1995 ? 'badge' : 'smart', head: 'Facility Access Pass', sub: job?.employer?.name ?? '', lines: [['Name', nameOf(state)], ['Clearance', level], ['No.', paperNo(state, 'clr', 7)]], note: 'Wear it above the waist; surrender it when you go.', since: at(state, c.grantedAge), stripe: /top/i.test(c.level) ? '#c8a000' : '#2a6a2a' };
}

function unionCard(state, y, cc) {
  const mine = state.unions?.mine;
  if (!mine) return null;
  let u = null;
  try { u = myUnion(state); } catch { u = null; }
  const name = u?.name ?? state.career.job?.employer?.union?.name ?? 'Your union';
  const years = Math.max(1, state.character.age - (mine.since ?? state.character.age) + 1);
  // Approximation: a dues book with a stamp for each year paid (most unions stamped weekly or monthly).
  return { group: 'work', kind: 'union', line: `union:${mine.unionId}`, key: `union:${mine.unionId}:${y < 1980 ? 'book' : 'card'}`, cc, design: y < 1980 ? 'paper' : 'card', bg: y < 1980 ? '#e9dcc2' : '#f2e9d8', head: name, sub: mine.role && mine.role !== 'member' ? `Member — ${mine.role}` : 'Membership card', lines: [['Name', nameOf(state)], ['Member since', String(at(state, mine.since) ?? y)]], stamps: Math.min(12, years), since: at(state, mine.since) };
}

/* ------------------------------------------------------------------ */
/* Competencies (credentials/CredentialRegistry)                       */
/* ------------------------------------------------------------------ */

/** Drawn elsewhere in Your Papers (the driving licence, the pilot's licence, the seafarer's papers). */
const WALLET_CATS = ['driving', 'aviation', 'maritime'];
/** Who issued it, in its country and year (Approximation: the regulator of the day, else the category's board). */
function issuerOf(id, cc, y, state) {
  const st = stateName(state);
  switch (id) {
    case 'barLicense': return cc === 'US' ? `Supreme Court of ${st ?? 'the State'}` : cc === 'GB' ? 'The Law Society' : 'The Bar';
    case 'medicalLicense': return cc === 'GB' ? 'General Medical Council' : cc === 'US' ? `${st ?? 'State'} Board of Medical Examiners` : 'Medical Council';
    case 'rn': return cc === 'GB' ? (y >= 2002 ? 'Nursing and Midwifery Council' : y >= 1983 ? 'UKCC' : y >= 1919 ? 'General Nursing Council' : 'Hospital certificate') : cc === 'US' ? `${st ?? 'State'} Board of Nursing` : 'Nursing council';
    case 'pe': return cc === 'US' ? `${st ?? 'State'} Board of Professional Engineers` : 'Engineering Council';
    case 'forklift': return cc === 'GB' ? 'RTITB' : 'Employer-certified (OSHA)';
    case 'servSafe': return cc === 'US' ? 'ServSafe' : cc === 'GB' ? 'Chartered Institute of Environmental Health' : 'Food safety authority';
    case 'indentures': return 'Master and apprentice';
    default: return null;
  }
}
const CRED_HEAD = {
  GB: { servSafe: 'Basic Food Hygiene Certificate', forklift: 'Counterbalance Lift Truck Certificate' },
};

function credentialPaper(state, id, h, y, cc, group) {
  const c = CREDENTIALS[id];
  if (!c) return null;
  const earned = at(state, h.earnedAge) ?? y;
  const design = id === 'indentures' ? 'indenture' : c.kind === 'license' && ['professional', 'health'].includes(c.category) ? 'cert' : c.kind === 'internal' ? 'cert' : y < 1960 ? 'paper' : 'card';
  // Britain's HGV licence was its own document from 1970 until the 1990s' EU driving licence took the classes in.
  return { group, kind: 'cred', cred: id, line: `cred:${id}`, key: `cred:${id}`, cc, design, head: CRED_HEAD[cc]?.[id] ?? c.name, sub: issuerOf(id, cc, y, state) ?? '', lines: [['Holder', nameOf(state)], ['Issued', String(earned)]], since: earned, icon: c.icon ?? '' };
}

function hgvPaper(state, y, cc) {
  if (cc !== 'GB' || y < 1970 || y >= 1997) return null;
  const held = state.credentials?.held ?? {};
  if (held.cdlA?.status !== 'active' && held.cdlB?.status !== 'active') return null;
  return { group: 'competency', kind: 'cred', cred: 'cdlA', line: 'hgv', key: 'hgv:GB', cc, design: 'paper', bg: '#e4ead8', head: 'Heavy Goods Vehicle Driver\'s Licence', sub: 'Traffic Commissioner', lines: [['Name', nameOf(state)], ['Class', held.cdlA?.status === 'active' ? '1' : '3']], note: 'The HGV licence of 1970, apart from your ordinary licence.' };
}

/* ------------------------------------------------------------------ */
/* Volunteer service                                                   */
/* ------------------------------------------------------------------ */

function volunteerPapers(state, y, cc) {
  const out = [];
  const certs = new Set();
  for (const sid of Object.keys(SERVICES)) {
    const m = state.emergency?.[sid];
    if (!m || typeof m !== 'object') continue;
    let rank = '';
    try { rank = rankOfMember(sid, m)?.title ?? ''; } catch { rank = ''; }
    const org = m.serviceName ?? SERVICES[sid].name;
    const special = sid === 'police' && ['GB', 'IE', 'AU', 'NZ'].includes(m.countryId ?? cc);
    const since = at(state, m.joinedAge);
    const design = y < 1950 ? 'paper' : y < 1995 ? 'card' : 'smart';
    out.push({ group: 'volunteer', kind: special ? 'warrant' : 'vol', svc: sid, rankIndex: m.rankIndex ?? 0, line: `vol:${sid}`, key: `vol:${sid}:${m.unit ?? ''}:${design}`, cc: m.countryId ?? cc, design: special ? 'wallet' : design, head: special ? 'Warrant Card — Special Constable' : org, sub: m.unit ?? '', lines: [['Name', nameOf(state)], ['Rank', rank], ['Member since', String(since ?? y)]], since });
    // Long service, every five years from ten (Approximation: most services mark 10, 15, 20 … years).
    const yrs = m.years ?? 0;
    if (yrs >= 10) {
      const tier = Math.floor(yrs / 5) * 5;
      out.push({ group: 'volunteer', kind: 'longservice', line: `vol-ls:${sid}`, key: `vol-ls:${sid}:${tier}`, cc, design: 'cert', head: `${tier} Years' Service`, sub: org, lines: [['Awarded to', nameOf(state)], ['For', `${tier} years of voluntary service`]], since: y - (yrs - tier) });
    }
    for (const id of SERVICES[sid].credentials ?? []) certs.add(id);
  }
  return { papers: out, certs };
}

/* ------------------------------------------------------------------ */
/* Personal papers                                                     */
/* ------------------------------------------------------------------ */

/** When civil birth registration began (Approximation for most; the US as the Birth Registration Area filled in). */
const CIVIL_REG = { GB: 1837, IE: 1864, FR: 1792, BE: 1796, NL: 1811, DE: 1876, IT: 1866, ES: 1871, PT: 1911, CH: 1876, AT: 1939, SE: 1686, NO: 1688, DK: 1646, FI: 1749, US: 1915, CA: 1900, AU: 1856, NZ: 1848, JP: 1872, RU: 1918, PL: 1946, MX: 1859, AR: 1886, BR: 1889, IN: 1969, CN: 1958, ZA: 1923, IL: 1948, KR: 1953 };
function birthCertificate(state) {
  const y0 = born(state);
  const cc = state.character.birthCountry ?? state.character.originCountry ?? ccOf(state);
  const from = CIVIL_REG[cc] ?? 1920;
  if (y0 < from) return null;
  const head = cc === 'JP' ? '戸籍謄本 (Family register)' : cc === 'SE' || cc === 'NO' || cc === 'DK' || cc === 'FI' ? 'Extract from the parish register' : cc === 'CN' ? '出生证 (Birth certificate)' : cc === 'DE' ? 'Geburtsurkunde' : cc === 'FR' ? 'Acte de naissance' : cc === 'IT' ? 'Atto di nascita' : cc === 'ES' ? 'Certificado de nacimiento' : 'Certificate of Birth';
  return { group: 'personal', kind: 'birth', line: 'birth', key: 'birth', cc, design: 'cert', head, sub: COUNTRIES[cc]?.name ?? cc, lines: [['Name', nameOf(state)], ['Born', String(y0)]], since: y0 };
}

const MARRIAGE_HEAD = { DE: 'Heiratsurkunde', FR: 'Livret de famille', IT: 'Certificato di matrimonio', ES: 'Libro de familia', JP: '婚姻届受理証明書' };
function marriagePaper(state, p, cc) {
  const y = at(state, p.since) ?? yearNow(state);
  return { group: 'personal', kind: 'marriage', line: `marriage:${p.id}`, key: `marriage:${p.id}`, cc, design: MARRIAGE_HEAD[cc] === 'Livret de famille' || MARRIAGE_HEAD[cc] === 'Libro de familia' ? 'booklet' : 'cert', bg: '#6a2a2a', head: MARRIAGE_HEAD[cc] ?? 'Certificate of Marriage', sub: COUNTRIES[cc]?.name ?? '', lines: [['Between', nameOf(state)], ['and', `${p.firstName} ${p.lastName ?? ''}`.trim()], ['Married', String(y)]], since: y };
}

const RATION_HEAD = { gb: (age) => (age < 5 ? 'Ration Book RB2 (green)' : age < 16 ? 'Ration Book RB4 (blue)' : 'Ration Book RB1 (buff)'), us: () => 'War Ration Book', de: () => 'Lebensmittelkarte', fr: () => 'Carte d\'alimentation', it: () => 'Tessera annonaria', nl: () => 'Distributiekaart', suWar: () => 'Продовольственная карточка', suLate: () => 'Талоны', cn: () => '粮票 (Grain coupons)', cu: () => 'Libreta de abastecimiento', in: () => 'Ration Card', eg: () => 'Tamween card', jp: () => '配給通帳 (Ration passbook)', pl: () => 'Kartki', ca: () => 'Ration Book', aunz: () => 'Ration Book', ie: () => 'Ration Book' };
const RATION_BG = { gb: (age) => (age < 5 ? '#c9dfc0' : age < 16 ? '#c2d3e8' : '#e3d2a6') };
function rationPaper(state, y, cc) {
  let r = null;
  try { r = rationNow(state); } catch { r = null; }
  if (!r) return null;
  const age = state.character.age;
  const head = (RATION_HEAD[r.id] ?? (() => `Ration card (${r.name})`))(age);
  return { group: 'personal', kind: 'ration', line: `ration:${r.id}`, key: `ration:${r.id}:${head}`, cc, design: 'booklet', bg: (RATION_BG[r.id] ?? (() => '#d8cba8'))(age), head, sub: COUNTRIES[cc]?.name ?? '', lines: [['Holder', nameOf(state)], ['Serial', paperNo(state, `ration${r.id}`, 6)]], note: r.name, since: y };
}

/** America's draft registration, by era: the 1917 card, the 1940 certificate, the 1948 card, the 1980 acknowledgement. */
function draftCard(state, y, cc) {
  if (cc !== 'US' || state.character.gender === 'female') return null;
  const age = state.character.age;
  const war1 = y >= 1917 && y <= 1919 && age >= 18 && age <= 45;
  const war2 = y >= 1940 && y <= 1946 && age >= 18 && age <= 64;
  const cold = y >= 1948 && y <= 1975 && age >= 18 && age <= 26;
  const sss = y >= 1980 && age >= 18 && age <= 25 && state.military?.sss?.registered;
  if (!(war1 || war2 || cold || sss)) return null;
  const head = war1 ? 'Registration Certificate' : war2 ? 'Registration Certificate (DSS Form 2)' : cold ? 'Selective Service Registration Certificate (SSS Form 2)' : 'Selective Service Registration Acknowledgement';
  return { group: 'personal', kind: 'draft', line: 'draft', key: `draft:${head}`, cc, design: sss ? 'paper' : 'card', bg: '#efe8d2', head, sub: 'Selective Service System', lines: [['Name', nameOf(state)], ['Local Board', stateName(state) ?? '']], note: war2 || cold ? 'Carry it on your person at all times.' : '', since: y };
}

function socialNumber(state, y, cc) {
  const age = state.character.age;
  const worked = Boolean(state.career.job) || (state.career.history ?? []).length > 0;
  if (cc === 'US' && y >= 1936 && (worked || age >= 16 || y >= 1987)) {
    // From 1946 to 1972 the card said it was not for identification.
    const design = y < 1946 ? 'a' : y < 1972 ? 'b' : 'c';
    return { group: 'personal', kind: 'ssn', line: 'ssn', key: `ssn:${design}`, cc, design: 'ssn', head: 'Social Security', sub: design === 'b' ? 'FOR SOCIAL SECURITY PURPOSES — NOT FOR IDENTIFICATION' : '', lines: [['', `${paperNo(state, 'ssn', 3)}-${paperNo(state, 'ssn2', 2)}-${paperNo(state, 'ssn3', 4)}`], ['', nameOf(state).toUpperCase()]], since: y };
  }
  if (cc === 'GB' && y >= 1948 && (worked || age >= 16)) {
    // The NI card was stamped each week until 1975; then the number on its own card.
    const design = y < 1975 ? 'stamp' : 'number';
    const no = paperNo(state, 'ni', 6);
    return { group: 'personal', kind: 'ni', line: 'ni', key: `ni:${design}`, cc, design: design === 'stamp' ? 'paper' : 'card', bg: design === 'stamp' ? '#d9e6cf' : '#eaf0e0', head: design === 'stamp' ? 'National Insurance Card' : 'National Insurance Number Card', sub: 'Ministry of Pensions and National Insurance', lines: [['Name', nameOf(state)], ['Number', `${String.fromCharCode(65 + (+no[0] % 20))}${String.fromCharCode(65 + (+no[1] % 20))} ${no.slice(0, 2)} ${no.slice(2, 4)} ${no.slice(4, 6)} A`]], stamps: design === 'stamp' ? 12 : 0, since: y };
  }
  return null;
}

/** Voter cards where the state issues one (Approximation: held while of age and the vote is yours). */
const VOTER = {
  FR: (y) => (y >= 1871 && !(y >= 1940 && y <= 1944) ? { head: 'Carte électorale', from: 21, women: 1945 } : null),
  IN: (y) => (y >= 1993 ? { head: 'Elector\'s Photo Identity Card (EPIC)', from: 18, women: 1950 } : null),
  MX: (y) => (y >= 1991 ? { head: y >= 2014 ? 'Credencial para votar — INE' : 'Credencial para votar — IFE', from: 18, women: 1953 } : null),
  BR: (y) => (y >= 1932 ? { head: 'Título de Eleitor', from: y >= 1988 ? 16 : 18, women: 1932 } : null),
};
function voterCard(state, y, cc) {
  const v = VOTER[cc]?.(y);
  if (!v || state.character.age < v.from || (state.character.gender === 'female' && y < v.women)) return null;
  if (!citizenshipsOf(state).includes(cc)) return null;
  return { group: 'personal', kind: 'voter', line: `voter:${cc}`, key: `voter:${cc}:${v.head}`, cc, design: y < 1990 ? 'paper' : 'card', bg: cc === 'FR' ? '#f1e3e6' : '#eef0f4', head: v.head, sub: COUNTRIES[cc]?.name ?? '', lines: [['Name', nameOf(state)], ['No.', paperNo(state, `vote${cc}`, 8)]], since: y };
}

function libraryCard(state, y, cc) {
  const l = state.reading?.library;
  if (!l?.name) return null;
  return { group: 'personal', kind: 'library', line: 'library', key: `library:${l.name}`, cc, design: y < 1970 ? 'paper' : 'card', bg: '#e8e2d0', head: l.name, sub: l.kind === 'subscription' ? 'Subscriber' : 'Borrower\'s ticket', lines: [['Name', nameOf(state)], ['Since', String(at(state, l.since) ?? y)]], since: at(state, l.since) };
}

function degreePapers(state, cc) {
  return (state.education?.degrees ?? []).map((d, i) => {
    const y = at(state, d.year);
    const gb = (y ?? 0) < 1918 ? 'School leaving certificate' : y < 1951 ? 'School Certificate' : y < 1988 ? 'GCE O-Level certificate' : 'GCSE certificate';
    const name = d.type === 'highschool' && !d.label && cc !== 'US' ? (cc === 'GB' ? gb : 'School leaving certificate') : degreeLabel(d);
    return { group: 'personal', kind: 'degree', line: `degree:${i}`, key: `degree:${i}:${d.programId}`, cc, design: 'cert', head: name, lines: [['Conferred on', nameOf(state)], ['Year', String(y ?? '')]], since: y };
  });
}

/** National identity cards and internal passports by country and era (Approximation: held by every adult citizen). */
function nationalId(state, cc, y) {
  const age = state.character.age;
  const d = (head, design, bg, o = {}) => ({ head, design, bg, ...o });
  // The Soviet passport outlived the Union: Russia's own internal passport came in 1997, six years on (Approximation: four for the other republics).
  const fell = brokeUp(state, 'sovietCollapse', 1991, y) ? (state.era?.events?.sovietCollapse?.year ?? 1991) : null;
  if (SOVIET.includes(cc) && y >= 1933 && (fell == null || y < fell + (cc === 'RU' ? 6 : 4))) {
    if (age < 16) return null;
    const line = cc === ccOf(state) ? papersLine(state, y) : null;
    if (line && /No internal passport/.test(line)) return null;
    return d('Паспорт СССР', 'booklet', '#2f4a3a', { sub: 'Internal passport of the USSR', polity: 'SU', note: line ? line.replace(/^🪪 /, '') : 'With your propiska stamped inside.' });
  }
  if (cc === 'RU' && fell != null && age >= 14) return d('Паспорт гражданина Российской Федерации', 'booklet', '#6b1a2a', { polity: 'RU' });
  if (cc === 'DE') {
    if (y >= 1938 && y < 1945 && age >= 15) return d('Kennkarte', 'paper', '#cfc8b4', { polity: 'Reich' });
    if (y >= 1949 && y < 1990 && inGDR(state) && age >= 14) return d('Personalausweis für Bürger der DDR', 'booklet', '#20386a', { polity: 'DDR', sub: 'Deutsche Demokratische Republik' });
    if (y >= 1951 && age >= 16) return y < 1987 ? d('Bundespersonalausweis', 'booklet', '#4a5d4a', { polity: 'BRD' }) : d('Personalausweis', y >= 2010 ? 'smart' : 'card', y >= 2010 ? '#e8ecef' : '#dfe8e4', { polity: 'BRD', sub: 'Bundesrepublik Deutschland', valid: 10 });
    return null;
  }
  if (cc === 'GB' && y >= 1939 && y < 1952) return d('National Registration Identity Card', 'paper', age < 16 ? '#c2d3e8' : '#e3d2a6', { note: 'Abolished in February 1952.' });
  if (cc === 'FR' && y >= 1940 && age >= 16) return y < 1955 ? d('Carte d\'identité de Français', 'paper', '#efe2c8') : y < 1988 ? d('Carte nationale d\'identité', 'paper', '#e6dcc8', { sub: 'cartonnée' }) : d('Carte nationale d\'identité', 'card', y >= 2021 ? '#e6eef6' : '#f0e2e6', { valid: y >= 2021 ? 10 : 15 });
  if (cc === 'ES' && y >= 1951 && age >= 14) return d('Documento Nacional de Identidad', y < 1985 ? 'paper' : y < 2006 ? 'card' : 'smart', y < 1985 ? '#e6dcc0' : '#e6ecf3', { valid: 10 });
  if (cc === 'IT' && y >= 1931 && age >= 15) return d('Carta d\'identità', y < 2016 ? 'booklet' : 'smart', y < 2016 ? '#a0845a' : '#e4ecef', { valid: 10 });
  if (cc === 'BE' && y >= 1919 && age >= 12) return d('Carte d\'identité', y < 2003 ? 'paper' : 'smart', y < 2003 ? '#dde5d0' : '#e6ecf3', { valid: 10 });
  if (cc === 'PT' && y >= 1919 && age >= 10) return d(y < 2008 ? 'Bilhete de Identidade' : 'Cartão de Cidadão', y < 2008 ? 'paper' : 'smart', y < 2008 ? '#e4ddc6' : '#e8eef0', { valid: 10 });
  if (cc === 'NL' && y >= 1941 && y < 1946 && age >= 15) return d('Persoonsbewijs', 'paper', '#d9d0b4', { note: 'Issued under the German occupation.' });
  if (cc === 'PL' && y >= 1951 && age >= 18) return d('Dowód osobisty', y < 2001 ? 'booklet' : 'card', y < 2001 ? '#4a6a4a' : '#eee8ee', { polity: y < 1990 ? 'PRL' : 'RP', valid: 10 });
  if (cc === 'CN' && y >= 1984 && age >= 16) return d('居民身份证', y < 2004 ? 'card' : 'smart', y < 2004 ? '#eef2f6' : '#dfe9f1', { sub: 'Resident Identity Card', valid: 20 });
  if (cc === 'CN' && y >= 1958) { const line = cc === ccOf(state) ? papersLine(state, y) : null; if (line) return d('户口簿', 'booklet', '#7a1f2b', { sub: 'Household register (hukou)', note: line.replace(/^🪪 /, '') }); }
  if (cc === 'KR' && y >= 1968 && age >= 17) return d('주민등록증', y < 1999 ? 'paper' : 'card', '#eef1f4', { sub: 'Resident Registration Card' });
  if (cc === 'HK' && y >= 1949 && age >= 11) return y < 1997 ? d('Hong Kong Identity Card', y < 1960 ? 'paper' : 'card', '#e9eef6', { polity: 'BHK', sub: 'Registration of Persons Office' }) : d('Hong Kong Permanent Identity Card', y < 2003 ? 'card' : 'smart', '#e6eef0', { polity: 'HKSAR', sub: 'Hong Kong Special Administrative Region' });
  if (cc === 'IN' && y >= 2010) return d('Aadhaar', 'paper', '#f4f1e8', { sub: 'Unique Identification Authority of India', note: 'A letter with a twelve-digit number; the card you print yourself.' });
  if (cc === 'BR' && y >= 1940) return d('Cédula de Identidade (RG)', 'paper', '#dfe8d8', { sub: 'Secretaria de Segurança Pública' });
  if (cc === 'AR' && y >= 1911 && age >= 18) return y < 1968 ? (state.character.gender === 'female' ? (y >= 1947 ? d('Libreta Cívica', 'booklet', '#6a4a2a') : null) : d('Libreta de Enrolamiento', 'booklet', '#4a5a3a')) : d('Documento Nacional de Identidad', y < 2009 ? 'booklet' : 'card', y < 2009 ? '#2f5a3a' : '#e6eef6');
  if (cc === 'TR' && y >= 1926) return d(y < 2017 ? 'Nüfus Cüzdanı' : 'Türkiye Cumhuriyeti Kimlik Kartı', y < 2017 ? 'paper' : 'smart', y < 2017 ? '#d9e3ef' : '#eef1f4');
  if (cc === 'ZA' && ccOf(state) === 'ZA') { const line = papersLine(state, y); if (line && /reference book/.test(line)) return d('Reference Book', 'booklet', '#6a4a2e', { sub: 'Bantu Affairs Department', note: line.replace(/^🪪 /, '') }); }
  if (cc === 'ID' && y >= 1977) return d('Kartu Tanda Penduduk', y < 2011 ? 'card' : 'smart', '#dbe6f4', { sub: 'KTP' });
  return null;
}
function nationalIds(state, y) {
  return citizenshipsOf(state).map((cc) => {
    const n = nationalId(state, cc, y);
    if (!n) return null;
    return { group: 'personal', kind: 'natid', line: `natid:${cc}`, key: `natid:${cc}:${n.head}:${n.design}`, cc, design: n.design, bg: n.bg, head: n.head, sub: n.sub ?? COUNTRIES[cc]?.name ?? '', polity: n.polity ?? cc, valid: n.valid, lines: [['Name', nameOf(state)], ['Born', String(born(state))], ['No.', paperNo(state, `id${cc}${n.polity ?? ''}`, 9)]], note: n.note ?? '' };
  }).filter(Boolean);
}

/* ------------------------------------------------------------------ */
/* Driving licence and passports: drawn in Your Papers, kept here when retired */
/* ------------------------------------------------------------------ */

export function dlDesign(cc, y, eu = false) {
  if (cc === 'GB') return y < 1973 ? 'red booklet' : y < 1998 ? 'green paper' : 'photocard';
  if (cc === 'DE' && y < 1999) return 'grey Lappen';
  if (cc === 'FR' && y < 2013) return 'permis rose';
  if (cc === 'US') return y < 1958 ? 'paper' : y < 2008 ? 'photo' : 'REAL ID';
  if (y < 1960) return 'paper';
  return eu ? 'EU card' : 'photo';
}
function licenceLedger(state, y, cc) {
  if (state.credentials?.held?.driverLicense?.status !== 'active' || state.character.age < 15) return null;
  const design = dlDesign(cc, y, false);
  return { group: 'wallet', kind: 'dl', line: 'dl', key: `dl:${cc}:${design}`, cc, design: /paper|booklet|Lappen|rose/.test(design) ? 'paper' : 'card', bg: design === 'red booklet' ? '#e9c9c2' : design === 'green paper' ? '#d7ead2' : design === 'grey Lappen' ? '#c9c9c9' : design === 'permis rose' ? '#f3c6cf' : '#e8ecf2', head: `Driving licence (${design})`, sub: COUNTRIES[cc]?.name ?? '', lines: [['Name', nameOf(state)], ['No.', paperNo(state, 'dl', 9)]], since: at(state, state.credentials.held.driverLicense.earnedAge) };
}
function passportLedger(state, y) {
  if (y < 1915 || state.character.age < 15) return [];
  let list = [];
  try { list = passportsOf(state); } catch { list = []; }
  return list.map((p) => ({ group: 'wallet', kind: 'passport', pkind: p.kind, line: `pp:${p.country}:${p.kind}`, key: `pp:${p.country}:${p.kind}`, cc: p.country, design: 'passport', head: COUNTRIES[p.country]?.name ?? p.country, sub: p.kind, valid: p.kind === 'ordinary' ? 10 : null, lines: [['No.', paperNo(state, `pp${p.country}`, 9)]] }));
}

/* ------------------------------------------------------------------ */
/* Now                                                                 */
/* ------------------------------------------------------------------ */

/** Every paper you hold this year (newest design), tagged by group: work, competency, volunteer, personal, wallet. */
export function currentPapers(state) {
  const y = yearNow(state);
  const cc = ccOf(state);
  const out = [];
  const push = (p) => { if (p) out.push(p); };
  const alive = state.character.alive !== false;
  if (!alive) return out;
  push(birthCertificate(state));
  if (state.character.age >= 14) {
    const job = state.career?.job;
    if (job) push(workPaper(state, job, y, cc, { since: at(state, job.startAge) }));
    if (state.military?.service) push(militaryPaper(state, state.military.service, y));
    push(clearancePass(state, y, cc));
    push(unionCard(state, y, cc));
  }
  const vol = volunteerPapers(state, y, cc);
  out.push(...vol.papers);
  for (const [id, h] of Object.entries(state.credentials?.held ?? {})) {
    if (h?.status !== 'active' || !CREDENTIALS[id] || WALLET_CATS.includes(CREDENTIALS[id].category)) continue;
    push(credentialPaper(state, id, h, y, cc, vol.certs.has(id) ? 'volunteer' : 'competency'));
  }
  push(hgvPaper(state, y, cc));
  for (const p of (state.people?.list ?? [])) if (p.relation === 'spouse' && p.alive !== false) push(marriagePaper(state, p, cc));
  push(rationPaper(state, y, cc));
  push(draftCard(state, y, cc));
  push(socialNumber(state, y, cc));
  push(voterCard(state, y, cc));
  push(libraryCard(state, y, cc));
  out.push(...degreePapers(state, cc));
  out.push(...nationalIds(state, y));
  push(licenceLedger(state, y, cc));
  out.push(...passportLedger(state, y));
  return out;
}

/* ------------------------------------------------------------------ */
/* Retiring                                                            */
/* ------------------------------------------------------------------ */

const OLD_CAP = 80;
/** Why a paper left your wallet, as a short code (ui/views/PapersView.js words and stamps it). */
function whyRetired(state, h, now) {
  const cc = ccOf(state);
  const same = now.find((p) => p.line === h.line);
  if (same) return same.polity && h.polity && same.polity !== h.polity ? 'gone' : h.kind === 'longservice' ? 'earlier' : 'superseded';
  switch (h.kind) {
    case 'lamp': return 'returned';
    case 'workid': case 'serviceid': case 'railpass': case 'press': case 'seabook': case 'clearance': {
      const last = state.career?.history?.at(-1);
      return last?.fired ? 'dismissed' : 'void';
    }
    case 'warrant': return 'surrendered';
    case 'milid': return 'discharged';
    case 'cred': { const s = state.credentials?.held?.[h.cred]?.status; return s === 'revoked' ? 'revoked' : s === 'suspended' ? 'suspended' : 'lapsed'; }
    case 'dl': return h.cc !== cc ? 'exchanged' : (state.credentials?.held?.driverLicense?.status ?? 'lapsed');
    case 'passport': return citizenshipsOf(state).includes(h.cc) ? 'surrendered' : 'renounced';
    case 'natid': return !citizenshipsOf(state).includes(h.cc) ? 'renounced' : 'abolished';
    case 'marriage': { const p = (state.people?.list ?? []).find((x) => `marriage:${x.id}` === h.line); return p?.relation === 'ex' ? 'divorced' : 'widowed'; }
    case 'ration': return 'ended';
    case 'draft': return 'agedOut';
    case 'union': return 'lapsed';
    case 'vol': case 'longservice': return 'left';
    default: return 'retired';
  }
}
const slim = (p) => { const o = { ...p }; delete o.valid; return o; };
function retire(papers, h, to, why) {
  papers.old.push({ ...slim(h), to, why });
  if (papers.old.length > OLD_CAP) papers.old.splice(0, papers.old.length - OLD_CAP);
}

/** Discharge papers for a finished spell in the forces. */
function dischargePaper(state, h) {
  const cc = h.nation ?? ccOf(state);
  const to = at(state, h.endAge) ?? yearNow(state);
  let branch = '';
  try { branch = branchOf(h)?.name ?? ''; } catch { branch = ''; }
  const head = cc === 'US' ? (to >= 1950 ? 'DD Form 214 — Certificate of Release or Discharge' : to >= 1944 ? 'WD AGO Form 53-55 — Honorable Discharge' : 'Honorable Discharge from the Army of the United States') : cc === 'GB' ? (to >= 1945 && to < 1960 ? 'Soldier\'s Release Book' : 'Certificate of Discharge') : cc === 'DE' ? 'Entlassungsschein' : 'Discharge certificate';
  const honourable = !/dishonorable|bad conduct|other than/i.test(String(h.discharge ?? ''));
  return { group: 'work', kind: 'discharge', line: `discharge:${h.startAge}:${h.branch}`, key: `discharge:${h.startAge}:${h.branch}`, cc, design: 'cert', head, sub: branch, lines: [['Name', nameOf(state)], ['Rank', h.rankTitle ?? ''], ['Service', `${at(state, h.startAge) ?? ''}–${to}`], ['Character', h.discharge ? String(h.discharge) : honourable ? 'Honourable' : '']], since: to, to, why: 'kept' };
}

/** What a save made before this module can tell us about the papers of earlier years. */
export function deriveOld(state) {
  const old = [];
  const cc = ccOf(state);
  for (const h of (state.career?.history ?? []).slice(-30)) {
    const y = at(state, h.endAge) ?? yearNow(state);
    const p = workPaper(state, { ...h, employer: { name: h.employerName, id: `${h.employerName}:${h.startAge}` } }, y, cc, { since: at(state, h.startAge) });
    if (p) old.push({ ...slim(p), to: y, why: serviceOfJob(h) === 'police' ? 'surrendered' : MINES.includes(h.professionId) ? 'returned' : h.fired ? 'dismissed' : 'void' });
  }
  for (const h of (state.military?.history ?? []).slice(-6)) {
    const y = at(state, h.endAge) ?? yearNow(state);
    const p = militaryPaper(state, { ...h, joinedAge: h.startAge }, y, h.nation ?? cc);
    if (p) old.push({ ...slim(p), to: y, why: 'discharged' });
    old.push(dischargePaper(state, h));
  }
  for (const h of (state.emergency?.history ?? []).slice(-10)) {
    const y = at(state, h.endAge) ?? yearNow(state);
    const org = SERVICES[h.serviceId]?.name ?? 'Volunteer service';
    old.push({ group: 'volunteer', kind: 'vol', svc: h.serviceId, line: `vol:${h.serviceId}`, key: `vol:${h.serviceId}:${h.unit ?? ''}:${h.startAge}`, cc: h.countryId ?? cc, design: y < 1950 ? 'paper' : y < 1995 ? 'card' : 'smart', head: org, sub: h.unit ?? '', lines: [['Name', nameOf(state)], ['Rank', h.rankTitle ?? ''], ['Served', `${at(state, h.startAge) ?? ''}–${y}`]], since: at(state, h.startAge), to: y, why: 'left' });
  }
  for (const [id, h] of Object.entries(state.credentials?.held ?? {})) {
    if (!h || h.status === 'active' || !CREDENTIALS[id] || WALLET_CATS.includes(CREDENTIALS[id].category)) continue;
    const p = credentialPaper(state, id, h, yearNow(state), cc, 'competency');
    if (p) old.push({ ...slim(p), to: at(state, h.renewedAge ?? h.earnedAge) ?? yearNow(state), why: h.status === 'revoked' ? 'revoked' : h.status === 'suspended' ? 'suspended' : 'lapsed' });
  }
  for (const p of (state.people?.list ?? [])) {
    if (p.relation === 'ex' && p.since != null) old.push({ ...marriagePaper(state, p, cc), to: at(state, p.endedAge) ?? yearNow(state), why: 'divorced' });
    else if (p.relation === 'spouse' && p.alive === false && p.since != null) old.push({ ...marriagePaper(state, p, cc), to: yearNow(state), why: 'widowed' });
  }
  // Ration books of the years already lived here (the same country: where you lived then is not kept).
  const y0 = born(state);
  const seen = new Set();
  for (let a = 0; a < state.character.age; a++) {
    const then = { ...state, character: { ...state.character, age: a }, people: state.people };
    let p = null;
    try { p = rationPaper(then, y0 + a, cc); } catch { p = null; }
    if (p && !seen.has(p.key)) { seen.add(p.key); old.push({ ...p, since: y0 + a, to: y0 + a, why: 'ended' }); }
    else if (p) old.at(-1).to = y0 + a + 1;
  }
  return old.sort((a, b) => (a.to ?? 0) - (b.to ?? 0)).slice(-OLD_CAP);
}

/** This year's papers against those on file: issue, renew, supersede and retire. */
export function syncPapers(state) {
  const y = yearNow(state);
  const papers = (state.papers ??= { held: {}, old: deriveOld(state), mil: (state.military?.history ?? []).length, v: 1 });
  papers.held ??= {};
  papers.old ??= [];
  const now = currentPapers(state);
  const byKey = new Map(now.map((p) => [p.key, p]));
  for (const [key, h] of Object.entries(papers.held)) {
    const p = byKey.get(key);
    if (p) {
      if (p.valid && y - (h.from ?? y) >= p.valid) { retire(papers, h, y, 'expired'); papers.held[key] = { ...p, from: y }; } else papers.held[key] = { ...p, from: h.from ?? y };
      continue;
    }
    const why = whyRetired(state, h, now);
    retire(papers, h, ['ended', 'agedOut', 'abolished'].includes(why) ? y - 1 : y, why);
    delete papers.held[key];
  }
  // A new design is issued this year; a paper first on file dates from when it was earned.
  const replaced = new Set(papers.old.filter((o) => o.to === y).map((o) => o.line));
  for (const p of now) if (!papers.held[p.key]) papers.held[p.key] = { ...p, from: p.since != null && p.since <= y && !replaced.has(p.line) ? p.since : y };
  const mh = state.military?.history ?? [];
  for (const h of mh.slice(papers.mil ?? 0)) papers.old.push(dischargePaper(state, h));
  papers.mil = mh.length;
  if (papers.old.length > OLD_CAP) papers.old.splice(0, papers.old.length - OLD_CAP);
  return papers;
}

/** The archive, newest first: what's on file, or (a save not yet aged up since) what can be derived. */
export function oldPapers(state) {
  const old = state.papers?.old ?? deriveOld(state);
  return [...old].sort((a, b) => (b.to ?? 0) - (a.to ?? 0));
}

export const PapersModule = {
  id: 'papers',
  order: 99.5,
  onAgeUp(ctx) {
    syncPapers(ctx.state);
  },
};
