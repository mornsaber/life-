/**
 * Housing markets by country: the data behind realestate/HousingMarkets.js. A leaf (imports only
 * Eras), so the Home tab's card can read it.
 *
 *   PRICE_PATHS  house-price cycles, as a level against the long-run trend (1 = normal): the US
 *                1920s boom and 1930s bust, the savings-and-loan years, the subprime boom and crash;
 *                Britain's Barber boom, the 1989–92 negative-equity slump, 2008; Japan's bubble and
 *                its fifteen-year slide; Ireland, Spain, Hong Kong, Sweden, Australia, Canada,
 *                China and Germany. `hot` cities move more than the country.
 *   RATE_PATHS   the typical rate on a new home loan, by country and year.
 *   PRODUCTS     home loans of their day the base tables lack (building society loans, the
 *                Bausparvertrag, Japan's parent-child relay loan, subprime 2/28s, 125% and 100%
 *                loans, Spain's, Hong Kong's and China's mortgages).
 *   ERAS         the years each loan was offered.
 *   RECOURSE     where the lender can pursue what a forced sale didn't cover.
 *   EPISODES     what happened, said once a life where you live.
 *
 * Approximation: price levels are detrended real indices read off national series (Shiller, the
 * Nationwide and Halifax indices, Japan's land-price survey, the BIS and OECD house-price
 * series) and rounded; the game already raises prices with the era's wealth (EraEconomy.eraScale),
 * so these carry only the cycle. Rates are yearly averages of the usual new loan (Freddie Mac's
 * 30-year in the US, building-society and average variable rates in Britain, the Housing Loan
 * Corporation and Flat 35 in Japan, 10-year fixed in Germany, posted 5-year in Canada, standard
 * variable in Australia), rounded.
 */
import { yearNow } from '../world/Eras.js';

const cc = (state) => state?.character?.countryId ?? 'US';

