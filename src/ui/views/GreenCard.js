/**
 * The environmental societies of the day (civic/GreenMovement.js): the one you belong to, with its
 * campaign of the year, or the ones you could join here and now. Shown on the Community tab and
 * with volunteering, only where a society is open to you or you already belong.
 */
import { esc, button, card, kv, money } from '../Components.js';
import { societiesHere } from '../../modules/civic/GreenMovement.js';

const ICON = { direct: '🐋', campaign: '📣', conserve: '🦉' };
const KIND = { direct: 'Direct action: boats, banners, sit-ins', campaign: 'Campaigning and lobbying', conserve: 'Conservation: reserves, surveys, wardens' };

export function greenCard(state) {
  if ((state.character.age ?? 0) < 12 || !state.character.alive) return '';
  const g = state.green ?? {};
  const m = g.member;
  const open = m ? [] : societiesHere(state);
  if (!m && !open.length) return '';
  const short = (org) => org.replace(/,.*/, '').replace(/^the /, 'The ');
  const body = m
    ? `${kv([['Member of', esc(short(m.org))], ['Since', String(m.since)], ['Subscription', m.dues ? `${money(m.dues)}/yr` : 'None'], ['Campaigns', String(g.campaigns ?? 0)], g.greens ? ['Greens', g.greens === 'member' ? 'Party member' : 'Voter'] : null].filter(Boolean))}
       <div class="toggle-row">${button('🪧 Join this year\'s campaign', 'greenMovement.campaign', { variant: 'small' })}${button('🍂 Let it lapse', 'greenMovement.leave', { variant: 'small ghost' })}</div>`
    : `<p class="fine">Societies you could join here and now:</p><div class="toggle-row">${open.map((s) => button(`${ICON[s.kind] ?? '🌳'} ${esc(short(s.org))}`, 'greenMovement.join', { arg: s.org, variant: 'small', hint: `${KIND[s.kind] ?? ''}${s.dues ? ` · ${money(s.dues)}/yr` : ' · no subscription'}` })).join('')}</div>`;
  return card('Green Groups', body, { icon: '🌳' });
}
