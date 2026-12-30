/**
 * Education engine: admissions, enrollment (full- or part-time), tuition
 * funding (employer tuition assistance, GI Bill, need-based aid, loans),
 * GPA, graduation and multiple degrees.
 *
 * state.education = {
 *   degrees:  [{ type, programId, major, schoolId, gpa, year, honors }],
 *   enrolled: { programId, schoolId, major, pace: 'full'|'part', progress, gpa, yearsAttended, studiedThisYear } | null,
 *   giBillYearsUsed,
 * }
 */
import { studyBlock } from '../world/Regimes.js';
import { wageScale } from '../economy/EraEconomy.js';
import { hasTech, subjectRight, eraStudyBlock, giBillExists, studentLoansExist, programIdInEra, majorInEra, PRESENT_PROGRAM_FROM } from '../world/Eras.js';
import { yellowRibbon } from '../military/Transition.js';
import { meetsEducation, netWorth, yearlyCount, bumpYearly, highestDegree, hasFelony } from '../../core/State.js';
import { clamp } from '../../core/Random.js';
import { SCHOOLS, MAJORS, PROGRAMS, majorsFor, degreeLabel } from './Catalog.js';
import { residencyYears } from '../life/Regions.js';
import { campusGpaAdjustment } from '../campus/Network.js';
import { prepBonus, inK12 } from './K12.js';
import { localTuition, undergradEntryYears, shortCycleOffered } from '../world/Education.js';

/** A program's entry requirement where you live (law and medicine are first degrees in most countries). */
/** Professional schools that took students straight from school until about 1910 (law, medicine, dentistry, divinity, pharmacy, veterinary). */
const DIRECT_PROFESSIONAL = ['jd', 'md', 'do', 'dds', 'pharmd', 'dvm', 'seminary', 'imd'];
export const PROFESSIONAL_AFTER_DEGREE_FROM = 1910;
/** When each professional school first insisted on a completed bachelor's degree (before: a year or two
 *  of college, or straight from school): medicine about 1930, law and dentistry about 1950, vets 1960. */
const AFTER_DEGREE_FROM = { md: 1930, do: 1930, jd: 1950, dds: 1950, dvm: 1960, pharmd: 1990, seminary: 1940, imd: 1930 };
const afterDegreeFrom = (programId) => AFTER_DEGREE_FROM[programId] ?? PROFESSIONAL_AFTER_DEGREE_FROM;
const CERTIFICATE_UNTIL = { dpt: 1960, mot: 1960, crnaProgram: 1960 };
export function requiresFor(state, programId, cc = state?.character?.countryId) {
  const req = undergradEntryYears(cc === 'US' ? undefined : cc, programId) ? { level: 'highschool' } : PROGRAMS[programId].requires;
  const y = state ? yearNow(state) : 9999;
  // Before the 1940s colleges set their own entrance examinations: nobody asked for a diploma.
  if (req?.level === 'highschool' && !req.majors && y < 1945) return null;
  // Therapy and anaesthesia were certificates, taken after school (or nursing), until about 1960.
  if (CERTIFICATE_UNTIL[programId] > y) return y < 1945 ? null : { level: 'highschool' };
  // Before about 1910 law and medical schools took students straight from school.
  if (DIRECT_PROFESSIONAL.includes(programId) && y < afterDegreeFrom(programId)) return y < 1945 ? null : { level: 'highschool' };
  return req;
}
import { stateIdOf } from '../life/Regions.js';
import { internationalTuition, onTemporaryVisa, visaEligibility, IMMIGRATION, freeMovementTo } from '../world/Immigration.js';
import { COUNTRIES, localizeTerms, isCitizen, citizenshipsOf } from '../world/Countries.js';
import { universityOf, defaultUniversity, offers, placeOf } from './Universities.js';
import { REGIONS, changeRegion } from '../life/Regions.js';
import { arrive, bannedFrom } from '../world/Migration.js';
import { showResult } from '../life/ResultCards.js';
import { yearNow, tuitionEraFactor } from '../world/Eras.js';
import { eraScale } from '../economy/EraEconomy.js';
import { mbaFrom } from './BusinessSchools.js';

/** A university by id, or the local stand-in for one of the old school-type ids ('state', 'elite'…). */
export function resolveSchool(state, id, programId = null, major = null) {
  return universityOf(id) ?? (SCHOOLS[id] && state ? defaultUniversity(state, id, programId, major) : null);
}
const homeCountry = (state) => state.character.countryId ?? 'US';
/** Whether studying there means moving: another city (or country); online and offshore programs don't. */
export const movesYou = (state, uni) => Boolean(uni?.region) && (uni.region !== state.character.regionId);
/** The right to study in the university's country without a student visa. */
/** Segregated universities (world/History.js registers the rule; it can't be imported here without a cycle). */
let segregationHook = null;
export const setSegregationHook = (fn) => { segregationHook = fn; };
const mayStudyIn = (state, cc) => cc === homeCountry(state) || isCitizen(state, cc) || Boolean(freeMovementTo(citizenshipsOf(state), cc) ?? subjectRight(state, cc));

export const GI_BILL = { maxYears: 4, annualCap: 28000, minService: 3 };
const APPLICATIONS_PER_YEAR = 4;

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

export function lastGpa(state) {
  const graded = state.education.degrees.filter((d) => d.gpa);
  return graded.length ? graded[graded.length - 1].gpa : 3.0;
}

/** Military Tuition Assistance cap per year. */
export const MILITARY_TA = 4500;

