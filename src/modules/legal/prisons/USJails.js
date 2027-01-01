/**
 * America's jails by name. A jail belongs to the county (the parish in Louisiana, the independent
 * city in Virginia), not the city: Austin's is the Travis County jail. Five states run their jails
 * themselves (Alaska, Hawaii, Connecticut, Rhode Island, Vermont, Delaware), and West Virginia and
 * parts of Virginia moved to regional jails in the 1990s.
 *
 *   COUNTY         region → the county (or parish) it sits in
 *   CITY_JAILS     region → [from, to, name, flags]: r holds people awaiting trial, s serves short
 *                  sentences, w women only. Big cities kept separate places for each.
 */

const NEVER = 9999;
const J = (from, to, name, flags = 'rs') => [from, to, name, flags];

export const COUNTY = {
  rural: 'Flathead', smalltown: 'Black Hawk', midcity: 'Franklin', sunbelt: 'Travis', chicago: 'Cook', sf: 'San Francisco', miami: 'Dade', seattle: 'King', denver: 'Denver',
  gunnison: 'Gunnison', atlanta: 'Fulton', charlotte: 'Mecklenburg', raleigh: 'Wake', asheville: 'Buncombe', philadelphia: 'Philadelphia', pittsburgh: 'Allegheny', boston: 'Suffolk',
  detroit: 'Wayne', minneapolis: 'Hennepin', nashville: 'Davidson', neworleans: 'Orleans', phoenix: 'Maricopa', lasvegas: 'Clark', elko: 'Elko', saltlake: 'Salt Lake', portland: 'Multnomah',
  bend: 'Deschutes', appalachia: 'Raleigh', amarillo: 'Potter', losangeles: 'Los Angeles', sandiego: 'San Diego', houston: 'Harris', dallas: 'Dallas', sanantonio: 'Bexar',
  jacksonvillefl: 'Duval', tampa: 'Hillsborough', coloradosprings: 'El Paso', tacoma: 'Pierce', dayton: 'Montgomery', columbusga: 'Muscogee', fayetteville: 'Cumberland', killeen: 'Bell',
  clarksville: 'Montgomery', jacksonvillenc: 'Onslow', pensacola: 'Escambia', ogden: 'Weber', yuma: 'Yuma', valdosta: 'Lowndes', greatfalls: 'Cascade', watertown: 'Jefferson',
  stafford: 'Stafford', fallon: 'Churchill', twentyninepalms: 'San Bernardino', leesville: 'Vernon', marfa: 'Presidio', eureka: 'Humboldt', flagstaff: 'Coconino', moab: 'Grand',
  burns: 'Harney', houghton: 'Houghton', ely: 'St. Louis', decorah: 'Winneshiek', galena: 'Jo Daviess', wellsboro: 'Tioga', elkins: 'Randolph', boone: 'Watauga',
  natchitoches: 'Natchitoches', waycross: 'Ware', nantucket: 'Nantucket', athens: 'Athens', cookeville: 'Putnam', norfolk: 'Norfolk', nyc: 'New York',
};
/** Dade County became Miami-Dade County in 1997. */
export const countyIn = (regionId, y) => (regionId === 'miami' && y >= 1997 ? 'Miami-Dade' : COUNTY[regionId] ?? null);

/** States whose jails are the state's own. */
export const STATE_RUN_JAILS = new Set(['AK', 'HI', 'CT', 'RI', 'VT', 'DE']);

