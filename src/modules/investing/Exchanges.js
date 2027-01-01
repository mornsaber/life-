/**
 * Stock exchanges by country and year, and what a small investor could do there: the
 * exchange's name in its day (and the years it was shut), the index people quoted, the
 * securities regulator, the way an ordinary saver got into shares, and the real booms and
 * crashes by date. Pure data and lookups: StockMarket.js, Brokerage.js and MarketHistory.js
 * read them.
 */
import { COUNTRIES } from '../world/Countries.js';
import { STOCK_INDEX } from '../world/CountryLaw.js';
import { yearNow, periodAssetName } from '../world/Eras.js';

/**
 * [from, until (exclusive) | null, name]. A row whose name is null is a closure (war,
 * revolution, a state economy). Before a country's first row there was no exchange.
 */
export const EXCHANGES = {
  US: [[1792, 1817, 'New York stock market (the Buttonwood brokers)'], [1817, 1863, 'New York Stock & Exchange Board'], [1863, 1914.58, 'New York Stock Exchange'], [1914.58, 1914.95, null], [1914.95, null, 'New York Stock Exchange']],
  GB: [[1801, 1914.58, 'London Stock Exchange'], [1914.58, 1915, null], [1915, null, 'London Stock Exchange']],
  IE: [[1799, 2018, 'Dublin Stock Exchange'], [2018, null, 'Euronext Dublin']],
  FR: [[1800, 2000, 'Paris Bourse'], [2000, null, 'Euronext Paris']],
  DE: [[1800, 1871, 'Frankfurt Börse'], [1871, 1945, 'Berlin Börse'], [1945, 1946, null], [1946, null, 'Frankfurt Stock Exchange']],
  IT: [[1808, 1997, 'Borsa di Milano'], [1997, null, 'Borsa Italiana (Milan)']],
  ES: [[1831, null, 'Bolsa de Madrid']],
  PT: [[1825, 2002, 'Lisbon Stock Exchange'], [2002, null, 'Euronext Lisbon']],
  NL: [[1800, 2000, 'Amsterdam Stock Exchange (the Beurs)'], [2000, null, 'Euronext Amsterdam']],
  BE: [[1801, 2000, 'Brussels Bourse'], [2000, null, 'Euronext Brussels']],
  CH: [[1850, 1995, 'Geneva and Zurich stock exchanges'], [1995, null, 'SIX Swiss Exchange']],
  AT: [[1771, 1938, 'Vienna Stock Exchange'], [1938, 1948, null], [1948, null, 'Vienna Stock Exchange']],
  SE: [[1863, null, 'Stockholm Stock Exchange']],
  DK: [[1808, null, 'Copenhagen Stock Exchange']],
  NO: [[1819, null, 'Oslo Børs']],
  GR: [[1876, null, 'Athens Stock Exchange']],
  // The St Petersburg Exchange closed with the revolution; the Moscow exchanges opened after the Soviet Union.
  RU: [[1830, 1917, 'St Petersburg Exchange'], [1917, 1992, null], [1992, 2011, 'MICEX and RTS (Moscow)'], [2011, null, 'Moscow Exchange']],
  PL: [[1817, 1939, 'Warsaw Exchange'], [1939, 1991, null], [1991, null, 'Warsaw Stock Exchange']],
  // Approximation: the Ukrainian Stock Exchange opened in 1992; PFTS became the main share market from 1997.
  UA: [[1992, 1997, 'Ukrainian Stock Exchange (Kyiv)'], [1997, null, 'PFTS Stock Exchange (Kyiv)']],
  HU: [[1864, 1948, 'Budapest Stock Exchange'], [1948, 1990, null], [1990, null, 'Budapest Stock Exchange']],
  CZ: [[1871, 1945, 'Prague Bourse'], [1945, 1993, null], [1993, null, 'Prague Stock Exchange']],
  TR: [[1866, 1929, 'Dersaadet Securities Exchange (Istanbul)'], [1929, 1986, 'Istanbul Securities and Foreign Exchange Bourse'], [1986, 2013, 'Istanbul Stock Exchange'], [2013, null, 'Borsa Istanbul']],
  // Nasser's nationalisations left the Cairo and Alexandria exchanges all but dead from 1961 to the 1990s.
  EG: [[1883, 1903, 'Alexandria Stock Exchange'], [1903, 1961, 'Cairo and Alexandria stock exchanges'], [1961, 1992, null], [1992, 2008, 'Cairo & Alexandria Stock Exchange'], [2008, null, 'Egyptian Exchange']],
  IL: [[1953, null, 'Tel Aviv Stock Exchange']],
  IR: [[1967, 1979, 'Tehran Stock Exchange'], [1979, 1989, null], [1989, null, 'Tehran Stock Exchange']],
  NG: [[1961, 1977, 'Lagos Stock Exchange'], [1977, 2021, 'Nigerian Stock Exchange'], [2021, null, 'Nigerian Exchange (NGX)']],
  KE: [[1954, 2011, 'Nairobi Stock Exchange'], [2011, null, 'Nairobi Securities Exchange']],
  GH: [[1990, null, 'Ghana Stock Exchange']],
  ZA: [[1887, null, 'Johannesburg Stock Exchange']],
  // The Native Share & Stock Brokers' Association of 1875 is the Bombay Stock Exchange; brokers met under banyan trees before.
  IN: [[1850, 1875, 'Bombay share market (brokers under the banyan trees)'], [1875, 1994, 'Bombay Stock Exchange'], [1994, null, 'Bombay Stock Exchange and the National Stock Exchange']],
  PK: [[1947, 2016, 'Karachi Stock Exchange'], [2016, null, 'Pakistan Stock Exchange']],
  BD: [[1954, 1964, 'East Pakistan Stock Exchange (Dacca)'], [1964, 1971, 'Dacca Stock Exchange'], [1971, 1976, null], [1976, 1982, 'Dacca Stock Exchange'], [1982, null, 'Dhaka Stock Exchange']],
  LK: [[1896, null, 'Colombo share market']],
  // Shanghai's share market from the Sharebrokers' Association (1891) to the Communist victory; the SSE reopened in December 1990.
  CN: [[1891, 1904, 'Shanghai Sharebrokers\' Association'], [1904, 1949, 'Shanghai Stock Exchange'], [1949, 1990.9, null], [1990.9, null, 'Shanghai and Shenzhen stock exchanges']],
  HK: [[1891, 1986, 'Hong Kong Stock Exchange'], [1986, null, 'Stock Exchange of Hong Kong']],
  TW: [[1962, null, 'Taiwan Stock Exchange']],
  // The Tokyo exchange closed in August 1945 and reopened on 16 May 1949 under the occupation's new rules.
  JP: [[1878, 1943, 'Tokyo Stock Exchange (Kabutochō)'], [1943, 1945.6, 'Japan Securities Exchange'], [1945.6, 1949, null], [1949, null, 'Tokyo Stock Exchange']],
  KR: [[1956, 2005, 'Korea Stock Exchange'], [2005, null, 'Korea Exchange']],
  VN: [[2000, null, 'Ho Chi Minh City Stock Exchange']],
  TH: [[1975, null, 'Stock Exchange of Thailand']],
  SG: [[1930, 1973, 'Singapore Stockbrokers\' Association exchange'], [1973, 1999, 'Stock Exchange of Singapore'], [1999, null, 'Singapore Exchange (SGX)']],
  MY: [[1960, null, 'Kuala Lumpur Stock Exchange']],
  ID: [[1912, 1942, 'Batavia Effectenbeurs'], [1942, 1977, null], [1977, 2007, 'Jakarta Stock Exchange'], [2007, null, 'Indonesia Stock Exchange']],
  PH: [[1927, 1992, 'Manila Stock Exchange'], [1992, null, 'Philippine Stock Exchange']],
  AU: [[1865, 1987, 'Melbourne and Sydney stock exchanges'], [1987, null, 'Australian Stock Exchange (ASX)']],
  NZ: [[1870, 2002, 'New Zealand Stock Exchange'], [2002, null, 'NZX']],
  CA: [[1832, 1861, 'Montreal brokers\' board'], [1861, 2002, 'Toronto and Montreal stock exchanges'], [2002, null, 'Toronto Stock Exchange (TSX)']],
  MX: [[1894, 1896, 'Bolsa Nacional (Mexico City)'], [1896, 1907, null], [1907, 1975, 'Bolsa de Valores de México'], [1975, null, 'Bolsa Mexicana de Valores']],
  BR: [[1845, 1890, 'Rio de Janeiro Stock Exchange'], [1890, 2008, 'Rio and São Paulo stock exchanges (Bovespa)'], [2008, 2017, 'BM&FBovespa (São Paulo)'], [2017, null, 'B3 (São Paulo)']],
  AR: [[1854, null, 'Bolsa de Comercio de Buenos Aires']],
  CL: [[1893, null, 'Bolsa de Comercio de Santiago']],
  CO: [[1929, 2001, 'Bolsa de Bogotá'], [2001, null, 'Bolsa de Valores de Colombia']],
  PE: [[1860, null, 'Bolsa de Valores de Lima']],
};

