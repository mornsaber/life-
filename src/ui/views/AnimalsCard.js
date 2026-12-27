/**
 * Horses and other animals (life/animals/AnimalPursuits.js), on the Activities tab (Hobbies):
 * your racehorses, the hunt, the show, the pigeon loft, and the bullring or cockpit where they
 * are held. Folded; shows only what's open here and now.
 */
import { esc, button, card, money } from '../Components.js';
import { TIERS, stringOf, disciplinesHere, ownsHorse } from '../../modules/life/animals/AnimalPursuits.js';
import { salesRing, coloursBody, syndicatesHere, huntHere, showHere, pigeonsHere, cockfightHere, bullfightHere, ponyClubFrom, olympicNote, bigRacesHere } from '../../modules/life/animals/AnimalData.js';
import { yearNow } from '../../modules/world/Eras.js';

const KIND = { flat: 'the flat', jumps: 'the jumps', harness: 'harness racing' };

export function animalsCard(state) {
  const age = state.character.age;
  if (age < 8) return '';
  const y = yearNow(state);
  const adult = age >= (y < 1970 ? 21 : 18);
  const parts = [];
  // The turf.
  const kinds = disciplinesHere(state);
  const string = stringOf(state);
  if (kinds.length && (adult || string.length)) {
    const bought = Boolean(state.yearly['animals.buy']);
    const buys = adult ? kinds.flatMap((k) => Object.entries(TIERS).filter(([t]) => k === 'flat' || t !== 'top').map(([t, x]) => button(`🐎 ${x.label}${kinds.length > 1 ? ` (${KIND[k]})` : ''}`, 'animalPursuits.buyHorse', { arg: `${t}:${k}`, variant: 'small', disabled: bought, hint: bought ? 'One trip to the sales a year' : `About ${money(x.price * (k === 'harness' ? 0.4 : 1))} in today's money` }))).join('') : '';
    const share = adult && syndicatesHere(state) && kinds.includes('flat') ? button('🤝 A share in a syndicate', 'animalPursuits.buyShare', { variant: 'small', disabled: Boolean(state.yearly['animals.share']), hint: 'A tenth of the horse, the fees and the prizes' }) : '';
    const list = string.map((h) => `<li>🐎 <b>${esc(h.name)}</b>, ${h.age}-year-old ${h.sex}${h.share < 1 ? ' (a tenth share)' : ''} · ${h.wins} win${h.wins === 1 ? '' : 's'}${h.big.length ? ` · won ${esc(h.big.join(', '))}` : ''} ${button('Sell', 'animalPursuits.sellHorse', { arg: h.id, variant: 'small', hint: `Worth about ${money(h.value)}` })}</li>`).join('');
    const races = bigRacesHere(state).map((r) => `${esc(r.name)} (${r.from})`).join(', ');
    parts.push(`<p class="muted">Yearlings at ${esc(salesRing(state))}; colours registered with ${esc(coloursBody(state))}. Training fees every year, win or lose.${races ? ` The big races: ${races}.` : ''}</p>
      ${list ? `<ul class="plain">${list}</ul>` : ''}${state.turf?.colours ? `<p class="fine">🎽 Your colours: ${esc(state.turf.colours)}.</p>` : ''}
      <div class="action-grid">${buys}${share}</div>`);
  }
  // Riding, the hunt, the show, the loft, the ring.
  const acts = [];
  const h = huntHere(state);
  if (h) acts.push(button(h.trail ? '🎺 A day with the trail hunt' : '🎺 Ride to hounds', 'animalPursuits.hunt', { variant: 'small', disabled: Boolean(state.yearly['animals.hunt']), hint: h.trail ? `Live quarry banned (${h.law})` : ownsHorse(state) ? `After ${h.quarry}` : 'On a hired horse' }));
  const s = showHere(state);
  if (s && age >= 10) acts.push(button(`🏅 Enter ${s.name}`, 'animalPursuits.show', { variant: 'small', disabled: Boolean(state.yearly['animals.show']), hint: 'Farm stock, a horse or a dog' }));
  const p = pigeonsHere(state);
  if (state.loft || (p && !p.occupied && age >= 10)) acts.push(button(state.loft ? '🕊️ Give up the pigeons' : '🕊️ Keep racing pigeons', 'animalPursuits.pigeons', { variant: 'small', hint: state.loft ? `${state.loft.birds} birds in the loft` : p.name }));
  if (age >= 16) {
    const b = bullfightHere(state);
    if (b) acts.push(button(b.bloodless ? '🐂 The tourada' : '🐂 The bullfight', 'animalPursuits.bullfight', { variant: 'small', disabled: Boolean(state.yearly['animals.bull']), hint: b.name }));
    const c = cockfightHere(state);
    if (c) acts.push(button('🐓 The cockpit', 'animalPursuits.cockfight', { variant: 'small', disabled: Boolean(state.yearly['animals.cock']), hint: c.illegal ? 'Illegal here: raids happen' : c.name }));
  }
  if (acts.length) parts.push(`<div class="action-grid">${acts.join('')}</div>`);
  if (!parts.length) return '';
  const pony = ponyClubFrom(state);
  const notes = [ownsHorse(state) ? olympicNote(state) : '', pony && age < 18 && y >= pony ? 'The Pony Club takes riders up to their late teens: rallies, camps and badges.' : ''].filter(Boolean);
  return card('Horses and Animals', `${parts.join('')}${notes.length ? `<p class="fine">${notes.map(esc).join(' ')}</p>` : ''}`, { icon: '🐎', open: false });
}
