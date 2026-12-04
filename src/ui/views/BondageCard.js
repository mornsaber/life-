/**
 * The home card for a life in or out of slavery (world/Bondage.js): where you are held and at what
 * work, who has been sold away, whether you can read, what you've hidden away; and, once free,
 * how freedom came.
 */
import { esc, card, button, kv, money } from '../Components.js';
import { isEnslaved, freedomYear } from '../../modules/world/Bondage.js';
import { COUNTRIES } from '../../modules/world/Countries.js';

const WORK = { field: '🌾 Field hand', house: '🏠 House servant', skilled: '🔨 Skilled trade (hired out)' };
const HOW = { abolition: 'by the law of abolition', 'self-purchase': 'by buying your own freedom', escape: 'by escaping', 'the Union army': 'by reaching the Union army and enlisting', 'the Union lines': 'by reaching the Union lines', 'old age': 'by the law freeing the old' };

export function bondageCard(state) {
  const b = state.bondage;
  if (!b) return '';
  const sold = (state.people?.list ?? []).filter((p) => p.soldAway);
  const soldRow = sold.length ? ['Sold away', esc(sold.map((p) => `${p.firstName} (${p.soldAway})`).join(', '))] : null;
  if (isEnslaved(state)) {
    const where = (state.character.countryId ?? 'US') === 'US' ? 'the American South' : COUNTRIES[state.character.countryId]?.name ?? '';
    const fy = freedomYear(state);
    return card('In Bondage', `<p>You were born enslaved in ${esc(where)}. The law counts you as property: you cannot go to school, earn a wage, own anything, marry in law, or leave.</p>
      ${kv([
        ['Work', state.character.age < 6 ? 'Too young to be worked, for now' : WORK[b.work] ?? (state.character.age < 12 ? '🧺 A child\'s work' : WORK.field)],
        ['Letters', state.schooling?.literate ? '📖 You can read (in secret)' : 'You were never allowed to learn to read'],
        b.savings ? ['Hidden away', `${money(b.savings)} from hiring out`] : null,
        soldRow,
      ].filter(Boolean))}
      <div class="row-end">${button('🫂 Time with your family', 'bondage.family', { variant: 'small' })}</div>
      <p class="fine muted">Freedom came, in history, in ${fy ?? '—'}. The choices you have come to you each year: endure, resist, worship in secret, learn, save, or run.</p>`, { icon: '⛓️', accent: 'red' });
  }
  if (b.freedYear) {
    return card('Free', `<p>Born enslaved, you have been free since ${b.freedYear}, ${HOW[b.how] ?? ''}.${b.status === 'fugitive' ? ' The law still calls you a runaway.' : ''}${b.usct ? ` You served in the United States Colored Troops from ${b.usct}.` : ''}</p>${soldRow ? kv([soldRow]) : ''}`, { icon: '🕊️', accent: 'green' });
  }
  return '';
}
