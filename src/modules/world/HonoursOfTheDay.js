/**
 * Honours of their day: which honours a life could actually receive, by year and by where it is
 * lived (Honours.js holds today's orders; this decides which apply).
 *
 *   Britain     Knights Bachelor and peerages always; the Order of the British Empire (MBE,
 *               OBE, CBE, DBE) only from 1917; women knighted only from 1917 (as Dames) and
 *               in the Lords only from 1958; peerages hereditary until the Life Peerages Act
 *               (1958) and life peerages from 1965; baronetcies until 1964. Orders of
 *               chivalry by their founding: the Bath (civil division 1847), St Michael and
 *               St George (1818), the Royal Victorian Order (1896), the Order of Merit (1902).
 *   Dominions   British honours until each turned to its own:
 *               Canada    titles ended by the Nickle Resolution (1919) — except under Bennett
 *                         (1933–35) — non-titular awards again in the war (1943–46), then
 *                         nothing until the Order of Canada (1967; Officers and Members 1972).
 *               Australia British honours until the federal government stopped asking
 *                         (1975 the Order of Australia; the states kept British honours going
 *                         until the Queen stopped accepting their advice in 1992).
 *               New Zealand British honours until the New Zealand Order of Merit (1996).
 *               South Africa British honours until Hertzog ended them (1925); its own
 *                         national orders from 2002.
 *               Ireland   British honours until the Free State (1922); none since.
 *               India     British honours, with the Star of India (1861) and the Indian Empire
 *                         (1878), until 1947; the Padma awards and Bharat Ratna from 1954.
 *   Colonies    the ruling power's honours (an MBE, OBE or CMG, a knighthood, now and then a
 *               baronetcy; a peerage almost never).
 *   After independence  a Commonwealth realm sent its own list to the Queen (knighthoods, but no
 *               peerages) until it founded its own order, and often alongside it: Jamaica's Order
 *               of Distinction (1969), Barbados (1980), the Bahamas (2016); Papua New Guinea and
 *               Tuvalu still do. A new republic gave nothing until its first order: Kenya's
 *               Burning Spear (1966), Nigeria's Niger (1963), Ghana's Volta (1960), Sri Lanka's
 *               honours (stopped 1956, its own from 1986).
 *   India       the Padma awards and Bharat Ratna were suspended by the Janata government (July
 *               1977 to January 1980: no lists for 1978 or 1979) and again while the courts heard the
 *               challenge to them (1992 to the Supreme Court's judgment of December 1995; no Padma
 *               lists again until 1998, though the Bharat Ratna was given in 1997).
 *   Elsewhere   each order from its founding: Rising Sun (1875), Légion d'honneur (1802),
 *               Ordre national du Mérite (1963), Prussia's Red Eagle until 1918 and the
 *               Bundesverdienstkreuz from 1951, the Crown of Italy (1868–1946) and the Italian
 *               Republic's order from 1952, Korea's Civil Merit (1963), the US Medal of Freedom
 *               (1963) and Citizens Medal (1969), Mexico's national prize (1945) and the
 *               Belisario Domínguez medal (1953), the Philippines' Lakandula (2003).
 */
import { ORDERS, CHIVALRY } from './Honours.js';
import { periodOrders, preciousCrown } from './PeriodOrders.js';
import { yearNow, colonyHere, colonyStage, autonomyOf } from './Eras.js';
import { COUNTRIES } from './Countries.js';
import { newStateOf } from './NewStates.js';
import { dominionMode as historyMode, statuteOverride, DOMINION_HONOURS as DOMINIONS } from '../politics/StatuteBook.js';

const R = (...c) => c.map((x) => (Array.isArray(x) ? x : [x, 1]));

// History's dates for the dominions live in the statute book: a government in this world can change them.
export { DOMINION_HONOURS } from '../politics/StatuteBook.js';
/** The honours mode a dominion is in this year: history's, unless a bill changed whether citizens take British honours. */
export function dominionMode(cc, y, state = null) {
  const mode = historyMode(cc, y) ?? afterIndependence(cc, y, state);
  const o = state ? statuteOverride(state, 'imperialHonours', cc) : undefined;
  if (o === true && !BRITISH_MODES.includes(mode)) return ownOrders(cc, y) ? 'dual' : 'british';
  if (o === false && BRITISH_MODES.includes(mode)) return ownOrders(cc, y) ? 'national' : 'none';
  return mode;
}

const BRITISH_MODES = ['british', 'britishNoTitles', 'dual', 'realm'];
/**
 * Former colonies after independence: [from, until, mode]. 'realm' British honours on the
 * country's own list (titles, but no peerages or baronetcies); 'dual' that and its own order;
 * 'none' nothing yet; 'national' its own. Not listed: its own honours from independence.
 */
