/**
 * Housing markets by country: booms, crashes and the mortgage rules of each era.
 * (Data: HousingMarketsData.js. The generic cycle, listings and prices: PropertyMarket.js. Loans,
 * servicing and foreclosure: MortgageSystem.js. Redlining, covenants and estates: HousingHistory.js.
 * The 1930s bank failures and balloon renewals: economy/MoneyShocks.js.)
 *
 *   Prices     in a life on history's dates, the country's real house-price cycle replaces the
 *              generic cycle's national move each year (local moves are kept): the subprime crash,
 *              Japan's bubble, Ireland's halving, Hong Kong 1997–2003 ...
 *   Rates      the usual rate on a new home loan here that year (18% in the US in 1981, 15% in
 *              Britain in 1990); variable-rate loans follow it every year.
 *   Loans      what was on offer when: building society loans and their queues, the Bausparvertrag,
 *              FHA's first 20-year terms, GI loans, subprime 2/28s, 125% and 100% loans, 40-year
 *              loans in Canada and Spain, stress tests from their years, none in China before 1998.
 *   Equity     negative equity is noticed and named; you can't refinance out of it (except by HARP);
 *              where lenders have full recourse, a repossession leaves you owing the shortfall.
 *   Britain    MIRAS tax relief (1983–2000); free shares when your building society floated (1997).
 *   China      in 1998 your work unit sells you your flat, cheaply (one prompt).
 *
 * state.housingMarkets = { seed, last: {regionId: index}, rate, change, saver: {bsoc, bauspar}, seen: {}, log: [] }
 * Its own random stream, so the rest of the year rolls as it always did.
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow, PRESENT, loanInEra } from '../world/Eras.js';
import { emergent } from '../industry/IndustryEngine.js';
import { regionsHere } from '../life/Regions.js';
import { MORTGAGES } from '../world/CountryLaw.js';
import { LOAN_TYPES, LOAN_RULES, loanTerms, loansFor, annualPayment } from './MortgageSystem.js';
import { priceOf } from './PropertyMarket.js';
import { livingChildren, ageOf } from '../people/People.js';
import { PRODUCTS, ERAS, inYears, NO_MARKET_BEFORE, RECOURSE, EPISODES, segmentFor, pathLevel, pathRate, mirasRate, saverScheme, BAUSPAR_YEARS, underwaterWord } from './HousingMarketsData.js';

const cc = (state) => state.character?.countryId ?? 'US';
const fmt = (n) => `$${Math.round(n).toLocaleString()}`;
const hmOf = (state) => { const h = (state.housingMarkets ??= {}); h.seen ??= {}; h.log ??= []; h.saver ??= {}; return h; };
const hmRng = (state) => {
  const h = hmOf(state);
  h.seed = ((h.seed ?? (((state.world?.seed ?? 13) * 2246822519) ^ 0x6b43) >>> 0) * 1664525 + 1013904223) >>> 0;
  return new Random(h.seed);
};

/* ---------------------------------------------------------------- the loans of their day */

// Register the extra products: a country's go in its MORTGAGES table, all go in LOAN_TYPES out of sight of US iteration.
for (const [c, def] of Object.entries(PRODUCTS)) {
  if (c === 'US') { for (const [id, t] of Object.entries(def.products)) if (!(id in LOAN_TYPES)) Object.defineProperty(LOAN_TYPES, id, { value: t, enumerable: false }); continue; }
  const m = (MORTGAGES[c] ??= { closing: def.closing ?? 0.03, products: {} });
  for (const [id, t] of Object.entries(def.products)) {
    m.products[id] ??= t;
    if (!(`${c}_${id}` in LOAN_TYPES)) Object.defineProperty(LOAN_TYPES, `${c}_${id}`, { value: { stress: m.stress ?? 0, ...t, country: c }, enumerable: false });
  }
}
/** The usual loan of the place, put first. */
const FIRST = ['GB_bsoc', 'ES_mibor', 'ES_euribor', 'HK_prime', 'CN_bank'];

