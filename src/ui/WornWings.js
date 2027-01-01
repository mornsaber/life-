/**
 * Which of a flyer's earned wings (modules/military/EarnedWings.js) a uniform carries, by the rules of
 * the wearer's service and era, and how the record describes them.
 *
 *   Own wings       the service's own, on the left breast above the ribbons, drawn in the pattern of
 *                   today and with the rating the years have brought (a pilot who becomes a general
 *                   still wears command pilot wings, whatever job he now holds)
 *   Transfers       America's Army aviators who went over to the new Air Force in 1947 kept their
 *                   rating and wore its wings; another American service's wings are worn where the
 *                   wearer has none of his own (approximation: the services differ in detail)
 *   Astronauts      the astronaut's wings in place of the pilot's
 *   Foreign wings   American forces: one foreign badge, over the right breast pocket (AR 670-1, AFI
 *                   36-2903); the Bundeswehr: on the right breast, as its pilots trained in America
 *                   wear the USAF's; the RAF and the Commonwealth: kept in the record, not worn on
 *                   the uniform (approximation: wartime practice varied); elsewhere: not worn
 *   Airlines        an airline's wings go on its own uniform only (ui/Workwear.js): the service's stay
 *                   in the record
 *
 *   earnedWings(state)      every pair earned, oldest first (recorded; for tours before the record,
 *                           worked out as a year after joining a flying job)
 *   wornWings(state, tour, y)   { own, foreign, kept }: own and foreign { svg, label, at, entry }
 *   wingsLine(entry)        "RAF pilot's wings · Royal Air Force, 1942 · trained in Canada (BCATP)"
 */
import { flyingRole } from '../modules/military/EarnedWings.js';
import { yearNow } from '../modules/world/Eras.js';
import { emergent } from '../modules/industry/IndustryEngine.js';
import { COUNTRIES } from '../modules/world/Countries.js';
import { militaryWings } from './Wings.js';
import { astronautWings } from './Wings.js';

const nationOf = (t) => t?.nation ?? 'US';
const same = (a, b) => a.cc === b.cc && a.branch === b.branch && a.role === b.role;
const born = (state) => state.character.birthYear ?? yearNow(state) - state.character.age;

/** A pair as awarded (the pattern of its year), or null where none existed. */
function drawn(e, y, yos = 0) {
  if (e.role === 'astronaut') return { svg: astronautWings(), label: 'Astronaut wings', at: 'breast' };
  const spec = { cc: e.cc, branch: e.branch, role: e.role, trade: e.trade ?? null, yos };
  return militaryWings(spec, y) ?? militaryWings(spec, Math.max(y, 1918)) ?? militaryWings({ ...spec, cc: 'XX' }, Math.max(y, 1918));
}

/** Every pair earned, oldest first. */
export function earnedWings(state) {
  const rec = [...(state.military?.wings ?? [])];
  const tours = [...(state.military?.history ?? []), state.military?.service].filter(Boolean);
  const now = yearNow(state);
  for (const t of tours) {
    const fly = flyingRole(t);
    if (!fly) continue;
    if (t === state.military?.service && (t.yearsOfService ?? 0) < 1) continue;
    const e = { cc: nationOf(t), branch: t.branch, role: fly.role, trade: fly.trade ?? null, foreign: false, trainedAt: nationOf(t), scheme: null, legacy: true };
    if (rec.some((w) => same(w, e))) continue;
    // Earned at the end of flight training (a year after joining); one who learned to fly before his
    // country had a badge was given it when it came in (the RFC's in 1913).
    let year = Math.min(now, born(state) + (t.startAge ?? t.joinedAge ?? 18) + 1);
    while (year < now && !militaryWings(e, year)) year += 1;
    // (Where the world runs itself, flyers have wings once there is flight, whatever the calendar says.)
    if (!militaryWings(e, year) && !(state.industry && emergent(state))) continue;
    rec.push({ ...e, year, service: null });
  }
  return rec.sort((a, b) => a.year - b.year);
}

/** What the uniform of this tour carries, in the year. */
export function wornWings(state, tour, y = yearNow(state)) {
  const all = earnedWings(state);
  const out = { own: null, foreign: null, kept: [] };
  if (!tour || !all.length) return out;
  const cc = nationOf(tour);
  const branch = tour.branch === 'guard' ? 'army' : tour.branch;
  const usTransfer = (e) => cc === 'US' && e.cc === 'US' && e.branch === 'army' && e.year < 1947 && branch === 'airforce';
  const home = all.filter((e) => !e.foreign && e.cc === cc);
  const mine = home.filter((e) => e.branch === branch || usTransfer(e));
  const pick = (list) => list.find((e) => e.role === 'astronaut') ?? list.find((e) => e.role === 'pilot') ?? list[0] ?? null;
  let own = pick(mine);
  let asOwn = own ? { ...own, branch: own.role === 'astronaut' ? own.branch : branch } : null;
  // Another American service's wings, where the wearer has none of his own service's.
  if (!own && cc === 'US') { own = pick(home); asOwn = own; }
  if (own) {
    const w = drawn(asOwn, y, tour.yearsOfService ?? 0);
    if (w) out.own = { ...w, entry: own };
  }
  // Foreign wings: one, where the wearer's service allows them.
  const foreign = all.filter((e) => e.foreign || e.cc !== cc).at(-1) ?? null;
  const allowsForeign = (cc === 'US' && y >= 1947) || (['DE', 'AT'].includes(cc) && y >= 1956);
  if (foreign && allowsForeign) {
    const w = drawn(foreign, foreign.year);
    if (w) out.foreign = { ...w, at: 'right', entry: foreign };
  }
  out.kept = all.filter((e) => e !== out.own?.entry && e !== out.foreign?.entry);
  return out;
}

const where = (cc) => COUNTRIES[cc]?.name ?? cc;
/** One line for the service record and the résumé: what, who awarded it, when, and where the flying was taught. */
export function wingsLine(e, y = e.year) {
  const w = drawn(e, y);
  const by = e.service ?? null;
  const taught = e.scheme === 'exchange' ? 'on an exchange tour' : e.trainedAt && e.trainedAt !== e.cc ? `trained in ${where(e.trainedAt)}${e.scheme ? ` (${e.scheme})` : ''}` : e.scheme ? `(${e.scheme})` : '';
  return [w?.label ?? 'Wings', [by, e.year].filter(Boolean).join(', '), taught].filter(Boolean).join(' · ');
}
