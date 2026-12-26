/**
 * Volunteer services as organizations. Your fire company, rescue squad, SAR
 * team or flotilla is an organization in state.orgs (org.volunteer = true)
 * with a roster of named members and a few officer seats.
 *
 * Officer ranks are seats, not just experience: you're promoted into one
 * when a seat opens (members retire, move or step down). The top posts of
 * member-run services are elected: volunteer fire companies elect their
 * chief, rescue squads their captain and chief, Coast Guard Auxiliary
 * flotillas and divisions their commanders.
 *
 * As the elected leader you run the organization: recruit, fundraise,
 * apply for grants, appoint officers and discipline members.
 *
 * The officer corps grows and shrinks with the organization: a dozen
 * members have a chief and a lieutenant; a big multi-station department has
 * a captain for every station and a lieutenant for every ten or so members.
 * Abroad, a unit may belong to a national or state service (org.parent),
 * which funds it and appoints its officers instead of the membership
 * electing them.
 *
 * org.seats = { [rankIndex]: [memberId | 'PLAYER' | null] }
 * member.orgId links your membership to its organization.
 */
import { clamp } from '../../core/Random.js';
import { wageScale } from '../economy/EraEconomy.js';
import { yearlyCount, bumpYearly, randomName } from '../../core/State.js';
import { sideRng, initOrgs, findOrCreateOrg, seatHolders, personOf } from './Organizations.js';
import { getProfession } from '../career/JobTrees.js';
import { districtOf, growthTick, growthAction, districtScale, mergedKey } from './VolunteerGrowth.js';
import { volunteerParent, volunteerGrant } from '../world/CountryLaw.js';
import { abroadParent } from '../emergency/abroad/index.js';
import { REGIONS, stateIdOf } from '../life/Regions.js';

export const PLAYER = 'PLAYER';
export const CHIEF_ACTIONS = 3;

/** Officer seats per rank index, and which are elected by the membership. */
export const LEADERSHIP = {
  fire: { seats: { 4: 3, 5: 2, 6: 1 }, elected: [6], word: 'chief' },
  ambulance: { seats: { 4: 2, 5: 1, 6: 1 }, elected: [5, 6], word: 'captain' },
  sar: { seats: { 3: 4, 4: 2, 5: 1, 6: 1 }, elected: [6], word: 'commander' },
  police: { seats: { 4: 3, 5: 2, 6: 1 }, elected: [] },
  wildland: { seats: { 3: 4, 4: 2, 5: 1, 6: 1 }, elected: [] },
  auxiliary: { seats: { 3: 1, 4: 1 }, elected: [3, 4], word: 'commander' },
  cap: { seats: { 5: 1 }, elected: [] },
  cert: { seats: { 2: 2, 3: 1 }, elected: [] },
  redcross: { seats: { 2: 2, 3: 1 }, elected: [] },
  skiPatrol: { seats: { 3: 2, 4: 1 }, elected: [] },
  mrc: { seats: { 2: 2, 3: 1 }, elected: [] },
};

const leadershipOf = (serviceId) => LEADERSHIP[serviceId] ?? { seats: {}, elected: [] };
export const isSeatRank = (serviceId, idx) => Boolean(leadershipOf(serviceId).seats[idx]);
/** Elected by the membership — unless a parent service appoints its unit officers. */
export const isElectedRank = (serviceId, idx, org) => (!org?.parent || org.parent.elected) && leadershipOf(serviceId).elected.includes(idx);

/** The service a unit belongs to where you live (null: an independent agency). */
export function parentFor(state, serviceId) {
  const era = abroadParent(state, serviceId);
  if (era !== undefined) return era;
  const region = REGIONS[state.character.regionId];
  return volunteerParent(state.character.countryId ?? 'US', serviceId, { stateId: region ? stateIdOf(state) : null, area: (region?.name ?? '').split(',')[0] || null });
}
/** The grant scheme this unit applies to (null: none — its parent provides). */
export const grantFor = (state, org) => volunteerGrant(state.character.countryId ?? 'US', org.serviceId, org.parent);

