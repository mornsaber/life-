/**
 * Legacy: what happens to everything when you die, and continuing the story
 * as one of your children.
 *
 * settleEstate() runs once at death. Order of payment (and the conservation
 * identity the tests check):
 *
 *   gross estate = funeral + debts paid + probate + estate tax + Σ bequests
 *
 * Life insurance pays beneficiaries directly, outside probate (but it counts
 * toward estate tax unless an irrevocable life-insurance trust owns it).
 * Without a will, intestacy applies: spouse and children share, then
 * parents and siblings, then the state.
 *
 * A succession plan (Dynasty.js) passes the family businesses to the named
 * child by agreement: outside probate, at a discounted value for estate tax,
 * as an in-kind bequest ahead of the will's shares.
 *
 * Estate planning (state.people.plan, see EstatePlanning.js):
 *   trust        revocable living trust — skips probate (≈3% of probate assets)
 *   ilit         irrevocable life-insurance trust — policy proceeds leave the taxable estate
 *   minorsTrust  heirs under 25 get a third now, a third at 25, the rest at 30
 *                (without it, a minor's share goes through a court guardianship)
 *   beneficiary  401(k)/IRA designation: a person id, 'children', or null (the estate)
 *   exemptionUsed  lifetime gift-tax exemption spent on gifts above the annual exclusion
 *   gifts        { [personId]: balance } given during your life
 */
import { nextServiceLine } from '../publicsafety/ServiceLife.js';
import { inheritTitles } from '../world/BoughtTitles.js';
import { houseTitle } from '../world/Houses.js';
import { newCommunity } from '../community/Religions.js';
import { createInitialState, currentYear, addLog, START_YEAR, businessEquity, stocksValue } from '../../core/State.js';
import { ageOf, livingChildren, spouseOf, living, fullName, clampRel } from './People.js';
import { rememberedRecord } from './Remembered.js';
import { fameAfterRecord } from '../life/FameAfter.js';
import { inheritedRivals } from '../life/WorldLegacies.js';
import { SUCCESSION_DISCOUNT, successorOf, readiness, READY, heirFamily, heirStats, allBusinesses } from './Dynasty.js';
import { BUSINESS_TYPES } from '../business/BusinessTypes.js';
import { heirCitizenships } from '../world/Immigration.js';
import { inheritanceTax, INHERITANCE } from '../world/CountryLaw.js';
import { COUNTRIES } from '../world/Countries.js';
import { REGIONS } from '../life/Regions.js';
import { CREDENTIALS } from '../credentials/CredentialRegistry.js';
import { CROWNS, royalPrefix } from '../world/Crown.js';
import { peerTitle, RANKS, courtesy, NOBILITY, rankLabel } from '../world/Peerage.js';
import { houseStyle } from '../world/Houses.js';
import { styledName } from '../world/Honours.js';
import { degreeLabel } from '../education/Catalog.js';
import { highestDegree } from '../../core/State.js';
import { inheritHeirlooms } from './FamilyLegacy.js';
import { lawfulHeirShares, propertyBequests, passProperties } from './Succession.js';
import { passesBySurvivorship, shareOf } from '../realestate/Title.js';
import { historicDeathDuty, adjustShares, titleHeir } from './InheritanceLaw.js';

export const FUNERAL_COST = 9000;
export const PROBATE_RATE = 0.03;
export const GUARDIANSHIP_RATE = 0.05;
/** Income tax heirs pay on inherited pre-tax accounts: spread over 10 years when named, 5 when they pass through the estate. */
export const HEIR_TAX = { named: 0.22, estate: 0.3 };
export const FEDERAL_ESTATE_EXEMPTION = 13990000;
export const FEDERAL_ESTATE_RATE = 0.4;
/** State estate taxes (simplified flat rate above the exemption) for states that have one. */
export const STATE_ESTATE_TAX = {
  NY: { exemption: 7160000, rate: 0.12, name: 'New York' },
  IL: { exemption: 4000000, rate: 0.12, name: 'Illinois' },
  WA: { exemption: 3000000, rate: 0.15, name: 'Washington' },
  DC: { exemption: 4870000, rate: 0.12, name: 'D.C.' },
  MA: { exemption: 2000000, rate: 0.12, name: 'Massachusetts' },
  MN: { exemption: 3000000, rate: 0.13, name: 'Minnesota' },
  OR: { exemption: 1000000, rate: 0.12, name: 'Oregon' },
  HI: { exemption: 5490000, rate: 0.15, name: 'Hawaii' },
};

export const WILL_PLANS = {
  spouse: { label: 'Everything to my spouse', icon: '💍' },
  split: { label: 'Half to my spouse, half to my children', icon: '👨‍👩‍👧' },
  children: { label: 'Equally to my children', icon: '🧒' },
  charity: { label: 'Half to charity, the rest to family', icon: '🎗️' },
};

/** Everything you own and owe, for the estate (and the Legacy card). */
export function estateBalance(state) {
  const inv = state.investing;
  const holdings = inv ? Object.values(inv.holdings).reduce((s, h) => s + h.value, 0) + inv.speculative.reduce((s, p) => s + (p.value ?? 0), 0) + stocksValue(state) : 0;
  const iras = inv ? inv.ira.roth.value + inv.ira.traditional.value : 0;
  // A home held jointly with a living spouse passes to them outside the estate; a share counts as a share.
  const inEstate = state.housing.properties.filter((p) => !passesBySurvivorship(state, p));
  const homes = inEstate.reduce((s, p) => s + p.value * shareOf(p), 0);
  const business = businessEquity(state);
  const owned = (state.vehicles?.owned ?? []).filter((v) => !v.lease);
  const vehicles = owned.reduce((s, v) => s + v.value, 0);
  const assets = Math.max(0, state.finances.cash) + holdings + iras + state.retirement.dc + homes + business + vehicles;
  const debts = Math.max(0, -state.finances.cash)
    + inEstate.reduce((s, p) => s + ((p.mortgage?.balance ?? 0) + (p.heloc?.balance ?? 0) + (p.project?.loan?.balance ?? 0)) * shareOf(p), 0)
    + state.finances.loans + (state.health?.medicalDebt ?? 0) + (state.people?.arrears ?? 0)
    + owned.reduce((s, v) => s + (v.loan?.balance ?? 0), 0) + (state.finances.tax?.debt ?? 0) + (state.civil?.judgments ?? 0);
  return { assets: Math.round(assets), debts: Math.round(debts) };
}

