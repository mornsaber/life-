/**
 * The workshop card (Business tab): inventions in development, patents and
 * what they earn.
 */
import { esc, money, button, card, chip, empty } from '../Components.js';
import { FIELDS, inventionsOf, patentFee, PATENT_YEARS } from '../../modules/business/Inventions.js';
import { inventionInEra, yearNow } from '../../modules/world/Eras.js';
import { RACES, racesOf, racesOpen } from '../../modules/business/RealInventions.js';
import { patentOfficeOf } from '../../modules/science/PatentOffices.js';

const STATUS = { held: ['🗄️ Held', ''], licensed: ['📃 Licensed', 'good'], sold: ['💰 Sold', ''], company: ['🚀 In your company', 'good'], expired: ['⌛ Expired', ''], open: ['🌍 Open design', 'good'], employer: ['🏭 Your employer\'s', ''], state: ['📜 Author\'s certificate', ''] };

export function inventionsCard(state) {
  if (state.character.age < 16) return '';
  const inv = inventionsOf(state);
  const projects = inv.projects.map((p) => `<li class="region-row"><span>💡 <b>${esc(p.name)}</b> <small>${esc(FIELDS[p.field]?.label ?? '')}</small></span>
    <small>${p.pendingAt != null ? 'Patent pending' : p.done ? 'Prototype works — decide what to do' : `${Math.min(99, p.progress)}% built · quality ${p.quality}`} · ${money(p.spent)} spent</small>
    ${p.pendingAt == null && !p.done ? button('Abandon', 'inventions.abandon', { arg: p.id, variant: 'tiny' }) : ''}</li>`).join('');
  const patents = inv.patents.map((p) => `<li class="region-row"><span>📜 <b>${esc(p.name)}</b> ${chip(...STATUS[p.status])}</span>
    <small>quality ${p.quality}${p.status === 'licensed' ? ` · ${money(p.royalty)}/yr from ${esc(p.licensee)}` : p.status === 'employer' ? ` · owned by ${esc(p.licensee)}` : ''}${p.weak ? ' · unexamined' : ''}${['held', 'licensed', 'company'].includes(p.status) ? ` · expires at ${p.expires}` : ''}</small>
    ${p.status === 'held' ? button('Shop it', 'inventions.shop', { arg: p.id, variant: 'tiny' }) : ''}</li>`).join('');
  const fields = Object.entries(FIELDS).filter(([id]) => inventionInEra(state, id)).map(([id, f]) => button(f.label, 'inventions.start', { arg: id, variant: 'small', hint: `${money(Math.round(f.cost))}/yr · ~${f.work} yr${f.work > 1 ? 's' : ''}${f.smarts ? ` · smarts ${f.smarts}+` : ''}`, disabled: state.stats.smarts < f.smarts })).join('');
  const r = racesOf(state);
  const racing = r.racing && RACES[r.racing.id];
  const open = racesOpen(state).filter((x) => !r.racing);
  const race = racing
    ? `<p>${racing.icon} Racing for the <b>${esc(racing.name.toLowerCase())}</b>: ${Math.min(99, r.racing.progress)}% · ${money(r.racing.spent)} spent. History's inventor files in about ${Math.max(1, racing.year - yearNow(state))} years.</p>${button('Give up the race', 'realInventions.quit', { variant: 'tiny ghost' })}`
    : open.length ? `<div class="action-grid">${open.map((x) => button(`${x.icon} ${x.name}`, 'realInventions.race', { arg: x.id, variant: 'small', hint: `${money(Math.round(x.cost))}/yr · ~${x.work} yrs · smarts ${x.smarts}+`, disabled: state.stats.smarts < x.smarts })).join('')}</div>` : '';
  return card('Workshop', `
    ${race ? `<h4 class="sub">In the air</h4><p class="fine">Ideas whose moment is near. Others are racing for them; finish first and the patent is yours.</p>${race}` : ''}
    ${projects ? `<ul class="history">${projects}</ul>` : ''}
    ${patents ? `<h4 class="sub">Patents</h4><ul class="history">${patents}</ul>` : ''}
    ${!projects && !patents ? empty('No inventions yet.') : ''}
    ${inv.founding ? '<p class="fine">🚀 Your next business launches with your patent.</p>' : ''}
    <h4 class="sub">Start inventing</h4><div class="action-grid">${fields}</div>
    ${officeNote(state)}`, { icon: '💡', summary: inv.patents.filter((p) => p.status === 'licensed').length ? `${money(inv.patents.reduce((s, p) => s + (p.status === 'licensed' ? p.royalty : 0), 0))}/yr royalties` : '' });
}

function officeNote(state) {
  const o = patentOfficeOf(state);
  if (o.kind === 'none') return `<p class="fine">No patents can be had here: ${esc(o.name)}. You can still build and publish.</p>`;
  if (o.kind === 'certificate') return `<p class="fine">Inventions belong to the state here: ${esc(o.name)}. Register one and you get a reward, not a monopoly.</p>`;
  return `<p class="fine">You file with ${esc(o.name)}${o.europe ? ' (or the European Patent Office)' : ''}: about ${money(patentFee(state))}, ${o.exam ? 'examined' : 'registered without examination'}, ${o.term || PATENT_YEARS} years of protection. License it, sell it, or build a company on it — and be ready to defend it. In a research job, your employer will want it.</p>`;
}
