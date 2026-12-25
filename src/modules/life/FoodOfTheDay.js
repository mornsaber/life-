/**
 * Food of its day: what was on the plate where and when, the ration book, and the new ways of
 * eating that arrived in a lifetime. (The household's food budget and "the table" are
 * Household.js's; the fridge and freezer are HomeGadgets.js's; famines are HardTimes.js's.)
 *
 *   The plate     the everyday staples by country and era: bread, tea and potatoes; rice and
 *                 pickles; maize and beans; the Soviet canteen; the Mao-era grain ration.
 *   Rationing     the ration book or card while it lasted, by country: Britain 1940–54, America
 *                 1942–47, Canada 1942–47, Australia and New Zealand 1942–50, Germany 1939–50
 *                 (East Germany to 1958), France 1940–49, Japan 1941–50, the Soviet Union
 *                 1941–47 and the coupons of 1989–91, Israel's tzena 1949–59, China's grain
 *                 coupons 1955–93, Poland 1976–89, Romania 1981–89, Vietnam's subsidy years
 *                 1976–89, North Korea's distribution system, India's and Egypt's ration shops,
 *                 and Cuba's libreta from 1962 (with the Special Period, 1991–95). A small
 *                 yearly toll on happiness, health where the diet truly failed, and once a life
 *                 the black market. (Britain and the Commonwealth's wartime black market and
 *                 "Dig for Victory" are LivingHistory.js's and life-decades.js's, so not here.)
 *   New ways      the supermarket arriving (America 1930, Britain 1951, Japan 1953, France 1957),
 *                 the TV dinner (1953), instant noodles (1958), and McDonald's by the year it
 *                 opened its first restaurant in your country (Moscow, Pushkin Square, 1990).
 *   Eating out    once a year each, of its day: fish and chips, the Automat, the diner, a TV
 *                 dinner, a bowl of instant ramen, the street stall, McDonald's, a restaurant.
 *
 * Money in today's dollars, priced for the era and country (priceLevel), as LeisureOfTheDay does.
 *
 * state.foodDay = { seen: {}, ration: { id, since } | null, black: {}, first: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow, cityStateOfDay } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';

const cc = (state) => state.character.countryId ?? 'US';
const ensure = (state) => (state.foodDay ??= { seen: {}, ration: null, black: {}, first: {} });
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 7741) ^ (state.character.age * 613 + 0x2f + salt)) >>> 0);
const eastGermany = (state) => /East Germany/.test(cityStateOfDay(state, state.character.regionId)?.name ?? '');
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'LT', 'LV', 'EE', 'MD'];

/* ------------------------------------------------------------------ */
/* Rationing                                                          */
/* ------------------------------------------------------------------ */

/**
 * id: { where, from, to (last year, inclusive), name, text(y, state), happy, health?(y, state), black?, covered? }
 * covered: years in which another module already offers the black-market choice here.
 */
