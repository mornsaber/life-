/**
 * Godparents, guardians and orphans: who stands for a child at the font, who takes them in when
 * their parents die, and the eldest brother or sister who keeps the family together.
 *
 *   Godparents    at your own baptism, by faith and country (tables: GuardianshipData.js): a
 *                 godfather and godmother; three by Anglican custom; the Orthodox nonos, kum or
 *                 naș (often the koumbaros who crowned your parents); compadrazgo in Latin America
 *                 and the Philippines, where a padrino or ninong of standing is a patron; a Jewish
 *                 boy's sandek; secular "guideparents" from about 2000. Gifts, confirmation,
 *                 school fees from a patron, sponsors at your wedding.
 *   Being one     a brother, sister or friend asks you to stand godparent: compadres for life,
 *                 presents over the years, the confirmation, and if their parent dies, the
 *                 question of whether you take the child in.
 *   Orphaned      when your last parent dies while you're a child: the guardian your parent's
 *                 will named, a godparent, a grandparent, an aunt or uncle, a grown brother or
 *                 sister — or, with nobody, the institution of the day (the Poor Law workhouse,
 *                 Barnardo's, the orphan asylum and the orphan trains, the Irish industrial
 *                 schools, the Soviet detdom, Romania's state orphanages, then foster care), and
 *                 the court that sees to your property (Pennsylvania's Orphans' Court, Chancery).
 *                 Brothers and sisters may be kept together or split up among relatives.
 *   The eldest    if you're the eldest and old enough, you may keep the younger ones together
 *                 yourself: leave school, work, keep house — the "little mother" — at real cost to
 *                 your schooling, money and nerves, and a bond with them for life.
 *   Your will     name a guardian for your own children; if you die while they're young, the
 *                 child you continue as goes to them, else to their godparent, else the law's choice.
 *
 * Already elsewhere (not repeated): foundlings, orphan-train and closed adoptions from birth
 * (Adoptees.js), court guardianship of an incapacitated parent (ElderCare.js, LaterLife.js), a
 * minor heir's inheritance held by a court guardian (Legacy.js), custody between parents (FamilyCourt.js).
 *
 * state.guardianship = {
 *   seen: {}, godparents: [{ firstName, lastName, gender, ageGap, alive, patron }], ways,
 *   godchildren: [{ name, gender, parentId, parentName, bornAge, kind, inYourCare }],
 *   named: { firstName, lastName, gender, kin } | null,          your will's guardian for your children
 *   inherited: { named, godparent } | null,                        carried from your late parent's will
 *   orphaned: { year, age, by, label, kind, institution? } | null, who raised you
 *   caring: { ids, since, minor, leftSchool } | null,              brothers and sisters in your care
 *   raised: [ids], split: bool,
 * }
 */
import { Random } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { ageOf, living, parentsOf, clampRel, byId, livingChildren } from './People.js';
import { makePerson } from './PeopleEngine.js';
import { rememberOn } from './Grudges.js';
import { stateIdOf } from '../life/Regions.js';
import { godparentWays, confirmationAge, institutionFor, courtFor, orphanBenefit, headOfHouseAge, APOLOGIES } from './GuardianshipData.js';

const G = (state) => (state.guardianship ??= { seen: {}, godparents: [], godchildren: [], named: null, inherited: null, orphaned: null, caring: null, raised: [], split: false });
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6151) ^ (state.character.age * 977 + 0x6a7 + salt)) >>> 0);
const once = (state, id) => { const s = G(state).seen; if (s[id]) return false; s[id] = true; return true; };
const pending = (state, type) => state.prompts.some((p) => p.type === type);
const cc = (state) => state.character.countryId ?? 'US';
const word = (p) => (p.gender === 'female' ? 'sister' : 'brother');
const gpWord = (ways, g) => (g === 'female' ? ways.godmother : ways.godfather);
const siblings = (state) => living(state).filter((p) => p.relation === 'sibling');
const minorSiblings = (state) => siblings(state).filter((p) => ageOf(state, p) < 18 && ageOf(state, p) >= 0);
const noParent = (state) => !parentsOf(state).some((p) => p.alive);
/** Who is raising you now (a guardian, or a relative or sibling marked as one). */
export const guardianOf = (state) => living(state).find((p) => p.relation === 'guardian' || p.guardian) ?? null;
/** Living godparents of yours, with their ages. */
export const godparentsOf = (state) => (state.guardianship?.godparents ?? []).filter((g) => g.alive).map((g) => ({ ...g, age: state.character.age + g.ageGap }));
/** Adults you could name in your will as guardian of your children. */
export function guardianCandidates(state) {
  return living(state).filter((p) => (p.relation === 'sibling' || (p.relation === 'friend' && (p.relationship ?? 0) >= 50)) && ageOf(state, p) >= 21 && ageOf(state, p) < 70).slice(0, 4);
}

/* ------------------------------------------------------------------ godparents at your own baptism */

