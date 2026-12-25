/**
 * The cars of their day, by country and era, and the rules of the road as they came in.
 *
 *   Models      the car a generic "new sedan" or "used beater" actually was: a Ford Model T in
 *               Ohio in 1915, an Austin Seven in 1920s Britain, a Beetle in 1950s Germany, a
 *               Trabant in Saxony (after a wait of a decade), a Zhiguli in Moscow (about four
 *               years' pay), an Ambassador in Delhi, a Holden in Sydney, a Fusca in São Paulo.
 *               What it cost is told against a year's pay (wording, never a dollar sum, so the
 *               game's money conversion leaves it alone).
 *   Seat belts  compulsory in the front: Victoria (Australia) first, 1970; Britain only from 1983;
 *               New York the first American state, 1984.
 *   Drink       a legal limit: Norway 1936, Indiana 1939, Sweden 1941, Victoria 1966, Britain's
 *               breathalyser 1967, Canada 1969, France 1970, West Germany 1973.
 *   Motorways   the autostrada Milan–Varese 1924, Cologne–Bonn 1932, the Pennsylvania Turnpike
 *               1940, the Preston bypass 1958 and the M1 1959, the Meishin Expressway 1963.
 *
 *   carModelFor(state, typeId, rollFn?)  roadLawsNow(state)  motorwayHere(state)
 */
import { yearNow } from '../world/Eras.js';
import { regionOf } from '../life/Regions.js';

const cc = (state) => state.character?.countryId ?? 'US';
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'KG', 'TJ', 'TM', 'MD', 'EE', 'LV', 'LT'];
const YUGO = ['RS', 'HR', 'SI', 'BA', 'MK', 'ME', 'XK'];
/** Eastern German states (the GDR, 1949–90). Approximation: Berlin counts as the West. */
const EAST_DE = ['DE-SN', 'DE-TH', 'DE-ST', 'DE-BB', 'DE-MV'];

/** Which kind of car a vehicle type is, for choosing its model. */
export const KIND_OF = {
  motorCar: 'family', beater: 'small', usedSedan: 'family', sedan: 'family', luxury: 'luxury', sports: 'sports', supercar: 'sports',
  pickup: 'truck', suv: 'suv', minivan: 'minivan', ev: 'ev',
};

/**
 * where: country ids (or 'EAST_DE'); from/until: the years it was sold new there (until exclusive);
 * kind; cost: what it cost against pay (real launch prices, described); note: a line of its story.
 * Listed most specific first: the first match for the place, year and kind wins.
 */
