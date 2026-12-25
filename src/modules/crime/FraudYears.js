/**
 * The frauds of history, lived from below: the investor, the shareholder, the employee who hears
 * something. (WhiteCollar.js is the player running a scheme; NamedFirms.js puts the staff of
 * Enron, Arthur Andersen and WorldCom inside their firm's collapse. This is everyone else.)
 *
 *   Ponzi and pyramids   Charles Ponzi's Securities Exchange Company (Boston, 1920), the
 *                        Send-a-Dime chain letter (Denver, 1935), MMM (Russia, 1994), Caritas
 *                        (Romania, 1992–94), Albania's pyramid funds (1996–97), Madoff (Dec 2008),
 *                        DMG (Colombia, 2008); and, anywhere after 1980, a friend's "business
 *                        opportunity" that needs you to recruit.
 *   Shareholders         Enron (2001), WorldCom (2002), Wirecard (Germany, 2020): if you held
 *                        stocks then, some of it may have been theirs. The securities class
 *                        actions paid a little back years later.
 *   The tip              an employee of a big firm hears of a takeover before it's announced. What
 *                        trading on it means depends on the year: legal in America before 1934
 *                        and in Britain before the Companies Act 1980; a crime after.
 *   Embezzlement         the trusted bookkeeper who has been skimming from your business.
 *
 * The collapses are history's: you choose whether you were in, not whether it fell.
 *
 * state.fraudYears = { seed, seen: [id], stakes: { [id]: { amount, year } }, tipAge, books }
 * Its own random stream, so the rest of the year rolls as it always did.
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { stockBlock } from '../world/Regimes.js';
import { commitOffense } from '../legal/JusticeSystem.js';

const cc = (state) => state.character?.countryId ?? 'US';
const prof = (state) => String(state.career?.job?.professionId ?? '').replace(/^[a-z]{2}_/, '');
const BIG = ['large', 'enterprise', 'mega'];
const NEW_ENGLAND = ['MA', 'RI', 'NH', 'ME', 'CT', 'VT'];
const fy = (state) => (state.fraudYears ??= { seen: [], stakes: {} });
const frng = (state) => {
  const f = fy(state);
  f.seed = ((f.seed ?? (((state.world?.seed ?? 7) * 2654435761) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(f.seed);
};
const cashOf = (state) => state.finances?.cash ?? 0;
const worth = (state) => cashOf(state) + Object.values(state.investing?.holdings ?? {}).reduce((s, h) => s + (h.value ?? 0), 0);

/* ------------------------------------------------------------------ */
/* Ponzi schemes and pyramids: the offer, then the collapse            */
/* ------------------------------------------------------------------ */
/**
 * offer: [from, to] the years it was sold; falls: the year it came apart (same year allowed).
 * stake: today's dollars put in; back: the share you get back at the collapse; recover: a later
 * year and share from a trustee or receiver.
 */
