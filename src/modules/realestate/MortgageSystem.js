/**
 * Credit & mortgages.
 *
 * Credit score (300–850) is rebuilt every year from payment history and
 * dated derogatory events (late payments, defaults, foreclosures, evictions,
 * bankruptcy) that age off, plus credit-card balances and length of history.
 *
 * Loans: 30-yr fixed, 15-yr fixed, 5/1 ARM, FHA (3.5% down + MIP, 580+
 * score) and VA (0% down for eligible veterans, funding fee, no PMI).
 * Underwriting checks score, down payment and debt-to-income. Payments
 * amortize yearly; two missed years → foreclosure. Refinance and HELOC.
 */
import { isEmployed } from '../../core/State.js';
import { spouseIncome } from '../people/People.js';
import { clamp } from '../../core/Random.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { PROPERTY_TYPES, isResidential, isLand, marketRent } from './PropertyMarket.js';
import { MORTGAGES } from '../world/CountryLaw.js';
import { knob } from '../../core/Difficulty.js';
import { loanInEra, yearNow, creditScoresExist } from '../world/Eras.js';
import { africanDescent } from '../people/Ancestry.js';
import { wageScale } from '../economy/EraEconomy.js';

/** Mortgage markets that never adopted credit scores (a register of defaults instead), and the score that means a bad record. */
const NO_SCORES = ['JP', 'FR'];
const BAD_RECORD = 480;

export const LOAN_TYPES = {
  // Before the 1930s: half down, a few years to pay, and a lump sum at the end (modelled as ten years).
  balloon: { name: 'Short mortgage (half down)', years: 10, rateAdj: 0.01, minDown: 0.5, minScore: 600, maxDti: 0.35 },
  // America's building and loan associations (from 1831): members bought shares and borrowed most of the price, paid off in about twelve years.
  buildingLoan: { name: 'Building & loan association (12-yr)', years: 12, rateAdj: 0.015, minDown: 0.3, minScore: 600, maxDti: 0.4 },
  conv30: { name: '30-yr Fixed', years: 30, rateAdj: 0, minDown: 0.05, minScore: 620, maxDti: 0.43 },
  conv15: { name: '15-yr Fixed', years: 15, rateAdj: -0.006, minDown: 0.05, minScore: 620, maxDti: 0.43 },
  arm: { name: '5/1 ARM', years: 30, rateAdj: -0.0075, minDown: 0.05, minScore: 640, maxDti: 0.43, arm: true },
  fha: { name: 'FHA 30-yr', years: 30, rateAdj: -0.002, minDown: 0.035, minScore: 580, maxDti: 0.5, mip: 0.0055 },
  va: { name: 'VA 30-yr', years: 30, rateAdj: -0.0035, minDown: 0, minScore: 580, maxDti: 0.5, fundingFee: 0.0215, va: true },
  // Apartment buildings (5+ units) and commercial property: underwritten on the building's income.
  commercial: { name: 'Commercial 25-yr', years: 25, rateAdj: 0.0125, minDown: 0.25, minScore: 660, maxDti: 0.5, commercial: true },
  land: { name: 'Land Loan 10-yr', years: 10, rateAdj: 0.02, minDown: 0.35, minScore: 680, maxDti: 0.43, land: true },
};

// Each country's home loans, registered out of sight of US iteration.
for (const [cc, m] of Object.entries(MORTGAGES)) {
  for (const [id, t] of Object.entries(m.products)) Object.defineProperty(LOAN_TYPES, `${cc}_${id}`, { value: { stress: m.stress ?? 0, ...t, country: cc }, enumerable: false });
}
/** Buying costs (transfer tax, notary, fees) as a share of the price where you live. */
export const closingRate = (state) => MORTGAGES[state?.character?.countryId]?.closing ?? 0.03;

