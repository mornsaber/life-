/** The village around you (farm/VillageLife.js): who's who, the year's turning, the land and the light. Folded; rural places only. */
import { esc, card, kv } from '../Components.js';
import { inVillage, notables, villageYear, landHere, POWER } from '../../modules/farm/VillageLife.js';
import { yearNow } from '../../modules/world/Eras.js';

export function villageCard(state) {
  if (!inVillage(state) || state.character.age < 6) return '';
  const y = yearNow(state);
  const v = state.village;
  const c = state.character.countryId ?? 'US';
  const who = notables(state, y);
  const year = villageYear(state, y);
  const land = landHere(state, y);
  const from = (POWER[c] ?? [1950])[0];
  const power = v?.power ? (y - v.power < 40 ? `On the mains since ${v.power}` : null) : y < from ? 'None: oil lamps and candles' : 'Not yet: oil lamps, and the poles are coming';
  const rows = [
    who ? ['Who\'s who', esc(who)] : null,
    land ? ['The land', esc(land)] : null,
    year ? ['The year', esc(year)] : null,
    power ? ['Electricity', esc(power)] : null,
    v?.union ? ['Union', 'National Agricultural Labourers\' Union'] : null,
    v?.moshav ? ['Moshav', `A farm on the moshav since ${v.moshav}`] : null,
  ].filter(Boolean);
  if (!rows.length) return '';
  return card('The Village', kv(rows), { icon: '🏘️', open: false });
}
