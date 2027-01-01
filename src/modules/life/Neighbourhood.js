/**
 * The place you live changes around you.
 *
 *   The trend    each neighbourhood drifts: up (new cafés, rising rents, old neighbours priced
 *                out) or down (shuttered shops, more crime). Owners feel it in what the house
 *                is worth; renters in the rent.
 *   Moments      the corner shop closing, a community centre opening, a block party, a petition
 *                about a tower block or a bus route.
 *   The association  the residents' association: join, and you can stand for chair — the local
 *                    voice the council listens to (a little).
 *
 * state.neighbourhood = { [regionId]: { trend, member, chair, since } }
 */
import { Random, clamp } from '../../core/Random.js';
import { housingStatus } from '../realestate/HousingEngine.js';
import { priceLevel } from '../world/Countries.js';
import { yearNow } from '../world/Eras.js';
import { ccOf, SOVIET, EAST_AFRICA, SOUTH_ASIA, NORTH_AMERICA } from './PromptFlavour.js';

const sideRng = (state) => new Random(((state.world?.seed ?? 1) * 70001 + state.character.age * 919 + 0x7a6) >>> 0);
const local = (state, n) => Math.round(n * priceLevel(state));
export function neighbourhoodOf(state) {
  const id = state.character.regionId;
  return state.neighbourhood?.[id] ?? { trend: 0, member: false, chair: false };
}
const ensure = (state) => { state.neighbourhood ??= {}; return (state.neighbourhood[state.character.regionId] ??= { trend: 0, member: false, chair: false, since: state.character.age }); };
export const trendLabel = (t) => (t >= 0.5 ? 'gentrifying fast' : t >= 0.2 ? 'on the up' : t <= -0.5 ? 'in decline' : t <= -0.2 ? 'going downhill' : 'steady');

export const MOMENTS = [
  { id: 'shop', when: (n) => n.trend > 0.2, title: 'The Corner Shop Is Closing', text: (s) => `The family that has run the shop on the corner for thirty years is going: the new rent is triple, and ${yearNow(s) >= 1995 ? 'a juice bar' : yearNow(s) >= 1960 ? 'a boutique' : 'a branch of one of the big grocers'} has taken the lease.`, options: () => [{ id: 'petition', label: '✍️ Start a petition to save it' }, { id: 'loyal', label: '🛒 Shop there every day until the end' }, { id: 'shrug', label: '🤷 That\'s the way of things' }] },
  { id: 'centre', when: () => true, title: (s) => hallOf(s).title, text: (s) => hallOf(s).text, options: (s) => [{ id: 'campaign', label: hallOf(s).work, hint: 'Evenings for a year' }, { id: 'give', label: '🪙 Give money, not evenings' }, { id: 'skip', label: '🛋️ Someone else will' }] },
  { id: 'party', when: () => true, title: (s) => (yearNow(s) < 1950 ? 'The Street Feast' : 'The Block Party'), text: (s) => (yearNow(s) < 1950 ? 'The street wants to lay tables end to end for a feast in the summer, with music after.' : 'Someone has suggested closing the street for a party in the summer.'), options: (s) => [{ id: 'host', label: '🎉 Help run it', hint: yearNow(s) >= 1980 ? 'A barbecue, a bouncy castle, a road-closure form' : 'Tables, bunting and a lot of cooking' }, { id: 'attend', label: '🍔 Just turn up' }, { id: 'skip', label: '🚪 Keep your door shut that day' }] },
  { id: 'crime', when: (n) => n.trend < -0.2, title: 'Things Are Getting Worse', text: (s) => `Two burglaries on your street this month${yearNow(s) >= 1900 ? ', and the streetlight outside has been broken since spring' : ', and nobody walks out after dark'}.`, options: () => [{ id: 'watch', label: '🔦 Start a neighbourhood watch' }, { id: 'council', label: '📞 Badger the authorities' }, { id: 'move', label: '🚚 Start thinking about moving', hint: 'From the Move tab' }] },
  { id: 'tower', when: (n) => n.trend > 0, title: 'The Development', text: (s) => towerOf(s).text, options: (s) => towerOf(s).options },
];

