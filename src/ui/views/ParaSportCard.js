/**
 * Disability sport (under Hobbies & Sport): the clubs open to you, or your para-sport career
 * (class, squad, next Games, medals), or what you did after. Folded; shown only to those it concerns.
 */
import { esc, card, kv, button } from '../Components.js';
import { PARA_SPORTS, GROUPS, paraGroup, sportsOpen, sportLabel, nextEvent } from '../../modules/sport/ParaGates.js';

const PLACE = ['', 'gold', 'silver', 'bronze'];

export function paraSportCard(state) {
  const p = state.paraSport;
  const a = state.character.age;
  if (!p) {
    const group = paraGroup(state);
    if (!group || a < 10 || a > 45) return '';
    const open = sportsOpen(state, group);
    if (!open.length) return '';
    const buttons = open.map((id) => button(`${PARA_SPORTS[id].icon} ${esc(sportLabel(state, id, group))}`, 'paraSport.takeUp', { arg: id, variant: 'small' })).join('');
    return card('Disability Sport', `<p class="muted">${group === 'deaf' ? 'Deaf sport has its own Games, not the Paralympics.' : 'Clubs that would take you this year.'}</p><div class="action-grid">${buttons}</div>`, { icon: GROUPS[group].icon, open: false });
  }
  const medals = [1, 2, 3].map((n) => [n, p.medals.filter((m) => m.place === n).length]).filter(([, c]) => c).map(([n, c]) => `${c} ${PLACE[n]}`).join(', ');
  const label = sportLabel(state, p.sport, p.group);
  if (p.retired) {
    return card('Disability Sport', kv([
      ['Sport', esc(label)],
      ['Career', `${p.games} Games${medals ? ` · ${esc(medals)}` : ''}`],
      ['Now', p.after === 'coach' ? 'Coaching' : p.after === 'advocate' ? 'Campaigning' : 'Retired'],
    ]), { icon: '🏁', open: false, summary: esc(label) });
  }
  const ev = nextEvent(state, p);
  const rows = [
    ['Sport', `${PARA_SPORTS[p.sport].icon} ${esc(label)} · level ${p.skill}`],
    ['Class', p.cls ? esc(p.cls.label) : 'Not yet classified (level 30)'],
    ['Squad', p.squad ? `National squad since ${p.squad}` : 'Not yet selected'],
    ev ? ['Next Games', `${esc(ev.label[0].toUpperCase() + ev.label.slice(1))}${ev.bar ? ` · <span class="neg">${esc(ev.bar)}</span>` : ''}`] : null,
    medals ? ['Medals', esc(medals)] : null,
  ].filter(Boolean);
  const actions = `<div class="action-grid">${button('🏋️ Train hard', 'paraSport.train', { variant: 'small', disabled: Boolean(state.yearly['paraSport.train']), hint: 'Once a year' })}${button('📋 Retire to coach', 'paraSport.retire', { arg: 'coach', variant: 'small ghost' })}${button('📣 Retire to campaign', 'paraSport.retire', { arg: 'advocate', variant: 'small ghost' })}</div>`;
  return card('Disability Sport', kv(rows) + actions, { icon: GROUPS[p.group].icon, open: false, summary: esc(label) });
}
