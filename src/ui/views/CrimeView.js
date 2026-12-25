/**
 * ⚖️ Legal → 🗂️ Cases, 🕶️ Crime and 🕴️ Underworld.
 */
import { esc, button, card, chip, kv, meter, disclosure, empty, select } from '../Components.js';
import { RISKY_ACTIONS, CRIME_GROUPS, TASK_FORCE_HEAT, OFFENSES, SEVERITY_LABEL } from '../../modules/legal/index.js';
import { EVIDENCE, stageOf, STAGE_LABEL, caseRef } from '../../modules/crime/Cases.js';
import { docketRole, ROLE_LABEL, resolutions, workActions, workedThisYear, docketMeta } from '../../modules/crime/Docket.js';
import { PRODUCTS, LABS, BUYS, priceHere, canImport, kg } from '../../modules/crime/Drugs.js';
import { JUVENILE_CRIMES, juvenileCrimeHere } from '../../modules/crime/Gangs.js';
import { corruptionHere, drugLawHere, gunsHere, crimeLevelHere } from '../../modules/crime/CrimeWorld.js';
import { underworldCard } from './UnderworldView.js';
import { syndicateCards } from './SyndicateCards.js';
import { meOf } from '../../modules/legal/Underworld.js';
import { partnerOf } from '../../modules/people/People.js';
import { schemesOf, SCHEMES, regulatorsHere } from '../../modules/crime/WhiteCollar.js';
import { crimePlan, crimeDesc } from '../../modules/legal/CrimePlan.js';
import { crimeInEra, drugInEra, drugTradeIllegal, labInEra, hasTech } from '../../modules/world/Eras.js';

const pct = (n) => `${Math.round(n * 100)}%`;
const level = (n) => (n >= 0.7 ? 'very high' : n >= 0.5 ? 'high' : n >= 0.3 ? 'moderate' : 'low');

/* ------------------------------------------------------------------ */
/* Cases                                                               */
/* ------------------------------------------------------------------ */

function caseCard(state, inv, ref = inv.id) {
  const o = OFFENSES[inv.offenseId];
  const stage = stageOf(inv);
  const items = (inv.items ?? []).map((i) => `<li>${EVIDENCE[i.kind]?.icon ?? '•'} ${esc(EVIDENCE[i.kind]?.label ?? i.kind)}${i.kind === 'alibi' ? '' : ` <small class="muted">${pct(i.strength)}</small>`}</li>`).join('');
  const destroyable = (inv.items ?? []).some((i) => EVIDENCE[i.kind]?.destroyable);
  const witness = (inv.items ?? []).some((i) => EVIDENCE[i.kind]?.intimidate);
  const done = (what) => Boolean(inv.id && state.yearly[`case.${inv.id}.${what}`]);
  const corrupt = corruptionHere(state) >= 0.3 || state.legal.crime?.cop;
  const actions = [
    button('🗑️ Destroy evidence', 'crime.destroyEvidence', { arg: ref, variant: 'small danger', disabled: !destroyable || done('destroy'), hint: destroyable ? 'Obstruction if you\'re seen' : 'Nothing you can reach' }),
    button('🤝 Ask for an alibi', 'crime.alibi', { arg: ref, variant: 'small', disabled: done('alibi') || Boolean(inv.alibi), hint: inv.alibi ? `${inv.alibi} will vouch for you` : 'Someone close to you' }),
    button('👔 Lawyer up', 'crime.lawyerUp', { arg: ref, variant: 'small', disabled: Boolean(inv.lawyer), hint: inv.lawyer ? 'Retained' : 'A retainer now' }),
    button('🤫 Lean on a witness', 'crime.intimidate', { arg: ref, variant: 'small danger', disabled: !witness || done('intimidate'), hint: 'Witness intimidation is a felony' }),
    corrupt ? button('💰 Make it go away', 'crime.fixCase', { arg: ref, variant: 'small danger', disabled: done('fix'), hint: `Corruption here: ${level(corruptionHere(state))}` }) : '',
    button('🐀 Cooperate', 'crime.cooperate', { arg: ref, variant: 'small', hint: 'Give them someone bigger' }),
  ].join('');
  return `<div class="case-file">
    <h4>${o?.icon ?? '🗂️'} ${esc(o?.name ?? inv.offenseId)} ${chip(SEVERITY_LABEL[o?.severity] ?? '', o?.severity === 'felony' ? 'bad' : 'warn')} ${chip(STAGE_LABEL[stage], stage === 'warrant' ? 'bad' : stage === 'suspect' ? 'warn' : '')}</h4>
    ${kv([['Investigating', esc(inv.agency ?? 'the police')], ['Lead', esc(inv.lead ?? '—')], inv.context ? ['About', esc(inv.context)] : null, ['Statute', inv.yearsLeft >= 50 ? 'No limit' : `${inv.yearsLeft} yr left`]])}
    ${meter(inv.evidence * 100, { label: '⚖️ Evidence', tone: inv.evidence >= 0.75 ? 'bad' : inv.evidence >= 0.5 ? 'mid' : 'good' })}
    ${meter(inv.discovery * 100, { max: 90, label: '🎯 How close they are', tone: stage === 'warrant' ? 'bad' : stage === 'suspect' ? 'mid' : 'good' })}
    <ul class="plain">${items}</ul>
    <div class="action-grid">${actions}</div>
  </div>`;
}

