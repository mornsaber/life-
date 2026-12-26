/**
 * The Crown's representative at work (politics/viceregal/Duties.js): bills awaiting Royal Assent and
 * the year's duties; and the head-of-state lines for the national-government card.
 */
import { esc, button, card, disclosure } from '../Components.js';
import { viceRegalPost, dutiesNow, billsOnDesk, reserveIsLive } from '../../modules/politics/viceregal/Duties.js';
import { headOfState } from '../../modules/politics/viceregal/HeadOfState.js';
import { billTitle } from '../../modules/politics/Legislature.js';
import { LAWS } from '../../modules/politics/Laws.js';
import { currentYear, yearlyCount } from '../../core/State.js';

/** kv rows for "Your Government": [label, html]. */
export function headOfStateRows(state) {
  return headOfState(state).map((h) => [esc(h.role), `${esc(h.name)}${h.you ? ' (you)' : ''}${h.note ? ` <small class="muted">${esc(h.note)}</small>` : ''}`]);
}

export function viceRegalCard(state) {
  const post = viceRegalPost(state);
  if (!post) return '';
  const y = currentYear(state);
  const bills = billsOnDesk(state);
  const live = reserveIsLive(post.id, y);
  const desk = bills.length ? `<h4 class="sub">Awaiting Royal Assent</h4><ul class="history">${bills.map((b) => `<li class="report-row"><div>${LAWS[b.lawId]?.icon ?? '📜'} ${esc(billTitle(b))}</div>
      <div class="toggle-row">${button('✍️ Assent', 'viceRegalDuties.assent', { arg: b.id, variant: 'tiny' })}${button('📮 Reserve', 'viceRegalDuties.reserve', { arg: b.id, variant: 'tiny', hint: live ? 'A live power in this day' : 'Dead by convention' })}${button('🚫 Refuse', 'viceRegalDuties.refuse', { arg: b.id, variant: 'tiny danger', hint: live ? 'Rare' : 'A constitutional crisis' })}</div></li>`).join('')}</ul>
    ${bills.length > 1 ? `<div class="action-grid">${button('✍️ Assent to all', 'viceRegalDuties.assent', { variant: 'small primary' })}</div>` : ''}
    <p class="fine">${live ? 'Reserving or refusing assent is still a power of the day here, if rarely used.' : 'By convention you assent on your ministers\' advice: reserving or refusing is against it, and can end with your recall.'} Bills left here get assent at year end.</p>` : '<p class="fine">No bills await Royal Assent. When both houses pass one, it comes to your desk.</p>';
  const duties = dutiesNow(state, post).map(([id, d]) => button(d.label(post, y), 'viceRegalDuties.duty', { arg: id, hint: yearlyCount(state, `viceRegalDuties.${id}`) ? 'Done this year' : d.hint, disabled: Boolean(yearlyCount(state, `viceRegalDuties.${id}`)) })).join('');
  const pats = state.politics.office.vr?.patronages ?? [];
  return card(`${esc(post.house(y))}`, `${desk}
    ${disclosure('viceRegal.duties', '🗓️ The year\'s duties', `<div class="action-grid">${duties}</div>${pats.length ? `<p class="fine">Patron of ${esc(pats.join(', '))}.</p>` : ''}<p class="fine">Lavish hospitality and travel run up expenses that the auditor may ask about.</p>`, { open: !bills.length })}`, { icon: '👑', accent: 'yellow' });
}
