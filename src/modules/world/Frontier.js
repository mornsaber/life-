/**
 * Frontiers and settlers, and the peoples whose land the frontier was.
 *
 *   Homesteads     the Homestead Act (1863–1934 in the lower forty-eight, when the Taylor Grazing
 *                  Act closed the public range; Alaska until 1986, ten years past the Act's 1976
 *                  repeal): 160 acres (320 from the Enlarged Homestead Act of 1909) for an $18
 *                  fee and five years' residence; fewer than half the claims were ever proved
 *                  up. Canada's Dominion Lands Act (1872–1930): a quarter-section for $10 and
 *                  three years; the "Last Best West" campaign that brought Ukrainians, Poles,
 *                  Germans, Scandinavians, Americans and Britons to the prairies (1896–1914).
 *                  Prove up and the farm is yours (farm/Farm.js).
 *   Gold           California (1849–52: the Horn, Panama or the overland trail, the Foreign
 *                  Miners' Tax), the Klondike (1897–98: the Chilkoot Pass and the Mounties' ton
 *                  of supplies), the Witwatersrand (1886–95, Cornish miners to the Rand; the Rand
 *                  Revolt of 1922; the African mine workers' strike of 1946), Victoria (the
 *                  Eureka Stockade 1854, the Chinese landing tax 1855, Lambing Flat 1861; the
 *                  rush itself is RegionalEpisodes' au.goldRush).
 *   Siberia        Stolypin's resettlement (1906–14): free land past the Urals by the Trans-
 *                  Siberian, and the many who came back; the Central Asian revolt of 1916.
 *   Their land     the California genocide (1850s–60s), the Dakota hangings at Mankato (1862),
 *                  Sand Creek (1864), the bison destroyed (1870s–83), Wounded Knee (1890); Treaty
 *                  6, the hunger years and the pass system on the Canadian prairies (1876–85),
 *                  the Battleford hangings (1885); the goldfields of Victoria. Standing.js has
 *                  the boarding schools, allotment and the Indian Act.
 *
 * Its own random stream. state.frontier = { seen: {}, homestead: { since, country, years, home }, gold }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { arrive } from './Migration.js';
import { groupHere, birthCountry, africanDescent } from '../people/Ancestry.js';
import { stateIdOf, changeRegion } from '../life/Regions.js';
import { wageScale } from '../economy/EraEconomy.js';
import { ensureFarm, landPrice } from '../farm/Farm.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 7187) ^ (state.character.age * 821 + 0x3c9 + salt)) >>> 0);
const ensure = (state) => (state.frontier ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('frontier.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const sum = (state, today) => Math.round(today * wageScale(state));
const male = (state) => state.character.gender !== 'female';
const region = (state) => String(state.character.regionId ?? '');
const indigenous = (state) => ['native', 'indigenous'].includes(groupHere(state));
const married = (state) => (state.people?.list ?? []).some((p) => p.alive !== false && p.relation === 'spouse');
const WEST = ['MT', 'CO', 'NV', 'UT', 'AZ', 'OR', 'WA', 'TX', 'CA', 'NM', 'ID', 'WY', 'MN'];
const PRAIRIE = ['CA-AB', 'CA-SK', 'CA-MB'];
const PRAIRIE_TOWNS = ['moosejaw', 'swiftcurrent', 'princealbert', 'reddeer', 'medicinehat'];
const CALIFORNIA = ['sf', 'losangeles', 'sandiego', 'eureka', 'twentyninepalms'];
const VICTORIA = ['melbourne', 'horsham', 'bairnsdale', 'mildura'];
const LAST_BEST_WEST = ['UA', 'PL', 'DE', 'NO', 'SE', 'IS', 'HU', 'GB', 'US', 'NL', 'DK'];

/* ------------------------------------------------------------------ */
/* Homesteads                                                          */
/* ------------------------------------------------------------------ */

/** Can file a homestead claim here and now: null, or 'US' | 'AK' | 'CA'. */
export function homesteadOpen(state) {
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const g = groupHere(state);
  // Only those who were or could become citizens: Chinese and Japanese immigrants could not.
  if (['chinese', 'japanese'].includes(g) || indigenous(state)) return null;
  if (state.farm?.acres || ensure(state).homestead) return null;
  if (c === 'US') {
    // 21, or the head of a family; a married woman could not file in her own name.
    if (a < 21 || a > 60 || (!male(state) && married(state))) return null;
    if (y >= 1863 && y <= 1934) return 'US';
    if (y >= 1959 && y <= 1986 && ['anchorage', 'fairbanks', 'kodiak'].includes(region(state))) return 'AK';
    return null;
  }
  // The Dominion Lands Act: men from 18; women only as the sole head of a family.
  if (c === 'CA' && y >= 1872 && y <= 1930 && a >= 18 && a <= 60 && (male(state) || (!married(state) && (state.people?.list ?? []).some((p) => p.alive !== false && p.relation === 'child')))) return 'CA';
  return null;
}

