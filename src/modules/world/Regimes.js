/**
 * How a country is governed decides what its people may do. Most countries are open
 * societies; some are not, and their rules reach into every part of a life:
 *
 *   elections   'free' | 'controlled' (a ruling party always wins) | 'sham' (one list, 99%)
 *               | 'none' (an absolute monarchy, a junta, a theocracy)
 *   exit        'free' | 'restricted' (exit permits, travel bans for the suspect) | 'closed'
 *               (leaving without permission is a crime: defection is the only way out)
 *   business    'free' | 'restricted' (licences go to the connected) | 'state' (private
 *               enterprise is illegal; only the grey markets trade)
 *   religion    'free' | 'state' (a state faith; apostasy and proselytising are crimes)
 *               | 'restricted' (registered congregations only) | 'banned'
 *   internet    'open' | 'censored' | 'none'
 *   surveillance  the yearly risk that anything said or done against the state is reported
 *   women       'equal' | 'restricted' (dress codes, guardianship, some jobs closed)
 *               | 'barred' (no school past twelve, no university, most work closed)
 *   alcohol     false: prohibited
 *   banking     'open' | 'domestic' (cut off from Visa, Mastercard and SWIFT) | 'state'
 *               (no consumer credit; savings under the mattress, loans from moneylenders)
 *   jobs        'market' | 'assigned' (the state assigns your workplace)
 *   ratings     false: no international credit rating (nobody lends to it)
 *   songbun     North Korea's hereditary caste: core, wavering or hostile
 *
 * Sanctions sit on top: who imposes them, and how hard they bite (1 targeted, 2 broad,
 * 3 comprehensive). They cut off cards and foreign banking, empty the shops, keep
 * nationals out of other countries, and freeze the foreign assets of the regime's
 * senior people.
 */
import { airClosed } from './Airlines.js';
import { eraSum, wageScale } from '../economy/EraEconomy.js';
import { clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly, criminalRecord, isEmployed } from '../../core/State.js';
import { COUNTRIES, FOREIGN_CITIES } from './Countries.js';
import { OFFICES } from '../politics/Offices.js';
import { getProfession } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';
import { hire, bestEntryLevel } from '../career/CareerEngine.js';
import { arrive } from './Migration.js';
import { endPosting } from './Posting.js';
import { setRegimeLookup } from './Ownership.js';
import { eraWorkBlock, hasTech, colonyStage, RULER_CAPITAL, RULER_NAME, yearNow, eraYear, autonomyHere, regionRegimeAt, PRESENT } from './Eras.js';
const RULER_CAPITAL_OF = (cc) => RULER_CAPITAL[cc] ?? 'abroad';

/** Coups.js registers how the army takes power (it imports from here, so the call goes through a hook). */
let coupHook = null;
export const setCoupHook = (fn) => { coupHook = fn; };
const coupNow = (ctx, cc, lead) => coupHook?.(ctx, cc, { leader: lead ? 'you' : null }) ?? null;

const R = (o) => ({ kind: 'democracy', elections: 'free', press: 'free', exit: 'free', business: 'free', religion: 'free', internet: 'open', surveillance: 0.02, women: 'equal', alcohol: true, banking: 'open', jobs: 'market', ratings: true, ...o });
const AUTOCRACY = { press: 'state', internet: 'censored', surveillance: 0.15 };
const GULF = { kind: 'absoluteMonarchy', elections: 'none', religion: 'state', ...AUTOCRACY, surveillance: 0.12 };
const JUNTA = { kind: 'junta', elections: 'none', ...AUTOCRACY, surveillance: 0.2, coups: true };
const FRAGILE = { kind: 'fragile', ratings: false, banking: 'domestic' };

