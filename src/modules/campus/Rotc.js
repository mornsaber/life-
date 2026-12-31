/**
 * Officer pipelines through college: ROTC (scholarship or not, alongside a
 * normal degree) and the federal service academies (free tuition, barracks,
 * a congressional nomination to get in). Both commission you as an officer
 * at graduation through the military module; scholarship cadets and academy
 * graduates owe active-duty service, and quitting after contracting means
 * repaying the scholarship.
 */
import { nominationBonus } from '../education/K12.js';
import { BRANCHES, enlist } from '../military/MilitaryEngine.js';
import { mosOptions } from '../military/index.js';
import { MOS, defaultMos } from '../military/MOS.js';
import { hasFelony, yearlyCount, bumpYearly, criminalRecord } from '../../core/State.js';
import { clamp } from '../../core/Random.js';
import { onCampus } from './Network.js';
import { moveIntoDorm } from './HousingDorms.js';
import { isAbroad, countryOf } from '../world/Countries.js';
import { nationalBranch } from '../world/NationalForces.js';
import { campusCadets, campusObligation, academyName } from '../world/MilitaryLocal.js';
import { womenMayJoin } from '../military/WomensServices.js';
import { yearNow } from '../world/Eras.js';

export const ROTC_BRANCHES = ['army', 'navy', 'airforce'];
export const ACADEMIES = {
  army: { name: 'U.S. Military Academy (West Point)', icon: '🏰' },
  navy: { name: 'U.S. Naval Academy (Annapolis)', icon: '⚓' },
  airforce: { name: 'U.S. Air Force Academy', icon: '🛩️' },
  coastguard: { name: 'U.S. Coast Guard Academy', icon: '🛟' },
};
export const OBLIGATION = { rotcScholarship: 4, rotc: 3, academy: 5 };
/** What the university officer programme is called here (ROTC in the US, the UOTC in Britain…). */
export const rotcName = (state, branch) => campusCadets(state.character.countryId, branch) ?? `${BRANCHES[branch].name} ROTC`;
/** The academy for a branch, as your country names it. */
export const academyFor = (state, branch) => academyName(state.character.countryId, branch) ?? ACADEMIES[branch]?.name;

/**
 * When women could train as officers: in the US, Air Force ROTC from 1969 (after a 1956-60 trial),
 * Army and Navy ROTC from 1972, and the service academies from the class entering in 1976.
 * Elsewhere, wherever the force then commissioned women (military/WomensServices.js).
 */
const US_WOMEN_ROTC = { airforce: 1969, army: 1972, navy: 1972 };
const WOMEN_ACADEMY = 1976;
function womenBarred(state, branch, academy) {
  if (state.character.gender !== 'female') return null;
  const y = yearNow(state);
  if (isAbroad(state)) return womenMayJoin(countryOf(state).id, branch, 'officer', y) ? null : 'Not open to women yet';
  const from = academy ? WOMEN_ACADEMY : US_WOMEN_ROTC[branch] ?? WOMEN_ACADEMY;
  return y < from ? `Open to women from ${from}` : null;
}

export function rotcEligibility(state, branch) {
  const e = state.education.enrolled;
  if (!ROTC_BRANCHES.includes(branch)) return { ok: false, reason: 'Unknown branch' };
  if (isAbroad(state) && !nationalBranch(countryOf(state).id, branch)) return { ok: false, reason: 'Your country has no such branch' };
  if (campusCadets(state.character.countryId, branch) === null) return { ok: false, reason: 'No university officer programme here: apply to the military academy' };
  if (!e || e.programId !== 'bachelor' || !onCampus(state)) return { ok: false, reason: "Full-time bachelor's students on campus" };
  if (state.campus.academy) return { ok: false, reason: 'Academy cadets are already in uniform' };
  if (state.campus.rotc) return { ok: false, reason: 'Already in an officer programme' };
  if (state.military.service) return { ok: false, reason: 'Already serving' };
  const barred = womenBarred(state, branch, false);
  if (barred) return { ok: false, reason: barred };
  if (state.character.age > 26) return { ok: false, reason: 'Must commission by 30' };
  if (hasFelony(state)) return { ok: false, reason: 'Felony record' };
  if (state.stats.fitness < 45 || state.stats.health < 45) return { ok: false, reason: 'Fails the physical' };
  return { ok: true };
}

