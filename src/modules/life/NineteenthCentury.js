/**
 * Everyday life in the nineteenth century, 1800–1899, as the people living it would have known it.
 * These are log lines, not decisions. The prompts of the period are in content/packs/life-victorian.js
 * (hiring fair, cholera, the railway, the strike). This module adds the dated, local layer:
 *
 *   Disease     the cholera years, city by city (1830–32, 1848–49, 1853–54, 1865–67, 1883–86,
 *               1892–93), and the yellow fever of Buenos Aires in 1871.
 *   Wires/rails the first railway in your country, the line reaching your city, the telegraph,
 *               the penny post (Britain, 10 January 1840) and the first stamps elsewhere.
 *   Leaving     the emigrant ships (Ireland's famine, Germany, Scandinavia, Italy and Poland later,
 *               south China to "Gold Mountain"), the gold rushes (California 1849, Victoria 1851,
 *               Otago 1861, the Witwatersrand 1886, the Klondike 1897).
 *   Upheaval    1848 as daily life (it follows this world's revolutions1848 in History.js), the
 *               American Civil War home front, Union or Confederate (it follows this world's war).
 *   Reform      abolition by country, temperance, the Chartists, early trade unions, Sunday school,
 *               the parish, the workhouse, the friendly society and the burial club, apprenticeship,
 *               the French worker's livret and the German journeyman's wander years, indenture.
 *
 * Lines with a date fire in their year; the rest of the year's texture comes from the topic pools in
 * OldDaysPools*.js (1800–1919, the timeless ones to 1939): two lines a year (one in a year with two dated lines), rotating work, home, town, faith, money,
 * health, travel and news. Each line comes once a life.
 *
 * History.js already gives the headlines (cholera's arrival, 1848,
 * the Civil War, the Tsar's emancipation of the serfs); world/Bondage.js tells slavery from the
 * inside, so an enslaved life gets none of this. Victorian London has its own year-by-year
 * account (life/historiccity), so London is left out of the city lines here.
 *
 * One rare decision: whether to pay into a friendly society or a burial club (it waits quietly in
 * a busy year: 'decline' is a quiet answer). A member who falls ill gets a little sick pay.
 *
 * state.c19 = { seen: { [id]: year }, club: 'friendly' | 'burial' | null, asked }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from './Regions.js';
import { isEnslaved } from '../world/Bondage.js';
import { POOL_LINES, admits, settler } from './OldDaysPools.js';
import { MORE_LINES } from './OldDaysPoolsMore.js';
import { WIDE_LINES } from './OldDaysPoolsWide.js';
import { ADULT_LINES } from './OldDaysPoolsAdult.js';

const ALL_POOL = [...POOL_LINES, ...MORE_LINES, ...WIDE_LINES, ...ADULT_LINES];

const cc = (s) => s.character.countryId ?? 'US';
const rid = (s) => s.character.regionId;
const male = (s) => s.character.gender === 'male';
const poor = (s) => Boolean(s.flags?.poorStart) || (s.finances?.cash ?? 0) < 200;
const working = (s) => Boolean(s.career?.job);
const rngOf = (s) => new Random((((s.world?.seed ?? 3) * 6151) ^ ((s.character.birthYear ?? 1800) * 37 + s.character.age * 389 + 0x19c)) >>> 0);
const ev = (s, id) => s.era?.events?.[id];
const CHRISTIAN = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ', 'FR', 'DE', 'IT', 'ES', 'PT', 'PL', 'NL', 'BE', 'AT', 'HU', 'CH', 'SE', 'NO', 'DK', 'RU', 'UA', 'MX', 'BR', 'AR', 'CO', 'CL', 'PE', 'PH'];
const ANGLO = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'];
const CONFEDERATE = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA'];

/* ------------------------------------------------------------------ */
/* Cholera, by city                                                    */
/* ------------------------------------------------------------------ */
// [period name, epidemic years]. The years are the worst summers in that city; neighbouring
// years often had cases too (Approximation: one or two peak years per pandemic wave).
export const CHOLERA = {
  manchester: ['Manchester', [1832, 1849, 1866]], birmingham: ['Birmingham', [1832, 1849]],
  glasgow: ['Glasgow', [1832, 1849, 1854]], edinburgh: ['Edinburgh', [1832, 1849]], cardiff: ['Cardiff', [1849, 1854, 1866]],
  belfast: ['Belfast', [1832, 1849]], dublin: ['Dublin', [1832, 1849, 1866]], cork: ['Cork', [1832, 1849]],
  paris: ['Paris', [1832, 1849, 1854, 1866]], marseille: ['Marseille', [1835, 1849, 1854, 1865, 1884]], toulon: ['Toulon', [1835, 1849, 1865, 1884]],
  hamburg: ['Hamburg', [1832, 1848, 1859, 1866, 1873, 1892]], berlin: ['Berlin', [1831, 1837, 1849, 1866, 1873]],
  vienna: ['Vienna', [1831, 1836, 1855, 1866, 1873]], budapest: ['Pest', [1831, 1849, 1855, 1866, 1873]],
  stpetersburg: ['St Petersburg', [1831, 1848, 1866, 1892]], moscow: ['Moscow', [1830, 1848, 1871, 1892]],
  warsaw: ['Warsaw', [1831, 1848, 1852, 1866, 1873, 1892]], kyiv: ['Kiev', [1831, 1847, 1872]], odesa: ['Odessa', [1831, 1848, 1866, 1892]],
  nyc: ['New York', [1832, 1849, 1854, 1866]], chicago: ['Chicago', [1849, 1854, 1866]],
  montreal: ['Montreal', [1832, 1834, 1849, 1854]],
  naples: ['Naples', [1836, 1854, 1865, 1884]], palermo: ['Palermo', [1837, 1854, 1867, 1885]], milan: ['Milan', [1836, 1855, 1867]], rome: ['Rome', [1837, 1854, 1867]],
  madrid: ['Madrid', [1834, 1854, 1865, 1885]], barcelona: ['Barcelona', [1834, 1854, 1865, 1885]], valenciaES: ['Valencia', [1834, 1854, 1865, 1885]],
  cairo: ['Cairo', [1831, 1848, 1865, 1883, 1896]], alexandria: ['Alexandria', [1831, 1848, 1865, 1883, 1896]],
  istanbul: ['Constantinople', [1831, 1847, 1865, 1893]], tehran: ['Tehran', [1846, 1867, 1892]],
  tokyo: ['Edo', [1858, 1862, 1879, 1886]], osaka: ['Osaka', [1858, 1879, 1886]],
  seoul: ['Hanseong', [1821, 1859, 1886]], manila: ['Manila', [1820, 1882]], shanghai: ['Shanghai', [1862]],
  riodejaneiro: ['Rio de Janeiro', [1855]], salvador: ['Salvador da Bahia', [1855]], buenosaires: ['Buenos Aires', [1867, 1868, 1886]],
  cdmx: ['Mexico City', [1833, 1850]],
};
// Tokyo was Edo until 1868, Seoul's royal capital Hanseong (Hanyang) until 1910.
const cityName = (r, y) => (r === 'tokyo' && y >= 1868 ? 'Tokyo' : CHOLERA[r]?.[0]);
const SPECIAL_CHOLERA = {
  'hamburg:1892': 'Cholera in Hamburg: the city drinks the Elbe unfiltered, and eight thousand have died since August. In Altona, next door, which filters its water, there are hardly any cases. Doctor Koch has come from Berlin and the city is ashamed.',
  'naples:1884': 'Cholera in the lower city of Naples, in the fondaci where whole families live in one room. The King has come to visit the sick, and they say the old quarters will be torn down.',
  'stpetersburg:1831': 'Cholera in St Petersburg. Crowds on the Haymarket say the doctors are poisoning people; a hospital has been stormed, and the Tsar himself came to tell them to kneel.',
  'moscow:1830': 'Cholera in Moscow. The city has been cordoned by troops, the theatres and schools are shut, and carts of lime go round the streets every morning.',
  'cairo:1883': 'Cholera in Egypt, the worst in memory. A German doctor and a French commission are in Alexandria hunting for its cause in the dead.',
  'alexandria:1883': 'Cholera in Egypt, the worst in memory. A German doctor and a French commission are here in Alexandria, hunting for its cause in the dead.',
  'valenciaES:1885': 'Cholera in Valencia. Doctor Ferrán is inoculating thousands with a vaccine of his own; the government in Madrid has told him to stop.',
  'paris:1832': 'Cholera in Paris: eighteen thousand dead by autumn, the Prime Minister among them. In the poor quarters they say the rich have poisoned the wells.',
  'nyc:1832': 'Cholera in New York. A hundred thousand people, everyone who could afford it, have left the city; the streets are empty and the pigs are loose.',
  'tokyo:1858': 'The "korori" has come to Edo: tens of thousands dead in a month. People blame the foreign ships, and hang charms at their doors.',
  'buenosaires:1867': 'Cholera in Buenos Aires, brought back by the soldiers of the war in Paraguay.',
};