/** The exchange in a country in a year (null: none, or shut). An unknown country with a modern exchange gets it from 1990 (approximation). */
export function exchangeAt(cc = 'US', year) {
  const rows = EXCHANGES[cc];
  if (!rows) {
    const s = COUNTRIES[cc]?.stock ?? (STOCK_INDEX[cc] ? `${COUNTRIES[cc]?.name ?? cc} stock exchange` : null);
    if (!s || /^no stock/i.test(s) || year < 1990) return null;
    return { name: s.replace(/\s*\(.*\)$/, ''), from: 1990 };
  }
  const row = rows.find(([from, until]) => year >= from && (until == null || year < until));
  return row?.[2] ? { name: row[2], from: rows.find((r) => r[2])[0] } : null;
}
/** Whether a country has had an exchange by a year, open or shut. */
export const hadExchange = (cc, year) => Boolean(EXCHANGES[cc]?.some(([from, , n]) => n && from <= year)) || Boolean(exchangeAt(cc, year));

/** The second market for small and young firms, where there was one. */
export function juniorMarket(cc, y) {
  if (cc === 'US') return y >= 1971 ? 'NASDAQ' : y >= 1953 ? 'the American Stock Exchange' : y >= 1929 ? 'the New York Curb Exchange' : y >= 1911 ? 'the New York Curb Market' : y >= 1850 ? 'the curb brokers on Broad Street' : null;
  if (cc === 'GB') return y >= 1995 ? 'AIM' : y >= 1980 ? 'the Unlisted Securities Market' : null;
  if (cc === 'JP') return y >= 1999 ? 'Mothers' : y >= 1961 ? 'the Second Section' : null;
  if (cc === 'KR') return y >= 1996 ? 'KOSDAQ' : null;
  if (cc === 'CN') return y >= 2009 ? 'ChiNext' : null;
  if (cc === 'DE') return y >= 1997 && y < 2003 ? 'the Neuer Markt' : null;
  if (cc === 'CA') return y >= 1999 ? 'the TSX Venture Exchange' : y >= 1907 ? 'the Vancouver Stock Exchange' : null;
  return null;
}