function homesteads(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const h = s.homestead;
  if (h && !h.patented && !h.gaveUp) return proveUp(ctx, rng, h);
  const open = homesteadOpen(state);
  // Abroad, 1896–1914: Ottawa's agents and posters, "the Last Best West".
  if (!open && LAST_BEST_WEST.includes(cc(state)) && y >= 1896 && y <= 1914 && male(state) && state.character.age >= 18 && state.character.age <= 45 && !s.lastBestWest && rng.chance(0.04)) {
    s.lastBestWest = y;
    ctx.prompt({
      type: 'frontier.emigrate', icon: '🌾', title: 'The Last Best West',
      text: `A poster at the ${cc(state) === 'US' ? 'post office' : 'railway station'}: "160 Acres Free in Western Canada". The Canadian government's agent says the land is black and deep and the winters are bracing. ${cc(state) === 'UA' ? 'Men from the next village have gone already, to a place called Saskatchewan.' : ''}`.trim(),
      options: [{ id: 'go', label: '🚢 Go to the prairies', hint: 'A quarter-section for ten dollars' }, { id: 'stay', label: '🏠 Stay', hint: '' }],
      data: {},
    });
    return true;
  }
  if (!open || pending(state) || !rng.chance(open === 'AK' ? 0.04 : 0.06)) return false;
  const acres = open === 'US' && y >= 1909 ? 320 : 160;
  ctx.prompt({
    type: 'frontier.homestead', icon: '🏡', title: open === 'CA' ? 'A Quarter-Section' : 'Free Land',
    text: open === 'CA' ? 'The Dominion Lands Act: a quarter-section of prairie, 160 acres, for a $10 fee. Live on it three years, break part of it and build a house, and it is yours.'
      : open === 'AK' ? 'The last homesteading in America: Alaska. Stake a claim, build a habitable house, cultivate part of it, and live there through the winters.'
        : `The Homestead Act: ${acres} acres of public land for an $18 filing fee. Live on it five years, build a house and raise a crop, and the land office will issue the patent.`,
    options: [
      { id: 'file', label: '📜 File a claim', hint: open === 'CA' ? 'Saskatchewan or Alberta' : open === 'AK' ? 'The bush, a cabin, the winters' : 'The high plains' },
      { id: 'stay', label: '🏠 Not for you', hint: '' },
    ],
    data: { open, acres },
  });
  return true;
}

function startClaim(ctx, open, acres) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  s.homestead = { since: y, country: open, years: 0, acres, home: state.character.regionId };
  if (open === 'US') {
    ctx.spend(sum(state, 450), 'Homestead filing fee', { allowDebt: true });
    // Approximation: the game's one high-plains region (Montana) stands in for Nebraska, Kansas and the Dakotas.
    if (region(state) !== 'rural') try { changeRegion(ctx, 'rural', 'You went west with a wagon, a plough and a sack of seed.', { voluntary: true }); } catch { /* */ }
    ctx.log(`You filed at the land office: ${acres} acres of prairie that had been Lakota, Cheyenne and Crow hunting country until the army and the broken treaties cleared it. A dugout first, then a sod house, cut from the ground itself.`, '🏡', 'milestone');
    return;
  }
  if (open === 'CA') {
    ctx.spend(sum(state, 250), 'Homestead entry fee', { allowDebt: true });
    if (!PRAIRIE_TOWNS.includes(region(state))) try { changeRegion(ctx, rngOf(state, 3).pick(PRAIRIE_TOWNS), 'You took the Canadian Pacific west to the end of the steel.', { voluntary: true }); } catch { /* */ }
    ctx.log('Your quarter-section: flat to the horizon, Treaty land the Cree and the Blackfoot had ceded for promises Ottawa was slow to keep. A sod shack for the first winter, and forty below.', '🏡', 'milestone');
    return;
  }
  ctx.log('You staked your claim off a gravel road: spruce, muskeg and mosquitoes. A cabin of your own logs before the snow.', '🏡', 'milestone');
}