/* ------------------------------------------------------------------ */
/* Rails, wires and the post                                           */
/* ------------------------------------------------------------------ */
// The first public line in each country: [year, text]. (Approximations noted.)
const FIRST_LINE = {
  GB: [1830, 'The Liverpool and Manchester Railway has opened: the first line run wholly by steam, carrying people and goods between two cities. On the opening day a Member of Parliament, Mr Huskisson, was run down by the Rocket.'],
  US: [1830, 'The Baltimore and Ohio Railroad is carrying passengers on its first thirteen miles, and in South Carolina the "Best Friend of Charleston" pulls the first scheduled steam train in America.'],
  BE: [1835, 'Belgium\'s state railway has opened between Brussels and Mechelen, the first on the continent.'],
  DE: [1835, 'The Ludwig Railway runs between Nuremberg and Fürth, six kilometres behind the English locomotive "Adler". Doctors warned the speed would drive people mad.'],
  FR: [1837, 'The railway from Paris to Saint-Germain-en-Laye has opened; Parisians are taking the train for the outing, to see the river and the château.'],
  RU: [1837, 'The Tsar\'s railway from St Petersburg to Tsarskoye Selo has opened, mostly for courtiers and day-trippers to the pleasure gardens at Pavlovsk.'],
  AT: [1837, 'The Emperor Ferdinand Northern Railway has opened its first stretch out of Vienna.'],
  CA: [1836, 'The Champlain and St. Lawrence Railroad has opened between La Prairie and Saint-Jean, cutting the journey from Montreal to New York.'],
  NL: [1839, 'The railway from Amsterdam to Haarlem has opened.'],
  IT: [1839, 'The King of the Two Sicilies has opened the railway from Naples to Portici, the first in Italy.'],
  CH: [1847, 'The railway from Zürich to Baden has opened; they call it the "Spanish Bun Railway", after the pastries it brings to Zürich.'],
  DK: [1847, 'The railway from Copenhagen to Roskilde has opened.'],
  ES: [1848, 'The first railway on the Spanish mainland runs from Barcelona to Mataró, along the coast.'],
  PL: [1845, 'The Warsaw–Vienna Railway has opened its first stretch, from Warsaw to Grodzisk.'],
  IN: [1853, 'On the sixteenth of April a train of fourteen carriages ran from Bori Bunder in Bombay to Thana, behind three locomotives, to a salute of twenty-one guns. The Indian railway has begun.'],
  AU: [1854, 'The first steam railway in Australia runs from Melbourne to Sandridge, on the bay.'],
  BR: [1854, 'Baron Mauá\'s railway, the first in Brazil, runs from the bay at Guanabara towards the mountains and Petrópolis.'],
  EG: [1856, 'The railway from Alexandria now runs all the way to Cairo, the first in Africa or the Middle East.'],
  AR: [1857, 'The Western Railway, Argentina\'s first, runs out of Buenos Aires behind the little engine "La Porteña".'],
  ZA: [1860, 'Natal\'s first railway runs two miles from Durban to the Point.'],
  PK: [1861, 'The railway from Karachi to Kotri, on the Indus, has opened.'],
  ID: [1867, 'The first railway in the Indies runs out of Semarang, for the sugar and the coffee of Java.'],
  JP: [1872, 'The railway from Shinbashi in Tokyo to Yokohama has opened, built with British engineers. People take their shoes off on the platform before boarding.'],
  MX: [1873, 'The railway from Mexico City to Veracruz is finished, across the gorges of the Sierra.'],
  TR: [1866, 'The British-built railway from Smyrna to Aydın has opened, for the figs and the cotton of the valley.'],
  // Approximation: the Woosung Road (1876) was bought by the Qing and torn up in 1877; the
  // Tangshan–Xugezhuang line of 1881 is the lasting start.
  CN: [1876, 'A British firm has opened a little railway from Shanghai to Woosung. The officials dislike it, and the villagers say it disturbs the graves.'],
  VN: [1885, 'The French have opened a railway from Saigon to Mỹ Tho, in the delta.'],
  PH: [1892, 'The railway from Manila to Dagupan has opened, up the plain of central Luzon.'],
  KE: [1899, 'The railway from Mombasa has reached the swamp at Nairobi, and the Indian labourers who built it are pitching a tent town by the line.'],
  KR: [1899, 'The railway from Chemulpo to Noryangjin, across the river from Seoul, has opened: the first in Korea, built with Japanese money.'],
  IR: [1888, 'A little railway, the only one in Persia, runs from Tehran to the shrine at Shah Abdol-Azim, for pilgrims.'],
};
// The line reaching your city. Approximation: the year of the first passenger line into the city,
// which was often a short local line before the trunk line came.
const TOWN_LINE = {
  manchester: 1830, birmingham: 1837, glasgow: 1842, edinburgh: 1842, cardiff: 1841, belfast: 1839, dublin: 1834, cork: 1849,
  paris: 1837, lyon: 1832, marseille: 1848, bordeaux: 1841, lille: 1846, strasbourg: 1841,
  berlin: 1838, munich: 1840, leipzig: 1839, hamburg: 1842, cologne: 1843, frankfurt: 1839,
  vienna: 1837, budapest: 1846, milan: 1840, rome: 1856, amsterdam: 1839, brussels: 1835,
  stpetersburg: 1837, moscow: 1851, warsaw: 1845, kyiv: 1870, odesa: 1865,
  chicago: 1848, montreal: 1847, toronto: 1853,
  mumbai: 1853, kolkata: 1854, chennai: 1856, karachi: 1861, lahore: 1862,
  melbourne: 1854, sydney: 1855, cairo: 1856, buenosaires: 1857, riodejaneiro: 1858, saopaulo: 1867, cdmx: 1873,
  tokyo: 1872, osaka: 1874, istanbul: 1872, madrid: 1851, barcelona: 1848, durban: 1860, capetown: 1863, nairobi: 1899, manila: 1892,
};
const RAILWORD = (c) => (['US', 'CA'].includes(c) ? 'railroad' : 'railway');
// First postage stamps (and the penny post).
const STAMPS = {
  US: [1847, 'The Post Office has issued its first stamps, a five-cent Franklin and a ten-cent Washington: you can pay for a letter before you send it.'],
  FR: [1849, 'The first French stamp is on sale: a black twenty centimes with the head of Ceres.'],
  BE: [1849, 'Belgium\'s first stamps, with the head of King Leopold, are on sale.'],
  ES: [1850, 'Spain\'s first stamps, with the Queen\'s head, are on sale.'],
  AT: [1850, 'Austria has its first stamps, with the imperial arms.'],
  IN: [1854, 'India has stamps for the whole country now: half an anna will carry a letter anywhere in British India, whatever the distance.'],
  RU: [1857, 'Russia\'s first stamp is on sale: ten kopecks, with the double eagle.'],
  JP: [1871, 'Japan has a modern post now, with stamps, on the British model. The old relay runners are out of work.'],
};

