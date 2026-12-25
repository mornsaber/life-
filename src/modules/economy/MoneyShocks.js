/**
 * Money shocks as they were lived: the bank that shut its doors with your savings inside, the
 * wages that were worth half by teatime, the frozen account and the new banknotes with the zeros
 * struck off. economy/MoneyOfTheDay.js sets the year's inflation, brings the regional crashes and
 * runs the great hyperinflations (what's left of savings and debts at the end); world/History.js
 * brings 1873, 1929 and 2008; economy/Shocks.js says who a downturn hits. This adds what those
 * meant in a household:
 *
 *   Bank runs      When a banking crisis breaks where deposits aren't insured (the United States
 *                  before the FDIC opened on 1 January 1934, Britain before 1982, most countries
 *                  before the 1980s–2000s), there may be a queue outside your bank: join it, or
 *                  trust the bank. A bank that fails pays back part, years later. America's banks
 *                  failed by the thousand from 1930 to the bank holiday of March 1933.
 *   Named crises   Black Monday (19 October 1987); the corralito (Argentina, December 2001); the
 *                  collapse of Iceland's three banks (October 2008); Northern Rock (September
 *                  2007); the Cyprus bail-in (March 2013); Greece's capital controls (June 2015);
 *                  Lebanon's frozen dollars (from October 2019).
 *   Hyperinflation The lived side of MoneyOfTheDay's hyperinflations: pay that loses its worth
 *                  between payday and the shops (and what you do about it), prices chalked up
 *                  twice a day, and at the end the new money, with the real reform named.
 *   High inflation The years of 40–200% that weren't hyperinflation (Israel 1979–85, Argentina,
 *                  Mexico and Brazil in the 1980s, Turkey, Lebanon, Argentina again in 2022–24):
 *                  cash held in the local money really does lose value, unless you get it out.
 *
 * Money in the game is real (today's dollars at the era's and country's level), so inflation
 * on its own takes nothing from a balance: here a shock to savings or wages is a real loss of
 * cash. Display currency (world/Eras.js periodCurrency) is untouched.
 *
 * state.moneyShocks = { seed, done: { [id]: year }, runFor, hyperPay: { id, choice }, high: { id, choice }, corralito }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { hyperHere } from './MoneyOfTheDay.js';
import { ASSETS } from '../investing/Assets.js';
import { sell } from '../investing/Brokerage.js';
import { regionsHere } from '../life/Regions.js';

const cc = (state) => state.character?.countryId ?? 'US';
const fmt = (n) => `$${Math.round(n).toLocaleString()}`;

function msRng(state) {
  const s = (state.moneyShocks ??= { done: {} });
  s.done ??= {};
  s.seed = ((s.seed ?? (((state.world?.seed ?? 1) * 48271 + 0xb4a) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(s.seed);
}

/** Take a real loss out of cash (never into debt) and put it on the ledger. */
function lose(state, amount, reason) {
  const lost = Math.min(Math.max(0, state.finances.cash), Math.round(amount));
  if (lost <= 0) return 0;
  state.finances.cash -= lost;
  state.finances.ledger.expenses.push({ reason, amount: lost });
  return lost;
}

/* ---------------------------------------------------------------- deposit insurance */

/**
 * The year small deposits were first protected by a national scheme. Sources: national schemes'
 * own histories (FDIC 1934; Norway 1961; India's DICGC 1962; CDIC 1967; Japan 1971; the UK's
 * Deposit Protection Scheme 1982; the EU directive of 1994; Russia 2004; Australia's guarantee
 * October 2008; China 2015; South Africa's CODI 2024; New Zealand's Depositor Compensation Scheme
 * July 2025). Approximation: a country not listed is treated as protected from 2000, when most
 * had a scheme; Germany's private banks' fund is dated 1976 though savings banks were safe sooner;
 * Israel and Egypt (no formal scheme, implicit state backing) are treated as never insured.
 */
