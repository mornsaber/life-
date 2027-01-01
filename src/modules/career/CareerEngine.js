/**
 * Career core: eligibility (requirements, civil-service exams, background
 * checks), hiring and separation, pay (grade × step × size × locality ×
 * merit), annual evaluation, step increases, promotions across IC and
 * management tracks, demotions and termination, and income tax.
 *
 * Interactive pieces live in sibling files:
 *   InterviewSystem   applications, interviews, offers, SF-86
 *   WorkplaceActions  daily actions, promotion reviews, track switches
 *   ManagementEngine  departments, delegation           (supervisory levels)
 *   ContractingSystem direct staff vs. contractors
 *   UnionsAndLabor    union membership, CBAs, strikes, organizing drives
 */
import { addressOf } from './BadgeNumbers.js';
import { keepBadge } from './Keepsakes.js';
import { layoffFactor, closureRisk } from '../industry/Sync.js';
import { childWorkAge } from '../world/ChildLabour.js';
import { licensedHere } from '../credentials/CredentialRegistry.js';
import { PHYSICAL, physicalWorkBarred } from '../health/Routine.js';
import { shockFactor } from '../economy/Shocks.js';
import { ordainedEntryLevel } from '../community/HolyOrders.js';
import { workBlock } from '../world/Regimes.js';
import { commitmentLoad, isDeployed, hasFelony, bumpYearly, visibleRecord, yearsInProfession } from '../../core/State.js';
import { unemploymentBenefit, severancePay } from '../world/CountryLaw.js';
import { sssBarred } from '../service/Volunteering.js';
import { clamp } from '../../core/Random.js';
import { getProfession, US_ONLY_PROFESSIONS, PROFESSIONS } from './JobTrees.js';
import { levelById, entryLevels, nextLevels, previousLevel, ladderFor, GOV_SECTORS, gradeAt } from './Ladder.js';
import { veteranLevel } from './VeteranPlacement.js';
import { publicRifTick, recallTick, rifResolvers } from './PublicRif.js';
import { unitFor } from './Units.js';
import { stepFreeze } from '../politics/Budgets.js';
import { MAX_STEP, ratingLabel, onBands, scheduleYear, bandYear, bonusFor, bandFromStep, BAND_MIN, BAND_MAX, payGradeLabel } from './PayGrades.js';
import { recalcSalary } from './Compensation.js';
import { resetBudget, resolveDutyStation, nationalBody, careerServiceHere, nearestCareerRegion, cityName } from './Employers.js';
import { RECORD_VIEW } from '../../core/State.js';
import { checkRequirements, totalWorkYears } from '../credentials/LicensingEngine.js';
import { setApplyLevel } from './Assignments.js';
import { degreesOptional, yearNow } from '../world/Eras.js';
import { credentialRequired } from '../world/Eras.js';
import { hasClearance, examStatus, adjudicate, CLEARANCES, EXAMS } from '../publicservice/PublicServiceEngine.js';
import { educationFields } from '../education/Catalog.js';
import { ensureDepartment, departmentTick } from './ManagementEngine.js';
import { unionEmployeeTick } from './UnionsAndLabor.js';
import { reconcileMembership } from './BargainingUnits.js';

/** A new rank can take you out of the bargaining unit, or into the supervisors' one. */
function unionAfterMove(ctx, job) {
  const moved = reconcileMembership(ctx.state, job);
  if (!moved) return;
  ctx.log(moved, '✊');
  ctx.emit('unions:sync', {});
}
import { historyOrgFields, chainOfCommand, orgOf, attachOrg } from '../org/Organizations.js';
import { courtDef } from '../legal/Judiciary.js';
import { localPlanId, jobPayCovered } from '../retirement/PensionPlans.js';
import { syncPostForLevel, leavePost, nextPost } from '../org/Executives.js';
import { vacancyTick, hasOpening, openingReason, claimOpening, computeOpenings } from '../org/Vacancies.js';
import { probationYears, isTenured, traineeProgram, runAcademy, TENURE_PROFESSIONS, USERRA_YEARS, PROBATION_BAR } from './Tenure.js';
import { isAbroad, US_ONLY, informality, countryOf, isCitizen } from '../world/Countries.js';
import { residencyOf } from '../world/Immigration.js';
import { agencyExists } from '../world/LocalAgencies.js';
import { stateIdOf, REGIONS, regionsHere } from '../life/Regions.js';
import { ruralHiring } from '../life/RuralLife.js';
import { jobSkills, skill } from '../life/Skills.js';
import { workRepBonus } from '../life/Reputation.js';
import { automationRisk } from '../world/Eras.js';
import { periodTitle, examRequired, educationAskedFor } from '../world/Eras.js';

/* ------------------------------------------------------------------ */
/* Tax                                                                 */
/* ------------------------------------------------------------------ */

export const STANDARD_DEDUCTION = 15000;
/** Failed senior (G7+) promotion reviews before you plateau at an employer. */
export const PLATEAU_AFTER = 3;
/** A plateau isn't forever: after a few years a new leadership team looks at you again. */
export const PLATEAU_YEARS = 4;
/** [upper bound of bracket, marginal rate] — single filer, simplified. */
export const TAX_BRACKETS = [
  [11925, 0.1],
  [48475, 0.12],
  [103350, 0.22],
  [197300, 0.24],
  [250525, 0.32],
  [626350, 0.35],
  [Infinity, 0.37],
];

export function calculateIncomeTax(gross) {
  let taxable = Math.max(0, gross - STANDARD_DEDUCTION);
  let lower = 0;
  let tax = 0;
  for (const [upper, rate] of TAX_BRACKETS) {
    if (taxable <= 0) break;
    const span = Math.min(taxable, upper - lower);
    tax += span * rate;
    taxable -= span;
    lower = upper;
  }
  return Math.round(tax);
}

/* ------------------------------------------------------------------ */
/* Requirements & eligibility                                          */
/* ------------------------------------------------------------------ */

/** Level requirements. A missing clearance is reported separately: it's granted through investigation. */
/** Years a level takes — residency length depends on the physician's specialty. */
export const levelYears = (job, level) => {
  const years = level.id === 'resident' && job.residencyYears ? job.residencyYears : level.years;
  // Direct entrants (India's IPS, the UK's direct-entry inspectors) are on an accelerated track.
  return job.fastTrack && years ? Math.max(1, Math.ceil(years * 0.6)) : years;
};

/** What other modules make of your promotion case (career/Advancement.js: the calibration committee). Each returns a multiplier. */
export const PROMO_FACTORS = [];
/** Extra requirements other modules put on rungs (career/Vocations.js: courses, conditions on practice). */
const LEVEL_GATES = [];
export const addLevelGate = (fn) => { LEVEL_GATES.push(fn); };
/**
 * Before degrees and licences were asked for, a senior post was still reached by years of work:
 * nobody walked in at 18 or 25 as an anaesthetist or a city engineer. When the era waives a
 * senior rung's schooling or licence, it asks for working years instead.
 */
addLevelGate((state, level) => {
  const r = level.req ?? {};
  const waived = (r.education && (degreesOptional(state) || !educationAskedFor(state, r.education))) || (r.credentials ?? []).some((c) => !credentialRequired(state, c) || !licensedHere(c));
  if (!waived || (level.grade ?? 0) < 5) return null;
  const need = (level.grade - 4) * 2;
  // Years in this line of work (its own career, or one built on the same template) count in full;
  // other work barely: thirty years at sea don't make a ship's hand an anaesthetist.
  const p = professionOfLevel(level);
  const family = p ? Object.values(PROFESSIONS).filter((x) => x.id === p.id || (p.template && (x.template === p.template || x.id === p.template)) || x.template === p.id).map((x) => x.id) : [];
  const inField = family.length ? yearsInProfession(state, family) : totalWorkYears(state);
  const years = inField + (totalWorkYears(state) - inField) * 0.15;
  return years >= need ? null : `${need} years in the work (the way up before degrees and licences)`;
});
/** The career a ladder rung belongs to. */
let LEVEL_OWNER = null;
function professionOfLevel(level) {
  // Ladders are copied per employer size, so match the rung by id, title and grade.
  const key = (l) => `${l.id}|${l.title}|${l.grade}`;
  if (!LEVEL_OWNER) { LEVEL_OWNER = new Map(); for (const p of Object.values(PROFESSIONS)) for (const l of p.levels ?? []) for (const g of [l.grade, ...Object.values(l.gradeBySize ?? {})]) { const k = key({ ...l, grade: g }); if (!LEVEL_OWNER.has(k)) LEVEL_OWNER.set(k, p); } }
  return LEVEL_OWNER.get(key(level)) ?? null;
}
export function levelCheck(state, level) {
  const { clearance, ...rest } = level.req ?? {};
  const check = checkRequirements(state, rest);
  const extra = LEVEL_GATES.flatMap((g) => g(state, level) ?? []);
  return { ok: check.ok && !extra.length, missing: [...check.missing, ...extra], clearanceNeeded: clearance && !hasClearance(state, clearance) ? clearance : null };
}