export const SCHEMES = {
  ponzi1920: {
    icon: '📮', title: 'Fifty Percent in Forty-Five Days', offer: [1920, 1920], falls: 1920, stake: 2500, back: 0, minWorth: 3000,
    where: (s) => cc(s) === 'US' && NEW_ENGLAND.includes(stateIdOf(s)),
    text: 'A Mr. Ponzi on School Street in Boston pays fifty percent in forty-five days, by buying international postal reply coupons cheap abroad and redeeming them here. The line outside his Securities Exchange Company goes round the block, and your neighbour got paid.',
    early: 0.25, earlyText: 'You took your money out in July, half again what you put in. In August the Boston Post and the auditors brought it all down.',
    fallText: 'In August 1920 the Boston Post showed there weren\'t enough reply coupons in the world. Ponzi was arrested; six banks went down with him.',
    recover: { after: 5, share: 0.35, text: 'Years after Ponzi went to prison, the receivers paid out a last dividend: roughly a third of what you put in.' }, // Approximation: receivers paid about 37 cents on the dollar.
  },
  chain1935: {
    icon: '✉️', title: 'The Send-a-Dime Letter', offer: [1935, 1935], falls: 1935, stake: 3, back: 0, minWorth: 0,
    where: (s) => cc(s) === 'US',
    text: 'A letter from Denver: mail a dime to the top name on the list, add yours at the bottom, send it to five friends. When your name reaches the top, 1,562.50 dollars in dimes will come in the post. The Denver post office is buried in them.',
    fallText: 'The Post Office ruled the chain letters a lottery by mail and stopped delivering them. Hardly anyone saw a dime come back.',
  },
  mmm1994: {
    icon: '🦋', title: 'MMM', offer: [1994, 1994], falls: 1994, stake: 1500, back: 0, minWorth: 500,
    where: (s) => cc(s) === 'RU',
    text: 'On television every night Lyonya Golubkov buys his wife fur boots with his MMM shares. The price goes up every week; Sergei Mavrodi sets it himself. Your colleague doubled her money since February.',
    early: 0.2, earlyText: 'You sold in early July, ahead of the crowd. A fortnight later it fell.',
    fallText: 'At the end of July 1994 MMM\'s shares fell to almost nothing overnight. Crowds besieged the office on Varshavskoye Shosse; millions had put their savings in.',
  },
  caritas1993: {
    icon: '🏛️', title: 'Caritas', offer: [1992, 1993], falls: 1994, stake: 1000, back: 0, minWorth: 400,
    where: (s) => cc(s) === 'RO',
    text: 'In Cluj, Caritas promises eight times your money in three months. Busloads come from all over Romania to queue; the mayor praises it.',
    early: 0.3, earlyText: 'Your eightfold came back. You put it all in again, as most did.',
    fallText: 'Caritas stopped paying in 1994 and collapsed. Hundreds of thousands of families lost their savings.',
  },
  albania1996: {
    icon: '🔻', title: 'The Funds', offer: [1995, 1996], falls: 1997, stake: 2000, back: 0, minWorth: 500,
    where: (s) => cc(s) === 'AL',
    text: 'Vefa, Gjallica, Sudja, Xhaferri: the funds pay ten, twenty, thirty percent a month. Families are selling their flats and their cows to put the money in, and the government says nothing.',
    fallText: 'In January 1997 the funds collapsed one after another. People had put in about half the country\'s yearly income. The protests became an uprising; the armouries were looted and the state fell apart in the south.',
  },
  madoff2008: {
    icon: '🗽', title: 'The Fund That Never Loses', offer: [2002, 2007], falls: 2008, stake: 500000, back: 0, minWorth: 1500000,
    where: (s) => ['US', 'GB', 'FR', 'CH', 'ES', 'IL', 'AT'].includes(cc(s)),
    text: (s) => `${cc(s) === 'US' ? 'A friend at the club' : 'Your private banker'} can get you into a fund that invests with Bernard L. Madoff Investment Securities: about one percent a month, every month, for years. It's closed to new money — but he can make an exception.`,
    fallText: 'On 11 December 2008 Bernard Madoff told his sons the business was "one big lie" and they told the FBI. There had been no trading for years. The statements had been invented on the seventeenth floor.',
    recover: { after: 8, share: 0.6, text: 'The court-appointed trustee clawed back billions from those who had taken out more than they put in. Years later your claim had been paid back in part.' }, // Approximation: the SIPC trustee had returned most of the principal of allowed claims by the 2020s.
  },
  dmg2008: {
    icon: '💳', title: 'The Prepaid Cards', offer: [2007, 2008], falls: 2008, stake: 1200, back: 0, minWorth: 300,
    where: (s) => cc(s) === 'CO',
    text: 'DMG sells prepaid cards and pays back up to three times their value in goods and cash. Everyone in Putumayo and Nariño seems to be in it, and the "captadoras" on every corner promise 150 percent.',
    fallText: 'In November 2008 the government declared an economic emergency and closed the pyramids. Riots in Pasto and Putumayo; DMG\'s founder was arrested in Panama.',
  },
};

/** Shareholder collapses: the stock holding hit, and what the class action paid back later. */
export const COLLAPSES = {
  enron: { year: 2001, cc: ['US'], assets: ['energy', 'index'], loss: 0.08, icon: '📉', text: 'Enron, seventh-largest company in America, filed for bankruptcy on 2 December 2001. Its partnerships had hidden billions of debt. Some of what you held was Enron.',
    recover: { year: 2008, share: 0.08, text: 'The Enron shareholders\' class action, led by the University of California, closed with 7.2 billion dollars from the banks. Your cheque was small.' } },
  worldcom: { year: 2002, cc: ['US'], assets: ['tech', 'index'], loss: 0.06, icon: '📉', text: 'WorldCom confessed in June 2002 to booking billions in ordinary costs as investment; a month later it was the biggest bankruptcy in American history. Your stocks took the hit.',
    recover: { year: 2005, share: 0.08, text: 'The WorldCom securities class action settled for over six billion dollars, much of it from the banks that sold the bonds.' } },
  wirecard: { year: 2020, cc: ['DE', 'AT'], assets: ['tech', 'finance', 'index'], loss: 0.12, icon: '📉', text: 'Wirecard, the Munich payments company in the DAX, said in June 2020 that 1.9 billion euros "probably do not exist". BaFin had spent the year before banning bets against it and filing complaints against the Financial Times reporters. A week later it was insolvent.' },
};