/**
 * Officer seats for the organization's size: the configured seats are for a typical company of
 * about twenty; a dozen members have fewer, a big district more, with a station officer (the
 * rank below the head) for every station. The head is always one.
 */
export function seatTargets(serviceId, org) {
  const base = leadershipOf(serviceId).seats;
  const members = Object.keys(org.people ?? {}).length + 1;
  const stations = org.district?.stations ?? 1;
  const top = Math.max(...Object.keys(base).map(Number));
  const out = {};
  for (const [k, n] of Object.entries(base)) {
    const idx = Number(k);
    if (idx === top) { out[idx] = n; continue; }
    const scaled = Math.max(1, Math.round(n * Math.min(4, members / 22)));
    // A dozen volunteers have a chief and a lieutenant or two, no captain; each station has its officer.
    if (idx === top - 1) out[idx] = members < 12 && stations < 2 ? 0 : Math.max(scaled, stations);
    else out[idx] = scaled;
  }
  return out;
}
/** Grow or shrink the officer corps to fit: new seats open empty; surplus officers return to the ranks (never you). */
export function syncSeats(org, service) {
  const targets = seatTargets(service.id, org);
  for (const [k, n] of Object.entries(targets)) {
    const seats = (org.seats[k] ??= []);
    while (seats.length < n) seats.push(null);
    while (seats.length > n) {
      let i = seats.indexOf(null);
      if (i < 0) i = seats.findLastIndex((id) => id !== PLAYER);
      if (i < 0) break;
      const p = org.people[seats[i]];
      if (p) { p.rankIndex = Math.max(0, Number(k) - 1); p.title = service.ranks[p.rankIndex]?.title ?? p.title; }
      seats.splice(i, 1);
    }
  }
}
export const topRank = (serviceId) => Math.max(-1, ...Object.keys(leadershipOf(serviceId).seats).map(Number));

function npc(rng, org, rankIndex, ranks) {
  const gender = rng.pick(['male', 'female']);
  const n = randomName(rng, gender);
  const p = { id: rng.id('vm_'), name: `${n.firstName} ${n.lastName}`, gender, age: rng.int(19, 66), rankIndex, title: ranks[rankIndex]?.title ?? '', years: rng.int(0, 20), rel: rng.int(35, 70), performance: rng.int(40, 85), discipline: 0 };
  org.people[p.id] = p;
  return p;
}

/**
 * The headquarters of the service a unit belongs to (a state SES, FENZ, the THW): a real
 * organization with a commissioner, a deputy, directorates and region controllers, and paid
 * staff — the emergency-management career. null for independent or council-run units.
 */
/**
 * Which kind of organization a parent service is: a fire service is run by firefighters, a police
 * service by police, an ambulance service by paramedics — only the civil-defence and SES-style
 * services (rescue, response teams) are emergency-management agencies. A parent's career, by the
 * volunteer service a unit belongs to.
 */
const HQ_CAREER = { fire: 'fire', wildland: 'stateFire', police: 'police', ambulance: 'ems', mrc: 'publicHealth', sar: 'emergencyManagement', cert: 'emergencyManagement', auxiliary: 'emergencyManagement', cap: 'emergencyManagement', redcross: 'nonprofit', skiPatrol: null };
export const hqCareer = (org) => (org?.serviceId in HQ_CAREER ? HQ_CAREER[org.serviceId] : 'emergencyManagement');

