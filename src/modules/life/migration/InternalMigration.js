/**
 * Internal migration: moving within your own country, by country and era. The Great Migration
 * north (HardTimes.js, Unfreedom.js, Aftermaths.js), the frontier (Frontier.js), the road to town
 * from the village (farm/VillageLife.js), China's "To the Factories" and the Virgin Lands
 * (RegionalEpisodes.js, CountryEpisodes.js), the Dust Bowl (LivingHistory.js), the pass and the
 * forced removals (Standing.js) and the New Town (HousingOfTheDay.js) are all elsewhere. This layer
 * is the lived experience of the move itself, through the ordinary move system:
 *
 *   Permits     China's household register (9 January 1958): an agricultural hukou could not move
 *               to a city until 1984 (the "self-supplied grain" hukou in the market towns, October
 *               1984); then the floating population, the temporary residence permit (1985), custody
 *               and repatriation (1982 to June 2003), and the State Council's hukou reform (July 2014).
 *               The Soviet internal passport and propiska (27 December 1932): collective farmers had
 *               no passports until the statute of 28 August 1974 (issued 1976-81); Moscow and
 *               Leningrad were "regime" cities; the propiska became registration in 1993.
 *               South Africa's influx control (Section 10, as amended 1952) to its abolition (1986).
 *   Schemes     Shenzhen's Special Economic Zone (26 August 1980); Moscow's limitchiki; the BAM
 *               (an All-Union Komsomol shock construction from April 1974; the golden link at Kuanda,
 *               29 September 1984); the Mezzogiorno to Turin and Milan (1951-75); Spain's rural
 *               exodus (1950-75); the west of Ireland to Dublin, and the boat to England; Britain's
 *               transference schemes from the distressed areas (Industrial Transference Board, 1928;
 *               the Special Areas Act, 1934) and Jarrow (October 1936); Scots and Welsh to the South;
 *               the Okies to California; the hillbilly highway north from Appalachia (1940-70); the
 *               Rust Belt to the Sun Belt (1975-2010); Hurricane Katrina (29 August 2005); the village
 *               to Bombay's chawls and Calcutta's jute mills; nordestinos to São Paulo and the
 *               candangos of Brasília (1956-60); the Dutch kolonisatie (Gedong Tataan, 1905) and
 *               transmigrasi (1950, Repelita I from 1969, to 2015); the homeland to the Rand's hostels;
 *               Japan's group-employment trains (1954-75); the village to Seoul (1962-90); the sea
 *               change and the tree change (Australia, from the 1990s).
 *   The life    homesickness, the prejudice of the day, money sent home, the Spring Festival
 *               journey, the children left behind, and the chance to go home.
 *
 * state.inMig = { origin, hukou, cityHukou, passport, away: { from, since, kind, permit, remit } | null,
 *                 next, sent, seen: {}, lastOffer, asked }
 */
import { Random } from '../../../core/Random.js';
import { yearNow } from '../../world/Eras.js';
import { REGIONS, changeRegion, countryIdOf, moveRules } from '../Regions.js';
import { groupHere } from '../../people/Ancestry.js';
import { parentsOf, minorChildren } from '../../people/People.js';
import { PROFESSIONS, professionsFor } from '../../career/JobTrees.js';
import { createEmployer } from '../../career/Employers.js';
import { hire } from '../../career/CareerEngine.js';
import { arrive, ensureMigration } from '../../world/Migration.js';
import { ensureFarm } from '../../farm/Farm.js';

const cc = (state) => countryIdOf(state);
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 60617) ^ (state.character.age * 1291 + 0x18e + salt)) >>> 0);
export const ensureInMig = (state) => (state.inMig ??= { origin: null, away: null, sent: 0, seen: {} });
const once = (state, k) => { const m = ensureInMig(state); if (m.seen[k]) return false; m.seen[k] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('internalMigration.'));
const reg = (id) => REGIONS[id] ?? null;
const typeOf = (id) => reg(id)?.type ?? null;
const countryOfRegion = (id) => reg(id)?.country ?? 'US';
const RURAL = ['Rural', 'Small town'];
const rural = (id) => RURAL.includes(typeOf(id));
const SOVIET = ['RU', 'UA', 'BY', 'KZ'];
const REGIME_CITIES = ['moscow', 'stpetersburg'];
const CN_TIER1 = ['beijing', 'shanghai', 'guangzhou', 'shenzhen'];
/** The homelands and reserves among South Africa's places (Transkei's Umtata, KwaZulu). Approximation: Ladysmith and the Karoo towns stand for the farms and reserves of the platteland. */
const ZA_RESERVE = ['mthatha', 'eshowe', 'ladysmith', 'graaffreinet', 'clarens', 'clanwilliam', 'oudtshoorn', 'cullinan'];
const lived = (state, id, option) => (state.lived ?? []).some((l) => l.id === id && (!option || l.option === option));

/* ------------------------------------------------------------------ */
/* Permits                                                              */
/* ------------------------------------------------------------------ */

