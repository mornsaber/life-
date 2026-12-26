/**
 * Home tab: "Your Housing History" — the estates, laws and fights that shaped where you lived
 * (realestate/HousingHistory.js). Folded; shown only once something has happened, with the one
 * button that matters now (leave a squat) on top.
 */
import { esc, card, button } from '../Components.js';

export function housingHistoryCard(state) {
  const log = state.housingHistory?.log ?? [];
  const squat = state.housing?.rental?.squat;
  if (!log.length && !squat) return '';
  const top = squat ? `<p class="muted">🏚️ Squatting ${esc(state.housing.rental.place ?? 'an empty building')} since ${squat}: no rent, but you can be put out any year.</p>${button('🎒 Leave the squat', 'housingHistory.leaveSquat', { variant: 'small' })}` : '';
  const rows = log.slice().reverse().map((e) => `<li><b>${e.y}</b> ${e.icon} ${esc(e.text)}</li>`).join('');
  return card('Your Housing History', `${top}${rows ? `<ul class="history">${rows}</ul>` : ''}`, { icon: '🏘️', open: Boolean(squat), summary: squat ? 'squatting' : `${log.length} moment${log.length === 1 ? '' : 's'}` });
}
