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
  GB: [[1914, 'GBP', '£', 'pound sterling', null, POUND]], RU: [[1917, 'RUB', 'rub. ', 'rouble', null, 1.94]], JP: [[1914, 'JPY', '¥', 'yen', null, 2.0]],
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
  PT: [[1911, 'PTR', 'Rs ', 'réis', null, 925], [2002, 'PTE', 'Esc ', 'escudo', 200.482]],
  IE: [[1928, 'GBP', '£', 'pound sterling', 0.787564, POUND], [2002, 'IEP', 'IR£', 'Irish pound', 0.787564]],
  FI: [[2002, 'FIM', 'mk ', 'markka', 5.94573, 5.18]],
  GR: [[2002, 'GRD', '₯', 'drachma', 340.75, 5.18]],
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
    [1914, perPound(4.76)], [1920, perPound(3.8)], [1922, perPound(4.43)], [1925, perPound(4.86)], [1932, perPound(3.5)], [1934, perPound(4.95)],
    [1939, perPound(4.43)], [1940, perPound(4.03)], [1950, perPound(2.8)], [1968, perPound(2.4)], [1972, perPound(2.5)], [1974, perPound(2.3)],
    [1976, perPound(1.8)], [1978, perPound(1.9)], [1980, perPound(2.3)], [1982, perPound(1.75)], [1984, perPound(1.34)], [1986, perPound(1.47)],
    [1988, perPound(1.78)], [1993, perPound(1.5)], [1997, perPound(1.64)], [2001, perPound(1.44)], [2003, perPound(1.63)], [2005, perPound(1.82)],
    [2008, perPound(1.85)], [2009, perPound(1.57)], [2016, perPound(1.36)], [2017, perPound(1.29)], [2021, perPound(1.38)], [2022, perPound(1.24)],
  ],
};
/** The rate in a year from a PERIOD_FX list (null before it starts). */
export function periodFxAt(rows, year) {
  let fx = null;
  for (const [from, rate] of rows ?? []) if (year >= from) fx = rate;
  return fx;
}
