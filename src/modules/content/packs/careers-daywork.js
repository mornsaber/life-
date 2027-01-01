/**
 * Occupations of the day that the job board had left out, where the board was thinnest (the
 * nineteenth century everywhere, Africa, Asia, Latin America and the Soviet decades): the carter,
 * the cooper and wheelwright, the ice trade, the chimney sweep, the bus and tram conductor, the
 * washerwoman and the dhobi, the muleteer, the caravan porter of East Africa, the griot, the
 * zemstvo, and the Soviet artel and everyday-services combine.
 *
 * Fields as in careers-crafts.js: `countries` limits where a trade is found, `untilByCountry`
 * keeps it open where it outlived the year it vanished elsewhere (world/Eras.js).
 */
import { EAST_AFRICA, LATAM, SOUTH_ASIA, SOVIET, WEST_AFRICA } from '../../career/jobdays/where.js';

const OLD = { sector: 'private', sizes: { small: 4, medium: 2, large: 1, enterprise: 0 }, minAge: 14, union: null, entry: {} };
const SUP = (reports, extra = {}) => ({ abilities: ['supervise'], reports, ...extra });
const MGMT = (reports, extra = {}) => ({ track: 'mgmt', abilities: ['supervise', 'budget', 'delegate'], reports, ...extra });
const CHILD = { maxAge: 17 };
const ADULT = { entry: true, adultEntry: true };
/** Work only men were taken on for, in its day (the forge, the cask, the long road with a string of mules). */
const menOnly = (what) => ({ eligible: (state) => (state.character.gender === 'female' ? { ok: false, reason: `${what} took on men only` } : { ok: true }) });
/** Where the carter's cart, the bullock cart or the donkey cart went on carrying long after the lorry came. */
const CARTS_ON = Object.fromEntries([...SOUTH_ASIA, ...EAST_AFRICA, ...WEST_AFRICA, 'ET', 'EG', 'MA', 'CN', 'VN', 'MM', 'ID', 'PE', 'BO', 'GT', 'HT'].map((c) => [c, 9999]));
/** Where buses still carry a conductor (India's, Pakistan's and Bangladesh's buses; the matatu's tout, the danfo's conductor, the trotro's mate). */
const CONDUCTORS_ON = Object.fromEntries([...SOUTH_ASIA, 'KE', 'UG', 'TZ', 'NG', 'GH', 'SN', 'PH', 'ID', 'MM', 'EG', 'PE', 'BO', 'GT', 'HK'].map((c) => [c, 9999]));
/** The Mande world of the jeli: Mali, Senegal, the Gambia, Guinea, Burkina Faso, Mauritania, Niger, Côte d'Ivoire. */
const MANDE = ['ML', 'SN', 'GM', 'GN', 'BF', 'MR', 'NE', 'CI', 'GW'];
const EUROPE = ['GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'CH', 'AT', 'IT', 'ES', 'PT', 'DK', 'SE', 'NO', 'FI', 'IS', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'GR', 'HR', 'SI', 'RS', 'LT', 'LV', 'EE'];
/** Casks and wheels: Europe, the Americas, the settler colonies and the Russian empire. */
const CASK_LANDS = [...EUROPE, ...SOVIET, ...LATAM, 'US', 'CA', 'AU', 'NZ', 'ZA'];
/** Chimneys that needed a sweep: the cold and temperate lands that burned coal and wood indoors. */
const SWEEP_LANDS = [...EUROPE, ...SOVIET, 'US', 'CA', 'AU', 'NZ', 'JP', 'KR', 'AR', 'CL', 'UY'];
const each = (ccs, y) => Object.fromEntries(ccs.map((c) => [c, y]));
/**
 * Approximation: the year horse-drawn carting or a bus with a conductor became common work in a place,
 * where it came well after Europe. Tsetse kept draught animals out of much of East and coastal West
 * Africa until the railways and the roads; trams and buses reached the colonial capitals late.
 */
const CART_FROM = { ...each(EAST_AFRICA, 1905), ...each(['GH', 'NG', 'CI', 'SL', 'LR', 'TG', 'BJ', 'CM', 'GN'], 1920) };
const BUS_FROM = { ...each([...EAST_AFRICA, ...WEST_AFRICA, 'ET', 'AO', 'MZ', 'CD', 'MG'], 1920), ZA: 1880, EG: 1896, MA: 1915, ...each(SOUTH_ASIA, 1875), ...each(LATAM, 1865), RU: 1865, UA: 1880, JP: 1882, CN: 1905, KR: 1900, ...each(['ID', 'PH', 'VN', 'TH', 'MY', 'SG', 'MM'], 1885), TR: 1870, IR: 1920 };

const careers = {
  carting: {
    ...OLD, id: 'carting', keepNames: true, name: 'Carting & Haulage (Horse and Cart)', icon: '🐴', payMultiplier: 0.55, untilYear: 1955, minAge: 13,
    untilByCountry: CARTS_ON, countryFrom: CART_FROM,
    employers: ['a carting contractor', 'the railway goods yard', 'a brewery\'s drays', 'a coal merchant', 'the town carrier', 'your own cart and horse'],
    ladder: [
      ['vanBoy', 'Van Boy / Carter\'s Lad', 1, { years: 2, ...CHILD }],
      ['carter', 'Carter', 1, { years: 3, ...ADULT }],
      ['drayman', 'Drayman (the heavy horses)', 2, { years: 3 }],
      ['carrier', 'Carrier with a Cart of Your Own', 3, { years: 4 }],
      ['foreman', 'Stable Foreman', 3, SUP(15, { years: 3 })],
      ['contractor', 'Cartage Contractor', 5, MGMT(60, { founder: true })],
    ],
    hooks: menOnly('Carting'),
  },
  cooperage: {
    ...OLD, id: 'cooperage', name: 'Cooperage & Wheelwrighting', icon: '🛢️', payMultiplier: 0.7, untilYear: 1965,
    countries: CASK_LANDS,
    untilByCountry: { GB: 1980, IE: 1980, FR: 9999, ES: 9999, PT: 9999, IT: 9999, US: 1975 },
    employers: ['the brewery cooperage', 'the distillery cooperage', 'a wheelwright\'s shop', 'a cooper\'s yard by the docks', 'the wagon works'],
    union: { chance: 0.4, name: 'the coopers\' society', strike: true },
    ladder: [
      ['apprentice', 'Apprentice Cooper / Wheelwright', 1, { years: 4 }],
      ['journeyman', 'Journeyman Cooper / Wheelwright', 2, { years: 3 }],
      ['tight', 'Tight Cooper (casks for beer and spirits)', 3, { years: 3 }],
      ['master', 'Master Cooper / Master Wheelwright', 4, SUP(8, { years: 4 })],
      ['head', 'Head Cooper of the Works', 5, SUP(30, { years: 4 })],
      ['owner', 'Owner of a Cooperage', 6, MGMT(80, { founder: true })],
    ],
    hooks: menOnly('The cooper\'s and the wheelwright\'s trade'),
  },
  iceTrade: {
    ...OLD, id: 'iceTrade', name: 'The Ice Trade (Cutting & Delivery)', icon: '🧊', payMultiplier: 0.6, fromYear: 1820, untilYear: 1940, cyclical: 1.3,
    // Natural ice: cut on the lakes of New England, the Hudson, the Great Lakes and Norway, and shipped as far as Calcutta.
    countries: ['US', 'CA', 'NO', 'SE', 'FI', 'GB'],
    employers: ['the Knickerbocker Ice Company', 'a lake ice company', 'the ice house by the pond', 'the ice wagon round'],
    ladder: [
      ['cutter', 'Ice Cutter (Winter Hand)', 1, { years: 2 }],
      ['iceman', 'Iceman (the Delivery Round)', 1, { years: 2 }],
      ['plough', 'Ice Plough Driver', 2, { years: 2 }],
      ['houseman', 'Ice-House Foreman', 3, SUP(25, { years: 3 })],
      ['manager', 'Ice Company Manager', 5, MGMT(150)],
    ],
    hooks: menOnly('The ice fields'),
  },
  chimneySweep: {
    ...OLD, id: 'chimneySweep', keepNames: true, name: 'Chimney Sweeping', icon: '🧹', payMultiplier: 0.5, untilYear: 1970, minAge: 14,
    // Climbing boys were banned in Britain in 1875 and elsewhere soon after: the grown sweep's brushes took over (the job starts at 14 here).
    countries: SWEEP_LANDS,
    untilByCountry: { DE: 9999, AT: 9999, CH: 9999, CZ: 9999, PL: 9999, HU: 9999 },
    employers: ['a master sweep', 'the district sweep (Bezirksschornsteinfeger)', 'your own brushes and a handcart'],
    ladder: [
      ['boy', 'Sweep\'s Boy', 1, { years: 3 }],
      ['journeyman', 'Journeyman Sweep', 2, { years: 3 }],
      ['master', 'Master Sweep', 3, SUP(4, { years: 4 })],
      ['district', 'District Sweep (Licensed)', 4, SUP(8)],
    ],
    hooks: menOnly('Sweeping'),
  },
  busConductor: {
    ...OLD, id: 'busConductor', name: 'Bus & Tram Conductor', icon: '🎫', payMultiplier: 0.65, fromYear: 1830, untilYear: 1990, minAge: 16,
    // London's horse omnibuses had conductors from 1829; the last Routemasters with conductors ran until 2005.
    untilByCountry: { GB: 2005, ...CONDUCTORS_ON }, countryFrom: BUS_FROM,
    employers: ['the General Omnibus Company', 'the city tramways', 'the corporation buses', 'the state transport corporation', 'a private bus owner', 'a matatu / danfo owner'],
    union: { chance: 0.6, name: 'the transport workers\' union', strike: true },
    ladder: [
      ['conductor', 'Conductor', 1, { years: 3 }],
      ['senior', 'Senior Conductor', 2, { years: 3 }],
      ['inspector', 'Ticket Inspector', 3, { years: 3 }],
      ['regulator', 'Depot Regulator', 4, SUP(40, { years: 3 })],
      ['superintendent', 'Traffic Superintendent', 5, MGMT(300)],
    ],
  },
  laundry: {
    ...OLD, id: 'laundry', keepNames: true, name: 'Laundry & Washing (Washerwoman, Dhobi)', icon: '🧺', payMultiplier: 0.45, minAge: 12, informal: true,
    employers: { IN: ['the dhobi ghat', 'a family of dhobis', 'the regimental dhobi'], PK: ['the dhobi ghat', 'a family of dhobis'], BD: ['the washermen\'s ghat'], '*': ['the wash house', 'a steam laundry', 'taking in washing at home', 'the Chinese laundry on the corner', 'the hotel laundry'] },
    ladder: [
      ['girl', 'Laundry Girl / Dhobi\'s Child', 1, { years: 2, ...CHILD }],
      ['washer', 'Washerwoman / Dhobi', 1, { years: 3, ...ADULT }],
      ['ironer', 'Ironer / Presser', 2, { years: 3 }],
      ['forewoman', 'Laundry Forewoman / Head Dhobi', 3, SUP(12, { years: 3 })],
      ['owner', 'Laundry Owner', 5, MGMT(40, { founder: true })],
    ],
  },
  muleteer: {
    ...OLD, id: 'muleteer', keepNames: true, name: 'Muleteers & Drovers (Arrieros, Tropeiros)', icon: '🫏', payMultiplier: 0.45, untilYear: 1950, minAge: 13,
    countries: [...LATAM, 'ES', 'PT'],
    untilByCountry: { PE: 9999, BO: 9999, EC: 9999, GT: 9999, MX: 1970, CO: 1970 },
    employers: ['a mule train on the mountain road', 'a tropa crossing the sertão', 'the silver mine\'s mule train', 'a hacienda\'s mules'],
    ladder: [
      ['boy', 'Muleteer\'s Boy', 1, { years: 2, ...CHILD }],
      ['arriero', 'Muleteer (Arriero / Tropeiro)', 1, { years: 3, ...ADULT }],
      ['madrinero', 'Lead-Mule Driver', 2, { years: 3 }],
      ['caporal', 'Head of the Train (Caporal)', 3, SUP(12, { years: 4 })],
      ['owner', 'Owner of a Mule Train', 5, MGMT(40, { founder: true })],
    ],
    hooks: menOnly('The mule trains'),
  },
  caravanPorter: {
    ...OLD, id: 'caravanPorter', keepNames: true, name: 'Caravan Porterage (the Safari Road)', icon: '🎒', payMultiplier: 0.35, untilYear: 1925, minAge: 14,
    // The long-distance caravans between the coast and the lakes: Nyamwezi porters, a load of about 60 lb each.
    countries: ['TZ', 'KE', 'UG', 'RW', 'BI', 'CD', 'MW', 'ZM'],
    employers: ['a Swahili merchant\'s caravan', 'a Nyamwezi caravan', 'a mission caravan', 'a government safari'],
    ladder: [
      ['porter', 'Porter (Pagazi)', 1, { years: 2 }],
      ['askari', 'Caravan Guard (Askari)', 2, { years: 3 }],
      ['headman', 'Headman (Nyampara)', 3, SUP(50, { years: 4 })],
      ['leader', 'Caravan Leader', 5, MGMT(300)],
    ],
    hooks: menOnly('The caravans'),
  },
  griot: {
    ...OLD, id: 'griot', keepNames: true, name: 'Griots & Praise Singers (Jeliya)', icon: '🪕', payMultiplier: 0.5, minAge: 12, informal: true, cyclical: 1.2,
    // Approximation: the jeli were (and are) a hereditary caste; here anyone may take up the art by apprenticeship to a griot family.
    countries: MANDE,
    employers: ['a griot family of your town', 'a noble family\'s house', 'the weddings and naming ceremonies', 'the national radio', 'the national ensemble'],
    ladder: [
      ['pupil', 'Pupil of a Griot Family', 1, { years: 4 }],
      ['jeli', 'Jeli (Griot / Jelimuso)', 2, { years: 4 }],
      ['kora', 'Master of the Kora / Balafon', 3, { years: 4 }],
      ['keeper', 'Keeper of the Histories', 4, { years: 5 }],
      ['belen', 'Head Griot (Belen-tigi)', 5, SUP(12)],
    ],
  },
  zemstvo: {
    ...OLD, id: 'zemstvo', name: 'The Zemstvo (Rural Self-Government)', icon: '🏫', sector: 'state', payMultiplier: 0.75, fromYear: 1864, untilYear: 1918, minAge: 18,
    // Approximation: zemstvos came to the Left-Bank Ukrainian provinces in 1864–65 and to the Right Bank only in 1911; the game opens them across Ukraine.
    countries: ['RU', 'UA'],
    sizes: { small: 3, medium: 3, large: 1 },
    employers: ['the district zemstvo board', 'the provincial zemstvo board', 'a zemstvo school', 'the zemstvo hospital'],
    ladder: [
      ['clerk', 'Zemstvo Clerk', 1, { years: 2 }],
      ['feldsher', 'Zemstvo Teacher / Feldsher', 2, { years: 3 }],
      ['agronomist', 'Zemstvo Statistician / Agronomist', 3, { years: 3 }],
      ['doctor', 'Zemstvo Doctor / Engineer', 4, { years: 4 }],
      ['member', 'Member of the District Board', 5, SUP(30)],
      ['chairman', 'Chairman of the Provincial Board', 7, MGMT(300)],
    ],
  },
  sovietArtel: {
    ...OLD, id: 'sovietArtel', name: 'Artels & Producers\' Co-operatives', icon: '🪡', payMultiplier: 0.6, fromYear: 1921, untilYear: 1961,
    // The promkooperatsiya: tailors', cobblers', toy-makers' and carpenters' artels, nationalised in 1956–60.
    countries: SOVIET,
    employers: ['the "Red October" tailoring artel', 'a shoe-repair artel', 'the invalids\' co-operative', 'a furniture artel', 'a toy-makers\' artel'],
    ladder: [
      ['apprentice', 'Apprentice (Uchenik)', 1, { years: 2 }],
      ['member', 'Artel Member', 2, { years: 3 }],
      ['master', 'Master Craftsman', 3, { years: 3 }],
      ['brigadier', 'Brigade Leader', 3, SUP(12, { years: 3 })],
      ['chairman', 'Chairman of the Artel', 5, MGMT(120)],
    ],
  },
  bytService: {
    ...OLD, id: 'bytService', name: 'Everyday Services (Atelier & Repairs)', icon: '🧵', payMultiplier: 0.6, fromYear: 1960, untilYear: 1992,
    // The Soviet "everyday services" combines and their Doma byta: tailoring ateliers, shoe and watch repair, photo studios, dry cleaning.
    countries: SOVIET,
    employers: ['the district Dom byta', 'a tailoring atelier', 'the watch-repair kiosk', 'the dry-cleaning combine', 'the photo studio of the everyday-services combine'],
    ladder: [
      ['pupil', 'Trainee', 1, { years: 2 }],
      ['worker', 'Repair Worker / Seamstress', 2, { years: 3 }],
      ['master', 'Master (Cutter / Watchmaker)', 3, { years: 3 }],
      ['head', 'Head of the Atelier', 4, SUP(20, { years: 3 })],
      ['director', 'Director of the Combine', 6, MGMT(300)],
    ],
  },
};

export default { id: 'careers-daywork', version: 1, careers };
