/**
 * Health tab: the epidemic going round here this year, with its real odds: how many here catch
 * it, and how many of your age who do die of it (health/PeriodHealth.js EPIDEMICS).
 */
import { esc, card } from '../Components.js';
import { epidemicsNow, epidemicAttack, epidemicCfr } from '../../modules/health/PeriodHealth.js';

const oneIn = (p) => (p >= 0.2 ? `${Math.round(p * 100)} in 100` : p > 0 ? `1 in ${Math.round(1 / p).toLocaleString('en-US')}` : 'almost no one');

export function outbreakCard(state) {
  const epi = epidemicsNow(state);
  if (!epi.length || !state.character) return '';
  const age = state.character.age;
  const rows = epi.map((e) => {
    const name = e.name.replace(/^the /, 'The ');
    const had = state.periodHealth?.had?.[e.id] != null;
    return `<p><strong>${esc(name)}</strong>${had ? ' (you have had it)' : ''}: about ${oneIn(epidemicAttack(state, e))} here will catch it; of those your age who do, ${oneIn(epidemicCfr(state, e, age))} die.</p>`;
  }).join('');
  return card('Outbreak', rows, { icon: '🦠', accent: 'yellow' });
}
