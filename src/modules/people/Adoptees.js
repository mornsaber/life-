/**
 * Adoption from the other side: being adopted, and giving a child up.
 *
 *   Your start    a few lives begin adopted, as their day did it: left at a foundling hospital
 *                 (London, Paris, Florence, Madrid, before 1900) and taken in by a family; sent
 *                 west on an orphan train by New York's Children's Aid Society (1854–1929); a
 *                 closed adoption with sealed records (the English-speaking world, 1920–1990),
 *                 often told late or found out by accident; adopted from abroad (AdoptionHistory.js);
 *                 or an open adoption, with cards from your birth mother (1990s on).
 *   The search    as an adult: an intermediary, a court petition, the original birth certificate
 *                 where the law opened it, and after 2012 a DNA test. She may be glad, or dead,
 *                 or unwilling.
 *   Baby scoop    an unmarried mother in the US to 1973, Britain to 1976, Canada and Australia to
 *                 1975, New Zealand to 1985 or Ireland to 1998 is pressed to sign her baby away.
 *                 In Ireland, the mother-and-baby homes, the boat to England, and the Magdalene
 *                 laundries (the last closed in 1996).
 *   Reunions      a child given up may look for you once grown, more often once records open
 *                 and DNA tests arrive; the apologies came late (Ireland 2013 and 2021, Australia 2013).
 *
 * state.adoptee = { kind, placedAge, from?, told, foundOutAge?, birth? } | null
 * state.adoptions = { relinquished: [{ id, firstName, gender, bornAge, year }], laundry?, seen: {} }
 */
import { Random } from '../../core/Random.js';
import { randomName, yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { parentsOf, partnerOf, spouseOf, byId, clampRel } from './People.js';
import { INTL_SOURCES, intlSourcesOpen, RECEIVING, babyScoop, recordsOpen, dnaEra } from './AdoptionHistory.js';
import { raiseAsSibling } from './FamilySecrets.js';

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 40507) ^ (state.character.age * 733 + 0x5d1)) >>> 0);
const local = (state, n) => Math.round(n * priceLevel(state));
const slice = (state) => (state.adoptions ??= { relinquished: [], seen: {} });
const ANGLO = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ'];
const FOUNDLING = {
  GB: 'the Foundling Hospital in London', FR: 'the Hospice des Enfants-Trouvés in Paris', IT: 'the foundling wheel of the Innocenti in Florence',
  ES: 'the Inclusa in Madrid', PT: 'the foundling wheel of the Misericórdia in Lisbon', BE: 'a foundling home', AT: 'the foundling house in Vienna', RU: 'the Moscow Foundling Home',
};
const TRAIN_STOPS = ['Iowa', 'Kansas', 'Missouri', 'Michigan', 'Illinois', 'Nebraska', 'Indiana', 'Ohio'];

export const KIND_LABEL = { foundling: 'a foundling, taken in', orphanTrain: 'an orphan-train child', closed: 'adopted (closed adoption)', intl: 'adopted from abroad', open: 'adopted (open adoption)' };

/** Roll how this life began (once, in the first year). Approximation: the odds are raised a little above history's so these lives turn up. */
function rollOrigin(state, rng) {
  const y0 = yearNow(state) - state.character.age;
  const c = cc(state);
  if (c === 'US' && y0 >= 1845 && y0 <= 1922 && rng.chance(0.006)) {
    const lo = Math.max(3, 1854 - y0);
    const hi = Math.min(11, 1929 - y0);
    if (lo <= hi) return { kind: 'orphanTrain', placedAge: rng.int(lo, hi), told: true };
  }
  if (FOUNDLING[c] && y0 < 1900 && rng.chance(0.015)) return { kind: 'foundling', placedAge: 5, told: true, institution: FOUNDLING[c] };
  if (ANGLO.includes(c) && y0 >= 1920 && y0 <= 1990 && rng.chance(0.02)) return { kind: 'closed', placedAge: 0, told: rng.chance(0.5) };
  const abroad = y0 >= 1955 ? intlSourcesOpen(state, y0) : [];
  if (abroad.length && rng.chance(0.004)) return { kind: 'intl', placedAge: rng.int(0, 3), from: rng.pick(abroad), told: true };
  if (RECEIVING.includes(c) && y0 > 1990 && rng.chance(0.01)) return { kind: 'open', placedAge: 0, told: true };
  return null;
}

function birthMother(state, rng, ageGap = rng.int(16, 30)) {
  const n = randomName(rng, 'female');
  return { firstName: n.firstName, lastName: n.lastName, ageOffset: ageGap, alive: true, status: 'unknown', bond: 0 };
}

