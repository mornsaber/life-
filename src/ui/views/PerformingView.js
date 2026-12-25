/**
 * The world around a performer (career/performing/PerformingArts.js): the industry and circuit of
 * the day, a studio contract, a manager, the blacklist. Folded; shown only to actors and musicians.
 */
import { esc, disclosure, kv } from '../Components.js';
import { performerKind, performingOf } from '../../modules/career/performing/PerformingArts.js';
import { screenIndustry, stageCircuit, musicScene } from '../../modules/career/performing/Industries.js';
import { yearNow } from '../../modules/world/Eras.js';

export function performingSection(state) {
  const k = performerKind(state);
  const p = performingOf(state);
  if (!k && !(p?.blacklisted && !p.blacklisted.lifted)) return '';
  const y = yearNow(state);
  const c = state.character.countryId ?? 'US';
  const rows = [];
  if (k === 'music') { const m = musicScene(c, y); rows.push(['The sound', esc(m.sound)], ['The money is in', esc(m.format)]); }
  if (k === 'acting') {
    const s = screenIndustry(c, y);
    if (s) rows.push(['The screen', `${esc(s.name)}${s.system === 'studio' ? ' (studio system)' : s.system === 'state' ? ' (state studios)' : ''}`]);
    rows.push(['The stage', esc(stageCircuit(c, y).name)]);
  }
  if (p?.contract) rows.push(['Contract', `${esc(p.contract.studio)}, to ${p.contract.until}`]);
  if (p?.manager) rows.push(['Manager', `takes ${Math.round(p.manager.cut * 100)}%`]);
  if (p?.blacklisted && !p.blacklisted.lifted) rows.push(['Blacklisted', `since ${p.blacklisted.since}`]);
  return disclosure('engine.performing', k === 'music' ? '🎶 The Music Business' : '🎭 The Business', kv(rows), { count: p?.blacklisted && !p.blacklisted.lifted ? 'blacklisted' : null });
}
