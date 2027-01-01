/**
 * Housing: where you sleep and what it costs.
 *
 * Status is derived, in priority order:
 *   incarcerated → military (barracks/base housing) → employerProvided
 *   (park quarters, embassy housing) → owner (a primary home in your
 *   region) → renting → parents → homeless
 *
 * Rent and owning costs are charged here (Finances covers everything else).
 * Missed rent → eviction → back to your parents if you're young, otherwise
 * homelessness, which hurts health, happiness and job performance until you
 * can scrape together a deposit.
 *
 * state.housing = { withParents, rental, properties[], listings[], credit,
 *                   market, cycle, rates, homelessYears, manager }
 */
import { yearNow } from '../world/Eras.js';
import { isOnActiveDuty, yearlyCount, bumpYearly, canAfford } from '../../core/State.js';
/** Set by realestate/HousingOfTheDay.js: a rent law that caps renewals. */
export const RENT_CONTROL = { fn: null };
import { REGIONS, regionOf } from '../life/Regions.js';
import { STATES } from '../life/States.js';
import { hasHousingBenefit } from '../life/Finances.js';
import { postedHousing } from '../world/Posting.js';
import { PROPERTY_TYPES, RENT_TIERS, priceOf, tierRent, sellingCostRate, generateListings, marketTick, isResidential, isLand } from './PropertyMarket.js';
import { LOAN_TYPES, loansFor, expectedNoi, quote, originate, serviceDebt, computeCreditScore, recordCreditEvent, refinance, cashOutRefinance, drawHeloc, repayHeloc, canCover, modifyLoan, closingRate } from './MortgageSystem.js';
import { maintenanceTick, resolveRepair, renovate } from './Maintenance.js';
import { landlordTick, resolveLateRent } from './Landlording.js';
import { constructionTick, startBuild, demolish, subdivide, rezone } from './Construction.js';
import { regionsInState } from '../life/Regions.js';
import { officialResidence } from '../world/Residences.js';
import { aidName } from '../life/Disasters.js';
import { propertyBlock } from '../world/Regimes.js';
import { periodHomeName } from './HomesOfTheDay.js';
import { priceLevel } from '../world/Countries.js';
import { vary } from '../../core/Variants.js';

/** Wordings taken in turn (core/Variants.js), so a life does not hear the same one twice running. */
const DISPLACED = [
  (v) => `You were displaced for weeks and lost belongings ($${v.cost}).`,
  (v) => `Weeks away from home, and belongings lost ($${v.cost}).`,
  (v) => `You couldn't go home for weeks; replacing what was ruined cost $${v.cost}.`,
  (v) => `The place was unliveable for weeks. Lost belongings: $${v.cost}.`,
  { t: (v) => `Weeks in a church hall or with relatives, and belongings lost ($${v.cost}).`, until: 1950 },
];

export const STATUS_LABEL = {
  incarcerated: { label: 'Incarcerated', icon: '🔒' },
  military: { label: 'Military housing', icon: '🪖' },
  employerProvided: { label: 'Employer-provided housing', icon: '🏕️' },
  official: { label: 'Official residence', icon: '🏛️' },
  owner: { label: 'Homeowner', icon: '🏡' },
  renting: { label: 'Renting', icon: '🔑' },
  dorm: { label: 'Campus housing', icon: '🛏️' },
  parents: { label: 'Living with parents', icon: '🛋️' },
  homeless: { label: 'Homeless', icon: '🥶' },
};

export function primaryHome(state) {
  return state.housing.properties.find((p) => p.use === 'primary' && p.regionId === state.character.regionId) ?? null;
}

export function housingStatus(state) {
  if (state.legal.incarceration) return 'incarcerated';
  if (officialResidence(state)) return 'official';
  if (isOnActiveDuty(state)) return 'military';
  if (hasHousingBenefit(state)) return 'employerProvided';
  if (primaryHome(state)) return 'owner';
  if (state.housing.rental) return 'renting';
  if (state.campus?.housing === 'dorm' && state.education.enrolled) return 'dorm';
  if (state.housing.withParents || state.character.age < 18) return 'parents';
  return 'homeless';
}

const isFirstHome = (state) => !state.housing.everOwned;

export function endLease(ctx, reason, { fee = true } = {}) {
  const r = ctx.state.housing.rental;
  if (!r) return;
  if (fee && r.leaseYearsLeft > 0) ctx.spend(r.rent, 'Lease break fee', { allowDebt: true });
  ctx.state.housing.rental = null;
  if (reason) ctx.log(reason, '🔑');
}

function startRental(ctx, tier, { auto = false } = {}) {
  const { state } = ctx;
  const rent = tierRent(state, tier, state.character.regionId);
  if (!RENT_TIERS[tier].subsidized && !ctx.spend(rent * 2, 'Security deposit + first month', auto ? { allowDebt: true } : { credit: true })) {
    ctx.toast(`Deposit and first month: $${(rent * 2).toLocaleString()} — more than your cash and credit.`, 'warn');
    return false;
  }
  state.housing.rental = { tier, rent, leaseYearsLeft: 1, regionId: state.character.regionId };
  state.housing.withParents = false;
  state.housing.homelessYears = 0;
  ctx.log(`${auto ? 'You found a place: ' : 'You signed a lease: '}${RENT_TIERS[tier].name} in ${regionOf(state).name} for $${rent.toLocaleString()}/mo.`, RENT_TIERS[tier].icon);
  return true;
}

