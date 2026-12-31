/**
 * The airlines by name, country and year: the flag carrier of the day, the domestic trunk and
 * local-service lines, the charter and cargo carriers, the regionals and the low-cost airlines,
 * each with the years it flew, what it became (into) or how it died (end), whether the state owned
 * it, and whether it flew long-haul (only those airlines have long-haul captains: their size is
 * 'enterprise' in those years; every other airline is at most 'large').
 *
 * Pure data and small helpers (no imports): world/NamedFirms.js spreads these rows into its firms
 * (renames, mergers and collapses happen there), world/Ownership.js reads the state rows, and
 * career/eras/Aviation.js the flag carriers.
 *
 * Row: { id, profs, cc, names: [[from, until, name]], weight, into?, end?, layoff?,
 *        air: { size, sizes?: [[from, size]], lh?: from | [[from, until]], state?: [[from, until]], flag?, cargo? } }
 *
 * Dates are the airlines' well-known ones (first scheduled flight or the change of name; the year
 * it stopped flying or was merged). Where we weren't sure of a year we left the airline out.
 */
const PAX = ['aviation', 'flightAttendant'];
/** An airline: names, then { size, sizes, lh, state, flag, cargo, into, end, layoff, w }. */
const A = (id, cc, names, { size = 'large', sizes = null, lh = null, state = null, flag = false, cargo = false, into, end, layoff, w = 1, ...rest } = {}) => ({
  id, profs: cargo ? ['aviation'] : PAX, cc: Array.isArray(cc) ? cc : [cc], names, weight: w, ...rest,
  ...(into ? { into, layoff: layoff ?? 0.15 } : {}), ...(end ? { end } : {}),
  air: { size, ...(sizes ? { sizes } : {}), ...(lh != null ? { lh } : {}), ...(state ? { state } : {}), ...(flag ? { flag: true } : {}), ...(cargo ? { cargo: true } : {}) },
});
const S = 'small';
const M = 'medium';

