/**
 * Love and loss in their day: how you court, how you marry and how you bury your dead, by era,
 * country and faith (the tables are people/LoveCustoms.js).
 *
 *   Courting   once each, while single: a young man calling with his card (the English-speaking
 *              world, 1820–1914), the dance card at a ball, going steady (America 1945–62), the
 *              Saturday dance hall (Britain and the dominions 1919–60), the sexual revolution
 *              (1965–75), a lonely-hearts advertisement (1870–2005), computer dating (America
 *              1965, Britain 1966), the apps (Grindr 2009, Tinder 2012/13); an omiai in Japan
 *              (1946–95), a shadchan for Orthodox Jews, the matrimonial columns in South Asia.
 *   Who may    a couple across the colour line under a race law is stared at and worse; the
 *   marry      year the law goes (Loving v. Virginia 1967, South Africa 1985) you're told; and
 *              the year two men or two women may marry, if that's you.
 *   Weddings   when you marry: the rite of your faith, the white dress or not, civil marriage,
 *              and the money that passes (mahr, bride price, dowry where it is banned or not).
 *   Funerals   when a spouse or child dies you bury them as the time allows (Victorian pomp or
 *              the parish, burial or cremation once lawful, the rites of your faith); for every
 *              close death you keep the mourning of your day (widow's weeds, shiva, iddah…).
 *
 * state.loveLoss = { seen: {}, mourning: { name, relation, until } | null, banned: personId | null }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { partnerOf, byId } from './People.js';
import { makePerson } from './PeopleEngine.js';
import { mixedMarriageBlock } from '../legal/Rights.js';
import { statuteIn, SAME_SEX_MARRIAGE } from '../politics/StatuteBook.js';
import { randomName } from '../../core/State.js';
import {
  cc, ANGLO, WESTERN, SOUTH_ASIA, faithGroup, appsFrom, weddingRite, civilMarriageNote, marriageMoney, bridePriceSum, bridePriceInCattle, mourningFor, funeralOptions, cremationAllowed,
} from './LoveCustoms.js';

const ll = (state) => (state.loveLoss ??= { seen: {}, mourning: null, banned: null });
const once = (state, id) => { const s = ll(state).seen; if (s[id]) return false; s[id] = true; return true; };
const sideRng = (state, salt) => new Random((((state.world?.seed ?? 1) * 7919 + state.character.age * 613 + salt) >>> 0));
const CLOSE = ['spouse', 'child', 'mother', 'father', 'sibling'];
const REL_WORD = { spouse: (p) => (p.gender === 'female' ? 'wife' : 'husband'), child: (p) => (p.gender === 'female' ? 'daughter' : 'son'), mother: () => 'mother', father: () => 'father', sibling: (p) => (p.gender === 'female' ? 'sister' : 'brother') };
const relWord = (p) => REL_WORD[p.relation]?.(p) ?? 'relative';

/** Who you'd court: your stated orientation, else the opposite sex. null: both. */
function wantGender(state) {
  const o = state.people?.orientation;
  if (o === 'men') return 'male';
  if (o === 'women') return 'female';
  if (o === 'everyone') return null;
  return state.character.gender === 'male' ? 'female' : 'male';
}
const straight = (state) => { const g = wantGender(state); return g != null && g !== state.character.gender; };

/** A candidate to put in a prompt (made into a person only if you say yes). */
function candidate(state, rng, gender) {
  const g = gender ?? rng.pick(['male', 'female']);
  const n = randomName(rng, g);
  const age = state.character.age;
  return { firstName: n.firstName, lastName: n.lastName, gender: g, age: Math.max(18, age + (g === 'male' ? rng.int(-1, 5) : rng.int(-4, 2))) };
}

