/**
 * Animals beyond companions: the facts by country and year. AnimalPursuits.js runs them.
 *
 *   The turf       the big races and the year each was first run (the Derby 1780, the Grand
 *                  National 1839, the Melbourne Cup 1861, the Kentucky Derby 1875, the Arc 1920,
 *                  the Japan Cup 1981 ...), who registers an owner's colours, and where a
 *                  yearling is bought (Tattersalls, Goffs, Keeneland, Inglis ...).
 *   Harness       trotters and pacers: the Prix d'Amérique (1920), the Hambletonian (1926),
 *                  the Elitloppet (1952), the New Zealand Trotting Cup (1904).
 *   Hunting       riding to hounds, and the laws that ended it (Germany 1934; Scotland 2002;
 *                  England and Wales 2005, under the Hunting Act 2004).
 *   Shows         the county fair, the agricultural show, the Royal shows.
 *   Pigeons       the working man's racehorse: Belgium, northern England, the Netherlands.
 *   Blood sports  the cockpit and the bullring, and where and when each was outlawed.
 *
 * Purses are the winner's share in today's US dollars (the game prices them for the era).
 * Approximation: one modern-day figure per race, scaled by the era's money; real purses rose
 * and fell with sponsorship in ways the scale does not follow.
 */
import { yearNow } from '../../world/Eras.js';
import { stateIdOf } from '../Regions.js';

const cc = (state) => state.character?.countryId ?? 'US';

