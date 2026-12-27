/**
 * Degrees and diplomas earned through work: the employer-paid MBA, the doctorate a lab put you
 * through, the Diploma in Public Health, the hotel-school or nursery-nurse diploma.
 *
 * Two routes lead here, and both end in an ordinary record in state.education.degrees (type,
 * programme, institution, year, field), so the résumé, the Education tab and every job's
 * education check (meetsEducation: an MBA-required board seat) see it:
 *
 *   A vocation course (career/vocations/*.js: business's MBA, science's doctorate…) finished
 *   alongside the job. Vocations.js keeps the course record; syncCourseDegrees() writes the
 *   matching degree, and also migrates saves that finished such a course before degrees were
 *   written (the bug: a finished company MBA showed nowhere and counted for nothing).
 *
 *   The "Company-Paid MBA?" workplace event: you enrol part-time (evenings) at a local business
 *   school through the education system, and the company pays the tuition.
 *
 * Sponsorship and the bond: a big or public employer pays the whole course in exchange for a
 * stay of three years after it ends; a medium firm's tuition assistance pays its yearly allowance
 * and asks nothing back. Leave a full sponsor early (resigning, or dismissed) and you repay a
 * share for the years you didn't serve; mid-course you repay what it has spent. Redundancy,
 * closure, retirement, illness and war call-ups waive the bond, as such agreements usually did.
 * Approximation: company sponsorship from 1931 (MIT's company-sponsored Sloan Fellows), public
 * employers' at any date.
 *
 * state.vocation[pack].sponsored[courseId] = { employer, paid, bondYears } (while the course runs)
 * degree.sponsor = { employer, paid, bondYears, bondUntil, settled? }
 */
import { yearNow } from '../world/Eras.js';
import { PROGRAMS } from './Catalog.js';
import { universitiesFor } from './Universities.js';
import { enrollmentEligibility, startEnrollment } from './EducationEngine.js';
import { VOCATIONS, peekVocation } from '../career/vocations/registry.js';
import { executiveMbaOffered, mbaOffered } from './BusinessSchools.js';
import { getProfession } from '../career/JobTrees.js';

const cap = (s) => String(s).replace(/^(a|an|the) /i, '').replace(/^./, (c) => c.toUpperCase());
const nameOf = (state, item) => (typeof item.name === 'function' ? item.name(state) : item.name);
const yearAt = (state, age) => yearNow(state) - ((state.character.age ?? age) - age);
const bachelorMajor = (state) => state.education.degrees.filter((d) => d.type === 'bachelor' || d.type === 'master').map((d) => d.major).find(Boolean) ?? null;
const gradeOf = (state) => {
  const job = state.career?.job;
  return job ? getProfession(job.professionId)?.levels.find((l) => l.id === job.levelId)?.grade ?? 0 : 0;
};

/** A diploma with no degree level of its own: listed on the CV, ranked beside a school certificate. */
const diploma = (label) => (state, course) => ({ type: 'certificate', programId: `course:${course.id}`, major: null, label: label ?? cap(nameOf(state, course)) });

/**
 * Vocation courses that are qualifications, by course id: (state, course, year) → the degree's
 * type, programme and label. Courses that are licences (Vocations COURSE_CREDENTIAL) are kept
 * under Licences instead and are not listed here; nor are short courses and executive education.
 */
export const COURSE_DEGREES = {
  // Part-time while working: an "executive MBA" for those already near the top, once there was one.
  mba: (state, course, year, age) => ({ type: 'master', programId: 'mba', major: 'business', ...(gradeOf(state) >= 7 && executiveMbaOffered(state) && age === state.character.age ? { label: 'Executive Master of Business Administration (EMBA)', executive: true } : {}) }),
  phd: (state) => ({ type: 'doctorate', programId: 'phd', major: bachelorMajor(state) }),
  mph: (state, course, year) => (year >= 1960 ? { type: 'master', programId: 'mph', major: null } : { type: 'certificate', programId: 'course:dph', major: null, label: 'Diploma in Public Health' }),
  publicHealth: (state, course, year) => (year >= 1960 ? { type: 'master', programId: 'mph', major: null } : { type: 'certificate', programId: 'course:dph', major: null, label: 'Diploma in Public Health' }),
  librarianship: (state, course, year) => (year >= 1960 ? { type: 'master', programId: 'mls', major: null } : { type: 'certificate', programId: 'course:librarianship', major: null, label: 'Library Association examinations' }),
  socialWorkQual: (state, course, year) => (year >= 2003 && (state.character.countryId ?? 'US') === 'GB' ? { type: 'bachelor', programId: 'bachelor', major: 'socialWork' } : diploma()(state, course)),
  teacherTraining: diploma(),
  midwifery: diploma(),
  dramaSchool: diploma(),
  conservatoire: diploma('Conservatoire diploma'),
  interpreting: diploma(),
  fashionSchool: diploma(),
  culinarySchool: diploma(),
  hotelSchool: diploma(),
  nnc: diploma(),
  agCollege: diploma(),
  foresterDip: diploma(),
  tropical: diploma(),
  canonLaw: diploma('Licentiate in Canon Law (JCL)'),
};

