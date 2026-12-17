/**
 * A city's departments: what the sanitation, public works, parks, health, hospitals and homeless-services
 * departments are called (by country, by city and by year), how they are organized (sanitation inside
 * public works, or a department of its own), and which of their uniformed units exist (a sanitation
 * police, a parks enforcement patrol, hospital and shelter police). Politics changes them: a mayor
 * merges or splits departments and creates or abolishes units; councils of other cities do it on their
 * own now and then.
 *
 *   New York   the Department of Street Cleaning (1881), the Department of Sanitation (1929), "The
 *              Strongest", with its own Sanitation Police; the Parks Enforcement Patrol (1981); the
 *              hospitals' police (1970) and the homeless shelters' (1993).
 *   Britain    the Local Board of Health's scavengers, then the corporation's Cleansing Department,
 *              Environmental Services from about 1990, Waste and Recycling in the 2000s; London's
 *              boroughs (not the LCC) collect its rubbish; borough parks police (Wandsworth's until 2012).
 *   Germany    the Städtisches Fuhramt, then the Stadtreinigung; France the service du nettoiement,
 *              then a direction de la propreté; Japan the Seisōkyoku; the Soviet city's Spetsavtobaza.
 *
 * state.world.govDepts[regionId] = { merged: { sanitation: 'works' }, units: { 'sanitation.police': { on, since } }, history: [{ year, text }] }
 */
import { yearNow, getLiveState } from './Eras.js';
import { setAgencyHooks, CITY_AGENCIES, agencyName, agencyById } from './CityAgencies.js';
import { PLANNED } from './OwnershipHistory.js';
import { REGIONS } from '../life/Regions.js';
import { STATES } from '../life/States.js';
import { executiveLevel, whereAt } from '../politics/Budgets.js';
import { cityName, createEmployer, setDeptNamer } from '../career/Employers.js';
import { getProfession } from '../career/JobTrees.js';
import { levelById } from '../career/Ladder.js';
import { applyLevel, hire, leaveJob } from '../career/CareerEngine.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { clamp, Random } from '../../core/Random.js';

/** Its own random stream (so this module's draws never shift anyone else's). */
const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 6007 + salt)) >>> 0);

/** The departments, and the careers they employ. */
export const DEPTS = {
  sanitation: { label: 'Sanitation', icon: '🗑️', profession: 'sanitation', mergeInto: 'works' },
  works: { label: 'Public Works', icon: '🚧', profession: 'publicWorks' },
  parks: { label: 'Parks', icon: '🌳', profession: 'parksRecreation', mergeInto: 'works' },
  health: { label: 'Public Health', icon: '🩺' },
  hospitals: { label: 'City Hospitals', icon: '🏥', countries: ['US'], from: 1900 },
  homeless: { label: 'Homeless Services', icon: '🛏️', countries: ['US'], from: 1985 },
};
const PROF_DEPT = Object.fromEntries(Object.entries(DEPTS).filter(([, d]) => d.profession).map(([k, d]) => [d.profession, k]));

