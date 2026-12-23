/**
 * Public Service tab: civil-service exams (the security clearance card lives on Honours), and the
 * state of your city (municipal) or the federal government.
 */
import { currentCountry } from '../../core/Locale.js';
import { vettingForm } from '../../modules/world/MilitaryLocal.js';
import { CLEARANCE_PREMIUM, sponsorEligibility } from '../../modules/career/ClearedWork.js';
import { esc, button, card, chip, meter, kv, empty } from '../Components.js';
import { COMPETITIONS, competitionOpen, competitionCheck } from '../../modules/world/IntlOrgs.js';
import { EXAMS, CLEARANCES, PASSING_SCORE, examStatus, veteranPreference, backgroundIssues, CLEARANCE_GRACE_YEARS } from '../../modules/publicservice/PublicServiceEngine.js';
import { MUNICIPAL_PROFESSIONS, STATE_PROFESSIONS, FEDERAL_PROFESSIONS } from '../../modules/content/careerPacks.js';
import { professionsFor } from '../../modules/career/JobTrees.js';
import { examRequired, yearNow } from '../../modules/world/Eras.js';
import { jobBoard, isPublicProfession, directEntryCard } from './CareerView.js';
import { transferOptions, patronagePost } from '../../modules/publicservice/CivilServiceLife.js';
import { headOf, deptHistory } from '../../modules/publicservice/Departments.js';
import { intlOrgsCard } from './IntlOrgsView.js';
import { applicationEligibility } from '../../modules/career/CareerEngine.js';
import { allCityAgencies, agencyName } from '../../modules/world/CityAgencies.js';
import { cityDepartments, deptChanges, mayorReorgs, machineryChoices } from '../../modules/world/GovDepartments.js';
import { yearlyCount } from '../../core/State.js';
import { getProfession, SECTOR_LABEL } from '../../modules/career/JobTrees.js';
import { cityName } from '../../modules/career/Employers.js';
import { disclosure } from '../Components.js';

export function govView(state) {
  const ps = state.publicService;
  const vet = veteranPreference(state);
  const abroad = (state.character.countryId ?? 'US') !== 'US';
  // Abroad: only the exams for public jobs that exist here (no US federal assessments).
  const pool = abroad ? professionsFor(state) : [...Object.values(MUNICIPAL_PROFESSIONS), ...Object.values(STATE_PROFESSIONS), ...Object.values(FEDERAL_PROFESSIONS)];
  const exams = Object.entries(EXAMS).filter(([id]) => (!abroad || pool.some((p) => p.exam === id)) && examRequired(state, id)).map(([id, exam]) => {
    const st = examStatus(state, id);
    const usedBy = [...new Set(pool.filter((p) => p.exam === id).map((p) => p.name))];
    return `<li class="exam-row">
      <div><b>${exam.icon} ${exam.name}</b><small>${esc(exam.desc)} Used by: ${esc(usedBy.join(', '))}.</small>
        ${st.taken ? `<small>Score <b class="${st.passed ? 'pos' : 'neg'}">${st.score}</b>${vet ? ` (+${vet} veterans' preference = ${st.rankedScore})` : ''} · ${st.valid ? `valid until age ${st.expiresAge}` : 'expired'}</small>` : ''}</div>
      ${button(st.taken ? 'Retake' : 'Take exam', 'publicservice.takeExam', { arg: id, variant: 'small', hint: exam.cost ? `$${exam.cost}` : 'Free', disabled: state.yearly[`exam.${id}`] > 0 })}
    </li>`;
  }).join('');


  const fed = ps.federal;
  const gov = card('Government Climate', `
    ${meter(fed.stability, { label: abroad ? '🏛️ National political stability' : '🏛️ Federal political stability' })}
    ${fed.shutdown ? '<p class="why">🏚️ The federal government is shut down. Federal workers are furloughed.</p>' : ''}
    ${ps.city ? `<h4 class="sub">${esc(ps.city.name)}</h4>${meter(ps.city.approval, { label: '🗳️ Community approval' })}${meter(ps.city.fiscalHealth, { label: '💰 City fiscal health' })}` : '<p class="fine">Work for a city to track its budget and approval rating.</p>'}
    <p class="fine">Public employers' training budgets rise and fall with these numbers.</p>`, { icon: '🦅', accent: 'blue' });

  // International organisations recruit through their own competitions (world/IntlOrgs).
  const comps = Object.entries(COMPETITIONS).filter(([id]) => competitionOpen(state, id)).map(([id, c]) => {
    const s = state.intlOrgs?.competitions?.[id];
    const check = competitionCheck(state, id);
    if (!s?.passed && !check.ok && /citizens only|and under|From 21/.test(check.reason)) return '';
    return `<li class="exam-row">
      <div><b>${c.icon} ${c.name}</b><small>${esc(c.desc)}</small>${s?.passed ? '<small class="pos">Passed — on the reserve list: apply on the job board (International Organisations).</small>' : s?.sittings ? `<small>${s.sittings} sitting${s.sittings > 1 ? 's' : ''} so far</small>` : ''}${!s?.passed && !check.ok ? `<small class="why">${esc(check.reason)}</small>` : ''}</div>
      ${s?.passed ? '' : button('Sit it', 'intlOrgs.sit', { arg: id, variant: 'small', disabled: !check.ok, hint: check.ok ? `≈${Math.round(check.odds * 100)}% pass` : '' })}
    </li>`;
  }).join('');
  const intl = comps ? `<h4 class="sub">🌐 International organisations</h4><ul class="history">${comps}</ul>` : '';
  return `${card('Civil Service Exams', `<p class="muted">Public jobs hire from ranked eligibility lists. ${PASSING_SCORE}+ passes; higher scores rank higher. Scores last 4 years.</p><ul class="history">${exams}</ul>${intl ? '<p class="fine">🌐 The international organisations\' competitions are on the International tab.</p>' : ''}`, { icon: '📝', accent: 'cyan' })}${gov}${state.publicService.clearance ? `<p class="fine">🔐 Your security clearance is under 🏅 Honours. ${button('🏅 Honours', 'ui.tab', { arg: 'honors', variant: 'tiny' })}</p>` : ''}`;
}