/** Why the law won't let you move there on your own (null when it will). */
export function permitBlock(state, from, to, y = yearNow(state)) {
  const c = cc(state);
  const m = ensureInMig(state);
  if (!reg(to) || countryOfRegion(to) !== c || to === m.origin) return null;
  if (c === 'CN' && y >= 1958 && y < 1984 && m.hukou === 'agricultural' && !rural(to) && m.cityHukou !== to) {
    return `Your hukou is agricultural. In ${reg(to).name} there would be no grain ration, no work unit and no room for you: only the army, a university place or a state hiring quota can move your registration`;
  }
  if (SOVIET.includes(c) && y >= 1932 && y < 1975 && rural(from) && !m.passport) {
    return 'Collective farmers are issued no internal passport. To leave the kolkhoz you need the chairman\'s release, an army call-up, a place to study or an orgnabor labour contract';
  }
  if (SOVIET.includes(c) && y >= 1932 && y < 1993 && REGIME_CITIES.includes(to) && m.propiska !== to) {
    return `${reg(to).name} is a regime city: no propiska without a job there, and no job without a propiska. The way in is a hiring "on the limit"`;
  }
  if (c === 'ZA' && y >= 1952 && y < 1986 && groupHere(state) === 'native' && !rural(to) && !(m.section10 ?? []).includes(to)) {
    return `Influx control: without Section 10 rights (born in ${reg(to).name}, or ten years with one employer there) you may not stay in a town more than 72 hours. The labour bureau's contracts are the legal way in`;
  }
  return null;
}
moveRules.block = permitBlock;

/** Your papers, as a line for the card (null when there's nothing to say). */
export function papersLine(state, y = yearNow(state)) {
  const c = cc(state);
  const m = ensureInMig(state);
  const here = state.character.regionId;
  if (c === 'CN' && y >= 1958 && m.hukou) {
    if (m.cityHukou === here) return `🪪 An urban hukou in ${reg(here)?.name ?? 'the city'}.`;
    if (m.hukou === 'agricultural' && !rural(here) && here !== m.origin) return `🪪 An agricultural hukou from ${reg(m.origin)?.name ?? 'home'}: ${y >= 1985 ? 'a temporary residence permit here, and no local school place or social insurance' : 'no papers for the city'}.`;
    return `🪪 ${m.hukou === 'agricultural' ? 'An agricultural' : 'A non-agricultural'} hukou.`;
  }
  if (SOVIET.includes(c) && y >= 1932 && y < 1993) {
    if (m.limit && here === 'moscow') return `🪪 A temporary propiska "on the limit"${m.limit.ends ? `, permanent from ${m.limit.ends}` : ''}.`;
    return m.passport || !rural(m.origin) ? `🪪 An internal passport with a propiska in ${reg(m.propiska ?? here)?.name ?? 'your town'}.` : '🪪 No internal passport: a collective farmer.';
  }
  if (c === 'ZA' && y >= 1952 && y < 1986 && groupHere(state) === 'native') return m.away?.permit === 'contract' ? '🪪 A labour-bureau contract stamped in your reference book: the hostel, not a family house.' : '🪪 The reference book: Section 10 rights only where you were born.';
  return null;
}

/* ------------------------------------------------------------------ */
/* The schemes                                                          */
/* ------------------------------------------------------------------ */

const inState = (...states) => (s) => states.includes(reg(s.character.regionId)?.state);
const inPlaces = (...ids) => (s) => ids.includes(s.character.regionId);
const inRural = (s) => rural(s.character.regionId);
const notIn = (...ids) => (s) => !ids.includes(s.character.regionId);
const both = (...fs) => (s) => fs.every((f) => f(s));
const workless = (s) => !s.career?.job && !s.education?.enrolled;

/**
 * id: { c, years, ages, where, to: [regionId…] or (state) => regionId, jobs, kind, permit, remit, text, go, stay }
 * jobs: professions tried in order on arrival (the first one open in the year).
 */
