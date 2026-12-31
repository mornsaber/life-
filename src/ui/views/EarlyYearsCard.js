/**
 * Your early years (People tab, folded): the rite, how you were fed, who minded you, the jabs,
 * the toy and the book, and the earliest memory you kept (modules/people/EarlyYears.js).
 */
import { esc, card, kv } from '../Components.js';
import { TEMPERAMENTS } from '../../modules/people/EarlyYears.js';
import { DISEASES } from '../../modules/health/PeriodHealth.js';

export function earlyYearsCard(state) {
  const e = state.earlyYears;
  if (!e?.temperament) return '';
  const f = e.facts ?? {};
  const age = state.character.age;
  // After childhood, only the memory is worth a card.
  if (age > 12 && !e.memory) return '';
  const jabs = Object.entries(state.periodHealth?.vaccinated ?? {}).filter(([, a]) => a != null && a <= 5).map(([id]) => DISEASES[id]?.name.replace(/ \(.*\)$/, '')).filter(Boolean);
  const rows = age > 12 ? [['Earliest memory', esc(e.memory.text)]] : [
    ['As a baby', esc(TEMPERAMENTS[e.temperament]?.label ?? '')],
    f.rite ? ['Welcomed with', esc(f.rite)] : null,
    f.fed ? ['Fed', esc(f.fed)] : null,
    f.minder ? ['Minded by', esc(f.minder)] : null,
    f.preschool ? ['Before school', esc(f.preschool)] : null,
    jabs.length ? ['Vaccinated against', esc(jabs.join(', '))] : null,
    f.toy ? ['First toy', esc(f.toy)] : null,
    f.story ? ['Read to you', esc(f.story)] : null,
    e.memory ? ['Earliest memory', esc(e.memory.text)] : null,
  ];
  return card('Your Early Years', kv(rows.filter(Boolean)), { icon: '🍼', open: false });
}
