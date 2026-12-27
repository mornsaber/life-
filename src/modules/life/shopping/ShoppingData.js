/**
 * Shopping of its day, the data: where people bought things, by country and year. Read by
 * Shopping.js (the module) and ui/views/ShoppingCard.js. Food rationing and the first supermarket
 * as news are FoodOfTheDay.js's; the out-of-town mall and the emptying high street of a town are
 * TownStory.js's; clothes are DressOfTheDay.js's; appliances on hire purchase are HomeGadgets.js's.
 *
 * Years are the first year a thing was there, inclusive; `to` is the last year, inclusive.
 * Where a year is a best estimate for the country rather than a dated opening it says so.
 */

/* ------------------------------------------------------------------ */
/* Country groups                                                     */
/* ------------------------------------------------------------------ */

export const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'LT', 'LV', 'EE', 'MD'];
/**
 * Where and when the state owned the shops: [from, to]. The Soviet Union from the end of the NEP
 * (dated 1929) to 1991, the Baltic states and Moldova from annexation; the people's democracies from
 * the communist takeovers (1947–49) to 1989; China from the socialist transformation of commerce
 * (1956) until private trade outgrew the state shops; Cuba from the nationalisations (the
 * "Revolutionary Offensive" closed the last small shops in 1968) to the opening for private
 * businesses (2010); Vietnam to Đổi Mới (1986). East Germany is found by its city (Shopping.js).
 * Approximation: China's end year (1988) and Cuba's (2010) are judgements, not a single law;
 * Yugoslavia's market socialism, whose shops were stocked, is left out.
 */
export const PLANNED = {
  RU: [1929, 1991], UA: [1929, 1991], BY: [1929, 1991], KZ: [1929, 1991], GE: [1929, 1991], AM: [1929, 1991], AZ: [1929, 1991], UZ: [1929, 1991],
  LT: [1945, 1991], LV: [1945, 1991], EE: [1945, 1991], MD: [1945, 1991],
  PL: [1948, 1989], CZ: [1948, 1989], SK: [1948, 1989], HU: [1949, 1989], RO: [1948, 1989], BG: [1947, 1989], AL: [1946, 1991],
  CN: [1956, 1988], CU: [1962, 2010], VN: [1976, 1986], KP: [1946, 9999], MN: [1940, 1990], LA: [1975, 1986],
};
export const LATAM = ['MX', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'BR'];
const SOUK = ['MA', 'DZ', 'TN', 'LY', 'EG', 'SY', 'IQ', 'JO', 'LB', 'YE', 'SA', 'OM', 'AE', 'KW', 'QA', 'PS'];
const BAZAAR = ['IN', 'PK', 'BD', 'NP', 'LK', 'AF', 'IR', 'TR'];
const WET = ['CN', 'HK', 'SG', 'MY', 'TW', 'TH', 'VN', 'ID', 'PH', 'KH', 'MM', 'LA'];

/* ------------------------------------------------------------------ */
/* The first of each kind of shop, by country                         */
/* ------------------------------------------------------------------ */

/**
 * The department store: Le Bon Marché in Paris (Aristide Boucicaut, 1852) is the usual first;
 * Macy's (1858) in New York; Mitsukoshi's "department store declaration" (1904) in Tokyo.
 * Approximation: GB, DE, AT, BE, NO, FI, PL, HU, CZ, AU, NZ, AR, CL, IN, EG, TR, ZA and BR are the
 * decade the form took hold, not one dated opening. Everywhere else, a big city from 1920.
 */
export const DEPT_FROM = {
  FR: 1852, US: 1858, GB: 1860, IE: 1853, DE: 1880, AT: 1880, CH: 1899, NL: 1870, BE: 1868, IT: 1877, ES: 1924, PT: 1894,
  SE: 1902, DK: 1868, NO: 1880, FI: 1880, RU: 1893, PL: 1890, HU: 1900, CZ: 1900, JP: 1904, CN: 1917, HK: 1900, KR: 1930,
  AU: 1880, NZ: 1880, CA: 1869, MX: 1891, AR: 1883, BR: 1913, CL: 1900, IN: 1900, EG: 1910, TR: 1900, ZA: 1880,
};

/**
 * The enclosed shopping mall or covered centre: Southdale, Edina, Minnesota (Victor Gruen, 1956).
 * Dated firsts: AU 1957 (Chermside), GB 1964 (the Bull Ring), DE 1964 (Main-Taunus-Zentrum),
 * IE 1966 (Stillorgan), BR 1966 (Iguatemi), HK 1966 (Ocean Terminal), FR 1969 (Parly 2),
 * JP 1969 (Tamagawa Takashimaya), NZ 1963 (LynnMall), PH 1985 (SM North EDSA), TR 1988
 * (Galleria Ataköy), ES 1983 (La Vaguada), IN 1999 (Crossroads, Mumbai).
 * Approximation: CA, SE, NL, MX, AR, ZA, CN, KR, SG, RU, PL, IT and the default are best estimates.
 */
export const MALL_FROM = {
  US: 1956, CA: 1955, AU: 1957, NZ: 1963, GB: 1964, IE: 1966, FR: 1969, DE: 1964, NL: 1971, SE: 1965, JP: 1969, BR: 1966,
  MX: 1969, AR: 1988, ZA: 1970, IN: 1999, CN: 1995, KR: 1990, PH: 1985, SG: 1973, HK: 1966, TR: 1988, RU: 1997, PL: 1998,
  ES: 1983, IT: 1990,
};
export const MALL_DEFAULT = 1995;