export const REGIMES = {
  KP: R({ kind: 'totalitarian', name: 'a totalitarian one-party state', elections: 'sham', press: 'state', exit: 'closed', business: 'state', religion: 'banned', internet: 'none', surveillance: 0.45, banking: 'state', jobs: 'assigned', ratings: false, songbun: true, foreignMedia: true, party: true, leader: 'the Supreme Leader' }),
  CN: R({ kind: 'oneParty', name: 'a one-party state', elections: 'none', ...AUTOCRACY, religion: 'restricted', surveillance: 0.12, party: true, leader: 'the General Secretary' }),
  VN: R({ kind: 'oneParty', name: 'a one-party state', elections: 'controlled', ...AUTOCRACY, religion: 'restricted', surveillance: 0.1, party: true, leader: 'the General Secretary' }),
  IR: R({ kind: 'theocracy', name: 'an Islamic republic', elections: 'controlled', ...AUTOCRACY, religion: 'state', women: 'restricted', alcohol: false, banking: 'domestic', ratings: false, surveillance: 0.2, exit: 'restricted', leader: 'the Supreme Leader' }),
  OM: R({ kind: 'absoluteMonarchy', name: 'an absolute monarchy (sultanate)', elections: 'controlled', press: 'state', surveillance: 0.12, leader: 'the Sultan' }),
  JO: R({ kind: 'hybrid', name: 'a monarchy with a weak parliament', elections: 'controlled', press: 'state', surveillance: 0.1, leader: 'the King' }),
  MA: R({ kind: 'hybrid', name: 'a monarchy with an elected parliament', elections: 'controlled', press: 'state', surveillance: 0.1, leader: 'the King' }),
  AF: R({ kind: 'theocracy', name: 'the Taliban\'s Islamic Emirate', elections: 'none', ...AUTOCRACY, religion: 'state', women: 'barred', alcohol: false, banking: 'domestic', ratings: false, surveillance: 0.25, internet: 'censored', leader: 'the Supreme Leader (Amir al-Mu\'minin)' }),
  SA: R({ ...GULF, name: 'an absolute monarchy', women: 'restricted', alcohol: false, leader: 'the King' }),
  KW: R({ ...GULF, name: 'an emirate with an elected assembly', elections: 'controlled', alcohol: false, leader: 'the Emir' }),
  QA: R({ ...GULF, name: 'an absolute monarchy (emirate)', alcohol: true, leader: 'the Emir' }),
  AE: R({ ...GULF, name: 'a federation of absolute monarchies', alcohol: true, leader: 'the President of the UAE' }),
  BH: R({ ...GULF, name: 'a monarchy with a weak parliament', elections: 'controlled', alcohol: true, leader: 'the King' }),
  BN: R({ ...GULF, name: 'an absolute monarchy (sultanate)', alcohol: false, leader: 'the Sultan' }),
  RU: R({ kind: 'authoritarian', name: 'an authoritarian presidential state', elections: 'controlled', ...AUTOCRACY, surveillance: 0.18, banking: 'domestic', ratings: false, exit: 'restricted', leader: 'the President' }),
  SY: R({ kind: 'transitional', name: 'a transitional government after civil war', elections: 'none', ...AUTOCRACY, banking: 'domestic', ratings: false, surveillance: 0.1 }),
  VE: R({ kind: 'authoritarian', name: 'an authoritarian state', elections: 'controlled', ...AUTOCRACY, banking: 'domestic', ratings: false, surveillance: 0.12, leader: 'the President' }),
  MM: R({ ...JUNTA, name: 'a military junta', banking: 'domestic', ratings: false, leader: 'the Commander-in-Chief' }),
  ML: R({ ...JUNTA, name: 'a military junta', leader: 'the transitional President (a colonel)' }),
  NE: R({ ...JUNTA, name: 'a military junta', leader: 'the head of the CNSP' }),
  SD: R({ ...JUNTA, name: 'a military government at war', ...FRAGILE, coups: true }),
  TD: R({ kind: 'authoritarian', name: 'a military-led presidency', elections: 'controlled', ...AUTOCRACY }),
  GW: R({ ...JUNTA, name: 'a military-led transition' }),
  EG: R({ kind: 'authoritarian', name: 'an authoritarian presidency', elections: 'controlled', ...AUTOCRACY, surveillance: 0.12 }),
  TR: R({ kind: 'hybrid', name: 'a competitive authoritarian presidency', elections: 'controlled', press: 'state', internet: 'censored', surveillance: 0.06 }),
  PK: R({ kind: 'hybrid', name: 'a hybrid regime (the army behind the scenes)', elections: 'controlled', press: 'state', surveillance: 0.06, coups: true }),
  ET: R({ kind: 'hybrid', name: 'a dominant-party state', elections: 'controlled', press: 'state', internet: 'censored', surveillance: 0.08 }),
  KH: R({ kind: 'hybrid', name: 'a dominant-party state', elections: 'controlled', ...AUTOCRACY }),
  SO: R({ ...FRAGILE, name: 'a fragile federal state', surveillance: 0.02 }),
  SS: R({ ...FRAGILE, name: 'a fragile state', elections: 'none' }),
  YE: R({ ...FRAGILE, name: 'a country divided by civil war', elections: 'none', alcohol: false }),
  LY: R({ ...FRAGILE, name: 'a country split between rival governments', elections: 'none', alcohol: false }),
  HT: R({ ...FRAGILE, name: 'a state without elected leaders, run by a transitional council', elections: 'none' }),
  CD: R({ ...FRAGILE, name: 'a fragile presidential state' }),
  CF: R({ ...FRAGILE, name: 'a fragile presidential state' }),
  PR: R({ name: 'the Commonwealth of Puerto Rico, a US territory', leader: 'the Governor' }), GL: R({ name: 'Greenland under self-rule, within the Danish Realm', leader: 'the Premier' }),
  FO: R({ name: 'the Faroe Islands under home rule, within the Danish Realm', leader: 'the Løgmaður' }), GI: R({ name: 'Gibraltar, a British Overseas Territory', leader: 'the Chief Minister' }),
  BM: R({ name: 'Bermuda, a British Overseas Territory', leader: 'the Premier' }), KY: R({ name: 'the Cayman Islands, a British Overseas Territory', leader: 'the Premier' }),
  JE: R({ name: 'the Bailiwick of Jersey, a Crown dependency', leader: 'the Chief Minister' }), GG: R({ name: 'the Bailiwick of Guernsey, a Crown dependency', leader: 'the President of Policy & Resources' }),
  IM: R({ name: 'the Isle of Man, a Crown dependency (Tynwald)', leader: 'the Chief Minister' }),
  AI: R({ name: 'Anguilla, a British Overseas Territory', leader: 'the Premier' }), VG: R({ name: 'the British Virgin Islands, a British Overseas Territory', leader: 'the Premier' }),
  TC: R({ name: 'the Turks and Caicos Islands, a British Overseas Territory', leader: 'the Premier' }), MS: R({ name: 'Montserrat, a British Overseas Territory', leader: 'the Premier' }),
  FK: R({ name: 'the Falkland Islands, a British Overseas Territory', leader: 'the Chief Executive' }), SH: R({ name: 'St Helena, a British Overseas Territory', leader: 'the Chief Minister' }),
  GU: R({ name: 'Guam, an unincorporated US territory', leader: 'the Governor' }), VI: R({ name: 'the US Virgin Islands, an unincorporated US territory', leader: 'the Governor' }),
  AS: R({ name: 'American Samoa, an unincorporated US territory', leader: 'the Governor' }), MP: R({ name: 'the Commonwealth of the Northern Mariana Islands', leader: 'the Governor' }),
  GF: R({ name: 'French Guiana, an overseas department of France', leader: 'the Prefect' }), GP: R({ name: 'Guadeloupe, an overseas department of France', leader: 'the Prefect' }),
  MQ: R({ name: 'Martinique, an overseas department of France', leader: 'the Prefect' }), RE: R({ name: 'Réunion, an overseas department of France', leader: 'the Prefect' }),
  YT: R({ name: 'Mayotte, an overseas department of France', leader: 'the Prefect' }), NC: R({ name: 'New Caledonia, a French collectivity under the Nouméa Accord', leader: 'the President of the Government' }),
  PF: R({ name: 'French Polynesia, an overseas country of France', leader: 'the President of French Polynesia' }),
  AW: R({ name: 'Aruba, a country within the Kingdom of the Netherlands', leader: 'the Prime Minister' }), CW: R({ name: 'Curaçao, a country within the Kingdom of the Netherlands', leader: 'the Prime Minister' }),
  SX: R({ name: 'Sint Maarten, a country within the Kingdom of the Netherlands', leader: 'the Prime Minister' }), CK: R({ name: 'the Cook Islands, in free association with New Zealand', leader: 'the Prime Minister' }),
  EH: R({ kind: 'hybrid', name: 'Western Sahara under Moroccan administration (disputed: the Sahrawi Republic claims it)', elections: 'controlled', press: 'state', surveillance: 0.15, leader: 'the Wali (for the King of Morocco)', exit: 'restricted' }),
  PN: R({ name: 'the Pitcairn Islands, a British Overseas Territory', leader: 'the Mayor' }), NU: R({ name: 'Niue, in free association with New Zealand', leader: 'the Premier' }),
  TK: R({ name: 'Tokelau, a New Zealand territory', leader: 'the Ulu-o-Tokelau' }), NF: R({ kind: 'hybrid', name: 'Norfolk Island, run from Canberra since 2015', elections: 'controlled', leader: 'the Administrator' }),
  CX: R({ name: 'Christmas Island, an Australian territory', leader: 'the Administrator' }), CC: R({ name: 'the Cocos (Keeling) Islands, part of Australia', leader: 'the Shire President' }),
  WF: R({ name: 'Wallis and Futuna, a French collectivity (and three kingdoms)', leader: 'the Administrator Superior' }), PM: R({ name: 'St Pierre and Miquelon, a French overseas collectivity', leader: 'the Prefect' }),
  BL: R({ name: 'St Barthélemy, a French overseas collectivity', leader: 'the President of the Territorial Council' }), MF: R({ name: 'St Martin, a French overseas collectivity', leader: 'the President of the Territorial Council' }),
  BQ: R({ name: 'the Caribbean Netherlands, special municipalities of the Netherlands', leader: 'the Lieutenant Governor' }), AX: R({ name: 'Åland, autonomous and demilitarised within Finland', leader: 'the Premier (Lantråd)' }),
  SJ: R({ name: 'Svalbard, Norwegian under the Svalbard Treaty', leader: 'the Governor' }), VA: R({ kind: 'monarchy', name: 'the State of the Vatican City, an elective theocracy', elections: 'none', press: 'state', leader: 'the Pope' }),
  IO: R({ kind: 'hybrid', name: 'the British Indian Ocean Territory (a military base)', elections: 'none', exit: 'free', leader: 'the Commissioner' }),
  AQ: R({ name: 'Antarctica, under the Antarctic Treaty', leader: 'the Antarctic Treaty parties' }), BV: R({ name: 'Bouvet Island, a Norwegian dependency', leader: 'the Norwegian Polar Institute' }),
  HM: R({ name: 'Heard Island and McDonald Islands, an Australian territory', leader: 'the Australian Antarctic Division' }), TF: R({ name: 'the French Southern and Antarctic Lands', leader: 'the Prefect of the TAAF' }),
  GS: R({ name: 'South Georgia and the South Sandwich Islands, a British territory', leader: 'the Commissioner' }), UM: R({ name: 'the United States Minor Outlying Islands', leader: 'the US Fish and Wildlife Service' }),
  XS: R({ name: 'the Republic of Scotland', leader: 'the First Minister' }), XW: R({ name: 'Wales (Cymru), an independent country', leader: 'the First Minister' }),
  XQ: R({ name: 'the sovereign State of Quebec', leader: 'the Prime Minister of Quebec' }), XC: R({ name: 'the Catalan Republic', leader: 'the President of the Generalitat' }),
  XF: R({ name: 'the Republic of Flanders', leader: 'the Prime Minister' }), XD: R({ kind: 'hybrid', name: 'the Republic of Kurdistan', elections: 'controlled', leader: 'the President of Kurdistan' }),
  XR: R({ kind: 'hybrid', name: 'Republika Srpska, an independent state', elections: 'controlled', leader: 'the President of the Republic' }),
  HK: R({ kind: 'hybrid', name: 'a special administrative region of China, under the National Security Law', elections: 'controlled', press: 'state', surveillance: 0.12, leader: 'the Chief Executive' }),
  MO: R({ kind: 'hybrid', name: 'a special administrative region of China', elections: 'controlled', press: 'state', surveillance: 0.08, leader: 'the Chief Executive' }),
  PS: R({ ...FRAGILE, name: 'a territory under occupation and divided rule', elections: 'none', exit: 'restricted' }),
};
/**
 * Regimes change in play (Coups.js): a junta seizes power, or hands it back. The overrides
 * are set from state.world.juntas each year and on load, so every caller sees today's regime.
 */
