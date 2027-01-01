/**
 * Politics tab: current office and approval, an active campaign (funds,
 * endorsements, projected vote share), offices you could run for, history.
 */
import { colonyPoliticsInfo } from '../../modules/politics/ColonialPolitics.js';
import { rulerName } from '../../modules/world/Eras.js';
import { regimeHere } from '../../modules/world/Regimes.js';
import { INITIATIVES } from '../../modules/politics/Statecraft.js';
import { honourPowers, nominees } from '../../modules/politics/Patronage.js';
import { CATALOG, ARRANGEMENTS, canChoose, executiveChoice, arrangementOf } from '../../modules/politics/PublicServices.js';
import { executiveLevel } from '../../modules/politics/Budgets.js';
import { governmentCard, partyCard } from './GovernmentCard.js';
import { officialStyle } from '../../modules/world/Styles.js';
import { oneParty, partyHere, rankTitle, govPostRanks } from '../../modules/politics/CommunistParty.js';
import { crownCards } from './CrownCard.js';
import { LAWS, levelValue, describeValue } from '../../modules/politics/Laws.js';
import { esc, money, button, card, chip, meter, kv, empty, disclosure, select, orgTree, perYear } from '../Components.js';
import { governmentChart } from '../../modules/org/OrgChart.js';
import { OFFICES, OFFICE_ORDER, ENDORSEMENTS, runEligibility, voteShare, scandalPenalty } from '../../modules/politics/index.js';
import { endorsementNow, endorsementName, campaignWords, unpaidNote, officePay, nomWord, raceCost, voteBar, pocketBoroughs, seatPrice, machineHere, MACHINE_RANKS, statehoodCheck, inTerritory } from '../../modules/politics/PoliticsOfTheDay.js';
import { appointmentEligibility } from '../../modules/politics/Campaigns.js';
import { stateOf } from '../../modules/life/Regions.js';
import { appointmentsInReach, APPOINTEE_KINDS } from '../../modules/org/Government.js';
import { officeRoster, DEPUTY_KINDS, OFFICE_ACTIONS } from '../../modules/org/ElectedOffices.js';
import { ratingLabel } from '../../modules/career/PayGrades.js';
import { legislatureCards } from './LegislatureView.js';
import { presidencyCard } from './PresidencyCard.js';
import { officeLifeCard } from './OfficeLifeCard.js';
import { protectionCard } from './ProtectionCard.js';
import { hemicycle, seatBar, partyLegend } from './PartyVisuals.js';
import { partySystem, partyInfo } from '../../modules/politics/PartySystem.js';
import { bodiesHere } from '../../modules/politics/Legislature.js';
import { partyCard as memberPartyCard } from './CommunityView.js';
import { voterCard } from './VoterCard.js';
import { officeOrderFor } from '../../modules/politics/NationalOffices.js';
import { stateIdOf } from '../../modules/life/Regions.js';
import { ISSUES, ISSUE_IDS, platformView, ideology, ideologyLabel, credibility, recordOn } from '../../modules/politics/Platform.js';
import { electorateOf, generalShare, primaryShare, nextElectionYear, FILING_WINDOW, outsideCalendar, opponentLabel, isPartisan } from '../../modules/politics/Elections.js';
import { partyName } from '../../modules/politics/Parties.js';
import { currentYear } from '../../core/State.js';
import { ministryOf, DEPTS } from '../../modules/politics/Ministers.js';
import { statesman, invitations, relationsWith } from '../../modules/politics/StateVisits.js';
import { COUNTRIES } from '../../modules/world/Countries.js';
import { isMep, GROUPS, COMMITTEES, POSTS } from '../../modules/politics/EuropeanParliament.js';
import { leadsCoalitionState } from '../../modules/politics/Coalitions.js';
import { crownBadge } from '../Insignia.js';
import { POSTS as OVERSEAS } from '../../modules/world/OverseasPosts.js';
import { reformsOpen, governsHere } from '../../modules/world/Reforms.js';
import { questionsHere } from '../../modules/politics/Referendums.js';
import { flagImg } from '../Flags.js';
import { viceRegalCard } from './ViceRegalCard.js';

/** As an executive: how each service at your level is delivered, and what you can change. */
function cityServicesCard(state) {
  const level = executiveLevel(state.politics.office?.id) ?? (/mayor/i.test(state.politics.office?.id ?? '') ? 'city' : null);
  if (!level) return '';
  const rows = Object.entries(CATALOG).filter(([id, s]) => s.level === level && canChoose(state, id)).map(([id, s]) => {
    const now = arrangementOf(state, id);
    const c = executiveChoice(state, id);
    const opts = c.options ?? [];
    return `<li class="report-row"><div><b>${s.icon} ${esc(s.label)}</b> <small class="muted">${ARRANGEMENTS[now].icon} ${esc(ARRANGEMENTS[now].label)}</small></div>
      <div class="toggle-row">${opts.length ? opts.map((o) => button(o.label, 'cityServices.decide', { arg: `${id}|${o.to}`, variant: 'tiny', disabled: !o.ok || !c.ok && c.reason === 'One change a year', hint: o.ok ? o.effect : o.reason })).join('') : `<small class="why">${esc(c.reason ?? '')}</small>`}</div></li>`;
  }).join('');
  return rows ? card('Public Services', `<ul class="history">${rows}</ul><p class="fine">Contracting out and privatizing save money and cost approval; abolishing a service saves it all. Bringing one back in-house is popular and expensive. Private providers need the law's permission (private policing, ambulances, prisons, fire). The people who work there transfer or are laid off.</p>`, { icon: '🏙️' }) : '';
}

/** What an executive (or a cabinet secretary) can do this year. */
function executiveConsole(state) {
  const o = state.politics.office;
  if (o?.id === 'cabinetSecretary') return `<div class="action-grid">${button('💼 Fight for your department\'s budget', 'executive.lobbyDepartment', { hint: 'Once a budget cycle' })}</div>`;
  const level = executiveLevel(o?.id);
  if (!level) return '';
  return `<div class="action-grid">
      ${button('🎤 Address the public', 'executive.address', { hint: 'Once a year' })}
      ${button('🧊 Freeze hiring', 'executive.hiringFreeze', { hint: 'Every department ~3% leaner' })}
      ${level !== 'city' ? button('🕊️ Grant a pardon', 'executive.pardon', { hint: 'A gamble with the public' }) : ''}
    </div>
    <p class="fine">✍️ Send the legislature your own bills from 🏛️ Chamber → Change a Law, with how each vote looks today.</p>`;
}

