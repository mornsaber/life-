/**
 * Industry at the top: your own industrial concern — a colliery, a mill, a steelworks, a shipyard,
 * an oil company, a motor works, an airline, a bank.
 *
 *   found      where the industry is (or be the first, once the know-how and the ground are there);
 *              half on credit if you like. In a colony, a concession: cheap to get, rich to work,
 *              and at risk when the colony goes free.
 *   the year   profits follow the industry's health in the model; a cartel lifts prices (and draws
 *              the trust-busters where antitrust is aggressive); subsidies help; strikes, disasters
 *              and depletion hurt
 *   owners' choices  expand, cut wages (and risk a strike), join a cartel, lobby the government
 *              (the model's government weighs it when deciding tariffs and support), or sell
 *   the state  a nationalisation law takes your concern for government compensation; a colony's
 *              independence may take it for nothing
 *   the plant  ages: after fifteen years the machines are worn and the seams worked out, and the
 *              margin falls until you modernise (new plant, new shafts)
 *   the house  how you treat the workforce — hard masters, fair wages, or a model village with
 *              cottages and a school (fewer strikes, a thinner margin)
 *   events     disasters at hazardous works, war orders while the country fights, a rival's
 *              takeover bid; float shares on the exchange to take money out
 *
 * state.concerns = [{ id, industry, name, capital, debt, value, workers, since, plant, style, ownerPct,
 *                     cartel, colonial, lastProfit, lastWhy }]
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow, colonialHere } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { REGIONS } from '../life/Regions.js';
import { netWorth } from '../../core/State.js';
import { INDUSTRIES, industryHealth, industryHere, industryShare, emergent, techKnown } from './IndustryEngine.js';
import { endowment } from './IndustryData.js';
import { unionsLawful } from './Sync.js';
import { stateShare } from '../world/Ownership.js';
import { levelValue } from '../politics/Laws.js';

/** What you can found, by industry: its name, what it costs (today's money) and how many it employs per million. */
export const CONCERN_KINDS = {
  coal: { name: 'a colliery', cost: 2e6 }, metalMining: { name: 'a mining company', cost: 3e6 }, textiles: { name: 'a cotton mill', cost: 1e6 },
  ironSteel: { name: 'an ironworks', later: ['steel', 'a steelworks'], cost: 5e6 }, engineering: { name: 'an engineering works', cost: 2e6 }, shipbuilding: { name: 'a shipyard', cost: 4e6 },
  shipping: { name: 'a shipping line', cost: 3e6 }, whaling: { name: 'a whaling fleet', cost: 6e5 }, fishing: { name: 'a trawler fleet', cost: 8e5 }, timber: { name: 'a timber concern', cost: 8e5 },
  oilGas: { name: 'an oil company', cost: 6e6 }, chemicals: { name: 'a chemical works', cost: 4e6 }, pharma: { name: 'a drug company', cost: 5e6 }, automobile: { name: 'a motor works', cost: 8e6 },
  aerospace: { name: 'an aircraft company', cost: 1.2e7 }, electronics: { name: 'an electrical company', cost: 4e6 }, software: { name: 'a software company', cost: 1e6 },
  railways: { name: 'a railway company', cost: 1e7 }, airlines: { name: 'an airline', cost: 1.2e7 }, power: { name: 'an electricity company', cost: 6e6 }, telecom: { name: 'a telephone company', cost: 5e6 },
  plantation: { name: 'a plantation company', cost: 5e5 }, renewables: { name: 'a wind and solar developer', cost: 3e6 }, media: { name: 'a newspaper and film company', cost: 2e6 },
  retail: { name: 'a department store chain', cost: 2e6 }, tourism: { name: 'a hotel group', cost: 2e6 }, banking: { name: 'a bank', cost: 3e6 },
};
const cc = (state) => state.character?.countryId ?? 'US';
/** What the firm is called: the founder's name, the way such firms were named. */
const FIRM = {
  coal: (n) => `${n} Collieries`, metalMining: (n) => `${n} Mining`, textiles: (n) => `${n} Mills`, ironSteel: (n, s) => `${n} ${s.steel ? 'Steel' : 'Iron Works'}`, engineering: (n) => `${n} Engineering`,
  shipbuilding: (n) => `${n} & Co., Shipbuilders`, shipping: (n) => `the ${n} Line`, whaling: (n) => `${n} Whaling`, fishing: (n) => `${n} Trawlers`, timber: (n) => `${n} Timber`,
  oilGas: (n) => `${n} Petroleum`, chemicals: (n) => `${n} Chemicals`, pharma: (n) => `${n} Laboratories`, automobile: (n) => `${n} Motors`, aerospace: (n) => `${n} Aircraft`,
  electronics: (n) => `${n} Electric`, software: (n) => `${n} Software`, railways: (n, s) => `the ${s.town} Railway`, airlines: (n) => `${n} Airways`, power: (n, s) => `the ${s.town} Electric Light Company`,
  telecom: (n, s) => `the ${s.town} Telephone Company`, plantation: (n) => `the ${n} Estates`, renewables: (n) => `${n} Renewables`, media: (n, s) => `the ${s.town} Herald Company`,
  retail: (n) => `${n}'s`, tourism: (n) => `${n} Hotels`, banking: (n) => `${n}'s Bank`,
};
/** What goes wrong, by trade. */
const DISASTER = {
  coal: 'Firedamp exploded in the deep workings', metalMining: 'The roof of a stope came down', shipbuilding: 'A staging collapsed on the slipway', whaling: 'A boat was stove in by a whale and a ship lost in the ice',
  fishing: 'Two trawlers went down in a gale', chemicals: 'A reactor vessel exploded', oilGas: 'A well blew out and caught fire', ironSteel: 'A furnace burst and the molten metal ran',
  railways: 'Two trains met head-on on the single line', textiles: 'Fire swept the spinning floors', timber: 'A log drive jammed and broke', aerospace: 'A prototype crashed on its test flight',
};
const town = (state) => (REGIONS[state.character.regionId]?.name ?? 'the town').split(',')[0];
const rngOf = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 7349 + state.character.age * 211 + salt) >>> 0);
const concerns = (state) => (state.concerns ??= []);
// Heavy industry is capital-hungry: a colliery for seven hundred men cost a fortune in its day.
const SCALE = 5;
const costOf = (state, id) => Math.round(CONCERN_KINDS[id].cost * SCALE * Math.min(2, priceLevel(state)));
const kindName = (state, id) => { const k = CONCERN_KINDS[id]; return k.later && techKnown(state, k.later[0]) ? k.later[1] : k.name; };

