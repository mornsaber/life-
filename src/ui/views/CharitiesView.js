/**
 * Work → Charities: the charity sector here and now (world/Charities.js, world/NamedFirms.js):
 * what the law makes a charity, the charities by name, where aid workers are being sent, your own
 * charity's year and postings, and the charity jobs open to you.
 */
import { esc, button, card, empty } from '../Components.js';
import { charityLaw, charityJob, crisesIn } from '../../modules/world/Charities.js';
import { firmsFor, firmName } from '../../modules/world/NamedFirms.js';
import { yearNow } from '../../modules/world/Eras.js';
import { applicationEligibility } from '../../modules/career/CareerEngine.js';
import { getProfession } from '../../modules/career/JobTrees.js';

const KIND = { relief: '🤲 Relief and development', children: '🧒 Children', rights: '⚖️ Human rights', environment: '🌿 Environment', faith: '⛪ Faith-based', local: '🏘️ At home' };

export function charitiesView(state) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const mine = charityJob(state);
  const posting = state.charity?.posting;
  const past = state.charity?.postings ?? [];
  const yours = mine ? card('Your Charity', `<p><b>${esc(mine.job.employer.name)}</b> · ${esc(mine.job.title)}</p>${posting ? `<p>🌍 Posted to <b>${esc(posting.place)}</b> since ${posting.since}, with hardship pay.</p>` : ''}${past.length ? `<p class="fine">Past postings: ${past.map((p) => `${esc(p.place)} (${p.since})`).join(' · ')}</p>` : ''}`, { icon: '💚', accent: 'green' }) : '';
  const seen = new Map();
  for (const pid of ['aidWorker', 'nonprofit']) for (const f of firmsFor(pid, cc, y)) if (f.ngo) seen.set(f.id, f);
  const groups = {};
  for (const f of seen.values()) (groups[f.kind ?? 'local'] ??= []).push(f);
  const named = Object.entries(groups).map(([k, list]) => `<h4 class="sub">${KIND[k] ?? k}</h4><ul class="history">${list.map((f) => `<li><b>${esc(firmName(f, y))}</b>${f.intl ? ' <small class="muted">· international</small>' : ''}</li>`).join('')}</ul>`).join('');
  const crises = crisesIn(y);
  const field = crises.length ? `<p class="fine">🌍 Aid workers are being sent to: ${crises.map(([, , place, what]) => `<b>${esc(place)}</b> (${esc(what)})`).join(' · ')}.</p>` : '';
  const jobs = ['aidWorker', 'nonprofit'].map((id) => getProfession(id)).filter(Boolean).map((p) => {
    const ok = applicationEligibility(state, p.id);
    return `<li>${p.icon} <b>${esc(p.name)}</b> ${button(ok.ok ? 'Apply' : '🔒', 'career.apply', { arg: p.id, disabled: !ok.ok, variant: 'tiny', title: ok.reason ?? '' })}${ok.ok ? '' : ` <small class="muted">${esc(ok.reason ?? '')}</small>`}</li>`;
  }).join('');
  const sector = card('The Charity Sector', `<p>📜 ${esc(charityLaw(state))}.</p>${field}${named || empty('No charities by name here this year: the local ones are on the job board.')}<h4 class="sub">Jobs</h4><ul class="history">${jobs}</ul>`, { icon: '🤲', open: true });
  return yours + sector;
}
