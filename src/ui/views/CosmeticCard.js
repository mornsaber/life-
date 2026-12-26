/**
 * Health tab, Lifestyle: cosmetic and reconstructive surgery of the day (health/CosmeticSurgery.js).
 * Folded by default; shows only what is on offer here or abroad this year.
 */
import { esc, money, button, card, optionRow } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { menu, costOf, risk, cosmeticRecord, procName } from '../../modules/health/CosmeticSurgery.js';

const pct = (x) => (x >= 0.01 ? `${Math.round(x * 100)}%` : x > 0 ? '<1%' : '0');

export function cosmeticCard(state) {
  if (!state.character || state.character.age < 16) return '';
  const rows = menu(state);
  if (!rows.length) return '';
  const list = rows.map((r) => {
    const where = r.home ? 'home' : r.abroad.id;
    const rk = risk(state, r.id, where);
    const death = rk.death >= 0.001 ? `death ${(rk.death * 100).toFixed(1)}%` : rk.death > 0 ? 'death very rare' : '';
    const home = r.home ? button(`Book · ${money(costOf(state, r.id))}`, 'cosmetic.book', { arg: r.id, variant: 'tiny', disabled: !r.check.ok, title: r.check.ok ? '' : r.check.reason }) : '';
    const abroad = r.abroad ? button(`${esc(r.abroad.name)} · ${money(costOf(state, r.id, r.abroad.id))}`, 'cosmetic.book', { arg: `${r.id}:${r.abroad.id}`, variant: 'tiny', disabled: !r.check.ok, title: 'Cheaper; aftercare is far away' }) : '';
    return optionRow({ icon: r.icon, title: esc(r.name), meta: `Infection ${pct(rk.infection)} · poor result ${pct(rk.botched)}${death ? ` · ${death}` : ''}${r.check.ok ? '' : ` · ${esc(r.check.reason)}`}`, action: `${home}${abroad}` });
  }).join('');
  const done = cosmeticRecord(state);
  // "Beauty surgery" was the term of the 1920s–40s; "cosmetic surgery" became usual after the war.
  return card(yearNow(state) < 1950 ? 'Beauty Surgery' : 'Cosmetic Surgery', `<ul class="job-list">${list}</ul>
    ${done.length ? `<p class="fine">Had: ${done.slice(-6).map((d) => `${esc(procName(state, d.id))} at ${d.age}${d.ok === false ? ' (went wrong)' : ''}`).join(' · ')}</p>` : ''}
    <p class="fine">Most people are pleased with the result; some are not, and a few are harmed. Each operation carries the risks of any anaesthetic.</p>`, { icon: '🪞', open: false, summary: done.length ? `${done.length} done` : '' });
}
