/**
 * People tab: godparents, godchildren, who raised you, the brothers and sisters in your care, and
 * the guardian your will names for your children (people/Guardianship.js). Folded; shown only when
 * there's something to show.
 */
import { esc, card, kv, button } from '../Components.js';
import { ageOf, byId, livingChildren } from '../../modules/people/People.js';
import { godparentsOf, guardianOf, guardianCandidates } from '../../modules/people/Guardianship.js';

const RAISED = { named: 'the guardian your parent\'s will named', godparent: 'your godparent', sibling: 'your elder brother or sister', grandparent: 'your grandparent', aunt: 'an aunt or uncle', self: 'yourself, and you raised the little ones', service: 'nobody: you went out to work' };

export function guardianshipCard(state) {
  const g = state.guardianship;
  if (!g) return '';
  const gps = godparentsOf(state);
  const kids = g.godchildren ?? [];
  const minors = livingChildren(state).filter((k) => ageOf(state, k) < 18);
  const caring = g.caring ? g.caring.ids.map((id) => byId(state, id)).filter((p) => p?.alive && ageOf(state, p) < 18) : [];
  const gd = guardianOf(state);
  if (!gps.length && !kids.length && !g.orphaned && !caring.length && !minors.length && !g.named) return '';
  const rows = kv([
    gps.length ? ['Godparents', esc(gps.map((p) => `${p.firstName} ${p.lastName} (${p.age})${p.patron ? ', a patron' : ''}`).join(' · '))] : null,
    kids.length ? ['Godchildren', esc(kids.map((k) => `${k.name} (${state.character.age - k.bornAge}${k.parentName ? `, ${k.parentName}'s` : ''})`).join(' · '))] : null,
    g.orphaned ? ['Raised by', esc(g.orphaned.label ?? RAISED[g.orphaned.by] ?? g.orphaned.by) + (g.orphaned.year ? ` <small class="muted">from ${g.orphaned.year}</small>` : '')] : null,
    gd ? ['Your guardian', esc(`${gd.firstName} ${gd.lastName ?? ''}${gd.institution ? ` (${gd.institution})` : ''}`)] : null,
    caring.length ? ['In your care', esc(caring.map((p) => `${p.firstName} (${ageOf(state, p)})`).join(' · '))] : null,
    minors.length ? ['Guardian in your will', g.named ? esc(`${g.named.firstName} ${g.named.lastName}`) : '<span class="muted">Nobody named: the law would choose</span>'] : null,
  ].filter(Boolean));
  const name = minors.length ? guardianCandidates(state).filter((p) => p.firstName !== g.named?.firstName || p.lastName !== g.named?.lastName) : [];
  const actions = name.length ? `<div class="action-grid">${name.map((p) => button(`📜 Name ${esc(p.firstName)}`, 'guardianship.name', { arg: p.id, hint: 'As your children\'s guardian, in your will' })).join('')}</div>` : '';
  return card('Godparents & Guardians', `${rows}${actions}`, { icon: '🕯️', open: false, summary: caring.length ? `${caring.length} in your care` : '' });
}
