/**
 * Military (Armed Forces) and Reserves (volunteer emergency services) tabs.
 */
import { crewCard, doctrineCard } from './PublicSafetyView.js';
import { wearCard, commandCard } from './CareerDepthView.js';
import { battleStars } from '../../modules/military/Campaigns.js';
import { homeWarCard } from './HomeWarCard.js';
import { colonialBranchBlock } from '../../modules/world/ColonialForces.js';
import { foreignForcesOptions } from '../../modules/world/ForeignForces.js';
import { royalGuardOptions } from '../../modules/military/RoyalGuards.js';
import { reserveAfter } from '../../modules/military/Wartime.js';
import { growthOf, growthCheck, struggling, isCombination, chiefPay, stationShare, fundsFloor } from '../../modules/org/VolunteerGrowth.js';
import { unitView, billetTitle, leads, canImposeNjp, isNcoLeader, LEADER_ACTIONS } from '../../modules/org/MilitaryUnits.js';
import { PIPELINES, pipelineFor, pipelinesFor, selectionEligibility, courseOdds, MAX_ATTEMPTS } from '../../modules/military/SpecialOps.js';
import { reportName, giBillTransferEligibility } from '../../modules/military/MilitaryLife.js';
import { TRACKS, skillBridgeEligibility, civilianField, FAIR_YEARS } from '../../modules/military/Transition.js';
import { PROFESSION_LIST, PROFESSIONS } from '../../modules/career/JobTrees.js';
import { retrainTargets, warrantTargets, retrainEligibility, retrainOdds, warrantEligibility, warrantOdds } from '../../modules/military/CareerFields.js';
import { officers, roster, leadsOrg, topRank, isElectedRank, CHIEF_ACTIONS, LEADERSHIP, grantFor, hqLeaders } from '../../modules/org/VolunteerOrgs.js';
import { QUALS, schoolName, schoolEligibility, passOdds, requiredPme, hasSchool, qualBadge, allSchoolsFor } from '../../modules/military/Schools.js';
import { MOS, DIRECT_COMMISSIONS, DIRECT_MAX_AGE, hasDirectPath } from '../../modules/military/MOS.js';
import { ASSIGNMENTS, assignmentName, assignmentEligibility, commissioningEligibility, commissioningProgram, dutyFor } from '../../modules/military/Assignments.js';
import { CLEARANCES } from '../../modules/publicservice/PublicServiceEngine.js';
import { PATHWAYS, BRIDGES, volunteerHireCheck } from '../../modules/emergency/PaidOpportunities.js';
import { getProfession } from '../../modules/career/JobTrees.js';
import { esc, money, button, card, chip, meter, kv, rankBadge, ladder, ribbonRack, select, disclosure, optionRow, orgTree, perYear } from '../Components.js';
import { unitChart } from '../../modules/org/OrgChart.js';
import { meetsEducation } from '../../core/State.js';
import {
  BRANCHES, SPECIALTIES, officerEducation, ocsName, rankOf, specialtyName, enlistmentEligibility, promotionOutlook, FLAG_LOOKS, annualActivePay, commissionedYears, DISCHARGE_LABEL, RETIREMENT_YEARS, retirementYearsFor,
} from '../../modules/military/MilitaryEngine.js';
import { pensionMultiplier, militaryHonors } from '../../modules/military/MedalEngine.js';
import { serviceLimit, transferEligibility, transferChance, UP_OR_OUT_GRADES, PASSOVER_LIMIT, retirementOutlook, stopLoss, holdName } from '../../modules/military/Separation.js';
import { serviceOpen } from '../../modules/emergency/abroad/index.js';
import { volunteerEmblem } from '../VolunteerDress.js';
import { SERVICES, SERVICE_LIST, joinEligibility, nextRankStatus, rankOfMember } from '../../modules/emergency/EmergencyEngine.js';
import { getCredential } from '../../modules/credentials/CredentialRegistry.js';
import { equipmentCard } from './EquipmentView.js';
import { usCompanyLife, usJoinExtras } from './USVolunteerCard.js';
import { hasCredential, pursueEligibility, findSponsor } from '../../modules/credentials/LicensingEngine.js';
import { branchOf, branchFor, retiredFrom, recallMaxAge } from '../../modules/military/MilitaryEngine.js';
import { tierOf } from '../../modules/military/SecondCareer.js';
import { militaryInsignia, volunteerInsignia } from '../Insignia.js';
import { uniformSvg } from '../Uniform.js';
import { nationalBranchIds, FORCES, armyReserveIsGuard } from '../../modules/world/NationalForces.js';
import { isAbroad, COUNTRIES } from '../../modules/world/Countries.js';
import { serviceCountryOf as countryOf } from '../../modules/military/MilitaryEngine.js';
import { canPlot, canAdvise, clientOffers } from '../../modules/military/Kingmakers.js';
import { foreignCommissionCard } from './ForeignCommissionCard.js';
import { pmcEligibility, pmcOffers, pmcRisk } from '../../modules/career/PmcContracts.js';
import { reserveStanding, ssoEligibility } from '../../modules/military/MerchantReserve.js';
import { warIn } from '../../modules/world/War.js';
import { MISSIONS, missionsFor, volunteerCheck } from '../../modules/military/Peacekeeping.js';
import { forceSizeOf, SIZE_LABEL } from '../../modules/world/NationalForces.js';
import { branchExists, yearNow, credentialExists, CREDENTIAL_FROM } from '../../modules/world/Eras.js';
import { purchaseEra, REGIMENTS, firstCommissionPrice, familyPurse, PURCHASE_MIN_AGE } from '../../modules/military/Purchase.js';
import { flagImg } from '../Flags.js';

/** Before 1871: how a British commission is bought, what it costs, and what you can raise. */
function purchaseNote(state, b) {
  if (b.id !== 'army' || !purchaseEra(state, { nation: isAbroad(state) ? countryOf(state).id : 'US', branch: 'army', track: 'officer' })) return '';
  const fam = familyPurse(state);
  const prices = Object.entries(REGIMENTS).map(([id, r]) => `${r.icon} ${esc(r.short)} ${money(firstCommissionPrice(id))}`).join(' · ');
  return `<p class="fine">💷 <b>Commissions are bought</b> until the Army Regulation Act of 1871: from age ${PURCHASE_MIN_AGE}, no degree or selection board. ${prices}. Each later step is bought too, when a vacancy comes up. You have ${money(Math.max(0, state.finances.cash))}${fam === Infinity ? '; your family will pay the rest' : fam ? `; your family can add ${money(fam)}` : '; your family can\'t help'}. Press <b>Officer · Regular</b> to choose a regiment.</p>`;
}

/** A rank code (E-5, O-3, OR-4) for a grade on a track, in the service's own system. */
const gradeCode = (svc, track, grade) => `${svc.nation ? (track === 'enlisted' ? 'OR' : 'OF') : track === 'officer' ? 'O' : track === 'warrant' ? 'W' : 'E'}-${grade + 1}`;
function recruitingOffice(state) {
  const abroad = isAbroad(state);
  const branches = (abroad ? nationalBranchIds(countryOf(state).id).map((id) => branchFor(state, id)) : Object.values(BRANCHES)).filter((b) => b && !colonialBranchBlock(state, b.id) && branchExists(state, abroad ? countryOf(state).id : 'US', b.id));
  const closed = [];
  const rows = branches.map((b) => {
    const opts = { maxOfficerAge: hasDirectPath(state, b.id) ? DIRECT_MAX_AGE : 39 };
    const comp = b.reserveOnly ? 'reserve' : b.activeOnly ? 'active' : 'reserve';
    // Where the army's part-time soldiers are the separate Army Reserve, the army row is judged on full-time service.
    const rowComp = abroad && b.id === 'army' && armyReserveIsGuard(countryOf(state).id) ? 'active' : comp;
    const noReserve = rowComp !== comp;
    const enlisted = enlistmentEligibility(state, b.id, 'enlisted', rowComp);
    const officer = enlistmentEligibility(state, b.id, 'officer', rowComp, opts);
    const btn = (track, component, base, label) => {
      const check = b.reserveOnly && component === 'active' ? { ok: false, reason: abroad ? 'A part-time force' : 'Part-time state force' } : b.activeOnly && component !== 'active' ? { ok: false, reason: 'Active duty only' } : component !== rowComp && base.ok ? enlistmentEligibility(state, b.id, track, component, opts) : base;
      return button(label, 'military.enlist', { arg: `${b.id}:${track}:${component}`, disabled: !check.ok, variant: 'small', title: check.reason ?? '' });
    };
    const open = [!b.officerOnly && enlisted.ok && 'enlisted', officer.ok && 'officer'].filter(Boolean);
    // Closed: say why on the row itself (the first bar), so nobody has to open it to find out.
    const why = open.length ? '' : (!b.officerOnly && !enlisted.ok ? enlisted.reason : officer.reason) ?? '';
    if (!open.length) closed.push(why);
    return `<li class="branch-row"><details class="branch-fold" data-key="recruit.${b.id}">
      <summary class="branch-name"><span class="branch-icon">${b.icon}</span><div><b>${b.name}</b><small>${open.length ? `Open to you: ${open.join(' and ')}` : why ? `Not open to you: ${esc(why)}` : 'Not open to you now'}</small></div></summary>
      <small class="fine">${esc(b.motto)}</small>
      ${purchaseNote(state, b)}
      <div class="branch-btns">
        ${b.officerOnly ? '' : `${b.reserveOnly ? '' : btn('enlisted', 'active', enlisted, abroad ? 'Enlist · Regular' : 'Enlist · Active')}${b.activeOnly || noReserve ? '' : btn('enlisted', 'reserve', enlisted, b.reserveOnly ? 'Enlist' : 'Enlist · Reserve')}`}
        ${b.reserveOnly ? '' : btn('officer', 'active', officer, b.officerOnly ? 'Apply for a commission' : abroad ? 'Officer · Regular' : 'Officer · Active')}${b.activeOnly || noReserve ? '' : btn('officer', 'reserve', officer, b.reserveOnly ? 'Officer' : 'Officer · Reserve')}${b.id === 'army' && !abroad && yearNow(state) >= 1949 ? btn('warrant', 'active', enlistmentEligibility(state, b.id, 'warrant', 'active'), 'Warrant · Flight School') : ''}
      </div>
      ${b.desc && abroad ? `<small>${esc(b.desc)}</small>` : b.nonCombat ? `<small>${b.id === 'usphs' ? 'Uniformed health professionals: physicians, nurses, pharmacists, engineers, scientists. Deploys to public-health emergencies, not combat.' : 'STEM officers who run NOAA\'s research ships and hurricane-hunter aircraft.'}</small>` : ''}
      <small class="why">${[!b.officerOnly && !enlisted.ok && `Enlisted: ${enlisted.reason}`, !officer.ok && `Officer: ${officer.reason}`].filter(Boolean).map(esc).join(' · ')}</small>
    </details></li>`;
  }).join('');
  const how = abroad
    ? `Other ranks OR-1 → OR-9; officers OF-1 → OF-10 — most forces take officer cadets straight from school through selection and the military academy. Each service has its own trades; professionals (doctors, lawyers, nurses, engineers, clergy) can join as specialist officers. <b>Regular</b> service is your full-time job. <b>Reservists</b> train part-time alongside a civilian career, are paid for the days they serve, and can be mobilised; the law protects their civilian job while they're away. Pensions follow ${esc(countryOf(state).name)}'s armed-forces scheme.`
    : `Enlisted E-1 → E-9; officers O-1 → O-10 (${officerEducation(state, false).label}).` + ' Each branch has its own jobs (MOS, ratings, AFSCs); paramedics, truckers and IT pros enlist a few grades up, and lawyers, doctors, nurses, pharmacists, clergy and tech veterans can take a <b>direct commission</b> at a rank that matches their experience. <b>Active duty</b> is your full-time job with base housing. <b>Reserve</b> service runs alongside a civilian career. Veterans earn the GI Bill, veterans\' preference on civil-service exams, and a pension at 20 years.';
  // Every service closed to you: one line with the reason, and the services behind a tap.
  const allClosed = branches.length > 1 && closed.length === branches.length;
  const same = allClosed && closed.every((w) => w === closed[0]) ? closed[0] : '';
  const list = allClosed
    ? `<p class="muted">No service will take you now${same ? `: ${esc(same)}` : ''}.</p>${disclosure('recruit.all', `The ${branches.length} services and why`, `<ul class="branch-list">${rows}</ul>`)}`
    : `<ul class="branch-list">${rows}</ul>`;
  return card('Recruiting Office', `<details class="fine"><summary>How military service works</summary><p class="muted">${how}</p></details>${list}`, { icon: abroad ? flagImg(countryOf(state).id) : '🇺🇸', accent: 'green' });
}

