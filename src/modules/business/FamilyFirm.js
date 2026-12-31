/**
 * The family firm you're born into: your parents' shop, workshop, yard or farm, handed down
 * the generations — and what happens to it when it comes to you.
 *
 *   Born into it    some families run a business of their own: far more in 1850 (when most
 *                   people who weren't labourers worked for themselves) than in 2000. The kind
 *                   of business is one of its era (a general store, a smithy, a dairy round, a
 *                   coal merchant before their day ended; a motor garage from the 1910s), or the
 *                   family farm in the country. It may be in its first generation or its fourth.
 *                   Under a planned economy there is none, and a revolution nationalises it.
 *   Growing up      a child helps in the shop; at 18–26 your parent asks you to come into the
 *                   business. Brothers and sisters may come in too.
 *   Succession      when the parent who runs it dies or retires, it has to go to someone: you
 *                   take it over and buy the others out, take it and share it, let the sibling
 *                   who works there have it, or sell up and split the money. Taken over, it
 *                   becomes a real business (Business tab) or a real farm (Farm tab), one more
 *                   generation on its family count (FamilyFeuds.js picks up from there: the
 *                   cousins who want to sell by the third generation).
 *   Decline         a firm in its third generation or later drifts (approximation of the old
 *                   "shirtsleeves to shirtsleeves in three generations"); the corner shop loses
 *                   to supermarkets from the 1960s; a trade whose day is done dies with it.
 *
 * state.familyFirm = { kind: 'shop'|'farm', typeId, name, gens, ownerId, health, you: 'none'|'in'|'declined',
 *                      siblingsIn: [personId], fate: null | 'yours' | 'sold' | 'sibling' | 'closed' | 'nationalised', asked }
 * Its own random stream: the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { yearNow, businessInEra, periodBusinessName } from '../world/Eras.js';
import { BUSINESS_TYPES } from './BusinessTypes.js';
import { newBusiness, yearFinancials, valuation } from './Business.js';
import { makeOffers, OPERATIONS } from './Operations.js';
import { seedCompetitors, ensureBusinessOrg } from '../org/Businesses.js';
import { privateBusinessBlock } from '../world/Ownership.js';
import { living, ageOf, byId, clampRel, parentsOf } from '../people/People.js';
import { rememberOn } from '../people/Grudges.js';
import { landPrice, plotsFor, cropsHere, area, canFarmHere } from '../farm/Farm.js';
import { REGIONS } from '../life/Regions.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 11) * 7369) ^ (state.character.age * 211 + 0x4f1 + salt)) >>> 0);
const pending = (state, type) => state.prompts.some((p) => p.type === type);
/** Kinds of family business, by era (Eras.js businessInEra decides which exist in the year). */
export const FIRM_TYPES = ['generalStore', 'smithy', 'tailorShop', 'printShop', 'dairyRound', 'coalMerchant', 'gristMill', 'boardingHouse', 'restaurant', 'retail', 'autoShop', 'trucking', 'constructionCo', 'plumbing', 'electrical', 'machineShop', 'catering', 'salon', 'insuranceAgency', 'funeralHome'];
/** Small shops that lost out to supermarkets and out-of-town retail. */
const HIGH_STREET = ['generalStore', 'retail', 'tailorShop', 'dairyRound'];
/** Share of families running a business of their own, by era (approximation: self-employment fell through the 20th century). */
export const firmOdds = (y) => (y < 1900 ? 0.22 : y < 1950 ? 0.16 : y < 1980 ? 0.11 : 0.08);

export const familyFirmOf = (state) => state.familyFirm ?? null;
export const firmLabel = (f) => (f.kind === 'farm' ? 'Family Farm' : periodBusinessName(f.typeId, BUSINESS_TYPES[f.typeId]?.name ?? 'Business'));
export const healthWord = (h) => (h >= 75 ? 'thriving' : h >= 55 ? 'steady' : h >= 35 ? 'struggling' : 'barely hanging on');
const rural = (state) => ['Rural', 'Small town'].includes(REGIONS[state.character.regionId]?.type);
const ordinal = (n) => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n] ?? `${n}th`;