export function ensureHq(state, org) {
  const parent = org?.parent;
  if (!parent || parent.level === 'municipal') return null;
  const career = hqCareer(org);
  if (!career) return null;
  const name = parent.name.replace(/^the /, '').replace(/^./, (c) => c.toUpperCase());
  // One headquarters per parent service (a fire service and a rescue service are different bodies).
  const where = parent.level === 'national' ? 'national headquarters' : 'state headquarters';
  const hq = findOrCreateOrg(state, getProfession(career), org.regionId ?? state.character.regionId, { name: `${name} — ${where}` });
  if (!hq) return null;
  org.hqId = hq.id;
  hq.volunteerHq = true;
  hq.hqCareer = career;
  // Emergency-management services: your region's controller and the volunteer services manager are named people.
  if (career === 'emergencyManagement') {
    seatHolders(state, hq, 'operations', 'emergencyManagement', 'controller', 1);
    seatHolders(state, hq, 'operations', 'emergencyManagement', 'volunteerServices', 1);
  }
  return hq;
}
/** The headquarters' leadership, for display (no generation). */
export function hqLeaders(state, org) {
  const hq = state.orgs?.byId?.[org?.hqId];
  if (!hq) return null;
  const head = personOf(hq, hq.head);
  const ops = personOf(hq, hq.departments?.operations?.head);
  const em = (hq.hqCareer ?? 'emergencyManagement') === 'emergencyManagement';
  const [controller] = em ? seatHolders(state, hq, 'operations', 'emergencyManagement', 'controller', 1, false) : [];
  const [volunteers] = em ? seatHolders(state, hq, 'operations', 'emergencyManagement', 'volunteerServices', 1, false) : [];
  return { hq, head, ops, controller, volunteers, career: hq.hqCareer ?? 'emergencyManagement', staff: Object.values(hq.departments ?? {}).reduce((n, d) => n + (d.headcount ?? 0), 0) };
}

/** Find or build the organization behind your membership. */
export function ensureVolunteerOrg(state, service, member) {
  initOrgs(state);
  const key = `vol:${service.id}:${member.unit}`;
  let org = state.orgs.byId[key];
  const rng = sideRng(state);
  if (!org) {
    org = { id: key, typeId: `volunteer:${service.id}`, volunteer: true, serviceId: service.id, name: member.unit, regionId: state.character.regionId, countryId: state.character.countryId ?? 'US', parent: parentFor(state, service.id), people: {}, departments: {}, head: null, seats: {}, readiness: rng.int(50, 70), funds: service.trainingBudget * 2, nextElection: state.character.age + rng.int(1, 2) };
    const roster = rng.int(12, 30);
    for (let i = 0; i < roster; i++) npc(rng, org, rng.weighted([[0, 4], [1, 4], [2, 3], [3, 2]], ([, w]) => w)[0], service.ranks);
    for (const [idx, n] of Object.entries(seatTargets(service.id, org))) org.seats[idx] = Array.from({ length: n }, () => npc(rng, org, Number(idx), service.ranks).id);
    state.orgs.byId[key] = org;
  }
  // Old saves: who the unit belongs to.
  if (org.parent === undefined) org.parent = parentFor(state, service.id);
  // Old saves put every parent under an emergency-management agency: rebuild it as the right kind.
  if (org.parent && org.hqId && (state.orgs.byId[org.hqId]?.hqCareer ?? 'emergencyManagement') !== hqCareer(org)) org.hqId = null;
  if (org.parent && !org.hqId) ensureHq(state, org);
  member.orgId = key;
  // Old saves: a member already at an officer rank holds a seat.
  if (isSeatRank(service.id, member.rankIndex) && !(org.seats[member.rankIndex] ??= []).includes(PLAYER)) seatPlayer(org, member.rankIndex);
  return org;
}

function seatPlayer(org, idx) {
  for (const seats of Object.values(org.seats)) {
    const i = seats.indexOf(PLAYER);
    if (i >= 0) seats[i] = null;
  }
  const seats = org.seats[idx];
  if (!seats) return;
  // A unit too small for this rank's seat makes one for you.
  if (!seats.length) seats.push(null);
  let i = seats.indexOf(null);
  if (i < 0) {
    // Displace the least senior holder back to the ranks.
    i = 0;
    const p = org.people[seats[0]];
    if (p) p.rankIndex = Math.max(0, Number(idx) - 1);
  }
  seats[i] = PLAYER;
}

