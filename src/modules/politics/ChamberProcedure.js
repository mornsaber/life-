/**
 * How each parliament really worked, by country and year, for Legislature.js: the chambers'
 * names in their day (the Reichstag, the House of Peers, the Corps législatif), what a new
 * law is called (an Act of Congress, a Bundesgesetz, a loi, a jōrei), the procedure that got
 * it through (cloture on a filibuster, the guillotine, Article 49.3, a forced vote in the
 * Diet), and the generic kinds of bill that filled the order paper in each era.
 */
const pick = (rng, list) => rng.pick(list);

/**
 * A chamber's name by year: [until (exclusive), name]. null: no such chamber sat (before the
 * first parliament, or while it was abolished or suspended). After the last row, the modern name.
 */
export const CHAMBER_NAMES = {
  US: { lower: [], upper: [] },
  // Provincial and regional assemblies ('prov'): Britain's devolved parliaments from 1999 (approximation:
  // Stormont, 1921–72, is left out), France's elected regional councils from 1986, Italy's regions
  // from 1970, Spain's autonomies from 1980, Poland's sejmiki from 1999, Kenya's county assemblies from 2013.
  GB: { prov: [[1999, null]] },
  JP: { lower: [[1890, null], [1947, 'House of Representatives of the Imperial Diet']], upper: [[1890, null], [1947, 'House of Peers']] },
  FR: { prov: [[1986, null]],
    lower: [[1848, 'Chamber of Deputies'], [1852, 'National Assembly'], [1870, 'Corps législatif'], [1876, 'National Assembly'], [1940, 'Chamber of Deputies'], [1946, null]],
    upper: [[1848, 'Chamber of Peers'], [1852, null], [1870, 'Senate of the Empire'], [1876, null], [1940, 'Senate'], [1946, null], [1958, 'Council of the Republic']],
  },
  DE: { lower: [[1867, null], [1871, 'Reichstag of the North German Confederation'], [1949, 'Reichstag']], upper: [[1867, null], [1919, 'Bundesrat of the Reich'], [1934, 'Reichsrat'], [1949, null]] },
  IT: { prov: [[1970, null]], lower: [[1861, null], [1939, 'Chamber of Deputies of the Kingdom'], [1943, 'Chamber of Fasci and Corporations'], [1948, 'Constituent Assembly']], upper: [[1861, null], [1946, 'Senate of the Kingdom'], [1948, null]] },
  IN: { lower: [[1861, null], [1921, 'Imperial Legislative Council'], [1947, 'Central Legislative Assembly'], [1950, 'Constituent Assembly (Legislative)'], [1952, 'Provisional Parliament']], upper: [[1921, null], [1947, 'Council of State'], [1952, null]] },
  KR: { lower: [[1948, null]] },
  CA: { lower: [[1841, 'Legislative Assembly of Upper Canada'], [1867, 'Legislative Assembly of the Province of Canada']], upper: [[1841, 'Legislative Council of Upper Canada'], [1867, 'Legislative Council of the Province of Canada']] },
  AU: { lower: [[1901, null]], upper: [[1901, null]] },
  MX: { upper: [[1857, 'Senate of the Republic'], [1875, null]] },
  PH: { lower: [[1907, null], [1916, 'Philippine Assembly'], [1935, 'House of Representatives'], [1946, 'National Assembly'], [1972, 'House of Representatives'], [1978, null], [1987, 'Batasang Pambansa']], upper: [[1916, null], [1935, 'Senate of the Philippines'], [1946, null], [1972, 'Senate of the Philippines'], [1987, null]] },
  IE: { lower: [[1919, null]], upper: [[1922, null], [1936, 'Seanad of the Irish Free State'], [1938, null]] },
  PL: { prov: [[1999, null]], lower: [[1919, null], [1939, 'Sejm of the Second Republic'], [1947, null], [1989, 'Sejm of the People\'s Republic']], upper: [[1922, null], [1939, 'Senate of the Second Republic'], [1989, null]] },
  ES: { prov: [[1980, null]], lower: [[1876, 'Cortes'], [1923, 'Congreso de los Diputados'], [1931, null], [1939, 'Cortes of the Republic'], [1943, null], [1977, 'Cortes Españolas']], upper: [[1876, null], [1923, 'Senado'], [1977, null]] },
  BR: { lower: [[1826, null], [1889, 'Câmara dos Deputados do Império'], [1937, 'Câmara dos Deputados'], [1946, null]], upper: [[1826, null], [1889, 'Senado do Império'], [1937, 'Senado Federal'], [1946, null]] },
  EG: { lower: [[1924, null], [1952, 'Chamber of Deputies'], [1957, null], [1971, 'National Assembly'], [2012, 'People\'s Assembly'], [2016, null]], upper: [[1924, null], [1952, 'Senate'], [1980, null], [2013, 'Shura Council'], [2020, null]] },
  TR: { lower: [[1877, null], [1878, 'Ottoman Chamber of Deputies'], [1908, null], [1920, 'Ottoman Chamber of Deputies']] },
  IR: { lower: [[1906, null], [1979, 'National Consultative Assembly (the Majlis)'], [1980, null]] },
  ZA: { lower: [[1910, null], [1994, 'House of Assembly']], upper: [[1910, null], [1981, 'Senate'], [1994, null], [1997, 'Senate']] },
  KE: { prov: [[2013, null]], lower: [[1907, null], [1963, 'Legislative Council']], upper: [[1963, null], [1966, 'Senate'], [2013, null]] },
  NG: { lower: [[1960, null], [1966, 'House of Representatives'], [1979, null], [1983, 'House of Representatives'], [1999, null]], upper: [[1960, null], [1966, 'Senate'], [1979, null], [1983, 'Senate'], [1999, null]] },
  CN: { lower: [[1954, null]] },
  UA: { lower: [[1938, null], [1991, 'Supreme Soviet of the Ukrainian SSR']] },
};
/** A chamber's name in a year: the modern name, an older one, or null when no such chamber sat. */
export function chamberNameAt(cc, side, modern, y) {
  const rows = CHAMBER_NAMES[cc]?.[side];
  if (!rows) return modern;
  const row = rows.find(([until]) => y < until);
  return row ? row[1] : modern;
}

