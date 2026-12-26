/**
 * Volunteer emergency services outside the United States, as they really were and are: the
 * organisation of the day (the Auxiliary Fire Service in 1939, the National Fire Service in
 * 1943, a retained station of the county brigade after 1948), the unit in your own town or
 * region ('Freiwillige Feuerwehr Garmisch-Partenkirchen', 'Falmouth Lifeboat Station',
 * 'Kendal Mountain Search and Rescue Team', 'Primera Compañía de Bomberos de Valparaíso'), the
 * rank titles of the day, and who the unit answers to.
 *
 * Each country's services are lists of eras ("defs"):
 *   from, until  the years it existed (until: first year it no longer did)
 *   name         the organisation, for the log
 *   unit(p)      the unit's name for a place p = { town, area, cityId, stateId, n, ord, local, female }
 *   ranks        that era's rank titles (same length as the service's ladder in emergency/*.js)
 *   only/except  city ids where it exists / doesn't (lifeboat stations, mountain teams)
 *   states       state ids where it exists
 *   local        city id → the real local unit or station name (p.local)
 *   parent       who the unit answers to: { name, level, funds, grant, paid, elected } | null
 *                (null: an independent association; left out: CountryLaw's VOLUNTEER_PARENTS)
 *   note         said when an older body becomes this one
 *   endNote      said when the service is stood down with nothing after it
 * A service entry can instead be keyed by state id ({ 'AU-VIC': [...], '*': [...] }).
 * Countries with no entry here keep the plain local names of CountryLaw.VOLUNTEER_SERVICES.
 */
import { BRITAIN } from './Britain.js';
import { EUROPE } from './Europe.js';
import { PACIFIC } from './Pacific.js';
import { WORLD } from './World.js';
import { VOLUNTEER_SERVICES, volunteerServiceHere } from '../../world/CountryLaw.js';
import { REGIONS } from '../../life/Regions.js';
import { yearNow, orgInEra, orgFrom } from '../../world/Eras.js';

export const ABROAD = { ...BRITAIN, ...EUROPE, ...PACIFIC, ...WORLD };

// Give every def a stable key (country.service.state.index).
for (const [cc, services] of Object.entries(ABROAD)) {
  for (const [svc, entry] of Object.entries(services)) {
    const lists = Array.isArray(entry) ? { '*': entry } : entry;
    for (const [st, list] of Object.entries(lists)) list.forEach((d, i) => { d.key = `${cc}.${svc}.${st}.${i}`; });
  }
}

/**
 * Rank titles before the modern ladders, for countries with none of their own for the era
 * (the US 'Hoseman' and 'Chief Engineer' were American). Approximation: a generic European
 * town brigade of the nineteenth century.
 */
const EARLY_FIRE = ['Probationer', 'Fireman', 'Senior Fireman', 'Engine Driver', 'Section Leader', 'Second Officer', 'Brigade Captain'];

const ORDINALS = ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima', 'Undécima', 'Duodécima'];

/** The place a unit is in: town and area from the city's name, its id and state. */
export function placeOf(state, region = REGIONS[state.character.regionId]) {
  const [town, area] = (region?.name ?? 'your town').split(',').map((s) => s.trim());
  return { town: town.replace(/\s*\(.*\)$/, ''), area: area ?? null, cityId: region?.id ?? state.character.regionId ?? null, stateId: region?.state ?? null, female: state.character.gender === 'female', y: yearNow(state) };
}

/** The era lists for a service in a country and state ([] : the country has entries but not this one; null: no entries). */
export function defsFor(cc, serviceId, stateId) {
  const entry = ABROAD[cc]?.[serviceId];
  if (!ABROAD[cc] || cc === 'US') return null;
  if (!entry) return null;
  if (Array.isArray(entry)) return entry;
  return entry[stateId] ?? entry['*'] ?? [];
}
const inEra = (d, y) => y >= d.from && (d.until == null || y < d.until);
const fits = (d, p) => (!d.only || d.only.includes(p.cityId)) && !(d.except ?? []).includes(p.cityId) && (!d.states || d.states.includes(p.stateId));

/** The defs live for this year and place. */
export function liveDefs(cc, serviceId, y, p) {
  const defs = defsFor(cc, serviceId, p.stateId);
  if (!defs) return null;
  return defs.filter((d) => inEra(d, y) && fits(d, p));
}

/**
 * Whether you can join a service here and now, and if not, why: no unit in your town, not founded
 * yet, or stood down. The US (and countries without their own history here) keep the plain checks.
 */