/** [{ frames: [[year, level]], hot: { regionId: frames } }]: applied from the year after the first frame to the last. */
export const PRICE_PATHS = {
  US: [
    // The 1920s boom and the Depression bust (real prices fell about a quarter; Florida's land boom burst in 1926).
    { frames: [[1921, 1.0], [1925, 1.1], [1929, 1.05], [1933, 0.78], [1940, 0.9]],
      hot: { miami: [[1921, 1.0], [1925, 1.8], [1928, 0.85], [1933, 0.62], [1940, 0.8]] } },
    // The savings-and-loan years: a mild national dip, hard falls in Texas after the oil bust, New England and California.
    { frames: [[1984, 1.0], [1989, 1.04], [1993, 0.95], [1997, 0.95]],
      hot: { boston: [[1984, 1.0], [1988, 1.42], [1992, 1.0], [1997, 1.0]], sf: [[1984, 1.0], [1989, 1.38], [1996, 1.0], [1997, 1.0]],
        sunbelt: [[1984, 1.0], [1986, 1.12], [1990, 0.75], [1997, 0.85]], amarillo: [[1984, 1.0], [1986, 1.0], [1989, 0.8], [1997, 0.85]] } },
    // The subprime boom, the crash of 2006–12 (a third off nationally, half in the sand states), recovery and the pandemic jump.
    { frames: [[1997, 0.95], [2000, 1.03], [2006, 1.42], [2009, 1.08], [2012, 0.92], [2019, 1.08], [2022, 1.3], [2024, 1.25], [2026, 1.22]],
      hot: { lasvegas: [[1997, 0.95], [2006, 1.95], [2011, 0.75], [2013, 0.92], [2022, 1.45], [2026, 1.4]],
        phoenix: [[1997, 0.95], [2006, 1.85], [2011, 0.85], [2022, 1.55], [2026, 1.45]],
        miami: [[1997, 0.95], [2006, 2.0], [2011, 1.0], [2022, 1.6], [2026, 1.55]],
        sf: [[1997, 1.0], [2006, 2.0], [2009, 1.4], [2012, 1.42], [2022, 2.1], [2026, 1.9]],
        detroit: [[1997, 0.95], [2005, 1.1], [2011, 0.6], [2022, 0.95], [2026, 0.98]] } },
  ],
  GB: [
    // The Barber boom (1971–73), the slump to 1977; the Lawson boom, 1989–95 (a third off in real terms, more in London); 2007–09.
    { frames: [[1970, 1.0], [1973, 1.35], [1977, 0.95], [1982, 0.92], [1986, 1.0], [1989, 1.35], [1992, 1.0], [1995, 0.85], [1996, 0.86], [2002, 1.15], [2007, 1.45], [2009, 1.18], [2013, 1.1], [2016, 1.2], [2022, 1.25], [2024, 1.15], [2026, 1.12]],
      hot: { london: [[1970, 1.0], [1973, 1.4], [1977, 0.95], [1982, 0.92], [1988, 1.45], [1993, 0.95], [1996, 0.95], [2007, 1.6], [2009, 1.4], [2016, 1.65], [2024, 1.4], [2026, 1.38]] } },
  ],
  JP: [
    // The bubble (1986–91), and land prices falling every year until 2005; Tokyo recovering from the 2010s.
    { frames: [[1983, 1.0], [1986, 1.15], [1990, 1.9], [1991, 1.85], [1995, 1.25], [2000, 0.95], [2005, 0.75], [2012, 0.7], [2020, 0.8], [2026, 0.85]],
      hot: { tokyo: [[1983, 1.0], [1987, 1.9], [1990, 2.4], [1995, 1.2], [2005, 0.8], [2013, 0.85], [2026, 1.2]], osaka: [[1983, 1.0], [1990, 2.2], [1995, 1.15], [2005, 0.7], [2026, 0.85]] } },
  ],
  IE: [
    // The Celtic Tiger boom, and the crash of 2007–12: half off nationally, more in Dublin.
    { frames: [[1995, 1.0], [2000, 1.4], [2007, 1.95], [2009, 1.45], [2012, 0.95], [2013, 0.97], [2019, 1.25], [2024, 1.4], [2026, 1.42]],
      hot: { dublin: [[1995, 1.0], [2007, 2.2], [2012, 0.95], [2019, 1.4], [2026, 1.5]] } },
  ],
  ES: [
    // The ladrillo boom (1997–2007) and the bust to 2014: over 40% off in real terms.
    { frames: [[1997, 1.0], [2007, 1.75], [2010, 1.5], [2014, 1.0], [2019, 1.1], [2026, 1.25]] },
  ],
  HK: [
    // The boom to 1997, the 1997–2003 slide (about two-thirds off), the long boom to 2021, and the fall since.
    { frames: [[1991, 1.0], [1997, 1.8], [2003, 0.65], [2008, 0.95], [2012, 1.4], [2018, 2.0], [2021, 2.05], [2024, 1.55], [2026, 1.5]] },
  ],
  SE: [
    // Deregulation (1985), the boom and the crisis of 1991–93; then a quarter-century of rises, and 2022–23.
    { frames: [[1985, 1.0], [1990, 1.25], [1993, 0.85], [1996, 0.82], [2008, 1.3], [2015, 1.65], [2021, 2.0], [2023, 1.7], [2026, 1.75]] },
  ],
  AU: [
    // The long boom from 1996, with dips in 2017–19 and 2022.
    { frames: [[1996, 1.0], [2004, 1.55], [2010, 1.65], [2017, 1.85], [2019, 1.7], [2022, 1.95], [2024, 1.9], [2026, 1.9]],
      hot: { sydney: [[1996, 1.0], [2004, 1.7], [2012, 1.6], [2017, 2.15], [2019, 1.85], [2022, 2.15], [2026, 2.05]] } },
  ],
  CA: [
    // Toronto's 1980s boom and its bust to 1996; the long boom from 2000, and 2022–24.
    { frames: [[1985, 1.0], [1989, 1.2], [1996, 0.9], [2000, 0.92], [2008, 1.25], [2016, 1.6], [2022, 2.0], [2024, 1.75], [2026, 1.72]],
      hot: { toronto: [[1985, 1.0], [1989, 1.6], [1996, 0.95], [2000, 0.95], [2017, 1.9], [2022, 2.3], [2024, 1.85], [2026, 1.8]],
        vancouver: [[1985, 1.0], [1996, 1.1], [2000, 0.95], [2016, 2.2], [2022, 2.3], [2026, 2.0]] } },
  ],
  CN: [
    // From the 1998 reform to the peak of 2021, then the slide after Evergrande; the great cities far more.
    { frames: [[1998, 1.0], [2010, 1.6], [2017, 2.0], [2021, 2.1], [2024, 1.75], [2026, 1.65]],
      hot: Object.fromEntries(['beijing', 'shanghai', 'shenzhen', 'guangzhou'].map((id) => [id, [[1998, 1.0], [2010, 2.3], [2017, 3.2], [2021, 3.4], [2024, 2.8], [2026, 2.65]]])) },
  ],
  DE: [
    // Real prices fell for fifteen years after reunification's boom; then the 2010s boom, and the fall of 2022–24.
    { frames: [[1995, 1.0], [2009, 0.75], [2022, 1.25], [2024, 1.08], [2026, 1.1]],
      hot: { munich: [[1995, 1.0], [2009, 0.9], [2022, 1.7], [2024, 1.5], [2026, 1.5]] } },
  ],
};

