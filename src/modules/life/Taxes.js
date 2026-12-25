/**
 * Taxes beyond the bracket math in Finances: itemized deductions, IRS
 * audits, unpaid tax debt, payment plans, offers in compromise, liens and
 * levies.
 *
 * state.finances.tax = {
 *   debt          unpaid federal tax (penalties and interest accrue)
 *   plan          { annual } installment agreement | null
 *   lien          age a federal tax lien was filed | null
 *   unpaidYears   years in a row with debt and no plan
 *   audits        [{ age, result, owed }]
 * }
 */
import { STANDARD_DEDUCTION } from '../career/CareerEngine.js';
import { yearNow } from '../world/Eras.js';

const US = (state) => (state.character.countryId ?? 'US') === 'US';
/** Who collects: the IRS in America, the tax office elsewhere. */
const taxman = (state) => (US(state) ? 'The IRS' : 'The tax office');

/** 2025 law: $40,000 SALT cap, phased down by 30% of income over $500,000 to a $10,000 floor. */
export const SALT_CAP = 40000;
const SALT_FLOOR = 10000;
const SALT_PHASE = 500000;
const MEDICAL_FLOOR = 0.075;
const DEBT_GROWTH = 0.08;
const PLAN_YEARS = 6;
const PLAN_FEE = 130;
const LEVY_SHARE = 0.15;
/** "Seriously delinquent" tax debt: the State Department can deny or revoke your passport. */
export const PASSPORT_THRESHOLD = 64000;

export const taxState = (state) => state.finances.tax;

/** Itemizable amounts from this year's ledger plus state income tax. */
export function itemizedDeductions(state, { stateTax, agi }) {
  const items = state.finances.ledger.itemize ?? [];
  const sum = (kind) => items.filter((i) => i.kind === kind).reduce((s, i) => s + i.amount, 0);
  const cap = Math.max(SALT_FLOOR, SALT_CAP - Math.max(0, agi - SALT_PHASE) * 0.3);
  const salt = Math.min(cap, stateTax + sum('propertyTax'));
  const mortgageInterest = sum('mortgageInterest');
  const charity = Math.min(agi * 0.6, state.community?.givenThisYear ?? 0);
  const medicalSpent = state.finances.ledger.expenses.filter((x) => /^Medical/.test(x.reason)).reduce((s, x) => s + x.amount, 0);
  const medical = Math.max(0, medicalSpent - agi * MEDICAL_FLOOR);
  return { salt, mortgageInterest, charity, medical, total: Math.round(salt + mortgageInterest + charity + medical) };
}

export const standardDeduction = (married) => STANDARD_DEDUCTION * (married ? 2 : 1);

/**
 * How a married couple's income was taxed, by country, from the year given:
 *   split      income splitting: the joint return halves the income and doubles the tax on the
 *              half (the US joint return, Revenue Act 1948; West Germany's Ehegattensplitting
 *              after the 1957 constitutional ruling, from 1958; France's quotient familial, 1945;
 *              Ireland after Murphy v Attorney General, 1980)
 *   separate   each spouse is taxed on their own income (Britain's independent taxation, 1990;
 *              Sweden 1971; Italy after the 1976 constitutional ruling; Spain 1989; Japan's
 *              Shoup reforms, 1950; Canada, Australia and New Zealand always; the US before 1948,
 *              outside the community-property states)
 *   aggregate  the wife's income is added to the husband's and taxed as his, at his top rate
 *              (Britain until 1990, Ireland until 1980, West Germany until 1958…)
 * Approximation: Britain's married man's allowance and wife's earned income relief, the US
 * community-property states before 1948, Ireland's 2000 individualisation and optional
 * separate assessment are not modelled; '*' is a rough default for the rest of the world.
 */
