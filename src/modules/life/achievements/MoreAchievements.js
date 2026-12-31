/**
 * The wider set of achievements, by category, merged into ACHIEVEMENTS (life/Achievements.js) and
 * checked every year like the rest. Each may carry:
 *
 *   cat        survival · history · places · careers · family · rare · legacy (the gallery's shelves)
 *   progress   (state) → [done, of], for the gallery's bar
 *   hidden     shown as "???" until unlocked (the rare ones)
 *   once       earned once ever, not again in each later life (every legacy one is)
 *
 *   Survival   be there, every year, through a siege, a blitz, a famine, a war (Footprints.js counts
 *              the years you were in the right place).
 *   History    be there, old enough to know, when something happened: an armistice, a revolution, a
 *              colony's independence (one for every country that won it, read from the game's own
 *              history of foreign rule, world/Eras.js COLONIES).
 *   Places     countries, continents, cities, the great migrations, the Olympic host cities.
 *   Careers    ranks and trades: sergeant in three forces, pit boy to managing director.
 *   Family     the generations.
 *   Legacy     across lives, from the ledger (Ledger.js): lives played, countries born in, streaks.
 *
 * Dates are the real ones; where a city stands in for a wider area it says so.
 */
import { HISTORY, yearsAt, CONTINENT_OF } from './Footprints.js';
import { withThisLife, challengeLog, sergeantForces } from './Ledger.js';
import { dailyStreak } from './ChallengeLives.js';
import { COLONIES, isColonialRule } from '../../world/Eras.js';
import { COUNTRIES } from '../../world/Countries.js';
import { REGIONS } from '../Regions.js';

const fp = (s) => s.footprints ?? {};
const count = (o) => Object.keys(o ?? {}).length;
const yr = (s) => (s.character.birthYear ?? 0) + s.character.age;
const cc = (s) => s.character.countryId ?? 'US';
const birthCc = (s) => fp(s).born?.cc ?? s.migration?.birthCountry ?? cc(s);
const people = (s) => s.people?.list ?? [];
const jobsOf = (s) => [...(s.career?.history ?? []), s.career?.job].filter(Boolean);
const tours = (s) => [...(s.military?.history ?? []), s.military?.service].filter(Boolean);
const moves = (s) => (s.migration?.history ?? []).map((h) => ({ ...h, year: (s.character.birthYear ?? 0) + (h.age ?? 0) }));
const name = (c) => COUNTRIES[c]?.name ?? c;
const city = (r) => (REGIONS[r]?.name ?? r).replace(/,.*$/, '');
const list = (text) => text.split(' ');

const OUT = {};
/** Add one achievement (id must be new). */
const add = (id, cat, tier, icon, title, desc, test, extra = {}) => { OUT[id] = { name: title, icon, tier, desc, cat, test, ...extra }; };
/** progress helper: [n, of] capped */
const prog = (n, of) => [Math.min(n, of), of];

/* ---------------------------------------------------------------- living through it */

/**
 * A history event: present (and alive) for every year from `from` to `to`, in `where`
 * ({ cc: null | [cities] }), at least `minAge` in the first year.
 */
function event(id, cat, tier, icon, title, desc, from, to, where, minAge = 0, extra = {}) {
  HISTORY.push({ id, from, to, where, minAge });
  const span = to - from + 1;
  add(id, cat, tier, icon, title, desc, (s) => yearsAt(s, id) >= span, { progress: span > 1 ? (s) => prog(yearsAt(s, id), span) : undefined, ...extra });
}
const W = (...ccs) => Object.fromEntries(ccs.map((c) => [c, null]));
const C = (c, ...cities) => ({ [c]: cities });