/** Names by country: [from, name]; {city} is the city. Later rows replace earlier ones. */
const NAMES = {
  US: {
    sanitation: [[1850, '{city} Street Cleaning Bureau'], [1890, '{city} Street Cleaning Department'], [1920, '{city} Department of Sanitation'], [1990, '{city} Solid Waste Management Department']],
    works: [[1850, '{city} Board of Public Works'], [1900, '{city} Department of Public Works']],
    parks: [[1855, '{city} Board of Park Commissioners'], [1920, '{city} Department of Parks'], [1960, '{city} Parks and Recreation Department']],
    health: [[1866, '{city} Board of Health'], [1920, '{city} Department of Health']],
    hospitals: [[1900, '{city} Department of Hospitals']],
    homeless: [[1985, '{city} Office of Homeless Services']],
  },
  GB: {
    sanitation: [[1848, '{city} Local Board of Health (scavenging)'], [1875, '{city} Corporation Cleansing Department'], [1974, '{city} Council Cleansing Department'], [1990, '{city} Council Environmental Services'], [2005, '{city} Council Waste and Recycling Services']],
    works: [[1848, '{city} Borough Surveyor\'s Department'], [1900, '{city} Borough Engineer\'s Department'], [1974, '{city} Council Technical Services'], [2000, '{city} Council Highways and Transportation']],
    parks: [[1850, '{city} Parks Committee'], [1900, '{city} Parks Department'], [1990, '{city} Council Leisure Services'], [2005, '{city} Council Parks and Green Spaces']],
    health: [[1872, '{city} Medical Officer of Health\'s Department'], [1974, '{city} Council Environmental Health']],
  },
  DE: {
    sanitation: [[1850, 'Städtisches Fuhramt {city}'], [1950, 'Stadtreinigung {city}'], [1995, 'Abfallwirtschaftsbetrieb {city}']],
    works: [[1850, 'Stadtbauamt {city}'], [1970, 'Tiefbauamt {city}']],
    parks: [[1870, 'Gartenamt {city}'], [1990, 'Grünflächenamt {city}']],
    health: [[1934, 'Gesundheitsamt {city}']],
  },
  FR: {
    sanitation: [[1850, 'Service du balayage de {city}'], [1900, 'Service municipal du nettoiement de {city}'], [1985, 'Direction de la propreté de {city}']],
    works: [[1850, 'Service des travaux de la ville de {city}'], [1950, 'Direction de la voirie de {city}']],
    parks: [[1855, 'Service des promenades et plantations de {city}'], [1980, 'Direction des espaces verts de {city}']],
    health: [[1902, 'Bureau municipal d\'hygiène de {city}']],
  },
  JP: {
    sanitation: [[1900, '{city} Sanitation Section (Eiseika)'], [1950, '{city} Sanitation Bureau (Seisōkyoku)'], [2000, '{city} Environment Bureau']],
    works: [[1900, '{city} Civil Engineering Section'], [1950, '{city} Construction Bureau']],
    parks: [[1950, '{city} Parks Section']],
  },
  RU: {
    sanitation: [[1850, '{city} City Duma\'s sanitary carting'], [1930, '{city} Spetsavtobaza (sanitation trust)'], [1992, '{city} Spetsavtokhozyaistvo (municipal enterprise)']],
  },
};
const DEFAULT_NAMES = {
  sanitation: [[1850, '{city} Municipal Sanitation Department']],
  works: [[1850, '{city} Municipal Works Department']],
  parks: [[1880, '{city} Municipal Parks Department']],
  health: [[1900, '{city} Municipal Health Department']],
  hospitals: [[1900, '{city} Municipal Hospitals']],
  homeless: [[1985, '{city} Homeless Services']],
};
/** Cities with their own names: [from, until, name]. */
const CITY_NAMES = {
  nyc: {
    sanitation: [[1881, 1929, 'New York City Department of Street Cleaning'], [1929, 9999, 'New York City Department of Sanitation (DSNY)']],
    parks: [[1870, 1934, 'Department of Public Parks (New York)'], [1934, 9999, 'New York City Department of Parks & Recreation']],
    hospitals: [[1929, 1970, 'New York City Department of Hospitals'], [1970, 2015, 'New York City Health and Hospitals Corporation (HHC)'], [2015, 9999, 'NYC Health + Hospitals']],
    homeless: [[1993, 9999, 'NYC Department of Homeless Services']],
  },
  // London's rubbish is the boroughs' (the vestries before 1900), not the LCC's or the GLA's.
  london: {
    sanitation: [[1855, 1900, 'London Parish Vestry (dust and scavenging)'], [1900, 1965, 'London Metropolitan Borough Cleansing Department'], [1965, 1990, 'London Borough Cleansing Department'], [1990, 9999, 'London Borough Environmental Services']],
  },
  // The Tokyo Metropolis (1943) ran the 23 wards' rubbish until it passed to the wards in 2000.
  tokyo: {
    sanitation: [[1943, 2000, 'Tokyo Metropolitan Sanitation Bureau (Seisōkyoku)'], [2000, 9999, 'Tokyo 23 Wards Clean Association']],
  },
};
/** The department's union, where it is known by name. */
// (The Uniformed Sanitationmen's Association's founding year is not certain to us: it bargained for
// the DSNY by the 1950s, so from 1950 here; before that the department's own union is not named.)
const DEPT_UNIONS = { nyc: { sanitation: [1950, 'Uniformed Sanitationmen\'s Association, Teamsters Local 831'] } };
/** A department's nickname or line. */
const DEPT_NOTES = { nyc: { sanitation: '"The Strongest": the biggest sanitation department in the world, picking up some 12,000 tons a day.' } };