function sellProperty(ctx, property, { forced = false } = {}) {
  const { state } = ctx;
  // A share (tenancy in common, realestate/Title.js): the co-owners take theirs of the sale.
  const share = property.title?.share ?? 1;
  const gross = Math.round(property.value * share);
  const costs = Math.round(gross * sellingCostRate(state));
  const owed = Math.round(((property.mortgage?.balance ?? 0) + (property.heloc?.balance ?? 0) + (property.project?.loan?.balance ?? 0)) * share);
  const proceeds = gross - costs - owed;
  if (proceeds < 0 && !forced && state.finances.cash < -proceeds) {
    ctx.toast(`You're underwater — closing needs $${(-proceeds).toLocaleString()} you don't have.`, 'warn');
    return false;
  }
  const gain = gross - costs - Math.round(property.purchasePrice * share);
  const heldYears = state.character.age - property.purchaseAge;
  const excluded = property.use === 'primary' && heldYears >= 2 ? 250000 : 0;
  const taxable = Math.max(0, gain - excluded);
  state.finances.cash += proceeds - taxable;
  if (taxable > 0) ctx.earn(taxable, 'Capital gains (real estate)', { ltcg: heldYears >= 1 });
  state.housing.properties = state.housing.properties.filter((p) => p !== property);
  ctx.emit('housing:sold', { property });
  ctx.log(`You sold your ${property.typeName} for $${gross.toLocaleString()} (${costs ? `$${costs.toLocaleString()} in commissions/closing, ` : ''}${owed ? `$${owed.toLocaleString()} to the bank, ` : ''}net $${proceeds.toLocaleString()}).${gain > 0 ? ` Profit: $${gain.toLocaleString()}${excluded && gain <= excluded ? ' (tax-free home sale)' : ''}.` : ''}`, '🪧', proceeds >= 0 ? 'good' : 'warn');
  return true;
}

function financingPrompt(ctx, listing) {
  const { state } = ctx;
  const noi = expectedNoi(state, listing.type, listing.regionId, listing.price);
  const quotes = loansFor(listing.type, state).map((id) => [id, quote(state, listing.price, id, { noi })]);
  const options = quotes.map(([id, q]) => ({
    id,
    label: `🏦 ${q.name ?? LOAN_TYPES[id].name} @ ${(q.rate * 100).toFixed(2)}%`,
    hint: q.ok ? `$${q.cashNeeded.toLocaleString()} down+closing · $${Math.round((q.payment + q.mip) / 12).toLocaleString()}/mo` : q.reason,
    disabled: !q.ok,
  }));
  const cashNeeded = Math.round(listing.price * (1 + closingRate(state)));
  options.push({ id: 'cash', label: `💵 Pay cash ($${cashNeeded.toLocaleString()})`, disabled: state.finances.cash < cashNeeded, hint: state.finances.cash < cashNeeded ? 'Not enough cash' : 'No mortgage' });
  const dtiOnly = isResidential(listing.type) && quotes.find(([, q]) => q.dtiFail && state.housing.credit.score >= LOAN_TYPES.conv30.minScore);
  if (dtiOnly && !options.some((o) => !o.disabled)) {
    const fq = quote(state, listing.price, loansFor(listing.type, state)[0], { inflateIncome: true });
    if (fq.ok) options.push({ id: 'fraud', label: '📝 "Adjust" the income on your application', hint: state.character.countryId ? 'Mortgage fraud is a crime' : 'Mortgage fraud is a federal felony', tone: 'danger' });
  }
  options.push({ id: 'cancel', label: '↩️ Walk away' });
  ctx.prompt({
    type: 'housing.financing',
    icon: PROPERTY_TYPES[listing.type].icon,
    title: `Financing: ${PROPERTY_TYPES[listing.type].name}`,
    text: `$${listing.price.toLocaleString()} in ${REGIONS[listing.regionId].name}. Credit score ${state.housing.credit.score}. Base rate ${(state.housing.rates.base * 100).toFixed(2)}%.`,
    options,
    data: { listing },
  });
}

