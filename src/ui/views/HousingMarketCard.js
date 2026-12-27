/**
 * Home tab: "The Housing Market" (realestate/HousingMarkets.js): this year's home-loan rate and
 * price move here, the lending rules of the day, saving with a lender where you must, and what
 * happened. Folded; hidden for children and where there is nothing to say.
 */
import { esc, card, button, kv } from '../Components.js';
import { rulesOfDay, saverScheme, underwaterWord } from '../../modules/realestate/HousingMarketsData.js';

export function housingMarketCard(state) {
  if ((state.character?.age ?? 0) < 18 || !state.housing) return '';
  const hm = state.housingMarkets ?? {};
  const rules = rulesOfDay(state);
  const log = hm.log ?? [];
  const scheme = saverScheme(state);
  const under = (state.housing.properties ?? []).filter((p) => p.negEq);
  if (hm.rate == null && hm.change == null && !rules.length && !log.length && !scheme) return '';
  const pct = (x) => `${(x * 100).toFixed(1)}%`;
  const facts = kv([
    hm.rate != null ? ['New home loans', `about ${pct(hm.rate)}`] : null,
    hm.change != null ? ['House prices this year', `${hm.change >= 0 ? '+' : ''}${pct(hm.change)} (after inflation)`] : null,
    under.length ? ['Your home', `in ${esc(underwaterWord(state.character.countryId ?? 'US'))} since ${under[0].negEq}`] : null,
  ]);
  const saver = scheme ? (hm.saver?.[scheme.id] != null ? `<p class="muted">🏦 Saving with the ${scheme.id === 'bauspar' ? 'Bausparkasse' : 'building society'} since ${hm.saver[scheme.id]}.</p>` : `<p class="muted">${esc(scheme.text)}</p>${button(scheme.label, 'housingMarkets.save', { variant: 'small' })}`) : '';
  const ruleList = rules.length ? `<ul>${rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : '';
  const rows = log.slice().reverse().map((e) => `<li><b>${e.y}</b> ${e.icon} ${esc(e.text)}</li>`).join('');
  return card('The Housing Market', `${facts}${saver}${ruleList}${rows ? `<ul class="history">${rows}</ul>` : ''}`, { icon: '📈', open: false, summary: hm.rate != null ? `loans ${pct(hm.rate)}` : '' });
}
