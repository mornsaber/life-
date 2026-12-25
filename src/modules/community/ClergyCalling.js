/**
 * A clergy career in depth: the dated facts behind it, by church, country and year. Pure data
 * and helpers (no module imports beyond plain data), so the job tree, the vocation packs and the
 * yearly module (community/ClergyLife.js) can all use them.
 *
 *   Women's ordination  when each church ordained women ministers and consecrated women
 *                       bishops, by country (the Anglican priesthood itself: career/WomenAdmitted.js).
 *   Parish politics     what the parish's lay governing body was called, by church, country and
 *                       era: the vestry, the PCC (1921), the Catholic parish council (after
 *                       Vatican II), the synagogue board, the mosque committee.
 *   The parson's living patronage, glebe and tithe in the Church of England, 1800 to 1978.
 *   Missions            the missionary societies by church, home country and era, and the
 *                       mission fields open in each year (China closed in 1951).
 *   Broadcasting        religious radio and television, 1921 to the internet.
 *   Imams of the state  where imams are appointed and paid by a state body (Turkey's Diyanet, 1924).
 *   Abuse inquiries     the reports and inquiries that broke over the churches, by country and year.
 */

const pickBy = (table, cc) => (table ? table[cc] ?? table.default ?? null : null);

/**
 * The year each church first ordained women as ministers (rabbis, pastors), by country, for the
 * traditions that ordain through the general ministry career. Traditions that ordain only men
 * are gated in Religions.js; the Anglican priesthood in career/WomenAdmitted.js.
 */
export const WOMEN_MINISTERS = {
  // The Methodist Church and the Presbyterian Church in the USA gave women full clergy rights in
  // 1956; the United Church of Canada ordained Lydia Gruchy in 1936; the Church of Scotland its
  // first woman minister in 1969; the Dutch Reformed (Hervormde) Church from 1958; New Zealand's
  // Presbyterians from 1965; Australia's Congregationalists from 1927 (the Uniting Church, 1977,
  // ordained women from its founding). Approximation: the Methodist Church of Southern Africa from 1976.
  mainline: { US: 1956, CA: 1936, GB: 1969, NL: 1958, NZ: 1965, AU: 1927, ZA: 1976, default: 1956 },
  // Denmark 1948, Sweden 1958 (the first three ordained in 1960), Norway 1961, Finland 1988; the
  // American Lutheran churches 1970. Approximation: Germany's regional churches opened one by one,
  // from Lübeck in 1958 to Schaumburg-Lippe in 1991; 1958 is used for all of them.
  lutheran: { DK: 1948, SE: 1960, NO: 1961, FI: 1988, US: 1970, DE: 1958, default: 1970 },
  // Antoinette Brown (Congregationalist) 1853 is the clergy default; Olympia Brown, the first
  // Universalist woman ordained, 1863; Gertrude von Petzold in Britain, 1904.
  unitarian: { US: 1863, GB: 1904, default: 1904 },
  // The Assemblies of God credentialed women as ordained ministers from 1935.
  // Approximation: Pentecostal practice varied by country and convention; 1935 is used everywhere.
  pentecostal: { default: 1935 },
  // Approximation: nondenominational churches vary church by church; women lead pastors from about 1970.
  evangelical: { default: 1970 },
  churchPlant: { default: 1970 },
  // Sally Priesand, Hebrew Union College, 1972; Jackie Tabick, Leo Baeck College, 1975; Pauline
  // Bebe in France, 1990; the first Israeli woman ordained by HUC Jerusalem, 1992. Regina Jonas was
  // ordained privately in Berlin in 1935 and murdered at Auschwitz in 1944; Germany's next woman
  // rabbi served from 1995.
  reformJewish: { US: 1972, CA: 1972, GB: 1975, FR: 1990, IL: 1992, DE: 1995, default: 1972 },
  // Amy Eilberg, Jewish Theological Seminary, 1985.
  conservativeJewish: { default: 1985 },
  // Approximation: women shrine priests from the post-war reorganisation under Jinja Honchō (1946).
  shinto: { default: 1946 },
};

