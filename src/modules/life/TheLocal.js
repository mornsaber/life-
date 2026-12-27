/**
 * The local: the pub, bar, café or coffee house you go to, and its rules, by country and year.
 * (Going out once in a while is life/LeisureOfTheDay.js; Prohibition's speakeasies and blind pigs
 * are crime/DryYears.js, whose words this borrows while it is dry; gay lives are
 * people/PrivateLives.js; addiction is health/AddictionEras.js.)
 *
 *   Britain     the pub: the public bar and the saloon bar, the snug, the Licensing Act 1872's
 *               hours, DORA's afternoon closing (1915) kept by the Licensing Act 1921 until all-day
 *               opening (1988), last orders and "Time, gentlemen, please!", the 2003 Act's
 *               flexible hours (24 November 2005), the smoking bans (Scotland 2006, the rest 2007),
 *               the ploughman's and the gastropub; Sunday closing in Wales (1881–1961) and Scotland.
 *   Ireland     the pub and the spirit grocer; the holy hour (1927–2000); the first national
 *               smoking ban (29 March 2004).
 *   America     the saloon (to 1920), the speakeasy (DryYears), the tavern and cocktail lounge;
 *               Jim Crow's colour line at the door; men-only bars; the gay bar and its raids.
 *   Australia and New Zealand  the hotel's public bar, the ladies' lounge, six o'clock closing and
 *               the swill (NSW 1916–55, Victoria to 1966, South Australia to 1967, Tasmania to 1937;
 *               New Zealand 1917–67).
 *   Canada      the beer parlour (men's side, "Ladies and Escorts"), the Quebec taverne (men only
 *               until 1979).
 *   Europe      the French café (the zinc, the café-tabac), the Viennese Kaffeehaus, the German
 *               Kneipe and its Stammtisch, the Bavarian Biergarten, the Dutch brown café, the
 *               Italian bar (espresso standing at the counter), the Spanish bar.
 *   Asia        the izakaya and the snack bar, the Korean jumak, pojangmacha and hof.
 *   The Middle East  the coffee house (kahvehane, maqha, qahveh-khaneh): men only by custom.
 *   The Soviet Union  the beer stall, the ryumochnaya, and Gorbachev's 1985 campaign.
 *   Everywhere  the drinking age and the smoking ban of the day and place; the coffee chain
 *               arriving.
 *
 * The local is named for its day and place; regulars become friends (people/Friends.js addFriend).
 * state.theLocal = { name, kind, where, since, visits, seen: {} }
 * Its own random stream.
 */
import { Random } from '../../core/Random.js';
import { yearlyCount, bumpYearly, isIncarcerated, randomName } from '../../core/State.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { stateIdOf } from './Regions.js';
import { dryHere, dryWords } from '../crime/DryYears.js';
import { jimCrowHere } from '../world/History.js';
import { gay } from '../people/PrivateLives.js';
import { sexBetweenMenCriminal } from '../legal/LawOfTheDay.js';
import { addFriend, friendsOf } from '../people/Friends.js';

const cc = (state) => state.character?.countryId ?? 'US';
const sid = (state) => { try { return stateIdOf(state); } catch { return null; } };
const female = (state) => state.character.gender === 'female';
const VISITS = 4;
const kind = (state) => localKind(state);

export const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'LT', 'LV', 'EE', 'MD', 'UZ'];
const sovietHere = (state) => SOVIET.includes(cc(state)) && yearNow(state) >= (['LT', 'LV', 'EE'].includes(cc(state)) ? 1940 : 1922) && yearNow(state) < 1992;
export const COFFEE_WORLD = ['TR', 'EG', 'SY', 'LB', 'JO', 'IQ', 'SA', 'MA', 'TN', 'DZ', 'PS', 'IR', 'YE', 'AE', 'KW', 'QA', 'OM', 'BH', 'LY'];

/** Six o'clock closing [from, until]. Approximation: Queensland (8pm from 1923) and Western
 *  Australia (9pm) had their own early closing and are not modelled. */
export const SIX_OCLOCK = { 'AU-NSW': [1916, 1955], 'AU-VIC': [1916, 1966], 'AU-SA': [1916, 1967], 'AU-TAS': [1916, 1937], 'AU-ACT': [1916, 1955], NZ: [1917, 1967] };
export function sixOClock(state) {
  const r = SIX_OCLOCK[cc(state) === 'NZ' ? 'NZ' : sid(state)];
  const y = yearNow(state);
  return Boolean(r) && y >= r[0] && y < r[1];
}
/** Ireland's holy hour: pubs in the cities shut 2:30–3:30 every afternoon. */
export const holyHour = (state) => cc(state) === 'IE' && yearNow(state) >= 1927 && yearNow(state) < 2000;

/* ------------------------------------------------------------------ */
/* Smoking bans and drinking ages                                      */
/* ------------------------------------------------------------------ */
/** The year smoking ended inside the local. Approximation: the year the main national (or
 *  state/provincial) ban on bars took effect; partial bans and later tightenings are ignored. */