let OVERRIDES = {};
/** The era's regimes (world/History.js): the Tsar, the Soviet Union, colonies. Juntas sit on top. */
let ERA = {};
export function setEraLayer(layer = {}) { ERA = layer ?? {}; }
/** Reforms a head of government has made (world/Reforms.js): on top of the era, under any junta. */
let REFORMS = {};
export function setReformLayer(layer = {}) { REFORMS = layer ?? {}; }
let SANCTION_OVERRIDES = {};
export function setRegimeOverrides(juntas = {}) {
  OVERRIDES = {};
  SANCTION_OVERRIDES = {};
  for (const [cc, j] of Object.entries(juntas ?? {})) {
    // A junta that handed power back: an elected government, with the army still watching.
    // A revolution that won (Revolution.js): a young democracy.
    if (j.revolution) { OVERRIDES[cc] = { kind: 'democracy', name: 'a young democracy after a revolution', elections: 'free', press: 'free', internet: 'open', surveillance: 0.03, exit: 'free', religion: 'free', leader: 'the President' }; continue; }
    if (j.civilian) { OVERRIDES[cc] = { kind: 'hybrid', name: 'an elected government after military rule', elections: 'free', press: 'free', internet: 'open', surveillance: 0.04, coups: true, leader: 'the President' }; continue; }
    OVERRIDES[cc] = { ...JUNTA, name: 'a military junta', leader: j.leaderTitle ?? 'the head of the military council', banking: REGIMES[cc]?.banking ?? 'open', ratings: false };
    if (j.sanctions) SANCTION_OVERRIDES[cc] = j.sanctions;
  }
}
/** Countries where the army can take power: those that have had coups, and fragile states. */
export const coupProne = (cc) => Boolean(REGIMES[cc]?.coups || REGIMES[cc]?.kind === 'fragile' || REGIMES[cc]?.kind === 'junta');
export const baseRegimeOf = (cc) => REGIMES[cc] ?? R({});
export const regimeOf = (cc) => (ERA[cc] || REFORMS[cc] ? R({ ...(ERA[cc] ?? REGIMES[cc] ?? {}), ...(REFORMS[cc] ?? {}), ...(OVERRIDES[cc] ?? {}) }) : OVERRIDES[cc] ? R({ ...(REGIMES[cc] ?? {}), ...OVERRIDES[cc] }) : REGIMES[cc] ?? R({}));
export const regimeHere = (state) => {
  const base = regimeOf(state.character.countryId ?? 'US');
  // A city under a state of its own today (Transnistria, Northern Cyprus, Somaliland, Crimea): its
  // rulers, not the capital's. (Lives in history get theirs through the era layer.)
  if (yearNow(state) >= PRESENT && state.character.regionId) {
    const local = regionRegimeAt(state.character.regionId, yearNow(state));
    if (local) return R({ ...base, ...local });
  }
  return base;
};
setRegimeLookup((cc) => regimeOf(cc));
export const isOpenSociety = (cc) => ['democracy'].includes(regimeOf(cc).kind);