export function backgroundCheck(state, profession) {
  const age = state.character.age;
  // Strict checks (police, teaching, care) see spent convictions too; sealed and pardoned ones are gone.
  // Only convictions employers here can see: one handed down abroad usually stays there (legal/RecordAbroad.js).
  const here = state.character.countryId ?? 'US';
  const record = state.legal.record.filter((r) => (RECORD_VIEW.fn ? RECORD_VIEW.fn(state, r, here, 'job') : true) && !r.pardoned && (!r.sealed || (r.spent && profession.background === 'strict' && ['misdemeanor', 'felony'].includes(r.severity))));
  const felonies = record.filter((r) => r.severity === 'felony');
  const recentMisd = record.filter((r) => r.severity === 'misdemeanor' && age - r.age <= 5).length;
  if (profession.background === 'strict' && felonies.length) return { ok: false, reason: 'Fails background check (felony record)' };
  if (profession.background === 'standard' && felonies.some((f) => age - f.age <= 7)) return { ok: false, reason: 'Fails background check (recent felony)' };
  // Old convictions weigh less on employers; years of going straight show.
  const reformed = (state.legal.crime?.straightSince != null && age - state.legal.crime.straightSince >= 5) ? 0.5 : 1;
  const penalty = (profession.background === 'lenient' ? felonies.filter((f) => age - f.age <= 15).length * 0.05 : recentMisd * (profession.background === 'strict' ? 0.12 : 0.06)) * reformed;
  return { ok: true, penalty };
}

/** Highest entry level the candidate qualifies for at an employer of this size (ignoring clearance). */
export function bestEntryLevel(state, profession, size) {
  // The ordained come back to ministry at their order, not as seminarians (HolyOrders.js).
  const ordained = ordainedEntryLevel(state, profession);
  if (ordained) return ordained;
  // A child's rung (a pit boy, a half-timer) takes only children; a child doesn't start on the grown-ups' rung.
  const age = state.character.age;
  const candidates = entryLevels(profession, size).filter((l) => !(l.maxAge != null && age > l.maxAge) && !(l.adultEntry && age < 18) && levelCheck(state, l).ok);
  const base = candidates.sort((a, b) => b.grade - a.grade)[0] ?? null;
  // Related military service (or senior leadership) can start you higher.
  const vet = base && veteranLevel(state, profession, size, base, (l) => levelCheck(state, l).ok);
  const start = vet && vet.level.grade >= base.grade ? vet.level : base;
  // Someone who left the same work in good standing comes back at (or near) the level they left.
  const prior = priorLevel(state, profession, size);
  return prior && (!start || prior.grade > start.grade) ? prior : start;
}

/**
 * The level you left this line of work at, if you come back to it: the same rung within five
 * years (one below in a ranked public service, where you rejoin behind those who stayed), one
 * rung lower after longer, nothing after fifteen years away or if you were fired. Never a post
 * that is appointed or runs the organisation.
 */
const getProfessionSafe = (id) => { try { return getProfession(id); } catch { return null; } };
export function priorLevel(state, profession, size) {
  const same = (h) => h.professionId === profession.id || (profession.template && getProfessionSafe(h.professionId)?.template === profession.template);
  const last = [...(state.career?.history ?? [])].reverse().find(same);
  if (!last || last.fired) return null;
  // Holy orders decide a cleric's place, not the last parish (HolyOrders.js handles the ordained).
  if (/clergy|religious|ministry/i.test(profession.template ?? profession.id)) return null;
  const away = state.character.age - (last.endAge ?? state.character.age);
  if (away > 15) return null;
  const ladder = ladderFor(profession, size).filter((l) => !l.appointed && !l.abilities?.some((a) => ['exec', 'policy'].includes(a)));
  const left = ladder.find((l) => l.id === last.levelId) ?? [...ladder].filter((l) => l.grade <= (last.peakGrade ?? 0)).sort((a, b) => b.grade - a.grade)[0];
  if (!left) return null;
  const ranked = GOV_SECTORS.includes(profession.sector);
  const drop = (away > 5 ? 1 : 0) + (ranked ? 1 : 0);
  // Step back down the same track (or the shared rungs) `drop` times.
  let cur = left;
  for (let i = 0; i < drop; i++) {
    const below = ladder.slice(0, ladder.indexOf(cur)).reverse().find((l) => l.track === cur.track || l.track === 'shared');
    if (!below) break;
    cur = below;
  }
  return levelCheck(state, cur).ok && !/recruit|cadet|trainee/i.test(cur.id) ? cur : null;
}

/** Why you'd start above the normal entry level, if you would. */
export function veteranPlacementNote(state, profession, size) {
  const base = entryLevels(profession, size).filter((l) => levelCheck(state, l).ok).sort((a, b) => b.grade - a.grade)[0];
  const vet = base && veteranLevel(state, profession, size, base, (l) => levelCheck(state, l).ok);
  return vet ? `${vet.reason}: start as ${vet.level.title} instead of ${base.title}` : null;
}

/** Does entry need a degree (bachelor's or above, or a named programme)? */
const degreeGated = (req) => {
  if (!req) return false;
  if (req.anyOf) return req.anyOf.every(degreeGated);
  const ed = req.education;
  return Boolean(ed && (ed.program || ['bachelor', 'master', 'professional', 'doctorate'].includes(ed.level)));
};

/**
 * The age you can be hired at. A career's minAge mostly stands in for the years of study
 * it takes; once you hold the degree (however early you finished) the legal adult age is
 * the floor. Abroad the US's 21-year rules (police, transit, investigators) don't apply.
 */
/** (The child labour laws of the place and year: world/ChildLabour.js.) */
export function minimumAge(state, profession) {
  const min = profession.minAge ?? 18;
  // A child who left school at 10 or 12 in the days of child labour can take the work children did.
  if (state.k12?.leftEarly && profession.sector === 'private' && min <= 16 && yearNow(state) < 1945) return Math.min(min, Math.max(childWorkAge(state, profession.id), state.character.age < childWorkAge(state, profession.id) ? 0 : state.character.age));
  if (min <= 18) return min;
  if (degreeGated(profession.entry)) return 18;
  return (state.character.countryId ?? 'US') === 'US' ? min : 18;
}

/**
 * While a page is drawn (ui/Renderer.js), nothing changes: the job board, the credentials card and
 * the menu rows ask the same career's eligibility many times. Remember each answer while drawing.
 * `revision` (the engine's count of committed changes) lets the next drawing reuse them when only
 * the screen changed (a tab, a menu), not the life. Outside a drawing it is always worked out afresh.
 */
