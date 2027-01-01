/**
 * Career tab: current job (grade/step pay breakdown, abilities, benefits,
 * union, branching ladder), management console (department, delegation,
 * workforce model), job board grouped by sector, and history.
 */
import { uniformKindOf } from '../UniformPatterns.js';
import { cityAgencies, agencyName, agencyById } from '../../modules/world/CityAgencies.js';
import { lateralOptions } from '../../modules/world/CityAgencyYear.js';
import { weekHours, paidHolidays, saturdayWork } from '../../modules/career/WorkingConditions.js';
import { periodTitle, businessInEra } from '../../modules/world/Eras.js';
import { workLifeCard } from '../../modules/career/WorkLife.js';
import { MISSIONS, openMissions, missionAllowance, missionEligibility } from '../../modules/career/IntlService.js';
import { intlOrgsCard } from './IntlOrgsView.js';
import { shipCard, bureauCard, sportCard } from './AbroadWorkCards.js';
import { mediaCards } from './MediaCards.js';
import { proSportCard } from './ProSportCards.js';
import { jobInsignia, serviceBadge } from '../Insignia.js';
import { addressOf } from '../../modules/career/BadgeNumbers.js';

/** How you're addressed at work, for a ranked service ("Sergeant Diaz, shield 412"). */
function rollCall(state, job) {
  let a = null;
  try { a = addressOf(state, job); } catch { a = null; }
  return a ? `<p class="fine" style="margin:.2rem 0">📻 At roll call: <b>“${esc(a)}”</b></p>` : '';
}

/** The badge you carry (the shield, the star, the Maltese cross), large enough to read. */
function breastBadgeFigure(job, profession, cc) {
  let b = null;
  try { b = serviceBadge(job, profession, cc); } catch { b = null; }
  if (!b) return '';
  const big = b.svg.replace(/width="([\d.]+)" height="([\d.]+)"/, (m, w, h) => `width="${w * 1.5}" height="${h * 1.5}"`);
  return `<figure class="breast-badge" style="margin:0;text-align:center;max-width:110px;flex:0 0 auto"${b.note ? ` title="${esc(b.note)}"` : ''}>${big}<figcaption class="fine" style="line-height:1.25">${esc(b.label)}</figcaption></figure>`;
}
import { isEmployed } from '../../core/State.js';
import { branchOf, rankOf } from '../../modules/military/MilitaryEngine.js';
import { courtTitle } from '../../modules/legal/Judiciary.js';
import { holySeeCard } from './HolySeeView.js';
import { clergyLifeCard } from './ClergyLifeCard.js';
import { celibacyCard } from './CelibacyCard.js';
import { engineParts } from './EngineViews.js';
import { menuScreen, subArg } from './MenuList.js';
import { previewPay } from '../../modules/career/SeniorMoves.js';
import { remoteness, nearestCity, commuteOf } from '../../modules/life/RuralLife.js';
import { cityName } from '../../modules/career/Employers.js';
import { memberUnion } from '../../modules/career/BargainingUnits.js';
import { clearedPremium } from '../../modules/career/ClearedWork.js';
import { teenJobsCard } from './K12View.js';
import { traineeProgram, isTenured, USERRA_YEARS } from '../../modules/career/Tenure.js';
import { foldsLive, esc, money, compactMoney, button, card, chip, meter, kv, empty, rankBadge, trackLadder, disclosure, optionRow, orgTree, perYear } from '../Components.js';
import { workplaceChart } from '../../modules/org/OrgChart.js';
import { currentLevel, seniorityTier, AGE_LIMIT_121, railBoard, RAIL_BOARDS } from '../../modules/career/Transport.js';
import { SPECIALTIES as MED_SPECIALTIES, FELLOWSHIPS, malpracticePremium, employerCoversPremium, paidClaims, isDoctor, TRAINING_LEVELS } from '../../modules/career/Medicine.js';
import { laneOf, contractStep, isClassroom, SUMMER_JOBS, NBCT_STIPEND } from '../../modules/career/Teaching.js';
import { hasCredential as holds } from '../../modules/credentials/LicensingEngine.js';
import { PROFESSION_LIST, getProfession, SECTOR_LABEL, JOB_FIELDS, FIELD_GROUPS, professionsFor, fieldIdsFor } from '../../modules/career/JobTrees.js';
import { applicationEligibility, promotionStatus, levelCheck, veteranPlacementNote } from '../../modules/career/CareerEngine.js';
import { ladderFor, ABILITIES, TRACK_LABEL, lateralLevel, isAssignmentLevel } from '../../modules/career/Ladder.js';
import { EMPLOYER_SIZES, ratingLabel, onBands, gradeName, payGradeLabel, payGradeShort, nextStepIn, BAND_MIN, BAND_MAX, BONUS_TARGET } from '../../modules/career/PayGrades.js';
import { benefitsSummary } from '../../modules/career/Employers.js';
import { chainOfCommand } from '../../modules/org/Organizations.js';
import { assignmentFor } from '../../modules/career/Units.js';
import { BUSINESS_TYPES, businessesFor } from '../../modules/business/BusinessTypes.js';
import { ownershipRules } from '../../modules/business/OwnershipRules.js';
import { ownerPosition } from '../../modules/org/Businesses.js';
import { executiveEligibility, executiveOdds, executiveRecord, EXEC_APPLICATIONS, postDef, promotable } from '../../modules/org/Executives.js';
import { orgOf, orgType } from '../../modules/org/Organizations.js';
import { DIRECT_ENTRY, directEntryEligibility, directEntryInEra } from '../../modules/career/DirectEntry.js';
import { BODIES } from '../../modules/org/Bodies.js';
import { canTerminate, SUPERVISION_PER_YEAR } from '../../modules/org/Supervision.js';
import { internalMoves, formerEmployers, rehireCheck, workforceGap } from '../../modules/org/Reentry.js';
import { WORKPLACE_ACTIONS } from '../../modules/career/WorkplaceActions.js';
import { crossings, civilianLaws, civilianSide, closedByLaw } from '../../modules/career/CivilianStaff.js';
import { STATUTES } from '../../modules/politics/StatuteBook.js';
import { APPLICATIONS_PER_YEAR, hireChance } from '../../modules/career/InterviewSystem.js';
import { DUTIES, canDelegate } from '../../modules/career/ManagementEngine.js';
import { WORKFORCE_MODES } from '../../modules/career/ContractingSystem.js';
import { PENSION_PLANS } from '../../modules/retirement/PensionPlans.js';
import { REGIONS } from '../../modules/life/Regions.js';
import { WORK_MODES, workModeOf } from '../../modules/career/JobMarket.js';
import { transferDestinations } from '../../modules/world/Expat.js';
import { intlSummary } from '../../modules/world/ExpatCareer.js';
import { ownerNote } from '../../modules/world/ForeignFirms.js';
import { TRANSFER_SIZES } from '../../modules/world/Immigration.js';
import { COUNTRIES } from '../../modules/world/Countries.js';
import { chiefSearchEligibility, execRecruiterEligibility, federalTransfers, RANK_SECTORS, CHIEF_GRADE } from '../../modules/career/SeniorMoves.js';
import { lawValue } from '../../modules/politics/Laws.js';
import { GIGS, HOURS, gigEligibility } from '../../modules/career/GigWork.js';
import { BASES } from '../../modules/career/WorkplaceClaims.js';
import { emeritusEligibility, COURSE_STIPEND, MIN_YEARS, EMERITUS_BY_PROFESSION } from '../../modules/career/Emeritus.js';
import { researchCard } from './AcademiaView.js';
import { medPracticeCard, caseFilesCard } from './MedicalView.js';
import { vocationCard } from './VocationView.js';
import { lawPracticeCard } from './LawView.js';
import { emsCard } from './EmsView.js';
import { clinicalCard } from './ClinicalView.js';
import { sesCard } from './SesView.js';
import { gearCard } from './GearView.js';
import { policeCard, fireCard, crewCard, caseBookCard, principalCard } from './PublicSafetyView.js';
import { equipmentCard } from './EquipmentView.js';
import { publishingCard, adjunctCard } from './HigherEdView.js';
import { labCard } from './LabView.js';
import { scienceCard } from './ScienceView.js';
import { POSTS } from '../../modules/business/OwnerJob.js';
import { unionPanel, unionCards } from './UnionView.js';
import { careerCredentialsSummary } from './JobLicensesView.js';
import { servedPopulation } from '../../modules/org/Staffing.js';
import { regionsHere } from '../../modules/life/Regions.js';
import { splitAgencySite } from '../../modules/career/Employers.js';
import { contractMarketCard, merchantReserveCard } from './ServiceViews.js';
import { periodDollars, yearNow, yearlyPay } from '../../modules/world/Eras.js';
import { hasTech, insigniaCountry, credentialRequired } from '../../modules/world/Eras.js';
import { careerPlayCard } from './CareerPlayView.js';
import { companyCard, advancementCard, ministryCard, boardroomCard, wearCard, commandCard, chiefCard, postingsCard, boardSeatsCard, governorCard } from './CareerDepthView.js';
/** The employer as people say it: "Secret Intelligence Service (MI6) · Vauxhall Cross" (older saves kept the dash). */
const employerLabel = (job) => {
  const { name, site } = job.employer.site ? { name: job.employer.name, site: job.employer.site } : splitAgencySite({ id: job.professionId, name: getProfession(job.professionId)?.name }, job.employer.name);
  const base = site ? `${name} · ${site}` : name;
  // A division sold off: the company it became, and who owns it now ("Belgian Holdings · owned by CVC Capital Partners").
  return job.employer.owner ? `${base} · owned by ${job.employer.owner}` : base;
};

/** A grade's real name in brackets ("[GS-7]", "[Band 6]"), or nothing where the game's own G/B code is all there is. */
const gradeNote = (x, grade, at) => {
  const t = gradeName(x, grade, at);
  return t ? ` [${t}]` : '';
};

/** Emeritus faculty: title, teaching, research — or, for current faculty, whether retiring would confer it. */
function emeritusCard(state) {
  const e = state.career.emeritus;
  if (e) {
    return card(e.title, `${kv([
      ['Institution', esc(e.employer)],
      ['Emeritus since', `age ${e.sinceAge}`],
      e.publications ? ['Publications since retiring', String(e.publications)] : null,
    ])}
    <div class="toggle-row">
      ${button('🧑‍🏫 Teach a seminar each year', 'emeritus.teach', { variant: e.teaching ? 'small on' : 'small', hint: `${money(COURSE_STIPEND)} stipend` })}
      ${button('🔬 Keep researching', 'emeritus.research', { variant: e.research ? 'small on' : 'small', hint: 'Office, lab access, the odd paper' })}
      ${button('🎤 Give a guest lecture', 'emeritus.lecture', { variant: 'small', disabled: Boolean(state.yearly['emeritus.lecture']) })}
    </div>`, { icon: '🎓', accent: 'yellow' });
  }
  const job = state.career.job;
  if (!EMERITUS_BY_PROFESSION[job?.professionId]) return '';
  const check = emeritusEligibility(state);
  return `<p class="fine">🎓 ${check.ok ? `Retire from here and you'll be named <b>${esc(check.title)}</b>.` : `Emeritus status on retirement needs: ${esc(check.reason)}.`} (${MIN_YEARS}+ years at a senior rank.)</p>`;
}

