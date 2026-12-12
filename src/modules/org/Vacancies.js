/**
 * Vacancies and competitive promotion.
 *
 * Every position has a number of seats in its department, from the size of
 * the employer and how high it sits on the ladder: plenty of officers, a few
 * sergeants, one chief. You can only be promoted into a seat that is open.
 *
 *  - Rare posts (≤ 3 seats) are held by named people who age, retire,
 *    resign, get promoted away or fired. When one leaves, the post opens.
 *  - Common posts (more than NAMED_SEATS) always have an opening somewhere.
 *  - An opening is contested: coworkers at your level apply, and senior or
 *    executive posts draw outside candidates too. Whoever doesn't get it,
 *    someone does — the winner fills the seat (and may become your boss).
 *  - Openings nobody fills during the year go to someone else at year end.
 *
 * All randomness here runs on the organizations' side stream.
 *
 * job.openings = { [levelId]: 'open' | 'filled' | <name of the holder> } (this year)
 * dept.vacancies = [{ professionId, levelId, since, why }]
 */
import { clamp } from '../../core/Random.js';
import { getProfession } from '../career/JobTrees.js';
import { ladderFor, levelById, nextLevels } from '../career/Ladder.js';
import { orgOf, orgType, sideRng, newPerson, seatHolders, supervises, chainOfCommand } from './Organizations.js';
import { rememberDeparture, churnTick } from './Churn.js';
import { postTick } from './Executives.js';

/** Typical staff of one occupation in a department, by employer size. */
const POOL = { small: 30, medium: 220, large: 2000, enterprise: 12000 };
/** Seats at or below which named people hold the post. */
export const NAMED_SEATS = 3;

/**
 * A ladder level that *is* a head post (the Library Director runs the library department; a
 * fire chief may head the fire department): it has one seat, and its holder is the head.
 */
export function headPostOf(org, deptId, profession, level) {
  const t = orgType(org?.typeId);
  if (!t || !profession || !level) return null;
  const d = t.departments?.find((x) => x.id === deptId)?.head;
  if (d?.occupation === profession.id && d.levelId === level.id) return { deptId };
  if (t.head?.occupation === profession.id && t.head.levelId === level.id) return { deptId: null };
  return null;
}
const headIdOf = (org, post) => (post.deptId ? org.departments[post.deptId]?.head : org.head);

/**
 * Keep a head post and its ladder seat the same person: the head holds the seat; if there is
 * no head yet, the seat's holder becomes the head; anyone else in the seat moves on.
 */
export function syncHeadSeat(org, deptId, profession, level) {
  const post = headPostOf(org, deptId, profession, level);
  const dept = org?.departments?.[deptId];
  if (!post || !dept) return null;
  const mine = post.deptId ? org.departments[post.deptId]?.playerHead : org.playerHead;
  const list = (dept.seats[profession.id]?.[level.id] ?? []).filter((id) => org.people[id]);
  let head = org.people[headIdOf(org, post)] ?? null;
  if (!head && !mine && list.length) {
    head = org.people[list[0]];
    if (post.deptId) org.departments[post.deptId].head = head.id;
    else org.head = head.id;
  }
  for (const id of list) if (id !== head?.id) delete org.people[id];
  // No department is left headed by someone who has just gone.
  for (const d of Object.values(org.departments ?? {})) if (d.head && !org.people[d.head]) d.head = null;
  if (org.head && !org.people[org.head]) org.head = null;
  dept.seats[profession.id] ??= {};
  dept.seats[profession.id][level.id] = head && !mine ? [head.id] : [];
  if (head) Object.assign(head, { professionId: profession.id, levelId: level.id, deptId });
  return head;
}

export function seatsAt(org, deptId, profession, level, size) {
  if (headPostOf(org, deptId, profession, level)) return 1;
  const t = orgType(org.typeId);
  const occupations = t?.departments.find((d) => d.id === deptId)?.occupations.length ?? 1;
  const pool = Math.max(6, (POOL[size ?? 'medium'] ?? 6) / occupations);
  if (level.abilities?.includes('exec') || level.appointed) return 1;
  const ladder = ladderFor(profession, size);
  const idx = ladder.findIndex((l) => l.id === level.id);
  const depth = ladder.slice(0, idx + 1).filter(supervises).length;
  if (depth) return Math.max(1, Math.round(pool / 6 ** depth));
  // Individual-contributor levels thin out with grade, too.
  return Math.max(1, Math.round((pool * 0.5) / 2 ** Math.max(0, level.grade - 4)));
}