function christening(ctx) {
  const { state } = ctx;
  const g = G(state);
  const rng = rngOf(state, 11);
  const ways = godparentWays(state, { secular: !state.community?.faith && rng.chance(0.5) });
  g.ways = ways ? ways.kind : null;
  if (!ways) return;
  if (ways.kind === 'sandek') {
    if (state.character.gender === 'male') ctx.log('At your brit milah on the eighth day, your grandfather was sandek and held you on his knees.', '🕯️', 'info');
    return;
  }
  const n = ways.kind === 'protestant' && ways.count === 3 ? 3 : ways.kind === 'orthodox' ? 1 : 2;
  const mine = state.character.gender;
  const genders = n === 3 ? [mine, mine, mine === 'male' ? 'female' : 'male'] : n === 1 ? [rng.pick(['male', 'female'])] : ['male', 'female'];
  for (const gender of genders) {
    const nm = randomName(rng, gender);
    // Approximation: a padrino of standing (the patrón, the doctor, the boss) in about one compadrazgo family in four.
    g.godparents.push({ firstName: nm.firstName, lastName: nm.lastName, gender, ageGap: rng.int(18, 40), alive: true, bond: 50, patron: ways.kind === 'compadrazgo' && rng.chance(0.25) });
  }
  const names = g.godparents.map((p) => `${p.firstName} ${p.lastName} (${gpWord(ways, p.gender)})`).join(', ');
  ctx.log(`At ${ways.rite}, ${names} stood for you${ways.note ? ` — ${ways.note}` : ''}.`, '⛪', 'info');
}

function godparentYear(ctx, rng) {
  const { state } = ctx;
  const g = G(state);
  const age = state.character.age;
  for (const p of g.godparents) {
    if (!p.alive) continue;
    const a = age + p.ageGap;
    if (rng.chance(a < 60 ? 0.005 : a < 75 ? 0.03 : a < 85 ? 0.08 : 0.2)) {
      p.alive = false;
      if (age >= 6) ctx.log(`Your ${gpWord(godparentWays(state) ?? { godfather: 'godfather', godmother: 'godmother' }, p.gender)} ${p.firstName} died at ${a}.`, '🕯️', 'info');
    }
  }
  const alive = g.godparents.filter((p) => p.alive);
  if (!alive.length || age > 30) return;
  const ways = godparentWays(state) ?? { kind: g.ways, godfather: 'godfather', godmother: 'godmother' };
  const p = rng.pick(alive);
  // Your own confirmation is kept by community/FaithBodies.js, and a Latin American First Communion by ChildhoodAtHome.js.
  if (g.ways === 'catholic' && age === 7 && once(state, 'communion')) return void ctx.log(`Your First Holy Communion. ${p.firstName}, your ${gpWord(ways, p.gender)}, gave you a rosary${yearNow(state) >= 1950 ? ' and an envelope' : ''}.`, '🕊️', 'info');
  // A patron godparent pays for schooling (compadrazgo).
  if (p.patron && age >= 10 && age <= 16 && rng.chance(0.25) && once(state, 'patronFees')) {
    ctx.earn(ctx.today(800), `Your ${gpWord(ways, p.gender)} paid your school fees`, { informal: true });
    return void ctx.log(`Your ${gpWord(ways, p.gender)} ${p.firstName} ${p.lastName}, a person of standing, paid your school fees this year. Your parents call on ${p.gender === 'female' ? 'her' : 'him'} at New Year with a gift.`, '🎓', 'good');
  }
  if (age >= 1 && age <= 18 && rng.chance(0.12)) {
    ctx.earn(ctx.today(60), `A present from your ${gpWord(ways, p.gender)}`, { informal: true });
    ctx.log(rng.pick([`A birthday card from ${p.firstName}, your ${gpWord(ways, p.gender)}, with money folded inside.`, `Your ${gpWord(ways, p.gender)} ${p.firstName} remembered your birthday, as every year.`]), '🎁', 'good');
  }
}

/* ------------------------------------------------------------------ godparenthood: your godchildren */

/** Asked to stand godparent (a brother's or sister's baby, or a friend's). */
function askGodparent(ctx, parent, childGender) {
  const { state } = ctx;
  if (!parent || pending(state, 'guardianship.godparent') || state.character.age < 16) return;
  const ways = godparentWays(state, { secular: !state.community?.faith });
  if (!ways || ways.kind === 'sandek' && childGender !== 'male') return;
  if (G(state).godchildren.length >= 5) return;
  const rel = parent.relation === 'sibling' ? `Your ${word(parent)} ${parent.firstName}` : `Your friend ${parent.firstName}`;
  const role = gpWord(ways, state.character.gender);
  const name = randomName(rngOf(state, 31), childGender).firstName;
  ctx.prompt({
    type: 'guardianship.godparent', icon: '🕯️', title: ways.kind === 'sandek' ? 'Be the Sandek?' : `Be ${name}'s ${role[0].toUpperCase()}${role.slice(1)}?`,
    text: `${rel} has a new baby, ${name}, and asks you to stand as ${role} at ${ways.rite}.${ways.kind === 'compadrazgo' ? ' You and the parents will be compadres for life, and you will be expected to help.' : ways.kind === 'orthodox' ? ' It is a tie between the two families.' : ''}`,
    options: [
      { id: 'yes', label: '🕯️ Yes, gladly', hint: 'Presents, a sponsor later, and a duty if the worst happens' },
      { id: 'no', label: '🙏 Ask them to find someone else', hint: 'They\'ll be hurt' },
    ],
    data: { parentId: parent.id, name, gender: childGender, kind: ways.kind },
  });
}