/** What you could found here and now: [id, cost, pioneer?]. */
export function foundable(state) {
  if (!emergent(state) || !state.industry?.c?.[cc(state)] || state.character.age < 21) return [];
  return Object.keys(CONCERN_KINDS).filter((id) => {
    const I = INDUSTRIES[id];
    if (I.resource && endowment(cc(state), I.resource) <= 0) return false;
    if (!I.tech.every((t) => techKnown(state, t))) return false;
    return true;
  }).map((id) => [id, costOf(state, id), !industryHere(state, id) || industryShare(state, id) < 0.004]);
}
const SECTOR = (id) => INDUSTRIES[id].sector;
/** The country you live in is fighting a war (inlined: world/War.js pulls in the military engine). */
const atWarHere = (state) => { const w = state.world?.wars?.[cc(state)]; return Boolean(w && w.phase !== 'ceasefire'); };
/** Trades that live on war orders. */
export const WAR_TRADES = new Set(['ironSteel', 'engineering', 'shipbuilding', 'chemicals', 'automobile', 'aerospace', 'electronics', 'coal', 'oilGas', 'textiles']);
/** How you treat the workforce. */
export const STYLES = {
  hard: { label: 'Hard masters', icon: '🎩', margin: 0.015, strikes: 1.6, desc: 'Low wages, long hours: a fatter margin, angrier men' },
  fair: { label: 'Fair wages', icon: '⚖️', margin: 0, strikes: 1, desc: 'The going rate' },
  model: { label: 'A model village', icon: '🏡', margin: -0.015, strikes: 0.3, desc: 'Cottages, a school, a reading room: loyal hands, a thinner margin' },
};
/** Years the plant runs before it wears (or the seams give out). */
const PLANT_LIFE = 15;
export const plantAge = (state, c) => yearNow(state) - (c.plant ?? c.since);
const wearOf = (state, c) => Math.min(0.08, Math.max(0, plantAge(state, c) - PLANT_LIFE) * 0.004);
export const modernCost = (c) => Math.round(c.capital * 0.3);
const share = (c) => c.ownerPct ?? 1;
/**
 * What drives a concern's margin this year: [label, delta][] (the UI shows these as the reasons).
 */
