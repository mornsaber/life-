/**
 * Who runs your department, and what happened to it.
 *
 *   Heads         every public employer has a head with a name, who retires or is replaced after
 *                 some years (the Bureau of Investigation's chiefs and the FBI's directors by name).
 *   Reorganisations  departments merge, split and change hands in their year: the Department of
 *                 Homeland Security (2003) took in Customs, Immigration, the Border Patrol, the Secret
 *                 Service and the TSA; the Post Office Department became the Postal Service (1971);
 *                 Britain's Customs and Excise and Inland Revenue became HMRC (2005), and so on.
 *                 You are carried along: your employer's name changes and the year is remembered.
 *   History       the Agencies tab lists your department's reorganisations up to now, and its head.
 *
 * state.publicService.heads[key] = { name, since }; state.publicService.deptLog = [{ year, text }].
 */
import { yearNow, getEraState, getLiveState } from '../world/Eras.js';
import { getProfession } from '../career/JobTrees.js';
import { agencyById } from '../world/CityAgencies.js';
import { sideRng } from '../org/Organizations.js';
import { randomName } from '../../core/State.js';

const fullName = (rng, y) => { const n = randomName(rng, rng.chance(y >= 1990 ? 0.3 : 0.05) ? 'female' : 'male'); return `${n.firstName} ${n.lastName}`; };

/** The Bureau of Investigation's chiefs and the FBI's directors: [from, name]. */
const FBI_HEADS = [[1908, 'Stanley W. Finch'], [1912, 'A. Bruce Bielaski'], [1919, 'William J. Flynn'], [1921, 'William J. Burns'], [1924, 'J. Edgar Hoover'], [1972, 'L. Patrick Gray (acting)'], [1973, 'Clarence M. Kelley'], [1978, 'William H. Webster'], [1987, 'William S. Sessions'], [1993, 'Louis J. Freeh'], [2001, 'Robert S. Mueller III'], [2013, 'James B. Comey'], [2017, 'Christopher A. Wray'], [2025, 'Kash Patel']];
const REAL_HEADS = { 'US:fbi': FBI_HEADS };
/** What the head of each kind of employer is called. */
const HEAD_TITLE = { fbi: 'Director', police: 'Commissioner', fire: 'Fire Commissioner', ministry: 'Permanent Secretary', centralBank: 'Governor', postal: 'Postmaster General', customs: 'Commissioner', immigration: 'Commissioner', parksRecreation: 'Commissioner of Parks', regulatory: 'Administrator' };

/**
 * Reorganisations: { year, cc, templates, text, rename?: [[pattern, replacement]] }. Templates are the
 * US ids whose national counterparts abroad carry them too (gb_borderPatrol is a borderPatrol).
 */
