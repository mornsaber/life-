/**
 * Start scenarios: be born in a famous place and year. Each is a preset for the start screen
 * (country, city, year, sometimes a family background) with history on its real dates
 * (economy 'historical', industry/IndustryEngine.js). Unlike the challenge scenarios
 * (Achievements.js CHALLENGES with a `scenario`), these set no goal and no fixed world seed:
 * they're simply a way into a period, in a few taps.
 *
 * The game starts no earlier than 1800 (world/Eras.js EARLIEST) and plays only the cities it has
 * (life/Regions.js, world/Countries.js cities). Where the famous place isn't one of them, the
 * nearest city that is stands in, and `approx` says so on the card.
 *
 *   hook     one line: what the place and year were
 *   expect   what the life will live through (real history, in the order it came)
 *   bg       family background preset: 'low' (a poor family, as Scenarios.js sets it up),
 *            'middle', 'upper'; omitted: as the dice fall
 *   ancestry the start screen's Background preset, where the scenario is about it; omitted: by birthplace
 *
 * Also the custom start's city: the start screen's City pick, folded into the country value as
 * "cc@city" (world/StartPicks.js), which State.createInitialState already understands.
 */
import { decodePicks } from '../world/StartPicks.js';
import { FOREIGN_CITIES } from '../world/Countries.js';
import { REGIONS, regionsIn } from './Regions.js';

const S = (id, icon, name, countryId, regionId, startYear, hook, expect, extra = {}) => ({ id, icon, name, countryId, regionId, startYear, hook, expect, ...extra });

