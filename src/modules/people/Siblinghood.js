/**
 * Siblinghood: brothers and sisters with lives of their own, and what growing up beside them is like.
 *
 *   Twins      about one person in fifty is born a twin (before IVF), a third of them identical.
 *              An identical twin gets swapped-places-at-school and "which one are you?"; twins
 *              may have their own private language (cryptophasia), want to be told apart as
 *              teenagers, and stay unusually close.
 *   Rivalry    every sibling carries a rivalry score (0–100) beside the relationship: fights
 *              over the front seat, the television or the computer (whichever the era has),
 *              hand-me-downs, a favourite child, a parent who keeps comparing you. It cools
 *              with age; closeness is the existing relationship.
 *   Their lives grown brothers and sisters marry (a speech at the wedding, or the empty chair),
 *              have children (your nieces and nephews), divorce where and when the law lets
 *              them, and get into money trouble and ask you for help. A loan never repaid can
 *              become a family feud (FamilyFeuds.js); a refusal is remembered (Grudges.js).
 *
 * Call-ups, emigration and guest-worker contracts for siblings are already played out by
 * FamilyInHistory.js, KinInHistory.js and RelativeService.js; this module doesn't repeat them.
 *
 * state.siblinghood = { seen: true, twinId, identical, events: [{ year, text, icon }] }
 * sibling.rivalry (0–100), sibling.twin, sibling.sibLife = { wed, spouseName, kids, divorced, owes }
 * Its own random stream: the rest of the year rolls as it always did.
 */
import { Random, clamp } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { divorceBarred } from '../legal/LawOfTheDay.js';
import { ageOf, living, clampRel, parentsOf } from './People.js';
import { makePerson } from './PeopleEngine.js';
import { rememberOn } from './Grudges.js';
import { startFeud, inFeud } from './FamilyFeuds.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 9157) ^ (state.character.age * 431 + 0x51b + salt)) >>> 0);
const pending = (state, type) => state.prompts.some((p) => p.type === type);
/** Living brothers and sisters. */
export const siblingsOf = (state) => living(state).filter((p) => p.relation === 'sibling');
export const twinOf = (state) => siblingsOf(state).find((p) => p.twin) ?? null;
export const word = (p) => (p.gender === 'female' ? 'sister' : 'brother');
const nieceWord = (n) => (n === 1 ? 'a niece or nephew' : `${n} nieces and nephews`);

/** About 1 person in 45 born before IVF was a twin (≈1.1–1.2% of births were twin births). Approximation. */
export const TWIN_ODDS = 0.022;
/** Of twins, roughly a third are identical (monozygotic), and always the same sex. */
export const IDENTICAL_SHARE = 0.33;

function note(state, text, icon) {
  const s = state.siblinghood;
  (s.events ??= []).push({ year: yearNow(state), text, icon });
  if (s.events.length > 24) s.events.shift();
}

/** First look at the family: are you a twin? (Born now, or carried over as an heir whose sibling shares a birthday.) */
function firstLook(ctx) {
  const { state } = ctx;
  const s = (state.siblinghood = { seen: true, twinId: null, identical: false, events: [] });
  const rng = rngOf(state, 1);
  let twin = siblingsOf(state).find((p) => p.ageOffset === 0) ?? null;
  // A newborn's generated brother or sister who happens to share the age is usually a year apart, not a twin.
  if (twin && state.character.age <= 2 && !rng.chance(0.35)) {
    twin.ageOffset = 1;
    twin = null;
  }
  if (!twin && state.character.age <= 2 && rng.chance(TWIN_ODDS) && (state.people?.list ?? []).some((p) => p.relation === 'mother' || p.relation === 'father')) {
    const identical = rng.chance(IDENTICAL_SHARE);
    const gender = identical ? state.character.gender : rng.pick(['male', 'female']);
    twin = makePerson({ state, rng }, { relation: 'sibling', gender, age: state.character.age, lastName: state.character.lastName, relationship: rng.int(70, 92) });
    state.people.list.push(twin);
    s.identical = identical;
  } else if (twin) s.identical = twin.gender === state.character.gender && rng.chance(IDENTICAL_SHARE);
  if (twin) {
    twin.twin = true;
    s.twinId = twin.id;
    twin.relationship = clampRel(Math.max(twin.relationship ?? 60, 70));
    if (state.character.age <= 2) ctx.log(`You have a twin: ${twin.firstName}${s.identical ? ', and nobody outside the family can tell you apart' : ''}.`, '👯', 'milestone');
    note(state, `Born a twin with ${twin.firstName}${s.identical ? ' (identical)' : ''}.`, '👯');
  }
  for (const p of siblingsOf(state)) p.rivalry ??= rng.int(15, 45);
}