/** Is there a seat open for you at this rank (or no seat needed)? */
export function seatOpen(org, serviceId, idx) {
  if (!isSeatRank(serviceId, idx)) return true;
  if (isElectedRank(serviceId, idx, org)) return false;
  return (org.seats[idx] ?? []).includes(null);
}

export function takeSeat(org, idx) {
  if (org.seats[idx]) seatPlayer(org, idx);
}

/** You left: your seat goes to the next member in line. */
export function releaseVolunteerOrg(state, orgId) {
  const org = state.orgs?.byId?.[orgId];
  if (!org?.volunteer) return;
  for (const seats of Object.values(org.seats)) {
    const i = seats.indexOf(PLAYER);
    if (i >= 0) seats[i] = null;
  }
}

export const officers = (org, ranks) => Object.entries(org.seats).sort(([a], [b]) => Number(b) - Number(a))
  .flatMap(([idx, seats]) => seats.map((id) => ({ idx: Number(idx), title: ranks[idx]?.title ?? '', person: id === PLAYER ? 'PLAYER' : id ? org.people[id] : null })));

export const roster = (org) => Object.values(org.people).filter((p) => !Object.values(org.seats).some((s) => s.includes(p.id)));
export const leadsOrg = (org, serviceId) => {
  const top = topRank(serviceId);
  return top >= 0 && (org.seats[top] ?? []).includes(PLAYER);
};

