/**
 * The work most people did in most centuries, and that the job board had left out: the crafts
 * (needle, last, oven, block, loom, wheel), the market and the street, carrying people and loads,
 * the herds, the birth and the healer, the pen, the brush and the camera, and the oldest trade.
 * And the ladders people built inside the institutions a colour line left them: the Pullman car,
 * the Negro Leagues, the mission school.
 *
 * `countries` limits where a trade is found; `untilByCountry` keeps it open where it outlived the
 * year it vanished elsewhere (world/Eras.js). `forGroups`: open only to those groups (world/Standing.js).
 */
const OLD = { sector: 'private', sizes: { small: 4, medium: 2, large: 1, enterprise: 0 }, minAge: 13, union: null, entry: {} };
const SUP = (reports, extra = {}) => ({ abilities: ['supervise'], reports, ...extra });
const MGMT = (reports, extra = {}) => ({ track: 'mgmt', abilities: ['supervise', 'budget', 'delegate'], reports, ...extra });
const ASIA_CARRY = ['IN', 'PK', 'BD', 'CN', 'JP', 'ID', 'VN', 'LK', 'MY', 'SG', 'MM', 'TH', 'NP', 'KH', 'PH'];
const HERDING = ['KE', 'TZ', 'SO', 'ET', 'SD', 'SS', 'NE', 'ML', 'TD', 'MR', 'MN', 'AF', 'SA', 'YE', 'OM', 'JO', 'SY', 'IQ', 'KZ', 'KG', 'TM', 'UZ', 'IR', 'NA', 'BW', 'LS', 'UG', 'NG', 'BF', 'SN', 'DZ', 'LY', 'MA', 'TN', 'EG', 'PE', 'BO', 'AR', 'TR', 'CN', 'NO', 'FI', 'SE'];