export const START_SCENARIOS = [
  // Approximation: the game begins in 1800, so 1789 itself can't be lived; Paris 1840 lives through 1848, the Second Empire and the Commune.
  S('paris1840', '🇫🇷', 'Paris, 1840', 'FR', 'paris', 1840, 'Louis-Philippe\'s Paris: barricades in living memory, and more to come.', 'The 1848 revolution as a child, Haussmann tearing down the old city, the Prussian siege and the Commune of 1871.', { approx: 'The game starts in 1800 at the earliest, so the Revolution of 1789 itself is out of reach: this is the Paris of 1848 and the Commune.' }),
  S('manchester1830', '🏭', 'Manchester, 1830', 'GB', 'manchester', 1830, 'Cottonopolis: the first industrial city, the year the railway to Liverpool opened.', 'Mill work in childhood, the cholera of 1832, the Chartists, the Ten Hours Act, and the cotton famine of the 1860s.', { bg: 'low' }),
  S('dublin1840', '🥔', 'Dublin, 1840', 'IE', 'dublin', 1840, 'Ireland in the Union, five years before the potato failed.', 'The Great Famine (1845–52) as a child, the emigrant ships, the Fenians, and the Land War.', { bg: 'low' }),
  // Approximation: the Lower East Side is played as New York City.
  S('lowereastside1890', '🗽', 'New York, 1890', 'US', 'nyc', 1890, 'The Lower East Side: tenements, pushcarts and the newest Americans.', 'Sweatshops and settlement houses, the Triangle fire (1911), the First World War, the closing of the door in 1924, and the Depression.', { bg: 'low', approx: 'Played as New York City; the game has no Lower East Side of its own.' }),
  S('vienna1900', '🎻', 'Vienna, 1900', 'AT', 'vienna', 1900, 'Fin-de-siècle Vienna: Freud, Klimt and the old emperor.', 'The First World War at 14, the empire\'s end, Red Vienna, the civil war of 1934, the Anschluss of 1938 and another war.', { bg: 'middle' }),
  S('berlin1915', '🪖', 'Berlin, 1915', 'DE', 'berlin', 1915, 'Born in the middle of the Great War, in the Kaiser\'s capital.', 'Hunger and revolution as a baby, the inflation of 1923, the Nazis at 18, the war, the fall of Berlin and the city divided.'),
  S('berlin1938', '🏚️', 'Berlin, 1938', 'DE', 'berlin', 1938, 'Born the year of Kristallnacht.', 'The war as a small child, the bombing and the fall of the city in 1945, the airlift, the Wall at 23, and its fall at 51.'),
  S('moscow1905', '🚩', 'Moscow, 1905', 'RU', 'moscow', 1905, 'The year of the first revolution, under the last tsar.', 'The revolutions of 1917 at 12, the civil war, collectivisation, the purges, the Great Patriotic War and Stalin\'s death.'),
  S('shanghai1920', '🏮', 'Shanghai, 1920', 'CN', 'shanghai', 1920, 'Treaty-port Shanghai: the International Settlement and the French Concession.', 'The fighting of 1932 and 1937, the Japanese occupation, civil war, and the People\'s Republic in 1949.'),
  // Born in 1902 so Prohibition (1920–33) comes in adulthood.
  S('chicago1902', '🥃', 'Chicago, 1902', 'US', 'chicago', 1902, 'Of age the year Prohibition began.', 'Speakeasies and the beer wars of the 1920s, the Crash of 1929 and the Depression, repeal in 1933, and the Second World War.'),
  // Approximation: Harlem is played as New York City.
  S('harlem1915', '🎷', 'Harlem, 1915', 'US', 'nyc', 1915, 'Black Harlem in the Great Migration.', 'The Harlem Renaissance as a child, the Depression, the 1935 and 1943 riots, a segregated army in the war, and the civil rights years.', { ancestry: 'black', approx: 'Played as New York City; the game has no Harlem of its own.' }),
  // Approximation: Kansas has no city in the game; the Texas Panhandle (Amarillo) was the Dust Bowl's heart.
  S('dustbowl1915', '🌪️', 'The Panhandle, 1915', 'US', 'amarillo', 1915, 'A farm family on the southern Plains, in the wheat boom.', 'The black blizzards of the 1930s at the end of school, the Depression, the New Deal and the road west.', { bg: 'low', approx: 'Kansas isn\'t in the game: the Texas Panhandle (Amarillo), at the heart of the Dust Bowl, stands in.' }),
  S('london1925', '💂', 'London, 1925', 'GB', 'london', 1925, 'Between the wars: a teenager when the Blitz came.', 'The General Strike as a baby, the Depression, the Blitz at 15, call-up, and the welfare state after.'),
  S('warsaw1920', '🇵🇱', 'Warsaw, 1920', 'PL', 'warsaw', 1920, 'The year of the Miracle on the Vistula, in a new Poland.', 'September 1939 at 19, the occupation, the ghetto and the Uprising of 1944, and the communist years.'),
  S('calcutta1925', '🚂', 'Calcutta, 1925', 'IN', 'kolkata', 1925, 'British India\'s second city.', 'The Bengal famine of 1943, the Great Calcutta Killings of 1946, independence and Partition in 1947.'),
  // Approximation: Hiroshima isn't in the game; Osaka (also burned in 1945) stands in.
  S('japan1930', '🗾', 'Osaka, 1930', 'JP', 'osaka', 1930, 'Imperial Japan, the year before Manchuria.', 'Militarism through school, war with China and America, the firebombing of 1945, the Occupation and the boom.', { approx: 'Hiroshima isn\'t in the game: Osaka stands in, a city also burned in the 1945 air raids.' }),
  S('johannesburg1940', '⛏️', 'Johannesburg, 1940', 'ZA', 'johannesburg', 1940, 'The city of gold, on the eve of apartheid.', 'Apartheid from 1948, the pass laws, Sharpeville at 20, Soweto 1976, and a first vote in 1994 at 54.', { ancestry: 'black' }),
  S('saigon1940', '🛵', 'Saigon, 1940', 'VN', 'hcmc', 1940, 'French Indochina, the year the Japanese came.', 'The Japanese occupation, the war against the French, partition in 1954, the American war, and 1975.'),
  S('algiers1940', '🕌', 'Algiers, 1940', 'DZ', 'algiers', 1940, 'French Algeria, under Vichy.', 'The Allied landings of 1942, the war of independence from 1954, the Battle of Algiers in 1957, and independence in 1962.'),
  S('budapest1940', '🇭🇺', 'Budapest, 1940', 'HU', 'budapest', 1940, 'Horthy\'s Hungary, at war\'s edge.', 'The siege of 1944–45, the communist takeover, the uprising of 1956 at 16, and goulash communism.'),
  // Approximation: Berlin isn't split in the game's cities; Leipzig is the GDR's own.
  S('leipzig1950', '🧱', 'Leipzig, 1950', 'DE', 'leipzig', 1950, 'The new German Democratic Republic.', 'The 1953 uprising, the Wall in 1961, the Stasi years, and the Monday demonstrations of 1989 that brought it down.', { approx: 'East Berlin isn\'t its own city in the game: Leipzig, in the GDR, stands in.' }),
  S('havana1940', '🌴', 'Havana, 1940', 'CU', 'havana', 1940, 'Batista\'s Havana: casinos, sugar and the Malecón.', 'The 1952 coup, the revolution of 1959 at 19, the Bay of Pigs, the missile crisis, and the Mariel boatlift of 1980.'),
  // Approximation: Mississippi has no city in the game; Natchitoches, Louisiana, stands in for the Jim Crow Deep South.
  S('deepsouth1935', '✊🏿', 'The Deep South, 1935', 'US', 'natchitoches', 1935, 'Jim Crow Louisiana in the Depression.', 'Segregated schools, a segregated war, Brown v. Board at 19, the civil rights years, and the Voting Rights Act of 1965.', { ancestry: 'black', approx: 'Mississippi isn\'t in the game: Natchitoches, Louisiana, stands in for the Deep South.' }),
  S('prague1945', '🌸', 'Prague, 1945', 'CZ', 'prague', 1945, 'Liberated Prague, the year the war ended.', 'The communist coup of 1948, the Prague Spring and the tanks of 1968 at 23, normalisation, and the Velvet Revolution of 1989.'),
  S('kabul1960', '🏔️', 'Kabul, 1960', 'AF', 'kabul', 1960, 'King Zahir Shah\'s Kabul, opening to the world.', 'The 1964 constitution, the 1973 coup, the 1978 revolution, the Soviet war, the civil war and the Taliban.'),
  S('tehran1960', '🌹', 'Tehran, 1960', 'IR', 'tehran', 1960, 'The Shah\'s Tehran, in the oil years.', 'The White Revolution, the revolution of 1979 at 19, the hostage crisis, and the war with Iraq.'),
  S('beirut1955', '🌲', 'Beirut, 1955', 'LB', 'beirut', 1955, '"The Paris of the Middle East".', 'The crisis of 1958, the banking boom, and the civil war from 1975, at 20.'),
  S('belfast1955', '🧱', 'Belfast, 1955', 'GB', 'belfast', 1955, 'Northern Ireland under Stormont.', 'The civil rights marches and the Troubles from 1969 at 14, internment, and the Good Friday Agreement of 1998.'),
  S('sarajevo1970', '⛷️', 'Sarajevo, 1970', 'BA', 'sarajevo', 1970, 'Tito\'s Yugoslavia: Bosnia\'s capital.', 'The 1984 Winter Olympics at 14, the break-up of Yugoslavia, and the siege of 1992–96.'),
  S('lagos1950', '🇳🇬', 'Lagos, 1950', 'NG', 'lagos', 1950, 'Colonial Lagos, a decade before independence.', 'Independence in 1960, the coups of 1966, the Biafran war, and the oil boom.'),
  S('seoul1950', '🇰🇷', 'Seoul, 1950', 'KR', 'seoul', 1950, 'Born the year the Korean War began.', 'War and poverty as a child, Park Chung-hee\'s factories, the boom, and democracy in 1987.'),
  // Approximation: Shenzhen was a small market town in Bao'an County until the special economic zone of 1980.
  S('shenzhen1975', '🏗️', 'Shenzhen, 1975', 'CN', 'shenzhen', 1975, 'A border market town, at the end of the Cultural Revolution.', 'Mao\'s death at 1, reform and opening, the special economic zone of 1980, and the fastest-growing city on earth.', { approx: 'In 1975 Shenzhen was a market town in Bao\'an County; the game plays the city it became.' }),
  // Approximation: the Bay Area stands in for the Santa Clara Valley.
  S('siliconvalley1960', '💾', 'Silicon Valley, 1960', 'US', 'sf', 1960, 'The orchards of the Santa Clara Valley, as the chipmakers arrive.', 'The microprocessor at 11, the personal computer at 17, the internet boom and the dot-com bust.', { bg: 'middle', approx: 'Played as the San Francisco Bay Area.' }),
];
export const START_SCENARIO_IDS = START_SCENARIOS.map((s) => s.id);
const BY_ID = Object.fromEntries(START_SCENARIOS.map((s) => [s.id, s]));
export const startScenario = (id) => BY_ID[id] ?? null;