/** The typical rate on a new home loan, [year, rate]: straight lines between, nothing outside. */
export const RATE_PATHS = {
  US: [[1900, 0.06], [1925, 0.06], [1933, 0.065], [1935, 0.055], [1940, 0.05], [1946, 0.045], [1955, 0.048], [1960, 0.06], [1965, 0.058], [1968, 0.07], [1970, 0.084], [1972, 0.074], [1974, 0.092], [1977, 0.089], [1978, 0.096], [1979, 0.112], [1980, 0.137], [1981, 0.166], [1982, 0.16], [1983, 0.132], [1984, 0.139], [1985, 0.124], [1986, 0.102], [1990, 0.101], [1992, 0.084], [1993, 0.073], [1994, 0.084], [1998, 0.069], [2000, 0.081], [2001, 0.07], [2003, 0.058], [2006, 0.064], [2008, 0.06], [2009, 0.05], [2012, 0.037], [2016, 0.036], [2018, 0.045], [2020, 0.031], [2021, 0.03], [2022, 0.053], [2023, 0.068], [2024, 0.067], [2026, 0.064]],
  GB: [[1900, 0.045], [1920, 0.06], [1932, 0.05], [1939, 0.045], [1951, 0.045], [1957, 0.06], [1965, 0.0675], [1969, 0.085], [1972, 0.085], [1973, 0.1], [1974, 0.11], [1977, 0.106], [1978, 0.095], [1979, 0.119], [1980, 0.149], [1981, 0.14], [1983, 0.111], [1985, 0.13], [1988, 0.11], [1989, 0.136], [1990, 0.151], [1991, 0.126], [1992, 0.106], [1993, 0.08], [1996, 0.073], [1998, 0.085], [1999, 0.068], [2000, 0.076], [2003, 0.054], [2007, 0.066], [2008, 0.06], [2009, 0.04], [2010, 0.036], [2014, 0.032], [2018, 0.024], [2021, 0.02], [2022, 0.035], [2023, 0.054], [2024, 0.049], [2026, 0.045]],
  // The Housing Loan Corporation's fixed rate, then Flat 35's from 2007.
  JP: [[1950, 0.055], [1970, 0.055], [1974, 0.065], [1980, 0.065], [1985, 0.0575], [1987, 0.0505], [1991, 0.0605], [1993, 0.045], [1995, 0.035], [1998, 0.026], [2003, 0.025], [2007, 0.031], [2012, 0.02], [2016, 0.011], [2020, 0.013], [2023, 0.017], [2026, 0.019]],
  DE: [[1960, 0.07], [1970, 0.085], [1973, 0.1], [1978, 0.065], [1981, 0.105], [1987, 0.07], [1990, 0.095], [1994, 0.075], [1999, 0.055], [2000, 0.065], [2003, 0.05], [2008, 0.05], [2012, 0.028], [2016, 0.013], [2019, 0.01], [2021, 0.011], [2022, 0.03], [2023, 0.039], [2026, 0.036]],
  IE: [[1980, 0.15], [1985, 0.12], [1990, 0.115], [1993, 0.1], [1995, 0.075], [1999, 0.045], [2003, 0.035], [2006, 0.045], [2008, 0.052], [2010, 0.033], [2013, 0.042], [2019, 0.029], [2022, 0.028], [2023, 0.042], [2026, 0.039]],
  ES: [[1985, 0.15], [1990, 0.16], [1993, 0.13], [1995, 0.11], [1997, 0.07], [1999, 0.047], [2003, 0.036], [2008, 0.056], [2010, 0.026], [2012, 0.033], [2015, 0.021], [2020, 0.015], [2023, 0.038], [2026, 0.029]],
  SE: [[1980, 0.12], [1985, 0.13], [1990, 0.145], [1992, 0.13], [1993, 0.095], [1995, 0.1], [1998, 0.055], [2000, 0.06], [2005, 0.03], [2008, 0.055], [2009, 0.02], [2011, 0.04], [2015, 0.016], [2019, 0.015], [2022, 0.03], [2023, 0.045], [2026, 0.029]],
  HK: [[1985, 0.1], [1990, 0.11], [1995, 0.095], [1998, 0.1], [2000, 0.085], [2002, 0.05], [2004, 0.025], [2007, 0.045], [2009, 0.02], [2020, 0.017], [2023, 0.04], [2026, 0.035]],
  AU: [[1960, 0.055], [1970, 0.07], [1975, 0.1], [1982, 0.13], [1986, 0.155], [1989, 0.17], [1990, 0.165], [1992, 0.105], [1994, 0.09], [1997, 0.067], [2000, 0.078], [2002, 0.063], [2008, 0.094], [2009, 0.058], [2011, 0.078], [2016, 0.054], [2020, 0.035], [2021, 0.033], [2022, 0.045], [2023, 0.065], [2026, 0.062]],
  CA: [[1970, 0.104], [1975, 0.114], [1980, 0.143], [1981, 0.184], [1982, 0.18], [1984, 0.136], [1986, 0.112], [1990, 0.134], [1992, 0.095], [1996, 0.079], [1998, 0.069], [2000, 0.084], [2003, 0.064], [2008, 0.071], [2010, 0.056], [2016, 0.047], [2019, 0.053], [2021, 0.048], [2023, 0.065], [2026, 0.061]],
  CN: [[1998, 0.069], [2002, 0.05], [2007, 0.078], [2008, 0.06], [2011, 0.071], [2015, 0.049], [2019, 0.054], [2021, 0.056], [2022, 0.046], [2023, 0.04], [2024, 0.033], [2026, 0.031]],
};