const DEPOSIT_INSURANCE = {
  US: 1934, NO: 1961, IN: 1962, PH: 1963, LB: 1967, CA: 1967, FI: 1969, JP: 1971, BE: 1974, DE: 1976, ES: 1977, NL: 1979, AT: 1979,
  FR: 1980, GB: 1982, TR: 1983, CH: 1984, TW: 1985, CO: 1985, KE: 1985, IS: 1985, VE: 1985, CL: 1986, MX: 1986, IT: 1987, DK: 1988,
  NG: 1988, IE: 1989, LU: 1989, PT: 1992, GR: 1993, HU: 1993, CZ: 1994, PL: 1995, BR: 1995, AR: 1995, SE: 1996, KR: 1996, UA: 1998,
  CY: 2000, ZW: 2003, RU: 2004, ID: 2005, MY: 2005, SG: 2006, HK: 2006, TH: 2008, AU: 2008, CN: 2015, ZA: 2024, NZ: 2025, IL: 9999, EG: 9999,
};
/** Are ordinary savings protected here this year? */
export const depositsInsured = (state, country = cc(state)) => yearNow(state) >= (DEPOSIT_INSURANCE[country] ?? 2000);

/** What the queue outside the bank looked like, by year and place. */
function runText(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'US' && y >= 1930 && y <= 1933) return 'Another bank in town has closed its doors. This morning there is a crowd outside yours, and the tellers are counting out slowly.';
  if (y === 1873 && c === 'US') return 'Jay Cooke & Company has failed and the Stock Exchange has shut. People are lining up outside every bank in town.';
  if (y === 1907 && c === 'US') return 'The Knickerbocker Trust has failed, and depositors are queueing round the block at the trust companies.';
  if (y === 1893) return 'Banks are failing up and down the country. There is a line at your bank\'s door before it opens.';
  if (y === 1998 && ['RU', 'UA', 'BY', 'KZ', 'MD'].includes(c)) return 'The rouble has collapsed and the banks have frozen dollar accounts. There is a queue at the cash machine and a notice on the bank door.';
  if (y === 1997) return 'The government has started closing banks. Depositors are queueing at the ones still open.';
  return y < 1950 ? 'Word has gone round that your bank is in trouble. By noon the queue is out the door and down the street.' : 'There are rumours your bank is in trouble. The queue at the branch reaches the end of the street.';
}

function bankRun(ctx, rng) {
  const { state } = ctx;
  const ms = state.moneyShocks;
  const cause = state.economy?.cause;
  if (cause?.id !== 'financial' || ms.runFor === `${cause.since}`) return;
  ms.runFor = `${cause.since}`;
  if (state.character.age < 18 || state.finances.cash < ctx.today(1500)) return;
  if (depositsInsured(state)) {
    if (rng.chance(0.35)) ctx.log(`🏦 Banks are in trouble, but your savings are insured. ${cc(state) === 'US' ? 'The FDIC sticker on the door' : 'The deposit guarantee'} kept you out of the queue.`, '🏦', 'info');
    return;
  }
  if (!rng.chance(0.45)) return;
  ctx.prompt({ type: 'moneyShocks.bankRun', icon: '🏦', title: 'A Run on the Bank', text: `${runText(state)} Nothing insures what you have in there.`, data: {}, options: [
    { id: 'queue', label: '🏃 Join the queue and take it all out', hint: 'If you reach the counter before the money runs out' },
    { id: 'trust', label: '🤝 Leave it: panics pass', hint: 'If the bank holds, you lose nothing' },
  ] });
}

/** The bank fails with your money in it: depositors get back part, years later. */
function bankFails(ctx, rng, why) {
  // Approximation: depositors in suspended banks recovered on average well over half, slowly.
  const lost = lose(ctx.state, ctx.state.finances.cash * rng.float(0.2, 0.6), 'Lost in a bank failure');
  if (!lost) return 0;
  ctx.log(`🏦 ${why} Of your savings, ${fmt(lost)} is gone; the receiver may pay back a little more in a few years.`, '🏦', 'bad');
  ctx.stat('happiness', -10);
  ctx.stat('stress', 12);
  return lost;
}

