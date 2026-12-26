/**
 * Love Life card: one small button, beside "Try for a baby", for birth control, showing what you use now and opening what the
 * law and the shops of the day allow (people/ReproductiveLaw.js).
 */
import { button } from '../Components.js';
import { METHODS, methodOf } from '../../modules/people/ReproductiveLaw.js';
import { partnerOf } from '../../modules/people/People.js';

export function birthControlRow(state) {
  if (state.character.age < 16 || state.health?.sterilised || !partnerOf(state)) return '';
  const m = METHODS[methodOf(state)];
  return button(`${m.icon} Birth control: ${m.label.toLowerCase()}`, 'repro.contraception', { variant: 'small', hint: 'What the law allows here' });
}
