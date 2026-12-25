/**
 * Adoption and the ways out of a marriage (people/Adoptees.js, people/DivorceWays.js): one folded
 * card, shown only when something here applies to you now.
 */
import { esc, button, card } from '../Components.js';
import { KIND_LABEL, searchOdds, searchCost } from '../../modules/people/Adoptees.js';
import { INTL_SOURCES } from '../../modules/people/AdoptionHistory.js';
import { waysOut } from '../../modules/people/DivorceWays.js';

const WAYS = [
  ['separate', '🏠 Legal separation', 'divorceWays.separate'],
  ['annul', '⚖️ Seek an annulment', 'divorceWays.annul'],
  ['parliament', '🏛️ Petition Parliament for a divorce Act', 'divorceWays.parliament'],
  ['reno', '🎰 Go to Reno for a divorce', 'divorceWays.migrate', 'reno'],
  ['mexico', '✈️ A Mexican divorce', 'divorceWays.migrate', 'mexico'],
  ['talaq', '📜 Pronounce talaq', 'divorceWays.talaq', 'single'],
  ['triple', '📜 Triple talaq', 'divorceWays.talaq', 'triple'],
  ['khula', '📜 Seek a khula', 'divorceWays.khula'],
];

export function familyLawCard(state) {
  const parts = [];
  const a = state.adoptee;
  if (a && (a.told || a.kind !== 'closed')) {
    const b = a.birth;
    const odds = searchOdds(state);
    parts.push(`<p>🧺 You were ${KIND_LABEL[a.kind]}${a.from ? `, born in ${esc(INTL_SOURCES[a.from]?.name ?? a.from)}` : ''}.${b && b.status !== 'unknown' ? ` Birth mother: <b>${esc(`${b.firstName} ${b.lastName}`)}</b> · ${!b.alive ? 'died' : b.status === 'contact' ? 'in touch' : 'wants no contact'}.` : ''}</p>
      <div class="toggle-row">${odds ? button('🔎 Search for your birth mother', 'adoptees.search', { variant: 'small', disabled: Boolean(state.yearly['adoptees.search']), hint: `≈$${searchCost(state).toLocaleString()} · ${Math.round(odds * 100)}%` }) : ''}
      ${b?.alive && b.status === 'contact' ? button(`🫶 Visit ${esc(b.firstName)}`, 'adoptees.visitBirth', { variant: 'small', disabled: Boolean(state.yearly['adoptees.visit']) }) : ''}</div>`);
  }
  const given = state.adoptions?.relinquished ?? [];
  if (given.length) parts.push(`<p class="fine">🍂 ${given.map((r) => `A ${r.gender === 'female' ? 'daughter' : 'son'} given up in ${r.year}${r.found ? ' (found)' : ''}`).join(' · ')}.</p>`);
  const ways = waysOut(state);
  const shown = WAYS.filter(([id]) => ways[id]);
  if (shown.length) parts.push(`<div class="toggle-row">${shown.map(([id, label, action, arg]) => button(label, action, { arg, variant: 'small', hint: ways[id] })).join('')}</div>`);
  if (!parts.length) return '';
  return card('Family Law', parts.join(''), { icon: '📜', summary: a ? 'Adopted' : shown.length ? 'Ways out of a marriage' : 'Adoption' });
}
