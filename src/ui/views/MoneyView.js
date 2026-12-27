/**
 * Money tab: finances, every retirement income source (pensions with
 * vesting status, 401(k)/TSP, Social Security estimate, military/VA), and
 * where you live (cost of living, locality, relocation).
 */
import { householdOf, tableLabel } from '../../modules/life/Household.js';
import { empireCard } from './EmpireView.js';
import { bankruptcyOptions, routeName, insolvencyHere } from '../../modules/life/Bankruptcy.js';
import { CREDIT, ACCOUNTS } from '../../modules/world/CountryLaw.js';
import { countryOf } from '../../modules/world/Countries.js';
import { periodDollars, yearNow, creditScoresExist, dcExists, statePensionExists, studentLoansExist, hasTech, eraTaxShare, assetExists, iraExists, rothExists } from '../../modules/world/Eras.js';
import { esc, money, button, card, chip, kv, empty, disclosure } from '../Components.js';
import { netWorth, investmentsValue, creditLimit, availableCredit } from '../../core/State.js';
import { investView } from './InvestView.js';
import { planStatus, socialSecurityEstimate, primaryInsuranceAmount, SS_FULL_AGE, earlyRetirementEligible, DC_RATES, DEFAULT_DC_RATE } from '../../modules/retirement/RetirementEngine.js';
import { PENSION_PLANS } from '../../modules/retirement/PensionPlans.js';
import { REGIONS, MOVE_COST, regionOf } from '../../modules/life/Regions.js';
import { hasHousingBenefit, healthPremium, SPENDING, spendingOf } from '../../modules/life/Finances.js';
import { CARD_TYPES, cardApr, applyCheck, minimumPayoff } from '../../modules/life/CreditCards.js';
import { standardDeduction, auditOdds, PASSPORT_THRESHOLD } from '../../modules/life/Taxes.js';
import { regionsHere } from '../../modules/life/Regions.js';
import { moneyDayCard } from './MoneyDayCard.js';
import { borrowingCard } from './BorrowingCard.js';
import { taxEraCard } from './TaxEraCard.js';
import { foodDressCards } from './FoodDressCards.js';
import { creditBlock, stockBlock } from '../../modules/world/Regimes.js';
import { spouseMoneyRow } from './SpouseWork.js';
import { accountsHere, accountRoom } from '../../modules/investing/Brokerage.js';
import { ASSETS, PROFILES } from '../../modules/investing/index.js';

/** Your wallet: cards, rewards, payoff strategy and balance transfers. */
function walletSection(state) {
  const c = state.finances.cards;
  if (!c || ((!hasTech(state, 'creditCards') || creditBlock(state)) && !c.held.length)) return '';
  const debt = Math.max(0, -state.finances.cash);
  const held = c.held.map((x) => {
    const t = CARD_TYPES[x.typeId];
    return `<li class="fund-row"><span>${t.icon} <b>${esc(t.name)}</b> <small>${(t.apr * 100).toFixed(1)}% APR${t.fee ? ` · ${money(t.fee)}/yr fee` : ''}${t.rewards ? ` · ${(t.rewards * 100).toFixed(1)}% back` : ''} · since ${x.opened}</small></span>${button('Close', 'cards.close', { arg: x.id, variant: 'tiny ghost' })}</li>`;
  }).join('');
  const offers = Object.entries(CARD_TYPES).filter(([id]) => !c.held.some((x) => x.typeId === id)).map(([id, t]) => {
    const ok = applyCheck(state, id);
    return button(`${t.icon} ${t.name}`, 'cards.apply', { arg: id, variant: 'tiny', disabled: !ok.ok, hint: ok.ok ? t.desc : ok.reason });
  }).join('');
  const trap = debt > 1000 ? minimumPayoff(debt, cardApr(state)) : null;
  const hasPromoCard = c.held.some((x) => CARD_TYPES[x.typeId].promo);
  return `<h4 class="sub">Wallet</h4>
    ${held ? `<ul class="history">${held}</ul>` : '<p class="muted">No cards of your own yet — you\'re on a basic bank card.</p>'}
    ${c.rewards ? `<p class="fine">Lifetime rewards earned: ${money(c.rewards)}.</p>` : ''}
    ${c.transfer ? `<p>🔁 ${money(c.transfer.amount)} at 0% until age ${c.transfer.untilAge}.</p>` : ''}
    <h4 class="sub">Paying it down</h4><div class="toggle-row">
      ${button('🔥 Pay it down hard', 'cards.strategy', { arg: 'payoff', variant: c.strategy !== 'minimum' ? 'small on' : 'small', hint: 'Tighter budget, out of debt fast' })}
      ${button('🐌 Minimum payments', 'cards.strategy', { arg: 'minimum', variant: c.strategy === 'minimum' ? 'small on' : 'small', hint: trap ? `${trap.years >= 60 ? 'Never' : `${trap.years} yr`} to clear · ${money(trap.interest)} interest` : 'More to spend now, much more interest' })}
      ${hasPromoCard && !c.transfer && debt >= 500 ? button('🔁 Transfer balance to 0%', 'cards.transfer', { variant: 'small', hint: `4% fee (${money(debt * 0.04)}) · 2 years interest-free` }) : ''}
    </div>
    ${disclosure('credit.apply', '💳 Apply for a card', `<div class="toggle-row">${offers}</div>`)}`;
}