/* ------------------------------------------------------------------ */
/* The lines                                                           */
/* ------------------------------------------------------------------ */
// { id, d: dated (fires in its year), w(s, y, c, a), t: text or (s, y, c) => text, i: icon, k: kind, st: stats }
export const LINES = [
  /* Rails, wires and the post */
  { id: 'firstLine', d: 1, w: (s, y, c, a) => a >= 6 && FIRST_LINE[c] && y >= FIRST_LINE[c][0] && y <= FIRST_LINE[c][0] + 1, t: (s, y, c) => FIRST_LINE[c][1], i: '🚂' },
  { id: 'townLine', d: 1, w: (s, y, c, a) => a >= 5 && TOWN_LINE[rid(s)] && y === TOWN_LINE[rid(s)] && rid(s) !== 'london', t: (s, y, c) => `The ${RAILWORD(c)} has reached the city. Half the town went down to see the first train in, and the coaching inns are already half empty.`, i: '🚉', st: { happiness: 2 } },
  { id: 'pennyPost', d: 1, w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y === 1840 && a >= 8, t: 'The penny post: from the tenth of January a letter goes anywhere in the kingdom for a penny, paid by the sender. In May came the stamp, the Penny Black, with the young Queen\'s head. People who never wrote a letter are writing them.', i: '✉️' },
  { id: 'stamps', d: 1, w: (s, y, c, a) => a >= 10 && STAMPS[c] && y === STAMPS[c][0], t: (s, y, c) => STAMPS[c][1], i: '📮' },
  { id: 'morse', d: 1, w: (s, y, c, a) => c === 'US' && y === 1844 && a >= 10, t: 'Mr Morse has sent a message by electric telegraph from Washington to Baltimore: "What hath God wrought". The papers had the Democratic convention\'s choice hours before the train.', i: '⚡' },
  { id: 'cable1858', d: 1, w: (s, y, c, a) => ANGLO.includes(c) && y === 1858 && a >= 10, t: 'A telegraph cable has been laid under the Atlantic: the Queen and the President exchanged greetings, there were fireworks in New York, and then after three weeks it went dead.', i: '🌊' },
  { id: 'cable1866', d: 1, w: (s, y, c, a) => ['GB', 'IE', 'US', 'CA'].includes(c) && y === 1866 && a >= 10, t: 'The Great Eastern has laid a working cable across the Atlantic. News from London is in New York the same day now.', i: '🌊' },
  { id: 'telegraphOffice', w: (s, y, c, a) => a >= 12 && y >= 1850 && y <= 1899 && ['GB', 'US', 'FR', 'DE', 'CA', 'AU', 'NL', 'BE', 'IT', 'AT', 'SE', 'DK', 'CH'].includes(c), t: 'There\'s a telegraph office at the station now. Prices from the city, the results of the races and news of deaths come down the wire before the newspaper.', i: '📠' },
  { id: 'indiaWire', d: 1, w: (s, y, c, a) => ['IN', 'PK', 'BD'].includes(c) && y === 1870 && a >= 12, t: 'A cable now runs from Bombay to London, by Aden and Suez: a telegram reaches England in hours, not the six weeks a letter takes.', i: '📠' },
  { id: 'overland1872', d: 1, w: (s, y, c, a) => c === 'AU' && y === 1872 && a >= 10, t: 'The Overland Telegraph from Adelaide to Port Darwin is finished, and with the cable to Java, Australia is joined to London by wire. News that took months takes hours.', i: '📠' },
  { id: 'jpTelegraph', d: 1, w: (s, y, c, a) => c === 'JP' && y === 1869 && a >= 10, t: 'Telegraph wires have gone up between Tokyo and Yokohama. Some people avoid walking under them, for fear of what passes along them.', i: '📠' },
  { id: 'excursion', w: (s, y, c, a) => ['GB'].includes(c) && y >= 1845 && y <= 1899 && a >= 8, t: 'A railway excursion to the seaside, for a shilling there and back: the whole chapel went, with a band, and came home sunburnt at midnight.', i: '🏖️', st: { happiness: 3 } },
  { id: 'railwayTime', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1848 && a >= 10, t: 'The railways keep London time now, and so does the station clock; the church clock, still on local time, is a few minutes out.', i: '🕰️' },
  { id: 'usTimeZones', d: 1, w: (s, y, c, a) => ['US', 'CA'].includes(c) && y === 1883 && a >= 10, t: 'On the eighteenth of November the railroads put the whole country on four standard time zones. Your town\'s clocks were set back several minutes at noon: "the day of two noons".', i: '🕰️' },

  /* The cholera, city by city */
  { id: 'cholera', d: 1, w: (s, y, c, a) => a >= 2 && rid(s) !== 'london' && CHOLERA[rid(s)]?.[1].includes(y), t: (s, y) => SPECIAL_CHOLERA[`${rid(s)}:${y}`] ?? `Cholera in ${cityName(rid(s), y)} this summer. The carts go round for the dead in the morning, the doctors argue about bad air, and those who can afford it have left for the country.`, i: '🦠', k: 'warn', st: { stress: 3 }, every: true },
  { id: 'yellowFever1871', d: 1, w: (s, y, c, a) => c === 'AR' && rid(s) === 'buenosaires' && y === 1871, t: 'Yellow fever in Buenos Aires: fourteen thousand dead, the city emptied, and the well-to-do leaving the south side for the north, for good.', i: '🦟', k: 'warn', st: { stress: 4 } },
  { id: 'indiaCholera', w: (s, y, c, a) => ['IN', 'BD', 'PK'].includes(c) && y <= 1899 && a >= 4, t: 'The cholera comes with the hot weather and the pilgrim season, as it always has in Bengal. Your mother keeps a lamp lit to Ola Bibi, and boils the water when she remembers.', i: '🦠' },
  { id: 'sewers', d: 1, w: (s, y, c, a) => c === 'FR' && rid(s) === 'paris' && y === 1867 && a >= 8, t: 'Visitors to the Exhibition are being taken on boat rides through Baron Haussmann\'s new sewers. The old quarters have been knocked down for boulevards, and the rents have gone up with them.', i: '🚇' },

  /* Leaving: emigrant ships and gold */
  { id: 'famineShips', w: (s, y, c, a) => c === 'IE' && y >= 1846 && y <= 1855 && a >= 6, t: 'Another family from your townland has gone to the ship at Cork for Liverpool, and then America. The landlord paid some passages to clear the land. Letters come back, sometimes with a dollar in them.', i: '🚢', st: { happiness: -2 } },
  { id: 'americaLetter', w: (s, y, c, a) => ['DE', 'NO', 'SE', 'IE', 'GB', 'NL', 'CH', 'DK'].includes(c) && y >= 1840 && y <= 1899 && a >= 10, t: 'An "America letter" from a neighbour\'s son is read aloud in the inn: land for nothing, meat three times a day, and wages a farmhand here would not believe.', i: '📜' },
  { id: 'bremerhaven', w: (s, y, c, a) => c === 'DE' && y >= 1846 && y <= 1893 && a >= 10, t: 'A wagon loaded with chests went past on the road to Bremen this morning: a whole family off to America, the grandmother included.', i: '🧳' },
  { id: 'swedeFamine', d: 1, w: (s, y, c, a) => ['SE', 'NO'].includes(c) && y >= 1867 && y <= 1869 && a >= 6, t: 'The harvest failed again after the frost. People are mixing bark into the bread, and the emigrant agents in the market town have queues outside.', i: '🌾', k: 'warn', st: { health: -2 } },
  { id: 'italyLeaving', w: (s, y, c, a) => c === 'IT' && y >= 1880 && y <= 1899 && a >= 10, t: 'Half the young men of the village have gone: to Buenos Aires for the harvest, or to New York. Some come back each spring; the "swallows", people call them.', i: '🚢' },
  { id: 'polesLeaving', w: (s, y, c, a) => c === 'PL' && y >= 1870 && y <= 1899 && a >= 10, t: 'An agent from the shipping line came to the village fair with posters of Brazil and Pennsylvania. Three families have sold up.', i: '🚢' },
  { id: 'goldMountain', w: (s, y, c, a) => c === 'CN' && y >= 1850 && y <= 1882 && a >= 10, t: 'Men from your district have gone across the ocean to "Gold Mountain", California, on credit tickets. They send money home and talk of coming back rich. Most never do.', i: '🚢' },
  { id: 'hawaiiJp', d: 1, w: (s, y, c, a) => c === 'JP' && y >= 1885 && y <= 1894 && a >= 15, t: 'The government is sending contract labourers to the sugar plantations of Hawaii. Men from the prefectures of the south are signing for three years.', i: '🚢' },
  { id: 'girmit', w: (s, y, c, a) => ['IN'].includes(c) && y >= 1838 && y <= 1899 && a >= 12, t: 'A recruiter, an arkatia, has been in the bazaar offering work in Mauritius, Trinidad or Demerara. Those who sign the agreement, the girmit, are taken to the depot at Calcutta and shipped for five years.', i: '📃' },
  { id: 'coolieTrade', w: (s, y, c, a) => c === 'CN' && y >= 1847 && y <= 1874 && a >= 14 && male(s), t: 'Men from the coast near Amoy and Macau have been tricked or sold into the "pig trade", shipped for eight years to the guano islands of Peru and the cane fields of Cuba.', i: '⛓️', k: 'warn' },
  { id: 'goldCA', d: 1, w: (s, y, c, a) => c === 'US' && y >= 1849 && y <= 1850 && a >= 12, t: 'Gold fever: the "forty-niners" are leaving for California by wagon, by ship round the Horn and across the Isthmus. Half the young men of the county have gone, and the price of a shovel has tripled.', i: '⛏️' },
  { id: 'goldVic', d: 1, w: (s, y, c, a) => c === 'AU' && y >= 1851 && y <= 1852 && a >= 10, t: 'Gold in Victoria: shepherds have left their flocks, sailors their ships, and clerks their stools. Melbourne is full of tents, and a diggers\' licence costs thirty shillings a month whether you find anything or not.', i: '⛏️' },
  { id: 'eureka', d: 1, w: (s, y, c, a) => c === 'AU' && y === 1854 && a >= 10, t: 'At Ballarat the diggers burned their licences and built a stockade under the Southern Cross flag. Soldiers stormed it at dawn on a Sunday in December; about thirty were killed.', i: '🔥' },
  { id: 'goldOtago', d: 1, w: (s, y, c, a) => c === 'NZ' && y >= 1861 && y <= 1862 && a >= 10, t: 'Gold at Gabriel\'s Gully in Otago: Dunedin has doubled in a year, and diggers are pouring in from Victoria.', i: '⛏️' },
  { id: 'goldRand', d: 1, w: (s, y, c, a) => c === 'ZA' && y >= 1886 && y <= 1887 && a >= 10, t: 'Gold on the Witwatersrand: a tent town called Johannesburg has sprung up on the highveld, and men from everywhere are on the road to it.', i: '⛏️' },
  { id: 'klondike', d: 1, w: (s, y, c, a) => ['CA', 'US'].includes(c) && y >= 1897 && y <= 1898 && a >= 12, t: 'A ship has come into Seattle with "a ton of gold" from the Klondike. Clerks, policemen and the mayor of Seattle himself have gone north; the Mounties won\'t let anyone over the pass without a year\'s supplies.', i: '⛏️' },

  /* 1848 as daily life (follows this world's revolutions1848) */
  { id: 'r48fr', d: 1, w: (s, y, c, a) => c === 'FR' && ev(s, 'revolutions1848')?.year === y && a >= 10, t: 'The King has gone, and a republic is proclaimed from the Hôtel de Ville. In the spring every man over twenty-one voted, for the first time in France. The National Workshops pay the unemployed to dig; in June the government closed them, the workers went to the barricades, and the army shot them down.', i: '🔥', k: 'milestone' },
  { id: 'r48de', d: 1, w: (s, y, c, a) => c === 'DE' && ev(s, 'revolutions1848')?.year === y && a >= 10, t: 'The March days: black, red and gold flags at every window, and a parliament for all Germany sitting in St Paul\'s Church at Frankfurt. Your father went to his first political meeting at the inn.', i: '🔥', k: 'milestone' },
  { id: 'r48at', d: 1, w: (s, y, c, a) => ['AT', 'CZ'].includes(c) && ev(s, 'revolutions1848')?.year === y && a >= 10, t: 'Metternich has fled Vienna. In September the parliament abolished the robot, the labour the peasants owed their lords; in October the army took Vienna back by bombardment.', i: '🔥', k: 'milestone' },
  { id: 'r48hu', d: 1, w: (s, y, c, a) => c === 'HU' && ev(s, 'revolutions1848')?.year === y && a >= 10, t: 'The April Laws: serfdom is ended in Hungary, and there is to be a Hungarian ministry. Kossuth\'s banknotes are in your purse, and by winter the war with Austria has begun.', i: '🔥', k: 'milestone' },
  { id: 'r48it', d: 1, w: (s, y, c, a) => c === 'IT' && ev(s, 'revolutions1848')?.year === y && a >= 10, t: 'The Five Days of Milan: the city threw out the Austrians from behind barricades of paving stones. In Turin the King has granted a constitution, the Statuto, and gone to war for Italy.', i: '🔥', k: 'milestone' },
  { id: 'r48pl', d: 1, w: (s, y, c, a) => c === 'PL' && ev(s, 'revolutions1848')?.year === y && a >= 12, t: 'Rising in the Grand Duchy of Posen: Polish scythemen drilling in the fields, then Prussian troops in the villages by May.', i: '🔥' },
  { id: 'r48after', d: 1, w: (s, y, c, a) => ['FR', 'DE', 'AT', 'HU', 'IT'].includes(c) && ev(s, 'revolutions1848') && y === ev(s, 'revolutions1848').year + 2 && a >= 14, t: 'The springtime of the peoples is over. The old order is back, the press is censored again, and men you knew have gone to America or to prison.', i: '🕯️' },
  { id: 'kennington', d: 1, w: (s, y, c, a) => c === 'GB' && rid(s) !== 'london' && ev(s, 'revolutions1848')?.year === y && a >= 12, t: 'The Chartists\' great meeting on Kennington Common in London came to nothing: rain, special constables by the thousand, and a petition said to be full of false names. Some of the lads from your street had gone down for it.', i: '📜' },
  { id: 'youngIreland', d: 1, w: (s, y, c, a) => c === 'IE' && ev(s, 'revolutions1848')?.year === y && a >= 12, t: 'The Young Irelanders rose in Tipperary, and it ended in a widow\'s cabbage patch at Ballingarry. The famine had left no one with the strength to follow them.', i: '📜' },

  /* The Chartists and the unions */
  { id: 'charter', w: (s, y, c, a) => c === 'GB' && y >= 1838 && y <= 1848 && a >= 14, t: 'A Chartist lecturer spoke on the moor on Sunday: votes for all men, the secret ballot, and pay for Members of Parliament. The Northern Star is read aloud in the beer-shop to those who can\'t read.', i: '📜' },
  { id: 'newport', d: 1, w: (s, y, c, a) => c === 'GB' && ['cardiff', 'brecon'].includes(rid(s)) && y === 1839 && a >= 10, t: 'In November thousands of Chartists marched down the valleys on Newport in the rain. Soldiers fired from the Westgate Hotel; more than twenty were killed, and the leaders sentenced to be hanged, drawn and quartered.', i: '🔥', k: 'warn' },
  { id: 'plugPlot', d: 1, w: (s, y, c, a) => c === 'GB' && ['manchester', 'skipton', 'kendal'].includes(rid(s)) && y === 1842 && a >= 10, t: 'The "Plug Plot": strikers are going from mill to mill pulling the plugs from the boilers, and the mills have stopped from here to the Potteries.', i: '✊' },
  { id: 'tolpuddle', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1834 && a >= 14, t: 'Six farm labourers from Tolpuddle in Dorset have been sentenced to seven years\' transportation for swearing an oath to a union. Petitions are going round with hundreds of thousands of names.', i: '⚖️' },
  { id: 'newModel', w: (s, y, c, a) => c === 'GB' && y >= 1851 && y <= 1899 && working(s) && a >= 18, t: 'The men in your trade pay a shilling a week into the society: strike pay, sick pay, and a funeral benefit, all kept in a box with three locks.', i: '🔐' },
  { id: 'tuc', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1871 && working(s), t: 'The Trade Union Act: the unions are lawful bodies now, and their funds protected by law.', i: '⚖️' },
  { id: 'matchgirls', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1888 && a >= 12, t: 'The match girls at Bryant and May in Bow have walked out, over fines and the "phossy jaw" the phosphorus gives them, and won. Everyone is talking about it.', i: '✊' },
  { id: 'dockStrike', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1889 && a >= 12, t: 'The London dockers have won their "tanner", sixpence an hour, after five weeks out. Money came from as far as Australia to keep them.', i: '✊' },
  { id: 'livret', w: (s, y, c, a) => c === 'FR' && y >= 1803 && y <= 1889 && working(s) && a >= 14, t: 'Your livret ouvrier, the worker\'s book, is kept by your master: no one can hire you without it, and he writes in it what he thinks of you when you leave.', i: '📕' },
  { id: 'frStrikeLaw', d: 1, w: (s, y, c, a) => c === 'FR' && y === 1864 && working(s), t: 'A new law means striking is no longer a crime in France, so long as there is no violence.', i: '⚖️' },
  { id: 'frUnions', d: 1, w: (s, y, c, a) => c === 'FR' && y === 1884 && working(s), t: 'Trade unions are lawful in France now, under the Waldeck-Rousseau law.', i: '⚖️' },
  { id: 'wanderjahre', w: (s, y, c, a) => ['DE', 'AT', 'CH'].includes(c) && y <= 1899 && male(s) && a >= 17 && a <= 26 && working(s), t: 'Your wander years as a journeyman: a bundle, a stick, your book stamped by each town\'s guild, and work in each master\'s shop until it is time to move on. You must keep three miles from home.', i: '🚶' },
  { id: 'antisocialist', d: 1, w: (s, y, c, a) => c === 'DE' && y === 1878 && a >= 16, t: 'Bismarck\'s law against the socialists: their papers banned, their meetings broken up. The men from the works meet now as a "singing club".', i: '🚫' },
  { id: 'bismarckIns', d: 1, w: (s, y, c, a) => c === 'DE' && y === 1884 && working(s), t: 'There is a sickness fund now, by law: two-thirds paid from your wages, a third by the employer, and sick pay from the third day off work.', i: '🏥' },
  { id: 'eightHour', d: 1, w: (s, y, c, a) => c === 'AU' && y === 1856 && a >= 14, t: 'The stonemasons of Melbourne have marched on Parliament House and won the eight-hour day: "eight hours\' labour, eight hours\' recreation, eight hours\' rest".', i: '✊' },
  { id: 'shearers', d: 1, w: (s, y, c, a) => c === 'AU' && y === 1891 && a >= 14, t: 'The shearers\' strike in Queensland: camps of strikers under the gum trees, troops on the stations, and the leaders tried for conspiracy.', i: '✊' },
  { id: 'knights', w: (s, y, c, a) => c === 'US' && y >= 1879 && y <= 1886 && working(s) && a >= 16, t: 'The Knights of Labor have a local assembly in town, with a secret password, and they take in everyone: women, Black workers, the unskilled. Only bankers, lawyers and saloon-keepers are barred.', i: '🤝' },
  { id: 'haymarket', d: 1, w: (s, y, c, a) => c === 'US' && y === 1886 && a >= 12, t: (s) => (rid(s) === 'chicago' ? 'A bomb in the Haymarket, at a meeting for the eight-hour day: seven policemen dead and many more of the crowd, and anarchists arrested all over the city.' : 'A bomb at a labor meeting in Chicago\'s Haymarket. The papers are full of anarchists, and the Knights of Labor are losing members by the week.'), i: '💥' },
  { id: 'pullman', d: 1, w: (s, y, c, a) => c === 'US' && y === 1894 && a >= 12, t: 'The Pullman strike has stopped the trains from Chicago to the Pacific; the President has sent in the army, saying the mails must go through.', i: '🚂' },

  /* Abolition, by country (for free lives; Bondage.js tells it from inside) */
  { id: 'tradeAbolished', d: 1, w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y === 1807 && a >= 10, t: 'Parliament has abolished the slave trade in British ships. The chapel gave thanks on Sunday; the sugar merchants in town are furious.', i: '⛓️' },
  { id: 'sugarBoycott', w: (s, y, c, a) => ['GB'].includes(c) && y >= 1823 && y <= 1833 && a >= 10, t: 'Your mother buys only East India sugar, "not made by slaves", and the anti-slavery petition has every name in the chapel on it.', i: '🍬' },
  { id: 'abolition1833', d: 1, w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y === 1834 && a >= 10, t: 'On the first of August slavery ended in the British colonies, though the freed people must serve their old masters as "apprentices" for years yet, and the owners are paid twenty million pounds. Nobody paid the enslaved.', i: '⛓️', k: 'milestone' },
  { id: 'abolitionFR', d: 1, w: (s, y, c, a) => c === 'FR' && y === 1848 && a >= 10, t: 'The new republic has abolished slavery in all French colonies, on Victor Schœlcher\'s decree of April.', i: '⛓️', k: 'milestone' },
  { id: 'abolitionNL', d: 1, w: (s, y, c, a) => c === 'NL' && y === 1863 && a >= 10, t: 'Slavery is ended in Suriname and the Antilles, from the first of July, though the freed must work on the plantations ten years more under state supervision.', i: '⛓️', k: 'milestone' },
  { id: 'abolitionDK', d: 1, w: (s, y, c, a) => c === 'DK' && y === 1848 && a >= 10, t: 'The enslaved of St Croix rose in July, and the governor declared them free on the spot. Copenhagen is arguing about whether he had the right.', i: '⛓️' },
  { id: 'abolitionLatAm', d: 1, w: (s, y, c, a) => ({ MX: 1829, CO: 1851, AR: 1853, PE: 1854, VE: 1854, CL: 1823 })[c] === y && a >= 10, t: 'Slavery is abolished in the republic by law. The owners are to be compensated; the freed, mostly, are not.', i: '⛓️', k: 'milestone' },
  { id: 'freeWombBR', d: 1, w: (s, y, c, a) => c === 'BR' && y === 1871 && a >= 10 && !isEnslaved(s), t: 'The Law of the Free Womb: children born to enslaved mothers from now on are free, though they must serve the owner until they are twenty-one.', i: '⛓️' },
  { id: 'aureaBR', d: 1, w: (s, y, c, a) => c === 'BR' && y === 1888 && a >= 8, t: 'On the thirteenth of May Princess Isabel signed the Golden Law: slavery is abolished in Brazil, the last country in the Americas. There were celebrations in the streets for a week. The planters say the monarchy has lost them.', i: '⛓️', k: 'milestone' },
  { id: 'cubaES', d: 1, w: (s, y, c, a) => c === 'ES' && y === 1886 && a >= 12, t: 'Slavery is ended in Cuba, the last of Spain\'s colonies to keep it.', i: '⛓️' },
  { id: 'russianSerfs', w: (s, y, c, a) => ['RU', 'UA'].includes(c) && y >= 1862 && y <= 1881 && a >= 14, t: 'The land settlement: the village commune owes the Treasury redemption payments for its fields, for forty-nine years, and the elders decide who works which strip.', i: '🌾' },
  { id: 'abolitionists', w: (s, y, c, a) => c === 'US' && y >= 1840 && y <= 1860 && a >= 14 && !CONFEDERATE.includes(stateIdOf(s)), t: 'An abolitionist lecturer came to town: a man who had escaped slavery, showing the scars on his back. Some in the hall cheered; others threw eggs.', i: '📢' },
  { id: 'uncleTom', d: 1, w: (s, y, c, a) => ['US', 'GB'].includes(c) && y === 1852 && a >= 12, t: 'Everyone is reading Uncle Tom\'s Cabin. Your mother wept over it; in the South they are burning it.', i: '📕' },

  /* The US Civil War home front (follows this world's usCivilWar) */
  ...civilWarLines(),

  /* Where the city tables above don't reach: the country's cholera years and the line's arrival */
  { id: 'choleraLand', d: 1, w: (s, y, c, a) => a >= 2 && !CHOLERA[rid(s)] && rid(s) !== 'london' && COUNTRY_CHOLERA[c]?.includes(y), t: (s, y, c) => `Cholera has reached the district this year. ${['IN', 'BD', 'PK', 'ID', 'VN', 'PH', 'EG', 'IR', 'TR', 'CN', 'KR', 'JP', 'NG', 'KE'].includes(c) ? 'Whole households are carried off in a day, and the healers and holy men are run off their feet.' : 'The church bell tolls every afternoon, and the doctor orders lime thrown down the drains.'}`, i: '🦠', k: 'warn', st: { stress: 3 }, every: true },
  { id: 'townLineLand', d: 1, w: (s, y, c, a) => a >= 5 && !TOWN_LINE[rid(s)] && rid(s) !== 'london' && FIRST_LINE[c] && y === townLineYear(s, c), t: (s, y, c) => `The ${RAILWORD(c)} has come to your district at last: a station, a goods yard, and a timetable nailed to the wall. Carters who drove the old road are looking for other work.`, i: '🚉', st: { happiness: 2 } },

  /* Country by country: the everyday texture of the century */
  // Britain
  { id: 'reform1832', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1832 && a >= 12, t: 'The Reform Act has passed: the new towns get Members of Parliament and the rotten boroughs are gone. Bonfires in the street, though your father, like most men, still has no vote.', i: '🗳️' },
  { id: 'tenHours', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1847 && a >= 10, t: 'The Ten Hours Act: women and children in the textile mills may work no more than ten hours a day. The mill-owners say it will ruin them.', i: '⏱️' },
  { id: 'cornLaws', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1846 && a >= 10, t: 'The Corn Laws are repealed: foreign corn may come in, and the price of a loaf should fall. The farmers round here are bitter; the town is pleased.', i: '🍞' },
  { id: 'board1870', d: 1, w: (s, y, c, a) => c === 'GB' && y >= 1871 && y <= 1873 && a >= 5 && a <= 12, t: 'A new board school has opened, red brick with separate doors for boys and girls; the school board man comes round after children who aren\'t in it.', i: '🏫' },
  { id: 'vote1867', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1868 && a >= 21 && male(s) && !poor(s), t: 'Under the new Reform Act, as a householder in a borough, you voted for the first time, out loud at the hustings; the secret ballot is still four years off.', i: '🗳️' },
  // America
  { id: 'erieCanal', d: 1, w: (s, y, c, a) => c === 'US' && y === 1825 && a >= 8, t: 'The Erie Canal is open from the Hudson to Lake Erie. Barges go west with settlers and come back with wheat, and the freight to Buffalo is a tenth of what it was.', i: '🛶' },
  { id: 'knowNothing', w: (s, y, c, a) => c === 'US' && y >= 1854 && y <= 1856 && a >= 16, t: 'The "Know-Nothings" have swept the local elections: against the Irish, against the Catholics, against the Pope. Ask a member and he says he knows nothing.', i: '🎩' },
  { id: 'centennial', d: 1, w: (s, y, c, a) => c === 'US' && y === 1876 && a >= 8, t: 'The Centennial Exhibition in Philadelphia: a Corliss engine as tall as a house, and a Scottish professor\'s machine that carries the voice down a wire.', i: '🎆' },
  { id: 'reconstruction', w: (s, y, c, a) => c === 'US' && CONFEDERATE.includes(stateIdOf(s)) && y >= 1866 && y <= 1876 && a >= 14, t: 'Reconstruction: Black men vote and sit in the legislature, the Freedmen\'s Bureau runs schools, and night riders in white hoods burn the schoolhouses down.', i: '🏛️' },
  // France and Germany
  { id: 'july1830', d: 1, w: (s, y, c, a) => c === 'FR' && y === 1830 && a >= 10, t: 'Three days of barricades in Paris in July: Charles X has gone, and the Duke of Orléans is "King of the French". The tricolour is back on the town hall.', i: '🇫🇷' },
  { id: 'ferry1882', d: 1, w: (s, y, c, a) => c === 'FR' && y === 1882 && a >= 6, t: 'School is free, compulsory and secular now, from six to thirteen: the crucifix has come down from the classroom wall, and the priest and the schoolmaster no longer speak.', i: '🏫' },
  { id: 'zollverein', d: 1, w: (s, y, c, a) => c === 'DE' && y === 1834 && a >= 14, t: 'The Customs Union: the toll barriers between most of the German states are down from the first of January, and the carters cheered at the old border posts.', i: '🚧' },
  { id: 'kulturkampf', w: (s, y, c, a) => c === 'DE' && y >= 1872 && y <= 1878 && a >= 12, t: 'The Kulturkampf: priests fined and jailed for saying Mass against the new laws, the parish without a priest, and civil marriage before the registrar now compulsory.', i: '⛪' },
  // Southern and eastern Europe
  { id: 'brigands', w: (s, y, c, a) => c === 'IT' && ['naples', 'palermo', 'benevento'].includes(rid(s)) && y >= 1861 && y <= 1866 && a >= 10, t: 'Brigands in the hills: the army of the new Kingdom hunts them, shoots suspects, and burns villages that feed them. Half the village is related to a brigand.', i: '🔫' },
  { id: 'macinato', d: 1, w: (s, y, c, a) => c === 'IT' && y === 1869 && a >= 14, t: 'The grist tax: a meter on every millstone, and a tax on every sack of flour ground. There have been riots at the mills.', i: '🌾' },
  { id: 'quintas', w: (s, y, c, a) => c === 'ES' && y <= 1899 && male(s) && a >= 18 && a <= 22, t: 'The draw for the quintas: young men draw lots for military service, and those who can pay the redemption fee buy their way out. Your mother lit a candle to the Virgin.', i: '🎲' },
  { id: 'disaster98', d: 1, w: (s, y, c, a) => c === 'ES' && y === 1898 && a >= 10, t: 'The war with the United States is lost, and with it Cuba, Puerto Rico and the Philippines: "the Disaster". Thin soldiers back from Cuba are begging in the streets.', i: '⚓' },
  { id: 'recruits25', w: (s, y, c, a) => ['RU', 'UA'].includes(c) && y <= 1873 && male(s) && a >= 17 && a <= 30, t: (s, y) => `The village has had to give its recruits again. ${y <= 1834 ? 'Twenty-five' : 'Fifteen'} years in the army: the women keened as for the dead, and there was a wake.`, i: '🪖' },
  { id: 'conscript1874', d: 1, w: (s, y, c, a) => ['RU', 'UA', 'PL'].includes(c) && y === 1874 && a >= 14, t: 'The new military law: every young man of every estate is liable for service now, six years and not twenty-five, and the schooled serve less.', i: '🪖' },
  { id: 'barshchina', w: (s, y, c, a) => ['RU', 'UA'].includes(c) && y <= 1860 && a >= 10, t: 'Three days a week on the lord\'s fields, the barshchina, and the rest on your own strips. The steward has a whip, and the master can sell any of you away.', i: '🌾', st: { happiness: -2 } },
  { id: 'famine1891', d: 1, w: (s, y, c, a) => ['RU'].includes(c) && y === 1891 && a >= 6, t: 'Famine on the Volga: the rye failed, people are eating "hunger bread" of goosefoot and bark, and students from the cities are running soup kitchens.', i: '🌾', k: 'warn', st: { health: -2 } },
  { id: 'january63', d: 1, w: (s, y, c, a) => ['PL'].includes(c) && y === 1863 && a >= 10, t: 'The January Rising: young men have gone into the forests, and the Cossacks are searching the village. Women are wearing black, in mourning for Poland.', i: '🕯️', k: 'warn' },
  { id: 'russify', w: (s, y, c, a) => ['PL'].includes(c) && y >= 1885 && y <= 1899 && a >= 7 && a <= 14, t: 'At school all lessons are in Russian now, even the Polish ones. Your mother teaches you to read Polish at home, from the prayer book, in secret.', i: '📖' },
  // The Ottoman lands, Persia, Egypt
  { id: 'tanzimat', d: 1, w: (s, y, c, a) => c === 'TR' && y === 1839 && a >= 14, t: 'The Gülhane edict, read before the court: the Sultan promises the security of life and property to all his subjects, Muslim or not, fair taxes and a fixed term of military service.', i: '📜' },
  { id: 'muhacir', w: (s, y, c, a) => c === 'TR' && y >= 1878 && y <= 1885 && a >= 8, t: 'Refugees from the Balkans and the Caucasus, the muhacir, have been settled on the edge of town after the war, with nothing but what they carried.', i: '🧳' },
  { id: 'kahvehane', w: (s, y, c, a) => ['TR', 'IR', 'EG'].includes(c) && y <= 1899 && male(s) && a >= 14, t: 'The coffeehouse in the evening: a storyteller with a stick telling the old tales, backgammon, and the men reading the one newspaper aloud.', i: '☕' },
  { id: 'darulfunun', d: 1, w: (s, y, c, a) => c === 'IR' && y === 1851 && a >= 12, t: 'The Dar ul-Funun has opened in Tehran, a college with European teachers: medicine, engineering and the art of war.', i: '🏫' },
  { id: 'irFamine', d: 1, w: (s, y, c, a) => c === 'IR' && y >= 1870 && y <= 1871 && a >= 6, t: 'Two years without rain, and the great famine: bread at ten times its price, and the roads full of people walking to the towns.', i: '🌾', k: 'bad', st: { health: -3 } },
  { id: 'irTelegraph', d: 1, w: (s, y, c, a) => c === 'IR' && y === 1865 && a >= 12, t: 'The Indo-European telegraph has been strung across Persia, from Baghdad to Bushehr; the British run it, and people take sanctuary at the telegraph office, where the Shah\'s men cannot touch them.', i: '📠' },
  { id: 'suezCorvee', w: (s, y, c, a) => c === 'EG' && y >= 1861 && y <= 1864 && male(s) && a >= 15, t: 'Men from the village have been taken for the corvée, to dig the canal at Suez in the desert: a month there, by baskets and hands, and some don\'t come back.', i: '⛏️', st: { stress: 2 } },
  { id: 'suez1869', d: 1, w: (s, y, c, a) => c === 'EG' && y === 1869 && a >= 8, t: 'The Suez Canal is open: the Empress of the French sailed through first, and the Khedive gave a party for the crowned heads of Europe. The debt will be paid by the fellahin.', i: '🚢' },
  { id: 'cottonBoom', w: (s, y, c, a) => c === 'EG' && y >= 1861 && y <= 1866 && a >= 14, t: 'The war in America has stopped its cotton, and Egyptian cotton sells for four times its price. Every field in the Delta is under cotton; some fellahin wear silver.', i: '🌱' },
  { id: 'kuttab', w: (s, y, c, a) => ['EG', 'TR', 'IR', 'PK', 'BD', 'ID', 'NG'].includes(c) && y <= 1899 && a >= 5 && a <= 10, t: 'At the Qur\'an school, sitting on the floor with a slate, you chant the verses after the teacher, who has a long cane.', i: '📖' },
  // Africa
  { id: 'palmOil', w: (s, y, c, a) => c === 'NG' && y >= 1830 && y <= 1899 && a >= 10 && !['kano', 'abuja', 'wudil', 'kwali'].includes(rid(s)), t: 'Palm oil is the trade now that the slave ships have stopped: canoes of oil go down the creeks to the European hulks, and come back with cloth, gin and guns.', i: '🛶' },
  { id: 'yorubaWars', w: (s, y, c, a) => c === 'NG' && ['ibadan', 'saki', 'lagos', 'epe', 'badagry'].includes(rid(s)) && y >= 1820 && y <= 1893 && a >= 10, t: 'The wars between the Yoruba towns go on: the town walls are kept, the farms are worked under guard, and captives are taken on every side.', i: '🛡️', k: 'warn' },
  { id: 'lagos1861', d: 1, w: (s, y, c, a) => c === 'NG' && ['lagos', 'epe', 'badagry'].includes(rid(s)) && y === 1861 && a >= 10, t: 'The British have made Lagos a colony: the Oba signed it away aboard a warship, and a governor sits in a house by the lagoon.', i: '🇬🇧' },
  { id: 'caliphate', w: (s, y, c, a) => c === 'NG' && ['kano', 'abuja', 'wudil', 'kwali'].includes(rid(s)) && y <= 1899 && a >= 10, t: 'The emir\'s men collect the tax for the Caliph at Sokoto. Kano\'s market is full of cloth from its dye pits, sold across the desert.', i: '🕌' },
  { id: 'mission', w: (s, y, c, a) => ['NG', 'KE', 'ZA'].includes(c) && y >= 1846 && y <= 1899 && a >= 6 && a <= 16, t: 'A mission school has opened: reading in the Bible, hymns, a uniform of white cloth, and the missionary saying your parents\' ways are heathen.', i: '⛪' },
  { id: 'caravan', w: (s, y, c, a) => c === 'KE' && y <= 1895 && a >= 10, t: 'A Swahili caravan passed through from the coast, two hundred porters with cloth, wire and beads to trade inland for ivory.', i: '🐘' },
  { id: 'rinderpest', d: 1, w: (s, y, c, a) => c === 'KE' && y === 1891 && a >= 4, t: 'The cattle plague: the herds are dying in their thousands, and with them the people who live on them. Smallpox and hunger have come after it.', i: '🐄', k: 'bad', st: { health: -3, happiness: -3 } },
  { id: 'tsavo', d: 1, w: (s, y, c, a) => c === 'KE' && y === 1898 && a >= 8, t: 'Two lions at the Tsavo river have been taking the railway labourers from their tents at night. The work stopped until an engineer shot them.', i: '🦁' },
  { id: 'capeFree', d: 1, w: (s, y, c, a) => c === 'ZA' && y === 1834 && a >= 10, t: 'Slavery ended at the Cape on the first of December, with "apprenticeship" to the old masters for four years more.', i: '⛓️' },
  { id: 'trek', w: (s, y, c, a) => c === 'ZA' && settler(s) && y >= 1836 && y <= 1845 && a >= 8, t: 'Boer families are leaving the Cape colony in ox wagons for the interior, to be free of British law. Their neighbours sold up to go with them.', i: '🐂' },
  // South Asia
  { id: 'sati1829', d: 1, w: (s, y, c, a) => ['IN', 'BD'].includes(c) && y === 1829 && a >= 12, t: 'The Governor-General has banned sati in Bengal: a widow burning on her husband\'s pyre is a crime now. Raja Rammohan Roy has campaigned for it for years.', i: '📜' },
  { id: 'widow1856', d: 1, w: (s, y, c, a) => ['IN', 'BD', 'PK'].includes(c) && y === 1856 && a >= 14, t: 'The Widow Remarriage Act: Hindu widows may marry again under the law. In your street, nobody expects to see one do it.', i: '📜' },
  { id: 'indigo', d: 1, w: (s, y, c, a) => ['IN', 'BD'].includes(c) && ['kolkata', 'bankura', 'dhaka', 'khulna', 'rajshahi'].includes(rid(s)) && y >= 1859 && y <= 1860 && a >= 12, t: 'The ryots have refused to sow indigo for the planters, whatever the advances and the beatings. A play about it, Nil Darpan, is being read aloud everywhere.', i: '🌿' },
  { id: 'madrasFamine', d: 1, w: (s, y, c, a) => c === 'IN' && ['chennai', 'bengaluru', 'mysuru', 'hyderabad', 'hampi', 'kumbakonam', 'madikeri', 'ooty'].includes(rid(s)) && y === 1877 && a >= 4, t: 'The great famine: two monsoons failed, and grain is being shipped out by rail while people die along the line. The relief camps give a pound of rice for a day\'s stone-breaking.', i: '🌾', k: 'bad', st: { health: -4 } },
  { id: 'plague1896', d: 1, w: (s, y, c, a) => ['IN'].includes(c) && rid(s) === 'mumbai' && y >= 1896 && y <= 1897 && a >= 4, t: 'Plague in Bombay: half the city has fled, and the plague officers are searching houses, carrying the sick off to camps and burning their things.', i: '🐀', k: 'warn', st: { stress: 4 } },
  { id: 'congress1885', d: 1, w: (s, y, c, a) => ['IN', 'PK', 'BD'].includes(c) && y === 1885 && a >= 16 && !poor(s), t: 'Seventy-two delegates have met in Bombay as an Indian National Congress, to petition the government, very loyally, for a share in it.', i: '🏛️' },
  { id: 'canalColony', w: (s, y, c, a) => ['PK'].includes(c) && y >= 1886 && y <= 1899 && a >= 14, t: 'New canals are watering the desert of the western Punjab, and families from your district are being granted land in the canal colonies.', i: '🌊' },
  { id: 'jute', w: (s, y, c, a) => c === 'BD' && y >= 1855 && y <= 1899 && a >= 12, t: 'Everyone is growing jute for the mills on the Hooghly. The price is good one year and ruinous the next, and the moneylender takes his share either way.', i: '🌱' },
  // East and Southeast Asia
  { id: 'chinaExams', w: (s, y, c, a) => c === 'CN' && y <= 1899 && male(s) && a >= 15 && a <= 35 && !poor(s), t: 'You sat the county examination in a cell of the examination hall for days, writing eight-legged essays on the Classics. Almost no one passes.', i: '📜', st: { stress: 3 } },
  { id: 'footbinding', w: (s, y, c, a) => c === 'CN' && y <= 1899 && s.character.gender === 'female' && a >= 5 && a <= 8, t: 'Your mother has begun to bind your feet, folding the toes under with long strips of cloth, tighter each month. Every girl of a good family has it done.', i: '🩹', st: { health: -2, happiness: -3 } },
  { id: 'opiumDen', w: (s, y, c, a) => c === 'CN' && y >= 1843 && y <= 1899 && a >= 16, t: 'There is an opium shop on every street now; a neighbour has sold his land, bit by bit, for the pipe.', i: '💨' },
  { id: 'treatyPort', w: (s, y, c, a) => c === 'CN' && ['shanghai', 'guangzhou'].includes(rid(s)) && y >= 1845 && y <= 1899 && a >= 10, t: 'On the Bund the foreigners have built their banks and their consulates, and they are tried by their own courts.', i: '🏦' },
  { id: 'perry', d: 1, w: (s, y, c, a) => c === 'JP' && ['tokyo', 'yokosuka', 'hakone'].includes(rid(s)) && y === 1853 && a >= 8, t: 'Black ships in Edo Bay: four American steam warships, belching smoke. People are buying up rice and swords, and the woodblock printers can\'t make pictures of them fast enough.', i: '⚓' },
  { id: 'zangiri', d: 1, w: (s, y, c, a) => c === 'JP' && y === 1871 && male(s) && a >= 14, t: 'The topknot may be cut, by decree. "Tap a cropped head and it plays the sound of civilisation," the song goes. Your father keeps his.', i: '💇' },
  { id: 'gakusei', d: 1, w: (s, y, c, a) => c === 'JP' && y >= 1872 && y <= 1873 && a >= 5 && a <= 12, t: 'The new school system: a primary school for every district, desks and Western arithmetic. Your parents must pay the fees and lose your work in the fields.', i: '🏫' },
  { id: 'conscriptJP', d: 1, w: (s, y, c, a) => c === 'JP' && y === 1873 && male(s) && a >= 14, t: 'The conscription law: farmers\' sons will be soldiers now, not just samurai. Some villages rose against the "blood tax".', i: '🪖' },
  { id: 'swordBan', d: 1, w: (s, y, c, a) => c === 'JP' && y === 1876 && a >= 14, t: 'Samurai may no longer wear their swords in public, and their stipends have been turned into government bonds. A samurai family on your street has opened a shop.', i: '⚔️' },
  { id: 'koreaExams', w: (s, y, c, a) => c === 'KR' && y <= 1893 && male(s) && a >= 15 && a <= 35 && !poor(s), t: 'You went up to the capital for the civil service examination, with your brushes and your ink stone, as your grandfather did.', i: '📜' },
  { id: 'byeongin', d: 1, w: (s, y, c, a) => c === 'KR' && y === 1866 && a >= 12, t: 'The Regent has ordered the Catholics hunted down: French priests and thousands of converts executed. A French squadron has attacked Ganghwa Island in revenge.', i: '✝️', k: 'warn' },
  { id: 'donghak', d: 1, w: (s, y, c, a) => c === 'KR' && y === 1894 && a >= 12, t: 'The Donghak peasant army has risen in the south against corrupt magistrates; Chinese and Japanese troops have both come in, and are fighting each other on Korean soil.', i: '🔥', k: 'warn' },
  { id: 'topknot', d: 1, w: (s, y, c, a) => c === 'KR' && y === 1895 && male(s) && a >= 14, t: 'The order to cut the topknot: officials cut men\'s hair at the city gates. Your father says the body is a gift from his parents, and stayed home.', i: '💇' },
  { id: 'vnExams', w: (s, y, c, a) => c === 'VN' && y <= 1899 && male(s) && a >= 15 && a <= 35 && !poor(s), t: 'The regional examinations: thousands of candidates camped in the field with their tents and ink, and the names of those who passed read out from a tower.', i: '📜' },
  { id: 'saigon1859', d: 1, w: (s, y, c, a) => c === 'VN' && ['hcmc', 'cantho'].includes(rid(s)) && y === 1859 && a >= 10, t: 'French and Spanish ships have taken the citadel at Gia Định. Families are leaving for the countryside, and the French are flattening the citadel.', i: '⚓', k: 'warn' },
  { id: 'catholicsVN', w: (s, y, c, a) => c === 'VN' && y >= 1833 && y <= 1862 && a >= 10, t: 'The court has forbidden the Christian religion: Catholic villagers have been branded on the cheek, and priests hide in the rafters.', i: '✝️' },
  { id: 'tonkin', d: 1, w: (s, y, c, a) => c === 'VN' && ['hanoi', 'haiphong', 'ninhbinh'].includes(rid(s)) && y >= 1882 && y <= 1884 && a >= 10, t: 'The French are taking Tonkin: gunboats on the Red River, the Black Flags fighting them, and the citadel at Hanoi under the tricolour.', i: '⚓', k: 'warn' },
  { id: 'cultuurstelsel', w: (s, y, c, a) => c === 'ID' && y >= 1830 && y <= 1870 && a >= 12, t: 'The Cultivation System: a fifth of the village land must grow coffee, sugar or indigo for the government, and the regent and the village head take a cut of what you deliver.', i: '☕', st: { stress: 2 } },
  { id: 'krakatoa', d: 1, w: (s, y, c, a) => c === 'ID' && ['jakarta', 'bandung', 'garut', 'medan', 'berastagi'].includes(rid(s)) && y === 1883 && a >= 4, t: 'In August a sound like cannon fire went on all night. Krakatoa has exploded; the sea came in over the coast of the Sunda Strait and tens of thousands are dead. The sunsets are red for months.', i: '🌋', k: 'warn' },
  { id: 'aceh', w: (s, y, c, a) => c === 'ID' && ['medan', 'berastagi', 'parapat'].includes(rid(s)) && y >= 1873 && y <= 1899 && a >= 12, t: 'The Dutch war against Aceh, to the north, goes on and on; the tobacco planters around Deli bring in Chinese and Javanese coolies on contracts.', i: '🛡️' },
  { id: 'polo', w: (s, y, c, a) => c === 'PH' && y <= 1883 && male(s) && a >= 16 && a <= 60, t: 'Forty days of polo, labour owed to the government each year: on the roads, the bridges or the church. A man with money can pay the falla instead.', i: '⛏️', st: { stress: 2 } },
  { id: 'tobaccoPH', w: (s, y, c, a) => c === 'PH' && y <= 1881 && a >= 12, t: 'The tobacco monopoly: the farmers of the north must grow tobacco and sell it only to the government, at its price. A man was flogged for keeping some back.', i: '🚬' },
  { id: 'gomburza', d: 1, w: (s, y, c, a) => c === 'PH' && y === 1872 && a >= 10, t: 'Three Filipino priests have been garrotted in Manila after the mutiny at Cavite, though everyone says they had nothing to do with it. People took off their hats when the bells tolled.', i: '🕯️', k: 'warn' },
  { id: 'ph1898', d: 1, w: (s, y, c, a) => c === 'PH' && y === 1898 && a >= 10, t: 'Independence has been proclaimed at Kawit, with a new flag and an anthem. Then the Americans, who sank the Spanish fleet, would not let the Filipino army into Manila.', i: '🇵🇭', k: 'milestone' },
  // The Americas
  { id: 'mx1847', d: 1, w: (s, y, c, a) => c === 'MX' && y === 1847 && a >= 10, t: 'American soldiers are in Mexico City. The cadets of Chapultepec died defending the castle; by the treaty half the country\'s land will go north.', i: '⚔️', k: 'warn' },
  { id: 'cincoMayo', d: 1, w: (s, y, c, a) => c === 'MX' && y === 1862 && a >= 10, t: 'At Puebla, on the fifth of May, the Mexican army beat the French. Church bells rang across the country, though the French will be back with more.', i: '🔔' },
  { id: 'tiendaRaya', w: (s, y, c, a) => c === 'MX' && y >= 1860 && y <= 1899 && a >= 14 && poor(s), t: 'On the hacienda you are paid in tokens good only at the tienda de raya, the estate store; your debt there passes to your children, and nobody leaves owing.', i: '🏚️', st: { stress: 2 } },
  { id: 'paraguayWar', w: (s, y, c, a) => ['BR', 'AR'].includes(c) && y >= 1865 && y <= 1869 && a >= 10, t: (s, y, c) => (c === 'BR' ? 'The war in Paraguay drags on. Your town has sent its "Volunteers of the Fatherland", some volunteered by the police; the letters come back full of cholera and mud.' : 'The war in Paraguay drags on. The provinces are sending men by the levy, and some have deserted rather than go; the letters come back full of cholera and mud.'), i: '⚔️' },
  { id: 'brImmigrants', w: (s, y, c, a) => c === 'BR' && ['saopaulo', 'riodejaneiro'].includes(rid(s)) && y >= 1886 && y <= 1899 && a >= 10, t: 'Italian families off the ships at Santos fill the immigrants\' hostel in São Paulo, on their way to the coffee estates, contracted to work the colonos\' rows.', i: '☕' },
  { id: 'republicBR', d: 1, w: (s, y, c, a) => c === 'BR' && y === 1889 && a >= 10, t: 'On the fifteenth of November the army proclaimed a republic, and the Emperor has sailed for Europe. Most people heard about it afterwards.', i: '🇧🇷', k: 'milestone' },
  { id: 'caseros', d: 1, w: (s, y, c, a) => c === 'AR' && y === 1852 && a >= 10, t: 'Rosas is beaten at Caseros and has fled to England on a British ship. People have taken the red ribbons of his party off their doors.', i: '🎗️' },
  { id: 'conventillo', w: (s, y, c, a) => c === 'AR' && rid(s) === 'buenosaires' && y >= 1880 && y <= 1899 && a >= 6, t: 'Your conventillo is an old mansion with a family in every room around the patio: Genoese, Galicians, Basques and Turks, one tap and one privy, and the tango at night.', i: '🏘️' },
  { id: 'desert1879', d: 1, w: (s, y, c, a) => c === 'AR' && y === 1879 && a >= 12, t: 'General Roca\'s "Conquest of the Desert": the army has pushed the frontier to the Río Negro, the indigenous peoples killed or driven off their land, and the land handed out in great estates.', i: '🐎' },
  { id: 'panamaRR', d: 1, w: (s, y, c, a) => c === 'CO' && y === 1855 && a >= 10, t: 'The railroad across the Isthmus of Panama is finished, built by an American company with labourers from China, Ireland and Jamaica, thousands of whom died of fever.', i: '🚂' },
  { id: 'coTobacco', w: (s, y, c, a) => c === 'CO' && y >= 1850 && y <= 1875 && a >= 12, t: 'Tobacco from Ambalema is going down the Magdalena by steamboat to Europe, and there is money in the river towns for the first time anyone can remember.', i: '🚢' },
  { id: 'thousandDays', d: 1, w: (s, y, c, a) => c === 'CO' && y === 1899 && a >= 12, t: 'The Liberals have risen against the government: civil war again. Men are being taken for the army off the roads.', i: '⚔️', k: 'warn' },
  { id: 'rebellion1837', d: 1, w: (s, y, c, a) => c === 'CA' && y === 1837 && a >= 10, t: 'Rebellion: the Patriotes in Lower Canada, and Mackenzie\'s men at Montgomery\'s Tavern above Toronto, put down by the redcoats and the militia by Christmas.', i: '🔥' },
  { id: 'confed1867', d: 1, w: (s, y, c, a) => c === 'CA' && y === 1867 && a >= 8, t: 'On the first of July Canada became a Dominion, the colonies joined in Confederation. Bonfires, fireworks and a picnic in the square.', i: '🍁', k: 'milestone' },
  { id: 'lastSpike', d: 1, w: (s, y, c, a) => c === 'CA' && y === 1885 && a >= 10, t: 'The last spike of the Canadian Pacific has been driven in the mountains: you can go by train from Montreal to the Pacific.', i: '🚂' },
  { id: 'transportEnd', d: 1, w: (s, y, c, a) => c === 'AU' && y === 1840 && a >= 10, t: 'No more convicts are to be sent to New South Wales. The free settlers cheered; the squatters say they will run short of hands.', i: '⛓️' },
  { id: 'selection', w: (s, y, c, a) => c === 'AU' && y >= 1861 && y <= 1890 && a >= 18, t: 'Under the selection acts a family can pick out a block of crown land on the squatters\' runs and farm it. The squatters pick the best by dummies, and the selectors\' children go barefoot.', i: '🌾' },
  { id: 'bushrangers', w: (s, y, c, a) => c === 'AU' && y >= 1850 && y <= 1880 && a >= 8, t: 'The coach was stuck up by bushrangers on the road to the diggings; the papers half admire them.', i: '🐎' },

  /* Temperance, the chapel, Sunday school, the parish */
  { id: 'pledge', w: (s, y, c, a) => ['GB', 'US', 'CA', 'AU', 'NZ'].includes(c) && y >= 1833 && y <= 1899 && a >= 12, t: (s, y) => `You have signed the pledge at the temperance hall: no ale, no gin, no spirits.${y >= 1878 ? ' A blue ribbon on your coat says so.' : ' Your name is in the book, and the whole street knows it.'}`, i: '🎗️' },
  { id: 'fatherMathew', d: 1, w: (s, y, c, a) => c === 'IE' && y >= 1839 && y <= 1842 && a >= 10, t: 'Father Mathew\'s temperance crusade came to town: thousands knelt in the street to take the pledge, and the distillery has laid men off.', i: '🎗️' },
  { id: 'maineLaw', d: 1, w: (s, y, c, a) => c === 'US' && y === 1851 && a >= 14, t: 'Maine has banned the sale of liquor. The temperance men say every state will follow.', i: '🍺' },
  { id: 'womansCrusade', d: 1, w: (s, y, c, a) => c === 'US' && y === 1874 && a >= 12, t: 'Women are kneeling and singing hymns outside the saloons until they close. This year they have founded the Woman\'s Christian Temperance Union.', i: '🎗️' },
  { id: 'bandOfHope', w: (s, y, c, a) => c === 'GB' && y >= 1847 && y <= 1899 && a >= 6 && a <= 14, t: 'The Band of Hope on Tuesday nights: magic-lantern slides of the drunkard\'s ruin, songs, and a promise never to touch drink.', i: '🎶' },
  { id: 'swedeBrannvin', d: 1, w: (s, y, c, a) => c === 'SE' && y === 1860 && a >= 14, t: 'Distilling brännvin at home for your own household is banned from now on. Every farm had its still; now the revenue men are coming.', i: '🥃' },
  { id: 'sundaySchool', w: (s, y, c, a) => ['GB', 'US', 'CA', 'AU', 'NZ', 'IE'].includes(c) && y <= 1899 && a >= 5 && a <= 13, t: 'Sunday school: the Bible, reading and writing on a slate, and a prize book at Christmas for good attendance. It is the only school some of the children go to.', i: '📖' },
  { id: 'whitWalk', d: 1, w: (s, y, c, a) => c === 'GB' && ['manchester', 'skipton', 'kendal'].includes(rid(s)) && y <= 1899 && a >= 5 && a <= 12 && rngOf(s).chance(0.5), t: 'The Whit walk: in new clothes, every Sunday school in the town processing behind its banner and a brass band, then buns and races in the field.', i: '🎺', st: { happiness: 3 } },
  { id: 'banns', w: (s, y, c, a) => CHRISTIAN.includes(c) && y <= 1899 && a >= 18 && a <= 30 && (s.people?.list ?? []).some((p) => p.alive !== false && p.relation === 'fiance'), t: 'The banns were read three Sundays running in the parish church, so that anyone who knew a reason why you should not marry could say so.', i: '⛪' },
  { id: 'vestry', w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y <= 1868 && a >= 21 && !poor(s), t: 'The vestry has set the church rate, and the chapel people are refusing to pay it towards a church they never set foot in.', i: '⛪' },
  { id: 'register', w: (s, y, c, a) => ['FR', 'IT', 'ES', 'PL', 'MX', 'BR', 'AR', 'CO', 'PH', 'PT'].includes(c) && y <= 1899 && a >= 3 && a <= 10, t: 'The priest knows every family in the parish: he baptised you, he keeps the register, and he will marry and bury you. The feast of the patron saint is the best day of the year.', i: '⛪' },
  { id: 'chapelSplit', w: (s, y, c, a) => c === 'GB' && ['cardiff', 'brecon', 'aberystwyth', 'llandudno', 'cornwall'].includes(rid(s)) && y >= 1820 && y <= 1899 && a >= 10, t: 'The chapel is the centre of everything: three services on Sunday, the prayer meeting, the singing festival, and the minister who knows when you\'ve missed one.', i: '🎶' },

  /* The poor law, the workhouse, the clubs */
  { id: 'newPoorLaw', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1835 && a >= 12, t: 'Under the new Poor Law the parish will give no more relief to the able-bodied at home: they must go into the workhouse. They are building one outside town; people already call it the Bastille.', i: '🏚️' },
  { id: 'andover', d: 1, w: (s, y, c, a) => c === 'GB' && y === 1845 && a >= 12, t: 'The papers report that paupers at the Andover workhouse were so hungry they fought over the bones they were set to crush for manure.', i: '🦴' },
  { id: 'workhouseFear', w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y >= 1835 && y <= 1899 && a >= 10 && poor(s), t: 'A family two doors down went into the workhouse this winter: the man to one ward, the wife to another, the children to a third. You saw them once, through the railings.', i: '🏚️', st: { stress: 2 } },
  { id: 'oakum', w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y >= 1835 && y <= 1899 && a >= 16 && poor(s) && !working(s), t: 'You spent a night in the casual ward: a bath, a bowl of skilly, a plank to sleep on, and a morning picking oakum before they let you out.', i: '🪢', st: { happiness: -3, health: -1 } },
  { id: 'irishWorkhouse', w: (s, y, c, a) => c === 'IE' && y >= 1846 && y <= 1851 && a >= 6, t: 'The workhouse at the edge of town was built for eight hundred and holds three thousand. Fever sheds stand in the yard, and there is a cart to the famine pit every morning.', i: '🏚️', k: 'warn', st: { stress: 4 } },
  { id: 'parishApprentice', w: (s, y, c, a) => c === 'GB' && y <= 1844 && a >= 8 && a <= 13 && poor(s), t: 'The overseers of the poor have bound a cartload of workhouse children as "parish apprentices" to a cotton mill in the north, until they are twenty-one.', i: '🧒' },
  { id: 'indentures', w: (s, y, c, a) => ANGLO.includes(c) && y <= 1899 && a >= 13 && a <= 16 && !working(s), t: 'A boy from your street signed his indentures today: seven years with a master, his board and keep, no wages, no marrying, no taverns, and his trade at the end of it.', i: '📜' },
  { id: 'friendlyNight', w: (s, y, c, a) => ['GB', 'IE', 'AU', 'NZ'].includes(c) && y >= 1820 && y <= 1899 && a >= 18 && working(s), t: 'Club night at the Oddfellows\' lodge, upstairs at the inn: the subscriptions paid, the sick visited, and a man in a sash reading the rules aloud.', i: '🍺' },
  { id: 'paupersGrave', w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y <= 1899 && a >= 12 && poor(s), t: 'An old woman on your street was buried by the parish: a plain deal box, no mourners\' coach, and a shared grave. The whole street put a penny a week into the burial club after that.', i: '⚰️' },
  { id: 'mutualUS', w: (s, y, c, a) => c === 'US' && y >= 1840 && y <= 1899 && a >= 20 && working(s), t: 'You belong to a lodge now: dues every month, a funeral with a brass band when you go, and a little money for the widow.', i: '🤝' },
  { id: 'hiringFairLog', w: (s, y, c, a) => ['GB', 'IE'].includes(c) && y <= 1899 && a >= 13 && a <= 25 && !['london', 'manchester', 'birmingham', 'glasgow', 'edinburgh', 'cardiff', 'belfast', 'dublin'].includes(rid(s)), t: 'It was the Martinmas hiring in the market town: the farm lads and lasses in their best, the farmers pinching arms and asking for a "character" from the last place.', i: '🌾' },
];

