/**
 * More clubs and societies for community/FaithOfTheDay.js's CLUBS (data only, no imports, so the
 * club table can spread it in without an import cycle): the bowling league and the bowls club,
 * the reading circle, the games club, the Young Pioneers, and the lodges Black Americans built
 * when the white ones barred them.
 *
 * Fields as in CLUBS, plus:
 *   raceBar   { [country]: [group allowed, until] }: only that ancestry until the year the bar fell
 *             (the Elks' "white" clause to 1973; the American Bowling Congress's "Caucasian" clause
 *             to 1950, the Women's International Bowling Congress's to 1951).
 *   onlyFor   ancestries the club was for (Prince Hall Masonry, the Black Elks).
 *   fromHere / mixedHere  per-country founding year and the year it took the other sex.
 */
const SOVIET_BLOC = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'DD', 'AL', 'MN', 'CN', 'VN', 'KP', 'CU'];
/** Where Scouting and Guiding were banned: the Soviet Union (1922), Mussolini (1928), Hitler (1935), the bloc after 1945–49. */
export const SCOUTS_BANNED = {
  RU: [[1922, 1990]], UA: [[1922, 1990]], BY: [[1922, 1990]], GE: [[1922, 1990]], AM: [[1922, 1990]], AZ: [[1922, 1990]], KZ: [[1922, 1990]], UZ: [[1922, 1990]], KG: [[1922, 1990]], TJ: [[1922, 1990]], TM: [[1922, 1990]], MD: [[1940, 1990]],
  EE: [[1940, 1989]], LV: [[1940, 1989]], LT: [[1940, 1989]],
  IT: [[1928, 1944]], DE: [[1935, 1945]], AT: [[1938, 1945]], ES: [[1940, 1977]], PT: [[1940, 1974]],
  PL: [[1949, 1989]], CZ: [[1950, 1968], [1970, 1989]], SK: [[1950, 1968], [1970, 1989]], HU: [[1948, 1989]], RO: [[1948, 1990]], BG: [[1947, 1990]], AL: [[1946, 1991]], DD: [[1949, 1990]],
  CN: [[1949, 9999]], VN: [[1975, 9999]], KP: [[1948, 9999]], CU: [[1961, 9999]],
};

export const MORE_CLUBS = {
  // The American Bowling Congress (1895) and the Women's International Bowling Congress (1916):
  // whites only until 1950 and 1951. Tenpin came to Britain at Stamford Hill in 1960; five-pin
  // was Canada's own, from 1909.
  bowling: { name: 'Bowling league', icon: '🎳', from: 1895, countries: ['US', 'CA', 'GB', 'AU', 'JP'], fromHere: { CA: 1909, GB: 1960, AU: 1960, JP: 1961 }, gender: 'male', mixedFrom: 1916, mixedHere: { GB: 1960, AU: 1960, JP: 1961, CA: 1909 }, raceBar: { US: ['white', 1950] }, minAge: 12, dues: 90, perk: 'social', desc: 'A team, a night a week, a shirt with your name on it and a league table.' },
  // Lawn bowls: the Scottish Bowling Association (1892); women's associations from the 1920s–30s
  // (the English Women's Bowling Association, 1931). Approximation: one date for the old Empire.
  bowls: { name: 'Bowls club', icon: '⚪', from: 1850, countries: ['GB', 'IE', 'AU', 'NZ', 'ZA', 'CA'], gender: 'male', mixedFrom: 1931, minAge: 14, dues: 60, perk: 'social', desc: 'A green, white flannels, a clubhouse bar and matches on summer evenings.' },
  // The Chautauqua reading circles (1878) and the women's literary clubs; the Book-of-the-Month
  // Club (1926); the book group in a living room from the 1980s.
  bookClub: { name: 'Book club', icon: '📚', from: 1878, countries: null, banned: Object.fromEntries(SOVIET_BLOC.map((c) => [c, [[1930, 1989]]])), minAge: 16, dues: 25, perk: 'friends', desc: 'A book a month, an evening of talk about it, and wine or tea.' },
  // Wargaming clubs, then Dungeons & Dragons (1974) and Games Workshop (1975): role-playing and
  // tabletop clubs in a back room or at the school.
  games: { name: 'Games club (wargames and role-playing)', icon: '🎲', from: 1975, countries: ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'DE', 'FR', 'NL', 'BE', 'SE', 'NO', 'DK', 'FI', 'ES', 'IT', 'JP', 'KR', 'PL', 'CZ'], fromHere: { PL: 1990, CZ: 1990, KR: 1995 }, minAge: 10, dues: 40, perk: 'friends', desc: 'Dice, miniatures and a campaign that runs for years.' },
  // The Pioneers: the Party's children's organisation (the Soviet Union 1922–1991, and the bloc
  // after the war); nearly every child wore the red scarf.
  pioneers: { name: 'Young Pioneers', icon: '🧣', from: 1922, until: 1991, countries: SOVIET_BLOC, fromHere: { PL: 1948, CZ: 1949, SK: 1949, HU: 1946, RO: 1949, BG: 1944, DD: 1948, AL: 1944, MN: 1925, CN: 1949, VN: 1941, KP: 1946, CU: 1961, EE: 1940, LV: 1940, LT: 1940, MD: 1940 }, untilHere: { CN: 9999, VN: 9999, KP: 9999, CU: 9999 }, minAge: 9, maxAge: 14, dues: 1, perk: 'outdoors', desc: 'The red scarf, parades, summer camp and collecting scrap metal for the Five-Year Plan.' },
  // Prince Hall Freemasonry: African Lodge No. 459, chartered from London in 1784, when the white
  // lodges would not have Black men.
  princeHall: { name: 'Prince Hall lodge', icon: '📐', from: 1784, countries: ['US'], onlyFor: ['black', 'mixed'], gender: 'male', minAge: 21, dues: 120, perk: 'network', desc: 'The Black Masonic lodge: ritual, mutual aid and the community\'s leading men.' },
  // The Improved Benevolent and Protective Order of Elks of the World (1898), founded after the
  // Elks' white-only clause shut Black men out.
  blackElks: { name: 'Elks of the World (IBPOEW)', icon: '🦌', from: 1898, countries: ['US'], onlyFor: ['black', 'mixed'], gender: 'male', mixedFrom: 1902, minAge: 21, dues: 60, perk: 'social', desc: 'The Black Elks: a hall, scholarships and, in the 1950s, the civil rights fight.' },
};