/** Shop your skills, set where you work, and see non-competes and open claims. */
function jobMarketCard(state) {
  const job = state.career.job;
  const nc = state.career.nonCompete;
  const claims = state.career.claims;
  if (!job && !nc && !claims?.active && !claims?.history.length) return '';
  const mode = workModeOf(job);
  // Remote work from the mid-1990s, hybrid from the 2000s.
  const modes = job ? Object.entries(WORK_MODES).filter(([id]) => id === mode || !state.era || yearNow(state) >= ({ remote: 1995, hybrid: 2005 }[id] ?? 0)).map(([id, m]) => button(`${m.icon} ${m.label}`, 'jobMarket.workMode', { arg: id, variant: mode === id ? 'small on' : 'small', disabled: mode === id || Boolean(state.yearly['jobMarket.mode']), hint: m.desc })).join('') : '';
  const c = claims?.active;
  const stage = c && { reported: 'Reported to HR', eeoc: 'EEOC investigation', rightToSue: 'Right-to-sue letter issued', lawsuit: 'Lawsuit pending' }[c.stage];
  return card('Job Market', `
    ${kv([
      job ? ['Where you work', `${WORK_MODES[mode].icon} ${WORK_MODES[mode].label}`] : null,
      job?.nonCompete ? ['Your contract', `${job.nonCompete.years}-year non-compete if you leave${lawValue(state, 'nonCompeteBan', job.employer.stateId) ? ' (unenforceable in this state)' : ''}`] : null,
      nc ? ['Non-compete', `Bars you from ${esc(getProfession(nc.professionId).name)} until age ${nc.untilAge} (${esc(nc.employer)})`] : null,
      c ? ['Open claim', `${esc(BASES[c.basis])} vs. ${esc(c.employer)} — ${stage}${c.retaliated ? ' · retaliation' : ''}`] : null,
      claims?.history.length ? ['Past claims', claims.history.map((h) => `${h.age}: ${h.result}${h.net ? ` (${money(h.net)})` : ''}`).join(' · ')] : null,
    ])}
    ${job ? `<div class="toggle-row">${(job.sector === 'private' ? button('🔎 Look for a new employer', 'jobMarket.search', { variant: 'small', disabled: Boolean(state.yearly['jobMarket.search']), hint: 'Same career, different company: up to 3 offers' }) : button('🔁 Ask for a transfer', 'jobMarket.search', { variant: 'small', disabled: Boolean(state.yearly['jobMarket.search']), hint: RANK_SECTORS.includes(job.sector) ? 'Another post in your service; now and then a lateral to another force' : 'Another post in your service; rarely another agency' }))}${seniorMoveButtons(state, job)}</div>
    <h4 class="sub">Work arrangement</h4><div class="toggle-row">${modes}</div>` : ''}
    <p class="fine">Strong performers get calls from recruiters. A competing offer can win you a raise where you are — but your boss will remember. Remote work means no commute, but you're out of sight when promotions come up.</p>`, { icon: '📨' });
}

