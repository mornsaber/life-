/**
 * The performing arts of their day and place: which screen industry a country had and how it
 * was run, the stage circuit a performer worked, and the sound and money of popular music.
 * Pure data and lookups (no state): career/performing/PerformingArts.js tells the stories.
 *
 *   Screen    Hollywood's studio system (to the Paramount decision, 1948), the British studios,
 *             Bombay (called Bollywood from the 1970s), the Lagos home-video trade (1992; called
 *             Nollywood from 2002), Cairo, the Mexican golden age, the Japanese majors, Shaw
 *             Brothers, the Soviet state studios, UFA and the Reich Film Chamber, DEFA, Cinecittà.
 *   Stage     vaudeville (America, to the early 1930s), the music hall and variety (Britain, to
 *             the 1960s), repertory and summer stock, Broadway and the West End.
 *   Music     what a working musician played, where, on what format — and how they were paid.
 */

/** Screen industries: [from, until|null, name, system]. system: studio | state | independent | video. */
const SCREEN = {
  US: [[1910, 1948, 'Hollywood', 'studio'], [1948, null, 'Hollywood', 'independent']],
  GB: [[1910, 1936, 'the British studios at Elstree and Ealing', 'studio'], [1936, 1975, 'the British studios at Pinewood, Elstree and Ealing', 'studio'], [1975, null, 'the British film industry', 'independent']],
  // Raja Harishchandra (1913); the talkie Alam Ara (1931); Bombay Talkies, Prabhat and New Theatres
  // ran studios with salaried stars in the 1930s–40s; independent producers and the star system after.
  // Approximation: "Bollywood" is dated to the 1970s; the press used it loosely before.
  IN: [[1913, 1950, 'the Bombay film studios', 'studio'], [1950, 1975, 'the Bombay film industry', 'independent'], [1975, null, 'Bollywood', 'independent']],
  // Living in Bondage (1992) began the Lagos home-video trade; the New York Times called it Nollywood in 2002.
  NG: [[1992, 2002, 'the Lagos home-video trade', 'video'], [2002, null, 'Nollywood', 'video']],
  EG: [[1935, 1963, 'the Cairo studios', 'studio'], [1963, 1971, 'the nationalised Cairo studios', 'state'], [1971, null, 'the Cairo film industry', 'independent']],
  MX: [[1931, 1960, 'the Mexican studios of the golden age', 'studio'], [1960, null, 'the Mexican film industry', 'independent']],
  // The five majors' 1953 agreement bound actors to their studio; it frayed through the 1960s.
  JP: [[1912, 1971, 'the Japanese studios (Nikkatsu, Shochiku, Toho)', 'studio'], [1971, null, 'the Japanese film industry', 'independent']],
  HK: [[1958, 1986, 'the Hong Kong studios (Shaw Brothers and Golden Harvest)', 'studio'], [1986, null, 'the Hong Kong film industry', 'independent']],
  CN: [[1913, 1949, 'the Shanghai studios', 'studio'], [1949, 1993, 'the state film studios', 'state'], [1993, null, 'the Chinese film industry', 'independent']],
  RU: [[1908, 1919, 'the Russian film studios', 'studio'], [1919, 1992, 'the Soviet state studios (Mosfilm, Lenfilm)', 'state'], [1992, null, 'the Russian film industry', 'independent']],
  DE: [[1917, 1933, 'UFA and the Berlin studios', 'studio'], [1933, 1945, 'the Reich Film Chamber\'s studios', 'state'], [1946, null, 'the German film industry', 'independent']],
  FR: [[1908, 1946, 'Pathé, Gaumont and the Paris studios', 'studio'], [1946, null, 'French cinema', 'independent']],
  IT: [[1937, 1975, 'Cinecittà', 'studio'], [1975, null, 'Italian cinema', 'independent']],
  KR: [[1955, 1998, 'Chungmuro', 'independent'], [1998, null, 'the Korean film industry', 'independent']],
  BR: [[1941, 1962, 'the Rio studios (Atlântida, Vera Cruz)', 'studio'], [1962, null, 'Brazilian cinema', 'independent']],
};

/** The screen industry here and now, or null before there was one. */
export function screenIndustry(cc, y) {
  const rows = SCREEN[cc];
  if (!rows) return y >= 1925 ? { name: 'the national film industry', system: 'independent' } : null;
  const r = rows.find(([from, until]) => y >= from && (until == null || y < until));
  return r ? { name: r[2], system: r[3] } : null;
}

/** When talking pictures arrived, by country (silent stars were voice-tested in these years). */
export const TALKIES = { US: [1927, 1930], GB: [1929, 1931], DE: [1929, 1931], FR: [1929, 1931], IN: [1931, 1934], JP: [1931, 1936], MX: [1931, 1933], RU: [1931, 1935], CN: [1931, 1935], IT: [1930, 1932], EG: [1932, 1935] };
export const talkiesNow = (cc, y) => Boolean(TALKIES[cc]) && y >= TALKIES[cc][0] && y <= TALKIES[cc][1];