// The cholera years for the rest of each country (outside the cities above). Approximation.
const COUNTRY_CHOLERA = {
  GB: [1832, 1849, 1854, 1866], IE: [1832, 1849], FR: [1832, 1849, 1854, 1866], DE: [1831, 1849, 1866, 1873], AT: [1831, 1855, 1866], HU: [1831, 1849, 1873],
  IT: [1836, 1855, 1867, 1884], ES: [1834, 1855, 1865, 1885], PL: [1831, 1848, 1852, 1866, 1873, 1892], RU: [1830, 1848, 1866, 1892], UA: [1831, 1848, 1872, 1892],
  US: [1832, 1849, 1866], CA: [1832, 1849, 1854], MX: [1833, 1850], BR: [1855], AR: [1867], TR: [1831, 1847, 1865, 1893], EG: [1831, 1848, 1865, 1883, 1896],
  IR: [1846, 1867, 1892], JP: [1858, 1879, 1886], KR: [1821, 1859, 1886], PH: [1820, 1882], CN: [1820, 1862], VN: [1820, 1849], ID: [1821, 1864],
  IN: [1817, 1861, 1875, 1892], PK: [1861, 1875, 1892], BD: [1817, 1861, 1875, 1892],
};
/** The year a line reaches a district the tables don't name: seeded, ten to forty years after the country's first. Approximation. */
function townLineYear(state, c) {
  const first = FIRST_LINE[c][0];
  const r = new Random((((state.world?.seed ?? 3) * 101) ^ (String(state.character.regionId ?? '').length * 977 + first)) >>> 0);
  return Math.min(1899, first + r.int(10, 40));
}


