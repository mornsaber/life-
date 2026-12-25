/**
 * The academic workplace beyond the research record (Academia.js runs the Ph.D., the market and
 * the tenure decision; Lab.js the lab; HealthScience.js the grant cycle):
 *
 *   Casualisation  Adjuncts and lecturers by the course: America's "freeway flyers" from the
 *                  1990s, the course cancelled in August, no health plan; colleges capping
 *                  adjuncts' courses to stay under the Affordable Care Act's thirty hours
 *                  (2013–14); the adjunct union drives (SEIU's Adjunct Action, later Faculty Forward, from 2013).
 *                  Britain's hourly-paid and fixed-term lecturers; Australia's casual academics
 *                  and the 2020 job losses.
 *   The audit      Britain's research assessments: the Research Selectivity Exercises (1986,
 *                  1989), the RAE (1992, 1996, 2001, 2008) and the REF (2014, 2021; the next in
 *                  2029): four outputs, the "REF transfer market" before the census date, the
 *                  impact case studies (from 2014), and being left out of the submission.
 *                  Australia's ERA (2010, 2012, 2015, 2018). The Education Reform Act 1988
 *                  ended academic tenure for new British appointments.
 *   Strikes        The UCU strikes over USS pensions (2018, 2019, 2020; pre-1992 universities),
 *                  the national strike of November 2022 and the marking and assessment boycott
 *                  of 2023.
 *   Tenure fights  Wisconsin's 2015 budget (Act 55) took tenure out of state law; the tenure-track
 *                  rat race; the department merger and the dean's restructuring; British redundancy
 *                  rounds (2024).
 *   Grant chasing  NIH's budget doubling (1998–2003) and the squeeze after; the 2013 sequester;
 *                  the 2025 grant terminations and the 15% overhead cap the courts blocked; the
 *                  European Research Council (2007); UKRI (2018) and Britain out of Horizon Europe
 *                  until 2024.
 *   Protests       Student protests seen from the front of the lecture hall: Columbia (April 1968),
 *                  May '68, Kent State and the national student strike (May 1970), Britain's fees
 *                  protests (November 2010), Chile (2011), Quebec's Maple Spring (2012),
 *                  #FeesMustFall (October 2015), the Gaza encampments (2024).
 *
 * Its own random stream. state.academicLife = { seen: {}, lastPapers, uss, union, lastPolitics }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { euMemberIn } from '../world/EuMembership.js';
import { stepForAtLeast } from '../career/CareerEngine.js';
import { recalcSalary } from '../career/Compensation.js';
import { ACADEMIC_JOBS } from './Academia.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((Math.imul(state.world?.seed ?? 17, 22695477) ^ (state.character.age * 3203 + 0xac + salt)) >>> 0);
const al = (state) => (state.academicLife ??= { seen: {} });
const once = (state, id) => { const s = al(state); if (s.seen[id] != null) return false; s.seen[id] = state.character.age; return true; };
const CASUAL = ['adjunct', 'lecturer', 'visiting', 'instructor'];
const TEACHING = ['university', 'college', 'communityCollege'];
const casual = (job) => CASUAL.includes(job.levelId);
const tenured = (job) => Boolean(job.tenured) || (job.abilities ?? []).includes('tenure');
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('academicLife.'));
const papers = (state) => state.science?.papers ?? 0;

/* ------------------------------------------------------------------ */
/* Casualisation                                                       */
/* ------------------------------------------------------------------ */

