/**
 * Village life by country and era: the lived rural life of whoever lives in the countryside,
 * farmer or not. Farm.js runs the fields; FarmOfTheDay.js puts the farm in its century (tenure,
 * sharecropping's half, famine, the Dust Bowl's storms, the Wyndham Act, the household
 * responsibility system); FarmBusiness.js has the landlord and the bank (the Land War, the crop
 * lien, the AAA and the Southern Tenant Farmers' Union, the cotton picker, the Land Girls on the
 * farm); LandReform.js the great redistributions (China's work teams, the kolkhoz's passports and
 * labour-days, the kibbutz, the ejido's 1992 reform); Unfreedom.js the settling-up ledger and debt
 * peonage; life/RuralLife.js the small town's jobs and commute. This layer is the village around
 * them all:
 *
 *   England        the squire, the parson and the labourer; the Swing Riots (Kent, from August
 *                  1830, put down by the Special Commissions of winter 1830-31); Joseph Arch's
 *                  National Agricultural Labourers' Union (Leamington, 29 March 1872) and the
 *                  eastern counties lockout (1874); the flight from the land in the agricultural
 *                  depression (1870s-90s); the church Harvest Festival (Morwenstow, 1843); the
 *                  Women's Land Army (1917-19 and June 1939 - October 1950).
 *   The US South   the boll weevil, across the Rio Grande near Brownsville in 1892 and east across
 *                  the cotton belt to the Carolinas by about 1920.
 *   Russia         the mir (the village commune): strips repartitioned by mouths, the skhod of
 *                  household heads, collective responsibility for taxes and the redemption
 *                  payments of 1861 (cancelled from 1907); Stolypin's ukase of 9 November 1906
 *                  letting a household take its strips out as an otrub or a khutor.
 *   China          the people's commune (1958-84): team, brigade, commune, work points, and the
 *                  household register that tied you to the village (1958); the communes dissolved
 *                  into townships (1983-85).
 *   India          the village of jatis and the jajmani round; Panchayati Raj (Nagaur, 2 October
 *                  1959); the 73rd Amendment (in force April 1993) reserving a third of the seats
 *                  for women.
 *   Japan          the tenant disputes (kosaku sōgi) of the 1920s and the Japan Farmers' Union
 *                  (April 1922).
 *   Italy          the mezzadria of the centre (half the crop to the padrone), barred for new
 *                  contracts by Law 756 of 1964; the Sicilian latifondo and its gabelloti.
 *   Kenya          the Swynnerton Plan (1954): land consolidation and freehold title in Central
 *                  Province during the Emergency, and Africans allowed to grow coffee.
 *   Israel         the moshav ovdim (Nahalal, 1921): a family farm in a co-operative village.
 *   Everywhere     the year's turning, who's who in the village, the day the electricity came
 *                  (the US Rural Electrification Administration, 11 May 1935; Ireland's Rural
 *                  Electrification Scheme from 1946), and the road to town.
 *
 * state.village = { seen: { [id]: year }, power: year | null, union: string | null, moshav, wla }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { REGIONS, regionsIn } from '../life/Regions.js';
import { groupHere, jewish } from '../people/Ancestry.js';
import { ensureFarm } from './Farm.js';
import { collectiveAt } from './FarmOfTheDay.js';

const cc = (state) => state.character.countryId ?? 'US';
const regionOf = (state) => REGIONS[state.character.regionId] ?? null;
const stateOf = (state) => regionOf(state)?.state ?? null;
const rngOf = (state, salt = 0) => new Random(((state.world?.seed ?? 9) * 40503 + state.character.age * 1103 + 0x71a6 + salt) >>> 0);
const ensure = (state) => (state.village ??= { seen: {} });
const once = (state, k) => { const v = ensure(state); if (v.seen[k]) return false; v.seen[k] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('villageLife.'));
const ask = (ctx, p) => ctx.prompt({ ...p, type: `villageLife.${p.type}` });
const farming = (state) => Boolean(state.farm?.acres || state.farm?.leased);
const tenant = (state) => Boolean(state.farm?.leased) && !state.farm?.acres;
const male = (state) => state.character.gender !== 'female';
const SOVIET = ['RU', 'UA', 'BY', 'KZ'];
const SOUTH = ['AL', 'MS', 'GA', 'LA', 'SC', 'NC', 'AR', 'TN', 'TX'];

/** Living in the countryside: a rural place or a small town, or working land anywhere. */
export const inVillage = (state) => farming(state) || ['Rural', 'Small town'].includes(regionOf(state)?.type);

