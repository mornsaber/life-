/**
 * People tab: "Under One Roof": the household norm here and now, who lives with you, and what
 * it costs or saves (people/UnderOneRoof.js). Folded; shown from the teens on.
 */
import { card, esc, kv } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { roofNormHere, householdNow } from '../../modules/people/UnderOneRoof.js';

export function underOneRoofCard(state) {
  if (!state.people || state.character.age < 16) return '';
  const norm = roofNormHere(state);
  const u = state.underRoof ?? {};
  const rows = householdNow(state);
  const tension = (u.joint?.tension ?? u.taken?.tension ?? 0);
  const body = `<p class="fine">${esc(norm.text)}</p>${kv([
    rows.length ? ['Living with you', rows.map((r) => `${esc(r.who)} <small class="muted">${esc(r.note)}</small>`).join('<br>')] : ['Living with you', 'Just your own household'],
    u.shared ? ['Shared costs this year', u.shared > 0 ? `<span class="pos">+$${u.shared.toLocaleString()}</span>` : `<span class="neg">−$${(-u.shared).toLocaleString()}</span>`] : null,
    tension ? ['Under the strain', tension >= 3 ? 'Rows every week' : tension === 2 ? 'Frequent rows' : 'The odd row'] : null,
  ])}`;
  return card(`Under One Roof in ${yearNow(state)}`, body, { icon: '🏡', summary: esc(norm.name), open: false });
}