export function casesView(state) {
  const list = state.legal.investigations ?? [];
  const body = list.length
    ? `<p class="muted">What the police have on you — and what you can still do about it. Every counter-move is once a year per case, and most of them are crimes too.</p>${list.map((inv, i) => caseCard(state, inv, caseRef(inv, i))).join('<hr>')}`
    : `${empty('No open cases. As far as you know.')}${pastCases(state)}`;
  const role = docketRole(state);
  const against = card(role ? 'Cases Against You' : 'Open Cases', body, { icon: '🗂️', accent: list.length ? 'red' : '' });
  // At work in the justice system, your own docket comes first (unless you're the one under investigation).
  const docket = docketCard(state, role);
  const a = state.legal.accused;
  const accused = a ? card('Falsely Accused', `<p>${esc(a.accuser)} has accused you. It isn't true.</p>${kv([['Stage', a.stage === 'charged' ? 'Charged — awaiting trial' : 'Under investigation'], ['Since', `age ${a.since}`], ['Your lawyer', a.lawyer ? 'Retained' : 'None yet']])}<p class="fine">Most accusations are dropped. If it goes to trial, the jury decides — and juries can be wrong.</p>`, { icon: '😨', accent: 'red' }) : '';
  return `${accused}${list.length ? `${against}${docket}` : `${docket}${against}`}`;
}

/* ------------------------------------------------------------------ */
/* Your docket (police, prosecutors, defenders, lawyers, judges)       */
/* ------------------------------------------------------------------ */

const RESULT = { win: ['🏆', 'Won', 'good'], loss: ['😞', 'Lost', 'bad'], settle: ['🤝', 'Plea / settled', ''], lapsed: ['⏳', 'Went cold / lapsed', 'warn'], ruled: ['⚖️', 'Ruled', 'good'], reversed: ['↩️', 'Reversed on appeal', 'bad'] };