export const SCHEMES = [
  { id: 'shenzhen', c: ['CN'], years: [1980, 1995], ages: [17, 35], where: notIn('shenzhen'), to: ['shenzhen'], jobs: ['manufacturing', 'carpentry'], kind: 'sez', remit: true, icon: '🏗️', title: 'The Special Economic Zone',
    text: 'Since August 1980 Shenzhen, a border county across from Hong Kong, has been a Special Economic Zone. Hong Kong factories are moving in, the hills are being levelled, and at Shekou a billboard says "Time is money, efficiency is life". You need a border-zone pass to get through the second line.',
    go: '🏗️ Go to Shenzhen', stay: '🏠 Stay where you are' },
  { id: 'limitchik', c: ['RU'], years: [1960, 1990], ages: [18, 30], where: notIn('moscow'), to: ['moscow'], jobs: ['carpentry', 'manufacturing'], kind: 'limit', remit: true, icon: '🧱', title: 'On the Limit',
    text: 'Moscow\'s building trusts, the ZIL works and the bus parks can\'t find Muscovites for the hard jobs, so they hire "on the limit": a temporary propiska, a bed in a workers\' obshchezhitie, and after years of it, maybe a room of your own and a permanent propiska.',
    go: '🧱 Sign on as a limitchik', stay: '🏠 Stay' },
  { id: 'bam', c: ['RU'], years: [1974, 1984], ages: [18, 30], where: () => true, stint: true, kind: 'bam', icon: '🛤️', title: 'The BAM',
    text: 'The Komsomol has declared the Baikal-Amur Mainline an All-Union shock construction: 3,000 kilometres of track through the taiga and the permafrost, from Lake Baikal to the Amur. The putyovka, the northern coefficient on your pay, and a tent at fifty below.',
    go: '🛤️ Go to the BAM', stay: '🏠 Stay' },
  { id: 'mezzogiorno', c: ['IT'], years: [1951, 1975], ages: [16, 40], where: inState('IT-72', 'IT-82'), to: ['turin', 'turin', 'milan'], jobs: ['manufacturing', 'carpentry'], kind: 'meridionale', remit: true, icon: '🚂', title: 'North, to the Factories',
    text: 'Half the young men of the paese are on the overnight train north with a cardboard suitcase tied with string. FIAT is hiring at Mirafiori; Milan is building.',
    go: '🚂 Take the train north', stay: '🏡 Stay in the South' },
  { id: 'exodo', c: ['ES'], years: [1950, 1975], ages: [16, 40], where: inRural, to: (s) => (reg(s.character.regionId)?.state === 'ES-PV' ? 'bilbao' : ['ES-CT', 'ES-AR', 'ES-VC'].includes(reg(s.character.regionId)?.state) ? 'barcelona' : 'madrid'), jobs: ['manufacturing', 'carpentry', 'domesticService'], kind: 'exodo', remit: true, icon: '🧳', title: 'The Rural Exodus',
    text: 'The village is emptying. The ones who went to the city write about work in the factories and on the building sites, and a room in a shack on the edge of town until something better comes.',
    go: '🧳 Go to the city', stay: '🏡 Stay in the village' },
  { id: 'dublin', c: ['IE'], years: [1946, 1985], ages: [16, 35], where: inRural, to: ['dublin'], jobs: ['retail', 'manufacturing', 'domesticService'], kind: 'dublin', remit: true, icon: '🚌', title: 'Dublin, or England',
    text: 'There is nothing for you on the farm, and the brother will have it anyway. Dublin has the civil service and the shops; or there is the mailboat from Dún Laoghaire to Holyhead and the building sites of England.',
    go: '🚌 Go up to Dublin', stay: '🏡 Stay at home', extra: (y) => (y <= 1975 ? { id: 'england', label: '⛴️ Take the boat to England', hint: 'No visa: Irish citizens may live and work there' } : null) },
  { id: 'transference', c: ['GB'], years: [1928, 1938], ages: [16, 45], where: both(inPlaces('glasgow', 'cardiff', 'hexham', 'brecon'), workless), to: ['birmingham', 'oxford', 'london'], jobs: ['manufacturing', 'millWork'], kind: 'transferee', icon: '🎫', title: 'Transference',
    text: 'The Labour Exchange says there will be no work here for years. Under the Industrial Transference Board\'s scheme they will pay your fare to the Midlands or the South, where the car works and the new factories are hiring, and an allowance until the first wages.',
    go: '🎫 Take the transference', stay: '🏠 Stay on the dole' },
  { id: 'south', c: ['GB'], years: [1945, 1975], ages: [18, 35], where: inState('GB-SCT', 'GB-WLS'), to: ['london', 'birmingham'], kind: 'south', icon: '🚆', title: 'Down South',
    text: 'The jobs and the money are in London and the Midlands. Everyone knows someone who went.',
    go: '🚆 Go south', stay: '🏠 Stay' },
  { id: 'hillbilly', c: ['US'], years: [1940, 1970], ages: [17, 35], where: inPlaces('appalachia', 'elkins', 'boone', 'cookeville', 'asheville', 'athens'), to: ['detroit', 'dayton', 'midcity', 'chicago'], jobs: ['manufacturing', 'automotive'], kind: 'hillbilly', remit: true, icon: '🛣️', title: 'The Hillbilly Highway',
    text: 'The mines are mechanising and there is nothing else. Your cousin says the plants in Detroit, Dayton and Columbus hire anyone who can stand on a line. "Readin\', writin\' and Route 23."',
    go: '🛣️ Head north', stay: '⛰️ Stay in the hills' },
  { id: 'sunbelt', c: ['US'], years: [1975, 2010], ages: [22, 50], where: both(inPlaces('detroit', 'pittsburgh', 'dayton', 'midcity', 'chicago', 'philadelphia'), (s) => !s.career?.job || s.career.job.professionId === 'manufacturing'), to: ['houston', 'phoenix', 'atlanta', 'dallas', 'charlotte'], jobs: ['manufacturing', 'carpentry', 'retail'], kind: 'sunbelt', icon: '🌵', title: 'Rust Belt to Sun Belt',
    text: 'The plant is closing or already closed, and half the street has a FOR SALE sign. The want ads in the Houston and Phoenix papers run to pages.',
    go: '🌵 Move to the Sun Belt', stay: '🏚️ Ride it out' },
  { id: 'bombay', c: ['IN'], years: [1900, 2015], ages: [15, 35], where: inRural, to: (s) => (['IN-WB', 'IN-UP'].includes(reg(s.character.regionId)?.state) ? 'kolkata' : 'mumbai'), jobs: ['millWork', 'manufacturing', 'retail'], kind: 'bombay', remit: true, icon: '🚉', title: 'To the City',
    text: 'A man from the next village has a room in a chawl and says the mills and the docks are hiring. The village has the land for one brother, not for three.',
    go: '🚉 Take the train to the city', stay: '🌾 Stay in the village' },
  { id: 'nordeste', c: ['BR'], years: [1940, 1990], ages: [16, 40], where: inState('BR-PE', 'BR-BA'), to: ['saopaulo'], jobs: ['manufacturing', 'carpentry', 'domesticService'], kind: 'nordestino', remit: true, icon: '🚚', title: 'South, to São Paulo',
    text: 'The drought again. In São Paulo the building sites and the factories of the ABC take anyone from the Northeast.',
    go: '🚚 Go to São Paulo', stay: '🌵 Stay in the sertão' },
  { id: 'candango', c: ['BR'], years: [1956, 1960], ages: [18, 45], where: notIn('brasilia'), to: ['brasilia'], jobs: ['carpentry', 'manufacturing'], kind: 'candango', icon: '🏗️', title: 'Building Brasília',
    text: 'Kubitschek is building a capital on the empty plateau of Goiás, to open in April 1960. NOVACAP is hiring anyone with two hands: the work goes round the clock, under floodlights.',
    go: '🏗️ Go to the Planalto', stay: '🏠 Stay' },
  { id: 'transmigrasi', c: ['ID'], years: [1905, 2015], ages: [18, 45], where: inState('ID-JB', 'ID-JI', 'ID-JK', 'ID-BA'), to: ['berastagi', 'parapat', 'rantepao'], kind: 'transmigrant', farm: 5, icon: '🌴', title: 'Transmigration',
    text: (y) => (y < 1942 ? 'The colonial government\'s kolonisatie is taking Javanese families to new settlements in Sumatra, like Gedong Tataan in Lampung: free passage, land cleared from the forest, and rice until the first harvest.'
      : 'The transmigrasi office is signing up families from crowded Java and Bali for the outer islands: free passage, a house, two hectares of cleared land, and rations until the first harvest.'),
    go: '🌴 Sign up as transmigrants', stay: '🏡 Stay on Java' },
  { id: 'hostel', c: ['ZA'], years: [1952, 1985], ages: [18, 45], where: (s) => ZA_RESERVE.includes(s.character.regionId) && groupHere(s) === 'native' && s.character.gender !== 'female', to: ['johannesburg'], jobs: ['coalMining', 'manufacturing'], kind: 'hostel', permit: 'contract', remit: true, icon: '🏚️', title: 'The Labour Bureau',
    text: 'The tribal labour bureau has contracts on the Rand: a year at a time, a bed in a single-sex hostel, and your wife and children not allowed to come. Without the contract you cannot be in Johannesburg at all.',
    go: '✍️ Take the contract', stay: '🏡 Stay home' },
  { id: 'shudan', c: ['JP'], years: [1954, 1975], ages: [15, 18], where: both(inRural, (s) => !(s.character.regionId === 'ishigaki' && yearNow(s) < 1972)), to: (s) => (['JP-40', 'JP-47'].includes(reg(s.character.regionId)?.state) ? 'osaka' : 'tokyo'), jobs: ['manufacturing', 'retail'], kind: 'shudan', remit: true, icon: '🚂', title: 'The Employment Train',
    text: 'Middle school is over. The school and the employment office have found you a place at a small factory in the city, and a special train will take the whole class there together: group employment.',
    go: '🚂 Board the train', stay: '🏡 Stay and help at home' },
  { id: 'seoul', c: ['KR'], years: [1962, 1990], ages: [15, 30], where: inRural, to: ['seoul'], jobs: ['manufacturing', 'millWork', 'retail'], kind: 'seoul', remit: true, icon: '🏭', title: 'Up to Seoul',
    text: (y) => `The farm can't keep you. In Seoul the ${y >= 1967 ? 'Guro industrial complex and ' : ''}garment workshops of the Peace Market take girls and boys from the countryside.`,
    go: '🏭 Go up to Seoul', stay: '🌾 Stay' },
  // Approximation: the phrases spread around 2000 (the ABC's SeaChange, 1998); people had been doing it through the 1990s.
  { id: 'seachange', c: ['AU'], years: [1995, 2100], ages: [35, 65], where: inPlaces('sydney', 'melbourne', 'brisbane'), to: ['broome', 'esperance', 'geraldton', 'bundaberg', 'burnie'], tree: ['dubbo', 'mildura', 'waggawagga', 'bairnsdale', 'horsham'], kind: 'change', icon: '🌊', title: 'A Sea Change',
    text: 'The commute, the mortgage, the noise. Friends sold up and moved to the coast, or the country, and swear they will never come back.',
    go: '🌊 A sea change: the coast', stay: '🏙️ Stay in the city', extra: () => ({ id: 'tree', label: '🌳 A tree change: a country town' }) },
];