/** Yearly: turnover opens seats, members fill them, readiness drifts, elections come due. */
export function volunteerOrgTick(ctx, service, member) {
  const { state, rng } = ctx;
  const org = ensureVolunteerOrg(state, service, member);
  for (const p of Object.values(org.people)) p.years += 1;
  // The agency's established strength: what it has built up to (mergers, stations and recruiting raise it).
  org.strength = Math.max(org.strength ?? 0, Object.keys(org.people).length);
  // Members leave (moves, burnout, age).
  for (const p of Object.values(org.people)) {
    if (!rng.chance(p.age > 62 ? 0.25 : 0.1)) continue;
    delete org.people[p.id];
    for (const seats of Object.values(org.seats)) { const i = seats.indexOf(p.id); if (i >= 0) seats[i] = null; }
  }
  const size = Object.keys(org.people).length;
  // An agency recruits back up to its established strength (which mergers and new stations raise);
  // recruitment drives add to it for a while. More stations draw more members.
  const target = Math.max(org.strength, Math.round((10 + (org.recruited ?? 0)) * districtScale(org)));
  for (let i = size; i < target; i++) npc(rng, org, 0, service.ranks);
  org.recruited = Math.max(0, (org.recruited ?? 0) - 2);
  syncSeats(org, service);
  // Members work their way up the ranks below the officer seats with service (probie → firefighter → senior).
  const firstSeat = Math.min(...Object.keys(org.seats).map(Number), service.ranks.length);
  for (const p of roster(org)) {
    if (p.rankIndex < firstSeat - 1 && p.years >= (p.rankIndex + 1) * 2 && rng.chance(0.45)) {
      p.rankIndex += 1;
      p.title = service.ranks[p.rankIndex]?.title ?? p.title;
    }
  }
  // Empty seats go to the most senior member below (if you're not ready for it); where nobody holds the
  // rank just below, the strongest member from further down steps up — the seat isn't left vacant.
  // (Elected posts that fall vacant between elections are filled by the officers until the vote.)
  for (const [idx, seats] of Object.entries(org.seats).sort(([a], [b]) => Number(b) - Number(a))) {
    for (let i = 0; i < seats.length; i++) {
      if (seats[i] !== null) continue;
      if (Number(idx) === member.rankIndex + 1 && !isElectedRank(service.id, Number(idx), org) && rng.chance(0.6)) continue; // held open for you
      // The officers a rank below are first in line (their seats then open in turn), then the ranks.
      const below = (org.seats[Number(idx) - 1] ?? []).filter((id) => id && id !== PLAYER).map((id) => org.people[id]).filter(Boolean);
      const pool = [...below, ...roster(org)].sort((a, b) => b.rankIndex - a.rankIndex || b.years - a.years || b.performance - a.performance);
      const pick = pool.find((p) => p.rankIndex >= Number(idx) - 1) ?? pool.find((p) => p.years >= 3) ?? pool[0];
      if (!pick) continue;
      const acting = pick.rankIndex < Number(idx) - 1;
      if (below.includes(pick)) { const old = org.seats[Number(idx) - 1]; old[old.indexOf(pick.id)] = null; }
      pick.rankIndex = Number(idx);
      pick.title = service.ranks[idx].title;
      seats[i] = pick.id;
      if (acting && Number(idx) === topRank(service.id)) ctx.log(`${pick.name} stepped up to lead ${org.name} as ${pick.title}.`, service.icon, 'muted');
    }
  }
  const avgPerf = Object.values(org.people).reduce((s, p) => s + p.performance, 0) / Math.max(1, Object.keys(org.people).length);
  org.readiness = Math.round(clamp(org.readiness * 0.6 + avgPerf * 0.4 + (org.funds > service.trainingBudget ? 3 : -3), 0, 100));
  if (leadsOrg(org, service.id)) {
    org.funds = Math.max(0, org.funds - service.trainingBudget);
    member.xp += 10;
    if (org.readiness < 35 && rng.chance(0.3)) ctx.log(`${org.name} is struggling: too few members show up for calls. The membership is grumbling about leadership.`, service.icon, 'warn');
  }
  districtOf(org, rng, state.orgs?.mergedVolunteer?.[mergedKey(org)]);
  growthTick(ctx, org, service, member, leadsOrg(org, service.id));
  // On-call (retained) firefighters are paid a retainer and for every call and drill.
  if (org.parent?.paid === 'oncall') ctx.earn(Math.round((1500 + member.rankIndex * 400) * wageScale(ctx.state)), `On-call retainer — ${org.name}`, { wage: true });
  // Elections (a parent service appoints instead).
  const elected = org.parent && !org.parent.elected ? [] : leadershipOf(service.id).elected;
  if (elected.length && state.character.age >= org.nextElection) {
    org.nextElection = state.character.age + 2;
    // You can run from the rank below — or two below, where the unit is too small to have that rank's seat.
    const post = [...elected].reverse().find((idx) => member.rankIndex >= idx - 1 || (!org.seats[idx - 1]?.length && member.rankIndex >= idx - 2)) ?? null;
    if (post != null && !state.prompts.some((p) => p.type === 'emergency.election')) {
      const incumbentIsYou = (org.seats[post] ?? []).includes(PLAYER);
      ctx.prompt({
        type: 'emergency.election',
        icon: '🗳️',
        title: `${org.name}: Election for ${service.ranks[post].title}`,
        text: incumbentIsYou ? `Your term as ${service.ranks[post].title} is up. The membership votes this month.` : `The membership elects a new ${service.ranks[post].title} this month. Members have asked whether you'll run.`,
        options: [
          { id: 'run', label: incumbentIsYou ? '🗳️ Run for another term' : '🗳️ Run for the post', hint: `About ${Math.round(electionOdds(org, member, post, incumbentIsYou) * 100)}% to win` },
          { id: 'pass', label: incumbentIsYou ? '🙋 Step down' : '🙅 Don\'t run' },
        ],
        data: { serviceId: service.id, post },
      });
    }
  }
  return org;
}

export function electionOdds(org, member, post, incumbent) {
  const people = Object.values(org.people);
  const rel = people.length ? people.reduce((s, p) => s + p.rel, 0) / people.length : 50;
  return clamp(0.3 + (rel - 50) / 80 + Math.min(member.years, 15) * 0.015 + Math.min(member.saves, 20) * 0.006 + (incumbent ? 0.15 + (org.readiness - 55) / 150 : 0) + (member.rankIndex >= post ? 0.05 : 0), 0.05, 0.92);
}

