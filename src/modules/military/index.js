/**
 * Military domain module: routes the yearly tick to ActiveDuty or Reserves,
 * reacts to civilian convictions, and exposes service actions. Retired pay
 * and VA benefits are paid by the retirement module.
 */
import { armyReserveIsGuard } from '../world/NationalForces.js';
import { currentCountry } from '../../core/Locale.js';
import { vettingForm, localMos } from '../world/MilitaryLocal.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { clamp } from '../../core/Random.js';
import {
  BRANCHES, SPECIALTIES, ENLIST_CONTRACT, RETIREMENT_YEARS, retirementYearsFor,
  enlistmentEligibility, enlist, discharge, commission, officerEducation, ocsName, rankOf, specialtyName, branchOf, branchFor, retiredFrom, recallMaxAge, reserveName } from './MilitaryEngine.js';
import { activeDutyTick, ActiveDutyResolvers } from './ActiveDuty.js';
import { monthlyBasePay, forcePayLevel, requiredClearance, clearanceDenied, needsOfficerAcademy, officerBoardOdds, noteRank } from './MilitaryEngine.js';
import { hasClearance, adjudicate, backgroundIssues, CLEARANCES } from '../publicservice/PublicServiceEngine.js';
import { awardMedal } from './MedalEngine.js';
import { reserveTick } from './Reserves.js';
import { meetsEducation } from '../../core/State.js';
import { MOS, mosFor, mosEligibility, hasDirectPath, directGrade, directCredit, enlistedStartGrade, defaultMos, DIRECT_COMMISSIONS, DIRECT_MAX_AGE } from './MOS.js';
import { transferBranch, leaveServicePrompt, resolveLeaveService, stopLoss, holdName, holdForWar } from './Separation.js';
import { LeadershipActions, LeadershipResolvers } from '../org/MilitaryUnits.js';
import { SpecialOpsActions, SpecialOpsResolvers } from './SpecialOps.js';
import { UcmjResolvers, imposeNjp } from './UCMJ.js';
import { MilitaryLifeActions, MilitaryLifeResolvers, militaryLifeTick } from './MilitaryLife.js';
import { SchoolActions, SchoolResolvers } from './Schools.js';
import { CareerFieldActions, CareerFieldResolvers } from './CareerFields.js';
import { TransitionActions, TransitionResolvers, transitionTick, veteranTick, onSeparation, onBusinessStarted } from './Transition.js';
import { AssignmentActions, AssignmentResolvers } from './Assignments.js';
import { purchaseEra, REGIMENTS, firstCommissionPrice, purchaseMeans, familyPurse } from './Purchase.js';

const ENLISTED_CODE = (grade, abroad = false) => `${abroad ? 'OR' : 'E'}-${grade + 1}`;

/** Prompt options for every job in a branch, with entry standards and starting rank. */
export function mosOptions(state, branch, track, { allowDirect = true, component = 'reserve' } = {}) {
  // Abroad: your country's forces, their ranks, and plain job titles (no US codes or US-only pipelines).
  const nation = (state.character.countryId ?? 'US') !== 'US' ? state.character.countryId : null;
  const b = branchFor(state, branch) ?? BRANCHES[branch];
  return mosFor(branch, track).filter((m) => (allowDirect || !m.direct) && localMos(nation, m) !== null).map((m) => {
    const s = SPECIALTIES[m.specialty];
    const fit = mosEligibility(state, m, { smartsFloor: s.minSmarts ?? 0 });
    const level = requiredClearance({ track, specialty: m.specialty, mos: m.id });
    const notes = [m.desc ?? s.desc];
    if (m.direct && fit.ok) {
      const c = directCredit(state, m, component);
      const ranks = b.officer;
      notes.unshift(`Direct commission as ${nation ? 'OF' : 'O'}-${c.grade + 1} ${ranks[c.grade]} (${c.years} yrs constructive credit${c.capped ? `; ${component === 'active' ? 'active duty' : 'the Reserve'} tops out at O-${c.cap + 1} for this corps` : ''})`);
    } else if (m.direct) notes.unshift(DIRECT_COMMISSIONS[m.direct].needs);
    if (track === 'enlisted') {
      const g = enlistedStartGrade(state, branch, m);
      if (g > 0) notes.unshift(`Starts as ${ENLISTED_CODE(g, Boolean(nation))} ${b.enlisted[g]}`);
    }
    if (m.selection) notes.push('Selection required');
    if (m.grants?.length) notes.push('Earns civilian credentials');
    if (level) notes.push(`${CLEARANCES[level].name} clearance`);
    if (!fit.ok) notes.unshift(fit.reason);
    return { id: m.id, label: nation ? `${s.icon} ${localMos(nation, m)}` : `${s.icon} ${m.code} ${m.title}`, hint: notes.join(' · '), disabled: !fit.ok };
  });
}

