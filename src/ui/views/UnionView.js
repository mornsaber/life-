/**
 * Unions on the Career tab: your local (power, money, leadership, your post
 * and what officers can do) and the labor movement in your state.
 */
import { worksCouncilOf, federationOf } from '../../modules/career/UnionLife.js';
import { yearNow } from '../../modules/world/Eras.js';
import { esc, money, button, card, chip, meter, kv, disclosure } from '../Components.js';
import { unionFor, unionById, unionsInState, unionPower, myUnion, myRole, runEligibility, electionOdds, UNION_ROLES, UNION_ACTIONS, DUES_LEVELS, rightToWork, roleTitle, rolePay, ROLE_ORDER } from '../../modules/career/LaborUnions.js';
import { lawValue } from '../../modules/politics/Laws.js';
import { organizeEligibility, driveUnion, electionWinChance, DRIVE_SIGNUPS } from '../../modules/career/LaborUnions.js';
import { stateOf } from '../../modules/life/Regions.js';
import { bargainingUnit, memberUnion } from '../../modules/career/BargainingUnits.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const tone = (p) => (p >= 60 ? 'good' : p >= 35 ? 'mid' : 'bad');

/** Lookup without creating anything (views never mutate state). */
function recordFor(state, eu) {
  if (!eu) return null;
  return unionById(state, eu.unionId) ?? Object.values(state.unions?.byId ?? {}).find((u) => u.name === eu.name && u.stateId === eu.stateId) ?? null;
}

function stats(u) {
  return `${meter(unionPower(u), { label: '✊ Union power', tone: tone(unionPower(u)) })}
    ${kv([
      ['Members', `${u.members.toLocaleString()} · ${pct(u.density)} of the industry`],
      ['Treasury', money(u.treasury)],
      ['Strike fund', money(u.strikeFund)],
      ['Militancy', `${u.militancy}/100`],
      ['Political clout', `${u.clout}/100`],
      ['President', `${esc(u.president.name)}${u.president.player ? ' (you)' : ''} · ${u.president.years} yr`],
      ['Last settlement', u.lastSettlement ? `+${u.lastSettlement}% over three years` : '—'],
      ['Next election', `${u.electionIn} yr`],
    ])}`;
}

/** The union panel inside your job card. */
export function unionPanel(state, job) {
  if (!job.employer.union) return organizePanel(state, job);
  const unit = bargainingUnit(state, job);
  const eu = memberUnion(job) ?? unit?.union ?? job.employer.union;
  const u = recordFor(state, eu);
  const terms = eu.association ? chip('Staff association: pay review body, no bargaining or strikes') : chip(eu.strike ? 'Strikes allowed' : 'No-strike clause → arbitration', eu.strike ? 'warn' : '');
  const head = `<b>✊ ${esc(eu.name)}</b> ${terms} ${eu.association ? '' : chip(`Contract: ${eu.contractYearsLeft} yr left`)} ${u ? chip(`Power ${unionPower(u)}/100`, tone(unionPower(u)) === 'good' ? 'green' : '') : ''}`;
  if (unit?.excluded) return `<div class="union">${head}<p class="fine">${esc(unit.excluded)}.</p></div>`;
  if (!job.unionMember) return `<div class="union">${head}<p class="fine">You're covered by the contract but not a member.</p>${button('✊ Join the union', 'career.joinUnion', { variant: 'small' })}</div>`;
  const role = myRole(state) ?? 'member';
  return `<div class="union">${head}<p class="fine">${roleTitle(state, role)} · dues ${((u?.duesRate ?? eu.duesRate) * 100).toFixed(1)}% · grievance protection · contract votes. See "Your Union" below.</p>${button('Leave union', 'career.leaveUnion', { variant: 'ghost small' })}</div>`;
}

