/**
 * The many agencies of the big cities, year by year (data in CityAgencies.js):
 *   - an agency renamed keeps you, under its new name (the Executive Protective Service becomes the
 *     Secret Service Uniformed Division in 1977);
 *   - an agency merged takes you with it (the Housing and Transit police into the NYPD in 1995, the
 *     city's EMS into the FDNY in 1996, the Library of Congress Police into the Capitol Police in 2009),
 *     with its new ranks;
 *   - a career the city doesn't have (a sheriff, a state police in the District) is closed there;
 *   - a lateral move to another agency in the same city, once a year, keeping a working rank;
 *   - the city's big days on duty (an inauguration, the marathon, an Olympics, a coronation) and loans
 *     to federal task forces (the JTTF from 1980 in New York, everywhere after 2001);
 *   - the scandals and reform commissions of the agency you serve in (CityScandals.js).
 */
import { addEraWorkRule, yearNow } from './Eras.js';
import { agencyById, agencyName, successorOf, noneHere, cityAgencies } from './CityAgencies.js';
import { BIG_DAYS, SCANDALS } from './CityScandals.js';
import { getProfession } from '../career/JobTrees.js';
import { levelById, ladderFor } from '../career/Ladder.js';
import { applyLevel, hire, leaveJob } from '../career/CareerEngine.js';
import { createEmployer } from '../career/Employers.js';
import { recalcSalary } from '../career/Compensation.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { clamp } from '../../core/Random.js';
import { PRIVATE_PRISONS_FROM } from './LocalAgencies.js';
import { sideRng } from '../org/Organizations.js';

// Private prisons only where and when a country contracted them out (none in most of the world).
addEraWorkRule((state, profession) => {
  if ((profession?.template ?? profession?.id) !== 'privatePrisons') return null;
  const from = PRIVATE_PRISONS_FROM[state.character?.countryId ?? 'US'];
  return from == null ? 'No private prisons here' : yearNow(state) < from ? `No private prisons here yet (from ${from})` : null;
});
addEraWorkRule((state, profession) => noneHere(state.character?.regionId, profession?.template ?? profession?.id));

const templateOf = (job) => getProfession(job.professionId)?.template ?? job.professionId;

/** Renames and mergers. */
function agencyYear(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const a = agencyById(job?.employer?.agencyId);
  if (!a) return;
  const y = yearNow(state);
  const now = agencyName(a, y);
  if (now) {
    if (now !== job.employer.name) {
      const was = job.employer.name;
      job.employer.name = now;
      ctx.log(`${was} became the ${now}.`, '🏛️', 'info');
    }
    return;
  }
  const next = successorOf(a, y);
  if (!next) return;
  const was = job.employer.name;
  job.employer = { ...job.employer, name: agencyName(next, y), agencyId: next.id, size: next.size };
  if (next.titles) {
    job.titleMap = { ...next.titles };
    job.employer.titleMap = { ...next.titles };
    const level = levelById(getProfession(job.professionId), job.levelId);
    if (level) { const { yearsInLevel } = job; applyLevel(job, level); job.yearsInLevel = yearsInLevel; }
  }
  ctx.log(`The ${was} was merged into the ${job.employer.name}. Your seniority came with you; your rank is now ${job.title}.`, '🏛️', 'milestone');
}

/** The other agencies of your city you could move to, for the career card. */
export function lateralOptions(state) {
  const job = state.career?.job;
  if (!job?.employer?.agencyId) return [];
  return cityAgencies(state.character.regionId, templateOf(job), yearNow(state)).filter((a) => a.id !== job.employer.agencyId);
}

/** The city's big days: a duty on them now and then, and a word about it. */
function bigDays(ctx) {
  const { state } = ctx;
  const rng = sideRng(state);
  const job = state.career?.job;
  const a = agencyById(job?.employer?.agencyId);
  if (!a) return;
  const y = yearNow(state);
  const day = (BIG_DAYS[state.character.regionId] ?? []).find((d) => (d.years ? d.years.includes(y) : d.every && y >= d.from && (y - d.from) % d.every === 0) && (!d.profs || d.profs.includes(a.prof)));
  if (!day || !rng.chance(day.years ? 0.9 : 0.35)) return;
  job.performance = Math.min(100, (job.performance ?? 55) + 2);
  ctx.earn(Math.round((job.salary ?? 0) * 0.04), `Overtime — ${day.name}`, { wage: true });
  ctx.log(day.text.replace('{agency}', job.employer.name), '🎆', 'good');
}

