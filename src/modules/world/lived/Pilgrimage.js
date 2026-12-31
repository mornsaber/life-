/**
 * The Hajj by its era. The rite itself (its cost, the title of hajji) is FaithBodies' 'hajj' and
 * FaithInstitutions' rite action; this file says how you got there and whether you could go.
 *
 *   The road     before the Suez Canal (1869): the camel caravans, Cairo's with the mahmal and the
 *                new kiswa, Damascus's under the amir al-hajj; months under sail from Java or Bengal.
 *                Then the pilgrim steamers, the quarantine at El Tor (Egypt's) and on Kamaran island
 *                (from 1882); the Hejaz Railway from Damascus to Medina (1908 until the war broke it,
 *                1916–18). Then the charter flights; Jeddah's Hajj Terminal (1981).
 *   Danger       cholera came home from the Hajj in 1865, 1883, 1893 and 1902, and in 1907–08.
 *   Closed       the war years 1915–18 (Approximation: the Hajj shrank to almost nothing rather
 *                than stopping), Iran's boycott 1988–90 (after the clashes of July 1987) and its
 *                absence in 2016; pilgrims from abroad turned away in 2020–21 (COVID-19).
 *   Quotas       from the 1988 Hajj, one pilgrim per thousand Muslims of each country (the OIC,
 *                Amman, 1987). Then waiting lists and lotteries. Approximation: the waits below are
 *                rough national averages (Indonesia's grew from about a year to decades).
 *   Disasters    the Grand Mosque seized (November 1979), the tunnel at al-Mu'aisim (1990), the Mina
 *                fire (1997), the Jamarat crush (2006), the Mina crush (2015).
 *
 * state.livedDays.hajj = { registered: year, turn: year | null, lottery: bool }
 */
import { yearNow } from '../Eras.js';
import { TRADITIONS } from '../../community/Religions.js';

const cc = (state) => state.character?.countryId ?? 'US';
export const isMuslim = (state) => TRADITIONS[state.community?.faith?.traditionId ?? state.community?.upbringing]?.group === 'Muslim';

const BODY = {
  ID: 'the Ministry of Religious Affairs', BD: 'the Ministry of Religious Affairs', PK: 'the Ministry of Religious Affairs', MY: 'Tabung Haji',
  TR: 'the Diyanet', EG: 'the Interior Ministry\'s hajj lottery', IR: 'the Hajj and Pilgrimage Organization', MA: 'the Ministry of Habous\'s draw',
  DZ: 'the national hajj draw', IQ: 'the Supreme Hajj Commission', IN: 'the Haj Committee of India',
};
export const hajjBody = (c) => BODY[c] ?? 'your country\'s hajj office';
const LOTTERY = { EG: 0.25, TR: 0.2, MA: 0.15, DZ: 0.12, IQ: 0.25 };
export const QUOTA_FROM = 1988;
// Where the national quota means a list or a draw. Approximation: Muslims of the West go through licensed agents with a visa allocation, and rarely wait.
const LISTED = [...Object.keys(BODY), 'TN', 'JO', 'SY', 'NG', 'SN', 'AF', 'YE', 'SD', 'LY'];
export const hasQuota = (c, y) => y >= QUOTA_FROM && LISTED.includes(c);

/** Years on the list from registering, by country and year (Approximation). */
function wait(c, y) {
  if (c === 'ID') return y < 2000 ? 1 : y < 2010 ? 4 : y < 2016 ? 12 : 25;
  if (c === 'MY') return y < 2000 ? 3 : y < 2012 ? 15 : 40;
  if (c === 'IR') return y < 2000 ? 2 : 8;
  if (c === 'BD' || c === 'PK' || c === 'IN') return y < 2010 ? 1 : 2;
  return 2;
}

const CARAVAN_EG = ['EG', 'MA', 'DZ', 'TN', 'LY', 'SD'];
const CARAVAN_SY = ['TR', 'SY', 'IQ', 'JO', 'LB', 'PS'];
const SOUTH_ASIA = ['BD', 'IN', 'PK'];

/** How you went, in that year, from that country. */
export function journey(c, y) {
  if (c === 'SA') return y < 1950 ? 'By camel with your tribe\'s or town\'s party, as your forefathers went.' : 'By car up the expressway, with the permit you need now even as a resident.';
  if (y < 1869) {
    if (CARAVAN_EG.includes(c)) return 'With the Egyptian caravan from Cairo, behind the mahmal and the new kiswa: forty days by camel across Sinai and down the Hejaz, paying Bedouin tolls on the road.';
    if (CARAVAN_SY.includes(c)) return 'With the Damascus caravan under the amir al-hajj: a month by camel to Medina and Mecca, with the Sultan\'s gifts to the holy cities in its train.';
    if (c === 'IR' || c === 'AF') return 'Overland through Ottoman Baghdad and across the Najd, with a Shia caravan that paid every amir on the road.';
    if (c === 'ID' || c === 'MY') return 'Months under sail: a country boat to Aceh, "the verandah of Mecca", then a crowded ship across the Indian Ocean to Jeddah, in debt to the shaikh who arranged it all.';
    if (SOUTH_ASIA.includes(c)) return 'Months under sail from Calcutta or Bombay to Jeddah, packed below decks with the rice and water you brought.';
    return 'The long road by sea and caravan, months each way.';
  }
  const ship = y < (c === 'ID' ? 1979 : SOUTH_ASIA.includes(c) ? 1985 : 1960);
  if (ship) {
    if (CARAVAN_SY.includes(c) && y >= 1908 && y <= 1915) return 'On the new Hejaz Railway from Damascus to Medina: four days where the caravan took a month.';
    if (c === 'EG') return 'By steamer from Suez to Jeddah, and on the way home the quarantine camp at El Tor in Sinai.';
    const kamaran = y >= 1882 ? ', and the quarantine station on Kamaran island in the Red Sea' : '';
    if (c === 'ID') return y < 1950 ? `A berth below decks on a pilgrim steamer from Batavia or Surabaya, a pilgrim pass from the Dutch${kamaran}.` : 'Three weeks on a pilgrim ship from Tanjung Priok, with prayers on deck and a doctor from the ministry aboard.';
    if (SOUTH_ASIA.includes(c)) return y < 1947 ? `Deck passage on a pilgrim steamer from Bombay or Calcutta${kamaran}.` : 'The pilgrim ship from Chittagong or Karachi, ten days to Jeddah.';
    if (c === 'DZ' || c === 'MA') return y < 1962 && c === 'DZ' ? 'By steamer from Algiers, with the French authorities\' permit, granted some years and refused in others.' : 'By steamer from Tangier or Casablanca, through the Strait and the canal.';
    if (c === 'IR') return 'By steamer from Bushehr round Arabia, or by the long road through Iraq.';
    return 'By steamer through the Suez Canal to Jeddah.';
  }
  return `On a chartered hajj flight to Jeddah${y >= 1981 ? ', into the Hajj Terminal under its white tent roofs' : ''}, then by bus in convoy to Mecca.`;
}