/** Sanctions in force: who imposes them, and how hard (1 targeted, 2 broad, 3 comprehensive). */
export const SANCTIONS = {
  KP: { by: 'the UN Security Council, the US, the EU and others', level: 3, note: 'A near-total embargo: no exports, no foreign banking, no flights beyond Beijing and Vladivostok.' },
  IR: { by: 'the US (with EU and UN measures)', level: 2, note: 'Oil and banking sanctions: no Visa or Mastercard, the rial collapses, foreign firms stay away.' },
  RU: { by: 'the US, the EU, the UK, Japan and their allies', level: 2, note: 'Since 2022: Western cards and SWIFT cut off, flights to Europe and North America banned, assets frozen.' },
  SY: { by: 'the US and the EU (being eased)', level: 2, note: 'Years of banking and trade sanctions, now slowly lifting.' },
  VE: { by: 'the US', level: 1, note: 'Oil and financial sanctions on the government and its companies.' },
  MM: { by: 'the US, the EU and the UK', level: 1, note: 'Targeted sanctions on the junta, its banks and its businesses.' },
  AF: { by: 'the UN (on Taliban leaders)', level: 1, note: 'Taliban leaders are sanctioned; the central bank\'s reserves are frozen abroad.' },
  SD: { by: 'the US and the UN', level: 1, note: 'An arms embargo and sanctions on both warring generals.' },
};
/** When today's sanctions began (none before). */
const SANCTIONS_FROM = { KP: 1950, IR: 1979, RU: 2014, SY: 2011, VE: 2017, MM: 1997, AF: 1999, SD: 1997 };
export const sanctionsOn = (cc) => SANCTION_OVERRIDES[cc] ?? (SANCTIONS[cc] && !(SANCTIONS_FROM[cc] > eraYear()) ? (cc === 'RU' && eraYear() < 2022 ? { ...SANCTIONS.RU, level: 1, note: 'Targeted sanctions since the annexation of Crimea in 2014: some banks and officials.' } : SANCTIONS[cc]) : null);

