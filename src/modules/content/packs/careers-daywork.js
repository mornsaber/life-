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
/** Soviet from the annexations (1940) and the return of the Red Army (1944): the Baltic states and Moldova. */
const LATE_SOVIET = { LT: 1944, LV: 1944, EE: 1944, MD: 1944 };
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
      ['char', 'Charwoman (Daily Cleaner)', 1, { years: 2 }],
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
      ['member', 'Member of the District Board', 5, SUP(30, { minSize: 'small' })],
      ['chairman', 'Chairman of the Provincial Board', 7, MGMT(300, { minSize: 'large' })],
    ],
  },
  sovietArtel: {
    ...OLD, id: 'sovietArtel', name: 'Artels & Producers\' Co-operatives', icon: '🪡', payMultiplier: 0.6, fromYear: 1921, untilYear: 1961,
    // The promkooperatsiya: tailors', cobblers', toy-makers' and carpenters' artels, nationalised in 1956–60.
    countries: SOVIET, countryFrom: LATE_SOVIET,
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
    countries: SOVIET, countryFrom: LATE_SOVIET,
    employers: ['the district Dom byta', 'a tailoring atelier', 'the watch-repair kiosk', 'the dry-cleaning combine', 'the photo studio of the everyday-services combine'],
    ladder: [
      ['pupil', 'Trainee', 1, { years: 2 }],
      ['worker', 'Repair Worker / Seamstress', 2, { years: 3 }],
      ['master', 'Master (Cutter / Watchmaker)', 3, { years: 3 }],
      ['head', 'Head of the Atelier', 4, SUP(20, { years: 3 })],
      ['director', 'Director of the Combine', 6, MGMT(300)],
    ],
  },

  /* ---- Women's work before 1950: what the board was missing ---- */
  schoolmistress: {
    ...OLD, id: 'schoolmistress', name: 'Schoolmistress (Pupil-Teacher to Head)', icon: '📚', payMultiplier: 0.6, untilYear: 1950, minAge: 13,
    // Before teacher training needed a degree: the pupil-teacher (Britain, 1846–1907), the normal-school certificate, the village and dame school.
    untilByCountry: { IN: 1965, PK: 1965, BD: 1965, NG: 1965, GH: 1965, KE: 1965, ET: 1970 },
    sizes: { small: 4, medium: 2 },
    employers: ['the village school', 'the board school', 'a dame school', 'the parish school', 'the district school', 'a girls\' school'],
    ladder: [
      ['pupil', 'Pupil-Teacher / Monitress', 1, { years: 3, ...CHILD }],
      ['assistant', 'Assistant Mistress (Uncertificated)', 1, { years: 2, ...ADULT }],
      ['certificated', 'Certificated Teacher', 2, { years: 4 }],
      ['senior', 'Senior Mistress', 3, { years: 4 }],
      ['head', 'Headmistress / Headmaster', 4, SUP(12)],
      ['inspector', 'Schools Inspector', 5, MGMT(80)],
    ],
  },
  boardingHouse: {
    ...OLD, id: 'boardingHouse', keepNames: true, name: 'Boarding House & Lodgings', icon: '🛏️', payMultiplier: 0.5, untilYear: 1970, minAge: 18, informal: true,
    // No private lodging houses once the Soviet state took over the housing (1918 on).
    untilByCountry: Object.fromEntries(SOVIET.map((c) => [c, LATE_SOVIET[c] ? 1941 : 1918])),
    employers: ['a boarding house near the station', 'a theatrical lodging house', 'a seamen\'s lodging house', 'taking in lodgers at home', 'a boarding house by the mill'],
    ladder: [
      ['maid', 'Maid of All Work in a Boarding House', 1, { years: 2 }],
      ['cook', 'Boarding-House Cook', 2, { years: 3 }],
      ['keeper', 'Boarding-House Keeper (Landlady)', 3, { years: 4 }],
      ['owner', 'Owner of Two Houses', 4, MGMT(8, { founder: true })],
    ],
  },
  fishTrade: {
    ...OLD, id: 'fishTrade', keepNames: true, name: 'Fish Gutting & the Fish Trade (Fishwives, Herring Girls)', icon: '🐟', payMultiplier: 0.5, untilYear: 1970, minAge: 14, cyclical: 1.3,
    countries: ['GB', 'IE', 'NL', 'BE', 'FR', 'NO', 'DK', 'SE', 'IS', 'PT', 'ES', 'JP', 'CA', 'US'],
    employers: ['the herring curers on the quay', 'a gutting crew following the fleet', 'the fish market', 'a fishwife\'s creel round', 'the canning works'],
    ladder: [
      ['gutter', 'Gutter (Herring Girl)', 1, { years: 2 }],
      ['packer', 'Packer', 1, { years: 2 }],
      ['fishwife', 'Fishwife with Her Own Round', 2, { years: 3 }],
      ['curer', 'Forewoman of a Crew', 3, SUP(12, { years: 3 })],
      ['merchant', 'Fish Merchant / Curer', 5, MGMT(40, { founder: true })],
    ],
  },
  munitionsGreatWar: {
    ...OLD, id: 'munitionsGreatWar', name: 'Munitions Work (the Great War)', icon: '💣', payMultiplier: 0.85, fromYear: 1914, untilYear: 1919, minAge: 16, hazard: 0.3,
    // Approximation: the belligerents' war factories; the US only from 1917.
    countries: ['GB', 'FR', 'DE', 'IT', 'RU', 'UA', 'AT', 'HU', 'CA', 'AU', 'NZ', 'US', 'BE'], countryFrom: { US: 1917, IT: 1915 },
    sizes: { large: 3, enterprise: 3 },
    employers: ['the National Shell Filling Factory', 'the Royal Arsenal', 'a converted engineering works', 'the cordite factory'],
    union: { chance: 0.5, name: 'the munition workers\' union', strike: false },
    ladder: [
      ['hand', 'Munitions Hand (Shell Filler)', 1, { years: 1 }],
      ['operator', 'Machine Operator (Shell Turning)', 2, { years: 1 }],
      ['charge', 'Chargehand', 3, SUP(20, { years: 1 })],
      ['supervisor', 'Welfare Supervisor / Forewoman', 4, SUP(100)],
    ],
  },
  munitionsWar: {
    ...OLD, id: 'munitionsWar', name: 'War Work (the Second World War)', icon: '🏭', payMultiplier: 0.9, fromYear: 1939, untilYear: 1946, minAge: 16, hazard: 0.2,
    countries: ['GB', 'US', 'CA', 'AU', 'NZ', 'DE', 'RU', 'UA', 'JP', 'IT', 'IN', 'ZA'], countryFrom: { US: 1941, RU: 1941, UA: 1941, JP: 1937, IT: 1940 },
    sizes: { large: 3, enterprise: 3 },
    employers: ['the Royal Ordnance Factory', 'the aircraft plant', 'the shipyard', 'the tank works', 'a shadow factory'],
    union: { chance: 0.6, name: 'the war workers\' union', strike: false },
    ladder: [
      ['trainee', 'War Worker (Trainee)', 1, { years: 1 }],
      ['riveter', 'Riveter / Welder / Assembler', 2, { years: 1 }],
      ['setter', 'Setter (Machine Tooling)', 3, { years: 1 }],
      ['lead', 'Lead Hand', 3, SUP(25, { years: 1 })],
      ['supervisor', 'Shop Supervisor', 4, SUP(120)],
    ],
  },
  landArmy: {
    ...OLD, id: 'landArmy', name: 'The Women\'s Land Army', icon: '🚜', payMultiplier: 0.5, fromYear: 1917, untilYear: 1951, minAge: 17,
    // Britain's 1917–19 and 1939–50, America's Woman's Land Army (1918–19, 1943–47), Australia's (1942–45).
    countries: ['GB', 'US', 'AU'],
    employers: ['a farm in the county', 'the War Agricultural Committee\'s gang', 'a market garden', 'the Timber Corps (the forest)'],
    ladder: [
      ['girl', 'Land Girl', 1, { years: 1 }],
      ['forewoman', 'Forewoman', 2, SUP(12, { years: 2 })],
      ['organiser', 'County Organiser', 3, MGMT(80)],
    ],
    hooks: {
      eligible(state) {
        if (state.character.gender !== 'female') return { ok: false, reason: 'The Land Army took women only' };
        const y = (state.character.birthYear ?? 0) + state.character.age;
        const cc = state.character.countryId ?? 'US';
        const raised = { GB: [[1917, 1920], [1939, 1951]], US: [[1918, 1920], [1943, 1948]], AU: [[1942, 1946]] }[cc] ?? [];
        return raised.some(([a, b]) => y >= a && y < b) ? { ok: true } : { ok: false, reason: 'The Land Army is raised only in wartime' };
      },
    },
  },

  /* ---- The Soviet decades: the assigned jobs of the planned economy ---- */
  mtsTractor: {
    ...OLD, id: 'mtsTractor', name: 'Machine-Tractor Station (MTS)', icon: '🚜', payMultiplier: 0.6, fromYear: 1929, untilYear: 1959, minAge: 16,
    // The state's tractor pools that ploughed for the collective farms, abolished in 1958 when the kolkhozes bought the machines.
    countries: SOVIET, countryFrom: LATE_SOVIET, sizes: { medium: 3, large: 2 },
    employers: ['the district Machine-Tractor Station', 'the MTS of the collective farms of the raion'],
    ladder: [
      ['trainee', 'Trainee Tractor Driver (Traktorist)', 1, { years: 1 }],
      ['driver', 'Tractor Driver', 2, { years: 2 }],
      ['combine', 'Combine Operator', 2, { years: 2 }],
      ['mechanic', 'MTS Mechanic', 3, { years: 3 }],
      ['brigadier', 'Tractor Brigade Leader', 3, SUP(15, { years: 3 })],
      ['director', 'MTS Director', 5, MGMT(150)],
    ],
  },
  feldsher: {
    ...OLD, id: 'feldsher', name: 'Feldsher & Polyclinic Staff', icon: '🩺', sector: 'state', payMultiplier: 0.65, fromYear: 1918, minAge: 18,
    // The feldsher: the mid-level medic of the village medical post and the ambulance, trained at a medical uchilishche, not a university.
    countries: SOVIET, countryFrom: LATE_SOVIET, sizes: { small: 3, medium: 3, large: 1 },
    employers: ['the village feldsher-midwife post', 'the district polyclinic', 'the ambulance station', 'the factory health post'],
    ladder: [
      ['orderly', 'Orderly (Sanitarka)', 1, { years: 1 }],
      ['nurse', 'Nurse (Medsestra)', 2, { years: 2 }],
      ['feldsher', 'Feldsher', 3, { years: 3 }],
      ['senior', 'Senior Feldsher of the Ambulance Station', 4, SUP(20, { years: 3, minSize: 'medium' })],
      ['head', 'Head of the Village Medical Post', 4, SUP(6)],
    ],
  },
  partyApparatus: {
    ...OLD, id: 'partyApparatus', name: 'Komsomol & Party Apparatus', icon: '☭', sector: 'state', payMultiplier: 0.9, fromYear: 1920, untilYear: 1992, minAge: 18,
    // Approximation: the paid apparatus of the Komsomol and the Communist Party, from the primary organisation up to the regional committee (obkom).
    countries: SOVIET, countryFrom: LATE_SOVIET, sizes: { small: 2, medium: 3, large: 2 },
    employers: ['the factory Komsomol committee', 'the district Party committee (raikom)', 'the city Party committee (gorkom)', 'the regional Party committee (obkom)'],
    ladder: [
      ['organiser', 'Komsomol Organiser', 1, { years: 2 }],
      ['secretary', 'Komsomol Secretary of the Enterprise', 2, { years: 2 }],
      ['instructor', 'Instructor of the Raikom', 3, { years: 3 }],
      ['head', 'Head of a Raikom Department', 4, SUP(10, { years: 3 })],
      ['raikom', 'First Secretary of the Raikom', 6, MGMT(60, { years: 4 })],
      ['obkom', 'Secretary of the Obkom', 8, MGMT(300, { minSize: 'large' })],
    ],
  },
};

export default { id: 'careers-daywork', version: 2, careers };