const careers = {
  tailoring: {
    ...OLD, id: 'tailoring', name: 'Tailoring & Dressmaking', icon: '🧵', payMultiplier: 0.72,
    employers: ['a tailor\'s shop on the high street', 'a dressmaker\'s workroom', 'a sweatshop in the garment district', 'a bespoke house'],
    union: { chance: 0.3, name: 'the garment workers\' union', strike: true },
    ladder: [
      ['apprentice', 'Apprentice (Tailor / Seamstress)', 1, { years: 3 }],
      ['improver', 'Improver', 1, { years: 2 }],
      ['journeyman', 'Journeyman Tailor / Dressmaker', 2, { years: 3 }],
      ['finisher', 'Coat Hand / Finisher', 2, { years: 2 }],
      ['cutter', 'Cutter', 3, { years: 3 }],
      ['fitter', 'Head Fitter', 4, SUP(8, { years: 3 })],
      ['master', 'Master Tailor / Court Dressmaker', 5, SUP(15, { years: 4 })],
      ['house', 'Proprietor of a Bespoke House', 7, MGMT(60)],
    ],
  },
  shoemaking: {
    ...OLD, id: 'shoemaking', name: 'Shoemaking & Cobbling', icon: '👞', payMultiplier: 0.7,
    employers: ['the cobbler\'s on the corner', 'a bootmaker\'s workshop', 'the boot and shoe factory'],
    ladder: [
      ['apprentice', 'Apprentice Shoemaker', 1, { years: 3 }],
      ['clicker', 'Clicker (Leather Cutter)', 2, { years: 2 }],
      ['closer', 'Closer', 2, { years: 2 }],
      ['maker', 'Shoemaker', 3, { years: 3 }],
      ['last', 'Last Maker', 3],
      ['bespoke', 'Bespoke Bootmaker', 4, { years: 4 }],
      ['master', 'Master Bootmaker', 5, SUP(10)],
      ['owner', 'Boot and Shoe Manufacturer', 7, MGMT(300)],
    ],
  },
  baking: {
    ...OLD, id: 'baking', name: 'Bakery & Butchery', icon: '🥖', payMultiplier: 0.75,
    employers: ['the bakery on the square', 'a family butcher\'s', 'the co-operative bakery', 'the abattoir'],
    union: { chance: 0.35, name: 'the bakers\' and food workers\' union', strike: true },
    ladder: [
      ['boy', 'Baker\'s Boy / Butcher\'s Boy', 1, { years: 2 }],
      ['apprentice', 'Apprentice Baker / Butcher', 1, { years: 3 }],
      ['journeyman', 'Journeyman Baker / Slaughterman', 2, { years: 3 }],
      ['ovenman', 'Ovenman / Block Man', 3, { years: 3 }],
      ['foreman', 'Bakehouse Foreman / Head Butcher', 4, SUP(10, { years: 3 })],
      ['master', 'Master Baker / Master Butcher', 5, SUP(12, { years: 4, req: { credentials: ['indentures'] } })],
      ['owner', 'Owner of a Chain of Shops', 7, MGMT(150, { founder: true })],
    ],
  },
  handloom: {
    ...OLD, id: 'handloom', keepNames: true, name: 'Handloom Weaving & Pottery', icon: '🏺', payMultiplier: 0.45, untilYear: 1870,
    untilByCountry: { IN: 9999, PK: 9999, BD: 9999, ID: 9999, MA: 9999, PE: 9999, GT: 9999, MX: 9999, NG: 9999, GH: 9999, ML: 9999, IR: 9999, TR: 9999, CN: 9999, JP: 9999, LK: 9999, NP: 9999, BO: 9999, EC: 9999, AF: 9999, SY: 9999, EG: 9999 },
    employers: ['the family loom', 'a weavers\' co-operative', 'the potters\' quarter', 'a master craftsman\'s workshop'],
    ladder: [
      ['child', 'Child at the Loom / Wheel', 1, { years: 3 }],
      ['hand', 'Weaver / Potter', 1, { years: 3 }],
      ['skilled', 'Skilled Weaver / Thrower', 2, { years: 4 }],
      ['pattern', 'Pattern Weaver / Glazer', 3, { years: 4 }],
      ['master', 'Master Craftsman (Ustad)', 4, SUP(8, { years: 5 })],
      ['merchant', 'Cloth Merchant / Kiln Owner', 6, MGMT(80, { founder: true })],
    ],
  },
  marketTrading: {
    ...OLD, id: 'marketTrading', keepNames: true, name: 'Market Trading & Hawking', icon: '🧺', payMultiplier: 0.62, minAge: 10, informal: true,
    employers: ['the town market', 'the street', 'the night market', 'the railway station platform', 'the bazaar'],
    ladder: [
      ['hawker', 'Street Hawker', 1, { years: 2 }],
      ['stall', 'Stallholder', 2, { years: 3 }],
      ['trader', 'Market Trader', 3, { years: 3 }],
      ['queen', 'Market Queen / Head of a Trade', 4, SUP(20, { years: 4 })],
      ['wholesaler', 'Wholesaler', 5, MGMT(30, { years: 4 })],
      ['merchant', 'Merchant House', 7, MGMT(200)],
    ],
  },
  carrying: {
    ...OLD, id: 'carrying', keepNames: true, name: 'Porterage & the Rickshaw', icon: '🛺', payMultiplier: 0.35, minAge: 14, countries: ASIA_CARRY, fromYear: 1870, informal: true,
    untilByCountry: { JP: 1935, CN: 1956, SG: 1960, MY: 1965 },
    employers: ['a rickshaw garage (rented by the day)', 'the railway station porters', 'the wholesale market', 'the docks'],
    ladder: [
      ['coolie', 'Porter (Coolie)', 1, { years: 2 }],
      ['puller', 'Rickshaw Puller', 1, { years: 3 }],
      ['cycle', 'Cycle-Rickshaw Driver', 2, { years: 3 }],
      ['auto', 'Auto-Rickshaw Driver', 2, { years: 3 }],
      ['owner', 'Owner of Your Own Rickshaw', 3, { years: 4 }],
      ['headman', 'Head of a Porters\' Gang (Sardar)', 4, SUP(30, { years: 4 })],
      ['fleet', 'Rickshaw Fleet Owner', 6, MGMT(120, { founder: true })],
    ],
  },
  pastoralism: {
    ...OLD, id: 'pastoralism', keepNames: true, name: 'Herding & the Nomad\'s Life', icon: '🐐', payMultiplier: 0.4, minAge: 8, countries: HERDING, cyclical: 1.5, informal: true,
    employers: ['the family herd', 'a clan\'s herds', 'a ranch', 'the collective farm\'s herd'],
    ladder: [
      ['herdboy', 'Herd Boy / Herd Girl', 1, { years: 3, maxAge: 17 }],
      ['herder', 'Herder', 1, { years: 3, entry: true, adultEntry: true }],
      ['drover', 'Drover (the long moves)', 2, { years: 3 }],
      ['owner', 'Herd Owner', 3, { years: 5 }],
      ['head', 'Head Herder of a Clan', 4, SUP(20, { years: 5 })],
      ['elder', 'Elder with Great Herds', 6, MGMT(60)],
    ],
  },
  midwifery: {
    ...OLD, id: 'midwifery', keepNames: true, name: 'Midwifery & Wet Nursing', icon: '🤱', payMultiplier: 0.6, minAge: 16,
    employers: ['the village and the women who send for you', 'the lying-in hospital', 'the district nursing association', 'a great household\'s nursery'],
    ladder: [
      ['wetNurse', 'Wet Nurse / Nursery Maid', 1, { years: 2 }],
      ['attendant', 'Birth Attendant (Handywoman / Dai)', 1, { years: 3 }],
      ['pupil', 'Pupil Midwife', 2, { years: 1 }],
      ['midwife', 'Certified Midwife', 3, { years: 3, req: { credentials: ['midwife'] } }],
      ['district', 'District Midwife', 4, { years: 4 }],
      ['senior', 'Senior Midwife / Sister', 5, SUP(10, { years: 4 })],
      ['supervisor', 'Supervisor of Midwives', 6, MGMT(80)],
    ],
  },
  traditionalHealing: {
    ...OLD, id: 'traditionalHealing', keepNames: true, name: 'Healers & Herbalists', icon: '🌿', payMultiplier: 0.45, minAge: 14, informal: true,
    employers: ['your own practice', 'a healer you serve', 'the herbalists\' market'],
    ladder: [
      ['apprentice', 'Apprentice to a Healer', 1, { years: 4 }],
      ['herbalist', 'Herbalist (Hakim / Curandero / Inyanga)', 2, { years: 4 }],
      ['healer', 'Healer of Repute', 3, { years: 5 }],
      ['diviner', 'Diviner (Sangoma)', 4, { years: 5 }],
      ['master', 'Master Healer with Pupils', 5, SUP(6)],
    ],
  },
  letters: {
    ...OLD, id: 'letters', keepNames: true, name: 'Writing & Letters', icon: '🖋️', payMultiplier: 0.62, minAge: 16, cyclical: 1.3,
    employers: ['Grub Street', 'a literary magazine', 'a publishing house', 'the newspapers that take your stories'],
    ladder: [
      ['hack', 'Hack Writer (Penny-a-Liner)', 1, { years: 2 }],
      ['contributor', 'Magazine Contributor', 2, { years: 2 }],
      ['author', 'Published Author', 3, { years: 3 }],
      ['novelist', 'Novelist of Note', 4, { years: 4 }],
      ['letters', 'Man / Woman of Letters', 6, { years: 5 }],
      ['laureate', 'Laureate', 8],
    ],
  },
  fineArt: {
    ...OLD, id: 'fineArt', keepNames: true, name: 'Painting & Sculpture', icon: '🎨', payMultiplier: 0.45, minAge: 15, cyclical: 1.4,
    employers: ['a studio in the artists\' quarter', 'a master\'s atelier', 'the Academy schools', 'a dealer who takes your work'],
    ladder: [
      ['assistant', 'Studio Assistant', 1, { years: 2 }],
      ['student', 'Student at the Academy', 1, { years: 3 }],
      ['painter', 'Working Painter / Sculptor', 2, { years: 3 }],
      ['exhibited', 'Exhibited Artist', 3, { years: 3 }],
      ['associate', 'Associate of the Academy', 5, { years: 4 }],
      ['academician', 'Academician', 6, { years: 5 }],
      ['president', 'President of the Academy', 8, MGMT(40)],
    ],
  },
  photography: {
    ...OLD, id: 'photography', name: 'Photography', icon: '📷', payMultiplier: 0.8, minAge: 15, fromYear: 1845,
    employers: ['a portrait studio on the high street', 'a picture agency', 'a newspaper\'s picture desk', 'a magazine'],
    ladder: [
      ['darkroom', 'Darkroom Assistant', 1, { years: 2 }],
      ['studio', 'Studio Photographer', 2, { years: 3 }],
      ['press', 'Press Photographer', 3, { years: 3 }],
      ['photojournalist', 'Photojournalist', 4, { years: 4 }],
      ['editor', 'Picture Editor', 5, SUP(12, { years: 4 })],
      ['agency', 'Head of a Picture Agency', 7, MGMT(80)],
    ],
  },
  sexWork: {
    ...OLD, id: 'sexWork', keepNames: true, name: 'Sex Work', icon: '🏮', payMultiplier: 0.7, minAge: 18, informal: true, hazard: 0.4,
    employers: ['the street', 'a licensed house (where the law licensed them)', 'a bar in the port', 'an escort agency'],
    ladder: [
      ['street', 'Street Worker', 1, { years: 2 }],
      ['house', 'Worker in a House', 2, { years: 3 }],
      ['courtesan', 'Courtesan / Escort with Regular Clients', 3, { years: 4 }],
      ['madam', 'Madam / Running a House', 5, SUP(12)],
    ],
  },
  /* ---- The ladders a colour line left people: their own institutions ---- */
  pullmanPorter: {
    ...OLD, id: 'pullmanPorter', name: 'The Pullman Porters', icon: '🛏️', payMultiplier: 0.55, minAge: 18, countries: ['US'], fromYear: 1867, untilYear: 1969, forGroups: ['black'],
    sizes: { small: 0, medium: 0, large: 1, enterprise: 3 },
    employers: ['the Pullman Company'],
    union: { chance: 0.7, name: 'the Brotherhood of Sleeping Car Porters', strike: false },
    ladder: [
      ['extra', 'Extra Porter', 1, { years: 1 }],
      ['porter', 'Pullman Porter', 2, { years: 3 }],
      ['senior', 'Senior Porter on the Limiteds', 3, { years: 4 }],
      ['inCharge', 'Porter-in-Charge', 4, SUP(6, { years: 4 })],
      ['instructor', 'Porter Instructor', 4, SUP(20, { years: 4 })],
      ['brotherhood', 'Brotherhood Organiser', 5, SUP(200)],
    ],
  },
  negroLeagues: {
    ...OLD, id: 'negroLeagues', name: 'The Negro Leagues', icon: '⚾', payMultiplier: 0.5, minAge: 16, countries: ['US'], fromYear: 1920, untilYear: 1960, forGroups: ['black'],
    sizes: { small: 2, medium: 2, large: 1, enterprise: 0 },
    employers: ['the Kansas City Monarchs', 'the Homestead Grays', 'the Pittsburgh Crawfords', 'the Chicago American Giants', 'the Newark Eagles'],
    ladder: [
      ['barnstormer', 'Barnstorming Player', 1, { years: 2 }],
      ['rookie', 'Rookie', 2, { years: 2 }],
      ['regular', 'Regular', 3, { years: 3 }],
      ['star', 'Star (East–West All-Star Game)', 5, { years: 4 }],
      ['manager', 'Player-Manager', 6, SUP(25)],
      ['owner', 'Club Owner', 7, MGMT(40, { founder: true })],
    ],
  },
  missionTeaching: {
    ...OLD, id: 'missionTeaching', name: 'Mission & Native Schools', icon: '📖', payMultiplier: 0.45, minAge: 16, untilYear: 1965, forGroups: ['native', 'black', 'mixed', 'indian'],
    countries: ['ZA', 'KE', 'UG', 'TZ', 'NG', 'GH', 'SL', 'ZM', 'ZW', 'MW', 'BW', 'LS', 'SZ', 'NA', 'CM', 'SN', 'CI', 'CD', 'AO', 'MZ', 'US', 'IN', 'PG', 'AU', 'NZ', 'CA'],
    employers: ['the mission station', 'a Native Teachers\' Training College', 'a bush school', 'the Bantu school board'],
    ladder: [
      ['pupilTeacher', 'Pupil Teacher', 1, { years: 2 }],
      ['catechist', 'Catechist-Teacher', 1, { years: 2 }],
      ['teacher', 'Certificated Native Teacher', 2, { years: 3 }],
      ['head', 'Headteacher', 3, SUP(8, { years: 4 })],
      ['supervisor', 'Supervisor of Native Schools', 4, SUP(40, { years: 4 })],
      ['principal', 'Principal of a Training College (Lovedale, Fort Hare, Achimota)', 6, MGMT(60)],
    ],
  },
};

export default { id: 'careers-crafts', version: 1, careers };
