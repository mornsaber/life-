/**
 * America's prisons by name: every state's penitentiaries and correctional facilities with the
 * years they held prisoners, the federal prisons by era, the women's prisons, the private prisons
 * under contract, and where each state kept its death row.
 *
 *   [from, to, name, flags]   open from `from` up to (not including) `to`; 9999 = still open.
 *   flags: x maximum, m medium, n minimum (camps, farms, honor units); none = the state's one
 *          general penitentiary of its day, which took every grade of prisoner. w = women only.
 *
 * Names are the names of their day: New York's prisons became "Correctional Facilities" in 1970,
 * Texas farms became "Units", California's institutions took their modern names in the 1940s–80s.
 * Where a state's list is thin in a period (before its first penitentiary, a territory that sent
 * its convicts elsewhere), the comment says so and the chooser falls back to the state's style
 * (GENERIC below): "the State Penitentiary at <capital>".
 */

const NEVER = 9999;
const P = (from, to, name, flags = '') => [from, to, name, flags];

/** State capitals, for the generic name where the list is thin. */
export const CAPITALS = {
  AL: 'Montgomery', AK: 'Juneau', AZ: 'Phoenix', AR: 'Little Rock', CA: 'Sacramento', CO: 'Denver', CT: 'Hartford', DE: 'Dover', DC: 'Washington', FL: 'Tallahassee',
  GA: 'Atlanta', HI: 'Honolulu', ID: 'Boise', IL: 'Springfield', IN: 'Indianapolis', IA: 'Des Moines', KS: 'Topeka', KY: 'Frankfort', LA: 'Baton Rouge', ME: 'Augusta',
  MD: 'Annapolis', MA: 'Boston', MI: 'Lansing', MN: 'Saint Paul', MS: 'Jackson', MO: 'Jefferson City', MT: 'Helena', NE: 'Lincoln', NV: 'Carson City', NH: 'Concord',
  NJ: 'Trenton', NM: 'Santa Fe', NY: 'Albany', NC: 'Raleigh', ND: 'Bismarck', OH: 'Columbus', OK: 'Oklahoma City', OR: 'Salem', PA: 'Harrisburg', RI: 'Providence',
  SC: 'Columbia', SD: 'Pierre', TN: 'Nashville', TX: 'Austin', UT: 'Salt Lake City', VT: 'Montpelier', VA: 'Richmond', WA: 'Olympia', WV: 'Charleston', WI: 'Madison', WY: 'Cheyenne',
};

/** New York renamed its prisons "Correctional Facilities" in 1970. */
const NY = (from, to, place, flags, old = `${place} State Prison`) => (from >= 1970 ? [P(from, to, `${place} Correctional Facility`, flags)] : [P(from, Math.min(to, 1970), old, flags), ...(to > 1970 ? [P(1970, to, `${place} Correctional Facility`, flags)] : [])]);
/** Texas prison farms and units ("the Ramsey farm" became the Ramsey Unit in the 1960s; approximation: 1965). */
const TX = (from, to, place, flags) => [P(from, Math.min(to, 1965), `the ${place} State Farm`, flags), ...(to > 1965 ? [P(Math.max(from, 1965), to, `the ${place} Unit`, flags)] : [])];

