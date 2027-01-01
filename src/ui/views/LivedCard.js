/**
 * Community tab, one folded card: the road to Mecca in your day and your place on the list
 * (world/lived/Pilgrimage.js), family working abroad (KinAbroad.js), and this year's Ramadan
 * (Lived.js). Shown only when one of them applies.
 */
import { card, button, esc } from '../Components.js';
import { hajjStatus } from '../../modules/world/lived/Pilgrimage.js';
import { kinStatus } from '../../modules/world/lived/KinAbroad.js';
import { ramadanNote, LIVED_COUNTRIES } from '../../modules/world/lived/Lived.js';
import { yearNow } from '../../modules/world/Eras.js';

export function livedCard(state) {
  if (!state?.character?.alive) return '';
  const h = hajjStatus(state);
  const k = kinStatus(state);
  const here = LIVED_COUNTRIES.includes(state.character.countryId ?? 'US');
  const ram = h && here ? ramadanNote(state) : null;
  if (!h && !k) return '';
  const rows = [];
  if (h) {
    let status;
    if (h.done) status = 'You have made the Hajj.';
    else if (h.reg?.turn) status = h.reg.turn > yearNow(state) ? `On ${esc(h.body)}'s list since ${h.reg.registered}: your turn comes in ${h.reg.turn}.` : 'Your turn has come: you may go this year (see your rites above).';
    else if (h.reg?.lottery) status = `In ${esc(h.body)} since ${h.reg.registered}; not drawn yet.`;
    else if (h.quota) status = `Each country has a quota (one pilgrim per thousand Muslims, since 1988). Register with ${esc(h.body)} to take your place.`;
    else status = h.block ? esc(h.block) : 'No list: you may go when you can afford it.';
    const reg = h.quota && !h.done && !h.reg && state.character.age >= 18 ? `<div class="toggle-row">${button('🕋 Register for the Hajj', 'lived.registerHajj', { variant: 'small' })}</div>` : '';
    rows.push(`<p><b>🕋 The Hajj</b> <small>${status}</small></p><p class="fine">${h.done ? '' : `The way there now: ${esc(h.journey)}`}</p>${reg}`);
  }
  if (k) rows.push(`<p><b>🧳 ${esc(k.name)}</b> <small>working in ${esc(k.to)} since ${k.since}.</small></p>`);
  if (ram) rows.push(`<p class="fine">🌙 ${esc(ram)}</p>`);
  return card('Pilgrimage and family abroad', rows.join(''), { icon: '🕋', open: false, summary: h?.reg?.turn ? `turn ${h.reg.turn}` : k ? `${k.name} in ${k.to}` : '' });
}