/** The American bank failures of 1930–33, the balloon mortgages, and the bank holiday. */
function depressionBanks(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (cc(state) !== 'US' || y < 1930 || y > 1933 || state.character.age < 18) return;
  const ms = state.moneyShocks;
  if (y === 1933 && !ms.done.bankHoliday) {
    ms.done.bankHoliday = y;
    ctx.log('🏦 President Roosevelt has closed every bank in the country for a "bank holiday". When the sound ones reopen the money comes back in, and the new FDIC will insure deposits from next January.', '🏦', 'info');
    ctx.emit('news:story', { tier: 'national', headline: 'Roosevelt declares a national bank holiday', weight: 7, icon: '🏦' });
  }
  // About 9,000 of America's 25,000 banks failed in 1930–33: a few percent of savers a year.
  if (y < 1933 && state.finances.cash > ctx.today(800) && rng.chance(0.07)) bankFails(ctx, rng, 'Your bank has failed: a handwritten notice on the locked door.');
  // A mortgage then ran five years or so and was renewed at the end; in the Depression the banks
  // wouldn't renew. Approximation: some homeowners face a quarter of the balance at once.
  for (const p of state.housing?.properties ?? []) {
    if (!(p.mortgage?.balance > 0) || !rng.chance(0.06)) continue;
    const due = Math.round(p.mortgage.balance * 0.25);
    if (state.finances.cash >= due) {
      lose(state, due, 'Mortgage called in (renewal refused)');
      p.mortgage.balance -= due;
      ctx.log(`🏠 The bank wouldn't renew the mortgage on your ${String(p.typeName ?? 'home').toLowerCase()} and demanded ${fmt(due)} to carry it. You found it, just.`, '🏠', 'warn');
      ctx.stat('stress', 8);
    } else ctx.log(`🏠 The bank won't renew the mortgage on your ${String(p.typeName ?? 'home').toLowerCase()}. ${y >= 1933 ? 'The new Home Owners\' Loan Corporation may refinance it.' : 'Half the street is in the same position.'}`, '🏠', 'warn');
    break;
  }
}

/* ---------------------------------------------------------------- named crises */

/** Money in shares: index funds and sector stocks in the brokerage account. */
const stockHoldings = (state) => Object.entries(state.investing?.holdings ?? {}).filter(([a]) => a === 'index' || ASSETS[a]?.stock);
const stockValue = (state) => stockHoldings(state).reduce((s, [, h]) => s + h.value, 0);
function markDown(state, m) { for (const [, h] of stockHoldings(state)) h.value = Math.round(h.value * m); }

