/**
 * Roads of the day: the car you bought was a real one of its time and place (vehicles/CarModels.js),
 * and the rules of the road arrive in their year: the first motorway, compulsory seat belts, a legal
 * limit for drink. Told once each, to adults who drive or ride in the family car.
 *
 * state.roads = { seen: { [key]: year } }   vehicle.model = model id (set the year it's bought)
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { VEHICLE_TYPES } from './Vehicles.js';
import { carInTheFamily } from './DrivingOfTheDay.js';
import { carModelFor, modelById, KIND_OF, SEATBELT_FROM, DRINK_LIMIT_FROM, MOTORWAY_FROM, LAW_TEXT } from './CarModels.js';

const sideRng = (state) => new Random(((state.world?.seed ?? 1) * 52711 + state.character.age * 733 + 0x60d) >>> 0);
const cc = (state) => state.character?.countryId ?? 'US';

/** The model of an owned vehicle, if it has one. */
export const modelOf = (v) => (v?.model ? modelById(v.model) : null);

export const RoadsOfTheDayModule = {
  id: 'roadsOfTheDay',
  order: 46.2,

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.vehicles) return;
    const rng = sideRng(state);
    const roads = (state.roads ??= { seen: {} });
    const y = yearNow(state);
    const c = cc(state);

    // The car you bought: which one it really was.
    for (const v of state.vehicles.owned ?? []) {
      if (v.model !== undefined || !KIND_OF[v.typeId]) continue;
      const m = carModelFor(state, v.typeId, (list) => list[rng.int(0, Math.min(list.length, 2) - 1)]);
      v.model = m?.id ?? null;
      if (!m) continue;
      const t = VEHICLE_TYPES[v.typeId];
      ctx.log(`Your ${t.name.toLowerCase().replace(/^new |^used /, '')} is a ${m.name}${v.age > 1 || t.used ? ', bought second-hand' : ''}.${m.cost && !t.used ? ` New, one cost ${m.cost}.` : ''}${m.note ? ` ${m.note}` : ''}`, t.icon, 'info');
    }

    // The rules of the road, in their year.
    const adult = state.character.age >= 17;
    const motoring = (state.vehicles.owned ?? []).some((v) => ['car', 'bike'].includes(VEHICLE_TYPES[v.typeId]?.category)) || carInTheFamily(state);
    if (!adult || !motoring) return;
    const once = (key, text, icon) => {
      if (roads.seen[key]) return;
      roads.seen[key] = y;
      ctx.log(text, icon, 'info');
    };
    if (MOTORWAY_FROM[c]?.[0] === y) once('motorway', `The first motorway here opens: ${MOTORWAY_FROM[c][1]}.`, '🛣️');
    if (SEATBELT_FROM[c] === y) once('seatbelt', LAW_TEXT.seatbelt(c), '🔒');
    if (DRINK_LIMIT_FROM[c] === y) once('drink', LAW_TEXT.drink(c), '🍺');
  },
};