function proveUp(ctx, rng, h) {
  const { state } = ctx;
  const y = yearNow(state);
  h.years += 1;
  const need = h.country === 'CA' ? 3 : 5;
  if (h.years >= need) {
    h.patented = y;
    state.farm = ensureFarm({ ...(state.farm ?? {}), acres: h.acres, valuePerAcre: landPrice(state) ?? 1200, regionId: state.character.regionId, mode: 'operate', crop: 'wheat', insured: false, coverage: 0.7, loan: null, prices: {}, lastYear: null });
    ctx.stat('happiness', 10);
    ctx.log(h.country === 'CA' ? 'The homestead inspector came out and signed you off: the patent to your quarter-section, from the Crown, in your name.' : 'Two neighbours swore you had lived on it five years. The land office issued the patent: the land is yours.', '📜', 'milestone');
    return true;
  }
  // Fewer than half of the claims were ever proved up.
  if (rng.chance(0.13)) {
    h.gaveUp = y;
    ctx.stat('happiness', -8);
    ctx.log(rng.pick(['You relinquished the claim and went to town. The wind, the debt, the loneliness: it had beaten better farmers.', 'You sold your relinquishment to a speculator for the price of a train ticket and left.']), '🧳', 'bad');
    return true;
  }
  const hard = h.country === 'US' ? [
    ...(y >= 1874 && y <= 1877 ? ['The grasshoppers came in a cloud that hid the sun and ate the crop, the curtains and the handles of the tools.'] : []),
    ...(y === 1888 ? ['January: the blizzard came out of a warm morning. Children were caught walking home from school; hundreds died on the plains.'] : []),
    ...(y >= 1917 && y <= 1921 ? ['Drought, year after year. The dryland boom was over and the banks were taking the farms.'] : []),
    'A prairie fire on the wind; you ploughed a firebreak and it went round.', 'The well went dry in August; you hauled water from the creek.', 'Hail flattened the wheat in ten minutes.',
  ] : h.country === 'CA' ? ['Forty below in January; you burned buffalo bones and twisted straw when the wood ran out.', 'An early frost took the wheat before harvest.', 'You broke ten more acres behind a team of oxen.'] : ['The winter dark and sixty below.', 'A moose in the garden.'];
  ctx.stat('stress', 3);
  ctx.log(rng.pick(hard), '🌾', 'warn');
  return true;
}

/* ------------------------------------------------------------------ */
/* Gold                                                                */
/* ------------------------------------------------------------------ */

function gold(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  if (s.gold || !male(state) || a < 16 || a > 45 || indigenous(state)) return false;
  if (c === 'US' && y >= 1849 && y <= 1852 && rng.chance(0.12)) {
    const here = CALIFORNIA.includes(region(state));
    ctx.prompt({
      type: 'frontier.gold', icon: '⛏️', title: 'California Gold', text: 'Gold on the American River! The President has said so to Congress; the papers say nuggets lie in the streams for the picking. Half the young men in town are going.',
      options: here ? [{ id: 'dig', label: '⛏️ Go up to the diggings', hint: 'The Mother Lode' }, { id: 'stay', label: '🏪 Sell to the miners instead', hint: 'Flour, shovels and boots at ten times the price' }]
        : [
          { id: 'horn', label: '⛵ By sea, round Cape Horn', hint: 'Five to eight months' },
          { id: 'panama', label: '🌴 By the Isthmus of Panama', hint: 'Faster, and the fevers' },
          { id: 'overland', label: '🐂 Overland by wagon', hint: 'Two thousand miles, and cholera' },
          { id: 'stay', label: '🏠 Stay home', hint: '' },
        ],
      data: { rush: 'california' },
    });
    return true;
  }
  if (['US', 'CA'].includes(c) && y >= 1897 && y <= 1898 && a >= 18 && rng.chance(0.06)) {
    ctx.prompt({
      type: 'frontier.gold', icon: '🏔️', title: 'The Klondike', text: '"A ton of gold" came into Seattle on the steamer Portland. Gold on Bonanza Creek in the Yukon, and the North-West Mounted Police will turn back anyone without a year\'s supplies: about a ton of it.',
      options: [{ id: 'chilkoot', label: '🏔️ Go: Skagway and the Chilkoot Pass', hint: 'Forty trips up the Golden Stairs with your outfit' }, { id: 'stay', label: '🏠 Stay', hint: '' }],
      data: { rush: 'klondike' },
    });
    return true;
  }
  if (c === 'ZA' && groupHere(state) === 'white' && y >= 1886 && y <= 1895 && region(state) !== 'johannesburg' && rng.chance(0.08)) {
    ctx.prompt({ type: 'frontier.gold', icon: '⛏️', title: 'The Rand', text: 'Gold on the Witwatersrand, the main reef running for miles under the veld. A tent town called Johannesburg is going up on a farm called Langlaagte.', options: [{ id: 'rand', label: '⛏️ Go to the Rand', hint: 'The companies are hiring white overseers' }, { id: 'stay', label: '🏠 Stay', hint: '' }], data: { rush: 'rand' } });
    return true;
  }
  // Cornwall's tin mines were closing; "Cousin Jacks" went to the deep mines of the world.
  if (c === 'GB' && region(state) === 'cornwall' && y >= 1887 && y <= 1899 && rng.chance(0.06)) {
    ctx.prompt({ type: 'frontier.gold', icon: '⛏️', title: 'The Rand Wants Cornishmen', text: 'The tin mines are closing. In Johannesburg a Cornish rock driller earns several times what he did at home, and half the money in some Cornish villages comes by postal order from the Rand.', options: [{ id: 'cornish', label: '🚢 Go out to the Rand', hint: 'Rock drills and miners\' phthisis' }, { id: 'stay', label: '🏠 Stay in Cornwall', hint: '' }], data: { rush: 'rand' } });
    return true;
  }
  return false;
}