/** The hall the neighbourhood might get, by era and country. */
function hallOf(s) {
  const y = yearNow(s), c = ccOf(s);
  if (SOVIET.includes(c) && y >= 1925 && y < 1991) return { title: 'A House of Culture', text: 'The district is to get a House of Culture, with a cinema, a library and clubs for the children, and volunteers are wanted for the Saturday subbotniks to build it.', work: '🧱 Turn out for the subbotniks' };
  if (EAST_AFRICA.includes(c) && y >= 1963) return { title: 'A Harambee for the Hall', text: 'The chief has called a harambee: if everyone gives what they can, the community will have its own hall.', work: '📣 Organise the harambee' };
  if (SOUTH_ASIA.includes(c) && y >= 1950) return { title: 'A Community Hall', text: 'The panchayat will build a community hall if the people of the ward give their labour.', work: '🧱 Organise the labour' };
  if (y < 1914) return { title: 'A Reading Room', text: 'There is talk of a reading room and institute for the working people of the district, if the street will subscribe to it.', work: '📣 Go door to door for subscriptions' };
  const us = NORTH_AMERICA.includes(c);
  return { title: us ? 'A Community Center' : 'A Community Centre', text: `The ${us ? 'city' : 'council'} will fund a community ${us ? 'center' : 'centre'} if residents show they want one.`, work: '📣 Organise the residents' };
}

/** The building going up, by era and country. */
function towerOf(s) {
  const y = yearNow(s), c = ccOf(s);
  if (SOVIET.includes(c) && y >= 1957 && y < 1991) return { text: 'Five-storey blocks of flats are going up where the old wooden houses stood: hot water, a bathroom, a kitchen of your own.', options: [{ id: 'support', label: '🏗️ Welcome it — people need homes' }, { id: 'terms', label: '📝 Get your name on the housing list' }, { id: 'shrug', label: '🤷 Nobody asked you anyway' }] };
  if (y < 1945) return { text: 'A builder has bought the field at the end of the street, where the children play, to put up two long rows of houses.', options: [{ id: 'support', label: '🏗️ Support it — people need homes' }, { id: 'terms', label: '🌳 Ask him to leave a green for the children' }, { id: 'oppose', label: '🙅 Get up a protest against it' }] };
  return { text: 'A developer wants to build a 20-storey block where the car park is: 300 flats, 30 of them "affordable".', options: [{ id: 'support', label: '🏗️ Support it — people need homes' }, { id: 'terms', label: '📝 Push for more of it to be affordable' }, { id: 'oppose', label: '🙅 Oppose it at the planning meeting' }] };
}

export function neighbourhoodTick(main) {
  const { state } = main;
  if (state.character.age < 16 || state.legal?.incarceration) return;
  const status = housingStatus(state);
  if (!['owner', 'renting'].includes(status)) return;
  const rng = sideRng(state);
  const n = ensure(state);
  // The drift: slow, with momentum, nudged by the economy.
  const econ = state.economy?.phase === 'recession' ? -0.05 : state.economy?.phase === 'peak' ? 0.04 : 0.01;
  n.trend = Math.round(clamp(n.trend * 0.85 + rng.float(-0.12, 0.14) + econ + (n.chair ? 0.02 : 0), -1, 1) * 100) / 100 + 0;
  if (Math.abs(n.trend) >= 0.3) {
    const id = state.character.regionId;
    if (state.housing?.market?.[id] != null) state.housing.market[id] = Math.round(state.housing.market[id] * (1 + n.trend * 0.02) * 1000) / 1000;
    if (status === 'renting' && n.trend >= 0.3 && state.housing.rental && rng.chance(0.4)) {
      const rise = Math.round(state.housing.rental.rent * rng.float(0.05, 0.15));
      state.housing.rental.rent += rise;
      main.log(`The neighbourhood is ${trendLabel(n.trend)}: your landlord put the rent up by $${rise.toLocaleString()} a month.`, '🏙️', 'warn');
    }
  }
  // (0.24, not 0.3: worded for every era now, fewer moments are dropped as anachronisms; the rate seen stays where it was.)
  if (!rng.chance(0.24)) return;
  // The residents' association, if you've not been asked.
  if (!n.member && !n.asked && rng.chance(0.3)) {
    n.asked = true;
    return main.prompt({ type: 'neighbourhood.event', icon: '🏘️', title: 'The Residents\' Association', text: 'A neighbour knocks with a clipboard: the residents\' association needs members, and its chair is retiring.', data: { id: 'assoc' }, options: [
      { id: 'join', label: '🙋 Join' }, { id: 'chair', label: '🗳️ Join, and stand for chair', hint: 'Meetings, emails, the council\'s ear' }, { id: 'no', label: '🙅 No thanks' },
    ] });
  }
  const pool = MOMENTS.filter((m) => m.when(n));
  const m = rng.pick(pool);
  const title = typeof m.title === 'function' ? m.title(state) : m.title;
  main.prompt({ type: 'neighbourhood.event', icon: '🏘️', title, text: `${m.text(state)}\nThe neighbourhood is ${trendLabel(n.trend)}.`, data: { id: m.id }, options: m.options(state) });
}