export const SMOKE_BAN = {
  IE: 2004, NO: 2004, NZ: 2004, IT: 2005, SE: 2005, 'GB-SCT': 2006, 'GB-ENG': 2007, 'GB-WLS': 2007, 'GB-NIR': 2007, FR: 2008, NL: 2008, DE: 2008, PT: 2008, IN: 2008, TR: 2009,
  GR: 2010, ES: 2011, BE: 2011, RU: 2014, KR: 2015, AT: 2019, JP: 2020, SG: 2006, HK: 2007, UA: 2012, PL: 2010, FI: 2007, DK: 2007, CH: 2010, IL: 2007, BR: 2014, AR: 2011, MX: 2008, ZA: 2001,
  'US-CA': 1998, 'US-NY': 2003, 'US-MA': 2004, 'US-IL': 2008, US: 2007,
  'AU-QLD': 2006, 'AU-WA': 2006, 'AU-TAS': 2006, 'AU-ACT': 2006, 'AU-NSW': 2007, 'AU-VIC': 2007, 'AU-SA': 2007, 'AU-NT': 2010, AU: 2007,
  'CA-MB': 2004, 'CA-SK': 2005, 'CA-ON': 2006, 'CA-QC': 2006, 'CA-NS': 2006, 'CA-BC': 2008, 'CA-AB': 2008, CA: 2006,
};
const banKey = (state) => { const s = sid(state); return s && SMOKE_BAN[s] != null ? s : cc(state) === 'GB' ? 'GB-ENG' : cc(state); };
export const smokeBanYear = (state) => SMOKE_BAN[banKey(state)] ?? null;
export const smokingInside = (state) => !(yearNow(state) >= (smokeBanYear(state) ?? 9999));

/**
 * The age you can be served, or null where no law set one. Approximation: one age per country
 * (Ontario apart), the age for beer where spirits came later; before the first age laws, custom only.
 */
export function drinkingAge(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'GB' || (c === 'IE' && y < 1924)) return y >= 1923 ? 18 : y >= 1901 ? 14 : y >= 1886 ? 13 : null;
  if (c === 'IE') return 18;
  // America: 21 in most states after Repeal; many states went to 18 after the vote at 18 (1971);
  // the National Minimum Drinking Age Act (1984) took every state back to 21 by 1988.
  if (c === 'US') return y < 1933 ? null : y >= 1972 && y < 1985 ? 18 : 21;
  if (c === 'CA') { if (sid(state) === 'CA-ON') return y < 1971 ? 21 : y < 1979 ? 18 : 19; return ['CA-QC', 'CA-AB', 'CA-MB'].includes(sid(state)) ? (y < 1971 ? 21 : 18) : (y < 1971 ? 21 : 19); }
  if (c === 'AU') return y < 1905 ? null : y < 1974 ? 21 : 18; // Approximation: the states lowered it to 18 between 1970 and 1974.
  if (c === 'NZ') return y < 1910 ? null : y < 1969 ? 21 : y < 1999 ? 20 : 18;
  if (c === 'JP') return y >= 1922 ? 20 : null; // the Minors' Drinking Prohibition Act, 1922
  if (c === 'KR') return y >= 1950 ? (y < 1997 ? 20 : 19) : null; // Approximation: the Juvenile Protection Act's "under 19" from 1997
  if (c === 'FR') return y < 1956 ? null : y < 2009 ? 16 : 18; // the HPST law of 2009 raised it to 18
  if (c === 'IT') return y < 1930 ? null : y < 2012 ? 16 : 18;
  if (c === 'NL') return y < 1964 ? null : y < 2014 ? 16 : 18;
  if (['DE', 'AT', 'CH', 'BE', 'DK'].includes(c)) return y < 1950 ? null : 16; // beer and wine; spirits 18
  if (COFFEE_WORLD.includes(c)) return null; // the coffee house serves no alcohol
  return y < 1950 ? null : 18;
}

