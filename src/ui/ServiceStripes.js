/**
 * The sleeve's record of the years, as the American services wear it: pure rules, kept apart from
 * the drawing (ui/Uniform.js lays the pieces on the figure).
 *
 *   overseasBars(rec, y)   { n, style, sleeve }: one for each six months in a war zone.
 *       'chevron'  the gold overseas chevron of the First World War (1918), point up, on the lower
 *                  left sleeve (a sky-blue one for under six months is not drawn here)
 *       'bar'      the overseas service bar of 1944, gold, on the lower left sleeve above the
 *                  service stripes; moved to the right sleeve after Korea
 *       The US Army (and the Army Air Forces before 1947) only: the Navy, Marines and Air Force
 *       never adopted them.
 *       Approximation: the move to the right sleeve is dated 1951; the modern rule's first bar for
 *       a tour under six months is not modelled (months / 6, rounded down).
 *   serviceStripes(rec, y) { n, years, colour }: the hash marks of enlisted service on the lower
 *       left sleeve: one for each three years in the Army, four in the Navy, Coast Guard, Marine
 *       Corps and (until 1991, approximation) the Air Force. Navy stripes are scarlet on blue, gold
 *       after twelve years of good conduct.
 *
 * `rec` is a service record (the serving one or the last): branch, track, nation, yearsOfService,
 * zoneMonths (recorded since this was written; for older records, six months a war tour).
 */
const GOLD = '#d4a017';
const SCARLET = '#c8102e';
const SILVER = '#c9ced6';

/** Months a record spent in a war zone. */
export function zoneMonths(rec) {
  if (!rec) return 0;
  if (rec.zoneMonths != null) return rec.zoneMonths;
  return 6 * (rec.warTours ?? rec.deployments ?? 0);
}

export function overseasBars(rec, y) {
  const none = { n: 0, style: null, sleeve: null };
  if (!rec || (rec.nation && rec.nation !== 'US')) return none;
  const army = ['army', 'guard'].includes(rec.branch) || (rec.branch === 'airforce' && y < 1947);
  if (!army || y < 1918) return none;
  const n = Math.floor(zoneMonths(rec) / 6);
  if (!n) return none;
  if (y < 1944) return { n, style: 'chevron', sleeve: 'left', colour: GOLD };
  return { n, style: 'bar', sleeve: y < 1951 ? 'left' : 'right', colour: GOLD };
}

export function serviceStripes(rec, y) {
  const none = { n: 0, years: 0, colour: null };
  if (!rec || rec.track !== 'enlisted' || (rec.nation && rec.nation !== 'US')) return none;
  const branch = rec.branch === 'guard' ? 'army' : rec.branch;
  if (branch === 'airforce' && y >= 1991) return none;
  const per = branch === 'army' ? 3 : 4;
  const n = Math.floor((rec.yearsOfService ?? 0) / per);
  if (!n) return none;
  const naval = ['navy', 'coastguard'].includes(branch);
  const colour = naval ? ((rec.yearsOfService ?? 0) >= 12 && !(rec.disciplinary > 0) ? GOLD : SCARLET) : branch === 'airforce' ? SILVER : GOLD;
  return { n, years: n * per, colour };
}
