/**
 * Taxes of their time, year by year (the rates themselves are in economy/TaxHistory.js, and
 * Finances charges them):
 *
 *   news         income tax arriving, lapsing and climbing (Pitt's in 1799, Peel's return in
 *                1842, America's Sixteenth Amendment, the 94% of 1944, Lawson's 40%), VAT and
 *                GST arriving, a wealth tax brought in or abolished, Sweden's Pomperipossa
 *                affair (1976), FATCA (2010), the Panama Papers (2016).
 *   wealth tax   where one is in force, a yearly charge on net wealth above a threshold.
 *   offshore     once rich, the offer of an arrangement abroad: lawful planning (a trust and an
 *                adviser) or a secret account (Swiss banking secrecy from the 1934 Banking Act,
 *                the Caymans from the 1966 banking law, a Panama shell company). The secret one
 *                is tax evasion: the money saved builds up as back tax, and the era decides the
 *                risk (the UBS case 2008–09, German states buying leaked bank data 2010–12,
 *                FATCA reporting from 2014, the Panama Papers 2016, the common reporting
 *                standard from 2017). You can come clean by voluntary disclosure.
 *   tax exile    where the top rate was punitive (75% and over), a very high earner can leave
 *                to live abroad, as the Rolling Stones did in 1971. Not offered to Americans:
 *                the US taxes its citizens wherever they live.
 *
 * Approximation: exile doesn't move the life to another country (work goes on, the home stays);
 * it takes a share off the tax bill (TaxHistory.avoidanceFactor), costs a second household
 * abroad and some happiness. The back tax on a secret account is the tax it saved.
 *
 * state.taxEra = { row, vatSeen, wealthSeen, last, offshore: { kind, haven, since } | null,
 *                  hidden, exile: { since, where } | null, declined: { offshore, exile } }
 */
import { Random } from '../../core/Random.js';
import { yearNow, eraTaxShare } from '../world/Eras.js';
import { netWorth } from '../../core/State.js';
import { commitOffense } from '../legal/JusticeSystem.js';
import { topRateRow, VAT_FROM, wealthTaxHere, WEALTH_FROM, WEALTH_RATE, TOP_FROM } from '../economy/TaxHistory.js';
import { todayScale, wageScale } from '../economy/EraEconomy.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6007) ^ (state.character.age * 1453 + 0x7a3e)) >>> 0);
const ccOf = (state) => state.character.countryId ?? 'US';
const usCitizen = (state) => ccOf(state) === 'US' || (state.character.citizenships ?? []).includes('US');

/** Where money could be hidden abroad, from when. */
export const HAVENS = {
  swiss: { from: 1934, label: '🏔️ A numbered account in Zurich', desc: 'Swiss banking secrecy (the Banking Act of 1934 made it a crime for a banker to talk)' },
  caymans: { from: 1966, label: '🏝️ A Cayman Islands company and account', desc: 'no income tax, and the 1966 banking law' },
  panama: { from: 1977, label: '🗂️ A Panama shell company, set up by a law firm', desc: 'bearer shares and a nominee director' },
};
export const havensOpen = (y) => Object.entries(HAVENS).filter(([, h]) => y >= h.from).map(([id]) => id);

/** This year's odds a secret account comes to light. */
export function exposureOdds(state) {
  const T = state.taxEra;
  if (T?.offshore?.kind !== 'secret') return 0;
  const y = yearNow(state);
  const cc = ccOf(state);
  const haven = T.offshore.haven;
  let p = 0.01;
  if (haven === 'swiss' && usCitizen(state) && (y === 2008 || y === 2009)) p = 0.25; // UBS hands over client names
  if (haven === 'swiss' && cc === 'DE' && y >= 2008 && y <= 2012) p = Math.max(p, 0.12); // LGT 2008; stolen bank data bought by German states
  if (usCitizen(state) && y >= 2014) p = Math.max(p, 0.12); // FATCA: foreign banks report American account holders
  if (!usCitizen(state) && y >= 2017) p = Math.max(p, 0.1); // the common reporting standard: automatic exchange
  if (haven === 'panama' && y === 2016) p = 0.5; // the Panama Papers
  if (haven === 'caymans' && y === 2017) p = Math.max(p, 0.2); // the Paradise Papers
  return p;
}

