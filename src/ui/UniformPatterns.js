/**
 * The uniform patterns in force, by country, service and year: what the card names instead of
 * "the pattern of <this year>" (a number that ticked up every birthday). A pattern lasts until the
 * next one comes in; the last comes in by 2100 and lasts for ever after.
 *
 * Every uniformed service has a pattern: the armed forces (army, navy, air force, marines, coast
 * guard), police, fire, ambulance, prisons, border and customs, parks and wardens, transit and
 * railways, the post, nursing, security, airline and merchant crews, and anything else in livery.
 *
 *   T        the national tables for the countries the game knows best (America, Britain, Germany,
 *            France, Russia): their real patterns and years.
 *   GROUPS   everywhere else, by family of uniforms: Britain's and the Commonwealth's, America's,
 *            central and northern Europe's, the Latin countries', the Soviet bloc's (in its years),
 *            East Asia's, the Middle East's, Africa's. Each changes every ten to forty years: before
 *            1850, a few times between 1850 and 1900, then on through the century to 2100.
 * A national table is filled from its group's before its first entry, in gaps of more than forty
 * years, and after its last.
 */
import { PLANNED } from '../modules/world/OwnershipHistory.js';

const T = {
  US: {
    army: [[1851, 'the frock coat of 1851'], [1872, 'the dress uniform of 1872'], [1902, 'olive-drab service dress (1902)'], [1926, 'the olive-drab service coat (1926)'], [1954, 'Army Green (1954)'], [2008, 'the blue Army Service Uniform (2008)'], [2020, 'the Army Green Service Uniform (2020)']],
    navy: [[1866, 'dress blues (1866 regulations)'], [1913, 'service dress blue (1913)'], [1973, 'the double-breasted "Z-gram" uniform (1973)'], [1980, 'service dress blue, jumpers restored (1980)']],
    airforce: [[1949, 'Air Force blue (1949)'], [1993, 'the three-button service dress (1993)']],
    marines: [[1859, 'the Marine frock coat (1859)'], [1912, 'forest-green service dress (1912)'], [1962, 'Service "A" greens (1962)']],
    police: [[1845, 'frock coat and leather helmet'], [1890, 'tunic and custodian helmet (1890s)'], [1925, 'tunic and peaked cap (1920s)'], [1955, 'shirt and tie (1950s)'], [1995, 'the Class B shirt (1990s)']],
    sanitation: [[1895, 'the White Wings\' white duck suit and helmet (Waring\'s street cleaners, 1895)'], [1930, 'the sanitationman\'s green work clothes (1930s)'], [1980, 'green work uniform with reflective stripes (1980s)'], [2010, 'high-visibility green and safety-yellow (2010s)']],
    fire: [[1840, 'leather helmet and red shirt'], [1900, 'leather helmet and rubber coat (1900s)'], [1965, 'turnout coat and helmet (1960s)'], [1985, 'bunker gear to the NFPA standard (1980s)']],
  },
  GB: {
    army: [[1856, 'the tunic of 1856'], [1902, 'khaki service dress (1902)'], [1938, 'battledress (1937 pattern)'], [1961, 'No. 2 Dress (1961 pattern)']],
    navy: [[1857, 'the uniform of the 1857 regulations'], [1891, 'No. 1 Dress (1891)'], [1997, 'No. 1 Dress (1997 revision)']],
    airforce: [[1920, 'RAF blue-grey service dress (1920)'], [1972, 'No. 1 Service Dress (1972)']],
    marines: [[1904, 'blue undress (1904)'], [1964, 'Lovat service dress (1964)']],
    police: [[1829, 'tail coat and top hat (1829)'], [1864, 'tunic and custodian helmet (1864)'], [1948, 'open-necked tunic and helmet (1948)'], [1994, 'shirt and woolly pully (1994)'], [2008, 'wicking shirt and stab vest (2000s)']],
    fire: [[1866, 'tunic and brass helmet (Shaw pattern, 1866)'], [1936, 'cork helmet and tunic (1936)'], [1974, 'Cromwell helmet and fire tunic (1974)'], [1994, 'structural firefighting kit (1990s)']],
  },
  DE: {
    army: [[1842, 'the Waffenrock (1842)'], [1910, 'field grey (M1910)'], [1915, 'the Feldbluse (M1915)'], [1936, 'the Feldbluse (M36)'], [1956, 'the Bundeswehr Dienstanzug (1956)'], [1981, 'the Dienstanzug (1981)']],
    police: [[1871, 'the Schutzmann\'s tunic and Pickelhaube'], [1919, 'the Schutzpolizei\'s green tunic and shako (1919)'], [1936, 'Ordnungspolizei green (1936)'], [1949, 'police green (1949)'], [1976, 'green and beige (1976)'], [2005, 'police blue (2005)']],
    fire: [[1871, 'the brass helmet and tunic'], [1934, 'the steel helmet and tunic (1934)'], [1979, 'the Feuerwehr\'s Schutzkleidung (1979)']],
  },
  FR: {
    army: [[1829, 'red trousers (pantalon garance, 1829)'], [1915, 'horizon blue (1915)'], [1935, 'khaki (1935)'], [1946, 'the service dress of 1946']],
    police: [[1870, 'the gardien de la paix\'s tunic and kepi (1870)'], [1960, 'the gardien de la paix\'s blue (1960s)'], [1985, 'police blue (1985)'], [2006, 'the Police nationale uniform (2006)']],
    fire: [[1872, 'the sapeur-pompier\'s brass helmet (1872)'], [1985, 'the F1 helmet (1985)']],
  },
  RU: {
    army: [[1881, 'the Russian tunic (1881)'], [1907, 'the gymnastyorka (1907)'], [1924, 'the Red Army uniform (1924)'], [1943, 'shoulder boards restored (1943)'], [1969, 'the Soviet Army uniform (1969)'], [1994, 'the Russian Army uniform (1994)'], [2010, 'the 2010 uniform']],
    police: [[1918, 'the militsiya\'s uniform (1918)'], [1947, 'militsiya blue (1947)'], [1958, 'militsiya grey-blue (1958)'], [2011, 'the politsiya uniform (2011)']],
  },
};