import { successionLaw } from '../world/SuccessionLaw.js';
const lawName = (state) => { const l = successionLaw(state); return l.family === 'common' ? null : l.name; };

/** Death duties of their day, against today's rates: none in the US before 1916, light in Britain before Harcourt's estate duty (1894), punishing after 1919 and worst from 1946 to the 1980s. */
export function deathDutyFactor(state) {
  const y = currentYear(state);
  const cc = state.character.countryId ?? 'US';
  if (cc === 'US') return y < 1916 ? 0 : y < 1932 ? 0.3 : y < 1977 ? 1.5 : y < 2001 ? 1.2 : 1;
  if (cc === 'GB') return y < 1894 ? 0.15 : y < 1919 ? 0.4 : y < 1946 ? 1.1 : y < 1986 ? 1.6 : 1;
  return y < 1900 ? 0.3 : y < 1946 ? 0.7 : y < 1980 ? 1.2 : 1;
}

export function estateTax(state, taxable) {
  // The death duty of its day where its schedule is known (people/InheritanceLaw.js).
  const h = historicDeathDuty(state, taxable, dutyShares(state));
  if (h) return h;
  const t = estateTaxNow(state, taxable);
  const k = deathDutyFactor(state);
  if (k === 1) return t;
  return { ...t, federal: Math.round(t.federal * k), state: Math.round(t.state * k), total: Math.round(t.total * k) };
}

function dutyShares(state) {
  const shares = heirShares(state);
  const sp = spouseOf(state)?.id;
  const of = (f) => shares.filter(f).reduce((a, s) => a + s.share, 0);
  return { spouseShare: of((s) => s.to === sp), charityShare: of((s) => s.to === 'charity'), heirs: Math.max(1, shares.filter((s) => s.to !== sp && s.to !== 'charity').length) };
}

function estateTaxNow(state, taxable) {
  // Outside the US: the country's inheritance tax on what passes to anyone but a spouse.
  const cc = state.character.countryId;
  if (cc) {
    const shares = heirShares(state);
    const nonSpouse = shares.filter((x) => x.to !== spouseOf(state)?.id).reduce((s, x) => s + x.share, 0);
    const heirs = Math.max(1, shares.filter((x) => x.to !== spouseOf(state)?.id && x.to !== 'charity').length);
    const t = inheritanceTax(cc, Math.max(0, taxable) * nonSpouse, heirs);
    return { federal: t, state: 0, total: t, name: INHERITANCE[cc]?.name ?? null };
  }
  // Gifts above the annual exclusion use up part of the lifetime exemption.
  const exemption = Math.max(0, FEDERAL_ESTATE_EXEMPTION - (state.people?.plan?.exemptionUsed ?? 0));
  const federal = Math.max(0, taxable - exemption) * FEDERAL_ESTATE_RATE;
  const st = STATE_ESTATE_TAX[stateOfResidence(state)];
  const stateTax = st ? Math.max(0, taxable - st.exemption) * st.rate : 0;
  return { federal: Math.round(federal), state: Math.round(stateTax), total: Math.round(federal + stateTax) };
}

let stateOfResidence = () => null;
/** Region → state lookup is injected by the people module (keeps this file free of module imports). */
export function setStateLookup(fn) {
  stateOfResidence = fn;
}

/** Who gets what share of the net estate. Returns [{ to, label, share }] summing to 1. */
export function heirShares(state) {
  const spouse = spouseOf(state);
  const kids = livingChildren(state);
  const plan = state.people?.will?.plan;
  const shares = [];
  const toKids = (fraction) => kids.forEach((k) => shares.push({ to: k.id, label: fullName(k), share: fraction / kids.length }));
  const family = (fraction) => {
    if (spouse && kids.length) {
      shares.push({ to: spouse.id, label: fullName(spouse), share: fraction / 2 });
      toKids(fraction / 2);
    } else if (spouse) shares.push({ to: spouse.id, label: fullName(spouse), share: fraction });
    else if (kids.length) toKids(fraction);
    else {
      const relatives = living(state).filter((p) => ['mother', 'father', 'sibling'].includes(p.relation));
      if (relatives.length) relatives.forEach((r) => shares.push({ to: r.id, label: fullName(r), share: fraction / relatives.length }));
      else shares.push({ to: 'state', label: 'The state (no heirs)', share: fraction });
    }
  };
  if (plan === 'spouse' && spouse) shares.push({ to: spouse.id, label: fullName(spouse), share: 1 });
  else if (plan === 'split' && spouse && kids.length) {
    shares.push({ to: spouse.id, label: fullName(spouse), share: 0.5 });
    toKids(0.5);
  } else if (plan === 'children' && kids.length) toKids(1);
  else if (plan === 'charity') {
    shares.push({ to: 'charity', label: 'Charity', share: 0.5 });
    family(0.5);
  } else family(1);
  return adjustShares(state, lawfulHeirShares(state, applyWishes(state, shares)));
}

/**
 * Your wishes on top of the plan (people/LateLife.js): a child cut out of the will gets nothing
 * (where the law allows it: forced heirship still protects them), and a favoured child (often the
 * one who cared for you) gets half as much again. The others' shares make up the difference.
 */
export function applyWishes(state, shares) {
  const w = state.people?.will;
  const cut = new Set(w?.cutOut ?? []);
  if (!cut.size && !w?.favour) return shares;
  const weighted = shares.map((s) => ({ ...s, share: cut.has(s.to) ? 0 : s.to === w.favour ? s.share * 1.5 : s.share }));
  const total = weighted.reduce((a, s) => a + s.share, 0);
  const orig = shares.reduce((a, s) => a + s.share, 0);
  return total > 0 ? weighted.filter((s) => s.share > 0).map((s) => ({ ...s, share: (s.share * orig) / total })) : shares;
}
/** An uneven will is contested at probate: lawyers' fees out of the estate. */
export const willContested = (state) => Boolean(state.people?.will && ((state.people.will.cutOut ?? []).some((id) => byIdAlive(state, id)) || state.people.will.favour));
const byIdAlive = (state, id) => (state.people?.list ?? []).some((p) => p.id === id && p.alive);