/** Honours you can put names forward for (Patronage.js). */
function patronageCard(state) {
  const powers = honourPowers(state);
  if (!powers) return '';
  const used = state.yearly?.['patronage.nominate'] ?? 0;
  const left = powers.kind === 'resignation' ? powers.perYear : Math.max(0, powers.perYear - used);
  const rows = nominees(state).map((n) => `<li class="report-row"><div><b>${esc(n.name)}</b> <small class="muted">${esc(n.who)}${n.kind === 'family' ? ' · nepotism risk' : n.kind === 'personal' ? ' · cronyism risk' : ''}</small></div><div class="toggle-row">${button('🎗️ Nominate', 'patronage.nominate', { arg: n.id, variant: 'tiny', disabled: !left })}${powers.peers && n.kind !== 'family' ? button('👑 Peerage', 'patronage.nominate', { arg: `${n.id}|peer`, variant: 'tiny', disabled: !left }) : ''}</div></li>`).join('');
  return card(powers.label, `<p class="fine">${left} nomination${left === 1 ? '' : 's'} left${powers.kind === 'resignation' ? '' : ' this year'}. The worthy are popular; friends, family and staff can make headlines.</p>${rows ? `<ul class="history">${rows}</ul>` : '<p class="muted">No names this year.</p>'}`, { icon: '🎗️' });
}

/** One-party states: no races to run. Every post is filled by the Party from its cadres. */
function partyPostsCard(state) {
  const pt = partyHere(state);
  const gov = govPostRanks(state);
  const rows = Object.entries(gov).filter(([id]) => OFFICES[id]).map(([id, rank]) => `<li class="job-row"><span class="job-icon">${OFFICES[id].icon}</span><div class="job-info"><b>${esc(OFFICES[id].name)}</b><small>Offered to a cadre promoted to ${esc(rankTitle(state, rank))}, instead of the Party post</small></div></li>`).join('');
  const top = OFFICES[pt.office];
  return card('Posts in the Party-State', `<p class="muted">There are no open races here. ${esc(pt.short[0].toUpperCase() + pt.short.slice(1))} nominates every deputy and appoints every mayor, governor and minister from its own cadres. To hold office, rise in ${esc(pt.name)} (below): at some promotions the Organization Department lets you serve on the government side instead.</p>
    <ul class="job-board">${rows}${top ? `<li class="job-row"><span class="job-icon">${top.icon}</span><div class="job-info"><b>${esc(top.name)}</b><small>Held by the General Secretary, who also chairs ${esc(pt.cmc)}</small></div></li>` : ''}
    <li class="job-row"><span class="job-icon">🏛️</span><div class="job-info"><b>Deputy to ${esc(pt.congress)}</b><small>Senior cadres (city level and up) are put on the Party's list and returned unopposed</small></div></li></ul>`, { icon: '☭', accent: 'red' });
}

/** The style of address your offices give you. */
function styleNote(state) {
  const s = officialStyle(state);
  if (!s) return '';
  return `<p>${chip(`🎩 ${[s.excellency, s.prefix].filter(Boolean).join(' · ')}`, 'gold')} <small class="fine">${s.prefix ? `${esc(s.prefix)} as ${esc(s.why)}${/^former/.test(s.why ?? '') ? ', for life' : ''}.` : ''}${s.excellency ? ' "Excellency" while you serve.' : ''}</small></p>`;
}

/** A ministry, and the world stage: state visits abroad and relations. */
function worldStageCard(state) {
  const m = ministryOf(state);
  const who = statesman(state);
  const past = state.politics.ministries ?? [];
  if (!m && !who && !past.length && !(state.diplomacy?.visits?.length)) return '';
  const inv = who ? invitations(state) : [];
  const used = Boolean(state.yearly['stateVisits.go']);
  const visits = (state.diplomacy?.visits ?? []).slice(-5).map((v) => `${flagImg(v.cc) || ''} ${esc(COUNTRIES[v.cc]?.name ?? v.cc)} (${v.age}${v.outcome === 'gaffe' ? ', a gaffe' : v.outcome === 'triumph' ? ', a triumph' : ''})`).join(' · ');
  return card(m ? `${DEPTS[m.dept].icon} ${esc(m.title)}` : 'The World Stage', `
    ${m ? `${kv([['Since', `age ${m.since}`], ['Rank', m.rank === 'cabinet' ? 'Cabinet' : 'Junior minister'], m.residence ? ['Residence', esc(m.residence)] : null])}
      <div class="toggle-row">${button('📑 Push your department\'s big idea', 'ministers.initiative', { variant: 'small', disabled: Boolean(state.yearly['ministers.initiative']), hint: 'Once a year: a name-maker or a U-turn' })}${button('🚪 Resign on principle', 'ministers.resign', { variant: 'small ghost' })}</div>` : ''}
    ${who ? `<h4 class="sub">Visits abroad <small class="muted">(one a year)</small></h4><div class="toggle-row">${inv.map((cc) => button(`${flagImg(cc)} ${esc(COUNTRIES[cc].name)}`, 'stateVisits.go', { arg: cc, variant: 'small', disabled: used, hint: `Relations ${relationsWith(state, cc) > 0 ? '+' : ''}${relationsWith(state, cc)}` })).join('')}</div>` : ''}
    ${visits ? `<p class="fine">Recent visits: ${visits}</p>` : ''}
    ${past.length ? `<p class="fine">Former posts: ${past.map((x) => `${esc(x.title)} (${x.from}–${x.to})`).join(' · ')}</p>` : ''}`, { icon: '🌐', accent: 'cyan' });
}

/** The Crown's representative overseas (OverseasPosts.js). */
function overseasCard(state) {
  const o = state.overseasPost;
  const past = state.overseasPast ?? [];
  if (!o && !past.length) return '';
  return card(o ? `🏛️ ${esc(o.title)}` : 'The Crown Overseas', `
    ${o ? `<div class="row-end" style="justify-content:flex-start;margin-top:0">${crownBadge('viceRegal')}</div>
      ${kv([['Residence', esc(o.residence)], ['Term', `age ${o.since}–${o.until}`]])}
      ${meter(o.standing, { label: `🏝️ Standing in ${esc(OVERSEAS[o.id]?.place ?? o.place)}` })}
      <div class="toggle-row">${button('🎩 Public duties', 'overseasPosts.duties', { variant: 'small', disabled: Boolean(state.yearly['overseasPosts.duties']) })}${button('🚪 Resign', 'overseasPosts.resignPost', { variant: 'small ghost' })}</div>` : ''}
    ${past.length ? `<p class="fine">Formerly: ${past.map((x) => `${esc(x.title)} (${x.from}–${x.to})`).join(' · ')}</p>` : ''}`, { icon: '🏛️', accent: 'blue' });
}

