/**
 * Your local, on the Activities tab (Going Out): the pub, bar, café or coffee house of the day and
 * place (life/TheLocal.js), its house rules, and one tap to go. Folded to one line until opened.
 */
import { esc, button, card } from '../Components.js';
import { theLocal, localRules, turnedAway, regulars, gayBarHere, KINDS } from '../../modules/life/TheLocal.js';

export function localCard(state) {
  if (state.character.age < 14) return '';
  const l = theLocal(state);
  if (l.kind === 'dry') return '';
  const k = KINDS[l.kind];
  const why = turnedAway(state);
  const visits = state.yearly['local.go'] ?? 0;
  const regs = regulars(state).filter((f) => f.regularAt === l.name).map((f) => f.firstName);
  const rules = localRules(state).map((r) => `<li>${esc(r)}</li>`).join('');
  const go = button(`${k.icon} Go to ${esc(l.name)}`, 'theLocal.go', { variant: 'small', disabled: visits >= 4 || (why && why !== 'Men only, by custom'), hint: why ?? (visits >= 4 ? 'Enough this year' : `${4 - visits} more this year`) });
  const gayBtn = gayBarHere(state) ? button('🌈 A gay bar', 'theLocal.gayBar', { variant: 'small', disabled: Boolean(state.yearly['local.gay']), hint: 'Once a year' }) : '';
  const body = `<p class="muted">${esc(k.label[0].toUpperCase() + k.label.slice(1))}${regs.length ? `; the regulars: ${esc(regs.join(', '))}` : ''}.</p><ul class="muted">${rules}</ul><div class="action-grid">${go}${gayBtn}</div>`;
  return card('Your Local', body, { icon: k.icon, open: false, summary: esc(l.name) });
}
