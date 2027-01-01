/**
 * Wings, earned: each flying qualification is written into the service record when it is won — the
 * country, service and branch that awarded it, the role (pilot, aircrew, astronaut), the year, and
 * where the flying was taught — so that the badge follows the flyer, not the uniform of the day
 * (ui/WornWings.js decides which of them a later uniform may carry).
 *
 *   Own wings        a flyer's own service awards them at the end of flight training (approximation:
 *                    after a year in a flying job)
 *   BCATP            British, Australian and New Zealand aircrew trained in Canada under the British
 *                    Commonwealth Air Training Plan, 1940–45 (approximation: every one of them; their
 *                    own air force's wings, not Canada's)
 *   Trained in the US  the Bundeswehr's Luftwaffe from 1956, the JASDF's first pilots (1954–64), and
 *                    NATO's Euro-NATO Joint Jet Pilot Training at Sheppard from 1981 (Belgium, Denmark,
 *                    Greece, Italy, the Netherlands, Norway, Portugal, Spain, Turkey): the USAF's wings as
 *                    well as their own (approximation: half of ENJJPT's nations' pilots)
 *   Exchanges        a pilot officer may fly a tour with an allied air force and earn its wings: the US
 *                    and the RAF, the RAAF, the RCAF and the Luftwaffe (from 1950, approximation: about
 *                    one pilot in twenty-five a year of service, once in a career)
 *   Astronauts       a service flyer chosen as an astronaut earns the astronaut's wings (state.space)
 *
 * Its own random stream.
 *
 * state.military.wings = [{ cc, branch, service, role, trade, year, trainedAt, scheme, foreign, tour }]
 *   foreign: earned from a country other than the one served (an exchange, or training abroad)
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { MOS } from './MOS.js';
import { branchOf } from './MilitaryEngine.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 7919) ^ (state.character.age * 1297 + 0x5ee)) >>> 0);

/**
 * Who flies, from the military job: pilots and aviators wear pilots' wings, flight engineers and
 * aircrewmen aircrew wings; mechanics and air traffic controllers none. (Old saves without a job:
 * aviation officers are pilots, aviation enlisted aircrew.)
 */
export function flyingRole(t) {
  const m = t?.mos ? MOS[t.mos] : null;
  if (m) {
    if (/Aviator|Pilot/.test(m.title) && m.pilot) return { role: 'pilot' };
    if (m.pilot || /Rescue Swimmer|Aircrew/.test(m.title)) return { role: 'aircrew', trade: /Engineer/.test(m.title) ? 'engineer' : null };
    return null;
  }
  return t?.specialty === 'aviation' ? { role: t.track === 'enlisted' ? 'aircrew' : 'pilot' } : null;
}

const BCATP = ['GB', 'AU', 'NZ'];
const ENJJPT = ['BE', 'DK', 'GR', 'IT', 'NL', 'NO', 'PT', 'ES', 'TR'];
/** Allies a pilot may fly an exchange tour with, by his own country. */
const EXCHANGE = { US: ['GB', 'AU', 'CA', 'DE'], GB: ['US', 'AU', 'CA'], AU: ['US', 'GB'], CA: ['US', 'GB'], DE: ['US'] };
const serviceName = (cc, branch) => { try { return branchOf({ nation: cc === 'US' ? undefined : cc, branch })?.name ?? branch; } catch { return branch; } };
const nationOf = (t) => t.nation ?? 'US';
const has = (list, e) => list.some((w) => w.cc === e.cc && w.branch === e.branch && w.role === e.role);

/** Where a new flyer of this country learned to fly, in the year: { trainedAt, scheme, alsoUS }. */
export function trainingOf(cc, branch, y, rng = null) {
  if (BCATP.includes(cc) && ['airforce', 'navy'].includes(branch) && y >= 1940 && y <= 1945) return { trainedAt: 'CA', scheme: 'British Commonwealth Air Training Plan' };
  if (cc === 'DE' && branch === 'airforce' && y >= 1956) return { trainedAt: 'US', scheme: y >= 1981 ? 'Euro-NATO Joint Jet Pilot Training, Sheppard AFB' : 'USAF pilot training', alsoUS: true };
  if (cc === 'JP' && branch === 'airforce' && y >= 1954 && y <= 1964) return { trainedAt: 'US', scheme: 'USAF pilot training', alsoUS: true };
  if (ENJJPT.includes(cc) && branch === 'airforce' && y >= 1981 && (rng ? rng.chance(0.5) : true)) return { trainedAt: 'US', scheme: 'Euro-NATO Joint Jet Pilot Training, Sheppard AFB', alsoUS: true };
  return { trainedAt: cc, scheme: null };
}

/** Write any wings won this year into the record. Returns the entries added. */
export function recordWings(state, y = yearNow(state), rng = rngOf(state)) {
  const svc = state.military?.service;
  if (!svc) return [];
  const list = (state.military.wings ??= []);
  const added = [];
  const cc = nationOf(svc);
  const fly = flyingRole(svc);
  if (fly && (svc.yearsOfService ?? 0) >= 1) {
    const own = { cc, branch: svc.branch, service: serviceName(cc, svc.branch), role: fly.role, trade: fly.trade ?? null, year: y, foreign: false, tour: svc.joinedAge ?? null };
    if (!has(list, own)) {
      const tr = trainingOf(cc, svc.branch, y, rng);
      Object.assign(own, { trainedAt: tr.trainedAt, scheme: tr.scheme });
      list.push(own); added.push(own);
      if (tr.alsoUS && fly.role === 'pilot') {
        const us = { cc: 'US', branch: 'airforce', service: 'U.S. Air Force', role: 'pilot', trade: null, year: y, trainedAt: 'US', scheme: tr.scheme, foreign: true, tour: own.tour };
        if (!has(list, us)) { list.push(us); added.push(us); }
      }
    }
    // An exchange tour with an ally's air force, once in a career.
    const allies = EXCHANGE[cc];
    if (fly.role === 'pilot' && svc.track !== 'enlisted' && allies && y >= 1950 && (svc.yearsOfService ?? 0) >= 4 && !list.some((w) => w.scheme === 'exchange') && rng.chance(0.04)) {
      const to = allies[rng.int(0, allies.length - 1)];
      const ex = { cc: to, branch: 'airforce', service: serviceName(to, 'airforce'), role: 'pilot', trade: null, year: y, trainedAt: to, scheme: 'exchange', foreign: true, tour: own.tour };
      if (!has(list, ex)) { list.push(ex); added.push(ex); }
    }
  }
  // A service flyer chosen as an astronaut.
  const sp = state.space;
  if (sp && ['astronaut', 'veteran'].includes(sp.status) && list.some((w) => !w.foreign && w.role === 'pilot') && !list.some((w) => w.role === 'astronaut')) {
    const e = { cc, branch: svc.branch, service: serviceName(cc, svc.branch), role: 'astronaut', trade: null, year: sp.since ?? y, trainedAt: cc, scheme: null, foreign: false, tour: svc.joinedAge ?? null };
    list.push(e); added.push(e);
  }
  return added;
}

export const EarnedWingsModule = {
  id: 'earnedWings',
  order: 28.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.military?.service) return;
    recordWings(state, yearNow(state), rngOf(state));
  },
};
