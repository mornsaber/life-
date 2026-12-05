/**
 * The badges you wore, kept: each promotion in a uniformed service retires the old shield to a drawer
 * (many departments let you keep it, or buy it back), and the last one comes home when you leave.
 * They are shown on the Career tab, put on the gravestone, and passed down as heirlooms.
 *
 * state.keepsakes = [{ kind: 'badge', professionId, levelId, title, employer, size, staff, startAge,
 *                      yearsAtEmployer, yearsInLevel, country, age, why, address }]
 */
import { addressOf } from './BadgeNumbers.js';

const MAX = 12;

/** Keep the badge of the job as it stands now (before a promotion changes it, or as you leave). */
export function keepBadge(state, job, why = 'promotion') {
  if (!job) return null;
  let address = null;
  try { address = addressOf(state, job); } catch { address = null; }
  if (!address) return null;
  const list = (state.keepsakes ??= []);
  const k = {
    kind: 'badge', professionId: job.professionId, levelId: job.levelId, title: job.title,
    employer: job.employer?.name ?? '', size: job.employer?.size ?? null, staff: job.employer?.agencyStaff ?? null,
    startAge: job.startAge ?? null, yearsAtEmployer: job.yearsAtEmployer ?? 0, yearsInLevel: job.yearsInLevel ?? 0,
    country: state.character.countryId ?? 'US', age: state.character.age, why, address,
  };
  // The same badge twice (a promotion straight after leaving): keep one.
  if (list.some((x) => x.employer === k.employer && x.levelId === k.levelId && x.professionId === k.professionId)) return null;
  list.push(k);
  if (list.length > MAX) list.splice(0, list.length - MAX);
  return k;
}

/** A keepsake as a job again, for the badge drawing (ui/Insignia.js serviceBadge). */
export const keepsakeJob = (k) => ({
  professionId: k.professionId, levelId: k.levelId, title: k.title, startAge: k.startAge,
  employer: { name: k.employer, size: k.size, agencyStaff: k.staff }, yearsAtEmployer: k.yearsAtEmployer, yearsInLevel: k.yearsInLevel,
});

/** The badge worth putting on a stone or handing down: the last (highest) one kept. */
export const finalBadge = (state) => (state.keepsakes ?? []).filter((k) => k.kind === 'badge').at(-1) ?? null;
