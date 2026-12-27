/**
 * Activities: "Reading" (life/reading/*): who can read here, how people read now, the decade's
 * big books, a few books to pick from (one tap each), and the library you may or may not join.
 * Folded by default.
 */
import { card, button, esc } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { canRead, picks, banOf, onIndex, bestsellers, readingDay, READS_A_YEAR } from '../../modules/life/reading/Reading.js';
import { literacyRate, blackLiteracyUS, libraryHere } from '../../modules/life/reading/Libraries.js';

export function readingCard(state) {
  if (state.character.age < 6) return '';
  const y = yearNow(state);
  const r = state.reading ?? {};
  const lit = literacyRate(state);
  const black = blackLiteracyUS(state);
  const head = state.era && lit < 97 ? `<p class="fine">About ${Math.round(lit / 10)} in 10 adults here can read${black != null ? `; among Black Americans, about ${Math.round(black / 10)} in 10` : ''}.</p>` : '';
  if (!canRead(state)) return card('Reading', `${head}<p class="muted">You can't read. Evening classes on the School tab can teach you.</p>`, { icon: '📚', open: false });
  const done = (state.yearly['reading.read'] ?? 0) >= READS_A_YEAR;
  const books = picks(state).map((b) => {
    const ban = banOf(state, b);
    const tag = ban ? ' · banned here' : onIndex(state, b) ? ' · on the Index' : '';
    return button(`${ban ? '🤫' : '📖'} ${esc(b.title)}`, 'reading.read', { arg: b.id, variant: 'small', disabled: done, hint: done ? 'Read your fill this year' : `${b.author.startsWith('the ') ? b.author : `${b.author}, ${b.year}`}${tag}` });
  }).join('');
  const top = bestsellers(state).map((b) => `<i>${esc(b.title)}</i>`).join(', ');
  const lib = libraryHere(state);
  const mine = r.library;
  const libRow = !mine && lib.kind === 'none' ? `<p class="fine">📇 ${esc(lib.barred)}</p>` : mine
    ? `<p class="fine">📇 A member of ${esc(mine.name)} since ${mine.since}: books are free to borrow.</p><div class="toggle-row">${button('Let your ticket lapse', 'reading.leave', { variant: 'tiny' })}</div>`
    : `<div class="toggle-row">${button(`📇 Join ${esc(lib.name)}`, 'reading.join', { variant: 'small', disabled: Boolean(lib.barred) || state.character.age < 8, hint: lib.barred ?? (lib.fee ? 'A yearly subscription' : 'Free') })}</div>`;
  const last = (r.log ?? []).slice(-3).reverse().map((x) => `<li>${x.year}: ${esc(x.title)}</li>`).join('');
  const body = `${head}<p class="muted">${esc(readingDay(state))}</p>${top ? `<p class="fine">Everyone is talking about ${top}.</p>` : ''}
    <div class="action-grid">${books}</div>${libRow}${last ? `<ul class="history">${last}</ul>` : ''}`;
  return card('Reading', body, { icon: '📚', open: false, summary: mine ? esc(mine.name) : `${y}` });
}