function godchildYear(ctx, rng) {
  const { state } = ctx;
  for (const k of G(state).godchildren) {
    const a = state.character.age - k.bornAge;
    if (a > 25 || k.inYourCare) continue;
    if (a === confirmationAge(k.kind) && !k.confirmed) {
      k.confirmed = true;
      ctx.log(`You stood sponsor at ${k.name}'s confirmation, your godchild, now ${a}.`, '🕊️', 'good');
      return;
    }
    if (k.kind === 'compadrazgo' && a >= 5 && a <= 16 && rng.chance(0.1)) {
      const parent = byId(state, k.parentId);
      ctx.spend(ctx.today(400), `School things for your godchild ${k.name}`, { allowDebt: true });
      if (parent) parent.relationship = clampRel(parent.relationship + 4);
      ctx.log(`Your compadre${parent ? ` ${parent.firstName}` : ''} came to you for ${k.name}'s school uniform and books. A padrino doesn't say no.`, '🎒', 'info');
      return;
    }
    if (a >= 1 && a <= 18 && rng.chance(0.15)) {
      ctx.spend(ctx.today(60), `A present for your godchild ${k.name}`, { allowDebt: true });
      return;
    }
  }
}

/** A godchild's parent dies while the child is young: will you take them in? */
function godchildOrphaned(ctx, person) {
  const { state } = ctx;
  for (const k of G(state).godchildren) {
    if (k.parentId !== person.id || k.inYourCare) continue;
    const a = state.character.age - k.bornAge;
    if (a >= 16 || state.character.age < 21) continue;
    ctx.prompt({
      type: 'guardianship.godchildIn', icon: '🏠', title: `${k.name} Has Lost a Parent`,
      text: `${person.firstName} has died, and your godchild ${k.name} is ${a}. The family is asking what you, as godparent, will do.${yearNow(state) < 1950 ? ' A godparent has no duty in law; everyone knows the duty all the same.' : ''}`,
      options: [
        { id: 'take', label: `🏠 Take ${k.name} in`, hint: 'A child in your home until they are grown' },
        { id: 'help', label: '💌 Help the family from afar', hint: `≈$${ctx.today(3000).toLocaleString()}` },
        { id: 'no', label: '🚪 Leave it to the relatives' },
      ],
      data: { name: k.name, gender: k.gender, age: a, parentId: person.id },
    });
    return;
  }
}

/* ------------------------------------------------------------------ orphaned as a child */

/** A relative or godparent who takes you in, as a person in your family. */
function guardianPerson(ctx, kind, from = null) {
  const { state, rng } = ctx;
  const age = state.character.age;
  if (kind === 'grandparent') return makePerson(ctx, { relation: 'grandparent', gender: rng.pick(['female', 'female', 'male']), age: age + rng.int(45, 62), lastName: state.character.lastName, relationship: rng.int(60, 85), guardian: true, retired: true });
  if (kind === 'aunt') {
    const gender = rng.chance(0.65) ? 'female' : 'male';
    return makePerson(ctx, { relation: gender === 'female' ? 'aunt' : 'uncle', gender, age: age + rng.int(25, 45), lastName: gender === 'male' ? state.character.lastName : undefined, relationship: rng.int(45, 75), guardian: true });
  }
  if (kind === 'named' || kind === 'godparent') {
    // Their age now: from the year they were born (carried over from a parent's will), or the gap to you.
    const theirs = from.bornYear != null ? yearNow(state) - from.bornYear : age + (from.ageGap ?? rng.int(20, 35));
    const p = makePerson(ctx, { relation: 'guardian', gender: from.gender, age: Math.max(21, theirs), lastName: from.lastName, relationship: rng.int(55, 80), role: kind });
    p.firstName = from.firstName;
    return p;
  }
  const inst = from;
  return makePerson(ctx, { relation: 'guardian', gender: inst.kind === 'foster' || inst.kind === 'assistance' ? 'female' : rng.pick(['female', 'male']), age: age + rng.int(30, 50), relationship: rng.int(25, 50), role: inst.kind, institution: inst.label, leavesAt: inst.leaves });
}

