/**
 * Holidays and travel of their day: who got time off, where they went, what it cost, and what
 * stopped them going. Extends what exists: the "Holiday at Home" activity (life/Activities.js),
 * the Going Out list (life/LeisureOfTheDay.js: Grand Tour, spa, seaside, Butlin's, package,
 * cruise, road trip, skiing) and trips abroad on the Move tab (world/Travel.js,
 * world/TravelOfTheDay.js).
 *
 *   Time off       Wakes Weeks (Lancashire mill towns, unpaid); the Bank Holidays Act 1871 ("St
 *                  Lubbock's Days"); paid holidays by law: the Soviet Labour Code (1922, two
 *                  weeks), France's congés payés (1936, two weeks; three 1956, four 1969, five
 *                  1982), Britain's Holidays with Pay Act (1938; three weeks under the Working
 *                  Time Regulations 1998, four from 1999, 5.6 from 2009), West Germany's
 *                  Bundesurlaubsgesetz (1963). America never legislated paid leave: it came with
 *                  the job, two weeks for most by the 1950s. Before paid leave, a week off was a
 *                  week's wages lost.
 *   Where          the watering place (Bath, Baden-Baden, Vichy, Saratoga, Karlsbad); the seaside
 *                  resort by railway (Brighton, Blackpool, Scarborough, Coney Island, Atlantic
 *                  City, Scheveningen, Ostend, Trouville, Rimini, Sopot, Manly, Mar del Plata);
 *                  national parks (Yellowstone 1872, Banff 1885); KdF holidays (Germany
 *                  1934–39); the Soviet putyovka to a sanatorium in Sochi or the Crimea; the
 *                  East bloc's trade-union holidays (Poland's FWP wczasy, the ROH, Balaton,
 *                  Golden Sands); caravans and motoring (Germans over the Brenner to the
 *                  Adriatic); motels and Route 66 (1926); Disneyland (1955); Airbnb (2008).
 *   Going Out adds Thomas Cook's excursion trains (from 1841), the Bank Holiday, Wakes Week, the
 *                  KdF trip, the first congés payés, the putyovka, Club Med (1950), the hippie
 *                  trail (to 1979), Interrail (1972), backpacking with a Lonely Planet (1973),
 *                  a caravan holiday, a national park, and the budget-airline city break
 *                  (Southwest 1971/79, Ryanair 1985 and low fares from the 1990s, easyJet 1995).
 *   Barred         the Iron Curtain lets bloc citizens holiday only inside the bloc (an exit
 *                  permit and a trade-union voucher); South African passports were refused across
 *                  independent Africa and India under apartheid; borders shut in the pandemic's
 *                  first year (COVID 2020), tests and quarantine in the second. Passports became
 *                  general after the 1920 Paris Conference (world/Travel.js: none needed pre-1914).
 *   Incidents      real ones, now and then, on a trip abroad that year: Court Line's collapse
 *                  (1974), Laker (1982), 9/11's grounding (2001), the Boxing Day tsunami (2004),
 *                  the Eyjafjallajökull ash cloud (2010), Monarch (2017), Thomas Cook (2019) and
 *                  the March 2020 scramble home.
 *
 * state.holidaysDay = { told: { [lawId]: year } }
 * Its own random stream (so this module's draws never shift anyone else's).
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { priceLevel, COUNTRIES } from '../world/Countries.js';
import { TRAVEL_ERA } from '../world/Travel.js';
import '../world/TravelOfTheDay.js'; // sets TRAVEL_ERA first; this module wraps it
import { LEISURE } from './LeisureOfTheDay.js';
import { HOLIDAY_ERA } from './Activities.js';
import { regionsHere } from './Regions.js';
import { spouseOf, minorChildren, clampRel } from '../people/People.js';

const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 6151 + 4049 + salt)) >>> 0);
const cc = (state) => state.character?.countryId ?? 'US';
const historic = (state) => Boolean(state?.era) && yearNow(state) < PRESENT;
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const pick = (rng, list) => list[rng.int(0, list.length - 1)];
/** Which year of the pandemic this is (0 the first, 1 the second), or null. */
const pandemicYear = (state) => {
  const p = state.world?.pandemic;
  if (!p?.active || p.since == null) return null;
  return state.character.age - p.since;
};