function docketCase(state, c) {
  const left = c.due - state.character.age;
  const work = workActions(c).map((w) => button(w.label, 'crime.docket', { arg: `${c.id}:${w.id}`, variant: 'small', disabled: workedThisYear(state, c, w.id), hint: workedThisYear(state, c, w.id) ? 'Done this year' : w.hint })).join('');
  const resolve = resolutions(c).map((r) => button(r.label, 'crime.docket', { arg: `${c.id}:${r.id}`, variant: r.tone === 'danger' ? 'small danger' : 'small', hint: r.hint ?? '' })).join('');
  return `<div class="case-file">
    <h4>${esc(c.title)} ${chip(left <= 0 ? '⏳ Must be resolved this year' : `${left} yr left`, left <= 0 ? 'bad' : left === 1 ? 'warn' : '')} ${c.prep ? chip(`📎 Worked ×${c.prep}`) : ''} ${c.careful ? chip('📖 Briefs read', 'good') : ''}</h4>
    <p>${esc(c.text)}</p>
    ${c.suspect && c.role === 'police' ? `<p class="fine">Suspect: ${esc(c.suspect)}</p>` : ''}
    ${docketMeta(c.role).strength ? meter(c.strength * 100, { label: docketMeta(c.role).strength, tone: c.strength >= 0.6 ? 'good' : c.strength >= 0.35 ? 'mid' : 'bad' }) : ''}
    <div class="action-grid">${work}${resolve}</div>
  </div>`;
}

