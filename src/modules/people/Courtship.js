/**
 * Courtship by era: the ways you can choose to meet someone (people/CourtshipWays.js has the
 * tables), the proposal customs and the ring when you get engaged, and the suit for breach of
 * promise where the law still allowed one.
 *
 *   courtship.meet(wayId)   once a year, shared with "go on some dates" (people.date): a way of
 *                           your time and place; an arranged way brings one match (accept it and,
 *                           at 18 and over, you're engaged), the others two people, or nobody.
 *   courtship.propose(id:ring)  a man proposing to a woman chooses the ring (none, modest or fine,
 *                           in the terms of the day); it is bought only if she says yes.
 *   Engagement              the first year you're engaged: how it was done.
 *   Breach of promise       a man who broke it off may be sued; a woman jilted may sue.
 *
 * state.courtship = { pending: [candidate] | null, fianceId, arranged, how }
 */
import { Random } from '../../core/Random.js';
import { yearlyCount, bumpYearly, isIncarcerated } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { partnerOf, byId, ageOf } from './People.js';
import { makePerson, PeopleEngine } from './PeopleEngine.js';
import { marriageBlock } from '../legal/Rights.js';
import { skinToneOf } from './SkinTone.js';
import { ancestryOf, jewish } from './Ancestry.js';
import { COUNTRIES } from '../world/Countries.js';
import { WAY, meetWays, facts, wantGender, ownGroupOnly, proposalCustom, ringOptions, proposesWithRing, breachSuitOpen } from './CourtshipWays.js';

const cs = (state) => (state.courtship ??= { pending: null, fianceId: null, arranged: false, how: null });
const sideRng = (state, salt) => new Random((((state.world?.seed ?? 1) * 6007 + state.character.age * 977 + salt) >>> 0));
const clampRel = (n) => Math.max(0, Math.min(100, Math.round(n)));

/** Someone a way brought you (not yet in your life unless you say yes). */
function candidate(ctx, rng, way, x) {
  const { state } = ctx;
  const want = wantGender(state);
  const opposite = state.character.gender === 'male' ? 'female' : 'male';
  const w = WAY[way.id];
  const both = w.gayFrom != null && x.y >= w.gayFrom;
  const g = w.gay ? state.character.gender : want ?? (both ? rng.pick(['male', 'female']) : opposite);
  const age = state.character.age;
  const extra = { compatibility: rng.int(way.arranged ? 35 : 30, way.arranged ? 85 : 95), metHow: way.id };
  const foreign = WAY[way.id]?.foreign;
  if (foreign) {
    const nat = rng.pick(foreign);
    const pool = COUNTRIES[nat]?.names;
    Object.assign(extra, { nationality: nat }, pool ? { firstName: rng.pick(pool[g] ?? pool.male), lastName: rng.pick(pool.last) } : {});
  }
  // Matchmakers find your own kind; under a race law so does everything else.
  if (way.arranged || ownGroupOnly(state)) Object.assign(extra, { skinTone: skinToneOf(state), ancestry: ancestryOf(state), jewish: jewish(state) });
  const span = foreign && g === 'female' ? rng.int(-15, -3) : g === 'male' ? rng.int(-1, 6) : rng.int(-5, 2);
  const { firstName, lastName, ...rest } = extra;
  return makePerson(ctx, { relation: 'candidate', gender: g, age: Math.max(age < 18 ? 16 : 18, age + span), relationship: rng.int(40, 62), ...(firstName ? { firstName, lastName } : {}), ...rest });
}