/**
 * The hypermarket and the big box: Carrefour at Sainte-Geneviève-des-Bois (15 June 1963); Spain
 * (Carrefour, El Prat, 1973); Brazil (Carrefour, São Paulo, 1975); the Walmart Supercenter (1988);
 * E-mart (Seoul, 1993); Carrefour in Beijing (1995); Auchan in Moscow (2002).
 * Approximation: GB (the out-of-town superstore), DE, IT, AR, PT, MX, TR, TW and PL are best estimates.
 */
export const HYPER_FROM = { FR: 1963, BE: 1968, ES: 1973, BR: 1975, AR: 1982, US: 1988, GB: 1972, DE: 1968, IT: 1972, PT: 1985, PL: 1997, CN: 1995, TW: 1989, KR: 1993, MX: 1991, TR: 1993, RU: 2002 };

/**
 * Online shopping, by when ordinary people here began to buy online: Amazon (Seattle, July 1995)
 * and eBay (San Jose, September 1995); Amazon.co.uk and Amazon.de (1998); Rakuten (1997);
 * MercadoLibre (1999); Allegro (1999); bol.com (1999); Ozon (1998); Taobao (2003); Flipkart (2007);
 * Jumia (2012). Approximation: the default, AU, KR, SE and IT are best estimates.
 */
export const ONLINE_FROM = {
  US: 1995, CA: 1999, GB: 1998, IE: 2000, DE: 1998, AT: 2000, FR: 2000, NL: 1999, SE: 2000, IT: 2005, ES: 2005, JP: 1997, KR: 2000,
  CN: 2003, IN: 2007, BR: 1999, MX: 1999, AR: 1999, CL: 1999, CO: 1999, RU: 1998, PL: 1999, AU: 2000, NZ: 2000,
  NG: 2012, KE: 2012, EG: 2012, ZA: 2002,
};
export const ONLINE_DEFAULT = 2008;

/** Where to order from online, by country and year (real firms, by the year each began). */
export function onlineName(cc, y) {
  if (cc === 'US') return y < 2005 ? 'Amazon or eBay, by dial-up' : y < 2012 ? 'Amazon, two days free with Prime' : 'Amazon, on your phone';
  if (cc === 'CN') return y < 2009 ? 'Taobao' : 'Taobao and JD, with the Singles\' Day sale every 11 November';
  if (cc === 'JP') return 'Rakuten or Amazon';
  if (cc === 'IN') return y < 2013 ? 'Flipkart, cash on delivery' : 'Flipkart or Amazon, cash on delivery';
  if (cc === 'RU') return y < 2013 ? 'Ozon' : 'Ozon or Wildberries, to a pick-up point';
  if (cc === 'PL') return 'Allegro';
  if (cc === 'NL') return 'bol.com';
  if (['AR', 'BR', 'MX', 'CL', 'CO', 'UY', 'VE', 'PE'].includes(cc)) return 'MercadoLibre';
  if (['NG', 'KE', 'EG', 'GH', 'CI', 'MA'].includes(cc)) return 'Jumia, paid on delivery';
  if (['GB', 'DE', 'FR', 'IE', 'AT', 'IT', 'ES'].includes(cc)) return y < 2002 ? 'Amazon, for books and CDs, or eBay' : 'Amazon and eBay';
  return 'an online shop';
}

/* ------------------------------------------------------------------ */
/* What the shops were called                                         */
/* ------------------------------------------------------------------ */

/** The everyday market. */
export function marketName(cc, y, soviet) {
  if (soviet) return 'the kolkhoz market (rynok)';
  if (BAZAAR.includes(cc)) return 'the bazaar';
  if (SOUK.includes(cc)) return 'the souk';
  if (WET.includes(cc)) return 'the wet market';
  if (cc === 'MX') return 'the tianguis';
  if (cc === 'BR') return 'the feira';
  if (LATAM.includes(cc)) return 'the mercado';
  if (cc === 'JP') return 'the shōtengai';
  if (cc === 'FR' || cc === 'BE') return 'the marché';
  if (cc === 'DE' || cc === 'AT' || cc === 'CH') return 'the Wochenmarkt';
  if (cc === 'IT') return 'the mercato';
  if (cc === 'ES') return 'the mercado';
  if (cc === 'US') return y < 1900 ? 'the market house' : y < 1985 ? 'the city market' : 'the farmers\' market';
  return 'the market';
}

/** The little shop round the corner (and, in the country, the general store). */
export function cornerName(cc, y, small, regionId) {
  if (['US', 'CA'].includes(cc)) return small || y < 1880 ? 'the general store' : regionId === 'nyc' && y >= 1950 ? 'the bodega' : y < 1965 ? 'the corner grocery' : 'the convenience store';
  if (cc === 'AU') return small && y < 1950 ? 'the general store' : y >= 1932 && y < 1995 ? 'the milk bar' : 'the corner shop';
  if (cc === 'NZ') return small && y < 1950 ? 'the general store' : 'the dairy';
  if (cc === 'GB' || cc === 'IE') return small ? 'the village shop' : 'the corner shop';
  if (cc === 'DE' || cc === 'AT') return regionId === 'berlin' && y >= 1990 ? 'the Späti' : 'the Tante-Emma-Laden';
  if (cc === 'FR' || cc === 'BE') return 'the épicerie';
  if (cc === 'IT') return 'the alimentari';
  if (cc === 'ES') return 'the ultramarinos';
  if (cc === 'PT' || cc === 'BR') return cc === 'BR' ? 'the venda' : 'the mercearia';
  if (cc === 'NL') return 'the kruidenier';
  if (cc === 'JP') return y >= 1974 ? 'the konbini' : 'the neighbourhood shops';
  if (cc === 'KR') return y >= 1989 ? 'the pyeonuijeom' : 'the hole-in-the-wall gage';
  if (['IN', 'PK', 'BD', 'NP'].includes(cc)) return 'the kirana shop';
  if (cc === 'PH') return 'the sari-sari store';
  if (cc === 'MX') return 'the tiendita';
  if (['AR', 'UY'].includes(cc)) return 'the almacén';
  if (['CR', 'HN', 'NI', 'SV', 'GT'].includes(cc)) return 'the pulpería';
  if (LATAM.includes(cc)) return 'the bodega';
  if (cc === 'TR') return 'the bakkal';
  if (cc === 'ZA') return y >= 1980 ? 'the spaza shop' : 'the trading store';
  if (['KE', 'TZ', 'UG'].includes(cc)) return 'the duka';
  return small ? 'the village shop' : 'the corner shop';
}

