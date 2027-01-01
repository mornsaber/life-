/** Home soil: what your country's invasion did to your service (military/Invasion.js), for the service record and the résumé. */
import { esc, card } from '../Components.js';
import { homeWarRecord } from '../../modules/military/Invasion.js';

export function homeWarCard(state) {
  const list = homeWarRecord(state);
  if (!list.length) return '';
  return card('Home Soil', () => `<ul class="history">${list.map((r) => `<li>🗺️ <b>${esc(r.name.replace(/^./, (c) => c.toUpperCase()))}</b> <small>${r.from}</small><br><small>${r.notes.map(esc).join(' · ')}</small></li>`).join('')}</ul>`, { icon: '🏳️', summary: `${list.length}` });
}

export function homeWarResume(state) {
  return homeWarRecord(state).map((r) => `<div style="margin:.35rem 0"><small class="muted">🗺️ ${esc(r.name.replace(/^./, (c) => c.toUpperCase()))}: ${r.notes.map(esc).join(' · ')}</small></div>`).join('');
}