/**
 * Rules of the time and place laid over the loans (realestate/HousingMarkets.js): `menu` the home loans
 * on offer that year, `terms` a loan's terms that year, `check` a reason a lender says no, `refi` a
 * reason no lender will refinance, `foreclosed` what follows a forced sale for less than is owed.
 */
export const LOAN_RULES = { menu: null, terms: null, check: null, refi: null, foreclosed: null };
/** A loan's terms in the year being lived. */
export const loanTerms = (state, id) => (state && LOAN_RULES.terms?.(state, id, LOAN_TYPES[id])) || LOAN_TYPES[id];

/** Which loans fit a property type: home mortgages for 1–4 units, commercial loans for bigger or business property, land loans for lots. */
export function loansFor(type, state = null) {
  const list = baseLoans(type, state);
  return state && isResidential(type) && LOAN_RULES.menu ? LOAN_RULES.menu(state, list) : list;
}
function baseLoans(type, state) {
  if (isLand(type)) return ['land'];
  const cc = state?.character?.countryId;
  // Before the long mortgage, anywhere: the short loan for half the price.
  if (state && isResidential(type) && !loanInEra(state, 'conv30')) return ['balloon', ...['buildingLoan', 'fha', 'va'].filter((id) => (cc ?? 'US') === 'US' && loanInEra(state, id))];
  // A country's own products, in their years (Japan's Flat 35 from 2003, the housing loan corporation until 2007).
  if (isResidential(type) && MORTGAGES[cc]) { const ids = Object.keys(MORTGAGES[cc].products).map((id) => `${cc}_${id}`).filter((id) => !state || loanInEra(state, id)); if (ids.length) return ids; }
  if (isResidential(type)) return ['conv30', 'conv15', 'arm', 'fha', 'va'].filter((id) => !state || loanInEra(state, id));
  return ['commercial'];
}

/** A building's expected net operating income: rents at 92% occupancy less tax, insurance and upkeep. */
export function expectedNoi(state, type, regionId, price) {
  const def = PROPERTY_TYPES[type];
  if (!def?.units) return 0;
  return Math.round(def.units * marketRent(state, type, regionId) * 12 * 0.92 - price * 0.025);
}

const EVENT_IMPACT = {
  late: { points: 35, years: 3 },
  default: { points: 80, years: 7 },
  foreclosure: { points: 140, years: 7 },
  eviction: { points: 70, years: 7 },
  bankruptcy: { points: 170, years: 10 },
  chapter13: { points: 130, years: 7 },
  lien: { points: 60, years: 7 },
  inquiry: { points: 5, years: 1 },
};

export const CARD_CAPACITY = 15000;

/* ------------------------------------------------------------------ */
/* Credit                                                              */
/* ------------------------------------------------------------------ */

export function recordCreditEvent(state, type) {
  state.housing.credit.events.push({ type, age: state.character.age });
}

export function computeCreditScore(state) {
  const age = state.character.age;
  const c = state.housing.credit;
  let score = 650 + Math.min(c.onTime * 4, 120) + Math.min(Math.max(0, age - 18), 30);
  for (const e of c.events) {
    const impact = EVENT_IMPACT[e.type];
    const elapsed = age - e.age;
    if (elapsed < impact.years) score -= impact.points * (1 - elapsed / impact.years / 2);
  }
  if (state.finances.cash < 0) score -= Math.min(110, -state.finances.cash / 300);
  if (state.legal.incarceration) score -= 30;
  return Math.round(clamp(score, 300, 850));
}

export function creditBand(score) {
  if (score >= 800) return 'Exceptional';
  if (score >= 740) return 'Very good';
  if (score >= 670) return 'Good';
  if (score >= 580) return 'Fair';
  return 'Poor';
}

/* ------------------------------------------------------------------ */
/* Underwriting                                                        */
/* ------------------------------------------------------------------ */

export function annualPayment(principal, rate, years) {
  if (principal <= 0) return 0;
  const r = rate / 12;
  const n = years * 12;
  return Math.round((principal * r) / (1 - (1 + r) ** -n) * 12);
}