/* ------------------------------------------------------------------ */
/* What kind of place, and its name                                    */
/* ------------------------------------------------------------------ */
/** id: { label, icon, coffee? (minors may go in), menOnly? (custom keeps women out) } */
export const KINDS = {
  pub: { label: 'the pub', icon: '🍺' },
  grocerPub: { label: 'the spirit grocer\'s', icon: '🍺' },
  saloon: { label: 'the saloon', icon: '🥃', menOnly: true },
  dry: { label: 'a speakeasy', icon: '🥃' },
  tavern: { label: 'the tavern', icon: '🍸' },
  bar: { label: 'the bar', icon: '🍸' },
  hotel: { label: 'the hotel bar', icon: '🍺' },
  beerParlour: { label: 'the beer parlour', icon: '🍺' },
  taverne: { label: 'the taverne', icon: '🍺', menOnly: true },
  cafe: { label: 'the café', icon: '☕', coffee: true },
  kaffeehaus: { label: 'the Kaffeehaus', icon: '☕', coffee: true },
  kneipe: { label: 'the Kneipe', icon: '🍺' },
  brownCafe: { label: 'the brown café', icon: '🍺' },
  italianBar: { label: 'the bar', icon: '☕', coffee: true },
  osteria: { label: 'the osteria', icon: '🍷' },
  spanishBar: { label: 'the bar', icon: '🍷', coffee: true },
  izakaya: { label: 'the izakaya', icon: '🏮' },
  jumak: { label: 'the jumak', icon: '🍶' },
  pojangmacha: { label: 'the pojangmacha', icon: '⛺' },
  hof: { label: 'the hof', icon: '🍺' },
  coffeeHouse: { label: 'the coffee house', icon: '☕', coffee: true, menOnly: true },
  traktir: { label: 'the traktir', icon: '🫖' },
  beerStall: { label: 'the beer stall', icon: '🍺' },
  inn: { label: 'the inn', icon: '🍺' },
};

export function localKind(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (dryHere(state) && ['US', 'CA'].includes(c)) return 'dry';
  if (c === 'GB') return 'pub';
  // Approximation: the combined grocery and bar was common in Irish towns until about the 1970s.
  if (c === 'IE') return y < 1970 ? 'grocerPub' : 'pub';
  if (c === 'US') return y < 1920 ? 'saloon' : y < 1965 ? 'tavern' : 'bar';
  if (c === 'CA') {
    if (sid(state) === 'CA-QC' && y >= 1921 && y < 1979) return 'taverne';
    // Approximation: beer by the glass came back province by province between 1924 and 1934; the
    // parlours' segregated rooms and seated-only rules lasted to about 1970.
    return y < 1916 ? 'saloon' : y < 1970 ? 'beerParlour' : 'bar';
  }
  if (['AU', 'NZ'].includes(c)) return 'hotel';
  if (['FR', 'BE', 'LU'].includes(c)) return 'cafe';
  if (c === 'AT') return 'kaffeehaus';
  if (['DE', 'CH'].includes(c)) return 'kneipe';
  if (c === 'NL') return 'brownCafe';
  if (c === 'IT') return y < 1950 ? 'osteria' : 'italianBar';
  if (['ES', 'PT'].includes(c)) return 'spanishBar';
  if (c === 'JP') return 'izakaya';
  // Approximation: the pojangmacha from the post-war years, the beer hof from the mid-1980s.
  if (c === 'KR') return y < 1950 ? 'jumak' : y < 1985 ? 'pojangmacha' : 'hof';
  if (COFFEE_WORLD.includes(c)) return 'coffeeHouse';
  if (SOVIET.includes(c)) return y < 1918 ? 'traktir' : sovietHere(state) ? 'beerStall' : 'bar';
  return y < 1950 ? 'inn' : 'bar';
}