/** A loan to a federal task force: the JTTF (New York from 1980, everywhere after 2001), drugs and gangs. */
function taskForce(ctx) {
  const { state } = ctx;
  const rng = sideRng(state);
  const job = state.career?.job;
  const a = agencyById(job?.employer?.agencyId);
  if (!a || !['police', 'transitPolice', 'statePolice', 'sheriff', 'airportPolice'].includes(a.prof)) return;
  const y = yearNow(state);
  if (job.taskForce) {
    if (state.character.age >= job.taskForce.until) {
      ctx.log(`Your loan to the ${job.taskForce.name} ended. You came back with federal overtime, a deputation card in a drawer and friends at the FBI.`, '🗂️', 'info');
      job.performance = Math.min(100, (job.performance ?? 55) + 5);
      delete job.taskForce;
    } else ctx.earn(Math.round((job.salary ?? 0) * 0.1), `Federal overtime — ${job.taskForce.name}`, { wage: true });
    return;
  }
  const level = levelById(getProfession(job.professionId), job.levelId);
  if (!level || level.track === 'mgmt' || (job.yearsAtEmployer ?? 0) < 4 || (job.performance ?? 0) < 65 || state.prompts.some((p) => p.type === 'cityAgency.taskForce')) return;
  const forces = [
    ...(y >= (['nyc'].includes(state.character.regionId) ? 1980 : 2001) ? [['Joint Terrorism Task Force', 'Sworn as a special deputy U.S. marshal, you\'d work counter-terrorism cases out of the FBI field office.']] : []),
    ...(y >= 1973 ? [['DEA task force', 'Deputized by the DEA, working narcotics cases that cross the city line.']] : []),
    ...(y >= 1992 ? [['FBI Safe Streets Task Force', 'Gangs and violent crime with federal agents and federal charges.']] : []),
  ];
  if (!forces.length || !rng.chance(0.06)) return;
  const [name, text] = rng.pick(forces);
  ctx.prompt({ type: 'cityAgency.taskForce', icon: '🗂️', title: `A loan to the ${name}`, text: `Your commander put your name forward for a two-year loan to the ${name}. ${text}`, options: [{ id: 'go', label: '🗂️ Go', hint: 'Federal overtime and cases; two years away from your squad' }, { id: 'stay', label: '🏠 Stay in your unit' }], data: { name } });
}

/** The scandals and commissions of the agency you serve in, in their year. */
function scandals(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job?.employer?.agencyId) return;
  const y = yearNow(state);
  for (const s of SCANDALS) {
    if (s.year !== y || !s.agencies.includes(job.employer.agencyId) || state.prompts.some((p) => p.type === 'cityAgency.scandal')) continue;
    if ((job.seenScandals ?? []).includes(s.id)) continue;
    job.seenScandals = [...(job.seenScandals ?? []), s.id];
    ctx.prompt({ type: 'cityAgency.scandal', icon: s.icon ?? '📰', title: s.name, text: s.text, options: s.options.map(({ id, label, hint }) => ({ id, label, ...(hint ? { hint } : {}) })), data: { id: s.id } });
    return;
  }
}

/**
 * A named agency's employer takes the agency's size (saves made when the size came from elsewhere,
 * or before a correction: BTP was once "medium" and its command ranks went missing). The great
 * city forces keep the department tier they were given.
 */
export function syncAgencySize(state) {
  const e = state?.career?.job?.employer;
  const a = e?.agencyId ? agencyById(e.agencyId) : null;
  if (!a || a.size === 'enterprise' || e.size === a.size) return false;
  e.size = a.size;
  return true;
}

/**
 * A rung a save stood on that the career's ladder no longer has (a country's own ranks replaced the
 * inserted command ranks: Britain's "chief_cmd1" is now its Chief Superintendent): the rung of the same
 * title, else the highest one at or below the old grade.
 */