/** Decide, once, whether you're born into a family firm. */
function bornInto(ctx) {
  const { state } = ctx;
  state.familyFirm = { none: true };
  const rng = rngOf(state, 1);
  const y = yearNow(state);
  const parents = parentsOf(state).filter((p) => p.alive);
  if (!parents.length || state.character.age > 2 || state.noble || state.royal) return;
  if (!rng.chance(firmOdds(y) * (state.people?.wealth === 'low' ? 0.6 : 1.2))) return;
  const farm = rural(state) && canFarmHere(state) && rng.chance(y < 1950 ? 0.6 : 0.35);
  const types = FIRM_TYPES.filter((id) => BUSINESS_TYPES[id] && businessInEra(state, id) && !privateBusinessBlock(state, id));
  if (!farm && !types.length) return;
  if (privateBusinessBlock(state, 'generalStore')) return;
  const typeId = farm ? null : rng.pick(types);
  // Before the 1950s the business is usually the father's (approximation); later, either parent's.
  const owner = (y < 1950 ? parents.find((p) => p.relation === 'father') : null) ?? rng.pick(parents);
  const gens = rng.weighted([{ g: 1, w: 50 }, { g: 2, w: 30 }, { g: 3, w: 14 }, { g: 4, w: 6 }], (x) => x.w).g;
  const last = state.character.lastName;
  const name = farm ? `the ${last} farm` : rng.pick([`${last}'s ${firmLabel({ typeId })}`, `${last} & ${owner.gender === 'female' ? 'Daughters' : 'Sons'}`, `${last} Bros. ${firmLabel({ typeId })}`]);
  state.familyFirm = { kind: farm ? 'farm' : 'shop', typeId, name, gens, ownerId: owner.id, health: rng.int(45, 75), you: 'none', siblingsIn: [], fate: null, asked: false, since: y - rng.int(5, 25) - (gens - 1) * 28 };
}

function close(ctx, f, fate, text, icon = '🔒', tone = 'warn') {
  f.fate = fate;
  f.endedYear = yearNow(ctx.state);
  ctx.log(text, icon, tone);
}

/** What the firm would fetch now (a probe business, priced the way the Business tab prices listings; a farm by its land). */
export function firmValue(state, f, rng) {
  if (f.kind === 'farm') {
    const acres = farmAcres(state);
    return Math.round(acres * (landPrice(state) ?? 2000) * (0.7 + f.health / 200));
  }
  const probe = newBusiness(rng, state, f.typeId, { name: f.name, years: Math.max(1, yearNow(state) - f.since), quality: 35 + Math.round(f.health / 3), reputation: 40 + Math.round(f.health / 3), assets: Math.round(BUSINESS_TYPES[f.typeId].cost * 0.4) });
  probe.role = 'absentee';
  probe.lastYear = yearFinancials(state, probe, rng);
  return Math.max(Math.round(BUSINESS_TYPES[f.typeId].cost * 0.3), Math.round(valuation(probe, probe.lastYear)));
}
const farmAcres = (state) => plotsFor(state)[1] ?? plotsFor(state)[0] ?? 160;