/** Security clearance (Honours tab): what you hold, what it's worth, and what an investigator would find. */
export function clearanceCard(state) {
  const ps = state.publicService;
  if (!ps || state.character.age < 16) return '';
  const abroad = (state.character.countryId ?? 'US') !== 'US';
  const c = ps.clearance;
  const issues = backgroundIssues(state).filter((i) => !i.hidden);
  const clearance = card('Security Clearance', `
    ${c ? `<p>${CLEARANCES[c.level].icon} <b>${CLEARANCES[c.level].name}</b> ${chip(c.status === 'active' ? 'Active' : 'Current (reinstatable)', c.status === 'active' ? 'good' : 'warn')}</p>
      ${kv([['Granted', `age ${c.grantedAge}`], ['Last investigation', `age ${c.lastInvestigationAge ?? c.grantedAge}`], ['Reinvestigation', `every ${CLEARANCES[c.level].reinvestYears} yrs`]])}
      ${c.concealed ? `<p class="why">⚠️ You concealed information on your ${vettingForm(currentCountry())}. Reinvestigations may uncover it.</p>` : ''}
      <h4 class="sub">What it's worth</h4>
      <ul class="history">
        <li>💵 <b>+${Math.round(CLEARANCE_PREMIUM[c.level] * 100)}%</b> pay in a cleared private-sector role${c.level === 'topSecret' ? ' (more with a polygraph)' : ''}${state.career.job?.cleared ? ' <span class="pos">· you\'re in one</span>' : ''}</li>
        <li>📞 Defense contractor recruiters call clearance holders in tech, cyber, engineering, analytics, logistics and security</li>
        <li>🦅 A hiring edge for any job that needs a clearance: agencies skip a year-long investigation</li>
        <li>⌛ ${c.status === 'active' ? 'Stays active while your job (or military service) needs it.' : `Lapses at age ${(c.sinceAge ?? c.grantedAge) + CLEARANCE_GRACE_YEARS + 1} unless you take a cleared job.`}</li>
      </ul>`
      : empty('No clearance. Cleared government jobs sponsor your investigation when they hire you, and large defense-adjacent employers can put you on a classified program.')}
    ${((sp) => (state.career.job && (sp.ok || sp.reason !== 'Your field has no classified work') && !state.career.job.cleared ? `<div class="action-grid">${button('🔐 Ask for a classified program', 'cleared.requestSponsorship', { hint: sp.ok ? 'Your employer sponsors the clearance' : sp.reason, disabled: !sp.ok })}</div>` : ''))(sponsorEligibility(state))}
    <h4 class="sub">What an investigator would find</h4>
    ${issues.length ? `<ul class="history">${issues.map((i) => `<li>⚠️ ${esc(i.label)}</li>`).join('')}</ul>` : '<p class="pos">A clean background.</p>'}
    <p class="fine">Disclosing problems mitigates them. Concealing them is ${currentCountry() === 'US' ? `a federal crime${yearNow(state) >= 1948 ? ' (18 U.S.C. § 1001)' : ''}` : 'a crime'} if discovered.</p>`, { icon: '🔐', open: Boolean(c) });
  // A US clearance means nothing to a life abroad unless you already hold one.
  return !abroad || c ? clearance : '';
}