/** The uniformed units politics can create or abolish. */
export const UNITS = {
  'sanitation.police': { dept: 'sanitation', label: 'Sanitation Police', countries: ['US'], from: 1970, name: (deptN) => `${deptN.replace(/ \(DSNY\)$/, '')} Police`, abbr: 'Sanitation Police' },
  'parks.enforcement': { dept: 'parks', label: 'Parks police', countries: ['US', 'GB'], from: 1900, name: (deptN, city, cc) => (cc === 'GB' ? `${city} Parks Police` : `${city} Parks Enforcement Patrol`), abbr: 'Parks Police' },
  'hospitals.police': { dept: 'hospitals', label: 'Hospital police', countries: ['US'], from: 1970, name: (deptN) => `${deptN} Police`, abbr: 'Hospital Police' },
  'homeless.police': { dept: 'homeless', label: 'Shelter police', countries: ['US'], from: 1990, name: (deptN) => `${deptN} Police`, abbr: 'Shelter Police' },
};

const ccOf = (regionId) => REGIONS[regionId]?.country ?? 'US';
const recordOf = (state, regionId, create = false) => {
  const all = state?.world?.govDepts;
  if (!create) return all?.[regionId] ?? null;
  state.world.govDepts ??= {};
  return (state.world.govDepts[regionId] ??= { merged: {}, units: {}, history: [] });
};
const pickRow = (rows, y) => [...rows].reverse().find(([from]) => y >= from) ?? null;

/** Does this department exist here in year y (homeless services are an American thing of the 1980s on)? */
export function deptExists(regionId, key, y) {
  const d = DEPTS[key];
  const cc = ccOf(regionId);
  if (CITY_NAMES[regionId]?.[key]?.some(([from, until]) => y >= from && y < until)) return true;
  if (d.countries && !d.countries.includes(cc)) return false;
  return y >= (d.from ?? 1850);
}

/** The department's own name, before any merger. */
function ownName(regionId, key, y) {
  const city = CITY_NAMES[regionId]?.[key]?.find(([from, until]) => y >= from && y < until);
  if (city) return city[2];
  const cc = ccOf(regionId);
  const planned = PLANNED[cc] && y >= PLANNED[cc][0] && y < PLANNED[cc][1];
  const table = NAMES[cc]?.[key] ?? (planned ? NAMES.RU[key] : null) ?? DEFAULT_NAMES[key];
  const row = pickRow(table, y) ?? table[0];
  return row[1].replace('{city}', cityName(regionId));
}

/** What a department is called in a city in a year — inside another one if the city merged them. */
export function deptName(state, regionId, key, y = yearNow(state)) {
  const into = recordOf(state, regionId)?.merged?.[key];
  if (into) {
    const host = ownName(regionId, into, y);
    return ccOf(regionId) === 'US' ? `${host} — Bureau of ${DEPTS[key].label}` : `${host} (${DEPTS[key].label.toLowerCase()} division)`;
  }
  return ownName(regionId, key, y);
}

export const deptUnion = (regionId, key, y = 9999) => { const u = DEPT_UNIONS[regionId]?.[key]; return u && y >= u[0] ? u[1] : null; };

/**
 * The machinery of government above the city: services a governor or a national government can fold
 * into one body, and split again. Some did, in their year — Texas's Department of Public Safety (1935)
 * took in the Highway Patrol and the Rangers; Canada's Border Services Agency (2003), Australia's
 * Border Force (2015) and Britain's UK Border Agency (2008) joined customs and immigration — and any
 * government here can do it, or undo it.
 */
