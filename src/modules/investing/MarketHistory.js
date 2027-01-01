/**
 * The real market years where you live: the panics of 1825, 1873 and 1907, the Wall Street
 * Crash, Black Monday, Tokyo's bubble, the dot-com bust, 2008 and the pandemic crash, each on
 * its own exchange and in its own year (Exchanges.MARKET_YEARS). A dated crash pulls the year's
 * market return down to at least its historical fall (it never doubles a fall the economy has
 * already made), and a dated mania starts the stock market's bubble in the right sector.
 *
 * Investors read it as their own news; everyone else sees a headline. Securities laws are
 * logged only for people with money in the market. Now and then the period's own temptation
 * comes along: a bucket shop, a margin account in the 1920s, a privatisation share issue,
 * an online day-trading account in the late 1990s.
 *
 * state.marketHistory = { margin: { stake, exposure, age } | null }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stockBlock } from '../world/Regimes.js';
import { SECTORS } from '../economy/EconomyEngine.js';
import { exchangeAt, marketYear, SECURITIES_LAWS } from './Exchanges.js';

const rngFor = (state) => new Random(((state.world?.seed ?? 1) * 48271 + state.character.age * 7919 + 0x3a7c) >>> 0);

/** What you have in shares, funds and accounts (today's dollars). */
export function marketExposure(state) {
  const inv = state.investing;
  const held = Object.values(inv?.holdings ?? {}).reduce((t, h) => t + (h.value ?? 0), 0) + (inv?.ira?.roth?.value ?? 0) + (inv?.ira?.traditional?.value ?? 0);
  const shares = Object.keys(state.stocks?.positions ?? {}).length ? 1000 : 0;
  return held + shares + (state.marketHistory?.margin?.stake ?? 0);
}

/**
 * The period's temptations, by country and year. Each offers a risky way in, a plainer one and
 * a pass. Privatisation issues are the real ones (BT 1984, British Gas 1986, NTT 1987, Deutsche
 * Telekom 1996); firstDay is roughly how far the shares rose on their first day.
 */
const TIPS = [
  { id: 'bucket', when: (cc, y) => cc === 'US' && y >= 1880 && y < 1915, title: 'A Bucket Shop',
    text: 'A bucket shop off Broad Street will take your bet on where a stock goes, at the price on its ticker tape, for a few dollars a share. No shares change hands: the house keeps your money if you lose.',
    risky: 'Bet $500 on the tape', plain: 'Buy shares outright through a Stock Exchange broker' },
  { id: 'margin', when: (cc, y) => ['US', 'CA'].includes(cc) && y >= 1924 && y <= 1929, title: 'Buying on Margin',
    text: 'Your broker will lend you nine dollars for every one you put up, against the shares themselves. Everyone you know is doing it, and the market has only gone up.',
    risky: 'Put $2,000 down on margin (10 to 1)', plain: 'Buy $2,000 of shares outright' },
  { id: 'privatisation', when: (cc, y) => (cc === 'GB' && (y === 1984 || y === 1986)) || (cc === 'JP' && y === 1987) || (cc === 'DE' && y === 1996), title: 'A Share Issue for Everyone',
    text: (cc, y) => (cc === 'GB' ? (y === 1984 ? 'The government is selling half of British Telecom to the public, and the adverts are everywhere. Small investors get first call on the shares.' : 'British Gas is being sold to the public: "If you see Sid, tell him." Small applicants are promised a share of the issue.')
      : cc === 'JP' ? 'The state is selling shares in NTT, the telephone company, by lottery to small investors. Millions have applied.'
        : 'Deutsche Telekom is floating: the "people\'s share", advertised on television as a safe bet for ordinary savers.'),
    firstDay: (cc, y) => (cc === 'GB' ? (y === 1984 ? 0.86 : 0.25) : cc === 'JP' ? 0.2 : 0.2),
    risky: null, plain: 'Apply for $2,000 of shares' },
  { id: 'daytrade', when: (cc, y) => ['US', 'KR', 'GB', 'CA'].includes(cc) && y >= 1998 && y <= 2000, title: 'Day Trading',
    text: 'A friend quit his job to day-trade internet stocks from home with an online account, and says he made a year\'s pay last month.',
    risky: 'Open an account and day-trade $5,000', plain: 'Put $5,000 in a broad fund instead' },
];

function addToFund(state, amount) {
  const h = (state.investing.holdings.index ??= { value: 0, basis: 0, lastBuyAge: state.character.age });
  h.value += amount;
  h.basis += amount;
  h.lastBuyAge = state.character.age;
  state.finances.cash -= amount;
}