export const RATIONING = [
  { id: 'gb', where: ['GB'], from: 1940, to: 1954, name: 'the ration book', covered: [1940, 1954],
    text: (y) => (y <= 1945 ? 'The ration book: a week\'s bacon, butter, sugar and tea in ounces, sweets on coupons, one egg if you were lucky, and Woolton pie.' : y <= 1948 ? 'Peace, and still the ration book: bread was rationed after the war (1946–48), as it never was during it.' : y <= 1953 ? 'Still on the ration: sweets came off in 1953, sugar the same year.' : 'Meat, the last thing on the ration, came off in July 1954. Women tore up their ration books in Trafalgar Square.'),
    happy: -1,
    // Approximation: the wartime ration gave poorer families more protein and vitamins than they had had before the war.
    health: (y, s) => (y <= 1945 && s.people?.wealth !== 'upper' ? 1 : 0) },
  { id: 'us', where: ['US'], from: 1942, to: 1947, name: 'ration stamps', covered: [],
    text: (y) => (y <= 1945 ? 'War Ration Book One: sugar from May 1942, coffee that winter, then red points for meat, butter and cheese and blue points for canned goods. "Use it up, wear it out, make it do, or do without."' : 'The war is won and most stamps are gone; sugar stays on the ration until June 1947.'),
    happy: -1, black: 'a butcher who sells "off the ration" to regulars' },
  { id: 'ca', where: ['CA'], from: 1942, to: 1947, name: 'ration coupons', covered: [1942, 1947], text: () => 'Ration coupons for sugar, tea, coffee, butter and meat from the Wartime Prices and Trade Board.', happy: -1 },
  { id: 'aunz', where: ['AU', 'NZ'], from: 1942, to: 1950, name: 'ration coupons', covered: [1942, 1950], text: (y, s) => (y <= 1945 ? 'Coupons for tea, sugar, butter and meat, and food parcels sent "home" to Britain.' : `Still on coupons: ${cc(s) === 'AU' ? 'tea and butter came off in 1950' : 'butter came off in 1950'}.`), happy: -1 },
  // Approximation: Ireland's "Emergency" rationing is dated to its main years; tea ran on to 1952.
  { id: 'ie', where: ['IE'], from: 1942, to: 1951, name: 'the Emergency ration', covered: [1942, 1951], text: () => '"The Emergency": half an ounce of tea a week, brown bread from the national flour, and turf for the fire.', happy: -1 },
  { id: 'de', where: ['DE'], from: 1939, to: 1958, name: 'Lebensmittelkarten', covered: [1941, 1948],
    end: (s) => (eastGermany(s) ? 1958 : 1950),
    text: (y, s) => (y <= 1944 ? 'Food cards (Lebensmittelkarten) from the first days of the war: less for Jews, nothing for the Ostarbeiter.' : y <= 1948 ? 'The hunger years after the war: 1,000 calories on the card, hamstering trips to the farms with the good china, Lucky Strikes as money.' : eastGermany(s) ? 'The GDR still has food cards; the West, since the currency reform, has full shop windows.' : 'The Federal Republic is ending its food cards; after the currency reform the shops are full again.'),
    happy: -1, health: (y) => (y >= 1945 && y <= 1948 ? -2 : 0) },
  // Approximation: France's cartes d'alimentation are dated 1940–49 (bread came off in 1949).
  { id: 'fr', where: ['FR'], from: 1940, to: 1949, name: 'cartes d\'alimentation', covered: [1941, 1948], text: (y) => (y <= 1944 ? 'Cartes d\'alimentation by category (J3 for teenagers, V for the old), swede and Jerusalem artichoke, the queues, and the marché noir.' : 'The Liberation, and still the cards: bread rationing came back in 1946 and ended in 1949.'), happy: -1, health: (y) => (y >= 1942 && y <= 1944 ? -1 : 0) },
  // Approximation: Dutch, Belgian and Italian rationing dated to their main years.
  { id: 'nl', where: ['NL'], from: 1940, to: 1949, name: 'distributiebonnen', covered: [1941, 1948], text: () => 'Distribution coupons from the Rijksbureau, and the stamps forged by the resistance for people in hiding.', happy: -1 },
  { id: 'be', where: ['BE'], from: 1940, to: 1948, name: 'ration stamps', covered: [1941, 1948], text: () => 'Ration stamps (timbres de ravitaillement), and the black market that fed the cities.', happy: -1 },
  { id: 'it', where: ['IT'], from: 1940, to: 1949, name: 'la tessera annonaria', covered: [1941, 1948], text: () => 'La tessera annonaria: 150 grams of bread a day by 1942, and the borsa nera for everything else.', happy: -1, health: (y) => (y >= 1943 && y <= 1945 ? -1 : 0) },
  { id: 'jp', where: ['JP'], from: 1941, to: 1950, name: 'the haikyū ration', covered: [],
    text: (y) => (y <= 1944 ? 'Rice on the ration (haikyū) from 1941, eked out with barley and sweet potato.' : y <= 1948 ? 'The hungry years after the surrender: the ration a fraction of what a body needs, and the yami-ichi black markets under the railway arches.' : 'The black markets thin out; American wheat makes bread and school lunches.'),
    happy: -1, health: (y) => (y >= 1945 && y <= 1947 ? -2 : 0), black: 'the yami-ichi under the railway arches, where a kimono buys a sack of rice' },
  { id: 'suWar', where: SOVIET, from: 1941, to: 1947, name: 'ration cards (kartochki)', covered: [],
    text: (y) => (y <= 1945 ? 'Ration cards by category: a worker\'s card, a dependant\'s card, 400 grams of bread for a child. Losing your card was a death sentence.' : 'The war is over and the cards still rule: the famine of 1946–47 in the Ukraine and the Volga. The cards were abolished in December 1947.'),
    happy: -2, health: (y) => (y <= 1943 || y === 1946 || y === 1947 ? -2 : -1), black: 'the kolkhoz market, where a loaf costs a week\'s pay' },
  // Approximation: Soviet coupons (talony) for sugar spread from the mid-1980s; dated to their widest years.
  { id: 'suLate', where: SOVIET, from: 1989, to: 1991, name: 'talony (coupons)', covered: [], text: () => 'Talony: coupons for sugar, soap, vodka, sausage, and empty shelves to use them on.', happy: -2, black: 'a man who knows a man at the warehouse (blat)' },
  { id: 'il', where: ['IL'], from: 1949, to: 1959, name: 'the tzena (austerity)', covered: [], text: () => 'The tzena: ration books for a country taking in its population again, powdered egg, frozen fish fillets from Norway, and "ptitim", Ben-Gurion\'s rice.', happy: -1, black: 'the black market the papers call "the grey market"' },
  { id: 'cn', where: ['CN'], from: 1955, to: 1993, name: 'grain coupons (liangpiao)', covered: [],
    text: (y) => (y >= 1959 && y <= 1961 ? 'The grain coupons are worth nothing when there is no grain: the Great Leap\'s famine.' : y < 1980 ? 'Liangpiao for grain, coupons for oil, cloth, sugar and bicycles; your hukou says where you may use them.' : 'The coupons still exist, but the free markets have food without them. They were abolished in 1993.'),
    happy: -1, black: 'a peasant at the back door with eggs and a chicken' },
  { id: 'kp', where: ['KP'], from: 1957, to: 1993, name: 'the Public Distribution System', covered: [], text: () => 'The Public Distribution System: grain by your grade and your loyalty, twice a month, and less of it each year.', happy: -1 },
  { id: 'pl', where: ['PL'], from: 1976, to: 1989, name: 'kartki (ration cards)', covered: [], text: (y) => (y < 1981 ? 'Sugar cards from 1976, and the queues outside the shops.' : 'Kartki for meat, butter, flour, chocolate and shoes since 1981; the vinegar is the only thing always on the shelves.'), happy: -2, black: 'the speculators at the bazaar' },
  { id: 'ro', where: ['RO'], from: 1981, to: 1989, name: 'the ration of "rational nutrition"', covered: [], text: () => 'Bread and flour on the card since 1981, and Ceaușescu\'s "scientific nutrition" to pay off the foreign debt: chicken feet, the queues at dawn, the gas off at night.', happy: -2, health: () => -1, black: 'Kent cigarettes, the currency that buys anything' },
  { id: 'vn', where: ['VN'], from: 1976, to: 1989, name: 'the subsidy-era coupons (bao cấp)', covered: [], text: () => 'Thời bao cấp: coupons for rice, meat and cloth at the state store, and rice mixed with sorghum and cassava.', happy: -1, black: 'the free market, if you can pay' },
  { id: 'cu', where: ['CU'], from: 1962, to: 9999, name: 'the libreta',
    text: (y) => (y >= 1991 && y <= 1995 ? 'The Special Period: the Soviet aid gone, the libreta nearly empty, sugar water and "steak" made of grapefruit peel, and bicycles from China.' : y < 1991 ? 'The libreta de abastecimiento since March 1962: rice, beans, sugar, coffee and a ration of meat at the bodega, with a man to mark the book.' : 'The libreta still: rice, beans, sugar, a little oil, and everything else in pesos convertibles or dollars.'),
    covered: [], happy: -1, health: (y) => (y >= 1992 && y <= 1994 ? -2 : 0), black: '"por la izquierda": the man who sells beef from a cooler, and the police who look for him' },
  // Approximation: India's ration shops date to wartime Bombay (1943) and became the national Public Distribution System; Egypt's tamween cards to 1945.
  { id: 'in', where: ['IN'], from: 1943, to: 9999, name: 'a ration card', poorOnly: true, covered: [], text: (y) => (y < 1966 ? 'A ration card for the fair-price shop: rice, wheat, sugar and kerosene at the government price, and a long queue for it.' : 'The ration card at the fair-price shop: subsidised grain and kerosene, when the shop has them.'), happy: 0 },
  { id: 'eg', where: ['EG'], from: 1945, to: 9999, name: 'a tamween card', poorOnly: true, covered: [], text: () => 'A tamween card: subsidised sugar, oil and rice from the grocer, and the subsidised baladi bread.', happy: 0 },
];