/** The stage circuit a jobbing performer worked. */
export function stageCircuit(cc, y, black = false) {
  if (cc === 'US') {
    // The Theatre Owners Booking Association (TOBA) booked Black acts in the 1920s; the "Chitlin' Circuit" followed.
    if (black && y >= 1920 && y < 1932) return { name: 'the TOBA circuit', kind: 'vaudeville' };
    if (black && y >= 1932 && y < 1966) return { name: 'the Chitlin\' Circuit', kind: 'variety' };
    if (y < 1881) return { name: 'the variety saloons and minstrel halls', kind: 'variety' };
    if (y < 1932) return { name: 'the vaudeville circuit', kind: 'vaudeville' };
    if (y < 1970) return { name: 'summer stock and the road companies', kind: 'stock' };
    return { name: 'regional theatre and the road companies', kind: 'regional' };
  }
  if (['GB', 'IE', 'AU', 'NZ'].includes(cc)) {
    if (y < 1850) return { name: 'the penny gaffs and the saloon theatres', kind: 'variety' };
    if (y < 1907) return { name: 'the music halls', kind: 'musicHall' };
    if (y < 1960) return { name: cc === 'GB' ? 'the halls and weekly rep' : 'the variety theatres and rep', kind: 'rep' };
    return { name: 'repertory theatre', kind: 'rep' };
  }
  if (cc === 'NG' && y >= 1945 && y < 1990) return { name: 'the Yoruba travelling theatre', kind: 'travelling' };
  if (cc === 'IN' && y < 1940) return { name: 'the Parsi theatre companies', kind: 'travelling' };
  if (cc === 'FR' && y < 1960) return { name: 'the café-concerts and music halls', kind: 'musicHall' };
  if (cc === 'DE' && y < 1933) return { name: 'the cabarets and the Varieté', kind: 'musicHall' };
  return { name: 'the touring companies', kind: 'travelling' };
}

/** The big stage of the capital. */
export function bigStage(cc, y) {
  if (cc === 'US') return y >= 1900 ? 'Broadway' : 'the New York stage';
  if (cc === 'GB') return 'the West End';
  if (cc === 'FR') return 'the Paris stage';
  if (cc === 'DE') return 'the Berlin stage';
  if (cc === 'RU') return y >= 1922 && y < 1992 ? 'the Moscow Art Theatre' : 'the Moscow stage';
  return 'the capital\'s stage';
}

/** What a working musician played, and where, in this decade. */
export function musicScene(cc, y, black = false) {
  if (y < 1900) return { sound: 'music-hall songs and parlour ballads', venue: cc === 'US' ? 'a beer hall' : 'a music hall', format: 'sheet music' };
  if (y < 1920) return { sound: cc === 'US' ? 'ragtime and Tin Pan Alley songs' : 'music-hall songs', venue: cc === 'US' ? 'a vaudeville pit' : 'a music-hall pit', format: 'sheet music and 78s' };
  if (y < 1930) return { sound: 'jazz and dance-band numbers', venue: cc === 'US' ? 'a speakeasy' : 'a picture-house orchestra pit', format: '78s' };
  if (y < 1946) return { sound: 'swing and big-band numbers', venue: 'a ballroom', format: '78s and the wireless' };
  if (y < 1955) return { sound: cc === 'US' ? (black ? 'rhythm and blues' : 'crooners\' ballads') : 'dance-band numbers and skiffle', venue: cc === 'US' ? 'a nightclub' : 'a coffee bar', format: '78s and the jukebox' };
  if (y < 1964) return { sound: "rock'n'roll", venue: cc === 'GB' ? 'a coffee bar' : 'a sock hop', format: 'the 45 and the jukebox' };
  if (y < 1976) return { sound: cc === 'GB' ? 'beat music and rock' : cc === 'US' && black ? 'soul' : 'rock and folk', venue: 'a club', format: 'singles and LPs' };
  if (y < 1980) return { sound: 'punk, disco and new wave', venue: 'a club', format: 'singles, LPs and 8-tracks' };
  if (y < 1992) return { sound: cc === 'US' ? 'hip hop, metal and synth-pop' : 'synth-pop and indie', venue: 'a club', format: 'cassettes and, from 1983, CDs' };
  if (y < 2000) return { sound: cc === 'US' ? 'hip hop, grunge and R&B' : 'Britpop, rave and R&B', venue: 'a club', format: 'CDs' };
  if (y < 2008) return { sound: 'pop, R&B and indie rock', venue: 'a bar', format: 'CDs and downloads' };
  return { sound: 'pop, hip hop and electronic music', venue: 'a bar', format: 'streams' };
}

/** A year's streaming pay per million streams, in today's dollars (approximation: $3,000–5,000). */
export const PER_MILLION_STREAMS = 4000;