// Survival
event('blitz', 'survival', 'silver', '🔥', 'Survive the Blitz', 'Live in a British city the Luftwaffe bombed through the Blitz, September 1940 to May 1941 (London, Birmingham, Manchester, Glasgow, Belfast or Cardiff).', 1940, 1941, C('GB', 'london', 'birmingham', 'manchester', 'glasgow', 'belfast', 'cardiff'));
event('leningrad', 'survival', 'gold', '🕯️', 'Live through the Siege of Leningrad', 'Be in Leningrad for all 872 days of the siege, September 1941 to January 1944.', 1941, 1944, C('RU', 'stpetersburg'));
event('stalingrad', 'survival', 'gold', '❄️', 'Stalingrad', 'Be in Stalingrad through the battle for the city, August 1942 to February 1943.', 1942, 1943, C('RU', 'volgograd'));
event('warsawOccupied', 'survival', 'gold', '🕯️', 'Warsaw Under Occupation', 'Live in Warsaw from the German invasion of 1939 to the liberation in January 1945, through the Ghetto rising of 1943 and the Uprising of 1944.', 1939, 1945, C('PL', 'warsaw'));
event('parisOccupied', 'survival', 'silver', '🗼', 'Paris Under the Occupation', 'Live in Paris from June 1940 to the Liberation in August 1944.', 1940, 1944, C('FR', 'paris'));
event('hungerWinter', 'survival', 'silver', '🥔', 'The Hunger Winter', 'Live through the Hunger Winter of 1944–45 in the occupied west of the Netherlands.', 1944, 1945, C('NL', 'amsterdam', 'rotterdam', 'thehague', 'utrecht'));
event('maltaSiege', 'survival', 'gold', '✠', 'George Cross Island', 'Live on Malta through the siege of 1940–42; the King awarded the whole island the George Cross in April 1942.', 1940, 1942, W('MT'));
event('berlinBombs', 'survival', 'silver', '🏚️', 'Berlin, 1943–45', 'Live in Berlin through the bombing and the battle for the city.', 1943, 1945, C('DE', 'berlin'));
event('hamburgFirestorm', 'survival', 'silver', '🔥', 'Operation Gomorrah', 'Be in Hamburg in July 1943, when the raids raised a firestorm.', 1943, 1943, C('DE', 'hamburg'));
event('tokyoRaids', 'survival', 'silver', '🔥', 'Tokyo Under the Raids', 'Live in Tokyo through the air raids of 1944–45, the firebombing of March 1945 among them.', 1944, 1945, C('JP', 'tokyo'));
event('sarajevo', 'survival', 'gold', '🕯️', 'The Siege of Sarajevo', 'Live in Sarajevo through the siege, April 1992 to February 1996, the longest of a capital city in modern war.', 1992, 1996, C('BA', 'sarajevo'));
event('lebanonWar', 'survival', 'gold', '🌲', 'Fifteen Years', 'Live in Lebanon through the whole of the civil war, 1975 to 1990.', 1975, 1990, W('LB'));
event('spanishCivilWar', 'survival', 'silver', '⚔️', 'Through the Civil War', 'Live in Spain through the Civil War, July 1936 to April 1939.', 1936, 1939, W('ES'));
event('madridSiege', 'survival', 'gold', '🛡️', '¡No Pasarán!', 'Live in Madrid through the siege, November 1936 to March 1939.', 1936, 1939, C('ES', 'madrid'));
event('russianCivilWar', 'survival', 'silver', '🚩', 'Revolution and Civil War', 'Live in Russia from the revolutions of 1917 to the end of the civil war in 1922.', 1917, 1922, W('RU'));
event('irishWars', 'survival', 'silver', '☘️', 'The Troubled Years', 'Live in Ireland through the War of Independence and the Civil War, 1919 to 1923.', 1919, 1923, W('IE'));
event('koreanWar', 'survival', 'silver', '🏔️', 'The Korean War', 'Live in Korea through the war, June 1950 to the armistice of July 1953.', 1950, 1953, W('KR', 'KP'));
// Approximation: 1955 (the founding of the Republic of Vietnam and the first US advisers' command) to the fall of Saigon.
event('vietnamWar', 'survival', 'gold', '🚁', 'The Long War', 'Live in Vietnam through the war, from 1955 to the fall of Saigon in April 1975.', 1955, 1975, W('VN'));
event('biafra', 'survival', 'gold', '🌍', 'Biafra', 'Live in the east of Nigeria through the civil war, July 1967 to January 1970 (Enugu, Port Harcourt, Nsukka, Bori).', 1967, 1970, C('NG', 'enugu', 'portharcourt', 'nsukka', 'bori'));
event('algerianWar', 'survival', 'silver', '🌙', 'The Algerian War', 'Live in Algeria through the war of independence, November 1954 to July 1962.', 1954, 1962, W('DZ'));
event('culturalRevolution', 'survival', 'gold', '📕', 'Ten Years of Turmoil', 'Live in China through the Cultural Revolution, 1966 to 1976.', 1966, 1976, W('CN'));
event('greatFamineCN', 'survival', 'gold', '🌾', 'The Three Hard Years', 'Live in China through the great famine of 1959 to 1961.', 1959, 1961, W('CN'));
event('holodomor', 'survival', 'gold', '🌾', 'The Holodomor', 'Live in Ukraine through the famine of 1932–33.', 1932, 1933, W('UA'));
event('irishFamine', 'survival', 'gold', '🥔', 'An Gorta Mór', 'Live in Ireland through the Great Famine, 1845 to 1852.', 1845, 1852, W('IE'));
event('bengalFamine', 'survival', 'gold', '🍚', 'The Bengal Famine', 'Be in Bengal in 1943, the year of the famine (Calcutta, Bankura, Darjeeling, or East Bengal).', 1943, 1943, { IN: ['kolkata', 'bankura', 'darjeeling'], BD: null });
event('greatDepression', 'survival', 'silver', '🍲', 'Through the Depression', 'Live in America through the Great Depression, 1929 to 1939, old enough to know it.', 1929, 1939, W('US'), 10);
event('dustBowl', 'survival', 'silver', '🌪️', 'Next Year Country', 'Live on the Texas Panhandle through the Dust Bowl years, 1931 to 1939.', 1931, 1939, C('US', 'amarillo'));
event('hyperinflation', 'survival', 'bronze', '💸', 'Wheelbarrows of Marks', 'Be in Germany, old enough to shop, through the hyperinflation of 1922–23.', 1922, 1923, W('DE'), 12);
event('spanishFlu', 'survival', 'bronze', '😷', 'The Great Influenza', 'Live through the influenza pandemic of 1918–19.', 1918, 1919, null);
event('troubles', 'survival', 'gold', '🕊️', 'Through the Troubles', 'Live in Northern Ireland through the Troubles, 1969 to the Good Friday Agreement of 1998 (Belfast, Enniskillen, Omagh).', 1969, 1998, C('GB', 'belfast', 'enniskillen', 'omagh'));
event('dividedBerlin', 'survival', 'gold', '🧱', 'The Divided City', 'Live in Berlin for the whole life of the Wall, August 1961 to November 1989.', 1961, 1989, C('DE', 'berlin'));
event('greekCivilWar', 'survival', 'silver', '⛰️', 'The Greek Civil War', 'Live in Greece through the civil war, 1946 to 1949.', 1946, 1949, W('GR'));
event('winterWar', 'survival', 'silver', '❄️', 'The Winter War', 'Be in Finland through the Winter War, November 1939 to March 1940.', 1939, 1940, W('FI'));
event('shanghaiWar', 'survival', 'silver', '🏮', 'Shanghai, 1937–45', 'Live in Shanghai from the battle of 1937 to the Japanese surrender in 1945.', 1937, 1945, C('CN', 'shanghai'));
event('hkOccupied', 'survival', 'silver', '🌊', 'Three Years and Eight Months', 'Live in Hong Kong through the Japanese occupation, December 1941 to August 1945.', 1941, 1945, W('HK'));
event('syonan', 'survival', 'silver', '🌴', 'Syonan-to', 'Live in Singapore through the Japanese occupation, February 1942 to September 1945.', 1942, 1945, W('SG'));
event('philippinesOccupied', 'survival', 'silver', '🌴', 'The Occupation Years', 'Live in the Philippines through the Japanese occupation, 1942 to 1945.', 1942, 1945, W('PH'));
event('khmerRouge', 'survival', 'gold', '🕯️', 'Year Zero', 'Live in Cambodia through the rule of the Khmer Rouge, April 1975 to January 1979.', 1975, 1979, W('KH'));
event('rwanda1994', 'survival', 'gold', '🕯️', 'Kwibuka', 'Live in Rwanda through 1994, the year of the genocide against the Tutsi.', 1994, 1994, W('RW'));
event('iranIraqWar', 'survival', 'silver', '🪖', 'The Imposed War', 'Live in Iran or Iraq through the war of 1980 to 1988.', 1980, 1988, W('IR', 'IQ'));
event('afghanWar', 'survival', 'silver', '🏔️', 'The Soviet War', 'Live in Afghanistan through the Soviet war, December 1979 to February 1989.', 1979, 1989, W('AF'));
event('greatWarHome', 'survival', 'silver', '🌺', 'Four Years on the Western Front', 'Live in France or Belgium through the whole of the Great War, 1914 to 1918.', 1914, 1918, W('FR', 'BE'));
event('missileCrisis', 'survival', 'bronze', '🚀', 'Thirteen Days', 'Be in America or Cuba, old enough to understand, during the Cuban Missile Crisis of October 1962.', 1962, 1962, W('US', 'CU'), 10);
// Internal counters for London in both wars (the rare one below).
HISTORY.push({ id: 'ww1London', from: 1914, to: 1918, where: C('GB', 'london') }, { id: 'ww2London', from: 1939, to: 1945, where: C('GB', 'london') });