export const STATE_PRISONS = {
  AL: [P(1841, 1923, 'Wetumpka State Penitentiary'), P(1923, 1969, 'Kilby Prison', 'x'), P(1939, 2018, 'Draper Correctional Center', 'm'), P(1969, NEVER, 'Holman Correctional Facility', 'x'),
    P(1955, NEVER, 'Fountain Correctional Facility, Atmore', 'm'), P(1978, NEVER, 'Staton Correctional Facility', 'm'), P(1982, NEVER, 'William E. Donaldson Correctional Facility', 'x'),
    P(1983, NEVER, 'St. Clair Correctional Facility', 'x'), P(1984, NEVER, 'Limestone Correctional Facility', 'm'), P(1981, NEVER, 'Elmore Correctional Facility', 'n')],
  // Alaska: before statehood its convicts went to the federal penitentiary on McNeil Island.
  AK: [P(1880, 1959, 'the federal penitentiary on McNeil Island (Alaska\'s territorial prisoners)'), P(1959, 1988, 'Palmer Correctional Center', 'm'), P(1976, NEVER, 'Lemon Creek Correctional Center, Juneau', 'm'),
    P(1983, NEVER, 'Wildwood Correctional Center, Kenai', 'm'), P(1988, NEVER, 'Spring Creek Correctional Center, Seward', 'x'), P(2012, NEVER, 'Goose Creek Correctional Center', 'm')],
  AZ: [P(1876, 1909, 'the Yuma Territorial Prison'), P(1908, NEVER, 'Arizona State Prison, Florence', 'x'), P(1979, NEVER, 'Arizona State Prison Complex – Tucson', 'm'),
    P(1985, NEVER, 'Arizona State Prison Complex – Douglas', 'n'), P(1991, NEVER, 'Arizona State Prison Complex – Eyman, Florence', 'x'), P(1998, NEVER, 'Arizona State Prison Complex – Lewis, Buckeye', 'm')],
  AR: [P(1842, 1933, 'the Arkansas State Penitentiary, Little Rock ("the Walls")'), P(1902, NEVER, 'the Cummins Unit (Cummins Prison Farm)', 'x'), P(1916, NEVER, 'the Tucker Unit (Tucker Prison Farm)', 'm'),
    P(1983, NEVER, 'the Maximum Security Unit, Tucker', 'x'), P(1987, NEVER, 'the Varner Unit', 'x'), P(1992, NEVER, 'the East Arkansas Regional Unit', 'm')],
  CA: [P(1852, 2024, 'San Quentin State Prison', 'x'), P(2024, NEVER, 'the San Quentin Rehabilitation Center', 'm'), P(1880, NEVER, 'Folsom State Prison', 'x'), P(1941, NEVER, 'the California Institution for Men, Chino', 'm'),
    P(1946, NEVER, 'the Correctional Training Facility, Soledad', 'm'), P(1953, NEVER, 'Deuel Vocational Institution, Tracy', 'm'), P(1954, NEVER, 'the California Men\'s Colony, San Luis Obispo', 'm'),
    P(1955, NEVER, 'the California Medical Facility, Vacaville', 'm'), P(1963, 2023, 'the California Correctional Center, Susanville', 'n'), P(1986, NEVER, 'California State Prison, Sacramento ("New Folsom")', 'x'),
    P(1987, NEVER, 'Avenal State Prison', 'n'), P(1988, NEVER, 'California State Prison, Corcoran', 'x'), P(1989, NEVER, 'Pelican Bay State Prison', 'x'), P(1992, NEVER, 'Calipatria State Prison', 'x'),
    P(1995, NEVER, 'High Desert State Prison, Susanville', 'x'), P(1996, NEVER, 'Salinas Valley State Prison', 'x')],
  CO: [P(1871, NEVER, 'the Colorado State Penitentiary, Cañon City', 'x'), P(1892, NEVER, 'the Buena Vista Reformatory', 'm'), P(1957, NEVER, 'the Fremont Correctional Facility', 'm'),
    P(1987, NEVER, 'the Arkansas Valley Correctional Facility', 'm'), P(1991, NEVER, 'the Limon Correctional Facility', 'm'), P(1993, NEVER, 'Colorado State Penitentiary (CSP)', 'x'), P(1998, NEVER, 'the Sterling Correctional Facility', 'm')],
  CT: [P(1773, 1827, 'Newgate Prison, Simsbury (the old copper mine)'), P(1827, 1963, 'the Connecticut State Prison, Wethersfield'), P(1913, NEVER, 'the Cheshire Reformatory (later Cheshire Correctional Institution)', 'm'),
    P(1963, NEVER, 'the Connecticut Correctional Institution, Somers (Osborn)', 'x'), P(1993, NEVER, 'the MacDougall-Walker Correctional Institution', 'x'), P(1995, NEVER, 'Northern Correctional Institution', 'x'), P(1960, NEVER, 'the Enfield Correctional Institution', 'n')],
  // Delaware had no state prison before 1901: its counties kept convicts (and the whipping post).
  DE: [P(1800, 1901, 'the New Castle County Jail'), P(1901, 1971, 'the New Castle County Workhouse, Greenbank'), P(1971, 2012, 'the Delaware Correctional Center, Smyrna', 'x'),
    P(2012, NEVER, 'the James T. Vaughn Correctional Center, Smyrna', 'x'), P(1931, NEVER, 'the Sussex Correctional Institution, Georgetown', 'm')],
  // The District: the Arsenal penitentiary, then convicts sent out under contract (approximation:
  // Albany), then Lorton in Virginia; since 2001 its felons serve in federal prisons (see FEDERAL).
  DC: [P(1831, 1862, 'the Penitentiary for the District of Columbia (the Arsenal)'), P(1862, 1910, 'the Albany County Penitentiary (District convicts under contract)'), P(1910, 2001, 'the Lorton Reformatory, Virginia')],
  FL: [P(1868, 1877, 'the state prison in the old arsenal at Chattahoochee'), P(1913, 1961, 'the Florida State Prison Farm, Raiford'), P(1961, NEVER, 'Florida State Prison, Starke', 'x'),
    P(1959, NEVER, 'Union Correctional Institution, Raiford', 'x'), P(1932, 2011, 'Glades Correctional Institution', 'm'), P(1949, NEVER, 'Apalachee Correctional Institution', 'm'),
    P(1957, NEVER, 'Avon Park Correctional Institution', 'n'), P(1989, NEVER, 'Charlotte Correctional Institution', 'x'), P(1997, NEVER, 'Santa Rosa Correctional Institution', 'x')],
  GA: [P(1817, 1868, 'the Georgia State Penitentiary, Milledgeville'), P(1911, 1937, 'the State Prison Farm, Milledgeville'), P(1937, NEVER, 'Georgia State Prison, Reidsville', 'x'),
    P(1969, NEVER, 'the Georgia Diagnostic and Classification Prison, Jackson', 'x'), P(1963, NEVER, 'Valdosta State Prison', 'm'), P(1990, NEVER, 'Hays State Prison', 'x'), P(1992, NEVER, 'Smith State Prison', 'x')],
  HI: [P(1857, 1975, 'Oʻahu Prison, Iwilei'), P(1946, 2009, 'Kūlani Correctional Facility', 'n'), P(1985, NEVER, 'Waiawa Correctional Facility', 'n'), P(1987, NEVER, 'Hālawa Correctional Facility', 'x')],
  ID: [P(1872, 1973, 'the Idaho State Penitentiary, Boise'), P(1973, NEVER, 'the Idaho State Correctional Institution, Kuna', 'm'), P(1974, NEVER, 'the Idaho Correctional Institution–Orofino', 'm'), P(1989, NEVER, 'the Idaho Maximum Security Institution', 'x')],
  IL: [P(1833, 1860, 'the Alton Penitentiary'), P(1858, 2002, 'Joliet Prison'), P(1878, NEVER, 'Menard (the Southern Illinois Penitentiary, Chester)', 'x'), P(1925, NEVER, 'Stateville Penitentiary', 'x'),
    P(1871, NEVER, 'the Pontiac Correctional Center (the old state reformatory)', 'x'), P(1941, NEVER, 'the Sheridan Correctional Center', 'm'), P(1965, NEVER, 'the Vienna Correctional Center', 'n'),
    P(1983, NEVER, 'the Dixon Correctional Center', 'm'), P(1998, 2013, 'Tamms Correctional Center (supermax)', 'x')],
  IN: [P(1822, 1860, 'the Indiana State Prison, Jeffersonville'), P(1860, NEVER, 'the Indiana State Prison, Michigan City', 'x'), P(1923, NEVER, 'the Indiana Reformatory, Pendleton', 'm'),
    P(1914, NEVER, 'the Indiana State Farm, Putnamville', 'n'), P(1951, NEVER, 'the Westville Correctional Facility', 'm'), P(1992, NEVER, 'the Wabash Valley Correctional Facility', 'x')],
  IA: [P(1839, NEVER, 'the Iowa State Penitentiary, Fort Madison', 'x'), P(1872, NEVER, 'the Anamosa State Penitentiary', 'm'), P(1980, NEVER, 'the Clarinda Correctional Facility', 'm'), P(1997, NEVER, 'the Newton Correctional Facility', 'n')],
  KS: [P(1864, 1990, 'the Kansas State Penitentiary, Lansing'), P(1990, NEVER, 'the Lansing Correctional Facility', 'm'), P(1895, NEVER, 'the Hutchinson Reformatory (Hutchinson Correctional Facility)', 'm'),
    P(1988, NEVER, 'the Ellsworth Correctional Facility', 'm'), P(1991, NEVER, 'the El Dorado Correctional Facility', 'x')],
  KY: [P(1800, 1937, 'the Kentucky State Penitentiary, Frankfort'), P(1890, NEVER, 'the Kentucky State Penitentiary, Eddyville ("the Castle on the Cumberland")', 'x'), P(1937, NEVER, 'the Kentucky State Reformatory, La Grange', 'm'),
    P(1981, NEVER, 'the Luther Luckett Correctional Complex', 'm'), P(1994, NEVER, 'the Green River Correctional Complex', 'm')],
  // Louisiana leased its convicts to Samuel James, who worked them on the Angola plantation, 1880–1901.
  LA: [P(1835, 1917, 'the Louisiana State Penitentiary, Baton Rouge'), P(1901, NEVER, 'the Louisiana State Penitentiary (Angola)', 'x'), P(1976, NEVER, 'the Dixon Correctional Institute', 'm'),
    P(1979, NEVER, 'the Elayn Hunt Correctional Center', 'm'), P(1980, NEVER, 'the David Wade Correctional Center', 'm')],
  ME: [P(1824, 2002, 'the Maine State Prison, Thomaston'), P(2002, NEVER, 'the Maine State Prison, Warren', 'x'), P(1919, NEVER, 'the Maine Correctional Center, Windham', 'm'), P(1987, NEVER, 'the Bolduc Correctional Facility', 'n')],
  MD: [P(1811, 2007, 'the Maryland Penitentiary, Baltimore'), P(1879, 2007, 'the Maryland House of Correction, Jessup', 'm'), P(1932, NEVER, 'the Maryland Correctional Institution–Hagerstown', 'm'),
    P(1987, NEVER, 'the Eastern Correctional Institution, Westover', 'm'), P(1996, NEVER, 'the Western Correctional Institution, Cumberland', 'x'), P(2003, NEVER, 'the North Branch Correctional Institution', 'x')],
  MA: [P(1805, 1955, 'the Massachusetts State Prison, Charlestown'), P(1955, 1985, 'the Massachusetts Correctional Institution, Walpole', 'x'), P(1985, NEVER, 'MCI–Cedar Junction (Walpole)', 'x'),
    P(1878, NEVER, 'the Massachusetts Reformatory, Concord (MCI–Concord)', 'm'), P(1931, NEVER, 'the Norfolk Prison Colony (MCI–Norfolk)', 'm'), P(1998, NEVER, 'the Souza-Baranowski Correctional Center', 'x')],
  MI: [P(1839, 1934, 'the Michigan State Prison, Jackson'), P(1934, NEVER, 'the State Prison of Southern Michigan, Jackson', 'x'), P(1889, NEVER, 'the Marquette Branch Prison', 'x'),
    P(1877, NEVER, 'the Michigan Reformatory, Ionia', 'm'), P(1978, NEVER, 'the Kinross Correctional Facility', 'm'), P(1987, NEVER, 'the Ionia Maximum Correctional Facility', 'x')],
  MN: [P(1853, 1914, 'the Minnesota Territorial (later State) Prison, Stillwater'), P(1914, NEVER, 'the Minnesota State Prison, Stillwater (Bayport)', 'x'), P(1889, NEVER, 'the St. Cloud Reformatory', 'm'),
    P(1963, NEVER, 'the Lino Lakes Correctional Facility', 'm'), P(1982, NEVER, 'the Minnesota Correctional Facility–Oak Park Heights', 'x'), P(1989, NEVER, 'the Minnesota Correctional Facility–Faribault', 'm')],
  MS: [P(1840, 1901, 'the Mississippi State Penitentiary, Jackson ("the Walls")'), P(1901, NEVER, 'the Mississippi State Penitentiary (Parchman Farm)', 'x'), P(1986, NEVER, 'the Central Mississippi Correctional Facility, Pearl', 'm'),
    P(1990, NEVER, 'the South Mississippi Correctional Institution, Leakesville', 'm')],
  MO: [P(1836, 2004, 'the Missouri State Penitentiary, Jefferson City'), P(2004, NEVER, 'the Jefferson City Correctional Center', 'x'), P(1932, NEVER, 'the Algoa Correctional Center', 'n'),
    P(1963, NEVER, 'the Moberly Correctional Center', 'm'), P(1989, NEVER, 'the Potosi Correctional Center', 'x'), P(1997, NEVER, 'the Crossroads Correctional Center, Cameron', 'x')],
  MT: [P(1871, 1979, 'the Montana State Prison, Deer Lodge (the old prison on Main Street)'), P(1979, NEVER, 'the Montana State Prison, Deer Lodge')],
  NE: [P(1869, NEVER, 'the Nebraska State Penitentiary, Lincoln', 'x'), P(1984, NEVER, 'the Omaha Correctional Center', 'm'), P(2001, NEVER, 'the Tecumseh State Correctional Institution', 'x')],
  NV: [P(1862, 2012, 'the Nevada State Prison, Carson City'), P(1964, NEVER, 'the Northern Nevada Correctional Center', 'm'), P(1982, NEVER, 'the Southern Desert Correctional Center, Indian Springs', 'm'),
    P(1989, NEVER, 'Ely State Prison', 'x'), P(1995, NEVER, 'the Lovelock Correctional Center', 'm'), P(2000, NEVER, 'High Desert State Prison', 'x')],
  NH: [P(1812, NEVER, 'the New Hampshire State Prison, Concord', 'x'), P(2000, NEVER, 'the Northern New Hampshire Correctional Facility, Berlin', 'm')],
  NJ: [P(1798, 1997, 'Trenton State Prison'), P(1997, NEVER, 'New Jersey State Prison, Trenton', 'x'), P(1896, 1988, 'Rahway State Prison', 'x'), P(1988, NEVER, 'East Jersey State Prison, Rahway', 'x'),
    P(1929, NEVER, 'the Annandale Reformatory (Mountainview)', 'm'), P(1987, NEVER, 'Northern State Prison, Newark', 'm'), P(1997, NEVER, 'South Woods State Prison', 'm')],
  NM: [P(1885, 1985, 'the Penitentiary of New Mexico, Santa Fe'), P(1985, NEVER, 'the Penitentiary of New Mexico, Santa Fe', 'x'), P(1980, NEVER, 'the Central New Mexico Correctional Facility, Los Lunas', 'm'),
    P(1983, NEVER, 'the Southern New Mexico Correctional Facility, Las Cruces', 'm')],
  NY: [P(1797, 1828, 'Newgate State Prison, Greenwich Village'), ...NY(1817, NEVER, 'Auburn', 'x'), ...NY(1826, 1970, 'Sing Sing', 'x', 'Sing Sing Prison'), P(1970, 1985, 'the Ossining Correctional Facility (Sing Sing)', 'x'), P(1985, NEVER, 'the Sing Sing Correctional Facility', 'x'),
    ...NY(1845, NEVER, 'Clinton', 'x', 'Clinton Prison, Dannemora'), ...NY(1911, NEVER, 'Great Meadow', 'x', 'Great Meadow Prison, Comstock'), ...NY(1931, NEVER, 'Attica', 'x', 'Attica State Prison'),
    ...NY(1949, NEVER, 'Green Haven', 'x', 'Green Haven Prison'), ...NY(1876, NEVER, 'Elmira', 'x', 'the Elmira Reformatory'), ...NY(1932, NEVER, 'Wallkill', 'm', 'Wallkill Prison'),
    ...NY(1935, NEVER, 'Coxsackie', 'm', 'the Coxsackie Vocational Institution'), ...NY(1935, NEVER, 'Woodbourne', 'm', 'the Woodbourne Institution for Defective Delinquents'),
    P(1977, NEVER, 'the Fishkill Correctional Facility', 'm'), P(1976, NEVER, 'the Otisville Correctional Facility', 'm'), P(1988, NEVER, 'the Southport Correctional Facility', 'x'), P(1999, NEVER, 'the Upstate Correctional Facility', 'x'),
    P(1962, NEVER, 'Camp Georgetown', 'n')],
  NC: [P(1870, NEVER, 'Central Prison, Raleigh', 'x'), P(1892, NEVER, 'the Caledonia Prison Farm', 'n'), P(1995, NEVER, 'Marion Correctional Institution', 'x'), P(1950, NEVER, 'the Polk Youth Institution', 'm')],
  ND: [P(1885, NEVER, 'the North Dakota State Penitentiary, Bismarck'), P(1998, NEVER, 'the James River Correctional Center, Jamestown', 'm')],
  OH: [P(1834, 1984, 'the Ohio Penitentiary, Columbus'), P(1896, 1990, 'the Ohio State Reformatory, Mansfield', 'm'), P(1924, NEVER, 'the London Prison Farm (London Correctional Institution)', 'n'),
    P(1955, NEVER, 'the Marion Correctional Institution', 'm'), P(1960, NEVER, 'the Lebanon Correctional Institution', 'm'), P(1966, NEVER, 'the Chillicothe Correctional Institution', 'm'),
    P(1972, NEVER, 'the Southern Ohio Correctional Facility, Lucasville', 'x'), P(1987, NEVER, 'the Ross Correctional Institution', 'x'), P(1990, NEVER, 'the Mansfield Correctional Institution', 'x'),
    P(1998, NEVER, 'the Ohio State Penitentiary, Youngstown (supermax)', 'x')],
  // Oklahoma: before statehood in 1907 its convicts were held under contract at Lansing, Kansas.
  OK: [P(1890, 1908, 'the Kansas State Penitentiary, Lansing (Oklahoma convicts under contract)'), P(1908, NEVER, 'the Oklahoma State Penitentiary, McAlester', 'x'), P(1910, NEVER, 'the Oklahoma State Reformatory, Granite', 'm'),
    P(1978, NEVER, 'the Joseph Harp Correctional Center', 'm'), P(1979, NEVER, 'the Dick Conner Correctional Center', 'm'), P(1980, NEVER, 'the Jess Dunn Correctional Center', 'n')],
  OR: [P(1851, 1866, 'the Oregon Territorial Penitentiary, Portland'), P(1866, NEVER, 'the Oregon State Penitentiary, Salem', 'x'), P(1959, NEVER, 'the Oregon State Correctional Institution', 'm'),
    P(1985, NEVER, 'the Eastern Oregon Correctional Institution, Pendleton', 'm'), P(1991, NEVER, 'the Snake River Correctional Institution', 'x'), P(2000, NEVER, 'the Two Rivers Correctional Institution', 'm')],
  PA: [P(1790, 1829, 'the Walnut Street Jail, Philadelphia'), P(1829, 1971, 'the Eastern State Penitentiary, Philadelphia', 'x'), P(1826, 1985, 'the Western State Penitentiary, Pittsburgh', 'x'), P(1985, 2017, 'SCI Pittsburgh', 'x'),
    P(1929, 2018, 'the State Correctional Institution at Graterford', 'x'), P(2018, NEVER, 'SCI Phoenix', 'x'), P(1889, NEVER, 'the Huntingdon Reformatory (SCI Huntingdon)', 'x'), P(1915, NEVER, 'SCI Rockview, Bellefonte', 'm'),
    P(1941, NEVER, 'SCI Camp Hill', 'm'), P(1960, NEVER, 'SCI Dallas', 'm'), P(1993, NEVER, 'SCI Greene', 'x'), P(1993, NEVER, 'SCI Mahanoy', 'm')],
  RI: [P(1838, 1878, 'the Rhode Island State Prison, Providence'), P(1878, NEVER, 'the Adult Correctional Institutions, Cranston')],
  SC: [P(1867, 1994, 'the South Carolina Penitentiary (Central Correctional Institution), Columbia'), P(1986, NEVER, 'the Lieber Correctional Institution', 'x'), P(1987, NEVER, 'the McCormick Correctional Institution', 'x'),
    P(1988, NEVER, 'the Broad River Correctional Institution', 'x'), P(1993, NEVER, 'the Lee Correctional Institution', 'x'), P(1980, NEVER, 'the Perry Correctional Institution', 'x')],
  SD: [P(1881, NEVER, 'the South Dakota State Penitentiary, Sioux Falls'), P(1984, NEVER, 'the Mike Durfee State Prison, Springfield', 'm')],
  TN: [P(1831, 1898, 'the Tennessee State Penitentiary, Nashville'), P(1898, 1992, 'the Tennessee State Prison, Nashville'), P(1896, 2009, 'the Brushy Mountain State Penitentiary', 'x'),
    P(1971, NEVER, 'the Turney Center Industrial Complex', 'm'), P(1980, NEVER, 'the Morgan County Correctional Complex', 'm'), P(1989, NEVER, 'the Riverbend Maximum Security Institution', 'x'),
    P(1990, NEVER, 'the West Tennessee State Penitentiary', 'x')],
  TX: [P(1849, NEVER, 'the Huntsville Unit ("the Walls")', 'x'), P(1883, 1917, 'the Rusk Penitentiary'), ...TX(1908, NEVER, 'Ramsey', 'm'), ...TX(1917, NEVER, 'Darrington', 'x'), ...TX(1917, NEVER, 'Eastham', 'x'),
    ...TX(1899, NEVER, 'Wynne', 'm'), ...TX(1918, NEVER, 'Retrieve', 'm'), ...TX(1909, 2011, 'Central (Sugar Land)', 'n'), P(1963, 2020, 'the Ellis Unit', 'x'), P(1965, NEVER, 'the Coffield Unit', 'x'),
    P(1980, NEVER, 'the Beto Unit', 'x'), P(1984, NEVER, 'the Estelle Unit', 'x'), P(1993, 2001, 'the Terrell Unit, Livingston', 'x'), P(2001, NEVER, 'the Allan B. Polunsky Unit', 'x')],
  UT: [P(1855, 1951, 'the Utah Territorial (later State) Penitentiary, Sugar House'), P(1951, 2022, 'the Utah State Prison, Draper'), P(2022, NEVER, 'the Utah State Correctional Facility, Salt Lake City'),
    P(1990, NEVER, 'the Central Utah Correctional Facility, Gunnison', 'm')],
  VT: [P(1809, 1975, 'the Vermont State Prison, Windsor'), P(1994, NEVER, 'the Northern State Correctional Facility, Newport', 'x'), P(2003, NEVER, 'the Southern State Correctional Facility, Springfield', 'x')],
  VA: [P(1800, 1990, 'the Virginia State Penitentiary, Richmond'), P(1894, NEVER, 'the State Farm, Powhatan', 'n'), P(1976, 2012, 'the Mecklenburg Correctional Center', 'x'), P(1982, NEVER, 'the Buckingham Correctional Center', 'm'),
    P(1990, NEVER, 'the Greensville Correctional Center, Jarratt', 'm'), P(1998, NEVER, 'Sussex I State Prison', 'x'), P(1998, NEVER, 'Red Onion State Prison', 'x'), P(1999, NEVER, 'Wallens Ridge State Prison', 'x')],
  // Washington Territory boarded its convicts at McNeil Island and the private Seatco prison before Walla Walla.
  WA: [P(1875, 1887, 'the territorial penitentiary at Seatco'), P(1887, NEVER, 'the Washington State Penitentiary, Walla Walla', 'x'), P(1910, NEVER, 'the Washington State Reformatory, Monroe', 'm'),
    P(1964, NEVER, 'the Washington Corrections Center, Shelton', 'm'), P(1985, NEVER, 'the Clallam Bay Corrections Center', 'x'), P(1992, NEVER, 'the Airway Heights Corrections Center', 'm'), P(2000, NEVER, 'the Stafford Creek Corrections Center', 'm')],
  WV: [P(1866, 1995, 'the West Virginia Penitentiary, Moundsville'), P(1939, NEVER, 'the Huttonsville Correctional Center', 'm'), P(1995, NEVER, 'the Mount Olive Correctional Complex', 'x')],
  WI: [P(1851, 1979, 'the Wisconsin State Prison, Waupun'), P(1979, NEVER, 'the Waupun Correctional Institution', 'x'), P(1898, NEVER, 'the Green Bay Reformatory (Green Bay Correctional Institution)', 'x'),
    P(1962, NEVER, 'the Fox Lake Correctional Institution', 'm'), P(1986, NEVER, 'the Columbia Correctional Institution, Portage', 'x'), P(1986, NEVER, 'the Oshkosh Correctional Institution', 'm'), P(1999, NEVER, 'the Supermax Correctional Institution, Boscobel', 'x')],
  WY: [P(1872, 1903, 'the Wyoming Territorial Prison, Laramie'), P(1901, 1981, 'the Wyoming State Penitentiary, Rawlins'), P(1981, NEVER, 'the Wyoming State Penitentiary, Rawlins', 'x'), P(2010, NEVER, 'the Wyoming Medium Correctional Institution, Torrington', 'm')],
};