export function giBillEligible(state) {
  if (!giBillExists(state)) return false;
  // (US service, used in the US.)
  const honorable = state.military.history.filter((h) => ['honorable', 'retired', 'medical'].includes(h.discharge) && (h.nation ?? 'US') === 'US' && (state.character.countryId ?? 'US') === 'US');
  const years = honorable.reduce((sum, h) => sum + h.yearsOfService - (h.priorYears ?? 0), 0);
  const used = state.education.giBillYearsUsed ?? 0;
  // Benefits transferred by a parent who served.
  if (used < (state.education.giBillTransferred ?? 0)) return true;
  return years >= GI_BILL.minService && used < GI_BILL.maxYears;
}

/**
 * Partial credit from programs you left without finishing (dropped out,
 * dismissed, expelled, incarcerated): courses passed with a C or better
 * transfer. Bachelor's programs accept up to 3 years from another
 * bachelor's or 2 from an associate's; credit older than 10 years counts half.
 */
const TRANSFER_RULES = {
  bachelor: { bachelor: 3, associate: 2 },
  associate: { associate: 1.5, bachelor: 1.5 },
};

export function transferCredit(state, programId) {
  const program = PROGRAMS[programId];
  const rules = TRANSFER_RULES[program.type] ?? { [program.type]: program.years - 0.5 };
  let best = { years: 0, credit: null };
  for (const c of state.education.credits ?? []) {
    const cap = c.programId === programId ? Math.max(rules[c.type] ?? 0, program.years - 1) : rules[c.type];
    if (!cap) continue;
    const decay = state.character.age - c.age > 10 ? 0.5 : 1;
    const years = Math.min(cap, Math.floor(c.years * decay * 2) / 2);
    if (years > best.years) best = { years, credit: c };
  }
  return best;
}

/** Years a program will take for this student (transfer credit, second degrees). */
/** Degree lengths that differ from the US: three-year bachelor's under the Bologna system and its cousins, the one-year English master's. */
const BACHELOR_YEARS = { GB: 3, DE: 3, FR: 3, IT: 3, NL: 3, SE: 3, CH: 3, AT: 3, BE: 3, DK: 3, NO: 3, PL: 3, AU: 3, NZ: 3, IN: 3, ZA: 3, IL: 3, MT: 3 };
const MASTER_YEARS = { GB: 1, IE: 1, AU: 1.5 };
const degreeYears = (cc, programId, p) => (programId === 'bachelor' ? BACHELOR_YEARS[cc] : ['master', 'mba'].includes(programId) ? MASTER_YEARS[cc] : null) ?? p.years;

export function programYears(state, programId, major, uni = null) {
  const p = PROGRAMS[programId];
  const cc = uni?.country ?? state.character.countryId ?? 'US';
  // Scotland's bachelor's degrees run four years.
  const scottish = cc === 'GB' && REGIONS[uni?.region]?.state === 'GB-SCT';
  let years = undergradEntryYears(cc === 'US' ? undefined : cc, programId) ?? (scottish ? p.years : degreeYears(cc, programId, p));
  if (programId === 'bachelor') {
    if (state.education.degrees.some((d) => d.type === 'bachelor')) years = 2; // second bachelor's
    else if (state.education.degrees.some((d) => d.type === 'associate')) years = 2; // transfer credit
  }
  const extra = YEAR_HOOKS.reduce((sum, h) => sum + (h(state, programId, major) ?? 0), 0);
  return Math.max(Math.min(1, years), years - transferCredit(state, programId).years - extra);
}

/** Other modules can shorten programs (AP credit, master's credit…): (state, programId, major) → years off. */
export const YEAR_HOOKS = [];

/** Leaving a program early banks the credit you earned (half if your GPA was below 2.0). */
function bankCredit(state, e) {
  if (!e || e.progress <= 0) return;
  const program = PROGRAMS[e.programId];
  const years = Math.floor(e.progress * (e.gpa >= 2 ? 1 : 0.5) * 2) / 2;
  if (years <= 0) return;
  const credits = (state.education.credits ??= []);
  const existing = credits.find((c) => c.programId === e.programId);
  if (existing && existing.years >= years) return;
  if (existing) credits.splice(credits.indexOf(existing), 1);
  credits.push({ programId: e.programId, type: program.type, years, gpa: e.gpa, schoolId: e.schoolId, age: state.character.age });
}

/** Applications sent this year, and how many a system allows (UCAS: five choices; elsewhere a handful). */
export const applicationsThisCycle = (state) => (state.education.applications ?? []).filter((a) => a.age === state.character.age).length;
export const applicationCap = (state, programId) => (homeCountry(state) === 'GB' && PROGRAMS[programId]?.type === 'bachelor' ? 5 : homeCountry(state) === 'US' ? 10 : 6);
export const APPLICATION_FEE = 75;

/** A university record for an id or type, even where no real one exists (an ad-hoc stand-in). */
export function uniOrType(state, id, programId, major = null) {
  const uni = resolveSchool(state, id, programId, major);
  if (uni) return uni;
  const s = SCHOOLS[id];
  return s ? { id, name: s.name, type: id, region: null, prestige: s.prestige ?? 1, country: homeCountry(state), pro: [] } : null;
}

/**
 * Getting there: a move to the university's city, and abroad a student visa first.
 * Returns false if you can't go (the visa was refused).
 */