/**
 * When the mains reached the countryside: [from, until]. Before `from` the village has oil lamps;
 * by `until` nearly every rural home is connected.
 * Approximation: national averages; a remote valley could wait decades longer than the county town.
 */
export const POWER = {
  US: [1936, 1955], CA: [1925, 1960], AU: [1925, 1965], NZ: [1925, 1960],
  GB: [1946, 1962], IE: [1947, 1975], FR: [1922, 1950], DE: [1910, 1935], NL: [1915, 1940], BE: [1915, 1940], DK: [1915, 1940], SE: [1915, 1945], NO: [1915, 1950], FI: [1925, 1960], CH: [1910, 1935],
  IT: [1925, 1965], ES: [1930, 1975], PT: [1950, 1985], GR: [1955, 1980], PL: [1950, 1975],
  RU: [1925, 1970], UA: [1925, 1970], BY: [1925, 1970], KZ: [1935, 1975],
  JP: [1915, 1940], KR: [1965, 1980], TW: [1955, 1975], CN: [1965, 2000], VN: [1980, 2010],
  IN: [1969, 2018], PK: [1965, 2010], BD: [1980, 2020], ID: [1975, 2015], PH: [1970, 2010], TH: [1970, 2000],
  MX: [1940, 1990], BR: [1955, 2005], AR: [1940, 1980], CL: [1950, 1990],
  IL: [1930, 1960], EG: [1960, 1990], TR: [1955, 1990], ZA: [1950, 2010], KE: [1975, 2025], NG: [1975, 2030],
};
const powerWindow = (c) => POWER[c] ?? [1950, 2010];

/** When the boll weevil reached a cotton state (approximate year of first general infestation). */
export const WEEVIL = { TX: 1894, LA: 1904, AR: 1906, MS: 1908, AL: 1910, TN: 1916, GA: 1916, SC: 1917, NC: 1920 };

/** Who's who in the village, by country and era. */
export function notables(state, y = yearNow(state)) {
  const c = cc(state);
  const st = stateOf(state);
  if (c === 'GB') return y < 1914 ? 'The squire at the hall, the parson at the rectory, the tenant farmers, and the labourers in tied cottages; the village shop, the National or board school, the chapel, the pub.'
    : y < 1950 ? 'The big house sold up or shut after the Great War; the parson, the farmers, the Women\'s Institute (from 1915), the village school and the bus to town.'
      : 'The parish council, the WI, a vicar shared between four parishes, commuters in the old labourers\' cottages; the shop and the school fighting to stay open.';
  if (c === 'IE') return y < 1903 ? 'The landlord (as often as not in England), his agent and his bailiff; the parish priest; the strong farmers, the small tenants and the cottiers; the hedge or national school.'
    : 'The parish priest, the creamery manager, the publican who is also the grocer and the undertaker, the national school teacher, the strong farmers and the small men.';
  if (c === 'US') return SOUTH.includes(st) && y >= 1866 && y < 1950 ? 'The landowner in the big house, the furnish merchant at the store, the preacher; the one-room school for white children and a poorer one, or none, for Black children; the cabins in the fields.'
    : y < 1914 ? 'The banker, the elevator man, the preacher, the schoolmarm of the one-room school, the general store and its post office.'
      : 'The county agent (from 1914), the bank, the co-op elevator, the consolidated school with its yellow bus, the churches, the café on Main Street.';
  if (SOVIET.includes(c)) return y < 1917 ? 'The skhod (the assembly of household heads) and its elder, the priest, the zemstvo school teacher, the land captain (from 1889), the kulak who lends seed at interest.'
    : collectiveAt(state, y) ? 'The kolkhoz chairman, the brigade leaders, the party secretary, the agronomist and the tractor drivers; the club, the school, the village shop of the consumer co-operative.'
      : 'The director of what used to be the collective farm, the households on their private plots, the school and the shop, if they are still open.';
  if (c === 'CN') return y < 1950 ? 'The lineage elders and the ancestral hall, the landlords, the baojia head, the temple.'
    : y < 1958 ? 'The work team cadres, the peasant association, the mutual-aid team and then the co-operative.'
      : y < 1984 ? 'The commune, its production brigades and production teams; the team leader who blows the whistle at dawn, the work-point recorder, the barefoot doctor (from 1968).'
        : 'The village committee and the party branch secretary; half the young people away in the coastal factories.';
  if (c === 'IN') return y < 1951 ? 'The zamindar and his agents (or, in ryotwari country, the patel and the revenue clerk), the moneylender, the panchayat of elders; the jatis, each with its customary work.'
    : 'The sarpanch of the gram panchayat, the moneylender and the co-operative society, the schoolteacher, the jatis, and the Dalit hamlet at the edge of the village.';
  if (c === 'JP') return y < 1947 ? 'The landlord (jinushi), the village headman, the hamlet\'s households who plant and harvest together, the Shinto shrine and the Buddhist temple.'
    : 'The agricultural co-operative (nōkyō, from 1947), the owner-farmer households, the shrine festival committee; fewer children each year at the school.';
  if (c === 'MX') return y < 1917 ? 'The hacendado and his administrador, the tienda de raya, the priest, the peones acasillados in the hacienda\'s quarters.'
    : 'The comisariado ejidal, the cacique, the priest, the rural schoolteacher sent by the SEP (from 1921).';
  if (c === 'IT') return st === 'IT-82' ? 'The baron in Palermo, his gabelloto who leases the estate, the campieri (armed field guards), the day labourers in the agro-town square at dawn.'
    : y < 1964 ? 'The padrone, his fattore (bailiff), the parish priest; the mezzadri families under their capoccia.'
      : 'The parish priest, the coltivatori diretti, the empty farmhouses being bought by foreigners.';
  if (c === 'KE') return y < 1963 ? 'The chief and headmen appointed by the colonial administration, the mission church and school, the European farms over the ridge.'
    : 'The chief and assistant chief, the churches, the co-operative society, the harambee school.';
  if (c === 'IL') return 'The general assembly of the kibbutz or moshav, the farm manager, the secretariat, the dining hall or the co-operative store.';
  return null;
}