export const CITY_JAILS = {
  nyc: [J(1838, 1974, 'the Tombs', 'r'), J(1983, NEVER, 'the Manhattan Detention Complex ("the Tombs")', 'r'), J(1832, 1921, 'the Penitentiary on Blackwell\'s Island', 's'), J(1921, 1935, 'the Penitentiary on Welfare Island', 's'),
    J(1932, NEVER, 'Rikers Island'), J(1876, 1932, 'the Women\'s Prison, Blackwell\'s Island', 'sw'), J(1932, 1971, 'the Women\'s House of Detention, Greenwich Village', 'rsw'),
    J(1971, 1988, 'the Correctional Institution for Women, Rikers Island', 'rsw'), J(1988, NEVER, 'the Rose M. Singer Center, Rikers Island', 'rsw')],
  chicago: [J(1831, 1874, 'the Cook County Jail'), J(1874, 1929, 'the Cook County Jail, Hubbard Street', 'r'), J(1929, 1969, 'the Cook County Jail, 26th and California', 'r'),
    J(1969, NEVER, 'the Cook County Department of Corrections, 26th and California'), J(1871, 1969, 'the House of Correction ("the Bridewell")', 's')],
  losangeles: [J(1850, 1925, 'the Los Angeles County Jail'), J(1925, 1963, 'the Hall of Justice Jail'), J(1963, NEVER, 'Men\'s Central Jail'), J(1997, NEVER, 'the Twin Towers Correctional Facility'),
    J(1963, 1997, 'the Sybil Brand Institute for Women', 'rsw'), J(1997, 2006, 'the Twin Towers Correctional Facility (the women\'s tower)', 'rsw'), J(2006, NEVER, 'the Century Regional Detention Facility, Lynwood', 'rsw')],
  // Approximation: the Broadway jail's closing year.
  sf: [J(1850, 1961, 'the San Francisco County Jail, Broadway', 'r'), J(1961, NEVER, 'the county jail at the Hall of Justice, 850 Bryant Street', 'r'), J(1934, 2006, 'San Francisco County Jail No. 2, San Bruno', 's'), J(2006, NEVER, 'County Jail No. 5, San Bruno', 's')],
  philadelphia: [J(1835, 1963, 'Moyamensing Prison'), J(1896, 1995, 'Holmesburg Prison'), J(1963, NEVER, 'the Philadelphia Detention Center', 'r'), J(1995, NEVER, 'the Curran-Fromhold Correctional Facility'),
    J(2004, NEVER, 'the Riverside Correctional Facility', 'rsw')],
  boston: [J(1851, 1990, 'the Charles Street Jail', 'r'), J(1990, NEVER, 'the Nashua Street Jail', 'r'), J(1896, 1991, 'the Deer Island House of Correction', 's'), J(1991, NEVER, 'the Suffolk County House of Correction, South Bay', 's')],
  dc: [J(1839, 1875, 'the Blue Jug (the old District jail)'), J(1875, 1976, 'the D.C. Jail (the Washington Asylum and Jail)'), J(1976, NEVER, 'the D.C. Jail (Central Detention Facility)'), J(1910, 2001, 'the Occoquan Workhouse, Lorton', 's')],
  detroit: [J(1861, 1986, 'the Detroit House of Correction ("DeHoCo")', 's')],
  neworleans: [J(1834, 1895, 'the Old Parish Prison'), J(1895, 2015, 'Orleans Parish Prison'), J(2015, NEVER, 'the Orleans Justice Center')],
  phoenix: [J(1880, 2005, 'the Maricopa County Jail', 'r'), J(2005, NEVER, 'the Fourth Avenue Jail', 'r'), J(1993, 2017, 'Tent City (the Maricopa County tent jail)', 's'), J(2004, NEVER, 'the Lower Buckeye Jail', 's')],
  dallas: [J(1982, NEVER, 'the Lew Sterrett Justice Center (Dallas County Jail)')],
  houston: [J(2003, NEVER, 'the Harris County Jail, 1200 Baker Street')],
  // Approximation: the Pre-Trial Detention Center's opening year.
  miami: [J(1928, 1961, 'the Dade County Jail (the courthouse tower)'), J(1961, NEVER, 'the Pre-Trial Detention Center, Miami', 'r'), J(1990, NEVER, 'the Turner Guilford Knight Correctional Center', 's')],
  seattle: [J(1986, NEVER, 'the King County Correctional Facility')],
  atlanta: [J(1989, NEVER, 'the Fulton County Jail, Rice Street')],
  lasvegas: [J(1984, NEVER, 'the Clark County Detention Center')],
  sanantonio: [J(1988, NEVER, 'the Bexar County Adult Detention Center')],
  norfolk: [J(1800, NEVER, 'the Norfolk City Jail')],
  stafford: [J(2000, NEVER, 'the Rappahannock Regional Jail')],
  appalachia: [J(1994, NEVER, 'the Southern Regional Jail, Beaver')],
  elkins: [J(2005, NEVER, 'the Tygart Valley Regional Jail')],
  // Alaska's and Hawaii's jails are the state's. Approximation: the Anchorage jails' dates.
  anchorage: [J(1880, 1959, 'the U.S. Marshal\'s jail, Anchorage'), J(1959, 1984, 'the Sixth Avenue Jail, Anchorage'), J(1984, 2002, 'the Cook Inlet Pretrial Facility'), J(2002, NEVER, 'the Anchorage Correctional Complex')],
  fairbanks: [J(1880, 1959, 'the U.S. Marshal\'s jail, Fairbanks'), J(1959, NEVER, 'the Fairbanks Correctional Center')],
  kodiak: [J(1880, NEVER, 'the Kodiak jail')],
  honolulu: [J(1857, 1975, 'Oʻahu Prison, Iwilei'), J(1975, NEVER, 'the Oʻahu Community Correctional Center')],
  hilo: [J(1900, 1977, 'the Hilo jail'), J(1977, NEVER, 'the Hawaiʻi Community Correctional Center')],
};

/** The name of a county's own jail, in the state's style. */
export function countyJailName(stateId, county, y) {
  if (!county) return null;
  if (stateId === 'LA') return `the ${county} Parish Jail`;
  if (stateId === 'MA') return `the ${county} County Jail and House of Correction`;
  if (stateId === 'VA' && county === 'Norfolk') return 'the Norfolk City Jail';
  if (county === 'San Francisco' || county === 'Denver' || county === 'Philadelphia') return `the ${county} County Jail`;
  // Some counties call theirs a detention center (approximation: from the 1980s).
  return y >= 1985 && ['Mecklenburg', 'Wake', 'Clark'].includes(county) ? `the ${county} County Detention Center` : `the ${county} County Jail`;
}
