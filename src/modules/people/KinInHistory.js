/**
 * The people around you living through the same history: a brother who signs a guest-worker
 * contract and sends money home, a sister who goes north to Chicago, a cousin who joins the
 * struggle and doesn't come back, the family left behind when you went into hiding, a friend
 * arrested under the law that could have taken you.
 *
 * Marks on people: away, abroad (country), north (city), struggle (campaign id).
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { ageOf } from './People.js';
import { personDies } from './PeopleEngine.js';
import { SCHEMES } from '../world/ContractLabour.js';
import { CAMPAIGNS } from '../world/Resistance.js';
import { PLACES } from '../world/Shoah.js';
import { NAZI_RULE } from '../community/FaithOfTheDay.js';
import { groupHere, africanDescent } from './Ancestry.js';
import { stateIdOf } from '../life/Regions.js';
import { COUNTRIES } from '../world/Countries.js';
import { gay } from './PrivateLives.js';
import { sexBetweenMenCriminal } from '../legal/LawOfTheDay.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 8221) ^ (state.character.age * 389 + 0x6b + salt)) >>> 0);
const KIN = ['sibling', 'child', 'spouse', 'cousin', 'friend'];
const SOUTH = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA', 'KY'];
const NORTH = { chicago: 'Chicago', detroit: 'Detroit', nyc: 'New York', losangeles: 'Los Angeles' };
const label = (p) => ({ sibling: p.gender === 'female' ? 'sister' : 'brother', child: p.gender === 'female' ? 'daughter' : 'son', spouse: p.gender === 'female' ? 'wife' : 'husband', cousin: 'cousin', friend: 'friend' }[p.relation] ?? 'relative');

export function kinYear(ctx) {
  const { state } = ctx;
  if (!state.character.alive || !state.era) return;
  const y = yearNow(state);
  const c = cc(state);
  const rng = rngOf(state);
  const g = groupHere(state);
  const people = (state.people?.list ?? []).filter((p) => p.alive !== false && KIN.includes(p.relation) && !p.away);
  let events = 0;
  for (const p of people) {
    if (events >= 2) break;
    const a = ageOf(state, p);
    // Contract labour: off to Germany, the Rand, the Gulf.
    if (a >= 18 && a <= 45 && !p.abroad && p.relation !== 'spouse' && p.relation !== 'friend') {
      const scheme = Object.entries(SCHEMES).find(([, s]) => s.from[c] <= y && y >= s.years[0] && y <= s.years[1] && (!s.gender || s.gender === p.gender) && s.jobs[p.gender]);
      if (scheme && rng.chance(0.03)) {
        const to = rng.pick(scheme[1].to);
        Object.assign(p, { abroad: to, away: true });
        ctx.log(`Your ${label(p)} ${p.firstName} signed on with ${scheme[1].name} and left for ${COUNTRIES[to]?.name ?? to}. A money order comes every month or two.`, '🧳', 'info');
        events += 1;
        continue;
      }
    }
    // The Great Migration.
    if (c === 'US' && africanDescent(state) && SOUTH.includes(stateIdOf(state)) && y >= 1916 && y <= 1970 && a >= 17 && a <= 40 && !p.north && p.relation !== 'spouse' && rng.chance(0.04)) {
      p.north = rng.pick(Object.keys(NORTH));
      p.away = true;
      ctx.log(`Your ${label(p)} ${p.firstName} took the train north to ${NORTH[p.north]}. The letters talk about the wages, and the cold.`, '🚂', 'info');
      events += 1;
      continue;
    }
    // The struggle: someone you love joins it.
    if (a >= 16 && a <= 40 && !p.struggle) {
      const camp = Object.entries(CAMPAIGNS).find(([, k]) => k.where.includes(c) && y >= k.from && y <= k.to && (k.who ?? ['native', 'mixed', 'indian']).includes(g));
      if (camp && rng.chance(0.05)) {
        p.struggle = camp[0];
        events += 1;
        const k = camp[1];
        if (k.armed && rng.chance(0.12)) { personDies(ctx, p, `killed in ${k.title}`); continue; }
        if (rng.chance(0.3)) { ctx.log(`Your ${label(p)} ${p.firstName} was arrested for ${k.title}. You visited on Sundays with food.`, '⛓️', 'bad'); ctx.stat('stress', 5); continue; }
        ctx.log(`Your ${label(p)} ${p.firstName} joined ${k.title}. Nobody in the family asks where they go at night.`, '✊', 'info');
        continue;
      }
    }
  }
  // Remittances from those abroad.
  const abroad = (state.people?.list ?? []).filter((p) => p.alive !== false && p.abroad && ['sibling', 'child'].includes(p.relation));
  if (abroad.length && state.character.age >= 16) ctx.earn(ctx.today(400 * abroad.length), 'Money sent home by family abroad');
  // The Shoah: the family you could not take into hiding with you.
  const sh = state.shoah;
  const from = sh?.hidden?.cc ?? sh?.partisan?.cc ?? state.migration?.birthCountry ?? c;
  if (sh && (sh.hidden || sh.fled || sh.kinder || sh.partisan) && !sh.kinLost && NAZI_RULE[from] && y >= (PLACES[from]?.deport ?? 1942)) {
    sh.kinLost = y;
    const left = (state.people?.list ?? []).filter((p) => p.alive !== false && ['mother', 'father', 'sibling', 'grandparent'].includes(p.relation) && !p.away);
    for (const p of left) if (rng.chance(p.relation === 'grandparent' ? 0.9 : 0.65)) personDies(ctx, p, 'deported and murdered');
  }
  // A friend arrested under the law that could have taken you.
  if (gay(state) && sexBetweenMenCriminal(state) && state.character.gender === 'male' && rng.chance(0.03)) {
    const f = (state.people?.list ?? []).find((p) => p.alive !== false && p.relation === 'friend' && p.gender === 'male');
    if (f && !f.arrested) {
      f.arrested = y;
      ctx.log(`${f.firstName} was arrested in a police sting at a public lavatory. His name was in the paper; he lost his job, and stopped answering the door.`, '📰', 'bad');
      ctx.stat('stress', 6);
    }
  }
}

export const KinInHistoryModule = {
  id: 'kinInHistory',
  order: 15.2,
  onAgeUp(ctx) { kinYear(ctx); },
};