/** The home loans offered here this year. */
export function homeLoanMenu(state, list) {
  const c = cc(state), y = yearNow(state);
  if (NO_MARKET_BEFORE[c] && y < NO_MARKET_BEFORE[c]) return [];
  let ids = list.filter((id) => inYears(id, y));
  // Abroad, never an American loan where the country has its own (none of its own that year: cash).
  if (c !== 'US' && MORTGAGES[c]) ids = ids.filter((id) => id.startsWith(`${c}_`) || id === 'balloon');
  // Before the long mortgage, the loans that did exist here (Britain's building societies, the Bausparkasse).
  if (c !== 'US' && MORTGAGES[c]) for (const id of Object.keys(MORTGAGES[c].products).map((k) => `${c}_${k}`)) if (!ids.includes(id) && ERAS[id] && inYears(id, y) && loanInEra(state, id)) ids.push(id);
  if (c === 'US' && inYears('subprime', y) && ids.includes('conv30')) ids.push('subprime');
  return [...ids.filter((id) => FIRST.includes(id)), ...ids.filter((id) => !FIRST.includes(id))];
}

/** A loan's terms in the year being lived (null: as written). */
export function eraTerms(state, id, t) {
  if (!t) return null;
  const y = yearNow(state);
  let o = null;
  const set = (x) => { o = { ...(o ?? t), ...x }; };
  // FHA (1934): 20 years at 80%; 25 years at 90% from 1938; 30 years from 1948; 3% down from the 1980s, 3.5% from 2009.
  if (id === 'fha') { if (y < 1938) set({ name: 'FHA-insured loan (20-yr)', years: 20, minDown: 0.2 }); else if (y < 1948) set({ name: 'FHA-insured loan (25-yr)', years: 25, minDown: 0.1 }); else if (y < 1983) set({ minDown: 0.05 }); else if (y < 2009) set({ minDown: 0.03 }); }
  // The GI Bill guaranteed 20-year loans; 25 years from the 1945 amendments; 30 later.
  if (id === 'va') { if (y < 1945) set({ name: 'GI Bill home loan (20-yr)', years: 20 }); else if (y < 1950) set({ name: 'GI Bill home loan (25-yr)', years: 25 }); }
  // Approximation: the savings and loans' conventional loans ran about 25 years until the 1960s.
  if (id === 'conv30' && y < 1965) set({ name: 'Savings & loan mortgage (25-yr)', years: 25 });
  // Approximation: looser debt-to-income limits in the boom, before the ability-to-repay rule.
  if (['conv30', 'conv15', 'arm'].includes(id) && y >= 2003 && y < 2008) set({ maxDti: 0.5 });
  if (id.startsWith('CA_')) {
    if (y < 2016) set({ stress: 0 });
    if (y >= 2006 && y < 2009) set({ years: 40, minDown: 0 }); else if (y >= 2009 && y < 2011) set({ years: 35 }); else if (y >= 2011 && y < 2013) set({ years: 30 });
  }
  if (id.startsWith('AU_')) set({ stress: y < 2015 ? 0 : y < 2019 ? 0.02 : y < 2022 ? 0.025 : 0.03 });
  if (id.startsWith('GB_')) set({ stress: y < 2014 ? 0 : y < 2022 ? 0.03 : t.stress ?? 0.01 });
  if (id.startsWith('SE_')) set({ minDown: y < 2010 ? 0.05 : y < 2025 ? 0.15 : t.minDown });
  if (id.startsWith('IE_') && id !== 'IE_ie100' && y < 2015) set({ minDown: 0.08 });
  if (id === 'HK_prime' && y < 1991) set({ minDown: 0.1 });
  // Approximation: a Bauspar loan costs about a point and a half under the market, never under 1.75%.
  if (id === 'DE_bauspar' && state.housing?.rates) {
    const base = state.housing.rates.base;
    const market = base + (LOAN_TYPES.DE_zins10?.rateAdj ?? -0.03);
    set({ rateAdj: Math.max(0.0175, market - 0.015) - base });
  }
  return o;
}