/** Abroad: the national and regional tax bill, contributions and any tax debt. */
function foreignTaxCard(state) {
  const f = state.finances;
  const t = f.tax;
  const ly = f.lastYear;
  const c = countryOf(state);
  return card('Taxes', `${kv([
    ly ? ['Last year', `${money(ly.federalTax ?? 0)} income tax and contributions + ${money(ly.stateTax ?? 0)} regional/local`] : null,
    ['Audit risk this year', `${(auditOdds(state) * 100).toFixed(1)}%`],
    t.debt ? ['Owed to the tax office', `<span class="neg">${money(t.debt)}</span>${t.plan ? ` · plan ${money(t.plan.annual)}/yr` : ' · no payment plan'}`] : null,
    t.audits.length ? ['Audits', t.audits.map((a) => `${a.age}: ${a.result}${a.owed ? ` (${money(a.owed)})` : ''}`).join(' · ')] : null,
  ])}
  ${t.debt ? `<div class="toggle-row">${button('💵 Pay the tax office', 'taxes.payDebt', { variant: 'small', disabled: f.cash <= 0 })}${t.plan ? '' : button('📅 Request a payment plan', 'taxes.requestPlan', { variant: 'small' })}</div>` : ''}
  <p class="fine">${esc(c.name)}: ${eraTaxShare(state) === 0 ? 'there is no income tax yet: the state lives on customs, excise and taxes on land.' : yearNow(state) < 1944 ? 'income tax is assessed once a year on a return, and most people earn too little to pay it; nothing is taken from pay.' : 'income tax is withheld from pay, with social contributions on wages. No itemizing: allowances and the country\'s own deductions apply automatically.'}</p>`, { icon: '🧾' });
}

/** Last return, deductions, IRS debt and audits. */
/** Where the living money went, and what was on the table. */
function householdCard(state) {
  const h = householdOf(state);
  if (!h?.lines) return '';
  const L = { food: '🍞 Food', fuel: '🔥 Fuel and light', clothes: '👗 Clothes', drink: '🍺 Drink and tobacco', other: '🧺 Everything else', staff: '🤵 Servants\' wages' };
  const total = Object.values(h.lines).reduce((s, v) => s + v, 0) || 1;
  const rows = Object.entries(h.lines).map(([k, v]) => [L[k] ?? k, `${money(v)} · ${Math.round((v / total) * 100)}%`]);
  return card('The Household', `${kv(rows)}<p class="fine">🍽️ On the table: ${esc(tableLabel(state) ?? '')}.${h.hard === h.year ? ' A hard year.' : ''} Rent and the mortgage are on the Home tab.</p>`, { icon: '🧺', summary: `${Math.round((h.lines.food / total) * 100)}% on food` });
}

