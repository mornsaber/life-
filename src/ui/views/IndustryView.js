/**
 * Industry & Trade: what the country lives by and which way each trade is going, the town's own
 * trade, your job's outlook, and the laws of trade and money in force (World tab).
 */
import { esc, card, kv, money, button, select } from '../Components.js';
import { foundable, marginParts, plantAge, modernCost, STYLES } from '../../modules/industry/Concerns.js';
import { INDUSTRIES, industryHealth, crisisHere, oilPrice, industryOfProfession, emergent, growthHere, industryName, worldTension, greatPowerList } from '../../modules/industry/IndustryEngine.js';
import { COUNTRIES } from '../../modules/world/Countries.js';
import { topIndustries, townTrade, jobOutlook } from '../../modules/industry/Sync.js';
import { policyLabel, OWN_SECTORS } from '../../modules/industry/IndustryPolicy.js';
import { SECTORS } from '../../modules/world/OwnershipHistory.js';
import { levelValue } from '../../modules/politics/Laws.js';
import { statuteIn } from '../../modules/politics/StatuteBook.js';
import { stateShare } from '../../modules/world/Ownership.js';
import { REGIONS } from '../../modules/life/Regions.js';
import { getProfession } from '../../modules/career/JobTrees.js';

/** A city, not a pit village or a mill town. */
const bigTown = (state) => { const r = REGIONS[state.character.regionId] ?? COUNTRIES[state.character.countryId]?.cities?.[state.character.regionId]; return ['mega', 'large', 'major'].includes(r?.size) || /metro|capital/i.test(r?.type ?? ''); };
const trend = (h) => (h > 0.35 ? '⬆️ booming' : h > 0.08 ? '↗️ growing' : h > -0.08 ? '➡️ steady' : h > -0.35 ? '↘️ shrinking' : '⬇️ in decline');
const CAUSE = { financial: 'a banking crisis', trade: 'a crash abroad', oil: 'the oil price', industry: 'industries closing' };