/** The thing children fought over, by era. */
function fightOver(state, rng) {
  const y = yearNow(state);
  const things = ['who got the bigger slice', 'whose turn it was to do the dishes', 'a borrowed toy that came back broken'];
  if (y < 1900) things.push('the warm side of the bed', 'the last of the bread and dripping');
  if (y >= 1925) things.push('the front seat of the car');
  if (y >= 1925 && y < 1960) things.push('who got to turn the wireless dial');
  if (y >= 1955) things.push('what to watch on the television');
  if (y >= 1985) things.push('a turn on the computer');
  if (y >= 2008) things.push('the charger');
  return rng.pick(things);
}

function childhood(ctx, rng, sib) {
  const { state } = ctx;
  const age = state.character.age;
  const twin = sib.twin;
  const s = state.siblinghood;
  if (twin && s.identical && age >= 6 && age <= 12 && !s.swapped && rng.chance(0.4)) {
    s.swapped = true;
    sib.relationship = clampRel(sib.relationship + 4);
    note(state, `Swapped places with ${sib.firstName} at school.`, '🔁');
    return ctx.log(`You and ${sib.firstName} swapped places for a whole school day. The teacher never noticed; your mother did, in about four seconds.`, '🔁', 'good');
  }
  if (twin && age <= 6 && !s.language && rng.chance(0.25)) {
    s.language = true;
    note(state, `Spoke a private twin language with ${sib.firstName}.`, '🗣️');
    return ctx.log(`You and ${sib.firstName} have words nobody else understands. The doctor called it a "twin language" and said you'd grow out of it.`, '🗣️', 'info');
  }
  const older = ageOf(state, sib) > age;
  const roll = rng.int(1, 5);
  if (roll === 1) {
    sib.rivalry = clamp(sib.rivalry + 6, 0, 100);
    return ctx.log(`You and ${sib.firstName} fought over ${fightOver(state, rng)}. Both of you were sent to your rooms${yearNow(state) < 1900 || (state.people?.wealth === 'low' && yearNow(state) < 1960) ? ' — well, the one room you share' : ''}.`, '😤', 'muted');
  }
  if (roll === 2 && older && sib.gender === state.character.gender) {
    sib.rivalry = clamp(sib.rivalry + 2, 0, 100);
    return ctx.log(`Another of ${sib.firstName}'s hand-me-downs. ${yearNow(state) < 1960 ? 'Everything you wear was theirs first; that\'s how it is.' : 'You\'d kill for something new.'}`, '👕', 'muted');
  }
  if (roll === 3 && older) {
    sib.relationship = clampRel(sib.relationship + 5);
    note(state, `${sib.firstName} stood up for you at school.`, '🛡️');
    return ctx.log(`A bigger kid picked on you at school. ${sib.firstName} sorted it out. You're not supposed to know how.`, '🛡️', 'good');
  }
  if (roll === 4) {
    const fav = rng.chance(0.5);
    sib.rivalry = clamp(sib.rivalry + (fav ? 4 : 2), 0, 100);
    return ctx.log(fav ? `Everybody knows ${sib.firstName} is the favourite. Even the dog.` : `${sib.firstName} says you're the favourite. You say that's ridiculous. (It isn't.)`, '👑', 'muted');
  }
  sib.relationship = clampRel(sib.relationship + 3);
  ctx.log(`You and ${sib.firstName} built a den out of ${yearNow(state) < 1920 ? 'sacks and an old door' : 'sofa cushions and every blanket in the house'} and stayed in it all afternoon.`, '🏕️', 'good');
}

function teens(ctx, rng, sib) {
  const { state } = ctx;
  const s = state.siblinghood;
  if (sib.twin && !s.ownWay && rng.chance(0.4)) {
    s.ownWay = true;
    sib.rivalry = clamp(sib.rivalry + 5, 0, 100);
    return ctx.log(`You told your parents you want to stop being "the twins". Different haircuts, different friends${yearNow(state) >= 1950 ? ', different schools if you can' : ''}. ${sib.firstName} was quietly hurt, then did the same.`, '✂️', 'info');
  }
  const roll = rng.int(1, 3);
  if (roll === 1) {
    sib.relationship = clampRel(sib.relationship + 4);
    return ctx.log(`${sib.firstName} covered for you when you came home late. You owe them, and they'll remind you for years.`, '🤫', 'good');
  }
  if (roll === 2) {
    sib.rivalry = clamp(sib.rivalry + 4, 0, 100);
    return ctx.log(`${sib.firstName} "borrowed" your ${yearNow(state) < 1950 ? 'Sunday best' : 'favourite jacket'} without asking. Again.`, '🧥', 'muted');
  }
  sib.relationship = clampRel(sib.relationship + 2);
  ctx.log(`You and ${sib.firstName} stayed up talking long after you should have been asleep.`, '🌙', 'good');
}