/** The year's turning, by country and era. */
export function villageYear(state, y = yearNow(state)) {
  const c = cc(state);
  const st = stateOf(state);
  if (c === 'GB') return y < 1950 ? 'Plough Monday, lambing, haymaking, the harvest home and the Harvest Festival in church, Michaelmas rent day, and the Michaelmas or Martinmas hiring fair.' : 'Lambing, silage, the combine at harvest, the Harvest Festival, the village fête.';
  if (c === 'IE') return 'St Brigid\'s Day, cutting the turf, the hay, Garland Sunday, the potato digging, the station Mass in a neighbour\'s house.';
  if (c === 'US') return SOUTH.includes(st) && y < 1960 ? 'Breaking land in March, chopping cotton in May, laying by in July, picking from September, settling time at Christmas.' : 'Plowing and planting, the county fair in August, harvest, butchering when the cold comes.';
  if (SOVIET.includes(c)) return y < 1917 ? 'The spring sowing, haymaking about Petrov Day, the harvest, Pokrov when the field work ends and the weddings begin.' : 'The spring sowing campaign, the harvest plan, the autumn reckoning of labour-days, the private plot in every spare hour.';
  if (c === 'CN') return y >= 1958 && y < 1984 ? 'Spring ploughing, transplanting the rice, the autumn harvest and the team\'s distribution by work points, the Spring Festival.' : 'Spring ploughing, transplanting the rice, the autumn harvest, the Spring Festival.';
  if (c === 'IN') return 'The kharif crop sown with the monsoon, the rabi crop in the cool season; Makar Sankranti, Pongal, Baisakhi or Onam, by region.';
  if (c === 'JP') return 'Rice planting in June, Obon in summer, the autumn festival at the shrine, the New Year.';
  if (c === 'MX') return 'The milpa planted with the rains, the fiesta of the patron saint, the Day of the Dead, the maize harvest.';
  if (c === 'IT') return 'Threshing in July, the vendemmia in September, the olives in winter, the festa of the patron saint.';
  if (c === 'KE') return 'The long rains from March and the short rains from October: maize and beans in, the coffee or tea picked.';
  if (c === 'IL') return 'The first-fruits pageant at Shavuot, the harvest at Sukkot, the oranges and the cotton.';
  return null;
}