function civilWarLines() {
  // The war's year: 0 is the year it began (in this world; History.js may move it).
  const war = (s, y) => { const r = ev(s, 'usCivilWar'); return r && y >= r.year && (r.ended == null || y <= r.ended) ? y - r.year : null; };
  const south = (s) => CONFEDERATE.includes(stateIdOf(s));
  const us = (s, y, c, a, k, side) => c === 'US' && a >= 8 && !isEnslaved(s) && war(s, y) != null && war(s, y) >= k && south(s) === side;
  return [
    { id: 'cwRally', d: 1, w: (s, y, c, a) => us(s, y, c, a, 0, false) && war(s, y) === 0, t: 'The town turned out with flags and a band to see the county\'s regiment off for ninety days. The boys said it would be over by harvest.', i: '🥁' },
    { id: 'cwRallyS', d: 1, w: (s, y, c, a) => us(s, y, c, a, 0, true) && war(s, y) === 0, t: 'The ladies sewed a flag for the county\'s company, and the boys marched to the depot to cheers. One Southerner, they say, can whip ten Yankees.', i: '🥁' },
    { id: 'cwSanitary', w: (s, y, c, a) => us(s, y, c, a, 0, false), t: 'The women of the church meet three afternoons a week for the Sanitary Commission: rolling bandages, knitting socks, and packing jars of pickles for the hospitals.', i: '🧶' },
    { id: 'cwGreenbacks', d: 1, w: (s, y, c, a) => us(s, y, c, a, 1, false) && war(s, y) === 1, t: 'Paper "greenbacks" are legal money now, backed by nothing but the government\'s word; the gold coins have vanished into stockings, and the stores give change in postage stamps.', i: '💵' },
    { id: 'cwLists', w: (s, y, c, a) => us(s, y, c, a, 1, false) || us(s, y, c, a, 1, true), t: 'After every battle a crowd waits outside the telegraph office for the casualty lists, and the minister goes from house to house.', i: '📜', k: 'warn', st: { stress: 3 } },
    { id: 'cwDraft', d: 1, w: (s, y, c, a) => us(s, y, c, a, 2, false) && war(s, y) === 2, t: 'The draft has come: names drawn from a wheel at the provost marshal\'s office. A man can pay three hundred dollars to be excused, or hire a substitute: "a rich man\'s war and a poor man\'s fight".', i: '🎡', k: 'warn' },
    { id: 'cwRiots', d: 1, w: (s, y, c, a) => us(s, y, c, a, 2, false) && war(s, y) === 2 && rid(s) === 'nyc', t: 'Four days of draft riots in New York: the draft office burned, Black New Yorkers hunted through the streets, the Colored Orphan Asylum set on fire. Troops from Gettysburg put it down.', i: '🔥', k: 'bad', st: { stress: 6 } },
    { id: 'cwInflation', w: (s, y, c, a) => us(s, y, c, a, 1, true), t: 'Confederate dollars buy less every month: flour is a hundred dollars a barrel and rising. People trade eggs for cloth instead.', i: '💸', st: { stress: 2 } },
    { id: 'cwCoffee', w: (s, y, c, a) => us(s, y, c, a, 1, true), t: 'The blockade: no coffee, so it\'s parched corn, okra seed and chicory; no salt, so people dig up the smokehouse floor and boil the dirt for it.', i: '☕' },
    { id: 'cwConscription', d: 1, w: (s, y, c, a) => us(s, y, c, a, 1, true) && war(s, y) === 1, t: 'The Confederacy has conscripted every white man from eighteen to thirty-five, the first draft in American history. Men who own twenty slaves are exempt: "a rich man\'s war".', i: '🎡', k: 'warn' },
    { id: 'cwBreadRiot', d: 1, w: (s, y, c, a) => us(s, y, c, a, 2, true) && war(s, y) === 2, t: 'Women in Richmond, they say, broke into the shops crying for bread, and Jefferson Davis himself threw coins at them from a cart to make them go home.', i: '🍞' },
    { id: 'cwForage', w: (s, y, c, a) => us(s, y, c, a, 3, true), t: 'Soldiers came for the horses and the hogs, with paper promises to pay. Half the men of the county are dead, wounded or gone; the women run the farms.', i: '🐖', k: 'warn', st: { happiness: -3 } },
  ];
}