const DRAWING = { on: false, state: null, revision: null, memo: new Map() };
export function drawingCache(on, revision = null) {
  DRAWING.on = on;
  if (on && (revision == null || revision !== DRAWING.revision)) { DRAWING.state = null; DRAWING.memo.clear(); }
  if (on) DRAWING.revision = revision;
}
export function applicationEligibility(state, professionId, opts = {}) {
  if (!DRAWING.on) return eligibilityUncached(state, professionId, opts);
  if (DRAWING.state !== state) { DRAWING.state = state; DRAWING.memo.clear(); }
  const key = `${professionId}|${opts.anywhere ? 1 : 0}`;
  let hit = DRAWING.memo.get(key);
  if (!hit) { hit = eligibilityUncached(state, professionId, opts); DRAWING.memo.set(key, hit); }
  return hit;
}
function eligibilityUncached(state, professionId, { anywhere = false } = {}) {
  const profession = getProfession(professionId);
  const minAge = minimumAge(state, profession);
  if (state.character.age < minAge) return { ok: false, reason: `Must be ${minAge}+` };
  if (state.legal.incarceration) return { ok: false, reason: 'Incarcerated' };
  if (state.apprenticeship) return { ok: false, reason: 'In an apprenticeship' };
  const barred = workBlock(state, profession);
  if (barred) return { ok: false, reason: barred };
  if (residencyOf(state)?.status === 'visa' && residencyOf(state).visa === 'retiree') return { ok: false, reason: 'Your retiree visa doesn\'t allow work' };
  if (residencyOf(state)?.status === 'asylum' && state.character.age < residencyOf(state).workFrom) return { ok: false, reason: 'Asylum seekers can\'t work yet' };
  // Without papers only small private employers (often off the books) will take you on.
  if (residencyOf(state)?.status === 'undocumented' && (profession.sector !== 'private' || profession.country || ['tech', 'finance', 'law', 'medical', 'nursing', 'engineering', 'accounting', 'corporate'].includes(professionId))) return { ok: false, reason: 'Needs the right to work' };
  // Some countries' police and fire services are national forces that hire citizens only.
  if (profession.citizensOnly && !isCitizen(state, state.character.countryId ?? 'US')) return { ok: false, reason: 'Open to citizens only' };
  // A disabling condition rules out work that needs you physically fit (health/Routine.js).
  if (PHYSICAL.includes(professionId) && physicalWorkBarred(state)) return { ok: false, reason: 'Your health rules out physical work' };
  if ((state.character.countryId ?? 'US') !== 'US' && US_ONLY_PROFESSIONS.includes(professionId)) return { ok: false, reason: 'No such agency here' };
  if (!profession.country && !agencyExists(state.character.countryId ?? 'US', professionId, stateIdOf(state))) return { ok: false, reason: 'No such agency here' };
  // A small town's fire service is its volunteers; the career posts are in the cities.
  if (!anywhere && !careerServiceHere(state.character.regionId, professionId)) {
    const near = nearestCareerRegion(state.character.regionId, professionId);
    return { ok: false, reason: `No career ${profession.name.toLowerCase()} service here — volunteers cover ${cityName(state.character.regionId)}${near ? ` (nearest career posts: ${cityName(near)})` : ''}` };
  }
  if (profession.country) {
    // A national government job: your country of residence, and its citizens only.
    if ((state.character.countryId ?? 'US') !== profession.country) return { ok: false, reason: 'A job in another country' };
    if (!isCitizen(state, profession.country)) return { ok: false, reason: 'Open to citizens only' };
    if (profession.country === 'MX' && state.character.gender === 'male' && !state.military.cartilla) return { ok: false, reason: 'Needs your Servicio Militar cartilla' };
  } else if (profession.national) {
    // Every country has its own (the central bank): the country you live in, for its citizens.
    if (!isCitizen(state, state.character.countryId ?? 'US')) return { ok: false, reason: 'Open to citizens only' };
  } else if (profession.sector === 'federal' && (isAbroad(state) || !isCitizen(state, 'US'))) return { ok: false, reason: US_ONLY.federalJobs };
  if (state.military.service?.component === 'active') return { ok: false, reason: 'On active duty' };
  if (state.politics.office?.fullTime) return { ok: false, reason: 'You hold full-time elected office' };
  // A part-time judge (a Recorder) keeps practising; full-time judges can't hold another job.
  if (state.judiciary?.seat && !courtDef(state.judiciary.seat.court)?.partTime) return { ok: false, reason: 'Judges can\'t hold another job' };
  if (profession.sector === 'federal' && state.politics.campaign) return { ok: false, reason: 'Hatch Act: you\'re running for office' };
  if (profession.sector === 'federal' && sssBarred(state)) return { ok: false, reason: 'Never registered with the Selective Service (request a status letter on the Military tab)' };
  if (state.career.job?.professionId === professionId) return { ok: false, reason: 'Already in this field' };
  const entry = checkRequirements(state, profession.entry);
  if (!entry.ok) return { ok: false, reason: `Needs ${entry.missing.join(', ')}` };
  if (profession.exam && examRequired(state, profession.exam)) {
    const exam = examStatus(state, profession.exam);
    if (!exam.passed) return { ok: false, reason: `Pass the ${EXAMS[profession.exam].name}` };
  }
  const bg = backgroundCheck(state, profession);
  if (!bg.ok) return bg;
  if (profession.eligible) {
    const extra = profession.eligible(state);
    if (!extra.ok) return extra;
  }
  // Small places have fewer employers: some work means commuting, some means moving.
  const rural = anywhere ? { ok: true } : ruralHiring(state, professionId);
  if (!rural.ok) return { ok: false, reason: rural.reason };
  const sizeProbe = profession.sector === 'federal' ? 'large' : 'small';
  const level = bestEntryLevel(state, profession, sizeProbe) ?? bestEntryLevel(state, profession, 'enterprise');
  if (!level) {
    const first = profession.levels[0];
    return { ok: false, reason: `Needs ${levelCheck(state, first).missing.join(', ')}` };
  }
  return { ok: true, level, ...(rural.commute ? { commute: rural.commute } : {}), ...(rural.note ? { note: rural.note } : {}) };
}

/* ------------------------------------------------------------------ */
/* Pay                                                                 */
/* ------------------------------------------------------------------ */

/** Smallest step at a new grade that keeps pay from going backwards. */
export function stepForAtLeast(state, job, minimum) {
  // A company sets your place in the new band; government, your step on the new grade.
  if (onBands(job)) {
    let lo = BAND_MIN;
    let hi = BAND_MAX;
    job.band = hi;
    if (recalcSalary(state, job) < minimum) return job.step;
    for (let i = 0; i < 12; i++) {
      job.band = (lo + hi) / 2;
      if (recalcSalary(state, job) >= minimum) hi = job.band;
      else lo = job.band;
    }
    job.band = Math.round(hi * 1000) / 1000;
    recalcSalary(state, job);
    return job.step;
  }
  for (let step = 1; step <= MAX_STEP; step++) {
    job.step = step;
    if (recalcSalary(state, job) >= minimum) return step;
  }
  return MAX_STEP;
}

/* ------------------------------------------------------------------ */
/* Job lifecycle                                                       */
/* ------------------------------------------------------------------ */

/**
 * A rank's name moves with the years: a Patrolman hired in 1960 is a Police Officer by 1980, a
 * Fireman a Firefighter. Only while the title is still the one the ladder gave (a posting, an
 * acting rank or a title some other system set is left alone).
 */
export function refreshPeriodTitle(job) {
  // A save from before grades were put in order: the rung's grade as the ladder has it now.
  const p = job?.levelId && !job.gradeSynced ? getProfession(job.professionId) : null;
  const level = p && levelById(p, job.levelId);
  if (job && !job.gradeSynced) { job.gradeSynced = true; if (level) { const g = gradeAt(level, job.employer?.size); if (g > job.grade) { job.grade = g; job.peakGrade = Math.max(job.peakGrade ?? 0, g); } } }
  // A head post's name moves with the years too, and stays the name the job goes by.
  const h = job?.headOf;
  if (h && !h.mapped && h.titleRaw && job.title === h.title) { job.title = h.title = periodTitle(h.titleRaw, undefined, job.professionId); return; }
  if (!job?.titleRaw || job.title !== job.titleShown) return;
  const t = periodTitle(job.titleRaw, undefined, job.professionId);
  if (t !== job.title) job.title = job.titleShown = t;
  if (h?.mapped) h.title = job.title;
}

/**
 * The ranks held in this job, for the CV: [{ title, age, kind: 'start'|'up'|'down' }]. Titles are
 * kept as the ladder gives them (the CV puts them in the words of the day).
 */