/** Arrival: the prejudice of the day, the first homesick winter. */
const ARRIVAL = {
  sez: 'A bunk in a factory dormitory, twelve to a room, overtime every night. The Cantonese call you a waidiren, an outsider.',
  floating: 'A bed in a dormitory and a temporary residence permit. The city people call you a mingong, a peasant worker.',
  limit: 'A bed in a workers\' hostel and a temporary propiska. Muscovites say "limita" the way they say a dirty word.',
  meridionale: 'At Porta Nuova the boards say "Non si affitta ai meridionali": no renting to southerners. You sleep six to a room in an attic in the old town, and they call you a terrone.',
  exodo: 'A shack on the edge of town that you built in one night, because the Guardia Civil cannot pull down a house with a roof on it by morning.',
  dublin: 'A bedsit in Rathmines, the gas meter eating shillings, and home on the bus at Christmas.',
  transferee: 'The lodging allowance runs out before the first full wage. The locals say the incomers work for less.',
  south: 'They do the accent at you at work. Sunday at the chapel or the Caledonian Society, with the others.',
  okie: 'California\'s answer was the "bum blockade" at the state line and "Okies go home" in the papers. You pick cotton and peas in the valley for whatever the growers pay.',
  hillbilly: 'They have a word for you in the north: hillbilly. "The ten commandments: thou shalt not rent to hillbillies." You drive home every weekend you can.',
  sunbelt: 'The bumper stickers say "Drive 70 and freeze a Yankee". The pay is lower and the house is half the price.',
  evacuee: 'The Astrodome, then a motel on FEMA vouchers, then an apartment with a city you don\'t know outside the window.',
  bombay: 'A room in a chawl shared with five men from your district, one tap on the landing, and the mill siren at six.',
  nordestino: 'In São Paulo every nordestino is a "baiano", whatever state you are from. A room at the back of a cortiço.',
  candango: 'A shack in the Cidade Livre, the free town at the edge of the works, and red dust in everything.',
  transmigrant: 'The forest, the clearing and the house as promised, though the soil is thinner than on Java and the local people never agreed to give up the land.',
  hostel: 'Sixteen men to a room in the hostel, a concrete bunk, and the family you see once a year at Christmas.',
  shudan: 'Ueno Station, the whole class with name tags, and the bosses waiting at the barrier. They call you kin no tamago: golden eggs.',
  seoul: 'A hillside shack in a daldongne, and twelve-hour shifts in a workshop with no window.',
  change: 'Cheaper houses, a slower town, and work that pays less if you can find it.',
};

