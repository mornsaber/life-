/**
 * Community tab: "Kin & Custom", for Sub-Saharan African lives (world/africa/AfricanLives.js):
 * your people and lineage, who rules over you this year, your age-set and any title. Folded.
 */
import { card, esc } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { inSSA, peopleOf, authorityNow } from '../../modules/world/africa/AfricanLives.js';

export function kinCard(state) {
  if (!inSSA(state) || state.character.age < 6) return '';
  const s = state.africanLife ?? {};
  const P = peopleOf(state);
  const rule = authorityNow(state);
  const rows = [
    P ? ['🌳', P.name, `${P.lineage[0].toUpperCase()}${P.lineage.slice(1)}.`] : null,
    rule ? ['🏛️', 'Over you', rule] : null,
    s.initiated ? ['🌿', 'Age-set', `Your ${s.ageSet ?? 'age-set'}, since ${s.initiated}.`] : null,
    s.title ? ['👑', 'Title', `${s.title.name[0].toUpperCase()}${s.title.name.slice(1)}, since ${s.title.year}.`] : null,
  ].filter(Boolean);
  if (!rows.length) return '';
  const body = `<ul class="history">${rows.map(([icon, label, text]) => `<li>${icon} <b>${esc(label)}</b> ${esc(text)}</li>`).join('')}</ul>`;
  return card(`Kin & Custom in ${yearNow(state)}`, body, { icon: '🌳', summary: P?.name, open: false });
}