const COMMONWEALTH = ['GB', 'IE', 'CA', 'AU', 'NZ', 'IN', 'PK', 'BD', 'KE', 'NG', 'ZA', 'SG', 'GH', 'LK', 'JM', 'MY'];
/** What a new law is called, by country, level and year. */
export function actKind(cc, level, y) {
  if (level === 'city') {
    return { US: 'city ordinance', DE: 'municipal Satzung', FR: 'délibération of the municipal council', JP: y < 1947 ? 'municipal assembly resolution' : 'municipal ordinance (jōrei)', KR: 'municipal ordinance', ES: 'ordenanza municipal', IT: 'delibera of the comune', BR: 'lei municipal', MX: 'reglamento municipal', PL: 'uchwała of the gmina council' }[cc]
      ?? (COMMONWEALTH.includes(cc) ? 'council by-law' : 'municipal by-law');
  }
  if (level === 'state') {
    return { US: 'state law', DE: 'Landesgesetz', IN: 'state Act', AU: 'state Act', CA: 'provincial Act', GB: 'devolved Act', BR: 'lei estadual', MX: 'ley estatal', ES: 'ley autonómica', IT: 'legge regionale', FR: 'regional council deliberation', JP: y < 1947 ? 'prefectural assembly resolution' : 'prefectural ordinance (jōrei)', KR: 'provincial ordinance', PH: 'provincial ordinance', KE: 'county Act', NG: 'state law', ZA: 'provincial Act', PL: 'uchwała of the sejmik', UA: 'oblast council decision' }[cc] ?? 'regional law';
  }
  if (cc === 'US') return 'Act of Congress';
  if (cc === 'GB') return 'Act of Parliament';
  if (cc === 'DE') return y < 1949 ? 'Reichsgesetz' : 'Bundesgesetz';
  return { FR: 'loi', IT: 'legge', ES: 'ley', PT: 'lei', BR: 'lei federal', MX: 'ley federal', AR: 'ley', CO: 'ley', PL: 'ustawa', TR: 'kanun', JP: 'law of the Diet', KR: 'law', CN: 'law', IR: 'law', EG: 'law', UA: 'law', PH: 'Republic Act' }[cc] ?? (COMMONWEALTH.includes(cc) ? 'Act' : 'national law');
}