export const REORGS = [
  { year: 1903, cc: 'US', templates: ['immigration'], text: 'The Bureau of Immigration moved from the Treasury to the new Department of Commerce and Labor.' },
  { year: 1913, cc: 'US', templates: ['immigration'], text: 'Commerce and Labor split in two; immigration went to the new Department of Labor.' },
  { year: 1933, cc: 'US', templates: ['immigration'], text: 'Immigration and naturalization were merged into one service, the INS.', rename: [[/Bureau of Immigration(?: \([^)]*\))?/, 'Immigration and Naturalization Service']] },
  { year: 1940, cc: 'US', templates: ['immigration'], text: 'With war in Europe, the INS moved from Labor to the Department of Justice.' },
  { year: 1935, cc: 'US', templates: ['fbi'], text: 'The Division of Investigation became the Federal Bureau of Investigation.' },
  { year: 1930, cc: 'US', templates: ['federalPrisons'], text: 'Congress created the Federal Bureau of Prisons to run the federal penitentiaries.' },
  { year: 1947, cc: 'US', templates: ['defenseCivilian'], text: 'The National Security Act put the War and Navy Departments under one National Military Establishment, with a new Department of the Air Force.' },
  { year: 1949, cc: 'US', templates: ['defenseCivilian'], text: 'The National Military Establishment was renamed the Department of Defense.' },
  { year: 1953, cc: 'US', templates: ['benefitsClaims'], text: 'The Federal Security Agency became the Department of Health, Education, and Welfare; Social Security went with it.' },
  { year: 1980, cc: 'US', templates: ['benefitsClaims'], text: 'Education left HEW, which became the Department of Health and Human Services.' },
  { year: 1995, cc: 'US', templates: ['benefitsClaims'], text: 'The Social Security Administration became an independent agency again.' },
  { year: 1958, cc: 'US', templates: ['airTrafficControl'], text: 'After the Grand Canyon collision, the Federal Aviation Agency took over air traffic control.' },
  { year: 1967, cc: 'US', templates: ['airTrafficControl'], text: 'The FAA became the Federal Aviation Administration in the new Department of Transportation.' },
  { year: 1970, cc: 'US', templates: ['meteorology'], text: 'The Weather Bureau became the National Weather Service, in the new NOAA.' },
  { year: 1971, cc: 'US', templates: ['postal'], text: 'The Post Office Department became the United States Postal Service, an independent establishment; postmasters stopped being political appointments.' },
  { year: 1972, cc: 'US', templates: ['atf'], text: 'Alcohol, Tobacco and Firearms left the IRS as a bureau of its own in the Treasury.' },
  { year: 1973, cc: 'US', templates: ['dea'], text: 'The Bureau of Narcotics and Dangerous Drugs and the customs drug agents were merged into the new Drug Enforcement Administration.' },
  { year: 1977, cc: 'US', templates: ['nationalLab'], text: 'The Department of Energy took over the national laboratories from ERDA.' },
  { year: 1978, cc: 'US', templates: ['ministry', 'regulatory', 'benefitsClaims', 'oig'], text: 'The Civil Service Reform Act abolished the Civil Service Commission (from 1979 the Office of Personnel Management and the Merit Systems Protection Board) and created the Senior Executive Service.' },
  { year: 2003, cc: 'US', templates: ['customs', 'immigration', 'borderPatrol', 'usss', 'tsa'], text: 'Your agency moved into the new Department of Homeland Security, the biggest reorganisation of the government since 1947.', rename: [[/U\.S\. Customs Service/, 'U.S. Customs and Border Protection'], [/Immigration and Naturalization Service/, 'U.S. Citizenship and Immigration Services'], [/District Office$/, 'Field Office']] },
  { year: 2003, cc: 'US', templates: ['atf'], text: 'ATF moved from the Treasury to the Department of Justice and became the Bureau of Alcohol, Tobacco, Firearms and Explosives.' },
  // Britain
  { year: 1964, cc: 'GB', templates: ['defenseCivilian'], text: 'The Admiralty, the War Office and the Air Ministry were merged into a single Ministry of Defence.' },
  { year: 1968, cc: 'GB', templates: ['foreignService'], text: 'The Foreign Office and the Commonwealth Office merged into the Foreign and Commonwealth Office.' },
  { year: 1968, cc: 'GB', templates: ['ministry'], text: 'The Fulton Report condemned the generalist "cult of the amateur" and recommended unified grades and a Civil Service College.' },
  { year: 2005, cc: 'GB', templates: ['revenue'], text: 'HM Customs and Excise and the Inland Revenue were merged into HM Revenue and Customs.' },
  { year: 2012, cc: 'GB', templates: ['borderPatrol'], text: 'Border Force was split from the UK Border Agency as a law-enforcement command of the Home Office.' },
  { year: 2013, cc: 'GB', templates: ['fbi'], text: 'The Serious Organised Crime Agency was replaced by the National Crime Agency.' },
  { year: 1974, cc: 'GB', templates: ['municipalAdmin', 'planning', 'library', 'publicWorks', 'parksRecreation', 'councilInspector'], text: 'Local government reorganisation abolished the old county boroughs and urban districts; your council merged into a new district under a new county.' },
  { year: 1986, cc: 'GB', templates: ['municipalAdmin', 'planning'], text: 'The Greater London Council and the metropolitan counties were abolished.' },
  // Elsewhere
  { year: 1990, cc: 'DE', templates: ['ministry', 'defenseCivilian'], text: 'Reunification: the East German ministries were wound up and their staff vetted, transferred or let go.' },
  { year: 2003, cc: 'CA', templates: ['borderPatrol'], text: 'Customs, immigration enforcement and food inspection at the border were brought together in the Canada Border Services Agency.' },
  { year: 2015, cc: 'AU', templates: ['borderPatrol'], text: 'Customs and the immigration department were merged into the Australian Border Force.' },
];