export const CAR_MODELS = [
  // The United States (and Canada)
  { id: 'modelT', name: 'Ford Model T', where: ['US', 'CA'], from: 1908, until: 1916, kind: ['family', 'small'], cost: '850 dollars at its launch in 1908: more than a year\'s pay for most workers', note: 'Any colour so long as it\'s black (from 1914).' },
  { id: 'modelTlate', name: 'Ford Model T', where: ['US', 'CA'], from: 1916, until: 1928, kind: ['family', 'small'], cost: '360 dollars in 1916 and 260 by 1925, off the moving assembly line: a few months\' pay', note: 'Fifteen million were built; half the cars in America were Tin Lizzies.' },
  { id: 'modelA', name: 'Ford Model A', where: ['US', 'CA'], from: 1928, until: 1932, kind: ['family', 'small'], cost: 'under 500 dollars', note: 'Ford shut every plant for six months to retool for it.' },
  { id: 'chevMaster', name: 'Chevrolet Master', where: ['US', 'CA'], from: 1933, until: 1943, kind: ['family', 'small'], note: 'No new cars at all were built for civilians from 1942 to 1945.' },
  { id: 'belAir', name: 'Chevrolet Bel Air', where: ['US', 'CA'], from: 1950, until: 1976, kind: ['family'], note: 'Chrome, fins and a bench seat for six.' },
  { id: 'beetleUS', name: 'Volkswagen Beetle', where: ['US', 'CA'], from: 1955, until: 1980, kind: ['small'], cost: 'about 1,500 dollars: the cheapest new car on the lot', note: '"Think small," said the advertisements.' },
  { id: 'civicUS', name: 'Honda Civic', where: ['US', 'CA'], from: 1980, until: 9999, kind: ['small'], note: 'After the oil shocks, Americans bought small Japanese cars by the million.' },
  { id: 'camry', name: 'Toyota Camry', where: ['US', 'CA'], from: 1983, until: 9999, kind: ['family'], note: 'For years the best-selling car in America.' },
  { id: 'cadillac', name: 'Cadillac', where: ['US', 'CA'], from: 1905, until: 9999, kind: ['luxury'], note: 'The Standard of the World, said the badge.' },
  { id: 'mustang', name: 'Ford Mustang', where: ['US', 'CA'], from: 1964, until: 9999, kind: ['sports'], cost: '2,368 dollars at its launch in 1964: about half a year\'s average pay', note: 'A million sold in its first eighteen months.' },
  { id: 'corvette', name: 'Chevrolet Corvette', where: ['US', 'CA'], from: 1953, until: 1964, kind: ['sports'], note: 'America\'s sports car, in fibreglass.' },
  { id: 'fseries', name: 'Ford F-Series pickup', where: ['US', 'CA'], from: 1948, until: 9999, kind: ['truck'], note: 'America\'s best-selling vehicle for decades.' },
  { id: 'caravan', name: 'Dodge Caravan', where: ['US', 'CA'], from: 1984, until: 9999, kind: ['minivan'], note: 'The minivan that ended the station wagon.' },
  { id: 'explorer', name: 'Ford Explorer', where: ['US', 'CA'], from: 1991, until: 9999, kind: ['suv'] },
  { id: 'jeepXJ', name: 'Jeep Cherokee', where: ['US', 'CA'], from: 1984, until: 1991, kind: ['suv'] },
  { id: 'model3', name: 'Tesla Model 3', where: ['US', 'CA'], from: 2017, until: 9999, kind: ['ev'] },
  { id: 'modelS', name: 'Tesla Model S', where: ['US', 'CA'], from: 2012, until: 2017, kind: ['ev'] },
  // Britain and Ireland
  { id: 'austin7', name: 'Austin Seven', where: ['GB', 'IE'], from: 1922, until: 1940, kind: ['small', 'family'], cost: '165 pounds in 1922, falling to 118 by the 1930s: about half a year\'s pay for a working man', note: 'The car that put Britain\'s middle class on the road.' },
  { id: 'morrisMinor', name: 'Morris Minor', where: ['GB', 'IE', 'NZ'], from: 1948, until: 1972, kind: ['family'], note: 'The first British car to sell a million.' },
  { id: 'mini', name: 'Austin Mini', where: ['GB', 'IE'], from: 1959, until: 2001, kind: ['small'], cost: '497 pounds at its launch in 1959: under a year\'s pay', note: 'Ten feet long, four seats, front-wheel drive: a Mini.' },
  { id: 'cortina', name: 'Ford Cortina', where: ['GB', 'IE'], from: 1962, until: 1983, kind: ['family'], note: 'The company car of the 1970s rep.' },
  { id: 'sierra', name: 'Ford Sierra', where: ['GB', 'IE'], from: 1983, until: 1994, kind: ['family'] },
  { id: 'focus', name: 'Ford Focus', where: ['GB', 'IE'], from: 1998, until: 9999, kind: ['family', 'small'] },
  { id: 'rolls', name: 'Rolls-Royce', where: ['GB', 'IE'], from: 1906, until: 9999, kind: ['luxury'], note: 'The Silver Ghost, 1907: "the best car in the world".' },
  { id: 'etype', name: 'Jaguar E-Type', where: ['GB', 'IE'], from: 1961, until: 1975, kind: ['sports'] },
  { id: 'mgb', name: 'MG', where: ['GB', 'IE'], from: 1924, until: 1961, kind: ['sports'] },
  { id: 'landRover', name: 'Land Rover', where: ['GB', 'IE', 'ZA', 'KE', 'AU', 'NZ'], from: 1948, until: 9999, kind: ['truck', 'suv'], note: 'Designed on a beach in Anglesey, sketched in the sand.' },
  // Germany: West and East
  { id: 'trabant', name: 'Trabant', where: ['EAST_DE'], from: 1957, until: 1991, kind: ['small', 'family'], cost: 'some 8,000 marks, about a year and a half\'s pay, after a wait of ten years or more on the list', note: 'Duroplast body, two-stroke engine, a plume of blue smoke.' },
  { id: 'wartburg', name: 'Wartburg', where: ['EAST_DE'], from: 1956, until: 1991, kind: ['luxury'], note: 'The East German car you got with connections.' },
  { id: 'laubfrosch', name: 'Opel Laubfrosch', where: ['DE', 'AT'], from: 1924, until: 1932, kind: ['small', 'family'], note: 'Germany\'s first car off an assembly line, painted green: the "tree frog".' },
  { id: 'kaefer', name: 'Volkswagen Käfer (Beetle)', where: ['DE', 'AT', 'NL', 'BE', 'CH', 'DK', 'SE', 'NO'], from: 1949, until: 1979, kind: ['small', 'family'], cost: 'about 4,000 marks in the 1950s: most of a year\'s pay', note: 'The car of the Wirtschaftswunder.' },
  { id: 'golf', name: 'Volkswagen Golf', where: ['DE', 'AT', 'NL', 'BE', 'CH', 'DK'], from: 1974, until: 9999, kind: ['small', 'family'] },
  { id: 'mercedes', name: 'Mercedes-Benz', where: ['DE', 'AT', 'CH'], from: 1926, until: 9999, kind: ['luxury'] },
  { id: 'p911', name: 'Porsche 911', where: ['DE', 'AT', 'CH'], from: 1964, until: 9999, kind: ['sports'] },
  { id: 'p356', name: 'Porsche 356', where: ['DE', 'AT', 'CH'], from: 1948, until: 1964, kind: ['sports'] },
  // France
  { id: 'citroenA', name: 'Citroën Type A', where: ['FR', 'BE'], from: 1919, until: 1934, kind: ['family', 'small'], note: 'Europe\'s first mass-produced car.' },
  { id: 'traction', name: 'Citroën Traction Avant', where: ['FR', 'BE'], from: 1934, until: 1957, kind: ['family'] },
  { id: '2cv', name: 'Citroën 2CV', where: ['FR', 'BE', 'PT'], from: 1949, until: 1991, kind: ['small'], cost: 'about a year\'s pay, after a waiting list of years in the early 1950s', note: 'Built to carry two farmers and a basket of eggs across a ploughed field.' },
  { id: 'r4', name: 'Renault 4', where: ['FR', 'BE', 'ES', 'PT'], from: 1962, until: 1993, kind: ['family', 'small'] },
  { id: 'p205', name: 'Peugeot 205', where: ['FR', 'BE'], from: 1983, until: 1999, kind: ['small', 'family'] },
  { id: 'clio', name: 'Renault Clio', where: ['FR', 'BE'], from: 1990, until: 9999, kind: ['small', 'family'] },
  { id: 'ds', name: 'Citroën DS', where: ['FR', 'BE'], from: 1955, until: 1976, kind: ['luxury'], note: 'The "goddess": hydropneumatic suspension, a nose like a shark.' },
  // Italy, Spain
  { id: 'topolino', name: 'Fiat 500 Topolino', where: ['IT'], from: 1936, until: 1955, kind: ['small', 'family'] },
  { id: 'fiat500', name: 'Fiat 500', where: ['IT'], from: 1957, until: 1976, kind: ['small', 'family'], cost: 'about 490,000 lire at its launch in 1957: most of a year\'s pay for a factory worker', note: 'Three metres long: Italy took to the road in it.' },
  { id: 'panda', name: 'Fiat Panda', where: ['IT'], from: 1980, until: 9999, kind: ['small', 'family'] },
  { id: 'ferrari', name: 'Ferrari', where: ['IT'], from: 1947, until: 9999, kind: ['sports'] },
  { id: 'lancia', name: 'Lancia', where: ['IT'], from: 1908, until: 9999, kind: ['luxury'] },
  { id: 'seat600', name: 'SEAT 600', where: ['ES'], from: 1957, until: 1974, kind: ['small', 'family'], note: 'The car of Spain\'s "economic miracle".' },
  { id: 'seatIbiza', name: 'SEAT Ibiza', where: ['ES'], from: 1984, until: 9999, kind: ['small', 'family'] },
  // Scandinavia
  { id: 'pv444', name: 'Volvo PV444', where: ['SE', 'NO', 'FI'], from: 1947, until: 1959, kind: ['family'] },
  { id: 'amazon', name: 'Volvo Amazon', where: ['SE', 'NO', 'FI'], from: 1956, until: 1971, kind: ['family'], note: 'The first car sold with front seat belts fitted as standard (1959).' },
  { id: 'saab92', name: 'Saab 92', where: ['SE'], from: 1949, until: 1957, kind: ['small'] },
  { id: 'volvo240', name: 'Volvo 240', where: ['SE', 'NO', 'FI', 'DK'], from: 1974, until: 1994, kind: ['family'] },
  // The Soviet bloc
  { id: 'pobeda', name: 'GAZ-M20 Pobeda', where: SOVIET, from: 1946, until: 1959, kind: ['family', 'luxury'], note: '"Victory": mostly for officials and taxi parks.' },
  { id: 'moskvich', name: 'Moskvich', where: SOVIET, from: 1946, until: 1970, kind: ['small'] },
  { id: 'volga', name: 'GAZ-21 Volga', where: SOVIET, from: 1956, until: 1971, kind: ['luxury'], note: 'The car a Party man or a taxi driver drove.' },
  { id: 'zhiguli', name: 'VAZ-2101 Zhiguli', where: SOVIET, from: 1970, until: 1989, kind: ['family', 'small'], cost: '5,500 roubles in 1970: about four years\' pay, after years on the waiting list at work', note: 'A Fiat 124, rebuilt in Togliatti; abroad it was sold as the Lada.' },
  { id: 'niva', name: 'Lada Niva', where: SOVIET, from: 1977, until: 9999, kind: ['suv', 'truck'] },
  { id: 'samara', name: 'Lada Samara', where: SOVIET, from: 1989, until: 2014, kind: ['family', 'small'] },
  { id: 'fiat126p', name: 'Polski Fiat 126p', where: ['PL'], from: 1973, until: 2001, kind: ['small', 'family'], cost: 'some 69,000 złoty in 1973: about two years\' pay', note: 'The "Maluch", the little one.' },
  { id: 'dacia1300', name: 'Dacia 1300', where: ['RO', 'MD'], from: 1969, until: 2005, kind: ['small', 'family'], note: 'A Renault 12 built in Pitești; years on the waiting list.' },
  { id: 'skoda', name: 'Škoda', where: ['CZ', 'SK'], from: 1946, until: 9999, kind: ['small', 'family'] },
  { id: 'fica', name: 'Zastava 750 "Fića"', where: YUGO, from: 1955, until: 1980, kind: ['small', 'family'] },
  { id: 'yugo', name: 'Yugo', where: YUGO, from: 1980, until: 2008, kind: ['small', 'family'] },
  { id: 'trabantHU', name: 'Trabant (imported from East Germany)', where: ['HU', 'BG'], from: 1960, until: 1991, kind: ['small', 'family'] },
  { id: 'ladaHU', name: 'Lada (imported from the Soviet Union)', where: ['HU', 'BG', 'CU', 'MN'], from: 1971, until: 1992, kind: ['family'] },
  // Asia
  { id: 'datsun', name: 'Datsun', where: ['JP'], from: 1932, until: 1958, kind: ['small', 'family'] },
  { id: 'subaru360', name: 'Subaru 360', where: ['JP'], from: 1958, until: 1971, kind: ['small'], note: 'The "ladybug": Japan\'s first people\'s car.' },
  { id: 'corolla', name: 'Toyota Corolla', where: ['JP'], from: 1966, until: 9999, kind: ['family', 'small'], cost: 'about 430,000 yen in 1966: roughly a year\'s pay', note: 'In time the best-selling car in the world.' },
  { id: 'crown', name: 'Toyota Crown', where: ['JP'], from: 1955, until: 9999, kind: ['luxury'] },
  { id: 'fairladyZ', name: 'Nissan Fairlady Z', where: ['JP'], from: 1969, until: 9999, kind: ['sports'] },
  { id: 'prius', name: 'Toyota Prius', where: ['JP'], from: 1997, until: 9999, kind: ['ev'] },
  { id: 'pony', name: 'Hyundai Pony', where: ['KR'], from: 1975, until: 1991, kind: ['small', 'family'], note: 'Korea\'s first car of its own.' },
  { id: 'sonata', name: 'Hyundai Sonata', where: ['KR'], from: 1985, until: 9999, kind: ['family', 'luxury'] },
  { id: 'ambassador', name: 'Hindustan Ambassador', where: ['IN'], from: 1958, until: 2015, kind: ['family', 'luxury'], cost: 'many years\' pay for most Indians, after a wait on the list', note: 'A Morris Oxford built in Uttarpara: the car of ministers and taxi drivers.' },
  { id: 'padmini', name: 'Premier Padmini', where: ['IN'], from: 1964, until: 2001, kind: ['small'] },
  { id: 'maruti800', name: 'Maruti 800', where: ['IN'], from: 1983, until: 2015, kind: ['small'], cost: '47,500 rupees at its launch in 1983: still a few years\' pay for a clerk', note: 'The car that put India\'s middle class on the road.' },
  { id: 'nano', name: 'Tata Nano', where: ['IN'], from: 2009, until: 2019, kind: ['small'], cost: 'one lakh rupees: the cheapest car in the world' },
  { id: 'redflag', name: 'Hongqi (Red Flag) limousine', where: ['CN'], from: 1958, until: 9999, kind: ['luxury'], note: 'For Party leaders only.' },
  { id: 'santana', name: 'Shanghai-Volkswagen Santana', where: ['CN'], from: 1985, until: 2013, kind: ['family'], note: 'Most went to work units and taxi firms; private cars came in the 1990s.' },
  { id: 'geely', name: 'Geely', where: ['CN'], from: 1998, until: 9999, kind: ['small'] },
  { id: 'byd', name: 'BYD', where: ['CN'], from: 2010, until: 9999, kind: ['ev'] },
  // Australasia, the Americas, elsewhere
  { id: 'holdenFX', name: 'Holden 48-215 ("FX")', where: ['AU'], from: 1948, until: 1954, kind: ['family'], cost: 'about 760 pounds: nearly two years\' average pay', note: '"Australia\'s own car", launched by Prime Minister Chifley.' },
  { id: 'holden', name: 'Holden', where: ['AU'], from: 1954, until: 1978, kind: ['family'] },
  { id: 'commodore', name: 'Holden Commodore', where: ['AU'], from: 1978, until: 2018, kind: ['family'] },
  { id: 'falconAU', name: 'Ford Falcon', where: ['AU'], from: 1960, until: 2017, kind: ['family'] },
  { id: 'fusca', name: 'Volkswagen Fusca', where: ['BR'], from: 1959, until: 1987, kind: ['small', 'family'] },
  { id: 'gol', name: 'Volkswagen Gol', where: ['BR'], from: 1980, until: 2023, kind: ['small', 'family'], note: 'From 1979 Brazil\'s cars could run on sugar-cane ethanol.' },
  { id: 'vocho', name: 'Volkswagen Sedán ("Vocho")', where: ['MX'], from: 1967, until: 2004, kind: ['small', 'family'], note: 'The last Beetle came off the line in Puebla in 2003.' },
  { id: 'tsuru', name: 'Nissan Tsuru', where: ['MX'], from: 1984, until: 2018, kind: ['family'] },
  { id: 'falconAR', name: 'Ford Falcon', where: ['AR'], from: 1962, until: 1992, kind: ['family'] },
  { id: 'fitito', name: 'Fiat 600 ("Fitito")', where: ['AR', 'UY'], from: 1960, until: 1983, kind: ['small'] },
  { id: 'paykan', name: 'Paykan', where: ['IR'], from: 1967, until: 2006, kind: ['family'], note: 'A Hillman Hunter built in Tehran: Iran\'s car for forty years.' },
  { id: 'anadol', name: 'Anadol', where: ['TR'], from: 1966, until: 1985, kind: ['family'] },
  { id: 'sahin', name: 'Tofaş Şahin', where: ['TR'], from: 1985, until: 2003, kind: ['family'] },
  { id: 'nasr', name: 'Nasr (an Egyptian-built Fiat)', where: ['EG'], from: 1960, until: 2009, kind: ['small', 'family'] },
  { id: 'beetleZA', name: 'Volkswagen Beetle (built in Uitenhage)', where: ['ZA'], from: 1951, until: 1980, kind: ['small', 'family'] },
  // Anywhere: the exports that went everywhere.
  { id: 'modelTany', name: 'Ford Model T', where: '*', from: 1909, until: 1928, kind: ['family', 'small'], note: 'Shipped and assembled the world over.' },
  { id: 'beetleAny', name: 'Volkswagen Beetle', where: '*', from: 1950, until: 1980, kind: ['small', 'family'] },
  { id: 'hilux', name: 'Toyota Hilux', where: '*', from: 1968, until: 9999, kind: ['truck'] },
  { id: 'landCruiser', name: 'Toyota Land Cruiser', where: '*', from: 1955, until: 9999, kind: ['suv'] },
  { id: 'corollaAny', name: 'Toyota Corolla', where: '*', from: 1970, until: 9999, kind: ['family', 'small'] },
  { id: 'leaf', name: 'Nissan Leaf', where: '*', from: 2010, until: 9999, kind: ['ev'] },
  { id: 'mercedesAny', name: 'Mercedes-Benz', where: '*', from: 1926, until: 9999, kind: ['luxury'] },
  { id: 'porscheAny', name: 'Porsche', where: '*', from: 1950, until: 9999, kind: ['sports'] },
];