function strike(ctx, rng, rush) {
  const { state } = ctx;
  const roll = rng.next();
  if (rush === 'klondike') {
    if (roll < 0.04) return ctx.die(rng.chance(0.5) ? 'Killed in an avalanche on the Chilkoot Pass' : 'Died of scurvy in the Klondike');
    if (roll < 0.1) { ctx.earn(sum(state, 150000), 'Klondike gold'); return ctx.log('You staked a claim on a creek nobody wanted and it paid: a poke of dust, and the steamer home.', '💰', 'milestone'); }
    if (roll < 0.4) { ctx.earn(sum(state, 6000), 'Wages in Dawson'); return ctx.log('Every good creek was staked before you got there. You sawed lumber and hauled for wages in Dawson, and came home with a little.', '🪵', 'info'); }
    ctx.spend(sum(state, 6000), 'A Klondike outfit sold at a loss', { allowDebt: true });
    return ctx.log('You got as far as the lakes, or as far as Dawson, and turned round. Of the hundred thousand who set out, perhaps four thousand found gold. Downriver from Dawson was Moosehide, where the Hän people had moved when the stampede swallowed their fishing camp at the mouth of the Klondike.', '🥶', 'bad');
  }
  if (rush === 'rand') {
    if (roll < 0.04) return ctx.die('Killed in a rock fall in a Rand gold mine');
    ctx.earn(sum(state, 20000), 'Wages on the Rand');
    return ctx.log('The Rand was no place for a man with a pan: the reef ran deep, and the companies owned it. You worked underground as a white miner, over gangs of Black workers paid a tenth of your wage and locked in the compounds at night. The dust settled in your lungs.', '⛏️', 'warn');
  }
  if (roll < 0.05) { ctx.earn(sum(state, 200000), 'California gold'); return ctx.log('You hit a pocket of gold in a ravine: nuggets, enough to go home rich. You were one of the few.', '💰', 'milestone'); }
  if (roll < 0.4) { ctx.earn(sum(state, 15000), 'Gold dust'); return ctx.log('Sixteen dollars a day in dust when it was good, and eggs at a dollar each. You came out a little ahead.', '⛏️', 'info'); }
  ctx.spend(sum(state, 4000), 'Broke at the diggings', { allowDebt: true });
  return ctx.log('You stood in icy water with a pan for a season and found almost nothing. The storekeepers got rich; you sold your shovel to buy your passage.', '🫙', 'bad');
}

/* ------------------------------------------------------------------ */
/* Siberia                                                             */
/* ------------------------------------------------------------------ */

