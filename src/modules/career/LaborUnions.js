/**
 * Labor unions as organizations.
 *
 * Every union local in your state is a real organization with members,
 * density (the share of its industry it represents), a treasury and a strike
 * fund, militancy, elected leadership and political clout. Together these
 * make its power, and power is what it wins: bigger contract settlements,
 * strikes that end in victory, organizing drives that succeed, endorsements
 * that move votes and bills that pass.
 *
 * You can rise through your own union: member → shop steward → vice
 * president → president. Officers organize new shops, mobilize the
 * membership, build the strike fund, endorse candidates and lobby the
 * legislature; at contract time they sit at the bargaining table.
 *
 * Unions also organize the businesses you own: a unionized business has a
 * real contract with the local, renegotiated every three years — and a
 * strike that shuts it down if talks fail.
 *
 * state.unions = { seed, byId: { [id]: union }, seeded: { [stateId]: true }, mine: { unionId, role, since, standing, candidacy } | null }
 * union = { id, name, stateId, professions, strike, members, density, treasury, strikeFund, militancy, clout, duesRate,
 *           president: { name, age, years, skill, player? }, vp, secretary, stewards, shops, lastSettlement,
 *           electionIn, history: [{ age, icon, text }], onStrike }
 */
import { unionPressure, unionsLawful } from '../industry/Sync.js';
import { Random, clamp } from '../../core/Random.js';
import { randomName, yearlyCount, bumpYearly } from '../../core/State.js';
import { PROFESSION_LIST, getProfession } from './JobTrees.js';
import { STATES } from '../life/States.js';
import { REGIONS } from '../life/Regions.js';
import { BUSINESS_TYPES } from '../business/BusinessTypes.js';
import { lawValue } from '../politics/Laws.js';
import { localUnionName, unionOfDay } from '../world/CountryLaw.js';
import { eraYear } from '../world/Eras.js';
import { currentCountry } from '../../core/Locale.js';
import { memberUnion } from './BargainingUnits.js';

const money = (x) => `$${Math.round(x).toLocaleString()}`;
const POP = { small: 0.35, medium: 0.6, large: 1, enterprise: 1.7 };
const AVG_WAGE = 58000;

/**
 * The posts, from the shop floor to the head of the whole union. Up to the local's president they
 * belong to your local; above it (`wide`) to the union: a region or district, the national
 * (in America "International") executive, and the general president or secretary.
 */
export const UNION_ROLES = {
  member: { title: 'Member', rank: 0 },
  steward: { title: 'Shop Steward', rank: 1 },
  chiefSteward: { title: 'Chief Steward', rank: 2 },
  officer: { title: 'Vice President', rank: 3 },
  president: { title: 'President', rank: 4 },
  regional: { title: 'Regional Director', rank: 5, wide: true },
  national: { title: 'International Vice President', rank: 6, wide: true },
  general: { title: 'International President', rank: 7, wide: true },
};
export const ROLE_ORDER = Object.keys(UNION_ROLES);
/**
 * What each post is called where you are: [member, steward, chief steward, local officer, the
 * local's head, region, national executive, head of the union].
 */
const ROLE_NAMES = {
  US: ['Member', 'Shop Steward', 'Chief Steward', 'Vice President', 'President', 'Regional Director', 'International Vice President', 'International President'],
  CA: ['Member', 'Shop Steward', 'Chief Steward', 'Vice President', 'President', 'Regional Director', 'National Vice President', 'National President'],
  GB: ['Member', 'Shop Steward', 'Convenor', 'Branch Chair', 'Branch Secretary', 'Regional Secretary', 'National Officer', 'General Secretary'],
  IE: ['Member', 'Shop Steward', 'Convenor', 'Branch Chair', 'Branch Secretary', 'Divisional Organiser', 'National Officer', 'General Secretary'],
  AU: ['Member', 'Delegate', 'Senior Delegate', 'Branch Vice-President', 'Branch Secretary', 'State Secretary', 'Assistant National Secretary', 'National Secretary'],
  NZ: ['Member', 'Delegate', 'Senior Delegate', 'Branch Vice-President', 'Branch Secretary', 'Regional Secretary', 'National Organiser', 'National Secretary'],
  DE: ['Mitglied', 'Vertrauensmann', 'Vertrauenskörperleiter', 'Ortsvorstand', 'Erster Bevollmächtigter', 'Bezirksleiter', 'Vorstandsmitglied', 'Erster Vorsitzender'],
  FR: ['Adhérent', 'Délégué du personnel', 'Délégué syndical central', 'Secrétaire adjoint du syndicat', 'Secrétaire du syndicat', "Secrétaire de l'union départementale", 'Membre du bureau confédéral', 'Secrétaire général'],
  JP: ['Kumiai-in (Member)', 'Shokuba Iin (Workplace Committee)', 'Shibu-chō (Branch Chair)', 'Fuku-iinchō (Vice-Chair)', 'Iinchō (Union Chair)', 'Chihō Rengō Chair', 'Sanbetsu Executive', 'Sanbetsu President'],
};
/** A union post's name in your country and year (Germany's shop stewards were Vertrauensleute; women Vertrauensfrauen from the 1970s). */
export function roleTitle(state, role) {
  const cc = state?.character?.countryId ?? 'US';
  const names = ROLE_NAMES[cc] ?? ROLE_NAMES.US;
  const t = names[ROLE_ORDER.indexOf(role)] ?? UNION_ROLES[role]?.title ?? role;
  if (cc === 'DE' && role === 'steward' && state?.character?.gender === 'female') return 'Vertrauensfrau';
  return t;
}
export const rankOf = (role) => UNION_ROLES[role]?.rank ?? 0;
/** Officer actions per year. */
export const UNION_ACTIONS = 3;
export const DUES_LEVELS = {
  low: { label: 'Low dues (1.0%)', rate: 0.010 },
  standard: { label: 'Standard dues (1.3%)', rate: 0.013 },
  high: { label: 'High dues (1.8%) — build the strike fund', rate: 0.018 },
};

/* ------------------------------------------------------------------ */
/* Catalog and records                                                 */
/* ------------------------------------------------------------------ */

let CATALOG = null;
/** Every union named by a career, with the professions it represents. */
export function unionCatalog() {
  if (CATALOG) return CATALOG;
  const by = {};
  for (const p of PROFESSION_LIST) {
    const u = p.union;
    if (!u) continue;
    const c = (by[u.name] ??= { name: u.name, strike: u.strike, professions: [], chance: 0 });
    c.professions.push(p.id);
    c.chance = Math.max(c.chance, u.chance);
  }
  CATALOG = by;
  return by;
}