/** id: { year, where, run(ctx, rng) } — each once a life, where you live, in its year. */
export const CRISES = {
  blackMonday: { year: 1987, where: ['US', 'GB', 'HK', 'AU', 'NZ', 'CA'], run(ctx) {
    const { state } = ctx;
    if (stockValue(state) < ctx.today(2000)) return ctx.log('📉 Black Monday: the stock market fell by more than a fifth in a single day. You had nothing in it, and watched the traders on the news.', '📉', 'info');
    const c = cc(state);
    ctx.prompt({ type: 'moneyShocks.blackMonday', icon: '📉', title: 'Black Monday', text: `${c === 'HK' ? 'The Hong Kong exchange has shut for four days; when it opens, prices will be down by a third or more.' : c === 'US' ? 'The Dow fell 22.6% today, the worst day in its history.' : 'Markets are falling round the world, following Wall Street\'s worst day ever.'} Your shares are worth about ${fmt(stockValue(state) * 0.75)}, down from ${fmt(stockValue(state))}.`, data: {}, options: [
      { id: 'sell', label: '🏃 Sell before it falls further', hint: 'Lock in the loss' },
      { id: 'hold', label: '🧘 Hold, and don\'t look', hint: 'Markets have come back before' },
    ] });
  } },
  northernRock: { year: 2007, where: ['GB'], run(ctx) {
    ctx.log('🏦 Queues outside Northern Rock: the first run on a British bank in over a century. Deposit protection covers only part of the first £35,000, until the Chancellor promises the government will guarantee every penny.', '🏦', 'info');
  } },
  corralito: { year: 2001, where: ['AR'], run(ctx) {
    const { state } = ctx;
    if (state.finances.cash < ctx.today(1500) || state.character.age < 18) return;
    ctx.prompt({ type: 'moneyShocks.corralito', icon: '🔒', title: 'Get Your Dollars Out?', text: 'Deposits are draining from the banks and everyone says the peso can\'t stay at one dollar. Your savings are in a dollar account at the bank.', data: {}, options: [
      { id: 'out', label: '💵 Take the dollars out and keep them at home', hint: 'The colchón: the mattress' },
      { id: 'leave', label: '🏦 Leave them: a dollar account is a dollar account', hint: 'The government has promised' },
    ] });
  } },
  iceland: { year: 2008, where: ['IS'], run(ctx, rng) {
    const { state } = ctx;
    ctx.log('🇮🇸 Glitnir, Landsbanki and Kaupthing have collapsed in a week. The króna has lost half its value, share trading is suspended, and the Prime Minister ended his broadcast with "God bless Iceland". Domestic deposits are guaranteed by emergency law.', '🏦', 'bad');
    if (stockValue(state) > 0) { const before = stockValue(state); markDown(state, 0.2); ctx.log(`Your shares, mostly in Icelandic companies and the banks, lost ${fmt(before - stockValue(state))}.`, '📉', 'bad'); }
    if (state.housing?.market) for (const id of new Set(regionsHere(state).map((r) => r.id))) state.housing.market[id] = Math.round((state.housing.market[id] ?? 1) * 0.8 * 1000) / 1000;
    if ((state.housing?.properties ?? []).some((p) => p.mortgage?.balance > 0)) ctx.log('Your mortgage is indexed to prices, as most here are: as inflation jumps, the balance grows while the house loses value.', '🏠', 'warn');
    const job = state.career?.job;
    if (job && ['finance', 'accounting', 'corporate', 'realestate'].includes(job.professionId) && rng.chance(0.5)) ctx.emit('career:resign', { reason: 'Laid off when the banks collapsed', fired: true });
    ctx.stat('stress', 8);
  } },
  cyprus: { year: 2013, where: ['CY'], run(ctx, rng) {
    const { state } = ctx;
    ctx.log('🇨🇾 The banks were shut for twelve days; now they are open, withdrawals are limited to €300 a day. To pay for the bailout, deposits over €100,000 have been "bailed in".', '🔒', 'bad');
    // Approximation: €100,000 in 2013 taken as about $130,000 of buying power. Bank of Cyprus
    // turned 47.5% of uninsured deposits into shares; Laiki's were mostly lost when it was wound up.
    const over = state.finances.cash - ctx.today(130000);
    if (over > 0) {
      const laiki = rng.chance(0.3);
      const lost = lose(state, over * (laiki ? 0.8 : 0.475), 'Bail-in of uninsured deposits');
      ctx.log(`${laiki ? 'Your bank was Laiki, and Laiki is being wound up' : 'At the Bank of Cyprus, 47.5% of what you held above the limit became bank shares'}: ${fmt(lost)} of your savings is gone.`, '🏦', 'bad');
      ctx.stat('happiness', -10);
    }
    ctx.stat('stress', 6);
  } },
  greece2015: { year: 2015, where: ['GR'], run(ctx) {
    ctx.log('🇬🇷 The banks are closed and capital controls are in: €60 a day from the cash machine, and pensioners queueing outside branches opened only for them.', '🔒', 'warn');
    ctx.stat('stress', 6);
  } },
  lebanon: { year: 2019, where: ['LB'], run(ctx) {
    ctx.log('🇱🇧 The banks closed their doors during the protests, and now your dollars can come out only a few hundred at a time, in lira, at a rate far below the street\'s.', '🔒', 'bad');
    ctx.stat('stress', 8);
  } },
};