function casualTick(ctx, job, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const here = cc(state);
  const a = al(state);
  if (a.union) ctx.earn(Math.round((job.salary ?? 0) * 0.08), 'Adjunct union contract (per-course raise)', { wage: true });
  if (here === 'US' && y >= 1990) {
    if (once(state, 'casual.flyer')) ctx.log('Three campuses, two counties, one car: a "freeway flyer". You teach five sections by the course, with no office, no health plan, and no contract past December.', '🚗', 'warn');
    if (rng.chance(0.2)) {
      ctx.spend(Math.round((job.salary ?? 0) * 0.25), 'Course cancelled for low enrolment', { allowDebt: true });
      ctx.log('A week before term, the chair emailed: your section was cancelled for low enrolment. A quarter of your year\'s pay, gone.', '📭', 'bad');
    }
    if (y >= 2013 && y <= 2015 && once(state, 'casual.aca')) ctx.log('The college has capped adjuncts at three courses a term, to keep everyone under the Affordable Care Act\'s thirty hours and out of the health plan.', '📄', 'warn');
    if (y >= 2013 && !a.union && !a.seen.unionAsked && !pending(state) && rng.chance(0.25)) {
      a.seen.unionAsked = state.character.age;
      ctx.prompt({ type: 'academicLife.union', icon: '✊', title: 'An Adjunct Union', text: 'Organisers from SEIU\'s adjunct campaign (later called Faculty Forward) are signing up the part-time faculty here: per-course pay, contracts a term ahead, an office to meet students in.', options: [{ id: 'sign', label: '✍️ Sign a card and organise your department' }, { id: 'no', label: '🙅 Keep your head down', hint: 'Adjuncts are easy not to rehire' }] });
    }
  } else if (here === 'GB' && y >= 1995 && once(state, 'casual.gb')) ctx.log('You are hourly paid: the contact hours, not the marking or the preparation. A fixed-term contract to July, and another, maybe, in September.', '⏱️', 'warn');
  else if (here === 'AU' && y >= 1995 && once(state, 'casual.au')) ctx.log('A casual academic, paid by the tutorial: the marking rate assumes you can read an essay in eleven minutes.', '⏱️', 'warn');
  if (here === 'AU' && y === 2020 && once(state, 'casual.au2020')) {
    ctx.spend(Math.round((job.salary ?? 0) * 0.3), 'Casual teaching cut (international students shut out)', { allowDebt: true });
    ctx.log('2020: with the borders shut, the international students who paid the bills are gone. The casuals went first.', '📉', 'bad');
  }
  if (rng.chance(0.25)) ctx.stat('stress', 3);
}

/* ------------------------------------------------------------------ */
/* Research assessment (Britain, Australia)                            */
/* ------------------------------------------------------------------ */

/** Exercise years: [year, name, outputs expected since the last, impact?]. */
const UK_CYCLES = [[1986, 'the Research Selectivity Exercise', 2], [1989, 'the Research Selectivity Exercise', 2], [1992, 'the RAE', 3], [1996, 'the RAE', 4], [2001, 'the RAE', 4], [2008, 'the RAE', 4], [2014, 'the REF', 4, true], [2021, 'the REF', 3, true]];
const ERA_YEARS = [2010, 2012, 2015, 2018];

function assessmentTick(ctx, job, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const here = cc(state);
  const a = al(state);
  if (here === 'GB' && y >= 1988 && y <= 1989 && once(state, 'gb.1988')) ctx.log('The Education Reform Act 1988: academics appointed or promoted from now on can be made redundant. Tenure, for your generation, is over.', '📜', 'info');
  if (here === 'AU') {
    if (ERA_YEARS.includes(y) && once(state, `era.${y}`)) ctx.log(`${y}: Excellence in Research for Australia ranks every field at every university on a scale of one to five. The dean has the spreadsheet.`, '📊', 'info');
    return;
  }
  if (here !== 'GB') return;
  a.lastPapers ??= papers(state);
  const cycle = UK_CYCLES.find(([yr]) => yr === y);
  const next = UK_CYCLES.find(([yr]) => yr === y + 1);
  // The transfer window: stars poached before the census date.
  if (next && next[0] >= 1996 && papers(state) - a.lastPapers >= next[2] + 1 && !pending(state) && rng.chance(0.35)) {
    ctx.prompt({ type: 'academicLife.transfer', icon: '🔁', title: 'The Transfer Market', text: `${next[1] === 'the REF' ? 'The REF' : 'The RAE'} census date is next year, and a rival university wants your four outputs on its submission: a chair, a research allowance, no first-year teaching.`, options: [{ id: 'counter', label: '💼 Take it to your head of department', hint: 'A counter-offer, probably' }, { id: 'no', label: '🏠 Stay loyal' }] });
  }
  if (!cycle || !once(state, `ref.${y}`)) return;
  const [, name, need, impact] = cycle;
  const since = papers(state) - a.lastPapers;
  a.lastPapers = papers(state);
  if (since >= need) {
    job.performance = Math.min(100, (job.performance ?? 60) + 5);
    ctx.log(`${y}: ${name}. Your outputs went in: internal readers graded them "3*" and "4*", and the department held its funding.`, '📊', 'good');
    if (impact && rng.chance(0.3)) { ctx.stat('stress', 4); ctx.log('You wrote one of the department\'s impact case studies: five pages proving your research changed something outside the university.', '🌍', 'info'); }
  } else {
    job.performance = Math.max(0, (job.performance ?? 60) - 5);
    ctx.stat('happiness', -4);
    ctx.log(`${y}: ${name}. You were left out of the submission: not enough outputs at the grade.${y >= 2014 ? ' HR mentioned a "teaching and scholarship" contract.' : ''}`, '📊', 'bad');
  }
  if (y === 2021) ctx.log('The next exercise is set for 2029.', '📊', 'info');
}

