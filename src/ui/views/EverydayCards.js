/**
 * Community tab, folded cards for everyday life: the year's holidays (community/Holidays.js),
 * giving and fundraising (civic/Fundraising.js), and the languages you speak
 * (world/LanguageLife.js, world/Languages.js).
 */
import { card, button, esc } from '../Components.js';
import { holidaysNow, mainHoliday } from '../../modules/community/Holidays.js';
import { fundraisingOf, saleKind, challengeKind, appealsNow } from '../../modules/civic/Fundraising.js';
import { languagesSpoken } from '../../modules/world/Languages.js';
import { languageLifeOf, suppression } from '../../modules/world/LanguageLife.js';
import { yearNow } from '../../modules/world/Eras.js';

function holidaysCard(state) {
  const list = holidaysNow(state);
  if (!list.length) return '';
  const main = mainHoliday(state);
  const rows = list.map((h) => `<li><b>${h.icon} ${esc(h.name)}</b> <small>${esc(h.note)}</small></li>`).join('');
  const host = state.character.age >= 18 && main ? `<div class="toggle-row">${button(`${main.icon} Host ${esc(main.name)}`, 'holidays.host', { variant: 'small', disabled: Boolean(state.yearly?.['holidays.host']), hint: 'Food, presents, family' })}</div>` : '';
  return card(`Holidays in ${yearNow(state)}`, `<ul class="history">${rows}</ul>${host}`, { icon: '📅', open: false, summary: list.map((h) => h.icon).join(' ') });
}

function fundraisingCard(state) {
  if (state.character.age < 8) return '';
  const f = fundraisingOf(state);
  const sale = saleKind(state);
  const ch = challengeKind(state);
  const appeals = appealsNow(state);
  const body = `${appeals.length ? `<p class="fine">This year: ${esc(appeals.map((a) => a[1]).join(', '))}.</p>` : ''}
    <div class="toggle-row">${button(`${sale.icon} Run ${esc(sale.name)}`, 'fundraising.sale', { variant: 'small', disabled: Boolean(state.yearly?.['fundraising.sale']) })}${ch ? button(`${ch.icon} Do ${esc(ch.name)}`, 'fundraising.challenge', { variant: 'small', disabled: state.character.age < 10 || Boolean(state.yearly?.['fundraising.challenge']) }) : ''}</div>
    ${f.raised ? `<p class="fine">Raised for good causes so far: $${f.raised.toLocaleString()}.</p>` : ''}`;
  return card('Fundraising', body, { icon: '🎗️', open: false, summary: f.raised ? `$${f.raised.toLocaleString()} raised` : '' });
}

function languagesCard(state) {
  const langs = languagesSpoken(state);
  const ll = languageLifeOf(state);
  const sup = ll?.speaks && ll.tongue ? suppression(ll.tongue, state.character.countryId ?? 'US', yearNow(state)) : null;
  const learning = Object.entries(state.migration?.languages ?? {}).filter(([l, p]) => p > 0 && p < 100 && !langs.includes(l));
  if (langs.length < 2 && !learning.length && !sup && !ll?.lost) return '';
  const lines = [
    `You speak ${langs.join(', ')}.`,
    learning.length ? `Learning: ${learning.map(([l, p]) => `${l} (${p}%)`).join(', ')}.` : '',
    sup ? (sup.public ?? sup.school) : '',
    ll?.lost ? `You gave up ${ll.tongue} as a child.` : '',
  ].filter(Boolean);
  return card('Languages', `<p>${esc(lines.join(' '))}</p>`, { icon: '🗣️', open: false, summary: `${langs.length} language${langs.length > 1 ? 's' : ''}` });
}

export const everydayCards = (state) => `${holidaysCard(state)}${fundraisingCard(state)}${languagesCard(state)}`;