/** Start courting a candidate (if nobody else came along since). */
function court(ctx, c, how, text) {
  const { state, rng } = ctx;
  const now = partnerOf(state);
  if (now) return void ctx.log(`You thought of ${now.firstName}, and let ${c.firstName} go.`, '🍃');
  const p = makePerson(ctx, { relation: 'partner', gender: c.gender, age: c.age, firstName: c.firstName, lastName: c.lastName, relationship: rng.int(55, 72), metHow: how });
  p.since = state.character.age;
  state.people.list.push(p);
  ctx.stat('happiness', 6);
  ctx.log(text.replace('{name}', p.firstName), '💘', 'good');
}

/* ------------------------------------------------------------------ courting */

function courtingYear(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  const f = faithGroup(state);
  const L = ll(state);
  if (partnerOf(state) || age > 55) return;
  if (L.mourning && y < L.mourning.until) return; // No courting in mourning.
  const rng = sideRng(state, 0x10e);
  const g = wantGender(state);
  const pick = (gender) => candidate(state, rng, gender);
  const ask = (type, icon, title, text, options, data) => ctx.prompt({ type: `loveLoss.${type}`, icon, title, text, options, data });

  // Orthodox Jews: the shadchan.
  if (f === 'orthodoxJewish' && straight(state) && age >= 19 && age <= 28 && (L.shadchan == null || age - L.shadchan >= 3) && rng.chance(0.4)) {
    L.shadchan = age;
    const p = pick(g);
    return void ask('shidduch', '✡️', 'A Shidduch', `The shadchan has been talking to your parents. ${p.firstName} ${p.lastName}, from a good family in the community, ${p.age}. A first meeting, in a hotel lobby, with everyone's parents close by?`, [
      { id: 'meet', label: '🤝 Agree to meet' }, { id: 'no', label: '🙅 Not this one' },
    ], { p });
  }
  // Japan: the omiai. Arranged meetings were still around half of marriages in the 1950s, a tenth by the 1990s.
  if (c === 'JP' && straight(state) && y >= 1946 && y < 1996 && age >= 23 && age <= 32 && (L.omiai == null || age - L.omiai >= 3) && rng.chance(y < 1970 ? 0.45 : 0.2)) {
    L.omiai = age;
    const p = pick(g);
    return void ask('omiai', '🎎', 'An Omiai', `${y < 1970 ? 'Your aunt' : 'Your boss\'s wife'}, acting as go-between (nakōdo), has exchanged photographs and résumés with another family: ${p.firstName} ${p.lastName}, ${p.age}. A formal meeting over lunch at a hotel, both mothers present?`, [
      { id: 'meet', label: '🎎 Go to the omiai' }, { id: 'no', label: '🙇 Politely decline' },
    ], { p });
  }
  // South Asia: the matrimonial columns and the horoscopes (the match itself: people/FamilyLegacy.js).
  if (SOUTH_ASIA.includes(c) && ['hindu', 'sikh', 'muslim'].includes(f) && age >= 19 && age <= 30 && y >= 1920 && once(state, 'matrimonial')) {
    const medium = y >= 1997 ? 'a profile on a matrimonial website, as well as the Sunday matrimonial columns' : 'an advertisement in the Sunday matrimonial columns';
    return void ctx.log(`Your parents drew up your biodata (height, education, family, ${f === 'hindu' ? 'caste and gotra' : 'family background'}) and placed ${medium}.${f === 'hindu' ? ' Every reply went first to the astrologer, to match the horoscopes.' : ''}`, '📰', 'info');
  }
  // The English-speaking world: calling, with a chaperone.
  if (ANGLO.includes(c) && straight(state) && y >= 1820 && y < 1915 && age >= 17 && age <= 25 && once(state, 'calling')) {
    const p = pick(g);
    if (state.character.gender === 'female') {
      return void ask('calling', '🎩', 'A Caller', `${p.firstName} ${p.lastName} left his card${y >= 1880 ? ' on the hall table' : ''} and asked your mother whether he might call. He would sit in the parlour for a quarter of an hour, with your mother present, of course.`, [
        { id: 'yes', label: '🫖 Receive him' }, { id: 'no', label: '🙅 "Not at home"' },
      ], { p });
    }
    return void ask('calling', '🎩', 'Calling', `You've noticed ${p.firstName} ${p.lastName} at church. Custom says you must be introduced, leave your card, and wait for her mother to let you call: a quarter of an hour in the parlour, chaperoned.`, [
      { id: 'yes', label: '🎩 Leave your card' }, { id: 'no', label: '😶 Lose your nerve' },
    ], { p });
  }
  if (WESTERN.includes(c) && y >= 1830 && y < 1915 && age >= 17 && age <= 26 && rng.chance(0.3) && once(state, 'danceCard')) {
    return void ctx.log(state.character.gender === 'female' ? 'At your first ball you had a dance card on a silk cord at your wrist. It was full by the second waltz; you kept it for fifty years.' : 'At the assembly you pencilled your name on the dance cards of the girls you were introduced to. One saved you the supper dance.', '💃', 'info');
  }
  if (c === 'US' && y >= 1945 && y < 1963 && age >= 15 && age <= 19 && rng.chance(0.4) && once(state, 'steady')) {
    return void ctx.log(state.character.gender === 'female' ? 'A boy gave you his class ring to wear on a chain: you were going steady. It lasted until the spring dance.' : 'You gave a girl your class ring to wear on a chain: you were going steady. It lasted until the spring dance.', '💍', 'info');
  }
  if (['GB', 'IE', 'AU', 'NZ'].includes(c) && y >= 1919 && y < 1961 && age >= 17 && age <= 25 && rng.chance(0.35) && once(state, 'danceHall')) {
    return void ctx.log(c === 'IE' ? 'Every Sunday night the parish hall dance, the priest watching from the door.' : 'Saturday night at the palais: the big band, the glitter ball, and walking someone home after the last waltz.', '🕺', 'info');
  }
  if (WESTERN.includes(c) && y >= 1965 && y < 1976 && age >= 17 && age <= 30 && rng.chance(0.3) && once(state, 'revolution')) {
    return void ctx.log('Everything your parents told you about sex seems to have stopped being true at once: the pill, the Summer of Love, couples living together without being married.', '🌼', 'info');
  }
  // Computer dating: Operation Match (America, 1965), Dateline (Britain, 1966).
  if (((c === 'US' && y >= 1965) || (c === 'GB' && y >= 1966)) && y < 1995 && age >= 21 && age <= 45 && rng.chance(0.08) && once(state, 'computer')) {
    const p = pick(g);
    return void ask('ad', '🖥️', 'Computer Dating', `A dating agency's advertisement promises that its computer will find your perfect match from a questionnaire. ${y < 1980 ? 'The punched cards go off by post.' : 'The printout comes by post.'}`, [
      { id: 'yes', label: '📝 Fill in the questionnaire', hint: '$' + Math.round(ctx.today(60)).toLocaleString() }, { id: 'no', label: '🙄 Not likely' },
    ], { p, cost: Math.round(ctx.today(60)), how: 'computer' });
  }
  // The lonely-hearts column (the Matrimonial News from 1870; personal ads into the 2000s).
  if ((ANGLO.includes(c) || WESTERN.includes(c)) && y >= 1870 && y < 2006 && age >= 26 && rng.chance(0.06) && once(state, 'lonelyHearts')) {
    const p = pick(g);
    return void ask('ad', '📰', 'Lonely Hearts', `The ${y < 1930 ? 'matrimonial' : 'personal'} column in the paper is full of people like you. Twenty-five words: "${state.character.gender === 'female' ? 'Lady' : 'Gentleman'}, ${age}, ${y < 1950 ? 'respectable' : 'GSOH'}, seeks…"`, [
      { id: 'yes', label: '📰 Place an advertisement', hint: '$' + Math.round(ctx.today(30)).toLocaleString() }, { id: 'no', label: '🙅 Not for you' },
    ], { p, cost: Math.round(ctx.today(30)), how: 'lonelyHearts' });
  }
  // The apps.
  const sameSex = g === state.character.gender;
  if (y >= appsFrom(state, sameSex) && age >= 18 && age <= 50 && rng.chance(0.15) && once(state, 'apps')) {
    const p = pick(g);
    const risky = sameSex && statuteIn(state, 'sodomyLaw');
    return void ask('app', '📱', sameSex && y < 2012 ? 'Grindr' : 'The Apps', risky ? 'Everyone uses the apps, carefully: no face in the profile, and the police here have been known to make fake ones.' : `Everyone you know met their partner on ${y < 2014 ? 'Tinder' : 'an app'}. Your friends set up your profile over a bottle of wine.`, [
      { id: 'yes', label: '📱 Start swiping', ...(risky ? { hint: 'A risk here', tone: 'danger' } : {}) }, { id: 'no', label: '🙅 Delete it' },
    ], { p, risky });
  }
}