function taxCard(state) {
  const f = state.finances;
  const t = f.tax;
  const ly = f.lastYear;
  if (state.character.age < 18 || !t || !eraTaxShare(state)) return '';
  const it = ly?.itemized;
  const married = Boolean(ly?.married);
  if (state.character.countryId) return foreignTaxCard(state);
  return card('Taxes', `${kv([
    ly ? ['Last return', `${money(ly.federalTax ?? 0)} federal + ${money(ly.stateTax ?? 0)} state · ${it ? 'itemized' : 'standard deduction'}`] : null,
    it ? ['Itemized', `${money(it.total)} (mortgage interest ${money(it.mortgageInterest)}, SALT ${money(it.salt)}, charity ${money(it.charity)}${it.medical ? `, medical ${money(it.medical)}` : ''}) vs. standard ${money(standardDeduction(married))}`] : ['Standard deduction', money(standardDeduction(married))],
    ['Audit risk this year', `${(auditOdds(state) * 100).toFixed(1)}%`],
    t.debt ? ['Owed to the IRS', `<span class="neg">${money(t.debt)}</span>${t.plan ? ` · plan ${money(t.plan.annual)}/yr` : ' · no payment plan'}`] : null,
    t.lien != null ? ['Federal tax lien', `<span class="neg">filed at ${t.lien}</span>`] : null,
    t.passport ? ['Passport', `<span class="neg">certified seriously delinquent (over ${money(PASSPORT_THRESHOLD)})</span>`] : null,
    t.audits.length ? ['Audits', t.audits.map((a) => `${a.age}: ${a.result}${a.owed ? ` (${money(a.owed)})` : ''}`).join(' · ')] : null,
  ])}
  ${t.debt ? `<div class="toggle-row">${button('💵 Pay the IRS', 'taxes.payDebt', { variant: 'small', disabled: f.cash <= 0 })}${t.plan ? '' : button('📅 Request an installment plan', 'taxes.requestPlan', { variant: 'small', hint: '$130 setup · stops liens and levies' })}</div>` : ''}
  <p class="fine">You itemize automatically when mortgage interest, state and local taxes (capped at $40,000), charity and large medical bills beat the standard deduction. Taxes you can't pay become IRS debt with penalties and interest.</p>`, { icon: '🧾' });
}

