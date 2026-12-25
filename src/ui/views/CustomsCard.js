/**
 * People tab: "Love & Loss in <year>": how people court here now, what a wedding is like, whether
 * cremation is lawful, and any mourning you're keeping (people/LoveCustoms.js, people/LoveAndLoss.js).
 */
import { card, esc } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { partnerOf } from '../../modules/people/People.js';
import { courtingNow, weddingRite, civilMarriageNote, marriageMoney, cremationAllowed, cremationShare } from '../../modules/people/LoveCustoms.js';

export function customsCard(state) {
  if (!state.people || state.character.age < 15) return '';
  const y = yearNow(state);
  const p = partnerOf(state);
  const m = state.loveLoss?.mourning;
  const money = marriageMoney(state);
  const crem = cremationAllowed(state);
  const share = cremationShare(state);
  const rows = [
    m && y < m.until ? ['🖤', 'Mourning', `For ${m.name}, until ${m.until}.`] : null,
    !p ? ['💘', 'Courting', courtingNow(state)] : null,
    p && p.relation !== 'spouse' ? ['💒', 'Weddings', [weddingRite(state), civilMarriageNote(state)].filter(Boolean).join(' ')] : null,
    p && p.relation !== 'spouse' && money ? ['🪙', 'At a wedding', `${money.name[0].toUpperCase()}${money.name.slice(1)}${money.banned ? ` (banned by ${money.banned[1]}, ${money.banned[0]})` : ''}.`] : null,
    state.character.age >= 40 ? ['⚱️', 'Funerals', crem.ok ? (share > 0.02 ? `About ${Math.round(share * 100)} in 100 are cremated.` : 'Cremation is lawful, but hardly anyone chooses it.') : `${crem.why}.`] : null,
  ].filter((r) => r && r[2]);
  if (!rows.length) return '';
  const body = `<ul class="history">${rows.map(([icon, label, text]) => `<li>${icon} <b>${esc(label)}</b> ${esc(text)}</li>`).join('')}</ul>`;
  return card(`Love & Loss in ${y}`, body, { icon: '🕯️', summary: m && y < m.until ? 'In mourning' : undefined, open: false });
}