/**
 * How bills got through, by country and chamber: [from, until, line]. 'national' for the
 * national parliament, 'state' for provincial and state assemblies.
 */
const PROCEDURE = {
  US: { national: [
    [1800, null, 'after a conference committee reconciled the House and Senate versions'],
    [1880, null, 'under a special rule from the House Rules Committee'],
    [1897, null, 'with both parties\' whips counting heads to the last vote'],
    [1841, 1917, 'after a Senate filibuster finally talked itself out'],
    [1917, 1975, 'after the Senate voted cloture, by two-thirds, to end a filibuster'],
    [1975, null, 'after sixty senators voted cloture to end a filibuster'],
    [1980, null, 'through budget reconciliation, safe from a filibuster'],
    [1931, null, 'after a discharge petition pried it out of committee'],
  ], state: [[1800, null, 'after a conference committee split the difference between the two houses'], [1900, null, 'on the last night of the session, with the clocks stopped']] },
  GB: { national: [
    [1800, null, 'after three readings in the Commons and the Lords\' amendments'],
    [1800, null, 'on a three-line whip'],
    [1882, null, 'after the Speaker accepted a closure motion'],
    [1887, 1998, 'after the government carried a guillotine motion to cut short debate'],
    [1998, null, 'under a programme motion timetabling every stage'],
    [1907, 2006, 'after line-by-line scrutiny in a standing committee'],
    [2006, null, 'after line-by-line scrutiny in a public bill committee'],
    [1990, null, 'after rounds of ping-pong between the Commons and the Lords'],
  ], state: [[1999, null, 'at Stage 3, after amendments from every party']] },
  CA: { national: [[1867, null, 'after three readings and a Senate committee\'s report'], [1913, null, 'after the government invoked closure'], [1969, null, 'under a time-allocation motion']], state: [[1867, null, 'after third reading, and Royal Assent from the lieutenant governor']] },
  AU: { national: [[1901, null, 'after the government applied the gag and the guillotine'], [1901, null, 'after the Senate forced amendments on it'], [1970, null, 'after a grilling in Senate Estimates']], state: [[1901, null, 'after the upper house sent back amendments']] },
  NZ: { national: [[1854, null, 'under urgency, sitting through the night'], [1854, null, 'after select committee hearings']] },
  IE: { national: [[1922, null, 'after the guillotine fell on committee stage in the Dáil'], [1938, null, 'after the Seanad\'s amendments were rejected']] },
  IN: { national: [[1952, null, 'by voice vote amid uproar and an opposition walkout'], [1952, null, 'as a money bill, past the Rajya Sabha'], [1952, null, 'replacing an ordinance the President had issued between sessions'], [1952, null, 'after a joint select committee reported']], state: [[1952, null, 'by voice vote as the opposition stormed the well of the House']] },
  DE: { national: [
    [1871, 1918, 'with the Reichstag\'s consent and the Bundesrat\'s'],
    [1930, 1933, 'while the cabinet governed by Article 48 emergency decrees'],
    [1933, 1945, 'by cabinet decree under the Enabling Act, the Reichstag only applauding'],
    [1949, null, 'after the Vermittlungsausschuss settled a dispute with the Bundesrat'],
    [1949, null, 'with the coalition\'s Fraktionsdisziplin holding'],
  ], state: [[1946, null, 'after the coalition parties agreed it in the Koalitionsausschuss']] },
  FR: { national: [
    [1876, 1940, 'after shuttling (the navette) between the Chamber and the Senate'],
    [1934, 1940, 'as a décret-loi under special powers'],
    [1946, 1958, 'after the government staked its life on a question of confidence'],
    [1958, null, 'after the government invoked Article 49.3 and survived the censure motion'],
    [1958, null, 'after a commission mixte paritaire reconciled the two chambers'],
    [1958, null, 'with a vote bloqué under Article 44.3'],
  ] },
  IT: { national: [
    [1861, 1922, 'with the trasformismo majority holding'],
    [1925, 1943, 'as a decree of the head of government, ratified without debate'],
    [1948, null, 'after the government put a question of confidence to cut off amendments'],
    [1948, null, 'converting a decreto-legge within its sixty days'],
    [1990, null, 'as a single maxi-emendamento voted on confidence'],
  ], state: [[1970, null, 'after the regional giunta\'s bill cleared committee']] },
  ES: { national: [[1943, 1977, 'by acclamation in the Cortes'], [1977, null, 'after the Congreso overrode the Senado\'s veto'], [1977, null, 'validating a real decreto-ley']] },
  JP: { national: [
    [1890, 1947, 'after the House of Peers agreed'],
    [1955, null, 'after nemawashi in the LDP\'s Policy Research Council'],
    [1947, null, 'after the ruling party forced a vote (kyōkō saiketsu) past the opposition'],
    [1947, 2000, 'despite the opposition\'s ox-walk (gyūho) delaying tactics'],
    [2007, null, 'after the lower house overrode the House of Councillors by two-thirds'],
  ], state: [[1947, null, 'on the governor\'s bill, with the assembly\'s conservative majority']] },
  KR: { national: [[1948, 2012, 'after the ruling party rammed it through in a dawn session'], [2012, null, 'on the fast track under the National Assembly Advancement Act'], [2016, null, 'after an opposition filibuster ran for days']] },
  PH: { national: [[1946, null, 'after a bicameral conference committee'], [1987, null, 'after the President certified it as urgent']] },
  MX: { national: [[1929, 1997, 'by the PRI majority without amendment'], [1997, null, 'after the committee\'s dictamen and a deal among the parties']], state: [[1929, 1997, 'on the governor\'s say-so']] },
  BR: { national: [[1964, 1985, 'by decurso de prazo: it passed when the time for debate ran out'], [1988, null, 'converting a medida provisória'], [1988, null, 'under the urgência regime']], state: [[1988, null, 'after the governor\'s base in the Assembleia held']] },
  AR: { national: [[1854, null, 'after the committee\'s dictamen and a long night session']] },
  KE: { national: [[1963, null, 'after the third reading and the President\'s assent'], [1969, 1991, 'with KANU\'s backbenchers kept in line']] },
  NG: { national: [[1999, null, 'after a harmonisation committee of both houses']] },
  ZA: { national: [[1910, 1994, 'by the governing party\'s majority'], [1994, null, 'after the NCOP\'s vote by provincial delegations']] },
  EG: { national: [[1971, 2012, 'by the ruling party\'s majority in a single sitting']] },
  TR: { national: [[1920, null, 'after an all-night sitting of the Grand National Assembly'], [2000, null, 'as a torba yasa, an omnibus bill']] },
  IR: { national: [[1980, null, 'after the Guardian Council approved it'], [1988, null, 'after the Expediency Council settled a dispute with the Guardian Council']] },
  PL: { national: [[1952, 1989, 'unanimously'], [1989, null, 'after the Senate\'s amendments went back to the Sejm']] },
  UA: { national: [[1991, null, 'at second reading, after a scuffle at the rostrum']] },
  CN: { national: [[1954, null, 'with a handful of abstentions'], [2000, null, 'at its third reading by the NPC Standing Committee']] },
};
/** A line on how this year's bills got through, or null. */
export function procedureNote(cc, level, y, rng) {
  const rows = PROCEDURE[cc]?.[level === 'federal' ? 'national' : level] ?? [];
  const live = rows.filter(([from, until]) => y >= from && (until == null || y < until));
  return live.length ? pick(rng, live)[2] : null;
}