function attend(ctx, uni) {
  const { state, rng } = ctx;
  if (!movesYou(state, uni)) return true;
  const place = placeOf(uni);
  if (uni.country !== homeCountry(state)) {
    let visa = null;
    if (!isCitizen(state, uni.country)) {
      if (freeMovementTo(citizenshipsOf(state), uni.country)) visa = 'freeMovement';
      else {
        const v = visaEligibility(state, uni.country, 'student');
        if (!v.ok) { ctx.toast(`Student visa: ${v.reason}`, 'warn'); return false; }
        ctx.spend(v.fee, 'Student visa application', { allowDebt: true });
        if (!rng.chance(v.odds)) {
          ctx.log(`${COUNTRIES[uni.country].name} refused your student visa. Your place at ${uni.name} lapsed.`, '🛂', 'bad');
          return false;
        }
        visa = 'student';
      }
    }
    arrive(ctx, uni.country, { visa, reason: `You moved to ${place} to study at ${uni.name}.` });
    if (state.character.regionId !== uni.region) changeRegion(ctx, uni.region, '', { voluntary: true, crossBorder: true });
    return true;
  }
  const job = state.career.job;
  if (job && !job.remote) ctx.emit('career:resign', { reason: `Moved to ${place} for university` });
  if (state.housing?.properties?.some((p) => p.use === 'primary')) ctx.emit('housing:leavingPrimary', { decision: 'rent' });
  ctx.spend(Math.round(1500 * wageScale(ctx.state)), 'Moving to university', { allowDebt: true });
  changeRegion(ctx, uni.region, `You packed up and moved to ${place} for university.`, { voluntary: true });
  return true;
}

/** Start a program at a university (after an offer, or straight in at an open-admission college). */
/** Take up an offer: start now if you're free to, or when you finish where you are. */
function acceptOffer(ctx, a) {
  const { state } = ctx;
  const uni = universityOf(a.universityId);
  if (!uni) return undefined;
  const check = enrollmentEligibility(state, a.programId, uni.id, a.major, { applying: true });
  const free = (check.ok || /applications a year|Already applied/.test(check.reason)) && !state.education.enrolled;
  if (!free) {
    for (const x of state.education.applications ?? []) x.accepted = false;
    a.accepted = true;
    return ctx.log(`You accepted ${uni.name}'s offer. You'll start when you've finished ${state.education.enrolled ? 'your current course' : 'school'}.`, '🎓', 'good');
  }
  state.education.applications = [];
  return startEnrollment(ctx, { programId: a.programId, uni, major: a.major, pace: a.pace });
}

export function startEnrollment(ctx, { programId, uni, major, pace }) {
  const { state } = ctx;
  if (!attend(ctx, uni)) return false;
  const program = PROGRAMS[programId];
  const totalYears = programYears(state, programId, major, uni);
  const transfer = transferCredit(state, programId);
  if (transfer.credit) state.education.credits = state.education.credits.filter((c) => c !== transfer.credit);
  state.education.enrolled = { programId, schoolId: uni.type, universityId: uni.id, prestige: uni.prestige, major, pace: pace === 'part' ? 'part' : 'full', progress: 0, totalYears, gpa: 0, yearsAttended: 0, studiedThisYear: false };
  const label = degreeLabel({ programId, major, type: program.type });
  ctx.log(`You enrolled at ${uni.name}${uni.region ? ` (${placeOf(uni)})` : ''}, ${pace === 'part' ? 'part-time' : 'full-time'}: ${label}.${transfer.years ? ` ${transfer.years} yr of transfer credit applied.` : ''}`, SCHOOLS[uni.type]?.icon ?? '🎓', 'milestone');
  ctx.emit('education:enrolled', { programId, schoolId: uni.type, universityId: uni.id, major });
  ctx.toast(`Enrolled: ${label}`, 'good');
  return true;
}

/**
 * Admissions add-ons from other modules (the MCAT for medical school, …):
 * { eligibility(state, programId) → reason | null, boost(state, programId, schoolId) → Δ odds }.
 */
export const ADMISSION_HOOKS = [];

