/** The plate and the wardrobe of the day (modules/life/FoodOfTheDay.js, DressOfTheDay.js). Folded cards on the Money tab. */
import { card, kv, button, esc, money } from '../Components.js';
import { plateNow, rationLine, treatsNow, treatCost } from '../../modules/life/FoodOfTheDay.js';
import { dressNow, garmentsNow, smartness, smartWord } from '../../modules/life/DressOfTheDay.js';
import { shoppingCard } from './ShoppingCard.js';
import { civilianSvg, figuresOn } from '../Civilian.js';

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

function plateCard(state) {
  const r = rationLine(state);
  const treats = treatsNow(state);
  const body = `${kv([
    ['🍽️ Everyday food', esc(plateNow(state))],
    r ? ['📕 Rationing', `${esc(cap(r.name))}`] : null,
  ])}${r ? `<p class="fine">${esc(r.text)}</p>` : ''}${treats.length ? `<div class="action-grid">${treats.map((t) => button(`${t.icon} ${t.label}`, 'foodDay.eat', { arg: t.id, variant: 'small', disabled: Boolean(state.yearly[`food.${t.id}`]), hint: state.yearly[`food.${t.id}`] ? 'Done this year' : money(treatCost(state, t)) })).join('')}</div>` : ''}`;
  return card('Food of the Day', body, { icon: '🥘', open: false, summary: r ? 'On the ration' : '' });
}

function wardrobeCard(state) {
  if (state.character.age < 12) return '';
  const d = dressNow(state);
  const n = smartness(state);
  const items = garmentsNow(state);
  let fig = '';
  try { fig = figuresOn() && !state.legal?.incarceration ? `<div class="wardrobe-figure">${civilianSvg(state, { small: true })}</div>` : ''; } catch { fig = ''; }
  const body = `${fig}${kv([
    ['👕 You wear', esc(cap(d.everyday))],
    d.hat ? ['🎩 Outdoors', `${esc(cap(d.hat))}: everyone wears a hat`] : null,
    d.fashion ? ['✨ In fashion', esc(cap(d.fashion))] : null,
    ['🪞 How you look', `${smartWord(n)} (${n})`],
  ])}<div class="action-grid">${items.map((g) => button(`${g.icon} ${g.name}`, 'dressDay.buy', { arg: g.id, variant: 'small', disabled: Boolean(state.yearly[`dress.${g.id}`]), hint: state.yearly[`dress.${g.id}`] ? 'Bought this year' : money(g.price) })).join('')}</div>`;
  return card('Clothes of the Day', body, { icon: '👗', open: false, summary: smartWord(n) });
}

export const foodDressCards = (state) => `${plateCard(state)}${wardrobeCard(state)}${shoppingCard(state)}`;