function completePurchase(ctx, listing, loanType, q) {
  const { state } = ctx;
  const def = PROPERTY_TYPES[listing.type];
  // You live in it only if it's where you are and you have no home there already (a listing left over from
  // before a move is in another city).
  const canLiveHere = isResidential(listing.type) && listing.regionId === state.character.regionId && !state.housing.properties.some((p) => p.use === 'primary' && p.regionId === listing.regionId) && !isOnActiveDuty(state) && !hasHousingBenefit(state);
  const property = {
    id: ctx.rng.id('prop_'),
    type: listing.type,
    typeName: periodHomeName(state, listing.type, def.name),
    regionId: listing.regionId,
    value: listing.price,
    valueAdj: Math.round((listing.price / priceOf(state, listing.type, listing.regionId)) * 1000) / 1000,
    purchasePrice: listing.price,
    purchaseAge: state.character.age,
    condition: listing.condition,
    use: canLiveHere ? 'primary' : isLand(listing.type) ? 'vacant' : 'rental',
    mortgage: null,
    heloc: null,
    tenants: [],
    insured: true,
    floodInsured: false,
  };
  if (q) {
    ctx.spend(q.cashNeeded, 'Down payment + closing costs');
    originate(property, loanType, q);
  } else ctx.spend(Math.round(listing.price * (1 + closingRate(state))), 'Cash home purchase');
  state.housing.properties.push(property);
  state.housing.listings = state.housing.listings.filter((l) => l.id !== listing.id);
  if (property.use === 'primary') {
    endLease(ctx, null);
    state.housing.withParents = false;
  }
  const first = isFirstHome(state);
  state.housing.everOwned = true;
  ctx.log(`${first ? 'You bought your first property! ' : 'You bought '}${first ? '' : 'a '}${property.typeName} in ${REGIONS[listing.regionId].name} for $${listing.price.toLocaleString()}${q ? ` with a ${q?.name ?? LOAN_TYPES[loanType].name} at ${(q.rate * 100).toFixed(2)}%` : ' in cash'}. ${property.use === 'primary' ? 'You moved in.' : isLand(listing.type) ? 'It\'s ready to build on.' : def.kind === 'commercial' ? 'Time to find tenants.' : 'It\'ll be a rental.'}`, def.icon, 'milestone');
  ctx.toast(`🏡 Bought: ${def.name}`, 'good');
  ctx.stat('happiness', first ? 12 : 5);
}

/* ------------------------------------------------------------------ */
/* Disasters                                                           */
/* ------------------------------------------------------------------ */

const COVERAGE = { hurricane: 0.75, wildfire: 0.9, blizzard: 0.9, tornado: 0.9, flood: 0, earthquake: 0 };
/** What insurers say when they won't pay. */
const DENIALS = { hurricane: 'it was flood (storm surge), not wind', wildfire: 'the brush around the house breached the policy', blizzard: 'the roof was already in poor repair', tornado: 'the damage pre-dated the storm', flood: 'groundwater, not the river, came in' };
/** Federal (or national) aid tops out here for a home. */
const AID_CAP = 42500;

/**
 * The storm passes; the claims begin. Each damaged property gets an adjuster's decision —
 * paid, underpaid (the policy limit hadn't kept up with the house) or denied — and a choice:
 * rebuild, patch it, appeal, apply for aid, or sell as-is.
 */
function disasterDamage(ctx, { type, severity, stateId, name, stance }) {
  const { state, rng } = ctx;
  for (const regionId of regionsInState(stateId).map((r) => r.id)) {
    state.housing.market[regionId] = Math.round((state.housing.market[regionId] ?? 1) * (1 - severity * 0.03) * 1000) / 1000;
  }
  let prompts = 0;
  for (const p of state.housing.properties) {
    if (REGIONS[p.regionId].state !== stateId || !rng.chance(0.5)) continue;
    // Staying home to defend it saves some of it (if you were there).
    const defended = stance === 'stay' && p.use === 'primary' && p.regionId === state.character.regionId;
    const damage = Math.round(p.value * severity * rng.float(0.03, 0.08) * (defended ? 0.6 : 1) * ((p.hardened ?? []).includes(type) ? 0.5 : 1));
    const coverage = type === 'flood' && p.floodInsured ? 0.9 : COVERAGE[type];
    const owed = p.insured ? Math.max(0, Math.round(damage * coverage - p.value * 0.02)) : 0;
    // The adjuster: most claims pay, some are underpaid, a few are denied.
    const roll = owed > 0 ? rng.next() : 1;
    const denied = roll < 0.08 + severity * 0.03;
    const under = !denied && roll < 0.3 + severity * 0.03;
    const paid = denied ? 0 : under ? Math.round(owed * rng.float(0.55, 0.8)) : owed;
    p.condition = Math.max(0, p.condition - severity * 10);
    const why = coverage === 0 && p.insured ? ` Standard policies exclude ${type}s.` : denied ? ` The insurer denied the claim: ${DENIALS[type] ?? 'an exclusion applied'}.` : under ? ' The policy limit hadn\'t kept up with the house: the insurer paid less than the damage.' : !p.insured ? ' It wasn\'t insured.' : '';
    ctx.log(`${name} damaged your ${p.typeName}: $${damage.toLocaleString()} in damage; insurance ${paid ? `paid $${paid.toLocaleString()}` : 'paid nothing'}.${why}`, '🏚️', 'bad');
    if (paid) state.finances.cash += paid;
    const gap = damage - paid;
    if (gap <= 0) continue;
    // Small damage just gets fixed; real damage is a decision (two at most a year).
    if (gap < p.value * 0.03 || prompts >= 2) {
      ctx.spend(gap, `${name} repairs`, { allowDebt: true });
      p.condition = Math.min(100, p.condition + severity * 8);
      continue;
    }
    prompts += 1;
    const primary = p.use === 'primary';
    ctx.prompt({
      type: 'housing.disasterClaim', icon: '🏚️', title: `After ${name}: your ${p.typeName}`,
      text: `$${damage.toLocaleString()} in damage, $${paid.toLocaleString()} from insurance: $${gap.toLocaleString()} is on you.`,
      options: [
        { id: 'rebuild', label: `🔨 Rebuild properly ($${gap.toLocaleString()})` },
        primary ? { id: 'aid', label: '🏛️ Apply for disaster aid, then rebuild', hint: `Grants up to $${AID_CAP.toLocaleString()} for a primary home; not everyone qualifies` } : null,
        denied || under ? { id: 'appeal', label: '📑 Hire a public adjuster and appeal', hint: 'They take 10% of what they win' } : null,
        { id: 'patch', label: `🩹 Patch it up cheaply ($${Math.round(gap * 0.35).toLocaleString()})`, hint: 'It will never be quite right' },
        { id: 'sell', label: '🪧 Sell it as-is to an investor', hint: 'At a steep discount' },
      ].filter(Boolean),
      data: { propertyId: p.id, damage, owed, paid, gap, severity, name, type },
    });
  }
  const status = housingStatus(state);
  if (status === 'renting' || status === 'homeless') {
    const cost = Math.round(rng.int(500, 3000) * severity * (stance === 'evacuate' ? 0.6 : 1) * priceLevel(state));
    ctx.spend(cost, 'Disaster displacement', { allowDebt: true });
    ctx.log(vary(state, 'housing.displaced', DISPLACED, { cost: cost.toLocaleString() }), '🧳', 'warn');
  }
}

