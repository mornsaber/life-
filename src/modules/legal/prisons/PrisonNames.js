/**
 * Where a person is actually held, by name: the county jail (Rikers Island, Cook County, Men's
 * Central Jail), the state prison (Sing Sing, San Quentin, Angola), the federal penitentiary
 * (Leavenworth, Atlanta, Alcatraz, ADX Florence), and abroad HM Prison Pentonville, La Santé,
 * Moabit, Regina Coeli, Butyrka, Tihar, Long Bay, Kingston Penitentiary, Pollsmoor…
 *
 * Chosen by country, state or region, city, year, sex, the length of the sentence and the
 * security it calls for. The pick is a hash of the life and the conviction, not a draw from the
 * engine's random stream, so naming a prison changes no other outcome. Every function returns
 * null where the data has nothing, and the caller keeps its old generic name (old saves keep the
 * name they were given).
 */
import { REGIONS } from '../../life/Regions.js';
import { yearNow } from '../../world/Eras.js';
import { STATE_PRISONS, WOMEN_PRISONS, FEDERAL, FEDERAL_WOMEN, PRIVATE_PRISONS, PRIVATE_FROM, DEATH_ROWS, FEDERAL_DEATH_ROW, CAPITALS } from './USPrisons.js';
import { CITY_JAILS, STATE_RUN_JAILS, countyIn, countyJailName } from './USJails.js';
import { WORLD_PRISONS, META } from './WorldPrisons.js';

const open = (e, y) => y >= e[0] && y < e[1];
const has = (e, f) => e[3].includes(f);
const women = (e) => has(e, 'w');

/** A fraction in [0, 1) from a string (FNV-1a). */
function hash(s) {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619);
  return (x >>> 0) / 4294967296;
}
const keyOf = (state, salt) => `${state.world?.seed ?? 0}:${state.character?.age ?? 0}:${state.legal?.record?.length ?? 0}:${salt}`;
const pick = (list, h) => (list.length ? list[Math.floor(h * list.length) % list.length] : null);

/** The security a sentence calls for: x maximum, m medium, n minimum. */
export function securityFor(offense = {}, years = 1) {
  if (offense.capital || years >= 15 || (offense.violent && years >= 8)) return 'x';
  if (years >= 4 || offense.violent) return 'm';
  return 'n';
}
const extreme = (offense = {}, years = 1) => Boolean(offense.capital) || years >= 25;

/** Narrow to the wanted security where the list has it (a general penitentiary takes every grade). */
function bySecurity(list, sec) {
  const grade = (e) => (has(e, 'x') || has(e, 'X') ? 'x' : has(e, 'm') ? 'm' : has(e, 'n') ? 'n' : 'g');
  const want = list.filter((e) => grade(e) === sec || grade(e) === 'g');
  if (want.length) return want;
  const near = sec === 'n' ? list.filter((e) => grade(e) === 'm') : [];
  return near.length ? near : list;
}

/** The women's entries for a woman (where there are any), the men's for a man. */
function bySex(list, female) {
  const w = list.filter(women);
  return female && w.length ? w : list.filter((e) => !women(e));
}

/* ------------------------------------------------------------------ */
/* The United States                                                   */
/* ------------------------------------------------------------------ */
/** The county (or city) jail for a region in a year: awaiting trial ('r') or serving a short sentence ('s'). */
export function usJail(regionId, y, { female = false, mode = 's' } = {}) {
  const region = REGIONS[regionId];
  if (!region || (region.country && region.country !== 'US')) return null;
  const city = (CITY_JAILS[regionId] ?? []).filter((e) => open(e, y));
  const fit = bySex(city, female);
  const forMode = fit.filter((e) => has(e, mode));
  if (forMode.length) return forMode[0][2];
  if (fit.length) return fit[0][2];
  if (STATE_RUN_JAILS.has(region.state)) return null;
  return countyJailName(region.state, countyIn(regionId, y), y);
}

/** A state prison for a sentence, by name. */
export function usStatePrison(stateId, y, { female = false, sec = 'm', h = 0.5 } = {}) {
  const men = (STATE_PRISONS[stateId] ?? []).filter((e) => open(e, y) && !has(e, 'X'));
  if (female) {
    const w = (WOMEN_PRISONS[stateId] ?? []).filter((e) => open(e, y));
    if (w.length) return pick(w, h)[2];
    // No separate women's prison yet: the women's department of the state penitentiary.
    const main = men.find((e) => e[3] === '' || has(e, 'x')) ?? men[0];
    return main ? `${main[2]} (the women's department)` : null;
  }
  if (!men.length) return CAPITALS[stateId] && y >= 1800 ? `the State Penitentiary at ${CAPITALS[stateId]}` : null;
  return pick(bySecurity(men, sec), h)[2];
}