/**
 * Does a small department have this layer of management at all? Seven people don't have a
 * supervisor, a manager and a director: below about eight, the department head runs the crew. (Anyone already in such a
 * post keeps it; the layer just isn't filled or promoted into.)
 */
export function layerExists(org, deptId, profession, level, size) {
  const hc = org.departments?.[deptId]?.headcount;
  if (!(Number.isFinite(hc) && hc > 0 && hc < 40) || org.business) return true;
  if (headPostOf(org, deptId, profession, level) || level.abilities?.includes('exec') || level.appointed) return true;
  const ladder = ladderFor(profession, size);
  const depth = ladder.slice(0, ladder.findIndex((l) => l.id === level.id) + 1).filter(supervises).length;
  // A first-line supervisor needs a crew of about eight; each layer above needs six times as many.
  return depth < 1 || hc >= 8 * 6 ** (depth - 1);
}

/** Why a named holder leaves this year (null = stays). */
export function departure(rng, p) {
  if (p.age >= 66) return rng.chance(0.6) ? 'retired' : null;
  if (p.age >= 58 && rng.chance(0.14)) return 'retired';
  if (p.performance < 40 && rng.chance(0.2)) return 'was let go';
  if (rng.chance(0.05)) return 'resigned for another job';
  if (rng.chance(0.03)) return 'was promoted to a post elsewhere in the organization';
  if (rng.chance(0.015)) return 'transferred out';
  return null;
}

function removeSeat(dept, professionId, levelId, personId) {
  const list = dept.seats[professionId]?.[levelId];
  if (list) dept.seats[professionId][levelId] = list.filter((id) => id !== personId);
}

/**
 * A named post never holds more people than its seats, counting you: a holder regenerated on top
 * of a filled vacancy, or you appointed over the head of someone already there, and the extra
 * people move on (the longest-serving go first, as a reshuffle would have it).
 */
export function holdNamedSeats(state, org, job, size) {
  for (const [deptId, dept] of Object.entries(org.departments ?? {})) {
    for (const [pid, levels] of Object.entries(dept.seats ?? {})) {
      let profession = null;
      try { profession = getProfession(pid); } catch { continue; }
      for (const [levelId, ids] of Object.entries(levels)) {
        const level = levelById(profession, levelId);
        if (!level || org.business) continue;
        const seats = seatsAt(org, deptId, profession, level, size);
        if (seats > NAMED_SEATS) continue;
        const live = [...new Set(ids)].filter((id) => org.people[id]);
        const mine = job && job.employer?.orgId === org.id && job.employer.deptId === deptId && job.professionId === pid && job.levelId === levelId ? 1 : 0;
        const keep = Math.max(0, seats - mine);
        if (live.length <= keep && live.length === ids.length) continue;
        const extra = live.slice().sort((a, b) => (org.people[b].years ?? 0) - (org.people[a].years ?? 0)).slice(0, Math.max(0, live.length - keep));
        for (const id of extra) {
          if (dept.head === id) dept.head = null;
          if (org.head === id) org.head = null;
          delete org.people[id];
        }
        levels[levelId] = live.filter((id) => !extra.includes(id));
      }
    }
  }
}

/** Put `person` in a seat (moving them out of their old one). */
export function seat(org, deptId, professionId, levelId, person, title) {
  const dept = org.departments[deptId];
  if (!dept || !professionId || !levelId) return;
  if (person.levelId) removeSeat(dept, person.professionId ?? professionId, person.levelId, person.id);
  Object.assign(person, { professionId, levelId, deptId, title: title ?? person.title });
  dept.seats[professionId] ??= {};
  (dept.seats[professionId][levelId] ??= []).push(person.id);
  dept.vacancies = (dept.vacancies ?? []).filter((v) => !(v.professionId === professionId && v.levelId === levelId));
}