/** Retirement accounts and who they pass to by beneficiary designation (outside the will and probate). */
export function retirementAccounts(state) {
  const inv = state.investing;
  return { k401: state.retirement.dc, traditional: inv?.ira.traditional.value ?? 0, roth: inv?.ira.roth.value ?? 0 };
}

/**
 * Resolve the designation into payees. A 401(k) still naming an ex-spouse
 * pays the ex (federal ERISA law beats state revocation-on-divorce); an IRA
 * naming an ex reverts to the estate.
 */
export function designatedPayees(state) {
  const plan = state.people?.plan;
  const acct = retirementAccounts(state);
  const who = plan?.beneficiary;
  if (!who) return [];
  if (who === 'children') {
    const kids = livingChildren(state);
    const total = acct.k401 + acct.traditional + acct.roth;
    return kids.map((k) => ({ to: k.id, label: fullName(k), amount: total / kids.length, pretax: (acct.k401 + acct.traditional) / kids.length }));
  }
  const person = (state.people?.list ?? []).find((p) => p.id === who && p.alive);
  if (!person) return [];
  if (person.relation === 'ex') return acct.k401 ? [{ to: person.id, label: `${fullName(person)} (ex-spouse, still named on your 401(k))`, amount: acct.k401, pretax: acct.k401 }] : [];
  return [{ to: person.id, label: fullName(person), amount: acct.k401 + acct.traditional + acct.roth, pretax: acct.k401 + acct.traditional }];
}

/** The family businesses passing under a succession plan: { successor, equity } or null. */
export function plannedSuccession(state) {
  const equity = businessEquity(state);
  const successor = equity > 0 ? successorOf(state) : null;
  return successor ? { successor, equity } : null;
}

/** Assets that would go through probate (everything not in a trust, passing by designation or under a succession plan). */
export function probateAssets(state) {
  const { assets } = estateBalance(state);
  const designated = designatedPayees(state).reduce((s, p) => s + p.amount, 0);
  if (state.people?.plan?.trust) return 0;
  return Math.max(0, assets - designated - (plannedSuccession(state)?.equity ?? 0));
}

/** Settle the estate at death. Stores the result on state.legacy and returns it. */
export function settleEstate(state) {
  const { assets, debts } = estateBalance(state);
  const plan = state.people?.plan ?? {};
  // A burial club or friendly society paid for the funeral (life/ClassOfTheDay.js).
  const funeral = state.classDay?.society ? 0 : Math.min(assets, FUNERAL_COST);
  const debtsPaid = Math.min(assets - funeral, debts);
  // A contested will costs the estate a few per cent more in lawyers.
  const probate = Math.min(assets - funeral - debtsPaid, Math.round(probateAssets(state) * (PROBATE_RATE + (willContested(state) ? 0.04 : 0))));
  const taxable = assets - funeral - debtsPaid - probate;
  const insurance = lifeInsurancePayouts(state);
  // Policies you own count toward estate tax (not probate) unless an ILIT owns them.
  const insured = plan.ilit ? 0 : insurance.reduce((s, x) => s + x.amount, 0);
  // A business passing under a succession plan is valued at a discount (lack of marketability and control).
  const succession = plannedSuccession(state);
  const discount = succession ? Math.round(succession.equity * SUCCESSION_DISCOUNT) : 0;
  const tax = Math.min(taxable, Math.max(0, estateTax(state, Math.max(0, taxable - discount) + insured).total - estateTax(state, insured).total));
  const net = taxable - tax;
  // Retirement accounts go to their named beneficiaries first; the will divides the rest.
  const acct = retirementAccounts(state);
  const pretaxTotal = acct.k401 + acct.traditional;
  const designated = designatedPayees(state);
  let left = net;
  const bequests = [];
  for (const d of designated) {
    const amount = Math.floor(Math.min(left, d.amount));
    left -= amount;
    bequests.push({ to: d.to, label: d.label, amount, heirTax: Math.round(Math.min(amount, d.pretax) * HEIR_TAX.named), designated: true });
  }
  // Houses left to someone go to them in kind, ahead of the will's shares.
  for (const b of propertyBequests(state)) {
    const amount = Math.floor(Math.min(left, b.amount));
    left -= amount;
    const person = (state.people?.list ?? []).find((p) => p.id === b.to);
    bequests.push({ to: b.to, label: `${person ? fullName(person) : 'Heir'} (the ${b.property.typeName.toLowerCase()})`, amount, heirTax: 0, inKind: true, propertyId: b.property.id });
  }
  // The family businesses go to the successor in kind, ahead of the will's shares.
  if (succession) {
    const amount = Math.floor(Math.min(left, succession.equity));
    left -= amount;
    bequests.push({ to: succession.successor.id, label: `${fullName(succession.successor)} (the family business)`, amount, heirTax: 0, inKind: true });
  }
  // Pre-tax money left in the estate is withdrawn faster (5 years) and taxed harder.
  const designatedPretax = designated.reduce((s, d) => s + d.pretax, 0);
  const estatePretaxShare = left > 0 ? Math.min(1, Math.max(0, pretaxTotal - designatedPretax) / left) : 0;
  const shares = heirShares(state);
  const residual = shares.map((s) => ({ to: s.to, label: s.label, amount: Math.floor(left * s.share) }));
  const rounding = left - residual.reduce((s, b) => s + b.amount, 0);
  if (residual.length) residual[0].amount += rounding;
  for (const r of residual) r.heirTax = ['charity', 'state'].includes(r.to) ? 0 : Math.round(r.amount * estatePretaxShare * HEIR_TAX.estate);
  bequests.push(...residual);
  const legacy = {
    law: lawName(state),
    assets, debts, funeral, debtsPaid, probate, unpaidDebts: debts - debtsPaid, tax, net, bequests, insurance, will: Boolean(state.people?.will), trust: Boolean(plan.trust), settledYear: currentYear(state),
    succession: succession ? { to: succession.successor.id, name: succession.successor.firstName, equity: succession.equity, discount } : null,
  };
  state.legacy = legacy;
  return legacy;
}