const GB_PUBS = ['The Red Lion', 'The Crown', 'The Royal Oak', 'The White Hart', 'The Swan', 'The Rose and Crown', 'The King\'s Head', 'The Plough', 'The Bell', 'The Coach and Horses', 'The Nag\'s Head', 'The Wheatsheaf', 'The Fox and Hounds'];
const AU_HOTELS = ['The Royal Hotel', 'The Commercial Hotel', 'The Railway Hotel', 'The Criterion Hotel', 'The Exchange Hotel', 'The Imperial Hotel', 'The Australian Hotel', 'The Court House Hotel'];
const NAMES = {
  pub: (r, n, y) => r.pick(y >= 1840 ? [...GB_PUBS, 'The Railway'] : GB_PUBS),
  grocerPub: (r, n) => `${n.lastName}'s, Grocer and Spirit Merchant`,
  saloon: (r, n) => r.pick([`${n.lastName}'s Saloon`, 'The Gem Saloon', 'The Last Chance Saloon', 'The Union Saloon', 'The Shamrock Saloon']),
  tavern: (r, n) => r.pick([`${n.lastName}'s Tavern`, `${n.firstName}'s Bar & Grill`, 'The Blue Room', 'The Corner Tap', 'The Starlight Lounge']),
  bar: (r, n, y, c) => (c === 'US' || c === 'CA' ? r.pick([`${n.lastName}'s`, 'The Tap Room', 'The Anchor Bar', 'The Corner Tap']) : r.pick([`Bar ${n.firstName}`, 'The Corner Bar', 'Bar Central'])),
  hotel: (r) => r.pick(AU_HOTELS),
  beerParlour: (r) => `the beverage room at the ${r.pick(['King Edward', 'Queen\'s', 'Windsor', 'Royal', 'Empire', 'Balmoral'])} Hotel`,
  taverne: (r, n) => `la Taverne ${n.lastName}`,
  cafe: (r, n, y) => r.pick(y >= 1930 ? ['Café du Commerce', 'Café de la Gare', 'Bar-Tabac des Sports', 'Café de la Mairie', 'Le Balto', 'Café de l\'Industrie'] : ['Café du Commerce', 'Café de la Gare', 'Café de la Mairie', 'Café de l\'Industrie']),
  kaffeehaus: (r, n) => `Café ${n.lastName}`,
  kneipe: (r, n) => r.pick(['Zum Goldenen Hirsch', 'Zur Linde', 'Zum Schwarzen Adler', 'Zur Post', 'Zum Ochsen', `Bei ${n.firstName}`]),
  brownCafe: (r) => r.pick(['Café De Zwaan', 'Café Het Hoekje', 'Café De Kroon', 'Café De Gouden Leeuw']),
  italianBar: (r) => r.pick(['Bar Sport', 'Bar Centrale', 'Bar Roma', 'Bar Italia', 'Caffè Garibaldi']),
  osteria: (r, n) => `Osteria da ${n.firstName}`,
  spanishBar: (r, n, y, c) => (c === 'PT' ? r.pick(['Café Central', `Tasca do ${n.firstName}`]) : r.pick([`Bar ${n.firstName}`, 'Bar El Rincón', 'Taberna La Fuente', 'Bar La Estación'])),
  izakaya: (r) => r.pick(['Izakaya Hanamaru', 'Torikichi', 'Akachōchin Daruma', 'Izakaya Kawazoe', 'Yakitori Ippo']),
  jumak: () => 'the jumak at the crossroads',
  pojangmacha: (r) => r.pick(['Imo-ne tent bar', 'Halmae-jip tent bar', 'the Dalbit pojangmacha', 'the Byeolbit pojangmacha']),
  hof: (r) => r.pick(['Hof Haneul', 'Beer Hof Sarang', 'the Sinchon Hof']),
  coffeeHouse: (r, n, y, c) => (c === 'TR' ? r.pick(['Şark Kahvesi', 'Köşe Kahvesi', 'Emekliler Kahvesi', 'Lale Kahvesi']) : c === 'IR' ? r.pick(['the qahveh-khaneh by the bazaar', 'the qahveh-khaneh on the square']) : r.pick(['Maqha al-Nil', 'Maqha al-Shams', 'Maqha al-Hurriya', 'the maqha by the station'])),
  traktir: () => 'the traktir on the square',
  beerStall: (r) => r.pick(['the beer stall by the metro', 'the ryumochnaya on the corner', 'the pivnaya on Lenin Street', 'the beer stall by the factory gate']),
  inn: (r, n) => `${n.lastName}'s inn`,
};

/** Your local for the day and place: picked once, kept until the kind of place or the town changes. */
export function theLocal(state) {
  const kind = localKind(state);
  const where = `${cc(state)}:${state.character.regionId ?? ''}`;
  const l = state.theLocal;
  if (kind === 'dry') return { kind, name: `a ${dryWords(state).bar} in a cellar`, where, since: yearNow(state) };
  if (l?.kind === kind && l.where === where && l.name) return l;
  const r = new Random((((state.world?.seed ?? 5) * 4801) ^ ([...where, ...kind].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 11))) >>> 0);
  const name = NAMES[kind](r, randomName(r, 'male'), yearNow(state), cc(state));
  return { kind, name, where, since: yearNow(state) };
}

/* ------------------------------------------------------------------ */
/* The rules of the house                                              */
/* ------------------------------------------------------------------ */
function hours(state) {
  const c = cc(state);
  const y = yearNow(state);
  const s = sid(state);
  if (c === 'GB') {
    if (s === 'GB-WLS' && y >= 1881 && y < 1961) return 'Shut all day Sunday (the Sunday Closing (Wales) Act 1881).';
    if (s === 'GB-SCT' && y >= 1977) return y >= 2005 ? 'Hours set by the licensing board.' : 'Open till 11, and on Sundays (the Licensing (Scotland) Act 1976).';
    // Approximation: the 1872 Act's urban hours; rural pubs shut earlier.
    if (y < 1872) return 'Open almost every hour God sends.';
    if (y < 1915) return `Open from ${state.character.regionId === 'london' ? '5 in the morning till half past midnight' : '6 in the morning till 11 at night'} (the Licensing Act 1872).`;
    if (y < 1921) return 'Wartime hours under the Defence of the Realm Act: noon to 2:30 and 6:30 to 9:30, and no buying rounds.';
    // Approximation: typical permitted hours; local justices set the exact times within the Act.
    if (y < 1988) return 'Open 11 to 3 and 5:30 to 10:30 (11 in London): shut every afternoon under the Licensing Act 1921. Last orders, then "Time, gentlemen, please!"';
    if (y < 2005) return 'All-day opening, 11 till 11 (the Licensing Act 1988). The bell for last orders at ten to eleven, then "Time, gentlemen, please!"';
    return 'Hours set by the council since the Licensing Act 2003 (24 November 2005): last orders whenever the licence says.';
  }
  if (c === 'IE') return holyHour(state) ? 'Shut for the holy hour, 2:30 to 3:30, every afternoon in the cities (the Intoxicating Liquor Act 1927).' : y < 1927 ? 'Open from early morning till late.' : 'Open till 11:30, half past twelve at the weekend.';
  if (sixOClock(state)) return 'Doors shut at six o\'clock sharp: the six o\'clock swill, an hour after work to drink as much as possible.';
  if (['AU', 'NZ'].includes(c)) return y < 1916 ? 'Open till 11 at night.' : 'Open till 10 at night.';
  if (c === 'US' && kind(state) === 'saloon') return 'Shut on Sundays where the blue laws say so — or open by the side door.';
  if (c === 'US' && y >= 1933) return 'Last call before closing time (2 a.m. in most cities).';
  if (kind(state) === 'beerStall' && y >= 1985 && y < 1989) return 'Gorbachev\'s anti-alcohol campaign: shorter hours, higher prices, long queues.';
  if (kind(state) === 'coffeeHouse') return 'Open from the dawn prayer till late; no alcohol.';
  return null;
}

