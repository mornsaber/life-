/**
 * Your own old age: the paperwork and the decisions nobody wants to make.
 *
 *   Power of attorney  name someone (a child, your spouse, a solicitor) while you still can. Lose
 *                      capacity without one and a court appoints a guardian — expensive, slow,
 *                      and sometimes the wrong person. The wrong attorney can empty your account.
 *   Your wishes        an advance directive (health/EndOfLife.js), a funeral plan, where you
 *                      want to be at the end.
 *   The years          a fall, the car keys, the house that's too big, the loneliness when your
 *                      friends start to go. Care at home or a care home is chosen when you need it.
 *
 * state.laterLife = { poa: personId | 'professional' | null, keys: bool, downsized: bool, funeral: bool, guardian }
 */
import { Random } from '../../core/Random.js';
import { living, byId, ageOf } from './People.js';
import { hasCondition } from '../health/Conditions.js';
import { addFriend } from './Friends.js';
import { priceLevel } from '../world/Countries.js';
import { yearNow } from '../world/Eras.js';

const ofState = (state) => (state.laterLife ??= { poa: null, keys: false, downsized: false, funeral: false });
const local = (state, n) => Math.round(n * priceLevel(state));
const sideRng = (state) => new Random(((state.world?.seed ?? 1) * 52711 + state.character.age * 173 + 0x01d) >>> 0);
export const attorneyCandidates = (state) => living(state).filter((p) => ['spouse', 'partner', 'child', 'sibling'].includes(p.relation) && ageOf(state, p) >= 18);
/** For views: read without creating. */
export const laterLifeOf = (state) => state.laterLife ?? { poa: null, keys: false, downsized: false, funeral: false };

const EVENTS = [
  { id: 'fall', minAge: 72, every: 4, title: 'A Fall', text: (s) => (yearNow(s) < (['US', 'GB', 'CA', 'AU', 'NZ', 'DE', 'NL', 'SE', 'CH'].includes(s.character.countryId) ? 1930 : 1970) ? 'You slipped on the step down to the yard and lay there two hours before anyone came.' : 'You slipped in the bathroom and lay on the floor for two hours before anyone came.'), options: [
    // Approximation: social alarm pendants (a button worn round the neck, answered by a call centre) spread from the late 1970s; 1980 here.
    { id: 'alarm', label: '📟 Get a personal alarm and grab rails fitted', cost: 900, from: 1980 },
    { id: 'rails', label: '🛠️ Have a handrail fitted and a neighbour look in each day', cost: 150, until: 1980 },
    { id: 'family', label: '👪 Ask the family to look in every day', hint: 'Free, and a burden on them' },
    { id: 'shrug', label: '💪 It was a one-off', hint: 'Falls rarely are' },
  ] },
  { id: 'keys', minAge: 78, needs: (s) => !ofState(s).keys && (s.vehicles?.owned ?? []).length, title: 'The Car Keys', text: 'A near miss at a junction you\'ve driven through for forty years. Your children want to talk about the car.', options: [
    { id: 'give', label: '🔑 Give up driving', hint: 'Safer; smaller life' },
    { id: 'keep', label: '🚗 Keep driving, just not at night', hint: 'Independence — and risk' },
    { id: 'test', label: '🧑‍🏫 Take a driving assessment and let it decide', hint: 'An hour with an instructor' },
  ] },
  { id: 'house', minAge: 70, needs: (s) => !ofState(s).downsized && (s.housing?.owned ?? []).length, title: 'Too Much House', text: 'The stairs, the garden, the empty bedrooms. The estate agent says it would fetch a lot.', options: [
    { id: 'downsize', label: '🏘️ Sell and move somewhere smaller', hint: 'A flat near the shops — and the children' },
    { id: 'stay', label: '🏡 Stay where the memories are' },
    { id: 'lodger', label: '🗝️ Let the spare rooms to a lodger', hint: 'Rent and company' },
  ] },
  { id: 'lonely', minAge: 75, every: 6, title: 'The Quiet', text: 'Another friend\'s funeral. Some weeks the only person you speak to is the man in the shop.', options: [
    { id: 'club', label: '☕ Join the lunch club and the walking group' },
    { id: 'family', label: '📞 Ring the family more' },
    { id: 'alone', label: '📺 You\'re fine on your own' },
    { id: 'skip', label: '🚶 Not now: you\'ll see how the winter goes' },
  ] },
];