// History: there, and old enough to know.
event('armistice', 'history', 'bronze', '🌺', 'The Eleventh Hour', 'Be in one of the Allied nations, at least eight, for the Armistice of 11 November 1918.', 1918, 1918, W('GB', 'FR', 'US', 'BE', 'IT', 'CA', 'AU', 'NZ'), 8);
event('veDay', 'history', 'bronze', '🎉', 'VE Day', 'Be in one of the Allied nations, at least six, on VE Day, 8 May 1945.', 1945, 1945, W('GB', 'FR', 'US', 'CA', 'AU', 'NZ', 'NL', 'BE', 'NO', 'DK'), 6);
event('vjDay', 'history', 'bronze', '🎉', 'VJ Day', 'Be in one of the Allied nations in the Pacific war, at least six, when Japan surrendered in August 1945.', 1945, 1945, W('US', 'AU', 'NZ', 'GB', 'IN', 'CN', 'PH'), 6);
event('partition', 'history', 'silver', '🚂', 'The Line Through Punjab', 'Be in British India, at least five, when it was partitioned in August 1947.', 1947, 1947, W('IN', 'PK', 'BD'), 5);
event('liberationWar', 'history', 'silver', '🇧🇩', 'Joy Bangla', 'Be in East Pakistan, at least eight, in 1971, the year of the Liberation War.', 1971, 1971, W('BD'), 8);
event('hkHandover', 'history', 'bronze', '🌺', 'The Handover', 'Be in Hong Kong, at least ten, when sovereignty passed to China on 1 July 1997.', 1997, 1997, W('HK'), 10);
event('macauHandover', 'history', 'bronze', '🪷', 'The Last Colony in Asia', 'Be in Macau, at least ten, when Portugal handed it to China on 20 December 1999.', 1999, 1999, W('MO'), 10);
event('fallOfSaigon', 'history', 'silver', '🚁', 'The Fall of Saigon', 'Be in Saigon, at least ten, in April 1975.', 1975, 1975, C('VN', 'hcmc'), 10);
event('iranRevolution', 'history', 'bronze', '✊', 'The Revolution of 1979', 'Be in Iran, at least ten, in 1979.', 1979, 1979, W('IR'), 10);
event('velvetRevolution', 'history', 'bronze', '🔑', 'The Velvet Revolution', 'Be in Czechoslovakia, at least ten, in November 1989, when the keys were jingled in Wenceslas Square.', 1989, 1989, W('CZ', 'SK'), 10);
event('singingRevolution', 'history', 'silver', '🎶', 'The Singing Revolution', 'Live in the Baltic states, at least ten, from 1988 to independence in 1991.', 1988, 1991, W('EE', 'LV', 'LT'), 10);
event('solidarity', 'history', 'silver', '✊', 'Solidarność', 'Live in Poland, grown up, from the Gdańsk strikes of August 1980 to the elections of June 1989.', 1980, 1989, W('PL'), 15);
event('sovietEnd', 'history', 'bronze', '🚩', 'The Red Flag Comes Down', 'Be in the Soviet Union, at least ten, when it came to an end in December 1991.', 1991, 1991, W('RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ'), 10);
event('reunification', 'history', 'bronze', '🇩🇪', 'Unity Day', 'Be in Germany, at least ten, when it was reunified on 3 October 1990.', 1990, 1990, W('DE'), 10);
event('mandelaFree', 'history', 'bronze', '✊', 'Long Walk to Freedom', 'Be in South Africa, at least ten, when Nelson Mandela walked free on 11 February 1990.', 1990, 1990, W('ZA'), 10);
event('millennium', 'history', 'bronze', '🎆', 'The Millennium', 'Be old enough to remember seeing in the year 2000.', 2000, 2000, null, 8);
event('greatExhibition', 'history', 'bronze', '🏛️', 'The Crystal Palace', 'Be in London, at least six, for the Great Exhibition of 1851.', 1851, 1851, C('GB', 'london'), 6);
event('expo1889', 'history', 'bronze', '🗼', 'The Iron Lady', 'Be in Paris, at least six, for the Exposition Universelle of 1889, the year the Eiffel Tower opened.', 1889, 1889, C('FR', 'paris'), 6);
event('whiteCity', 'history', 'bronze', '🎡', 'The White City', 'Be in Chicago, at least six, for the World\'s Columbian Exposition of 1893 and its first Ferris wheel.', 1893, 1893, C('US', 'chicago'), 6);
event('festivalOfBritain', 'history', 'bronze', '🎪', 'Festival of Britain', 'Be in London, at least six, for the Festival of Britain on the South Bank, 1951.', 1951, 1951, C('GB', 'london'), 6);
event('expo67', 'history', 'bronze', '🎡', 'Expo 67', 'Be in Montreal, at least six, for Expo 67.', 1967, 1967, C('CA', 'montreal'), 6);
event('wembley66', 'history', 'bronze', '⚽', 'They Think It\'s All Over', 'Be in London, at least six, in the summer England won the World Cup at Wembley (30 July 1966).', 1966, 1966, C('GB', 'london'), 6);
event('maracanazo', 'history', 'bronze', '⚽', 'The Maracanazo', 'Be in Rio de Janeiro, at least six, for the 1950 World Cup and the final-round match Uruguay won at the Maracanã.', 1950, 1950, C('BR', 'riodejaneiro'), 6);
event('swingingLondon', 'history', 'bronze', '🎸', 'Swinging London', 'Be in London, a teenager or older, through the second half of the 1960s (1965–69).', 1965, 1969, C('GB', 'london'), 15);
event('summerOfLove', 'history', 'bronze', '🌼', 'The Summer of Love', 'Be in San Francisco, at least fifteen, in 1967.', 1967, 1967, C('US', 'sf'), 15);