/** The rate on a new home loan here this year, or null where there is no series. */
export function pathRate(country, y) {
  const f = RATE_PATHS[country];
  if (!f || y < f[0][0] || y > f.at(-1)[0]) return null;
  const i = f.findIndex(([fy]) => fy > y);
  if (i <= 0) return f.at(-1)[1];
  const [y0, r0] = f[i - 1], [y1, r1] = f[i];
  return Math.round((r0 + (r1 - r0) * (y - y0) / (y1 - y0)) * 10000) / 10000;
}

/** The price level of a place in a year (geometric between frames), or null outside the segment. */
export function pathLevel(seg, regionId, y) {
  const f = seg.hot?.[regionId] ?? seg.frames;
  if (y < f[0][0] || y > f.at(-1)[0]) return null;
  const i = f.findIndex(([fy]) => fy > y);
  if (i <= 0) return f.at(-1)[1];
  const [y0, v0] = f[i - 1], [y1, v1] = f[i];
  return v0 * (v1 / v0) ** ((y - y0) / (y1 - y0));
}
/** The segment of a country's price path that covers a year's change (from the year before), or null. */
export const segmentFor = (country, y) => (PRICE_PATHS[country] ?? []).find((s) => y > s.frames[0][0] && y <= s.frames.at(-1)[0]) ?? null;

/**
 * Home loans of their day the base tables lack, by country: { cc: { closing?, products } }. Same
 * shape as world/CountryLaw MORTGAGES. `variable`: the rate follows the market every year.
 */
export const PRODUCTS = {
  GB: { products: {
    // Building societies lent most of Britain's mortgages until the 1980s: variable rate, the society's own.
    bsoc: { name: 'Building society mortgage (variable, 25-yr)', years: 25, rateAdj: 0, minDown: 0.1, minScore: 600, maxDti: 0.4, variable: true },
    // Approximation: Northern Rock's "Together" loan (2001–08): 95% secured and 30% unsecured, as one 125% loan.
    together: { name: 'Northern Rock "Together" loan (125%)', years: 25, rateAdj: 0.004, minDown: 0, fundingFee: 0.25, minScore: 600, maxDti: 0.45, variable: true },
  } },
  DE: { products: {
    // The Bausparvertrag (Wüstenrot, 1921): save some years with a Bausparkasse, then borrow the rest at a fixed rate set when you signed.
    bauspar: { name: 'Bauspardarlehen (Bausparkasse, 12-yr fixed)', years: 12, rateAdj: -0.045, minDown: 0.4, minScore: 600, maxDti: 0.4 },
  } },
  JP: { products: {
    // Oyako relay repayment: a grown child takes over the payments, so the loan can outrun a working life.
    relay: { name: 'Parent–child relay loan (oyako rirē, 50-yr)', years: 50, rateAdj: 0, minDown: 0.2, minScore: 600, maxDti: 0.35 },
  } },
  IE: { products: {
    ie100: { name: '100% mortgage (35-yr tracker)', years: 35, rateAdj: -0.003, minDown: 0, minScore: 600, maxDti: 0.45, variable: true },
  } },
  ES: { closing: 0.1, products: {
    mibor: { name: 'Hipoteca a tipo variable (MIBOR, 20-yr)', years: 20, rateAdj: 0, minDown: 0.2, minScore: 600, maxDti: 0.35, variable: true },
    euribor: { name: 'Hipoteca variable (Euríbor + diferencial, 30-yr)', years: 30, rateAdj: 0, minDown: 0.2, minScore: 600, maxDti: 0.35, variable: true },
    fixed: { name: 'Hipoteca a tipo fijo (25-yr)', years: 25, rateAdj: 0.008, minDown: 0.2, minScore: 620, maxDti: 0.35 },
    cuarenta: { name: 'Hipoteca a 40 años (100%)', years: 40, rateAdj: 0.002, minDown: 0, minScore: 580, maxDti: 0.45, variable: true },
  } },
  HK: { closing: 0.04, products: {
    prime: { name: 'Bank mortgage (Prime-linked, 20-yr)', years: 20, rateAdj: 0, minDown: 0.3, minScore: 600, maxDti: 0.5, variable: true },
    hkmc: { name: 'HKMC insured mortgage (90%, 25-yr)', years: 25, rateAdj: 0.004, minDown: 0.1, minScore: 620, maxDti: 0.5, variable: true },
  } },
  CN: { closing: 0.04, products: {
    hpf: { name: 'Housing provident fund loan (30-yr)', years: 30, rateAdj: -0.015, minDown: 0.2, minScore: 560, maxDti: 0.5, formalJob: true, variable: true },
    bank: { name: 'Commercial bank mortgage (30-yr)', years: 30, rateAdj: 0, minDown: 0.3, minScore: 600, maxDti: 0.5, variable: true },
  } },
  // America's subprime 2/28: two years at a teaser, then a reset; little or no documentation asked.
  US: { products: {
    subprime: { name: 'Subprime 2/28 ARM (no money down)', years: 30, rateAdj: 0.01, minDown: 0, minScore: 520, maxDti: 0.55, arm: true, reset: 2 },
  } },
};