/** Buying "on the slate": the shopkeeper's book of what each family owed till payday. */
export function slateName(cc) {
  if (['GB', 'IE', 'AU', 'NZ'].includes(cc)) return 'on tick';
  if (['US', 'CA'].includes(cc)) return 'on the book';
  if (['FR', 'BE'].includes(cc)) return 'sur l\'ardoise';
  if (['DE', 'AT', 'CH'].includes(cc)) return 'anschreiben lassen';
  if (cc === 'IT') return 'on the libretto';
  if (['ES', 'PT', 'BR', ...LATAM].includes(cc)) return 'fiado';
  if (['IN', 'PK', 'BD', 'NP'].includes(cc)) return 'udhaar';
  if (cc === 'JP') return 'tsuke';
  return 'on credit';
}
/** Approximation: credit at the shop counter faded in the rich West with the supermarket (about 1970) and lived on elsewhere. */
export const SLATE_UNTIL = { US: 1965, CA: 1965, GB: 1970, IE: 1975, AU: 1970, NZ: 1970, FR: 1970, BE: 1970, DE: 1970, AT: 1970, CH: 1965, NL: 1970, SE: 1960, DK: 1965, NO: 1965, FI: 1965, IT: 1980, ES: 1985, PT: 1990, JP: 1975 };

/* ------------------------------------------------------------------ */
/* Mail order, chains and co-operatives                               */
/* ------------------------------------------------------------------ */

/**
 * The mail-order catalogue: [from, to, name, kidsName?]. Montgomery Ward's single sheet
 * (Chicago, August 1872) and Sears, Roebuck (watches from 1888, the general catalogue from 1893,
 * the Christmas "Wish Book" from 1933, the big book until 1993); Eaton's (1884–1976); Manufrance
 * (1885) and La Redoute (1928); Åhlén & Holm (1899); Quelle (1927–2009) and Otto (1950–2018, in
 * print). Approximation: Britain's agency catalogues (Kays, Freemans, Grattan, Littlewoods) are
 * dated from 1900 to 2010.
 */
export const CATALOGUE = {
  US: [1872, 1993, (y) => (y < 1893 ? 'the Montgomery Ward catalogue' : 'the Sears, Roebuck catalogue'), (y) => (y >= 1933 ? 'the Sears Wish Book' : null)],
  CA: [1884, 1976, () => 'the Eaton\'s catalogue', () => 'the Eaton\'s Christmas catalogue'],
  GB: [1900, 2010, (y) => (y < 1932 ? 'the club catalogue from Kays or Freemans' : 'the Littlewoods or Grattan catalogue, paid weekly to the agent'), () => null],
  DE: [1927, 2018, (y) => (y < 1950 ? 'the Quelle catalogue' : y < 2010 ? 'the Quelle or Otto catalogue' : 'the Otto catalogue'), () => null],
  FR: [1885, 2015, (y) => (y < 1928 ? 'the Manufrance catalogue' : 'La Redoute or Les 3 Suisses'), () => null],
  SE: [1899, 1990, () => 'the Åhlén & Holm catalogue', () => null],
};

/**
 * The chain variety store: [from, to, name]. F. W. Woolworth's five-and-ten (Lancaster,
 * Pennsylvania, 1879; the last American stores closed 1997); Woolworths in Britain (Liverpool,
 * 1909, to January 2009) and Ireland (Dublin, 1914–1984); Woolworth in Germany (Bremen, 1927);
 * Australia's unrelated Woolworths (Sydney, 1924); Coles "nothing over 2/6" (Melbourne, 1914);
 * Prisunic (1931–2003) and Monoprix (1932); the 100-yen shop (Japan, from 1991).
 * Approximation: Canada's Woolworth years and the pound shop / dollar store years are best estimates.
 */
export const CHAIN = {
  US: [[1879, 1989, 'Woolworth\'s five-and-dime'], [1990, 9999, 'the dollar store']],
  GB: [[1909, 2008, 'Woolworths ("Woolies")'], [2009, 9999, 'the pound shop']],
  IE: [[1914, 1984, 'Woolworths']],
  DE: [[1927, 9999, 'Woolworth']],
  CA: [[1907, 1994, 'Woolworth\'s']],
  AU: [[1914, 1923, 'Coles, nothing over two-and-six'], [1924, 9999, 'Woolworths or Coles']],
  FR: [[1931, 2002, 'Prisunic'], [2003, 9999, 'Monoprix']],
  JP: [[1991, 9999, 'the 100-yen shop']],
};