/** The university a part-time degree is taken at: the one in your city that teaches it, else the country's best. */
function institutionFor(state, programId, { best = false } = {}) {
  if (!PROGRAMS[programId]) return null;
  let list = [];
  try { list = universitiesFor(state, programId, { abroad: false }); } catch { return null; }
  const here = state.character.regionId;
  const inPerson = list.filter((u) => u.type !== 'online' && !u.offshore);
  if (best) return [...inPerson].sort((a, b) => (b.prestige ?? 0) - (a.prestige ?? 0))[0] ?? null;
  return inPerson.find((u) => u.region === here) ?? inPerson[0] ?? list[0] ?? null;
}

/** Who pays for a course that is a qualification: { share 0–1, bondYears, employer } or null. */
export function courseSponsorship(state, course) {
  if (!COURSE_DEGREES[course?.id] || !course.cost) return null;
  const job = state.career?.job;
  if (!job?.employer) return null;
  const publicJob = job.sector && job.sector !== 'private';
  if (!publicJob && yearNow(state) < 1931) return null;
  if (publicJob || ['large', 'enterprise', 'mega'].includes(job.employer.size)) return { share: 1, bondYears: 3, employer: job.employer.name };
  const allowance = job.employer.benefits?.tuition ?? 0;
  if (allowance > 0) return { share: Math.min(1, (allowance * Math.max(1, course.years ?? 1)) / course.cost), bondYears: 0, employer: job.employer.name };
  return null;
}
/** A line for the course button: who pays, and on what terms. */
export function sponsorNote(state, course) {
  const s = courseSponsorship(state, course);
  if (!s) return '';
  return s.share >= 1 ? ` · ${s.employer} pays${s.bondYears ? `, if you stay ${s.bondYears} years after` : ''}` : ` · ${s.employer}'s tuition assistance pays part`;
}
/** A course is starting (Vocations.js): remember who is paying, for the bond. */
export function noteCourseStarted(state, pack, course, { sent = false } = {}) {
  const s = courseSponsorship(state, course) ?? (sent && COURSE_DEGREES[course.id] ? { share: 1, bondYears: 0, employer: state.career.job.employer.name } : null);
  if (!s) return;
  const v = peekVocation(state, pack);
  v.sponsored ??= {};
  v.sponsored[course.id] = { employer: s.employer, paid: Math.round((course.cost ?? 0) * s.share), bondYears: s.share >= 1 ? s.bondYears : 0 };
}

/** The degree record for a finished vocation course (null if it isn't a qualification). */
export function courseDegree(state, course, doneAge, sponsor = null) {
  const spec = COURSE_DEGREES[course.id];
  if (!spec) return null;
  const year = yearAt(state, doneAge);
  const d = spec(state, course, year, doneAge);
  const uni = PROGRAMS[d.programId] ? institutionFor(state, d.programId, { best: d.executive }) : null;
  const rec = {
    ...d, schoolId: uni?.type ?? (d.type === 'certificate' ? 'technical' : 'state'),
    ...(uni ? { universityId: uni.id, schoolName: uni.name, prestige: uni.prestige } : {}),
    country: uni?.country ?? state.character.countryId ?? 'US', year: doneAge, partTime: true, viaWork: course.id,
  };
  if (sponsor) rec.sponsor = { ...sponsor, bondUntil: doneAge + (sponsor.bondYears ?? 0) };
  return rec;
}

/**
 * Write the degree for every finished qualification course that has none yet: run after a course
 * finishes, each year, and on load (an old save's finished company MBA appears).
 */
export function syncCourseDegrees(state) {
  if (!state.vocation || !state.education?.degrees) return [];
  const added = [];
  for (const pack of Object.values(VOCATIONS)) {
    const v = state.vocation[pack.id];
    if (!v?.courses) continue;
    for (const course of pack.courses ?? []) {
      const done = v.courses[course.id];
      if (done == null || !COURSE_DEGREES[course.id]) continue;
      if (state.education.degrees.some((d) => d.viaWork === course.id)) continue;
      const sponsor = v.sponsored?.[course.id] ?? null;
      const rec = courseDegree(state, course, done, sponsor);
      if (v.sponsored) delete v.sponsored[course.id];
      // Already held by the ordinary route (an MBA from university before): nothing to add.
      if (!rec || (PROGRAMS[rec.programId] && state.education.degrees.some((d) => d.programId === rec.programId && (d.major ?? null) === (rec.major ?? null)))) continue;
      state.education.degrees.push(rec);
      added.push(rec);
    }
  }
  return added;
}