/** Their own lives, playing out as you grow older. Returns true if something happened. */
function theirLives(ctx, rng, sib) {
  const { state } = ctx;
  const a = ageOf(state, sib);
  const L = (sib.sibLife ??= { wed: false, kids: 0, divorced: false, owes: 0 });
  // A wedding: the speech, or the empty chair.
  if (!L.wed && a >= 19 && a <= 40 && rng.chance(a < 30 ? 0.1 : 0.05) && !pending(state, 'siblinghood.wedding')) {
    const spouse = randomName(rng, sib.gender === 'female' ? 'male' : 'female');
    L.wed = true;
    L.spouseName = spouse.firstName;
    L.wedAge = state.character.age;
    ctx.prompt({
      type: 'siblinghood.wedding', icon: '💒', title: `${sib.firstName} Is Getting Married`,
      text: `Your ${word(sib)} ${sib.firstName} is marrying ${spouse.firstName}.${sib.twin ? ' They want their twin at the front.' : ''}`,
      options: [
        { id: 'speech', label: '🎤 Give a speech', hint: 'Embarrassing stories allowed' },
        { id: 'go', label: '🥂 Go and dance' },
        { id: 'skip', label: '🙅 Can\'t make it', hint: 'They\'ll remember' },
      ],
      data: { id: sib.id },
    });
    return true;
  }
  // Children: nieces and nephews.
  if (L.wed && !L.divorced && a >= 20 && a <= 42 && L.kids < 4 && rng.chance(0.12)) {
    L.kids += 1;
    ctx.log(`${sib.firstName} and ${L.spouseName ?? 'their partner'} had a baby. That's ${nieceWord(L.kids)} on that side.`, '🍼', 'good');
    if (state.character.age >= 18 && rng.chance(0.3)) ctx.log(`They asked you to be a godparent.`, '🕯️', 'good');
    return true;
  }
  // Divorce, where and when the law allows it (LawOfTheDay.divorceBarred); rarer before the 1970s reforms.
  if (L.wed && !L.divorced && a >= 25 && a <= 60 && !divorceBarred(state) && rng.chance(yearNow(state) < 1920 ? 0.002 : yearNow(state) < 1970 ? 0.008 : 0.025)) {
    L.divorced = true;
    sib.relationship = clampRel(sib.relationship + (rng.chance(0.6) ? 4 : -2));
    ctx.log(`${sib.firstName} and ${L.spouseName ?? 'their spouse'} are divorcing.${yearNow(state) < 1960 ? ' The neighbours talk of nothing else.' : ''} ${sib.firstName} spent a lot of evenings on your sofa.`, '💔', 'warn');
    return true;
  }
  // Money trouble: a loan.
  if (state.character.age >= 21 && a >= 21 && !L.owes && rng.chance(0.05) && !pending(state, 'siblinghood.loan')) {
    const amount = ctx.today(rng.pick([2000, 4000, 8000, 15000]));
    const why = rng.pick(['lost their job', 'is behind on the rent', 'has a business that\'s going under', 'has debts they didn\'t tell anyone about', 'needs a deposit to keep the house']);
    ctx.prompt({
      type: 'siblinghood.loan', icon: '💸', title: `${sib.firstName} Needs Money`,
      text: `Your ${word(sib)} ${sib.firstName} ${why}. They're asking to borrow about $${amount.toLocaleString()}.`,
      options: [
        { id: 'lend', label: '🤝 Lend it', hint: 'They promise to pay it back' },
        { id: 'give', label: '🎁 Give it, no strings' },
        { id: 'refuse', label: '🚫 Say no', hint: 'They\'ll remember' },
      ],
      data: { id: sib.id, amount },
    });
    return true;
  }
  // A loan comes due, or doesn't.
  if (L.owes && rng.chance(0.25)) {
    if (rng.chance(0.5)) {
      ctx.earn(L.owes, `${sib.firstName} paid back the loan`);
      ctx.log(`${sib.firstName} paid back every penny of the loan, with a bottle of something good.`, '💰', 'good');
      sib.relationship = clampRel(sib.relationship + 6);
    } else if (!inFeud(state, sib.id) && rng.chance(0.5)) {
      startFeud(ctx, sib, 'money');
    } else ctx.log(`Nobody mentions the money ${sib.firstName} borrowed. Everybody thinks about it.`, '😶', 'muted');
    L.owes = rng.chance(0.5) ? 0 : L.owes;
    return true;
  }
  return false;
}