/* ------------------------------------------------------------------ */
/* Insider trading: what the law said, when                            */
/* ------------------------------------------------------------------ */
const EU_1992 = ['BE', 'DK', 'ES', 'GR', 'IE', 'LU', 'NL', 'PT', 'AT', 'SE', 'FI']; // Approximation: the EEC directive of 1989 was to be in force by June 1992.
/**
 * 'legal' (no law against it), 'grey' (a law on the books, hardly enforced), 'crime'.
 * US: Securities Exchange Act 1934 (section 16(b) short-swing profits); the SEC's Cady, Roberts
 * ruling (1961) made trading on a tip a fraud. GB: Companies Act 1980. FR: law of 23 Dec 1970.
 * DE: voluntary guidelines from 1970, a crime from the WpHG in August 1994. JP: the 1988 amendment,
 * in force April 1989. IT: law 157 of 1991. IN: SEBI's regulations of 1992. CA: Ontario 1966.
 */
export function insiderLaw(countryId, y) {
  const rule = { US: [[1961, 'crime'], [1934, 'grey']], GB: [[1980, 'crime']], FR: [[1970, 'crime']], DE: [[1994, 'crime'], [1970, 'grey']],
    JP: [[1989, 'crime']], IT: [[1991, 'crime']], IN: [[1992, 'crime']], CA: [[1966, 'crime']], AU: [[1971, 'crime']] }[countryId]
    ?? (EU_1992.includes(countryId) ? [[1992, 'crime']] : [[1995, 'crime'], [1960, 'grey']]); // Approximation: most other markets had insider rules by the mid-1990s.
  return rule.find(([from]) => y >= from)?.[1] ?? 'legal';
}
const LAW_LINE = {
  legal: { US: 'There is no law against it. In the 1920s the pools on Wall Street do far worse.', GB: 'It isn\'t a crime here: the City frowns on it, and that\'s all.', other: 'Nothing in the law forbids it.' },
  grey: { US: 'Officers and directors have to hand back short-swing profits under the 1934 Act; a tip passed down the corridor is rarely pursued.', DE: 'The exchanges\' voluntary insider guidelines ask you not to. Nobody has ever been punished under them.', other: 'There are rules, on paper.' },
  crime: { other: 'It is insider trading, and a crime.' },
};
const lawLine = (kind, c) => LAW_LINE[kind][c] ?? LAW_LINE[kind].other;

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */
const pending = (state) => state.prompts?.some((p) => String(p.type).startsWith('fraudYears.'));

function hitHoldings(state, assets, share) {
  const h = state.investing?.holdings ?? {};
  const key = assets.find((a) => (h[a]?.value ?? 0) > 0);
  if (!key) return 0;
  const lost = Math.round(h[key].value * share);
  h[key].value -= lost;
  return lost;
}