/** Who takes you in: the will, a godparent, family, or the institution of the day. */
function placeOrphan(ctx, opts = {}) {
  const { state, rng } = ctx;
  const g = G(state);
  const age = state.character.age;
  const y = yearNow(state);
  const y0 = yearNow(state);
  const ok = (p) => p && (p.bornYear == null || y0 - p.bornYear < 80);
  const named = ok(g.inherited?.named) ? g.inherited.named : null;
  const gp = ok(g.inherited?.godparent) ? g.inherited.godparent : godparentsOf(state).find((p) => p.age < 75);
  const adultSib = siblings(state).filter((p) => ageOf(state, p) >= (y < 1920 ? 16 : 18)).sort((a, b) => ageOf(state, b) - ageOf(state, a))[0];
  const christian = ['catholic', 'compadrazgo', 'orthodox'].includes(g.ways);
  let by = null;
  let who = null;
  if (named) { by = 'named'; who = guardianPerson(ctx, 'named', named); }
  else if (gp && !opts.noGodparent && rng.chance(christian ? 0.4 : 0.15)) { by = 'godparent'; who = guardianPerson(ctx, 'godparent', gp); }
  else if (adultSib && rng.chance(0.55)) { by = 'sibling'; who = adultSib; adultSib.guardian = true; }
  // Approximation: the odds a grandparent is alive and able, rising with life expectancy.
  else if (rng.chance(y < 1900 ? 0.3 : y < 1950 ? 0.45 : 0.6)) { by = 'grandparent'; who = guardianPerson(ctx, 'grandparent'); }
  else if (state.people.wealth !== 'low' || rng.chance(y < 1950 ? 0.55 : 0.65)) { by = 'aunt'; who = guardianPerson(ctx, 'aunt'); }
  const inst = institutionFor(state);
  if (!by) { by = 'institution'; who = guardianPerson(ctx, 'institution', inst); }
  if (who && !state.people.list.includes(who)) state.people.list.push(who);
  g.seen.siblingsAsked = true;
  if (g.orphaned && by !== 'institution') ctx.log('Once again you had to be found a home.', '🧳', 'warn');
  g.orphaned = { year: y, age, by, kind: by === 'institution' ? inst.kind : by, label: by === 'institution' ? inst.label : null, guardianId: who?.id ?? null };
  const godWord = (p) => gpWord(godparentWays(state) ?? { godfather: 'godfather', godmother: 'godmother' }, p.gender);
  const lines = {
    named: `Your parent's will named ${who.firstName} ${who.lastName} as your guardian, and ${who.gender === 'female' ? 'she' : 'he'} came for you after the funeral.`,
    godparent: `Your ${who ? godWord(who) : 'godparent'} ${who.firstName} ${who.lastName} took you in. "I promised at the font," ${who.gender === 'female' ? 'she' : 'he'} said.`,
    sibling: `Your ${who ? word(who) : 'sibling'} ${who.firstName}, ${who ? ageOf(state, who) : ''}, kept the family together and became your guardian${who.gender === 'female' && y < 1960 ? ': everyone calls her "the little mother" now' : ''}.`,
    grandparent: `Your ${who.gender === 'female' ? 'grandmother' : 'grandfather'} ${who.firstName} took you in. You sleep in your ${who.gender === 'female' ? 'mother' : 'father'}'s old room.`,
    aunt: `Your ${who.relation} ${who.firstName} took you in${state.people.wealth === 'low' ? ', with a houseful of cousins and not enough to go round' : ''}.`,
    institution: inst.text,
  };
  ctx.log(lines[by], by === 'institution' ? '🏚️' : '🏠', by === 'institution' ? 'bad' : 'milestone');
  if (by === 'institution') {
    state.people.wealth = 'low';
    ctx.stat('happiness', inst.harsh ? -12 : -7);
    if (inst.harsh) { ctx.stat('health', -4); ctx.stat('smarts', -3); }
    // The orphan trains, 1854–1929: placed out with a farm family out west. Approximation: most riders came from New York and Boston; here any American orphanage child.
    if (inst.train && age >= 4 && age <= 14 && rng.chance(0.35)) {
      const n = randomName(rng, 'male');
      who.role = 'farm';
      who.lastName = n.lastName;
      who.firstName = n.firstName;
      who.institution = 'a farm family, placed out';
      who.leavesAt = 18;
      g.orphaned.kind = 'train';
      g.orphaned.label = 'an orphan train';
      ctx.log(`The Children's Aid Society put you on an orphan train west. On a station platform in ${rng.pick(['Iowa', 'Kansas', 'Missouri', 'Nebraska', 'Michigan', 'Illinois'])} the farmer ${n.firstName} ${n.lastName} looked you over and took you home: placed out, not adopted, and expected to work.`, '🚂', 'milestone');
    }
    if (inst.barnardo && rng.chance(0.4)) {
      g.orphaned.label = 'a Dr Barnardo\'s Home';
      who.institution = g.orphaned.label;
      ctx.log('A Dr Barnardo\'s Home took you in from the workhouse: "No destitute child ever refused admission."', '🏠', 'info');
    }
  }
  const court = courtFor(state, cc(state) === 'US' ? stateIdOf(state) : null);
  if (court && (state.people.wealth !== 'low' || by === 'named')) ctx.log(court, '⚖️', 'info');
  // Brothers and sisters: together, or split up among relatives (or other homes, other trains).
  const young = minorSiblings(state).filter((p) => !p.guardian);
  const splitOdds = by === 'institution' ? 0.75 : by === 'sibling' ? 0.1 : y < 1950 ? 0.4 : 0.25;
  if (young.length && !opts.siblingsDone && rng.chance(splitOdds)) {
    g.split = true;
    for (const s of young) { s.splitFrom = y; s.relationship = clampRel(s.relationship - 12); }
    const one = young[0];
    const abroad = inst.barnardo && by === 'institution' && y >= 1869 && y < 1940 && rng.chance(0.3);
    if (abroad) { g.siblingAbroad = true; one.relationship = clampRel(one.relationship - 10); }
    ctx.log(abroad ? `Your ${word(one)} ${one.firstName} was sent to Canada as a "Home Child", to work on a farm. You were not told until afterwards.` : young.length > 1 ? 'The family was split up: your brothers and sisters went to different relatives. You see them at Christmas, if then.' : `Your ${word(one)} ${one.firstName} went to live with other relatives. You see each other when you can.`, '💔', 'bad');
  }
  const ben = orphanBenefit(state);
  if (ben) ctx.log(`${ben[0]} will be paid for you until you are grown.`, '📄', 'info');
}