export function logRung(state, job, kind) {
  const title = job.titleRaw ?? job.title;
  const rungs = (job.rungs ??= []);
  if (rungs.at(-1)?.title === title) return;
  rungs.push({ title, age: state.character.age, kind, levelId: job.levelId });
  // Keep every rank held (a long career's history is the point); only a runaway list is trimmed, oldest first after the first.
  if (rungs.length > 40) rungs.splice(1, rungs.length - 40);
}

/** The title an offer reads: the employer's own name for the rung (a group's Group Chief Executive), as hire() will give it. */
export const offerTitle = (employer, level, professionId) => periodTitle(employer?.titleMap?.[level.id] ?? level.title, undefined, professionId);

export function applyLevel(job, level) {
  job.levelId = level.id;
  job.titleRaw = job.titleMap?.[level.id] ?? level.title;
  job.title = job.titleShown = periodTitle(job.titleRaw, undefined, job.professionId);
  job.track = level.track;
  job.grade = gradeAt(level, job.employer?.size);
  job.abilities = [...level.abilities];
  job.clearance = level.req?.clearance ?? job.clearance ?? null;
  job.yearsInLevel = 0;
  job.missedReviews = 0;
  job.peakGrade = Math.max(job.peakGrade ?? 0, job.grade);
  job.gradeSynced = true;
}

setApplyLevel((job, level) => applyLevel(job, level));

export function hire(ctx, { professionId, levelId, employer, step = 1, merit = 0, title = null }) {
  const { state } = ctx;
  // Full-time active duty is your job: offers that arrive while you're in uniform lapse.
  if (state.military.service?.component === 'active') {
    ctx.toast('You are on active duty and can\'t take a civilian job.', 'warn');
    return null;
  }
  // An offer that arrives (or is answered) while you're serving a sentence lapses.
  if (state.legal?.incarceration) {
    ctx.toast('You can\'t take a job while incarcerated.', 'warn');
    return null;
  }
  if (state.career.job) leaveJob(ctx, 'Resigned for a new opportunity');
  if (state.career.leave) endMilitaryLeave(ctx, 'Took a new job instead of returning from military leave');
  const profession = getProfession(professionId);
  const station = resolveDutyStation(ctx.rng, profession, state.character.regionId);
  if (station) ctx.emit('region:relocate', { regionId: station, reason: `${employer.name} assigned your duty station${employer.benefits.housing ? ' (government housing provided)' : ''}.` });

  const level = levelById(profession, levelId);
  // A rung this country's ladder doesn't have (a career whose ladder differs abroad): no hire, not a crash.
  if (!level) return null;
  const job = {
    professionId,
    sector: profession.sector,
    employer,
    // (Working from home for an employer elsewhere: from the mid-1990s.)
    remote: Boolean(employer.remote) && !(state.era && yearNow(state) < 1995),
    step,
    // Company pay: where you start in the salary band (from the step you negotiated).
    ...(onBands({ sector: profession.sector, professionId }) ? { band: bandFromStep(step) } : {}),
    merit,
    posting: null,
    postingYears: 0,
    performance: 55,
    boss: 50,
    coworkers: 55,
    effort: 0,
    warnings: 0,
    lowYears: 0,
    yearsAtEmployer: 0,
    startAge: state.character.age,
    lastRaiseAge: state.character.age,
    unionMember: false,
    department: null,
    paidThisYear: false,
  };
  profession.prepare?.(state, job);
  // Abroad, many private jobs are informal: cash pay, no contract, no benefits (Mexico, the Philippines, India).
  const informalShare = informality(countryOf(state));
  const undocumented = residencyOf(state)?.status === 'undocumented';
  if ((informalShare || undocumented || profession.informal) && profession.sector === 'private' && !profession.dutyStation) {
    const bySize = { micro: 1.5, small: 1.4, medium: 0.9, large: 0.4, enterprise: 0.15, mega: 0.1 }[employer.size] ?? 1;
    // Some work is off the books everywhere: the market, the rickshaw, the herd (content/packs/careers-crafts.js).
    if (undocumented || profession.informal || ctx.rng.chance(Math.min(0.95, informalShare * bySize))) {
      job.informal = true;
      job.employer = { ...employer, benefits: { ...employer.benefits, health: false, pension: null, match: 0, dcPlan: null, tuition: 0 } };
    }
  }
  // An agency's own rank names (the NYPD's Deputy Inspector, the Capitol Police's Private).
  if (employer.titleMap) job.titleMap = { ...employer.titleMap };
  // …and its own pay against the career's scale (the Port Authority's, the Capitol Police's).
  if (employer.payFactor) job.payAdjust = (job.payAdjust ?? 1) * employer.payFactor;
  // An appointed post above the ladder (Secretary-General, Commissioner): its own title, not the rung's.
  if (title) { job.titleMap = { ...(job.titleMap ?? {}), [levelId]: title }; job.appointedTitle = title; }
  applyLevel(job, level);
  logRung(state, job, 'start');
  recalcSalary(state, job);
  ensureDepartment(job, level);
  state.career.job = job;
  // Reaching a level that *is* a department or organization head makes you that head.
  syncPostForLevel(ctx, job);
  job.supervisorId = chainOfCommand(state, job)?.supervisor?.id ?? null;
  computeOpenings(state, job);
  const program = traineeProgram(job);
  // Trainees start probation when they graduate.
  job.probationLeft = program || isTenured(job) ? 0 : probationYears(profession);
  // The same rank somewhere else straight after: your time in grade counts (up to three years).
  const prev = state.career.history.at(-1);
  if (prev && prev.professionId === professionId && prev.levelId === job.levelId && state.character.age - prev.endAge <= 1) job.yearsInLevel = Math.min(prev.yearsInLevel ?? 0, 3);

  ctx.log(`You were hired as ${job.title} [G${level.grade}] at ${employer.name} for $${job.salary.toLocaleString()}/yr.${job.probationLeft ? ` Probationary period: ${job.probationLeft} yr.` : ''}`, profession.icon, 'milestone');
  ctx.toast(`Hired: ${job.title}`, 'good');
  ctx.stat('happiness', 8);
  ctx.emit('career:hired', { job });
  if (program?.academy) {
    const next = levelById(profession, program.next);
    if (next) {
      ctx.log(`${employer.name} enrolled you in ${program.label}.`, '🎓');
      runAcademy(ctx, next);
    }
  }
  return state.career.job;
}

/* ------------------------------------------------------------------ */
/* Military leave (USERRA)                                             */
/* ------------------------------------------------------------------ */

/** Active duty: the civilian job is held for you instead of ending. */
export function startMilitaryLeave(ctx, reason) {
  const { state } = ctx;
  const job = state.career.job;
  if (!job) return;
  state.career.leave = { job, startAge: state.character.age, regionId: state.character.regionId, reason };
  state.career.job = null;
  ctx.emit('unions:sync', {});
  ctx.log(`${job.employer.name} placed you on military leave (${reason}). USERRA protects your job for up to ${USERRA_YEARS} years of service.`, '🛡️', 'milestone');
}

/** Give up the held job (new job, expired rights, declined to return). */
export function endMilitaryLeave(ctx, reason) {
  const { state } = ctx;
  const leave = state.career.leave;
  if (!leave) return;
  const current = state.career.job;
  state.career.leave = null;
  state.career.job = leave.job;
  leaveJob(ctx, reason);
  state.career.job = current;
  ctx.emit('unions:sync', {});
}