/** Resolve an election: win the seat (and the rank), or someone else does. */
export function resolveElection(ctx, service, member, post, run) {
  const { state, rng } = ctx;
  const org = ensureVolunteerOrg(state, service, member);
  const incumbent = (org.seats[post] ?? []).includes(PLAYER);
  const title = service.ranks[post].title;
  if (run && rng.chance(electionOdds(org, member, post, incumbent))) {
    takeSeat(org, post);
    member.rankIndex = Math.max(member.rankIndex, post);
    member.elected = { post, since: member.elected?.post === post ? member.elected.since : state.character.age };
    ctx.log(incumbent ? `The membership re-elected you ${title} of ${org.name}.` : `You were elected ${title} of ${org.name}!`, '🗳️', 'milestone');
    ctx.toast(`Elected ${title}`, 'good');
    ctx.stat('happiness', 6);
    return true;
  }
  // You lose (or step down): the post goes to another member.
  if (incumbent) {
    const i = org.seats[post].indexOf(PLAYER);
    org.seats[post][i] = null;
    member.rankIndex = Math.max(0, post - 1);
    member.elected = null;
    if (org.seats[post - 1]) seatPlayer(org, post - 1);
  }
  const winner = roster(org).sort((a, b) => b.years - a.years)[0] ?? npc(rng, org, post, service.ranks);
  winner.rankIndex = post;
  winner.title = title;
  const seats = (org.seats[post] ??= [null]);
  const free = seats.indexOf(null);
  if (free >= 0) seats[free] = winner.id;
  else if (!seats.includes(PLAYER)) seats[0] = winner.id;
  ctx.log(run ? `${winner.name} won the election for ${title}.` : `${winner.name} was elected ${title}.`, '🗳️', run ? 'warn' : 'muted');
  if (run) ctx.stat('happiness', -4);
  return false;
}

/* ------------------------------------------------------------------ */
/* Leading a volunteer organization                                    */
/* ------------------------------------------------------------------ */

function useAction(ctx) {
  if (yearlyCount(ctx.state, 'emergency.lead') >= CHIEF_ACTIONS) {
    ctx.toast(`You've used your ${CHIEF_ACTIONS} leadership actions this year.`, 'warn');
    return false;
  }
  bumpYearly(ctx.state, 'emergency.lead');
  return true;
}