export function remapLevel(state) {
  const job = state?.career?.job;
  if (!job?.professionId) return false;
  let prof;
  try { prof = getProfession(job.professionId); } catch { return false; }
  if (prof.levels.some((l) => l.id === job.levelId)) return false;
  const title = job.baseTitle ?? job.title;
  const ladder = ladderFor(prof, job.employer?.size ?? 'large');
  const to = ladder.find((l) => l.title === title) ?? [...ladder].filter((l) => l.grade <= (job.grade ?? 0)).sort((a, b) => b.grade - a.grade)[0] ?? ladder.at(-1);
  if (!to) return false;
  if (job.titleMap) delete job.titleMap[job.levelId];
  applyLevel(job, to);
  return true;
}

export const CityAgencyModule = {
  id: 'cityAgency',
  // After the career's year (30).
  order: 30.3,
  init(state) { syncAgencySize(state); remapLevel(state); },
  onAgeUp(ctx) {
    syncAgencySize(ctx.state);
    agencyYear(ctx);
    scandals(ctx);
    bigDays(ctx);
    taskForce(ctx);
  },
  actions: {
    /** A lateral move to another agency in the city (once a year): a working rank carries over; command ranks start again as a sergeant. */
    transfer(ctx, agencyId) {
      const { state, rng } = ctx;
      const job = state.career?.job;
      const a = agencyById(agencyId);
      if (!job || !a || !lateralOptions(state).some((x) => x.id === agencyId)) return ctx.toast('Not an agency you can move to', 'warn');
      if (yearlyCount(state, 'cityAgency.transfer')) return ctx.toast('One lateral application a year', 'warn');
      bumpYearly(state, 'cityAgency.transfer');
      const y = yearNow(state);
      const name = agencyName(a, y);
      const odds = clamp(0.35 + ((job.performance ?? 55) - 55) / 80 - (job.warnings ?? 0) * 0.12, 0.05, 0.85);
      if (!rng.chance(odds)) return ctx.log(`The ${name} turned down your lateral application. Their background investigator called your sergeant.`, '📋', 'warn');
      const p = getProfession(job.professionId);
      const level = levelById(p, job.levelId);
      const target = level?.track === 'mgmt' && !['sergeant', 'deputy'].includes(level.id) ? levelById(p, 'sergeant') ?? level : level;
      const { step } = job;
      const was = job.employer.name;
      const years = job.yearsAtEmployer ?? 0;
      leaveJob(ctx, `Lateral transfer to the ${name}`);
      const nj = hire(ctx, { professionId: job.professionId, levelId: target.id, employer: createEmployer(rng, state, p, state.character.regionId, { agencyId }), step });
      if (!nj) return undefined;
      nj.lateralFrom = was;
      nj.priorService = years;
      recalcSalary(state, nj);
      return ctx.log(`You left the ${was} for the ${name}${target.id !== level?.id ? `, starting again as ${nj.title}` : ` as ${nj.title}`}. New patch, new academy week, the same city.`, '🏛️', 'milestone');
    },
  },
  resolvers: {
    taskForce(ctx, data, optionId) {
      const job = ctx.state.career?.job;
      if (!job || optionId !== 'go') return ctx.log('You stayed with your squad.', '🏠');
      job.taskForce = { name: data.name, until: ctx.state.character.age + 2 };
      return ctx.log(`You were sworn in on the ${data.name}: a federal ID, a desk in the field office, cases with agents.`, '🗂️', 'good');
    },
    scandal(ctx, data, optionId) {
      const s = SCANDALS.find((x) => x.id === data.id);
      const o = s?.options.find((x) => x.id === optionId);
      const job = ctx.state.career?.job;
      if (!o || !job) return undefined;
      for (const [k, v] of Object.entries(o.job ?? {})) job[k] = clamp((job[k] ?? 55) + v, 0, 100);
      for (const [k, v] of Object.entries(o.stats ?? {})) ctx.stat(k, v);
      if (o.fired) { ctx.log(o.text, '📰', 'bad'); return leaveJob(ctx, o.fired, { fired: true }); }
      return ctx.log(o.text, '📰', o.tone ?? 'info');
    },
  },
};
