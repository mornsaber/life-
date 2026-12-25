/**
 * Where a professional plays, by sport, country and year: the leagues (with their founding
 * years), whether the game there paid a living at all, the youth route in, and what the game
 * paid against an ordinary wage in its day. Data only; career/sport/ProCareers.js uses it.
 *
 * Each country's list is a run of [fromYear, patch] entries; the patches up to the current year
 * are merged. `status`: 'pro' (a living), 'semi' (match fees and a day job), 'amateur' (expenses
 * only), 'banned' (the sport itself outlawed). Keys starting with `w` are the women's game; a
 * woman with no `wStatus` yet has no paid game to play in.
 */
import { yearNow } from '../../world/Eras.js';

const WI = ['JM', 'TT', 'BB', 'GY'];
const EU = ['GB', 'IE', 'FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'DK', 'GR', 'AT', 'SE', 'FI', 'LU'];

export const CODES = {
  football: { label: 'football', us: 'soccer', icon: '⚽', soccer: ['US', 'CA', 'AU'] },
  baseball: { label: 'baseball', icon: '⚾' },
  cricket: { label: 'cricket', icon: '🏏' },
  boxing: { label: 'boxing', icon: '🥊' },
  athletics: { label: 'athletics', us: 'track and field', icon: '🏃', soccer: ['US'] },
  basketball: { label: 'basketball', icon: '🏀' },
  rugby: { label: 'rugby', icon: '🏉' },
};
export const codeLabel = (state, code) => {
  const c = CODES[code];
  if (!c) return code;
  return c.us && (c.soccer ?? []).includes(state.character.countryId ?? 'US') ? c.us : c.label;
};

/** Stage names: [youth, reserves, first team, star, veteran]. */
export const STAGES = {
  football: ['the youth team', 'the reserves', 'the first team', 'the club\'s star and captain', 'a veteran'],
  baseball: ['the amateur ranks', 'the minor leagues', 'the majors', 'an All-Star', 'a veteran'],
  cricket: ['the age-group sides', 'the Second XI', 'the first XI', 'a capped star', 'a senior pro'],
  boxing: ['the amateurs', 'a novice pro (four-rounders)', 'a ranked contender', 'a title fighter', 'a veteran journeyman'],
  athletics: ['the junior squad', 'the national circuit', 'the international circuit', 'a star of the circuit', 'a veteran'],
  basketball: ['the college game', 'the bench', 'the rotation', 'an All-Star', 'a veteran'],
  rugby: ['the colts', 'the A team', 'the first XV', 'the club captain', 'a veteran'],
};

// Approximation throughout: one league name stands for the country's top division, and the
// founding years are of the league (or of professionalism there), not of every club.
export const LEAGUES = {
  football: {
    GB: [[1885, { status: 'pro', top: 'professional football (legalised by the FA in 1885)', lower: 'the Southern League', youth: 'the club ground staff' }], [1888, { top: 'the Football League' }], [1892, { top: 'the First Division', lower: 'the Second Division' }],
      [1960, { youth: 'an apprenticeship' }], [1983, { youth: 'a YTS traineeship' }], [1992, { top: 'the Premier League', lower: 'the First Division' }], [1998, { youth: 'the club academy' }], [2004, { lower: 'the Championship' }],
      [1991, { wStatus: 'amateur', wTop: 'the Women\'s Premier League' }], [2011, { wStatus: 'semi', wTop: 'the Women\'s Super League' }], [2018, { wStatus: 'pro' }]],
    IE: [[1921, { status: 'semi', top: 'the League of Ireland' }]],
    US: [[1921, { status: 'pro', top: 'the American Soccer League' }], [1934, { status: 'semi', top: 'the American Soccer League' }], [1968, { status: 'pro', top: 'the North American Soccer League' }],
      [1985, { status: 'pro', top: 'the Major Indoor Soccer League' }], [1996, { status: 'pro', top: 'Major League Soccer', lower: 'the USL' }],
      [2001, { wStatus: 'pro', wTop: 'the WUSA' }], [2004, { wStatus: null }], [2009, { wStatus: 'pro', wTop: 'Women\'s Professional Soccer' }], [2012, { wStatus: null }], [2013, { wStatus: 'pro', wTop: 'the NWSL' }]],
    CA: [[1968, { status: 'pro', top: 'the North American Soccer League' }], [1985, { status: 'semi', top: 'the Canadian Soccer League' }], [1996, { status: 'pro', top: 'Major League Soccer' }]],
    DE: [[1903, { status: 'amateur', top: 'the regional leagues' }], [1949, { status: 'semi', top: 'the Oberliga (contract players on capped pay)' }], [1963, { status: 'pro', top: 'the Bundesliga' }], [1974, { lower: 'the 2. Bundesliga' }], [1990, { wStatus: 'semi', wTop: 'the Frauen-Bundesliga' }]],
    IT: [[1926, { status: 'pro', top: 'the Divisione Nazionale' }], [1929, { top: 'Serie A', lower: 'Serie B' }], [2022, { wStatus: 'pro', wTop: 'Serie A Femminile' }]],
    ES: [[1926, { status: 'pro', top: 'the regional championships' }], [1929, { top: 'La Liga', lower: 'the Segunda División' }], [2021, { wStatus: 'pro', wTop: 'Liga F' }]],
    FR: [[1932, { status: 'pro', top: 'the Division 1', lower: 'the Division 2' }], [2002, { top: 'Ligue 1', lower: 'Ligue 2' }]],
    NL: [[1898, { status: 'amateur', top: 'the national championship' }], [1954, { status: 'pro', top: 'the professional league' }], [1956, { top: 'the Eredivisie' }]],
    PT: [[1934, { status: 'pro', top: 'the Primeira Divisão' }]],
    BR: [[1933, { status: 'pro', top: 'the state championship' }], [1971, { top: 'the Campeonato Brasileiro' }]],
    AR: [[1931, { status: 'pro', top: 'the Primera División' }]],
    UY: [[1932, { status: 'pro', top: 'the Primera División' }]],
    MX: [[1943, { status: 'pro', top: 'the Liga Mayor' }], [1970, { top: 'the Primera División' }]],
    JP: [[1965, { status: 'semi', top: 'the Japan Soccer League (company teams)' }], [1993, { status: 'pro', top: 'the J.League' }], [2021, { wStatus: 'pro', wTop: 'the WE League' }]],
    KR: [[1983, { status: 'pro', top: 'the K League' }]],
    CN: [[1994, { status: 'pro', top: 'the Jia-A League' }], [2004, { top: 'the Chinese Super League' }]],
    AU: [[1977, { status: 'semi', top: 'the National Soccer League' }], [2005, { status: 'pro', top: 'the A-League' }]],
    TR: [[1951, { status: 'pro', top: 'the Istanbul professional league' }], [1959, { top: 'the national league' }]],
    RU: [[1936, { status: 'amateur', top: 'the Soviet Top League (players nominally on factory and army books)' }], [1992, { status: 'pro', top: 'the Russian Top Division' }]],
    // Approximation: everywhere else, a semi-professional national league, professional from the 1990s.
    '*': [[1930, { status: 'semi', top: 'the national league' }], [1995, { status: 'pro' }]],
  },
  baseball: {
    US: [[1869, { status: 'pro', top: 'the professional nines', lower: 'the independent leagues', youth: 'sandlot and town teams' }], [1871, { top: 'the National Association' }], [1876, { top: 'the National League' }], [1901, { top: 'the major leagues', lower: 'the minor leagues' }],
      [1925, { youth: 'American Legion ball and a tryout camp' }], [1965, { youth: 'high-school ball and the amateur draft' }], [1943, { wStatus: 'pro', wTop: 'the All-American Girls Professional Baseball League' }], [1955, { wStatus: null }]],
    CA: [[1877, { status: 'pro', top: 'the minor leagues' }], [1901, { top: 'the major leagues (via the minors)', lower: 'the minor leagues' }], [1943, { wStatus: 'pro', wTop: 'the All-American Girls Professional Baseball League' }], [1955, { wStatus: null }]],
    JP: [[1936, { status: 'pro', top: 'the Japanese Baseball League', youth: 'the Koshien high-school tournament' }], [1950, { top: 'Nippon Professional Baseball' }]],
    CU: [[1878, { status: 'pro', top: 'the Cuban League' }], [1962, { status: 'amateur', top: 'the Serie Nacional (professional sport abolished)' }]],
    MX: [[1925, { status: 'pro', top: 'the Mexican League' }]],
    VE: [[1945, { status: 'pro', top: 'the Venezuelan Professional Baseball League' }]],
    PR: [[1938, { status: 'pro', top: 'the Puerto Rico winter league' }]],
    DO: [[1951, { status: 'pro', top: 'the Dominican winter league' }]],
    PA: [[1946, { status: 'pro', top: 'the Panamanian Professional League' }], [1973, { status: 'semi' }]],
    NI: [[1956, { status: 'pro', top: 'the Nicaraguan Professional League' }]],
    KR: [[1982, { status: 'pro', top: 'the KBO League' }]],
    TW: [[1990, { status: 'pro', top: 'the Chinese Professional Baseball League' }]],
    '*': [[1920, { status: 'amateur', top: 'club baseball' }]],
  },
  cricket: {
    GB: [[1846, { status: 'pro', top: 'the All-England Eleven\'s tours', lower: 'club cricket', youth: 'the county ground staff' }], [1864, { top: 'county cricket', lower: 'the county Second XI' }], [1890, { top: 'the County Championship' }],
      [2003, { t20: 'the T20 Cup' }], [2014, { wStatus: 'pro', wTop: 'England central contracts' }]],
    AU: [[1892, { status: 'semi', top: 'the Sheffield Shield', lower: 'grade cricket' }], [1977, { status: 'pro' }], [2011, { t20: 'the Big Bash League' }], [2015, { wStatus: 'pro', wTop: 'the Women\'s Big Bash League' }]],
    ZA: [[1889, { status: 'semi', top: 'the Currie Cup' }], [1991, { status: 'pro' }], [2023, { t20: 'the SA20' }]],
    NZ: [[1906, { status: 'semi', top: 'the Plunket Shield' }], [1995, { status: 'pro' }]],
    IN: [[1934, { status: 'semi', top: 'the Ranji Trophy' }], [1995, { status: 'pro' }], [2008, { t20: 'the Indian Premier League' }], [2023, { wStatus: 'pro', wTop: 'the Women\'s Premier League' }]],
    PK: [[1953, { status: 'semi', top: 'the Quaid-e-Azam Trophy (on a department\'s or bank\'s books)' }], [2016, { t20: 'the Pakistan Super League' }]],
    ...Object.fromEntries(WI.map((c) => [c, [[1965, { status: 'semi', top: 'the Shell Shield' }], [2013, { t20: 'the Caribbean Premier League' }]]])),
    LK: [[1988, { status: 'semi', top: 'the Premier Trophy' }]],
    ZW: [[1993, { status: 'semi', top: 'the Logan Cup' }]],
    BD: [[2000, { status: 'semi', top: 'the National Cricket League' }]],
  },
  boxing: {
    // Prizefighting was illegal in Britain and most of America before the gloved Queensberry era, and fought all the same.
    GB: [[1800, { status: 'pro', top: 'the prize ring (bare-knuckle and illegal)', title: 'the championship of England' }], [1867, { top: 'the Queensberry rules circuit' }], [1891, { top: 'the National Sporting Club' }], [1909, { title: 'the British title (the Lonsdale Belt)' }], [1929, { top: 'the British Boxing Board of Control' }], [1998, { wStatus: 'pro' }]],
    US: [[1800, { status: 'pro', top: 'the prize ring (bare-knuckle and illegal)', title: 'the American championship' }], [1867, { top: 'the Queensberry rules circuit' }], [1920, { top: 'the state athletic commissions' }], [1969, { title: 'the North American (NABF) title' }], [1975, { wStatus: 'pro' }]],
    SE: [[1900, { status: 'pro', top: 'the professional circuit', title: 'the national title' }], [1970, { status: 'banned' }], [2007, { status: 'pro' }]],
    NO: [[1900, { status: 'pro', top: 'the professional circuit', title: 'the national title' }], [1981, { status: 'banned' }], [2016, { status: 'pro' }]],
    CU: [[1900, { status: 'pro', top: 'the professional circuit', title: 'the national title' }], [1962, { status: 'banned' }]],
    IS: [[1956, { status: 'banned' }], [2002, { status: 'pro', top: 'the professional circuit', title: 'the national title' }]],
    // Approximation: women licensed to box for pay from about 1996 in most places.
    '*': [[1867, { status: 'pro', top: 'the professional circuit', title: 'the national title' }], [1996, { wStatus: 'pro' }]],
  },
  athletics: {
    // Professional pedestrianism, then strict amateurism (the AAA from 1880) until the IAAF's trust funds of 1982.
    GB: [[1800, { status: 'pro', top: 'professional pedestrianism' }], [1870, { top: 'the professional sprint circuit (the Powderhall New Year Sprint)' }], [1914, { status: 'amateur', top: 'the amateur championships' }]],
    US: [[1800, { status: 'pro', top: 'professional pedestrianism' }], [1914, { status: 'amateur', top: 'the AAU championships' }]],
    AU: [[1878, { status: 'pro', top: 'the professional foot-racing circuit (the Stawell Gift)' }], [1914, { status: 'amateur', top: 'the amateur championships' }]],
    '*': [[1896, { status: 'amateur', top: 'the amateur championships' }]],
  },
  basketball: {
    US: [[1898, { status: 'pro', top: 'the National Basketball League' }], [1904, { status: 'semi', top: 'barnstorming professional teams' }], [1937, { status: 'pro', top: 'the National Basketball League' }], [1946, { top: 'the Basketball Association of America' }], [1949, { top: 'the NBA' }],
      [1978, { wStatus: 'pro', wTop: 'the Women\'s Professional Basketball League' }], [1982, { wStatus: null }], [1997, { wStatus: 'pro', wTop: 'the WNBA' }]],
    '*': [[1950, { status: 'semi', top: 'the national league' }], [1990, { status: 'pro' }]],
  },
  rugby: {
    // Union was amateur until August 1995; the money was in rugby league ("going north").
    GB: [[1895, { status: 'pro', top: 'the Northern Union (rugby league)' }], [1922, { top: 'the Rugby Football League' }], [1996, { top: 'the Premiership (union, now professional)' }]],
    AU: [[1908, { status: 'pro', top: 'the New South Wales Rugby League' }], [1998, { top: 'the NRL' }]],
    NZ: [[1908, { status: 'semi', top: 'provincial rugby league' }], [1996, { status: 'pro', top: 'Super Rugby' }]],
    FR: [[1934, { status: 'semi', top: 'the rugby league championship (treize)' }], [1996, { status: 'pro', top: 'the French Championship (union)' }]],
    ZA: [[1996, { status: 'pro', top: 'Super Rugby' }]],
    '*': [[1880, { status: 'amateur', top: 'club rugby' }], [1996, { status: 'pro', top: 'professional rugby' }]],
  },
};

/** The league you'd be in this year: merged patches for your country (or the default), or null. */
export function leagueHere(state, code, { year = yearNow(state), cc = state.character.countryId ?? 'US' } = {}) {
  const book = LEAGUES[code];
  if (!book) return null;
  const list = book[cc] ?? book['*'];
  if (!list) return null;
  const out = {};
  for (const [from, patch] of list) if (from <= year) Object.assign(out, patch);
  if (!out.status) return null;
  if (state.character.gender === 'female') return { ...out, status: out.wStatus ?? 'none', top: out.wTop ?? out.top, women: true };
  return out;
}

/**
 * What a first-team regular earned against the average wage of the day (approximation from
 * published wage histories: the English maximum wage, MLB's average salary, county pay).
 */
const RATIO = {
  football: [[1900, 1.6], [1960, 1.8], [1977, 3], [1991, 5], [1999, 15], [2009, 35], [9999, 60]],
  baseball: [[1900, 3], [1945, 4.5], [1975, 4], [1989, 15], [1999, 30], [9999, 60]],
  cricket: [[1962, 1.2], [1976, 1.4], [1999, 2], [9999, 3.5]],
  boxing: [[9999, 0.3]],
  athletics: [[1981, 0.6], [1997, 2], [9999, 3]],
  basketball: [[1945, 1.5], [1975, 4], [1989, 15], [1999, 40], [9999, 100]],
  rugby: [[1995, 1.5], [2009, 3], [9999, 5]],
};
/** Rich leagues and poor ones, once television money split them (football from 1992, baseball from 1976). */
const MARKET = {
  football: { from: 1992, GB: 1, ES: 0.7, IT: 0.7, DE: 0.7, FR: 0.6, NL: 0.3, PT: 0.3, TR: 0.3, BR: 0.25, AR: 0.2, MX: 0.25, US: 0.12, JP: 0.1, CN: 0.4, other: 0.1 },
  baseball: { from: 1976, US: 1, CA: 1, JP: 0.17, KR: 0.08, other: 0.05 },
  basketball: { from: 1980, US: 1, other: 0.05 },
  cricket: { from: 2008, IN: 1.5, GB: 1, AU: 1, other: 0.5 },
};
const STATUS_PAY = { pro: 1, semi: 0.25, amateur: 0.08, none: 0.15, banned: 0.05 };
/** The women's game paid a sliver of the men's (approximation). */
const WOMEN_PAY = { football: 0.04, basketball: 0.03, cricket: 0.3, athletics: 0.8, boxing: 0.1, baseball: 0.4, rugby: 0.1 };
const LEVEL_PAY = { minor: 0.2, pro: 0.7, rotation: 0.85, starter: 1.2, allStar: 3 };

export function payRatio(state, code, levelId, tier = 2) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const lg = leagueHere(state, code);
  const base = (RATIO[code] ?? RATIO.athletics).find(([until]) => y <= until)[1];
  const m = MARKET[code];
  const market = m && y >= m.from ? (m[cc] ?? m.other) : m ? Math.sqrt(m[cc] ?? m.other) : 1;
  let r = base * (LEVEL_PAY[levelId] ?? 0.7) * [0.3, 0.6, 1, 2][tier ?? 2] * market;
  // Minor leagues paid next to nothing whatever the majors paid.
  if (levelId === 'minor') r = Math.min(Math.max(r, 0.35), code === 'baseball' ? 0.4 : 2);
  r *= STATUS_PAY[lg?.status ?? 'none'] ?? 0.15;
  if (lg?.women) r *= WOMEN_PAY[code] ?? 0.1;
  // The maximum wage: no English footballer, however great, earned more than about twice a working man's wage before 1961.
  if (code === 'football' && cc === 'GB' && y < 1961) r = Math.min(r, 2);
  return r;
}