const placeMatches = (m, state) => {
  const c = cc(state);
  // Behind the Iron Curtain (and in Mao's China) the world's exports weren't on sale.
  if (m.where === '*') return !planned(state);
  if (m.where.includes('EAST_DE')) return eastNow(state);
  // In the GDR, the West German cars weren't for sale.
  return m.where.includes(c) && !eastNow(state);
};
const PLANNED = [...SOVIET, 'PL', 'RO', 'CZ', 'SK', 'HU', 'BG', 'AL', 'CU', 'KP', ...YUGO];
const planned = (state) => { const y = yearNow(state); const c = cc(state); return eastNow(state) || (PLANNED.includes(c) && y >= 1946 && y < 1991 && !(c === 'CU' && y < 1960)) || (c === 'CN' && y >= 1950 && y < 1985) || (c === 'KP' && y >= 1946); };
const regionStateOf = (state) => regionOf(state)?.state ?? null;
const eastNow = (state) => { const y = yearNow(state); return cc(state) === 'DE' && y >= 1949 && y < 1991 && EAST_DE.includes(regionStateOf(state)); };

/** Models on sale here and now for a kind of car, most specific first. */
export function modelsNow(state, kind) {
  const y = yearNow(state);
  const all = CAR_MODELS.filter((m) => y >= m.from && y < m.until && m.kind.includes(kind) && placeMatches(m, state));
  const local = all.filter((m) => m.where !== '*');
  return local.length ? local : all;
}
/** The model a vehicle of this type would be (null for horses, boats and aircraft). */
export function carModelFor(state, typeId, pick = (list) => list[0]) {
  const kind = KIND_OF[typeId];
  if (!kind) return null;
  const list = modelsNow(state, kind);
  return list.length ? pick(list) : null;
}
export const modelById = (id) => CAR_MODELS.find((m) => m.id === id) ?? null;