/** The index people quoted, in its day: [from, name]. Approximation: France's and South Africa's early index dates are rounded. */
const INDEXES = {
  US: [[1896, 'Dow Jones Industrial Average'], [1957, 'S&P 500']],
  GB: [[1935, 'FT 30'], [1984, 'FTSE 100']],
  DE: [[1961, 'FAZ index'], [1988, 'DAX']],
  FR: [[1961, 'CAC general index'], [1987, 'CAC 40']],
  JP: [[1950, 'Nikkei average'], [1985, 'Nikkei 225']],
  KR: [[1983, 'KOSPI']],
  IN: [[1986, 'Sensex'], [1996, 'Sensex and Nifty 50']],
  AU: [[1980, 'All Ordinaries'], [2000, 'ASX 200']],
  CA: [[1977, 'TSE 300'], [2002, 'S&P/TSX Composite']],
  CN: [[1991, 'Shanghai Composite'], [2005, 'CSI 300']],
  BR: [[1968, 'Ibovespa']], MX: [[1978, 'IPC']], ES: [[1992, 'IBEX 35']], IT: [[1975, 'MIB index'], [2009, 'FTSE MIB']],
  HK: [[1969, 'Hang Seng']], ZA: [[1995, 'JSE All Share']], NL: [[1983, 'AEX']], SE: [[1986, 'OMXS30']],
};
/** The index name in a year (null when nobody had one yet). */
export function indexAt(cc = 'US', y) {
  const rows = INDEXES[cc];
  if (rows) return rows.filter(([from]) => y >= from).at(-1)?.[1] ?? null;
  const ex = exchangeAt(cc, y);
  return ex && y >= 1990 ? (STOCK_INDEX[cc] ?? null) : null;
}

