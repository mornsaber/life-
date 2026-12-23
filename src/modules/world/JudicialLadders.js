/**
 * The judiciary outside America (content/packs/careers-county.js `judiciary`): each country's own
 * ladder, as a world/LocalAgencies.js variant. Two traditions:
 *
 *   common law   judges are made from the senior bar: years in practice first, then the bench by
 *                appointment on merit (England's Judicial Appointments Commission, the Crown's
 *                ministers before 2006), from the lowest court up
 *   civil law    a career judiciary entered young, after the law degree and a competitive exam or the
 *                judicial school (France's École nationale de la magistrature, 1958; Germany's second
 *                state examination; Japan's Legal Training and Research Institute, 1947), and climbed
 *                by seniority and merit
 *
 * Ladder rows are [id, title, grade, minSize, like]: `like` borrows the American rung's powers
 * (hearingOfficer, magistrate: ordinary judges; presidingJudge: the head of the judiciary, appointed).
 * Period titles (Registrar before 1990, the Law Lords before 2009, Japan's courts before 1947, India's
 * munsifs) are in world/PeriodRungs.js COUNTRY_RUNGS via JUDGE_RUNGS below.
 */

/** Countries whose courts follow the common law (England's, by way of the Empire), plus America's own ladder. */
export const COMMON_LAW = ['GB', 'IE', 'CA', 'AU', 'NZ', 'IN', 'PK', 'BD', 'LK', 'MY', 'SG', 'HK', 'KE', 'UG', 'TZ', 'NG', 'GH', 'ZA', 'ZW', 'ZM', 'MW', 'BW', 'JM', 'TT', 'BS', 'BB', 'BZ', 'GY', 'MT', 'CY', 'FJ', 'PG', 'SL', 'GM', 'LR', 'IL'];

const J = (title, grade, like = 'magistrate') => [title, grade, like];
/** Build ladder rows from [id, [title, grade, like]] pairs. */
const rows = (...list) => list.map(([id, [title, grade, like]]) => [id, title, grade, null, like]);

const GB = rows(
  ['deputyDistrict', J('Deputy District Judge', 6, 'hearingOfficer')], ['district', J('District Judge', 7)], ['recorder', J('Recorder', 7)],
  ['circuit', J('Circuit Judge', 8)], ['high', J('High Court Judge', 9)], ['appeal', J('Lord Justice of Appeal', 9)], ['supreme', J('Justice of the Supreme Court', 10, 'presidingJudge')],
);
const COMMONWEALTH = rows(
  ['magistrate', J('Magistrate', 6, 'hearingOfficer')], ['seniorMagistrate', J('Senior Magistrate', 7)], ['district', J('District Court Judge', 8)],
  ['high', J('Judge of the High Court', 9)], ['appeal', J('Justice of Appeal', 9)], ['chief', J('Chief Justice', 10, 'presidingJudge')],
);
const CANADA = rows(
  ['provincial', J('Provincial Court Judge', 7, 'hearingOfficer')], ['superior', J('Justice of the Superior Court', 8)], ['appeal', J('Justice of the Court of Appeal', 9)],
  ['chiefAppeal', J('Chief Justice of the Province', 9)], ['supreme', J('Justice of the Supreme Court of Canada', 10, 'presidingJudge')],
);
const AUSTRALIA = rows(
  ['magistrate', J('Magistrate', 6, 'hearingOfficer')], ['district', J('District Court Judge', 8)], ['supreme', J('Justice of the Supreme Court (state)', 9)],
  ['appeal', J('Judge of Appeal', 9)], ['high', J('Justice of the High Court of Australia', 10, 'presidingJudge')],
);
const INDIA = rows(
  ['civilJunior', J('Civil Judge (Junior Division)', 5, 'hearingOfficer')], ['civilSenior', J('Civil Judge (Senior Division)', 6)], ['district', J('District and Sessions Judge', 7)],
  ['high', J('Judge of the High Court', 9)], ['chiefHigh', J('Chief Justice of the High Court', 9)], ['supreme', J('Judge of the Supreme Court of India', 10, 'presidingJudge')],
);
const FRANCE = rows(
  ['auditeur', J('Auditeur de justice', 5, 'hearingOfficer')], ['juge', J('Juge', 6)], ['vicePresident', J('Vice-président du tribunal', 7)], ['president', J('Président du tribunal', 8)],
  ['conseiller', J('Conseiller à la cour d\'appel', 8)], ['presidentChambre', J('Président de chambre (cour d\'appel)', 9)], ['premierPresident', J('Premier président de cour d\'appel', 9)],
  ['cassation', J('Conseiller à la Cour de cassation', 10, 'presidingJudge')],
);
const GERMANY = rows(
  ['probation', J('Richter auf Probe', 5, 'hearingOfficer')], ['amtsrichter', J('Richter am Amtsgericht', 6)], ['landrichter', J('Richter am Landgericht', 6)],
  ['vorsitz', J('Vorsitzender Richter am Landgericht', 7)], ['olg', J('Richter am Oberlandesgericht', 8)], ['praesident', J('Präsident des Landgerichts', 8)],
  ['vorsitzOlg', J('Vorsitzender Richter am Oberlandesgericht', 9)], ['bgh', J('Richter am Bundesgerichtshof', 10, 'presidingJudge')],
);
const JAPAN = rows(
  ['assistant', J('Assistant Judge (Hanjiho)', 5, 'hearingOfficer')], ['judge', J('Judge (Hanji)', 6)], ['presiding', J('Presiding Judge (Sōkatsu)', 7)],
  ['chiefDistrict', J('Chief Judge of the District Court', 8)], ['highPresident', J('President of the High Court', 9)], ['supreme', J('Justice of the Supreme Court of Japan', 10, 'presidingJudge')],
);
const CIVIL = rows(
  ['trainee', J('Trainee Judge', 5, 'hearingOfficer')], ['first', J('Judge of First Instance', 6)], ['presiding', J('Presiding Judge', 7)], ['president', J('President of the Court', 8)],
  ['appeal', J('Judge of the Court of Appeal', 8)], ['presidentAppeal', J('President of the Court of Appeal', 9)], ['supreme', J('Justice of the Supreme Court', 10, 'presidingJudge')],
);

