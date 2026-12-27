/** Shopping of the day (modules/life/shopping/Shopping.js): how you shop here and now, one row of era choices. A folded card on the Money tab. */
import { card, kv, button, esc, money } from '../Components.js';
import { venuesNow, venueCost, shopWayNow, hoursNow, openedHere, shopDayOf } from '../../modules/life/shopping/Shopping.js';

export function shoppingCard(state) {
  if (!state.era || state.character.age < 6) return '';
  const venues = venuesNow(state);
  const h = hoursNow(state);
  const town = openedHere(state).slice(-3);
  const slate = shopDayOf(state)?.slate ?? 0;
  const body = `${kv([
    ['🛍️ Where you shop', esc(shopWayNow(state))],
    slate ? ['📒 On the book', money(slate)] : null,
    town.length ? ['🏬 In town', town.map((o) => `${esc(o.t.split(/[:.]/)[0])} (${o.y})`).join('<br>')] : null,
  ])}${h ? `<p class="fine">🕘 ${esc(h.text)}</p>` : ''}<div class="action-grid">${venues.map((v) => button(`${v.icon} ${v.label}`, 'shopDay.go', { arg: v.id, variant: 'small', disabled: Boolean(state.yearly[`shop.${v.id}`]), hint: state.yearly[`shop.${v.id}`] ? 'Done this year' : v.cost ? money(venueCost(state, v)) : 'Free' })).join('')}</div>`;
  return card('Shopping of the Day', body, { icon: '🛍️', open: false, summary: slate ? 'On the book' : '' });
}