/** The big races: [name, first run, discipline, minimum age of horse, winner's purse today, course]. */
export const BIG_RACES = {
  GB: [
    ['the St Leger', 1776, 'flat', 3, 700000, 'Doncaster'],
    ['the Derby', 1780, 'flat', 3, 1900000, 'Epsom Downs'],
    ['the 2,000 Guineas', 1809, 'flat', 3, 600000, 'Newmarket'],
    ['the Grand National', 1839, 'jumps', 6, 650000, 'Aintree'],
    ['the Cheltenham Gold Cup', 1924, 'jumps', 5, 420000, 'Cheltenham'],
    ['the King George VI and Queen Elizabeth Stakes', 1951, 'flat', 3, 900000, 'Ascot'],
  ],
  IE: [['the Irish Derby', 1866, 'flat', 3, 900000, 'the Curragh'], ['the Irish Grand National', 1870, 'jumps', 6, 300000, 'Fairyhouse']],
  FR: [
    ['the Prix du Jockey Club', 1836, 'flat', 3, 1000000, 'Chantilly'],
    ['the Grand Prix de Paris', 1863, 'flat', 3, 700000, 'Longchamp'],
    ['the Grand Steeple-Chase de Paris', 1874, 'jumps', 5, 500000, 'Auteuil'],
    ['the Prix de l\'Arc de Triomphe', 1920, 'flat', 3, 3000000, 'Longchamp'],
    ['the Prix d\'Amérique', 1920, 'harness', 4, 500000, 'Vincennes'],
  ],
  US: [
    ['the Belmont Stakes', 1867, 'flat', 3, 1000000, (y) => (y < 1890 ? 'Jerome Park' : y < 1905 ? 'Morris Park' : 'Belmont Park')],
    ['the Preakness Stakes', 1873, 'flat', 3, 1000000, 'Pimlico'],
    ['the Kentucky Derby', 1875, 'flat', 3, 3000000, 'Churchill Downs'],
    ['the Maryland Hunt Cup', 1894, 'jumps', 5, 60000, 'Glyndon'],
    ['the Hambletonian', 1926, 'harness', 3, 500000, (y) => (y < 1930 ? 'Syracuse or Lexington' : y < 1957 ? 'Goshen' : y < 1981 ? 'Du Quoin' : 'the Meadowlands')],
    ['the Little Brown Jug', 1946, 'harness', 3, 300000, 'Delaware, Ohio'],
    ['the Breeders\' Cup Classic', 1984, 'flat', 3, 3000000, 'the Breeders\' Cup'],
  ],
  CA: [[(y) => (y >= 1902 && y < 1953) || y >= 2023 ? 'the King\'s Plate' : 'the Queen\'s Plate', 1860, 'flat', 3, 600000, 'Ontario'], ['the North America Cup', 1984, 'harness', 3, 500000, 'Toronto']],
  AU: [
    ['the Melbourne Cup', 1861, 'flat', 3, 4500000, 'Flemington'],
    ['the Cox Plate', 1922, 'flat', 3, 2500000, 'Moonee Valley'],
    ['the Inter Dominion', 1936, 'harness', 4, 400000, 'a rotating track'],
    ['the Golden Slipper', 1957, 'flat', 2, 1800000, 'Rosehill'],
  ],
  NZ: [['the Wellington Cup', 1874, 'flat', 3, 150000, 'Trentham'], ['the New Zealand Trotting Cup', 1904, 'harness', 4, 400000, 'Addington']],
  JP: [['the Tokyo Yūshun (the Japanese Derby)', 1932, 'flat', 3, 2000000, 'Tokyo'], ['the Arima Kinen', 1956, 'flat', 3, 3500000, 'Nakayama'], ['the Japan Cup', 1981, 'flat', 3, 3500000, 'Tokyo']],
  HK: [['the Hong Kong Derby', 1873, 'flat', 4, 1300000, (y) => (y < 1978 ? 'Happy Valley' : 'Sha Tin')]], // Approximation: the early Derby was a griffins' race
  ZA: [['the Durban July', 1897, 'flat', 3, 300000, 'Greyville']],
  AR: [['the Gran Premio Nacional', 1884, 'flat', 3, 150000, 'Palermo'], ['the Gran Premio Carlos Pellegrini', 1887, 'flat', 3, 300000, (y) => (y < 1935 ? 'Palermo' : 'San Isidro')]],
  BR: [['the Grande Prêmio Brasil', 1933, 'flat', 3, 200000, 'Gávea']],
  DE: [['the Deutsches Derby', 1869, 'flat', 3, 400000, 'Hamburg-Horn']],
  IT: [['the Derby Italiano', 1884, 'flat', 3, 300000, 'Capannelle'], ['the Gran Premio Lotteria', 1949, 'harness', 4, 300000, 'Agnano']],
  SE: [['the Elitloppet', 1952, 'harness', 4, 400000, 'Solvalla']],
  IN: [['the Indian Derby', 1943, 'flat', 3, 150000, 'Mahalaxmi']],
  SG: [['the Singapore Gold Cup', 1924, 'flat', 3, 400000, (y) => (y < 1933 ? 'Farrer Park' : y < 2000 ? 'Bukit Timah' : 'Kranji')]],
  AE: [['the Dubai World Cup', 1996, 'flat', 4, 6900000, (y) => (y < 2010 ? 'Nad Al Sheba' : 'Meydan')]],
  SA: [['the Saudi Cup', 2020, 'flat', 4, 10000000, 'King Abdulaziz Racecourse']],
};
/** When the sport ended here: Singapore's last race meeting at Kranji, October 2024. */
const RACING_ENDED = { SG: 2025 };
/** Where you could not own a racehorse privately: the state studs of the communist world. */
function stateStudsOnly(state, y) {
  const c = cc(state);
  if (c === 'RU') return y >= 1922 && y <= 1990;
  if (c === 'CN') return y >= 1949;
  if (c === 'CU') return y >= 1959;
  if (c === 'KP') return true;
  return false;
}
const nameOf = (v, y) => (typeof v === 'function' ? v(y) : v);

