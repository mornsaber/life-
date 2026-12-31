/**
 * Love Life card, when single: the ways to meet someone here and now (people/CourtshipWays.js),
 * one button each, at most four; one try a year.
 */
import { button, esc, money } from '../Components.js';
import { meetWays, meetNote } from '../../modules/people/CourtshipWays.js';
import { todayScale } from '../../modules/economy/EraEconomy.js';

export function courtshipRow(state) {
  if (state.character.age < 16) return '';
  const tried = Boolean(state.yearly?.['people.date']);
  const ways = meetWays(state);
  const note = meetNote(state);
  const scale = (n) => Math.round(n * (todayScale(state) ?? 1));
  return `<div class="toggle-row">${ways.map((w) => button(`${w.icon} ${w.label}`, 'courtship.meet', { arg: w.id, variant: 'small', disabled: tried, hint: w.cost ? money(scale(w.cost)) : undefined })).join('')}</div>
    ${note ? `<p class="fine">${esc(note)}</p>` : ''}${tried ? '<p class="fine">You\'ve tried your luck this year.</p>' : ''}`;
}