/** The ration you live under this year, or null. */
export function rationNow(state) {
  const y = yearNow(state);
  if (!state.era && y >= 2025) return null;
  const c = cc(state);
  return RATIONING.find((r) => r.where.includes(c) && y >= r.from && y <= (r.end ? r.end(state) : r.to) && !(r.poorOnly && state.people?.wealth === 'upper')) ?? null;
}
const rationText = (state, r) => r.text(yearNow(state), state);

/* ------------------------------------------------------------------ */
/* The plate                                                          */
/* ------------------------------------------------------------------ */

const ANGLO = ['GB', 'IE', 'AU', 'NZ', 'CA', 'US', 'ZA'];
const WEST = ['FR', 'BE', 'NL', 'DE', 'AT', 'CH', 'DK', 'SE', 'NO', 'FI', 'IS', 'LU'];
const SOUTH = ['IT', 'ES', 'PT', 'GR', 'MT', 'CY'];
const EAST = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'RS', 'HR', 'SI', 'BA', 'MK', 'AL', ...SOVIET];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'LK', 'NP'];
const LATAM = ['MX', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'CU', 'DO', 'HT', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'BR'];
const MIDEAST = ['EG', 'TR', 'IR', 'IQ', 'SY', 'LB', 'JO', 'IL', 'PS', 'SA', 'AE', 'KW', 'QA', 'OM', 'YE', 'MA', 'DZ', 'TN', 'LY', 'AF'];
const SEA = ['ID', 'MY', 'SG', 'TH', 'VN', 'PH', 'MM', 'KH', 'LA'];