/** The big races open now in your country, for one discipline: [{ name, from, kind, minAge, purse, course }]. */
export function bigRacesHere(state, kind = null) {
  const y = yearNow(state);
  if (stateStudsOnly(state, y) || y >= (RACING_ENDED[cc(state)] ?? 9999)) return [];
  return (BIG_RACES[cc(state)] ?? []).filter((r) => y >= r[1] && (!kind || r[2] === kind))
    .map(([name, from, k, minAge, purse, course]) => ({ name: nameOf(name, y), from, kind: k, minAge, purse, course: nameOf(course, y) }));
}
/** Can you own a racehorse here and now (in the discipline)? */
export const racingHere = (state, kind = null) => bigRacesHere(state, kind).length > 0;
/** Countries where the course runs without legal betting (the Gulf). */
export const noBettingRacing = (state) => ['AE', 'SA'].includes(cc(state));

/** Who registers your racing colours. */
export function coloursBody(state) {
  const y = yearNow(state);
  switch (cc(state)) {
    case 'GB': return `Weatherbys, for ${y < 1993 ? 'the Jockey Club' : y < 2007 ? 'the British Horseracing Board' : 'the British Horseracing Authority'}`;
    case 'IE': return y < 2018 ? 'the Turf Club' : 'the Irish Horseracing Regulatory Board';
    case 'FR': return y < 1995 ? 'the Société d\'Encouragement' : 'France Galop';
    case 'US': return y < 1894 ? 'the racing association' : 'The Jockey Club'; // Approximation: states' racing commissions license owners
    case 'AU': return y < 2014 ? (y < 1864 ? 'the racing club' : 'the Victoria Racing Club') : 'Racing Australia'; // Approximation: each colony/state kept its own register
    case 'JP': return y < 1936 ? 'the racing club' : y < 1954 ? 'Nippon Keiba Kai' : 'the Japan Racing Association';
    case 'HK': return y >= 1960 && y < 1996 ? 'the Royal Hong Kong Jockey Club' : 'the Hong Kong Jockey Club';
    default: return 'the national jockey club'; // Approximation
  }
}

/** Where a yearling is bought. */
export function salesRing(state) {
  const y = yearNow(state);
  switch (cc(state)) {
    case 'GB': return y < 1870 ? 'Tattersalls at Hyde Park Corner' : 'Tattersalls at Newmarket';
    case 'IE': return y < 1866 ? 'a breeder\'s dispersal sale' : y < 1975 ? 'Goffs at Ballsbridge' : 'Goffs at Kill';
    case 'US': return y < 1898 ? 'a breeder\'s dispersal sale' : y < 1944 ? 'Fasig-Tipton at Saratoga' : 'the Keeneland September sale';
    case 'FR': return y < 2006 ? 'the Deauville August sale' : 'Arqana at Deauville'; // Approximation: organised Deauville sales from the 1920s
    case 'AU': return y < 1867 ? 'a breeder\'s sale' : y < 1986 ? 'William Inglis & Son' : 'the Magic Millions or Inglis';
    case 'NZ': return y < 1988 ? 'the Trentham yearling sales' : 'Karaka'; // Approximation
    case 'JP': return y < 1998 ? 'a breeders\' sale in Hokkaido' : 'the JRHA Select Sale';
    default: return 'a bloodstock sale';
  }
}
/** Syndicates and racing clubs: a share in a horse. Approximation: common from the mid-1960s. */
export const syndicatesHere = (state) => yearNow(state) >= 1965;