/** Return from service: the "escalator" — seniority, steps and pension credit as if you never left. */
export function returnFromLeave(ctx) {
  const { state } = ctx;
  const leave = state.career.leave;
  if (!leave || state.military.service?.component === 'active' || state.legal.incarceration) return false;
  if (state.career.job) {
    endMilitaryLeave(ctx, 'Did not return from military leave');
    return false;
  }
  const years = Math.max(0, state.character.age - leave.startAge);
  const job = leave.job;
  state.career.leave = null;
  if (leave.regionId && leave.regionId !== state.character.regionId && !job.remote) {
    ctx.state.career.relocating = true;
    ctx.emit('region:relocate', { regionId: leave.regionId, reason: `You moved back to return to ${job.employer.name}.` });
    delete ctx.state.career.relocating;
  }
  job.yearsAtEmployer += years;
  job.yearsInLevel += years;
  // Military leave counts toward within-grade increases (USERRA's escalator).
  if (!onBands(job)) job.step = Math.min(MAX_STEP, job.step + Math.round(years / 2));
  job.probationLeft = 0;
  resetBudget(state, job.employer, job.sector);
  state.career.job = job;
  recalcSalary(state, job);
  const planId = job.employer.benefits.pension;
  if (planId) for (let i = 0; i < years; i++) ctx.emit('retirement:accrue', { planId, salary: job.salary, employer: job.employer.name });
  ctx.log(`You returned to ${job.employer.name} as ${job.title}: ${years} year${years === 1 ? '' : 's'} of seniority${planId ? ' and pension credit' : ''} for your service. $${job.salary.toLocaleString()}/yr.`, '🛡️', 'good');
  ctx.emit('career:hired', { job, returning: true });
  return true;
}

/** When active duty ends, offer the job back. */
export function offerReturn(ctx) {
  const { state } = ctx;
  const leave = state.career.leave;
  if (!leave || state.prompts.some((p) => p.type === 'career.userra')) return;
  ctx.prompt({
    type: 'career.userra',
    icon: '🛡️',
    title: 'Your Old Job Is Waiting',
    text: `Under USERRA, ${leave.job.employer.name} must rehire you as ${leave.job.title} with the seniority you would have earned.`,
    options: [
      { id: 'return', label: `🏢 Return to ${leave.job.employer.name}` },
      { id: 'decline', label: '🚪 Move on to something new' },
    ],
  });
}

export function leaveJob(ctx, reason, { fired = false } = {}) {
  const { state } = ctx;
  const job = state.career.job;
  if (!job) return;
  // The badge comes home with you, unless you were thrown out (career/Keepsakes.js).
  if (!fired) keepBadge(state, job, 'leaving');
  state.career.history.push({
    professionId: job.professionId,
    title: job.title,
    levelId: job.levelId,
    employerName: job.employer.name,
    sector: job.sector,
    peakGrade: job.peakGrade,
    yearsInLevel: job.yearsInLevel,
    startAge: job.startAge,
    endAge: state.character.age,
    reason,
    fired,
    ...historyOrgFields(job, fired),
    headed: job.headOf ? (job.headOf.deptId ? 'dept' : 'org') : job.headedBefore ?? null,
    ...(job.rungs?.length > 1 ? { rungs: job.rungs } : {}),
  });
  if (job.headOf) leavePost(state, job);
  state.career.job = null;
  if (fired) {
    ctx.log(`You were terminated by ${job.employer.name}. ${reason}`, '📦', 'bad');
    ctx.toast(`Terminated: ${job.employer.name}`, 'bad');
    ctx.stat('happiness', -15);
  } else {
    ctx.log(`You left your job as ${job.title} at ${job.employer.name}. ${reason}.`, '🚪');
  }
  ctx.emit('career:separated', { job, reason });
}

/* ------------------------------------------------------------------ */
/* Promotion & demotion                                                */
/* ------------------------------------------------------------------ */

/** Extra years at the top of one track before competing for the other. */
export const CROSS_TRACK_YEARS = 3;

/** (state, job, level) → reason a rung is held back, or null. */
export const PROMO_GATES = [];

export function promotionStatus(state) {
  const job = state.career.job;
  if (!job) return { eligible: false, reason: 'Unemployed', options: [], all: [] };
  const profession = getProfession(job.professionId);
  const level = levelById(profession, job.levelId);
  const next = nextLevels(profession, job.employer.size, job.levelId);
  const all = next.filter((l) => !l.appointed);
  // Heading a department or the organization sits above the ladder: the next move is the post above, not the next rung.
  if (!next.length || (job.headOf && !job.headOf.mapped)) {
    // Holding an appointed post above the ladder (an agency's deputy director): no department head is "next".
    const post = job.appointedTitle ? null : nextPost(state, job);
    const reason = job.appointedTitle ? `You hold the appointment of ${job.appointedTitle}` : post ? `Top of the ladder — next: ${post.def.title}, ${post.def.appointedBy ? `appointed by ${post.def.appointedBy}` : 'chosen by the board'} when the post opens` : job.headOf ? `You lead ${job.headOf.deptId ? 'the department' : 'the organization'}` : 'Top of the ladder here';
    return { eligible: false, reason, options: [], all, nextPost: post };
  }
  const program = traineeProgram(job);
  if (program) {
    const target = levelById(profession, program.next);
    const left = Math.max(0, level.years - job.yearsInLevel);
    return { eligible: false, reason: `Finish ${program.label} — ${left ? `${left} yr to go, then ` : ''}automatic promotion to ${target?.title ?? 'the next level'}`, options: [], all, trainee: program };
  }
  // Tenure-track faculty move up only through the tenure review (academia module).
  if (level.tenureReview) {
    const left = Math.max(0, level.years - job.yearsInLevel);
    return { eligible: false, reason: left ? `Tenure review in ${left} yr${left > 1 ? 's' : ''}` : 'Your tenure case is under review', options: [], all, tenureTrack: true };
  }
  if (!all.length) return { eligible: false, reason: `The next post is appointed by ${next[0].appointedBy ?? 'the governor'}`, options: [], all, appointable: next };
  if ((job.passovers ?? 0) >= PLATEAU_AFTER && (job.plateauUntil ?? Infinity) > state.character.age) {
    const left = Number.isFinite(job.plateauUntil) ? job.plateauUntil - state.character.age : null;
    return { eligible: false, reason: `Passed over ${PLATEAU_AFTER}× — plateaued here${left ? ` for ${left} more year${left > 1 ? 's' : ''}` : ''} (a new employer resets this)`, options: [], all, plateaued: true };
  }
  if (job.yearsInLevel < levelYears(job, level)) {
    const left = levelYears(job, level) - job.yearsInLevel;
    return { eligible: false, reason: `${left} more year${left > 1 ? 's' : ''} in role`, options: [], all };
  }
  // Crossing from the end of a specialist track into management (or back) takes extra seniority and a strong record.
  const crossing = all.filter((l) => level.track !== 'shared' && l.track !== level.track);
  if (crossing.length && crossing.length === all.length && (job.yearsInLevel < levelYears(job, level) + CROSS_TRACK_YEARS || job.performance < 70)) {
    const left = Math.max(0, levelYears(job, level) + CROSS_TRACK_YEARS - job.yearsInLevel);
    return { eligible: false, reason: left ? `Top of your track — ${left} more year${left > 1 ? 's' : ''} before you can compete for ${crossing[0].title}` : `Top of your track — a strong record (70+) to compete for ${crossing[0].title}`, options: [], all };
  }
  const checked = all.filter((l) => levelCheck(state, l).ok);
  if (!checked.length) return { eligible: false, reason: `Needs ${levelCheck(state, all[0]).missing.join(', ')}`, options: checked, all };
  // Other modules can hold a rung back (civil-service promotional lists, …).
  const gated = checked.map((l) => ({ l, why: PROMO_GATES.map((g) => g(state, job, l)).find(Boolean) }));
  const qualified = gated.filter((x) => !x.why).map((x) => x.l);
  if (!qualified.length) return { eligible: false, reason: gated[0].why, options: qualified, all, gated: true };
  // Promotions need an open seat.
  const options = qualified.filter((l) => hasOpening(job, l));
  if (!options.length) return { eligible: false, reason: openingReason(job, qualified[0]), options, all, noOpening: true };
  return { eligible: true, options, all };
}