/** Rideshare, delivery and freelance work: 1099 income, no benefits, your hours. */
function gigCard(state) {
  if (state.character.age < 16 || !state.gig) return '';
  const a = state.gig.active;
  const ly = state.gig.lastYear;
  // Gigs that need an app or the internet don't exist before them.
  const rows = Object.entries(GIGS).filter(([id]) => !/yet \(from about/.test(gigEligibility(state, id, 'side').reason ?? '')).map(([id, g]) => {
    const side = gigEligibility(state, id, 'side');
    const full = gigEligibility(state, id, 'full');
    return `<li class="fund-row"><span>${g.icon} <b>${esc(g.name)}</b> <small>≈$${g.rate}/hr gross · ${Math.round(g.expenses * 100)}% costs · ${esc(g.desc)}</small>${side.ok ? '' : ` <span class="why">${esc(side.reason)}</span>`}</span>
      ${button('Side hustle', 'gig.start', { arg: `${id}:side`, variant: a?.gigId === id && a.hours === 'side' ? 'tiny on' : 'tiny', disabled: !side.ok })}
      ${button('Full time', 'gig.start', { arg: `${id}:full`, variant: a?.gigId === id && a.hours === 'full' ? 'tiny on' : 'tiny', disabled: !full.ok, title: full.reason ?? '' })}</li>`;
  }).join('');
  if (!rows && !a) return '';
  return card('Gig Work', `
    ${a ? `${kv([
      ['Working', `${GIGS[a.gigId].icon} ${esc(GIGS[a.gigId].name)} · ${HOURS[a.hours].label.toLowerCase()} since ${a.since}`],
      ['Rating', `${a.rating.toFixed(2)} ★${a.rating < 4.7 ? ' <span class="neg">— near deactivation</span>' : ''}`],
      ly ? ['Last year', `${money(ly.gross)} gross − ${money(ly.expenses)} costs = ${money(ly.net)} (before self-employment tax)`] : null,
    ])}<div class="toggle-row">${button('Log off for good', 'gig.stop', { variant: 'small ghost' })}</div>` : ''}
    <ul class="history">${rows}</ul>
    <p class="fine">${state.character.countryId ? 'Gig pay is self-employed income: you pay your own social contributions, there\'s no employer pension or sick pay' : 'Gig pay is 1099 income: you owe 15.3% self-employment tax, there\'s no employer health plan or 401(k) match'}${hasTech(state, 'gigApps') ? ', and the app can deactivate you. Drivers put real miles on their cars.' : '.'}</p>`, { icon: '📱' });
}

function payBreakdown(job, countryId) {
  const p = job.pay;
  if (!p) return '';
  const pct = (x) => `${x >= 1 ? '+' : ''}${Math.round((x - 1) * 100)}%`;
  const where = onBands(job) ? `${Math.round((((job.band ?? BAND_MIN) - BAND_MIN) / (BAND_MAX - BAND_MIN)) * 100)}% up the band ${pct(p.steps)}` : `step ${job.step} ${pct(p.steps)}`;
  return `<p class="fine">${payGradeLabel(job, countryId)} base ${money(p.base)} × market ${pct(p.payMultiplier)} × employer ${pct(p.sizeMult)} × ${where} × ${job.sector === 'federal' ? 'locality' : 'region'} ${pct(p.locality)}${p.merit ? ` × merit +${Math.round(p.merit * 100)}%` : ''}${p.era != null && Math.abs(p.era - 1) > 0.005 ? ` × wages of the day here ×${p.era < 0.1 ? p.era.toFixed(3) : p.era.toFixed(2)}` : ''}${p.difficulty && p.difficulty !== 1 ? ` × difficulty ${pct(p.difficulty)}` : ''}${p.rate && p.rate < 1 ? ` × the women's rate ${Math.round(p.rate * 100)}%` : ''}${p.publicAdj ? ` × legislated adjustment ${pct(1 + p.publicAdj)}` : ''} = <b>${money(job.salary)}</b>${p.capped ? ' · capped at the government pay limit' : ''}${p.floored ? ' · raised to the minimum wage' : ''}</p>`;
}
/** The pay row: a step schedule in government, a band and a bonus in a company. */
function payRow(job, countryId) {
  if (onBands(job)) {
    const bonus = BONUS_TARGET[job.grade] ? ` · bonus target ${Math.round(BONUS_TARGET[job.grade] * (job.abilities.includes('exec') ? 1.5 : 1) * 100)}%` : '';
    return ['Pay band', `${payGradeLabel(job, countryId)} · ${job.band >= BAND_MAX ? 'top of band' : `${Math.round((((job.band ?? BAND_MIN) - BAND_MIN) / (BAND_MAX - BAND_MIN)) * 100)}% up the band`}${bonus}`];
  }
  const next = nextStepIn(job);
  return ['Pay grade', `${payGradeLabel(job, countryId)}, step ${job.step}${next ? ` · next step in ${next} yr` : ' · top step'}${job.pay?.capped ? ' · <span class="warn-text">at the pay cap</span>' : ''}`];
}

function managementConsole(job) {
  const d = job.department;
  if (!d) return '';
  const delegable = canDelegate(job);
  const r = d.lastResult;
  const mode = WORKFORCE_MODES[d.workforce];
  const canRestructure = job.abilities.includes('hire') || job.abilities.includes('delegate');
  return card(d.unit ? `You Command: ${esc(d.unit.name)} · ${d.headcount.toLocaleString()} staff` : `Your Department · ${d.headcount} staff`, `
    ${d.unit?.within ? `<p class="fine">🧭 Part of ${esc(d.unit.within)}</p>` : ''}
    ${meter(d.productivity, { label: '⚙️ Productivity' })}
    ${mode.fixedQuality === null ? meter(d.morale, { label: '🙂 Team morale' }) : '<p class="fine">Contractor quality is fixed by the vendor — no morale to manage.</p>'}
    ${meter(d.unionRisk, { label: d.unionized ? '✊ Union pressure' : '✊ Unionization risk', tone: d.unionRisk > 70 ? 'bad' : d.unionRisk > 40 ? 'mid' : 'good' })}
    ${r ? kv([['Budget', money(r.budget)], ['Spent', `<span class="${r.spent > r.budget ? 'neg' : 'pos'}">${money(r.spent)}</span>`], ['Overhead', `${r.overheadPct}%`]]) : '<p class="fine">Results arrive at year end.</p>'}
    <h4 class="sub">Delegation ${delegable ? '' : '— team too small, you do it all'}</h4>
    <div class="toggle-row">${Object.entries(DUTIES).map(([id, duty]) => button(`${duty.icon} ${duty.label}: ${d.delegation[id] && delegable ? 'Delegated' : 'You'}`, 'career.toggleDelegation', { arg: id, disabled: !delegable, variant: d.delegation[id] && delegable ? 'small on' : 'small', hint: d.delegation[id] && delegable ? `+${Math.round(duty.overhead * 100)}% overhead` : 'Load + stress' })).join('')}</div>
    <h4 class="sub">Workforce model</h4>
    <div class="toggle-row">${Object.entries(WORKFORCE_MODES).map(([id, m]) => button(`${m.icon} ${m.label}`, 'career.setWorkforce', { arg: id, disabled: !canRestructure || d.workforce === id, variant: d.workforce === id ? 'small on' : 'small', hint: `×${m.costMult.toFixed(2)} cost` })).join('')}</div>
    <p class="fine">${esc(mode.desc)}</p>
    <div class="row-end">${button('🎳 Team offsite', 'career.teamBuilding', { variant: 'small', hint: '+Morale' })}</div>`, { icon: '🏢', accent: 'yellow' });
}

/**
 * The top of the Career tab: your job in two lines, the meters, the year's moves and the shortcuts
 * people reach for most (another job, a transfer, quitting). One tap each, no scrolling to find them;
 * the badge, the pay sum and the fine print are on the This Job screen (jobDetailsCard).
 */
function jobDesk(state) {
  const job = state.career.job;
  const profession = getProfession(job.professionId);
  const status = promotionStatus(state);
  const lateral = lateralLevel(profession, job.employer.size, job.levelId);
  const relocatable = job.remote || job.sector === 'federal' || TRANSFER_SIZES.includes(job.employer.size);
  const nextHint = status.eligible
    ? `🌟 Eligible for ${status.options.map((o) => `${esc(o.title)}${gradeNote(job, o.grade, { levelId: o.id, title: o.title, track: o.track })}`).join(' or ')} — reviews trigger at 75%+ performance`
    : `🪜 Next: ${esc(status.reason)}`;
  const trainee = traineeProgram(job);
  const flag = trainee ? ` · <span class="warn-text">${esc(trainee.label)}</span>` : job.probationLeft > 0 ? ` · <span class="warn-text">probation ${job.probationLeft} yr</span>` : '';
  const regions = relocatable && !profession.dutyStation ? regionsHere(state).filter((r) => r.id !== state.character.regionId) : [];
  const applied = state.yearly['career.apply'] ?? 0;
  return card('', `
    <h3 class="desk-title"><span aria-hidden="true">${profession.icon}</span> ${esc(job.title)}</h3>
    <p class="desk-line">${esc(employerLabel(job))} · <b>${money(job.salary)}</b>/yr · ${ratingLabel(job.performance)}${job.warnings ? ` · <span class="neg">${job.warnings} warning${job.warnings > 1 ? 's' : ''}</span>` : ''}${flag}</p>
    <div class="meters-3 desk-meters">
      ${meter(job.performance, { label: '📈 Work' })}
      ${meter(job.boss, { label: '🤝 Boss' })}
      ${meter(job.coworkers, { label: '👥 Team' })}
    </div>
    <p class="promo ${status.eligible ? 'ready' : ''}">${nextHint}</p>
    <div class="action-grid desk-actions">${WORKPLACE_ACTIONS.map((a) => button(`${a.icon} ${a.label}`, `career.${a.id}`, { variant: 'small', title: a.id === 'askRaise' ? (onBands(job) ? 'Out-of-cycle raise up your band' : 'Quality Step Increase') : a.desc })).join('')}
      ${lateral ? button(`🔀 Move to ${esc(lateral.title)}`, 'career.switchTrack', { variant: 'small', title: `${TRACK_LABEL[lateral.track]} track` }) : ''}
      ${crossings(state).map((c) => button(esc(c.label), 'civilianStaff.cross', { arg: c.to, variant: 'small', title: c.hint, disabled: Boolean(c.disabled) })).join('')}
    </div>
    ${summerPanel(state, job)}
    <div class="toggle-row desk-moves">
      ${button('📰 Find another job', 'ui.sub', { arg: subArg('career', 'board'), variant: 'small', title: `Applications this year: ${applied}/${APPLICATIONS_PER_YEAR}` })}
      ${regions.length ? `<span class="transfer" data-collect-root><select data-part="region" aria-label="Transfer to">${regions.map((r) => `<option value="${r.id}">${r.icon} ${esc(r.name)}</option>`).join('')}</select>${button('📍 Transfer', 'career.transfer', { variant: 'small', collect: true })}</span>` : relocatable && !profession.dutyStation ? button('📍 Request transfer', 'career.transfer', { variant: 'small', collect: true }) : ''}
      ${button('🚪 Quit', 'career.quit', { variant: 'danger small' })}
    </div>`, { accent: 'cyan', className: 'job-desk' });
}

/** The job in full: badge, employer, pay rows, status, the sector's own rows (on the This Job screen). */
function jobDetailsCard(state) {
  const job = state.career.job;
  if (!job) return '';
  const profession = getProfession(job.professionId);
  const status = promotionStatus(state);
  const size = job.employer.size;
  const trainee = traineeProgram(job);
  return card('Job Details', `
    <div class="job-head">
      <div style="display:flex;gap:.6rem;align-items:center"><div style="flex:1;min-width:0">${rankBadge(payGradeShort(job, state.character.countryId), job.title, (job.grade - 1) / 9, { icon: profession.icon, insignia: jobInsignia(job, profession, insigniaCountry(state, profession)) ?? '' })}</div>${breastBadgeFigure(job, profession, insigniaCountry(state, profession))}</div>${rollCall(state, job)}${agencyPanel(state, job)}
      <div class="job-meta">
        <p>${chip(esc(employerLabel(job)))} ${chip(EMPLOYER_SIZES[size].label + ' employer')} ${chip(TRACK_LABEL[job.track], job.track === 'mgmt' ? 'cyan' : job.track === 'ic' ? 'green' : '')} ${chip(job.employer.national || orgOf(state, job.employer)?.national ? '🏛️ National public service' : SECTOR_LABEL[job.sector])}${job.informal ? ` ${chip('🤝 Informal: cash pay, no contract', 'warn')}` : ''} ${job.posting ? chip(`🛂 ${esc(job.posting.city)} — immunity`, 'honor') : ''}${job.cleared ? chip(`🔐 Cleared program · +${Math.round(clearedPremium(job) * 100)}% pay`, 'honor') : job.clearance ? chip(`🔐 ${job.clearance}`) : ''}</p>
        ${kv([
          ['Salary', `<b>${money(job.salary)}</b>/yr${periodDollars(state, job.salary) != null ? ` <small class="muted">(about ${money(periodDollars(state, job.salary))} in ${yearNow(state)} money)</small>` : ''}`],
          ['Rating', ratingLabel(job.performance)],
          payRow(job, state.character.countryId),
          ['In level', `${job.yearsInLevel} yr`],
          ['Seniority', `${job.yearsAtEmployer} yr`],
          ['Your week', `${weekHours(state, job)} hours${saturdayWork(state) ? ' (Saturdays too)' : ''} · ${paidHolidays(state) ? `${paidHolidays(state)} days' paid holiday` : 'no paid holiday'}`],
          trainee ? ['Training', `<span class="warn-text">${esc(trainee.label)}</span>`] : job.probationLeft > 0 ? ['Status', `<span class="warn-text">Probation · ${job.probationLeft} yr left</span>`] : isTenured(job) ? ['Status', '🎓 Tenured'] : null,
          job.warnings ? ['Warnings', `<span class="neg">${job.warnings}</span>`] : null,
          job.passovers ? ['Passed over', `<span class="neg">${job.passovers}/3</span>${job.plateauUntil ? ` · plateau lifts at ${job.plateauUntil}` : ''}`] : null,
          job.nextInLine && status.all?.some((l) => l.id === job.nextInLine.levelId) ? ['Promotion list', `🥇 First in line for ${esc(status.all.find((l) => l.id === job.nextInLine.levelId).title)}`] : null,
          ...transportRows(state, job, profession),
          ...medicineRows(state, job),
          ...teachingRows(state, job),
          ['Training budget', `${money(job.employer.budget.left)} of ${money(job.employer.budget.annual)}`],
          ['Applications this year', `${state.yearly['career.apply'] ?? 0}/${APPLICATIONS_PER_YEAR}`],
        ])}
      </div>
    </div>
    ${transferAbroadRow(state, job)}`, { icon: '🪪', fold: false });
}

/** The law on civilian staff in a sworn service (their own row on the Career tab). */
function civilLawFold(state, job) {
  if (!civilianSide(job)) return '';
  return disclosure('job.civilLaw', '⚖️ The law on civilian staff', `<ul class="history">${civilianLaws(state).filter((l) => l.side.includes(civilianSide(job))).map((l) => `<li>${l.icon} <b>${esc(l.name)}</b>: <span class="${l.on ? '' : 'neg'}">${l.on ? 'in force' : 'not law here'}</span>. ${esc(l.effect)}</li>`).join('')}</ul>${job.protectedPay ? `<p class="fine">🛡️ Your old pay is protected until age ${job.protectedPay.until}.</p>` : ''}<p class="fine">A bill in the legislature can change any of these.</p>`);
}

/** What the next promotion needs, and the ladder above and around you. */
function ladderFold(state, job) {
  const profession = getProfession(job.professionId);
  const size = job.employer.size;
  const status = promotionStatus(state);
  const needs = status.all?.map((l) => ({ l, c: levelCheck(state, l) })).filter((x) => x.c.clearanceNeeded);
  return disclosure('job.ladder', '🪜 Career ladder', `${promotionChecklist(state, job, status, profession, size)}
    ${needs?.length ? `<p class="fine">🔐 Promotion to ${esc(needs[0].l.title)} triggers a ${esc(needs[0].c.clearanceNeeded)} clearance investigation.</p>` : ''}
    ${progression(state, job, profession, size)}`);
}

/** The pay sum, benefits and the powers that come with the post. */
function payFold(state, job) {
  const b = job.employer.benefits;
  return disclosure('job.pay', '💵 Pay, benefits & powers', `${payBreakdown(job, state.character.countryId)}
      <div class="benefits">${benefitsSummary(b).map((x) => chip(esc(x))).join(' ')}${b.pension ? ` ${chip(`🏦 ${PENSION_PLANS[b.pension].short}`, 'green')}` : ''}</div>
      ${job.abilities.length ? `<div class="abilities">${job.abilities.map((a) => chip(`${ABILITIES[a].icon} ${ABILITIES[a].label}`)).join(' ')}</div>` : ''}`);
}

const SELECTION_LABEL = { appointed: 'appointed', elected: 'elected', board: 'hired by the board', internal: 'promoted from within', hired: 'external hire', owner: 'owner', outside: 'chosen by the members' };

/** Who you work for and with: organization, department, chain of command, coworkers and reports. */
function organizationCard(state, job) {
  const c = chainOfCommand(state, job, { generate: false });
  if (!c) return '';
  const who = (p, extra = '') => (p ? `<b>${esc(p.name)}</b> <small class="muted">${esc(p.title)}${p.body ? '' : `${p.selection && p.selection !== 'internal' ? ` · ${SELECTION_LABEL[p.selection] ?? p.selection}` : ''}`}${extra}</small>` : '—');
  const people = (list) => list.map((p) => `<li>${esc(p.name)} <small class="muted">${esc(p.title)} · ${p.years} yr</small></li>`).join('');
  const lead = c.leads === 'org' ? `<p>${chip(`👑 You run ${esc(c.org.name)}`, 'honor')} ${job.headOf.appointedBy ? chip(`Serves at the pleasure of ${esc(job.headOf.appointedBy)}`, job.headOf.selection === 'appointed' ? 'warn' : '') : ''}</p>`
    : c.leads === 'dept' ? `<p>${chip(`🏢 You head ${esc(c.dept.name)}`, 'honor')} ${job.headOf.selection === 'appointed' && job.headOf.appointedBy ? chip(`Appointed by ${esc(job.headOf.appointedBy)}`, 'warn') : ''}</p>` : '';
  return card('Organization', `${lead}${kv([
    ['Employer', `<b>${esc(c.org.name)}</b>${c.org.name !== job.employer.name ? ` <small class="muted">${esc(job.employer.name)}</small>` : ''}${servedPopulation(c.org) ? ` <small class="muted">· serves ${servedPopulation(c.org).toLocaleString()} residents</small>` : ''}`],
    c.org.body || orgType(c.org.typeId)?.body ? ['Part of', `${esc(BODIES[c.org.body ?? orgType(c.org.typeId).body]?.name ?? '')} <small class="muted">· led by ${esc(BODIES[c.org.body ?? orgType(c.org.typeId).body]?.head ?? '')}</small>`] : null,
    c.org.authority ? ['Governed by', esc(c.org.authority)] : null,
    ((a) => (a ? ['Assigned to', esc(a)] : null))(assignmentFor(job, getProfession(job.professionId))),
    job.department?.unit ? ['Your command', `${esc(job.department.unit.name)}${job.department.unit.within ? ` <small class="muted">· ${esc(job.department.unit.within)}</small>` : ''}`] : null,
    ['Department', `${esc(c.dept.name)}${c.division ? ` · ${esc(c.division)}` : ''} <small class="muted">~${c.dept.headcount.toLocaleString()} staff${c.dept.lastYear ? ` · last year +${c.dept.lastYear.hired} hired, −${c.dept.lastYear.left} left` : ''}</small>`],
    ['Ranks here', `${chip(EMPLOYER_SIZES[job.employer.size]?.label ?? job.employer.size)} <small class="muted">${ladderFor(getProfession(job.professionId), job.employer.size).map((l) => ((t) => (l.id === job.levelId ? `<b>${esc(t)}</b>` : esc(t)))(job.titleMap?.[l.id] ?? l.title)).join(' › ')}</small>`],
        [c.leads ? 'You answer to' : 'Supervisor', who(c.supervisor, c.supervisor && !c.supervisor.body ? ` · gets along with you: ${job.boss}%` : '')],
    c.manager ? ['Manager', who(c.manager)] : null,
    c.deptHead ? ['Department head', who(c.deptHead)] : null,
    c.orgHead ? ['Leadership', who(c.orgHead)] : null,
  ])}
  ${c.coworkers.length ? disclosure('org.coworkers', '👥 Coworkers at your level', `<ul class="mini-list">${people(c.coworkers)}</ul>`, { count: c.coworkers.length }) : ''}
  ${c.reports.length ? reportsPanel(state, job, c.reports) : ''}
  ${disclosure('org.chart', '🗂️ Organisation chart', orgTree(workplaceChart(state, job), { badge: (n) => (n.levelId ? jobInsignia({ ...job, levelId: n.levelId }, getProfession(job.professionId), insigniaCountry(state, getProfession(job.professionId))) ?? '' : '') }))}
  ${openingsLine(job)}
  ${internalMovesRow(state)}`, { icon: '🏢' });
}

/** Your named reports, with what a supervisor can do about each. */
function reportsPanel(state, job, reports) {
  const used = state.yearly['orgs.supervise'] ?? 0;
  const left = SUPERVISION_PER_YEAR - used;
  const fire = canTerminate(job);
  const rows = reports.map((p) => `<li class="report-row"><div><b>${esc(p.name)}</b> <small class="muted">${esc(p.title)} · ${p.years} yr · rated ${ratingLabel(p.performance)} · likes you ${p.rel}%${p.discipline ? ` · ${p.discipline} write-up${p.discipline > 1 ? 's' : ''}` : ''}</small></div>
    <div class="toggle-row">${[
      ['🏅', 'Commend', 'orgs.commend'],
      ['📝', 'Write up', 'orgs.discipline'],
      ['⬆️', 'Recommend for promotion', 'orgs.recommend'],
      ['🔀', 'Approve transfer', 'orgs.transferOut'],
      ['🚪', fire ? 'Terminate' : 'Recommend termination', 'orgs.terminate'],
    ].map(([icon, label, action]) => button(`${icon} ${label}`, action, { arg: p.id, variant: action === 'orgs.terminate' ? 'tiny danger' : 'tiny', disabled: left <= 0 })).join('')}</div></li>`).join('');
  return `<p class="fine">🧑‍💼 Your direct reports${job.department ? ` (${job.department.headcount} staff in all)` : ''} — ${left > 0 ? `${left} management action${left > 1 ? 's' : ''} left this year` : 'no management time left this year'}${fire ? '' : ' · firing needs your manager\'s sign-off'}</p><ul class="history">${rows}</ul>`;
}

/** Executive openings at other organizations, and how you stack up. */
function executiveSearchCard(state) {
  const search = state.career.execSearch;
  if (!search?.listings?.length || state.character.age < 30) return '';
  const r = executiveRecord(state);
  const used = state.yearly['orgs.applyExec'] ?? 0;
  const rows = search.listings.map((l) => {
    const e = executiveEligibility(state, l);
    const odds = e.ok ? Math.round(executiveOdds(state, l) * 100) : 0;
    return `<li class="job-row ${e.ok ? '' : 'locked'}"><span class="job-icon" aria-hidden="true">👔</span>
      <div class="job-info"><b>${esc(l.title)}</b> <small class="muted">${esc(l.orgName)}${l.deptName ? ` · ${esc(l.deptName)}` : ''}</small><small>${l.selection === 'appointed' ? `Appointed by ${esc(l.appointedBy)}` : l.selection === 'board' ? 'Chosen by the board' : 'Executive search'} · ${l.deptId ? `6+ yrs in ${esc(l.occupations.map((o) => getProfession(o)?.name ?? o).join(' / '))}` : '15+ yrs, graduate degree (MBA) or senior-executive record'}</small>
        ${l.salary ? `<small>💵 ${esc(yearlyPay(state, l.salary))}</small>` : ''}
        ${e.ok ? `<small class="req">≈${odds}% chance the search committee picks you</small>` : ''}</div>
      ${button(e.ok ? 'Apply' : '🔒', 'orgs.applyExec', { arg: l.id, variant: 'small', disabled: !e.ok || used >= EXEC_APPLICATIONS, title: e.reason ?? '' })}
      ${e.ok ? '' : `<span class="why">${esc(e.reason)}</span>`}</li>`;
  }).join('');
  return card('Executive Search', `<p class="muted">Leadership posts open at other organizations this year. Your record: ${r.years} yrs of work · peak grade G${r.peakGrade}${r.headed ? ' · has led a department or organization' : ''}${r.ownerYears ? ` · ran a business ${r.ownerYears} yrs` : ''}${r.mba ? ' · MBA' : r.graduate ? ' · graduate degree' : ''}. ${EXEC_APPLICATIONS - used} application${EXEC_APPLICATIONS - used === 1 ? '' : 's'} left this year.</p><ul class="job-board">${rows}</ul>`, { icon: '👔' });
}

/** Posts one rung up this year: open, or who holds them. */
function openingsLine(job) {
  const o = Object.entries(job.openings ?? {});
  if (!o.length) return '';
  const profession = getProfession(job.professionId);
  return `<p class="fine">🪑 Above you: ${o.map(([id, v]) => `${esc(profession.levels.find((l) => l.id === id)?.title ?? id)} — ${v === 'open' ? '<b class="pos">opening this year</b>' : v === 'filled' ? 'no opening this year' : `held by ${esc(v)}`}`).join(' · ')}</p>`;
}

/** Other occupations in the same organization (keep your seniority). */
function internalMovesRow(state) {
  const moves = internalMoves(state);
  if (!moves.length) return '';
  return `<p class="fine">🔀 Move to another occupation here (keeps your seniority):</p><div class="toggle-row">${moves.map((m) => button(`${m.profession.icon} ${esc(m.profession.name)}`, 'orgs.internalMove', { arg: m.profession.id, variant: 'tiny', disabled: !m.check.ok, title: m.check.ok ? (m.dept?.name ?? '') : m.check.reason })).join('')}</div>`;
}

/** Former employers you could go back to. */
function formerEmployersCard(state) {
  const list = formerEmployers(state);
  if (!list.length) return '';
  const gap = workforceGap(state);
  const rows = list.map((e) => {
    const check = rehireCheck(state, e);
    return `<li class="job-row ${check.ok ? '' : 'locked'}"><div class="job-info"><b>${esc(e.employerName)}</b> <small class="muted">${esc(e.orgName ?? '')}</small><small>${esc(e.title)} · left ${e.yearsAgo} yr ago · ${e.standing === 'good' ? '✅ eligible for rehire' : e.standing === 'ineligible' ? '⛔ not eligible for rehire' : '➖ neutral reference'}</small></div>
      ${button(check.ok ? '🔁 Ask to return' : '🔒', 'orgs.rehire', { arg: e.orgId, variant: 'small', disabled: !check.ok, title: check.reason ?? '' })}</li>`;
  }).join('');
  return card('Former Employers', `${gap > 1 ? `<p class="fine">⏳ ${gap} years out of the workforce — employers will ask about the gap.</p>` : ''}<ul class="job-board">${rows}</ul>`, { icon: '🔁' });
}

/** Your odds of an offer with a decent interview (the interview itself can move it either way). */
export function jobOdds(state, p, check = applicationEligibility(state, p.id)) {
  if (!check.ok || !check.level) return null;
  return hireChance(state, p, check.level, 0.6, 1);
}
const oddsChip = (o) => (o == null ? '' : chip(`${o >= 0.6 ? '🟢' : o >= 0.35 ? '🟡' : '🔴'} ≈${Math.round(o * 100)}% offer`, o >= 0.6 ? 'good' : o >= 0.35 ? '' : 'warn'));

/** Your agency in a city of many: what it is, a federal loan, and the other agencies you could move to. */
function agencyPanel(state, job) {
  const a = agencyById(job?.employer?.agencyId);
  if (!a) return '';
  const others = lateralOptions(state);
  const used = Boolean(state.yearly['cityAgency.transfer']);
  const y = yearNow(state);
  return `<div class="fine" style="margin:.3rem 0">${a.note ? `🏛️ ${esc(a.note)}` : ''}${job.taskForce ? ` <b>On loan to the ${esc(job.taskForce.name)}</b> until age ${job.taskForce.until}.` : ''}${job.lateralFrom ? ` <span class="muted">(Came over from the ${esc(job.lateralFrom)}.)</span>` : ''}</div>${others.length ? disclosure('career.laterals', `🔀 Other agencies in the city (${others.length})`, `<div class="toggle-row">${others.map((o) => button(`🔀 ${o.abbr}`, 'cityAgency.transfer', { arg: o.id, variant: 'tiny', disabled: used, title: agencyName(o, y), hint: o.pay > 1 ? 'Pays more' : '' })).join('')}</div><p class="fine">A lateral transfer: one application a year, judged on your record. A working rank carries over; above sergeant you start again as a sergeant. The new agency's patch, ranks and pay.</p>`) : ''}`;
}

/** A city with several agencies for this career (New York, Washington): apply to the one you want. */
function agencyButtons(state, p, check) {
  if (!check.ok) return '';
  const list = cityAgencies(state.character.regionId, p.template ?? p.id, yearNow(state));
  if (list.length < 2) return '';
  const y = yearNow(state);
  return `<div class="toggle-row">${list.map((a) => button(`Apply: ${a.abbr}`, 'career.apply', { arg: `${p.id}@${a.id}`, variant: 'small', title: agencyName(a, y) })).join('')}</div>`;
}

/** A small mark on a job that wears a uniform, and one that also carries a badge (police, fire, ambulance). */
const BADGED = /^(police|sheriff|statePolice|transitPolice|airportPolice|universityPolice|federalPolice|gendarmerie|corrections|jail|federalPrisons|borderPatrol|gameWarden|fire|stateFire|airportFire|ems|fbi|usms|usss|dea|atf|customs|probation)$/;
function uniformChip(p) {
  const key = p.template ?? p.id;
  const kind = uniformKindOf(key);
  if (kind === 'civil' && !BADGED.test(key)) return '';
  return ` <small class="uniform-chip" title="${BADGED.test(key) ? 'Wears a uniform and carries a badge' : 'Wears a uniform'}">${BADGED.test(key) ? '🛡️ badge' : '🧥 uniform'}</small>`;
}

function jobRow(state, p, extra = false) {
  const check = applicationEligibility(state, p.id);
  const odds = jobOdds(state, p, check);
  const top = p.levels.reduce((a, l) => (l.grade > a.grade ? l : a));
  return `<li class="job-row ${check.ok ? '' : 'locked'}"${extra ? ' data-extra hidden' : ''}>
      <span class="job-icon" aria-hidden="true">${p.icon}</span>
      <div class="job-info"><span class="job-title"><b>${esc(p.name)}</b> <small class="muted">· ${SECTOR_LABEL[p.sector]}</small>${uniformChip(p)}</span><small>${esc(periodTitle(p.levels[0].title, undefined, p.id))}${gradeNote(p, p.levels[0].grade, { levelId: p.levels[0].id, title: p.levels[0].title, track: p.levels[0].track })} → ${esc(periodTitle(top.title, undefined, p.id))}${gradeNote(p, top.grade, { levelId: top.id, title: top.title, track: top.track })} · ${p.levels.length} levels${p.exam ? ' · civil-service exam' : ''}${p.dutyStation ? ' · rural duty station + housing' : ''}</small>
        ${check.ok && (check.commute || check.note) ? `<small class="req">${check.commute ? `🚗 Commute to ${esc(check.commute.to)} · ${check.commute.minutes} min each way` : `📍 ${esc(check.note)}`}</small>` : ''}
        ${check.ok ? `<small class="req">${oddsChip(odds)} Entry: ${esc(periodTitle(check.level.title, undefined, p.id))}${gradeNote(p, check.level.grade, { levelId: check.level.id, title: check.level.title, track: check.level.track })}${state.military.history.length || state.military.service ? ((note) => (note ? ` · 🎖️ ${esc(note)}` : ''))(veteranPlacementNote(state, p, p.sector === 'federal' ? 'large' : 'small')) : ''}</small>` : ''}</div>
      ${agencyButtons(state, p, check) || button(check.ok ? 'Apply' : '🔒', 'career.apply', { arg: p.id, disabled: !check.ok, variant: 'small', title: check.reason ?? '' })}
      ${check.ok ? '' : `<span class="why">${esc(check.reason)}${(() => { const c = lockingCredential(state, p); return c ? ` ${button('🪪 Get it', 'ui.go', { arg: `licenses|licFocus=${c}`, variant: 'tiny ghost' })}` : ''; })()}</span>`}
    </li>`;
}

/** What a job pays to start, priced here and now at a mid-sized employer (an estimate: the real offer names the employer). */
function startingPay(state, p, level) {
  try { return previewPay(state, { professionId: p.id, levelId: level.id, employer: { size: 'medium' } }); } catch { return null; }
}

/** The job board's compact row: "Entry title (Job) · pay". Tapping it opens the job's own screen, with Apply. */
function jobPickRow(state, p, extra, tab) {
  const check = applicationEligibility(state, p.id);
  const level = check.ok && check.level ? check.level : p.levels[0];
  const title = periodTitle(level.title, undefined, p.id);
  const pay = startingPay(state, p, level);
  const field = p.name.replace(/ \((.+)\)$/, ' · $1');
  const label = title.toLowerCase() === p.name.toLowerCase() ? p.name : title.includes('(') ? `${title} · ${field}` : `${title} (${field})`;
  return `<li class="job-row job-pick ${check.ok ? '' : 'locked'}"${extra ? ' data-extra hidden' : ''}><button class="job-pick-btn" data-action="ui.sub" data-arg="${esc(subArg(tab, 'board', p.id))}"><span class="job-icon" aria-hidden="true">${p.icon}</span><span class="job-pick-text"><b>${esc(label)}</b>${pay ? ` <small class="muted">· ${money(pay)}/yr</small>` : ''}${check.ok ? '' : ' <small aria-label="Not open to you yet">🔒</small>'}</span><span class="menu-chev" aria-hidden="true">›</span></button></li>`;
}

/** One job's own screen (from the job board): what it is, its ladder, and Apply. */
export function jobDetail(state, pid) {
  let p = null;
  try { p = getProfession(pid); } catch { p = null; }
  if (!p) return null;
  const check = applicationEligibility(state, p.id);
  const level = check.ok && check.level ? check.level : p.levels[0];
  const pay = startingPay(state, p, level);
  const rungs = p.levels.map((l) => `<li>${esc(periodTitle(l.title, undefined, p.id))}${gradeNote(p, l.grade, { levelId: l.id, title: l.title, track: l.track })}</li>`).join('');
  return {
    icon: p.icon,
    title: p.name,
    html: `<section class="card"><div class="card-body">${pay ? `<p>💵 Starts at about <b>${money(pay)}</b>/yr as ${esc(periodTitle(level.title, undefined, p.id))} <small class="muted">(a mid-sized employer here; the offer names the real one)</small></p>` : ''}<ul class="job-board">${jobRow(state, p)}</ul><h4 class="sub">🪜 The ladder</h4><ol class="plain-list">${rungs}</ol></div></section>`,
  };
}

/**
 * A best bet is a step a person like you would really take: not a mill hand's rung for an airline
 * captain. Employed (or lately so), a job that starts far below the grade you've reached isn't
 * suggested (it is still on the board).
 */
export function plausibleBet(state, level) {
  const reached = state.career.job?.grade ?? state.career.history?.at(-1)?.peakGrade ?? 0;
  if (!level || reached < 4) return true;
  return level.grade >= Math.floor(reached / 2);
}

/** Pay ceiling of a career: its top grade. */
const topGrade = (p) => p.levels.reduce((a, l) => Math.max(a, l.grade), 0);
const SORTS = { pay: ['💰 Top pay', (a, b) => topGrade(b) - topGrade(a)], entry: ['🚪 Entry level', (a, b) => a.levels[0].grade - b.levels[0].grade], name: ['🔤 A–Z', (a, b) => a.name.localeCompare(b.name)] };
const PAGE = 12;

/**
 * The job board: search as you type, sort, field filter chips, and — for
 * "Open to me" — collapsible groups by field so the list never runs on forever.
 */
/** Direct entry: competitive exams that start graduates above the bottom rung (India's IPS, UK Direct Entry Inspector). */
export function directEntryCard(state) {
  const routes = Object.entries(DIRECT_ENTRY[state.character.countryId ?? 'US'] ?? {}).flatMap(([pid, list]) => list.map((r) => [pid, r])).filter(([, r]) => directEntryInEra(state, r.id));
  if (!routes.length) return '';
  const rows = routes.map(([pid, r]) => {
    const p = getProfession(pid);
    const d = directEntryEligibility(state, pid, r.id);
    const lvl = p?.levels.find((l) => l.id === r.levelId);
    return `<li class="job-row ${d.ok ? '' : 'locked'}"><span class="job-icon" aria-hidden="true">${p?.icon ?? '🚀'}</span><div class="job-info"><b>${esc(r.name)}</b><small>${esc(p?.name ?? pid)} · start as ${esc(lvl?.title ?? r.levelId)} ${p && lvl ? gradeNote(p, lvl.grade, { levelId: lvl.id, title: lvl.title, track: lvl.track }) : ''}${r.school ? ` · ${esc(r.school)}` : ''}${r.attempts ? ` · ${r.attempts} attempts` : ''}</small></div>
      ${button(d.ok ? `Sit the exam (≈${Math.round(d.odds * 100)}%)` : '🔒', 'directEntry.apply', { arg: `${pid}|${r.id}`, variant: 'small', disabled: !d.ok, title: d.reason ?? '' })}${d.ok ? '' : `<span class="why">${esc(d.reason)}</span>`}</li>`;
  }).join('');
  return card('Direct Entry', `<p class="fine">Competitive exams that start graduates above the bottom rung, on an accelerated promotion track.</p><ul class="job-board">${rows}</ul>`, { icon: '🚀' });
}

/**
 * Government work: city, state and national services and the international organisations. Their
 * openings are on the Public Service tab; teaching and the universities stay on the Career board too.
 */
const ALSO_CAREER = new Set(['education', 'communityCollege', 'university', 'nationalLab', 'maritimeFaculty', 'universityPolice']);
export const isPublicProfession = (p) => Boolean(p && (p.intl || ['municipal', 'state', 'federal'].includes(p.sector)));
const onBoard = (scope) => (p) => (scope === 'public' ? isPublicProfession(p) : !isPublicProfession(p) || ALSO_CAREER.has(p.id));

/** The job board: `scope` 'career' (private work, plus teaching) or 'public' (government and international). */
export function jobBoard(state, ui = {}, scope = 'career', { pick = null } = {}) {
  // `pick`: the tab whose menu list opens a job (compact rows); otherwise the full rows.
  const row = (p, extra = false) => (pick ? jobPickRow(state, p, extra, pick) : jobRow(state, p, extra));
  const field = ui.jobField ?? 'open';
  const sort = SORTS[ui.jobSort] ? ui.jobSort : 'pay';
  const limit = Number(ui.jobLimit) || PAGE;
  const local = professionsFor(state).filter(onBoard(scope));
  const open = local.filter((p) => applicationEligibility(state, p.id).ok);
  // Open and All as chips; the fields in a picker, under the kinds of work they belong to.
  const localIds = new Set(local.map((p) => p.id));
  const inField = (id) => fieldIdsFor(state, id).filter((pid) => localIds.has(pid));
  const fieldPicker = `<label class="sel job-field"><span>Field</span><select id="job-field" aria-label="Job field"><option value=""${['open', 'all'].includes(field) ? ' selected' : ''}>— Pick a field —</option>${FIELD_GROUPS.map(([label, ids]) => {
    const opts = ids.filter((id) => JOB_FIELDS[id] && inField(id).length).map((id) => `<option value="${id}"${id === field ? ' selected' : ''}>${JOB_FIELDS[id].icon} ${esc(JOB_FIELDS[id].label)} (${inField(id).length})</option>`).join('');
    return opts ? `<optgroup label="${esc(label)}">${opts}</optgroup>` : '';
  }).join('')}</select></label>`;
  const chips = [['open', `✅ Open to me (${open.length})`], ['all', `📋 All (${local.length})`]]
    .map(([id, label]) => button(label, 'ui.jobField', { arg: id, variant: id === field ? 'tiny on' : 'tiny' })).join('') + fieldPicker;
  const sorts = Object.entries(SORTS).map(([id, [label]]) => button(label, 'ui.set', { arg: `jobSort=${id}`, variant: id === sort ? 'tiny on' : 'tiny' })).join('');
  const tools = `<div class="job-tools"><input type="search" id="job-search" placeholder="Search jobs…" aria-label="Search jobs" autocomplete="off"><div class="toggle-row" role="group" aria-label="Sort jobs">${sorts}</div></div>`;
  const where = remoteness(state);
  const city = where ? nearestCity(state) : null;
  const ruralNote = where ? `<p class="fine">🌾 ${esc(cityName(state.character.regionId))} is ${where === 'remote' ? 'a remote rural area' : 'a small town'}: fewer employers, and the list of who's hiring changes every year. ${city ? `Jobs marked 🚗 mean commuting to ${esc(city.name)} (${city.minutes} minutes each way).` : 'There\'s no city within a daily drive: most city careers mean moving.'}</p>` : '';
  // Best bets: the open jobs you're most likely to land, weighted toward the better-paid.
  const bets = open.map((p) => { const c = applicationEligibility(state, p.id); return { p, c, o: jobOdds(state, p, c) ?? 0 }; })
    .filter((x) => plausibleBet(state, x.c.level))
    .sort((a, b) => b.o * (b.c.level?.grade ?? 1) - a.o * (a.c.level?.grade ?? 1)).slice(0, 4);
  const best = bets.length ? `<h4 class="sub">⭐ Best bets for you</h4><ul class="job-board">${bets.map((x) => row(x.p)).join('')}</ul><p class="fine">Odds assume a decent interview; your answers move them either way. A slack job market, a gap in your work history and your record all count.</p>` : '';
  const gov = scope === 'career' && state.character.age >= 16 ? professionsFor(state).filter((p) => isPublicProfession(p) && !ALSO_CAREER.has(p.id)) : [];
  const govOpen = gov.filter((p) => applicationEligibility(state, p.id).ok).length;
  const govNote = gov.length ? `<p class="fine">🏛️ Government jobs (${govOpen} open to you of ${gov.length}): police, fire, the civil service, national agencies and international organisations are on the Public Service tab. ${button('🏛️ Public Service jobs', 'ui.tab', { arg: 'gov', variant: 'tiny' })}</p>` : '';
  // Search and filters first, then the best bets; the pointer to government work after them.
  const header = `${ruralNote}<div class="toggle-row chips-row" role="group" aria-label="Filter jobs by field">${chips}</div>${tools}${field === 'open' ? best : ''}${govNote}`;
  const sorted = (list) => [...list].sort(SORTS[sort][1]);
  if (field === 'open') {
    if (!open.length) return `${header}<ul class="job-board"><li class="empty">Nothing you can apply for right now — pick a field to see what each job requires.</li></ul>`;
    // Group open jobs by field; the first group starts expanded. A folded group's rows are drawn when it's
    // opened, or all at once while a search is typed (Renderer.applyJobFilter redraws for it).
    const searching = Boolean(String(ui.jobQuery ?? '').trim());
    const lazy = (fn) => (searching ? fn() : fn);
    const seen = new Set();
    const fieldOf = (id) => ({ id, f: JOB_FIELDS[id], jobs: sorted(open.filter((p) => (JOB_FIELDS[id].ids.includes(p.id) || fieldIdsFor(state, id).includes(p.id)) && !seen.has(p.id))) });
    let first = true;
    const html = FIELD_GROUPS.map(([label, ids]) => {
      const fields = ids.filter((id) => JOB_FIELDS[id]).map((id) => { const g = fieldOf(id); g.jobs.forEach((p) => seen.add(p.id)); return g; }).filter((g) => g.jobs.length);
      if (!fields.length) return '';
      return `<h4 class="sub">${esc(label)}</h4>${fields.map((g) => { const d = disclosure(`jobs.${g.id}`, `${g.f.icon} ${esc(g.f.label)}`, lazy(() => `<ul class="job-board">${g.jobs.map((p) => row(p)).join('')}</ul>`), { count: g.jobs.length, open: first }); first = false; return d; }).join('')}`;
    }).join('');
    const rest = sorted(open.filter((p) => !seen.has(p.id)));
    const other = rest.length ? disclosure('jobs.other', '🧩 Other', lazy(() => `<ul class="job-board">${rest.map((p) => row(p)).join('')}</ul>`), { count: rest.length }) : '';
    return `${header}<div class="job-groups">${html}${other}</div><p class="fine" id="job-count"></p>`;
  }
  const list = sorted(field === 'all' ? local : inField(field).map(getProfession));
  // Every row is in the page (so search finds them all); rows past the limit start hidden.
  const rows = list.map((p, i) => row(p, i >= limit)).join('');
  const more = list.length > limit ? `<div class="row-end" id="job-more">${button(`Show ${Math.min(PAGE, list.length - limit)} more (${list.length - limit} left)`, 'ui.set', { arg: `jobLimit=${limit + PAGE}`, variant: 'small ghost' })}</div>` : '';
  return `${header}<ul class="job-board">${rows}</ul>${more}<p class="fine" id="job-count"></p>`;
}

/** A civilian job held for you while on active duty (USERRA). */
function militaryLeaveCard(state) {
  const leave = state.career.leave;
  if (!leave) return '';
  const years = state.character.age - leave.startAge;
  const active = state.military.service?.component === 'active';
  return card('Military Leave (USERRA)', `<p>Your job as <b>${esc(leave.job.title)}</b> at <b>${esc(leave.job.employer.name)}</b> is protected while you serve: ${years} of ${USERRA_YEARS} years used. You'll come back with the seniority, steps and pension credit you would have earned.</p>
    <div class="toggle-row">${button('🏢 Return to work', 'career.returnFromLeave', { variant: 'small primary', disabled: active, hint: active ? 'After your active duty ends' : '' })}${button('🚪 Resign', 'career.resignFromLeave', { variant: 'small ghost' })}</div>`, { icon: '🛡️', accent: 'green' });
}

export function careerView(state, ui = {}) {
  const job = state.career.job;
  const posts = [state.business?.current, ...(state.business?.holdings ?? [])].filter((b) => b?.role === 'executive' && b.ownerPost);
  const postLines = posts.map((b) => {
    const P = POSTS[b.ownerPost.post];
    const last = b.board?.meetings?.at(-1);
    return `<p>${P.icon} <b>${esc(P.title)}</b> at <b>${esc(b.name)}</b> — ${perYear(b.ownerPost.salary)} · ${b.ownerPost.years} yr in the post${last ? ` · board: ${esc(last.verdict)}` : ''}</p>`;
  }).join('');
  const ownJob = posts.length ? card('Your Job: Your Own Company', `${postLines}<p class="fine">Set your focus and make the year's big moves from the Business tab.</p>`, { icon: '👔', accent: 'cyan' }) : '';
  // Out of work (and old enough), the board is the tab itself: no row to open first.
  const boardOnTop = foldsLive() && !job && state.character.age >= 16 && !state.legal.incarceration;
  const current = job
    ? jobDesk(state) + ownJob
    : ownJob || otherWorkCard(state) || (boardOnTop && !state.retirement.retired ? '' : card('Employment', empty(state.character.age < 16 ? state.character.age >= 12 ? 'Full jobs start at 16 — try a part-time job below.' : 'Too young to work. Enjoy being a kid!' : state.legal.incarceration ? 'You are incarcerated.' : state.retirement.retired ? 'You are retired. Applying for a job will un-retire you.' : 'You are unemployed. The Job Board below lists who is hiring.'), { icon: '💼' }));
  // Jobs and businesses you ran, one timeline.
  const stints = [
    ...state.career.history.map((h) => ({ kind: 'job', h, end: h.endAge })),
    ...(state.business?.history ?? []).map((b) => ({ kind: 'biz', b, end: b.endAge })),
  ].sort((a, b) => b.end - a.end);
  const bizLine = (b) => `<li>${BUSINESS_TYPES[b.typeId]?.icon ?? '🏪'} <b>${b.role === 'operator' ? 'Owner-operator' : b.role === 'executive' ? 'Owner-executive' : 'Owner'}</b> · ${esc(b.name)} <small>(age ${b.ownedFromAge ?? b.startAge}–${b.endAge}) — ${esc(b.outcome)}</small></li>`;
  const history = stints.length
    ? `<ul class="history">${stints.map((x) => (x.kind === 'biz' ? bizLine(x.b) : jobLine(x.h))).join('')}</ul>`
    : empty('No previous jobs.');
  const opens = (job ? null : professionsFor(state).filter(onBoard('career')).filter((p) => applicationEligibility(state, p.id).ok).length);
  const board = () => card('Job Board', jobBoard(state, ui, 'career', { pick: foldsLive() ? 'career' : null }), { icon: '📰', open: !job });
  const mins = job ? commuteOf(state, job) : 0;
  const commute = mins ? `<p class="fine">🚗 You commute <b>${mins} minutes</b> each way from ${esc(cityName(state.character.regionId))} to ${esc(job.employer.city)}: fuel, wear and long days. ${!state.era || yearNow(state) >= 1995 ? 'Working remotely (Job Market) ends it.' : ''}</p>` : '';
  const status = job ? promotionStatus(state) : null;
  // The top of the tab: your job's essentials. Everything else is a row that opens its own screen.
  const top = `${current}${commute}${militaryLeaveCard(state)}${boardOnTop ? card('Job Board', jobBoard(state, ui, 'career', { pick: 'career' }), { icon: '📰', fold: false }) : ''}`;
  const r = (html, extra = {}) => ({ html, ...extra });
  const yourJob = job ? [
    r(() => jobDetailsCard(state), { id: 'details' }),
    r(() => ladderFold(state, job), { id: 'ladder', title: 'Career ladder', sub: () => (status.eligible ? '🌟 Up for promotion' : status.reason ?? '') }),
    r(() => payFold(state, job), { id: 'pay', title: 'Pay, benefits & powers', sub: () => `${money(job.salary)}/yr${job.employer.benefits?.pension ? ` · ${PENSION_PLANS[job.employer.benefits.pension].short}` : ''}` }),
    r(() => unionFold(state, job), { id: 'union', title: 'Union', icon: '✊', sub: (h, info) => info.title }),
    r(() => civilLawFold(state, job), { id: 'civilLaw' }),
    r(() => managementConsole(job), { id: 'dept', sub: () => `${job.department.headcount.toLocaleString()} staff · productivity ${Math.round(job.department.productivity)}%` }),
    r(() => organizationCard(state, job), { id: 'org', sub: () => { const c = chainOfCommand(state, job, { generate: false }); return c ? `${c.dept.name}${c.supervisor ? ` · ${c.leads ? 'answer to' : 'boss'} ${c.supervisor.name}` : ''}` : ''; } }),
    ...engineParts(state).map((f) => r(f)),
    r(() => intlSection(state), { id: 'intl' }),
    r(() => (job.professionId === 'privateMilitary' ? contractMarketCard(state) : ''), { id: 'contracts' }),
    r(() => (['merchantMarine', 'maritimeFaculty'].includes(job.professionId) ? merchantReserveCard(state) : ''), { id: 'reserve' }),
  ] : [];
  const gettingOn = [workLifeCard, careerPlayCard, advancementCard, companyCard, ministryCard, boardroomCard, chiefCard, governorCard, postingsCard, commandCard, wearCard].map((f) => r(() => f(state)));
  const field = [medPracticeCard, vocationCard, caseFilesCard, lawPracticeCard, policeCard, fireCard, emsCard, principalCard, crewCard, caseBookCard, scenesCard, clinicalCard, sesCard, researchCard, labCard, scienceCard, publishingCard, emeritusCard, careerCredentialsSummary, unionCards, (st) => equipmentCard(st, 'job'), gearCard, shipCard, bureauCard, mediaCards, sportCard, proSportCard, (st) => (job && getProfession(job.professionId)?.intl ? intlOrgsCard(st) : ''), holySeeCard, clergyLifeCard, celibacyCard].map((f) => r(() => f(state)));
  const finding = [
    r(board, { id: 'board', when: () => true, hide: boardOnTop, icon: '📰', title: 'Job Board', sub: () => (job ? 'Openings elsewhere' : `${opens} job${opens === 1 ? '' : 's'} open to you`), child: (pid) => jobDetail(state, pid) }),
    r(() => directEntryCard(state), { id: 'directEntry' }),
    r(() => jobMarketCard(state), { id: 'market' }),
    r(() => executiveSearchCard(state), { id: 'execSearch' }),
    r(() => formerEmployersCard(state), { id: 'former' }),
    r(() => teenJobsCard(state), { id: 'teen' }),
    r(() => ownerSeatCard(state), { id: 'owner' }),
    r(() => fieldBusinessesCard(state), { id: 'fieldBiz' }),
  ];
  const record = [r(() => (stints.length ? card('Career History', history, { icon: '🗂️' }) : ''), { id: 'history', sub: () => `${stints.length} past position${stints.length === 1 ? '' : 's'}` })];
  // A handful of rows, not one per section: each opens a screen holding its related sections.
  const names = (h) => {
    const seen = [...h.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/g)].map((m) => m[1].replace(/<span class="count">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '').replace(/^[^\p{L}\p{N}]+/u, '').trim()).filter(Boolean);
    const uniq = [...new Set(seen)];
    return uniq.length ? `${uniq.slice(0, 3).join(' · ')}${uniq.length > 3 ? ` +${uniq.length - 3}` : ''}` : '';
  };
  const bundle = (id, title, icon, rows, sub) => r(() => rows.map((x) => x.html() ?? '').join(''), { id, title, icon, sub: sub ?? names });
  const jobRow = job ? bundle('job', 'This Job', '💼', yourJob, () => `${money(job.salary)}/yr · ${status.eligible ? '🌟 up for promotion' : status.reason ?? 'ladder, pay, union, your boss'}`) : null;
  const workRow = bundle('work', job ? 'Working Life' : 'Getting Started', '🧭', gettingOn);
  const fieldRow = bundle('field', 'Your Line of Work', '🛠️', field);
  const boardRow = finding[0];
  const waysRow = bundle('ways', 'More Ways In', '🚪', finding.slice(1));
  const rows = job ? [jobRow, workRow, fieldRow, boardRow, waysRow, ...record] : [boardRow, waysRow, workRow, fieldRow, ...record];
  return menuScreen(state, ui, { tab: 'career', top, groups: [{ head: '', rows }], label: 'Job' });
}