function withService(ctx) {
  const svc = ctx.state.military.service;
  if (!svc) ctx.toast("You're not in the military.", 'warn');
  return svc;
}

function switchComponent(ctx, svc) {
  svc.assignment = null;
  svc.commissioning = null;
  const { state } = ctx;
  const to = svc.component === 'active' ? 'reserve' : 'active';
  if (to === 'active' && state.education.enrolled) return ctx.toast('Finish or drop school before going active.', 'warn');
  if (branchOf(svc).activeOnly) return ctx.toast(`The ${branchOf(svc).name} has no reserve component.`, 'warn');
  // Abroad, a soldier going part-time joins the Army Reserve (and back), where that is the army's reserve.
  const swap = svc.nation && armyReserveIsGuard(svc.nation) && ((to === 'reserve' && svc.branch === 'army') || (to === 'active' && svc.branch === 'guard'));
  if (swap) {
    const branch = to === 'reserve' ? 'guard' : 'army';
    svc.mos = MOS[svc.mos?.replace(/^\w+\./, `${branch}.`)] ? svc.mos.replace(/^\w+\./, `${branch}.`) : svc.mos;
    svc.branch = branch;
  } else if (to === 'active' && branchOf(svc).reserveOnly) return ctx.toast(`The ${branchOf(svc).name} has no active component — transfer to the regular forces first.`, 'warn');
  svc.component = to;
  svc.contractYearsLeft = ENLIST_CONTRACT[to];
  svc.deploymentRequested = false;
  if (to === 'active' && state.career.job) ctx.emit('career:militaryLeave', { reason: 'transferred to active duty' });
  if (to === 'reserve') ctx.emit('military:releasedFromActive', {});
  ctx.log(to === 'active' ? `You transferred to full-time service in the ${branchOf(svc).name}.` : `You transferred to the ${reserveName(branchOf(svc))}. Drills alongside a civilian life from here on.`, branchOf(svc).icon, 'milestone');
  ctx.toast(to === 'active' ? 'Now on active duty' : 'Now in the Reserves', 'good');
}