/** [from, until): the years each home loan was offered (the base loans' own years stay in world/Eras.js). */
export const ERAS = {
  GB_bsoc: [1874, 2000], GB_fix2: [1993], GB_fix5: [1996], GB_tracker: [1997], GB_together: [2001, 2008],
  DE_bauspar: [1921], DE_zins10: [1950], DE_zins15: [1950],
  JP_relay: [1987],
  IE_ie100: [2005, 2009], IE_fix3: [1995], IE_fix5: [1998],
  ES_mibor: [1982, 1999], ES_euribor: [1999], ES_fixed: [1982], ES_cuarenta: [2004, 2008],
  HK_prime: [1960], HK_hkmc: [1999],
  CN_hpf: [1998], CN_bank: [1998],
  subprime: [2003, 2008],
  // Approximation: 2-year and 5-year fixes and base-rate trackers spread in Britain in the 1990s.
};
export const inYears = (id, y) => { const e = ERAS[id]; return !e || (y >= e[0] && (e[1] == null || y < e[1])); };
/** Countries with no mortgages to speak of before a year (China's homes were allotted by the work unit). */
export const NO_MARKET_BEFORE = { CN: 1998 };

/**
 * Where a lender may chase what a forced sale didn't cover (full recourse). Approximation: in the US it
 * varies by state (California, Arizona and others bar most deficiency judgments) and lenders often waived
 * it; there the game writes it off. Canada's Alberta and Saskatchewan are non-recourse for most loans.
 */
export const RECOURSE = {
  GB: 'The lender can chase the shortfall for years after a repossession.',
  IE: 'The bank still holds you to the shortfall: in Ireland the debt outlives the house.',
  ES: 'There is no dación en pago in Spain: the bank keeps the house and you still owe the difference, with interest.',
  DE: 'The bank keeps its claim on the shortfall: in Germany a mortgage is your debt, not the house\'s.',
  FR: 'The bank keeps its claim on the shortfall.',
  IT: 'The bank keeps its claim on the shortfall.',
  SE: 'The Kronofogden will collect the shortfall from your wages: in Sweden the debt follows you for life.',
  NL: 'The restschuld, what the sale didn\'t cover, is still yours to pay.',
  JP: 'The shortfall is still yours: Japanese lenders have full recourse.',
  HK: 'The bank can chase the shortfall in court.',
  CN: 'The bank still holds you to the shortfall.',
  KR: 'The bank still holds you to the shortfall.',
  AU: 'The lender can sue you for the shortfall.',
  NZ: 'The lender can sue you for the shortfall.',
  CA: 'The lender can sue you for the shortfall.',
  IS: 'The shortfall is still yours: Icelandic loans follow the borrower.',
  PL: 'The shortfall is still yours.',
  PT: 'The bank keeps its claim on the shortfall.',
  GR: 'The bank keeps its claim on the shortfall.',
};

/** The words for owing more than the house is worth. */
export const underwaterWord = (country) => (['GB', 'IE', 'AU', 'NZ', 'HK', 'SG', 'ZA'].includes(country) ? 'negative equity' : ['US', 'CA'].includes(country) ? 'underwater' : 'owing more than it is worth');

/** Britain's MIRAS (1983–2000): the rate of tax relief on mortgage interest, given at source. */
export function mirasRate(y) {
  if (y < 1983 || y >= 2000) return 0;
  // The basic rate of income tax until 1991 (30% falling to 25%), then cut: 20% (1994), 15% (1995), 10% (1998).
  return y < 1986 ? 0.3 : y < 1987 ? 0.29 : y < 1988 ? 0.27 : y < 1994 ? 0.25 : y < 1995 ? 0.2 : y < 1998 ? 0.15 : 0.1;
}

/** Saving with a lender before it will lend: Britain's building-society queues, Germany's Bausparkasse. */
export function saverScheme(state, y = yearNow(state)) {
  const c = cc(state);
  // Approximation: mortgage rationing by queue, for the society's own savers first, from the 1960s
  // credit squeezes until the Corset went in 1980 and the banks came into mortgages.
  if (c === 'GB' && y >= 1965 && y < 1981) return { id: 'bsoc', label: '🏦 Open a building society savings account', text: 'Building societies lend to their own savers first, and then only from a queue.' };
  if (c === 'DE' && y >= 1921) return { id: 'bauspar', label: '📝 Sign a Bausparvertrag', text: 'Save with a Bausparkasse for some years and it lends you the rest at a low rate fixed today.' };
  return null;
}
/** Years a Bausparvertrag must run before it is allotted. Approximation: seven (in practice seven to ten). */
export const BAUSPAR_YEARS = 7;