/**
 * Women's prisons. Before a state had one, women served in a women's department of the state
 * penitentiary (the chooser says so). Indiana's (1873) was the first separate women's prison.
 */
export const WOMEN_PRISONS = {
  AL: [P(1942, NEVER, 'the Julia Tutwiler Prison for Women, Wetumpka')],
  AK: [P(1999, NEVER, 'the Hiland Mountain Correctional Center, Eagle River')], // Approximation: became the women's prison in the late 1990s.
  AZ: [P(1997, NEVER, 'Arizona State Prison Complex – Perryville')], // Approximation: the women's complex from the late 1990s.
  AR: [P(1976, 1998, 'the Women\'s Unit, Pine Bluff'), P(1998, NEVER, 'the McPherson Unit, Newport')],
  CA: [P(1933, 1952, 'the California Institution for Women, Tehachapi'), P(1952, NEVER, 'the California Institution for Women, Corona (Frontera)'), P(1990, NEVER, 'the Central California Women\'s Facility, Chowchilla'), P(1995, 2013, 'Valley State Prison for Women, Chowchilla')],
  CO: [P(1968, NEVER, 'the Colorado Women\'s Correctional Facility, Cañon City'), P(1998, NEVER, 'the Denver Women\'s Correctional Facility')],
  CT: [P(1918, 1994, 'the State Farm for Women, Niantic'), P(1994, NEVER, 'the York Correctional Institution, Niantic')],
  DE: [P(1991, NEVER, 'the Baylor Women\'s Correctional Institution, New Castle')],
  FL: [P(1956, NEVER, 'the Florida Correctional Institution, Lowell'), P(1991, NEVER, 'the Homestead Correctional Institution')],
  GA: [P(1991, 2011, 'Metro State Prison, Atlanta'), P(2005, NEVER, 'the Lee Arrendale State Prison, Alto'), P(1995, NEVER, 'Pulaski State Prison, Hawkinsville')],
  HI: [P(1982, NEVER, 'the Women\'s Community Correctional Center, Kailua')],
  ID: [P(1994, NEVER, 'the Pocatello Women\'s Correctional Center')],
  IL: [P(1896, 1930, 'the Joliet Woman\'s Prison'), P(1930, 2013, 'the Illinois State Reformatory for Women, Dwight'), P(2013, NEVER, 'the Logan Correctional Center, Lincoln')],
  IN: [P(1873, NEVER, 'the Indiana Women\'s Prison, Indianapolis')],
  IA: [P(1918, 1982, 'the Women\'s Reformatory, Rockwell City'), P(1982, NEVER, 'the Iowa Correctional Institution for Women, Mitchellville')],
  KS: [P(1917, 1980, 'the State Industrial Farm for Women, Lansing'), P(1980, NEVER, 'the Topeka Correctional Facility')],
  KY: [P(1938, NEVER, 'the Kentucky Correctional Institution for Women, Pewee Valley')],
  LA: [P(1961, NEVER, 'the Louisiana Correctional Institute for Women, St. Gabriel')],
  ME: [P(1916, 1976, 'the Reformatory for Women, Skowhegan')],
  MD: [P(1940, NEVER, 'the Maryland Correctional Institution for Women, Jessup')],
  MA: [P(1877, 1955, 'the Reformatory Prison for Women, Sherborn'), P(1955, NEVER, 'MCI–Framingham')],
  MI: [P(1861, 1977, 'the Detroit House of Correction (women committed by the state)'), P(1977, 2009, 'the Huron Valley Women\'s Facility, Ypsilanti'), P(2009, NEVER, 'the Women\'s Huron Valley Correctional Facility')],
  MN: [P(1920, NEVER, 'the Minnesota Correctional Facility–Shakopee (the State Reformatory for Women)')],
  MS: [P(1986, NEVER, 'the Central Mississippi Correctional Facility, Pearl (women\'s units)')],
  MO: [P(1960, 1993, 'the Renz Farm, Jefferson City (women)'), P(1998, NEVER, 'the Women\'s Eastern Reception, Diagnostic and Correctional Center, Vandalia'), P(1981, NEVER, 'the Chillicothe Correctional Center')], // Approximation for Renz's dates.
  MT: [P(1994, NEVER, 'the Montana Women\'s Prison, Billings')],
  NE: [P(1920, NEVER, 'the Nebraska Correctional Center for Women, York')],
  NV: [P(1997, NEVER, 'the Florence McClure Women\'s Correctional Center, Las Vegas')],
  NH: [P(1989, 2018, 'the New Hampshire State Prison for Women, Goffstown'), P(2018, NEVER, 'the New Hampshire Correctional Facility for Women, Concord')],
  NJ: [P(1913, NEVER, 'the Edna Mahan Correctional Facility for Women, Clinton')],
  NM: [P(1989, NEVER, 'the New Mexico Women\'s Correctional Facility, Grants')],
  NY: [P(1839, 1877, 'the Mount Pleasant Female Prison, Sing Sing'), P(1893, 1933, 'the State Prison for Women, Auburn'), P(1933, 1970, 'the Westfield State Farm, Bedford Hills'), P(1970, NEVER, 'the Bedford Hills Correctional Facility'), P(1894, NEVER, 'the Albion Correctional Facility')],
  NC: [P(1934, NEVER, 'the North Carolina Correctional Institution for Women, Raleigh')],
  ND: [P(2003, NEVER, 'the Dakota Women\'s Correctional and Rehabilitation Center, New England')],
  OH: [P(1916, NEVER, 'the Ohio Reformatory for Women, Marysville')],
  OK: [P(1974, NEVER, 'the Mabel Bassett Correctional Center'), P(1988, NEVER, 'the Eddie Warrior Correctional Center, Taft')],
  OR: [P(1965, 2001, 'the Oregon Women\'s Correctional Center, Salem'), P(2001, NEVER, 'the Coffee Creek Correctional Facility, Wilsonville')],
  PA: [P(1920, NEVER, 'the State Industrial Home for Women, Muncy (SCI Muncy)'), P(1992, NEVER, 'SCI Cambridge Springs')],
  RI: [P(1878, NEVER, 'the Women\'s Division of the Adult Correctional Institutions, Cranston')],
  SC: [P(1973, NEVER, 'the Camille Griffin Graham Correctional Institution, Columbia')],
  SD: [P(1997, NEVER, 'the South Dakota Women\'s Prison, Pierre')],
  TN: [P(1966, NEVER, 'the Tennessee Prison for Women, Nashville')],
  TX: [P(1911, 1981, 'the Goree State Farm for Women, Huntsville'), P(1975, NEVER, 'the Mountain View Unit, Gatesville'), P(1995, NEVER, 'the Lane Murray Unit, Gatesville')],
  UT: [P(1990, NEVER, 'the Timpanogos Women\'s Correctional Facility')],
  VT: [P(1921, 1975, 'the Women\'s Reformatory, Rutland'), P(2011, NEVER, 'the Chittenden Regional Correctional Facility')],
  VA: [P(1932, NEVER, 'the Virginia Correctional Center for Women, Goochland'), P(1998, NEVER, 'the Fluvanna Correctional Center for Women')],
  WA: [P(1970, NEVER, 'the Washington Corrections Center for Women, Gig Harbor (Purdy)')],
  WV: [P(1947, 1983, 'the West Virginia State Prison for Women, Pence Springs'), P(1983, 2003, 'the Pruntytown Correctional Center'), P(2003, NEVER, 'the Lakin Correctional Center for Women')],
  WI: [P(1921, NEVER, 'the Taycheedah Correctional Institution')],
  WY: [P(1977, NEVER, 'the Wyoming Women\'s Center, Lusk')],
};

