/**
 * Shopping of its day: how and where you shop, by country and year (data in ShoppingData.js).
 *
 *   Go shopping   one row of era-correct choices, once a year each: the market (the bazaar, the
 *                 souk, the kolkhoz market), the corner shop or general store (with credit "on the
 *                 slate" while the shopkeeper still kept a book), the department store (Le Bon
 *                 Marché 1852 onwards), the mail-order catalogue (Montgomery Ward 1872, Sears, the
 *                 Wish Book; Quelle, Otto, Eaton's), the chain variety store (Woolworth's), the
 *                 co-op (Rochdale 1844), the self-service supermarket (with green stamps), the mall
 *                 (Southdale 1956), the hypermarket (Carrefour 1963), online (Amazon and eBay 1995,
 *                 Taobao 2003, Prime 2005). Under a planned economy instead: the queue at the state
 *                 shop and the hard-currency shop (Intershop, Beryozka, Pewex, Tuzex, the
 *                 Friendship Store). Each costs a little money and gives a little happiness.
 *   The slate     a corner-shop purchase you cannot pay for goes on the book; it is settled at the
 *                 end of the year.
 *   Hours         the law of the shop door (Britain's Sunday Trading Act 1994, Germany's
 *                 Ladenschlussgesetz 1956–2006, France's Sunday rest, the blue laws), logged when
 *                 it changes in your lifetime.
 *   News          real openings in your city in their year (Selfridges, KaDeWe, Mitsukoshi,
 *                 Southdale…), national moments (Parcel Post, Piggly Wiggly, Woolworths' end,
 *                 Singles' Day), and once a decade in a shortage economy, word that something has
 *                 been delivered (the one prompt).
 *
 * Food rationing is FoodOfTheDay.js's; a town's mall and emptying high street are TownStory.js's.
 * Money in today's dollars, priced for the era and country (priceLevel), as FoodOfTheDay does.
 *
 * state.shopDay = { hours, seen: {}, slate, stamps, delivery: {} }
 */
import { Random } from '../../../core/Random.js';
import { yearNow, cityStateOfDay, hasTech } from '../../world/Eras.js';
import { priceLevel } from '../../world/Countries.js';
import { REGIONS } from '../Regions.js';
import { townHistory } from '../TownStory.js';
import { SUPERMARKET } from '../FoodOfTheDay.js';
import {
  SOVIET, PLANNED, DEPT_FROM, MALL_FROM, MALL_DEFAULT, HYPER_FROM, ONLINE_FROM, ONLINE_DEFAULT, onlineName, marketName, cornerName,
  slateName, SLATE_UNTIL, CATALOGUE, CHAIN, COOP, HARD_CURRENCY, deficitOf, hoursLine, OPENINGS, NATIONAL, STAMPS,
} from './ShoppingData.js';

const cc = (state) => state.character.countryId ?? 'US';
const ensure = (state) => (state.shopDay ??= { hours: null, seen: {}, slate: 0, stamps: 0, delivery: {} });
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 9137) ^ (state.character.age * 389 + 0x5b + salt)) >>> 0);
const eastGermany = (state) => /East Germany/.test(cityStateOfDay(state, state.character.regionId)?.name ?? '');
const small = (state) => ['Rural', 'Small town'].includes(REGIONS[state.character.regionId]?.type);
const scottish = (state) => REGIONS[state.character.regionId]?.state === 'GB-SCT';
/** A planned economy: the state owns the shops (the Soviet bloc, Mao's China, Cuba…), by ShoppingData's PLANNED years. */
export const plannedHere = (state) => { const p = PLANNED[cc(state)]; const y = yearNow(state); return eastGermany(state) || Boolean(p && y >= p[0] && y <= p[1]); };
const ENGLISH_XMAS = ['GB', 'US', 'CA', 'AU', 'NZ', 'IE'];
const inRange = (row, y) => Boolean(row) && y >= row[0] && y <= row[1];
const pick = (rng, list) => list[Math.floor(rng.next() * list.length)];

/** The year a mall came within reach: a city by the country's first; a town when TownStory's mall opened (or fifteen years on). */
function mallYear(state) {
  const first = MALL_FROM[cc(state)] ?? MALL_DEFAULT;
  if (!small(state)) return first;
  const t = townHistory(state).find((m) => m.id === 'mall');
  // Approximation: a town without a dated mall of its own gets one fifteen years after the country's first.
  return t ? t.year : first + 15;
}