/** Promote into `levelId`. Runs a clearance upgrade investigation when required. */
export function promote(ctx, levelId) {
  const { state, rng } = ctx;
  const job = state.career.job;
  const profession = getProfession(job.professionId);
  const level = profession && levelById(profession, levelId);
  // A rung from another ladder (a prompt answered after a change of job) promotes to nothing.
  if (!level) return false;
  const check = levelCheck(state, level);
  if (check.clearanceNeeded) {
    const honest = !state.publicService.clearance?.concealed;
    const result = adjudicate(state, check.clearanceNeeded, honest, rng);
    if (result.caught) {
      ctx.emit('legal:offense', { offenseId: 'falseStatement', context: 'clearance upgrade', caught: true });
      return false;
    }
    if (!result.granted) {
      ctx.log(`Your promotion to ${level.title} fell through: the ${CLEARANCES[check.clearanceNeeded].name} upgrade was denied.`, '🚫', 'bad');
      return false;
    }
    ctx.emit('clearance:grant', { level: check.clearanceNeeded, concealed: result.concealed });
  }
  const oldSalary = job.salary;
  // The old shield goes in a drawer: a keepsake (career/Keepsakes.js).
  const kept = keepBadge(state, job, 'promotion');
  const prevLevelId = job.levelId;
  applyLevel(job, level);
  logRung(state, job, 'up');
  unionAfterMove(ctx, job);
  stepForAtLeast(state, job, Math.round(oldSalary * 1.06));
  job.warnings = 0;
  job.lowYears = 0;
  job.passovers = 0;
  job.plateauUntil = null;
  job.nextInLine = null;
  job.performance = Math.round(clamp(job.performance - 15, 40, 100));
  job.lastRaiseAge = state.character.age;
  ensureDepartment(job, level);
  claimOpening(state, job, level.id);
  syncPostForLevel(ctx, job);
  job.supervisorId = chainOfCommand(state, job)?.supervisor?.id ?? null;
  computeOpenings(state, job);
  let address = null;
  try { address = addressOf(state, job); } catch { address = null; }
  ctx.log(`Promoted to ${job.title} [G${level.grade}]! New salary: $${job.salary.toLocaleString()}.${address ? ` At roll call from today: “${address}”.` : ''}`, '⬆️', 'good');
  ctx.emit('career:promoted', { job, prevLevelId, kept });
  ctx.toast(`Promoted: ${job.title}`, 'good');
  ctx.stat('happiness', 10);
  return true;
}

export function demote(ctx, reason) {
  const { state } = ctx;
  const job = state.career.job;
  // A head post above the ladder: you lose the post and return to your previous rank.
  if (job.headOf && !job.headOf.mapped) {
    const title = job.headOf.title;
    leavePost(state, job);
    ensureDepartment(job, levelById(getProfession(job.professionId), job.levelId));
    recalcSalary(state, job);
    ctx.log(`You were removed as ${title} (${reason}) and returned to your role as ${job.title}.`, '⬇️', 'bad');
    ctx.toast(`Removed as ${title}`, 'bad');
    ctx.stat('happiness', -10);
    return true;
  }
  const profession = getProfession(job.professionId);
  const prev = previousLevel(profession, job.employer.size, job.levelId);
  if (!prev) return false;
  applyLevel(job, prev);
  logRung(state, job, 'down');
  unionAfterMove(ctx, job);
  if (onBands(job)) job.band = Math.max(BAND_MIN, Math.round((job.band ?? BAND_MIN) * 0.97 * 1000) / 1000);
  else job.step = Math.max(1, job.step - 2);
  recalcSalary(state, job);
  job.warnings = 0;
  job.lowYears = 0;
  ensureDepartment(job, prev);
  job.supervisorId = chainOfCommand(state, job)?.supervisor?.id ?? null;
  ctx.log(`You were demoted to ${job.title} [G${prev.grade}] (${reason}). Salary: $${job.salary.toLocaleString()}.`, '⬇️', 'bad');
  ctx.toast(`Demoted: ${job.title}`, 'bad');
  ctx.stat('happiness', -10);
  return true;
}

/* ------------------------------------------------------------------ */
/* Layoffs                                                             */
/* ------------------------------------------------------------------ */

const LAYOFF_RATE = { expansion: 0.01, peak: 0.015, recession: 0.09, recovery: 0.03 };

/** Annual reduction-in-force risk. Returns true if you were laid off. */
export function layoffRisk(state, job) {
  let risk = 0;
  const prof = getProfession(job.professionId);
  if (job.sector === 'private') risk = LAYOFF_RATE[state.economy.phase] * (state.economy.phase === 'recession' ? (prof.cyclical ?? 1) * shockFactor(state, job.professionId) : 1);
  // International organisations run on member-state budgets, not the business cycle: cuts are rare.
  if (typeof prof.layoffRate === 'function') risk = prof.layoffRate(state, job);
  else if (prof.layoffRate != null) risk = prof.layoffRate;
  // The industry you work in (industry/Sync.js): a dying trade sheds its people, a closing one shuts.
  if (job.sector === 'private' || job.employer?.ownership === 'state') risk = risk * layoffFactor(state, job.professionId) + closureRisk(state, job.professionId);
  // Government jobs are cut through a formal reduction in force instead (PublicRif).
  if (job.abilities.includes('tenure')) risk = 0;
  else if (job.tenured) risk *= 0.3;
  // The future's automation (world/Eras.js): AI, robotaxis, robots, fusion.
  risk += automationRisk(state, job.professionId);
  if (job.probationLeft > 0) risk *= 1.5; // last in, first out
  if (job.informal) risk *= 1.6; // no contract, no notice
  if (job.unionMember && job.yearsAtEmployer >= 5) risk *= 0.3; // seniority
  // The strongest and the longest-serving are the last to go.
  if (job.performance >= 80) risk *= 0.35;
  else if (job.performance >= 65) risk *= 0.7;
  if (job.performance < 40) risk *= 1.5;
  if (job.yearsAtEmployer >= 10) risk *= 0.5;
  else if (job.yearsAtEmployer >= 5) risk *= 0.7;
  return risk;
}

function layoffCheck(ctx, job) {
  if (!ctx.rng.chance(layoffRisk(ctx.state, job))) return false;
  const severance = severancePay(ctx.state.character.countryId, job.salary, job.yearsAtEmployer);
  const ui = unemploymentBenefit(ctx.state.character.countryId, job.salary);
  const church = getProfession(job.professionId).church;
  leaveJob(ctx, church ? (/seminarian|ordinand/.test(job.levelId) ? 'The seminary closed its programme' : 'The congregation closed and merged with another') : 'Laid off in a reduction in force');
  if (severance) ctx.earn(severance, 'Severance pay', { wage: true });
  ctx.earn(ui.amount, ui.name);
  ctx.toast('Laid off', 'bad');
  ctx.stat('happiness', -10);
  ctx.stat('stress', 10);
  return true;
}

/** Another employer in your field offers the post you can't get at home. */
export function outsidePromotionOffer(ctx, job, profession) {
  const { state } = ctx;
  if (state.prompts.some((p) => p.type === 'career.outsidePromotion')) return;
  const target = nextLevels(profession, job.employer.size, job.levelId).find((l) => !l.appointed && levelCheck(state, l).ok && !levelCheck(state, l).clearanceNeeded);
  if (!target) return;
  // In government the post is in your own service, at another office: a promotion with a move,
  // seniority kept (a state agency stays in its state; a national one anywhere in the country).
  if (profession.sector !== 'private') {
    const here = state.character.regionId;
    const stateId = REGIONS[here]?.state;
    // A city's own service has no offices elsewhere: the post is in another division at home.
    const offices = job.sector === 'municipal' && !job.employer.national ? [] : regionsHere(state).filter((r) => r.id !== here && (job.sector !== 'state' || r.state === stateId));
    const office = offices.length ? ctx.rng.pick(offices) : null;
    const service = job.employer.name;
    ctx.prompt({
      type: 'career.outsidePromotion',
      icon: '🪜',
      title: 'Promotion — With a Move',
      text: `Every ${target.title} post in your office is filled, but ${service} has one vacant ${office ? `in ${office.name}` : 'in another division'}. You'd keep your seniority and pay step${office ? ', and move' : ''}.`,
      options: [
        { id: 'accept', label: `🪜 Take the ${target.title} post${office ? ` in ${office.name.split(',')[0]}` : ''}` },
        { id: 'stay', label: '🏠 Stay put and wait for a vacancy here' },
      ],
      data: { levelId: target.id, internal: true, regionId: office?.id ?? null },
    });
    return;
  }
  ctx.prompt({
    type: 'career.outsidePromotion',
    icon: '🪜',
    title: 'Promotion — Somewhere Else',
    text: `There's no ${target.title} opening at ${job.employer.name}, but another employer in your field has one, and they want you. You'd start over on seniority.`,
    options: [
      { id: 'accept', label: `🪜 Take the ${target.title} job` },
      { id: 'stay', label: `🏠 Stay at ${job.employer.name} and wait` },
    ],
    data: { levelId: target.id },
  });
}