const CHOLERA = [1865, 1883, 1893, 1902, 1907, 1908];
const DISASTER = {
  1987: [['IR'], 'At the demonstration in Mecca on 31 July the Saudi police and Iranian pilgrims clashed: 402 died. You got away in the crush.'],
  1990: [null, 'In the pedestrian tunnel at al-Mu\'aisim the crowd crushed: 1,426 died. You were in the next tunnel along.'],
  1997: [null, 'Fire swept the tent city at Mina: 343 died. Your group got out across the hill.'],
  2006: [null, 'At the Jamarat bridge the crowd crushed on the last day of stoning: 346 died. You had gone early, before noon.'],
  2015: [null, 'At Mina on the morning of Eid two streams of pilgrims met: more than two thousand died. You were lost for a day before your group found you.'],
};

/** Why you can't go this year (null: you can). FaithInstitutions.riteCheck asks via RiteEras. */
export function hajjBlock(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'SA') return null;
  if (y >= 1915 && y <= 1918) return 'The war has closed the sea lanes and the roads to Mecca';
  if (c === 'IR' && ((y >= 1988 && y <= 1990) || y === 2016)) return 'Iran is sending no pilgrims this year';
  if (y === 2020 || y === 2021) return 'The Kingdom has closed the Hajj to pilgrims from abroad';
  if (!hasQuota(c, y)) return null;
  const h = state.livedDays?.hajj;
  if (!h) return `Register with ${hajjBody(c)} first: one pilgrim per thousand Muslims, by quota`;
  if (h.lottery && !h.turn) return 'Not drawn in the hajj lottery yet';
  if (h.turn && y < h.turn) return `On the waiting list: your turn comes in ${h.turn}`;
  return null;
}

/** Put your name down (from 1988). */
export function registerHajj(ctx) {
  const { state, rng } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const l = (state.livedDays ??= { seen: {} });
  if (!hasQuota(c, y)) return ctx.toast('There is no list to join', 'info');
  if (l.hajj) return ctx.toast('You are already registered', 'info');
  if (state.character.age < 18) return ctx.toast('You must be grown to register', 'warn');
  const lot = LOTTERY[c];
  l.hajj = lot ? { registered: y, turn: null, lottery: true } : { registered: y, turn: y + Math.max(1, Math.round(wait(c, y) * (0.7 + rng.next() * 0.6))) };
  return ctx.log(lot ? `You entered the hajj draw with ${hajjBody(c)}. Each year a few names in a hundred come out.` : `You registered with ${hajjBody(c)} and paid the deposit. Your turn should come in ${l.hajj.turn}.`, '🕋', 'info');
}

/** Each year: the lottery is drawn. */
export function hajjDraw(state, rng) {
  const h = state.livedDays?.hajj;
  if (!h?.lottery || h.turn) return null;
  if (!rng.chance(LOTTERY[cc(state)] ?? 0.2)) return null;
  h.turn = yearNow(state);
  return `Your name came out in the hajj draw: you may go this year.`;
}

/** After the rite: the road, and what happened on it. */
export function hajjJourney(ctx) {
  const { state, rng } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  if (state.livedDays?.hajj) delete state.livedDays.hajj;
  ctx.log(journey(c, y), y < 1869 ? '🐪' : y < 1960 ? '🚢' : '✈️', 'info');
  if (y < 1930 && rng.chance(CHOLERA.includes(y) ? 0.35 : 0.05)) {
    ctx.stat('health', -18);
    return ctx.log('Cholera broke out among the pilgrims. You were sick for weeks in the quarantine camp, and buried companions on the road home.', '🦠', 'bad');
  }
  const d = DISASTER[y];
  if (d && (!d[0] || d[0].includes(c)) && rng.chance(0.25)) {
    ctx.stat('stress', 12);
    return ctx.log(d[1], '🕯️', 'bad');
  }
  if (y === 1979 && rng.chance(0.3)) ctx.log('Weeks after you came home, gunmen seized the Grand Mosque itself, on the first day of the new century, 1400.', '🕋', 'warn');
  return undefined;
}

/** For the card: where you stand. */
export function hajjStatus(state) {
  if (!isMuslim(state) || state.character.age < 16) return null;
  const y = yearNow(state);
  const c = cc(state);
  const done = state.community?.rites?.hajj != null;
  return { done, journey: journey(c, y), quota: hasQuota(c, y), body: hajjBody(c), reg: state.livedDays?.hajj ?? null, block: done ? null : hajjBlock(state) };
}