/* ------------------------------------------------------------------ */
/* The module                                                          */
/* ------------------------------------------------------------------ */
/** Lines open to this life this year (the ones not yet seen). */
export function c19Lines(state, y = yearNow(state)) {
  const c = cc(state);
  const a = state.character.age;
  const seen = state.c19?.seen ?? {};
  return LINES.filter((l) => (l.every ? !seen[`${l.id}${y}`] && !Object.keys(seen).some((k) => k.startsWith(l.id) && y - seen[k] < 3) : !seen[l.id]) && l.w(state, y, c, a));
}

export const NineteenthCenturyModule = {
  id: 'c19',
  order: 33.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    if (!state.era || y > 1939 || !state.character.alive || isEnslaved(state)) return;
    const rng = rngOf(state);
    const c19 = (state.c19 ??= { seen: {}, club: null });
    const c = cc(state);
    const picks = [];
    if (y <= 1899) {
      const fits = c19Lines(state, y);
      const dated = fits.filter((l) => l.d).slice(0, 2);
      const ambient = fits.filter((l) => !l.d);
      picks.push(...dated);
      if (ambient.length && rng.chance(dated.length ? 0.2 : 0.35)) picks.push(rng.pick(ambient));
    }
    for (const l of picks) {
      c19.seen[l.every ? `${l.id}${y}` : l.id] = y;
      ctx.log(typeof l.t === 'function' ? l.t(state, y, c) : l.t, l.i, l.k ?? 'info');
      for (const [k, v] of Object.entries(l.st ?? {})) ctx.stat(k, v);
    }
    // The everyday, by topic: two lines a year, the topic rotating (OldDaysPools*.js).
    for (const line of poolLines(state, y, picks.length >= 2 ? 1 : 2, rng)) {
      const [, id, , , , text, icon] = line;
      c19.seen[`p.${id}`] = y;
      ctx.log(typeof text === 'function' ? text(state, y, c) : text, icon, 'info');
    }
    // The cholera can touch you, too (a small chance; the headline epidemic is History.js's).
    if (picks.some((l) => l.id.startsWith('cholera')) && rng.chance(0.06)) {
      ctx.stat('health', -rng.int(8, 16));
      ctx.log('You were taken with it: cramps, the blue skin, and three days you hardly remember. You lived.', '🤒', 'bad');
    }
    clubs(ctx, state, y, rng);
  },
  resolvers: {
    club(ctx, data, optionId) {
      const { state } = ctx;
      const c19 = (state.c19 ??= { seen: {}, club: null });
      if (optionId === 'friendly') {
        c19.club = 'friendly';
        ctx.log(state.character.countryId === 'US' ? 'You were initiated into the lodge, with a password and a handshake. Dues every month: sick pay if you can\'t work, and a decent funeral.' : 'You were made a member of the friendly society, in a sash, with a handshake. A few pence a week for sick pay if you can\'t work, and a decent funeral.', '🤝', 'good');
        ctx.stat('stress', -2);
      } else if (optionId === 'burial') {
        c19.club = 'burial';
        ctx.log('A penny a week to the burial club, collected at the door on Saturday. Whatever else, there will be no pauper\'s grave.', '⚰️', 'info');
        ctx.stat('stress', -1);
      } else {
        c19.club = c19.club ?? null;
        ctx.log('You kept your pennies. The collector wrote your name down anyway, "for next time".', '🪙', 'muted');
      }
    },
  },
};