/* ---------------------------------------------------------------- independence, one per country */

/** Not sovereign states today, though their rulers changed: dependencies, overseas departments, special regions. */
const NOT_SOVEREIGN = new Set(list('HK MO BM FO GG GI GL JE KY PR AI AS AW CK CW EH FK GF GP GU MP MQ MS NC PF RE SH SX TC VG VI YT BL BQ CC CX IO MF NF NU PM PN TK VA WF PS'));
for (const [c, stages] of Object.entries(COLONIES)) {
  if (!COUNTRIES[c] || NOT_SOVEREIGN.has(c)) continue;
  const ruled = stages.filter((st) => isColonialRule(c, st));
  if (!ruled.length) continue;
  const last = ruled.at(-1);
  const when = typeof last.until === 'number' ? ` (historically ${last.until})` : '';
  add(`freedom_${c}`, 'history', 'bronze', COUNTRIES[c].flag ?? '🎆', `Freedom: ${name(c)}`, `Be in ${name(c)}, at least eight, when it threw off colonial rule${when}.`, (s) => (fp(s).freed?.[c] ?? -1) >= 8);
}

/* ---------------------------------------------------------------- places */

for (const [n, tier] of [[2, 'bronze'], [3, 'bronze'], [5, 'silver'], [7, 'silver'], [10, 'gold']]) add(`countries${n}`, 'places', tier, '🧭', `Live in ${n === 2 ? 'Two' : n === 3 ? 'Three' : n === 5 ? 'Five' : n === 7 ? 'Seven' : 'Ten'} Countries`, `Live in ${n} different countries in one life.`, (s) => count(fp(s).cc) >= n, { progress: (s) => prog(count(fp(s).cc), n) });
for (const [n, tier] of [[3, 'silver'], [5, 'gold']]) add(`continents${n}`, 'places', tier, '🌐', `${n} Continents`, `Live on ${n} continents in one life.`, (s) => count(fp(s).cont) >= n, { progress: (s) => prog(count(fp(s).cont), n) });
for (const [n, tier] of [[5, 'bronze'], [10, 'silver']]) add(`cities${n}`, 'places', tier, '🏙️', `${n} Towns and Cities`, `Live in ${n} different towns or cities in one life.`, (s) => count(fp(s).regions) >= n, { progress: (s) => prog(count(fp(s).regions), n) });
const UK = { england: list('london manchester birmingham cornwall kendal lincoln oxford cambridge hexham barnstaple thetford skipton'), scotland: list('edinburgh glasgow fortwilliam inverness stornoway oban dumfries'), wales: list('cardiff aberystwyth brecon llandudno'), ni: list('belfast enniskillen omagh') };
add('fourNations', 'places', 'silver', '🇬🇧', 'All Four Nations', 'Live in England, Scotland, Wales and Northern Ireland in one life.', (s) => Object.values(UK).every((rs) => rs.some((r) => fp(s).regions?.[r])), { progress: (s) => prog(Object.values(UK).filter((rs) => rs.some((r) => fp(s).regions?.[r])).length, 4) });
const EAST = list('nyc boston philadelphia dc miami charlotte raleigh norfolk jacksonvillefl atlanta');
const WEST = list('sf losangeles sandiego seattle portland tacoma');
add('coastToCoast', 'places', 'bronze', '🇺🇸', 'Coast to Coast', 'Live on both coasts of America: a city on the Atlantic side and one on the Pacific.', (s) => EAST.some((r) => fp(s).regions?.[r]) && WEST.some((r) => fp(s).regions?.[r]));
add('colonyToFree', 'places', 'gold', '🕊️', 'Born a Subject, Died a Citizen', 'Be born in a colony, and die in the same country, free.', (s) => !s.character.alive && Boolean(fp(s).born?.colony) && cc(s) === fp(s).born.cc && !fp(s).colonial);
add('neverLeft', 'places', 'silver', '🏡', 'Never Left Home', 'Live to 90 in the town you were born in, and never live anywhere else.', (s) => s.character.age >= 90 && !fp(s).born?.late && count(fp(s).cc) === 1 && count(fp(s).regions) === 1);
const movedTo = (s, to, from = null, y0 = 0, y1 = 9999) => moves(s).some((m) => to.includes(m.to) && (!from || from.includes(m.from)) && m.year >= y0 && m.year <= y1);
// Approximation: any move to America in these years counts, though not every arrival came through New York.
add('ellisIsland', 'places', 'silver', '🗽', 'Through Ellis Island', 'Emigrate to America in the Ellis Island years, 1892 to 1924.', (s) => movedTo(s, ['US'], null, 1892, 1924));
add('windrush', 'places', 'silver', '🚢', 'The Windrush Generation', 'Come to Britain from the Caribbean between 1948 and 1971.', (s) => movedTo(s, ['GB'], list('JM TT BB GY LC VC GD DM AG KN BS BZ MS'), 1948, 1971));
add('tenPoundPom', 'places', 'bronze', '🦘', 'Ten Pound Pom', 'Emigrate from Britain to Australia under the assisted-passage years, 1945 to 1982.', (s) => movedTo(s, ['AU'], ['GB'], 1945, 1982));
add('gastarbeiter', 'places', 'bronze', '🏭', 'Gastarbeiter', 'Come to work in West Germany in the guest-worker years, 1955 to 1973, from Italy, Spain, Greece, Turkey, Portugal, Yugoslavia, Morocco or Tunisia.', (s) => movedTo(s, ['DE'], list('IT ES GR TR PT RS HR BA SI MK ME MA TN'), 1955, 1973));
add('gulfYears', 'places', 'bronze', '🏗️', 'The Gulf Years', 'Go to work in the Gulf after the oil boom of 1973, from South Asia, the Philippines or Egypt.', (s) => movedTo(s, list('AE SA QA KW BH OM'), list('IN PK BD NP LK PH EG'), 1973));
add('aliyah', 'places', 'bronze', '✡️', 'Aliyah', 'Settle in Israel, after its founding in 1948.', (s) => movedTo(s, ['IL'], null, 1948));
const BLOC = { PL: [1948, 1989], CZ: [1948, 1989], SK: [1948, 1989], HU: [1948, 1989], RO: [1948, 1989], BG: [1948, 1989], AL: [1946, 1990], RU: [1945, 1991], UA: [1945, 1991], BY: [1945, 1991], EE: [1945, 1991], LV: [1945, 1991], LT: [1945, 1991], MD: [1945, 1991] };
const FREE_WEST = list('US CA GB IE FR DE AT CH SE NO DK FI NL BE LU IT AU NZ IL');
add('ironCurtain', 'places', 'gold', '🚪', 'Escape the Iron Curtain', 'Get out of the Soviet bloc to the West while the Iron Curtain stood.', (s) => moves(s).some((m) => BLOC[m.from] && m.year >= BLOC[m.from][0] && m.year <= BLOC[m.from][1] && FREE_WEST.includes(m.to)));
add('homeAgain', 'places', 'bronze', '🏠', 'Home Again', 'Leave the country you were born in, and come back to it.', (s) => moves(s).some((m) => m.from === birthCc(s)) && moves(s).some((m) => m.to === birthCc(s)));
add('naturalised', 'places', 'bronze', '🛂', 'Naturalised', 'Become a citizen of a country you weren\'t born in.', (s) => (s.character.citizenships ?? []).some((c) => c !== birthCc(s)));