export const MACHINERY = {
  border: { level: 'national', label: 'A single border agency (customs and immigration)', profs: ['customs', 'immigration', 'borderPatrol'], from: 1945,
    name: (cc) => ({ GB: 'UK Border Agency', CA: 'Canada Border Services Agency', AU: 'Australian Border Force', NZ: 'New Zealand Customs and Immigration Service', US: 'U.S. Customs and Border Protection' }[cc] ?? 'the National Border Agency') },
  publicSafety: { level: 'state', label: 'A Department of Public Safety (state police, game wardens, state fire)', profs: ['statePolice', 'gameWarden', 'stateFire'], from: 1930,
    name: (cc, stateName) => `${stateName ?? 'State'} Department of Public Safety` },
};
const machKey = (level, where) => `${level}:${where}`;
/** Is this machinery merge in force where you live? */
export function machineryOn(state, id) {
  const m = MACHINERY[id];
  const where = whereAt(state, m.level);
  return Boolean(state.world?.machinery?.[machKey(m.level, where)]?.[id]);
}
function machineryName(state, id) {
  const m = MACHINERY[id];
  const cc = state.character.countryId ?? 'US';
  return m.name(cc, STATES[whereAt(state, 'state')]?.name);
}
export function setMachinery(ctx, id, on) {
  const { state } = ctx;
  const m = MACHINERY[id];
  const key = machKey(m.level, whereAt(state, m.level));
  state.world.machinery ??= {};
  state.world.machinery[key] = { ...(state.world.machinery[key] ?? {}), [id]: on ? yearNow(state) : null };
  const name = machineryName(state, id);
  const who = m.level === 'state' ? STATES[whereAt(state, 'state')]?.name ?? 'The state' : 'The government';
  note(ctx, state.character.regionId, on ? `${who} merged its services into one body: the ${name}.` : `${who} broke up the ${name}; its services went back to their own departments.`, on ? '🧩' : '🪓');
  // Staff of the services go with it.
  const job = state.career?.job;
  if (job && m.profs.includes(job.professionId) && job.sector !== 'private') {
    if (on) { job.employer.preMerge ??= job.employer.name; job.employer.name = name; }
    else if (job.employer.preMerge) { job.employer.name = job.employer.preMerge; delete job.employer.preMerge; }
  }
}

/** For createEmployer: the department a municipal career works for here. */
setDeptNamer((state, profession, regionId) => {
  // A state or national service folded into a merged body hires under its name.
  const mach = Object.entries(MACHINERY).find(([id, m]) => m.profs.includes(profession.id) && state?.character && machineryOn(state, id));
  if (mach) return { key: null, name: machineryName(state, mach[0]) };
  if (profession.sector !== 'municipal') return null;
  const key = PROF_DEPT[profession.id];
  if (!key || !state?.character) return null;
  const y = yearNow(state);
  if (!deptExists(regionId, key, y)) return null;
  // Abroad, only where the country has its own table (or the city does); at home always.
  const cc = ccOf(regionId);
  if (cc !== 'US' && !NAMES[cc]?.[key] && !CITY_NAMES[regionId]?.[key] && !(PLANNED[cc] && NAMES.RU[key])) return null;
  return { key, name: deptName(state, regionId, key, y), union: deptUnion(regionId, key, y) };
});

/* ------------------------------------------------------------------ */
/* Units                                                               */
/* ------------------------------------------------------------------ */

const staticUnit = (regionId, unit) => (CITY_AGENCIES[regionId] ?? []).find((a) => a.unit === unit) ?? null;
/** Does a unit exist here this year (its history, as politics changed it)? */
export function unitExists(state, regionId, unit, y = yearNow(state)) {
  const set = recordOf(state, regionId)?.units?.[unit];
  if (set) return set.on && y >= set.since;
  const a = staticUnit(regionId, unit);
  return Boolean(a && agencyName(a, y));
}
/** Could this city have the unit at all (country, era, department)? */
export function unitPossible(regionId, unit, y) {
  const u = UNITS[unit];
  return Boolean(u && u.countries.includes(ccOf(regionId)) && y >= u.from && deptExists(regionId, u.dept, y));
}
/** The agency a created unit becomes (a city that never had one). */
function dynamicAgency(state, regionId, unit) {
  const set = recordOf(state, regionId)?.units?.[unit];
  const u = UNITS[unit];
  if (!set?.on || !u || staticUnit(regionId, unit)) return null;
  const name = u.name(ownName(regionId, u.dept, set.since), cityName(regionId), ccOf(regionId));
  return { id: `dyn.${regionId}.${unit}`, prof: 'police', names: [[set.since, 9999, name]], size: 'medium', weight: 0.4, abbr: u.abbr, unit, note: `Created by City Hall in ${set.since}.` };
}