export function laterLifeTick(main) {
  const { state } = main;
  const age = state.character.age;
  const ltc = state.laterLife?.ltc;
  if (ltc && !state.health?.care) main.spend(ltc.premium, 'Long-term-care insurance premium', { allowDebt: true });
  if (age < 70 || state.legal?.incarceration) return;
  const L = ofState(state);
  const rng = sideRng(state);
  const ctx = { ...main, rng };
  // Lost capacity: someone has to run your money.
  if (hasCondition(state, 'dementia')) {
    const attorney = L.poa && L.poa !== 'professional' ? byId(state, L.poa) : null;
    if (!L.poa && !L.guardian) {
      L.guardian = true;
      main.spend(local(state, 8000), 'Court guardianship proceedings', { allowDebt: true });
      main.log('You no longer can manage your money, and there was no power of attorney: the court appointed a guardian after months of hearings and fees.', '⚖️', 'bad');
    } else if (attorney && (attorney.relationship ?? 50) < 35 && rng.chance(0.25)) {
      const taken = Math.round(Math.max(0, state.finances.cash) * rng.float(0.2, 0.5));
      if (taken > 0) { main.spend(taken, 'Taken by your attorney', { allowDebt: false }); main.log(`${attorney.firstName}, holding your power of attorney, quietly moved $${taken.toLocaleString()} out of your accounts.`, '🕳️', 'bad'); }
    }
    return;
  }
  if (!rng.chance(0.4)) return;
  const last = (L.last ??= {});
  const pool = EVENTS.filter((e) => age >= e.minAge && (!e.needs || e.needs(state)) && !(last[e.id] != null && age - last[e.id] < (e.every ?? 99)));
  if (!pool.length) return;
  const e = rng.pick(pool);
  last[e.id] = age;
  if (e.id === 'fall') main.stat('health', -rng.int(4, 12));
  ctx.prompt({ type: 'laterLife.event', icon: '🌇', title: e.title, text: typeof e.text === 'function' ? e.text(state) : e.text, data: { id: e.id }, options: e.options.filter((o) => (o.from == null || yearNow(state) >= o.from) && (o.until == null || yearNow(state) < o.until)).map((o) => ({ id: o.id, label: o.label, hint: o.cost ? `$${local(state, o.cost).toLocaleString()}` : o.hint })) });
}

export const LaterLifeResolvers = {
  event(ctx, data, optionId) {
    const { state, rng } = ctx;
    const L = ofState(state);
    switch (`${data.id}:${optionId}`) {
      case 'fall:alarm': ctx.spend(local(state, 900), 'Personal alarm and grab rails', { allowDebt: true }); L.alarm = true; return ctx.log(rng.pick(['The pendant stays round your neck. Your daughter sleeps better.', 'A red button on a cord, a rail by the bath and one by the stairs. The call centre rang to test it and you chatted for ten minutes.', 'Grab rails, a raised seat and an alarm you wear in the bath. You feel a fraud, and you wear it anyway.']), '📟', 'good');
      case 'fall:rails': ctx.spend(local(state, 150), 'A handrail and a carpenter', { allowDebt: true }); return ctx.log(rng.pick(['A rail by the bath, a stick by the bed, and the neighbour knocks every morning to see you\'re up.', 'The carpenter put up a rail on the stairs, and the boy next door looks in after school to see you\'ve not fallen.', 'A handrail, a stout stick, and a string from your bed to a bell in the next house.']), '🛠️', 'good');
      case 'fall:family': for (const p of living(state).filter((x) => x.relation === 'child')) p.relationship = Math.max(0, (p.relationship ?? 50) - 2); return ctx.log(rng.pick(['The children take turns: a call every morning, a visit every evening, and a key under the mat.', 'Your daughter drops in on her way to work, every day, whether you like it or not.']), '👪', 'info');
      case 'fall:shrug': if (rng.chance(0.3)) { ctx.stat('health', -rng.int(10, 20)); return ctx.log('You fell again, and this time broke a hip.', '🦴', 'bad'); } return ctx.log(rng.pick(['You were more careful on the stairs.', 'You went about with a hand on the wall for a month, and then forgot.', 'A bruise the size of a plate, and you told nobody.']), '💪', 'info');
      case 'keys:give': L.keys = true; ctx.stat('happiness', -4); return ctx.log('You handed over the keys. The bus pass and your son\'s Saturday lifts will have to do.', '🔑', 'info');
      case 'keys:test': if (rng.chance(0.5)) return ctx.log('You passed the assessment, to everyone\'s surprise including yours. The keys stay on the hook by the door.', '🧑‍🏫', 'good'); L.keys = true; ctx.stat('happiness', -3); return ctx.log('The instructor was kind and clear. You gave up the keys that week, and it was easier that someone else had said it.', '🧑‍🏫', 'info');
      case 'keys:keep': if (rng.chance(0.15)) { ctx.stat('health', -rng.int(8, 20)); L.keys = true; return ctx.log('You clipped a cyclist at a roundabout. Nobody died. You gave up the keys the next day.', '🚑', 'bad'); } return ctx.log('You kept driving — daylight only, the routes you know.', '🚗', 'info');
      case 'house:downsize': L.downsized = true; ctx.stat('stress', 6); ctx.stat('happiness', 2); return ctx.log('You sold the family home, cleared forty years of things, and moved into a flat by the shops. (Sell it from the Housing tab when you\'re ready.)', '🏘️', 'info');
      case 'house:lodger': ctx.earn(local(state, 2500), 'Rent from a lodger'); return ctx.log('A student took the back bedroom: rent on Fridays, a light on the landing at night.', '🗝️', 'info');
      case 'house:stay': return ctx.log(yearNow(state) >= 1960 ? 'You stayed. The stairlift people came round.' : 'You stayed, and moved your bed downstairs.', '🏡', 'info');
      case 'lonely:club': ctx.stat('happiness', 6); addFriend(ctx, 'neighborhood', { quiet: true }); { const y = yearNow(state); const a = state.character.age; return ctx.log(y < 1940 ? `The chapel's sewing circle and the men's reading room: you made a new friend at ${a}.` : rng.pick([`Tuesday lunches and the Thursday walk. You made a new friend at ${a}.`, `The lunch club in the church hall, the quiz on Fridays, and a new friend at ${a}, who cheats at it.`, `A walking group that mostly stops for tea. You made a new friend at ${a}.`]), '☕', 'good'); }
      case 'lonely:family': for (const p of living(state).filter((x) => ['child', 'sibling'].includes(x.relation))) p.relationship = Math.min(100, (p.relationship ?? 50) + 4); ctx.stat('happiness', 3); { const y = yearNow(state); return ctx.log(y >= 1985 ? 'A call every Sunday. The grandchildren put you on speaker.' : y >= 1930 ? 'A telephone call every Sunday, and the grandchildren shouting down the line.' : 'Letters every week, and the grandchildren brought round on Sundays.', y >= 1930 ? '📞' : '✉️', 'good'); }
      case 'lonely:skip': return ctx.log('You let it be for now.', '🚶', 'info');
      case 'lonely:alone': ctx.stat('happiness', -5); ctx.stat('health', -2); return ctx.log(rng.pick([yearNow(state) >= 1955 ? 'You were fine on your own, with the television. Mostly.' : 'You were fine on your own. Mostly.', 'Your own company, the cat, and the clock. Some evenings it was enough.', 'You kept yourself to yourself. The days got longer.']), '📺', 'warn');
      default: return undefined;
    }
  },
};

