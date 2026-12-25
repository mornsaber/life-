/**
 * Farming as a business, through history. Farm.js runs the fields and the books, FarmOfTheDay.js
 * puts the farm in its century (tenure, famine, the Dust Bowl's storms, the tractor, the Grange),
 * LandReform.js follows the great redistributions, FarmPolicy.js pays the subsidies of the day.
 * This layer is the landlord, the bank, the board, the buyer and the hired hand.
 *
 *   Ireland        the Land War (the Land League, October 1879; "boycott", autumn 1880; the
 *                  No-Rent Manifesto, October 1881); Gladstone's 1881 Land Act (the three Fs: fair
 *                  rent fixed in the Land Commission's courts, fixity of tenure, free sale); the
 *                  Ashbourne Act (1885) lending tenants the whole price, repaid by annuity over
 *                  49 years (the 1903 Wyndham Act is FarmOfTheDay's); the 1933 Land Act halving the
 *                  annuities during the Economic War.
 *   Britain        the Agricultural Holdings Act (1883, compensation for improvements); the great
 *                  sale of the estates (1918–21) when sitting tenants bought their farms at the top
 *                  of the market; the Women's Land Army (1939–50); the Agriculture Act (1947):
 *                  security of tenure and guaranteed prices.
 *   The US South   the crop lien and the furnish merchant (1866–1940; the settling-up ledger of a
 *                  Black sharecropper is Unfreedom.js's); the AAA plow-up cheques landlords kept,
 *                  and the Southern Tenant Farmers' Union (Tyronza, Arkansas, July 1934); tractored
 *                  out by the tractor and the mechanical cotton picker (1946–65).
 *   The Dust Bowl  the Soil Conservation Service (April 1935) and the soil conservation
 *                  districts (from 1937); the government's emergency cattle purchase (1934–35).
 *   Foreclosure    the 1920s farm depression and the 1930s: penny auctions and the Farmers'
 *                  Holiday Association (1932–33), the Farm Credit Administration's refinancing
 *                  (1933), Canada's Farmers' Creditors Arrangement Act (1934); the 1980s farm
 *                  crisis (land values falling, Farm Aid in September 1985, Chapter 12 from 1986).
 *   Boards         the Milk Marketing Board (1933–94) and Potato Marketing Board (1934–97), the
 *                  Canadian Wheat Board's single desk (1943–2012), the Australian Wheat Board
 *                  (1939–2008), the wool reserve price (1974–91), the New Zealand Dairy Board
 *                  (1961–2001), India's Operation Flood milk co-operatives (from 1970).
 *   Agribusiness   production contracts with a processor; the buyout and the sale-and-leaseback.
 *   Subsidies      the AAA's plough-up (1933), the CAP's arrival, the butter mountain, milk quotas
 *                  (2 April 1984 to 1 April 2015), the MacSharry set-aside (1992), Freedom to Farm
 *                  (1996), New Zealand's removal of farm subsidies (1984–87).
 *   Labour         the bracero contracts (1942–64; Mexico barred Texas until 1947), the Delano
 *                  grape strike (September 1965) and the union contracts of July 1970.
 *   (The bracero's own side is ContractLabour.js's; the Dust Bowl's storms and the Okie road west are
 *   FarmOfTheDay's and LivingHistory's; co-operative membership is FarmOfTheDay's.)
 *
 * state.farmBiz = { seen: { [id]: year }, annuity: { amount, until } | null, fairRent, quota,
 *                   contract: { crop, until } | null, bracero, refinanced }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { LIVESTOCK, LOAN_RATE, LOAN_YEARS, landPrice, leaseRent, landValue, farmCountry, area } from './Farm.js';
import { CAP_FROM } from './FarmPolicy.js';

const cc = (state) => state.character.countryId ?? 'US';
const stateOf = (state) => REGIONS[state.character.regionId]?.state ?? null;
const rngOf = (state, salt = 0) => new Random(((state.world?.seed ?? 5) * 69621 + state.character.age * 773 + 0x5b1 + salt) >>> 0);
const ensure = (state) => (state.farmBiz ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('farmBiz.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const ask = (ctx, p) => ctx.prompt({ ...p, type: `farmBiz.${p.type}` });
const farming = (state) => Boolean(state.farm?.acres || state.farm?.leased);
const tenant = (state) => Boolean(state.farm?.leased) && !state.farm?.acres;
const rentOf = (state) => Math.round((state.farm?.leased ?? 0) * (leaseRent(state) ?? 0));
const pay = (principal) => Math.round((principal * LOAN_RATE) / (1 - (1 + LOAN_RATE) ** -LOAN_YEARS));
const irish = (state, y) => cc(state) === 'IE' || (stateOf(state) === 'GB-NIR' && y < 1922);
const onCap = (state, y) => CAP_FROM[cc(state)] != null && y >= CAP_FROM[cc(state)] && !(cc(state) === 'GB' && y >= 2021);

const SOUTH = ['AL', 'MS', 'GA', 'LA', 'SC', 'NC', 'AR', 'TN', 'TX'];
const PLAINS = ['KS', 'OK', 'TX', 'CO', 'NM', 'NE'];
const CORN_BELT = ['IA', 'NE', 'MN', 'SD', 'ND', 'KS', 'WI', 'IL', 'MO'];
const BRACERO_STATES = ['CA', 'TX', 'AZ', 'NM', 'CO', 'AR', 'OR', 'WA', 'ID', 'MT', 'MI'];
const PRAIRIES = ['CA-AB', 'CA-SK', 'CA-MB'];

/**
 * Marketing boards and the co-operatives that set the price: [id, countries, from, until,
 * commodities, name, text, end text, where (optional)].
 * Approximation: the Milk Marketing Board here covers all of Britain (Scotland and Northern
 * Ireland had boards of their own); the Wheat Board covers barley from 1943, not 1949.
 */