/* ------------------------------------------------------------------ */
/* Rules other modules ask about                                       */
/* ------------------------------------------------------------------ */

/** Can you leave? Null if yes; otherwise why not. */
export function exitBlock(state) {
  const r = regimeHere(state);
  if (r.exit === 'closed') return `${COUNTRIES[state.character.countryId]?.name ?? 'The state'} doesn't let its citizens leave. Defecting is the only way out`;
  if (r.exit === 'restricted' && state.regime?.travelBan) return 'You are under a travel ban';
  return null;
}
/** Private business allowed? */
export const businessBlock = (state) => (regimeHere(state).business === 'state' ? `Private enterprise is illegal here — ${(state.character.countryId ?? 'US') === 'KP' ? 'the markets (jangmadang) are as far as it goes' : 'a little trading on the black market is as far as it goes'}` : null);
/** A stock market and a housing market exist? (Not in a planned economy: flats are allocated, savings go to the state bank.) */
export const stockBlock = (state) => (regimeHere(state).business === 'state' ? 'There is no stock market here: savings go into the state savings bank' : null);
export const propertyBlock = (state) => (regimeHere(state).business === 'state' ? 'Homes aren\'t bought and sold here: the state allocates flats, or you wait years for a cooperative one' : null);
/** Consumer credit allowed? */
export const creditBlock = (state) => (regimeHere(state).banking === 'state' ? 'No consumer credit exists here' : null);
/** Work closed to women. */
const WOMEN_OK = ['medical', 'nursing', 'education', 'publicHealth', 'caregiving', 'childcare', 'midwifery', 'pharmacy', 'dentistry', 'agriculture'];
/** Trades that only exist in a market economy: nobody hires a bail bondsman or a hedge-fund analyst in a planned economy. */
const MARKET_ONLY = ['propertyManagement', 'realestate', 'privateSecurity', 'privateInvestigator', 'bailBonds', 'privatePolice', 'privateFire', 'privateEms', 'privatePrisons', 'privateMilitary', 'finance', 'marketing', 'travellingSales', 'nonprofit', 'contentCreator', 'tradingCompany', 'plantation', 'charterAviation', 'insurance', 'actuary', 'icrc', 'maltaRelief', 'maltaDiplomacy'];
/**
 * The present-day state whose agencies the national careers are (the Federal Republic of Germany's
 * Bundespolizei, India's IPS, the PRC's People's Armed Police): none before it existed.
 */
const NATIONAL_FROM = { DE: 1949, AT: 1955, IT: 1946, JP: 1947, KR: 1948, KP: 1948, CN: 1949, TW: 1949, IN: 1947, PK: 1947, BD: 1971, LK: 1948, MM: 1948, ID: 1949, PH: 1946, VN: 1976, IL: 1948, RU: 1991, UA: 1991, BY: 1991, KZ: 1991, EE: 1991, LV: 1991, LT: 1991, PL: 1989, CZ: 1993, SK: 1993, HU: 1989, HR: 1991, SI: 1991, RS: 2006, ES: 1977, PT: 1976, GR: 1974, IE: 1922, ZA: 1994, NG: 1960, KE: 1963, GH: 1957, EG: 1953, IQ: 1958, IR: 1979, MX: 1917, BR: 1889 };
/** Agencies founded later than their state: China's People's Armed Police (1982), Germany's BaFin (2002). */
const AGENCY_FROM = { cn_gendarmerie: 1982, de_regulatory: 2002, de_tsa: 1992, de_intelligence: 1956, de_caseOfficer: 1956, de_sigint: 1956 };
const CLERGY_IDS = ['clergy', 'catholicClergy', 'anglicanClergy', 'jesuits', 'moc', 'romanCuria', 'holySeeDiplomacy'];
const AIR_WORK = ['aviation', 'flightAttendant', 'charterAviation'];
export function workBlock(state, profession) {
  const r = regimeHere(state);
  if (r.women === 'barred' && state.character.gender === 'female' && !WOMEN_OK.includes(profession.id)) return 'Women are barred from this work here';
  const base = profession.template ?? profession.id;
  if (r.business === 'state' && (MARKET_ONLY.includes(base) || MARKET_ONLY.includes(profession.id))) return 'There\'s no such private trade in a planned economy: the state runs everything';
  if (r.religion === 'banned' && CLERGY_IDS.includes(base)) return 'The state has closed the churches and seminaries';
  // Airspace shut (Ukraine since 2022, occupied Germany and Japan): no airline, charter or flying school is hiring.
  if (AIR_WORK.includes(base)) { const shut = airClosed(state.character.countryId ?? 'US', yearNow(state)); if (shut) return shut; }
  // An autonomous region has no diplomats or spies of its own: Beijing's.
  const auto = autonomyHere(state);
  if (auto && /foreignService|diplomac|intelligence|caseOfficer|sigint/i.test(`${base} ${profession.id}`)) return `Foreign affairs and defence belong to ${RULER_NAME[auto.of] ?? COUNTRIES[auto.of]?.name ?? 'the sovereign state'}: there is no diplomatic service of ${auto.short}'s own`;
  if (profession.country && !profession.colonial) {
    const y = yearNow(state);
    const from = Math.max(NATIONAL_FROM[profession.country] ?? 0, AGENCY_FROM[profession.id] ?? 0);
    if (y < from) return `Not founded yet (from about ${from})`;
  }
  // A country ruled from abroad (a Soviet republic, a colony) has no agencies of its own: the ruler's serve it.
  const st = colonyStage(state, state.character.countryId ?? 'US');
  if (st && st.ruler !== (state.character.countryId ?? 'US') && profession.country && profession.country !== st.ruler && !profession.colonial) return `No service of its own while the country is ruled from ${RULER_CAPITAL_OF(st.ruler)}`;
  return eraWorkBlock(state, profession);
}
/** Study closed. */
export function studyBlock(state, uniCountry) {
  const r = regimeHere(state);
  const home = state.character.countryId ?? 'US';
  if (r.women === 'barred' && state.character.gender === 'female') return 'Women are barred from universities here';
  if (uniCountry && uniCountry !== home && r.exit === 'closed') return 'Citizens may not study abroad without the state\'s selection';
  if (r.songbun && state.regime?.songbun === 'hostile' && uniCountry === home) return 'Your songbun (family background) bars you from university';
  return null;
}
/** Elections where you live: run normally, as a one-list ritual, or not at all. */
export const electionsHere = (state) => regimeHere(state).elections;
/** What debt is called where there are no cards. */
export const debtWord = (state) => (regimeHere(state).banking === 'state' ? 'to market moneylenders (donju)' : !hasTech(state, 'creditCards') ? 'to moneylenders and shopkeepers' : 'on credit cards');