export function marginParts(state, c) {
  const I = INDUSTRIES[c.industry];
  const y = yearNow(state);
  const h = industryHealth(state, c.industry);
  const parts = [['The trade', 0.08 + 0.22 * h]];
  if (c.cartel) parts.push(['The cartel', 0.05]);
  if (state.industry?.c?.[cc(state)]?.subsidies?.[c.industry]) parts.push(['Government subsidy', 0.03]);
  if (c.colonial) parts.push(['Colonial concession', 0.06]);
  if (c.wageCut === y - 1 || c.wageCut === y) parts.push(['Wage cut', 0.02]);
  if (unionsLawful(state) && I.union) parts.push(['Union rates', -I.union * 0.015]);
  const st = STYLES[c.style ?? 'fair'];
  if (st.margin) parts.push([st.label, st.margin]);
  const wear = wearOf(state, c);
  if (wear) parts.push([I.kind === 'extract' ? 'Worked-out ground' : 'Worn-out plant', -wear]);
  if (atWarHere(state) && WAR_TRADES.has(c.industry)) parts.push(['War orders', 0.06]);
  return parts;
}

export const ConcernsModule = {
  id: 'concerns',
  order: 31.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    const list = state.concerns;
    if (!list?.length) return;
    const rng = rngOf(state, 0xc0);
    const y = yearNow(state);
    for (const c of [...list]) {
      const I = INDUSTRIES[c.industry];
      // Nationalised: taken for government compensation.
      if (SECTOR(c.industry) && stateShare(state, SECTOR(c.industry)) >= 1) {
        const pay = Math.round(Math.max(0, c.value - c.debt) * 0.8);
        if (pay > 0) ctx.earn(pay, 'Compensation for nationalisation', {});
        state.concerns = state.concerns.filter((x) => x !== c);
        ctx.log(`${c.name} was nationalised. You were paid in government stock: about four-fifths of what it was worth.`, '🏛️', 'warn');
        continue;
      }
      // A concession in a colony that has gone free.
      if (c.colonial && !colonialHere(state)) {
        c.colonial = false;
        if (rng.chance(0.5)) { state.concerns = state.concerns.filter((x) => x !== c); ctx.log(`The new government took over ${c.name}, the concession and everything on it, without a penny.`, '🏳️', 'bad'); continue; }
        ctx.log(`The new government let you keep ${c.name}, on new terms and new taxes.`, '🏳️', 'info');
      }
      // The year: the industry's health, a cartel, a subsidy, the wage bill.
      const h = industryHealth(state, c.industry);
      const parts = marginParts(state, c);
      const margin = parts.reduce((s, [, d]) => s + d, 0);
      const profit = Math.round(c.capital * margin * rng.float(0.7, 1.3));
      const interest = Math.round(c.debt * 0.06);
      // Shareholders take their part of the profit; the debt is the company's.
      const net = Math.round((profit - interest) * share(c));
      c.lastProfit = net;
      c.lastWhy = parts.map(([k, d]) => [k, Math.round(d * 1000) / 10]);
      if (net >= 0) ctx.earn(net, `${c.name} profits`, {}); else state.finances.cash += net;
      // Pay down the bank from the works' own cash flow in a good year.
      if (c.debt > 0 && profit > interest) c.debt = Math.max(0, c.debt - Math.round((profit - interest) * 0.25));
      c.value = Math.max(0, Math.round(c.capital * (1 + h * 0.6 + (c.cartel ? 0.1 : 0) - wearOf(state, c) * 3)));
      if (atWarHere(state) && WAR_TRADES.has(c.industry) && !c.warOrders) { c.warOrders = true; ctx.log(`The War Office placed orders with ${c.name}. The works run day and night.`, '🎖️', 'good'); }
      if (!atWarHere(state)) c.warOrders = false;
      if (plantAge(state, c) === PLANT_LIFE + 1) ctx.log(`The plant at ${c.name} is wearing out: ${I.kind === 'extract' ? 'the best ground is worked out' : 'rivals have newer machines'}. Modernise, or watch the margin fall.`, '🏚️', 'warn');
      // The trust-busters.
      if (c.cartel && levelValue(state, 'antitrust', 'federal', cc(state) === 'US' ? null : cc(state)) === 'aggressive' && rng.chance(0.3)) {
        c.cartel = false;
        const fine = Math.round(c.capital * 0.05);
        state.finances.cash -= fine;
        ctx.log(`The competition authorities broke up the ${I.name.toLowerCase()} cartel and fined ${c.name}.`, '⚖️', 'warn');
      }
      // A strike at your works.
      const grievance = h < -0.2 || c.wageCut === y - 1 || c.grievance === y - 1 || (c.style === 'hard' && rng.chance(0.3));
      if (unionsLawful(state) && I.union >= 0.5 && grievance && rng.chance(0.2 * STYLES[c.style ?? 'fair'].strikes) && !state.prompts.some((p) => p.type === 'concerns.strike')) {
        ctx.prompt({ type: 'concerns.strike', icon: '✊', title: `A Strike at ${c.name}`, text: `${c.workers.toLocaleString()} of your workers have come out${c.wageCut === y - 1 ? ' against the wage cut' : ''}. The pickets are at the gate.`, data: { id: c.id }, options: [
          { id: 'concede', label: '🤝 Meet their demands', hint: 'Dearer wages; back to work' },
          { id: 'lockout', label: '🔒 Lock them out', hint: 'Starve them back; lose a season' },
          { id: 'blacklegs', label: '🚂 Bring in blacklegs', hint: 'Trouble at the gates' },
        ] });
      }
      // A disaster at a hazardous works: more likely in old plant.
      if ((I.hazard ?? 0) >= 0.5 && rng.chance(0.025 * (wearOf(state, c) ? 2 : 1)) && !state.prompts.some((p) => p.type === 'concerns.disaster')) {
        const dead = Math.max(2, Math.round(c.workers * rng.float(0.005, 0.03)));
        ctx.prompt({ type: 'concerns.disaster', icon: '💥', title: `Disaster at ${c.name}`, text: `${DISASTER[c.industry] ?? 'An explosion tore through the works'}. ${dead} men are dead. The town is waiting to hear what you will do.`, data: { id: c.id, dead }, options: [
          { id: 'compensate', label: '🕯️ Pay the widows and rebuild safer', hint: `About ${Math.round(c.capital * 0.04 / 1000).toLocaleString()} thousand` },
          { id: 'inquiry', label: '📜 Let the inquiry blame the men', hint: 'Cheap now; bitter later' },
        ] });
      }
      // A rival's bid for the firm.
      if (c.value > 0 && plantAge(state, c) >= 3 && rng.chance(0.04) && !state.prompts.some((p) => p.type === 'concerns.bid')) {
        const offer = Math.round(Math.max(0, c.value - c.debt) * share(c) * rng.float(1.15, 1.45));
        ctx.prompt({ type: 'concerns.bid', icon: '💼', title: `A Bid for ${c.name}`, text: `A rival group offers ${Math.round(offer / 1000).toLocaleString()} thousand for your holding in ${c.name}: well above what it is worth on the books.`, data: { id: c.id, offer }, options: [
          { id: 'accept', label: '🤝 Take the money' },
          { id: 'refuse', label: '🙅 Not for sale' },
        ] });
      }
      // Depletion and decline: worth little in a dying trade.
      if (h < -0.6 && rng.chance(0.15)) ctx.log(`${c.name} is losing money in a dying trade. Its value is falling every year.`, '📉', 'warn');
    }
  },
  actions: {
    /** Found a concern. */
    found(ctx, arg) {
      const { state } = ctx;
      const id = typeof arg === 'object' ? arg?.kind : arg;
      const row = foundable(state).find(([k]) => k === id);
      if (!row) return ctx.toast('Not here, not now.', 'warn');
      const [, cost, pioneer] = row;
      const colonial = Boolean(colonialHere(state)) && INDUSTRIES[id].kind === 'extract';
      const price = Math.round(cost * (colonial ? 0.5 : 1));
      const debt = Math.max(0, Math.round(price - state.finances.cash * 0.9));
      if (debt > price * 0.5) return ctx.toast('You need at least half the money: the banks lend the rest.', 'warn');
      state.finances.cash -= price - debt;
      const surname = state.character.lastName ?? state.character.firstName;
      const name = (FIRM[id] ?? ((n) => `${n} & Co.`))(surname, { town: town(state), steel: techKnown(state, 'steel') });
      const c = { id: `c${yearNow(state)}${concerns(state).length}`, industry: id, name, capital: price, debt, value: price, workers: Math.max(8, Math.round((CONCERN_KINDS[id].cost / 1e6) * 350 * (0.3 + INDUSTRIES[id].labor))), since: yearNow(state), plant: yearNow(state), style: 'fair', ownerPct: 1, cartel: false, colonial, pioneer, lastProfit: 0 };
      concerns(state).push(c);
      ctx.log(`You founded ${kindName(state, id)}: ${c.name}${pioneer ? ', the first of its kind in the country' : ''}${colonial ? ', on a concession from the colonial government' : ''}. ${c.workers.toLocaleString()} people work for you${debt ? `, and you owe the bank ${Math.round(debt / 1000).toLocaleString()} thousand` : ''}.`, '🏭', 'milestone');
    },
    /** Expand: a quarter more capacity, paid in cash. */
    expand(ctx, id) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === id);
      if (!c) return;
      const add = Math.round(c.capital * 0.25);
      if (state.finances.cash < add) return ctx.toast('Not enough money to expand.', 'warn');
      state.finances.cash -= add; c.capital += add; c.workers = Math.round(c.workers * 1.25);
      ctx.log(`You expanded ${c.name}: new plant, ${c.workers.toLocaleString()} on the books.`, '🏗️', 'good');
    },
    /** Cut wages: profits now, trouble later. */
    cutWages(ctx, id) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === id);
      if (!c) return;
      c.wageCut = yearNow(state);
      ctx.log(`You cut wages at ${c.name} by a tenth.`, '✂️', 'warn');
    },
    /** Join (or leave) the trade's cartel. */
    cartel(ctx, id) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === id);
      if (!c) return;
      c.cartel = !c.cartel;
      const ind = state.industry?.c?.[cc(state)];
      if (ind) ind.cartels = concerns(state).filter((x) => x.cartel).length;
      ctx.log(c.cartel ? `You agreed prices and quotas with the other ${INDUSTRIES[c.industry].name.toLowerCase()} firms over dinner. Nothing was written down.` : `You left the cartel and cut your prices.`, c.cartel ? '🤝' : '📉', 'info');
    },
    /** Lobby the government for your trade: tariffs and support (the model's government weighs it). */
    lobby(ctx, id) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === id);
      if (!c || state.yearly?.['concerns.lobby']) return ctx.toast('You have lobbied this year.', 'warn');
      (state.yearly ??= {})['concerns.lobby'] = 1;
      const cost = Math.round(c.capital * 0.01);
      state.finances.cash -= cost;
      const ind = state.industry?.c?.[cc(state)];
      if (ind) ind.lobby = { industry: c.industry, year: yearNow(state) };
      ctx.log(`You took ministers to dinner and paid for a pamphlet on the ruin of the ${INDUSTRIES[c.industry].name.toLowerCase()} trade. The government is listening.`, '🎩', 'info');
    },
    /** Modernise: new machinery, new shafts — the plant is young again and a tenth bigger. */
    modernise(ctx, id) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === id);
      if (!c) return;
      const cost = modernCost(c);
      if (state.finances.cash < cost * 0.5) return ctx.toast('You need half the cost in hand; the bank lends the rest.', 'warn');
      const cash = Math.min(cost, Math.round(state.finances.cash * 0.9));
      state.finances.cash -= cash; c.debt += cost - cash;
      c.capital += Math.round(cost * 0.35); c.plant = yearNow(state);
      ctx.log(`You modernised ${c.name}: ${INDUSTRIES[c.industry].kind === 'extract' ? 'new shafts sunk and new ground opened' : 'the old machines out, the newest in'}.`, '🛠️', 'good');
    },
    /** How the house treats its workforce. */
    setStyle(ctx, arg) {
      const { state } = ctx;
      const [id, style] = String(arg).split(':');
      const c = concerns(state).find((x) => x.id === id);
      if (!c || !STYLES[style]) return;
      c.style = style;
      if (style === 'model') { const cost = Math.round(c.capital * 0.03); state.finances.cash -= cost; ctx.log(`You built cottages, a school and a reading room for the families at ${c.name}.`, '🏡', 'good'); }
      else ctx.log(style === 'hard' ? `You told the managers at ${c.name} to get more out of the men for less.` : `${c.name} pays the going rate.`, STYLES[style].icon, 'info');
    },
    /** Float: sell two-fifths of the company to the public on the exchange. */
    float(ctx, id) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === id);
      if (!c || share(c) < 1) return ctx.toast('Already quoted on the exchange.', 'warn');
      const raised = Math.round(Math.max(0, c.value - c.debt) * 0.4 * 0.95);
      if (raised <= 0) return ctx.toast('No one will buy shares in a company that owes more than it is worth.', 'warn');
      c.ownerPct = 0.6;
      ctx.earn(raised, `Flotation of ${c.name}`, {});
      ctx.log(`${c.name} was floated on the exchange. You kept three-fifths and a seat at the head of the board.`, '📈', 'milestone');
    },
    /** Sell the concern. */
    sell(ctx, id) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === id);
      if (!c) return;
      const net = Math.max(0, Math.round((c.value - c.debt) * share(c)));
      ctx.earn(net, `Sale of ${c.name}`, {});
      state.concerns = state.concerns.filter((x) => x !== c);
      ctx.log(`You sold ${c.name}.`, '🤝', 'info');
    },
  },
  resolvers: {
    strike(ctx, data, optionId) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === data.id);
      if (!c) return;
      const rng = rngOf(state, 0x57);
      if (optionId === 'concede') { c.capital = Math.round(c.capital * 0.97); return ctx.log(`You met the strikers' terms at ${c.name}. The works reopened on Monday.`, '🤝', 'info'); }
      if (optionId === 'lockout') {
        const lost = Math.round(Math.max(0, c.lastProfit) * 0.5);
        state.finances.cash -= lost;
        return ctx.log(rng.chance(0.6) ? `You locked them out for three months. Hunger sent them back on your terms.` : `You locked them out; they held out longer than you, and you settled in the end.`, '🔒', 'warn');
      }
      ctx.stat('stress', 6);
      c.grievance = yearNow(state);
      ctx.log(rng.chance(0.4) ? `The blacklegs came in under police escort. There was a riot at the gates and a man was killed; the newspapers called it a massacre.` : `The blacklegs broke the strike. The town will hate your name for a generation.`, '🚂', 'bad');
    },
    disaster(ctx, data, optionId) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === data.id);
      if (!c) return;
      if (optionId === 'compensate') {
        const cost = Math.round(c.capital * 0.04);
        state.finances.cash -= cost;
        c.plant = Math.max(c.plant ?? c.since, yearNow(state) - PLANT_LIFE);
        return ctx.log(`You paid the widows and put in the safety works the inspectors asked for. The town buried its dead and went back to work.`, '🕯️', 'info');
      }
      c.grievance = yearNow(state);
      ctx.stat('stress', 4);
      ctx.log(`The inquiry found the men had broken the rules. No one believed it, least of all the men.`, '📜', 'bad');
    },
    bid(ctx, data, optionId) {
      const { state } = ctx;
      const c = concerns(state).find((x) => x.id === data.id);
      if (!c || optionId !== 'accept') return ctx.log(`You turned down the bid for ${c?.name ?? 'the firm'}.`, '🙅', 'info');
      ctx.earn(data.offer, `Sale of ${c.name}`, {});
      state.concerns = state.concerns.filter((x) => x !== c);
      ctx.log(`You sold ${c.name} to the rival group.`, '🤝', 'milestone');
    },
  },
};
export const concernsEquity = (state) => (state.concerns ?? []).reduce((s, c) => s + Math.max(0, (c.value ?? 0) - (c.debt ?? 0)) * (c.ownerPct ?? 1), 0);
export { netWorth, clamp };