/* ------------------------------------------------------------------ */
/* Moving                                                               */
/* ------------------------------------------------------------------ */

function findWork(ctx, list) {
  const { state } = ctx;
  if (state.career?.job || !list?.length) return;
  const open = new Set(professionsFor(state).map((p) => p.id));
  const pid = list.find((id) => open.has(id) && PROFESSIONS[id]);
  if (!pid) return;
  const p = PROFESSIONS[pid];
  try { hire(ctx, { professionId: pid, levelId: p.levels[0].id, employer: createEmployer(rngOf(state, 5), state, p, state.character.regionId) }); } catch { /* no opening after all */ }
}

/** Move within the country as one of the schemes (or home again). */
export function migrate(ctx, to, { kind = 'move', permit = null, remit = false, jobs = null, reason = '' } = {}) {
  const { state } = ctx;
  if (!reg(to) || to === state.character.regionId) return false;
  const job = state.career.job;
  if (job && !job.remote) ctx.emit('career:resign', { reason: `Moved to ${reg(to).name}` });
  if (state.housing?.properties?.some((p) => p.use === 'primary')) ctx.emit('housing:leavingPrimary', { decision: 'rent' });
  ensureInMig(state).next = { kind, permit, remit };
  const moved = changeRegion(ctx, to, reason, { voluntary: true });
  delete state.inMig.next;
  if (moved) findWork(ctx, jobs);
  return moved;
}

/** A move happened (through any module): record who is away from home, and why. */
function onMoved(ctx, { from, to, voluntary }) {
  const { state } = ctx;
  const m = ensureInMig(state);
  if (state.character.posting || !m.origin) return;
  const c = cc(state);
  if (countryOfRegion(to) !== c || countryOfRegion(m.origin) !== c) { m.away = null; return; }
  if (to === m.origin) {
    if (m.away) ctx.log(`You came home to ${reg(to).name}, ${yearNow(state) - m.away.since} years after you left.`, '🏡', 'milestone');
    m.away = null;
    return;
  }
  if (!voluntary && !m.next) return;
  const y = yearNow(state);
  const next = m.next ?? {};
  const floating = c === 'CN' && m.hukou === 'agricultural' && !rural(to) && m.cityHukou !== to;
  const kind = next.kind ?? (floating && y >= 1984 ? 'floating' : 'move');
  if (m.away && !m.next) { m.away.kind = kind === 'move' ? m.away.kind : kind; return; }
  m.away = { from: m.away?.from ?? from, since: m.away?.since ?? y, kind, permit: next.permit ?? null, remit: Boolean(next.remit || kind === 'floating'), told: false };
  // A university place or a work-unit transfer moved the registration with you.
  if (c === 'CN' && (state.education?.enrolled || !voluntary)) m.cityHukou = to;
  if (SOVIET.includes(c) && !REGIME_CITIES.includes(to)) m.propiska = to;
}