export function enrollmentEligibility(state, programId, schoolId, major, { applying = false } = {}) {
  const p = PROGRAMS[programId];
  const uni = resolveSchool(state, schoolId, programId, major);
  const typeId = uni?.type ?? schoolId;
  const school = SCHOOLS[typeId];
  if (!p || !school || (uni ? !offers(uni, programId, major) : !p.schools.includes(typeId))) return { ok: false, reason: 'Not offered there' };
  if (!applying && uni && uni.country !== homeCountry(state) && !uni.offshore && !mayStudyIn(state, uni.country)) {
    if (bannedFrom(state, uni.country)) return { ok: false, reason: `Barred from ${COUNTRIES[uni.country]?.name}` };
    const v = visaEligibility(state, uni.country, 'student');
    if (!v.ok) return { ok: false, reason: `Student visa: ${v.reason}` };
  }
  if (uni?.type === 'online' && !hasTech(state, 'internet')) return { ok: false, reason: 'No online universities yet' };
  const eraBlock = eraStudyBlock(state, { uni });
  if (eraBlock) return { ok: false, reason: eraBlock };
  // Programmes and majors that didn't exist yet (the MBA before 1908, Computer Science before 1965).
  if (!programIdInEra(state, programId)) return { ok: false, reason: `Not offered yet (from about ${PRESENT_PROGRAM_FROM[programId]})` };
  // Harvard's MBA was 1908; abroad it came with the post-war business schools (education/BusinessSchools.js).
  if (['mba', 'jdmba'].includes(programId) && yearNow(state) < mbaFrom(uni?.country ?? homeCountry(state))) return { ok: false, reason: `No MBA here yet (from about ${mbaFrom(uni?.country ?? homeCountry(state))})` };
  if (major && !majorInEra(state, major)) return { ok: false, reason: 'That subject isn\'t taught yet' };
  const segregated = segregationHook?.(state, uni);
  if (segregated) return { ok: false, reason: segregated };
  if (uni && movesYou(state, uni) && state.military.service?.component === 'active') return { ok: false, reason: 'On active duty: study online or near your base' };
  if (programId === 'associate' && !shortCycleOffered(state.character.countryId)) return { ok: false, reason: 'Not offered in this country' };
  if (p.usOnly && (state.character.countryId ?? 'US') !== 'US') return { ok: false, reason: 'Not offered in this country' };
  if (state.character.age < (applying ? 16 : 17)) return { ok: false, reason: 'Too young' };
  const cur = state.education.enrolled;
  // Applying for next year is allowed in your final year.
  if (cur && !(applying && cur.totalYears - cur.progress <= 1)) return { ok: false, reason: 'Already enrolled' };
  if (state.legal.incarceration) return { ok: false, reason: 'Incarcerated' };
  const closed = p.type !== 'vocational' && p.type !== 'certificate' ? studyBlock(state, uni?.country) : null;
  if (closed) return { ok: false, reason: closed };
  // High-school seniors apply in their final year.
  const senior = applying && requiresFor(state, programId, uni?.country)?.level === 'highschool' && inK12(state) && state.character.age >= 16;
  if (!senior && !meetsEducation(state, requiresFor(state, programId, uni?.country))) return { ok: false, reason: ['md', 'do'].includes(programId) ? 'Needs science major or pre-med post-bacc' : `Needs ${p.requires.level === 'bachelor' ? "a bachelor's" : 'a diploma'}` };
  if (!majorsFor(programId).includes(major ?? null)) return { ok: false, reason: 'Pick a major' };
  if (state.education.degrees.some((d) => d.programId === programId && (d.major ?? null) === (major ?? null))) return { ok: false, reason: 'Already earned' };
  if (p.minSmarts && state.stats.smarts < p.minSmarts) return { ok: false, reason: `Needs ${p.minSmarts}+ smarts` };
  // Grade-point averages for entry came with degree-first professional schools.
  if (p.minGpa && !(DIRECT_PROFESSIONAL.includes(programId) && yearNow(state) < afterDegreeFrom(programId)) && lastGpa(state) < p.minGpa) return { ok: false, reason: `Needs ${p.minGpa.toFixed(1)}+ GPA` };
  if (school.academy) {
    if (state.character.age > 23) return { ok: false, reason: 'Academies admit ages 17–23' };
    if (hasFelony(state) || state.education.degrees.some((d) => d.type === 'bachelor')) return { ok: false, reason: 'Not eligible for an academy appointment' };
    if (state.stats.fitness < 55 || state.stats.health < 50) return { ok: false, reason: 'Fails the candidate fitness assessment' };
    if (!state.campus?.nomination) return { ok: false, reason: (state.character.countryId ?? 'US') === 'US' ? 'Needs a congressional nomination' : 'Pass the entrance selection first' };
  }
  for (const h of ADMISSION_HOOKS) {
    const reason = h.eligibility?.(state, programId, schoolId);
    if (reason) return { ok: false, reason };
  }
  if (!applying && yearlyCount(state, 'education.apply') >= APPLICATIONS_PER_YEAR) return { ok: false, reason: 'Application limit this year' };
  if (applying && applicationsThisCycle(state) >= applicationCap(state, programId)) return { ok: false, reason: `${applicationCap(state, programId)} applications a year${homeCountry(state) === 'GB' ? ' (UCAS)' : ''}` };
  if (applying && (state.education.applications ?? []).some((a) => a.programId === programId && a.universityId === uni?.id)) return { ok: false, reason: 'Already applied there' };
  return { ok: true };
}

/** Admission odds (0–1) at a given school. */
/** Graduate admission rates by program type, scaled by how selective the university is (prestige 0–3). */
const GRAD_RATE = { master: 0.45, doctorate: 0.15, professional: 0.12, certificate: 0.7 };
const PRESTIGE_RATE = [1.8, 1.3, 1, 0.55];

/** How strong an applicant you are, 0–100: ability, grades and (abroad) the school-leaving exam. */
export function applicantStrength(state, programId) {
  const college = state.education.degrees.some((d) => ['associate', 'bachelor', 'master'].includes(d.type));
  const gpa = college ? lastGpa(state) : state.k12?.gpa ?? lastGpa(state);
  return clamp(state.stats.smarts * 0.55 + gpa * 11, 0, 100);
}

/**
 * University places of the era: how many young people went to university then, against today's
 * half (UK, US, France, loosely: 2–4% in 1900, 7% in 1930, 15% in 1950, 30% in 1970). Degree
 * admissions are scaled by it; certificates and trade programmes are not.
 */
const UNI_SHARE = [[1800, 0.015], [1900, 0.035], [1930, 0.07], [1950, 0.15], [1970, 0.3], [1990, 0.42], [2005, 0.5]];
const DEGREE_TYPES = ['bachelor', 'master', 'doctorate', 'phd', 'md', 'jd', 'jdmba', 'mba', 'dds', 'dvm', 'pharmd'];
export function eraPlaces(state) {
  const y = yearNow(state);
  const i = UNI_SHARE.findIndex(([yr]) => yr > y);
  if (i === -1) return 1;
  if (i === 0) return UNI_SHARE[0][1] / 0.5;
  const [y0, a] = UNI_SHARE[i - 1];
  const [y1, b] = UNI_SHARE[i];
  return Math.min(1, (a + ((b - a) * (y - y0)) / (y1 - y0)) / 0.5);
}
const eraDegree = (state, programId, chance) => (DEGREE_TYPES.includes(PROGRAMS[programId]?.type) ? chance * eraPlaces(state) : chance);

