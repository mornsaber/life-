/**
 * Housing history: the laws, estates and fights that decided where ordinary people lived.
 * (Names of homes, slum clearance and gentrification: HomesOfTheDay.js. Rent control, lodgers,
 * new towns, kommunalkas, danchi, chawls and the HDB: HousingOfTheDay.js. Redlined mortgages:
 * MortgageSystem.js. The Right to Buy listing: PropertyMarket.js.)
 *
 *   Tenements     New York's dumbbell tenements and the Tenement House Act of 1901.
 *   Covenants     US deeds barring sale to Black families (1910s–1948); Shelley v. Kraemer (1948)
 *                 made them unenforceable; the HOLC's red-shaded maps (1935–40); the Fair Housing
 *                 Act (1968).
 *   Suburbs       Levittown and the post-war tract (1947–60), closed to Black buyers; blockbusting
 *                 and white flight (1950–75).
 *   Council homes Britain's Addison and Wheatley Acts (1919, 1924): a council cottage estate;
 *                 Vienna's Gemeindebau (Karl-Marx-Hof 1930, shelled February 1934).
 *   Towers        British council tower blocks (1955–79), Ronan Point (16 May 1968) and the
 *                 demolitions; American high-rise projects, Pruitt–Igoe dynamited (1972), HOPE VI
 *                 (1992+); Grenfell Tower (14 June 2017) and the cladding crisis after it.
 *   Squatting     Britain 1946 (army camps) and 1968–2012, the Dutch krakers to 2010, West Berlin
 *                 1979–84, New York's Lower East Side 1975–2002.
 *
 * state.housingHistory = { seen: {id: year}, log: [{ y, icon, text }], tower, projects, covenant }
 * Its own random stream, so the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { africanDescent, ancestryOf } from '../people/Ancestry.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { RENT_CONTROL, HousingEngine, housingStatus } from './HousingEngine.js';
import { priceOf, tierRent, rightToBuy } from './PropertyMarket.js';
import { isMarried } from '../people/People.js';
import './HousingOfTheDay.js'; // sets RENT_CONTROL.fn first; the squat rule below wraps it

const cc = (state) => state.character?.countryId ?? 'US';
const rid = (state) => state.character?.regionId;
const region = (state) => REGIONS[rid(state)];
const isCity = (state) => { const r = region(state); return Boolean(r) && !['Rural', 'Small town'].includes(r.type); };
const bigCity = (state) => isCity(state) && region(state).size !== 'small' && region(state).size !== 'medium';
const hrng = (state) => {
  const hh = state.housingHistory;
  hh.seed = ((hh.seed ?? (((state.world?.seed ?? 11) * 2654435761) ^ 0x4a7c) >>> 0) * 1664525 + 1013904223) >>> 0;
  return new Random(hh.seed);
};
const primary = (state) => state.housing.properties.find((p) => p.use === 'primary') ?? null;
const renting = (state, tiers) => { const r = state.housing.rental; return Boolean(r) && !r.posted && (!tiers || tiers.includes(r.tier)); };

/** Squatting: where and when it was tolerated (a civil matter, or legal for empty buildings). */
export function squatScene(state, y = yearNow(state)) {
  const c = cc(state), id = rid(state);
  if (c === 'GB' && y === 1946) return { place: 'an empty army camp', note: 'Forty thousand people have moved into empty army camps this summer; the councils are turning on the water.', risk: 0.15 };
  // England and Wales made squatting a home a crime from 1 September 2012 (LASPO 2012, s.144).
  if (c === 'GB' && y >= 1968 && y < 2012 && bigCity(state)) return { place: 'an empty council flat', note: 'Whole streets stand empty waiting for the bulldozer; squatting is a civil matter, not a crime.', risk: 0.2 };
  // The Netherlands banned kraken from 1 October 2010 (Wet kraken en leegstand).
  if (c === 'NL' && y >= 1965 && y < 2010 && isCity(state)) return { place: 'an empty canal house', note: 'A building empty for a year may be squatted: the krakers break in, put in a bed, a table and a chair; once they live there, only a court can put them out.', risk: 0.1 };
  if (c === 'DE' && id === 'berlin' && y >= 1979 && y < 1985) return { place: 'an empty tenement in Kreuzberg', note: 'The Senate is letting old Kreuzberg rot for a redevelopment that never comes; the Instandbesetzer move in and fix the roofs.', risk: 0.3 };
  if (c === 'US' && id === 'nyc' && y >= 1975 && y < 2002) return { place: 'an abandoned building on the Lower East Side', note: 'The city owns thousands of abandoned buildings, taken for back taxes; squatters fix them up with salvaged wood.', risk: 0.2 };
  return null;
}
/** The last year squatting a home was tolerated, before a law made it a crime here. */
const SQUAT_ENDS = { GB: 2012, NL: 2010 };