/** Life insurance on your own life pays your beneficiaries (children, else spouse) directly. */
function lifeInsurancePayouts(state) {
  const policy = state.people?.lifeInsurance?.self;
  if (!policy || state.character.age > policy.endsAge) return [];
  const kids = livingChildren(state);
  const spouse = spouseOf(state);
  const to = spouse ? [spouse] : kids;
  if (!to.length) return [{ to: 'estate', label: 'Your estate', amount: 0 }];
  return to.map((p) => ({ to: p.id, label: fullName(p), amount: Math.round(policy.benefit / to.length) }));
}

/** Total a given person receives from the estate and life insurance. */
export function inheritanceFor(legacy, personId) {
  const b = legacy?.bequests.filter((x) => x.to === personId).reduce((s, x) => s + x.amount - (x.heirTax ?? 0), 0) ?? 0;
  const i = legacy?.insurance.filter((x) => x.to === personId).reduce((s, x) => s + x.amount, 0) ?? 0;
  return b + i;
}

/* ------------------------------------------------------------------ */
/* Continue as your child                                              */
/* ------------------------------------------------------------------ */

/**
 * What the family remembers of a life: the high point of a career, service, honours, schooling,
 * the partner and the children (and which one carried the line on).
 */
export function ancestorRecord(old, heirId) {
  const jobs = [...(old.career?.history ?? []), ...(old.career?.job ? [{ ...old.career.job, employerName: old.career.job.employer?.name }] : [])];
  const top = jobs.reduce((best, j) => (!best || (j.peakGrade ?? 0) > (best.peakGrade ?? 0) ? j : best), null);
  const mil = old.military?.history?.at(-1) ?? null;
  const degree = highestDegree(old);
  const spouse = (old.people?.list ?? []).filter((p) => ['spouse', 'ex'].includes(p.relation) && p.married !== false).map((p) => `${p.firstName} ${p.lastName ?? ''}`.trim())[0] ?? null;
  const kids = (old.people?.list ?? []).filter((p) => p.relation === 'child');
  const styled = styledName(old);
  return {
    styled: styled && styled !== `${old.character.firstName} ${old.character.lastName}` ? styled : null,
    gender: old.character.gender,
    career: top ? `${top.title}${top.employerName ? `, ${top.employerName}` : ''}` : null,
    military: mil ? `${mil.rankTitle}${mil.yearsOfService ? ` (${mil.yearsOfService} yrs)` : ''}` : null,
    rank: mil?.rankCode ? { code: mil.rankCode, nation: mil.nation ?? null, branch: mil.branch } : null,
    honours: [...(old.honors ?? [])].sort((a, b) => (b.prestige ?? 0) - (a.prestige ?? 0)).slice(0, 3).map((h) => h.name),
    education: degree ? degreeLabel(degree) : null,
    spouse,
    children: kids.map((k) => ({ name: k.firstName, heir: k.id === heirId, alive: k.alive !== false, ...(k.adopted ? { adopted: true } : {}) })),
    // For the family tree (people/FamilyTree.js): every marriage, and whether they bore arms.
    spouses: (old.people?.list ?? []).filter((p) => p.relation === 'spouse' || (p.relation === 'ex' && p.since != null)).map((p) => ({ name: `${p.firstName} ${p.lastName ?? ''}`.trim(), ended: p.relation === 'ex' ? 'divorced' : p.alive === false ? 'widowed' : null })),
    arms: Boolean(old.arms?.granted || old.royal || old.noble || old.character.peerage) || undefined,
    country: old.character.countryId ?? 'US',
    ...rememberedRecord(old),
  };
}

/**
 * Build the next generation's state: the chosen child becomes the player,
 * inherits their share (and their 529), and keeps the family — the
 * surviving parent, siblings, and the lineage of everyone before.
 */
