/**
 * The writer's market, the painter's year and the newsroom on air, on the Career tab: shown only
 * to writers (letters), painters (fineArt) and journalists.
 */
import { esc, button, card } from '../Components.js';
import { isWriter } from '../../modules/media/Pen.js';
import { isPainter, MOVEMENTS, salonHere } from '../../modules/media/AvantGarde.js';
import { isJournalist, moveCheck, onAirTitle, broadcasterHere } from '../../modules/media/Broadcast.js';
import { censorHere } from '../../modules/media/Censors.js';

function penCard(state) {
  if (!isWriter(state)) return '';
  const p = state.pen ?? { outlets: {}, banned: 0 };
  const c = censorHere(state, 'books');
  const done = Object.entries(p.outlets ?? {}).map(([id, n]) => `${esc(id)} ×${n}`).join(' · ');
  return card('The Writing Trade', `${done ? `<p>${done}</p>` : '<p class="muted">Each year you choose what to write: serials, pulps, paperbacks, or the book you want to write.</p>'}
    ${p.banned ? `<p>🚫 Banned ${p.banned} time${p.banned > 1 ? 's' : ''}${p.trials ? `, tried for obscenity ${p.trials}` : ''}${p.expelled ? '; expelled from the writers\' union' : ''}.</p>` : ''}
    <p class="fine">${c ? `The censor here: ${esc(c.name)}.` : 'No censor stands between you and the reader here.'}</p>`, { icon: '🖋️', summary: c ? 'censored' : '' });
}

function atelierCard(state) {
  if (!isPainter(state)) return '';
  const a = state.atelier ?? { movements: [] };
  const moves = (a.movements ?? []).map((id) => MOVEMENTS[id]?.[0]).filter(Boolean);
  const c = censorHere(state, 'art');
  return card('The Studio', `<p>${moves.length ? `🎨 ${moves.map(esc).join(' · ')}` : `Your academy: ${esc(salonHere(state))}.`}</p>
    ${a.shown || a.medals || a.sold ? `<p class="fine">Hung ${a.shown ?? 0} · medals ${a.medals ?? 0} · sold ${a.sold ?? 0}${a.degenerate ? ' · denounced as "degenerate"' : ''}</p>` : ''}
    ${c ? `<p class="fine">Over your shoulder: ${esc(c.name)}.</p>` : ''}`, { icon: '🎨' });
}

function broadcastCard(state) {
  if (!isJournalist(state)) return '';
  const m = state.career.job.medium;
  const buttons = ['radio', 'tv'].map((id) => {
    const ch = moveCheck(state, id);
    if (!ch.ok && /yet|Journalists/.test(ch.reason)) return '';
    return button(id === 'tv' ? `📺 Audition as ${onAirTitle(state, 'tv').toLowerCase()}` : `📻 Audition for ${broadcasterHere(state, 'radio')}`, 'broadcast.move', { arg: id, variant: 'small', disabled: !ch.ok, hint: ch.ok ? '' : ch.reason });
  }).join('') + (m ? button('📰 Back to print', 'broadcast.move', { arg: 'print', variant: 'small' }) : '');
  if (!buttons) return '';
  return card('On Air', `<p>${m ? `${m === 'tv' ? '📺' : '📻'} ${esc(onAirTitle(state, m))}, ${esc(broadcasterHere(state, m))}` : '📰 In print'}</p><div class="action-grid">${buttons}</div>`, { icon: '🎙️' });
}

export const mediaCards = (state) => `${penCard(state)}${atelierCard(state)}${broadcastCard(state)}`;