/** A federal prison. Before 1895 federal convicts were boarded in state prisons. */
export function usFederalPrison(stateId, y, { female = false, sec = 'm', extreme: ext = false, h = 0.5 } = {}) {
  let list = (female ? FEDERAL_WOMEN : FEDERAL).filter((e) => open(e, y));
  if (!list.length) {
    const st = usStatePrison(stateId, y, { female, sec, h });
    return st ? `${st} (boarded there as a federal prisoner)` : null;
  }
  if (!female) {
    // Alcatraz and ADX took the few the Bureau judged the most dangerous, not every long sentence.
    const super_ = list.filter((e) => has(e, 'X'));
    if (ext && super_.length && h < 0.35) return pick(super_, h / 0.35)[2];
    list = bySecurity(list.filter((e) => !has(e, 'X')), sec);
  }
  const home = list.filter((e) => e[4] === stateId);
  return pick(home.length && h < 0.5 ? home : list, h)[2];
}

/** A private prison the state contracted with in that year, or null. */
export function usPrivatePrison(stateId, y, h = 0.5) {
  if (y < PRIVATE_FROM) return null;
  const list = (PRIVATE_PRISONS[stateId] ?? []).filter((e) => open(e, y));
  return list.length ? pick(list, h)[2] : null;
}

/** Where a state kept its death row in a year. */
export function usDeathRow(stateId, y, federal = false) {
  const list = federal ? FEDERAL_DEATH_ROW : DEATH_ROWS[stateId];
  const e = (list ?? []).find((x) => open(x, y));
  if (e) return `death row at ${e[2]}`;
  const main = (STATE_PRISONS[stateId] ?? []).find((x) => open(x, y) && (x[3] === '' || has(x, 'x')));
  return main ? `death row at ${main[2]}` : null;
}

/* ------------------------------------------------------------------ */
/* Other countries                                                     */
/* ------------------------------------------------------------------ */
/** A named prison abroad: kind 'r' (remand and short terms) or 'p' (a long sentence). */
export function worldPrison(cc, regionId, y, { kind = 'p', female = false, sec = 'm', extreme: ext = false, h = 0.5, privateOnly = false } = {}) {
  const all = WORLD_PRISONS[cc];
  if (!all) return null;
  const province = REGIONS[regionId]?.state;
  let list = all.filter((e) => open(e, y) && (has(e, kind) || (kind === 'p' && ext && has(e, 'X'))));
  if (privateOnly) list = list.filter((e) => /privately run/.test(e[2]));
  list = bySex(list, female);
  if (!list.length) return null;
  const at = (e, p) => Boolean(p) && (e[4] ?? []).includes(p);
  const city = list.filter((e) => at(e, regionId));
  const prov = list.filter((e) => at(e, province));
  const free = list.filter((e) => !e[4]);
  let pool;
  if (kind === 'r') pool = city.length ? city : prov.length ? prov : free;
  else if (META[cc]?.national) pool = (city.length || prov.length) && h < 0.6 ? [...city, ...prov] : list;
  else pool = [...city, ...prov, ...free];
  if (!pool.length) return null;
  const super_ = pool.filter((e) => has(e, 'X'));
  if (kind === 'p' && ext && super_.length && h < 0.3) return pick(super_, h / 0.3)[2];
  pool = pool.filter((e) => !has(e, 'X'));
  if (!pool.length) return null;
  return pick(kind === 'p' ? bySecurity(pool, sec) : pool, h)[2];
}

/** A named camp of the Gulag for a Soviet sentence (its name keeps the word "Gulag"). */
export function gulagCamp(state, years = 5) {
  const y = yearNow(state);
  const female = state.character?.gender === 'female';
  const camps = (WORLD_PRISONS.RU ?? []).filter((e) => open(e, y) && /Gulag/.test(e[2]));
  const fit = bySex(camps, female);
  if (!fit.length) return null;
  const local = fit.filter((e) => (e[4] ?? []).includes(state.character?.regionId));
  const h = hash(keyOf(state, `gulag:${years}`));
  return pick(local.length && h < 0.5 ? local : fit, h)[2];
}

/* ------------------------------------------------------------------ */
/* For the justice system and the careers                              */
/* ------------------------------------------------------------------ */
/**
 * The real name for a placement the justice system has made ({ kind: 'jail'|'state'|'federal'|'private' }),
 * or null to keep the generic name.
 */