/** What an ordinary day's food was, here and now (a line of words). */
export function plateNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const rich = state.people?.wealth === 'upper';
  if (c === 'US') return y < 1880 ? 'Salt pork, cornbread and beans; coffee' : y < 1930 ? 'Meat and potatoes, pie, and coffee' : y < 1953 ? 'Meat loaf, canned vegetables, Jell-O, and a bottle of milk on the step' : y < 1975 ? 'Casseroles, TV dinners, frozen peas and a can of soup' : y < 2000 ? 'Burgers, pizza, takeout and microwave meals' : 'Anything from anywhere, much of it delivered';
  if (c === 'GB' || c === 'IE') return y < 1870 ? (c === 'IE' && y < 1850 ? 'Potatoes and buttermilk' : 'Bread, tea, potatoes and a little bacon') : y < 1940 ? 'Bread and dripping, tea, a Sunday joint and fish on Friday' : y < 1955 ? 'What the ration allowed: Spam, powdered egg, and a lot of potatoes' : y < 1975 ? 'Meat and two veg, fish fingers, and tea' : y < 2000 ? 'Ready meals, a curry on Friday night, and tea' : 'Supermarket meals, takeaways and a flat white';
  if (ANGLO.includes(c)) return y < 1900 ? 'Mutton, damper and tea' : y < 1960 ? 'Roast meat and three veg, and tea' : y < 2000 ? 'Barbecue, meat pies and takeaway' : 'Café food from everywhere';
  if (c === 'FR') return y < 1900 ? 'Bread, soup and wine; meat on Sundays' : y < 1960 ? 'Bread from the boulangerie twice a day, soup, a stew, cheese and wine' : 'The baguette, a set lunch, and the supermarket\'s frozen meals';
  if (WEST.includes(c)) return y < 1900 ? 'Rye bread, potatoes, cabbage and pork fat' : y < 1960 ? 'Potatoes, sausage, rye bread and coffee' : 'Bread, sausage, cheese and a coffee; the Turkish döner from the 1970s';
  if (SOUTH.includes(c)) return y < 1950 ? 'Bread, beans, olive oil, and pasta or rice; meat at feasts' : 'Pasta or rice, olive oil, vegetables and the long lunch';
  if (EAST.includes(c)) return y < 1917 ? 'Black bread, kasha, cabbage soup and kvass' : y < 1991 ? 'Black bread, potatoes, kasha, sausage when the shop had it, and pickles from the dacha' : 'Black bread, potatoes and pickles; imported food for those who can pay';
  if (c === 'CN') return y < 1950 ? (rich ? 'Rice, pork and a dozen dishes' : 'Millet or rice, salted vegetables, rarely meat') : y < 1980 ? 'Rice or steamed buns on the grain ration, cabbage all winter' : y < 2005 ? 'Rice, noodles, pork and vegetables, more each year' : 'Everything, and delivery by scooter';
  if (c === 'JP') return y < 1950 ? 'Rice, miso soup, pickles and a little fish' : y < 1990 ? 'Rice, miso soup and fish; bread, curry and ramen' : 'Rice and fish, the konbini\'s onigiri and bento';
  if (c === 'KR' || c === 'KP') return y < 1960 || c === 'KP' ? 'Rice or barley, kimchi, and soup' : 'Rice, kimchi, soup and banchan; ramyeon at night';
  if (SOUTH_ASIA.includes(c)) return y < 1970 ? (rich ? 'Rice or roti, dal, vegetables, ghee and sweets' : 'Rice or millet, dal and a vegetable, when there is enough') : 'Rice or roti, dal and sabzi; street snacks and tea';
  if (SEA.includes(c)) return 'Rice, fish sauce or sambal, vegetables, and fish';
  if (LATAM.includes(c)) return ['AR', 'UY'].includes(c) ? 'Beef, bread and maté' : ['BR'].includes(c) ? 'Rice and black beans, farofa, and coffee' : ['PE', 'BO', 'EC'].includes(c) ? 'Potatoes, maize, quinoa and chilli' : 'Maize tortillas, beans, chilli and rice';
  if (MIDEAST.includes(c)) return 'Flatbread, beans or lentils, rice, yoghurt and tea';
  return y < 1960 ? 'Maize, millet or cassava porridge with a stew of greens' : 'Maize or cassava, rice, a stew, and bread from the town';
}