export const AFTER_INDEPENDENCE = {
  PK: [[0, 1957, 'realm'], [1957, 9999, 'national']],
  LK: [[0, 1956, 'realm'], [1956, 1986, 'none'], [1986, 9999, 'national']],
  MY: [[0, 1958, 'none'], [1958, 9999, 'national']],
  BD: [[0, 1976, 'none'], [1976, 9999, 'national']],
  GH: [[0, 1960, 'realm'], [1960, 9999, 'national']],
  NG: [[0, 1963, 'realm'], [1963, 9999, 'national']],
  SL: [[0, 1971, 'realm'], [1971, 1972, 'none'], [1972, 9999, 'national']],
  TZ: [[0, 1962, 'realm'], [1962, 1967, 'none'], [1967, 9999, 'national']],
  UG: [[0, 1963, 'realm'], [1963, 2001, 'none'], [2001, 9999, 'national']],
  KE: [[0, 1964, 'realm'], [1964, 1966, 'none'], [1966, 9999, 'national']],
  MW: [[0, 1966, 'realm'], [1966, 9999, 'national']],
  ZM: [[0, 1966, 'none'], [1966, 9999, 'national']],
  GM: [[0, 1970, 'realm'], [1970, 9999, 'national']],
  BW: [[0, 1967, 'none'], [1967, 9999, 'national']],
  MT: [[0, 1974, 'realm'], [1974, 1990, 'none'], [1990, 9999, 'national']],
  CY: [[0, 1991, 'none'], [1991, 9999, 'national']],
  MU: [[0, 1992, 'realm'], [1992, 9999, 'national']],
  JM: [[0, 1969, 'realm'], [1969, 1989, 'dual'], [1989, 9999, 'national']],
  TT: [[0, 1969, 'realm'], [1969, 1976, 'dual'], [1976, 9999, 'national']],
  GY: [[0, 1970, 'realm'], [1970, 9999, 'national']],
  BB: [[0, 1980, 'realm'], [1980, 9999, 'national']],
  BS: [[0, 2016, 'realm'], [2016, 9999, 'dual']],
  BZ: [[0, 1991, 'realm'], [1991, 9999, 'dual']],
  AG: [[0, 1998, 'realm'], [1998, 9999, 'dual']],
  LC: [[0, 1986, 'realm'], [1986, 9999, 'dual']],
  KN: [[0, 2005, 'realm'], [2005, 9999, 'dual']],
  VC: [[0, 9999, 'realm']], GD: [[0, 9999, 'realm']], TV: [[0, 9999, 'realm']],
  PG: [[0, 2005, 'realm'], [2005, 9999, 'dual']],
  SB: [[0, 1981, 'realm'], [1981, 9999, 'dual']],
  FJ: [[0, 1987, 'realm'], [1987, 1995, 'none'], [1995, 9999, 'national']],
  IL: [[0, 1953, 'none'], [1953, 9999, 'national']],
  ID: [[0, 1959, 'none'], [1959, 9999, 'national']],
  DZ: [[0, 1984, 'none'], [1984, 9999, 'national']],
  CD: [[0, 1966, 'none'], [1966, 9999, 'national']],
  NA: [[0, 1995, 'none'], [1995, 9999, 'national']],
  TL: [[0, 2009, 'none'], [2009, 9999, 'national']],
  FM: [[0, 9999, 'none']], PW: [[0, 9999, 'none']],
};
/** The mode once a country rules itself (null while it is still a colony in this life's world). */
function afterIndependence(cc, y, state) {
  const rows = AFTER_INDEPENDENCE[cc];
  if (!rows) return null;
  if (state && colonyStage(state, cc)) return null;
  return rows.find(([a, b]) => y >= a && y < b)?.[2] ?? null;
}
const modeRows = (cc) => DOMINIONS[cc] ?? AFTER_INDEPENDENCE[cc] ?? [];

/** Grades founded after their order: [country][tier] = year. */
const TIER_FROM = {
  US: { freedom: 1963, citizens: 1969 },
  CA: { cc: 1967, oc: 1972, cm: 1972 },
  AU: { ak: 1976 },
  FR: { onm: 1963 },
  MX: { premio: 1945, belisario: 1953 },
  PH: { merit: 1946, lakandula: 2003 },
};
/** Years a country's awards were suspended: [from, until, tiers still given in one year, that year]. */
const SUSPENDED = { IN: [[1978, 1980], [1993, 1998, ['bharatratna'], 1997]] };
export const honoursSuspended = (cc, y) => Boolean(SUSPENDED[cc]?.some(([a, b]) => y >= a && y < b));
/** Whole orders, from their founding. */
const ORDER_FROM = { TR: 1988, GL: 1989, HK: 1997, MO: 2001, CN: 1950, DE: 1951, IT: 1952, JP: 1875, KR: 1963, IN: 1954, NZ: 1996, ZA: 2002, CA: 1967, AU: 1975, IE: 9999 };