/* ------------------------------------------------------------------ */
/* Strikes (Britain)                                                    */
/* ------------------------------------------------------------------ */

/** [year, days of pay at stake, uss-only, text, after]. Approximation: the 2023 boycott as ~a fifth of a year's pay docked. */
const UCU_STRIKES = [
  [2018, 14, true, 'February 2018: UCU has called fourteen days of strikes at the pre-1992 universities over cuts to the USS pension. Teach-ins on the picket line, in the snow.', 'The employers backed down to a joint expert panel; the cut was shelved, for now.'],
  [2019, 8, true, 'November 2019: eight days of strikes over USS pensions, pay, workloads and casual contracts ("the four fights").', 'Nothing settled. More strike days are called for February.'],
  [2020, 14, true, 'February 2020: fourteen more days of strikes over pensions and pay.', 'The last days merged into the lockdown: the picket lines emptied, and the teaching went online.'],
  [2022, 3, false, 'November 2022: UCU calls out staff at some 150 universities over pay and pensions, the biggest strike in British higher education.', 'More days in February and March; then the marking boycott.'],
  [2023, 50, false, 'April 2023: the marking and assessment boycott. Employers say they will dock half your pay for every day you refuse to mark, or all of it.', 'The boycott ended in September; some students graduated without a classified degree.'],
];

function strikeTick(ctx, job, rng) {
  const { state } = ctx;
  if (cc(state) !== 'GB' || !TEACHING.includes(job.professionId) || pending(state)) return;
  const y = yearNow(state);
  const a = al(state);
  a.uss ??= rng.chance(0.55); // a pre-1992 university, in the USS scheme
  const s = UCU_STRIKES.find(([yr, , ussOnly]) => yr === y && (!ussOnly || a.uss));
  if (!s || !once(state, `ucu.${y}`)) return;
  ctx.prompt({ type: 'academicLife.strike', icon: '🪧', title: 'The Picket Line', text: s[3], options: [{ id: 'strike', label: '🪧 Strike', hint: 'Lose the pay for the days' }, { id: 'work', label: '🚶 Cross the picket line', hint: 'Your students, your colleagues' }], data: { year: y } });
}

/* ------------------------------------------------------------------ */
/* Tenure fights, campus politics and the grant chase                  */
/* ------------------------------------------------------------------ */