/** Someone else wins an opening: a coworker moves up, or an outside hire arrives. */
function fillWithRival(state, org, deptId, profession, level, rival, size = org.size) {
  const rng = sideRng(state);
  // A head post: whoever heads the department holds it; a winner becomes the head.
  const post = headPostOf(org, deptId, profession, level);
  if (post) {
    const holder = org.people[headIdOf(org, post)];
    if (holder && holder.id !== rival?.person?.id) return holder;
    const person = rival?.person ?? newPerson(rng, org, { selection: 'hired', years: 0, age: Math.min(62, 30 + level.grade * 3 + rng.int(0, 8)) });
    if (person.levelId) removeSeat(org.departments[person.deptId ?? deptId] ?? org.departments[deptId], person.professionId ?? profession.id, person.levelId, person.id);
    Object.assign(person, { professionId: profession.id, levelId: level.id, deptId, title: level.title, selection: rival?.person && !rival.external ? 'internal' : 'hired' });
    // An outside winner joins the staff (they were on another organization's books).
    org.people[person.id] ??= person;
    if (post.deptId) org.departments[post.deptId].head = person.id;
    else org.head = person.id;
    syncHeadSeat(org, deptId, profession, level);
    org.departments[deptId].vacancies = (org.departments[deptId].vacancies ?? []).filter((v) => !(v.professionId === profession.id && v.levelId === level.id));
    return person;
  }
  // A named post never holds more people than it has seats.
  const seats = seatsAt(org, deptId, profession, level, size);
  const holders = (org.departments[deptId]?.seats[profession.id]?.[level.id] ?? []).filter((id) => org.people[id]);
  // You hold one of the seats yourself if you're in this post.
  const job = state.career.job;
  const mine = job?.employer?.orgId === org.id && job.employer.deptId === deptId && job.professionId === profession.id && job.levelId === level.id && !job.headOf ? 1 : 0;
  if (seats <= NAMED_SEATS && holders.length + mine >= seats && !holders.includes(rival?.person?.id)) {
    org.departments[deptId].vacancies = (org.departments[deptId].vacancies ?? []).filter((v) => !(v.professionId === profession.id && v.levelId === level.id));
    return org.people[holders[0]];
  }
  const person = rival?.person ?? newPerson(rng, org, { selection: 'hired', years: 0, age: Math.min(62, 30 + level.grade * 3 + rng.int(0, 8)) });
  if (rival?.external || !rival?.person) {
    person.selection = 'hired';
    person.years = 0;
  } else person.selection = 'internal';
  seat(org, deptId, profession.id, level.id, person, level.title);
  return person;
}

/** Candidates for an opening besides the player. */
export function rivalsFor(state, job, level) {
  const org = orgOf(state, job.employer);
  if (!org) return [];
  const rng = sideRng(state);
  // Your coworkers at your level (as many as the post has seats).
  const coworkers = (chainOfCommand(state, job)?.coworkers ?? []).filter((p) => p.age < 64);
  const rivals = coworkers.slice(0, rng.int(1, 3)).map((p) => ({ person: p, external: false, score: p.performance * 0.5 + 12 + Math.min(15, p.years * 1.5) + rng.float(-8, 8) }));
  const senior = level.grade >= 7 || level.abilities?.includes('exec') || level.abilities?.includes('delegate');
  if (senior && rng.chance(job.sector === 'private' ? 0.75 : 0.5)) rivals.push({ person: null, external: true, score: rng.float(48, 72) });
  return rivals;
}

/** Your standing in a promotion contest. */
export function candidateScore(state, job) {
  const leadership = state.credentials.held.leadershipProgram?.status === 'active' ? 5 : 0;
  return job.performance * 0.5 + job.boss * 0.2 + Math.min(15, job.yearsAtEmployer * 1.5) + leadership + (state.stats.smarts - 50) / 10;
}

/**
 * Run a promotion contest for `level`. Returns { factor, rivals, best }:
 * factor scales the review's success chance by how you compare to the best rival.
 */