/** No civilian job, but in work all the same: the services, the bench, office, the royal round. */
/** Your partner on the job and the calls you remember (career/Scenes.js). */
function scenesCard(state) {
  const cl = state.careerLife;
  const p = cl?.partner && cl.partner.professionId === state.career.job?.professionId ? cl.partner : null;
  const calls = cl?.scenes ?? [];
  if (!p && !calls.length) return '';
  const mood = (t) => (t >= 80 ? 'would walk into fire for you' : t >= 60 ? 'trusts you' : t >= 40 ? 'still making up their mind' : t >= 20 ? 'wary of you' : 'wants a new partner');
  const badge = { outstanding: '🎖️', good: '✅', mixed: '➖', bad: '⚠️' };
  const partner = p ? `<p>🤝 <b>${esc(p.name)}</b>, your partner since age ${p.since} — ${mood(p.trust)} (trust ${p.trust}/100, ${p.scenes ?? 0} call${p.scenes === 1 ? '' : 's'} together). Trust shifts the odds on every hard call.</p>` : '';
  const list = calls.length ? `<ul class="job-board">${calls.slice(0, 6).map((c) => `<li>${badge[c.tier] ?? ''} Age ${c.age}: ${esc(c.title)} — ${c.tier}</li>`).join('')}</ul>` : '';
  return card('Calls You Remember', partner + list, { icon: '📻' });
}

