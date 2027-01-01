/**
 * Legislatures: your city council, your state's house and senate, and
 * Congress. Each body has seats split between a labor bloc and a business
 * bloc, named leaders, committees and staff. Every year bills come up — to
 * raise the minimum wage, pass right-to-work or card-check, change taxes,
 * fund public works, give public employees a raise — and the votes, the
 * lobbying (unions' clout, business money) and the executive's signature or
 * veto decide whether they become law (Laws.js), which in turn changes
 * paychecks, unions and businesses across the game.
 *
 * Win a seat (city council, state representative or senator, U.S.
 * representative or senator) and you're in it: sponsor bills, cast the
 * deciding vote in a close one, climb from committee chair to majority
 * leader and the presiding chair, and hire the staff who make an office
 * work. As a mayor or governor, bills land on your desk to sign or veto.
 * Outside the chamber, a business owner can lobby with money and a union
 * officer with the union's clout.
 *
 * state.legislature = { seed, bodies: { [id]: body }, seat: { bodyId, caucus, post, committee, staff[], record[] } | null, lobby: {} }
 * body = { id, level, where, name, seats, labor, leaders: { presiding, majority, minority }, staffCount,
 *          nextElection, bills: [bill], history: [{ age, text }] }
 * bill = { id, lawId, direction, value, sponsor, stage, yes, no, push, outcome }
 */
import { organisedVote } from '../industry/Sync.js';
import { Random, clamp } from '../../core/Random.js';
import { randomName, yearlyCount, bumpYearly, currentYear } from '../../core/State.js';
import { REGIONS } from '../life/Regions.js';
import { STATES } from '../life/States.js';
import { OFFICES } from './Offices.js';
import { ballotPrompt, ballotSwing, ballotResult, dominantParty } from './Parties.js';
import { LEGISLATURES, NATIONAL_OFFICES } from './NationalOffices.js';
import { LAWS, levelValue, lawValue, enact, proposedValue, favorsLabor, describeValue, ensureLaws } from './Laws.js';
import { unionsInState, myUnion, isOfficer, unionPower } from '../career/LaborUnions.js';
import { recordVote, LAW_ISSUE } from './Platform.js';
import { voteReaction, nextElectionYear } from './Elections.js';
import { regimeOf } from '../world/Regimes.js';
import { lawExistsHere } from './LawsByCountry.js';
import { allocateSeats, assignMemberParties, electionMood, partySystem, bodyCountry, partyInfo } from './PartySystem.js';
import { eraYear, PRESENT } from '../world/Eras.js';
import { assentIsYours, awaitAssent } from './viceregal/Desk.js';
import { vary } from '../../core/Variants.js';

/** Wordings taken in turn (core/Variants.js), so a life does not hear the same one twice running. */
const capFirst = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const NEW_LAW = [
  (v) => `New ${v.kind}: ${v.title}.`,
  (v) => `${capFirst(v.kind)} passed: ${v.title}.`,
  (v) => `Now law (${v.kind}): ${v.title}.`,
  (v) => `On the statute book, a new ${v.kind}: ${v.title}.`,
  (v) => `${capFirst(v.kind)} enacted: ${v.title}.`,
];
import { actKind, chamberNameAt, sessionLine } from './ChamberProcedure.js';

/** What a new law is called where you live: an ordinance and a federal law in America, a by-law and an Act of Parliament in Britain. */
function lawKind(state, level) {
  const c = state.character.countryId ?? 'US';
  if (c !== 'US' || level === 'federal') return actKind(c, level, eraYear());
  if (c === 'US') return level === 'city' ? 'city ordinance' : level === 'state' ? 'state law' : 'federal law';
  const brit = ['GB', 'IE', 'AU', 'NZ', 'CA', 'IN', 'ZA'].includes(c);
  if (level === 'city') return brit ? 'council by-law' : 'municipal law';
  if (level === 'state') return c === 'GB' ? 'law of the devolved parliament' : ['DE', 'AT', 'CH', 'AU', 'CA', 'IN', 'BR', 'MX', 'AR'].includes(c) ? 'state law' : 'regional law';
  return brit ? 'Act of Parliament' : 'national law';
}

const money = (x) => `$${Math.round(x).toLocaleString()}`;

/** The bodies above a place, smallest first. */
export const BODY_DEFS = {
  council: { level: 'city', name: (w) => `${REGIONS[w]?.name.split(',')[0] ?? 'City'} City Council`, seats: () => 9, presiding: 'Council President', office: 'cityCouncil', executive: 'Mayor', staffCount: 25, allowance: 2 },
  house: { level: 'state', name: (w) => `${STATES[w]?.name ?? w} House of Representatives`, seats: () => 100, presiding: 'Speaker of the House', office: 'stateRep', executive: 'Governor', staffCount: 420, allowance: 5 },
  senate: { level: 'state', name: (w) => `${STATES[w]?.name ?? w} State Senate`, seats: () => 40, presiding: 'Senate President', office: 'stateSenator', executive: 'Governor', staffCount: 260, allowance: 7 },
  usHouse: { level: 'federal', name: () => 'U.S. House of Representatives', seats: () => 435, presiding: 'Speaker of the House', office: 'usRep', executive: 'President', staffCount: 9000, allowance: 14 },
  usSenate: { level: 'federal', name: () => 'U.S. Senate', seats: () => 100, presiding: 'Senate Majority Leader', office: 'usSenator', executive: 'President', staffCount: 6000, allowance: 20 },
};
/** Bicameral legislatures: a bill passes one chamber, then the other. */
const CHAMBERS = { city: ['council'], state: ['house', 'senate'], federal: ['usHouse', 'usSenate'] };
const LEVELS = ['city', 'state', 'federal'];

// Other countries' assemblies and parliaments, from NationalOffices.LEGISLATURES.
const extraOffices = [];
for (const [cc, L] of Object.entries(LEGISLATURES)) {
  if (L.prov) {
    BODY_DEFS[`prov_${cc}`] = { level: 'state', country: cc, name: (w) => L.prov.name(STATES[w]?.name ?? w), seats: () => L.prov.seats, presiding: L.prov.presiding, office: typeof L.prov.office === 'string' ? L.prov.office : null, executive: L.prov.exec, execOffice: L.prov.execOffice, veto: L.prov.veto, staffCount: 150, allowance: 5 };
    if (typeof L.prov.office === 'function') for (const st of Object.keys(STATES).concat(Object.getOwnPropertyNames(STATES))) { const o = L.prov.office(st); if (o) extraOffices.push([o, `prov_${cc}`]); }
  }
  BODY_DEFS[`lower_${cc}`] = { level: 'federal', country: cc, name: () => L.lower.name, seats: () => L.lower.seats, presiding: L.lower.presiding, office: L.lower.office, executive: L.exec, execOffice: L.execOffice, veto: L.veto, staffCount: 3000, allowance: 10, leaders: L.lower.leaders };
  if (L.upper) BODY_DEFS[`upper_${cc}`] = { level: 'federal', country: cc, name: () => L.upper.name, seats: () => L.upper.seats, presiding: L.upper.presiding, office: L.upper.office, executive: L.exec, execOffice: L.execOffice, veto: L.veto, staffCount: 1500, allowance: 10, appointed: !L.upper.office, peers: Boolean(L.upper.peers), revising: L.upper.revising ?? null, leaders: L.upper.leaders };
}
export const SEAT_OFFICES = Object.fromEntries([...Object.entries(BODY_DEFS).filter(([, d]) => d.office).map(([k, d]) => [d.office, k]), ...extraOffices]);
/** The chamber an office sits in. Prime ministers, premiers and first ministers keep the seat they lead from. */
export function seatKindFor(officeId) {
  if (!officeId) return null;
  if (SEAT_OFFICES[officeId]) return SEAT_OFFICES[officeId];
  const o = OFFICES[officeId];
  const from = o?.leader && o.requires?.find((r) => SEAT_OFFICES[r]);
  return from ? SEAT_OFFICES[from] : null;
}
/** Years between a chamber's elections: its members' term (two years for US-style bodies without one). */
const electionCycle = (d) => (d.office && OFFICES[d.office]?.term && d.country ? OFFICES[d.office].term : 2);
/** Local titles of a chamber's leaders. */
export const leaderTitle = (kind, which) => BODY_DEFS[kind]?.leaders?.[which] ?? (which === 'majority' ? 'Majority leader' : 'Minority leader');
/** Life peers sit in their country's upper house. */
/** A Church of England diocesan bishop (or archbishop) sits in the Lords as a Lord Spiritual, until 70. */
export const lordSpiritual = (state) => {
  const j = state.career?.job;
  return (state.character.countryId ?? 'US') === 'GB' && j?.professionId === 'anglicanClergy' && ['bishop', 'archbishop'].includes(j.levelId)
    && state.character.age < 70 && !/Scottish Episcopal|Church in Wales/.test(j.employer?.name ?? '');
};
export const peerChamber = (state) => {
  if (lordSpiritual(state)) return 'upper_GB';
  // Life peers sit; hereditary peers only when the other hereditaries elect them; royal dukes don't.
  if (!state.character.style?.peerage || state.character.peerage?.seat === false || state.character.peerage?.leave || state.character.peerage?.retiredLords) return null;
  // A peer sits in their own country's chamber, and only while living there.
  const cc = state.character.peerage?.cc ?? state.character.countryId ?? 'US';
  if ((state.character.countryId ?? 'US') !== cc) return null;
  return BODY_DEFS[`upper_${cc}`]?.peers ? `upper_${cc}` : null;
};