/** Who may come in, and where they sit. */
function doors(state) {
  const c = cc(state);
  const y = yearNow(state);
  const k = kind(state);
  // Approximation: women in the public bar was custom, not law, and varied pub to pub.
  if (k === 'pub' || k === 'grocerPub') {
    if (y < 1975) return 'The public bar (sawdust, darts, men) and the saloon bar (carpet, a penny more a pint); women in the snug or the saloon, not the public bar.';
    if (y < 1990) return 'Public bar and lounge; the Sex Discrimination Act (1975) says a woman can stand at any bar, and some landlords still disagree.';
    return 'One bar now, the walls between public and saloon knocked through.';
  }
  if (k === 'saloon') return 'Men only: respectable women do not go in. A free lunch with the beer.';
  if (k === 'hotel') return y < 1970 ? 'The public bar is for men; women drink in the ladies\' lounge.' : 'Anyone at the bar now; the ladies\' lounge is the bistro.';
  // Approximation: the British Columbia and Ontario parlour rules stand for every province.
  if (k === 'beerParlour') return 'Two doors: "Men" and "Ladies and Escorts". Beer only, seated, no standing, no singing, no games.';
  if (k === 'taverne') return 'Men only, by law and custom, until 1979.';
  if (k === 'coffeeHouse') return 'Men only, by custom: tea, coffee, backgammon and cards.';
  if (k === 'tavern' && c === 'US' && y < 1970) return 'Some bars still serve men only; the cocktail lounge welcomes couples.';
  if (k === 'kneipe') return 'The Stammtisch in the corner is for the regulars: do not sit there.';
  if (k === 'beerStall') return 'Standing only, round a high table; men bring their own fish and split a bottle three ways ("na troikh").';
  return null;
}

/** Food and the feel of the place. */
function flavour(state) {
  const c = cc(state);
  const y = yearNow(state);
  const k = kind(state);
  const r = state.character.regionId;
  if (k === 'pub') return y >= 1991 ? 'A blackboard menu: the gastropub has arrived.' : y >= 1960 ? 'A ploughman\'s lunch: bread, Cheddar, pickle and an onion.' : 'Pickled eggs and a pork pie on the bar.';
  if (k === 'grocerPub') return 'Tea, rashers and a pint at the same counter.';
  if (k === 'cafe') return `${r === 'paris' && y >= 1885 ? 'Les Deux Magots and the Flore are along the boulevard; here it is ' : ''}a coffee or a ballon de rouge at the zinc${y >= 1930 ? ', cigarettes from the tabac counter' : ''}${y >= 1955 ? ', the PMU betting slips' : ''}.`;
  if (k === 'kaffeehaus') return 'One Melange with a glass of water, the newspapers on their wooden holders, and the whole afternoon. "Herr Ober!"';
  if (k === 'kneipe') return sid(state) === 'DE-BY' ? 'In summer the beer garden under the chestnuts: bring your own food, as the brewers have allowed since 1812.' : 'Kölsch, Alt or Pils by the glass; the waiter marks your beer mat.';
  if (k === 'brownCafe') return 'Brown walls from a century of smoke, a Persian rug on the table, jenever and a small beer.';
  if (k === 'italianBar') return 'An espresso drunk standing at the counter, al banco: sitting at a table costs double.';
  if (k === 'osteria') return 'A carafe of the house wine and a plate of whatever the kitchen has.';
  if (k === 'spanishBar') return 'A caña and a tapa, the napkins on the floor, the television on.';
  // Approximation: the snack bar (sunakku) spread after the 1964 curbs on late-night bars.
  if (k === 'izakaya') return y >= 1965 ? 'Red lanterns outside; inside, yakitori, highballs, and workmates; after, a snack bar and its mama-san.' : 'A red lantern outside, warm sake and grilled fish.';
  if (k === 'jumak') return 'Makgeolli and soup at a roadside tavern.';
  if (k === 'pojangmacha') return 'An orange tent on the street: soju in green bottles and tteokbokki.';
  if (k === 'hof') return 'Draught beer and fried chicken: chimaek.';
  if (k === 'coffeeHouse') return c === 'TR' ? 'Tea in tulip glasses, tavla, and the news argued over.' : c === 'IR' ? 'Tea, the water pipe, and a storyteller reciting the Shahnameh.' : 'Coffee with cardamom, a water pipe, dominoes and the football on the television.';
  if (k === 'traktir') return 'Tea from the samovar and vodka by the glass.';
  if (k === 'beerStall') return 'Watery beer from a cistern, and someone who has brought dried fish.';
  if (k === 'saloon') return 'Sawdust, a brass rail and a spittoon.';
  return null;
}