/** The securities regulator: [from, name]. Before the first row nobody but the exchange's own committee policed shares. */
const REGULATORS = {
  US: [[1911, 'the state securities commissioner (the blue-sky laws)'], [1934, 'the SEC']],
  GB: [[1939, 'the Board of Trade'], [1985, 'the Securities and Investments Board'], [1997, 'the Financial Services Authority'], [2013, 'the Financial Conduct Authority']],
  JP: [[1948, 'the Securities and Exchange Commission (Japan)'], [1952, 'the Ministry of Finance'], [1992, 'the Securities and Exchange Surveillance Commission'], [2000, 'the Financial Services Agency']],
  DE: [[1995, 'the Federal Securities Supervisory Office (BAWe)'], [2002, 'BaFin']],
  FR: [[1968, 'the Commission des opérations de bourse'], [2003, 'the AMF']],
  IT: [[1974, 'CONSOB']], ES: [[1988, 'the CNMV']], NL: [[2002, 'the AFM']],
  IN: [[1992, 'SEBI']], PK: [[1999, 'the SECP']], BD: [[1993, 'the Securities and Exchange Commission (Bangladesh)']],
  CN: [[1992, 'the CSRC']], KR: [[1977, 'the Securities and Exchange Commission (Korea)'], [1999, 'the Financial Supervisory Service']],
  AU: [[1979, 'the National Companies and Securities Commission'], [1991, 'the ASC'], [1998, 'ASIC']],
  CA: [[1945, 'the Ontario Securities Commission']], BR: [[1976, 'the CVM']], MX: [[1946, 'the Comisión Nacional de Valores'], [1995, 'the CNBV']],
  ZA: [[1990, 'the Financial Services Board'], [2018, 'the FSCA']], KE: [[1989, 'the Capital Markets Authority']], NG: [[1979, 'the SEC (Nigeria)']],
  EG: [[1979, 'the Capital Market Authority'], [2009, 'the Financial Regulatory Authority']], TR: [[1982, 'the Capital Markets Board']],
  RU: [[1996, 'the Federal Commission for the Securities Market'], [2013, 'the Bank of Russia']], PL: [[1991, 'the Securities Commission'], [2006, 'the KNF']],
};
export function regulatorAt(cc = 'US', y) {
  return REGULATORS[cc]?.filter(([from]) => y >= from).at(-1)?.[1] ?? (y >= 1990 ? 'the financial regulator' : 'the exchange committee');
}

/**
 * How an ordinary saver got a spread of shares, by country and year: investment trusts
 * (Foreign & Colonial, 1868), America's mutual funds (1924) and Britain's unit trusts (1931),
 * the index fund (Vanguard, 1976), the ETF (Toronto's TIPs 1990, the SPDR 1993).
 * Approximation: outside the listed countries, funds from 1960 and trackers from 2000.
 */
const FUNDS = {
  US: [[1924, 'Mutual fund'], [1976, 'Index fund'], [1993, 'Index fund or ETF']],
  GB: [[1868, 'Investment trust'], [1931, 'Unit trust'], [1986, 'Index-tracking unit trust'] /* Approximation: the first UK trackers date from the mid-1980s */, [2000, 'Index tracker or ETF']],
  CA: [[1932, 'Mutual fund'], [1990, 'Index fund or ETF']],
  AU: [[1936, 'Unit trust'], [1990, 'Index fund'], [2001, 'Index fund or ETF']],
  IN: [[1964, 'Unit Trust of India scheme'], [1993, 'Mutual fund'], [2001, 'Index fund or ETF']],
  JP: [[1951, 'Investment trust (tōshin)'], [1995, 'Index fund or ETF']],
  DE: [[1949, 'Investmentfonds'], [2000, 'Index fund or ETF']],
  FR: [[1964, 'SICAV'], [2000, 'Index fund or ETF']],
  KR: [[1970, 'Investment trust'], [2002, 'Index fund or ETF']],
  CN: [[1998, 'Securities investment fund'], [2004, 'Index fund or ETF']],
  ZA: [[1965, 'Unit trust'], [2000, 'Index fund or ETF']],
};
export function fundAt(cc = 'US', y) {
  const rows = FUNDS[cc];
  if (rows) return rows.filter(([from]) => y >= from).at(-1)?.[1] ?? null;
  return y >= 2000 ? 'Index fund or ETF' : y >= 1960 ? 'Unit trust (a pooled fund)' : null;
}

