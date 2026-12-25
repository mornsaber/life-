/**
 * When women were first admitted to each profession, and how many of the people in it were women
 * in a given year: the player is gated by the first (career/WorkByEra.js), colleagues are drawn by
 * the second (org/Organizations.js newPerson), so a 1900 police force or a 1960 fire brigade is
 * not half women.
 */
/**
 * When women were first admitted to each profession, by country (a province or colony follows its
 * ruler: Bessarabia, Russia's). Law: admission to the bar; medicine: to the medical register or
 * the medical courses; police: the first sworn policewomen; fire: career firefighters.
 */
export const WOMEN_ADMITTED = {
  law: { US: 1869, CA: 1897, NZ: 1897, SE: 1897, FR: 1900, NL: 1903, NO: 1904, AU: 1905, DK: 1906, RU: 1917, AT: 1919, IT: 1919, IE: 1921, GB: 1922, DE: 1922, BE: 1922, IN: 1923, ES: 1925, JP: 1940, default: 1920 },
  medicine: { US: 1849, CH: 1867, SE: 1870, FR: 1875, GB: 1876, RU: 1876, IT: 1877, JP: 1885, IN: 1886, AT: 1897, DE: 1900, default: 1890 },
  police: { US: 1910, GB: 1915, SE: 1908, DE: 1926, AU: 1915, CA: 1912, IE: 1959, FR: 1935, IT: 1959, JP: 1946, IN: 1939, ES: 1979, NL: 1911, NZ: 1941, default: 1930 },
  fire: { US: 1974, GB: 1982, CA: 1980, AU: 1985, DE: 1978, FR: 1976, JP: 1994, IE: 1990, default: 1980 },
  engineering: { US: 1876, default: 1900 },
  architecture: { US: 1878, default: 1890 },
  diplomacy: { US: 1922, NO: 1921, SE: 1925, FR: 1930, GB: 1946, default: 1935 },
  judges: { US: 1870, GB: 1962, FR: 1946, DE: 1922, IT: 1963, JP: 1949, IN: 1937, default: 1925 },
  // Ordination: the Church of England's first women priests in 1994 (deacons 1987); the American
  // Episcopal Church's in 1976; Kenya's in 1983, Southern Africa's in 1992; the Church of Nigeria
  // ordains no women priests. Rome and the Jesuits ordain no women. (Women bishops and other
  // churches' ministers: community/ClergyCalling.js.)
  anglicanClergy: { US: 1976, CA: 1976, NZ: 1977, KE: 1983, AU: 1992, ZA: 1992, GB: 1994, IE: 1990, NG: 9999, default: 1994 },
  catholicClergy: { default: 9999 },
  clergy: { US: 1853, GB: 1917, default: 1920 },
  // Airline captains: Emily Warner (Frontier) 1973; British Airways' first woman pilot 1987.
  airline: { US: 1973, NO: 1969, GB: 1987, AU: 1979, CA: 1978, DE: 1988, FR: 1975, JP: 2010, IN: 1985, default: 1980 },
  // Ship's officers at sea, and federal agents with arrest powers.
  merchant: { US: 1974, GB: 1975, NO: 1960, default: 1975 },
  federalAgents: { US: 1972, default: 1975 },
  secretService: { US: 1971, default: 1975 },
  astronauts: { RU: 1963, US: 1978, default: 1985 },
  gendarmerie: { FR: 1983, IT: 2000, ES: 1988, default: 1990 },
};
export const WOMEN_FIELD = [
  [/^(law|prosecution|publicDefender)$/, 'law'], [/^courts$/, 'judges'],
  [/^(medical|dentistry|pharmacy|veterinary|colonialMedical|physicianAssistant)$/, 'medicine'],
  [/police|^sheriff$/i, 'police'], [/fire$|^fire/i, 'fire'],
  [/^(engineering|mechanicalEng|electricalEng|chemicalEng|aerospaceEng|petroleumEng|nuclearEng|structuralEng)$/, 'engineering'], [/^architecture$/, 'architecture'],
  [/^(foreignService)$/, 'diplomacy'],
  [/^anglicanClergy$/, 'anglicanClergy'], [/^(catholicClergy|jesuits)$/, 'catholicClergy'], [/^clergy$/, 'clergy'],
  [/^(aviation|charterAviation)$/, 'airline'], [/^merchantMarine$/, 'merchant'],
  [/^(fbi|dea|atf|usms|borderPatrol)$/, 'federalAgents'], [/^usss$/, 'secretService'], [/^spaceIndustry$/, 'astronauts'], [/^gendarmerie$/, 'gendarmerie'],
];

/** The field a profession belongs to (law, police, fire…), or null. */
export const womenField = (professionId) => WOMEN_FIELD.find(([re]) => re.test(professionId ?? ''))?.[1] ?? null;

/** The year women were first admitted to this field in this country, or null. */
export function womenAdmittedIn(field, cc) {
  const t = WOMEN_ADMITTED[field];
  return t ? t[cc] ?? t.default : null;
}

/**
 * How growth went after admission: a handful at first (the policewomen's departments, the
 * first women barristers), real numbers from about `growFrom`, toward `cap`.
 */
const GROWTH = {
  police: { early: 0.02, growFrom: 1972, rate: 0.006, cap: 0.28 },
  fire: { early: 0.01, growFrom: 1990, rate: 0.002, cap: 0.08 },
  gendarmerie: { early: 0.02, growFrom: 1995, rate: 0.006, cap: 0.2 },
  law: { early: 0.03, growFrom: 1965, rate: 0.009, cap: 0.5 },
  judges: { early: 0.02, growFrom: 1975, rate: 0.009, cap: 0.45 },
  medicine: { early: 0.05, growFrom: 1965, rate: 0.009, cap: 0.5 },
  engineering: { early: 0.01, growFrom: 1975, rate: 0.004, cap: 0.18 },
  architecture: { early: 0.02, growFrom: 1970, rate: 0.006, cap: 0.35 },
  diplomacy: { early: 0.03, growFrom: 1970, rate: 0.008, cap: 0.4 },
  airline: { early: 0.01, growFrom: 1990, rate: 0.002, cap: 0.07 },
  merchant: { early: 0.01, growFrom: 1990, rate: 0.002, cap: 0.06 },
  federalAgents: { early: 0.03, growFrom: 1980, rate: 0.005, cap: 0.22 },
  secretService: { early: 0.03, growFrom: 1980, rate: 0.004, cap: 0.15 },
  astronauts: { early: 0.05, growFrom: 1980, rate: 0.006, cap: 0.25 },
  anglicanClergy: { early: 0.1, growFrom: 1995, rate: 0.01, cap: 0.35 },
  clergy: { early: 0.03, growFrom: 1975, rate: 0.006, cap: 0.3 },
  catholicClergy: { early: 0, growFrom: 9999, rate: 0, cap: 0 },
};
/** The share of women among the people in a profession, in a country and year (0.5 where no history is kept). */
export function womenShare(professionId, cc, y) {
  const field = womenField(professionId);
  if (!field) return 0.5;
  const from = womenAdmittedIn(field, cc ?? 'US');
  if (from != null && y < from) return 0;
  const g = GROWTH[field];
  if (!g) return 0.5;
  if (y < g.growFrom) return g.early;
  return Math.min(g.cap, g.early + (y - g.growFrom) * g.rate);
}