/** Your local in full: its numbers, your post, elections and officer actions. */
function myUnionCard(state) {
  const u = myUnion(state);
  const mine = state.unions?.mine;
  if (!u || !mine) return '';
  const role = mine.role;
  const officer = UNION_ROLES[role].rank >= UNION_ROLES.officer.rank;
  const left = UNION_ACTIONS - (state.yearly['unions.act'] ?? 0);
  // The next posts up: the local's, then the union's own (regional, national, the top).
  const runs = ROLE_ORDER.filter((r) => UNION_ROLES[r].rank > UNION_ROLES[role].rank && UNION_ROLES[r].rank <= UNION_ROLES[role].rank + 2).map((r) => {
    const check = runEligibility(state, r);
    const odds = ['steward', 'chiefSteward'].includes(r) ? null : Math.round(electionOdds(state, r) * 100);
    return button(r === 'steward' ? `🦺 Become a ${roleTitle(state, 'steward').toLowerCase()}` : r === 'chiefSteward' ? `🦺 Become ${roleTitle(state, 'chiefSteward').toLowerCase()}` : `🗳️ Run for ${roleTitle(state, r)}${UNION_ROLES[r].wide ? ' (convention)' : ''}`, 'unions.run', { arg: r, variant: 'small', disabled: !check.ok, title: check.reason ?? '', hint: check.ok ? (odds !== null ? `≈${odds}% to win · election in ${u.electionIn} yr` : `${money(rolePay(u, r))}/yr stipend`) : check.reason });
  }).join('');
  const pay = rolePay(u, role);
  const actions = officer ? `<h4 class="sub">Officer actions <small class="muted">${left} left this year</small></h4>
    <div class="action-grid">
      ${button('📈 Organize a new shop', 'unions.organize', { disabled: left <= 0, hint: `${money(Math.round(Math.min(250000, Math.max(15000, u.members * 6))))} from the treasury` })}
      ${button('📣 Mobilize the members', 'unions.mobilize', { disabled: left <= 0, hint: '+Militancy' })}
      ${button('🏦 Build the strike fund', 'unions.strikeFund', { disabled: left <= 0, hint: '30% of the general fund' })}
      ${button(state.politics?.campaign && role === 'president' ? '🗳️ Endorse your own campaign' : '🗳️ Endorse pro-labor candidates', 'unions.endorse', { disabled: left <= 0, hint: state.politics?.campaign && role === 'president' ? 'Labor endorsement + PAC money' : '+Political clout' })}
    </div>
    ${role === 'president' ? `<div class="toggle-row">${Object.entries(DUES_LEVELS).map(([k, d]) => button(d.label, 'unions.dues', { arg: k, variant: Math.abs(u.duesRate - d.rate) < 1e-6 ? 'tiny on' : 'tiny' })).join('')}</div>
    <div class="toggle-row">${button('💼 Skim the treasury', 'unions.embezzle', { variant: 'tiny danger', hint: 'Embezzlement' })}</div>` : ''}
    <p class="fine">At contract time you sit at the bargaining table yourself. Lobby the legislature from the Politics tab.</p>` : '';
  return card(`Your Union: ${esc(u.name)}`, `
    <p>${chip(`${roleTitle(state, role)}${UNION_ROLES[role].wide ? ' (union-wide)' : ''}`, role === 'member' ? '' : 'cyan')} ${chip(`Standing ${mine.standing}/100`)} ${mine.candidacy ? chip(`🗳️ Running for ${roleTitle(state, mine.candidacy)}`, 'warn') : ''} ${pay ? chip(`${money(pay)}/yr`) : ''}</p>
    ${stats(u)}
    <div class="toggle-row">${runs}${role !== 'member' ? button('Step down', 'unions.stepDown', { variant: 'ghost small' }) : ''}</div>
    ${actions}
    ${u.history.length ? disclosure(`union-${u.id}`, 'Recent history', `<ul class="history">${u.history.slice().reverse().map((h) => `<li>${h.icon} <small>age ${h.age}</small> ${esc(h.text)}</li>`).join('')}</ul>`) : ''}`, { icon: '✊', accent: 'red' });
}

/** Every union local in your state. */
function movementCard(state) {
  const list = unionsInState(state);
  if (!list.length) return '';
  const rtw = rightToWork(state);
  const rows = list.map((u) => `<li class="report-row"><div><b>${esc(u.name)}</b> <small class="muted">${u.members.toLocaleString()} members · ${pct(u.density)} density · president ${esc(u.president.name)}${u.onStrike ? ' · ✊ struck this year' : ''}</small></div><div>${chip(`Power ${unionPower(u)}`, tone(unionPower(u)) === 'good' ? 'green' : '')}</div></li>`).join('');
  // British spelling where the country spells it so.
  const labour = ['GB', 'IE', 'AU', 'NZ', 'CA', 'IN', 'ZA', 'SG'].includes(state.character.countryId) ? 'Labour' : 'Labor';
  return card(`${labour} in ${esc(stateOf(state).name)}`, `
    <p class="fine">${rtw ? '✊ Right-to-work state: no agency fees, weaker unions.' : '✊ Union-security clauses allowed.'} ${lawValue(state, 'cardCheck') ? '🗳️ Card-check recognition.' : ''}</p>
    ${disclosure('labor-movement', `${list.length} union locals`, `<ul class="history">${rows}</ul>`)}`, { icon: '🏭' });
}

export function unionCards(state) {
  return myUnionCard(state) + workplaceVoiceCard(state) + movementCard(state);
}