/** Inter-service transfer: pick a branch; the odds are shown because they're low. */
function transferForm(state) {
  const svc = state.military.service;
  // A foreign force transfers only between its own branches, under their own names.
  const national = svc.nation && svc.nation !== 'US' ? FORCES[svc.nation]?.branches : null;
  const options = Object.values(BRANCHES).filter((b) => b.id !== svc.branch && (!national || national[b.id])).map((b) => {
    const check = transferEligibility(state, b.id);
    const named = national?.[b.id] ?? b;
    return { value: b.id, label: `${named.icon} ${named.name} — ${check.ok ? `${Math.round(transferChance(state, b.id) * 100)}% odds` : check.reason}` };
  });
  return `<h4 class="sub">Inter-service transfer</h4><p class="fine">Needs a conditional release from your current service. Enlisted members usually lose a grade; you start a new obligation.</p>
    <div class="enroll-form" data-collect-root>${select('branch', options)}${button('🔀 Request transfer', 'military.transferBranch', { variant: 'small', collect: true, disabled: Boolean(state.yearly['military.transferBranch']) })}</div>`;
}

/** General/flag boards: looks left, and whether you're joint-qualified. */
function flagNote(svc) {
  if (svc.track !== 'officer' || svc.grade < 5 || svc.grade >= 9) return '';
  const left = Math.max(0, FLAG_LOOKS - (svc.flagPassovers ?? 0));
  return ` · ${left ? `${left} general-officer board look${left === 1 ? '' : 's'} left` : 'no longer considered for promotion'}${svc.joint ? '' : ' · not joint-qualified (halves your odds)'}`;
}

/** Selective Service: men 18–25 must register. */
const CONSCRIPTION_LABEL = { pending: 'Not yet called up', deferred: 'Deferred while studying', serving: 'Serving now', served: 'Service completed', social: 'Serving as a social service agent', alternative: 'In alternative service', exempt: 'Exempt', evaded: 'Did not serve' };

/** National service status abroad (Korea's conscription, Mexico's SMN, Germany's questionnaire). */
function conscriptionCard(state) {
  const c = state.military.conscription;
  const country = countryOf(state);
  if (!c && !state.military.cartilla) return '';
  const lines = [c ? ['Status', CONSCRIPTION_LABEL[c.status] ?? c.status] : null, c?.grade ? ['Physical grade', String(c.grade)] : null, country.id === 'MX' ? ['Cartilla', state.military.cartilla ? '✅ Released' : '❌ None'] : null].filter(Boolean);
  return card('National Service', `<ul class="history">${lines.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ul>`, { icon: flagImg(country.id) });
}

function selectiveServiceCard(state) {
  if (isAbroad(state)) return conscriptionCard(state);
  const sss = state.military.sss;
  if (!sss || state.character.gender !== 'male' || state.character.age < 17) return '';
  // Registration: 1917–18, then from 1940 (suspended 1975–80); online from 1998.
  const y = yearNow(state);
  if (y < 1917 || (y >= 1919 && y < 1940) || (y >= 1975 && y < 1980)) return '';
  if (sss.registered && state.character.age >= 26) return '';
  if (sss.registered) return card('Selective Service', `<p class="muted">✅ You're registered. Men stay registered until 26${y > 1973 ? '; there has been no draft since 1973' : ''}.</p>`, { icon: '📋' });
  if (sss.missed) return card('Selective Service', `<p class="${sss.waived ? 'muted' : 'neg'}">${sss.waived ? '✅ OPM ruled your failure to register wasn\'t knowing and willful — federal jobs are open to you.' : 'You never registered before turning 26. You\'re barred from federal jobs unless OPM rules it wasn\'t knowing and willful.'}</p>${sss.waived ? '' : `<div class="action-grid">${button('📄 Request a status information letter', 'volunteering.sssLetter', { variant: 'small', hint: 'Explain why you didn\'t register' })}</div>`}`, { icon: '📋', accent: sss.waived ? '' : 'red' });
  return card('Selective Service', `<p class="muted">Men must register between 18 and 26${y >= 2000 ? ' (most are registered automatically with a driver\'s license)' : ''}.${y >= 1982 ? ' Never registering bars you from federal jobs.' : ''}</p><div class="action-grid">${button('📋 Register', 'volunteering.sssRegister', { variant: 'small', disabled: state.character.age < 18, hint: state.character.age < 18 ? 'At 18' : y >= 1998 ? 'Takes two minutes online' : y >= 1980 ? 'A form at the post office' : 'At your local draft board' })}</div>`, { icon: '📋' });
}

/** The Foreign Legion (from anywhere) and the Gurkha selection (in Nepal). */
function foreignForcesCard(state) {
  const opts = foreignForcesOptions(state);
  if (!opts.length) return '';
  const extra = {
    spain: ['🇪🇸', 'Spain\'s armed forces (tropa extranjera)', 'Citizens of Spanish-speaking countries, 18–29: the Army or the Spanish Legion, and Spanish nationality after two years.', 'foreignForces.spain', '🇪🇸 Apply'],
    welfare: ['🏔️', 'Gurkha Welfare Trust', 'Village welfare work as a former Gurkha: water schemes, schools, widows\' pensions.', 'foreignForces.welfare', '🏔️ Help out'],
    mission: ['⛪', 'Fidei donum: a mission diocese', 'Your bishop lends you to a diocese abroad for three years.', 'foreignForces.mission', '⛪ Ask to go'],
  };
  const rows = opts.map((o) => extra[o.id]
    ? `<li class="fund-row"><span>${extra[o.id][0]} <b>${extra[o.id][1]}</b> <small>${extra[o.id][2]}${o.check.ok ? '' : ` <span class="why">${esc(o.check.reason)}</span>`}</small></span>${button(extra[o.id][4], extra[o.id][3], { variant: 'tiny', disabled: !o.check.ok, hint: o.check.odds ? `~${Math.round(o.check.odds * 100)}%` : '' })}</li>`
    : o.id === 'legion'
    ? `<li class="fund-row"><span>🎖️ <b>The French Foreign Legion</b> <small>Any nationality, 17½–39. Selection at Aubagne, a five-year contract under a new name, French nationality after three years (or at once if wounded).${o.check.ok ? '' : ` <span class="why">${esc(o.check.reason)}</span>`}</small></span>${button('🎖️ Go to Aubagne', 'foreignForces.legion', { variant: 'tiny', disabled: !o.check.ok, hint: o.check.ok ? `~${Math.round(o.check.odds * 100)}% taken` : '' })}</li>`
    : `<li class="fund-row"><span>🗡️ <b>Gurkha selection, Pokhara</b> <small>The British Army's Brigade of Gurkhas and the Singapore Police Gurkha Contingent (and India's Gorkha Rifles). Nepali men — and, for the British Army, women — 17½–21: the doko race, exams, interviews.${o.check.ok ? '' : ` <span class="why">${esc(o.check.reason)}</span>`}</small></span>${button('🗡️ Sit the selection', 'foreignForces.gurkha', { variant: 'tiny', disabled: !o.check.ok, hint: o.check.ok ? `~${Math.round(o.check.odds * 100)}%` : '' })}</li>`).join('');
  return card('Serving Another Flag', `<ul class="funds">${rows}</ul>`, { icon: '🌍' });
}

/** The sovereign's guard, and the Spanish Legion for Spanish soldiers. */
function guardsCard(state) {
  const opts = royalGuardOptions(state);
  if (!opts.length) return '';
  const svc = state.military.service;
  const rows = opts.map((o) => {
    const why = o.check.ok || o.serving ? '' : ` <span class="why">${esc(o.check.reason)}</span>`;
    if (o.id === 'guard') {
      return `<li class="fund-row"><span>${o.guard.icon} <b>${esc(o.guard.name[0].toUpperCase() + o.guard.name.slice(1))}</b> <small>${o.serving ? `Serving in the ${esc(svc.guardUnit ?? o.guard.unit[0])}${svc.guardYears ? ` · ${svc.guardYears} yr` : ''} · ${esc(o.guard.palace)}` : `Guard the sovereign at ${esc(o.guard.palace)}; ${esc(o.guard.ceremony)}. Height, bearing and a clean record.`}${why}</small></span>${o.serving ? button('Leave the guard', 'royalGuards.leaveGuard', { variant: 'tiny ghost' }) : button('🛡️ Volunteer', 'royalGuards.apply', { variant: 'tiny', disabled: !o.check.ok, hint: o.check.ok ? `~${Math.round(o.check.odds * 100)}%` : '' })}</li>`;
    }
    return `<li class="fund-row"><span>🇪🇸 <b>La Legión</b> <small>${o.serving ? `${esc(o.tercio?.[1] ?? 'The Tercio')}, ${esc(o.tercio?.[0] ?? '')}` : 'Ceuta, Melilla, Ronda, Almería; Holy Week in Málaga and UNIFIL in Lebanon.'}${why}</small></span>${o.serving ? '' : button('🇪🇸 Ask to transfer', 'royalGuards.tercio', { variant: 'tiny', disabled: !o.check.ok, hint: o.check.ok ? `~${Math.round(o.check.odds * 100)}%` : '' })}</li>`;
  }).join('');
  return card('Guards and the Legion', `<ul class="funds">${rows}</ul>`, { icon: '🛡️' });
}

