/**
 * Orders of their day for countries whose honours changed with their regimes: the Tsar's orders,
 * then the Soviet Union's, then the Russian Federation's; the Ottoman Medjidie and Osmanieh, then a
 * Turkish Republic that gave no orders until 1988; Austria-Hungary's Franz Joseph and Iron Crown;
 * the people's republics' Orders of Labour; Qajar and Pahlavi Iran; royal Egypt's Nile and Ismail;
 * the Kingdom of Yugoslavia's St Sava and the SFRY's Yugoslav Star; Republican China's Golden Grain
 * and Brilliant Jade.
 *
 * periodOrders(cc, y) → a ladder { minAge, order, tiers } for that year, null when the country gave
 * no orders that year, or undefined when it has no period rule here (today's orders apply).
 * A tier: { id, name, min (prestige needed), ribbon, from?, until? } — a tier outside its years is dropped.
 */
import { ORDERS } from './Honours.js';

const R = (...colors) => colors.map((c) => [c, 1]);
const T = (id, name, min, ribbon, from = null, until = null) => ({ id, name, min, ribbon, ...(from != null ? { from } : {}), ...(until != null ? { until } : {}) });
const ladder = (order, tiers, minAge = 30) => ({ minAge, order, tiers });

/* ---------------- Ladders ---------------- */
const IMPERIAL_RUSSIA = ladder('Order of St. Stanislaus', [
  T('stan3', 'Order of St. Stanislaus, 3rd class', 40, R('#c8102e', '#fff', '#c8102e'), 1831),
  T('anna3', 'Order of St. Anna, 3rd class', 80, R('#c8102e', '#f2c94c', '#c8102e')),
  T('vlad4', 'Order of St. Vladimir, 4th class', 130, R('#111', '#c8102e', '#111')),
  T('anna2', 'Order of St. Anna, 2nd class', 170, R('#c8102e', '#f2c94c', '#c8102e')),
  T('stan1', 'Order of St. Stanislaus, 1st class', 210, R('#c8102e', '#fff', '#c8102e'), 1831),
  T('nevsky', 'Order of St. Alexander Nevsky', 250, R('#c8102e')),
  T('andrew', 'Order of St. Andrew the First-Called', 285, R('#1f5fbf')),
]);
const SOVIET = ladder('Order of Lenin', [
  T('labourValour', 'Medal "For Labour Valour"', 40, R('#7a7a7a', '#c8102e', '#7a7a7a'), 1938),
  T('badge', 'Order of the Badge of Honour', 80, R('#e8a5b0', '#fff', '#e8a5b0'), 1935),
  T('redBannerLabour', 'Order of the Red Banner of Labour', 130, R('#1f5fbf', '#c8102e', '#1f5fbf'), 1928),
  T('friendship', 'Order of Friendship of Peoples', 160, R('#f2c94c', '#2a7a3a', '#c8102e'), 1972),
  T('lenin', 'Order of Lenin', 200, R('#c8102e', '#f2c94c', '#c8102e'), 1930),
  T('october', 'Order of the October Revolution', 230, R('#c8102e', '#1f5fbf', '#c8102e'), 1967),
  T('heroSL', 'Hero of Socialist Labour (Hammer and Sickle gold medal)', 270, R('#c8102e'), 1938),
]);
const OTTOMAN = ladder('Order of the Medjidie', [
  T('iftihar', 'Order of Glory (Nişan-ı İftihar)', 60, R('#c8102e', '#2a7a3a'), 1831, 1851),
  T('mec5', 'Order of the Medjidie, 5th class', 40, R('#c8102e', '#2a7a3a', '#c8102e'), 1851),
  T('mec3', 'Order of the Medjidie, 3rd class', 100, R('#c8102e', '#2a7a3a', '#c8102e'), 1851),
  T('osm3', 'Order of Osmanieh, 3rd class', 160, R('#2a7a3a', '#c8102e', '#2a7a3a'), 1862),
  T('osm1', 'Order of Osmanieh, 1st class', 220, R('#2a7a3a', '#c8102e', '#2a7a3a'), 1862),
  T('imtiyaz', 'Order of Distinction (Nişan-ı İmtiyaz)', 280, R('#c8102e'), 1879),
]);
const AUSTRO_HUNGARIAN = (hungary) => ladder('Order of Franz Joseph', [
  T('fjk', 'Knight\'s Cross of the Order of Franz Joseph', 60, R('#c8102e'), 1849),
  T('fjo', 'Officer\'s Cross of the Order of Franz Joseph', 100, R('#c8102e'), 1901),
  T('fjc', 'Commander\'s Cross of the Order of Franz Joseph', 150, R('#c8102e'), 1849),
  T('ic3', 'Order of the Iron Crown, 3rd class', 190, R('#f2c94c', '#1f3f8f', '#f2c94c'), 1816),
  T('leopold', 'Order of Leopold (Knight\'s Cross)', 230, R('#c8102e', '#fff', '#c8102e'), 1808),
  T(hungary ? 'stStephen' : 'ic1', hungary ? 'Order of St. Stephen' : 'Order of the Iron Crown, 1st class', 285, hungary ? R('#2a7a3a', '#c8102e', '#2a7a3a') : R('#f2c94c', '#1f3f8f', '#f2c94c')),
]);
const PEOPLES = (cc, labour, top, hero, from) => ladder(labour, [
  T('labour3', `${labour} (bronze)`, 40, R('#c8102e', '#f2c94c', '#c8102e'), from),
  T('labour1', `${labour} (gold)`, 110, R('#c8102e', '#f2c94c', '#c8102e'), from),
  T('top', top, 200, R('#c8102e'), from),
  T('hero', hero, 270, R('#c8102e'), from + 2),
]);
const SFRY = ladder('Order of Labour', [
  T('labour', 'Order of Labour', 50, R('#c8102e', '#f2c94c', '#c8102e'), 1945),
  T('merits', 'Order of Merits for the People', 110, R('#1f3f8f', '#fff', '#c8102e'), 1945),
  T('republic', 'Order of the Republic', 170, R('#c8102e', '#fff', '#1f3f8f'), 1960),
  T('star', 'Order of the Yugoslav Star', 260, R('#1f3f8f', '#fff', '#c8102e'), 1954),
]);
const YUGOSLAV_KINGDOM = ladder('Order of St. Sava', [
  T('sava5', 'Order of St. Sava, 5th class', 50, R('#fff', '#1f3f8f', '#fff'), 1883),
  T('sava3', 'Order of St. Sava, 3rd class', 120, R('#fff', '#1f3f8f', '#fff'), 1883),
  T('crown', 'Order of the Yugoslav Crown', 170, R('#1f3f8f', '#fff', '#c8102e'), 1930),
  T('eagle', 'Order of the White Eagle', 220, R('#c8102e', '#1f3f8f'), 1883),
  T('karadjordje', 'Order of the Star of Karađorđe', 270, R('#c8102e', '#fff', '#c8102e'), 1904),
]);

