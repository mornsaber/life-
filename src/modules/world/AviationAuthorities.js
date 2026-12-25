/**
 * Who licensed pilots and certified their medicals, by country and year: the Commerce Department's
 * Aeronautics Branch (1926), the CAA (1940) and the FAA (1958) in the United States; the Air
 * Ministry and its successors, then the Civil Aviation Authority (1972) in Britain; the Civil
 * Aviation Branch, the DCA (1938) and CASA (1995) in Australia; and so on. Elsewhere the
 * country's own authority (CountryLaw.js AVIATION_AUTHORITY), from 1990, and "the civil aviation
 * authority" before that.
 *
 *   aviationRegulator(cc, y) → { name: 'the Civil Aviation Safety Authority (CASA)', short: 'CASA', from: 1995 } | null
 */
import { AVIATION_AUTHORITY } from './CountryLaw.js';

/** [from, name, short] — the earliest first; a null name: no civil flying to regulate. */
const T = {
  US: [[1926, 'the Aeronautics Branch of the Department of Commerce', 'Commerce Department'], [1934, 'the Bureau of Air Commerce', 'Bureau of Air Commerce'],
    [1938, 'the Civil Aeronautics Authority', 'CAA'], [1940, 'the Civil Aeronautics Administration (CAA)', 'CAA'], [1958, 'the Federal Aviation Agency (FAA)', 'FAA'], [1967, 'the Federal Aviation Administration (FAA)', 'FAA']],
  // Pilots' licences and medicals came from the ministries until 1972 (the Air Registration Board, 1937–72, certified aircraft).
  GB: [[1919, 'the Air Ministry', 'Air Ministry'], [1945, 'the Ministry of Civil Aviation', 'Ministry of Civil Aviation'], [1953, 'the Ministry of Transport and Civil Aviation', 'Ministry'],
    [1959, 'the Ministry of Aviation', 'Ministry of Aviation'], [1967, 'the Board of Trade', 'Board of Trade'], [1970, 'the Department of Trade and Industry', 'DTI'], [1972, 'the Civil Aviation Authority (CAA)', 'CAA']],
  AU: [[1921, 'the Civil Aviation Branch of the Department of Defence', 'Civil Aviation Branch'], [1936, 'the Civil Aviation Board', 'Civil Aviation Board'], [1938, 'the Department of Civil Aviation (DCA)', 'DCA'],
    [1973, 'the Department of Transport', 'Department of Transport'], [1982, 'the Department of Aviation', 'Department of Aviation'], [1987, 'the Department of Transport and Communications', 'Department of Transport'],
    [1988, 'the Civil Aviation Authority (CAA)', 'CAA'], [1995, 'the Civil Aviation Safety Authority (CASA)', 'CASA']],
  CA: [[1919, 'the Air Board', 'Air Board'], [1923, 'the Department of National Defence (Civil Aviation Branch)', 'Civil Aviation Branch'], [1936, 'the Department of Transport', 'Department of Transport'], [1970, 'Transport Canada', 'Transport Canada']],
  // Approximation: New Zealand's civil aviation office under its successive departments before the CAA (1992).
  NZ: [[1931, 'the Civil Aviation Branch', 'Civil Aviation Branch'], [1968, 'the Civil Aviation Division of the Ministry of Transport', 'Civil Aviation Division'], [1992, 'the Civil Aviation Authority of New Zealand (CAA)', 'CAA']],
  IE: [[1936, 'the Department of Industry and Commerce', 'Department'], [1959, 'the Department of Transport and Power', 'Department'], [1994, 'the Irish Aviation Authority (IAA)', 'IAA']],
  IN: [[1927, 'the Director of Civil Aviation in India', 'Director of Civil Aviation'], [1947, 'the Directorate General of Civil Aviation (DGCA)', 'DGCA']],
  // Japan: no civil flying under the occupation (1945–52).
  JP: [[1920, 'the Ministry of Communications', 'Ministry'], [1945, null, null], [1952, 'the Japan Civil Aviation Bureau (JCAB)', 'JCAB']],
  DE: [[1919, 'the Reich Transport Ministry', 'Reich Transport Ministry'], [1933, 'the Reich Air Ministry', 'Reich Air Ministry'], [1945, null, null], [1955, 'the Luftfahrt-Bundesamt (LBA)', 'LBA']],
  FR: [[1928, 'the Air Ministry', 'Air Ministry'], [1946, 'the Secrétariat général à l\'aviation civile (SGAC)', 'SGAC'], [1976, 'the Direction générale de l\'aviation civile (DGAC)', 'DGAC']],
};

export function aviationRegulator(cc = 'US', y = 2000) {
  const rows = T[cc];
  if (rows) {
    let hit = null;
    for (const r of rows) if (y >= r[0]) hit = r;
    return hit?.[1] ? { name: hit[1], short: hit[2], from: hit[0] } : null;
  }
  if (y < 1920) return null;
  // Approximation: elsewhere the authority's present name from 1990, a plain description before.
  const modern = AVIATION_AUTHORITY[cc];
  if (modern && y >= 1990) return { name: /^(the |[A-Z]{2,})/.test(modern) ? modern : `the ${modern}`, short: modern, from: 1990 };
  return { name: 'the civil aviation authority', short: 'civil aviation authority', from: 1920 };
}