/** The rules of the day for home loans where you live (for the Home tab). */
export function rulesOfDay(state, y = yearNow(state)) {
  const c = cc(state);
  const out = [];
  if (c === 'US') {
    if (y < 1934) out.push('A mortgage runs about five years, wants half down, and is renewed or paid off in a lump at the end.');
    else if (y < 1948) out.push('FHA insurance (1934): long loans paid off month by month — 20 years at 80% of the price at first, 25 years at 90% from 1938.');
    if (y >= 1944 && y < 1960) out.push('The GI Bill (1944): the VA guarantees veterans\' home loans, often with nothing down.');
    if (y >= 1970 && y < 2003) out.push('Your loan is likely sold on: Ginnie Mae, Fannie Mae and Freddie Mac pool mortgages into bonds.');
    if (y >= 2003 && y < 2008) out.push('Lenders ask few questions: subprime, stated-income and no-money-down loans are everywhere.');
    if (y >= 2009 && y < 2019) out.push('HARP lets an underwater Fannie Mae or Freddie Mac loan be refinanced anyway.');
    if (y >= 2014) out.push('Dodd–Frank\'s ability-to-repay rule (2014): lenders must check your income; debt-to-income over 43% is out.');
  }
  if (c === 'GB') {
    if (y < 1986) out.push('Building societies make most mortgages: you borrow from the society your parents saved with.');
    if (y >= 1965 && y < 1981) out.push('Mortgages are rationed: savers first, then a queue that can last months.');
    if (y >= 1983 && y < 2000) out.push(`MIRAS: tax relief at ${Math.round(mirasRate(y) * 100)}% on the interest on the first £30,000, taken off your payments at source.`);
    if (y >= 1986 && y < 2008) out.push('Since the Big Bang and the Building Societies Act (1986), banks and societies compete to lend.');
    if (y >= 2001 && y < 2008) out.push('Lenders go up to 125% of the price, and self-certified incomes nobody checks.');
    if (y >= 2014) out.push('The Mortgage Market Review (2014): lenders must check what you spend, and test the loan at a higher rate.');
  }
  if (c === 'DE') out.push('Most Germans rent for life: fewer than half own their home. Banks want a fifth down, and buying costs near a tenth of the price.');
  if (c === 'JP' && y >= 1987) out.push('A parent–child relay loan lets a grown child take over the payments.');
  if (c === 'IE' && y >= 2015) out.push('Central Bank rules (2015): a tenth down for a first home, and 3.5 times income (4 times from 2023).');
  if (c === 'ES') out.push('Spanish mortgages are full recourse: hand the keys back and you still owe the rest.');
  if (c === 'CA' && y >= 2016) out.push('The mortgage stress test: you must qualify at a rate two points higher.');
  if (c === 'CA' && y >= 2006 && y < 2009) out.push('Insured mortgages run to 40 years, with nothing down.');
  if (c === 'AU' && y >= 2014) out.push('APRA makes banks test you at a rate well above today\'s.');
  if (c === 'SE' && y >= 2010) out.push(`The bolånetak: banks lend at most ${y >= 2025 ? '90' : '85'}% of the price${y >= 2016 ? ', and big loans must be paid down every year' : ''}.`);
  if (c === 'HK' && y >= 1991) out.push('Banks lend at most 70% of the price (their rule since 1991, the HKMA\'s since), more only with mortgage insurance.');
  if (c === 'CN' && y >= 1998) out.push('Work units no longer hand out flats (1998): you buy, with a provident-fund loan if your employer pays in.');
  if (c === 'CN' && y >= 2010) out.push('Purchase limits: in the big cities a family may buy only one or two homes, and outsiders must show years of tax.');
  return out;
}