// The Summer Olympics, in the host city that year.
const GAMES = [['athensgr', 1896], ['paris', 1900], ['london', 1908], ['stockholm', 1912], ['antwerp', 1920], ['paris', 1924], ['amsterdam', 1928], ['losangeles', 1932], ['berlin', 1936], ['london', 1948], ['helsinki', 1952], ['melbourne', 1956], ['rome', 1960], ['tokyo', 1964], ['cdmx', 1968], ['munich', 1972], ['montreal', 1976], ['moscow', 1980], ['losangeles', 1984], ['seoul', 1988], ['barcelona', 1992], ['atlanta', 1996], ['sydney', 2000], ['athensgr', 2004], ['beijing', 2008], ['london', 2012], ['riodejaneiro', 2016], ['tokyo', 2021], ['paris', 2024]];
for (const [r, y] of GAMES) {
  const country = REGIONS[r]?.country ?? 'US';
  event(`games_${r}_${y}`, 'places', 'bronze', '🏅', `Home Games: ${city(r)} ${y === 2021 ? '2020' : y}`, `Be in ${city(r)}, at least six, the year it hosted the Summer Olympics (${y}${y === 2021 ? ', the 2020 Games held a year late' : ''}).`, y, y, C(country, r), 6);
}

/* ---------------------------------------------------------------- careers */