/** Riding to hounds: { name, quarry, banned?, trail? } or null. */
export function huntHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const st = stateIdOf(state);
  if (c === 'GB') {
    if (st === 'GB-SCT' && y >= 2002) return { name: 'the hunt', trail: true, law: 'the Protection of Wild Mammals (Scotland) Act 2002' };
    if ((st === 'GB-ENG' || st === 'GB-WLS' || !st) && y >= 2005) return { name: 'the hunt', trail: true, law: 'the Hunting Act 2004' };
    return { name: 'the hunt', quarry: 'fox' };
  }
  if (c === 'IE') return { name: 'the hunt', quarry: 'fox' };
  if (c === 'FR') return { name: 'the vénerie (chasse à courre)', quarry: 'stag' };
  if (c === 'DE') return y < 1934 ? { name: 'the Parforcejagd', quarry: 'stag' } : { name: 'the drag hunt', trail: true, law: 'the Reich Hunting Law of 1934' };
  if (c === 'US') return y >= 1800 ? { name: 'the hunt', quarry: y < 1900 ? 'fox' : 'fox (or coyote)' } : null;
  if (c === 'CA') return y >= 1826 ? { name: 'the hunt', quarry: 'fox' } : null; // the Montreal Hunt, 1826
  if (c === 'AU') return y >= 1840 ? { name: 'the hunt club', quarry: 'fox' } : null; // Approximation: foxes released for the chase from the 1850s
  if (c === 'NZ') return y >= 1870 ? { name: 'the hunt', quarry: 'hare' } : null;
  // Approximation: the Raj's hunts (the Ooty, the Peshawar Vale); the Ooty Hunt lingered on after 1947.
  if (c === 'IN') return y < 1947 ? { name: 'the hunt (the Ooty and the Peshawar Vale)', quarry: 'jackal' } : null;
  return null;
}
/** The Pony Club: Britain 1929 (and the branches abroad after). Approximation for the dates abroad. */
export function ponyClubFrom(state) {
  return { GB: 1929, IE: 1930, CA: 1934, AU: 1939, NZ: 1946, US: 1954, ZA: 1947, FR: 1971 }[cc(state)] ?? null;
}
/** The Olympic equestrian events: commissioned officers only until 1952; then civilians, and women (dressage 1952, show jumping 1956, eventing 1964). */
export function olympicNote(state) {
  const y = yearNow(state);
  if (y < 1912) return '';
  if (y < 1952) return 'Olympic riding is for serving cavalry officers only.';
  if (y < 1964) return 'The Olympics have opened riding to civilians; women ride the dressage (from 1952) and jumping (from 1956).';
  return 'Riding is the one Olympic sport where men and women compete against each other on equal terms.';
}

/** The show for your animals: { name } or null. */
export function showHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const st = stateIdOf(state);
  switch (c) {
    case 'US': return y >= 1841 ? { name: 'the state fair' } : y >= 1811 ? { name: 'the county fair' } : null;
    case 'GB':
      if (st === 'GB-SCT' && y >= 1822) return { name: 'the Royal Highland Show' };
      if (st === 'GB-WLS' && y >= 1904) return { name: 'the Royal Welsh Show' };
      return y >= 1839 && y <= 2009 ? { name: 'the Royal Show' } : { name: 'the county show' };
    case 'IE': return y >= 1864 ? { name: 'the RDS Horse Show at Ballsbridge' } : { name: 'the county show' };
    case 'AU': return y >= 1891 ? { name: 'the Royal Show' } : y >= 1823 ? { name: 'the agricultural show' } : null;
    case 'NZ': return y >= 1843 ? { name: 'the A&P show' } : null;
    case 'CA': return y >= 1922 ? { name: 'the Royal Agricultural Winter Fair' } : { name: 'the county fair' };
    case 'FR': return y >= 1964 ? { name: 'the Salon de l\'Agriculture' } : y >= 1870 ? { name: 'the Concours général agricole' } : { name: 'the comice agricole' };
    case 'DE': return y >= 1887 ? { name: 'the DLG show' } : null;
    default: return y >= 1880 ? { name: 'the agricultural show' } : null; // Approximation
  }
}

/** Racing pigeons: { name, occupied? } or null. */
export function pigeonsHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  // The German occupiers ordered the pigeons of Belgium and the Netherlands (and France) killed or surrendered.
  // Approximation: in 1914–18 only occupied Belgium and northern France.
  if (['BE', 'NL', 'FR'].includes(c) && ((y >= 1914 && y <= 1918 && c !== 'NL') || (y >= 1940 && y <= 1944))) return { name: 'the loft', occupied: true };
  const from = { BE: 1820, NL: 1870, GB: 1880, FR: 1870, DE: 1884, PL: 1900, CZ: 1900, US: 1875, ZA: 1886, AU: 1890, TW: 1950, CN: 1980 }[c];
  if (!from || y < from) return null;
  if (c === 'CN' && y < 1980) return null;
  return { name: c === 'GB' ? 'the pigeon club' : c === 'BE' ? 'the duivenbond' : 'the racing-pigeon club' };
}