/* ------------------------------------------------------------------ */
/* The year under a regime                                             */
/* ------------------------------------------------------------------ */

const SONGBUN = [['core', 25], ['wavering', 55], ['hostile', 20]];
const ASSIGNED = ['manufacturing', 'agriculture', 'trades', 'logistics', 'retail'];

function ensure(state) {
  state.regime ??= { songbun: null, dissent: 0, reported: 0, sanctioned: null, travelBan: false };
  return state.regime;
}

/** The state assigns you a workplace (North Korea): nobody is unemployed on paper. */
function assignJob(ctx) {
  const { state, rng } = ctx;
  const prof = getProfession(rng.pick(ASSIGNED));
  const employer = createEmployer(rng, state, prof, state.character.regionId);
  // Everything belongs to the state: a numbered enterprise, a cooperative farm.
  const city = FOREIGN_CITIES[state.character.regionId]?.name ?? COUNTRIES[state.character.countryId]?.capital ?? '';
  const KIND = { manufacturing: 'Machine Works', agriculture: 'Cooperative Farm', trades: 'Construction Enterprise', logistics: 'Transport Enterprise', retail: 'State Store' };
  employer.name = `${city} No. ${rng.int(1, 12)} ${KIND[prof.id] ?? 'State Enterprise'}`;
  const level = bestEntryLevel(state, prof, employer.size) ?? prof.levels[0];
  hire(ctx, { professionId: prof.id, levelId: level.id, employer });
  ctx.log(`The local labour administration assigned you to work at ${employer.name}. Workplaces are allocated, not chosen.`, '🏭', 'info');
}

function regimeYear(ctx) {
  const { state, rng } = ctx;
  const cc = state.character.countryId ?? 'US';
  const r = regimeOf(cc);
  const g = ensure(state);
  const age = state.character.age;
  // Songbun: assigned at birth, by the family's loyalty since the 1950s.
  if (r.songbun && !g.songbun) g.songbun = rng.weighted(SONGBUN, ([, w]) => w)[0];
  if (!state.character.alive || state.legal.incarceration) return;
  // Assigned work: the unemployed adult is given a workplace.
  if (r.jobs === 'assigned' && age >= 18 && age < 60 && !isEmployed(state) && !state.education.enrolled && !state.military.service && !state.retirement?.retired && !state.politics?.office?.fullTime && !(state.cpc?.rank > 0 && !state.cpc.retiredFrom)) {
    assignJob(ctx);
  }
  // Women barred from school past twelve (the Taliban's edict).
  // (Only girls still at school: a woman who already finished keeps her diploma.)
  if (r.women === 'barred' && state.character.gender === 'female' && age >= 12 && age < 18 && state.k12 && !state.k12.dropout && !state.k12.done && !state.education.degrees.some((d) => d.type === 'highschool')) {
    state.k12.dropout = true;
    ctx.log('Girls\' schooling ends at twelve here: the secondary schools are closed to you.', '🏫', 'bad');
  }
  // Worship where it is banned or tightly controlled.
  const faith = state.community?.faith?.traditionId;
  if (faith && r.religion === 'banned' && rng.chance(Math.min(0.5, r.surveillance))) {
    ctx.log('An informer reported your secret prayers.', '👁️', 'bad');
    ctx.emit('legal:offense', { offenseId: 'illegalWorship', context: 'underground worship', caught: true, evidence: 0.95 });
    return;
  }
  // Watching foreign films (smuggled USB sticks): common, and dangerous.
  if (r.foreignMedia && age >= 14 && g.foreignMedia && rng.chance(r.surveillance * 0.3)) {
    ctx.log('A "109 Group" inspection found South Korean dramas on your USB stick.', '💾', 'bad');
    ctx.emit('legal:offense', { offenseId: 'foreignMedia', context: 'reactionary thought and culture', caught: true, evidence: 0.95 });
    return;
  }
  // Sanctions bite: empty shelves, a collapsing currency.
  const s = sanctionsOn(cc);
  if (s && rng.chance(0.15 * s.level)) ctx.log(rng.pick([`Sanctions: imported medicine was nowhere to be found this year.`, `Sanctions: the currency fell again, and prices with it.`, `Sanctions: foreign firms left; their offices stand empty.`, `Sanctions: spare parts for anything foreign-made are impossible to get.`]), '🚫', 'warn');
  if (s) ctx.spend(ctx.today(Math.round(500 * s.level)), 'Sanctions: shortages and black-market prices', { allowDebt: true });
  // Sanctions reach careers.
  if (s) sanctionedCareer(ctx, cc, s);
  // Senior figures of a sanctioned regime are sanctioned personally.
  if (s && !g.sanctioned && seniorFigure(state)) {
    g.sanctioned = { by: s.by, since: age, travelBan: s.level >= 2 };
    ctx.log(`You were added to the sanctions lists of ${s.by}: your assets abroad are frozen${s.level >= 2 ? ' and you may not travel there' : ''}.`, '🚫', 'bad');
  }
  // Juntas: senior officers are courted for, or forced into, a coup.
  if (coupProne(cc) && !g.junta && state.military?.service?.track === 'officer' && state.military.service.grade >= 7 && rng.chance(0.04) && !state.prompts.some((p) => p.type === 'regime.coup')) {
    ctx.prompt({
      type: 'regime.coup', icon: '🪖', title: 'A Knock at Night',
      text: 'Fellow generals are planning to seize power. They want you with them — or out of the way.',
      options: [{ id: 'join', label: '🪖 Join the coup', tone: 'danger' }, ...(state.military.service.grade >= 8 ? [{ id: 'lead', label: '⭐ Lead it yourself', tone: 'danger', hint: 'Head of the junta, if it works' }] : []), { id: 'refuse', label: '🙅 Refuse and stay loyal' }, { id: 'report', label: '📞 Warn the government' }],
    });
  }
}