/* ------------------------------------------------------------------ */
/* The year                                                             */
/* ------------------------------------------------------------------ */

function offer(ctx, s, y) {
  const { state } = ctx;
  const m = ensureInMig(state);
  const options = [{ id: 'go', label: s.go }];
  const extra = s.extra?.(y);
  if (extra) options.push(extra);
  options.push({ id: 'stay', label: s.stay });
  m.lastOffer = y;
  once(state, s.id);
  ctx.prompt({ type: 'internalMigration.offer', icon: s.icon, title: s.title, text: typeof s.text === 'function' ? s.text(y) : s.text, options, data: { id: s.id } });
}

function schemeTick(ctx, y, age, rng) {
  const { state } = ctx;
  const m = ensureInMig(state);
  const c = cc(state);
  // Follow-ups to choices made elsewhere: the Okies, and China's factory girls and boys.
  // Approximation: the Okies mostly went to the Central Valley (Bakersfield, Fresno); the game has Los Angeles.
  if (c === 'US' && lived(state, 'dustBowl', 'west') && ['TX', 'OK', 'KS', 'CO', 'NM', 'NE'].includes(reg(state.character.regionId)?.state) && once(state, 'okie')) {
    return void migrate(ctx, 'losangeles', { kind: 'okie', remit: false, jobs: ['agriculture'], reason: 'Route 66 west, the mattress tied on the roof.' });
  }
  if (c === 'CN' && lived(state, 'cn.migrant', 'go') && state.character.regionId !== 'shenzhen' && once(state, 'cnFactory')) {
    return void migrate(ctx, rng.pick(['shenzhen', 'guangzhou']), { kind: m.hukou === 'agricultural' ? 'floating' : 'move', remit: true, jobs: ['manufacturing'], reason: 'Thirty hours on a hard seat south.' });
  }
  // Katrina: everyone in New Orleans is moving, like it or not.
  if (c === 'US' && y === 2005 && state.character.regionId === 'neworleans' && once(state, 'katrina')) {
    if (age < 18) return void migrate(ctx, 'houston', { kind: 'evacuee', reason: 'The levees failed. Your family got out on I-10 with what fit in the car.' });
    return void ctx.prompt({ type: 'internalMigration.katrina', icon: '🌀', title: 'Katrina', text: 'The levees have failed and eighty per cent of the city is under water. The buses are taking people to the Astrodome in Houston; some have family in Atlanta or Baton Rouge.', options: [
      { id: 'houston', label: '🚌 Go to Houston' }, { id: 'atlanta', label: '🚗 Go to family in Atlanta' }, { id: 'stay', label: '🏚️ Ride it out at home', hint: 'The Superdome, the rooftops', tone: 'danger' },
    ], data: {} });
  }
  if (m.lastOffer != null && y - m.lastOffer < 8) return;
  if (rng.chance(0.93)) return;
  const s = SCHEMES.find((x) => x.c.includes(c) && y >= x.years[0] && y <= x.years[1] && age >= x.ages[0] && age <= x.ages[1] && !m.seen[x.id] && x.where(state));
  if (s) offer(ctx, s, y);
}