/**
 * The generic kinds of bill that filled the order paper: [from, until, fight]. Country lists
 * first; the general list fills the rest.
 */
const ORDER_PAPER = {
  GB: [[1826, 1830, 'Catholic emancipation'], [1830, 1833, 'the Reform Bill'], [1833, 1879, 'a Factory Bill'], [1834, 1835, 'the Poor Law amendment'], [1838, 1847, 'the Corn Laws'], [1844, 1848, 'railway bills by the hundred'], [1866, 1868, 'the second Reform Bill'], [1870, 1871, 'an Education Bill'], [1885, 1915, 'Irish Home Rule'], [1909, 1912, 'the People\'s Budget and National Insurance'], [1918, 1919, 'the votes for women and returning soldiers'], [1919, 1931, 'housing subsidies'], [1931, 1939, 'tariffs and the means test'], [1945, 1952, 'nationalisation bills'], [1946, 1947, 'the National Health Service Bill'], [1957, 1970, 'immigration control and the abolition of hanging'], [1971, 1973, 'the European Communities Bill'], [1979, 1992, 'privatisation and trade-union law'], [1992, 1994, 'the Maastricht Bill'], [1997, 2000, 'devolution bills'], [2001, 2010, 'anti-terror and ID-card bills'], [2017, 2021, 'Brexit legislation']],
  US: [[1816, 1861, 'the tariff schedules'], [1850, 1861, 'slavery in the territories'], [1865, 1877, 'the Reconstruction acts'], [1881, 1891, 'civil-service reform and railroad regulation'], [1890, 1897, 'silver and the trusts'], [1900, 1920, 'Progressive reforms: pure food, the income tax, Prohibition'], [1933, 1939, 'New Deal relief and recovery bills'], [1941, 1946, 'war appropriations'], [1947, 1948, 'the Taft-Hartley labor bill'], [1954, 1957, 'the interstate highways'], [1957, 1969, 'civil-rights bills'], [1965, 1966, 'Medicare'], [1969, 1981, 'environmental and energy bills'], [1981, 1991, 'tax cuts and the deficit'], [1993, 1997, 'crime and welfare reform'], [2001, 2009, 'the Patriot Act and war funding'], [2008, 2011, 'the bank bailout and health-care reform'], [2011, 2020, 'debt-ceiling standoffs'], [2020, 2023, 'pandemic relief and infrastructure']],
  DE: [[1878, 1891, 'the Anti-Socialist Laws'], [1883, 1890, 'Bismarck\'s social insurance'], [1898, 1913, 'the naval bills'], [1919, 1920, 'the Weimar constitution and the peace treaty'], [1924, 1930, 'reparations and the Dawes and Young plans'], [1950, 1958, 'the burden-sharing (Lastenausgleich) and co-determination'], [1955, 1957, 'rearmament'], [1967, 1969, 'the emergency laws'], [1990, 1991, 'reunification'], [2003, 2006, 'the Hartz labour reforms']],
  FR: [[1881, 1883, 'Ferry\'s school laws'], [1904, 1906, 'the separation of church and state'], [1936, 1937, 'the Popular Front\'s labour laws'], [1981, 1983, 'nationalisations and decentralisation'], [1998, 2001, 'the 35-hour week'], [2010, 2011, 'pension reform'], [2023, 2024, 'pension reform']],
  JP: [[1925, 1926, 'universal male suffrage and the Peace Preservation Law'], [1938, 1939, 'the National Mobilisation Law'], [1947, 1951, 'the occupation\'s reforms'], [1960, 1961, 'the Security Treaty'], [1988, 1990, 'the consumption tax'], [2005, 2006, 'postal privatisation'], [2015, 2016, 'the security legislation']],
  IN: [[1952, 1957, 'zamindari abolition and the Hindu Code Bills'], [1969, 1970, 'bank nationalisation'], [1975, 1978, 'the Emergency amendments'], [1991, 1994, 'liberalisation'], [2005, 2006, 'the rural employment guarantee and the Right to Information'], [2016, 2018, 'the goods and services tax']],
};
const GENERAL_ORDER_PAPER = [[1800, 1870, 'tariffs, railways and the budget'], [1870, 1914, 'railway concessions, tariffs and the army estimates'], [1914, 1919, 'war credits'], [1919, 1939, 'relief for the unemployed and the currency'], [1939, 1946, 'war powers'], [1946, 1960, 'reconstruction and land reform'], [1960, 1980, 'development plans and nationalisations'], [1980, 2000, 'privatisation and structural reform'], [2000, 2020, 'anti-corruption, anti-terror and pension bills'], [2020, 2023, 'pandemic emergency powers']];
export function orderPaper(cc, y) {
  const mine = (ORDER_PAPER[cc] ?? []).filter(([from, until]) => y >= from && y < until);
  if (mine.length) return mine.map((r) => r[2]);
  if (ORDER_PAPER[cc]) return [];
  return GENERAL_ORDER_PAPER.filter(([from, until]) => y >= from && y < until).map((r) => r[2]);
}