/** Orphaned at 13–17 (or older) with younger brothers and sisters: keep them together yourself? */
function offerKeepTogether(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  const young = minorSiblings(state).filter((p) => ageOf(state, p) < age);
  const inst = institutionFor(state);
  const minor = age < 18;
  ctx.prompt({
    type: 'guardianship.together', icon: '🏠', title: minor ? 'Keep the Family Together?' : 'Your Brothers and Sisters',
    text: minor
      ? `Your parents are gone. You are ${age}, the eldest at home, with ${young.map((p) => `${p.firstName} (${ageOf(state, p)})`).join(', ')} to think of. ${yearNow(state) < 1950 ? 'You could keep house and earn, and keep the little ones out of the institution.' : 'The social worker says it can be done, if you can show you can manage.'}`
      : `Your parents are gone, and ${young.map((p) => `${p.firstName} (${ageOf(state, p)})`).join(', ')} still ${young.length > 1 ? 'need' : 'needs'} raising. ${yearNow(state) >= 1960 ? 'You can apply to the court for guardianship: kinship care.' : 'Someone must take them.'}`,
    options: [
      { id: 'together', label: minor ? '🏠 Keep them together yourself' : '🏠 Take them in and raise them', hint: minor ? 'Leave school and work; a hard few years' : `≈$${ctx.today(2500 * young.length).toLocaleString()} a year each year, and your evenings`, tone: 'primary' },
      { id: 'relatives', label: '👪 Ask the relatives to take them', hint: 'The family may be split up' },
      ...(minor && inst.kind !== 'foster' ? [{ id: 'institution', label: `🏚️ Let ${inst.label} take the little ones`, hint: 'You go into work or service' }] : []),
      ...(!minor && inst.kind === 'foster' ? [{ id: 'foster', label: '📋 Let them go into foster care' }] : []),
    ],
    data: { ids: young.map((p) => p.id) },
  });
}

/* ------------------------------------------------------------------ keeping the family */

function caringYear(ctx, rng) {
  const { state } = ctx;
  const g = G(state);
  const c = g.caring;
  const kids = c.ids.map((id) => byId(state, id)).filter((p) => p?.alive && ageOf(state, p) < 18);
  if (!kids.length) {
    const raised = c.ids.map((id) => byId(state, id)).filter((p) => p?.alive);
    for (const p of raised) {
      p.raisedByYou = true;
      p.relationship = clampRel(p.relationship + 10);
      rememberOn(state, p, 'raised', 'good', 'You raised them after your parents died.');
    }
    g.raised = [...new Set([...(g.raised ?? []), ...raised.map((p) => p.id)])];
    ctx.log(raised.length ? `${raised.map((p) => p.firstName).join(' and ')} ${raised.length > 1 ? 'are' : 'is'} grown. You kept the family together for ${state.character.age - c.since} years.` : 'There is no one left at home to raise.', '🫶', 'milestone');
    ctx.stat('happiness', 6);
    g.caring = null;
    return;
  }
  ctx.spend(ctx.today(2500 * kids.length), `Keeping ${kids.length > 1 ? 'your brothers and sisters' : kids[0].firstName}`, { allowDebt: true });
  if (state.character.age < 18 && !state.career?.job) ctx.earn(ctx.today(3000 + 2500 * kids.length), 'Wages: keeping the family', { informal: true });
  const ben = orphanBenefit(state);
  if (ben) ctx.earn(ctx.today(ben[1] * kids.length), ben[0], { informal: true });
  ctx.stat('stress', 3);
  for (const p of kids) p.relationship = clampRel(p.relationship + 3);
  if (rng.chance(0.3)) {
    const p = rng.pick(kids);
    ctx.log(rng.pick([
      `${p.firstName} needed new shoes again. You went without.`,
      `You sat up with ${p.firstName} through a fever, then went to work.`,
      `${p.firstName}'s teacher sent a note home addressed to "the parent". You signed it.`,
      `You did ${p.firstName}'s hair for school and burnt the porridge. Nobody complained.`,
    ]), '🏠', 'info');
  }
}