export function admissionChance(state, programId, schoolId) {
  return eraDegree(state, programId, admissionChanceToday(state, programId, schoolId));
}
function admissionChanceToday(state, programId, schoolId) {
  // A real university uses its own selectivity; a bare school type ('state', 'elite') the type's bar.
  const uni = universityOf(schoolId);
  if (uni?.accept != null) return universityChance(state, programId, uni);
  const school = SCHOOLS[schoolId];
  const p = PROGRAMS[programId];
  const bar = Math.max(school.admission, p.minSmarts ?? 0) + (school.prestige >= 3 && p.type !== 'certificate' ? 8 : 0);
  const score = state.stats.smarts + (lastGpa(state) - 3) * 12;
  const expelled = state.campus?.expelledAge != null ? 0.25 : 0;
  const prep = state.education.degrees.some((d) => ['bachelor', 'associate', 'master'].includes(d.type)) ? 0 : prepBonus(state);
  const extra = ADMISSION_HOOKS.reduce((sum, h) => sum + (h.boost?.(state, programId, schoolId) ?? 0), 0);
  return clamp(0.5 + (score - bar) / 25 - expelled + prep + extra, school.admission === 0 ? 1 : 0.03, 0.98);
}

/**
 * Odds of an offer from a real university: its acceptance rate shifted by how your
 * application compares with its typical applicant. An average student is a coin toss at a
 * 50% school; a top student gets into a 4% school about four times in ten.
 */
function universityChance(state, programId, uni) {
  const p = PROGRAMS[programId];
  const type = uni.type;
  const firstDegree = ['bachelor', 'associate'].includes(p.type) || Boolean(undergradEntryYears(uni.country, programId));
  if (uni.accept >= 1 && firstDegree && !p.minSmarts) return 1;
  if (['community', 'technical', 'online'].includes(type) && !p.minSmarts) return 1;
  const rate = firstDegree ? uni.accept : clamp((GRAD_RATE[p.type] ?? 0.4) * PRESTIGE_RATE[uni.prestige ?? 1], 0.02, 0.9);
  const center = 62 + (p.minSmarts ? Math.max(0, p.minSmarts - 55) / 2 : 0) + (firstDegree ? 0 : 6);
  const odds = (rate / (1 - Math.min(0.97, rate))) * Math.exp((applicantStrength(state, programId) - center) / 10);
  const expelled = state.campus?.expelledAge != null ? 0.25 : 0;
  const prep = firstDegree && !state.education.degrees.some((d) => ['bachelor', 'associate', 'master'].includes(d.type)) ? prepBonus(state) : 0;
  const extra = ADMISSION_HOOKS.reduce((sum, h) => sum + (h.boost?.(state, programId, type) ?? 0), 0);
  return clamp(odds / (1 + odds) - expelled + prep + extra * 0.6, 0.005, 0.97);
}

export const OUT_OF_STATE_MULTIPLIER = 2.5;

/** Public schools charge out-of-state tuition until you've lived in the state a year. */
export function isInState(state) {
  return residencyYears(state) >= 1;
}

/** A year's tuition, as charged in its year: today's fees scaled to the era's (Eras.tuitionEraFactor) and its wages. */
export function annualTuition(programId, schoolId, state = null) {
  const base = baseTuition(programId, schoolId, state);
  if (!state?.character || !base) return base;
  const uni = universityOf(schoolId);
  const school = SCHOOLS[uni?.type ?? schoolId];
  const cc = uni?.country ?? state.character.countryId ?? 'US';
  return Math.round(base * tuitionEraFactor(state, school?.public !== false, cc) * eraScale(state, 'wage'));
}
function baseTuition(programId, schoolId, state = null) {
  const uni = universityOf(schoolId);
  if (uni && state) return universityTuition(state, programId, uni);
  const school = SCHOOLS[uni?.type ?? schoolId];
  schoolId = uni?.type ?? schoolId;
  // Abroad: the country's own fees (free in Germany, Scotland and Philippine state universities).
  const local = state?.character?.countryId ? localTuition(state.character.countryId, stateIdOf(state), schoolId) : null;
  // International students on a visa pay more (or the out-of-state rate in the US).
  if (local != null) return internationalTuition(state, Math.round(local * PROGRAMS[programId].costFactor), PROGRAMS[programId].costFactor);
  const outOfState = state && school.public && (!isInState(state) || onTemporaryVisa(state));
  return Math.round(school.tuition * PROGRAMS[programId].costFactor * (outOfState ? OUT_OF_STATE_MULTIPLIER : 1));
}

/** A real university's yearly fees: US sticker prices (in-state or not), elsewhere the country's own fees. */
function universityTuition(state, programId, uni) {
  const p = PROGRAMS[programId];
  const cc = uni.country;
  const local = cc !== 'US' ? localTuition(cc, REGIONS[uni.region]?.state ?? null, uni.type) : null;
  const foreigner = !mayStudyIn(state, cc) || onTemporaryVisa(state);
  if (local != null) {
    const price = Math.round(local * p.costFactor);
    if (!foreigner) return price;
    const rule = IMMIGRATION[cc]?.intlTuition ?? {};
    return Math.round(Math.max(price * (rule.mult ?? 1), (rule.floor ?? 0) * p.costFactor));
  }
  const base = uni.t ?? SCHOOLS[uni.type]?.tuition ?? 0;
  const publicUni = SCHOOLS[uni.type]?.public || uni.oos;
  const inState = !foreigner && REGIONS[uni.region]?.state === stateIdOf(state) && isInState(state);
  const price = publicUni && uni.region && !inState ? uni.oos ?? base * OUT_OF_STATE_MULTIPLIER : base;
  return Math.round(price * p.costFactor);
}

/* ------------------------------------------------------------------ */
/* Engine                                                              */
/* ------------------------------------------------------------------ */

