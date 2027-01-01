/**
 * Year-end money settlement: income tax on the year's ledger (after pre-tax
 * retirement deductions), cost of living by region, housing benefits,
 * health insurance, student loans and credit-card interest on debt.
 * Runs after every other module (order 90) so the ledger is complete.
 */
import { debtWord } from '../world/Regimes.js';
import { calculateIncomeTax } from '../career/CareerEngine.js';
import { isOnActiveDuty, dependant } from '../../core/State.js';

/** Parents (or a guardian) alive to keep a dependant. */
const familySupports = (state) => (state.people?.list ?? []).some((p) => p.alive !== false && (['mother', 'father', 'guardian'].includes(p.relation) || p.guardian)) || Boolean(state.royal);
import { regionOf, stateIdOf, REGIONS } from './Regions.js';
import { postedHousing, postingOf } from '../world/Posting.js';
import { stateIncomeTax, STATES } from './States.js';
import { lawValue } from '../politics/Laws.js';
import { ltcgTax } from '../investing/Assets.js';
import { coverage } from '../health/Insurance.js';
import { isMarried, spouseIncome, minorChildren, ageOf } from '../people/People.js';
import { fileBankruptcy, ch13Tick, debtCrisisPrompt, dmpOfferPrompt, dmpTick, startDmp } from './Bankruptcy.js';
import { itemizedDeductions, standardDeduction, carryUnpaidTax, coupleTax } from './Taxes.js';
import { cardObligation, settleCards } from './CreditCards.js';
import { countryOf, nationalIncomeTax, socialContributions, childBenefit } from '../world/Countries.js';
import { knob } from '../../core/Difficulty.js';
import { officialResidence } from '../world/Residences.js';
import { hasTech, statePensionExists } from '../world/Eras.js';
import { eraIncomeTax, eraSalesTax } from '../economy/TaxHistory.js';
import { eraScale, countryWageFactor } from '../economy/EraEconomy.js';
import { priceLevel } from '../world/Countries.js';
import { collectorsLine } from './DebtOfTheDay.js';
import { vary } from '../../core/Variants.js';

/** Wordings taken in turn (core/Variants.js), so a life does not hear the same one twice running. */
const YEAR_END = ['Year-end finances:', 'The year\'s accounts:', 'Your books for the year:', 'Taking stock at the year\'s end:', { t: 'At the year\'s reckoning:', until: 1914 }, { t: 'Your money this year:', from: 1950 }, { t: 'The year in money:', from: 1950 }];

/** Child Tax Credit per child under 17 (non-refundable here). */
/**
 * Capital gains and dividend tax abroad (2025, simplified to one rate and an annual exemption).
 * rate: flat rate on gains · exempt: tax-free allowance each year (in today's dollars).
 */
export const CAPITAL_GAINS = {
  GB: { rate: 0.2, exempt: 3800 }, IE: { rate: 0.33, exempt: 1400 }, DE: { rate: 0.264, exempt: 1100 }, FR: { rate: 0.3, exempt: 0 },
  IT: { rate: 0.26, exempt: 0 }, ES: { rate: 0.21, exempt: 0 }, NL: { rate: 0.36, exempt: 0 }, JP: { rate: 0.203, exempt: 0 },
  KR: { rate: 0.22, exempt: 50000 }, AU: { rate: 0.16, exempt: 0 }, CA: { rate: 0.15, exempt: 0 }, NZ: { rate: 0, exempt: 0 },
  SG: { rate: 0, exempt: 0 }, IN: { rate: 0.125, exempt: 1500 }, MX: { rate: 0.1, exempt: 0 }, PH: { rate: 0.15, exempt: 0 },
  CN: { rate: 0.2, exempt: 0 }, BR: { rate: 0.15, exempt: 0 }, SE: { rate: 0.3, exempt: 0 }, CH: { rate: 0, exempt: 0 },
};
export function localCapitalGainsTax(cc, gains) {
  const r = CAPITAL_GAINS[cc] ?? { rate: 0.15, exempt: 0 };
  return Math.max(0, Math.round((gains - r.exempt) * r.rate));
}

export const CHILD_TAX_CREDIT = 2000;