function laterYears(ctx, rng) {
  const { state } = ctx;
  const g = G(state);
  const age = state.character.age;
  // Those you raised, and the one who raised you, stay close.
  for (const p of living(state)) {
    if ((p.raisedByYou || p.raisedYou) && p.relationship < 60) p.relationship = clampRel(p.relationship + 3);
  }
  const raised = (g.raised ?? []).map((id) => byId(state, id)).filter((p) => p?.alive);
  if (raised.length && age >= 55 && age <= 75 && rng.chance(0.08) && once(state, 'littleMother')) {
    const p = rng.pick(raised);
    const mum = state.character.gender === 'female';
    ctx.log(mum ? `${p.firstName} still calls you "our little mother" when there's drink taken. ${p.gender === 'female' ? 'She' : 'He'} named a daughter after you.` : `At ${p.firstName}'s ${rng.pick(['retirement', 'sixtieth', 'grandchild\'s christening'])}, ${p.gender === 'female' ? 'she' : 'he'} said you were the one who kept them all together. You had to go outside for a minute.`, '🫶', 'good');
  }
  if (g.caring?.leftSchool && age === 35 && once(state, 'neverBack')) ctx.log('You never did go back to school. You read everything your brothers and sisters brought home, though.', '📚', 'muted');
  // Split up as children: finding each other again.
  for (const p of siblings(state)) {
    if (p.splitFrom && !p.reunited && age >= 20 && rng.chance(0.06)) {
      p.reunited = true;
      p.relationship = clampRel(p.relationship + 15);
      return void ctx.log(`You and ${p.firstName}, split up as children, sat in a kitchen and talked until morning about the years apart.`, '💞', 'good');
    }
  }
  // Leaving the home, or the guardian's house, when you're grown.
  const gd = guardianOf(state);
  if (gd && age >= (gd.leavesAt ?? 18)) {
    if (gd.relation === 'guardian' && gd.institution) {
      state.people.list = state.people.list.filter((p) => p.id !== gd.id);
      if (g.orphaned) g.orphaned.leftCare = true;
      ctx.log(gd.role === 'foster' ? 'You aged out of foster care at 18: a bin bag of belongings and a leaflet about housing.' : gd.role === 'farm' ? 'You are grown. You left the farm family that took you off the train, with a suit and a few dollars.' : (gd.leavesAt ?? 18) <= 14 ? `At ${age} you were sent out of ${gd.institution} into ${state.character.gender === 'female' ? 'domestic service' : 'an apprenticeship'}.` : `You left ${gd.institution} at ${age}, with a reference and a suitcase.`, '🧳', 'milestone');
    } else {
      if (g.orphaned) g.orphaned.leftCare = true;
      gd.guardian = false;
      gd.raisedYou = true;
      if (gd.relation === 'guardian') gd.relation = 'friend';
      rememberOn(state, gd, 'raisedMe', 'good', 'They raised you after your parents died.');
    }
  }
  if (g.orphaned?.by === 'institution') {
    for (const [id, c, from, text] of APOLOGIES) {
      if (cc(state) !== c || yearNow(state) < from || (id === 'gb2010' && !g.siblingAbroad) || !once(state, id)) continue;
      ctx.log(text, '🕊️', 'milestone');
    }
    if (g.orphaned.kind === 'leagan' && yearNow(state) >= 1990 && once(state, 'ro1990')) ctx.log('After Ceaușescu fell, the cameras came into the orphanages. The world saw what you had lived.', '📺', 'milestone');
  }
}

/* ------------------------------------------------------------------ the year */