/** Can you look for your birth family, and how likely is it to work? */
export function searchOdds(state) {
  const a = state.adoptee;
  if (!a || state.character.age < 18 || !a.told || a.birth?.status && a.birth.status !== 'unknown') return 0;
  let p = a.kind === 'foundling' || a.kind === 'orphanTrain' ? 0.03 : 0.12;
  if (a.kind !== 'intl' && recordsOpen(state)) p += 0.45;
  if (a.kind === 'intl' && yearNow(state) >= 1990) p += 0.15;
  if (dnaEra(state)) p += 0.35;
  return Math.min(0.9, p);
}
export const searchCost = (state) => (dnaEra(state) ? local(state, 150) : local(state, 1500));

function story(ctx, a) {
  const { state, rng } = ctx;
  const age = state.character.age;
  const surname = state.character.lastName;
  if (a.kind === 'orphanTrain') {
    if (age === 2) ctx.log('Your mother could not keep you. You live in a New York orphan asylum, one of hundreds of children in rows of iron cots.', '🏚️', 'info');
    if (age === a.placedAge) ctx.log(`The Children's Aid Society put you on an orphan train west. At a station in ${rng.pick(TRAIN_STOPS)} the farmers looked you over on the platform, and the ${surname}s took you home. You were "placed out", not adopted.`, '🚂', 'milestone');
  } else if (a.kind === 'foundling') {
    if (age === 1) ctx.log(`You were left as a newborn at ${a.institution}, with a token pinned to your blanket so your mother might one day claim you. She never came.`, '🧺', 'info');
    if (age === a.placedAge) ctx.log(`The ${surname}s took you in from the foundling home. Legally you are nobody's child; at home you are theirs.`, '🏠', 'milestone');
  } else if (a.kind === 'intl') {
    if (age === Math.max(1, a.placedAge)) ctx.log(`You were born in ${INTL_SOURCES[a.from]?.name ?? 'another country'} and came home to the ${surname}s from ${INTL_SOURCES[a.from]?.note ?? 'an orphanage'}.`, '✈️', 'milestone');
  } else if (a.kind === 'open') {
    if (age === 6) { a.birth ??= birthMother(state, rng); a.birth.status = 'contact'; a.birth.bond = 40; ctx.log(`A birthday card from ${a.birth.firstName}, your birth mother, as every year. Yours is an open adoption: you have always known.`, '💌', 'info'); }
  } else if (a.kind === 'closed') {
    if (a.told && age === 5) ctx.log('Your parents sat you down and told you: you were chosen. You were adopted as a baby.', '💛', 'info');
    if (!a.told && age >= 12 && rng.chance(age < 30 ? 0.07 : 0.03)) {
      a.told = true;
      a.foundOutAge = age;
      for (const p of parentsOf(state).filter((x) => x.alive)) p.relationship = clampRel((p.relationship ?? 60) - 10);
      ctx.stat('happiness', -6);
      ctx.log(rng.pick(['A cousin let it slip at a funeral: you were adopted. Your parents never told you.', 'Looking for your passport, you found the adoption order in a drawer. Everyone else had always known.', 'A doctor asking about family history: your mother went quiet, then told you. You were adopted.']), '📄', 'bad');
    }
  }
}

function reunite(ctx, rec) {
  const { state, rng } = ctx;
  const n = randomName(rng, rec.gender);
  const kid = { id: rng.id('per_'), firstName: rec.firstName ?? n.firstName, lastName: n.lastName, gender: rec.gender, relation: 'child', ageOffset: -rec.bornAge, relationship: 45, alive: true, income: 0, careerIncome: 0, nationality: cc(state), custody: 'ex', placedOut: true };
  state.people.list.push(kid);
  return kid;
}

