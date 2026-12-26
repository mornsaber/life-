/**
 * One small control on the Love Life card: say you are trans, or see where you are on the road
 * (people/GenderLives.js does the rest, through the year's events).
 */
import { button, chip } from '../Components.js';
import { isTrans, legalHere } from '../../modules/people/GenderLives.js';

export function genderChip(state) {
  if (state.character.age < 12 || !state.era) return '';
  if (!isTrans(state)) return button('⚧️ I\'m trans', 'genderLives.identify', { variant: 'tiny', title: 'The sex you were assigned at birth is not who you are' });
  const s = state.genderLives;
  const step = s.hijra ? 'hijra' : s.legal ? 'papers changed' : s.medical?.done ? 'transitioned' : s.medical ? 'on the clinic list' : s.living ? (legalHere(state) ? 'living as yourself' : 'living as yourself; no legal change here') : 'not out yet';
  return chip(`⚧️ ${step}`, 'info');
}