/** Credit cards, debt and bankruptcy. */
function debtCard(state) {
  const f = state.finances;
  if (state.character.age < 18) return '';
  const limit = creditLimit(state);
  const cardDebt = Math.max(0, -f.cash);
  const medical = state.health?.medicalDebt ?? 0;
  const opts = bankruptcyOptions(state);
  const filing = opts.debt >= 5000 || f.ch13;
  const abroad = (state.character.countryId ?? 'US') !== 'US';
  const option = (o, chapter, label, hint) => button(label, 'finances.fileBankruptcy', { arg: String(chapter), variant: 'small danger', disabled: !o.ok, hint: o.ok ? hint : o.reason });
  return card(hasTech(state, 'creditCards') ? 'Credit & Debt' : 'Debts', `${kv([
    hasTech(state, 'creditCards') ? ['Credit limit', `${money(limit)} <small>(${esc(CREDIT[state.character.countryId] ? `${CREDIT[state.character.countryId].name}: ${creditLabel(state)}` : creditLabel(state))})</small>`] : null,
    hasTech(state, 'creditCards') ? ['Card balance', cardDebt ? `<span class="neg">${money(cardDebt)}</span> at ${(cardApr(state) * 100).toFixed(1)}% APR` : '$0'] : ['Owed', cardDebt ? `<span class="neg">${money(cardDebt)}</span> to shopkeepers and moneylenders` : '$0'],
    hasTech(state, 'creditCards') ? ['Available credit', money(availableCredit(state))] : null,
    medical ? ['Medical debt', `<span class="neg">${money(medical)}</span>`] : null,
    f.loans ? ['Student loans', `${money(f.loans)} <small>(not dischargeable)</small>`] : null,
    f.ch13 ? [f.ch13.conduct ? 'Insolvency payments' : abroad ? 'Repayment plan' : 'Chapter 13 plan', `${money(f.ch13.annual)}/yr · ${f.ch13.yearsLeft} yr left`] : null,
    f.lastBankruptcy ? ['Last bankruptcy', `${abroad ? routeName(state, f.lastBankruptcy.chapter) : `Chapter ${f.lastBankruptcy.chapter}`} at age ${f.lastBankruptcy.age}`] : null,
  ])}
  <p class="fine">Purchases you choose go on cash, then cards up to your limit — past it, they're declined. Bills and fines still pile up.</p>
  ${walletSection(state)}
  ${filing && abroad ? `<h4 class="sub">Insolvency</h4>
    ${opts.none ? `<p class="fine">${esc(opts.none)}</p>` : `<p class="fine">Exempt home equity: ${money(opts.preview.exemption)}${opts.preview.homeLost ? ` — ${esc(routeName(state, 7))} would sell your home` : ''}. Student loans and child support survive. It stays on your credit record for ${insolvencyHere(state).creditYears} years.</p>
    <div class="toggle-row">${option(opts.ch7, 7, `⚖️ ${routeName(state, 7)}`, `Wipes card & medical debt; non-exempt assets sold${opts.ch7.conduct ? `; ${opts.ch7.conduct} yrs of payments first` : ''}`)}${option(opts.ch13, 13, `📆 ${routeName(state, 13)}`, opts.ch13.ok ? `${opts.ch13.years} yrs × ${money(opts.ch13.annual)}; keep your property` : '')}</div>`}` : ''}
  ${filing && !abroad ? `<h4 class="sub">Bankruptcy</h4>
    <p class="fine">Means test: income ${money(opts.income)} vs. your state median ${money(opts.median)}. Homestead exemption: ${Number.isFinite(opts.preview.exemption) ? money(opts.preview.exemption) : 'unlimited'}${opts.preview.homeLost ? ' — Chapter 7 would sell your home' : ''}. Student loans and child support survive either chapter.</p>
    <div class="toggle-row">${option(opts.ch7, 7, '⚖️ File Chapter 7', 'Wipes card & medical debt; non-exempt assets sold; 10 yrs on credit')}${option(opts.ch13, 13, '📆 File Chapter 13', opts.ch13.ok ? `${opts.ch13.years} yrs × ${money(opts.ch13.annual)}; keep your property` : '')}</div>` : ''}`, { icon: '💳', accent: cardDebt > limit ? 'red' : '' });
}

/** The credit score as lenders here describe it. */
function creditLabel(state) {
  const c = CREDIT[state.character.countryId];
  const score = state.housing.credit.score;
  // Before credit scores, a name was good or bad with the bank and the shops.
  if (!creditScoresExist(state) || creditBlock(state)) return score >= 700 ? 'good name with the bank' : score >= 580 ? 'known to the bank' : 'a bad name with every shop in town';
  if (!c) return `score ${score}`;
  if (c.registry) return score >= 580 ? 'clean' : 'listed';
  return String(score);
}

const creditTitle = (state) => {
  if (!creditScoresExist(state) || creditBlock(state)) return 'Credit';
  const name = CREDIT[state.character.countryId]?.name;
  return name ? name[0].toUpperCase() + name.slice(1) : 'Credit score';
};

/**
 * The money moves people make most, one tap each at the top of the tab: how you spend,
 * a lump into the market, paying a debt, the payroll retirement rate and an IRA top-up.
 * The cards below keep everything else; the jump chips open them.
 */