/* ------------------------------------------------------------------ */
/* New ways of eating                                                 */
/* ------------------------------------------------------------------ */

/**
 * The first self-service supermarket in the country (approximately, where noted).
 * Approximation: dates for CA, AU, DE, NL, SE, ES, MX, BR, AR, ZA, KR, CN, IN and the Soviet universam are the decade's best estimate.
 */
export const SUPERMARKET = { US: 1930, CA: 1935, GB: 1951, IE: 1960, AU: 1960, NZ: 1958, FR: 1957, DE: 1957, IT: 1957, NL: 1953, BE: 1957, SE: 1953, DK: 1955, NO: 1955, ES: 1959, PT: 1970, JP: 1953, MX: 1958, BR: 1953, AR: 1960, CL: 1957, ZA: 1960, KR: 1971, TW: 1970, CN: 1990, IN: 2000, RU: 1965, PH: 1970, TR: 1975 };

/** McDonald's first restaurant by country: [opened, closed?]. */
export const MCDONALDS = {
  US: [1955], CA: [1967], PR: [1967], JP: [1971], AU: [1971], DE: [1971], NL: [1971], FR: [1972], SE: [1973], GB: [1974],
  HK: [1975], CH: [1976], NZ: [1976], IE: [1977], AT: [1977], BE: [1978], BR: [1979], SG: [1979], ES: [1981], DK: [1981],
  PH: [1981], MY: [1982], NO: [1983], TW: [1984], FI: [1984], IT: [1985], MX: [1985], TH: [1985], VE: [1985], AR: [1986],
  TR: [1986], KR: [1988], HU: [1988], RS: [1988], RU: [1990, 2022], CN: [1990], CL: [1990], GR: [1991], PT: [1991], ID: [1991],
  PL: [1992], CZ: [1992], MA: [1992], IL: [1993], SA: [1993], IS: [1993, 2009], EG: [1994], ZA: [1995], CO: [1995], BY: [1996, 2022],
  IN: [1996], PE: [1996], UA: [1997], BO: [1997, 2002], PK: [1998], VN: [2014], KZ: [2016, 2023],
};
export const mcdonaldsHere = (state) => { const m = MCDONALDS[cc(state)]; const y = yearNow(state); return Boolean(m && y >= m[0] && (m[1] == null || y < m[1])); };