function news(ctx) {
  const { state } = ctx;
  const T = state.taxEra;
  const cc = ccOf(state);
  const y = yearNow(state);
  const row = topRateRow(cc, y);
  if (row) {
    // A change of rate is news only once you're old enough to pay it, and only where income tax is the law.
    if (T.row != null && T.row !== row.from && (eraTaxShare(state) > 0 || row.rate === 0)) ctx.log(`Tax news: ${row.note}`, '🧾', 'info');
    T.row = row.from;
  }
  const vat = VAT_FROM[cc];
  if (vat && y >= vat[0] && !T.vatSeen) {
    if (y === vat[0]) ctx.log(`A new tax on spending: ${vat[1]}, added to the price of nearly everything.`, '🏷️', 'info');
    T.vatSeen = true;
  }
  const w = wealthTaxHere(state);
  const wk = w ? w.from : null;
  if (T.wealthSeen !== undefined && T.wealthSeen !== wk) ctx.log(w ? `A wealth tax: the ${w.name}, a yearly charge on fortunes.` : 'The wealth tax is abolished.', '🏦', 'info');
  T.wealthSeen = wk;
  if (cc === 'SE' && y === 1976) ctx.log('Astrid Lindgren\'s fairy tale "Pomperipossa in Monismania" in Expressen: with employer contributions her marginal tax came to 102%. Gunnar Sträng called it nonsense; in September the Social Democrats lost power for the first time in 44 years.', '📰', 'info');
  if (y === 2010 && usCitizen(state) && cc !== 'US') ctx.log('Congress passed FATCA: from 2014 every foreign bank must report its American account holders to the IRS. Some banks abroad close Americans\' accounts rather than comply.', '🏦', 'warn');
  if (y === 2016 && T.offshore) ctx.log('The Panama Papers: 11.5 million files leaked from the law firm Mossack Fonseca, naming the owners of over 200,000 offshore companies.', '📰', 'warn');
}

function wealthTax(ctx) {
  const { state } = ctx;
  const w = wealthTaxHere(state);
  if (!w) return;
  const threshold = WEALTH_FROM * todayScale(state);
  const nw = netWorth(state);
  if (nw <= threshold) return;
  // A secret account abroad is wealth the tax office doesn't see.
  const due = Math.round((nw - threshold) * WEALTH_RATE * (state.taxEra.offshore?.kind === 'secret' ? 0.6 : 1));
  if (due <= 0) return;
  ctx.spend(due, `Wealth tax (${w.name})`, { allowDebt: true });
  state.taxEra.wealthPaid = (state.taxEra.wealthPaid ?? 0) + due;
}

function offshoreYear(ctx, rng) {
  const { state } = ctx;
  const T = state.taxEra;
  const o = T.offshore;
  if (!o) return;
  ctx.spend(ctx.today(o.kind === 'legal' ? 15000 : 5000), o.kind === 'legal' ? 'Tax adviser and trust fees' : 'Offshore account fees', { allowDebt: true });
  if (o.kind !== 'secret') return;
  T.hidden = (T.hidden ?? 0) + (T.last?.saved ?? 0);
  if (!rng.chance(exposureOdds(state))) return;
  const owed = Math.round((T.hidden ?? 0) * 1.5);
  state.finances.tax.debt += owed;
  const y = yearNow(state);
  const how = o.haven === 'panama' && y === 2016 ? 'Your company was in the Panama Papers.' : usCitizen(state) && y >= 2014 ? 'Your bank reported the account to the IRS under FATCA.' : y >= 2017 ? 'Your bank\'s automatic report reached the tax office.' : 'A bank employee sold a list of clients, and your name was on it.';
  ctx.log(`${how} The tax office wants $${owed.toLocaleString()} in back tax and penalties, and prosecutors have the file.`, '🗂️', 'bad');
  commitOffense(ctx, { offenseId: 'taxEvasion', discovery: 0.6, evidence: 0.85, context: 'a hidden account abroad' });
  T.offshore = null;
  T.hidden = 0;
}

function exileYear(ctx) {
  const { state } = ctx;
  const ex = state.taxEra.exile;
  if (!ex) return;
  ctx.spend(ctx.today(20000), `A second home in ${ex.where}`, { allowDebt: true });
  ctx.stat('happiness', -2);
}