/** The choice after a disaster claim. */
function resolveClaim(ctx, data, optionId) {
  const { state, rng } = ctx;
  const p = state.housing.properties.find((x) => x.id === data.propertyId);
  if (!p) return;
  let gap = data.gap;
  const restore = () => { p.condition = Math.min(100, p.condition + data.severity * 10); };
  if (optionId === 'aid') {
    const ok = rng.chance(p.insured ? 0.45 : 0.65);
    if (ok) {
      const grant = Math.min(gap, AID_CAP, Math.round(gap * rng.float(0.3, 0.8)));
      state.finances.cash += grant;
      gap -= grant;
      ctx.log(`${aidName(state)} approved a grant of $${grant.toLocaleString()} after three inspections and a lot of paperwork.`, '🏛️', 'good');
    } else ctx.log(`${aidName(state)} turned you down: ${p.insured ? 'your insurance was expected to cover it' : 'the paperwork didn\'t prove ownership to their satisfaction'}.`, '🏛️', 'warn');
    ctx.stat('stress', 4);
  }
  if (optionId === 'appeal') {
    if (rng.chance(0.45)) {
      const won = Math.max(0, data.owed - data.paid);
      const fee = Math.round(won * 0.1);
      state.finances.cash += won - fee;
      gap -= won;
      ctx.log(`The public adjuster won: the insurer paid another $${won.toLocaleString()} (less a $${fee.toLocaleString()} fee).`, '📑', 'good');
    } else ctx.log('The appeal failed. The insurer\'s engineers had the last word.', '📑', 'bad');
    ctx.stat('stress', 5);
  }
  if (optionId === 'sell') {
    p.value = Math.max(1000, Math.round((p.value - data.damage) * 0.85));
    ctx.log(`An investor offered $${p.value.toLocaleString()} for the ${p.typeName.toLowerCase()}, as it stood.`, '🪧', 'warn');
    sellProperty(ctx, p, { forced: true });
    if (!state.housing.properties.some((x) => x.use === 'primary') && !state.housing.rental) state.housing.withParents = state.character.age < 30;
    return;
  }
  if (optionId === 'patch') {
    ctx.spend(Math.round(gap * 0.35), `${data.name} — patch repairs`, { allowDebt: true });
    p.condition = Math.max(0, p.condition - 5);
    p.value = Math.round(p.value * 0.95);
    ctx.log('Tarps, a contractor\'s cousin and a lot of paint. It\'ll do — for now.', '🩹', 'warn');
    return;
  }
  if (gap > 0) ctx.spend(gap, `${data.name} — rebuilding`, { allowDebt: true });
  restore();
  ctx.log(`You rebuilt${gap > 0 ? `, paying $${Math.max(0, gap).toLocaleString()} yourself` : ''}. It took ${data.severity >= 3 ? 'a year' : 'months'} of contractors and permits.`, '🔨', 'good');
}

/* ------------------------------------------------------------------ */
/* Module                                                              */
/* ------------------------------------------------------------------ */

/**
 * Before an eviction: renters move to the cheapest unit they can still
 * afford, and seniors on fixed incomes can get into subsidized senior housing.
 */
function downsize(ctx, h) {
  const { state, rng } = ctx;
  const regionId = state.character.regionId;
  const current = tierRent(state, h.rental.tier, regionId);
  const cheaper = Object.keys(RENT_TIERS).filter((t) => !RENT_TIERS[t].subsidized && tierRent(state, t, regionId) < current && canCover(state, tierRent(state, t, regionId) * 12));
  if (cheaper.length) {
    const tier = cheaper.sort((a, b) => tierRent(state, b, regionId) - tierRent(state, a, regionId))[0];
    h.rental = null;
    ctx.log(`Rent was more than you could keep up with, so you moved to a cheaper place: ${RENT_TIERS[tier].name.toLowerCase()}.`, '📦', 'warn');
    startRental(ctx, tier, { auto: true });
    return true;
  }
  if (state.character.age >= 62 && rng.chance(0.7)) {
    h.rental = null;
    ctx.log('You moved into subsidized senior housing.', '🏘️', 'warn');
    startRental(ctx, 'subsidized', { auto: true });
    return true;
  }
  return false;
}