setAgencyHooks({
  allow: (regionId, a, y) => {
    if (!a.unit) return true;
    const st = getLiveState();
    const set = recordOf(st, regionId)?.units?.[a.unit];
    return !set || (set.on && y >= set.since);
  },
  extra: (regionId) => {
    const st = getLiveState();
    const units = recordOf(st, regionId)?.units ?? {};
    return Object.keys(units).map((u) => dynamicAgency(st, regionId, u)).filter(Boolean);
  },
  byId: (id) => {
    const m = /^dyn\.([^.]+)\.(.+)$/.exec(String(id ?? ''));
    return m ? dynamicAgency(getLiveState(), m[1], m[2]) : null;
  },
});

/* ------------------------------------------------------------------ */
/* Changes                                                             */
/* ------------------------------------------------------------------ */

function note(ctx, regionId, text, icon = '🏛️', tone = 'info') {
  const rec = recordOf(ctx.state, regionId, true);
  rec.history = [...rec.history, { year: yearNow(ctx.state), text }].slice(-12);
  ctx.log(text, icon, tone);
}

/** Merge a department into public works, or split it out again. */
export function setMerged(ctx, regionId, key, on) {
  const rec = recordOf(ctx.state, regionId, true);
  const y = yearNow(ctx.state);
  const before = deptName(ctx.state, regionId, key, y);
  if (on) rec.merged[key] = DEPTS[key].mergeInto;
  else delete rec.merged[key];
  const after = deptName(ctx.state, regionId, key, y);
  note(ctx, regionId, on ? `${cityName(regionId)} folded its ${before} into public works: it is now the ${after}.` : `${cityName(regionId)} made ${DEPTS[key].label.toLowerCase()} a department of its own again: the ${after}.`);
}

/** Create or abolish a unit. */
export function setUnit(ctx, regionId, unit, on) {
  const rec = recordOf(ctx.state, regionId, true);
  const y = yearNow(ctx.state);
  const u = UNITS[unit];
  const a = staticUnit(regionId, unit);
  const name = a && agencyName(a, y) ? agencyName(a, y) : u.name(ownName(regionId, u.dept, y), cityName(regionId), ccOf(regionId));
  rec.units[unit] = { on, since: y };
  note(ctx, regionId, on ? `${cityName(regionId)} created the ${name}: uniformed peace officers for the ${DEPTS[u.dept].label.toLowerCase()} department.` : `${cityName(regionId)} abolished the ${name}. Its officers go to the main police force.`, on ? '🚓' : '✂️');
}

/** Your unit was abolished: you go over to the city's main police force, rank and seniority kept. */
function abolishedUnit(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const a = agencyById(job?.employer?.agencyId);
  if (!a?.unit) return;
  const regionId = state.character.regionId;
  if (unitExists(state, regionId, a.unit)) return;
  const y = yearNow(state);
  const main = (CITY_AGENCIES[regionId] ?? []).filter((x) => x.prof === a.prof && !x.unit && !x.hidden && agencyName(x, y)).sort((p, q) => q.weight - p.weight)[0];
  const was = job.employer.name;
  if (main) {
    job.employer = { ...job.employer, name: agencyName(main, y), agencyId: main.id, size: main.size };
    if (main.titles) { job.titleMap = { ...main.titles }; job.employer.titleMap = { ...main.titles }; } else { delete job.titleMap; delete job.employer.titleMap; }
    const level = levelById(getProfession(job.professionId), job.levelId);
    if (level) { const { yearsInLevel } = job; applyLevel(job, level); job.yearsInLevel = yearsInLevel; }
    return ctx.log(`The ${was} was abolished. You were absorbed into the ${job.employer.name} as ${job.title}.`, '✂️', 'milestone');
  }
  const p = getProfession(job.professionId);
  const levelId = job.levelId;
  leaveJob(ctx, `The ${was} was abolished`, { fired: false });
  const nj = hire(ctx, { professionId: p.id, levelId, employer: createEmployer(sideRng(state, 17), state, p, regionId) });
  if (nj) ctx.log(`The ${was} was abolished. You went over to the ${nj.employer.name}.`, '✂️', 'milestone');
}