/**
 * The consumers' co-operative: [from, to, name, text]. The Rochdale Equitable Pioneers opened in
 * Toad Lane, Rochdale, on 21 December 1844, with flour, butter, sugar and oatmeal, and the
 * dividend on purchases (the "divi") that a member's number earned. Approximation: the German
 * years skip 1933–45 (the Nazis broke up the co-ops); other countries' first years are the
 * movement's, dated approximately.
 */
export const COOP = {
  GB: [1844, 9999, 'the Co-op'],
  DE: [1870, 9999, 'the Konsum'],
  AT: [1905, 1995, 'the Konsum'],
  CH: [1890, 9999, 'the Migros or the Coop'],
  SE: [1899, 9999, 'the Konsum'],
  DK: [1866, 9999, 'the Brugsen'],
  NO: [1906, 9999, 'the Samvirkelag'],
  FI: [1905, 9999, 'the co-op store'],
  IT: [1854, 9999, 'the Coop'],
  JP: [1921, 9999, 'the seikyō (the consumers\' co-op)'],
};

/* ------------------------------------------------------------------ */
/* Shortage economies                                                 */
/* ------------------------------------------------------------------ */

/**
 * Hard-currency shops in the shortage economies: [from, to, name, how you paid].
 * The GDR's Intershop (1962–90; Forum cheques from 1979); the Soviet Beryozka (certificate shops,
 * c. 1964–92); Poland's Pewex (1972–90); Czechoslovakia's Tuzex (1957–92); China's Friendship
 * Stores (foreign exchange certificates 1980–95); Cuba's dollar shops (the dollar legal 1993–2004).
 * Approximation: the Beryozka's and Bulgaria's Corecom's first years are best estimates.
 */
export const HARD_CURRENCY = {
  DD: [1962, 1990, 'the Intershop', 'West marks from an aunt in the West'],
  SOVIET: [1964, 1991, 'the Beryozka', 'certificates (cheki) from a posting abroad'],
  PL: [1972, 1990, 'Pewex', 'dollars or bony from relatives in Chicago'],
  CZ: [1957, 1992, 'Tuzex', 'Tuzex vouchers (bony), bought on the black market at five to one'],
  SK: [1957, 1992, 'Tuzex', 'Tuzex vouchers (bony)'],
  BG: [1965, 1990, 'Corecom', 'dollars, from somewhere'],
  CN: [1958, 1995, 'the Friendship Store', 'foreign exchange certificates'],
  CU: [1993, 2004, 'the dollar shop', 'dollars sent by family in Miami'],
};

/** What turned up at the shop and sent the street running (the deficit), and what favours were called. */
export function deficitOf(cc, y, dd) {
  if (dd) return { goods: ['bananas', 'oranges for Christmas', 'tinned pineapple', 'real coffee', 'a pair of jeans from Jugendmode'], blat: '"Vitamin B" (Beziehungen)', shop: 'the Kaufhalle' };
  if (SOVIET.includes(cc)) return { goods: y < 1960 ? ['galoshes', 'soap', 'a length of cloth', 'sugar'] : ['Finnish boots', 'Yugoslav shoes', 'toilet paper', 'a Czech wall unit', 'Hungarian chickens', 'tinned crab', 'bananas for New Year'], blat: 'blat', shop: 'the univermag' };
  if (cc === 'PL') return { goods: ['meat', 'toilet paper', 'coffee', 'shoes'], blat: 'znajomości (who you know)', shop: 'the Społem shop' };
  if (cc === 'CZ' || cc === 'SK') return { goods: ['bananas', 'toilet paper', 'jeans', 'a colour television'], blat: 'protekce', shop: 'the Jednota shop' };
  if (cc === 'CN') return { goods: ['a Flying Pigeon bicycle', 'a Butterfly sewing machine', 'a Shanghai wristwatch'], blat: 'guanxi, "going through the back door"', shop: 'the state department store' };
  if (cc === 'CU') return { goods: ['chicken', 'cooking oil', 'soap', 'shoes'], blat: 'sociolismo (a friend in the right place)', shop: 'the bodega' };
  return { goods: ['shoes', 'soap', 'coffee', 'meat'], blat: 'connections', shop: 'the state shop' };
}

/* ------------------------------------------------------------------ */
/* Opening hours and Sunday trading                                   */
/* ------------------------------------------------------------------ */

/**
 * The law of the shop door: { id, text } or null where we have no line for the country.
 * Britain: the Shops Act 1912 (the weekly half-day), the Shops Act 1950 (Sunday closing, with its
 * famous anomalies), the Sunday Trading Act 1994 (large shops six hours, 10 to 6); Scotland never
 * banned Sunday trading. Germany: the Ladenschlussgesetz of 1956 (6.30 on weekdays, 2 on Saturdays
 * but the first "long Saturday" of the month), 8 p.m. on weekdays from November 1996, 8 on Saturdays
 * from 2003, the hours handed to the Länder in 2006; Sunday shut throughout. France: Sunday rest
 * (1906) and the loi Macron (2015). The Netherlands: the Winkeltijdenwet (1996). Japan: the
 * Large-Scale Retail Store Law (1974–2000). America: the blue laws, upheld in McGowan v. Maryland
 * (1961) and repealed state by state. Approximation: German hours before 1956 and America's
 * repeal years (dated 1961–84 as one stretch) are summarised.
 */
