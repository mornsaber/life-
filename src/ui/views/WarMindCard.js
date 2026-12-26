/**
 * Conditions tab: "War and the Mind" — for someone who saw combat, what the year calls a mind
 * hurt by war and where a veteran can turn (military/WarMinds.js, military/WarMindsEras.js).
 * Folded; shown only after combat.
 */
import { card, esc } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { warMindName, supportOf } from '../../modules/military/WarMindsEras.js';

export function warMindCard(state) {
  const comb = state.warMinds?.combat;
  if (!comb || !state.health) return '';
  const y = yearNow(state);
  const nation = comb.nation ?? 'US';
  const historical = (state.industry?.mode ?? 'emergent') !== 'emergent';
  const help = supportOf(nation, y);
  const ptsd = state.health.conditions.find((c) => c.id === 'ptsd' && !c.remission);
  const lines = [
    `You saw combat${comb.first ? ` from ${comb.first}${comb.last && comb.last !== comb.first ? ` to ${comb.last}` : ''}` : ''}.`,
    historical ? `Doctors this year call a mind hurt by war "${warMindName(y, nation, { vietnam: comb.war === 'vietnamWar' })}".` : '',
    help ? `For veterans there is ${help[0]}.` : 'There is no one whose job it is to help veterans yet.',
    ptsd && !ptsd.treated ? 'Yours is untreated.' : '',
    state.warMinds.gwi != null ? 'You have Gulf War illness.' : '',
  ].filter(Boolean);
  return card('War and the Mind', `<p class="fine">${esc(lines.join(' '))}</p>`, { icon: '🎖️', open: false });
}