const hardCurrencyRow = (state) => {
  const c = cc(state);
  if (eastGermany(state)) return HARD_CURRENCY.DD;
  if (c === 'DE') return null;
  return SOVIET.includes(c) ? HARD_CURRENCY.SOVIET : HARD_CURRENCY[c] ?? null;
};

/**
 * Where you can go shopping this year: [{ id, label, icon, cost (today's $), stats, text, slate? }].
 * cost 0 means free.
 */
export function venuesNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const planned = plannedHere(state);
  const dd = eastGermany(state);
  const sov = SOVIET.includes(c) && planned;
  const sm = small(state);
  const out = [];
  const V = (id, label, icon, cost, stats, text, extra = {}) => out.push({ id, label, icon, cost, stats, text, ...extra });

  if (!sm && y >= 1850 && a >= 6) {
    V('window', 'Go window-shopping', '🪟', 0, { happiness: 1 }, planned
      ? 'The shop windows: a pyramid of tins of the same fish, and a portrait on a red cloth.'
      : y < 1900 ? 'Gaslit plate-glass windows full of things you could not afford, and a promenade past all of them.'
        : y < 2010 ? 'An afternoon looking in the windows, and a promise to come back for the coat.'
          : 'A wander round the shops to try things on; you will buy them online later, cheaper.');
  }
  // Approximation: China's free markets were suppressed in the Cultural Revolution (dated 1966–78).
  if (a >= 8 && !(c === 'CN' && y >= 1966 && y <= 1978)) {
    const name = marketName(c, y, sov && y >= 1932);
    V('market', `Go to ${name}`, '🧺', 15, { happiness: 2 }, sov
      ? `${name[0].toUpperCase()}${name.slice(1)}: dearer than the state shop, but the collective farmers have meat, honey and cream, and you may haggle.`
      : `${name[0].toUpperCase()}${name.slice(1)}: shouting, haggling, something you had not meant to buy, and the best of the season.`);
  }
  if (!planned && a >= 6) {
    const name = cornerName(c, y, sm, state.character.regionId);
    const slate = y <= (SLATE_UNTIL[c] ?? 9999);
    const aAndP = c === 'US' && !sm && y >= 1912 && y < 1935 ? ' Or the A&P economy store round the block: cash and carry, no credit and no delivery, and cheaper for it.' : '';
    V('corner', `Go to ${name}`, '🏪', 20, { happiness: 1 }, a < 12
      ? `Sent to ${name} with a list and the money knotted in a handkerchief, and a sweet for going.`
      : sm && y < 1950 ? `${name[0].toUpperCase()}${name.slice(1)}: flour by the sack, nails by the pound, the post office in the corner, and the news of the district round the stove.`
        : `${name[0].toUpperCase()}${name.slice(1)}: everything you ran out of, and a word with whoever keeps it.${aAndP}`, { slate });
  }
  if (!sm && a >= 10 && y >= (DEPT_FROM[c] ?? 1920)) {
    const name = planned ? (dd ? 'the Centrum Warenhaus' : sov ? 'the univermag' : 'the state department store') : 'the department store';
    const xmas = a < 12 && y >= 1888 && ENGLISH_XMAS.includes(c);
    V('dept', `Go to ${name}`, '🏬', 120, { happiness: 4 }, planned
      ? `${name[0].toUpperCase()}${name.slice(1)}: five floors, and on each one a counter where you choose, a desk where you pay, and a counter where you queue again to collect.`
      : xmas ? 'Christmas at the department store: the windows lit up, and a visit to Father Christmas in his grotto.'
        : y < 1914 ? 'The department store: a commissionaire at the door, lifts, a reading room for the ladies, and everything under one roof at a fixed price.'
          : y < 1960 ? 'The department store: the lift attendant calling the floors, and tea and cakes in the restaurant on the top floor.'
            : y < 2005 ? 'The department store: perfume counters at the door, escalators, and a sale twice a year.'
              : 'The department store, half its floors given over to cafés and beauty counters, and the rest on sale.');
  }
  const cat = CATALOGUE[c];
  if (!planned && cat && y >= cat[0] && y <= cat[1] && a >= 6) {
    const kid = a < 13 ? cat[3](y) : null;
    if (kid) V('catalogue', `Circle toys in ${kid}`, '📖', 0, { happiness: 3 }, `${kid[0].toUpperCase()}${kid.slice(1)}: a whole afternoon on the floor with a pencil, circling everything, in hope.`);
    else if (a >= 13) {
      const name = cat[2](y);
      V('catalogue', `Order from ${name}`, '📦', 60, { happiness: 3 }, c === 'US' && sm && y < 1945
        ? `${name[0].toUpperCase()}${name.slice(1)}: the farmer's bible, everything from a corset to a cream separator (and from 1908 a whole house, delivered by rail). The old one goes to the outhouse.`
        : `Ordered from ${name}, and weeks of looking out for the parcel.`);
    }
  }
  const chain = CHAIN[c]?.find((r) => y >= r[0] && y <= r[1]);
  if (!planned && chain && a >= 6) {
    V('chain', `Go to ${chain[2]}`, '🏷️', 10, { happiness: 2 }, c === 'GB' && y < 2009
      ? 'Woolworths: pick-and-mix, a record, a tin of paint, and the wooden floor that creaked.'
      : c === 'US' && y < 1990 ? 'The five-and-dime: everything on open counters at a fixed price, and a grilled cheese at the lunch counter.'
        : `${chain[2][0].toUpperCase()}${chain[2].slice(1)}: a little of everything, cheap.`);
  }
  const coop = COOP[c];
  if (coop && y >= coop[0] && y <= coop[1] && !(c === 'DE' && y >= 1933 && y <= 1945) && (!planned || dd) && a >= 8) {
    V('coop', `Shop at ${dd ? 'the Konsum' : coop[2]}`, '🤝', 40, { happiness: 2 }, c === 'GB'
      ? (y < 1970 ? 'The Co-op: honest weight, and the "divi" on everything you buy, against your mother\'s divi number, which you will remember for the rest of your life.' : 'The Co-op, the divi long gone (it came back as a members\' card in 2006): a loaf, the paper and a bottle of milk.')
      : `${(dd ? 'the Konsum' : coop[2])[0].toUpperCase()}${(dd ? 'the Konsum' : coop[2]).slice(1)}: owned by its members, with a dividend at the end of the year.`);
  }
  if (!planned && SUPERMARKET[c] != null && y >= SUPERMARKET[c] && a >= 10) {
    const st = inRange(STAMPS[c], y) ? STAMPS[c][2] : null;
    V('supermarket', 'Do the big shop at the supermarket', '🛒', 80, { happiness: 1 }, `${y < 1975 ? 'The supermarket: a trolley, a hundred kinds of tin, and music over the loudspeakers.' : y < 2010 ? 'The weekly shop: a trolley with a wonky wheel, a queue at the checkout, and the bags in the boot.' : 'The supermarket: self-checkout, a loyalty card, and an unexpected item in the bagging area.'}${st ? ` And a sheet of ${st} to lick into the book.` : ''}`, { stamps: Boolean(st) });
  }
  if (!planned && a >= 10 && y >= mallYear(state)) {
    const mall = ['US', 'CA', 'PH', 'SG', 'MY'].includes(c) ? 'the mall' : 'the shopping centre';
    const teen = a >= 13 && a <= 19 && c === 'US' && y >= 1970 && y < 2005;
    V('mall', `Go to ${mall}`, '🛍️', 60, { happiness: teen ? 5 : 3 }, teen
      ? 'Hanging out at the mall: the food court, the arcade, the record store, and the people you went to be seen by.'
      : c === 'US' && y >= 2015 ? 'The mall: half the stores shuttered, the anchor gone, and teenagers filming the empty fountain.'
        : `${mall[0].toUpperCase()}${mall.slice(1)}: free parking, a fountain, and every chain store in a row under one roof.`);
  }
  if (!planned && HYPER_FROM[c] && y >= HYPER_FROM[c] && a >= 16) {
    const name = c === 'FR' ? 'the hypermarché' : c === 'US' ? 'the supercenter' : c === 'GB' ? 'the out-of-town superstore' : 'the hypermarket';
    V('bigBox', `Drive out to ${name}`, '🏗️', 150, { happiness: 1, stress: -1 }, `${name[0].toUpperCase()}${name.slice(1)}: food, televisions, tyres and garden furniture under one roof by the ring road, cheaper than in town, and a car park to match.`);
  }
  const hc = planned ? hardCurrencyRow(state) : null;
  if (hc && inRange(hc, y) && a >= 12) {
    V('hard', `Go to ${hc[2]}`, '💵', 300, { happiness: 5 }, `${hc[2][0].toUpperCase()}${hc[2].slice(1)}: Western jeans, whisky, chocolate and cassette recorders, paid for with ${hc[3]}. Ordinary money is no good here.`, { risk: SOVIET.includes(c) ? 0.05 : 0 });
  }
  if (planned && a >= 8) {
    const d = deficitOf(c, y, dd);
    V('queue', `Queue at ${d.shop}`, '⏳', 25, { happiness: 1, stress: 2 }, null, { deficit: d });
  }
  if (!planned && a >= 13 && hasTech(state, 'internet') && y >= (ONLINE_FROM[c] ?? ONLINE_DEFAULT)) {
    V('online', 'Order online', '📱', 50, { happiness: 3 }, y < 2000
      ? `Ordered from ${onlineName(c, y)}: you typed in your card number with your heart in your mouth, and the parcel came in a week.`
      : y === 2020 || y === 2021 ? `Everything from ${onlineName(c, y)} in the lockdown: the doorstep piled with boxes.`
        : `Ordered from ${onlineName(c, y)}, and a parcel on the doorstep the next day.`);
  }
  return out;
}

