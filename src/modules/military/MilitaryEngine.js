/**
 * Military core: branch router (rank tables, schools, theaters per branch),
 * pay, enlistment/commissioning, evaluations, promotion boards and discharge
 * with pension calculation. ActiveDuty.js and Reserves.js build the yearly
 * service loop on top of these helpers.
 *
 * state.military.service = {
 *   branch, track: 'enlisted'|'officer', component: 'active'|'reserve',
 *   specialty, grade (0-based: E-1 = 0, O-1 = 0), yearsInGrade, yearsOfService,
 *   contractYearsLeft, eval (0–100), deployments, combatTours, wounds,
 *   disciplinary, deployedThisYear, deploymentRequested, joinedAge, isNew
 * }
 */
import { fiveStarTitle } from './Wartime.js';
import { showResult } from '../life/ResultCards.js';
import { academyFor } from './Academies.js';
import { releaseUnit } from '../org/MilitaryUnits.js';
import { MOS_PIPELINE, sofRecord } from './SpecialOpsCatalog.js';
import { belowZone, boardScore } from './MilitaryLife.js';
import { pmeBlock, schoolName, qualBoardBonus, qualPay, PME } from './Schools.js';
import { assignmentBoardBonus, jointFactor } from './Assignments.js';
import { offerBranchDetail } from './CareerFields.js';
import { meetsEducation, prestige, addLog, hasFelony } from '../../core/State.js';
import { clamp } from '../../core/Random.js';
import { partyBoardFactor } from '../politics/CommunistParty.js';
import { pensionMultiplier, careerEndAwards, militaryHonors, MOH_ANNUAL_PENSION } from './MedalEngine.js';
import { hasClearance, adjudicate, CLEARANCES } from '../publicservice/PublicServiceEngine.js';
import { MOS, mosOf, defaultMos, directGrade, enlistedStartGrade, equivalentMos, DIRECT_COMMISSIONS } from './MOS.js';
import { grantCredential } from '../credentials/LicensingEngine.js';
import { isAbroad, US_ONLY, countryOf as homeCountryOf, isCitizen, COUNTRIES as ALL_COUNTRIES } from '../world/Countries.js';
import { colonyHere, autonomyHere } from '../world/Eras.js';
/**
 * The country whose forces you join: your own, or the empire's whose province you live in (a
 * Bessarabian enlists in the Russian army, a Bosnian in the Ottoman). Its subjects count as its citizens.
 */
export function serviceCountryOf(state) {
  const arm = colonyHere(state)?.armyOf;
  return arm && ALL_COUNTRIES[arm] ? ALL_COUNTRIES[arm] : homeCountryOf(state);
}
const countryOf = serviceCountryOf;
const subjectOf = (state) => serviceCountryOf(state).id !== homeCountryOf(state).id;
import { residencyOf } from '../world/Immigration.js';
import { nationalBranch, nationalExposure, armyReserveIsGuard } from '../world/NationalForces.js';
import { localMos, milPensionPlan, joinAges } from '../world/MilitaryLocal.js';
import { topOfficerGrade, forceSizeOf, SIZE_PROMOTION } from '../world/NationalForces.js';
import { periodRank, periodBranch, branchExists, branchFrom } from '../world/Eras.js';
import { womensService, womensTitle, womenMayServe, womenMayJoin, nurseCorpsFrom } from './WomensServices.js';
import { hasCredential } from '../credentials/LicensingEngine.js';
import { roleClosedToWomen } from './WomenRoles.js';
import { PURCHASE_MIN_AGE, REGIMENTS, firstCommissionPrice, purchaseEra, purchaseMeans, purchaseYear, sellOut } from './Purchase.js';
import { yearNow, diplomaExpected, degreesOptional, getEraState } from '../world/Eras.js';
import { eraScale, countryWageFactor } from '../economy/EraEconomy.js';
import { nationalWageLevel } from '../career/PayGrades.js';
import { colonialBranchBlock } from '../world/ColonialForces.js';
import { marineBar, marineSchool } from './USMC.js';
/** Set by military/ColonialSoldiers.js (avoids an import cycle). */
export const COMMISSION_BLOCK = { fn: null };