function otherWorkCard(state) {
  if (!isEmployed(state)) return '';
  const lines = [];
  const svc = state.military.service;
  if (svc && svc.component !== 'reserve') lines.push(`${branchOf(svc).icon} <b>${esc(rankOf(svc).title)}</b>, ${esc(branchOf(svc).name)} — full-time service (🎖️ Service tab)`);
  const seat = state.judiciary?.seat;
  if (seat) lines.push(`🧑‍⚖️ <b>${esc(courtTitle(state, seat.court))}</b> — your court and your docket (⚖️ Legal tab)`);
  if (state.politics?.office?.fullTime) lines.push(`🗳️ <b>Elected office</b> — full-time (Politics)`);
  if (state.politics?.ministry) lines.push(`🏛️ <b>${esc(state.politics.ministry.title ?? 'Minister')}</b>`);
  if (['operator', 'executive'].includes(state.business?.current?.role)) lines.push(`🏪 Running <b>${esc(state.business.current.name)}</b> (Business tab)`);
  if (state.royal?.working && !state.royal.steppedBack) lines.push('👑 <b>Working royal</b> — engagements, patronages and duties');
  if (!lines.length) return '';
  return card('Employment', `${lines.map((l) => `<p>${l}</p>`).join('')}<p class="fine">This is your work: it pays a salary and counts as employment for lenders, visas and your CV. You can still take a civilian job below where the rules allow it.</p>`, { icon: '💼', accent: 'cyan' });
}