/** How an ordinary saver bought shares, in a line: the broker, the bucket shop, margin, the online account, the app. */
export function investorRoute(cc = 'US', y) {
  const ex = exchangeAt(cc, y);
  if (!ex) return null;
  if (y >= 2015 && ['US', 'GB', 'IN', 'KR', 'BR', 'AU', 'CA'].includes(cc)) return `a trading app on your phone, commission-free or nearly${cc === 'US' && y >= 2019 ? ' (fees went to zero in 2019)' : ''}`;
  if (y >= 1997 && ['US', 'GB', 'KR', 'JP', 'CA', 'AU', 'DE', 'FR', 'SE', 'NL'].includes(cc)) return 'an online brokerage account';
  if (y >= 2005) return 'an online brokerage account';
  if (cc === 'US' && y >= 1975) return 'a discount broker by telephone (fixed commissions ended on May Day 1975)';
  if (cc === 'US' && y >= 1920 && y < 1934) return 'a broker who will lend you nine-tenths of the price: buying on margin';
  if (cc === 'US' && y >= 1880 && y < 1915) return 'a stockbroker, or a bucket shop that takes bets on the tape';
  if (y < 1900) return `a stockbroker on the ${ex.name}, for those with capital`;
  return `a stockbroker on the ${ex.name}`;
}

/**
 * The real booms, bubbles and crashes, by year. cc: the countries it hit ('*' everywhere with an
 * open exchange). move: the year's broad market return it forces where the exchange is open
 * (min for a crash, max for a boom), or null to tell the story only. bubble: a mania of that
 * sector runs from this year; pop: a running bubble bursts.
 */
