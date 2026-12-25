/**
 * The movement you march with, the movements you could join here and now, and your exile: one
 * folded card on the Community tab, shown only when there is something to show.
 */
import { esc, button, card, kv } from '../Components.js';
import { MOVEMENTS, movementsNow, severityHere } from '../../modules/civic/ProtestMovements.js';
import { exileOf } from '../../modules/world/Exile.js';
import { COUNTRIES } from '../../modules/world/Countries.js';

const RISK = { open: 'A night in the cells, a fine', harsh: 'Beatings, jail, the sack', repressive: 'Your job, your passport, prison' };

export function protestCard(state) {
  if (state.character.age < 14) return '';
  const m = state.protest?.member;
  const open = m ? [] : movementsNow(state);
  const e = exileOf(state);
  const past = state.protest?.past ?? [];
  if (!m && !open.length && !e && !past.length) return '';
  const parts = [];
  if (m) {
    const mv = MOVEMENTS[m.id];
    parts.push(`<h4 class="sub">${esc(mv.icon)} ${esc(mv.name.replace(/^the /, 'The '))}</h4>${kv([['Since', String(m.since)], ['Standing', String(m.standing)], ['Arrests', String(m.arrests)], ['Risk here', esc(RISK[severityHere(state, mv)])]])}<div class="toggle-row">${button('Step back', 'protestMovements.leave', { variant: 'small ghost' })}</div>`);
  }
  if (open.length) parts.push(`<h4 class="sub">Movements here and now</h4><div class="toggle-row">${open.map((id) => button(`${MOVEMENTS[id].icon} ${MOVEMENTS[id].short}`, 'protestMovements.join', { arg: id, variant: 'small', hint: RISK[severityHere(state, MOVEMENTS[id])] })).join('')}</div>`);
  if (e) parts.push(`<h4 class="sub">🧳 In exile</h4>${kv([['From', esc(e.tibetan ? 'Tibet' : COUNTRIES[e.from]?.name ?? e.from)], ['Since', String(e.since)], e.gov ? ['Serving', esc(e.gov)] : null].filter(Boolean))}`);
  if (past.length) parts.push(`<p class="fine">Once part of: ${past.map((p) => esc(MOVEMENTS[p.id]?.short ?? p.id)).join(', ')}.</p>`);
  return card('Movements & Exile', parts.join(''), { icon: '✊' });
}