function siberia(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  if (cc(state) !== 'RU' || y < 1906 || y > 1914 || s.siberia || state.character.age < 18 || state.character.age > 50) return false;
  if (['moscow', 'stpetersburg', 'novosibirsk', 'krasnoyarsk', 'vladivostok'].includes(region(state)) || state.people?.wealth === 'upper' || !rng.chance(0.06)) return false;
  s.siberia = { asked: y, home: state.character.regionId };
  ctx.prompt({
    type: 'frontier.siberia', icon: '🚂', title: 'Land Beyond the Urals', text: 'Stolypin\'s Resettlement Administration offers land in Siberia: fifteen desyatinas a man, a cheap fare on the Trans-Siberian in a "Stolypin wagon", a loan for a horse. Your scout came back from the Altai saying the black earth goes on for ever.',
    options: [{ id: 'go', label: '🚂 Resettle in Siberia', hint: 'The steppe past Omsk, or the taiga' }, { id: 'stay', label: '🏡 Stay in the village', hint: '' }],
    data: {},
  });
  return true;
}

/* ------------------------------------------------------------------ */
/* Whose land it was; and the mines after the rush                     */
/* ------------------------------------------------------------------ */

function theirLand(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const st = stateIdOf(state);
  if (c === 'US' && indigenous(state) && WEST.includes(st)) {
    if (st === 'CA' && y >= 1850 && y <= 1865 && once(state, 'californiaGenocide')) {
      ctx.log('The State of California paid for the militias\' expeditions against the tribes, and some towns paid by the head. Under the 1850 Act for the Government and Protection of Indians, a rancher could take your children as "apprentices". Of perhaps 150,000 Native Californians in 1846, about 30,000 were left by 1870.', '🕯️', 'bad');
      ctx.stat('happiness', -20);
      if (rng.chance(0.08)) { ctx.die('Killed by a California militia'); return true; }
      return true;
    }
    if (st === 'MN' && y === 1862 && once(state, 'mankato')) {
      ctx.log('The annuities came late and the traders said let them eat grass. After the war that followed, thirty-eight Dakota men were hanged together at Mankato on 26 December, the largest mass execution in American history; the next spring the Dakota were driven out of Minnesota.', '🕯️', 'bad');
      ctx.stat('happiness', -15);
      return true;
    }
    if (st === 'CO' && y === 1864 && once(state, 'sandCreek')) {
      ctx.log('29 November: Colorado volunteers attacked Black Kettle\'s Cheyenne and Arapaho camp at Sand Creek, under an American flag and a white flag. They killed between 150 and 200, most of them women, children and old people, and paraded the remains in Denver.', '🕯️', 'bad');
      ctx.stat('happiness', -15);
      if (rng.chance(0.05)) { ctx.die('Killed at Sand Creek'); return true; }
      return true;
    }
    if (['MT', 'CO', 'TX', 'WY'].includes(st) && y >= 1876 && y <= 1883 && once(state, 'bison')) {
      ctx.log('The hide hunters shot the herds for leather and left the meat to rot; the army said every dead buffalo was an Indian gone. By 1883 the great herds were gone, and with them the way your people had lived. Hunger drove the bands onto the reservations and the agency ration.', '🦬', 'bad');
      ctx.stat('happiness', -12);
      ctx.stat('health', -5);
      return true;
    }
    if (y === 1890 && once(state, 'woundedKnee')) {
      ctx.log('29 December: at Wounded Knee Creek the Seventh Cavalry opened fire on Big Foot\'s Lakota band while disarming them; some 250 or more were killed, many of them women and children, and buried in a pit. Twenty soldiers were given the Medal of Honor.', '🕯️', 'bad');
      ctx.stat('happiness', -12);
      return true;
    }
  }
  if (c === 'CA' && indigenous(state) && PRAIRIE.includes(st)) {
    if (y === 1876 && once(state, 'treaty6')) {
      ctx.log('At Fort Carlton and Fort Pitt the chiefs signed Treaty 6: reserves of a square mile per family of five, a medicine chest, and help "in the event of famine". The Queen\'s promises were written in English.', '📜', 'info');
      return true;
    }
    if (y >= 1879 && y <= 1884 && once(state, 'prairieHunger')) {
      ctx.log('The buffalo did not come back. Ottawa cut the rations to make the bands settle on the reserves, and the agents held back food from those who would not. People ate their dogs and their horses; many starved.', '🥣', 'bad');
      ctx.stat('health', -10);
      if (rng.chance(0.04)) { ctx.die('Starved on the prairies when the rations were withheld'); return true; }
      return true;
    }
    if (y === 1885 && once(state, 'battleford')) {
      ctx.log('The North-West Resistance: Batoche fell to the militia, Riel was hanged at Regina, and on 27 November eight Cree and Assiniboine men were hanged together at Battleford, their people made to watch. Afterwards the pass system: no one leaves the reserve without the Indian agent\'s written permission.', '🕯️', 'bad');
      ctx.stat('happiness', -15);
      return true;
    }
  }
  if (c === 'AU') {
    const g = groupHere(state);
    if (g === 'chinese' && y === 1855 && once(state, 'landingTax')) {
      ctx.log('Victoria put a £10 tax on every Chinese man landing. Ships put the miners ashore at Robe in South Australia instead, and they walked two hundred and fifty miles and more to the goldfields.', '🥾', 'bad');
      return true;
    }
    if (g === 'chinese' && y === 1861 && once(state, 'lambingFlat')) {
      ctx.log('At Lambing Flat in New South Wales, white miners with a band and a "No Chinese" banner drove the Chinese off the diggings, cut off their pigtails and burned their tents.', '🔥', 'bad');
      ctx.stat('happiness', -10);
      return true;
    }
    if (VICTORIA.includes(region(state)) && y === 1854 && a >= 16 && male(state) && once(state, 'eureka')) {
      ctx.log('3 December 1854: soldiers and police stormed the Eureka Stockade at Ballarat, where diggers had sworn by the Southern Cross to defend their rights against the licence hunts. About thirty were killed; the jury acquitted every rebel tried for treason, and the diggers got the vote.', '✳️', 'info');
      return true;
    }
    if (indigenous(state) && VICTORIA.includes(region(state)) && y >= 1851 && y <= 1860 && once(state, 'goldfieldCountry')) {
      ctx.log('Tens of thousands of diggers poured onto Wathaurong and Dja Dja Wurrung country. The creeks were turned to mud and the game was gone; your people were pushed onto the edges of the diggings and the protectorate stations.', '🏞️', 'bad');
      ctx.stat('happiness', -10);
      return true;
    }
  }
  if (c === 'ZA' && region(state) === 'johannesburg' && a >= 16) {
    if (y === 1922 && once(state, 'randRevolt')) {
      ctx.log('The Rand Revolt: white miners struck against the mine owners\' plans to hire cheaper Black workers, under the banner "Workers of the world, unite and fight for a white South Africa". Smuts sent in artillery and aircraft; more than 150 died.', '💥', 'warn');
      return true;
    }
    if (y === 1946 && africanDescent(state) && male(state) && once(state, 'mineStrike1946')) {
      ctx.log('August 1946: some seventy thousand African mine workers struck for ten shillings a day. The police drove them back down the shafts at bayonet point; at least nine were killed and more than a thousand hurt.', '✊', 'bad');
      return true;
    }
  }
  if (['KZ', 'KG'].includes(c) && y === 1916 && groupHere(state) !== 'white' && a >= 14 && once(state, 'revolt1916')) {
    ctx.log(c === 'KG' ? 'The Tsar\'s decree called up the men for labour behind the front, after the settlers had taken the best pastures. The revolt was crushed by punitive expeditions; tens of thousands of Kyrgyz fled over the mountains to China in winter, and many died on the passes. They call it the Ürkün.' : 'The Tsar\'s decree called up the men for labour behind the front, after the settlers had taken the best pastures. The steppe rose; the punitive expeditions burned the auls.', '🔥', 'bad');
    ctx.stat('happiness', -12);
    if (rng.chance(0.05)) { ctx.die(c === 'KG' ? 'Died fleeing to China in the Ürkün' : 'Killed in the suppression of the 1916 revolt'); return true; }
    return true;
  }
  return false;
}

