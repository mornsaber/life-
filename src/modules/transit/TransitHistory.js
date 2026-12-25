/**
 * Getting around, by era: the city's underground opening in its year, the jet age, the budget
 * airlines, and what a journey to work was like in the year being played.
 *
 *   Metros      London's Metropolitan Railway 1863 (steam, under the streets), Chicago's "L" 1892,
 *               Glasgow and Budapest 1896, Boston 1897, Paris 1900, Berlin 1902, New York 1904,
 *               Buenos Aires 1913, Tokyo 1927, Moscow 1935, on to Delhi 2002, Lagos 2023 and
 *               Riyadh 2024. Keyed by the game's city ids (life/Regions.js, world/Countries.js).
 *   The air     the Comet from London in 1952, then the Boeing 707 across the Atlantic in 1958;
 *               budget airlines: Southwest in Texas 1971, Ryanair 1985 and easyJet 1995, AirAsia
 *               2001, Air Deccan 2003.
 *   The commute walking to work until the horse tram and the railway; streetcar suburbs from the
 *               1890s; the car commute after 1950. (US Census: about 22 minutes each way in 1980,
 *               27 by 2019.)
 *
 * state.transitHistory = { seen: { [key]: year } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';

const cc = (state) => state.character?.countryId ?? 'US';
const sideRng = (state) => new Random(((state.world?.seed ?? 1) * 40433 + state.character.age * 947 + 0x7a1) >>> 0);

/** regionId → [year it opened to passengers, what it was]. */
export const METROS = {
  london: [1863, 'the Metropolitan Railway, the world\'s first underground railway: steam trains under the streets'],
  chicago: [1892, 'the "L", trains running on iron trestles above the streets'],
  glasgow: [1896, 'the Glasgow District Subway, cable-hauled under the city'],
  budapest: [1896, 'the Millennium Underground, the first on the Continent'],
  boston: [1897, 'the Tremont Street Subway, America\'s first, for streetcars under the Common'],
  paris: [1900, 'the Métropolitain, its entrances in Guimard\'s cast-iron curls'],
  berlin: [1902, 'the Hochbahn and U-Bahn'],
  athensgr: [1904, 'the Athens–Piraeus line, now running on electric power'],
  nyc: [1904, 'the subway: the IRT from City Hall to Harlem in fifteen minutes'],
  philadelphia: [1907, 'the Market Street subway'],
  hamburg: [1912, 'the Hochbahn ring'],
  buenosaires: [1913, 'the Subte, the first underground in Latin America'],
  madrid: [1919, 'the Metro, opened by King Alfonso XIII'],
  barcelona: [1924, 'the Metro'],
  tokyo: [1927, 'the Ginza line, the first underground in Asia'],
  osaka: [1933, 'the Midōsuji line'],
  moscow: [1935, 'the Metro, its stations built as palaces for the people'],
  stockholm: [1950, 'the Tunnelbana'],
  toronto: [1954, 'the Yonge subway, Canada\'s first'],
  rome: [1955, 'the Metropolitana'],
  stpetersburg: [1955, 'the Leningrad Metro'],
  lisbon: [1959, 'the Metro'],
  kyiv: [1960, 'the Metro'],
  milan: [1964, 'the Metropolitana\'s red line'],
  montreal: [1966, 'the Métro, on rubber tyres'],
  oslo: [1966, 'the T-bane'],
  tbilisi: [1966, 'the Metro'],
  baku: [1967, 'the Metro'],
  frankfurt: [1968, 'the U-Bahn'],
  rotterdam: [1968, 'the Metro, the first in the Netherlands'],
  cdmx: [1969, 'the Metro, its stations marked with pictograms'],
  beijing: [1969, 'the Subway (built for civil defence; open to the public from 1971)'],
  munich: [1971, 'the U-Bahn, in time for the Olympics'],
  sf: [1972, 'BART, under the Bay'],
  seoul: [1974, 'the Subway'],
  saopaulo: [1974, 'the Metrô'],
  prague: [1974, 'the Metro'],
  kharkiv: [1975, 'the Metro'],
  santiagocl: [1975, 'the Metro'],
  dc: [1976, 'Metrorail, its stations under coffered concrete vaults'],
  brussels: [1976, 'the Metro'],
  amsterdam: [1977, 'the Metro'],
  marseille: [1977, 'the Métro'],
  tashkent: [1977, 'the Metro'],
  vienna: [1978, 'the U-Bahn'],
  lyon: [1978, 'the Métro'],
  atlanta: [1979, 'MARTA'],
  hk_kowloon: [1979, 'the MTR'],
  hk_island: [1985, 'the MTR\'s Island line'],
  bucharest: [1979, 'the Metrou'],
  yerevan: [1981, 'the Metro'],
  helsinki: [1982, 'the Metro'],
  caracas: [1983, 'the Metro'],
  kolkata: [1984, 'the Metro, India\'s first'],
  minsk: [1984, 'the Metro'],
  manila: [1984, 'the LRT, on a viaduct over Taft Avenue'],
  miami: [1984, 'Metrorail'],
  novosibirsk: [1985, 'the Metro'],
  nizhny: [1985, 'the Metro'],
  cairo: [1987, 'the Metro, the first in Africa'],
  sgcentral: [1987, 'the MRT'],
  valenciaES: [1988, 'Metrovalencia'],
  istanbul: [1989, 'the light metro (the little Tünel funicular has run since 1875)'],
  yekaterinburg: [1991, 'the Metro'],
  shanghai: [1993, 'Metro Line 1'],
  warsaw: [1995, 'the Metro, fifty years after it was first begun'],
  medellin: [1995, 'the Metro'],
  bilbao: [1995, 'the Metro, its entrances Norman Foster\'s glass shells'],
  dnipro: [1995, 'the Metro'],
  taipei: [1996, 'the MRT'],
  kualalumpur: [1996, 'the LRT'],
  guangzhou: [1997, 'the Metro'],
  sofia: [1998, 'the Metro'],
  tehran: [1999, 'the Metro'],
  bangkok: [1999, 'the BTS Skytrain'],
  delhi: [2002, 'the Metro'],
  copenhagen: [2002, 'the driverless Metro'],
  porto: [2002, 'the Metro'],
  shenzhen: [2004, 'the Metro'],
  wuhan: [2004, 'the Metro'],
  kazan: [2005, 'the Metro'],
  dubai: [2009, 'the driverless Metro'],
  seville: [2009, 'the Metro'],
  santodomingo: [2009, 'the Metro'],
  chengdu: [2010, 'the Metro'],
  lima: [2011, 'the Metro'],
  algiers: [2011, 'the Metro'],
  bengaluru: [2011, 'Namma Metro'],
  mumbai: [2014, 'the Metro (on top of the suburban railway, running since 1853)'],
  malaga: [2014, 'the Metro'],
  chennai: [2015, 'the Metro'],
  doha: [2019, 'the Metro'],
  jakarta: [2019, 'the MRT'],
  sydney: [2019, 'the driverless Metro'],
  lagos: [2023, 'the Blue Line, decades after it was first planned'],
  telaviv: [2023, 'the Red Line light rail'],
  riyadh: [2024, 'the Metro'],
};