/** The chambers a bill passes at a level, in a place (a city, a state or province, or a country). */
/** Places with no elected city councils of their own (Hong Kong's District Councils and Macao's are in ColonialPolitics). */
const NO_CITY_COUNCIL = ['HK', 'MO'];
/** Chambers whose size changed over the years: Hong Kong's LegCo 60 → 70 (2012) → 90 (2021); Macao's Assembly 23 → 33. */
const SEATS_BY_YEAR = { lower_HK: [[1998, 60], [2012, 70], [2021, 90]], lower_MO: [[1999, 23], [2001, 27], [2005, 29], [2013, 33]] };
const seatsInYear = (kind, y) => { const t = SEATS_BY_YEAR[kind]; if (!t) return null; let n = null; for (const [from, seats] of t) if (y >= from) n = seats; return n ?? t[0][1]; };
export function chambersFor(level, where) {
  if (level === 'city') return NO_CITY_COUNCIL.includes(REGIONS[where]?.country) ? [] : CHAMBERS.city;
  const cc = level === 'state' ? STATES[where]?.country ?? 'US' : where ?? 'US';
  if (cc === 'US') return CHAMBERS[level];
  const L = LEGISLATURES[cc];
  if (!L) return [];
  if (level === 'state') return L.prov && !L.prov.none?.includes(where) ? [`prov_${cc}`] : [];
  return [`lower_${cc}`, ...(L.upper ? [`upper_${cc}`] : [])];
}
/** Laws that only exist in US law (union-security and card-check rules), and the national minimum wage abroad (set by province). */
export const lawHere = (lawId, level, where) => {
  const cc = level === 'state' ? STATES[where]?.country ?? 'US' : level === 'federal' ? where ?? 'US' : REGIONS[where]?.country ?? 'US';
  const law = LAWS[lawId];
  // A law can be proposed once the idea exists anywhere (no minimum-wage bills in 1820) — even
  // before its country's own date: a British MP may bring in a minimum wage in 1950. The
  // legislature's own majority waits for the country's date (npcBills).
  const y = eraYear();
  if (LAW_FROM[lawId] > y || (LAW_LEVEL_FROM[lawId]?.[level] ?? 0) > y || (law?.from ?? 0) > y || (law?.to != null && y >= law.to)) return false;
  // History's statutes apply where they did (no national death penalty bill in the US: that's the states').
  if (law?.where && !law.where(cc)) return false;
  if (cc === 'US') return true;
  // American institutions: right-to-work and card-check, state income tax, privatized police,
  // ambulances and fire, occupational licensing boards, public-sector bargaining fights, non-competes.
  if (US_ONLY_LAWS.includes(lawId)) return false;
  if (lawId === 'stateIncomeTax') return FEDERATIONS.includes(cc);
  // Councils abroad run local matters: housing, roads, planning — not wages or leave.
  if (level === 'city') return CITY_LAWS_ABROAD.includes(lawId);
  // Most countries set one national minimum wage (provinces set it in Canada, Japan, China and India);
  // only federations legislate employment rights region by region.
  if (lawId === 'minWage') return REGIONAL_MIN_WAGE.includes(cc) ? level === 'state' : level === 'federal';
  if (lawId === 'paidLeave' && level === 'state') return FEDERATIONS.includes(cc);
  return true;
};
const CITY_LAWS_ABROAD = ['rentControl', 'infrastructure', 'zoning'];
const US_ONLY_LAWS = ['rightToWork', 'cardCheck', 'privatePolicing', 'privateEms', 'privateFire', 'nonCompeteBan', 'publicBargaining', 'licensing'];
const REGIONAL_MIN_WAGE = ['CA', 'JP', 'CN', 'IN'];
const FEDERATIONS = ['CA', 'AU', 'DE', 'AT', 'CH', 'BE', 'IN', 'BR', 'MX', 'AR', 'NG', 'ET', 'MY', 'PK', 'RU', 'AE', 'IQ', 'BA'];

export const COMMITTEES = {
  labor: { name: 'Labor & Workforce', laws: ['minWage', 'rightToWork', 'cardCheck', 'paidLeave', 'publicBargaining', 'workplaceSafety', 'nonCompeteBan'] },
  commerce: { name: 'Commerce & Business', laws: ['businessTax', 'corporateRate', 'smallBizCredit', 'antitrust', 'licensing', 'rentControl', 'environmental', 'zoning'] },
  appropriations: { name: 'Appropriations & Revenue', laws: ['infrastructure', 'publicPay', 'stateIncomeTax'] },
  judiciary: { name: 'Judiciary & Public Safety', laws: ['cannabis'] },
};
export const committeeOf = (lawId) => Object.keys(COMMITTEES).find((k) => COMMITTEES[k].laws.includes(lawId)) ?? 'commerce';

export const CAUCUSES = {
  labor: { name: 'Labor bloc', icon: '✊' },
  business: { name: 'Business bloc', icon: '💼' },
};

export const POSTS = {
  chair: { title: 'Committee Chair', pay: 0.08, push: 0.03, minTerms: 2, majority: true },
  whip: { title: 'Whip', pay: 0.1, push: 0.03, minTerms: 2, majority: false },
  majority: { title: 'Majority Leader', pay: 0.2, push: 0.05, minTerms: 3, majority: true },
  presiding: { title: 'Presiding Officer', pay: 0.3, push: 0.07, minTerms: 4, majority: true },
};

/**
 * Staff roles. `kind` is what the role does for you: chief (runs the office — one more
 * legislative action), policy (your bills draw votes), press (approval and recognition),
 * constituency (approval at home), field (presence in the district), admin (your diary and
 * your stress). Offices differ in which roles they have and how many (OFFICE_STAFF).
 */
export const STAFF_ROLES = {
  chiefOfStaff: { title: 'Chief of Staff', kind: 'chief', desc: 'Runs the office: one more legislative action a year.' },
  legislativeDirector: { title: 'Legislative Director', kind: 'policy', desc: 'Leads policy: your bills draw more votes.' },
  legislativeAssistant: { title: 'Legislative Assistant', kind: 'policy', desc: 'Covers a policy area: more votes, less with each extra.' },
  researcher: { title: 'Policy Researcher', kind: 'policy', desc: 'Briefings and amendments: more votes.' },
  councilAide: { title: 'Council Aide', kind: 'policy', desc: 'Drafts your motions and reads the agenda.' },
  communications: { title: 'Communications Director', kind: 'press', desc: 'Strategy and message: approval and recognition.' },
  pressSecretary: { title: 'Press Secretary', kind: 'press', desc: 'Handles the reporters: recognition.' },
  caseworker: { title: 'Caseworker', kind: 'constituency', desc: 'Solves voters\' problems with agencies: approval at home.' },
  legislativeCorrespondent: { title: 'Legislative Correspondent', kind: 'constituency', desc: 'Answers the mail: approval.' },
  constituentLiaison: { title: 'Constituent Services Liaison', kind: 'constituency', desc: 'Potholes and permits: approval.' },
  districtDirector: { title: 'District Director', kind: 'field', desc: 'Runs the home offices: approval and recognition at home.' },
  fieldRep: { title: 'Field Representative', kind: 'field', desc: 'Shows up for you around the district.' },
  scheduler: { title: 'Scheduler', kind: 'admin', desc: 'Guards your diary: less stress.' },
  staffAssistant: { title: 'Staff Assistant', kind: 'admin', desc: 'Front desk and tours: less stress.' },
  parliamentaryAssistant: { title: 'Parliamentary Assistant', kind: 'admin', desc: 'Correspondence and diary: less stress.' },
  // Leadership offices: the chair's committee staff, the leader's floor team, the presiding officer's own office.
  committeeCounsel: { title: 'Committee Counsel', kind: 'policy', desc: 'Runs your committee\'s hearings and markups: more votes.' },
  floorAssistant: { title: 'Floor Assistant', kind: 'policy', desc: 'Counts votes and manages the floor: more votes.' },
  deputyChief: { title: 'Deputy Chief of Staff', kind: 'admin', desc: 'Runs the office day to day: less stress.' },
  parliamentarian: { title: 'Procedural Adviser', kind: 'policy', desc: 'Knows the rules of the house: more votes.' },
};
/** Extra positions (and budget) a leadership post brings: [role, how many]. */
export const POST_STAFF = {
  chair: [['committeeCounsel', 2]],
  whip: [['floorAssistant', 2]],
  majority: [['deputyChief', 1], ['floorAssistant', 3], ['communications', 1]],
  presiding: [['deputyChief', 1], ['parliamentarian', 2], ['communications', 1], ['scheduler', 1]],
};
/** Which positions each kind of office has: [role, how many]. */
export const OFFICE_STAFF = {
  usFederal: [['chiefOfStaff', 1], ['legislativeDirector', 1], ['legislativeAssistant', 5], ['communications', 1], ['pressSecretary', 1], ['scheduler', 1], ['districtDirector', 1], ['caseworker', 4], ['fieldRep', 3], ['legislativeCorrespondent', 2], ['staffAssistant', 2]],
  usState: [['chiefOfStaff', 1], ['legislativeDirector', 1], ['legislativeAssistant', 1], ['communications', 1], ['caseworker', 2], ['scheduler', 1]],
  council: [['councilAide', 1], ['constituentLiaison', 1]],
  parliament: [['chiefOfStaff', 1], ['legislativeDirector', 1], ['researcher', 3], ['communications', 1], ['caseworker', 4], ['parliamentaryAssistant', 2], ['scheduler', 1]],
  provincial: [['chiefOfStaff', 1], ['researcher', 1], ['communications', 1], ['caseworker', 2]],
};
export function staffPlan(seat) {
  const base = basePlan(seat);
  const extra = POST_STAFF[seat?.post] ?? [];
  if (!extra.length) return base;
  const plan = base.map(([r, n]) => [r, n]);
  for (const [role, n] of extra) {
    const row = plan.find(([r]) => r === role);
    if (row) row[1] += n;
    else plan.push([role, n]);
  }
  return plan;
}
function basePlan(seat) {
  const kind = seat?.bodyId?.split(':')[0] ?? '';
  if (kind === 'council') return OFFICE_STAFF.council;
  if (kind === 'house' || kind === 'senate') return OFFICE_STAFF.usState;
  if (kind === 'usHouse' || kind === 'usSenate') return OFFICE_STAFF.usFederal;
  if (kind.startsWith('prov_')) return OFFICE_STAFF.provincial;
  return OFFICE_STAFF.parliament;
}
const kindOf = (s) => STAFF_ROLES[s.role]?.kind;
/** A kind's contribution, each extra person worth less than the last. */
const diminishing = (list, value) => list.map(value).sort((a, b) => b - a).reduce((sum, v, i) => sum + v * [1, 0.6, 0.4, 0.3, 0.2][Math.min(4, i)], 0);
export const SPONSOR_PER_YEAR = 2;

/* ------------------------------------------------------------------ */
/* Bodies                                                              */
/* ------------------------------------------------------------------ */

export function legRng(state) {
  state.legislature ??= { seed: 11, bodies: {}, seat: null };
  state.legislature.seed = ((state.legislature.seed ?? 11) * 22695477 + 1) >>> 0;
  return new Random(state.legislature.seed);
}
const personName = (rng) => {
  const n = randomName(rng, rng.pick(['male', 'female']));
  return `${n.firstName} ${n.lastName}`;
};
const homeState = (state) => (REGIONS[state.character.regionId] ?? REGIONS.midcity).state;
export const whereFor = (state, level) => (level === 'city' ? state.character.regionId : level === 'state' ? homeState(state) : state.character.countryId ?? 'US');
export const bodyId = (kind, where) => `${kind}:${where}`;

/**
 * One-party states: every legislature is a people's congress. Deputies are returned unopposed
 * from the Party's list; the Party's proposals pass all but unanimously; the executive is a cadre
 * the Party appoints and moves on.
 */
const oneParty = (state) => Boolean(regimeOf(state.character.countryId ?? 'US').party);
const CONGRESS_NAMES = { CN: 'Municipal People\'s Congress', VN: 'People\'s Council', KP: 'People\'s Assembly' };
/** Laws a one-party state doesn't legislate on (no right-to-work fights, private prisons or cannabis). */
const NOT_IN_PARTY_STATES = ['rightToWork', 'cardCheck', 'privatePrisons', 'privatePolicing', 'privateEms', 'privateFire', 'cannabis', 'publicBargaining', 'rentControl', 'nonCompeteBan'];
const PARTY_BACKGROUNDS = ['Party official', 'State-enterprise manager', 'Factory director', 'Army officer', 'Model worker', 'Teacher', 'Physician', 'Village Party secretary', 'Engineer', 'Scientist', 'Farmer', 'Trade-union cadre'];
function partyBody(state, body) {
  if (!oneParty(state)) { delete body.oneParty; return; }
  body.oneParty = true;
  const cc = state.character.countryId;
  if (body.kind === 'council' && CONGRESS_NAMES[cc] && !body.name.endsWith(CONGRESS_NAMES[cc])) body.name = `${body.name.replace(/ City Council$/, '')} ${CONGRESS_NAMES[cc]}`;
  for (const m of body.members ?? []) if (m.background && !PARTY_BACKGROUNDS.includes(m.background) && m.background !== 'You') m.background = PARTY_BACKGROUNDS[m.name.length % PARTY_BACKGROUNDS.length];
}