export function firmYear(ctx) {
  const { state } = ctx;
  if (!state.character.alive || !state.people?.list) return;
  if (!state.familyFirm) bornInto(ctx);
  const f = state.familyFirm;
  if (!f || f.none || f.fate) return;
  const rng = rngOf(state);
  const y = yearNow(state);
  const age = state.character.age;
  // A revolution or a planned economy takes it.
  if (privateBusinessBlock(state, f.typeId ?? 'generalStore')) return close(ctx, f, 'nationalised', `${f.name} was taken by the state${f.kind === 'farm' ? ' and the land put into the collective' : ''}. Your family still calls it "ours".`, '🏛️', 'bad');
  // Drift: generations, supermarkets, a trade whose day is done.
  let drift = rng.int(-4, 4);
  if (f.gens >= 3) drift -= 2;
  if (f.kind === 'shop' && HIGH_STREET.includes(f.typeId) && y >= 1960) drift -= 2;
  if (f.kind === 'shop' && !businessInEra(state, f.typeId)) drift -= 6;
  f.health = Math.max(0, Math.min(100, f.health + drift));
  if (f.health <= 5) return close(ctx, f, 'closed', `${f.name} closed its doors after ${f.gens} generation${f.gens === 1 ? '' : 's'}. ${f.kind === 'shop' && !businessInEra(state, f.typeId) ? 'Nobody needs the trade any more.' : 'The takings just weren\'t there.'}`);
  const owner = byId(state, f.ownerId);
  // Childhood: helping out.
  if (age >= 7 && age <= 15 && rng.chance(0.15)) {
    ctx.log(f.kind === 'farm' ? `Up before school to help with the ${rng.pick(['milking', 'harvest', 'lambing', 'hay'])}. ${y < 1940 ? 'Every farm child does.' : 'Your school friends think it\'s mad.'}` : `You spent ${y < 1940 ? 'the hours after school' : 'Saturday'} behind the counter at ${f.name}. ${rng.pick(['You know every regular by name.', 'You\'re paid in sweets.', 'You can add up faster than the till.'])}`, f.kind === 'farm' ? '🚜' : '🏪', 'info');
    return undefined;
  }
  // Siblings come into the business.
  for (const s of living(state).filter((p) => p.relation === 'sibling' && !f.siblingsIn.includes(p.id))) {
    const a = ageOf(state, s);
    if (a >= 17 && a <= 30 && rng.chance(0.1)) {
      f.siblingsIn.push(s.id);
      ctx.log(`Your ${s.gender === 'female' ? 'sister' : 'brother'} ${s.firstName} went into ${f.name}${owner?.alive ? ` alongside ${owner.relation === 'mother' ? 'Mother' : 'Father'}` : ''}.`, '🤝', 'info');
      break;
    }
  }
  // The question: come into the business?
  if (!f.asked && owner?.alive && age >= 18 && age <= 26 && rng.chance(0.4) && !pending(state, 'familyFirm.join')) {
    f.asked = true;
    ctx.prompt({
      type: 'familyFirm.join', icon: f.kind === 'farm' ? '🚜' : '🏪', title: `Come Into the ${f.kind === 'farm' ? 'Farm' : 'Business'}?`,
      text: `${owner.firstName} wants you to come into ${f.name}${f.gens > 1 ? `, in the family for ${f.gens} generations` : ''}. "It'll be yours one day."`,
      options: [{ id: 'join', label: '🤝 Come in', hint: 'You\'ll be first in line' }, { id: 'decline', label: '🚪 Make your own way', hint: `${owner.firstName} will be disappointed` }],
      data: {},
    });
    return undefined;
  }
  // Succession: the parent dies or retires.
  const retiring = owner?.alive && ageOf(state, owner) >= 70 && rng.chance(0.3);
  if ((!owner?.alive || retiring) && !pending(state, 'familyFirm.succession')) {
    if (age < 18) {
      const other = parentsOf(state).find((p) => p.alive && p.id !== f.ownerId);
      if (other) { f.ownerId = other.id; return ctx.log(`${other.firstName} took over ${f.name} and kept it going.`, '🏪', 'info'); }
      return close(ctx, f, 'sold', `${f.name} was sold; the money is part of what the family left.`, '🏷️', 'info');
    }
    if (f.health < 20) return close(ctx, f, 'closed', `When ${owner?.firstName ?? 'your parent'} ${owner?.alive ? 'retired' : 'died'}, nobody wanted ${f.name}. It closed${f.kind === 'farm' ? ' and the land was sold to a neighbour' : ''}.`);
    const value = firmValue(state, f, rngOf(state, 2));
    const sibs = living(state).filter((p) => p.relation === 'sibling' && ageOf(state, p) >= 18);
    const inside = sibs.filter((p) => f.siblingsIn.includes(p.id));
    const share = sibs.length ? Math.round(value * sibs.length / (sibs.length + 1)) : 0;
    ctx.prompt({
      type: 'familyFirm.succession', icon: '🗝️', title: `Who Gets ${f.name}?`,
      text: `${owner?.alive ? `${owner.firstName} is retiring` : `With ${owner?.firstName ?? 'your parent'} gone`}, ${f.name} has to go to someone. It's ${healthWord(f.health)}, worth perhaps $${value.toLocaleString()}.${inside.length ? ` ${inside.map((p) => p.firstName).join(' and ')} ${inside.length === 1 ? 'has' : 'have'} worked there for years.` : ''}${f.you === 'in' ? ' So have you.' : ''}`,
      options: [
        { id: 'take', label: sibs.length ? `🗝️ Take it; buy the others out ($${share.toLocaleString()})` : '🗝️ Take it on', hint: `The ${ordinal(f.gens + 1)} generation` },
        ...(sibs.length ? [{ id: 'share', label: '🤝 Take it and share it', hint: 'Everyone keeps a stake — and an opinion' }] : []),
        ...(inside.length ? [{ id: 'sibling', label: `🙌 Let ${inside[0].firstName} have it` }] : []),
        { id: 'sell', label: '🏷️ Sell up and split it', hint: sibs.length ? `Your share ≈$${Math.round(value / (sibs.length + 1)).toLocaleString()}` : `≈$${value.toLocaleString()}` },
      ],
      data: { value, share, sibs: sibs.map((p) => p.id), inside: inside.map((p) => p.id), retiring: Boolean(retiring) },
    });
  }
  return undefined;
}