/* ------------------------------------------------------------------ who may marry */

function lawYear(ctx) {
  const { state } = ctx;
  const L = ll(state);
  const p = partnerOf(state);
  const y = yearNow(state);
  if (p) {
    const block = mixedMarriageBlock(state, p);
    if (block && L.banned !== p.id) {
      L.banned = p.id;
      ctx.log(`People stare at you and ${p.firstName} in the street. ${block}, and there are places you can't go together.`, '👁️', 'warn');
      ctx.stat('stress', 3);
    } else if (!block && L.banned === p.id) {
      L.banned = null;
      ctx.log(cc(state) === 'US' ? `The Supreme Court has struck down the laws against marrying across the colour line (Loving v. Virginia). You and ${p.firstName} may marry.` : `The law against marrying across the colour line is gone. You and ${p.firstName} may marry.`, '⚖️', 'milestone');
      ctx.stat('happiness', 6);
    }
    if (p.gender === state.character.gender && SAME_SEX_MARRIAGE[cc(state)] === y && once(state, 'equalMarriage')) {
      ctx.log(`Two men or two women can marry here now. ${p.firstName} cried when the news came through.`, '🏳️‍🌈', 'milestone');
      ctx.stat('happiness', 5);
    }
  } else if (L.banned) L.banned = null;
}