const firstMcText = (state) => {
  const c = cc(state);
  if (c === 'RU') return 'Pushkin Square, January 1990: thirty thousand people in the queue, a Big Mac for half a day\'s wages, and smiling staff, which was the strangest thing of all.';
  if (c === 'CN') return 'The first McDonald\'s, in Shenzhen: families in their best clothes, and a photograph with Ronald McDonald.';
  if (c === 'IN') return 'McDonald\'s, without beef: the Maharaja Mac, made of chicken.';
  if (c === 'HU' || c === 'RS') return 'The first McDonald\'s behind the Iron Curtain: a queue round the block for a hamburger from the West.';
  if (c === 'US') return 'Ray Kroc\'s McDonald\'s: fifteen-cent hamburgers, golden arches, and no waiting.';
  return 'McDonald\'s has opened here: golden arches, a hamburger in a paper wrapper, and the queue of the curious.';
};

/** id: { year, where?, text, icon } — once a life each, when you're 8 or older. */
const NEW_WAYS = [
  { id: 'supermarket', icon: '🛒', when: (s, y) => SUPERMARKET[cc(s)] != null && y >= SUPERMARKET[cc(s)], text: (s, y) => (cc(s) === 'RU' ? 'A universam has opened: self-service, a wire basket, and the same empty shelves.' : cc(s) === 'US' && y < 1940 ? 'King Kullen-style: a supermarket has opened, a great barn of groceries where you fill your own basket and pay at the till.' : y < 1975 ? 'A self-service supermarket has opened: a wire basket, everything on open shelves, and no grocer to fetch it for you. The corner shop worries.' : 'A big supermarket has opened at the edge of town; the market stalls feel it.') },
  { id: 'tvDinner', icon: '📺', when: (s, y) => cc(s) === 'US' && y >= 1954 && y <= 1975, text: () => 'The Swanson TV dinner (since 1953): turkey, cornbread stuffing, peas and sweet potatoes in an aluminium tray, eaten in front of the set.' },
  { id: 'fishFingers', icon: '🐟', when: (s, y) => ['GB', 'IE'].includes(cc(s)) && y >= 1955 && y <= 1975, text: () => 'Fish fingers, from the frozen cabinet at the grocer\'s (Birds Eye, 1955): the children\'s favourite tea.' },
  { id: 'instantNoodles', icon: '🍜', when: (s, y) => ['JP', 'KR', 'TW', 'HK'].includes(cc(s)) && y >= (cc(s) === 'JP' ? 1958 : 1963), text: (s) => (cc(s) === 'JP' ? 'Chikin Ramen (1958): instant noodles, ready in three minutes with hot water. Cup Noodle followed in 1971.' : 'Instant ramyeon (since 1963): a packet of noodles and a spice sachet, a meal for a few coins.') },
  { id: 'mcdonalds', icon: '🍔', when: (s) => mcdonaldsHere(s), text: (s) => firstMcText(s) },
];

/* ------------------------------------------------------------------ */
/* Eating out                                                         */
/* ------------------------------------------------------------------ */