/* ---- Britain by year ---- */
const MALE_ONLY = { male: true };
export function britishLadder(y, { titles = true } = {}) {
  const gb = ORDERS.GB.tiers;
  const get = (id) => gb.find((t) => t.id === id);
  const tiers = [];
  if (y >= 1917) tiers.push(get('mbe'), get('obe'), get('cbe'));
  if (titles) {
    tiers.push(y >= 1917 ? get('knight') : { ...get('knight'), name: 'Knight Bachelor', post: '', order: null, only: MALE_ONLY });
    if (y < 1965) tiers.push({ id: 'baronet', name: 'Baronet', prefix: { male: 'Sir', female: 'Dame' }, post: 'Bt', order: null, min: 200, hereditary: true, only: MALE_ONLY, ribbon: R('#e36b0a', '#1f3f8f', '#e36b0a') });
    tiers.push(y < 1958
      ? { id: 'peerH', name: { male: 'A peerage (Baron)', female: 'A peerage (Baroness)' }, prefix: { male: 'Lord', female: 'Baroness' }, min: 240, peer: true, hereditary: true, order: null, only: MALE_ONLY, ribbon: get('peer').ribbon }
      : get('peer'));
  }
  return { minAge: 30, order: 'Order of the British Empire', tiers };
}

/* ---- Other countries before today's orders ---- */
const PRUSSIA = { minAge: 30, order: 'Order of the Red Eagle', tiers: [
  { id: 'crown4', name: 'Order of the Crown, 4th Class', order: 'Order of the Crown', min: 35, ribbon: R('#1f5fbf') },
  { id: 're4', name: 'Order of the Red Eagle, 4th Class', min: 70, ribbon: R('#fff', '#e8772e', '#fff', '#e8772e', '#fff') },
  { id: 're3', name: 'Order of the Red Eagle, 3rd Class', min: 115, ribbon: R('#fff', '#e8772e', '#fff', '#e8772e', '#fff') },
  { id: 're2', name: 'Order of the Red Eagle, 2nd Class', min: 165, ribbon: R('#fff', '#e8772e', '#fff', '#e8772e', '#fff') },
  { id: 're1', name: 'Order of the Red Eagle, 1st Class', min: 220, ribbon: R('#fff', '#e8772e', '#fff', '#e8772e', '#fff') },
  { id: 'blackEagle', name: 'Order of the Black Eagle', order: 'Order of the Black Eagle', min: 285, ribbon: R('#f28c28') },
] };
const italianRoyal = (y) => {
  const crown = y >= 1868;
  const order = crown ? 'Order of the Crown of Italy' : 'Order of Saints Maurice and Lazarus';
  return { minAge: 30, order, tiers: ORDERS.IT.tiers.map((t) => ({
    ...t, id: `${crown ? 'ci' : 'sml'}_${t.id}`,
    name: t.name.replace('dell\'Ordine al merito della Repubblica', crown ? 'dell\'Ordine della Corona d\'Italia' : 'dell\'Ordine dei Santi Maurizio e Lazzaro'),
    ribbon: crown ? R('#c8102e', '#fff', '#c8102e') : R('#1f6f43'),
  })) };
};

/** British honours for a colony or a realm's own list: no peerages, and after independence no baronetcies. */
function britishOverseas(y, { colony = false } = {}) {
  const l = britishLadder(y);
  return { ...l, tiers: l.tiers.filter((t) => !t.peer && (colony || !t.hereditary)) };
}