function laborShareFor(state, kind, where) {
  if (kind === 'council') return REGIONS[where]?.size === 'small' || ['rural', 'smalltown'].includes(where) ? 0.42 : 0.6;
  if (kind === 'house' || kind === 'senate') return STATES[where]?.rightToWork ? 0.38 : 0.58;
  return 0.49;
}

function pickLeaders(body, rng) {
  const laborMajority = body.labor * 2 > body.seats;
  const keep = (l, caucus) => (l && l.caucus === caucus ? l : { name: personName(rng), caucus });
  body.leaders = {
    presiding: keep(body.leaders?.presiding, laborMajority ? 'labor' : 'business'),
    majority: keep(body.leaders?.majority, laborMajority ? 'labor' : 'business'),
    minority: keep(body.leaders?.minority, laborMajority ? 'business' : 'labor'),
  };
  syncMembers(body, rng);
  allocateSeats(body);
  assignMemberParties(body);
  // Committee chairs come from the majority caucus.
  const majority = laborMajority ? 'labor' : 'business';
  body.chairs ??= {};
  for (const id of Object.keys(COMMITTEES)) {
    const cur = body.chairs[id];
    if (cur?.you) continue;
    if (!cur || cur.caucus !== majority) {
      const pick = (body.members ?? []).filter((m) => m.caucus === majority && !Object.values(body.chairs).some((c) => c?.name === m.name)).sort((a, b) => b.terms - a.terms)[0];
      body.chairs[id] = pick ? { name: pick.name, caucus: majority } : { name: personName(rng), caucus: majority };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Member profiles                                                     */
/* ------------------------------------------------------------------ */

export const BACKGROUNDS = ['Attorney', 'Small-business owner', 'Public-school teacher', 'Union electrician', 'Registered nurse', 'Farmer', 'Retired police officer', 'Army veteran', 'Physician', 'Real estate developer', 'Nonprofit director', 'Accountant', 'Firefighter', 'Pastor', 'Tech executive', 'Community organizer', 'Former city council aide', 'Restaurant owner', 'Professor', 'Banker'];
/** How firmly a member holds the caucus line: moderates cross over; hardliners never do. */
export const leanLabel = (m) => (Math.abs(m.lean) >= 75 ? 'Hardliner' : Math.abs(m.lean) >= 40 ? 'Firm' : 'Moderate');
// Members champion the issues of their day, not history's statutes (those are yours to raise).
const PROFILE_LAWS = Object.keys(LAWS).filter((id) => !LAWS[id].statute);

/** Fill in a member's profile (new members, and older saves). Never leaves undefined fields. */
function fillProfile(m, rng, body) {
  m.id ??= rng.id('leg_');
  m.age ??= rng.int(32, 74);
  m.background ??= rng.pick(BACKGROUNDS);
  if (m.lean == null) m.lean = (m.caucus === 'labor' ? -1 : 1) * rng.int(15, 100);
  // A pet issue that exists where they sit (no right-to-work crusaders in the Commons).
  if (m.focus == null || (body.where && !lawHere(m.focus, body.level, body.where))) {
    const here = PROFILE_LAWS.filter((id) => LAWS[id].levels.includes(body.level) && (!body.where || lawHere(id, body.level, body.where)));
    m.focus = rng.pick(here.length ? here : PROFILE_LAWS.filter((id) => LAWS[id].levels.includes(body.level)));
  }
  m.committee ??= rng.pick(Object.keys(COMMITTEES));
  m.rel ??= 50;
  m.votes ??= [];
  m.sponsored ??= [];
  return m;
}

/** A district label that fits the body. */
export const districtLabel = (body, m) => (body.kind === 'council' ? `Ward ${m.district}` : body.kind === 'usSenate' || body.kind === 'senate' ? `${body.kind === 'usSenate' ? 'Seat' : 'District'} ${m.district}` : `District ${m.district}`);

/** How a named member votes on a bill: the caucus line, except moderates sometimes cross over (or follow their pet issue). */
function memberVote(m, bill, rng, body = null) {
  if (m.you) return null;
  if (body?.oneParty) return rng.chance(0.98);
  const labor = favorsLabor(bill.lawId, bill.direction);
  const withCaucus = (m.caucus === 'labor') === labor;
  const firmness = Math.abs(m.lean) / 100;
  let p = withCaucus ? 0.75 + 0.24 * firmness : 0.3 - 0.29 * firmness;
  if (m.focus === bill.lawId) p = withCaucus ? 0.99 : p * 0.5;
  if (bill.sponsor === 'you') p = clamp(p + (m.rel - 50) / 250 + (bill.pledges?.includes(m.id) ? 0.4 : 0), 0.01, 0.99);
  return rng.chance(p);
}

/** Members you can name: everyone on a council, the senior members of a bigger chamber. */
export const ROSTER_SIZE = (body) => Math.min(body.seats, 15);
/**
 * Someone you put in an appointed chamber (a life peer the sovereign creates): a named member who
 * remembers who sent them. Returns the member, or null if the chamber isn't in this life yet.
 */
export function seatAppointee(state, kind, where, person, { rng, title, caucus }) {
  const body = state.legislature?.bodies?.[bodyId(kind, where)];
  if (!body) return null;
  const m = fillProfile({ name: title, caucus: caucus ?? (rng.chance(0.5) ? 'labor' : 'business'), district: 0, terms: 1, keep: true, personId: person.id, rel: Math.min(100, (person.relationship ?? 60) + 15), background: 'Appointed by the sovereign' }, rng, body);
  body.members.push(m);
  return m;
}
function syncMembers(body, rng) {
  const n = ROSTER_SIZE(body);
  const laborSeats = Math.round(n * body.labor / body.seats);
  body.members ??= [];
  // Leaders are members too.
  for (const l of Object.values(body.leaders)) if (l && !body.members.some((m) => m.name === l.name)) body.members.push({ name: l.name, caucus: l.caucus, district: 0, terms: rng.int(3, 8), ...(l.you ? { you: true } : {}) });
  // Elections: some members retire or lose; the blocs follow the chamber's makeup.
  let labor = body.members.filter((m) => m.caucus === 'labor').length;
  let biz = body.members.length - labor;
  while (body.members.length > n) {
    const caucus = labor > laborSeats ? 'labor' : 'business';
    const i = body.members.findIndex((m) => m.caucus === caucus && !m.you && !m.keep && !Object.values(body.leaders).some((l) => l?.name === m.name));
    if (i < 0) break;
    body.members.splice(i, 1);
    if (caucus === 'labor') labor -= 1; else biz -= 1;
  }
  while (body.members.length < n) {
    const caucus = labor < laborSeats ? 'labor' : 'business';
    body.members.push({ name: personName(rng), caucus, district: 0, terms: rng.int(1, 6) });
    if (caucus === 'labor') labor += 1; else biz += 1;
  }
  body.members.forEach((m, i) => { m.district = m.district || i + 1; fillProfile(m, rng, body); });
}

function newBody(state, kind, where, rng) {
  const d = BODY_DEFS[kind];
  const seats = d.seats(where);
  const body = {
    id: bodyId(kind, where), kind, level: d.level, where, name: d.name(where), seats,
    labor: Math.round(seats * clamp(laborShareFor(state, kind, where) + rng.float(-0.06, 0.06), 0.2, 0.8)),
    staffCount: d.staffCount, nextElection: d.appointed ? null : rng.int(1, electionCycle(d)), bills: [], history: [],
    executive: { name: personName(rng), caucus: rng.chance(laborShareFor(state, kind, where)) ? 'labor' : 'business' },
  };
  holdDominance(state, body, rng);
  pickLeaders(body, rng);
  return body;
}

/** The legislatures over where you live (made on first sight). */
export function ensureBodies(state) {
  state.legislature ??= { seed: 11, bodies: {}, seat: null };
  ensureLaws(state);
  const out = [];
  for (const level of LEVELS) {
    const where = whereFor(state, level);
    for (const kind of chambersFor(level, where)) {
      const id = bodyId(kind, where);
      if (!state.legislature.bodies[id]) state.legislature.bodies[id] = newBody(state, kind, where, legRng(state));
      // Older saves: name the members and committee chairs.
      const b = state.legislature.bodies[id];
      const want = seatsInYear(kind, eraYear());
      if (want && b.seats !== want) { b.labor = Math.round((b.labor * want) / b.seats); b.seats = want; b.parties = null; }
      b.modernName ??= b.name;
      b.name = periodChamber(b.modernName, BODY_DEFS[kind]?.country ?? (level === 'federal' ? 'US' : null), kind.startsWith('upper_') || kind === 'usSenate' ? 'upper' : kind.startsWith('lower_') || kind === 'usHouse' ? 'lower' : null);
      partyBody(state, b);
      if (!b.members) pickLeaders(b, legRng(state));
      else if (!b.parties || b.system !== partySystem(bodyCountry(b), undefined, b.level === 'city' ? b.where : null).system) { allocateSeats(b); assignMemberParties(b); }
      else if (b.members.some((m) => !m.id)) { const r = legRng(state); for (const m of b.members) fillProfile(m, r, b); }
      out.push(state.legislature.bodies[id]);
    }
  }
  // The executive is shared by the chambers of one legislature.
  for (const level of LEVELS) {
    const [a, b] = chambersFor(level, whereFor(state, level)).map((k) => state.legislature.bodies[bodyId(k, whereFor(state, level))]);
    if (a && b) b.executive = a.executive;
  }
  return out;
}

/**
 * Who runs the government at a level where you live: { name, caucus, title, you, since }.
 * Levels: 'city', 'state', 'federal' (or 'national').
 */
export function executiveOf(state, level) {
  const lv = level === 'national' ? 'federal' : level;
  const where = whereFor(state, lv);
  const kind = chambersFor(lv, where)[0];
  const body = state.legislature?.bodies?.[bodyId(kind, where)];
  const title = BODY_DEFS[kind]?.executive ?? (lv === 'city' ? 'Mayor' : lv === 'state' ? 'Governor' : 'President');
  if (executiveIsYou(state, lv, where)) return { name: `${state.character.firstName} ${state.character.lastName}`, caucus: state.legislature?.seat?.caucus ?? state.civic?.party?.bloc ?? body?.executive?.caucus ?? 'labor', title, you: true, since: state.politics.office.startAge };
  return body?.executive ? { ...body.executive, title } : null;
}
/** Does the executive's party hold the (first chamber of the) legislature at this level? */
export function unifiedGovernment(state, level) {
  const lv = level === 'national' ? 'federal' : level;
  const where = whereFor(state, lv);
  const bodies = chambersFor(lv, where).map((k) => state.legislature?.bodies?.[bodyId(k, where)]).filter(Boolean);
  const exec = executiveOf(state, lv);
  if (!bodies.length || !exec) return true;
  return bodies.every((b) => (b.labor * 2 > b.seats) === (exec.caucus === 'labor'));
}

/** Read-only for views. */
export function bodiesHere(state) {
  return LEVELS.flatMap((level) => chambersFor(level, whereFor(state, level)).map((k) => state.legislature?.bodies?.[bodyId(k, whereFor(state, level))]).filter(Boolean));
}
export const mySeat = (state) => state.legislature?.seat ?? null;
/** Seniority in terms: your office's, or (for a peer, who has no term) four years a term. */
export const seniority = (state) => {
  const seat = mySeat(state);
  if (seat?.peer) return 1 + Math.floor((state.character.age - (seat.since ?? state.character.age)) / 4);
  return state.politics.office?.terms ?? 1;
};
/**
 * Seniority a leadership post takes in your chamber. Where members are term-limited, leaders
 * come from those in their later terms: the bar scales to the limit, so it is always reachable
 * (with a two-term limit, a chair in the first term and the presiding officer in the second).
 */
export function postMinTerms(state, post) {
  const P = POSTS[post];
  const id = state.politics.office?.id;
  const limit = (OFFICES[id] ?? NATIONAL_OFFICES[id])?.termLimit;
  if (!P || !limit || mySeat(state)?.peer) return P?.minTerms ?? 1;
  return Math.max(1, Math.min(P.minTerms, Math.ceil((P.minTerms * limit) / 4), limit));
}
export const myBody = (state) => (mySeat(state) ? state.legislature.bodies[state.legislature.seat.bodyId] ?? null : null);
export const inMajority = (state) => {
  const s = mySeat(state);
  const b = myBody(state);
  return Boolean(s && b && ((s.caucus === 'labor') === (b.labor * 2 > b.seats)));
};

/** What the executive above a body is: you (as mayor or governor), or an NPC. */
/** The level an executive office governs, in the legislature's terms ('city', 'state', 'federal'). */
export function execLevel(officeId) {
  if (!officeId) return null;
  if (officeId === 'mayor') return 'city';
  if (officeId === 'governor') return 'state';
  if (officeId === 'president') return 'federal';
  for (const L of Object.values(LEGISLATURES)) {
    if (L.execOffice === officeId) return 'federal';
    if (L.prov?.execOffice === officeId) return 'state';
  }
  return null;
}

export function executiveIsYou(state, level, where = whereFor(state, level)) {
  const o = state.politics?.office?.id;
  const def = BODY_DEFS[chambersFor(level, where)[0]];
  if (def?.country) return Boolean(o && o === def.execOffice);
  return (level === 'city' && o === 'mayor') || (level === 'state' && o === 'governor') || (level === 'federal' && o === 'president');
}

/* ------------------------------------------------------------------ */
/* Votes                                                               */
/* ------------------------------------------------------------------ */

/** Lobbying pressure behind a bill, as a share of seats it moves (positive: toward yes). */
function pressure(state, bill, level, where) {
  const labor = favorsLabor(bill.lawId, bill.direction);
  // Organized labor: the clout of the state's unions.
  const st = level === 'federal' ? null : level === 'state' ? where : (REGIONS[where]?.state ?? homeState(state));
  const unions = st ? unionsInState(state, st) : unionsInState(state);
  const clout = unions.length ? unions.reduce((s, u) => s + u.clout * u.members, 0) / Math.max(1, unions.reduce((s, u) => s + u.members, 0)) : 25;
  let push = (labor ? 1 : -1) * (clout - 25) / 900;
  // Money and campaigns you put behind or against it.
  push += bill.push ?? 0;
  return clamp(push, -0.25, 0.25);
}

function floorVote(body, bill, push, rng) {
  // A people's congress: the Party's bills pass with a handful of abstentions.
  if (body.oneParty) { const no = rng.int(0, Math.ceil(body.seats * 0.03)); return { yes: body.seats - no, no }; }
  const labor = favorsLabor(bill.lawId, bill.direction);
  const pLabor = labor ? 0.92 : 0.1;
  const pBiz = labor ? 0.12 : 0.9;
  const yes = Math.round(clamp(body.labor * pLabor + (body.seats - body.labor) * pBiz + body.seats * (push + rng.float(-0.04, 0.04)), 0, body.seats));
  return { yes, no: body.seats - yes };
}

/** Each chamber in turn, then the executive. Returns the outcome text; enacts on success. */
function runBill(ctx, bill, rng, { from = 0, myVote = null } = {}) {
  const { state } = ctx;
  const kinds = chambersFor(bill.level, bill.where);
  const bodies = kinds.map((k) => state.legislature.bodies[bodyId(k, bill.where)]);
  const seat = mySeat(state);
  for (let i = from; i < bodies.length; i++) {
    const body = bodies[i];
    const resumed = i === from && myVote !== null && bill.tally;
    let v;
    if (resumed) v = { ...bill.tally };
    else {
      const majorityLabor = body.labor * 2 > body.seats;
      const againstMajority = favorsLabor(bill.lawId, bill.direction) !== majorityLabor;
      const push = pressure(state, bill, bill.level, bill.where);
      // Committee: the majority's chair buries most bills the majority doesn't want.
      const youChair = seat?.bodyId === body.id && seat.post === 'chair' && seat.committee === committeeOf(bill.lawId);
      if (youChair) {
        if (bill.sponsor !== 'you' && (seat.caucus === 'labor') !== favorsLabor(bill.lawId, bill.direction)) return finish(ctx, bill, 'dead', `buried in your ${COMMITTEES[seat.committee].name} committee`);
      } else if (againstMajority && push < 0.06 && rng.chance(0.55)) return finish(ctx, bill, 'dead', `died in committee in the ${body.name}`);
      v = floorVote(body, bill, push, rng);
    }
    // Your vote, in your own chamber: in a close one it decides.
    if (!resumed && seat?.bodyId === body.id && Math.abs(v.yes - v.no) <= 2 && body.seats >= 9) {
      bill.stage = 'floor';
      bill.chamber = i;
      bill.tally = v;
      ctx.prompt({
        type: 'legislature.vote', icon: '🗳️', title: 'A Close Vote',
        text: `${LAWS[bill.lawId].icon} ${billTitle(bill)} is tied up on the floor of the ${body.name}: ${v.yes}–${v.no}. Your vote decides it.`,
        options: [{ id: 'yes', label: '✅ Vote yes' }, { id: 'no', label: '❌ Vote no' }],
        data: { id: bill.id },
      });
      return null;
    }
    if (seat?.bodyId === body.id && myVote !== null) {
      v.yes += myVote ? 1 : -1;
      v.no += myVote ? -1 : 1;
    }
    bill.yes = v.yes;
    bill.floorIn = body.id;
    // The named members' votes go on their records.
    for (const m of body.members ?? []) {
      const vote = memberVote(m, bill, rng, body);
      if (vote === null) continue;
      m.votes = [...(m.votes ?? []).slice(-7), { age: state.character.age, lawId: bill.lawId, title: billTitle(bill), vote: vote ? 'yes' : 'no' }];
      if (bill.sponsor === 'you') m.rel = Math.round(clamp((m.rel ?? 50) + (vote ? 2 : -1), 0, 100));
    }
    bill.no = v.no;
    if (v.yes * 2 <= body.seats) {
      // A revising chamber can only hold a bill up: it becomes law a year later regardless.
      const revising = i > 0 && BODY_DEFS[body.kind]?.revising;
      if (revising && LAWS[bill.lawId]) {
        bill.stage = 'delayed';
        bill.dueAge = state.character.age + 1;
        bill.outcome = `rejected by the ${body.name} ${v.yes}–${v.no}; it becomes law next year under ${revising}`;
        if (bill.sponsor === 'you') ctx.log(`The ${body.name} rejected your bill (${billTitle(bill)}). Under ${revising} it passes next year anyway.`, '⏳', 'warn');
        return bill.outcome;
      }
      return finish(ctx, bill, 'dead', `failed in the ${body.name} ${v.yes}–${v.no}`);
    }
    myVote = null;
  }
  // Parliamentary governments come from the majority: what passes is law.
  if (BODY_DEFS[kinds[0]].veto === false) return assentIsYours(state, bill.level, BODY_DEFS[kinds[0]].country) ? awaitAssent(state, bill) : finish(ctx, bill, 'law', 'passed into law');
  // The executive signs or vetoes.
  if (executiveIsYou(state, bill.level, bill.where)) {
    bill.stage = 'desk';
    ctx.prompt({
      type: 'legislature.sign', icon: '✍️', title: 'On Your Desk',
      text: `${LAWS[bill.lawId].icon} ${billTitle(bill)} passed ${bill.yes}–${bill.no}. Sign it into law or veto it?`,
      options: [{ id: 'sign', label: '✍️ Sign it' }, { id: 'veto', label: '🚫 Veto it' }],
      data: { id: bill.id },
    });
    return null;
  }
  const exec = bodies[0].executive;
  if (exec && exec.caucus !== (favorsLabor(bill.lawId, bill.direction) ? 'labor' : 'business') && rng.chance(0.7)) {
    // An override takes two-thirds of every chamber.
    const override = bodies.every((b) => floorVote(b, bill, pressure(state, bill, bill.level, bill.where), rng).yes * 3 >= b.seats * 2);
    if (!override) return finish(ctx, bill, 'dead', `vetoed by the ${BODY_DEFS[kinds[0]].executive.toLowerCase()}`);
  }
  return finish(ctx, bill, 'law', 'signed into law');
}

/** Your vote (or signature) on the record: your platform's credibility, and your voters' reaction. */
function onTheRecord(state, bill, yes) {
  const side = (favorsLabor(bill.lawId, bill.direction) ? -1 : 1) * (yes ? 1 : -1);
  recordVote(state, bill.lawId, side);
  const o = state.politics.office;
  if (o) o.approval = Math.round(clamp(o.approval + voteReaction(state, o.id, LAW_ISSUE[bill.lawId], side), 0, 100));
}

/**
 * How a bill would fare if it came to the floor today: each chamber's likely yes and no, party by
 * party (a party votes with its side, a few cross over; independents split), and whether the
 * executive would sign it. Read-only: for the screens.
 */
export function projectBill(state, level, where, lawId, direction) {
  const labor = favorsLabor(lawId, direction);
  const chambers = chambersFor(level, where).map((k) => state.legislature?.bodies?.[bodyId(k, where)]).filter(Boolean);
  if (!chambers.length) return null;
  const rows = chambers.map((body) => {
    let yes = 0;
    const byParty = [];
    for (const p of body.parties ?? [{ id: 'labor', seats: body.labor }, { id: 'business', seats: body.seats - body.labor }]) {
      const info = p.id === 'labor' || p.id === 'business' ? { bloc: p.id, short: p.id } : partyInfo(body, p.id);
      const share = body.oneParty || body.system === 'one' ? 0.99 : p.id === 'nonparty' ? 0.5 : (info.bloc === 'labor') === labor ? 0.93 : 0.07;
      const y = Math.round(p.seats * share);
      yes += y;
      byParty.push({ id: p.id, short: info.short, yes: y, no: p.seats - y });
    }
    return { name: body.name, yes, no: body.seats - yes, passes: yes * 2 > body.seats, byParty, body };
  });
  const passes = rows.every((r) => r.passes);
  const exec = chambers[0].executive;
  const veto = BODY_DEFS[chambers[0].kind]?.veto !== false && exec && !exec.you && !chambers[0].oneParty && (exec.caucus === 'labor') !== labor;
  const override = rows.every((r) => r.yes * 3 >= r.body.seats * 2);
  return { rows, passes, vetoed: passes && veto && !override, short: Math.max(0, ...rows.map((r) => Math.floor(r.body.seats / 2) + 1 - r.yes)) };
}

export const billTitle = (bill) => {
  const law = LAWS[bill.lawId];
  if (law.kind === 'flag') return `${bill.value ? 'Enact' : 'Repeal'} ${law.name.toLowerCase()}`;
  return `${law.name}: ${describeValue(bill.lawId, bill.value)}`;
};

/** The majority's laws passed this session, gathered while the session runs (null outside it). */
let sessionLaws = null;
/**
 * One line for a session's laws: the real chamber and procedure. A national parliament's is news
 * for everyone; a state's or a council's only for someone with a job, a business or a home at stake.
 * Nothing is told for a chamber that didn't yet sit (no Diet before 1890, no Bundestag before 1949).
 */
function flushSession(ctx, level, where, origin, laws, rng) {
  const { state } = ctx;
  if (!laws.length) return;
  const cc = level === 'federal' ? where ?? 'US' : BODY_DEFS[origin.kind]?.country ?? (level === 'city' ? REGIONS[where]?.country : STATES[where]?.country) ?? 'US';
  const y = eraYear();
  if (BODY_DEFS[origin.kind]?.country && level !== 'city' && chamberNameAt(cc, level === 'federal' ? 'lower' : 'prov', origin.modernName ?? origin.name, y) === null) return;
  const stake = state.career?.job || state.business?.current || state.housing?.properties?.length || state.housing?.rental;
  if (level !== 'federal' && !stake) return;
  ctx.log(`🏛️ ${sessionLine(cc, level, origin.name, laws, y, rng)}`, '🏛️');
}

export { finish as finishBill };
function finish(ctx, bill, stage, outcome) {
  const { state } = ctx;
  bill.stage = stage;
  bill.outcome = outcome;
  const body = state.legislature.bodies[bodyId(chambersFor(bill.level, bill.where)[0], bill.where)];
  const age = state.character.age;
  if (stage === 'law') {
    enact(state, { level: bill.level, where: bill.where === 'US' ? null : bill.where, lawId: bill.lawId, value: bill.value, sponsor: bill.sponsor, age });
    body.history = [...body.history.slice(-9), { age, text: `${billTitle(bill)} — ${outcome}${bill.sponsor === 'you' ? ' (your bill)' : ''}` }];
    const law = LAWS[bill.lawId];
    // The majority's own bills are told once a session, chamber by chamber (flushSession); yours and the ones you lobbied on, now.
    if (sessionLaws && bill.sponsor !== 'you' && bill.sponsor !== 'lobby') sessionLaws.push(billTitle(bill));
    else ctx.log(`${law.icon} ${vary(state, 'legislature.law', NEW_LAW, { kind: lawKind(state, bill.level), title: billTitle(bill) })}${bill.sponsor === 'you' ? ' Your bill!' : ''}`, '🏛️', bill.sponsor === 'you' ? 'good' : undefined);
    if (bill.sponsor === 'you') {
      state.politics.recognition = Math.min(100, state.politics.recognition + 5);
      if (state.politics.office) state.politics.office.approval = Math.min(100, state.politics.office.approval + 3);
    }
  } else if (bill.sponsor === 'you') ctx.log(`Your bill (${billTitle(bill)}) ${outcome}.`, '📜', 'warn');
  if (bill.sponsor === 'lobby') ctx.log(`The bill you lobbied on (${billTitle(bill)}) ${outcome}.`, '💼');
  return outcome;
}

/* ------------------------------------------------------------------ */
/* The session                                                         */
/* ------------------------------------------------------------------ */

function newBill(state, rng, level, where, lawId, direction, sponsor, push = 0) {
  let current = levelValue(state, lawId, level, where === 'US' ? null : where);
  // A city that never set its own minimum wage starts from the one in force there.
  if ((current === null || current === undefined) && LAWS[lawId].kind === 'number') {
    const inForce = level === 'city' ? lawValue(state, lawId, REGIONS[where]?.state, where) : null;
    current = typeof inForce === 'number' ? inForce : LAWS[lawId].min;
  }
  const value = proposedValue(lawId, current, direction);
  if (value === null || value === undefined) return null;
  return { id: rng.id('bill_'), level, where, lawId, direction, value, sponsor, stage: 'introduced', push };
}

/** A chamber's name in the year being played (the Reichstag before the Bundestag). */
const OLD_CHAMBERS = {
  Bundestag: [['Reichstag', 1949]], Bundesrat: [['Bundesrat of the Reich', 1919], ['Reichsrat', 1949]],
  'Lok Sabha': [['Central Legislative Assembly', 1952]], 'Rajya Sabha': [['Council of State', 1952]],
  'House of Councillors': [['House of Peers', 1947]], 'Camera dei Deputati': [['Camera dei Deputati del Regno', 1946]],
};
export function periodChamber(name, cc = null, side = null) {
  const y = eraYear();
  if (y >= PRESENT || typeof name !== 'string') return name;
  // The country's own table first (Japan's House of Peers, France's Corps législatif); a chamber that didn't sit keeps its modern name here.
  if (cc && side) { const old = chamberNameAt(cc, side, name, y); if (old !== name) return old ?? name; }
  return OLD_CHAMBERS[name]?.find(([, until]) => y < until)?.[0] ?? name;
}
/** When each law first came up anywhere (no minimum-wage bills in 1820). */
/** Some laws came to a level of government later than the idea: cities' own minimum wages (the 1994 living-wage ordinances, then
 * the 2010s), a national minimum wage (1938), cities' paid sick leave (2006), state paid family leave (2002). */
export const LAW_LEVEL_FROM = { minWage: { city: 1994, federal: 1938 }, paidLeave: { city: 2006, state: 2002 }, rentControl: { state: 1919 } };
export const LAW_FROM = {
  minWage: 1912, rightToWork: 1944, cardCheck: 1935, paidLeave: 1990, businessTax: 1900, corporateRate: 1909, smallBizCredit: 1953, licensing: 1890,
  antitrust: 1890, rentControl: 1915, stateIncomeTax: 1911, cannabis: 1970, nonCompeteBan: 2000, publicBargaining: 1958, workplaceSafety: 1910,
  environmental: 1965, zoning: 1916, incomeTax: 1913, privatePolicing: 1975, privateEms: 1970, privatePrisons: 1983, privateFire: 1975, publicPay: 1900,
};
const lawInEra = (id) => !(LAW_FROM[id] > eraYear());

/** Bills the majority brings up on its own. */
function npcBills(state, body, rng) {
  // The majority brings up the issues of its day, in its own country's time; history's statutes
  // (Prohibition, the gallows, divorce…) change only when you bring the bill.
  const cc = body.level === 'state' ? STATES[body.where]?.country ?? 'US' : body.level === 'federal' ? body.where ?? 'US' : REGIONS[body.where]?.country ?? 'US';
  const laws = Object.keys(LAWS).filter((id) => !LAWS[id].statute && lawInEra(id) && lawExistsHere(id, cc) && LAWS[id].levels.includes(body.level) && lawHere(id, body.level, body.where) && !(body.oneParty && NOT_IN_PARTY_STATES.includes(id)));
  const laborMajority = body.labor * 2 > body.seats;
  const out = [];
  for (let i = rng.int(1, 3); i > 0; i--) {
    const lawId = rng.pick(laws);
    const wantLabor = rng.chance(0.75) ? laborMajority : !laborMajority;
    const direction = (LAWS[lawId].lean === 'labor') === wantLabor ? 'up' : 'down';
    // A member of the majority (or whoever champions the issue) carries it.
    const champions = (body.members ?? []).filter((m) => !m.you && (m.focus === lawId || m.caucus === (wantLabor ? 'labor' : 'business')));
    const sponsor = champions.find((m) => m.focus === lawId) ?? (champions.length ? rng.pick(champions) : null);
    const b = newBill(state, rng, body.level, body.where, lawId, direction, sponsor?.name ?? personName(rng));
    if (b && !out.some((x) => x.lawId === lawId)) {
      out.push(b);
      if (sponsor) sponsor.sponsored = [...(sponsor.sponsored ?? []).slice(-5), { age: state.character.age, title: billTitle(b) }];
    }
  }
  return out;
}

/** One-party systems: the national legislature keeps the dominant party's fixed supermajority. */
function holdDominance(state, body, rng) {
  const d = body.level === 'federal' ? dominantParty(state) ?? (oneParty(state) ? { bloc: 'labor', share: 0.97 } : null) : oneParty(state) ? { bloc: 'labor', share: 0.95 } : null;
  if (!d) return;
  const share = clamp(d.share + rng.float(-0.01, 0.01), 0.51, 0.99);
  body.labor = Math.round(body.seats * (d.bloc === 'labor' ? share : 1 - share));
  body.executive = { ...(body.executive ?? {}), caucus: d.bloc };
}

function electionYear(ctx, body, rng) {
  const { state } = ctx;
  if (body.oneParty) {
    // One list, one candidate a seat: the Party's nominees are returned, and a few deputies retire.
    holdDominance(state, body, rng);
    for (const m of body.members ?? []) m.terms += 1;
    body.members = (body.members ?? []).filter((m) => m.you || !rng.chance(0.15 + Math.max(0, m.terms - 3) * 0.08));
    pickLeaders(body, rng);
    body.nextElection = electionCycle(BODY_DEFS[body.kind]);
    body.history = [...body.history.slice(-9), { age: state.character.age, text: `Deputies were returned unopposed from the Party's list (turnout reported at 99%).` }];
    ballotResult(ctx, body);
    return;
  }
  const majorityLabor = body.labor * 2 > body.seats;
  electionMood(body);
  let swing = rng.float(-0.05, 0.05);
  // A bad economy punishes whoever runs things; strong unions turn out voters.
  if (state.economy?.phase === 'recession') swing += majorityLabor ? -0.04 : 0.04;
  const st = body.level === 'federal' ? null : body.level === 'state' ? body.where : REGIONS[body.where]?.state;
  const unions = st ? unionsInState(state, st) : [];
  if (unions.length) swing += (unions.reduce((s, u) => s + u.clout, 0) / unions.length - 30) / 800;
  // The organised vote: a country of pits and mills with lawful unions pulls a parliament toward
  // labour over the years (toward a level, not a ratchet).
  const organised = organisedVote(state, body.level === 'federal' ? { national: true } : { regionId: body.where && REGIONS[body.where] ? body.where : state.character.regionId });
  if (organised) swing += (0.5 + organised - body.labor / body.seats) * 0.2;
  // Your vote (and your doorknocking) for the national parliament.
  swing += ballotSwing(state, body);
  const before = body.labor;
  body.labor = Math.round(clamp(body.labor / body.seats + swing, 0.2, 0.8) * body.seats);
  holdDominance(state, body, rng);
  if ((before * 2 > body.seats) !== (body.labor * 2 > body.seats)) {
    body.history = [...body.history.slice(-9), { age: state.character.age, text: `The ${body.labor * 2 > body.seats ? 'labor' : 'business'} bloc took the majority (${Math.max(body.labor, body.seats - body.labor)}–${Math.min(body.labor, body.seats - body.labor)}).` }];
  }
  for (const m of body.members ?? []) m.terms += 1;
  body.members = (body.members ?? []).filter((m) => m.you || !rng.chance(0.18 + Math.max(0, m.terms - 6) * 0.05));
  pickLeaders(body, rng);
  // A player in leadership keeps the post only while the caucus allows.
  const seat = mySeat(state);
  if (seat?.bodyId === body.id && seat.post && POSTS[seat.post].majority && !inMajority(state)) {
    ctx.log(`Your caucus lost the majority — you lost your post as ${POSTS[seat.post].title}.`, '🏛️', 'warn');
    seat.post = null;
  }
  body.nextElection = electionCycle(BODY_DEFS[body.kind]);
  ballotResult(ctx, body);
}

/** The office whose holder is a body's executive (mayor, governor, president, premier, prime minister…). */
const execOfficeOf = (body) => BODY_DEFS[body.kind]?.execOffice ?? (body.level === 'city' ? 'mayor' : body.level === 'state' ? 'governor' : 'president');

/**
 * The executive over a legislature, every year. Where the executive is elected on its own
 * (presidents, governors, mayors) it faces the voters on its own cycle, judged on its approval —
 * the economy and the budget — and term limits; in a parliamentary system it is the majority's
 * leader, so it changes when the majority does (or when the party replaces its leader).
 * `executive.since` marks a new administration (appointees change; Government.politicalTurnover).
 */
function executiveYear(ctx, body, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const d = BODY_DEFS[body.kind];
  if (executiveIsYou(state, body.level, body.where)) {
    body.executive = { ...(body.executive ?? {}), name: `${state.character.firstName} ${state.character.lastName}`, caucus: body.executive?.you ? body.executive.caucus : (state.civic?.party?.bloc ?? state.legislature?.seat?.caucus ?? body.executive?.caucus ?? 'labor'), you: true, since: body.executive?.you ? body.executive.since : age, approval: state.politics.office.approval };
    return;
  }
  const ex = (body.executive ??= { name: personName(rng), caucus: rng.chance(0.5) ? 'labor' : 'business' });
  if (ex.you) Object.assign(ex, { name: personName(rng), you: false, since: age, terms: 1, approval: 55 });
  ex.since ??= age - rng.int(0, 3);
  ex.terms ??= 1;
  ex.approval ??= rng.int(42, 60);
  const health = state.gov?.budgets?.[`${body.level === 'federal' ? 'national' : body.level}:${body.where}`]?.health ?? 60;
  const economy = { recession: -6, recovery: -1, expansion: 1, peak: 2 }[state.economy?.phase] ?? 0;
  ex.approval = Math.round(clamp(ex.approval + (50 - ex.approval) * 0.15 + economy + (health - 55) / 12 + rng.int(-5, 5), 5, 95));
  const change = (caucus, why) => {
    const old = ex.name;
    Object.assign(ex, { name: personName(rng), caucus, since: age, terms: 1, approval: rng.int(52, 62) });
    body.history = [...body.history.slice(-9), { age, text: `${d.executive}: ${ex.name} (${CAUCUSES[caucus].name}) replaced ${old} — ${why}.` }];
  };
  if (body.oneParty) {
    // The Party appoints the mayor (or governor, or premier) and rotates them every few years.
    ex.caucus = 'labor';
    if (age - ex.since >= 4 && rng.chance(0.3)) {
      const old = ex.name;
      Object.assign(ex, { name: personName(rng), caucus: 'labor', since: age, terms: 1, approval: rng.int(52, 62) });
      body.history = [...body.history.slice(-9), { age, text: `${d.executive}: the Party moved ${old} to another post and appointed ${ex.name}.` }];
    }
    return;
  }
  const dominant = body.level === 'federal' ? dominantParty(state) : null;
  if (d.veto === false || dominant) {
    // The majority's leader governs.
    const majority = dominant?.bloc ?? (body.labor * 2 > body.seats ? 'labor' : 'business');
    if (ex.caucus !== majority) change(majority, 'the majority changed hands');
    else if (rng.chance(ex.approval < 35 ? 0.25 : 0.05)) change(majority, 'the party chose a new leader');
    return;
  }
  const officeId = execOfficeOf(body);
  const office = OFFICES[officeId];
  if (!d.country && office) {
    // On the calendar: presidents every four years, governors mostly in the midterms, mayors in odd years.
    const y = currentYear(state);
    ex.nextElection = nextElectionYear(state, officeId, y) - y;
    if (ex.nextElection > 0) return;
    ex.nextElection = office.term;
  } else {
    ex.nextElection = (ex.nextElection ?? rng.int(1, office?.term ?? 4)) - 1;
    if (ex.nextElection > 0) return;
    ex.nextElection = office?.term ?? 4;
  }
  const limited = office?.termLimit && ex.terms >= office.termLimit;
  const hold = rng.chance(clamp(0.5 + (ex.approval - 50) / 90 + (limited ? -0.04 : 0.06), 0.12, 0.88));
  if (hold && !limited) { ex.terms += 1; return; }
  change(hold ? ex.caucus : ex.caucus === 'labor' ? 'business' : 'labor', hold ? 'term-limited; the party held the office' : 'lost the election');
}

/**
 * An appointed chamber (the House of Lords, Canada's Senate) has no elections: members
 * serve on, a few retire or die each year, and the government of the day fills the gaps
 * with its own people, so the chamber drifts slowly toward whoever has been in power.
 */
function appointmentsYear(ctx, body, rng) {
  const { state } = ctx;
  const govLabor = body.executive?.caucus === 'labor';
  const drift = Math.round(body.seats * rng.float(0, 0.012)) * (govLabor ? 1 : -1);
  body.labor = Math.round(clamp((body.labor + drift) / body.seats, 0.25, 0.75) * body.seats);
  if (rng.chance(0.2)) {
    for (const m of body.members ?? []) m.terms += 1;
    body.members = (body.members ?? []).filter((m) => m.you || !rng.chance(0.06 + Math.max(0, m.age - 80) * 0.03));
    for (const m of body.members ?? []) m.age = (m.age ?? 60) + 1;
    pickLeaders(body, rng);
  }
  if (Math.abs(drift) >= 4 && rng.chance(0.3)) body.history = [...body.history.slice(-9), { age: state.character.age, text: `New appointments: ${Math.abs(drift)} ${govLabor ? 'labor' : 'business'}-bloc members were created.` }];
}

/** Your seat: taken with the office, kept in step with it. */
function syncSeat(ctx) {
  const { state } = ctx;
  const officeId = state.politics?.office?.id;
  const kind = seatKindFor(officeId) ?? peerChamber(state);
  const seat = state.legislature.seat;
  if (!kind) {
    if (seat) {
      state.legislature.seat = null;
      // You're no longer a member: your seat goes to someone else.
      for (const b of Object.values(state.legislature.bodies)) {
        if (b.members) b.members = b.members.filter((m) => !m.you);
        for (const k of Object.keys(b.chairs ?? {})) if (b.chairs[k]?.you) delete b.chairs[k];
      }
    }
    return null;
  }
  const id = bodyId(kind, whereFor(state, BODY_DEFS[kind].level));
  if (seat?.bodyId === id) return seat;
  // You sit with your party; without one, your record and your money decide where.
  const caucus = state.civic?.party?.bloc ?? ((state.politics.laborVotes ?? 0) > 1 || state.career.job?.unionMember ? 'labor' : state.business?.current || state.business?.holdings?.length ? 'business' : (state.legislature.bodies[id]?.labor ?? 0) * 2 > (state.legislature.bodies[id]?.seats ?? 1) ? 'labor' : 'business');
  const party = state.civic?.party?.partyId ?? null;
  state.legislature.seat = { bodyId: id, caucus, party, post: null, committee: null, staff: [], record: [], since: state.character.age, ...(seatKindFor(officeId) ? {} : { peer: true }) };
  const body = state.legislature.bodies[id];
  if (body?.members) {
    body.members = body.members.filter((m) => !m.you);
    body.members.unshift(fillProfile({ name: `${state.character.firstName} ${state.character.lastName}`, caucus, ...(party ? { party } : {}), district: 1, terms: 1, you: true, age: state.character.age, background: 'You', lean: caucus === 'labor' ? -50 : 50 }, legRng(state), body));
  }
  return state.legislature.seat;
}

const staffAllowance = (seat) => BODY_DEFS[seat.bodyId.split(':')[0]]?.allowance ?? 1;
export const legActionsPerYear = (seat) => SPONSOR_PER_YEAR + (seat?.staff?.some((s) => kindOf(s) === 'chief') ? 1 : 0) + ((seat?.staff ?? []).filter((s) => kindOf(s) === 'policy').length >= 4 ? 1 : 0);

function sponsorPush(state, seat) {
  const staff = diminishing((seat.staff ?? []).filter((s) => kindOf(s) === 'policy'), (s) => s.skill / 2500);
  return (state.politics.recognition ?? 0) / 1200 + staff + (seat.post ? POSTS[seat.post].push : 0) + (inMajority(state) ? 0.02 : 0);
}

export const Legislature = {
  id: 'legislature',
  order: 33.5,

  init(state) {
    state.legislature ??= { seed: ((state.orgs?.seed ?? 11) ^ 0x1e9) >>> 0, bodies: {}, seat: null };
    ensureLaws(state);
  },

  setup(engine) {
    engine.bus.on('politics:officeChanged', ({ ctx }) => {
      ensureBodies(ctx.state);
      syncSeat(ctx);
    });
  },

  onAgeUp(ctx) {
    const { state } = ctx;
    if (state.character.age < 18) return;
    ensureBodies(state);
    const seat = syncSeat(ctx);
    const rng = legRng(state);
    // Elections and leadership.
    const national = chambersFor('federal', whereFor(state, 'federal'))[0];
    // A parliament suspended by a ruling monarch (Sovereign.js) holds no elections and passes nothing.
    const suspended = (body) => Boolean(BODY_DEFS[body.kind]?.country && body.level !== 'city' && state.world?.suspendedParliament?.[BODY_DEFS[body.kind].country]);
    for (const body of bodiesHere(state)) {
      body.suspended = suspended(body);
      if (body.suspended) continue;
      if (BODY_DEFS[body.kind]?.appointed) { body.nextElection = null; appointmentsYear(ctx, body, rng); continue; }
      if (!BODY_DEFS[body.kind]?.country) {
        // American legislatures vote on the calendar: Congress and the statehouses in even years, city councils in odd.
        const due = (currentYear(state) - (body.kind === 'council' ? 1 : 0)) % 2 === 0;
        body.nextElection = due ? 0 : 1;
      } else body.nextElection = (body.nextElection ?? electionCycle(BODY_DEFS[body.kind])) - 1;
      if (body.nextElection <= 0) electionYear(ctx, body, rng);
      // Campaign season for the national election: how will you vote?
      // (Not for a chamber that didn't sit yet, or was suspended: no Bundestag ballot in 1855.)
      else if (body.nextElection === 1 && body.id === bodyId(national, whereFor(state, 'federal'))
        && !(BODY_DEFS[body.kind]?.country && chamberNameAt(BODY_DEFS[body.kind].country, 'lower', body.modernName ?? body.name, currentYear(state)) === null)) ballotPrompt(ctx, body);
    }
    // The executives over each legislature.
    for (const level of LEVELS) {
      const where = whereFor(state, level);
      const first = chambersFor(level, where)[0];
      const body = first ? state.legislature.bodies[bodyId(first, where)] : null;
      if (!body) continue;
      executiveYear(ctx, body, rng);
      const second = chambersFor(level, where)[1];
      if (second && state.legislature.bodies[bodyId(second, where)]) state.legislature.bodies[bodyId(second, where)].executive = body.executive;
    }
    // Your office: staff pay off in approval; leadership pays a stipend on top of the salary.
    if (seat) {
      const o = state.politics.office;
      const home = diminishing(seat.staff.filter((s) => ['press', 'constituency', 'field'].includes(kindOf(s))), (s) => 0.6 + s.skill / 200);
      if (o && home) o.approval = Math.min(100, Math.round(o.approval + Math.min(5, home)));
      const press = seat.staff.filter((s) => ['press', 'field'].includes(kindOf(s))).length;
      if (press) state.politics.recognition = Math.min(100, (state.politics.recognition ?? 0) + Math.min(2, press));
      const admin = seat.staff.filter((s) => kindOf(s) === 'admin').length;
      if (admin) ctx.stat('stress', -Math.min(3, admin));
      if (seat.post && o) ctx.earn(Math.round(OFFICES[o.id].salary * POSTS[seat.post].pay), `${POSTS[seat.post].title} stipend`, { wage: true });
      // Peers are unpaid: a daily attendance allowance for the days they sit.
      if (seat.peer && !state.legal.incarceration && state.character.age < 90) ctx.earn(ctx.today(rng.int(18000, 34000)), 'Lords attendance allowance');
    }
    // The session: the year's bills (yours, lobbied ones, the majority's) go to the floor.
    for (const level of LEVELS) {
      const where = whereFor(state, level);
      const kinds = chambersFor(level, where);
      const origin = kinds.length ? state.legislature.bodies[bodyId(kinds[0], where)] : null;
      if (!origin || origin.suspended) continue;
      const pending = (origin.bills ?? []).filter((b) => b.stage === 'introduced');
      // Bills a revising chamber held up for a year pass without it.
      const due = (origin.bills ?? []).filter((b) => b.stage === 'delayed' && b.dueAge <= state.character.age);
      for (const b of due) finish(ctx, b, 'law', `passed without the ${state.legislature.bodies[bodyId(kinds.at(-1), where)]?.name ?? 'upper house'}'s consent under ${BODY_DEFS[kinds.at(-1)].revising}`);
      const bills = [...pending, ...npcBills(state, origin, rng)];
      sessionLaws = [];
      try { for (const b of bills) runBill(ctx, b, rng); } finally { const laws = sessionLaws; sessionLaws = null; flushSession(ctx, level, where, origin, laws, rng); }
      // Members go on the record on the session's biggest bill, close or not.
      if (seat && kinds.some((k) => bodyId(k, where) === seat.bodyId) && !state.prompts.some((p) => p.type === 'legislature.vote' || p.type === 'legislature.recordVote')) {
        const key = bills.find((b) => b.floorIn === seat.bodyId && b.sponsor !== 'you') ?? bills.find((b) => b.floorIn === seat.bodyId);
        if (key) {
          ctx.prompt({
            type: 'legislature.recordVote', icon: '🗳️', title: 'On the Record',
            text: `${LAWS[key.lawId].icon} ${billTitle(key)} — ${key.outcome ?? 'on the floor'} (${key.yes}–${key.no}). How do you vote?`,
            options: [{ id: 'yes', label: '✅ Yes' }, { id: 'no', label: '❌ No' }, { id: 'abstain', label: '🤐 Present (abstain)' }],
            data: { id: key.id },
          });
        }
      }
      origin.bills = [...(origin.bills ?? []).filter((b) => !bills.includes(b) && (['floor', 'desk', 'delayed'].includes(b.stage) || due.includes(b))), ...bills].slice(-10);
    }
  },

  actions: {
    /**
     * An executive's agenda: send the legislature a bill ("lawId|up" or "lawId|down"). Your
     * standing moves votes; the legislature still has to pass it, and you'll sign it.
     */
    executiveBill(ctx, arg) {
      const { state } = ctx;
      const level = execLevel(state.politics?.office?.id);
      if (!level) return ctx.toast('Only a mayor, governor, premier, president or prime minister sends bills this way.', 'warn');
      const where = whereFor(state, level);
      const [lawId, direction] = String(arg).split('|');
      if (!LAWS[lawId]?.levels.includes(level) || !lawHere(lawId, level, where)) return ctx.toast('Not something your legislature can pass.', 'warn');
      if (yearlyCount(state, 'legislature.agenda') >= 2) return ctx.toast('Two agenda bills a year.', 'warn');
      ensureBodies(state);
      const origin = state.legislature.bodies[bodyId(chambersFor(level, where)[0], where)];
      if (!origin) return undefined;
      if (origin.bills.some((b) => b.lawId === lawId && b.stage === 'introduced')) return ctx.toast('A bill on that is already in the hopper.', 'warn');
      const approval = state.politics.office.approval ?? 50;
      const bill = newBill(state, legRng(state), level, where, lawId, direction, 'you', clamp(0.03 + (approval - 50) / 500, -0.03, 0.12));
      if (!bill) return ctx.toast('The law is already as far as it goes.', 'warn');
      bumpYearly(state, 'legislature.agenda');
      origin.bills.push(bill);
      ctx.log(`You sent the ${origin.name} a bill: ${billTitle(bill)}. It comes to the floor this session.`, LAWS[lawId].icon, 'good');
      return undefined;
    },
    /** Introduce a bill: "lawId|up" or "lawId|down". */
    sponsor(ctx, arg) {
      const { state } = ctx;
      const seat = mySeat(state);
      const body = myBody(state);
      if (!seat || !body) return ctx.toast('Only members can introduce bills.', 'warn');
      const [lawId, direction] = String(arg).split('|');
      if (!LAWS[lawId]?.levels.includes(body.level) || !lawHere(lawId, body.level, body.where)) return ctx.toast('Not something this body can pass.', 'warn');
      if (yearlyCount(state, 'legislature.act') >= legActionsPerYear(seat)) return ctx.toast(`${legActionsPerYear(seat)} legislative actions a year.`, 'warn');
      const origin = state.legislature.bodies[bodyId(chambersFor(body.level, body.where)[0], body.where)];
      if (origin.bills.some((b) => b.lawId === lawId && b.stage === 'introduced')) return ctx.toast('A bill on that is already in the hopper.', 'warn');
      const bill = newBill(state, legRng(state), body.level, body.where, lawId, direction, 'you', sponsorPush(state, seat));
      if (!bill) return ctx.toast('The law is already as far as it goes.', 'warn');
      bumpYearly(state, 'legislature.act');
      origin.bills.push(bill);
      seat.record = [...seat.record.slice(-19), { age: state.character.age, text: `Introduced: ${billTitle(bill)}` }];
      if (favorsLabor(lawId, direction)) state.politics.laborVotes = (state.politics.laborVotes ?? 0) + 1;
      ctx.log(`You introduced a bill: ${billTitle(bill)}. It comes to the floor this session.`, LAWS[lawId].icon, 'good');
      return undefined;
    },
    /** Get to know a colleague (coffee, a fundraiser, a district visit). arg: member id */
    meet(ctx, memberId) {
      const { state } = ctx;
      const body = myBody(state);
      const m = body?.members?.find((x) => x.id === memberId && !x.you);
      if (!m) return ctx.toast('Only fellow members of your chamber.', 'warn');
      if (yearlyCount(state, 'legislature.meet') >= 3) return ctx.toast('Three one-on-ones a year — your calendar is full.', 'warn');
      if (yearlyCount(state, `legislature.meet.${m.id}`)) return ctx.toast(`You already met ${m.name} this year.`, 'warn');
      bumpYearly(state, 'legislature.meet');
      bumpYearly(state, `legislature.meet.${m.id}`);
      const rng = legRng(state);
      const sameSide = m.caucus === mySeat(state).caucus;
      const gain = Math.round(rng.int(4, 12) + (state.stats.looks - 50) / 10 + (sameSide ? 4 : 0) - (Math.abs(m.lean) >= 75 && !sameSide ? 6 : 0));
      m.rel = Math.round(clamp(m.rel + gain, 0, 100));
      ctx.log(`You had ${rng.pick(['coffee', 'dinner', 'a long walk', 'a drink after session'])} with ${m.name} (${m.background.toLowerCase()}, ${CAUCUSES[m.caucus].name}). Relationship ${m.rel}/100.`, '☕', gain > 0 ? 'good' : undefined);
      return undefined;
    },
    /** Ask a colleague to back your bill this session. arg: member id */
    askSupport(ctx, memberId) {
      const { state } = ctx;
      const body = myBody(state);
      const m = body?.members?.find((x) => x.id === memberId && !x.you);
      if (!m) return;
      const origin = state.legislature.bodies[bodyId(chambersFor(body.level, body.where)[0], body.where)];
      const bill = origin.bills.find((b) => b.sponsor === 'you' && b.stage === 'introduced' && !(b.pledges ?? []).includes(m.id));
      if (!bill) return ctx.toast('Introduce a bill first (or they already pledged).', 'warn');
      if (yearlyCount(state, `legislature.ask.${m.id}`)) return ctx.toast(`You already asked ${m.name} this year.`, 'warn');
      bumpYearly(state, `legislature.ask.${m.id}`);
      const rng = legRng(state);
      const aligned = (m.caucus === 'labor') === favorsLabor(bill.lawId, bill.direction);
      const odds = clamp((aligned ? 0.55 : 0.1) + (m.rel - 50) / 120 - (aligned ? 0 : Math.abs(m.lean) / 250) + (m.focus === bill.lawId ? (aligned ? 0.3 : -0.3) : 0), 0.02, 0.97);
      if (rng.chance(odds)) {
        bill.pledges = [...(bill.pledges ?? []), m.id];
        bill.push = (bill.push ?? 0) + 1 / body.seats + (body.seats > 15 ? 0.01 : 0);
        m.rel = Math.min(100, m.rel + 2);
        ctx.log(`${m.name} agreed to co-sponsor ${billTitle(bill)}${aligned ? '' : ' — crossing the aisle'}.`, '🤝', 'good');
      } else {
        m.rel = Math.max(0, m.rel - 2);
        ctx.log(`${m.name} won't back ${billTitle(bill)}.`, '🙅', 'warn');
      }
      return undefined;
    },
    /** Whip votes for a bill already in the hopper (leaders and chairs). */
    whip(ctx, billId) {
      const { state } = ctx;
      const seat = mySeat(state);
      if (!seat?.post) return ctx.toast('Whipping votes takes a leadership post.', 'warn');
      if (yearlyCount(state, 'legislature.act') >= legActionsPerYear(seat)) return ctx.toast('No legislative actions left this year.', 'warn');
      const bill = Object.values(state.legislature.bodies).flatMap((b) => b.bills).find((b) => b.id === billId && b.stage === 'introduced');
      if (!bill) return;
      bumpYearly(state, 'legislature.act');
      bill.push = (bill.push ?? 0) + POSTS[seat.post].push + 0.03;
      ctx.log(`You whipped votes for ${billTitle(bill)}.`, '📋');
    },
    /** Run for a leadership post in your chamber. */
    runPost(ctx, post) {
      const { state, rng } = ctx;
      const seat = mySeat(state);
      const P = POSTS[post];
      if (!seat || !P) return;
      const o = { terms: seniority(state), approval: state.politics.office?.approval ?? 55 };
      if (yearlyCount(state, 'legislature.runPost')) return ctx.toast('Leadership races come once a year.', 'warn');
      const need = postMinTerms(state, post);
      if (o.terms < need) return ctx.toast(`${P.title} takes ${need} term${need === 1 ? '' : 's'} of seniority.`, 'warn');
      if (P.majority && !inMajority(state)) return ctx.toast('Your caucus is in the minority.', 'warn');
      bumpYearly(state, 'legislature.runPost');
      const odds = clamp(0.15 + o.terms * 0.06 + state.politics.recognition / 300 + (o.approval - 50) / 200 + (seat.post ? 0.1 : 0) - (post === 'presiding' ? 0.15 : 0), 0.05, 0.8);
      if (!rng.chance(odds)) return ctx.log(`Your caucus picked someone else as ${P.title.toLowerCase()}.`, '🏛️', 'warn');
      seat.post = post;
      if (post === 'chair') seat.committee ??= 'labor';
      const me = `${state.character.firstName} ${state.character.lastName}`;
      if (post === 'chair') { const b = myBody(state); b.chairs ??= {}; b.chairs[seat.committee] = { name: me, caucus: seat.caucus, you: true }; }
      const body = myBody(state);
      if (post === 'presiding') body.leaders.presiding = { name: `${state.character.firstName} ${state.character.lastName}`, caucus: seat.caucus, you: true };
      if (post === 'majority') body.leaders.majority = { name: `${state.character.firstName} ${state.character.lastName}`, caucus: seat.caucus, you: true };
      state.politics.recognition = Math.min(100, state.politics.recognition + 8);
      ctx.log(`Your colleagues elected you ${P.title}.`, '🏛️', 'milestone');
      return undefined;
    },
    committee(ctx, id) {
      const seat = mySeat(ctx.state);
      if (!seat || !COMMITTEES[id]) return;
      const body = myBody(ctx.state);
      if (seat.post === 'chair' && body) {
        body.chairs ??= {};
        for (const k of Object.keys(body.chairs)) if (body.chairs[k]?.you) delete body.chairs[k];
        body.chairs[id] = { name: `${ctx.state.character.firstName} ${ctx.state.character.lastName}`, caucus: seat.caucus, you: true };
      }
      seat.committee = id;
      ctx.log(`You took a seat on the ${COMMITTEES[id].name} committee${seat.post === 'chair' ? ' as chair' : ''}.`, '🗂️');
    },
    caucus(ctx, id) {
      const { state } = ctx;
      const seat = mySeat(state);
      if (!seat || !CAUCUSES[id] || seat.caucus === id) return;
      seat.caucus = id;
      seat.post = null;
      if (state.politics.office) state.politics.office.approval = Math.max(0, state.politics.office.approval - 8);
      ctx.log(`You switched to the ${CAUCUSES[id].name}. Former allies called it a betrayal.`, '🔀', 'warn');
    },
    hireStaff(ctx, role) {
      const { state, rng } = ctx;
      const seat = mySeat(state);
      if (!seat || !STAFF_ROLES[role]) return;
      if (seat.staff.length >= staffAllowance(seat)) return ctx.toast(`Your office budget covers ${staffAllowance(seat)} staff.`, 'warn');
      const p = { id: rng.id('staff_'), role, name: personName(rng), skill: rng.int(45, 92) };
      seat.staff.push(p);
      ctx.log(`You hired ${p.name} as your ${STAFF_ROLES[role].title.toLowerCase()} (skill ${p.skill}).`, '🧑‍💼');
    },
    fireStaff(ctx, id) {
      const seat = mySeat(ctx.state);
      const p = seat?.staff.find((s) => s.id === id);
      if (!p) return;
      seat.staff = seat.staff.filter((s) => s !== p);
      ctx.log(`You let ${p.name} go.`, '🚪');
    },
    /**
     * Lobby on a law ("lawId|up|level"): business owners spend money; union officers spend the union's clout.
     * The pressure carries a bill on it into this year's session.
     */
    lobby(ctx, arg) {
      const { state } = ctx;
      const [lawId, direction, level] = String(arg).split('|');
      if (!LAWS[lawId]?.levels.includes(level) || !lawHere(lawId, level, whereFor(state, level))) return;
      if (yearlyCount(state, 'legislature.lobby') >= 2) return ctx.toast('Two lobbying campaigns a year.', 'warn');
      ensureBodies(state);
      const where = whereFor(state, level);
      const kinds = chambersFor(level, where);
      if (!kinds.length) return ctx.toast('No legislature at that level here.', 'warn');
      const origin = state.legislature.bodies[bodyId(kinds[0], where)];
      const unionLeader = isOfficer(state) && myUnion(state);
      const owner = state.business?.current || state.business?.holdings?.length;
      if (!unionLeader && !owner) return ctx.toast('Lobbying takes a business or a union behind you.', 'warn');
      const cost = { city: 25000, state: 150000, federal: 1_000_000 }[level];
      let push;
      if (unionLeader && favorsLabor(lawId, direction)) {
        const u = myUnion(state);
        push = 0.03 + unionPower(u) / 1200;
        u.clout = Math.max(0, u.clout - 4);
      } else {
        if (!ctx.spend(cost, `Lobbying (${LAWS[lawId].name.toLowerCase()})`, { credit: true })) return ctx.toast(`A lobbying campaign costs ${money(cost)}.`, 'warn');
        push = 0.06;
      }
      bumpYearly(state, 'legislature.lobby');
      let bill = origin.bills.find((b) => b.lawId === lawId && b.direction === direction && b.stage === 'introduced');
      if (!bill) {
        bill = newBill(state, legRng(state), level, where, lawId, direction, 'lobby');
        if (!bill) return ctx.toast('The law is already as far as it goes.', 'warn');
        origin.bills.push(bill);
      }
      bill.push = (bill.push ?? 0) + push;
      ctx.log(`You lobbied the ${origin.name} to ${billTitle(bill).toLowerCase()}.`, '💼');
      return undefined;
    },
  },

  resolvers: {
    vote(ctx, data, optionId) {
      const { state } = ctx;
      const bill = Object.values(state.legislature.bodies).flatMap((b) => b.bills).find((b) => b.id === data.id);
      const seat = mySeat(state);
      if (!bill || bill.stage !== 'floor') return;
      const yes = optionId === 'yes';
      if (seat) seat.record = [...seat.record.slice(-19), { age: state.character.age, text: `Voted ${yes ? 'yes' : 'no'}: ${billTitle(bill)}` }];
      // Voting with the caucus keeps allies; crossing over wins independents.
      const withCaucus = yes === ((seat?.caucus === 'labor') === favorsLabor(bill.lawId, bill.direction));
      if (state.politics.office) state.politics.office.approval = Math.round(clamp(state.politics.office.approval + (withCaucus ? 1 : -1), 0, 100));
      if (yes && favorsLabor(bill.lawId, bill.direction)) state.politics.laborVotes = (state.politics.laborVotes ?? 0) + 1;
      onTheRecord(state, bill, yes);
      // Your vote breaks the tie; the bill then goes on to the other chamber and the executive.
      const out = runBill(ctx, bill, legRng(state), { from: bill.chamber ?? 0, myVote: yes });
      if (out) ctx.log(`Your vote decided it: ${billTitle(bill)} ${out}.`, '🗳️', 'milestone');
    },
    /** A recorded vote that didn't decide the bill: your record, your caucus, your voters. */
    recordVote(ctx, data, optionId) {
      const { state } = ctx;
      const bill = Object.values(state.legislature.bodies).flatMap((b) => b.bills).find((b) => b.id === data.id);
      const seat = mySeat(state);
      if (!bill || !seat) return;
      const o = state.politics.office;
      if (optionId === 'abstain') {
        if (o) o.approval = Math.max(0, o.approval - 1);
        seat.record = [...seat.record.slice(-19), { age: state.character.age, text: `Voted present: ${billTitle(bill)}` }];
        return;
      }
      const yes = optionId === 'yes';
      const withCaucus = yes === ((seat.caucus === 'labor') === favorsLabor(bill.lawId, bill.direction));
      if (o) o.approval = Math.round(clamp(o.approval + (withCaucus ? 1 : -1), 0, 100));
      if (!withCaucus) state.politics.recognition = Math.min(100, (state.politics.recognition ?? 0) + 2);
      if (yes && favorsLabor(bill.lawId, bill.direction)) state.politics.laborVotes = (state.politics.laborVotes ?? 0) + 1;
      onTheRecord(state, bill, yes);
      seat.record = [...seat.record.slice(-19), { age: state.character.age, text: `Voted ${yes ? 'yes' : 'no'}${withCaucus ? '' : ' (broke with your caucus)'}: ${billTitle(bill)}` }];
    },
    sign(ctx, data, optionId) {
      const { state } = ctx;
      const bill = Object.values(state.legislature.bodies).flatMap((b) => b.bills).find((b) => b.id === data.id);
      if (!bill || bill.stage !== 'desk') return;
      onTheRecord(state, bill, optionId === 'sign');
      if (optionId === 'sign') {
        finish(ctx, bill, 'law', 'signed into law by you');
        if (state.politics.office) state.politics.office.approval = Math.min(100, state.politics.office.approval + 1);
      } else {
        // A veto can be overridden by two-thirds.
        const bodies = chambersFor(bill.level, bill.where).map((k) => state.legislature.bodies[bodyId(k, bill.where)]);
        const rng = legRng(state);
        const override = bodies.every((b) => floorVote(b, bill, pressure(state, bill, bill.level, bill.where), rng).yes * 3 >= b.seats * 2);
        if (override) finish(ctx, bill, 'law', 'became law over your veto');
        else finish(ctx, bill, 'dead', 'vetoed by you');
      }
    },
  },
};