const ARMY_OFFICERS = ['Second Lieutenant', 'First Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General', 'Lieutenant General', 'General'];
const NAVAL_OFFICERS = ['Ensign', 'Lieutenant (j.g.)', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Rear Admiral (LH)', 'Rear Admiral', 'Vice Admiral', 'Admiral'];
const WARRANT_RANKS = ['Warrant Officer 1', 'Chief Warrant Officer 2', 'Chief Warrant Officer 3', 'Chief Warrant Officer 4', 'Chief Warrant Officer 5'];
const NAVAL_ENLISTED = ['Seaman Recruit', 'Seaman Apprentice', 'Seaman', 'Petty Officer 3rd Class', 'Petty Officer 2nd Class', 'Petty Officer 1st Class', 'Chief Petty Officer', 'Senior Chief Petty Officer', 'Master Chief Petty Officer'];

export const BRANCHES = {
  army: {
    id: 'army', name: 'U.S. Army', icon: '🪖', motto: 'This We\'ll Defend', theater: 'ground',
    basic: 'Basic Combat Training at Fort Jackson', officerSchool: 'Officer Candidate School at Fort Moore',
    enlisted: ['Private (PV1)', 'Private (PV2)', 'Private First Class', 'Specialist', 'Sergeant', 'Staff Sergeant', 'Sergeant First Class', 'Master Sergeant', 'Sergeant Major'],
    officer: ARMY_OFFICERS,
    warrant: WARRANT_RANKS,
  },
  marines: {
    id: 'marines', name: 'U.S. Marine Corps', icon: '🦅', motto: 'Semper Fidelis', theater: 'ground',
    basic: 'Recruit Training at MCRD Parris Island', officerSchool: 'Officer Candidates School at Quantico',
    enlisted: ['Private', 'Private First Class', 'Lance Corporal', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Gunnery Sergeant', 'Master Sergeant', 'Sergeant Major'],
    officer: ARMY_OFFICERS,
    warrant: WARRANT_RANKS,
  },
  navy: {
    id: 'navy', name: 'U.S. Navy', icon: '⚓', motto: 'Semper Fortis', theater: 'naval',
    basic: 'Recruit Training Command at Great Lakes', officerSchool: 'Officer Candidate School at Newport',
    enlisted: NAVAL_ENLISTED,
    officer: NAVAL_OFFICERS,
    warrant: WARRANT_RANKS,
  },
  airforce: {
    id: 'airforce', name: 'U.S. Air Force', icon: '✈️', motto: 'Aim High… Fly-Fight-Win', theater: 'air',
    basic: 'Basic Military Training at JBSA-Lackland', officerSchool: 'Officer Training School at Maxwell AFB',
    enlisted: ['Airman Basic', 'Airman', 'Airman First Class', 'Senior Airman', 'Staff Sergeant', 'Technical Sergeant', 'Master Sergeant', 'Senior Master Sergeant', 'Chief Master Sergeant'],
    officer: ARMY_OFFICERS,
    warrant: WARRANT_RANKS,
  },
  guard: {
    id: 'guard', name: 'Army National Guard', icon: '🛡️', motto: 'Always Ready, Always There', theater: 'ground', reserveOnly: true,
    basic: 'Basic Combat Training at Fort Jackson', officerSchool: 'State Officer Candidate School',
    enlisted: ['Private (PV1)', 'Private (PV2)', 'Private First Class', 'Specialist', 'Sergeant', 'Staff Sergeant', 'Sergeant First Class', 'Master Sergeant', 'Sergeant Major'],
    officer: ARMY_OFFICERS,
    warrant: WARRANT_RANKS,
  },
  spaceforce: {
    id: 'spaceforce', name: 'U.S. Space Force', icon: '🛰️', motto: 'Semper Supra', theater: 'air', activeOnly: true,
    basic: 'Basic Military Training at JBSA-Lackland', officerSchool: 'Officer Training School at Maxwell AFB',
    enlisted: ['Specialist 1', 'Specialist 2', 'Specialist 3', 'Specialist 4', 'Sergeant', 'Technical Sergeant', 'Master Sergeant', 'Senior Master Sergeant', 'Chief Master Sergeant'],
    officer: ARMY_OFFICERS,
    warrant: [],
    desc: 'Guardians: satellite operations, missile warning, space domain awareness, orbital warfare and cyber. Few deployments; high entry standards.',
  },
  coastguard: {
    id: 'coastguard', name: 'U.S. Coast Guard', icon: '🛟', motto: 'Semper Paratus', theater: 'maritime',
    basic: 'Recruit Training at Cape May', officerSchool: 'Officer Candidate School at New London',
    enlisted: NAVAL_ENLISTED,
    officer: NAVAL_OFFICERS,
    warrant: WARRANT_RANKS,
  },
};

/**
 * The two non-military uniformed services: officer-only commissioned corps,
 * paid on the military scale with military-style retirement, but they
 * deploy to public-health emergencies and research missions rather than war.
 */
BRANCHES.usphs = {
  id: 'usphs', name: 'U.S. Public Health Service Commissioned Corps', icon: '⚕️', motto: 'In Officio Salutis', theater: 'publicHealth',
  officerOnly: true, activeOnly: true, nonCombat: true, maxAge: 44,
  basic: 'Officer Basic Course', officerSchool: 'the USPHS Officer Basic Course in Rockville',
  enlisted: [], warrant: [], officer: ['Ensign', 'Lieutenant (j.g.)', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Rear Admiral (LH)', 'Rear Admiral', 'Vice Admiral (Surgeon General)', 'Admiral (Assistant Secretary for Health)'],
};
BRANCHES.noaa = {
  id: 'noaa', name: 'NOAA Commissioned Officer Corps', icon: '🌊', motto: 'Science, Service, Stewardship', theater: 'science',
  officerOnly: true, activeOnly: true, nonCombat: true, maxAge: 42,
  basic: 'Basic Officer Training Class', officerSchool: 'Basic Officer Training Class at the Coast Guard Academy',
  enlisted: [], warrant: [], officer: NAVAL_OFFICERS.slice(0, 9).map((t, i) => (i === 8 ? 'Vice Admiral (NOAA Corps Director)' : t)),
};
/** A branch's part-time force: its own name where it has one ("Royal Naval Reserve"), else "<branch> Reserve". */
export const reserveName = (b) => b.reserveName ?? (b.reserveOnly ? b.name : /Reserve/.test(b.name) ? b.name : `${b.name.replace(/^U\.S\. /, 'U.S. ')} Reserve`);
export const isNonCombat = (branchId) => Boolean(BRANCHES[branchId]?.nonCombat);

export const SPECIALTIES = {
  infantry: { name: 'Combat Arms', icon: '🎯', exposure: 1.6, clearance: 'secret', names: { navy: 'Special Warfare', airforce: 'Security Forces', coastguard: 'Maritime Enforcement' }, desc: 'Highest combat exposure and valor opportunities.' },
  medic: { name: 'Combat Medic', icon: '⛑️', exposure: 1.2, names: { navy: 'Hospital Corpsman', marines: 'Hospital Corpsman (FMF)', coastguard: 'Health Services Technician' }, desc: 'Unlocks life-saving combat choices.' },
  engineer: { name: 'Combat Engineer', icon: '🧨', exposure: 1.0, clearance: 'secret', names: { navy: 'Seabee', airforce: 'Civil Engineer', coastguard: 'Damage Controlman' }, desc: 'Breaching, demolition, construction.' },
  aviation: { name: 'Aviation', icon: '🚁', exposure: 0.9, clearance: 'secret', names: { airforce: 'Aircrew', coastguard: 'Aviation Survival Technician' }, desc: 'Air operations and rescue.' },
  intel: { name: 'Intelligence', icon: '🛰️', exposure: 0.6, minSmarts: 55, clearance: 'topSecret', names: {}, desc: 'Low exposure, strong evaluations. Needs 55+ smarts and a TS/SCI clearance.' },
  cyber: { name: 'Cyber Operations', icon: '💻', exposure: 0.4, minSmarts: 60, clearance: 'topSecret', names: { army: 'Cyber Operations Specialist', navy: 'Cryptologic Technician (Networks)', airforce: 'Cyber Warfare Operations', marines: 'Cyber Network Operator', coastguard: 'Cyber Mission Specialist' }, desc: 'Offensive and defensive network operations. Needs 60+ smarts and TS/SCI; the clearance is gold in civilian life.' },
  logistics: { name: 'Logistics', icon: '📦', exposure: 0.5, names: { navy: 'Logistics Specialist' }, desc: 'Keeps the force supplied. Lowest exposure.' },
  legal: { name: 'Legal', icon: '⚖️', exposure: 0.3, names: {}, desc: 'Courts-martial, legal assistance, operational law.' },
  medical: { name: 'Medical Corps', icon: '🩺', exposure: 0.6, names: {}, desc: 'Physicians, nurses and pharmacists in uniform.' },
  chaplain: { name: 'Chaplain Corps', icon: '✝️', exposure: 0.5, names: {}, desc: 'Noncombatant ministry to the troops.' },
  publicHealth: { name: 'Public Health', icon: '🧪', exposure: 0, names: {}, desc: 'Disease control, environmental health and regulatory science.' },
  science: { name: 'Ocean & Atmospheric Science', icon: '🌊', exposure: 0, names: {}, desc: 'Ships, survey launches and hurricane-hunter aircraft.' },
};

/** Approximate monthly base pay at <2 years of service. */
const PAY = {
  enlisted: [2100, 2350, 2480, 2750, 3000, 3300, 3800, 5400, 6600],
  officer: [3950, 4550, 5250, 5980, 6930, 8320, 10970, 12470, 15900, 18000],
  warrant: [4100, 4650, 5300, 6000, 7600],
};
/** Minimum years in grade before eligibility for the next grade. */
const TIME_IN_GRADE = {
  // Typical pin-on: E-5 ≈ 5 yrs, E-6 ≈ 9, E-7 ≈ 14, E-8 ≈ 18, E-9 ≈ 22.
  enlisted: [1, 1, 1, 2, 4, 5, 4, 4, 0],
  // O-3 ≈ 4 yrs, O-4 ≈ 10, O-5 ≈ 16, O-6 ≈ 22.
  officer: [2, 2, 6, 6, 6, 3, 3, 3, 3, 0],
  // W-2 ≈ 2 yrs, W-3 ≈ 8, W-4 ≈ 14, W-5 ≈ 20.
  warrant: [2, 6, 6, 6, 0],
};
/** Minimum evaluation score to be competitive for the next grade. */
const BOARD_THRESHOLD = {
  enlisted: [35, 40, 45, 60, 66, 72, 78, 85, 0],
  // Flag boards (O-6 up) weigh the whole record, not just this year's report: a strong officer's
  // evaluations run in the low 80s, so the bar for each star sits there.
  officer: [40, 45, 65, 70, 76, 80, 78, 79, 80, 0],
  warrant: [45, 60, 70, 80, 0],
};

export const ENLIST_CONTRACT = { active: 4, reserve: 6 };

/** Years served in one stint, without the prior service it was credited with. */
export const ownServiceYears = (h) => (h?.yearsOfService ?? 0) - (h?.priorYears ?? 0);

/**
 * Years that count against officer and warrant officer tenure limits:
 * commissioned (or appointed) service only. A former E-7 commissioned at 12
 * years starts the O-1 clock at zero; enlisted time still counts toward
 * retirement. Old saves without the field estimate it from rank.
 */
export function commissionedYears(svc) {
  if (svc.track === 'enlisted') return svc.yearsOfService;
  let start = svc.commissionedYos;
  if (start == null) {
    const expected = (TIME_IN_GRADE[svc.track] ?? []).slice(0, svc.grade).reduce((a, b) => a + b, 0) + (svc.yearsInGrade ?? 0);
    start = Math.max(0, svc.yearsOfService - expected);
  }
  return Math.max(0, svc.yearsOfService - start);
}

/** Commissioned years you already served in earlier stints on this track. */
function priorCommissioned(state, track) {
  return state.military.history.filter((h) => h.track === track).reduce((sum, h) => sum + (h.commissionedYears ?? ownServiceYears(h)), 0);
}

/**
 * Prior service that counts toward retirement (and pay) when you come back:
 * earlier honorable stints plus years at a service academy. Retired stints
 * already earned their pension.
 */
export function priorServiceCredit(state) {
  const years = state.military.history.filter((h) => ['honorable', 'general', 'medical'].includes(h.discharge)).reduce((s, h) => s + ownServiceYears(h), 0);
  return years + (state.military.academyCredit ?? 0);
}
export const RETIREMENT_YEARS = 20;
/** Years of service for a pension paid from the day you leave: 20 in the US; abroad, the country's own rules. */
export function retirementYearsFor(svc) {
  const plan = milPensionPlan(svc?.nation);
  if (!plan) return RETIREMENT_YEARS;
  return plan.immediate?.[svc.track === 'enlisted' ? 'enlisted' : 'officer'] ?? RETIREMENT_YEARS;
}

/** A service member's branch: the US template, or the national force laid over it. */
const baseBranch = (svc) => (svc?.nation ? { ...BRANCHES[svc.branch], ...nationalBranch(svc.nation, svc.branch) } : BRANCHES[svc.branch]);
/** A service as it was called in the year being played (the Red Army, the Wehrmacht, the Army Air Forces). */
export const branchOf = (svc) => {
  const b = baseBranch(svc);
  // A woman serves in her corps' name while there is one (the ATS, the WAVES, the WRNS).
  const corps = svc?.female ? womensService(svc.nation ?? 'US', svc.branch) : null;
  const name = b ? corps?.name ?? periodBranch(svc?.nation, svc?.branch, b.name) : null;
  return b && name !== b.name ? { ...b, name } : b;
};
/** The branch a recruit would join where they live. */
export const branchFor = (state, branchId) => {
  if (!isAbroad(state)) return BRANCHES[branchId];
  const cc = countryOf(state).id;
  const nb = nationalBranch(cc, branchId);
  // The name of its day (the Red Army, the Wehrmacht, a colony's own force).
  return nb ? { ...BRANCHES[branchId], ...nb, id: branchId, name: periodBranch(cc, branchId, nb.name) } : null;
};

/** Rank tables for a service member's branch (both tracks). */
export const ranksOf = (svc) => ({ enlisted: branchOf(svc).enlisted, officer: branchOf(svc).officer, warrant: branchOf(svc).warrant ?? [] });

/** Officers and warrant officers (as opposed to enlisted). */
export const commissioned = (svc) => svc.track !== 'enlisted';

export function rankTitles(svc) {
  return branchOf(svc)[svc.track];
}

/** Ranks held in this service, for the CV: [{ title, age }], noted each year and at discharge. */
export function noteRank(state, svc) {
  if (!svc) return;
  const title = rankOf(svc).title.replace(/^(Acting|Temporary|Local) /, '').replace(/ \(Brevet [^)]*\)$/, '');
  const ranks = (svc.ranks ??= []);
  if (ranks.at(-1)?.title === title) return;
  ranks.push({ title, age: state.character.age, code: rankOf(svc).code, branch: svc.branch, ...(svc.nation ? { nation: svc.nation } : {}) });
  if (ranks.length > 40) ranks.splice(1, ranks.length - 40);
}

export function rankOf(svc) {
  const titles = rankTitles(svc);
  // NATO rank codes (OR-/OF-) for other forces; US pay grades at home.
  const prefix = svc.nation ? (svc.track === 'enlisted' ? 'OR' : 'OF') : svc.track === 'officer' ? 'O' : svc.track === 'warrant' ? 'W' : 'E';
  // Five stars (Wartime.js) sit above the table; an acting rank says so.
  if (svc.fiveStar) return { code: `${prefix}-${svc.grade + 2}`, title: fiveStarTitle(svc), grade: svc.grade, max: titles.length - 1 };
  // A Gurkha private is a Rifleman.
  const corpsTitle = svc.female ? womensTitle(svc.nation ?? 'US', svc.branch, svc.track, svc.grade) : null;
  const title = corpsTitle ?? (svc.gurkha && svc.track === 'enlisted' && svc.grade === 0 ? 'Rifleman' : periodRank(svc.nation, svc.branch, svc.track, svc.grade, titles[svc.grade] ?? titles.at(-1) ?? (svc.track === 'enlisted' ? 'Private' : 'Officer')));
  // Rank by appointment (Formations.js): local rank for a post abroad, temporary rank for the war, a brevet for gallantry.
  const titleAt = (g) => periodRank(svc.nation, svc.branch, svc.track, g, titles[g] ?? titles.at(-1));
  if (svc.localRank?.grade > svc.grade && !corpsTitle) return { code: `${prefix}-${svc.localRank.grade + 1}`, title: `Local ${titleAt(svc.localRank.grade)}`, grade: svc.grade, max: titles.length - 1 };
  const brevet = svc.brevetGrade > svc.grade && !corpsTitle ? ` (Brevet ${titleAt(svc.brevetGrade)})` : '';
  return { code: `${prefix}-${svc.grade + 1}`, title: `${svc.acting ? (svc.acting.kind === 'temporary' ? 'Temporary ' : 'Acting ') : ''}${title}${brevet}`, grade: svc.grade, max: titles.length - 1 };
}

export function specialtyName(svc) {
  if (svc.regiment === 'cavalry') return svc.track === 'officer' ? 'Cavalry Officer' : 'Cavalryman';
  const m = mosOf(svc);
  if (m && svc.nation) return localMos(svc.nation, m) ?? m.title;
  if (m) return `${m.code} ${m.title}`;
  const s = SPECIALTIES[svc.specialty];
  return s.names[svc.branch] ?? s.name;
}

/** Combat exposure: the job's own, else its broad specialty's. */
export function exposureOf(svc) {
  return (svc.sof?.exposure ?? mosOf(svc)?.exposure ?? SPECIALTIES[svc.specialty].exposure) * (svc.nation ? nationalExposure(svc.nation) : 1);
}

/** Flight hours logged per year (pilots and aircrew only; old saves: any aviation). */
export function flightHoursOf(svc) {
  const m = mosOf(svc);
  const flies = m ? m.pilot : svc.specialty === 'aviation';
  if (!flies) return 0;
  return svc.component === 'active' ? 250 : 60;
}

/** Medics and the Medical Corps can take the life-saving combat choices. */
export const isMedical = (svc) => svc.specialty === 'medic' || svc.specialty === 'medical';

/** Finished initial training: civilian credentials the job carries. */
export function completeTraining(ctx, svc) {
  let m = mosOf(svc);
  if (!m) return;
  // Assessment pipelines (Special Forces, SEALs, PJs) wash out most candidates.
  if (m.selection) {
    const odds = Math.max(0.05, Math.min(0.85, m.selection + (ctx.state.stats.fitness - 65) / 150 + (ctx.state.stats.smarts - 50) / 400));
    if (!ctx.rng.chance(odds)) {
      const fallback = defaultMos(svc.branch, svc.track, svc.specialty);
      svc.mos = fallback?.id ?? null;
      ctx.log(`You washed out of ${m.title} selection and were reassigned as ${specialtyName(svc)}.`, '🥾', 'warn');
      ctx.stat('happiness', -6);
      m = fallback;
      if (!m) return;
    } else {
      ctx.log(`You survived selection and earned your place as ${m.title}. Fewer than half make it.`, '🗡️', 'milestone');
      if (MOS_PIPELINE[m.id] && !svc.sof) svc.sof = sofRecord(MOS_PIPELINE[m.id], ctx.state.character.age);
      ctx.stat('happiness', 8);
      svc.eval = Math.min(100, svc.eval + 10);
    }
  }
  if (!m.grants && !m.pilot) return;
  const earned = [];
  for (const id of m.grants ?? []) {
    if (ctx.state.credentials.held[id]?.status === 'active') continue;
    grantCredential(ctx, id, { sponsor: 'military', silent: true });
    earned.push(id);
  }
  if (m.pilot && svc.track !== 'enlisted') ctx.emit('logbook:add', { hours: 200 });
  if (earned.length) ctx.log(`Your ${m.title} training carried over to civilian life: ${earned.length} credential${earned.length > 1 ? 's' : ''} earned.`, '📜', 'good');
}

/** Conscript pay by country (monthly, PPP dollars): Korea 2025 ≈ ₩750,000–₩2,050,000 by rank. */
const CONSCRIPT_PAY = { KR: [900, 1150, 1450, 2450], DE: [3600, 3600, 3600, 3600] };

/**
 * A foreign force's pay against the American table. Soldiers are paid out of the country's own wage
 * level, as its civilians are: the country's wage factor (economy/EraEconomy.js countryWageFactor)
 * (city markets count only within the country: career/PayGrades.js localityMultiplier), as a
 * civilian job there gets. A sepoy or an askari earned a living wage of his own country, not a third
 * of a GI's (the old flat fraction left a Haitian private on ten times a factory wage). Poorer
 * countries paid their regulars somewhat above the civilian going rate (a steady wage, rations and
 * quarters were the draw), up to about half again. Approximate, a game scale.
 */
export function forcePayLevel(nation) {
  // The country's wage level once (career/PayGrades.js localityMultiplier keeps city markets relative).
  const civilian = countryWageFactor(null, nation);
  return civilian * (1 + 0.5 * clamp(1 - civilian, 0, 1));
}

/**
 * Officers in poorer countries were paid far above the civilian scale: the colonial armies' officer
 * pay survived independence (an Indian lieutenant-colonel drew ~Rs 1,300 a month in the 1950s, a
 * mill hand ~Rs 90), and the same held across Africa, Latin America and Asia. Rich countries keep
 * the American ratio. Approximate: from 1× at a wage level of 0.6 up to 4× in the poorest.
 */
export function officerPremium(nation) {
  if (!nation) return 1;
  return 1 + 3 * clamp((0.6 - countryWageFactor(null, nation)) / 0.6, 0, 1);
}

export function monthlyBasePay(svc) {
  if (svc.conscript && CONSCRIPT_PAY[svc.nation]) return CONSCRIPT_PAY[svc.nation][Math.min(svc.grade, 3)];
  const longevity = 1 + Math.min(svc.yearsOfService, 26) * 0.025;
  // In a life set in the past, pay is priced for the era as civilian pay is (economy/EraEconomy.js).
  const era = getEraState() ? eraScale(getEraState(), 'wage') : 1;
  const premium = svc.track === 'officer' ? officerPremium(svc.nation) : 1;
  const pay = Math.round(PAY[svc.track][svc.grade] * longevity * (svc.nation ? forcePayLevel(svc.nation) : 1) * premium * era);
  // US basic pay stops at Executive Schedule Level II (2025: $18,808 a month), so generals and admirals top out together.
  return svc.nation ? pay : Math.min(pay, Math.round(FLAG_PAY_CAP * era));
}

/** The US basic-pay cap (Executive Schedule Level II, monthly). */
export const FLAG_PAY_CAP = 18808;
/** Generals and admirals retire in a grade they've held for three years; otherwise one grade lower. */
export const FLAG_RETIRE_YEARS = 3;

/** Base pay alone: what retired pay and separation pay are computed from. */
export const annualBasePay = (svc) => monthlyBasePay(svc) * 12;

export function annualActivePay(svc) {
  // Special operators draw special-duty pay; jumpers, divers, drill sergeants and linguists draw incentive pay.
  return monthlyBasePay(svc) * 12 + ((svc.sof?.specialPay ?? 0) + qualPay(svc)) * (svc.component === 'active' ? 1 : 0.2);
}

export function timeInGradeRequired(svc) {
  const years = TIME_IN_GRADE[svc.track][svc.grade];
  // In a war (Wartime.js) time in grade shrinks to a third: casualties and expansion open slots.
  const war = svc.wartime ? 0.35 : 1;
  return Math.max(1, Math.ceil((svc.component === 'reserve' ? years * 1.25 : years) * war));
}

/* ------------------------------------------------------------------ */
/* Enlistment                                                          */
/* ------------------------------------------------------------------ */

/** Years already served: veterans can rejoin older than first-time recruits. */
const priorServiceYears = (state) => state.military.history.reduce((n, h) => n + (h.yearsOfService ?? 0), 0);

/** Your last retirement from this country's forces (retirees stay on the retired list). */
export function retiredFrom(state) {
  const nation = isAbroad(state) ? countryOf(state).id : null;
  return [...state.military.history].reverse().find((h) => h.discharge === 'retired' && (h.nation ?? null) === nation) ?? null;
}
/** Retirees can volunteer for recall to active duty under 60 (critical skills, wartime shortfalls). */
export const RECALL_MAX_AGE = 60;
/**
 * How old a retiree can be and still be recalled: 60 in peacetime and small wars, rising in a
 * great-power war (72) and under full mobilization or a war for national survival (80) — when
 * old officers run depots, staffs, training schools and the home defence.
 */
export function recallMaxAge(state, nation = 'US') {
  const w = state.world?.wars?.[nation ?? 'US'];
  if (!w || w.phase === 'ceasefire') return RECALL_MAX_AGE;
  if (w.mobilized || w.intensity >= 4) return 80;
  if (w.intensity >= 3) return 72;
  if (w.intensity >= 2) return 65;
  return RECALL_MAX_AGE;
}

export function enlistmentEligibility(state, branchId, track, component = 'reserve', { maxOfficerAge = 39 } = {}) {
  const age = state.character.age;
  if (!BRANCHES[branchId]) return { ok: false, reason: 'Unknown branch' };
  // Abroad you join your own country's forces; every force recruits its own citizens.
  const b = branchFor(state, branchId);
  if (!b) return { ok: false, reason: isAbroad(state) ? `${countryOf(state).name} has no such branch` : 'Unknown branch' };
  // Permanent residents may enlist in the US, Canada and Australia; the French Foreign Legion takes anyone.
  const prOk = residencyOf(state)?.status === 'permanent' && ['US', 'CA', 'AU'].includes(countryOf(state).id);
  if (!subjectOf(state) && !isCitizen(state, isAbroad(state) ? countryOf(state).id : 'US') && !prOk && !b.openToForeigners) {
    return { ok: false, reason: isAbroad(state) ? `The ${b.name} recruits ${countryOf(state).demonym} citizens` : US_ONLY.military };
  }
  // An autonomous region has no armed forces: its garrison is the sovereign's and recruits none of its people.
  const auto = autonomyHere(state);
  if (auto && (auto.forces ?? 'none') === 'none' && !colonyHere(state)) return { ok: false, reason: `${auto.short} has no armed forces of its own: defence is ${auto.garrison}'s, which doesn't recruit locally` };
  if (colonyHere(state)?.occupation) return { ok: false, reason: 'Under enemy occupation: there is no army of yours here to join' };
  // A colony has its own army (and seldom anything else): world/ColonialForces.js.
  const colonialBlock = colonialBranchBlock(state, branchId);
  if (colonialBlock) return { ok: false, reason: colonialBlock };
  // A colonial subject's commission came late (military/ColonialSoldiers.js).
  if (track !== 'enlisted') { const cb = COMMISSION_BLOCK.fn?.(state); if (cb) return { ok: false, reason: cb }; }
  const marine = marineBar(state, branchId, track);
  if (marine) return { ok: false, reason: marine };
  if (b.reserveOnly && component === 'active') return { ok: false, reason: `The ${b.name} is a part-time force` };
  if (!branchExists(state, isAbroad(state) ? countryOf(state).id : 'US', branchId)) return { ok: false, reason: `Doesn't exist yet (from ${branchFrom(isAbroad(state) ? countryOf(state).id : 'US', branchId)})` };
  if (isAbroad(state) && branchId === 'army' && component === 'reserve' && armyReserveIsGuard(countryOf(state).id)) return { ok: false, reason: `Part-time soldiers join the ${nationalBranch(countryOf(state).id, 'guard').name}` };
  if (b.officerOnly && track !== 'officer') return { ok: false, reason: 'Commissioned officers only' };
  if (b.activeOnly && component !== 'active') return { ok: false, reason: 'Active duty only' };
  if (b.maxAge) maxOfficerAge = Math.max(maxOfficerAge, b.maxAge);
  if (state.military.service) return { ok: false, reason: 'Already serving' };
  if (state.character.gender === 'female' && !womenMayServe(isAbroad(state) ? countryOf(state).id : 'US', branchId, yearNow(state))) {
    // Before the women's corps, the nursing services: a trained nurse can join as a nursing officer.
    const from = nurseCorpsFrom(isAbroad(state) ? countryOf(state).id : 'US', branchId);
    if (from == null || yearNow(state) < from) return { ok: false, reason: from == null ? `Women can't join the ${b.name} yet, and it has no nursing service of its own` : `Women can't join yet: the nursing service begins in ${from}` };
    if (track !== 'officer') return { ok: false, reason: 'Women serve only in the nursing service so far: as a nursing officer' };
    if (!hasCredential(state, 'rn')) return { ok: false, reason: 'Women serve only in the nursing service so far: qualify as a registered nurse first' };
  } else if (state.character.gender === 'female' && !womenMayJoin(isAbroad(state) ? countryOf(state).id : 'US', branchId, track, yearNow(state), { nurse: hasCredential(state, 'rn') })) {
    // The Yeomen (F) and the Marinettes of 1917-19 were all enlisted: no woman was commissioned but a nurse.
    return { ok: false, reason: `Women serve only in the ranks of the ${womensService(isAbroad(state) ? countryOf(state).id : 'US', branchId, yearNow(state))?.name ?? b.name} so far` };
  }
  // A retiree isn't a recruit: they come back only by recall (see military.recall).
  if (retiredFrom(state)) return { ok: false, reason: 'Retired: only a recall brings you back' };
  if (state.military.history.some((h) => ['dishonorable', 'bcd', 'oth'].includes(h.discharge))) return { ok: false, reason: 'Barred: prior bad-conduct discharge' };
  if (hasFelony(state)) return { ok: false, reason: 'Barred: felony record' };
  if (state.legal.incarceration) return { ok: false, reason: 'Incarcerated' };
  if (track === 'warrant') {
    if (!b.warrant?.length) return { ok: false, reason: 'No warrant officers' };
    if (yearNow(state) < 1949) return { ok: false, reason: 'Army aviation warrant officers begin in 1949' };
    if (branchId !== 'army' && branchId !== 'guard') return { ok: false, reason: 'Warrant officers come from the enlisted ranks' };
    if (age < 18 || age > 32) return { ok: false, reason: 'Flight school: age 18–32' };
    if (diplomaExpected(state) && !meetsEducation(state, { level: 'highschool' })) return { ok: false, reason: 'Needs diploma' };
  } else if (track === 'officer' && purchaseEra(state, { nation: isAbroad(state) ? countryOf(state).id : 'US', branch: branchId, track })) {
    // Before 1871 a British ensign bought his commission at sixteen: no degree, no selection board.
    if (age < PURCHASE_MIN_AGE || age > 35) return { ok: false, reason: `Commissions by purchase: age ${PURCHASE_MIN_AGE}–35` };
    if (purchaseMeans(state) < firstCommissionPrice('line')) return { ok: false, reason: `A commission costs $${firstCommissionPrice('line').toLocaleString()} or more; you and your family can raise $${purchaseMeans(state).toLocaleString()}` };
  } else if (track === 'officer') {
    // Most other forces take officer cadets straight from school (Sandhurst, Duntroon, the NDA); the US wants a degree.
    const abroad = isAbroad(state);
    // Each force's officer age limits (USPHS and NOAA keep their own); prior service raises the ceiling.
    const [lo, hi] = b.maxAge ? [abroad ? 18 : 19, maxOfficerAge] : joinAges(abroad ? countryOf(state).id : null, branchId, 'officer') ?? [abroad ? 18 : 19, maxOfficerAge];
    // A direct commission (lawyers, doctors, chaplains) has its own, higher ceiling, passed in by the caller.
    const top = Math.max(hi + priorServiceYears(state), maxOfficerAge > 39 ? maxOfficerAge : 0);
    if (age < lo || age > top) return { ok: false, reason: `Officers: age ${lo}–${top}` };
    // Before 1900 a commission came by nomination or patronage: no degree and no selection board.
    const noDegrees = degreesOptional(state);
    const need = officerEducation(state, abroad);
    // A direct commission (its own, higher age ceiling) is judged on the profession's qualification instead (MOS.js DIRECT_COMMISSIONS).
    if (need.level && maxOfficerAge <= 39 && !meetsEducation(state, { level: need.level })) return { ok: false, reason: abroad ? 'Officer cadets need school-leaving qualifications' : `Officers need ${need.label}` };
    // Without a degree, a school-leaver cadet has to get through the officer selection board.
    if (!noDegrees && maxOfficerAge <= 39 && !meetsEducation(state, { level: 'bachelor' })) {
      if (age > CADET_MAX_AGE) return { ok: false, reason: `School-leaver officer cadets: age ${lo}–${CADET_MAX_AGE} (older candidates need a degree)` };
      if (state.stats.smarts < 60) return { ok: false, reason: 'The officer selection board needs aptitude (smarts 60+)' };
      if (state.stats.fitness < 50) return { ok: false, reason: 'The officer selection board needs fitness 50+' };
    }
  } else {
    const [lo, hi] = joinAges(isAbroad(state) ? countryOf(state).id : null, branchId, 'enlisted') ?? [17, 39];
    const top = hi + priorServiceYears(state);
    if (age < lo || age > top) return { ok: false, reason: `Enlistment: age ${lo}–${top}${priorServiceYears(state) ? ' (prior service counts)' : ''}` };
    // Only the US requires a high-school diploma to enlist; elsewhere aptitude tests decide.
    if (age >= 18 && !isAbroad(state) && diplomaExpected(state) && !meetsEducation(state, { level: 'highschool' })) return { ok: false, reason: 'Needs diploma' };
  }
  if (state.stats.health < 40) return { ok: false, reason: isAbroad(state) ? 'Fails the medical' : 'Fails MEPS medical (health)' };
  if (state.stats.fitness < 30) return { ok: false, reason: 'Fails fitness test' };
  return { ok: true };
}

/** The oldest school-leaver officer cadet (graduates are taken older). */
export const CADET_MAX_AGE = 25;
/** An officer candidate without a degree: selection board, then a year at the academy. */
/**
 * What it took to become an officer, by year. America: no degree before 1900 (nomination,
 * patronage, a battlefield commission); then schooling, and only from about 1960 a bachelor's as
 * the rule (OCS, from 1941, took men from the ranks with a high-school education). Abroad: a
 * school-leaver cadet through selection. Returns { level: null|'highschool'|'bachelor', label }.
 */
export function officerEducation(state, abroad = isAbroad(state)) {
  const y = yearNow(state);
  if (degreesOptional(state)) return { level: null, label: 'no degree needed: nomination or patronage' };
  if (abroad) return diplomaExpected(state) ? { level: 'highschool', label: 'school-leaving qualifications' } : { level: null, label: 'a good character and a nomination' };
  if (y >= 1960) return { level: 'bachelor', label: "a bachelor's degree" };
  return y >= 1945 ? { level: 'highschool', label: 'a high-school diploma' } : { level: null, label: 'a good record and the examination' };
}
/** From the ranks: before Officer Candidate School (1941), an examination for a commission. */
export const ocsName = (state) => (yearNow(state) >= 1941 || isAbroad(state) ? 'OCS' : 'a commission from the ranks');

export const needsOfficerAcademy = (state, track, direct) => track === 'officer' && direct == null && !degreesOptional(state) && !meetsEducation(state, { level: 'bachelor' });
/** Odds of passing the officer selection board (two days of tests, interviews and command tasks). */
export const officerBoardOdds = (state) => clamp(0.35 + (state.stats.smarts - 60) / 100 + (state.stats.fitness - 50) / 200, 0.15, 0.8);

/**
 * The cadet year: most pass the commissioning course; those who don't can serve in the ranks.
 * Called when initial training ends.
 */
export function finishOfficerAcademy(ctx, svc) {
  if (!svc.cadet) return;
  const { state, rng } = ctx;
  delete svc.cadet;
  const odds = clamp(0.8 + (state.stats.smarts - 60) / 200 + (state.stats.fitness - 50) / 200, 0.55, 0.95);
  const school = svc.academy?.name ?? branchOf(svc).officerSchool;
  delete svc.academy;
  if (rng.chance(odds)) {
    ctx.log(`You passed out of ${school} and were commissioned.`, '🎓', 'milestone');
    return;
  }
  svc.track = 'enlisted';
  svc.grade = Math.min(2, branchOf(svc).enlisted.length - 1);
  svc.commissionedYos = null;
  ctx.log(`You failed the commissioning course at ${school}. The ${branchOf(svc).name} offered you a place in the ranks instead, as a ${rankOf(svc).title}.`, '🥾', 'warn');
  ctx.stat('happiness', -8);
}

/** Clearance a service member needs: their specialty's, and at least Secret for any officer. */
export function requiredClearance(svc) {
  const m = svc.mos ? MOS[svc.mos] : null;
  if (isNonCombat(svc.branch ?? m?.branch)) return m?.clearance ?? null;
  const s = m?.clearance ?? SPECIALTIES[svc.specialty]?.clearance ?? null;
  if (svc.track === 'enlisted') return s;
  return s && CLEARANCES[s].rank > CLEARANCES.secret.rank ? s : 'secret';
}

/**
 * The background investigation at entry. A clean candidate is simply
 * investigated; `cleared` means the SF-86 prompt already ran. Returns the
 * specialty to serve in, or null if the commission is withdrawn.
 */
function entryClearance(ctx, { track, specialty, mos, cleared }) {
  const { state, rng } = ctx;
  const level = requiredClearance({ track, specialty, mos });
  if (!level || hasClearance(state, level) || cleared) return specialty;
  const r = adjudicate(state, level, true, rng);
  if (r.granted) {
    ctx.emit('clearance:grant', { level, concealed: false });
    return specialty;
  }
  return clearanceDenied(ctx, track, level);
}

export function clearanceDenied(ctx, track, level) {
  if (track === 'officer') {
    ctx.log(`Your ${CLEARANCES[level].name} clearance was denied, and with it your commission.`, '🚫', 'bad');
    return null;
  }
  ctx.log(`Your ${CLEARANCES[level].name} clearance was denied. The recruiter reclassified you into Logistics.`, '🚫', 'warn');
  return 'logistics';
}

/**
 * Join up. `mos` picks the job (its broad specialty follows); a bare
 * `specialty` picks that specialty's first job. Direct-commission jobs start
 * at the grade the candidate's civilian experience earns; enlisted recruits
 * with a degree or a matching civilian credential start a few grades up.
 */
export function enlist(ctx, { branch, track, component, specialty: wanted, mos: wantedMos = null, cleared = false, conscript = false, regiment = null }) {
  const { state } = ctx;
  // Every road in (a call-up, a recall, a war role) stops here for a woman where women couldn't
  // serve: before the women's corps, only a registered nurse, commissioned into the nurse corps.
  if (state.character.gender === 'female' && !womenMayJoin(isAbroad(state) ? countryOf(state).id : 'US', branch, track, yearNow(state), { nurse: hasCredential(state, 'rn') })) return false;
  // A recruit can't join a corps with no enlisted ranks: they go to the navy (survey) or the army.
  if (colonialBranchBlock(state, branch)) branch = 'army';
  if (track === 'enlisted' && !((branchFor(state, branch) ?? BRANCHES[branch])?.enlisted?.length)) branch = branch === 'noaa' && branchFor(state, 'navy') ? 'navy' : 'army';
  // A woman called up for a role still closed to women goes where women served: a medic, or the supply corps.
  if (wanted && state.character.gender === 'female' && roleClosedToWomen(isAbroad(state) ? countryOf(state).id : 'US', branch, wanted, yearNow(state))) {
    wanted = roleClosedToWomen(isAbroad(state) ? countryOf(state).id : 'US', branch, 'medic', yearNow(state)) ? 'logistics' : 'medic';
    wantedMos = null;
  }
  const b = branchFor(state, branch) ?? BRANCHES[branch];
  const nation = isAbroad(state) ? countryOf(state).id : null;
  // National vetting stands in for a US security clearance.
  if (nation) cleared = true;
  let job = wantedMos ? MOS[wantedMos] : defaultMos(branch, track, wanted);
  // Some officer programs exist only in the reserve (the Strategic Sealift Officer).
  if (job?.reserveOnly) component = 'reserve';
  // The National Guard (and other part-time forces) has no active component.
  if (BRANCHES[branch]?.reserveOnly) component = 'reserve';
  const specialty = entryClearance(ctx, { track, specialty: job?.specialty ?? wanted, mos: job?.id, cleared });
  if (!specialty) return false;
  if (job && specialty !== job.specialty) job = defaultMos(branch, track, specialty);
  const direct = track === 'officer' ? directGrade(state, job, component) : null;
  let startGrade = track === 'enlisted' ? enlistedStartGrade(state, branch, job) : direct ?? 0;
  // Coming back: prior service counts toward retirement, and you return near your old grade.
  const prior = priorServiceCredit(state);
  const last = [...state.military.history].reverse().find((h) => ['honorable', 'general', 'medical'].includes(h.discharge));
  if (last && last.track === track) startGrade = Math.min(BRANCHES[branch][track].length - 1, Math.max(startGrade, Number(last.rankCode.match(/\d+/)?.[0] ?? 1) - 1 - (track === 'enlisted' ? 1 : 0)));
  const svc = {
    branch,
    ...(nation ? { nation } : {}),
    ...(state.character.gender === 'female' ? { female: true } : {}),
    ...(conscript ? { conscript: true } : {}),
    track,
    component,
    specialty,
    mos: job?.id ?? null,
    grade: startGrade,
    yearsInGrade: 0,
    yearsOfService: prior,
    priorYears: prior,
    // Officer/warrant tenure counts commissioned service, including earlier commissioned stints.
    commissionedYos: track === 'enlisted' ? null : Math.max(0, prior - priorCommissioned(state, track)),
    priorCommissioned: track === 'enlisted' ? 0 : Math.min(prior, priorCommissioned(state, track)),
    contractYearsLeft: track === 'warrant' ? 6 : track === 'officer' ? ENLIST_CONTRACT[component] + (component === 'active' ? 0 : 2) : ENLIST_CONTRACT[component],
    eval: 60,
    deployments: 0,
    combatTours: 0,
    wounds: 0,
    disciplinary: 0,
    deployedThisYear: false,
    deploymentRequested: false,
    joinedAge: state.character.age,
    isNew: true,
  };
  const level = requiredClearance(svc);
  svc.clearance = level && hasClearance(state, level) ? level : null;
  // Schools and qualifications from earlier service carry over; PME up to your entry grade is credited.
  svc.schools = Object.assign({}, ...state.military.history.map((h) => h.schools ?? {}));
  for (const p of PME[track] ?? []) if (p.forGrade <= startGrade) svc.schools[p.id] ??= state.character.age;
  // No degree: a year at the academy as an officer cadet before the commission.
  // Abroad, officer cadets go through their country's academy (Sandhurst, Saint-Cyr, the IMA…).
  const academy = nation && track === 'officer' && direct == null && !conscript ? academyFor(nation, meetsEducation(state, { level: 'bachelor' }), yearNow(state)) : null;
  if (academy) { svc.cadet = true; svc.academy = academy; } else if (needsOfficerAcademy(state, track, direct)) svc.cadet = true;
  // A bought commission (before 1871): straight to the regiment, no academy.
  if (state.military.pendingPurchase && track === 'officer' && purchaseEra(state, svc)) {
    const pending = state.military.pendingPurchase;
    const price = typeof pending === 'number' ? pending : pending.price;
    const regiment = typeof pending === 'number' ? 'line' : pending.regiment;
    // You pay what you can; your family finds the rest.
    const own = Math.min(Math.max(0, state.finances.cash), price);
    if (own) ctx.spend(own, 'Purchase of a commission');
    const family = price - own;
    svc.purchased = true;
    svc.regiment = regiment;
    if (regiment === 'guards') svc.royalGuard = 'GB';
    svc.cadet = false;
    delete svc.academy;
    ctx.log(`You bought ${REGIMENTS[regiment]?.name ?? 'your commission'} through the regimental agents for $${price.toLocaleString()}${family ? `, $${family.toLocaleString()} of it from your family` : ''}.`, '💷', 'milestone');
  }
  state.military.pendingPurchase = null;
  state.military.service = svc;
  state.military.academyCredit = 0;
  if (prior) ctx.log(`${prior} year${prior > 1 ? 's' : ''} of prior service (earlier enlistments and academy years) count toward your retirement.`, '📜', 'good');

  if (component === 'active') {
    if (state.career.job) ctx.emit('career:militaryLeave', { reason: `active duty with the ${b.name}` });
  }
  if (direct != null) {
    const dc = DIRECT_COMMISSIONS[job.direct];
    svc.direct = job.direct;
    if (dc.bonus) ctx.earn(dc.bonus, `${dc.name} accession bonus`);
  }
  // A named arm within combat arms (the family's cavalry regiment: world/NobleWays.js).
  if (regiment) svc.regiment = regiment;
  const verb = direct != null ? `received a direct commission into the ${DIRECT_COMMISSIONS[job.direct].name}` : track === 'officer' ? 'accepted a commission' : track === 'warrant' ? 'were accepted for warrant officer flight training' : 'enlisted';
  const title = rankOf(svc).title;
  const where = component === 'active' || b.reserveOnly ? `the ${b.name}${component === 'active' && !nation ? ' (active duty)' : ''}` : `the ${reserveName(b)}`;
  ctx.log(`You ${verb} in ${where} as ${/^[AEIOU]/.test(title) ? 'an' : 'a'} ${title}, ${specialtyName(svc)}.${b.motto ? ` ${b.motto}!` : ''}`, b.icon, 'milestone');
  ctx.toast(`Joined the ${b.name}`, 'good');
  offerBranchDetail(ctx, svc);
  return true;
}

/* ------------------------------------------------------------------ */
/* Evaluation & promotion                                              */
/* ------------------------------------------------------------------ */

export function updateEvaluation(ctx, svc) {
  const { state, rng } = ctx;
  const effort = Math.min(svc.ptSessions ?? 0, 2) * 5 + (svc.extraDuty ? 6 : 0);
  svc.ptSessions = 0;
  svc.extraDuty = false;
  const smartsWeight = svc.specialty === 'intel' ? 0.25 : 0.15;
  const target = 30 + state.stats.fitness * 0.25 + state.stats.smarts * smartsWeight + effort + rng.int(-8, 8)
    - Math.max(0, state.stats.stress - 65) * 0.3 - svc.disciplinary * 4;
  svc.eval = Math.round(clamp(svc.eval * 0.5 + target * 0.5, 0, 100));
}

/** The professional corps' highest grade: O-9 Surgeon General and Judge Advocate General; O-8 Chief of Chaplains. */
export const CORPS_TOP_GRADE = { medical: 8, legal: 8, chaplain: 7 };

export function promotionOutlook(svc) {
  const max = rankTitles(svc).length - 1;
  if (svc.grade >= max) return { eligible: false, reason: 'Highest grade' };
  if (svc.track === 'officer' && svc.grade >= (CORPS_TOP_GRADE[svc.specialty] ?? 99)) return { eligible: false, reason: `The top grade for your corps (${SPECIALTIES[svc.specialty]?.name ?? 'your corps'})` };
  const tig = timeInGradeRequired(svc);
  if (svc.yearsInGrade < tig) return { eligible: false, reason: `${tig - svc.yearsInGrade} yr time-in-grade` };
  // Wartime suspends the staff colleges: schooling waits for the peace.
  const school = svc.wartime ? null : pmeBlock(svc);
  if (school) return { eligible: false, school: true, reason: `Needs ${schoolName(svc, school.id)}` };
  const threshold = BOARD_THRESHOLD[svc.track][svc.grade] - (svc.wartime ? 12 : 0);
  if (svc.eval < threshold) return { eligible: false, reason: `Eval ${svc.eval}/${threshold}` };
  return { eligible: true };
}

/** General/flag officer boards: looks before you're no longer considered for the next star. */
export const FLAG_LOOKS = 5;

/** Officer grades where two non-selections end a career (O-2→O-3, O-3→O-4, O-4→O-5). */
const UP_OR_OUT = [1, 2, 3];

function notSelected(ctx, svc) {
  // No one is separated for non-selection in wartime.
  if (svc.track !== 'officer' || !UP_OR_OUT.includes(svc.grade) || svc.wartime) return;
  // Capped: officers in the retirement sanctuary can keep being passed over without it mattering.
  svc.passovers = Math.min(2, (svc.passovers ?? 0) + 1);
  if (svc.passovers < 2) ctx.log(`Not selected for ${rankTitles(svc)[svc.grade + 1]} (1/2). A second non-selection means separation.`, '📋', 'warn');
}

export function tryPromotion(ctx, svc) {
  // Conscripts climb the four conscript ranks on a fixed schedule and go home.
  if (svc.conscript) {
    if (svc.grade < 3) {
      // One rank at a time: private, then lance corporal (or the nation's equivalent), then corporal.
      svc.grade = Math.min(3, svc.grade + 1);
      svc.yearsInGrade = 0;
      ctx.log(`Promoted to ${rankOf(svc).title}.`, '⬆️', 'military');
    }
    return;
  }
  if (svc.track === 'officer' && svc.grade >= (CORPS_TOP_GRADE[svc.specialty] ?? 99)) return false;
  // A purchase regiment (British Army, before 1871): steps are bought, or come by a death.
  if (purchaseEra(ctx.state, svc) && svc.grade < 4) { purchaseYear(ctx, svc); return false; }
  // A small country's forces stop short of four stars (world/NationalForces.js TOP_GRADE).
  if (svc.track === 'officer' && svc.grade >= topOfficerGrade(svc.nation ?? 'US')) return false;
  // Top performers can be picked up a year early.
  if (svc.track && !pmeBlock(svc) && belowZone(svc, timeInGradeRequired(svc), BOARD_THRESHOLD[svc.track][svc.grade]) && ctx.rng.chance(0.25)) {
    svc.grade += 1;
    svc.yearsInGrade = 0;
    svc.passovers = 0;
    const rank = rankOf(svc);
    ctx.log(`Selected below the zone: promoted to ${rank.title} (${rank.code}) a year ahead of your peers!`, '🚀', 'good');
    ctx.toast(`Promoted early: ${rank.title}`, 'good');
    ctx.stat('happiness', 10);
    return true;
  }
  const outlook = promotionOutlook(svc);
  if (!outlook.eligible) {
    // In the zone but not competitive: the board still meets, and passes you over.
    if (svc.grade < rankTitles(svc).length - 1 && svc.yearsInGrade >= timeInGradeRequired(svc)) notSelected(ctx, svc);
    return false;
  }
  const flagBoard = svc.track === 'officer' && svc.grade >= 5;
  if (flagBoard && (svc.flagPassovers ?? 0) >= FLAG_LOOKS) return false;
  let chance = 0.55 + (boardScore(svc) - BOARD_THRESHOLD[svc.track][svc.grade]) / 50;
  // Boards promote people who have commanded (or served as first sergeant) at their grade.
  if (Object.keys(svc.unit?.commanded ?? {}).length || svc.unit?.commandUntil) chance += 0.12;
  // An officer's reprimand (or any Article 15 for a senior NCO) sits in the file the board reads.
  if (svc.reprimand) chance -= 0.35;
  chance += qualBoardBonus(svc) + assignmentBoardBonus(svc);
  if (svc.track === 'enlisted' && svc.grade >= 5) chance -= 0.1 * (svc.njp ?? []).filter((n) => n.age >= svc.joinedAge + svc.yearsOfService - 5).length;
  // General/flag officer and senior NCO boards are brutally selective.
  // A strong, joint-qualified colonel has a real shot at a star; each higher star is harder.
  // Roughly, for a strong, joint-qualified officer who has commanded: most colonels like that make a star,
  // most one-stars make two, about half of two-stars make three, and one in ten or so of those makes four.
  if (flagBoard) chance = (0.26 + Math.min(0.06, prestige(ctx.state) / 3000) + (svc.eval - 80) / 50 + (svc.unit?.commanded?.battalionCommander ? 0.05 : 0) + (svc.flagRecord?.excellent ?? 0) * 0.1 + (svc.post?.kind === 'command' ? 0.05 : 0) - (svc.flagRecord?.poor ?? 0) * 0.08 - (svc.flagRecord?.relieved ? 1 : 0)) * jointFactor(svc) * [0.8, 1, 0.9, 0.75][svc.grade - 5];
  // Senior boards select a fraction of those eligible: about 45% for O-6, 40% for E-8, 20% for E-9.
  if (svc.track === 'officer' && svc.grade === 4) chance *= 0.65;
  if (svc.track === 'enlisted' && svc.grade === 6) chance *= 0.6;
  if (svc.track === 'enlisted' && svc.grade >= 7) chance *= 0.4;
  if (svc.track === 'warrant' && svc.grade >= 3) chance *= 0.6;
  // A smaller force has fewer posts above each rank (world/NationalForces.js FORCE_SIZE).
  if ((svc.track === 'officer' && svc.grade >= 3) || (svc.track === 'enlisted' && svc.grade >= 6)) chance *= SIZE_PROMOTION[forceSizeOf(svc.nation ?? 'US')];
  // A war's expanding force promotes nearly everyone fit for the next rank, and fast:
  // the senior boards' quotas lift and generals are made in the field.
  if (svc.wartime) chance = Math.max(chance * 1.6, chance + 0.3);
  // In a one-party state the unit's Party committee weighs in on every officer's promotion.
  chance *= partyBoardFactor(ctx.state, svc);
  if (!ctx.rng.chance(clamp(chance, 0.02, 0.95))) {
    if (flagBoard) svc.flagPassovers = (svc.flagPassovers ?? 0) + 1;
    notSelected(ctx, svc);
    ctx.log(`The promotion board passed you over for ${rankTitles(svc)[svc.grade + 1]}.${flagBoard && svc.flagPassovers >= FLAG_LOOKS ? ' You will not be considered again.' : ''}`, '📋', 'warn');
    return false;
  }
  // A promotion over an acting rank makes it substantive; a wartime one may not outlast the peace.
  if (svc.acting) delete svc.acting;
  else svc.grade += 1;
  if (svc.wartime) svc.warPromotions = (svc.warPromotions ?? 0) + 1;
  svc.yearsInGrade = 0;
  svc.flagPassovers = 0;
  svc.passovers = 0;
  const rank = rankOf(svc);
  ctx.log(`Promoted to ${rank.title} (${rank.code})${svc.wartime ? ' — wartime promotions come fast' : ''}!`, '⬆️', 'good');
  // The moment the new badge goes on (drawn by the result card).
  showResult(ctx, { icon: '⬆️', title: 'Promoted', big: rank.title, sub: svc.wartime ? 'Wartime promotions come fast' : `${rank.code}`, tone: 'good', rank: { code: rank.code, nation: svc.nation ?? null, branch: svc.branch, title: rank.title } });
  ctx.stat('happiness', 8);
  return true;
}

export function commission(ctx, svc) {
  svc.mos = equivalentMos(svc, svc.branch, 'officer')?.id ?? null;
  svc.track = 'officer';
  svc.commissionedYos = svc.yearsOfService;
  svc.grade = 0;
  svc.yearsInGrade = 0;
  svc.contractYearsLeft = Math.max(svc.contractYearsLeft, svc.component === 'active' ? 4 : 6);
  ctx.log(`You graduated from ${branchOf(svc).officerSchool} and were commissioned a ${rankOf(svc).title}!`, '🎓', 'milestone');
  ctx.toast('Commissioned as an officer!', 'good');
}

/* ------------------------------------------------------------------ */
/* Discharge & benefits                                                */
/* ------------------------------------------------------------------ */

export const DISCHARGE_LABEL = {
  honorable: 'Honorable',
  general: 'General (Under Honorable Conditions)',
  medical: 'Medical',
  retired: 'Retired',
  oth: 'Other Than Honorable',
  bcd: 'Bad-Conduct',
  dishonorable: 'Dishonorable',
  kia: 'Killed in Action',
};

export function discharge(ctx, type, reason) {
  if (ctx.state.military.service?.unit?.orgId) releaseUnit(ctx.state, ctx.state.military.service.unit.orgId);
  ctx.state.military.selection = null;
  const { state } = ctx;
  const svc = state.military.service;
  if (!svc) return;
  const rank = rankOf(svc);

  if (type === 'retired' || type === 'medical') careerEndAwards(ctx, svc);
  sellOut(ctx, svc);

  noteRank(state, svc);
  state.military.history.push({
    ...(svc.ranks?.length > 1 ? { ranks: svc.ranks } : {}),
    ...(svc.warOp ? { warOp: svc.warOp, warId: svc.warId } : {}),
    branch: svc.branch,
    ...(svc.nation ? { nation: svc.nation } : {}),
    ...(svc.conscript ? { conscript: true } : {}),
    ...(svc.female ? { female: true } : {}),
    track: svc.track,
    component: svc.component,
    specialty: svc.specialty,
    mos: svc.mos ?? null,
    sof: svc.sof?.pipeline ?? svc.sofFormer ?? null,
    schools: svc.schools ?? {},
    priorYears: svc.priorYears ?? 0,
    commissionedYears: svc.track === 'enlisted' ? 0 : Math.max(0, commissionedYears(svc) - (svc.priorCommissioned ?? 0)),
    rankCode: rank.code,
    rankTitle: rank.title,
    grade: svc.grade,
    yearsOfService: svc.yearsOfService,
    deployments: svc.deployments,
    ...(svc.zoneMonths ? { zoneMonths: svc.zoneMonths } : {}),
    ...(svc.wounds ? { wounds: svc.wounds } : {}),
    ...(svc.campaigns?.length ? { campaigns: svc.campaigns } : {}),
    combatTours: svc.combatTours,
    startAge: svc.joinedAge,
    endAge: state.character.age,
    discharge: type,
    reason,
  });
  state.military.service = null;

  if (type === 'kia') return;

  const multiplier = pensionMultiplier(state);
  // Retiring as a general or admiral takes three years in grade (US: 10 U.S.C. § 1370); otherwise one grade down.
  // A mandatory retirement (years or age) waives the time-in-grade rule.
  const retiredGrade = type === 'retired' && !svc.nation && svc.track === 'officer' && svc.grade >= 6 && (svc.yearsInGrade ?? 0) < FLAG_RETIRE_YEARS && !svc.topPostServed && !svc.mandatoryRetirement ? svc.grade - 1 : svc.grade;
  if (retiredGrade !== svc.grade) addLog(state, `With under ${FLAG_RETIRE_YEARS} years as ${rank.title}, you retire in the grade of ${rankOf({ ...svc, grade: retiredGrade }).title}.`, '🎖️', 'military');
  const basePay = annualBasePay({ ...svc, grade: retiredGrade });
  const plan = milPensionPlan(svc.nation);
  if (plan && ['retired', 'honorable', 'general', 'medical'].includes(type)) {
    nationalMilitaryPension(ctx, svc, plan, { basePay, multiplier, type });
  } else if (type === 'retired') {
    const reserve = svc.component === 'reserve';
    // Retired pay is a share of basic pay (2.5% a year, 2% under BRS); decorations add to it, but never past full basic pay.
    const annual = Math.round(Math.min(basePay, basePay * (svc.retirementPlan === 'brs' ? 0.02 : 0.025) * svc.yearsOfService * multiplier) * (reserve ? 0.35 : 1));
    const startAge = reserve ? Math.max(60, state.character.age) : state.character.age;
    ctx.emit('retirement:addPension', { pension: { id: 'military', label: `${branchOf(svc).name} retired pay`, annual, startAge, source: 'military', cola: 0.025 } });
    addLog(state, `Retirement pay: $${annual.toLocaleString()}/yr${reserve ? ' starting at age 60' : ''} (×${multiplier.toFixed(2)} decoration multiplier).`, '🏦', 'finance');
  }
  const moh = militaryHonors(state).find((h) => h.id === 'moh');
  if (moh && !state.retirement.pensions.some((p) => p.id === 'moh')) {
    // Abroad, the highest award for valour carries its own (smaller) annuity: the Victoria Cross's is £10,000.
    const annual = svc.nation ? Math.round(MOH_ANNUAL_PENSION * 0.6) : MOH_ANNUAL_PENSION;
    ctx.emit('retirement:addPension', { pension: { id: 'moh', label: svc.nation ? `${moh.name} annuity` : 'Medal of Honor special pension', annual, startAge: state.character.age, source: 'military', cola: 0.025 } });
  }

  ctx.log(`You were discharged from the ${branchOf(svc).name} as a ${rank.title} — ${DISCHARGE_LABEL[type]}. ${reason}`, '🎗️', 'milestone');
  ctx.toast(`Discharged: ${DISCHARGE_LABEL[type]}`, type === 'dishonorable' ? 'bad' : 'info');
  // The VA rates service-connected conditions (health module).
  ctx.emit('military:discharged', { type, wounds: svc.wounds, svc });
}

/**
 * A pension under the country's own scheme: immediate after its qualifying service (the UK's
 * Early Departure Payment from 40, reduced), otherwise preserved until pension age; nothing
 * before the vesting period. Japan adds a lump sum on leaving.
 */
function nationalMilitaryPension(ctx, svc, plan, { basePay, multiplier, type }) {
  const { state } = ctx;
  const years = svc.yearsOfService;
  if (years < (plan.vest ?? 2)) {
    if (type === 'retired' || years >= 2) addLog(state, `${years} years is too short for a ${plan.name} pension.`, '🏦', 'finance');
    return;
  }
  const age = state.character.age;
  const reserve = svc.component === 'reserve';
  const need = plan.immediate?.[svc.track === 'enlisted' ? 'enlisted' : 'officer'];
  const immediate = Boolean(need) && years >= need && age >= (plan.minAge ?? 0) && !reserve;
  const startAge = immediate ? age : Math.max(age, plan.deferredAge ?? 65);
  const factor = immediate && plan.early && age < (plan.deferredAge ?? 65) ? plan.early : 1;
  const annual = Math.round(basePay * Math.min(plan.cap ?? 1, plan.rate * years) * (reserve ? 0.35 : 1) * multiplier * factor);
  if (annual > 0) {
    const full = factor < 1 ? Math.round(annual / factor) : null;
    ctx.emit('retirement:addPension', { pension: { id: 'military', label: plan.name, annual, startAge, source: 'military', cola: 0.02, ...(full ? { stepUp: { age: plan.deferredAge ?? 65, annual: full } } : {}) } });
    addLog(state, `${plan.name}: $${annual.toLocaleString()}/yr ${immediate ? `from now${factor < 1 ? ` (an early-departure rate until ${plan.deferredAge})` : ''}` : `preserved until age ${startAge}`} (×${multiplier.toFixed(2)} decoration multiplier).`, '🏦', 'finance');
  }
  if (plan.lumpSum) {
    const lump = Math.round(basePay * plan.lumpSum * years);
    ctx.earn(lump, 'Retirement allowance (lump sum)');
    addLog(state, `A retirement allowance of $${lump.toLocaleString()} was paid on leaving.`, '💴', 'finance');
  }
}

/**
 * Veterans' benefits are the country's own: the GI Bill, a VA loan, veterans' preference and VA care
 * come from US service and are claimed in the US; a British veteran's from British service, in Britain.
 */
export const servedHere = (state, h) => (h.nation ?? 'US') === (state.character.countryId ?? 'US');
export const homeService = (state) => state.military.history.filter((h) => servedHere(state, h));
export const isVeteran = (state) => homeService(state).some((h) => h.discharge !== 'dishonorable');

/** Name of the school a new member just finished. */
export function entrySchool(svc) {
  if (svc.direct) return DIRECT_COMMISSIONS[svc.direct].school;
  if (svc.track === 'warrant') return `${branchOf(svc).basic}, then Warrant Officer Candidate School`;
  const marine = marineSchool(svc);
  if (marine) return marine;
  return svc.track === 'officer' ? branchOf(svc).officerSchool : branchOf(svc).basic;
}