const LOCAL_CATALOGS = {};
/** The unions of a country: the US catalog under local names, merged where one union covers several trades. */
export function catalogFor(countryId) {
  if (!countryId || countryId === 'US') return unionCatalog();
  if (LOCAL_CATALOGS[countryId]) return LOCAL_CATALOGS[countryId];
  const by = {};
  for (const def of Object.values(unionCatalog())) {
    const name = localUnionName(countryId, def.name);
    if (!name) continue;
    const c = (by[name] ??= { name, strike: def.strike, professions: [], chance: 0 });
    c.professions.push(...def.professions);
    c.chance = Math.max(c.chance, def.chance);
  }
  LOCAL_CATALOGS[countryId] = by;
  return by;
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const unionId = (name, stateId) => `${slug(name)}@${stateId}`;

export function unionRng(state) {
  state.unions ??= { seed: 7, byId: {}, seeded: {}, mine: null };
  state.unions.seed = ((state.unions.seed ?? 7) * 1103515245 + 12345) >>> 0;
  return new Random(state.unions.seed);
}

const personName = (rng) => {
  const n = randomName(rng, rng.pick(['male', 'female']));
  return `${n.firstName} ${n.lastName}`;
};

const homeState = (state) => (REGIONS[state.character.regionId] ?? REGIONS.midcity).state;
export const rightToWork = (state, stateId = homeState(state)) => Boolean(lawValue(state, 'rightToWork', stateId) ?? STATES[stateId]?.rightToWork);

function newUnion(state, rng, def, stateId) {
  const rtw = rightToWork(state, stateId);
  const density = clamp(def.chance * (rtw ? 0.5 : 1) * rng.float(0.7, 1.1), 0.02, 0.95);
  const members = Math.max(150, Math.round(rng.int(700, 7000) * (POP[STATES[stateId]?.population] ?? 0.6) * (0.4 + def.chance) * Math.sqrt(def.professions.length || 1)));
  return {
    id: unionId(def.name, stateId),
    name: def.name,
    stateId,
    professions: def.professions ?? [],
    strike: def.strike !== false,
    members,
    density: Math.round(density * 100) / 100,
    treasury: Math.round(members * rng.int(120, 400)),
    strikeFund: Math.round(members * rng.int(50, 600)),
    militancy: rng.int(25, 70),
    clout: rng.int(5, 35),
    duesRate: 0.013,
    president: { name: personName(rng), age: rng.int(42, 64), years: rng.int(1, 14), skill: rng.int(40, 85) },
    vp: personName(rng),
    secretary: personName(rng),
    stewards: Math.max(2, Math.round(members / 60)),
    shops: Math.max(1, Math.round(members / rng.int(80, 400))),
    lastSettlement: null,
    electionIn: rng.int(1, 3),
    history: [],
    onStrike: null,
  };
}

/** Seed the labor movement of a state: every union a career there can belong to. */
export function seedUnions(state, stateId = homeState(state)) {
  const u = (state.unions ??= { seed: 7, byId: {}, seeded: {}, mine: null });
  u.seeded ??= {};
  if (u.seeded[stateId]) return;
  const rng = unionRng(state);
  for (const def of Object.values(catalogFor(STATES[stateId]?.country))) {
    const id = unionId(def.name, stateId);
    if (!u.byId[id]) u.byId[id] = newUnion(state, rng, def, stateId);
  }
  u.seeded[stateId] = true;
}

/** The union record behind an employer's bargaining unit (made on first sight). */
export function unionFor(state, employerUnion, stateId = homeState(state)) {
  if (!employerUnion) return null;
  state.unions ??= { seed: 7, byId: {}, seeded: {}, mine: null };
  const id = employerUnion.unionId ?? unionId(employerUnion.name, employerUnion.stateId ?? stateId);
  let rec = state.unions.byId[id];
  if (!rec) {
    const def = catalogFor(STATES[employerUnion.stateId ?? stateId]?.country)[employerUnion.name] ?? unionCatalog()[employerUnion.name] ?? { name: employerUnion.name, strike: employerUnion.strike, professions: [], chance: 0.4 };
    rec = state.unions.byId[id] = newUnion(state, unionRng(state), def, employerUnion.stateId ?? stateId);
  }
  employerUnion.unionId = id;
  return rec;
}

/** Read-only lookup for views. */
export const unionById = (state, id) => (id ? state.unions?.byId?.[id] ?? null : null);
export const unionsInState = (state, stateId = homeState(state)) => Object.values(state.unions?.byId ?? {}).filter((x) => x.stateId === stateId).sort((a, b) => b.members - a.members);

/** What a union can win: density, strike fund per member, militancy, leadership and political clout. */
export function unionPower(u) {
  if (!u) return 0;
  const fund = Math.min(20, (u.strikeFund / Math.max(1, u.members * 400)) * 20);
  const lead = ((u.president?.skill ?? 50) - 50) * 0.2;
  return Math.round(clamp(u.density * 50 + fund + u.militancy * 0.15 + lead + u.clout * 0.1, 0, 100));
}

/** Extra raise points a union's power wins at the table. */
export const powerBonus = (u) => Math.round(unionPower(u) / 30);
export const strikeWinChance = (u) => clamp(0.3 + unionPower(u) / 180, 0.25, 0.9);

function remember(u, age, icon, text) {
  u.history = [...(u.history ?? []).slice(-7), { age, icon, text }];
}

export const presidentPay = (u) => Math.round(clamp(u.members * 7, 50000, 240000) / 1000) * 1000;
export const officerPay = (u) => Math.round(presidentPay(u) * 0.4 / 1000) * 1000;
export const STEWARD_STIPEND = 1200;
const ROLE_PAY = {
  member: () => 0, steward: () => STEWARD_STIPEND, chiefSteward: () => STEWARD_STIPEND * 2, officer: officerPay, president: presidentPay,
  // The union's own full-time officers: paid by the union, more the higher the post.
  regional: (u) => Math.round(presidentPay(u) * 1.2 / 1000) * 1000, national: (u) => Math.round(presidentPay(u) * 1.6 / 1000) * 1000, general: (u) => Math.round(presidentPay(u) * 2.2 / 1000) * 1000,
};
/** What a union post pays a year (a stipend for stewards, a salary for the full-time officers). */
export const rolePay = (u, role) => (ROLE_PAY[role] ?? (() => 0))(u);

/* ------------------------------------------------------------------ */
/* Your membership                                                     */
/* ------------------------------------------------------------------ */

export const myUnion = (state) => unionById(state, state.unions?.mine?.unionId);
export const myRole = (state) => state.unions?.mine?.role ?? null;
export const isOfficer = (state) => rankOf(myRole(state)) >= rankOf('officer');

/** Keep your membership in step with your job. */
export function syncMembership(ctx) {
  const { state } = ctx;
  state.unions ??= { seed: 7, byId: {}, seeded: {}, mine: null };
  const job = state.career.job;
  const eu = memberUnion(job);
  const mine = state.unions.mine;
  if (job?.unionMember && eu) {
    const u = unionFor(state, eu);
    if (!mine || mine.unionId !== u.id) {
      if (mine && mine.role !== 'member') ctx.log(`You gave up your post as ${roleTitle(state, mine.role)} in ${unionById(state, mine.unionId)?.name ?? 'your old union'} when you changed jobs.`, '✊');
      state.unions.mine = { unionId: u.id, role: 'member', since: state.character.age, standing: 40, candidacy: null };
    }
    return state.unions.mine;
  }
  if (mine) {
    const u = myUnion(state);
    if (mine.role !== 'member') {
      ctx.log(`Leaving the bargaining unit ended your term as ${roleTitle(state, mine.role)} of ${u?.name ?? 'the union'}.`, '✊');
      if (u && mine.role === 'president') u.president = { name: u.vp, age: 50, years: 0, skill: 60 };
    }
    state.unions.mine = null;
  }
  return null;
}

function roleCheck(ctx, needOfficer = true) {
  const { state } = ctx;
  const mine = state.unions?.mine;
  const u = myUnion(state);
  if (!mine || !u) { ctx.toast('You aren\'t a union member.', 'warn'); return null; }
  if (needOfficer && !isOfficer(state)) { ctx.toast('Only union officers can do that.', 'warn'); return null; }
  if (needOfficer && yearlyCount(state, 'unions.act') >= UNION_ACTIONS) { ctx.toast(`${UNION_ACTIONS} union actions a year — next year.`, 'warn'); return null; }
  return { mine, u };
}
const bumpStanding = (mine, d) => { mine.standing = Math.round(clamp(mine.standing + d, 0, 100)); };

/** Who would win a union election: you against the incumbent slate. */
export function electionOdds(state, role) {
  const mine = state.unions?.mine;
  const u = myUnion(state);
  if (!mine || !u) return 0;
  // The union-wide posts are won at the convention against the machine: harder the higher.
  const incumbent = role === 'president' ? (u.president?.skill ?? 60) : UNION_ROLES[role]?.wide ? 60 + (rankOf(role) - 4) * 6 : 55;
  return clamp(0.2 + (mine.standing - 50) / 120 + (state.stats.smarts - 50) / 400 + (state.stats.looks - 50) / 600 - (incumbent - 55) / 200 + (rankOf(mine.role) >= rankOf(role) - 1 ? 0.12 : -0.2), 0.03, 0.9);
}

export function runEligibility(state, role) {
  const mine = state.unions?.mine;
  if (!mine) return { ok: false, reason: 'Members only' };
  if (mine.candidacy) return { ok: false, reason: 'Already running' };
  if (!UNION_ROLES[role]) return { ok: false, reason: 'Unknown post' };
  if (rankOf(mine.role) >= rankOf(role)) return { ok: false, reason: 'You already hold it' };
  const t = (r) => roleTitle(state, r);
  if (role === 'steward') return state.character.age - mine.since >= 1 ? { ok: true } : { ok: false, reason: 'A year as a member first' };
  if (role === 'chiefSteward') return mine.role === 'steward' && (mine.standing >= 45 || state.character.age - (mine.roleSince ?? mine.since) >= 2) ? { ok: true } : { ok: false, reason: `${t('steward')} for two years, or standing 45+` };
  if (role === 'regional') return mine.role === 'president' || (rankOf(mine.role) >= rankOf('officer') && mine.standing >= 75) ? { ok: true } : { ok: false, reason: `${t('president')}, or a local officer with standing 75+` };
  if (role === 'national') return mine.role === 'regional' && mine.standing >= 70 ? { ok: true } : { ok: false, reason: `${t('regional')} with standing 70+` };
  if (role === 'general') return mine.role === 'national' && mine.standing >= 75 ? { ok: true } : { ok: false, reason: `${t('national')} with standing 75+` };
  if (role === 'officer') return mine.standing >= 50 || ['steward', 'chiefSteward'].includes(mine.role) ? { ok: true } : { ok: false, reason: `${t('steward')} or standing 50+` };
  if (role === 'president') return mine.standing >= 65 || mine.role === 'officer' ? { ok: true } : { ok: false, reason: `${t('officer')} or standing 65+` };
  return { ok: false, reason: 'Unknown post' };
}

function resolveElection(ctx, u, rng) {
  const { state } = ctx;
  const mine = state.unions.mine;
  const age = state.character.age;
  u.electionIn = 3;
  // You, if you're running.
  if (mine?.unionId === u.id && mine.candidacy) {
    const role = mine.candidacy;
    mine.candidacy = null;
    const won = rng.chance(electionOdds(state, role));
    if (won) {
      // Moving up to a union-wide post hands the local to its vice president.
      if (mine.role === 'president' && UNION_ROLES[role].wide) { u.president = { name: u.vp, age: rng.int(40, 60), years: 0, skill: rng.int(45, 80) }; u.vp = personName(rng); }
      mine.role = role;
      mine.roleSince = age;
      bumpStanding(mine, 5);
      if (role === 'president') {
        remember(u, age, '🗳️', `${state.character.firstName} ${state.character.lastName} unseated ${u.president.name} as president.`);
        u.president = { name: `${state.character.firstName} ${state.character.lastName}`, age, years: 0, skill: clamp(Math.round((state.stats.smarts + state.stats.looks) / 2), 30, 95), player: true };
      }
      ctx.log(UNION_ROLES[role].wide ? `The ${u.name} convention elected you ${roleTitle(state, role)}: a full-time officer of the whole union.` : `You won the ${u.name} election: you're now ${roleTitle(state, role)}.`, '✊', 'milestone');
      ctx.stat('happiness', 6);
    } else {
      bumpStanding(mine, -4);
      ctx.log(`You lost the ${u.name} election for ${roleTitle(state, role)}.`, '🗳️', 'warn');
    }
    return;
  }
  // A union-wide officer stands again at the convention.
  if (mine?.unionId === u.id && UNION_ROLES[mine.role]?.wide) {
    if (!rng.chance(clamp(0.5 + mine.standing / 150 - (rankOf(mine.role) - 5) * 0.05, 0.3, 0.95))) {
      const was = roleTitle(state, mine.role);
      mine.role = 'member';
      bumpStanding(mine, -10);
      ctx.log(`The ${u.name} convention voted you out as ${was}. You went back to the shop floor.`, '🗳️', 'bad');
    } else ctx.log(`The ${u.name} convention re-elected you ${roleTitle(state, mine.role)}.`, '✊', 'good');
    return;
  }
  // An incumbent president of yours runs again on the record.
  if (mine?.unionId === u.id && mine.role === 'president') {
    const ok = rng.chance(clamp(0.45 + mine.standing / 150, 0.3, 0.95));
    if (!ok) {
      mine.role = 'member';
      bumpStanding(mine, -10);
      u.president = { name: personName(rng), age: rng.int(40, 60), years: 0, skill: rng.int(45, 85) };
      remember(u, age, '🗳️', `A reform slate unseated the president; ${u.president.name} took over.`);
      ctx.log(`The membership voted you out as president of ${u.name}.`, '🗳️', 'bad');
    } else ctx.log(`${u.name} re-elected you president.`, '✊', 'good');
    return;
  }
  if (u.president?.player) return;
  // NPC elections: incumbents usually win; old ones retire.
  if (u.president.age >= 68 || rng.chance(0.25)) {
    const old = u.president.name;
    u.president = { name: u.vp, age: rng.int(40, 60), years: 0, skill: rng.int(40, 88) };
    u.vp = personName(rng);
    remember(u, age, '🗳️', `${old} stepped down; ${u.president.name} was elected president.`);
  }
}

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */

function npcYear(ctx, u, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const phase = state.economy?.phase;
  const rtw = rightToWork(state, u.stateId);
  // Membership: the economy, the law, and whether the union delivers.
  const pressure = unionPressure(state, u.professions);
  // Without lawful unions, organising is conspiracy: the union shrinks to the brave.
  const lawful = unionsLawful(state);
  const drift = (phase === 'recession' ? -0.03 : phase === 'expansion' ? 0.01 : 0) + (rtw ? -0.012 : 0.004) + (unionPower(u) - 45) / 3000 + rng.float(-0.02, 0.02) + pressure.drift + (lawful ? 0 : -0.06);
  u.members = Math.max(100, Math.round(u.members * (1 + drift)));
  u.density = Math.round(clamp(u.density * (1 + drift * 0.8), 0.01, 0.97) * 1000) / 1000;
  // Dues: the local keeps about a quarter; a fifth of that goes to the strike fund.
  const dues = Math.round(u.members * AVG_WAGE * u.duesRate * 0.25 * (rtw ? 0.85 : 1));
  u.treasury = Math.round(u.treasury + dues * 0.8 - u.members * 9 - (u.president?.player ? 0 : presidentPay(u)));
  u.strikeFund = Math.round(u.strikeFund * 1.02 + dues * 0.2);
  if (u.treasury < 0) { u.strikeFund += u.treasury; u.treasury = 0; }
  u.strikeFund = Math.max(0, u.strikeFund);
  u.militancy = Math.round(clamp(u.militancy + (55 - u.militancy) * 0.1 + rng.int(-4, 4) + (state.economy?.inflation > 0.035 ? 3 : 0) + pressure.militancy, 0, 100));
  u.clout = Math.round(clamp(u.clout * 0.95 + u.density * 6 + rng.int(-1, 2), 0, 100));
  if (!u.president.player) u.president.age += 1;
  u.president.years += 1;
  u.stewards = Math.max(2, Math.round(u.members / 60));
  u.lastSettlement = Math.max(1, Math.round((state.economy?.inflation ?? 0.025) * 100) + powerBonus(u) + rng.int(-1, 1));
  u.onStrike = null;
  // Strikes elsewhere in the local.
  if (u.strike && rng.chance((0.03 + u.militancy / 1500) * (lawful ? 1 : 0.4))) {
    const weeks = rng.int(1, 9);
    const won = rng.chance(strikeWinChance(u));
    u.strikeFund = Math.max(0, u.strikeFund - Math.round(u.members * 0.1 * weeks * 350));
    u.onStrike = { weeks, won };
    if (won) { u.militancy = Math.min(100, u.militancy + 5); u.members = Math.round(u.members * 1.02); }
    remember(u, age, '✊', `Struck a ${u.professions.length ? 'major employer' : 'shop'} for ${weeks} weeks — ${won ? `won ${u.lastSettlement + 2}%` : 'settled for less'}.`);
  } else if (rng.chance(0.15)) {
    // Organizing: a new shop votes the union in.
    const gain = Math.round(u.members * rng.float(0.01, 0.04));
    u.members += gain;
    u.shops += 1;
    remember(u, age, '📈', `Organized a new shop (+${gain} members).`);
  }
  u.electionIn = (u.electionIn ?? 3) - 1;
  if (u.electionIn <= 0) resolveElection(ctx, u, rng);
}

/** Your year in the union: stipend for your post, standing, the officer's chair. */
function myYear(ctx) {
  const { state } = ctx;
  const mine = state.unions.mine;
  const u = myUnion(state);
  if (!mine || !u) return;
  const pay = rolePay(u, mine.role);
  if (pay) {
    ctx.earn(pay, `${u.name} — ${roleTitle(state, mine.role)}`, { wage: true });
    if (mine.role === 'president' && u.treasury >= pay) u.treasury -= pay;
  }
  if (mine.role !== 'member') ctx.stat('stress', rankOf(mine.role) >= rankOf('president') ? 5 : 2);
  // Standing slowly follows how the union is doing.
  bumpStanding(mine, (unionPower(u) - 45) / 15 + (mine.role === 'steward' ? 2 : 0));
}

/* ------------------------------------------------------------------ */
/* Contracts at your employer (called from the employee tick)          */
/* ------------------------------------------------------------------ */

/** Offer the bargaining committee brings back, raised by the union's power. */
export function contractOffer(state, u, rng) {
  return Math.max(1, Math.round((state.economy?.inflation ?? 0.025) * 100)) + rng.int(0, 2) + powerBonus(u);
}

/** As an officer you sit at the table yourself. */
export function bargainingPrompt(ctx, job, u, offer) {
  ctx.prompt({
    type: 'unions.bargain',
    icon: '🤝',
    title: `${u.name}: At the Table`,
    text: `The contract with ${job.employer.name} is up. Management's last offer is ${offer}% over three years. The union's power is ${unionPower(u)}/100 (strike fund ${money(u.strikeFund)}).`,
    options: [
      { id: 'settle', label: `🤝 Settle at ${offer}%` },
      { id: 'push', label: `💪 Push for ${offer + 2}%`, hint: 'Management may dig in' },
      { id: 'max', label: `✊ Demand ${offer + 5}%`, hint: u.strike ? 'Likely strike' : 'Arbitration' },
    ],
    data: { offer },
  });
}

/* ------------------------------------------------------------------ */
/* Unions in your businesses                                           */
/* ------------------------------------------------------------------ */

/** The union that organizes a business's workers: one representing its industry, or a general workers' union. */
export function businessUnion(state, biz) {
  const stateId = (REGIONS[biz.regionId ?? state.character.regionId] ?? REGIONS.midcity).state;
  if (biz.union?.unionId && state.unions?.byId?.[biz.union.unionId]) return state.unions.byId[biz.union.unionId];
  const profs = BUSINESS_TYPES[biz.typeId]?.professions ?? [];
  const cc = STATES[stateId]?.country;
  const general = localUnionName(cc, 'Workers United (SEIU)') ?? 'Workers United (SEIU)';
  const def = Object.values(catalogFor(cc)).find((c) => c.professions.some((p) => profs.includes(p))) ?? { name: general, strike: true, professions: [], chance: 0.3 };
  const u = unionFor(state, { name: def.name, strike: def.strike, stateId }, stateId);
  biz.union = { unionId: u.id, contractYearsLeft: biz.union?.contractYearsLeft ?? 3, lastRaise: biz.union?.lastRaise ?? null, grievances: 0 };
  return u;
}

/** What the local will ask for at contract time (percent). */
export const unionDemand = (state, u) => Math.max(2, Math.round((state.economy?.inflation ?? 0.025) * 100) + 1 + Math.round(unionPower(u) / 25));

/** A raise above inflation becomes a lasting labor-cost premium. */
function settle(biz, state, pct) {
  const real = Math.max(0.3, pct - Math.round((state.economy?.inflation ?? 0.025) * 100)) / 100;
  biz.staff.costPremium = Math.round((biz.staff.costPremium + real * 0.6) * 1000) / 1000;
  biz.union.lastRaise = pct;
  biz.union.contractYearsLeft = 3;
}

function strikeAt(ctx, biz, u, weeks, why) {
  biz.strike = { weeks };
  u.onStrike = { weeks, employer: biz.name };
  u.strikeFund = Math.max(0, u.strikeFund - Math.round(biz.staff.headcount * weeks * 400));
  biz.staff.morale = Math.max(0, biz.staff.morale - 10);
  remember(u, ctx.state.character.age, '✊', `Struck ${biz.name} for ${weeks} weeks${why ? ` (${why})` : ''}.`);
  ctx.log(`${u.name} struck ${biz.name}: ${weeks} weeks of picket lines. Expect a hit to next year's revenue.`, '✊', 'bad');
}

/**
 * The year for a unionized business: grievances, and every third year a new contract.
 * `decide`: true when the owner gets the call; otherwise management settles.
 */
export function businessUnionYear(ctx, biz, { decide = false } = {}) {
  const { state } = ctx;
  if (!biz.staff?.unionized) {
    if (biz.union) delete biz.union;
    return;
  }
  const rng = unionRng(state);
  const u = businessUnion(state, biz);
  if (biz.staff.morale < 45 && rng.chance(0.3)) {
    const cost = Math.round(Math.max(1, biz.staff.headcount) * rng.int(120, 400));
    biz.cash -= cost;
    biz.union.grievances = (biz.union.grievances ?? 0) + 1;
    ctx.log(`${biz.name}: the union won a grievance arbitration (${money(cost)} in back pay).`, '⚖️', 'warn');
  }
  biz.union.contractYearsLeft -= 1;
  if (biz.union.contractYearsLeft > 0) return;
  const demand = unionDemand(state, u);
  if (decide) {
    ctx.prompt({
      type: 'unions.bizContract',
      icon: '📜',
      title: `${biz.name}: Union Contract`,
      text: `The contract with ${u.name} is up. The union wants ${demand}% over three years. Its power: ${unionPower(u)}/100 · strike fund ${money(u.strikeFund)}.`,
      options: [
        { id: 'accept', label: `🤝 Agree to ${demand}%`, hint: 'Labor peace' },
        { id: 'counter', label: `📉 Counter at ${Math.max(1, demand - 2)}%`, hint: 'Smarts check · strike risk' },
        { id: 'lockout', label: '🔒 Lock them out', hint: 'Shut down until they fold' },
      ],
      data: { id: biz.id, demand },
    });
    return;
  }
  // Management bargains: usually a deal a point under the ask; sometimes a strike.
  if (u.strike && rng.chance(unionPower(u) / 400)) strikeAt(ctx, biz, u, rng.int(1, 5), 'talks broke down');
  settle(biz, state, Math.max(1, demand - 1));
  ctx.log(`${biz.name}'s managers signed a new ${u.name} contract (+${biz.union.lastRaise}% over three years).`, '📜');
}

function bizById(state, id) {
  return [state.business?.current, ...(state.business?.holdings ?? [])].find((b) => b?.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* Organizing your own workplace                                       */
/* ------------------------------------------------------------------ */

/**
 * A non-union workplace can be organized from the inside: sign coworkers up,
 * file for an election once a majority has signed (or win recognition at once
 * where card check is the law), survive the employer's campaign, and win the vote.
 *
 * state.unions.drive = { employerId, union, strike, support, filed, startAge, warned }
 */
export const DRIVE_SIGNUPS = 2;
const GENERIC_UNION = { name: 'Workers United (SEIU)', strike: true };

/** The union that would represent you: the one your career's workplaces usually have, or a general workers' union. */
export function driveUnion(job, countryId = currentCountry()) {
  const def = getProfession(job.professionId)?.union;
  // Abroad, the country's own union for that work (AFSCME and the IAFF are American).
  const name = def ? unionOfDay(localUnionName(countryId, def.name), eraYear()) : null;
  return name ? { name, strike: def.strike } : countryId && countryId !== 'US' ? { ...GENERIC_UNION, name: localUnionName(countryId, GENERIC_UNION.name) ?? 'a public-service union' } : def ? { name: unionOfDay(def.name, eraYear()) ?? 'a new union of your own', strike: def.strike } : GENERIC_UNION;
}

export function organizeEligibility(state) {
  const job = state.career.job;
  if (!job) return { ok: false, reason: 'You need a job' };
  if (job.employer.union) return { ok: false, reason: 'Your workplace already has a union' };
  if (job.abilities.includes('supervise')) return { ok: false, reason: 'Supervisors can\'t organize the bargaining unit' };
  if (job.sector !== 'private' && job.sector !== 'federal' && lawValue(state, 'publicBargaining') === false) return { ok: false, reason: 'State law bars public employees from bargaining' };
  if ((job.yearsAtEmployer ?? 0) < 1) return { ok: false, reason: 'Work there a year first' };
  if ((state.unions?.driveCooldownUntil ?? 0) > state.character.age) return { ok: false, reason: `The last drive failed — try again at ${state.unions.driveCooldownUntil}` };
  return { ok: true };
}

/** Odds of winning the election from here. */
export const electionWinChance = (state, d) => clamp(0.15 + (d.support - 50) / 40 + (lawValue(state, 'cardCheck') ? 0.15 : 0) - (rightToWork(state) ? 0.08 : 0), 0.05, 0.92);

function retaliation(ctx, d) {
  const { state } = ctx;
  const job = state.career.job;
  ctx.prompt({
    type: 'unions.fired', icon: '🚪', title: 'Fired for Organizing',
    text: `${job.employer.name} fired you, citing "performance." Everyone knows it's about the union. Firing an organizer is illegal under the National Labor Relations Act.`,
    options: [
      { id: 'charge', label: '⚖️ File an unfair-labor-practice charge', hint: 'Reinstatement and back pay if you win' },
      { id: 'leave', label: '🚶 Move on' },
    ],
    data: { employer: job.employer.name },
  });
}

/** The year for a drive: the employer's campaign, then the vote once filed. */
function driveYear(ctx) {
  const { state } = ctx;
  const d = state.unions?.drive;
  if (!d) return;
  const job = state.career.job;
  if (!job || job.employer.id !== d.employerId) {
    state.unions.drive = null;
    return;
  }
  const rng = unionRng(state);
  // The employer finds out sooner or later and fights it.
  if (d.support >= 25 || d.filed) {
    const hardball = job.sector === 'private' ? 0.12 : 0.03;
    if (!d.retaliated && rng.chance(hardball + (d.filed ? 0.06 : 0))) {
      d.retaliated = true;
      retaliation(ctx, d);
      return;
    }
    const lost = rng.int(2, 9);
    d.support = Math.max(0, d.support - lost);
    ctx.log(`${job.employer.name} held mandatory meetings about "the union's empty promises." Support slipped to ${d.support}%.`, '📽️', 'warn');
  }
  if (!d.filed) return;
  const won = rng.chance(electionWinChance(state, d));
  if (won) recognize(ctx, d, 'won the union election');
  else {
    state.unions.drive = null;
    state.unions.driveCooldownUntil = state.character.age + 2;
    job.coworkers = Math.max(0, job.coworkers - 5);
    ctx.log(`The union lost the election at ${job.employer.name} (${d.support}% had signed cards). You can try again in two years.`, '📉', 'bad');
  }
}

/** The union is in: a real bargaining unit, with you as a founding organizer. */
function recognize(ctx, d, how) {
  const { state } = ctx;
  const job = state.career.job;
  const stateId = homeState(state);
  job.employer.union = { name: d.union.name, strike: d.union.strike, duesRate: 0.013, agencyFee: !rightToWork(state), contractYearsLeft: 1, stateId };
  const u = unionFor(state, job.employer.union);
  u.members += Math.max(5, Math.round(EMPLOYER_HEADCOUNT[job.employer.size] ?? 40));
  u.shops += 1;
  remember(u, state.character.age, '✊', `Workers at ${job.employer.name} organized, led by ${state.character.firstName} ${state.character.lastName}.`);
  job.unionMember = true;
  syncMembership(ctx);
  const mine = state.unions.mine;
  if (mine) {
    mine.role = 'steward';
    mine.standing = Math.max(mine.standing, 75);
    mine.founder = true;
  }
  job.coworkers = Math.min(100, job.coworkers + 15);
  job.boss = Math.max(0, job.boss - 8);
  state.unions.drive = null;
  ctx.log(`You ${how}: ${job.employer.name} now has a union, ${u.name}. You're its first shop steward, and contract talks start next year.`, '✊', 'milestone');
  ctx.stat('happiness', 8);
}

const EMPLOYER_HEADCOUNT = { small: 15, medium: 60, large: 250, enterprise: 900 };

export const DriveActions = {
  /** Start talking to coworkers and a union. */
  startDrive(ctx) {
    const { state } = ctx;
    const check = organizeEligibility(state);
    if (!check.ok) return ctx.toast(check.reason, 'warn');
    if (state.unions?.drive) return;
    const job = state.career.job;
    const union = driveUnion(job);
    // Unhappy workplaces organize: how coworkers feel about you and about the job.
    const start = Math.round(clamp(10 + (job.coworkers - 50) / 4 + (60 - (job.department?.morale ?? job.boss ?? 60)) / 5, 5, 35));
    state.unions.drive = { employerId: job.employer.id, union, support: start, filed: false, startAge: state.character.age };
    ctx.log(`You quietly called ${union.name} about organizing ${job.employer.name}. ${start}% of your coworkers are already on board.`, '✊', 'good');
    return undefined;
  },
  /** Talk to coworkers, sign cards (twice a year). */
  signCards(ctx) {
    const { state } = ctx;
    const d = state.unions?.drive;
    const job = state.career.job;
    if (!d || !job) return;
    if (d.filed) return ctx.toast('The election is filed — now hold your majority.', 'info');
    if (yearlyCount(state, 'unions.cards') >= DRIVE_SIGNUPS) return ctx.toast('You\'ve talked to everyone you can this year.', 'warn');
    bumpYearly(state, 'unions.cards');
    const rng = unionRng(state);
    const gain = Math.round(clamp(rng.int(5, 12) + (job.coworkers - 50) / 10 + (state.stats.looks - 50) / 25 + (state.stats.smarts - 50) / 30, 2, 20));
    d.support = Math.min(95, d.support + gain);
    job.coworkers = Math.min(100, job.coworkers + 2);
    ctx.stat('stress', 2);
    ctx.log(`You spent evenings in break rooms and parking lots. ${d.support}% of your coworkers have signed union cards.`, '📝');
    // Card check: a signed majority is recognized without an election.
    if (d.support > 50 && lawValue(state, 'cardCheck')) return recognize(ctx, d, 'won recognition by card check');
    return undefined;
  },
  /** File for an election (a majority of cards makes it a real shot). */
  fileElection(ctx) {
    const { state } = ctx;
    const d = state.unions?.drive;
    if (!d || d.filed) return;
    if (d.support < 30) return ctx.toast('The labor board wants at least 30% of workers to have signed cards.', 'warn');
    d.filed = true;
    ctx.log(`You filed for a union election at ${state.career.job.employer.name} (${d.support}% signed). The vote is at year-end — expect the company to push back.`, '🗳️', 'milestone');
  },
  dropDrive(ctx) {
    if (!ctx.state.unions?.drive) return;
    ctx.state.unions.drive = null;
    ctx.log('You let the organizing drive go quiet.', '🤐');
  },
};

export const DriveResolvers = {
  fired(ctx, data, optionId) {
    const { state, rng } = ctx;
    const job = state.career.job;
    const d = state.unions?.drive;
    if (!job) return;
    if (optionId === 'charge' && rng.chance(0.6)) {
      // The NLRB orders you reinstated with back pay; coworkers see the company can be beaten.
      ctx.earn(Math.round(job.salary * 0.25), `Back pay — ${job.employer.name} (NLRB settlement)`, { wage: true });
      if (d) d.support = Math.min(95, d.support + 12);
      job.boss = Math.max(0, job.boss - 15);
      ctx.log(`The labor board ruled the firing illegal: you were reinstated with back pay, and support for the union jumped.`, '⚖️', 'good');
      return;
    }
    if (d) state.unions.drive = null;
    ctx.emit('career:resign', { reason: optionId === 'charge' ? 'Fired for union organizing (charge dismissed)' : 'Fired for union organizing', fired: true });
    ctx.log(optionId === 'charge' ? 'The labor board dismissed your charge. The drive collapsed without you.' : 'You moved on. The drive collapsed without you.', '🚪', 'bad');
  },
};

/* ------------------------------------------------------------------ */
/* Module                                                              */
/* ------------------------------------------------------------------ */

export const LaborUnions = {
  id: 'unions',
  order: 30.4,

  init(state) {
    state.unions ??= { seed: ((state.orgs?.seed ?? 7) ^ 0x5eed) >>> 0, byId: {}, seeded: {}, mine: null };
    state.unions.seeded ??= {};
  },

  setup(engine) {
    engine.bus.on('career:hired', ({ ctx }) => {
      if (ctx.state.character.age >= 16) seedUnions(ctx.state);
      const eu = ctx.state.career.job?.employer?.union;
      if (eu) unionFor(ctx.state, eu);
      const mu = memberUnion(ctx.state.career.job);
      if (mu && mu !== eu) unionFor(ctx.state, mu);
      syncMembership(ctx);
    });
    engine.bus.on('career:separated', ({ ctx }) => syncMembership(ctx));
    engine.bus.on('unions:sync', ({ ctx }) => syncMembership(ctx));
  },

  onAgeUp(ctx) {
    const { state } = ctx;
    if (state.character.age < 16) return;
    seedUnions(state);
    syncMembership(ctx);
    const rng = unionRng(state);
    const home = homeState(state);
    for (const u of Object.values(state.unions.byId)) if (u.stateId === home || u.id === state.unions.mine?.unionId) npcYear(ctx, u, rng);
    driveYear(ctx);
    myYear(ctx);
  },

  actions: {
    ...DriveActions,
    join(ctx) {
      ctx.emit('career:joinUnion', {});
    },
    /** Run for a union post at the next election (stewards are chosen at once). */
    run(ctx, role) {
      const { state } = ctx;
      const check = runEligibility(state, role);
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      const u = myUnion(state);
      const mine = state.unions.mine;
      if (role === 'chiefSteward') {
        mine.role = 'chiefSteward';
        mine.roleSince = state.character.age;
        bumpStanding(mine, 3);
        return ctx.log(`The stewards' committee chose you as ${roleTitle(state, 'chiefSteward')}: every grievance in the plant crosses your desk.`, '🦺', 'good');
      }
      if (role === 'steward') {
        mine.role = 'steward';
        mine.roleSince = state.character.age;
        bumpStanding(mine, 4);
        const job = state.career.job;
        if (job) job.coworkers = Math.min(100, job.coworkers + 6);
        return ctx.log(`Your coworkers chose you as their ${roleTitle(state, 'steward')} in ${u.name}.`, '🦺', 'good');
      }
      mine.candidacy = role;
      ctx.log(`You're running for ${roleTitle(state, role)} of ${u.name}. The ${UNION_ROLES[role].wide ? 'convention' : 'election'} is in ${u.electionIn} year${u.electionIn === 1 ? '' : 's'}.`, '🗳️');
      return undefined;
    },
    stepDown(ctx) {
      const { state } = ctx;
      const mine = state.unions?.mine;
      if (!mine || mine.role === 'member') return;
      const u = myUnion(state);
      if (mine.role === 'president') u.president = { name: u.vp, age: 50, years: 0, skill: 60 };
      ctx.log(`You stepped down as ${roleTitle(state, mine.role)} of ${u.name}.`, '✊');
      mine.role = 'member';
    },
    /** Organize a non-union shop in the industry. */
    organize(ctx) {
      const r = roleCheck(ctx);
      if (!r) return;
      const { state } = ctx;
      const { u, mine } = r;
      const cost = Math.round(clamp(u.members * 6, 15000, 250000));
      if (u.treasury < cost) return ctx.toast(`An organizing campaign costs ${money(cost)} — the treasury has ${money(u.treasury)}.`, 'warn');
      bumpYearly(state, 'unions.act');
      u.treasury -= cost;
      const rng = unionRng(state);
      const odds = clamp(0.3 + unionPower(u) / 250 + u.militancy / 400 + (state.stats.smarts - 50) / 400 - (rightToWork(state, u.stateId) ? 0.12 : 0) + (lawValue(state, 'cardCheck', u.stateId) ? 0.15 : 0), 0.1, 0.85);
      if (rng.chance(odds)) {
        const gain = Math.round(u.members * rng.float(0.04, 0.1));
        u.members += gain;
        u.shops += 1;
        u.density = Math.round(clamp(u.density + rng.float(0.01, 0.03), 0, 0.97) * 1000) / 1000;
        bumpStanding(mine, 6);
        remember(u, state.character.age, '📈', `Organized a new shop under ${state.character.firstName} ${state.character.lastName} (+${gain} members).`);
        ctx.log(`Your organizing drive won: ${gain} new members of ${u.name}.`, '✊', 'good');
      } else {
        bumpStanding(mine, -2);
        ctx.log(`The organizing drive lost the election after the employer's anti-union campaign (${money(cost)} spent).`, '📉', 'warn');
      }
    },
    /** Rallies, solidarity actions, contract campaigns. */
    mobilize(ctx) {
      const r = roleCheck(ctx);
      if (!r) return;
      bumpYearly(ctx.state, 'unions.act');
      r.u.militancy = Math.min(100, r.u.militancy + 10);
      bumpStanding(r.mine, 3);
      ctx.stat('stress', 3);
      ctx.log(`You led a ${r.u.name} rally. The membership is fired up (militancy ${r.u.militancy}).`, '📣', 'good');
    },
    /** Move money from the general fund into the strike fund. */
    strikeFund(ctx) {
      const r = roleCheck(ctx);
      if (!r) return;
      const amount = Math.round(r.u.treasury * 0.3);
      if (amount < 1000) return ctx.toast('The general fund is too thin.', 'warn');
      bumpYearly(ctx.state, 'unions.act');
      r.u.treasury -= amount;
      r.u.strikeFund += amount;
      ctx.log(`${r.u.name} moved ${money(amount)} into the strike fund (${money(r.u.strikeFund)}).`, '🏦');
    },
    /** President: set the dues rate. */
    dues(ctx, level) {
      const { state } = ctx;
      if (myRole(state) !== 'president' || !DUES_LEVELS[level]) return;
      const u = myUnion(state);
      const before = u.duesRate;
      u.duesRate = DUES_LEVELS[level].rate;
      if (u.duesRate > before) bumpStanding(state.unions.mine, -4);
      if (u.duesRate < before) bumpStanding(state.unions.mine, 3);
      const eu = memberUnion(state.career.job);
      if (eu) eu.duesRate = u.duesRate;
      ctx.log(`${u.name} set dues at ${(u.duesRate * 100).toFixed(1)}% of pay.`, '💵');
    },
    /** Endorse: your own campaign (with the union's PAC money), or the union's slate. */
    endorse(ctx) {
      const r = roleCheck(ctx);
      if (!r) return;
      const { state } = ctx;
      const { u } = r;
      bumpYearly(state, 'unions.act');
      const c = state.politics?.campaign;
      if (c && myRole(state) === 'president') {
        if (!c.endorsements.includes('labor')) c.endorsements.push('labor');
        const pac = Math.round(Math.min(u.treasury * 0.15, 2_000_000));
        u.treasury -= pac;
        c.funds += pac;
        c.laborPower = unionPower(u);
        ctx.log(`${u.name} endorsed your campaign and its PAC put in ${money(pac)}. Members will knock doors for you.`, '✊', 'good');
        return;
      }
      u.clout = Math.min(100, u.clout + 8);
      state.politics.laborVotes = (state.politics.laborVotes ?? 0) + 1;
      ctx.log(`${u.name} endorsed a slate of pro-labor candidates (clout ${u.clout}).`, '🗳️');
    },
    /** President: help yourself to the treasury. */
    embezzle(ctx) {
      const { state } = ctx;
      if (myRole(state) !== 'president') return;
      const u = myUnion(state);
      const take = Math.round(u.treasury * 0.1);
      if (take < 5000) return ctx.toast('Not enough in the treasury to skim unnoticed.', 'warn');
      u.treasury -= take;
      ctx.earn(take, 'Undisclosed income');
      ctx.emit('legal:offense', { offenseId: 'embezzlement', context: `skimming the ${u.name} treasury`, discovery: 0.3, evidence: 0.85 });
      ctx.log(`You skimmed ${money(take)} from ${u.name}'s treasury through padded expenses.`, '💼', 'warn');
    },
  },

  resolvers: {
    ...DriveResolvers,
    /** Your committee's move at the table. */
    bargain(ctx, data, optionId) {
      const { state, rng } = ctx;
      const job = state.career.job;
      const u = myUnion(state);
      if (!job || !u) return;
      const mine = state.unions.mine;
      const ask = optionId === 'settle' ? data.offer : optionId === 'push' ? data.offer + 2 : data.offer + 5;
      // Management's resistance falls with the union's power.
      const accept = optionId === 'settle' ? 1 : clamp((optionId === 'push' ? 0.45 : 0.15) + unionPower(u) / 200 + (state.stats.smarts - 50) / 300, 0.05, 0.95);
      if (rng.chance(accept)) {
        ctx.emit('career:raise', { pct: ask });
        u.lastSettlement = ask;
        bumpStanding(mine, optionId === 'settle' ? 1 : optionId === 'push' ? 5 : 9);
        remember(u, state.character.age, '📜', `Won a ${ask}% contract at ${job.employer.name}.`);
        ctx.log(`${job.employer.name} agreed: a ${ask}% contract for ${u.name}.`, '📜', 'good');
        return;
      }
      if (u.strike) {
        ctx.log('Management walked away from the table. The membership authorized a strike.', '✊', 'warn');
        ctx.prompt({
          type: 'career.strike', icon: '✊', title: 'On Strike!',
          text: `${u.name} walked out at ${job.employer.name}. As a union leader you're on the line.`,
          options: [{ id: 'picket', label: '✊ Lead the picket line' }, { id: 'cross', label: '🚶 Cross it', hint: 'Ends your union career', tone: 'danger' }],
          data: { offer: ask - 1 },
        });
      } else {
        const award = Math.max(1, data.offer + rng.int(0, 3));
        ctx.emit('career:raise', { pct: award });
        u.lastSettlement = award;
        ctx.log(`Talks failed; the arbitrator awarded ${award}%.`, '⚖️');
      }
    },
    bizContract(ctx, data, optionId) {
      const { state, rng } = ctx;
      const biz = bizById(state, data.id);
      if (!biz?.staff?.unionized) return;
      const u = businessUnion(state, biz);
      if (optionId === 'accept') {
        settle(biz, state, data.demand);
        biz.staff.morale = Math.min(100, biz.staff.morale + 6);
        return ctx.log(`You signed a ${data.demand}% contract with ${u.name}. Labor peace at ${biz.name}.`, '🤝', 'good');
      }
      if (optionId === 'counter') {
        const won = state.stats.smarts + rng.int(-20, 20) - unionPower(u) / 4 >= 40;
        if (won) {
          settle(biz, state, Math.max(1, data.demand - 2));
          return ctx.log(`The union took your counter: ${biz.union.lastRaise}% over three years.`, '📉', 'good');
        }
        if (u.strike && rng.chance(0.3 + unionPower(u) / 200)) strikeAt(ctx, biz, u, rng.int(2, 8), 'your counteroffer');
        settle(biz, state, data.demand);
        return ctx.log(`You ended up at ${data.demand}% anyway.`, '📜', 'warn');
      }
      // Lockout: weeks without revenue; a weak union folds, a strong one outlasts you.
      const weeks = rng.int(3, 10);
      strikeAt(ctx, biz, u, weeks, 'lockout');
      if (rng.chance(1 - unionPower(u) / 100)) {
        settle(biz, state, Math.max(1, data.demand - 4));
        u.militancy = Math.max(0, u.militancy - 10);
        ctx.log(`The locked-out workers came back at ${biz.union.lastRaise}%.`, '🔒', 'warn');
      } else {
        settle(biz, state, data.demand + 1);
        ctx.log(`The union outlasted the lockout and won ${biz.union.lastRaise}%.`, '✊', 'bad');
      }
      biz.staff.morale = Math.max(0, biz.staff.morale - 15);
      biz.reputation = Math.max(0, biz.reputation - 4);
      return undefined;
    },
  },
};

/** Year-end reconcile: whatever changed your job this year (leave, transfers, promotions), membership follows. */
export const UnionSync = {
  id: 'unionSync',
  order: 99,
  onAgeUp(ctx) {
    if (ctx.state.unions) syncMembership(ctx);
  },
};