const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];
const EAST_BLOC = ['PL', 'HU', 'CZ', 'SK', 'BG', 'RO', 'MN'];
const WEST_EUROPE = ['GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'CH', 'AT', 'IT', 'ES', 'PT', 'DK', 'SE', 'NO', 'FI', 'IS', 'GR'];
const WESTERN = [...WEST_EUROPE, 'US', 'CA', 'AU', 'NZ'];

/* ------------------------------------------------------------------ */
/* Time off                                                            */
/* ------------------------------------------------------------------ */
/**
 * Paid leave by law (or, in America, by custom), as [from, weeks, name].
 * Approximation: a statutory minimum is taken to cover every employee; in practice the early laws
 * (Britain 1938, France 1936) reached most wage-earners within a few years, not at once.
 */
const PAID_LEAVE = {
  GB: [[1938, 1, 'the Holidays with Pay Act 1938'], [1952, 2, 'two weeks under most wage agreements'], [1998, 3, 'the Working Time Regulations 1998'], [1999, 4, 'the Working Time Regulations'], [2009, 5.6, 'the Working Time Regulations']],
  IE: [[1939, 1, 'the Holidays (Employees) Act 1939'], [1973, 3, 'the Holidays (Employees) Act 1973'], [1997, 4, 'the Organisation of Working Time Act 1997']],
  FR: [[1936, 2, 'the congés payés (20 June 1936)'], [1956, 3, 'the third week (1956)'], [1969, 4, 'the fourth week (1969)'], [1982, 5, 'the fifth week (1982)']],
  // Approximation: Weimar and KdF-era collective agreements gave most workers about a week.
  DE: [[1919, 1, 'collective agreements'], [1963, 3, 'the Bundesurlaubsgesetz (1963)'], [1995, 4, 'the Bundesurlaubsgesetz']],
  RU: [[1922, 2, 'the Labour Code of 1922'], [1968, 3, 'the Fundamentals of Labour Legislation (1970)']],
  // Approximation: no US law, ever; paid vacation spread through employers from the 1940s.
  US: [[1945, 2, 'your employer (no American law requires it)']],
  CA: [[1944, 1, 'provincial vacation-pay laws (Ontario 1944)'], [1965, 2, 'the Canada Labour Code']],
  AU: [[1941, 1, 'the federal award (1941)'], [1946, 2, 'the federal award'], [1974, 4, 'the federal award (1974)']],
  NZ: [[1945, 2, 'the Annual Holidays Act 1944'], [1974, 3, 'the Annual Holidays Act'], [2007, 4, 'the Holidays Act 2003']],
  JP: [[1947, 1, 'the Labour Standards Act 1947']],
};
for (const c of SOVIET) PAID_LEAVE[c] ??= PAID_LEAVE.RU;
/** Approximation for everywhere else: a week in Western Europe from 1945 (ILO Convention 52, 1936), elsewhere from 1960. */
const defaultLeave = (c) => (WEST_EUROPE.includes(c) || EAST_BLOC.includes(c) ? [[1945, 2, 'the labour law']] : [[1960, 2, 'the labour law']]);

/** The paid holiday the law gives you this year: { weeks, law } or null (time off is unpaid). */
export function paidLeave(state, y = yearNow(state)) {
  const rows = PAID_LEAVE[cc(state)] ?? defaultLeave(cc(state));
  const row = [...rows].reverse().find(([from]) => y >= from);
  return row ? { weeks: row[1], law: row[2] } : null;
}

/* ------------------------------------------------------------------ */
/* Where you went                                                      */
/* ------------------------------------------------------------------ */
/**
 * Resorts by country: [from, until, place, tag]. tag 'rich' is for the well-off only.
 * Approximation: "from" is when each became a holiday place of note (usually the railway's arrival), rounded.
 */
const RESORTS = {
  GB: [[1800, 1850, 'Bath for the season', 'rich'], [1800, 9999, 'Brighton', 'rich'], [1841, 9999, 'Brighton by the excursion train'], [1846, 9999, 'Blackpool: the Tower (1894), the piers and the Illuminations'], [1845, 9999, 'Scarborough'], [1815, 9999, 'Margate by paddle steamer'], [1873, 9999, 'Skegness ("Skegness is SO bracing", 1908)'], [1850, 9999, 'Llandudno'], [1904, 9999, 'Cornwall on the Cornish Riviera Express'], [1860, 9999, 'Torquay on the English Riviera']],
  IE: [[1834, 9999, 'Bray, by the Dublin & Kingstown Railway'], [1860, 9999, 'Kilkee on the Clare coast'], [1950, 9999, 'Tramore'], [1970, 9999, 'a caravan in Courtown']],
  US: [[1800, 9999, 'Saratoga Springs', 'rich'], [1850, 9999, 'Newport\'s summer "cottages"', 'rich'], [1800, 9999, 'Cape May'], [1854, 9999, 'Atlantic City and its Boardwalk (1870)'], [1870, 9999, 'Coney Island'], [1880, 1975, 'the Catskills (the "Borscht Belt" from the 1920s)'], [1915, 9999, 'Miami Beach'], [1946, 9999, 'Las Vegas'], [1955, 9999, 'Disneyland'], [1971, 9999, 'Walt Disney World'], [1883, 9999, 'Yellowstone, by the Northern Pacific'], [1926, 9999, 'Route 66 to California']],
  CA: [[1800, 9999, 'Niagara Falls'], [1870, 9999, 'a cottage in Muskoka'], [1886, 9999, 'Banff, by the Canadian Pacific'], [1950, 9999, 'Old Orchard Beach in Maine, like half of Quebec']],
  FR: [[1800, 9999, 'Vichy, taking the waters'], [1824, 9999, 'Dieppe'], [1860, 9999, 'Trouville and Deauville'], [1854, 9999, 'Biarritz', 'rich'], [1864, 9999, 'Nice'], [1925, 9999, 'the Côte d\'Azur in summer'], [1880, 9999, 'La Baule'], [1936, 9999, 'Brittany'], [1968, 9999, 'La Grande-Motte']],
  DE: [[1800, 9999, 'Baden-Baden', 'rich'], [1800, 9999, 'Heiligendamm on the Baltic'], [1800, 9999, 'Norderney'], [1855, 9999, 'Westerland on Sylt'], [1880, 9999, 'Binz on Rügen'], [1880, 9999, 'the Black Forest'], [1955, 1990, 'the Adriatic over the Brenner, in the Beetle: Rimini, Jesolo'], [1970, 9999, 'Mallorca']],
  NL: [[1818, 9999, 'Scheveningen'], [1881, 9999, 'Zandvoort'], [1960, 9999, 'a camping in Zeeland'], [1965, 9999, 'France with the caravan']],
  BE: [[1834, 9999, 'Ostend'], [1870, 9999, 'Blankenberge'], [1880, 9999, 'Knokke'], [1950, 9999, 'the Ardennes']],
  IT: [[1800, 9999, 'Montecatini Terme'], [1843, 9999, 'Rimini'], [1857, 9999, 'the Lido di Venezia'], [1860, 9999, 'Viareggio'], [1950, 9999, 'the Amalfi coast'], [1962, 9999, 'the Costa Smeralda', 'rich']],
  ES: [[1845, 9999, 'San Sebastián'], [1913, 9999, 'Santander'], [1956, 9999, 'Benidorm'], [1960, 9999, 'Torremolinos'], [1960, 9999, 'Mallorca']],
  PT: [[1870, 9999, 'Cascais and Estoril'], [1960, 9999, 'the Algarve']],
  RU: [[1820, 9999, 'Kislovodsk and Pyatigorsk, taking the waters'], [1870, 9999, 'Yalta'], [1909, 9999, 'Sochi'], [1950, 1992, 'Jūrmala on the Riga coast'], [1920, 9999, 'the dacha']],
  JP: [[1800, 9999, 'the hot springs at Hakone'], [1870, 9999, 'Beppu'], [1873, 9999, 'Nikkō'], [1886, 9999, 'Karuizawa', 'rich'], [1925, 9999, 'Atami'], [1975, 9999, 'Okinawa']],
  AU: [[1855, 9999, 'Manly, "seven miles from Sydney"'], [1857, 9999, 'St Kilda'], [1868, 9999, 'the Blue Mountains'], [1882, 9999, 'Bondi'], [1925, 9999, 'Surfers Paradise'], [1960, 9999, 'the Great Barrier Reef']],
  NZ: [[1880, 9999, 'Rotorua\'s thermal baths'], [1920, 9999, 'the bach at the beach'], [1950, 9999, 'Queenstown']],
  IN: [[1830, 1947, 'Simla', 'rich'], [1840, 9999, 'Darjeeling'], [1830, 9999, 'Ooty'], [1890, 9999, 'a houseboat in Kashmir'], [1980, 9999, 'Goa']],
  BR: [[1845, 9999, 'Petrópolis', 'rich'], [1892, 9999, 'Copacabana'], [1893, 9999, 'Guarujá']],
  AR: [[1888, 9999, 'Mar del Plata'], [1945, 9999, 'Mar del Plata in a union hotel'], [1950, 9999, 'Bariloche']],
  MX: [[1930, 9999, 'Acapulco'], [1974, 9999, 'Cancún']],
  ZA: [[1880, 9999, 'Durban'], [1890, 9999, 'Muizenberg'], [1950, 9999, 'the Garden Route']],
  PL: [[1880, 9999, 'Zakopane'], [1880, 9999, 'Sopot'], [1949, 1990, 'an FWP holiday home at the Baltic']],
  CZ: [[1800, 9999, 'Karlsbad (Karlovy Vary)', 'rich'], [1820, 9999, 'Marienbad (Mariánské Lázně)'], [1948, 1990, 'an ROH chalet in the Krkonoše']],
  SK: [[1880, 9999, 'the High Tatras'], [1948, 1990, 'an ROH chalet in the Tatras']],
  HU: [[1860, 9999, 'Siófok on Lake Balaton']],
  BG: [[1957, 9999, 'Golden Sands on the Black Sea'], [1959, 9999, 'Sunny Beach']],
  RO: [[1880, 9999, 'Constanța and Mamaia']],
  KR: [[1965, 9999, 'Haeundae beach'], [1970, 9999, 'Jeju, the honeymoon island']],
  CN: [[1898, 9999, 'Beidaihe', 'rich'], [1999, 9999, 'Hangzhou in the Golden Week crowds']],
  EG: [[1880, 9999, 'Alexandria for the summer'], [1982, 9999, 'Sharm el-Sheikh']],
  TR: [[1800, 9999, 'the Bosphorus for the summer', 'rich'], [1985, 9999, 'Antalya']],
  GR: [[1960, 9999, 'the islands'], [1900, 9999, 'Kifisia for the summer', 'rich']],
  SE: [[1880, 9999, 'Båstad'], [1920, 9999, 'a red stuga in the archipelago']],
  NO: [[1880, 9999, 'the fjords'], [1920, 9999, 'the hytte in the mountains']],
  DK: [[1880, 9999, 'Skagen'], [1950, 9999, 'a summerhouse on the coast']],
  FI: [[1920, 9999, 'the mökki by the lake']],
  AT: [[1800, 9999, 'Bad Ischl', 'rich'], [1880, 9999, 'the Salzkammergut'], [1960, 9999, 'Lignano on the Adriatic']],
  CH: [[1860, 9999, 'the Engadine'], [1880, 9999, 'Lake Lucerne']],
};
for (const c of ['UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'EE', 'LV', 'LT']) RESORTS[c] ??= RESORTS.RU;

/** Resorts open to you this year. */
export function resortsNow(state, rich = false) {
  const y = yearNow(state);
  return (RESORTS[cc(state)] ?? []).filter(([from, until, , tag]) => y >= from && y < until && (rich || tag !== 'rich')).map((r) => r[2]);
}

/* ------------------------------------------------------------------ */
/* The holiday at home, of its day                                     */
/* ------------------------------------------------------------------ */
const isRich = (state) => (state.finances?.cash ?? 0) >= 60000 * priceLevel(state);
/** Real disasters at holiday places, for a holiday that year (once in history each). */
const HOME_INCIDENTS = [
  { y: 1900, c: 'US', text: 'The Galveston hurricane struck in September. You had left the week before; thousands had not.' },
  { y: 1911, c: 'US', text: 'Coney Island\'s Dreamland burned to the ground in May. The beach was still there.' },
  { y: 1938, c: 'US', text: 'The New England hurricane of September 1938 tore through the shore cottages. You sheltered in the town hall.' },
  { y: 1952, c: 'GB', text: 'The Lynmouth flood (15 August 1952) swept through the Devon village the night after you left it.' },
];

/** The year's holiday at home: { label, cost, unpaid, run(ctx) } or null (today's game). */
export function homeHoliday(state) {
  if (!historic(state)) return null;
  const y = yearNow(state);
  const c = cc(state);
  const rich = isRich(state);
  const job = state.career?.job;
  const leave = paidLeave(state, y);
  // Before paid leave, a week off cost a week's wages (unless you were your own master).
  const unpaid = job && !leave ? Math.round((job.salary ?? 0) / 52) : 0;
  const soviet = (SOVIET.includes(c) && y >= 1925 && y < 1992) || (EAST_BLOC.includes(c) && y >= 1949 && y < 1990);
  const covid = [0, 1].includes(pandemicYear(state));
  const base = y < 1841 ? 2500 : y < 1914 ? 900 : y < 1950 ? 700 : y < 1990 ? 1000 : 1300;
  const cost = Math.round((soviet ? base * 0.3 : base) * priceLevel(state)) + unpaid;
  const label = covid ? 'A staycation' : soviet ? 'A putyovka holiday' : y < 1841 ? (rich ? 'The summer season' : 'A week with country cousins') : y < 1950 ? (['GB', 'IE', 'AU', 'NZ'].includes(c) ? 'A week at the seaside' : 'A summer holiday') : 'A holiday at home';
  return {
    label, cost, unpaid,
    run(ctx) {
      const { rng } = ctx;
      ctx.stat('stress', -rng.int(10, 18));
      ctx.stat('happiness', rng.int(5, 9));
      const places = resortsNow(state, rich);
      const fallback = regionsHere(state).filter((r) => r.id !== state.character.regionId).map((r) => r.name);
      const where = places.length ? pick(rng, places) : fallback.length ? pick(rng, fallback) : 'the countryside';
      let text;
      if (covid) text = `Borders shut, you holidayed at home like everyone else: ${where}, booked solid.`;
      else if (soviet) text = SOVIET.includes(c) ? `A trade-union putyovka: three weeks at a sanatorium${['Sochi', 'Yalta', 'Kislovodsk'].some((w) => where.includes(w)) ? ` in ${where}` : ' in Sochi'}, mud baths, a doctor's regime and dances in the evenings.` : `A trade-union holiday: ${where}, a shared room and a canteen.`;
      else if (y < 1841) text = rich ? `The season at ${where}: assemblies, cards, and an eye on the marriage market.` : `A week with relations in the country${fallback.length ? `, in ${pick(rng, fallback)}` : ''}: you went by carrier's cart and on foot.`;
      else if (c === 'GB' && y >= 1850 && y < 1965 && where.startsWith('Blackpool') && job) text = `Wakes Week: the mill shut and the whole street went to ${where}. A boarding-house landlady with rules about baths.`;
      else if (y >= 2008 && rng.chance(0.4)) text = `An Airbnb near ${where}, in a street where hardly anyone lives any more.`;
      else text = y < 1950 ? `A week at ${where}${y >= 1926 && c === 'US' ? ', in a motor court' : ', in a boarding house'}.` : `A week at ${where}.`;
      if (unpaid) text += ` No work, no pay: it cost you a week's wages.`;
      else if (leave && job && y < 1960) text += ` Paid, thanks to ${leave.law}.`;
      // Family along: closer for it.
      const sp = spouseOf(state);
      if (sp) sp.relationship = clampRel(sp.relationship + rng.int(3, 6));
      for (const k of minorChildren(state)) k.relationship = clampRel(k.relationship + 3);
      if (sp || minorChildren(state).length) text += ` ${minorChildren(state).length ? 'The family' : sp.firstName} came too.`;
      if (sp && rng.chance(0.08)) { sp.relationship = clampRel(sp.relationship - 6); text += ' You rowed the whole week.'; }
      const inc = HOME_INCIDENTS.find((i) => i.y === y && i.c === c);
      if (inc && rng.chance(0.5)) text += ` ${inc.text}`;
      else if (['GB', 'IE'].includes(c) && rng.chance(0.25)) text += ' It rained for five days of seven.';
      return text;
    },
  };
}
HOLIDAY_ERA.plan = homeHoliday;

/* ------------------------------------------------------------------ */
/* New outings for the Going Out list                                  */
/* ------------------------------------------------------------------ */
const inSoviet = (s) => SOVIET.includes(cc(s));
Object.assign(LEISURE, {
  // Thomas Cook's first excursion: Leicester to Loughborough, 5 July 1841, a shilling return.
  cookExcursion: { label: 'A railway excursion', icon: '🚂', from: 1841, until: 1900, where: (s) => cc(s) === 'GB', minAge: 4, cost: 15, stats: { happiness: 5 }, text: (y) => (y === 1851 ? 'A Cook\'s excursion train to the Great Exhibition at the Crystal Palace: you and a hundred and fifty thousand others.' : y < 1855 ? 'An excursion train in open carriages, a brass band at the station, and a temperance tea at the other end.' : 'A cheap day excursion by train, with a picnic and a sunburnt neck.') },
  bankHoliday: { label: 'A Bank Holiday out', icon: '🎪', from: 1871, until: 9999, where: (s) => ['GB', 'IE'].includes(cc(s)), minAge: 4, cost: 20, stats: { happiness: 4, stress: -2 }, text: (y) => (y < 1900 ? 'August Bank Holiday, a "St Lubbock\'s Day" under the new Act: Hampstead Heath, the fair and the crowds.' : y < 1970 ? 'Bank Holiday Monday: a charabanc to the coast and a traffic jam home.' : 'A Bank Holiday weekend: a garden centre, a barbecue and rain.') },
  // Approximation: Wakes Weeks were the mill towns of Lancashire, Yorkshire and the Potteries; here any British life.
  wakesWeek: { label: 'Wakes Week', icon: '🏭', from: 1850, until: 1965, where: (s) => cc(s) === 'GB', minAge: 2, cost: 120, stats: { happiness: 7, stress: -6 }, text: 'The mills shut for Wakes Week and the town emptied onto the trains: Blackpool, a boarding house, the Tower Ballroom.' },
  kdf: { label: 'A Kraft durch Freude holiday', icon: '🚢', from: 1934, until: 1940, where: (s) => cc(s) === 'DE', minAge: 14, cost: 200, stats: { happiness: 6, stress: -5 }, text: (y) => (y >= 1938 ? 'A KdF cruise to Madeira on the Wilhelm Gustloff, cheap and propaganda from bow to stern.' : 'A KdF week in the Harz, for a few Reichsmarks, with a Party man in charge of fun.') },
  congesPayes: { label: 'The first congés payés', icon: '🚲', from: 1936, until: 1940, where: (s) => cc(s) === 'FR', minAge: 4, cost: 150, stats: { happiness: 9, stress: -7 }, text: 'Two weeks paid, for the first time in your life: a billet populaire (40% off) to the sea, or a tandem down to the Loire.' },
  putyovka: { label: 'A putyovka to the sanatorium', icon: '🏥', from: 1925, until: 1992, where: inSoviet, minAge: 18, cost: 150, stats: { health: 4, stress: -8, happiness: 4 }, text: 'Your trade union gave you a putyovka: three weeks at a sanatorium on the Black Sea, mud baths and a strict regime.' },
  unionHoliday: { label: 'A trade-union holiday', icon: '🏕️', from: 1949, until: 1990, where: (s) => EAST_BLOC.includes(cc(s)) && cc(s) !== 'MN', minAge: 4, cost: 120, stats: { happiness: 6, stress: -6 }, text: (y, s) => ({ PL: 'FWP wczasy at the Baltic: a holiday home, a canteen, and a hundred other families from the works.', HU: 'A SZOT holiday on Lake Balaton, where East and West Germans met in secret.', BG: 'Golden Sands on the Black Sea, full of East Germans and Czechs.' }[cc(s)] ?? 'An ROH chalet in the mountains, booked through the works.') },
  // Gérard Blitz's first village: tents at Alcúdia, Mallorca, 1950.
  clubMed: { label: 'A Club Med village', icon: '🔱', from: 1950, until: 9999, where: (s) => ['FR', 'BE', 'CH', 'IT', 'DE', 'NL', 'LU'].includes(cc(s)) || (['US', 'CA', 'GB', 'JP'].includes(cc(s)) && yearNow(s) >= 1970), minAge: 16, cost: 1800, stats: { happiness: 9, stress: -8 }, text: (y) => (y < 1965 ? 'A Club Méditerranée village: army-surplus tents, a beach, and everyone on first names.' : 'Club Med: the GOs, the bead necklace, a buffet and the lessons all included.') },
  // Ended by the Iranian revolution and the Soviet invasion of Afghanistan (1979).
  hippieTrail: { label: 'The hippie trail to Kathmandu', icon: '🚌', from: 1965, until: 1979, where: (s) => WESTERN.includes(cc(s)), minAge: 18, maxAge: 32, cost: 1200, stats: { happiness: 9, smarts: 2 }, text: 'Overland by the Magic Bus: the Pudding Shop in Istanbul, Kabul\'s Chicken Street, and Freak Street in Kathmandu.', risk: [0.12, 'Hepatitis in Herat. You came home a stone lighter and yellow.', { health: -8 }] },
  // Interrail began in 1972 for under-21s; adults from 1998. Approximation: the under-26 limit dated to 1979.
  interrail: { label: 'An Interrail month', icon: '🎫', from: 1972, until: 9999, where: (s) => (WEST_EUROPE.includes(cc(s)) || (yearNow(s) >= 1991 && EAST_BLOC.includes(cc(s)))) && (yearNow(s) >= 1998 || s.character.age < (yearNow(s) < 1979 ? 21 : 26)), minAge: 16, cost: 600, stats: { happiness: 8, smarts: 2 }, text: (y) => (y < 1990 ? 'A month on an Interrail pass: night trains, station floors and a Europe that still had borders.' : 'Interrail: night trains, hostels and nine countries in a month.') },
  backpacking: { label: 'Backpacking with a Lonely Planet', icon: '🎒', from: 1975, until: 9999, where: (s) => [...WESTERN, 'IL'].includes(cc(s)), minAge: 18, maxAge: 32, cost: 1800, stats: { happiness: 9, smarts: 2 }, text: (y) => (y < 1990 ? 'South-East Asia on a shoestring, the Lonely Planet in your pocket: banana pancakes, guesthouses and Khao San Road.' : y < 2010 ? 'A gap year with a backpack: Thailand, a full-moon party, and an email home from an internet café.' : 'A backpacking trip planned on a phone: hostels, buses and a story for every day.'), risk: [0.06, 'A moped crash on an island road. Stitches, and a scar for the stories.', { health: -5 }] },
  // Approximation: caravanning was organised from 1907 (the Caravan Club); a mass holiday from the 1950s.
  caravan: { label: 'A caravan holiday', icon: '🚐', from: 1950, until: 9999, where: (s) => ['GB', 'IE', 'NL', 'DE', 'BE', 'DK', 'FR', 'AU', 'NZ'].includes(cc(s)), minAge: 2, cost: 300, stats: { happiness: 6, stress: -4 }, text: (y, s) => (cc(s) === 'DE' && y < 1990 ? 'Over the Brenner with the caravan to the Adriatic: the "Teutonengrill" at Rimini.' : cc(s) === 'NL' ? 'The caravan to France, with Dutch groceries packed for the fortnight.' : 'A caravan site, a gas ring, a rainy fortnight and cards by torchlight.') },
  nationalPark: { label: 'A national park', icon: '🏞️', from: 1880, until: 9999, where: (s) => (cc(s) === 'US') || (cc(s) === 'CA' && yearNow(s) >= 1886) || (['AU', 'NZ'].includes(cc(s)) && yearNow(s) >= 1890) || (['GB', 'KE', 'ZA', 'JP'].includes(cc(s)) && yearNow(s) >= 1951), minAge: 4, cost: 500, stats: { happiness: 7, fitness: 2, stress: -5 }, text: (y, s) => (cc(s) === 'US' ? (y < 1920 ? 'Yellowstone by the railroad: a stagecoach round the geysers and a grand hotel.' : y < 1970 ? 'A national park by car: the campground, the ranger talk, and a bear at the trash cans.' : 'A national park: timed entry, a shuttle bus, and a view worth it all.') : cc(s) === 'CA' ? 'Banff: the hot springs, the Rockies, and the Canadian Pacific\'s castle of a hotel.' : 'A national park: a long walk and a mountain to yourself.') },
  cityBreak: { label: 'A budget-airline city break', icon: '🛫', from: 1979, until: 9999, where: (s) => (cc(s) === 'US') || (['GB', 'IE'].includes(cc(s)) && yearNow(s) >= 1995) || (WEST_EUROPE.includes(cc(s)) && yearNow(s) >= 1998) || (EAST_BLOC.includes(cc(s)) && yearNow(s) >= 2004), minAge: 16, cost: 300, stats: { happiness: 6, stress: -3 }, text: (y, s) => (cc(s) === 'US' ? 'A cheap Southwest flight, peanuts and no assigned seat.' : y < 2008 ? `A weekend away on ${cc(s) === 'IE' || y < 2000 ? 'Ryanair' : 'easyJet'}: a flight cheaper than the train to the airport.` : y < 2015 ? 'A weekend on a low-cost flight and an Airbnb flat.' : 'A city break in Barcelona or Venice, among the crowds the locals are protesting about.') },
});
// Vladimir Raitz's Horizon Holidays: the first air package, Calvi in Corsica, by chartered DC-3 (1950).
{
  const pkg = LEISURE.package;
  const was = pkg.text;
  const wasWhere = pkg.where;
  pkg.from = 1950;
  pkg.where = (s) => (yearNow(s) < 1955 ? cc(s) === 'GB' : wasWhere(s));
  pkg.text = (y, s) => (y < 1955 ? 'A Horizon Holidays package to Corsica: a chartered DC-3 and a tented camp at Calvi.' : typeof was === 'function' ? was(y, s) : was);
}

/* ------------------------------------------------------------------ */
/* What stopped you going abroad                                       */
/* ------------------------------------------------------------------ */
const BLOC = [...SOVIET, ...EAST_BLOC];
const ZA_OK = ['BW', 'LS', 'SZ', 'MW', 'MZ', 'NA', 'ZW', 'MU', 'MG', 'KM'];
/** Holiday inside the bloc: allowed with an exit permit, under the Iron Curtain. Approximation: Romania, Albania and East Germany's own rules are not told apart. */
export const blocHoliday = (state, dest) => hap(state, 'coldWar') && !hap(state, 'sovietCollapse') && BLOC.includes(cc(state)) && BLOC.includes(dest);

function eraBlock(state, dest) {
  if (!historic(state)) return null;
  const y = yearNow(state);
  if (pandemicYear(state) === 0) return 'Borders are closed: the pandemic';
  // Approximation: under apartheid most of independent Africa and India refused South African passports.
  if (cc(state) === 'ZA' && hap(state, 'apartheid') && !hap(state, 'apartheidEnds') && y >= 1963 && (dest === 'IN' || ((COUNTRIES[dest] && ['NG', 'KE', 'GH', 'TZ', 'UG', 'ZM', 'ET', 'SN', 'DZ', 'EG', 'MA', 'TN', 'LY', 'SD', 'ML', 'GN', 'CM', 'CD', 'AO', 'CG', 'BJ', 'BF', 'TG', 'SL', 'LR', 'RW', 'BI', 'SO', 'NE', 'TD', 'MR', 'GA', 'ER', 'DJ', 'GM', 'GW', 'CV', 'ST', 'GQ', 'CF', 'SC'].includes(dest)) && !ZA_OK.includes(dest)))) return `${COUNTRIES[dest]?.name ?? dest} refuses South African passports under apartheid`;
  return null;
}
{
  const prevBlock = TRAVEL_ERA.block;
  TRAVEL_ERA.block = (state, dest) => eraBlock(state, dest) ?? prevBlock?.(state, dest) ?? null;
  const prevCost = TRAVEL_ERA.cost;
  // The pandemic's second year: tests, quarantine hotels and cancellations.
  TRAVEL_ERA.cost = (state, dest) => (prevCost?.(state, dest) ?? 1) * (historic(state) && pandemicYear(state) === 1 ? 1.25 : 1);
  TRAVEL_ERA.within = blocHoliday;
}

/* ------------------------------------------------------------------ */
/* Incidents on a trip abroad, and the laws that gave you time off     */
/* ------------------------------------------------------------------ */
/** Real events that caught holidaymakers abroad: { y, from?, to?, text, cost?, stats }. */
const TRIP_INCIDENTS = [
  { y: 1974, from: ['GB'], text: 'Court Line, the airline behind Clarksons, collapsed in August 1974 with tens of thousands of holidaymakers abroad. You were flown home late, and lost the rest of the holiday.', stats: { stress: 6 } },
  { y: 1982, from: ['GB', 'US'], text: 'Laker Airways went bust in February 1982. Your Skytrain ticket home was worthless; you bought another.', cost: 400, stats: { stress: 5 } },
  { y: 2001, to: ['US'], from: null, text: 'On 11 September 2001 American airspace closed. You waited days for a seat home.', cost: 300, stats: { stress: 10 } },
  { y: 2001, from: ['US'], text: 'On 11 September 2001 American airspace closed while you were abroad. You got home a week late.', cost: 300, stats: { stress: 10 } },
  { y: 2004, to: ['TH', 'ID', 'LK', 'IN', 'MV', 'MY'], text: 'You were there when the Boxing Day tsunami struck. You lived; you helped carry the injured, and you will never forget it.', stats: { stress: 25, health: -5, happiness: -8 } },
  { y: 2010, to: [...WEST_EUROPE, 'PL', 'CZ', 'HU'], text: 'The Eyjafjallajökull ash cloud grounded Europe\'s planes in April 2010. You came home by coach, train and ferry, a week late.', cost: 500, stats: { stress: 8 } },
  { y: 2017, from: ['GB'], text: 'Monarch Airlines collapsed in October 2017; the government flew you home.', stats: { stress: 4 } },
  { y: 2019, from: ['GB'], text: 'Thomas Cook collapsed on 23 September 2019, and with it your flight home. Operation Matterhorn got you back, with 150,000 others.', stats: { stress: 6 } },
];

/** Laws that changed holidays, told once when they come in: [lawId, year, countries, text]. */
const LAWS = [
  ['bankHolidays', 1871, ['GB', 'IE'], 'The Bank Holidays Act 1871: four days off a year by law (Easter Monday, Whit Monday, the first Monday in August, Boxing Day). People call them "St Lubbock\'s Days".'],
  ['soviet1922', 1922, SOVIET, 'The new Labour Code gives every worker two weeks\' paid leave a year.'],
  ['congesPayes', 1936, ['FR'], 'The Popular Front has passed the congés payés: two weeks\' paid holiday for every worker, the first in France\'s history.'],
  ['holidaysWithPay', 1938, ['GB'], 'The Holidays with Pay Act 1938: a week\'s paid holiday for millions of workers who never had one.'],
  ['bundesurlaub', 1963, ['DE'], 'The Bundesurlaubsgesetz: at least fifteen working days\' paid holiday a year for every worker.'],
  ['passports1920', 1920, null, 'The Paris Passport Conference (1920) has agreed the passport booklet: since the war, you can\'t cross a border without one.'],
  ['fifthWeek', 1982, ['FR'], 'The fifth week of congés payés is law.'],
  ['wtr1998', 1998, ['GB'], 'The Working Time Regulations: every worker is owed paid holiday, three weeks now and four from next year.'],
];

export const HolidaysOfTheDayModule = {
  id: 'holidaysDay',
  order: 13.6,
  init(state) { state.holidaysDay ??= {}; state.holidaysDay.told ??= {}; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!historic(state)) return;
    const hd = (state.holidaysDay ??= { told: {} });
    hd.told ??= {};
    const y = yearNow(state);
    const c = cc(state);
    const age = state.character.age;
    if (age >= 16) {
      for (const [id, year, where, text] of LAWS) {
        if (y !== year || hd.told[id] || (where && !where.includes(c))) continue;
        if (id === 'passports1920' && !WESTERN.includes(c)) continue;
        hd.told[id] = y;
        ctx.log(text, id === 'passports1920' ? '🛂' : '🏖️', 'info');
      }
    }
    // A trip abroad last year that ran into a real event.
    const rng = sideRng(state, 0x7a);
    const lastYear = y - 1;
    for (const t of (state.travel?.trips ?? []).filter((x) => x.age === age - 1)) {
      const inc = TRIP_INCIDENTS.find((i) => i.y === lastYear && (!i.from || i.from.includes(c)) && (!i.to || i.to.includes(t.country)));
      if (!inc || !rng.chance(0.25)) continue;
      if (inc.cost) ctx.spend(Math.round(inc.cost * priceLevel(state)), 'Stranded abroad', { allowDebt: true });
      for (const [k, v] of Object.entries(inc.stats ?? {})) ctx.stat(k, v);
      ctx.log(`${COUNTRIES[t.country]?.flag ?? '✈️'} ${inc.text}`, '🧳', 'warn');
      break;
    }
  },
};
