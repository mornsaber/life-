/**
 * 🗳️ Your elections: whether you can vote in history's general elections here, and how you voted
 * (politics/VoterLife.js). Shown on Politics → Party, folded.
 */
import { esc, card, chip } from '../Components.js';
import { voterBar, realElectionsHere } from '../../modules/politics/VoterLife.js';
import { compulsoryVoting } from '../../modules/politics/RealElections.js';
import { yearNow } from '../../modules/world/Eras.js';

export function voterCard(state) {
  const votes = (state.voter?.votes ?? []).slice(-6).reverse();
  if (state.character.age < 16 || (!votes.length && !realElectionsHere(state))) return '';
  const cc = state.character.countryId ?? 'US';
  const bar = voterBar(state);
  const must = compulsoryVoting(cc, yearNow(state));
  const rows = votes.map((v) => `<li>${v.year} · ${v.choice ? esc(v.choice) : 'didn\'t vote'} ${v.choice ? (v.choice === v.winner ? '✅' : '❌') : ''} <small class="fine">${esc(v.winner)} won</small></li>`).join('');
  return card('Your Elections', `
    <p>${bar ? chip('Can\'t vote', 'warn') : chip('On the register', 'good')} ${must ? `<small class="fine">${esc(must.text)}</small>` : ''}</p>
    ${bar ? `<p class="why">${esc(bar)}</p>` : '<p class="muted">You\'ll be asked in the year of each general election.</p>'}
    ${rows ? `<h4 class="sub">How you voted</h4><ul class="history">${rows}</ul>` : ''}`, { icon: '🗳️', summary: bar ? 'Can\'t vote' : votes[0]?.choice ? `Last: ${esc(votes[0].choice)}` : 'Registered', open: false });
}