export function buildHeirState(rng, old, childId) {
  const child = old.people.list.find((p) => p.id === childId && p.relation === 'child' && p.alive);
  if (!child) return null;
  const legacy = old.legacy ?? settleEstate(old);
  const childAge = ageOf(old, child);
  const year = currentYear(old);
  const s = createInitialState(rng, { firstName: child.firstName, lastName: child.lastName, gender: child.gender, countryId: old.character.countryId });
  s.character.age = childAge;
  // The family plays on at the same difficulty.
  s.difficulty = old.difficulty ? { ...old.difficulty } : s.difficulty;
  s.character.birthYear = year - childAge;
  // The world's history goes on (world/History.js).
  if (old.era) s.era = structuredClone(old.era);
  // What the family keeps (people/FamilyLegacy.js): the heirlooms, and the chance to keep the seat.
  const seatHome = old.dynasty?.seat ? old.housing.properties.find((p) => p.id === old.dynasty.seat.propertyId) : null;
  s.dynasty = { heirlooms: inheritHeirlooms(old), seat: null, matchAsked: null, serviceLine: nextServiceLine(old),
    seatOffer: seatHome ? { property: structuredClone(seatHome), value: Math.round(seatHome.value), name: old.dynasty.seat.name, since: old.dynasty.seat.since } : null };
  s.character.regionId = old.character.regionId;
  s.character.residencySince = 0;
  // Passports by descent and by birth; a child who isn't a citizen where the family lives holds residence as a dependent.
  const { citizenships, born } = heirCitizenships(old, child);
  const here = old.character.countryId ?? 'US';
  if (old.migration || citizenships.length > 1 || !citizenships.includes(here)) {
    s.character.citizenships = citizenships;
    s.migration = { birthCountry: born, residences: {}, languages: {}, history: [] };
    if (!citizenships.includes(here)) s.migration.residences[here] = { status: 'permanent', visa: 'family', arrived: 0, permanentSince: 0 };
    // Raised here, you speak the language.
    const lang = COUNTRIES[here]?.languages?.[0];
    if (lang) s.migration.languages[lang] = 100;
  }
  s.log = [{ age: childAge, year, entries: [] }];
  const inheritance = inheritanceFor(legacy, child.id);
  const fund529 = Math.round(old.people.fund529?.[child.id] ?? 0);
  // Young heirs: a trust pays out in stages; without one, a minor's share sits with a court-appointed guardian until 18.
  const payouts = [];
  let now = inheritance;
  if (old.people.plan?.minorsTrust && childAge < 30 && inheritance > 0) {
    const stages = [[childAge < 25 ? childAge : null, 1], [childAge < 25 ? 25 : null, 1], [30, 1]].filter(([age]) => age != null);
    const each = Math.floor(inheritance / stages.length);
    now = inheritance - each * (stages.length - 1);
    for (const [age] of stages.slice(1)) payouts.push({ age, amount: each, label: 'Family trust distribution' });
  } else if (childAge < 18 && inheritance > 0) {
    const fee = Math.round(inheritance * GUARDIANSHIP_RATE);
    payouts.push({ age: 18, amount: inheritance - fee, label: 'Guardianship account released' });
    now = 0;
  }
  // What your parent gave you while alive was yours all along.
  const gifted = Math.round(old.people.plan?.gifts?.[child.id] ?? 0);
  s.finances.cash = now + gifted;
  if (payouts.length) s.finances.trustPayouts = payouts;
  if (childAge >= 18) s.education.degrees.push({ type: 'highschool', programId: 'highschool', major: null, year: Math.min(18, childAge) });
  if (child.degree && childAge >= 22) s.education.degrees.push({ type: 'bachelor', programId: 'bachelor', major: child.degree, schoolId: 'state', gpa: 3.1, year: 22 });
  if (fund529) s.education.fund529 = fund529;
  // A parent's transferred GI Bill.
  if (child.giBill) s.education.giBillTransferred = child.giBill;

  // Family: the parent who died, the other parent, and siblings — ages re-based on the heir.
  const rebase = ({ custody, since, dcAtMarriage, otherParentId, ...p }, relation, extra = {}) => ({ ...p, relation, ageOffset: p.ageOffset - child.ageOffset, ...extra });
  const deceasedParent = {
    id: rng.id('per_'), firstName: old.character.firstName, lastName: old.character.lastName, gender: old.character.gender,
    relation: old.character.gender === 'female' ? 'mother' : 'father', ageOffset: old.character.age - childAge,
    // A parent who passed the story on lives on (to the year on their gravestone); otherwise they died.
    relationship: child.relationship, ...(old.character.offstage ? { alive: true, fatedAge: old.character.offstage.diedAge, retired: true } : { alive: false, diedAge: old.character.age }), income: 0, nationality: (old.character.citizenships ?? [old.migration?.birthCountry ?? old.character.countryId ?? 'US'])[0],
  };
  const list = [deceasedParent];
  const spouse = spouseOf(old);
  const otherParent = spouse && (child.otherParentId ? child.otherParentId === spouse.id : true) ? spouse : old.people.list.find((p) => p.id === child.otherParentId);
  if (otherParent) list.push(rebase(otherParent, otherParent.gender === 'female' ? 'mother' : 'father', { relationship: clampRel((child.relationship + otherParent.relationship) / 2) }));
  // A brother or sister by another of the parent's marriages is a half-sibling (people/FamilyTree.js).
  const halfOf = (sib) => (child.otherParentId && sib.otherParentId && sib.otherParentId !== child.otherParentId ? { half: true } : {});
  for (const sib of old.people.list.filter((p) => p.relation === 'child' && p.id !== child.id)) list.push(rebase(sib, 'sibling', { relationship: clampRel(55 + rng.int(-15, 20)), ...halfOf(sib) }));
  s.people = {
    list,
    wealth: legacy.net + inheritance > 1000000 ? 'upper' : legacy.net > 150000 ? 'middle' : 'low',
    orientation: null,
    fund529: {},
    arrears: 0,
    will: null,
    lifeInsurance: {},
    generated: true,
  };
  for (const p of heirFamily(rng, child, old)) list.push(p);
  // The guardian your will named, and the child's godparent (people/Guardianship.js), if the heir is young.
  if (childAge < 18 && (old.guardianship?.named || child.godparent)) s.guardianship = { seen: {}, godparents: [], godchildren: [], named: null, inherited: { named: old.guardianship?.named ?? null, godparent: child.godparent ?? null }, orphaned: null, caring: null, raised: [], split: false };
  heirStats(s, child);
  passBusinesses(old, s, child, childAge, legacy, new Set(list.map((p) => p.id)));
  passCrownAndTitles(old, s, child, childAge);
  passFarm(old, s, childAge);
  passProperties(old, s, child, legacy);

  // Children are raised in the family's faith.
  const faith = old.community?.faith;
  if (faith) s.community = newCommunity(faith.traditionId, faith.congregation, childAge);

  // Minors live with the surviving parent (or a guardian); young adults may still be at home.
  s.housing.withParents = childAge < 18 || (childAge < 26 && Boolean(otherParent?.alive));
  s.lineage = {
    generation: (old.lineage?.generation ?? 1) + 1,
    founderYear: old.lineage?.founderYear ?? old.character.birthYear ?? START_YEAR,
    ancestors: [...(old.lineage?.ancestors ?? []), {
      name: `${old.character.firstName} ${old.character.lastName}`, born: old.character.birthYear, died: year, age: old.character.age,
      cause: old.character.causeOfDeath, netWorth: legacy.assets - legacy.debts, generation: old.lineage?.generation ?? 1,
      businesses: allBusinesses(old).map((b) => b.name),
      ...ancestorRecord(old, child.id),
      fameAfter: fameAfterRecord(old),
    }],
  };
  // A feud bitter enough passes to the next generation on both sides.
  const feuds = inheritedRivals(old);
  if (feuds.length) s.rivals = [...(s.rivals ?? []), ...feuds];
  // The city's underworld goes on; a mobster's child is known to the family.
  if (old.underworld) {
    const me = old.underworld.me;
    s.underworld = { outfits: structuredClone(old.underworld.outfits), me: null, family: me && !me.witsec && !me.left && me.rank >= 1 ? { outfitId: me.outfitId, rank: me.rank } : null };
  }
  addLog(s, `You are ${child.firstName} ${child.lastName}, ${childAge} years old. Your ${old.character.gender === 'female' ? 'mother' : 'father'}, ${old.character.firstName}, has died.`, '🕯️', 'milestone');
  if (inheritance) addLog(s, `You inherited $${inheritance.toLocaleString()}${legacy.insurance.some((x) => x.to === child.id) ? ' (including life insurance)' : ''}${payouts.length ? ` — $${now.toLocaleString()} now, the rest ${payouts.map((p) => `$${p.amount.toLocaleString()} at ${p.age}`).join(', ')}` : ''}.`, '📜', 'good');
  if (gifted) addLog(s, `Over the years your ${old.character.gender === 'female' ? 'mother' : 'father'} gave you $${gifted.toLocaleString()}.`, '🎁', 'good');
  if (fund529) addLog(s, `Your 529 college fund holds $${fund529.toLocaleString()}.`, '🎓', 'good');
  const kids = s.people.list.filter((p) => p.relation === 'child');
  if (kids.length) addLog(s, `You have ${kids.length === 1 ? 'a child' : `${kids.length} children`} of your own: ${kids.map((k) => k.firstName).join(', ')}.`, '👨‍👩‍👧', 'good');
  return s;
}