/** A kind of law in the plural, in its own language where it has one. */
const PLURALS = { loi: 'lois', legge: 'leggi', ley: 'leyes', 'ley federal': 'leyes federales', 'ley estatal': 'leyes estatales', 'ley autonómica': 'leyes autonómicas', lei: 'leis', 'lei federal': 'leis federais', 'lei estadual': 'leis estaduais', 'lei municipal': 'leis municipais', ustawa: 'ustawy', kanun: 'kanunlar', Bundesgesetz: 'Bundesgesetze', Reichsgesetz: 'Reichsgesetze', Landesgesetz: 'Landesgesetze', 'municipal Satzung': 'municipal Satzungen', 'legge regionale': 'leggi regionali', 'ordenanza municipal': 'ordenanzas municipales', 'reglamento municipal': 'reglamentos municipales' };
export function plural(kind) {
  if (PLURALS[kind]) return PLURALS[kind];
  const m = /^(.+?)( of .+| \(.+\))$/.exec(kind);
  return m ? `${m[1]}s${m[2]}` : `${kind}s`;
}

/** The US Congress sitting in a year (the 1st met in 1789). */
export const congressNumber = (y) => Math.floor((y - 1789) / 2) + 1;
const ordinal = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

/**
 * The year's new laws from one legislature in one line: the chamber, the kind of law, the
 * procedure that carried them, and the fight of the day.
 */
export function sessionLine(cc, level, chamber, titles, y, rng) {
  const kind = actKind(cc, level, y);
  const where = level === 'federal' && cc === 'US' ? `The ${ordinal(congressNumber(y))} Congress` : `The ${chamber}`;
  const one = procedureNote(cc, level, y, rng);
  const how = one && titles.length > 1 ? one.replace(/\bit passed\b/, 'they passed').replace(/\bit\b/g, 'them') : one;
  const fight = level === 'federal' ? orderPaper(cc, y) : [];
  const list = titles.length > 3 ? `${titles.slice(0, 3).join('; ')} and ${titles.length - 3} more` : titles.join('; ');
  return `${where} passed ${titles.length === 1 ? `a new ${kind}` : `${titles.length} new ${plural(kind)}`}: ${list}${how ? `, ${how}` : ''}.${fight.length ? ` The session's big fight was over ${pick(rng, fight)}.` : ''}`;
}