/** id: { label, icon, from, until, where?, cost, stats, text } — once a year each. */
export const TREATS = {
  fishChips: { label: 'Fish and chips', icon: '🐟', from: 1860, until: 9999, where: (s) => ['GB', 'IE', 'AU', 'NZ'].includes(cc(s)), cost: 12, stats: { happiness: 3 }, text: (y) => (y < 1990 ? 'Fish and chips wrapped in yesterday\'s newspaper, eaten on the walk home.' : 'Fish and chips from the chippy, salt and vinegar.') },
  automat: { label: 'The Automat', icon: '🪙', from: 1902, until: 1991, where: (s) => cc(s) === 'US', cost: 8, stats: { happiness: 3 }, text: 'Horn & Hardart\'s Automat: a nickel in the slot, a little glass door, and a slice of pie.' },
  diner: { label: 'The diner', icon: '🥞', from: 1925, until: 9999, where: (s) => cc(s) === 'US', cost: 15, stats: { happiness: 3 }, text: 'A booth at the diner: eggs any style, bottomless coffee, and a waitress who calls you "hon".' },
  tvDinner: { label: 'A TV dinner', icon: '📺', from: 1954, until: 9999, where: (s) => cc(s) === 'US', cost: 6, stats: { happiness: 2, stress: -2, health: -1 }, text: 'A TV dinner in its foil tray, eaten in front of the set.' },
  ramen: { label: 'A bowl of instant noodles', icon: '🍜', from: 1958, until: 9999, where: (s) => ['JP', 'KR', 'TW', 'HK', 'CN'].includes(cc(s)) && yearNow(s) >= ({ JP: 1958, KR: 1963 }[cc(s)] ?? 1975), cost: 2, stats: { happiness: 2, health: -1 }, text: 'Hot water, three minutes, and a bowl of instant noodles at midnight.' },
  street: { label: 'Something from a street stall', icon: '🍢', from: 1800, until: 9999, where: (s) => [...SOUTH_ASIA, ...SEA, ...LATAM, ...MIDEAST, 'CN', 'NG', 'GH', 'KE', 'ET'].includes(cc(s)), cost: 3, stats: { happiness: 3 }, text: (y, s) => ({ IN: 'Pani puri and a glass of chai from a stall on the corner.', MX: 'Tacos al pastor from a stand, standing up.', CN: 'Jianbing from a cart, folded hot.', TH: 'Noodles from a cart, eaten on a plastic stool.', TR: 'A simit and a glass of tea from a seller on the street.', EG: 'Ful and ta\'meya from a cart in the morning.' }[cc(s)] ?? 'Hot food from a street stall, eaten where you stood.') },
  mcdonalds: { label: 'McDonald\'s', icon: '🍔', from: 1955, until: 9999, where: (s) => mcdonaldsHere(s), cost: 10, stats: { happiness: 3, health: -1 }, text: 'A burger, fries and a shake under the golden arches.' },
  restaurant: { label: 'Dinner at a restaurant', icon: '🍽️', from: 1800, until: 9999, minAge: 14, cost: 90, stats: { happiness: 5 }, text: (y) => (y < 1900 ? 'Dinner at a restaurant, the new French way: a menu, and a table of your own.' : y < 1960 ? 'Dinner out, with a waiter in a white jacket and a prawn cocktail to start.' : y < 2000 ? 'Dinner out: a candle in a Chianti bottle, and black forest gateau.' : 'Dinner out: small plates, a long wine list.') },
};
export function treatsNow(state) {
  const y = yearNow(state);
  return Object.entries(TREATS).filter(([, t]) => y >= t.from && y < t.until && (!t.where || t.where(state)) && state.character.age >= (t.minAge ?? 5)).map(([id, t]) => ({ id, ...t }));
}
export const treatCost = (state, t) => Math.round(t.cost * priceLevel(state));

function eat(ctx, id) {
  const { state } = ctx;
  const t = treatsNow(state).find((x) => x.id === id);
  if (!t) return ctx.toast('Not here, not now', 'warn');
  if (state.yearly[`food.${id}`]) return ctx.toast('Once a year', 'warn');
  if (!ctx.spend(treatCost(state, t), t.label, { allowDebt: t.cost <= 15 })) return ctx.toast('Not enough cash', 'warn');
  state.yearly[`food.${id}`] = 1;
  for (const [k, v] of Object.entries(t.stats)) ctx.stat(k, v);
  const f = ensure(state);
  // The first time at McDonald's in a country where it was news.
  if (id === 'mcdonalds' && !f.first.mcdonalds) { f.first.mcdonalds = yearNow(state); return ctx.log(firstMcText(state), t.icon, 'good'); }
  ctx.log(typeof t.text === 'function' ? t.text(yearNow(state), state) : t.text, t.icon, 'good');
}