/** How land is held around here, in a line. */
export function landHere(state, y = yearNow(state)) {
  const c = cc(state);
  const st = stateOf(state);
  if (c === 'US' && SOUTH.includes(st)) return y < 1866 ? null : y < 1950 ? 'Sharecroppers and tenants, Black and white, on the crop lien.' : y < 1970 ? 'The tractor and the cotton picker: the tenant cabins stand empty.' : null;
  if (c === 'GB') return y < 1918 ? 'Great estates let to tenant farmers, who hire the labourers.' : y < 1922 ? 'The estates are selling to their sitting tenants.' : null;
  if (c === 'IE') return y < 1903 ? 'Tenants on the great estates.' : y < 1935 ? 'Land purchase: tenants becoming owners, paying land annuities.' : null;
  if (SOVIET.includes(c)) return y < 1861 ? 'Serfdom.' : y < 1907 ? 'The mir: the commune holds the land and repartitions the strips.' : y < 1917 ? 'The mir, and Stolypin\'s separators on consolidated farms.' : y < 1929 ? 'The peasants\' land, divided by the communes after 1917.' : y < 1991 ? 'The kolkhoz and the sovkhoz; a private plot of a fraction of a hectare.' : 'Land shares in the old collective, household plots.';
  if (c === 'CN') return y < 1950 ? 'Landlords and tenants.' : y < 1953 ? 'Land reform: the land shared out by head.' : y < 1958 ? 'Mutual-aid teams and co-operatives.' : y < 1984 ? 'The people\'s commune.' : 'The household responsibility system: the collective owns, the household farms.';
  if (c === 'IN') return y < 1951 ? 'The zamindars\' estates, or ryotwari holdings, worked by tenants and sharecroppers.' : 'Owner-cultivators, with sharecroppers (bataidars) and landless labourers still the many.';
  if (c === 'JP') return y < 1947 ? 'Nearly half the farmland tenanted, the rent paid in rice.' : 'Owner-farmers on small plots, since the land reform.';
  if (c === 'MX') return y < 1934 ? 'The haciendas, and peones bound by debt.' : y < 1992 ? 'The ejido: village land the ejidatario works but may not sell.' : 'The ejido, its parcels now certifiable and saleable.';
  if (c === 'IT') return st === 'IT-82' ? (y < 1950 ? 'The latifondo: great estates leased to gabelloti and worked by day labourers.' : null) : y < 1964 ? 'The mezzadria: half the crop to the padrone.' : y < 1982 ? 'The mezzadria: no new contracts since 1964.' : null;
  if (c === 'KE') return y < 1954 ? 'The African reserves under customary tenure; the White Highlands for settlers.' : y < 1963 ? 'Land consolidation and freehold title under the Swynnerton Plan.' : y < 1971 ? 'The settlement schemes on the old settler farms.' : null;
  if (c === 'IL' && y >= 1910) return 'The kibbutz and the moshav, on national land.';
  return null;
}

/** The country's big city, for the road to town. */
const bigCity = (state) => regionsIn(cc(state)).find((r) => ['Capital region', 'Major metro'].includes(r.type)) ?? regionsIn(cc(state)).find((r) => !['Rural', 'Small town'].includes(r.type));