function scoreSpread(score) {
  if (score >= 760) return 0;
  if (score >= 720) return 0.0025;
  if (score >= 680) return 0.005;
  if (score >= 640) return 0.01;
  if (score >= 620) return 0.015;
  return 0.025;
}

export function vaEligible(state) {
  // A VA loan is a US benefit for US service.
  if ((state.character.countryId ?? 'US') !== 'US') return false;
  const years = state.military.history.filter((h) => ['honorable', 'retired', 'medical'].includes(h.discharge) && (h.nation ?? 'US') === 'US').reduce((s, h) => s + h.yearsOfService - (h.priorYears ?? 0), 0) + (state.military.service && !state.military.service.nation ? state.military.service.yearsOfService - (state.military.service.priorYears ?? 0) : 0);
  return years >= 2;
}

/** Annual qualifying income: last year's gross or current salary. */
/**
 * Income a lender counts: steady pay (salary, pensions, Social Security).
 * One-off windfalls — severance, bonuses, capital gains — don't count; other
 * income without a job (gig work, rents) counts at half.
 */
export function qualifyingIncome(state) {
  const age = state.character.age;
  // Pay from service, the bench or office counts like a salary (last year's wages stand in for it).
  const salary = state.career.job?.salary ?? (isEmployed(state) ? state.finances.lastYear?.wages ?? 0 : 0);
  const pensions = state.retirement.pensions.filter((p) => age >= p.startAge).reduce((s, p) => s + p.annual * (p.colaFactor ?? 1), 0);
  const ss = state.retirement.socialSecurity?.annual ?? 0;
  // Self-employed: lenders average what the business paid you (two years of returns, simplified to last year).
  const biz = state.business?.current;
  const business = biz && biz.years >= 2 ? Math.max(0, biz.lastYear?.ownerPay ?? 0) : 0;
  // Dual-income households qualify on both incomes.
  const steady = salary + pensions + ss + spouseIncome(state) + business;
  if (steady > 0) return Math.round(steady);
  const ly = state.finances.lastYear;
  return Math.round(Math.max(0, (ly?.gross ?? 0) - (ly?.ltcg ?? 0)) * 0.5);
}

export function existingDebtService(state) {
  const mortgages = state.housing.properties.reduce((s, p) => s + (p.mortgage?.payment ?? 0) + (p.heloc ? p.heloc.balance * p.heloc.rate : 0), 0);
  return mortgages + state.finances.loans * 0.1;
}

/**
 * Quote a loan. `inflateIncome` models a fraudulent application.
 * Returns { ok, reason, rate, down, principal, payment, mip, fee, dti }.
 */