function moneyDesk(state) {
  const f = state.finances;
  const age = state.character.age;
  const rows = [];
  if (age >= 16) rows.push(`<div class="toggle-row desk-row"><span class="care-label">Spend</span>${Object.entries(SPENDING).map(([id, sp]) => button(sp.label, 'finances.spending', { arg: id, variant: spendingOf(state) === sp ? 'tiny on' : 'tiny', title: sp.hint })).join('')}</div>`);
  const moves = [];
  const inv = state.investing;
  if (inv && age >= 18 && !stockBlock(state)) {
    // A lump into the risk profile's main holding: the largest round sum that leaves half the cash in hand.
    const main = Object.entries(PROFILES[inv.auto.profile]?.mix ?? { index: 1 }).sort((a, b) => b[1] - a[1]).map(([id]) => id).find((id) => assetExists(state, id))
      ?? Object.keys(ASSETS).find((id) => assetExists(state, id));
    const amt = [100000, 25000, 10000, 5000, 1000].find((v) => v <= f.cash / 2) ?? 1000;
    if (main) moves.push(button(`📈 Invest ${money(amt)}`, 'investing.buy', { arg: `${main}:${amt}`, variant: 'tiny', disabled: f.cash < amt, title: `Into ${ASSETS[main].name}` }));
  }
  const tax = f.tax?.debt ?? 0;
  const medical = state.health?.medicalDebt ?? 0;
  const cardDebt = Math.max(0, -f.cash);
  if (tax) moves.push(button(`💵 Pay ${(state.character.countryId ?? 'US') === 'US' ? 'the IRS' : 'the tax office'}`, 'taxes.payDebt', { variant: 'tiny', disabled: f.cash <= 0, title: money(tax) }));
  else if (medical) moves.push(button('💵 Pay medical debt', 'health.payMedicalDebt', { variant: 'tiny', disabled: f.cash <= 0, title: money(medical) }));
  else if (cardDebt && f.cards) moves.push(button('🔥 Pay debt down hard', 'cards.strategy', { arg: f.cards.strategy === 'minimum' ? 'payoff' : 'minimum', variant: f.cards.strategy !== 'minimum' ? 'tiny on' : 'tiny', title: f.cards.strategy !== 'minimum' ? 'On: tap for minimum payments' : money(cardDebt) }));
  const acc = accountsHere(state);
  const iraKind = iraExists(state) && age >= 18 ? (acc.roth && rothExists(state) ? 'roth' : acc.traditional ? 'traditional' : null) : null;
  if (iraKind && accountRoom(state, iraKind) > 0 && f.cash > 0) moves.push(button(`${iraKind === 'roth' ? '🌱' : '🏦'} Top up ${acc[iraKind].short ?? acc[iraKind].name}`, 'investing.iraContribute', { arg: iraKind, variant: 'tiny', title: `${money(Math.min(accountRoom(state, iraKind), f.cash))}` }));
  if (moves.length) rows.push(`<div class="toggle-row desk-row">${moves.join('')}</div>`);
  const b = state.career?.job?.employer?.benefits;
  if (dcExists(state) && b && (b.match > 0 || b.dcPlan)) {
    const rate = state.retirement.dcRate ?? DEFAULT_DC_RATE;
    rows.push(`<div class="toggle-row desk-row"><span class="care-label">${esc(b.dcPlan ?? acc.dc ?? '401(k)')}</span>${DC_RATES.map((r) => button(`${Math.round(r * 100)}%`, 'retirement.setDcRate', { arg: String(r), variant: rate === r ? 'tiny on' : 'tiny' })).join('')}</div>`);
  }
  return rows.length ? `<div class="money-desk">${rows.join('')}</div>` : '';
}

/** Shortcuts down this long tab: each opens its card and scrolls to it (Renderer.jumpTo). */
function moneyJumps(state) {
  const to = [
    state.investing ? ['📈 Invest', 'card.invest,card.savings-investing'] : null,
    ['💳 Debt', 'card.credit-debt,card.debts'],
    ['🏦 Retirement', 'card.retirement'],
    ['🧾 Taxes', 'card.taxes'],
  ].filter(Boolean);
  return `<div class="toggle-row chips-row money-jumps" role="group" aria-label="Go to">${to.map(([label, key]) => button(label, 'ui.jump', { arg: key, variant: 'tiny' })).join('')}</div>`;
}