export const venueCost = (state, v) => Math.round(v.cost * priceLevel(state));

/** The everyday way to shop here and now, in a line (for the card). */
export function shopWayNow(state) {
  const ids = venuesNow(state).map((v) => v.id);
  const y = yearNow(state);
  const c = cc(state);
  if (plannedHere(state)) return `The state shops and the queue, ${deficitOf(c, y, eastGermany(state)).blat} for anything scarce`;
  const name = (id) => venuesNow(state).find((v) => v.id === id)?.label.replace(/^(Go to|Shop at|Order from|Drive out to|Do the big shop at) /, '');
  const everyday = ids.includes('bigBox') && y >= 1990 ? name('bigBox') : ids.includes('supermarket') ? 'the supermarket' : ids.includes('corner') ? name('corner') : name('market') ?? 'the market';
  const special = ids.includes('online') && y >= 2010 ? 'online' : ids.includes('mall') ? name('mall') : ids.includes('dept') ? name('dept') : ids.includes('catalogue') ? name('catalogue') : null;
  const line = `${everyday[0].toUpperCase()}${everyday.slice(1)}${special ? `; for anything special, ${special}` : ''}`;
  return line;
}

/** The law of the shop door for you now (or null). */
export const hoursNow = (state) => hoursLine(cc(state), yearNow(state), { scot: scottish(state), planned: plannedHere(state), dd: eastGermany(state) });