function politicsTick(ctx, job, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const here = cc(state);
  const a = al(state);
  if (here === 'US' && job.professionId === 'university' && stateIdOf(state) === 'WI' && y >= 2015 && y <= 2016 && once(state, 'wi.act55')) ctx.log('July 2015: the state budget, Act 55, took tenure out of Wisconsin law and let the regents lay off tenured faculty when programs close. Colleagues start answering other universities\' calls.', '📜', 'warn');
  if (here === 'GB' && y >= 2024 && y <= 2025 && once(state, 'gb.cuts')) { ctx.stat('stress', 5); ctx.log('Your university is in deficit and has announced a "transformation programme": voluntary severance, then compulsory redundancies, and modern languages to close.', '📉', 'bad'); }
  if (job.levelId === 'assistant' && job.tenureClock && rng.chance(0.3)) {
    ctx.stat('stress', 2);
    ctx.log(rng.pick(['The third-year review: "promising, but needs to show a clear research trajectory".', 'A colleague two doors down was denied tenure. Her office was empty by June.', 'You said yes to one committee too many. The book is a year behind.', 'Every weekend this term went on a grant you didn\'t get.']), '⏳', 'warn');
  }
  if (tenured(job) && !pending(state) && y >= 1970 && (a.lastPolitics == null || state.character.age - a.lastPolitics >= 6) && rng.chance(0.15)) {
    a.lastPolitics = state.character.age;
    ctx.prompt({ type: 'academicLife.merger', icon: '🏛️', title: 'Restructuring', text: 'The dean wants to fold your department into a new "School" with two others: one head, one budget, fewer posts. The faculty meeting is on Thursday.', options: [{ id: 'fight', label: '🗣️ Lead the opposition', hint: 'Faculty governance, and enemies' }, { id: 'chair', label: '📋 Volunteer to chair the transition', hint: 'A step toward administration' }, { id: 'quiet', label: '🤐 Keep your head down' }] });
  }
}

function grantTick(ctx, job) {
  const { state } = ctx;
  if (!['university', 'college', 'research', 'nationalLab'].includes(job.professionId) || CASUAL.includes(job.levelId)) return;
  const y = yearNow(state);
  const here = cc(state);
  if (here === 'US') {
    if (y >= 1999 && y <= 2003 && once(state, 'grant.doubling')) ctx.log('Congress is doubling the NIH budget in five years (1998–2003). Universities are building labs to fill with the money.', '💵', 'good');
    if (y >= 2006 && y <= 2012 && state.academicLife.seen['grant.doubling'] != null && once(state, 'grant.flat')) ctx.log('The doubling is over and the budget is flat. All the new labs are applying for the same money; success rates fall toward one in five.', '💵', 'warn');
    if (y === 2013 && once(state, 'grant.sequester')) ctx.log('March 2013: the sequester cut five per cent from the NIH and the NSF. The payline dropped; good proposals went unfunded.', '✂️', 'bad');
    if (y === 2025 && once(state, 'grant.2025')) { ctx.stat('stress', 6); ctx.log('2025: federal agencies terminated thousands of grants mid-award, and the NIH tried to cap overheads at fifteen per cent until the courts blocked it. Your university froze hiring.', '✂️', 'bad'); }
  }
  if (euMemberIn(here, y) && y >= 2007 && y <= 2009 && once(state, 'grant.erc')) ctx.log('The new European Research Council funds "frontier research" by one test only, excellence. Its Starting Grants are the prize every young researcher in Europe now chases.', '🇪🇺', 'info');
  if (here === 'GB' && y >= 2018 && y <= 2019 && once(state, 'grant.ukri')) ctx.log('April 2018: the seven research councils are merged into UK Research and Innovation.', '🏛️', 'info');
  if (here === 'GB' && y >= 2021 && y <= 2023 && once(state, 'grant.horizon')) ctx.log('After Brexit, Britain is out of Horizon Europe: European grants you won must be taken abroad or swapped for a UK guarantee. Association is agreed in September 2023, from 2024.', '🇪🇺', 'warn');
  if ((state.science?.unfunded ?? 0) >= 2 && once(state, 'grant.treadmill')) ctx.log('Writing grants now takes more of your year than research. Two rejections, the reviews contradicting each other, and resubmission in four months.', '📭', 'warn');
}

/* ------------------------------------------------------------------ */
/* Student protests, from the front of the lecture hall                */
/* ------------------------------------------------------------------ */