/** From the FHA maps of 1934 until the Fair Housing Act (1968), or a fair-housing law passed sooner in this world. */
export const redlined = (state) => (state.character.countryId ?? 'US') === 'US' && yearNow(state) >= 1934 && !statuteIn(state, 'fairHousing', 'US') && africanDescent(state);
export function quote(state, price, typeId, { downPct = null, inflateIncome = false, noi = 0 } = {}) {
  const t = loanTerms(state, typeId);
  const score = state.housing.credit.score;
  // Difficulty: lenders are kinder (Story) or stingier (Hard, Brutal) — on every score, not just poor ones.
  const credit = knob(state, 'credit');
  const rate = Math.max(0.005, Math.round((state.housing.rates.base + t.rateAdj + scoreSpread(score) * credit + (credit - 1) * 0.01) * 10000) / 10000);
  // Post-war America: a conventional loan wanted 20% down until mortgage insurance spread in the 1980s.
  const eraDown = (state.character?.countryId ?? 'US') === 'US' && ['conv30', 'conv15', 'arm'].includes(typeId) && yearNow(state) < 1985 ? 0.2 : 0;
  let pct = Math.max(t.minDown, eraDown, downPct ?? t.minDown);
  // Commercial lenders size the loan so rents cover the payment 1.25× — thin rents mean a bigger down payment (up to 60%).
  if (t.commercial && noi > 0) {
    const perDollar = annualPayment(1000000, rate, t.years) / 1000000;
    pct = Math.max(pct, Math.min(0.6, 1 - noi / 1.25 / perDollar / price));
  }
  const down = Math.round(price * pct);
  const fee = t.fundingFee ? Math.round((price - down) * t.fundingFee) : 0;
  const principal = price - down + fee;
  const payment = annualPayment(principal, rate, t.years);
  const mip = t.mip ? Math.round(principal * t.mip) : pct < 0.2 && !t.va && !t.commercial && !t.land ? Math.round(principal * 0.005) : 0;
  const income = qualifyingIncome(state) * (inflateIncome ? 1.6 : 1);
  // Stress tests (Canada, the UK, Korea, Australia): you must afford the payment at a higher rate.
  const tested = t.stress ? annualPayment(principal, rate + t.stress, t.years) : payment;
  const housingCost = tested + mip + price * 0.012;
  const dti = income > 0 ? (housingCost + existingDebtService(state)) / income : Infinity;
  const closing = Math.round(price * closingRate(state));
  // Lenders want three months of payments in reserve after closing.
  const reserves = Math.round((payment + mip) / 4);
  const base = { rate, down, principal, payment, mip, fee, dti, closing, reserves, cashNeeded: down + closing, years: t.years, name: t.name };
  if (t.va && !vaEligible(state)) return { ok: false, reason: 'VA loans need 2+ years of honorable service', ...base };
  // Redlining: from the HOLC maps of the 1930s until the Fair Housing Act of 1968, Black families
  // were refused mortgages in most of America, whatever their income.
  if (redlined(state) && !t.commercial) return { ok: false, reason: 'Redlined: the bank won\'t lend to a Black family (until the Fair Housing Act, 1968)', ...base };
  // Where lenders use no credit scores (anywhere before FICO's 1989; Japan's and France's banks, which read
  // only a register of defaults), what bars you is a bad record, not a middling score.
  const scored = creditScoresExist(state) && !NO_SCORES.includes(state.character?.countryId ?? 'US');
  if (score < (scored ? t.minScore : Math.min(t.minScore, BAD_RECORD))) return { ok: false, reason: scored ? `Needs a ${t.minScore}+ credit score` : 'Defaults on your record with the credit registry', ...base };
  if (t.formalJob && (state.career.job ? state.career.job.informal : !isEmployed(state))) return { ok: false, reason: 'Needs a formal job paying into the housing fund', ...base };
  const barred = LOAN_RULES.check?.(state, typeId, t);
  if (barred) return { ok: false, reason: barred, ...base };
  if (state.finances.cash < down + closing + reserves) return { ok: false, reason: `Needs $${(down + closing + reserves).toLocaleString()} cash (down payment, closing, reserves)`, ...base };
  // Commercial lenders size the loan to the building's income (1.25× debt coverage); your own income can make up a shortfall.
  const dscr = t.commercial && payment > 0 ? noi / payment : 0;
  if (t.commercial && dscr < 1.24 && dti > t.maxDti) return { ok: false, reason: `Rents cover the payment only ${dscr.toFixed(2)}× even at ${Math.round(pct * 100)}% down (lenders want 1.25×)`, dtiFail: true, ...base, dscr };
  if (!t.commercial && !Number.isFinite(dti)) return { ok: false, reason: 'No income a lender can verify (a job, a business or a pension)', dtiFail: true, ...base };
  if (!t.commercial && dti > t.maxDti) return { ok: false, reason: `Debt-to-income ${Math.round(dti * 100)}% (max ${Math.round(t.maxDti * 100)}%)`, dtiFail: true, ...base };
  return { ok: true, ...base };
}