export function villageTick(ctx) {
  const { state } = ctx;
  if (pending(state) || state.legal?.incarceration || state.character.posting) return;
  if (!inVillage(state)) return;
  const y = yearNow(state);
  const c = cc(state);
  const st = stateOf(state);
  const v = ensure(state);
  const age = state.character.age;
  const rng = rngOf(state);

  // ---------- The electricity comes ----------
  if (v.power == null) {
    const [from, until] = powerWindow(c);
    if (y > until) v.power = until;
    else if (y >= from && (y === until || rng.chance(1 / Math.max(1, until - y + 1)))) {
      v.power = y;
      ctx.stat('happiness', 4);
      const text = c === 'US' ? 'The REA co-operative\'s crews have set poles down the county road. The house is wired: one bulb to a room, a radio, and in time an electric pump and an iron.'
        : c === 'IE' ? 'The Rural Electrification Scheme has reached the parish. The whole townland gathered for the switch-on; the oil lamps went on the dresser for good.'
          : c === 'GB' ? 'The Electricity Board has brought the mains to the village at last: no more paraffin lamps, and an electric kettle on the dresser.'
            : SOVIET.includes(c) ? 'The village has been electrified: "Ilyich\'s lamp", a bare bulb on a wire, hangs in every hut.'
              : 'The electricity has come to the village. Light after dark, without oil or candles.';
      return ctx.log(text, '💡', 'milestone');
    }
  }

  // ---------- England ----------
  if (c === 'GB') {
    // The Swing Riots: southern and eastern England, autumn 1830.
    // Approximation: of the game's English country places, Norfolk (Thetford) and Lincolnshire saw Swing; the far north and west little.
    if (y === 1830 && ['thetford', 'lincoln'].includes(state.character.regionId) && male(state) && age >= 16 && age <= 60 && (state.farm?.acres ?? 0) < 50 && once(state, 'swing')) {
      return ask(ctx, {
        type: 'swing', icon: '🔥', title: 'Captain Swing',
        text: 'Since August, from Kent outward, the labourers have been breaking the threshing machines that take their winter work, and letters signed "Swing" warn the farmers. Tonight the men of the parish are going round the farms to demand two shillings a day and the machines smashed.',
        options: [
          { id: 'break', label: '🔨 Go with them and break the machine', illegal: 'machine-breaking' },
          { id: 'rick', label: '🔥 Fire the farmer\'s rick', illegal: 'arson', hint: 'A hanging matter' },
          { id: 'home', label: '🏠 Stay home' },
        ],
        data: {},
      });
    }
    if (y >= 1872 && y <= 1873 && st === 'GB-ENG' && !farming(state) && male(state) && age >= 18 && age <= 60 && !v.union && once(state, 'arch')) {
      return ask(ctx, {
        type: 'arch', icon: '🪧', title: 'Joseph Arch\'s Union',
        text: 'Joseph Arch, a hedge-cutter and Primitive Methodist preacher, has the labourers singing under the chestnut tree at Wellesbourne. The National Agricultural Labourers\' Union, founded at Leamington, wants sixteen shillings a week and a nine-and-a-half-hour day. The farmer says no man of his will wear the union\'s ribbon.',
        options: [{ id: 'join', label: '🎗️ Join the union' }, { id: 'no', label: '🙅 Keep your place' }],
        data: {},
      });
    }
    if (v.union === 'NALU' && y === 1874 && once(state, 'lockout')) {
      ctx.stat('stress', 6);
      ctx.spend(ctx.today(2500), 'Locked out by the farmers (on union strike pay)', { allowDebt: true });
      return ctx.log('The eastern counties farmers have locked out every union man. Strike pay is nine shillings; some men are emigrating to New Zealand and Queensland with the union\'s help.', '🔒', 'bad');
    }
    if (y >= 1875 && y <= 1895 && !farming(state) && once(state, 'flight')) {
      return ctx.log('Cheap American wheat has broken the farmers, and the farmers are laying off men. The young people are going: to the towns, the railways, the police, service in London, the colonies. Every year there are fewer at chapel.', '🚂', 'info');
    }
    if (y >= 1860 && y < 1960 && age >= 6 && rng.chance(0.06) && once(state, 'harvestFestival')) {
      ctx.stat('happiness', 2);
      return ctx.log('Harvest Festival: the church full of marrows, sheaves and loaves baked in the shape of a wheatsheaf, and "We plough the fields and scatter".', '🌾', 'good');
    }
    const war = (y >= 1917 && y <= 1918) ? 'ww1' : (y >= 1939 && y <= 1949) ? 'ww2' : null;
    if (war && st !== 'GB-NIR' && !male(state) && age >= 17 && age <= 35 && !state.career?.job && !state.education?.enrolled && !v.wla && rng.chance(0.25) && once(state, `wla.${war}`)) {
      return ask(ctx, {
        type: 'wla', icon: '👒', title: 'The Women\'s Land Army',
        text: war === 'ww1' ? 'The U-boats are sinking the grain ships. The Women\'s Land Army wants strong girls for the farms: breeches, a smock and a pound a week.' : 'The Women\'s Land Army is recruiting: a green jersey, corduroy breeches, a hostel or a billet on a farm, milking at five and threshing in the frost.',
        options: [{ id: 'join', label: '👒 Join up' }, { id: 'no', label: '🙅 Not for you' }],
        data: { war },
      });
    }
  }

  // ---------- The US South: the boll weevil ----------
  if (c === 'US' && WEEVIL[st] && y >= WEEVIL[st] && y < WEEVIL[st] + 6) {
    const cotton = state.farm?.fields?.some((x) => x.crop === 'cotton');
    if (once(state, 'weevil')) ctx.log('The boll weevil has come: the squares fall off the cotton and the bolls rot. Whole counties are losing half their crop; the banks will lend only on something else.', '🐛', 'bad');
    if (cotton && state.farm?.lastYear?.revenue) ctx.spend(Math.round(state.farm.lastYear.revenue * 0.25), 'The boll weevil in the cotton', { allowDebt: true });
  }

  // ---------- Russia: the mir and Stolypin ----------
  if (SOVIET.includes(c) && c !== 'KZ') {
    if (y >= 1861 && y <= 1906 && age >= 8 && once(state, 'mir')) {
      return ctx.log('The village is a mir: the commune holds the land and every few years the skhod of household heads repartitions the strips by the number of mouths. Everyone sows and reaps on the same days, and the commune answers for everyone\'s taxes and redemption payments.', '🛖', 'info');
    }
    if (y >= 1907 && y <= 1914 && farming(state) && age >= 18 && once(state, 'stolypin')) {
      return ask(ctx, {
        type: 'stolypin', icon: '📐', title: 'Leave the Commune?',
        text: 'Under Stolypin\'s ukase of 9 November 1906 a household may claim its strips as private property and have them consolidated: an otrub (one block, the house still in the village) or a khutor (a farmstead out on the land). The commune calls the separators traitors.',
        options: [{ id: 'khutor', label: '🏡 Take a khutor' }, { id: 'otrub', label: '📐 Consolidate as an otrub' }, { id: 'stay', label: '🛖 Stay in the mir' }],
        data: {},
      });
    }
  }

  // ---------- China: the people's commune ----------
  if (c === 'CN') {
    if (y >= 1962 && y < 1984 && age >= 14 && once(state, 'workpoints')) {
      return ctx.log('Every evening the work-point recorder of the production team writes down your day: about ten points for a strong man, fewer for a woman or a youth. At the autumn distribution the points are turned into grain and a little cash. The household register says you belong here; you cannot move to a city.', '📒', 'info');
    }
    if (y >= 1984 && y <= 1986 && v.seen.workpoints && once(state, 'township')) {
      return ctx.log('The commune has been wound up: it is a township again, the brigade a village and the team a group of neighbours. The work points are gone.', '🏯', 'info');
    }
  }

  // ---------- India ----------
  if (c === 'IN') {
    // Approximation: the jajmani round had largely given way to cash by the 1980s.
    if (age >= 10 && y < 1990 && once(state, 'jati')) {
      return ctx.log(`The village is made of jatis. The carpenter, the barber, the potter and the washerman are paid in grain at each harvest, by the jajmani round; the Dalit families live at the edge of the village and are kept from the upper-caste well and temple${y >= 1950 ? ', though the Constitution has abolished untouchability' : ''}.`, '🏘️', 'info');
    }
    if (y >= 1959 && y < 1993 && age >= 18 && once(state, 'panchayat')) return ctx.log('Panchayati Raj: the village elects a gram panchayat and its sarpanch, to run the well, the lanes and the development money.', '🗳️', 'info');
    if (y >= 1993 && y <= 1996 && age >= 18 && once(state, 'panchayat73')) return ctx.log('The 73rd Amendment: panchayat elections every five years, with a third of the seats, and of the sarpanch posts, reserved for women, and seats for the Scheduled Castes and Tribes.', '🗳️', 'info');
  }

  // ---------- Japan: the tenant disputes ----------
  if (c === 'JP' && y >= 1922 && y <= 1937 && tenant(state) && once(state, 'jpTenant')) {
    return ask(ctx, {
      type: 'jpTenant', icon: '🌾', title: 'The Tenant Dispute',
      text: 'The rice harvest was poor and the rent is still half the crop. The hamlet\'s tenants, organised by the Japan Farmers\' Union, are refusing to pay until the landlord grants a reduction. The landlord threatens to take back the fields.',
      options: [{ id: 'join', label: '✊ Stand with the tenants' }, { id: 'pay', label: '🙇 Pay the landlord in full' }],
      data: {},
    });
  }

  // ---------- Italy ----------
  if (c === 'IT') {
    if (tenant(state) && y < 1964 && st !== 'IT-82' && once(state, 'mezzadria')) {
      return ctx.log('You are mezzadri: the padrone owns the farmhouse, the land and half the stock; you give the labour and he takes half of everything, the grain, the wine, the oil, the eggs. His fattore keeps the book, and comes to count the chickens.', '🍷', 'info');
    }
    if (y >= 1964 && y <= 1966 && farming(state) && st !== 'IT-82' && once(state, 'mezzadria1964')) return ctx.log('Law 756 of 1964 forbids new mezzadria contracts. The old families stay on in the farmhouses; their sons have gone to Fiat in Turin.', '📜', 'info');
    if (st === 'IT-82' && y < 1950 && age >= 12 && once(state, 'latifondo')) {
      return ctx.log('The feudo belongs to a baron who lives in Palermo. His gabelloto leases it, his campieri ride the fields with shotguns, and the day labourers stand in the piazza at dawn hoping to be picked.', '🏜️', 'info');
    }
  }

  // ---------- Kenya: the Swynnerton Plan ----------
  if (c === 'KE' && y >= 1955 && y <= 1960 && groupHere(state) !== 'white' && age >= 18 && once(state, 'swynnerton')) {
    if (st === 'KE-KBU') {
      ctx.stat('stress', 4);
      return ctx.log('Land consolidation under the Swynnerton Plan: the scattered family plots are measured and pulled into one holding, with a freehold title. It is done in the Emergency, with many men in the detention camps; the loyalists\' families seem to get the better land. And Africans may grow coffee now.', '📐', 'warn');
    }
    if (farming(state)) return ctx.log('The Swynnerton Plan: an African farmer may grow coffee and tea for the first time, and the agricultural officer wants to talk about grade cattle.', '☕', 'info');
  }

  // ---------- Israel: the moshav ----------
  if (c === 'IL' && y >= 1921 && !state.landReform?.kibbutz && !v.moshav && !farming(state) && age >= 20 && age <= 35 && (y >= 1948 || jewish(state)) && rng.chance(0.06) && once(state, 'moshavOffer')) {
    return ask(ctx, {
      type: 'moshav', icon: '🏡', title: 'The Moshav',
      text: 'A moshav ovdim, like Nahalal, is taking settlers: each family its own house and farm on national land, worked by its own hands, with no hired labour; the co-operative buys the seed and sells the milk and the eggs.',
      options: [{ id: 'join', label: '🏡 Take a farm on the moshav' }, { id: 'no', label: '🏙️ Not for you' }],
      data: {},
    });
  }

  // ---------- The road to town ----------
  // Not where the law tied you to the village: China's household register (1958-84) and the kolkhoz without passports.
  const tied = (c === 'CN' && y >= 1958 && y < 1984) || (SOVIET.includes(c) && y >= 1932 && y < 1975 && state.farmDay?.collective);
  if (!tied && age >= 16 && age <= 24 && !farming(state) && !state.career?.job && !state.education?.enrolled && regionOf(state)?.type === 'Rural' && rng.chance(0.06) && once(state, 'town')) {
    const city = bigCity(state);
    if (!city) return;
    return ask(ctx, {
      type: 'town', icon: '🧳', title: 'The Road to Town',
      text: `There is no work in the village that pays. ${c === 'CN' && y >= 1984 ? `The others went to the factories of ${city.name}, without a city hukou, and send money home at New Year.` : y < 1914 ? `They say there is work in ${city.name}: the mills, the docks, the railway, service in a big house.` : `They say there is work in ${city.name}, and wages you can live on.`}`,
      options: [{ id: 'go', label: `🧳 Go to ${city.name}` }, { id: 'stay', label: '🏡 Stay home' }],
      data: { regionId: city.id },
    });
  }
}