/* ------------------------------------------------------------------ weddings */

function onMarried(ctx, personId) {
  const { state } = ctx;
  if (state.royal || !state.character.alive) return;
  const p = byId(state, personId);
  if (!p) return;
  const rite = weddingRite(state);
  const civil = civilMarriageNote(state);
  if (rite || civil) ctx.log([rite, civil].filter(Boolean).join(' '), '💒', 'info');
  if (p.gender === state.character.gender) return;
  const m = marriageMoney(state);
  if (!m) return;
  const groom = state.character.gender === 'male';
  const y = yearNow(state);
  if (m.kind === 'mahr') {
    const sum = Math.round(ctx.today(3000));
    if (groom) ctx.spend(sum, 'The mahr', { allowDebt: true });
    else ctx.earn(sum, 'Your mahr');
    return void ctx.log(groom ? `You gave ${p.firstName} ${m.name}.` : `${p.firstName} gave you ${m.name}. It is yours alone.`, '🪙', 'info');
  }
  if (m.kind === 'bridePrice') {
    // The one place the bride price is paid (people/PrivateLives.js only tells of the dowry).
    const goods = bridePriceInCattle(state) ? 'cattle, or their worth in money' : 'money and gifts';
    const banned = m.banned ? `, though ${m.banned[1]} of ${m.banned[0]} forbids it` : '';
    if (groom) ctx.spend(Math.round(ctx.today(bridePriceSum(state))), `The ${m.name.split(' (')[0]}`, { allowDebt: true });
    return void ctx.log(groom ? `Your uncles negotiated the ${m.name} with ${p.firstName}'s family over two long afternoons: ${goods}. You paid it${banned}.` : `${p.firstName}'s uncles negotiated the ${m.name} with yours over two long afternoons, and his family paid it: ${goods}${banned}.`, '🐄', 'info');
  }
  if (m.kind === 'dowry') {
    const banned = m.banned ? ` It has been against the law since ${m.banned[1]} of ${m.banned[0]}; nobody calls it a dowry, only "gifts".` : '';
    if (!groom) ctx.stat('stress', 3);
    // The one place the dowry is told (people/PrivateLives.js no longer repeats it). Paid by the bride's family, not from your purse.
    const sum = SOUTH_ASIA.includes(cc(state)) ? ` $${Math.round(ctx.today(cc(state) === 'IN' && y >= 1961 ? 6000 : 4000)).toLocaleString()} in all: jewellery, cloth, cash` : ': gold, furniture, a sum of money';
    return void ctx.log(groom ? `${p.firstName}'s family brought the ${m.name}${sum}.${banned}` : `Your father took a loan for your ${m.name}${sum}, and a scooter for your husband.${banned}`, '💰', m.banned ? 'warn' : 'info');
  }
  if (m.kind === 'portion' && y < 1914 && (state.people?.wealth === 'upper')) {
    return void ctx.log(groom ? `${p.firstName} brought a marriage portion, settled on her by the lawyers.` : 'Your father settled a marriage portion on you; the lawyers drew up the settlement.', '📜', 'info');
  }
}