/** What sanctions do to a working life: diplomats expelled, exporters cut off, bank transfers frozen. */
const SANCTIONING = ['US', 'GB', 'CA', 'AU', 'JP', 'FR', 'DE', 'IT', 'NL', 'SE', 'ES', 'IE', 'NZ'];
function sanctionedCareer(ctx, cc, s) {
  const { state, rng } = ctx;
  const job = state.career?.job;
  // A diplomat of a sanctioned state, posted to a capital that sanctions it, may be expelled.
  const posting = state.character.posting;
  if (job?.professionId?.endsWith('foreignService') && posting && SANCTIONING.includes(posting.countryId) && rng.chance(0.1 * s.level)) {
    ctx.log(`${COUNTRIES[posting.countryId]?.name ?? 'Your host country'} declared you persona non grata in a round of sanctions expulsions. You had seventy-two hours to leave.`, '🛂', 'bad');
    job.performance = Math.max(0, (job.performance ?? 60) - 5);
    endPosting(ctx, null);
  }
  // A business here loses its export markets and its foreign suppliers.
  const biz = state.business?.current;
  if (biz && rng.chance(0.3 * s.level)) {
    const hit = Math.round(Math.max(2000, (biz.lastYear?.revenue ?? 100000) * 0.04 * s.level));
    biz.cash = (biz.cash ?? 0) - hit;
    ctx.log(`Sanctions cost ${biz.name} its foreign customers and a supplier it couldn't replace: about $${hit.toLocaleString()} this year.`, '🚫', 'warn');
  }
  // Working in finance or trade: compliance freezes and lost deals.
  if (['finance', 'logistics', 'trucking', 'merchantMarine', 'oilGas'].includes(job?.professionId) && rng.chance(0.15 * s.level)) {
    job.performance = Math.max(0, (job.performance ?? 60) - 3);
    ctx.log(rng.pick(['A foreign bank froze your company\'s payments for "compliance review".', 'A contract with a European partner was cancelled under the sanctions rules.', 'Your shipments were held at a foreign port for weeks.']), '🚫', 'warn');
  }
}

const seniorFigure = (state) => {
  const o = state.politics?.office;
  if (o && (OFFICES[o.id]?.level ?? 0) >= 4) return true;
  if ((state.cpc?.rank ?? 0) >= 5) return true;
  const svc = state.military?.service;
  return Boolean(svc?.track === 'officer' && svc.grade >= 7);
};

