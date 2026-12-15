/**
 * Public services the other packs missed.
 *
 *   - Customs (U.S.): the oldest federal revenue service (1789). Collectors of customs ran each port
 *     until 1966; the Bureau of Customs (1927) became the U.S. Customs Service (1973) and, in 2003,
 *     U.S. Customs and Border Protection, whose inspectors became CBP Officers. Abroad the border and
 *     customs services are the borderPatrol counterparts (NationalAgencies.js).
 *   - Immigration (U.S.): the Bureau of Immigration (1891) — Ellis Island 1892–1954, Angel Island
 *     1910–40 — the Immigration and Naturalization Service (1933) and, from 2003, U.S. Citizenship and
 *     Immigration Services. Inspectors, examiners, asylum officers (1991) and district directors.
 *   - Parks & Recreation (any city): the playground movement of the 1880s, lifeguards and recreation
 *     leaders, park superintendents and a parks commissioner.
 *   - The central bank (each country's own, from its founding year): economists and examiners paid on
 *     a market scale, not the civil-service schedule. The governor is appointed, not promoted.
 */
import { yearNow, getEraState } from '../../world/Eras.js';

const nowYear = () => yearNow(getEraState() ?? { character: { birthYear: 2000, age: 25 } });
const countryNow = () => getEraState()?.character?.countryId ?? 'US';

/** U.S. Customs by year. */
const customsName = (y) => (y >= 2003 ? 'U.S. Customs and Border Protection' : y >= 1973 ? 'U.S. Customs Service' : y >= 1927 ? 'Bureau of Customs' : 'U.S. Customs (Treasury Department)');
/** U.S. immigration service by year. */
const immigrationName = (y) => (y >= 2003 ? 'U.S. Citizenship and Immigration Services' : y >= 1933 ? 'Immigration and Naturalization Service' : y >= 1913 ? 'Bureau of Immigration (Department of Labor)' : y >= 1903 ? 'Bureau of Immigration and Naturalization' : 'Bureau of Immigration (Treasury Department)');
/** The great immigration stations, while they were open. */
const STATIONS = [['New York', 1892, 1954, 'Ellis Island Immigration Station'], ['San Francisco', 1910, 1940, 'Angel Island Immigration Station']];

/**
 * Each country's central bank and the year it was founded (or became one). [from, name] rows,
 * newest last: the bank of the year is the last row that has begun.
 */
export const CENTRAL_BANKS = {
  US: [[1914, 'Federal Reserve System']],
  GB: [[1694, 'Bank of England']],
  FR: [[1800, 'Banque de France']],
  DE: [[1876, 'Reichsbank'], [1948, 'Bank deutscher Länder'], [1957, 'Deutsche Bundesbank']],
  DD: [[1948, 'Deutsche Notenbank'], [1968, 'Staatsbank der DDR']],
  IT: [[1893, "Banca d'Italia"]],
  ES: [[1856, 'Banco de España']],
  NL: [[1814, 'De Nederlandsche Bank']],
  BE: [[1850, 'Banque Nationale de Belgique']],
  SE: [[1668, 'Sveriges Riksbank']],
  NO: [[1816, 'Norges Bank']],
  DK: [[1818, 'Nationalbanken']],
  CH: [[1907, 'Swiss National Bank']],
  AT: [[1816, 'Oesterreichische Nationalbank']],
  JP: [[1882, 'Bank of Japan']],
  CA: [[1935, 'Bank of Canada']],
  AU: [[1911, 'Commonwealth Bank of Australia (central banking)'], [1960, 'Reserve Bank of Australia']],
  NZ: [[1934, 'Reserve Bank of New Zealand']],
  IN: [[1935, 'Reserve Bank of India']],
  PK: [[1948, 'State Bank of Pakistan']],
  ZA: [[1921, 'South African Reserve Bank']],
  IE: [[1927, 'Currency Commission'], [1943, 'Central Bank of Ireland']],
  RU: [[1860, 'State Bank of the Russian Empire'], [1921, 'Gosbank of the USSR'], [1991, 'Bank of Russia']],
  CN: [[1948, "People's Bank of China"]],
  KR: [[1950, 'Bank of Korea']],
  BR: [[1965, 'Banco Central do Brasil']],
  MX: [[1925, 'Banco de México']],
  AR: [[1935, 'Banco Central de la República Argentina']],
  TR: [[1930, 'Central Bank of the Republic of Turkey']],
  PL: [[1924, 'Bank Polski'], [1945, 'Narodowy Bank Polski']],
  EG: [[1961, 'Central Bank of Egypt']],
  NG: [[1959, 'Central Bank of Nigeria']],
  KE: [[1966, 'Central Bank of Kenya']],
  GH: [[1957, 'Bank of Ghana']],
  IL: [[1954, 'Bank of Israel']],
  SG: [[1971, 'Monetary Authority of Singapore']],
  PH: [[1949, 'Central Bank of the Philippines'], [1993, 'Bangko Sentral ng Pilipinas']],
  ID: [[1953, 'Bank Indonesia']],
};
/** The central bank in this country this year (null before there was one). */
export function centralBankOf(cc, y) {
  return (CENTRAL_BANKS[cc] ?? []).filter(([from]) => y >= from).at(-1)?.[1] ?? null;
}