/* ------------------------------------------------------------------ deaths, funerals, mourning */

function onDied(ctx, person) {
  const { state } = ctx;
  if (!person || !CLOSE.includes(person.relation) || !state.character.alive || state.character.age < 10) return;
  const y = yearNow(state);
  const m = mourningFor(state, person.relation);
  if (m) {
    ctx.log(`${person.firstName}: ${m.text}`, '🖤', 'info');
    if (m.years > 0) ll(state).mourning = { name: person.firstName, relation: person.relation, until: y + m.years };
  }
  // You arrange the funeral of a spouse or child; a parent's comes out of their estate.
  if (!['spouse', 'child'].includes(person.relation) || state.character.age < 18 || state.royal) return;
  if (state.classDay?.society) return void ctx.log(`The burial club paid for ${person.firstName}'s funeral: a proper one, not the parish.`, '🤝', 'info');
  const opts = funeralOptions(state);
  if (opts.length === 1) return void bury(ctx, { name: person.firstName, rel: relWord(person) }, opts[0]);
  const crem = cremationAllowed(state);
  ctx.prompt({
    type: 'loveLoss.funeral', icon: '⚱️', title: `${person.firstName}'s Funeral`,
    text: `Your ${relWord(person)} ${person.firstName} must be buried.${crem.ok ? '' : ` (${crem.why}.)`}`,
    options: opts.map((o) => ({ id: o.id, label: o.label, hint: [o.cost ? `$${Math.round(ctx.today(o.cost)).toLocaleString()}` : 'Free', o.hint].filter(Boolean).join(' · '), ...(o.tone ? { tone: o.tone } : {}) })),
    data: { name: person.firstName, rel: relWord(person) },
  });
}

function bury(ctx, who, o) {
  const cost = Math.round(ctx.today(o.cost));
  if (cost) ctx.spend(cost, `${who.name}'s funeral`, { allowDebt: true });
  const say = {
    pomp: `${who.name} went to the cemetery behind black-plumed horses, with mutes at the door and the whole street watching. It cost more than you had.`,
    pauper: `The parish buried ${who.name} in a common grave. You'll never forgive yourself, and the neighbours won't forget.`,
    burial: `You buried your ${who.rel} ${who.name}.`,
    cremation: `${who.name} was cremated; the ashes are ${yearNow(ctx.state) >= 1990 ? 'on the mantelpiece, for now' : 'in the garden of remembrance'}.`,
    simple: `A plain, quiet goodbye to ${who.name}.`,
    green: `You buried ${who.name} in a wicker coffin in the woodland, no stone; a young oak marks the place.`,
  }[o.id] ?? `${o.label.replace(/^\S+\s/, '')}: your ${who.rel} ${who.name}'s funeral.`;
  if (o.id === 'pauper') ctx.stat('happiness', -6);
  ctx.log(say, '⚱️', o.id === 'pauper' ? 'bad' : 'info');
}