/** One past job in the history list. */
function jobLine(h) {
  return `<li><b>${esc(h.title)}</b> · ${esc(h.employerName)}${h.orgName && h.orgName !== h.employerName ? ` <small class="muted">(${esc(h.orgName)})</small>` : ''}${h.standing ? ` ${chip(h.standing === 'good' ? '✅ Eligible for rehire' : h.standing === 'ineligible' ? '⛔ Not eligible for rehire' : '➖ Neutral reference', h.standing === 'good' ? 'green' : h.standing === 'ineligible' ? 'bad' : '')}` : ''} <small>(G${h.peakGrade} peak, age ${h.startAge}–${h.endAge}) — ${esc(h.reason)}</small></li>`;
}

export { compactMoney };

/** Seniority bids, the FAA medical, the age-65 rule and time away for air and sea crews. */
function transportRows(state, job, profession) {
  const level = currentLevel(job);
  const rows = [];
  if (profession.id === 'railroad' && level?.track !== 'mgmt') rows.push(['Seniority board', RAIL_BOARDS[railBoard(job, state)].label]);
  else if (profession.seniority) rows.push(['Seniority list', { junior: '🗓️ Junior — reserve & holidays', mid: '📅 Mid-list', senior: '⭐ Senior — holds the best trips' }[seniorityTier(job)]]);
  if (level?.flying) rows.push(['FAA medical', job.grounded ? '<span class="neg">Deferred — grounded</span>' : '✅ First-class, current']);
  if (level?.part121) rows.push(['Age-65 rule', `${Math.max(0, AGE_LIMIT_121 - state.character.age)} yr of airline flying left`]);
  if (profession.rotation) rows.push(['Time away', `${Math.round(profession.rotation.away * 100)}% of the year ${esc(profession.rotation.label)}`]);
  return rows;
}