/**
 * Continuing as a grandchild (aged 16 or over): their parent, your child, still living. The
 * grandchild is built as an heir would be (people/Legacy.buildHeirState), then the family is set
 * right: you and your spouse are their grandparents, their parent is alive, your other children are
 * their aunts and uncles, and their own brothers and sisters are siblings. They inherit what your
 * will left them (nothing, unless you left it); the rest went to your children.
 */
export function buildGrandHeirState(rng, old, parentId, index) {
  const parent = old.people.list.find((p) => p.id === parentId && p.relation === 'child' && p.alive);
  const kid = parent?.kids?.[index];
  if (!kid) return null;
  const kidAge = old.character.age - kid.bornAge;
  if (kidAge < 16) return null;
  const temp = { id: `gk_${parentId}_${index}`, firstName: kid.firstName, lastName: parent.lastName, gender: kid.gender, relation: 'child', ageOffset: kidAge - old.character.age,
    relationship: kid.bond ?? 60, alive: true, income: 0, traits: parent.traits ? { ...parent.traits } : undefined, kids: kid.kids ?? [] };
  const shadow = { ...old, people: { ...old.people, list: [...old.people.list, temp] } };
  const s = buildHeirState(rng, shadow, temp.id);
  if (!s) return null;
  const grand = old.character.gender === 'female' ? 'grandmother' : 'grandfather';
  const list = s.people.list;
  for (const p of list) {
    if (p.relation === 'mother' || p.relation === 'father') p.relation = 'grandparent';
    else if (p.relation === 'sibling') p.relation = p.gender === 'female' ? 'aunt' : 'uncle';
  }
  // Your child, their parent: alive, close as they are to you.
  const ageNow = old.character.age + parent.ageOffset;
  const { kids: _k, custody: _c, since: _s, otherParentId: _o, ...rest } = parent;
  const parentEntry = list.find((p) => p.firstName === parent.firstName && p.ageOffset === ageNow - kidAge && (p.relation === 'aunt' || p.relation === 'uncle'));
  if (parentEntry) delete parentEntry.kids;
  if (parentEntry) Object.assign(parentEntry, { relation: parent.gender === 'female' ? 'mother' : 'father', relationship: Math.max(60, parent.relationship ?? 60) });
  else list.push({ ...rest, relation: parent.gender === 'female' ? 'mother' : 'father', ageOffset: ageNow - kidAge, relationship: Math.max(60, parent.relationship ?? 60) });
  // Their brothers and sisters.
  (parent.kids ?? []).forEach((sib, i) => {
    if (i === index) return;
    list.push({ id: rng.id('per_'), firstName: sib.firstName, lastName: parent.lastName, gender: sib.gender, relation: 'sibling', ageOffset: (old.character.age - sib.bornAge) - kidAge, relationship: 60 + rng.int(-10, 15), alive: true, income: 0 });
  });
  s.housing.withParents = kidAge < 22;
  s.lineage.skipped = true;
  const entries = s.log[0]?.entries ?? [];
  const first = entries.find((e) => /has died\.$/.test(e.text ?? ''));
  if (first) first.text = `You are ${kid.firstName} ${parent.lastName}, ${kidAge} years old. Your ${grand}, ${old.character.firstName}, has died.`;
  return s;
}

/**
 * The family businesses pass to the heir: every company, the holding company
 * and its treasury. Under a succession plan they go to the named child (who
 * may not be the one you continue as); otherwise to the heir, counted against
 * their share. A business handed over during your life is theirs already.
 */
