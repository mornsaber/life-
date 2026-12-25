/**
 * Getting around in your day: the models of the cars you own, the rules of the road in force, the
 * city's metro, and what a journey to work was like. Folded; shown from age 14.
 */
import { esc, card, kv } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { VEHICLE_TYPES } from '../../modules/vehicles/Vehicles.js';
import { modelOf } from '../../modules/vehicles/RoadsOfTheDay.js';
import { roadLawsNow, motorwayHere, SEATBELT_FROM, DRINK_LIMIT_FROM } from '../../modules/vehicles/CarModels.js';
import { metroHere, commuteThen } from '../../modules/transit/TransitHistory.js';

export function gettingAroundCard(state) {
  if (!state.character || state.character.age < 14) return '';
  const y = yearNow(state);
  const c = state.character.countryId ?? 'US';
  const cars = (state.vehicles?.owned ?? []).map((v) => [v, modelOf(v)]).filter(([, m]) => m);
  const laws = roadLawsNow(state);
  const mw = motorwayHere(state);
  const metro = metroHere(state);
  const rows = [
    ['Getting to work', esc(commuteThen(state))],
    metro ? ['The city\'s metro', metro.open ? `Open since ${metro.year}` : 'Not built yet'] : null,
    y >= 1905 && mw ? ['Motorways', laws.motorway ? `Since ${mw[0]}` : 'None yet'] : null,
    y >= 1950 && SEATBELT_FROM[c] ? ['Seat belts', laws.seatbelt ? `Compulsory since ${SEATBELT_FROM[c]}` : 'Not compulsory'] : null,
    y >= 1920 && DRINK_LIMIT_FROM[c] ? ['Drink-driving limit', laws.drink ? `Since ${DRINK_LIMIT_FROM[c]}` : 'No legal limit yet'] : null,
  ];
  const carList = cars.length ? `<ul class="history">${cars.map(([v, m]) => `<li>${VEHICLE_TYPES[v.typeId]?.icon ?? '🚗'} <b>${esc(m.name)}</b>${m.note ? ` <small>${esc(m.note)}</small>` : ''}</li>`).join('')}</ul>` : '';
  return card('Getting Around', `${carList}${kv(rows)}`, { icon: '🛣️', open: false, summary: cars.length ? esc(cars[0][1].name) : '' });
}