export const BOARDS = [
  ['mmb', ['GB'], 1933, 1994, ['dairy'], 'the Milk Marketing Board', 'Every dairy farmer sells to the Milk Marketing Board now: one price whatever the distance, the churns collected from the stand at the lane end, the milk cheque every month.', 'The Milk Marketing Board has been wound up. You sell to Milk Marque, or to whichever dairy will pay.'],
  ['pmb', ['GB'], 1934, 1997, ['potatoes'], 'the Potato Marketing Board', 'The Potato Marketing Board sets your quota of acres and buys up the surplus in a glut year.', 'The Potato Marketing Board is gone: potatoes sell at what the merchants pay.'],
  ['cwb', ['CA'], 1943, 2012, ['wheat', 'barley'], 'the Canadian Wheat Board', 'The Canadian Wheat Board sells every bushel of prairie wheat: you deliver to the elevator on the quota in your permit book, take the initial payment, and the final payment comes when the pool closes.', 'The Wheat Board\'s single desk ended on 1 August 2012. You sell your own grain now, to the grain companies.', (s) => PRAIRIES.includes(stateOf(s))],
  ['awb', ['AU'], 1939, 2008, ['wheat'], 'the Australian Wheat Board', 'The Australian Wheat Board takes the whole crop into its pools and sells it abroad.', 'The Wheat Board\'s single desk is gone (2008): any licensed exporter can buy your wheat.'],
  ['wool', ['AU'], 1974, 1991, ['sheep'], 'the wool reserve price', 'The Wool Corporation guarantees a floor price for the clip, and buys what doesn\'t reach it.', 'The wool reserve price scheme collapsed under its stockpile in February 1991. Four million bales in the sheds, and the price has halved.'],
  ['nzdb', ['NZ'], 1961, 2001, ['dairy'], 'the New Zealand Dairy Board', 'The Dairy Board sells all the butter and milk powder abroad; your co-operative dairy company pays out on what it gets.', 'The Dairy Board and the big co-operatives have merged into Fonterra (2001).'],
  ['flood', ['IN'], 1970, 9999, ['dairy'], 'the village milk co-operative', 'Operation Flood has reached the district: a village dairy co-operative on the Anand pattern, milk tested for fat at the collection centre morning and evening, and paid for every ten days.', ''],
];
export const boardsAt = (state, y = yearNow(state)) => BOARDS.filter(([, where, a, b, , , , , pred]) => where.includes(cc(state)) && y >= a && y < b && (!pred || pred(state)));

/** The commodities a farm deals in this year (crop ids, and the herd's kind). */
const dealsIn = (f) => new Set([...(f.fields ?? []).map((x) => x.crop), ...(f.herd?.head ? [f.herd.kind] : [])]);

function boardsTick(ctx, y) {
  const { state } = ctx;
  const f = state.farm;
  const fb = ensure(state);
  const deals = dealsIn(f);
  for (const b of BOARDS) {
    const [id, where, from, until, goods, name, text, end] = b;
    if (!where.includes(cc(state)) || !goods.some((g) => deals.has(g))) continue;
    if (y >= until && fb.seen[id] && !fb.seen[`${id}End`] && end) { fb.seen[`${id}End`] = y; ctx.log(end, '📉', 'info'); continue; }
    if (!boardsAt(state, y).includes(b)) continue;
    if (!fb.seen[id]) { fb.seen[id] = y; ctx.log(text, '🏷️', 'info'); }
    // The pool: in a bad market the board pays out more than the open market would have.
    let top = 0;
    for (const c of f.lastYear?.crops ?? []) if (goods.includes(c.id) && c.price < 1) top += c.base * (1 - c.price) * 0.5;
    if (f.herd?.head && goods.includes(f.herd.kind)) {
      const p = f.prices?.[f.herd.kind] ?? 1;
      if (p < 1) top += f.herd.head * LIVESTOCK[f.herd.kind].revenue * (farmCountry(state)?.prod ?? 1) * (1 - p) * (id === 'wool' ? 0.8 : 0.5);
    }
    if (top > 0) ctx.earn(Math.round(top), `Pool payment from ${name}`);
  }
}