/** The works council at your workplace, the national federation's council, and a party's nomination. */
function workplaceVoiceCard(state) {
  const body = worksCouncilOf(state);
  const c = state.unions?.council;
  const mine = state.unions?.mine;
  const fed = federationOf(state.character.countryId ?? 'US', yearNow(state));
  const canFed = mine && fed && (UNION_ROLES[mine.role]?.rank ?? 0) >= UNION_ROLES.national.rank;
  const sp = state.politics?.unionSponsored;
  if (!body && !c && !canFed && !mine?.federation && !sp) return '';
  const council = c ? `<p>🗳️ ${c.chair ? `Chair of the <b>${esc(c.body)}</b>` : `Member of the <b>${esc(c.body)}</b>`} since age ${c.since}.</p>${c.chair ? '' : button('🗳️ Stand for chair', 'unionLife.chairCouncil', { variant: 'small', disabled: state.character.age - c.since < 2 || Boolean(state.yearly['unionLife.chair']), hint: state.character.age - c.since < 2 ? 'After two years' : 'The council elects its chair' })}`
    : body ? `<p class="fine">Everyone here elects the <b>${esc(body)}</b>, union members or not: it must be consulted on hirings, dismissals, overtime and the rota.</p>${button(`🗳️ Stand for the ${body}`, 'unionLife.standCouncil', { variant: 'small', disabled: Boolean(state.yearly['unionLife.council']) })}` : '';
  const federation = mine?.federation ? `<p>✊ On <b>${esc(mine.federation.body)}</b> since age ${mine.federation.since}.</p>` : canFed ? `<p class="fine">The national centre's congress elects its council from the unions' leaders.</p>${button(`✊ Stand for ${fed}`, 'unionLife.federation', { variant: 'small', disabled: Boolean(state.yearly['unionLife.federation']) })}` : '';
  const party = sp ? `<p>🌹 A union-sponsored candidate (until age ${sp.until}): declare from the Politics tab and the unions and your party will back you.</p>` : '';
  return card('Workplace & Movement', `${council}${federation}${party}`, { icon: '🗳️' });
}

/** A unionized business: its local and contract. */
export function businessUnionPanel(state, biz) {
  if (!biz.staff?.unionized) return '';
  const u = unionById(state, biz.union?.unionId);
  if (!u) return `<p class="fine">✊ Unionized — the local's contract arrives at the next year-end.</p>`;
  return `<h4 class="sub">✊ ${esc(u.name)}</h4>${kv([
    ['Contract', `${biz.union.contractYearsLeft} yr left${biz.union.lastRaise ? ` · last deal +${biz.union.lastRaise}%` : ''}`],
    ['Union power', `${unionPower(u)}/100 · strike fund ${money(u.strikeFund)}`],
    ['Labor cost premium', `+${Math.round(biz.staff.costPremium * 100)}% over market`],
    biz.union.grievances ? ['Grievances lost', String(biz.union.grievances)] : null,
    biz.lastYear?.strikeWeeks ? ['Last year', `${biz.lastYear.strikeWeeks} weeks on strike`] : null,
  ].filter(Boolean))}`;
}

export { unionFor };

/** No union yet: organize one from the inside. */
function organizePanel(state, job) {
  const d = state.unions?.drive;
  if (d && d.employerId === job.employer.id) {
    const left = DRIVE_SIGNUPS - (state.yearly['unions.cards'] ?? 0);
    const cardCheck = lawValue(state, 'cardCheck');
    return `<div class="union">
      <b>✊ Organizing ${esc(job.employer.name)}</b> ${chip(esc(d.union.name))} ${d.filed ? chip('🗳️ Election filed', 'warn') : ''}
      ${meter(d.support, { label: '📝 Coworkers who signed cards', tone: d.support > 50 ? 'good' : d.support >= 30 ? 'mid' : 'bad' })}
      <p class="fine">${d.filed ? `The vote is at year-end: ≈${Math.round(electionWinChance(state, d) * 100)}% to win. Keep signing people up — the company will campaign against it.` : cardCheck ? 'Card check is the law here: sign up a majority and the union is recognized without an election.' : 'File for an election once enough coworkers have signed — a majority gives you a real shot.'} Firing an organizer is illegal, but it happens.</p>
      <div class="toggle-row">
        ${button('📝 Sign up coworkers', 'unions.signCards', { variant: 'small', disabled: left <= 0, hint: left > 0 ? `${left} left this year` : 'Next year' })}
        ${d.filed ? '' : button('🗳️ File for an election', 'unions.fileElection', { variant: 'small', disabled: d.support < 30, hint: d.support < 30 ? 'Needs 30% signed' : `≈${Math.round(electionWinChance(state, d) * 100)}% to win as it stands` })}
        ${button('Drop the drive', 'unions.dropDrive', { variant: 'ghost small' })}
      </div></div>`;
  }
  const check = organizeEligibility(state);
  const u = driveUnion(job);
  return `<div class="union"><b>✊ No union here</b> <small class="muted">${esc(u.name)} represents workers like you.</small>
    <div class="toggle-row">${button('✊ Start organizing your workplace', 'unions.startDrive', { variant: 'small', disabled: !check.ok, hint: check.ok ? 'Talk to coworkers, sign cards, win a vote' : check.reason })}</div></div>`;
}
