/**
 * Eras: what the year you live in allows. A life can start in 1910, 1930, 1950, 1970, 1990
 * or today. The year decides which jobs exist (no programmers in 1930, no paramedics before
 * the 1970s), which are still closed to women, which technology you have, how each country
 * is governed (the Tsar, the Soviet Union, Franco, the Shah, apartheid), and who rules the
 * colonies (British India, French Algeria, the Dutch East Indies).
 *
 * History plays out loosely (world/History.js): the events are real, the timing drifts, and
 * some can go differently. The period rules here follow what has happened in this world:
 * the Soviet layer lasts until the Soviet Union falls, whenever that turns out to be.
 *
 * Money stays in today's dollars in every era.
 *
 * state.era = { start, events: { [id]: { year, ended?, outcome? } }, colonies: { [cc]: { done: [stage…], since, pressure, joined, loyal } } }
 */
import { historyYear } from './NewStates.js';
import { PERIOD_RUNGS, COUNTRY_RUNGS, PROFESSION_RUNGS } from './PeriodRungs.js';
import { currentYear } from '../../core/State.js';
import { stateIdHook } from '../life/StateIdHook.js';
import { setLadderCountry } from '../career/Ladder.js';
import { sovereignIn } from './HistoricalData.js';
import { PERIOD_FX, periodFxAt } from './data/currencies.js';
import { dataRegime, regionStateAt, eraMortality, presentGap, periodCurrency as dataCurrency, DATA_COUNTRIES, setDataYear } from './HistoricalData.js';
import { PACKS } from './packs/index.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { statuteOverride, INCOME_TAX_FROM, REACTIVE } from '../politics/StatuteBook.js';

export const PRESENT = 2026;
/** The eras the start screen offers; each spans [from, to] and a life can start in any year of one. */
export const START_ERAS = [
  { id: 'today', label: 'Today', sub: 'The world as it is', from: PRESENT, to: PRESENT },
  { id: 'modern', label: 'The End of the Century', sub: 'The Cold War ends, the internet arrives, the war on terror', from: 1980, to: PRESENT - 1 },
  { id: 'postwar', label: 'The Post-War World', sub: 'Empires break up, the Cold War, Vietnam, the oil shock', from: 1946, to: 1979 },
  { id: 'worldWars', label: 'The World Wars', sub: 'The Great War, the Depression, the dictators, another war', from: 1914, to: 1945 },
  { id: 'empire', label: 'The Age of Empire', sub: 'Steam, telegraphs, the scramble for Africa, the Tsar', from: 1871, to: 1913 },
  { id: 'revolutions', label: 'The Age of Revolutions', sub: 'Railways, 1848, slavery and its end, unification', from: 1815, to: 1870 },
  { id: 'napoleonic', label: 'The Napoleonic Era', sub: 'Napoleon, sailing ships, empires in the Americas', from: 1800, to: 1814 },
];
export const eraById = (id) => START_ERAS.find((e) => e.id === id) ?? null;
export const EARLIEST = 1800;
/** Any year from 1800 to today (anything else: today). 'random' is resolved by State with the life's dice. */
export const validStartYear = (y) => { const n = Math.round(Number(y)); return Number.isFinite(n) && n >= EARLIEST && n <= PRESENT ? n : PRESENT; };

export const yearNow = (state) => (state?.character?.birthYear != null ? currentYear(state) : PRESENT);
const hap = (s, id) => Boolean(s.era?.events?.[id]);
/** Has this world's breakup (History.js yugoslaviaBreakup, velvetDivorce) happened by year y? */
export function brokeUp(s, id, at, y = yearNow(s)) {
  const rec = s?.era?.events?.[id];
  if (rec) return y >= rec.year;
  if (!s?.era || (s.era.skipped ?? []).includes(id)) return !s?.era && y >= at;
  return s.era.start > at && y >= at;
}
const over = (s, id) => s.era?.events?.[id]?.ended != null;

/* ------------------------------------------------------------------ */
/* Technology                                                          */
/* ------------------------------------------------------------------ */

export const TECH = {
  railway: 1830, photography: 1840, telegraph: 1845, telephone: 1880, electricLight: 1900, automobile: 1905, airTravel: 1950, emergencyNumber: 1968, ged: 1942, highSchool: 1920, cctv: 1980, video: 1980, dna: 1987, doorbellCam: 2015,
  radio: 1922, tv: 1950, chemo: 1950, farmProgram: 1933, supermarket: 1930, antibiotics: 1944, helicopter: 1955, ransomware: 2013, prom: 1900, interstate: 1956, creditCards: 1960, personalComputer: 1980, mobilePhone: 1990,
  medScan: 1975, secRegulator: 1934, database: 1970, powerGrid: 1925, motorBus: 1910, homePool: 1950, holidayLights: 1925, consumerElectronics: 1960, modernHR: 1975, workersComp: 1900,
  airRaid: 1915, missiles: 1944, cert: 1993, civilDefence: 1935, triage: 1960, burgers: 1920, carInsurance: 1925, homeAide: 1970, asylumTab: 1951, pickupBasketball: 1960, viral: 1995,
  internet: 1995, onlineDating: 1997, shoppingCentre: 1956, sushiBar: 1980, councilTax: 1993, prepping: 1995, memeStocks: 2020, techBubble: 1999, littleLeague: 1939, learnerPermit: 1930, drones: 2001, vaping: 2010, socialMedia: 2006, streaming: 2007, smartphone: 2008, crypto: 2010, gigApps: 2012,
};
export const hasTech = (state, id) => !(TECH[id] > yearNow(state));

/** Words that give an event away as modern, by the technology they need (latest first). */
const TECH_WORDS = [
  ['crypto', /\bcrypto|bitcoin|\bNFTs?\b|blockchain/i],
  ['doorbellCam', /porch pirate|doorbell cam|Ring camera|parcels? (?:stolen|left)|packages? (?:stolen|left)|stealing your packages/i],
  ['dna', /\bDNA\b/],
  ['cctv', /\bCCTV\b|security camera|dashcam|\bbody ?cam/i],
  ['video', /\bvideo\b|camcorder|\bVHS\b|\bDVD/i],
  ['memeStocks', /\$MOON|meme stock/i],
  ['viral', /went viral|clip was everywhere|\bviral\b/i],
  ['cert', /community emergency response team|\bCERT team/i],
  ['modernHR', /calibration committee|top of the curve|performance improvement plan|\bPIP\b|résumé|\bresume\b|LinkedIn|referral bonus|profit-share|spun off as|founders' share|Employee of the (?:Quarter|Month)|Conference Talk|Layoff Rumors|Office Romance/i],
  ['database', /\bdatabase|spreadsheet|monitoring system flagged/i],
  ['homeAide', /in-home aide|home health aide/i],
  ['triage', /\btriage|mass-casualty|incident report|safety newsletter|order set/i],
  ['pickupBasketball', /pickup basketball/i],
  ['consumerElectronics', /\belectronics\b/i],
  ['asylumTab', /Asylum routes are on the Move tab/],
  ['homePool', /put in a pool|backyard pool|pool party/i],
  ['missiles', /\bmissiles?\b|rocket attack/i],
  ['civilDefence', /civil defen[cs]e/i],
  ['secRegulator', /\bthe SEC\b|securities fraud|pump-and-dump|penny stock|insider trading/i],
  ['carInsurance', /fender bender|your premiums went up|\$\d+ deductible/i],
  ['powerGrid', /power grid|\bblackouts?\b|the grid went down/i],
  ['holidayLights', /holiday lights|christmas lights|fairy lights/i],
  ['burgers', /\bburgers?\b/i],
  ['airRaid', /air raids?\b|airstrikes?|bombers? (?:came|over)|between the sirens/i],
  ['motorBus', /\bthe bus (?:came|was|stop)|\bbus (?:stop|route|driver|pass)\b|\bby bus\b|caught the bus|missed the bus/i],
  ['workersComp', /workers' comp/i],
  ['medScan', /\bCT\b|\bscan (?:now|it)\b|\bMRI\b|ultrasound|cath lab|\bstents?\b|\bECG\b|\bEKG\b|troponin|\bon the pill\b|epinephrine|EpiPen/i],
  ['shoppingCentre', /shopping (?:centre|center|mall)/i],
  ['techBubble', /tech bubble|dot-?com|startups? (?:are|is) folding/i],
  ['councilTax', /council tax/i],
  ['prepping', /go-bag|light search and rescue|\bCERT\b/i],
  ['sushiBar', /sushi/i],
  ['littleLeague', /Little League/i],
  ['emergencyNumber', /(?<![\d,.$])\b(?:911|999)\b(?![,.]?\d)|emergency number/i],
  // (A passenger's flight, not a flight of stairs or an RAF Flight Sergeant.)
  ['airTravel', /\b[Aa]irports?\b|\bflights?\b(?! of stairs)|\b[Aa]irlines?\b|plane ticket|jet lag|budget airline|boarding pass/],
  ['gigApps', /rideshare|\bUber\b|\bLyft\b|DoorDash|gig app|delivery app|Airbnb/i],
  ['smartphone', /smartphone|\bapps?\b|app store|selfie|\bswip|Tinder|Instagram|TikTok|WhatsApp|FaceTime|group chat|Zoom call|influencer|viral|hashtag|doomscroll/i],
  ['vaping', /\bvap(?:e|es|ed|ing)\b|e-cig/i],
  ['drones', /\bdrones?\b|\bUAVs?\b|Reaper|Predator strike/i],
  ['streaming', /Netflix|streaming|binge-watch|Spotify|podcast/i],
  ['socialMedia', /social media|Facebook|Twitter|\btweet|YouTube|followers online|went viral|\bposted (?:it|a|about|online)/i],
  ['internet', /internet|video calls?|upload|\bonline\b|website|\be-?mails?\b|Google|Wi-?Fi|\bweb\b|download|\bblog|\bforums?\b|emoji|\bGPS\b|Amazon (?:order|package|delivery)|webcam|\bDMs?\b|\bDM'd/i],
  ['mobilePhone', /📱|phone maker|cell ?phone|mobile phone|\btext(?:ed|ing|s)? (?:you|me|him|her|them|back)|text message|voicemail|ringtone|on (?:your|her|his|their) phone|phone screen|\bphones? buzz/i],
  ['personalComputer', /laptop|\bPC\b|spreadsheet|video ?games?|PlayStation|Xbox|Nintendo|gaming|printer/i],
  ['creditCards', /credit card/i],
  ['tv', /\bTV\b|television|sitcom|reality show/i],
  ['radio', /\bradio\b|\bwireless set\b/i],
  ['interstate', /\binterstate\b/i],
  ['antibiotics', /antibiotic|penicillin/i],
  ['chemo', /\bchemo(?:therapy)?\b/i],
  ['farmProgram', /conservation program|farm program|crop insurance/i],
  ['helicopter', /helicopter|\bmedevac\b/i],
  ['ransomware', /ransomware|encrypted the city/i],
  ['supermarket', /supermarket/i],
  ['prom', /\bprom\b|\bSAT\b/],
  ['ged', /\bGED\b/],
  ['highSchool', /high school reunion|reunion in the old gym/i],
  ['learnerPermit', /learner(?:'|\\')?s permit|driving test/i],
  ['automobile', /driving lessons?|\b(?:cars?|car park|parking|driveway|trucks?|motorway|highway|garage|petrol|gas station|traffic)\b/i],
  ['electricLight', /\blight switch|electric(?:ity)?\b|power cut|fridge|refrigerator|washing machine/i],
  ['photography', /\bphotos?\b|photograph/i],
  ['telephone', /\bphoned?\b|telephone|rang (?:you|her|him|them)|on the phone|📞|\bcalls at \d|\bcall(?:ed)? (?:you|me|him|her|them) at\b/i],
];
/** The newest technology a piece of content needs, or null (cached on the object). */
export function techNeeded(content) {
  if (content == null) return null;
  if (typeof content === 'object' && '_tech' in content) return content._tech;
  const text = typeof content === 'string' ? content : JSON.stringify(content, (k, v) => (k === '_tech' ? undefined : v));
  const hit = TECH_WORDS.filter(([, re]) => re.test(text)).sort((a, b) => TECH[b[0]] - TECH[a[0]])[0]?.[0] ?? null;
  if (typeof content === 'object') Object.defineProperty(content, '_tech', { value: hit, enumerable: false, writable: true });
  return hit;
}
/** Can this content happen in this year? (Today, everything can.) */
export const fitsEra = (state, content) => yearNow(state) >= PRESENT || (!(content?.from > yearNow(state)) && (!techNeeded(content) || hasTech(state, techNeeded(content))));

/* ------------------------------------------------------------------ */
/* Jobs: when they exist, and when women could do them                 */
/* ------------------------------------------------------------------ */

/** Roughly when each line of work opens up (the US dates, loosely; elsewhere similar). */
export const PROFESSION_FROM = {
  // Modern ladders with no period equivalent of their own (the period ones: travelling salesman,
  // clerk, shop assistant are separate careers).
  sales: 1980, corporate: 1950, finance: 1975, music: 1900, childcare: 1965, nonprofit: 1960, research: 1945, acting: 1910,
  legislativeStaff: 1946, municipalAdmin: 1900, waterUtility: 1900, animalControl: 1920, publicHealth: 1900,
  hospitality: 1890, legalSupport: 1900, councilInspector: 1890,
  // Country services by their own founding dates (the template's are America's).
  gb_caseOfficer: 1909, gb_sigint: 1919, gb_intelligence: 1936, gb_parkService: 1951, gb_fbi: 1965, gb_borderPatrol: 1920,
  gb_benefitsClaims: 1912, gb_nationalLab: 1900, gb_oig: 1866, gb_federalPrisons: 1878, gb_regulatory: 1890, gb_foreignService: 1800,
  gb_airTrafficControl: 1922, gb_meteorology: 1854,
  police: 1830, statePolice: 1905, fire: 1853, trucking: 1910, automotive: 1915, craneOperator: 1890, trades: 1882, electricalEng: 1882, nursing: 1860,
  railroad: 1830, transit: 1860, transitMaintenance: 1905, socialWork: 1900, accounting: 1850, journalism: 1800, pharmacy: 1820,
  mechanicalEng: 1850, chemicalEng: 1880, structuralEng: 1880, plumbing: 1870, insurance: 1850, realestate: 1850, sheriff: 1800, library: 1850,
  tech: 1955, cybersecurity: 1990, dataScience: 2010, contentCreator: 2006, gameDevelopment: 1975, design: 1930,
  renewableEnergy: 2000, physicianAssistant: 1967, respiratoryTherapy: 1950, imaging: 1920, dentalHygiene: 1915,
  occupationalTherapy: 1920, speechPathology: 1925, airTrafficControl: 1930, ems: 1970, privateEms: 1960, paratransit: 1975,
  dispatch: 1968, policeStaff: 1900, communityOfficer: 1970, crimeScene: 1925, fireCivilian: 1915, defenseCivilian: 1900, tsa: 2002, travelNursing: 1980, emergencyManagement: 1979, atf: 1972, dea: 1973, fbi: 1908,
  nato: 1949, unSecretariat: 1920, unAgencies: 1919, euInstitutions: 1952, intlFinance: 1945, intlJustice: 1922, maltaRelief: 1953, icrc: 1863,
  oecd: 1948, wto: 1948, interpol: 1923, commonwealthSec: 1965, africanUnion: 1963, aseanSec: 1976, oas: 1890, councilOfEurope: 1949,
  caseOfficer: 1947, sigint: 1952, intelligence: 1947, nuclearEng: 1945, aerospaceEng: 1940, petroleumEng: 1915,
  flightAttendant: 1930, aviation: 1920, charterAviation: 1925, communityCollege: 1920, nationalLab: 1943, environmental: 1970,
  oig: 1978, privateMilitary: 1990, borderPatrol: 1924, federalPrisons: 1930, usss: 1865, caregiving: 1965, benefitsClaims: 1935, counseling: 1960, psychology: 1920, regulatory: 1915, ministry: 1883,
  airportPolice: 1950, airportFire: 1950, cruise: 1970, privatePrisons: 1983, cps: 1974, publicDefender: 1914,
  gurkhaContingent: 1949, forensics: 1925, hvac: 1930, schoolBus: 1920, parkService: 1916, foreignService: 1924,
  humanResources: 1920, marketing: 1920, fitness: 1960, cosmetology: 1910, dietitian: 1920, optometry: 1910,
  physicalTherapy: 1920, actuary: 1900, lineworker: 1900, meteorology: 1900, interpreter: 1900, interpretation: 1900,
  moc: 1950, privateSecurity: 1910, bailBonds: 1910, propertyManagement: 1920, gig: 2012,
  athletics: 1869, maritimeFaculty: 1874, forester: 1885, switchboard: 1878, typingPool: 1885, carpentry: 1800,
  welding: 1905, chiropractic: 1897, transitPolice: 1904, logistics: 1950, oilGas: 1860, dot: 1916, planning: 1910, gameWarden: 1880, universityPolice: 1894, stateFire: 1905, probation: 1878,
  customs: 1789, immigration: 1891, parksRecreation: 1880, centralBank: 1668, legislativeService: 1700, elections: 1890, stateCivilService: 1950, sanitation: 1850, aidWorker: 1919,
};
/** Work closed to women until about this year (loosely: the first women in, then the doors opening). */
export const MEN_ONLY_UNTIL = {
  fire: 1975, airportFire: 1975, stateFire: 1975, privateFire: 1975, police: 1968, statePolice: 1972, sheriff: 1970,
  transitPolice: 1970, borderPatrol: 1975, fbi: 1972, usss: 1971, usms: 1975, atf: 1975, dea: 1975, aviation: 1973,
  charterAviation: 1973, merchantMarine: 1974, oilGas: 1975, ironworking: 1975, craneOperator: 1975, carpentry: 1975,
  plumbing: 1975, trades: 1975, welding: 1975, lineworker: 1975, hvac: 1975, railroad: 1970, trucking: 1970, finance: 1970,
  engineering: 1955, mechanicalEng: 1955, electricalEng: 1955, chemicalEng: 1955, aerospaceEng: 1960, petroleumEng: 1970,
  nuclearEng: 1965, structuralEng: 1960, law: 1920, anglicanClergy: 1994, clergy: 1956, airTrafficControl: 1960,
  athletics: 1972, privateMilitary: 2000, caseOfficer: 1960, foreignService: 1925, swissGuard: 9999, vaticanGendarmerie: 9999,
};

/** More rules, registered by world/History.js (segregation needs your US state, which this leaf can't import). */
const EXTRA_WORK = [];
/** The year a trade vanished here: handlooms lasted in India long after Lancashire (untilByCountry). */
export const untilHere = (state, p) => p?.untilByCountry?.[state?.character?.countryId ?? 'US'] ?? p?.untilYear;
/** A people's own institution, open only to them (the Pullman porters, the Negro Leagues). */
let groupOf = null;
/** world/Standing.js tells the gate whose group is whose (people/Ancestry.js groupHere). */
export const setGroupOf = (fn) => { groupOf = fn; };
const forOthers = (state, p) => Boolean(p?.forGroups && state?.character && groupOf && !p.forGroups.includes(groupOf(state)));
export const addEraWorkRule = (fn) => { EXTRA_WORK.push(fn); };

/** Why this work isn't open to you in this year, or null. */
export function eraWorkBlock(state, profession) {
  const y = yearNow(state);
  if (profession?.id === 'colonialTroops') return 'Soldiers enlist on the Military tab, in the colony\'s own force';
  const fb = futureWorkBlock(state, profession);
  if (fb) return fb;
  if (untilHere(state, profession) && y >= untilHere(state, profession)) return 'This work has all but disappeared';
  if (y >= PRESENT) return null;
  const id = profession?.id;
  const from = PROFESSION_FROM[id] ?? profession?.fromYear ?? PROFESSION_FROM[profession?.template];
  if (from && y < from) return `Doesn't exist yet (from about ${from})`;
  if (untilHere(state, profession) && y >= untilHere(state, profession)) return 'This work has all but disappeared';
  const menUntil = MEN_ONLY_UNTIL[id] ?? MEN_ONLY_UNTIL[profession?.template];
  if (menUntil && y < menUntil && state.character.gender === 'female') return menUntil > PRESENT ? 'Closed to women' : `Closed to women (until about ${menUntil})`;
  if (forOthers(state, profession)) return 'Open only to its own community';
  // Job reservation under apartheid, and the other bars of descent: world/Standing.js.
  for (const rule of EXTRA_WORK) { const r = rule(state, profession); if (r) return r; }
  return null;
}
export const apartheidHere = (state) => (state.character.countryId === 'ZA') && hap(state, 'apartheid') && !hap(state, 'apartheidEnds');

/* ------------------------------------------------------------------ */
/* How countries were governed                                         */
/* ------------------------------------------------------------------ */

/** A full regime (era layers replace today's regime rather than adjusting it). */
const G = (o) => ({ kind: 'democracy', elections: 'free', press: 'free', exit: 'free', business: 'free', religion: 'free', internet: 'none', surveillance: 0.03, women: 'equal', alcohol: true, banking: 'open', jobs: 'market', ratings: true, ...o });
const SOVIET = G({ kind: 'totalitarian', name: 'the Soviet Union, a one-party communist state', elections: 'sham', press: 'state', exit: 'closed', business: 'state', religion: 'restricted', surveillance: 0.3, banking: 'state', jobs: 'assigned', ratings: false, party: true, leader: 'the General Secretary' });
const EAST_BLOC = G({ kind: 'oneParty', name: 'a communist state in the Soviet bloc', elections: 'sham', press: 'state', exit: 'closed', business: 'state', religion: 'restricted', surveillance: 0.22, banking: 'state', jobs: 'assigned', ratings: false, party: true, leader: 'the First Secretary' });
const DICTATOR = (name, leader, o = {}) => G({ kind: 'dictatorship', name, elections: 'none', press: 'state', surveillance: 0.15, leader, ...o });
const MONARCH = (name, leader, o = {}) => G({ kind: 'absoluteMonarchy', name, elections: 'none', press: 'state', surveillance: 0.1, leader, ...o });

/** Periods of rule, each active while its condition holds in this world's history. */
export const PERIODS = [
  // ---- The nineteenth century ----
  { cc: ['FR'], regime: DICTATOR('the Consulate of Napoleon Bonaparte', 'the First Consul'), active: (s) => yearNow(s) < 1804 },
  { cc: ['FR'], regime: MONARCH('the Empire of the French, under Napoleon', 'the Emperor'), active: (s) => yearNow(s) >= 1804 && !hap(s, 'napoleonFalls') },
  { cc: ['FR'], regime: G({ kind: 'monarchy', name: 'the restored kingdom of France', elections: 'controlled', press: 'state', leader: 'the King' }), active: (s) => hap(s, 'napoleonFalls') && !hap(s, 'revolutions1848') },
  { cc: ['FR'], regime: MONARCH('the Second Empire, under Napoleon III', 'the Emperor', { elections: 'controlled' }), active: (s) => hap(s, 'secondEmpire') && !hap(s, 'francoPrussianWar') },
  { cc: ['DE'], regime: G({ kind: 'monarchy', name: 'the German Confederation, led by Prussia and Austria', elections: 'none', press: 'state', leader: 'the King of Prussia' }), active: (s) => !hap(s, 'germanUnification') },
  { cc: ['IT'], regime: G({ kind: 'monarchy', name: 'the Italian states (Austria in the north, the Pope in Rome, Bourbons in Naples)', elections: 'none', press: 'state', leader: 'your prince' }), active: (s) => !hap(s, 'italianUnification') },
  { cc: ['JP'], regime: G({ kind: 'militarist', name: 'the Tokugawa shogunate', elections: 'none', press: 'state', exit: 'closed', surveillance: 0.15, leader: 'the Shōgun' }), active: (s) => !hap(s, 'meiji') },
  { cc: ['JP'], regime: MONARCH('the Empire of Japan, modernising under the Emperor Meiji', 'the Emperor'), active: (s) => hap(s, 'meiji') && yearNow(s) < 1890 },
  { cc: ['TR'], regime: MONARCH('the Ottoman Empire, under the Sultan', 'the Sultan', { religion: 'state' }), active: (s) => !hap(s, 'ottomanEnd') },
  { cc: ['GB', 'BE', 'NL', 'SE', 'DK', 'NO', 'ES', 'PT'], regime: G({ kind: 'monarchy', name: 'a monarchy where only men of property vote', elections: 'controlled', leader: 'the Crown' }), active: (s) => yearNow(s) < 1885 },
  { cc: ['US'], regime: G({ kind: 'democracy', name: 'a republic where slavery is legal in the South', elections: 'controlled', leader: 'the President' }), active: (s) => !hap(s, 'usCivilWar') || !over(s, 'usCivilWar') },
  { cc: ['BR'], regime: MONARCH('the Empire of Brazil', 'the Emperor', { elections: 'controlled' }), active: (s) => yearNow(s) >= 1822 && !hap(s, 'brazilRepublic') },
  { cc: ['RU'], regime: MONARCH('the Russian Empire, where serfs are bound to the land', 'the Tsar', { religion: 'state', exit: 'restricted', jobs: 'assigned' }), active: (s) => !hap(s, 'serfdomEnds') },
  { cc: ['RU'], regime: MONARCH('the Russian Empire, ruled by the Tsar', 'the Tsar', { religion: 'state' }), active: (s) => hap(s, 'serfdomEnds') && !hap(s, 'russianRevolution') },
  { cc: ['RU'], regime: SOVIET, active: (s) => hap(s, 'russianRevolution') && !hap(s, 'sovietCollapse') },
  ...[['PL', 'the Polish People\'s Republic, a one-party state in the Soviet bloc'], ['HU', 'the Hungarian People\'s Republic, a one-party state in the Soviet bloc'],
    ['CZ', 'communist Czechoslovakia, in the Soviet bloc'], ['SK', 'communist Czechoslovakia, in the Soviet bloc'], ['BG', 'the People\'s Republic of Bulgaria, Moscow\'s closest ally'],
    ['MN', 'the Mongolian People\'s Republic, a Soviet satellite']]
    .map(([c, name]) => ({ cc: [c], regime: { ...EAST_BLOC, name }, active: (s) => hap(s, 'coldWar') && !hap(s, 'sovietCollapse') })),
  // Poland under German and Soviet occupation (from September 1939): the General Government, the lands annexed to the Reich and to the USSR.
  { cc: ['PL'], regime: G({ kind: 'totalitarian', name: 'occupied Poland: the General Government and the lands annexed by Germany and the Soviet Union', elections: 'none', press: 'state', exit: 'closed', business: 'state', religion: 'restricted', surveillance: 0.35, ratings: false, jobs: 'assigned', leader: 'the German Governor-General in Kraków' }), active: (s) => hap(s, 'ww2') && yearNow(s) >= 1939 && (!over(s, 'ww2') || s.era.events.ww2.axisWon) },
  // Martial law (13 December 1981 – 22 July 1983): the Military Council of National Salvation.
  { cc: ['PL'], regime: { ...EAST_BLOC, name: 'the Polish People\'s Republic under martial law (WRON)', leader: 'General Jaruzelski', surveillance: 0.3 }, active: (s) => hap(s, 'coldWar') && !hap(s, 'sovietCollapse') && yearNow(s) >= 1982 && yearNow(s) <= 1983 },
  // The Round Table (1989): a Solidarity prime minister, a communist president; then the Third Republic.
  { cc: ['PL'], regime: G({ kind: 'hybrid', name: 'the Round Table compromise: a Solidarity government under the People\'s Republic', elections: 'controlled', surveillance: 0.08, leader: 'Prime Minister Mazowiecki' }), active: (s) => hap(s, 'coldWar') && yearNow(s) === 1989 },
  { cc: ['PL'], regime: G({ kind: 'democracy', name: 'the Third Polish Republic', leader: 'the Prime Minister' }), active: (s) => hap(s, 'coldWar') && yearNow(s) >= 1990 && yearNow(s) < 1991 },
  { cc: ['RO'], regime: { ...EAST_BLOC, name: 'the Romanian People\'s Republic, in the Soviet bloc' }, active: (s) => hap(s, 'coldWar') && yearNow(s) < 1965 && !hap(s, 'sovietCollapse') },
  { cc: ['RO'], regime: { ...EAST_BLOC, name: 'Ceaușescu\'s Socialist Republic of Romania', leader: 'the Conducător', surveillance: 0.3 }, active: (s) => yearNow(s) >= 1965 && !hap(s, 'sovietCollapse') },
  // Hoxha's Albania: in the bloc until the break with Moscow (1961), then China's ally until 1978, then alone;
  // the world's first officially atheist state from 1967.
  { cc: ['AL'], regime: { ...EAST_BLOC, name: 'the People\'s Republic of Albania, in the Soviet bloc', leader: 'Enver Hoxha, First Secretary' }, active: (s) => yearNow(s) >= 1946 && yearNow(s) < 1961 },
  { cc: ['AL'], regime: { ...EAST_BLOC, name: 'Hoxha\'s Albania, broken with Moscow and allied to China', leader: 'Enver Hoxha, First Secretary', surveillance: 0.32 }, active: (s) => yearNow(s) >= 1961 && yearNow(s) < 1967 },
  { cc: ['AL'], regime: { ...EAST_BLOC, name: 'Hoxha\'s Albania, allied to China, the world\'s first atheist state', leader: 'Enver Hoxha, First Secretary', religion: 'banned', surveillance: 0.35 }, active: (s) => yearNow(s) >= 1967 && yearNow(s) < 1978 },
  { cc: ['AL'], regime: { ...EAST_BLOC, name: 'the People\'s Socialist Republic of Albania, alone against the world', leader: 'the First Secretary of the Party of Labour', religion: 'banned', surveillance: 0.35 }, active: (s) => yearNow(s) >= 1978 && yearNow(s) < 1991 },
  // Tito's Yugoslavia: one party and social ownership, but its people could work abroad from the 1960s.
  { cc: ['RS', 'HR', 'SI', 'BA', 'MK', 'ME'], regime: { ...EAST_BLOC, name: 'socialist Yugoslavia, under the League of Communists', leader: 'Marshal Tito', exit: 'restricted' }, active: (s) => yearNow(s) >= 1945 && yearNow(s) < 1980 },
  { cc: ['RS', 'HR', 'SI', 'BA', 'MK', 'ME'], regime: { ...EAST_BLOC, name: 'socialist Yugoslavia, after Tito', leader: 'the President of the Presidency', exit: 'restricted' }, active: (s) => yearNow(s) >= 1980 && yearNow(s) < 1990 && !brokeUp(s, 'yugoslaviaBreakup', 1991) },
  // In this world Yugoslavia held together past 1990: a federation without its communists.
  { cc: ['RS', 'HR', 'SI', 'BA', 'MK', 'ME'], regime: G({ kind: 'hybrid', name: 'the Yugoslav federation, holding together after communism', elections: 'controlled', press: 'free', surveillance: 0.04, leader: 'the Federal Presidency' }), active: (s) => yearNow(s) >= 1990 && !brokeUp(s, 'yugoslaviaBreakup', 1991) },
  // ... and Czechoslovakia, a democracy again, stayed one country.
  { cc: ['CZ', 'SK'], regime: G({ kind: 'democracy', name: 'the Czech and Slovak Federative Republic', leader: 'the President' }), active: (s) => hap(s, 'sovietCollapse') && yearNow(s) >= 1990 && !brokeUp(s, 'velvetDivorce', 1993) },
  { cc: ['DE'], regime: G({ kind: 'monarchy', name: 'the German Empire under the Kaiser', elections: 'controlled', leader: 'the Kaiser' }), active: (s) => hap(s, 'germanUnification') && !over(s, 'ww1') },
  { cc: ['AT'], regime: G({ kind: 'monarchy', name: 'Austria-Hungary under the Emperor', elections: 'controlled', leader: 'the Emperor' }), active: (s) => !over(s, 'ww1') },
  { cc: ['DE', 'AT'], regime: DICTATOR('a totalitarian dictatorship, the Third Reich', 'the Führer', { kind: 'totalitarian', elections: 'sham', surveillance: 0.35, exit: 'restricted', party: true }), active: (s) => hap(s, 'fascismDE') && !(over(s, 'ww2') && !s.era.events.ww2.axisWon) },
  { cc: ['IT'], regime: DICTATOR('a fascist dictatorship', 'Il Duce', { elections: 'sham', surveillance: 0.2, party: true }), active: (s) => hap(s, 'fascismIT') && !(over(s, 'ww2') && !s.era.events.ww2.axisWon) },
  { cc: ['JP'], regime: G({ kind: 'militarist', name: 'an empire ruled by its generals', elections: 'controlled', press: 'state', surveillance: 0.2, leader: 'the Emperor' }), active: (s) => hap(s, 'militarismJP') && !(over(s, 'ww2') && !s.era.events.ww2.axisWon) },
  { cc: ['ES'], regime: DICTATOR('Franco\'s dictatorship', 'the Caudillo', { religion: 'state' }), active: (s) => over(s, 'spanishCivilWar') && !hap(s, 'francoDies') },
  { cc: ['PT'], regime: DICTATOR('the Estado Novo dictatorship', 'the Prime Minister', { elections: 'sham' }), active: (s) => yearNow(s) >= 1933 && !hap(s, 'carnationRevolution') },
  { cc: ['CN'], regime: MONARCH('the Qing Empire', 'the Emperor'), active: (s) => !hap(s, 'xinhai') },
  { cc: ['CN'], regime: G({ kind: 'fragile', name: 'the Republic of China, torn by warlords and war', elections: 'none', press: 'state', surveillance: 0.08, ratings: false, banking: 'domestic', leader: 'the President' }), active: (s) => hap(s, 'xinhai') && !hap(s, 'prc') },
  { cc: ['CN'], regime: G({ kind: 'totalitarian', name: 'Mao\'s People\'s Republic', elections: 'none', press: 'state', exit: 'closed', business: 'state', religion: 'banned', surveillance: 0.35, banking: 'state', jobs: 'assigned', ratings: false, party: true, leader: 'the Chairman' }), active: (s) => hap(s, 'prc') && !hap(s, 'reformOpening') },
  { cc: ['KR'], regime: G({ kind: 'authoritarian', name: 'an authoritarian republic', elections: 'controlled', press: 'state', surveillance: 0.12, leader: 'the President' }), active: (s) => yearNow(s) >= 1945 && !hap(s, 'koreaDemocracy') },
  { cc: ['TW'], regime: G({ kind: 'oneParty', name: 'a one-party state under martial law', elections: 'controlled', press: 'state', surveillance: 0.15, leader: 'the President' }), active: (s) => yearNow(s) >= 1945 && !hap(s, 'taiwanDemocracy') },
  { cc: ['ZA'], regime: G({ kind: 'apartheid', name: 'the apartheid state (only white South Africans vote)', elections: 'controlled', press: 'state', surveillance: 0.15, leader: 'the Prime Minister' }), active: (s) => hap(s, 'apartheid') && !hap(s, 'apartheidEnds') },
  // Iran before the revolution: the Qajar shahs; the Constitutional Revolution of 1906 and its Majlis; Reza Khan's
  // Pahlavi throne (1925) and unveiling by decree; his son under Allied occupation and a fractious Majlis (1941-53);
  // the 1953 coup against Mosaddegh and the Shah's autocracy, with SAVAK, and women's suffrage from 1963.
  { cc: ['IR'], regime: MONARCH('Qajar Persia, ruled by the Shah', 'the Shah', { religion: 'state', women: 'restricted' }), active: (s) => yearNow(s) < 1906 && !hap(s, 'iranRevolution') },
  { cc: ['IR'], regime: G({ kind: 'monarchy', name: 'Qajar Persia under the 1906 constitution, with an elected Majlis', elections: 'controlled', religion: 'state', women: 'restricted', leader: 'the Shah' }), active: (s) => yearNow(s) >= 1906 && yearNow(s) < 1925 && !hap(s, 'iranRevolution') },
  { cc: ['IR'], regime: MONARCH('Reza Shah\'s Pahlavi monarchy, modernising by decree', 'Reza Shah', { elections: 'controlled', surveillance: 0.15, women: 'restricted' }), active: (s) => yearNow(s) >= 1925 && yearNow(s) < 1941 && !hap(s, 'iranRevolution') },
  { cc: ['IR'], regime: G({ kind: 'monarchy', name: 'a constitutional monarchy under the young Shah, with a fractious Majlis', elections: 'controlled', women: 'restricted', leader: 'the Prime Minister' }), active: (s) => yearNow(s) >= 1941 && yearNow(s) < 1953 && !hap(s, 'iranRevolution') },
  { cc: ['IR'], regime: MONARCH('the Shah\'s autocracy after the 1953 coup, watched by SAVAK', 'the Shah', { elections: 'controlled', surveillance: 0.18, women: 'restricted' }), active: (s) => yearNow(s) >= 1953 && yearNow(s) < 1963 && !hap(s, 'iranRevolution') },
  { cc: ['IR'], regime: MONARCH('the Shah\'s monarchy of the White Revolution, watched by SAVAK', 'the Shah', { elections: 'controlled', surveillance: 0.18 }), active: (s) => yearNow(s) >= 1963 && !hap(s, 'iranRevolution') },
];

/* ------------------------------------------------------------------ */
/* Thrones that still stood                                            */
/* ------------------------------------------------------------------ */

/** Monarchies that reigned in early starts, and the year they fell in our history (History.js decides in this one). */
/**
 * Thrones that have since fallen, with the years each reigned: the Kaiser and the Tsar, the
 * Napoleons and the Orléans kings, the Ottoman sultans and the Qing emperors, the shahs of Persia
 * and Iran, the kings of Egypt, Greece, Afghanistan, Iraq and Libya, Ethiopia's emperors, Korea's,
 * Vietnam's and Burma's last dynasties, Mexico's Habsburg emperor and Nepal's kings.
 */
export const PERIOD_THRONE_YEARS = {
  DE: [[1800, 1918]], AT: [[1800, 1918]], RU: [[1800, 1917]], IT: [[1800, 1946]], RO: [[1866, 1947]], BR: [[1822, 1889]],
  FR: [[1804, 1848], [1852, 1870]], PT: [[1800, 1910]], TR: [[1800, 1922]], CN: [[1800, 1912]], IR: [[1800, 1979]], EG: [[1805, 1953]],
  GR: [[1832, 1924], [1935, 1973]], ET: [[1800, 1974]], AF: [[1823, 1973]], LY: [[1951, 1969]], IQ: [[1921, 1958]], KR: [[1800, 1910]],
  VN: [[1802, 1945]], MX: [[1864, 1867]], NP: [[1800, 2008]], YE: [[1918, 1962]], MM: [[1800, 1885]],
};
/** Thrones whose fall comes from a history event (a lost war, a revolution) rather than its date. */
export const EVENT_THRONES = ['DE', 'AT', 'RU', 'IT', 'RO', 'BR'];
/** When each throne finally fell (the end of its last reign). */
export const PERIOD_THRONES = Object.fromEntries(Object.entries(PERIOD_THRONE_YEARS).map(([cc, r]) => [cc, r.at(-1)[1]]));
export const periodThrone = (cc, year) => (PERIOD_THRONE_YEARS[cc] ?? []).some(([from, until]) => year >= from && year < until);
/** Today's monarchies that were republics for a time (Spain's First and Second Republics, and Franco). */
export const REPUBLIC_GAPS = { ES: [[1873, 1875], [1931, 1975]] };
export const republicGap = (cc, year) => (REPUBLIC_GAPS[cc] ?? []).some(([from, until]) => year >= from && year < until);

/* ------------------------------------------------------------------ */
/* Colonies                                                            */
/* ------------------------------------------------------------------ */

const RULER = { AR: 'Argentine', MA: 'Moroccan', FI: 'Finnish', NO: 'Norwegian', DK: 'Danish', RO: 'Romanian', HT: 'Haitian', BR: 'Brazilian', ID: 'Indonesian', AT: 'Austrian', ZA: 'South African', NZ: 'New Zealand', ET: 'Ethiopian', HU: 'Hungarian', CO: 'Colombian', ES: 'Spanish', SE: 'Swedish', CN: 'Chinese', GB: 'British', FR: 'French', PT: 'Portuguese', NL: 'Dutch', BE: 'Belgian', US: 'American', IT: 'Italian', JP: 'Japanese', RU: 'Russian', TR: 'Ottoman', AU: 'Australian', PK: 'Pakistani', MY: 'Malaysian', DE: 'German' };
/** Where an empire was ruled from, by year: St Petersburg until 1918, Constantinople until 1923, Kyoto before 1869… */
const CAPITAL_THEN = { RU: [[1712, 'Moscow'], [1918, 'St Petersburg']], TR: [[1923, 'Constantinople']], JP: [[1869, 'Kyoto']], CN: [[1928, 'Peking'], [1949, 'Nanking']], BR: [[1960, 'Rio de Janeiro']], AU: [[1927, 'Melbourne']], PK: [[1959, 'Karachi'], [1967, 'Rawalpindi']], IT: [[1865, 'Turin'], [1871, 'Florence']], NZ: [[1865, 'Auckland']], US: [[1800, 'Philadelphia']], DE: [[1871, 'Berlin']], TZ: [[1996, 'Dar es Salaam']], NG: [[1991, 'Lagos']] };
export const rulerCapital = (cc, y) => CAPITAL_THEN[cc]?.find(([until]) => y < until)?.[1] ?? RULER_CAPITAL[cc] ?? 'abroad';
export const RULER_CAPITAL = { AR: 'Buenos Aires', MA: 'Rabat', FI: 'Helsinki', NO: 'Oslo', SE: 'Stockholm', EG: 'Cairo', DK: 'Copenhagen', RO: 'Bucharest', HT: 'Port-au-Prince', BR: 'Brasília', ID: 'Jakarta', AT: 'Vienna', ZA: 'Pretoria', NZ: 'Wellington', ET: 'Addis Ababa', HU: 'Budapest', CO: 'Bogotá', ES: 'Madrid', CN: 'Beijing', GB: 'London', FR: 'Paris', PT: 'Lisbon', NL: 'The Hague', BE: 'Brussels', US: 'Washington', IT: 'Rome', JP: 'Tokyo', RU: 'Moscow', TR: 'Ankara', AU: 'Canberra', PK: 'Islamabad', MY: 'Kuala Lumpur', DE: 'Berlin' };
export const RULER_NAME = { AR: 'Argentina', MA: 'Morocco', FI: 'Finland', NO: 'Norway', EG: 'Egypt', DK: 'Denmark', RO: 'Romania', HT: 'Haiti', BR: 'the Empire of Brazil', ID: 'Indonesia', AT: 'Austria-Hungary', ZA: 'South Africa', NZ: 'New Zealand', ET: 'Ethiopia', HU: 'Hungary', CO: 'Colombia', ES: 'Spain', SE: 'Sweden', CN: 'the Qing Empire', TR: 'the Ottoman Empire', RU: 'Russia', GB: 'Britain', FR: 'France', PT: 'Portugal', NL: 'the Netherlands', BE: 'Belgium', US: 'the United States', IT: 'Italy', JP: 'Japan', AU: 'Australia', PK: 'Pakistan', MY: 'Malaysia', DE: 'Germany' };
const S = (ruler, name, until, o = {}) => ({ ruler, name, until, ...o });
/** Ottoman rule, to 1918 unless another power took the province sooner (Algiers 1830, Cyprus 1878, Tripoli 1912). */
const OTTOMAN = (name, until = 1918) => S('TR', name, until, { leader: 'the Ottoman governor', noMovement: true });

/**
 * Who ruled each territory, stage by stage. until: the year it ended in our history (or an
 * event id); war: independence came through a war; from: the stage starts later than the last.
 */
export const COLONIES = {
  // ---- The Americas, and Europe's own subject nations, in the 1800s ----
  MX: [S('ES', 'New Spain', 1821, { war: true, leader: 'the Viceroy' })], GT: [S('ES', 'the Captaincy General of Guatemala', 1821, { leader: 'the Captain General' })],
  CR: [S('ES', 'the Captaincy General of Guatemala (Costa Rica)', 1821)], CO: [S('ES', 'the Viceroyalty of New Granada', 1819, { war: true, leader: 'the Viceroy' })],
  VE: [S('ES', 'the Captaincy General of Venezuela', 1821, { war: true, leader: 'the Captain General' })], PA: [S('ES', 'New Granada (Panama)', 1821), S('CO', 'a department of Colombia', 1903, { noMovement: true, leader: 'the Governor' })],
  PE: [S('ES', 'the Viceroyalty of Peru', 1824, { war: true, leader: 'the Viceroy' })], AR: [S('ES', 'the Viceroyalty of the Río de la Plata', 1816, { war: true, leader: 'the Viceroy' })],
  CL: [S('ES', 'the Captaincy General of Chile', 1818, { war: true, leader: 'the Captain General' })], BR: [S('PT', 'the State of Brazil (Portuguese)', 1822, { leader: 'the Viceroy' })],
  HT: [S('FR', 'Saint-Domingue', 1804, { war: true, leader: 'the Governor' })],
  GR: [S('TR', 'Ottoman Greece', 1830, { war: true, leader: 'the Pasha' })], BE: [S('NL', 'the Southern Netherlands', 1830, { war: true, leader: 'the King of the Netherlands', noMovement: false })],
  NO: [S('SE', 'Norway, in union with Sweden', 1905, { leader: 'the King of Sweden' })], RO: [S('TR', 'the Danubian Principalities (under the Ottomans)', 1878, { war: true })],
  IN: [S('GB', 'Company rule in India (the East India Company)', 1858, { leader: 'the Governor-General', noMovement: true }), S('GB', 'British India', 1947, { leader: 'the Viceroy', partition: true })],
  PK: [S('GB', 'Company rule in India (the East India Company)', 1858, { leader: 'the Governor-General', noMovement: true }), S('GB', 'British India', 1947, { leader: 'the Viceroy', partition: true })],
  BD: [S('GB', 'British India (Bengal)', 1947, { leader: 'the Viceroy', partition: true }), S('PK', 'East Pakistan', 1971, { war: true, leader: 'the Governor of East Pakistan' })],
  LK: [S('GB', 'British Ceylon', 1948)], MM: [S('GB', 'British Burma', 1948, { from: 1885 })], MY: [S('GB', 'British Malaya', 1957, { war: true, from: 1874 })],
  SG: [S('GB', 'the Straits Settlements', 1963, { from: 1819 }), S('MY', 'a state of Malaysia', 1965, { leader: 'the Prime Minister of Malaysia', noMovement: true })],
  KE: [S('GB', 'Kenya Colony', 1963, { war: true, from: 1895 })], NG: [S('GB', 'Colonial Nigeria', 1960, { from: 1900 })], GH: [S('GB', 'the Gold Coast', 1957, { from: 1874 })],
  GM: [S('GB', 'the Gambia Colony', 1965)], SD: [S('GB', 'the Anglo-Egyptian Sudan', 1956, { leader: 'the Governor-General', from: 1899, rulers: ['GB', 'EG'], nominal: true })],
  MW: [S('GB', 'Nyasaland', 1964, { from: 1891 })], SO: [S('IT', 'Italian Somaliland', 1960, { from: 1889 })], JM: [S('GB', 'the Colony of Jamaica', 1962)],
  BS: [S('GB', 'the Bahamas', 1973)], CY: [OTTOMAN('Ottoman Cyprus', 1878), S('GB', 'British Cyprus', 1960, { war: true, from: 1878 })], MT: [S('GB', 'the Crown Colony of Malta', 1964)],
  IE: [S('GB', 'Ireland, ruled from Westminster', 1922, { war: true, leader: 'the Lord Lieutenant' })],
  IL: [OTTOMAN('Ottoman Palestine'), S('GB', 'Mandatory Palestine', 1948, { war: true, leader: 'the High Commissioner' })],
  PS: [OTTOMAN('Ottoman Palestine'), S('GB', 'Mandatory Palestine', 1948, { leader: 'the High Commissioner' })],
  JO: [OTTOMAN('Ottoman Syria'), S('GB', 'the Emirate of Transjordan (a British mandate)', 1946, { leader: 'the British Resident' })],
  IQ: [OTTOMAN('Ottoman Mesopotamia'), S('GB', 'Mandatory Iraq', 1932, { leader: 'the High Commissioner' })],
  SY: [OTTOMAN('Ottoman Syria'), S('FR', 'the French Mandate of Syria', 1946, { leader: 'the High Commissioner' })],
  LB: [OTTOMAN('Ottoman Syria'), S('FR', 'Greater Lebanon (a French mandate)', 1943, { leader: 'the High Commissioner' })],
  EG: [S('TR', 'the Khedivate of Egypt (under the Ottomans)', 1882, { noMovement: true, leader: 'the Khedive' }), S('GB', 'the British protectorate of Egypt', 1922, { leader: 'the British High Commissioner' })],
  KW: [S('GB', 'Kuwait, a British protectorate', 1961, { leader: 'the Political Agent', noMovement: true, from: 1899 })],
  BH: [S('GB', 'Bahrain, a British protectorate', 1971, { leader: 'the Political Agent', noMovement: true, from: 1861 })],
  QA: [S('GB', 'Qatar, a British protectorate', 1971, { leader: 'the Political Agent', noMovement: true, from: 1916 })],
  AE: [S('GB', 'the Trucial States', 1971, { leader: 'the Political Agent', noMovement: true, from: 1820 })],
  BN: [S('GB', 'the British protectorate of Brunei', 1984, { leader: 'the High Commissioner', noMovement: true, from: 1888 })],
  SB: [S('GB', 'the British Solomon Islands', 1978, { from: 1893 })], VU: [S('GB', 'the New Hebrides (an Anglo-French condominium)', 1980, { leader: 'the British and French Resident Commissioners', from: 1906, rulers: ['GB', 'FR'] })],
  TO: [S('GB', 'Tonga, a British protected state', 1970, { leader: 'the British Agent', noMovement: true, from: 1900 })],
  PG: [S('AU', 'the Territory of Papua and New Guinea', 1975, { leader: 'the Administrator', from: 1906 })],
  MH: [S('DE', 'German New Guinea (the Marshall Islands)', 1914, { noMovement: true, from: 1885 }), S('JP', 'the South Seas Mandate', 1945, { noMovement: true , endsWith: 'ww2' }), S('US', 'the Trust Territory of the Pacific Islands', 1986, { leader: 'the High Commissioner' })],
  DZ: [OTTOMAN('the Regency of Algiers', 1830), S('FR', 'French Algeria', 1962, { war: true, leader: 'the Governor-General', from: 1830 })], MA: [S('FR', 'the French protectorate of Morocco', 1956, { leader: 'the Resident-General', from: 1912 })],
  SN: [S('FR', 'French West Africa (Senegal)', 1960)], CI: [S('FR', 'French West Africa (Ivory Coast)', 1960, { from: 1893 })], ML: [S('FR', 'French Sudan', 1960, { from: 1892 })],
  NE: [S('FR', 'French West Africa (Niger)', 1960, { from: 1900 })], TD: [S('FR', 'French Equatorial Africa (Chad)', 1960, { from: 1900 })], CF: [S('FR', 'Ubangi-Shari', 1960, { from: 1903 })],
  DJ: [S('FR', 'French Somaliland', 1977, { from: 1884 })], VN: [S('FR', 'French Indochina', 1954, { war: true, from: 1883 })], KH: [S('FR', 'French Indochina (Cambodia)', 1953, { from: 1863 })],
  MZ: [S('PT', 'Portuguese Mozambique', 1975, { war: true })], GW: [S('PT', 'Portuguese Guinea', 1974, { war: true })],
  ID: [S('NL', 'the Dutch East Indies', 1949, { war: true })], CD: [S('BE', 'the Congo Free State, King Leopold\'s private colony', 1908, { from: 1885, leader: 'King Leopold\'s agents', noMovement: true }), S('BE', 'the Belgian Congo', 1960)],
  PH: [S('ES', 'the Spanish East Indies', 1898, { war: true, leader: 'the Governor-General' }), S('US', 'the Philippine Islands, an American territory', 1935, { fixed: true, leader: 'the American Governor-General', arrive: 'Spain has ceded the islands to the United States for twenty million dollars. Aguinaldo\'s republic fights the Americans until 1902; the Insular Government rules from Manila.' }),
    S('US', 'the Commonwealth of the Philippines, self-governing under the United States', 1942, { fixed: true, noMovement: true, leader: 'the President of the Commonwealth', arrive: '15 November 1935: the Commonwealth is inaugurated, with President Quezon at its head and independence promised for 1946 (the Tydings–McDuffie Act).' }),
    S('JP', 'the Japanese-occupied Philippines', 1945, { fixed: true, noMovement: true, occupation: true, leader: 'the Japanese Military Administration', arrive: 'Manila fell to the Japanese in January 1942; Bataan in April, and the death march; Corregidor in May. The Commonwealth government is in exile in Washington, and the guerrillas are in the hills.' }),
    S('US', 'the restored Commonwealth of the Philippines', 1946, { fixed: true, noMovement: true, leader: 'the President of the Commonwealth', arrive: 'MacArthur has returned at Leyte, and Manila has been retaken, ruined, in a month of fighting. The Commonwealth is restored until independence.' })], LY: [OTTOMAN('Ottoman Tripolitania', 1912), S('IT', 'Italian Libya', 1951, { from: 1911 })],
  KR: [S('JP', 'Korea under Japanese rule', 1945, { leader: 'the Governor-General', from: 1910 , endsWith: 'ww2' })], KP: [S('JP', 'Korea under Japanese rule', 1945, { leader: 'the Governor-General', from: 1910 , endsWith: 'ww2' })],
  TW: [S('CN', 'Taiwan prefecture of the Qing Empire', 1895, { noMovement: true, leader: 'the Qing governor' }), S('JP', 'Taiwan under Japanese rule', 1945, { leader: 'the Governor-General' , endsWith: 'ww2' })],
  FI: [S('SE', 'the eastern half of the Swedish realm', 1809, { noMovement: true }), S('RU', 'the Grand Duchy of Finland, under the Tsar', 1917, { leader: 'the Governor-General' })], PL: [S('RU', 'Russian Poland', 1918)],
  UA: [S('RU', 'the Russian Empire (Ukraine)', 1918, { land: 'Ukraine', movementFrom: 1900 }), S('RU', 'Soviet Ukraine', 'sovietCollapse', { from: 1922, land: 'Ukraine' })],
  EE: [S('RU', 'the Russian Empire (Estonia)', 1918), S('RU', 'a Soviet republic (Estonia)', 'sovietCollapse', { from: 1940 })],
  LV: [S('RU', 'the Russian Empire (Latvia)', 1918), S('RU', 'a Soviet republic (Latvia)', 'sovietCollapse', { from: 1940 })],
  LT: [S('RU', 'the Russian Empire (Lithuania)', 1918), S('RU', 'a Soviet republic (Lithuania)', 'sovietCollapse', { from: 1940 })],
};
// Country packs bring their own foreign rule (packs/Sketch.js `ruled`).
for (const p of PACKS) if (p.history?.ruled?.length && !COLONIES[p.id]) COLONIES[p.id] = p.history.ruled.map(([ruler, name, until, o]) => (ruler === 'TR' && until === 1918 && !o ? OTTOMAN(name) : S(ruler, name, until, o ?? {})));
// Mandates the names don't say: South West Africa (a C-class mandate), New Guinea (Australia's, from 1920).
if (COLONIES.NA?.[1]) COLONIES.NA[1].mandate = true;
if (COLONIES.PG?.[0]) COLONIES.PG[0].mandate = true;
const PACK_NAMES = Object.fromEntries(PACKS.filter((p) => p.history?.names).map((p) => [p.id, p.history.names]));
export const rulerAdj = (cc) => RULER[cc] ?? cc;
export const rulerName = (cc) => RULER_NAME[cc] ?? cc;

/** The stage of foreign rule a territory is in now, or null when it governs itself. */
export function colonyStage(state, cc) {
  const stages = COLONIES[cc];
  const rec = state.era?.colonies?.[cc];
  if (!stages || !state.era) return null;
  const y = yearNow(state);
  for (let i = 0; i < stages.length; i++) {
    if ((rec?.done ?? []).includes(i)) continue;
    const st = stages[i];
    if (st.from && y < st.from) return null;
    // The next ruler has already arrived (France in Algiers from 1830, Britain in Cyprus from 1878).
    if (stages[i + 1]?.from && y >= stages[i + 1].from && !(rec?.done ?? []).includes(i + 1)) continue;
    // A condominium has two rulers; you live under the one whose side you're on (Condominium.js).
    const ruler = st.rulers ? condominiumSide(state, cc, st) : st.ruler;
    // A League mandate that lived past 1946 became a UN trust territory.
    const name = y >= 1946 && st.ruler !== 'ZA' ? st.name.replace(/\(a mandate\)/, '(a UN trust territory)').replace(/\(a (\w+(?: \w+)?) mandate\)/, '(a $1 trust territory)') : st.name;
    return { ...st, name, ruler, index: i, armyOf: st.armyOf ?? (LAND_EMPIRES.includes(ruler) ? ruler : null) };
  }
  return null;
}
export const colonyHere = (state) => colonyStage(state, state.character.countryId ?? 'US');
/**
 * Whose side of a condominium a life is on: the New Hebrides' British or French administration
 * (schools, courts, police, hospitals, honours: the islanders themselves were neither's subjects).
 * A nominal condominium (the Anglo-Egyptian Sudan) is its first ruler's in practice.
 */
export function condominiumSide(state, cc, st) {
  if (st.nominal) return st.rulers[0];
  const here = (state.character?.countryId ?? 'US') === cc;
  const side = here ? state.condominium?.[cc] ?? state.character?.posting?.home?.countryId : null;
  return st.rulers.includes(side) ? side : st.rulers[0];
}
/**
 * Territories under another state's sovereignty that govern themselves: Hong Kong and Macau after
 * their handovers ("one country, two systems"). Their own laws, courts, police, money and civil
 * service; no army, no diplomats and no head of state of their own. And the others like them:
 * Puerto Rico, Greenland and the Faroes; Britain's self-governing overseas territories; the Crown
 * dependencies. honours: 'own' (the default), 'sovereign' (the sovereign's), 'both'.
 * forces: 'none' (the default: a garrison that doesn't recruit locally), 'own' (a local regiment),
 * 'sovereign' (its people serve in the sovereign's forces).
 */
const SELF_GOVERNING = (of, from, name, head, handover, o = {}) => ({ of, from, name, short: o.short ?? name.replace(/^the /, ''), head, handover, honours: 'sovereign', forces: 'sovereign', ...o });
export const AUTONOMOUS = {
  PR: SELF_GOVERNING('US', 1952, 'the Commonwealth of Puerto Rico (Estado Libre Asociado)', 'the Governor', 'On 25 July 1952 the Commonwealth was proclaimed: Puerto Rico has written its own constitution and elects its own governor, under the American flag. Puerto Ricans are US citizens, and are drafted like any others, but they cannot vote for the President.', { short: 'Puerto Rico', news: 'Puerto Rico becomes a Commonwealth' }),
  GL: SELF_GOVERNING('DK', 1979, 'Greenland, self-governing within the Danish Realm', 'the Premier', 'Home rule: on 1 May 1979 Greenland got its own parliament and government. It leaves the European Community in 1985; self-rule follows in 2009.', { short: 'Greenland', honours: 'both', news: 'Greenland gets home rule' }),
  FO: SELF_GOVERNING('DK', 1948, 'the Faroe Islands, self-governing within the Danish Realm', 'the Løgmaður', 'Home rule, 1 April 1948: the Løgting governs everything but defence, foreign affairs and the courts, and the Faroese flag flies.', { short: 'the Faroes', news: 'The Faroe Islands get home rule' }),
  GI: SELF_GOVERNING('GB', 1969, 'Gibraltar, a self-governing British territory', 'the Chief Minister', 'The 1969 constitution: Gibraltar governs itself, and Britain promises never to hand it to Spain against its people\'s will. Franco has closed the frontier in answer; it stays shut until 1985.', { short: 'Gibraltar', forces: 'own', news: 'Gibraltar governs itself' }),
  BM: SELF_GOVERNING('GB', 1968, 'Bermuda, a self-governing British territory', 'the Premier', 'The 1968 constitution: Bermuda governs itself, a British territory with its own parliament, the oldest in the Commonwealth outside Britain.', { short: 'Bermuda', forces: 'own', news: 'Bermuda governs itself' }),
  KY: SELF_GOVERNING('GB', 1972, 'the Cayman Islands, a self-governing British territory', 'the Premier', 'The 1972 constitution: the Cayman Islands govern themselves, a British territory and, before long, one of the world\'s great offshore banking centres.', { short: 'the Caymans', forces: 'own', news: 'The Cayman Islands govern themselves' }),
  JE: SELF_GOVERNING('GB', 1800, 'the Bailiwick of Jersey, a Crown dependency', 'the Chief Minister (the Bailiff presides)', 'Liberation Day, 9 May 1945: HMS Bulldog in the harbour, the Germans surrender, and the island\'s own government is back.', { short: 'Jersey' }),
  GG: SELF_GOVERNING('GB', 1800, 'the Bailiwick of Guernsey, a Crown dependency', 'the President of Policy & Resources (the Bailiff presides)', 'Liberation Day, 9 May 1945: the Germans surrender at St Peter Port, and the island\'s own government is back.', { short: 'Guernsey' }),
  IM: SELF_GOVERNING('GB', 1800, 'the Isle of Man, a Crown dependency', 'the Chief Minister', 'The Isle of Man governs itself under the Crown, through Tynwald.', { short: 'the Isle of Man' }),
  // The rest of the world's territories (packs/sketches/Overseas.js).
  AI: SELF_GOVERNING('GB', 1980, 'Anguilla, a self-governing British territory', 'the Chief Minister (the Premier from 2019)', 'Anguilla is formally separated from St Kitts and Nevis: a British dependency of its own, with its own constitution and Chief Minister.', { short: 'Anguilla', news: 'Anguilla becomes a separate British dependency' }),
  VG: SELF_GOVERNING('GB', 1967, 'the British Virgin Islands, a self-governing British territory', 'the Chief Minister (the Premier from 2007)', 'The 1967 constitution: ministerial government for the Virgin Islands, under a Governor from London.', { short: 'the BVI', news: 'The British Virgin Islands govern themselves' }),
  TC: SELF_GOVERNING('GB', 1976, 'the Turks and Caicos Islands, a self-governing British territory', 'the Chief Minister (the Premier from 2006)', 'The 1976 constitution: an elected government for the Turks and Caicos.', { short: 'the Turks and Caicos', news: 'The Turks and Caicos govern themselves' }),
  MS: SELF_GOVERNING('GB', 1960, 'Montserrat, a self-governing British territory', 'the Chief Minister (the Premier from 2011)', 'The 1960 constitution: Montserrat has its own ministers, and stays British when its neighbours go.', { short: 'Montserrat', forces: 'own', news: 'Montserrat governs itself' }),
  FK: SELF_GOVERNING('GB', 1985, 'the Falkland Islands, a self-governing British territory', 'the Chief Executive (the Governor presides)', 'The 1985 constitution, written after the war: the islanders\' right to self-determination, and their own Legislative Council.', { short: 'the Falklands', forces: 'own', news: 'The Falklands get a new constitution' }),
  SH: SELF_GOVERNING('GB', 1967, 'St Helena, a British territory', 'the Chief Councillor (the Chief Minister from 2021)', 'An elected Legislative Council for St Helena, under the Governor.', { short: 'St Helena', news: 'St Helena elects its own council' }),
  GU: SELF_GOVERNING('US', 1950, 'Guam, an unincorporated US territory', 'the Governor', 'The Organic Act of 1950: the Navy hands Guam to a civilian government, and Guamanians are American citizens.', { short: 'Guam', news: 'Guamanians become US citizens' }),
  VI: SELF_GOVERNING('US', 1970, 'the US Virgin Islands, an unincorporated US territory', 'the Governor', 'The islanders elect their own Governor for the first time.', { short: 'the Virgin Islands', news: 'The Virgin Islands elect a governor' }),
  AS: SELF_GOVERNING('US', 1977, 'American Samoa, an unincorporated US territory', 'the Governor', 'American Samoans elect their own Governor for the first time. They are US nationals, not citizens: they can join the US Army, but not vote for its Commander-in-Chief.', { short: 'American Samoa', news: 'American Samoa elects a governor' }),
  MP: SELF_GOVERNING('US', 1978, 'the Commonwealth of the Northern Mariana Islands', 'the Governor', 'The islands have chosen to join the United States as a Commonwealth, like Puerto Rico; US citizenship follows in 1986.', { short: 'the Northern Marianas', news: 'The Northern Marianas become a US Commonwealth' }),
  GF: SELF_GOVERNING('FR', 1946, 'French Guiana, an overseas department of France', 'the Prefect (and the President of the Assembly)', 'The law of 19 March 1946 makes French Guiana a department of France, like the Gironde or the Somme. The bagne closes in 1953.', { short: 'French Guiana', news: 'French Guiana becomes a French department' }),
  GP: SELF_GOVERNING('FR', 1946, 'Guadeloupe, an overseas department of France', 'the Prefect (and the President of the Regional Council)', 'The law of 19 March 1946 makes Guadeloupe a department of France: French law, French schools, French pay scales, in time.', { short: 'Guadeloupe', news: 'Guadeloupe becomes a French department' }),
  MQ: SELF_GOVERNING('FR', 1946, 'Martinique, an overseas department of France', 'the Prefect (and the President of the Assembly)', 'The law of 19 March 1946, carried by Aimé Césaire: Martinique is a department of France now.', { short: 'Martinique', news: 'Martinique becomes a French department' }),
  RE: SELF_GOVERNING('FR', 1946, 'Réunion, an overseas department of France', 'the Prefect (and the President of the Regional Council)', 'The law of 19 March 1946 makes Réunion a department of France.', { short: 'Réunion', news: 'Réunion becomes a French department' }),
  YT: SELF_GOVERNING('FR', 1976, 'Mayotte, a French overseas collectivity (a department from 2011)', 'the Prefect (and the President of the Departmental Council)', 'The Comoros have declared independence; Mayotte, voting on its own, chose to stay French.', { short: 'Mayotte', news: 'Mayotte stays French' }),
  NC: SELF_GOVERNING('FR', 1988, 'New Caledonia, under the Matignon and Nouméa Accords', 'the President of the Government', 'The Matignon Accords, June 1988: Jean-Marie Tjibaou and Jacques Lafleur shake hands in Paris. Three provinces, a decade of peace, and a promise of a vote on independence.', { short: 'New Caledonia', news: 'The Matignon Accords bring peace to New Caledonia' }),
  PF: SELF_GOVERNING('FR', 1984, 'French Polynesia, an autonomous French territory', 'the President of French Polynesia', 'The 1984 statute of autonomy: French Polynesia has its own government and president, under the French Republic.', { short: 'French Polynesia', news: 'French Polynesia wins autonomy' }),
  AW: SELF_GOVERNING('NL', 1954, 'Aruba, in the Kingdom of the Netherlands', 'the Prime Minister (of the Netherlands Antilles until 1986)', 'The Charter for the Kingdom, 1954: the Netherlands Antilles govern themselves as a partner in the Kingdom.', { short: 'Aruba', news: 'The Netherlands Antilles govern themselves' }),
  CW: SELF_GOVERNING('NL', 1954, 'Curaçao, in the Kingdom of the Netherlands', 'the Prime Minister (of the Netherlands Antilles until 2010)', 'The Charter for the Kingdom, 1954: the Netherlands Antilles govern themselves from Willemstad, a partner in the Kingdom.', { short: 'Curaçao', news: 'The Netherlands Antilles govern themselves' }),
  SX: SELF_GOVERNING('NL', 1954, 'Sint Maarten, in the Kingdom of the Netherlands', 'the Prime Minister (of the Netherlands Antilles until 2010)', 'The Charter for the Kingdom, 1954: the Netherlands Antilles govern themselves, a partner in the Kingdom.', { short: 'Sint Maarten', news: 'The Netherlands Antilles govern themselves' }),
  CK: SELF_GOVERNING('NZ', 1965, 'the Cook Islands, self-governing in free association with New Zealand', 'the Premier (the Prime Minister from 1981)', 'Self-government, 4 August 1965: the Cook Islands run their own affairs in free association with New Zealand. Cook Islanders keep their New Zealand passports.', { short: 'the Cook Islands', news: 'The Cook Islands govern themselves' }),
  PN: SELF_GOVERNING('GB', 1970, 'the Pitcairn Islands, a British Overseas Territory', 'the Mayor', 'Pitcairn has its own Governor now (the British High Commissioner in New Zealand) and runs its own affairs through the Island Council.', { short: 'Pitcairn', forces: 'none', garrison: 'Britain', news: 'Pitcairn gets its own Governor' }),
  NU: SELF_GOVERNING('NZ', 1974, 'Niue, self-governing in free association with New Zealand', 'the Premier', 'Self-government, 19 October 1974: Niue runs its own affairs in free association with New Zealand. Niueans keep their New Zealand citizenship; most of them already live in Auckland.', { short: 'Niue', news: 'Niue governs itself' }),
  TK: SELF_GOVERNING('NZ', 1994, 'Tokelau, a self-administering New Zealand territory', 'the Ulu-o-Tokelau', 'The General Fono takes over the powers of the Administrator: Tokelau runs itself, a territory of New Zealand.', { short: 'Tokelau', news: 'Tokelau runs its own affairs' }),
  NF: SELF_GOVERNING('AU', 1979, 'Norfolk Island, self-governing under Australia (until 2015)', 'the Chief Minister', 'The Norfolk Island Act, 1979: a Legislative Assembly and Chief Minister of the island\'s own.', { short: 'Norfolk Island', news: 'Norfolk Island governs itself' }),
  CX: SELF_GOVERNING('AU', 1958, 'Christmas Island, an Australian territory', 'the Administrator', 'Christmas Island is an Australian territory now.', { short: 'Christmas Island', news: 'Christmas Island passes to Australia' }),
  CC: SELF_GOVERNING('AU', 1984, 'the Cocos (Keeling) Islands, part of Australia', 'the Shire President', 'The Act of Self-Determination, 1984: the Cocos Malays voted, under UN observers, to integrate with Australia. Australian citizens, and the Clunies-Ross estate bought out.', { short: 'the Cocos Islands', news: 'The Cocos Islanders vote to join Australia' }),
  WF: SELF_GOVERNING('FR', 1961, 'Wallis and Futuna, a French overseas territory', 'the Administrator Superior (beside the three kings)', 'The islanders voted in 1959 to become a French overseas territory: French law, and the kings of Uvea, Alo and Sigave keep their thrones.', { short: 'Wallis and Futuna', news: 'Wallis and Futuna become a French territory' }),
  PM: SELF_GOVERNING('FR', 1946, 'St Pierre and Miquelon, a French overseas territory (a collectivity from 1985)', 'the Prefect', 'The colony becomes a French overseas territory, with a council of its own.', { short: 'St Pierre and Miquelon', news: 'St Pierre and Miquelon become a French territory' }),
  BL: SELF_GOVERNING('FR', 2007, 'St Barthélemy, a French overseas collectivity', 'the President of the Territorial Council', 'St Barthélemy leaves Guadeloupe: a collectivity of its own, with its own tax law (no income tax).', { short: 'St Barts', news: 'St Barthélemy becomes a collectivity' }),
  MF: SELF_GOVERNING('FR', 2007, 'St Martin, a French overseas collectivity', 'the President of the Territorial Council', 'St Martin leaves Guadeloupe: a collectivity of its own.', { short: 'St Martin', news: 'St Martin becomes a collectivity' }),
  BQ: SELF_GOVERNING('NL', 1954, 'Bonaire, Sint Eustatius and Saba, in the Kingdom of the Netherlands', 'the Lieutenant Governor', 'The Charter for the Kingdom, 1954: the Netherlands Antilles govern themselves from Willemstad.', { short: 'the BES islands', news: 'The Netherlands Antilles govern themselves' }),
  AX: SELF_GOVERNING('FI', 1921, 'Åland, autonomous and demilitarised within Finland', 'the Premier (Lantråd)', 'The League of Nations has decided: Åland stays Finnish, but autonomous, Swedish-speaking and demilitarised. Its young men will never be called up.', { short: 'Åland', honours: 'sovereign', forces: 'none', garrison: 'nobody (the islands are demilitarised)', news: 'The League gives Åland to Finland, with autonomy' }),
  SJ: SELF_GOVERNING('NO', 1925, 'Svalbard, Norwegian under the Svalbard Treaty', 'the Governor (Sysselmesteren)', 'The Svalbard Treaty is in force: the islands are Norway\'s, but every signatory may mine and live here, and no warships or fortresses are allowed.', { short: 'Svalbard', forces: 'none', garrison: 'nobody (the Treaty forbids it)', news: 'Svalbard becomes Norwegian' }),
  HK: { of: 'CN', from: 1997, name: 'the Hong Kong Special Administrative Region of China', short: 'the Hong Kong SAR', head: 'the Chief Executive', garrison: 'the PLA Hong Kong Garrison',
    handover: 'At midnight on 30 June 1997, in the rain, the Union Flag came down over Hong Kong and the flags of China and the new Special Administrative Region went up. The last Governor sailed away on the royal yacht. "One country, two systems", for fifty years.' },
  MO: { of: 'CN', from: 1999, name: 'the Macao Special Administrative Region of China', short: 'the Macao SAR', head: 'the Chief Executive', garrison: 'the PLA Macao Garrison',
    handover: 'At midnight on 19 December 1999 the Portuguese flag came down over Macau, after four hundred and forty-two years, and the flag of China went up: the last European colony in Asia handed back.' },
};
/** The autonomy a territory has this year (null while it is still a colony, or before its handover). */
export function autonomyOf(state, cc) {
  const a = AUTONOMOUS[cc];
  if (!a) return null;
  // A referendum in this world made it independent (politics/Referendums.js).
  if (state?.world?.independent?.[cc]) return null;
  if (state?.era && (colonyStage(state, cc) || yearNow(state) < a.from)) return null;
  // Congress admitted it: a state of the Union, not a territory (politics/Referendums.js statehood).
  const st = state?.world?.statehood?.[cc];
  if (st != null && yearNow(state) >= st) return { ...a, name: `the State of ${a.short ?? cc}`, head: 'the Governor', statehood: st, news: `${a.short ?? cc} becomes a state`,
    handover: `${a.short ?? cc} is a state of the Union now: two senators, its seats in the House, and a vote for the President.` };
  return a;
}
export const autonomyHere = (state) => autonomyOf(state, state.character?.countryId ?? 'US');
/**
 * Empires that ruled their lands as provinces of one state: their subjects served in the empire's
 * army (a Bessarabian in the Russian army, a Bosnian in the Ottoman), not a colonial force of their own.
 */
export const LAND_EMPIRES = ['RU', 'AT', 'TR', 'HU', 'DE', 'RO', 'RS', 'CN', 'ET'];
/** The land's own name inside its ruler's (Bessarabia, in "the Russian Empire (Bessarabia)"). */
export const landName = (st, fallback) => st?.land ?? st?.name?.match(/\(([^)]+)\)/)?.[1] ?? fallback;
/** Whose pattern a colonial uniform follows: the ruler of your colony, or your own country posted out. */
export const insigniaCountry = (state, profession) => (profession?.colonial ? colonyHere(state)?.ruler ?? state.character.countryId ?? 'US' : state.character.countryId ?? 'US');
/** The territories a country rules in the year being played. */
const HOME_REALMS = ['IE', 'NO', 'FI', 'PL', 'EE', 'LV', 'LT', 'UA', 'BY', 'CZ', 'SK', 'HU', 'HR', 'SI', 'BA', 'RS', 'ME', 'MK', 'AL', 'XK', 'GR', 'BG', 'RO', 'MD', 'IS', 'BE', 'NL', 'LU', 'PT', 'ES', 'IT', 'AT', 'DE', 'FR', 'CH', 'DK', 'SE'];
/**
 * The empires that ran overseas colonial services (district officers, governors, a colonial
 * office). Russia, the Soviet Union, the Ottomans, Austria, Sweden and China ruled their
 * subject lands as provinces of the state itself: no colonial service, no handover at midnight.
 */
export const OVERSEAS_EMPIRES = ['GB', 'FR', 'NL', 'PT', 'ES', 'BE', 'DE', 'IT', 'JP', 'US', 'DK'];
/** Is this stage of foreign rule a colony with a colonial administration (not an annexed province or a Soviet republic)? */
export const isColonialRule = (cc, st) => Boolean(st) && st.ruler !== cc && OVERSEAS_EMPIRES.includes(st.ruler) && !HOME_REALMS.includes(cc);
/** The colonial administration you live under, or null (also null in a Soviet republic or an Ottoman province). */
export const colonialHere = (state) => { const cc = state.character.countryId ?? 'US'; const st = colonyStage(state, cc); return isColonialRule(cc, st) ? st : null; };
/** The overseas territories a country rules in the year being played (not Europe's own subject nations: Ireland, Poland, Finland...). */
export const empireColonies = (state, cc) => (state?.era && OVERSEAS_EMPIRES.includes(cc) ? Object.keys(COLONIES).filter((id) => id !== cc && !HOME_REALMS.includes(id) && (colonyStage(state, id)?.ruler === cc || COLONIES[id]?.some((s) => s.rulers?.includes(cc) && !s.nominal && colonyStage(state, id)?.name === s.name))) : []);
/** Colonial work is open: you live in a colony, or your country still rules one. */
const COLONIAL_OPEN = new WeakMap();
export const colonialWorkOpen = (state) => {
  const home = state.character.posting?.home?.countryId ?? state.character.countryId ?? 'US';
  // Asked once per profession on every job list: the answer changes only with the year, where you are, and a colony going free.
  const freed = state.era?.colonies ? Object.values(state.era.colonies).reduce((n, r) => n + (r?.done?.length ?? 0), 0) : 0;
  const key = `${yearNow(state)}|${state.character.countryId}|${home}|${freed}`;
  const hit = COLONIAL_OPEN.get(state);
  if (hit?.key === key) return hit.value;
  // An empire's colonial service outlived few of its colonies: France's corps of colonial administrators
  // closed in 1959 (the overseas territories since are run by prefects), Italy's with Somalia, Belgium's with
  // the Congo, the Netherlands' with New Guinea; Britain's Overseas Civil Service ran down to Hong Kong.
  const SERVICE_UNTIL = { FR: 1960, IT: 1960, BE: 1962, NL: 1962, JP: 1945, DE: 1919, PT: 1975, ES: 1976, GB: 1997 };
  const value = Boolean(colonialHere(state)) || (empireColonies(state, home).length > 0 && !(yearNow(state) >= (SERVICE_UNTIL[home] ?? 9999)));
  COLONIAL_OPEN.set(state, { key, value });
  return value;
};

/** The planned end year of a stage (event-ended stages: when that event happened, else never). */
export const stageEnd = (state, st) => (typeof st.until === 'number' ? st.until : state.era?.events?.[st.until]?.year ?? Infinity);

/* ------------------------------------------------------------------ */
/* Governments by year, where no period above decides                  */
/* ------------------------------------------------------------------ */

const KING = (name, leader = 'the King', o = {}) => G({ kind: 'monarchy', name, elections: 'controlled', press: 'state', surveillance: 0.06, leader, ...o });
const JUNTA = (name, leader = 'the junta', o = {}) => G({ kind: 'junta', name, elections: 'none', press: 'state', surveillance: 0.2, ratings: false, leader, ...o });
const ONE = (name, leader = 'the President', o = {}) => G({ kind: 'oneParty', name, elections: 'sham', press: 'state', surveillance: 0.15, ratings: false, leader, ...o });
const AUTH = (name, leader = 'the President', o = {}) => G({ kind: 'authoritarian', name, elections: 'controlled', press: 'state', surveillance: 0.12, leader, ...o });
const WAR = (name, leader = 'whoever holds the capital', o = {}) => G({ kind: 'fragile', name, elections: 'none', press: 'state', surveillance: 0.05, ratings: false, banking: 'domestic', leader, ...o });
const DEMO = (name, leader = 'the President', o = {}) => G({ kind: 'democracy', name, leader, ...o });
const OLIGARCHY = (name, leader = 'the President', o = {}) => G({ kind: 'hybrid', name, elections: 'controlled', press: 'free', surveillance: 0.04, leader, ...o });
const TOTAL = (name, leader, o = {}) => G({ kind: 'totalitarian', name, elections: 'sham', press: 'state', exit: 'closed', business: 'state', religion: 'restricted', surveillance: 0.35, banking: 'state', jobs: 'assigned', ratings: false, leader, ...o });
const PRECOLONIAL = (name, leader = 'the ruler') => MONARCH(name, leader, { women: 'restricted', banking: 'domestic' });
const OTTOMAN_RULE = (name) => G({ kind: 'colony', name: `${name}, ruled from Constantinople`, elections: 'none', press: 'state', leader: 'the Ottoman governor', colony: 'TR' });

/**
 * Each country's governments, oldest first, as [until, regime]: the first whose `until` is after the
 * year applies; after the last, today's government (Regimes.js). Colonial rule (COLONIES) and the
 * history-driven periods above take precedence.
 */
const TIMELINES = {
  // Self-governing territories, from the day they governed themselves.
  PR: [[9999, DEMO('the Commonwealth of Puerto Rico, a US territory', 'the Governor')]],
  // States that exist only if this world makes them (packs/sketches/Latent.js).
  XS: [[9999, DEMO('the Republic of Scotland', 'the First Minister')]], XW: [[9999, DEMO('Wales (Cymru), an independent country', 'the First Minister')]],
  XQ: [[9999, DEMO('the sovereign State of Quebec', 'the Prime Minister of Quebec')]], XC: [[9999, DEMO('the Catalan Republic', 'the President of the Generalitat')]],
  XF: [[9999, DEMO('the Republic of Flanders', 'the Prime Minister')]], XD: [[9999, OLIGARCHY('the Republic of Kurdistan', 'the President of Kurdistan')]],
  XR: [[9999, OLIGARCHY('Republika Srpska, an independent state', 'the President of the Republic')]],

  PN: [[1838, PRECOLONIAL('Pitcairn Island, the Bounty mutineers\' settlement', 'John Adams, the last mutineer')], [9999, DEMO('the Pitcairn Islands, a British Overseas Territory', 'the Mayor')]],
  NU: [[1900, PRECOLONIAL('Niue, under its own patu-iki (king)', 'the patu-iki')], [9999, DEMO('Niue, in free association with New Zealand', 'the Premier')]],
  TK: [[1889, PRECOLONIAL('the Tokelau atolls, under their elders', 'the councils of elders (taupulega)')], [9999, DEMO('Tokelau, a New Zealand territory', 'the Ulu-o-Tokelau')]],
  NF: [[2015, DEMO('Norfolk Island, self-governing under Australia', 'the Chief Minister')], [9999, OLIGARCHY('Norfolk Island, run directly from Canberra (its self-government abolished)', 'the Administrator')]],
  CX: [[9999, DEMO('Christmas Island, an Australian territory', 'the Administrator')]],
  CC: [[1827, PRECOLONIAL('the Cocos (Keeling) Islands, uninhabited', 'nobody')], [9999, DEMO('the Cocos (Keeling) Islands, part of Australia', 'the Shire President')]],
  WF: [[1887, PRECOLONIAL('the kingdoms of Uvea, Alo and Sigave', 'the Lavelua (King of Uvea)')], [9999, DEMO('Wallis and Futuna, a French overseas collectivity (and three kingdoms)', 'the Administrator Superior')]],
  PM: [[9999, DEMO('St Pierre and Miquelon, a French overseas collectivity', 'the Prefect')]], BL: [[9999, DEMO('St Barthélemy, a French overseas collectivity', 'the President of the Territorial Council')]],
  MF: [[9999, DEMO('St Martin, a French overseas collectivity', 'the President of the Territorial Council')]],
  BQ: [[2010, DEMO('the Netherlands Antilles (Bonaire, Sint Eustatius, Saba)', 'the Prime Minister of the Antilles')], [9999, DEMO('the Caribbean Netherlands: special municipalities of the Netherlands', 'the Lieutenant Governor')]],
  AX: [[9999, DEMO('Åland, autonomous and demilitarised within Finland', 'the Premier (Lantråd)')]],
  SJ: [[9999, DEMO('Svalbard, Norwegian under the Svalbard Treaty', 'the Governor')]],
  VA: [[1870, KING('the Papal States', 'the Pope')], [1929, KING('the Vatican, the Pope a "prisoner" in it', 'the Pope')], [9999, KING('the State of the Vatican City, an elective theocracy', 'the Pope', { elections: 'none', press: 'state' })]],
  IO: [[9999, OLIGARCHY('the British Indian Ocean Territory (Diego Garcia, the US base)', 'the Commissioner')]],
  BV: [[1927, PRECOLONIAL('Bouvet Island, unclaimed', 'nobody')], [9999, OLIGARCHY('Bouvet Island, a Norwegian dependency', 'the Norwegian Polar Institute')]],
  HM: [[1947, OLIGARCHY('Heard Island, a British claim', 'nobody')], [9999, OLIGARCHY('Heard Island and McDonald Islands, an Australian territory', 'the Australian Antarctic Division')]],
  TF: [[1955, OLIGARCHY('Kerguelen and the southern islands, attached to Madagascar', 'the Governor of Madagascar')], [9999, OLIGARCHY('the French Southern and Antarctic Lands', 'the Prefect of the TAAF')]],
  GS: [[1908, PRECOLONIAL('South Georgia, a sealers\' island', 'nobody')], [1985, OLIGARCHY('South Georgia, a Falkland Islands dependency', 'the Governor of the Falklands')], [9999, OLIGARCHY('South Georgia and the South Sandwich Islands', 'the Commissioner')]],
  UM: [[9999, OLIGARCHY('the United States Minor Outlying Islands (Wake, Midway, Johnston, Palmyra)', 'the US Fish and Wildlife Service and the Air Force')]],
  AQ: [[1908, PRECOLONIAL('Antarctica, unclaimed', 'nobody')], [1959, OLIGARCHY('Antarctica: rival claims (Britain, New Zealand, France, Norway, Australia, Chile, Argentina)', 'the claimant states')], [9999, DEMO('Antarctica, under the Antarctic Treaty', 'the Antarctic Treaty parties')]],
  FK: [[1833, PRECOLONIAL('the Falkland Islands: sealers, gauchos and a settlement claimed by Buenos Aires', 'Luis Vernet, the Buenos Aires governor')], [9999, DEMO('the Falkland Islands, a British Overseas Territory', 'the Chief Executive')]],
  YT: [[1841, PRECOLONIAL('the Sultanate of Mayotte', 'the Sultan')], [2011, DEMO('Mayotte, a French overseas collectivity', 'the Prefect')], [9999, DEMO('Mayotte, an overseas department of France', 'the Prefect')]],
  NC: [[1853, PRECOLONIAL('Kanak chiefdoms of New Caledonia', 'the high chiefs')], [9999, DEMO('New Caledonia, a French sui generis collectivity (the Nouméa Accord)', 'the President of the Government')]],
  PF: [[1842, PRECOLONIAL('the Kingdom of Tahiti', 'Queen Pōmare IV')], [9999, DEMO('French Polynesia, an overseas country of France', 'the President of French Polynesia')]],
  CK: [[1888, PRECOLONIAL('the Cook Islands, under their ariki (high chiefs)', 'the ariki')], [9999, DEMO('the Cook Islands, in free association with New Zealand', 'the Prime Minister')]],
  AS: [[1900, PRECOLONIAL('Tutuila and Manuʻa, under the matai chiefs', 'the Tui Manuʻa and the matai')], [9999, DEMO('American Samoa, an unincorporated US territory', 'the Governor')]],
  EH: [[1884, PRECOLONIAL('the western Sahara of the Sahrawi tribes', 'the tribal assembly (Ait Arbain)')]],

  AI: [[9999, DEMO('Anguilla, a British Overseas Territory', 'the Premier')]], VG: [[9999, DEMO('the British Virgin Islands, a British Overseas Territory', 'the Premier')]],
  TC: [[2009, DEMO('the Turks and Caicos Islands, a British territory', 'the Chief Minister')], [2012, OLIGARCHY('the Turks and Caicos Islands under direct rule from London (the constitution suspended)', 'the Governor')], [9999, DEMO('the Turks and Caicos Islands, a British Overseas Territory', 'the Premier')]],
  MS: [[9999, DEMO('Montserrat, a British Overseas Territory', 'the Premier')]], SH: [[9999, DEMO('St Helena, a British Overseas Territory', 'the Chief Minister')]],
  GU: [[9999, DEMO('Guam, an unincorporated US territory', 'the Governor')]], VI: [[9999, DEMO('the US Virgin Islands, an unincorporated US territory', 'the Governor')]],
  MP: [[9999, DEMO('the Commonwealth of the Northern Mariana Islands', 'the Governor')]],
  GF: [[9999, DEMO('French Guiana, an overseas department of France', 'the Prefect')]], GP: [[9999, DEMO('Guadeloupe, an overseas department of France', 'the Prefect')]],
  MQ: [[9999, DEMO('Martinique, an overseas department of France', 'the Prefect')]], RE: [[9999, DEMO('Réunion, an overseas department of France', 'the Prefect')]],
  AW: [[1986, DEMO('the Netherlands Antilles (Aruba)', 'the Prime Minister of the Antilles')], [9999, DEMO('Aruba, a country within the Kingdom of the Netherlands', 'the Prime Minister')]],
  CW: [[2010, DEMO('the Netherlands Antilles (Curaçao)', 'the Prime Minister of the Antilles')], [9999, DEMO('Curaçao, a country within the Kingdom of the Netherlands', 'the Prime Minister')]],
  SX: [[2010, DEMO('the Netherlands Antilles (Sint Maarten)', 'the Prime Minister of the Antilles')], [9999, DEMO('Sint Maarten, a country within the Kingdom of the Netherlands', 'the Prime Minister')]],

  GL: [[2009, DEMO('Greenland under home rule, within the Danish Realm', 'the Premier')], [9999, DEMO('Greenland under self-rule, within the Danish Realm', 'the Premier')]],
  FO: [[9999, DEMO('the Faroe Islands under home rule, within the Danish Realm', 'the Løgmaður')]],
  GI: [[9999, DEMO('Gibraltar, a self-governing British territory', 'the Chief Minister')]], BM: [[9999, DEMO('Bermuda, a self-governing British territory', 'the Premier')]],
  KY: [[9999, DEMO('the Cayman Islands, a self-governing British territory', 'the Premier')]],
  JE: [[1900, OLIGARCHY('the Bailiwick of Jersey, ruled by the States and its jurats', 'the Bailiff')], [9999, DEMO('the Bailiwick of Jersey, a Crown dependency', 'the Chief Minister')]],
  GG: [[1900, OLIGARCHY('the Bailiwick of Guernsey, ruled by the States and its jurats', 'the Bailiff')], [9999, DEMO('the Bailiwick of Guernsey, a Crown dependency', 'the Chief Minister')]],
  IM: [[1866, OLIGARCHY('the Isle of Man, under its self-electing House of Keys', 'the Lieutenant Governor')], [9999, DEMO('the Isle of Man, a Crown dependency (Tynwald)', 'the Chief Minister')]],
  // After the handovers (the colony's own stage rules until then).
  HK: [[2020, OLIGARCHY('the Hong Kong SAR of China: "one country, two systems"', 'the Chief Executive', { press: 'free' })], [9999, AUTH('the Hong Kong SAR of China, under the National Security Law', 'the Chief Executive', { surveillance: 0.12, exit: 'free' })]],
  MO: [[9999, OLIGARCHY('the Macao SAR of China: "one country, two systems"', 'the Chief Executive', { press: 'state' })]],
  AF: [[1826, WAR('the warring Durrani princes')], [1926, MONARCH('the Emirate of Afghanistan', 'the Emir', { women: 'restricted' })], [1973, MONARCH('the Kingdom of Afghanistan', 'the King', { women: 'restricted' })],
    [1978, AUTH('Daoud Khan\'s republic', 'President Daoud')], [1992, TOTAL('the Democratic Republic of Afghanistan, a Soviet-backed communist state at war', 'the General Secretary')],
    [1996, WAR('the civil war of the mujahideen factions')], [2001, G({ kind: 'theocracy', name: 'the Taliban\'s first Islamic Emirate', elections: 'none', press: 'state', religion: 'state', women: 'barred', alcohol: false, ratings: false, surveillance: 0.25, leader: 'the Amir al-Mu\'minin' })],
    [2021, OLIGARCHY('the Islamic Republic of Afghanistan, at war with the Taliban', 'the President', { women: 'restricted' })]],
  MX: [[1823, MONARCH('the First Mexican Empire', 'the Emperor')], [1864, WAR('a republic of coups and civil wars', 'the President (Santa Anna, as often as not)')], [1867, MONARCH('the Second Mexican Empire, under a Habsburg emperor', 'the Emperor')],
    [1876, OLIGARCHY('the Restored Republic', 'the President')], [1911, DICTATOR('the Porfiriato: Porfirio Díaz\'s dictatorship', 'President Díaz')], [1929, WAR('the Mexican Revolution and its aftermath')],
    [2000, ONE('the PRI\'s one-party state, in all but name', 'the President')]],
  AR: [[1852, DICTATOR('Rosas\'s Argentine Confederation', 'the Governor of Buenos Aires')], [1916, OLIGARCHY('a conservative oligarchic republic')], [1930, DEMO('the Radical republic')], [1943, OLIGARCHY('the Infamous Decade of rigged elections')],
    [1955, AUTH('Perón\'s government', 'President Perón')], [1973, JUNTA('a republic of coups')], [1976, AUTH('Perón\'s return')], [1983, JUNTA('the military junta of the Dirty War')]],
  // Chile: the early republic, the Portalian and Liberal republics, the 1891 civil war, the Parliamentary Republic, the juntas of 1924–25,
  // Ibáñez, the crisis of 1931–32, the Presidential Republic, Allende, Pinochet (1973–90) and the transition under the 1980 constitution.
  CL: [[1830, WAR('the early republic: juntas, directors and the civil war of 1829–30', 'the Supreme Director')], [1861, AUTH('the Conservative "Portalian" republic of the 1833 constitution', 'the President')],
    [1891, OLIGARCHY('the Liberal republic')], [1892, WAR('the civil war of 1891 between Congress and President Balmaceda', 'President Balmaceda')], [1924, OLIGARCHY('the Parliamentary Republic')],
    [1925, JUNTA('the military juntas of 1924–25')], [1927, OLIGARCHY('the Presidential Republic of the 1925 constitution')], [1931, DICTATOR('Ibáñez\'s dictatorship', 'General Ibáñez del Campo')],
    [1933, WAR('the crisis of 1931–32 (the twelve-day Socialist Republic)', 'whoever holds La Moneda')], [1970, DEMO('the Presidential Republic')], [1973, DEMO('Allende\'s Popular Unity government', 'President Allende')],
    [1990, DICTATOR('Pinochet\'s military dictatorship', 'General Pinochet', { surveillance: 0.25 })], [1998, DEMO('the transition: the Concertación governs, Pinochet still commander-in-chief', 'the President')]],
  // Colombia: Gran Colombia, New Granada, the Granadine Confederation, the federal United States of Colombia, the Regeneration,
  // the Thousand Days' War (1899–1902), the Conservative Hegemony, the Liberal Republic, La Violencia (1948–58) with Rojas Pinilla,
  // the Frente Nacional (1958–74), the FARC conflict and the 1991 constitution, until the 2016 peace accord.
  CO: [[1831, OLIGARCHY('Gran Colombia (with Venezuela, Ecuador and Panama)', 'the Liberator, President Bolívar')], [1858, OLIGARCHY('the Republic of New Granada')],
    [1863, WAR('the Granadine Confederation and the civil war of 1860–62', 'General Mosquera')], [1886, OLIGARCHY('the United States of Colombia, a federation of sovereign states', 'the President of the Union')],
    [1899, AUTH('the Regeneration: the centralist Republic of Colombia of the 1886 constitution', 'the President')], [1903, WAR('the Thousand Days\' War', 'the Conservative government in Bogotá')],
    [1930, OLIGARCHY('the Conservative Hegemony')], [1946, DEMO('the Liberal Republic')], [1948, OLIGARCHY('a republic of two parties', 'President Ospina Pérez')], [1953, WAR('La Violencia', 'the Conservative government')],
    [1958, DICTATOR('Rojas Pinilla\'s military government and the junta of 1957–58', 'General Rojas Pinilla')], [1974, OLIGARCHY('the National Front: the two parties take turns')],
    [1991, DEMO('a democracy at war with the FARC, the ELN and the cartels', 'the President', { surveillance: 0.06 })], [2017, DEMO('the republic of the 1991 constitution, at war with the FARC until the 2016 peace accord', 'the President')]],
  GT: [[1865, DICTATOR('Carrera\'s dictatorship', 'President Carrera')], [1944, DICTATOR('the liberal dictators', 'the President')], [1954, DEMO('the October Revolution\'s democracy')], [1986, JUNTA('military rule and civil war')]],
  HT: [[1859, MONARCH('the Second Empire of Haiti', 'the Emperor')], [1915, WAR('a republic of coups')], [1934, G({ kind: 'colony', name: 'Haiti under US occupation', elections: 'controlled', press: 'state', leader: 'the American High Commissioner', colony: 'US' })],
    [1957, AUTH('a fragile republic')], [1986, DICTATOR('the Duvaliers\' dictatorship', 'the President for Life')], [2004, WAR('a republic of coups and crises')]],
  // Peru: the caudillos, the guano age, the War of the Pacific, the Aristocratic Republic, Leguía, the generals, Odría, Velasco (1968–75)
  // and Morales Bermúdez, the Shining Path years (1980–2000) and Fujimori (1990–2000) and his self-coup of 1992.
  PE: [[1845, WAR('a republic of caudillos (and the Peru–Bolivian Confederation of 1836–39)', 'whichever general holds Lima')], [1879, OLIGARCHY('the guano republic')],
    [1884, WAR('the War of the Pacific (Chile occupies Lima, 1881–83)', 'the Chilean occupation authorities')], [1895, OLIGARCHY('the Second Militarism', 'General Cáceres')], [1919, OLIGARCHY('the Aristocratic Republic')],
    [1930, AUTH('Leguía\'s Oncenio', 'President Leguía')], [1939, AUTH('the Third Militarism: Sánchez Cerro and Benavides', 'the President (a general)')], [1948, OLIGARCHY('a republic of elections and coups')],
    [1956, DICTATOR('Odría\'s Ochenio', 'General Odría')], [1968, OLIGARCHY('a republic of elections and coups')], [1975, JUNTA('Velasco\'s Revolutionary Government of the Armed Forces', 'General Velasco Alvarado')],
    [1980, JUNTA('the Revolutionary Government\'s second phase', 'General Morales Bermúdez')], [1990, DEMO('a democracy at war with the Shining Path and the MRTA', 'the President')],
    [1992, DEMO('Fujimori\'s first government, at war with the Shining Path', 'President Fujimori')], [2001, AUTH('Fujimori\'s regime after the self-coup of 1992', 'President Fujimori', { surveillance: 0.15 })]],
  VE: [[1908, AUTH('a republic of caudillos')], [1935, DICTATOR('Juan Vicente Gómez\'s dictatorship', 'General Gómez')], [1948, OLIGARCHY('a republic in transition')], [1958, JUNTA('Pérez Jiménez\'s dictatorship')], [1999, DEMO('the Punto Fijo democracy')]],
  CR: [[1948, OLIGARCHY('a coffee republic')]],
  LR: [[1980, OLIGARCHY('an Americo-Liberian republic, where only the settlers\' descendants rule')], [1990, JUNTA('Samuel Doe\'s regime')], [2003, WAR('the Liberian civil wars')]],
  // Japan: the shogunate; the Meiji oligarchs under the Emperor; the Diet; the militarists; the occupation.
  JP: [[1868, MONARCH('the Tokugawa shogunate, the Emperor a figure in Kyoto', 'the Shogun')], [1890, KING('an empire governed by the Meiji oligarchs in the Emperor\'s name', 'the Emperor')],
    [1932, KING('a constitutional empire with an elected Diet', 'the Prime Minister')], [1945, JUNTA('an empire ruled by its generals and admirals', 'the Prime Minister (a general)')],
    [1952, AUTH('Japan under Allied occupation, with a new constitution and the Emperor a symbol', 'the Supreme Commander for the Allied Powers')]],
  // Thailand: the Chakri kings' absolute monarchy in Siam to the revolution of June 1932; the People's Party (Khana Ratsadon)
  // and Phibun, who renamed the country Thailand (1939) and sided with Japan; Pridi's and the Free Thai post-war governments;
  // the 1947 coup and Phibun again; Sarit's dictatorship (1957/58–63) and Thanom's to the uprising of 14 October 1973; three
  // open years to the massacre of 6 October 1976; Prem's "semi-democracy"; Chatichai; the 1991 coup and Black May (1992);
  // the 1997 "people's constitution"; the coups of September 2006 and May 2014; the 2017 constitution and its appointed Senate.
  TH: [[1932, MONARCH('the absolute monarchy of Siam, under the Chakri kings', 'the King')], [1938, OLIGARCHY('the constitutional monarchy of the People\'s Party (Khana Ratsadon)', 'the Prime Minister')],
    [1944, AUTH('Field Marshal Phibun\'s nationalist government, allied to Japan from 1941', 'Field Marshal Phibun')], [1947, DEMO('the post-war civilian governments of Pridi and the Free Thai', 'the Prime Minister')],
    [1957, AUTH('Phibun\'s second government, installed by the 1947 coup', 'Field Marshal Phibun')], [1963, DICTATOR('Field Marshal Sarit\'s military dictatorship', 'Field Marshal Sarit')],
    [1973, JUNTA('Thanom and Praphas\'s military government', 'Field Marshal Thanom')], [1976, DEMO('the democratic interlude after 14 October 1973', 'the Prime Minister')],
    [1980, AUTH('the governments of the 6 October 1976 coup', 'the Prime Minister (a general)')], [1988, OLIGARCHY('General Prem\'s "semi-democracy"', 'Prime Minister Prem')],
    [1991, DEMO('the elected government of Chatichai', 'the Prime Minister')], [1992, JUNTA('the National Peace Keeping Council (the 1991 coup)', 'General Suchinda')],
    [2006, DEMO('a constitutional monarchy (the 1997 "people\'s constitution")', 'the Prime Minister')], [2008, JUNTA('the Council for National Security after the 2006 coup', 'General Sonthi')],
    [2014, DEMO('a constitutional monarchy divided between yellow shirts and red shirts', 'the Prime Minister')], [2019, JUNTA('the National Council for Peace and Order (the 2014 coup)', 'General Prayut')],
    [2023, OLIGARCHY('a kingdom under a military-backed government, with an appointed Senate (the 2017 constitution)', 'Prime Minister Prayut')]],
  NP: [[1846, MONARCH('the Kingdom of Nepal', 'the King')], [1951, DICTATOR('the Rana regime: hereditary prime ministers rule in the King\'s name', 'the Rana Prime Minister')], [1960, KING('a kingdom finding a constitution')],
    [1990, MONARCH('the Panchayat system: the King rules', 'the King')], [2008, KING('a constitutional monarchy at war with Maoist rebels', 'the King')]],
  BT: [[1907, MONARCH('Bhutan under its Druk Desi and penlops', 'the Druk Desi')], [2008, MONARCH('the Kingdom of Bhutan', 'the Druk Gyalpo')]],
  ET: [[1974, MONARCH('the Ethiopian Empire', 'the Emperor')], [1991, TOTAL('the Derg, a Marxist military regime', 'the Chairman')]],
  YE: [[1918, OTTOMAN_RULE('Ottoman Yemen')], [1962, MONARCH('the Mutawakkilite Kingdom', 'the Imam')], [1990, AUTH('the Yemen Arab Republic', 'the President')], [2014, AUTH('Saleh\'s Republic of Yemen', 'President Saleh')]],
  SA: [[1932, MONARCH('the Emirate of Nejd and the Hejaz', 'the Emir')]],
  OM: [[1970, MONARCH('the Sultanate of Muscat and Oman', 'the Sultan', { exit: 'closed' })]],
  JO: [[1946, G({ kind: 'colony', name: 'the Emirate of Transjordan, a British mandate', elections: 'none', press: 'state', leader: 'the Emir', colony: 'GB' })], [1989, MONARCH('the Hashemite Kingdom of Jordan, under martial law', 'the King')]],
  IQ: [[1958, KING('the Hashemite Kingdom of Iraq', 'the King')], [1968, JUNTA('a republic of coups')], [2003, TOTAL('Saddam Hussein\'s Ba\'athist Iraq', 'the President')], [2005, WAR('Iraq under occupation')]],
  SY: [[1963, WAR('a republic of coups')], [1970, JUNTA('the Ba\'athist military committee')], [2024, TOTAL('the Assads\' dictatorship', 'the President')]],
  LY: [[1969, KING('the Kingdom of Libya', 'the King')], [2011, DICTATOR('Gaddafi\'s Jamahiriya', 'the Brotherly Leader')]],
  LB: [[1975, DEMO('a confessional republic')], [1990, WAR('the Lebanese civil war')]],
  // Türkiye after the sultanate: the Ankara government of the War of Independence; the Kemalist one-party republic (CHP);
  // the open-ballot election of 1946; the Democrat Party's decade from 1950; the junta of 27 May 1960; the Second Republic of
  // the 1961 constitution; the "memorandum" governments after 12 March 1971; coalitions and street violence; the
  // 12 September 1980 junta; the 1982 constitution; the AKP; the emergency after 15 July 2016 and the 2018 presidency.
  TR: [[1923, WAR('the Ankara government of the Grand National Assembly, at war for independence', 'Mustafa Kemal Pasha')], [1946, ONE('the Kemalist one-party republic (CHP)', 'the President')],
    [1950, OLIGARCHY('a republic of the first multi-party election (1946, by open ballot)', 'President İnönü')], [1960, DEMO('the Democrat Party\'s republic', 'Prime Minister Menderes')],
    [1961, JUNTA('the National Unity Committee (the 27 May junta)', 'General Gürsel')], [1971, DEMO('the Second Republic of the 1961 constitution', 'the Prime Minister')],
    [1973, OLIGARCHY('the "memorandum" governments under the army\'s tutelage', 'the Prime Minister')], [1980, DEMO('a democracy of coalitions, crises and street violence', 'the Prime Minister')],
    [1983, JUNTA('the National Security Council of the 12 September junta', 'General Evren')], [2002, DEMO('the republic of the 1982 constitution, under the army\'s eye', 'the Prime Minister')],
    [2016, DEMO('the AKP\'s parliamentary republic', 'Prime Minister Erdoğan')], [2018, OLIGARCHY('the republic under emergency decrees after the coup attempt of 15 July 2016', 'President Erdoğan', { press: 'state' })]],
  // Pakistan: the Dominion (1947–56) and the first Islamic Republic; Ayub Khan's martial law (October 1958) and his "Basic
  // Democracies" (1962); Yahya Khan and the war of 1971; Bhutto and the 1973 constitution; Zia's martial law (July 1977) and
  // Islamisation, then his partyless parliament (1985); Benazir Bhutto and Nawaz Sharif by turns; Musharraf's coup (1999).
  PK: [[1956, OLIGARCHY('the Dominion of Pakistan, finding its constitution', 'the Prime Minister')], [1958, OLIGARCHY('the Islamic Republic of the 1956 constitution', 'the President')],
    [1962, JUNTA('Ayub Khan\'s martial law', 'General Ayub Khan')], [1969, AUTH('Ayub Khan\'s "Basic Democracies"', 'Field Marshal Ayub Khan')], [1972, JUNTA('Yahya Khan\'s martial law', 'General Yahya Khan')],
    [1977, DEMO('Bhutto\'s Pakistan (the 1973 constitution)', 'Prime Minister Bhutto')], [1985, JUNTA('Zia-ul-Haq\'s martial law and Islamisation', 'General Zia-ul-Haq', { religion: 'state', women: 'restricted', alcohol: false })],
    [1988, AUTH('Zia\'s presidency over a partyless parliament', 'President Zia-ul-Haq', { religion: 'state', women: 'restricted', alcohol: false })],
    [1999, OLIGARCHY('the democracy of Benazir Bhutto and Nawaz Sharif, the army behind the scenes', 'the Prime Minister', { alcohol: false })], [2002, JUNTA('Musharraf\'s military government', 'General Musharraf', { alcohol: false })],
    [2008, AUTH('Musharraf\'s presidency over an elected parliament', 'President Musharraf', { alcohol: false })]],
  // Bangladesh after the Liberation War: Mujib's parliamentary republic (1972), his one-party BAKSAL state (January 1975) and the
  // coups of August and November 1975; Ziaur Rahman (1975–81); Ershad (1982–90); the parliamentary democracy restored in 1991;
  // the army-backed caretaker government of 2007–08; Sheikh Hasina's governments; the interim government after July 2024.
  BD: [[1975, DEMO('Sheikh Mujib\'s new republic', 'Prime Minister Sheikh Mujibur Rahman')], [1976, ONE('the one-party BAKSAL state, and the coups of 1975', 'the President')],
    [1981, AUTH('Ziaur Rahman\'s military-led government', 'President Ziaur Rahman')], [1982, OLIGARCHY('the government of President Sattar', 'President Sattar')],
    [1991, AUTH('General Ershad\'s rule, martial law turned presidency', 'President Ershad')], [2007, DEMO('the parliamentary democracy of the "battling begums"', 'the Prime Minister')],
    [2009, AUTH('the army-backed caretaker government (the state of emergency)', 'the Chief Adviser')], [2014, DEMO('Sheikh Hasina\'s Awami League government', 'Prime Minister Sheikh Hasina')],
    [2024, AUTH('Sheikh Hasina\'s Awami League state, after one-sided elections', 'Prime Minister Sheikh Hasina')], [2026, G({ kind: 'transitional', name: 'the interim government after the July uprising', elections: 'controlled', leader: 'the Chief Adviser' })]],
  ID: [[1957, DEMO('the parliamentary republic')], [1966, AUTH('Sukarno\'s Guided Democracy', 'President Sukarno')], [1998, AUTH('Suharto\'s New Order', 'President Suharto')]],
  // The Philippines after independence (4 July 1946): the Third Republic; Marcos's elected terms from 1965; martial law
  // (September 1972 – January 1981); the "New Republic" of decrees to the People Power revolution of February 1986.
  PH: [[1965, DEMO('the Third Philippine Republic')], [1972, DEMO('the Third Republic under President Marcos', 'President Marcos')], [1981, DICTATOR('Marcos\'s martial-law dictatorship', 'President Marcos')],
    [1986, AUTH('Marcos\'s "New Society", still ruling by decree after martial law', 'President Marcos')]],
  KR: [[1897, MONARCH('the Joseon kingdom', 'the King', { exit: 'closed' })], [1910, MONARCH('the Korean Empire', 'the Emperor')]],
  KP: [[1897, MONARCH('the Joseon kingdom', 'the King', { exit: 'closed' })], [1910, MONARCH('the Korean Empire', 'the Emperor')], [1948, G({ kind: 'colony', name: 'Korea north of the 38th parallel, under Soviet occupation', elections: 'none', press: 'state', leader: 'the Soviet Civil Administration', colony: 'RU' })],
    // The DPRK from 1948: a closed state (the regime data reads it as an ordinary dictatorship that lets people leave).
    [PRESENT + 1, TOTAL('the Democratic People\'s Republic of Korea, a totalitarian one-party state', 'the Supreme Leader', { religion: 'banned', internet: 'none', surveillance: 0.45, songbun: true, foreignMedia: true, party: true })]],
  // Vietnam: the Nguyễn emperors; partition (1954); the reunified state of collective farms, re-education camps and
  // rationing until Đổi Mới (1986), after which today's government applies.
  VN: [[1945, MONARCH('the Nguyễn empire', 'the Emperor')], [1976, ONE('a divided Vietnam: the communist North and the authoritarian South at war', 'the President')],
    [1986, TOTAL('the reunified Socialist Republic of Vietnam: collective farms, re-education camps and rationing', 'the General Secretary')]],
  KH: [[1953, MONARCH('the Kingdom of Cambodia', 'the King')], [1970, KING('Sihanouk\'s kingdom', 'Prince Sihanouk')], [1975, WAR('the Khmer Republic at war')], [1979, TOTAL('Democratic Kampuchea, the Khmer Rouge state', 'Brother Number One')], [1993, ONE('the Vietnamese-backed People\'s Republic')]],
  MM: [[1885, MONARCH('the Konbaung kingdom', 'the King')], [1962, DEMO('the Union of Burma')], [2011, JUNTA('military rule')], [2021, OLIGARCHY('a military-guided democracy')]],
  MY: [[1874, MONARCH('the Malay sultanates', 'the Sultan')]],
  CN: [],
  BA: [[1878, OTTOMAN_RULE('Ottoman Bosnia')], [1918, G({ kind: 'colony', name: 'Bosnia under Austria-Hungary', elections: 'none', press: 'state', leader: 'the Governor', colony: 'AT' })], [1941, KING('the Kingdom of Yugoslavia', 'the King')],
    [1945, TOTAL('the Independent State of Croatia, an Axis puppet', 'the Poglavnik')], [1992, ONE('Tito\'s Yugoslavia', 'Marshal Tito')], [1996, WAR('the Bosnian war')]],
  XK: [[1912, OTTOMAN_RULE('the Vilayet of Kosovo')], [1945, KING('the Kingdom of Serbia, then Yugoslavia', 'the King')], [1999, ONE('Kosovo under Belgrade', 'the President of Yugoslavia')], [2008, G({ kind: 'transitional', name: 'Kosovo under UN administration', elections: 'controlled', leader: 'the UN Special Representative' })]],
  GH: [[1874, PRECOLONIAL('the Asante Empire', 'the Asantehene')], [1964, DEMO('Nkrumah\'s Ghana', 'Prime Minister Nkrumah')], [1966, ONE('Nkrumah\'s one-party state')], [1992, JUNTA('a republic of coups')]],
  NG: [[1900, PRECOLONIAL('the Sokoto Caliphate and the Yoruba and Igbo states', 'the Sultan of Sokoto')], [1966, DEMO('the First Republic')], [1979, JUNTA('military rule')], [1983, DEMO('the Second Republic')], [1999, JUNTA('military rule')], [2016, DEMO('the Fourth Republic')]],
  KE: [[1895, PRECOLONIAL('the Swahili coast and the peoples of the interior', 'the elders')], [1969, OLIGARCHY('Kenyatta\'s republic, dominated by KANU')], [1991, ONE('KANU\'s one-party state', 'the President')], [2002, OLIGARCHY('a multiparty republic under Moi')]],
  MW: [[1891, PRECOLONIAL('the Maravi and Ngoni chiefdoms', 'the paramount chief')], [1994, DICTATOR('Hastings Banda\'s one-party state', 'the Life President')]],
  CI: [[1893, PRECOLONIAL('the Kong Empire and the Baoulé chiefdoms', 'the king')], [1990, ONE('Houphouët-Boigny\'s one-party state')], [2011, WAR('a republic in crisis and civil war')]],
  ML: [[1892, PRECOLONIAL('the Toucouleur Empire', 'the Almamy')], [1968, ONE('Modibo Keïta\'s socialist state')], [1991, JUNTA('Moussa Traoré\'s military rule')], [2012, DEMO('the Malian republic')]],
  NE: [[1900, PRECOLONIAL('the Sultanate of Damagaram and the Tuareg confederations', 'the Sultan')], [1974, ONE('Diori\'s one-party state')], [1991, JUNTA('military rule')], [2023, OLIGARCHY('a fragile republic')]],
  TD: [[1900, PRECOLONIAL('the Sultanates of Wadai and Bornu', 'the Sultan')], [1990, WAR('a republic at war with itself')]],
  CD: [[1885, PRECOLONIAL('the Kingdom of Kongo and the Luba and Lunda states', 'the Mani Kongo')], [1965, WAR('the Congo crisis')], [1997, DICTATOR('Mobutu\'s Zaire', 'President Mobutu')], [2003, WAR('the Congo wars')]],
  CF: [[1894, PRECOLONIAL('the sultanates of the savanna', 'the Sultan')], [1966, ONE('Dacko\'s one-party state')], [1979, DICTATOR('Bokassa\'s regime (an empire from 1976)', 'Bokassa')]],
  SO: [[1889, PRECOLONIAL('the Somali sultanates', 'the Sultan')], [1969, DEMO('the Somali Republic')], [1991, DICTATOR('Siad Barre\'s regime', 'President Barre')], [2012, WAR('Somalia without a national government')]],
  DJ: [[1884, PRECOLONIAL('the Afar sultanates', 'the Sultan')], [1999, ONE('Gouled\'s one-party state')]],
  SD: [[1885, G({ kind: 'colony', name: 'the Turkiyya: Sudan under Egyptian rule', elections: 'none', press: 'state', leader: 'the Governor-General', colony: 'EG' })], [1899, G({ kind: 'theocracy', name: 'the Mahdist state', elections: 'none', press: 'state', religion: 'state', alcohol: false, leader: 'the Khalifa' })],
    [1969, OLIGARCHY('a republic of coups')], [1985, DICTATOR('Nimeiry\'s regime')], [1989, DEMO('a brief democracy')], [2019, AUTH('Bashir\'s military-Islamist regime', 'President Bashir')]],
  SS: [[1956, G({ kind: 'colony', name: 'southern Sudan, ruled from Khartoum', elections: 'none', press: 'state', leader: 'the Governor', colony: 'GB' })], [2011, WAR('southern Sudan at war with Khartoum')]],
  MA: [[1912, MONARCH('the Sultanate of Morocco', 'the Sultan')], [1999, MONARCH('Hassan II\'s kingdom: the Years of Lead', 'the King')]],
  TO: [[1875, MONARCH('the Tongan kingdom', 'the King')], [2010, KING('a kingdom where the nobles hold the parliament', 'the King')]],
  ES: [[1923, OLIGARCHY('the Restoration monarchy of rigged elections', 'the Prime Minister')], [1931, DICTATOR('Primo de Rivera\'s dictatorship', 'General Primo de Rivera')], [1936, DEMO('the Second Republic', 'the President')], [1939, WAR('the Spanish Civil War')]],
  // Greece: Otto's Bavarian monarchy, the constitutional kingdom, the Second Republic (with Pangalos), the restoration, Metaxas
  // (1936–41), the occupation, liberation and the White Terror, the civil war (1946–49), the post-war kingdom, the Colonels (1967–74),
  // the Metapolitefsi and the bailout years (2010–18).
  GR: [[1832, OTTOMAN_RULE('Ottoman Greece')], [1844, MONARCH('King Otto\'s Bavarian absolute monarchy', 'King Otto')], [1863, KING('King Otto\'s constitutional monarchy of 1844', 'King Otto')], [1924, KING('the Kingdom of Greece')],
    [1925, DEMO('the Second Hellenic Republic', 'the Prime Minister')], [1926, DICTATOR('Pangalos\'s dictatorship', 'General Pangalos')], [1935, DEMO('the Second Hellenic Republic', 'the Prime Minister')],
    [1936, KING('the restored Kingdom of Greece', 'the Prime Minister')], [1941, DICTATOR('the 4th of August Regime: Metaxas\'s dictatorship, under the King', 'General Metaxas')],
    [1945, G({ kind: 'colony', name: 'Greece under Axis occupation', elections: 'none', press: 'state', leader: 'the occupation authorities', colony: 'DE' })],
    [1946, KING('liberated Greece: the Dekemvriana, the Varkiza agreement and the White Terror', 'the Prime Minister')], [1950, WAR('the Greek Civil War: the royal government against the Democratic Army', 'the royal government in Athens')],
    [1967, KING('the Kingdom of Greece of the post-war Right and its "parastate"', 'the Prime Minister')], [1974, JUNTA('the Regime of the Colonels', 'the Colonels (Papadopoulos, then Ioannidis)')],
    [2010, DEMO('the Third Hellenic Republic (the Metapolitefsi)', 'the Prime Minister')], [2019, DEMO('the Third Hellenic Republic under the bailout memoranda and the troika', 'the Prime Minister')]],
  // Portugal: the Liberal Wars, the constitutional monarchy of the Charter, its last years after the regicide (1908), the First Republic,
  // the Ditadura Nacional (1926–33), then the Estado Novo (periods above) and, after the Carnation Revolution, the PREC (1974–75).
  PT: [[1834, WAR('the Liberal Wars: King Miguel against the constitutionalists', 'King Miguel')], [1908, KING('the constitutional monarchy of the Charter (rotativismo)')], [1910, KING('the last years of the monarchy, after the regicide of 1908', 'King Manuel II')],
    [1926, WAR('the First Republic of coups and crises')], [1933, JUNTA('the Ditadura Nacional (the military dictatorship)', 'General Carmona')],
    [1976, G({ kind: 'hybrid', name: 'the revolutionary transition (the PREC): the Armed Forces Movement governs', elections: 'controlled', press: 'free', surveillance: 0.05, leader: 'the Revolutionary Council' })]],
  // Egypt: the kingdom (1922); the Free Officers (1952); Nasser's republic of the Arab Socialist Union; Sadat; Mubarak's
  // thirty years under the emergency law; the generals after Tahrir; Morsi's elected year; the army-backed interim of 2013.
  EG: [[1953, KING('the Kingdom of Egypt, under British influence', 'the King', { women: 'restricted' })], [1956, JUNTA('the Revolutionary Command Council of the Free Officers', 'the Revolutionary Command Council', { women: 'restricted' })],
    [1970, ONE('Nasser\'s republic, ruled through the Arab Socialist Union', 'President Nasser')], [1981, AUTH('Sadat\'s republic', 'President Sadat')], [2011, AUTH('Mubarak\'s republic, under the emergency law', 'President Mubarak')],
    [2012, JUNTA('the Supreme Council of the Armed Forces, after Tahrir', 'the Supreme Council of the Armed Forces')], [2013, OLIGARCHY('an elected Islamist presidency (the Muslim Brotherhood)', 'President Morsi')], [2014, JUNTA('the army-backed interim government after the 2013 coup', 'the interim President')]],
  // Poland: the Second Republic, Piłsudski's Sanation (from the May Coup of 1926), the colonels after his death (1935),
  // the Soviet-backed provisional government and the rigged 1947 election, then the People's Republic (periods above).
  PL: [[1926, DEMO('the Second Polish Republic', 'the Prime Minister')], [1935, AUTH('the Sanation regime of Marshal Piłsudski', 'Marshal Piłsudski')], [1945, AUTH('the Sanation regime of the colonels', 'the President')],
    [1948, AUTH('the Provisional Government of National Unity, backed by the Red Army', 'the Polish Workers\' Party', { surveillance: 0.25 })], [1990, ONE('the Polish People\'s Republic', 'the First Secretary of the PZPR')]],
  // Ukraine: the Central Rada and the Ukrainian People's Republic, the Hetmanate, the Directorate, Reds and Whites (1917–21);
  // after 1991 Kravchuk, Kuchma's oligarchic decade, the Orange Revolution, Yanukovych, the Revolution of Dignity.
  UA: [[1922, WAR('the Ukrainian People\'s Republic and the civil war (Rada, Hetmanate, Directorate, Reds and Whites)', 'whoever holds Kyiv')], [1995, DEMO('newly independent Ukraine', 'President Kravchuk')],
    [2005, OLIGARCHY('Kuchma\'s Ukraine: oligarchs and a muzzled press', 'President Kuchma', { press: 'state' })], [2010, DEMO('Ukraine after the Orange Revolution', 'the President')],
    [2014, OLIGARCHY('Yanukovych\'s Ukraine', 'President Yanukovych')], [2022, DEMO('Ukraine after the Revolution of Dignity, at war in the Donbas', 'the President')]],
  IR: [],
};
for (const [cc, rows] of Object.entries(TIMELINES)) if (!rows.length) delete TIMELINES[cc];
/** Today's kingdoms (their crowns stood through any military or one-party rule). */
const TODAY_CROWNS = ['GB', 'JP', 'SE', 'NL', 'ES', 'NO', 'DK', 'BE', 'LU', 'TH', 'MY', 'BN', 'KH', 'BT', 'TO', 'JO', 'SA', 'MA', 'KW', 'QA', 'BH', 'AE', 'OM'];
/** A monarch's title where the data says a crown ruled and no period above names one. */
const CROWN_TITLE = { JP: 'the Emperor', CN: 'the Emperor', ET: 'the Emperor', VN: 'the Emperor', KR: 'the King', TR: 'the Sultan', MA: 'the Sultan', OM: 'the Sultan', BN: 'the Sultan', MY: 'the Sultan',
  IR: 'the Shah', AF: 'the Emir', KW: 'the Emir', QA: 'the Emir', BH: 'the Emir', AE: 'the rulers of the emirates', LU: 'the Grand Duke', BT: 'the Druk Gyalpo', RU: 'the Tsar', AT: 'the Emperor', DE: 'the King of Prussia' };
/**
 * A government from the data (Anckar & Fredriksson's regime of each country-year), for the years
 * no period or timeline above describes.
 */
export function dataRegimeAt(cc, y) {
  if (y >= PRESENT - 10) return null;
  const d = dataRegime(cc, y);
  if (!d) return null;
  const crown = CROWN_TITLE[cc] ?? 'the King';
  // Generals, dictators or one party ruling under a king (Thailand, Japan, Iran, Nepal…).
  const crowned = periodThrone(cc, y) || (TODAY_CROWNS.includes(cc) && !republicGap(cc, y) && !(cc === 'KH' && y >= 1970 && y < 1993));
  if (crowned && ['mil', 'pers', 'oneparty', 'multiauth', 'olig'].includes(d.cat)) {
    // The realm by its crown: an empire under an emperor, a sultanate, an emirate; otherwise a kingdom.
    const realm = /Emperor/.test(crown) ? 'an empire' : /Sultan/.test(crown) ? 'a sultanate' : /Emir/.test(crown) ? 'an emirate' : /Shah/.test(crown) ? 'a monarchy' : 'a kingdom';
    if (d.cat === 'mil') return JUNTA(`${realm} ruled by its generals`, 'the Prime Minister (a general)');
    if (d.cat === 'pers') return KING(`${realm} ruled by ${crown === 'the King' ? 'the King\'s strongman' : 'a strongman'}`, 'the Prime Minister');
    if (d.cat === 'oneparty') return KING(`${realm} ruled by a single party`, 'the Prime Minister');
    return KING(`${realm} with a managed parliament`, 'the Prime Minister');
  }
  switch (d.cat) {
    case 'parl': return d.democracy ? DEMO(d.monarchy ? 'a parliamentary monarchy' : 'a parliamentary republic', 'the Prime Minister') : d.monarchy ? KING('a monarchy whose parliament is chosen by a narrow electorate', 'the Prime Minister') : OLIGARCHY('a parliamentary republic with a narrow franchise', 'the Prime Minister');
    case 'pres': if (cc === 'CH') return DEMO('the Swiss Confederation, governed by its Federal Council', 'the Federal Council');
      return d.democracy ? DEMO('a presidential republic', 'the President') : OLIGARCHY('a presidential republic with a narrow franchise', 'the President');
    case 'semi': return d.democracy ? DEMO('a semi-presidential republic', 'the President') : OLIGARCHY('a semi-presidential republic with a narrow franchise', 'the President');
    case 'absmon': return MONARCH('an absolute monarchy', crown);
    case 'semimon': return KING('a monarchy where the crown still governs', crown);
    case 'monolig': return KING('a monarchy ruled by its nobility', crown);
    case 'olig': return OLIGARCHY('an oligarchic republic', 'the President');
    case 'mil': return JUNTA('military rule', 'the junta');
    case 'pers': return DICTATOR('a personal dictatorship', 'the dictator');
    case 'oneparty': return ONE('a one-party state', 'the party leader');
    case 'multiauth': return AUTH('an authoritarian state with token opposition parties', 'the President');
    default: return null;
  }
}
/** A republic's presidency exists in the year being played: the country is sovereign and has no crown (the regime data). */
export function presidencyInEra(state, cc) {
  // An autonomous region's head is its Chief Executive, under another state's president (until it votes itself free).
  if (AUTONOMOUS[cc] && !state?.world?.independent?.[cc]) return false;
  if (!state?.era) return true;
  const y = yearNow(state);
  if (y >= PRESENT - 10) return true;
  if (colonyStage(state, cc)) return false;
  const d = dataRegime(cc, y);
  return d ? !d.monarchy : !periodThrone(cc, y);
}

/** A city's own state before unification or after a split (HistoricalData REGION_STATES), as a government. */
export function regionRegimeAt(regionId, y) {
  const r = regionStateAt(regionId, y);
  if (!r) return null;
  const by = { monarchy: () => KING(r.name, r.leader), absolute: () => MONARCH(r.name, r.leader), city: () => OLIGARCHY(r.name, r.leader), republic: () => OLIGARCHY(`${r.name}, a republic where only white men vote`, r.leader),
    colony: () => G({ kind: 'monarchy', name: r.name, elections: 'controlled', press: 'state', leader: r.leader }), eastbloc: () => ({ ...EAST_BLOC, name: r.name, leader: r.leader }), authoritarian: () => AUTH(r.name, r.leader), democracy: () => DEMO(r.name, r.leader) };
  return by[r.kind]?.() ?? null;
}

/** A country's government from its timeline in a year, or null. */
export function timelineRegime(cc, y) {
  const row = TIMELINES[cc]?.find(([until]) => y < until);
  return row ? { ...row[1] } : null;
}

/** Every country's era regime now: { [cc]: regime }. Colonies over periods. */
export function eraLayer(state) {
  const out = {};
  if (!state?.era || yearNow(state) >= PRESENT) return out;
  for (const p of PERIODS) if (p.active(state)) for (const cc of p.cc) out[cc] = { ...p.regime };
  const y = yearNow(state);
  for (const cc of Object.keys(TIMELINES)) if (!out[cc]) { const r = timelineRegime(cc, y); if (r) out[cc] = r; }
  // Everywhere else, the regime data (until a decade ago; then today's government).
  for (const cc of DATA_COUNTRIES) if (!out[cc] && !colonyStage(state, cc)) { const r = dataRegimeAt(cc, y); if (r) out[cc] = r; }
  for (const cc of Object.keys(COLONIES)) {
    const st = colonyStage(state, cc);
    if (!st) continue;
    if (st.ruler === 'RU' && out.RU?.kind === 'totalitarian') { out[cc] = { ...out.RU, name: `${st.name}, a Soviet republic ruled from Moscow` }; continue; }
    // A democracy's colonies had their own newspapers (censored in wartime and emergencies); an autocracy's printed what they were told.
    const freePress = !st.occupation && y >= 1900 && ['GB', 'FR', 'NL', 'US', 'DK', 'BE', 'AU', 'NZ', 'NO', 'SE'].includes(st.ruler) && !(y >= 1939 && y <= 1945);
    out[cc] = G({ kind: 'colony', name: `${st.name}, ruled from ${(st.rulers ?? [st.ruler]).map((r) => rulerCapital(r, y)).join(' and ')}`, elections: 'none', press: freePress ? 'free' : 'state', surveillance: 0.08, leader: st.leader ?? 'the Governor', colony: st.ruler });
  }
  // Your own city's state, where it wasn't yet (or no longer) the country's: Bavaria, the Two Sicilies, East Germany.
  const here = state.character?.countryId ?? 'US';
  const local = state.character?.regionId ? regionRegimeAt(state.character.regionId, y) : null;
  if (local) out[here] = local;
  return out;
}

/**
 * Subjects of an empire could settle in its heart: British subjects in Britain until the
 * Commonwealth Immigrants Act of 1962, Algerians in France until 1962, Portuguese colonial
 * nationals until 1975. The right lasts until then even after independence.
 */
export const SUBJECT_UNTIL = { GB: 1962, FR: 1962, PT: 1975, NL: 1955, BE: 1960, IT: 1950, JP: 1945, US: 1934 };
const SUBJECT_WORD = { GB: 'British subject', FR: 'French national', PT: 'Portuguese national', NL: 'Dutch subject', BE: 'Belgian colonial subject', IT: 'Italian colonial subject', JP: 'Japanese imperial subject', US: 'American national' };
export function subjectRight(state, to) {
  const y = yearNow(state);
  if (!state.era || y >= PRESENT || !(y < (SUBJECT_UNTIL[to] ?? 0))) return null;
  const born = state.migration?.birthCountry ?? state.character.countryId ?? 'US';
  const ruled = (COLONIES[born] ?? []).some((st) => st.ruler === to && (st.from ?? 0) <= y);
  return ruled ? `${SUBJECT_WORD[to]} (until ${SUBJECT_UNTIL[to]})` : null;
}


/* ------------------------------------------------------------------ */
/* Loose futures: what this world's future has brought (History.js)    */
/* ------------------------------------------------------------------ */

/** Has this future arrived? (Future events are recorded like past ones.) */
export const futureOn = (state, id) => Boolean(state?.era?.events?.[id]) && !state.era.events[id].skipped;

/** How exposed each line of work is to each wave of automation (extra yearly layoff risk). */
const AUTOMATION = {
  aiWave: { retail: 0.02, legalSupport: 0.05, accounting: 0.04, insurance: 0.04, interpreter: 0.07, marketing: 0.03, design: 0.03, journalism: 0.03, humanResources: 0.03, sales: 0.02, tech: 0.02, dataScience: 0.01, benefitsClaims: 0.04, corporate: 0.015, dispatch: 0.02 },
  selfDriving: { trucking: 0.08, logistics: 0.03, schoolBus: 0.05, transit: 0.04, paratransit: 0.05, railroad: 0.02 },
  humanoidRobots: { manufacturing: 0.06, logistics: 0.05, culinary: 0.04, retail: 0.03, caregiving: 0.02, agriculture: 0.03, hospitality: 0.03, welding: 0.03 },
  fusionPower: { oilGas: 0.08, petroleumEng: 0.05 },
};
/** Extra yearly layoff risk for a profession from the automation this world has had. */
export function automationRisk(state, professionId) {
  if (!state?.era) return 0;
  let r = 0;
  for (const [wave, table] of Object.entries(AUTOMATION)) if (futureOn(state, wave)) r += table[professionId] ?? 0;
  return r;
}
export const AUTOMATED_BY = (professionId) => Object.entries(AUTOMATION).filter(([, t]) => t[professionId]).map(([w]) => w);

/** Medicine pushes death back: background mortality falls after longevity breakthroughs. */
export function longevityFactor(state, age) {
  if (!state?.era) return 1;
  // In the past, adults died younger (life expectancy then and now, by country: HistoricalData).
  const y = yearNow(state);
  // The diseases of the day are rolled one by one now (health/PeriodHealth.js); the rest of the
  // past's excess deaths stays in this factor (about two-thirds of it).
  const cc = state.character?.countryId ?? 'US';
  const raw = y < PRESENT - 10 ? eraMortality(cc, y, age) : age < 15 ? 1 : presentGap(cc);
  // (Middle and old age carry more of it: the 19th century's adults who survived youth still died in
  // their early sixties, of chronic disease, accidents and work, more than of the named epidemics.)
  const past = 1 + (raw - 1) * (age >= 40 ? 1 : 0.65);
  if (age < 50) return past;
  return past * (futureOn(state, 'longevity') ? 0.75 : 1) * (futureOn(state, 'agingTherapy') ? 0.6 : 1);
}

/** The money of the day where you live (francs before the euro, the old peso, the Reichsmark). */
export function periodCurrency(cc, currency) {
  // Your city's own state had its own money (the gulden in Munich, the ducat in Naples; a new
  // state's, today).
  const s = ERA_STATE;
  if (s && cc === (s.character?.countryId ?? 'US') && s.character?.regionId) {
    const local = regionStateAt(s.character.regionId, ERA_YEAR ?? yearNow(s));
    if (local?.currency && currency) { const [code, symbol, name, perModern, fx] = local.currency; const c = { code, symbol, name, perUsd: perModern == null ? null : currency.perUsd * perModern, perModern, fx }; return ERA_YEAR >= PRESENT || ERA_YEAR == null ? { ...currency, code, symbol, name, perUsd: perModern == null ? currency.perUsd : currency.perUsd * perModern } : ofTheDay(c, currency); }
  }
  if (ERA_YEAR >= PRESENT) return currency;
  // Where the rates after 1914 are known, money of the day all the way to the present, not today's
  // value: a 1930 factory hand in Britain earns about £125 a year, not £9,000.
  const fx = ERA_YEAR >= 1914 && currency ? periodFxAt(PERIOD_FX[cc], ERA_YEAR) : null;
  // A year the series leaves blank (occupation, civil war, hyperinflation): today's value, in today's money.
  if (!fx && ERA_YEAR >= 1914 && currency && PERIOD_FX[cc]?.some(([y]) => y <= ERA_YEAR)) return currency;
  if (fx) {
    // Today's money is reckoned at purchasing power; the rates are market rates: scale the series so
    // last year's money of the day meets today's, and the rest of the century keeps its proportions.
    const last = periodFxAt(PERIOD_FX[cc], PRESENT - 1) * priceIndex(PRESENT - 1);
    const ppp = last && currency.perUsd ? currency.perUsd / last : 1;
    // In the money then in use (the Reichsmark, the old franc, the Australian pound), named as it was.
    const then = dataCurrency(cc, historyYear(cc, ERA_YEAR), currency) ?? currency;
    return { code: then.code ?? currency.code, symbol: then.symbol ?? currency.symbol, name: then.name ?? currency.name, perUsd: fx * priceIndex(ERA_YEAR) * ppp, ofTheDay: true };
  }
  const day = ofTheDay(dataCurrency(cc, historyYear(cc, ERA_YEAR), currency), currency);
  // Before 1914, the same scaling to today's purchasing-power money, so 1913 and 1914 agree.
  if (day?.ofTheDay && PERIOD_FX[cc] && currency?.perUsd) {
    const last = periodFxAt(PERIOD_FX[cc], PRESENT - 1) * priceIndex(PRESENT - 1);
    if (last) return { ...day, perUsd: day.perUsd * (currency.perUsd / last) };
  }
  return day;
}
/**
 * Money of the day: before 1914 (or where no fixed rate links an old currency to today's), today's
 * dollars are deflated to that year's prices and converted at the period exchange rate (the gold
 * parity), so a labourer's wage in 1850 Munich reads as a few hundred gulden, not tens of thousands.
 */
function ofTheDay(c, modern) {
  if (!c || c === modern) return c;
  if (c.fx != null && (ERA_YEAR < 1914 || c.perModern == null)) return { code: c.code, symbol: c.symbol, name: c.name, perUsd: c.fx * priceIndex(ERA_YEAR), ofTheDay: true };
  return c.perUsd == null ? modern : { code: c.code, symbol: c.symbol, name: c.name, perUsd: c.perUsd };
}
/** The money where you are is shown as it was then (prices of the day), not in today's value. */
export const moneyOfTheDay = (state) => Boolean(periodCurrency(state?.character?.countryId ?? 'US', { perUsd: 1 })?.ofTheDay);

/** Past a climate tipping point, weather disasters climb faster. */
export const climateTipped = (state) => futureOn(state, 'climateTipping');

/** Great-power tension makes every war likelier. */
export const tensionFactor = (state) => (futureOn(state, 'blocTension') && !futureOn(state, 'detente') ? 1.6 : 1);

/** Future work that needs its future (careers-future.js), and work the future closed. */
export function futureWorkBlock(state, profession) {
  const need = profession?.futureNeeds;
  if (need && !futureOn(state, need)) return 'Doesn\'t exist yet';
  return null;
}

/** Professions this life's world doesn't have at all: not yet invented, long gone, a future that never came, a colony's service where there's no colony. The job board hides them. */
/** The civilian careers inside the uniformed agencies (career/CivilianStaff.js). */
export const CIVILIAN_STAFF = ['policeStaff', 'communityOfficer', 'crimeScene', 'fireCivilian', 'defenseCivilian'];
export const isCivilianStaff = (p) => CIVILIAN_STAFF.includes(p?.template ?? p?.id) || CIVILIAN_STAFF.includes(p?.id);

export function eraHidden(state, p) {
  if (p.templateOnly) return true;
  const y = yearNow(state);
  const from = PROFESSION_FROM[p.id] ?? p.fromYear ?? PROFESSION_FROM[p.template];
  if (from && y < from) return true;
  if (untilHere(state, p) && y >= untilHere(state, p)) return true;
  if (forOthers(state, p)) return true;
  if (p.futureNeeds && !futureOn(state, p.futureNeeds)) return true;
  if (p.colonial && !colonialWorkOpen(state)) return true;
  // A colony's troops are soldiers: they enlist on the Military tab (world/ColonialForces.js).
  if (p.id === 'colonialTroops') return true;
  // A colony is policed by its own force (the Colonial Police), not by city departments.
  if (COLONY_POLICED.includes(p.template ?? p.id) && colonialHere(state)) return true;
  return false;
}
const COLONY_POLICED = ['police', 'sheriff', 'statePolice', 'transitPolice', 'airportPolice', 'universityPolice', 'gendarmerie'];

/* ------------------------------------------------------------------ */
/* Money then: amounts stay in today's dollars; this says what they were */
/* ------------------------------------------------------------------ */

/** Consumer prices by year (US CPI, 1982–84 = 100), loosely; 2026 ≈ 330. */
// US consumer prices (1982–84 = 100), with the 19th century's war inflations and long deflations
// (historical estimates, after the Minneapolis Fed and MeasuringWorth series).
const CPI = [[1800, 17], [1810, 17.5], [1814, 21.5], [1817, 18.5], [1820, 14.5], [1830, 12], [1837, 12.5], [1843, 9.5], [1850, 9.5], [1860, 10],
  [1865, 16.5], [1870, 13.5], [1879, 10], [1890, 9], [1896, 8.2], [1900, 8], [1910, 9.1], [1920, 20], [1930, 16.7], [1940, 14], [1950, 24.1], [1960, 29.6], [1970, 38.8], [1980, 82.4], [1990, 130.7], [2000, 172.2], [2010, 218.1], [2020, 258.8], [2026, 330]];
/** What today's dollar was worth in a given year (0.03 in 1930). */
export function priceIndex(year) {
  if (year >= PRESENT) return 1;
  if (year <= CPI[0][0]) return CPI[0][1] / 330;
  const i = CPI.findIndex(([y]) => y > year);
  const [y0, c0] = CPI[i - 1];
  const [y1, c1] = CPI[i];
  return (c0 + ((c1 - c0) * (year - y0)) / (y1 - y0)) / 330;
}
/** An amount in the money of the year you're living in, or null today. */
/**
 * An amount in US dollars of the day (American price index). Only meaningful in American lives:
 * elsewhere the local currency of the day had its own history (and, often, its own currency), so
 * it's not shown.
 */
/** "$41,000/yr (about $1,640 in 1925 money)": a yearly amount for offers and posts, in the money of the day too. */
export const yearlyPay = (state, amount) => { const d = periodDollars(state, amount); return `$${Math.round(amount).toLocaleString()}/yr${d != null ? ` (about $${d.toLocaleString()} in ${yearNow(state)} money)` : ''}`; };
/** The same, with no state to hand (offers built away from the engine): the era being played. */
export const yearlyPayNow = (amount) => { const y = ERA_YEAR; const us = (getEraState()?.character?.countryId ?? 'US') === 'US'; return `$${Math.round(amount).toLocaleString()}/yr${y < PRESENT && us ? ` (about $${Math.round(amount * priceIndex(y)).toLocaleString()} in ${y} money)` : ''}`; };
export const periodDollars = (state, amount) => (yearNow(state) < PRESENT - 25 && (state.character?.countryId ?? 'US') === 'US' ? Math.round(amount * priceIndex(yearNow(state))) : null);


/* ------------------------------------------------------------------ */
/* Licences and certifications: when each existed (loosely, US dates)  */
/* ------------------------------------------------------------------ */

/**
 * A credential can exist years before employers ask for it: driving licences were issued from the
 * 1910s, but nobody hired a policeman, a postman or a lorry driver on condition of one until the
 * licence was universal. Before these years a job doesn't require it.
 */
// Credentials that existed long before a job could insist on them: board certification for every
// attending, welder and radiographer certificates, probation and fire-inspector certification.
const REQUIRED_FROM = { driverLicense: 1950, learnerPermit: 1950, motorcycle: 1960, boardCertified: 1990, awsWelder: 1990, probationCert: 1980, fireInspector: 1985, arrt: 1975, languageProficiency: 1960,
  pe: 1950, cpa: 1920, architectLicense: 1930, rn: 1920,
  supervisorCourse: 1975, commandCollege: 1985, post: 1970, postReserve: 1975, buildingInspector: 1995, ff1: 1980, ff2: 1985, fireOfficer1: 1980, fireOfficer2: 1985 };
/** Does a job in this year require this credential? */
export const credentialRequired = (state, id) => credentialExists(state, id) && !(REQUIRED_FROM[id] > yearNow(state));
/** Civil-service entrance exams: Britain from 1870 (Northcote–Trevelyan), the US federal service from 1883 (Pendleton), cities and states from about 1900. Before, jobs went by patronage. */
const EXAM_FROM = { municipal: 1900, publicSafety: 1900, state: 1905, federal: 1883, foreignService: 1924 };
export const examRequired = (state, examId) => {
  const y = yearNow(state);
  if ((state.character.countryId ?? 'US') === 'GB' && examId !== 'foreignService') return y >= 1870;
  return !(EXAM_FROM[examId] > y);
};
export const CREDENTIAL_FROM = {
  // State licensing boards for doctors were general by about 1900; funeral directors were licensed from 1894 (Virginia).
  medicalLicense: 1900, funeralDirectorLicense: 1900,
  learnerPermit: 1930, driverLicense: 1910, motorcycle: 1920, cdlA: 1986, cdlB: 1986, passengerEndorsement: 1986, schoolBusEndorsement: 1986, hazmatEndorsement: 1986,
  studentPilot: 1927, privatePilot: 1927, instrumentRating: 1932, commercialPilot: 1927, cfi: 1930, atp: 1938, firstClassMedical: 1926, typeRating: 1960,
  cna: 1987, emr: 1995, evoc: 1980, emt: 1970, paramedic: 1972, np: 1965, boardCertified: 1917, ccrn: 1975, crnaLicense: 1956, ccp: 1990, flightParamedic: 1985,
  rnSpecialty: 1975, cen: 1980, cnor: 1979, rncOb: 1980, cpn: 1990, ocn: 1986, pccn: 2004, cmsrn: 1995, pmhn: 1975, bcps: 1997, ocs: 1985, cht: 1980, arrtCt: 1995, arrtMr: 1995,
  rdms: 1975, nrcpn: 1990, caqPa: 2011, paLicense: 1970, acls: 1974, rrt: 1969, rdn: 1969, otLicense: 1975, cccSlp: 1952, ptLicense: 1925, dcLicense: 1925, arrt: 1922, rdh: 1915,
  ff1: 1975, ff2: 1975, hazmatOps: 1980, driverOperator: 1975, cem: 1993, fireOfficer1: 1975, fireOfficer2: 1975, fireInspector: 1960, arff: 1970,
  postReserve: 1965, post: 1959, correctionsAcademy: 1970, fto: 1972, cit: 1988, trafficEnforcement: 1950, firearmsInstructor: 1950, supervisorCourse: 1950, commandCollege: 1960,
  fletc: 1970, fbiAcademy: 1935, deaAcademy: 1973, cbpAcademy: 2003, tsaCert: 2002, k9Handler: 1960, apco: 1980, probationCert: 1960, forensicCert: 1975,
  epa608: 1993, awsWelder: 1940, ase: 1972, journeymanLineman: 1940, atcCert: 1936, soaASA: 1949, soaFSA: 1949, sesCert: 1979, rehs: 1970, cph: 2008,
  nccco: 1996, h2s: 1980, wellControl: 1980, fishingMaster: 1950, railOperatorCert: 1990, conductorCert: 2012, locomotiveEngineer: 1991,
  guardCard: 1975, armedGuard: 1975, execProtection: 1980, piLicense: 1920, bailAgent: 1960, wildlandFF2: 1975, wildlandFF1: 1975, boatCrew: 1950, coxswain: 1950,
  wfr: 1985, landNav: 1950, ropeRescue: 1985, swiftwater: 1990, avalanche: 1980, ics300: 2005, paralegalCP: 1976, fe: 1965, pe: 1907, realEstate: 1919, brokerLicense: 1919,
  lcsw: 1970, insuranceProducer: 1920, journeymanElectrician: 1910, masterElectrician: 1910, cosmetologyLicense: 1930, oshaSafety: 1971, series7: 1974, series66: 1999,
  pmp: 1984, sixSigmaGreen: 1990, sixSigmaBlack: 1990, leadershipProgram: 1960, awsCert: 2013, cissp: 1994, languageProficiency: 1955, cgfm: 1994, aicp: 1978,
  buildingInspector: 1960, faCertificate: 2004, twic: 2007, stcw: 1984, mmc: 2009, servSafe: 1990, alcoholServer: 1985, acfChef: 1976, cha: 1980, cpm: 1970,
  adminCert: 1960, nationalBoard: 1994, ptoe: 1996, cfa: 1963, shrm: 1997, securityPlus: 2002, hazwoper: 1990, flagger: 1980, courtManager: 1970, lpc: 1976,
  psychLicense: 1950, pls: 1950, nabcep: 2003, courtInterpreter: 1978, sagAftra: 1933, cpt: 1990, forklift: 1999, cda: 1975, waterOperator: 1975, animalControlCert: 1980, drone: 2016,
};
/** Licences of their day, abolished or replaced later (the Board of Trade certificates gave way to STCW, the chauffeur's licence to the ordinary one). */
export const CREDENTIAL_UNTIL = {
  indentures: 1970, hackneyLicence: 1930, chauffeurLicence: 1965, mateCertificate: 1984, mastersCertificate: 1984, wirelessOperator: 1995, telegraphist: 1975,
  shotfirer: 1995, mineManager: 1995, apothecary: 1907, teachersCertificate: 1975, pitmanShorthand: 1995, publican: 2005, dockRegistration: 1989,
};
Object.assign(CREDENTIAL_FROM, {
  indentures: 1800, hackneyLicence: 1838, chauffeurLicence: 1903, mateCertificate: 1850, mastersCertificate: 1850, wirelessOperator: 1912, telegraphist: 1850,
  shotfirer: 1872, mineManager: 1872, apothecary: 1815, midwife: 1902, teachersCertificate: 1846, pitmanShorthand: 1870, pedlar: 1871, publican: 1800, dockRegistration: 1947,
});
/** Did this licence or certification exist in the year you're living in? */
// Licences of the nineteenth century, by the first law that made them: certified public accountants
// (New York, 1896), dentists (Alabama 1868; Britain's Dentists Act 1878), chemists (the Pharmacy Act,
// 1868), vets (1881), architects (Illinois, 1897), masters' and mates' certificates of competency
// (1851) and engineers' (1862), teachers' certificates (1846), union cards (carpenters 1881,
// ironworkers 1896, plumbers 1889).
Object.assign(CREDENTIAL_FROM, { cpa: 1896, dentalLicense: 1868, pharmacistLicense: 1868, vetLicense: 1881, architectLicense: 1897,
  mateLicense: 1851, chiefMateLicense: 1851, masterLicense: 1851, engineerLicense: 1862, chiefEngineerLicense: 1862, teachingCert: 1846,
  journeymanCarpenter: 1881, ironworkerCard: 1896, journeymanPlumber: 1889, journeymanLineman: 1891 });
/**
 * When an employer or a board first insisted on a qualification (not when it was first offered):
 * before that the work was learned on the job, and the post went to someone older instead.
 */
export const PROGRAM_REQUIRED_FROM = {
  jd: 1950, md: 1910, do: 1910, dds: 1900, dvm: 1920, pharmd: 2000, od: 1970, dc: 1970, dpt: 2015, paMaster: 2005, crnaProgram: 2000,
  phd: 1950, mot: 2007, slpMaster: 1965, psyd: 1950, mph: 1950, msw: 1955, mls: 1951, counselingMaster: 1976, dieteticsMS: 2024, msAccounting: 2000, mba: 1975, mpa: 1975,
  paralegal: 1980, teacherPrep: 1930, culinaryArts: 2100, cosmetologySchool: 1930, mortuaryScience: 1940, maritimeAcademy: 1990,
  electricalTech: 2100, plumbingTech: 2100, hvacTech: 2100, weldingTech: 2100, autoTech: 2100, machinistTech: 2100, linemanSchool: 2100,
  radiologyTech: 1975, respiratoryTech: 1980, dentalHygieneProgram: 1950, solarTech: 2100, interpreterCert: 1980, seminary: 1950, premedPostbacc: 2100,
};
/** A bare degree level, asked for by employers in general: bachelor's after the post-war boom, master's later. */
export const LEVEL_REQUIRED_FROM = { associate: 1975, bachelor: 1950, master: 1970, professional: 1910, doctorate: 1920, phd: 1920 };
/**
 * The education a job could ask for in this year: null if it couldn't (the work was learned on the
 * job), or the requirement with majors that didn't exist yet dropped (any degree did).
 */
export function educationAskedFor(state, req) {
  if (!req) return null;
  if (yearNow(state) >= PRESENT) return req;
  const y = yearNow(state);
  if (req.anyOf) {
    const alts = req.anyOf.map((r) => educationAskedFor(state, r));
    return alts.some((a) => a === null) ? null : { ...req, anyOf: alts };
  }
  if (req.program && PROGRAM_REQUIRED_FROM[req.program] > y) return null;
  if (!req.program && LEVEL_REQUIRED_FROM[req.level] > y) return null;
  if (req.majors?.length) {
    const majors = req.majors.filter((m) => !(MAJOR_FROM[m] > y));
    if (majors.length !== req.majors.length) return { ...req, majors: majors.length ? majors : undefined };
  }
  return req;
}
export const credentialExists = (state, id) => !(CREDENTIAL_FROM[id] > yearNow(state)) && !(CREDENTIAL_UNTIL[id] <= yearNow(state));
/** Before the 1940s most working people had left school at 14: a high-school diploma wasn't asked for. */
export const diplomaExpected = (state) => yearNow(state) >= 1945;
/** Before 1900 jobs and licences asked for no degree (apprenticeship, reading law, patronage). */
export const DEGREES_FROM = 1900;
export const degreesOptional = (state) => yearNow(state) < DEGREES_FROM;

/* ------------------------------------------------------------------ */
/* Schools and universities by era                                     */
/* ------------------------------------------------------------------ */

/** Kinds of school that came later (K12 types; university types). */
export const SCHOOL_FROM = { magnet: 1970, charter: 1991, online: 1998, community: 1920 };
/** Why this school or university isn't open to you in this year, or null. */
export function eraStudyBlock(state, { schoolType, uni } = {}) {
  const y = yearNow(state);
  if (y >= PRESENT) return null;
  const t = schoolType ?? uni?.type;
  if (SCHOOL_FROM[t] > y) return `No ${t === 'community' ? 'community colleges' : `${t} schools`} yet (from about ${SCHOOL_FROM[t]})`;
  if (uni && state.character.gender === 'female') { const g = UNI_GATE ? UNI_GATE(state) : y < 1870 ? 'Universities don\'t admit women yet' : null; if (g) return g; }
  return null;
}
/** The age most children left school in this year (14 before the 1940s; 12 before the 1880s). */
// The place's own laws register themselves (education/SchoolingOfTheDay.js); Eras stays a leaf.
let LEAVING_HERE = null;
let UNI_GATE = null;
export const setLeavingAge = (fn) => { LEAVING_HERE = fn; };
export const setUniversityGate = (fn) => { UNI_GATE = fn; };
export const leavingAge = (state) => (LEAVING_HERE ? LEAVING_HERE(state) : yearNow(state) < 1880 ? 12 : yearNow(state) < 1945 ? 14 : null);
/** The GI Bill (1944) and federal student loans (1958). */
/** A veterans' education benefit: a law passed after a war where the world runs itself, 1944 on history's dates. */
export const giBillExists = (state) => (state.industry && (state.industry.mode ?? 'emergent') === 'emergent' ? statuteIn(state, 'veteransBenefits', state.character?.countryId ?? 'US') : yearNow(state) >= 1944);
/**
 * Student loan schemes and the year each began (approximate): the National Defense Student Loans of 1958
 * in America; Canada Student Loans 1964; Sweden's CSN 1965; Finland 1969; BAfoeG (half loan) 1971; Britain's
 * maintenance loans 1990 (fee loans from 2006); Australia's HECS 1989; New Zealand 1992; the Netherlands
 * 1986; Japan's scholarship loans 1943; Korea 1975; India's bank education loans 2001. Elsewhere, about
 * 2000. Before a scheme, nobody lent students money: family, a job and a scholarship paid.
 */
export const STUDENT_LOANS_FROM = { US: 1958, CA: 1964, SE: 1965, NO: 1947, DK: 1970, FI: 1969, DE: 1971, AT: 1971, GB: 1990, IE: 1990, AU: 1989, NZ: 1992, NL: 1986, JP: 1943, KR: 1975, IN: 2001, FR: 2000, IT: 2000, ES: 2000 };
export const studentLoansExist = (state, cc = state?.character?.countryId ?? 'US') => yearNow(state) >= (STUDENT_LOANS_FROM[cc] ?? 2000);
/**
 * University fees of their day against today's, in real terms (so wages of the day can pay them).
 * America: public in-state tuition was about a fifth of today's in real terms in the 1960s, a quarter in
 * 1980, two-fifths in 1990, half in 2000; private colleges about two-fifths in 1970, three-fifths in 1990
 * (College Board series, rounded). Britain: free from 1962 (and grants paid most fees before) to 1998,
 * then 1,000 pounds, 3,000 from 2006 and 9,000 from 2012. Australia: free 1974-88. Elsewhere fees are
 * taken as today's share of wages. Approximate.
 */
export function tuitionEraFactor(state, isPublic = true, cc = state?.character?.countryId ?? 'US') {
  const y = yearNow(state);
  const step = (rows) => rows.find(([until]) => y < until)?.[1] ?? 1;
  if (cc === 'US') return isPublic ? step([[1975, 0.2], [1985, 0.26], [1995, 0.38], [2005, 0.5], [2012, 0.8]]) : step([[1975, 0.38], [1985, 0.4], [1995, 0.6], [2005, 0.78], [2012, 0.88]]);
  if (cc === 'GB') return step([[1998, 0], [2006, 0.11], [2012, 0.35]]);
  if (cc === 'AU') return y >= 1974 && y < 1989 ? 0 : 1;
  return 1;
}

/* ------------------------------------------------------------------ */
/* Ranks and titles of their time                                      */
/* ------------------------------------------------------------------ */

/** The year of the life being played, for code that has no state to hand (rank tables, job titles). Set by History. */
let ERA_YEAR = PRESENT;
export const setEraYear = (y) => { ERA_YEAR = y ?? PRESENT; setDataYear(ERA_YEAR < PRESENT ? ERA_YEAR : 9999); };
export const eraYear = () => ERA_YEAR;

/** Job titles as they were: [pattern, replacement, until]. */
const OLD_TITLES = [
  // British police recruits were probationer constables until the student-officer scheme of the mid-2000s.
  [/^Student (Officer|Police Constable)$/, 'Probationer Constable', 2006],
  [/\bAccountant\b/, 'Bookkeeper', 1880], [/\bPharmacist\b/, 'Apothecary', 1870], [/\bReal Estate Agent\b/, 'Land Agent', 1900], [/\bVeterinarian\b/, 'Horse Doctor', 1880],
  [/\bPsychiatrist\b/, 'Alienist', 1920], [/\bSocial Worker\b/, 'Almoner', 1930], [/\bChef\b(?! de)/, 'Cook', 1900], [/\bTruck Driver\b/, 'Carter', 1920], [/\bBus Driver\b/, 'Omnibus Driver', 1930],
  [/\bSales Associate\b/, 'Shop Assistant', 1980], [/\bCashier\b/, 'Shop Clerk', 1920], [/\bPhotographer\b/, 'Daguerreotypist', 1860], [/\bNurse Practitioner\b/, 'Nurse', 1970],
  [/\bTeacher\b/, 'Schoolteacher', 1900],
  // Trades and grades the ladders name in today's terms.
  [/\bCNC Machinist\b/, 'Machinist', 1975], [/\bCNC Programmer\b/, 'Toolmaker', 1975], [/\bCertified Pharmacy Technician\b/, 'Senior Dispenser', 1975], [/\bPharmacy Technician\b/, "Dispenser", 1975],
  [/\bCertified Registered Nurse Anesthetist\b/, 'Nurse Anaesthetist', 1956], [/\bNurse Anaesthetist\b/, 'Theatre Sister', 1920], [/\bRegistered Nurse\b/, 'Trained Nurse', 1920],
  [/\bLube Technician\b/, 'Garage Hand', 1960], [/\bIT Support Technician\b/, 'Office Machine Mechanic', 1980], [/\bData Entry Clerk\b/, 'Clerk', 1965],
  [/\bSurvey Technician\b/, "Surveyor's Assistant", 1960], [/\bVisual Merchandiser\b/, 'Window Dresser', 1960], [/\bAssistant Store Manager\b/, 'Head Shopman', 1900], [/\bStore Manager\b/, 'Shopkeeper', 1900], [/\bInstrument Operator\b/, 'Chainman', 1920],
  // Uniformed civilian ladders (tools/ranks-civil.mjs): prisons, jails, marshals, troopers, wardens.
  [/\bSenior Patrol Officer\b/, 'Senior Patrolman', 1975], [/\bCriminal Investigator\b/, 'Detective', 1970], [/\bMajor Crimes Investigator\b/, 'Senior Detective', 1970],
  [/\bof Corrections\b/, 'of Prisons', 1970], [/\bSenior Correctional Officer\b/, 'Senior Guard', 1970], [/\bCorrectional Officer\b/, 'Prison Guard', 1970], [/\bCorrections\b/, 'Prison', 1970],
  [/\bGang Intelligence Officer\b/, 'Security Officer', 1980], [/\bClassification Specialist\b/, 'Records Clerk', 1960], [/\bReentry Program Coordinator\b/, 'Discharge Officer', 1990],
  [/\bComplex Warden\b/, 'Senior Warden', 1990], [/\b(Regional Deputy|Deputy Regional) Director\b/, 'Deputy Superintendent of Prisons', 1960], [/\bSentence Manager\b/, 'Welfare Officer', 2000], [/\bSecurity Intelligence Officer\b/, 'Security Officer', 1985],
  [/\bSenior Detention Officer\b/, 'Head Jailer', 1975], [/\bDetention Officer\b/, 'Jailer', 1975], [/\bDetention (Sergeant|Lieutenant|Major)\b/, 'Jail $1', 1975],
  [/\bCourt Security Deputy\b/, 'Court Bailiff', 1980], [/\bFugitive (Task Force|Squad) Inspector\b/, 'Fugitive Deputy', 1980], [/\bFugitive Squad Officer\b/, 'Warrant Officer', 1980],
  [/\bBORTAC Tactical Unit Agent\b/, 'Mounted Patrol Inspector', 1984], [/\bBorder Patrol Agent\b/, 'Patrol Inspector', 1970], [/\bPatrol Agent\b/, 'Patrol Inspector', 1970], [/\bBorder Tactical Team Officer\b/, 'Rummage Officer', 1985],
  [/\bBehaviou?ral Analyst\b/, 'Detective Inspector', 1972], [/\bWildlife Crimes? Investigator\b/, 'Game Inspector', 1970], [/\bWarden Pilot\b/, 'Mounted Warden', 1950],
  [/\bHelitack Captain\b/, 'Lookout Captain', 1960], [/\bHeavy Fire Equipment Operator \(dozer\)/, 'Fire Crew Teamster', 1940], [/\bFire Watch Technician\b/, 'Fire Watchman', 1980],
  [/\bRecruit \(AFP College\)/, 'Recruit', 1979], [/\bSenior Federal Agent\b/, 'Detective Senior Constable', 1979], [/\bFederal Agent\b/, 'Detective Constable', 1979],
  [/\bBorder Officer\b/, 'Customs Officer', 2008], [/\bBorder Supervisor\b/, 'Customs Supervisor', 2008], [/\bDirector of Compliance\b/, 'Chief Fisheries Inspector', 1985],
  [/\bHeavy Equipment Operator\b/, 'Steam Roller Driver', 1930], [/\bSteam Roller Driver\b/, 'Teamster', 1880], [/\bChief Building Official\b/, 'Building Inspector', 1970],
  [/\bPolice Officer\b/, 'Patrolman', 1975], [/\bPolice Recruit\b/, 'Probationary Patrolman', 1975], [/\bFirefighter\b/, 'Fireman', 1975],
  [/\bFlight Attendant\b/, 'Stewardess', 1975], [/\bCDL Driver Trainee\b/, 'Driver\'s Mate', 1986], [/\bCDL /, '', 1986], [/\bPatrolman\b/, 'Constable', 1890], [/\bProbationary Patrolman\b/, 'Probationary Constable', 1890], [/\bServer\b/, 'Waiter', 1990], [/\bMail Carrier\b/, 'Mailman', 1980], [/\bLetter Carrier\b/, 'Postman', 1980],
  [/\bChief Executive Officer\b/, 'Managing Director', 1975], [/\bAdministrative Assistant\b/, 'Secretary', 1985],
  [/\bChairperson\b/, 'Chairman', 1985], [/\bEMT\b/, 'Ambulance Attendant', 1970], [/\bParamedic\b/, 'Ambulance Driver', 1970], [/\bSoftware Engineer\b/, 'Programmer', 1985],
  [/\bHuman Resources\b/, 'Personnel', 1985], [/\bCustodian\b/, 'Janitor', 1990], [/\bNursing Assistant\b/, 'Orderly', 1987],
];
/** A job title in the words of its year. */
/** Ladders that name a women's and a men's post on one rung ("Housemaid / Footman"): each person gets their own. */
const GENDERED_RUNGS = new Set(['Scullery Maid / Hall Boy', 'Kitchen Maid / Boot Boy', 'Housemaid / Footman', 'Head Housemaid / First Footman', 'Lady\'s Maid / Valet', 'Cook / Under-Butler', 'Housekeeper / Butler']);
export function genderedTitle(title, gender) {
  if (!GENDERED_RUNGS.has(title) || !gender) return title;
  const [f, m] = title.split(' / ');
  return gender === 'female' ? f : m;
}
/** The multi-word titles of OLD_TITLES, safe to apply to whole pages too. */
const OLD_MULTI = OLD_TITLES.filter(([re]) => re.source.includes(' ')).map(([re, old, until]) => [new RegExp(re.source, 'g'), old, until]);
/** Whole-title rungs (world/PeriodRungs.js): only where the title stands alone, not inside a longer one. */
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RUNG_RES = PERIOD_RUNGS.map(([modern, old, until]) => [new RegExp(`(?<!\\b(?!(?:Needs|Requires|Entry|Earn|Hold|Get|Take|Apply|Seek|Pass|Become|Renew|Holds|Without|No)\\b)[A-Z][\\w'&;-]* )(?<![\\w'])${esc(modern).replace(/&/g, '(?:&|&amp;|\\u0001)').replace(/'/g, "(?:'|&#39;)")}(?! [A-Z(&\\u0001])(?![\\w'])`, 'g'), old, until, modern]);
const rungRe = (modern) => new RegExp(`(?<!\\b(?!(?:Needs|Requires|Entry|Earn|Hold|Get|Take|Apply|Seek|Pass|Become|Renew|Holds|Without|No)\\b)[A-Z][\\w'&;-]* )(?<![\\w'])${esc(modern).replace(/&/g, '(?:&|&amp;|\\u0001)').replace(/'/g, "(?:'|&#39;)")}(?! [A-Z(&\\u0001])(?![\\w'])`, 'g');
const PROF_RES = Object.fromEntries(Object.entries(PROFESSION_RUNGS).map(([id, list]) => [id, list.map(([modern, old, until]) => [rungRe(modern), old, until])]));
// A country's row may also say from when the old name held ([modern, old, until, from]).
// …and, as a fifth, the states (Länder) it holds in: the Volkspolizei's ranks only in the East.
const COUNTRY_RES = Object.fromEntries(Object.entries(COUNTRY_RUNGS).map(([cc, list]) => [cc, list.map(([modern, old, until, from = 0, states = null, profs = null]) => [rungRe(modern), old, until, from, states, profs])]));
/** A country's rows, then those that hold everywhere but in the United States ('*': the airline pilots' ranks). */
const RES_OF = {};
const resOf = (cc) => (cc === 'US' ? COUNTRY_RES.US ?? [] : (RES_OF[cc] ??= [...(COUNTRY_RES[cc] ?? []), ...(COUNTRY_RES['*'] ?? [])]));
/** A country's row scoped to some careers holds only for them. */
const forProf = (profs, professionId) => !profs || profs.includes(String(professionId ?? '').replace(/^[a-z]{2}_/, ''));
const inStates = (states) => { if (!states) return true; try { return states.includes(stateIdHook.of(getEraState())); } catch { return false; } };
/** Country names that hold in every year (the present included). */
/**
 * A regex replacement that first checks, cheaply, that the text holds the words the pattern can't
 * match without (its longest plain run outside any group or alternative). Hundreds of period
 * renames run over every rendered page; almost none match, and a substring test is far cheaper
 * than a regex scan.
 */
const NEEDS = new WeakMap();
function needOf(re) {
  if (NEEDS.has(re)) return NEEDS.get(re);
  let need = null;
  const src = re.source;
  if (!re.flags.includes('i') && !/(^|[^\\])\|/.test(src)) {
    let depth = 0; let run = ''; let best = '';
    const end = () => { if (run.length > best.length) best = run; run = ''; };
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (ch === '\\') {
        const nx = src[i + 1] ?? '';
        if (depth === 0 && /[.\-'’&/()\[\]?*+]/.test(nx) && !/[?*{]/.test(src[i + 2] ?? '')) { run += nx; i += 1; continue; }
        end(); i += 1; continue;
      }
      if (ch === '(' || ch === '[') { end(); depth += 1; continue; }
      if (ch === ')' || ch === ']') { depth = Math.max(0, depth - 1); end(); continue; }
      if (depth > 0) continue;
      if (/[?*{]/.test(ch)) { run = run.slice(0, -1); end(); continue; }
      if (/[.^$+]/.test(ch)) { end(); continue; }
      run += ch;
    }
    end();
    need = best.length >= 3 ? best : null;
  }
  NEEDS.set(re, need);
  return need;
}
let PREFILTER = true;
/** Tests compare output with the shortcut off. */
export const setRenamePrefilter = (on) => { PREFILTER = on; };
const rep = (t, re, to) => { const need = PREFILTER ? needOf(re) : null; return need && !t.includes(need) ? t : t.replace(re, to); };
function countryRungs(t, professionId = null) {
  for (const [re, old, until, , , profs] of resOf(getEraState()?.character?.countryId ?? 'US')) if (until >= 9999 && forProf(profs, professionId)) t = rep(t, re, old);
  return t;
}
function periodRungs(t, professionId = null) {
  for (const [re, old, until] of PROF_RES[professionId] ?? []) if (ERA_YEAR < until) t = rep(t, re, old);
  for (const [re, old, until, from, states, profs] of resOf(getEraState()?.character?.countryId ?? 'US')) if (ERA_YEAR < until && ERA_YEAR >= from && inStates(states) && forProf(profs, professionId)) t = rep(t, re, old);
  for (const [re, old, until] of RUNG_RES) if (ERA_YEAR < until) t = rep(t, re, old);
  return t;
}
/**
 * Women in the police before integration: America's police matrons (from the 1880s) and policewomen
 * (to the 1970s); Britain's and the Commonwealth's Woman Police Constables and Sergeants (to 1999).
 */
const WOMEN_POLICE_PROFESSIONS = /^(?:[a-z]{2}_)?(police|sheriff|statePolice|transitPolice|airportPolice|universityPolice)$/;
function womensPoliceTitle(title, gender, professionId) {
  if (gender !== 'female' || !WOMEN_POLICE_PROFESSIONS.test(professionId ?? '')) return title;
  const cc = getEraState()?.character?.countryId ?? 'US';
  if (['GB', 'IE', 'AU', 'NZ'].includes(cc) && ERA_YEAR < 1999) return title.replace(/^(?:Probationer |Student )?Police Constable\b/, 'Woman Police Constable').replace(/^Sergeant$/, 'Woman Police Sergeant').replace(/^Inspector$/, 'Woman Police Inspector');
  if (cc === 'US' && ERA_YEAR < 1975) return title.replace(/^Police Officer$/, ERA_YEAR < 1910 ? 'Police Matron' : 'Policewoman').replace(/^Police Recruit$/, ERA_YEAR < 1910 ? 'Assistant Matron' : 'Policewoman (probationary)');
  return title;
}
export function periodTitle(title, gender = getEraState()?.character?.gender, professionId = null) {
  if (!title) return title;
  title = genderedTitle(title, gender);
  title = womensPoliceTitle(title, gender, professionId);
  if (ERA_YEAR >= PRESENT) return countryRungs(title, professionId);
  let t = periodRungs(title, professionId);
  for (const [re, old, until] of OLD_TITLES) if (ERA_YEAR < until) t = rep(t, re, old);
  return t;
}

/** Military ranks as they were (US forces especially changed): [nation|'*', branch, track, index, title, until]. */
const OLD_RANKS = [
  // The United States: no admirals before 1862, no lieutenant-generals between Washington and Grant.
  ['US', 'navy', 'officer', 4, 'Master Commandant', 1838], ['US', 'navy', 'officer', 0, 'Passed Midshipman', 1862], ['US', 'navy', 'officer', 3, 'Lieutenant', 1862],
  ['US', 'navy', 'officer', 7, 'Flag Officer', 1862], ['US', 'navy', 'officer', 8, 'Flag Officer', 1864], ['US', 'navy', 'officer', 9, 'Flag Officer', 1866], ['US', 'navy', 'officer', 1, 'Master', 1883],
  ['US', 'army', 'officer', 8, 'Major General', 1864], ['US', 'army', 'officer', 9, 'Major General', 1866], ['US', 'army', 'enlisted', 2, 'Private', 1920],
  ['US', 'marines', 'enlisted', 1, 'Private', 1958], ['US', 'marines', 'enlisted', 2, 'Private First Class', 1958], ['US', 'marines', 'officer', 9, 'Major General', 1945],
  // Britain: ensigns until 1871, brigadier-generals until 1922, colour-sergeants before warrant officers.
  ['GB', 'army', 'officer', 0, 'Ensign', 1871], ['GB', 'army', 'officer', 0, 'Sub-Lieutenant', 1877], ['GB', 'army', 'officer', 6, 'Brigadier-General', 1922], ['GB', 'army', 'officer', 6, 'Colonel-Commandant', 1928],
  ['GB', 'army', 'enlisted', 6, 'Sergeant Major', 1881], ['GB', 'army', 'enlisted', 5, 'Colour Sergeant', 1915], 
  ['GB', 'navy', 'officer', 1, 'Mate', 1861], ['GB', 'navy', 'enlisted', 0, 'Ordinary Seaman', 1999], ['GB', 'navy', 'enlisted', 1, 'Able Seaman', 1999], ['GB', 'navy', 'enlisted', 2, 'Leading Seaman', 1999],
   ['GB', 'navy', 'enlisted', 5, 'Chief Petty Officer', 2004],
  // Russia: the Tsar's army, the Red Army's commanders without ranks, the commanders' ranks of 1935–40.
  ['RU', 'army', 'officer', 0, 'Praporshchik (Ensign)', 1917], ['RU', 'army', 'officer', 1, 'Podporuchik', 1917], ['RU', 'army', 'officer', 2, 'Poruchik', 1917], ['RU', 'army', 'officer', 3, 'Shtabs-Kapitan', 1917],
  ['RU', 'army', 'officer', 4, 'Major', 1884], ['RU', 'army', 'officer', 4, 'Kapitan', 1917], ['RU', 'army', 'officer', 5, 'Podpolkovnik', 1917], ['RU', 'army', 'officer', 6, 'Polkovnik', 1917],
  ['RU', 'army', 'officer', 7, 'General-Major', 1917], ['RU', 'army', 'officer', 8, 'General-Leytenant', 1917], ['RU', 'army', 'officer', 9, 'General of Infantry', 1917],
  ['RU', 'army', 'enlisted', 0, 'Ryadovoy', 1917], ['RU', 'army', 'enlisted', 1, 'Yefreytor', 1917], ['RU', 'army', 'enlisted', 2, 'Junior Unter-Ofitser', 1917], ['RU', 'army', 'enlisted', 3, 'Senior Unter-Ofitser', 1917],
  ['RU', 'army', 'enlisted', 4, 'Feldfebel', 1917], ['RU', 'army', 'enlisted', 5, 'Podpraporshchik', 1917], ['RU', 'army', 'enlisted', 6, 'Zauryad-Praporshchik', 1917],
  ['RU', 'army', 'officer', 0, 'Komvzvoda (Platoon Commander)', 1935], ['RU', 'army', 'officer', 1, 'Komvzvoda (Platoon Commander)', 1935], ['RU', 'army', 'officer', 2, 'Pomkomroty (Deputy Company Commander)', 1935],
  ['RU', 'army', 'officer', 3, 'Komroty (Company Commander)', 1935], ['RU', 'army', 'officer', 4, 'Kombat (Battalion Commander)', 1935], ['RU', 'army', 'officer', 5, 'Pomkompolka (Deputy Regimental Commander)', 1935],
  ['RU', 'army', 'officer', 6, 'Kompolka (Regimental Commander)', 1935], ['RU', 'army', 'officer', 7, 'Kombrig', 1940], ['RU', 'army', 'officer', 8, 'Komdiv', 1940], ['RU', 'army', 'officer', 9, 'Komkor', 1940],
  ['RU', 'army', 'officer', 0, 'Lieutenant', 1937], ['RU', 'army', 'officer', 5, 'Major', 1939],
  ['RU', 'army', 'enlisted', 0, 'Krasnoarmeyets (Red Army Man)', 1946], ['RU', 'army', 'enlisted', 1, 'Krasnoarmeyets (Red Army Man)', 1940], ['RU', 'army', 'enlisted', 2, 'Otdelyonny (Section Leader)', 1940],
  ['RU', 'army', 'enlisted', 3, 'Pomkomvzvoda (Deputy Platoon Leader)', 1940], ['RU', 'army', 'enlisted', 6, 'Starshina', 1972], ['RU', 'army', 'enlisted', 7, 'Starshina', 1981], ['RU', 'army', 'enlisted', 8, 'Starshina', 1981],
  // Germany: no brigadier-generals before the Bundeswehr; a general "of the infantry" and a Generaloberst.
  ['DE', 'army', 'officer', 6, 'Generalmajor', 1956], ['DE', 'army', 'officer', 7, 'Generalleutnant', 1956], ['DE', 'army', 'officer', 8, 'General der Infanterie', 1956], ['DE', 'army', 'officer', 9, 'Generaloberst', 1956],
  ['DE', 'army', 'officer', 0, 'Sekondeleutnant', 1899], ['DE', 'army', 'officer', 1, 'Premierleutnant', 1899],
  ['DE', 'navy', 'officer', 6, 'Kommodore', 1956],
  // France: corps and army generals were appointments, not ranks, until 1939.
  ['FR', 'army', 'officer', 8, 'Général de division (commandant de corps d\'armée)', 1939], ['FR', 'army', 'officer', 9, 'Général de division (commandant d\'armée)', 1939],
  ['FR', 'army', 'officer', 3, 'Chef de bataillon', 1880], ['FR', 'army', 'enlisted', 8, 'Adjudant-chef', 1975],
  // Japan's imperial forces.
  ['JP', 'army', 'officer', 0, 'Shōi (Second Lieutenant)', 1945], ['JP', 'army', 'officer', 1, 'Chūi (First Lieutenant)', 1945], ['JP', 'army', 'officer', 2, 'Tai-i (Captain)', 1945], ['JP', 'army', 'officer', 3, 'Shōsa (Major)', 1945],
  ['JP', 'army', 'officer', 4, 'Chūsa (Lieutenant Colonel)', 1945], ['JP', 'army', 'officer', 5, 'Taisa (Colonel)', 1945], ['JP', 'army', 'officer', 6, 'Shōshō (Major General)', 1945], ['JP', 'army', 'officer', 7, 'Chūjō (Lieutenant General)', 1945],
  ['JP', 'army', 'officer', 8, 'Taishō (General)', 1945], ['JP', 'army', 'officer', 9, 'Gensui (Field Marshal)', 1945],
  ['JP', 'navy', 'officer', 6, 'Shōshō (Rear Admiral)', 1945], ['JP', 'navy', 'officer', 7, 'Chūjō (Vice Admiral)', 1945], ['JP', 'navy', 'officer', 8, 'Taishō (Admiral)', 1945], ['JP', 'navy', 'officer', 9, 'Gensui (Fleet Admiral)', 1945],
  ['US', 'army', 'enlisted', 0, 'Private', 1920], ['US', 'army', 'enlisted', 1, 'Private', 1920], ['US', 'army', 'enlisted', 3, 'Corporal', 1955],
  ['US', 'army', 'enlisted', 6, 'Technical Sergeant', 1948], ['US', 'army', 'enlisted', 7, 'Master Sergeant', 1958], ['US', 'army', 'enlisted', 8, 'First Sergeant', 1958],
  ['US', 'navy', 'enlisted', 0, 'Apprentice Seaman', 1948], ['US', 'navy', 'enlisted', 1, 'Seaman Second Class', 1948], ['US', 'navy', 'enlisted', 2, 'Seaman First Class', 1948],
  ['US', 'navy', 'enlisted', 7, 'Chief Petty Officer', 1958], ['US', 'navy', 'enlisted', 8, 'Chief Petty Officer', 1958], ['US', 'navy', 'officer', 6, 'Commodore', 1950],
  ['US', 'airforce', 'enlisted', 0, 'Private', 1952], ['US', 'airforce', 'enlisted', 1, 'Private First Class', 1952], 
   ['US', 'marines', 'enlisted', 3, 'Corporal', 1958],
  ['GB', 'army', 'enlisted', 0, 'Private', 1920], ['GB', 'airforce', 'officer', 0, 'Pilot Officer', 9999],
  // Second pass (tools/ranks.mjs): the ladders before each reform, by country. Sorted by year below.
  ['US', 'army', 'enlisted', 0, 'Private', 1968], ['US', 'army', 'enlisted', 1, 'Private', 1968], ['US', 'army', 'enlisted', 5, 'Quartermaster Sergeant', 1920], ['US', 'army', 'enlisted', 6, 'First Sergeant', 1920], ['US', 'army', 'enlisted', 7, 'Battalion Sergeant Major', 1920], ['US', 'army', 'enlisted', 8, 'Regimental Sergeant Major', 1920],
  ['US', 'navy', 'enlisted', 0, 'Landsman', 1917], ['US', 'navy', 'enlisted', 1, 'Ordinary Seaman', 1917], ['US', 'navy', 'enlisted', 2, 'Seaman', 1917], ['US', 'navy', 'enlisted', 3, 'Coxswain', 1885], ['US', 'navy', 'enlisted', 4, 'Quartermaster', 1885], ['US', 'navy', 'enlisted', 5, "Boatswain's Mate", 1885], ['US', 'navy', 'enlisted', 6, 'Master-at-Arms', 1893], ['US', 'navy', 'enlisted', 7, 'Master-at-Arms', 1893], ['US', 'navy', 'enlisted', 8, 'Boatswain (Warrant Officer)', 1893],
  ['US', 'navy', 'officer', 6, 'Commodore', 1899], ['US', 'navy', 'officer', 6, 'Rear Admiral (lower nine)', 1943], ['US', 'navy', 'officer', 6, 'Rear Admiral (lower half)', 1985, 1950],
  ['US', 'airforce', 'enlisted', 1, 'Airman Third Class', 1967], ['US', 'airforce', 'enlisted', 2, 'Airman Second Class', 1967], ['US', 'airforce', 'enlisted', 3, 'Airman First Class', 1967], ['US', 'airforce', 'enlisted', 2, 'Corporal', 1952], ['US', 'airforce', 'enlisted', 3, 'Sergeant', 1952], ['US', 'airforce', 'enlisted', 3, 'Sergeant', 1976], ['US', 'airforce', 'enlisted', 7, 'Master Sergeant (First Sergeant)', 1958], ['US', 'airforce', 'enlisted', 8, 'Master Sergeant (Sergeant Major)', 1958],
  ['US', 'marines', 'enlisted', 2, 'Private', 1917], ['US', 'marines', 'enlisted', 6, 'First Sergeant', 1898], ['US', 'marines', 'enlisted', 5, 'Quartermaster Sergeant', 1923], ['US', 'marines', 'enlisted', 7, 'First Sergeant', 1923],
  ['US', 'marines', 'officer', 6, 'Colonel', 1874], ['US', 'marines', 'officer', 7, 'Colonel', 1874], ['US', 'marines', 'officer', 8, 'Colonel', 1874], ['US', 'marines', 'officer', 9, 'Colonel Commandant', 1874], ['US', 'marines', 'officer', 7, 'Brigadier General', 1908], ['US', 'marines', 'officer', 8, 'Brigadier General', 1908], ['US', 'marines', 'officer', 9, 'Brigadier General', 1908], ['US', 'marines', 'officer', 8, 'Major General', 1942],
  ['GB', 'army', 'enlisted', 6, 'Regimental Sergeant Major (Warrant Officer)', 1915], ['GB', 'army', 'enlisted', 7, 'Regimental Sergeant Major', 2015], ['GB', 'army', 'enlisted', 8, 'Garrison Sergeant Major', 2015],
  ['GB', 'navy', 'enlisted', 0, 'Landsman', 1853], ['GB', 'navy', 'enlisted', 1, 'Ordinary Seaman', 1853], ['GB', 'navy', 'enlisted', 2, 'Able Seaman', 1853], ['GB', 'navy', 'enlisted', 4, 'Quartermaster', 1853], ['GB', 'navy', 'enlisted', 5, "Boatswain's Mate", 1853], ['GB', 'navy', 'enlisted', 6, 'Gunner (Warrant Officer)', 1853], ['GB', 'navy', 'enlisted', 7, 'Boatswain (Warrant Officer)', 1853], ['GB', 'navy', 'enlisted', 8, 'Master (Warrant Officer)', 1853],
  ['GB', 'navy', 'enlisted', 6, 'Warrant Officer', 1949], ['GB', 'navy', 'enlisted', 7, 'Chief Warrant Officer', 1949], ['GB', 'navy', 'enlisted', 8, 'Chief Warrant Officer', 1949], ['GB', 'navy', 'enlisted', 6, 'Chief Petty Officer', 1970], ['GB', 'navy', 'enlisted', 7, 'Chief Petty Officer', 1970], ['GB', 'navy', 'enlisted', 8, 'Chief Petty Officer', 1970], ['GB', 'navy', 'enlisted', 6, 'Fleet Chief Petty Officer', 1986], ['GB', 'navy', 'enlisted', 7, 'Fleet Chief Petty Officer', 1986], ['GB', 'navy', 'enlisted', 8, 'Fleet Chief Petty Officer', 1986], ['GB', 'navy', 'enlisted', 7, 'Warrant Officer', 2015], ['GB', 'navy', 'enlisted', 8, 'Warrant Officer', 2015],
  ['GB', 'airforce', 'enlisted', 0, 'Aircraftman 2nd Class', 1951], ['GB', 'airforce', 'enlisted', 1, 'Aircraftman 1st Class', 1951], ['GB', 'airforce', 'enlisted', 2, 'Leading Aircraftman', 1951], ['GB', 'airforce', 'enlisted', 7, 'Warrant Officer', 1946], ['GB', 'airforce', 'enlisted', 8, 'Warrant Officer', 1996],
  ['GB', 'airforce', 'officer', 0, 'Second Lieutenant', 1919], ['GB', 'airforce', 'officer', 1, 'Lieutenant', 1919], ['GB', 'airforce', 'officer', 2, 'Captain', 1919], ['GB', 'airforce', 'officer', 3, 'Major', 1919], ['GB', 'airforce', 'officer', 4, 'Lieutenant Colonel', 1919], ['GB', 'airforce', 'officer', 5, 'Colonel', 1919], ['GB', 'airforce', 'officer', 6, 'Brigadier-General', 1919], ['GB', 'airforce', 'officer', 7, 'Major-General', 1919], ['GB', 'airforce', 'officer', 8, 'Lieutenant-General', 1919], ['GB', 'airforce', 'officer', 9, 'General', 1919],
  ['GB', 'marines', 'enlisted', 5, 'Quartermaster Sergeant', 1915], ['GB', 'marines', 'enlisted', 6, 'Sergeant Major', 1915], ['GB', 'marines', 'officer', 6, 'Colonel-Commandant', 1928],
  ['DE', 'army', 'enlisted', 0, 'Musketier', 1919], ['DE', 'army', 'enlisted', 1, 'Gefreiter', 1919], ['DE', 'army', 'enlisted', 2, 'Gefreiter (Kapitulant)', 1919], ['DE', 'army', 'enlisted', 3, 'Unteroffizier', 1919], ['DE', 'army', 'enlisted', 4, 'Sergeant', 1919], ['DE', 'army', 'enlisted', 5, 'Vizefeldwebel', 1919], ['DE', 'army', 'enlisted', 6, 'Feldwebel', 1919], ['DE', 'army', 'enlisted', 7, 'Offizierstellvertreter', 1919], ['DE', 'army', 'enlisted', 8, 'Feldwebelleutnant', 1919],
  ['DE', 'army', 'enlisted', 3, 'Unteroffizier', 1956], ['DE', 'army', 'enlisted', 4, 'Unterfeldwebel', 1956], ['DE', 'army', 'enlisted', 5, 'Feldwebel', 1956], ['DE', 'army', 'enlisted', 6, 'Oberfeldwebel', 1956], ['DE', 'army', 'enlisted', 7, 'Stabsfeldwebel', 1956], ['DE', 'army', 'enlisted', 8, 'Hauptfeldwebel (Spieß)', 1956],
  ['DE', 'navy', 'enlisted', 1, 'Obermatrose', 1919], ['DE', 'navy', 'enlisted', 2, 'Obermatrose', 1919], ['DE', 'navy', 'enlisted', 3, 'Obermatrose', 1919], ['DE', 'navy', 'enlisted', 4, 'Maat', 1919], ['DE', 'navy', 'enlisted', 5, 'Obermaat', 1919], ['DE', 'navy', 'enlisted', 6, 'Bootsmann', 1919], ['DE', 'navy', 'enlisted', 7, 'Oberbootsmann', 1919], ['DE', 'navy', 'enlisted', 8, 'Deckoffizier', 1919],
  ['DE', 'navy', 'enlisted', 1, 'Matrosengefreiter', 1956], ['DE', 'navy', 'enlisted', 2, 'Matrosenobergefreiter', 1956], ['DE', 'navy', 'enlisted', 3, 'Matrosenhauptgefreiter', 1956], ['DE', 'navy', 'enlisted', 5, 'Obermaat', 1956], ['DE', 'navy', 'enlisted', 6, 'Bootsmann', 1956], ['DE', 'navy', 'enlisted', 7, 'Oberbootsmann', 1956], ['DE', 'navy', 'enlisted', 8, 'Stabsoberbootsmann', 1956],
  ['DE', 'airforce', 'enlisted', 3, 'Unteroffizier', 1956], ['DE', 'airforce', 'enlisted', 4, 'Unterfeldwebel', 1956], ['DE', 'airforce', 'enlisted', 5, 'Feldwebel', 1956], ['DE', 'airforce', 'enlisted', 6, 'Oberfeldwebel', 1956], ['DE', 'airforce', 'enlisted', 7, 'Stabsfeldwebel', 1956], ['DE', 'airforce', 'enlisted', 8, 'Hauptfeldwebel (Spieß)', 1956],
  ['DE', 'airforce', 'officer', 6, 'Generalmajor', 1956], ['DE', 'airforce', 'officer', 7, 'Generalleutnant', 1956], ['DE', 'airforce', 'officer', 8, 'General der Flieger', 1956], ['DE', 'airforce', 'officer', 9, 'Generaloberst', 1956],
  ['FR', 'army', 'officer', 6, 'Maréchal de camp', 1848, 1814], ['FR', 'army', 'officer', 7, 'Lieutenant général', 1848, 1814],
  ['RU', 'army', 'enlisted', 7, 'Zauryad-Praporshchik', 1917], ['RU', 'army', 'enlisted', 8, 'Zauryad-Praporshchik', 1917], ['RU', 'army', 'enlisted', 5, 'Kaptenarmus', 1880], ['RU', 'army', 'enlisted', 6, 'Feldfebel', 1880], ['RU', 'army', 'enlisted', 7, 'Feldfebel', 1880], ['RU', 'army', 'enlisted', 8, 'Feldfebel', 1880],
  ['RU', 'navy', 'enlisted', 0, 'Matros 2nd Class', 1917], ['RU', 'navy', 'enlisted', 1, 'Matros 1st Class', 1917], ['RU', 'navy', 'enlisted', 2, 'Kvartirmeyster', 1917], ['RU', 'navy', 'enlisted', 3, 'Botsmanmat', 1917], ['RU', 'navy', 'enlisted', 4, 'Botsman', 1917], ['RU', 'navy', 'enlisted', 5, 'Senior Botsman', 1917], ['RU', 'navy', 'enlisted', 6, 'Konduktor', 1917], ['RU', 'navy', 'enlisted', 7, 'Konduktor', 1917], ['RU', 'navy', 'enlisted', 8, 'Konduktor', 1917],
  ['RU', 'navy', 'enlisted', 0, 'Krasnoflotets (Red Fleet Man)', 1940], ['RU', 'navy', 'enlisted', 1, 'Krasnoflotets (Red Fleet Man)', 1940], ['RU', 'navy', 'enlisted', 6, "Chief Ship's Starshina", 1972], ['RU', 'navy', 'enlisted', 7, "Chief Ship's Starshina", 1972], ['RU', 'navy', 'enlisted', 8, "Chief Ship's Starshina", 1972],
  ['RU', 'navy', 'officer', 0, 'Michman', 1917], ['RU', 'navy', 'officer', 1, 'Leytenant', 1917], ['RU', 'navy', 'officer', 2, 'Leytenant', 1917], ['RU', 'navy', 'officer', 3, 'Kapitan-Leytenant', 1917], ['RU', 'navy', 'officer', 4, 'Kapitan 2nd Rank', 1917], ['RU', 'navy', 'officer', 5, 'Kapitan 2nd Rank', 1917], ['RU', 'navy', 'officer', 6, 'Kapitan 1st Rank', 1917], ['RU', 'navy', 'officer', 7, 'Kontr-Admiral', 1917], ['RU', 'navy', 'officer', 8, 'Vitse-Admiral', 1917], ['RU', 'navy', 'officer', 9, 'Admiral', 1917],
  ['JP', 'army', 'enlisted', 0, 'Nitōhei (Private 2nd Class)', 1945], ['JP', 'army', 'enlisted', 1, 'Ittōhei (Private 1st Class)', 1945], ['JP', 'army', 'enlisted', 2, 'Jōtōhei (Superior Private)', 1945], ['JP', 'army', 'enlisted', 3, 'Heichō (Lance Corporal)', 1945], ['JP', 'army', 'enlisted', 4, 'Gochō (Corporal)', 1945], ['JP', 'army', 'enlisted', 5, 'Gunsō (Sergeant)', 1945], ['JP', 'army', 'enlisted', 6, 'Sōchō (Sergeant Major)', 1945], ['JP', 'army', 'enlisted', 7, 'Jun-i (Warrant Officer)', 1945], ['JP', 'army', 'enlisted', 8, 'Jun-i (Warrant Officer)', 1945],
  ['JP', 'navy', 'enlisted', 0, 'Nitō Hei (Seaman 2nd Class)', 1945], ['JP', 'navy', 'enlisted', 1, 'Ittō Hei (Seaman 1st Class)', 1945], ['JP', 'navy', 'enlisted', 2, 'Jōtō Hei (Superior Seaman)', 1945], ['JP', 'navy', 'enlisted', 3, 'Heichō (Leading Seaman)', 1945], ['JP', 'navy', 'enlisted', 4, 'Nitō Heisō (Petty Officer 2nd Class)', 1945], ['JP', 'navy', 'enlisted', 5, 'Ittō Heisō (Petty Officer 1st Class)', 1945], ['JP', 'navy', 'enlisted', 6, 'Jōtō Heisō (Chief Petty Officer)', 1945], ['JP', 'navy', 'enlisted', 7, 'Heisōchō (Warrant Officer)', 1945], ['JP', 'navy', 'enlisted', 8, 'Heisōchō (Warrant Officer)', 1945],
  ['JP', 'navy', 'officer', 0, 'Shōi (Ensign)', 1945], ['JP', 'navy', 'officer', 1, 'Chūi (Lieutenant JG)', 1945], ['JP', 'navy', 'officer', 2, 'Tai-i (Lieutenant)', 1945], ['JP', 'navy', 'officer', 3, 'Shōsa (Lieutenant Commander)', 1945], ['JP', 'navy', 'officer', 4, 'Chūsa (Commander)', 1945], ['JP', 'navy', 'officer', 5, 'Taisa (Captain)', 1945],
  ['IT', 'army', 'enlisted', 8, 'Maresciallo Maggiore', 2017], ['IT', 'navy', 'enlisted', 8, 'Capo di 1ª classe (scelto)', 2017], ['IT', 'airforce', 'enlisted', 8, 'Maresciallo di 1ª classe', 2017], ['IT', 'army', 'officer', 9, "Generale d'Armata", 1946],
  ['IN', 'army', 'enlisted', 0, 'Sepoy', 2022], ['IN', 'navy', 'enlisted', 0, 'Seaman 2nd Class', 2022], ['IN', 'airforce', 'enlisted', 0, 'Aircraftman', 2022], ['IN', 'army', 'enlisted', 4, 'Jemadar', 1965],
  ['CA', 'army', 'enlisted', 0, 'Private', 1968], ['CA', 'army', 'enlisted', 1, 'Lance Corporal', 1968], ['CA', 'army', 'enlisted', 2, 'Corporal', 1968], ['CA', 'army', 'enlisted', 3, 'Sergeant', 1968], ['CA', 'army', 'enlisted', 4, 'Staff Sergeant', 1968], ['CA', 'army', 'enlisted', 5, 'Warrant Officer Class 2', 1968], ['CA', 'army', 'enlisted', 6, 'Warrant Officer Class 1', 1968], ['CA', 'army', 'enlisted', 7, 'Regimental Sergeant Major', 1968], ['CA', 'army', 'enlisted', 8, 'Regimental Sergeant Major', 1968], ['CA', 'army', 'enlisted', 0, 'Private', 2016], ['CA', 'army', 'enlisted', 1, 'Private', 2016],
  ['CA', 'army', 'officer', 6, 'Brigadier-General', 1922], ['CA', 'army', 'officer', 6, 'Colonel-Commandant', 1928], ['CA', 'army', 'officer', 6, 'Brigadier', 1968],
  ['CA', 'navy', 'enlisted', 0, 'Ordinary Seaman', 1968], ['CA', 'navy', 'enlisted', 1, 'Able Seaman', 1968], ['CA', 'navy', 'enlisted', 2, 'Leading Seaman', 1968], ['CA', 'navy', 'enlisted', 3, 'Petty Officer 2nd Class', 1968], ['CA', 'navy', 'enlisted', 4, 'Petty Officer 1st Class', 1968], ['CA', 'navy', 'enlisted', 5, 'Chief Petty Officer 2nd Class', 1968], ['CA', 'navy', 'enlisted', 6, 'Chief Petty Officer 1st Class', 1968], ['CA', 'navy', 'enlisted', 7, 'Chief Petty Officer 1st Class', 1968], ['CA', 'navy', 'enlisted', 8, 'Chief Petty Officer 1st Class', 1968], ['CA', 'navy', 'enlisted', 0, 'Ordinary Seaman', 2020], ['CA', 'navy', 'enlisted', 1, 'Able Seaman', 2020], ['CA', 'navy', 'enlisted', 2, 'Leading Seaman', 2020], ['CA', 'navy', 'enlisted', 3, 'Master Seaman', 2020],
  ['CA', 'navy', 'officer', 0, 'Midshipman', 1968],
  ['CA', 'airforce', 'enlisted', 0, 'Aircraftman 2nd Class', 1968], ['CA', 'airforce', 'enlisted', 1, 'Aircraftman 1st Class', 1968], ['CA', 'airforce', 'enlisted', 2, 'Leading Aircraftman', 1968], ['CA', 'airforce', 'enlisted', 3, 'Corporal', 1968], ['CA', 'airforce', 'enlisted', 4, 'Sergeant', 1968], ['CA', 'airforce', 'enlisted', 5, 'Flight Sergeant', 1968], ['CA', 'airforce', 'enlisted', 6, 'Warrant Officer Class 2', 1968], ['CA', 'airforce', 'enlisted', 7, 'Warrant Officer Class 1', 1968], ['CA', 'airforce', 'enlisted', 8, 'Warrant Officer Class 1', 1968], ['CA', 'airforce', 'enlisted', 0, 'Private', 2015], ['CA', 'airforce', 'enlisted', 1, 'Private', 2015],
  ['CA', 'airforce', 'officer', 0, 'Pilot Officer', 1968], ['CA', 'airforce', 'officer', 1, 'Flying Officer', 1968], ['CA', 'airforce', 'officer', 2, 'Flight Lieutenant', 1968], ['CA', 'airforce', 'officer', 3, 'Squadron Leader', 1968], ['CA', 'airforce', 'officer', 4, 'Wing Commander', 1968], ['CA', 'airforce', 'officer', 5, 'Group Captain', 1968], ['CA', 'airforce', 'officer', 6, 'Air Commodore', 1968], ['CA', 'airforce', 'officer', 7, 'Air Vice-Marshal', 1968], ['CA', 'airforce', 'officer', 8, 'Air Marshal', 1968], ['CA', 'airforce', 'officer', 9, 'Air Chief Marshal', 1968],
  ['AU', 'army', 'enlisted', 8, 'Regimental Sergeant Major', 1983], ['AU', 'army', 'officer', 6, 'Brigadier-General', 1922], ['AU', 'army', 'officer', 6, 'Colonel-Commandant', 1928],
  ['AU', 'navy', 'enlisted', 5, 'Chief Petty Officer', 1970], ['AU', 'navy', 'enlisted', 6, 'Chief Petty Officer', 1970], ['AU', 'navy', 'enlisted', 7, 'Chief Petty Officer', 1970], ['AU', 'navy', 'enlisted', 8, 'Chief Petty Officer', 1970], ['AU', 'navy', 'enlisted', 6, 'Warrant Officer', 1993], ['AU', 'navy', 'enlisted', 7, 'Warrant Officer', 1993], ['AU', 'navy', 'enlisted', 8, 'Warrant Officer', 1993],
  ['AU', 'airforce', 'enlisted', 8, 'Warrant Officer', 1983], ['AU', 'airforce', 'enlisted', 6, 'Warrant Officer', 2000], ['AU', 'airforce', 'enlisted', 7, 'Warrant Officer', 2000],
  // Ottoman ranks, kept by the Republic until the reform of 1934 (Teğmen, Yarbay, Albay…).
  ['TR', 'army', 'officer', 0, 'Mülazım-ı Sani', 1934], ['TR', 'army', 'officer', 1, 'Mülazım-ı Evvel', 1934], ['TR', 'army', 'officer', 4, 'Kaymakam', 1934], ['TR', 'army', 'officer', 5, 'Miralay', 1934],
  ['TR', 'army', 'officer', 6, 'Mirliva', 1934], ['TR', 'army', 'officer', 7, 'Mirliva (Pasha)', 1934], ['TR', 'army', 'officer', 8, 'Ferik', 1934], ['TR', 'army', 'officer', 9, 'Birinci Ferik', 1934], ['TR', 'army', 'enlisted', 0, 'Nefer', 1934],
  ['TR', 'navy', 'officer', 0, 'Mülazım-ı Sani', 1934], ['TR', 'navy', 'officer', 1, 'Mülazım-ı Evvel', 1934], ['TR', 'navy', 'officer', 4, 'Kaymakam', 1934], ['TR', 'navy', 'officer', 5, 'Miralay', 1934],
  ['TR', 'navy', 'officer', 7, 'Riyale', 1934], ['TR', 'navy', 'officer', 8, 'Ferik', 1934], ['TR', 'navy', 'officer', 9, 'Birinci Ferik', 1934], ['TR', 'navy', 'enlisted', 0, 'Nefer', 1934],
  // Egypt's army kept the Ottoman ranks (Yuzbashi, Bimbashi, Miralai) and the title Pasha for generals until after the revolution.
  // The royal army's ladder: Sagh a major, Bimbashi a lieutenant-colonel (Nasser in 1952), Kaimakam a
  // colonel, Miralai a brigadier, Lewa a major-general (Naguib); its other ranks Ombashi and Shawish.
  ['EG', 'army', 'officer', 0, 'Mulazim Tani', 1953], ['EG', 'army', 'officer', 2, 'Yuzbashi', 1953], ['EG', 'army', 'officer', 3, 'Sagh', 1953], ['EG', 'army', 'officer', 4, 'Bimbashi', 1953],
  ['EG', 'army', 'officer', 5, 'Kaimakam', 1953], ['EG', 'army', 'officer', 6, 'Miralai', 1953], ['EG', 'army', 'officer', 7, 'Lewa (Pasha)', 1953], ['EG', 'army', 'officer', 8, 'Fariq (Pasha)', 1953], ['EG', 'army', 'officer', 9, 'Fariq Awwal (Pasha)', 1953],
  ['EG', 'army', 'enlisted', 0, 'Nafar (Private)', 1953], ['EG', 'army', 'enlisted', 1, 'Ombashi (Corporal)', 1953], ['EG', 'army', 'enlisted', 2, 'Shawish (Sergeant)', 1953], ['EG', 'army', 'enlisted', 3, 'Bashshawish (Sergeant-Major)', 1953],
  // Imperial Iran's generals (to the revolution): Sartip, Sarlashkar, Sepahbod, Arteshbod.
  ['IR', 'army', 'officer', 6, 'Sartip', 1979], ['IR', 'army', 'officer', 7, 'Sarlashkar', 1979], ['IR', 'army', 'officer', 8, 'Sepahbod', 1979], ['IR', 'army', 'officer', 9, 'Arteshbod', 1979],
  // The Imperial Navy's flag ranks had no second Daryadar: Daryadar, Daryaban, Daryabod and the admiral, Daryasalar.
  ['IR', 'navy', 'officer', 6, 'Daryadar', 1979], ['IR', 'navy', 'officer', 7, 'Daryaban', 1979], ['IR', 'navy', 'officer', 8, 'Daryabod', 1979], ['IR', 'navy', 'officer', 9, 'Daryasalar', 1979],
  // Bangladesh's soldiers and junior commissioned officers kept the Indian Army's names (Sepoy to Subedar Major) until the
  // reform of about 1999 (approximation).
  ['BD', 'army', 'enlisted', 0, 'Sepoy', 1999], ['BD', 'army', 'enlisted', 1, 'Lance Naik', 1999], ['BD', 'army', 'enlisted', 2, 'Naik', 1999], ['BD', 'army', 'enlisted', 3, 'Havildar', 1999],
  ['BD', 'army', 'enlisted', 4, 'Naib Subedar', 1999], ['BD', 'army', 'enlisted', 5, 'Subedar', 1999], ['BD', 'army', 'enlisted', 6, 'Subedar Major', 1999],
  // Independent Ukraine kept the Soviet ranks until the reforms: the praporshchyk and the yefreitor went
  // in 2016 (approximation: from 2017), the colonel-general and the general of the army in 2020, when the
  // brigadier general and the navy's commodore came in. Before 1991 a Ukrainian served in the Soviet forces.
  ['UA', 'army', 'enlisted', 0, 'Riadovyi', 2017], ['UA', 'army', 'enlisted', 1, 'Yefreitor', 2017], ['UA', 'army', 'enlisted', 5, 'Starshyna', 2017], ['UA', 'army', 'enlisted', 6, 'Praporshchyk', 2017], ['UA', 'army', 'enlisted', 7, 'Starshyi praporshchyk', 2017], ['UA', 'army', 'enlisted', 8, 'Starshyi praporshchyk', 2017],
  ['UA', 'airforce', 'enlisted', 0, 'Riadovyi', 2017], ['UA', 'airforce', 'enlisted', 1, 'Yefreitor', 2017], ['UA', 'airforce', 'enlisted', 5, 'Starshyna', 2017], ['UA', 'airforce', 'enlisted', 6, 'Praporshchyk', 2017], ['UA', 'airforce', 'enlisted', 7, 'Starshyi praporshchyk', 2017], ['UA', 'airforce', 'enlisted', 8, 'Starshyi praporshchyk', 2017],
  ['UA', 'navy', 'enlisted', 2, 'Starshyna 2-yi statti', 2017], ['UA', 'navy', 'enlisted', 3, 'Starshyna 1-yi statti', 2017], ['UA', 'navy', 'enlisted', 6, 'Michman', 2017], ['UA', 'navy', 'enlisted', 7, 'Starshyi michman', 2017], ['UA', 'navy', 'enlisted', 8, 'Starshyi michman', 2017],
  ['UA', 'army', 'officer', 6, 'General-maior', 2020], ['UA', 'army', 'officer', 7, 'General-leitenant', 2020], ['UA', 'army', 'officer', 8, 'General-polkovnyk', 2020], ['UA', 'army', 'officer', 9, 'General armii Ukrainy', 2020],
  ['UA', 'airforce', 'officer', 6, 'General-maior', 2020], ['UA', 'airforce', 'officer', 7, 'General-leitenant', 2020], ['UA', 'airforce', 'officer', 8, 'General-polkovnyk', 2020], ['UA', 'airforce', 'officer', 9, 'General armii Ukrainy', 2020],
  // Approximation: the navy had no rank above admiral, so its two highest grades share it.
  ['UA', 'navy', 'officer', 6, 'Kontr-admiral', 2020], ['UA', 'navy', 'officer', 7, 'Vitse-admiral', 2020], ['UA', 'navy', 'officer', 8, 'Admiral', 2020], ['UA', 'navy', 'officer', 9, 'Admiral', 2020],
  // Argentina's soldiers were conscripts until the volunteer service of 1995.
  ['AR', 'army', 'enlisted', 0, 'Soldado conscripto', 1995], ['AR', 'airforce', 'enlisted', 0, 'Soldado conscripto', 1995], ['AR', 'navy', 'enlisted', 0, 'Marinero conscripto', 1995],
  // The Polish People's Army's highest general (1944–90), and the Czechoslovak People's Army's.
  ['PL', 'army', 'officer', 9, 'Generał armii', 1991, 1944], ['CZ', 'army', 'officer', 9, 'Armádní generál', 1993, 1948],
];
// The title of the period being played is the earliest reform still to come: sort so find() picks it.
OLD_RANKS.sort((a, b) => a[5] - b[5]);
/** A rank title in the words of its year (the year being played). */
/** Colonial forces (world/ColonialForces.js) name a colony's branches and ranks: set at load to avoid an import cycle. */
let COLONIAL_HOOKS = null;
export const setColonialHooks = (hooks) => { COLONIAL_HOOKS = hooks; };
export function periodRank(nation, branch, track, index, title) {
  if (ERA_YEAR >= PRESENT) return title;
  const colonial = COLONIAL_HOOKS?.rank(nation, branch, track, index);
  if (colonial) return colonial;
  const hit = OLD_RANKS.find(([n, b, t, i, , until, from]) => (n === (nation ?? 'US') || n === '*') && b === branch && t === track && i === index && ERA_YEAR < until && !(ERA_YEAR < (from ?? -Infinity)));
  return hit ? hit[4] : title;
}
/** A service's name in its day: the Red Army, the Kaiser's army, the Wehrmacht, the Grande Armée. [nation, branch, name, until] */
const OLD_BRANCHES = [
  ['RU', 'army', 'Imperial Russian Army', 1918], ['RU', 'army', 'Red Army', 1946], ['RU', 'army', 'Soviet Army', 1992], ['RU', 'navy', 'Imperial Russian Navy', 1918], ['RU', 'navy', 'Soviet Navy', 1992], ['RU', 'airforce', 'Soviet Air Forces', 1992],
  ['DE', 'army', 'Prussian Army', 1871], ['DE', 'army', 'Imperial German Army', 1919], ['DE', 'army', 'Reichswehr', 1935], ['DE', 'army', 'Wehrmacht (Heer)', 1946],
  ['DE', 'navy', 'Prussian Navy', 1871], ['DE', 'navy', 'Imperial German Navy (Kaiserliche Marine)', 1919], ['DE', 'navy', 'Reichsmarine', 1935], ['DE', 'navy', 'Kriegsmarine', 1946], ['DE', 'airforce', 'Luftwaffe of the Wehrmacht', 1946],
  ['FR', 'army', 'Grande Armée', 1815], ['FR', 'army', 'Armée française', 1945], ['FR', 'airforce', 'Armée de l\'air', 2020],
  ['IT', 'army', 'Regio Esercito (Royal Army)', 1946], ['IT', 'navy', 'Regia Marina (Royal Navy)', 1946], ['IT', 'airforce', 'Regia Aeronautica', 1946],
  ['JP', 'army', 'Imperial Japanese Army', 1946], ['JP', 'navy', 'Imperial Japanese Navy', 1946],
  // Austria: the Emperor's Common Army to 1918, the First Republic's Bundesheer, the Wehrmacht after the Anschluss (1938–45), the Bundesheer again from 1955.
  ['AT', 'army', 'Imperial and Royal Army (k.u.k. Armee)', 1918], ['AT', 'army', 'Bundesheer (First Republic)', 1938], ['AT', 'army', 'Wehrmacht (Heer)', 1946],
  // Hungary: the Royal Hungarian Honvéd (beside the Emperor's common army to 1918, the Horthy-era Honvédség to 1945), the People's Army 1951-90.
  ['HU', 'army', 'Royal Hungarian Honvéd', 1946], ['HU', 'army', 'Hungarian Defence Forces', 1951], ['HU', 'army', 'Hungarian People\'s Army (Magyar Néphadsereg)', 1990],
  // The Ottoman Army to the Republic (1923); the Turkish Army before the Land Forces command (approximation: 1949).
  ['TR', 'army', 'Ottoman Army', 1923], ['TR', 'navy', 'Ottoman Navy', 1923], ['TR', 'army', 'Turkish Army', 1949],
  // China: the Qing New Army, the Beiyang Army of the warlord republic, the Nationalists' army, then the PLA (its Ground Force a separate service only from 2015).
  ['CN', 'army', 'Qing New Army', 1912], ['CN', 'army', 'Beiyang Army', 1928], ['CN', 'army', 'National Revolutionary Army', 1949], ['CN', 'army', 'People\'s Liberation Army', 2016],
  ['CN', 'navy', 'Imperial Chinese Navy', 1912], ['CN', 'navy', 'Republic of China Navy', 1949], ['CN', 'airforce', 'Republic of China Air Force', 1949],
  // Korea under Japan (1910-45): Koreans served in Japan's forces; the Republic's army dates from 1948.
  ['KR', 'army', 'Korean Imperial Army', 1910], ['KR', 'army', 'Imperial Japanese Army', 1946], ['KR', 'navy', 'Imperial Japanese Navy', 1946], ['KR', 'army', 'Korean Constabulary', 1948],
  // Poland: the Polish Army of the Second Republic, the Polish People's Army 1952-90.
  ['PL', 'army', 'Polish Army (Wojsko Polskie)', 1952], ['PL', 'army', 'Polish People\'s Army', 1990],
  // Siam's forces until the country's renaming (1939); its air arm the Royal Siamese Aeronautical Service until 1937.
  ['TH', 'army', 'Royal Siamese Army', 1939], ['TH', 'navy', 'Royal Siamese Navy', 1939], ['TH', 'airforce', 'Royal Siamese Aeronautical Service', 1937], ['TH', 'airforce', 'Royal Siamese Air Force', 1939],
  // Pakistan's navy and air force were "Royal" until the republic of 1956; East Pakistan's soldiers served Pakistan's forces to 1971.
  ['PK', 'navy', 'Royal Pakistan Navy', 1956], ['PK', 'airforce', 'Royal Pakistan Air Force', 1956],
  ['BD', 'army', 'Pakistan Army', 1971], ['BD', 'navy', 'Royal Pakistan Navy', 1956], ['BD', 'navy', 'Pakistan Navy', 1971], ['BD', 'airforce', 'Royal Pakistan Air Force', 1956], ['BD', 'airforce', 'Pakistan Air Force', 1971],
  // The Commonwealth's army (1935–46), its Offshore Patrol and Naval Patrol before the Philippine Navy (1951), its air corps before the Philippine Air Force (1947).
  ['PH', 'army', 'Philippine Commonwealth Army', 1946], ['PH', 'navy', 'Offshore Patrol (Philippine Army)', 1947], ['PH', 'navy', 'Philippine Naval Patrol', 1951], ['PH', 'airforce', 'Philippine Army Air Corps', 1947],
  ['US', 'airforce', 'U.S. Army Air Forces', 1947], ['IN', 'army', 'British Indian Army', 1947], ['AU', 'army', 'Australian Military Forces', 1980],
];
export function periodBranch(nation, branch, name) {
  if (ERA_YEAR >= PRESENT) return name;
  const colonial = COLONIAL_HOOKS?.branch(nation, branch);
  if (colonial) return colonial;
  return OLD_BRANCHES.find(([n, b, , until]) => n === (nation ?? 'US') && b === branch && ERA_YEAR < until)?.[2] ?? name;
}
/** When each branch existed: air forces from the 1910s–30s, the US Air Force from 1947, the Space Force from 2019. */
const BRANCH_FROM = { US: { airforce: 1947, spaceforce: 2019, coastguard: 1915 }, GB: { airforce: 1918 }, JP: { airforce: 1954 }, IT: { airforce: 1923 }, FR: { airforce: 1934 }, RU: { airforce: 1918 }, CA: { airforce: 1924 }, AU: { airforce: 1921 }, NZ: { airforce: 1937 }, DE: { airforce: 1935 }, IN: { airforce: 1932 }, AR: { airforce: 1945 }, EG: { airforce: 1932 }, VN: { airforce: 1955 }, '*': { airforce: 1920, spaceforce: 2019 } };
export function branchExists(state, cc, branch) {
  const y = yearNow(state);
  const from = BRANCH_FROM[cc]?.[branch] ?? BRANCH_FROM['*'][branch];
  return !(from > y);
}
export const branchFrom = (cc, branch) => BRANCH_FROM[cc]?.[branch] ?? BRANCH_FROM['*'][branch] ?? null;

/* ------------------------------------------------------------------ */
/* Flags of their time                                                 */
/* ------------------------------------------------------------------ */

/** Flags that aren't today's (no emoji exists for most old flags; these stand in). */
const PERIOD_FLAG = { soviet: '🚩', qing: '🐉', shogunate: '🎌', ottoman: '🌙', confederation: '🏳️' };
/** The flag a country flew in the year being played: a colony flies its ruler's; the Soviet Union the red flag. */
export function eraFlag(state, cc, countries) {
  const today = countries?.[cc]?.flag ?? '🏳️';
  if (!state?.era || yearNow(state) >= PRESENT) return today;
  const st = colonyStage(state, cc);
  if (st) return st.ruler === 'TR' ? PERIOD_FLAG.ottoman : st.ruler === 'RU' && hap(state, 'russianRevolution') && !hap(state, 'sovietCollapse') ? PERIOD_FLAG.soviet : countries?.[st.ruler]?.flag ?? today;
  if (cc === 'RU' && hap(state, 'russianRevolution') && !hap(state, 'sovietCollapse')) return PERIOD_FLAG.soviet;
  if (cc === 'CN' && !hap(state, 'xinhai')) return PERIOD_FLAG.qing;
  if (cc === 'TR' && !hap(state, 'ottomanEnd')) return PERIOD_FLAG.ottoman;
  if (cc === 'JP' && !hap(state, 'meiji')) return PERIOD_FLAG.shogunate;
  if ((cc === 'DE' && !hap(state, 'germanUnification')) || (cc === 'IT' && !hap(state, 'italianUnification'))) return PERIOD_FLAG.confederation;
  return today;
}

/** Stars on the US flag in a year (it changes on the 4th of July after a state joins). */
const US_STARS = [[1795, 15], [1818, 20], [1819, 21], [1820, 23], [1822, 24], [1836, 25], [1837, 26], [1845, 27], [1846, 28], [1847, 29], [1848, 30], [1851, 31], [1858, 32], [1859, 33], [1861, 34], [1863, 35], [1865, 36], [1867, 37], [1877, 38], [1890, 43], [1891, 44], [1896, 45], [1908, 46], [1912, 48], [1959, 49], [1960, 50]];
export const usStars = (y) => US_STARS.filter(([from]) => from <= y).at(-1)?.[1] ?? 15;

/**
 * The flag flown in the year being played, as { id } for a historical flag drawn by the game
 * (ui/Flags.js) or { img: cc } for a country's flag image (icons/flags, from flag-icons, MIT).
 * A colony flies its ruler's flag of the day. Loose history decides: if the Soviet Union never
 * falls in this world, the red flag keeps flying.
 */
export function periodFlag(state, cc) {
  // A flag this world's people voted to change (New Zealand's fern, 2016).
  const changed = state?.world?.flagChange?.[cc];
  if (changed && yearNow(state) >= changed.year) return { id: changed.id };
  // The Taliban's white flag flies over Afghanistan from August 2021.
  if (cc === 'AF' && yearNow(state) >= 2021) return { id: 'taliban' };
  // Your own city's state flies its own flag (Bavaria's lozenges, the Transvaal's Vierkleur; today,
  // Transnistria's or Northern Cyprus's).
  if (state?.character && cc === (state.character.countryId ?? 'US') && state.character.regionId) {
    const local = regionStateAt(state.character.regionId, yearNow(state));
    if (local?.flag) return local.flag.length === 2 ? { img: local.flag.toUpperCase() } : { id: local.flag };
  }
  if (!state?.era || yearNow(state) >= PRESENT) return { img: cc };
  const y = yearNow(state);
  const st = colonyStage(state, cc);
  // A stage can fly its own flag (the Faroese flag, recognised by the British occupiers in 1940).
  if (st?.flag) return { img: st.flag };
  if (st && st.ruler !== cc) return periodFlag(state, st.ruler);
  const ussr = hap(state, 'russianRevolution') && !hap(state, 'sovietCollapse');
  switch (cc) {
    case 'US': return y < 1960 ? { id: 'usStars', n: usStars(y) } : { img: cc };
    case 'GB': return y < 1801 ? { id: 'gbPre1801' } : { img: cc };
    case 'RU': return ussr ? { id: 'ussr' } : { img: cc };
    case 'UA': case 'BY': case 'KZ': case 'UZ': case 'GE': case 'AM': case 'AZ': case 'KG': case 'TJ': case 'TM': case 'MD':
      return ussr && y >= 1922 ? { id: 'ussr' } : y < 1917 ? { img: 'RU' } : { img: cc };
    case 'EE': case 'LV': case 'LT': return ussr && y >= 1940 ? { id: 'ussr' } : y < 1918 ? { img: 'RU' } : { img: cc };
    case 'FI': return y < 1917 ? { img: 'RU' } : { img: cc };
    case 'DE': return !hap(state, 'germanUnification') ? { id: 'prussia' } : y < 1919 || (y >= 1933 && y < 1946) ? { id: 'germanEmpire' } : { img: cc };
    case 'IT': return y < 1848 ? { id: 'sardinia' } : y < 1946 ? { id: 'italyKingdom' } : { img: cc };
    case 'FR': return y >= 1815 && y < 1830 ? { id: 'bourbon' } : { img: cc };
    case 'CN': return !hap(state, 'xinhai') ? { id: 'qing' } : y < 1928 ? { id: 'fiveRaces' } : !hap(state, 'prc') ? { img: 'TW' } : { img: cc };
    case 'IR': return y < 1979 ? { id: 'iranLionSun' } : { img: cc };
    case 'CA': return y < 1965 ? { id: 'redEnsign' } : { img: cc };
    case 'ZA': return y < 1928 ? { id: 'redEnsign' } : !brokeUp(state, 'apartheidEnds', 1994, y) ? { id: 'southAfrica1928' } : { img: cc };
    case 'BR': return y < 1889 ? { id: 'brazilEmpire' } : { img: cc };
    case 'EG': return y >= 1922 && y < 1953 ? { id: 'egyptKingdom' } : { img: cc };
    case 'PT': return y < 1910 ? { id: 'portugalMonarchy' } : { img: cc };
    case 'LY': return y >= 1977 && y < 2011 ? { id: 'libyaGreen' } : { img: cc };
    // The Habsburg lands flew the black and gold until 1918 (Hungary its own tricolour after 1867).
    case 'AT': return y < 1918 ? { id: 'habsburg' } : y >= 1938 && y < 1945 ? { id: 'germanEmpire' } : { img: cc };
    case 'CZ': case 'SK': return y < 1918 ? { id: 'habsburg' } : !brokeUp(state, 'velvetDivorce', 1993, y) ? { img: 'CZ' } : { img: cc };
    case 'HR': case 'SI': case 'BA': return y < 1918 ? { id: 'habsburg' } : !brokeUp(state, 'yugoslaviaBreakup', 1991, y) ? { id: 'yugoslavia' } : { img: cc };
    case 'RO': return y >= 1948 && y < 1990 ? { id: 'romaniaRSR' } : { img: cc };
    case 'BG': return y >= 1946 && y < 1991 ? { id: 'bulgariaPRB' } : { img: cc };
    case 'AL': return y >= 1946 && y < 1992 ? { id: 'albaniaPSR' } : { img: cc };
    case 'GR': return y < 1970 ? { id: 'greeceCross' } : { img: cc };
    case 'ES': return y >= 1931 && y < 1939 ? { id: 'spainRepublic' } : y >= 1939 && y < 1981 ? { id: 'spainFranco' } : { img: cc };
    case 'GL': return y < 1985 ? { img: 'DK' } : { img: cc };
    case 'JE': return y < 1981 ? { id: 'jerseyOld' } : { img: cc };
    case 'GG': return y < 1985 ? { id: 'stGeorge' } : { img: cc };
    case 'RS': case 'MK': case 'ME': return y >= 1918 && !brokeUp(state, 'yugoslaviaBreakup', 1991, y) ? { id: 'yugoslavia' } : { img: cc };
    case 'PL': return y < 1918 ? { img: 'RU' } : { img: cc };
    case 'IE': return y < 1922 ? { img: 'GB' } : { img: cc };
    case 'BD': return y >= 1947 && y < 1971 ? { img: 'PK' } : { img: cc };
    case 'KR': case 'KP': return y >= 1910 && y < 1945 ? { img: 'JP' } : y < 1948 ? { img: 'KR' } : { img: cc };
    case 'VN': return y >= 1887 && y < 1945 ? { img: 'FR' } : { img: cc };
    case 'YE': return y < 1918 ? { img: 'TR' } : { img: cc };
    case 'HU': return y < 1867 ? { id: 'habsburg' } : y >= 1949 && y < 1957 ? { id: 'hungaryPR' } : { img: cc };
    case 'AF': return y < 1919 ? { id: 'afghanEmirate' } : y < 1978 ? { id: 'afghanKingdom' } : y < 1980 ? { id: 'afghanKhalq' } : y < 1992 ? { id: 'afghanDRA' } : y >= 1996 && y < 2002 ? { id: 'taliban' } : y < 2002 ? { id: 'afghanIS' } : { img: cc };
    case 'MM': return y < 1886 ? { id: 'konbaung' } : y < 1974 ? { id: 'burmaUnion' } : y < 2010 ? { id: 'burmaSocialist' } : { img: cc };
    case 'AU': return y < 1901 ? { img: 'GB' } : { img: cc };
    case 'NZ': return y < 1840 ? { id: 'noFlag' } : y < 1902 ? { img: 'GB' } : { img: cc };
    case 'XK': return y < 1912 ? { img: 'TR' } : { img: cc };
    case 'LU': return y < 1890 ? { img: 'NL' } : { img: cc };
    case 'SS': return y < 2011 ? periodFlag(state, 'SD') : { img: cc };
    case 'IM': return { img: cc };
    // Before the first foreign flag: islands and deserts of chiefs and tribes, no national flag.
    case 'FK': case 'YT': case 'NC': case 'PF': case 'CK': case 'AS': case 'EH': case 'PN': case 'NU': case 'TK': case 'CC': case 'WF': case 'AQ':
      return y < ({ FK: 1833, YT: 1841, NC: 1853, PF: 1842, CK: 1888, AS: 1900, EH: 1884, PN: 1838, NU: 1900, TK: 1889, CC: 1827, WF: 1887, AQ: 9999 })[cc] ? { id: 'noFlag' } : { img: cc };
    case 'VA': return y < 1870 ? { id: 'papalStates' } : y < 1929 ? { img: 'IT' } : { img: cc };
    case 'NF': return y < 1979 ? { img: 'AU' } : { img: cc };
    case 'CX': return y < 1958 ? { img: 'GB' } : { img: 'AU' };
    case 'AX': return y < 1917 ? { img: 'RU' } : y < 1954 ? { img: 'FI' } : { img: cc };
    case 'SJ': case 'BV': return y < 1925 ? { id: 'noFlag' } : { img: 'NO' };
    case 'HM': return { img: 'AU' };
    case 'GS': case 'IO': return { img: 'GB' };
    case 'UM': return { img: 'US' };
    case 'TF': return { img: 'FR' };
    case 'RW': return y >= 1962 && y < 2001 ? { id: 'rwandaOld' } : { img: cc };
    case 'MN': return y >= 1924 && y < 1992 ? { id: 'mongoliaPR' } : { img: cc };
    // A land not yet a state (before the colonial era or between empires) had no national flag.
    default: return y >= 1816 && !sovereignIn(cc, y) && !(COLONIES[cc] ?? []).some((s) => !s.from || s.from <= y) ? { id: 'noFlag' } : { img: cc };
  }
}

/** A country's name in the year being played: the Russian Empire, the Soviet Union, Prussia, Siam, Ceylon. */
export function periodCountryName(state, cc, name) {
  if (state?.character && cc === (state.character.countryId ?? 'US') && state.character.regionId) {
    const local = regionStateAt(state.character.regionId, yearNow(state));
    if (local) return local.name;
  }
  if (!state?.era || yearNow(state) >= PRESENT) return name;
  const y = yearNow(state);
  // A colony goes by its colonial name (British India, French Algeria, the Gold Coast).
  const st = colonyStage(state, cc);
  if (st && st.ruler !== cc && st.name) return st.name;
  const ussr = hap(state, 'russianRevolution') && !hap(state, 'sovietCollapse');
  const soviet = (ssr) => (ussr && y >= 1922 ? `the Soviet Union (${ssr})` : null);
  const yug = brokeUp(state, 'yugoslaviaBreakup', 1991, y);
  const czs = brokeUp(state, 'velvetDivorce', 1993, y);
  const R = {
    RU: y < 1917 ? 'the Russian Empire' : ussr ? (y < 1922 ? 'Soviet Russia' : 'the Soviet Union') : null,
    UA: soviet('the Ukrainian SSR') ?? (y < 1917 ? 'the Russian Empire (Ukraine)' : null), BY: soviet('the Byelorussian SSR'), KZ: soviet('the Kazakh SSR'), UZ: soviet('the Uzbek SSR'), GE: soviet('the Georgian SSR'),
    AM: soviet('the Armenian SSR'), AZ: soviet('the Azerbaijan SSR'), EE: y >= 1940 ? soviet('the Estonian SSR') : y < 1918 ? 'the Russian Empire (Estonia)' : null, LV: y >= 1940 ? soviet('the Latvian SSR') : null, LT: y >= 1940 ? soviet('the Lithuanian SSR') : null,
    FI: y < 1917 ? 'the Grand Duchy of Finland (Russian Empire)' : null,
    DE: !hap(state, 'germanUnification') ? 'Prussia (the German Confederation)' : y < 1919 ? 'the German Empire' : y < 1933 ? 'the Weimar Republic' : y < 1945 ? 'Nazi Germany' : y < 1949 ? 'Allied-occupied Germany' : !brokeUp(state, 'sovietCollapse', 1991, y + 1) ? 'West Germany' : null,
    IT: !hap(state, 'italianUnification') ? 'the Kingdom of Sardinia (the Italian states)' : y < 1946 ? 'the Kingdom of Italy' : null,
    JP: !hap(state, 'meiji') ? 'Tokugawa Japan' : y < 1947 ? 'the Empire of Japan' : null,
    CN: !hap(state, 'xinhai') ? 'Qing China' : !hap(state, 'prc') ? 'the Republic of China' : null,
    TR: !hap(state, 'ottomanEnd') ? 'the Ottoman Empire' : y < 2022 ? 'Turkey' : null,
    IR: y < 1935 ? 'Persia' : y < 1979 ? 'Imperial Iran' : null,
    AT: y < 1867 ? 'the Austrian Empire' : y < 1918 ? 'Austria-Hungary' : y >= 1938 && y < 1945 ? 'Austria (annexed to Germany)' : null,
    HU: y >= 1867 && y < 1918 ? 'Austria-Hungary (Kingdom of Hungary)' : null,
    CZ: y < 1918 ? 'Austria-Hungary (Bohemia)' : !czs ? 'Czechoslovakia' : null, SK: y < 1918 ? 'Austria-Hungary (Upper Hungary)' : !czs ? 'Czechoslovakia' : null,
    HR: y >= 1918 && !yug ? 'Yugoslavia' : null, SI: y >= 1918 && !yug ? 'Yugoslavia' : null, BA: y >= 1918 && !brokeUp(state, 'yugoslaviaBreakup', 1992, y) ? 'Yugoslavia' : null, MK: y >= 1918 && !yug ? 'Yugoslavia' : null,
    RS: y >= 1918 && !yug ? 'Yugoslavia' : y < 2006 ? 'Serbia and Montenegro' : null, ME: y >= 1918 && !yug ? 'Yugoslavia' : y < 2006 ? 'Serbia and Montenegro' : null,
    PL: y < 1918 ? 'Congress Poland (Russian Empire)' : y >= 1945 && y < 1989 ? "the Polish People's Republic" : null,
    GB: y < 1801 ? 'the Kingdom of Great Britain' : y < 1922 ? 'the United Kingdom of Great Britain and Ireland' : null,
    IE: y < 1922 ? 'Ireland (United Kingdom)' : y < 1937 ? 'the Irish Free State' : null,
    BR: y < 1889 ? 'the Empire of Brazil' : null, ZA: y >= 1910 && y < 1961 ? 'the Union of South Africa' : null,
    LK: y < 1972 ? 'Ceylon' : null, MM: y < 1989 ? 'Burma' : null, TH: y < 1939 ? 'Siam' : null, CD: y >= 1971 && y < 1997 ? 'Zaire' : null,
    BD: y >= 1947 && y < 1971 ? 'East Pakistan' : null,
    PK: y >= 1947 && y < 1956 ? 'the Dominion of Pakistan' : null, PH: y >= 1935 && y < 1946 ? 'the Commonwealth of the Philippines' : null,
    KR: y < 1897 ? 'Joseon Korea' : y < 1910 ? 'the Korean Empire' : y < 1945 ? 'Korea under Japanese rule' : y < 1948 ? 'Korea under Allied occupation' : null,
    KP: y < 1897 ? 'Joseon Korea' : y < 1910 ? 'the Korean Empire' : y < 1945 ? 'Korea under Japanese rule' : y < 1948 ? 'Korea under Allied occupation' : null,
    VN: y < 1887 ? 'the Nguyễn Empire (Đại Nam)' : y < 1945 ? 'French Indochina' : y < 1954 ? 'Vietnam (at war with France)' : y < 1976 ? 'Vietnam (divided)' : null,
    YE: y < 1918 ? 'the Ottoman Empire (Yemen)' : y < 1962 ? 'the Mutawakkilite Kingdom of Yemen' : y < 1990 ? 'North Yemen (the Yemen Arab Republic)' : null,
    FR: y < 1804 ? 'the French Republic (the Consulate)' : y < 1814 ? 'the French Empire' : y < 1848 ? 'the Kingdom of France' : y < 1852 ? 'the Second Republic' : y < 1870 ? 'the Second French Empire' : y >= 1940 && y < 1944 ? 'Vichy France' : null,
    MX: y >= 1864 && y < 1867 ? 'the Second Mexican Empire' : null, EG: y < 1914 ? 'the Khedivate of Egypt' : y < 1953 ? 'the Kingdom of Egypt' : null,
  };
  return R[cc] ?? PACK_NAMES[cc]?.find(([until]) => y < until)?.[1] ?? name;
}

/* ------------------------------------------------------------------ */
/* Money of its time: taxes, pensions, accounts, investments           */
/* ------------------------------------------------------------------ */

/**
 * How much of today's tax bill applied: the US had no income tax before 1913 (bar the Civil War
 * years) and until the Second World War it fell on the well-off; Britain's came and went with the
 * Napoleonic Wars, then stayed from 1842; most countries brought one in between the 1880s and 1914.
 */
export function eraTaxShare(state) {
  // Income tax is a law (StatuteBook): a bill can bring it in early or abolish it.
  const raw = statuteOverride(state, 'incomeTax');
  // statuteIn knows when the world's backstory is overruled by today's law (a life started today).
  const law = raw === false && statuteIn(state, 'incomeTax') ? true : raw;
  if (law === false) return 0;
  // Where the economy runs itself, income tax exists only once a government here passed it.
  if (law == null && REACTIVE.has('incomeTax') && (state.industry?.mode ?? 'emergent') === 'emergent' && state.industry && !statuteIn(state, 'incomeTax')) return 0;
  const share = historyTaxShare(state);
  return law === true && share === 0 ? (yearNow(state) < 1914 ? 0.25 : 0.6) : share;
}
function historyTaxShare(state) {
  const y = yearNow(state);
  if (y >= 1945) return 1;
  const cc = state.character.countryId ?? 'US';
  if (cc === 'US') return y < 1862 ? 0 : y < 1873 ? 0.15 : y < 1913 ? 0 : y < 1942 ? 0.3 : 0.8;
  if (cc === 'GB') return y < 1799 ? 0 : y < 1817 ? 0.2 : y < 1842 ? 0 : y < 1914 ? 0.25 : 0.6;
  // Elsewhere: nothing before the country's income tax (Italy 1864, Japan 1887, Prussia 1891, France 1914…).
  if (y < (INCOME_TAX_FROM[cc] ?? 1890)) return 0;
  return y < 1914 ? 0.25 : 0.6;
}
/** When a state pension first covered workers: Bismarck's in 1889, Britain's 1909/1925, Social Security from 1937. */
/** A state pension from history's date, unless a bill in this world brought one in sooner or ended it (politics/StatuteBook.js). */
export const statePensionExists = (state, cc = state.character.countryId ?? 'US') => statuteIn(state, 'statePension', cc);
/** Defined-contribution accounts: the 401(k) from 1978, IRAs from 1974, Roth IRAs from 1998; elsewhere personal pensions from about 1990. */
export const dcExists = (state) => yearNow(state) >= ((state.character.countryId ?? 'US') === 'US' ? 1978 : 1990);
export const iraExists = (state) => yearNow(state) >= 1974;
export const rothExists = (state) => yearNow(state) >= 1998;
/** Investments: index funds from 1976, tech shares from the 1970s, crypto from 2010. */
const ASSET_FROM = { crypto: 2010, tech: 1975 };
export const assetExists = (state, id) => !(ASSET_FROM[id] > yearNow(state));
/** Old names for the same kind of holding. */
export function periodAssetName(state, id, name) {
  const y = yearNow(state);
  if (id === 'index' && y < 1976) return 'Blue-chip shares (a spread)';
  if (id === 'bonds' && y < 1986) return (state.character.countryId ?? 'US') === 'GB' ? 'Consols and gilts' : 'Government and railway bonds';
  if (id === 'treasuries' && y < 1929) return 'Savings bank deposit';
  return name;
}
/** Credit cards from 1960 (charge cards from 1950), credit scores from 1989. */
export const creditScoresExist = (state) => yearNow(state) >= 1989;

/* ------------------------------------------------------------------ */
/* Crime of its time                                                   */
/* ------------------------------------------------------------------ */

/** When each street crime became possible: no porch pirates before parcel deliveries, no carjacking before cars. */
const CRIME_FROM = {
  porchPirate: 2000, fakeIds: 1970, streetRace: 1930, catalytic: 1975, torchCar: 1920, identity: 1995, ransomware: 2013, knockoffs: 1980,
  growOp: 1975, carjack: 1925, scam: 1995, carTheft: 1910, catalyticConverter: 1975, cyberFraud: 1995, sim: 2000, skimmer: 1990, phishing: 2000, creditFraud: 1960,
};
export const crimeInEra = (state, id) => !(CRIME_FROM[id] > yearNow(state));
/** Drugs and how they were made: cocaine and heroin are old; meth, ecstasy and fentanyl pills are not. */
const DRUG_FROM = { meth: 1970, mdma: 1985, fentanyl: 2013, cocaine: 1885, heroin: 1898 };
/** When the drug trade became a crime: before these laws, opium and cocaine were sold over the chemist's counter (America's Harrison Act 1914, Britain's Dangerous Drugs Act 1920). */
const DRUG_PROHIBITION = { US: 1914, GB: 1920, IE: 1920, CA: 1908, AU: 1906, NZ: 1901, FR: 1916, DE: 1929, NL: 1919, IT: 1923, JP: 1930, CN: 1906, IN: 1930 };
export const drugTradeIllegal = (state) => yearNow(state) >= (DRUG_PROHIBITION[state.character.countryId ?? 'US'] ?? 1925);
const LAB_FROM = { grow: 1975, cook: 1980, press: 2014 };
/**
 * Career options of their day, by what they're called: specialist units, postings, routes and
 * techniques that a job offers (SWAT from 1968, offshore platforms from 1947, hostage negotiators
 * from 1972). An option may also carry its own `from`.
 */
const OPTION_FROM = [
  [/\bSWAT\b|Special Action Force|Special Weapons/i, 1968], [/negotiat(or|ion team)|Hostage/i, 1972], [/Paramedic/i, 1970], [/crash-fire-rescue|Airport (fire|police)/i, 1925],
  [/\bDP vessels|dynamic positioning/i, 1980], [/Offshore (platform|supply)/i, 1947], [/Remote-control operator/i, 1985], [/video-call|Digital services/i, 2005],
  [/Aviation desk/i, 1925], [/TV doctor|television/i, 1950], [/School resource officer/i, 1953], [/K-9|Police dog/i, 1946], [/Gang unit|Gang intelligence/i, 1970],
  [/Traffic \/ motors|motorcycle/i, 1910], [/Internal affairs/i, 1950], [/Dignitary protection/i, 1900], [/Hazmat|hazardous materials/i, 1975], [/Wildland strike team|Hotshot/i, 1947],
  [/Technical rescue|rope rescue/i, 1970], [/Flight (nurse|paramedic|medic)|air ambulance|Helicopter/i, 1950], [/Cyber|digital forensics|data analytics/i, 1995], [/drone/i, 2012],
  [/wiretap/i, 1900], [/body ?cam/i, 2014], [/telehealth|telemedicine/i, 1995],
];
export const optionOfDay = (state, o) => {
  if (!state?.era || !o) return true;
  const y = yearNow(state);
  if (o.from > y) return false;
  const text = `${o.name ?? o.label ?? ''} ${o.desc ?? ''}`;
  return !OPTION_FROM.some(([re, from]) => y < from && re.test(text));
};
export const drugInEra = (state, id) => !(DRUG_FROM[id] > yearNow(state));
export const labInEra = (state, id) => !(LAB_FROM[id] > yearNow(state));

/* ------------------------------------------------------------------ */
/* Businesses of their time                                            */
/* ------------------------------------------------------------------ */

/** When each kind of business could be started (the rest are as old as trade). */
const BUSINESS_FROM = {
  foodTruck: 2008, techStartup: 1995, softwareShop: 1980, solarInstaller: 2005, ambulanceService: 1970, privatePoliceAgency: 1970, privateFireService: 1980,
  nemt: 1990, cdlSchool: 1986, flightSchool: 1927, indieGameStudio: 2005, itSecurityFirm: 1995, medicalBilling: 1970, answeringService: 1950, homeHealth: 1965,
  homeCareAgency: 1965, counselingPractice: 1950, ptClinic: 1925, chiroClinic: 1900, nutritionPractice: 1970, personalTraining: 1980, testPrep: 1950, daycare: 1940,
  hvacContractor: 1930, electrical: 1890, autoShop: 1910, towing: 1915, craneRental: 1950, excavation: 1920, staffingAgency: 1950, productionCompany: 1910,
  recordingStudio: 1925, homeInspection: 1970, shootingRange: 1950, busCharter: 1925, trucking: 1915, charterOperator: 1930, bailBondsAgency: 1898, designStudio: 1920,
  consulting: 1920, vetClinic: 1880, cpaFirm: 1896, salon: 1900, gym: 1900, marketingAgency: 1900, propertyMgmt: 1900, fireProtection: 1900, pestControl: 1900,
  landscaping: 1900, demolitionCo: 1900, movingCompany: 1920, tourBoat: 1900, courier: 1900,
  warehouse3pl: 1975, tutoring: 1975, translationAgency: 1950, opticalShop: 1900, cleaning: 1890, catering: 1880, wasteHauling: 1895,
  developer: 1890, kennel: 1920, securityCompany: 1855, piAgency: 1850, insuranceAgency: 1840, funeralHome: 1850, machineShop: 1840,
  photoStudio: 1850,
};
/** Businesses of the past: no longer started once their day is done. */
const BUSINESS_UNTIL = {
  generalStore: 1965, liveryStable: 1930, smithy: 1955, iceHouse: 1955, boardingHouse: 1965, gristMill: 1945, coalMerchant: 1975,
  dairyRound: 1990, tailorShop: 1975, printShop: 1995, photoStudio: 2005,
};
/** What a kind of business was called before its modern name: [until year, name], oldest first. */
const BUSINESS_NAMES = {
  retail: [[1930, 'Dry Goods Store']],
  restaurant: [[1880, 'Eating House'], [1920, 'Dining Rooms']],
  gym: [[1950, 'Physical Culture Studio']],
  salon: [[1925, 'Barber & Hairdresser']],
  cleaning: [[1950, 'Laundry & Charring Service']],
  autoShop: [[1940, 'Motor Garage']],
  trucking: [[1935, 'Haulage Firm']],
  courier: [[1920, 'Carrier & Express Office']],
  pharmacyStore: [[1950, 'Chemist & Druggist']],
  opticalShop: [[1950, 'Optician']],
  funeralHome: [[1920, 'Undertaker']],
  practice: [[1940, 'Doctor\'s Surgery']],
  dentalPractice: [[1930, 'Dental Surgery']],
  insuranceAgency: [[1930, 'Insurance Office']],
  securityCompany: [[1940, 'Detective & Watchman Agency']],
  piAgency: [[1940, 'Private Detective Agency']],
  catering: [[1940, 'Caterer & Confectioner']],
  developer: [[1945, 'Land & Building Company']],
  consulting: [[1950, 'Efficiency Engineers']],
  marketingAgency: [[1950, 'Advertising Agency']],
  staffingAgency: [[1960, 'Employment Bureau']],
  movingCompany: [[1940, 'Furniture Removers']],
  wasteHauling: [[1950, 'Refuse Carting Company']],
  propertyMgmt: [[1950, 'Rent Collecting Agency']],
  kennel: [[1950, 'Boarding Kennels']],
  homeBuilder: [[1940, 'Housebuilder']],
  constructionCo: [[1920, 'Building Contractor']],
  fireProtection: [[1950, 'Fire Appliance Company']],
  landscaping: [[1950, 'Jobbing Gardener']],
  tourBoat: [[1950, 'Excursion Steamer']],
  pestControl: [[1940, 'Rat-Catcher & Exterminator']],
  privateSchool: [[1900, 'Private Academy']],
};
export const businessInEra = (state, id) => !(BUSINESS_FROM[id] > yearNow(state)) && !(BUSINESS_UNTIL[id] <= yearNow(state));
export const businessUntil = (id) => BUSINESS_UNTIL[id] ?? null;
/** A kind of business by its name in the year being played. */
export function periodBusinessName(id, base) {
  const y = ERA_YEAR;
  return (BUSINESS_NAMES[id] ?? []).find(([until]) => y < until)?.[1] ?? base;
}
export const businessFrom = (id) => BUSINESS_FROM[id] ?? null;
/** Company forms: US LLCs from 1977 (Britain's LLPs from 2000), S corporations from 1958; the SBA lends from 1953; franchising from the 1950s. */
export function entityInEra(state, id) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  if (id === 'llc') return y >= (cc === 'GB' ? 2000 : 1977);
  if (id === 'scorp') return y >= 1958;
  // Incorporation by simple registration: Britain 1856, France 1867, Germany 1870, Italy 1882, Spain
  // 1885, Japan 1893; none in the Soviet years.
  if (id === 'ccorp') {
    if (['RU', 'UA', 'BY'].includes(cc) && y >= 1918 && y < 1991) return false;
    return y >= ({ GB: 1856, IE: 1856, FR: 1867, BE: 1873, DE: 1870, AT: 1899, IT: 1882, ES: 1885, PT: 1867, NL: 1838, JP: 1893, IN: 1850, CN: 1904, BR: 1882, RU: 1836 }[cc] ?? 1850);
  }
  return true;
}
export const smallBizLoansExist = (state) => yearNow(state) >= 1953;
export const franchisesExist = (state) => yearNow(state) >= 1950;

/* ------------------------------------------------------------------ */
/* Civil society of its time                                           */
/* ------------------------------------------------------------------ */

/** When volunteer services, disaster teams, national-service programmes and veterans' posts were founded. */
const ORG_FROM = {
  'svc:ambulance': 1930, 'svc:cap': 1941, 'svc:auxiliary': 1939, 'svc:cert': 1993, 'svc:mrc': 2002, 'svc:police': 1920, 'svc:redcross': 1863, 'svc:sar': 1950,
  'svc:skiPatrol': 1938, 'svc:wildland': 1910,
  'team:fema': 1979, 'team:dmat': 1984, 'team:usar': 1989, 'team:teamRubicon': 2010, 'team:ares': 1935, 'team:sdf': 1917,
  'program:americorps': 1994, 'program:peaceCorps': 1961,
  'role:casa': 1977, 'role:crisisLine': 1958, 'role:pollWorker': 1850, 'role:coach': 1900, 'role:scouts': 1908, 'role:hospice': 1975, 'role:habitat': 1976, 'role:blood': 1940,
  'post:vfw': 1899, 'post:legion': 1919,
};
export const orgInEra = (state, key) => !(ORG_FROM[key] > yearNow(state));
export const orgFrom = (key) => ORG_FROM[key] ?? null;

/* ------------------------------------------------------------------ */
/* Housing of its time                                                 */
/* ------------------------------------------------------------------ */

/** Kinds of property that didn't exist yet: condominiums from the 1960s, strip malls after the war. */
const PROPERTY_FROM = { condo: 1960, stripMall: 1950, aptComplex: 1920 };
export const propertyInEra = (state, id) => !(PROPERTY_FROM[id] > yearNow(state));
/**
 * Home loans as they were: before 1934, a short loan for half the price, renewed or paid off in a lump;
 * FHA loans from 1934, VA loans from 1944, the long fixed-rate mortgage from about 1948, ARMs from 1981.
 */
const LOAN_FROM = { buildingLoan: 1831, fha: 1934, va: 1944, conv30: 1948, conv15: 1948, arm: 1981, commercial: 1900, JP_kouko: 1950, JP_flat35: 2003, JP_variable: 1984 };
const LOAN_UNTIL = { JP_kouko: 2007 };
export const loanInEra = (state, id) => !(LOAN_FROM[id] > yearNow(state)) && !(LOAN_UNTIL[id] <= yearNow(state)) && !(id === 'balloon' && yearNow(state) >= 1948);
/** Housing help: public housing from 1937, vouchers from 1974. */
export const housingVouchersExist = (state) => yearNow(state) >= 1974;
/** The place's own words for rented homes (realestate/HomesOfTheDay.js registers them; Eras stays a leaf). */
let RENT_HERE = null;
export const setRentNames = (fn) => { RENT_HERE = fn; };
/** A rental's name in its day. */
export function periodRentName(state, id, name) {
  const here = RENT_HERE?.(state, id, name);
  if (here) return here;
  const y = yearNow(state);
  if (id === 'apartment' && y < 1920) return 'Rooms in a tenement';
  if (id === 'roommates' && y < 1950) return 'A room in a lodging house';
  if (id === 'subsidized' && y < 1974) return 'Public housing';
  return name;
}

/* ------------------------------------------------------------------ */
/* Country names of the day, everywhere                                 */
/* ------------------------------------------------------------------ */

let ERA_STATE = null;
/** The life being played, so a country's name (Countries.js) reads as it did that year. Set by History. */
/** The life being played, historical or not (for lookups that need its politics: world/GovDepartments.js). */
let LIVE_STATE = null;
export const getLiveState = () => LIVE_STATE;
export const setEraState = (state) => { LIVE_STATE = state ?? null; ERA_STATE = state?.era && state.era.start < PRESENT ? state : null; };
/** Whose money a land used in the year being played: a province of an empire used the empire's (roubles in Bessarabia, lei under Romania). */
export const moneyRulerOf = (cc) => (ERA_STATE && (ERA_STATE.character?.countryId ?? 'US') === cc ? colonyStage(ERA_STATE, cc)?.armyOf ?? null : null);
/** A country's name in the year being played, or its name today. */
export const eraCountryName = (cc, base) => (ERA_STATE ? periodCountryName(ERA_STATE, cc, base) : base);
export const getEraState = () => ERA_STATE;
// Rank ladders read the country of the life being played (Britain's forces have ranks America's don't).
setLadderCountry(() => ERA_STATE?.character?.countryId ?? 'US');
export const eraCountryFlag = (cc, base) => (ERA_STATE ? periodFlagEmoji(ERA_STATE, cc) : base);

/** A two-letter code as its flag emoji. */
export const codeEmoji = (code) => String(code).toUpperCase().replace(/[A-Z]/g, (ch) => String.fromCodePoint(0x1f1e6 + ch.charCodeAt(0) - 65));
/** Flags no emoji draws, as the nearest symbol: the eagle of Prussia and the Reich, the hammer of the Soviets. */
const FLAG_SYMBOL = {
  ussr: '☭', prussia: '🦅', germanEmpire: '🦅', weimar: '🦅', habsburg: '🦅', gdr: '⚒️', yugoslavia: '⭐', qing: '🐉', fiveRaces: '🏳️', papal: '✝️',
  twoSicilies: '⚜️', bourbon: '⚜️', sardinia: '✠', italyKingdom: '🇮🇹', usStars: '🇺🇸', gbPre1801: '🇬🇧', redEnsign: '🇬🇧', blueEnsign: '🇬🇧',
  iranLionSun: '🦁', brazilEmpire: '🇧🇷', egyptKingdom: '🇪🇬', portugalMonarchy: '🇵🇹', libyaGreen: '🟩', southAfrica1928: '🇿🇦', bavaria: '🔷',
  wurttemberg: '🦌', saxony: '🟩', baden: '🟨', hamburg: '🏰', frankfurt: '🦅', hesse: '🦁', krakow: '🏰', danzig: '⚓', transvaal: '🇿🇦',
  orangeFreeState: '🍊', zulu: '🛡️', quaiti: '🏳️', southVietnam: '🇻🇳', southYemen: '🇾🇪',
};
/** A flag of the day as an emoji (for lists and pickers that can't draw images). */
export function flagEmoji(f) {
  if (!f) return '🏳️';
  if (typeof f === 'string') return f.length === 2 ? codeEmoji(f) : FLAG_SYMBOL[f] ?? '🏳️';
  return f.img ? codeEmoji(f.img) : FLAG_SYMBOL[f.id] ?? '🏳️';
}
export const periodFlagEmoji = (state, cc) => flagEmoji(periodFlag(state, cc));

/** The state a city of your country belonged to this year (East Germany, Bavaria), or null where it's the country's own. */
export function cityStateOfDay(state, regionId) {
  if (!state?.era || yearNow(state) >= PRESENT) return null;
  const r = regionStateAt(regionId, yearNow(state));
  return r ? { name: r.name, flag: flagEmoji(r.flag), spec: r.flag ? (r.flag.length === 2 ? { img: r.flag.toUpperCase() } : { id: r.flag }) : periodFlag(state, state.character?.countryId ?? 'US'), kind: r.kind } : null;
}
/**
 * A border inside today's country (the inner German border, the 17th parallel): why you can't simply
 * move from one city to the other this year, or null. Communist states kept their people in.
 */
export function innerBorder(state, fromRegion, toRegion) {
  const a = cityStateOfDay(state, fromRegion);
  const b = cityStateOfDay(state, toRegion);
  if ((a?.name ?? null) === (b?.name ?? null)) return null;
  if (a?.kind === 'eastbloc' || b?.kind === 'eastbloc') return `The border between ${a?.name ?? 'here'} and ${b?.name ?? 'there'} is closed`;
  return null;
}

/* ------------------------------------------------------------------ */
/* Names of institutions in their day                                  */
/* ------------------------------------------------------------------ */

/**
 * Agencies and programmes by the names of the year being played, applied to rendered text in past
 * lives: the Bureau of Investigation before the FBI, the Bureau of Internal Revenue before the IRS,
 * CHAMPUS before TRICARE, a crisis line before 988, the Dow before the S&P 500.
 */
/** Is the life being played in this country? (Renames for acronyms that mean other things elsewhere.) */
const inCountry = (cc) => (getEraState()?.character?.countryId ?? 'US') === cc;
const RENAMES = [
  // Words of their day, wherever the text comes from.
  // Soybeans became an American field crop in the 1920s; before, corn and wheat (or oats).
  // Taiwan's All-out Defense Mobilization Agency dates from January 2022; before, simply the armed forces' reserve.
  [/All-out Defense Mobilization reserve/g, 2022, () => 'Republic of China Armed Forces reserve'],
  [/Corn & soybeans/g, 1925, () => 'Corn & wheat'], [/crop insurance takes the edge off bad years/g, 1938, () => 'a good year pays the debts, a bad one adds to them'],
  // British fire and ambulance services before the 2004 reforms, and the rank names they replaced.
  // Britain's fire brigades were nationalised as the National Fire Service from August 1941 to 1948.
  [/\b((?:[A-Z][\w'-]*,? (?:and )?)+(?:Fire and Rescue Service|Fire Brigade|Fire Service))\b/g, 1948, (y, whole) => ((getEraState()?.character?.countryId ?? 'US') === 'GB' && y >= 1941 && whole !== 'National Fire Service' ? 'National Fire Service' : whole)],
  [/Fire (?:and|&|\u0001) Rescue Service/g, 2004, () => 'Fire Brigade'],
  [/\bCrew Manager\b/g, 2006, () => 'Leading Firefighter'], [/\bWatch Manager\b/g, 2006, () => 'Sub-Officer'],
  // Firemen until the 1970s, everywhere English was spoken (after the rank renames above).
  [/\bFirefighters\b/g, 1975, () => 'Firemen'], [/\bFirefighter\b/g, 1975, () => 'Fireman'],
  // Rung for rung (the 2004–06 roles replaced Leading Fireman, Sub-Officer, Station Officer, ADO, DO and SDO in turn).
  [/\bStation Manager\b/g, 2006, () => 'Station Officer'], [/\bGroup Manager\b/g, 2006, () => 'Assistant Divisional Officer'], [/\bArea Manager\b/g, 2006, () => 'Divisional Officer'],
  // HM Prison Service before Fresh Start (1987) and the governor grades' old names.
  // Warders became prison officers in 1919 (Britain; the dominions soon after).
  [/\bPrison Officer\b/g, 1919, () => 'Warder'], [/\bSupervising Officer\b/g, 1987, () => 'Senior Officer'], [/\bCustodial Manager\b/g, 1987, () => 'Principal Officer'], [/\bGoverning Governor\b/g, 1990, () => 'Governor'],
  [/\bPrison Group Director\b/g, 2017, (y) => (y >= 1990 ? 'Area Manager (Prison Service)' : 'Regional Director (Prisons)')], [/\bChief Executive of the Prison Service\b/g, 1993, (y) => (y >= 1963 ? 'Director General of the Prison Service' : 'Chairman of the Prison Commission')],
  [/Ambulance Service NHS Trust/g, 1992, () => 'Ambulance Service'], [/\bEmergency Care Assistant\b/g, 2005, (y) => (y >= 1970 ? 'Ambulance Technician' : 'Ambulanceman')],
  [/\bStudent Police Constable\b/g, 2006, () => 'Probationer Constable'], [/\bPolice Scotland\b/g, 2013, (y) => (y >= 1975 ? 'the regional police' : 'the burgh police')],
  [/SDIS — centre de secours de/g, 1996, () => 'Corps de sapeurs-pompiers de'],
  [/\bthe emergency department patched you up\b/g, 1960, (y) => (y >= 1900 ? 'the casualty ward patched you up' : 'the surgeon patched you up')],
  [/\bmoved three states away\b/g, PRESENT, () => ((getEraState()?.character?.countryId ?? 'US') === 'US' ? 'moved three states away' : 'moved to the other end of the country')],
  // Youth courts and parole, by country (America's words otherwise).
  [/^Adjudicated delinquent: /g, PRESENT, () => { const c = getEraState()?.character?.countryId ?? 'US'; return c === 'US' ? 'Adjudicated delinquent: ' : ['GB', 'IE', 'AU', 'NZ'].includes(c) ? 'Found guilty in the juvenile court: ' : 'Found guilty in the children\'s court: '; }],
  [/The parole board granted you early release\./g, PRESENT, (y) => ((getEraState()?.character?.countryId ?? 'US') === 'US' ? (y >= 1910 ? 'The parole board granted you early release.' : 'The governor granted you an early pardon.') : y >= 1968 && ['GB', 'IE'].includes(getEraState()?.character?.countryId) ? 'The parole board granted you early release.' : 'You were let out early for good conduct.')],
  [/\bover a long video call\b/g, 2005, (y) => (y >= 1920 ? 'in a long telephone call' : 'in a long letter')],
  [/A WhatsApp group, a few stickers in windows/g, 2012, () => 'A meeting in the church hall, a few cards in windows'],
  [/\bwatched it on a phone with the sound off\b/g, 2008, (y) => (y >= 1950 ? 'watched it on the television with the sound down' : 'listened for news from the street')],
  [/Early sepsis\. Antibiotics went in within the hour/g, 1944, () => 'Childbed fever. You kept her cool and clean and prayed'],
  [/\bnew subdivisions, new schools, traffic\b/g, 1910, () => 'new streets, new schools, crowded trams'],
  [/\. The body cam was running\b/g, 2014, () => '. A bystander saw it all'],
  [/\bcouch up three flights of stairs\b/g, 1950, () => 'sideboard up three flights of stairs'],
  [/Missiles hit an apartment block across the street\. You spent the night in the subway\./g, 1955, () => 'Bombs fell on the block across the street. You spent the night in the shelter.'],
  [/\bwith permanent marker\b/g, 1960, () => 'with a lump of coal'],
  [/\ba county-lines investigation\b/g, 2012, () => 'a drugs investigation'],
  [/\ba phone you weren't allowed to switch off\b/g, 1995, () => 'a message you weren\'t allowed to forget'],
  [/\bthe older boys from the estate\b/g, 1950, () => 'the older boys from the yards'],
  [/\bA documentary about the royal finances\b/g, 1955, () => 'A newspaper exposé of the royal finances'],
  [/\bon a golf course\b/g, 1890, () => 'in an open field'],
  [/\bwent to collections\b/g, 1950, () => 'were handed to a debt collector'],
  [/\bafter high school\b/g, 1945, () => 'after leaving school'],
  [/\bbought a condo\b/g, 1965, () => ((getEraState()?.character?.countryId ?? 'US') === 'US' ? 'bought a row house' : 'bought a flat')],
  [/\btraumatic brain injury\b/g, 1960, () => 'a serious head injury'],
  [/\bthe interstate\b/g, 1956, (y) => (y >= 1920 ? 'the highway' : 'the turnpike')],
  [/\bsupermarket labels\b/g, 1930, () => 'shop signs'],
  [/\bwithout a selfie\b/g, 2010, () => 'without signing an autograph'],
  [/\ban app redesign for\b/g, 2009, () => 'a catalogue for'],
  [/\ba website for\b/g, 1995, () => 'a brochure for'],
  [/\bembarrassing emails\b/g, 1995, () => 'embarrassing letters'],
  [/\bEmail them\b/g, 1985, () => 'Write to them'],
  [/\bthe airport road\b/g, 1925, () => 'the harbour road'],
  [/\bCT \/ MRI Technologist\b/g, 1977, () => 'X-ray Technician'],
  [/"Is that a crypto\?"/g, 2010, () => '"Is that a kind of bond?"'],
  [/\bemails the\b/g, 1995, () => 'writes to the'],
  [/\bemailed you\b/g, 1995, () => 'wrote to you'],
  [/Minist(?:è|&egrave;)re de l(?:'|&#39;)Europe et des Affaires (?:é|&eacute;)trang(?:è|&egrave;)res/g, 2017, () => 'Ministère des Affaires étrangères'],
  [/Acting \(Film, TV (?:&|&amp;) Theater\)/g, 1950, (y) => (y >= 1910 ? 'Acting (Stage & Screen)' : 'Acting (the Stage)')],
  [/Intelligence Analysis \(CIA · DIA · NGA\)/g, 1947, (y) => (y >= 1942 ? 'Intelligence Analysis (OSS · Army G-2)' : 'Intelligence Analysis (Army & Navy intelligence)')],
  // Intelligence services by their names of the day (career/SpyLife.js). Approximation: one name per era where services merged and split.
  [/Central Intelligence Agency (?:—|&mdash;) Directorate of Operations/g, 1973, (y) => (y >= 1952 ? 'Central Intelligence Agency — Directorate of Plans' : 'Central Intelligence Agency — Office of Special Operations')],
  // Numerical control came to the machine shop in the 1950s; computer control (CNC) from the early 1970s.
  [/\bCNC machining\b/g, 1972, (y) => (y >= 1955 ? 'NC machining' : 'Machine shop (lathe and mill)')],
  [/\bSIS (?:—|&mdash;) Vauxhall Cross\b/g, 1994, (y) => (y >= 1964 ? 'SIS — Century House' : y >= 1926 ? 'SIS — 54 Broadway' : 'Secret Service Bureau — Whitehall Court')],
  [/Secret Intelligence Service \(MI6\)/g, 1920, () => 'Secret Service Bureau (Foreign Section)'],
  [/\bMI5 (?:—|&mdash;) Thames House\b/g, 1994, (y) => (y >= 1976 ? 'MI5 — Curzon Street House' : y >= 1945 ? 'MI5 — Leconfield House' : y >= 1939 ? 'MI5 — St James\'s Street' : y >= 1934 ? 'MI5 — Thames House' : 'MI5 — Cromwell Road')],
  [/\bGCHQ (?:—|&mdash;) Cheltenham\b/g, 1952, (y) => (y >= 1946 ? 'GCHQ — Eastcote' : y >= 1939 ? 'GC&CS — Bletchley Park' : 'GC&CS — Broadway Buildings')],
  [/\bGCHQ\b/g, 1946, () => 'Government Code and Cypher School'],
  [/Foreign Intelligence Service \(SVR\)/g, 1992, (y) => (y >= 1954 ? 'KGB First Chief Directorate' : y >= 1946 ? 'MGB (foreign intelligence)' : y >= 1934 ? 'NKVD Foreign Department (INO)' : y >= 1923 ? 'OGPU Foreign Department (INO)' : y >= 1917 ? 'Cheka Foreign Department' : 'the Okhrana (foreign agency)')],
  [/\bFSB Border Service\b/g, 2003, (y) => (y >= 1993 ? 'Federal Border Service' : y >= 1957 ? 'KGB Border Troops' : y >= 1917 ? 'NKVD-MVD Border Troops' : 'Separate Corps of Border Guards')],
  [/\bDGSE Direction technique\b/g, 1982, (y) => (y >= 1946 ? 'SDECE technical service' : 'Deuxième Bureau (codes)')],
  [/\bDGSE\b/g, 1982, (y) => (y >= 1946 ? 'SDECE' : y >= 1944 ? 'DGER' : y >= 1942 ? 'BCRA' : 'Deuxième Bureau')],
  [/\bDGSI (?:—|&mdash;) Levallois-Perret\b/g, 2014, (y) => (y >= 2008 ? 'DCRI — Levallois-Perret' : 'DST — rue des Saussaies')],
  [/\bDGSI\b/g, 2014, (y) => (y >= 2008 ? 'DCRI' : y >= 1944 ? 'DST' : 'Sûreté générale')],
  [/\bCanadian Security Intelligence Service\b/g, 1984, () => 'RCMP Security Service'],
  [/\bCSIS Intelligence Officer\b/g, 1984, () => 'RCMP Security Service Officer'],
  [/\bAISE (?:—|&mdash;) Forte Braschi\b/g, 2007, (y) => `${y >= 1977 ? 'SISMI' : y >= 1965 ? 'SID' : y >= 1949 ? 'SIFAR' : 'SIM'} — Forte Braschi`],
  [/\bAISE \(foreign intelligence\)/g, 2007, (y) => (y >= 1977 ? 'SISMI (military intelligence)' : y >= 1965 ? 'SID (defence intelligence)' : y >= 1949 ? 'SIFAR (armed forces intelligence)' : 'SIM (military intelligence)')],
  [/\bResearch and Analysis Wing \(R&AW\)|\bR&AW (?:—|&mdash;) CGO Complex\b/g, 1968, () => 'Intelligence Bureau (external wing)'],
  [/\bMinistry of State Security\b|\bMSS (?:—|&mdash;) Beijing\b/g, 1983, (y) => (y >= 1955 ? 'Central Investigation Department' : 'Social Affairs Department')],
  [/\bABIN \(Agência Brasileira de Inteligência\)|\bABIN (?:—|&mdash;) Brasília\b/g, 1999, (y) => (y >= 1990 ? 'SAE (Secretaria de Assuntos Estratégicos)' : y >= 1964 ? 'SNI (Serviço Nacional de Informações)' : 'SFICI')],
  [/\bCentro Nacional de Inteligencia \(CNI\)|\bCNI (?:—|&mdash;) Madrid\b/g, 2002, (y) => (y >= 1977 ? 'CESID' : 'SECED')],
  [/(\bCentro Nacional de Inteligencia\b|\bCNI (?:—|&mdash;) Mexico City\b)/g, 2018, (y, whole) => ((getEraState()?.character?.countryId ?? 'US') !== 'MX' ? whole : y >= 1989 ? 'CISEN' : y >= 1985 ? 'DISEN' : 'Dirección Federal de Seguridad')],
  [/\bAIVD \(Buitenland\)|\bAIVD (?:—|&mdash;) Zoetermeer\b/g, 2002, (y) => (y >= 1994 ? 'BVD' : y >= 1972 ? 'IDB (Inlichtingendienst Buitenland)' : 'BID (Buitenlandse Inlichtingendienst)')],
  [/(\bNational Intelligence Service\b|\bNIS (?:—|&mdash;) (?:Naegok-dong|Nairobi)\b)/g, 2010, (y, whole) => { const c = getEraState()?.character?.countryId ?? 'US'; if (c === 'KR') return y >= 1999 ? whole : y >= 1981 ? 'Agency for National Security Planning' : 'Korean Central Intelligence Agency'; if (c === 'KE') return y >= 1999 ? 'National Security Intelligence Service' : 'Directorate of Security Intelligence (Special Branch)'; return whole; }],
  [/\bCommon Test for University Admissions\b/g, 2021, (y) => (y < 1979 ? 'university entrance examinations' : y < 1990 ? 'Joint First-Stage Achievement Test' : 'National Center Test')],
  [/\bINTUC\b/g, 1947, (y) => (y >= 1920 ? 'the AITUC' : 'the workers\' association')],
  [/\bunder erasure from the Federal Central Register\b/g, 1971, () => 'from the criminal register'],
  [/\bFederal Central Register\b/g, 1971, () => 'criminal register'],
  // The Soviet and Russian militsiya (1917–2011), before the police of 2011.
  [/\bPolice of Russia \(MVD\)/g, 2011, (y) => (y < 1918 ? 'Imperial Russian Police' : y < 1992 ? 'Soviet Militsiya (MVD)' : 'Militsiya (MVD of Russia)')],
  [/\b(Ryadovoy|Serzhant|Starshina|Leitenant|Kapitan|Mayor|Polkovnik|General-mayor|General-leitenant|General-polkovnik) politsii\b/g, 2011, (y, r) => `${r} militsii`],
  [/\bMoscow University of the MVD\b/g, 2002, (y) => (y < 1992 ? 'Higher School of the MVD of the USSR' : 'Moscow Institute of the MVD')],
  // Poland: the State Police (1919–39), the Blue Police under occupation, the Milicja Obywatelska (1944–90), the Policja from 1990.
  [/\bKomenda Stołeczna Policji\b/g, 1990, (y) => (y < 1919 ? 'the Russian imperial police in Warsaw' : y < 1939 ? 'Komenda Policji Państwowej m.st. Warszawy' : y < 1945 ? 'the Blue Police (granatowa policja) in Warsaw' : 'Komenda Stołeczna Milicji Obywatelskiej')],
  [/\bKomenda Miejska Policji w\b/g, 1990, (y) => (y < 1919 ? 'the Russian imperial police in' : y < 1939 ? 'Komenda Policji Państwowej w' : y < 1945 ? 'the Blue Police (granatowa policja) in' : 'Komenda Miejska Milicji Obywatelskiej w')],
  [/\bKomendant Główny Policji\b/g, 1990, (y) => (y < 1939 ? 'Komendant Główny Policji Państwowej' : y < 1945 ? 'commander of the Blue Police' : 'Komendant Główny Milicji Obywatelskiej')],
  [/\bPolicja\b(?! Państwowa)/g, 1990, (y) => (y < 1919 ? 'the Russian imperial police' : y < 1939 ? 'Policja Państwowa' : y < 1945 ? 'the Blue Police' : 'Milicja Obywatelska (MO)')],
  // The militia's ranks were the army's (porucznik MO, kapitan MO…), 1945–90.
  // The State Police (1919–39) had no młodszy inspektor: a podinspektor commanded the city.
  [/\b(Podkomisarz|Nadkomisarz|Komisarz|Podinspektor|Młodszy inspektor|Nadinspektor|Generalny inspektor|Inspektor)\b/g, 1990, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'PL' ? r : y < 1945 ? (y >= 1919 && r === 'Młodszy inspektor' ? 'Podinspektor' : r) : { Podkomisarz: 'Podporucznik MO', Komisarz: 'Porucznik MO', Nadkomisarz: 'Kapitan MO', Podinspektor: 'Major MO', 'Młodszy inspektor': 'Podpułkownik MO', Inspektor: 'Pułkownik MO', Nadinspektor: 'Generał brygady MO', 'Generalny inspektor': 'Generał dywizji MO' }[r])],
  [/\bPaństwowa Straż Pożarna \(PSP\)|\bKomenda Miejska PSP\b/g, 1992, (y) => (y < 1918 ? 'the town fire brigade (straż ogniowa)' : y < 1950 ? 'the municipal fire brigade (zawodowa straż pożarna)' : 'Zawodowa Straż Pożarna (ZSP)')],
  // The constables, NCOs and aspirants: the State Police's posterunkowi and przodownicy (1919–44, kept by the
  // Blue Police), then the militia's army ranks (szeregowy MO, kapral MO…, 1945–90); the Policja's from 1990.
  [/(\bStarszy posterunkowy\b|\bPosterunkowy\b|\bSierżant \(służba patrolowa\)|\bStarszy sierżant \(kierownik zmiany\)|\bAspirant \(dochodzeniowiec\)|\bStarszy aspirant \(wydział kryminalny\)|\bAspirant sztabowy \(wydział kryminalny\))/g, 1990, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'PL' || y < 1919 ? r : (y < 1945 ? {
    'Sierżant (służba patrolowa)': 'Przodownik (służba patrolowa)', 'Starszy sierżant (kierownik zmiany)': 'Starszy przodownik (kierownik posterunku)',
    'Aspirant (dochodzeniowiec)': 'Przodownik (Policja Śledcza)', 'Starszy aspirant (wydział kryminalny)': 'Starszy przodownik (Policja Śledcza)', 'Aspirant sztabowy (wydział kryminalny)': 'Aspirant (Policja Śledcza)',
  } : {
    Posterunkowy: 'Szeregowy MO', 'Starszy posterunkowy': 'Kapral MO', 'Sierżant (służba patrolowa)': 'Sierżant MO (służba patrolowa)', 'Starszy sierżant (kierownik zmiany)': 'Starszy sierżant MO (kierownik zmiany)',
    'Aspirant (dochodzeniowiec)': 'Sierżant MO (dochodzeniowiec)', 'Starszy aspirant (wydział kryminalny)': 'Starszy sierżant MO (wydział kryminalny)', 'Aspirant sztabowy (wydział kryminalny)': 'Chorąży MO (wydział kryminalny)',
  })[r] ?? r)],
  // The fire service's aspirant and brygadier ranks date from the PSP (1992). Approximation: the ZSP of 1950–91
  // ranked its officers on the army's pattern "pożarnictwa"; the municipal brigades before by their posts.
  [/(\b(?:Młodszy aspirant|Aspirant|Młodszy brygadier|Starszy brygadier|Nadbrygadier|Brygadier|Generał brygadier) \((?:dowódca zastępu|dowódca zmiany JRG|dowódca JRG|zastępca komendanta|komendant miejski|komendant wojewódzki|Komendant Główny PSP)\))/g, 1992, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'PL' ? r : (y >= 1950 ? {
    'Młodszy aspirant (dowódca zastępu)': 'Chorąży pożarnictwa (dowódca zastępu)', 'Aspirant (dowódca zmiany JRG)': 'Podporucznik pożarnictwa (dowódca zmiany)', 'Młodszy brygadier (dowódca JRG)': 'Kapitan pożarnictwa (dowódca jednostki)',
    'Brygadier (zastępca komendanta)': 'Major pożarnictwa (zastępca komendanta)', 'Starszy brygadier (komendant miejski)': 'Podpułkownik pożarnictwa (komendant rejonowy)', 'Nadbrygadier (komendant wojewódzki)': 'Pułkownik pożarnictwa (komendant wojewódzki)',
    'Generał brygadier (Komendant Główny PSP)': 'Komendant Główny Straży Pożarnych (pułkownik pożarnictwa)',
  } : {
    'Młodszy aspirant (dowódca zastępu)': 'Dowódca zastępu', 'Aspirant (dowódca zmiany JRG)': 'Dowódca zmiany', 'Młodszy brygadier (dowódca JRG)': 'Oficer pożarnictwa (dowódca oddziału)',
    'Brygadier (zastępca komendanta)': 'Zastępca komendanta straży', 'Starszy brygadier (komendant miejski)': 'Komendant straży pożarnej', 'Nadbrygadier (komendant wojewódzki)': 'Wojewódzki inspektor pożarnictwa',
    'Generał brygadier (Komendant Główny PSP)': 'Główny inspektor pożarnictwa (Ministerstwo Spraw Wewnętrznych)',
  })[r] ?? r)],
  [/(\bJednostka Ratowniczo-Gaśnicza\b)/g, 1992, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'PL' ? r : 'strażnica')],
  // The ambulance service before the 2006 act: sanitariusze, felczers and nurses beside the doctor; the air ambulance
  // was Lotnictwo Sanitarne until LPR (2000). Approximation: the ratownik medyczny is dated from the first courses (1999).
  [/(\bRatownik medyczny \(początkujący\)|\bRatownik medyczny\b|\bKierownik zespołu ratownictwa medycznego\b)/g, 1999, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'PL' ? r : ({
    'Ratownik medyczny (początkujący)': 'Sanitariusz (pogotowie ratunkowe)', 'Ratownik medyczny': y < 1975 ? 'Felczer (pogotowie ratunkowe)' : 'Pielęgniarz pogotowia ratunkowego', 'Kierownik zespołu ratownictwa medycznego': 'Lekarz pogotowia ratunkowego (karetka reanimacyjna)',
  })[r] ?? r)],
  [/(\bRatownik Lotniczego Pogotowia Ratunkowego \(LPR\))/g, 2000, (y) => (y >= 1955 ? 'Lekarz Lotnictwa Sanitarnego' : 'Lekarz pogotowia ratunkowego (wyjazdy dalekie)')],
  [/(\bPaństwowe Ratownictwo Medyczne\b)/g, 2006, () => 'Pogotowie Ratunkowe'],
  [/(\bWojewódzki koordynator ratownictwa medycznego\b)/g, 2006, () => 'Dyrektor wydziału zdrowia (urząd wojewódzki)'],
  // The Border Guard (Straż Graniczna) of 1928–39 and from 1991; the Customs Guard before it; the WOP (army border troops) between.
  [/(\bStraż Graniczna\b)/g, 1991, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'PL' ? r : y >= 1945 ? 'Wojska Ochrony Pogranicza (WOP)' : y >= 1939 ? 'the occupiers\' border guard (Grenzschutz)' : y >= 1928 ? r : y >= 1920 ? 'Straż Celna' : 'the Russian border guard')],
  [/(\bLotnisko Chopina\b)/g, 2001, (y) => (y >= 1934 ? 'Lotnisko Okęcie' : 'Lotnisko Mokotów')],
  [/\bthe National Health Fund \(NFZ\)/g, 2003, (y) => (y >= 1999 ? 'the regional sickness fund (Kasa Chorych)' : y >= 1945 ? 'the state health service (ZOZ)' : y >= 1920 ? 'the sickness fund (kasa chorych)' : 'the parish doctor')],
  [/\bthe NFZ\b/g, 2003, (y) => (y >= 1999 ? 'the Kasa Chorych' : y >= 1945 ? 'the state health service' : 'the sickness fund')],
  [/\bRodzina 800\+/g, 2024, (y) => (y >= 2016 ? 'Rodzina 500+' : y >= 1947 ? 'zasiłek rodzinny (family allowance)' : 'no child benefit')],
  [/\bAgencja Wywiadu \(AW\)|\bAgencja Bezpieczeństwa Wewnętrznego \(ABW\)/g, 2002, () => 'Urząd Ochrony Państwa (UOP)'],
  [/\bCentralne Biuro Śledcze Policji \(CBŚP\)/g, 2014, () => 'Centralne Biuro Śledcze (CBŚ)'],
  [/\bPPK \(Pracownicze Plany Kapitałowe\)/g, 2019, (y) => (y >= 1999 ? 'OFE (open pension fund)' : 'no workplace pension')],
  [/\bŚwiadectwo dojrzałości \(matura\)/g, 2005, () => 'Świadectwo dojrzałości (the old matura)'],
  // Ukraine: the Soviet and Ukrainian militsiya before the National Police of 2015; the State Emergency Service from 2012.
  [/\bNational Police of Ukraine\b/g, 2015, (y) => (y < 1918 ? 'Imperial Russian Police' : y < 1992 ? 'Soviet Militsiya (MVD of the Ukrainian SSR)' : 'Militsiya (Ministry of Internal Affairs of Ukraine)')],
  [/\bMain Directorate of the National Police in\b/g, 2015, (y) => (y < 1992 ? 'Militsiya directorate of' : 'Main Directorate of the MVS in')],
  [/\b(Ryadovyi|Serzhant|Starshyi serzhant|Leitenant|Starshyi leitenant|Kapitan|Maior|Pidpolkovnyk|Polkovnyk) politsii\b/g, 2015, (y, r) => `${r} militsii`],
  [/\bGeneral of Police\b/g, 2015, () => 'General of the Militsiya'], [/\bHead of the National Police\b/g, 2015, () => 'Head of the Militsiya'],
  [/\bState Emergency Service of Ukraine \(DSNS\)/g, 2012, (y) => (y < 1918 ? 'the town fire brigade' : y < 1992 ? 'the Fire Protection Service (MVD of the Ukrainian SSR)' : y < 1996 ? 'the State Fire Guard' : 'the Ministry of Emergencies (MNS)')],
  [/(\bHead of the State Emergency Service of Ukraine\b)/g, 2012, (y) => (y < 1918 ? 'Chief of the town fire brigade' : y < 1992 ? 'Head of the Fire Protection Directorate (MVD of the Ukrainian SSR)' : y < 1996 ? 'Head of the State Fire Guard' : 'Head of the State Fire Safety Department (MNS)')],
  [/(\bDSNS state fire and rescue unit\b)/g, 2012, (y) => (y < 1918 ? 'town fire brigade' : y < 1992 ? 'militarised fire brigade (MVD)' : y < 1996 ? 'State Fire Guard unit' : 'MNS fire and rescue unit')],
  [/(\bDSNS\b)/g, 2012, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'UA' ? r : y < 1918 ? 'fire brigade' : y < 1992 ? 'fire protection' : y < 1996 ? 'State Fire Guard' : 'MNS')],
  // Iran: the Nazmiyeh, then the Shahrbani (national police, 1935–91; the Gendarmerie in the countryside and on
  // the borders); merged with the Gendarmerie and the revolutionary komitehs into NAJA in 1991; FARAJA from 2021.
  [/(\bLaw Enforcement Command \(FARAJA\))/g, 2021, (y) => (y >= 1991 ? 'Law Enforcement Force (NAJA)' : y >= 1935 ? 'National Police (Shahrbani)' : 'the Nazmiyeh (police)')],
  [/(\bSardar \(Deputy Commander of FARAJA\))/g, 2021, (y) => (y >= 1991 ? 'Sardar (Deputy Commander of NAJA)' : y >= 1979 ? 'Sartip (Deputy Chief of the Shahrbani)' : 'Sarlashkar (Deputy Chief of the Shahrbani)')],
  [/(\bCommander of FARAJA\b)/g, 2021, (y) => (y >= 1991 ? 'Commander of NAJA' : y >= 1935 ? 'Chief of the Shahrbani' : 'Chief of the Nazmiyeh')],
  [/(\bFARAJA\b)/g, 2021, (y) => (y >= 1991 ? 'NAJA' : y >= 1935 ? 'Shahrbani' : 'Nazmiyeh')],
  [/(\bBorder Guard Command \(Marzbani\)|\bBorder Guard(?= — (?:Imam Khomeini|Mirjaveh)))/g, 2000, (y) => (y >= 1991 ? 'NAJA border guard' : y >= 1979 ? 'Gendarmerie of the Islamic Republic (border regiments)' : 'Imperial Iranian Gendarmerie (border regiments)')],
  [/(\bImam Khomeini International Airport\b)/g, 2004, (y) => (y >= 1938 ? 'Mehrabad Airport' : 'Qal\'eh Morghi airfield')],
  [/(\bMoral Security Police \(gasht-e ershad\))/g, 2006, (y) => (y >= 1979 ? 'morality patrols (the komitehs, then NAJA)' : 'Shahrbani beat police')],
  // Egypt: Cairo's airport was Almaza (Heliopolis) until the wartime Payne Field became King Farouk Airport, Cairo International in 1963.
  // Nuweiba's ferry port opened in the 1980s, after the Sinai's return; before it, Port Said.
  [/(\bNuweiba port\b)/g, 1985, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'EG' ? r : 'Port Said')],
  [/(\bCairo International Airport\b)/g, 1963, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'EG' ? r : y >= 1946 ? 'Farouk Airport (Cairo)' : y >= 1932 ? 'Almaza Airport (Heliopolis)' : 'the Port of Alexandria')],
  [/\bthe Programme of Medical Guarantees \(NSZU\)/g, 2018, (y) => (y < 1918 ? 'the zemstvo doctor' : y < 1992 ? 'the Soviet polyclinic (Semashko system)' : 'the state polyclinic and hospital system')],
  [/\bthe NSZU\b/g, 2018, (y) => (y < 1992 ? 'the polyclinic' : 'the state polyclinic')],
  [/\bNational Multi-Subject Test \(NMT\)/g, 2022, (y) => (y >= 2008 ? 'External Independent Testing (ZNO)' : 'the university entrance examinations')],
  [/\bPeople's Deputy of Ukraine\b/g, 1991, (y) => (y >= 1938 ? 'Deputy of the Supreme Soviet of the Ukrainian SSR' : 'Deputy of the Central Rada')],
  [/\bTerritorial Defence Forces\b/g, 2022, (y) => (y >= 2014 ? 'territorial defence battalions' : 'the army reserve')],
  // Colombia: the DAS (1960–2011) and the SIC before the DNI; the Seguro Social (ICSS 1946, ISS 1977) before Ley 100 (1993) and
  // Colpensiones (2012); the jueces de instrucción before the Fiscalía (1991); the Examen de Estado before Saber 11 (2014);
  // the Fuerza Aérea Colombiana (1943) before the Aeroespacial (2023); Prisiones before INPEC (1992); the DIN before the DIAN (1993).
  [/\bDirección Nacional de Inteligencia \(DNI\)/g, 2011, (y) => (y >= 1960 ? 'Departamento Administrativo de Seguridad (DAS)' : y >= 1953 ? 'Servicio de Inteligencia Colombiano (SIC)' : 'the Policía Nacional\'s detectives')],
  [/\bMigración Colombia\b/g, 2011, (y) => (y >= 1960 ? 'the DAS (extranjería)' : 'the immigration office')],
  [/\bPensión de vejez \(Colpensiones \/ fondo privado\)/g, 1994, (y) => (y >= 1977 ? 'Pensión de vejez (Instituto de Seguros Sociales)' : y >= 1946 ? 'Pensión de vejez (Instituto Colombiano de Seguros Sociales)' : 'no old-age pension')],
  [/\bColpensiones\b/g, 2012, (y) => (y >= 1977 ? 'the ISS (Seguro Social)' : y >= 1946 ? 'the ICSS (Seguro Social)' : 'no pension fund')],
  [/\bthe EPS \(Sistema General de Seguridad Social en Salud\)/g, 1994, (y) => (y >= 1946 ? 'the Seguro Social' : 'the hospital de caridad')],
  [/\bthe EPS\b/g, 1994, (y) => (y >= 1946 ? 'the Seguro Social' : 'the hospital de caridad')],
  [/\bFiscalía — Dirección Seccional de\b/g, 1992, () => 'Juzgado de instrucción criminal de'],
  [/\bFiscal General de la Nación\b/g, 1992, () => 'Procurador General de la Nación'],
  [/\bSaber 11 \(ICFES\)/g, 2014, (y) => (y >= 1968 ? 'Examen de Estado (ICFES)' : 'the university\'s own admission exam')],
  [/\bFuerza Aeroespacial Colombiana\b/g, 2023, (y) => (y >= 1943 ? 'Fuerza Aérea Colombiana' : y >= 1919 ? 'Aviación Militar' : 'the Army')],
  [/\bINPEC \(Instituto Nacional Penitenciario y Carcelario\)/g, 1992, () => 'Dirección General de Prisiones'],
  [/\bINPEC\b/g, 1992, () => 'Prisiones'],
  [/\bDIAN\b/g, 1993, (y) => (y >= 1960 ? 'the Dirección de Impuestos Nacionales' : 'the Ministerio de Hacienda')],
  [/\bPolicía Nacional de Colombia\b/g, 1891, () => 'the departmental police'],
  // Chile: the Policía Fiscal and the Cuerpo de Carabineros before the Carabineros de Chile (27 April 1927); Investigaciones before
  // the PDI (1979); the DINA (1974–77), the CNI (1977–90), "La Oficina" and the DISPI before the ANI (2005); the juez del crimen
  // before the Ministerio Público (2000); the Caja de Seguro Obrero (1924) and the SNS (1952) before Fonasa (1979) and the
  // Isapres and AFPs (1981); the PAA (1967), PSU (2004) and PDT (2021) before the PAES (2023); appointed intendentes before 2021.
  [/\bCarabineros de Chile\b/g, 1927, (y) => (y >= 1906 ? 'the Policía Fiscal (and the Cuerpo de Carabineros)' : 'the Policía de Seguridad and the rural gendarmes')],
  [/\bComisaría de Carabineros de\b/g, 1927, () => 'Comisaría de la Policía Fiscal de'],
  [/\bGeneral Director de Carabineros\b/g, 1927, () => 'Prefecto de la Policía Fiscal'],
  [/\bPolicía de Investigaciones de Chile \(PDI\)/g, 1979, (y) => (y >= 1942 ? 'Servicio de Investigaciones' : y >= 1933 ? 'Dirección General de Investigaciones e Identificación' : 'the Sección de Seguridad of the police')],
  [/\bPDI\b/g, 1979, () => 'Investigaciones'],
  [/\bAgencia Nacional de Inteligencia \(ANI\)/g, 2005, (y) => (y >= 1993 ? 'Dirección de Seguridad Pública e Informaciones (DISPI)' : y >= 1991 ? 'the Consejo Coordinador de Seguridad Pública ("La Oficina")' : y >= 1977 && y < 1990 ? 'Central Nacional de Informaciones (CNI)' : y >= 1974 && y < 1977 ? 'Dirección de Inteligencia Nacional (DINA)' : 'Investigaciones (political section)')],
  [/\bMinisterio Público \(Fiscalía\)/g, 2000, () => 'the juez del crimen (the old inquisitorial system)'],
  [/\bFiscalía Local de\b/g, 2000, () => 'Juzgado del Crimen de'],
  [/\bFonasa \(public\) or an Isapre\b/g, 1981, (y) => (y >= 1979 ? 'Fonasa' : y >= 1952 ? 'the Servicio Nacional de Salud (SNS)' : y >= 1924 ? 'the Caja de Seguro Obrero' : 'the Junta de Beneficencia hospital')],
  [/\bFonasa\b/g, 1979, (y) => (y >= 1952 ? 'the SNS' : y >= 1924 ? 'the Caja de Seguro Obrero' : 'the Junta de Beneficencia')],
  [/\bPensión de vejez \(AFP\) y Pensión Garantizada Universal\b/g, 2022, (y) => (y >= 2008 ? 'Pensión de vejez (AFP) y Pilar Solidario' : y >= 1981 ? 'Pensión de vejez (AFP)' : y >= 1952 ? 'Pensión de vejez (Servicio de Seguro Social / caja de previsión)' : y >= 1924 ? 'Pensión de la Caja de Seguro Obrero' : 'no old-age pension')],
  [/\bCotización AFP \(10% \+ comisión\)/g, 1981, () => 'Imposición a la caja de previsión'],
  [/\bPAES \(Prueba de Acceso a la Educación Superior\)/g, 2023, (y) => (y >= 2021 ? 'PDT (Prueba de Transición)' : y >= 2004 ? 'PSU (Prueba de Selección Universitaria)' : y >= 1967 ? 'PAA (Prueba de Aptitud Académica)' : 'the bachillerato (Universidad de Chile)')],
  [/\bFuerza Aérea de Chile \(FACh\)/g, 1930, () => 'Servicio de Aviación Militar'],
  [/\bGendarmería de Chile\b/g, 1975, (y) => (y >= 1930 ? 'the Servicio de Prisiones' : 'the Cuerpo de Gendarmería de Prisiones')],
  // Peru: the Guardia Civil (1922) and the PIP (1960) before the PNP (1988); the Seguro Social (1936) and the IPSS (1980) before
  // EsSalud (1999); the SNP (1973) before the ONP and AFPs (1992–93); the SIN (1960–2000) before the DINI (2006); the Congress,
  // unicameral 1995–2026; regional presidents (2003–14) before regional governors.
  [/\bPolicía Nacional del Perú \(PNP\)/g, 1988, (y) => (y >= 1922 ? 'Guardia Civil del Perú' : 'the Gendarmería')],
  [/\bComisaría PNP de\b/g, 1988, (y) => (y >= 1922 ? 'Comisaría de la Guardia Civil de' : 'Comisaría de')],
  [/\bDIRINCRI \(Dirección de Investigación Criminal, PNP\)/g, 1988, (y) => (y >= 1960 ? 'Policía de Investigaciones del Perú (PIP)' : y >= 1922 ? 'Cuerpo de Investigación y Vigilancia' : 'the police detectives')],
  [/\bComandante General de la PNP\b/g, 1988, () => 'Director General de la Guardia Civil'],
  [/\bEsSalud \(for employees\) or the SIS\b/g, 1999, (y) => (y >= 1980 ? 'the IPSS (Instituto Peruano de Seguridad Social)' : y >= 1936 ? 'the Seguro Social Obrero' : 'the beneficencia hospital')],
  [/\bEsSalud\b/g, 1999, (y) => (y >= 1980 ? 'the IPSS' : y >= 1936 ? 'the Seguro Social' : 'the beneficencia')],
  [/\bPensión de jubilación \(AFP \/ ONP\)/g, 1993, (y) => (y >= 1973 ? 'Pensión de jubilación (Sistema Nacional de Pensiones)' : y >= 1936 ? 'Pensión de la Caja del Seguro Social' : 'no old-age pension')],
  [/\bSUNAT\b/g, 1988, () => 'the Dirección General de Contribuciones'],
  [/\bDirección Nacional de Inteligencia \(DINI\)/g, 2006, (y) => (y >= 2001 ? 'Consejo Nacional de Inteligencia (CNI)' : y >= 1960 ? 'Servicio de Inteligencia Nacional (SIN)' : 'the army\'s intelligence service')],
  [/\bSuperintendencia Nacional de Migraciones\b/g, 2012, () => 'the Dirección General de Migraciones (DIGEMIN)'],
  [/\bFuerza Aérea del Perú \(FAP\)/g, 1950, (y) => (y >= 1929 ? 'Cuerpo de Aviación del Perú' : 'the Army\'s aviation service')],
  [/\b(Cámara de Diputados|Senado de la República|Diputado|Senador)\b/g, 2026, (y, w) => ((getEraState()?.character?.countryId ?? 'US') !== 'PE' || y < 1992 ? w : y >= 1995 ? (/^(Diputado|Senador)$/.test(w) ? 'Congresista' : 'Congreso de la República') : y >= 1993 ? (/^(Diputado|Senador)$/.test(w) ? 'Congresista constituyente' : 'Congreso Constituyente Democrático') : (/^(Diputado|Senador)$/.test(w) ? `${w} (Congress dissolved)` : `${w} (dissolved by the self-coup)`))],
  [/\b(Gobernador regional)\b/g, 2021, (y, w) => { const here = getEraState()?.character?.countryId ?? 'US'; return here === 'CL' ? 'Intendente (appointed)' : here === 'PE' ? (y >= 2015 ? w : y >= 2003 ? 'Presidente regional' : 'Prefecto (appointed)') : w; }],
  // Greece: the Gendarmerie (1833) and, in Athens, Piraeus, Patras and Corfu, the City Police (1921) before the Hellenic Police
  // (1984), with their own ranks; the KYP (1953–86) before the EYP; IKA (1937) before the ESY (1983), EOPYY (2011) and EFKA
  // (2017, e-EFKA 2020); OAED before DYPA (2022); the tax office before AADE (2017); the Red Cross before EKAV (1985);
  // the Royal Hellenic forces (1935–73, and the kingdom's army and navy before 1924).
  [/\bHellenic Police \(ELAS\)/g, 1984, (y) => (y >= 1921 && ['athensgr', 'piraeus', 'patras', 'corfu'].includes(getEraState()?.character?.regionId) ? 'City Police (Astynomia Poleon)' : 'Gendarmerie (Ellinikí Chorofylakí)')],
  [/\bAttica General Police Directorate \(GADA\)/g, 1984, (y) => (y >= 1921 ? 'Athens City Police Directorate' : 'Gendarmerie Command of Attica')],
  [/\bChief of the Hellenic Police\b/g, 1984, (y) => (y >= 1921 && ['athensgr', 'piraeus', 'patras', 'corfu'].includes(getEraState()?.character?.regionId) ? 'Chief of the City Police' : 'Chief of the Gendarmerie')],
  [/\b(Astyfylakas|Archifylakas|Anthypastynomos|Ypastynomos [AB]|Astynomos [AB]|Astynomikos Diefthyntis)\b/g, 1984, (y, r) => ((getEraState()?.character?.countryId ?? 'US') !== 'GR' || (y >= 1921 && ['athensgr', 'piraeus', 'patras', 'corfu'].includes(getEraState()?.character?.regionId)) ? r : { Astyfylakas: 'Chorofylakas', Archifylakas: 'Enomotarchis', Anthypastynomos: 'Anthypaspistis', 'Ypastynomos B': 'Anthypomoirarchos', 'Ypastynomos A': 'Ypomoirarchos', 'Astynomos B': 'Moirarchos', 'Astynomos A': 'Tagmatarchis (Gendarmerie)', 'Astynomikos Diefthyntis': 'Antisyntagmatarchis (Gendarmerie)' }[r])],
  [/\bNational Intelligence Service \(EYP\)/g, 1986, (y) => (y >= 1953 ? 'Central Intelligence Service (KYP)' : 'the Gendarmerie\'s security service')],
  [/\bthe National Health System \(ESY \/ EOPYY\)/g, 2011, (y) => (y >= 1983 ? 'the National Health System (ESY) and IKA' : y >= 1937 ? 'IKA (the Social Insurance Institute)' : 'the charity hospital')],
  [/\bthe ESY\b/g, 1983, (y) => (y >= 1937 ? 'IKA' : 'the charity hospital')],
  [/\be-EFKA\b/g, 2020, (y) => (y >= 2017 ? 'EFKA' : y >= 1937 ? 'IKA' : 'the guild fund')],
  [/\bAADE \(Independent Authority for Public Revenue\)/g, 2017, () => 'the tax office (DOY, Ministry of Finance)'],
  [/\bAADE\b/g, 2017, () => 'the tax office (DOY)'],
  [/\bDYPA\b/g, 2022, (y) => (y >= 1969 ? 'OAED' : 'the labour exchange')],
  [/\bEKAV \(National Centre for Emergency Care\)|\bNational Centre for Emergency Care \(EKAV\)/g, 1985, () => 'the Hellenic Red Cross and hospital ambulances'],
  [/\bEKAV\b/g, 1985, () => 'the Red Cross ambulance service'],
  // Approximation: the national university entrance exams date from 1964 (named the Panellinies from 1983).
  [/\bPanhellenic examinations \(Panellinies\)/g, 1983, (y) => (y >= 1964 ? 'the national university entrance examinations' : 'the university\'s own entrance examinations')],
  [/\bHellenic (Army|Navy|Air Force)\b(?! (?:Academy|General Staff|Special))/g, 1974, (y, b) => ((getEraState()?.character?.countryId ?? 'US') === 'GR' && (y < 1924 || y >= 1935) && !(b === 'Air Force' && y < 1930) ? `Royal Hellenic ${b}` : `Hellenic ${b}`)],
  // Portugal: the Guarda Municipal before the GNR (1911); the Polícia Cívica before the PSP (approximation: named 1927);
  // the PVDE (1933–45), PIDE (1945–69) and DGS (1969–74), then SIS (1984); the Caixas de Previdência before the Segurança
  // Social (1984) and the SNS (1979); INEM (1981); the SEF (1986–2023) before AIMA; the Air Force founded in 1952.
  [/\bGuarda Nacional Republicana( \(GNR\))?/g, 1911, () => 'Guarda Municipal'],
  [/\bPolícia de Segurança Pública( \(PSP\))?/g, 1927, (y) => (y >= 1910 ? 'Polícia Cívica' : 'Polícia Civil')],
  [/\bSIS \(Serviço de Informações de Segurança\)/g, 1984, (y) => (y >= 1974 ? 'no security service (the PIDE/DGS disbanded)' : y >= 1969 ? 'DGS (Direção-Geral de Segurança)' : y >= 1945 ? 'PIDE (Polícia Internacional e de Defesa do Estado)' : y >= 1933 ? 'PVDE (Polícia de Vigilância e Defesa do Estado)' : 'the Polícia de Informações')],
  [/\bthe Serviço Nacional de Saúde \(SNS\)/g, 1979, (y) => (y >= 1946 ? 'the Caixas de Previdência (Serviços Médico-Sociais)' : 'the Misericórdia hospital')],
  [/\bPensão de velhice \(Segurança Social\)/g, 1984, (y) => (y >= 1935 ? 'Pensão de velhice (Caixa de Previdência)' : 'no old-age pension')],
  [/\bINEM \(Instituto Nacional de Emergência Médica\)/g, 1981, (y) => (y >= 1965 ? 'the Serviço Nacional de Ambulâncias' : 'the bombeiros\' ambulance')],
  [/\bAIMA\b/g, 2023, (y) => (y >= 1986 ? 'SEF (Serviço de Estrangeiros e Fronteiras)' : 'the Serviço de Estrangeiros (PSP)')],
  [/\bForça Aérea Portuguesa\b/g, 1952, (y) => (y >= 1914 ? 'Aeronáutica Militar (the Army\'s air arm)' : 'the Army')],
  // Spain: the Policía Armada (the "grises") under Franco, the Policía Nacional from 1978, the Cuerpo Nacional de Policía from 1986.
  [/\bPolicía Nacional \(Seguridad Ciudadana\)/g, 1978, (y) => (y < 1941 ? 'Cuerpo de Seguridad y Asalto' : 'Policía Armada (Seguridad Ciudadana)')],
  [/\bComisaría de Policía Nacional\b/g, 1978, () => 'Comisaría de la Policía Armada'],
  [/\bIRS debt\b/g, 1953, () => 'tax debt'],
  [/\bIRS\b/g, 1953, (y) => ((getEraState()?.character?.countryId ?? 'US') !== 'US' ? 'tax office' : y >= 1913 || (y >= 1862 && y < 1873) ? 'Bureau of Internal Revenue' : 'county tax collector')],
  [/\bFBI\b/g, 1935, (y) => (y >= 1908 ? 'Bureau of Investigation' : 'Pinkertons')],
  [/\bDEA\b/g, 1973, (y) => (y >= 1930 ? 'Federal Bureau of Narcotics' : 'narcotics')],
  [/\bATF\b/g, 1972, (y) => (y >= 1920 ? 'Prohibition Bureau' : 'revenue')],
  [/\bOSHA\b/g, 1971, () => 'safety'],
  [/\bTRICARE\b/g, 1995, (y) => (y >= 1966 ? 'CHAMPUS' : 'military care')],
  [/\b(?:Call or text|call or text|text) 988\b/g, 2022, (y) => (y >= 1958 ? 'Call a crisis line' : 'Send for the doctor')],
  [/\b988 (?=\(|Suicide)/g, 2022, () => ''],
  [/\bS&(?:amp;)?P(?: 500)?\b/g, 1957, (y) => (y >= 1896 ? 'Dow' : 'the market')],
  [/\bcredit score\b/gi, 1989, () => 'credit'],
  [/\bSecret Service\b/g, 1865, () => 'Treasury'],
  [/\bSSDI\b/g, 1956, () => 'disability'],
  [/Film, TV &(?:amp;)? Theater/g, 1950, (y) => (y < 1910 ? 'the Stage' : 'Stage &amp; Screen')],
  [/\bCDL\b/g, 1986, (y) => (y >= 1920 ? 'Chauffeur\'s' : 'Carter\'s')],
  [/Member of the Bundestag/g, 1949, (y) => (y >= 1871 ? 'Member of the Reichstag' : 'Member of the Prussian Landtag')],
  [/\bBundeskanzler\b/g, 1949, (y) => (y >= 1871 ? 'Reichskanzler' : 'Minister-President of Prussia')],
  [/\bBundespräsident\b/g, 1949, () => 'Reichspräsident'],
  [/\bBundestag\b/g, 1949, (y) => (y >= 1871 ? 'Reichstag' : 'Landtag')],
  [/Member of the Landtag/g, 1946, (y) => (y >= 1919 ? 'Member of the Landtag' : 'Member of the state Diet (Landtag)')],
  [/United Nations Secretariat/g, 1946, () => 'League of Nations Secretariat'],
  [/\bOECD Secretariat\b/g, 1961, () => 'OEEC Secretariat'],
  [/\bHead of EU Delegation \(Ambassador\)/g, 2010, () => 'Head of the Commission Delegation'],
  [/\bCourt of Justice of the European Union\b/g, 2009, (y) => (y >= 1958 ? 'Court of Justice of the European Communities' : 'Court of Justice of the ECSC')],
  [/\bExecutive Vice-President of the European Commission\b/g, 2019, () => 'Vice-President of the European Commission'],
  [/\bEuropean Commissioner\b/g, 1958, () => 'Member of the High Authority'],
  [/\bSecretary-General of the European Commission\b/g, 1958, () => 'Secretary of the High Authority'],
  [/\bEuropean Medicines Agency\b/g, 2004, () => 'European Agency for the Evaluation of Medicinal Products'],
  [/\bSecretary-General of the OECD\b/g, 1961, () => 'Secretary-General of the OEEC'],
  [/\bWorld Trade Organization Secretariat\b/g, 1995, () => 'GATT Secretariat'],
  [/\bINTERPOL General Secretariat\b/g, 1956, () => 'International Criminal Police Commission'],
  [/\bAfrican Union Commission\b/g, 2002, () => 'OAU General Secretariat'],
  [/\bCommissioner of the African Union\b/g, 2002, () => 'Assistant Secretary-General of the OAU'],
  [/\bDeputy Chairperson of the OAU General Secretariat\b/g, 2002, () => 'Assistant Secretary-General of the OAU'],
  [/\bChairperson of the OAU General Secretariat\b/g, 2002, () => 'Secretary-General of the OAU'],
  [/\bOrganization of American States\b/g, 1948, () => 'Pan American Union'],
  [/\bSecretary General of the OAS\b/g, 1948, () => 'Director General of the Pan American Union'],
  [/\bAssistant Secretary General of the OAS\b/g, 1948, () => 'Assistant Director of the Pan American Union'],
  [/\bSupreme Headquarters Allied Powers Europe \(SHAPE\)/g, 1967, () => 'Supreme Headquarters Allied Powers Europe (SHAPE, Rocquencourt)'],
  [/\bNATO Support and Procurement Agency\b/g, 2012, () => 'NATO Maintenance and Supply Agency'],
  [/UN Agencies, Funds &(?:amp;)? Programmes/g, 1946, () => 'League of Nations Technical Organisations'],
  [/EU Institutions \(European Civil Service\)/g, 1993, (y) => (y < 1958 ? 'The European Coal and Steel Community' : 'The European Communities (European Civil Service)')],
  [/Order of Malta — Malteser International/g, 2005, () => 'Order of Malta — Relief Service'],
  [/\bFire and Rescue Service\b/g, 2004, (y) => (y >= 1866 ? 'Fire Brigade' : 'insurance fire brigade')],
  [/\bBritish Transport Police\b/g, 1949, (y) => (y >= 1830 ? 'Railway Police' : 'parish constables')],
  [/\bTerritorial Police Force\b/g, 1839, () => 'Borough Watch'],
  [/\bU\.S\. Air Force\b/g, 1947, (y) => (y >= 1941 ? 'U.S. Army Air Forces' : y >= 1926 ? 'U.S. Army Air Corps' : 'U.S. Army Signal Corps')],
  // Organisational units by the names of their day (tools/orgunits.mjs audits them): agencies before
  // their modern names, departments before management-speak, units before the work existed.
  [/U\.S\. Postal Service/g, 1971, () => 'Post Office Department'],
  [/\bDepartment of Veterans Affairs\b/g, 1989, (y) => (y >= 1930 ? 'Veterans Administration' : 'Bureau of Pensions')],
  [/\bSocial Security Administration\b/g, 1946, (y) => (y >= 1935 ? 'Social Security Board' : 'Bureau of Pensions')],
  [/\bFederal Bureau of Prisons\b/g, 1930, (y) => (y >= 1891 ? 'Superintendent of Federal Prisons' : 'the state penitentiary service')],
  [/\bFederal Aviation Administration\b/g, 1967, (y) => (y >= 1958 ? 'Federal Aviation Agency' : y >= 1940 ? 'Civil Aeronautics Administration' : 'Aeronautics Branch')],
  [/ — Air Traffic Organization/g, 2004, () => ''],
  [/\bNational Security Agency\b/g, 1952, (y) => (y >= 1949 ? 'Armed Forces Security Agency' : y >= 1930 ? 'Signal Intelligence Service' : 'the Cipher Bureau')],
  [/\bCrown Prosecution Service\b/g, 1986, () => 'Prosecuting Solicitor\'s Department'],
  [/Foreign, Commonwealth & Development Office/g, 2020, (y) => (y >= 1968 ? 'Foreign and Commonwealth Office' : 'Foreign Office')],
  [/Météo-France/g, 1993, (y) => (y >= 1945 ? 'Météorologie nationale' : y >= 1921 ? 'Office national météorologique' : 'Bureau central météorologique')],
  [/\bDeutsche Post\b(?! AG)/g, 1995, (y) => (y >= 1950 ? 'Deutsche Bundespost' : y >= 1924 ? 'Deutsche Reichspost' : 'Reichspost')],
  [/\bLa Poste\b/g, 1991, () => 'les PTT'],
  [/Royal Mail Delivery Office/g, 1969, () => 'GPO Sorting Office'],
  [/U\.S\. Border Patrol/g, 1924, () => 'Mounted Guard of the Immigration Service'],
  [/\b([A-Z][a-z]+(?: [A-Z][a-z]+)? )?Department of Public Safety\b/g, 1935, (y, st) => (st ? `${st}State Police` : y < 1910 ? 'Board of Police Commissioners' : 'Department of Public Safety')],
  [/\bState Crime Laboratory\b/g, 1935, () => 'State Bureau of Identification'],
  [/\bWitness Security Division\b/g, 1971, () => 'Court Security Division'],
  [/\bJudicial Security Division\b/g, 1980, (y) => (y >= 1950 ? 'Court Security Division' : 'Court Duty')],
  [/\bFugitive Task Force\b/g, 1980, () => 'Fugitive Squad'],
  [/\bPretrial Services Unit\b/g, 1975, () => 'Bail Unit'],
  [/\bCommunity Corrections Bureau\b/g, 1970, () => 'Parole Bureau'],
  [/\b(High-Risk Supervision|Sex Offender) Unit\b/g, 1985, () => 'Special Supervision Unit'],
  [/\bSex Offender Investigations Team\b/g, 1994, () => 'Warrants Team'], // sex-offender registration (the Jacob Wetterling Act) from 1994
  [/\bClimate Model(l)?ing Group\b/g, 1975, (y) => (y >= 1950 ? 'Numerical Weather Prediction Group' : 'Dynamical Meteorology Group')], // climate models from the late 1960s
  [/\bSecurity Operations Bureau\b/g, 1960, () => 'Custody Bureau'],
  [/\bSecret Service Protective Operations\b/g, 1950, () => 'Secret Service White House Detail'],
  [/\bHospital Police & Security\b/g, 1965, () => 'Hospital Watchmen'],
  [/\bCorporate Security\b/g, 1960, (y) => (y >= 1930 ? 'Plant Protection' : 'Detective Agency')],
  [/\bHuman Resources\b/g, 1975, (y) => (y >= 1915 ? 'Personnel Department' : 'Staff Office')],
  [/\bInformation Technology\b/g, 1980, (y) => (y >= 1955 ? 'Data Processing' : y >= 1900 ? 'Tabulating Department' : 'Records Office')],
  [/\b(FBI )?Cyber Division\b/g, 1995, (_y, ...m) => `${m[0] ?? ''}Technical Services Division`],
  [/\bTechnology & Cybersecurity\b/g, 1980, (y) => (y >= 1955 ? 'Data Processing' : y >= 1900 ? 'Tabulating Department' : 'Clerks\' Office')],
  [/\bChief Information Security Officer\b/g, 1995, (y) => (y >= 1955 ? 'Data Security Manager' : 'Chief Clerk')],
  [/\bChief Financial Officer\b/g, 1970, (y) => (y >= 1900 ? 'Treasurer' : 'Chief Cashier')],
  [/\bChief Executive Officer\b/g, 1975, (y) => (y >= 1900 ? 'Managing Director' : 'Senior Partner')],
  [/\bAubagne\b/g, 1962, () => 'Sidi Bel Abbès'], // the Legion's depot moved from Algeria in 1962
  [/Debate & Model UN/g, 1947, () => 'Debating society'],
  [/Gulf Coast Offshore/g, 1947, () => 'Gulf Coast Shipping'],
  [/pole cameras, subpoenas, trash pulls/g, 1990, () => 'stake-outs, subpoenas, going through the rubbish'],
  [/Sponsors, streams and appearances/g, 2005, (y) => (y >= 1925 ? 'Records, broadcasts and appearances' : 'Fees, sheet music and appearances')],
  [/Royal Military Academy Sandhurst/g, 1947, () => 'Royal Military College, Sandhurst'], // the RMA (Woolwich) and RMC (Sandhurst) merged in 1947
  [/\bForensic Accountant\b/g, 1980, () => 'Investigating Accountant'],
  [/\bInvestment Banking\b/g, 1930, () => 'Merchant Banking'],
  [/\bDirectorate of Digital Innovation\b/g, 2015, (y) => (y >= 1963 ? 'Directorate of Science & Technology' : 'Technical Services Division')],
  [/\bCybersecurity Directorate\b/g, 1995, (y) => (y >= 1952 ? 'Communications Security Directorate' : 'Cipher Security Section')],
  [/\bCybersecurity\b/g, 1995, (y) => (y >= 1952 ? 'Communications Security' : 'Cipher Security')],
  [/\bCompliance Section\b/g, 1985, () => 'Inspection Branch'],
  [/\bEnvironmental Health Program\b/g, 1970, () => 'Sanitation Program'],
  [/\bEnvironmental Health\b/g, 1974, (y) => (y >= 1900 ? 'Public Health Inspection' : 'Sanitary Inspection')],
  [/\bTraffic Signals Crew\b/g, 1920, (y) => (y >= 1880 ? 'Street Lighting Crew' : 'Lamp & Paving Crew')],
  [/\bStormwater Crew\b/g, 1970, () => 'Sewers Crew'],
  [/\bNuclear Physics\b/g, 1932, () => 'Atomic Physics'],
  [/\bMission Software\b/g, 1965, () => 'Mission Programming'],
  [/\bSystems Engineering\b/g, 1955, () => 'Drawing Office'],
  [/\bEngineering & Project Management\b/g, 1960, () => 'Engineering Department'],
  [/\bStructural & MEP Engineering\b/g, 1990, () => 'Structural & Building Services'],
  [/\bMechanical, Electrical & Plumbing\b/g, 1990, () => 'Heating, Lighting & Plumbing'],
  [/\bInteriors & Visualization\b/g, 1990, () => 'Interiors & Drawing'],
  [/\bProduction & Logistics\b/g, 1950, () => 'Production & Shipping'],
  [/\bDistribution & Logistics\b/g, 1950, () => 'Distribution & Haulage'],
  [/\bLogistics & Processing\b/g, 1950, () => 'Sorting & Despatch'],
  [/\bSupply Chain\b/g, 1985, (y) => (y >= 1950 ? 'Purchasing & Stores' : 'Stores')],
  [/\bStore Operations\b/g, 1950, () => 'the Shop Floor'],
  [/\bHotel Operations\b/g, 1950, () => 'the Hotel'],
  [/\bMarine Operations\b/g, 1950, () => 'Marine Department'],
  [/\bTrain Operations\b/g, 1950, () => 'Traffic Department'],
  [/\bPlant Operations\b/g, 1950, () => 'the Works'],
  [/\bBus & Rail Operations\b/g, 1950, (y) => (y >= 1920 ? 'Tram & Bus Department' : 'Tramways Department')],
  [/\bField Operations\b/g, 1950, () => 'Site Work'],
  [/\bRetail & Delivery Operations\b/g, 1971, () => 'Mails & Delivery'],
  [/\bInflight Services\b/g, 1960, () => 'Cabin Service'],
  [/\bRooms & Guest Services\b/g, 1960, () => 'Front Desk & Housekeeping'],
  [/\bFood & Beverage\b/g, 1950, () => 'Kitchen & Dining Room'],
  [/\bFood & Nutrition Services\b/g, 1970, () => 'Kitchens'],
  [/\bCustomer & Retail\b/g, 1960, () => 'Counter & Sales'],
  [/\bBilling & Revenue Cycle\b/g, 1990, (y) => (y >= 1900 ? 'Accounts' : 'Counting House')],
  [/\bFinance & Controllership\b/g, 1960, (y) => (y >= 1900 ? 'Accounts Department' : 'Counting House')],
  [/\bFinance & Operations\b/g, 1960, () => 'Accounts & Administration'],
  [/\bCorporate Services Directorate\b/g, 1990, () => 'Administration Division'],
  [/\bPolicy & Planning Directorate\b/g, 1960, () => 'Policy Division'],
  [/\bMission Readiness Directorate\b/g, 1990, () => 'Readiness Division'],
  [/\bOperations Directorate\b/g, 1950, () => 'Executive Division'],
  [/\bPrograms Directorate\b/g, 1960, () => 'Lending & Reference'],
  [/\bPrograms Section\b/g, 1960, () => 'Services Section'],
  [/\bProgram Management\b/g, 1960, () => 'Contracts Office'],
  [/\bTaxpayer Services Division\b/g, 1960, () => 'Collections Division'],
  [/\bTaxpayer Services\b/g, 1960, () => 'Collections'],
  [/\bSales & Use Tax Audit\b/g, 1932, () => 'Licence & Excise Audit'],
  [/\bLanguage Access Services\b/g, 1990, () => 'Interpreters'],
  [/\bBehavioral Health\b/g, 1985, (y) => (y >= 1930 ? 'Psychiatric Department' : 'Mental Ward')],
  [/\bImaging & Respiratory Care\b/g, 1980, (y) => (y >= 1900 ? 'X-Ray Department' : 'Dispensary')],
  [/\bCare Management & Social Work\b/g, 1975, (y) => (y >= 1905 ? 'Social Service Department' : 'Lady Visitors')],
  [/\bClient Care\b/g, 1990, () => 'Patients'],
  [/\bTicketing, Sponsorship & Marketing\b/g, 1980, () => 'Box Office & Advertising'],
  [/\bSports Performance & Medicine\b/g, 1980, () => 'Trainers & Physio'],
  [/\bArtists & Repertoire\b/g, 1945, () => 'Recording Department'],
  [/\bWorkforce Education\b/g, 1990, () => 'Vocational Education'],
  [/\bMarketing & Promotion\b/g, 1920, () => 'Advertising'],
  [/\bAcademic Affairs\b/g, 1950, () => 'The Faculty'],
  [/\bDepartment of Planning & Development\b/g, 1945, (y) => (y >= 1909 ? 'Town Planning Department' : 'Surveyor\'s Department')],
  [/\bZoning Administration\b/g, 1916, () => 'Building Department'],
  [/\bCode Enforcement & Inspections\b/g, 1960, () => 'Building Inspection'],
  [/\b(\d+)(st|nd|rd|th)-grade team\b/g, 1970, (_y, n, sfx) => `${n}${sfx} Grade`],
  [/\bGrade (\d+) team\b/g, 1970, (_y, n) => `Grade ${n}`],
  [/\bYear (\d+) team\b/g, 1990, (_y, n) => `Standard ${n}`],
  // Agencies under their names of the day, by country.
  [/\bBundesministerium (der|für) /g, 1949, (y, w) => (y >= 1919 ? `Reichsministerium ${w} ` : `Reichsamt ${w} `)],
  [/\bBundesverwaltung\b/g, 1949, () => 'Reichsverwaltung'],
  [/\bBKA\b/g, 1951, (y) => (y >= 1936 ? 'Reichskriminalpolizeiamt' : 'Landeskriminalpolizei')],
  [/\bBewährungshilfe\b/g, 1953, () => 'Gefangenenfürsorge'],
  [/\bÖffentliche Schulen\b/g, 1919, () => 'Volksschulen'],
  [/\bMinistère de l'Économie et des Finances\b/g, 1945, () => 'Ministère des Finances'],
  [/\bÉducation nationale\b/g, 1932, () => 'Instruction publique'],
  [/\btribunal judiciaire\b/g, 2020, (y) => (y >= 1958 ? 'tribunal de grande instance' : 'tribunal civil')],
  [/\(SDIS\)/g, 1996, () => ''],
  [/Provence-Alpes-Côte d'Azur/g, 1970, () => 'Provence'],
  [/\bMinistry of Health, Labour and Welfare\b/g, 2001, (y) => (y >= 1938 ? 'Ministry of Health and Welfare' : 'Home Ministry — Social Bureau')],
  [/\bMinistry of Land, Infrastructure and Transport\b/g, 2001, (y) => (y >= 1948 ? 'Ministry of Construction' : 'Home Ministry — Public Works Bureau')],
  [/\bMinistry of the Environment\b/g, 2001, (y) => (y >= 1971 ? 'Environment Agency' : 'Ministry of Health and Welfare')],
  [/\bJapan Coast Guard\b/g, 1948, () => 'Water Police'],
  [/\bJapan Meteorological Agency\b/g, 1956, (y) => (y >= 1887 ? 'Central Meteorological Observatory' : 'Tokyo Meteorological Station')],
  [/\bFinancial Services Agency\b/g, 2000, () => 'Ministry of Finance — Banking Bureau'],
  [/\bNational Police Agency\b/g, 1954, () => 'Home Ministry — Police Bureau'],
  [/\bJapan Post\b/g, 2007, (y) => (y >= 1949 ? 'Ministry of Posts and Telecommunications' : 'Ministry of Communications')],
  [/\bJCAB Air Traffic Control\b/g, 1952, () => 'Aviation Bureau'],
  [/\bDepartment for Work and Pensions\b/g, 2001, (y) => (y >= 1968 ? 'Department of Health and Social Security' : y >= 1916 ? 'Ministry of Labour' : 'Local Government Board')],
  [/\bJobcentre Plus\b/g, 2002, (y) => (y >= 1973 ? 'Jobcentre' : y >= 1910 ? 'Labour Exchange' : 'Relieving Officer')],
  [/\bThe Pension Service\b/g, 2002, (y) => (y >= 1948 ? 'National Assistance Board' : 'Ministry of Pensions')],
  [/\bNATS Air Traffic Control\b/g, 1962, () => 'Air Ministry — Civil Aviation'],
  [/\bGCHQ\b/g, 1946, (y) => (y >= 1919 ? 'Government Code and Cypher School' : 'Room 40')],
  [/\bForensic Science Service\b/g, 1991, (y) => (y >= 1935 ? 'Home Office Forensic Laboratory' : 'Police Surgeon')],
  [/\bNational Audit Office\b/g, 1983, () => 'Exchequer and Audit Department'],
  [/\bHM Prison and Probation Service\b/g, 2017, (y) => (y >= 1993 ? 'HM Prison Service' : y >= 1963 ? 'Prison Department' : 'Prison Commission')],
  [/\bUK Border Force\b/g, 2012, () => 'HM Customs and Excise'],
  // The Border Force grades (Britain 2012, Australia 2015) before them: the customs service's.
  [/\bBorder Force Officer \((?:Cutter Crew|Marine Unit)\)/g, 2012, () => 'Customs Marine Officer'],
  [/\bSenior Border Force Officer\b/g, 2012, () => 'Senior Customs Officer'], [/\bBorder Force Supervisor\b/g, 2012, () => 'Customs Supervisor'],
  [/\bBorder Force Recruit\b/g, 2012, () => 'Customs Trainee'], [/\bBorder Force Officer\b/g, 2012, () => 'Customs Officer'],
  [/\bDirector General, Border Force\b/g, 2012, () => 'Chairman of the Board of Customs and Excise'], [/\bDirector, Border Force Operations\b/g, 2012, () => 'Commissioner of Customs and Excise'],
  [/\bABF Commissioner\b/g, 2015, () => 'Comptroller-General of Customs'],
  [/\bUKRI Research Institutes\b/g, 2018, (y) => (y >= 1916 ? 'Department of Scientific and Industrial Research' : 'Royal Society laboratories')],
  [/\bFinancial Regulation \(FCA · HMRC\)/g, 2013, () => 'Board of Trade — Companies'],
  [/\bPublic Defence Service( \(legal aid\))?/g, 1998, (y) => (y >= 1949 ? 'Legal Aid' : 'Poor Persons\' Defence')],
  [/\bCPS — /g, 1986, () => 'Prosecuting Solicitor — '],
  [/\bCourts Service — /g, 2005, () => 'Court Office — '],
  [/\bCourts Service\b/g, 2005, () => 'Court Office'],
  [/\bCrime Command\b/g, 2000, (y) => (y >= 1878 ? 'Criminal Investigation Department' : 'Detective Branch')],
  [/\bResponse Team (\d+)\b/g, 1990, (_y, n) => `Section ${n}`],
  [/\bWeather Centre\b/g, 1960, () => 'Weather Station'],
  [/\bJobcentre\b/g, 1973, () => 'Labour Exchange'],
  [/\b(\w+) Council — Schools\b/g, 1902, (_y, c) => `${c} School Board`],
  [/\bCentral Bureau of Investigation\b/g, 1963, (y) => (y >= 1941 ? 'Special Police Establishment' : 'Criminal Investigation Department')],
  [/\bIndian Administrative Service\b/g, 1947, () => 'Indian Civil Service'],
  [/\bCentral Reserve Police Force\b/g, 1949, (y) => (y >= 1939 ? 'Crown Representative\'s Police' : 'Military Police')],
  [/\bSpecial Protection Group\b/g, 1988, () => 'Special Branch — Protection'],
  [/\bSEBI \/ RBI\b/g, 1988, (y) => (y >= 1935 ? 'Reserve Bank of India' : 'Imperial Bank of India')],
  [/\bIndia Post\b/g, 1947, () => 'Indian Posts and Telegraphs'],
  [/\bUSP Florence ADMAX\b/g, 1994, (y) => (y >= 1934 ? 'USP Alcatraz' : 'USP Leavenworth')],
  [/\bDNA Unit\b/g, 1986, (y) => (y >= 1900 ? 'Serology Section' : 'Identification Section')],
  [/\b(Area|Approach) Control Center\b/g, 1936, () => 'Airfield'],
  [/\bSocial Security & VA Claims\b/g, 1946, (y) => (y >= 1935 ? 'Social Security & Veterans Claims' : 'Pension Claims')],
  // A company's top and its departments before management-speak (the org chart).
  [/\b([Tt])he private-equity owners\b/g, 1980, (_y, t) => `${t}he proprietors`],
  [/\bChief Operating Officer\b/g, 1975, (y) => (y >= 1900 ? 'General Manager' : 'Manager')],
  [/\bA headhunter wants you\b/g, 1950, () => 'A rival firm sent word'],
  [/\bCommunications Center\b/g, 1968, (y) => (y >= 1920 ? 'Telephone Room' : 'Despatch Office')],
  [/\bCommunications Manager\b/g, 1968, () => 'Chief Despatcher'],
  [/\bRevenue Cycle Director\b/g, 1990, () => 'Chief Clerk'],
  // Uniformed services under their names of the day.
  [/AeroGuard ARFF Contractors/g, 1945, () => 'Underwriters\' Fire Patrol'],
  [/\bARFF Crash Truck Driver\/Operator\b/g, 1965, () => 'Crash Tender Driver'], [/\bARFF\b/g, 1965, () => 'Crash Crew'],
  [/\bAustralian Federal Police\b/g, 1979, (y) => (y >= 1960 ? 'Commonwealth Police' : 'Commonwealth Investigation Branch')],
  [/\bAustralian Border Force\b/g, 2015, (y) => (y >= 1985 ? 'Australian Customs Service' : 'Department of Trade and Customs')],
  [/\bUluru-Kata Tjuta National Park\b/g, 1993, (y) => (y >= 1958 ? 'Ayers Rock–Mount Olga National Park' : 'the Petermann Reserve')],
  [/\bCanada Border Services Agency\b/g, 2003, () => 'Canada Customs'],
  [/\bCorrectional Service Canada\b/g, 1979, () => 'Canadian Penitentiary Service'],
  [/\bFire Rescue Victoria\b/g, 2020, (y) => (y >= 1891 ? 'Metropolitan Fire Brigade' : 'Melbourne Fire Brigades')],
  // The Pony Club began in Britain in 1929 (the club itself is gated by country in life/Hobbies.js).
  [/\bPony Club rider\b/g, 1929, () => 'Young rider'],
  // Fire services under the names of their day (the modern name is the one a country's table gives).
  // Australia's other states and territories (Sydney's and Melbourne's brigades are named above and in CityAgencies).
  [/\bQueensland Fire Department\b/g, 2024, (y) => (y >= 2013 ? 'Queensland Fire and Emergency Services' : y >= 1990 ? 'Queensland Fire and Rescue Service' : y >= 1881 ? 'Metropolitan Fire Brigade (Brisbane)' : 'Brisbane Volunteer Fire Brigade')],
  [/\bSA Metropolitan Fire Service\b/g, 1981, (y) => (y >= 1882 ? 'South Australian Fire Brigade' : 'Adelaide Fire Brigade')],
  [/\bDepartment of Fire and Emergency Services \(WA\)/g, 2012, (y) => (y >= 1999 ? 'Fire and Emergency Services Authority of WA' : y >= 1909 ? 'Western Australian Fire Brigades Board' : 'Perth Volunteer Fire Brigade')],
  [/\bTasmania Fire Service\b/g, 1979, (y) => (y >= 1883 ? 'Hobart Fire Brigade' : 'Hobart Town volunteer fire brigade')],
  // Approximation: Darwin's career brigade from the war years; the Territory service from 1983.
  [/\bNT Fire (?:and Rescue Service|Brigade)\b/g, 1983, (y) => (y >= 1941 ? 'Darwin Fire Brigade' : y >= 1911 ? 'Darwin volunteer fire brigade' : 'Palmerston volunteer fire brigade')],
  [/\bACT Fire & Rescue\b/g, 2004, (y) => (y >= 1939 ? 'ACT Fire Brigade' : y >= 1913 ? 'Canberra volunteer fire brigade' : 'Queanbeyan volunteer fire brigade')],
  [/\bFire and Rescue NSW\b/g, 2011, (y) => (y >= 1910 ? 'New South Wales Fire Brigades' : y >= 1884 ? 'Metropolitan Fire Brigade (Sydney)' : 'Sydney Insurance Fire Brigade')],
  // The Netherlands' safety regions (Wet veiligheidsregio's, 2010) took over the municipal brigades.
  [/\bBrandweer \(veiligheidsregio\)/g, 2010, () => 'Gemeentelijke brandweer'],
  [/\b(Brandweer|Ambulancezorg|Meldkamer) (Amsterdam-Amstelland|Rotterdam-Rijnmond|Haaglanden|Brabant-Zuidoost|Gelderland-Zuid)\b/g, 2010, (_y, what, regio) => `${what} ${{ 'Amsterdam-Amstelland': 'Amsterdam', 'Rotterdam-Rijnmond': 'Rotterdam', Haaglanden: 'Den Haag', 'Brabant-Zuidoost': 'Eindhoven', 'Gelderland-Zuid': 'Nijmegen' }[regio]}`],
  // Singapore's fire brigade (professional from 1888) became the Fire Service, merged into the SCDF in 1989.
  [/\bSingapore Civil Defence Force\b/g, 1989, (y) => (y >= 1980 ? 'Singapore Fire Service' : y >= 1888 ? 'Singapore Fire Brigade' : 'Singapore Volunteer Fire Brigade')],
  [/\bSCDF\b/g, 1989, (y) => (y >= 1980 ? 'Singapore Fire Service' : 'Singapore Fire Brigade')],
  [/\bFire and Emergency New Zealand\b/g, 2017, (y) => (y >= 1976 ? 'New Zealand Fire Service' : 'the Fire Board')],
  [/\bNational Fire Agency\b/g, 2017, (y) => { const cc = getEraState()?.character?.countryId ?? 'US'; if (cc === 'TW') return y >= 1995 ? 'National Fire Agency' : 'Taiwan Provincial Police fire brigade'; return y >= 2014 ? 'Ministry of Public Safety and Security (fire)' : y >= 2004 ? 'National Emergency Management Agency' : 'the municipal fire service'; }],
  [/\bIsrael Fire and Rescue Authority\b/g, 2011, (y) => (y >= 1948 ? 'the fire and rescue services' : 'the municipal fire brigade')],
  [/\bChina Fire and Rescue\b/g, 2018, (y) => (y >= 1949 ? 'Public Security Fire Force' : 'the fire brigade')],
  [/\bZones de secours \/ hulpverleningszones\b/g, 2015, () => 'Service d\'incendie / brandweer'],
  [/\bGeneral Inspectorate for Emergency Situations \(IGSU\)/g, 2004, (y) => (y >= 1949 ? 'Corpul Pompierilor Militari' : 'the fire companies (pompierii)')],
  [/\bEMERCOM \(MChS\) fire service\b/g, 2002, (y) => (y >= 1918 ? 'Fire Protection (MVD)' : 'the city fire brigade (pozharnaya komanda)')],
  [/\bEstonian Rescue Board \(Päästeamet\)/g, 1993, () => 'the city fire brigade'],
  [/\bCivil Defence \(White Helmets\)/g, 2014, () => 'Civil Defence'],
  [/\bCGDIS \(Corps grand-ducal d'incendie et de secours\)/g, 2018, () => 'the municipal fire brigade (service d\'incendie)'],
  [/\bPelastuslaitos \(regional rescue service\)/g, 2004, () => 'Palokunta (city fire brigade)'],
  [/\bBeredskab \(municipal fire and rescue\)/g, 2016, () => 'Brandvæsen (municipal fire brigade)'],
  [/\bBrann og redning \(municipal fire and rescue\)/g, 2000, () => 'Brannvesen (municipal fire brigade)'],
  [/\bBFP — /g, 1991, (y) => (y >= 1975 ? 'INP Fire Service — ' : 'Fire Department — ')],
  [/\bCorrective Services\b/g, 1970, () => 'Penal Department'],
  [/\bToronto Police Service\b/g, 1995, (y) => (y >= 1957 ? 'Metropolitan Toronto Police' : 'Toronto Police Department')],
  [/\bBundespolizei\b/g, 2005, (y) => (y >= 1951 ? 'Bundesgrenzschutz' : 'Grenzpolizei')],
  [/\b108 Emergency Response\b/g, 2005, () => 'Ambulance Service'],
  [/\bBorder Security Force\b/g, 1965, (y) => (y >= 1947 ? 'State Armed Police (frontier)' : 'Frontier Constabulary')],
  [/\bDepartment of Corrections\b/g, 1955, () => 'Board of Prisons'],
  [/\bDetention Center\b/g, 1970, () => 'Jail'],
  [/\bDepartment of Forestry & Fire Protection\b/g, 1930, () => 'State Forester\'s Office'],
  [/\bFish & Wildlife Department\b/g, 1950, () => 'Fish & Game Commission'],
  // Places under the names of their day.
  [/\bChennai\b/g, 1996, () => 'Madras'],
  [/\bMumbai\b/g, 1995, () => 'Bombay'],
  [/\bKolkata\b/g, 2001, () => 'Calcutta'],
  [/\bBengaluru\b/g, 2014, () => 'Bangalore'],
  [/\bTamil Nadu\b/g, 1969, () => 'Madras'],
  [/\bYangon\b/g, 1989, () => 'Rangoon'],
  [/\bSaint Petersburg\b/g, 1991, (y) => (y >= 1924 ? 'Leningrad' : y >= 1914 ? 'Petrograd' : 'Saint Petersburg')],
  [/\bVolgograd\b/g, 1961, (y) => (y >= 1925 ? 'Stalingrad' : 'Tsaritsyn')],
  [/\bNizhny Novgorod\b/g, 1990, (y) => (y >= 1932 ? 'Gorky' : 'Nizhny Novgorod')],
  [/\bSamara\b/g, 1991, (y) => (y >= 1935 ? 'Kuybyshev' : 'Samara')],
  [/\bYekaterinburg\b/g, 1991, (y) => (y >= 1924 ? 'Sverdlovsk' : 'Yekaterinburg')],
  [/\bKaliningrad\b/g, 1946, () => 'Königsberg'],
  [/\bWrocław\b/g, 1945, () => 'Breslau'],
  [/\bSzczecin\b/g, 1945, () => 'Stettin'],
  [/\bKatowice\b/g, 1956, (y) => (y >= 1953 ? 'Stalinogród' : y < 1922 ? 'Kattowitz' : 'Katowice')],
  [/\bŁódź\b/g, 1945, (y) => (y >= 1940 ? 'Litzmannstadt' : 'Łódź')],
  [/\bİzmir\b/g, 1930, () => 'Smyrna'],
  [/\bSeoul\b/g, 1945, (y) => (y >= 1910 ? 'Keijō' : 'Hanseong')],
  [/\bBeijing\b/g, 1979, (y) => (y >= 1928 && y < 1949 ? 'Peiping' : 'Peking')],
  [/\bHo Chi Minh City\b/g, 1976, () => 'Saigon'],
  [/\bMetro Manila\b/g, 1975, () => 'Manila'],
  [/\bDhaka\b/g, 1982, () => 'Dacca'], [/\bChattogram\b/g, 2018, () => 'Chittagong'], [/\bBarishal\b/g, 2018, () => 'Barisal'], [/\bJashore\b/g, 2018, () => 'Jessore'],
  [/\bFaisalabad\b/g, 1979, () => 'Lyallpur'], [/\bGilgit-Baltistan\b/g, 2009, () => 'the Northern Areas'], [/\bKhyber Pakhtunkhwa\b/g, 2010, () => 'the North-West Frontier Province'],
  // Approximation: Islamabad was built from 1961; before, its site was Rawalpindi's.
  [/\bIslamabad Capital Territory\b/g, 1961, () => 'Rawalpindi district'], [/\bIslamabad\b/g, 1961, () => 'Rawalpindi'],
  // Constantinople and Angora in other languages until the Turkish Postal Service Law of 1930 (as Smyrna, below).
  [/\bIstanbul\b/g, 1930, () => 'Constantinople'], [/\bAnkara\b/g, 1930, () => 'Angora'],
  // Türkiye: "Turkey" in English until 2022; the Ottoman police (Emniyet-i Umumiye) and gendarmerie (Zaptiye) before the Republic's;
  // SSK (1946) before the SGK (2006) and General Health Insurance (2008); ÜSS (1974), ÖSS (1981), YGS–LYS (2010) before YKS (2018).
  [/\bTürkiye\b/g, 2022, () => 'Turkey'],
  [/\bGeneral Directorate of Security \(Emniyet\)/g, 1923, () => 'the Ottoman police (Emniyet-i Umumiye)'], [/\bJandarma \(Gendarmerie General Command\)/g, 1909, () => 'the Zaptiye (Ottoman gendarmerie)'],
  [/\bGeneral Health Insurance \(Genel Sağlık Sigortası, SGK\)/g, 2008, (y) => (y >= 1992 ? 'SSK health cover (or the green card)' : y >= 1946 ? 'SSK health cover' : 'the state hospital, for cash')],
  [/\b(GSS)\b/g, 2008, (y, r) => (!inCountry('TR') ? r : y >= 1946 ? 'SSK health cover' : 'the state hospital')],
  [/\bSocial Security Institution \(SGK\)/g, 2006, (y) => (y >= 1946 ? 'Social Insurance Institution (SSK)' : 'no social insurance')], [/\b(SGK)\b/g, 2006, (y, r) => (!inCountry('TR') ? r : y >= 1946 ? 'SSK' : 'no social insurance')],
  [/\bYKS \(the higher education exam, ÖSYM\)/g, 2018, (y) => (y >= 2010 ? 'YGS–LYS (the university exams, ÖSYM)' : y >= 1981 ? 'ÖSS (the student selection exam, ÖSYM)' : y >= 1974 ? 'ÜSS (the university selection exam)' : 'the faculties\' entrance examinations')],
  [/\bJustice and Development Party \(AKP\)/g, 2001, (y) => (y >= 1983 ? 'Motherland Party (ANAP)' : y >= 1981 ? 'no parties (closed by the 1980 junta)' : y >= 1961 ? 'Justice Party (AP)' : y >= 1946 ? 'Democrat Party (DP)' : 'no opposition (the one-party state)')],
  [/\bRepublican People's Party \(CHP\)/g, 1993, (y) => (y >= 1985 ? 'Social Democratic Populist Party (SHP)' : y >= 1981 ? 'no parties (closed by the 1980 junta)' : y >= 1923 ? 'Republican People\'s Party (CHP)' : 'Committee of Union and Progress')],
  [/\bBES private pension( \([^)]*\))?/g, 2003, () => 'bank savings'], [/\bPresidency of Migration Management\b/g, 2013, () => 'the foreigners\' police (Emniyet)'],
  [/\bAFAD( \(the Disaster and Emergency Management Authority\))?/g, 2009, () => 'the General Directorate of Civil Defence'], [/\bAKUT( Search and Rescue Association)?/g, 1996, () => 'the Red Crescent'],
  [/\b112 Emergency Health Services \(Ministry of Health\)/g, 1994, () => 'the state hospital ambulance'],
  // Thailand: the Police Department (Ministry of Interior) before the Royal Thai Police (1998); "Siamese" before 1939; the
  // low-income card before the 30-baht scheme (2002); Entrance (1961), Admissions (2006) before TCAS (2018).
  [/\bRoyal Thai Police\b/g, 1998, (y) => (y < 1932 ? 'the Siamese police (Krom Tamruat)' : 'the Police Department (Ministry of Interior)')],
  [/\bRoyal Thai (Army|Navy|Air Force|Armed Forces|Marine Corps)\b/g, 1939, (y, b) => `Royal Siamese ${b}`],
  [/\bUniversal Coverage Scheme \(the "30-baht" gold card\)/g, 2002, (y) => (y >= 1975 ? 'the low-income card and public hospitals' : 'the public hospital, for cash')],
  [/\b(the gold card)\b/g, 2002, (y, r) => (!inCountry('TH') ? r : 'the public hospital')],
  [/\b(Social Security Office)\b/g, 1990, (y, r) => (!inCountry('TH') ? r : 'no social security office (civil servants\' pensions only)')],
  [/\bTCAS \(university admission, with the TGAT\/TPAT and A-Level tests\)/g, 2018, (y) => (y >= 2010 ? 'Admissions (O-NET, GAT/PAT)' : y >= 2006 ? 'Admissions (O-NET and A-NET)' : y >= 1961 ? 'the national university entrance examination (Entrance)' : 'the university entrance examination')],
  [/\bDepartment of Special Investigation \(DSI, Ministry of Justice\)/g, 2002, () => 'the Central Investigation Bureau (Police Department)'],
  [/\b1669 Emergency Medical Services \(National Institute for Emergency Medicine\)/g, 2008, (y) => (y >= 1995 ? 'the hospital ambulances and the rescue foundations' : 'the rescue foundations\' volunteer ambulances')],
  [/\bPeople's Party \(Phak Prachachon\)/g, 2024, (y) => (y >= 2020 ? 'Move Forward Party' : y >= 2018 ? 'Future Forward Party' : y >= 1946 ? 'Democrat Party' : y >= 1932 ? 'Khana Ratsadon (the People\'s Party of 1932)' : 'no parties (the absolute monarchy)')],
  [/\bPheu Thai \/ Bhumjaithai\b/g, 2008, (y) => (y >= 1998 ? 'Thai Rak Thai' : y >= 1974 ? 'Chart Thai / Social Action Party' : y >= 1955 ? 'the generals\' parties (Seri Manangkhasila, then United Thai People\'s)' : 'no rival party')],
  // Pakistan: the Central Board of Revenue before the FBR (2007), the Special Police Establishment before the FIA (1975),
  // no EOBI before 1976, no Rescue 1122 before 2004 (Punjab; approximation for the other provinces), no Sehat card before 2016.
  [/\bFederal Board of Revenue \(FBR\)/g, 2007, () => 'Central Board of Revenue (CBR)'], [/\b(the FBR)\b/g, 2007, (y, r) => (!inCountry('PK') ? r : 'the CBR')],
  [/\bFederal Investigation Agency \(FIA\)/g, 1975, () => 'Special Police Establishment (SPE)'], [/\b(FIA)\b/g, 1975, (y, r) => (!inCountry('PK') ? r : 'SPE')],
  [/\bEOBI old-age pension\b/g, 1976, () => 'no old-age pension (government servants only)'], [/\bEmployees' Old-Age Benefits Institution \(EOBI\)/g, 1976, () => 'the labour department'], [/\b(EOBI)\b/g, 1976, (y, r) => (!inCountry('PK') ? r : 'no pension fund')],
  [/\bRescue 1122 ambulance service\b/g, 2004, (y) => (y >= 1951 ? 'the Edhi Foundation and hospital ambulances' : 'the hospital ambulance')],
  [/\bRescue 1122( \(Emergency Service\))?/g, 2004, () => 'the municipal fire brigade'],
  [/\bSehat Sahulat Programme \(the Sehat card\) and government hospitals/g, 2016, () => 'government hospitals'], [/\b(the Sehat card)\b/g, 2016, (y, r) => (!inCountry('PK') ? r : 'the government hospital')],
  [/\bNational Assembly of Pakistan\b/g, 1956, () => 'Constituent Assembly of Pakistan'],
  [/\bPakistan Muslim League \(N\)/g, 1993, (y) => (y >= 1988 ? 'Islami Jamhoori Ittehad (IJI)' : y >= 1978 ? 'no parties (Zia\'s partyless rule)' : y >= 1962 ? 'Pakistan Muslim League' : y >= 1958 ? 'no parties (martial law)' : 'Muslim League')],
  [/\bPakistan Peoples Party \(PPP\)/g, 1967, (y) => (y >= 1957 ? 'National Awami Party (NAP)' : y >= 1949 ? 'Awami League' : 'Indian National Congress')],
  // Bangladesh: Bengal and East Pakistan before 1971.
  [/\bBangladesh Police\b/g, 1972, (y) => (y >= 1947 ? 'East Pakistan Police' : 'Bengal Police')],
  [/\bBorder Guard Bangladesh( \(BGB\))?/g, 2010, (y) => (y >= 1972 ? 'Bangladesh Rifles (BDR)' : y >= 1947 ? 'East Pakistan Rifles' : 'the Eastern Frontier Rifles')],
  [/\bJatiya Sangsad( \(House of the Nation\))?/g, 1972, (y) => (y >= 1956 ? 'East Pakistan Provincial Assembly' : y >= 1947 ? 'East Bengal Legislative Assembly' : y >= 1937 ? 'Bengal Legislative Assembly' : 'Bengal Legislative Council')],
  [/\bBangladesh (Army|Navy|Air Force)\b/g, 1971, (y, b) => (y < 1947 ? (b === 'Army' ? 'British Indian Army' : `Royal Indian ${b}`) : b !== 'Army' && y < 1956 ? `Royal Pakistan ${b}` : `Pakistan ${b}`)],
  [/\bFire Service and Civil Defence\b/g, 1982, (y) => (y >= 1972 ? 'Bangladesh Fire Service' : y >= 1947 ? 'East Pakistan Fire Service' : 'the municipal fire brigade')],
  [/\bUniversal Pension Scheme( \([^)]*\))?/g, 2023, () => 'no state pension (government servants only)'], [/\bNational Pension Authority\b/g, 2023, () => 'the Department of Social Services'],
  [/\bNational Emergency Service 999\b/g, 2017, () => 'the police control room'],
  [/\bBCS examination \(Bangladesh Public Service Commission\)/g, 1972, (y) => (y >= 1947 ? 'CSS examination (Pakistan Public Service Commission)' : 'the Indian Civil Service examination')],
  [/\bBangladesh Nationalist Party \(BNP\)/g, 1978, (y) => (y >= 1972 ? 'Jatiya Samajtantrik Dal (JSD)' : y >= 1947 ? 'Muslim League' : 'Krishak Praja Party')],
  [/\bAwami League\b/g, 1955, (y) => (y >= 1949 ? 'Awami Muslim League' : 'Bengal Provincial Muslim League')],
  // The Philippines: the Constabulary (1901) and the PC–Integrated National Police (1975) before the PNP (1991); the INP
  // fire service before the Bureau of Fire Protection (1991); Medicare (1972) before PhilHealth (1995); no SSS before 1957.
  [/\bPhilippine National Police\b/g, 1991, (y) => (y >= 1975 ? 'Philippine Constabulary–Integrated National Police (PC-INP)' : y >= 1901 ? 'Philippine Constabulary' : y >= 1868 ? 'the Guardia Civil' : 'the cuadrilleros')],
  [/\b(PNP)\b/g, 1991, (y, r) => (!inCountry('PH') ? r : y >= 1975 ? 'PC-INP' : 'the Constabulary')],
  [/\bBureau of Fire Protection\b/g, 1991, (y) => (y >= 1975 ? 'INP Fire Service' : y >= 1901 ? 'the city fire department' : 'the Cuerpo de Bomberos')], [/\b(BFP)\b/g, 1991, (y, r) => (!inCountry('PH') ? r : y >= 1975 ? 'INP Fire Service' : 'the fire department')],
  [/\bPhilHealth\b/g, 1995, (y) => (y >= 1972 ? 'Medicare (Philippine Medical Care Commission)' : 'the charity ward')],
  [/\bSSS pension\b/g, 1957, () => 'no pension'], [/\b(SSS)\b/g, 1957, (y, r) => (!inCountry('PH') ? r : 'no social security')],
  [/\bPhilippine Military Academy\b/g, 1936, (y) => (y >= 1905 ? 'Philippine Constabulary Academy' : 'the Academia Militar')],
  [/\bJakarta\b/g, 1942, () => 'Batavia'],
  [/\bHarare\b/g, 1982, () => 'Salisbury'],
  [/\bKinshasa\b/g, 1966, () => 'Léopoldville'],
  // Bessarabia: Russian names under the Tsars and the Soviets, Romanian ones between the wars (1918–40).
  [/\bChișinău Stock Exchange\b/g, 1994, (y) => (y < 1918 ? 'St Petersburg Exchange' : y < 1940 ? 'Bucharest Stock Exchange' : 'State Savings Bank')],
  [/\bChișinău\b/g, 1991, (y) => (y >= 1918 && y < 1940 ? 'Chișinău' : 'Kishinev')],
  [/\bBălți\b/g, 1991, (y) => (y >= 1918 && y < 1940 ? 'Bălți' : 'Beltsy')],
  [/\bCahul\b/g, 1991, (y) => (y >= 1918 && y < 1940 ? 'Cahul' : 'Kagul')],
  // Capitals built later, under the names of what stood there before.
  [/\bNaypyidaw\b/g, 2005, () => 'Pyinmana'],
  [/\bAstana\b/g, 1998, (y) => (y >= 1992 ? 'Akmola' : y >= 1961 ? 'Tselinograd' : 'Akmolinsk')],
  [/\bIslamabad\b/g, 1961, () => 'Rawalpindi'],
  [/\bGaborone\b/g, 1969, () => 'Gaberones'],
  [/\bBelmopan\b/g, 1970, () => 'Belize City'],
  [/\bNouakchott\b/g, 1958, () => 'Ksar'],
  [/\bNgerulmud\b/g, 2006, () => 'Koror'],
];
/**
 * International organisations before today's: the League of Nations (1920–46) before the UN, the
 * Permanent Court of International Justice before the ICJ, the Coal and Steel Community and the
 * European Communities before the EU. [until, employers] per career, oldest first; later years
 * keep the career's own list, less any body not founded yet (EMPLOYER_FROM).
 */
const PERIOD_EMPLOYERS = {
  // Before radio (1922) and television, news was the newspapers' and the wire services'.
  journalism: [[1922, ['the Daily Courier', 'the Evening Gazette', 'the Morning Chronicle', 'the county Advertiser', 'Reuters\' telegraphic news agency']], [1950, ['the Daily Courier', 'the Evening Gazette', 'the national wireless service (news)', 'Reuters']]],
  unSecretariat: [[1946, ['the League of Nations Secretariat (Geneva)', 'the League of Nations Secretariat — Mandates Section', 'the League of Nations Secretariat — Minorities Section']]],
  unAgencies: [[1946, ['the International Labour Office (Geneva)', 'the League of Nations Health Organisation', 'the Nansen International Office for Refugees', 'the International Institute of Intellectual Co-operation (Paris)']]],
  intlJustice: [[1946, ['the Permanent Court of International Justice (The Hague)']], [1993, ['International Court of Justice']], [2002, ['International Court of Justice', 'the International Criminal Tribunal for the former Yugoslavia (The Hague)', 'the International Criminal Tribunal for Rwanda (Arusha)']]],
  euInstitutions: [[1958, ['the High Authority of the European Coal and Steel Community (Luxembourg)', 'the Common Assembly of the ECSC (Secretariat)', 'the Court of Justice of the ECSC']],
    [1993, ['the Commission of the European Communities', 'the European Parliament (Secretariat)', 'the Council of the European Communities (General Secretariat)', 'the Court of Justice of the European Communities']]],
  maltaRelief: [[2005, ['the Order of Malta\'s relief service (Malteser Hilfsdienst)', 'the Order of Malta\'s hospitals']]],
  oecd: [[1961, ['the OEEC Secretariat (Château de la Muette, Paris)', 'the European Productivity Agency']], [1974, ['OECD Secretariat (Paris)', 'the European Nuclear Energy Agency']]],
  wto: [[1995, ['the GATT Secretariat (Geneva)']]],
  interpol: [[1946, ['the International Criminal Police Commission (Vienna)']], [1956, ['the International Criminal Police Commission (Paris)']], [1989, ['the INTERPOL General Secretariat (Saint-Cloud, Paris)']]],
  africanUnion: [[2002, ['the OAU General Secretariat (Addis Ababa)', 'the OAU Liberation Committee (Dar es Salaam)']]],
  oas: [[1910, ['the International Bureau of the American Republics (Washington, D.C.)']], [1948, ['the Pan American Union (Washington, D.C.)']]],
  councilOfEurope: [[1959, ['Council of Europe (Strasbourg)']]],
};
/** Employers founded later than the career they belong to. */
const EMPLOYER_FROM = {
  UNICEF: 1946, 'UNHCR (the UN Refugee Agency)': 1950, 'World Food Programme': 1961, 'World Health Organization': 1948, UNDP: 1965, 'International Atomic Energy Agency': 1957,
  'International Criminal Court': 2002, 'European External Action Service': 2010, 'European Central Bank': 1998, 'NATO Communications and Information Agency': 2012,
  'UN peace operations (Department of Peace Operations)': 1948, 'United Nations Office at Geneva': 1946, 'Court of Justice of the European Union': 2009,
  'United Nations Office at Vienna': 1980, 'United Nations Office at Nairobi': 1996, 'Office for the Coordination of Humanitarian Affairs (OCHA)': 1991, 'Office of the High Commissioner for Human Rights (OHCHR)': 1993,
  'UN Economic and Social Commission for Asia and the Pacific (ESCAP)': 1947, 'UN Economic Commission for Africa (ECA)': 1958,
  'NATO Support and Procurement Agency': 1958, 'NATO Defense College': 1951, 'Supreme Headquarters Allied Powers Europe (SHAPE)': 1951, 'NATO Parliamentary Assembly (International Secretariat)': 1955,
  'European Investment Bank': 1958, 'European Court of Auditors': 1977, Europol: 1998, 'Frontex (European Border and Coast Guard Agency)': 2005, 'European Medicines Agency': 1995, 'European Economic and Social Committee': 1958, 'European Council': 2009,
  'International Energy Agency': 1974, 'Nuclear Energy Agency': 1958, 'INTERPOL Global Complex for Innovation (Singapore)': 2015,
  'the Pan-African Parliament (Midrand)': 2004, 'the African Union Mission in Somalia': 2007, 'the Inter-American Commission on Human Rights': 1959, 'the Pan American Health Organization': 1902,
  'the Registry of the European Court of Human Rights': 1959,
};
/** A career's employers in the year being played. */
export function periodEmployers(professionId, employers) {
  const y = ERA_YEAR;
  if (y >= PRESENT) return employers;
  const old = (PERIOD_EMPLOYERS[professionId] ?? []).find(([until]) => y < until);
  if (old) return old[1];
  const now = (employers ?? []).filter((e) => !(EMPLOYER_FROM[e] > y));
  return now.length ? now : employers;
}

/** Text as it would have read in the year being played (unchanged for today's lives). */
/**
 * The US cabinet department a title stands for, in its year (null: not yet created):
 * the Secretary of War until 1947, Health, Education and Welfare 1953–79, Homeland Security 2003.
 */
export function usCabinetTitle(id, y) {
  const T = {
    foreign: 'Secretary of State', state: 'Secretary of State', finance: 'Secretary of the Treasury', treasury: 'Secretary of the Treasury', justice: 'Attorney General',
    defence: y < 1947 ? 'Secretary of War' : 'Secretary of Defense', defense: y < 1947 ? 'Secretary of War' : 'Secretary of Defense',
    interior: y < 2003 ? null : 'Secretary of Homeland Security', homeland: y < 2003 ? null : 'Secretary of Homeland Security',
    health: y < 1953 ? null : y < 1980 ? 'Secretary of Health, Education, and Welfare' : 'Secretary of Health and Human Services',
    education: y < 1980 ? null : 'Secretary of Education',
    transport: y < 1967 ? null : 'Secretary of Transportation', transportation: y < 1967 ? null : 'Secretary of Transportation',
    environment: y < 1849 ? null : 'Secretary of the Interior',
  };
  return T[id] === undefined ? null : T[id];
}
const AMP = '\u0001';
const t0 = (text) => text.includes('&amp;');
/** Each rule, plus a version that also matches an escaped ampersand (see periodText). */
let RENAMES_HTML_CACHE = null;
const renamesHtml = () => (RENAMES_HTML_CACHE ??= RENAMES.map(([re, from, to]) => [re, from, to, re.source.includes('&') ? new RegExp(re.source.replace(/&/g, '(?:&|\u0001)'), re.flags) : null]));
export function periodText(text) {
  if (typeof text !== 'string') return text;
  if (ERA_YEAR >= PRESENT) return resOf(getEraState()?.character?.countryId ?? 'US').length ? countryRungs(text.replace(/&amp;/g, AMP)).replace(/\u0001/g, '&amp;') : text;
  // Drawing data (an SVG path's d="…", a polygon's points) holds no words: set it aside while the
  // renames run, which makes a page of flags, badges and seating charts much cheaper to word.
  const shapes = [];
  if (text.length > 2000) text = text.replace(/ (d|points)="[^"<>]{24,}"/g, (m) => `\u0002${shapes.push(m) - 1}\u0003`);
  const restore = (x) => (shapes.length ? x.replace(/\u0002(\d+)\u0003/g, (_m, i) => shapes[i]) : x);
  // Rendered HTML escapes "&": match "Billing &amp; Revenue Cycle" as "Billing & Revenue Cycle".
  const html = t0(text);
  let t = html ? text.replace(/&amp;/g, AMP) : text;
  for (const [re, from, to, alt] of renamesHtml()) if (ERA_YEAR < from) t = rep(t, html && alt ? alt : re, (_m, ...g) => to(ERA_YEAR, ...g));
  t = periodRungs(t);
  for (const [re, old, until] of OLD_MULTI) if (ERA_YEAR < until) t = rep(t, re, old);
  return restore(html ? t.replace(/\u0001/g, '&amp;') : t);
}

/** When a credential existed (additions: radio amateurs, enrolled agents, OSHA cards, drone pilots). */
Object.assign(CREDENTIAL_FROM, { hamTech: 1951, enrolledAgent: 1884, oshaSafety: 1971, forklift: 1999, drone: 2016, epa608: 1993 });
/** Inventions of their time: no software before computers, no clean-energy patents before the 1970s. */
const INVENTION_FROM = { software: 1960, gadget: 1920, green: 1970, medical: 1880 };
export const inventionInEra = (state, id) => !(INVENTION_FROM[id] > yearNow(state));
/** Universities and majors founded later: the Air Force Academy (1954), Computer Science (1965). */
const UNI_FROM = { usafa: 1954 };
const MAJOR_FROM = {
  computerScience: 1965, cybersecurity: 2000, dataScience: 2010, nursing: 1909, business: 1881, accounting: 1900, internationalRelations: 1919, criminalJustice: 1960,
  publicAdministration: 1924, environmentalScience: 1970, urbanStudies: 1960, paramedicine: 1990, fireScience: 1970, aviation: 1925, marineTransportation: 1874,
  communications: 1908, socialWork: 1904, hospitalityMgmt: 1922, forensicScience: 1950, architecture: 1865, kinesiology: 1960, marketing: 1910, earlyChildhood: 1920,
  supplyChain: 1980, psychology: 1880, nutrition: 1910, atmosphericScience: 1940, geomatics: 1950, communicationDisorders: 1940, militaryScience: 1916, agriculture: 1855,
  economics: 1820, politicalScience: 1880, education: 1880, engineering: 1820,
};
/** Majors that stopped being offered as such (none yet: Classics, the backbone of a nineteenth-century degree, is still taught). */
const MAJOR_UNTIL = {};
export const uniInEra = (state, u) => !(UNI_FROM[u.id] > yearNow(state)) && !(SCHOOL_FROM[u.type] > yearNow(state));
export const majorInEra = (state, id) => !(MAJOR_FROM[id] > yearNow(state)) && !(MAJOR_UNTIL[id] <= yearNow(state));
/** Programmes by when they began: the first junior colleges (1901), MBAs (1908), nurse-anaesthesia, PA and dual degrees later. */
const PROGRAM_ID_FROM = {
  teacherPrep: 1984, premedPostbacc: 1960, linemanSchool: 1950, culinaryArts: 1946, interpreterCert: 1941, msAccounting: 1960, counselingMaster: 1960, dieteticsMS: 1970,
  imd: 1970, mdphd: 1964, jdmba: 1970, paMaster: 1967, mph: 1916, mba: 1908, mpa: 1924, msw: 1904, mls: 1887, mortuaryScience: 1882, do: 1892, dc: 1897, od: 1910,
  associate: 1901, phd: 1861, maritimeAcademy: 1874, dvm: 1879, machinistTech: 1900, radiologyTech: 1920, respiratoryTech: 1950,
  // The first schools: nurse anaesthesia (1909), physical therapy's reconstruction aides (1917), occupational therapy (1918), speech correction (1925), clinical psychology doctorates (1946).
  crnaProgram: 1909, dpt: 1917, mot: 1918, slpMaster: 1925, psyd: 1946,
};
export const PRESENT_PROGRAM_FROM = PROGRAM_ID_FROM;
export const programIdInEra = (state, id) => !(PROGRAM_ID_FROM[id] > yearNow(state));
/** What a degree was called in its day: the LL.B. before the J.D., Natural Philosophy before Physics. [until, name]. */
const OLD_DEGREE_NAMES = {
  jd: [[1965, 'Bachelor of Laws (LL.B., Law School)']], pharmd: [[1950, 'Graduate in Pharmacy (Ph.G.)'], [2000, 'Bachelor of Pharmacy (B.Pharm.)']],
  dpt: [[1960, 'Physical Therapy Certificate'], [2000, 'B.S. Physical Therapy']], mot: [[1960, 'Occupational Therapy Diploma'], [2007, 'B.S. Occupational Therapy']],
  crnaProgram: [[1990, 'Nurse Anesthesia Certificate'], [2022, 'Master of Nurse Anesthesia (CRNA)']], psyd: [[1973, 'Ph.D. in Clinical Psychology']], paMaster: [[2000, 'Physician Assistant Certificate']],
  dds: [[1900, 'Doctor of Dental Surgery (Dental College)']], md: [[1910, 'Doctor of Medicine (Medical College)']], seminary: [[1900, 'Bachelor of Divinity (Seminary)']],
  // Majors.
  physics: [[1900, 'Natural Philosophy']], economics: [[1900, 'Political Economy']], biology: [[1880, 'Natural History'], [1960, 'Biology / Pre-Medical']], psychology: [[1900, 'Mental Philosophy']],
  business: [[1950, 'Commerce']], nursing: [[1960, 'Nursing (Diploma)']], communications: [[1960, 'Journalism']], kinesiology: [[1990, 'Physical Education']], liberalArts: [[1900, 'Arts (Classical Course)']],
  languages: [[1900, 'Modern Languages']], agriculture: [[1900, 'Agriculture (Land-Grant)']],
};
/** A degree's or major's name in the year being played. */
export const degreeNameOfDay = (id, base) => (OLD_DEGREE_NAMES[id] ?? []).find(([until]) => eraYear() < until)?.[1] ?? base;

/** Courses of their time, by the course's name: [pattern, first year]. */
const PROGRAM_FROM = [
  [/Cyber|Homeland/i, 2000], [/Data Science|Analytics/i, 2010], [/Computer|Software|Information Tech/i, 1965], [/Solar|Wind|Renewable/i, 2005],
  [/Paralegal|Medical Assistant|Fire Science|Physician Assistant/i, 1967], [/Emergency Medical|Paramedic|\bEMT\b/i, 1970], [/Nurse Practitioner|Nurse Anesthe/i, 1965],
  [/Sonograph|Ultrasound|\bMRI\b|\bCT\b/i, 1975], [/Respiratory/i, 1950], [/Radiolog|Imaging|X-ray/i, 1920], [/Criminal Justice/i, 1960], [/\bCNC\b/i, 1975], [/HVAC/i, 1955], [/Refrigeration/i, 1930],
  [/Aviation|Pilot|Aeronaut/i, 1925], [/Electrical|Electronics/i, 1890], [/Automotive|Diesel/i, 1910], [/Dental Hygien/i, 1915], [/Occupational Therapy|Physical Therapy|Speech/i, 1920],
  [/Cosmetology|Esthetic/i, 1920], [/Welding/i, 1920], [/\bMBA\b|Business Administration/i, 1908], [/Public Health/i, 1916], [/Social Work/i, 1900],
];
export const programInEra = (state, name) => !PROGRAM_FROM.some(([re, from]) => re.test(name ?? '') && yearNow(state) < from);

