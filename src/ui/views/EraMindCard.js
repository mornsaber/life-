/**
 * Conditions tab: "Mind and Habit in <year>" — what a doctor could offer for the mind and for an
 * addiction this year, and what the law said (health/Psychiatry.js, health/AddictionEras.js).
 * Shown only in a historical life, and only the lines that touch you.
 */
import { card, esc } from '../Components.js';
import { yearNow, PRESENT } from '../../modules/world/Eras.js';
import { THERAPIES, MEDS, ofDay } from '../../modules/health/MentalHealth.js';
import { attemptCriminal, homosexualityADisorder, sameSexAttracted } from '../../modules/health/Psychiatry.js';
import { overTheCounter, opiumSmokingHere, methadoneHere, buprenorphineHere, aaHere } from '../../modules/health/AddictionEras.js';

export function eraMindCard(state) {
  const y = yearNow(state);
  if (!state.era || y >= PRESENT || !state.health || state.character.age < 14) return '';
  const active = state.health.conditions.filter((c) => c.diagnosed && !c.remission);
  const mind = active.some((c) => ['depression', 'anxiety', 'ptsd'].includes(c.id));
  const hooked = active.filter((c) => ['alcohol', 'opioids', 'stimulants'].includes(c.id)).map((c) => c.id);
  const care = [...Object.values(THERAPIES), ...Object.values(MEDS)].filter((x) => ofDay(state, x)).map((x) => x.name.split(' (')[0]);
  const lines = [
    mind ? (care.length ? `For the mind, a doctor can offer: ${care.join(', ')}.` : 'There is no talking cure and no pill for the mind yet: rest, tonics, the family, or the asylum.') : '',
    mind && attemptCriminal(state) ? 'Attempted suicide is a crime here.' : '',
    sameSexAttracted(state) && homosexualityADisorder(state) ? `The medical books call being gay a mental illness (${(state.character.countryId ?? 'US') === 'US' ? 'the American DSM, until 1973' : 'the WHO\'s classification, until 1990'}).` : '',
    overTheCounter(state) ? 'Opium, morphine and cocaine are sold over the chemist\'s counter.' : '',
    opiumSmokingHere(state) ? 'Opium is smoked openly here.' : '',
    hooked.includes('opioids') ? (buprenorphineHere(state) ? 'Methadone and buprenorphine treatment are available.' : methadoneHere(state) ? 'Methadone maintenance is available.' : 'There is no substitute treatment for opiate addiction yet.') : '',
    hooked.includes('alcohol') ? (aaHere(state) ? 'Alcoholics Anonymous meets near you.' : 'There is no AA yet: the pledge, the "cure", or your own will.') : '',
  ].filter(Boolean);
  if (!lines.length) return '';
  return card(`Mind and Habit in ${y}`, `<p class="fine">${esc(lines.join(' '))}</p>`, { icon: '🕰️', open: false });
}