function fundTuition(ctx, e) {
  const { state } = ctx;
  const program = PROGRAMS[e.programId];
  let due = Math.round(annualTuition(e.programId, e.universityId ?? e.schoolId, state) * (e.pace === 'part' ? 0.5 : 1));
  const notes = [];
  e.giBillThisYear = false;
  if (!due) return notes;
  // Graduate assistantships waive tuition.
  if (e.tuitionWaiver) return ['tuition waived (graduate assistantship)'];

  if (SCHOOLS[e.schoolId]?.needBasedAid && netWorth(state) < 150000) {
    const aid = Math.round(due * 0.6);
    due -= aid;
    notes.push(`$${aid.toLocaleString()} need-based aid`);
  }
  // A 529 college fund (from a parent) pays first.
  if (state.education.fund529 > 0) {
    const covered = Math.min(due, state.education.fund529);
    state.education.fund529 -= covered;
    due -= covered;
    notes.push(`$${covered.toLocaleString()} from your 529 plan`);
  }
  // Merit, athletic, honors and ROTC scholarships (campus module) — some need a minimum GPA.
  for (const s of state.campus?.scholarships ?? []) {
    if (due <= 0) break;
    const covered = Math.min(due, s.full ? due : s.annual);
    due -= covered;
    s.received = (s.received ?? 0) + covered;
    notes.push(`$${covered.toLocaleString()} ${s.name}`);
  }
  if (giBillEligible(state)) {
    const covered = Math.min(due, GI_BILL.annualCap + yellowRibbon(state));
    due -= covered;
    state.education.giBillYearsUsed = (state.education.giBillYearsUsed ?? 0) + 1;
    e.giBillThisYear = true;
    notes.push(`$${covered.toLocaleString()} GI Bill`);
  }
  // An AmeriCorps Segal Education Award you saved.
  if (due > 0 && state.education.segalAward > 0) {
    const covered = Math.min(due, state.education.segalAward);
    due -= covered;
    state.education.segalAward -= covered;
    notes.push(`$${covered.toLocaleString()} Segal Education Award`);
  }
  // Military Tuition Assistance: up to $4,500 a year while you serve (part-time study).
  const svc = state.military.service;
  if (due > 0 && svc && !svc.isNew) {
    const covered = Math.min(due, MILITARY_TA);
    due -= covered;
    state.military.taUsed = (state.military.taUsed ?? 0) + covered;
    notes.push(`$${covered.toLocaleString()} military Tuition Assistance`);
  }
  const job = state.career.job;
  // A company-paid degree (education/SponsoredDegrees.js): the sponsor pays the lot while you work there.
  if (due > 0 && e.sponsor && job?.employer.name === e.sponsor.employer) {
    e.sponsor.paid = (e.sponsor.paid ?? 0) + due;
    notes.push(`$${due.toLocaleString()} paid by ${job.employer.name}`);
    due = 0;
  }
  const benefit = job?.employer.benefits.tuition ?? 0;
  if (due > 0 && benefit > 0 && program.type !== 'vocational') {
    const covered = Math.min(due, benefit, job.employer.budget.left);
    if (covered > 0) {
      ctx.emit('budget:charge', { sponsor: { type: 'employer', label: job.employer.name }, amount: covered, reason: 'Tuition assistance' });
      due -= covered;
      notes.push(`$${covered.toLocaleString()} from ${job.employer.name} tuition assistance`);
    } else {
      notes.push(`${job.employer.name}'s tuition budget was spent`);
    }
  }
  if (due > 0 && studentLoansExist(state)) {
    state.finances.loans += due;
    notes.push(`$${due.toLocaleString()} in student loans`);
  } else if (due > 0) {
    // No student loans yet: your savings first, then your family and the summer jobs.
    const own = Math.min(due, Math.max(0, Math.round(state.finances.cash)));
    if (own) { state.finances.cash -= own; notes.push(`$${own.toLocaleString()} from your savings`); }
    if (due > own) notes.push(`$${(due - own).toLocaleString()} found by your family and your summer jobs (there were no student loans yet)`);
  }
  return notes;
}

/** Degrees keep the school and country that granted them (a US degree stays a US degree abroad). */
export function stampDegrees(state) {
  const cc = state.character.countryId ?? 'US';
  for (const d of state.education.degrees) {
    if (d.country) continue;
    d.country = cc;
    if (d.schoolName) continue;
    if (d.schoolId && SCHOOLS[d.schoolId]) d.schoolName = localizeTerms(SCHOOLS[d.schoolId].name, COUNTRIES[cc]);
  }
}