// A squat pays no rent: the rent law of its day (HousingOfTheDay.js) applies to everyone else.
const before = RENT_CONTROL.fn;
RENT_CONTROL.fn = (state, rental, renewed) => (rental?.squat ? 0 : before ? before(state, rental, renewed) : renewed);

/** One-off happenings, in order: each runs at most once a life. */
const EVENTS = [
  // ── New York's tenements ──
  { id: 'dumbbell', icon: '🏚️', when: (s, y) => cc(s) === 'US' && rid(s) === 'nyc' && y >= 1879 && y < 1901 && renting(s, ['roommates', 'apartment']), p: 0.35,
    text: 'Your tenement is a dumbbell building: four flats a floor, the inner rooms lit only by an airshaft that carries the neighbours\' noise and the smell of the privies in the yard.' },
  { id: 'tenementAct', icon: '🪟', when: (s, y) => cc(s) === 'US' && rid(s) === 'nyc' && y >= 1901 && y < 1906 && renting(s, ['roommates', 'apartment']), p: 1,
    text: 'The Tenement House Act of 1901: no more airshaft buildings; old tenements must cut a window into every dark room and fit a water closet for every two families. Your landlord grumbles and puts in the toilets.', effect: (ctx) => ctx.stat('health', 2) },
  // ── Racial covenants, redlining and the law that ended them (US) ──
  { id: 'covenantBarred', icon: '📜', when: (s, y) => cc(s) === 'US' && y >= 1917 && y < 1948 && africanDescent(s) && isCity(s) && !primary(s), p: 0.12,
    text: 'The house you wanted to rent has a restrictive covenant in its deed: "no part of said property shall be sold, leased or occupied by any person not of the Caucasian race." The neighbours\' association would take you to court.', effect: (ctx) => ctx.stat('happiness', -4) },
  { id: 'holcMap', icon: '🗺️', when: (s, y) => cc(s) === 'US' && y >= 1935 && y < 1941 && africanDescent(s) && isCity(s), p: 0.2,
    text: 'The Home Owners\' Loan Corporation has mapped your city for the banks. Your neighbourhood is shaded red, graded "hazardous" because Black families live there: no bank will lend on a house on your street.' },
  { id: 'covenantDeed', icon: '📜', when: (s, y) => cc(s) === 'US' && y >= 1920 && y < 1948 && ancestryOf(s) === 'white' && primary(s) && isCity(s), p: 0.25,
    text: 'Your deed carries a racial covenant, like most new deeds in town: the house may never be sold or let to a Black family.', effect: (ctx) => { ctx.state.housingHistory.covenant = true; } },
  { id: 'shelley', icon: '⚖️', when: (s, y) => cc(s) === 'US' && y >= 1948 && y < 1950 && (s.housingHistory.covenant || s.housingHistory.seen.covenantBarred || s.housingHistory.seen.holcMap), p: 1,
    text: (s) => (s.housingHistory.covenant ? 'In Shelley v. Kraemer the Supreme Court has ruled that no court may enforce a racial covenant. The clause is still printed in your deed, a dead letter.' : 'In Shelley v. Kraemer the Supreme Court has ruled that no court may enforce a racial covenant. The realtors and the banks can still say no.') },
  { id: 'fairHousing', icon: '🏘️', when: (s, y) => cc(s) === 'US' && y >= 1968 && statuteIn(s, 'fairHousing', 'US') && africanDescent(s) && s.character.age >= 25, p: 1,
    text: (s) => `The Fair Housing Act${yearNow(s) === 1968 ? ', signed a week after Dr. King was killed,' : ''} makes it illegal to refuse to sell, rent or lend to you because of your race.` },
  // ── Britain's council estates between the wars ──
  { id: 'councilCottage', icon: '🏡', ask: (ctx) => {
    ctx.prompt({
      type: 'housingHistory.council', icon: '🏡', title: 'A Council House',
      text: 'Your name has come up on the council\'s list. Under the new Housing Acts it is building cottage estates on the edge of town: a parlour, three bedrooms, a bath in the scullery and a garden, for a rent you can just afford. It\'s a long tram ride to work.',
      options: [{ id: 'go', label: '🏡 Take the council house', hint: 'Lower rent, a garden, a bath' }, { id: 'stay', label: '🏙️ Stay near work' }],
    });
  }, when: (s, y) => cc(s) === 'GB' && y >= 1920 && y < 1940 && isCity(s) && renting(s, ['roommates', 'apartment']) && s.character.age >= 21 && s.character.age < 45, p: 0.07 },
  // ── Vienna's Gemeindebau ──
  { id: 'karlMarxHof', icon: '🏛️', when: (s, y) => cc(s) === 'AT' && rid(s) === 'vienna' && y >= 1930 && y < 1934 && renting(s, ['subsidized']), p: 1,
    text: 'The Karl-Marx-Hof has opened in Heiligenstadt: a kilometre of council flats with laundries, baths, a library and kindergartens round green courtyards, paid for by Red Vienna\'s housing tax.' },
  { id: 'february1934', icon: '💥', when: (s, y) => cc(s) === 'AT' && rid(s) === 'vienna' && y === 1934, p: 1,
    text: 'February: the Social Democrats\' Schutzbund rose against Dollfuss, and the army shelled the Karl-Marx-Hof and the other council blocks with field guns. The party is banned; the tenants\' committees are gone.', effect: (ctx) => ctx.stat('stress', 4) },
  // ── Tower blocks and projects ──
  { id: 'towerBlock', icon: '🏢', when: (s, y) => cc(s) === 'GB' && y >= 1955 && y < 1980 && isCity(s) && renting(s, ['subsidized']), p: 0.4,
    text: 'The council moved you to the fourteenth floor of a new tower block: hot water, a view to the hills, a lift that keeps breaking, and nowhere for the children to play.', effect: (ctx) => { ctx.state.housingHistory.tower = yearNow(ctx.state); } },
  { id: 'ronanPoint', icon: '💥', when: (s, y) => cc(s) === 'GB' && y === 1968 && s.housingHistory.tower, p: 1,
    text: 'A gas explosion brought down one corner of Ronan Point, a new tower in Canning Town: four people died as the panels fell like a pack of cards. They have taken the gas out of your block and are strapping its walls.', effect: (ctx) => ctx.stat('stress', 3) },
  { id: 'towerDown', icon: '🏗️', when: (s, y) => cc(s) === 'GB' && y >= 1985 && y < 2010 && s.housingHistory.tower && renting(s, ['subsidized']), p: 0.12,
    text: 'Your tower block is coming down: damp, asbestos, nobody wanting to live there. The council rehoused you in a new low-rise house with a garden, two streets away.', effect: (ctx) => { ctx.state.housingHistory.tower = null; ctx.stat('happiness', 3); } },
  { id: 'projects', icon: '🏢', when: (s, y) => cc(s) === 'US' && y >= 1955 && y < 1980 && bigCity(s) && renting(s, ['subsidized']), p: 0.4,
    text: (s) => (rid(s) === 'chicago' && yearNow(s) >= 1962 ? 'The Housing Authority gave you a flat in the Robert Taylor Homes: twenty-eight sixteen-storey towers in a row beside the expressway, the biggest project in the country.' : 'The Housing Authority gave you a flat in a new high-rise project: clean, warm, a playground, and twelve floors to climb when the elevator is out.'),
    effect: (ctx) => { ctx.state.housingHistory.projects = yearNow(ctx.state); } },
  { id: 'pruittIgoe', icon: '📺', when: (s, y) => cc(s) === 'US' && y >= 1972 && y < 1974 && (s.housingHistory.projects || renting(s, ['subsidized'])), p: 1,
    text: 'On the evening news, the first of Pruitt–Igoe\'s thirty-three towers in St. Louis comes down in a cloud of dust, eighteen years after it opened. The people in your project watch in silence.' },
  { id: 'hopeSix', icon: '🏗️', when: (s, y) => cc(s) === 'US' && y >= 1993 && y < 2011 && s.housingHistory.projects && renting(s, ['subsidized']), p: 0.12,
    text: 'Your project is being torn down under HOPE VI: a voucher, a moving van, and a promise of mixed-income townhouses on the site, with far fewer flats than before.', effect: (ctx) => { ctx.state.housingHistory.projects = null; ctx.stat('happiness', -2); } },
  // ── Grenfell, and the cladding crisis ──
  { id: 'grenfell', icon: '🕯️', when: (s, y) => cc(s) === 'GB' && y === 2017 && s.character.age >= 12, p: 1,
    text: (s) => `In the night of 14 June, Grenfell Tower in North Kensington burned top to bottom in a few hours: seventy-two people died. The cladding put on to tidy it up had carried the fire.${s.housingHistory.tower || renting(s, ['subsidized']) ? ' You lie awake listening for the smoke alarm.' : ''}`,
    effect: (ctx) => ctx.stat('stress', 2) },
  { id: 'cladding', icon: '🧱', when: (s, y) => cc(s) === 'GB' && y >= 2020 && y < 2022 && primary(s)?.type === 'condo' && bigCity(s), p: 0.3,
    text: 'The surveyor won\'t sign the EWS1 form: your block has combustible cladding. Nobody will lend on your flat, so you can\'t sell it, and the waking watch and the insurance come out of the service charge.',
    effect: (ctx) => { ctx.state.housingHistory.cladding = yearNow(ctx.state); } },
  { id: 'buildingSafety', icon: '⚖️', when: (s, y) => cc(s) === 'GB' && y >= 2022 && s.housingHistory.cladding && primary(s), p: 1,
    text: 'The Building Safety Act 2022: the developers and the government pay to take the cladding off, not the leaseholders. Your flat can be sold again.',
    effect: (ctx) => { ctx.state.housingHistory.cladding = null; ctx.stat('stress', -3); } },
  // ── The Right to Buy, said once so you know where to find it ──
  { id: 'rightToBuy', icon: '🏠', when: (s, y) => cc(s) === 'GB' && y >= 1980 && y < 1983 && rightToBuy(s), p: 1,
    text: 'The Housing Act 1980 gives council tenants the Right to Buy their home at a discount. Your council house is listed under Homes for Sale.' },
];