/** Why a lender says no this year (null: it doesn't). */
export function eraCheck(state, id) {
  const y = yearNow(state);
  const saver = state.housingMarkets?.saver ?? {};
  if (id === 'GB_bsoc' && y >= 1965 && y < 1981 && !(saver.bsoc <= y - 1)) return 'Building societies lend to their own savers first: open an account and wait your turn (a year)';
  if (id === 'DE_bauspar') {
    if (saver.bauspar == null) return 'Needs a Bausparvertrag, saved up over years';
    if (y - saver.bauspar < BAUSPAR_YEARS) return `Your Bausparvertrag is allotted in ${BAUSPAR_YEARS - (y - saver.bauspar)} more year${BAUSPAR_YEARS - (y - saver.bauspar) === 1 ? '' : 's'}`;
  }
  if (id === 'JP_relay' && !livingChildren(state).some((k) => ageOf(state, k) >= 18)) return 'Needs a grown child to take over the payments';
  return null;
}

/** No lender refinances a loan bigger than the home, except America's HARP (2009–18) for Fannie Mae and Freddie Mac loans. */
export function refiRefusal(state, property) {
  const m = property.mortgage;
  if (!m) return null;
  const owed = m.balance + (property.heloc?.balance ?? 0);
  if (owed <= property.value * 0.97) return null;
  const y = yearNow(state);
  if (cc(state) === 'US' && y >= 2009 && y < 2019 && ['conv30', 'conv15', 'arm'].includes(m.type)) return null;
  return `You owe more than the ${property.typeName} is worth (${underwaterWord(cc(state))}): no lender will refinance it.`;
}

/** Full recourse: the shortfall after a forced sale becomes your debt. */
export function pursueShortfall(ctx, property, shortfall) {
  const text = RECOURSE[cc(ctx.state)];
  if (!text || shortfall <= 0) return false;
  ctx.state.finances.loans = (ctx.state.finances.loans ?? 0) + Math.round(shortfall);
  ctx.log(`${text} You still owe ${fmt(shortfall)}.`, '🧾', 'bad');
  ctx.stat('stress', 6);
  return true;
}

Object.assign(LOAN_RULES, { menu: homeLoanMenu, terms: eraTerms, check: eraCheck, refi: refiRefusal, foreclosed: pursueShortfall });

/* ---------------------------------------------------------------- the year */

/** The country's real house-price cycle in place of the generic national move; local moves kept. */
function priceYear(state, hm, y) {
  const regions = regionsHere(state);
  const market = state.housing.market;
  const seg = segmentFor(cc(state), y);
  hm.change = null;
  if (seg && !emergent(state)) {
    const ratios = regions.filter((r) => hm.last?.[r.id] && market[r.id]).map((r) => market[r.id] / hm.last[r.id]).sort((a, b) => a - b);
    const g = ratios.length ? ratios[Math.floor(ratios.length / 2)] : 1;
    for (const r of regions) {
      const t0 = pathLevel(seg, r.id, y - 1), t1 = pathLevel(seg, r.id, y);
      if (t0 == null || t1 == null) continue;
      const cur = market[r.id] ?? 1;
      let v = hm.last?.[r.id] ? (cur / g) * (t1 / t0) : cur;
      // A gentle pull to the level of the time, so a life begun mid-bubble finds it.
      v = clamp(v * (t1 / v) ** 0.15, 0.4, 4);
      market[r.id] = Math.round(v * 1000) / 1000;
      if (cur > 0) for (const p of state.housing.properties) if (p.regionId === r.id) p.value = Math.round(p.value * market[r.id] / cur);
    }
    hm.change = Math.round((pathLevel(seg, null, y) / pathLevel(seg, null, y - 1) - 1) * 1000) / 1000;
  }
  hm.last = Object.fromEntries(regions.filter((r) => market[r.id] != null).map((r) => [r.id, market[r.id]]));
}