function startCourting(ctx, person, way) {
  const { state } = ctx;
  const now = partnerOf(state);
  if (now && now.id !== person.id) return void ctx.log(`You thought of ${now.firstName}, and let ${person.firstName} go.`, '🍃');
  const adults = state.character.age >= 18 && ageOf(state, person) >= 18;
  const engaged = way.arranged && adults && !marriageBlock(state, person);
  person.relation = engaged ? 'fiance' : 'partner';
  person.since = state.character.age;
  // Approximation: an arranged engagement counts as a year's courtship, so the wedding is open at once.
  if (engaged) person.since -= 1;
  state.people.list.push(person);
  ctx.stat('happiness', engaged ? 8 : 7);
  const c = cs(state);
  if (engaged) { c.arranged = true; c.how = way.id; }
  const said = {
    calling: 'The calls became Sunday walks, then an understanding: you and {name} are courting.',
    walkingOut: 'You and {name} are walking out: the whole street knows by Monday.',
    bundling: 'A winter of long walks and cold nights; you and {name} are courting.',
    paseo: 'On the third evening {name} fell into step beside you. You are novios now.',
    season: '{name} danced with you three times at one ball, which everybody noticed.',
    pictures: 'You and {name} have been to the pictures every Saturday since.',
    drive: 'You and {name} are dating: the whole town has seen the car.',
    sockHop: 'You and {name} are going steady; you wear the pin.',
    danceHall: '{name} walked you home after the last waltz; you\'re courting.',
  }[way.id];
  ctx.log(engaged ? `The match is made: you and ${person.firstName} are engaged.` : (said ?? 'You and {name} are seeing each other.').replace('{name}', person.firstName), engaged ? '💍' : '💘', engaged ? 'milestone' : 'good');
}

/* ---------------------------------------------------------------- engagements and broken ones */

function engagementYear(ctx) {
  const { state } = ctx;
  const c = cs(state);
  const p = partnerOf(state);
  if (p && p.relation === 'fiance' && c.fianceId !== p.id) {
    c.fianceId = p.id;
    ctx.log(proposalCustom(state, c.arranged), '💍', 'info');
    return;
  }
  if (!c.fianceId) return;
  const was = byId(state, c.fianceId);
  if (was && ['fiance', 'spouse'].includes(was.relation)) return;
  c.fianceId = null; c.arranged = false; c.how = null;
  if (!was || was.alive === false || !was.formerPartner || was.gender === state.character.gender || !breachSuitOpen(state)) return;
  const youEnded = was.endedAge != null;
  const rng = sideRng(state, 0xb4e);
  if (youEnded && state.character.gender === 'male' && rng.chance(0.4)) {
    const sum = Math.round(ctx.today(rng.int(3000, 12000)));
    ctx.spend(sum, 'Damages for breach of promise', { allowDebt: true });
    ctx.stat('stress', 6);
    return void ctx.log(`${was.firstName}'s family sued you for breach of promise of marriage. Your letters were read out in court, to laughter; the jury gave her damages.`, '⚖️', 'bad');
  }
  if (!youEnded && state.character.gender === 'female') {
    ctx.prompt({
      type: 'courtship.breach', icon: '⚖️', title: 'Breach of Promise',
      text: `${was.firstName} broke off your engagement. The law still lets a jilted woman sue for breach of promise of marriage, for her lost prospects and her wounded feelings, though the papers will print every letter.`,
      options: [{ id: 'sue', label: '⚖️ Sue him', hint: 'Damages, and the whole town reading about it' }, { id: 'no', label: '🤐 Let it go quietly' }],
      data: { name: was.firstName },
    });
  }
}