/** Real shops opened in your city so far (most recent last). */
export const openedHere = (state) => { const y = yearNow(state); return OPENINGS.filter((o) => o.r === state.character.regionId && o.y <= y && !(o.east && !eastGermany(state))); };

/* ------------------------------------------------------------------ */
/* Going shopping                                                     */
/* ------------------------------------------------------------------ */

function go(ctx, id) {
  const { state } = ctx;
  const v = venuesNow(state).find((x) => x.id === id);
  if (!v) return ctx.toast('Not here, not now', 'warn');
  if (state.yearly[`shop.${id}`]) return ctx.toast('Once a year', 'warn');
  const f = ensure(state);
  const cost = venueCost(state, v);
  const c = cc(state);
  if (cost > 0 && !ctx.spend(cost, v.label, { credit: cost > 40 })) {
    // The shopkeeper's book: put it on the slate, settled at the end of the year.
    if (!v.slate || state.character.age < 14) return ctx.toast(`It costs ${cost.toLocaleString()}`, 'warn');
    f.slate += cost;
    state.yearly[`shop.${id}`] = 1;
    for (const [k, s] of Object.entries(v.stats)) ctx.stat(k, s);
    return ctx.log(`Short this week: you had it put ${slateName(c)}, written in the shopkeeper's book till you can pay.`, '📒', 'info');
  }
  state.yearly[`shop.${id}`] = 1;
  for (const [k, s] of Object.entries(v.stats)) ctx.stat(k, s);
  const rng = rngOf(state, id.length * 31);
  if (id === 'queue') {
    const got = rng.chance(0.55);
    const what = pick(rng, v.deficit.goods);
    return ctx.log(got ? `Two hours in the queue, and at the counter: ${what}, the last of them. You bought two, for a neighbour.` : `Two hours in the queue for ${what}, and they ran out three ahead of you.`, '⏳', got ? 'good' : 'info');
  }
  if (v.stamps) f.stamps += 1;
  ctx.log(v.text, v.icon, 'good');
  if (v.risk && rng.chance(v.risk)) { ctx.stat('stress', 5); ctx.log('A man in a grey suit asked where the certificates came from. You told him, and he wrote it down.', '🕵️', 'warn'); }
}