/** The year's usual rate on a new home loan, as the base the loans are priced from. */
function rateYear(state, hm, y) {
  const r = pathRate(cc(state), y);
  hm.rate = r;
  if (r == null) return;
  const main = loansFor('family', state)[0];
  const adj = main ? loanTerms(state, main).rateAdj ?? 0 : 0;
  state.housing.rates.base = Math.round(clamp(r - adj, 0.005, 0.25) * 10000) / 10000;
}

/** Variable-rate loans follow the market: Britain's 1989–90, Spain's Euríbor, Hong Kong's prime. */
function variableYear(ctx, hm) {
  const { state } = ctx;
  for (const p of state.housing.properties) {
    const m = p.mortgage;
    const t = m && LOAN_TYPES[m.type];
    if (!t?.variable || m.balance <= 0) continue;
    const adj = loanTerms(state, m.type).rateAdj ?? 0;
    m.varSpread ??= Math.round((m.rate - (state.housing.rates.base + adj)) * 10000) / 10000;
    const rate = Math.round(Math.max(0.005, state.housing.rates.base + adj + m.varSpread) * 10000) / 10000;
    if (rate === m.rate) continue;
    const before = m.payment;
    m.rate = rate;
    m.payment = annualPayment(m.balance, rate, Math.max(1, m.yearsLeft));
    if (m.payment > before * 1.1) ctx.log(`Your mortgage rate went up to ${(rate * 100).toFixed(2)}%: the payments on your ${p.typeName} are now ${fmt(m.payment / 12)} a month.`, '📈', 'warn');
  }
}

/** Owing more than the house is worth: said when it happens and when it ends. */
function equityYear(ctx, hm, y, note) {
  const { state } = ctx;
  const word = underwaterWord(cc(state));
  for (const p of state.housing.properties) {
    const owed = (p.mortgage?.balance ?? 0) + (p.heloc?.balance ?? 0);
    if (owed > p.value && !p.negEq) {
      p.negEq = y;
      note('📉', `Your ${p.typeName} is in ${word}: it is worth ${fmt(p.value)} and you owe ${fmt(owed)}. You can't sell without finding the difference, or remortgage.`, 'warn');
    } else if (p.negEq && owed <= p.value) {
      note('📈', `Your ${p.typeName} is worth more than you owe again, after ${y - p.negEq} year${y - p.negEq === 1 ? '' : 's'} in ${word}.`, 'good');
      p.negEq = null;
    } else if (p.negEq) ctx.stat('stress', 2);
  }
}

/** MIRAS: tax relief on the interest on the first £30,000, taken off the payment at source. */
function mirasYear(ctx, hm, y, note) {
  const { state } = ctx;
  const rate = cc(state) === 'GB' ? mirasRate(y) : 0;
  if (!rate) return;
  for (const p of state.housing.properties) {
    const m = p.mortgage;
    if (p.use !== 'primary' || !(m?.balance > 0)) continue;
    // Approximation: £30,000 in 1983 was about the price of an ordinary house; the cap never rose, so
    // it is taken as a starter home's price, shrinking about 5% a year in real terms after 1983.
    const cap = Math.round(priceOf(state, 'starter', p.regionId) * 0.95 ** (y - 1983));
    const relief = Math.round(Math.min(m.balance, cap) * m.rate * rate);
    if (relief <= 0) continue;
    state.finances.cash += relief;
    if (!hm.seen.miras) { hm.seen.miras = y; note('🧾', `MIRAS: tax relief at ${Math.round(rate * 100)}% on your mortgage interest comes off your payments at source, about ${fmt(relief)} a year.`, 'good'); }
  }
}