export function farmBizTick(ctx) {
  const { state } = ctx;
  if (!farming(state) || state.farmDay?.collective || state.legal?.incarceration) return;
  const y = yearNow(state);
  const c = cc(state);
  const st = stateOf(state);
  const f = state.farm;
  const fb = ensure(state);
  const rng = rngOf(state);
  const operating = f.mode !== 'rent';

  // ---------- Standing arrangements, paid every year ----------
  if (fb.annuity) {
    if (y >= fb.annuity.until) { fb.annuity = null; ctx.log('The last land annuity is paid. The farm is clear.', '📜', 'milestone'); }
    else {
      if (c === 'IE' && y >= 1933 && !fb.annuity.halved) { fb.annuity.halved = true; fb.annuity.amount = Math.round(fb.annuity.amount / 2); ctx.log('The Land Act of 1933: the government has halved the land annuities, and stopped paying them over to Britain. The Economic War is on; cattle prices have collapsed under the British duties.', '📜', 'info'); }
      ctx.spend(fb.annuity.amount, 'Land annuity (Irish Land Commission)', { allowDebt: true });
    }
  }
  if (fb.fairRent && tenant(state) && irish(state, y)) ctx.earn(Math.round(rentOf(state) * 0.2), 'Fair rent fixed by the Land Commission');
  if (fb.contract) {
    if (y >= fb.contract.until) { ctx.log(`The ${fb.contract.crop} contract with the processor has run out.`, '📝', 'info'); fb.contract = null; }
    else {
      const crop = (f.lastYear?.crops ?? []).find((x) => x.id === fb.contract.crop);
      if (crop && crop.price > 0) {
        const diff = Math.round(crop.revenue / crop.price * 0.97 - crop.revenue);
        if (diff > 0) ctx.earn(diff, 'Contract price over the market');
        else if (diff < 0) ctx.spend(-diff, 'Contract price under the market', { allowDebt: true });
        if (rng.chance(0.1)) { ctx.spend(Math.round(crop.revenue * 0.1), 'A load rejected at the factory gate', { allowDebt: true }); ctx.log('The processor\'s fieldman graded a load out on size and blemish, and it went for stockfeed.', '🚛', 'warn'); }
      }
    }
  }
  if (fb.bracero && operating) {
    if (y >= 1965) { fb.bracero = false; ctx.log('Congress let the Bracero Program lapse at the end of 1964. Next September the Filipino grape pickers walked out at Delano, and Cesar Chavez\'s union walked out with them.', '🍇', 'info'); }
    else if (f.lastYear?.wages) ctx.earn(Math.round(f.lastYear.wages * 0.3), 'Cheaper hands (bracero contracts)');
  }
  if (fb.quota != null && operating) {
    if (y >= 2015) { fb.quota = null; ctx.log('Milk quotas ended on 1 April 2015, after thirty-one years. Produce what you like; the price will tell you if you should.', '🥛', 'info'); }
    else if (f.herd?.kind === 'dairy' && f.herd.head > fb.quota) ctx.spend(Math.round((f.herd.head - fb.quota) * LIVESTOCK.dairy.revenue * (farmCountry(state)?.prod ?? 1) * 0.8), 'Superlevy on milk over quota', { allowDebt: true });
  }
  // The South's crop lien: credit prices at the furnish merchant's store, a lien on the crop to come.
  if (c === 'US' && SOUTH.includes(st) && y >= 1866 && y < 1940 && tenant(state) && f.lastYear?.revenue) {
    ctx.spend(Math.round(f.lastYear.revenue * 0.08), 'The furnish merchant\'s credit prices and interest (crop lien)', { allowDebt: true });
    if (once(state, 'lien')) ctx.log('You signed a crop lien at the store: seed, meal and side meat on credit until the harvest, at "time prices" a third over cash, and the merchant takes the cotton first. A lien means you can\'t take your crop to another buyer.', '📒', 'warn');
  }
  if (operating) boardsTick(ctx, y);
  // The 1980s farm crisis: land falling, interest climbing.
  // Approximation: US farmland fell about a quarter nationally from 1981 to 1987 and nearly 60% in Iowa;
  // the extra interest stands in for variable-rate loans repriced at the early-1980s rates.
  if (c === 'US' && y >= 1981 && y <= 1986 && f.acres) {
    f.valuePerAcre = Math.round(f.valuePerAcre * (CORN_BELT.includes(st) ? 0.86 : 0.93));
    if (f.loan?.balance) ctx.spend(Math.round(f.loan.balance * 0.04), 'Interest at the new rates (the farm crisis)', { allowDebt: true });
    if (once(state, 'crisis80')) ctx.log('The farm crisis: interest rates near twenty per cent, the Soviet grain embargo, and land that was worth a fortune in 1979 falling every year. The bank is calling in loans it begged you to take.', '📉', 'bad');
  }
  if (c === 'US' && y === 1985 && once(state, 'farmAid')) ctx.log('Farm Aid: Willie Nelson, Neil Young and John Mellencamp played Champaign, Illinois, for the family farmer. The money went to hotlines and lawyers for people like your neighbours.', '🎸', 'info');
  if (c === 'NZ' && y >= 1985 && y <= 1987 && f.acres && once(state, 'nzRogernomics')) {
    f.valuePerAcre = Math.round(f.valuePerAcre * 0.75); // Approximation: values fell sharply in 1985–88
    ctx.log('The supplementary minimum prices, the fertiliser subsidy and the cheap loans are gone, all at once. Farm values are falling fast; some farmers are shooting sheep that aren\'t worth the freight to the works.', '🐑', 'bad');
  }

  // ---------- One-off moments of policy ----------
  if (c === 'US' && y === 1933 && once(state, 'aaa')) return ctx.log('The Agricultural Adjustment Act: the government will pay you to grow less. Ten million acres of growing cotton are being ploughed under, and six million young pigs bought up and slaughtered, while the breadlines stretch round the block.', '🏛️', 'info');
  if (c === 'US' && y === 1996 && once(state, 'fairAct')) return ctx.log('Freedom to Farm: no more acreage set aside and no more target prices. Plant what you like, and take a fixed payment that falls each year until it ends in 2002. (It didn\'t end.)', '🏛️', 'info');
  if (CAP_FROM[c] != null && y === CAP_FROM[c] && once(state, 'capJoin')) return ctx.log(c === 'GB' || c === 'IE' || c === 'DK' ? 'Into the Common Market: from now on your prices are set in Brussels at the annual farm price review, and they are higher than they were.' : CAP_FROM[c] === 1962 ? 'The Common Agricultural Policy has begun: one market for farm goods across the Six, and common prices to come, held up by intervention buying.' : 'Into the European Community and its Common Agricultural Policy: guaranteed prices, and grants for the new milking parlour.', '🇪🇺', 'info');
  if (onCap(state, y) && y >= 1980 && y <= 1986 && once(state, 'mountains')) return ctx.log('The butter mountain and the wine lake: the Community is storing a million tonnes of butter it bought to hold the price up, and selling it to the Soviet Union at a loss.', '🧈', 'info');
  if (onCap(state, y) && y >= 1984 && y < 2015 && fb.quota == null && f.herd?.kind === 'dairy' && f.herd.head && !fb.seen.quota) {
    fb.seen.quota = y;
    fb.quota = f.herd.head;
    return ctx.log(`Milk quotas: from 2 April 1984 every dairy farm is allotted what it may produce, on its output in a reference year. Your quota is the milk of ${fb.quota} cows; every litre over pays the superlevy.`, '🥛', 'warn');
  }
  if (onCap(state, y) && y >= 1993 && y <= 1995 && once(state, 'setAside')) return ctx.log('The MacSharry reform: support prices are cut, and the cheque comes per hectare instead. To get it, fifteen per cent of your arable land must lie in set-aside, growing nothing.', '🇪🇺', 'info');

  // ---------- Questions for the year (one at a time) ----------
  if (pending(state)) return;
  const age = state.character.age;
  // Ireland: the Land War and the land courts.
  if (irish(state, y) && tenant(state)) {
    if (y >= 1870 && y <= 1878 && once(state, 'ie1870')) return ctx.log('Gladstone\'s Land Act: a tenant evicted for anything but not paying the rent can claim for disturbance and for the improvements he made. It does nothing about the rent.', '📜', 'info');
    if (y >= 1879 && y <= 1882 && once(state, 'landWar')) {
      return ask(ctx, {
        type: 'landWar', icon: '✊', title: 'The Land League',
        text: `After three wet harvests the rents can't be paid. The Land League is holding meetings at the crossroads: no rent above a fair rent, and nobody to take the farm of an evicted man.${y >= 1880 ? ' In Mayo every servant and labourer walked out on Captain Boycott, and it took a thousand soldiers to guard the men who saved his harvest. His name is a verb now.' : ''}`,
        options: [
          { id: 'strike', label: '✊ Join the League and hold the rent', hint: 'Eviction, if the agent comes with the constabulary' },
          { id: 'pay', label: '💷 Pay the rent', hint: 'At night, quietly: the League calls it grabbing' },
          { id: 'abatement', label: '🎩 Petition the landlord for an abatement' },
        ],
        data: { rent: rentOf(state) },
      });
    }
    if (y >= 1882 && y < 1903 && !fb.fairRent && once(state, 'fairRent')) {
      fb.fairRent = y;
      return ctx.log('The Land Act of 1881: the three Fs, fair rent, fixity of tenure and free sale. You went before the Land Commission\'s sub-commissioners, and the judicial rent they fixed is a fifth below what the agent charged.', '⚖️', 'good');
    }
    if (y >= 1885 && y < 1903 && rng.chance(0.25) && once(state, 'ashbourne')) {
      const annuity = Math.round(rentOf(state) * 0.8);
      return ask(ctx, {
        type: 'ashbourne', icon: '📜', title: 'Buy the Holding?',
        text: `${y < 1891 ? 'Under the Ashbourne Act' : 'Under the land purchase acts'} the landlord will sell and the state will lend you the whole price, to be repaid by an annuity over forty-nine years. It comes to less than the rent.`,
        options: [{ id: 'buy', label: '✍️ Buy', hint: `An annuity of ${area(state, f.leased)}'s rent less a fifth` }, { id: 'no', label: '🏚️ Stay a tenant' }],
        data: { annuity },
      });
    }
  }
  // Britain: the estates and the tenants.
  if (c === 'GB' && st !== 'GB-NIR' && tenant(state)) {
    if (y >= 1883 && y <= 1890 && once(state, 'gb1883')) return ctx.log('The Agricultural Holdings Act: when you leave the farm, the landlord must pay for the drains you dug and the manure you put in the land.', '📜', 'info');
    if (y >= 1918 && y <= 1921 && rng.chance(0.45) && once(state, 'estateSale')) {
      const price = Math.round(f.leased * (landPrice(state) ?? 2000) * 0.8);
      return ask(ctx, {
        type: 'estateSale', icon: '🏰', title: 'The Estate Is Selling',
        text: 'Death duties and the war have done for the estate. The heir is in London and the agent says the farms are to be sold at auction; sitting tenants may buy first, at the valuation. Prices are high, and the bank is lending.',
        options: [{ id: 'buy', label: '🏦 Buy your farm with a mortgage', hint: `About ${Math.round(price * 0.2).toLocaleString()} down` }, { id: 'stay', label: '🤝 Take your chance with the new landlord' }],
        data: { price },
      });
    }
  }
  if (c === 'GB' && y === 1947 && once(state, 'gb1947')) return ctx.log('The Agriculture Act: guaranteed prices fixed every year at the Annual Review, and a tenant who farms well can no longer be put off the land at a year\'s notice.', '📜', 'good');
  if (c === 'GB' && y >= 1939 && y <= 1950 && operating && (f.lastYear?.wages ?? 0) > 0) {
    ctx.earn(Math.round(f.lastYear.wages * 0.25), 'Land Girls (the Women\'s Land Army)');
    if (once(state, 'landArmy')) return ctx.log('Two Land Girls from the city have come to the farm: green jumpers, breeches, blisters in a week. The War Ag committee has ordered the old pasture ploughed for wheat.', '👒', 'info');
  }
  // The US South: the plow-up cheques, the union, and the tractor.
  if (c === 'US' && SOUTH.includes(st) && tenant(state) && f.leased <= 60) {
    if (y >= 1934 && y <= 1936 && once(state, 'stfu')) {
      return ask(ctx, {
        type: 'stfu', icon: '🪧', title: 'The Tenants\' Union',
        text: 'The landlord took the government\'s cotton plow-up cheque, kept your share of it, and is turning families off to collect for their acres too. In a schoolhouse at night, white and Black tenants together are signing up for the Southern Tenant Farmers\' Union.',
        options: [{ id: 'join', label: '🪧 Sign up', hint: 'Night riders have shot into union meetings' }, { id: 'no', label: '🤐 Keep your head down' }],
        data: {},
      });
    }
    if (y >= 1946 && y <= 1965 && rng.chance(0.15) && once(state, 'tractoredOut')) {
      return ask(ctx, {
        type: 'tractoredOut', icon: '🚜', title: 'Tractored Out',
        text: `The landlord has bought ${y >= 1950 ? 'a mechanical cotton picker and two tractors' : 'tractors'}. One man on a tractor does what twelve families did, and he doesn't need a house. Your place is to be pushed in and ploughed over.`,
        options: [{ id: 'town', label: '🏙️ Go to town for work' }, { id: 'day', label: '🧺 Stay on as day labour, chopping cotton', hint: 'A few dollars a day in the season' }],
        data: {},
      });
    }
  }
  // The Dust Bowl: the soil conservation man, the cattle buyer.
  if (c === 'US' && PLAINS.includes(st) && y >= 1934 && y <= 1940 && operating) {
    if (y <= 1935 && f.herd?.head && once(state, 'cattleBuy')) {
      return ask(ctx, {
        type: 'cattleBuy', icon: '🐄', title: 'The Government Cattle Buyer',
        text: 'The drought relief man is buying cattle: a few dollars a head for stock that will starve before spring. The ones too weak to ship are shot in the pasture and buried in a trench.',
        options: [{ id: 'sell', label: '🐄 Sell half the herd to the government' }, { id: 'keep', label: '🌾 Keep them and buy feed' }],
        data: { head: f.herd.head },
      });
    }
    if (y >= 1935 && !f.practices?.cover && once(state, 'scs')) {
      return ask(ctx, {
        type: 'scs', icon: '🌱', title: 'The Soil Conservation Man',
        text: 'The Soil Conservation Service has a demonstration farm in the county: contour ploughing, strip cropping, listing against the wind and grass on the worst of it. The county is voting on a soil conservation district.',
        options: [{ id: 'join', label: '🌱 Farm on the contour' }, { id: 'no', label: '🙅 Farm it as your father did' }],
        data: {},
      });
    }
  }
  // Foreclosure: the 1920s, the 1930s, the 1980s.
  const crisis = (c === 'US' && ((y >= 1921 && y <= 1939) || (y >= 1980 && y <= 1987))) || (c === 'CA' && y >= 1930 && y <= 1939);
  if (crisis && f.acres && f.loan?.balance && state.finances.cash < f.loan.payment) {
    const era = y >= 1980 ? '80s' : '30s';
    if (once(state, `foreclose${era}`)) {
      const options = [];
      if (c === 'US' && y >= 1933 && y <= 1939) options.push({ id: 'fca', label: '🏛️ Refinance through the Federal Land Bank', hint: 'The Farm Credit Administration scales the debt down' });
      if (c === 'CA' && y >= 1934) options.push({ id: 'fcaa', label: '⚖️ Apply under the Farmers\' Creditors Arrangement Act', hint: 'A board can cut the debt' });
      if (c === 'US' && y >= 1932 && y <= 1933 && CORN_BELT.includes(st)) options.push({ id: 'penny', label: '🪙 Send word to the neighbours', hint: 'A penny auction', tone: 'danger' });
      if (y >= 1987) options.push({ id: 'ch12', label: '⚖️ File under Chapter 12', hint: 'Bankruptcy for family farmers: keep farming under a court plan' });
      else if (y >= 1980) options.push({ id: 'fmha', label: '🏛️ Ask the FmHA to restructure the loan', hint: 'Months of paperwork, no promises' });
      options.push({ id: 'rentBack', label: '🪧 Let the bank take it, and rent it back' });
      return ask(ctx, {
        type: 'foreclose', icon: '🏦', title: 'Notice of Foreclosure',
        text: y >= 1980 ? `${farmCountry(state).lender} has written: the operating loan won't be renewed, and with land worth half what it was, the farm doesn't cover the mortgage. The sale is set for the courthouse steps.` : `The bank can't wait any longer${y >= 1930 ? ': it is failing itself' : ''}. The notice of a sheriff's sale is nailed to the barn door.`,
        options, data: { era },
      });
    }
  }
  // Agribusiness: the processor's contract, the buyer.
  const contractFrom = c === 'US' ? 1955 : ['GB', 'FR', 'DE', 'NL', 'IE', 'DK', 'CA', 'AU', 'NZ'].includes(c) ? 1965 : 1985;
  const specialty = (f.fields ?? []).find((x) => ['vegetables', 'potatoes'].includes(x.crop));
  if (operating && specialty && !fb.contract && y >= contractFrom && rng.chance(0.12) && once(state, `contract${Math.floor(y / 10)}`)) {
    const buyer = specialty.crop === 'potatoes' ? (y >= 1960 ? 'a crisp and frozen-chip maker' : 'a potato merchant') : (y >= 1950 ? 'a frozen-food company' : 'the canning factory');
    return ask(ctx, {
      type: 'contract', icon: '📝', title: 'A Grower\'s Contract',
      text: `The fieldman from ${buyer} wants your ${specialty.crop} for five years: their variety, their spray programme, their harvest date, and a fixed price per ton whatever the market does. They grade at the factory gate.`,
      options: [{ id: 'sign', label: '✍️ Sign for five years' }, { id: 'no', label: '🙅 Sell on the open market' }],
      data: { crop: specialty.crop },
    });
  }
  const buyoutFrom = c === 'US' ? 1970 : ['GB', 'AU', 'NZ', 'CA'].includes(c) ? 1980 : ['BR', 'AR', 'UA', 'RO', 'ZA'].includes(c) ? 2008 : null;
  if (buyoutFrom && y >= buyoutFrom && f.acres >= 300 && age >= 40 && rng.chance(0.06) && once(state, 'buyout')) {
    const who = y >= 2008 ? 'a farmland investment fund' : y >= 1985 ? 'an agribusiness company' : 'an insurance company\'s farm-management arm';
    const worth = landValue(state);
    return ask(ctx, {
      type: 'buyout', icon: '💼', title: 'An Offer for the Land',
      text: `A man from ${who} drove out in a clean car. They want the land, all of it, at a fifth over valuation; or they'll buy it and lease it straight back to you, so you farm it as before and pay rent.`,
      options: [{ id: 'sell', label: '💰 Sell it all', hint: `≈${Math.round(worth * 1.2).toLocaleString()}` }, { id: 'leaseback', label: '🔁 Sell and lease it back' }, { id: 'no', label: '🏡 Not for sale' }],
      data: { worth },
    });
  }
  // Labour: the bracero contracts and the grape strike.
  if (c === 'US' && BRACERO_STATES.includes(st) && y >= 1942 && y <= 1964 && !(st === 'TX' && y < 1947) && operating && (f.lastYear?.hands ?? 0) >= 1 && !fb.bracero && once(state, 'bracero')) {
    return ask(ctx, {
      type: 'bracero', icon: '🧑‍🌾', title: 'Braceros',
      text: 'The growers\' association can get you Mexican contract men for the season: the government brings them up, you house them, and they go back when the harvest is in. The wage is set low, and nobody local will work for it.',
      options: [{ id: 'hire', label: '🧑‍🌾 Put in for braceros' }, { id: 'no', label: '🙅 Hire local hands' }],
      data: {},
    });
  }
  if (c === 'US' && st === 'CA' && y >= 1966 && y <= 1970 && operating && (f.fields ?? []).some((x) => x.crop === 'vineyard') && once(state, 'grapes')) {
    return ask(ctx, {
      type: 'grapes', icon: '🍇', title: 'The Grape Boycott',
      text: 'Chavez\'s farm workers\' union has the grape boycott in every supermarket in the country: don\'t buy grapes without the union eagle. Your crew wants a contract, a hiring hall and the short-handled hoe gone.',
      options: [{ id: 'sign', label: '🦅 Sign with the union' }, { id: 'no', label: '🚫 Hold out with the other growers' }],
      data: {},
    });
  }
}