const careers = {
  customs: {
    id: 'customs', name: 'U.S. Customs', icon: '🛃', sector: 'federal', payMultiplier: 1.02, minAge: 21, background: 'strict', exam: 'federal',
    countries: ['US'], sizes: { large: 1, enterprise: 1 },
    union: { chance: 0.7, name: 'National Treasury Employees Union', strike: false },
    benefits: { pension: 'fers' },
    mandatoryRetirement: 57,
    employerName: (city) => `${customsName(nowYear())} — Port of ${city}`,
    entry: { education: { level: 'highschool' }, credentials: ['driverLicense'] },
    valued: ['languageProficiency'],
    ladder: [
      ['trainee', 'CBP Officer Trainee', 3, { years: 1, req: { clearance: 'publicTrust' } }],
      ['officer', 'CBP Officer', 4, { abilities: ['inspect', 'arrest'] }],
      ['senior', 'Senior CBP Officer', 5, { abilities: ['inspect', 'arrest'] }],
      ['specialist', 'Import Specialist', 6, { track: 'ic', abilities: ['inspect', 'audit'] }],
      ['agriculture', 'CBP Agriculture Specialist', 5, { track: 'ic', abilities: ['inspect'] }],
      ['supervisory', 'Supervisory CBP Officer', 6, { track: 'mgmt', abilities: ['inspect', 'supervise'], reports: 12 }],
      ['chief', 'Chief CBP Officer', 7, { track: 'mgmt', abilities: ['supervise', 'hire'], reports: 60 }],
      ['assistantPort', 'Assistant Port Director', 8, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget'], reports: 250 }],
      ['portDirector', 'Port Director', 9, { track: 'mgmt', minSize: 'enterprise', abilities: ['supervise', 'hire', 'budget', 'delegate', 'sign'], reports: 900 }],
      ['dfo', 'Director of Field Operations', 10, { track: 'mgmt', minSize: 'enterprise', abilities: ['supervise', 'hire', 'budget', 'delegate', 'exec', 'policy'], reports: 3000 }],
    ],
  },
  immigration: {
    id: 'immigration', name: 'U.S. Immigration Service', icon: '🗽', sector: 'federal', payMultiplier: 1.0, minAge: 21, background: 'strict', exam: 'federal',
    countries: ['US'], sizes: { large: 1, enterprise: 1 },
    union: { chance: 0.6, name: 'American Federation of Government Employees', strike: false },
    employerName: (city) => {
      const y = nowYear();
      const station = STATIONS.find(([c, from, until]) => city.startsWith(c) && y >= from && y < until);
      return station ? `${immigrationName(y)} — ${station[3]}` : `${immigrationName(y)} — ${city} ${y >= 2003 ? 'Field Office' : 'District Office'}`;
    },
    entry: { education: { level: 'bachelor' } },
    valued: ['languageProficiency', 'courtInterpreter'],
    ladder: [
      ['trainee', 'Immigration Services Officer Trainee', 3, { years: 1, req: { clearance: 'publicTrust' } }],
      ['officer', 'Immigration Services Officer', 4, { abilities: ['inspect'] }],
      ['senior', 'Senior Immigration Services Officer', 5, { abilities: ['inspect', 'sign'] }],
      ['asylum', 'Asylum Officer', 6, { track: 'ic', abilities: ['inspect', 'sign'] }],
      ['adjudications', 'Adjudications Officer', 6, { track: 'ic', abilities: ['inspect', 'sign'] }],
      ['supervisory', 'Supervisory Immigration Services Officer', 6, { track: 'mgmt', abilities: ['supervise', 'sign'], reports: 12 }],
      ['section', 'Section Chief', 7, { track: 'mgmt', abilities: ['supervise', 'hire'], reports: 40 }],
      ['fieldDirector', 'Field Office Director', 8, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'delegate'], reports: 200 }],
      ['districtDirector', 'District Director', 9, { track: 'mgmt', minSize: 'enterprise', abilities: ['supervise', 'hire', 'budget', 'delegate', 'exec', 'policy'], reports: 900 }],
    ],
  },
  parksRecreation: {
    id: 'parksRecreation', name: 'Parks & Recreation', icon: '🌳', sector: 'municipal', payMultiplier: 0.85, minAge: 16, sizes: { small: 2, medium: 2, large: 1 }, background: 'standard',
    union: { chance: 0.45, name: 'AFSCME', strike: false },
    employerName: (city) => `${city} Parks and Recreation Department`,
    ladder: [
      ['lifeguard', 'Seasonal Lifeguard', 1, { years: 1, req: { fitness: 50 } }],
      ['aide', 'Recreation Aide', 1, { entry: true }],
      ['leader', 'Recreation Leader', 2],
      ['ranger', 'Park Ranger', 3, { req: { education: { level: 'associate' } } }],
      ['specialist', 'Recreation Specialist', 4, { track: 'ic' }],
      ['naturalist', 'Park Naturalist', 4, { track: 'ic', req: { education: { level: 'bachelor' } } }],
      ['supervisor', 'Recreation Supervisor', 4, { track: 'mgmt', abilities: ['supervise'], reports: 12 }],
      ['superintendent', 'Park Superintendent', 6, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget'], reports: 60 }],
      ['deputy', 'Deputy Commissioner of Parks', 7, { track: 'mgmt', minSize: 'medium', abilities: ['supervise', 'hire', 'budget', 'delegate'], reports: 300 }],
      ['commissioner', 'Commissioner of Parks and Recreation', 8, { track: 'mgmt', minSize: 'large', abilities: ['supervise', 'hire', 'budget', 'delegate', 'exec', 'policy'], reports: 1500 }],
    ],
  },
  centralBank: {
    id: 'centralBank', name: 'The Central Bank', icon: '🏦', sector: 'federal', payMultiplier: 1.25, minAge: 21, background: 'strict',
    national: true, sizes: { enterprise: 1 },
    // Listed only where and when there is one.
    countries: Object.keys(CENTRAL_BANKS), countryFrom: Object.fromEntries(Object.entries(CENTRAL_BANKS).map(([cc, rows]) => [cc, rows[0][0]])),
    union: { chance: 0.1, name: 'Staff Association', strike: false },
    employerName: () => centralBankOf(countryNow(), nowYear()) ?? 'The Central Bank',
    eligible: (state) => (centralBankOf(state.character.countryId ?? 'US', yearNow(state)) ? { ok: true } : { ok: false, reason: 'No central bank here yet' }),
    entry: { education: { level: 'bachelor' } },
    valued: ['cfa', 'cpa'],
    ladder: [
      ['ra', 'Research Assistant', 3, { years: 2 }],
      ['examiner', 'Bank Examiner', 4, { abilities: ['inspect', 'audit'] }],
      ['economist', 'Economist', 5, { req: { education: { level: 'master' } }, abilities: ['policy'] }],
      ['senior', 'Senior Economist', 6, { abilities: ['policy'] }],
      ['principal', 'Principal Economist', 7, { track: 'ic', abilities: ['policy'] }],
      ['adviser', 'Adviser to the Board', 8, { track: 'ic', abilities: ['policy'] }],
      ['section', 'Section Chief', 6, { track: 'mgmt', abilities: ['supervise', 'hire'], reports: 15 }],
      ['assistantDirector', 'Assistant Director', 7, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget'], reports: 50 }],
      ['director', 'Division Director', 8, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'delegate', 'policy'], reports: 250 }],
      ['executiveDirector', 'Executive Director', 9, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'delegate', 'exec', 'policy'], reports: 1000 }],
    ],
  },
};

export default { id: 'careers-public', version: 1, careers };