export function moneyView(state) {
  const f = state.finances;
  const r = state.retirement;
  const age = state.character.age;
  const ly = f.lastYear;

  const finances = card('Finances', `${moneyDesk(state)}${kv([
    ['Cash', `<b class="${f.cash < 0 ? 'neg' : 'pos'}">${money(f.cash)}</b>`],
    dcExists(state) || r.dc ? ['Retirement accounts', money(r.dc)] : null,
    state.investing ? ['Investments', money(investmentsValue(state))] : null,
    f.loans || studentLoansExist(state) ? ['Student loans', f.loans ? `<span class="neg">${money(f.loans)}</span>` : '$0'] : null,
    ['Net worth', `<b>${money(netWorth(state))}</b>`],
    periodDollars(state, 1) != null ? [`In ${yearNow(state)} money`, `${money(periodDollars(state, netWorth(state)))} net worth · ${money(periodDollars(state, state.career?.job?.salary ?? 0))} a year in wages <small class="muted">(everything here is in today's dollars)</small>`] : null,
    ['Lifetime earnings', money(f.lifetimeEarnings)],
    ['Lifetime taxes', money(f.taxesPaid)],
    [esc(creditTitle(state)), esc(creditLabel(state))],
    f.bankruptcies ? ['Bankruptcies', `<span class="neg">${f.bankruptcies}</span>`] : null,
  ])}
  ${moneyJumps(state)}
  ${ly ? disclosure('money.lastYear', `🧾 Last year: ${money(ly.gross)} gross`, kv([['Gross income', money(ly.gross)], spouseMoneyRow(state), ly.ltcg ? ['…of which LTCG/dividends', money(ly.ltcg)] : null, ['Pre-tax retirement', money(ly.deductions ?? 0)], ['Federal income tax', money(ly.federalTax ?? ly.tax)], ly.stateTax || (state.character.countryId ?? 'US') === 'US' || countryOf(state).terms?.['State income tax'] ? ['State income tax', money(ly.stateTax ?? 0)] : null, ly.usAbroadTax ? ['US tax (citizen abroad)', money(ly.usAbroadTax)] : null, ['Living costs', money(ly.living)], ['Health insurance', money(ly.insurance ?? 0)], ['Loan payments', money(ly.loanPayment)]])) : ''}`, { icon: '💰', accent: 'green' });

  const plans = Object.keys(r.plans).map((id) => {
    const s = planStatus(state, id);
    return `<li><b>🏦 ${esc(s.def.name)}</b> ${s.plan.started ? chip('Paying', 'good') : s.vested ? chip('Vested', 'good') : chip(`Vesting ${s.plan.years}/${s.def.vest}`, 'warn')} ${s.active ? chip('Active job') : ''}
      <small>${s.plan.years} yrs credit · est. ${money(s.annuity)}/yr · ${esc(s.def.rule)}${s.def.ssCovered ? '' : ' · ⚠️ no Social Security'}</small></li>`;
  }).join('');
  const pensions = r.pensions.map((p) => `<li><b>${esc(p.label)}</b> — ${money(p.annual)}/yr${age < p.startAge ? ` starting at ${p.startAge}` : ''}${p.cola ? ` <small>+${(p.cola * 100).toFixed(1)}% COLA</small>` : ''}</li>`).join('');
  const pia = primaryInsuranceAmount(r.ssEarnings);
  const retirement = card('Retirement', `
    ${kv([
      ['Status', r.retired ? '🏖️ Retired' : 'Working age'],
      dcExists(state) || r.dc ? [ACCOUNTS[state.character.countryId]?.dc ?? '401(k)/403(b)/457/TSP', money(r.dc)] : null,
      ['Covered earning years', `${r.ssEarnings.length} of 35`],
      !statePensionExists(state) && !r.socialSecurity ? ['State pension', 'None yet: in old age, your savings, your children or the parish'] : [(state.character.countryId ?? 'US') === 'US' ? 'Social Security' : 'State pension', r.socialSecurity ? `${money(r.socialSecurity.annual)}/yr (claimed at ${r.socialSecurity.claimAge})` : `≈${money(pia * 12)}/yr at ${SS_FULL_AGE}${age >= 62 ? ` · ${money(socialSecurityEstimate(state))} if claimed now` : ''}`],
    ])}
    <h4 class="sub">Pension plans</h4>${plans ? `<ul class="history">${plans}</ul>` : empty('No pension service credit. Public employers and some union/corporate jobs offer pensions.')}
    <h4 class="sub">Income in retirement</h4>${pensions ? `<ul class="history">${pensions}</ul>` : empty('No pensions or benefits yet.')}
    <div class="action-grid">
      ${button('🏖️ Retire', 'retirement.retire', { disabled: r.retired || (age < 50 && !earlyRetirementEligible(state)), hint: age < 50 && earlyRetirementEligible(state) ? 'Early retirement: your pension pays out now' : 'Ends your job; eligible pensions start' })}
      ${r.retired ? button('💼 Un-retire', 'retirement.unretire') : ''}
      ${statePensionExists(state) ? button((state.character.countryId ?? 'US') === 'US' ? '🇺🇸 Claim Social Security' : '🏦 Claim your state pension', 'retirement.claimSocialSecurity', { disabled: Boolean(r.socialSecurity) || age < 62, hint: 'Age 62–70; waiting raises it 8%/yr' }) : ''}
      ${dcExists(state) || r.dc ? button('🏧 Withdraw $10K', 'retirement.withdraw', { disabled: r.dc <= 0, hint: age < 60 ? '10% early penalty' : 'Penalty-free' }) : ''}
    </div>
    <p class="fine">${yearNow(state) >= 1950 ? `Plans: ${Object.values(PENSION_PLANS).map((p) => p.short).join(' · ')}. ` : 'Pensions of the day: the army and navy, the civil service, and a few railway and company schemes. '}Medals raise military retired pay.</p>`, { icon: '🏦', accent: 'yellow' });

  const here = regionOf(state);
  const rows = regionsHere(state).map((rg) => `<li class="region-row ${rg.id === here.id ? 'here' : ''}">
    <span>${rg.icon} <b>${esc(rg.name)}</b> <small>${rg.type}</small></span>
    <small>Cost of living ×${rg.col.toFixed(2)} · private pay ×${rg.market.toFixed(2)} · federal locality +${Math.round(rg.locality * 100)}%</small>
    ${rg.id === here.id ? chip('You live here', 'good') : button('Move', 'region.move', { arg: rg.id, variant: 'tiny', disabled: age < 18, title: state.career.job && !state.career.job.remote ? 'You will have to leave your job' : '' })}
  </li>`).join('');
  const home = card('Where You Live', `
    <p>${here.icon} <b>${esc(here.name)}</b> ${hasHousingBenefit(state) ? chip('🏡 Housing provided by employer', 'good') : ''} ${healthPremium(state, ly?.gross ?? 0) ? chip('🩺 Buying marketplace insurance', 'warn') : ''}</p>
    <p class="fine">Moving costs ${money(MOVE_COST)} and ends jobs that can't follow you (remote jobs and big employers can transfer you instead).</p>
    ${disclosure('money.regions', 'All places', `<ul class="history">${rows}</ul>`, { count: regionsHere(state).length })}`, { icon: '🗺️' });

  return `${finances}${householdCard(state)}${foodDressCards(state)}${debtCard(state)}${borrowingCard(state)}${investView(state)}${retirement}${taxCard(state)}${taxEraCard(state)}${empireCard(state)}${moneyDayCard(state)}`;
}