/** The variant for each country (world/LocalAgencies.js shape). */
const court = (name) => (city) => `${name.replace('{city}', city)}`;
const SPECIFIC = {
  GB: { name: 'The Judiciary', employer: (city, s) => (s === 'GB-SCT' ? `${city} Sheriff Court` : s === 'GB-NIR' ? `${city} Courthouse` : `${city} Combined Court Centre`), ladder: GB },
  IE: { name: 'The Judiciary', employer: court('{city} District Court'), ladder: rows(['district', J('Judge of the District Court', 7, 'hearingOfficer')], ['circuit', J('Judge of the Circuit Court', 8)], ['high', J('Judge of the High Court', 9)], ['appeal', J('Judge of the Court of Appeal', 9)], ['supreme', J('Judge of the Supreme Court', 10, 'presidingJudge')]) },
  CA: { name: 'The Judiciary', employer: court('{city} Courthouse'), ladder: CANADA },
  AU: { name: 'The Judiciary', employer: court('{city} Law Courts'), ladder: AUSTRALIA },
  NZ: { name: 'The Judiciary', employer: court('{city} District Court'), ladder: rows(['district', J('District Court Judge', 7, 'hearingOfficer')], ['high', J('Judge of the High Court', 9)], ['appeal', J('Judge of the Court of Appeal', 9)], ['supreme', J('Judge of the Supreme Court', 10, 'presidingJudge')]) },
  IN: { name: 'Judicial Service', employer: court('{city} District Court'), ladder: INDIA, minAge: 23 },
  FR: { name: 'La magistrature', employer: court('Tribunal judiciaire de {city}'), ladder: FRANCE, minAge: 24 },
  DE: { name: 'Die Justiz', employer: court('Amtsgericht {city}'), ladder: GERMANY, minAge: 25 },
  AT: { name: 'Die Justiz', employer: court('Bezirksgericht {city}'), ladder: GERMANY, minAge: 25 },
  JP: { name: 'The Judiciary', employer: court('{city} District Court'), ladder: JAPAN, minAge: 25 },
};

/** Every country's judiciary variant: its own where written above, else its tradition's. */
/** America's territories have American courts (and America's ladder). */
const US_COURTS = ['US', 'PR', 'GU', 'VI', 'AS', 'MP'];
export function judiciaryVariant(cc) {
  if (US_COURTS.includes(cc)) return null;
  if (SPECIFIC[cc]) return SPECIFIC[cc];
  if (COMMON_LAW.includes(cc)) return { name: 'The Judiciary', employer: court('{city} Magistrates\' Court'), ladder: COMMONWEALTH };
  return { name: 'The Judiciary', employer: court('{city} Court of First Instance'), ladder: CIVIL, minAge: 25 };
}

/**
 * Titles of their day, by country (and, in Britain, by nation): [modern, old, until, from, states].
 * England: county court registrars became district judges in 1990, county court judges and recorders of
 * quarter sessions became circuit judges in 1972, and the Law Lords the Supreme Court in 2009.
 * Scotland and Northern Ireland keep their own benches. Japan before the 1947 constitution, India's
 * munsifs and subordinate judges (renamed state by state; the cut-off here is approximate) and the
 * Federal Court of 1937.
 */
export const JUDGE_RUNGS = {
  GB: [
    // Scotland and Northern Ireland first: their own benches win over England's titles.
    // Scotland: the sheriffs and the Court of Session.
    ['Deputy District Judge', 'Justice of the Peace', 9999, 0, ['GB-SCT']], ['District Judge', 'Stipendiary Magistrate', 2016, 0, ['GB-SCT']], ['District Judge', 'Summary Sheriff', 9999, 2016, ['GB-SCT']],
    ['Recorder', 'Part-time Sheriff', 9999, 0, ['GB-SCT']], ['Circuit Judge', 'Sheriff', 9999, 0, ['GB-SCT']], ['High Court Judge', 'Senator of the College of Justice (Lord of Session)', 9999, 0, ['GB-SCT']],
    ['Lord Justice of Appeal', 'Judge of the Inner House of the Court of Session', 9999, 0, ['GB-SCT']],
    // Northern Ireland's resident magistrates became district judges in 2008.
    ['District Judge', 'Resident Magistrate', 2008, 0, ['GB-NIR']],
    // England and Wales.
    ['Deputy District Judge', 'Deputy Registrar', 1990], ['District Judge', 'Registrar', 1990], ['Circuit Judge', 'County Court Judge', 1972],
    ['Justice of the Supreme Court', 'Lord of Appeal in Ordinary', 2009, 1876],
  ],
  JP: [['Justice of the Supreme Court of Japan', 'Judge of the Great Court of Cassation (Daishin-in)', 1947], ['President of the High Court', 'President of the Court of Appeal (Kōso-in)', 1947]],
  IN: [['Civil Judge (Junior Division)', 'Munsif', 1990], ['Civil Judge (Senior Division)', 'Subordinate Judge', 1990], ['Judge of the Supreme Court of India', 'Judge of the Federal Court of India', 1950, 1937], ['Judge of the Supreme Court of India', 'Chief Justice of the High Court', 1937]],
  FR: [['Président du tribunal', 'Président du tribunal de grande instance', 2020, 1958], ['Président du tribunal', 'Président du tribunal civil', 1958]],
};