export const FrontierModule = {
  id: 'frontier',
  order: 14.97,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || pending(state)) return;
    const rng = rngOf(state);
    if (theirLand(ctx, rng) || homesteads(ctx, rng) || gold(ctx, rng)) return;
    siberia(ctx, rng);
  },
  resolvers: {
    homestead(ctx, data, optionId) {
      if (optionId !== 'file') return ctx.log('You let the land go to someone else.', '🏠', 'info');
      startClaim(ctx, data.open, data.acres);
    },
    emigrate(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('You stayed. Some of the neighbours went.', '🏠', 'info');
      try { arrive(ctx, 'CA', { visa: 'resident', reason: 'Homesteading on the prairies' }); } catch { /* */ }
      if (cc(ctx.state) !== 'CA') return ctx.log('You were turned back.', '🚫', 'bad');
      ctx.log('Steerage to Halifax or Quebec, the colonist car of the Canadian Pacific west for four days, then the immigration hall in Winnipeg.', '🚢', 'milestone');
      startClaim(ctx, 'CA', 160);
    },
    gold(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      const rng = rngOf(state, 1);
      if (optionId === 'stay') {
        if (data.rush === 'california' && CALIFORNIA.includes(region(state))) { ctx.earn(sum(state, 12000), 'Selling to the miners'); return ctx.log('You sold flour, shovels and boots to the miners at ten times the price. It was the surest gold in California.', '🏪', 'good'); }
        return ctx.log('You stayed home and read about it in the papers.', '🏠', 'info');
      }
      s.gold = { rush: data.rush, year: yearNow(state) };
      if (state.career?.job) ctx.emit('career:resign', { reason: data.rush === 'klondike' ? 'Gone to the Klondike' : 'Gone to the goldfields' });
      if (optionId === 'cornish') {
        try { arrive(ctx, 'ZA', { visa: 'resident', reason: 'Mining on the Rand' }); } catch { /* */ }
        if (cc(state) !== 'ZA') return ctx.log('You were turned back.', '🚫', 'bad');
        try { changeRegion(ctx, 'johannesburg', 'Three weeks on the Union-Castle line and the train up from the Cape.', { voluntary: true }); } catch { /* */ }
        return strike(ctx, rng, 'rand');
      }
      if (data.rush === 'rand') {
        try { changeRegion(ctx, 'johannesburg', 'You went up to the Rand by ox-wagon.', { voluntary: true }); } catch { /* */ }
        return strike(ctx, rng, 'rand');
      }
      if (data.rush === 'klondike') return strike(ctx, rng, 'klondike');
      // California: the passage, then the diggings.
      const risk = { horn: [0.02, 'Lost at sea rounding Cape Horn'], panama: [0.05, 'Died of fever crossing the Isthmus of Panama'], overland: [0.05, 'Died of cholera on the California Trail'] }[optionId];
      if (risk && rng.chance(risk[0])) return ctx.die(risk[1]);
      if (risk) try { changeRegion(ctx, 'sf', { horn: 'Seven months round the Horn to San Francisco Bay, where the abandoned ships rotted at anchor.', panama: 'Up the Chagres by canoe, over the mountains by mule, and weeks on the Pacific beach waiting for a steamer north.', overland: 'Four months on the trail: the Platte, the Rockies, the desert, the graves by the road.' }[optionId], { voluntary: true }); } catch { /* */ }
      if (birthCountry(state) !== 'US') {
        // The 1850 tax was $20 a month, repealed in 1851; the 1852 tax was $3, and later $4.
        const steep = yearNow(state) <= 1851;
        ctx.spend(sum(state, steep ? 2000 : 400), 'The Foreign Miners\' Tax', { allowDebt: true });
        ctx.log(`The Foreign Miners' Tax: ${steep ? 'twenty' : 'three'} dollars a month to dig, aimed at the Mexicans, Chileans and Chinese, collected by men who kept a cut.`, '🧾', 'bad');
      }
      return strike(ctx, rng, 'california');
    },
    siberia(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'go') return ctx.log('You stayed in the village, on your strips of the commune\'s land.', '🏡', 'info');
      const rng = rngOf(state, 2);
      const to = rng.chance(0.6) ? 'novosibirsk' : 'krasnoyarsk';
      try { changeRegion(ctx, to, 'Six weeks east in a converted goods wagon, the family, the samovar and the plough.', { voluntary: true }); } catch { /* */ }
      ensure(state).siberia.went = yearNow(state);
      // Roughly one settler family in six gave up and walked back.
      if (rng.chance(0.18)) {
        const home = ensure(state).siberia.home;
        if (home) try { changeRegion(ctx, home, 'You came back west, poorer than you left.', { voluntary: true }); } catch { /* */ }
        ctx.stat('happiness', -8);
        return ctx.log('The allotment was swamp and birch scrub, the loan was spent, and the old settlers hired you as a labourer. You were one of the "returners" who trudged back along the railway.', '🥾', 'bad');
      }
      ctx.stat('happiness', 6);
      return ctx.log('Your own land, more than you could plough, beyond the reach of the commune and the landlord. The Kazakh and Buryat herders whose pastures it had been were moved further off.', '🌾', 'good');
    },
  },
};
