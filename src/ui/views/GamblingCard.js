/**
 * Gambling on the Activities tab (Going Out): what's legal (or not) here and now, the year's
 * games, your running total and a word if it's becoming a habit. life/Gambling.js.
 */
import { esc, button, card, money } from '../Components.js';
import { gamesHere } from '../../modules/life/Gambling.js';

export function gamblingCard(state) {
  const games = gamesHere(state);
  if (!games.length) return '';
  const g = state.gambling;
  const buttons = games.map((x) => {
    const done = Boolean(state.yearly[`gamble.${x.id}`]);
    return button(`${x.icon} ${x.label}`, 'gambling.play', { arg: x.id, variant: 'small', disabled: done, hint: done ? 'Done this year' : `${esc(x.at.name)}${x.at.illegal ? ' (illegal)' : ''}` });
  }).join('');
  const habit = g?.hook >= 35 ? '<p class="fine">⚠️ You think about it more than you used to.</p>' : '';
  const net = g?.played ? `<p class="muted">Over your life: ${g.net >= 0 ? 'up' : 'down'} ${money(Math.abs(g.net))}.</p>` : '';
  return card('A Flutter', `<p class="muted">What the law allows here, and what it doesn't. Once a year each; the house always wins in the end.</p><div class="action-grid">${buttons}</div>${net}${habit}`, { icon: '🎲', open: false });
}