export function originate(property, typeId, q) {
  property.mortgage = {
    type: typeId,
    rate: q.rate,
    termYears: q.years ?? LOAN_TYPES[typeId].years,
    yearsLeft: q.years ?? LOAN_TYPES[typeId].years,
    balance: q.principal,
    original: q.principal,
    payment: q.payment,
    mip: q.mip,
    delinquent: 0,
    armResetIn: LOAN_TYPES[typeId].arm ? LOAN_TYPES[typeId].reset ?? 5 : null,
  };
}

/* ------------------------------------------------------------------ */
/* Servicing                                                           */
/* ------------------------------------------------------------------ */

/** Can you cover a bill (cash plus remaining card capacity)? */
export function canCover(state, amount) {
  // The cushion of credit is the era's and the country's: $15,000 today was a few pounds' tick at the shop.
  return state.finances.cash - amount >= -(CARD_CAPACITY * wageScale(state) + qualifyingIncome(state) * 0.15);
}

export function foreclose(ctx, property) {
  const { state } = ctx;
  const sale = Math.round(property.value * 0.8);
  const owed = (property.mortgage?.balance ?? 0) + (property.heloc?.balance ?? 0);
  const surplus = Math.max(0, sale - owed);
  if (surplus) state.finances.cash += surplus;
  state.housing.properties = state.housing.properties.filter((p) => p !== property);
  recordCreditEvent(state, 'foreclosure');
  // Where the law lets the lender pursue the shortfall, it does (LOAN_RULES.foreclosed says so and logs it).
  const pursued = !surplus && owed > sale && LOAN_RULES.foreclosed?.(ctx, property, owed - sale);
  ctx.log(`The bank foreclosed on your ${property.typeName} and sold it at auction for $${sale.toLocaleString()}.${surplus ? ` You received the $${surplus.toLocaleString()} surplus.` : pursued ? '' : ' The deficiency was written off.'}`, '🏚️', 'bad');
  ctx.toast('Foreclosure', 'bad');
  ctx.stat('happiness', -18);
  ctx.stat('stress', 15);
}

/** Yearly mortgage + HELOC servicing for one property. Returns false if foreclosed. */
export function serviceDebt(ctx, property) {
  const { state } = ctx;
  const m = property.mortgage;
  if (property.heloc?.balance > 0) {
    const interest = Math.round(property.heloc.balance * property.heloc.rate);
    if (canCover(state, interest)) ctx.spend(interest, 'HELOC interest', { allowDebt: true });
    else property.heloc.balance += interest;
  }
  if (!m) return true;
  if (m.armResetIn !== null && m.armResetIn !== undefined) {
    m.armResetIn -= 1;
    if (m.armResetIn === 0) {
      const newRate = Math.min(m.rate + 0.02, state.housing.rates.base + 0.0225);
      if (newRate > m.rate) ctx.log(`Your ARM reset from ${(m.rate * 100).toFixed(2)}% to ${(newRate * 100).toFixed(2)}%.`, '📈', 'warn');
      m.rate = newRate;
      m.payment = annualPayment(m.balance, m.rate, m.yearsLeft);
      m.armResetIn = 1;
    }
  }
  const due = m.payment + m.mip;
  if (!canCover(state, due)) {
    m.delinquent += 1;
    recordCreditEvent(state, 'late');
    ctx.log(`You missed your mortgage payments on the ${property.typeName}. The bank sent a notice of default.`, '📬', 'bad');
    if (m.delinquent >= 2) {
      foreclose(ctx, property);
      return false;
    }
    // One year to fix it: sell while there's equity, or ask for a modification.
    const equity = Math.round(property.value * 0.92 - m.balance - (property.heloc?.balance ?? 0));
    ctx.prompt({
      type: 'housing.distress',
      icon: '📬',
      title: 'Notice of Default',
      text: `You're a year behind on the ${property.typeName}. Another missed year and the bank forecloses.${equity > 0 ? `\nSelling now would leave you about $${equity.toLocaleString()} after paying off the loan.` : '\nYou owe more than a sale would bring.'}`,
      options: [
        { id: 'sell', label: '🪧 Sell before the bank forecloses', hint: equity > 0 ? `≈$${equity.toLocaleString()} back` : 'Short sale — the bank may forgive the rest', disabled: false },
        { id: 'modify', label: '🤝 Apply for a loan modification', hint: 'Longer term, lower rate; needs income' },
        { id: 'hold', label: '🤞 Hope next year is better', tone: 'danger' },
      ],
      data: { propertyId: property.id },
    });
    return true;
  }
  ctx.spend(due, `Mortgage — ${property.typeName}`, { allowDebt: true });
  const interest = Math.round(m.balance * m.rate);
  // Interest on your home (first $750k of debt) is an itemized deduction.
  if (property.use === 'primary') (state.finances.ledger.itemize ??= []).push({ kind: 'mortgageInterest', amount: Math.round(interest * Math.min(1, 750000 / Math.max(1, m.balance))) });
  m.balance = Math.max(0, m.balance - Math.max(0, m.payment - interest));
  m.yearsLeft -= 1;
  m.delinquent = 0;
  state.housing.credit.onTime += 1;
  // Conventional PMI drops off at 78% loan-to-value.
  if (m.mip && m.type !== 'fha' && m.balance < property.value * 0.78) {
    m.mip = 0;
    ctx.log('Your PMI dropped off — you hit 22% equity.', '🎉', 'good');
  }
  if (m.balance <= 0 || m.yearsLeft <= 0) {
    property.mortgage = null;
    ctx.log(`You paid off the mortgage on your ${property.typeName}! 🎉`, '🏡', 'milestone');
    ctx.stat('happiness', 8);
  }
  return true;
}