/** Make the inherited firm a real business or farm in your hands. */
function takeOver(ctx, f, ownerPct) {
  const { state, rng } = ctx;
  if (f.kind === 'farm') {
    const farm = (state.farm ??= {});
    const acres = farmAcres(state);
    const crops = cropsHere(state);
    const first = ['corn', 'wheat', 'rice', 'barley'].find((c) => crops.includes(c)) ?? crops[0];
    Object.assign(farm, { acres: (farm.acres ?? 0) + acres, valuePerAcre: landPrice(state) ?? farm.valuePerAcre ?? 2000, regionId: state.character.regionId, mode: state.career?.job ? 'rent' : 'operate' });
    if (!(farm.fields ?? []).length) farm.fields = Array.from({ length: 4 }, () => ({ crop: first, last: null, establish: 0 }));
    farm.prices ??= {};
    farm.familyGens = f.gens + 1;
    return ctx.log(`The family farm is yours now: ${area(state, acres)}${state.career?.job ? ', let to a neighbour while you keep your job' : ''}. See the Farm tab.`, '🚜', 'milestone');
  }
  const years = Math.max(1, yearNow(state) - f.since);
  const biz = newBusiness(rng, state, f.typeId, { name: f.name, entity: 'sole', years, quality: 35 + Math.round(f.health / 3), reputation: 45 + Math.round(f.health / 4), assets: Math.round(BUSINESS_TYPES[f.typeId].cost * 0.4) });
  Object.assign(biz, { familyGens: f.gens + 1, founderFamily: state.character.lastName, inherited: true, ownerPct, autopilot: true, ownedFromAge: state.character.age });
  biz.family = f.siblingsIn.filter((id) => byId(state, id)?.alive);
  state.business ??= { current: null, history: [], listings: [], holdings: [] };
  state.business.holdings ??= [];
  if (state.business.current) {
    biz.role = 'absentee';
    state.business.holdings.push(biz);
  } else state.business.current = biz;
  ensureBusinessOrg(state, biz); // (a firm in your hands is an organization like any other)
  if (OPERATIONS[biz.typeId] && biz.ops) biz.ops.offers = makeOffers(rng, biz);
  seedCompetitors(state, biz);
  return ctx.log(`${f.name} is yours: the ${ordinal(f.gens + 1)} generation behind the counter. See the Business tab.`, BUSINESS_TYPES[f.typeId].icon, 'milestone');
}

export const FamilyFirmModule = {
  id: 'familyFirm',
  order: 30.5,
  onAgeUp(ctx) { firmYear(ctx); },
  resolvers: {
    join(ctx, _d, optionId) {
      const { state } = ctx;
      const f = state.familyFirm;
      const owner = byId(state, f?.ownerId);
      if (!f || !owner) return;
      if (optionId === 'join') {
        f.you = 'in';
        owner.relationship = clampRel(owner.relationship + 10);
        f.health = Math.min(100, f.health + 5);
        return ctx.log(`You came into ${f.name}. ${owner.firstName} pretended not to be moved.`, '🤝', 'good');
      }
      f.you = 'declined';
      owner.relationship = clampRel(owner.relationship - 8);
      rememberOn(state, owner, 'firm', 'bad', `You wouldn't come into ${f.name}.`);
      ctx.log(`You told ${owner.firstName} you'd make your own way. "Your grandfather would have..." They didn't finish.`, '🚪', 'warn');
    },
    succession(ctx, data, optionId) {
      const { state } = ctx;
      const f = state.familyFirm;
      if (!f || f.fate) return;
      const sibs = data.sibs.map((id) => byId(state, id)).filter((p) => p?.alive);
      if (data.retiring) f.retiredYear = yearNow(state);
      if (optionId === 'sell') {
        ctx.earn(Math.round(data.value / (sibs.length + 1)), `Your share of selling ${f.name}`);
        for (const p of sibs) p.relationship = clampRel(p.relationship + 2);
        return close(ctx, f, 'sold', `You sold ${f.name} and split the money. ${f.gens >= 2 ? `After ${f.gens} generations, someone else's name goes over the door.` : 'Strange, walking past it now.'}`, '🏷️', 'info');
      }
      if (optionId === 'sibling') {
        const s = byId(state, data.inside[0]);
        if (s) s.relationship = clampRel(s.relationship + 15);
        return close(ctx, f, 'sibling', `${s?.firstName ?? 'Your sibling'} took over ${f.name}. They'd earned it.`, '🙌', 'good');
      }
      if (optionId === 'take' && data.share > 0) {
        if (!ctx.spend(data.share, `Buying your siblings out of ${f.name}`, { credit: true })) return ctx.toast('You can\'t raise enough to buy them out', 'warn');
        for (const p of sibs) p.relationship = clampRel(p.relationship + (f.siblingsIn.includes(p.id) ? -12 : 0));
      }
      if (optionId === 'share') for (const p of sibs) p.rivalry = Math.min(100, (p.rivalry ?? 30) + 10);
      f.fate = 'yours';
      takeOver(ctx, f, optionId === 'share' ? Math.round(100 / (sibs.length + 1)) / 100 : 1);
      const hurt = optionId === 'take' ? sibs.find((p) => f.siblingsIn.includes(p.id)) : null;
      if (hurt) rememberOn(state, hurt, 'firm', 'bad', `You took ${f.name} when they'd worked there for years.`);
    },
  },
};