const LOAN_RATE = 0.05;
const HOUSING_SHARE = 0.45;
/** Lifestyle spending: a regional floor plus a share of discretionary income (after tax, housing and 401k). */
export const LIVING_FLOOR = 8000;
export const LIFESTYLE_SHARE = 0.85;
/**
 * How you spend what's left after tax, housing and saving for retirement: your choice, on the Money
 * tab. Comfortable spends most of it (the default; people live up to their income); frugal half;
 * lavish all of it and a little more. Living with your parents, you spend less of it (no bills to
 * share, and a reason to save).
 */
export const SPENDING = {
  frugal: { label: 'Frugal', share: 0.5, hint: 'Plain food, few treats, make do and mend: save half of what\u2019s left' },
  comfortable: { label: 'Comfortable', share: LIFESTYLE_SHARE, hint: 'Live up to your income, and put a little by' },
  lavish: { label: 'Lavish', share: 1.05, hint: 'Dine well, travel, buy the best: spend it all, and then some' },
};
export const spendingOf = (state) => SPENDING[state.finances?.spending] ?? SPENDING.comfortable;
const LIVING_MINIMUM = 6000;
/** Living at home: parents cover most of it. */
const LIVING_AT_HOME = 2000;
// Money put into a house you're building yourself comes out of what you'd otherwise spend (realestate/SelfBuilt).
const HOUSING_EXPENSE = /^(Rent|Mortgage|Property costs|HELOC interest|Building: )/;
/** Kids, support, premiums — and money you pour into your own business — come off the top before lifestyle spending. */
const FAMILY_EXPENSE = /^(Child expenses|Childcare|Child support|Alimony paid|Life insurance premium|Capital injection|Self-employment tax|Self-employed contributions|Payroll tax \(FICA\)|Elder care|Vehicle|IRS)|personal spending$/;

/** Your share of health-insurance premiums for whichever plan covers you this year (see health/Insurance). */
/** The US foreign earned income exclusion (2025). */
export const FEIE = 130000;

export function healthPremium(state, income) {
  if (state.character.age < 18) return 0;
  return coverage(state, income).premium;
}

export function hasHousingBenefit(state) {
  const job = state.career.job;
  // Asylum seekers live in reception housing while their claim is pending.
  const asylum = state.migration?.residences?.[state.character.countryId ?? 'US']?.status === 'asylum';
  return Boolean(job?.employer.benefits.housing || job?.posting?.housing || state.service?.program?.id === 'peaceCorps' || asylum || state.migration?.assignment
    || postedHousing(state) === 'provided' || Boolean(officialResidence(state)) || state.holySee?.pope || state.holySee?.emeritus || state.foreignForces?.puyloubier || state.community?.religious?.housed);
}

/** Salary, pensions and Social Security: the income people set their lifestyle by. */
function steadyIncome(state) {
  const age = state.character.age;
  const pensions = state.retirement.pensions.filter((p) => age >= p.startAge).reduce((s, p) => s + p.annual * (p.colaFactor ?? 1), 0);
  const ownerPay = state.business?.current?.lastYear?.ownerPay ?? 0;
  const gig = state.gig?.active ? state.gig.lastYear?.net ?? 0 : 0;
  return (state.career.job?.salary ?? 0) + pensions + (state.retirement.socialSecurity?.annual ?? 0) + spouseIncome(state) + ownerPay + gig;
}

/** This year's student-loan payment: income-contingent in the UK (9% over the threshold), else at least 12% of the balance. */
function loanDue(state, balance, gross, { exact = false } = {}) {
  const e = countryOf(state).education;
  if (e?.loans === 'icr') return Math.min(balance, Math.max(0, Math.round((e.loanRate ?? 0.09) * (gross - e.loanThreshold))));
  return exact ? Math.min(balance, Math.max(3000, balance * 0.12)) : Math.min(balance, Math.max(3000, Math.round(balance * 0.12)));
}

/** Money is what couples fight about most: debts with collectors calling strain things at home. */
function moneyStrain(state, amount) {
  const p = (state.people?.list ?? []).find((x) => x.alive && ['spouse', 'partner', 'fiance'].includes(x.relation));
  if (p) p.relationship = Math.max(0, Math.min(100, Math.round((p.relationship ?? 50) - amount)));
}

