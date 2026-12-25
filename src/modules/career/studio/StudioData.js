/**
 * Dates for kitchens, hotels, fashion houses and drawing offices: when the Michelin guide first
 * starred a country's restaurants, when its television first had a cook on it, how its waiters
 * and porters were tipped, where the season's collections were shown, and the collapses and
 * fires every architect, engineer and garment worker of the day heard about.
 *
 * Plain data and small lookups (no game imports), so vocations/service.js can use them too.
 */

/**
 * The first year Michelin awarded stars to restaurants in a country. The guide itself began in
 * France in 1900; the single star came in 1926 and the three-star scale in 1931.
 * Approximation: Benelux, Iberia, Italy, Austria and Scandinavia are dated by the first starred
 * edition covering them (national guides or the Main Cities of Europe guide), to within a few years.
 */
export const MICHELIN_FROM = {
  FR: 1926, BE: 1957, NL: 1957, LU: 1957, ES: 1974, PT: 1974, IT: 1959, DE: 1964, GB: 1974, IE: 1974,
  CH: 1994, AT: 1982, DK: 1983, SE: 1983, NO: 1983, FI: 1983, CZ: 2008, HU: 2010, PL: 2013,
  US: 2005, JP: 2007, HK: 2008, MO: 2008, SG: 2016, CN: 2016, KR: 2016, TH: 2017, TW: 2018, BR: 2015,
  HR: 2017, AE: 2022, CA: 2022, TR: 2022, MY: 2022, VN: 2023, EE: 2022, MX: 2024, GR: 2024, MT: 2020, SI: 2020, IS: 2017,
};
export const michelinFrom = (cc) => MICHELIN_FROM[cc] ?? null;
/** Are restaurants starred here this year? */
export const michelinHere = (cc, year) => MICHELIN_FROM[cc] != null && year >= MICHELIN_FROM[cc];

/**
 * The first cook on the country's television. The BBC put a chef in front of its cameras before the
 * war (1937) and again from 1946; American networks from 1946; West German television from 1953;
 * French from 1954; NHK's daily cookery programme from 1957.
 * Approximation: elsewhere, a few years after regular television began (TV_FROM below, or 1965).
 */
const TV_COOK_FROM = { GB: 1937, US: 1946, DE: 1953, FR: 1954, CA: 1954, AU: 1957, JP: 1957, IT: 1957, NL: 1956, SE: 1958, BE: 1956, MX: 1955, BR: 1956, AR: 1956 };
export const tvCookFrom = (cc) => TV_COOK_FROM[cc] ?? 1965;

/** What a cook's television looked like in its day. */
export function tvShowOf(cc, year) {
  if (year < 1955) return 'The new television service wants a cook to demonstrate a dish live in the studio each week';
  if (year < 1990) return 'A producer wants you to front a cookery series';
  if (cc === 'US' && year < 2005) return 'A cable food channel wants you to front a show of your own';
  return 'A producer wants you as a judge on a cooking competition';
}

/**
 * How front-line hotel and restaurant staff were tipped, a year's tips in today's US dollars.
 * Tipping spread in America after the Civil War; Washington State banned it in 1909, a handful of
 * states followed, and every ban was repealed by 1926. France made service compris the law in 1987.
 * Japan and Korea never tipped. Mao's China and the Soviet Union called it bourgeois and banned it.
 * Approximation: the sums are rough; the norms are the point.
 */
export function tippingOf(cc, year) {
  if (cc === 'US') {
    if (year >= 1909 && year < 1926) return { amount: 3000, text: 'Tipping is outlawed in several states now (Washington led in 1909). Everyone still tips; the laws won\'t last.' };
    return { amount: year < 1950 ? 3500 : 6000, text: year < 1950 ? 'Guests press coins into your hand; the house pays you less because they do.' : 'Tips are most of what you live on.' };
  }
  if (cc === 'CA') return { amount: 5000, text: 'Tips make up a large part of your pay.' };
  if (cc === 'JP' || cc === 'KR') return { amount: 0, text: 'Nobody tips here: it would embarrass you both.' };
  if (cc === 'CN' && year >= 1949 && year < 1990) return { amount: 0, text: 'Tipping is a bourgeois habit, and forbidden.' };
  if ((cc === 'RU' || cc === 'UA' || cc === 'BY') && year >= 1918 && year < 1991) return { amount: 600, text: 'Tips are officially a capitalist relic. Foreigners leave them anyway, and you pocket them.' };
  if (cc === 'FR') return year >= 1987 ? { amount: 700, text: 'Service is included by law now; guests leave small change on top.' } : { amount: 1500, text: 'The pourboire: a coin or two for every service.' };
  if (cc === 'GB' || cc === 'IE') return { amount: 1500, text: year < 1960 ? 'A shilling or two pressed into the hand, and the guests expect you to touch your cap.' : 'A service charge on the bill, and a little cash on top.' };
  if (cc === 'AU' || cc === 'NZ') return { amount: 400, text: 'Hardly anyone tips; the award wage is meant to be enough.' };
  if (cc === 'EG' || cc === 'MA' || cc === 'TR') return { amount: 2000, text: 'Baksheesh greases every door, and you hold one.' };
  if (cc === 'MX') return { amount: 2500, text: 'The propina is expected.' };
  return { amount: 1000, text: 'Guests round up the bill and leave you the change.' };
}

/**
 * Les Clefs d'Or, the golden crossed keys of the hotel concierges: founded in Paris in 1929, an
 * international union from 1952. Approximation: national sections joined over the following
 * decades; the United States section dates from 1978.
 */