export function adopteesTick(ctx) {
  const { state } = ctx;
  if (!state.people || !state.character.alive) return;
  const rng = sideRng(state);
  if (state.adoptee === undefined) {
    state.adoptee = state.era && state.character.age <= 1 ? rollOrigin(state, rng) : null;
    if (state.adoptee) for (const p of parentsOf(state)) p.adoptive = true;
  }
  const a = state.adoptee;
  if (a) story(ctx, a);
  // A birth mother you are in touch with grows old.
  if (a?.birth?.alive && a.birth.status !== 'unknown') {
    const her = state.character.age + a.birth.ageOffset;
    if (rng.chance(her < 65 ? 0.005 : her < 80 ? 0.04 : 0.15)) { a.birth.alive = false; if (a.birth.status === 'contact') ctx.log(`${a.birth.firstName}, your birth mother, died at ${her}.`, '🕯️', 'bad'); }
  }
  const s = state.adoptions;
  // A child you gave up comes looking.
  if (s?.relinquished?.length && !state.prompts.some((p) => p.type === 'adoptees.reunion')) {
    for (const rec of s.relinquished) {
      if (rec.found || state.character.age - rec.bornAge < 18) continue;
      const odds = recordsOpen(state) || dnaEra(state) ? 0.06 : 0.01;
      if (!rng.chance(odds)) continue;
      ctx.prompt({ type: 'adoptees.reunion', icon: '✉️', title: 'A Letter From the Agency', text: `The ${rec.gender === 'female' ? 'daughter' : 'son'} you gave up in ${rec.year} is ${state.character.age - rec.bornAge} now, and has asked to contact you.`, data: { id: rec.id }, options: [
        { id: 'meet', label: '🤝 Write back, and meet' },
        { id: 'decline', label: '🚪 Ask the agency to say no', hint: 'Some mothers never told anyone' },
      ] });
      break;
    }
  }
  // The apologies, to those they were owed.
  if (s) {
    const y = yearNow(state);
    const once = (id, ok, text) => { if (ok && !s.seen[id]) { s.seen[id] = true; ctx.log(text, '🕊️', 'milestone'); } };
    const gave = s.relinquished.length > 0;
    once('au2013', cc(state) === 'AU' && y >= 2013 && gave, 'In Parliament House, the Prime Minister made a national apology to the mothers and children of forced adoptions. You listened to it twice.');
    once('ie2013', cc(state) === 'IE' && y >= 2013 && s.laundry, 'The Taoiseach stood in the Dáil and apologised to the women of the Magdalene laundries. A redress scheme followed. It came very late.');
    once('ie2021', cc(state) === 'IE' && y >= 2021 && gave, 'The Commission of Investigation into Mother and Baby Homes reported, and the Taoiseach apologised to the mothers and their children.');
  }
}

export const AdopteesActions = {
  /** Look for your birth family. */
  search(ctx) {
    const { state, rng } = ctx;
    const odds = searchOdds(state);
    if (!odds) return ctx.toast('Nothing to search for', 'warn');
    if (yearlyCount(state, 'adoptees.search')) return ctx.toast('One search a year', 'warn');
    bumpYearly(state, 'adoptees.search');
    const cost = searchCost(state);
    if (!ctx.spend(cost, dnaEra(state) ? 'DNA test' : 'Adoption search intermediary')) return ctx.toast('You can\'t afford the search', 'warn');
    const a = state.adoptee;
    if (!rng.chance(odds)) return ctx.log(recordsOpen(state) || dnaEra(state) ? 'The trail went cold: a name on a certificate, an address long demolished.' : 'The records are sealed. The court refused to open them, and the agency would say only that your mother was "young and unmarried".', '📁', 'warn');
    a.birth = birthMother(state, rng);
    const her = state.character.age + a.birth.ageOffset;
    if (her > 95 || rng.chance(her < 60 ? 0.08 : her < 75 ? 0.3 : 0.6)) {
      a.birth.alive = false;
      a.birth.status = 'dead';
      return ctx.log(`You found her: ${a.birth.firstName} ${a.birth.lastName}. She had died some years before. A half-${rng.pick(['sister', 'brother'])} sent you the only photograph.`, '🕯️', 'bad');
    }
    ctx.prompt({ type: 'adoptees.found', icon: '🔎', title: 'You Found Her', text: `Your birth mother is ${a.birth.firstName} ${a.birth.lastName}, ${her}, living ${rng.pick(['two hundred miles away', 'in the next county', 'abroad', 'in the town where you were born'])}.`, options: [
      { id: 'letter', label: '✉️ Write a careful letter first' },
      { id: 'door', label: '🚪 Knock on her door' },
    ] });
  },
  /** Time with a birth mother you know. */
  visitBirth(ctx) {
    const { state } = ctx;
    const b = state.adoptee?.birth;
    if (!b?.alive || b.status !== 'contact') return;
    if (yearlyCount(state, 'adoptees.visit')) return ctx.toast('Once a year', 'warn');
    bumpYearly(state, 'adoptees.visit');
    b.bond = Math.min(100, (b.bond ?? 30) + 10);
    ctx.stat('happiness', 2);
    ctx.log(`You spent a weekend with ${b.firstName}. You have her hands, and her laugh.`, '🫶', 'good');
  },
};