export function fraudYearsTick(ctx) {
  const { state } = ctx;
  if (!state.character.alive || state.character.age < 18) return;
  const f = fy(state);
  const y = yearNow(state);
  const rng = frng(state);
  // Collapses and recoveries of schemes you were in.
  for (const [id, stake] of Object.entries(f.stakes)) {
    const s = SCHEMES[id];
    if (!s) continue;
    if (!stake.done && y >= s.falls) {
      stake.done = y;
      ctx.log(`${s.fallText} ${stake.out ? '' : 'Your money went with it.'}`.trim(), s.icon, stake.out ? 'info' : 'bad');
      if (!stake.out) { ctx.stat('happiness', -8); ctx.stat('stress', 8); }
    }
    if (stake.done && !stake.out && s.recover && !stake.recovered && y >= stake.done + s.recover.after) {
      stake.recovered = y;
      ctx.earn(Math.round(stake.amount * s.recover.share), 'Recovered from a fraud');
      ctx.log(s.recover.text, '📬', 'finance');
    }
  }
  // Shareholders in the great accounting frauds.
  for (const [id, c] of Object.entries(COLLAPSES)) {
    if (y === c.year && c.cc.includes(cc(state)) && !f.seen.includes(id)) {
      f.seen.push(id);
      const lost = rng.chance(0.4) ? hitHoldings(state, c.assets, c.loss) : 0;
      if (lost) { (f.losses ??= {})[id] = lost; ctx.log(`${c.text} You lost about $${lost.toLocaleString()}.`, c.icon, 'bad'); }
    }
    if (c.recover && y === c.recover.year && f.losses?.[id]) {
      ctx.earn(Math.round(f.losses[id] * c.recover.share), 'Class action settlement');
      ctx.log(c.recover.text, '📬', 'finance');
      delete f.losses[id];
    }
  }
  if (pending(state) || state.legal?.incarceration) return;
  // A scheme on offer this year.
  for (const [id, s] of Object.entries(SCHEMES)) {
    if (f.seen.includes(id) || y < s.offer[0] || y > s.offer[1] || !s.where(state)) continue;
    if (worth(state) < ctx.today(s.minWorth) || cashOf(state) < ctx.today(s.stake) * 0.5 || !rng.chance(s.minWorth > 100000 ? 0.3 : 0.45)) continue;
    f.seen.push(id);
    const stake = Math.min(Math.max(1, ctx.today(s.stake)), Math.max(1, Math.round(cashOf(state) * 0.6)));
    return void ctx.prompt({
      type: 'fraudYears.scheme', icon: s.icon, title: s.title, text: typeof s.text === 'function' ? s.text(state) : s.text,
      data: { id, stake },
      options: [
        { id: 'in', label: `💸 Put in $${stake.toLocaleString()}`, tone: 'danger', hint: 'Everyone else is' },
        { id: 'out', label: '🙅 Keep your money', hint: 'If it sounds too good to be true…' },
      ],
    });
  }
  // A friend's pyramid "opportunity", anywhere with a market economy, after 1980.
  if (y >= 1980 && !stockBlock(state) && !f.mlmAge && state.character.age >= 20 && rng.chance(0.02)) {
    f.mlmAge = state.character.age;
    const stake = ctx.today(3000);
    return void ctx.prompt({
      type: 'fraudYears.mlm', icon: '🔺', title: 'A Business Opportunity',
      text: `An old friend wants to tell you about an opportunity: buy a starter kit for $${stake.toLocaleString()}, and you earn on everyone you bring in, and everyone they bring in. The money is in the recruiting, not the products.`,
      data: { stake },
      options: [{ id: 'join', label: '🧴 Buy the kit', hint: `$${stake.toLocaleString()}` }, { id: 'no', label: '🙅 Say no, kindly' }],
    });
  }
  // The tip: an employee of a big firm hears about a takeover.
  const job = state.career?.job;
  const trader = (job?.abilities ?? []).includes('trade');
  if (job && !trader && BIG.includes(job.employer?.size) && (job.grade ?? 0) >= 3 && !stockBlock(state)
      && state.character.age - (f.tipAge ?? -99) >= 12 && rng.chance(0.03)) {
    f.tipAge = state.character.age;
    const kind = insiderLaw(cc(state), y);
    return void ctx.prompt({
      type: 'fraudYears.tip', icon: '🤫', title: 'Before the Announcement',
      text: `Your company will announce in two weeks that it is buying a smaller rival, at a big premium to its share price. Very few people know; you are one of them. ${lawLine(kind, cc(state))}`,
      data: { kind },
      options: [
        { id: 'buy', label: '📈 Buy the rival\'s shares now', tone: kind === 'crime' ? 'danger' : undefined, hint: kind === 'crime' ? 'Insider trading' : kind === 'grey' ? 'Legal, mostly' : 'Not against the law — yet' },
        { id: 'friend', label: '📞 Mention it to a friend', tone: kind === 'crime' ? 'danger' : undefined, hint: kind === 'crime' ? 'Tipping is a crime too' : 'They\'ll owe you' },
        { id: 'no', label: '🤐 Keep it to yourself' },
      ],
    });
  }
  // The bookkeeper: your own business is being skimmed.
  const biz = state.business?.current;
  if (biz && !f.books && state.character.age >= 25 && rng.chance(0.015)) {
    f.books = state.character.age;
    const took = ctx.today(rng.int(15000, 90000));
    ctx.prompt({
      type: 'fraudYears.bookkeeper', icon: '🧾', title: 'The Bookkeeper',
      text: `Your accountant noticed checks to a supplier nobody has heard of. Your bookkeeper of many years at ${biz.name ?? 'the business'} has taken about $${took.toLocaleString()}. She is in tears and says she will pay it back.`,
      data: { took },
      options: [
        { id: 'police', label: '🚔 Call the police', hint: 'And testify' },
        { id: 'repay', label: '🤝 Fire her and take a repayment plan', hint: 'Some of it comes back' },
        { id: 'forgive', label: '🕊️ Let her go quietly', hint: 'It\'s gone' },
      ],
    });
  }
}