function namedCrises(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const ms = state.moneyShocks;
  for (const [id, c] of Object.entries(CRISES)) {
    if (ms.done[id] != null || c.year !== y || !c.where.includes(cc(state))) continue;
    ms.done[id] = y;
    c.run(ctx, rng);
  }
  // The corralito fell in December 2001; the money left in the bank was "pesified" in 2002.
  if (cc(state) === 'AR' && y === 2002 && ms.done.corralito && !ms.done.pesified) {
    ms.done.pesified = y;
    if (ms.corralito === 'leave') {
      // Dollar deposits converted at 1.40 pesos when the peso was heading for nearly four.
      const lost = lose(state, state.finances.cash * 0.45, 'Dollar deposits pesified');
      if (lost) {
        ctx.log(`🔒 The corralito froze your account (250 pesos a week, in cash), and then your dollars were turned into pesos at 1.40 while the street paid nearly four. ${fmt(lost)} of your savings is gone.`, '🔒', 'bad');
        ctx.stat('happiness', -10);
        ctx.stat('stress', 10);
      }
    } else if (ms.corralito === 'out') ctx.log('🔒 Your neighbours\' savings are frozen in the corralito and pesified at a loss. Yours are in dollars in a shoebox at the back of the wardrobe.', '💵', 'good');
  }
}

/* ---------------------------------------------------------------- hyperinflation, lived */

/** The real end of each of MoneyOfTheDay's hyperinflations. */
export const REFORMS = {
  austria1921: 'The League of Nations loan stops the presses; in 1925 the schilling replaces the krone, at 10,000 to one.',
  weimar: 'The Rentenmark arrives in November 1923: one new mark for a trillion old ones.',
  poland1923: 'The złoty replaces the Polish mark in 1924, at 1.8 million marks to one.',
  greece1944: 'After liberation, in November 1944, a new drachma replaces the old at 50 billion to one.',
  hungary1946: 'On 1 August 1946 the forint replaces the pengő: one forint for 400 octillion pengő, the biggest conversion in history.',
  china1948: 'The Communists\' renminbi replaces the Nationalist money as their armies advance.',
  bolivia1985: 'A shock programme stops it within weeks; the boliviano follows in 1987, at a million pesos to one.',
  nicaragua1988: 'The córdoba oro comes in 1991, at five million old córdobas to one.',
  peru1990: 'The "Fujishock" frees prices overnight; the nuevo sol comes in 1991, at a million intis to one.',
  argentina1989: 'Bank deposits have been swapped for ten-year dollar bonds (the Plan Bonex); from 1991 the peso is tied to the dollar, and 10,000 australes become one peso.',
  brazil1990: 'On 1 July 1994 the real arrives, and for the first time in years prices stand still.',
  russia1992: 'Prices are free and so is the rouble; in 1998 three zeros are struck off the notes.',
  yugoslavia1993: 'In January 1994 the "super dinar" arrives, one-to-one with the Deutsche Mark, and the presses stop.',
  zaire1993: 'The nouveau zaïre arrives at three million old zaïres to one, and falls again.',
  angola1996: 'The kwanza is redenominated, and redenominated again.',
  zimbabwe2008: 'In 2009 the Zimbabwe dollar is abandoned: shops price in US dollars and rand, and the trillion-dollar notes are sold to tourists as souvenirs.',
  venezuela2018: 'Five zeros come off in 2018 (the bolívar soberano) and six more in 2021 (the bolívar digital); shops quietly price in dollars.',
};
/** What a day of it was like, by place. */
const DAYS = {
  weimar: 'Pay comes twice a day now, and wives wait at the factory gate to run it to the shops before the afternoon prices go up. Children build kites out of banknotes.',
  hungary1946: 'Prices are chalked up in the morning and rubbed out by lunch. Wages are paid daily, and there is a special "tax pengő" whose value is announced on the radio every day.',
  greece1944: 'Under occupation, people trade in olive oil, cigarettes and gold sovereigns; the drachma lights the stove.',
  zimbabwe2008: 'Shelves are empty; the price of bread changes between the queue and the till, and the cash machine gives out a day\'s bus fare at most.',
  argentina1989: 'Supermarket staff walk the aisles with price guns, re-marking the tins twice a day.',
  venezuela2018: 'You pay for coffee with a brick of notes, or by bank transfer; teachers earn a few dollars a month and queue for flour.',
  yugoslavia1993: 'Shops price in Deutsche Marks under the counter; pensions are spent the morning they\'re paid.',
};

