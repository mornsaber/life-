/**
 * Science, space and secrets on the Career tab: the team you're on when history happens, the
 * astronaut corps, the bomb project. Shows only what's live in this life.
 */
import { esc, button, card, kv } from '../Components.js';
import { DISCOVERIES, discoveriesOf, activeDiscovery } from '../../modules/science/Discoveries.js';
import { AGENCIES, agencyName, spaceOf, selectionsOpen, eligibility } from '../../modules/science/SpaceRace.js';
import { PROJECTS, atomicOf } from '../../modules/science/AtomicProject.js';
import { yearNow } from '../../modules/world/Eras.js';

const STATUS = { candidate: 'Candidate in training', astronaut: 'Qualified, eligible for a crew', backup: 'Backup candidate', veteran: 'Former' };

export function scienceCard(state) {
  if (state.character.age < 18) return '';
  const y = yearNow(state);
  const rows = [];
  const active = activeDiscovery(state);
  if (active) rows.push(['On the team', `${DISCOVERIES[active].icon} ${esc(DISCOVERIES[active].name)}`]);
  const credited = Object.entries(discoveriesOf(state).joined).filter(([, j]) => j.credit);
  if (credited.length) rows.push(['History you were part of', credited.map(([id, j]) => `${DISCOVERIES[id]?.icon ?? ''} ${esc(DISCOVERIES[id]?.name ?? id)} (${j.credit === 'author' ? 'co-author' : 'acknowledged'})`).join(' · ')]);
  const sp = spaceOf(state);
  if (sp?.status) {
    const a = AGENCIES[sp.agency];
    rows.push(['Space', `🚀 ${esc(STATUS[sp.status] ?? sp.status)} ${esc(a.title)}, ${esc(agencyName(a, sp.group))} (${sp.group} group)`]);
  }
  if (sp?.flights?.length) rows.push(['Flights', sp.flights.map((f) => `${f.year}: ${esc(f.vehicle)} to ${esc(f.where)}, ${f.days} days${f.eva ? ' + spacewalk' : ''}`).join('<br>')]);
  const at = atomicOf(state);
  if (at?.active) rows.push(['Secret work', `⚛️ ${esc(PROJECTS[at.project].name)}, ${esc(at.site)}`]);
  else if (at?.since && PROJECTS[at.project]) rows.push(['Secret work', `${esc(PROJECTS[at.project].name)}, from ${at.since}`]);
  const open = !sp?.status ? selectionsOpen(state, y) : [];
  const hints = open.map((id) => { const e = eligibility(state, id, y); return `<p class="fine">🚀 ${esc(agencyName(AGENCIES[id], y))} is selecting this year${e.ok ? '; your application form will come.' : `: ${esc(e.reason)}.`}</p>`; }).join('');
  const seat = y >= 2001 && y <= 2009 && !(sp?.flights?.length) && state.finances.cash > 10000000;
  if (!rows.length && !hints && !seat) return '';
  return card('Science & Space', `${rows.length ? kv(rows) : ''}${hints}
    ${seat ? button('🚀 Buy a seat on a Soyuz', 'spaceRace.buySeat', { variant: 'small', hint: 'Tens of millions, through a space-tourism broker, and six months at Star City' }) : ''}`, { icon: '🔭', summary: sp?.flights?.length ? `${sp.flights.length} flight${sp.flights.length > 1 ? 's' : ''}` : '' });
}