/**
 * Federal prisons: [from, to, name, flags, state]. Before 1895 federal convicts were boarded in
 * state prisons (the chooser says so). U.S. Penitentiaries (max), Federal Correctional
 * Institutions (medium and low), and the prison camps (minimum, from 1930).
 */
const F = (from, to, name, flags, st) => [from, to, name, flags, st];
export const FEDERAL = [
  F(1875, 1907, 'the United States Penitentiary, McNeil Island (territorial)', 'x', 'WA'), F(1907, 1981, 'the United States Penitentiary, McNeil Island', 'x', 'WA'),
  F(1895, 1903, 'the military prison at Fort Leavenworth (federal convicts)', 'x', 'KS'), F(1903, 2005, 'USP Leavenworth', 'x', 'KS'), F(2005, NEVER, 'FCI Leavenworth', 'm', 'KS'),
  F(1902, NEVER, 'USP Atlanta', 'x', 'GA'), F(1932, NEVER, 'USP Lewisburg', 'x', 'PA'), F(1940, NEVER, 'USP Terre Haute', 'x', 'IN'), F(1963, 2006, 'USP Marion', 'x', 'IL'), F(2006, NEVER, 'FCI Marion', 'm', 'IL'),
  F(1934, 1963, 'Alcatraz (USP Alcatraz Island)', 'X', 'CA'), F(1994, NEVER, 'ADX Florence, Colorado', 'X', 'CO'), F(1994, NEVER, 'USP Florence High', 'x', 'CO'),
  F(1979, 2020, 'USP Lompoc', 'x', 'CA'), F(1997, NEVER, 'USP Beaumont', 'x', 'TX'), F(2000, NEVER, 'USP Pollock', 'x', 'LA'), F(2001, NEVER, 'USP Atwater', 'x', 'CA'), F(2001, NEVER, 'USP Lee', 'x', 'VA'),
  F(2001, NEVER, 'USP Coleman', 'x', 'FL'), F(2003, NEVER, 'USP Big Sandy', 'x', 'KY'), F(2004, NEVER, 'USP McCreary', 'x', 'KY'), F(2004, NEVER, 'USP Hazelton', 'x', 'WV'), F(2004, NEVER, 'USP Victorville', 'x', 'CA'),
  F(2005, NEVER, 'USP Canaan', 'x', 'PA'), F(2005, NEVER, 'USP Tucson', 'x', 'AZ'), F(1993, NEVER, 'USP Allenwood', 'x', 'PA'),
  F(1933, NEVER, 'FCI Milan', 'm', 'MI'), F(1933, NEVER, 'FCI El Reno (the Federal Reformatory)', 'm', 'OK'), F(1932, NEVER, 'FCI La Tuna', 'm', 'TX'), F(1932, NEVER, 'FCI Petersburg (the Federal Reformatory)', 'm', 'VA'),
  F(1938, NEVER, 'FCI Tallahassee', 'm', 'FL'), F(1938, NEVER, 'FCI Terminal Island', 'm', 'CA'), F(1939, NEVER, 'FCI Sandstone', 'm', 'MN'), F(1940, NEVER, 'FCI Danbury', 'm', 'CT'),
  F(1940, NEVER, 'FCI Englewood', 'm', 'CO'), F(1940, NEVER, 'FCI Texarkana', 'm', 'TX'), F(1940, NEVER, 'FCI Seagoville', 'm', 'TX'), F(1940, NEVER, 'FCI Ashland', 'm', 'KY'),
  F(1973, NEVER, 'FCI Oxford', 'm', 'WI'), F(1976, NEVER, 'FCI Butner', 'm', 'NC'), F(1980, NEVER, 'FCI Otisville', 'm', 'NY'), F(1980, NEVER, 'FCI Ray Brook', 'm', 'NY'),
  F(1930, NEVER, 'the Federal Prison Camp, Montgomery (Maxwell Field)', 'n', 'AL'), F(1962, 2006, 'the Federal Prison Camp, Eglin', 'n', 'FL'), F(1983, NEVER, 'FPC Duluth', 'n', 'MN'),
  F(1988, NEVER, 'FPC Yankton', 'n', 'SD'), F(1988, NEVER, 'FPC Pensacola', 'n', 'FL'),
];
export const FEDERAL_WOMEN = [
  F(1927, 1976, 'the Federal Reformatory for Women, Alderson', 'w', 'WV'), F(1976, 1988, 'FCI Alderson', 'w', 'WV'), F(1988, NEVER, 'FPC Alderson', 'wn', 'WV'),
  F(1955, 1977, 'FCI Terminal Island (the women\'s unit)', 'w', 'CA'), F(1990, 2024, 'FCI Dublin', 'w', 'CA'), F(1994, NEVER, 'FMC Carswell, Fort Worth', 'w', 'TX'),
  F(1989, NEVER, 'FPC Bryan', 'wn', 'TX'), F(2013, NEVER, 'FCI Aliceville', 'w', 'AL'), F(2016, NEVER, 'FCI Waseca', 'w', 'MN'), F(1994, 2013, 'FCI Danbury (the women\'s prison)', 'w', 'CT'),
];

