/**
 * Money tab: "Tax of <year>": the year's real top rate, who paid income tax, the tax on spending,
 * contributions on wages, a wealth tax, and any offshore arrangement or tax exile (life/TaxEra.js).
 */
import { esc, card, kv, button, money } from '../Components.js';
import { yearNow, eraTaxShare } from '../../modules/world/Eras.js';
import { topRateRow, todayTopRate, exemptionMultiple, VAT_FROM, wealthTaxHere, payrollTaxNote } from '../../modules/economy/TaxHistory.js';
import { HAVENS } from '../../modules/life/TaxEra.js';

const pct = (r) => `${Math.round(r * 1000) / 10}%`;

export function taxEraCard(state) {
  if (state.character.age < 16) return '';
  const T = state.taxEra ?? {};
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const row = topRateRow(cc, y);
  const share = eraTaxShare(state);
  const now = todayTopRate(cc);
  // Present-day lives with nothing unusual going on: the Taxes card says it all.
  if (!state.era && !T.offshore && !T.exile && !wealthTaxHere(state)) return '';
  const vat = VAT_FROM[cc];
  const wealth = wealthTaxHere(state);
  const payroll = payrollTaxNote(state);
  const ex = share ? exemptionMultiple(cc, y) : null;
  const o = T.offshore;
  const rows = [
    ['Income tax', !share ? 'none this year' : row ? (row.rate ? `top rate ${pct(row.rate)}${now != null && Math.abs(row.rate - now) > 0.005 ? ` (today ${pct(now)})` : ''}` : 'brought in here, at rates of its own') : 'in force'],
    share && ex ? ['Who pays', ex >= 1 ? 'only the well-off: most wage earners are below the exemption' : 'most earners, above a modest exemption'] : null,
    ['Tax on spending', cc === 'US' ? (y >= 1932 ? 'state sales taxes' : 'tariffs and excise (no state sales tax yet)') : vat ? (y >= vat[0] ? vat[1] : 'excise and turnover taxes (no VAT yet)') : 'sales and excise taxes'],
    payroll ? ['On wages', payroll] : null,
    wealth ? ['Wealth tax', `${esc(wealth.name)}${T.wealthPaid ? ` · paid ${money(T.wealthPaid)} so far` : ''}`] : null,
    T.last?.surcharge ? ['The era\'s top rate', `${money(T.last.surcharge)} more than today's rates would take, last year`] : null,
    o ? ['Abroad', o.kind === 'legal' ? 'a trust and an adviser (lawful)' : `${esc(HAVENS[o.haven]?.label.replace(/^\S+ /, '') ?? 'an account abroad')} (undeclared)${T.hidden ? ` · ${money(T.hidden)} of tax dodged` : ''}`] : null,
    T.exile ? ['Tax exile', `in ${esc(T.exile.where)} since ${T.exile.since}`] : null,
  ];
  const buttons = [
    o?.kind === 'secret' ? button('🧾 Come clean (voluntary disclosure)', 'taxEra.disclose', { variant: 'small' }) : '',
    o?.kind === 'legal' ? button('Wind up the trust', 'taxEra.closeAccount', { variant: 'small' }) : '',
    T.exile ? button('🏠 Come home', 'taxEra.comeHome', { variant: 'small' }) : '',
  ].join('');
  return card(`Tax of ${y}`, `${kv(rows)}${buttons ? `<div class="toggle-row">${buttons}</div>` : ''}${row?.note && share ? `<p class="fine">${esc(row.note)}</p>` : ''}`, { icon: '🏛️', summary: share && row?.rate ? `top rate ${pct(row.rate)}` : !share ? 'no income tax' : '', open: false });
}