export const LoveAndLossModule = {
  id: 'loveLoss',
  order: 7.75,
  setup(engine) {
    engine.bus.on('people:married', ({ ctx, personId }) => { if (ctx) onMarried(ctx, personId); });
    engine.bus.on('people:died', ({ ctx, person }) => { if (ctx) onDied(ctx, person); });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.people || state.character.age < 15 || state.legal?.incarceration) return;
    const L = ll(state);
    if (L.mourning && yearNow(state) >= L.mourning.until) {
      ctx.log(`Your mourning for ${L.mourning.name} is over. You put away the black.`, '🕊️', 'info');
      L.mourning = null;
    }
    lawYear(ctx);
    courtingYear(ctx);
  },
  resolvers: {
    calling(ctx, data, optionId) {
      if (optionId !== 'yes') return void ctx.log('You let the chance pass.', '🍃');
      if (sideRng(ctx.state, 0xca1).chance(0.6)) court(ctx, data.p, 'calling', 'The calls became Sunday walks, then an understanding: you and {name} are courting.');
      else ctx.log(`The quarter-hour in the parlour was agony. ${data.p.firstName} didn't call again.`, '🫖');
    },
    omiai(ctx, data, optionId) {
      if (optionId !== 'meet') return void ctx.log('The go-between was disappointed, but bowed and said there would be others.', '🙇');
      if (sideRng(ctx.state, 0x0a1).chance(0.6)) court(ctx, data.p, 'omiai', 'After the omiai you and {name} went out three times, to the pictures and a coffee shop. Both families are pleased.');
      else ctx.log(`You and ${data.p.firstName} were polite, and that was all. The go-between sent word to decline.`, '🎎');
    },
    shidduch(ctx, data, optionId) {
      if (optionId !== 'meet') return void ctx.log('You told the shadchan this one wasn\'t for you.', '🙅');
      if (sideRng(ctx.state, 0x5d1).chance(0.55)) court(ctx, data.p, 'shidduch', 'Three meetings, and you and {name} knew. The families are talking about a vort.');
      else ctx.log(`After two meetings you and ${data.p.firstName} agreed it wasn't bashert.`, '✡️');
    },
    ad(ctx, data, optionId) {
      if (optionId !== 'yes') return void ctx.log('You turned the page.', '📰');
      if (data.cost && !ctx.spend(data.cost, data.how === 'computer' ? 'Computer dating agency' : 'A lonely-hearts advertisement', { credit: true })) return void ctx.toast('You can\'t afford it.', 'warn');
      if (sideRng(ctx.state, 0xad1).chance(0.5)) court(ctx, data.p, data.how, data.how === 'computer' ? 'The computer matched you with {name}. You met under the clock at the station; it worked.' : 'Of the letters that came, {name}\'s was the one you answered. You\'re walking out together.');
      else ctx.log(data.how === 'computer' ? 'The computer\'s matches were all wrong for you.' : 'The replies were from cranks, married men and one poet. Nothing came of it.', '🍃');
    },
    app(ctx, data, optionId) {
      if (optionId !== 'yes') return void ctx.log('You deleted the app before it deleted your evenings.', '🙅');
      const rng = sideRng(ctx.state, 0xa99);
      if (data.risky && rng.chance(0.15)) {
        ctx.stat('stress', 12);
        return void ctx.log('The man you arranged to meet was a policeman. You ran, and got away; you deleted everything that night.', '🚨', 'bad');
      }
      if (rng.chance(0.5)) court(ctx, data.p, 'app', 'After a lot of swiping and three bad first dates, there was {name}. You\'re seeing each other.');
      else ctx.log('A lot of swiping, some messages that went nowhere, and one date that ghosted you.', '👻');
    },
    funeral(ctx, data, optionId) {
      const o = funeralOptions(ctx.state).find((x) => x.id === optionId) ?? funeralOptions(ctx.state)[0];
      bury(ctx, data, o);
    },
  },
};