function hyperLife(ctx) {
  const { state } = ctx;
  const h = hyperHere(state);
  if (!h || state.character.age < 16) return;
  const ms = state.moneyShocks;
  const y = yearNow(state);
  if (!ms.done[`hyperDay.${h.id}`]) {
    ms.done[`hyperDay.${h.id}`] = y;
    ctx.log(`🔥 ${DAYS[h.id] ?? `Prices in the ${h.money} go up while you queue; nobody keeps notes a day longer than they must.`}`, '🔥', 'warn');
  }
  const salary = state.career?.job?.salary ?? 0;
  if (salary > 0) {
    if (ms.hyperPay?.id !== h.id && !state.prompts.some((p) => p.type === 'moneyShocks.payday')) {
      ctx.prompt({ type: 'moneyShocks.payday', icon: '💸', title: 'Payday', text: `Your pay in the ${h.money} is worth less every hour you hold it.`, data: { id: h.id }, options: [
        { id: 'run', label: '🏃 Spend it the moment it\'s in your hand', hint: 'Tiring; keeps most of it' },
        { id: 'kind', label: '🥫 Ask to be paid in goods or foreign money', hint: 'If the boss agrees' },
        { id: 'nothing', label: '🤷 Carry on as usual', hint: 'Prices outrun the pay' },
      ] });
    }
    // Pay fixed in the morning and spent at night loses part of its worth. Approximation: a fifth
    // of the year's pay by default, far less if you spend it at once.
    const share = { run: 0.05, kind: 0.08, refused: 0.15, nothing: 0.2 }[ms.hyperPay?.id === h.id ? ms.hyperPay.choice : 'nothing'] ?? 0.2;
    const lost = lose(state, salary * share, 'Wages eaten by inflation before they were spent');
    if (lost) { ctx.log(`💸 Your pay lost ${fmt(lost)} of its worth between payday and the shops this year.`, '💸', 'warn'); ctx.stat('stress', 4); }
  }
  if (y === h.years[1] && REFORMS[h.id] && !ms.done[`reform.${h.id}`]) {
    ms.done[`reform.${h.id}`] = y;
    ctx.log(`💱 ${REFORMS[h.id]}`, '💱', 'milestone');
  }
}

/* ---------------------------------------------------------------- high inflation */

/**
 * Years of high (not hyper) inflation that ate cash in the local money: [first, last] year,
 * roughly the yearly rate, and what it was like. From IMF and World Bank CPI series, rounded.
 */
