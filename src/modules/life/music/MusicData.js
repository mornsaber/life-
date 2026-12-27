/**
 * The listener's history: what you could love here and then (GENRES), how you got hold of it
 * (formatNow), what was on the wireless and the television (MEDIA), the real shows and festivals
 * you could have gone to (SHOWS), and where music was forbidden (BANS).
 *
 * Prices are today's US dollars (the game converts them to the era and country).
 * Approximation: a ticket's price in today's dollars is a rounded conversion of the face value
 * of its day; festivals are priced for the whole weekend.
 */
import { yearNow, cityStateOfDay } from '../../world/Eras.js';

export const cc = (state) => state.character?.countryId ?? 'US';
export const ANGLO = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ'];
export const WEST_EU = ['DE', 'NL', 'BE', 'FR', 'DK', 'SE', 'NO', 'FI', 'IT', 'ES', 'PT', 'AT', 'CH', 'LU', 'IS', 'GR'];
const WEST = [...ANGLO, ...WEST_EU];
export const SOVIET = ['RU', 'UA', 'BY', 'GE', 'AM', 'AZ', 'EE', 'LV', 'LT', 'MD', 'KZ', 'UZ', 'KG', 'TJ', 'TM'];
const LATIN = ['MX', 'AR', 'BR', 'CL', 'UY', 'CO', 'PE', 'VE', 'CU', 'PR', 'DO', 'PA', 'EC', 'BO', 'PY', 'CR', 'GT', 'HN', 'SV', 'NI'];
const EAST_ASIA = ['JP', 'CN', 'TW', 'HK', 'MO', 'PH', 'TH', 'ID', 'VN', 'MY', 'SG'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP', 'LK'];
export const eastGermany = (state) => cc(state) === 'DE' && cityStateOfDay(state, state.character.regionId)?.kind === 'eastbloc';

/** at: [[fromYear, countries | '*'], ...]: open from that year in those countries. */
const opens = (at) => (c, y) => at.some(([yr, list]) => y >= yr && (list === '*' || list.includes(c)));

/**
 * id: { label (string or (c, y) => string), icon, at, until?, western? }
 * western: what the Soviet, Iranian and other bans meant by Western music.
 */
export const GENRES = {
  traditional: { label: 'The folk music of home', icon: '🪕', at: [[1800, '*']] },
  classical: { label: 'Classical music', icon: '🎻', at: [[1800, '*']] },
  opera: { label: 'Opera', icon: '🎭', at: [[1800, [...WEST, ...LATIN, ...SOVIET, 'PL', 'CZ', 'HU', 'RO', 'BG']], [1880, '*']] },
  parlour: { label: 'Parlour songs and ballads', icon: '🎹', at: [[1800, [...WEST, ...LATIN, 'ZA']]], until: 1931 },
  musichall: { label: (c) => (['US', 'CA'].includes(c) ? 'Vaudeville songs' : 'Music-hall songs'), icon: '🎩', at: [[1850, ['GB', 'IE', 'AU', 'NZ']], [1880, ['US', 'CA']]], until: 1961 },
  brass: { label: 'Brass bands', icon: '🎺', at: [[1845, ['GB']], [1870, ['AU', 'NZ', 'US']]] },
  chanson: { label: 'Chanson', icon: '🇫🇷', at: [[1880, ['FR', 'BE', 'CH', 'LU', 'MC']]] },
  tango: { label: 'Tango', icon: '💃', at: [[1890, ['AR', 'UY']], [1913, [...WEST, ...LATIN, 'JP']]] },
  ragtime: { label: 'Ragtime', icon: '🎹', at: [[1897, ['US']], [1912, ['GB', 'CA', 'AU', 'FR', 'DE', 'NZ']]], until: 1926 },
  samba: { label: 'Samba', icon: '🥁', at: [[1917, ['BR']], [1940, ['PT', 'US', 'AR', 'UY']]] },
  jazz: { label: 'Jazz', icon: '🎷', western: true, at: [[1917, ['US']], [1919, ['GB', 'FR', 'DE', 'NL', 'BE', 'CA', 'AU', 'SE', 'DK']], [1926, '*']] },
  blues: { label: 'The blues', icon: '🎸', western: true, at: [[1920, ['US']], [1960, WEST], [1975, '*']] },
  highlife: { label: 'Highlife', icon: '🎶', at: [[1920, ['GH', 'NG', 'SL', 'LR']]] },
  schlager: { label: 'Schlager', icon: '🎤', at: [[1920, ['DE', 'AT', 'CH', 'NL']]] },
  country: { label: (c, y) => (y < 1950 ? 'Hillbilly and cowboy songs' : 'Country music'), icon: '🤠', at: [[1923, ['US', 'CA']], [1936, ['AU']], [1960, ['GB', 'IE', 'NZ']]] },
  filmi: { label: 'Film songs', icon: '🎞️', at: [[1932, SOUTH_ASIA]] },
  swing: { label: 'Swing and the big bands', icon: '🎺', western: true, at: [[1935, ANGLO], [1937, WEST_EU], [1946, '*']] },
  rnb: { label: 'Rhythm and blues', icon: '🎙️', western: true, at: [[1949, ['US']], [1960, ['GB', 'CA']], [1965, '*']] },
  rocknroll: { label: 'Rock \'n\' roll', icon: '🕺', western: true, at: [[1954, ['US']], [1956, [...WEST, 'JP']], [1958, '*']] },
  enka: { label: 'Enka', icon: '🎌', at: [[1950, ['JP']]] },
  skiffle: { label: 'Skiffle', icon: '🪣', at: [[1956, ['GB']]], until: 1961 },
  folk: { label: 'The folk revival', icon: '🪕', at: [[1958, ['US', 'GB', 'IE', 'CA', 'AU']]] },
  soul: { label: (c, y) => (y < 1965 ? 'Soul and Motown' : 'Soul'), icon: '🎙️', western: true, at: [[1959, ['US']], [1964, WEST], [1968, '*']] },
  pop: { label: (c, y) => (y < 1970 ? 'Beat groups and pop' : 'Pop'), icon: '🎶', western: true, at: [[1962, ['US', 'GB', 'IE']], [1964, '*']] },
  rock: { label: 'Rock', icon: '🎸', western: true, at: [[1966, WEST], [1970, '*']] },
  reggae: { label: 'Reggae', icon: '🇯🇲', at: [[1968, ['JM']], [1969, ['GB']], [1973, '*']] },
  afrobeat: { label: (c, y) => (y < 2005 ? 'Afrobeat' : 'Afrobeats'), icon: '🥁', at: [[1970, ['NG', 'GH']], [2010, '*']] },
  metal: { label: 'Heavy metal', icon: '🤘', western: true, at: [[1970, WEST], [1980, '*']] },
  salsa: { label: 'Salsa', icon: '🎺', at: [[1971, [...LATIN, 'US']]] },
  disco: { label: 'Disco', icon: '🪩', western: true, at: [[1974, ['US']], [1975, WEST], [1977, '*']] },
  cpop: { label: (c) => (c === 'HK' || c === 'MO' ? 'Cantopop' : 'Mandopop'), icon: '🎤', at: [[1974, ['HK', 'MO', 'TW']], [1980, ['CN', 'SG', 'MY']]] },
  punk: { label: 'Punk', icon: '🧷', western: true, at: [[1976, ['US', 'GB']], [1977, WEST], [1980, '*']] },
  hiphop: { label: 'Hip hop', icon: '🎤', western: true, at: [[1979, ['US']], [1984, [...WEST, 'JP']], [1990, '*']] },
  electronic: { label: (c, y) => (y < 1995 ? 'House and techno' : 'Dance music'), icon: '🎛️', western: true, at: [[1985, ['US']], [1988, WEST], [1992, '*']] },
  indie: { label: 'Indie and alternative', icon: '📻', western: true, at: [[1985, ['US', 'GB', 'IE']], [1991, '*']] },
  jpop: { label: 'J-pop', icon: '🎌', at: [[1990, ['JP']], [1995, EAST_ASIA]] },
  kpop: { label: 'K-pop', icon: '💜', at: [[1992, ['KR']], [2000, EAST_ASIA], [2012, '*']] },
  reggaeton: { label: 'Reggaetón', icon: '🔊', at: [[1995, ['PR']], [2004, [...LATIN, 'US', 'ES']], [2017, '*']] },
};
export const genreLabel = (state, id, y = yearNow(state)) => { const l = GENRES[id]?.label; return typeof l === 'function' ? l(cc(state), y) : (l ?? id); };
/** The genres you could fall for here and now (North Korea: only the songs of home). */
export function genresNow(state, y = yearNow(state)) {
  const c = cc(state);
  if (c === 'KP') return ['traditional', 'classical'];
  return Object.entries(GENRES).filter(([, g]) => opens(g.at)(c, y) && y < (g.until ?? 9999)).map(([id]) => id);
}

/**
 * Where music was forbidden. genres: '*' (all), 'western' (GENRES flagged western), or a list.
 * black: how people got hold of it anyway; risk: the yearly chance it costs you.
 */
export const BANS = [
  { id: 'nazi', where: (s) => cc(s) === 'DE' || (cc(s) === 'AT' && yearNow(s) >= 1938), from: 1933, until: 1945, genres: ['jazz', 'swing', 'blues'],
    // Approximation: owning jazz records was never itself outlawed; listening to foreign stations was, from September 1939.
    text: 'To the regime jazz is "Negermusik": banned from German radio in 1935 and pilloried at the Degenerate Music exhibition in Düsseldorf in 1938.',
    black: 'records bought before the ban, and the BBC under a blanket (a crime from September 1939)', risk: 0.06, trouble: 'The Gestapo came round after a neighbour heard the BBC through the wall. A night of questions and a warning.' },
  { id: 'zhdanov', where: (s) => SOVIET.includes(cc(s)), from: 1946, until: 1956, genres: ['jazz', 'swing', 'blues', 'rocknroll'],
    // Approximation: the campaign against jazz ran 1946–53 (the 1948 decree on music; bands broken up in 1949).
    text: 'After Zhdanov\'s decrees jazz is "the music of the fat", the bands are broken up and saxophones confiscated.',
    black: '"bones": jazz cut into old X-ray film, a skeleton\'s ribs on every record', risk: 0.06, trouble: 'The militia caught the man selling bones in the stairwell; your name was in his notebook. A summons and a lecture at the Komsomol.' },
  { id: 'sovietRock', where: (s) => SOVIET.includes(cc(s)), from: 1956, until: 1987, genres: ['rocknroll', 'rock', 'metal', 'punk', 'hiphop'],
    // Approximation: rock was tolerated unevenly: approved VIA bands, the Leningrad Rock Club from 1981, a Komsomol blacklist of Western bands in 1984.
    text: 'Western rock is not banned outright, but there is no buying it: no records in the shops, and the Komsomol keeps a list of bands to keep off the dance floor.',
    black: 'magnitizdat tapes copied tape to tape, and Western records from a fartsovshchik at three months\' wages', risk: 0.03, trouble: 'The druzhinniki confiscated your tapes at the dance and wrote to your institute.' },
  { id: 'ddr', where: (s) => eastGermany(s), from: 1965, until: 1990, genres: ['rock', 'punk', 'metal'],
    text: 'After the party\'s Eleventh Plenum in December 1965 the beat groups lost their licences; DJs must keep to the sixty–forty rule: sixty per cent music from the East.',
    black: 'West German radio and television, and records smuggled in by relatives from the West', risk: 0.03, trouble: 'The Stasi questioned you about the tapes and the bands you went to see.' },
  { id: 'normalisation', where: (s) => cc(s) === 'CZ' || cc(s) === 'SK', from: 1969, until: 1990, genres: ['rock', 'punk', 'metal'],
    text: 'In the normalisation years bands need a state licence; in 1976 the Plastic People of the Universe were put on trial.',
    black: 'tapes passed hand to hand, and secret gigs at a farmhouse wedding', risk: 0.04, trouble: 'The StB raided a "wedding" that was really a concert. You lost your place at college.' },
  { id: 'cultural', where: (s) => cc(s) === 'CN', from: 1966, until: 1977, genres: '*',
    text: 'In the Cultural Revolution there are eight model operas and revolutionary songs; everything else is "poisonous weeds".',
    black: 'an old record hidden under the floor, played very quietly', risk: 0.12, trouble: 'Red Guards found the records, smashed them in the courtyard and made you confess at a meeting.' },
  { id: 'taliban', where: (s) => cc(s) === 'AF', from: 1996, until: 2002, genres: '*',
    text: 'Under the Taliban music is forbidden: the religious police smash cassettes and string the tape from trees and checkpoints.',
    black: 'a cassette hidden in the wall, played at a wedding with the windows shut', risk: 0.15, trouble: 'The religious police found the cassette in the car. They pulled out the tape, beat you, and held you for days.' },
  { id: 'taliban2', where: (s) => cc(s) === 'AF', from: 2021, until: 9999, genres: '*',
    text: 'The Taliban are back, and music with them is forbidden again: instruments are burned in the street.',
    black: 'songs on a phone, deleted before the checkpoint', risk: 0.1, trouble: 'At a checkpoint they went through your phone and found the songs. You were beaten and the phone smashed.' },
  { id: 'iran', where: (s) => cc(s) === 'IR', from: 1979, until: 9999, genres: 'western',
    // Approximation: some licensed pop returned after 1997; women still may not sing solo before men.
    text: 'Since the revolution Western pop is banned, women may not sing solo before men, and satellite dishes are illegal.',
    black: 'smuggled tapes from the exiles in Los Angeles, later downloads past the filter', risk: 0.04, trouble: 'The basij stopped the car, found the tapes and fined your father.' },
  { id: 'saBeatles', where: (s) => cc(s) === 'ZA', from: 1966, until: 1972, genres: ['pop'],
    text: 'The SABC has banned the Beatles from the radio over John Lennon\'s "more popular than Jesus".',
    black: 'LM Radio, broadcasting pop from Lourenço Marques over the border', risk: 0, trouble: '' },
  { id: 'saCensor', where: (s) => cc(s) === 'ZA', from: 1980, until: 1991, genres: ['rock', 'punk', 'reggae'],
    // Approximation: individual songs and albums were banned by the Directorate of Publications, not whole genres.
    text: 'The censors have banned "Another Brick in the Wall" after black schoolchildren sang it in the boycotts, and protest songs disappear from the shops.',
    black: 'copies from friends abroad, and Radio Freedom from Lusaka', risk: 0.02, trouble: 'Security police searched the house and took the banned records. A caution, and your name on a file.' },
  { id: 'dprk', where: (s) => cc(s) === 'KP', from: 1948, until: 9999, genres: 'western',
    text: 'Foreign music is a crime here.', black: 'a USB stick smuggled over the Chinese border', risk: 0.1, trouble: 'A neighbourhood watch inspection found the USB stick. The family was sent to the countryside.' },
];
/** The ban on a genre here and now, if any. */
export function banOn(state, genre, y = yearNow(state)) {
  return BANS.find((b) => y >= b.from && y < b.until && b.where(state) && (b.genres === '*' || (b.genres === 'western' ? GENRES[genre]?.western : b.genres.includes(genre)))) ?? null;
}

/** How you bought music here and now: [label, icon, price today's $, line, vinyl?]. */
export function formatNow(state, y = yearNow(state)) {
  const c = cc(state);
  const west = WEST.includes(c) || c === 'JP';
  const lag = west ? 0 : 5; // Approximation: formats reached most other countries some years later.
  if (y < 1900) return { label: 'Sheet music', icon: '🎼', price: 40, line: 'Sheet music from the music shop, played at the parlour piano for whoever would sing.' };
  if (y < 1906 + lag) return { label: 'Cylinders and sheet music', icon: '🎼', price: 80, line: 'A few wax cylinders for the phonograph, and the latest song as sheet music for the piano.' };
  if (y < 1925 + lag) return { label: c === 'US' ? 'Victrola records' : 'Gramophone records', icon: '📀', price: 90, line: c === 'US' ? 'Shellac records for the Victrola in its mahogany cabinet (Victor\'s, from 1906): Caruso, a dance band, a comic song.' : 'Shellac records for the gramophone, wound by hand, a new steel needle every side.' };
  if (y < (c === 'US' ? 1949 : 1953) + lag) return { label: '78s', icon: '📀', price: 70, line: 'Ten-inch 78s, three minutes a side, brittle as biscuits.', vinyl: true };
  if (y < 1965 + lag) return { label: 'LPs and 45s', icon: '💿', price: 60, line: c === 'US' ? 'Seven-inch 45s (RCA\'s, from 1949) for the jukebox songs and a long-player (Columbia\'s, 1948) for the whole album.' : 'A seven-inch single, and an LP when you could afford one.', vinyl: true };
  if (y < 1983 + lag) return { label: 'Records and cassettes', icon: '💿', price: 60, line: y >= 1975 ? 'An LP, a couple of singles, and blank cassettes for taping the chart show off the radio.' : 'An LP with a gatefold sleeve, read cover to cover.', vinyl: true };
  if (y < 2001 + lag) return { label: 'CDs', icon: '💽', price: 70, line: y < 1990 + lag ? 'Your first compact discs (from 1982): "perfect sound forever", in a jewel case that cracked.' : 'CDs, at full price, for the two songs you wanted.' };
  if (y < 2009 + lag) return { label: 'CDs and downloads', icon: '🎧', price: 60, line: y >= 2003 ? 'Downloads at 99 cents a song, and the odd CD for the shelf.' : 'A CD or two, ripped to the computer the same night.' };
  return { label: 'Vinyl for the shelf', icon: '💿', price: 70, line: 'Records again: a new pressing of an old album on heavyweight vinyl, because streaming isn\'t owning.', vinyl: true };
}
/** Free and illegal: Napster (June 1999–July 2001), then Kazaa, LimeWire (shut 2010) and the Pirate Bay. */
export const piracyOpen = (state, y = yearNow(state)) => y >= 1999 && y <= 2012 && Boolean(state.homeGadgets?.owned?.internet);
export const piracyName = (y) => (y <= 2001 ? 'Napster' : y <= 2004 ? 'Kazaa' : 'LimeWire');
/** A streaming subscription. Spotify: Sweden, Britain and five others from October 2008, America from July 2011. */
export function streamingOpen(state, y = yearNow(state)) {
  const c = cc(state);
  if (!state.homeGadgets?.owned?.internet && !state.homeGadgets?.owned?.smartphone) return false;
  if (['SE', 'NO', 'FI', 'GB', 'FR', 'ES'].includes(c)) return y >= 2009;
  if (WEST.includes(c)) return y >= 2012;
  if (['AF', 'KP', 'IR', 'SY', 'CU'].includes(c)) return false;
  return y >= 2016; // Approximation: Spotify, Apple Music (2015) and others reached most countries 2013–21.
}
export const streamingName = (state, y = yearNow(state)) => (y < 2015 || WEST_EU.includes(cc(state)) ? 'Spotify' : cc(state) === 'CN' ? 'QQ Music' : cc(state) === 'KR' ? 'Melon' : 'a streaming service');

/**
 * The radio, the charts and the music television of their day. A line is shown once a life, in its
 * years: [id, from, until, countries, needs gadget | null, line].
 */
export const MEDIA = [
  ['victrola', 1906, 1925, ['US'], null, 'The Victrola is the thing to have in a parlour: no horn sticking out, just a cabinet that sings.'],
  ['kdka', 1920, 1926, ['US'], 'wireless', 'KDKA in Pittsburgh began regular broadcasting in November 1920; now there are stations everywhere, and dance bands live from hotel ballrooms.'],
  ['2lo', 1922, 1930, ['GB'], 'wireless', 'The BBC has been on the air since November 1922: the Savoy Orpheans from the Savoy Hotel, and you in the parlour with headphones.'],
  ['hitParade', 1935, 1959, ['US'], 'wireless', 'Your Hit Parade every Saturday night: the top songs of the week, counted down on the radio.'],
  ['luxembourg', 1951, 1992, ['GB', 'IE'], 'wireless', 'Radio Luxembourg on 208 metres, fading in and out after dark: the only place to hear the new records in a country where the BBC plays almost none.'],
  ['jukebox', 1946, 1975, ['US', 'GB', 'IE', 'AU', 'NZ', 'CA'], null, 'A Wurlitzer jukebox in the café: a coin in the slot, and the whole café listening to your choice.'],
  ['nmeChart', 1953, 1960, ['GB'], null, 'The NME has printed a hit parade since November 1952; you buy it to see who is number one.'],
  ['transistor', 1955, 1970, null, null, 'A transistor radio (the first, the Regency TR-1, came out in America in 1954): your music in your pocket, and away from your parents.'],
  ['bandstand', 1957, 1989, ['US'], 'television', 'American Bandstand after school: Philadelphia teenagers dancing to the hits, and you learning the steps from the screen.'],
  ['hot100', 1958, 1970, ['US'], null, 'Billboard has had its Hot 100 since August 1958; the DJ counts it down and the whole school argues about it.'],
  ['caroline', 1964, 1968, ['GB'], 'wireless', 'Radio Caroline, broadcasting pop from a ship off Felixstowe since Easter 1964. The government outlawed the pirates in August 1967, and the BBC started Radio 1 that September with Tony Blackburn.'],
  ['totp', 1964, 2006, ['GB', 'IE'], 'television', 'Top of the Pops on Thursday night (from January 1964): who is number one, and the whole family arguing about the band\'s hair.'],
  ['bonfires', 1966, 1967, ['US'], null, 'In the South, DJs are holding bonfires of Beatles records after "more popular than Jesus".'],
  ['vocJazz', 1955, 1990, [...SOVIET, 'PL', 'CZ', 'HU', 'RO', 'BG'], 'wireless', 'Willis Conover\'s jazz hour on the Voice of America, through the jamming: the most popular American in the Eastern bloc whom no one at home had heard of.'],
  ['countdown', 1974, 1988, ['AU'], 'television', 'Countdown on the ABC on a Sunday evening, and Molly Meldrum in his hat telling you what to buy.'],
  ['mtv', 1981, 1995, ['US'], 'television', 'MTV went on air in August 1981 with "Video Killed the Radio Star": music you watch, and a band\'s haircut matters as much as the song.'],
  ['mtvEurope', 1987, 1998, ['GB', 'IE', ...WEST_EU], 'television', 'MTV Europe on the cable or the satellite dish (from August 1987): pop videos all day in English.'],
  ['walkman', 1980, 1992, null, null, 'A Walkman (Sony\'s, July 1979): the whole world with a soundtrack, and you deaf to the bus.'],
  ['ipod', 2002, 2010, null, 'computer', '"A thousand songs in your pocket": the iPod (October 2001), white earphones, and the CD collection ripped one evening at a time.'],
  ['youtube', 2006, 2012, null, 'internet', 'YouTube (from 2005): every song ever recorded, if someone has uploaded it, and the comments underneath.'],
  ['tiktok', 2019, 9999, null, 'smartphone', 'Songs are hits now because of fifteen seconds on TikTok, and you know the dance before you know the band.'],
];

/**
 * Real shows and festivals: id: { name, years, cc, cities (regionIds that count as home), genres,
 * price (today's $), big (sells out at once), text, until?, gate?(state), door?, risk?, free? }.
 * Anywhere else in the same country is a journey; abroad is out of reach.
 * Live Aid (1985) lives in civic/Fundraising.js; Woodstock and the Isle of Wight 1970 also come to
 * hippies as scene moments (life/Subcultures.js), so they are hidden here for a hippie.
 */
const range = (a, b, skip = []) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((y) => !skip.includes(y));
export const SHOWS = {
  jennyLind: { name: 'Jenny Lind, "the Swedish Nightingale"', years: [1850, 1851, 1852], cc: 'US', cities: ['nyc', 'boston', 'philadelphia', 'dc', 'neworleans'], genres: ['opera', 'classical', 'parlour'], price: 120, big: true,
    text: 'P. T. Barnum brought her over and auctioned the first tickets; the crowd at Castle Garden heard a voice nobody forgot.' },
  handel: { name: 'The Handel Festival at the Crystal Palace', years: range(1862, 1926).filter((y) => (y - 1862) % 3 === 0 && y !== 1915 && y !== 1918), cc: 'GB', cities: ['london'], genres: ['classical', 'opera'], price: 40,
    // Approximation: held every third year or so 1857–1926 (1885 for the bicentenary); the war years are left out.
    text: 'Four thousand singers and an orchestra of five hundred under the glass roof: Messiah as loud as it has ever been sung.' },
  // Approximation: not every year before 1914.
  bayreuth: { name: 'The Bayreuth Festival', years: [1876, ...range(1882, 2030, [...range(1915, 1923), ...range(1945, 1950)])], cc: 'DE', cities: [], genres: ['opera'], price: 300, big: true,
    text: (s, y) => (y >= 1933 && y <= 1944 ? 'Wagner on the Green Hill, with the Führer in the box and uniforms in the stalls.' : 'Wagner on the Green Hill: hard wooden seats, five hours of Götterdämmerung, and a waiting list measured in years.') },
  proms: { name: 'The Proms', years: range(1895, 2030), cc: 'GB', cities: ['london'], genres: ['classical'], price: 15,
    text: (s, y) => `Standing in the arena at ${y < 1941 ? 'the Queen\'s Hall' : 'the Royal Albert Hall'} for ${y < 1941 ? 'a shilling' : 'a few pounds'}, a promenade concert${y < 1945 ? ' under Henry Wood' : ''}${y >= 1947 ? ', and on the Last Night everybody sang' : ''}.` },
  caruso: { name: 'Caruso at the Metropolitan Opera', years: range(1903, 1920), cc: 'US', cities: ['nyc'], genres: ['opera'], price: 90,
    text: 'Enrico Caruso at the Met: the voice everyone had on their Victrola, in the flesh.' },
  armstrong32: { name: 'Louis Armstrong at the London Palladium', years: [1932], cc: 'GB', cities: ['london'], genres: ['jazz'], price: 40,
    text: 'Louis Armstrong, live: half the audience walked out, and the other half had never heard anything like it.' },
  savoy: { name: 'A night at the Savoy Ballroom in Harlem', years: range(1926, 1958), cc: 'US', cities: ['nyc'], genres: ['jazz', 'swing'], price: 15,
    text: 'The Savoy: a block-long dance floor, two bandstands battling, and Black and white dancers on the same floor.' },
  goodman38: { name: 'Benny Goodman at Carnegie Hall', years: [1938], cc: 'US', cities: ['nyc'], genres: ['swing', 'jazz'], price: 60, big: true,
    text: 'January 1938: swing in Carnegie Hall, with Count Basie\'s men and Ellington\'s sitting in. The kids danced in the aisles.' },
  elvis56: { name: 'Elvis Presley on tour', years: [1956], cc: 'US', cities: ['jacksonvillefl', 'tampa', 'miami', 'sanantonio', 'houston', 'dallas', 'losangeles', 'lasvegas', 'sandiego'], genres: ['rocknroll', 'rnb', 'country'], price: 25, big: true,
    text: 'Elvis on tour: the girls screamed through every song, and the papers called his hips obscene.' },
  elvis57: { name: 'Elvis Presley in Canada', years: [1957], cc: 'CA', cities: ['toronto', 'ottawa', 'vancouver'], genres: ['rocknroll'], price: 25, big: true,
    text: 'Elvis in his gold lamé suit, on one of the only foreign tours he ever made.' },
  hamburg: { name: 'A Liverpool band on the Reeperbahn', years: [1960, 1961, 1962], cc: 'DE', cities: ['hamburg'], genres: ['rocknroll', 'pop'], price: 10,
    text: 'Scruffy lads from Liverpool, playing eight hours a night in a St. Pauli club. They called themselves the Beatles.' },
  beatlesUK: { name: 'The Beatles on tour', years: [1963, 1964, 1965], cc: 'GB', cities: ['london', 'manchester', 'birmingham', 'glasgow', 'edinburgh', 'cardiff', 'belfast'], genres: ['pop', 'rocknroll'], price: 25, big: true,
    text: 'Beatlemania: three thousand girls screaming so loudly that nobody, the band included, heard a note. The St John Ambulance carried out the fainters.' },
  beatlesUS64: { name: 'The Beatles\' first American tour', years: [1964], cc: 'US', cities: ['sf', 'lasvegas', 'seattle', 'losangeles', 'denver', 'nyc', 'philadelphia', 'chicago', 'detroit', 'boston', 'pittsburgh', 'neworleans', 'jacksonvillefl', 'dallas', 'dc'], genres: ['pop', 'rocknroll'], price: 45, big: true,
    text: (s) => (s.character.regionId === 'jacksonvillefl' ? 'The Beatles at the Gator Bowl: they had refused to play until the city agreed not to segregate the crowd.' : 'The Beatles in America: thirty minutes of screaming, jelly babies raining on the stage, and you hoarse for a week.') },
  shea65: { name: 'The Beatles\' 1965 tour (Shea Stadium)', years: [1965], cc: 'US', cities: ['nyc', 'atlanta', 'houston', 'chicago', 'minneapolis', 'portland', 'sandiego', 'losangeles', 'sf'], genres: ['pop', 'rocknroll'], price: 45, big: true,
    text: (s) => (s.character.regionId === 'nyc' ? 'Shea Stadium, August 1965: 55,000 fans, the band on a stage at second base, and the amplifiers lost in the screaming.' : 'The Beatles, tiny on a stage across a ball park, and fifty thousand screaming.') },
  budokan66: { name: 'The Beatles at the Budokan', years: [1966], cc: 'JP', cities: ['tokyo'], genres: ['pop', 'rocknroll'], price: 45, big: true,
    text: 'The Budokan, June 1966: thousands of police in the aisles, right-wingers protesting pop music in a martial-arts hall, and a crowd too disciplined to scream much.' },
  beatlesUS66: { name: 'The Beatles\' 1966 tour', years: [1966], cc: 'US', cities: ['chicago', 'detroit', 'dc', 'philadelphia', 'boston', 'nyc', 'seattle', 'losangeles', 'sf'], genres: ['pop', 'rock'], price: 45, big: true,
    text: (s) => (s.character.regionId === 'sf' ? 'Candlestick Park, 29 August 1966. Nobody told you it would be the last concert they ever played.' : 'The Beatles again, after "more popular than Jesus": pickets outside, the Ku Klux Klan in Memphis, and the songs drowned out as ever.') },
  monterey: { name: 'The Monterey International Pop Festival', years: [1967], cc: 'US', cities: ['sf'], genres: ['rock', 'soul', 'folk', 'blues'], price: 40,
    text: 'Monterey, June 1967: Janis Joplin, Otis Redding, Ravi Shankar, the Who smashing their gear and Hendrix setting his guitar on fire.' },
  woodstock: { name: 'Woodstock', years: [1969], cc: 'US', cities: ['nyc'], genres: ['rock', 'folk', 'soul', 'blues'], price: 155, gate: (s) => s.scene?.id !== 'hippie',
    text: 'Max Yasgur\'s farm, August 1969: half a million people, rain, mud, the fences down so it was free, and Hendrix playing the anthem on the Monday morning.' },
  altamont: { name: 'The free concert at Altamont', years: [1969], cc: 'US', cities: ['sf'], genres: ['rock'], price: 0, free: true, risk: [0.15, 'The Hells Angels were the "security", with pool cues. You saw a man stabbed near the stage; four people died that day.'],
    text: 'Altamont Speedway, December 1969: the Rolling Stones\' free show for three hundred thousand.' },
  iow: { name: 'The Isle of Wight Festival', years: [1968, 1969, 1970], cc: 'GB', cities: [], genres: ['rock', 'folk'], price: 55, gate: (s) => !(s.scene?.id === 'hippie' && yearNow(s) === 1970),
    text: (s, y) => (y === 1969 ? 'Bob Dylan came out of hiding for the Isle of Wight, and the Beatles were in the crowd.' : y === 1970 ? 'Six hundred thousand on the Isle of Wight: Hendrix, the Doors and the Who, and the fences torn down.' : 'The first Isle of Wight festival: Jefferson Airplane and T. Rex in a field.') },
  glastonbury: { name: (s, y) => (y === 1970 ? 'The Pilton Pop, Blues & Folk Festival' : y === 1971 ? 'Glastonbury Fayre' : 'Glastonbury'), years: [1970, 1971, 1979, ...range(1981, 2025, [1988, 1991, 1996, 2001, 2006, 2012, 2018, 2020, 2021])], cc: 'GB', cities: [], genres: ['rock', 'folk', 'pop', 'indie', 'electronic', 'reggae'],
    // Approximation: weekend prices of £1 (1970), £8 (1981), £38 (1990), £87 (2000), £185 (2010), £355 (2024) in today's dollars.
    price: (y) => (y === 1971 ? 0 : y < 1975 ? 22 : y < 1985 ? 40 : y < 1995 ? 110 : y < 2005 ? 190 : y < 2015 ? 340 : y < 2022 ? 390 : 460),
    big: (y) => y >= 1995,
    text: (s, y) => (y === 1970 ? 'Worthy Farm, the day after Hendrix died: a pound a ticket, free milk from Michael Eavis\'s cows, and fifteen hundred people.' : y === 1971 ? 'A free festival on Worthy Farm, and the first Pyramid Stage.' : y >= 2007 ? 'Glastonbury: photo registration, tickets gone in under an hour, and a city of tents for five days.' : 'Glastonbury: mud, the Pyramid Stage, and the fence you did or didn\'t climb.') },
  roskilde: { name: 'Roskilde Festival', years: range(1971, 2025, [2020, 2021]), cc: 'DK', cities: ['copenhagen'], genres: ['rock', 'pop', 'indie', 'electronic', 'hiphop', 'metal'], price: (y) => (y < 1990 ? 60 : 300), big: (y) => y >= 1995,
    text: (s, y) => (y === 2000 ? 'Roskilde 2000: during Pearl Jam\'s set nine young men were crushed in the crowd at the front. The festival was never quite the same.' : 'Roskilde: the orange tent, a week of camping, and the naked run.') },
  sunbury: { name: 'The Sunbury Pop Festival', years: [1972, 1973, 1974, 1975], cc: 'AU', cities: ['melbourne'], genres: ['rock'], price: 40,
    text: 'Sunbury on the Australia Day weekend: a paddock outside Melbourne, Billy Thorpe turned up to eleven.' },
  avandaro: { name: 'The Avándaro Rock Festival', years: [1971], cc: 'MX', cities: [], genres: ['rock'], price: 20,
    text: 'Avándaro, September 1971: two hundred thousand at Mexico\'s Woodstock. Afterwards the government all but banned rock concerts for years.' },
  // Approximation: the Shrine moved after the army burned Kalakuta in 1977; Fela died in 1997.
  fela: { name: 'Fela Kuti at the Afrika Shrine', years: range(1971, 1996, [1977, 1978]), cc: 'NG', cities: ['lagos'], genres: ['afrobeat', 'highlife'], price: 10,
    text: 'The Shrine in Lagos: Fela in his underpants on stage at two in the morning, the band locked into a groove for forty minutes, and the songs mocking the soldiers.' },
  wattstax: { name: 'Wattstax', years: [1972], cc: 'US', cities: ['losangeles'], genres: ['soul', 'rnb'], price: 7,
    text: 'The LA Coliseum, August 1972: Stax\'s concert for Watts, a dollar a ticket, and Isaac Hayes in his gold chains.' },
  ramones: { name: 'The Ramones at CBGB', years: [1974, 1975, 1976, 1977], cc: 'US', cities: ['nyc'], genres: ['punk', 'rock'], price: 15,
    text: 'CBGB on the Bowery: the worst toilets in New York, and four lads in leather playing twenty songs in twenty minutes.' },
  pistols76: { name: 'The Sex Pistols at the Lesser Free Trade Hall', years: [1976], cc: 'GB', cities: ['manchester'], genres: ['punk'], price: 10,
    text: 'June 1976: about forty people in the room for 50p. Half of them went home and formed bands.' },
  studio54: { name: 'Studio 54', years: [1977, 1978, 1979], cc: 'US', cities: ['nyc'], genres: ['disco'], price: 40, door: true,
    text: 'Studio 54: Steve Rubell picked you out of the crowd at the rope, and inside it was Bianca Jagger on a white horse and a man-in-the-moon with a cocaine spoon.' },
  discoDemolition: { name: 'Disco Demolition Night', years: [1979], cc: 'US', cities: ['chicago'], genres: ['rock'], price: 4, risk: [0.2, 'When the crate of disco records blew up, thousands stormed the field. The White Sox forfeited the second game and the police waded in.'],
    text: 'Comiskey Park, July 1979: 98 cents and a disco record to get in, and the records blown up in a crate in centre field.' },
  rockInRio: { name: 'Rock in Rio', years: [1985, 1991, 2001, 2011, 2013, 2015, 2017, 2019, 2022, 2024], cc: 'BR', cities: ['riodejaneiro'], genres: ['rock', 'metal', 'pop'], price: 120, big: true,
    text: (s, y) => (y === 1985 ? 'January 1985: Queen and Iron Maiden for a million and a half over ten days, as the dictatorship ended.' : 'Rock in Rio: the City of Rock, and a hundred thousand singing along.') },
  queenBudapest: { name: 'Queen at the Népstadion', years: [1986], cc: 'HU', cities: ['budapest'], genres: ['rock', 'pop'], price: 30, big: true,
    text: 'July 1986: Queen behind the Iron Curtain, eighty thousand in the stadium, and Freddie singing a Hungarian folk song off a crib sheet on his hand.' },
  mandela88: { name: 'The Nelson Mandela 70th Birthday Tribute', years: [1988], cc: 'GB', cities: ['london'], genres: ['pop', 'rock', 'soul', 'reggae'], price: 70, big: true,
    text: 'Wembley, June 1988: "Free Nelson Mandela" sung by seventy thousand, and broadcast to most of the world, though not to South Africa.' },
  springsteenBerlin: { name: 'Bruce Springsteen in East Berlin', years: [1988], cc: 'DE', cities: ['berlin'], genres: ['rock'], price: 15, gate: (s) => eastGermany(s),
    text: 'Weißensee, July 1988: three hundred thousand East Germans, and Springsteen saying he hoped one day all the barriers would be torn down. Sixteen months later they were.' },
  moscowPeace: { name: 'The Moscow Music Peace Festival', years: [1989], cc: 'RU', cities: ['moscow'], genres: ['rock', 'metal'], price: 15, big: true,
    text: 'Luzhniki, August 1989: Bon Jovi, Ozzy Osbourne and the Scorpions, and a stadium that had never been allowed to hear them.' },
  tushino: { name: 'Monsters of Rock at Tushino', years: [1991], cc: 'RU', cities: ['moscow'], genres: ['metal', 'rock'], price: 0, free: true, risk: [0.1, 'The soldiers on the field were hitting people with batons, and the crowd threw things back.'],
    text: 'Tushino airfield, a month after the coup: AC/DC and Metallica, free, for half a million.' },
  sziget: { name: 'Sziget', years: range(1993, 2025, [2020, 2021]), cc: 'HU', cities: ['budapest'], genres: ['rock', 'pop', 'electronic', 'indie'], price: (y) => (y < 2000 ? 40 : 330),
    text: 'A week on Óbuda Island in the Danube: the "Island of Freedom".' },
  knebworth96: { name: 'Oasis at Knebworth', years: [1996], cc: 'GB', cities: [], genres: ['indie', 'rock'], price: 60, big: true,
    text: 'Knebworth, August 1996: a quarter of a million over two nights, and about 2.5 million had applied for tickets.' },
  fujiRock: { name: 'Fuji Rock Festival', years: range(1997, 2025, [2020]), cc: 'JP', cities: (y) => (y === 1998 ? ['tokyo'] : []), genres: ['rock', 'indie', 'electronic', 'jpop'], price: 320,
    text: (s, y) => (y === 1997 ? 'The foot of Mount Fuji, July 1997: a typhoon hit the first Fuji Rock, the Red Hot Chili Peppers played in the storm, and the second day was cancelled.' : y === 1998 ? 'Fuji Rock on the Tokyo waterfront at Toyosu, the one year it came to the city.' : 'Fuji Rock in the ski resort at Naeba: mountains, rain gear, and the cleanest festival on earth.') },
  coachella: { name: 'Coachella', years: [1999, ...range(2001, 2025, [2020, 2021])], cc: 'US', cities: [], genres: ['indie', 'electronic', 'hiphop', 'rock', 'pop'], price: 500, big: (y) => y >= 2010,
    text: 'The polo fields at Indio: desert heat, flower crowns and the headliner you came for.' },
  lollapalooza: { name: 'Lollapalooza in Grant Park', years: range(2005, 2025, [2020]), cc: 'US', cities: ['chicago'], genres: ['indie', 'rock', 'hiphop', 'electronic'], price: 350, big: true,
    text: 'Lollapalooza in Grant Park, the Chicago skyline behind the stage.' },
  live8: { name: 'Live 8 in Hyde Park', years: [2005], cc: 'GB', cities: ['london'], genres: ['pop', 'rock'], price: 0, free: true, big: true,
    text: 'July 2005: free tickets by text-message ballot, Pink Floyd back together for the first time in twenty-four years, and "make poverty history".' },
  btsWembley: { name: 'BTS at Wembley', years: [2019], cc: 'GB', cities: ['london'], genres: ['kpop'], price: 150, big: true,
    text: 'June 2019: the first Korean act to headline Wembley, ARMY singing the Korean fan chants word-perfect, and a sea of purple lightsticks.' },
  btsRoseBowl: { name: 'BTS at the Rose Bowl', years: [2019], cc: 'US', cities: ['losangeles'], genres: ['kpop'], price: 150, big: true,
    text: 'Pasadena, May 2019: fans camped for days outside, the lightsticks synced to the music by the stadium.' },
  btsSeoul22: { name: 'BTS: Permission to Dance in Seoul', years: [2022], cc: 'KR', cities: ['seoul'], genres: ['kpop'], price: 120, big: true,
    text: 'March 2022: the first show at home in two and a half years, and under the pandemic rules no cheering allowed, so fifteen thousand people clapped.' },
  eras23: { name: 'Taylor Swift: The Eras Tour', years: [2023], cc: 'US', cities: ['phoenix', 'lasvegas', 'dallas', 'houston', 'atlanta', 'tampa', 'nashville', 'philadelphia', 'boston', 'nyc', 'chicago', 'detroit', 'pittsburgh', 'minneapolis', 'denver', 'seattle', 'sf', 'losangeles'], genres: ['pop', 'country'], price: 250, big: true,
    text: 'The Eras Tour: three and a half hours, friendship bracelets traded down the rows, and the presale that broke Ticketmaster in November 2022.' },
  eras24: { name: 'Taylor Swift: The Eras Tour', years: [2024], cc: 'GB', cities: ['edinburgh', 'cardiff', 'london'], genres: ['pop', 'country'], price: 250, big: true,
    text: 'The Eras Tour in Britain: friendship bracelets, the floor shaking, and ticket resales at a month\'s wages.' },
  erasVienna: { name: 'Taylor Swift: The Eras Tour (Vienna)', years: [2024], cc: 'AT', cities: ['vienna'], genres: ['pop'], price: 250, big: true, cancelled: 'The three Vienna shows were cancelled the day before, after the police uncovered a plot to attack the crowd. Fans sang her songs in the streets instead.',
    text: 'The Eras Tour in Vienna, in August 2024.' },
  oasis25: { name: 'Oasis Live \'25', years: [2025], cc: 'GB', cities: ['cardiff', 'manchester', 'london', 'edinburgh'], genres: ['indie', 'rock'], price: 200, big: true,
    text: 'The Gallaghers back together, sixteen years after the row in Paris: and "in-demand" dynamic pricing had pushed tickets from £150 to £355 while you waited in the online queue.' },
  oasis25ie: { name: 'Oasis Live \'25 at Croke Park', years: [2025], cc: 'IE', cities: ['dublin'], genres: ['indie', 'rock'], price: 200, big: true,
    text: 'Oasis at Croke Park: a whole generation of Irish forty-somethings singing "Don\'t Look Back in Anger".' },
};
const val = (v, state, y) => (typeof v === 'function' ? v(state, y) : v);
export const showName = (state, id, y = yearNow(state)) => val(SHOWS[id].name, state, y);
export const showText = (state, id, y = yearNow(state)) => val(SHOWS[id].text, state, y);
export const showPrice = (id, y) => { const p = SHOWS[id].price; return typeof p === 'function' ? p(y) : p; };
export const showBig = (id, y) => { const b = SHOWS[id].big; return typeof b === 'function' ? b(y) : Boolean(b); };
const showCities = (id, y) => { const c = SHOWS[id].cities; return typeof c === 'function' ? c(y) : c; };
/** The shows on here and now: [{ id, local }]. local: in your own city; otherwise a journey. */
export function showsNow(state, y = yearNow(state)) {
  const c = cc(state);
  return Object.entries(SHOWS).filter(([, s]) => s.cc === c && s.years.includes(y) && (!s.gate || s.gate(state)))
    .map(([id]) => ({ id, local: showCities(id, y).includes(state.character.regionId) }));
}
/** Touts in Britain and Ireland, scalpers in North America and Australia. */
export const toutWord = (state) => (['US', 'CA', 'AU', 'NZ'].includes(cc(state)) ? 'scalper' : 'tout');