export const FarmBusinessModule = {
  id: 'farmBiz',
  order: 47.6,
  onAgeUp(ctx) {
    if (ctx.state.character.age >= 16 && ctx.state.farm) farmBizTick(ctx);
  },
  resolvers: {
    landWar(ctx, data, optionId) {
      const { state } = ctx;
      const f = state.farm;
      if (optionId === 'pay') { ctx.stat('stress', 5); return ctx.log('You paid, after dark. Somebody saw; your neighbours don\'t greet you at Mass now.', '💷', 'warn'); }
      if (optionId === 'abatement') {
        if (rngOf(state, 1).chance(0.5)) { ctx.earn(Math.round(data.rent * 0.15), 'Rent abatement'); return ctx.log('The landlord allowed fifteen per cent off the half-year\'s rent. Others got nothing.', '🎩', 'good'); }
        return ctx.log('The agent read the petition and put it in the fire.', '🎩', 'warn');
      }
      if (rngOf(state, 2).chance(0.3)) {
        if (f) f.leased = 0;
        ctx.stat('happiness', -15);
        ctx.stat('stress', 15);
        return ctx.log('The sheriff came with the agent, the emergency men and forty of the constabulary. They put the family out on the road and knocked the roof in with a battering ram. The League built you a wooden hut on a neighbour\'s land.', '🏚️', 'bad');
      }
      ctx.earn(Math.round(data.rent * 0.25), 'The rent the League held back');
      ctx.stat('happiness', 4);
      ctx.log('You held the rent. In the end the agent took what the League offered, a quarter below the old rent, rather than face an empty townland.', '✊', 'good');
    },
    ashbourne(ctx, data, optionId) {
      const { state } = ctx;
      const f = state.farm;
      if (optionId === 'no' || !f?.leased) return ctx.log('You stayed a tenant, paying the judicial rent.', '🏚️', 'info');
      f.acres = (f.acres ?? 0) + f.leased;
      f.valuePerAcre ||= landPrice(state) ?? 1000;
      f.leased = 0;
      ensure(state).annuity = { amount: data.annuity, until: yearNow(state) + 49 };
      ctx.stat('happiness', 10);
      ctx.log('You signed the purchase agreement. The land is yours, and the annuity is less than the rent was.', '📜', 'milestone');
    },
    estateSale(ctx, data, optionId) {
      const { state } = ctx;
      const f = state.farm;
      if (optionId === 'stay' || !f?.leased) return ctx.log('A dealer from the town bought the farm at the auction. The rent went up at Michaelmas.', '🤝', 'warn');
      const down = Math.round(data.price * 0.2);
      if (!ctx.spend(down, 'Deposit on the farm')) return ctx.log('You couldn\'t find the deposit. The farm went under the hammer, to a man from the town.', '🏰', 'warn');
      const principal = data.price - down + (f.loan?.balance ?? 0);
      f.loan = { balance: principal, payment: pay(principal), rate: LOAN_RATE };
      f.acres = (f.acres ?? 0) + f.leased;
      f.valuePerAcre = Math.round(data.price / f.leased);
      f.leased = 0;
      ctx.log('You bought the farm at the valuation. Then in 1921 the Corn Production Act was repealed, prices halved, and you were paying a boom-time mortgage out of a slump.', '🏦', 'milestone');
    },
    stfu(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You stayed out of it. Some of the families who joined were on the road by Christmas.', '🤐', 'muted');
      ctx.stat('stress', 10);
      if (rngOf(state, 3).chance(0.35)) {
        if (state.farm) state.farm.leased = 0;
        return ctx.log('The riding boss came the next week: your family was put off the place. You camped with the other evicted families by the highway, and the newspapers came to take pictures.', '🪧', 'bad');
      }
      ctx.stat('happiness', 4);
      ctx.log('You joined the union. At the meetings a Black preacher and a white sharecropper share the platform; that alone is enough to bring the sheriff.', '🪧', 'good');
    },
    tractoredOut(ctx, _data, optionId) {
      const { state } = ctx;
      if (state.farm) state.farm.leased = 0;
      ctx.stat('happiness', -8);
      if (optionId === 'day') { ctx.earn(ctx.today(6000), 'Day labour in the cotton', { informal: true }); return ctx.log('You moved to a shack at the edge of town and rode the truck out to the fields for day work, chopping and picking what the machine missed.', '🧺', 'warn'); }
      ctx.log('You loaded the furniture on a borrowed truck and went to town. The house you lived in was pushed into a ditch and burned.', '🏙️', 'warn');
    },
    cattleBuy(ctx, data, optionId) {
      const { state } = ctx;
      const f = state.farm;
      if (optionId === 'keep' || !f?.herd) { if (f?.lastYear?.revenue) ctx.spend(Math.round(f.lastYear.revenue * 0.1), 'Feed hauled in for the cattle', { allowDebt: true }); return ctx.log('You kept the herd and hauled in feed you couldn\'t afford. The thin ones died anyway in March.', '🌾', 'warn'); }
      const sold = Math.ceil(data.head / 2);
      f.herd.head = Math.max(0, f.herd.head - sold);
      ctx.earn(Math.round(sold * LIVESTOCK[f.herd.kind].value * 0.15), 'The government cattle purchase');
      ctx.stat('happiness', -4);
      ctx.log(`You sold ${sold} head to the government. The men from the relief shot the weakest in the draw behind the house.`, '🐄', 'warn');
    },
    scs(ctx, _data, optionId) {
      const f = ctx.state.farm;
      if (optionId === 'no') return ctx.log('You kept ploughing straight up and down, as everyone always had.', '🙅', 'muted');
      if (f?.practices) f.practices.cover = true;
      ctx.log('You laid out the fields on the contour, put the blow-land into grass and planted a windbreak. When the wind came the next spring, your soil stayed home.', '🌱', 'good');
    },
    foreclose(ctx, _data, optionId) {
      const { state } = ctx;
      const f = state.farm;
      if (!f?.acres || !f.loan) return;
      const rng = rngOf(state, 4);
      if (optionId === 'fca' || optionId === 'fcaa' || optionId === 'fmha' || optionId === 'ch12') {
        const ok = optionId === 'ch12' ? 0.75 : optionId === 'fmha' ? 0.45 : 0.7;
        if (rng.chance(ok)) {
          const cut = optionId === 'fca' ? 0.2 : optionId === 'fcaa' ? 0.3 : 0.25;
          f.loan.balance = Math.round(f.loan.balance * (1 - cut));
          f.loan.payment = pay(f.loan.balance);
          ensure(state).refinanced = yearNow(state);
          ctx.stat('stress', 8);
          return ctx.log({ fca: 'The Federal Land Bank took over the mortgage: the debt scaled down, the interest lower, and thirty years to pay. You kept the farm.', fcaa: 'The Board of Review cut the debt by a third. You kept the farm.', fmha: 'After six months of forms, the FmHA restructured the loan. You kept the farm, on a budget a county supervisor signs off.', ch12: 'The bankruptcy judge confirmed your Chapter 12 plan: the mortgage written down to what the land is worth. You keep farming.' }[optionId], '🏛️', 'good');
        }
        ctx.log('The application was turned down.', '🏛️', 'bad');
      }
      if (optionId === 'penny') {
        ctx.stat('stress', 12);
        f.loan = null;
        return ctx.log('On sale day two hundred neighbours stood in the yard, and a rope hung from the windmill. Nobody bid but them: the farm, the stock and the machinery went for a few dollars, and they handed it all back to you. The bank wrote off the rest.', '🪙', 'milestone');
      }
      const sale = Math.round(landValue(state) * 0.7);
      const surplus = Math.max(0, sale - f.loan.balance);
      if (surplus) ctx.earn(surplus, 'What was left from the foreclosure sale');
      f.leased = (f.leased ?? 0) + f.acres;
      f.acres = 0;
      f.loan = null;
      ctx.stat('happiness', -15);
      ctx.stat('stress', 15);
      ctx.log('The farm was sold on the courthouse steps. The bank owns it now; you farm it as their tenant, on the land your family owned.', '🪧', 'bad');
    },
    contract(ctx, data, optionId) {
      if (optionId === 'no') return ctx.log('You kept selling on the open market, for better or worse.', '🙅', 'muted');
      ensure(ctx.state).contract = { crop: data.crop, until: yearNow(ctx.state) + 5 };
      ctx.log(`You signed a five-year ${data.crop} contract. The fieldman will be round to tell you when to spray.`, '📝', 'finance');
    },
    buyout(ctx, data, optionId) {
      const { state } = ctx;
      const f = state.farm;
      if (optionId === 'no' || !f?.acres) return ctx.log('You told him the land wasn\'t for sale. He left his card.', '🏡', 'info');
      const owed = f.loan?.balance ?? 0;
      const price = Math.round(data.worth * (optionId === 'sell' ? 1.2 : 1.15));
      state.finances.cash += price - owed;
      f.loan = null;
      if (optionId === 'leaseback') {
        f.leased = (f.leased ?? 0) + f.acres;
        f.acres = 0;
        return ctx.log(`You sold the land for $${price.toLocaleString()} and signed the lease. Same fields, same tractor; a rent cheque to a fund every year now.`, '🔁', 'finance');
      }
      f.acres = 0;
      f.leased = 0;
      f.mode = 'operate';
      ctx.log(`You sold the farm for $${price.toLocaleString()}. The sale of the machinery drew the whole district; within a year the house was let to strangers.`, '💰', 'milestone');
    },
    bracero(ctx, _data, optionId) {
      if (optionId === 'no') return ctx.log('You kept to local hands, and paid what they asked.', '🙅', 'muted');
      ensure(ctx.state).bracero = true;
      ctx.log('The braceros came up on the bus from the reception centre: forty men to a bunkhouse, a cook, and a contract in a language half the foremen couldn\'t read.', '🧑‍🌾', 'info');
    },
    grapes(ctx, _data, optionId) {
      const f = ctx.state.farm;
      if (optionId === 'sign') { if (f?.lastYear?.wages) ctx.spend(Math.round(f.lastYear.wages * 0.15), 'The union contract'); return ctx.log('You signed with the union: a wage rise, a health plan, a hiring hall and the union eagle on your boxes. The supermarkets took your grapes again.', '🦅', 'good'); }
      if (f?.lastYear?.revenue) ctx.spend(Math.round(f.lastYear.revenue * 0.1), 'Grapes unsold in the boycott', { allowDebt: true });
      ctx.log('You held out. The grapes sat in cold storage while the boycott held. In July 1970 the Delano growers signed anyway.', '🚫', 'warn');
    },
  },
};