export function industryCard(state) {
  if (!emergent(state) || !state.industry?.c?.[state.character?.countryId ?? 'US']) return '';
  const cc = state.character.countryId ?? 'US';
  const list = topIndustries(state, 7);
  if (!list.length) return '';
  const rows = list.map(([id, share, health, jobs]) => {
    const I = INDUSTRIES[id];
    const jobsNote = jobs < health - 0.25 ? ' · machines and imports are taking the jobs' : '';
    return `<li>${I.icon} <b>${esc(industryName(state, id))}</b> <small>${Math.round(share * 100)}% of output · ${trend(health)}${jobsNote}</small></li>`;
  }).join('');
  const town = townTrade(state);
  const where = (REGIONS[state.character.regionId]?.name ?? 'Your town').split(',')[0];
  const job = state.career?.job;
  const jobInd = job ? industryOfProfession(job.professionId, state) : null;
  const crisis = crisisHere(state);
  const at = (law) => levelValue(state, law, 'federal', cc === 'US' ? null : cc);
  const owned = OWN_SECTORS.filter((s) => stateShare(state, s, cc) >= 1).map((s) => SECTORS[s].label);
  const laws = [
    ['Trade', policyLabel('tariff', at('tariff') ?? 'revenue')],
    ['Money', `${statuteIn(state, 'goldStandard', cc) ? 'on the gold standard' : 'off gold'}${statuteIn(state, 'lenderOfLastResort', cc) ? ' · a lender of last resort' : ''}${statuteIn(state, 'depositInsurance', cc) ? ' · deposits insured' : ''}`],
    ['Banks', policyLabel('bankRegulation', at('bankRegulation') ?? 'standard')],
    ['Industry', policyLabel('industrialPolicy', at('industrialPolicy') ?? 'laissezFaire')],
    ['Unions', statuteIn(state, 'tradeUnionsLegal', cc) ? 'lawful' : 'unlawful: combinations are conspiracy'],
    ['Tax & welfare', [statuteIn(state, 'incomeTax', cc) ? 'income tax' : 'no income tax', statuteIn(state, 'sicknessInsurance', cc) && 'sickness insurance', statuteIn(state, 'statePension', cc) && 'a state pension', statuteIn(state, 'nationalInsurance', cc) && 'national insurance'].filter(Boolean).join(' · ')],
    ['The powers', `${greatPowerList(state).slice(0, 4).map((x) => COUNTRIES[x]?.name ?? x).join(', ')} · ${worldTension(state) > 0.6 ? 'on the brink of war' : worldTension(state) > 0.4 ? 'an arms race' : 'at peace with each other'}`],
    ['Conscription', statuteIn(state, 'conscription', cc) ? 'in force' : 'none'],
    ['In public hands', owned.length ? owned.join(', ') : 'nothing'],
  ];
  const oil = oilPrice(state);
  return card('Industry & Trade', `<ul class="history">${rows}</ul>
    ${town ? `<p class="fine">🏘️ ${esc(where)} ${bigTown(state) ? 'lives by' : `is a ${esc(town.town)}:`} ${esc(town.name.toLowerCase())}, ${trend(town.jobs).replace(/^\S+ /, '')}.</p>` : ''}
    ${jobInd ? `<p class="fine">💼 Your trade (${esc(getProfession(job.professionId)?.name ?? '')}) works in ${esc(industryName(state, jobInd).toLowerCase())}: jobs ${trend(jobOutlook(state, job.professionId)).replace(/^\S+ /, '')}.</p>` : ''}
    ${crisis ? `<p class="fine">📉 A crisis: ${esc(CAUSE[crisis.cause] ?? 'a crash')}, since ${crisis.year}.</p>` : `<p class="fine">${growthHere(state) >= 0 ? '📈' : '📉'} Output ${growthHere(state) >= 0 ? 'grew' : 'shrank'} ${Math.abs(Math.round(growthHere(state) * 1000) / 10)}% last year.</p>`}
    ${oil > 1.5 ? `<p class="fine">🛢️ Oil costs ${Math.round(oil * 10) / 10}× what it did: the exporters' cartel.</p>` : ''}
    ${kv(laws)}
    <p class="fine">These are laws: pass or repeal them from 🏛️ Chamber, or the government will as times change.</p>`, { icon: '🏭' });
}

/** Your industrial concerns: what each earns, why, and the owner's decisions (Business tab). */
export function concernsCard(state) {
  const mine = state.concerns ?? [];
  if (!mine.length) return '';
  const now = state.character.birthYear + state.character.age;
  const rows = mine.map((c) => {
    const I = INDUSTRIES[c.industry];
    const age = plantAge(state, c);
    const why = (c.lastWhy ?? marginParts(state, c).map(([k, d]) => [k, Math.round(d * 1000) / 10])).filter(([, d]) => d).map(([k, d]) => `${esc(k)} ${d > 0 ? '+' : ''}${d}%`).join(' · ');
    const style = c.style ?? 'fair';
    return `<li class="report-row"><div><b>${I.icon} ${esc(c.name)}</b> <small class="muted">${esc(industryName(state, c.industry))} · since ${c.since}${(c.ownerPct ?? 1) < 1 ? ` · you hold ${Math.round((c.ownerPct ?? 1) * 100)}%` : ''}${c.cartel ? ' · in the cartel' : ''}${c.colonial ? ' · a concession' : ''}${c.warOrders ? ' · on war orders' : ''}</small></div>
      ${kv([
        ['Last year', c.since >= now ? 'new this year' : `<b class="${(c.lastProfit ?? 0) < 0 ? 'neg' : 'pos'}">${money(c.lastProfit ?? 0)}</b>`],
        ['Worth', `${money(c.value)}${c.debt ? ` · owes the bank <span class="neg">${money(c.debt)}</span>` : ''}`],
        ['Workforce', c.workers.toLocaleString()],
        ['Plant', `${age} yr old${age > 15 ? ` · <span class="neg">${I.kind === 'extract' ? 'ground worked out' : 'worn out'}</span>` : ''}`],
        ['Trade', trend(industryHealth(state, c.industry))],
      ])}
      ${why ? `<p class="fine">Margin: ${why}</p>` : ''}
      <div class="toggle-row chips-row">${Object.entries(STYLES).map(([id, st]) => button(`${st.icon} ${st.label}`, 'concerns.setStyle', { arg: `${c.id}:${id}`, variant: style === id ? 'tiny on' : 'tiny', disabled: style === id, hint: st.desc })).join('')}</div>
      <div class="toggle-row">${button('🛠️ Modernise', 'concerns.modernise', { arg: c.id, variant: 'tiny', hint: `${money(modernCost(c))} · new plant, bigger` })}${button('🏗️ Expand', 'concerns.expand', { arg: c.id, variant: 'tiny', hint: `${money(Math.round(c.capital * 0.25))}` })}${button('✂️ Cut wages', 'concerns.cutWages', { arg: c.id, variant: 'tiny', hint: 'Profit now; strike risk' })}${button(c.cartel ? '📉 Leave the cartel' : '🤝 Join the cartel', 'concerns.cartel', { arg: c.id, variant: 'tiny' })}${button('🎩 Lobby', 'concerns.lobby', { arg: c.id, variant: 'tiny', disabled: Boolean(state.yearly?.['concerns.lobby']), hint: 'Tariffs and support for your trade' })}${(c.ownerPct ?? 1) >= 1 ? button('📈 Float on the exchange', 'concerns.float', { arg: c.id, variant: 'tiny', hint: 'Sell 40% to the public' }) : ''}${button('🤝 Sell', 'concerns.sell', { arg: c.id, variant: 'tiny ghost' })}</div></li>`;
  }).join('');
  return card('Your Industrial Concerns', `<ul class="history">${rows}</ul>
    <p class="fine">Profits follow the trade's fortunes; old plant drags the margin down until you modernise. Nationalisation pays compensation; a colony's independence may not.</p>`, { icon: '🏭', accent: 'green' });
}

/** What you could found: mills, mines, works and lines (the Big Industry path on the Business tab). */
export function foundConcernPanel(state) {
  const options = foundable(state);
  if (!options.length) return '';
  const can = options.slice(0, 40).map(([id, cost, pioneer]) => ({ value: id, label: `${INDUSTRIES[id].icon} ${industryName(state, id)} · ~${money(cost)}${pioneer ? ' · the first here' : ''} · ${trend(industryHealth(state, id)).replace(/^\S+ /, '')}` }));
  return `<p class="muted">Mills, mines, works and lines: the great fortunes of the age. You need half the money; the banks lend the rest. A concern runs under its managers — you set the policy, take the profit, and face the strikes.</p>
    <div class="enroll-form" data-collect-root>${select('kind', can)}${button('🏭 Found it', 'concerns.found', { collect: true, variant: 'small' })}</div>`;
}

/** Big industry is open to you (you are 21+, the world is modelled and something can be founded). */
export const industryOpen = (state) => emergent(state) && state.character.age >= 21 && foundable(state).length > 0;
