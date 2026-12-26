/**
 * Contract and seconded officers in another country's forces: what the commission actually
 * carried, beyond the salary.
 *
 *   The rank         a real commission in that country's army, in its own words (ForeignCommissionRank.js);
 *                    you wear its uniform and insignia while you serve, and it goes in your service record
 *   Residence        the ministry sponsors a residence permit for the term: you live there (a posting),
 *                    and can move there outright without the visa queue (Move tab). Afterwards the
 *                    permit lapses unless you find other work; outside the Gulf the years count toward
 *                    residence for naturalisation. The Gulf monarchies don't naturalise contract staff
 *   In kind          a house (a villa in the Gulf, a guarded compound elsewhere), a driver, a military
 *                    ID card that opens the base and the airport's official channel, and a car
 *                    imported free of duty
 *   Tax              the Gulf has no income tax; at home a non-resident's foreign pay goes untaxed, and
 *                    an American abroad excludes foreign earned income up to the cap (Form 2555)
 *   At the end       a decoration from the state you served after a good term — one of its own orders
 *                    — and the rank kept as an honorary title
 *   Your own state   an American retiree needs the service secretary's and the State Department's
 *                    approval to work for a foreign government (37 U.S.C. 908; the Emoluments Clause),
 *                    or the retired pay is withheld; a decoration accepted without approval belongs to
 *                    the United States (5 U.S.C. 7342). A British (or Commonwealth realm) officer needs
 *                    the Sovereign's permission to wear a foreign award, usually "restricted": only on
 *                    occasions connected with that country
 *   Risks            a coup can end the contract; a recall to your own forces ends it at once
 *
 * The offers themselves come from WarRoles.js (a colonel's commission) and Kingmakers.js (a
 * contract general advising a defence ministry).
 */
import { Random } from '../../core/Random.js';
import { COUNTRIES, citizenshipsOf } from '../world/Countries.js';
import { yearNow } from '../world/Eras.js';
import { postAbroad, endPosting, postingOf } from '../world/Posting.js';
import { OFFICIAL_ROUTES } from '../world/Migration.js';
import { awardForeign } from '../world/ForeignAwards.js';
import { ORDERS } from '../world/Honours.js';
import { militaryRule } from '../world/Coups.js';
import { FEIE } from '../life/Finances.js';
import { commissionRank, foreignCommission } from './ForeignCommissionRank.js';

export { commissionRank, foreignCommission };
export const GULF = ['AE', 'SA', 'QA', 'OM', 'BH', 'KW'];
const CROWN_CONSENT = ['GB', 'CA', 'AU', 'NZ'];
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6911) ^ (state.character.age * 1453 + 0xf0c0)) >>> 0);
const name = (cc) => COUNTRIES[cc]?.name ?? cc;

/** The retirement you're on (any country's): whose rules apply to foreign service. */
const retiredRecord = (state) => [...(state.military?.history ?? [])].reverse().find((h) => h.discharge === 'retired') ?? null;
/** Your own state's rule for a retiree serving abroad: 'us908' | 'crown' | null. */
export function homeRule(state) {
  const h = retiredRecord(state);
  if (!h) return null;
  const nation = h.nation ?? 'US';
  if (nation === 'US') return 'us908';
  if (CROWN_CONSENT.includes(nation)) return 'crown';
  return null;
}

/**
 * Ask for approval (37 U.S.C. 908): the service secretary and the State Department. Usually given
 * for a friendly government. Approximation: a junta's army gets refused more often.
 */
export function seekApproval(ctx, cc) {
  const ok = rngOf(ctx.state).chance(militaryRule(ctx.state, cc) ? 0.5 : 0.9);
  ctx.log(ok
    ? `The service secretary and the State Department approved your employment by the government of ${name(cc)}. Your retired pay continues.`
    : `Your request to work for the government of ${name(cc)} was refused by the State Department.`, '📜', ok ? 'good' : 'warn');
  return ok;
}

const pensions = (state) => (state.retirement?.pensions ?? []).filter((p) => p.id === 'military');
/** Retired pay stops while you work for a foreign government without approval. */
export function withholdRetiredPay(state, on) {
  for (const p of pensions(state)) p.suspended = on;
}

/**
 * Take up a commission in `cc`'s army at `grade` (5 colonel; 6–8 the generals) for `years`.
 * `approved`: true/false when your own state's consent was sought (US retirees), undefined when not needed.
 */