/** Actions for the elected (or appointed) head: arg = `${serviceId}` or `${serviceId}:${memberId}`. */
export function leaderAction(ctx, services, kind, arg) {
  const { state, rng } = ctx;
  const [serviceId, targetId] = String(arg).split(':');
  const service = services[serviceId];
  const member = state.emergency[serviceId];
  if (!service || !member) return;
  const org = ensureVolunteerOrg(state, service, member);
  if (!leadsOrg(org, serviceId)) return ctx.toast(`Only the ${service.ranks[topRank(serviceId)].title} can do that.`, 'warn');
  if (kind === 'grant' && yearlyCount(state, `equip.grant.vol.${serviceId}`)) return ctx.toast('One grant application a year', 'warn');
  if (!useAction(ctx)) return;
  if (['expand', 'merge', 'contract', 'hire', 'paidChief'].includes(kind)) {
    districtOf(org, rng);
    return growthAction(ctx, org, service, member, kind, targetId);
  }
  if (kind === 'recruit') {
    org.recruited = (org.recruited ?? 0) + rng.int(2, 5);
    for (let i = 0; i < rng.int(2, 4); i++) npc(rng, org, 0, service.ranks);
    ctx.log(`You ran a recruitment drive for ${org.name}: open house, social media and a booth at the county fair.`, '📣', 'good');
  } else if (kind === 'fundraise') {
    const raised = rng.int(4, 15) * 1000;
    org.funds += raised;
    ctx.stat('stress', 2);
    ctx.log(`${rng.pick(['The pancake breakfast', 'The boot drive', 'The gun raffle', 'The chicken barbecue', 'The holiday tree sale'])} raised $${raised.toLocaleString()} for ${org.name}.`, '🥞', 'good');
  } else if (kind === 'grant') {
    applyForFunding(ctx, org, serviceId);
  } else {
    const p = org.people[targetId];
    if (!p) return ctx.toast('No such member', 'warn');
    if (kind === 'commend') {
      p.rel = Math.min(100, p.rel + 10);
      p.performance = Math.min(100, p.performance + 4);
      ctx.log(`You recognized ${p.name} at the monthly meeting.`, '🎖️', 'good');
    } else if (kind === 'discipline') {
      p.discipline += 1;
      p.performance = Math.min(100, p.performance + 6);
      p.rel = Math.max(0, p.rel - 12);
      for (const o of Object.values(org.people)) if (o !== p && rng.chance(0.2)) o.rel = Math.max(0, o.rel - 3);
      if (p.discipline >= 3) {
        delete org.people[p.id];
        for (const seats of Object.values(org.seats)) { const i = seats.indexOf(p.id); if (i >= 0) seats[i] = null; }
        ctx.log(`The membership voted to expel ${p.name}.`, '🚪', 'warn');
      } else ctx.log(`You suspended ${p.name} from responding for a month.`, '⚖️', 'warn');
    } else if (kind === 'appoint') {
      const idx = Object.keys(org.seats).map(Number).filter((i) => !isElectedRank(serviceId, i, org) && i < topRank(serviceId)).find((i) => org.seats[i].includes(null));
      if (idx == null) return ctx.toast('No open officer seat', 'warn');
      org.seats[idx][org.seats[idx].indexOf(null)] = p.id;
      p.rankIndex = idx;
      p.title = service.ranks[idx].title;
      p.rel = Math.min(100, p.rel + 15);
      ctx.log(`You appointed ${p.name} ${p.title}.`, '⭐', 'good');
    }
  }
}

/**
 * One grant round a year, shared with the equipment screen's grant for a specific model:
 * cash for the equipment fund (the unit's funds pay for apparatus too). A unit under a
 * parent service with no grant scheme asks the parent for a capital allocation instead.
 */
export function applyForFunding(ctx, org, serviceId) {
  const { state, rng } = ctx;
  const key = `equip.grant.vol.${serviceId}`;
  if (yearlyCount(state, key)) return ctx.toast('One grant application a year', 'warn');
  bumpYearly(state, key);
  const scheme = grantFor(state, org);
  const parent = org.parent;
  ctx.stat('stress', 2);
  const odds = scheme ? clamp(0.25 + (state.stats.smarts - 50) / 200 + (org.readiness - 60) / 300, 0.1, 0.6) : clamp(0.35 + (org.readiness - 55) / 120, 0.15, 0.75);
  if (!rng.chance(odds)) {
    return ctx.log(scheme ? `The application for ${scheme} was turned down this round. Most first applications fail.` : `${parent.name} put ${org.name}'s request for new equipment money back a year.`, '🏛️', 'warn');
  }
  const stations = org.district?.stations ?? 1;
  const amount = rng.int(40, 300) * 1000 * Math.min(3, 1 + (stations - 1) * 0.5) * (scheme ? 1 : 0.6);
  const grant = Math.round(amount / 1000) * 1000;
  org.funds += grant;
  org.readiness = Math.min(100, org.readiness + 5);
  ctx.log(scheme ? `${org.name} won ${scheme}: $${grant.toLocaleString()} for equipment.` : `${parent.name} allocated $${grant.toLocaleString()} to ${org.name} for equipment.`, '🏛️', 'good');
  ctx.toast('Funding awarded', 'good');
  return grant;
}