export function refinance(ctx, property) {
  const { state } = ctx;
  const m = property.mortgage;
  if (!m) return ctx.toast('No mortgage to refinance.', 'warn');
  const refused = LOAN_RULES.refi?.(state, property);
  if (refused) return ctx.toast(refused, 'warn');
  const newRate = Math.round((state.housing.rates.base + scoreSpread(state.housing.credit.score)) * 10000) / 10000;
  if (newRate > m.rate - 0.005) return ctx.toast(`Today's rate (${(newRate * 100).toFixed(2)}%) isn't low enough to beat ${(m.rate * 100).toFixed(2)}%.`, 'warn');
  if (state.housing.credit.score < 620) return ctx.toast('Needs a 620+ credit score.', 'warn');
  const closing = Math.round(m.balance * 0.02);
  const keep = LOAN_TYPES[m.type]?.commercial || LOAN_TYPES[m.type]?.land ? m.type : 'conv30';
  const years = LOAN_TYPES[keep].years;
  m.balance += closing;
  m.rate = Math.round((newRate + (LOAN_TYPES[keep].rateAdj > 0 ? LOAN_TYPES[keep].rateAdj : 0)) * 10000) / 10000;
  m.yearsLeft = years;
  m.termYears = years;
  m.type = keep;
  m.armResetIn = null;
  m.payment = annualPayment(m.balance, m.rate, years);
  ctx.log(`You refinanced into a ${LOAN_TYPES[keep].name} at ${(m.rate * 100).toFixed(2)}% (closing costs $${closing.toLocaleString()} rolled in). New payment: $${Math.round(m.payment / 12).toLocaleString()}/mo.`, '🏦', 'good');
}