export const clefsFrom = (cc) => (cc === 'FR' ? 1929 : cc === 'US' ? 1978 : 1952);

/**
 * Where the season's collections are shown. Paris couture houses showed to private clients, then
 * to buyers and the press on fixed dates after the Chambre Syndicale set them (1910s); New York's
 * Press Week began in 1943, Milan's shows in 1958, London Fashion Week in 1984, Tokyo's in 1985.
 */
export function showingOf(cc, year) {
  if (year < 1910) return 'your house\'s salon, for its private clients';
  if (cc === 'US' && year >= 1943) return year < 1993 ? 'New York\'s Press Week' : 'New York Fashion Week';
  if (cc === 'IT' && year >= 1958) return 'the Milan collections';
  if (cc === 'GB' && year >= 1984) return 'London Fashion Week';
  if (cc === 'JP' && year >= 1985) return 'Tokyo Fashion Week';
  return 'the Paris collections';
}

/**
 * The disasters every architect, engineer and garment worker of the day heard about.
 * [year, countries ('*' everywhere), professions, icon, text].
 */
const BUILDERS = ['architecture', 'structuralEng', 'engineering'];
const ENGINEERS = ['structuralEng', 'engineering', 'mechanicalEng', 'electricalEng', 'chemicalEng', 'aerospaceEng', 'petroleumEng', 'nuclearEng'];
const GARMENT = ['tailoring', 'fashionDesign', 'modelling', 'millWork', 'manufacturing'];
export const BACKDROPS = [
  [1879, ['GB'], BUILDERS, '🌉', 'The Tay Bridge has fallen in a winter gale with a train on it. The inquiry blames the bridge\'s design for wind; every engineer in Britain is re-checking their wind loads.'],
  [1907, ['CA', 'US'], ENGINEERS, '🌉', 'The Quebec Bridge has collapsed during construction, killing seventy-five workers. The engineers\' calculations of its own weight were wrong.'],
  [1911, ['US'], GARMENT, '🔥', 'Fire at the Triangle Shirtwaist Factory in New York: 146 garment workers, most of them young immigrant women, died behind locked doors. New fire codes and factory laws are coming.'],
  [1911, ['US'], ['architecture'], '🔥', 'After the Triangle factory fire, New York is rewriting its fire codes: sprinklers, fire escapes, doors that open outward.'],
  [1940, ['US'], BUILDERS, '🌁', 'The new Tacoma Narrows Bridge twisted itself apart in a forty-mile-an-hour wind. Aerodynamics has joined the bridge engineer\'s syllabus.'],
  [1968, ['GB'], BUILDERS, '🏚️', 'A gas explosion at Ronan Point in east London brought down a corner of the new tower block, floor by floor. Four people died. Every system-built block in the country is being surveyed.'],
  [1981, ['US'], BUILDERS, '🏨', 'Two walkways collapsed in the atrium of a Kansas City hotel during a tea dance: 114 dead. A changed connection detail nobody checked. The engineers of record will lose their licences.'],
  [1995, ['KR'], BUILDERS, '🏬', 'The Sampoong Department Store in Seoul collapsed: 502 dead. Its owners had added a floor and cut columns. Executives and officials are going to prison.'],
  [2013, ['*'], ['fashionDesign', 'modelling'], '🏚️', 'Rana Plaza, a garment factory building near Dhaka, collapsed: more than 1,100 workers died sewing clothes for Western labels. Every brand is asking where its clothes are made.'],
  [2013, ['BD'], BUILDERS, '🏚️', 'Rana Plaza collapsed: illegal upper floors on a building meant for shops. The inspectors who looked away are being named.'],
  [2017, ['GB'], BUILDERS, '🔥', 'Fire tore up the cladding of Grenfell Tower in west London: 72 dead. The inquiry will go through every specification, every product test and every sign-off.'],
  [2018, ['IT'], BUILDERS, '🌉', 'The Morandi bridge in Genoa collapsed: 43 dead. Every motorway viaduct in Italy is being inspected.'],
  [2021, ['US'], BUILDERS, '🏢', 'A condominium tower in Surfside, Florida collapsed in the night: 98 dead. Engineers had warned of the damaged slab years before.'],
];
export const backdropsFor = (cc, year, professionId) => BACKDROPS.filter(([y, ccs, profs]) => y === year && (ccs.includes('*') || ccs.includes(cc)) && profs.includes(professionId));

/**
 * The great post-war housing programmes: council estates and system building in Britain, the
 * grands ensembles in France, the Million Programme in Sweden, public housing under America's 1949
 * Housing Act, the khrushchyovka across the Soviet bloc. [from, until] by country.
 */
export const HOUSING_DRIVES = {
  GB: [1945, 1975, 'the council\'s housing programme'], IE: [1950, 1975, 'the corporation\'s housing scheme'], FR: [1954, 1973, 'a grand ensemble on the edge of the city'],
  DE: [1950, 1975, 'a Großsiedlung for the housing ministry'], NL: [1950, 1975, 'a new housing district for the municipality'], SE: [1965, 1974, 'the Million Programme'],
  US: [1949, 1973, 'a public housing project under the Housing Act'], RU: [1957, 1985, 'prefabricated apartment blocks for the housing plan'], PL: [1957, 1989, 'a housing estate of prefabricated blocks'],
  HK: [1954, 1990, 'resettlement estates for the Housing Authority'], SG: [1960, 2000, 'Housing and Development Board flats'],
};
export const housingDriveOf = (cc, year) => { const d = HOUSING_DRIVES[cc]; return d && year >= d[0] && year <= d[1] ? d[2] : null; };