/** The year each church first consecrated a woman bishop (or the equivalent office), by country. */
export const WOMEN_BISHOPS = {
  // Barbara Harris, suffragan in Massachusetts, 1989; Penny Jamieson, Dunedin, 1990; Victoria
  // Matthews, Canada, 1994; Ellinah Wamukoya (Swaziland, Southern Africa) 2012; Pat Storey, Ireland,
  // 2013; Kay Goldsworthy, Australia, 2008; the Church of England's General Synod voted in July
  // 2014 and Libby Lane was consecrated in January 2015; Kenya's first, 2021. The Church of
  // Nigeria ordains no women priests. Approximation: other provinces default to 2015.
  anglican: { US: 1989, NZ: 1990, CA: 1994, AU: 2008, ZA: 2012, IE: 2013, GB: 2015, KE: 2021, NG: 9999, default: 2015 },
  // Marjorie Matthews, the first woman bishop of the United Methodist Church, 1980.
  mainline: { US: 1980, default: 1990 },
  // Maria Jepsen (Hamburg) 1992, the first Lutheran woman bishop; April Ulring Larson (ELCA) 1992;
  // Rosemarie Köhn (Norway) 1993; Lise-Lotte Rebel (Denmark) 1995; Christina Odenberg (Sweden) 1997;
  // Irja Askola (Finland) 2010.
  lutheran: { DE: 1992, US: 1992, NO: 1993, DK: 1995, SE: 1997, FI: 2010, default: 1995 },
};

/** The career rungs that are a bishop's office. */
export const BISHOP_RUNGS = { anglicanClergy: ['suffragan', 'bishop', 'archbishop'], clergy: ['regional', 'national'] };

export const womenMinistersFrom = (traditionId, cc) => pickBy(WOMEN_MINISTERS[traditionId], cc);
export const womenBishopsFrom = (traditionId, cc) => pickBy(WOMEN_BISHOPS[traditionId], cc);

/* ── Parish politics ─────────────────────────────────────────────────────────────────────── */

const CATHOLIC = ['catholic', 'tradCatholic'];
const JEWISH = ['reformJewish', 'conservativeJewish', 'orthodoxJewish', 'hasidic'];
const MUSLIM = ['sunni', 'shia', 'salafi'];

/**
 * The lay body you answer to in your own congregation. In England the vestry meeting ran the
 * parish (and, until the Local Government Act 1894, much of its civil business too); the Church
 * Assembly's Parochial Church Councils (Powers) Measure 1921 gave the church side to an elected
 * PCC. American Episcopal parishes have always had a vestry and two wardens. A Catholic parish had
 * no lay council until Vatican II (pastoral councils from the late 1960s; canon 536 of the 1983
 * Code); in the early American Republic, lay trustees held many Catholic churches' deeds.
 */
export function councilOf(traditionId, cc, year) {
  if (traditionId === 'anglican') {
    if (cc === 'US') return { name: 'the vestry', head: 'the senior warden' };
    if (cc === 'GB' || cc === 'IE') return year >= 1921 && cc === 'GB' ? { name: 'the Parochial Church Council', short: 'the PCC', head: 'the churchwardens' } : { name: 'the vestry', head: 'the churchwardens' };
    return { name: 'the parish council', head: 'the churchwardens' };
  }
  if (CATHOLIC.includes(traditionId)) {
    if (cc === 'US' && year < 1860) return { name: 'the lay trustees', head: 'the president of the trustees' };
    return year >= 1967 ? { name: 'the parish pastoral council', head: 'its chair' } : null;
  }
  if (JEWISH.includes(traditionId)) return { name: 'the synagogue board', head: 'the president' };
  if (MUSLIM.includes(traditionId)) return { name: 'the mosque committee', head: 'the chairman' };
  if (traditionId === 'mainline' && cc === 'US') return { name: 'the church council', head: 'the lay leader' };
  if (['baptist', 'ifb'].includes(traditionId)) return { name: 'the board of deacons', head: 'the chairman of deacons' };
  return { name: 'the church board', head: 'its chair' };
}

/**
 * Council business. `when(year, traditionId, cc)` keeps each to its era. Choices: standing
 * (your hold on the parish), stress, and sometimes performance.
 */