const COUPLE_TAX = {
  US: [[0, 'separate'], [1948, 'split']],
  GB: [[0, 'aggregate'], [1990, 'separate']],
  IE: [[0, 'aggregate'], [1980, 'split']],
  DE: [[0, 'aggregate'], [1958, 'split']],
  FR: [[0, 'aggregate'], [1945, 'split']],
  SE: [[0, 'aggregate'], [1971, 'separate']],
  NL: [[0, 'aggregate'], [1973, 'separate']],
  DK: [[0, 'aggregate'], [1970, 'separate']],
  IT: [[0, 'aggregate'], [1976, 'separate']],
  ES: [[0, 'aggregate'], [1989, 'separate']],
  JP: [[0, 'aggregate'], [1950, 'separate']],
  CA: [[0, 'separate']], AU: [[0, 'separate']], NZ: [[0, 'separate']],
  '*': [[0, 'aggregate'], [1975, 'separate']],
};
export const COUPLE_TAX_LABEL = { split: 'filing jointly (income split)', separate: 'taxed separately', aggregate: 'taxed as one (her income added to his)' };
/** 'split' | 'separate' | 'aggregate': how a married couple is taxed here this year. */
export function coupleTaxMode(state, country = state.character.countryId ?? 'US') {
  const y = yearNow(state);
  const rules = COUPLE_TAX[country] ?? COUPLE_TAX['*'];
  return rules.filter(([from]) => y >= from).at(-1)[1];
}
/** Tax `fn` on a married couple's `amount`, `spouseShare` of it the spouse's own (0..1). */
export function coupleTax(state, fn, amount, spouseShare = 0) {
  const mode = coupleTaxMode(state);
  if (mode === 'split') return 2 * fn(amount / 2);
  if (mode === 'aggregate') return fn(amount);
  const s = Math.max(0, Math.min(1, spouseShare));
  return fn(amount * (1 - s)) + (s ? fn(amount * s) : 0);
}

/** Yearly odds the IRS audits last year's return. */
export function auditOdds(state) {
  const ly = state.finances.lastYear;
  if (!ly || state.character.age < 18) return 0;
  const gross = ly.gross ?? 0;
  let odds = gross > 10000000 ? 0.08 : gross > 1000000 ? 0.02 : gross > 500000 ? 0.01 : gross > 25000 ? 0.004 : 0.002;
  if (state.business?.current) odds *= 1.6;
  if (ly.itemized && (ly.itemized.charity ?? 0) > gross * 0.1) odds *= 2;
  if (state.legal.flags.taxCheatAge === state.character.age - 1) odds = Math.max(odds, 0.35);
  return odds;
}

/** Unpaid tax at year end becomes IRS debt instead of card debt. Called by Finances. */
export function carryUnpaidTax(ctx, tax) {
  const f = ctx.state.finances;
  if (f.cash >= 0 || tax <= 0) return 0;
  const unpaid = Math.min(tax, -f.cash);
  f.cash += unpaid;
  f.tax.debt += unpaid;
  ctx.log(`You couldn't pay $${unpaid.toLocaleString()} of your taxes. ${taxman(ctx.state)} adds penalties and interest until it's paid.`, '🧾', 'bad');
  return unpaid;
}