function offers(ctx, rng) {
  const { state } = ctx;
  const T = state.taxEra;
  if (state.prompts.some((p) => p.type?.startsWith('taxEra.')) || state.legal?.incarceration) return;
  const y = yearNow(state);
  const cc = ccOf(state);
  const gross = state.finances.lastYear?.gross ?? 0;
  const top = topRateRow(cc, y);
  // Tax exile: a punitive top rate, a very high income, and a passport that lets you leave the tax behind.
  if (!T.exile && !T.declined.exile && cc !== 'US' && !usCitizen(state) && top && top.rate >= 0.75 && eraTaxShare(state) > 0 && gross >= TOP_FROM * 60000 * wageScale(state) && rng.chance(0.4)) {
    const where = cc === 'FR' ? ['Switzerland', 'Belgium'] : cc === 'SE' ? ['Switzerland', 'Monaco'] : ['the south of France', 'Switzerland'];
    const hint = cc === 'GB' && y >= 1971 ? ' The Rolling Stones left for the south of France in 1971 rather than pay it.' : cc === 'SE' && y >= 1976 ? ' Ingmar Bergman left for Munich in 1976 after the tax police took him from a rehearsal.' : '';
    ctx.prompt({
      type: 'taxEra.exile', icon: '✈️', title: 'Tax Exile',
      text: `At ${Math.round(top.rate * 100)}% at the top, your accountant has done the sums: live abroad, come home fewer than so many days a year, and most of your income is no longer taxed here.${hint}`,
      options: [
        ...where.map((w) => ({ id: `go:${w}`, label: `✈️ Move to ${w}`, hint: 'Far less tax; a life abroad, away from family and friends' })),
        { id: 'stay', label: '🏠 Stay and pay' },
      ],
      data: {},
    });
    return;
  }
  // Offshore: wealth, and a banker or adviser who knows the way.
  if (!T.offshore && !T.declined.offshore && y >= 1934 && cc !== 'CH' && eraTaxShare(state) > 0 && netWorth(state) >= 2000000 * todayScale(state) && rng.chance(0.25)) {
    const havens = havensOpen(y);
    ctx.prompt({
      type: 'taxEra.offshore', icon: '🏦', title: 'Money Abroad',
      text: 'A private banker suggests that a fortune your size needn\'t pay so much tax. Some of what he offers is lawful planning; some of it is hiding money from the tax office.',
      options: [
        { id: 'legal', label: '🧑‍💼 Lawful planning: a trust and a good adviser', hint: 'Fees every year; a little less tax, and nothing to hide' },
        ...havens.map((h) => ({ id: `secret:${h}`, label: HAVENS[h].label, hint: `Tax evasion: ${HAVENS[h].desc}`, tone: 'danger' })),
        { id: 'no', label: '🙅 No, thank you' },
      ],
      data: {},
    });
  }
}

export const TaxEraModule = {
  id: 'taxEra',
  order: 89,

  init(state) {
    state.taxEra ??= { row: null, vatSeen: false, last: null, offshore: null, hidden: 0, exile: null, declined: {} };
  },

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.taxEra) TaxEraModule.init(state);
    if (state.character.age < 18) {
      state.taxEra.row = topRateRow(ccOf(state), yearNow(state))?.from ?? null;
      return;
    }
    const rng = rngOf(state);
    const c = { ...ctx, rng };
    news(c);
    wealthTax(c);
    offshoreYear(c, rng);
    exileYear(c);
    offers(c, rng);
  },

  actions: {
    /** Voluntary disclosure: pay the back tax with a penalty, and no prosecution. */
    disclose(ctx) {
      const T = ctx.state.taxEra;
      if (T?.offshore?.kind !== 'secret') return;
      const owed = Math.round((T.hidden ?? 0) * 1.2);
      ctx.state.finances.tax.debt += owed;
      T.offshore = null;
      T.hidden = 0;
      const y = yearNow(ctx.state);
      const scheme = usCitizen(ctx.state) && y >= 2009 && y < 2019 ? 'the IRS voluntary disclosure program' : ccOf(ctx.state) === 'GB' && y >= 2009 && y < 2016 ? 'the Liechtenstein Disclosure Facility' : 'a voluntary disclosure';
      ctx.log(`You came clean through ${scheme}: $${owed.toLocaleString()} in back tax and penalties, and no prosecution.`, '🧾', 'good');
    },
    closeAccount(ctx) {
      const T = ctx.state.taxEra;
      if (T?.offshore?.kind !== 'legal') return;
      T.offshore = null;
      ctx.log('You wound up the trust and let the adviser go.', '🧑‍💼', 'info');
    },
    comeHome(ctx) {
      const T = ctx.state.taxEra;
      if (!T?.exile) return;
      ctx.log(`You came home from ${T.exile.where}, and back onto the tax rolls.`, '🏠', 'info');
      T.exile = null;
      ctx.stat('happiness', 6);
    },
  },

  resolvers: {
    exile(ctx, data, optionId) {
      const T = ctx.state.taxEra;
      if (!optionId.startsWith('go:')) {
        T.declined.exile = ctx.state.character.age;
        return ctx.log('You stayed, and paid.', '🏠', 'info');
      }
      T.exile = { since: ctx.state.character.age, where: optionId.slice(3) };
      ctx.stat('happiness', -4);
      ctx.log(`You became a tax exile in ${T.exile.where}: a rented villa, a lot of flights, and a careful count of days at home.`, '✈️', 'milestone');
    },
    offshore(ctx, data, optionId) {
      const T = ctx.state.taxEra;
      if (optionId === 'no') {
        T.declined.offshore = ctx.state.character.age;
        return ctx.log('You told the banker no. Your tax stays where it is.', '🙅', 'info');
      }
      if (optionId === 'legal') {
        T.offshore = { kind: 'legal', since: ctx.state.character.age };
        return ctx.log('You set up a trust with a good adviser: lawful, and a little less tax.', '🧑‍💼', 'info');
      }
      const haven = optionId.slice(7);
      T.offshore = { kind: 'secret', haven, since: ctx.state.character.age };
      T.hidden = 0;
      ctx.stat('stress', 4);
      ctx.log(`${HAVENS[haven]?.label.replace(/^\S+ /, '') ?? 'An account abroad'}: the income goes there, and not on your return.`, '🏦', 'warn');
    },
  },
};