export const HIGHS = [
  { id: 'israel1980', years: [1979, 1985], where: ['IL'], rate: 1.5, text: 'Prices rise 100, then 400 percent a year. Everyone keeps savings in dollars or index-linked accounts; the shekel replaced the pound in 1980 and lost its value anyway.', end: 'The stabilisation plan of July 1985 halts it; the new shekel replaces the old at a thousand to one.' },
  { id: 'argentina1975', years: [1975, 1988], where: ['AR'], rate: 1.5, text: 'After the Rodrigazo, prices rise more than a hundred percent a year; anyone with savings keeps them in dollars.', end: null },
  { id: 'mexico1982', years: [1982, 1988], where: ['MX'], rate: 0.8, text: 'The peso has been devalued and the banks nationalised; prices rise 60 to 160 percent a year.', end: 'Inflation is tamed by 1989; in 1993 the new peso strikes off three zeros.' },
  { id: 'brazil1980', years: [1980, 1988], where: ['BR'], rate: 1.5, text: 'Prices rise a hundred, then hundreds of percent a year; wages are indexed, savings are not.', end: null },
  { id: 'turkey1980', years: [1978, 2002], where: ['TR'], rate: 0.6, text: 'Prices rise 30 to 100 percent a year, year after year; you count in millions of lira and save in marks or gold.', end: 'In 2005 the new lira strikes off six zeros.' },
  { id: 'russia1994', years: [1994, 1995], where: ['RU'], rate: 1.8, text: 'Inflation is down from the thousands to the hundreds of percent; your savings are still melting.', end: null },
  { id: 'venezuela2020', years: [2020, 2021], where: ['VE'], rate: 2, text: 'The worst is over, they say; prices still rise thousands of percent, and the dollar is the real money now.', end: null },
  { id: 'zimbabwe2019', years: [2019, 2020], where: ['ZW'], rate: 2, text: 'The new Zimbabwe dollar is falling just as the old one did; shop prices change by the week.', end: null },
  { id: 'lebanon2020', years: [2020, 2023], where: ['LB'], rate: 1.5, text: 'The lira has lost nine-tenths of its value and the price of bread has tripled; the dollars in the banks are "lollars", which no one will pay out.', end: null },
  { id: 'turkey2021', years: [2021, 2024], where: ['TR'], rate: 0.6, text: 'The lira is sliding; prices rose 85% in a year. People buy gold, dollars, cars, anything that isn\'t lira.', end: null },
  { id: 'argentina2022', years: [2022, 2024], where: ['AR'], rate: 1.5, text: 'Prices rose 95% last year and are heading for 200%. The street rate for the dollar (the blue) is double the official one.', end: null },
];
/** The year's high inflation where you live (never during a hyperinflation), or null. */
export const highHere = (state) => (hyperHere(state) ? null : HIGHS.find((h) => { const y = yearNow(state); return h.where.includes(cc(state)) && y >= h.years[0] && y <= h.years[1]; }) ?? null);

function highLife(ctx, rng) {
  const { state } = ctx;
  const h = highHere(state);
  if (!h || state.character.age < 18) return;
  const ms = state.moneyShocks;
  const y = yearNow(state);
  if (ms.high?.id !== h.id) {
    ms.high = { id: h.id, choice: null };
    ctx.prompt({ type: 'moneyShocks.high', icon: '📈', title: 'Prices Keep Rising', text: `${h.text} What do you do with your savings?`, data: { id: h.id }, options: [
      { id: 'dollars', label: '💵 Into dollars (or gold) and keep them safe', hint: 'At the street rate; not always legal' },
      { id: 'goods', label: '🧱 Into bricks, a car, anything that keeps', hint: 'Keeps most of it' },
      { id: 'local', label: '🏦 Keep it in the bank in local money', hint: 'Interest never keeps up' },
    ] });
  }
  if (state.finances.cash >= ctx.today(500)) {
    // A real loss on cash held in the local money: part of a year's inflation, since people
    // mostly shelter savings once prices run. Approximation, scaled by what you chose.
    const base = clamp(h.rate * 0.15, 0.05, 0.35);
    const mult = { dollars: 0.15, goods: 0.35, local: 1 }[ms.high.choice] ?? 1;
    const lost = lose(state, state.finances.cash * base * mult * rng.float(0.8, 1.2), 'Savings eaten by inflation');
    if (lost) ctx.log(`📈 Inflation took ${fmt(lost)} of real value from your savings this year.`, '📈', mult < 0.5 ? 'info' : 'warn');
  }
  if (y === h.years[1] && h.end && !ms.done[`highEnd.${h.id}`]) { ms.done[`highEnd.${h.id}`] = y; ctx.log(`💱 ${h.end}`, '💱', 'info'); }
}

/* ---------------------------------------------------------------- module */

