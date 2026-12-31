/**
 * The ledger: what every finished life added up to, kept in the same storage as the saves but under
 * its own keys, so it outlives any one life (and any one save slot). Read by the cross-life
 * achievements (MoreAchievements.js) and by the challenge lives (ChallengeLives.js).
 *
 *   lifesim.ledger         { lives, years, born: { cc: n }, decades: { 1910: n }, continents: { k: n },
 *                            sergeant: { forceKey: 1 } }
 *   lifesim.challengeLives { history: [{ key, kind, text, won, score, age, date }] }  (newest last, 200 kept)
 *
 * Offline and private: nothing here ever leaves the browser.
 */
import { CONTINENT_OF } from './Footprints.js';

export const LEDGER_KEY = 'lifesim.ledger';
export const CHALLENGE_LOG_KEY = 'lifesim.challengeLives';
let store = null;
let cache = null;
let logCache = null;
/** Which store to use (the engine's, set up by ChallengeLivesModule). */
export function setLedgerStore(s) { if (s !== store) { store = s; cache = null; logCache = null; } }
const blank = () => ({ lives: 0, years: 0, born: {}, decades: {}, continents: {}, sergeant: {} });

/** The ledger of every finished life (cached; read once). */
export function ledger() {
  if (!cache) cache = { ...blank(), ...(store?.read?.(LEDGER_KEY) ?? {}) };
  return cache;
}
export function challengeLog() {
  if (!logCache) logCache = { history: [], ...(store?.read?.(CHALLENGE_LOG_KEY) ?? {}) };
  return logCache;
}

/* ---- what one life brings ---- */

const jobsOf = (s) => [...(s.career?.history ?? []), s.career?.job].filter(Boolean);
const tours = (s) => [...(s.military?.history ?? []), s.military?.service].filter(Boolean);
/** The forces (armed services and police) in which this life made sergeant. */
export function sergeantForces(s) {
  const out = new Set();
  for (const t of tours(s)) for (const r of [...(t.ranks ?? []), { title: t.rankTitle }]) if (/sergeant|serjeant/i.test(r?.title ?? '')) out.add(`mil:${r.nation ?? t.nation ?? 'US'}:${r.branch ?? t.branch ?? 'army'}`);
  for (const j of jobsOf(s)) {
    const titles = [j.title, j.titleShown, ...(j.rungs ?? []).map((r) => r.title)];
    if (titles.some((x) => /sergeant|serjeant/i.test(x ?? ''))) out.add(`job:${j.employer?.homeCountry ?? s.character.countryId ?? 'US'}:${j.professionId ?? j.orgId ?? 'force'}`);
  }
  return out;
}
const decadeOf = (s) => Math.floor((s.character.birthYear ?? 2000) / 10) * 10;
const birthCc = (s) => s.footprints?.born?.cc ?? s.migration?.birthCountry ?? s.character.countryId ?? 'US';

/** The ledger as it will stand with this life in it (for achievements checked during a life). */
const MEMO = new WeakMap();
export function withThisLife(s) {
  const l = ledger();
  if (s.flags?.ledgered) return l;
  // Asked by several achievements each year: worked out once per year of a life.
  const m = MEMO.get(s);
  if (m && m.age === s.character.age && m.l === l && m.alive === s.character.alive) return m.v;
  const v = build(s, l);
  MEMO.set(s, { age: s.character.age, l, alive: s.character.alive, v });
  return v;
}
function build(s, l) {
  const cc = birthCc(s);
  const cont = CONTINENT_OF[cc];
  return {
    lives: l.lives + 1,
    years: l.years + (s.character.age ?? 0),
    born: { ...l.born, [cc]: (l.born[cc] ?? 0) + 1 },
    decades: { ...l.decades, [decadeOf(s)]: (l.decades[decadeOf(s)] ?? 0) + 1 },
    continents: cont ? { ...l.continents, [cont]: (l.continents[cont] ?? 0) + 1 } : l.continents,
    sergeant: { ...l.sergeant, ...Object.fromEntries([...sergeantForces(s)].map((k) => [k, 1])) },
  };
}

/** Put a finished life in the ledger (once; sandbox lives don't count). */
export function recordLife(s) {
  if (s.flags?.ledgered || s.flags?.sandbox) return;
  const next = withThisLife(s);
  s.flags.ledgered = true;
  cache = next;
  store?.write?.(LEDGER_KEY, next);
}

export function recordChallenge(entry) {
  const log = challengeLog();
  log.history = [...log.history.filter((e) => !(e.key === entry.key && e.lifeId && e.lifeId === entry.lifeId)), entry].slice(-200);
  logCache = log;
  store?.write?.(CHALLENGE_LOG_KEY, log);
}