function docketCard(state, role) {
  const d = state.docket;
  if (!role && !d?.closed?.length) return '';
  const open = (d?.open ?? []).filter((c) => c.role === role);
  const rec = Object.entries(d?.record ?? {}).filter(([, n]) => n).map(([k, n]) => chip(`${RESULT[k]?.[0] ?? '•'} ${RESULT[k]?.[1] ?? k}: ${n}`, RESULT[k]?.[2] ?? '')).join(' ');
  const seat = role === 'judge' ? state.judiciary.seat : null;
  const lawRec = ['lawyer', 'defender', 'prosecutor'].includes(role) && state.law ? kv([['Reputation', `${Math.round(state.law.reputation ?? 30)}/100`], ['Wins · losses · settled', `${state.law.wins ?? 0} · ${state.law.losses ?? 0} · ${state.law.settled ?? 0}`]]) : '';
  const judgeRec = seat ? kv([['Rulings', seat.rulings], ['Reversed on appeal', seat.reversals], ['Reputation', `${seat.reputation}/100`], ['Public approval', `${seat.approval}%`]]) : '';
  const past = (d?.closed ?? []).slice().reverse().map((x) => `<li>${RESULT[x.result]?.[0] ?? '•'} <b>${esc(x.title)}</b> <small class="muted">age ${x.age}${x.note ? ` · ${esc(x.note)}` : ''}</small></li>`).join('');
  const body = `${role ? `<p class="muted">Your ${docketMeta(role).noun === 'family' ? 'families' : docketMeta(role).noun === 'story' ? 'stories' : `${docketMeta(role).noun}s`} stay open until you close them. Work each one once a year; resolve it when you're ready — but a case left too long resolves without you.</p>` : '<p class="muted">You no longer carry cases.</p>'}
    ${rec ? `<p>${rec}</p>` : ''}${lawRec}${judgeRec}
    ${open.length ? open.map((c) => docketCase(state, c)).join('<hr>') : role ? empty('Nothing on your desk right now. New cases arrive each year.') : ''}
    ${role === 'prosecutor' && (state.character.countryId ?? 'US') === 'US' ? '<p class="fine">Ambitious? The District Attorney is elected — run for it on the Politics tab once you\'ve built a record.</p>' : ''}
    ${past ? disclosure('docket.past', `📚 Past cases (${(d.closed ?? []).length})`, `<ul class="plain">${past}</ul>`) : ''}`;
  return card(role ? `Your Docket — ${ROLE_LABEL[role]}` : 'Your Docket', body, { icon: role ? docketMeta(role).icon : '📚', accent: open.some((c) => c.due <= state.character.age) ? 'red' : 'cyan' });
}

/* ------------------------------------------------------------------ */
/* Crime                                                               */
/* ------------------------------------------------------------------ */

function streetCard(state) {
  const c = state.legal.crime;
  if (!c || !(c.heat || c.earned || c.rep || c.guilt)) return '';
  const heat = c.heat ?? 0;
  return card('On the Street', `${meter(heat, { max: 100, label: '🚨 Heat', suffix: '/100', tone: heat >= TASK_FORCE_HEAT ? 'bad' : heat >= 35 ? 'mid' : 'good' })}
    ${meter(c.rep ?? 0, { max: 100, label: '🗣️ Street reputation', suffix: '/100', tone: 'mid' })}
    ${c.guilt ? meter(c.guilt, { max: 100, label: '🌑 Guilt', suffix: '/100', tone: c.guilt >= 50 ? 'bad' : 'mid' }) : ''}
    ${kv([['Criminal earnings', `$${Math.round(c.earned ?? 0).toLocaleString()}`], ['Dirty money (unlaundered)', `$${Math.round(c.dirty ?? 0).toLocaleString()}`], ['Carrying', c.armed ? (c.armed === 'gun' ? '🔫 A gun' : '🔪 A knife') : 'Nothing'], c.cop ? ['On your payroll', esc(c.cop.name)] : null, c.youthGang ? ['Running with', esc(c.youthGang.name)] : null])}
    <p class="fine">Heat makes arrests likelier and old cases surface; above ${TASK_FORCE_HEAT} a task force builds cases. It fades each year — faster if you lay low. Dirty money you can't explain draws the tax authority.</p>
    <div class="action-grid">${button('🙈 Lay low this year', 'legal.layLow', { variant: 'small', disabled: c.layingLow || !heat, hint: 'Heat falls ~70% instead of ~40%' })}${c.guilt ? button('🕯️ Make amends', 'crime.amends', { variant: 'small', disabled: Boolean(state.yearly['crime.amends']) }) : ''}${c.youthGang ? button('🚶 Leave the crew', 'crime.leaveYouthGang', { variant: 'small' }) : ''}${c.straightSince == null ? button('🌅 Go straight', 'crime.goStraight', { variant: 'small', hint: 'Cut your ties; old convictions fade' }) : ''}</div>
    ${c.straightSince != null ? `<p class="pos">🌅 Going straight since age ${c.straightSince}${state.character.age - c.straightSince >= 5 ? ' — reformed: employers weigh your past half as much' : ` (${5 - (state.character.age - c.straightSince)} more clean year${5 - (state.character.age - c.straightSince) === 1 ? '' : 's'} to be seen as reformed)`}.</p>` : ''}`, { icon: '🕶️' });
}

/** Why a crime can't be done right now, or null. */
function crimeBlock(state, r) {
  const age = state.character.age;
  const partnered = (state.people?.list ?? []).some((p) => p.alive && ['spouse', 'partner', 'fiance'].includes(p.relation));
  if (age < r.minAge) return `Age ${r.minAge}+`;
  if (r.needsPartner && !partnered) return 'You need a partner to cheat on';
  const why = r.needs?.(state);
  if (why) return why;
  if (state.yearly[`risky.${r.id}`]) return 'Done this year: lay low';
  return null;
}

/** One picker for every crime, and one panel: the take, the odds, the charge here, the sentence. */
function crimePicker(state, ui) {
  const list = RISKY_ACTIONS.filter((r) => crimeInEra(state, r.id));
  const pick = list.find((r) => r.id === ui.crimePick) ?? null;
  const options = Object.entries(CRIME_GROUPS).map(([gid, g]) => {
    const items = list.filter((r) => (r.group ?? 'personal') === gid);
    return items.length ? `<optgroup label="${esc(`${g.icon} ${g.label}`)}">${items.map((r) => `<option value="${r.id}"${r.id === pick?.id ? ' selected' : ''}>${r.icon} ${esc(r.label)}${crimeBlock(state, r) ? ' 🔒' : ''}</option>`).join('')}</optgroup>` : '';
  }).join('');
  const picker = `<label class="country-pick">What to do<select data-ui-set="crimePick" aria-label="Choose a crime"><option value="">Choose…</option>${options}</select></label>`;
  return `${picker}${pick ? crimePanel(state, pick) : '<p class="fine">Pick something to see what it pays, how likely you are to be caught, and what you would be charged with here.</p>'}`;
}

function crimePanel(state, r) {
  const p = crimePlan(state, r);
  const block = crimeBlock(state, r);
  const c = p.charge;
  const odds = (n) => `${Math.round(n * 100)}%`;
  const rows = [
    ['What it is', esc(crimeDesc(state, r))],
    p.money ? ['Typical take', `$${p.money[0].toLocaleString()} – $${p.money[1].toLocaleString()}${p.skill ? ` <small class="muted">(practice: ${p.skill}/5)</small>` : ''}`] : null,
    p.note ? ['Upside', esc(p.note)] : null,
    p.caught ? ['Caught in the act', `<b class="${p.caught >= 0.3 ? 'neg' : ''}">${odds(p.caught)}</b>`] : null,
    p.later ? ['Found out later', `${odds(p.later)} <small class="muted">(an investigation opens)</small>`] : null,
    p.harm ? ['Other risk', esc(p.harm)] : null,
    c ? ['Charged as', `${chip(c.grade, c.severity === 'felony' ? 'bad' : c.severity === 'misdemeanor' ? 'warn' : '')} ${esc(c.name)}${c.legalHere ? '' : ` ${chip('Not a crime here', 'good')}`}`] : ['Charged as', 'Nothing: it isn\'t a crime'],
    c ? ['Sentence', esc(c.sentence)] : null,
    c ? ['Follows you abroad', esc(c.abroad)] : null,
  ].filter(Boolean);
  return `<div class="country-panel" style="border-top:1px solid var(--line,#333);margin-top:10px;padding-top:8px">
    <h3 style="margin:4px 0">${r.icon} ${esc(r.label)}</h3>
    ${kv(rows)}
    ${block ? `<p class="why">${esc(block)}</p>` : ''}
    <div class="btn-row">${button(`${r.icon} Do it`, `legal.${r.id}`, { variant: 'danger', disabled: Boolean(block), hint: block ?? crimeDesc(state, r) })}</div>
  </div>`;
}

function crimesCard(state, ui = {}) {
  const age = state.character.age;
  const youth = age < 18 ? `<h4 class="sub">🧒 Growing up wrong</h4><div class="action-grid">${JUVENILE_CRIMES.filter((r) => juvenileCrimeHere(state, r)).map((r) => button(`${r.icon} ${r.label}`, `crime.${r.id}`, { variant: 'danger', disabled: age < r.minAge || Boolean(state.yearly[`risky.${r.id}`]), hint: age < r.minAge ? `Age ${r.minAge}+` : r.desc })).join('')}</div><p class="fine">Under 18 you go to the youth court: diversion for a first offence, juvenile probation, or youth detention. Most of it is sealed at 18.</p>` : '';
  const groups = crimePicker(state, ui);
  const kidnapHere = ['MX', 'VE', 'BR', 'CO', 'NG', 'ZA', 'PH', 'HT', 'GT', 'PE', 'EC', 'IN', 'PK'].includes(state.character.countryId);
  const armed = state.legal.crime?.armed;
  const violence = disclosure('crime.violence', '🩸 Violence', `<div class="action-grid">
    ${button('🥷 Mug someone', 'crime.mug', { variant: 'danger', disabled: age < 13 || Boolean(state.yearly['risky.mug']), hint: armed ? 'Armed robbery' : 'Robbery' })}
    ${kidnapHere ? button('🚐 Express kidnapping', 'crime.kidnap', { variant: 'danger', disabled: age < 18 || !armed || Boolean(state.yearly['risky.kidnap']), hint: armed ? 'ATM to ATM until the accounts are empty' : 'You would need a weapon' }) : ''}
    ${button('🔪 Carry a knife', 'crime.arm', { arg: 'knife', variant: 'small', disabled: age < 14 || armed === 'knife' })}
    ${button('🔫 Buy a gun', 'crime.arm', { arg: 'gun', variant: 'small danger', disabled: age < 14 || armed === 'gun', hint: `Guns here: ${{ easy: 'easy to get', market: 'a black market', hard: 'very hard to get' }[gunsHere(state)]}` })}
    ${armed ? button('🗑️ Get rid of it', 'crime.arm', { arg: 'none', variant: 'small' }) : ''}
  </div>${(() => {
    const partner = partnerOf(state);
    const abuse = state.legal.crime?.abuse;
    if (!partner && !abuse?.incidents) return '';
    return `<h4 class="sub">🥀 At home</h4><div class="action-grid">
      ${partner ? button(`${hasTech(state, 'mobilePhone') ? '📱' : '✉️'} Control ${esc(partner.firstName)}`, 'crime.abusePartner', { arg: 'control', variant: 'danger', disabled: age < 16 || Boolean(state.yearly['risky.abuse.control']), hint: hasTech(state, 'mobilePhone') ? 'Their phone, their friends, their money' : 'Their letters, their friends, their money' }) : ''}
      ${partner ? button(`✋ Hit ${esc(partner.firstName)}`, 'crime.abusePartner', { arg: 'assault', variant: 'danger', disabled: age < 16 || Boolean(state.yearly['risky.abuse.assault']), hint: 'Domestic assault' }) : ''}
      ${abuse?.incidents ? button('🪑 Join a perpetrator programme', 'crime.abuseProgramme', { variant: 'small', disabled: Boolean(state.yearly['crime.abuseProgramme']), hint: 'Accountability, and a way to stop' }) : ''}
    </div><p class="fine">Abuse escalates, and it never pays: partners leave and report, children carry it, and courts issue protective orders.${abuse?.incidents ? ` Incidents with ${esc(partner?.firstName ?? 'your partner')}: ${abuse.incidents}.` : ''}</p>`;
  })()}<p class="fine">Carrying a weapon changes every confrontation: some people back down, some get hurt, and some die. Killing is never a choice on this screen — it is what happens when a choice goes wrong.</p>`);
  return card('Crime', `<p class="muted">Every one of these can follow you: records, suspended licences, denied clearances, people you hurt. Streets here: ${level(crimeLevelHere(state))} crime, ${level(corruptionHere(state))} corruption.</p>${youth}${groups}${violence}`, { icon: '😈', accent: 'red' });
}

function drugsCard(state) {
  if (state.character.age < 14) return '';
  // Before prohibition there was no drug trade to run: laudanum and cocaine tonics were sold over the counter.
  if (state.era && !drugTradeIllegal(state) && !state.legal.crime?.drugs?.product) return '';
  const d = state.legal.crime?.drugs;
  const law = drugLawHere(state);
  const products = Object.entries(PRODUCTS).filter(([id]) => drugInEra(state, id)).map(([id, p]) => ({ value: id, label: `${p.icon} ${p.label} — $${priceHere(state, id).toLocaleString()}/kg wholesale, $${priceHere(state, id, 'retail').toLocaleString()} street` }));
  const sizes = Object.entries(BUYS).map(([id, b]) => ({ value: id, label: `${b.label}${b.rep ? ` (rep ${b.rep}+)` : ''}` }));
  const has = d && d.stash > 0.05;
  const status = d && (has || d.lab || d.runners || d.shipment) ? kv([
    ['Stash', has ? `${kg(d.stash)} kg ${PRODUCTS[d.product].label.toLowerCase()} · ${Math.round(d.purity * 100)}% pure${d.laced ? ' · ☠️ laced with fentanyl' : ''}` : 'Empty'],
    d.lab ? ['Production', `${LABS[d.lab].icon} ${LABS[d.lab].label}`] : null,
    ['Runners', d.runners || 'None'],
    ['Territory', `${Math.round(d.territory)}% of the local market`],
    d.shipment ? ['Shipment', `🚢 ${d.shipment.weight} kg ${PRODUCTS[d.shipment.product].label.toLowerCase()} on the water`] : null,
    ['Lifetime sales', `$${Math.round(d.sold).toLocaleString()}`],
  ]) : '<p class="muted">You\'re not in the trade.</p>';
  const y = (k) => Boolean(state.yearly[k]);
  const source = `<h4 class="sub">1 · Source</h4><div class="toggle-row" data-collect-root>${select('product', products)}${select('size', sizes)}${button('🤝 Buy from a connect', 'crime.drugBuy', { variant: 'small danger', collect: true })}</div>
    <div class="action-grid">${Object.entries(LABS).filter(([id]) => labInEra(state, id)).map(([id, l]) => button(`${l.icon} ${l.label}`, 'crime.drugLab', { arg: id, variant: 'small danger', disabled: Boolean(d?.lab) || state.character.age < 18, hint: `${PRODUCTS[l.product].label}, $${l.cost.toLocaleString()}` })).join('')}${d?.lab ? button('🧽 Shut the lab', 'crime.closeLab', { variant: 'small' }) : ''}
    ${Object.keys(PRODUCTS).filter((id) => id !== 'cannabis' && drugInEra(state, id)).map((id) => button(`🚢 Import ${PRODUCTS[id].label.toLowerCase()}`, 'crime.drugImport', { arg: id, variant: 'small danger', disabled: !canImport(state) || Boolean(d?.shipment), hint: canImport(state) ? '100 kg in a container' : 'Needs an outfit or 60+ rep' })).join('')}</div>`;
  const process = `<h4 class="sub">2 · Process</h4><div class="action-grid">${button('⚖️ Cut it', 'crime.drugCut', { arg: 'cut', variant: 'small danger', disabled: !has || y('drug.cut'), hint: '+50% weight, lower purity' })}${!drugInEra(state, 'fentanyl') ? '' : button('☠️ Stretch it with fentanyl', 'crime.drugCut', { arg: 'fentanyl', variant: 'small danger', disabled: !has || y('drug.cut') || !['heroin', 'cocaine'].includes(d?.product), hint: 'Double the weight. People will die.' })}</div>`;
  const runnerOpts = [1, 2, 4, 6, 10].map((n) => button(`🧢 ${n} runner${n === 1 ? '' : 's'}`, 'crime.drugRunners', { arg: n, variant: 'tiny', disabled: y('drug.runners') || d?.runners === n })).join('');
  const distribute = `<h4 class="sub">3 · Distribute</h4><div class="action-grid">${button('✋ Sell hand to hand', 'crime.drugSell', { arg: 'street', variant: 'small danger', disabled: !has || y('drug.sell.street'), hint: 'Retail money, retail risk' })}${button('📦 Sell weight to dealers', 'crime.drugSell', { arg: 'weight', variant: 'small danger', disabled: !has || y('drug.sell.weight'), hint: 'Less money, less risk, more informants' })}</div>
    <div class="action-grid">${runnerOpts}${d?.runners ? button('Pull them off', 'crime.drugRunners', { arg: 0, variant: 'tiny' }) : ''}</div>
    ${d && (has || d.lab || d.runners) ? `<div class="action-grid">${button('🚽 Get out of the trade', 'crime.drugQuit', { variant: 'small' })}</div>` : ''}`;
  return card('The Drug Trade', `${status}${disclosure('crime.drugs.chain', '🔗 The supply chain', `${source}${process}${distribute}`, { open: Boolean(has) })}
    <p class="fine">${law.note ? `${esc(law.note)} ` : ''}Caught with up to a kilo: possession with intent; up to ten: distribution; more: trafficking${law.death ? ' — a capital crime here' : ''}. Runners sell all year and some of them talk. Every customer who overdoses was someone's child.</p>`, { icon: '💊', accent: 'red' });
}