export const AIRLINE_FIRMS = [
  /* ---- The United States: the trunk lines, the local-service carriers (1945–78), deregulation's entrants and failures, the regionals ---- */
  // Before the air-mail contracts (1926) the pilots flew the Post Office's own Air Mail Service; the airlines were a few flying-boat lines.
  A('aeromarine', 'US', [[1920, 1921, 'Aeromarine West Indies Airways'], [1921, 1925, 'Aeromarine Airways']], { size: S, end: 'Aeromarine Airways, the first American airline to fly a steady schedule (flying boats from Key West to Havana), stopped flying in 1924.' }),
  A('ryanAirlines', 'US', [[1925, 1927, 'Ryan Airlines (Los Angeles–San Diego Air Line)']], { size: S, end: 'Ryan gave up its Los Angeles–San Diego air line in 1927 to build aeroplanes, among them the Spirit of St. Louis.' }),
  A('panam', 'US', [[1927, 1991, 'Pan American World Airways (Pan Am)']], { lh: 1935, flag: true, w: 2, end: 'Pan Am stopped flying on 4 December 1991, broke after Lockerbie, the Gulf War and the fare wars. Its people lost their jobs, and many their pensions.' }),
  A('twa', 'US', [[1930, 1950, 'Transcontinental & Western Air (TWA)'], [1950, 2001, 'Trans World Airlines (TWA)']], { lh: 1946, w: 2, into: 'american', layoff: 0.3 }),
  A('eastern', 'US', [[1930, 1934, 'Eastern Air Transport'], [1934, 1991, 'Eastern Air Lines']], { w: 2, end: 'Eastern Air Lines shut down in January 1991 after two years of strikes and bankruptcy under Frank Lorenzo.' }),
  A('braniff', 'US', [[1930, 1965, 'Braniff Airways'], [1965, 1982, 'Braniff International Airways']], { lh: 1948, livery: [[1965, 'Emilio Pucci\'s designs for Braniff\'s "End of the Plain Plane" (1965)']], end: 'Braniff grounded its fleet in May 1982: the first big airline to die after deregulation.' }),
  // Approximation: American's long-haul flying from its South Pacific routes (1970); Europe came in 1982.
  A('american', 'US', [[1930, 1934, 'American Airways'], [1934, 9999, 'American Airlines']], { lh: 1970, w: 3 }),
  // Approximation: United's long-haul from Seattle–Tokyo (1983) and Pan Am's Pacific division (1986); its Hawaii flying (1947) not counted.
  A('united', 'US', [[1931, 1974, 'United Air Lines'], [1974, 9999, 'United Airlines']], { lh: 1983, w: 3 }),
  A('delta', 'US', [[1930, 1945, 'Delta Air Corporation'], [1945, 9999, 'Delta Air Lines']], { lh: 1978, w: 3 }),
  A('northwest', 'US', [[1926, 1934, 'Northwest Airways'], [1934, 2010, 'Northwest Airlines']], { lh: 1947, w: 2, into: 'delta' }),
  // Approximation: Continental's long-haul from its South Pacific routes via Honolulu (1979).
  A('continental', 'US', [[1934, 1937, 'Varney Speed Lines'], [1937, 2012, 'Continental Airlines']], { lh: 1979, w: 2, into: 'united' }),
  A('nationalUs', 'US', [[1934, 1980, 'National Airlines']], { lh: 1970, into: 'panam', layoff: 0.3 }),
  A('westernUs', 'US', [[1926, 1941, 'Western Air Express'], [1941, 1987, 'Western Air Lines']], { into: 'delta' }),
  A('capital', 'US', [[1936, 1948, 'Pennsylvania-Central Airlines'], [1948, 1961, 'Capital Airlines']], { into: 'united', layoff: 0.2 }),
  A('northeast', 'US', [[1940, 1972, 'Northeast Airlines']], { size: M, into: 'delta' }),
  // Approximation: USAir's long-haul from Piedmont's Charlotte–London (1987) as merged in 1989.
  A('usair', 'US', [[1953, 1979, 'Allegheny Airlines'], [1979, 1997, 'USAir'], [1997, 2015, 'US Airways']], { sizes: [[1953, M], [1979, 'large']], lh: 1989, w: 2, into: 'american' }),
  A('mohawk', 'US', [[1945, 1952, 'Robinson Airlines'], [1952, 1972, 'Mohawk Airlines']], { size: M, into: 'usair' }),
  A('lakeCentral', 'US', [[1950, 1968, 'Lake Central Airlines']], { size: M, into: 'usair' }),
  A('piedmont', 'US', [[1948, 1989, 'Piedmont Airlines']], { size: M, into: 'usair' }),
  A('ozark', 'US', [[1950, 1986, 'Ozark Air Lines']], { size: M, into: 'twa', layoff: 0.25 }),
  A('frontierOld', 'US', [[1950, 1986, 'Frontier Airlines']], { size: M, end: 'Frontier Airlines shut down in August 1986, a year after People Express bought it.' }),
  A('northCentral', 'US', [[1948, 1952, 'Wisconsin Central Airlines'], [1952, 1979, 'North Central Airlines']], { size: M, into: 'republicUs' }),
  A('southernUs', 'US', [[1949, 1979, 'Southern Airways']], { size: M, into: 'republicUs' }),
  A('airwest', 'US', [[1968, 1970, 'Air West'], [1970, 1980, 'Hughes Airwest']], { size: M, into: 'republicUs' }),
  A('republicUs', 'US', [[1979, 1986, 'Republic Airlines']], { into: 'northwest' }),
  A('texasIntl', 'US', [[1947, 1969, 'Trans-Texas Airways'], [1969, 1982, 'Texas International Airlines']], { size: M, into: 'continental' }),
  A('psa', 'US', [[1949, 1988, 'Pacific Southwest Airlines (PSA)']], { size: M, into: 'usair' }),
  A('aircal', 'US', [[1967, 1981, 'Air California'], [1981, 1987, 'AirCal']], { size: M, into: 'american' }),
  A('southwest', 'US', [[1971, 9999, 'Southwest Airlines']], { w: 2 }),
  A('airFlorida', 'US', [[1972, 1984, 'Air Florida']], { size: M, end: 'Air Florida stopped flying in July 1984, two years after its Flight 90 went into the Potomac.' }),
  A('midway', 'US', [[1979, 1991, 'Midway Airlines']], { size: M, end: 'Midway Airlines shut down in November 1991 when Northwest walked away from buying it.' }),
  A('peopleExpress', 'US', [[1981, 1987, 'People Express']], { into: 'continental', layoff: 0.3 }),
  A('americaWest', 'US', [[1983, 2007, 'America West Airlines']], { into: 'usair' }),
  A('hawaiian', 'US', [[1929, 1941, 'Inter-Island Airways'], [1941, 9999, 'Hawaiian Airlines']], { size: M, sizes: [[1929, S], [1950, M], [1985, 'large']], lh: 1985 }),
  A('alaska', 'US', [[1944, 9999, 'Alaska Airlines']], { w: 2 }),
  A('valujet', 'US', [[1993, 1997, 'ValuJet'], [1997, 2014, 'AirTran Airways']], { size: M, into: 'southwest' }),
  A('spirit', 'US', [[1992, 9999, 'Spirit Airlines']]),
  A('frontier', 'US', [[1994, 9999, 'Frontier Airlines']]),
  A('jetblue', 'US', [[2000, 9999, 'JetBlue']], { w: 2 }),
  A('virginAmerica', 'US', [[2007, 2018, 'Virgin America']], { size: M, into: 'alaska' }),
  A('allegiant', 'US', [[1997, 9999, 'Allegiant Air']], { size: M }),
  A('sunCountry', 'US', [[1983, 9999, 'Sun Country Airlines']], { size: M }),
  // The regionals (commuter airlines before about 1985), flying under the majors' colours.
  A('skywest', 'US', [[1972, 9999, 'SkyWest Airlines']], { size: M, w: 2 }),
  A('mesa', 'US', [[1980, 9999, 'Mesa Airlines']], { size: M }),
  A('horizonAir', 'US', [[1981, 9999, 'Horizon Air']], { size: M }),
  A('comair', 'US', [[1977, 2012, 'Comair']], { size: M, end: 'Delta shut its Comair subsidiary down in September 2012.' }),
  A('asa', 'US', [[1979, 2011, 'Atlantic Southeast Airlines']], { size: M, into: 'expressjet' }),
  A('expressjet', 'US', [[2002, 2022, 'ExpressJet Airlines']], { size: M, end: 'ExpressJet stopped flying in September 2022, short of pilots and contracts.' }),
  A('envoy', 'US', [[1998, 2014, 'American Eagle Airlines'], [2014, 9999, 'Envoy Air']], { size: M }),
  A('endeavor', 'US', [[2002, 2013, 'Pinnacle Airlines'], [2013, 9999, 'Endeavor Air']], { size: M }),
  // Cargo.
  A('flyingTiger', 'US', [[1946, 1989, 'The Flying Tiger Line']], { cargo: true, lh: 1950, into: 'fedex', layoff: 0.2 }),
  A('upsAir', 'US', [[1988, 9999, 'UPS Airlines']], { cargo: true, lh: 1988 }),
  A('atlasAir', 'US', [[1992, 9999, 'Atlas Air']], { cargo: true, size: M, lh: 1993 }),

  /* ---- Britain: Imperial, the state corporations (BOAC, BEA, 1940/46–74), British Airways, the independents and charter lines ---- */
  // Before Imperial Airways (31 March 1924) the small companies flew the Channel on a subsidy; four of them merged into it.
  A('att', 'GB', [[1919, 1921, 'Aircraft Transport and Travel']], { size: S, end: 'Aircraft Transport and Travel, which flew the first daily international air service (London to Paris, August 1919), stopped flying in December 1920.' }),
  A('handleyPage', 'GB', [[1919, 1924, 'Handley Page Transport']], { size: S, into: 'imperial', layoff: 0.1 }),
  A('instone', 'GB', [[1919, 1924, 'Instone Air Line']], { size: S, into: 'imperial', layoff: 0.1 }),
  A('daimlerAirway', 'GB', [[1922, 1924, 'Daimler Airway']], { size: S, into: 'imperial', layoff: 0.1 }),
  A('britishMarine', 'GB', [[1923, 1924, 'British Marine Air Navigation']], { size: S, into: 'imperial', layoff: 0.1 }),
  A('imperial', 'GB', [[1924, 1940, 'Imperial Airways']], { lh: 1927, flag: true, w: 2, into: 'boac', layoff: 0.1 }),
  A('baLtd', 'GB', [[1935, 1940, 'British Airways Ltd']], { size: M, into: 'boac', layoff: 0.1 }),
  A('boac', 'GB', [[1940, 1974, 'British Overseas Airways Corporation (BOAC)']], { lh: 1940, state: [[1940, 1974]], flag: true, w: 3, into: 'ba', layoff: 0.1 }),
  A('bea', 'GB', [[1946, 1974, 'British European Airways (BEA)']], { state: [[1946, 1974]], w: 3, into: 'ba', layoff: 0.1 }),
  A('bsaa', 'GB', [[1946, 1949, 'British South American Airways']], { lh: 1946, state: [[1946, 1949]], into: 'boac' }),
  A('ba', 'GB', [[1974, 9999, 'British Airways']], { lh: 1974, state: [[1974, 1987]], flag: true, w: 3 }),
  A('cambrian', 'GB', [[1935, 1956, 'Cambrian Air Services'], [1956, 1976, 'Cambrian Airways']], { size: S, sizes: [[1935, S], [1956, M]], into: 'ba' }),
  A('danAir', 'GB', [[1953, 1992, 'Dan-Air']], { into: 'ba', layoff: 0.6 }),
  A('bua', 'GB', [[1960, 1970, 'British United Airways']], { lh: 1964, into: 'bcal' }),
  A('caledonian', 'GB', [[1961, 1970, 'Caledonian Airways']], { size: M, lh: 1961, into: 'bcal' }),
  A('bcal', 'GB', [[1970, 1988, 'British Caledonian']], { lh: 1970, into: 'ba', layoff: 0.3 }),
  A('laker', 'GB', [[1966, 1982, 'Laker Airways']], { lh: 1972, end: 'Laker Airways collapsed in February 1982, its cheap Skytrain undercut by the big carriers.' }),
  A('courtLine', 'GB', [[1960, 1970, 'Autair International'], [1970, 1974, 'Court Line']], { size: M, end: 'Court Line collapsed in August 1974, leaving tens of thousands of holidaymakers stranded abroad.' }),
  A('britishMidland', 'GB', [[1953, 1959, 'Derby Aviation'], [1959, 1964, 'Derby Airways'], [1964, 2001, 'British Midland'], [2001, 2012, 'bmi']], { lh: [[2001, 2008]], into: 'ba', layoff: 0.3 }),
  // Approximation: Britannia's long-haul charters with its 767s from about 1985.
  A('britannia', 'GB', [[1961, 1964, 'Euravia'], [1964, 2005, 'Britannia Airways'], [2005, 2008, 'Thomsonfly'], [2008, 2017, 'Thomson Airways'], [2017, 9999, 'TUI Airways']], { lh: 1985 }),
  A('monarch', 'GB', [[1968, 2017, 'Monarch Airlines']], { end: 'Monarch Airlines went into administration on 2 October 2017; 1,858 staff lost their jobs that morning.' }),
  A('loganair', 'GB', [[1962, 9999, 'Loganair']], { size: S, sizes: [[1962, S], [1990, M]] }),
  A('virgin', 'GB', [[1984, 9999, 'Virgin Atlantic']], { lh: 1984, w: 2 }),
  A('mytravel', 'GB', [[1991, 2002, 'Airtours International'], [2002, 2008, 'MyTravel Airways']], { lh: 1994, into: 'thomasCook' }),
  A('thomasCook', 'GB', [[1999, 2003, 'JMC Air'], [2003, 2019, 'Thomas Cook Airlines']], { lh: 2003, end: 'Thomas Cook collapsed on 23 September 2019; its aircraft were grounded overnight and 9,000 UK staff lost their jobs.', noSeverance: true }),
  A('flybe', 'GB', [[1979, 2000, 'Jersey European Airways'], [2000, 2002, 'British European'], [2002, 2020, 'Flybe']], { size: M, end: 'Flybe went into administration in March 2020, the first airline casualty of the pandemic.' }),
  A('easyjet', 'GB', [[1995, 9999, 'easyJet']], { w: 3 }),
  A('ryanair', ['IE', 'GB'], [[1985, 9999, 'Ryanair']], { w: 3 }),
  A('jet2', 'GB', [[1978, 2003, 'Channel Express'], [2003, 9999, 'Jet2.com']], { sizes: [[1978, M], [2003, 'large']] }),

  /* ---- Australia: Qantas, the two-airline policy (TAA and Ansett, 1952–90), the regionals, Virgin and the low-cost carriers ---- */
  A('qantas', 'AU', [[1920, 1934, 'Qantas (Queensland and Northern Territory Aerial Services)'], [1934, 1967, 'Qantas Empire Airways'], [1967, 9999, 'Qantas Airways']], { sizes: [[1920, S], [1930, M], [1935, 'large']], lh: 1935, state: [[1947, 1995]], flag: true, w: 3 }),
  A('westAustralian', 'AU', [[1921, 1936, 'West Australian Airways']], { size: S, into: 'anaAu' }),
  A('holyman', 'AU', [[1932, 1936, 'Holyman Airways']], { size: S, into: 'anaAu' }),
  A('anaAu', 'AU', [[1936, 1957, 'Australian National Airways (ANA)']], { w: 2, into: 'ansett', layoff: 0.2 }),
  A('butler', 'AU', [[1934, 1959, 'Butler Air Transport']], { size: S, into: 'ansett' }),
  A('ansett', 'AU', [[1936, 1957, 'Ansett Airways'], [1957, 1969, 'Ansett-ANA'], [1969, 1990, 'Ansett Airlines of Australia'], [1990, 2002, 'Ansett Australia']], { sizes: [[1936, S], [1946, M], [1957, 'large']], lh: [[1994, 2002]], w: 2, end: 'Ansett Australia was grounded in September 2001 and stopped flying for good in March 2002: 16,000 jobs gone, the entitlements paid years later from a levy on tickets.', noSeverance: true }),
  A('taa', 'AU', [[1946, 1986, 'Trans Australia Airlines (TAA)'], [1986, 1993, 'Australian Airlines']], { state: [[1946, 1993]], w: 2, into: 'qantas', layoff: 0.15 }),
  A('eastWestAu', 'AU', [[1947, 1993, 'East-West Airlines']], { size: M, into: 'ansett' }),
  A('kendell', 'AU', [[1971, 2002, 'Kendell Airlines']], { size: S, into: 'rex' }),
  A('hazelton', 'AU', [[1953, 2002, 'Hazelton Airlines']], { size: S, into: 'rex' }),
  A('compass', 'AU', [[1990, 1991, 'Compass Airlines']], { size: M, end: 'Compass Airlines, the first airline of deregulation, collapsed in December 1991.' }),
  A('impulse', 'AU', [[1992, 2001, 'Impulse Airlines']], { size: M, into: 'qantas' }),
  A('virginAu', 'AU', [[2000, 2011, 'Virgin Blue'], [2011, 9999, 'Virgin Australia']], { lh: [[2009, 2020]], w: 2 }),
  A('rex', 'AU', [[2002, 9999, 'Regional Express (Rex)']], { size: M }),
  A('jetstar', 'AU', [[2004, 9999, 'Jetstar']], { lh: 2006, w: 2 }),
  A('tigerAu', 'AU', [[2007, 2013, 'Tiger Airways Australia'], [2013, 2020, 'Tigerair Australia']], { size: M, end: 'Virgin Australia\'s administrators closed Tigerair Australia in 2020.' }),
  A('bonza', 'AU', [[2023, 2024, 'Bonza']], { size: M, end: 'Bonza\'s aircraft were repossessed and it stopped flying in April 2024.', noSeverance: true }),
  // (Saves from before these rows hired at a row by this id.)
  { ...A('qantasPrivate', 'AU', [[1995, 9999, 'Qantas Airways']], { lh: 1935 }), hidden: true },

  /* ---- Canada ---- */
  A('laurentide', 'CA', [[1922, 1926, 'Laurentide Air Service']], { size: S, end: 'Laurentide Air Service, Canada\'s first scheduled air line (to the Rouyn gold fields), wound up in 1925.' }),
  A('westernCanada', 'CA', [[1926, 1930, 'Western Canada Airways']], { size: S, into: 'canadianAirways', layoff: 0.05 }),
  A('canadianAirways', 'CA', [[1930, 1942, 'Canadian Airways']], { size: M, into: 'cpAir' }),
  A('airCanada', 'CA', [[1937, 1965, 'Trans-Canada Air Lines (TCA)'], [1965, 9999, 'Air Canada']], { lh: 1947, state: [[1937, 1989]], flag: true, w: 3 }),
  A('cpAir', 'CA', [[1942, 1968, 'Canadian Pacific Air Lines'], [1968, 1986, 'CP Air'], [1986, 1987, 'Canadian Pacific Air Lines']], { lh: 1949, w: 2, into: 'canadian' }),
  A('pwa', 'CA', [[1946, 1953, 'Central British Columbia Airways'], [1953, 1987, 'Pacific Western Airlines']], { size: M, into: 'canadian' }),
  A('transair', 'CA', [[1947, 1979, 'Transair']], { size: M, into: 'pwa' }),
  A('nordair', 'CA', [[1957, 1987, 'Nordair']], { size: M, into: 'canadian' }),
  A('quebecair', 'CA', [[1953, 1987, 'Quebecair']], { size: M, into: 'canadian' }),
  A('wardair', 'CA', [[1953, 1989, 'Wardair']], { lh: 1966, into: 'canadian', layoff: 0.3 }),
  A('canadian', 'CA', [[1987, 2001, 'Canadian Airlines International']], { lh: 1987, w: 2, into: 'airCanada', layoff: 0.2 }),
  A('airTransat', 'CA', [[1987, 9999, 'Air Transat']], { lh: 1987 }),
  A('canada3000', 'CA', [[1988, 2001, 'Canada 3000']], { lh: 1996, end: 'Canada 3000 grounded its fleet in November 2001, two months after September 11th.' }),
  A('westjet', 'CA', [[1996, 9999, 'WestJet']], { lh: 2019, w: 2 }),
  A('jazz', 'CA', [[2001, 2011, 'Air Canada Jazz'], [2011, 9999, 'Jazz Aviation']], { size: M }),
  A('porter', 'CA', [[2006, 9999, 'Porter Airlines']], { size: M }),

  /* ---- New Zealand and Ireland ---- */
  A('airNz', 'NZ', [[1940, 1965, 'Tasman Empire Airways (TEAL)'], [1965, 9999, 'Air New Zealand']], { lh: 1965, state: [[1940, 1989], [2001, 9999]], flag: true, w: 3 }),
  A('nac', 'NZ', [[1947, 1978, 'New Zealand National Airways Corporation (NAC)']], { size: M, state: [[1947, 1978]], w: 2, into: 'airNz', layoff: 0.1 }),
  A('mountCook', 'NZ', [[1961, 2019, 'Mount Cook Airline']], { size: S, into: 'airNz' }),
  A('ansettNz', 'NZ', [[1987, 2000, 'Ansett New Zealand'], [2000, 2001, 'Qantas New Zealand']], { size: M, end: 'Qantas New Zealand, the old Ansett New Zealand, collapsed in April 2001.' }),
  A('aerLingus', 'IE', [[1936, 9999, 'Aer Lingus']], { sizes: [[1936, M], [1947, 'large']], lh: 1958, state: [[1936, 2006]], flag: true, w: 3 }),
  A('aerArann', 'IE', [[1970, 2014, 'Aer Arann'], [2014, 2021, 'Stobart Air']], { size: S, end: 'Stobart Air stopped flying in June 2021.' }),
  A('cityjet', 'IE', [[1992, 9999, 'CityJet']], { size: M }),

  /* ---- India: Tata's airline, the private lines nationalised in 1953, Indian Airlines, the private airlines of the 1990s ---- */
  A('airIndia', 'IN', [[1932, 1938, 'Tata Air Services'], [1938, 1946, 'Tata Air Lines'], [1946, 1948, 'Air India'], [1948, 1962, 'Air-India International'], [1962, 9999, 'Air India']], { sizes: [[1932, S], [1946, 'large']], lh: 1948, state: [[1953, 2022]], flag: true, w: 3 }),
  A('indianNational', 'IN', [[1933, 1953, 'Indian National Airways']], { size: M, into: 'indianAirlines', layoff: 0.1 }),
  A('deccan', 'IN', [[1945, 1953, 'Deccan Airways']], { size: M, into: 'indianAirlines', layoff: 0.1 }),
  A('airwaysIndia', 'IN', [[1945, 1953, 'Airways (India)']], { size: S, into: 'indianAirlines', layoff: 0.1 }),
  A('bharat', 'IN', [[1947, 1953, 'Bharat Airways']], { size: S, into: 'indianAirlines', layoff: 0.1 }),
  A('himalayan', 'IN', [[1948, 1953, 'Himalayan Aviation']], { size: S, into: 'indianAirlines', layoff: 0.1 }),
  A('indianAirlines', 'IN', [[1953, 2005, 'Indian Airlines'], [2005, 2011, 'Indian']], { state: [[1953, 2011]], w: 3, into: 'airIndia', layoff: 0.05 }),
  A('vayudoot', 'IN', [[1981, 1997, 'Vayudoot']], { size: M, state: [[1981, 1997]], into: 'indianAirlines' }),
  A('jet', 'IN', [[1993, 2019, 'Jet Airways']], { lh: [[2007, 2019]], w: 2, end: 'Jet Airways stopped flying in April 2019, unable to pay for fuel; 16,000 people were left unpaid.', noSeverance: true }),
  A('sahara', 'IN', [[1993, 2000, 'Sahara Airlines'], [2000, 2007, 'Air Sahara']], { into: 'jet' }),
  A('airDeccan', 'IN', [[2003, 2008, 'Air Deccan']], { size: M, into: 'kingfisher' }),
  A('kingfisher', 'IN', [[2005, 2012, 'Kingfisher Airlines']], { lh: [[2008, 2012]], end: 'Kingfisher Airlines was grounded in October 2012 with months of salaries unpaid.', noSeverance: true }),
  A('spicejet', 'IN', [[2005, 9999, 'SpiceJet']], { w: 2 }),
  A('goair', 'IN', [[2005, 2021, 'GoAir'], [2021, 2023, 'Go First']], { end: 'Go First stopped flying in May 2023 with its engines grounded and its staff unpaid.', noSeverance: true }),
  A('indigo', 'IN', [[2006, 9999, 'IndiGo']], { w: 3 }),
  A('vistara', 'IN', [[2015, 2024, 'Vistara']], { lh: 2020, into: 'airIndia' }),
  A('akasa', 'IN', [[2022, 9999, 'Akasa Air']]),

  /* ---- Japan ---- */
  A('nihonKoku', 'JP', [[1928, 1938, 'Japan Air Transport (Nihon Kōkū Yusō)']], { size: M, into: 'daiNippon' }),
  A('daiNippon', 'JP', [[1938, 1945, 'Greater Japan Airways (Dai Nippon Kōkū)']], { state: [[1938, 1945]], end: 'Occupation orders ended all Japanese civil flying in 1945; Greater Japan Airways was dissolved.' }),
  A('jal', 'JP', [[1951, 2002, 'Japan Air Lines'], [2002, 9999, 'Japan Airlines']], { lh: 1954, state: [[1953, 1987]], flag: true, w: 3 }),
  A('ana', 'JP', [[1952, 1957, 'Japan Helicopter and Aeroplane Transport'], [1957, 9999, 'All Nippon Airways (ANA)']], { lh: 1986, w: 3 }),
  A('jas', 'JP', [[1971, 1988, 'Toa Domestic Airlines (TDA)'], [1988, 2004, 'Japan Air System']], { into: 'jal' }),
  A('skymark', 'JP', [[1998, 9999, 'Skymark Airlines']], { size: M }),
  A('airDo', 'JP', [[1998, 9999, 'Air Do']], { size: M }),
  A('peach', 'JP', [[2012, 9999, 'Peach Aviation']], { size: M }),

  /* ---- Germany (West, and united; the GDR's Interflug comes from the planned economy) ---- */
  // Deutsche Luft Hansa (6 January 1926) was made from Junkers Luftverkehr and Deutscher Aero Lloyd.
  A('dlr', 'DE', [[1919, 1923, 'Deutsche Luft-Reederei']], { size: S, into: 'aeroLloyd', layoff: 0.05 }),
  A('junkersLv', 'DE', [[1921, 1926, 'Junkers Luftverkehr']], { size: M, into: 'lufthansa', layoff: 0.05 }),
  A('aeroLloyd', 'DE', [[1923, 1926, 'Deutscher Aero Lloyd']], { size: M, into: 'lufthansa', layoff: 0.05 }),
  A('lufthansa', 'DE', [[1926, 1933, 'Deutsche Luft Hansa'], [1933, 1945, 'Deutsche Lufthansa'], [1955, 9999, 'Lufthansa']], { lh: [[1934, 1945], [1956, 9999]], state: [[1953, 1997]], flag: true, w: 3, end: 'The Allied occupation ended German civil flying in 1945 and Deutsche Lufthansa was wound up. A new Lufthansa flew again only in 1955.' }),
  A('condor', 'DE', [[1956, 1961, 'Deutsche Flugdienst'], [1961, 9999, 'Condor']], { lh: 1971 }),
  // Approximation: LTU's long-haul charters from about 1988.
  A('ltu', 'DE', [[1956, 2011, 'LTU']], { lh: 1988, into: 'airBerlin' }),
  A('hapagLloyd', 'DE', [[1972, 2007, 'Hapag-Lloyd Flug'], [2007, 9999, 'TUIfly']]),
  A('airBerlin', 'DE', [[1979, 2017, 'Air Berlin']], { lh: [[2007, 2017]], w: 2, end: 'Air Berlin made its last flight on 27 October 2017; Lufthansa and easyJet took some of its aircraft and few of its people.' }),
  A('dba', 'DE', [[1992, 2003, 'Deutsche BA'], [2003, 2008, 'dba']], { size: M, into: 'airBerlin' }),
  A('eurowings', 'DE', [[1993, 9999, 'Eurowings']], { size: M, sizes: [[1993, M], [2015, 'large']] }),
  A('germanwings', 'DE', [[2002, 2015, 'Germanwings']], { into: 'eurowings', layoff: 0.05 }),

  /* ---- France ---- */
  A('latecoere', 'FR', [[1919, 1927, 'Lignes Aériennes Latécoère']], { size: S, into: 'aeropostale' }),
  A('aeropostale', 'FR', [[1927, 1933, 'Compagnie générale aéropostale']], { size: M, lh: 1930, into: 'airFrance', layoff: 0.1 }),
  A('cma', 'FR', [[1919, 1923, 'Compagnie des Messageries Aériennes']], { size: S, into: 'airUnion', layoff: 0.05 }),
  A('cgea', 'FR', [[1919, 1923, 'Compagnie des Grands Express Aériens']], { size: S, into: 'airUnion', layoff: 0.05 }),
  A('cidna', 'FR', [[1920, 1925, 'Compagnie franco-roumaine de navigation aérienne'], [1925, 1933, 'CIDNA (Compagnie internationale de navigation aérienne)']], { size: S, into: 'airFrance', layoff: 0.1 }),
  A('airUnion', 'FR', [[1923, 1933, 'Air Union']], { size: M, into: 'airFrance', layoff: 0.1 }),
  A('airFrance', 'FR', [[1933, 9999, 'Air France']], { lh: 1933, state: [[1945, 2004]], flag: true, w: 3 }),
  A('tai', 'FR', [[1946, 1963, 'Transports aériens intercontinentaux (TAI)']], { lh: 1946, into: 'uta' }),
  A('uat', 'FR', [[1949, 1963, 'Union aéromaritime de transport (UAT)']], { lh: 1949, into: 'uta' }),
  A('uta', 'FR', [[1963, 1992, 'UTA (Union de transports aériens)']], { lh: 1963, into: 'airFrance' }),
  // Approximation: Air Inter as a state airline (its owners were Air France, the SNCF and public banks).
  A('airInter', 'FR', [[1954, 1997, 'Air Inter']], { state: [[1954, 1997]], w: 2, into: 'airFrance' }),
  A('aom', 'FR', [[1988, 1992, 'Air Outre-Mer'], [1992, 2001, 'AOM French Airlines'], [2001, 2003, 'Air Lib']], { lh: 1990, end: 'Air Lib lost its licence and stopped flying in February 2003.' }),
  A('airLiberte', 'FR', [[1987, 2001, 'Air Liberté']], { size: M, into: 'aom' }),
  A('corsair', 'FR', [[1981, 1990, 'Corse Air International'], [1990, 9999, 'Corsair']], { lh: 1987 }),
  A('hop', 'FR', [[1973, 2013, 'Brit Air'], [2013, 2019, 'Hop!'], [2019, 9999, 'Air France Hop']], { size: M }),
  A('transaviaFr', 'FR', [[2007, 9999, 'Transavia France']], { size: M }),

  /* ---- Italy and Spain ---- */
  // Italy's first airlines (1926) were merged by the regime into the state's Ala Littoria in 1934.
  A('sisa', 'IT', [[1926, 1934, 'SISA (Società Italiana Servizi Aerei)']], { size: S, into: 'alaLittoria', layoff: 0.05 }),
  A('sana', 'IT', [[1926, 1934, 'SANA (Società Anonima Navigazione Aerea)']], { size: S, into: 'alaLittoria', layoff: 0.05 }),
  A('transadriatica', 'IT', [[1926, 1934, 'Transadriatica']], { size: S, into: 'alaLittoria', layoff: 0.05 }),
  // Approximation: Ala Littoria's civil flying ended as its aircraft and crews went to military transport in the war (1940-43).
  A('alaLittoria', 'IT', [[1934, 1943, 'Ala Littoria']], { size: M, state: [[1934, 1943]], end: 'Ala Littoria\'s aircraft and crews were taken for the war\'s military transport, and Italian civil flying ended with the armistice of 1943.' }),
  A('lai', 'IT', [[1946, 1957, 'Linee Aeree Italiane (LAI)']], { size: M, state: [[1946, 1957]], into: 'alitalia' }),
  A('alitalia', 'IT', [[1946, 2021, 'Alitalia']], { lh: 1948, state: [[1946, 2008]], flag: true, w: 3, end: 'Alitalia made its last flight on 14 October 2021. ITA Airways took over with fewer than half its people.' }),
  A('ati', 'IT', [[1963, 1994, 'ATI (Aero Trasporti Italiani)']], { size: M, state: [[1963, 1994]], into: 'alitalia' }),
  A('alisarda', 'IT', [[1963, 1991, 'Alisarda'], [1991, 2018, 'Meridiana'], [2018, 2020, 'Air Italy']], { lh: [[2018, 2020]], end: 'Air Italy, the old Meridiana, was put into liquidation in February 2020.' }),
  A('airOne', 'IT', [[1995, 2009, 'Air One']], { into: 'alitalia' }),
  A('windjet', 'IT', [[2003, 2012, 'Wind Jet']], { size: M, end: 'Wind Jet stopped flying in August 2012.' }),
  A('ita', 'IT', [[2021, 9999, 'ITA Airways']], { lh: 2021, state: [[2021, 9999]], flag: true, w: 2 }),
  A('iberia1927', 'ES', [[1927, 1929, 'Iberia, Compañía Aérea de Transportes']], { size: S, into: 'classa', layoff: 0.05 }),
  A('classa', 'ES', [[1929, 1932, 'CLASSA (Concesionaria de Líneas Aéreas Subvencionadas)']], { size: S, state: [[1929, 1932]], into: 'lape', layoff: 0.05 }),
  A('lape', 'ES', [[1932, 1939, 'LAPE (Líneas Aéreas Postales Españolas)']], { size: M, state: [[1932, 1939]], end: 'LAPE, the Republic\'s airline, ended with the Republic in 1939.' }),
  // Approximation: Iberia as refounded (1937–40); the first Iberia of 1927 had merged into CLASSA in 1929.
  A('iberia', 'ES', [[1940, 9999, 'Iberia']], { lh: 1946, state: [[1944, 2001]], flag: true, w: 3 }),
  A('aviaco', 'ES', [[1948, 1999, 'Aviaco']], { state: [[1959, 1999]], into: 'iberia' }),
  A('spantax', 'ES', [[1959, 1988, 'Spantax']], { end: 'Spantax, the great charter airline of the Canaries and the costas, went bankrupt in March 1988.' }),
  A('airEuropa', 'ES', [[1986, 9999, 'Air Europa']], { lh: 1995 }),
  A('spanair', 'ES', [[1986, 2012, 'Spanair']], { end: 'Spanair stopped flying on 27 January 2012 when its funding ran out mid-afternoon.', noSeverance: true }),
  A('binter', 'ES', [[1988, 9999, 'Binter Canarias']], { size: M, state: [[1988, 2002]] }),
  A('airNostrum', 'ES', [[1994, 9999, 'Air Nostrum']], { size: M }),
  A('vueling', 'ES', [[2004, 9999, 'Vueling']], { w: 2 }),

  /* ---- The Low Countries, Switzerland, Austria, Scandinavia ---- */
  A('klm', 'NL', [[1919, 9999, 'KLM Royal Dutch Airlines']], { sizes: [[1919, M], [1930, 'large']], lh: 1931, state: [[1929, 1998]], flag: true, w: 3 }),
  A('martinair', 'NL', [[1958, 1968, 'Martin\'s Air Charter'], [1968, 9999, 'Martinair']], { lh: 1971 }),
  A('transavia', 'NL', [[1966, 1986, 'Transavia Holland'], [1986, 9999, 'Transavia']]),
  A('klmCityhopper', 'NL', [[1966, 1991, 'NLM CityHopper'], [1991, 9999, 'KLM Cityhopper']], { size: M }),
  A('sneta', 'BE', [[1919, 1923, 'SNETA (Syndicat national pour l\'étude des transports aériens)']], { size: S, into: 'sabena', layoff: 0.05 }),
  A('sabena', 'BE', [[1923, 2001, 'Sabena']], { lh: 1935, state: [[1923, 2001]], flag: true, w: 3, end: 'Sabena went bankrupt on 7 November 2001; its people lost their jobs and a new, smaller airline rose from its regional arm.' }),
  A('sobelair', 'BE', [[1946, 2004, 'Sobelair']], { size: M, end: 'Sobelair, Sabena\'s old charter arm, went bankrupt in 2004.' }),
  A('brussels', 'BE', [[2002, 2007, 'SN Brussels Airlines'], [2007, 9999, 'Brussels Airlines']], { lh: 2002 }),
  A('adAstra', 'CH', [[1920, 1931, 'Ad Astra Aero']], { size: S, into: 'swissair' }),
  A('balair', 'CH', [[1925, 1931, 'Balair']], { size: S, into: 'swissair' }),
  A('swissair', 'CH', [[1931, 2002, 'Swissair']], { sizes: [[1931, M], [1947, 'large']], lh: 1947, flag: true, w: 3, end: 'Swissair\'s fleet was grounded in October 2001 for want of cash to pay for fuel; it stopped flying in March 2002.' }),
  A('crossair', 'CH', [[1975, 2002, 'Crossair']], { size: M, into: 'swiss' }),
  A('swiss', 'CH', [[2002, 9999, 'Swiss International Air Lines']], { lh: 2002, flag: true, w: 3 }),
  A('austrian', 'AT', [[1958, 9999, 'Austrian Airlines']], { lh: 1989, state: [[1958, 2008]], flag: true, w: 3 }),
  A('lauda', 'AT', [[1979, 2013, 'Lauda Air']], { lh: 1988, into: 'austrian' }),
  A('tyrolean', 'AT', [[1980, 2015, 'Tyrolean Airways']], { size: M, into: 'austrian' }),
  A('niki', 'AT', [[2003, 2017, 'Niki']], { size: M, end: 'Niki, Air Berlin\'s Austrian arm, stopped flying in December 2017.' }),
  A('aba', 'SE', [[1924, 1951, 'AB Aerotransport (ABA)']], { size: M, into: 'sas', layoff: 0.05 }),
  A('ddl', 'DK', [[1920, 1951, 'Det Danske Luftfartselskab (DDL)']], { size: M, into: 'sas', layoff: 0.05 }),
  A('dnl', 'NO', [[1935, 1951, 'Det Norske Luftfartselskap (DNL)']], { size: M, into: 'sas', layoff: 0.05 }),
  A('sas', ['SE', 'DK', 'NO'], [[1946, 9999, 'Scandinavian Airlines (SAS)']], { lh: 1946, state: [[1946, 2018]], flag: true, w: 3 }),
  A('linjeflyg', 'SE', [[1957, 1993, 'Linjeflyg']], { into: 'sas' }),
  A('braathens', 'NO', [[1946, 1998, 'Braathens SAFE'], [1998, 2004, 'Braathens']], { into: 'sas' }),
  A('wideroe', 'NO', [[1934, 9999, 'Widerøe']], { size: S, sizes: [[1934, S], [1970, M]] }),
  A('norwegian', 'NO', [[2002, 9999, 'Norwegian Air Shuttle']], { lh: [[2013, 2021]], w: 2 }),
  A('maersk', 'DK', [[1969, 2005, 'Maersk Air']], { size: M, into: 'sterling' }),
  A('sterling', 'DK', [[2005, 2008, 'Sterling Airlines']], { size: M, end: 'Sterling Airlines went bankrupt in October 2008.' }),
  A('finnair', 'FI', [[1923, 1968, 'Aero O/Y'], [1968, 9999, 'Finnair']], { sizes: [[1923, S], [1950, M], [1960, 'large']], lh: 1969, state: [[1946, 9999]], flag: true, w: 3 }),

  /* ---- Southern and eastern Europe, Turkey, Russia ---- */
  A('tap', 'PT', [[1945, 1979, 'Transportes Aéreos Portugueses (TAP)'], [1979, 9999, 'TAP Air Portugal']], { lh: 1946, state: [[1945, 2015], [2020, 9999]], flag: true, w: 3 }),
  A('sata', 'PT', [[1941, 9999, 'SATA']], { size: M }),
  A('tae', 'GR', [[1951, 1957, 'TAE Greek National Airlines']], { size: M, into: 'olympic' }),
  // Approximation: Olympic's long-haul from its first New York flights (1966).
  A('olympic', 'GR', [[1957, 2009, 'Olympic Airways']], { lh: 1966, state: [[1975, 2009]], flag: true, w: 3, end: 'Olympic Airways, Onassis\'s airline and then the state\'s, was wound up in 2009.' }),
  A('aegean', 'GR', [[1999, 9999, 'Aegean Airlines']], { w: 2 }),
  A('aerolot', 'PL', [[1925, 1929, 'Aerolot']], { size: S, into: 'lot' }),
  A('lot', 'PL', [[1929, 9999, 'LOT Polish Airlines']], { lh: 1973, state: [[1929, 9999]], flag: true, w: 3 }),
  A('enterAir', 'PL', [[2010, 9999, 'Enter Air']], { size: M }),
  A('malev', 'HU', [[1946, 1954, 'Maszovlet'], [1954, 2012, 'Malév']], { state: [[1946, 2012]], flag: true, w: 2, end: 'Malév stopped flying on 3 February 2012, its aircraft impounded at foreign airports overnight.' }),
  A('wizz', 'HU', [[2003, 9999, 'Wizz Air']], { w: 2 }),
  A('csa', 'CZ', [[1923, 1993, 'ČSA (Czechoslovak Airlines)'], [1993, 2024, 'ČSA Czech Airlines']], { state: [[1923, 2013]], flag: true, w: 2, end: 'Czech Airlines made its last flight in October 2024; its owner Smartwings carried on.' }),
  A('smartwings', 'CZ', [[1997, 2018, 'Travel Service'], [2018, 9999, 'Smartwings']]),
  A('thy', 'TR', [[1933, 1956, 'Devlet Hava Yolları (State Airways)'], [1956, 9999, 'Turkish Airlines (THY)']], { lh: 1988, state: [[1933, 2006]], flag: true, w: 3 }),
  A('pegasus', 'TR', [[1990, 9999, 'Pegasus Airlines']], { w: 2 }),
  A('sunexpress', 'TR', [[1989, 9999, 'SunExpress']]),
  A('dobrolyot', 'RU', [[1923, 1932, 'Dobrolyot']], { size: M, state: [[1923, 1932]], into: 'aeroflot', layoff: 0 }),
  A('deruluft', 'RU', [[1921, 1937, 'Deruluft (Deutsch-Russische Luftverkehrs)']], { size: S, end: 'Deruluft, the German-Soviet airline from Moscow to Königsberg and Berlin, was wound up in 1937.' }),
  A('aeroflot', 'RU', [[1932, 9999, 'Aeroflot']], { lh: 1962, state: [[1932, 9999]], flag: true, w: 3 }),
  A('transaero', 'RU', [[1990, 2015, 'Transaero']], { lh: 1997, end: 'Transaero, Russia\'s second airline, stopped flying in October 2015 under its debts.' }),
  A('s7', 'RU', [[1992, 2005, 'Sibir Airlines'], [2005, 9999, 'S7 Airlines']], { w: 2 }),
  A('utair', 'RU', [[1991, 2002, 'Tyumenaviatrans'], [2002, 9999, 'UTair']]),
  A('rossiya', 'RU', [[1992, 2006, 'Pulkovo Aviation Enterprise'], [2006, 9999, 'Rossiya Airlines']], { state: [[1992, 9999]] }),
  A('pobeda', 'RU', [[2014, 9999, 'Pobeda']], { size: M }),
  A('uia', 'UA', [[1992, 2022, 'Ukraine International Airlines']], { end: 'Russia invaded on 24 February 2022 and Ukraine closed its airspace: Ukraine International Airlines\' aircraft were stranded abroad or grounded, its flights suspended and most of its people laid off.' }),

  /* ---- The Americas ---- */
  A('mexicana', 'MX', [[1921, 2010, 'Mexicana de Aviación']], { state: [[1982, 2005]], w: 3, end: 'Mexicana stopped flying on 28 August 2010, bankrupt; 8,000 people were out of work.' }),
  // Approximation: Aeroméxico's long-haul from its Madrid and Paris flights of the 1970s.
  A('aeromexico', 'MX', [[1934, 1972, 'Aeronaves de México'], [1972, 9999, 'Aeroméxico']], { lh: 1972, state: [[1959, 1988]], flag: true, w: 3 }),
  A('interjet', 'MX', [[2005, 2020, 'Interjet']], { end: 'Interjet stopped flying in December 2020, months behind on wages.', noSeverance: true }),
  A('volaris', 'MX', [[2006, 9999, 'Volaris']], { w: 2 }),
  A('vivaAerobus', 'MX', [[2006, 9999, 'Viva Aerobus']]),
  A('aeroposta', 'AR', [[1929, 1950, 'Aeroposta Argentina']], { size: M, into: 'aerolineas' }),
  A('aerolineas', 'AR', [[1950, 9999, 'Aerolíneas Argentinas']], { lh: 1950, state: [[1950, 1990], [2008, 9999]], flag: true, w: 3 }),
  A('austral', 'AR', [[1957, 9999, 'Austral Líneas Aéreas']], { size: M, state: [[1980, 1987], [2008, 9999]] }),
  A('latamAr', 'AR', [[2005, 2016, 'LAN Argentina'], [2016, 2020, 'LATAM Argentina']], { size: M, end: 'LATAM closed its Argentine airline in June 2020.' }),
  A('flybondi', 'AR', [[2018, 9999, 'Flybondi']], { size: M }),
  A('varig', 'BR', [[1927, 2006, 'Varig']], { sizes: [[1927, S], [1942, M], [1950, 'large']], lh: 1955, flag: true, w: 3, end: 'Varig, once the great airline of Latin America, was sold off in pieces in July 2006; thousands lost their jobs and the pension fund (Aerus) collapsed.' }),
  A('cruzeiro', 'BR', [[1927, 1943, 'Syndicato Condor'], [1943, 1993, 'Cruzeiro do Sul']], { into: 'varig' }),
  A('panair', 'BR', [[1930, 1965, 'Panair do Brasil']], { lh: 1946, end: 'The military government cancelled Panair do Brasil\'s licences in February 1965 and its people were out overnight.' }),
  A('vasp', 'BR', [[1933, 2005, 'VASP']], { end: 'VASP stopped flying in January 2005.' }),
  A('real', 'BR', [[1946, 1961, 'REAL Aerovias']], { into: 'varig' }),
  A('transbrasil', 'BR', [[1955, 1972, 'Sadia'], [1972, 2001, 'Transbrasil']], { end: 'Transbrasil stopped flying in December 2001.' }),
  A('tam', 'BR', [[1976, 2016, 'TAM'], [2016, 9999, 'LATAM Brasil']], { lh: 2002, w: 2 }),
  A('gol', 'BR', [[2001, 9999, 'Gol']], { w: 2 }),
  A('azul', 'BR', [[2008, 9999, 'Azul']], { lh: 2014, w: 2 }),

  /* ---- Africa and the Middle East ---- */
  A('saa', 'ZA', [[1929, 1934, 'Union Airways'], [1934, 9999, 'South African Airways']], { sizes: [[1929, S], [1934, M], [1946, 'large']], lh: 1945, state: [[1934, 9999]], flag: true, w: 3 }),
  A('comairZa', 'ZA', [[1946, 2022, 'Comair']], { end: 'Comair, which flew British Airways\' South African routes and kulula, stopped flying in June 2022.' }),
  A('kulula', 'ZA', [[2001, 2022, 'kulula.com']], { size: M, end: 'kulula.com stopped flying with its owner Comair in June 2022.' }),
  A('airlink', 'ZA', [[1992, 9999, 'Airlink']], { size: M }),
  A('flySafair', 'ZA', [[2014, 9999, 'FlySafair']]),
  A('eaa', 'KE', [[1946, 1977, 'East African Airways']], { lh: 1960, state: [[1946, 1977]], flag: true, w: 3, end: 'East African Airways collapsed early in 1977 as the East African Community broke apart.' }),
  A('kenyaAirways', 'KE', [[1977, 9999, 'Kenya Airways']], { lh: 1977, state: [[1977, 1996]], flag: true, w: 3 }),
  A('jambojet', 'KE', [[2014, 9999, 'Jambojet']], { size: M }),
  A('nigeriaAirways', 'NG', [[1958, 1971, 'WAAC (Nigeria)'], [1971, 2003, 'Nigeria Airways']], { lh: [[1977, 2003]], state: [[1961, 2003]], flag: true, w: 3, end: 'Nigeria Airways was wound up in 2003, its fleet down to a handful of aircraft.' }),
  A('virginNigeria', 'NG', [[2005, 2010, 'Virgin Nigeria'], [2010, 2012, 'Air Nigeria']], { size: M, end: 'Air Nigeria stopped flying in September 2012.' }),
  A('arik', 'NG', [[2006, 9999, 'Arik Air']]),
  A('airPeace', 'NG', [[2014, 9999, 'Air Peace']]),
  A('egyptair', 'EG', [[1932, 1949, 'Misr Airwork'], [1949, 1960, 'Misrair'], [1960, 1971, 'United Arab Airlines'], [1971, 9999, 'EgyptAir']], { state: [[1961, 9999]], flag: true, w: 3 }),
  A('elal', 'IL', [[1948, 9999, 'El Al']], { lh: 1951, state: [[1948, 2004]], flag: true, w: 3 }),
  A('arkia', 'IL', [[1949, 9999, 'Arkia']], { size: M }),
  A('israir', 'IL', [[1996, 9999, 'Israir']], { size: M }),
  A('palestinian', 'PS', [[1995, 9999, 'Palestinian Airlines']], { size: S, state: [[1995, 9999]], flag: true }),
  A('iranianAirways', 'IR', [[1946, 1962, 'Iranian Airways']], { size: M, into: 'iranAir' }),
  A('iranAir', 'IR', [[1962, 9999, 'Iran Air']], { lh: 1976, state: [[1962, 9999]], flag: true, w: 3 }),
  A('mahan', 'IR', [[1992, 9999, 'Mahan Air']]),
  A('saudia', 'SA', [[1945, 9999, 'Saudia (Saudi Arabian Airlines)']], { lh: 1981, state: [[1945, 9999]], flag: true, w: 3 }),
  A('flynas', 'SA', [[2007, 9999, 'flynas']]),
  A('emirates', 'AE', [[1985, 9999, 'Emirates']], { lh: 1987, state: [[1985, 9999]], flag: true, w: 3 }),
  A('etihad', 'AE', [[2003, 9999, 'Etihad Airways']], { lh: 2004, state: [[2003, 9999]], w: 2 }),
  A('flydubai', 'AE', [[2009, 9999, 'flydubai']], { state: [[2009, 9999]] }),
  A('airArabia', 'AE', [[2003, 9999, 'Air Arabia']]),
  A('qatar', 'QA', [[1994, 9999, 'Qatar Airways']], { lh: 2000, state: [[1997, 9999]], flag: true, w: 3 }),

  /* ---- Asia ---- */
  A('cnac', 'CN', [[1929, 1949, 'China National Aviation Corporation (CNAC)']], { size: M, end: 'In November 1949 CNAC\'s crews flew their aircraft to the new People\'s Republic, and the company ended.' }),
  A('airChina', 'CN', [[1988, 9999, 'Air China']], { lh: 1988, state: [[1988, 9999]], flag: true, w: 3 }),
  A('chinaEastern', 'CN', [[1988, 9999, 'China Eastern Airlines']], { lh: 1988, state: [[1988, 9999]], w: 3 }),
  A('chinaSouthern', 'CN', [[1988, 9999, 'China Southern Airlines']], { lh: 1997, state: [[1988, 9999]], w: 3 }),
  A('hainan', 'CN', [[1993, 9999, 'Hainan Airlines']], { lh: 2008, w: 2 }),
  A('spring', 'CN', [[2005, 9999, 'Spring Airlines']]),
  A('koreanAir', 'KR', [[1948, 1962, 'Korean National Airlines'], [1962, 1984, 'Korean Air Lines'], [1984, 9999, 'Korean Air']], { sizes: [[1948, M], [1969, 'large']], lh: 1973, state: [[1962, 1969]], flag: true, w: 3 }),
  A('asiana', 'KR', [[1988, 9999, 'Asiana Airlines']], { lh: 1991, w: 2 }),
  A('jejuAir', 'KR', [[2005, 9999, 'Jeju Air']]),
  A('jinAir', 'KR', [[2008, 9999, 'Jin Air']], { size: M }),
  A('msaSg', 'SG', [[1947, 1963, 'Malayan Airways'], [1963, 1966, 'Malaysian Airways'], [1966, 1972, 'Malaysia-Singapore Airlines']], { into: 'sia', layoff: 0.05 }),
  A('sia', 'SG', [[1972, 9999, 'Singapore Airlines']], { lh: 1972, state: [[1972, 9999]], flag: true, w: 3 }),
  A('silkair', 'SG', [[1989, 2021, 'SilkAir']], { size: M, into: 'sia' }),
  A('scoot', 'SG', [[2012, 9999, 'Scoot']], { lh: 2012 }),
  A('tigerSg', 'SG', [[2004, 2017, 'Tiger Airways']], { size: M, into: 'scoot' }),
  A('jetstarAsia', 'SG', [[2004, 2025, 'Jetstar Asia']], { size: M, end: 'Jetstar Asia stopped flying at the end of July 2025.' }),
  A('msaMy', 'MY', [[1947, 1963, 'Malayan Airways'], [1963, 1966, 'Malaysian Airways'], [1966, 1972, 'Malaysia-Singapore Airlines']], { into: 'mas', layoff: 0.05 }),
  // Approximation: MAS's long-haul from its first London flights (about 1974).
  A('mas', 'MY', [[1972, 1987, 'Malaysian Airline System (MAS)'], [1987, 9999, 'Malaysia Airlines']], { lh: 1974, state: [[1972, 9999]], flag: true, w: 3 }),
  A('airAsia', 'MY', [[2001, 9999, 'AirAsia']], { w: 2 }),
  A('hkAirways', 'HK', [[1947, 1959, 'Hong Kong Airways']], { size: M, into: 'cathay' }),
  A('cathay', 'HK', [[1946, 9999, 'Cathay Pacific']], { sizes: [[1946, M], [1960, 'large']], lh: 1980, flag: true, w: 3 }),
  A('dragonair', 'HK', [[1985, 2016, 'Dragonair'], [2016, 2020, 'Cathay Dragon']], { end: 'Cathay Pacific closed Cathay Dragon in October 2020.' }),
  A('hkExpress', 'HK', [[2013, 9999, 'HK Express']], { size: M }),
  A('pal', 'PH', [[1941, 9999, 'Philippine Air Lines']], { lh: 1946, state: [[1977, 1992]], flag: true, w: 3 }),
  A('cebuPacific', 'PH', [[1996, 9999, 'Cebu Pacific']], { w: 2 }),
  // Approximation: Garuda's long-haul from its DC-8 flights to Europe (about 1966).
  A('garuda', 'ID', [[1950, 1985, 'Garuda Indonesian Airways'], [1985, 9999, 'Garuda Indonesia']], { lh: 1966, state: [[1950, 9999]], flag: true, w: 3 }),
  A('merpati', 'ID', [[1962, 2014, 'Merpati Nusantara Airlines']], { state: [[1962, 2014]], end: 'Merpati, the state\'s domestic airline, stopped flying in February 2014, months behind on wages.', noSeverance: true }),
  A('lion', 'ID', [[2000, 9999, 'Lion Air']], { w: 2 }),
  A('thaiDomestic', 'TH', [[1951, 1988, 'Thai Airways Company']], { size: M, state: [[1951, 1988]], into: 'thai' }),
  A('thai', 'TH', [[1960, 9999, 'Thai Airways International']], { lh: 1971, state: [[1960, 2020]], flag: true, w: 3 }),
  A('bangkokAirways', 'TH', [[1986, 9999, 'Bangkok Airways']], { size: M }),
  A('thaiAirAsia', 'TH', [[2003, 9999, 'Thai AirAsia']]),
  A('orient', 'PK', [[1946, 1955, 'Orient Airways']], { size: M, into: 'pia' }),
  A('pia', 'PK', [[1955, 9999, 'Pakistan International Airlines (PIA)']], { lh: 1960, state: [[1955, 9999]], flag: true, w: 3 }),
  A('airblue', 'PK', [[2004, 9999, 'Airblue']], { size: M }),
  A('airVietnam', 'VN', [[1951, 1975, 'Air Vietnam']], { size: M, end: 'Air Vietnam stopped flying with the fall of Saigon in April 1975.' }),
  A('vietnamAirlines', 'VN', [[1993, 9999, 'Vietnam Airlines']], { lh: 1997, state: [[1993, 9999]], flag: true, w: 3 }),
  A('vietjet', 'VN', [[2011, 9999, 'VietJet Air']], { w: 2 }),
];