export const MARKET_YEARS = [
  { year: 1825, cc: ['GB'], move: -0.25, pop: true, text: 'Panic of 1825: the South American mining bubble burst and more than sixty English country banks failed.' },
  { year: 1844, cc: ['GB'], bubble: 'tech', text: 'Railway Mania: Parliament is passing railway bills by the hundred, and every clerk is buying scrip.' },
  { year: 1847, cc: ['GB'], move: -0.3, pop: true, text: 'The Railway Mania collapsed: railway shares lost half their value and the Bank Charter Act was suspended.' },
  { year: 1857, cc: ['US', 'GB', 'DE', 'FR'], move: -0.2, pop: true, text: 'Panic of 1857: the Ohio Life Insurance and Trust Company failed and the panic ran from New York to Hamburg.' },
  { year: 1865, cc: ['IN'], move: -0.5, pop: true, text: 'The Bombay share mania ended with the American Civil War: cotton fell, and the Bank of Bombay\'s shares with it.' },
  { year: 1866, cc: ['GB'], move: -0.2, text: 'Black Friday: the discount house Overend, Gurney & Co. failed and the City panicked.' },
  { year: 1869, cc: ['US'], move: null, text: 'Black Friday: Jay Gould and Jim Fisk tried to corner gold, and the Gold Room on Wall Street went mad.' },
  { year: 1873, cc: ['US', 'DE', 'AT', 'GB', 'FR'], move: -0.25, pop: true, text: 'Panic of 1873: the Vienna Börse crashed in May, Jay Cooke & Company failed in September and the New York Stock Exchange shut for ten days.' },
  { year: 1882, cc: ['FR'], move: -0.3, pop: true, text: 'The Union Générale bank failed and the Paris Bourse crashed.' },
  { year: 1889, cc: ['BR'], bubble: 'finance', text: 'The Encilhamento: the new republic\'s easy credit has set off a frenzy of company flotations in Rio.' },
  { year: 1890, cc: ['GB', 'AR'], move: -0.15, text: 'The Baring crisis: Barings nearly failed over Argentine loans, and the Bank of England organised a rescue.' },
  { year: 1891, cc: ['BR'], move: -0.4, pop: true, text: 'The Encilhamento bubble burst: most of the new companies in Rio were worthless.' },
  { year: 1893, cc: ['US', 'AU'], move: -0.25, pop: true, text: 'Panic of 1893: railways and banks failed by the hundred in America, and Melbourne\'s land-boom banks closed their doors.' },
  { year: 1901, cc: ['US'], move: null, text: 'The Northern Pacific corner: a fight for control of a railway sent its shares to $1,000 and crashed the rest of the market for a day.' },
  { year: 1907, cc: ['US'], move: -0.3, pop: true, text: 'Panic of 1907: the Knickerbocker Trust failed and J. P. Morgan locked the bankers in his library until they agreed a rescue.' },
  { year: 1910, cc: ['CN'], move: -0.5, pop: true, text: 'The Shanghai rubber-share bubble burst: rubber plantation shares collapsed and native banks failed across the city.' },
  { year: 1914, cc: ['US', 'GB', 'FR', 'DE', 'CA', 'AU'], move: null, text: 'War: the stock exchanges closed at the end of July to stop a panic sale of everything.' },
  { year: 1920, cc: ['JP'], move: -0.4, pop: true, text: 'The postwar boom broke: the Tokyo market crashed in March and trading was halted.' },
  { year: 1923, cc: ['DE'], move: null, text: 'Hyperinflation: Germans are pouring worthless marks into shares, the one thing that keeps any value.' },
  { year: 1927, cc: ['JP'], move: -0.2, text: 'The Shōwa financial crisis: a run on the banks closed dozens of them.' },
  { year: 1927, cc: ['US'], bubble: 'tech', text: 'The bull market: radio and motor stocks are soaring, and shoeshine boys are giving stock tips.' },
  { year: 1929, cc: ['US', 'GB', 'CA', 'DE', 'FR'], move: -0.3, pop: true, text: 'The Wall Street Crash: Black Thursday on 24 October, then Black Tuesday on the 29th. Margin buyers were wiped out.' },
  { year: 1931, cc: ['DE', 'AT', 'GB'], move: -0.3, text: 'The banking crisis: Austria\'s Creditanstalt failed, the German exchanges shut for weeks and Britain left the gold standard.' },
  { year: 1932, cc: ['US'], move: -0.1, text: 'The bottom: the Dow is down nearly nine-tenths from its 1929 peak.' },
  { year: 1937, cc: ['US'], move: -0.3, text: 'The recession within the Depression: the market lost a third of its value.' },
  { year: 1962, cc: ['US'], move: null, text: 'The Kennedy Slide: the market fell hardest since 1929 on 28 May.' },
  { year: 1969, cc: ['AU'], bubble: 'energy', text: 'The Poseidon nickel boom: a mining share went from cents to over $280.' },
  { year: 1970, cc: ['AU'], move: -0.3, pop: true, text: 'The Poseidon bubble burst, and with it most of the mining shares bought on rumour.' },
  { year: 1974, cc: ['GB', 'US'], move: -0.35, text: 'The 1973–74 crash: oil, inflation and the secondary banking crisis took the market down by half or more.' },
  { year: 1986, cc: ['JP'], bubble: 'finance', text: 'The bubble economy: land and shares in Tokyo are rising every month, and the banks lend against both.' },
  { year: 1986, cc: ['GB'], move: null, text: 'Big Bang: on 27 October the London Stock Exchange ended fixed commissions and moved trading from the floor to screens.' },
  { year: 1987, cc: ['*'], move: null, pop: true, text: 'Black Monday, 19 October: markets fell around the world, the Dow lost 22% in a day, and Hong Kong shut for four days.' },
  { year: 1990, cc: ['JP'], move: -0.38, pop: true, text: 'The bubble burst: the Nikkei, which peaked at 38,915 on the last trading day of 1989, lost almost two-fifths of its value in 1990.' },
  { year: 1991, cc: ['IN'], bubble: 'finance', text: 'Reform and the Harshad Mehta boom: the Sensex is racing upward on bank money diverted into shares.' },
  { year: 1992, cc: ['IN'], move: -0.3, pop: true, text: 'The securities scam broke in April: the Sensex crashed when Harshad Mehta\'s use of bank receipts came out.' },
  { year: 1994, cc: ['MX'], move: -0.3, text: 'The Tequila crisis: the peso collapsed in December and the Bolsa with it.' },
  { year: 1997, cc: ['KR', 'ID', 'PH', 'TH', 'MY', 'HK', 'SG'], move: -0.4, pop: true, text: 'The Asian financial crisis: currencies and stock markets collapsed across the region and the IMF was called in.' },
  { year: 1998, cc: ['RU'], move: -0.6, text: 'The ruble crisis: Russia defaulted in August and the Moscow market lost most of its value.' },
  { year: 1998, cc: ['US', 'GB', 'DE', 'FR', 'KR', 'JP', 'CA', 'SE'], bubble: 'tech', text: 'The dot-com boom: any company with ".com" in its name can float, and day traders are quitting their jobs.' },
  { year: 2000, cc: ['US', 'GB', 'DE', 'FR', 'KR', 'JP', 'CA', 'SE', 'IN'], move: -0.15, pop: true, text: 'The dot-com bubble burst: NASDAQ peaked on 10 March 2000, then lost three-quarters of its value over two and a half years.' },
  { year: 2001, cc: ['AR', 'TR'], move: -0.3, text: 'The financial crisis: the currency broke, the banks froze deposits and the market crashed.' },
  { year: 2001, cc: ['US'], move: null, text: 'After 11 September the New York Stock Exchange stayed shut until the 17th, its longest closure since 1933.' },
  { year: 2006, cc: ['CN'], bubble: 'finance', text: 'The A-share boom: new trading accounts are being opened by the hundred thousand a day.' },
  { year: 2008, cc: ['*'], move: -0.35, pop: true, text: 'The financial crisis: Lehman Brothers failed on 15 September, and markets everywhere lost a third or more.' },
  { year: 2010, cc: ['US'], move: null, text: 'The Flash Crash, 6 May: the Dow dropped nearly 1,000 points in minutes and recovered within the hour.' },
  { year: 2014, cc: ['CN'], bubble: 'tech', text: 'The bull market of 2014–15: retail investors are borrowing to buy shares through new margin accounts.' },
  { year: 2015, cc: ['CN'], move: -0.3, pop: true, text: 'The Chinese stock bubble burst in June: a third of the market\'s value went in a month, despite the state\'s buying.' },
  { year: 2020, cc: ['*'], move: null, text: 'The pandemic crash: in March markets fell a third in weeks and circuit breakers halted trading, then they recovered by the summer.' },
  { year: 2021, cc: ['US'], move: null, text: 'The meme-stock squeeze: in January small traders on Reddit drove GameStop up more than tenfold against the hedge funds shorting it.' },
];
/** The dated market events for a country this year (only where its exchange is open). */
export function marketYear(cc, y) {
  if (!exchangeAt(cc, y)) return [];
  return MARKET_YEARS.filter((m) => m.year === y && (m.cc.includes('*') || m.cc.includes(cc)));
}