/** Said once a life, where you live, in its year. `hist`: only in a life run on history's dates. */
export const EPISODES = [
  // ── The United States ──
  { id: 'floridaBust', cc: 'US', years: [1926, 1927], region: 'miami', hist: true, icon: '🏝️', text: 'The Florida land boom has burst. Lots bought on a binder and sold on twice in a week can\'t find a buyer at any price, and September\'s hurricane finished it.' },
  { id: 'usDepression', cc: 'US', years: [1933, 1933], hist: true, icon: '🏚️', text: 'House prices have fallen for four years, and the short mortgages keep coming due. The banks won\'t renew them: half of all home mortgages are in default, and a thousand homes a day are being foreclosed.' },
  { id: 'fha1934', cc: 'US', years: [1934, 1936], icon: '🏦', text: 'The National Housing Act creates the FHA. It insures long mortgages paid off month by month, 20 years at 80% of the price, instead of five years with half down and a lump sum at the end.' },
  { id: 'giLoans', cc: 'US', years: [1944, 1946], icon: '🎖️', text: 'The GI Bill: the VA guarantees home loans for veterans, many with nothing down.' },
  { id: 'mbs1970', cc: 'US', years: [1970, 1972], icon: '📑', text: 'Ginnie Mae has sold the first mortgage-backed security, and Freddie Mac has been founded: banks can now sell your mortgage on instead of keeping it.' },
  { id: 'volcker', cc: 'US', years: [1981, 1981], icon: '📈', text: 'Mortgage rates hit 18% this autumn as the Fed under Paul Volcker squeezes out inflation. Hardly anyone can buy; anyone with a fixed loan from the sixties holds on to it.' },
  { id: 'sAndL', cc: 'US', years: [1989, 1990], hist: true, icon: '🏦', text: 'The savings and loan crisis: hundreds of thrifts have failed after betting deregulated deposits on property. Congress has passed FIRREA and set up the Resolution Trust Corporation to sell off what they held.' },
  { id: 'subprimeBoom', cc: 'US', years: [2004, 2006], hist: true, icon: '🏘️', text: 'Everyone is buying: brokers write loans with no money down, a teaser rate and no proof of income, and sell them on to Wall Street within the month.' },
  { id: 'subprimeBust', cc: 'US', years: [2007, 2007], hist: true, icon: '📉', text: 'The teaser rates are resetting and borrowers can\'t pay. New Century, the second-biggest subprime lender, has gone bankrupt; prices are falling for the first time in years.' },
  { id: 'fannieFreddie', cc: 'US', years: [2008, 2008], hist: true, icon: '🏛️', text: 'September: the government has taken over Fannie Mae and Freddie Mac, and a week later Lehman Brothers failed. Foreclosure signs are going up on street after street.' },
  { id: 'hamp', cc: 'US', years: [2009, 2010], hist: true, icon: '🤝', text: 'Making Home Affordable: HAMP pays lenders to cut payments for struggling borrowers, and HARP lets underwater homeowners refinance.' },
  { id: 'doddFrank', cc: 'US', years: [2010, 2011], hist: true, icon: '⚖️', text: 'Dodd–Frank is law: lenders will have to check that you can repay, and the no-documentation loans are finished.' },
  { id: 'rates2022', cc: 'US', years: [2022, 2023], hist: true, icon: '📈', text: 'Mortgage rates have more than doubled in a year, from 3% to over 7%. Owners with cheap loans won\'t sell; buyers can\'t afford what is for sale.' },
  // ── Britain ──
  { id: 'barber', cc: 'GB', years: [1972, 1973], hist: true, icon: '🏠', text: 'The Barber boom: house prices are up by three-quarters in two years, and gazumping, a seller taking a higher offer after accepting yours, is in the papers.' },
  { id: 'secondaryBanks', cc: 'GB', years: [1974, 1975], hist: true, icon: '🏦', text: 'The secondary banking crisis: the fringe banks that lent on property are failing, and the Bank of England\'s lifeboat is keeping the rest afloat. House prices are falling fast against inflation.' },
  { id: 'corset', cc: 'GB', years: [1981, 1982], icon: '🏦', text: 'With the Corset gone, the banks have come into mortgages for the first time. The building society queues are disappearing.' },
  { id: 'bigBang', cc: 'GB', years: [1986, 1987], icon: '💷', text: 'The Big Bang and the Building Societies Act: banks and societies are competing to lend, at three times one income or two and a half times two.' },
  { id: 'doubleMiras', cc: 'GB', years: [1988, 1988], hist: true, icon: '🏃', text: 'Nigel Lawson\'s Budget ends double MIRAS from 1 August: unmarried couples will no longer each get tax relief. Buyers are rushing to complete before the deadline, and prices are soaring.' },
  { id: 'base15', cc: 'GB', years: [1990, 1990], hist: true, icon: '📈', text: 'Base rate has been 15% for a year, and mortgage rates are over 15%. Payments are half as much again as in 1988.' },
  { id: 'negEquityGB', cc: 'GB', years: [1992, 1993], hist: true, icon: '📉', text: 'Over 75,000 homes were repossessed in 1991, a record; well over a million households are in negative equity, owing more than their homes are worth.' },
  { id: 'demutual', cc: 'GB', years: [1997, 1997], icon: '📈', text: 'The Halifax, the Woolwich, the Alliance & Leicester and Northern Rock have turned into banks. Their savers and borrowers get free shares.' },
  { id: 'mirasEnds', cc: 'GB', years: [2000, 2000], icon: '🧾', text: 'MIRAS has gone: from April there is no more tax relief on mortgage interest.' },
  { id: 'ukCrash2008', cc: 'GB', years: [2008, 2009], hist: true, icon: '📉', text: 'House prices are down about a fifth since the peak of 2007; the 125% loans and self-certified mortgages have vanished overnight.' },
  { id: 'miniBudget', cc: 'GB', years: [2022, 2022], hist: true, icon: '📈', text: 'After the September mini-budget, lenders pulled hundreds of mortgage deals in a day. New fixed rates have jumped to 6%.' },
  // ── Japan ──
  { id: 'bubble', cc: 'JP', years: [1987, 1990], hist: true, icon: '🫧', text: 'The bubble: the land under the Imperial Palace is said to be worth more than all of California. A flat in Tokyo costs nearly ten years\' pay, and banks are advertising mortgages that run for generations.' },
  // Approximation: bubble-era Japan's "hundred-year mortgage" is widely reported; the game offers the relay loan.
  { id: 'soryo', cc: 'JP', years: [1990, 1991], hist: true, icon: '🏦', text: 'The Ministry of Finance has capped bank lending on property, and the Bank of Japan has raised rates. Land prices have started to fall.' },
  { id: 'jusen', cc: 'JP', years: [1995, 1996], hist: true, icon: '🏚️', text: 'The jūsen housing-loan companies have collapsed under bad loans, and the Diet is paying ¥685 billion of public money to wind them up.' },
  { id: 'jpSlide', cc: 'JP', years: [2002, 2005], hist: true, icon: '📉', text: 'Land prices have fallen every year since 1992. Homes bought at the peak are worth a third of what was paid; their owners are still paying.' },
  // ── Ireland ──
  { id: 'celticTiger', cc: 'IE', years: [2005, 2006], hist: true, icon: '🏗️', text: 'Ireland is building nearly 90,000 homes a year, and banks offer 100% mortgages over 35 years. Buyers queue overnight for new estates.' },
  { id: 'ieGuarantee', cc: 'IE', years: [2008, 2008], hist: true, icon: '🏦', text: 'September: the government has guaranteed every debt of the Irish banks. House prices are falling, and ghost estates stand half-finished in the midlands.' },
  { id: 'ieArrears', cc: 'IE', years: [2013, 2013], hist: true, icon: '📉', text: 'House prices have halved from the peak. One mortgage in eight is three months behind; the banks are slow to repossess, and the arrears pile up.' },
  // ── Spain ──
  { id: 'ladrillo', cc: 'ES', years: [2005, 2006], hist: true, icon: '🧱', text: 'Spain is starting more homes a year than France, Germany and Italy together. Banks lend 100% over 40 years.' },
  { id: 'esBust', cc: 'ES', years: [2008, 2009], hist: true, icon: '📉', text: 'The building has stopped. Developers are going bankrupt and the cajas that lent to them are next; half-built towns stand empty on the coast.' },
  { id: 'desahucios', cc: 'ES', years: [2012, 2013], hist: true, icon: '🚪', text: 'Evictions every day: the Platform for People Affected by Mortgages blocks doorways to stop them. Families who hand back the keys still owe the bank.' },
  // ── Hong Kong ──
  { id: 'hk8500', cc: 'HK', years: [1997, 1998], hist: true, icon: '🏢', text: 'Tung Chee-hwa promises 85,000 new flats a year, and then the Asian crisis hits: interest rates spike to defend the peg and flat prices start to slide.' },
  { id: 'hkSars', cc: 'HK', years: [2003, 2003], hist: true, icon: '😷', text: 'SARS, and flat prices two-thirds below 1997\'s. A hundred thousand owners are in negative equity.' },
  // ── Sweden ──
  { id: 'novemberRev', cc: 'SE', years: [1985, 1986], icon: '🏦', text: 'The Riksbank has lifted the ceilings on bank lending, the "November revolution". Banks are lending freely and prices are climbing.' },
  { id: 'riksbank500', cc: 'SE', years: [1992, 1992], hist: true, icon: '📈', text: 'September: to defend the krona, the Riksbank raised its marginal rate to 500% for a few days. By November it had to let the krona float. House prices are down about a quarter from 1990.' },
  // ── Australia, Canada ──
  { id: 'au17', cc: 'AU', years: [1989, 1990], hist: true, icon: '📈', text: 'Home loan rates have reached 17%: "the recession we had to have" is on its way.' },
  { id: 'ca1981', cc: 'CA', years: [1981, 1981], hist: true, icon: '📈', text: 'Five-year mortgage rates have topped 21%. Owners renewing this year face payments half as big again.' },
  { id: 'toronto1989', cc: 'CA', years: [1990, 1991], region: 'toronto', hist: true, icon: '📉', text: 'The Toronto boom is over: prices are falling, and buyers of 1989 are stuck with condos worth far less than they paid.' },
  // ── China ──
  { id: 'cnReform', cc: 'CN', years: [1998, 1999], icon: '🏢', text: 'The State Council has ended the allotment of flats by work units: from now on, homes are bought and sold. Your work unit is selling its flats to the families in them, cheaply.' },
  { id: 'housesForLiving', cc: 'CN', years: [2017, 2018], icon: '🏠', text: '"Houses are for living in, not for speculation": the purchase limits in the big cities are tightened again.' },
  { id: 'evergrande', cc: 'CN', years: [2021, 2022], hist: true, icon: '🏗️', text: 'Evergrande, the developer of over a thousand projects, has defaulted on its debts after Beijing\'s "three red lines" cut off its borrowing. Prices are falling, and building has stopped on flats already paid for.' },
  { id: 'boycott', cc: 'CN', years: [2022, 2022], hist: true, icon: '✊', text: 'Buyers of unfinished flats in a hundred cities are refusing to pay their mortgages until building starts again.' },
  // ── Germany ──
  { id: 'deRent', cc: 'DE', years: [1950, 2026], icon: '🔑', text: 'Most of your friends rent, and will for life: in Germany a lease is secure and the rent controlled, and buying takes a fifth down and a Bausparvertrag.' },
];
