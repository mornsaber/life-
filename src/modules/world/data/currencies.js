/**
 * Currencies before today's: each country's earlier money, oldest first, as
 * [until year, ISO code, symbol, name, units per one unit of today's currency, units per US dollar of the day (pre-1914 gold parity)].
 *
 * Before 1914 (or where no fixed rate links an old currency to today's), amounts are money of the day:
 * today's value deflated to that year's prices and converted at the period exchange rate.
 *
 * Changeover years are the ISO 4217 withdrawal dates (list three, via datasets/currency-codes);
 * rates are the official conversion rates (the euro's irrevocably fixed rates, and each
 * redenomination's own ratio). Amounts are today's value, shown in the old unit. Only the currencies
 * that a fixed rate links to today's are listed (no hyperinflations or splits): before them, the
 * earliest listed money is shown.
 */
/** Gold-standard parities before 1914: units of each currency to the US dollar (the pound $4.8665, the mark 4.198, the Latin Union franc 5.18…). */
const POUND = 1 / 4.8665;
export const CURRENCY_HISTORY = {
  // Today's currencies that were on gold before 1914 (money of the day, then today's value).
  GB: [[1914, 'GBP', '£', 'pound sterling', null, POUND]], RU: [[1917, 'RUB', 'rub. ', 'rouble', null, 1.94], [1961, 'SUR', 'rub. ', 'Soviet rouble', null, 0.7], [1992, 'SUR', 'rub. ', 'Soviet rouble', null, 0.7], [1998, 'RUR', 'rub. ', 'old rouble', 1000]], JP: [[1914, 'JPY', '¥', 'yen', null, 2.0]],
  IN: [[1914, 'INR', 'Rs ', 'rupee', null, 3.0]], SE: [[1914, 'SEK', 'kr ', 'krona', null, 3.73]], DK: [[1914, 'DKK', 'kr ', 'krone', null, 3.73]],
  NO: [[1914, 'NOK', 'kr ', 'krone', null, 3.73]], CH: [[1914, 'CHF', 'Fr. ', 'franc', null, 5.18]], CA: [[1914, 'CAD', 'C$', 'dollar', null, 1]],
  FR: [[1960, 'FRF', '₣', 'old franc', 655.957, 5.18], [2002, 'FRF', '₣', 'French franc', 6.55957]],
  DE: [[1924, 'DEM', 'ℳ', 'mark', 19.5583, 4.198], [1948, 'RM', 'ℛℳ', 'Reichsmark', 19.5583], [2002, 'DEM', 'DM ', 'Deutsche Mark', 1.95583]],
  IT: [[2002, 'ITL', '₤', 'lira', 1936.27, 5.18]],
  ES: [[1868, 'ESR', 'R ', 'real', null, 20.7], [2002, 'ESP', '₧', 'peseta', 166.386, 5.18]],
  NL: [[2002, 'NLG', 'ƒ', 'guilder', 2.20371, 2.48]],
  BE: [[2002, 'BEF', 'BEF ', 'Belgian franc', 40.3399, 5.18]],
  LU: [[2002, 'LUF', 'LUF ', 'Luxembourg franc', 40.3399, 5.18]],
  AT: [[1892, 'ATG', 'fl. ', 'gulden', null, 2.47], [1925, 'ATK', 'K ', 'krone', null, 4.93], [1938, 'ATS', 'S ', 'schilling', 13.7603], [1945, 'RM', 'ℛℳ', 'Reichsmark', 13.7603], [2002, 'ATS', 'S ', 'schilling', 13.7603]],
  PT: [[1911, 'PTR', 'Rs ', 'réis', null, 925], [1914, 'PTE', 'Esc ', 'escudo', null, 0.925], [2002, 'PTE', 'Esc ', 'escudo', 200.482]],
  IE: [[1928, 'GBP', '£', 'pound sterling', 0.787564, POUND], [2002, 'IEP', 'IR£', 'Irish pound', 0.787564]],
  FI: [[1963, 'FIM', 'mk ', 'old markka', 594.573, 5.18], [2002, 'FIM', 'mk ', 'markka', 5.94573]],
  GR: [[1953, 'GRD', '₯', 'old drachma', 340750, 5.18], [2002, 'GRD', '₯', 'drachma', 340.75]],
  CY: [[2008, 'CYP', 'C£', 'Cyprus pound', 0.585274, POUND]],
  MT: [[1972, 'MTP', 'M£', 'Maltese pound', 0.4293, POUND], [2008, 'MTL', 'Lm ', 'Maltese lira', 0.4293]],
  EE: [[1918, 'RUB', 'rub. ', 'rouble', null, 1.94], [1940, 'EEK', 'kr ', 'kroon', null, 3.73], [1992, 'SUR', 'rub. ', 'Soviet rouble', null, 0.7], [2011, 'EEK', 'kr ', 'kroon', 15.6466]],
  LV: [[1918, 'RUB', 'rub. ', 'rouble', null, 1.94], [1940, 'LVL', 'Ls ', 'lats', null, 5.18], [1993, 'SUR', 'rub. ', 'Soviet rouble', null, 0.7], [2014, 'LVL', 'Ls ', 'lats', 0.702804]],
  LT: [[1918, 'RUB', 'rub. ', 'rouble', null, 1.94], [1940, 'LTL', 'Lt ', 'litas', null, 10], [1993, 'SUR', 'rub. ', 'Soviet rouble', null, 0.7], [2015, 'LTL', 'Lt ', 'litas', 3.4528]],
  // The Soviet republics paid in Soviet roubles until their own money came, 1992–93.
  ...Object.fromEntries(['UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'TM', 'KG', 'TJ'].map((cc) => [cc, [[1918, 'RUB', 'rub. ', 'rouble', null, 1.94], [1992, 'SUR', 'rub. ', 'Soviet rouble', null, 0.7]]])),
  // Yugoslavia's dinar, until its republics left (Slovenia's tolar until the euro, Croatia's kuna until 2023).
  SI: [[1991, 'YUN', 'din. ', 'Yugoslav dinar', null, 15], [2007, 'SIT', 'SIT ', 'tolar', 239.64]],
  HR: [[1991, 'YUN', 'din. ', 'Yugoslav dinar', null, 15], [2023, 'HRK', 'kn ', 'kuna', 7.5345]],
  ...Object.fromEntries(['BA', 'MK', 'RS', 'ME'].map((cc) => [cc, [[1992, 'YUN', 'din. ', 'Yugoslav dinar', null, 15]]])),
  MX: [[1993, 'MXP', '$', 'old peso', 1000, 2.0]],
  TR: [[1923, 'TRO', 'LT ', 'Ottoman lira', null, 0.227], [2005, 'TRL', 'TL ', 'old lira', 1000000]],
  PL: [[1995, 'PLZ', 'zł ', 'old złoty', 10000]],
  RO: [[2005, 'ROL', 'lei ', 'old leu', 10000]],
  IL: [[1980, 'ILP', 'I£', 'Israeli pound', 10000], [1985, 'ILR', 'IS ', 'old shekel', 1000]],
  GH: [[2007, 'GHC', '₵', 'old cedi', 10000]],
  AF: [[2002, 'AFA', 'Af ', 'old afghani', 1000]],
  KR: [[1962, 'KRH', '₩', 'hwan', 10]],
  ZA: [[1961, 'ZAP', '£', 'South African pound', 0.5, POUND]],
  AU: [[1966, 'AUP', '£', 'Australian pound', 0.5, POUND]],
  NZ: [[1967, 'NZP', '£', 'New Zealand pound', 0.5, POUND]],
  JM: [[1969, 'JMP', '£', 'Jamaican pound', 0.5, POUND]],
  NG: [[1973, 'NGP', '£', 'Nigerian pound', 0.5, POUND]],
  GM: [[1971, 'GMP', '£', 'Gambian pound', 0.2, POUND]],
  MW: [[1971, 'MWP', '£', 'Malawian pound', 0.5, POUND]],
  SK: [[1993, 'CSK', 'Kčs ', 'Czechoslovak koruna', 30.126], [2009, 'SKK', 'Sk ', 'Slovak koruna', 30.126]],
  ME: [[2002, 'DEM', 'DM ', 'Deutsche Mark', 1.95583]],
  XK: [[2002, 'DEM', 'DM ', 'Deutsche Mark', 1.95583]],
};

/**
 * Money of the day after 1914, where the old fixed rates (and then the market) are known: [from
 * year, units per US dollar]. Amounts are shown as today's US-dollar value deflated to the year's
 * American prices and converted at the rate, the way the pre-1914 parities work.
 *
 * Sterling: $4.86 to the pound on gold, off it in the war and again from 1931; $4.03 fixed in 1940,
 * devalued to $2.80 in 1949 and $2.40 in 1967; floating from 1972. Floating-era figures are rough
 * annual averages (approximate, to within a few per cent).
 */
const perPound = (usd) => 1 / usd;
export const PERIOD_FX = {
  GB: [
    [1914, perPound(4.76)], [1920, perPound(3.8)], [1922, perPound(4.43)], [1925, perPound(4.86)], [1931, perPound(4.5)], [1932, perPound(3.8)], [1934, perPound(4.95)],
    [1939, perPound(4.43)], [1940, perPound(4.03)], [1943, perPound(3.7)], [1946, perPound(3.3)], [1948, perPound(3.0)], [1950, perPound(2.8)], [1968, perPound(2.4)], [1972, perPound(2.5)], [1974, perPound(2.3)],
    [1976, perPound(1.8)], [1978, perPound(1.9)], [1980, perPound(2.3)], [1982, perPound(1.75)], [1984, perPound(1.34)], [1986, perPound(1.47)],
    [1988, perPound(1.78)], [1993, perPound(1.5)], [1997, perPound(1.64)], [2001, perPound(1.44)], [2003, perPound(1.63)], [2005, perPound(1.82)],
    [2008, perPound(1.85)], [2009, perPound(1.57)], [2016, perPound(1.36)], [2017, perPound(1.29)], [2021, perPound(1.38)], [2022, perPound(1.24)],
  ],
};
/*
 * Beyond Britain: units of the money then in use per US dollar, from 1914 (or where a rate can be
 * named). Fixed parities are the official ones (the franc Poincaré, the 1936 devaluations, Bretton
 * Woods from 1949: ¥360, DM 4.20 then 4.00, 625 lire, 350 then 420 old francs, ₹4.76, kr 5.17);
 * wartime and floating-era figures are rough annual averages (approximate, to within several per
 * cent). Where no sensible rate exists (the German hyperinflation, the Soviet rouble), the years are
 * left out and amounts stay in today's value. The dollar's own devaluation of 1934 is left out for
 * the gold-bloc currencies (it moved their dollar rates, not their wages and prices at home): each
 * keeps its old parity until its own devaluation of 1936. Big devaluations that corrected years
 * of inflation at home (sterling's of 1949, the rupee's of 1966, the rand's slides) are spread over
 * the years before, so a wage doesn't jump half again overnight; genuine inflations (France after
 * both wars, Italy 1945-47, Japan 1946-48, Germany 1919-23) stay as abrupt as they were.
 * (Eras.periodCurrency scales each country's series to meet today's money, which is reckoned at
 * purchasing power, not market rates.)
 */
const EUR = [[2002, 1.06], [2003, 0.88], [2004, 0.8], [2007, 0.73], [2008, 0.68], [2009, 0.72], [2010, 0.75], [2011, 0.72], [2012, 0.78], [2013, 0.75], [2015, 0.9], [2018, 0.85], [2019, 0.89], [2020, 0.88], [2021, 0.85], [2022, 0.95], [2023, 0.92]];
const euro = (y) => [[y, EUR.filter(([from]) => from <= y).at(-1)?.[1] ?? EUR[0][1]], ...EUR.filter(([from]) => from > y)];
/** A pound tied to sterling at a ratio: [from, ratio] steps over the sterling rows. */
const tiedToSterling = (until, ratio = () => 1) => PERIOD_FX.GB.filter(([y]) => y < until).map(([y, r]) => [y, r * ratio(y)]);
Object.assign(PERIOD_FX, {
  DE: [[1914, 4.2], [1915, 5], [1917, 6], [1918, 7], [1919, 30], [1920, 60], [1921, 100], [1922, 2000], [1923, 4.2e12], [1924, 4.2], [1948, 3.33], [1949, 4.2], [1961, 4.0], [1969, 3.66], [1972, 3.2], [1974, 2.6], [1977, 2.3], [1979, 1.83], [1982, 2.43], [1984, 2.85], [1986, 2.17], [1988, 1.76], [1990, 1.62], [1993, 1.65], [1995, 1.43], [1997, 1.73], [2000, 2.12], ...euro(2002)],
  FR: [[1914, 5.5], [1919, 9], [1920, 14], [1922, 12], [1924, 19], [1926, 31], [1928, 25.5], [1936, 34], [1938, 45], [1940, 50], [1946, 119], [1948, 214], [1949, 280], [1950, 350], [1957, 420], [1958, 494],
    [1960, 4.94], [1969, 5.55], [1972, 5.0], [1974, 4.6], [1977, 4.9], [1979, 4.25], [1981, 5.4], [1982, 6.6], [1984, 8.7], [1986, 6.9], [1988, 5.95], [1990, 5.45], [1992, 5.3], [1995, 5.0], [1997, 5.85], [2000, 7.1], ...euro(2002)],
  IT: [[1914, 5.5], [1919, 13], [1920, 20], [1926, 25], [1927, 19], [1936, 24], [1939, 28], [1945, 100], [1946, 225], [1947, 575], [1949, 625], [1972, 583], [1974, 650], [1976, 832], [1980, 856], [1981, 1137], [1983, 1518], [1985, 1909], [1986, 1491], [1988, 1302], [1990, 1198], [1992, 1232], [1993, 1573], [1995, 1629], [1997, 1703], [2000, 2100], ...euro(2002)],
  NL: [[1914, 2.48], [1936, 2.95], [1945, 2.65], [1947, 3.0], [1949, 3.4], [1950, 3.8], [1961, 3.62], [1971, 3.5], [1973, 2.8], [1975, 2.53], [1978, 2.16], [1980, 1.99], [1982, 2.67], [1984, 3.21], [1986, 2.45], [1988, 1.98], [1990, 1.82], [1992, 1.76], [1995, 1.61], [1997, 1.95], [2000, 2.39], ...euro(2002)],
  CH: [[1914, 5.18], [1936, 6.0], [1949, 4.3], [1971, 4.0], [1973, 3.2], [1975, 2.58], [1977, 2.4], [1978, 1.79], [1980, 1.68], [1982, 2.03], [1984, 2.35], [1986, 1.8], [1988, 1.46], [1990, 1.39], [1995, 1.18], [1997, 1.45], [2000, 1.69], [2002, 1.56], [2003, 1.35], [2004, 1.24], [2008, 1.08], [2010, 1.04], [2011, 0.89], [2013, 0.93], [2015, 0.96], [2020, 0.94], [2023, 0.9]],
  JP: [[1914, 2.0], [1932, 2.8], [1933, 3.4], [1938, 3.6], [1941, 4.3], [1946, 15], [1947, 50], [1948, 270], [1949, 360], [1971, 308], [1973, 272], [1975, 297], [1977, 268], [1978, 210], [1980, 227], [1982, 249], [1985, 239], [1986, 168], [1987, 145], [1988, 128], [1990, 145], [1992, 127], [1993, 111], [1995, 94], [1997, 121], [1999, 114], [2000, 108], [2002, 125], [2003, 116], [2004, 108], [2009, 94], [2010, 88], [2011, 80], [2013, 98], [2014, 106], [2015, 121], [2016, 109], [2020, 107], [2021, 110], [2022, 131], [2023, 141], [2024, 151]],
  CA: [[1914, 1.0], [1931, 1.15], [1934, 1.0], [1939, 1.1], [1946, 1.0], [1949, 1.1], [1950, 1.05], [1952, 0.97], [1961, 1.03], [1962, 1.08], [1970, 1.04], [1972, 0.99], [1977, 1.06], [1978, 1.14], [1979, 1.17], [1982, 1.23], [1984, 1.3], [1985, 1.37], [1988, 1.23], [1990, 1.17], [1992, 1.21], [1993, 1.29], [1994, 1.37], [1998, 1.48], [2002, 1.57], [2003, 1.4], [2004, 1.3], [2005, 1.21], [2006, 1.13], [2007, 1.07], [2009, 1.14], [2010, 1.03], [2011, 0.99], [2013, 1.03], [2014, 1.1], [2015, 1.28], [2016, 1.33], [2017, 1.3], [2019, 1.33], [2021, 1.25], [2022, 1.3], [2023, 1.35], [2024, 1.37]],
  BE: [[1914, 5.18], [1919, 8], [1920, 14], [1924, 20], [1926, 35], [1935, 45], [1946, 43.8], [1949, 50], [1971, 48], [1973, 39], [1975, 37], [1978, 31.5], [1980, 29.2], [1981, 37], [1982, 45.7], [1984, 57.8], [1986, 44.7], [1988, 36.8], [1990, 33.4], [1993, 34.6], [1995, 29.5], [1997, 35.8], [2000, 44.9], ...euro(2002)],
  ES: [[1914, 5.2], [1920, 6.4], [1925, 7.0], [1930, 9.5], [1932, 12], [1940, 11], [1943, 16], [1946, 21], [1948, 27], [1950, 33], [1953, 39], [1957, 42], [1959, 52], [1960, 60], [1967, 70], [1972, 64], [1975, 57], [1978, 76], [1980, 72], [1981, 92], [1982, 110], [1983, 135], [1984, 160], [1986, 140], [1988, 116], [1990, 102], [1993, 128], [1995, 124], [1997, 146], [2000, 180], ...euro(2002)],
  // The Australian, New Zealand and South African pounds followed sterling (Australia's at £A1.25 to £1 from 1931, New Zealand's 1933-48); then their dollars and the rand.
  AU: [...tiedToSterling(1966, (y) => (y >= 1931 ? 1.25 : 1)), [1966, 0.893], [1972, 0.84], [1974, 0.7], [1975, 0.76], [1977, 0.9], [1980, 0.88], [1982, 0.99], [1983, 1.11], [1985, 1.43], [1988, 1.28], [1992, 1.36], [1993, 1.47], [1995, 1.35], [1998, 1.59], [2000, 1.72], [2001, 1.93], [2003, 1.54], [2004, 1.36], [2007, 1.2], [2009, 1.28], [2010, 1.09], [2011, 0.97], [2013, 1.04], [2014, 1.11], [2015, 1.33], [2017, 1.3], [2019, 1.44], [2021, 1.33], [2022, 1.44], [2023, 1.51]],
  NZ: [...tiedToSterling(1967, (y) => (y >= 1933 && y < 1948 ? 1.25 : 1)), [1967, 0.89], [1973, 0.7], [1975, 0.83], [1977, 1.03], [1982, 1.33], [1984, 1.76], [1985, 2.02], [1987, 1.69], [1988, 1.53], [1990, 1.68], [1992, 1.86], [1994, 1.69], [1996, 1.45], [1998, 1.87], [2000, 2.2], [2001, 2.38], [2003, 1.72], [2004, 1.51], [2005, 1.42], [2006, 1.54], [2007, 1.36], [2009, 1.6], [2010, 1.39], [2011, 1.27], [2015, 1.43], [2019, 1.52], [2021, 1.41], [2022, 1.58], [2023, 1.64]],
  ZA: [...tiedToSterling(1961), [1961, 0.71], [1975, 0.74], [1980, 0.78], [1982, 1.09], [1983, 1.2], [1984, 1.48], [1985, 2.0], [1986, 2.2], [1988, 2.27], [1990, 2.59], [1993, 3.27], [1995, 3.63], [1996, 4.3], [1997, 4.6], [1998, 5.53], [2000, 6.94], [2001, 8.6], [2002, 10.5], [2003, 7.56], [2004, 6.46], [2008, 8.26], [2010, 7.32], [2013, 9.66], [2015, 12.76], [2016, 14.7], [2018, 13.2], [2020, 16.5], [2022, 16.4], [2024, 18.3]],
  // The rupee at 1s 6d to the pound (₹13.33) until the 1949 devaluation; then ₹4.76 to the dollar.
  IN: [...tiedToSterling(1949, () => 13.33), [1949, 4.76], [1963, 5.4], [1965, 6.2], [1967, 7.5], [1972, 7.6], [1975, 8.4], [1980, 7.9], [1982, 9.5], [1984, 11.4], [1985, 12.4], [1987, 13], [1989, 16.2], [1990, 17.5], [1991, 22.7], [1993, 30.5], [1996, 35.4], [1998, 41.3], [2000, 44.9], [2002, 48.6], [2004, 45.3], [2007, 41.3], [2009, 48.4], [2010, 45.7], [2012, 53.4], [2013, 58.6], [2014, 61], [2015, 64.2], [2016, 67.2], [2019, 70.4], [2020, 74.1], [2022, 78.6], [2023, 82.6], [2024, 83.7]],
  SE: [[1914, 3.73], [1933, 3.9], [1939, 4.2], [1946, 3.6], [1948, 4.2], [1949, 4.7], [1950, 5.17], [1971, 4.85], [1973, 4.37], [1975, 4.15], [1977, 4.48], [1980, 4.23], [1981, 5.06], [1982, 6.28], [1984, 8.27], [1986, 7.12], [1988, 6.13], [1990, 5.92], [1993, 7.78], [1995, 7.13], [1997, 7.63], [1999, 8.26], [2000, 9.16], [2001, 10.33], [2003, 8.08], [2004, 7.35], [2007, 6.76], [2009, 7.65], [2010, 7.2], [2011, 6.49], [2014, 6.86], [2015, 8.43], [2019, 9.46], [2021, 8.58], [2022, 10.1], [2023, 10.6]],
  // The Irish pound at par with sterling until 1979.
  IE: [...tiedToSterling(1979), [1979, 0.49], [1981, 0.62], [1982, 0.71], [1983, 0.8], [1984, 0.92], [1986, 0.75], [1987, 0.67], [1990, 0.6], [1993, 0.68], [1995, 0.62], [1997, 0.66], [1998, 0.7], [2000, 0.86], ...euro(2002)],
});
/*
 * Finland, Greece, Austria and Portugal: market rates of the day (rough annual averages, approximate to
 * within several per cent), in the money then in use (the old markka before 1963, the old drachma before
 * 1953, the Reichsmark 1938-45). Years with no sensible rate (Greece under occupation, 1941-45) are null:
 * amounts there stay in today's value. Portugal's escudo was tied to sterling at 110 from 1931 to 1949.
 */
Object.assign(PERIOD_FX, {
  FI: [[1914, 5.18], [1918, 10], [1919, 20], [1920, 30], [1921, 50], [1922, 40], [1926, 39.7], [1931, 50], [1933, 50], [1939, 49], [1945, 100], [1946, 136], [1947, 160], [1948, 190], [1949, 231], [1957, 320],
    [1963, 3.2], [1967, 4.2], [1971, 4.1], [1973, 3.8], [1975, 3.68], [1977, 4.03], [1980, 3.73], [1982, 4.82], [1984, 6.0], [1986, 5.07], [1988, 4.18], [1990, 3.82], [1992, 4.48], [1993, 5.71], [1995, 4.37], [1997, 5.19], [2000, 6.45], ...euro(2002)],
  GR: [[1914, 5.18], [1919, 6], [1920, 10], [1922, 30], [1923, 60], [1925, 70], [1928, 77], [1932, 120], [1933, 110], [1940, 150], [1941, null], [1946, 5000], [1947, 8500], [1948, 12000], [1949, 15000],
    [1953, 30], [1975, 32], [1977, 36.8], [1980, 42.6], [1981, 55], [1983, 88], [1985, 138], [1988, 142], [1990, 158], [1992, 190], [1994, 242], [1996, 240], [1998, 295], [2000, 365], ...euro(2002)],
  AT: [[1914, 4.93], [1919, 20], [1920, 150], [1921, 700], [1922, 70000], [1923, 71000], [1925, 7.1], [1934, 5.3], [1938, 2.5], [1945, 10], [1947, 11], [1948, 12.5], [1949, 15], [1950, 19], [1951, 21], [1953, 26],
    [1971, 24.8], [1972, 23.1], [1973, 19.6], [1975, 17.4], [1977, 16.5], [1978, 14.5], [1980, 12.9], [1981, 15.9], [1982, 17.1], [1984, 20], [1985, 20.7], [1986, 15.3], [1988, 12.3], [1990, 11.4], [1993, 11.6], [1995, 10.1], [1997, 12.2], [2000, 14.9], ...euro(2002)],
  PT: [[1914, 1.0], [1918, 1.6], [1920, 5], [1922, 15], [1924, 25], [1928, 21.5], ...tiedToSterling(1950, () => 110).filter(([y]) => y >= 1931), [1950, 28.75], [1971, 27.5], [1973, 24.5], [1975, 25.5], [1977, 38], [1978, 44], [1980, 50], [1982, 80], [1983, 110], [1984, 147], [1985, 170],
    [1986, 149], [1988, 144], [1990, 142], [1992, 135], [1993, 160], [1995, 150], [1997, 175], [2000, 213], ...euro(2002)],
});
/*
 * Russia: not market rates. The Soviet rouble's official rate (four to the dollar, then 0.9 after 1961)
 * said nothing about what wages bought, so these are effective rates fitted so that a factory wage reads
 * as the average wage of the day (about 70 roubles a month in 1928, 640 in 1950, 80 new roubles in 1960,
 * 122 in 1970, 297 in 1990; 470,000 in 1995; 2,200 redenominated roubles in 2000, 34,000 in 2015).
 * Approximate. Revolution, civil war and the hyperinflation of 1917-24 are left out.
 */
PERIOD_FX.RU = [[1914, 1.94], [1915, 2.0], [1916, 2.5], [1917, null], [1925, 1.74], [1928, 2.77], [1932, 4.85], [1937, 11], [1940, 15.5], [1945, 15.1], [1950, 17.4], [1955, 17.2],
  [1961, 1.67], [1965, 1.59], [1970, 1.55], [1975, 1.07], [1980, 0.867], [1985, 0.745], [1990, 0.953], [1991, 1.77], [1992, 19.5], [1993, 191], [1994, 598], [1995, 1610], [1996, 2020], [1997, 2910],
  [1998, 3.06], [1999, 4.29], [2000, 5.92], [2002, 10.2], [2005, 15.9], [2008, 27.1], [2010, 29.5], [2013, 38.7], [2015, 41.9], [2018, 51.1], [2020, 57.9], [2022, 68.4], [2024, 83.1], [2025, 90]];
// The rest of the euro area: euros of the day from the year each joined.
for (const [cc, y] of [['LU', 2002], ['SI', 2007], ['CY', 2008], ['MT', 2008], ['SK', 2009], ['EE', 2011], ['LV', 2014], ['LT', 2015], ['HR', 2023]]) PERIOD_FX[cc] = euro(y);

/** The rate in a year from a PERIOD_FX list (null before it starts). */
export function periodFxAt(rows, year) {
  let fx = null;
  for (const [from, rate] of rows ?? []) if (year >= from) fx = rate;
  return fx;
}