// ── The post-war tract, and the fear sold to sell it ──
const levittPlace = (s) => (rid(s) === 'nyc' ? 'Levittown, out on Long Island' : rid(s) === 'philadelphia' && yearNow(s) >= 1952 ? 'Levittown, Pennsylvania' : 'a new tract out past the city line');

export const HousingHistoryModule = {
  id: 'housingHistory',
  order: 31.7,
  init(state) { state.housingHistory ??= { seen: {}, log: [] }; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.housing || state.character.age < 18) return;
    const hh = (state.housingHistory ??= { seen: {}, log: [] });
    hh.seen ??= {}; hh.log ??= [];
    const y = yearNow(state);
    if (y > PRESENT) return;
    const rng = hrng(state);
    const note = (icon, text, kind = 'info') => { hh.log.push({ y, icon, text }); if (hh.log.length > 12) hh.log.shift(); ctx.log(text, icon, kind); };

    // A squat: no rent, but the bailiffs may come.
    const r = state.housing.rental;
    if (r?.squat) {
      const scene = squatScene(state);
      if (!scene || rng.chance(scene.risk)) {
        state.housing.rental = null;
        note('🚨', SQUAT_ENDS[cc(state)] && y >= SQUAT_ENDS[cc(state)] ? 'Squatting a home is a crime now. The police came at dawn and you carried your mattress out to the street.' : 'The bailiffs came at dawn with a court order and the police behind them. You were out on the street by noon.', 'bad');
        ctx.stat('happiness', -6);
      } else ctx.stat('stress', 2);
    } else if (housingStatus(state) === 'homeless' || (renting(state, ['roommates']) && state.finances.cash < 3000)) {
      const scene = squatScene(state);
      if (scene && state.character.age < 40 && !hh.seen[`squat${Math.floor(y / 10)}`] && rng.chance(0.35)) {
        hh.seen[`squat${Math.floor(y / 10)}`] = y;
        ctx.prompt({
          type: 'housingHistory.squat', icon: '🏚️', title: 'An Empty House',
          text: `${scene.note} Some friends are moving into ${scene.place}. There's room for you.`,
          options: [{ id: 'squat', label: '🏚️ Move in with them', hint: 'No rent; you can be put out' }, { id: 'no', label: '🙅 Not for me' }],
          data: { place: scene.place },
        });
      }
    }

    // Levittown: a house of your own for a GI's down payment.
    if (cc(state) === 'US' && y >= 1947 && y < 1960 && !primary(state) && renting(state) && state.character.age >= 21 && state.character.age < 42 && !hh.seen.levitt && rng.chance(0.18)) {
      hh.seen.levitt = y;
      if (africanDescent(state)) note('🚫', `You drove out to see the new houses in ${levittPlace(state)}. The salesman wouldn't show you one: the builder doesn't sell to Black families, and the government's mortgage insurance backs him.`, 'warn');
      else {
        ctx.prompt({
          type: 'housingHistory.levitt', icon: '🏘️', title: 'A House in the Suburbs',
          text: `In ${levittPlace(state)} they are putting up thirty houses a day: two bedrooms, a picture window, a washing machine, a lawn. ${isMarried(state) ? 'Your spouse' : 'Everyone at work'} has been out to see them. With a GI or FHA loan the down payment is next to nothing.`,
          options: [{ id: 'look', label: '🏘️ Put your name down', hint: 'It goes on your Homes for Sale list' }, { id: 'no', label: '🏙️ Stay in the city' }],
        });
      }
    }
    // Blockbusting: a realtor sells fear to buy cheap.
    const home = primary(state);
    if (cc(state) === 'US' && y >= 1950 && y < 1976 && home && bigCity(state) && ancestryOf(state) === 'white' && !hh.seen.blockbust && rng.chance(0.08)) {
      hh.seen.blockbust = y;
      ctx.prompt({
        type: 'housingHistory.blockbust', icon: '📞', title: 'A Realtor Calls',
        text: 'A realtor rings, the third this month: a Black family has bought on the next block, and "you\'ll want to sell now, while you still can." Half the street has For Sale signs. He\'ll buy your house today, below what it\'s worth.',
        options: [{ id: 'sell', label: '🚚 Sell up and move to the suburbs', hint: 'A quick sale, 15% under value' }, { id: 'stay', label: '🏠 Stay put', hint: 'It\'s your street' }],
        data: { id: home.id },
      });
    }

    for (const ev of EVENTS) {
      if (hh.seen[ev.id] || !ev.when(state, y) || !rng.chance(ev.p)) continue;
      hh.seen[ev.id] = y;
      if (ev.ask) { ev.ask(ctx); continue; }
      note(ev.icon, typeof ev.text === 'function' ? ev.text(state) : ev.text);
      ev.effect?.(ctx);
    }
    // The cladding bills, while the flat can't be sold.
    if (hh.cladding && primary(state)) ctx.spend(ctx.today(Math.round(1800 * (region(state)?.col ?? 1))), 'Waking watch and cladding insurance (service charge)', { allowDebt: true });
  },
  actions: {
    /** Leave your squat for the street (and look for a lease). */
    leaveSquat(ctx) {
      const r = ctx.state.housing.rental;
      if (!r?.squat) return;
      ctx.state.housing.rental = null;
      ctx.log('You packed your things and left the squat.', '🎒', 'info');
    },
  },
  resolvers: {
    squat(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'squat') return ctx.log('You kept looking for somewhere with a lease.', '🔑', 'info');
      state.housing.rental = { tier: 'roommates', rent: 0, leaseYearsLeft: 1, regionId: rid(state), squat: yearNow(state), place: data.place };
      state.housing.withParents = false;
      state.housing.homelessYears = 0;
      const hh = state.housingHistory;
      hh.log.push({ y: yearNow(state), icon: '🏚️', text: `You squatted ${data.place}.` });
      ctx.stat('happiness', 3);
      ctx.log(`You moved into ${data.place} with your friends: a mattress, a kettle, the electricity rigged from the street. No rent.`, '🏚️', 'good');
    },
    levitt(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'look') return ctx.log('You stayed in the city. Half the people you knew moved out that decade.', '🏙️', 'info');
      // Approximation: the 1947 Levitt house sold for $7,990 (about two-thirds of a starter home here).
      const price = Math.round(priceOf(state, 'starter', rid(state)) * 0.68 / 1000) * 1000;
      state.housing.listings = [{ id: `levitt_${state.character.age}`, type: 'starter', regionId: rid(state), price, condition: 100, levitt: true }, ...(state.housing.listings ?? [])];
      state.housingHistory.log.push({ y: yearNow(state), icon: '🏘️', text: `You put your name down for a house in ${levittPlace(state)}.` });
      ctx.log(`Your name is down for a new house in ${levittPlace(state)}. It's on your Homes for Sale list.`, '🏘️', 'good');
    },
    blockbust(ctx, data, optionId) {
      const { state } = ctx;
      const p = state.housing.properties.find((x) => x.id === data.id);
      if (optionId !== 'sell' || !p) return ctx.log('You stayed. The new family down the block turned out to be the best neighbours you ever had, and the realtors stopped calling.', '🏠', 'good');
      p.value = Math.round(p.value * 0.85);
      HousingEngine.actions.sell(ctx, p.id);
      if (!state.housing.properties.includes(p)) {
        state.housing.rental = { tier: 'house', rent: tierRent(state, 'house', rid(state)), leaseYearsLeft: 1, regionId: rid(state) };
        state.housingHistory.log.push({ y: yearNow(state), icon: '🚚', text: 'You sold to a blockbuster and moved to the suburbs.' });
        ctx.log('You rented a house out in the suburbs while you look for one to buy. The realtor sold yours on within the month, for half as much again.', '🚚', 'info');
      }
    },
    council(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'go') return ctx.log('You stayed in your rooms near work.', '🏙️', 'info');
      const r = state.housing.rental;
      if (r) { r.tier = 'subsidized'; r.rent = tierRent(state, 'subsidized', rid(state)); }
      state.housingHistory.log.push({ y: yearNow(state), icon: '🏡', text: 'You moved into a council house on a new cottage estate.' });
      ctx.stat('health', 3);
      ctx.log('You moved into a council house: a bath of your own, a garden for vegetables, and rules about net curtains and the state of the front step.', '🏡', 'good');
    },
  },
};