/** Long-term-care insurance: a yearly premium set by the age you buy it; it pays most of the care bill. */
export const ltcPremium = (state, age = state.character.age) => Math.round((1200 + Math.max(0, age - 45) * 140) * priceLevel(state));

export const LaterLifeActions = {
  ltc(ctx) {
    const { state } = ctx;
    const L = ofState(state);
    if (L.ltc) { L.ltc = null; return ctx.log('You cancelled your long-term-care insurance. The premiums you paid are gone.', '📄', 'warn'); }
    if (state.character.age < 40 || state.character.age > 79) return ctx.toast('Sold from 40 to 79', 'warn');
    if (hasCondition(state, 'dementia') || state.health?.care) return ctx.toast('Insurers won\'t cover a need you already have', 'warn');
    L.ltc = { since: state.character.age, premium: ltcPremium(state) };
    ctx.log(`You bought long-term-care insurance: $${L.ltc.premium.toLocaleString()} a year, locked at today's age.`, '📄', 'good');
  },
  /** Arg: a person's id, or 'professional' for a solicitor. */
  poa(ctx, who) {
    const { state } = ctx;
    if (state.character.age < 18) return;
    if (hasCondition(state, 'dementia')) return ctx.toast('You can no longer sign one — it has to be done while you still have capacity', 'warn');
    const L = ofState(state);
    if (who === 'professional') {
      ctx.spend(local(state, 1500), 'Power of attorney (solicitor)', { allowDebt: true });
      L.poa = 'professional';
      return ctx.log('You signed a lasting power of attorney naming a solicitor. Expensive, impartial.', '📜', 'good');
    }
    const p = attorneyCandidates(state).find((x) => x.id === who);
    if (!p) return ctx.toast('Choose someone you trust', 'warn');
    ctx.spend(local(state, 200), 'Power of attorney', { allowDebt: true });
    L.poa = p.id;
    ctx.log(`You signed a power of attorney naming ${p.firstName}, to act for you if you no longer can.`, '📜', 'good');
  },
  funeral(ctx) {
    const { state } = ctx;
    const L = ofState(state);
    if (L.funeral || state.character.age < 50) return;
    if (!ctx.spend(local(state, 4500), 'Prepaid funeral plan')) return ctx.toast('Not enough cash', 'warn');
    L.funeral = true;
    ctx.log('You planned your own funeral: the music, the readings, who carries you. Paid in full, so nobody else has to.', '🕊️', 'info');
  },
};

export const LaterLifeModule = { id: 'laterLife', order: 15.5, onAgeUp: laterLifeTick, actions: LaterLifeActions, resolvers: LaterLifeResolvers };