/** Cockfights: { name, illegal } or null where none are held. */
export function cockfightHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const st = stateIdOf(state);
  if (c === 'GB') return { name: 'a cockpit', illegal: y >= (st === 'GB-SCT' ? 1895 : 1835) }; // Cruelty to Animals Act 1835
  if (c === 'US') {
    if (st === 'PR') return { name: 'the gallera', illegal: y >= 2019 };
    // Approximation: most states had outlawed it by the 1880s; New Mexico banned it in 2007, Louisiana last in 2008.
    const last = st === 'NM' ? 2007 : st === 'LA' ? 2008 : 1880;
    return { name: 'a cockfight', illegal: y >= last };
  }
  if (c === 'PH') return { name: 'the sabong at the cockpit arena', illegal: false };
  if (['MX', 'PE', 'DO', 'HT', 'CU', 'TH', 'NI', 'PA', 'VE', 'EC', 'CO', 'BO'].includes(c)) return { name: 'the cockpit', illegal: false };
  if (c === 'ID') return { name: 'a sabung ayam', illegal: true };
  if (c === 'IN') return { name: 'a cockfight at the festival', illegal: y >= 1960 }; // Prevention of Cruelty to Animals Act 1960
  if (c === 'BR') return { name: 'a rinha de galo', illegal: y >= 1961 }; // Approximation: banned by decree 1961
  if (c === 'FR') return { name: 'a gallodrome in the Nord', illegal: false }; // the tradition exemption of 1964
  if (c === 'ES') return { name: 'a gallera', illegal: false }; // Approximation: survives in the Canaries and Andalusia
  return null;
}

/** Bullfights: { name, bloodless? } or null where none are held. */
export function bullfightHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  switch (c) {
    case 'ES': return { name: 'the corrida at the plaza de toros' }; // the Canaries banned it in 1991; Catalonia held none after 2011
    case 'PT': return y >= 1928 ? { name: 'the tourada', bloodless: true } : { name: 'the tourada' };
    case 'FR': return y >= 1853 ? { name: 'the corrida at Nîmes or Bayonne' } : null; // legal where the tradition is unbroken (1951)
    case 'MX':
      if (y >= 2022 && y <= 2023) return null; // Approximation: the courts closed the Plaza México (June 2022 to January 2024)
      return { name: y >= 2025 ? 'the corrida (in some states; bloodless in the capital)' : 'the corrida at the Plaza México' };
    case 'CO': return y < 2027 ? { name: 'the corrida' } : null; // the 2024 ban takes effect in 2027
    case 'PE': case 'VE': return { name: 'the corrida' };
    case 'EC': return { name: y >= 2011 ? 'the corrida (the bull spared in Quito)' : 'the corrida' };
    case 'AR': return y < 1899 ? { name: 'the corrida' } : null; // Approximation: banned in the 1890s
    case 'UY': return y < 1912 ? { name: 'the corrida' } : null;
    default: return null;
  }
}

/**
 * The working horse before the motor age: how many there were, what one cost to keep, and when
 * the motor took over. Approximation: America's horse and mule population peaked about 1915–20
 * (some 26 million); Britain's working horses fell fastest in the 1920s–30s.
 */
export function horseAge(state) {
  const y = yearNow(state);
  const motor = { US: 1925, GB: 1930, CA: 1928, AU: 1930, FR: 1935, DE: 1935 }[cc(state)] ?? 1950;
  return { motor: y >= motor, motorFrom: motor, peak: cc(state) === 'US' && y >= 1913 && y <= 1920 };
}