export function grantCommission(ctx, { cc, grade, years, source, approved, pay = 0, paySource = null }) {
  const { state } = ctx;
  const r = commissionRank(cc, grade);
  const age = state.character.age;
  const fc = {
    cc, grade: r.grade, code: r.code, title: r.title, service: r.service, branch: r.branch,
    fromAge: age, fromYear: yearNow(state), until: age + years, source, pay, paySource,
    consent: approved === undefined ? null : approved ? 'approved' : 'none', junta: Boolean(militaryRule(state, cc)), gulf: GULF.includes(cc),
  };
  state.foreignCommission = fc;
  if (fc.consent === 'none') { withholdRetiredPay(state, true); fc.withheld = true; }
  // You live there for the term (the posting ends with the contract, not on its own).
  if (!postingOf(state)) fc.posted = Boolean(postAbroad(ctx, { place: `${r.service}, ${COUNTRIES[cc]?.capital ?? name(cc)}`, kind: 'contract', years: years + 50, country: name(cc) }));
  // A car imported free of duty, as foreign officers and diplomats do: the duty you didn't pay.
  state.finances.cash += 6000;
  ctx.log(`${COUNTRIES[cc]?.flag ?? ''} You were commissioned ${r.title} in the ${r.service}, on contract. The ministry issued your military ID card and sponsored a residence permit for the term; a ${fc.gulf ? 'villa' : 'house in a guarded compound'}, a driver and a duty-free car came with the rank.${fc.withheld ? ' Without approval from home, your retired pay is withheld while you serve.' : ''}`, '🎖️', 'milestone');
  return fc;
}

/** Your residence there, if you moved on the contract permit. */
const contractResidence = (state, cc) => { const res = state.migration?.residences?.[cc]; return res?.visa === 'contract' ? res : null; };

/**
 * The commission ends. `success`: a good term, decorated; `honorary`: the rank is kept as an
 * honorary title (not after a dismissal).
 */
export function endCommission(ctx, { success = true, honorary = true, why = null } = {}) {
  const { state } = ctx;
  const fc = foreignCommission(state);
  if (!fc) return null;
  const age = state.character.age;
  const rec = { cc: fc.cc, code: fc.code, title: fc.title, service: fc.service, fromYear: fc.fromYear, toYear: yearNow(state), fromAge: fc.fromAge, toAge: age, source: fc.source, honorary: Boolean(honorary) };
  (state.military.foreignCommissions ??= []).push(rec);
  state.foreignCommission = null;
  if (fc.withheld) withholdRetiredPay(state, false);
  if (fc.posted && postingOf(state)?.kind === 'contract') endPosting(ctx, null);
  // The permit was for the contract: find other work there within a year, or leave.
  const res = contractResidence(state, fc.cc);
  if (res && (state.character.countryId ?? 'US') === fc.cc) {
    Object.assign(res, { visa: 'work', grace: age + 1 });
    ctx.log(`Your residence permit was tied to the contract. To stay in ${name(fc.cc)} you need a job there within the year.${fc.gulf ? ' The Gulf doesn\'t naturalise its contract officers, however long they stay.' : ''}`, '🛂', 'warn');
  }
  if (why) ctx.log(why, '🎖️', 'info');
  // A decoration from the state you served, after a full term that went well.
  if (success && age - fc.fromAge >= 2 && !citizenshipsOf(state).includes(fc.cc)) decorate(ctx, fc);
  if (honorary) ctx.log(`You keep the rank of ${fc.title} as an honorary title: the ${fc.service}'s officers still call you by it.`, '🎖️', 'good');
  return rec;
}

function decorate(ctx, fc) {
  const { state } = ctx;
  // Approximation: a country with no orders of its own in the game's tables wears the generic National Order of Merit.
  const tier = fc.grade >= 6 ? 2 : 1;
  if (!awardForeign(ctx, { cc: fc.cc, why: `your service as ${fc.title} in the ${fc.service}`, tier })) return;
  const h = state.honors.find((x) => x.id === `foreign.${fc.cc}`);
  if (!h) return;
  h.military = true;
  if (ORDERS[fc.cc]?.tiers?.[0]?.id === 'NOM') h.approximate = true;
  const rule = homeRule(state);
  if (rule === 'us908' && fc.consent !== 'approved') {
    // 5 U.S.C. 7342: a decoration accepted without approval becomes the property of the United States.
    state.honors = state.honors.filter((x) => x !== h);
    ctx.log(`Without approval from home you couldn't keep it: the insignia went to the State Department, as the law requires.`, '📦', 'warn');
  } else if (rule === 'us908') h.citation = `${h.citation} Accepted with your service's approval.`;
  else if (rule === 'crown') {
    h.wear = 'restricted';
    h.citation = `${h.citation} The Sovereign's permission to wear it is restricted: only on occasions connected with ${name(fc.cc)}.`;
    ctx.log(`The Sovereign gave restricted permission to wear it: on occasions connected with ${name(fc.cc)}.`, '👑', 'info');
  }
}