/** Your department renamed or merged: your employer's name follows. */
function renamed(ctx) {
  const job = ctx.state.career?.job;
  const key = job?.employer?.dept;
  if (!key || job.employer.agencyId) return;
  const regionId = ctx.state.character.regionId;
  if (job.employer.cityName && job.employer.cityName !== cityName(regionId)) return;
  const now = deptName(ctx.state, regionId, key);
  if (now === job.employer.name) return;
  const was = job.employer.name;
  job.employer.name = now;
  ctx.log(`The ${was} is now the ${now}.`, '🏛️', 'info');
}

/** Other cities' councils (and yours, when you aren't mayor) reorganize now and then. */
function npcMachinery(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const mine = executiveLevel(state.politics?.office?.id);
  const rng = sideRng(state, 77);
  for (const [id, m] of Object.entries(MACHINERY)) {
    if (y < m.from || m.level === mine || (m.level === 'state' && (state.character.countryId ?? 'US') !== 'US')) continue;
    const on = machineryOn(state, id);
    if (rng.chance(on ? 0.01 : 0.003)) return setMachinery(ctx, id, !on);
  }
  return undefined;
}
function npcReorg(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const regionId = state.character.regionId;
  if (y < 1900 || isMayor(state)) return;
  const rng = sideRng(state, 34);
  const rec = recordOf(state, regionId);
  // Sanitation in and out of public works (a budget crunch merges, a new mayor splits).
  if (deptExists(regionId, 'sanitation', y) && rng.chance(rec?.merged?.sanitation ? 0.02 : 0.004)) return setMerged(ctx, regionId, 'sanitation', !rec?.merged?.sanitation);
  for (const unit of Object.keys(UNITS)) {
    if (!unitPossible(regionId, unit, y)) continue;
    const has = unitExists(state, regionId, unit, y);
    const historic = Boolean(staticUnit(regionId, unit));
    if (rng.chance(has ? (historic ? 0.002 : 0.01) : 0.0015)) return setUnit(ctx, regionId, unit, !has);
  }
  return undefined;
}

export const isMayor = (state) => /mayor/i.test(state.politics?.office?.id ?? '');

/** What a mayor can change this year: [{ id, label, hint }]. */
export function mayorReorgs(state) {
  if (!isMayor(state)) return [];
  const regionId = state.character.regionId;
  const y = yearNow(state);
  const rec = recordOf(state, regionId);
  const out = [];
  for (const [key, d] of Object.entries(DEPTS)) {
    if (!d.mergeInto || !deptExists(regionId, key, y)) continue;
    out.push(rec?.merged?.[key]
      ? { id: `split|${key}`, label: `🪓 Make ${d.label.toLowerCase()} its own department`, hint: 'A commissioner of its own; a bigger payroll' }
      : { id: `merge|${key}`, label: `🧩 Fold ${d.label.toLowerCase()} into public works`, hint: 'Saves on overheads; the union will call it a takeover' });
  }
  for (const [unit, u] of Object.entries(UNITS)) {
    if (!unitPossible(regionId, unit, y)) continue;
    out.push(unitExists(state, regionId, unit, y)
      ? { id: `abolish|${unit}`, label: `✂️ Abolish the ${u.label.toLowerCase()}`, hint: 'Its officers go to the police department' }
      : { id: `create|${unit}`, label: `🚓 Create a ${u.label.toLowerCase()}`, hint: 'Peace officers of the department: enforcement, and a payroll' });
  }
  return out;
}