export function hoursLine(cc, y, { scot = false, planned = false, dd = false } = {}) {
  if (planned || dd) return { id: 'planned', text: 'Open eight to eight with an hour shut for lunch, a "sanitary day" each month, and the sign that says "closed for stocktaking" just when the delivery comes.' };
  if (cc === 'GB') {
    if (scot) return y >= 1912 ? { id: 'scot', text: 'Scotland never banned Sunday trading; the Sabbath kept most shops shut by custom until the 1980s.' } : null;
    if (y < 1912) return { id: 'gb0', text: 'Shops stay open late every night, latest on Saturday night after the wages are paid; Sunday is shut by custom and the Lord\'s Day Observance Society.' };
    if (y < 1950) return { id: 'gb1', text: 'The Shops Act 1912: a weekly half-day "early closing" for the shop assistants; Sunday shut.' };
    if (y < 1994) return { id: 'gb2', text: 'The Shops Act 1950: shut on Sunday, early closing on a weekday afternoon, and the absurd lists of what may be sold on the Sabbath (a pornographic magazine, but not a Bible).' };
    return { id: 'gb3', text: 'The Sunday Trading Act 1994: big shops may open six hours on a Sunday, between ten and six; the small ones whenever they like.' };
  }
  if (cc === 'DE') {
    if (y < 1900) return null;
    if (y < 1956) return { id: 'de0', text: 'Shops shut in the evening by law (nine o\'clock from 1900, seven from 1919) and all Sunday.' };
    if (y < 1996) return { id: 'de1', text: 'The Ladenschlussgesetz (1956): shut at half past six on weekdays and two on Saturdays, except the "long Saturday" at the start of the month; shut all Sunday.' };
    if (y < 2006) return { id: 'de2', text: 'Shops may stay open till eight on weekdays (since November 1996) and on Saturdays from 2003; never on a Sunday.' };
    return { id: 'de3', text: 'Since 2006 each Land sets the hours: in the cities, open late six days a week; Sunday still shut, as the Constitution\'s day of rest.' };
  }
  if (cc === 'FR') {
    if (y < 1906) return null;
    if (y < 2015) return { id: 'fr0', text: 'The law of Sunday rest (1906): the shops shut on Sunday, the boulangerie open in the morning, and everything shut at lunch.' };
    return { id: 'fr1', text: 'The loi Macron (2015): Sunday opening in tourist zones and on up to twelve Sundays a year elsewhere.' };
  }
  if (cc === 'NL') return y < 1930 ? null : y < 1996 ? { id: 'nl0', text: 'The Winkelsluitingswet: shut at six, shut on Sunday, and one late "koopavond" a week.' } : { id: 'nl1', text: 'The Winkeltijdenwet (1996): open till ten at night, and on Sundays where the town council allows.' };
  if (cc === 'JP') return y < 1974 ? null : y < 2000 ? { id: 'jp0', text: 'The Large-Scale Retail Store Law (1974) holds the big stores back to protect the small shops; the konbini never closes.' } : { id: 'jp1', text: 'The big-store law is gone (2000): out-of-town malls and 24-hour supermarkets, and the shōtengai shutters coming down.' };
  if (cc === 'US') return y < 1961 ? { id: 'us0', text: 'The blue laws: in most states the shops are shut on Sunday by law.' } : y < 1985 ? { id: 'us1', text: 'The blue laws are going state by state (the Supreme Court upheld them in 1961); stores open late, and some never close.' } : { id: 'us2', text: 'Open seven days a week, some of them twenty-four hours (though not in Bergen County, New Jersey, on a Sunday).' };
  return null;
}

/* ------------------------------------------------------------------ */
/* Real openings by city                                              */
/* ------------------------------------------------------------------ */

/**
 * Real openings and closings in the cities the game has, logged in their year to someone living
 * there. r: regionId; y: year; t: text. Approximation (flagged): an opening just outside a city
 * is logged to the city (Rochdale to Manchester, Edina and Roseville to Minneapolis, Southfield and
 * Garden City to Detroit, Le Chesnay to Paris, Oostzaan to Amsterdam, El Prat to Barcelona).
 */