const sergeantNow = (s) => sergeantForces(s).size > 0;
add('sergeant', 'careers', 'bronze', '🎖️', 'Sergeant', 'Make sergeant, in the forces or the police.', sergeantNow);
add('sergeantThree', 'careers', 'gold', '🎖️', 'Three Sets of Stripes', 'Make sergeant in three different forces (across all your lives).', (s) => count(withThisLife(s).sergeant) >= 3, { once: true, progress: (s) => prog(count(withThisLife(s).sergeant), 3) });
const BOTTOM = ['pitBoy', 'halfTimer', 'casual', 'cleaner', 'greenhorn', 'farmhand', 'brakeman', 'hewer'];
const TOP = /managing director|chief executive|general manager|chairman|colliery manager|mill manager|port manager/i;
add('pitToBoardroom', 'careers', 'gold', '⛏️', 'From Pit Boy to Managing Director', 'Start at the very bottom of the pit, the mill, the docks or the engine shed, and end up running the place.', (s) => {
  const jobs = jobsOf(s).sort((a, b) => (a.startAge ?? 0) - (b.startAge ?? 0));
  const first = jobs[0];
  if (!first || !BOTTOM.includes(first.levelId ?? first.rungs?.[0]?.levelId)) return false;
  return jobs.some((j) => TOP.test(j.title ?? '') || ['agent', 'director', 'portManager', 'manager', 'ceo', 'gm', 'mineManager'].includes(j.levelId) && (j.peakGrade ?? j.grade ?? 0) >= 8);
});
const ranks = (t) => [...(t.ranks ?? []).map((r) => r.code ?? ''), t.rankCode ?? ''];
add('ranker', 'careers', 'silver', '⭐', 'Commissioned from the Ranks', 'Join up in the ranks and rise to be an officer.', (s) => tours(s).some((t) => ranks(t).some((c) => /^(OR|E)-?\d/.test(c)) && ranks(t).some((c) => /^(OF|O)-?\d/.test(c))));
add('twoFlags', 'careers', 'silver', '🏳️', 'Under Two Flags', 'Serve in the armed forces of two different countries.', (s) => new Set(tours(s).map((t) => t.nation ?? 'US')).size >= 2);
const inWar = (t, re) => re.test(`${t.warId ?? ''} ${t.warOp ?? ''} ${(t.campaigns ?? []).map((c) => c.war ?? '').join(' ')}`);
const WW1 = /ww1|First World War|Great War/i;
const WW2 = /ww2|Second World War/i;
add('greatWarService', 'careers', 'silver', '🌺', 'Served in the Great War', 'Serve in your country\'s forces in the First World War.', (s) => tours(s).some((t) => inWar(t, WW1)));
add('ww2Service', 'careers', 'silver', '🪖', 'Served in the Second World War', 'Serve in your country\'s forces in the Second World War.', (s) => tours(s).some((t) => inWar(t, WW2)));
add('bothWarsService', 'careers', 'gold', '🎖️', 'Both World Wars', 'Serve in both world wars.', (s) => tours(s).some((t) => inWar(t, WW1)) && tours(s).some((t) => inWar(t, WW2)));
add('threeTours', 'careers', 'silver', '🪖', 'Three Tours', 'Complete three combat tours.', (s) => tours(s).reduce((n, t) => n + (t.combatTours ?? 0), 0) >= 3, { progress: (s) => prog(tours(s).reduce((n, t) => n + (t.combatTours ?? 0), 0), 3) });
const trades = (s) => new Set(jobsOf(s).map((j) => j.professionId).filter(Boolean)).size;
add('trades5', 'careers', 'bronze', '🧰', 'Jack of All Trades', 'Work in five different trades or professions.', (s) => trades(s) >= 5, { progress: (s) => prog(trades(s), 5) });
add('trades10', 'careers', 'silver', '🧰', 'Ten Trades', 'Work in ten different trades or professions.', (s) => trades(s) >= 10, { progress: (s) => prog(trades(s), 10) });
const yearsIn = (s) => { const by = {}; for (const j of jobsOf(s)) if (j.professionId) by[j.professionId] = (by[j.professionId] ?? 0) + Math.max(0, (j.endAge ?? s.character.age) - (j.startAge ?? s.character.age)); return Math.max(0, ...Object.values(by)); };
add('fortyYears', 'careers', 'silver', '⌛', 'Forty Years at the Trade', 'Work forty years in one trade or profession.', (s) => yearsIn(s) >= 40, { progress: (s) => prog(yearsIn(s), 40) });
const reached = (s, prof, levels) => jobsOf(s).some((j) => prof.test(j.professionId ?? '') && levels.includes(j.levelId));
add('chiefOfPolice', 'careers', 'gold', '🚓', 'Chief of Police', 'Rise to command a police force.', (s) => reached(s, /police/i, ['chief', 'ig']));
add('fireChief', 'careers', 'gold', '🚒', 'Fire Chief', 'Rise to command a fire service.', (s) => reached(s, /^(fire|stateFire|airportFire|privateFire|wildland)$/, ['chief', 'director']));
add('collieryManager', 'careers', 'silver', '⛏️', 'Colliery Manager', 'Rise from the coalface to manage a pit.', (s) => reached(s, /coalMining/, ['manager', 'agent']));
add('topLink', 'careers', 'silver', '🚂', 'Top Link', 'Drive the expresses: reach the top link of the engine shed.', (s) => reached(s, /steamRailway/, ['topLink', 'inspector', 'shedMaster', 'superintendent']));
add('skipper', 'careers', 'bronze', '🎣', 'Skipper', 'Go to sea as a greenhorn and come back as the captain.', (s) => reached(s, /fishing/, ['captain', 'fleetCaptain', 'fleetManager']));
add('managingPartner', 'careers', 'gold', '⚖️', 'Managing Partner', 'Rise to run a law firm.', (s) => reached(s, /^law$/, ['managingPartner']));
add('chiefNurse', 'careers', 'silver', '🩺', 'Chief Nursing Officer', 'Rise from the wards to lead a hospital\'s nurses.', (s) => reached(s, /nursing/i, ['cno', 'director']));
add('chiefOfMedicine', 'careers', 'gold', '🩺', 'Chief of Medicine', 'Rise to lead a hospital\'s doctors.', (s) => reached(s, /^medical$/, ['chief', 'cmo']));
add('ceo', 'careers', 'gold', '🏢', 'Corner Office', 'Become chief executive of a company.', (s) => reached(s, /corporate/, ['ceo']));
add('millDirector', 'careers', 'gold', '🏭', 'Master of the Mill', 'Rise from the mill floor to be its managing director.', (s) => reached(s, /millWork/, ['director']));
add('stillWorking80', 'careers', 'bronze', '👴', 'Still Working at 80', 'Hold a job at 80.', (s) => s.character.age >= 80 && Boolean(s.career?.job));
add('unionCard', 'careers', 'bronze', '✊', 'Card-Carrying', 'Join a trade union.', (s) => jobsOf(s).some((j) => j.unionMember));
const degreed = (s) => (s.education?.degrees ?? []).some((d) => ['bachelor', 'master', 'doctorate', 'professional'].includes(d.type));
add('firstInFamily', 'careers', 'silver', '🎓', 'First in the Family', 'Earn a degree when neither of your parents had one.', (s) => degreed(s) && people(s).filter((p) => ['mother', 'father'].includes(p.relation)).length > 0 && !people(s).some((p) => ['mother', 'father'].includes(p.relation) && ['bachelor', 'master', 'doctorate', 'professional', 'phd'].includes(p.edu)));