export const Finances = {
  id: 'finances',
  order: 90,

  onYearEnd(ctx) {
    const { state } = ctx;
    const f = state.finances;
    const age = state.character.age;
    const gross = f.ledger.income.reduce((sum, i) => sum + i.amount, 0);
    const ltcg = f.ledger.income.reduce((sum, i) => sum + (i.ltcg ? i.amount : 0), 0);
    // Combat zone pay is excluded from income tax.
    const taxFree = f.ledger.income.reduce((sum, i) => sum + (i.taxFree ?? 0), 0);
    // Informal cash pay is off the books: never reported, so never taxed (and it builds no pension).
    const informalPay = f.ledger.income.reduce((sum, i) => sum + (i.informal ? i.amount : 0), 0);
    const ordinary = gross - ltcg - taxFree - informalPay;
    // Pass-through business profit left in the business is taxed but never reaches your wallet.
    const retained = f.ledger.income.reduce((sum, i) => sum + (i.retained ? i.amount : 0), 0);
    const deductions = f.ledger.deductions.reduce((sum, d) => sum + d.amount, 0);
    // Money that actually left your paycheck (401(k), IRA, commuter benefit) — not depreciation or business losses.
    const cashDeductions = f.ledger.deductions.reduce((sum, d) => sum + (d.nonCash ? 0 : d.amount), 0);
    const agi = Math.max(0, ordinary - deductions);
    // Married filing jointly: brackets and the standard deduction double (≈ splitting income in half).
    const married = isMarried(state);
    // How the couple is taxed (life/Taxes.js coupleTax): income split, each separately, or as one.
    const spouseShare = ordinary > 0 ? f.ledger.income.reduce((sum, i) => sum + (i.spouse ? i.amount : 0), 0) / ordinary : 0;
    const joint = (fn, amount) => (married ? coupleTax(state, fn, amount, spouseShare) : fn(amount));
    // States tax capital gains as ordinary income.
    // The legislature can cut or raise the state's rates (politics/Laws).
    const stateRate = { cut: 0.8, standard: 1, hike: 1.2 }[lawValue(state, 'stateIncomeTax')] ?? 1;
    let stateTax = (stateRate === 1 ? (x) => x : (x) => Math.round(x * stateRate))(joint((x) => stateIncomeTax(stateIdOf(state), x), Math.max(0, agi + ltcg - (married ? 10000 : 5000))));
    // Abroad: national income tax, payroll social contributions and child benefit replace the US federal rules.
    const country = countryOf(state);
    const abroad = country.id !== 'US';
    // Itemize when mortgage interest, state and local taxes, charity and big medical bills beat the standard deduction.
    const itemized = abroad ? { total: 0 } : itemizedDeductions(state, { stateTax, agi: agi + ltcg });
    const itemizing = !abroad && itemized.total > standardDeduction(married);
    const taxable = Math.max(0, agi - (itemizing ? itemized.total - standardDeduction(married) : 0));
    const capitalGainsTax = abroad ? localCapitalGainsTax(country.id, ltcg) : ltcgTax(taxable, ltcg);
    const kids = minorChildren(state).filter((c) => c.custody !== 'ex');
    const kidsCredit = abroad ? 0 : kids.filter((c) => ageOf(state, c) < 17).length * CHILD_TAX_CREDIT;
    // Payroll contributions fall on employment pay (the self-employed pay their own rate as they earn).
    const payroll = f.ledger.income.reduce((sum, i) => sum + (i.wage && !i.selfEmployed && !i.informal ? i.amount : 0), 0);
    // No contributions before the country's social insurance began (Bismarck's 1889, France's 1910/1930).
    const contributions = abroad && statePensionExists(state) ? socialContributions(country, Math.max(0, payroll)) : 0;
    // Where contributions are deductible (Germany, Japan, part of Canada's), they come off taxable income.
    const deductible = abroad ? Math.round(contributions * (country.tax.contribDeductible ?? 0)) + (country.tax.workAllowance ?? 0) : 0;
    if (abroad) {
      const province = STATES[stateIdOf(state)];
      const provincialBase = Math.max(0, agi + ltcg - deductible - (country.tax.provincialAllowance ?? (married ? 10000 : 5000)));
      stateTax = (stateRate === 1 ? (x) => x : (x) => Math.round(x * stateRate))(joint((x) => stateIncomeTax(stateIdOf(state), x), provincialBase));
      if (province?.ownIncomeTax) stateTax = joint((x) => stateIncomeTax(stateIdOf(state), x), Math.max(0, taxable - deductible));
    }
    // The national legislature can cut or raise income tax rates (politics/Laws).
    const nationalRate = { cut: 0.9, standard: 1, hike: 1.1 }[lawValue(state, 'incomeTax')] ?? 1;
    let federalTax = abroad
      ? Math.round(joint((x) => nationalIncomeTax(country, x, STATES[stateIdOf(state)]), Math.max(0, taxable - deductible)) * nationalRate) + capitalGainsTax + contributions
      : Math.max(0, Math.round(joint(calculateIncomeTax, taxable) * nationalRate) - kidsCredit) + capitalGainsTax;
    // US citizens owe US tax wherever they live. The foreign earned income exclusion and credits
    // for tax paid abroad mean most owe nothing; high earners in low-tax countries pay the difference.
    let usAbroadTax = 0;
    if (abroad && (state.character.citizenships ?? []).includes('US')) {
      const foreignIncomeTax = Math.max(0, federalTax - contributions - capitalGainsTax);
      // The stacking rule: excluded income still pushes the rest into higher brackets.
      const usTax = joint((x) => Math.max(0, calculateIncomeTax(x) - calculateIncomeTax(Math.min(x, FEIE))), taxable);
      usAbroadTax = Math.max(0, usTax - foreignIncomeTax);
      federalTax += usAbroadTax;
    }
    // Child benefit (CCB, Child Benefit, Kindergeld, the child allowance) is paid in cash.
    const benefit = abroad ? childBenefit(country, kids.length, gross) : 0;
    if (benefit) f.cash += benefit;
    if (state.legal.flags.taxCheatAge === age) {
      federalTax = Math.round(federalTax * 0.7);
      stateTax = Math.round(stateTax * 0.7);
    }
    // Income tax of its time (economy/TaxHistory.js): none in the US before 1913 bar the Civil War, a tax on the well-off until the
    // Second World War, the era's top rate for the very rich, less any offshore arrangement or tax exile.
    const tax = eraIncomeTax(state, federalTax + stateTax, ordinary + ltcg, contributions);

    // Cost of living: lifestyle scales with income and region; housing benefits
    // (park housing, embassy quarters, base housing) waive the rent share.
    let living = 0;
    let insurance = 0;
    let floor = 0;
    if (age >= 18 && !state.legal.incarceration) {
      // Prices where you actually live: a duty station abroad, or home.
      const postedRegion = postedHousing(state) ? REGIONS[postingOf(state).regionId] : null;
      const region = postedRegion?.col && STATES[postedRegion.state] ? postedRegion : regionOf(state);
      if (isOnActiveDuty(state)) living = 3000 + Math.round(gross * 0.1);
      // Overseas volunteers live with a host family on an in-country allowance, with medical care provided.
      else if (state.service?.program?.id === 'peaceCorps') living = 0;
      // Religious in community life: the house feeds and clothes you.
      else if (state.community?.religious?.housed) living = 0;
      // A young adult still at home with no earnings: the family keeps them.
      else if (dependant(state) && gross < 3000 && familySupports(state)) living = 0;
      else if (state.education.enrolled?.pace === 'full' && !state.career.job) {
        // Full-time students borrow for living costs — unless the GI Bill housing allowance covers them.
        if (!state.education.enrolled.giBillThisYear && state.campus?.housing !== 'dorm') f.loans += Math.round(8000 * priceLevel(state));
      }
      else {
        // Housing (rent, mortgage, upkeep) is charged by the housing module.
        // Everything else is spent out of what's left after taxes, housing and
        // retirement saving — people with big mortgages spend less elsewhere.
        const housing = f.ledger.expenses.filter((x) => HOUSING_EXPENSE.test(x.reason) || FAMILY_EXPENSE.test(x.reason)).reduce((s, x) => s + x.amount, 0);
        // Card debt: interest plus a real effort to pay it down — or just the minimum (see CreditCards).
        const cardDebt = Math.max(0, -f.cash);
        const obligations = healthPremium(state, ordinary) + (f.loans > 0 ? loanDue(state, f.loans, gross, { exact: true }) : 0) + cardObligation(state, cardDebt);
        // Lifestyle follows steady income; windfalls (severance, settlements, prizes) mostly get saved.
        const spendable = ordinary + informalPay - retained;
        const base = Math.min(spendable, Math.max(steadyIncome(state), spendable * 0.5));
        const discretionary = base - tax * (base / Math.max(1, ordinary + informalPay)) - housing - cashDeductions - obligations;
        const atHome = state.housing.withParents && !state.housing.rental && !state.housing.properties.some((p) => p.use === 'primary');
        // The bare minimum is local: $6,000 in an average US city, far less in Lilongwe or Port-au-Prince.
        const minimum = (atHome ? LIVING_AT_HOME : LIVING_MINIMUM) * (region.col ?? 1) * eraScale(state, 'living') * countryWageFactor(state) ** 0.7;
        // A second adult adds about half again to household needs (OECD equivalence scale).
        const household = married ? 1.5 : 1;
        const share = spendingOf(state).share * (atHome ? 0.7 : 1);
        const lifestyle = ((atHome ? 0.5 : 1) * LIVING_FLOOR * eraScale(state, 'living') * countryWageFactor(state) ** 0.7 * household * Math.sqrt(region.col) + Math.max(0, discretionary) * share) * (1 + eraSalesTax(state, STATES[region.state].salesTax) / 2);
        // Spending flexes down when money is tight (harder once the cards are carrying a balance),
        // but never below the bare minimum.
        // (A lavish spender doesn't flex down: it all goes, and the cards take the rest.)
        const squeeze = state.finances.spending === 'lavish' ? 1.05 : cardDebt > 5000 ? 0.8 : 0.92;
        floor = Math.round(minimum * knob(state, 'costOfLiving'));
        living = Math.round(Math.max(floor, Math.min(lifestyle * knob(state, 'costOfLiving') * (cardDebt > 5000 ? 0.9 : 1), discretionary * squeeze)));
        // A compound at a field post: housed and fed, with little to spend money on.
        if (postedHousing(state) === 'provided' && postedRegion) living = Math.round(living * 0.6);
      }
      // Peace Corps volunteers and vowed religious have their care provided.
      insurance = state.service?.program?.id === 'peaceCorps' || state.community?.religious?.housed ? 0 : healthPremium(state, ordinary);
    }

    // Lifestyle comes out of what's left once the year's bills and taxes are paid: only the bare
    // minimum can ever go on credit, so a good year can't end in tax arrears through spending.
    if (living > floor && f.cash - tax - insurance - living < 0) living = Math.max(floor, Math.round(f.cash - tax - insurance));
    f.cash -= tax + living + insurance;
    f.taxesPaid += tax;
    // Taxes you can't pay become IRS debt (see Taxes), not credit-card debt.
    const unpaidTax = carryUnpaidTax(ctx, tax);

    let loanPayment = 0;
    // National service (AmeriCorps, Peace Corps) puts federal student loans in forbearance.
    if (f.loans > 0 && !state.service?.program) {
      const icr = countryOf(state).education?.loans === 'icr';
      f.loans = Math.round(f.loans * (1 + (icr ? 0.03 : LOAN_RATE)));
      // UK student loans are written off after 40 years (around 61), whatever is left; Australia's HECS never is.
      const writeOff = countryOf(state).education?.writeOffAge;
      if (icr && writeOff && age >= writeOff) {
        ctx.log(`Your remaining student loan ($${f.loans.toLocaleString()}) was written off.`, '🎓', 'good');
        f.loans = 0;
      } else if (!state.education.enrolled && f.cash > 0) {
        loanPayment = Math.min(f.loans, loanDue(state, f.loans, gross), f.cash);
        f.loans -= loanPayment;
        f.cash -= loanPayment;
      }
    }

    ch13Tick(ctx);
    dmpTick(ctx);

    let interest = 0;
    const cards = state.character.age >= 18 ? settleCards(ctx, { living }) : { interest: 0 };
    if (f.cash < 0) {
      interest = cards.interest;
      f.cash -= interest;
      if (-f.cash > Math.max(60000, gross * 1.5)) {
        // Unmanageable debt: a bankruptcy attorney lays out the options (or collectors keep calling).
        debtCrisisPrompt(ctx);
        ctx.log(`You owe $${(-f.cash).toLocaleString()} ${debtWord(state)} — more than you can ever pay off at these interest rates.`, '💸', 'bad');
        ctx.stat('happiness', -6);
        ctx.stat('stress', 10);
        moneyStrain(state, 5);
      } else if (f.cash < -25000) {
        dmpOfferPrompt(ctx);
        ctx.stat('stress', 8);
        ctx.stat('happiness', -4);
        moneyStrain(state, 3);
        ctx.log(collectorsLine(state, -f.cash, debtWord(state)), hasTech(state, 'telephone') ? '📞' : '📜', 'warn');
      }
    }

    if (gross > 0 || living > 0) {
      ctx.log(
        `${vary(state, 'finances.year', YEAR_END)} earned $${gross.toLocaleString()}${cashDeductions ? ` ($${cashDeductions.toLocaleString()} pre-tax to retirement)` : ''}${deductions > cashDeductions ? ` ($${(deductions - cashDeductions).toLocaleString()} in depreciation and losses written off)` : ''}, paid $${federalTax.toLocaleString()} ${abroad ? 'income tax' : 'federal'}${contributions ? ` (incl. $${contributions.toLocaleString()} ${country.tax.contributions[0].name}${country.tax.contributions.length > 1 ? ' and other contributions' : ''})` : ''}${capitalGainsTax ? ` (incl. $${capitalGainsTax.toLocaleString()} capital gains)` : ''}${stateTax ? ` + $${stateTax.toLocaleString()} ${abroad ? `${STATES[stateIdOf(state)].name} ` : stateIdOf(state)}${abroad ? 'tax' : ''}` : ''}${abroad ? '' : ' tax'} and $${living.toLocaleString()} living costs` +
          (insurance ? `, $${insurance.toLocaleString()} health insurance` : '') +
          (loanPayment ? `, $${loanPayment.toLocaleString()} toward loans` : '') +
          (interest ? `, $${interest.toLocaleString()} ${hasTech(state, 'creditCards') ? 'card' : 'debt'} interest` : '') +
          (benefit ? `. ${country.childBenefit.name}: +$${benefit.toLocaleString()}` : '') +
          '.',
        '🧾',
        'finance',
      );
    }

    f.lastYear = { gross, wages: payroll, ltcg, capitalGainsTax, married, kidsCredit, ...(abroad ? { contributions, childBenefit: benefit } : {}), ...(usAbroadTax ? { usAbroadTax } : {}), deductions, tax, federalTax, stateTax, living, insurance, loanPayment, interest, unpaidTax, itemized: itemizing ? itemized : null };
    // Last year's itemised flows, for the Money tab's breakdown.
    f.lastLedger = { income: f.ledger.income.slice(0, 60), expenses: f.ledger.expenses.slice(0, 80) };
    f.ledger = { income: [], expenses: [], deductions: [], itemize: [] };
  },

  actions: {
    /** How you spend what's left. arg: 'frugal' | 'comfortable' | 'lavish' */
    spending(ctx, style) {
      if (!SPENDING[style]) return;
      ctx.state.finances.spending = style;
      ctx.toast(`Spending: ${SPENDING[style].label}`, 'info');
    },
    /** arg: '7' | '13' */
    fileBankruptcy(ctx, chapter) {
      fileBankruptcy(ctx, Number(chapter) === 13 ? 13 : 7);
    },
  },

  resolvers: {
    dmpOffer(ctx, _data, optionId) {
      if (optionId === 'dmp') startDmp(ctx);
      else ctx.log('You decided to dig yourself out alone.', '💳', 'info');
    },
    debtCrisis(ctx, _data, optionId) {
      if (optionId === 'dmp') startDmp(ctx);
      else if (optionId === 'ch7') fileBankruptcy(ctx, 7);
      else if (optionId === 'ch13') fileBankruptcy(ctx, 13);
      else ctx.log('You decided to keep paying what you can. The collectors keep calling.', '📞', 'warn');
    },
  },
};