/* ---------------- By country and year ---------------- */
const RULES = {
  RU: (y) => (y < 1917 ? IMPERIAL_RUSSIA : y < 1928 ? null : y < 1992 ? SOVIET
    : { ...ORDERS.RU, tiers: ORDERS.RU.tiers.map((t) => ({ ...t, from: { t4: 1992, t3: 1998 }[t.id] ?? 1994 })) }),
  TR: (y) => (y < 1922 ? OTTOMAN : y < 1988 ? null : undefined),
  // Royal Egypt's orders (from the Sultanate of 1914–15); before them, the Ottoman ones.
  EG: (y) => (y < 1915 ? OTTOMAN : y < 1953 ? ladder('Order of the Nile', [
    T('nile5', 'Order of the Nile, 5th class', 50, R('#1f3f8f', '#f2c94c', '#1f3f8f'), 1915),
    T('nile3', 'Order of the Nile, 3rd class', 120, R('#1f3f8f', '#f2c94c', '#1f3f8f'), 1915),
    T('ismail', 'Order of Ismail', 200, R('#c8102e', '#2a7a3a', '#c8102e'), 1915),
    T('muhammadAli', 'Order of Muhammad Ali', 270, R('#1f3f8f', '#f2c94c'), 1915),
  ]) : undefined),
  AT: (y) => (y < 1918 ? AUSTRO_HUNGARIAN(false) : y < 1922 ? null : y < 1938 ? undefined : y < 1952 ? null : undefined),
  HU: (y) => (y < 1918 ? AUSTRO_HUNGARIAN(true) : y < 1922 ? null : y < 1946 ? ladder('Hungarian Order of Merit', [
    T('k', 'Knight\'s Cross of the Hungarian Order of Merit', 60, R('#2a7a3a', '#fff', '#c8102e')), T('o', 'Officer\'s Cross of the Hungarian Order of Merit', 110, R('#2a7a3a', '#fff', '#c8102e')),
    T('c', 'Commander\'s Cross of the Hungarian Order of Merit', 170, R('#2a7a3a', '#fff', '#c8102e')), T('g', 'Grand Cross of the Hungarian Order of Merit', 250, R('#2a7a3a', '#fff', '#c8102e')),
  ]) : y < 1949 ? null : y < 1990 ? PEOPLES('HU', 'Order of Labour', 'Order of the Banner of the Hungarian People\'s Republic', 'Hero of Socialist Labour', 1953)
    : ladder('Hungarian Order of Merit', [
      T('k', 'Knight\'s Cross of the Hungarian Order of Merit', 60, R('#2a7a3a', '#fff', '#c8102e'), 1991), T('o', 'Officer\'s Cross of the Hungarian Order of Merit', 110, R('#2a7a3a', '#fff', '#c8102e'), 1991),
      T('c', 'Commander\'s Cross of the Hungarian Order of Merit', 170, R('#2a7a3a', '#fff', '#c8102e'), 1991), T('g', 'Grand Cross of the Hungarian Order of Merit', 250, R('#2a7a3a', '#fff', '#c8102e'), 1991),
    ])),
  // The First Republic gave its White Lion only to foreigners; Czechoslovakia's own after 1948; the Czech Republic's from 1990.
  CZ: (y) => (y < 1918 ? AUSTRO_HUNGARIAN(false) : y < 1951 ? null : y < 1990 ? ladder('Order of Labour', [
    T('labour', 'Order of Labour', 90, R('#c8102e', '#fff', '#c8102e'), 1951), T('republic', 'Order of the Republic', 160, R('#1f3f8f', '#fff', '#c8102e'), 1951),
    T('gottwald', 'Order of Klement Gottwald', 240, R('#c8102e'), 1953), T('heroSL', 'Hero of Socialist Labour', 270, R('#c8102e'), 1959),
  ]) : ladder('Order of the White Lion', [
    T('merit', 'Medal of Merit', 60, R('#1f3f8f', '#fff', '#c8102e'), 1995), T('tgm', 'Order of Tomáš Garrigue Masaryk', 170, R('#fff', '#c8102e', '#fff'), 1990),
    T('whiteLion', 'Order of the White Lion', 260, R('#c8102e', '#fff', '#c8102e'), 1994),
  ])),
  // Poland: none under the partitions; the Second Republic's orders from 1921; the People's Republic's from 1949.
  PL: (y) => (y < 1921 ? null : y < 1944 ? { ...ORDERS.PL, tiers: ORDERS.PL.tiers.map((t) => ({ ...t, from: /Gold Cross of Merit/.test(t.name) ? 1923 : 1921 })) }
    : y < 1990 ? ladder('Order of Polonia Restituta', [
      T('cross', 'Gold Cross of Merit', 40, R('#c8102e', '#fff', '#c8102e')), T('polRest', 'Order of Polonia Restituta (Knight\'s Cross)', 90, R('#c8102e', '#fff', '#c8102e')),
      T('banner', 'Order of the Banner of Labour (2nd class)', 140, R('#c8102e'), 1949), T('builders', 'Order of the Builders of People\'s Poland', 240, R('#c8102e', '#fff'), 1949),
    ]) : { ...ORDERS.PL, tiers: ORDERS.PL.tiers.map((t) => (/White Eagle/.test(t.name) ? { ...t, from: 1992 } : t)) }),
  // Qajar Iran's Lion and Sun; Pahlavi Iran's Homayoun and Taj (1939); the Islamic Republic's orders (codified 1990).
  IR: (y) => (y < 1979 ? ladder(y < 1939 ? 'Order of the Lion and the Sun' : 'Order of Homayoun', [
    T('ls4', 'Order of the Lion and the Sun, 4th class', 60, R('#2a7a3a', '#fff', '#c8102e'), null, 1939),
    T('ls2', 'Order of the Lion and the Sun, 2nd class', 150, R('#2a7a3a', '#fff', '#c8102e'), null, 1939),
    T('ls1', 'Order of the Lion and the Sun, 1st class', 230, R('#2a7a3a', '#fff', '#c8102e'), null, 1939),
    T('hom3', 'Order of Homayoun, 3rd class', 80, R('#c8102e', '#2a7a3a', '#c8102e'), 1939),
    T('hom1', 'Order of Homayoun, 1st class', 170, R('#c8102e', '#2a7a3a', '#c8102e'), 1939),
    T('taj1', 'Order of the Crown (Taj), 1st class', 250, R('#1f3f8f', '#f2c94c', '#1f3f8f'), 1939),
  ]) : y < 1990 ? null : undefined),
  // Bulgaria: the Tsardom's orders (to 1946), the People's Republic's, then the Stara Planina and its restored orders.
  BG: (y) => (y < 1878 ? undefined : y < 1946 ? ladder('Order of Civil Merit', [
    T('civil5', 'Order of Civil Merit, 5th class', 50, R('#fff', '#2a7a3a', '#c8102e'), 1891), T('civil3', 'Order of Civil Merit, 3rd class', 120, R('#fff', '#2a7a3a', '#c8102e'), 1891),
    T('alexander', 'Order of St. Alexander', 220, R('#c8102e'), 1881),
  ]) : y < 1990 ? PEOPLES('BG', 'Order of Labour', 'Order of Georgi Dimitrov', 'Hero of Socialist Labour', 1948) : ladder('Order of the Stara Planina', [
    T('civil', 'Order of Civil Merit', 60, R('#fff', '#2a7a3a', '#c8102e'), 1991), T('madara', 'Order of the Madara Horseman', 120, R('#1f3f8f', '#fff'), 1966),
    T('stara', 'Order of the Stara Planina', 230, R('#fff', '#2a7a3a', '#c8102e'), 1966), T('alexander', 'Order of St. Alexander', 260, R('#c8102e'), 1992),
  ])),
  RS: (y) => (y < 1883 ? undefined : y < 1945 ? YUGOSLAV_KINGDOM : y < 1992 ? SFRY : y < 2009 ? ladder('Order of the Yugoslav Star', [
    T('njegos', 'Order of Njegoš', 120, R('#c8102e', '#1f3f8f'), 1998), T('star', 'Order of the Yugoslav Star', 240, R('#1f3f8f', '#fff', '#c8102e'), 1998),
  ]) : ladder('Order of the Republic of Serbia', [
    T('sretenje', 'Order of Sretenje', 90, R('#c8102e', '#1f3f8f', '#fff'), 2009), T('karadjordje', 'Order of the Star of Karađorđe', 170, R('#c8102e', '#fff', '#c8102e'), 2009),
    T('republic', 'Order of the Republic of Serbia', 250, R('#c8102e', '#1f3f8f', '#fff'), 2009),
  ])),
  // The other republics of the SFRY wore its orders from 1945 to their independence.
  HR: (y) => (y >= 1945 && y < 1992 ? SFRY : undefined),
  SI: (y) => (y >= 1945 && y < 1992 ? SFRY : undefined),
  BA: (y) => (y >= 1945 && y < 1992 ? SFRY : undefined),
  MK: (y) => (y >= 1945 && y < 1992 ? SFRY : undefined),
  ME: (y) => (y >= 1945 && y < 1992 ? SFRY : undefined),
  // Cuba's republican orders (Céspedes 1926, Finlay 1928) and the revolution's (Playa Girón 1961, José Martí 1972).
  CU: (y) => (y < 1926 ? null : ladder(y < 1959 ? 'Order of Carlos Manuel de Céspedes' : 'Order of José Martí', [
    T('finlay', 'Order of Carlos J. Finlay', 90, R('#f2c94c', '#1f3f8f'), 1928),
    T('cespedes', 'Order of Carlos Manuel de Céspedes', 190, R('#1f3f8f', '#fff', '#c8102e'), 1926, 1959),
    T('giron', 'Order of Playa Girón', 220, R('#c8102e', '#1f3f8f'), 1961),
    T('marti', 'Order of José Martí', 260, R('#1f3f8f', '#fff', '#c8102e'), 1972),
  ])),
  // China: the Beiyang government's Golden Grain (1912–29), the Nationalists' Brilliant Jade and Propitious
  // Clouds, then the People's Republic's model workers and, from 2016, its state honours.
  CN: (y) => (y < 1912 ? null : y < 1929 ? ladder('Order of the Precious Brilliant Golden Grain', [
    T('grain5', 'Order of the Golden Grain, 5th class', 50, R('#f2c94c', '#c8102e')), T('grain3', 'Order of the Golden Grain, 3rd class', 130, R('#f2c94c', '#c8102e')),
    T('grain1', 'Order of the Golden Grain, 1st class', 230, R('#f2c94c', '#c8102e')),
  ]) : y < 1949 ? ladder('Order of Brilliant Jade', [
    T('clouds', 'Order of Propitious Clouds', 90, R('#1f3f8f', '#fff'), 1941), T('star', 'Order of the Brilliant Star', 150, R('#c8102e', '#fff'), 1941),
    T('jade', 'Order of Brilliant Jade', 260, R('#2a7a3a', '#fff'), 1933),
  ]) : { ...ORDERS.CN, tiers: ORDERS.CN.tiers.map((t) => ({ ...t, from: { modelWorker: 1950, mayDay: 1955, honoraryTitle: 2016, republicMedal: 2016 }[t.id] ?? t.from })) }),
};

/** The orders of this country in this year (see the header). */
export function periodOrders(cc, y) {
  const rule = RULES[cc];
  if (!rule) return undefined;
  const l = rule(y);
  if (!l) return l;
  const tiers = l.tiers.filter((t) => !(t.from > y) && !(t.until <= y));
  return tiers.length ? { ...l, tiers } : null;
}

/** Japan's women received the Order of the Precious Crown, not the Rising Sun, until 2003. */
export function preciousCrown(ladderOf, y) {
  if (y >= 2003 || !ladderOf?.tiers) return ladderOf;
  const classes = ['8th', '6th', '4th', '3rd', '1st'];
  return { ...ladderOf, order: 'Order of the Precious Crown', tiers: ladderOf.tiers.map((t, i) => ({ ...t, id: `pc_${t.id}`, name: `Order of the Precious Crown, ${classes[Math.min(i, classes.length - 1)]} class`, ribbon: R('#f2c94c', '#fff', '#f2c94c') })) };
}