/** [country, year, title, text, risk of trouble if you join, after, regionPrefix?]. */
const PROTESTS = [
  ['US', 1968, 'The Occupation', 'April 1968: students have occupied five buildings at Columbia over the war research institute and the gym in Morningside Park. On your own campus there is a sit-in at the administration building, and your students ask where you stand.', 0.1, 'At Columbia the police cleared the buildings at night; over seven hundred were arrested. Across the country, faculty argued about it in every common room.'],
  ['FR', 1968, 'Mai 68', 'May 1968: the Sorbonne is occupied, the Latin Quarter barricaded, and the general assemblies are debating whether to abolish the examinations. Your students want you there.', 0.1, 'The Faure law that autumn rebuilt the universities: elected councils, the old faculties broken up.'],
  ['US', 1970, 'Kent State', 'May 1970: the National Guard shot dead four students at Kent State. A national student strike is shutting hundreds of campuses; your students want classes cancelled for the rest of term.', 0.05, 'Ten days later, police killed two students at Jackson State. Some colleges let students take pass grades and go home.'],
  ['GB', 2010, 'The Fees Protests', 'November 2010: the government plans to triple tuition fees to £9,000. Fifty thousand students march in London; some of them smash the windows of Millbank Tower. Your students are occupying the lecture theatre.', 0.05, 'Parliament voted the rise through in December, by twenty-one votes.'],
  ['CL', 2011, 'The Chilean Winter', '2011: Chile\'s students are occupying the universities for free public education, marching in hundreds of thousands. Your campus has been occupied for months.', 0.1, 'The protest leaders went on to Congress; free tuition for poorer students came in 2016.'],
  ['CA', 2012, 'The Maple Spring', 'Spring 2012: Quebec\'s students are on strike against a tuition increase, in red squares. Bill 78 restricts the protests, and your classes are being picketed.', 0.05, 'The government fell in September; the new one cancelled the increase.', 'CA-QC'],
  ['ZA', 2015, '#FeesMustFall', 'October 2015: students have shut down the universities against a fee rise, marching on Parliament and the Union Buildings. Exams are postponed.', 0.1, 'The president announced a zero fee increase for 2016; free higher education for poorer students followed in 2018.'],
  ['US', 2024, 'The Encampment', 'April 2024: after Columbia called in the police, tent encampments over the war in Gaza spread to campuses across the country, including yours. The president\'s office says the lawn will be cleared.', 0.2, 'Over three thousand were arrested on American campuses that spring. Faculty were among them.'],
  ['GB', 2024, 'The Encampment', 'May 2024: students have pitched tents on the quad over the war in Gaza, demanding the university divest. Management wants staff to stay away.', 0.05, 'Some universities negotiated; others went to the courts for possession orders.'],
];

function protestTick(ctx, job) {
  const { state } = ctx;
  if (!TEACHING.includes(job.professionId) || pending(state)) return;
  const y = yearNow(state);
  const here = cc(state);
  const p = PROTESTS.find(([c, yr, , , , , region]) => c === here && yr === y && (!region || stateIdOf(state) === region));
  if (!p || !once(state, `protest.${here}${y}`)) return;
  ctx.prompt({
    type: 'academicLife.protest', icon: '📣', title: p[2], text: p[3],
    options: [
      { id: 'join', label: '✊ Stand with the students', hint: tenured(job) ? 'Tenure protects you, mostly' : 'Untenured: careful', tone: p[4] >= 0.15 ? 'danger' : undefined },
      { id: 'mediate', label: '🕊️ Offer to mediate with the administration' },
      { id: 'teach', label: '📚 Keep teaching your classes' },
    ],
    data: { year: y, cc: here },
  });
}

