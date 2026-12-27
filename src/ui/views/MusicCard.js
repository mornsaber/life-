/**
 * Your music, on the Activities tab (Going Out): favourite genres of the day, the year's records,
 * and the real shows on in your country this year (life/music/MusicFandom.js). Folded to one line.
 */
import { esc, button, card, money } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { todayScale } from '../../modules/economy/EraEconomy.js';
import { GENRES, genresNow, genreLabel, formatNow, piracyOpen, piracyName, streamingOpen, streamingName, SHOWS, showsNow, showName, showPrice, showBig, toutWord } from '../../modules/life/music/MusicData.js';
import { musicOf, bansOnFavs, showCost, canValue, MAX_FAVS } from '../../modules/life/music/MusicFandom.js';

export function musicCard(state) {
  if (state.character.age < 10) return '';
  const y = yearNow(state);
  const m = musicOf(state);
  const favs = (m?.favs ?? []).map((f) => f.id);
  const $ = (n) => money(Math.round(n * todayScale(state)));
  const parts = [];
  // Favourites, and the rest of what's open now.
  const open = genresNow(state);
  parts.push(`<p class="muted">${favs.length ? `Your music: <b>${favs.map((id) => esc(genreLabel(state, id))).join(', ')}</b>.` : `Pick up to ${MAX_FAVS} kinds of music to love.`}</p>`);
  for (const [, ban] of bansOnFavs(state)) parts.push(`<p class="muted">🚫 ${esc(ban.text)}</p>`);
  parts.push(`<div class="action-grid">${open.concat(favs.filter((id) => !open.includes(id))).map((id) => button(`${GENRES[id].icon} ${esc(genreLabel(state, id))}`, 'music.pick', { arg: id, variant: favs.includes(id) ? 'small' : 'small ghost', hint: favs.includes(id) ? 'A favourite (tap to drop)' : '' })).join('')}</div>`);
  // Buying.
  const f = formatNow(state);
  const buys = [button(`${f.icon} Buy ${esc(f.label.toLowerCase())}`, 'music.buy', { variant: 'small', disabled: Boolean(state.yearly['music.buy']), hint: state.yearly['music.buy'] ? 'Done this year' : `About ${$(f.price)}` })];
  if (piracyOpen(state)) buys.push(button(`💾 Download free on ${piracyName(y)}`, 'music.pirate', { variant: 'small ghost', disabled: Boolean(state.yearly['music.pirate']), hint: 'Illegal' }));
  if (streamingOpen(state) || m?.stream) buys.push(button(m?.stream ? `🎧 Cancel ${esc(streamingName(state))}` : `🎧 Subscribe to ${esc(streamingName(state))}`, 'music.stream', { variant: 'small ghost', hint: m?.stream ? '' : `${$(130)} a year` }));
  if (canValue(state)) buys.push(button('💿 Have your records valued', 'music.value', { variant: 'small ghost', hint: `${m.vinyl} records` }));
  parts.push(`<div class="action-grid">${buys.join('')}</div>`);
  // The year's shows.
  const shows = state.character.age >= 13 ? showsNow(state) : [];
  if (shows.length) {
    const rows = shows.map(({ id, local }) => {
      const went = m?.gigs?.some((g) => g.id === id && g.year === y);
      const big = showBig(id, y);
      const tout = big && !SHOWS[id].free && !went ? button(`💸 From a ${toutWord(state)}`, 'music.tout', { arg: id, variant: 'tiny ghost' }) : '';
      return `<li class="region-row"><span><b>${esc(showName(state, id))}</b> <small>${local ? 'in your city' : 'a journey away'}${showPrice(id, y) === 0 ? ', free' : ''}${big ? ', sells out' : ''}</small></span>${went ? '<small>You went</small>' : `${button('🎟️ Go', 'music.gig', { arg: id, variant: 'tiny', hint: $(showCost(state, id, local)) })}${tout}`}</li>`;
    }).join('');
    parts.push(`<h4>On this year</h4><ul class="history">${rows}</ul>`);
  }
  const summary = `${favs.length ? esc(favs.map((id) => genreLabel(state, id)).join(', ')) : 'Pick your music'}${m?.records ? ` · ${m.records} in your collection` : ''}${shows.length ? ` · ${shows.length} show${shows.length === 1 ? '' : 's'}` : ''}`;
  return card('Your Music', parts.join(''), { icon: '🎵', open: false, summary });
}