export const AdopteesResolvers = {
  found(ctx, _d, optionId) {
    const { state, rng } = ctx;
    const b = state.adoptee?.birth;
    if (!b) return;
    if (rng.chance(optionId === 'letter' ? 0.75 : 0.55)) {
      b.status = 'contact';
      b.bond = 35;
      ctx.stat('happiness', 10);
      return ctx.log(`${b.firstName} wrote back within a week. "I have thought about you every day." You met in a café and talked for six hours.`, '💞', 'milestone');
    }
    b.status = 'refused';
    ctx.stat('happiness', -8);
    return ctx.log(`${b.firstName} ${optionId === 'door' ? 'closed the door' : 'sent one line back'}: her husband and children have never known about you. Please don't contact her again.`, '🚪', 'bad');
  },
  reunion(ctx, data, optionId) {
    const { state } = ctx;
    const rec = state.adoptions?.relinquished.find((r) => r.id === data.id);
    if (!rec) return;
    rec.found = true;
    if (optionId !== 'meet') return ctx.log('You asked the agency to say no. You did not sleep that night.', '🚪', 'warn');
    const kid = reunite(ctx, rec);
    ctx.stat('happiness', 12);
    ctx.log(`You met ${kid.firstName} ${kid.lastName}, the baby you were made to give up in ${rec.year}. They had your eyes.`, '💞', 'milestone');
  },
  scoop(ctx, data, optionId) {
    const { state, rng } = ctx;
    const child = byId(state, data.childId);
    if (!child) return;
    const s = slice(state);
    const ie = cc(state) === 'IE';
    const y = yearNow(state);
    const family = parentsOf(state).filter((p) => p.alive);
    const giveUp = (text) => {
      state.people.list = state.people.list.filter((p) => p.id !== child.id);
      s.relinquished.push({ id: child.id, firstName: null, gender: child.gender, bornAge: state.character.age, year: y });
      ctx.stat('happiness', -14);
      ctx.stat('stress', 8);
      ctx.log(text, '🍂', 'bad');
    };
    if (optionId === 'sign') return giveUp(ie ? 'The nuns at the mother-and-baby home took the baby when it was a year old. You worked in the laundry for your keep until then, and left with nothing to show you had been a mother.' : 'You signed the papers. They took the baby before you could hold it, and told you to go home and forget. The records were sealed.');
    if (optionId === 'family') return raiseAsSibling(ctx, child);
    if (optionId === 'marry') {
      const p = partnerOf(state);
      if (p) { p.relation = 'spouse'; p.since = state.character.age; child.otherParentId = p.id; }
      return ctx.log('A quick wedding, a loose dress, and a baby "born early". Nobody said anything to your face.', '💍', 'info');
    }
    if (optionId === 'england') {
      ctx.spend(local(state, 600), 'The boat to England', { allowDebt: true });
      for (const p of family) p.relationship = clampRel((p.relationship ?? 60) - 5);
      return ctx.log('You took the boat to England and had the baby in a London hospital. You stayed, and found work. At home, they said you had "gone to an aunt".', '⛴️', 'info');
    }
    for (const p of family) p.relationship = clampRel((p.relationship ?? 60) - 15);
    ctx.stat('stress', 8);
    if (ie && y <= 1970 && rng.chance(0.2)) {
      s.laundry = true;
      ctx.stat('health', -5);
      return giveUp('Your father and the parish priest had you sent to a Magdalene laundry. The baby was taken for adoption. You washed sheets, unpaid, behind locked doors for two years before an aunt got you out.');
    }
    ctx.log('You kept the baby. Your father would not speak your name; the neighbours crossed the street. You raised your child anyway.', '👶', 'warn');
  },
};

export const AdopteesModule = {
  id: 'adoptees',
  order: 9.75,
  setup(engine) {
    engine.bus.on('people:born', ({ ctx, person, adopted }) => {
      const { state } = ctx;
      const e = state.people.expecting;
      // A child adopted from abroad keeps where they were born.
      if (adopted && e?.from) { person.bornIn = e.from; return; }
      // An unmarried mother in the baby-scoop years.
      if (adopted || e?.via || state.character.gender !== 'female' || spouseOf(state) || !state.era || !babyScoop(state)) return;
      if (state.prompts.some((p) => p.type === 'adoptees.scoop')) return;
      const ie = cc(state) === 'IE';
      const p = partnerOf(state);
      ctx.prompt({ type: 'adoptees.scoop', icon: '🏚️', title: ie ? 'The Mother-and-Baby Home' : 'Sign the Papers', text: ie ? 'Unmarried and pregnant in Ireland: the priest, your parents and the nuns all say the same thing. The baby should go to a good Catholic family.' : 'Unmarried, with a baby: the social worker, the matron and your own mother say the same thing. Give the baby to a married couple. Sign, and get on with your life.', data: { childId: person.id }, options: [
        { id: 'sign', label: '🖊️ Sign the consent', tone: 'danger' },
        ...(p ? [{ id: 'marry', label: `💍 Marry ${p.firstName}, quickly` }] : []),
        ...(state.character.age <= 21 && parentsOf(state).some((m) => m.relation === 'mother' && m.alive) ? [{ id: 'family', label: '🤫 Let your mother raise it as her own' }] : []),
        ...(ie ? [{ id: 'england', label: '⛴️ Take the boat to England', hint: `≈$${local(state, 600).toLocaleString()}` }] : []),
        { id: 'keep', label: '👶 Keep the baby, whatever they say', hint: 'Your family will take it hard' },
      ] });
    });
  },
  onAgeUp: adopteesTick,
  actions: AdopteesActions,
  resolvers: AdopteesResolvers,
};
