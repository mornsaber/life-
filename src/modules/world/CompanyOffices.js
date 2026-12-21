/**
 * Where a company has offices: its home country and, for the big ones, a set of offices abroad in
 * the business centres of the day. Intra-company transfers, overseas assignments and team
 * relocations only go where the company actually is.
 *
 * The set is fixed per employer (kept on job.employer.offices) and drawn on its own random
 * stream from the employer's name, so it doesn't change from year to year or shift other draws.
 * A named firm's own countries (world/NamedFirms.js `cc`) are always among its offices.
 *
 * This is a game model, not a register of real offices: hubs open to foreign firms only from
 * the years their markets did (China's opening from 1979, India's liberalisation of 1991, the
 * former Eastern Bloc from 1990), and closed countries are refused at the border anyway.
 */
import { Random } from '../../core/Random.js';
import { COUNTRIES } from './Countries.js';
import { settleIn } from './Habitation.js';
import { firmInfo } from './FirmHooks.js';

/** Business centres: [country, weight, open to foreign firms from]. */
const HUBS = [
  ['US', 10, 0], ['GB', 9, 0], ['DE', 7, 0], ['FR', 6, 0], ['JP', 6, 1950], ['CA', 5, 0], ['NL', 4, 0], ['CH', 4, 0],
  ['HK', 5, 0], ['SG', 5, 1965], ['AU', 4, 0], ['IT', 3, 0], ['ES', 3, 0], ['BE', 3, 0], ['SE', 2, 0], ['IE', 3, 0],
  ['BR', 3, 0], ['MX', 3, 0], ['AR', 2, 0], ['ZA', 2, 0], ['KR', 3, 1960], ['CN', 6, 1979], ['IN', 4, 1991],
  ['AE', 3, 1971], ['PL', 2, 1990], ['CZ', 1, 1990], ['HU', 1, 1990], ['RU', 2, 1992], ['IL', 2, 1950], ['TR', 1, 0],
  ['ID', 1, 1967], ['TH', 1, 0], ['MY', 1, 1957], ['PH', 1, 1946], ['NZ', 1, 0], ['DK', 1, 0], ['NO', 1, 0], ['AT', 1, 0],
];

/** Foreign offices by size. Railways and utilities stay at home; shops, hotels and hauliers have few abroad. */
const ABROAD = { large: 2, enterprise: 5, mega: 9 };
const DOMESTIC = ['railroad', 'publicWorks', 'utilities'];
const HOMEBOUND = ['trucking', 'retail', 'hospitality', 'culinary'];

const hash = (s) => [...String(s)].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7);

/**
 * The countries the employer has offices in (home first). Reading never changes the save; `keep`
 * (when a move is under way) pins the set on the employer so it outlasts the move and any renaming.
 */
export function officesOf(state, job, year, { keep = false } = {}) {
  const e = job?.employer;
  if (!e) return [];
  if (Array.isArray(e.offices) && e.offices.length) return e.offices;
  const hq = e.hq ?? state.character.countryId ?? 'US';
  const firm = e.firmId ? firmInfo(e.firmId) : null;
  // A foreign group's subsidiary: the parent's country, and the country the subsidiary is in.
  const own = [...new Set([hq, ...(e.hostCc ? [e.hostCc] : []), ...(firm?.cc ?? [])])];
  let n = ABROAD[e.size] ?? 0;
  if (DOMESTIC.includes(job.professionId)) n = 0;
  else if (HOMEBOUND.includes(job.professionId)) n = Math.ceil(n / 3);
  const rng = new Random((((state.world?.seed ?? 1) * 2654435761) ^ (hash(e.firmId ?? e.name) + 6131)) >>> 0);
  const pool = HUBS.filter(([cc, , from]) => !own.includes(cc) && COUNTRIES[cc] && year >= from && settleIn(cc, year));
  const picked = [];
  while (picked.length < n && pool.length) {
    const total = pool.reduce((s, [, w]) => s + w, 0);
    let r = rng.next() * total;
    const i = pool.findIndex(([, w]) => (r -= w) < 0);
    picked.push(pool.splice(i < 0 ? pool.length - 1 : i, 1)[0][0]);
  }
  const offices = [...own, ...picked];
  if (keep) Object.assign(e, { hq, offices });
  return offices;
}