/**
 * Private prisons under contract to a state, by name, from the years they took state prisoners
 * (CoreCivic, formerly CCA, from 1984; GEO, formerly Wackenhut, from 1984). Where a state with
 * contracts has none listed, the chooser uses the state's own prisons.
 */
export const PRIVATE_PRISONS = {
  AZ: [P(2006, NEVER, 'the Red Rock Correctional Center, Eloy (CoreCivic)'), P(2004, NEVER, 'the Arizona State Prison – Kingman (private)')],
  CA: [P(2013, NEVER, 'the California City Correctional Facility (CoreCivic, leased)')],
  CO: [P(1998, NEVER, 'the Bent County Correctional Facility (CoreCivic)'), P(1997, NEVER, 'the Crowley County Correctional Facility')],
  FL: [P(1995, NEVER, 'the Bay Correctional Facility'), P(1995, NEVER, 'the Moore Haven Correctional Facility'), P(2009, NEVER, 'the Graceville Correctional Facility'), P(2010, NEVER, 'the Blackwater River Correctional Facility')],
  GA: [P(1998, NEVER, 'the Coffee Correctional Facility (CoreCivic)'), P(1998, NEVER, 'the Wheeler Correctional Facility (CoreCivic)'), P(2012, NEVER, 'the Jenkins Correctional Facility')],
  ID: [P(2000, 2014, 'the Idaho Correctional Center (CCA)')],
  IN: [P(2011, NEVER, 'the New Castle Correctional Facility (GEO)')],
  KY: [P(1986, 2013, 'the Marion Adjustment Center (CCA)')],
  LA: [P(1990, NEVER, 'the Winn Correctional Center'), P(1990, NEVER, 'the Allen Correctional Center')],
  MN: [P(1992, 2010, 'the Prairie Correctional Facility, Appleton (CCA)')],
  MS: [P(1996, NEVER, 'the Wilkinson County Correctional Facility'), P(1996, 2013, 'the Marshall County Correctional Facility')],
  MT: [P(1999, NEVER, 'the Crossroads Correctional Center, Shelby (CoreCivic)')],
  NM: [P(1998, NEVER, 'the Lea County Correctional Facility, Hobbs (GEO)'), P(1998, NEVER, 'the Guadalupe County Correctional Facility, Santa Rosa')],
  OH: [P(2000, NEVER, 'the Northeast Ohio Correctional Center, Youngstown (CoreCivic)'), P(2011, NEVER, 'the Lake Erie Correctional Institution, Conneaut')],
  OK: [P(1996, NEVER, 'the Davis Correctional Facility, Holdenville'), P(1997, NEVER, 'the Cimarron Correctional Facility, Cushing'), P(1998, NEVER, 'the North Fork Correctional Facility, Sayre')],
  TN: [P(1992, NEVER, 'the South Central Correctional Facility, Clifton'), P(1997, NEVER, 'the Hardeman County Correctional Facility, Whiteville'), P(2016, NEVER, 'the Trousdale Turner Correctional Center, Hartsville')],
  TX: [P(1989, NEVER, 'the Bridgeport Unit (private)'), P(1990, NEVER, 'the Kyle Unit (private)'), P(1995, NEVER, 'the Bradshaw State Jail (private)')],
  VA: [P(2003, NEVER, 'the Lawrenceville Correctional Center (GEO)')],
  HI: [P(2007, NEVER, 'the Saguaro Correctional Center, Eloy, Arizona (Hawaii\'s prisoners under contract)')],
  VT: [P(2004, NEVER, 'a CoreCivic prison out of state (Vermont\'s prisoners under contract)')],
};
/** Private prisons took state prisoners from the 1980s (CCA's first state contract: Tennessee's 1984 bid). */
export const PRIVATE_FROM = 1985;