export function guardianshipYear(ctx) {
  const { state } = ctx;
  if (!state.people?.list || !state.character.alive) return;
  const g = G(state);
  const rng = rngOf(state);
  const age = state.character.age;
  if (!g.seen.christened && age <= 1 && state.era && !state.royal) { g.seen.christened = true; christening(ctx); }
  // Orphaned this year (or arrived orphaned, as a young heir).
  const needsHome = !g.orphaned || (!g.orphaned.leftCare && g.orphaned.by !== 'self');
  if (age < 18 && noParent(state) && needsHome && !g.caring && !guardianOf(state) && !pending(state, 'guardianship.together')) {
    const younger = minorSiblings(state).filter((p) => ageOf(state, p) < age);
    const adultSib = siblings(state).some((p) => ageOf(state, p) >= 18);
    if (younger.length && age >= headOfHouseAge(state) && !adultSib && !g.inherited?.named) offerKeepTogether(ctx);
    else placeOrphan(ctx);
  } else if (age >= 18 && noParent(state) && !g.seen.siblingsAsked && minorSiblings(state).some((p) => !p.guardian) && !siblings(state).some((p) => p.guardian)) {
    g.seen.siblingsAsked = true;
    offerKeepTogether(ctx);
  }
  if (g.caring) caringYear(ctx, rng);
  // An orphan's pension while you're in someone else's care.
  if (g.orphaned && age < 18 && !g.caring) { const ben = orphanBenefit(state); if (ben && g.orphaned.by !== 'institution') ctx.earn(ctx.today(Math.round(ben[1] / 3)), ben[0], { informal: true }); }
  godparentYear(ctx, rng);
  godchildYear(ctx, rng);
  laterYears(ctx, rng);
  // A friend asks you to stand godparent (siblings ask through Siblinghood.js).
  if (age >= 20 && age <= 50 && rng.chance(0.03)) {
    const f = living(state).filter((p) => p.relation === 'friend' && (p.relationship ?? 0) >= 55 && ageOf(state, p) >= 20 && ageOf(state, p) <= 45);
    if (f.length) askGodparent(ctx, rng.pick(f), rng.pick(['male', 'female']));
  }
  // The Guardianship of Infants Act 1925: an English mother's equal say over her children.
  if (cc(state) === 'GB' && yearNow(state) >= 1925 && yearNow(state) <= 1927 && state.character.gender === 'female' && livingChildren(state).some((k) => ageOf(state, k) < 21) && once(state, 'gia1925')) {
    ctx.log('The Guardianship of Infants Act 1925: for the first time a mother has the same say as the father over her children\'s upbringing.', '⚖️', 'info');
  }
}

/** Your father dies while you're a child in Victorian England: who is your guardian in law? */
function fatherDied(ctx, person) {
  const { state } = ctx;
  if (person.relation !== 'father' || state.character.age >= 21 || !['GB', 'IE'].includes(cc(state))) return;
  const mother = parentsOf(state).find((p) => p.relation === 'mother' && p.alive);
  if (!mother || state.people.wealth === 'low') return;
  const y = yearNow(state);
  if (y < 1886) ctx.log(`Your father's will named his brother your guardian. In law your mother ${mother.firstName} has no right to you at all; she keeps you only because your uncle allows it.`, '⚖️', 'warn');
  else if (y < 1926) ctx.log(`Under the Guardianship of Infants Act 1886 your mother ${mother.firstName} became your guardian, jointly with the uncle your father's will named.`, '⚖️', 'info');
}

/* ------------------------------------------------------------------ actions and choices */

export const GuardianshipActions = {
  /** Name a guardian for your children in your will. */
  name(ctx, id) {
    const { state } = ctx;
    const p = guardianCandidates(state).find((x) => x.id === id);
    if (!p) return ctx.toast('They can\'t be named', 'warn');
    if (!livingChildren(state).some((k) => ageOf(state, k) < 18)) return ctx.toast('No children under 18', 'warn');
    if (!ctx.spend(ctx.today(150), 'Naming a guardian in your will')) return ctx.toast('You can\'t afford the solicitor', 'warn');
    G(state).named = { firstName: p.firstName, lastName: p.lastName, gender: p.gender, bornYear: yearNow(state) - ageOf(state, p), kin: p.relation };
    p.relationship = clampRel(p.relationship + 3);
    ctx.log(`Your will now names ${p.firstName} ${p.lastName} as guardian of your children, should anything happen to you.`, '📜', 'info');
  },
};