function corruptionCard(state) {
  const c = state.legal.crime;
  if (!c || !(c.heat || c.drugs?.stash || c.cop)) return '';
  const corrupt = corruptionHere(state);
  return card('Friends in Uniform', `<p class="muted">Corruption here is ${level(corrupt)}: ${corrupt >= 0.5 ? 'police and court clerks are routinely paid off.' : corrupt >= 0.3 ? 'some officers can be bought — and some are watching for people who try.' : 'trying to bribe an officer is the fastest way to a second charge.'}</p>
    ${c.cop ? kv([['On the payroll', esc(c.cop.name)], ['Retainer', `$${c.cop.fee.toLocaleString()}/yr`]]) : ''}
    <div class="action-grid">${c.cop ? button('✂️ Stop paying', 'crime.dropCop', { variant: 'small' }) : button('🚔 Put a detective on the payroll', 'crime.payrollCop', { variant: 'small danger', disabled: Boolean(state.yearly['crime.payroll']), hint: 'Warnings before raids; slower cases' })}</div>`, { icon: '💵' });
}

function schemesCard(state) {
  const list = schemesOf(state);
  if (!list.length) return '';
  const R = regulatorsHere(state);
  const rows = list.map((s) => {
    const d = SCHEMES[s.kind];
    return `<div class="case-file"><h4>${d.icon} ${esc(d.name)} ${chip(`since age ${s.since}`)}</h4>
      ${meter(Math.min(100, s.heat), { max: 100, label: '🔥 Heat', suffix: '/100', tone: s.heat >= 70 ? 'bad' : s.heat >= 40 ? 'mid' : 'good' })}
      <p class="fine">Taken so far: $${s.take.toLocaleString()} · cover-ups: ${s.coverUps}</p>
      <div class="action-grid">${button('🛑 Unwind it quietly', 'crime.scheme', { arg: `${s.kind}:stop`, variant: 'small', hint: 'The paper trail stays' })}${button(`🙋 Self-report to ${R.prosecutor}`, 'crime.scheme', { arg: `${s.kind}:confess`, variant: 'small danger', hint: 'Cooperation: a plea and less time' })}</div></div>`;
  }).join('<hr>');
  return card('White-Collar Schemes', `<p class="muted">They pay every year and they grow every year — and so does the paper trail. At 100 heat, it comes apart.</p>${rows}`, { icon: '📊', accent: 'red' });
}