/** A country's own honours in a year (not counting what its people got from an empire). null: none. */
/** The order a new state founds for itself: three grades, in its flag's colours. */
function newOrder(cc) {
  const short = (COUNTRIES[cc]?.name ?? cc).replace(/^the /, '');
  const ribbon = ORDERS[cc]?.tiers?.[0]?.ribbon ?? [['#1f3a93', 1], ['#f5c518', 1], ['#1f3a93', 1]];
  const g = (id, grade, min) => ({ id, name: `${grade} of the Order of ${short}`, post: `${grade[0]}O${short[0]}`, min, ribbon });
  return { minAge: 35, order: `Order of ${short}`, tiers: [g('member', 'Member', 80), g('officer', 'Officer', 130), g('companion', 'Companion', 190)] };
}
function ownOrders(cc, y) {
  if (cc === 'GB') return britishLadder(y);
  if (cc === 'DE') return y < 1918 ? PRUSSIA : y < ORDER_FROM.DE ? null : ORDERS.DE;
  if (cc === 'IT') return y < 1946 ? italianRoyal(y) : y < ORDER_FROM.IT ? null : ORDERS.IT;
  // Orders of the regime of the day: the Tsar's, the Soviets', Ottoman, Austro-Hungarian, people's republics' (PeriodOrders.js).
  const period = periodOrders(cc, y);
  if (period !== undefined) return period;
  const base = ORDERS[cc];
  if (!base?.tiers?.length || y < (ORDER_FROM[cc] ?? 0)) return null;
  const from = TIER_FROM[cc] ?? {};
  const paused = SUSPENDED[cc]?.find(([a, b]) => y >= a && y < b);
  const tiers = base.tiers.filter((t) => !(from[t.id] > y) && !(t.from > y) && !(t.until <= y) && !(paused && !(paused[2] ?? []).some((k) => k === t.id && y === paused[3])));
  return tiers.length ? { ...base, tiers } : null;
}

/**
 * The honours a country's people received in a year: { via, ladder } — via is the country whose
 * honours they are (GB for a dominion before its own). For honours lists, patronage and foreign awards.
 */
export function ordersAt(cc, y, state = null) {
  const mode = dominionMode(cc, y, state);
  if (mode === 'british' || mode === 'britishNoTitles') return { via: 'GB', ladder: britishLadder(y, { titles: mode === 'british' }) };
  if (mode === 'realm') return { via: 'GB', ladder: britishOverseas(y) };
  if (mode === 'none') return null;
  const own = ownOrders(cc, y);
  // Japanese women were given the Order of the Precious Crown, not the Rising Sun, until 2003.
  const fit = own && cc === 'JP' && state?.character?.gender === 'female' ? preciousCrown(own, y) : own;
  return fit ? { via: cc, ladder: fit } : null;
}

/** What this life can be given this year, in the order tried: [{ via, ladder }]. */
export function honoursSystem(state) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const forGender = (l) => (l ? { ...l, tiers: l.tiers.filter((t) => !t.only || (state.character.gender === 'female' ? t.only.female : t.only.male)) } : l);
  const out = [];
  // A territory this world made independent: the old sovereign's list for the first years (as the new
  // Commonwealth states kept the British one), then an order of its own.
  const made = newStateOf(cc);
  if (made) {
    if (y < made.year + 8 && made.of === 'GB') return [{ via: 'GB', ladder: forGender(britishOverseas(y)) }].filter((x) => x.ladder?.tiers?.length);
    if (ORDERS[cc]?.tiers?.length && !/National Order of Merit/.test(ORDERS[cc].tiers[0].name)) return [{ via: cc, ladder: forGender(ORDERS[cc]) }];
    return [{ via: cc, ladder: newOrder(cc) }];
  }
  // A self-governing territory: its own honours, the sovereign's (British, Danish, American), or both.
  const auto = autonomyOf(state, cc);
  if (auto && auto.honours && auto.honours !== 'own') {
    const own = auto.honours === 'both' ? ownOrders(cc, y) : null;
    if (own) out.push({ via: cc, ladder: own });
    const theirs = auto.of === 'GB' ? { via: 'GB', ladder: britishOverseas(y, { colony: true }) } : ordersAt(auto.of, y);
    if (theirs) out.push(theirs);
    return out.map((x) => ({ ...x, ladder: forGender(x.ladder) })).filter((x) => x.ladder?.tiers?.length);
  }
  const mode = dominionMode(cc, y, state);
  if (mode === 'dual') {
    const own = ownOrders(cc, y);
    if (own) out.push({ via: cc, ladder: own });
    out.push({ via: 'GB', ladder: DOMINIONS[cc] ? britishLadder(y) : britishOverseas(y) });
  } else if (mode) {
    const o = ordersAt(cc, y, state);
    if (o) out.push(o);
  } else {
    // A colony: the ruling power's honours (none from an occupier in wartime).
    const col = colonyHere(state);
    if (col?.occupation) return [];
    const o = col?.ruler && col.ruler !== cc ? ordersAt(col.ruler, y) : ordersAt(cc, y);
    // A colonial subject on the British list: knighthoods and now and then a baronetcy, never a peerage.
    if (o?.via === 'GB' && col) out.push({ ...o, ladder: { ...o.ladder, tiers: o.ladder.tiers.filter((t) => !t.peer) } });
    else if (o) out.push(o);
  }
  return out.map((x) => ({ ...x, ladder: forGender(x.ladder) })).filter((x) => x.ladder?.tiers?.length);
}