/** The jet age: the first jet airliner service from here. */
export const JET_FROM = { GB: 1952, FR: 1953, US: 1958, '*': 1960 };
/** Budget airlines, and the first in the country (or the market it joined). */
export const BUDGET_AIR = {
  US: [1971, 'Southwest Airlines, flying cheap between Dallas, Houston and San Antonio (airline deregulation followed in 1978)'],
  IE: [1985, 'Ryanair, flying Waterford to Gatwick (and no frills at all from 1990)'],
  GB: [1995, 'easyJet, flying Luton to Glasgow for the price of a pair of jeans'],
  AU: [2000, 'Virgin Blue'],
  MY: [2001, 'AirAsia: "Now everyone can fly"'],
  IN: [2003, 'Air Deccan, flying for a rupee in its promotions'],
  JP: [2012, 'Peach'],
};
for (const c of ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'PT', 'AT', 'DK', 'SE', 'FI', 'GR']) BUDGET_AIR[c] = [1997, 'the budget airlines, now that the European Union has opened its skies'];

/** What getting to work was like in the year being played, in a line. */
export function commuteThen(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (y < 1850) return 'Most people walk to work, or live above it; the stagecoach is for journeys, not for daily trips.';
  if (y < 1890) return 'Most walk. Clerks ride the horse omnibus or the horse tram; the railway brings a few from the first suburbs.';
  if (y < 1920) return 'The tram (running off an overhead wire, the horses retired) carries the city to work; new suburbs grow along its lines.';
  if (y < 1950) return c === 'US' ? 'The streetcar and the bus for most; the motor car for a growing share of Americans.' : 'Tram, bus, train or bicycle: only the well-off drive to work.';
  if (y < 1980) return c === 'US' ? 'The car commute from the suburbs: freeways, traffic reports, the drive-in.' : 'The bicycle and the bus give way to the car, the moped and the commuter train.';
  return c === 'US' ? 'About 22 minutes each way in 1980, nearer 27 by 2019: most drive alone.' : 'Half an hour each way is usual; in the big cities, the metro and the train.';
}

/** The local metro, if this city has one, and whether it's open yet. */
export function metroHere(state) {
  const m = METROS[state.character?.regionId];
  return m ? { year: m[0], what: m[1], open: yearNow(state) >= m[0] } : null;
}

export const TransitHistoryModule = {
  id: 'transitHistory',
  order: 46.6,

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.character.age < 6) return;
    const h = (state.transitHistory ??= { seen: {} });
    const y = yearNow(state);
    const c = cc(state);
    const rng = sideRng(state);
    const once = (key, text, icon) => {
      if (h.seen[key]) return;
      h.seen[key] = y;
      ctx.log(text, icon, 'info');
    };
    const m = METROS[state.character.regionId];
    if (m && m[0] === y) once(`metro:${state.character.regionId}`, `The city opens ${m[1]}. ${rng.pick(['Crowds queued for a first ride.', 'You rode it the first week, just to see.', 'The newspapers said it would change everything.'])}`, '🚇');
    if (state.character.age < 16) return;
    if ((JET_FROM[c] ?? JET_FROM['*']) === y) once('jet', c === 'GB' ? 'The jet age: BOAC\'s Comet flies passengers to Johannesburg at nearly 500 miles an hour.' : c === 'US' ? 'The jet age: Pan Am\'s Boeing 707 crosses the Atlantic in eight hours, not a day.' : 'The jet age reaches here: airliners that halve the journey.', '✈️');
    const b = BUDGET_AIR[c];
    if (b && b[0] === y) once('budgetAir', `Cheap flying arrives: ${b[1]}. A flight can now cost less than the train.`, '🛫');
  },
};
