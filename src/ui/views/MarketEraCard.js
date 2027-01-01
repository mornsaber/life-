/**
 * The market where you live, in its day (folded): the exchange, the index people quote, how a
 * small saver gets in, what fund there is, and who polices it.
 */
import { esc, kv, disclosure } from '../Components.js';
import { exchangeAt, indexAt, investorRoute, fundAt, regulatorAt, juniorMarket } from '../../modules/investing/Exchanges.js';
import { yearNow } from '../../modules/world/Eras.js';

export function marketEraCard(state) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const ex = exchangeAt(cc, y);
  if (!ex) return `<p class="fine">🏛️ No stock exchange is open here in ${y}.</p>`;
  const rows = [
    ['Exchange', esc(ex.name)],
    juniorMarket(cc, y) ? ['Smaller firms', esc(juniorMarket(cc, y))] : null,
    indexAt(cc, y) ? ['Index', esc(indexAt(cc, y))] : null,
    ['How you buy', esc(investorRoute(cc, y))],
    ['Pooled funds', esc(fundAt(cc, y) ?? 'none yet: you buy shares one company at a time')],
    ['Policed by', esc(regulatorAt(cc, y))],
  ].filter(Boolean);
  return disclosure('invest.marketEra', `🏛️ The market here in ${y}`, kv(rows));
}