/* ---------------------------------------------------------------- family */

const kids = (s) => people(s).filter((p) => p.relation === 'child');
const grandkids = (s) => Math.max(people(s).filter((p) => p.relation === 'grandchild').length, kids(s).reduce((n, k) => n + (k.kids?.length ?? 0), 0));
const gen = (s) => s.lineage?.generation ?? 1;
add('fourGenerations', 'family', 'silver', '👪', 'Four Generations', 'Have a parent, a child and a grandchild alive with you at once.', (s) => s.character.alive && people(s).some((p) => ['mother', 'father'].includes(p.relation) && p.alive !== false) && kids(s).some((k) => k.alive !== false) && grandkids(s) > 0);
add('threeGenerations', 'family', 'bronze', '🌳', 'Third Generation', 'Carry one family on to a third generation you play.', (s) => gen(s) >= 3, { progress: (s) => prog(gen(s), 3) });
add('fiveGenerations', 'family', 'gold', '🌳', 'Five Generations', 'Carry one family through five generations you play.', (s) => gen(s) >= 5, { progress: (s) => prog(gen(s), 5) });
add('tenGrandchildren', 'family', 'silver', '👶', 'A Houseful of Grandchildren', 'Have ten grandchildren.', (s) => grandkids(s) >= 10, { progress: (s) => prog(grandkids(s), 10) });
add('sixChildren', 'family', 'silver', '👨‍👩‍👧‍👦', 'Half a Dozen', 'Raise six children.', (s) => kids(s).length >= 6, { progress: (s) => prog(kids(s).length, 6) });
add('thirdTime', 'family', 'bronze', '💍', 'Third Time Lucky', 'Marry three times.', (s) => people(s).filter((p) => ['spouse', 'exSpouse'].includes(p.relation) || p.wasSpouse).length >= 3);
add('dozenChildren', 'rare', 'gold', '🧺', 'Cheaper by the Dozen', 'Raise twelve children.', (s) => kids(s).length >= 12, { hidden: true });

/* ---------------------------------------------------------------- votes */