/* ------------------------------------------------------------------ */
/* Rules of the road                                                   */
/* ------------------------------------------------------------------ */
/** Front seat belts made compulsory. Approximation: the US date is New York's (other states followed through the 1980s; New Hampshire never). */
export const SEATBELT_FROM = { AU: 1970, NZ: 1972, FR: 1973, SE: 1975, NL: 1975, NO: 1975, FI: 1975, DE: 1976, CA: 1976, IE: 1979, GB: 1983, US: 1984, JP: 1985, IT: 1988 };
/** A legal blood-alcohol limit for drivers. Approximation: US is Indiana's 1939 law (0.15%; 0.08% everywhere by 2004); AU is Victoria's 1966 limit. */
export const DRINK_LIMIT_FROM = { NO: 1936, US: 1939, SE: 1941, AU: 1966, GB: 1967, IE: 1968, CA: 1969, FR: 1970, DE: 1973, NL: 1974 };
/** The first motorway (or motorway-standard road) in the country, and its name. */
export const MOTORWAY_FROM = {
  IT: [1924, 'the autostrada from Milan to Varese, the world\'s first'],
  DE: [1932, 'the Cologne–Bonn road, and from 1935 the Reichsautobahn'],
  CA: [1939, 'the Queen Elizabeth Way'],
  US: [1940, 'the Pennsylvania Turnpike (and from 1956 the Interstate Highway System)'],
  FR: [1946, 'the first stretch of the Autoroute de l\'Ouest'],
  GB: [1958, 'the Preston bypass, then the M1 in 1959'],
  JP: [1963, 'the Meishin Expressway'],
  KR: [1970, 'the Gyeongbu Expressway, Seoul to Busan'],
  CN: [1988, 'the Shanghai–Jiading expressway'],
  IN: [2002, 'the Mumbai–Pune Expressway'],
};
export const LAW_TEXT = {
  seatbelt: (c) => (c === 'AU' ? 'Victoria made seat belts compulsory, the first law of its kind in the world; the other states follow.' : c === 'US' ? 'New York makes seat belts compulsory, the first state to; others follow.' : c === 'GB' ? 'Seat belts are now compulsory in the front. Clunk, click, every trip.' : 'Seat belts are now compulsory in the front seats.'),
  drink: (c) => (c === 'GB' ? 'The breathalyser is here: a limit of 80 milligrams, and a bag to blow into at the roadside.' : c === 'NO' ? 'Norway sets a legal limit for drink at the wheel, the first country to.' : 'There is now a legal limit for drink at the wheel.'),
};

/** Which rules of the road are in force here and now. */
export function roadLawsNow(state) {
  const c = cc(state);
  const y = yearNow(state);
  return { seatbelt: y >= (SEATBELT_FROM[c] ?? 9999), drink: y >= (DRINK_LIMIT_FROM[c] ?? 9999), motorway: y >= (MOTORWAY_FROM[c]?.[0] ?? 9999) };
}
export const motorwayHere = (state) => MOTORWAY_FROM[cc(state)] ?? null;
