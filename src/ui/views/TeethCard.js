/**
 * Health tab (Lifestyle): your teeth — how many are your own, the decay, how you brush, the water,
 * and a once-a-year visit to the dentist of the day (health/Teeth.js).
 */
import { esc, button, card, chip, kv } from '../Components.js';
import { yearlyCount } from '../../core/State.js';
import { teethOf, ownTeeth, decayLabel, brushesDaily, brushKit, waterFluoride, saltFluoride, dentistHere, anaesthetic, rationedSweets } from '../../modules/health/Teeth.js';

export function teethCard(state) {
  if (!state.health || state.character.age < 4) return '';
  const t = teethOf(state);
  const daily = brushesDaily(state);
  const water = waterFluoride(state);
  const tone = t.decay >= 50 ? 'bad' : t.decay >= 25 ? 'warn' : 'good';
  const mouth = t.dentures === 'full' ? 'Full dentures' : `${ownTeeth(t)} of 32 your own${t.dentures === 'partial' ? ', and a plate' : ''}${t.implants ? `, ${t.implants} implants` : ''}`;
  const rows = [
    ['Teeth', mouth],
    ...(t.dentures === 'full' ? [] : [['Decay', `${chip(decayLabel(t.decay), tone)}${t.fillings ? ` · ${t.fillings} fillings` : ''}`]]),
    ['Brushing', daily ? `Daily, with ${esc(brushKit(state))}` : 'Hardly ever'],
    ['Water', water >= 0.05 ? `About ${Math.round(water * 100)}% of people here drink fluoridated water` : saltFluoride(state) ? 'Not fluoridated; fluoride is in the table salt' : 'Not fluoridated'],
    ...(t.braces && !t.braces.done ? [['Braces', 'On']] : []),
    ...(t.lastVisit != null ? [['Last visit', `age ${t.lastVisit}`]] : []),
  ];
  const been = Boolean(yearlyCount(state, 'teeth.visit'));
  return card('Teeth', `${kv(rows)}
    <div class="toggle-row">${button(dentistHere(state) ? '🦷 See the dentist' : '🦷 See the tooth-drawer', 'teeth.visit', { variant: 'small', disabled: been, hint: been ? 'Once a year' : 'Choose what to have done' })}${t.dentures === 'full' ? '' : button(daily ? '🪥 Stop brushing' : '🪥 Brush every day', 'teeth.brush', { arg: daily ? 'rarely' : 'daily', variant: 'tiny' })}</div>
    ${rationedSweets(state) ? '<p class="fine">Sweets are on the ration: children\'s teeth have never been better.</p>' : ''}
    <p class="fine">For pain the dentist has ${esc(anaesthetic(state).name)}.</p>`, { icon: '🦷', open: false, summary: t.dentures === 'full' ? 'Dentures' : `${ownTeeth(t)}/32 · ${decayLabel(t.decay)}` });
}