/** Queue the interactive promotion review (resolved in WorkplaceActions). */
export function openPromotionReview(ctx, initiatedByPlayer = false) {
  const job = ctx.state.career.job;
  const { options } = promotionStatus(ctx.state);
  const target = options.length > 1 ? `${options.map((o) => o.title).join(' or ')}` : options[0].title;
  ctx.prompt({
    type: 'career.promotionReview',
    icon: '📋',
    title: 'Promotion Review',
    text: initiatedByPlayer
      ? `You asked for a shot at ${target}. Your boss closes the door and asks why you deserve it.`
      : `Your manager at ${job.employer.name} pulls you aside: "Leadership has their eye on you for ${target}. Make your case."`,
    options: [
      { id: 'results', label: '📊 Walk through your results', hint: 'Smarts + performance' },
      { id: 'team', label: '🤝 Credit the team, pitch your leadership', hint: 'Boss relationship' },
      { id: 'ultimatum', label: '🔥 Promote me or I walk', hint: 'High risk, high reward' },
    ],
    data: { initiatedByPlayer },
  });
}

/* ------------------------------------------------------------------ */
/* Annual evaluation                                                   */
/* ------------------------------------------------------------------ */

const PHYSICAL_FIELDS = ['police', 'fire', 'stateFire', 'airportFire', 'ems', 'privateEms', 'trades', 'trucking', 'parkService', 'culinary', 'publicWorks'];

export function performanceTarget(state, rng, departmentEffect = 0) {
  const job = state.career.job;
  const physical = PHYSICAL_FIELDS.includes(job.professionId);
  const aptitude = physical ? state.stats.smarts * 0.15 + state.stats.fitness * 0.15 : state.stats.smarts * 0.3;
  const effort = Math.min(job.effort, 3) * 6;
  const stressPenalty = Math.max(0, state.stats.stress - 60) * 0.4;
  const overload = Math.max(0, commitmentLoad(state) - 3.5) * 2.5;
  const major = educationFields(state).has(job.professionId) ? 4 : 0;
  // The rest of your life shows up at work: being ill, being miserable, what colleagues say about you, and real skill.
  const illness = Math.max(0, 40 - (state.stats.health ?? 60)) * 0.3;
  const mood = (state.stats.happiness ?? 50) < 30 ? -(30 - state.stats.happiness) * 0.15 : (state.stats.happiness ?? 50) >= 75 ? 2 : 0;
  const standing = workRepBonus(state) * 40;
  const craft = Math.max(0, Math.min(3, (Math.max(0, ...jobSkills(job.professionId).map((id) => skill(state, id))) - 30) / 20));
  return 24 + aptitude + job.boss * 0.2 + job.coworkers * 0.05 + effort + major + departmentEffect + rng.int(-10, 10) - stressPenalty - overload - illness + mood + standing + craft;
}

/** Graduates trainees whose next level is unlocked; lets go of those past the deadline. Returns true if the job ended. */
function traineeTick(ctx, job, profession, program) {
  const { state } = ctx;
  const level = levelById(profession, job.levelId);
  const next = levelById(profession, program.next);
  if (!next) return false;
  if (program.academy) runAcademy(ctx, next);
  if (job.yearsInLevel < levelYears(job, level)) return false;
  const check = levelCheck(state, next);
  if (check.ok) {
    if (promote(ctx, next.id)) {
      job.probationLeft = probationYears(profession);
      ctx.log(`You completed ${program.label}.${job.probationLeft ? ` Probation: ${job.probationLeft} yr.` : ''}`, '🎓', 'milestone');
    }
    return false;
  }
  const left = level.years + program.grace - job.yearsInLevel;
  if (left <= 0) {
    leaveJob(ctx, `You didn't complete ${program.label} in time (still missing ${check.missing.join(', ')})`, { fired: true });
    return true;
  }
  ctx.log(`You still need ${check.missing.join(', ')} to finish ${program.label}. ${left} year${left > 1 ? 's' : ''} left before you're let go.`, '⏳', 'warn');
  return false;
}