/** Which level of government a public career belongs to. */
const LEVELS = [['municipal', '🏙️ Local government'], ['state', '🏛️ State, provincial & county'], ['federal', '🦅 National government'], ['intl', '🌐 International']];
const levelOf = (p) => (p.intl ? 'intl' : p.sector);

/** Public Service → Jobs: your post, and the government job board. */
export function publicJobsView(state, ui = {}) {
  const job = state.career.job;
  const p = job && getProfession(job.professionId);
  const head = job && headOf(state, job);
  const moves = job ? transferOptions(state) : [];
  const used = Boolean(state.yearly['civilService.transfer']);
  const mine = p && isPublicProfession(p) ? card('Your Post', `<p>${p.icon ?? '🏛️'} <b>${esc(job.title)}</b>, ${esc(job.employer.name)} ${chip(LEVELS.find(([id]) => id === levelOf(p))?.[1] ?? SECTOR_LABEL[p.sector])}${job.appointee ? ` ${chip('Political appointee', 'warn')}` : ''}${patronagePost(state, job) ? ` ${chip('🎩 Patronage post', 'warn')}` : ''}</p>
    ${head ? `<p class="fine">🏛️ ${esc(head.title)}: <b>${esc(head.name)}</b> (since ${head.since}).</p>` : ''}
    ${moves.length ? disclosure('gov.transfers', `🔁 Transfer to another department (${moves.length})`, `<div class="toggle-row">${moves.map((o) => button(`🔁 ${o.p.name}`, 'civilService.transfer', { arg: o.p.id, variant: 'tiny', disabled: used, hint: `As ${o.level.title}` })).join('')}</div><p class="fine">One request a year, judged on your record. You keep your grade and step.</p>`) : ''}
    <p class="fine">Your pay, promotions and this year's work are on the Career tab. ${button('💼 Career', 'ui.tab', { arg: 'career', variant: 'tiny' })}</p>`, { icon: '🏛️', accent: 'blue' }) : '';
  if (state.character.age < 16) return mine + card('Government Jobs', empty('Public service starts at 16: cadets, pages and junior clerks first.'), { icon: '🏛️' });
  const fast = job ? '' : directEntryCard(state);
  return `${mine}${fast}${card('Government Jobs', `<p class="fine">Cities, states and the national government hire from exams and ranked lists; the international organisations recruit through their own competitions (International tab).</p>${jobBoard(state, ui, 'public')}`, { icon: '🏛️', open: true })}`;
}