/** UN peacekeeping: volunteer for a mission, or see the tour you're on. */
function peacekeepingCard(state, svc) {
  if (svc.component !== 'active') return '';
  const u = svc.un ?? {};
  const check = volunteerCheck(state);
  const on = u.mission ? MISSIONS[u.mission] : null;
  if (!on && !check.ok && !u.tours && /active duty|training|Two years|Not while|own contingents/.test(check.reason)) return '';
  const body = on
    ? `<div class="next-step">🇺🇳 On a tour with <b>${esc(on.name)}</b> (${esc(on.full)}) at ${esc(on.place)}, until age ${u.until}.</div>`
    : `<div class="enroll-form" data-collect-root>${select('mission', missionsFor(state).map(([id, m]) => ({ value: id, label: `${m.name} · ${m.country}${m.risk >= 0.01 ? ' (dangerous)' : ''}` })))}${button('🇺🇳 Volunteer', 'peacekeeping.volunteer', { variant: 'small primary', collect: true, disabled: !check.ok, hint: check.ok ? 'A year in a blue beret' : check.reason })}</div>`;
  return card('UN Peacekeeping', `${body}${u.tours ? `<p class="fine">${u.tours} tour${u.tours > 1 ? 's' : ''} completed${u.staff ? ' · UN staff officer' : ''}${u.forceCommander ? ` · Force Commander, ${esc(MISSIONS[u.forceCommander].name)}` : ''}.</p>` : '<p class="fine">Your country\'s contingent serves under UN command. Each tour earns the mission\'s UN Medal; three tours open staff posts, and generals may be asked to command a mission.</p>'}`, { icon: '🇺🇳' });
}

/** Military rule: the junta you serve on, or lead. */
function juntaCard(state) {
  const g = state.regime?.junta;
  if (!g) return '';
  const j = state.world?.juntas?.[g.cc];
  if (!j || j.civilian) return '';
  if (g.role !== 'leader') return card('The Military Council', `<p>You sit on the junta that rules ${esc(COUNTRIES[g.cc]?.name ?? g.cc)}, under ${esc(j.leader)}.</p>`, { icon: '🪖' });
  return card('Ruling by Decree', `${meter(g.unrest ?? 20, { label: '🔥 Unrest', tone: (g.unrest ?? 20) >= 50 ? 'bad' : 'mid' })}
    <p>You are ${esc(j.leaderTitle)} of ${esc(COUNTRIES[g.cc]?.name ?? g.cc)}${j.sanctions ? `, under sanctions from ${esc(j.sanctions.by)}` : ''}. Counter-coups come from your own officers.</p>
    <div class="action-grid">${button('🗳️ Call elections and stand down', 'coups.holdElections', { arg: 'stepDown', hint: 'Sanctions lifted' })}${button('🎖️ Call elections and stand', 'coups.holdElections', { arg: 'stand', hint: 'Out of uniform' })}${button('🚔 Crack down', 'coups.crackdown', { variant: 'danger', hint: 'Calm now, more sanctions' })}</div>`, { icon: '🪖', accent: 'red' });
}

/** Senior veterans can work their network for a senior civilian job (six years after leaving). */
function secondCareerButton(state) {
  const h = state.military.history.at(-1);
  if (state.military.service || !tierOf(h) || state.character.age - h.endAge > 6) return '';
  return button('🤝 Work your network', 'secondCareer.network', { variant: 'small', disabled: Boolean(state.yearly['secondCareer.network']), hint: 'Senior civilian jobs for former officers' });
}

/** On the retired list: rank (Ret.), retired pay, and volunteering for recall. */
function retiredListCard(state) {
  const h = retiredFrom(state);
  if (!h) return '';
  const b = branchOf(h);
  const pay = state.retirement.pensions.find((p) => p.id === 'military');
  const age = state.character.age;
  const recallAge = recallMaxAge(state, retiredFrom(state)?.nation);
  const recallable = age < recallAge;
  return card('Retired List', `${kv([
    ['Rank', `${b.icon} ${esc(h.rankTitle)} (Ret.), ${esc(b.name)}`],
    ['Service', `${h.yearsOfService} years, retired at ${h.endAge}`],
    pay ? ['Retired pay', `${money(Math.round(pay.annual * (pay.colaFactor ?? 1)))}/yr${pay.startAge > age ? ` from age ${pay.startAge}` : ''}`] : null,
    ['Recall', recallable ? `Liable to recall until ${recallAge}` : 'No longer liable to recall'],
  ].filter(Boolean))}
    <p class="fine">Retirees don't enlist again as recruits. A retiree can volunteer for recall to active duty at their retired grade; retired pay stops while serving and is recomputed on retiring again.</p>
    <div class="action-grid">${secondCareerButton(state)}${button('🎖️ Volunteer for recall', 'military.recall', { variant: 'small', disabled: !recallable || Boolean(state.yearly['military.recall']), hint: recallable ? 'Likelier in wartime' : `Under ${recallAge}` })}</div>`, { icon: '🎖️', accent: 'green' });
}

