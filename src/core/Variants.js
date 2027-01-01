/**
 * Wording pools for lines the game says again and again (the year-end accounts, the economy turning,
 * a toothache, a night at the pictures). vary() picks one wording from a pool, gated by era, country
 * and circumstance, and never the one this life heard last time from that pool.
 *
 * It draws no random numbers: the choice walks the pool in turn from an offset set by the life (birth
 * year and name length), so adding wordings never shifts any module's random stream and replays stay
 * the same. The memory is one entry per pool under state.flags.lastLine.
 *
 * A pool entry is a string, a function (vars, state) => string, or
 *   { t: string | fn, from?, until?, in?: [countryId], notIn?: [countryId], when?(state, vars) }
 * where from/until are years (until exclusive). Entries whose gates fail are skipped; if every one
 * fails, the first entry is used, so a pool should lead with its plainest wording.
 */
import { yearNow } from '../modules/world/Eras.js';

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/** The entries of a pool that fit this year, country and circumstance. */
export function fitting(state, pool, vars = {}) {
  const y = yearNow(state);
  const cc = state?.character?.countryId ?? 'US';
  return pool.filter((e) => typeof e !== 'object' || ((e.from == null || y >= e.from) && (e.until == null || y < e.until) && (!e.in || e.in.includes(cc)) && (!e.notIn || !e.notIn.includes(cc)) && (!e.when || e.when(state, vars))));
}

const render = (e, vars, state) => { const t = typeof e === 'object' ? e.t : e; return typeof t === 'function' ? t(vars, state) : t; };

/** One wording from `pool` for this life, not the same as the last one it drew from `key`. */
export function vary(state, key, pool, vars = {}) {
  const ok = fitting(state, pool, vars);
  const from = ok.length ? ok : pool.slice(0, 1);
  if (!state?.flags) return render(from[0], vars, state);
  const memo = (state.flags.lastLine ??= {});
  const m = (memo[key] ??= { n: hash(`${key}|${state.character?.birthYear ?? 0}|${state.character?.firstName ?? ''}`) % 997, last: null });
  let e = from[m.n % from.length];
  m.n++;
  // A gated pool can shrink or grow between years; never use the same wording twice running.
  for (let i = 0; i < from.length && from.length > 1 && pool.indexOf(e) === m.last; i++, m.n++) e = from[m.n % from.length];
  m.last = pool.indexOf(e);
  const text = render(e, vars, state);
  return text;
}

/** The wording this life last heard from `key` (or the pool's first that fits), without moving on: for views. */
export function peek(state, key, pool, vars = {}) {
  const ok = fitting(state, pool, vars);
  const last = state?.flags?.lastLine?.[key]?.last;
  const e = last != null && ok.includes(pool[last]) ? pool[last] : (ok[0] ?? pool[0]);
  return render(e, vars, state);
}