export function joinRotc(ctx, branch) {
  const { state } = ctx;
  const check = rotcEligibility(state, branch);
  if (!check.ok) return ctx.toast(check.reason, 'warn');
  state.campus.rotc = { branch, years: 0, scholarship: false, contracted: false };
  ctx.log(`You joined the ${rotcName(state, branch)}. Early-morning PT starts tomorrow.`, BRANCHES[branch].icon, 'milestone');
}

export function rotcTick(ctx) {
  const { state, rng } = ctx;
  const r = state.campus.rotc;
  if (!r) return;
  r.years += 1;
  ctx.stat('fitness', 2);
  ctx.stat('stress', 2);
  // Scholarships are awarded on fitness and grades; accepting one is a service contract.
  // Britain's UOTC and India's NCC carry no service contract: no scholarship to win.
  if (!campusObligation(state.character.countryId)) return;
  if (!r.scholarship && r.years <= 2 && state.stats.fitness >= 60 && (state.education.enrolled?.gpa ?? 0) >= 2.8 && rng.chance((state.k12?.jrotcYears ?? 0) >= 3 ? 0.7 : 0.5)) {
    r.scholarship = true;
    r.contracted = true;
    state.campus.scholarships.push({ id: 'rotc', name: `${rotcName(state, r.branch)} scholarship`, full: true, minGpa: 2.5 });
    ctx.log(`You earned a ${rotcName(state, r.branch)} scholarship — full tuition, in exchange for ${OBLIGATION.rotcScholarship} years of active duty.`, '🎖️', 'good');
  }
  if (r.years >= 3) r.contracted = true;
}

/** Leaving ROTC/academy before commissioning. Contracted scholarship cadets repay what they received. */
export function leavePipeline(ctx, reason) {
  const { state } = ctx;
  const c = state.campus;
  const s = c.scholarships.find((x) => x.id === 'rotc' || x.id === 'academy');
  const owed = c.rotc?.contracted || c.academy ? Math.round(s?.received ?? 0) + (c.academy && (c.academyYears ?? 0) >= 2 ? 50000 : 0) : 0;
  if (c.rotc) ctx.log(`You left the ${rotcName(state, c.rotc.branch)}${reason ? ` (${reason})` : ''}.`, '🎖️', 'warn');
  if (c.academy) ctx.log(`You separated from the ${academyFor(state, c.academy)}${reason ? ` (${reason})` : ''}.`, '🎖️', 'warn');
  if (owed > 0) {
    state.finances.loans += owed;
    ctx.log(`The government recouped $${owed.toLocaleString()} in education costs (added to your loans).`, '🧾', 'bad');
  }
  // Years as a cadet count as active service if you serve later.
  if (c.academy) state.military.academyCredit = (state.military.academyCredit ?? 0) + (c.academyYears ?? 0);
  c.rotc = null;
  c.academy = null;
  c.academyYears = 0;
  c.scholarships = c.scholarships.filter((x) => x.id !== 'rotc' && x.id !== 'academy');
}

export function quitRotc(ctx) {
  if (!ctx.state.campus.rotc) return;
  leavePipeline(ctx, 'disenrolled at your request');
}

/** Congressional nomination for an academy: one try a year. */
export function seekNomination(ctx) {
  const { state, rng } = ctx;
  if (state.campus.nomination) return ctx.toast('You already have a nomination.', 'warn');
  if (state.character.age < 16 || state.character.age > 23) return ctx.toast('Nominations are for ages 16–23.', 'warn');
  if (yearlyCount(state, 'campus.nomination')) return ctx.toast('You already applied this year.', 'warn');
  if (Object.keys(ACADEMIES).every((b) => womenBarred(state, b, true))) return ctx.toast(isAbroad(state) ? 'The officer academies take no women yet.' : `The service academies take women from ${WOMEN_ACADEMY}.`, 'warn');
  bumpYearly(state, 'campus.nomination');
  const chance = clamp(0.15 + (state.stats.smarts - 70) / 60 + (state.stats.fitness - 60) / 120 + state.campus.resume * 0.02 + nominationBonus(state) - (criminalRecord(state).length ? 0.3 : 0), 0.02, 0.8);
  if (rng.chance(chance)) {
    state.campus.nomination = true;
    ctx.log(isAbroad(state) ? 'You passed the officer-cadet selection: written exams, fitness tests and a board.' : 'Your congressional representative nominated you to the service academies!', '🏛️', 'milestone');
  } else ctx.log(isAbroad(state) ? 'You didn\'t make the cut at officer-cadet selection this year.' : 'Your congressional nomination interview went nowhere this year.', '🏛️', 'warn');
}