/** Securities laws that changed what a small investor could do, by year: [year, cc, line]. */
export const SECURITIES_LAWS = [
  [1911, 'US', 'Kansas passed the first blue-sky law: sellers of shares must register with the state.'],
  [1933, 'US', 'The Securities Act: new shares must now come with a prospectus registered in Washington.'],
  [1934, 'US', 'The Securities Exchange Act set up the SEC and gave the Federal Reserve power over margin lending.'],
  [1940, 'US', 'The Investment Company Act now regulates mutual funds.'],
  [1975, 'US', 'May Day: fixed brokerage commissions are abolished, and discount brokers open.'],
  [2002, 'US', 'The Sarbanes-Oxley Act: after Enron, chief executives must sign off their companies\' accounts.'],
  [2010, 'US', 'The Dodd-Frank Act reshaped banking and derivatives after the crash.'],
  [1939, 'GB', 'The Prevention of Fraud (Investments) Act: share pushers must now be licensed by the Board of Trade.'],
  [1986, 'GB', 'The Financial Services Act and Big Bang: commissions are negotiable and trading moves to screens.'],
  [2000, 'GB', 'The Financial Services and Markets Act: the FSA now polices the City.'],
  [1948, 'JP', 'The Securities and Exchange Law, modelled on America\'s, reorganised Japan\'s markets.'],
  [1992, 'IN', 'SEBI was given statutory powers to police India\'s markets after the securities scam.'],
  [1992, 'CN', 'The China Securities Regulatory Commission was set up to police the new exchanges.'],
  [2002, 'DE', 'BaFin now supervises Germany\'s banks, insurers and securities markets.'],
  [2003, 'FR', 'The Autorité des marchés financiers now polices the French markets.'],
];

/** An asset's name where and when you hold it: the broad-market holding is the period's own fund, quoting the period's index. */
export function assetNameHere(state, id, name) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  if (id !== 'index') return periodAssetName(state, id, name);
  const fund = fundAt(cc, y);
  if (!fund) return periodAssetName(state, id, name);
  const ix = indexAt(cc, y);
  return /Index/.test(fund) && ix ? `${ix} ${fund.toLowerCase()}` : fund;
}