/** Public Service → Agencies: who's who in your city and in the government here. */
export function agenciesView(state) {
  const y = yearNow(state);
  const region = state.character.regionId;
  const myAgency = state.career.job?.employer?.agencyId;
  const roster = allCityAgencies(region, y).filter((a) => !a.hidden && agencyName(a, y));
  const byProf = {};
  for (const a of roster) (byProf[a.prof] ??= []).push(a);
  const city = roster.length ? card(`${cityName(region)}: the city's agencies`, `<p class="fine">Separate departments, each with its own patch, ranks, pay and union: apply to one by name on the Jobs tab.</p>${Object.entries(byProf).map(([pid, list]) => `<h4 class="sub">${getProfession(pid)?.icon ?? '🏛️'} ${esc(getProfession(pid)?.name ?? pid)}</h4><ul class="history">${list.map((a) => `<li${a.id === myAgency ? ' class="pos"' : ''}><b>${esc(agencyName(a, y))}</b> <small class="muted">(${esc(a.abbr)})</small>${a.id === myAgency ? ' ⭐ yours' : ''}${a.pay > 1 ? ' <small>· pays above the city scale</small>' : a.pay && a.pay < 1 ? ' <small>· pays below the city scale</small>' : ''}${a.union ? `<br><small>✊ ${esc(a.union)}</small>` : ''}${a.note ? `<br><small class="muted">${esc(a.note)}</small>` : ''}</li>`).join('')}</ul>`).join('')}`, { icon: '🏙️' }) : '';
  const publics = professionsFor(state).filter(isPublicProfession);
  const levels = LEVELS.map(([id, label]) => {
    const list = publics.filter((p) => levelOf(p) === id);
    if (!list.length) return '';
    const rows = list.map((p) => {
      const ok = applicationEligibility(state, p.id).ok;
      // (International bodies' seats abroad are on the International tab.)
      const names = p.intl ? [] : (p.employers ?? []).slice(0, 3);
      // The Holy See's services are the Vatican's, wherever you apply from: its flag says so.
      const flag = ['swissGuard', 'vaticanGendarmerie', 'holySeeDiplomacy', 'romanCuria'].includes(p.id) ? '🇻🇦 ' : '';
      return `<li>${p.icon ?? '🏛️'} ${flag}<b>${esc(p.name)}</b> ${ok ? chip('Hiring you', 'good') : ''}${names.length ? `<br><small class="muted">${names.map(esc).join(' · ')}</small>` : ''}</li>`;
    }).join('');
    return disclosure(`agencies.${id}`, label, `<ul class="history">${rows}</ul>`, { count: list.length, open: id === 'federal' && !roster.length });
  }).join('');
  const job = state.career.job;
  const hist = job ? deptHistory(state, job) : [];
  const yours = hist.length ? card('Your Department\'s History', `<ul class="history">${hist.map((r) => `<li>🏢 <b>${r.year}</b> ${esc(r.text)}</li>`).join('')}</ul>`, { icon: '🗂️' }) : '';
  return `${yours}${departmentsCard(state)}${city}${card('The Government Here', `<p class="fine">Every public employer you could work for here, by level of government.</p>${levels || empty('No public employers here.')}`, { icon: '🏛️' })}`;
}

/** The city's departments: their names this year, how they're organized, their uniformed units; the mayor's reorganizations. */
function departmentsCard(state) {
  const depts = cityDepartments(state);
  if (!depts.length) return '';
  const changes = deptChanges(state);
  const reorgs = mayorReorgs(state);
  const used = Boolean(yearlyCount(state, 'govDept.reorg'));
  const rows = depts.map((d) => `<li>${d.icon} <b>${esc(d.name)}</b>${d.merged ? ' <small class="muted">(inside public works)</small>' : ''}${d.units.length ? `<br><small>🚓 ${d.units.map((u) => esc(u.name)).join(' · ')}</small>` : ''}${d.union ? `<br><small>✊ ${esc(d.union)}</small>` : ''}${d.note ? `<br><small class="muted">${esc(d.note)}</small>` : ''}</li>`).join('');
  const mach = machineryChoices(state);
  const machinery = mach.length ? `<h4 class="sub">🏛️ Machinery of government (once a year)</h4><div class="toggle-row">${mach.map((o) => button(o.label, 'govDept.machinery', { arg: o.id, variant: 'tiny', disabled: Boolean(yearlyCount(state, 'govDept.machinery')), hint: o.name })).join('')}</div>` : '';
  const mayor = reorgs.length ? `<h4 class="sub">🏛️ Reorganize (once a year)</h4><div class="toggle-row">${reorgs.map((o) => button(o.label, 'govDept.reorg', { arg: o.id, variant: 'tiny', disabled: used, hint: o.hint })).join('')}</div>` : '';
  const hist = changes.length ? disclosure('agencies.deptHistory', `🗂️ Reorganizations (${changes.length})`, `<ul class="history">${changes.map((c) => `<li><b>${c.year}</b> ${esc(c.text)}</li>`).join('')}</ul>`) : '';
  return card(`${cityName(state.character.regionId)}: the city's departments`, `<p class="fine">What each is called this year and how City Hall has organized it. Councils merge and split them, and create or abolish their uniformed units.</p><ul class="history">${rows}</ul>${mayor}${machinery}${hist}`, { icon: '🏙️' });
}

/** Public Service → International: the organisations, their competitions, the Order of Malta. */
export function intlTabView(state) {
  return intlOrgsCard(state, { competitions: true }) || card('International Organisations', empty(state.character.age < 18 ? 'From 18: the UN, the EU institutions, NATO, the World Bank and others recruit through competitions.' : 'No competition is open to you this year. Most want a degree and the right citizenship.'), { icon: '🌐' });
}