export const OPENINGS = [
  // Paris
  { r: 'paris', y: 1852, t: 'Aristide Boucicaut has turned Le Bon Marché on the rue de Sèvres into something new: fixed prices on tickets, goods you may handle without buying, and your money back if you change your mind.' },
  { r: 'paris', y: 1855, t: 'The Grands Magasins du Louvre have opened beside the rue de Rivoli, for the visitors to the Exposition.' },
  { r: 'paris', y: 1865, t: 'Printemps has opened on the boulevard Haussmann, named for the season and the new.' },
  { r: 'paris', y: 1870, t: 'La Samaritaine has opened by the Pont Neuf.' },
  { r: 'paris', y: 1912, t: 'The Galeries Lafayette have unveiled their great glass dome on the boulevard Haussmann.' },
  { r: 'paris', y: 1969, t: 'Parly 2 has opened at Le Chesnay: the first American-style shopping centre in France, with a car park the size of a village.' },
  { r: 'paris', y: 2005, t: 'La Samaritaine has closed, its building declared unsafe. (It would reopen in 2021.)' },
  // New York
  { r: 'nyc', y: 1846, t: 'A. T. Stewart\'s Marble Palace has opened on Broadway: a dry-goods store of white marble, with ladies shopping unescorted.' },
  { r: 'nyc', y: 1858, t: 'R. H. Macy has opened a fancy dry-goods store on Sixth Avenue at 14th Street, with a red star for a sign.' },
  { r: 'nyc', y: 1902, t: 'Macy\'s has moved to Herald Square, "the world\'s largest store", with wooden escalators.' },
  { r: 'nyc', y: 1913, t: 'The Woolworth Building has opened, the tallest in the world, paid for in nickels and dimes.' },
  { r: 'nyc', y: 1924, t: 'Macy\'s has held a Christmas parade down Broadway on Thanksgiving morning, with animals borrowed from the zoo.' },
  { r: 'nyc', y: 1930, t: 'King Kullen has opened in Jamaica, Queens: a supermarket in an old garage, "the World\'s Greatest Price Wrecker."' },
  // Chicago
  { r: 'chicago', y: 1872, t: 'Aaron Montgomery Ward has mailed his first price list from Chicago: one sheet, 163 items, for farmers tired of the country store\'s prices.' },
  { r: 'chicago', y: 1881, t: 'Marshall Field & Company has opened on State Street: "Give the lady what she wants."' },
  { r: 'chicago', y: 1907, t: 'Marshall Field\'s new State Street store is finished, under a Tiffany dome of favrile glass.' },
  { r: 'chicago', y: 2006, t: 'Marshall Field\'s on State Street has become Macy\'s. People picketed under the clock.' },
  // Minneapolis
  { r: 'minneapolis', y: 1956, t: 'Southdale Center has opened in Edina: Victor Gruen\'s enclosed mall, heated in winter, with a garden court and a birdcage.' },
  { r: 'minneapolis', y: 1962, t: 'The first Target discount store has opened in Roseville.' },
  { r: 'minneapolis', y: 1992, t: 'The Mall of America has opened in Bloomington, with a theme park in the middle.' },
  // Detroit
  { r: 'detroit', y: 1954, t: 'Northland Center has opened in Southfield, built around a Hudson\'s store: a shopping centre with parking for nine thousand cars.' },
  { r: 'detroit', y: 1962, t: 'The first Kmart has opened in Garden City.' },
  { r: 'detroit', y: 1983, t: 'Hudson\'s great downtown store has closed. Everyone goes to the malls now.' },
  // Seattle, the Bay Area, Philadelphia
  { r: 'seattle', y: 1901, t: 'Wallin & Nordstrom have opened a shoe store downtown.' },
  { r: 'seattle', y: 1950, t: 'Northgate has opened north of the city: one of the first shopping centres built for the car.' },
  { r: 'seattle', y: 1995, t: 'Amazon.com has begun selling books online from a warehouse here; a bell rings in the office for each order.' },
  { r: 'sf', y: 1995, t: 'In San Jose a programmer has started AuctionWeb, soon to be eBay; the first thing sold was a broken laser pointer.' },
  { r: 'philadelphia', y: 1876, t: 'John Wanamaker has opened his Grand Depot in an old railway freight shed.' },
  { r: 'philadelphia', y: 1911, t: 'Wanamaker\'s new building has been dedicated, with the great organ played in the Grand Court.' },
  // London
  { r: 'london', y: 1849, t: 'Charles Henry Harrod has taken over a small grocer\'s in Knightsbridge.' },
  { r: 'london', y: 1863, t: 'William Whiteley has opened a draper\'s in Bayswater; he will call himself "the Universal Provider".' },
  { r: 'london', y: 1875, t: 'Arthur Lasenby Liberty has opened a shop on Regent Street selling silks from the East.' },
  { r: 'london', y: 1898, t: 'Harrods has installed a moving staircase; an attendant waits at the top with brandy and smelling salts.' },
  { r: 'london', y: 1909, t: 'Selfridges has opened on Oxford Street (15 March 1909): an American store where you may look without buying.' },
  { r: 'london', y: 1931, t: 'Jack Cohen, who began with a market stall, has opened the first Tesco shop, at Burnt Oak.' },
  { r: 'london', y: 1950, t: 'Sainsbury\'s in Croydon has gone self-service: a wire basket, and the queue at the counter gone.' },
  { r: 'london', y: 1976, t: 'Brent Cross has opened: Britain\'s first free-standing shopping centre, by the North Circular.' },
  { r: 'london', y: 2008, t: 'Westfield London has opened at White City, in the middle of the crash.' },
  // Manchester, Birmingham, Edinburgh, Dublin
  { r: 'manchester', y: 1844, t: 'Up the road in Rochdale, twenty-eight weavers have opened a shop in Toad Lane: flour, butter, sugar, oatmeal, honest weights, and a dividend for the members. The Co-op has begun.' },
  { r: 'manchester', y: 1976, t: 'The Arndale Centre is opening in stages, clad in yellow tiles everyone hates.' },
  { r: 'manchester', y: 1998, t: 'The Trafford Centre has opened beside the motorway, all marble and domes.' },
  { r: 'birmingham', y: 1964, t: 'The Bull Ring Centre has opened: Britain\'s first indoor shopping centre, among the ring roads and underpasses.' },
  { r: 'birmingham', y: 2003, t: 'The new Bullring has opened, with Selfridges in a skin of aluminium discs.' },
  { r: 'edinburgh', y: 1838, t: 'Kennington & Jenner have opened a silk mercer\'s on Princes Street.' },
  { r: 'dublin', y: 1853, t: 'McSwiney, Delany & Co.\'s New Mart has opened on Sackville Street, a purpose-built department store (later Clerys).' },
  { r: 'dublin', y: 1966, t: 'The Stillorgan shopping centre has opened, Ireland\'s first.' },
  { r: 'dublin', y: 2015, t: 'Clerys has closed overnight; the staff were given half an hour\'s notice.' },
  // Berlin
  { r: 'berlin', y: 1897, t: 'Wertheim has opened a store on the Leipziger Platz, a palace of glass and stone.' },
  { r: 'berlin', y: 1907, t: 'The Kaufhaus des Westens (KaDeWe) has opened on the Tauentzienstraße.' },
  { r: 'berlin', y: 1943, t: 'A crashing American bomber has set the KaDeWe on fire.' },
  { r: 'berlin', y: 1950, t: 'The KaDeWe has reopened its upper floors, in the West, a shop window of the Wirtschaftswunder.' },
  { r: 'berlin', y: 1970, east: true, t: 'The Centrum Warenhaus has opened on the Alexanderplatz: the biggest store in the GDR.' },
  { r: 'berlin', y: 1989, t: 'The Wall is open: East Berliners queue at the KaDeWe with their hundred marks of welcome money, for bananas and a look.' },
  // Tokyo
  { r: 'tokyo', y: 1904, t: 'Mitsukoshi, the old Echigoya drapers of Nihonbashi, has declared itself a department store, "like those in America".' },
  { r: 'tokyo', y: 1914, t: 'Mitsukoshi\'s new Nihonbashi building has opened, with Japan\'s first escalator and bronze lions at the door.' },
  { r: 'tokyo', y: 1953, t: 'Kinokuniya in Aoyama has opened as a self-service supermarket, a wire basket and all.' },
  { r: 'tokyo', y: 1969, t: 'The Tamagawa Takashimaya Shopping Center has opened in the suburbs, Japan\'s first.' },
  // Moscow, St Petersburg
  { r: 'moscow', y: 1893, t: 'The Upper Trading Rows have opened on Red Square: a thousand shops under a glass roof.' },
  { r: 'moscow', y: 1908, t: 'Muir & Mirrielees, the Scottish firm, has opened its new store behind the Bolshoi.' },
  { r: 'moscow', y: 1921, t: 'Under the NEP the Upper Trading Rows have opened again as GUM, the State Department Store.' },
  { r: 'moscow', y: 1953, t: 'GUM has reopened as a shop after twenty-three years of offices; queues the length of Red Square.' },
  { r: 'moscow', y: 1957, t: 'Detsky Mir, Children\'s World, has opened on Lubyanka Square, opposite the KGB.' },
  { r: 'stpetersburg', y: 1848, t: 'The Passage has opened on Nevsky Prospekt, a glass-roofed arcade of shops.' },
  { r: 'stpetersburg', y: 1903, t: 'The Eliseyev Emporium has opened on Nevsky Prospekt: oysters, wine and art nouveau.' },
  // China and Hong Kong
  { r: 'shanghai', y: 1917, t: 'Sincere has opened on Nanjing Road, with fixed prices and saleswomen.' },
  { r: 'shanghai', y: 1918, t: 'Wing On has opened across Nanjing Road from Sincere, with a roof garden.' },
  { r: 'shanghai', y: 1936, t: 'The Dah Sun department store has opened on Nanjing Road, with the first escalators in China.' },
  { r: 'shanghai', y: 1953, t: 'The Dah Sun has become the Shanghai No. 1 Department Store, owned by the state.' },
  { r: 'beijing', y: 1955, t: 'The Wangfujing Department Store has opened, the biggest in New China.' },
  { r: 'beijing', y: 1995, t: 'Carrefour has opened a hypermarket: a trolley, and shelves of everything.' },
  { r: 'hangzhou', y: 1999, t: 'A former English teacher and seventeen friends have founded Alibaba in a flat in Hangzhou.' },
  { r: 'hk_island', y: 1850, t: 'Lane Crawford has opened as a ship\'s chandler\'s booth on the waterfront.' },
  { r: 'hk_island', y: 1900, t: 'Sincere has opened on Queen\'s Road Central, the first Chinese-owned department store.' },
  { r: 'hk_island', y: 1907, t: 'Wing On has opened on Des Voeux Road.' },
  { r: 'hk_kowloon', y: 1966, t: 'Ocean Terminal has opened in Tsim Sha Tsui, a shopping centre on a pier.' },
  // Australia, Canada
  { r: 'sydney', y: 1838, t: 'David Jones has opened a draper\'s on George Street.' },
  { r: 'sydney', y: 1924, t: 'Woolworths Stupendous Bargain Basement has opened in the Imperial Arcade.' },
  { r: 'sydney', y: 1959, t: 'Westfield Place has opened at Blacktown, with a car park.' },
  { r: 'melbourne', y: 1911, t: 'Sidney Myer has bought a store on Bourke Street.' },
  { r: 'melbourne', y: 1914, t: 'G. J. Coles has opened in Collingwood: "Nothing over 2/6".' },
  { r: 'melbourne', y: 1960, t: 'Chadstone has opened, the first regional shopping centre in Australia.' },
  { r: 'brisbane', y: 1957, t: 'The Chermside drive-in shopping centre has opened, Australia\'s first.' },
  { r: 'toronto', y: 1869, t: 'Timothy Eaton has opened a dry-goods store on Yonge Street, cash only and fixed prices.' },
  { r: 'toronto', y: 1884, t: 'Eaton\'s has sent out its first mail-order catalogue.' },
  { r: 'toronto', y: 1964, t: 'Yorkdale has opened, the biggest mall in the world.' },
  { r: 'toronto', y: 1977, t: 'The Eaton Centre has opened downtown, with sixty fibreglass Canada geese flying under the glass roof.' },
  { r: 'toronto', y: 1999, t: 'Eaton\'s has gone bankrupt.' },
  // Europe
  { r: 'stockholm', y: 1915, t: 'NK, Nordiska Kompaniet, has opened its new store on Hamngatan.' },
  { r: 'amsterdam', y: 1870, t: 'A haberdasher\'s called De Bijenkorf has opened on the Nieuwendijk.' },
  { r: 'amsterdam', y: 1887, t: 'Albert Heijn has taken over his father\'s grocery in Oostzaan.' },
  { r: 'milan', y: 1877, t: 'The Bocconi brothers have opened Aux Villes d\'Italie, Italy\'s first department store.' },
  { r: 'milan', y: 1917, t: 'The old Bocconi store has reopened as La Rinascente, a name chosen by d\'Annunzio.' },
  { r: 'milan', y: 1957, t: 'Supermarkets Italiani has opened in Viale Regina Giovanna, the first in Italy.' },
  { r: 'madrid', y: 1940, t: 'El Corte Inglés has opened its store on the calle Preciados.' },
  { r: 'madrid', y: 1983, t: 'La Vaguada has opened, Madrid\'s first great shopping centre.' },
  { r: 'barcelona', y: 1973, t: 'Carrefour has opened Spain\'s first hypermarket, at El Prat.' },
  { r: 'vienna', y: 1879, t: 'Gerngross has opened on the Mariahilfer Straße.' },
  { r: 'budapest', y: 1926, t: 'The Corvin department store has opened on Blaha Lujza Square.' },
  { r: 'warsaw', y: 1951, t: 'The Centralny Dom Towarowy has opened on Marszałkowska, the biggest shop in Poland.' },
  { r: 'prague', y: 1939, t: 'Bílá labuť, the White Swan, has opened, all glass walls.' },
  // Elsewhere
  { r: 'seoul', y: 1930, t: 'Mitsukoshi has opened a branch in Gyeongseong, the Japanese colonial capital.' },
  { r: 'seoul', y: 1993, t: 'E-mart has opened in Changdong, Korea\'s first hypermarket.' },
  { r: 'saopaulo', y: 1913, t: 'Casa Mappin has opened, the department store of the coffee rich.' },
  { r: 'saopaulo', y: 1966, t: 'Iguatemi has opened, Brazil\'s first shopping centre.' },
  { r: 'saopaulo', y: 1975, t: 'Carrefour has opened Brazil\'s first hypermarket.' },
  { r: 'cdmx', y: 1891, t: 'El Palacio de Hierro has opened its iron-framed building a block from the Zócalo.' },
];