/** The city's departments this year, for the Agencies tab. */
export function cityDepartments(state, regionId = state.character.regionId) {
  const y = yearNow(state);
  return Object.entries(DEPTS).filter(([key]) => deptExists(regionId, key, y)).map(([key, d]) => ({
    key, label: d.label, icon: d.icon, name: deptName(state, regionId, key, y), merged: Boolean(recordOf(state, regionId)?.merged?.[key]),
    union: deptUnion(regionId, key, y), note: DEPT_NOTES[regionId]?.[key] ?? (key === 'homeless' && y >= 1987 ? 'Most shelters and outreach are run by charities under city contracts, paid for in part by federal money from the McKinney Act of 1987.' : null),
    units: Object.entries(UNITS).filter(([unit, u]) => u.dept === key && unitExists(state, regionId, unit, y)).map(([unit, u]) => {
      const a = staticUnit(regionId, unit) ?? dynamicAgency(state, regionId, unit);
      return { unit, name: (a && agencyName(a, y)) ?? u.label };
    }),
  }));
}
export const deptChanges = (state, regionId = state.character.regionId) => recordOf(state, regionId)?.history ?? [];

export const GovDepartmentsModule = {
  id: 'govDept',
  // After the city's agencies (30.3): renames and abolitions land on this year's job.
  order: 30.4,
  onAgeUp(ctx) {
    npcReorg(ctx);
    npcMachinery(ctx);
    abolishedUnit(ctx);
    renamed(ctx);
  },
  actions: {
    /** The mayor reorganizes: 'merge|sanitation', 'split|sanitation', 'create|sanitation.police', 'abolish|parks.enforcement'. */
    reorg(ctx, arg) {
      const { state } = ctx;
      if (!isMayor(state)) return ctx.toast('Only the mayor can reorganize the city\'s departments', 'warn');
      if (yearlyCount(state, 'govDept.reorg')) return ctx.toast('One reorganization a year', 'warn');
      const pick = mayorReorgs(state).find((o) => o.id === arg);
      if (!pick) return ctx.toast('Not possible here', 'warn');
      bumpYearly(state, 'govDept.reorg');
      const [verb, what] = String(arg).split('|');
      const regionId = state.character.regionId;
      const office = state.politics.office;
      const fiscal = state.publicService?.city;
      const shift = { merge: [2, 4], split: [1, -4], create: [2, -3], abolish: [-2, 3] }[verb];
      if (office) office.approval = Math.round(clamp((office.approval ?? 50) + shift[0], 0, 100));
      if (fiscal) fiscal.fiscalHealth = Math.round(clamp(fiscal.fiscalHealth + shift[1], 0, 100));
      if (verb === 'merge' || verb === 'split') setMerged(ctx, regionId, what, verb === 'merge');
      else setUnit(ctx, regionId, what, verb === 'create');
      abolishedUnit(ctx);
      renamed(ctx);
      return undefined;
    },
  },
  resolvers: {},
};
/** A governor or national leader reorganizes: 'border' or 'publicSafety' (merge, or split if merged). */
GovDepartmentsModule.actions.machinery = (ctx, id) => {
  const { state } = ctx;
  const m = MACHINERY[id];
  if (!m || executiveLevel(state.politics?.office?.id) !== m.level) return ctx.toast(`Only the ${m?.level === 'state' ? 'governor' : 'head of government'} can do that`, 'warn');
  if (yearNow(state) < m.from) return ctx.toast('Not in this era', 'warn');
  if (yearlyCount(state, 'govDept.machinery')) return ctx.toast('One reorganization a year', 'warn');
  bumpYearly(state, 'govDept.machinery');
  return setMachinery(ctx, id, !machineryOn(state, id));
};
/** What an executive at your level could merge or split this year. */
export function machineryChoices(state) {
  const level = executiveLevel(state.politics?.office?.id);
  const y = yearNow(state);
  return Object.entries(MACHINERY).filter(([, m]) => m.level === level && y >= m.from).map(([id, m]) => ({ id, label: `${machineryOn(state, id) ? '🪓 Break up' : '🧩 Create'}: ${m.label}`, on: machineryOn(state, id), name: machineryName(state, id) }));
}