/** The rules of the house today, as short lines for the card. */
export function localRules(state) {
  const age = drinkingAge(state);
  const ban = smokeBanYear(state);
  const k = KINDS[kind(state)];
  return [
    hours(state), doors(state), flavour(state),
    k?.coffee && COFFEE_WORLD.includes(cc(state)) ? null : age ? `Served from ${age}.` : yearNow(state) < 1950 ? 'No age law: the landlord decides.' : null,
    smokingInside(state) ? (ban && yearNow(state) >= ban - 5 ? 'Smoke everywhere, for now.' : 'A haze of smoke.') : `No smoking inside since ${ban}.`,
  ].filter(Boolean);
}

/** Why you are not served, or null. */
export function turnedAway(state) {
  const k = KINDS[kind(state)];
  const age = state.character.age;
  const da = drinkingAge(state);
  if (age < 14) return 'Too young to go in';
  if (!k.coffee && da && age < da) return `Served from ${da}`;
  if (!k.coffee && !da && age < 16) return 'Too young';
  if (k.menOnly && female(state)) return 'Men only, by custom';
  return null;
}

/* ------------------------------------------------------------------ */
/* Going out                                                           */
/* ------------------------------------------------------------------ */
const ensure = (state) => (state.theLocal ??= { name: null, kind: null, where: null, since: null, visits: 0, seen: {} });
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 6151) ^ (state.character.age * 911 + 0x10c + salt + yearlyCount(state, 'local.go') * 97)) >>> 0);
export const regulars = (state) => friendsOf(state).filter((f) => f.regularAt);

function scene(state, rng, l) {
  const y = yearNow(state);
  const c = cc(state);
  const k = l.kind;
  if (k === 'dry') return null; // DryYears tells the speakeasy
  if (sixOClock(state)) return `The six o'clock swill at ${l.name}: tiled walls, men three deep at the bar, glasses filled from a hose, and the doors shut at six.`;
  if (holyHour(state) && rng.chance(0.4)) return `${l.name} shut for the holy hour; you waited on the step with the others until half three.`;
  if (k === 'pub' && y >= 1915 && y < 1988) return rng.pick([`An evening at ${l.name}: darts in the public bar, and "Time, gentlemen, please!" at half past ten.`, `A pint at ${l.name}, and a lock-in after time when the landlord drew the curtains.`]);
  if (k === 'pub') return `An evening at ${l.name}: a round each, and the quiz.`;
  if (k === 'beerStall' && y >= 1985 && y < 1989) return `The queue at ${l.name} went round the block: the anti-alcohol campaign. You got two mugs before it ran dry.`;
  if (k === 'beerParlour' && female(state)) return `You went in through the "Ladies and Escorts" door of ${l.name}: two glasses of draught at a round table.`;
  if (k === 'cafe' && c === 'FR') return `A coffee at the zinc of ${l.name}, the patron's views on the government included.`;
  return `An evening at ${l.name}.`;
}