/**
 * National moments in shopping, logged once to anyone 10 or older living there.
 * where(state) is extra gating (rural only, East Germany only).
 */
export const NATIONAL = [
  { id: 'rfd', cc: 'US', y: 1896, small: true, t: 'Rural Free Delivery: the mail now comes to the farm gate, and the catalogue with it.' },
  { id: 'parcelPost', cc: 'US', y: 1913, t: 'Parcel Post (1 January 1913): the Post Office will carry packages now, and the catalogue houses are swamped.' },
  { id: 'piggly', cc: 'US', y: 1916, t: 'In Memphis a man named Clarence Saunders has opened Piggly Wiggly, a grocery where you serve yourself with a basket and pay on the way out. He patented it.' },
  { id: 'bigBox', cc: 'US', y: 1962, t: 'In one year Walmart, Kmart and Target have all opened their first discount stores.' },
  { id: 'prime', cc: 'US', y: 2005, t: 'Amazon Prime: free two-day shipping for a yearly fee.' },
  { id: 'searsGone', cc: 'US', y: 2018, t: 'Toys "R" Us has shut its American stores and Sears is bankrupt: the retail apocalypse.' },
  { id: 'carrefour', cc: 'FR', y: 1963, t: 'Carrefour has opened an "hypermarché" at Sainte-Geneviève-des-Bois: 2,500 square metres, four hundred parking spaces, and petrol.' },
  { id: 'konbini', cc: 'JP', y: 1974, t: 'The first 7-Eleven in Japan has opened, in Toyosu, Tokyo.' },
  { id: 'taobao', cc: 'CN', y: 2003, t: 'Taobao has opened, an online market free to sellers, haggling by instant message.' },
  { id: 'singles', cc: 'CN', y: 2009, t: 'The first Singles\' Day sale on 11 November: twenty-seven brands, and the start of the biggest shopping day in the world.' },
  { id: 'woolies', cc: 'GB', y: 2009, t: 'Woolworths has closed its last shops (January 2009), after a hundred years: the pick-and-mix is gone.' },
  { id: 'quelle', cc: 'DE', y: 2009, t: 'Quelle is bankrupt; the last catalogue has gone out.' },
  { id: 'currencyUnion', cc: 'DE', y: 1990, dd: true, t: 'The currency union (1 July 1990): overnight the Kaufhalle shelves are full of Western goods and the East German ones are gone, unbought.' },
  { id: 'shockTherapy', cc: 'PL', y: 1990, t: 'The Balcerowicz plan (1 January 1990): prices freed at a stroke, the shelves full and the prices doubled.' },
  { id: 'priceLib', cc: 'RU', y: 1992, t: 'Prices have been freed (2 January 1992): food is back in the shops, at prices nobody can pay. Pensioners sell their belongings on the pavement.' },
];

/** S&H Green Stamps (America, 1896; at their height in the 1960s) and Green Shield Stamps (Britain, 1958–91). Approximation: their end years are when most shops stopped giving them. */
export const STAMPS = { US: [1896, 1985, 'S&H Green Stamps'], GB: [1958, 1991, 'Green Shield Stamps'] };