export const EducationEngine = {
  id: 'education',
  order: 10,

  init(state) {
    state.education ??= { degrees: [], enrolled: null };
    state.education.credits ??= [];
    state.education.giBillYearsUsed ??= 0;
  },

  setup(engine) {
    engine.bus.on('education:grantDiploma', ({ ctx, type, note }) => {
      if (ctx.state.education.degrees.some((d) => d.type === 'highschool' || d.type === 'ged')) return;
      ctx.state.education.degrees.push({ type: 'highschool', programId: type, major: null, year: ctx.state.character.age });
      ctx.log(note, '🎓', 'milestone');
    });
    engine.bus.on('education:left', ({ ctx, enrollment }) => bankCredit(ctx.state, enrollment));
    engine.bus.on('legal:incarcerated', ({ ctx }) => {
      const enrollment = ctx.state.education.enrolled;
      if (enrollment) {
        ctx.state.education.enrolled = null;
        ctx.log('Your school withdrew your enrollment.', '🏫', 'bad');
        ctx.emit('education:left', { reason: 'incarcerated', enrollment });
      }
    });
  },

  onAgeUp(ctx) {
    stampDegrees(ctx.state);
    const { state, rng } = ctx;
    const e = state.education.enrolled;
    if (!e) return;
    const program = PROGRAMS[e.programId];

    const notes = fundTuition(ctx, e);
    if (program.stipend && e.pace === 'full') ctx.earn(Math.round((program.stipend) * wageScale(ctx.state)), 'Graduate research stipend');

    const studied = e.studiedThisYear ? 0.45 : 0;
    const yearGpa = clamp(0.6 + state.stats.smarts / 33 + studied + rng.float(-0.45, 0.35) - Math.max(0, state.stats.stress - 60) / 60 + campusGpaAdjustment(state), 0, 4);
    e.gpa = Math.round(((e.gpa * e.yearsAttended + yearGpa) / (e.yearsAttended + 1)) * 100) / 100;
    // Campus: academic probation, dismissal, scholarship GPA floors.
    ctx.emit('education:term', { yearGpa, gpa: e.gpa });
    if (state.education.enrolled !== e) return;
    e.yearsAttended += 1;
    e.progress += e.pace === 'part' ? 0.5 : 1;
    e.studiedThisYear = false;
    ctx.stat('smarts', rng.int(1, 3));
    if (!program.stipend) ctx.stat('stress', 2);

    const label = degreeLabel({ programId: e.programId, major: e.major, type: program.type });
    if (e.progress >= e.totalYears) {
      state.education.enrolled = null;
      if (e.gpa >= 2.0) {
        const honors = e.gpa >= 3.9 ? 'summa cum laude' : e.gpa >= 3.7 ? 'magna cum laude' : e.gpa >= 3.5 ? 'cum laude' : null;
        const uni = e.universityId ? universityOf(e.universityId) : null;
        const degree = { type: program.type, programId: e.programId, major: e.major, schoolId: e.schoolId, gpa: e.gpa, year: state.character.age, honors, ...(uni ? { universityId: uni.id, schoolName: uni.name, prestige: uni.prestige, country: uni.country } : {}) };
        // Combined programs (4+1, MD/MPH) confer more than one degree; see academia/HigherEd.js.
        if (e.extraGrants?.length) degree.extraGrants = [...e.extraGrants];
        if (e.pace === 'part') degree.partTime = true;
        if (e.sponsor) degree.sponsor = { ...e.sponsor };
        state.education.degrees.push(degree);
        ctx.log(`You graduated from ${uni?.name ?? SCHOOLS[e.schoolId].name}: ${label} (GPA ${e.gpa.toFixed(2)}${honors ? `, ${honors}` : ''})! 🎓`, '🎓', 'milestone');
        ctx.toast(`Graduated: ${label}`, 'good');
        showResult(ctx, { icon: '🎓', title: uni?.name ?? SCHOOLS[e.schoolId].name, big: 'Graduated', sub: `${label}, GPA ${e.gpa.toFixed(2)}${honors ? `, ${honors}` : ''}`, tone: 'good' });
        ctx.stat('happiness', 10);
        ctx.emit('education:graduated', { degree });
      } else {
        ctx.log(`Your GPA of ${e.gpa.toFixed(2)} was too low to graduate from the ${label} program.`, '📉', 'bad');
        ctx.stat('happiness', -12);
        ctx.emit('education:left', { reason: 'failed', enrollment: e });
      }
    } else {
      ctx.log(`${label}: finished a ${e.pace === 'part' ? 'part-time ' : ''}year (${e.totalYears >= 99 ? `year ${e.progress}` : `${e.progress}/${e.totalYears}`}) with a ${yearGpa.toFixed(2)} GPA. Tuition: ${notes.join(', ') || 'none'}.`, '📘');
    }
  },

  /**
   * Year end: an offer you accepted starts once you're free (high school finished, the old
   * course done); unanswered offers lapse after a year. (Older saves: applications still
   * waiting on a decision get one now.)
   */
  onYearEnd(ctx) {
    const { state, rng } = ctx;
    if (!state.character.alive) return;
    const age = state.character.age;
    const apps = state.education.applications ?? [];
    for (const a of apps.filter((x) => !x.result && x.age < age)) {
      const uni = universityOf(a.universityId);
      a.result = uni && rng.chance(admissionChance(state, a.programId, uni.id)) ? 'offer' : 'rejected';
    }
    const held = apps.find((a) => a.accepted);
    if (held && !state.education.enrolled) {
      const uni = universityOf(held.universityId);
      const ready = uni && enrollmentEligibility(state, held.programId, uni.id, held.major, { applying: true });
      if (ready?.ok || /applications a year|Already applied/.test(ready?.reason ?? '')) {
        state.education.applications = [];
        startEnrollment(ctx, { programId: held.programId, uni, major: held.major, pace: held.pace });
        return;
      }
    }
    state.education.applications = apps.filter((a) => a.age >= age || ((a.result === 'offer' || a.accepted) && a.age >= age - 1));
  },

  resolvers: {
    offers(ctx, data, optionId) {
      const { state } = ctx;
      // Older saves: a list of offers to pick from.
      if (data.offers) {
        if (!String(optionId).startsWith('accept:')) return ctx.log('You turned down every offer.', '🚫');
        const a = data.offers[Number(optionId.split(':')[1])];
        return a ? acceptOffer(ctx, a) : undefined;
      }
      const a = (state.education.applications ?? []).find((x) => x.programId === data.programId && x.universityId === data.universityId && x.result === 'offer');
      if (!a) return undefined;
      if (optionId === 'accept') return acceptOffer(ctx, a);
      if (optionId === 'decline') {
        a.result = 'declined';
        return ctx.log(`You turned down ${universityOf(a.universityId)?.name ?? 'the offer'}.`, '🚫');
      }
      return ctx.log(`You're holding the offer from ${universityOf(a.universityId)?.name ?? 'the university'} while you hear from others.`, '📬');
    },
  },

  actions: {
    /** arg: 'programId:schoolId:major:pace' (major may be empty). */
    enroll(ctx, arg) {
      const { state, rng } = ctx;
      const [programId, schoolId, rawMajor, pace = 'full'] = String(arg).split(':');
      const major = rawMajor || null;
      const check = enrollmentEligibility(state, programId, schoolId, major);
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      if (state.military.service?.component === 'active' && pace === 'full') return ctx.toast('Active duty members can only study part-time.', 'warn');
      bumpYearly(state, 'education.apply');

      const program = PROGRAMS[programId];
      const uni = uniOrType(state, schoolId, programId, major);
      if (!rng.chance(admissionChance(state, programId, schoolId))) {
        ctx.log(`${uni.name} rejected your application to the ${program.name} program.`, '📭', 'bad');
        return ctx.toast(`Rejected by ${uni.name}`, 'bad');
      }
      startEnrollment(ctx, { programId, uni, major, pace });
    },

    /**
     * Apply (arg: 'programId:universityId:major:pace'). The decision comes straight back;
     * open-admission colleges take you without one.
     */
    /** Send a shortlist at once (arg: 'program:major:pace:uni1:uni2:…'); each goes in as its own application. */
    applyMany(ctx, arg) {
      const [programId, major = '', pace = 'full', ...unis] = String(arg).split(':');
      const list = [...new Set(unis.filter(Boolean))];
      if (!list.length) return ctx.toast('Choose at least one university.', 'warn');
      for (const u of list) EducationEngine.actions.apply(ctx, `${programId}:${u}:${major}:${pace}`);
      return undefined;
    },
    apply(ctx, arg) {
      const { state } = ctx;
      const [programId, schoolId, rawMajor, pace = 'full'] = String(arg).split(':');
      const major = rawMajor || null;
      const uni = uniOrType(state, schoolId, programId, major);
      if (!uni) return undefined;
      const open = admissionChance(state, programId, uni.id) >= 1 && !state.education.enrolled;
      if (open) return EducationEngine.actions.enroll(ctx, `${programId}:${uni.id}:${major ?? ''}:${pace}`);
      const check = enrollmentEligibility(state, programId, uni.id, major, { applying: true });
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      if (!ctx.spend(APPLICATION_FEE, `Application fee — ${uni.name}`, { credit: true })) return ctx.toast('You can\'t cover the application fee.', 'warn');
      // The decision comes straight back.
      const offer = ctx.rng.chance(admissionChance(state, programId, uni.id));
      const app = { programId, universityId: uni.id, major, pace, age: state.character.age, result: offer ? 'offer' : 'rejected' };
      (state.education.applications ??= []).push(app);
      const label = degreeLabel({ programId, major, type: PROGRAMS[programId].type });
      if (!offer) {
        ctx.toast(`Rejected by ${uni.name}`, 'bad');
        return ctx.log(`${uni.name} turned down your application for ${label}.`, '📭', 'bad');
      }
      ctx.log(`${uni.name} offered you a place: ${label}.`, '📬', 'good');
      ctx.prompt({
        type: 'education.offers', icon: '📬', title: `An Offer from ${uni.name}`,
        text: `${uni.name} has offered you a place to study ${label}${movesYou(state, uni) ? `, in ${placeOf(uni)}` : ''}. $${annualTuition(programId, uni.id, state).toLocaleString()} a year.`,
        options: [
          { id: 'accept', label: `🎓 Accept`, hint: state.education.enrolled || !state.education.degrees.some((d) => d.type === 'highschool') ? 'You start when you finish where you are' : movesYou(state, uni) ? 'You move there' : 'Start now' },
          { id: 'hold', label: '📬 Hold it and keep applying', hint: 'Offers stand until next year' },
          { id: 'decline', label: '🚫 Decline' },
        ],
        data: { programId, universityId: uni.id },
      });
      return undefined;
    },

    /** Accept an offer you're holding (arg: index into the applications list). */
    acceptOffer(ctx, index) {
      const a = (ctx.state.education.applications ?? [])[Number(index)];
      if (a?.result !== 'offer') return undefined;
      return acceptOffer(ctx, a);
    },

    withdrawApplication(ctx, index) {
      const apps = ctx.state.education.applications ?? [];
      const a = apps[Number(index)];
      if (!a) return undefined;
      apps.splice(Number(index), 1);
      return ctx.log(`You withdrew your application to ${universityOf(a.universityId)?.name ?? 'the university'}.`, '✉️');
    },

    study(ctx) {
      const e = ctx.state.education.enrolled;
      if (!e) return;
      if (yearlyCount(ctx.state, 'education.study')) return ctx.toast('Already hit the books hard this year.', 'warn');
      bumpYearly(ctx.state, 'education.study');
      e.studiedThisYear = true;
      ctx.stat('smarts', 2);
      ctx.stat('stress', 6);
      ctx.log('You pulled all-nighters and lived in the library.', '📖');
    },

    switchPace(ctx) {
      const e = ctx.state.education.enrolled;
      if (!e) return;
      if (e.pace === 'part' && ctx.state.military.service?.component === 'active') return ctx.toast('Active duty: part-time only.', 'warn');
      if (SCHOOLS[e.schoolId].academy) return ctx.toast('Academy cadets and midshipmen study full-time.', 'warn');
      e.pace = e.pace === 'part' ? 'full' : 'part';
      ctx.toast(`Now studying ${e.pace === 'part' ? 'part-time' : 'full-time'}`, 'info');
    },

    dropOut(ctx) {
      const e = ctx.state.education.enrolled;
      if (!e) return;
      ctx.state.education.enrolled = null;
      ctx.log(`You dropped out of ${PROGRAMS[e.programId].name}.`, '🚪', 'bad');
      ctx.emit('education:left', { reason: 'dropout', enrollment: e });
      ctx.stat('happiness', -5);
    },
  },
};

export { SCHOOLS, MAJORS, PROGRAMS, majorsFor, degreeLabel, highestDegree };