export function promotionContest(state, job, level) {
  const rivals = rivalsFor(state, job, level);
  if (!rivals.length) return { factor: 1.15, rivals, best: null };
  const best = rivals.reduce((a, b) => (b.score > a.score ? b : a));
  return { factor: clamp(1 + (candidateScore(state, job) - best.score) / 60, 0.55, 1.45), rivals, best };
}

/** You got the post: it's no longer open. */
export function claimOpening(state, job, levelId) {
  const org = orgOf(state, job.employer);
  const dept = org?.departments[job.employer.deptId];
  if (!dept) return;
  dept.vacancies = (dept.vacancies ?? []).filter((v) => !(v.professionId === job.professionId && v.levelId === levelId));
  if (job.openings) job.openings[levelId] = 'filled';
}

/** You lost the contest: the best rival takes the post. Returns a sentence about who got it. */
export function awardToRival(state, job, level, best) {
  const org = orgOf(state, job.employer);
  if (!org) return 'The promotion went to someone else.';
  const profession = getProfession(job.professionId);
  const person = fillWithRival(state, org, job.employer.deptId, profession, level, best, job.employer.size);
  if (job.openings) job.openings[level.id] = person.name;
  return best?.external || !best ? `The ${level.title} post went to ${person.name}, an outside hire.` : `The ${level.title} post went to ${person.name}, one of your coworkers.`;
}

export const hasOpening = (job, level) => !job.openings || job.openings[level.id] === undefined || job.openings[level.id] === 'open';

export function openingReason(job, level) {
  const v = job.openings?.[level.id];
  if (v === 'none') return `No ${level.title} post: the department is too small for one`;
  if (v === 'filled' || v === undefined) return `No ${level.title} opening this year`;
  return `No ${level.title} opening — ${v} ${v.includes(' and ') ? 'hold the posts' : 'holds the post'}`;
}

/** This year's openings one rung up from the player's level. */
export function computeOpenings(state, job) {
  const org = orgOf(state, job.employer);
  const dept = org?.departments[job.employer.deptId];
  if (!dept) return;
  const profession = getProfession(job.professionId);
  const size = job.employer.size;
  job.openings = {};
  // Every rank here that doubles as a head post keeps one holder, not just the next rung up.
  for (const level of profession.levels) if (headPostOf(org, dept.id, profession, level)) syncHeadSeat(org, dept.id, profession, level);
  for (const level of nextLevels(profession, size, job.levelId).filter((l) => !l.appointed)) {
    const seats = seatsAt(org, dept.id, profession, level, size);
    const post = headPostOf(org, dept.id, profession, level);
    if (post) {
      const holder = syncHeadSeat(org, dept.id, profession, level);
      const mine = post.deptId ? org.departments[post.deptId]?.playerHead : org.playerHead;
      job.openings[level.id] = mine ? 'filled' : holder ? holder.name : 'open';
      continue;
    }
    // Government grades are earned, not waited for: a civil servant moves up a grade when they
    // qualify, wherever the post is. Only management, the top rung and head posts wait for a seat.
    if (job.sector !== 'private' && !profession.church && level.track !== 'mgmt' && level !== profession.levels.at(-1)) { job.openings[level.id] = 'open'; continue; }
    if (!layerExists(org, dept.id, profession, level, size)) job.openings[level.id] = 'none';
    else if ((dept.vacancies ?? []).some((v) => v.professionId === job.professionId && v.levelId === level.id)) job.openings[level.id] = 'open';
    else if (seats <= NAMED_SEATS) {
      const holders = seatHolders(state, org, dept.id, job.professionId, level.id, seats);
      job.openings[level.id] = !holders.length ? 'open' : holders.length === 1 ? holders[0].name : `${holders.map((h) => h.name).slice(0, -1).join(', ')} and ${holders.at(-1).name}`;
    }
    // Posts with many seats turn over every year: there's always somewhere to move up to.
    else job.openings[level.id] = 'open';
  }
}

/**
 * Yearly: named holders around you age and may leave, last year's unfilled
 * openings go to someone else, and this year's openings above you are set.
 */