/** The tiers of a country's honours as a life would see them this year (to settle an offer). */
export function ladderTiers(state, via) {
  return honoursSystem(state).find((x) => x.via === via)?.ladder.tiers ?? ORDERS[via]?.tiers ?? [];
}

/** Britain's orders of chivalry by their founding, for those who received British honours. */
const CHIVALRY_FROM = { bath: 1725, smg: 1818, rvo: 1896, om: 1902, garter: 0, starOfIndia: 1861, indianEmpire: 1878 };
export function chivalryAt(state) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const sys = honoursSystem(state).find((x) => x.via === 'GB');
  if (!sys) return null;
  const titles = sys.ladder.tiers.some((t) => ['knight'].includes(t.id));
  const orders = (CHIVALRY.GB ?? []).filter((o) => y >= (CHIVALRY_FROM[o.id] ?? 0) && !(o.until <= y) && (!o.where || o.where.includes(cc)) && (cc === 'GB' || !o.homeOnly))
    .map((o) => ({
      ...o,
      // Before 1847 the Bath was for the armed forces alone.
      eligible: o.id === 'bath' && y < 1847 ? (s) => o.militaryOnly(s) : o.id === 'smg' && cc !== 'GB' ? (s) => o.eligible(s) || o.overseas(s) : o.eligible,
      tiers: o.tiers.filter((t) => titles || !t.prefix).filter((t) => !(state.character.gender === 'female' && y < 1917 && t.prefix)),
    }))
    .filter((o) => o.tiers.length);
  return orders.length ? orders : null;
}

/** One line for the Honours screen: where this life's honours come from this year. */
const NONE_WHY = {
  CA: (y) => (y < 1967 ? 'Since the Nickle Resolution (1919) Canada asks for no British honours; the Order of Canada comes in 1967.' : null),
  ZA: () => 'South Africa stopped British honours in 1925; its own national orders come in 2002.',
  IE: () => 'The Irish state gives no honours.',
  IN: (y) => (y >= 1978 && y < 1980 ? 'The Janata government has suspended the Padma awards and the Bharat Ratna (from July 1977); they return in 1980.' : y >= 1993 && y < 1998 ? 'The national awards are suspended while the courts hear the challenge to them; the Padma lists return in 1998.' : 'India gave up British honours at independence; the Padma awards come in 1954.'),
};
/** A new state between independence and its first order. */
function noneYet(cc, y) {
  const rows = AFTER_INDEPENDENCE[cc];
  const row = rows?.find(([a, b]) => y >= a && y < b);
  if (row?.[2] !== 'none') return null;
  const name = COUNTRIES[cc]?.name ?? cc;
  const next = rows.find(([a]) => a >= row[1]);
  const before = rows[rows.indexOf(row) - 1];
  if (before?.[2] === 'realm') return `${name} no longer asks for British honours${next ? `; its own national honours come in ${next[0]}.` : '.'}`;
  return next ? `${name} has no national honours yet; its first come in ${next[0]}.` : `${name} has no order of its own.`;
}
export function honoursNote(state) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const sys = honoursSystem(state);
  const name = (via) => (via === 'GB' ? 'the British honours list' : null);
  if (!sys.length) {
    const col = colonyHere(state);
    const britishHere = ordersAt(cc, y)?.via === 'GB' || (col?.ruler === 'GB');
    if (britishHere && state.character.gender === 'female' && y < 1917) return 'The honours list is for men: the Order of the British Empire, the first open to women, comes in 1917.';
    return NONE_WHY[cc]?.(y) ?? noneYet(cc, y) ?? 'No honours are being given here this year.';
  }
  const british = sys.find((x) => x.via === 'GB');
  if (british && cc !== 'GB') {
    const mode = dominionMode(cc, y, state);
    const titles = british.ladder.tiers.some((t) => t.id === 'knight');
    return `${mode === 'dual' ? 'Two lists: your own national order, and still ' : 'Your honours come from '}${name('GB')}${mode === 'realm' ? ', on your own government\'s advice to the Crown' : ''}${titles ? '' : ' (no titles: no knighthoods or peerages)'}${mode === 'dual' ? (statuteOverride(state, 'imperialHonours', cc) != null ? ', by Act of your parliament' : (() => { const end = modeRows(cc).find(([, , m]) => m === 'dual')?.[1]; return end && end < 9999 ? `, until ${end}` : ''; })()) : ''}.`;
  }
  return null;
}