/**
 * Years in which a country's civil aviation was shut and nobody was hiring flight crews:
 * [cc, from, until, why]. Approximation: by whole years. Countries whose airlines kept flying
 * through war (Syrian Air, Yemenia from Aden, Ariana and Kam Air under the Taliban, Aeroflot
 * at home under sanctions) aren't listed.
 */
export const AIR_CLOSED = [
  ['UA', 2022, 9999, 'Ukraine\'s airspace has been closed to civil flights since the Russian invasion of 24 February 2022: its airlines are grounded'],
  ['DE', 1945, 1955, 'The Allies forbid German civil aviation: Lufthansa flies again only in 1955'],
  ['AT', 1945, 1956, 'Civil aviation is forbidden under the Allied occupation: Austrian Airlines comes in 1957'],
  ['JP', 1945, 1951, 'The occupation forbids Japanese civil aviation until 1951'],
  ['IQ', 1991, 2004, 'UN sanctions and the no-fly zones have grounded Iraqi Airways'],
  ['LY', 2011, 2012, 'The war and the UN no-fly zone have closed Libya\'s skies'],
  ['KW', 1990, 1991, 'Iraq has occupied Kuwait; Kuwait Airways flies in exile from Cairo'],
];
/** Why no airline is hiring in a country this year (null: they are). */
export const airClosed = (cc, y) => AIR_CLOSED.find(([c, from, until]) => c === cc && y >= from && y < until)?.[3] ?? null;