function goOut(ctx) {
  const { state } = ctx;
  if (isIncarcerated(state)) return ctx.toast('Not from in here.', 'warn');
  const l = theLocal(state);
  const why = turnedAway(state);
  if (why === 'Men only, by custom') {
    if (yearlyCount(state, 'local.go')) return ctx.toast(why, 'warn');
    bumpYearly(state, 'local.go');
    const k = l.kind;
    ctx.log(k === 'saloon' ? `Women do not go into ${l.name}. You sent a boy with a pail to the side door — "rushing the growler" — and drank it at home.` : k === 'coffeeHouse' ? `${l.name} is for men. You took tea at a neighbour's with the women of the street.` : `${l.name} would not serve a woman. You went home.`, '🚪', 'info');
    return null;
  }
  if (why) return ctx.toast(why, 'warn');
  if (l.kind === 'dry') return ctx.toast('Drink is against the law: find a speakeasy.', 'warn');
  if (yearlyCount(state, 'local.go') >= VISITS) return ctx.toast('Enough nights out this year.', 'warn');
  const coffee = KINDS[l.kind].coffee;
  if (!ctx.spend(ctx.today(coffee ? 8 : 30), `A night at ${l.name}`, { allowDebt: true })) return null;
  bumpYearly(state, 'local.go');
  const s = ensure(state);
  Object.assign(s, { name: l.name, kind: l.kind, where: l.where, since: s.where === l.where && s.kind === l.kind ? s.since : l.since });
  s.visits = (s.visits ?? 0) + 1;
  const rng = rngOf(state);
  const first = s.visits === 1 || (s.since === yearNow(state) && yearlyCount(state, 'local.go') === 1);
  // Jim Crow: the colour line at the door.
  if (jimCrowHere(state)) {
    ctx.stat('stress', 3); ctx.stat('happiness', 2);
    ctx.log(`${l.name} has a sign in the window: Whites Only. You drank at the colored tavern across the tracks instead.`, '🚫', 'warn');
  } else {
    const text = scene(state, rng, l);
    const regs = regulars(state).filter((f) => f.regularAt === l.name && !f.away);
    const reg = regs.length ? rng.pick(regs) : null;
    ctx.log(`${first ? `Your local: ${l.name}. ` : ''}${text}${reg ? ` ${reg.firstName} was in, as always.` : ''}`, KINDS[l.kind].icon, 'good');
    ctx.stat('happiness', sixOClock(state) ? 3 : 5);
    ctx.stat('stress', -4);
    if (reg) reg.relationship = Math.min(100, reg.relationship + 3);
  }
  if (!coffee && sixOClock(state)) ctx.stat('health', -1);
  if (smokingInside(state) && yearNow(state) >= 1900) ctx.stat('health', rng.chance(0.5) ? -1 : 0);
  // Regulars become friends.
  if (regulars(state).filter((f) => f.regularAt === l.name).length < 2 && rng.chance(0.3)) {
    const f = addFriend(ctx, 'neighborhood', { ageSpread: 15, quiet: true });
    if (f) {
      f.regularAt = l.name;
      ctx.log(`${f.firstName}, one of the regulars at ${l.name}, became a friend.`, '🤝', 'good');
    }
  }
  return l.name;
}

/** A gay bar of its day, and the risk of a raid. */
export const GAY_SCENE = { US: 1933, GB: 1920, FR: 1920, NL: 1927, DE: 1919, CA: 1950, AU: 1950, NZ: 1965, ES: 1977, IT: 1960, SE: 1950, DK: 1950, BR: 1960, AR: 1983, MX: 1970, JP: 1950, ZA: 1980 };
export function gayBarHere(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (!gay(state) || state.character.age < 18 || !(y >= (GAY_SCENE[c] ?? 9999))) return false;
  if (c === 'DE' && y >= 1933 && y < 1950) return false; // the Nazis closed Berlin's bars in 1933
  if (c === 'ES' && y < 1977) return false;
  return !dryHere(state);
}
export function raidRisk(state) {
  const y = yearNow(state);
  if (y >= PRESENT) return 0;
  if (sexBetweenMenCriminal(state)) return 0.12;
  // America's state liquor boards treated serving gay customers as "disorderly" until the late 1960s.
  if (cc(state) === 'US' && y < 1971) return 0.12;
  return 0.01;
}
function gayBar(ctx) {
  const { state } = ctx;
  if (!gayBarHere(state)) return ctx.toast('No such place here and now.', 'warn');
  if (isIncarcerated(state)) return ctx.toast('Not from in here.', 'warn');
  if (yearlyCount(state, 'local.gay')) return ctx.toast('Once a year.', 'warn');
  bumpYearly(state, 'local.gay');
  const rng = rngOf(state, 0x9a);
  const y = yearNow(state);
  const hidden = raidRisk(state) > 0.05;
  ctx.spend(ctx.today(30), 'A night out', { allowDebt: true });
  ctx.stat('happiness', 7); ctx.stat('stress', -3);
  if (hidden && rng.chance(raidRisk(state))) {
    ctx.stat('stress', 10); ctx.stat('happiness', -6);
    return void ctx.log(rng.chance(0.5) ? 'The lights came up and the police came in: a raid. Names were taken at the door; you gave a false one and prayed.' : 'A raid. You got out through the kitchen as they lined the others against the wall.', '🚨', 'bad');
  }
  ctx.log(hidden ? 'A door with no sign, a knock, and inside a room where nobody had to pretend. A light over the bar would flash if the police came.' : cc(state) === 'US' && y >= 1969 && y < 1990 ? 'A gay bar with its name on the door now: after Stonewall, nobody was hiding.' : 'A night at a gay bar with friends.', '🌈', 'good');
}