function debtTick(ctx) {
  const { state, rng } = ctx;
  const t = taxState(state);
  if (t.debt <= 0) {
    t.debt = 0;
    t.plan = null;
    t.unpaidYears = 0;
    return;
  }
  t.debt = Math.round(t.debt * (1 + DEBT_GROWTH));
  if (t.plan) {
    const pay = Math.min(t.debt, t.plan.annual);
    ctx.spend(pay, 'IRS installment payment', { allowDebt: true });
    t.debt -= pay;
    if (t.debt <= 0) {
      t.plan = null;
      ctx.log(`You made the last payment on your ${US(ctx.state) ? 'IRS installment plan' : 'tax payment plan'}.`, '🧾', 'good');
      if (t.lien != null) {
        t.lien = null;
        ctx.log(`${taxman(ctx.state)} released its claim on your property.`, '📜', 'good');
      }
    }
    return;
  }
  t.unpaidYears += 1;
  if (t.unpaidYears === 1 && !state.prompts.some((p) => p.type === 'taxes.debt')) {
    const plan = Math.ceil(t.debt / PLAN_YEARS);
    const insolvent = state.finances.cash + (state.retirement.dc ?? 0) * 0.5 < t.debt;
    ctx.prompt({
      type: 'taxes.debt', icon: '🏛️', title: US(state) ? 'You Owe the IRS' : 'You Owe the Tax Office',
      text: `You owe $${t.debt.toLocaleString()} in back taxes, penalties and interest.`,
      options: [
        { id: 'plan', label: `📅 Installment agreement ($${plan.toLocaleString()}/yr for ${PLAN_YEARS} yr)`, hint: `$${PLAN_FEE} setup fee; stops collection` },
        { id: 'oic', label: '🤝 Offer in compromise', hint: insolvent ? 'Settle for a fraction — you qualify on paper' : 'Rarely accepted unless you truly can\'t pay', disabled: false },
        { id: 'pay', label: '💵 Pay it in full', hint: 'Cash or card' },
        { id: 'ignore', label: '🙈 Ignore the letters', hint: 'Liens, then wage levies', tone: 'danger' },
      ],
      data: { insolvent },
    });
  }
  // Collections escalate: a lien after two years, then levies on wages.
  if (t.unpaidYears >= 2 && t.lien == null && t.debt > 10000) {
    t.lien = state.character.age;
    ctx.emit('credit:event', { type: 'lien' });
    ctx.log(`${taxman(ctx.state)} ${US(ctx.state) ? 'filed a federal tax lien' : 'registered a charge'} against you for $${t.debt.toLocaleString()}.`, '📜', 'bad');
  }
  if (t.unpaidYears >= 3) {
    const wages = state.career.job?.salary ?? 0;
    if (wages > 0) {
      const levy = Math.min(t.debt, Math.round(wages * LEVY_SHARE));
      ctx.spend(levy, 'IRS wage levy', { allowDebt: true });
      t.debt -= levy;
      ctx.log(`${(ctx.state.character.countryId ?? 'US') === 'US' ? 'The IRS' : 'The tax authority'} levied your wages: $${levy.toLocaleString()} taken from your paychecks.`, '🏛️', 'bad');
    }
    if (t.debt > PASSPORT_THRESHOLD && !t.passport && rng.chance(0.5)) {
      t.passport = true;
      ctx.log(US(ctx.state) ? 'The IRS certified you as seriously delinquent. The State Department can now refuse your passport.' : 'The tax office has taken you to court for the arrears.', '🛂', 'warn');
    }
  }
}

function auditTick(ctx) {
  const { state, rng } = ctx;
  const ly = state.finances.lastYear;
  if (!ly || state.legal.incarceration || state.prompts.some((p) => p.type === 'taxes.audit')) return;
  if (!rng.chance(auditOdds(state))) return;
  const big = (ly.gross ?? 0) > 1000000;
  ctx.prompt({
    type: 'taxes.audit', icon: '🔎', title: US(state) ? 'IRS Audit' : 'Tax Inspection',
    text: `${taxman(state)} is examining last year's return ($${(ly.gross ?? 0).toLocaleString()} reported income${ly.itemized ? ', itemized' : ''}).`,
    options: [
      { id: 'cpa', label: `🧮 Hire a CPA ($${(big ? 12000 : 3000).toLocaleString()})`, hint: 'Lower penalties; better odds of a clean result' },
      { id: 'self', label: '📂 Handle it yourself', hint: 'Free, stressful, riskier' },
    ],
    data: { cheated: state.legal.flags.taxCheatAge === state.character.age - 1, federalTax: ly.federalTax ?? 0, big },
  });
}