const templateOf = (p) => p?.template ?? p?.id;
/** The key a head is filed under: the city agency, or the profession at its employer. */
const headKey = (job) => (job.employer?.agencyId ? `agency:${job.employer.agencyId}` : `${job.professionId}:${job.employer?.name ?? ''}`);
/** What your department's head is called. */
export function headTitle(job) {
  const a = agencyById(job.employer?.agencyId);
  if (a) return { police: 'Commissioner', fire: 'Fire Commissioner', transitPolice: 'Chief', federalPolice: 'Chief', sheriff: 'Sheriff' }[a.prof] ?? 'Chief';
  const t = templateOf(getProfession(job.professionId));
  // A council's head: the town clerk, then (from the 1974 reorganisation) a chief executive; America's city manager.
  if (['municipalAdmin', 'planning', 'library', 'publicWorks', 'parksRecreation', 'councilInspector', 'elections', 'waterUtility'].includes(t)) {
    const st = getLiveState() ?? getEraState();
    const cc = st?.character?.countryId ?? 'US';
    if (['GB', 'IE', 'AU', 'NZ'].includes(cc)) return !st || yearNow(st) >= 1974 ? 'Chief Executive' : 'Town Clerk';
    if (t === 'municipalAdmin') return 'City Manager';
  }
  // "Postmaster General" is America's (and Britain's until the Post Office became a corporation in 1969).
  if (t === 'postal') {
    const st = getLiveState() ?? getEraState();
    const cc = st?.character?.countryId ?? 'US';
    if (cc !== 'US' && !(cc === 'GB' && st && yearNow(st) < 1969)) return 'Chief Executive';
  }
  return HEAD_TITLE[t] ?? 'Director';
}
/** The head of your department now: { title, name, since }. */
export function headOf(state, job = state.career?.job) {
  if (!job) return null;
  const real = REAL_HEADS[`${state.character.countryId ?? 'US'}:${templateOf(getProfession(job.professionId))}`];
  const y = yearNow(state);
  if (real) { const row = real.filter(([from]) => from <= y).at(-1); if (row) return { title: headTitle(job), name: row[1], since: row[0] }; }
  const h = state.publicService?.heads?.[headKey(job)];
  return h ? { title: headTitle(job), ...h } : null;
}
/** Reorganisations that touched this kind of job here, up to this year (newest last). */
export function deptHistory(state, job = state.career?.job) {
  if (!job) return [];
  const cc = state.character.countryId ?? 'US';
  const t = templateOf(getProfession(job.professionId));
  const y = yearNow(state);
  return REORGS.filter((r) => r.cc === cc && r.templates.includes(t) && r.year <= y).sort((a, b) => a.year - b.year);
}

function yearOfHeads(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const p = job && getProfession(job.professionId);
  if (!p || !(p.intl || ['municipal', 'state', 'federal'].includes(p.sector))) return;
  if (REAL_HEADS[`${state.character.countryId ?? 'US'}:${templateOf(p)}`]) {
    const now = headOf(state);
    const was = job.lastHead;
    if (now && was && was !== now.name) ctx.log(`${now.name} became ${now.title} of the ${p.name.replace(/^U\.S\. /, '')}${was ? `, succeeding ${was}` : ''}.`, '🏛️', 'info');
    job.lastHead = now?.name;
    return;
  }
  const rng = sideRng(state);
  state.publicService.heads ??= {};
  const key = headKey(job);
  const h = state.publicService.heads[key];
  if (!h) { state.publicService.heads[key] = { name: fullName(rng, yearNow(state)), since: yearNow(state) - rng.int(0, 6) }; return; }
  if (yearNow(state) - h.since >= 4 && rng.chance(0.15)) {
    const name = fullName(rng, yearNow(state));
    ctx.log(`${h.name} stepped down as ${headTitle(job)} of ${job.employer.name}. ${name} took over.`, '🏛️', 'info');
    state.publicService.heads[key] = { name, since: yearNow(state) };
  }
}

function yearOfReorgs(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job) return;
  const y = yearNow(state);
  for (const r of deptHistory(state, job).filter((x) => x.year === y)) {
    for (const [re, to] of r.rename ?? []) job.employer.name = job.employer.name.replace(re, to);
    state.publicService.deptLog = [...(state.publicService.deptLog ?? []), { year: y, text: r.text }].slice(-20);
    ctx.log(r.text, '🏢', 'info');
  }
}

export const DepartmentsModule = {
  id: 'departments',
  // After the civil service's year (30.4).
  order: 30.5,
  onAgeUp(ctx) {
    ctx.state.publicService ??= {};
    yearOfReorgs(ctx);
    yearOfHeads(ctx);
  },
};