export function serviceOpen(state, serviceId) {
  const cc = state.character.countryId ?? 'US';
  const p = placeOf(state);
  const defs = cc === 'US' ? null : defsFor(cc, serviceId, p.stateId);
  if (!defs) {
    if (!volunteerServiceHere(cc, serviceId)) return { ok: false, reason: 'No such service here' };
    if (!orgInEra(state, `svc:${serviceId}`)) return { ok: false, reason: `Not founded yet (from about ${orgFrom(`svc:${serviceId}`)})` };
    return { ok: true, defs: null };
  }
  const y = yearNow(state);
  const live = defs.filter((d) => inEra(d, y) && fits(d, p));
  if (live.length) return { ok: true, defs: live };
  // The service is running, just not here (London has no retained stations).
  const elsewhere = defs.find((d) => inEra(d, y) && d.endNote);
  if (elsewhere) return { ok: false, reason: elsewhere.endNote };
  const here = defs.filter((d) => fits(d, p));
  if (!here.length) return { ok: false, reason: defs.length ? `No unit in ${p.town}` : 'No such service here' };
  const next = here.filter((d) => d.from > y).sort((a, b) => a.from - b.from)[0];
  if (next) return { ok: false, reason: `Not founded yet (from ${next.from})` };
  return { ok: false, reason: `Stood down in ${Math.max(...here.map((d) => d.until ?? 0))}` };
}

/** A def's unit name for a place (n: a station or company number). */
export function unitName(d, p, rng) {
  const n = rng ? rng.int(1, 9) : 1;
  return d.unit({ ...p, n, ord: ORDINALS[(n - 1) % ORDINALS.length], local: d.local?.[p.cityId] ?? null });
}

/** Defs a member's unit is in, by key. */
export const defByKey = (key) => {
  if (!key) return null;
  const [cc, svc, st, i] = key.split('.');
  const entry = ABROAD[cc]?.[svc];
  const list = Array.isArray(entry) ? entry : entry?.[st];
  return list?.[Number(i)] ?? null;
};

/**
 * The unit you'd join in your town abroad, with the key of the era it belongs to (kept on
 * state.volunteerAbroad.pending until the yearly module files it with the membership).
 */
export function localUnit(rng, state, svc, region) {
  const cc = state.character.countryId ?? 'US';
  const p = placeOf(state, region);
  const open = serviceOpen(state, svc.id);
  if (!open.defs?.length) return `${VOLUNTEER_SERVICES[cc]?.[svc.id] ?? svc.name} — ${p.town}`;
  const d = rng.pick(open.defs);
  const unit = unitName(d, p, rng);
  ((state.volunteerAbroad ??= {}).pending ??= {})[svc.id] = { key: d.key, unit };
  return unit;
}

/** The era's rank titles for a service abroad (null: CountryLaw's ladder, or the US one). */
export function abroadRanks(cc, serviceId, y) {
  if (!cc || cc === 'US' || cc === 'CA') return null;
  const entry = ABROAD[cc]?.[serviceId];
  // The country-wide list first: rank titles follow the country, not the state.
  const lists = !entry ? [] : Array.isArray(entry) ? [entry] : [entry['*'], ...Object.entries(entry).filter(([k]) => k !== '*').map(([, v]) => v)].filter(Boolean);
  for (const list of lists) {
    const d = list.find((x) => x.ranks && inEra(x, y));
    if (d) return d.ranks;
  }
  // Between eras (a service stood down), the last one's titles: they are what its members held.
  const all = lists.flat();
  if (all.length && !all.some((x) => inEra(x, y))) {
    const last = all.filter((x) => x.ranks && x.until != null && x.until <= y).sort((p, q) => q.until - p.until)[0];
    if (last) return last.ranks;
  }
  // Before the modern ladders, the plain titles of a nineteenth-century brigade.
  if (serviceId === 'fire' && y < 1938) return EARLY_FIRE;
  return null;
}

/** The parent of the era's unit here (undefined: no word on it — use VOLUNTEER_PARENTS). */
export function abroadParent(state, serviceId) {
  const cc = state.character.countryId ?? 'US';
  if (cc === 'US') return undefined;
  const p = placeOf(state);
  const member = state.emergency?.[serviceId];
  // (Just joined: the era localUnit picked, not yet filed with the membership.)
  const own = defByKey(member?.abroadKey ?? state.volunteerAbroad?.pending?.[serviceId]?.key);
  const live = liveDefs(cc, serviceId, yearNow(state), p);
  const d = own && live?.includes(own) ? own : live?.[0];
  if (!d || !('parent' in d)) return undefined;
  if (!d.parent) return null;
  const fill = (s) => s.replace('{area}', p.area ?? p.town).replace('{town}', p.town).replace('{local}', d.local?.[p.cityId] ?? p.area ?? p.town);
  const name = typeof d.parent.name === 'function' ? d.parent.name(p) : fill(d.parent.name);
  return { level: 'municipal', funds: 1, grant: null, ...d.parent, name };
}