export const AcademicLifeModule = {
  id: 'academicLife',
  order: 31.45, // after the research record and the publishing reviews
  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    if (!state.character.alive || state.legal?.incarceration || !job || !ACADEMIC_JOBS.includes(job.professionId)) return;
    const rng = rngOf(state);
    al(state);
    if (casual(job)) casualTick(ctx, job, rng);
    else if (TEACHING.includes(job.professionId)) assessmentTick(ctx, job, rng);
    strikeTick(ctx, job, rng);
    protestTick(ctx, job);
    if (!casual(job)) politicsTick(ctx, job, rng);
    grantTick(ctx, job);
  },
  resolvers: {
    union(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId !== 'sign') return ctx.log('You kept your head down. You were rehired in August, as always, the week before term.', '🙅', 'info');
      ctx.stat('stress', 4);
      if (rngOf(state, 1).chance(0.55)) {
        state.academicLife.union = true;
        return ctx.log('The part-time faculty voted to unionise. The first contract raised the per-course rate and promised notice before a course is cut.', '✊', 'good');
      }
      return ctx.log('The college hired a law firm, and the vote failed by a few dozen. You were not offered a spring section.', '✊', 'bad');
    },
    transfer(ctx, _data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      if (!job || optionId !== 'counter') return ctx.log('You stayed. Your head of department noticed, and said so.', '🏠', 'info');
      if (rngOf(state, 2).chance(0.6)) {
        stepForAtLeast(state, job, Math.round(job.salary * 1.1));
        recalcSalary(state, job);
        return ctx.log('Your head of department matched it: a ten per cent rise and a sabbatical term, to keep your outputs in the submission.', '💼', 'good');
      }
      return ctx.log('No counter-offer. "We wish you well." You stayed anyway, a little sore.', '💼', 'warn');
    },
    strike(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      const s = UCU_STRIKES.find(([yr]) => yr === data?.year);
      if (!job || !s) return undefined;
      if (optionId === 'strike') {
        ctx.spend(Math.round((job.salary ?? 0) * s[1] / 260), s[0] === 2023 ? 'Pay docked (marking boycott)' : 'Strike deductions', { allowDebt: true });
        ctx.stat('happiness', 2);
        ctx.log(`You were on the picket line. ${s[4]}`, '🪧', 'info');
      } else {
        ctx.stat('stress', 3);
        ctx.stat('happiness', -2);
        ctx.log(`You crossed the line and taught to half-empty rooms. ${s[4]}`, '🚶', 'info');
      }
      return undefined;
    },
    merger(ctx, _data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      if (!job) return undefined;
      if (optionId === 'fight') {
        ctx.stat('stress', 5);
        if (rngOf(state, 3).chance(0.4)) return ctx.log('The faculty senate voted the merger down. The dean left for another university the next year.', '🗣️', 'good');
        job.performance = Math.max(0, job.performance - 4);
        return ctx.log('The merger went through anyway. The new head remembers who spoke on Thursday.', '🗣️', 'bad');
      }
      if (optionId === 'chair') {
        ctx.stat('stress', 6);
        job.performance = Math.min(100, job.performance + 5);
        return ctx.log('You chaired the transition committee: forty meetings, a new budget model, and the dean\'s eye on you for an associate dean\'s post.', '📋', 'good');
      }
      return ctx.log('You kept your head down. The new School has a logo, and one fewer post in your field.', '🤐', 'info');
    },
    protest(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      const p = PROTESTS.find(([c, yr]) => c === data?.cc && yr === data?.year);
      if (!job || !p) return undefined;
      if (optionId === 'join') {
        ctx.stat('happiness', 3);
        if (rngOf(state, 4).chance(p[4])) {
          job.performance = Math.max(0, job.performance - (tenured(job) ? 4 : 10));
          ctx.stat('stress', 8);
          ctx.log('You stood between the police and your students and were arrested with them. The charges were dropped; the provost\'s letter went in your file.', '🚔', 'bad');
        } else ctx.log('You held your class on the lawn with them, and signed the faculty letter.', '✊', 'info');
      } else if (optionId === 'mediate') {
        ctx.stat('stress', 4);
        job.performance = Math.min(100, job.performance + 3);
        ctx.log('You spent nights shuttling between the students\' assembly and the president\'s office. Both sides thought you were on the other\'s.', '🕊️', 'info');
      } else ctx.log('You kept teaching. Half the seats were empty, and the half who came wanted to talk about nothing else.', '📚', 'info');
      ctx.log(p[5], '📰', 'info');
      return undefined;
    },
  },
};