export const FraudYearsResolvers = {
  scheme(ctx, data, optionId) {
    const { state } = ctx;
    const f = fy(state);
    const s = SCHEMES[data.id];
    if (!s) return;
    if (optionId !== 'in') return ctx.log(rngLine(state, ['You kept your money in your pocket.', 'You said it sounded too good to be true.']), '🙅');
    if (!ctx.spend(data.stake, s.title, { credit: true })) return ctx.log('You couldn\'t raise the money in time.', s.icon);
    const rng = frng(state);
    const out = Boolean(s.early && rng.chance(s.early));
    f.stakes[data.id] = { amount: data.stake, year: yearNow(state), out };
    if (out) {
      // Paid out early, with other investors' money.
      ctx.earn(Math.round(data.stake * 1.5), 'Returns paid out');
      return ctx.log(s.earlyText, s.icon, 'finance');
    }
    ctx.log('You put the money in. The first statements looked wonderful.', s.icon, 'warn');
  },
  mlm(ctx, data, optionId) {
    const { state } = ctx;
    if (optionId !== 'join') return ctx.log('You said no. Your friend went quiet for a while.', '🙅');
    if (!ctx.spend(data.stake, 'Starter kit', { credit: true })) return ctx.log('You couldn\'t afford the kit.', '🔺');
    const back = Math.round(data.stake * frng(state).float(0, 0.5));
    if (back) ctx.earn(back, 'Recruiting commissions');
    ctx.stat('stress', 4);
    ctx.log('You sold a little, recruited your cousin and lost most of the money. Most people in these schemes do.', '🔺', 'bad');
  },
  tip(ctx, data, optionId) {
    const { state } = ctx;
    if (optionId === 'no') return ctx.log('You kept it to yourself. When the deal was announced the rival\'s shares jumped forty percent.', '🤐');
    const rng = frng(state);
    const profit = ctx.today(rng.int(8000, 45000));
    if (optionId === 'buy') ctx.earn(profit, 'Trading profit');
    if (data.kind === 'legal') return ctx.log(optionId === 'buy' ? 'You bought, the deal was announced, you sold. Nobody thought anything of it then.' : 'Your friend bought, and was grateful. Nobody thought anything of it then.', '📈', 'finance');
    if (data.kind === 'grey') {
      if (optionId === 'buy' && (state.career.job?.grade ?? 0) >= 6 && rng.chance(0.3)) {
        ctx.spend(profit, 'Short-swing profits handed back', { allowDebt: true });
        return ctx.log('A shareholder\'s lawyer made you hand the profit back to the company.', '⚖️', 'warn');
      }
      return ctx.log('You made money on it. It wasn\'t quite against the law, and nobody asked.', '📈', 'finance');
    }
    // A crime: the exchanges watch for trading ahead of deals.
    commitOffense(ctx, { offenseId: 'insiderTrading', context: optionId === 'buy' ? 'trading ahead of a takeover' : 'tipping a friend about a takeover', discovery: clamp(0.15 + (yearNow(state) - 1980) / 200, 0.15, 0.4), evidence: 0.75 });
    ctx.log(optionId === 'buy' ? 'You bought, the deal was announced, you sold. The exchange\'s surveillance software flags trades like yours.' : 'Your friend bought heavily. If they ask your friend where the idea came from…', '📈', 'warn');
  },
  bookkeeper(ctx, data, optionId) {
    const { state } = ctx;
    ctx.spend(data.took, 'Embezzled by an employee', { allowDebt: true });
    if (optionId === 'police') {
      ctx.stat('stress', 6);
      return ctx.log('She was charged with embezzlement and pleaded guilty. The court ordered restitution; you saw a little of it.', '🚔', 'info');
    }
    if (optionId === 'repay') {
      ctx.earn(Math.round(data.took * frng(state).float(0.2, 0.6)), 'Repayments from a former employee');
      return ctx.log('She paid some of it back, a few hundred a month, until she couldn\'t.', '🤝');
    }
    ctx.log('You let her go without a word to anyone. You check every statement yourself now.', '🕊️');
  },
};

const rngLine = (state, lines) => frng(state).pick(lines);

export const FraudYearsModule = {
  id: 'fraudYears',
  order: 61.7,
  init(state) { fy(state); },
  onAgeUp(ctx) { fraudYearsTick(ctx); },
  resolvers: FraudYearsResolvers,
};