function migrantTick(ctx, y, age, rng) {
  const { state } = ctx;
  const m = ensureInMig(state);
  const a = m.away;
  const c = cc(state);
  const here = state.character.regionId;
  // The year after a move: the welcome, and the first homesick winter.
  if (!a.told) {
    a.told = true;
    ctx.stat('happiness', -3);
    ctx.stat('stress', 3);
    const text = ARRIVAL[a.kind] ?? null;
    if (text) ctx.log(text, '🧳', 'warn');
    else if (rural(m.origin) && !rural(here)) ctx.log(`You miss ${reg(m.origin)?.name?.split(',')[0] ?? 'home'}: the quiet, the food, knowing everyone.`, '🧳', 'info');
  }
  // Prejudice of particular times and places.
  if (c === 'IN' && here === 'mumbai' && reg(m.origin)?.state !== 'IN-MH') {
    const south = ['IN-TN', 'IN-KA', 'IN-TG'].includes(reg(m.origin)?.state);
    if (south && y >= 1966 && y <= 1975 && once(state, 'sena')) { ctx.stat('stress', 4); ctx.log('The Shiv Sena, founded in 1966 for the "sons of the soil", says South Indians are taking Marathi jobs. Its men smash the Udupi restaurants.', '🔥', 'bad'); }
    if (reg(m.origin)?.state === 'IN-UP' && y >= 2008 && y <= 2009 && once(state, 'mns')) { ctx.stat('stress', 4); ctx.log('Raj Thackeray\'s MNS men are beating North Indian taxi drivers and railway exam candidates. "Go back to UP and Bihar."', '🔥', 'bad'); }
  }
  const years = y - a.since;
  // Money sent home.
  const salary = state.career?.job?.salary ?? 0;
  const family = parentsOf(state).some((p) => p.alive) || minorChildren(state).length;
  if (a.remit && salary > 0 && family && years <= 25) {
    const amount = Math.round(salary * (a.kind === 'hostel' ? 0.25 : 0.1));
    if (ctx.spend(amount, 'Money sent home')) {
      const first = !m.sent;
      m.sent = (m.sent ?? 0) + amount;
      if (first) ctx.log(`You send money home every month to ${reg(m.origin)?.name?.split(',')[0] ?? 'the family'}: ${c === 'CN' ? 'the new roof, a brother\'s school fees' : 'the doctor, the roof, a brother\'s schooling'}.`, '📮', 'info');
    }
  }
  // China: the floating population.
  if (c === 'CN' && (a.kind === 'floating' || a.kind === 'sez')) {
    if (m.cityHukou !== here) {
      if (y >= 1982 && y < 2003 && rng.chance(0.03) && once(state, 'custody')) {
        ctx.spend(ctx.today(300), 'Fine to get out of a custody and repatriation centre', { allowDebt: true });
        ctx.stat('stress', 10);
        ctx.log('A police check without your temporary residence permit on you. Three days in a custody and repatriation centre until your cousin brought the papers and the "fee".', '🚔', 'bad');
      }
      if (y >= 2014 && rng.chance(CN_TIER1.includes(here) ? 0.04 : 0.25)) {
        m.cityHukou = here;
        ctx.stat('happiness', 5);
        ctx.log(`Under the 2014 hukou reform you have a ${reg(here).name} hukou at last: a school place for the children, the city's health insurance and pension.${CN_TIER1.includes(here) ? ' It took years of points.' : ''}`, '🪪', 'good');
      }
    }
    if (y >= 1985 && rng.chance(0.22)) {
      ctx.stat('happiness', 2);
      ctx.log(y >= 2012 ? 'Chunyun: refreshing the 12306 site at midnight for a ticket, then thirty hours standing, to be home for the Spring Festival.' : 'Chunyun: two days queueing for a ticket and thirty hours standing in a carriage, to be home for the Spring Festival. Then back on the first train after the Lantern Festival.', '🧧', 'info');
    }
    const left = minorChildren(state);
    if (y >= 1990 && left.length && m.cityHukou !== here && once(state, 'leftBehind')) {
      for (const k of left) k.relationship = Math.max(0, (k.relationship ?? 60) - 15);
      ctx.stat('happiness', -6);
      ctx.log(`${left.map((k) => k.firstName).join(' and ')} stay${left.length === 1 ? 's' : ''} in the village with the grandparents: without a city hukou there is no school place here. One of the tens of millions of left-behind children; you see them at New Year.`, '🧒', 'bad');
    }
  }
  // Moscow on the limit: the permanent propiska.
  if (a.kind === 'limit' && m.limit && y >= m.limit.ends && !m.limit.done) {
    m.limit.done = true;
    m.propiska = 'moscow';
    ctx.stat('happiness', 6);
    ctx.log('Your years on the limit are done: a permanent Moscow propiska, and a room of your own.', '🪪', 'good');
  }
  // South Africa: influx control ends.
  if (c === 'ZA' && y >= 1986 && a.permit === 'contract' && once(state, 'influxEnds')) {
    a.permit = null;
    ctx.log('The Abolition of Influx Control Act (1986): the pass laws are gone. Your family may live with you in town now, if you can find a house.', '🪪', 'good');
  }
  // Going home.
  const can = a.kind !== 'change' && (a.kind !== 'move' || rural(m.origin)) && m.origin && m.origin !== here && reg(m.origin) && (m.asked ?? 0) < 2;
  const due = a.kind === 'evacuee' ? years >= 1 : years >= 5;
  if (can && due && !pending(state) && (m.lastAsked == null || y - m.lastAsked >= 8) && rng.chance(a.kind === 'evacuee' ? 0.6 : 0.08)) {
    m.lastAsked = y;
    m.asked = (m.asked ?? 0) + 1;
    const home = reg(m.origin).name.split(',')[0];
    ctx.prompt({ type: 'internalMigration.home', icon: '🏡', title: 'Going Home', text: a.kind === 'evacuee' ? `New Orleans is pumped dry and the Road Home program is paying to rebuild. Half your old street is still boarded up.` : `${years} years away. Your mother writes that ${home} isn't the same without you, and there is work of a kind now.`, options: [
      { id: 'go', label: `🏡 Go back to ${home}` }, { id: 'stay', label: '🏙️ This is home now' },
    ], data: { regionId: m.origin } });
  }
}

