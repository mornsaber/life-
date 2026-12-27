/**
 * Home tab: the great city you live in, in its famous decades (life/historiccity/HistoricCity.js):
 * your district and its class, the work around you, the nights out, the way about, the dangers,
 * what has happened while you lived there, and the two choices (move district; join the scene).
 * Folded to one line until opened; shown only in those cities and years.
 */
import { esc, money, button, card } from '../Components.js';
import { cityPicture, moveCheck } from '../../modules/life/historiccity/HistoricCity.js';
import { todayScale } from '../../modules/economy/EraEconomy.js';

const cap = (s) => `${s[0].toUpperCase()}${s.slice(1)}`;
const list = (xs) => xs.join('; ');

export function historicCityCard(state) {
  const p = cityPicture(state);
  if (!p) return '';
  const { city, hc, district: d, year } = p;
  const $ = (n) => money(Math.round(n * todayScale(state)));
  const scale = (n) => Math.round(n * todayScale(state));
  const up = moveCheck(state, 'up', scale);
  const down = moveCheck(state, 'down', scale);
  const btns = [
    up.to && state.character.age >= 16 ? button(`🏠 Move to ${up.to.name}`, 'historicCity.move', { arg: 'up', variant: 'small', disabled: !up.ok, hint: up.ok ? `${money(up.cost)} this year` : up.reason }) : '',
    down.to && state.character.age >= 16 ? button(`📦 Cheaper rooms: ${down.to.name}`, 'historicCity.move', { arg: 'down', variant: 'small', disabled: !down.ok, hint: down.ok ? 'Cheaper, and rougher' : down.reason }) : '',
    p.sceneOpen || hc.scene ? button(hc.scene ? `${city.scene.icon} Leave ${city.scene.name}` : `${city.scene.icon} Join ${city.scene.name}`, 'historicCity.scene', { variant: hc.scene ? 'small on' : 'small', disabled: state.character.age < 16, hint: hc.scene ? 'Your nights are spoken for' : state.character.age < 16 ? 'When you\'re older' : `About ${$(400)} a year` }) : '',
  ].filter(Boolean).join('');
  const recent = hc.log.slice(-6).map((e) => `<li><b>${e.y}</b> ${e.icon} ${esc(e.text)}</li>`).join('');
  const body = `<p class="muted">${esc(cap(p.phase))}.</p>
    <p><b>${esc(cap(d.name))}</b> <small class="muted">(${esc(p.classLabel)})</small>: ${esc(d.text)}</p>
    <ul class="muted">
      <li>💼 Around you: ${esc(p.jobs)}.</li>
      <li>🌙 After dark: ${esc(list(p.nightlife))}.</li>
      <li>🚋 Getting about: ${esc(list(p.transport))}.</li>
      <li>🚨 Crime: ${esc(p.crime)}.</li>
      <li>🤒 Sickness: ${esc(p.disease)}.</li>
    </ul>
    ${btns ? `<div class="action-grid">${btns}</div>` : ''}
    ${recent ? `<h4 class="sub">While you've lived here</h4><ul class="history">${recent}</ul>` : ''}`;
  return card(city.name, body, { icon: city.icon, open: false, summary: `${esc(cap(d.name))} · ${year}` });
}