export const COUNCIL_DECK = [
  { id: 'roof', icon: '🏚️', title: 'The Roof Fund', text: (c) => `The roof leaks onto the font. ${cap(c.name)} must decide whether to launch an appeal or patch it again.`,
    options: [
      { id: 'appeal', label: '📣 Lead an appeal', standing: 5, stress: 4, check: true, text: 'Jumble sales, a sponsored walk, letters to every household: the roof was done by Michaelmas.', fail: { standing: -2, text: 'The appeal stalled at a third of the target. Buckets again this winter.' } },
      { id: 'patch', label: '🪣 Patch it', standing: 0, text: 'A builder patched it for now.' },
    ] },
  { id: 'pews', icon: '🪑', when: (y) => y >= 1964, title: 'Taking Out the Pews', text: (c) => `You want to clear the back pews for a children's corner and move the altar forward. ${cap(c.head)} says over their dead body.`,
    options: [
      { id: 'push', label: '🔨 Push it through', standing: -3, stress: 5, check: true, text: 'It passed by one vote. Two families left; three young ones joined.', fail: { standing: -6, text: 'You lost the vote and some goodwill with it.' } },
      { id: 'wait', label: '🫖 Talk it round over a year', standing: 3, text: 'Tea, patience and a trial run at Christmas. Next year it passed easily.' },
    ] },
  { id: 'organist', icon: '🎹', title: 'The Organist', text: () => 'The organist of thirty years refuses to play anything written after 1900. The younger families want a music group.',
    options: [
      { id: 'both', label: '🎶 One service each way', standing: 4, text: 'An early said service, a later one with guitars. Most people found their place.' },
      { id: 'organist', label: '🎼 Back the organist', standing: 1, text: 'The organist stayed; the young families drifted to the church across town.' },
      { id: 'band', label: '🎸 Back the music group', standing: -2, text: 'The organist resigned in a long letter read out at the meeting.' },
    ] },
  { id: 'share', icon: '💷', when: (y, t, cc) => t === 'anglican' && y >= 1975, title: 'The Parish Share', text: () => 'The diocese has raised the parish share (the quota every parish pays toward clergy stipends) by a fifth. The treasurer wants to withhold it in protest.',
    options: [
      { id: 'pay', label: '🤝 Pay it in full', standing: -1, text: 'You paid. The treasurer resigned; the archdeacon remembered.', perf: 3 },
      { id: 'withhold', label: '✋ Withhold part of it', standing: 3, text: 'You paid most of it and wrote a sharp letter. The archdeacon came to tea.', perf: -3 },
    ] },
  { id: 'trustees', icon: '📜', when: (y, t, cc) => CATHOLIC.includes(t) && cc === 'US' && y < 1860, title: 'The Trustees', text: () => 'The lay trustees who hold the deed to the church want to choose their own pastor, and have locked the doors against the bishop\'s man.',
    options: [
      { id: 'bishop', label: '⛪ Stand with the bishop', standing: -2, perf: 5, text: 'The bishop threatened an interdict; the trustees gave way, sullenly.' },
      { id: 'trustees', label: '🤝 Negotiate with the trustees', standing: 4, perf: -4, text: 'You kept the peace in the parish and lost ground with the chancery.' },
    ] },
  { id: 'rabbiBoard', icon: '✡️', when: (y, t) => JEWISH.includes(t), title: 'Dues and the Building', text: () => 'The board wants to raise dues to pay down the building loan; younger members say they\'ll go elsewhere.',
    options: [
      { id: 'sliding', label: '⚖️ Propose a sliding scale', standing: 4, check: true, text: 'Pay what you can: the board grumbled, and membership rose.', fail: { standing: -1, text: 'The board voted it down and raised dues anyway.' } },
      { id: 'stay', label: '🤐 Leave it to the board', standing: 0, text: 'Dues went up; a few families resigned.' },
    ] },
  { id: 'mosqueTongue', icon: '🗣️', when: (y, t, cc) => MUSLIM.includes(t) && !['TR', 'EG', 'SA', 'IR', 'PK', 'ID', 'MY', 'MA', 'DZ', 'IQ', 'BD', 'JO', 'SY', 'AE'].includes(cc) && y >= 1960, title: 'The Language of the Khutbah', text: (c) => `${cap(c.name)}'s elders want the Friday sermon in the language of the old country; the young people born here want it in the language they think in.`,
    options: [
      { id: 'local', label: '🗣️ Preach in the local language', standing: 2, check: true, text: 'The young came back on Fridays. Some elders went to the mosque down the road.', fail: { standing: -3, text: 'The committee chairman threatened not to renew your contract.' } },
      { id: 'both', label: '📖 Arabic, then both languages', standing: 4, text: 'A longer khutbah, but nobody walked out.' },
    ] },
  { id: 'womensSpace', icon: '🚪', when: (y, t) => MUSLIM.includes(t) && y >= 1990, title: 'The Women\'s Entrance', text: (c) => `Women want a proper prayer hall instead of the basement room. ${cap(c.name)} is split.`,
    options: [
      { id: 'build', label: '🏗️ Back a new hall for the women', standing: 2, stress: 3, text: 'The extension was built with the sisters\' own fundraising.' },
      { id: 'later', label: '⏳ Say it must wait for funds', standing: -1, text: 'It waited.' },
    ] },
];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The bishop's visitation. Every incumbent answered the bishop's or archdeacon's articles of
 * enquiry and kept the terrier (the register of the glebe and the church's goods); canon law has
 * the Catholic bishop visit each parish at least every five years.
 */
export const VISITATION = {
  anglican: { title: 'The Archdeacon\'s Visitation', text: 'The archdeacon arrives next month with the articles of enquiry: the registers, the terrier and inventory, the state of the fabric, and how often the sacrament is administered.' },
  catholic: { title: 'The Bishop\'s Visitation', text: 'The bishop makes his canonical visitation of the parish next month: the registers, the accounts, the sacraments, and an hour alone with the parish council.' },
};

/* ── The living: patronage, glebe and tithe (England) ─────────────────────────────────────── */

/**
 * Who held the advowson (the right to present a priest to a living). The patron chose the
 * incumbent and the bishop instituted him; the sale of a "next presentation" was banned by the
 * Benefices Act 1898, and the Patronage (Benefices) Measure 1986 gave the parish's representatives
 * a veto. An incumbent held the parson's freehold for life until common tenure (2011).
 */
export const PATRONS = [
  { id: 'squire', label: 'the lord of the manor' },
  { id: 'college', label: 'an Oxford college' },
  { id: 'crown', label: 'the Crown (one of the Lord Chancellor\'s livings)' },
  { id: 'bishop', label: 'the bishop' },
  { id: 'trust', label: 'an evangelical patronage trust' },
];
export const NEXT_PRESENTATION_SALE_UNTIL = 1898;
export const PARISH_VETO_FROM = 1986;
export const COMMON_TENURE_FROM = 2011;

/**
 * What a living was worth, and how it was paid, by year: tithe in kind before the Tithe
 * Commutation Act 1836; then a tithe rentcharge on the land; the rentcharge extinguished by the
 * Tithe Act 1936 (redeemed in government stock); glebe rents until the Endowments and Glebe
 * Measure 1976 vested all glebe in the diocesan boards from 1 April 1978. Queen Anne's Bounty
 * (1704) augmented poor livings until it merged with the Ecclesiastical Commissioners as the
 * Church Commissioners in 1948.
 */
export function livingOf(year) {
  if (year < 1836) return { tithe: 'the tithe in kind: every tenth sheaf, lamb and fleece, gathered into the tithe barn', glebe: true };
  if (year < 1936) return { tithe: 'the tithe rentcharge, commuted from the old tithe in kind under the Act of 1836', glebe: true };
  if (year < 1978) return { tithe: null, glebe: true };
  return { tithe: null, glebe: false };
}
/** One-time notices as the law changed under the parson. */
export const LIVING_MILESTONES = [
  { id: 'commutation', year: 1836, text: 'Parliament passed the Tithe Commutation Act. The tithe in kind will become a money rentcharge on the land, and the tithe barn will stand empty.' },
  { id: 'depression', from: 1879, to: 1896, text: 'Corn prices have collapsed. Your glebe farm\'s tenant asks for a rent reduction, and the tithe rentcharge, tied to the price of corn, is worth less every year.' },
  { id: 'titheWar', from: 1931, to: 1935, text: 'The tithe war: farmers in your district refuse to pay the rentcharge. Bailiffs distrain cattle and furniture, and nobody will bid at the auctions.' },
  { id: 'titheAct', year: 1936, text: 'The Tithe Act extinguished the tithe rentcharge. Tithe owners are compensated in government stock; your income now comes through Queen Anne\'s Bounty.' },
  { id: 'commissioners', year: 1948, text: 'Queen Anne\'s Bounty and the Ecclesiastical Commissioners merged as the Church Commissioners, who now pay most of every stipend.' },
  { id: 'glebe', year: 1978, text: 'Under the Endowments and Glebe Measure 1976, your parish\'s glebe passed to the diocesan board of finance on 1 April. The fields are no longer the parson\'s.' },
  { id: 'tenure', year: 2011, text: 'Common tenure replaced the parson\'s freehold: you now hold office on terms of service, with a capability procedure, a review and a right to holidays.' },
];

/* ── Missions ────────────────────────────────────────────────────────────────────────────── */

/** [name, from, to] by tradition and home country ('*' for the rest). */
const SOCIETIES = {
  anglican: { GB: [['the Society for the Propagation of the Gospel', 1701, 1964], ['the United Society for the Propagation of the Gospel', 1965, 9999], ['the Church Missionary Society', 1799, 9999], ['the Universities\' Mission to Central Africa', 1857, 1964]], US: [['the Domestic and Foreign Missionary Society', 1821, 9999]], '*': [['the Church Missionary Society', 1799, 9999]] },
  catholic: {
    IE: [['the Missionary Society of St Columban', 1918, 9999], ['the Society of African Missions', 1856, 9999], ['the Holy Ghost Fathers', 1800, 9999]],
    FR: [['the Paris Foreign Missions Society', 1800, 9999], ['the White Fathers', 1868, 9999], ['the Society of African Missions', 1856, 9999]],
    US: [['the Catholic Foreign Mission Society of America (Maryknoll)', 1911, 9999]],
    GB: [['the Mill Hill Missionaries', 1866, 9999]],
    IT: [['the Pontifical Institute for Foreign Missions', 1850, 9999], ['the Comboni Missionaries', 1867, 9999]],
    DE: [['the Society of the Divine Word', 1875, 9999]], NL: [['the Society of the Divine Word', 1875, 9999], ['the Mill Hill Missionaries', 1866, 9999]],
    '*': [['the Congregation for the Propagation of the Faith', 1800, 9999]],
  },
  mainline: { US: [['the American Board of Commissioners for Foreign Missions', 1810, 1961], ['the Methodist Board of Missions', 1819, 9999]], GB: [['the London Missionary Society', 1795, 1976], ['the Council for World Mission', 1977, 9999], ['the Wesleyan Methodist Missionary Society', 1813, 9999]], '*': [['the London Missionary Society', 1795, 1976], ['the Council for World Mission', 1977, 9999]] },
  baptist: { US: [['the Foreign Mission Board of the Southern Baptist Convention', 1845, 1996], ['the International Mission Board', 1997, 9999]], '*': [['the Baptist Missionary Society', 1792, 9999]] },
  evangelical: { '*': [['the China Inland Mission', 1865, 1964], ['OMF International', 1965, 9999], ['the Sudan Interior Mission', 1893, 9999], ['the Africa Inland Mission', 1895, 9999], ['Wycliffe Bible Translators', 1942, 9999]] },
  pentecostal: { '*': [['Assemblies of God World Missions', 1914, 9999]] },
  lutheran: { SE: [['the Church of Sweden Mission', 1874, 9999]], DE: [['the Basel Mission', 1815, 9999], ['the Leipzig Mission', 1836, 9999]], US: [['the Board of Foreign Missions', 1840, 9999]], '*': [['the Leipzig Mission', 1836, 9999]] },
};
SOCIETIES.tradCatholic = SOCIETIES.catholic;
SOCIETIES.ifb = SOCIETIES.baptist;
SOCIETIES.churchPlant = SOCIETIES.evangelical;
SOCIETIES.conservativeMethodist = SOCIETIES.mainline;
SOCIETIES.apostolic = SOCIETIES.pentecostal;

/** The missionary societies open to you in this year. */
export function societiesFor(traditionId, cc, year) {
  const t = SOCIETIES[traditionId];
  if (!t) return [];
  return (t[cc] ?? t['*'] ?? []).filter(([, from, to]) => year >= from && year <= to).map(([name]) => name);
}

/** The society you go out with: one of those open, chosen by the year you sail. */
export function societyFor(traditionId, cc, year) {
  const list = societiesFor(traditionId, cc, year);
  return list.length ? list[year % list.length] : null;
}

/**
 * The mission fields, [country, open from, closed after]. China closed to foreign missionaries
 * as the People's Republic expelled them (1951 is used); Japan opened to Protestant missions in
 * 1859 and was closed to Western missionaries in the Pacific War; Korea's Protestant mission began
 * in 1884; the Philippines' in 1899 under American rule; Papua from 1871.
 */
const FIELDS = [['IN', 1800, 9999], ['CN', 1807, 1950], ['JP', 1859, 9999], ['KR', 1884, 9999], ['NG', 1842, 9999], ['GH', 1828, 9999], ['SL', 1804, 9999], ['KE', 1844, 9999], ['UG', 1877, 9999], ['CD', 1878, 9999], ['ZA', 1800, 9999], ['PG', 1871, 9999], ['PH', 1899, 9999], ['BR', 1855, 9999], ['PE', 1880, 9999]];
const WARTIME_CLOSED = { JP: [1941, 1945], KR: [1941, 1945], PH: [1942, 1945], PG: [1942, 1945] };
/** Catholic missions reached Latin America and the Philippines centuries earlier; Protestant ones are dated above. */
const CATHOLIC_FROM = { PH: 1800, BR: 1800, PE: 1800, CN: 1800, JP: 1873 };
export function missionFields(traditionId, home, year) {
  const catholic = CATHOLIC.includes(traditionId);
  return FIELDS.filter(([c, from, to]) => {
    const start = catholic ? CATHOLIC_FROM[c] ?? from : from;
    const w = WARTIME_CLOSED[c];
    return c !== home && year >= start && year <= to && !(w && year >= w[0] && year <= w[1]);
  }).map(([c]) => c);
}

/**
 * What befell missionaries in the field, by country and year: [country, from, to, kind, text].
 * kind 'danger' can kill; 'evacuate' ends the posting; 'fever' costs health; 'news' is told.
 */
export const MISSION_EVENTS = [
  ['IN', 1857, 1857, 'danger', 'The rebellion of 1857 has reached your district. Missionaries have been killed at Delhi and Cawnpore.'],
  ['CN', 1900, 1900, 'danger', 'The Boxers have risen in the north. Missions are being burned and Christians, foreign and Chinese, killed.'],
  ['CN', 1927, 1927, 'evacuate', 'Nationalist troops entered Nanking and foreigners were attacked; the consuls ordered every missionary to the coast.'],
  ['CN', 1949, 1950, 'evacuate', 'The new People\'s Government is expelling foreign missionaries. Your Chinese colleagues will carry on without you, and some will go to prison for it.'],
  ['KE', 1952, 1959, 'news', 'The Emergency: the colonial government is fighting the Mau Mau rising, and your mission school is inside a fenced village.'],
  ['CD', 1960, 1960, 'evacuate', 'Independence has brought mutiny in the army. The mission is evacuating its families.'],
  ['CD', 1964, 1964, 'danger', 'The Simba rebels have taken Stanleyville and are holding missionaries hostage.'],
  ['NG', 1967, 1969, 'news', 'Civil war: your mission hospital is full of the wounded and the starving of Biafra.'],
  ['ZA', 1953, 1953, 'news', 'The Bantu Education Act takes the mission schools out of the churches\' hands. Your school must hand over or close.'],
];
/** Before quinine prophylaxis, West Africa was "the white man's grave". */
export const FEVER_COAST = ['SL', 'GH', 'NG'];

/* ── Broadcasting ────────────────────────────────────────────────────────────────────────── */

/**
 * Religious broadcasting by year: the first church service broadcast (Calvary Episcopal,
 * Pittsburgh, KDKA, January 1921); radio preachers through the 1930s and 40s; television from
 * the early 1950s; the FCC's 1960 ruling that let stations count paid religious programming
 * toward their public-service duty, which put paid-time evangelists on the air; satellite and
 * cable networks from 1977; streaming from about 2006. In Britain the BBC and the ITV companies
 * made religious programmes but sold no airtime to preachers; the Broadcasting Act 1990 allowed
 * religious satellite channels. Approximation: other countries follow broad dates.
 */
const MEDIA = {
  US: [['radio', 1921], ['television', 1951], ['satellite', 1977], ['streaming', 2006]],
  GB: [['satellite', 1990], ['streaming', 2006]],
  '*': [['radio', 1930], ['television', 1980], ['streaming', 2006]],
};
export const MEDIUM_LABEL = { radio: '📻 A radio broadcast', television: '📺 A television programme', satellite: '🛰️ A satellite and cable ministry', streaming: '💻 A streamed ministry' };
/** The best medium open to a preacher here this year, or null. */
export function mediumFor(cc, year) {
  const list = MEDIA[cc] ?? MEDIA['*'];
  return [...list].reverse().find(([, from]) => year >= from)?.[0] ?? null;
}
export const BROADCAST_TRADITIONS = ['evangelical', 'pentecostal', 'baptist', 'ifb', 'churchPlant', 'mainline', 'apostolic', 'conservativeMethodist', 'catholic', 'tradCatholic'];
/** Lived events of the televangelists' world. */
export const BROADCAST_EVENTS = [
  { id: 'fcc1960', cc: 'US', year: 1960, text: 'The FCC ruled that paid religious programmes count toward a station\'s public-service time. Stations are selling Sunday mornings to whoever can pay.', audience: 1.15 },
  { id: 'ptl1987', cc: 'US', year: 1987, text: 'A television ministry\'s founder resigned in a sex-and-money scandal and its theme park went bankrupt. Gifts to every TV preacher in America are falling.', audience: 0.75, gifts: 0.6 },
  { id: 'confession1988', cc: 'US', year: 1988, text: 'Another famous television evangelist wept a confession on air. Viewers are switching off in their millions.', audience: 0.85, gifts: 0.8 },
  { id: 'senate2007', cc: 'US', year: 2007, text: 'The Senate Finance Committee has asked six television ministries for their accounts: the jets, the mansions, the tax exemption.', audience: 0.95 },
];

/* ── Imams of the state ──────────────────────────────────────────────────────────────────── */

/**
 * Where the state appoints and pays imams. Turkey's Presidency of Religious Affairs (Diyanet
 * İşleri Başkanlığı), founded in March 1924 when the caliphate was abolished, employs every
 * mosque's imam as a civil servant and issues the Friday sermon; the call to prayer had to be
 * given in Turkish from 1932 until 1950. Egypt's Ministry of Awqaf has run the mosques (Al-Azhar
 * was reorganised under state control in 1961; a single written Friday sermon from 2016).
 * Morocco's Ministry of Habous and Islamic Affairs (its imam-training institute opened in 2015);
 * Indonesia's Ministry of Religious Affairs (1946); Saudi Arabia's Ministry of Islamic Affairs
 * (1993); Iran's Friday prayer leaders are appointed by the Leader's office after 1979.
 * Approximation: the year given is when the body took charge of the imams, not when it was founded.
 */
export const STATE_IMAMS = {
  TR: { from: 1924, body: 'the Diyanet (Presidency of Religious Affairs)', sermon: 1924 },
  EG: { from: 1961, body: 'the Ministry of Awqaf', sermon: 2016 },
  // Approximation: Morocco's guidance of the Friday sermon dates from the 2004 reform of the religious field.
  MA: { from: 1956, body: 'the Ministry of Habous and Islamic Affairs', sermon: 2004 },
  ID: { from: 1946, body: 'the Ministry of Religious Affairs', sermon: null },
  SA: { from: 1993, body: 'the Ministry of Islamic Affairs', sermon: 1993 },
  IR: { from: 1979, body: 'the Leader\'s office, which appoints the Friday prayer leaders', sermon: 1979 },
};
export const stateImams = (cc, year) => { const s = STATE_IMAMS[cc]; return s && year >= s.from ? s : null; };
export const TURKISH_EZAN = [1932, 1950];
/** Approximation: France's seconded imams are dated from 1980. Turkey's imams seconded to Germany's DITIB mosques (from 1984), and France's seconded imams (ended 2024). */
export const SECONDED_IMAMS = { DE: { from: 1984, body: 'DITIB (the Diyanet\'s union in Germany)' }, FR: { from: 1980, to: 2023, body: 'the imams seconded from Turkey, Algeria and Morocco' } };

/* ── Abuse inquiries ─────────────────────────────────────────────────────────────────────── */

const CHURCHES = ['catholic', 'tradCatholic', 'anglican', 'mainline', 'lutheran', 'baptist', 'evangelical', 'pentecostal', 'orthodoxChristian', 'ifb', 'churchPlant'];
/**
 * The reports and inquiries that broke over the churches, as they broke: [id, country ('*' for
 * every country), year, traditions, text]. Each reaches serving clergy of those traditions once.
 */
export const INQUIRIES = [
  ['gauthe', 'US', 1985, CATHOLIC, 'A Louisiana priest has pleaded guilty to abusing dozens of boys, and the diocese knew. It is the first such case to make national news.'],
  ['groer', 'AT', 1995, CATHOLIC, 'The Archbishop of Vienna is accused of abusing boys years ago. Tens of thousands are leaving the Church, and the "We Are Church" petition gathers half a million signatures.'],
  ['smyth', 'IE', 1994, CATHOLIC, 'The case of a priest wanted for abusing children in Northern Ireland, and an extradition warrant left in a drawer, has brought down the government.'],
  ['nolan', 'GB', 2001, CATHOLIC, 'The Nolan Report sets out child protection for the Catholic Church in England and Wales: every parish is to have a safeguarding representative.'],
  ['spotlight', 'US', 2002, CATHOLIC, 'The Boston Globe has shown that the Archdiocese of Boston moved abusive priests from parish to parish for decades. Every diocese in America is opening its files.'],
  ['dallas', 'US', 2002, CATHOLIC, 'Meeting in Dallas, the bishops adopted the Charter for the Protection of Children and Young People: zero tolerance, lay review boards, background checks for everyone who works with children.'],
  ['johnJay', 'US', 2004, CATHOLIC, 'The John Jay Report counts 4,392 priests accused since 1950, about four in every hundred.'],
  ['ferns', 'IE', 2005, CATHOLIC, 'The Ferns Report on a rural diocese found over a hundred allegations against twenty-one priests, and bishops who did nothing.'],
  ['ryan', 'IE', 2009, CATHOLIC, 'The Ryan Report on the industrial schools: generations of children beaten, starved and raped by the religious orders who ran them for the state.'],
  ['murphy', 'IE', 2009, CATHOLIC, 'The Murphy Report: for decades the Archdiocese of Dublin put secrecy, the avoidance of scandal and its own reputation before the children its priests abused.'],
  ['canisius', 'DE', 2010, CATHOLIC, 'The rector of a Jesuit school in Berlin has written to former pupils about abuse there in the 1970s and 80s. Reports are coming in from all over Germany.'],
  ['bruges', 'BE', 2010, CATHOLIC, 'The Bishop of Bruges has resigned, admitting he abused a boy. Police have raided the archbishop\'s palace and the cathedral in Mechelen.'],
  ['cloyne', 'IE', 2011, CATHOLIC, 'The Cloyne Report found that the diocese ignored the Church\'s own 1996 guidelines for more than a decade. The Taoiseach told the Dáil the Vatican put its reputation before children.'],
  ['deetman', 'NL', 2011, CATHOLIC, 'The Deetman Commission estimates that between ten and twenty thousand children were abused in Dutch Catholic institutions since 1945.'],
  ['royalCommission', 'AU', 2013, CHURCHES, 'The Royal Commission into Institutional Responses to Child Sexual Abuse has begun its hearings. Your church\'s leaders will be called to give evidence.'],
  ['trc', 'CA', 2015, ['catholic', 'anglican', 'mainline'], 'The Truth and Reconciliation Commission\'s final report on the residential schools, run by the churches for the government, calls what happened there cultural genocide.'],
  ['iicsa', 'GB', 2015, ['catholic', 'anglican'], 'The Independent Inquiry into Child Sexual Abuse has opened. The Church of England and the Catholic Church are among the institutions it will investigate.'],
  ['royalReport', 'AU', 2017, CHURCHES, 'The Royal Commission\'s final report: 4,000 survivors abused in religious institutions, and a recommendation that priests be required to report abuse heard in confession.'],
  ['chile', 'CL', 2018, CATHOLIC, 'Every bishop in Chile has offered the Pope his resignation over the cover-up of a notorious abuser priest.'],
  ['pennsylvania', 'US', 2018, CATHOLIC, 'A Pennsylvania grand jury report names 301 priests who abused more than a thousand children over seventy years.'],
  ['mhg', 'DE', 2018, CATHOLIC, 'The bishops\' own study (MHG) found 3,677 victims of 1,670 clerics since 1946. Church tax payers are leaving in record numbers.'],
  ['summit', '*', 2019, CATHOLIC, 'The Pope summoned the presidents of every bishops\' conference to Rome for a summit on the protection of minors; new law (Vos estis lux mundi) obliges every priest to report abuse and cover-ups.'],
  ['tellNoOne', 'PL', 2019, CATHOLIC, 'A documentary of survivors confronting their abusers, "Tell No One", has been watched by millions in its first week.'],
  ['iicsaChurches', 'GB', 2020, ['catholic', 'anglican'], 'The Inquiry\'s reports on the Church of England and the Catholic Church found both put their reputation before the children in their care.'],
  ['ciase', 'FR', 2021, CATHOLIC, 'The CIASE report estimates 330,000 children were abused in the French Church since 1950. The bishops have knelt in penance at Lourdes.'],
  ['kamloops', 'CA', 2021, ['catholic', 'anglican', 'mainline'], 'Ground-penetrating radar at a former residential school in Kamloops has found what may be the graves of 215 children. Flags are at half-mast; some churches have burned.'],
  ['munich', 'DE', 2022, CATHOLIC, 'The Munich report found failures by four archbishops, among them a pope. Your parishioners are queuing at the registry office to leave the Church.'],
  ['guidepost', 'US', 2022, ['baptist'], 'An investigation of the Southern Baptist Convention\'s Executive Committee found leaders kept a private list of accused ministers while stonewalling survivors for twenty years.'],
  ['portugal', 'PT', 2023, CATHOLIC, 'An independent commission estimates nearly 5,000 children were abused in the Portuguese Church since 1950.'],
  ['spain', 'ES', 2023, CATHOLIC, 'The Ombudsman\'s report estimates hundreds of thousands of Spaniards were abused as children in Church settings.'],
  ['forum', 'DE', 2024, ['lutheran', 'mainline'], 'The ForuM study found at least 2,225 victims in Germany\'s Protestant churches, and warned that the real number is far higher.'],
  ['makin', 'GB', 2024, ['anglican'], 'The Makin Review into a lawyer who abused boys at Christian summer camps found the Church covered it up. The Archbishop of Canterbury has resigned.'],
];
/** The inquiry that reaches clergy here this year, if any. */
export const inquiriesFor = (traditionId, cc, year) => INQUIRIES.filter(([, c, y, trads]) => y === year && (c === '*' || c === cc) && trads.includes(traditionId));
/** Germany and Austria: members leave the Church formally (and stop paying church tax) when a scandal breaks. */
export const CHURCH_TAX = ['DE', 'AT'];