export const MarketHistoryModule = {
  id: 'marketHistory',
  // After the economy sets the year's returns (1), before the brokerage (86) and the stock market (86.5) use them.
  order: 85.5,

  init(state) { state.marketHistory ??= { margin: null }; },

  onAgeUp(ctx) {
    const { state } = ctx;
    const e = state.economy;
    if (!e?.returns || !state.investing) return;
    state.marketHistory ??= { margin: null };
    const cc = state.character.countryId ?? 'US';
    const y = yearNow(state);
    const ex = exchangeAt(cc, y);
    const adult = state.character.age >= 18;
    const invested = adult && marketExposure(state) > 0;

    for (const m of marketYear(cc, y)) {
      if (typeof m.move === 'number' && !stockBlock(state)) {
        // At least the historical fall: the economy's own crash is kept if it was worse.
        e.returns.index = Math.min(e.returns.index, m.move);
        for (const [id, s] of Object.entries(SECTORS)) if (e.returns.sectors[id] != null) e.returns.sectors[id] = Math.min(e.returns.sectors[id], Math.round((0.02 + (m.move - 0.02) * s.beta) * 1000) / 1000);
      }
      const st = state.stocks;
      if (st && m.bubble && !st.bubble) st.bubble = { sector: m.bubble, years: 0, real: true };
      if (st?.bubble && m.pop) st.bubble.pop = true;
      if (invested) ctx.log(`${m.move != null && m.move < 0 ? '📉' : '📈'} ${ex.name}: ${m.text}`, m.move != null && m.move < 0 ? '📉' : '📈', m.move != null && m.move < 0 ? 'bad' : 'info');
      else if (state.character.age >= 12) ctx.emit('news:story', { tier: 'national', headline: m.text, weight: 4, icon: '📉' });
    }
    if (invested) for (const [year, where, text] of SECURITIES_LAWS) if (year === y && where === cc) ctx.log(`⚖️ ${text}`, '⚖️', 'info');

    // Last year's margin account settles against this year's market.
    const mg = state.marketHistory.margin;
    if (mg) {
      state.marketHistory.margin = null;
      const pnl = Math.round(mg.exposure * e.returns.index);
      if (pnl <= -mg.stake) ctx.log(`Margin call: the market fell ${Math.round(-e.returns.index * 100)}%, your broker sold you out, and your $${mg.stake.toLocaleString()} stake is gone${pnl < -mg.stake * 1.5 ? ' — and you still owe him the difference' : ''}.`, '📉', 'bad');
      if (pnl < -mg.stake * 1.5) ctx.spend(Math.round(-pnl - mg.stake * 1.5), 'Margin debt to your broker', { allowDebt: true });
      if (pnl > -mg.stake) {
        state.finances.cash += mg.stake;
        if (pnl > 0) ctx.earn(pnl, 'Short-term capital gain — margin account');
        else ctx.deduct(Math.min(3000, -pnl), 'Capital loss', { nonCash: true });
        if (pnl < 0) state.finances.cash += pnl;
        ctx.log(`You closed your margin account ${pnl >= 0 ? `$${pnl.toLocaleString()} up: ten-to-one works both ways, and this year it worked for you` : `$${(-pnl).toLocaleString()} down`}.`, '📈', pnl >= 0 ? 'good' : 'bad');
      }
    }

    // A period temptation: rare, and only for an adult with savings where shares trade.
    const rng = rngFor(state);
    if (!ex || stockBlock(state) || !adult || state.character.age > 75 || state.legal?.incarceration || state.finances.cash < 6000) return;
    const tip = TIPS.find((t) => t.when(cc, y));
    if (!tip || !rng.chance(tip.id === 'privatisation' ? 0.6 : 0.08)) return;
    const text = typeof tip.text === 'function' ? tip.text(cc, y) : tip.text;
    ctx.prompt({
      type: 'marketHistory.tip', icon: '📈', title: tip.title, text,
      options: [
        ...(tip.risky ? [{ id: 'risky', label: `🎲 ${tip.risky}`, tone: 'danger' }] : []),
        { id: 'plain', label: `📊 ${tip.plain}` },
        { id: 'pass', label: '🙅 Keep your money in the bank' },
      ],
      data: { tip: tip.id, cc, y, firstDay: tip.firstDay?.(cc, y) ?? 0 },
    });
  },

  resolvers: {
    tip(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngFor(state);
      if (optionId === 'pass') return ctx.log('You left your savings where they were.', '🏦');
      const amount = Math.min(Math.floor(state.finances.cash), data.tip === 'daytrade' ? 5000 : data.tip === 'bucket' ? 500 : 2000);
      if (amount < 100) return undefined;
      if (optionId === 'plain') {
        addToFund(state, amount);
        if (data.tip === 'privatisation') {
          const gain = Math.round(amount * data.firstDay);
          state.investing.holdings.index.value += gain;
          return ctx.log(`You got your allocation: $${amount.toLocaleString()} of shares, worth $${(amount + gain).toLocaleString()} by the end of the first day's dealing.`, '📈', 'good');
        }
        return ctx.log(`You put $${amount.toLocaleString()} into shares the plain way.`, '📊');
      }
      if (data.tip === 'margin') {
        state.finances.cash -= amount;
        state.marketHistory.margin = { stake: amount, exposure: amount * 10, age: state.character.age };
        return ctx.log(`You put $${amount.toLocaleString()} down and now control $${(amount * 10).toLocaleString()} of stock. The account settles with next year's market.`, '🎲', 'warn');
      }
      if (data.tip === 'bucket') {
        // The house often "bucketed" the order against you and moved the quote to wipe out small margins.
        const won = rng.chance(0.4);
        if (won) ctx.earn(amount, 'Bucket-shop winnings');
        else state.finances.cash -= amount;
        return ctx.log(won ? `The tape went your way and the bucket shop paid out $${amount.toLocaleString()}.` : `A sudden dip on the tape wiped out your margin, and the bucket shop kept your $${amount.toLocaleString()}.`, '🎲', won ? 'good' : 'bad');
      }
      // Day trading: the boom rewards it until the spring of 2000.
      const mult = data.y >= 2000 ? rng.float(0.1, 0.6) : rng.chance(0.55) ? rng.float(1.1, 2.2) : rng.float(0.3, 0.9);
      const back = Math.round(amount * mult);
      state.finances.cash -= amount;
      if (back > amount) { state.finances.cash += amount; ctx.earn(back - amount, 'Short-term capital gain — day trading'); } else { state.finances.cash += back; ctx.deduct(Math.min(3000, amount - back), 'Capital loss', { nonCash: true }); }
      return ctx.log(back >= amount ? `A year of day trading turned $${amount.toLocaleString()} into $${back.toLocaleString()}.` : `A year of day trading turned $${amount.toLocaleString()} into $${back.toLocaleString()}. You closed the account.`, '💻', back >= amount ? 'good' : 'bad');
    },
  },
};
