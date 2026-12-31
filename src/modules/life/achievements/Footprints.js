/**
 * Footprints: where a life was, year by year, kept small enough to check every year. The
 * achievements for living through history (MoreAchievements.js) read it: "be in Leningrad for
 * every year of the siege" is a count of the years you were there.
 *
 *   state.footprints = {
 *     y          the last year recorded (each year is recorded once)
 *     born       { cc, region, colony: ruler | null }  where (and under whom) you were born
 *     cc         { [countryId]: years }    every country lived in
 *     regions    { [regionId]: years }     every city or region lived in
 *     cont       { [continent]: 1 }
 *     seen       { [eventId]: years }      years present for a history event (HISTORY below)
 *     colonial   the colonial ruler where you live now, or null
 *     rulers     { [ruler]: 1 }            the states you lived under (a colony's ruler, or your own country)
 *     freed      { [countryId]: age }      you were there, at that age, when it threw off colonial rule
 *   }
 *
 * The events themselves are data (HISTORY, filled by MoreAchievements.js); this module only counts.
 * No randomness, so no Random stream of its own.
 */
import { currentYear } from '../../../core/State.js';
import { colonialHere } from '../../world/Eras.js';

/** Inhabited continents, by country (Approximation: transcontinental states go where most people live; the Caucasus with Asia; Cyprus with Europe; Egypt with Africa). */
const CONT = {
  africa: 'AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TG TN TZ UG YT ZA ZM ZW',
  asia: 'AE AF AM AZ BD BH BN BT CC CN CX GE HK ID IL IN IO IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE',
  europe: 'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA XK',
  northAmerica: 'AG AI AW BB BL BM BQ BS BZ CA CR CU CW DM DO GD GL GP GT HN HT JM KN KY LC MF MQ MS MX NI PA PM PR SV SX TC TT US VC VG VI',
  southAmerica: 'AR BO BR CL CO EC FK GF GY PE PY SR UY VE',
  oceania: 'AS AU CK FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV UM VU WF WS',
};
export const CONTINENT_OF = Object.fromEntries(Object.entries(CONT).flatMap(([k, list]) => list.split(' ').map((cc) => [cc, k])));
export const CONTINENT_NAMES = { africa: 'Africa', asia: 'Asia', europe: 'Europe', northAmerica: 'North America', southAmerica: 'South America', oceania: 'Oceania' };

/**
 * History events counted by year: { id, from, to, where, minAge }. where: null (anywhere), or
 * { [countryId]: null (the whole country) | [regionIds] }. Filled by MoreAchievements.js.
 */
export const HISTORY = [];
const WAITING = new Map();
/** Index the events by year once they are all in (lazily, on first use). */
function eventsIn(y) {
  if (!WAITING.size && HISTORY.length) for (const e of HISTORY) for (let x = e.from; x <= e.to; x++) (WAITING.get(x) ?? WAITING.set(x, []).get(x)).push(e);
  return WAITING.get(y) ?? [];
}
const at = (e, cc, region) => !e.where || (cc in e.where && (e.where[cc] == null || e.where[cc].includes(region)));

const countryOf = (s) => s.character.countryId ?? 'US';
export const footprints = (s) => s.footprints ?? null;
/** Years present for an event (0 if never). */
export const yearsAt = (s, id) => s.footprints?.seen?.[id] ?? 0;

/** Record this year (once). */
export function stepFootprints(state) {
  const c = state.character;
  if (!c?.alive && state.footprints) return;
  const y = currentYear(state);
  const f = (state.footprints ??= { y: null, born: null, cc: {}, regions: {}, cont: {}, seen: {}, colonial: null, rulers: {}, freed: {} });
  if (f.y === y) return;
  f.y = y;
  const cc = countryOf(state);
  const region = c.regionId ?? null;
  let col = null;
  try { col = colonialHere(state)?.ruler ?? null; } catch { col = null; }
  // A life saved before footprints were kept starts counting now: its birthplace is known, its birth colony isn't.
  if (!f.born) f.born = c.age <= 1 ? { cc, region, colony: col } : { cc: state.migration?.birthCountry ?? cc, region: null, colony: null, late: true };
  f.cc[cc] = (f.cc[cc] ?? 0) + 1;
  if (region) f.regions[region] = (f.regions[region] ?? 0) + 1;
  if (CONTINENT_OF[cc]) f.cont[CONTINENT_OF[cc]] = 1;
  // A colony going free while you live there, and still there for it.
  if (f.colonial && !col && f.lastCc === cc) f.freed[cc] ??= c.age;
  f.colonial = col;
  f.lastCc = cc;
  f.rulers[col ?? cc] = 1;
  const age = c.age;
  for (const e of eventsIn(y)) {
    if (e.minAge && (c.birthYear ?? 0) > e.from - e.minAge) continue;
    if (age < 0 || !at(e, cc, region)) continue;
    f.seen[e.id] = (f.seen[e.id] ?? 0) + 1;
  }
}

export const FootprintsModule = {
  id: 'footprints',
  // Just before the achievements check (life/Achievements.js, order 99).
  order: 98,
  init(state) { if (state.character?.alive) stepFootprints(state); },
  onYearEnd(ctx) { stepFootprints(ctx.state); },
};