/** A residence permit for the term: moving there needs no visa. */
OFFICIAL_ROUTES.fn = (state, to) => {
  const fc = foreignCommission(state);
  if (!fc || fc.cc !== to) return null;
  return { kind: 'contract', ok: true, odds: 1, fee: 0, rule: { name: 'Residence permit (contract officer)' }, label: '🪖 Residence permit (contract officer)', note: 'Sponsored by the defence ministry for your term' };
};

/** Undo the source's own contract state when a commission ends from outside (a recall, a coup). */
function endSource(state, fc) {
  if (fc.source === 'warRoles') state.military.contract = null;
  if (fc.source === 'kingmakers' && state.foreignAdvisor) {
    const a = state.foreignAdvisor;
    (state.military.advisorHistory ??= []).push({ cc: a.cc, title: a.title, years: a.years, readiness: a.readiness });
    state.foreignAdvisor = null;
  }
}

export const ForeignCommissionModule = {
  id: 'foreignCommission',
  // After WarRoles (21.5) and Kingmakers (61.3) have paid the salary; before taxes (88).
  order: 61.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    const fc = foreignCommission(state);
    if (!fc || !state.character.alive) return;
    const rng = rngOf(state);
    // Recalled to your own forces: the contract ends at once.
    if (state.military?.service) {
      endSource(state, fc);
      endCommission(ctx, { success: false, why: `You were recalled to your own country's forces and resigned your commission in the ${fc.service}.` });
      return;
    }
    // A coup: the new junta reviews the foreign officers (Kingmakers.js handles the coups its own army makes).
    const junta = Boolean(militaryRule(state, fc.cc));
    if (junta && !fc.junta) {
      fc.junta = true;
      if (fc.source !== 'kingmakers' && rng.chance(0.5)) {
        endSource(state, fc);
        endCommission(ctx, { success: false, why: `${COUNTRIES[fc.cc]?.flag ?? ''} The army seized power in ${name(fc.cc)}. The junta cancelled the foreign officers' contracts and you were flown out.` });
        return;
      }
    } else if (!junta) fc.junta = false;
    // The house and the driver: what you'd otherwise pay for. Approximation: a flat sum in today's dollars.
    state.finances.cash += fc.gulf ? 30000 : 18000;
    // Tax while you're still resident at home: an American excludes foreign earned income up to the
    // cap (Form 2555, as a bona fide resident abroad); others pay nothing at home on foreign pay as
    // non-residents (approximation: residence rules vary). Moved there outright, the country's own tax
    // applies (Finances.js) — none in the Gulf.
    const us = citizenshipsOf(state).includes('US');
    const paid = (state.finances.ledger?.income ?? []).filter((e) => fc.paySource && e.source === fc.paySource).reduce((s, e) => s + e.amount, 0);
    if (paid > 0 && (state.character.countryId ?? 'US') !== fc.cc) ctx.deduct(us ? Math.min(paid, FEIE) : paid, us ? 'Foreign earned income exclusion (contract abroad)' : 'Foreign pay of a non-resident (contract abroad)');
    // Gulf residence counts for nothing toward citizenship.
    const res = contractResidence(state, fc.cc);
    if (res && fc.gulf) res.qualifyingSince = null;
    if (!fc.benefitsNoted) {
      fc.benefitsNoted = true;
      ctx.log(`${fc.gulf ? 'No income tax in the Gulf' : 'No local tax on a contract officer\'s pay'}${us ? ', and the foreign earned income exclusion at home' : ', and none at home while you live abroad'}; a house and a driver at the ministry's expense, the officers' club and the airport's official channel on your ID card.`, '🪪', 'good');
    }
  },
};