/**
 * Where each state kept its condemned men, by year: [from, to, name]. A state not listed keeps
 * its death row at its main maximum-security prison (the chooser's fallback).
 */
export const DEATH_ROWS = {
  AL: [P(1923, 1969, 'Kilby Prison'), P(1969, NEVER, 'Holman Correctional Facility')], AZ: [P(1910, 1997, 'the Arizona State Prison, Florence'), P(1997, NEVER, 'ASPC–Eyman, Florence')],
  AR: [P(1913, 1986, 'the Tucker Unit'), P(1986, 2004, 'the Maximum Security Unit, Tucker'), P(2004, NEVER, 'the Varner Supermax')], CA: [P(1893, 2024, 'San Quentin State Prison')],
  FL: [P(1924, NEVER, 'Florida State Prison, Raiford (later Union Correctional Institution)')], GA: [P(1937, 1980, 'Georgia State Prison, Reidsville'), P(1980, NEVER, 'the Georgia Diagnostic and Classification Prison, Jackson')],
  LA: [P(1941, NEVER, 'the Louisiana State Penitentiary (Angola)')], MS: [P(1954, NEVER, 'the Mississippi State Penitentiary (Parchman)')], MO: [P(1937, 1989, 'the Missouri State Penitentiary, Jefferson City'), P(1989, NEVER, 'the Potosi Correctional Center')],
  NC: [P(1910, NEVER, 'Central Prison, Raleigh')], NY: [P(1891, 1963, 'Sing Sing Prison'), P(1963, 1972, 'Green Haven Prison')], OH: [P(1885, 1972, 'the Ohio Penitentiary, Columbus'), P(1976, 1995, 'the Southern Ohio Correctional Facility, Lucasville'), P(1995, 2011, 'the Mansfield Correctional Institution'), P(2011, NEVER, 'the Chillicothe Correctional Institution')],
  OK: [P(1915, NEVER, 'the Oklahoma State Penitentiary, McAlester')], PA: [P(1915, 1993, 'SCI Rockview, Bellefonte'), P(1993, NEVER, 'SCI Greene')],
  SC: [P(1912, 1997, 'the Central Correctional Institution, Columbia'), P(1997, NEVER, 'the Broad River Correctional Institution')], TN: [P(1916, 1989, 'the Tennessee State Prison, Nashville'), P(1989, NEVER, 'the Riverbend Maximum Security Institution')],
  TX: [P(1928, 1965, 'the Huntsville Unit ("the Walls")'), P(1965, 1999, 'the Ellis Unit'), P(1999, NEVER, 'the Allan B. Polunsky Unit, Livingston')],
  VA: [P(1908, 1990, 'the Virginia State Penitentiary, Richmond'), P(1990, 1998, 'the Mecklenburg Correctional Center'), P(1998, 2021, 'Sussex I State Prison')],
};
export const FEDERAL_DEATH_ROW = [P(1999, NEVER, 'the Special Confinement Unit, USP Terre Haute')];