function passBusinesses(old, s, child, childAge, legacy, ids) {
  const owned = allBusinesses(old);
  const successorId = legacy.succession?.to ?? null;
  const parent = old.character.gender === 'female' ? 'mother' : 'father';
  const ready = readiness(child) >= READY && childAge >= 21;
  const generation = (b) => (b.heritage?.generation ?? 1) + 1;
  const pass = (b, gift = false) => {
    const nb = structuredClone(b);
    // The family firm: one more generation, and the name of the family that founded it.
    nb.familyGens = (b.familyGens ?? 1) + 1;
    nb.founderFamily ??= old.character.lastName;
    if (gift) {
      Object.assign(nb, { role: 'absentee', autopilot: true, family: [], foundedAge: childAge - (b.years ?? 0) });
      return nb;
    }
    nb.role = 'absentee';
    nb.autopilot = true;
    nb.inherited = true;
    nb.licenseGraceUntil = null;
    nb.licensedManager = false;
    if (!nb.plan || nb.plan.strategy === 'off') nb.plan = { strategy: 'steady', sinceAge: childAge };
    nb.family = (b.family ?? []).filter((id) => ids.has(id) && id !== child.id);
    // Inherited property takes a stepped-up basis: its value at death.
    nb.basis = Math.round(Math.max(0, b.valuation ?? 0) * b.ownerPct);
    nb.foundedAge = childAge - (b.years ?? 0);
    nb.ownedFromAge = childAge;
    nb.heritage = { since: b.heritage?.since ?? (old.character.birthYear ?? START_YEAR) + (b.foundedAge ?? 0), founder: b.heritage?.founder ?? `${old.character.firstName} ${old.character.lastName}`, generation: generation(b) };
    // Staff and customers take a planned, trained successor in stride; an unprepared one rattles them.
    const smooth = ready || successorId === child.id;
    nb.staff.morale = Math.round(Math.max(0, Math.min(100, nb.staff.morale + (smooth ? 3 : -6))));
    nb.reputation = Math.round(Math.max(0, Math.min(100, nb.reputation + (smooth ? 2 : -3))));
    if (childAge < 18) nb.heldInTrustUntil = 18;
    return nb;
  };
  const gifted = child.business ? [child.business] : [];
  const inherits = owned.length && (!successorId || successorId === child.id);
  if (!inherits && !gifted.length) {
    if (owned.length && successorId) {
      const sib = old.people.list.find((p) => p.id === successorId);
      addLog(s, `Under your ${parent}'s succession plan, ${sib?.firstName ?? 'a sibling'} took over the family business${owned.length > 1 ? 'es' : ''}.`, '📋');
    }
    return;
  }
  const passed = [...(inherits ? owned.map(pass) : []), ...gifted.map((b) => pass(b, true))];
  s.business = {
    current: passed[0],
    holdings: passed.slice(1),
    conglomerate: inherits && old.business.conglomerate ? { ...structuredClone(old.business.conglomerate), foundedAge: childAge } : null,
    history: [],
    listings: [],
    rivalGroups: structuredClone(old.business.rivalGroups ?? null) ?? undefined,
  };
  // A unionized business keeps its union: the local comes with it.
  for (const b of passed) {
    const u = b.union && old.unions?.byId?.[b.union.unionId];
    if (u) {
      s.unions ??= { seed: old.unions.seed ?? 7, byId: {}, seeded: {}, mine: null };
      s.unions.byId[u.id ?? b.union.unionId] = structuredClone(u);
      if (b.staff) b.staff.unionized = true;
    } else if (b.union) {
      delete b.union;
      if (b.staff) b.staff.unionized = false;
    }
  }
  // The same world: the economy's cycle and local property markets continue.
  if (old.economy) s.economy = structuredClone(old.economy);
  if (old.housing?.market) s.housing.market = structuredClone(old.housing.market);
  if (old.housing?.rates) s.housing.rates = structuredClone(old.housing.rates);
  // The same town, the same market: the businesses' organizations, their rivals and the
  // local economy carry over (owned under the heir's name now).
  if (old.orgs && old.character.regionId === s.character.regionId) {
    s.orgs = structuredClone(old.orgs);
    const heirName = `${child.firstName} ${child.lastName}`;
    for (const o of Object.values(s.orgs.byId ?? {})) if (o.owner?.kind === 'player') o.owner = { ...o.owner, name: heirName };
  }
  if (inherits) {
    // In kind: under a succession plan it was this child's bequest; otherwise it counts against their share.
    const inKind = legacy.bequests.filter((b) => b.to === child.id && b.inKind).reduce((t, b) => t + b.amount, 0);
    const equity = businessEquity(old);
    s.finances.cash = Math.max(0, s.finances.cash - (successorId ? inKind : equity));
    const names = owned.map((b) => b.name);
    const gen = generation(owned[0]);
    addLog(s, `You inherited the family business${names.length > 1 ? `es — ${names.join(', ')}` : `, ${names[0]}`}${old.business.conglomerate ? `, held by ${old.business.conglomerate.name}` : ''}${equity ? ` (worth about $${equity.toLocaleString()} to you)` : ''}. ${gen >= 3 ? `The ${ordinalWord(gen)} generation of your family to run it. ` : ''}${childAge < 18 ? 'It\'s held in trust and run by management until you\'re 18.' : 'Management runs it on a steady growth plan for now.'}`, '🏪', 'milestone');
    if (successorId === child.id) addLog(s, `Your ${parent}'s succession plan passed it to you outside probate${legacy.succession.discount ? `, valued $${legacy.succession.discount.toLocaleString()} lower for estate tax` : ''}.`, '📋', 'good');
  }
  if (gifted.length) addLog(s, `You still own ${gifted.map((b) => b.name).join(', ')}, which your ${parent} handed to you years ago.`, '🏪', 'good');
  // A child who grew up in the business starts with real experience in it.
  const main = passed[0];
  const type = BUSINESS_TYPES[main.typeId];
  const years = child.familyBizYears ?? 0;
  if (ready && type?.professions?.[0]) {
    // Years in the trade earned them its licenses, and they can run it themselves (cheaper than a hired manager).
    // A state license is issued by the state the business is in.
    const st = REGIONS[s.character.regionId]?.state;
    for (const c of type.credentials ?? []) if (!['barLicense', 'medicalLicense', 'dentalLicense', 'cpa'].includes(c)) s.credentials.held[c] = { earnedAge: Math.max(18, childAge - Math.max(1, years)), renewedAge: childAge, status: 'active', ...(CREDENTIALS[c]?.jurisdiction === 'state' && st ? { states: [st] } : {}) };
    if (childAge >= 21 && main.scale <= 5) {
      main.role = 'operator';
      main.autopilot = false;
    }
    s.career.history.push({ professionId: type.professions[0], title: 'Family business', levelId: 'family', employerName: main.name, sector: 'private', peakGrade: 3, startAge: Math.max(16, childAge - Math.max(1, years)), endAge: childAge, reason: 'Took over the family business' });
    addLog(s, `${years ? `${years} years working in the business` : 'Growing up in the business'} prepared you: the staff trust you to lead it.`, '🧭', 'good');
  } else if (!ready && childAge >= 18) addLog(s, 'You never learned the business. The staff are uneasy — a manager will keep it running while you find your feet.', '😬', 'warn');
}