export function crimeView(state, ui = {}) {
  return `${schemesCard(state)}${streetCard(state)}${crimesCard(state, ui)}${drugsCard(state)}${corruptionCard(state)}`;
}

export function underworldView(state) {
  const card0 = underworldCard(state);
  return (card0 || card('The Underworld', empty(meOf(state) ? '' : 'No outfit knows your name yet. Build a reputation on the street first.'), { icon: '🕴️' })) + syndicateCards(state);
}

/** With nothing open: your record, and how earlier cases ended. */
function pastCases(state) {
  const rec = state.legal.record ?? [];
  if (!rec.length) return '<p class="fine">Your record is clean.</p>';
  const rows = [...rec].reverse().slice(0, 8).map((r) => `<li><small>age ${r.age}</small> ${esc(r.offense ?? r.charge ?? r.label ?? r.name ?? 'Offence')} <small class="muted">${esc(r.severity ?? '')}${r.sentence ? ` · ${esc(String(r.sentence))}` : ''}${r.sealed ? ' · sealed' : ''}${r.pardoned ? ' · pardoned' : ''}${r.spent ? ' · spent' : ''}</small></li>`).join('');
  return `<h4 class="sub">On your record</h4><ul class="history">${rows}</ul><p class="fine">Expungement, sealing and pardons are on the Status tab.</p>`;
}