export const RegimesModule = {
  id: 'regime',
  order: 61,
  init(state) {
    ensure(state);
  },
  onAgeUp(ctx) {
    regimeYear(ctx);
  },
  actions: {
    /** Speak against the government: free speech at home, a crime in a dictatorship. */
    speakOut(ctx) {
      const { state, rng } = ctx;
      const r = regimeHere(state);
      const g = ensure(state);
      if (state.character.age < 16) return ctx.toast('From 16', 'warn');
      if (yearlyCount(state, 'regime.speakOut')) return ctx.toast('Once a year', 'warn');
      bumpYearly(state, 'regime.speakOut');
      g.dissent += 1;
      if (r.press === 'free') {
        state.politics.recognition = (state.politics.recognition ?? 0) + 5;
        return ctx.log('You spoke out against the government. Some agreed, some didn\'t; nobody came for you.', '📢', 'info');
      }
      if (rng.chance(clamp(r.surveillance * (1 + g.dissent * 0.4), 0.05, 0.9))) {
        ctx.log('Plain-clothes officers came for you before dawn.', '👁️', 'bad');
        ctx.emit('legal:offense', { offenseId: 'antiState', context: 'criticising the government', caught: true, evidence: 0.95 });
        return undefined;
      }
      ctx.stat('happiness', 3);
      return ctx.log('You spoke out — carefully, among people you trust. Word spread. So did the risk.', '📢', 'warn');
    },
    /** Trade in the markets (jangmadang): the real economy where the state's is broken. */
    trade(ctx) {
      const { state, rng } = ctx;
      const r = regimeHere(state);
      if (r.business !== 'state') return ctx.toast('Here you can simply start a business', 'warn');
      if (state.character.age < 16) return ctx.toast('From 16', 'warn');
      if (yearlyCount(state, 'regime.trade')) return ctx.toast('Once a year', 'warn');
      bumpYearly(state, 'regime.trade');
      if (rng.chance(0.08)) {
        ctx.spend(ctx.today(300), 'Bribes to a market inspector', { allowDebt: true });
        return ctx.log('An inspector seized your goods. A bribe kept you out of the labour camp.', '🧺', 'bad');
      }
      const take = rng.int(400, 2500);
      ctx.earn(take, 'Market trading (jangmadang)', { informal: true });
      return ctx.log(`You traded rice, Chinese goods and phone cards at the market: $${take.toLocaleString()} — far more than your state wage.`, '🧺', 'good');
    },
    /** Watch smuggled foreign films (North Korea). */
    foreignMedia(ctx) {
      const g = ensure(ctx.state);
      g.foreignMedia = !g.foreignMedia;
      ctx.stat('happiness', g.foreignMedia ? 4 : 0);
      return ctx.log(g.foreignMedia ? 'You started watching smuggled South Korean dramas at night, curtains drawn.' : 'You got rid of the USB sticks.', '💾', g.foreignMedia ? 'warn' : 'info');
    },
    /** Defect: across the Tumen river into China, then the long road to Seoul. */
    defect(ctx) {
      const { state, rng } = ctx;
      const r = regimeHere(state);
      if (r.exit !== 'closed') return ctx.toast('You can simply leave', 'warn');
      if (state.character.age < 16) return ctx.toast('Too young to make the journey', 'warn');
      ctx.prompt({
        type: 'regime.defect', icon: '🌊', title: 'Crossing the River',
        text: 'A broker can get you across the Tumen into China, then down through Laos or Thailand to a South Korean embassy. If the border guards or the Chinese police catch you, you\'ll be sent back to a prison camp — and your family will suffer.',
        options: [{ id: 'broker', label: `💵 Pay a broker (${eraSum(8000)})`, hint: 'Better odds' }, { id: 'alone', label: '🏃 Go alone at night', tone: 'danger' }, { id: 'stay', label: '🏠 Not now' }],
      });
      return undefined;
    },
  },
  resolvers: {
    defect(ctx, data, optionId) {
      const { state, rng } = ctx;
      if (optionId === 'stay') return undefined;
      if (optionId === 'broker' && !ctx.spend(Math.round(8000 * wageScale(ctx.state)), 'Defection broker', { allowDebt: true })) return undefined;
      const odds = optionId === 'broker' ? 0.65 : 0.3;
      if (!rng.chance(odds)) {
        ctx.log('You were caught and handed back across the border.', '⛓️', 'bad');
        ctx.emit('legal:offense', { offenseId: 'illegalBorder', context: 'attempted defection', caught: true, evidence: 0.99 });
        return undefined;
      }
      state.character.citizenships = [...new Set([...(state.character.citizenships ?? [state.character.countryId]), 'KR'])];
      arrive(ctx, 'KR', { visa: null, reason: 'After months in hiding you reached a South Korean consulate. You were flown to Seoul.' });
      ctx.earn(Math.round((20000) * wageScale(ctx.state)), 'Resettlement grant (Hanawon)');
      ctx.stat('happiness', 15);
      ctx.log('South Korea recognises you as a citizen. Three months at Hanawon taught you how to use a bank card, a subway map and a smartphone.', '🇰🇷', 'milestone');
      return undefined;
    },
    coup(ctx, data, optionId) {
      const { state, rng } = ctx;
      if (optionId === 'refuse') return ctx.log('You refused. The plotters went ahead without you.', '🪖', 'info');
      if (optionId === 'report') {
        if (rng.chance(0.6)) { ctx.stat('happiness', 3); return ctx.log('The plot collapsed; the government thanked you.', '🪖', 'good'); }
        return ctx.log('The coup succeeded anyway. The new junta knows what you did.', '🪖', 'bad');
      }
      const lead = optionId === 'lead';
      if (!rng.chance(lead ? 0.45 : 0.55)) {
        ctx.log('The coup failed. You were arrested.', '⛓️', 'bad');
        ctx.emit('legal:offense', { offenseId: 'antiState', context: 'a failed coup', caught: true, evidence: 0.99 });
        return undefined;
      }
      const g = ensure(state);
      const cc = state.character.countryId ?? 'US';
      const j = coupNow(ctx, cc, lead);
      g.junta = { cc, since: state.character.age, role: lead ? 'leader' : 'member', unrest: 20 };
      state.military.service.grade = Math.min(9, state.military.service.grade + 1);
      ctx.stat('happiness', 10);
      return ctx.log(lead
        ? `The coup succeeded. You are ${j?.leaderTitle ?? 'head of the military council'}: you rule ${COUNTRIES[cc]?.name ?? 'the country'} by decree.`
        : 'The coup succeeded. State television announced a "transitional council" — with you on it. You were promoted.', '🪖', 'milestone');
    },
  },
};

/** For the Move tab: what life is like under this government. */
export function regimeSummary(state) {
  const cc = state.character.countryId ?? 'US';
  const r = regimeOf(cc);
  const s = sanctionsOn(cc);
  return { r, s, criminal: criminalRecord(state).length };
}