/** Cash-out refinance: borrow up to 75% of the value at today's rate, take the difference as cash (taxed as nothing — it's a loan). */
export const CASH_OUT_LTV = 0.75;
export const cashOutAvailable = (property) => Math.max(0, Math.round(property.value * CASH_OUT_LTV - (property.mortgage?.balance ?? 0) - (property.heloc?.balance ?? 0)));
export function cashOutRefinance(ctx, property) {
  const { state } = ctx;
  const out = cashOutAvailable(property);
  if (out < 10000 || property.project) return ctx.toast('Not enough equity to pull out (75% loan-to-value).', 'warn');
  if (state.housing.credit.score < 640) return ctx.toast('Needs a 640+ credit score.', 'warn');
  const commercial = PROPERTY_TYPES[property.type]?.kind === 'commercial' || PROPERTY_TYPES[property.type]?.units > 4;
  const type = property.mortgage?.type && LOAN_TYPES[property.mortgage.type] ? property.mortgage.type : commercial && LOAN_TYPES.commercial ? 'commercial' : 'conv30';
  const rate = Math.round((state.housing.rates.base + scoreSpread(state.housing.credit.score) + 0.0025 + Math.max(0, LOAN_TYPES[type].rateAdj ?? 0)) * 10000) / 10000;
  const balance = Math.round(property.value * CASH_OUT_LTV);
  const closing = Math.round(balance * 0.025);
  const years = LOAN_TYPES[type].years;
  property.mortgage = { ...(property.mortgage ?? {}), type, balance, rate, yearsLeft: years, termYears: years, armResetIn: null, payment: annualPayment(balance, rate, years) };
  state.finances.cash += out - closing;
  ctx.log(`You took a cash-out refinance on your ${property.typeName}: $${(out - closing).toLocaleString()} in cash after closing costs, on a new ${(rate * 100).toFixed(2)}% loan of $${balance.toLocaleString()}.`, '🏦', 'finance');
}

export function helocLimit(property) {
  return Math.max(0, Math.round(property.value * 0.8 - (property.mortgage?.balance ?? 0) - (property.heloc?.balance ?? 0)));
}

export function drawHeloc(ctx, property, amount = 25000) {
  const { state } = ctx;
  if (state.housing.credit.score < 660) return ctx.toast('HELOCs need a 660+ credit score.', 'warn');
  const draw = Math.min(amount, helocLimit(property));
  if (draw < 5000) return ctx.toast('Not enough equity for a HELOC draw.', 'warn');
  property.heloc ??= { balance: 0, rate: state.housing.rates.base + 0.015 };
  property.heloc.balance += draw;
  state.finances.cash += draw;
  ctx.log(`You drew $${draw.toLocaleString()} from a HELOC on your ${property.typeName}.`, '🏦');
}

export function repayHeloc(ctx, property) {
  const h = property.heloc;
  if (!h?.balance) return;
  const pay = Math.min(h.balance, Math.max(0, ctx.state.finances.cash));
  if (pay <= 0) return ctx.toast('No cash to pay it down.', 'warn');
  ctx.spend(pay, 'HELOC paydown');
  h.balance -= pay;
  if (h.balance <= 0) property.heloc = null;
  ctx.log(`You paid down $${pay.toLocaleString()} of your HELOC.`, '🏦');
}

/** Loan modification: lenders stretch the term and trim the rate when you have income to pay something. */
export function modifyLoan(ctx, property) {
  const { state, rng } = ctx;
  const m = property.mortgage;
  if (!m) return false;
  const income = qualifyingIncome(state);
  const newRate = Math.max(0.02, m.rate - 0.01);
  const newPayment = annualPayment(m.balance, newRate, 40);
  if (income <= 0 || newPayment > income * 0.45 || !rng.chance(0.7)) {
    ctx.log(`The lender denied your loan modification on the ${property.typeName}.`, '🏦', 'bad');
    return false;
  }
  Object.assign(m, { rate: newRate, payment: newPayment, yearsLeft: 40, termYears: 40, armResetIn: null, delinquent: 0 });
  ctx.log(`The lender modified your loan: 40 years at ${(newRate * 100).toFixed(2)}%, $${Math.round(newPayment / 12).toLocaleString()}/mo.`, '🤝', 'good');
  return true;
}
