/**
 * Money tab: "Borrowing": the loans you carry, and the ways to borrow that exist here and now,
 * each with its real cost (life/Borrowing.js).
 */
import { esc, card, chip, money, button, disclosure } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { lendersHere, aprText, totalCost, creditUnionHere, circleHere, weeklyPawnHere } from '../../modules/life/Borrowing.js';

export function borrowingCard(state) {
  if (state.character.age < 14) return '';
  const b = state.borrowing ?? { loans: [] };
  const options = lendersHere(state);
  const cu = creditUnionHere(state);
  const circle = circleHere(state);
  if (!b.loans.length && !options.length && !b.circle) return '';
  const cash = state.finances.cash;
  const rows = b.loans.map((l) => `<li class="fund-row"><span>${l.icon} <b>${esc(l.name)}</b> <small>${money(l.owed)} owed · ${l.kind === 'pawn' ? `redeem by age ${l.due}` : `due at age ${l.due}`}${l.missed ? ` · ${l.missed} missed` : ''}</small></span>${button(l.kind === 'pawn' ? 'Redeem' : 'Pay off', 'borrowing.repay', { arg: l.id, variant: 'tiny', disabled: cash < l.owed, hint: money(l.owed) })}</li>`).join('');
  const c = b.circle;
  const circleRow = c ? `<p>🫙 ${esc(c.name)}: year ${c.year} of ${c.members} · ${c.got ? 'you\'ve had your pot' : `your pot comes in year ${c.turn}`} · ${money(c.share)} a year in.</p>` : '';
  const offers = options.map((o) => button(`${o.icon} ${o.name}`, 'borrowing.take', {
    arg: o.id, variant: o.kind === 'shark' || o.kind === 'payday' ? 'tiny danger' : 'tiny', disabled: !o.ok,
    hint: o.ok ? `${money(o.amount)} · ${o.apr ? aprText(state, o.apr, o.how) : esc(o.how)} · ${money(totalCost(o))} to pay back on top` : o.why,
  })).join('');
  const joins = [
    cu && b.cu == null ? button(`🤝 Join ${cu.name}`, 'borrowing.join', { variant: 'tiny', hint: 'A small share now; borrow at a fair rate after a year' }) : '',
    circle && !b.circle ? button(`🫙 Join ${circle.name}`, 'borrowing.circle', { variant: 'tiny', hint: 'Pay in every week; take the whole pot once, interest-free' }) : '',
    weeklyPawnHere(state) ? button(b.weekly ? '🏷️ Stop the Monday pawn' : '🏷️ Pawn the Sunday suit every Monday', 'borrowing.weekly', { variant: b.weekly ? 'tiny on' : 'tiny', hint: 'In on Monday, out on Saturday when the wages come' }) : '',
  ].join('');
  const owed = b.loans.reduce((s, l) => s + l.owed, 0);
  return card('Borrowing', `
    ${rows ? `<ul class="history">${rows}</ul>` : '<p class="muted">You owe no lender anything.</p>'}
    ${circleRow}
    ${b.cu != null && cu ? `<p>${chip(`🤝 Member of ${cu.name} since age ${b.cu}`, 'good')}</p>` : ''}
    ${joins ? `<div class="toggle-row">${joins}</div>` : ''}
    ${options.length ? disclosure('borrowing.ways', `🪙 Ways to borrow in ${yearNow(state)}`, `<div class="toggle-row">${offers}</div><p class="fine">Pawn tickets are never a debt: miss the date and the shop sells the pledge. Everyone else wants their money, and what they do when you can't pay depends on who they are.</p>`, { count: options.filter((o) => o.ok).length }) : ''}`, { icon: '🪙', summary: owed ? `${money(owed)} owed` : '', accent: b.loans.some((l) => l.missed) ? 'red' : '' });
}