/* ------------------------------------------------------------------ */
/* Families of uniforms                                                 */
/* ------------------------------------------------------------------ */

const FAMILY = {
  anglo: ['GB', 'IE', 'CA', 'AU', 'NZ', 'ZA', 'IN', 'PK', 'BD', 'LK', 'MY', 'SG', 'KE', 'NG', 'GH', 'UG', 'TZ', 'ZM', 'ZW', 'MW', 'JM', 'TT', 'BB', 'BS', 'BZ', 'GY', 'CY', 'MT', 'FJ', 'PG', 'BW', 'LS', 'SZ', 'NA', 'SL', 'GM', 'MU', 'HK', 'BN'],
  us: ['US', 'PH', 'LR', 'PR', 'PA'],
  central: ['DE', 'AT', 'CH', 'NL', 'BE', 'LU', 'DK', 'SE', 'NO', 'FI', 'IS', 'CZ', 'SK', 'HU', 'PL', 'SI', 'HR', 'EE', 'LV', 'LT', 'LI'],
  latin: ['FR', 'IT', 'ES', 'PT', 'MC', 'SM', 'AD', 'GR', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'EC', 'BO', 'PY', 'UY', 'CU', 'DO', 'GT', 'HN', 'SV', 'NI', 'CR', 'HT', 'RO', 'MD'],
  soviet: ['RU', 'UA', 'BY', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'GE', 'AM', 'AZ', 'MN', 'KP', 'BG', 'AL', 'RS', 'BA', 'MK', 'ME'],
  asia: ['JP', 'CN', 'KR', 'TW', 'TH', 'VN', 'LA', 'KH', 'MM', 'ID', 'MO', 'NP', 'BT'],
  mideast: ['TR', 'IR', 'IQ', 'SY', 'JO', 'LB', 'IL', 'PS', 'SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'YE', 'EG', 'LY', 'TN', 'DZ', 'MA', 'AF', 'SD'],
};
/** A country's family of uniforms in a year (the bloc's while it was planned; Africa's if no other). */
export function familyOf(cc, y) {
  const p = PLANNED[cc];
  if (p && y >= p[0] && y < p[1]) return 'soviet';
  return Object.keys(FAMILY).find((k) => FAMILY[k].includes(cc)) ?? 'africa';
}

/** The words that change between families: coat colours, headgear, field colour. */
const WORDS = {
  anglo: { coat: 'the red coat', helmet: 'the home service helmet', field: 'khaki', cap: 'the peaked cap', police: 'tunic and custodian helmet', policeOld: 'the new police\'s tail coat and top hat', badge: 'the Crown' },
  us: { coat: 'the blue coat', helmet: 'the spiked dress helmet', field: 'olive drab', cap: 'the peaked cap', police: 'tunic and custodian helmet', policeOld: 'frock coat and leather helmet', badge: 'the eagle' },
  central: { coat: 'the dark blue Waffenrock', helmet: 'the Pickelhaube', field: 'field grey', cap: 'the Schirmmütze', police: 'the Schutzmann\'s tunic and Pickelhaube', policeOld: 'the gendarme\'s tunic and shako', badge: 'the arms of the state' },
  latin: { coat: 'the blue coat and red trousers', helmet: 'the kepi', field: 'horizon blue, then khaki', cap: 'the kepi', police: 'tunic and kepi', policeOld: 'the gendarme\'s coat and bicorne', badge: 'the national arms' },
  soviet: { coat: 'the green tunic', helmet: 'the budenovka', field: 'khaki', cap: 'the furazhka', police: 'the militia\'s gymnastyorka and furazhka', policeOld: 'the gorodovoi\'s coat and cap', badge: 'the red star' },
  asia: { coat: 'the court robe', helmet: 'the kepi', field: 'khaki', cap: 'the peaked cap', police: 'the western-style police tunic', policeOld: 'the magistrate\'s runners\' dress', badge: 'the national emblem' },
  mideast: { coat: 'the stambouline coat and fez', helmet: 'the fez', field: 'khaki', cap: 'the kalpak', police: 'the gendarmerie\'s tunic and fez', policeOld: 'the zaptieh\'s coat and fez', badge: 'the crescent' },
  africa: { coat: 'the chief\'s guard\'s robes', helmet: 'the fez', field: 'khaki drill', cap: 'the peaked cap', police: 'the constabulary\'s khaki tunic and fez', policeOld: 'the chief\'s messengers\' dress', badge: 'the colonial badge' },
};
/** Rows a family's pattern list is built from: [from, (words) => name]. */
const SERIES = {
  army: [
    [1700, (w) => `${w.coat} and tricorne`], [1800, (w) => `${w.coat} and shako`], [1830, (w) => `${w.coat} (1830s pattern)`], [1855, () => 'the single-breasted tunic (1850s)'],
    [1880, (w) => `the dress tunic and ${w.helmet.replace(/^the /, '')}`], [1902, (w) => `${w.field} service dress`], [1915, (w) => `${w.field} with the steel helmet`], [1937, (w) => `${w.field} battledress`],
    [1950, (w) => `post-war ${w.field} service dress`], [1968, () => 'the 1960s service dress'], [1985, () => 'woodland camouflage combat dress'], [2005, () => 'digital camouflage combat dress'],
    [2030, () => 'adaptive camouflage (2030s)'], [2060, () => 'smart-fabric combat dress (2060s)'], [2090, () => 'the combat system of the 2090s'],
  ],
  navy: [
    [1700, () => 'the sea officer\'s coat'], [1830, () => 'the naval frock coat (1830s)'], [1857, () => 'navy blue and the sailor\'s jumper'], [1890, () => 'the reefer jacket and peaked cap'],
    [1920, () => 'blues and tropical whites (1920s)'], [1945, () => 'post-war service dress blue'], [1975, () => 'working dress and service dress (1970s)'], [2000, () => 'the navy working uniform (2000s)'],
    [2030, () => 'the shipboard combat uniform (2030s)'], [2065, () => 'the fleet uniform of the 2060s'], [2095, () => 'the fleet uniform of the 2090s'],
  ],
  airforce: [
    [1912, () => 'the flying corps\' tunic and maternity jacket'], [1920, () => 'air force blue-grey service dress (1920s)'], [1940, () => 'wartime flying dress and service dress'],
    [1955, () => 'the post-war air force blue'], [1975, () => 'the 1970s service dress'], [2000, () => 'the 2000s service dress and flying suit'], [2035, () => 'the 2030s service dress'],
    [2070, () => 'the aerospace force uniform (2070s)'], [2100, () => 'the aerospace force uniform of 2100'],
  ],
  marines: [
    [1700, (w) => `${w.coat} of the marine infantry`], [1830, () => 'the marine\'s coatee (1830s)'], [1860, () => 'the marine tunic (1860s)'], [1900, (w) => `marine ${w.field}`],
    [1940, () => 'naval infantry combat dress'], [1965, () => 'naval infantry service dress (1960s)'], [1990, () => 'amphibious combat dress (1990s)'], [2010, () => 'digital camouflage (naval infantry)'],
    [2040, () => 'the amphibious combat system (2040s)'], [2075, () => 'the naval infantry uniform of the 2070s'],
  ],
  coastguard: [
    [1750, () => 'the revenue cutter\'s coat'], [1820, () => 'the preventive service\'s coat'], [1860, () => 'the coastguard\'s frock coat'], [1900, () => 'the coastguard\'s reefer and cap'],
    [1940, () => 'wartime coastguard blues'], [1970, () => 'coastguard blues (1970s)'], [2000, () => 'the coastguard\'s operational dress (2000s)'], [2035, () => 'the coastguard uniform of the 2030s'], [2070, () => 'the coastguard uniform of the 2070s'],
  ],
  police: [
    [1750, () => 'the watchman\'s greatcoat and lantern'], [1820, () => 'the constable\'s coat and hat'], [1855, (w) => w.policeOld], [1880, (w) => `${w.police} (1880s)`],
    [1910, () => 'the high-collared tunic (1910s)'], [1935, () => 'the open-necked tunic and cap (1930s)'], [1955, () => 'the post-war uniform'], [1975, () => 'shirt-sleeve order (1970s)'],
    [1995, () => 'the shirt, jumper and body armour (1990s)'], [2010, () => 'the wicking shirt and vest carrier (2010s)'], [2040, () => 'the smart-fabric patrol uniform (2040s)'], [2075, () => 'the patrol uniform of the 2070s'],
  ],
  fire: [
    [1750, () => 'the parish engine crew\'s coat'], [1830, () => 'the fire insurance company\'s livery'], [1860, () => 'the brass helmet and tunic'], [1890, () => 'the helmet and double-breasted tunic'],
    [1920, () => 'the helmet and rubber coat'], [1940, () => 'the steel helmet and wartime tunic'], [1965, () => 'turnout coat and helmet (1960s)'], [1985, () => 'bunker gear (1980s)'],
    [2005, () => 'modern structural PPE (2000s)'], [2035, () => 'the smart-fabric turnout (2030s)'], [2070, () => 'the fire suit of the 2070s'], [2100, () => 'the fire suit of 2100'],
  ],
  ems: [
    [1800, () => 'the hospital porter\'s coat'], [1865, () => 'the ambulance attendant\'s coat'], [1900, () => 'the white ambulance jacket and cap'], [1940, () => 'the ambulance driver\'s tunic'],
    [1970, () => 'the paramedic\'s jumpsuit (1970s)'], [1995, () => 'the green high-visibility uniform (1990s)'], [2015, () => 'the ambulance service\'s operational uniform (2010s)'], [2045, () => 'the paramedic uniform of the 2040s'], [2080, () => 'the paramedic uniform of the 2080s'],
  ],
  prison: [
    [1750, () => 'the turnkey\'s coat and keys'], [1840, () => 'the warder\'s tunic and cap'], [1880, () => 'the warder\'s frock coat (1880s)'], [1920, () => 'the prison officer\'s tunic (1920s)'],
    [1955, () => 'the post-war prison officer\'s uniform'], [1980, () => 'shirt and tie (1980s)'], [2000, () => 'the shirt, duty belt and stab vest (2000s)'], [2030, () => 'the custody uniform of the 2030s'], [2065, () => 'the custody uniform of the 2060s'], [2100, () => 'the custody uniform of 2100'],
  ],
  border: [
    [1750, () => 'the riding officer\'s coat'], [1820, () => 'the customs officer\'s frock coat'], [1860, () => 'the customs tunic and cap (1860s)'], [1900, () => 'the customs uniform (1900s)'],
    [1930, () => 'the border guard\'s tunic (1930s)'], [1960, () => 'the customs uniform (1960s)'], [1990, () => 'the border service\'s uniform (1990s)'], [2010, () => 'the border force\'s operational uniform'], [2040, () => 'the border uniform of the 2040s'], [2075, () => 'the border uniform of the 2070s'],
  ],
  parks: [
    [1800, () => 'the gamekeeper\'s tweeds'], [1870, () => 'the forester\'s green coat'], [1900, () => 'the ranger\'s tunic'], [1920, () => 'the campaign hat and tunic (1920s)'],
    [1950, () => 'the ranger\'s service dress (1950s)'], [1980, () => 'the ranger\'s field uniform (1980s)'], [2010, () => 'the ranger\'s field uniform (2010s)'], [2045, () => 'the ranger uniform of the 2040s'], [2080, () => 'the ranger uniform of the 2080s'],
  ],
  transit: [
    [1830, () => 'the railway servant\'s frock coat'], [1860, () => 'the guard\'s coat and cap'], [1900, () => 'the conductor\'s cap and tunic'], [1930, () => 'the company uniform (1930s)'],
    [1960, () => 'the transport uniform (1960s)'], [1990, () => 'the corporate uniform (1990s)'], [2015, () => 'the high-visibility uniform (2010s)'], [2045, () => 'the transit uniform of the 2040s'], [2080, () => 'the transit uniform of the 2080s'],
  ],
  postal: [
    [1780, () => 'the mail coach guard\'s coat'], [1830, () => 'the letter carrier\'s coat'], [1860, () => 'the postman\'s shako and tunic'], [1900, () => 'the postman\'s peaked cap and tunic'],
    [1935, () => 'the postman\'s uniform (1930s)'], [1970, () => 'the post office uniform (1970s)'], [2000, () => 'the postal uniform (2000s)'], [2030, () => 'the postal uniform of the 2030s'], [2065, () => 'the postal uniform of the 2060s'], [2100, () => 'the postal uniform of 2100'],
  ],
  nursing: [
    [1800, () => 'the hospital attendant\'s apron'], [1860, () => 'the Nightingale grey dress and apron'], [1890, () => 'cap, collar and apron'], [1920, () => 'the starched cap and apron (1920s)'],
    [1950, () => 'the starched cap (1950s)'], [1975, () => 'tunic and trousers, the cap going (1970s)'], [1995, () => 'scrubs'], [2020, () => 'colour-coded scrubs (2020s)'], [2050, () => 'the clinical uniform of the 2050s'], [2085, () => 'the clinical uniform of the 2080s'],
  ],
  security: [
    [1800, () => 'the watchman\'s coat'], [1850, () => 'the night watchman\'s greatcoat'], [1900, () => 'the guard\'s tunic and cap'], [1950, () => 'the security guard\'s uniform (1950s)'],
    [1980, () => 'the security officer\'s blazer (1980s)'], [2005, () => 'the security uniform and vest (2000s)'], [2040, () => 'the security uniform of the 2040s'], [2075, () => 'the security uniform of the 2070s'],
  ],
  crew: [
    [1750, () => 'the merchant officer\'s coat'], [1850, () => 'the merchant navy reefer'], [1900, () => 'the company uniform and cap'], [1930, () => 'the airline officer\'s naval-style uniform'],
    [1960, () => 'the jet-age crew uniform (1960s)'], [1990, () => 'the crew uniform (1990s)'], [2015, () => 'the crew uniform (2010s)'], [2045, () => 'the crew uniform of the 2040s'], [2080, () => 'the crew uniform of the 2080s'],
  ],
  sanitation: [
    [1750, () => 'the scavenger\'s smock and cart'], [1850, () => 'the dustman\'s fantail hat and smock'], [1900, () => 'the street sweeper\'s white or drab coat'], [1930, () => 'the refuse collector\'s work jacket and cap'],
    [1960, () => 'the council overalls (1960s)'], [1985, () => 'overalls with reflective bands (1980s)'], [2000, () => 'high-visibility vest and gloves (2000s)'], [2030, () => 'the high-visibility uniform of the 2030s'], [2070, () => 'the sanitation uniform of the 2070s'],
  ],
  shop: [
    [1800, () => 'the shopman\'s apron and sleeve-protectors'], [1880, () => 'the counter assistant\'s black dress or frock coat'], [1920, () => 'the shopgirl\'s black dress and white collar'],
    [1950, () => 'the store overall with a name badge (1950s)'], [1975, () => 'the polyester tabard (1970s)'], [1995, () => 'the polo shirt and lanyard (1990s)'], [2015, () => 'the branded T-shirt and headset (2010s)'], [2050, () => 'the shop-floor uniform of the 2050s'],
  ],
  hotel: [
    [1800, () => 'the inn servant\'s apron'], [1850, () => 'the hotel livery: tailcoat and white gloves'], [1900, () => 'the bellboy\'s pillbox cap and brass buttons'], [1935, () => 'the hotel uniform with frogging (1930s)'],
    [1965, () => 'the hotel blazer (1960s)'], [1990, () => 'the corporate suit and name badge (1990s)'], [2015, () => 'the hotel\'s designer uniform (2010s)'], [2050, () => 'the hospitality uniform of the 2050s'],
  ],
  civil: [
    [1750, () => 'livery'], [1830, () => 'the service coat (1830s)'], [1870, () => 'the service tunic (1870s)'], [1910, () => 'the service uniform (1910s)'],
    [1945, () => 'the post-war service uniform'], [1975, () => 'the service uniform (1970s)'], [2000, () => 'the service uniform (2000s)'], [2030, () => 'the service uniform of the 2030s'], [2065, () => 'the service uniform of the 2060s'], [2100, () => 'the service uniform of 2100'],
  ],
};
/** The family's list for a kind of service, with its words filled in. */
const familyRows = (family, kind) => (SERIES[kind] ?? SERIES.civil).map(([from, f]) => [from, f(WORDS[family] ?? WORDS.africa)]);

/** Services that share a pattern: the National Guard wears the army's, the space force the air force's. */
const KIND_OF = { guard: 'army', spaceforce: 'airforce', usphs: 'navy', noaa: 'navy' };
/** What kind of uniform a profession wears (its template id): the pattern list it follows. */
const PROFESSION_KIND = {
  police: 'police', sheriff: 'police', statePolice: 'police', transitPolice: 'police', airportPolice: 'police', universityPolice: 'police', federalPolice: 'police', gendarmerie: 'police', colonialPolice: 'police', privatePolice: 'police', vaticanGendarmerie: 'police', fbi: 'police', usms: 'police', usss: 'police', dea: 'police', atf: 'police',
  fire: 'fire', stateFire: 'fire', airportFire: 'fire', privateFire: 'fire',
  ems: 'ems', privateEms: 'ems',
  sanitation: 'sanitation',
  retail: 'shop', hospitality: 'hotel',
  corrections: 'prison', jail: 'prison', federalPrisons: 'prison', privatePrisons: 'prison',
  borderPatrol: 'border', customs: 'border', immigration: 'border', tsa: 'border',
  parkService: 'parks', gameWarden: 'parks', forester: 'parks', parksRecreation: 'parks', antarctic: 'parks',
  transit: 'transit', transitMaintenance: 'transit', railroad: 'transit', steamRailway: 'transit', paratransit: 'transit', schoolBus: 'transit', pullmanPorter: 'transit',
  postal: 'postal', milkRound: 'postal', telegraph: 'postal',
  nursing: 'nursing', travelNursing: 'nursing', midwifery: 'nursing',
  privateSecurity: 'security', communityOfficer: 'security', swissGuard: 'army', colonialTroops: 'army', gurkhaContingent: 'army', privateMilitary: 'army',
  aviation: 'crew', charterAviation: 'crew', flightAttendant: 'crew', merchantMarine: 'crew', cruise: 'crew',
};
/** The kind of uniform for a military branch or a profession's template id. */
export const uniformKindOf = (id) => KIND_OF[id] ?? PROFESSION_KIND[id] ?? (SERIES[id] ? id : 'civil');

/** A national table, filled from the family's before it, in gaps of more than forty years, and after it. */
function filled(table, family, kind) {
  const base = familyRows(family, kind);
  const rows = table?.length ? [...table] : [base[0]];
  const first = rows[0][0];
  const last = rows.at(-1)[0];
  const pre = table?.length ? base.filter(([from]) => from < first - 5) : [];
  const post = base.filter(([from]) => from > last + 10);
  const gaps = [];
  for (let i = 0; i < rows.length - 1; i++) if (rows[i + 1][0] - rows[i][0] > 40) gaps.push(...base.filter(([from]) => from > rows[i][0] + 10 && from < rows[i + 1][0] - 10));
  const out = [...pre, ...rows, ...gaps, ...post].sort((a, b) => a[0] - b[0]);
  // Nothing lasts more than forty years after 1900: a gap still that long gets a pattern of its decade.
  for (let i = 1; i < out.length; i++) {
    if (out[i - 1][0] >= 1900 && out[i][0] - out[i - 1][0] > 40) {
      const mid = Math.round((out[i - 1][0] + out[i][0]) / 2 / 5) * 5;
      out.splice(i, 0, [mid, `the ${Math.floor(mid / 10) * 10}s ${KIND_LABEL[kind] ?? 'service uniform'}`]);
    }
  }
  return out;
}
const KIND_LABEL = { army: 'service dress', navy: 'navy uniform', airforce: 'air force uniform', marines: 'marine uniform', coastguard: 'coastguard uniform', police: 'police uniform', fire: 'fire kit', ems: 'ambulance uniform', prison: 'prison officer\'s uniform', border: 'border uniform', parks: 'ranger uniform', transit: 'transit uniform', postal: 'postal uniform', nursing: 'nursing uniform', security: 'security uniform', crew: 'crew uniform', sanitation: 'work uniform', shop: 'shop uniform', hotel: 'hotel uniform' };

/** A firm's own uniform (world/NamedFirms.js registers it): Braniff's Pucci. */
let LIVERY = null;
export const setLiveryHook = (fn) => { LIVERY = fn; };
export const liveryFor = (job, y) => LIVERY?.(job, y) ?? null;

/** The pattern you wear in year y: "battledress (1937 pattern)"; the last pattern (by 2100) lasts for ever. */
export function patternOf(cc, kindOrId, y) {
  const kind = uniformKindOf(kindOrId);
  const national = T[cc]?.[kind] ?? (FAMILY.anglo.includes(cc) && cc !== 'GB' && ['army', 'navy', 'airforce', 'marines'].includes(kind) ? T.GB[kind] : null);
  const rows = filled(national, familyOf(cc, y), kind);
  const hit = [...rows].reverse().find(([from]) => Math.min(y, 2100) >= from);
  return hit ? hit[1] : rows[0][1];
}
/** Every pattern a country's service has had (for the record and the tests). */
export const patternsFor = (cc, kindOrId) => filled(T[cc]?.[uniformKindOf(kindOrId)], familyOf(cc, 1990), uniformKindOf(kindOrId));