export const HousingEngine = {
  id: 'housing',
  order: 45,

  init(state) {
    const h = state.housing;
    h.withParents ??= true;
    h.credit.score ??= computeCreditScore(state);
  },

  setup(engine) {
    const bus = engine.bus;
    bus.on('credit:event', ({ ctx, type }) => recordCreditEvent(ctx.state, type));
    bus.on('housing:leavingPrimary', ({ ctx, decision }) => {
      const home = ctx.state.housing.properties.find((p) => p.use === 'primary');
      if (!home) return;
      if (decision === 'sell') sellProperty(ctx, home, { forced: true });
      else home.use = decision === 'rent' ? 'rental' : 'vacant';
    });
    bus.on('region:changed', ({ ctx, to, voluntary }) => {
      const { state } = ctx;
      // A home left behind on an involuntary move (PCS, duty station) becomes a managed rental.
      for (const p of state.housing.properties) {
        if (p.use === 'primary' && p.regionId !== to) {
          p.use = 'rental';
          state.housing.manager = true;
          ctx.log(`You hired a property manager to rent out your ${p.typeName} while you're away.`, '🔑');
        }
      }
      // The same kind of place, if the new town's rents allow; otherwise the best you can carry.
      const want = state.housing.rental?.tier ?? 'apartment';
      const regionHere = state.character.regionId;
      const fits = (t) => canCover(state, tierRent(state, t, regionHere) * 12);
      const tier = fits(want) ? want : (Object.keys(RENT_TIERS).filter((t) => !RENT_TIERS[t].subsidized && fits(t)).sort((a, b) => tierRent(state, b, regionHere) - tierRent(state, a, regionHere))[0]
        ?? Object.keys(RENT_TIERS).filter((t) => !RENT_TIERS[t].subsidized).sort((a, b) => tierRent(state, a, regionHere) - tierRent(state, b, regionHere))[0]);
      if (state.housing.rental) endLease(ctx, null, { fee: true });
      if (!isOnActiveDuty(state) && !hasHousingBenefit(state) && !primaryHome(state) && state.character.age >= 18 && (voluntary || !state.housing.withParents)) startRental(ctx, tier, { auto: true });
      generateListings(ctx);
    });
    // An international posting: the lease at home goes, a house you own is let (or kept, or sold),
    // and at the duty station you rent locally — or the organisation houses you.
    bus.on('housing:posted', ({ ctx, regionId: rid }) => {
      const { state } = ctx;
      // A duty station without a mapped region (New York, Washington, Luxembourg): find it by name, else price it like a capital.
      const place = state.character.posting?.place ?? '';
      const regionId = REGIONS[rid] ? rid : Object.keys(REGIONS).find((id) => place && REGIONS[id].name?.startsWith(place.split(',')[0])) ?? (place ? state.character.regionId : rid);
      const h = state.housing;
      if (h.rental) endLease(ctx, h.rental.posted ? null : 'You gave up your lease at home for the posting.', { fee: !h.rental.posted });
      h.withParents = false;
      const home = h.properties.find((p) => p.use === 'primary');
      if (home && !state.prompts.some((p) => p.type === 'housing.postedHome')) {
        ctx.prompt({
          type: 'housing.postedHome', icon: '🏠', title: 'Your Home While You\'re Posted',
          text: `You'll be living abroad for years. What happens to your ${home.typeName.toLowerCase()} in ${REGIONS[home.regionId]?.name ?? 'your home town'}?`,
          options: [{ id: 'rent', label: '🔑 Let it, through a property manager', hint: 'Rent comes in; it\'s yours to come back to' }, { id: 'vacant', label: '🚪 Keep it empty', hint: 'Pay the carrying costs' }, { id: 'sell', label: '💰 Sell it' }],
          data: { propertyId: home.id },
        });
      }
      if (state.character.age < 18 || postedHousing(state) !== 'local' || !REGIONS[regionId]) {
        if (postedHousing(state) === 'provided') ctx.log('The organisation houses you at the duty station: no rent to pay.', '🏠', 'info');
        return;
      }
      // Senior international staff (and anyone with a family) rent a house; the organisation's rental
      // subsidy runs for seven years at a duty station.
      const senior = (state.career.job?.grade ?? 0) >= 7 || (state.people?.list ?? []).some((p) => p.alive !== false && ['spouse', 'child'].includes(p.relation));
      const tier = senior ? 'house' : 'apartment';
      const rent = tierRent(state, tier, regionId);
      ctx.spend(rent * 2, 'Security deposit + first month', { allowDebt: true });
      h.rental = { tier, rent, leaseYearsLeft: 1, regionId, posted: true, subsidyUntil: state.character.age + 7 };
      h.homelessYears = 0;
      ctx.log(`You rented ${senior ? 'a house' : 'an apartment'} in ${REGIONS[regionId].name} for $${rent.toLocaleString()}/mo. The organisation's rental subsidy covers 40% for up to seven years.`, senior ? '🏡' : '🏢');
    });
    // Home again: the duty-station lease ends; you move back into your own house, or find a place.
    bus.on('housing:postingEnded', ({ ctx }) => {
      const { state } = ctx;
      const h = state.housing;
      if (h.rental?.posted) endLease(ctx, null, { fee: false });
      const home = h.properties.find((p) => p.id === h.postedHomeId);
      delete h.postedHomeId;
      if (home && home.regionId === state.character.regionId && home.use !== 'primary') {
        // One home to live in: any other there becomes a rental.
        for (const q of h.properties) if (q !== home && q.use === 'primary' && q.regionId === home.regionId) q.use = 'rental';
        home.use = 'primary';
        return ctx.log(`You moved back into your ${home.typeName.toLowerCase()}.`, '🏠', 'info');
      }
      if (state.character.age >= 18 && !h.rental && !primaryHome(state) && !hasHousingBenefit(state) && !isOnActiveDuty(state)) startRental(ctx, 'apartment', { auto: true });
    });
    bus.on('legal:incarcerated', ({ ctx }) => {
      endLease(ctx, 'Your landlord terminated your lease while you were incarcerated.', { fee: false });
      ctx.state.housing.withParents = false;
    });
    bus.on('disaster:struck', ({ ctx, disaster }) => disasterDamage(ctx, disaster));
    // Court-ordered sales (divorce).
    bus.on('housing:sell', ({ ctx, propertyId }) => {
      const property = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (property) sellProperty(ctx, property, { forced: true });
    });
  },

  onAgeUp(ctx) {
    const { state, rng } = ctx;
    const h = state.housing;
    const age = state.character.age;
    marketTick(ctx);
    if (age >= 16) generateListings(ctx);

    // Housing provided by the military or an employer replaces your lease.
    const status = housingStatus(state);
    if (h.rental && ['military', 'employerProvided', 'official'].includes(status)) endLease(ctx, 'You gave up your lease for provided housing.', { fee: false });

    // Rent
    if (h.rental && status === 'renting') {
      if (RENT_TIERS[h.rental.tier].subsidized) h.rental.rent = tierRent(state, 'subsidized', state.character.regionId);
      // An international organisation's rental subsidy, for a newcomer's first years at a duty station.
      const subsidised = h.rental.posted && age < (h.rental.subsidyUntil ?? 0);
      const annual = Math.round(h.rental.rent * 12 * (subsidised ? 0.6 : 1));
      // A duty-station lease is the organisation's arrangement: you pay it from salary, never downsized to a shared room.
      if (canCover(state, annual) || h.rental.posted) {
        ctx.spend(annual, subsidised ? 'Rent (after the rental subsidy)' : 'Rent', { allowDebt: true });
        h.credit.onTime += 1;
        h.rental.leaseYearsLeft = 1;
        // Renewals track the local market (in today's dollars), with a little landlord drift.
        if (!RENT_TIERS[h.rental.tier].subsidized) {
          const market = tierRent(state, h.rental.tier, h.rental.regionId ?? state.character.regionId);
          const renewed = Math.round((h.rental.rent * 0.5 + market * 0.5) * (1 + rng.float(-0.01, 0.025)));
          // Rent control of its day caps the renewal (realestate/HousingOfTheDay.js).
          h.rental.rent = RENT_CONTROL.fn ? RENT_CONTROL.fn(state, h.rental, renewed) : renewed;
        }
      } else if (downsize(ctx, h)) {
        // Moved somewhere cheaper before it came to an eviction.
      } else {
        recordCreditEvent(state, 'eviction');
        h.rental = null;
        ctx.log('You fell months behind on rent and were evicted.', '📦', 'bad');
        ctx.toast('Evicted!', 'bad');
        ctx.stat('happiness', -15);
        // Only with a parent alive to take you in; posters on the bedroom wall are a late-century thing.
        const parentAlive = (state.people?.list ?? []).some((p) => ['mother', 'father'].includes(p.relation) && p.alive !== false && !p.away);
        h.withParents = age < 45 && parentAlive && rng.chance(0.75);
        if (h.withParents) ctx.log(yearNow(state) >= 1960 ? 'Your parents took you back in. Your childhood bedroom still has the posters.' : 'Your parents took you back in, to your old corner of the house.', '🛋️', 'warn');
      }
    }

    // Owned properties
    for (const p of [...h.properties]) {
      if (!serviceDebt(ctx, p)) continue;
      if (p.project && constructionTick(ctx, p) === 'foreclosed') continue;
      maintenanceTick(ctx, p);
      landlordTick(ctx, p);
    }

    // Life consequences of where you live
    const now = housingStatus(state);
    if (now === 'homeless') {
      h.homelessYears += 1;
      ctx.stat('health', -4);
      ctx.stat('happiness', -10);
      ctx.emit('career:adjust', { performance: -15 });
      const deposit = tierRent(state, 'roommates', state.character.regionId) * 2;
      if (state.finances.cash >= deposit) startRental(ctx, 'roommates', { auto: true });
      else if (state.career.job || rng.chance(0.5)) {
        // Housing vouchers are 1970s America (Section 8, 1974); before, public housing (1937) or charity.
        const y = yearNow(state);
        const us = (state.character.countryId ?? 'US') === 'US';
        ctx.log(us && y >= 1974 ? 'A caseworker got you a housing voucher.' : us && y >= 1937 ? 'You got a place in the public housing projects.' : y >= 1919 && !us ? (h.rehoused ? 'The council rehoused you again.' : 'You were given a council house at last.') : 'A church charity found you a room.', '🏘️', 'good');
        h.rehoused = true;
        startRental(ctx, 'subsidized', { auto: true });
      } else ctx.log('You spent the year couch-surfing and in shelters.', '🥶', 'bad');
    } else if (now === 'parents' && age >= 26) {
      ctx.stat('happiness', -2);
    }

    h.credit.score = computeCreditScore(state);
  },

  actions: {
    rent(ctx, tier) {
      const { state } = ctx;
      if (!RENT_TIERS[tier] || RENT_TIERS[tier].subsidized) return;
      if (state.character.age < 18) return ctx.toast('You need to be 18 to sign a lease.', 'warn');
      if (primaryHome(state)) return ctx.toast('You own a home here.', 'warn');
      if (['military', 'employerProvided', 'official', 'incarcerated'].includes(housingStatus(state))) return ctx.toast('Your housing is provided.', 'warn');
      const recentEviction = state.housing.credit.events.some((e) => e.type === 'eviction' && state.character.age - e.age < 3);
      if (recentEviction && ctx.rng.chance(0.6)) return ctx.toast('The landlord saw your eviction record and passed.', 'bad');
      if (state.housing.credit.score < 560 && tier === 'house') return ctx.toast('Landlords want a 560+ credit score for a house.', 'warn');
      if (state.campus?.academy) return ctx.toast('Academy cadets live in the barracks.', 'warn');
      const rentNeeded = tierRent(state, tier, state.character.regionId) * 2;
      if (!canAfford(state, rentNeeded)) return ctx.toast(`Deposit and first month: $${rentNeeded.toLocaleString()} — more than your cash and credit.`, 'warn');
      if (state.housing.rental) endLease(ctx, null);
      if (state.campus?.housing === 'dorm') {
        state.campus.housing = null;
        ctx.log('You moved out of the dorms.', '📦');
      }
      startRental(ctx, tier);
    },
    moveInWithParents(ctx) {
      const { state } = ctx;
      if (state.character.age >= 45) return ctx.toast('Your parents have downsized to a one-bedroom condo.', 'warn');
      if (primaryHome(state)) return ctx.toast('You own a home.', 'warn');
      endLease(ctx, 'You moved back in with your parents.');
      state.housing.withParents = true;
    },
    buy(ctx, listingId) {
      const { state } = ctx;
      const listing = state.housing.listings.find((l) => l.id === listingId);
      if (!listing) return;
      if (state.character.age < 18) return ctx.toast('Too young to buy property.', 'warn');
      if (propertyBlock(state)) return ctx.toast(propertyBlock(state), 'warn');
      if (yearlyCount(state, 'housing.buy') >= 2) return ctx.toast('Two purchases a year is plenty.', 'warn');
      financingPrompt(ctx, listing);
    },
    sell(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) sellProperty(ctx, p);
    },
    /** arg 'propertyId:use' — primary | rental | vacant */
    setUse(ctx, arg) {
      const { state } = ctx;
      const [id, use] = String(arg).split(':');
      const p = state.housing.properties.find((x) => x.id === id);
      if (!p || !['primary', 'rental', 'vacant', 'vacation'].includes(use)) return;
      if (p.project) return ctx.toast('It\'s a construction site right now.', 'warn');
      if (isLand(p.type) && use !== 'vacant') return ctx.toast('Build something on it first.', 'warn');
      if (use === 'primary' && !isResidential(p.type)) return ctx.toast('You can\'t live there.', 'warn');
      if (use === 'vacation' && !PROPERTY_TYPES[p.type].vacation) return ctx.toast('Only vacation homes.', 'warn');
      if (use !== 'rental') for (const t of (p.tenants ?? []).filter((x) => x.personId)) ctx.log(`${t.name} had to find another place to live.`, '📦', 'warn');
      if (use === 'primary') {
        if (p.regionId !== state.character.regionId) return ctx.toast('You can only live in a home in your region.', 'warn');
        const current = primaryHome(state);
        if (current) current.use = 'rental';
        endLease(ctx, null);
        p.tenants = [];
      }
      p.use = use;
      if (use !== 'rental') p.tenants = [];
      ctx.log(`Your ${p.typeName} is now ${use === 'primary' ? 'your home' : use === 'rental' ? 'a rental' : use === 'vacation' ? 'your getaway' : 'vacant'}.`, '🏡');
    },
    cashOut(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) cashOutRefinance(ctx, p);
    },
    refinance(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) refinance(ctx, p);
    },
    heloc(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) drawHeloc(ctx, p);
    },
    repayHeloc(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) repayHeloc(ctx, p);
    },
    /** arg 'propertyId:kind' */
    renovate(ctx, arg) {
      const [id, kind] = String(arg).split(':');
      const p = ctx.state.housing.properties.find((x) => x.id === id);
      if (!p) return;
      if (isLand(p.type) || p.project) return ctx.toast('Nothing to renovate yet.', 'warn');
      if (yearlyCount(ctx.state, `housing.reno.${id}`)) return ctx.toast('One project per property per year.', 'warn');
      bumpYearly(ctx.state, `housing.reno.${id}`);
      renovate(ctx, p, kind);
    },
    /** arg 'propertyId:target:gc|own|diy:cash|loan' */
    build(ctx, arg) {
      const [id, target, contractor = 'gc', finance = 'cash'] = String(arg).split(':');
      const p = ctx.state.housing.properties.find((x) => x.id === id);
      if (p) startBuild(ctx, p, target, contractor, finance);
    },
    demolish(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) demolish(ctx, p);
    },
    subdivide(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) subdivide(ctx, p);
    },
    rezone(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (p) rezone(ctx, p);
    },
    floodInsurance(ctx, propertyId) {
      const p = ctx.state.housing.properties.find((x) => x.id === propertyId);
      if (!p) return;
      p.floodInsured = !p.floodInsured;
      ctx.toast(p.floodInsured ? 'Flood insurance added' : 'Flood insurance dropped', 'info');
    },
    toggleManager(ctx) {
      ctx.state.housing.manager = !ctx.state.housing.manager;
      ctx.toast(ctx.state.housing.manager ? 'Property manager hired (10% of rents)' : 'You\'re self-managing your rentals', 'info');
    },
    /** Insurance arson: misconduct with a property. */
    arson(ctx, propertyId) {
      const { state } = ctx;
      const p = state.housing.properties.find((x) => x.id === propertyId);
      if (!p) return;
      const payout = p.insured ? Math.round(p.value * 0.85) : 0;
      const owed = (p.mortgage?.balance ?? 0) + (p.heloc?.balance ?? 0) + (p.project?.loan?.balance ?? 0);
      state.housing.properties = state.housing.properties.filter((x) => x !== p);
      state.finances.cash += payout - owed;
      ctx.log(`Your ${p.typeName} "accidentally" burned down. Insurance paid $${payout.toLocaleString()}.`, '🔥', 'warn');
      ctx.emit('legal:offense', { offenseId: 'arson', context: `insurance fire at your ${p.typeName.toLowerCase()}`, discovery: 0.35, evidence: 0.75 });
    },
  },

  resolvers: {
    disasterClaim: resolveClaim,
    postedHome(ctx, data, optionId) {
      const { state } = ctx;
      const home = state.housing.properties.find((p) => p.id === data.propertyId);
      if (!home) return;
      if (optionId === 'sell') return sellProperty(ctx, home, { forced: true });
      home.use = optionId === 'rent' ? 'rental' : 'vacant';
      if (optionId === 'rent') state.housing.manager = true;
      state.housing.postedHomeId = home.id;
      ctx.log(optionId === 'rent' ? `A property manager will let your ${home.typeName.toLowerCase()} while you're away.` : `Your ${home.typeName.toLowerCase()} will wait for you, empty.`, '🔑');
    },
    distress(ctx, data, optionId) {
      const property = ctx.state.housing.properties.find((p) => p.id === data.propertyId);
      if (!property?.mortgage) return;
      if (optionId === 'sell') {
        sellProperty(ctx, property, { forced: true });
        if (!ctx.state.housing.properties.some((p) => p.use === 'primary') && !ctx.state.housing.rental) ctx.state.housing.withParents = ctx.state.character.age < 45;
      } else if (optionId === 'modify') modifyLoan(ctx, property);
      else ctx.log('You held on and hoped for a better year.', '🤞', 'warn');
    },
    financing(ctx, data, optionId) {
      const { state } = ctx;
      const listing = data.listing;
      if (optionId === 'cancel') return;
      bumpYearly(state, 'housing.buy');
      if (optionId === 'cash') {
        if (state.finances.cash < listing.price * (1 + closingRate(state))) return;
        return completePurchase(ctx, listing, null, null);
      }
      if (optionId === 'fraud') {
        const loan = loansFor(listing.type, state)[0];
        const q = quote(state, listing.price, loan, { inflateIncome: true });
        if (!q.ok) return;
        completePurchase(ctx, listing, loan, q);
        ctx.emit('legal:offense', { offenseId: 'mortgageFraud', context: 'inflated income on a mortgage application', discovery: 0.08, evidence: 0.8 });
        return;
      }
      if (!loansFor(listing.type, state).includes(optionId)) return;
      const q = quote(state, listing.price, optionId, { noi: expectedNoi(state, listing.type, listing.regionId, listing.price) });
      if (!q.ok) return ctx.toast(q.reason, 'warn');
      completePurchase(ctx, listing, optionId, q);
    },
    repair: resolveRepair,
    lateRent: resolveLateRent,
  },
};

export { STATES };