const ORDER = ['micro', 'small', 'medium', 'large', 'enterprise', 'mega'];
const within = (rows, y) => rows.some(([a, b]) => y >= a && y < b);
export const airlineName = (f, y) => f?.names.find(([from, until]) => y >= from && y < until)?.[2] ?? null;
/** Did the airline fly long-haul in year y? */
export function longHaulAt(f, y) {
  const lh = f?.air?.lh;
  if (lh == null) return false;
  return typeof lh === 'number' ? y >= lh : within(lh, y);
}
/** Was the airline the state's in year y? */
export const airStateAt = (f, y) => Boolean(f?.air?.state && within(f.air.state, y));
/**
 * The airline's size in year y: its row of the day, 'enterprise' only while it flew long-haul (the
 * long-haul captains' rung needs it), never more than 'large' otherwise.
 */
export function airSizeAt(f, y) {
  const a = f?.air;
  if (!a) return null;
  let base = a.size;
  for (const [from, s] of a.sizes ?? []) if (y >= from) base = s;
  if (longHaulAt(f, y) && ORDER.indexOf(base) >= ORDER.indexOf('large')) return 'enterprise';
  return ORDER.indexOf(base) > ORDER.indexOf('large') ? 'large' : base;
}
/** The airlines flying in a country in a year. */
export const airlinesIn = (cc, y) => AIRLINE_FIRMS.filter((f) => !f.hidden && f.cc.includes(cc) && airlineName(f, y));
/** A state airline here and now: the one given if it is the state's, else one of them (null: none). */
export function stateAirline(cc, y, pick = (list) => list[0], preferId = null) {
  const list = airlinesIn(cc, y).filter((f) => airStateAt(f, y));
  if (!list.length) return null;
  return list.find((f) => f.id === preferId) ?? pick(list);
}
/** The flag carrier of the day from the rows (null where none is marked). */
export function flagAirline(cc, y) {
  const list = airlinesIn(cc, y).filter((f) => f.air.flag);
  return list.length ? airlineName(list.sort((a, b) => b.weight - a.weight)[0], y) : null;
}