export function careerOnAgeUp(ctx) {
  const { state, rng } = ctx;
  const job = state.career.job;
  const leave = state.career.leave;
  if (leave && state.character.age - leave.startAge > USERRA_YEARS && state.military.service?.component === 'active') {
    endMilitaryLeave(ctx, `Your USERRA reemployment rights ran out after ${USERRA_YEARS} years of service`);
  }
  // Laid off in a RIF: the agency may call you back.
  if (!job) {
    recallTick(ctx, RIF_DEPS);
    return;
  }
  const profession = getProfession(job.professionId);
  // Older saves: give a command rank its unit (and rename units from before agencies named their own), once.
  // Older saves: a national force or agency gets its full national rank structure.
  if (job.employer.size !== 'mega' && nationalBody(state, job.employer, profession)) {
    job.employer.size = 'mega';
    recalcSalary(state, job);
  }
  if (job.department && job.department.unitChecked !== 2) {
    job.department.unitChecked = 2;
    job.employer.city ??= job.employer.cityName ?? REGIONS[state.character.regionId]?.name.split(',')[0] ?? null;
    const lvl = levelById(profession, job.levelId);
    if (lvl) ensureDepartment(job, lvl);
  }
  // Older saves abroad: an emergency service filed under the city government becomes its own body.
  if ((state.character.countryId ?? 'US') !== 'US' && !job.headOf && orgOf(state, job.employer)?.typeId === 'cityGov' && ['police', 'fire', 'ems', 'dispatch'].includes(job.professionId)) {
    attachOrg(state, job.employer, profession, state.character.regionId);
    job.supervisorId = null;
  }
  // Older saves abroad: a public job on a US pension plan moves to the country's own scheme (credit so far stays).
  const cc = state.character.countryId ?? 'US';
  if (cc !== 'US' && job.employer.benefits?.pension && !job.employer.benefits.pension.includes(':')) {
    const local = localPlanId(cc, job.employer.benefits.pension);
    if (local !== job.employer.benefits.pension) job.employer.benefits.pension = local;
  }
  chainOfCommand(state, job);
  job.paidThisYear = false;
  resetBudget(state, job.employer, job.sector);
  if (/(^|_)foreignService$/.test(job.professionId)) job.postingYears += 1;

  if (isDeployed(state)) {
    ctx.log(`Your position at ${job.employer.name} is protected under USERRA while you're mobilized.`, '🛡️');
    job.effort = 0;
    return;
  }

  job.yearsInLevel += 1;
  job.yearsAtEmployer += 1;
  vacancyTick(ctx, job);

  const departmentEffect = departmentTick(ctx, job);
  unionEmployeeTick(ctx, job);
  if (state.career.job !== job) return;

  // Pay (commission jobs swing with the market)
  recalcSalary(state, job);
  const gross = profession.commission ? Math.round(job.salary * rng.float(0.5, 1.6)) : job.salary;
  ctx.earn(gross, `${profession.commission ? 'Commissions' : 'Salary'} — ${job.title}`, { wage: true, ssCovered: jobPayCovered(state, job), ...(job.informal ? { informal: true } : {}) });
  job.paidThisYear = true;
  if (profession.flightHoursPerYear) ctx.emit('logbook:add', { hours: profession.flightHoursPerYear });

  // Retirement ages bind the career service, not political appointees (an ambassador serves at the head of government's pleasure).
  if (profession.mandatoryRetirement && !job.political && state.character.age >= profession.mandatoryRetirement) {
    ctx.emit('retirement:mandatory', { age: profession.mandatoryRetirement });
    return;
  }

  // Training positions graduate automatically — or wash out.
  const program = traineeProgram(job);
  if (program && traineeTick(ctx, job, profession, program)) return;

  // Evaluation
  const target = performanceTarget(state, rng, departmentEffect);
  job.performance = Math.round(clamp(job.performance * 0.55 + target * 0.45, 0, 100));
  job.effort = 0;
  job.boss = Math.round(clamp(job.boss + (50 - job.boss) * 0.1 + (job.performance - 50) * 0.1, 0, 100));
  job.coworkers = Math.round(clamp(job.coworkers + (55 - job.coworkers) * 0.15, 0, 100));
  const rating = ratingLabel(job.performance);
  const reviewer = chainOfCommand(state, job, { generate: false })?.supervisor;
  const by = reviewer && !reviewer.body ? ` (${reviewer.name}, ${reviewer.title})` : '';

  // Government: within-grade steps on the schedule's waiting periods. Companies: a merit raise
  // up the band, and a bonus.
  let raiseNote = '';
  if (onBands(job)) {
    const raise = bandYear(job, state.economy?.phase);
    recalcSalary(state, job);
    raiseNote = raise > 0 ? ` Merit raise ${Math.round(raise * 1000) / 10}%.` : job.band >= BAND_MAX ? ' Top of your band: no merit raise.' : ' No merit raise.';
    const bonus = profession.commission ? 0 : bonusFor(job, state.economy?.phase);
    if (bonus > 0) {
      ctx.earn(bonus, `Annual bonus — ${job.title}`, { wage: true, ssCovered: jobPayCovered(state, job) });
      raiseNote += ` Bonus $${bonus.toLocaleString()}.`;
    }
  } else if (stepFreeze(state, job)) {
    raiseNote = ' Step increases are frozen: the budget is in a fiscal emergency.';
  } else {
    const gained = scheduleYear(job, state.character.age);
    recalcSalary(state, job);
    raiseNote = gained > 1 ? ' Quality Step Increase.' : job.pay?.capped ? ' Pay is at the legal cap.' : '';
  }

  if (layoffCheck(ctx, job)) return;
  if (job.sector !== 'private') publicRifTick(ctx, job, RIF_DEPS);

  // Probation: any poor review ends the job; finishing it brings civil-service protection (and tenure for teachers).
  // (Not in the year you graduated from a training program: probation starts then.)
  if (job.probationLeft > 0 && job.yearsInLevel > 0) {
    if (job.performance < PROBATION_BAR) {
      leaveJob(ctx, `Released during your probationary period (rated ${rating})`, { fired: true });
      return;
    }
    job.probationLeft -= 1;
    if (!job.probationLeft) {
      if (TENURE_PROFESSIONS.includes(job.professionId)) {
        job.tenured = true;
        ctx.log(`You completed probation at ${job.employer.name} and earned tenure.`, '🎓', 'good');
      } else ctx.log(`You passed your probationary period at ${job.employer.name}.${job.sector === 'private' ? '' : ' Civil-service protections now apply.'}`, '✅', 'good');
    }
  }

  // A plateau lifts after a few years: new leadership, a fresh look (but you start one pass-over down).
  if ((job.passovers ?? 0) >= PLATEAU_AFTER) {
    job.plateauUntil ??= state.character.age + PLATEAU_YEARS;
    if (state.character.age >= job.plateauUntil) {
      job.passovers = 1;
      job.plateauUntil = null;
      ctx.log(`New leadership at ${job.employer.name} is taking a fresh look at you for promotion.`, '🔄', 'good');
    }
  }
  if (job.nextInLine && state.character.age - job.nextInLine.age > 6) job.nextInLine = null;
  const status = promotionStatus(state);
  const grievanceLimit = job.unionMember ? 3 + (['steward', 'officer', 'president'].includes(state.unions?.mine?.role) ? 1 : 0) : 2;
  // Ready to move up with nowhere to go: after a couple of years, another employer offers the promotion.
  job.stuckYears = job.performance >= 75 && status.noOpening ? (job.stuckYears ?? 0) + 1 : 0;
  if (job.stuckYears >= 2 && !profession.church && rng.chance(0.6)) outsidePromotionOffer(ctx, job, profession);
  // Up for promotion: a strong year, or a steady one after long enough in the rank.
  const upForIt = job.performance >= 70 || (job.performance >= 55 && job.yearsInLevel >= 4);
  if (upForIt && status.eligible) {
    job.lowYears = 0;
    // One review a year at most, and after a review that went nowhere, a year's wait before the next.
    const waiting = job.lastReviewAge != null && state.character.age - job.lastReviewAge < 2 && job.levelId === job.lastReviewLevel;
    ctx.log(`Annual review${by}: ${rating} (${job.performance}%). ${waiting ? 'Your name is on the list for next year.' : 'You\'re up for promotion.'}`, '🌟', 'good');
    if (waiting) return;
    job.lastReviewAge = state.character.age;
    job.lastReviewLevel = job.levelId;
    bumpYearly(state, 'career.requestPromotion');
    openPromotionReview(ctx);
  } else if (job.performance < 35) {
    job.warnings += 1;
    job.lowYears += 1;
    if (isTenured(job)) {
      job.warnings = Math.min(job.warnings, 1);
      ctx.log(`Annual review: ${rating}. Tenure protects your position.`, '🎓', 'warn');
      return;
    }
    // Sustained low performance: demotion first, termination when there's nowhere lower to go.
    if (job.lowYears >= 2 && demote(ctx, `rated ${rating} two years running`)) return;
    // Clergy aren't fired for a bad year: the bishop (or the board) moves them and sends them on retreat.
    if (profession.church && (job.warnings >= grievanceLimit || job.performance < 12)) {
      job.warnings = 0;
      job.lowYears = 0;
      job.performance = 45;
      ctx.log(`${job.employer.name} moved you to a small, quiet ${/clergy/i.test(job.professionId) ? 'parish' : 'post'} and asked you to make a retreat first.`, '🕯️', 'warn');
      return;
    }
    if (job.warnings >= grievanceLimit || (job.performance < 12 && rng.chance(0.5))) {
      leaveJob(ctx, `Rated ${rating} after repeated warnings${job.unionMember ? ' (the union grievance failed)' : ''}.`, { fired: true });
      return;
    }
    ctx.log(`Annual review${by}: ${rating} (${job.performance}%). HR issued a formal written warning (${job.warnings}/${grievanceLimit}).`, '⚠️', 'warn');
    ctx.stat('stress', 6);
  } else {
    job.lowYears = 0;
    if (job.performance >= 50) job.warnings = Math.max(0, job.warnings - 1);
    // An ordinary year's review goes in the diary when something changed, or every few years.
    const same = job.lastRating === rating && (job.yearsInLevel ?? 0) % 3 !== 0;
    job.lastRating = rating;
    if (same) return;
    ctx.log(`Annual review at ${job.employer.name}${by}: ${rating} (${job.performance}%). ${onBands(job) ? '' : `${payGradeLabel(job, state.character.countryId)}, step ${job.step}, `}$${job.salary.toLocaleString()}/yr.${raiseNote}${job.performance >= 75 && status.noOpening ? ` Ready to move up — but ${status.reason.charAt(0).toLowerCase()}${status.reason.slice(1)}.` : ''}`, '📈');
  }
}

export { ladderFor, levelById, hasFelony, recalcSalary };

/** What the public RIF rules need from the career engine. */
export const RIF_DEPS = {
  previousLevel: (job) => previousLevel(getProfession(job.professionId), job.employer.size, job.levelId),
  demote: (ctx, reason) => demote(ctx, reason),
  leaveJob: (ctx, reason) => leaveJob(ctx, reason),
  hire: (ctx, opts) => hire(ctx, opts),
  recalcSalary: (state, job) => recalcSalary(state, job),
};
export const RIF_RESOLVERS = rifResolvers(RIF_DEPS);