const TOPICS = ['work', 'home', 'town', 'church', 'money', 'health', 'travel', 'news'];
/**
 * Up to n everyday lines for this year, from different topics, rotating where the last year left
 * off. A pool line spanning three years or fewer (a dated piece of news) comes first, whatever the topic.
 */
export function poolLines(state, y, n, rng) {
  const c = cc(state);
  const a = state.character.age;
  const c19 = (state.c19 ??= { seen: {}, club: null });
  const open = ALL_POOL.filter((l) => !c19.seen[`p.${l[1]}`] && admits(l, state, y, c, a));
  const out = [];
  const datedNews = open.find((l) => l[3] - l[2] <= 2);
  if (datedNews) out.push(datedNews);
  let i = c19.topic ?? Math.floor(rng.next() * TOPICS.length);
  for (let tries = 0; out.length < n && tries < TOPICS.length; tries++, i = (i + 1) % TOPICS.length) {
    const here = open.filter((l) => l[0] === TOPICS[i] && !out.includes(l));
    if (here.length) out.push(rng.pick(here));
  }
  c19.topic = i % TOPICS.length;
  return out;
}

const CLUB_LANDS = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'];
function clubs(ctx, state, y, rng) {
  const c19 = state.c19;
  const a = state.character.age;
  // Dues, and sick pay when you're laid low. Sums are in today's dollars (the game shows the
  // period's money): a few pence a week then was roughly this much now (Approximation).
  if (c19.club === 'friendly') {
    ctx.spend(ctx.today(120), 'Friendly society dues', { allowDebt: true });
    if (state.stats.health < 40 && working(state) && rng.chance(0.6)) {
      ctx.earn(ctx.today(900), 'Sick pay from the society');
      ctx.log('The society\'s sick steward called, saw you were really ill, and paid out your sick money for the weeks you were off.', '🤝', 'good');
    }
  } else if (c19.club === 'burial') ctx.spend(ctx.today(40), 'Burial club pennies', { allowDebt: true });
  // The decision: rare, once a life, for a working adult in the right place.
  if (c19.asked || c19.club || !CLUB_LANDS.includes(cc(state)) || y < 1820 || a < 18 || a > 45 || !working(state) || !rng.chance(0.2)) return;
  c19.asked = y;
  const us = cc(state) === 'US';
  ctx.prompt({
    type: 'c19.club', icon: '🤝', title: us ? 'The Lodge' : 'The Friendly Society',
    text: us ? 'A man from work asks you to join his lodge. The dues pay a doctor\'s bill, sick money and your funeral. Nobody else will.' : 'The secretary of the Oddfellows\' lodge asks if you\'ll join. Pay in a few pence a week, and the society pays you when you\'re sick and buries you when you die. Nobody else will.',
    options: [
      { id: 'friendly', label: us ? '🤝 Join the lodge' : '🤝 Join the society', hint: 'Dues every week; sick pay when you need it' },
      { id: 'burial', label: '⚰️ Just the burial club, a penny a week', hint: 'No pauper\'s grave' },
      { id: 'decline', label: '🪙 Keep your pennies' },
    ],
  });
}
