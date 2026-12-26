/**
 * Your scene, on the Activities tab (Going Out): the youth subculture you can join here and now
 * (life/Subcultures.js), or the one you are in, folded to one line until opened.
 */
import { esc, button, card } from '../Components.js';
import { SCENES, sceneOf, scenesOpen, sceneLabel, sceneText } from '../../modules/life/Subcultures.js';


export function subcultureCard(state) {
  const s = sceneOf(state);
  const def = SCENES[s?.id];
  if (def) {
    const done = Boolean(state.yearly['scene.night']);
    const body = `<p class="muted">${esc(sceneText(state, def.look))}; ${esc(sceneText(state, def.sound))}.</p><div class="action-grid">${button(`${def.icon} A night out with the scene`, 'subculture.night', { variant: 'small', disabled: done, hint: done ? 'Done this year' : 'Once a year' })}${button('Grow out of it', 'subculture.leave', { variant: 'small ghost' })}</div>`;
    return card('Your Scene', body, { icon: def.icon, open: false, summary: `${esc(sceneLabel(state, s.id).replace(/^[^:]*: /, ''))} since ${s.year}` });
  }
  const open = scenesOpen(state);
  if (!open.length) return '';
  const buttons = open.map((id) => button(`${SCENES[id].icon} ${esc(sceneLabel(state, id))}`, 'subculture.join', { arg: id, variant: 'small', hint: esc(sceneText(state, SCENES[id].look)).slice(0, 80) })).join('');
  return card('Your Scene', `<p class="muted">The tribe your age is joining. The clothes cost money; your parents will have views.</p><div class="action-grid">${buttons}</div>`, { icon: '🎧', open: false, summary: `${open.length} to join` });
}