export function academyPrompt(ctx) {
  ctx.prompt({
    type: 'campus.academy',
    icon: '⚓',
    title: 'Appointment Offered',
    text: 'You received an appointment. Which academy will you attend?',
    // Abroad: your country's academy, for the branches it has.
    options: Object.entries(ACADEMIES)
      .filter(([id]) => (!isAbroad(ctx.state) || nationalBranch(countryOf(ctx.state).id, id)) && !womenBarred(ctx.state, id, true))
      .map(([id, a]) => ({ id, label: isAbroad(ctx.state) ? `${a.icon} ${academyFor(ctx.state, id)} (${nationalBranch(countryOf(ctx.state).id, id).name})` : `${a.icon} ${a.name}` })),
  });
}

export function resolveAcademy(ctx, _data, branch) {
  const { state } = ctx;
  state.campus.academy = branch;
  state.campus.academyYears = 0;
  state.campus.scholarships.push({ id: 'academy', name: 'Academy appointment (tuition-free)', full: true });
  moveIntoDorm(ctx, { quiet: true });
  ctx.log(`${isAbroad(state) ? 'First day' : 'Reception Day'} at the ${academyFor(state, branch)}. You took the oath and moved into the barracks.`, ACADEMIES[branch].icon, 'milestone');
}

/** At graduation: choose a specialty and commission. */
export function commissionPrompt(ctx) {
  const { state } = ctx;
  const c = state.campus;
  const branch = c.academy ?? c.rotc?.branch;
  if (!branch) return;
  const obligated = Boolean(c.academy || c.rotc?.contracted);
  const pipeline = c.academy ? 'academy' : c.rotc?.scholarship ? 'rotcScholarship' : 'rotc';
  ctx.prompt({
    type: 'campus.commission',
    icon: '🎖️',
    title: 'Commissioning Day',
    text: `${isAbroad(state) ? `You were commissioned into the ${nationalBranch(countryOf(state).id, branch)?.name ?? BRANCHES[branch].name}.` : `You pin on gold bars as a ${BRANCHES[branch].name} officer.`} ${obligated ? `You owe ${OBLIGATION[pipeline]} years of active duty.` : 'You have no service obligation: you can walk away.'}\nChoose your branch specialty:`,
    options: [
      ...mosOptions(state, branch, 'officer', { allowDirect: false }).map((o) => (o.disabled && o.hint.startsWith('Officers: age') ? { ...o, disabled: false } : o)),
      ...(obligated ? [] : [{ id: 'decline', label: '🙅 Decline the commission' }]),
    ],
    data: { branch, pipeline },
  });
}

export function resolveCommission(ctx, data, optionId) {
  const { state } = ctx;
  const c = state.campus;
  // Academy years count as active service (toward retirement and pay).
  if (c.academy && optionId !== 'decline') state.military.academyCredit = (state.military.academyCredit ?? 0) + (c.academyYears ?? 0);
  c.academyYears = 0;
  c.rotc = null;
  c.academy = null;
  c.scholarships = c.scholarships.filter((x) => x.id !== 'rotc' && x.id !== 'academy');
  if (optionId === 'decline') return ctx.log('You turned down your commission.', '🙅');
  if (state.military.service) return;
  if (state.career.job) ctx.emit('career:militaryLeave', { reason: `commissioned in the ${(isAbroad(state) ? nationalBranch(countryOf(state).id, data.branch)?.name : null) ?? BRANCHES[data.branch].name}` });
  const job = MOS[optionId] ?? defaultMos(data.branch, 'officer', optionId);
  if (!enlist(ctx, { branch: data.branch, track: 'officer', component: 'active', specialty: job?.specialty ?? optionId, mos: job?.id ?? null })) return;
  state.military.service.contractYearsLeft = OBLIGATION[data.pipeline];
  state.military.service.source = data.pipeline === 'academy' ? 'academy' : 'rotc';
  c.commissionedVia = state.military.service.source;
}