/* ------------------------------------------------------------------ */
/* The year                                                           */
/* ------------------------------------------------------------------ */

function yearly(ctx) {
  const { state } = ctx;
  if (!state.character.alive || !state.era) return;
  const f = ensure(state);
  const y = yearNow(state);
  const a = state.character.age;
  const r = rationNow(state);
  if (r) {
    if (f.ration?.id !== r.id) {
      f.ration = { id: r.id, since: y };
      if (a >= 5) ctx.log(rationText(state, r), '📕', 'info');
    }
    if (r.happy) ctx.stat('happiness', r.happy);
    const h = r.health?.(y, state) ?? 0;
    if (h) ctx.stat('health', h);
    // Once per ration, the black market (where no other module already asks).
    const covered = r.covered?.length && y >= r.covered[0] && y <= r.covered[1];
    if (r.black && a >= 16 && !covered && !f.black[r.id] && !state.prompts.some((p) => p.type?.startsWith('foodDay.')) && rngOf(state).chance(0.35)) {
      f.black[r.id] = y;
      ctx.prompt({
        type: 'foodDay.black', icon: '🕶️', title: 'Off the Ration',
        text: `${rationText(state, r)} There is always ${r.black}.`,
        options: [
          { id: 'buy', label: '🥩 Buy off the ration', hint: 'Dear, and risky', illegal: 'black-market dealing' },
          { id: 'barter', label: '🧺 Trade and grow your own', hint: 'A plot, a hen, a swap with the neighbours' },
          { id: 'queue', label: '📕 Stick to the ration', hint: 'Queue, and make do' },
        ],
        data: { id: r.id },
      });
    }
  } else if (f.ration) {
    const was = RATIONING.find((x) => x.id === f.ration.id);
    if (was && was.id !== 'in' && was.id !== 'eg' && a >= 5) ctx.log(`The end of ${was.name}: you can buy what you can afford again.`, '🎉', 'good');
    f.ration = null;
  }
  // New ways of eating, once a life each.
  if (a >= 8) {
    for (const n of NEW_WAYS) {
      if (f.seen[n.id] || !n.when(state, y)) continue;
      // Born into it: no news for you.
      if (n.id === 'supermarket' && y - SUPERMARKET[cc(state)] > a - 8) { f.seen[n.id] = y; continue; }
      if (n.id === 'mcdonalds' && y - MCDONALDS[cc(state)][0] > a - 8) { f.seen[n.id] = y; continue; }
      if (n.id === 'instantNoodles' && y - (cc(state) === 'JP' ? 1958 : 1963) > a - 8) { f.seen[n.id] = y; continue; }
      f.seen[n.id] = y;
      ctx.log(n.text(state, y), n.icon, 'info');
      break;
    }
  }
}

export const FoodOfTheDayModule = {
  id: 'foodDay',
  order: 90.7,
  onAgeUp: yearly,
  actions: { eat },
  resolvers: {
    black(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 7);
      if (optionId === 'buy') {
        if (!ctx.spend(Math.round(250 * priceLevel(state)), 'Food off the ration', { allowDebt: true })) return;
        ctx.stat('happiness', 3);
        ctx.stat('health', 1);
        if (rng.chance(0.12)) {
          ctx.spend(Math.round(600 * priceLevel(state)), 'Fined for buying on the black market', { allowDebt: true });
          ctx.stat('stress', 6);
          return ctx.log('An inspector caught the seller with your name in his book. A fine, and your name in the paper.', '🚔', 'bad');
        }
        return ctx.log('Meat, butter, real coffee. You didn\'t ask where it came from, and nobody asked you.', '🥩', 'good');
      }
      if (optionId === 'barter') { ctx.stat('fitness', 2); ctx.stat('health', 1); return ctx.log('A vegetable plot, a hen in the yard, and swaps over the fence: you ate a little better than the ration.', '🧺', 'good'); }
      ctx.stat('happiness', -1);
      return ctx.log('You stuck to the ration and stood in the queues.', '📕', 'info');
    },
  },
};

export const foodDayOf = (state) => state.foodDay ?? null;
export const rationLine = (state) => { const r = rationNow(state); return r ? { name: r.name, text: rationText(state, r) } : null; };