const ordinalWord = (n) => ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] ?? `${n}th`;

/**
 * The crown and the titles: the same royal family and world; a reigning parent's heir by the
 * crown's law accedes at once; a hereditary title passes to the eldest son (or, with none, the
 * eldest child); other children keep royal or courtesy styles.
 */
/**
 * The family farm passes whole to the heir who carries on (land, herd, machinery and the
 * loan with it) — farms are handed down, not split and sold. A young heir's land is let
 * to a neighbour until they're 18.
 */
function passFarm(old, s, childAge) {
  const f = old.farm;
  if (!f?.acres) return;
  s.farm = { ...structuredClone(f), leased: 0, extras: { ...structuredClone(f.extras ?? {}), shop: false } };
  if (childAge < 18) {
    s.farm.mode = 'rent';
    if (s.farm.herd) s.farm.herd.head = 0;
  }
  addLog(s, `The family farm is yours now: ${f.acres.toLocaleString()} acres${f.loan ? `, and the loan on it` : ''}.${childAge < 18 ? ' A neighbour rents the land until you\'re old enough to farm it.' : ''}`, '🚜', 'milestone');
}

function passCrownAndTitles(old, s, child, childAge) {
  if (old.world?.crowns) {
    s.world = { ...(s.world ?? {}), crowns: structuredClone(old.world.crowns), republics: structuredClone(old.world.republics ?? {}), restored: structuredClone(old.world.restored ?? {}), monarchists: structuredClone(old.world.monarchists ?? {}), holySee: structuredClone(old.world.holySee ?? undefined), crises: structuredClone(old.world.crises ?? []) };
  }
  const kids = old.people.list.filter((p) => p.relation === 'child' && p.alive).sort((a, b) => ageOf(old, b) - ageOf(old, a));
  const eldestSon = kids.find((k) => k.gender === 'male');
  const r = old.royal;
  if (r?.crownId && CROWNS[r.crownId]) {
    const rule = CROWNS[r.crownId].rule;
    const heir = rule === 'absolute' ? kids[0] : eldestSon ?? (rule === 'agnatic' ? null : kids[0]);
    const isHeir = heir?.id === child.id;
    const order = kids.indexOf(child);
    const stepped = r.steppedBack;
    s.royal = { crownId: r.crownId, level: stepped ? 'distant' : r.reigning ? (isHeir ? 'heir' : 'child') : 'grandchild', line: r.line == null ? null : r.reigning ? (isHeir ? 1 : 2 + order) : r.line + 1 + order, working: !stepped && childAge >= 0, popularity: 60, reigning: false, patronages: [], since: 0 };
    const crown = s.world?.crowns?.[r.crownId];
    if (r.reigning && isHeir && crown) {
      crown.monarch = { name: child.firstName, gender: child.gender, age: childAge, number: 1, you: true };
      crown.since = currentYear(old);
      crown.crowned = false;
      crown.heir = { name: 'your eldest child', gender: 'male', age: Math.max(0, childAge - 28), relation: 'child' };
      Object.assign(s.royal, { reigning: true, line: 0, regnal: 1 });
      addLog(s, `${CROWNS[r.crownId].titles.monarch[child.gender === 'female' ? 1 : 0]} at your ${old.character.gender === 'female' ? 'mother' : 'father'}'s death: the accession council proclaimed you.`, '👑', 'milestone');
    }
    s.character.style = { ...(s.character.style ?? {}), prefix: royalPrefix(s) };
  }
  const p = old.character.peerage;
  if (p?.kind === 'hereditary' || (p?.kind === 'royal' && p.rank === 'duke')) {
    const heir = titleHeir(p, kids, currentYear(old));
    if (!heir && kids.length) addLog(s, `Your ${old.character.gender === 'female' ? 'mother' : 'father'} left no son: the title passed to the nearest heir male, a cousin.`, '📜', 'info');
    if (heir?.id === child.id) {
      s.character.peerage = { ...p, seat: false, created: childAge };
      s.character.style = { ...(s.character.style ?? {}), peerage: peerTitle(p.rank, p.place, child.gender, child.lastName, p.cc ?? 'GB'), ...(s.royal ? {} : { prefix: (p.cc ?? 'GB') !== 'GB' && NOBILITY[p.cc] ? rankLabel(p.rank, child.gender, p.cc) : RANKS[p.rank].style[child.gender === 'female' ? 'female' : 'male'] }) };
      addLog(s, `You succeed your ${old.character.gender === 'female' ? 'mother' : 'father'} as ${s.character.style.peerage}.`, '👑', 'milestone');
    } else if (!s.royal) {
      s.noble = { rank: p.rank, place: p.place, holderId: null, heir: false, cc: p.cc ?? old.noble?.cc ?? 'GB' };
      s.character.style = { ...(s.character.style ?? {}), prefix: courtesy(s) };
    }
  }
  // A baronetcy to the eldest son; lordships of the manor and feudal baronies with the estate.
  inheritTitles(old, s, child, eldestSon, kids, addLog);
  // A former ruling house: the claim goes to the eldest son (or eldest child), the rest are cadets.
  const h = old.house;
  if (h && !h.renounced && !s.royal) {
    const heir = eldestSon ?? kids[0];
    const head = h.rank === 'head' && heir?.id === child.id;
    s.house = { ...structuredClone(h), rank: head ? 'head' : 'cadet', holderId: null, conferred: 0, campaigns: 0 };
    s.character.style = { ...(s.character.style ?? {}), prefix: houseStyle(s) };
    if (head) addLog(s, `You succeed your ${old.character.gender === 'female' ? 'mother' : 'father'} as head of ${houseTitle(h.name)}.`, '👑', 'milestone');
  }
}