export const GuardianshipResolvers = {
  godparent(ctx, data, optionId) {
    const { state } = ctx;
    const parent = byId(state, data.parentId);
    if (optionId !== 'yes') {
      if (parent) parent.relationship = clampRel(parent.relationship - 4);
      return void ctx.log(`You asked ${parent?.firstName ?? 'them'} to find someone else to stand for ${data.name}.`, '🙏', 'muted');
    }
    G(state).godchildren.push({ name: data.name, gender: data.gender, parentId: data.parentId, parentName: parent?.firstName ?? '', bornAge: state.character.age, kind: data.kind });
    if (parent) parent.relationship = clampRel(parent.relationship + (data.kind === 'compadrazgo' ? 10 : 6));
    ctx.stat('happiness', 3);
    ctx.log(data.kind === 'sandek' ? `You held ${data.name} on your knees at the brit milah. An honour.` : `You stood for ${data.name} at the font and promised to see ${data.gender === 'female' ? 'her' : 'him'} right.${data.kind === 'compadrazgo' ? ` You and ${parent?.firstName ?? 'the parents'} are compadres now.` : ''}`, '🕯️', 'good');
  },
  godchildIn(ctx, data, optionId) {
    const { state, rng } = ctx;
    const k = G(state).godchildren.find((x) => x.parentId === data.parentId && x.name === data.name);
    if (optionId === 'take') {
      const kid = { id: rng.id('per_'), firstName: data.name, lastName: byId(state, data.parentId)?.lastName ?? state.character.lastName, gender: data.gender, relation: 'child', ageOffset: -data.age, relationship: 55, alive: true, income: 0, careerIncome: 0, nationality: cc(state), custody: 'you', ward: true };
      state.people.list.push(kid);
      if (k) k.inYourCare = true;
      ctx.stat('stress', 4);
      return void ctx.log(`You brought ${data.name} home. The first night ${data.gender === 'female' ? 'she' : 'he'} didn't speak; the second, ${data.gender === 'female' ? 'she' : 'he'} didn't stop.`, '🏠', 'milestone');
    }
    if (optionId === 'help') {
      ctx.spend(ctx.today(3000), `For your godchild ${data.name}`, { allowDebt: true });
      return void ctx.log(`You sent money for ${data.name}, and you write every month.`, '💌', 'good');
    }
    ctx.log(`The relatives took ${data.name}. You send a card at Christmas.`, '🚪', 'muted');
  },
  together(ctx, data, optionId) {
    const { state, rng } = ctx;
    const g = G(state);
    const kids = (data.ids ?? []).map((id) => byId(state, id)).filter((p) => p?.alive);
    const age = state.character.age;
    const minor = age < 18;
    if (optionId === 'together') {
      g.caring = { ids: kids.map((p) => p.id), since: age, minor, leftSchool: false };
      g.seen.siblingsAsked = true;
      if (minor) g.orphaned = { year: yearNow(state), age, by: 'self', kind: 'self', label: null };
      const k = state.k12;
      if (minor && k && !k.done && (age < 16 || yearNow(state) < 1950)) { k.dropout = true; g.caring.leftSchool = true; }
      for (const p of kids) p.relationship = clampRel(p.relationship + 8);
      ctx.stat('stress', 8);
      return void ctx.log(minor ? `You ${g.caring.leftSchool ? 'left school, ' : ''}found work and kept house. ${kids.map((p) => p.firstName).join(' and ')} stayed with you. The neighbours brought soup and then stopped.` : `You went to court and were made guardian of ${kids.map((p) => p.firstName).join(' and ')}. They moved in with you.`, '🏠', 'milestone');
    }
    for (const p of kids) { p.splitFrom = yearNow(state); p.relationship = clampRel(p.relationship - (optionId === 'relatives' ? 6 : 14)); }
    g.split = kids.length > 0;
    if (optionId === 'institution' || optionId === 'foster') {
      const inst = institutionFor(state);
      ctx.stat('happiness', -8);
      ctx.log(optionId === 'foster' ? `${kids.map((p) => p.firstName).join(' and ')} went into foster care. You visit on Sundays.` : `${kids.map((p) => p.firstName).join(' and ')} went into ${inst.label}. You went into work. You visit when they let you.`, '🏚️', 'bad');
    } else ctx.log(`The aunts and uncles divided ${kids.length > 1 ? 'the little ones' : kids[0]?.firstName ?? 'them'} between them${rng.chance(0.5) ? ', across three towns' : ''}.`, '👪', 'warn');
    if (minor && optionId === 'institution') {
      // You go out to work or into service, with no one keeping you.
      g.orphaned = { year: yearNow(state), age, by: 'service', kind: 'service', label: null, leftCare: true };
      return void ctx.log(state.character.gender === 'female' ? 'You went into service as a maid-of-all-work, living in.' : 'You went to work and lodged where you could.', '🧺', 'warn');
    }
    if (minor) placeOrphan(ctx, { siblingsDone: true });
  },
};

export const GuardianshipModule = {
  id: 'guardianship',
  order: 15.3,
  setup(engine) {
    engine.bus.on('people:died', ({ ctx, person }) => {
      if (!ctx || !person || !ctx.state.character.alive) return;
      fatherDied(ctx, person);
      godchildOrphaned(ctx, person);
    });
    engine.bus.on('people:godparentAsked', ({ ctx, parent, gender }) => { if (ctx) askGodparent(ctx, parent, gender ?? rngOf(ctx.state, 51).pick(['male', 'female'])); });
    // Your own baby's godparents: a grown brother or sister, or a close friend. Remembered if you die.
    engine.bus.on('people:born', ({ ctx, person }) => {
      if (!ctx?.state?.era || !person) return;
      const { state } = ctx;
      const ways = godparentWays(state);
      if (!ways || ways.kind === 'sandek') return;
      const pool = living(state).filter((p) => (p.relation === 'sibling' || (p.relation === 'friend' && (p.relationship ?? 0) >= 55)) && ageOf(state, p) >= 16);
      if (!pool.length) return;
      const gp = rngOf(state, 41).pick(pool);
      person.godparent = { firstName: gp.firstName, lastName: gp.lastName, gender: gp.gender, bornYear: yearNow(state) - ageOf(state, gp) };
      gp.relationship = clampRel(gp.relationship + 3);
      ctx.log(`${person.firstName}'s ${ways.rite.replace(/^the /, '')}: ${gp.relation === 'sibling' ? `your ${word(gp)} ` : ''}${gp.firstName} stood ${gpWord(ways, gp.gender)}.`, '⛪', 'info');
    });
  },
  onAgeUp(ctx) { guardianshipYear(ctx); },
  actions: GuardianshipActions,
  resolvers: GuardianshipResolvers,
};