/** Coalition government: partners, stability, the summit. */
function coalitionCard(state) {
  const c = state.coalition;
  if (!c || !leadsCoalitionState(state)) return '';
  const label = { partner: 'Coalition government', grand: 'Grand coalition', minority: 'Minority government', majority: 'Majority government' }[c.kind];
  return card(`🧩 ${label}`, `
    ${c.kind === 'majority' ? '<p class="fine">Your party governs alone.</p>' : `
      ${kv([['Partners', c.partners.length ? esc(c.partners.join(', ')) : 'None — confidence and supply, vote by vote'], ['Formed', `age ${c.formedAge}`], ['Crises weathered', String(c.crises)]])}
      ${meter(c.stability, { label: '🧩 Stability' })}
      <div class="toggle-row">${button('🧩 Coalition summit', 'coalitions.summit', { variant: 'small', disabled: Boolean(state.yearly['coalitions.summit']), hint: '+stability, once a year' })}</div>
      <p class="fine">At zero stability the government falls: a confidence vote, and perhaps a snap election.</p>`}`, { icon: '🧩', accent: 'purple' });
}

/** The European Parliament: this year's files, your report, the Bureau and the Commission. */
function europarlCard(state) {
  const e = state.europarl;
  if (!isMep(state) || !e) return '';
  const y = (k) => Boolean(state.yearly[`europarl.${k}`]);
  const o = state.politics.office;
  const window = o.termYearsLeft === OFFICES[o.id].term || o.termYearsLeft === 3;
  const files = (e.agenda ?? []).map((f) => `<li class="job-row">
      <span class="job-icon">${f.rapporteur ? '📄' : '📜'}</span>
      <div class="job-info"><b>${esc(f.name)}</b><small>${esc(f.kind)} · ${esc(COMMITTEES[f.committee])}${f.rapporteur ? ' · <b>your report</b>' : ''}${f.myVote ? ` · you vote <b>${f.myVote}</b>` : ''}</small></div>
      <div class="row-end" style="margin-top:0;gap:6px">${['yes', 'no', 'abstain'].map((v) => button(v === 'yes' ? '👍' : v === 'no' ? '👎' : '🤷', 'europarl.vote', { arg: `${f.id}|${v}`, variant: `small${f.myVote === v ? ' primary' : ' ghost'}`, title: `Vote ${v}` })).join('')}
        ${f.rapporteur ? button('🤝 Trilogue', 'europarl.trilogue', { arg: f.id, variant: 'small', disabled: Boolean(f.trilogue) }) : button('📄 Seek report', 'europarl.rapporteur', { arg: f.id, variant: 'small', disabled: y('rapporteur'), title: f.committee === e.committee ? 'Your committee' : 'Another committee: harder' })}</div></li>`).join('');
  const reports = (e.reports ?? []).slice(-4).map((r) => `${esc(r.name)} (${r.age}, ${r.outcome})`).join(' · ');
  return card('The European Parliament', `
    ${kv([['Group', esc(GROUPS[e.group].name)], ['Committee', esc(COMMITTEES[e.committee])], ['Post', esc(POSTS[e.post].title)], ['Influence', `${e.influence}/100`]])}
    <p class="fine">Adopted law applies in every member state — the vote is held at year's end. ${e.post === 'groupLeader' ? `As group leader, ${esc(GROUPS[e.group].short)} follows your whip.` : ''}</p>
    ${files ? `<h4 class="sub">This year's plenary agenda</h4><ul class="job-list">${files}</ul>` : '<p class="fine">The agenda is set at the start of next year.</p>'}
    <div class="toggle-row">
      ${button('🎙️ Plenary speech', 'europarl.speech', { variant: 'small', disabled: y('speech') })}
      ${button('💶 Cohesion money for home', 'europarl.budget', { variant: 'small', disabled: y('budget') || (e.committee !== 'BUDG' && POSTS[e.post].rank < 1), hint: 'Budgets committee or coordinator+' })}
      ${button('⚖️ Censure the Commission', 'europarl.censure', { variant: 'small ghost', disabled: y('censure') || (POSTS[e.post].rank < 3 && e.influence < 50), hint: 'Two-thirds to pass' })}
    </div>
    <div class="toggle-row">
      ${button('Stand for group leader', 'europarl.stand', { arg: 'groupLeader', variant: 'small', disabled: y('stand') || POSTS[e.post].rank >= 3 })}
      ${button('Stand for Vice-President', 'europarl.stand', { arg: 'vicePresident', variant: 'small', disabled: y('stand') || !window || POSTS[e.post].rank >= 3, hint: window ? '' : 'Start or middle of the term' })}
      ${button('Stand for President', 'europarl.stand', { arg: 'president', variant: 'small', disabled: y('stand') || !window || e.post === 'president', hint: window ? '' : 'Start or middle of the term' })}
    </div>
    ${disclosure('europarl-move', 'Change group or committee', `
      <div class="enroll-form" data-collect-root>${select('group', Object.entries(GROUPS).filter(([id]) => id !== e.group).map(([id, g]) => ({ value: id, label: g.name })))}${button('🔀 Cross the floor', 'europarl.switchGroup', { variant: 'small', collect: true, disabled: y('switch') })}</div>
      <div class="enroll-form" data-collect-root>${select('committee', Object.entries(COMMITTEES).filter(([id]) => id !== e.committee).map(([id, n]) => ({ value: id, label: n })))}${button('🗂️ Move committee', 'europarl.committee', { variant: 'small', collect: true, disabled: y('committee') })}</div>`)}
    ${reports ? `<p class="fine">Your reports: ${reports}</p>` : ''}
    ${(e.record ?? []).length ? `<p class="fine">Record: ${e.record.slice(-4).map((r) => esc(r.text)).join(' · ')}</p>` : ''}`, { icon: '🇪🇺', accent: 'blue' });
}

/** Changing the rules of the country (world/Reforms.js). */
export function reformsBlock(state) {
  const open = reformsOpen(state);
  if (!open.length) return '';
  const used = Boolean(state.yearly['reforms.enact']);
  return `<h4 class="sub">Change the rules</h4><p class="fine">How the country is governed is yours to change now: one great reform a year. Each costs approval; in an unfree state the old guard won't like it.</p><div class="action-grid">${open.map((r) => button(r.label, 'reforms.enact', { arg: r.id, disabled: used, hint: `−${r.cost} approval${r.risky ? ' · the old guard will resist' : ''}` })).join('')}</div>`;
}

/** Putting a question to the people (politics/Referendums.js): a head of government calls it, a legislator tables a bill. */
export function referendumBlock(state) {
  const o = state.politics?.office;
  const legislator = o && OFFICES[o.id]?.kind === 'legislative' && (OFFICES[o.id]?.country ?? 'US') === (state.character.countryId ?? 'US');
  if (!governsHere(state) && !legislator) return '';
  const qs = questionsHere(state);
  if (!qs.length) return '';
  const pending = (state.world?.referendums?.pending ?? []).some((p) => p.cc === (state.character.countryId ?? 'US'));
  const used = Boolean(state.yearly['referendum.call']);
  return `<h4 class="sub">Put it to the people</h4><p class="fine">${governsHere(state) ? 'Call a referendum: the country votes next year, and the result is binding either way.' : 'Table a referendum bill: if the chamber passes it, the country votes next year.'}</p>
    <div class="enroll-form" data-collect-root>${select('question', qs.map((x) => ({ value: x.q, label: `${x.label} (polls ≈${Math.round(x.support * 100)}%)` })))}${button(governsHere(state) ? '🗳️ Call a referendum' : '🗳️ Table a referendum bill', 'referendum.call', { variant: 'small primary', collect: true, disabled: pending || used, hint: pending ? 'A referendum is on its way' : used ? 'Next year' : '' })}</div>`;
}

function politicsParts(state) {
  const p = state.politics;
  const o = p.office;
  const c = p.campaign;
  const office = o && OFFICES[o.id];
  const current = o
    ? card(`${office.icon} ${esc(o.title ?? office.name)}`, `
        ${/_gg$|_lg$|au_governor|governorOverseas/.test(o.id) ? `<div class="row-end" style="justify-content:flex-start;margin-top:0">${crownBadge('viceRegal')}</div>` : ''}
        ${meter(o.approval, { label: '🗳️ Approval' })}
        ${o.drivers?.length ? `<p class="fine">Last year: ${o.drivers.map((d) => `${esc(d.label)} <span class="${d.delta >= 0 ? 'pos' : 'neg'}">${d.delta >= 0 ? '+' : ''}${d.delta}</span>`).join(' · ')}</p>` : ''}
        ${executiveConsole(state)}
        ${reformsBlock(state)}
        ${referendumBlock(state)}
        ${kv([['Term', o.viaParty ? 'Until the Party moves you' : `${o.terms}${office.termLimit ? ` of ${office.termLimit}` : ''} · ${o.termYearsLeft} yr left`], ['Salary', officePay(state, o.id, o.salary ?? office.salary) ? `${perYear(officePay(state, o.id, o.salary ?? office.salary))}` : 'Unpaid in this day'], ['Type', office.fullTime ? 'Full-time' : 'Part-time (keep your job)'], ['Pension', o.viaParty ? 'Cadre pension (civil service)' : office.pension === 'fers' ? 'FERS' : 'Elected Officials Retirement Plan']])}
        <div class="row-end">${button('👋 Resign', 'politics.resign', { variant: 'danger small' })}</div>`, { icon: '🏛️', accent: 'yellow' })
    : '';
  const campaign = c ? campaignCard(state, c) : '';
  const openIds = new Set();
  const rowsFor = (id) => {
    const of = OFFICES[id];
    const appointed = Boolean(of.appointedBy);
    const check = appointed ? appointmentEligibility(state, id) : runEligibility(state, id);
    if (check.ok) openIds.add(id);
    const est = check.ok && !appointed ? Math.round(voteShare(state, id, { funds: raceCost(state, of) * 0.4, endorsements: [] }) * 100) : null;
    // The calendar: when the next election is, and whether filing is open.
    const legacy = appointed || outsideCalendar(state, id);
    const year = legacy ? null : nextElectionYear(state, id);
    const filing = legacy || year - currentYear(state) <= FILING_WINDOW(id);
    return `<li class="job-row ${check.ok ? '' : 'locked'}">
      <span class="job-icon">${of.icon}</span>
      <div class="job-info"><b>${of.name}</b><small>${officePay(state, id, of.salary) ? `${perYear(officePay(state, id, of.salary))}` : 'unpaid'} · ${appointed ? `${of.term}-yr contract · hired by ${of.appointedBy}` : `${of.term}-yr term${of.termLimit ? `, ${of.termLimit}-term limit` : ''} · campaign ~${money(raceCost(state, of))}`} · ${of.fullTime ? 'full-time' : 'part-time'}${of.judicial ? ' · usually filled by appointment' : ''}</small>
        ${est !== null ? `<small class="req">Projected ≈${est}% with a typical campaign${year ? ` · election ${year}${filing ? ' · filing open' : ` · filing opens ${year - FILING_WINDOW(id)}`}` : ''}</small>` : ''}</div>
      ${appointed ? button(check.ok ? 'Apply' : '🔒', 'politics.applyAppointed', { arg: id, variant: 'small', disabled: !check.ok, title: check.reason ?? '' }) : button(check.ok ? (filing ? 'Run' : 'Not yet') : '🔒', 'politics.run', { arg: id, variant: 'small', disabled: !check.ok || !filing || Boolean(c), title: check.reason ?? (filing ? '' : `Filing opens ${year - FILING_WINDOW(id)}`) })}
      ${check.ok ? '' : `<span class="why">${esc(check.reason)}</span>`}
    </li>`;
  };
  const order = [...officeOrderFor(state.character.countryId ?? 'US', stateIdOf(state), OFFICE_ORDER, state)];
  // A territory sends a delegate to Congress in place of Representatives.
  if (inTerritory(state)) order.splice(order.indexOf('usRep') + 1, 0, 'territorialDelegate');
  const allRows = order.map((id) => [id, rowsFor(id)]);
  const openRows = allRows.filter(([id]) => openIds.has(id)).map(([, r]) => r).join('');
  const lockedRows = allRows.filter(([id]) => !openIds.has(id)).map(([, r]) => r).join('');
  // Where nobody is elected (an autocracy, a colony), the offices of a republic aren't on offer at all.
  const noVoting = regimeHere(state)?.elections === 'none';
  const ladder = `${openRows || '<li class="muted">No office is open to you yet.</li>'}${lockedRows ? `<li>${disclosure('politics.locked', '🔒 Offices not open to you yet', `<ul class="job-board">${lockedRows}</ul>`, { count: order.length - openIds.size })}</li>` : ''}`;
  const results = (p.results ?? []).length ? `<h4 class="sub">Election results</h4><ul class="history">${p.results.slice().reverse().map((r) => `<li>${r.won ? '✅' : '❌'} ${r.year} ${r.stage === 'primary' ? 'primary' : 'election'} · ${esc(OFFICES[r.officeId]?.name ?? r.officeId)} <small>${r.share}%${r.against ? ` vs ${esc(r.against)}` : ''}</small></li>`).join('')}</ul>` : '';
  const history = p.history.length ? `<ul class="history">${p.history.map((h) => `<li>${OFFICES[h.officeId].icon} <b>${OFFICES[h.officeId].name}</b> <small>age ${h.startAge}–${h.endAge}, ${h.terms} term${h.terms > 1 ? 's' : ''} — ${esc(h.reason)}</small></li>`).join('')}</ul>` : empty('No offices held yet.');
  const ladderCard = noVoting && !openRows ? card('No Elections', `<p class="muted">There are no elections here: ${esc(regimeHere(state)?.leader ?? 'the government')} appoints the officials. Influence comes from patrons, the court and the bureaucracy.</p>`, { icon: '🗳️' }) : oneParty(state) ? '' : card('Run for Office', `<p class="muted">${esc(stateOf(state).name)} · name recognition ${p.recognition}/100. Elections come in their cycle years; file within a year of the vote (two for governor, senator or president). Your party and the district's lean, how close your platform is to the voters, money, experience and scandals decide it.</p><ul class="job-board">${ladder}</ul>`, { icon: '🗳️' });
  return {
    current, campaign, ladderCard,
    history: card('Political History', `${styleNote(state)}${history}${results}`, { icon: '🗂️' }),
  };
}

/** 🗳️ Office: the post you hold and everything it does. */
/** The franchise, pocket boroughs and the machine. */
function politicsOfDayCard(state) {
  // Not yet American (Russian Alaska, the Kingdom of Hawaii): no American city machine either.
  if (/not yet American/.test(statehoodCheck(state, 'mayor') ?? '')) return '';
  const bar = voteBar(state);
  const m = state.politics?.machine;
  const rows = [
    bar ? `<li>🚫 ${esc(bar)}</li>` : '',
    pocketBoroughs(state) && !state.politics?.office ? `<li>🏚️ Seats in pocket boroughs are for sale by their patrons. ${button('🏛️ Buy a seat', 'politicsOfTheDay.buySeat', { variant: 'small', hint: money(seatPrice(state)) })}</li>` : '',
    machineHere(state) ? `<li>🎩 The machine: ${m && m.rank >= 0 ? `<b>${MACHINE_RANKS[m.rank]}</b>` : 'the organisation runs the city'} ${button(m && m.rank >= 0 ? '🗳️ Get out the vote for the ticket' : '🎩 Join the machine', 'politicsOfTheDay.machine', { variant: 'small', disabled: Boolean(state.yearly?.['politics.machine']) })}</li>` : '',
  ].filter(Boolean).join('');
  return rows ? card('Politics of the Day', `<ul class="history">${rows}</ul>`, { icon: '🎩' }) : '';
}

export function politicsView(state) {
  const x = politicsParts(state);
  const work = `${worldStageCard(state)}${overseasCard(state)}${coalitionCard(state)}${europarlCard(state)}${governingCard(state)}${cityServicesCard(state)}${officeCard(state)}${appointmentsCard(state)}${viceRegalCard(state)}${patronageCard(state)}${crownCards(state)}`;
  // Out of office, the offices you could stand for are the page (one tap fewer than the Campaign tab).
  const standFor = !oneParty(state) && !state.politics?.campaign ? x.ladderCard : '';
  const none = x.current || work.trim() || colonyPoliticsInfo(state) ? '' : `${card('No Office', `<p class="muted">You don't hold public office. ${oneParty(state) ? 'Posts are given by the Party: see 🎗️ Party.' : standFor ? 'The offices open to you are below; your race runs from 📣 Campaign, and the chambers are in 🏛️ Chamber.' : 'Stand for election from 📣 Campaign, and follow the chambers in 🏛️ Chamber.'}</p>`, { icon: '🗳️', fold: false })}${standFor}`;
  return `${colonialSeatsCard(state)}${x.current}${politicsOfDayCard(state)}${presidencyCard(state)}${officeLifeCard(state)}${state.politics?.office ? protectionCard(state) : ''}${none}${work}${x.history}`;
}

/** 🏛️ Chamber: who sits where, the laws, your seat, lobbying, the budgets. */
export function chamberView(state) {
  // A land ruled from abroad has no parliament of its own: its laws come from the empire's capital.
  const reg = regimeHere(state);
  const council = colonialChamberCard(state);
  if (council && reg?.kind === 'colony') return council;
  if (reg?.kind === 'colony') return card('No Legislature Here', `<p class="muted">${esc(reg.name ?? 'This land')}: laws are made far away, and ${esc(reg.leader ?? 'the governor')} governs by decree. There is no chamber to sit in.</p>`, { icon: '🏛️' });
  const seat = state.politics?.office;
  const note = seat ? '' : `<p class="fine" style="margin:4px 2px 10px">🏛️ You hold no seat: this is the chamber as it stands. ${state.character.age >= 18 ? 'Stand for office from the Campaign tab, or join a party from the Party tab.' : 'You can stand for office from 18.'}</p>`;
  return `${council}${note}${chamberCard(state)}${legislatureCards(state)}${governmentCard(state)}${card('How the Country Is Governed', disclosure('gov.chart', '🗂️ Who answers to whom', () => orgTree(governmentChart(state))), { icon: '🏛️' })}`;
}

/** 🎗️ Party: your party, your platform, your votes. */
export function partyTabView(state) {
  // Under a governor there are no voters to court on taxes and guns: the question is the colony's future.
  const colony = regimeHere(state)?.kind === 'colony';
  return `${memberPartyCard(state)}${voterCard(state)}${partyCard(state)}${oneParty(state) ? partyPostsCard(state) : colony ? colonialStanceCard(state) : platformCard(state)}`;
}

/** 📣 Campaign: the race you're in, and the offices you could run for. */
export function campaignView(state) {
  const colonial = colonialCampaignCard(state);
  if (colonial) return colonial;
  const x = politicsParts(state);
  return `${x.campaign}${x.ladderCard || card('Elections', '<p class="muted">There are no contested elections here: the Party fills every post.</p>', { icon: '🗳️' })}`;
}

/** The national chamber at a glance: the hemicycle, the parties, the government. */
function chamberCard(state) {
  const bodies = bodiesHere(state);
  const national = bodies.filter((b) => b.level === 'federal' && b.parties?.length);
  if (!national.length) return '';
  const cc = state.character.countryId ?? 'US';
  const banned = partySystem(cc).parties.filter((x) => x.status === 'banned');
  const blocks = () => national.map((b, i) => `<h4 class="sub">${esc(b.name)}</h4>${hemicycle(b)}${seatBar(b)}${partyLegend(b, { banned: i === 0 ? banned : [] })}`).join('');
  // The seating chart is the heaviest thing on the tab (a dot per seat): open for those in politics,
  // folded for everyone else until they open it (then it stays as they left it).
  // Concerned: sitting in or running for a legislature or the government (not a county lieutenancy or a town office).
  const inNational = (id) => { const o = OFFICES[id]; return Boolean(o && (o.level ?? 0) >= 4 && !['lieutenancy', 'viceregal'].includes(o.kind) && !o.ceremonial); };
  const concerned = inNational(state.politics?.office?.id) || inNational(state.politics?.campaign?.officeId ?? state.politics?.campaign?.id);
  return card(national[0].name, blocks, { icon: '🏛️', summary: partyInfo(national[0], national[0].parties[0].id).short, open: concerned });
}

/** The agency heads your office appoints, and who holds each post now. */
function appointmentsCard(state) {
  const posts = appointmentsInReach(state, { ensure: false });
  if (!posts.length) return '';
  const used = state.yearly['orgs.appoint'] ?? 0;
  const rows = posts.map((a) => {
    const arg = `${a.org.id}|${a.deptId ?? '-'}`;
    return `<li class="report-row"><div><b>${esc(a.title)}</b> <small class="muted">${esc(a.org.name)}${a.org.performance != null ? ` · performance ${a.org.performance}` : ''}</small><br><small>${a.holder ? `${esc(a.holder.name)}${a.holder.appointedByPlayer ? ' (your appointee)' : ''}` : 'Vacant'}</small></div>
      <div class="toggle-row">${Object.entries(APPOINTEE_KINDS).map(([kind, k]) => button(k.label, 'orgs.appoint', { arg: `${arg}|${kind}`, variant: 'tiny', hint: k.hint, disabled: used >= 2 })).join('')}</div></li>`;
  }).join('');
  return card('Your Appointments', `<p class="fine">Your office names these leaders. Their results shape your approval. ${2 - used} appointment${2 - used === 1 ? '' : 's'} left this year.</p><ul class="history">${rows}</ul>`, { icon: '⭐' });
}

/** The organization your office runs: performance, your second-in-command, named staff (or department heads). */
/** Governing: political capital, a signature initiative, and the legacy so far. */
function governingCard(state) {
  const p = state.politics;
  if (!p?.office && !(p?.legacy ?? []).length) return '';
  const legacy = (p.legacy ?? []).map((l) => `<li>${esc(INITIATIVES[l.area].label.slice(0, 2))} <b>${esc(l.title)}</b> <small class="muted">${l.year}</small></li>`).join('');
  const used = (state.yearly['statecraft.initiative'] ?? 0) > 0;
  return card('Governing', `${p.office ? `${meter(p.capital ?? 20, { label: '💪 Political capital', tone: (p.capital ?? 20) >= 30 ? 'good' : 'mid' })}
    <div class="enroll-form" data-collect-root>${select('area', Object.entries(INITIATIVES).map(([id, x]) => ({ value: id, label: x.label })))}${button('🏛️ Push a signature initiative', 'statecraft.initiative', { variant: 'small primary', collect: true, disabled: used || (p.capital ?? 0) < 30, hint: used ? 'Next year' : (p.capital ?? 0) < 30 ? 'Needs 30 capital' : '30 capital' })}</div>
    <p class="fine">Capital comes from approval and time in office. Scandals, leadership challenges and impeachment come with low approval.</p>` : ''}
    ${legacy ? `<h4 class="sub">Your legacy</h4><ul class="history">${legacy}</ul>` : ''}`, { icon: '🏛️' });
}

function officeCard(state) {
  const r = officeRoster(state);
  if (!r) return '';
  const s = r.seat;
  const h = s.holder;
  const left = OFFICE_ACTIONS - (state.yearly['orgs.officeAct'] ?? 0);
  const person = (p, deputy = false) => `<li class="report-row"><div><b>${esc(p.name)}</b> <small class="muted">${esc(p.title)} · ${p.years} yr · rated ${ratingLabel(p.performance)} · likes you ${p.rel}%${p.discipline ? ` · ${p.discipline} on file` : ''}${p.appointedByPlayer ? ' · your appointee' : ''}</small></div>
    <div class="toggle-row">${button('🏅 Commend', 'orgs.officeCommend', { arg: p.id, variant: 'tiny', disabled: left <= 0 })}${button('📝 Discipline', 'orgs.officeDiscipline', { arg: p.id, variant: 'tiny', disabled: left <= 0 })}${deputy ? '' : button('⬆️ Promote', 'orgs.officePromote', { arg: p.id, variant: 'tiny', disabled: left <= 0 })}${button('🚪 Fire', 'orgs.officeFire', { arg: p.id, variant: 'tiny danger', disabled: left <= 0 })}</div></li>`;
  const name = s.deptId ? s.dept.name : s.org.name;
  const body = s.deptId
    ? `<h4 class="sub">${esc(r.deputyTitle)}</h4>
      ${r.deputy ? `<ul class="history">${person(r.deputy, true)}</ul>` : '<p class="warn-text">Vacant — appoint someone.</p>'}
      <div class="toggle-row">${Object.entries(DEPUTY_KINDS).map(([k, d]) => button(`${d.label}`, 'orgs.officeAppoint', { arg: k, variant: 'tiny', disabled: left <= 0, hint: r.deputy ? 'Replace your deputy' : 'Fill the post' })).join('')}</div>
      <h4 class="sub">Staff</h4><ul class="history">${r.staff.map((p) => person(p)).join('')}</ul>
      <p class="fine">Deputies and staff attorneys are civil servants: firing one without cause usually ends in a grievance that reinstates them. Your own appointee serves at your pleasure.</p>`
    : `<h4 class="sub">Departments</h4><ul class="history">${r.heads.map((x) => `<li>${esc(x.dept.name)} <small class="muted">${x.person ? `${esc(x.person.name)}, ${esc(x.person.title)}` : x.def.head.office ? 'elected separately' : 'vacant'}${x.def.head.appointedBy ? ` · appointed by ${esc(x.def.head.appointedBy)}` : ''}</small></li>`).join('')}</ul>
      <p class="fine">Appoint department heads in "Your Appointments" below.</p>`;
  return card(`You run ${esc(name)}`, `
    ${meter(h.performance ?? 55, { label: '📊 Office performance' })}
    ${meter(h.morale ?? 60, { label: '😊 Staff morale' })}
    <p class="fine">How well the office runs moves your approval every year. ${left > 0 ? `${left} management action${left > 1 ? 's' : ''} left this year.` : 'No management actions left this year.'}</p>
    ${body}`, { icon: '🏛️', accent: 'yellow' });
}

/** Where you stand: your platform on each issue, your record, your credibility — and, when you're running or serving, your voters. */
function platformCard(state) {
  const p = state.politics;
  const pf = platformView(state);
  const officeId = p.campaign?.officeId ?? p.office?.id ?? null;
  const e = officeId && OFFICES[officeId] && !OFFICES[officeId].appointedBy ? electorateOf(state, officeId) : null;
  const rows = ISSUE_IDS.map((id) => {
    const i = ISSUES[id];
    const v = pf[id];
    const rec = recordOn(state, id);
    const voters = e ? Math.round(e.median[id]) : null;
    const gap = voters === null ? null : Math.abs(v - e.median[id]);
    return `<li class="report-row"><div>${i.icon} <b>${esc(i.name)}</b> <small class="muted">"${esc(i.stances[v + 2])}"</small>
        ${voters !== null ? `<br><small class="${gap >= 1.5 ? 'neg' : gap <= 0.5 ? 'pos' : ''}">Your voters: "${esc(i.stances[voters + 2])}"</small>` : ''}
        ${rec !== null ? `<br><small class="${Math.sign(rec) && Math.sign(v) && Math.sign(rec) !== Math.sign(v) ? 'neg' : 'muted'}">Your record: ${rec < -0.3 ? 'votes with the left' : rec > 0.3 ? 'votes with the right' : 'mixed'}</small>` : ''}</div>
      <div class="toggle-row">${button('◀ Left', 'politics.stance', { arg: `${id}|${v - 1}`, variant: 'tiny', disabled: v <= -2 })}${button('Right ▶', 'politics.stance', { arg: `${id}|${v + 1}`, variant: 'tiny', disabled: v >= 2 })}</div></li>`;
  }).join('');
  const x = ideology(state);
  return card('Where You Stand', `
    <p class="muted">${esc(ideologyLabel(x))}${state.civic?.party ? ` · ${esc(partyName(state, state.civic.party.bloc))}` : ' · no party'}${e ? ` · your electorate: ${esc(e.label)}` : ''}</p>
    ${meter(credibility(state), { label: '🤝 Credibility', tone: credibility(state) >= 60 ? 'good' : 'mid' })}
    <ul class="history">${rows}</ul>
    <p class="fine">${nomWord(state, true) === 'Convention' ? 'Convention delegates and party bosses' : 'Primary voters'} want you on their side of every issue; general-election voters want you near them. Change one stance a year; a big swing, or any change in the last year of a campaign, is a flip-flop. Votes against your own platform cost credibility.${(p.flipflops ?? []).length ? ` Flip-flops on record: ${p.flipflops.length}.` : ''}</p>`, { icon: '🧭' });
}

/** A campaign: the race, the polls, the other candidate, and the work. */
function campaignCard(state, c) {
  const office = OFFICES[c.officeId];
  if (c.legacy) {
    return card(`Campaign: ${office.name}`, `
      ${meter(Math.min(100, (c.funds / raceCost(state, office)) * 100), { label: `💰 War chest ${money(c.funds)} of ~${money(raceCost(state, office))}`, suffix: '%' })}
      ${meter(Math.round(voteShare(state, c.officeId, c) * 100), { label: '📊 Projected support', tone: voteShare(state, c.officeId, c) > 0.5 ? 'good' : 'mid' })}
      <div class="abilities">${Object.entries(ENDORSEMENTS).filter(([id]) => endorsementNow(state, id)).map(([id, e]) => c.endorsements.includes(id) ? chip(`${e.icon} ${endorsementName(state, id, e.name)} ✓`, 'good') : button(`${e.icon} Seek ${endorsementName(state, id, e.name)}`, 'politics.endorse', { arg: id, variant: 'tiny' })).join(' ')}</div>
      <div class="action-grid">${button('📞 Fundraise', 'politics.fundraise', { hint: 'Twice a year' })}${button('🚪 Canvass', 'politics.canvass')}${button('🎤 Debate', 'politics.debate')}${button('🏳️ Drop out', 'politics.dropOut', { variant: 'danger' })}</div>
      <p class="fine">Decided when you next age up.</p>`, { icon: '🗳️', accent: 'green' });
  }
  const primary = c.stage === 'primary';
  const g = generalShare(state, c.officeId, c, { incumbent: c.incumbent });
  const share = primary ? primaryShare(state, c.officeId, c) : g.share;
  const opp = c.opponent;
  const years = c.electionYear - currentYear(state);
  const polls = (c.polls ?? []).map((x) => `${x.you}%`).join(' → ');
  const adCost = Math.round(raceCost(state, office) * 0.1);
  const W = campaignWords(state);
  return card(`${c.incumbent ? 'Re-election' : 'Campaign'}: ${office.name}`, `
    <p class="muted">${primary ? `${isPartisan(c.officeId) ? nomWord(state, true) : 'Election'} first` : 'General election'} · ${years > 0 ? `election in ${c.electionYear} (${years} yr)` : 'election this year — at your next birthday'}${polls ? ` · polls: ${polls}` : ''}</p>
    ${meter(Math.round(share * 100), { label: primary ? `📊 ${nomWord(state, true)} projection` : '📊 Projected vote share', tone: share > 0.5 ? 'good' : 'mid' })}
    ${meter(Math.min(100, (c.funds / raceCost(state, office)) * 100), { label: `💰 War chest ${money(c.funds)} (${opp ? `${esc(opp.name)}: ${money(opp.funds)}` : `~${money(raceCost(state, office))} typical`})`, suffix: '%' })}
    ${opp ? `<p><b>${primary ? 'Waiting in the general' : 'Your opponent'}:</b> ${esc(opponentLabel(state, opp))}, ${esc(opp.background)} · quality ${opp.quality}${opp.scandal ? ` · <span class="neg">${opp.scandal} scandal${opp.scandal > 1 ? 's' : ''}</span>` : ''}${c.oppoDone ? ` · file: ${esc(opp.weakness)}` : ''}</p>` : ''}
    ${primary && c.rivals.length ? `<p><b>${nomWord(state, true)} field:</b> ${c.rivals.map((r) => `${esc(r.name)} (quality ${r.quality})`).join(', ')}. ${nomWord(state) === 'convention' ? 'The delegates want a loyal party man, firmly on their side.' : 'Primary voters want a candidate firmly on their side.'}</p>` : ''}
    ${primary ? '' : `<p class="fine">${g.parts.map((x) => `${esc(x.label)} <span class="${x.v >= 0 ? 'pos' : 'neg'}">${x.v >= 0 ? '+' : ''}${Math.round(x.v * 1000) / 10}</span>`).join(' · ')}</p>`}
    <div class="abilities">${Object.entries(ENDORSEMENTS).filter(([id]) => endorsementNow(state, id)).map(([id, e]) => c.endorsements.includes(id) ? chip(`${e.icon} ${endorsementName(state, id, e.name)} ✓`, 'good') : button(`${e.icon} Seek ${endorsementName(state, id, e.name)}`, 'politics.endorse', { arg: id, variant: 'tiny' })).join(' ')}</div>
    <div class="action-grid">
      ${button(W.fundraise, 'politics.fundraise', { hint: 'Twice a year' })}
      ${button('💵 Self-fund (25% of cash)', 'politics.selfFund')}
      ${button(W.ad, 'politics.ad', { arg: 'positive', hint: money(adCost), disabled: c.funds < adCost })}
      ${button(W.attack, 'politics.ad', { arg: 'attack', hint: money(adCost), disabled: c.funds < adCost })}
      ${button(W.canvass, 'politics.canvass', { hint: '+Name recognition' })}
      ${W.treat ? button('🍻 Treat the voters', 'politics.treat', { hint: `Open voting: drink, dinners and a sovereign in the hand · ${money(adCost)}`, disabled: c.funds < adCost }) : ''}
      ${button('🔎 Opposition research', 'politics.oppo', { hint: money(raceCost(state, office) * 0.05), disabled: c.oppoDone })}
      ${button(W.debate, 'politics.debate', { hint: 'Once a year' })}
      ${button('🏳️ Drop out', 'politics.dropOut', { variant: 'danger' })}
    </div>
    ${disclosure('politics.townhall', '🏟️ Town halls: make the race about an issue', `<div class="toggle-row">${ISSUE_IDS.map((id) => button(`${ISSUES[id].icon} ${ISSUES[id].name}`, 'politics.townHall', { arg: id, variant: 'tiny' })).join('')}</div><p class="fine">Pick one where you're closer to the voters than ${esc(opp?.name ?? 'your opponent')} is.</p>`)}`, { icon: '🗳️', accent: 'green' });
}

/** Your seats on a colony's councils (or a SAR's), and what you can do in them. */
function colonialSeatsCard(state) {
  const info = colonyPoliticsInfo(state);
  if (!info) return '';
  const { p, c } = info;
  const y = state.yearly ?? {};
  const seats = Object.values(c.seats ?? {});
  const rows = seats.map((s) => `<li>🏛️ <b>${esc(s.name)}</b> <small>${s.how} ${s.since}, term to ${s.ends}</small></li>`).join('');
  const lead = c.leader ? `<li>⭐ <b>${esc(c.leader.title)}</b> <small>since ${c.leader.since}</small></li>` : '';
  const acts = [
    c.seats?.council ? button('❓ Ask a question in Council', 'colonyPolitics.question', { variant: 'small', disabled: Boolean(y['colonyPolitics.question']) }) : '',
    c.seats?.council ? button('🏛️ The session\'s business', 'colonyPolitics.debate', { variant: 'small', disabled: Boolean(y['colonyPolitics.debate']) }) : '',
    c.leader && !p.sar ? button('✈️ Press for self-government', 'colonyPolitics.selfRule', { variant: 'small', disabled: (c.lastTalks ?? -99) > currentYear(state) - 2, hint: 'A constitutional conference in the imperial capital' }) : '',
    c.leader && p.sar ? button('📜 Deliver the Policy Address', 'colonyPolitics.policyAddress', { variant: 'small', disabled: Boolean(y['colonyPolitics.policyAddress']) }) : '',
    ...seats.map((s) => button(`🚪 Resign from the ${s.body === 'municipal' ? 'town council' : 'Council'}`, 'colonyPolitics.resign', { arg: s.body, variant: 'small ghost' })),
  ].join('');
  const body = rows || lead ? `<ul class="history">${lead}${rows}</ul>${acts ? `<div class="toggle-row">${acts}</div>` : ''}` : `<p class="muted">You hold no seat. ${esc(p.colony)} is governed by ${esc(info.governor)}${p.council ? `, with the ${esc(p.council)}` : ''}. See 📣 Campaign for what is open to you.</p>`;
  return card(p.sar ? 'Your Seats' : 'Colonial Politics', `${meter(c.recognition, { label: 'Your name' })}${meter(c.standing, { label: p.sar ? "Beijing's confidence" : "The Governor's confidence" })}${meter(c.voice, { label: 'Standing with your own people' })}${body}`, { icon: '🏛️' });
}
/** Elections and nominations open here. */
function colonialCampaignCard(state) {
  const info = colonyPoliticsInfo(state);
  if (!info) return '';
  const { p, c } = info;
  const y = state.yearly ?? {};
  const row = (body, name, kind, why) => name ? `<li class="job-row ${why ? 'locked' : ''}"><span class="job-icon">${body === 'municipal' ? '🏙️' : '🏛️'}</span><div class="job-info"><b>${esc(name)}</b><small>${esc(info.voteLabel[kind ?? 'none'])}${why ? '' : ` · campaign ~${money(info.cost[body])}`}</small></div>${button(why ? '🔒' : 'Stand', 'colonyPolitics.stand', { arg: body, variant: 'small', disabled: Boolean(why), title: why ?? '' })}${why ? `<span class="why">${esc(why)}</span>` : ''}</li>` : '';
  const pending = c.candidacy ? `<p class="fine">🗳️ You are standing for the ${esc(c.candidacy.body === 'municipal' ? p.municipal : p.council)}: the poll comes at year's end.</p>` : '';
  const nominated = p.council && !p.sar && ['none', 'settlers', 'property', 'indirect'].includes(p.vote ?? 'none') && !p.nobody ? `<p class="fine">Most unofficial members are nominated by ${esc(info.governor)}: be known, be trusted at Government House, and the letter may come.</p>` : '';
  const leader = p.leader ? `<p class="fine">⭐ ${p.leaderBy === 'committee' ? `The ${esc(p.leader)} is chosen by an Election Committee: in practice, by Beijing.` : `The ${esc(p.leader)} comes from the elected side: win a seat with a party behind you.`}</p>` : '';
  const timeline = p.notes.length ? disclosure('colony.timeline', '📜 How the council came to be', `<ul class="history">${p.notes.map(([yr, t]) => `<li><b>${yr}</b> ${esc(t)}</li>`).join('')}</ul>`) : '';
  return `${card(p.sar ? 'Elections Here' : 'Councils and Elections', `${pending}<ul class="job-board">${row('municipal', p.municipal, p.mvote, info.standMunicipal)}${row('council', p.council, p.vote, info.standCouncil)}</ul>${nominated}${leader}<div class="toggle-row">${button('✍️ Organise a petition', 'colonyPolitics.petition', { variant: 'small', disabled: Boolean(y['colonyPolitics.petition']) || state.character.age < 16, hint: `Your voice up, ${p.sar ? 'Beijing' : 'the Governor'}'s view of you down` })}${button(p.sar ? '🎩 Work the advisory committees' : '🎩 Be seen at Government House', 'colonyPolitics.cultivate', { variant: 'small', disabled: Boolean(y['colonyPolitics.cultivate']) || state.character.age < 21, hint: `~${money(info.cost.municipal)}` })}</div>${timeline}`, { icon: '🗳️' })}`;
}
/** The council as it stands. */
function colonialChamberCard(state) {
  const info = colonyPoliticsInfo(state);
  if (!info?.p.council) return '';
  const { p } = info;
  const last = p.notes.at(-1);
  return card(p.council, `<p class="muted">${esc(p.colony)}: ${esc(info.governor)} governs${p.sar ? '' : ` for ${esc(rulerName(p.ruler))}`}. The ${esc(p.council)}: ${esc(info.voteLabel[p.vote ?? 'none'])}.${last ? ` <b>${last[0]}:</b> ${esc(last[1])}` : ''}</p>${p.nobody ? '' : '<p class="fine">Stand or be nominated from 📣 Campaign.</p>'}`, { icon: '🏛️' });
}

/** Where you stand under colonial rule: with the Governor, or with the movement. */
function colonialStanceCard(state) {
  const info = colonyPoliticsInfo(state);
  if (!info) return '';
  const { c, p } = info;
  const lean = c.voice - c.standing;
  const where = lean > 25 ? `With the movement: ${p.leader ? 'self-government now' : 'a say for your own people'}` : lean < -25 ? 'A loyalist: order, and the Crown\'s good opinion' : 'A moderate: reform at the pace the Governor will allow';
  return card('Where You Stand', `<p class="muted">${esc(where)}.</p><p class="fine">Petitions and votes against the officials move you toward the movement; Government House and votes with the officials, toward loyalism. See 📣 Campaign.</p>`, { icon: '🧭' });
}
