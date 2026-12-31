/**
 * Love Life card, when single: the ways to meet someone here and now (people/CourtshipWays.js),
 * one button each, at most four; one try a year. With a partner: the proposal, with the ring of
 * the day to choose (none, modest or fine) where a ring is the custom.
 */
import { button, esc, money } from '../Components.js';
import { meetWays, meetNote, ringOptions, proposesWithRing } from '../../modules/people/CourtshipWays.js';
import { todayScale } from '../../modules/economy/EraEconomy.js';

const scaled = (state) => (n) => Math.round(n * (todayScale(state) ?? 1));

export function courtshipRow(state) {
  if (state.character.age < 16) return '';
  const tried = Boolean(state.yearly?.['people.date']);
  const ways = meetWays(state);
  const note = meetNote(state);
  const scale = scaled(state);
  return `<div class="toggle-row">${ways.map((w) => button(`${w.icon} ${w.label}`, 'courtship.meet', { arg: w.id, variant: 'small', disabled: tried, hint: w.cost ? money(scale(w.cost)) : undefined })).join('')}</div>
    ${note ? `<p class="fine">${esc(note)}</p>` : ''}${tried ? '<p class="fine">You\'ve tried your luck this year.</p>' : ''}`;
}

/** The quick "go on some dates" move: the way most of its time and place, through the courtship flow. */
export function quickDate(state) {
  const w = meetWays(state, 2)[0];
  const scale = scaled(state);
  return button(`💘 ${w.label}`, 'courtship.meet', { arg: w.id, variant: 'small', disabled: Boolean(state.yearly?.['people.date']), hint: w.cost ? money(scale(w.cost)) : undefined });
}

/** Propose: one button, or one per ring where the man buys one (it is bought only on a yes). */
export function proposeButtons(state, p) {
  if (!proposesWithRing(state, p)) return button('💍 Propose', 'people.propose', { arg: p.id, variant: 'small' });
  const scale = scaled(state);
  return ringOptions(state).map((r) => button(`💍 Propose: ${r.label.charAt(0).toLowerCase()}${r.label.slice(1)}`, 'courtship.propose', { arg: `${p.id}:${r.id}`, variant: 'small', hint: r.cost ? money(scale(r.cost)) : 'No cost' })).join('');
}