/* ------------------------------------------------------------------ */
/* The company-paid evening MBA (work event bz.mba)                    */
/* ------------------------------------------------------------------ */

function startSponsoredMba(ctx, { bondYears = 3 } = {}) {
  const { state } = ctx;
  const job = state.career.job;
  if (!job || !mbaOffered(state)) return;
  if (state.education.degrees.some((d) => d.programId === 'mba')) return ctx.log('You already hold an MBA.', '🎓', 'info');
  const uni = institutionFor(state, 'mba');
  const check = uni ? enrollmentEligibility(state, 'mba', uni.id, 'business') : { ok: false, reason: 'No business school near you' };
  if (!check.ok) return ctx.log(`${job.employer.name} would have paid, but the business school said no: ${check.reason.toLowerCase()}.`, '🎓', 'warn');
  if (!startEnrollment(ctx, { programId: 'mba', uni, major: 'business', pace: 'part' })) return;
  state.education.enrolled.sponsor = { employer: job.employer.name, paid: 0, bondYears };
  ctx.log(`${job.employer.name} is paying your tuition, as long as you stay ${bondYears} years after you graduate.`, '🏢', 'info');
}

/* ------------------------------------------------------------------ */
/* The bond                                                            */
/* ------------------------------------------------------------------ */

/** Leaving that doesn't break a training bond: the employer let you go, or life did. */
const WAIVED = /\b(laid off|layoffs?|redundan\w*|closed|closure|collaps\w*|bankrupt\w*|went under|wound up|dissolv\w*|retir\w*|died|death|illness|ill health|health|disab\w*|injur\w*|war|conscript\w*|drafted|call-?up|mobili[sz]\w*|privati[sz]\w*|nationali[sz]\w*|merg\w*|restructur\w*|takeover|eliminated|abolished)\b/i;

function onSeparated(ctx, { job, reason }) {
  const { state } = ctx;
  const employer = job?.employer?.name;
  if (!employer) return;
  const fired = state.career.history.at(-1)?.fired;
  const waived = !fired && WAIVED.test(String(reason ?? ''));
  const age = state.character.age;
  const repay = (amount, what) => {
    if (amount <= 0) return;
    if (waived) return ctx.log(`${employer} waived the rest of your ${what} bond.`, '🤝', 'good');
    ctx.spend(amount, `Repaying ${employer} for your ${what}`, { allowDebt: true });
    ctx.log(`You left ${employer} before your ${what} bond was served, and repaid $${amount.toLocaleString()} of the tuition it paid.`, '💸', 'bad');
  };
  // A degree the employer paid for, with the stay still owed.
  for (const d of state.education.degrees) {
    const s = d.sponsor;
    if (!s || s.settled || s.employer !== employer) continue;
    s.settled = true;
    if (!(s.bondUntil > age) || !s.bondYears) continue;
    repay(Math.round((s.paid ?? 0) * Math.min(1, (s.bondUntil - age) / s.bondYears)), d.executive ? 'EMBA' : d.programId === 'mba' ? 'MBA' : 'training');
  }
  // A sponsored course or degree still under way: the sponsor stops paying and wants back what it spent.
  for (const pack of Object.values(VOCATIONS)) {
    const sp = state.vocation?.[pack.id]?.sponsored;
    for (const [id, s] of Object.entries(sp ?? {})) {
      if (s.employer !== employer) continue;
      delete sp[id];
      if (s.bondYears) repay(s.paid ?? 0, id === 'mba' ? 'MBA' : 'course');
    }
  }
  const e = state.education.enrolled;
  if (e?.sponsor?.employer === employer) {
    const s = e.sponsor;
    delete e.sponsor;
    if (s.bondYears) repay(s.paid ?? 0, e.programId === 'mba' ? 'MBA' : 'degree');
    ctx.log(`${employer} no longer pays your tuition.`, '🎓', 'info');
  }
}

export const SponsoredDegreesModule = {
  id: 'sponsoredDegrees',
  order: 10.5, // after vocations (6.5) and education (10): a course finished this year gets its degree this year

  init(state) {
    if (state?.education && state.vocation) syncCourseDegrees(state);
  },

  setup(engine) {
    engine.bus.on('career:separated', ({ ctx, job, reason }) => onSeparated(ctx, { job, reason }));
    engine.bus.on('career:sponsoredStudy', ({ ctx, programId, bondYears }) => { if (programId === 'mba') startSponsoredMba(ctx, { bondYears }); });
    // The sponsored evening degree graduates: the bond starts.
    engine.bus.on('education:graduated', ({ ctx, degree }) => {
      if (degree?.sponsor) degree.sponsor.bondUntil = ctx.state.character.age + (degree.sponsor.bondYears ?? 0);
    });
  },

  onAgeUp(ctx) {
    syncCourseDegrees(ctx.state);
  },
};