function episodesYear(ctx, hm, y, rng, note) {
  const { state } = ctx;
  const c = cc(state);
  for (const ev of EPISODES) {
    if (ev.cc !== c || hm.seen[ev.id] || y < ev.years[0] || y > ev.years[1]) continue;
    if (ev.hist && emergent(state)) continue;
    if (ev.region && state.character.regionId !== ev.region) continue;
    if (ev.id === 'deRent' && !state.housing.rental) continue;
    hm.seen[ev.id] = y;
    note(ev.icon, ev.text);
    if (ev.id === 'demutual' && hm.saver.bsoc != null) {
      const windfall = ctx.today(4000);
      state.finances.cash += windfall;
      note('🎁', `As a member of your building society you got free shares when it floated: about ${fmt(windfall)}.`, 'good');
    }
    if (ev.id === 'cnReform' && !state.housing.properties.some((p) => p.use === 'primary') && state.character.age >= 22) {
      ctx.prompt({
        type: 'housingMarkets.danwei', icon: '🏢', title: 'Buy Your Work-Unit Flat?',
        text: 'Your work unit is selling its flats to the families living in them, at a fraction of what they would fetch: a few years\' wages, and the flat is yours to sell later.',
        options: [{ id: 'buy', label: '🏢 Put your name down to buy', hint: 'It goes on your Homes for Sale list' }, { id: 'no', label: '🙅 Keep renting' }],
      });
    }
  }
}

export const HousingMarketsModule = {
  id: 'housingMarkets',
  order: 45.7,
  init(state) { hmOf(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.housing?.market || !state.housing.rates) return;
    const hm = hmOf(state);
    const y = yearNow(state);
    const rng = hmRng(state);
    const note = (icon, text, kind = 'info') => { hm.log.push({ y, icon, text }); if (hm.log.length > 12) hm.log.shift(); ctx.log(text, icon, kind); };
    if (y <= PRESENT) priceYear(state, hm, y);
    rateYear(state, hm, y);
    variableYear(ctx, hm);
    if (state.character.age < 16) return;
    mirasYear(ctx, hm, y, note);
    equityYear(ctx, hm, y, note);
    episodesYear(ctx, hm, y, rng, note);
  },
  actions: {
    /** Open a building-society account (Britain, 1965–80) or sign a Bausparvertrag (Germany). */
    save(ctx) {
      const { state } = ctx;
      const s = saverScheme(state);
      const hm = hmOf(state);
      if (!s || hm.saver[s.id] != null) return;
      hm.saver[s.id] = yearNow(state);
      // The Bausparkasse's signing fee: about 1% of the contract.
      if (s.id === 'bauspar') ctx.spend(ctx.today(500), 'Bausparvertrag signing fee', { allowDebt: true });
      hm.log.push({ y: yearNow(state), icon: '🏦', text: s.id === 'bauspar' ? 'You signed a Bausparvertrag.' : 'You opened a building society savings account.' });
      ctx.log(s.id === 'bauspar' ? `You signed a Bausparvertrag: save for ${BAUSPAR_YEARS} years and the Bausparkasse lends you the rest.` : 'You opened a savings account with the building society and put your name in its mortgage queue.', '🏦', 'info');
    },
  },
  resolvers: {
    danwei(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'buy') return ctx.log('You kept renting from the work unit.', '🔑', 'info');
      const rid = state.character.regionId;
      // Approximation: reform flats sold at "cost" or standard prices, a fifth or so of the market's.
      const price = Math.round(priceOf(state, 'condo', rid) * 0.2 / 100) * 100;
      state.housing.listings = [{ id: `danwei_${state.character.age}`, type: 'condo', regionId: rid, price, condition: 65, danwei: true }, ...(state.housing.listings ?? [])];
      hmOf(state).log.push({ y: yearNow(state), icon: '🏢', text: 'You put your name down to buy your work-unit flat.' });
      ctx.log('Your work-unit flat is on your Homes for Sale list, at the reform price.', '🏢', 'good');
    },
  },
};