export const VillageLifeModule = {
  id: 'villageLife',
  order: 47.8,
  onAgeUp(ctx) {
    if (ctx.state.character.age >= 6) villageTick(ctx);
  },
  resolvers: {
    swing(ctx, _data, optionId) {
      if (optionId === 'home') return ctx.log('You stayed home. In the winter the Special Commission sat at the county town: nineteen men hanged in all England, nearly five hundred transported.', '🏠', 'info');
      ctx.stat('happiness', 2);
      ctx.log(optionId === 'rick' ? 'The rick went up at midnight. The farmer has a reward out.' : 'You broke the threshing machine with sledgehammers. The farmer promised two shillings a day; by Christmas the yeomanry were in the lanes.', optionId === 'rick' ? '🔥' : '🔨', 'warn');
      // Approximation: machine-breaking (transportation under the Malicious Damage Act) runs through the game's vandalism offence, which is lighter.
      ctx.emit('legal:offense', { offenseId: optionId === 'rick' ? 'arson' : 'vandalism', context: optionId === 'rick' ? 'firing a rick in the Swing riots' : 'breaking a threshing machine in the Swing riots', discovery: 0.2, evidence: 0.7 });
    },
    arch(ctx, _data, optionId) {
      if (optionId === 'no') return ctx.log('You kept your head down and your place.', '🙅', 'muted');
      ensure(ctx.state).union = 'NALU';
      ctx.earn(ctx.today(1500), 'A union rise (a shilling or two a week)', { wage: true });
      ctx.stat('happiness', 4);
      ctx.log('You put on the blue ribbon. The farmers grumbled, and then paid a shilling or two more.', '🎗️', 'good');
    },
    wla(ctx, data, optionId) {
      if (optionId === 'no') return ctx.log('You left the land to the Land Girls.', '🙅', 'muted');
      ensure(ctx.state).wla = data.war;
      ctx.earn(ctx.today(9000), 'Women\'s Land Army pay', { wage: true });
      ctx.stat('health', 3);
      ctx.stat('happiness', 3);
      ctx.log('You were a Land Girl: hoeing sugar beet, milking by hand, ratting at threshing time, and the farmer\'s wife who thought girls in breeches were a scandal.', '👒', 'good');
    },
    stolypin(ctx, _data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed in the mir, with your strips in the three fields like everyone else.', '🛖', 'info');
      const f = ctx.state.farm;
      // Consolidation: less land lost to boundary furrows and paths between strips (approximation).
      if (f?.acres) f.acres = Math.round(f.acres * 1.1);
      ctx.stat('stress', 4);
      ctx.log(optionId === 'khutor' ? 'The surveyor drew your land into one block, and you built a farmstead out on it, alone in the fields. The neighbours burned your hay the first autumn and stopped speaking to you.' : 'Your thirty scattered strips became one block. No more walking an hour to a strip three furrows wide; but the commune doesn\'t forgive a separator.', '📐', 'warn');
    },
    jpTenant(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'pay') { ctx.stat('happiness', -2); return ctx.log('You paid in full, as your father did. The landlord remembered it at New Year.', '🙇', 'info'); }
      if (rngOf(state, 5).chance(0.55)) {
        ctx.earn(ctx.today(1800), 'Rent reduction won by the tenants\' union');
        ctx.stat('happiness', 5);
        return ctx.log('After a winter of meetings and a hearing under the Tenancy Conciliation Law, the landlord granted a 20 per cent reduction.', '✊', 'good');
      }
      ctx.stat('stress', 10);
      ctx.log('The landlord went to court to take back the fields and had the standing crop sealed. The dispute dragged on into the spring.', '⚖️', 'bad');
    },
    moshav(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You kept your life in town.', '🏙️', 'muted');
      ensure(state).moshav = yearNow(state);
      state.farm ??= ensureFarm({ acres: 0, valuePerAcre: 0, regionId: null, mode: 'operate', insured: true, coverage: 0.7, loan: null, prices: {}, lastYear: null });
      // About 100 dunams, the Nahalal holding (approximation: later moshavim had less).
      state.farm.acres = (state.farm.acres ?? 0) + 25;
      state.farm.valuePerAcre ||= 1000;
      state.farm.regionId ??= state.character.regionId;
      ctx.stat('happiness', 6);
      ctx.log('You took a farm on the moshav: a house, a cowshed, a hen run and the fields behind, and a vote at the general meeting.', '🏡', 'milestone');
    },
    town(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed. Someone has to.', '🏡', 'info');
      ctx.stat('stress', 4);
      ctx.emit('region:relocate', { regionId: data.regionId, reason: 'You left the village with one bag.' });
    },
  },
};
