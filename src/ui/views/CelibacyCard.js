/**
 * Celibacy on the Career tab (community/Celibacy.js): the vow you're under, a secret kept, and
 * the ways out (leaving to marry) or in (a married convert's ordination). Folded; shown only
 * when it applies.
 */
import { esc, button, card, kv } from '../Components.js';
import { celibacySummary } from '../../modules/community/Celibacy.js';

export function celibacyCard(state) {
  const s = celibacySummary(state);
  if (!s) return '';
  const rows = [
    s.bond ? ['Your vow', esc(s.bond.why)] : null,
    s.marriedConvert ? ['Married priest', 'Dispensed from celibacy as a convert; never a bishop'] : null,
    s.secret && s.partner ? ['A secret', `🤫 You and ${esc(s.partner.firstName)}`] : null,
    s.irregular ? ['In Rome\'s eyes', 'Still a priest, and suspended'] : null,
  ];
  const actions = [
    s.bond && s.partner ? button(s.bond.kind === 'monk' ? '☸️ Disrobe to marry' : '💍 Leave, to marry', 'celibacy.leave', { variant: 'small' }) : '',
    s.convert.ok ? button('⛪ Become a Catholic priest', 'celibacy.convert', { variant: 'small', hint: `As a married man, under ${s.convert.route}` }) : '',
  ].filter(Boolean).join('');
  return card('Celibacy', `${kv(rows)}${actions ? `<div class="toggle-row">${actions}</div>` : ''}`, { icon: '🕯️', open: false, summary: s.secret ? 'A secret' : s.bond ? 'Under a vow' : 'Married convert route' });
}