export const CourtshipModule = {
  id: 'courtship',
  order: 7.8,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.people || state.character.age < 15 || state.royal) return;
    cs(state).pending = null;
    engagementYear(ctx);
  },
  actions: {
    /** arg: 'personId:ring' (ring: none | modest | fine, from ringOptions). Proposes, and buys the ring on a yes. */
    propose(ctx, arg) {
      const { state } = ctx;
      const [id, pick] = String(arg).split(':');
      const p = byId(state, id);
      const ring = p && proposesWithRing(state, p) ? ringOptions(state)?.find((r) => r.id === pick) : null;
      PeopleEngine.actions.propose(ctx, id);
      if (!ring || p.relation !== 'fiance') return;
      if (ring.cost) ctx.spend(Math.round(ctx.today(ring.cost)), 'Engagement ring', { allowDebt: true });
      ctx.log(ring.text, ring.id === 'none' ? '🤞' : '💎', 'info');
    },
    /** arg: a way's id (people/CourtshipWays.js). */
    meet(ctx, wayId) {
      const { state } = ctx;
      if (!state.people) return;
      if (state.character.age < 16) return ctx.toast('Too young to court.', 'warn');
      if (partnerOf(state)) return ctx.toast('You are already spoken for.', 'warn');
      if (isIncarcerated(state)) return ctx.toast('Not from in here.', 'warn');
      if (yearlyCount(state, 'people.date')) return ctx.toast('You\'ve tried your luck this year.', 'warn');
      const way = meetWays(state, 99).find((w) => w.id === wayId);
      if (!way) return ctx.toast('Not here, not now.', 'warn');
      const cost = Math.round(ctx.today(way.cost));
      if (cost && !ctx.spend(cost, way.label, { credit: true })) return ctx.toast('You can\'t afford it.', 'warn');
      bumpYearly(state, 'people.date');
      const rng = sideRng(state, wayId.length * 131 + wayId.charCodeAt(0));
      const x = facts(state);
      if (!rng.chance(way.odds)) {
        return void ctx.log(`${way.text} Nothing came of it this year.`, '🍃');
      }
      const list = Array.from({ length: way.arranged ? 1 : 2 }, () => candidate(ctx, rng, way, x));
      cs(state).pending = list;
      const opts = way.arranged
        ? [{ id: '0', label: x.y < 1946 && x.c === 'JP' ? '🙇 Accept the match' : '🤝 Agree to the match', hint: `Chemistry ${list[0].compatibility}%` }, { id: 'none', label: '🙅 Refuse', ...(refusalHurts(x) ? { hint: 'Your parents will not be pleased', tone: 'danger' } : {}) }]
        : [...list.map((p, i) => ({ id: String(i), label: `${p.gender === 'female' ? '👩' : '👨'} ${p.firstName}, ${ageOf(state, p)}${p.job ? ` · ${p.job}` : ''}`, hint: `Chemistry ${p.compatibility}%${p.nationality && p.nationality !== x.c ? ` · from ${COUNTRIES[p.nationality]?.name ?? p.nationality}` : ''}` })), { id: 'none', label: '🙅 Nobody' }];
      const p0 = list[0];
      ctx.prompt({
        type: 'courtship.meet', icon: way.icon, title: way.label,
        text: way.arranged ? `${way.text} ${WAY[way.id].match(p0 && { ...p0, age: ageOf(state, p0) }, x)}` : `${way.text} Two caught your eye.`,
        options: opts, data: { way: way.id, arranged: way.arranged, odds: way.id === 'agency' || way.id === 'agencyAbroad' ? 0.6 : 0.8 },
      });
    },
  },
  resolvers: {
    meet(ctx, data, optionId) {
      const { state } = ctx;
      const c = cs(state);
      const chosen = c.pending?.[Number(optionId)];
      c.pending = null;
      const x = facts(state);
      if (!chosen) {
        if (data.arranged && refusalHurts(x)) {
          for (const par of state.people.list.filter((p) => ['mother', 'father'].includes(p.relation) && p.alive !== false)) par.relationship = clampRel(par.relationship - 8);
          ctx.stat('stress', 4);
          return void ctx.log('You refused the match. Your parents were mortified; the go-between will tell everyone.', '😠', 'warn');
        }
        return void ctx.log('You let them go.', '🍃');
      }
      const rng = sideRng(state, 0xc0e);
      if (data.way === 'agency' && rng.chance(0.3)) return void ctx.log(`The letters from ${chosen.firstName} stopped the week after you wired money for her visa. The agency won't return your calls.`, '🕳️', 'bad');
      if (!data.arranged && !rng.chance(data.odds ?? 0.8)) return void ctx.log(`${chosen.firstName} was polite, and no more.`, '🍃');
      startCourting(ctx, chosen, { id: data.way, arranged: data.arranged });
    },
    breach(ctx, data, optionId) {
      if (optionId !== 'sue') return void ctx.log('You returned his letters and said nothing. People said you were well rid of him.', '🤐');
      const rng = sideRng(ctx.state, 0xb4f);
      ctx.stat('stress', 6);
      // Juries mostly found for the jilted woman.
      if (rng.chance(0.7)) {
        ctx.earn(Math.round(ctx.today(rng.int(3000, 15000))), 'Damages for breach of promise');
        return void ctx.log(`The jury found for you against ${data.name}. The damages are yours; so is the gossip.`, '⚖️', 'good');
      }
      ctx.log(`His counsel made you a laughing stock, and the jury gave you a farthing against ${data.name}.`, '⚖️', 'bad');
    },
  },
};

/** Where saying no to your parents' choice costs you. */
function refusalHurts(x) {
  return x.y < 1950 || (['IN', 'PK', 'BD', 'NP'].includes(x.c) && x.y < 2000) || x.f === 'orthodoxJewish';
}
