/**
 * Long service in a volunteer service, honoured as each country honours it:
 *   Britain    the Special Constabulary Long Service Medal (nine years, from 1919); the Fire Brigade
 *              Long Service and Good Conduct Medal (twenty years, from 1954, retained crews too)
 *   Germany    the fire brigades' Feuerwehr-Ehrenzeichen in silver (25 years) and gold (40)
 *   France     the Médaille d'honneur des sapeurs-pompiers: bronze 10 years, silver 20, gold 25
 *   Australia  the National Medal (fifteen years, from 1975), for every emergency service
 *   elsewhere  the service's own long-service badge at 10 and 25 years
 */
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';

const cc = (state) => state.character?.countryId ?? 'US';
/** [service ids (or '*'), years, id, name, from, ribbon] by country. */
const AWARDS = {
  GB: [
    [['police'], 9, 'scLsm', 'Special Constabulary Long Service Medal', 1919, [['#1d2b4f', 2], ['#c0242f', 1], ['#1d2b4f', 2]]],
    [['fire'], 20, 'fbLsgc', 'Fire Brigade Long Service and Good Conduct Medal', 1954, [['#c0242f', 2], ['#e8c21a', 1], ['#c0242f', 2]]],
  ],
  DE: [
    [['fire'], 25, 'fwSilver', 'Feuerwehr-Ehrenzeichen in Silber', 1936, [['#c0242f', 2], ['#f4f4f4', 1], ['#c0242f', 2]]],
    [['fire'], 40, 'fwGold', 'Feuerwehr-Ehrenzeichen in Gold', 1936, [['#c0242f', 2], ['#d4a017', 1], ['#c0242f', 2]]],
  ],
  FR: [
    [['fire'], 10, 'spBronze', "Médaille d'honneur des sapeurs-pompiers (bronze)", 1900, [['#c0242f', 1], ['#1d2b4f', 2], ['#c0242f', 1]]],
    [['fire'], 20, 'spSilver', "Médaille d'honneur des sapeurs-pompiers (argent)", 1900, [['#c0242f', 1], ['#1d2b4f', 2], ['#c0242f', 1]]],
    [['fire'], 25, 'spGold', "Médaille d'honneur des sapeurs-pompiers (vermeil)", 1900, [['#c0242f', 1], ['#1d2b4f', 2], ['#c0242f', 1]]],
  ],
  AU: [[['*'], 15, 'nationalMedal', 'National Medal', 1975, [['#d4a017', 1], ['#1d2b4f', 1], ['#d4a017', 1], ['#1d2b4f', 1], ['#d4a017', 1]]]],
};
const generic = (svcName) => [[['*'], 10, 'vol10', `${svcName}: ten-year service badge`, 1900, [['#2f6b3a', 3]]], [['*'], 25, 'vol25', `${svcName}: twenty-five-year service badge`, 1900, [['#d4a017', 3]]]];

export const VolunteerHonoursModule = {
  id: 'volunteerHonours',
  order: 31.2,
  onAgeUp(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    for (const [svcId, m] of Object.entries(state.emergency ?? {})) {
      if (!m || typeof m !== 'object' || m.years == null || svcId === 'history') continue;
      const list = AWARDS[cc(state)] ?? generic('Volunteer service');
      for (const [svcs, years, id, name, from, ribbon] of list) {
        if (!(svcs.includes('*') || svcs.includes(svcId)) || m.years < years || y < from) continue;
        const key = `${id}:${svcId}`;
        if (state.honors.some((h) => h.volunteerKey === key || (h.id === id && !svcs.includes('*')))) continue;
        addHonor(state, { id, volunteerKey: key, name, source: 'civil', icon: '🎗️', prestige: 6, precedence: 60, ribbon, citation: `For ${years} years of volunteer service.` });
        ctx.log(`For ${years} years as a volunteer: the ${name}.`, '🎗️', 'honor');
      }
    }
  },
};