export const MoneyShocksModule = {
  id: 'moneyShocks',
  order: 1.12,
  init(state) { state.moneyShocks ??= { done: {} }; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.economy || !state.finances || !state.character.alive) return;
    const rng = msRng(state);
    bankRun(ctx, rng);
    depressionBanks(ctx, rng);
    namedCrises(ctx, rng);
    hyperLife(ctx);
    highLife(ctx, rng);
  },
  resolvers: {
    bankRun(ctx, data, optionId) {
      const { rng } = ctx;
      if (optionId === 'queue') {
        if (rng.chance(0.65)) { ctx.stat('stress', 5); return ctx.log('You stood in the queue for five hours and walked out with every penny in an envelope inside your coat.', '💵', 'good'); }
        bankFails(ctx, rng, 'The doors shut while you were twenty places from the counter, and they never reopened.');
        return;
      }
      if (rng.chance(0.55)) return ctx.log('You left your money where it was. The bank paid out to everyone who asked, the queue melted away, and it held.', '🏦', 'good');
      bankFails(ctx, rng, 'The bank didn\'t open the next morning.');
    },
    blackMonday(ctx, data, optionId) {
      const { state } = ctx;
      const c = cc(state);
      markDown(state, 0.75);
      if (optionId === 'sell') {
        let got = 0;
        for (const [a] of stockHoldings(state)) got += sell(ctx, a, 1);
        return ctx.log(`You sold everything near the bottom for ${fmt(got)}.${c === 'NZ' ? ' Here the market went on falling for months: you were right.' : ' Within two years prices were back where they had been.'}`, '📉', c === 'NZ' ? 'info' : 'warn');
      }
      // Wall Street ended 1987 slightly up; New Zealand's market lost about 60% and took years to
      // recover; Hong Kong and Australia ended the year somewhat down. Approximation.
      markDown(state, ({ NZ: 0.55, HK: 0.9, AU: 0.9 }[c] ?? 1) / 0.75);
      ctx.log(c === 'NZ' ? 'You held on. The New Zealand market kept falling for months, and companies you owned went under.' : 'You held on, and by the end of the year the market had climbed most of the way back.', '🧘', c === 'NZ' ? 'bad' : 'good');
    },
    corralito(ctx, data, optionId) {
      ctx.state.moneyShocks.corralito = optionId;
      if (optionId === 'out') {
        ctx.stat('stress', 3);
        if (ctx.rng.chance(0.05)) { const lost = lose(ctx.state, ctx.state.finances.cash * 0.2, 'Savings stolen from home'); return ctx.log(`You took your dollars home. Burglars found some of them: ${fmt(lost)} gone.`, '🦹', 'bad'); }
        return ctx.log('You took your dollars out and hid them at home, like half the country.', '💵', 'info');
      }
      ctx.log('You left your dollars in the bank.', '🏦', 'info');
    },
    payday(ctx, data, optionId) {
      const ms = ctx.state.moneyShocks;
      const choice = optionId === 'kind' && !ctx.rng.chance(0.6) ? 'refused' : optionId;
      ms.hyperPay = { id: data.id, choice };
      if (choice === 'run') { ctx.stat('stress', 6); return ctx.log('Payday is a race now: the envelope at noon, the shops by one, before the prices change.', '🏃', 'info'); }
      if (choice === 'kind') return ctx.log('Your employer agreed to pay part of your wages in goods and foreign money.', '🥫', 'good');
      if (choice === 'refused') return ctx.log('Your employer refused: wages are paid in the national money. You spend it as fast as you can.', '🙅', 'warn');
      ctx.log('You carried on as usual, and watched your pay shrink.', '🤷', 'warn');
    },
    high(ctx, data, optionId) {
      ctx.state.moneyShocks.high = { id: data.id, choice: optionId };
      if (optionId === 'dollars') ctx.log('You changed your savings into dollars at the street rate and kept them close.', '💵', 'info');
      else if (optionId === 'goods') ctx.log('You put your savings into things that hold their worth.', '🧱', 'info');
      else ctx.log('You kept your savings in the bank, in local money.', '🏦', 'warn');
    },
  },
};
