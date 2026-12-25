/**
 * On the street: how many homes here have each thing this year, the housework the house still
 * costs you, and your social media (hometech/*). Folded by default; shows only what exists now.
 */
import { yearNow } from '../../modules/world/Eras.js';
import { householdShare } from '../../modules/life/hometech/Diffusion.js';
import { extraChoreHours, choresMissing } from '../../modules/life/hometech/Chores.js';
import { esc, button, card, kv } from '../Components.js';

const SHOWN = [['electric', '💡', 'Electricity'], ['flush', '🚽', 'Indoor toilet'], ['wireless', '📻', 'Radio'], ['telephone', '☎️', 'Telephone'], ['fridge', '🧊', 'Fridge'], ['washer', '🫧', 'Washing machine'], ['television', '📺', 'Television'], ['colourTv', '🌈', 'Colour TV'], ['car', '🚗', 'Car'], ['computer', '🖥️', 'Computer'], ['console', '🎮', 'Games console'], ['internet', '🌐', 'Internet'], ['mobile', '📱', 'Mobile phone'], ['smartphone', '📲', 'Smartphone']];
const NAMES = { water: 'a tap', washer: 'a washing machine', electric: 'electricity', fridge: 'a fridge', vacuum: 'a vacuum cleaner' };

export function homeTechCard(state) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  // Only what has started arriving, and drop what nearly everyone has had for years.
  const rows = SHOWN.map(([id, icon, label]) => [icon, label, householdShare(id, cc, y), householdShare(id, cc, y - 15)]).filter(([, , s, then]) => s >= 0.01 && !(then >= 0.95)).slice(-6);
  const chores = extraChoreHours(state);
  const social = state.screens?.social;
  if (!rows.length && !chores && !social) return '';
  const street = rows.length ? kv(rows.map(([icon, label, s]) => [`${icon} ${esc(label)}`, `${Math.round(s * 100)}% of homes`])) : '';
  const work = chores ? `<p class="fine">Housework without ${choresMissing(state).map((c) => NAMES[c.id]).join(', ')}: about ${chores} extra hours a week.</p>` : '';
  const net = social ? `<p class="muted">On ${esc(social.network)} since ${social.since}${social.heavy ? ', and checking it all the time' : ''}.</p><div class="toggle-row">${button(social.heavy ? '📵 Cut back' : '📲 Use it more', 'screens.cutBack', { variant: 'small' })}${button('🗑️ Delete your account', 'screens.quit', { variant: 'small' })}</div>` : '';
  return card('On the Street', `${street}${work}${net}`, { icon: '🏘️', open: false, summary: rows.length ? `${rows.length} things spreading` : '' });
}
