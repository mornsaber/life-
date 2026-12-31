/**
 * Family secrets (people/FamilySecrets.js): one folded card, shown once a secret has come out or a
 * DNA test is there to take.
 */
import { esc, button, card } from '../Components.js';
import { dnaHere, dnaCost } from '../../modules/people/FamilySecrets.js';
import { byId } from '../../modules/people/People.js';

const LINE = {
  sisterMother: (s, st) => `Your sister ${esc(byId(st, s.sisterId)?.firstName ?? '')} is your mother`,
  misattributed: () => 'The father who raised you is not your biological father',
  donor: () => 'Donor-conceived',
  warChild: (s) => `A war child: your father was ${esc(s.father)}`,
  roots: (s) => (s.roots === 'jewish' ? 'A grandmother born Jewish, who hid it' : 'A grandfather who passed as white'),
  asylum: (s) => `An ${s.gender === 'female' ? 'aunt' : 'uncle'} hidden in an asylum`,
  collaborator: () => 'A grandfather who collaborated with the occupiers',
  secondFamily: (s) => `Your father's second family${s.bigamous ? ' (a bigamous marriage)' : ''}`,
  notYours: (s, st) => `${esc(byId(st, s.childId)?.firstName ?? 'A child')} is not your biological child`,
  raisedAsSibling: (s, st) => `${esc(byId(st, s.childId)?.firstName ?? 'Your child')}, raised as your sibling${s.found ? ' (knows now)' : ''}`,
};

export function familySecretsCard(state) {
  const f = state.familySecrets;
  const known = (f?.list ?? []).filter((s) => s.found || s.kind === 'raisedAsSibling');
  const canTest = dnaHere(state) && state.character.age >= 16 && !f?.tested;
  if (!known.length && !canTest) return '';
  const parts = [];
  if (known.length) parts.push(`<ul class="fine">${known.map((s) => `<li>${LINE[s.kind]?.(s, state) ?? ''}${s.year ? ` · ${s.year}` : ''}</li>`).join('')}</ul>`);
  if (canTest) parts.push(`<div class="toggle-row">${button('🧬 Send off a DNA test', 'familySecrets.dnaTest', { variant: 'small', hint: `≈$${dnaCost(state).toLocaleString()} · relatives and ancestry` })}</div>`);
  return card('Family Secrets', parts.join(''), { icon: '🗝️', summary: known.length ? `${known.length} come to light` : 'A DNA test' });
}
