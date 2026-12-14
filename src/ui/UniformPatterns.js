/**
 * The uniform patterns in force, by country, service and year: what the card names instead of
 * "the pattern of <this year>" (a number that ticked up every birthday). A pattern lasts until the
 * next one comes in. [from, name]; a service with no table says when its current pattern came in.
 */
const T = {
  US: {
    army: [[1851, 'the frock coat of 1851'], [1872, 'the dress uniform of 1872'], [1902, 'olive-drab service dress (1902)'], [1926, 'the olive-drab service coat (1926)'], [1954, 'Army Green (1954)'], [2008, 'the blue Army Service Uniform (2008)'], [2020, 'the Army Green Service Uniform (2020)']],
    navy: [[1866, 'dress blues (1866 regulations)'], [1913, 'service dress blue (1913)'], [1973, 'the double-breasted "Z-gram" uniform (1973)'], [1980, 'service dress blue, jumpers restored (1980)']],
    airforce: [[1949, 'Air Force blue (1949)'], [1993, 'the three-button service dress (1993)']],
    marines: [[1859, 'the Marine frock coat (1859)'], [1912, 'forest-green service dress (1912)'], [1962, 'Service "A" greens (1962)']],
    police: [[1845, 'frock coat and leather helmet'], [1890, 'tunic and custodian helmet (1890s)'], [1925, 'tunic and peaked cap (1920s)'], [1955, 'shirt and tie (1950s)'], [1995, 'the Class B shirt (1990s)']],
    fire: [[1840, 'leather helmet and red shirt'], [1900, 'leather helmet and rubber coat (1900s)'], [1965, 'turnout coat and helmet (1960s)'], [1985, 'bunker gear to the NFPA standard (1980s)']],
  },
  GB: {
    army: [[1856, 'the tunic of 1856'], [1902, 'khaki service dress (1902)'], [1938, 'battledress (1937 pattern)'], [1961, 'No. 2 Dress (1961 pattern)']],
    navy: [[1857, 'the uniform of the 1857 regulations'], [1891, 'No. 1 Dress (1891)'], [1997, 'No. 1 Dress (1997 revision)']],
    airforce: [[1920, 'RAF blue-grey service dress (1920)'], [1972, 'No. 1 Service Dress (1972)']],
    marines: [[1904, 'blue undress (1904)'], [1964, 'Lovat service dress (1964)']],
    police: [[1829, 'tail coat and top hat (1829)'], [1864, 'tunic and custodian helmet (1864)'], [1948, 'open-necked tunic and helmet (1948)'], [1994, 'shirt and woolly pully (1994)'], [2008, 'wicking shirt and stab vest (2000s)']],
    fire: [[1866, 'tunic and brass helmet (Shaw pattern, 1866)'], [1936, 'cork helmet and tunic (1936)'], [1974, 'Cromwell helmet and fire tunic (1974)'], [1994, 'structural firefighting kit (1990s)']],
  },
  DE: {
    army: [[1842, 'the Waffenrock (1842)'], [1910, 'field grey (M1910)'], [1915, 'the Feldbluse (M1915)'], [1936, 'the Feldbluse (M36)'], [1956, 'the Bundeswehr Dienstanzug (1956)'], [1981, 'the Dienstanzug (1981)']],
    police: [[1871, 'the Schutzmann\'s tunic and Pickelhaube'], [1919, 'the Schutzpolizei\'s green tunic and shako (1919)'], [1936, 'Ordnungspolizei green (1936)'], [1949, 'police green (1949)'], [1976, 'green and beige (1976)'], [2005, 'police blue (2005)']],
    fire: [[1871, 'the brass helmet and tunic'], [1934, 'the steel helmet and tunic (1934)'], [1979, 'the Feuerwehr\'s Schutzkleidung (1979)']],
  },
  FR: {
    army: [[1829, 'red trousers (pantalon garance, 1829)'], [1915, 'horizon blue (1915)'], [1935, 'khaki (1935)'], [1946, 'the service dress of 1946']],
    police: [[1870, 'the gardien de la paix\'s tunic and kepi (1870)'], [1960, 'the gardien de la paix\'s blue (1960s)'], [1985, 'police blue (1985)'], [2006, 'the Police nationale uniform (2006)']],
    fire: [[1872, 'the sapeur-pompier\'s brass helmet (1872)'], [1985, 'the F1 helmet (1985)']],
  },
  RU: {
    army: [[1881, 'the Russian tunic (1881)'], [1907, 'the gymnastyorka (1907)'], [1924, 'the Red Army uniform (1924)'], [1943, 'shoulder boards restored (1943)'], [1969, 'the Soviet Army uniform (1969)'], [1994, 'the Russian Army uniform (1994)'], [2010, 'the 2010 uniform']],
    police: [[1918, 'the militsiya\'s uniform (1918)'], [1947, 'militsiya blue (1947)'], [1958, 'militsiya grey-blue (1958)'], [2011, 'the politsiya uniform (2011)']],
  },
};
const COMMONWEALTH = ['CA', 'AU', 'NZ', 'IN', 'IE', 'ZA'];
/** The years new patterns generally came in (for services without a table of their own). */
const GENERIC = [1860, 1900, 1915, 1937, 1950, 1965, 1980, 1995, 2010];

/** The pattern you wear in year y: "battledress (1937 pattern)", or "the pattern of 1950" when unknown. */
export function patternOf(cc, kind, y) {
  const table = T[cc]?.[kind] ?? (COMMONWEALTH.includes(cc) ? T.GB[kind] : null);
  const hit = table ? [...table].reverse().find(([from]) => y >= from) : null;
  if (hit) return hit[1];
  const from = [...GENERIC].reverse().find((g) => y >= g) ?? GENERIC[0];
  return `the pattern of ${from}`;
}
