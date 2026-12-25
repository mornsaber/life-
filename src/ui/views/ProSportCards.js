/**
 * Your professional sporting career (career/sport/ProCareers.js): league, stage, contract law of
 * the day, agent, a boxer's record, injuries — and afterwards, what you did with it.
 */
import { esc, card, kv } from '../Components.js';
import { proOf, playing, stageLabel } from '../../modules/career/sport/ProCareers.js';
import { CODES, codeLabel, leagueHere, contractRules, CONTRACT_LABEL } from '../../modules/career/sport/ProLeagues.js';

export function proSportCard(state) {
  const p = proOf(state);
  if (!p?.code || (!p.debut && !p.youth)) return '';
  const on = playing(state);
  const lg = on ? leagueHere(state, p.code) : null;
  const rec = p.record;
  const rows = [
    ['Sport', esc(codeLabel(state, p.code))],
    lg ? ['League', esc(lg.top) + (lg.status !== 'pro' ? ` <small class="muted">(${{ semi: 'semi-professional', amateur: 'amateur', none: 'no paid game for women', banned: 'outlawed here' }[lg.status] ?? lg.status})</small>` : '')] : null,
    on ? ['Stage', esc(stageLabel(state) ?? '')] : p.youth && !p.debut ? ['Youth', esc(p.youth.done === 'released' ? `Released from ${p.youth.route}` : p.youth.route)] : null,
    on && p.code !== 'boxing' ? ['Contracts', esc(CONTRACT_LABEL[contractRules(state, p.code)])] : null,
    on && p.agent ? ['Agent', `Since age ${p.agent.since}`] : null,
    rec ? ['Record', `${rec.w}–${rec.l}${rec.d ? `–${rec.d}` : ''} (${rec.ko} KOs)`] : null,
    (p.titles ?? []).length ? ['Titles', esc(p.titles.join(', '))] : null,
    p.seasons ? ['Seasons', String(p.seasons)] : null,
    p.injuries.length ? ['Injuries', esc(p.injuries.map((i) => `${i.what} (${i.age})`).join(', '))] : null,
    p.retiredAt != null && !on ? ['Retired', `At ${p.retiredAt}${p.gig ? ` · now ${{ scout: 'scouting', umpire: 'umpiring', speaker: 'on the after-dinner circuit' }[p.gig]}` : ''}`] : null,
  ].filter(Boolean);
  return card('Your Playing Career', kv(rows), { icon: CODES[p.code]?.icon ?? '🏟️', open: on });
}