/** The private military contract market (PmcContracts.js): visible to every veteran and ex-cop. */
export function contractMarketCard(state) {
  const p = state.pmc;
  const ok = pmcEligibility(state);
  const veteran = (state.military?.history ?? []).length || p;
  if (!veteran && !ok.ok) return '';
  const c = p?.contract;
  const offers = ok.ok && !c ? pmcOffers(state) : [];
  return card('🪖 Contract Work', `
    ${kv([['Reputation', `${p?.rep ?? 0}`], ['Contracts done', String(p?.done?.length ?? 0)], state.career?.job?.professionId === 'privateMilitary' ? ['On the books at', esc(state.career.job.employer.name)] : null])}
    ${c ? `<p>${c.icon} <b>${esc(c.title)}</b> — ${flagImg(c.place) || ''} ${esc(COUNTRIES[c.place]?.name ?? c.place)} · ${c.days} days at ${money(c.rate)}/day${c.lead ? ' · team leader' : ''}. Pays out at year's end.</p>` : ''}
    ${!ok.ok ? `<p class="fine">${esc(ok.reason)}.</p>` : ''}
    ${offers.length ? `<ul class="job-list">${offers.map((o) => `<li class="job-row"><span class="job-icon">${o.icon}</span><div class="job-info"><b>${esc(o.title)}</b><small>${flagImg(o.place) || ''} ${esc(COUNTRIES[o.place]?.name ?? o.place)} · ${o.days} days · ${money(o.rate)}/day (≈${money(o.rate * o.days)}) · risk ${pmcRisk(o)}${o.lead ? ' · team leader' : ''}${o.war ? ' · war zone' : ''}</small></div>${button('Sign', 'pmcContracts.take', { arg: o.id, variant: 'small' })}</li>`).join('')}</ul>` : ''}
    ${(p?.done ?? []).length ? `<p class="fine">Past contracts: ${p.done.slice(-4).map((d) => `${esc(d.title)} (${d.age})`).join(' · ')}</p>` : ''}
    <p class="fine">Taking a contract puts you on a firm's books; reputation from finished contracts moves you up to team leader, detail leader and program manager.</p>`, { icon: '🪖', accent: 'yellow' });
}

/** The merchant marine reserve: inactive in peace, called up at any age in war (MerchantReserve.js). */
export function merchantReserveCard(state) {
  const s = reserveStanding(state);
  const r = state.merchantReserve;
  if (!s && !r?.served?.length) return '';
  const war = s && warIn(state, s.nation);
  const live = war && war.phase !== 'ceasefire' && (war.intensity >= 2 || war.mobilized);
  const m = r?.mobilized;
  const status = s?.sso ? (s.active ? 'Mobilized with the Navy' : 'Navy Reserve officer — drills each year, mobilized in war') : m ? `Mobilized for ${esc(m.war)} · ${m.voyages} voyage${m.voyages === 1 ? '' : 's'}` : s?.commissioned ? 'Active — academy staff commission' : live ? 'Liable to call-up' : 'Inactive (peacetime)';
  const sso = s && !s.sso ? ssoEligibility(state) : null;
  return card('⚓ Merchant Marine Reserve', `
    ${s ? `<p>${militaryInsignia(s.code, s.nation, { branch: 'navy' })} <b>${esc(s.rank.title)}</b> · ${esc(s.name)}</p>` : ''}
    ${kv([['Status', status], ['Called up', 'In wartime, at any age']])}
    <div class="toggle-row">${live && !m && !s?.sso ? button('🚢 Volunteer for the sealift', 'merchantReserve.volunteer', { variant: 'small' }) : ''}${sso ? button('⚓ Take a Navy Reserve commission', 'merchantReserve.joinSso', { variant: 'small', disabled: !sso.ok, hint: sso.ok ? 'Strategic Sealift Officer: drills, a pension, sealift orders in war' : sso.reason }) : ''}</div>
    ${(r?.served ?? []).length ? `<p class="fine">Wartime service: ${r.served.map((w) => `${esc(w.war)} (${w.from}–${w.to}, ${w.voyages} voyages)`).join(' · ')}</p>` : ''}
    <p class="fine">${s?.sso ? 'As a sealift officer your reserve service runs through the Military tab: drills, evaluations, promotions, a reserve pension, and mobilization in wartime to crew the sealift ships. Your sailing career carries on beside it.' : 'Seafarers and maritime academy graduates are a wartime reserve: their ships are requisitioned and they sail under naval orders. Licensed officers can instead take a Navy Reserve commission as Strategic Sealift Officers. Academy faculty and staff hold reserve commissions year-round.'}</p>`, { icon: '⚓', accent: m ? 'red' : 'blue' });
}

/** Coup plots (serving officers) and foreign-army contracts (retired officers): Kingmakers.js. */
function kingmakerCard(state) {
  const a = state.foreignAdvisor;
  if (a) {
    return card(`${flagImg(a.cc) || ''} Building the ${esc(COUNTRIES[a.cc]?.name ?? a.cc)} Armed Forces`, `
      ${kv([['Post', esc(a.title)], ['Year', `${a.years} of ${a.term}`], ['Salary', `${perYear(a.salary)}, tax-free`]])}
      ${meter(a.readiness, { label: '🎯 Readiness' })}
      <div class="toggle-row">
        ${button('🎯 Field exercise', 'kingmakers.train', { variant: 'small', disabled: Boolean(state.yearly['kingmakers.train']) })}
        ${a.college ? '' : button('🏫 Found a staff college', 'kingmakers.college', { variant: 'small' })}
        ${button('🧹 Purge the ghost soldiers', 'kingmakers.purge', { variant: 'small', disabled: Boolean(state.yearly['kingmakers.purge']), hint: 'Risky' })}
        ${button('🚪 Resign', 'kingmakers.resignAdvisor', { variant: 'small ghost' })}
      </div>`, { icon: '🎖️', accent: 'green' });
  }
  if (canAdvise(state).ok) {
    return card('Foreign Armies Hiring', `<p class="fine">Retired officers are hired to build developing countries' forces: a contract general's rank and a tax-free salary.</p>
      <div class="toggle-row">${clientOffers(state).map((cc) => button(`${flagImg(cc)} ${esc(COUNTRIES[cc].name)}`, 'kingmakers.advise', { arg: cc, variant: 'small' })).join('')}</div>`, { icon: '🎖️' });
  }
  if (!canPlot(state).ok) return '';
  const p = state.regime?.plot;
  return card('🤫 The Conspiracy', `
    <p class="fine">The army here has taken power before. An officer with friends in the right units could do it again — if no one talks.</p>
    ${p ? meter(p.support, { label: '🪖 Support among the officers' }) : ''}
    <div class="toggle-row">
      ${button(p ? '🤫 Widen the circle' : '🤫 Sound out fellow officers', 'kingmakers.plot', { variant: 'small', disabled: Boolean(state.yearly['kingmakers.plot']), hint: 'Each year risks discovery' })}
      ${p ? button('🪖 Strike now', 'kingmakers.strike', { variant: 'small danger' }) : ''}
      ${p ? button('🤐 Call it off', 'kingmakers.abandonPlot', { variant: 'small ghost' }) : ''}
    </div>`, { icon: '🪖', accent: 'red' });
}

/** The campaigns you served in (military/Campaigns.js). */
function campaignsCard(state, svc) {
  const list = [...(state.military.history ?? []).flatMap((h) => h.campaigns ?? []), ...(svc?.campaigns ?? [])];
  if (!list.length) return '';
  const seen = new Map();
  for (const c of list) if (!seen.has(c.id)) seen.set(c.id, c);
  const stars = (svc?.nation ?? 'US') === 'US' ? `<p class="fine">${battleStars({ campaigns: list })} battle star${battleStars({ campaigns: list }) === 1 ? '' : 's'} on your campaign medal.</p>` : '';
  return card('Campaigns', `<ul class="history">${[...seen.values()].map((c) => `<li>🎖️ <b>${esc(c.name)}</b> <small>${c.year}</small></li>`).join('')}</ul>${stars}`, { icon: '🗺️' });
}

export function militaryView(state) {
  const svc = state.military.service;
  const history = state.military.history.length
    ? card('Service Record', `<ul class="history">${[...state.military.history].reverse().map((h) => `<li>${militaryInsignia(h.rankCode, h.nation ?? null, { branch: h.branch, title: h.rankTitle })} <b>${branchOf(h).icon} ${esc(h.rankTitle)} (${h.rankCode})</b> · ${branchOf(h).name}${h.conscript ? ' (conscript)' : ''} ${h.component === 'reserve' ? 'Reserve' : ''} <small>${h.mos && MOS[h.mos] ? `${esc(MOS[h.mos].code)} ${esc(MOS[h.mos].title)} · ` : ''}age ${h.startAge}–${h.endAge}, ${h.yearsOfService} yrs, ${h.deployments} deployments — ${DISCHARGE_LABEL[h.discharge]}${h.brevet ? ` · brevet ${esc(h.brevet)}` : ''}${h.gurkha ? ` · 🗡️ ${h.gurkha === 'GB' ? 'Brigade of Gurkhas' : 'Gorkha Rifles'}${h.settlement ? ' · settled in Britain' : ''}${h.gurkhaPension ? ' · Gurkha pension' : ''}` : ''}${h.legion ? ' · 🎖️ Légion étrangère' : ''}</small></li>`).join('')}</ul>${state.military.liability ? `<p>📋 <b>${esc(state.military.liability.name)}</b>: liable to recall as a ${esc(state.military.liability.rankTitle)} until ${state.military.liability.untilAge}${state.military.liability.recalled ? ' (recalled once already)' : ''}.</p>` : ''}<p class="fine">Retired pay${(state.military.history.at(-1)?.nation ?? 'US') === 'US' ? ' and VA benefits' : ' and any war pension'} appear under 💰 Money → Retirement.</p>`, { icon: '🗂️' })
    : '';
  const deserter = state.military.deserter
    ? card('Wanted: Desertion', `<p class="neg">You deserted the ${esc(branchOf(state.military.deserter).name)} at age ${state.military.deserter.age}. ${state.military.deserter.nation && state.military.deserter.nation !== 'US' ? 'A warrant' : 'A federal warrant'} stays open — desertion has no statute of limitations. If you're caught: court-martial, prison and a dishonorable discharge.</p>`, { icon: '🏃', accent: 'red' })
    : '';
  if (!svc) return `${deserter}${selectiveServiceCard(state)}${retiredListCard(state)}${veteranCard(state)}${retiredFrom(state) ? '' : recruitingOffice(state)}${contractMarketCard(state)}${merchantReserveCard(state)}${kingmakerCard(state)}${foreignCommissionCard(state)}${foreignForcesCard(state)}${homeWarCard(state)}${history}`;

  const branch = branchOf(svc);
  const rank = rankOf(svc);
  const outlook = promotionOutlook(svc);
  // The ladder in the titles of the day (period ranks, a women's corps).
  const titles = branch[svc.track].map((_, i) => rankOf({ ...svc, grade: i, acting: false, fiveStar: false }).title);
  const ocsNeed = officerEducation(state, Boolean(svc.nation));
  const canOcs = !ocsNeed.level || meetsEducation(state, { level: ocsNeed.level });
  return `${kingmakerCard(state)}${crewCard(state)}${doctrineCard(state)}${card(branch.name, `
    <div class="job-head">
      ${rankBadge(rank.code, rank.title, svc.grade / rank.max, { icon: branch.icon, insignia: militaryInsignia(rank.code, svc.nation ?? null, { branch: svc.branch, title: rank.title }) })}
      <div class="job-meta">
        <p>${chip(svc.component === 'active' ? '🪖 Active Duty' : '🏡 Reserve', svc.component === 'active' ? 'cyan' : 'green')} ${chip(`${SPECIALTIES[svc.specialty].icon} ${esc(specialtyName(svc))}`)} ${chip({ officer: 'Officer', warrant: 'Warrant Officer' }[svc.track] ?? 'Enlisted')} ${svc.direct ? chip(`🎓 Direct commission · ${esc(DIRECT_COMMISSIONS[svc.direct].name)}`, 'green') : ''} ${svc.clearance ? chip(`${CLEARANCES[svc.clearance].icon} ${CLEARANCES[svc.clearance].name}`, 'cyan') : ''} ${svc.deploymentRequested ? chip('✋ Deployment requested', 'warn') : ''}</p>
        ${kv([
          ['Base pay', `${money(annualActivePay(svc))}/yr${svc.component === 'reserve' ? ' (active rate)' : ''}`],
          ['Service', `${svc.yearsOfService} yrs`],
          ['Size of force', esc(SIZE_LABEL[forceSizeOf(svc.nation ?? 'US')])],
          ['Time in grade', `${svc.yearsInGrade} yrs`],
          ['Contract', svc.contractYearsLeft > 0 ? `${svc.contractYearsLeft} yrs left` : 'Up for renewal'],
          [svc.component === 'reserve' ? 'Home unit' : 'Duty station', svc.component === 'reserve' ? 'Drills near home' : svc.overseas ? `🌍 ${esc(svc.overseas.base)}, ${esc(svc.overseas.country)} (${svc.overseas.accompanied ? 'accompanied' : 'unaccompanied'}, until ${svc.overseas.until})` : esc(svc.station ?? 'Initial training')],
          ['Deployments', `${svc.deployments} (${svc.combatTours} combat)`],
          svc.reports?.length ? [`Last ${reportName(svc)}s`, svc.reports.slice(-3).map((r) => `<span class="${r.block === 'Most Qualified' ? 'pos' : r.block === 'Not Qualified' ? 'neg' : ''}">${esc(r.block)}</span>`).join(' · ')] : null,
          ['Retirement', svc.retirementPlan === 'brs' ? 'Blended (2%/yr + matched TSP)' : svc.retirementPlan === 'legacy' ? 'Legacy (2.5%/yr at 20)' : 'Legacy until year 2'],
          ['Wounds', svc.wounds ? `<span class="neg">${svc.wounds}</span>` : '0'],
          reserveAfter(svc) ? ['After you leave', esc(reserveAfter(svc))] : null,
          svc.disciplinary ? ['Disciplinary', `<span class="neg">${svc.disciplinary}${svc.njp?.length ? ` · ${svc.njp.length} ${svc.nation ? 'summary punishment' : 'Article 15'}${svc.njp.length > 1 ? 's' : ''}` : ''}${svc.courtsMartial ? ` · ${svc.courtsMartial} court-martial` : ''}${svc.reprimand ? ' · reprimand on file' : ''}</span>`] : null,
          svc.track === 'officer' && svc.grade >= 6 ? null : ['Up-or-out', `${svc.track === 'officer' && UP_OR_OUT_GRADES.includes(svc.grade) ? `${svc.passovers ?? 0}/${PASSOVER_LIMIT} non-selections · ` : ''}${Number.isFinite(serviceLimit(svc)) ? `max ${serviceLimit(svc)} yrs${svc.track === 'enlisted' ? '' : ` commissioned service (${commissionedYears(svc)} so far)`} at this grade` : 'no tenure limit (serve to age 62)'}${svc.sanctuary ? ' · sanctuary to 20' : ''}`],
          svc.conscript ? null : (() => { const r = retirementOutlook(state, svc); return Number.isFinite(r.years) ? ['Mandatory retirement', `${r.years ? `in ${r.years} yr${r.years > 1 ? 's' : ''}` : '<span class="neg">this year</span>'} (${esc(r.reason)})${svc.track === 'officer' && svc.grade >= 6 ? ' · at least 5 years in each star; a command is served out' : ''}`] : null; })(),
        ])}
      </div>
    </div>
    ${meter(svc.eval, { label: '📋 Evaluation' })}
    <p class="promo ${outlook.eligible ? 'ready' : ''}">${outlook.eligible ? `🌟 Board-eligible for ${esc(titles[svc.grade + 1])}` : `🪜 Next grade: ${esc(outlook.reason)}`}${flagNote(svc)}</p>
    ${ladder(titles.map((t, i) => { const code = gradeCode(svc, svc.track, i); return { title: t, sub: code, badge: militaryInsignia(code, svc.nation ?? null, { branch: svc.branch, title: t }) }; }), svc.grade, { compact: true })}
    <div class="action-grid">
      ${button('🏃 Extra PT', 'military.pt', { hint: '+Fitness, +Eval' })}
      ${button('🫡 Volunteer for Duty', 'military.extraDuty', { hint: 'Once/yr, +Eval' })}
      ${button(svc.deploymentRequested ? '✋ Withdraw Request' : '✈️ Request Deployment', 'military.requestDeployment', { hint: svc.component === 'reserve' ? 'Volunteer for mobilization' : 'Higher deploy odds' })}
      ${svc.track === 'enlisted' ? button(ocsName(state) === 'OCS' ? '🎓 Apply to OCS' : '🎓 Seek a commission', 'military.applyOCS', { hint: canOcs ? 'Become an officer' : `Needs ${ocsNeed.label}`, disabled: !canOcs }) : ''}
      ${button(svc.component === 'active' ? '🏡 Transfer to Reserves' : '🪖 Go Active Duty', 'military.switchComponent', { hint: svc.yearsOfService < 2 ? 'After 2 yrs' : 'Resets contract', disabled: svc.yearsOfService < 2 })}
      ${((g) => button('🎓 Transfer GI Bill', 'military.transferGiBill', { hint: g.ok ? 'To your children · +4 yrs' : g.reason, disabled: !g.ok }))(giBillTransferEligibility(state))}
      ${button('🎖️ Retire', 'military.retire', { hint: stopLoss(state, svc) ? `Not while the war is on (${holdName(state, svc)})` : `${retirementYearsFor(svc)}+ yrs · ×${pensionMultiplier(state).toFixed(2)} pension`, disabled: svc.yearsOfService < retirementYearsFor(svc) || stopLoss(state, svc) })}
      ${button('🚪 Leave the Service', 'military.leaveService', { variant: 'danger', hint: 'Early separation, objector status or desertion', disabled: Boolean(state.yearly['military.leave']) })}
    </div>
    ${transferForm(state)}
    <div class="rack-inline">${ribbonRack(militaryHonors(state))}</div>`, { icon: branch.icon, accent: 'green' })}${transitionCard(state, svc)}${campaignsCard(state, svc)}${homeWarCard(state)}${commandCard(state)}${wearCard(state)}${unitCard(state, svc)}${equipmentCard(state, 'military')}${assignmentsCard(state, svc)}${peacekeepingCard(state, svc)}${guardsCard(state)}${juntaCard(state)}${careerFieldCard(state, svc)}${schoolsCard(state, svc)}${specialOpsCard(state, svc)}${history}`;
}

function certList(state, serviceId) {
  // Certifications that don't exist yet aren't offered; a line says when the first comes.
  const later = SERVICES[serviceId].credentials.filter((id) => !credentialExists(state, id));
  const note = later.length ? `<li class="fine">${later.length === SERVICES[serviceId].credentials.length ? 'No formal certifications yet: you learn on the job' : `${later.length} more certification${later.length === 1 ? '' : 's'} to come`} (the first from about ${Math.min(...later.map((id) => CREDENTIAL_FROM[id] ?? 9999))}).</li>` : '';
  return SERVICES[serviceId].credentials.filter((id) => credentialExists(state, id)).map((id) => {
    const c = getCredential(id);
    if (hasCredential(state, id)) return `<li class="cert done">${c.icon} ${esc(c.name)} ✓</li>`;
    const elig = pursueEligibility(state, id);
    const sponsor = findSponsor(state, c);
    const payer = elig.payer === 'sponsor' ? `${sponsor.label} pays` : elig.ok ? (c.cost ? `You pay $${c.cost.toLocaleString()}` : 'Free') : elig.reason;
    return `<li class="cert">${c.icon} ${esc(c.name)}
      ${button(c.trainingYears ? 'Enroll' : 'Train', 'credentials.pursue', { arg: id, disabled: !elig.ok, variant: 'tiny', title: elig.reason ?? '' })}
      <span class="${elig.ok ? 'fine' : 'why'}">${esc(payer)}</span></li>`;
  }).join('') + note;
}

export function emergencyView(state) {
  const open = SERVICE_LIST.filter((svc) => !state.emergency[svc.id] && serviceOpen(state, svc.id).ok).map((svc) => {
    const check = joinEligibility(state, svc.id);
    const top = svc.ranks[svc.ranks.length - 1].title;
    return `<li class="job-row ${check.ok ? '' : 'locked'}">
      <span class="job-icon" aria-hidden="true">${svc.icon}</span>
      <div class="job-info"><b>${esc(svc.name)}</b><small>${esc(svc.ranks[0].title)} → ${esc(top)} · ${svc.minAge}+ · ${Object.entries(svc.requirements).map(([k, v]) => `${v}+ ${k}`).join(', ')} · ${svc.callsPerYear[0]}–${svc.callsPerYear[1]} calls/yr${svc.stipendPerCall ? ` · $${svc.stipendPerCall}/call` : ' · unpaid'}</small></div>
      ${button('Join', 'emergency.join', { arg: svc.id, disabled: !check.ok, variant: 'small' })}
      ${check.ok ? '' : `<span class="why">${esc(check.reason)}</span>`}
    </li>`;
  }).join('');
  // Your services, longest first: the first opens, the others fold to their rank (each drawn when opened).
  const cards = SERVICE_LIST.filter((svc) => state.emergency[svc.id]).sort((a, b) => (state.emergency[b.id].years ?? 0) - (state.emergency[a.id].years ?? 0)).map((svc, i) => {
    const member = state.emergency[svc.id];
    const rank = rankOfMember(svc.id, member);
    const next = nextRankStatus(state, svc.id, member);
    const nextXp = next.next?.xp ?? member.xp;
    return card(svc.name, () => `
      <div class="job-head">
        ${rankBadge(`RANK ${member.rankIndex + 1}`, rank.title, member.rankIndex / (svc.ranks.length - 1), { icon: svc.icon, insignia: volunteerInsignia(svc.id, member.rankIndex, state.character.countryId ?? 'US') })}
        <figure style="margin:0;text-align:center">${uniformSvg(state, { volunteer: { serviceId: svc.id, rankIndex: member.rankIndex, top: svc.ranks.length - 1 }, small: true })}</figure>
        ${((e) => (e ? `<figure style="margin:0;text-align:center;max-width:90px">${e.svg}<figcaption class="fine muted">${esc(e.label)}</figcaption></figure>` : ''))(volunteerEmblem(state, svc.id, member.rankIndex, svc.ranks.length - 1))}
        <div class="job-meta">
          <p class="muted">${esc(member.unit)} ${member.onLeave ? chip('🪖 Military leave', 'warn') : ''}</p>
          ${kv([['Years', member.years], ['Calls run', member.calls.toLocaleString()], ['Lives saved', member.saves], ['Injuries', member.injuries], ['Unit training budget', `$${member.budget.left.toLocaleString()} left`], member.complaints ? ['Complaints', `<span class="neg">${member.complaints}/3</span>`] : null])}
        </div>
      </div>
      ${next.next ? meter(member.xp, { max: nextXp, label: `XP → ${esc(next.next.title)}`, suffix: ` / ${nextXp}`, tone: next.ready ? 'good' : 'mid' }) : '<p class="promo ready">⭐ Highest rank achieved</p>'}
      ${next.next && !next.ready ? `<p class="promo">🪜 Needs: ${esc(next.reason)}</p>` : ''}
      ${ladder(svc.ranks.map((r) => ({ title: r.title, sub: `${r.xp} XP` })), member.rankIndex, { compact: true })}
      ${volunteerOrgSection(state, svc, member)}
      ${usCompanyLife(state, svc, member)}
      ${member.k9 ? `<div class="k9">🐕 <b>K9 ${esc(member.k9.name)}</b> · ${esc(member.k9.breed)}, age ${member.k9.age}</div>` : ''}
      ${disclosure(`emergency.certs.${svc.id}`, '📜 Certifications', `<ul class="certs">${certList(state, svc.id)}</ul>`, { count: `${svc.credentials.filter((id) => hasCredential(state, id)).length}/${svc.credentials.filter((id) => credentialExists(state, id)).length} earned` })}
      ${PATHWAYS[svc.id] ? `<p class="fine">💼 Experienced members get offered paid work${PATHWAYS[svc.id].gig ? ` (${esc(PATHWAYS[svc.id].gig.label.toLowerCase())})` : ''}${PATHWAYS[svc.id].jobs.length ? ` and job offers in ${PATHWAYS[svc.id].jobs.map((id) => esc(getProfession(id).name)).join(' or ')}` : ''}.</p>` : ''}
      <div class="action-grid">
        ${button('🏋️ Extra Training', 'emergency.train', { arg: svc.id, hint: '+25 XP, once/yr', disabled: member.onLeave })}
        ${button('📟 Pick Up Shifts', 'emergency.shift', { arg: svc.id, hint: 'More calls, +XP', disabled: member.onLeave })}
        ${BRIDGES[svc.id] && state.career.job?.professionId !== BRIDGES[svc.id] ? button(`💼 Apply for a career post`, 'emergency.applyCareer', { arg: svc.id, hint: `${esc(getProfession(BRIDGES[svc.id]).name)} · your years count`, disabled: member.onLeave || !volunteerHireCheck(state, BRIDGES[svc.id]).ok }) : ''}
        ${button('🚪 Resign', 'emergency.resign', { arg: svc.id, variant: 'danger' })}
      </div>`, { icon: svc.icon, accent: { fire: 'red', police: 'blue', ambulance: 'cyan', wildland: 'green', auxiliary: 'blue' }[svc.id] ?? 'orange', open: i === 0, summary: esc(rank.title) });
  }).join('');
  const gear = SERVICE_LIST.filter((svc) => state.emergency[svc.id]).map((svc) => equipmentCard(state, `vol.${svc.id}`, { open: false })).join('');
  const extras = usJoinExtras(state);
  const join = open || extras ? card('Join a Service', `<p class="muted">Volunteer and reserve services run alongside your job, school or military reserve duty. Certifications you earn here count toward paid careers — and units often hire their own volunteers for paid gigs and jobs.</p>${cards ? disclosure('emergency.join', 'Join another service', `<ul class="job-board">${open}</ul>`) : `<ul class="job-board">${open}</ul>`}${extras}`, { icon: '🚨' }) : '';
  const history = state.emergency.history.length
    ? card('Past Service', `<ul class="history">${[...state.emergency.history].reverse().map((h) => `<li><b>${SERVICES[h.serviceId].icon} ${esc(h.rankTitle)}</b> · ${esc(h.unit)} <small>${h.mos && MOS[h.mos] ? `${esc(MOS[h.mos].code)} ${esc(MOS[h.mos].title)} · ` : ''}age ${h.startAge}–${h.endAge}, ${h.calls} calls, ${h.saves} saves — ${esc(h.reason)}</small></li>`).join('')}</ul>`, { icon: '🗂️' })
    : '';
  return `${cards ? `<div class="grid-2">${cards}</div>` : ''}${gear}${join}${history}<p class="fine">National service, the State Guard, disaster teams and veterans posts are on the 🤝 Civic Service tab.</p>`;
}

/** Your unit: billet, chain of command, the people you lead, readiness, command tours. */
/** Colonels, generals and admirals: the command or staff post, its readiness, the record. */
function seniorCard(state, svc) {
  const p = svc.post;
  const rec = svc.flagRecord;
  if (!p && !rec) return '';
  const history = rec?.commands?.length ? `<ul class="history">${rec.commands.map((c) => `<li>🎖️ ${esc(c.title)} <small class="${c.result === 'poor' ? 'neg' : 'pos'}">${c.result}</small></li>`).join('')}</ul>` : '';
  return card(p ? esc(`${p.title}${p.unit ? `, ${p.unit}` : ''}`) : 'Senior Command', `
    ${p ? `<p>${chip(p.kind === 'command' ? '🎖️ Command' : '🗂️ Staff', p.kind === 'command' ? 'honor' : '')} ${chip(`Tour ends at age ${p.untilAge}`)}</p>` : ''}
    ${p?.kind === 'command' ? meter(p.readiness, { label: '🛡️ Command readiness' }) : ''}
    ${history}
    <p class="fine">From colonel up, a career is a run of two- and three-year posts: command if a board picks you, staff if not. Each year in command brings a decision. Readiness follows your choices and the defense budget; an excellent command earns the next star, a failed one gets you relieved.${rec?.relieved ? ' <span class="neg">You have been relieved of command once.</span>' : ''}</p>`, { icon: '⭐', accent: 'yellow' });
}

/** Where your unit sits: arm, strength, the formations above it, its lineage and battle honours. */
function orderOfBattle(v) {
  const f = v.formation;
  if (!f) return '';
  const swatch = f.colour ? `<span title="${esc(f.colour.name)}" style="display:inline-block;width:.8em;height:.8em;border-radius:2px;border:1px solid #0004;background:${f.colour.hex};vertical-align:-1px"></span> ` : '';
  const chips = [
    f.arm ? chip(`${swatch}${esc(f.arm)}${f.colour ? ` <small class="muted">${esc(f.colour.name)}</small>` : ''}`) : '',
    f.strength?.authorised ? chip(`👥 ${f.strength.present} of ${f.strength.authorised} · ${f.category === 'C' ? 'cadre unit (category C)' : f.category ? `readiness category ${f.category}` : f.strength.war ? 'war establishment' : 'peace establishment'}`, f.strength.present < f.strength.authorised * 0.6 ? 'warn' : '') : '',
    f.raised ? chip('⏳ Raised for the war', 'warn') : '',
  ].filter(Boolean).join(' ');
  const chainList = [`<li><b>${esc(v.org.name)}</b></li>`, ...f.chain.map((l) => `<li><small class="muted">${esc(l.word)}</small> ${esc(l.name)}</li>`)].join('');
  const L = v.lineage;
  const lineage = L ? `<p class="fine">Lineage: first raised ${L.founded}.${L.formerNames.length ? ` Formerly ${L.formerNames.map((n) => `${esc(n.name)} (from ${n.from})`).join('; ')}.` : ''}${L.amalgamated.length ? ` Amalgamated from ${L.amalgamated.map((a) => `${esc(a.name)} (to ${a.until})`).join(', ')}.` : ''}</p>${L.honours.length || f.honoursHere.length ? `<p class="fine">🎌 Battle honours: ${[...L.honours.map(esc), ...f.honoursHere.filter((h) => !L.honours.includes(h)).map((h) => `<b>${esc(h)}</b> ★`)].join(' · ')}</p>` : ''}` : f.honoursHere.length ? `<p class="fine">🎌 Campaigns with the unit: ${f.honoursHere.map((h) => `<b>${esc(h)}</b>`).join(' · ')}</p>` : '';
  return `${chips ? `<p>${chips}</p>` : ''}${disclosure('military.oob', '🗺️ Order of battle and lineage', `<ul class="history">${chainList}</ul>${lineage}<p class="fine">Postings: ${esc(f.cycle.text)}.</p>`)}`;
}

function unitCard(state, svc) {
  if (svc.track === 'officer' && svc.grade >= 5 && (svc.post || svc.flagRecord)) return seniorCard(state, svc);
  const v = unitView(state, svc);
  if (!v) return '';
  const left = LEADER_ACTIONS - (state.yearly['military.lead'] ?? 0);
  const iLead = leads(v.billet);
  const njpWord = svc.nation ? 'Discipline' : 'Article 15';
  const chain = v.chain.map((c) => `<li><small class="muted">${esc(c.label)}</small> <b>${esc(c.person.rank)} ${esc(c.person.name)}</b></li>`).join('');
  const team = v.team.map((p) => `<li class="report-row"><div><b>${esc(p.rank)} ${esc(p.name)}</b> <small class="muted">${esc(p.title.split(' — ')[1] ?? '')} · performance ${p.performance} · trusts you ${p.rel}%${p.discipline ? ` · ${p.discipline} disciplinary` : ''}${p.awards ? ` · ${p.awards} award${p.awards > 1 ? 's' : ''}` : ''}</small></div>
    ${iLead ? `<div class="toggle-row">${button('🗣️ Counsel', 'military.counsel', { arg: p.id, variant: 'tiny', disabled: left <= 0 })}${button('🎖️ Award', 'military.award', { arg: p.id, variant: 'tiny', disabled: left <= 0, hint: canImposeNjp(v.billet) ? 'You approve it' : 'Recommend to your commander' })}${isNcoLeader(v.billet) ? button('🏋️ Corrective training', 'military.correct', { arg: p.id, variant: 'tiny', disabled: left <= 0 }) : ''}${p.track === 'enlisted' && p.grade < 3 ? button('⬆️ Promote', 'military.promote', { arg: p.id, variant: 'tiny', disabled: left <= 0, hint: canImposeNjp(v.billet) || ['firstSergeant', 'csm'].includes(v.billet) ? 'Your call' : 'Recommend it' }) : ''}${button(canImposeNjp(v.billet) ? `⚖️ ${njpWord}` : `⚖️ Recommend ${njpWord}`, 'military.njp', { arg: p.id, variant: 'tiny danger', disabled: left <= 0 })}</div>` : ''}</li>`).join('');
  return card(esc(v.org.name), `
    <p>${chip(`🎖️ ${esc(billetTitle(svc, v.billet))}`, v.command ? 'honor' : '')} ${chip(esc(v.dept.name))}${v.command ? ` ${chip(`Command tour ends at age ${v.command.until}`, 'warn')}` : ''}</p>
    ${meter(v.readiness, { label: '🛡️ Unit readiness' })}
    <h4 class="sub">Chain of command</h4><ul class="history">${chain || '<li class="muted">You answer to higher headquarters.</li>'}</ul>
    ${orderOfBattle(v)}
    ${v.team.length ? `<h4 class="sub">${iLead ? 'Your soldiers' : 'Your team'}</h4><ul class="history">${team}</ul>` : ''}
    ${disclosure('military.chart', '🗂️ Unit organisation chart', orgTree(unitChart(state, svc), { badge: (n) => (n.track ? militaryInsignia(gradeCode(svc, n.track, n.grade), svc.nation ?? null, { branch: svc.branch }) : '') }))}
    <p class="fine">${iLead ? `${left > 0 ? `${left} leadership action${left > 1 ? 's' : ''} left this year.` : 'No leadership actions left this year.'} Readiness of the people you lead counts toward your evaluation. ` : ''}Command posts are filled by selection boards, one at a time; commanding well is what gets you promoted. NCOs run training, discipline and junior promotions.</p>`, { icon: '🪖' });
}

/** The district: stations, neighbouring agencies, contracts and paid staff. */
function districtSection(state, svc, org, lead, left) {
  const g = growthOf(svc.id);
  const d = org.district;
  if (!g || !d) return '';
  const act = (label, action, arg, kind, hint) => { const c = growthCheck(state, org, kind, arg); return button(label, action, { arg: `${svc.id}:${arg ?? ''}`, variant: 'tiny', disabled: !lead || left <= 0 || !c.ok, hint: c.ok ? (c.odds ? `≈${Math.round(c.odds * 100)}% · ${hint ?? ''}` : hint ?? '') : c.reason }); };
  const neighbors = d.neighbors.map((n) => `<li class="report-row"><div><b>${esc(n.name)}</b> <small class="muted">${n.members} members · readiness ${n.readiness}% · ${money(n.funds)}${struggling(n) ? ' · <span class="neg">struggling</span>' : ''}</small></div>${lead ? act('🤝 Propose a merger', 'emergency.mergeAgency', n.id, 'merge', 'Their members vote') : ''}</li>`).join('');
  const parent = org.parent;
  const contracts = d.contracts.map((c) => `<li>📄 ${esc(c.name)} · ${money(c.annual)}/yr until age ${c.until} · needs ${c.minReadiness}% readiness</li>`).join('');
  const paid = d.paid.map((p) => `<li>💼 ${esc(org.people[p.personId]?.name ?? 'Vacant')} — ${esc(p.role)} · ${perYear(p.salary)}${p.parentPaid ? ` <small class="muted">(paid by ${esc(parent?.name ?? 'the parent service')})</small>` : ''}</li>`).join('');
  const bids = lead && !parent ? g.contracts.filter((c) => !d.contracts.some((x) => x.id === c.id)).map((c) => act(`📄 Bid: ${c.name}`, 'emergency.bidContract', c.id, 'contract', `${money(c.annual[0])}–${money(c.annual[1])}/yr`)).join('') : '';
  const hires = lead ? g.roles.map((r) => act(parent ? `💼 Ask for career staff: ${r.role.replace(/^Paid /, '')}` : `💼 Hire: ${r.role} (${money(r.salary)})`, 'emergency.hireStaff', r.id, 'hire', parent ? `${parent.name} pays them` : `Paid from funds and contracts${org.corp ? '' : ' · the agency incorporates'}`)).join('') : '';
  const growth = lead ? `${g.stationCost ? act(`🏚️ Open a ${g.stationWord} (${money(stationShare(org, g))}${parent ? ' local share' : ''})`, 'emergency.openStation', '', 'expand', 'More coverage, calls and members — and a bigger standard fleet to equip') : ''}${g.paidChief && !d.paidChief && !parent ? act(`💰 Ask the board to make your post paid (${g.paidChief.title})`, 'emergency.paidChief', '', 'paidChief', `${money(chiefPay(state, g))}/yr${state.career?.job ? ' part-time' : ''}`) : ''}` : '';
  const board = org.corp ? `<p class="fine">🏢 ${esc(org.corp.kind)} since age ${org.corp.since}. Board: ${org.corp.board.map((b) => `${esc(b.name)} (${b.rel}%)`).join(', ')}. Employer on-costs, insurance and the audit come out of funds; ${money(fundsFloor(org))} is held back for next year.</p>` : '';
  const what = parent ? `A unit of ${esc(parent.name)}` : isCombination(org) ? 'A combination department (paid and volunteer)' : 'An all-volunteer agency';
  return disclosure(`emergency.district.${svc.id}`, parent ? '🗺️ Stations & staff' : '🗺️ District, contracts & paid staff', `
    <p class="fine">${what} · ${d.stations} station${d.stations > 1 ? 's' : ''}${d.absorbed?.length ? ` · absorbed ${esc(d.absorbed.join(', '))}` : ''}${d.paidChief ? ` · ${esc(g.paidChief.title)} (you)` : ''}</p>
    ${board}
    ${contracts || paid ? `<ul class="history">${contracts}${paid}</ul>` : `<p class="muted">${parent ? 'No career staff posted here: all volunteers.' : 'No contracts or paid staff yet: an all-volunteer agency.'}</p>`}
    ${growth || bids || hires ? `<div class="toggle-row">${growth}${bids}${hires}</div>` : ''}
    <h4 class="sub">Neighbouring ${parent ? 'units' : 'agencies'}</h4><ul class="history">${neighbors}</ul>
    <p class="fine">${parent ? `${esc(parent.name)} funds the unit and appoints its officers: there are no contracts to bid for, and career staff and new stations are asked for, not bought.` : 'Contracts pay every year while your readiness meets the county\'s standard. Paid staff raise readiness but payroll comes out of funds; an empty account means layoffs. Taking on payroll or a contract incorporates the agency, with a board of directors.'}</p>`, { count: `${d.stations} station${d.stations > 1 ? 's' : ''}${parent ? '' : ` · ${d.contracts.length} contract${d.contracts.length === 1 ? '' : 's'}`} · ${d.paid.length} paid` });
}

/** Your volunteer organization: officers (elected or appointed), members, and your powers if you lead it. */
function volunteerOrgSection(state, svc, member) {
  const org = state.orgs?.byId?.[member.orgId];
  if (!org) return '';
  const lead = leadsOrg(org, svc.id);
  const L = LEADERSHIP[svc.id];
  const left = CHIEF_ACTIONS - (state.yearly['emergency.lead'] ?? 0);
  const offs = officers(org, svc.ranks).map((o) => `<li><small class="muted">${esc(o.title)}${isElectedRank(svc.id, o.idx, org) ? ' · elected' : ''}</small> <b>${o.person === 'PLAYER' ? 'You' : o.person ? esc(o.person.name) : '<span class="muted">vacant</span>'}</b></li>`).join('');
  const members = roster(org).sort((a, b) => b.years - a.years).slice(0, 8).map((p) => `<li class="report-row"><div><b>${esc(p.name)}</b> <small class="muted">${esc(svc.ranks[p.rankIndex]?.title ?? '')}${p.paid ? ` · 💼 ${esc(p.paid)}` : ''} · ${p.years} yrs · trusts you ${p.rel}%${p.discipline ? ` · ${p.discipline} suspension${p.discipline > 1 ? 's' : ''}` : ''}</small></div>
    <div class="toggle-row">${button('🎖️ Recognize', 'emergency.commendMember', { arg: `${svc.id}:${p.id}`, variant: 'tiny', disabled: left <= 0 })}${button('⭐ Appoint', 'emergency.appointMember', { arg: `${svc.id}:${p.id}`, variant: 'tiny', disabled: left <= 0 })}${button('⚖️ Discipline', 'emergency.disciplineMember', { arg: `${svc.id}:${p.id}`, variant: 'tiny danger', disabled: left <= 0 })}</div></li>`).join('');
  const H = hqLeaders(state, org);
  const hqNote = H ? `<h4 class="sub">🏛️ ${esc(H.hq.name)} headquarters</h4><ul class="history">${[[H.hq.posts?.org?.title ?? 'Commissioner', H.head], [H.hq.posts?.operations?.title ?? 'Head of Operations', H.ops], ['Region Controller (your region)', H.controller], ['Volunteer Services Manager', H.volunteers]].filter(([, p]) => p).map(([t, p]) => `<li><small class="muted">${esc(t)}</small> <b>${esc(p.name)}</b></li>`).join('')}</ul><p class="fine">About ${H.staff.toLocaleString()} paid staff run the service's headquarters and regions: operations, training, logistics and volunteer support. Paid posts there are ${H.career === 'emergencyManagement' ? 'the Emergency Management career' : 'jobs in that career'}.</p><div class="toggle-row">${button('💼 Apply for a paid post at headquarters', 'career.apply', { arg: H.career, variant: 'small' })}</div>` : '';
  const electNote = org.parent ? `${esc(org.parent.name)} appoints the unit's officers as seats open.` : L?.elected.length ? `The membership elects its ${L.elected.map((i) => svc.ranks[i].title).join(' and ')} every two years (next at age ${org.nextElection}).` : 'Officer seats open when someone steps down.';
  return `${disclosure(`emergency.org.${svc.id}`, `🏛️ ${esc(org.name)}`, `<ul class="history">${offs}</ul><p class="fine">${electNote} Officer ranks need an open seat as well as experience; the number of seats follows the size of the unit (${Object.keys(org.people).length + 1} members, ${org.district?.stations ?? 1} station${(org.district?.stations ?? 1) > 1 ? 's' : ''}).</p>${hqNote}${lead ? `<h4 class="sub">Members</h4><ul class="history">${members}</ul>` : ''}`, { count: `${Object.keys(org.people).length + 1} members · readiness ${org.readiness}%` })}
    ${districtSection(state, svc, org, lead, left)}
    ${lead ? `<div class="action-grid">${button('📣 Recruit', 'emergency.recruit', { arg: svc.id, disabled: left <= 0 })}${button('🥞 Fundraiser', 'emergency.fundraise', { arg: svc.id, disabled: left <= 0, hint: `Funds ${money(org.funds)}` })}${(() => { const scheme = grantFor(state, org); return button(scheme ? '🏛️ Apply for a grant' : `🏛️ Ask ${esc(org.parent?.name ?? 'the parent')} for funding`, 'emergency.grant', { arg: svc.id, disabled: left <= 0 || Boolean(state.yearly?.[`equip.grant.vol.${svc.id}`]), hint: `${esc(scheme ?? 'Capital allocation')} · one round a year (shared with the equipment screen)` }); })()}</div><p class="fine">You lead ${esc(org.name)}: ${left} leadership action${left === 1 ? '' : 's'} left this year.</p>` : ''}`;
}

/** Special operations: your team if you're in one, else the selection courses open to you. */
function specialOpsCard(state, svc) {
  if (svc.sof) {
    const p = pipelineFor(svc, svc.sof.pipeline) ?? PIPELINES[svc.sof.pipeline];
    return card(p.name, `<p>${chip(`${p.icon} ${esc(p.badge)}`, 'honor')} ${chip(esc(svc.sof.unitName))}</p>
      ${kv([['Since age', svc.sof.since], ['Special pay', `${money(svc.sof.specialPay)}/yr`], ['Team missions', svc.sof.missions]])}
      <p class="fine">${esc(p.desc)} Low fitness or health (or age 45) rotates you back to a conventional unit.</p>
      <div class="action-grid">${button('🔁 Leave the teams', 'military.leaveSof', { variant: 'small' })}</div>`, { icon: p.icon, accent: 'yellow' });
  }
  const ids = pipelinesFor(svc);
  if (!ids.length) return '';
  const rows = ids.map((id) => {
    const p = pipelineFor(svc, id);
    const check = selectionEligibility(state, id);
    const tries = svc.selectionAttempts?.[id] ?? 0;
    return optionRow({ icon: p.icon, title: esc(p.name), sub: `${p.phases.map((ph) => esc(ph.name)).join(' → ')} · +${money(p.specialPay)}/yr`, meta: check.ok ? `About ${Math.round(courseOdds(state, id) * 100)}% finish${tries ? ` · attempt ${tries + 1} of ${MAX_ATTEMPTS}` : ''}` : esc(check.reason), tone: check.ok ? 'good' : 'warn', locked: !check.ok, action: button('Volunteer', 'military.volunteerSelection', { arg: id, disabled: !check.ok, variant: 'small' }) });
  }).join('');
  return card('Special Operations', disclosure('military.sof', 'Selection courses', `<p class="fine">Most volunteers wash out; you get ${MAX_ATTEMPTS} tries per course. Graduates join a special operations unit with special pay and their own missions.</p><ul class="job-board">${rows}</ul>`, { count: `${ids.filter((id) => selectionEligibility(state, id).ok).length} open` }), { icon: '🗡️' });
}

/** Professional military education (required for promotion) and skill qualifications (board points, special pay). */
function schoolsCard(state, svc) {
  const need = requiredPme(svc);
  const titleOf = (p) => branchOf(svc)[svc.track]?.[p.forGrade] ?? '';
  const schoolRow = (id, title, sub) => {
    const check = schoolEligibility(state, id);
    return optionRow({ icon: QUALS[id]?.icon ?? '🎓', title, sub, meta: check.ok ? `${Math.round(passOdds(state, id) * 100)}% to pass` : esc(check.reason), tone: check.ok ? 'good' : 'warn', locked: !check.ok, action: button('Attend', 'military.attendSchool', { arg: id, variant: 'small', disabled: !check.ok }) });
  };
  const done = Object.keys(svc.schools ?? {}).map((id) => chip(`${QUALS[id]?.icon ?? '🎓'} ${esc(QUALS[id] ? qualBadge(svc, id) : schoolName(svc, id))}`, QUALS[id] ? 'honor' : '')).join(' ');
  const pmeNext = need && !hasSchool(svc, need.id) ? `<ul class="job-board">${schoolRow(need.id, `⚠️ ${esc(schoolName(svc, need.id))}`, `Required before ${esc(titleOf(need))}. Your command offers seats when you're due.`)}</ul>` : '';
  const quals = Object.entries(QUALS).filter(([id]) => allSchoolsFor(svc).includes(id) && !hasSchool(svc, id));
  const open = quals.filter(([id]) => schoolEligibility(state, id).ok);
  const locked = quals.filter(([id]) => !schoolEligibility(state, id).ok);
  const qRow = ([id, q]) => schoolRow(id, esc(schoolName(svc, id)), `${esc(qualBadge(svc, id))}${q.pay ? ` · +${perYear(q.pay)}` : ''}`);
  if (!done && !pmeNext && !quals.length) return '';
  return card('Schools & Qualifications', `${done ? `<div class="chip-row">${done}</div>` : '<p class="muted">No schools yet.</p>'}
    ${pmeNext}
    ${open.length ? disclosure('military.quals', 'Courses you can take', `<ul class="job-board">${open.map(qRow).join('')}</ul>`, { count: open.length }) : ''}
    ${locked.length ? disclosure('military.qualsLocked', 'Not yet open to you', `<ul class="job-board">${locked.map(qRow).join('')}</ul>`, { count: locked.length }) : ''}
    <p class="fine">Leadership courses gate each promotion. Badges and tabs help at promotion boards, and some pay extra. One school a year.</p>`, { icon: '🎓' });
}

/** Special duty and broadening tours, enlisted commissioning programs and top posts. */
function assignmentsCard(state, svc) {
  if (svc.component !== 'active') return '';
  if (svc.topPost) return card('Senior Leadership', `<div class="next-step">⭐ You serve as <b>${esc(svc.topPost.title)}</b>: ${svc.topPost.yearsLeft} year${svc.topPost.yearsLeft === 1 ? '' : 's'} left in your term. You retire when it ends.</div>`, { icon: '⭐', accent: 'yellow' });
  if (svc.commissioning) return card('Commissioning Program', `<div class="next-step">🎓 <b>${esc(svc.commissioning.program)}</b>: college full-time on full pay. ${svc.commissioning.yearsLeft} year${svc.commissioning.yearsLeft === 1 ? '' : 's'} to graduation and your commission.</div>`, { icon: '🎓' });
  const current = svc.assignment ? `<div class="next-step">${ASSIGNMENTS[svc.assignment.id].icon} On assignment as <b>${esc(svc.assignment.name)}</b>${svc.assignment.schoolLeft ? ' (graduate school first)' : ''}: ${svc.assignment.yearsLeft} year${svc.assignment.yearsLeft === 1 ? '' : 's'} left. No deployments until it ends.</div>` : '';
  const done = Object.keys(svc.broadened ?? {}).map((id) => chip(`${ASSIGNMENTS[id].icon} ${esc(assignmentName(svc, id))}`, 'honor')).join(' ') + (svc.joint ? ` ${chip('🏢 Joint qualified', 'honor')}` : '');
  const offered = Object.entries(ASSIGNMENTS).filter(([id, a]) => a.track === svc.track && dutyFor(svc, id) && svc.broadened?.[id] == null);
  const rows = offered.map(([id, a]) => {
    const check = assignmentEligibility(state, id);
    const perks = [`${a.years}${a.degree ? ' + 2 school' : ''} yrs`, a.pay ? `+${perYear(a.pay)}` : null, a.joint ? 'joint credit' : null].filter(Boolean).join(' · ');
    return { ok: check.ok, html: optionRow({ icon: a.icon, title: esc(assignmentName(svc, id)), sub: `${esc(dutyFor(svc, id)?.desc ?? a.desc)} ${perks}`, meta: check.ok ? `About ${Math.round(Math.min(0.9, Math.max(0.1, 0.35 + (svc.eval - 60) / 60)) * 100)}% to be selected` : esc(check.reason), tone: check.ok ? 'good' : 'warn', locked: !check.ok, action: button('Apply', 'military.applyAssignment', { arg: id, variant: 'small', disabled: !check.ok }) }) };
  });
  const open = rows.filter((r) => r.ok);
  const commish = svc.track === 'enlisted' && commissioningProgram(svc) ? (() => {
    const check = commissioningEligibility(state);
    return `<ul class="job-board">${optionRow({ icon: '🎓', title: esc(commissioningProgram(svc)), sub: 'Go to college full-time on full pay and commission as an officer at graduation.', meta: check.ok ? 'Board selection' : esc(check.reason), tone: check.ok ? 'good' : 'warn', locked: !check.ok, action: button('Apply', 'military.applyCommissioning', { variant: 'small', disabled: !check.ok }) })}</ul>`;
  })() : '';
  if (!current && !done && !rows.length && !commish) return '';
  return card('Assignments', `${current}${done ? `<div class="chip-row">${done}</div>` : ''}
    ${rows.length ? disclosure('military.assignments', 'Special duty & broadening tours', `<ul class="job-board">${[...open, ...rows.filter((r) => !r.ok)].map((r) => r.html).join('')}</ul>`, { count: `${open.length} open` }) : ''}
    ${commish}
    <p class="fine">Tours away from your field count with promotion boards${svc.track === 'officer' ? ', and general officer boards look for a joint tour' : ''}. You stay home from deployments while on one.</p>`, { icon: '🧭' });
}

/** Change your career field: retrain, apply for warrant officer, and any branch detail. */
function careerFieldCard(state, svc) {
  const row = (m, check, odds, action) => optionRow({ icon: SPECIALTIES[m.specialty].icon, title: `${esc(m.code)} ${esc(m.title)}`, sub: esc(m.desc ?? SPECIALTIES[m.specialty].desc), meta: check.ok ? `About ${Math.round(odds * 100)}% approval` : esc(check.reason), tone: check.ok ? 'good' : 'warn', locked: !check.ok, action: button(action === 'military.applyWarrant' ? 'Apply' : 'Retrain', action, { arg: m.id, disabled: !check.ok, variant: 'small' }) });
  const retrain = retrainTargets(svc).map((m) => ({ m, check: retrainEligibility(state, m.id) }));
  const okRetrain = retrain.filter((x) => x.check.ok);
  const blocked = retrain.length && !okRetrain.length ? retrain[0].check.reason : null;
  const warrant = svc.track === 'enlisted' && branchOf(svc).warrant?.length ? warrantTargets(svc).map((m) => ({ m, check: warrantEligibility(state, m.id) })) : [];
  const okWarrant = warrant.filter((x) => x.check.ok);
  const detail = svc.branchDetail ? `<div class="next-step">🔀 Branch detail: at ${svc.branchDetail.untilYos} years of service you move to <b>${esc(MOS[svc.branchDetail.home]?.title ?? '')}</b>.</div>` : '';
  if (!retrain.length && !warrant.length && !detail) return '';
  const body = `${detail}
    ${retrain.length ? (okRetrain.length
      ? disclosure('military.retrain', 'Retrain into a new job', `<ul class="job-board">${okRetrain.map((x) => row(x.m, x.check, retrainOdds(state, x.m.id), 'military.retrain')).join('')}</ul><p class="fine">Enlisted through E-6 and officers through O-3, once every 3 years. Flight school: age 32 or under, an aptitude test and a board; aviators owe 8 years.</p>`, { count: `${okRetrain.length} open` })
      : `<p class="fine">🔁 Retraining: ${esc(blocked)}.</p>`) : ''}
    ${warrant.length ? disclosure('military.warrant', 'Become a warrant officer', `<ul class="job-board">${[...okWarrant, ...warrant.filter((x) => !x.check.ok)].map((x) => row(x.m, x.check, x.check.ok ? warrantOdds(state, x.m.id) : 0, 'military.applyWarrant')).join('')}</ul><p class="fine">Warrant officers are the technical experts of their field: NCOs (E-5+, 5 years) from that field, or anyone young enough for Army flight school.</p>`, { count: `${okWarrant.length} open` }) : ''}`;
  return card('Career Field', `<p class="muted">Current job: <b>${esc(specialtyName(svc))}</b></p>${body}`, { icon: '🔁' });
}

/** Your last year in uniform: TAP and SkillBridge. */
function transitionCard(state, svc) {
  const near = svc.component === 'active' && (svc.contractYearsLeft <= 1 || svc.yearsOfService >= 19);
  if (!near) return '';
  const track = state.military.transition?.track;
  const field = civilianField(state);
  let bridge;
  if (svc.skillBridge) bridge = `<div class="next-step">🤝 SkillBridge: interning with <b>${esc(svc.skillBridge.employerName)}</b> (${esc(getProfession(svc.skillBridge.professionId).name)}). Expect a job offer when you separate.</div>`;
  else {
    const options = PROFESSION_LIST.filter((p) => skillBridgeEligibility(state, p.id).ok).map((p) => PROFESSIONS[p.id] ?? p).sort((a, b) => (b.id === field) - (a.id === field) || a.name.localeCompare(b.name)).map((p) => ({ value: p.id, label: `${p.icon} ${p.name}${p.id === field ? ' (matches your job)' : ''}` }));
    bridge = options.length
      ? `<h4 class="sub">SkillBridge internship</h4><p class="fine">Spend your last months with a civilian employer; they usually hire you when you separate.</p><div class="enroll-form" data-collect-root>${select('profession', options)}${button('🤝 Apply', 'military.skillBridge', { variant: 'small', collect: true, disabled: Boolean(state.yearly['military.skillBridge']) })}</div>`
      : `<p class="fine">🤝 SkillBridge: ${esc(skillBridgeEligibility(state, field ?? 'retail').reason ?? 'no internships you qualify for')}.</p>`;
  }
  return card('Transition', `<p class="muted">Your separation is coming up.</p>
    ${track ? `<p>${chip(`${TRACKS[track].icon} TAP: ${TRACKS[track].name}`, 'green')}</p><p class="fine">${esc(TRACKS[track].desc)}</p>` : '<p class="fine">🧭 The Transition Assistance Program will ask you to pick a track.</p>'}
    ${bridge}`, { icon: '🧭', accent: 'green' });
}

/** After service: what the transition still gives you. */
function veteranCard(state) {
  const t = state.military.transition;
  if (!t || t.separatedAge == null) return '';
  const since = state.character.age - t.separatedAge;
  if (since > FAIR_YEARS) return '';
  const field = civilianField(state);
  // The American transition programme and VA benefits are for American veterans; others get their own country's.
  const last = state.military.history.at(-1);
  const us = !last?.nation || last.nation === 'US';
  const rating = state.health?.va?.rating ?? 0;
  const items = us ? [
    t.track ? `${TRACKS[t.track].icon} TAP track: <b>${TRACKS[t.track].name}</b> — ${esc(TRACKS[t.track].desc)}` : null,
    field ? `🇺🇸 Veteran hiring fairs offer jobs in <b>${esc(getProfession(field).name)}</b> while you're unemployed (through age ${t.separatedAge + FAIR_YEARS}).` : null,
    rating >= 50 ? '🏥 Your VA rating qualifies you for full VA health care.' : rating > 0 ? '🏥 The VA covers care for your service-connected conditions.' : null,
    yearNow(state) >= 1944 ? '🏠 VA home loans: no down payment, no PMI.' : null,
  ] : [
    field ? `🤝 Resettlement help toward work in <b>${esc(getProfession(field).name)}</b> (through age ${t.separatedAge + FAIR_YEARS}).` : null,
    rating > 0 ? `🏥 A war pension for your service-related conditions (${rating}% assessed).` : null,
  ];
  const listed = items.filter(Boolean);
  if (!listed.length && !secondCareerButton(state)) return '';
  const net = retiredFrom(state) ? '' : secondCareerButton(state);
  return card('Veteran Transition', `<ul class="history">${listed.map((i) => `<li>${i}</li>`).join('')}</ul>${net ? `<div class="action-grid">${net}</div>` : ''}`, { icon: '🧭', accent: 'green' });
}
