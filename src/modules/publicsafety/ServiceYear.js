/**
 * The year in service, on one card: rank, crew, the work (calls, arrests, fires, saves,
 * deployments), the money behind the service, the danger to you, and any honour. Filed with the
 * year's results (the year in review), once a year, for anyone in uniform or in the forces.
 *
 * state.serviceYear = { age, counts: {...}, honors }
 */
import { clamp } from '../../core/Random.js';
import { uniformedRole } from './Uniformed.js';
import { budgetOf } from './ServiceBudget.js';
import { crewNow } from './Crew.js';
import { threatOf } from '../life/Protection.js';
import { rankOf } from '../military/MilitaryEngine.js';
import { showResult } from '../life/ResultCards.js';

/** The running tallies worth a line on the card, by service. */
function counts(state, role) {
  if (role === 'police') { const p = state.police ?? {}; return { calls: p.calls ?? 0, arrests: p.arrests ?? 0, commendations: p.commendations ?? 0 }; }
  if (role === 'fire') { const f = state.fireLife ?? {}; return { runs: f.runs ?? 0, fires: f.fires ?? 0, saves: f.saves ?? 0 }; }
  if (role === 'ems') { const e = state.ems ?? {}; return { calls: e.calls ?? 0, saves: e.saves ?? 0, babies: e.babies ?? 0 }; }
  if (role === 'military') { const s = state.military?.service ?? {}; return { deployments: s.deployments ?? 0 }; }
  return {};
}
const ONE = { calls: 'call', arrests: 'arrest', commendations: 'commendation', runs: 'run', fires: 'fire fought', saves: 'life saved', babies: 'baby delivered', deployments: 'deployment' };
const WORDS = { calls: 'calls', arrests: 'arrests', commendations: 'commendations', runs: 'runs', fires: 'fires fought', saves: 'lives saved', babies: 'babies delivered', deployments: 'deployments' };

/** The card's lines for this year, from last year's snapshot. */
export function serviceYearLines(state, role, was) {
  const now = counts(state, role);
  const lines = [];
  const work = Object.entries(now).map(([k, v]) => [k, v - (was?.counts?.[k] ?? 0)]).filter(([, d]) => d > 0).map(([k, d]) => `${d} ${d === 1 ? ONE[k] : WORDS[k]}`);
  if (work.length) lines.push(work.join(', '));
  const crew = crewNow(state);
  if (crew?.members?.length) lines.push(`${crew.unit ?? 'crew'} of ${crew.members.length}`);
  if (['police', 'fire', 'ems'].includes(role) && state.serviceBudget) lines.push(`budget ${Math.round(budgetOf(state, role) * 100)}%`);
  const threat = threatOf(state)?.threat ?? 0;
  if (threat >= 12) lines.push(`threat ${Math.round(clamp(threat, 0, 100))}`);
  const fresh = state.honors.slice(was?.honors ?? state.honors.length).map((h) => h.post ?? h.name);
  if (fresh.length) lines.push(`🏅 ${fresh.slice(0, 2).join(', ')}`);
  return { now, lines };
}

export const ServiceYearModule = {
  id: 'serviceYear',
  order: 98,
  onAgeUp(ctx) {
    const { state } = ctx;
    const role = uniformedRole(state);
    if (!role || !state.character.alive) { state.serviceYear = null; return; }
    const was = state.serviceYear?.role === role ? state.serviceYear : null;
    const { now, lines } = serviceYearLines(state, role, was);
    state.serviceYear = { role, age: state.character.age, counts: now, honors: state.honors.length };
    if (!was) return; // the first year in: a baseline, not a card
    const rank = role === 'military' ? rankOf(state.military.service)?.title : state.career?.job?.title;
    if (!rank) return;
    showResult(ctx, { icon: role === 'military' ? '🎖️' : role === 'fire' ? '🚒' : role === 'ems' ? '🚑' : role === 'police' ? '🚓' : '🛡️', title: 'Your Year in Service', big: rank, sub: lines.join(' · ') || 'A quiet year.', tone: 'info', popup: false });
  },
};
