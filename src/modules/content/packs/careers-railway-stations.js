/**
 * The traffic side of the railway: the porters, signalmen and stationmasters who ran the stations
 * and the boxes, beside the footplate (careers-period.js steamRailway: cleaner, fireman, driver).
 *
 *   lad porter → porter → leading porter → signalman (a country box, then a Class 1 box on the main
 *   line) or station foreman → stationmaster of a country station → of a big station → district
 *   traffic superintendent → superintendent of the line.
 *
 * Titles are today's (station assistant, signaller, station manager); world/PeriodRungs.js gives
 * the words of their day. In the United States the railroad career (careers-transit.js) has its own
 * station agents and towermen in its ladder's place, so this one is the rest of the world's.
 * Women: barred in peacetime almost everywhere; taken on as porters and in the boxes in the two
 * world wars (and mostly let go after); open in Britain from the Sex Discrimination Act of 1975
 * (see industry/PitAndLine.js).
 */
import { yearNow, getEraState } from '../../world/Eras.js';
import { COUNTRIES } from '../../world/Countries.js';
import { localEmployer } from '../../world/LocalEmployers.js';

const SUP = (reports, extra = {}) => ({ abilities: ['supervise'], reports, ...extra });
const MGMT = (reports, extra = {}) => ({ track: 'mgmt', abilities: ['supervise', 'budget', 'delegate'], reports, ...extra });

/**
 * The year the first public railway with stations opened in each country (Liverpool and
 * Manchester 1830, Brussels–Mechelen 1835, Nuremberg–Fürth 1835, Bombay–Thane 1853, Shimbashi–
 * Yokohama 1872...). Approximation: a country's first line, not when the line reached your town.
 */
export const RAIL_OPENED = {
  GB: 1830, IE: 1834, BE: 1835, DE: 1835, FR: 1837, AT: 1837, RU: 1837, CU: 1837, NL: 1839, IT: 1839, CZ: 1839, PL: 1845, HU: 1846,
  CH: 1847, DK: 1847, ES: 1848, CL: 1851, PE: 1851, IN: 1853, NO: 1854, AU: 1854, BR: 1854, EG: 1854, PT: 1856, SE: 1856, TR: 1856,
  AR: 1857, ZA: 1860, UA: 1861, PK: 1861, BD: 1862, FI: 1862, NZ: 1863, LK: 1864, BG: 1866, ID: 1867, GR: 1869, RO: 1869, UY: 1869,
  JP: 1872, MX: 1873, CN: 1881, RS: 1884, MY: 1885, VN: 1885, IL: 1892, PH: 1892, TH: 1893, NG: 1898, KR: 1899, KE: 1899, GH: 1901,
  ZW: 1897, TZ: 1905, IR: 1938,
};
const GB_COMPANIES = ['the Great Western Railway', 'the London and North Western Railway', 'the Midland Railway', 'the North Eastern Railway', 'the Great Northern Railway', 'the Lancashire and Yorkshire Railway'];
const BIG_FOUR = ['the Great Western Railway', 'the London, Midland and Scottish Railway', 'the London and North Eastern Railway', 'the Southern Railway'];

/** The railway you work for, here and now (state ownership after 1948 renames it: world/Ownership.js). */
function stationEmployer(city, rng, _stateName, _stateId, _regionId, cc) {
  const y = yearNow(getEraState());
  if (cc === 'GB') return rng.pick(y < 1923 ? GB_COMPANIES : y < 1948 ? BIG_FOUR : y < 1965 ? ['British Railways'] : y < 1994 ? ['British Rail'] : y < 2002 ? ['Railtrack', 'a train operating company'] : ['Network Rail', 'a train operating company']);
  if (cc === 'IE') return y < 1925 ? 'the Great Southern and Western Railway' : y < 1945 ? 'the Great Southern Railways' : y < 1987 ? 'Córas Iompair Éireann' : 'Iarnród Éireann';
  if (cc === 'IN' && y >= 1951) return 'Indian Railways';
  const local = localEmployer('steamRailway', cc, city, y, rng);
  return local ?? `the ${(COUNTRIES[cc]?.name ?? 'National').replace(/^the /, '')} Railways`;
}

const careers = {
  railwayStations: {
    id: 'railwayStations', name: 'Stations & Signal Boxes', icon: '🚉', sector: 'private', payMultiplier: 0.7, minAge: 15,
    sizes: { medium: 2, large: 3, enterprise: 3 }, background: 'strict',
    countries: Object.keys(RAIL_OPENED), countryFrom: RAIL_OPENED,
    union: { chance: 0.85, name: 'the Railwaymen\'s Union', strike: true },
    employers: ['the Northern Railway Company', 'the State Railways', 'the Midland Counties Railway'],
    employerName: stationEmployer,
    entry: {},
    ladder: [
      ['junior', 'Junior Station Assistant', 1, { years: 1 }],
      ['assistant', 'Station Assistant', 1, { years: 2 }],
      ['senior', 'Senior Station Assistant', 2, { years: 2 }],
      ['signaller', 'Signaller', 3, { years: 3 }],
      ['seniorSignaller', 'Senior Signaller', 4, { track: 'ic', years: 3 }],
      ['supervisor', 'Station Supervisor', 4, SUP(10, { years: 2 })],
      ['stationManager', 'Station Manager', 5, SUP(30, { years: 3 })],
      ['areaManager', 'Area Station Manager', 6, MGMT(250, { years: 3 })],
      ['routeDirector', 'Route Operations Director', 7, MGMT(2500, { years: 4 })],
      ['opsDirector', 'Operations Director', 8, MGMT(9000)],
    ],
  },
};

export default { id: 'careers-railway-stations', version: 1, careers };