export const Taxes = {
  id: 'taxes',
  order: 88,

  init(state) {
    state.finances.tax ??= { debt: 0, plan: null, lien: null, unpaidYears: 0, audits: [], passport: false };
  },

  onAgeUp(ctx) {
    if (ctx.state.character.age < 18) return;
    debtTick(ctx);
    auditTick(ctx);
  },

  actions: {
    payDebt(ctx) {
      const t = taxState(ctx.state);
      if (!t.debt) return;
      const pay = Math.min(t.debt, Math.max(0, ctx.state.finances.cash));
      if (!pay) return ctx.toast('No cash to pay with.', 'warn');
      ctx.spend(pay, 'IRS payment');
      t.debt -= pay;
      ctx.log(`You paid ${US(ctx.state) ? 'the IRS' : 'the tax office'} $${pay.toLocaleString()}.${t.debt ? ` $${t.debt.toLocaleString()} still owed.` : ' Your tax debt is cleared.'}`, '🧾', t.debt ? undefined : 'good');
      if (!t.debt) {
        t.plan = null;
        t.unpaidYears = 0;
        if (t.lien != null) t.lien = null;
      }
    },
    requestPlan(ctx) {
      const t = taxState(ctx.state);
      if (!t.debt || t.plan) return;
      ctx.spend(PLAN_FEE, 'IRS installment setup fee', { allowDebt: true });
      t.plan = { annual: Math.ceil(t.debt / PLAN_YEARS) };
      t.unpaidYears = 0;
      ctx.log(`You set up ${US(ctx.state) ? 'an IRS installment agreement' : 'a payment plan with the tax office'}: $${t.plan.annual.toLocaleString()}/yr.`, '📅');
    },
  },

  resolvers: {
    debt(ctx, data, optionId) {
      const { state, rng } = ctx;
      const t = taxState(state);
      if (optionId === 'plan') return Taxes.actions.requestPlan(ctx);
      if (optionId === 'pay') {
        if (ctx.spend(t.debt, 'IRS payment', { credit: true })) {
          ctx.log(`You paid off $${t.debt.toLocaleString()} in back taxes.`, '🧾', 'good');
          t.debt = 0;
          t.unpaidYears = 0;
          return;
        }
        ctx.log('You couldn\'t cover it, even on credit.', '💸', 'warn');
        return Taxes.actions.requestPlan(ctx);
      }
      if (optionId === 'oic') {
        // Accepted roughly 1 in 3 times overall, mostly when you genuinely can't pay.
        if (rng.chance(data.insolvent ? 0.45 : 0.05)) {
          const settle = Math.round(t.debt * rng.float(0.1, 0.3));
          ctx.spend(settle, 'Offer in compromise', { allowDebt: true });
          ctx.log(`${taxman(ctx.state)} accepted your offer in compromise: $${settle.toLocaleString()} settles $${t.debt.toLocaleString()}. You must file and pay on time for five years.`, '🤝', 'good');
          t.debt = 0;
          t.unpaidYears = 0;
          return;
        }
        ctx.log(`${taxman(ctx.state)} rejected your offer in compromise. You can still set up a payment plan.`, '🙅', 'warn');
        return;
      }
      ctx.log(`You stopped opening the envelopes from ${US(ctx.state) ? 'the IRS' : 'the tax office'}.`, '🙈', 'warn');
    },
    audit(ctx, data, optionId) {
      const { state, rng } = ctx;
      const t = taxState(state);
      const cpa = optionId === 'cpa';
      if (cpa) ctx.spend(ctx.today(data.big ? 12000 : 3000), 'CPA fees', { allowDebt: true });
      else ctx.stat('stress', 10);
      let owed = 0;
      let result;
      if (data.cheated) {
        // Unreported income: the tax you dodged, plus a 20% accuracy penalty (CPA) or 75% civil fraud penalty.
        const dodged = Math.round(data.federalTax / 0.7 * 0.3);
        owed = Math.round(dodged * (cpa ? 1.2 : 1.75));
        result = 'fraud';
        if (rng.chance(cpa ? 0.15 : 0.45)) ctx.emit('legal:offense', { offenseId: 'taxEvasion', caught: true, context: 'criminal referral from an IRS audit', evidence: 0.85 });
      } else if (rng.chance(cpa ? 0.15 : 0.35)) {
        owed = Math.round(Math.max(500, data.federalTax * rng.float(0.02, 0.08)) * 1.2);
        result = 'adjusted';
      } else result = 'clean';
      t.audits.push({ age: state.character.age, result, owed });
      if (owed) {
        t.debt += owed;
        t.unpaidYears = 0;
      }
      ctx.log(result === 'clean' ? 'The audit closed with no change. Your records held up.' : result === 'adjusted' ? `${taxman(ctx.state)} disallowed some deductions: $${owed.toLocaleString()} in back taxes, interest and penalties.` : `The IRS found the income you didn't report: $${owed.toLocaleString()} in back taxes and ${cpa ? 'accuracy' : 'fraud'} penalties.`, '🔎', result === 'clean' ? 'good' : 'bad');
    },
  },
};
