/**
 * The American fire company and rescue squad: one fold inside the service's card (how the call
 * reaches you, the engine of the day, LOSAP credit, long-service honours) and, in the join card,
 * the junior program and the Auxiliary. Nothing here asks a question; it only shows.
 */
import { esc, button, disclosure } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { usVolView, losapYears, LOSAP_MONTHLY, juniorEligibility, auxiliaryEligibility } from '../../modules/emergency/USVolunteerLife.js';
import { alertingFor, apparatusFor } from '../../modules/emergency/USVolunteerHistory.js';
import { auxiliaryPin } from '../VolunteerBadges.js';

const inUS = (state) => (state.character?.countryId ?? 'US') === 'US';

/** A fold in a US fire or ambulance member's card. */
export function usCompanyLife(state, svc, member) {
  if (!inUS(state) || !['fire', 'ambulance'].includes(svc.id)) return '';
  const y = yearNow(state);
  const s = usVolView(state);
  const org = state.orgs?.byId?.[member.orgId];
  const a = apparatusFor(svc.id, y);
  const losap = losapYears(s);
  const rows = [
    `📟 ${esc(alertingFor(y)[2])}`,
    a ? `${svc.icon} New ${svc.id === 'fire' ? 'engines' : 'ambulances'} of the day: ${esc(a[2])}.` : '',
    org?.losap || losap ? `🏦 LOSAP: ${losap} year${losap === 1 ? '' : 's'} of credit${losap >= 5 ? `, about $${(Math.min(40, losap) * LOSAP_MONTHLY).toLocaleString()} a month from 65` : ' (vested at 5)'}.` : '',
    member.years < 20 ? `🏅 Life membership after 20 years (${20 - member.years} to go).` : `🏅 Life member of ${esc(member.unit)}.`,
    s.employerOk ? '🤝 Your employer lets you leave for daytime calls.' : '',
  ].filter(Boolean).map((r) => `<li>${r}</li>`).join('');
  return disclosure(`emergency.company.${svc.id}`, svc.id === 'fire' ? '🏠 Company life' : '🏠 Squad life', `<ul class="history">${rows}</ul>`);
}

/** The junior program and the Auxiliary, under "Join a Service" (only where they apply). */
export function usJoinExtras(state) {
  if (!inUS(state)) return '';
  const s = usVolView(state);
  const row = (icon, name, sub, btn) => `<li class="job-row"><span class="job-icon" aria-hidden="true">${icon}</span><div class="job-info"><b>${esc(name)}</b><small>${esc(sub)}</small></div>${btn}</li>`;
  const out = [];
  if (s.junior) out.push(row('🧒', s.junior.name, `${s.junior.years} yr · your years count when you join at 16`, button('Leave', 'usVolunteer.leaveJunior', { variant: 'small' })));
  else if (juniorEligibility(state).ok) out.push(row('🧒', yearNow(state) < 1972 ? 'Junior Firefighters' : 'Fire Explorers', '14–17 · drill nights at the firehouse · years count toward the company', button('Join', 'usVolunteer.joinJunior', { variant: 'small' })));
  if (s.auxiliary) out.push(row(auxiliaryPin({ ladies: yearNow(state) < 1980, town: String(s.auxiliary.name).split(' Volunteer')[0].toUpperCase() }).replace(/width="40" height="40"/, 'width="28" height="28"'), s.auxiliary.name, `${s.auxiliary.years} yr · fairs, the coffee wagon, the banquet`, button('Leave', 'usVolunteer.leaveAuxiliary', { variant: 'small' })));
  else if (auxiliaryEligibility(state).ok) out.push(row('🥧', yearNow(state) < 1980 ? 'Ladies\' Auxiliary' : 'Fire Department Auxiliary', 'Fairs, the coffee wagon at big fires, the banquet', button('Join', 'usVolunteer.joinAuxiliary', { variant: 'small' })));
  return out.length ? `<ul class="job-board">${out.join('')}</ul>` : '';
}