export function realFacility(state, offense, years, placed) {
  const c = state.character ?? {};
  const cc = c.countryId ?? 'US';
  const y = yearNow(state);
  const female = c.gender === 'female';
  const h = hash(keyOf(state, `${placed.kind}:${years}`));
  const sec = securityFor(offense, years);
  const ext = extreme(offense, years);
  if (cc !== 'US') {
    if (placed.kind === 'jail') return worldPrison(cc, c.regionId, y, { kind: 'r', female, h });
    if (placed.kind === 'private') return worldPrison(cc, c.regionId, y, { kind: 'p', female, h, privateOnly: true }) ?? worldPrison(cc, c.regionId, y, { kind: 'r', female, h, privateOnly: true });
    return worldPrison(cc, c.regionId, y, { kind: 'p', female, sec, extreme: ext, h }) ?? worldPrison(cc, c.regionId, y, { kind: 'r', female, h: 1 - h });
  }
  const stateId = REGIONS[c.regionId]?.state ?? 'OH';
  if (placed.kind === 'jail') return usJail(c.regionId, y, { female, mode: 's' });
  if (placed.kind === 'federal') return usFederalPrison(stateId, y, { female, sec, extreme: ext, h });
  if (placed.kind === 'private') return usPrivatePrison(stateId, y, h);
  // The District's felons have served in federal prisons since Lorton closed in 2001.
  if (stateId === 'DC' && y >= 2001) return usFederalPrison(stateId, y, { female, sec, extreme: ext, h });
  return usStatePrison(stateId, y, { female, sec, h });
}

/** Where you wait for trial, by name (null = keep the generic words). */
export function remandJail(state) {
  const c = state.character ?? {};
  const cc = c.countryId ?? 'US';
  const y = yearNow(state);
  const female = c.gender === 'female';
  if (cc !== 'US') return worldPrison(cc, c.regionId, y, { kind: 'r', female, h: hash(keyOf(state, 'remand')) });
  return usJail(c.regionId, y, { female, mode: 'r' });
}

/** Death row by name where the state had one in the year. */
export function deathRowAt(state, federal = false) {
  const c = state.character ?? {};
  if ((c.countryId ?? 'US') !== 'US') return null;
  return usDeathRow(REGIONS[c.regionId]?.state ?? 'OH', yearNow(state), federal);
}

/** A maximum-security prison by name (a commuted death sentence, a transfer). */
export function maxSecurityPrison(state) {
  const c = state.character ?? {};
  const cc = c.countryId ?? 'US';
  const y = yearNow(state);
  const female = c.gender === 'female';
  const h = hash(keyOf(state, 'max'));
  if (cc !== 'US') return worldPrison(cc, c.regionId, y, { kind: 'p', female, sec: 'x', h });
  return usStatePrison(REGIONS[c.regionId]?.state ?? 'OH', y, { female, sec: 'x', h });
}

/**
 * The jail or prison a corrections officer works at: the same named places the prisoners are
 * sent to. By profession (jail, corrections, federalPrisons, privatePrisons); null for others.
 */
export const CORRECTIONS_PROFESSIONS = new Set(['jail', 'corrections', 'federalPrisons', 'privatePrisons']);
export function correctionsSite(professionId, regionId, y) {
  if (!CORRECTIONS_PROFESSIONS.has(professionId)) return null;
  const region = REGIONS[regionId];
  if (!region) return null;
  const cc = region.country ?? 'US';
  const h = hash(`${regionId}:${y}:${professionId}`);
  if (cc !== 'US') {
    if (professionId === 'jail') return worldPrison(cc, regionId, y, { kind: 'r', h });
    if (professionId === 'privatePrisons') return worldPrison(cc, regionId, y, { kind: 'p', h, privateOnly: true });
    if (professionId === 'federalPrisons') return null;
    return worldPrison(cc, regionId, y, { kind: 'p', h }) ?? worldPrison(cc, regionId, y, { kind: 'r', h });
  }
  if (professionId === 'jail') return usJail(regionId, y, { mode: 'r' });
  if (professionId === 'federalPrisons') return usFederalPrison(region.state, y, { h });
  if (professionId === 'privatePrisons') return usPrivatePrison(region.state, y, h);
  return usStatePrison(region.state, y, { h, sec: ['x', 'm', 'n'][Math.floor(h * 3)] });
}

/** The county a US region sits in (a jail belongs to the county, not the city). */
export const countyOf = (regionId, y = 2000) => countyIn(regionId, y);