/** Contract law of the day. */
export function contractRules(state, code) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  if (code === 'football' && cc === 'GB') return y < 1963 ? 'retain' : y < 1978 ? 'reformed' : EU.includes(cc) && y >= 1996 ? 'bosman' : 'freedom';
  if (code === 'football' && EU.includes(cc)) return y >= 1996 ? 'bosman' : 'fees';
  if (['baseball', 'basketball'].includes(code) && ['US', 'CA'].includes(cc)) return y < (code === 'baseball' ? 1976 : 1988) ? 'reserve' : 'freeAgency';
  if (code === 'baseball' && cc === 'JP') return y < 1993 ? 'reserve' : 'freeAgency';
  return 'fees';
}
export const CONTRACT_LABEL = {
  retain: 'Retain-and-transfer: the club holds your registration even after your contract ends',
  reformed: 'Retain-and-transfer reformed after the Eastham case (1963)',
  freedom: 'Freedom of contract (1978), with a transfer fee set by tribunal',
  bosman: 'The Bosman ruling: out of contract, you move for nothing',
  fees: 'Transfers for a fee between clubs',
  reserve: 'The reserve clause: your club owns your rights for life',
  freeAgency: 'Free agency: out of contract, you sell yourself to the highest bidder',
};

/** When players had agents (approximation: the US from 1970, football and elsewhere from about 1980, Japan from 2000). */
export const agentsFrom = (state) => ({ US: 1970, CA: 1970, JP: 2000 }[state.character.countryId ?? 'US'] ?? 1980);