export const NeighbourhoodResolvers = {
  event(ctx, data, optionId) {
    const { state, rng } = ctx;
    const n = ensure(state);
    const voice = n.chair ? 0.25 : n.member ? 0.1 : 0;
    switch (`${data.id}:${optionId}`) {
      case 'assoc:join': n.member = true; return ctx.log('You joined the residents\' association. The first meeting was about bins.', '🏘️', 'info');
      case 'assoc:chair': n.member = true; if (rng.chance(0.6)) { n.chair = true; ctx.stat('stress', 4); return ctx.log('Unopposed, you became chair of the residents\' association.', '🗳️', 'good'); } return ctx.log('You stood for chair and lost by four votes to the woman from number 12.', '🗳️', 'info');
      case 'assoc:no': return undefined;
      case 'shop:petition': if (rng.chance(0.25 + voice)) { ctx.stat('happiness', 5); return ctx.log('Three hundred signatures and a story in the local paper: the landlord blinked. The shop stays, for now.', '✍️', 'good'); } return ctx.log('The petition got 300 signatures. The shop closed anyway.', '✍️', 'warn');
      case 'shop:loyal': ctx.spend(local(state, 120), 'The corner shop'); ctx.stat('happiness', 2); if (rng.chance(0.15 + voice)) return ctx.log('Enough of you kept coming that the family stayed, in a smaller corner of the shop.', '🛒', 'good'); return ctx.log('You were there on the last day. They gave you the old sign off the wall.', '🛒', 'info');
      case 'centre:give': ctx.spend(local(state, 200), 'Community hall fund'); if (rng.chance(0.3 + voice)) { n.trend += 0.03; ctx.stat('happiness', 3); return ctx.log('The hall went up. Your name is on the list of subscribers by the door.', '🏛️', 'good'); } return ctx.log('You gave what you could. The money sat in the fund while the talking went on.', '🏛️', 'info');
      case 'party:skip': return ctx.log('You kept your door shut through the party. The street noticed.', '🚪', 'muted');
      case 'tower:terms': if (rng.chance(0.35 + voice)) { n.trend += 0.02; ctx.stat('happiness', 3); return ctx.log(SOVIET.includes(ccOf(state)) ? 'Your name went on the list. It was a long list.' : 'The plans came back with more of what you asked for. Not all of it.', '📝', 'good'); } return ctx.log('You asked. The plans went ahead as they were.', '📝', 'info');
      case 'tower:shrug': return ctx.log('The blocks went up around you, one a season.', '🏗️', 'muted');
      case 'shop:shrug': return ctx.log('The new place opened in the spring.', '🏪', 'muted');
      case 'centre:campaign': ctx.stat('stress', 3); if (rng.chance(0.4 + voice)) { n.trend += 0.05; ctx.stat('happiness', 6); return ctx.log('The community centre opened with a ribbon, a brass band and your name in the mayor\'s speech.', '🏛️', 'good'); } return ctx.log('A year of meetings; the council spent the money elsewhere.', '🏛️', 'warn');
      case 'centre:skip': return undefined;
      case 'party:host': ctx.spend(local(state, 150), 'Block party'); ctx.stat('happiness', 5); return ctx.log('The street party went on until midnight. You know everyone\'s name now.', '🎉', 'good');
      case 'party:attend': ctx.stat('happiness', 2); return ctx.log(yearNow(ctx.state) >= 1950 ? 'Good burgers.' : 'Good food, and a song at the end of it.', '🍔', 'info');
      case 'crime:watch': n.trend += 0.05; return ctx.log(yearNow(state) >= 2012 ? 'A WhatsApp group, a few stickers in windows and a lot more eyes on the street.' : yearNow(state) >= 1980 ? 'A rota, a few stickers in windows and a lot more eyes on the street.' : 'A rota of men walking the street at night, and a lot more eyes on it.', '🔦', 'good');
      case 'crime:council': if (rng.chance(0.3 + voice)) { n.trend += 0.05; return ctx.log(`After your fifth ${yearNow(state) >= 2000 ? 'email' : 'letter'}, they fixed the lights and sent a patrol.`, '📞', 'good'); } return ctx.log('The council acknowledged your complaint.', '📞', 'muted');
      case 'crime:move': return ctx.log('You started looking at other neighbourhoods.', '🚚', 'info');
      case 'tower:support': n.trend += 0.03; return ctx.log('You spoke for the development. Some neighbours stopped saying hello.', '🏗️', 'info');
      case 'tower:oppose': if (rng.chance(0.3 + voice)) return ctx.log('The planning committee turned it down. The car park stays a car park.', '🙅', 'info'); return ctx.log('It was approved. The cranes arrived in the autumn.', '🏗️', 'info');
      default: return undefined;
    }
  },
};

export const NeighbourhoodModule = { id: 'neighbourhood', order: 21.5, onAgeUp: neighbourhoodTick, resolvers: NeighbourhoodResolvers };
