/** The farm's standing arrangements of its day (FarmBusiness.js): a folded card, shown only when there are some. */
import { esc, money, card, kv } from '../Components.js';
import { boardsAt } from '../../modules/farm/FarmBusiness.js';
import { yearNow } from '../../modules/world/Eras.js';

export function farmBusinessCard(state) {
  const fb = state.farmBiz;
  const y = yearNow(state);
  const boards = state.farm ? boardsAt(state, y).filter(([id]) => fb?.seen?.[id]) : [];
  const rows = [
    ...boards.map(([, , , , , name]) => ['Sells through', esc(name)]),
    fb?.annuity ? ['Land annuity', `${money(fb.annuity.amount)}/yr until ${fb.annuity.until}`] : null,
    fb?.fairRent && state.farm?.leased ? ['Rent', 'Judicial rent, fixed by the Land Commission'] : null,
    fb?.contract ? ['Grower\'s contract', `${esc(fb.contract.crop)} until ${fb.contract.until}`] : null,
    fb?.quota != null ? ['Milk quota', `${fb.quota} cows' worth`] : null,
    fb?.bracero ? ['Hired hands', 'Bracero contract men'] : null,
  ].filter(Boolean);
  if (!rows.length) return '';
  return card('The Farm\'s Arrangements', kv(rows), { icon: '📜', open: false });
}