/** The family backgrounds a start can choose (PeopleEngine's wealth tiers). */
export const BACKGROUNDS = { low: 'A poor family', middle: 'A middling family', upper: 'A well-off family' };
const tier = (b) => (b in BACKGROUNDS ? b : null);

/**
 * New-life options for a start scenario: its place and year, an ordinary birth, history on its
 * dates; the start screen's background and ancestry where the scenario doesn't set them.
 */
export function startScenarioOptions(id, { background = null, ancestry = null } = {}) {
  const s = startScenario(id);
  if (!s) return {};
  const bg = tier(background) ?? s.bg ?? null;
  return {
    countryId: `${s.countryId}@${s.regionId}`, startYear: s.startYear, economy: 'historical', startScenario: s.id,
    royalLevel: 'none', nobleRank: 'none', housePlace: 'none', noble: false,
    ...(bg ? { background: bg } : {}),
    ...(s.ancestry ?? ancestry ? { ancestry: s.ancestry ?? ancestry } : {}),
  };
}

/** A city's country: the US list, or a foreign city's own. */
const cityCountry = (id) => FOREIGN_CITIES[id]?.country ?? (Object.prototype.hasOwnProperty.call(REGIONS, id) && !FOREIGN_CITIES[id] ? 'US' : null);

/** The cities a start-screen country value can begin in: [{ id, name }]. */
export function startCities(countryValue) {
  if (!countryValue || countryValue === 'random') return [];
  const out = [];
  for (const [cc, regions] of decodePicks(countryValue)) {
    const ids = regions ?? regionsIn(cc).map((r) => r.id);
    for (const id of ids) if (REGIONS[id] && !out.some((c) => c.id === id)) out.push({ id, name: REGIONS[id].name });
  }
  return out;
}

/** The country value narrowed to one city (if it's one of the value's): "DE@leipzig". */
export function withCity(countryValue, city) {
  if (!city || !countryValue || countryValue === 'random') return countryValue;
  for (const [cc, regions] of decodePicks(countryValue)) {
    if (regions ? regions.includes(city) : cityCountry(city) === cc) return `${cc}@${city}`;
  }
  return countryValue;
}
