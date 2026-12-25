/**
 * Underworld tab extras: the dry years (crime/DryYears.js) and the law of the day on organised
 * crime (crime/Syndicates.js). Each card shows only when it has something to say.
 */
import { esc, button, card, kv } from '../Components.js';
import { dryInfo, routesHere, ROUTES, dryWords } from '../../modules/crime/DryYears.js';
import { enterpriseLawHere, witnessProtectionHere, ENTERPRISE_LAW, WITNESS_PROTECTION } from '../../modules/crime/Syndicates.js';
import { meOf } from '../../modules/legal/Underworld.js';

function dryCard(state) {
  if (state.character.age < 16 || !state.dry) return '';
  const info = dryInfo(state);
  const routes = routesHere(state);
  const d = state.dry;
  if (!info && !routes.length && !d.joint) return '';
  const w = dryWords(state);
  const adult = state.character.age >= 18 && !state.legal?.incarceration;
  const runs = adult ? routes.map((id) => button(`${ROUTES[id].icon} ${ROUTES[id].label}`, 'dry.run', { arg: id, variant: 'small danger', hint: ROUTES[id].risk ? 'Once a year; raids happen' : 'Legal on this side of the border' })).join('') : '';
  const joint = d.joint
    ? `<p>You run a ${esc(w.bar)}${d.joint.padlocked ? ' — <span class="neg">padlocked by the agents</span>' : ''}.</p>${button('🚪 Close it', 'dry.closeJoint', { variant: 'small' })}`
    : info && state.character.age >= 21 ? button(`🍸 Open a ${w.bar}`, 'dry.openJoint', { variant: 'small danger', hint: 'Takings, envelopes, raids' }) : '';
  const law = info ? `<p>Prohibition here, under ${esc(info.name)}${info.until ? ` (until ${info.until})` : ''}.</p>` : '<p>Drink is legal here — but not across the border.</p>';
  return card('The Dry Years', `${law}${kv([d.runs ? ['Loads run', String(d.runs)] : null].filter(Boolean))}<div class="toggle-row">${runs}${joint}</div>`, { icon: '🥃', accent: 'red' });
}

function lawCard(state) {
  if (state.character.age < 16 || !meOf(state)) return '';
  const cc = state.character.countryId ?? 'US';
  if (!ENTERPRISE_LAW[cc] && !WITNESS_PROTECTION[cc]) return '';
  const e = enterpriseLawHere(state);
  const w = witnessProtectionHere(state);
  const me = meOf(state);
  return card('The Law on Organised Crime', kv([
    ENTERPRISE_LAW[cc] ? ['The enterprise', e ? `A crime in itself, under ${esc(e.name)}` : 'Not yet a crime: only the men on the street can be tied to a job'] : null,
    WITNESS_PROTECTION[cc] ? ['Witnesses', w ? `${esc(w.name)}: a new name and a new city` : 'No programme: a witness who testifies is on his own'] : null,
    me.consigliere ? ['Your post', 'Consigliere'] : null,
    me.barred ? ['Sworn in?', 'Never: they won\'t make you'] : null,
  ].filter(Boolean)), { icon: '📜' });
}

export const syndicateCards = (state) => `${dryCard(state)}${lawCard(state)}`;