const votes = (s) => s.voter?.votes ?? [];
add('tenVotes', 'history', 'bronze', '🗳️', 'Regular Voter', 'Vote in ten elections.', (s) => votes(s).length >= 10, { progress: (s) => prog(votes(s).length, 10) });
add('votesAbroad', 'history', 'silver', '🗳️', 'Voter of the World', 'Vote in the elections of three different countries.', (s) => new Set(votes(s).map((v) => v.cc)).size >= 3);
/** First free or democratic votes: [id, country, year(s), title, description, minimum birth-year gap]. */
const FIRST_VOTES = [
  ['vote_ZA_1994', 'ZA', [1994], 'The Long Queues', 'Vote in South Africa\'s first election open to all, 27 April 1994.'],
  ['vote_IN_1951', 'IN', [1951, 1952], 'The First General Election', 'Vote in independent India\'s first general election, 1951–52.'],
  ['vote_PL_1989', 'PL', [1989], 'The June Election', 'Vote in Poland\'s semi-free election of June 1989.'],
  ['vote_ES_1977', 'ES', [1977], 'After Franco', 'Vote in Spain\'s first free election in four decades, June 1977.'],
  ['vote_PT_1975', 'PT', [1975], 'After the Carnations', 'Vote in Portugal\'s first free election, April 1975, a year after the Carnation Revolution.'],
  ['vote_KR_1987', 'KR', [1987], 'The Direct Vote', 'Vote in South Korea\'s first direct presidential election, December 1987.'],
  ['vote_CL_1988', 'CL', [1988], 'No', 'Vote in Chile\'s plebiscite of October 1988.'],
  ['vote_RU_1991', 'RU', [1991], 'The First President', 'Vote in Russia\'s first presidential election, June 1991.'],
  ['vote_DE_1990', 'DE', [1990], 'One Germany Votes', 'Vote in the first all-German election, December 1990.'],
];
for (const [id, c, years, title, desc] of FIRST_VOTES) add(id, 'history', 'silver', '🗳️', title, desc, (s) => votes(s).some((v) => (v.cc ?? 'US') === c && years.includes(v.year)));

/* ---------------------------------------------------------------- rare */

add('supercentenarian', 'rare', 'gold', '🎂', 'Supercentenarian', 'Live to 110.', (s) => s.character.age >= 110, { hidden: true });
add('londonBothWars', 'rare', 'gold', '🛡️', 'London Pride', 'Live in London through the whole of both world wars.', (s) => yearsAt(s, 'ww1London') >= 5 && yearsAt(s, 'ww2London') >= 7, { hidden: true });
add('threeFlags', 'rare', 'gold', '🏳️', 'Under Three Flags', 'Live under three different rulers without ever leaving home.', (s) => count(fp(s).cc) === 1 && count(fp(s).rulers) >= 3, { hidden: true });
add('workhouseToLords', 'rare', 'gold', '👑', 'From Nothing to Ermine', 'Be born poor and die a peer.', (s) => Boolean(s.flags?.poorStart) && Boolean(s.character.style?.peerage), { hidden: true });
add('worldOver', 'rare', 'gold', '🌏', 'A Life on Every Continent', 'Live on all six inhabited continents in one life.', (s) => count(fp(s).cont) >= 6, { hidden: true });
add('centuryAbroad', 'rare', 'silver', '🧳', 'A Hundred, and Far From Home', 'Live to 100 in a country you weren\'t born in.', (s) => s.character.age >= 100 && cc(s) !== birthCc(s), { hidden: true });

/* ---------------------------------------------------------------- across lives (the ledger) */

const L = withThisLife;
const tiered = (id, title, icon, desc, fn, steps) => { for (const [n, tier, suffix] of steps) add(`${id}${n}`, 'legacy', tier, icon, `${title}${suffix ?? ''}`.replace('{n}', n), desc.replace('{n}', n), (s) => fn(s) >= n, { progress: (s) => prog(fn(s), n) }); };
tiered('lives', 'Many Lives: {n}', '♾️', 'Live {n} lives.', (s) => L(s).lives, [[5, 'bronze'], [25, 'silver'], [100, 'gold']]);
tiered('bornIn', 'Born Around the World: {n}', '🗺️', 'Be born in {n} different countries, across your lives.', (s) => count(L(s).born), [[10, 'bronze'], [25, 'silver'], [50, 'gold']]);
tiered('decades', 'Every Decade: {n}', '📆', 'Be born in {n} different decades, across your lives.', (s) => count(L(s).decades), [[10, 'silver'], [20, 'gold']]);
tiered('bornContinents', 'Born on {n} Continents', '🌐', 'Be born on {n} inhabited continents, across your lives.', (s) => count(L(s).continents), [[6, 'gold']]);
tiered('yearsLived', 'Years Lived: {n}', '⏳', 'Live {n} years in all, across your lives.', (s) => L(s).years, [[1000, 'silver'], [5000, 'gold']]);
add('threeCenturiesBorn', 'legacy', 'silver', '🕰️', 'A Life in Every Century', 'Be born in the 1800s, the 1900s and the 2000s, across your lives.', (s) => { const d = Object.keys(L(s).decades).map(Number); return d.some((x) => x < 1900) && d.some((x) => x >= 1900 && x < 2000) && d.some((x) => x >= 2000); });
const log = () => challengeLog().history;
add('dailyWin', 'legacy', 'bronze', '📅', 'Challenge of the Day', 'Win a daily challenge life.', () => log().some((e) => e.kind === 'daily' && e.won));
add('weeklyWin', 'legacy', 'silver', '🗓️', 'Challenge of the Week', 'Win a weekly challenge life.', () => log().some((e) => e.kind === 'weekly' && e.won));
add('dailies30', 'legacy', 'gold', '📅', 'Thirty Days', 'Finish thirty daily challenge lives.', () => new Set(log().filter((e) => e.kind === 'daily').map((e) => e.key)).size >= 30, { progress: () => prog(new Set(log().filter((e) => e.kind === 'daily').map((e) => e.key)).size, 30) });

add('streak7', 'legacy', 'silver', '🔥', 'A Week of Days', 'Finish the daily challenge seven days running.', () => dailyStreak() >= 7, { progress: () => prog(dailyStreak(), 7) });

/** Continents' ids (for the gallery and tests). */
export const CONTINENT_IDS = [...new Set(Object.values(CONTINENT_OF))];
export const MORE_ACHIEVEMENTS = OUT;