export function vacancyTick(ctx, job) {
  const { state } = ctx;
  const org = orgOf(state, job.employer);
  if (!org) return;
  const dept = org.departments[job.employer.deptId];
  if (!dept) return;
  const rng = sideRng(state);
  const profession = getProfession(job.professionId);
  const size = job.employer.size;
  dept.vacancies ??= [];

  // Last year's openings that nobody filled are filled now.
  for (const v of dept.vacancies.filter((x) => x.since < state.character.age && x.professionId === job.professionId)) {
    const level = levelById(profession, v.levelId);
    if (!level) continue;
    const rivals = level.grade > job.grade ? rivalsFor(state, job, level) : [];
    const best = rivals.length ? rivals.reduce((a, b) => (b.score > a.score ? b : a)) : null;
    const person = fillWithRival(state, org, dept.id, profession, level, best, size);
    if (person && nextLevels(profession, size, job.levelId).some((l) => l.id === level.id)) ctx.log(`${person.name} ${best && !best.external ? 'was promoted to' : 'was hired as'} ${level.title} at ${job.employer.name}.`, '🪑');
  }
  dept.vacancies = dept.vacancies.filter((x) => x.since >= state.character.age || x.professionId !== job.professionId);

  // The named people around you age; some leave.
  const supervisorBefore = job.supervisorId;
  for (const [levelId, ids] of Object.entries(dept.seats[job.professionId] ?? {})) {
    for (const id of [...ids]) {
      const p = org.people[id];
      if (!p) continue;
      p.age += 1;
      p.years += 1;
      p.performance = Math.round(clamp(p.performance + rng.float(-6, 6), 20, 98));
      const level = levelById(profession, levelId);
      if (!level) continue;
      const seats = seatsAt(org, dept.id, profession, level, size);
      const why = departure(rng, p);
      if (!why) continue;
      removeSeat(dept, job.professionId, levelId, id);
      rememberDeparture(state, org, p, why);
      delete org.people[id];
      // A head post's holder leaving leaves the post empty, to be filled like any seat.
      if (dept.head === id) dept.head = null;
      if (org.head === id) org.head = null;
      if (seats <= NAMED_SEATS || id === supervisorBefore) dept.vacancies.push({ professionId: job.professionId, levelId, since: state.character.age, why });
      if (id === supervisorBefore) ctx.log(`Your supervisor, ${p.name} (${p.title}), ${why}.`, '🪑');
    }
  }

  computeOpenings(state, job);

  churnTick(ctx, job);
  postTick(ctx, job);
  holdNamedSeats(state, org, job, size);

  // A new boss: the relationship starts over.
  const chain = chainOfCommand(state, job);
  const sup = chain?.supervisor;
  if (sup?.id && sup.id !== supervisorBefore) {
    if (supervisorBefore) {
      job.boss = Math.round(50 + (job.boss - 50) * 0.3);
      ctx.log([`You have a new supervisor: ${sup.name}, ${sup.title}.`, `A new boss: ${sup.name} (${sup.title}). Time to make a first impression.`, `${sup.name} took over as your ${sup.title.toLowerCase()}. New boss, new rules.`][state.character.age % 3], '🧑‍💼');
    }
    job.supervisorId = sup.id;
  }
}

/**
 * Late in the year, after every system that fills posts has run: no named post anywhere (an
 * under-secretary-general, a director-general) holds more people than it has seats. The career
 * tick only trims your own employer; other organisations fill seats too.
 */
export const NamedSeatsModule = {
  id: 'namedSeats',
  order: 998,
  setup(engine) {
    // Taking or leaving a post mid-year: the employer's named posts are trimmed at once.
    const trim = ({ ctx, job }) => {
      const org = job?.employer?.orgId && ctx.state.orgs?.byId?.[job.employer.orgId];
      if (org && !org.business && !org.military && org.size && org.departments) holdNamedSeats(ctx.state, org, ctx.state.career?.job ?? null, org.size);
    };
    engine.bus.on('career:hired', trim);
    engine.bus.on('career:separated', trim);
    engine.bus.on('career:promoted', trim);
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    for (const org of Object.values(state.orgs?.byId ?? {})) {
      if (org.business || org.military || !org.size || !org.departments) continue;
      holdNamedSeats(state, org, state.career?.job ?? null, org.size);
    }
  },
};