export const MilitaryModule = {
  id: 'military',
  order: 20,

  setup(engine) {
    // Conscripts and national-service volunteers (Conscription.js) report for duty.
    engine.bus.on('conscription:enlist', ({ ctx, branch, months }) => {
      enlist(ctx, { branch, track: 'enlisted', component: 'active', conscript: true, specialty: ctx.rng.chance(0.7) ? 'infantry' : ctx.rng.pick(['logistics', 'medic', 'engineer']) });
      const svc = ctx.state.military.service;
      if (svc) svc.contractYearsLeft = Math.max(1, Math.round(months / 12));
    });
    // Losing your clearance: enlisted members are reclassified; officers are separated.
    engine.bus.on('career:clearanceRevoked', ({ ctx }) => {
      const svc = ctx.state.military.service;
      if (!svc?.clearance) return;
      svc.clearance = null;
      if (svc.track !== 'enlisted') return discharge(ctx, 'general', 'Separated after your security clearance was revoked.');
      if (SPECIALTIES[svc.specialty].clearance) {
        svc.specialty = 'logistics';
        svc.eval = Math.max(0, svc.eval - 15);
        ctx.log('Without a clearance, you were pulled from your specialty and reclassified into Logistics.', '🚫', 'bad');
      }
    });
    engine.bus.on('legal:convicted', ({ ctx, severity, name, courtMartial }) => {
      const svc = ctx.state.military.service;
      if (!svc || courtMartial) return;
      if (severity === 'felony') discharge(ctx, 'oth', `Separated after a civilian ${name} conviction.`);
      else if (severity === 'misdemeanor') {
        ctx.log(`Your command learned of your ${name} conviction.`, '⚖️', 'bad');
        imposeNjp(ctx, /dui/i.test(name) ? 'dui' : 'disobey');
      }
    });
    engine.bus.on('military:discharged', ({ ctx, type, svc }) => onSeparation(ctx, svc, type));
    // Released from service by something outside it (an accession to the throne).
    engine.bus.on('military:release', ({ ctx, reason }) => { if (ctx.state.military.service) discharge(ctx, 'honorable', reason); });
    // A recalled retiree who leaves without retiring again gets the old retired pay back.
    engine.bus.on('military:discharged', ({ ctx, svc }) => { if (svc.recalled) for (const p of ctx.state.retirement.pensions) if (p.id === 'military') delete p.suspended; });
    engine.bus.on('business:started', ({ ctx }) => onBusinessStarted(ctx));
    // Governors activate the Guard for disasters, unrest and border missions (service/StateForces.js).
    // Caught deserters: the court-martial upgrades the discharge to dishonorable.
    engine.bus.on('legal:convicted', ({ ctx, offenseId }) => {
      if (offenseId !== 'desertion') return;
      const record = [...ctx.state.military.history].reverse().find((h) => h.discharge === 'oth' || h.discharge === 'dishonorable');
      if (record) record.discharge = 'dishonorable';
      ctx.state.military.deserter = null;
    });
    engine.bus.on('legal:incarcerated', ({ ctx }) => {
      if (ctx.state.military.service) discharge(ctx, 'oth', 'Administratively separated while incarcerated.');
    });
  },

  init(state) {
    state.military ??= { service: null, history: [] };
    state.military.deserter ??= null;
    state.military.selection ??= null;
    state.military.academyCredit ??= 0;
  },

  onAgeUp(ctx) {
    const { state } = ctx;
    militaryLifeTick(ctx);
    veteranTick(ctx);
    const svc = state.military.service;
    if (!svc) return;
    noteRank(state, svc);
    svc.deployedThisYear = false;
    if (svc.component === 'active') activeDutyTick(ctx, svc);
    else reserveTick(ctx, svc);
    if (state.military.service === svc && state.character.alive) transitionTick(ctx, svc);
  },

  actions: {
    ...LeadershipActions,
    ...SpecialOpsActions,
    ...MilitaryLifeActions,
    ...SchoolActions,
    ...CareerFieldActions,
    ...TransitionActions,
    ...AssignmentActions,
    /** arg: 'branch:track:component' — opens the job (MOS) selection. */
    enlist(ctx, arg) {
      const { state } = ctx;
      const [branch, track, component, regiment] = String(arg).split(':');
      const direct = track === 'officer' && hasDirectPath(state, branch);
      const check = enlistmentEligibility(state, branch, track, component, { maxOfficerAge: direct ? DIRECT_MAX_AGE : 39 });
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      if (component === 'active' && state.education.enrolled) return ctx.toast('Finish or drop school first (or join the Reserves).', 'warn');
      const b = branchFor(state, branch) ?? BRANCHES[branch];
      // Before 1871 a British Army commission is bought, not won at a selection board.
      state.military.pendingPurchase = null;
      if (purchaseEra(state, { branch, track })) {
        // Which regiment: the line, the cavalry or the Guards, at their prices.
        if (!REGIMENTS[regiment]) {
          const means = purchaseMeans(state);
          const fam = familyPurse(state);
          return ctx.prompt({
            type: 'military.buyCommission', icon: '💷', title: 'Buy a Commission',
            text: `Before 1871 a British Army officer buys his first commission, and each step up to lieutenant-colonel, through the regimental agents: the regulation price, and usually half as much again "over regulation". You can sell it when you leave.\n\nYou have $${Math.max(0, state.finances.cash).toLocaleString()}${fam === Infinity ? ', and your family will pay whatever it costs.' : fam ? ` and your family can put up $${fam.toLocaleString()}.` : ', and your family has nothing to spare.'}`,
            options: [
              ...Object.entries(REGIMENTS).map(([id, r]) => ({ id, label: `${r.icon} ${r.short}: $${firstCommissionPrice(id).toLocaleString()}`, disabled: means < firstCommissionPrice(id), hint: means < firstCommissionPrice(id) ? 'More than you can raise' : id === 'guards' ? 'London, the Court, and dear steps' : id === 'cavalry' ? 'Horses and mess bills on top' : 'Garrisons across the Empire' })),
              { id: 'cancel', label: '↩️ Not now' },
            ],
            data: { branch, track, component },
          });
        }
        state.military.pendingPurchase = { price: firstCommissionPrice(regiment), regiment };
      } else if (track === 'officer' && !direct && needsOfficerAcademy(state, track, null)) {
        if (yearlyCount(state, 'military.officerBoard')) return ctx.toast('You sat the officer selection board this year.', 'warn');
        bumpYearly(state, 'military.officerBoard');
        if (!ctx.rng.chance(officerBoardOdds(state))) {
          ctx.log(`You sat the ${b.name}'s officer selection board and weren't selected. You can try again next year — or enlist and earn a commission from the ranks.`, '📋', 'warn');
          return undefined;
        }
        ctx.log(`You passed the ${b.name}'s officer selection board. Next: a year at ${b.officerSchool ?? 'the officer academy'} as an officer cadet.`, '📋', 'good');
      }
      ctx.prompt({
        type: 'military.chooseSpecialty',
        icon: b.icon,
        title: `${b.name} — Choose Your ${track === 'officer' ? 'Officer Specialty' : track === 'warrant' ? 'Warrant Officer Specialty' : currentCountry() === 'US' ? 'Job (MOS/Rating)' : 'Trade'}`,
        text: `${component === 'active' ? 'Active duty' : 'Reserve'} ${track} contract.` +
          (component === 'active' && state.career.job ? `\nYou'll resign as ${state.career.job.title}.` : '') +
          '\nHigher combat exposure means more deployments, more danger, and more chances for valor.' +
          (track === 'officer' ? '\nLawyers, doctors, nurses, pharmacists, clergy and tech veterans can take a direct commission at a rank that reflects their experience.' : ''),
        options: [
          ...mosOptions(state, branch, track, { component }).filter((o) => track !== 'warrant' || MOS[o.id]?.flight),
          { id: 'cancel', label: currentCountry() === 'US' ? '↩️ Walk out of the recruiter\'s office' : '↩️ Walk out of the careers office' },
        ],
        data: { branch, track, component },
      });
    },

    pt(ctx) {
      const svc = withService(ctx);
      if (!svc) return;
      const n = bumpYearly(ctx.state, 'military.pt');
      if (n > 2) return ctx.toast('Your body needs recovery time.', 'warn');
      svc.ptSessions = (svc.ptSessions ?? 0) + 1;
      ctx.stat('fitness', ctx.rng.int(3, 6));
      ctx.stat('stress', -2);
      ctx.log('You crushed extra PT sessions before dawn.', '🏃');
      ctx.toast('Fitness up, evaluation boosted', 'good');
    },

    extraDuty(ctx) {
      const svc = withService(ctx);
      if (!svc) return;
      if (yearlyCount(ctx.state, 'military.extraDuty')) return ctx.toast('Already volunteered this year.', 'warn');
      bumpYearly(ctx.state, 'military.extraDuty');
      svc.extraDuty = true;
      ctx.stat('stress', 5);
      ctx.log(ctx.rng.pick(['You volunteered as staff duty NCO over the holidays.', 'You took on an additional duty as unit safety officer.', 'You led the battalion color guard.']), '🫡');
      ctx.toast('Volunteered for extra duty', 'good');
    },

    requestDeployment(ctx) {
      const svc = withService(ctx);
      if (!svc) return;
      svc.deploymentRequested = !svc.deploymentRequested;
      ctx.toast(svc.deploymentRequested ? 'Volunteered for the next deployment' : 'Deployment request withdrawn', 'info');
    },

    applyOCS(ctx) {
      const { state, rng } = ctx;
      const svc = withService(ctx);
      if (!svc) return;
      if (svc.track === 'officer') return ctx.toast('Already an officer.', 'warn');
      if (svc.assignment || svc.commissioning || svc.topPost) return ctx.toast('Not during a special assignment.', 'warn');
      const need = officerEducation(state, Boolean(svc.nation));
      if (need.level && !meetsEducation(state, { level: need.level })) return ctx.toast(`${ocsName(state) === 'OCS' ? 'OCS' : 'A commission from the ranks'} needs ${need.label}.`, 'warn');
      if (yearlyCount(state, 'military.ocs')) return ctx.toast('You already applied this year.', 'warn');
      bumpYearly(state, 'military.ocs');
      const chance = clamp(0.25 + (svc.eval - 50) / 80 + (state.stats.smarts - 50) / 200, 0.05, 0.9);
      if (rng.chance(chance)) commission(ctx, svc);
      else {
        ctx.log(ocsName(state) === 'OCS' ? 'The OCS selection board did not pick up your packet this year.' : 'Your colonel did not recommend you for a commission this year.', '📭', 'warn');
        ctx.toast('OCS packet not selected', 'bad');
      }
    },

    switchComponent(ctx) {
      const svc = withService(ctx);
      if (!svc) return;
      if (svc.yearsOfService < 2) return ctx.toast('Finish your initial 2-year obligation first.', 'warn');
      if (svc.assignment || svc.commissioning || svc.topPost) return ctx.toast('Not during a special assignment.', 'warn');
      switchComponent(ctx, svc);
    },

    transferBranch(ctx, branchId) {
      if (!withService(ctx)) return;
      transferBranch(ctx, branchId);
    },

    leaveService(ctx) {
      if (!withService(ctx)) return;
      leaveServicePrompt(ctx);
    },

    /** A retiree volunteers to be recalled to active duty, at their retired grade. */
    recall(ctx) {
      const { state, rng } = ctx;
      const h = retiredFrom(state);
      if (!h || state.military.service) return ctx.toast('Retirees only', 'warn');
      const maxAge = recallMaxAge(state, h.nation);
      if (state.character.age >= maxAge) return ctx.toast(`Retirees are recalled before ${maxAge}`, 'warn');
      if (state.legal.incarceration || state.stats.health < 50) return ctx.toast('Not fit for recall', 'warn');
      if (yearlyCount(state, 'military.recall')) return ctx.toast('Once a year', 'warn');
      bumpYearly(state, 'military.recall');
      // The services take retirees back when they're short: always in a war, sometimes in peacetime.
      const war = Boolean(state.world?.wars?.[h.nation ?? 'US'] && state.world.wars[h.nation ?? 'US'].phase !== 'ceasefire');
      if (!rng.chance(war ? 0.85 : 0.35)) return ctx.log(`Your branch's retiree recall office thanked you: no vacancy for a ${h.rankTitle} with your skills this year.`, '📨', 'info');
      if (!enlist(ctx, { branch: h.branch, track: h.track, component: 'active', specialty: h.specialty, mos: h.mos, cleared: true })) return undefined;
      const svc = state.military.service;
      const grade = h.grade ?? Math.max(0, Number(h.rankCode.match(/\d+/)?.[0] ?? 1) - 1);
      Object.assign(svc, { grade, yearsOfService: h.yearsOfService, priorYears: h.yearsOfService, recalled: true, contractYearsLeft: 2, yearsInGrade: 0 });
      svc.cadet = false;
      for (const p of state.retirement.pensions) if (p.id === 'military') p.suspended = true;
      return ctx.log(`You were recalled to active duty as a ${rankOf(svc).title}: a two-year tour. Your retired pay stops while you serve and is recomputed when you retire again.`, '🎖️', 'milestone');
    },

    retire(ctx) {
      const svc = withService(ctx);
      if (!svc) return;
      if (svc.yearsOfService < retirementYearsFor(svc)) return ctx.toast(`A pension from the day you leave needs ${retirementYearsFor(svc)} years of service.`, 'warn');
      if (stopLoss(ctx.state, svc)) return ctx.toast(`Not while the war is on: ${holdName(ctx.state, svc)}`, 'warn');
      discharge(ctx, 'retired', `${svc.yearsOfService} years of faithful service.`);
    },
  },

  resolvers: {
    purchaseStep(ctx, data, optionId) {
      const svc = ctx.state.military.service;
      if (!svc || svc.grade !== data.grade) return;
      if (optionId !== 'buy') return ctx.log('A richer officer bought the step over your head.', '💷');
      if (!ctx.spend(data.cost, 'Purchase of a commission step')) return ctx.toast('You can\'t raise the money.', 'warn');
      svc.grade += 1;
      svc.yearsInGrade = 0;
      svc.purchased = true;
      svc.acting = null;
      ctx.log(`You bought the step: promoted to ${rankOf(svc).title}.`, '💷', 'milestone');
    },
    ...LeadershipResolvers,
    ...SpecialOpsResolvers,
    ...UcmjResolvers,
    ...MilitaryLifeResolvers,
    ...SchoolResolvers,
    ...CareerFieldResolvers,
    ...TransitionResolvers,
    ...AssignmentResolvers,
    leaveService: resolveLeaveService,

    buyCommission(ctx, data, optionId) {
      if (!REGIMENTS[optionId]) return undefined;
      return MilitaryModule.actions.enlist(ctx, `${data.branch}:${data.track}:${data.component}:${optionId}`);
    },
    chooseSpecialty(ctx, data, optionId) {
      if (optionId === 'cancel') { ctx.state.military.pendingPurchase = null; return; }
      // A broad specialty id (older callers) picks that specialty's first job.
      const job = MOS[optionId] ?? defaultMos(data.branch, data.track, optionId);
      if (!job) return ctx.toast('That job isn\'t open in this branch.', 'warn');
      const check = enlistmentEligibility(ctx.state, data.branch, data.track, data.component, { maxOfficerAge: job.direct ? DIRECT_COMMISSIONS[job.direct].maxAge : 39 });
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      const fit = mosEligibility(ctx.state, job, { smartsFloor: SPECIALTIES[job.specialty].minSmarts ?? 0 });
      if (!fit.ok) return ctx.toast(fit.reason, 'warn');
      const specialtyId = job.specialty;
      // Cleared specialties (and all officers) go through an SF-86. With anything in your background, honesty is a choice.
      const level = requiredClearance({ track: data.track, specialty: specialtyId, mos: job.id });
      const issues = backgroundIssues(ctx.state).filter((i) => !i.hidden);
      if (level && !hasClearance(ctx.state, level) && issues.length) {
        ctx.prompt({
          type: 'military.clearance', icon: CLEARANCES[level].icon,
          title: `${vettingForm(currentCountry())}: ${CLEARANCES[level].name} Investigation`,
          text: `Your ${data.track === 'officer' ? 'commission' : 'specialty'} requires a ${CLEARANCES[level].name} clearance${CLEARANCES[level].polygraph ? ', including a polygraph' : ''}.\nYour background includes: ${issues.map((i) => i.label).join('; ')}.`,
          options: [
            { id: 'disclose', label: '📝 Disclose everything truthfully', hint: 'Candor mitigates issues' },
            { id: 'omit', label: '🙈 Leave the problems off the form', hint: `Lying on the ${vettingForm(currentCountry())} is ${currentCountry() === 'US' ? 'a federal crime' : 'a crime'}`, tone: 'danger' },
          ],
          data: { ...data, specialty: specialtyId, mos: job.id, level },
        });
        return;
      }
      enlist(ctx, { ...data, specialty: specialtyId, mos: job.id });
    },

    clearance(ctx, data, optionId) {
      const { state, rng } = ctx;
      const r = adjudicate(state, data.level, optionId === 'disclose', rng);
      if (r.caught) {
        ctx.log(`${r.reason}. The recruiter tore up your contract and referred the false statement to federal prosecutors.`, '🕵️', 'bad');
        ctx.emit('legal:offense', { offenseId: 'falseStatement', context: `lying on a military ${vettingForm(currentCountry())}`, caught: true, evidence: 0.85 });
        return;
      }
      if (r.granted) {
        ctx.emit('clearance:grant', { level: data.level, concealed: r.concealed });
        return enlist(ctx, { ...data, cleared: true });
      }
      const specialty = clearanceDenied(ctx, data.track, data.level);
      if (specialty) enlist(ctx, { ...data, specialty, mos: null, cleared: true });
    },

    ...ActiveDutyResolvers,

    contractEnd(ctx, _data, optionId) {
      const { state, rng } = ctx;
      const svc = state.military.service;
      if (!svc) return;
      if (optionId === 'reenlist') {
        // Officers past their first obligation serve on indefinitely, until they retire or are retired.
        if (svc.track !== 'enlisted' && svc.yearsOfService >= 10) {
          svc.contractYearsLeft = 99;
          ctx.log(`You continue to serve as a ${rankOf(svc).title} — no more fixed terms: you serve until you ask to retire, or reach the limits for your grade.`, '✍️', 'good');
          return;
        }
        svc.contractYearsLeft = ENLIST_CONTRACT[svc.component];
        if (svc.track === 'enlisted' && svc.eval >= 60 && (!svc.nation || rng.chance(0.4))) {
          // US reserve bonuses are smaller than active ones; other forces pay modest commitment bonuses, when they pay one at all.
          const bonus = svc.nation ? Math.round(rng.int(1, 4) * (svc.component === 'reserve' ? 600 : 2500) * forcePayLevel(svc.nation)) : svc.component === 'reserve' ? rng.int(2, 8) * 1000 : rng.int(2, 8) * 5000;
          ctx.earn(bonus, 'Re-enlistment bonus');
          ctx.log(`You re-enlisted and pocketed a $${bonus.toLocaleString()} bonus.`, '✍️', 'good');
        } else {
          ctx.log(`You signed on for another ${svc.contractYearsLeft} years as a ${rankOf(svc).title}.`, '✍️', 'good');
        }
      } else if (optionId === 'switch') {
        switchComponent(ctx, svc);
      } else if (optionId === 'waiver') {
        // Waivers go to the strong, and to everyone in a war.
        const flag = svc.track === 'officer' && svc.grade >= 6;
        const odds = Math.max(0.05, Math.min(0.9, 0.25 + ((svc.eval ?? 60) - 60) / 80 + (flag ? 0.15 : 0) + (stopLoss(state, svc) ? 0.3 : 0) - (svc.waivers ?? 0) * 0.15));
        svc.waivers = (svc.waivers ?? 0) + 1;
        if (rng.chance(odds)) {
          svc.continuedUntil = state.character.age + (flag ? 3 : 2);
          ctx.log(`Your waiver was approved: you serve on as a ${rankOf(svc).title} until ${svc.continuedUntil}.`, '📝', 'good');
        } else discharge(ctx, 'retired', `Waiver denied after ${svc.yearsOfService} years of faithful service.`);
      } else if (stopLoss(state, svc) && !svc.mandatoryRetirement) {
        holdForWar(ctx, svc, optionId === 'retire' ? 'retire' : 'contract');
      } else if (optionId === 'retire') {
        discharge(ctx, 'retired', `${svc.yearsOfService} years of faithful service.`);
      } else {
        const type = svc.disciplinary >= 2 || svc.eval < 35 ? 'general' : 'honorable';
        discharge(ctx, type, 'Completed your service obligation.');
      }
    },
  },
};