export const InternalMigrationModule = {
  id: 'internalMigration',
  order: 47.9,

  setup(engine) {
    engine.bus.on('region:changed', (e) => onMoved(e.ctx, e));
  },

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.legal?.incarceration || state.character.posting) return;
    const m = ensureInMig(state);
    const age = state.character.age;
    const y = yearNow(state);
    const c = cc(state);
    // Where you grew up is home.
    if (age <= 15 || !m.origin || countryOfRegion(m.origin) !== c) {
      m.origin = state.character.regionId;
      m.away = null;
      // Approximation: rural places and small towns had agricultural hukou; many small-town households in fact held non-agricultural ones.
      if (c === 'CN') m.hukou = rural(m.origin) ? 'agricultural' : 'non-agricultural';
      if (SOVIET.includes(c)) m.propiska = m.origin;
      if (c === 'ZA') m.section10 = [m.origin];
    }
    // The Soviet passport for collective farmers (statute of 28 August 1974; approximation: issued at once, the real rollout ran 1976-81).
    if (SOVIET.includes(c) && y >= 1975 && !m.passport) m.passport = y;
    // Ten years in one town earns Section 10 rights there (approximation: the law asked ten years with one employer, or fifteen lawful residence).
    if (c === 'ZA' && m.away && y - m.away.since >= 10) {
      m.section10 ??= [];
      if (!m.section10.includes(state.character.regionId)) m.section10.push(state.character.regionId);
    }
    // Britain's distressed areas: the Jarrow March (5-31 October 1936).
    if (c === 'GB' && y === 1936 && ['hexham', 'glasgow', 'cardiff', 'brecon'].includes(state.character.regionId) && age >= 14 && once(state, 'jarrow')) {
      ctx.log('Two hundred men from Jarrow, where Palmer\'s yard closed in 1934 and seven in ten are out of work, have marched to London with a petition for work. Baldwin would not see them; the dole was docked for the days they were away.', '🥾', 'info');
    }
    if (pending(state)) return;
    const rng = rngOf(state);
    if (m.away) migrantTick(ctx, y, age, rng);
    if (!pending(state) && age >= 6) schemeTick(ctx, y, age, rng);
  },

  resolvers: {
    offer(ctx, data, optionId) {
      const { state } = ctx;
      const s = SCHEMES.find((x) => x.id === data.id);
      if (!s) return;
      const m = ensureInMig(state);
      if (optionId === 'stay') return ctx.log('You stayed.', '🏠', 'muted');
      const y = yearNow(state);
      const rng = rngOf(state, 7);
      if (optionId === 'england') {
        ensureMigration(state).toCity = rng.pick(['london', 'birmingham']);
        return void arrive(ctx, 'GB', { visa: 'freeMovement', reason: 'The mailboat to Holyhead and the train to Euston, a suitcase and a Sacred Heart in it.' });
      }
      if (s.stint) {
        // The BAM: a stint in the taiga. Approximation: no BAM town in the game; your home propiska is held for you, as the law reserved it.
        m.passport ??= y;
        ctx.earn(ctx.today(45000), 'Pay on the BAM, with the northern coefficient', { wage: true });
        ctx.stat('health', -4);
        ctx.stat('happiness', 4);
        return ctx.log(y >= 1984 ? 'Three winters on the BAM, and in the autumn of 1984 the golden link was laid at Kuanda. You came home with a medal "For the Construction of the Baikal-Amur Mainline" and a savings book.' : 'Three winters on the BAM: tents, then wagon-houses, the mosquitoes in summer. You came home with frostbitten fingers and a savings book that would buy a car, if there were cars.', '🛤️', 'milestone');
      }
      const list = optionId === 'tree' ? s.tree : s.to;
      const to = typeof list === 'function' ? list(state) : rng.pick(list);
      const floating = cc(state) === 'CN' && m.hukou === 'agricultural' && !rural(to);
      if (s.kind === 'limit') { m.limit = { since: y, ends: y + 10 }; m.passport ??= y; }
      // Approximation: Moscow's limit hiring ran roughly 8-10 years to a permanent propiska.
      const moved = migrate(ctx, to, { kind: floating && s.kind !== 'sez' ? 'floating' : s.kind, permit: s.permit ?? (s.kind === 'limit' ? 'limit' : floating ? 'temporary' : null), remit: s.remit, jobs: s.jobs, reason: '' });
      if (!moved) return;
      if (s.farm) {
        state.farm ??= ensureFarm({ acres: 0, valuePerAcre: 0, regionId: null, mode: 'operate', insured: false, coverage: 0, loan: null, prices: {}, lastYear: null });
        state.farm.acres = (state.farm.acres ?? 0) + s.farm;
        state.farm.valuePerAcre ||= 400;
        state.farm.regionId = to;
      }
      if (s.kind === 'candango') ctx.stat('fitness', 3);
    },
    katrina(ctx, _data, optionId) {
      if (optionId === 'stay') {
        ctx.stat('health', -10);
        ctx.stat('stress', 15);
        ctx.log('Four days on a roof in the heat, then a boat, then the Superdome. When the buses came at last, they went to Houston.', '🌀', 'bad');
        return void migrate(ctx, 'houston', { kind: 'evacuee' });
      }
      migrate(ctx, optionId, { kind: 'evacuee', reason: 'You got out of New Orleans with what fit in the car.' });
    },
    home(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed. Home is where the children go to school.', '🏙️', 'info');
      migrate(ctx, data.regionId, { kind: 'home', reason: 'You went home.' });
    },
  },
};

/** For the card: the move, the papers, the money sent home. */
export function internalMigrationSummary(state) {
  const m = state.inMig;
  if (!m?.origin) return null;
  const y = yearNow(state);
  const papers = papersLine(state, y);
  const away = m.away && m.origin !== state.character.regionId ? m.away : null;
  if (!away && !papers) return null;
  return {
    home: reg(m.origin)?.name ?? null,
    years: away ? y - away.since : 0,
    away: Boolean(away),
    papers,
    sent: m.sent ?? 0,
  };
}