function compare(ctx, rng, sib) {
  const { state } = ctx;
  const mine = state.career?.job?.salary ?? state.career?.job?.pay ?? 0;
  const theirs = sib.income ?? 0;
  if (!parentsOf(state).some((p) => p.alive) || !theirs) return false;
  if (theirs > Math.max(1, mine) * 1.8) {
    sib.rivalry = clamp(sib.rivalry + 5, 0, 100);
    ctx.log(`Your ${parentsOf(state).find((p) => p.alive).relation} keeps mentioning ${sib.firstName}'s promotion. "Not that we're comparing."`, '📏', 'muted');
    ctx.stat('happiness', -1);
    return true;
  }
  if (mine > theirs * 1.8 && rng.chance(0.5)) {
    sib.rivalry = clamp(sib.rivalry + 3, 0, 100);
    ctx.log(`${sib.firstName} made a joke at dinner about you "doing very well for yourself". It wasn't entirely a joke.`, '📏', 'muted');
    return true;
  }
  return false;
}

export function siblingYear(ctx) {
  const { state } = ctx;
  if (!state.character.alive || !state.people?.list) return;
  if (!state.siblinghood?.seen) firstLook(ctx);
  const sibs = siblingsOf(state);
  if (!sibs.length) return;
  const rng = rngOf(state);
  const age = state.character.age;
  // Rivalry cools with age; twins stay close.
  for (const p of sibs) {
    p.rivalry ??= 30;
    if (age >= 25 && p.rivalry > 10) p.rivalry -= 1;
    if (p.twin && p.relationship < 55) p.relationship = clampRel(p.relationship + 1);
  }
  // Adult lives roll for each sibling (at most one event a year from them).
  if (age >= 16) {
    for (const p of rng.chance(0.5) ? sibs : [...sibs].reverse()) if (theirLives(ctx, rng, p)) return;
  }
  if (!rng.chance(0.3)) return;
  const sib = sibs.find((p) => p.twin && rng.chance(0.5)) ?? rng.pick(sibs);
  if (age >= 4 && age <= 12) return childhood(ctx, rng, sib);
  if (age >= 13 && age <= 17) return teens(ctx, rng, sib);
  if (age >= 28 && age <= 50 && compare(ctx, rng, sib)) return undefined;
  if (sib.twin && age >= 20 && rng.chance(0.3)) {
    sib.relationship = clampRel(sib.relationship + 3);
    return ctx.log(`${sib.firstName} ${yearNow(state) >= 1900 ? 'rang' : 'wrote'} out of the blue the very day you'd had bad news. Twins.`, '👯', 'good');
  }
  return undefined;
}

export const SiblinghoodModule = {
  id: 'siblinghood',
  order: 15.25,
  onAgeUp(ctx) { siblingYear(ctx); },
  resolvers: {
    wedding(ctx, data, optionId) {
      const { state } = ctx;
      const sib = living(state).find((p) => p.id === data.id);
      if (!sib) return;
      if (optionId === 'skip') {
        sib.relationship = clampRel(sib.relationship - 10);
        rememberOn(state, sib, 'missed', 'bad', 'You missed their wedding.');
        return ctx.log(`You missed ${sib.firstName}'s wedding. The photographs have a gap where you'd be.`, '🙅', 'bad');
      }
      sib.relationship = clampRel(sib.relationship + (optionId === 'speech' ? 10 : 5));
      sib.rivalry = clamp((sib.rivalry ?? 30) - 5, 0, 100);
      ctx.stat('happiness', 4);
      if (optionId === 'speech') {
        rememberOn(state, sib, 'speech', 'good', 'Your speech at their wedding.');
        note(state, `Gave the speech at ${sib.firstName}'s wedding.`, '🎤');
        return ctx.log(`Your speech at ${sib.firstName}'s wedding had the whole room laughing, and ${sib.firstName} crying.`, '🎤', 'good');
      }
      ctx.log(`You danced at ${sib.firstName}'s wedding until they turned the lights on.`, '🥂', 'good');
    },
    loan(ctx, data, optionId) {
      const { state } = ctx;
      const sib = living(state).find((p) => p.id === data.id);
      if (!sib) return;
      const L = (sib.sibLife ??= { wed: false, kids: 0, divorced: false, owes: 0 });
      if (optionId === 'refuse') {
        sib.relationship = clampRel(sib.relationship - 8);
        rememberOn(state, sib, 'refused', 'bad', 'You refused to lend them money when they needed it.');
        return ctx.log(`You told ${sib.firstName} no. They said they understood. They didn't.`, '🚫', 'warn');
      }
      if (!ctx.spend(data.amount, `${optionId === 'give' ? 'Gift' : 'Loan'} to ${sib.firstName}`, { credit: true })) return ctx.toast('You can\'t raise that much', 'warn');
      if (optionId === 'lend') L.owes = data.amount;
      sib.relationship = clampRel(sib.relationship + (optionId === 'give' ? 12 : 7));
      ctx.log(optionId === 'give' ? `You gave ${sib.firstName} the money and told them to forget it.` : `You lent ${sib.firstName} the money. They swore you'd have it back within the year.`, '🤝', 'good');
    },
  },
};