/* ------------------------------------------------------------------ */
/* The year: the law changes at the bar                                */
/* ------------------------------------------------------------------ */
/** id: [where (country or state id, or list), year, text]. Logged once, in that year, to adults. */
export const MILESTONES = {
  dora: ['GB', 1915, 'The Defence of the Realm Act cut pub hours to stop munitions workers drinking: shut in the afternoons, no treating to rounds, and the beer watered.'],
  sixStart: [['AU-NSW', 'AU-VIC', 'AU-SA', 'AU-TAS'], 1916, 'Six o\'clock closing: a wartime referendum shut the pubs at six. The swill begins.'],
  sixStartNZ: ['NZ', 1917, 'Six o\'clock closing came in as a war measure. It will last fifty years.'],
  holyHour: ['IE', 1927, 'The Intoxicating Liquor Act brings in the holy hour: city pubs must shut from half past two to half past three.'],
  nswTen: ['AU-NSW', 1955, 'Ten o\'clock closing: New South Wales voted to end the six o\'clock swill.'],
  vicTen: ['AU-VIC', 1966, 'Victoria\'s pubs open till ten from February; the six o\'clock swill is over.'],
  saTen: ['AU-SA', 1967, 'South Australia ended six o\'clock closing in September: the last state to swill.'],
  nzTen: ['NZ', 1967, 'A referendum ended six o\'clock closing: pubs open till ten from October.'],
  scot76: ['GB-SCT', 1977, 'Under the Licensing (Scotland) Act, pubs may open on Sundays and till eleven.'],
  quebec79: ['CA-QC', 1979, 'Quebec\'s tavernes must admit women now; many become brasseries.'],
  nmdaa: ['US', 1984, 'The National Minimum Drinking Age Act: states that keep the drinking age under 21 lose highway money. By 1988 it is 21 everywhere.'],
  soviet85: [SOVIET, 1985, 'The anti-alcohol campaign: vodka prices up, shops selling only from two in the afternoon, vineyards in Crimea and Moldavia uprooted.'],
  gb88: [['GB-ENG', 'GB-WLS'], 1988, 'All-day opening: from August pubs may stay open from eleven in the morning till eleven at night. The afternoon closing DORA started is gone.'],
  holyHourEnd: ['IE', 2000, 'The Intoxicating Liquor Act 2000 abolished the holy hour.'],
  ieBan: ['IE', 2004, 'From 29 March smoking is banned in every Irish pub and workplace: the first national ban in the world.'],
  gb05: [['GB-ENG', 'GB-WLS'], 2005, 'From 24 November pubs can apply to open all hours under the Licensing Act 2003. Most still call last orders at eleven.'],
  scotBan: ['GB-SCT', 2006, 'From 26 March, no smoking in Scotland\'s pubs.'],
  engBan: ['GB-ENG', 2007, 'From 1 July, no smoking in England\'s pubs. The beer gardens filled with patio heaters.'],
  frBan: ['FR', 2008, 'From 1 January, no smoking in cafés and bars: the smokers stand on the terrasse.'],
  itBan: ['IT', 2005, 'From 10 January the Sirchia law bans smoking in bars.'],
  vienna: ['AT', 2011, 'Viennese coffee-house culture was added to Austria\'s national inventory of intangible cultural heritage under UNESCO\'s convention.'],
  jpBan: ['JP', 2020, 'From April the revised Health Promotion Act bans smoking indoors, small bars apart.'],
  krBan: ['KR', 2015, 'From January smoking is banned in every restaurant, café and bar.'],
};

/** When the American coffee chain came. Approximation: the year of the first store in the country. */
export const COFFEE_CHAIN = { US: 1987, CA: 1987, JP: 1996, SG: 1996, NZ: 1998, GB: 1998, KR: 1999, CN: 1999, AU: 2000, AT: 2001, CH: 2001, ES: 2002, DE: 2002, MX: 2002, TR: 2003, FR: 2004, IE: 2005, RU: 2007, BR: 2006, NL: 2009, IN: 2012, IT: 2018 };

const matches = (state, where) => [].concat(where).some((w) => w === cc(state) || w === sid(state));

function milestones(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  if (state.character.age < 16 || y >= PRESENT) return;
  const s = ensure(state);
  for (const [id, [where, year, text]] of Object.entries(MILESTONES)) {
    if (year !== y || s.seen[id] || !matches(state, where)) continue;
    s.seen[id] = y;
    ctx.log(text, '🍺', 'info');
  }
  if (COFFEE_CHAIN[cc(state)] === y && !s.seen.chain) {
    s.seen.chain = y;
    ctx.log(cc(state) === 'US' ? 'The Seattle coffee roaster founded in 1971 has begun opening espresso bars across the country: a latte in a paper cup.' : 'The American coffee chain opened its first shop here: a latte in a paper cup, and a name written on the side.', '☕', 'info');
  }
}

export const TheLocalModule = {
  id: 'theLocal',
  order: 13.6,
  init(state) { ensure(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    milestones(ctx);
  },
  actions: { go: goOut, gayBar },
};