/** Specialty, fellowship and malpractice for physicians. */
function medicineRows(state, job) {
  if (!isDoctor(job) || !state.medicine) return [];
  const m = state.medicine;
  const s = MED_SPECIALTIES[m.specialty];
  const rows = [['Specialty', s ? `${s.icon} ${esc(s.name)}${TRAINING_LEVELS.includes(job.levelId) ? ` · ${s.years}-yr residency` : ''}` : '<span class="warn-text">Unmatched</span>']];
  if (m.fellowship) rows.push(['Fellowship', `${esc(FELLOWSHIPS[m.fellowship].name)}${m.fellowshipYearsLeft ? ` · ${m.fellowshipYearsLeft} yr left (fellow's pay)` : ' · complete'}`]);
  if (!TRAINING_LEVELS.includes(job.levelId)) {
    rows.push(['Malpractice', `${employerCoversPremium(job) ? 'Covered by your hospital' : `${money(malpracticePremium(state))}/yr premium`} · ${paidClaims(state)} paid claim${paidClaims(state) === 1 ? '' : 's'} (10 yrs)`]);
  }
  return rows;
}

/** Salary-schedule lane and step for classroom teachers. */
function teachingRows(state, job) {
  if (!isClassroom(job)) return [];
  return [['Salary schedule', `${laneOf(state).label} · step ${contractStep(state)}${holds(state, 'nationalBoard') ? ` · +${NBCT_STIPEND * 100}% National Board stipend` : ''}`]];
}

function summerPanel(state, job) {
  if (!isClassroom(job) || !state.teaching) return '';
  return `<h4 class="sub">Summer plans</h4><div class="toggle-row chips-row">${Object.entries(SUMMER_JOBS).map(([id, j]) => button(j.label, 'teaching.summer', { arg: id, variant: state.teaching.summer === id ? 'tiny on' : 'tiny', hint: j.desc })).join('')}</div>`;
}

/** Owning a business is a position too: shown alongside (or instead of) a job. */
function ownerSeatCard(state) {
  const biz = state.business?.current;
  const holdings = state.business?.holdings ?? [];
  if (!biz && !holdings.length) return '';
  const rows = [biz, ...holdings].filter(Boolean).map((b) => {
    const pos = ownerPosition(state, b);
    return `<li>${BUSINESS_TYPES[b.typeId]?.icon ?? '🏪'} <b>${esc(pos.title)}</b> · ${esc(b.name)} <small>${esc(pos.stake)} · ${b.staff.headcount} staff${pos.ceo ? ` · run by ${esc(pos.ceo.name)}` : ''}${b === biz ? '' : ' · passive holding'}</small></li>`;
  }).join('');
  return card('Ownership', `<ul class="history">${rows}</ul><p class="fine">Manage it from the Business tab. Running your own business counts as work experience if you return to employment.</p>`, { icon: '👑' });
}

/** Businesses your current career could grow into, and whether your position allows it. */
function fieldBusinessesCard(state) {
  const job = state.career.job;
  if (!job || state.business?.current) return '';
  const ids = businessesFor(job.professionId).filter((id) => businessInEra(state, id));
  if (!ids.length) return '';
  const items = ids.map((id) => {
    const r = ownershipRules(state, id);
    return `${chip(`${BUSINESS_TYPES[id].icon} ${BUSINESS_TYPES[id].name}`, r.ok ? 'green' : 'bad')}${r.ok ? '' : ` <small class="why">${esc(r.reason)}</small>`}`;
  }).join(' ');
  const rule = ownershipRules(state);
  return card('Businesses in Your Field', `<p>${items}</p><p class="fine">Start one from the Business tab. ${rule.canOperate ? '' : esc(rule.notes.at(-1) ?? '')}</p>`, { icon: '🏪' });
}

/**
 * The progression: the ranks that exist at this employer, then the leadership posts above the
 * ladder (department head, head of the organization) — appointed, chosen by a board, or elected.
 */
function progression(state, job, profession, size) {
  const here = ladderFor(profession, size);
  const currentId = job.headOf && !job.headOf.mapped ? null : job.levelId;
  // Each rung shows the rank insignia worn there (where the career wears rank).
  const cc = state.character.countryId ?? 'US';
  let html = trackLadder(job.titleMap ? here.map((l) => (job.titleMap[l.id] ? { ...l, title: job.titleMap[l.id] } : l)) : here, currentId ?? '__post__', undefined, (l) => gradeName(job, l.grade, { levelId: l.id, title: l.title, track: l.track }), (l) => jobInsignia({ ...job, levelId: l.id, title: l.title }, profession, insigniaCountry(state, profession)) ?? '', job.appointedTitle ?? null);
  // What bigger agencies here have that this one doesn't: not the detective assignments (they're
  // assignments, not rungs), not another country's ranks, not a rank this force's own titles don't use.
  const here_ids = new Set(here.map((l) => l.id));
  const elsewhere = profession.levels.filter((l) => !here_ids.has(l.id) && !isAssignmentLevel(profession, l) && !l.founder
    && (!l.onlyIn || l.onlyIn.includes(cc)) && !l.notIn?.includes(cc) && (!job.titleMap || job.titleMap[l.id]));
  if (elsewhere.length) html += `<p class="fine">${size === 'micro' ? 'Bigger agencies add' : 'Bigger forces add'}: ${elsewhere.map((l) => esc(job.titleMap?.[l.id] ?? l.title)).join(', ')}.</p>`;
  if (profession.levels.some((l) => isAssignmentLevel(profession, l))) html += '<p class="fine">Detective and specialist work is an assignment, not a rank: you are posted to it from the rank you hold.</p>';
  // Rungs the law of the day hasn't opened (career/CivilianStaff.js): skipped until it does.
  const waiting = here.filter((l) => closedByLaw(state, l));
  if (waiting.length) html += `<p class="fine">⚖️ Not open yet, by law: ${waiting.map((l) => `${esc(l.title)} (with ${esc(STATUTES[l.statute]?.name.toLowerCase() ?? l.statute)})`).join(', ')}.</p>`;
  const org = orgOf(state, job.employer);
  if (!org || org.business) return html;
  const t = orgType(org.typeId);
  const deptDef = job.employer.deptId ? postDef(org, job.employer.deptId) : null;
  const orgDef = postDef(org, null);
  const onLadder = (def) => def && ((def.occupation === job.professionId && def.levelId && here.some((l) => l.id === def.levelId)) || here.some((l) => l.title.toLowerCase() === String(def.title).toLowerCase()));
  const posts = [];
  if (deptDef && !onLadder(deptDef)) posts.push({ def: deptDef, scope: org.departments[job.employer.deptId]?.name ?? t.departments.find((d) => d.id === job.employer.deptId)?.name ?? 'Department', mine: Boolean(job.headOf?.deptId) });
  if (orgDef && !onLadder(orgDef)) posts.push({ def: orgDef, scope: org.name, mine: Boolean(job.headOf) && !job.headOf.deptId });
  if (!posts.length) return html;
  const how = (def) => (def.selection === 'elected' || def.office ? '🗳️ elected' : def.selection === 'owner' ? 'the owner (start or buy a business to be one)' : def.appointedBy ? `${def.selection === 'outside' ? 'chosen' : 'appointed'} by ${def.appointedBy}` : def.selection === 'board' ? 'chosen by the board' : 'promoted from within');
  const heldDept = Boolean(job.headOf?.deptId);
  const items = posts.map((p, i) => {
    const cls = p.mine ? 'now' : (i === 0 && heldDept && posts.length > 1 && !p.mine) ? 'done' : promotable(p.def) ? 'todo' : 'na';
    return `<li class="${cls}" title="${esc(p.def.title)} — ${esc(how(p.def))}"><span class="ladder-dot">★</span><span class="ladder-title">${esc(p.def.title)}</span></li>`;
  }).join('');
  return `${html}<div class="tracks"><div class="track-row"><span class="track-label">🏛️ Leadership</span><ol class="ladder compact">${items}</ol></div></div>
    <p class="fine">${posts.map((p) => `${esc(p.def.title)} (${esc(p.scope)}): ${esc(how(p.def))}`).join(' · ')}. Reach the top of the ladder and you're in line when the post opens.</p>`;
}

/** An intra-company transfer to the firm's office in another country (you keep the job). */
function transferAbroadRow(state, job) {
  if (job.sector !== 'private' || job.remote || !TRANSFER_SIZES.includes(job.employer?.size)) return '';
  const all = transferDestinations(state);
  if (!all.length) return '';
  const open = all.filter((d) => d.ok).sort((a, b) => COUNTRIES[a.cc].name.localeCompare(COUNTRIES[b.cc].name));
  const used = Boolean(state.yearly['expat.transferAbroad']);
  const why = open.length ? `Offices in ${all.length} other countr${all.length === 1 ? 'y' : 'ies'}; keep your job, the company sponsors the visa` : all.find((d) => !d.ok)?.reason ?? '';
  const intl = intlSummary(state);
  const owner = ownerNote(state, job);
  return `${owner ? `<p class="fine">🏳️ ${esc(owner)}.</p>` : ''}${intl ? `<p class="fine">🌐 ${esc(intl)}: it counts toward senior posts at big firms.</p>` : ''}<div class="row-end"><span class="transfer" data-collect-root>${open.length ? `<select data-part="country" aria-label="Country to transfer to">${open.map((d) => `<option value="${d.cc}">${COUNTRIES[d.cc].flag} ${esc(COUNTRIES[d.cc].name)}${d.visa === 'transfer' ? '' : ' (no visa needed)'}</option>`).join('')}</select>` : ''}${button('🌐 Request transfer abroad', 'expat.transferAbroad', { variant: 'small', collect: true, disabled: !open.length || used, hint: used ? 'One request a year' : why })}</span></div>`;
}

/** Senior routes to a new employer: outside chief searches, federal transfers, executive recruiters. */
function seniorMoveButtons(state, job) {
  const out = [];
  if (RANK_SECTORS.includes(job.sector) && job.abilities.includes('supervise')) {
    const c = chiefSearchEligibility(state);
    out.push(button('🏛️ Apply for chief jobs elsewhere', 'career.chiefSearch', { variant: 'small', disabled: !c.ok || Boolean(state.yearly['career.chiefSearch']), hint: c.ok ? `Top jobs at other agencies: G${CHIEF_GRADE.micro}+ for a small department, G${CHIEF_GRADE.large}+ for a large one` : c.reason }));
  }
  if (job.sector === 'federal') {
    const n = federalTransfers(state).length;
    out.push(button('🦅 Transfer to another agency', 'career.fedTransfer', { variant: 'small', disabled: !n || job.probationLeft > 0 || Boolean(state.yearly['career.fedTransfer']), hint: n ? `${n} agenc${n === 1 ? 'y has' : 'ies have'} jobs at or near your grade; you keep your step` : 'No other agency has a job you qualify for at your grade' }));
  }
  if (job.sector === 'private' && job.track === 'mgmt') {
    const e = execRecruiterEligibility(state);
    out.push(button('🎩 Call executive recruiters', 'career.execRecruiter', { variant: 'small', disabled: !e.ok || Boolean(state.yearly['career.execRecruiter']), hint: e.ok ? 'VP and C-suite roles at other companies' : e.reason }));
  }
  return out.join('');
}

/** The union box: folded, with who represents you in the summary. */
function unionFold(state, job) {
  const panel = unionPanel(state, job);
  if (!panel) return '';
  const label = job.employer.union ? `✊ ${esc((memberUnion(job) ?? job.employer.union).name)}${job.unionMember ? ' · member' : ''}` : '✊ No union here';
  return disclosure('job.union', label, panel);
}

/** International service: UN Police, Interpol, Europol and UN agencies, from the job you hold. */
function intlSection(state) {
  const job = state.career.job;
  if (job.secondment) {
    const m = MISSIONS[job.secondment.id];
    return `<p class="fine">🌐 Seconded to ${esc(m.org)} — ${esc(m.name)}, ${esc(m.place)} (${esc(m.country)}) until age ${job.secondment.until}. ${esc(job.employer.name)} holds your job.</p>`;
  }
  const ids = openMissions(state);
  if (!ids.length) return '';
  const rows = ids.map((id) => {
    const m = MISSIONS[id];
    const check = missionEligibility(state, id);
    return optionRow({ icon: '🌐', title: `${esc(m.org)}: ${esc(m.name)}`, sub: `${esc(m.place)}, ${esc(m.country)} · ${m.years === 1 ? '1 year' : `${m.years} years`} · +${money(missionAllowance(state, m))}/yr allowance${m.risk ? ' · some danger' : ''}`, meta: check.ok ? `About ${Math.round(check.odds * 100)}% to be selected` : esc(check.reason), tone: check.ok ? 'good' : 'warn', locked: !check.ok, action: button('Apply', 'intl.apply', { arg: id, variant: 'small', disabled: !check.ok }) });
  }).join('');
  return disclosure('career.intl', '🌐 International service', `<p class="fine">Secondments abroad from your job: you keep your post and pay, add a mission allowance, and live where you're posted.</p><ul class="job-board">${rows}</ul>`, { count: `${ids.filter((id) => missionEligibility(state, id).ok).length} open` });
}

/** A rung's name at your employer (a service that kept its own ranks). */
const rungName = (job, l) => job?.titleMap?.[l.id] ?? l.title;
/** What stands between you and the next rung, ticked off; and where the ladder goes after it. */
function promotionChecklist(state, job, status, profession, size) {
  const next = status.all ?? [];
  if (!next.length || status.trainee || status.tenureTrack) return '';
  const tick = (ok, text) => `<li>${ok ? '✅' : '⬜'} ${text}</li>`;
  const perfOk = job.performance >= 70 || (job.performance >= 55 && job.yearsInLevel >= 4);
  const items = [
    tick(perfOk, `A strong review: 70%+ performance, or 55%+ after 4 years in the rank (you: ${job.performance}%, ${job.yearsInLevel} yr)`),
    tick(status.eligible || !/yr|year/.test(status.reason ?? ''), status.eligible ? 'Time in the rank served' : esc(status.reason ?? '')),
  ];
  // The rungs as the ladder of the day names them (period renames: a 1958 British "Training Captain").
  const ladder = ladderFor(profession, size);
  const named = (l) => periodTitle(rungName(job, ladder.find((x) => x.id === l.id) ?? l), undefined, job.professionId);
  for (const l of next) {
    const c = levelCheck(state, l);
    for (const m of c.missing ?? []) items.push(tick(false, `For ${esc(named(l))}: ${esc(typeof m === 'string' ? m : m.label ?? m.reason ?? String(m))}`));
    if (c.clearanceNeeded) items.push(tick(false, `For ${esc(named(l))}: a ${esc(c.clearanceNeeded)} clearance (investigated on promotion)`));
  }
  if (status.noOpening) items.push(tick(false, esc(status.reason)));
  // The road after: the next few rungs on your track.
  const idx = ladder.findIndex((l) => l.id === job.levelId);
  const road = ladder.slice(idx + 1).filter((l) => l.track === 'shared' || l.track === job.track || job.track === 'shared').slice(0, 4);
  return `<div class="promo-check"><ul class="plain">${items.join('')}</ul>${road.length ? `<p class="fine">🪜 After that: ${road.map((l) => `${esc(rungName(job, l))}${gradeNote(job, l.grade, { levelId: l.id, title: l.title, track: l.track })}`).join(' → ')}</p>` : ''}</div>`;
}

/** The one licence keeping you out of a job, if that's all that is. */
function lockingCredential(state, p) {
  const need = [...new Set([...(p.entry?.credentials ?? []), ...(p.levels[0]?.req?.credentials ?? [])])].filter((c) => credentialRequired(state, c) && !holds(state, c));
  return need.length === 1 ? need[0] : null;
}

/** Part-time Work: boards, part-time teaching and gig work, beside (or instead of) a job. */
export function sideWorkView(state) {
  const onBoards = Boolean((state.career?.boards ?? []).length || (state.career?.boardOffers ?? []).length);
  // What you can take on now comes first: a teenager's part-time job, teaching, gig work.
  const now = `${teenJobsCard(state)}${adjunctCard(state)}${gigCard(state)}`;
  const boards = boardSeatsCard(state);
  if (onBoards) return `${boards}${now}`;
  if (now.trim()) return `${now}${boards}`;
  // Nothing on the side is open: say where the work is instead of an empty page (the boards note stays below).
  const age = state.character.age;
  const go = (label, tab) => button(label, 'ui.tab', { arg: tab, variant: 'small' });
  const ways = [
    go('📰 Job board', 'career'),
    age >= 18 ? go('🏪 Start a business', 'business') : '',
    go('🤝 Volunteer', 'civic'),
  ].join('');
  const here = card('Side Work Here Now', `<p class="muted">No side work is open to you now. ${state.career?.job ? 'Your hours go to your job; extra income here comes from a second line of work or a business of your own.' : 'Work is found by applying for a job, or by making one.'}</p><div class="toggle-row">${ways}</div>`, { icon: '🕐', fold: false });
  return `${here}${boards}`;
}