/* ------------------------------------------------------------------ */
/* The year                                                           */
/* ------------------------------------------------------------------ */

function yearly(ctx) {
  const { state } = ctx;
  if (!state.character.alive || !state.era) return;
  const f = ensure(state);
  const y = yearNow(state);
  const a = state.character.age;
  const c = cc(state);
  // The slate settled.
  if (f.slate > 0) {
    const owed = f.slate;
    f.slate = 0;
    if (state.finances.cash < owed) ctx.stat('stress', 2);
    ctx.spend(owed, 'Settling the shop\'s book', { allowDebt: true });
    ctx.log(`You settled up ${slateName(c)} at the shop.`, '📒', 'info');
  }
  // Stamp books redeemed.
  if (f.stamps >= 3) {
    f.stamps = 0;
    ctx.stat('happiness', 2);
    ctx.log(`Books full of ${STAMPS[c]?.[2] ?? 'trading stamps'}, taken to the redemption centre and swapped for a toaster.`, '🎟️', 'good');
  }
  // The law of the shop door, when it changes in your life.
  const h = hoursNow(state);
  if (h && h.id !== f.hours) {
    if (f.hours && a >= 12) ctx.log(h.text, '🕘', 'info');
    f.hours = h.id;
  }
  // Real openings in your city this year.
  if (a >= 6) {
    for (const o of OPENINGS) {
      if (o.y !== y || o.r !== state.character.regionId || (o.east && !eastGermany(state))) continue;
      const key = `${o.r}.${o.y}.${o.t.length}`;
      if (f.seen[key]) continue;
      f.seen[key] = y;
      ctx.log(o.t, '🏬', 'info');
    }
  }
  // National moments.
  if (a >= 10) {
    for (const n of NATIONAL) {
      if (n.y !== y || n.cc !== c || f.seen[n.id] || (n.small && !small(state)) || (n.dd && !eastGermany(state))) continue;
      f.seen[n.id] = y;
      ctx.log(n.t, '🛍️', 'info');
    }
  }
  // Once a decade in a shortage economy: something has been delivered.
  const decade = Math.floor(y / 10);
  if (a >= 16 && plannedHere(state) && !f.delivery[decade] && !state.prompts.some((p) => p.type?.startsWith('shopDay.')) && rngOf(state).chance(0.25)) {
    f.delivery[decade] = y;
    const d = deficitOf(c, y, eastGermany(state));
    const what = pick(rngOf(state, 3), d.goods);
    ctx.prompt({
      type: 'shopDay.delivery', icon: '📣', title: 'Something Has Come In',
      text: `Word runs down the street: ${what} at ${d.shop}. A queue is already forming, and everyone carries a string bag just in case.`,
      options: [
        { id: 'queue', label: '⏳ Join the queue', hint: 'Hours, and maybe nothing' },
        { id: 'blat', label: `🤝 Use ${d.blat}`, hint: 'A favour for a favour' },
        { id: 'skip', label: '🚶 Let it go', hint: 'There will be something else' },
      ],
      data: { what },
    });
  }
}

export const ShoppingModule = {
  id: 'shopDay',
  order: 90.75,
  onAgeUp: yearly,
  actions: { go },
  resolvers: {
    delivery(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 11);
      const what = data?.what ?? 'something';
      if (optionId === 'queue') {
        ctx.stat('stress', 4);
        if (rng.chance(0.6)) { ctx.stat('happiness', 4); return ctx.log(`Four hours in the queue, and you came home with ${what}. The neighbours came to look.`, '⏳', 'good'); }
        ctx.stat('happiness', -1);
        return ctx.log(`Four hours in the queue, and the ${what} ran out before the door.`, '⏳', 'info');
      }
      if (optionId === 'blat') {
        ctx.spend(Math.round(40 * priceLevel(state)), 'A box of chocolates and a bottle of brandy for the manager', { allowDebt: true });
        if (rng.chance(0.1)) {
          ctx.stat('stress', 6);
          return ctx.log(`The manager was arrested for speculation, and your name was in his notebook. Questions, and no ${what}.`, '🚔', 'bad');
        }
        ctx.stat('happiness', 3);
        return ctx.log(`A word with someone who knows someone, and ${what} was put aside for you under the counter.`, '🤝', 'good');
      }
      return ctx.log(`You let the ${what} go. There will be something else.`, '🚶', 'info');
    },
  },
};

export const shopDayOf = (state) => state.shopDay ?? null;
