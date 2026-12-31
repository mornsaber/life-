/**
 * Daily and weekly challenge lives. The date (UTC) is the seed: everyone who plays today's
 * challenge gets the same country, city, year, family and goal (and the same world, through a
 * fixed world seed), so scores compare. A new one every day at midnight UTC; the weekly one
 * changes on Monday (ISO weeks) and sets a harder goal.
 *
 *   "Born in Glasgow 1912 to a Clyde shipyard family: reach 80 and own your home."
 *
 * The starts are real places and real trades of their years; the goals are things a life there
 * could do. Everything is worked out on this device from the date: nothing is fetched.
 *
 * These are CHALLENGES (life/Achievements.js) with a `dated` kind; state.challenge.spec holds the
 * start and goal the life was given, so a life begun before midnight keeps its own.
 */
import { netWorth } from '../../../core/State.js';
import { priceLevel } from '../../world/Countries.js';
import { REGIONS } from '../Regions.js';

/* ---------------------------------------------------------------- the date as a seed */

const pad = (n) => String(n).padStart(2, '0');
/** 'YYYY-MM-DD' in UTC. */
export const dayKey = (d = new Date()) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
/** ISO week, 'YYYY-Www' (weeks start on Monday; week 1 holds the year's first Thursday). */
export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dow);
  const y = t.getUTCFullYear();
  const week = Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${pad(week)}`;
}
/** FNV-1a: a stable 32-bit number from a string. */
export function hashSeed(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
/** A small deterministic stream (mulberry32) from a seed: the same date, the same picks, on every device. */
function stream(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick: (list) => list[Math.floor(next() * list.length)] };
}

/* ---------------------------------------------------------------- goals */

const age = (s) => s.character.age;
const props = (s) => s.housing?.properties ?? [];
const ownsHome = (s) => props(s).some((p) => (p.use ?? 'primary') === 'primary');
const real = (s) => netWorth(s) / Math.max(0.01, priceLevel(s));
const jobsOf = (s) => [...(s.career?.history ?? []), s.career?.job].filter(Boolean);
const ranThePlace = (s) => jobsOf(s).some((j) => (j.headOf ? !j.headOf.deptId : j.headed === 'org') || (j.peakGrade ?? j.grade ?? 0) >= 10) || Boolean(s.business?.current);
const degree = (s) => (s.education?.degrees ?? []).some((d) => ['bachelor', 'master', 'doctorate', 'professional'].includes(d.type));
const birthCc = (s) => s.footprints?.born?.cc ?? s.migration?.birthCountry ?? null;
const sergeant = (s) => [...(s.military?.history ?? []), s.military?.service].filter(Boolean).some((t) => (t.ranks ?? []).some((r) => /sergeant|serjeant/i.test(r.title ?? '')) || /sergeant/i.test(t.rankTitle ?? ''))
  || jobsOf(s).some((j) => /sergeant/i.test(j.title ?? '') || (j.rungs ?? []).some((r) => /sergeant/i.test(r.title ?? '')));
const kids = (s) => (s.people?.list ?? []).filter((p) => p.relation === 'child');
const yearOf = (s) => (s.character.birthYear ?? 0) + age(s);

/** [text(n), won(s, n), lost(s, n) → reason | null, points] */
export const GOALS = {
  age80Home: [() => 'reach 80 and own your home', (s) => age(s) >= 80 && ownsHome(s), () => null, 300],
  liveTo: [(n) => `live to ${n}`, (s, n) => age(s) >= n, () => null, 200],
  homeBy: [(n) => `own your home by ${n}`, (s, n) => ownsHome(s) && age(s) <= n, (s, n) => (age(s) > n ? `${n + 1}, and still no home of your own` : null), 250],
  millionBy: [(n) => `be worth a million in today's money by ${n}`, (s, n) => age(s) <= n && real(s) >= 1e6, (s, n) => (age(s) > n ? `Turned ${n + 1} short of a million` : null), 500],
  degree: [() => 'earn a university degree', degree, (s) => (age(s) > 45 ? 'Forty-five, and no degree' : null), 250],
  abroad50: [() => 'make a new life in another country and still be there at 50', (s) => age(s) >= 50 && birthCc(s) != null && (s.character.countryId ?? 'US') !== birthCc(s), (s) => (age(s) > 50 ? 'Fifty, and still at home' : null), 300],
  sergeant: [() => 'make sergeant, in the forces or the police', sergeant, (s) => (age(s) > 55 ? 'Too old to make sergeant now' : null), 250],
  family: [() => 'raise four children and meet a grandchild', (s) => kids(s).length >= 4 && (s.people?.list ?? []).some((p) => p.relation === 'grandchild'), () => null, 300],
  clean70: [() => 'reach 70 with a clean record', (s) => age(s) >= 70, (s) => ((s.legal?.record ?? []).some((r) => ['misdemeanor', 'felony'].includes(r.severity)) ? 'Convicted of a crime' : null), 200],
  runThePlace: [() => 'rise to run the place you work, or own it', ranThePlace, () => null, 450],
  seeYear: [(n) => `be alive in ${n}`, (s, n) => yearOf(s) >= n, () => null, 300],
};

/* ---------------------------------------------------------------- starts */

/** [id, country, city, [earliest, latest birth year], family, daily goals, weekly goals]. Each family: [label, father's job, mother's job, household income in today's dollars]. */
const T = (id, cc, region, years, family, daily, weekly) => ({ id, cc, region, years, family: { label: family[0], father: family[1], mother: family[2], income: family[3] }, daily, weekly });
export const STARTS = [
  T('clyde', 'GB', 'glasgow', [1880, 1950], ['a Clyde shipyard family', 'Riveter', null, 14000], [['age80Home'], ['sergeant'], ['degree']], [['runThePlace'], ['millionBy', 60]]),
  T('cotton', 'GB', 'manchester', [1840, 1920], ['a cotton-mill family', 'Mill hand', 'Weaver', 11000], [['homeBy', 50], ['liveTo', 75]], [['millionBy', 60], ['degree']]),
  // Approximation: Cardiff stands in for the coal valleys around it.
  T('valleys', 'GB', 'cardiff', [1860, 1950], ['a South Wales mining family', 'Collier', null, 13000], [['liveTo', 80], ['homeBy', 50]], [['runThePlace']]),
  T('steel', 'US', 'pittsburgh', [1880, 1960], ['a steelworker\'s family', 'Steelworker', null, 16000], [['homeBy', 40], ['degree']], [['millionBy', 65]]),
  T('motown', 'US', 'detroit', [1915, 1975], ['an auto worker\'s family', 'Assembly-line worker', null, 22000], [['homeBy', 35], ['liveTo', 80]], [['millionBy', 60]]),
  T('skibbereen', 'IE', 'skibbereen', [1850, 1920], ['a small farming family', 'Tenant farmer', null, 7000], [['abroad50'], ['liveTo', 80]], [['millionBy', 70]]),
  T('naples', 'IT', 'naples', [1880, 1930], ['a fishing family', 'Fisherman', null, 7000], [['abroad50'], ['homeBy', 45]], [['millionBy', 65]]),
  T('berlin', 'DE', 'berlin', [1900, 1935], ['a tram conductor\'s family', 'Tram conductor', null, 12000], [['seeYear', 1950], ['liveTo', 75]], [['seeYear', 1990]]),
  T('petrograd', 'RU', 'stpetersburg', [1890, 1925], ['a factory family', 'Factory worker', null, 9000], [['seeYear', 1950]], [['liveTo', 85]]),
  T('girangaon', 'IN', 'mumbai', [1900, 1960], ['a Bombay mill-worker\'s family', 'Mill worker', null, 4000], [['degree'], ['liveTo', 75]], [['millionBy', 60]]),
  T('salaryman', 'JP', 'tokyo', [1945, 1975], ['a salaryman\'s family', 'Company employee', null, 30000], [['homeBy', 45], ['degree']], [['millionBy', 60], ['runThePlace']]),
  T('seoulMarket', 'KR', 'seoul', [1950, 1975], ['a market-stall family', null, 'Market trader', 8000], [['degree'], ['homeBy', 45]], [['millionBy', 60]]),
  T('lagosMarket', 'NG', 'lagos', [1950, 1990], ['a market trader\'s family', null, 'Market trader', 6000], [['degree'], ['abroad50']], [['millionBy', 60]]),
  T('nairobiRail', 'KE', 'nairobi', [1950, 1990], ['a railway family', 'Railway clerk', null, 7000], [['degree'], ['liveTo', 75]], [['runThePlace']]),
  T('frigorifico', 'AR', 'buenosaires', [1890, 1950], ['a meatpacker\'s family', 'Packing-house worker', null, 12000], [['homeBy', 45], ['liveTo', 80]], [['millionBy', 60]]),
  T('abc', 'BR', 'saopaulo', [1940, 1990], ['a metalworker\'s family', 'Metalworker', null, 9000], [['degree'], ['homeBy', 45]], [['millionBy', 55]]),
  T('wharfie', 'AU', 'sydney', [1900, 1960], ['a wharfie\'s family', 'Wharf labourer', null, 16000], [['age80Home'], ['sergeant']], [['millionBy', 65]]),
  T('boulanger', 'FR', 'paris', [1900, 1950], ['a baker\'s family', 'Baker', 'Baker', 14000], [['liveTo', 80], ['homeBy', 50]], [['runThePlace']]),
  T('shanghaiMill', 'CN', 'shanghai', [1950, 1985], ['a textile-mill family', null, 'Mill worker', 3000], [['degree'], ['liveTo', 80]], [['millionBy', 60]]),
  T('stockyards', 'US', 'chicago', [1880, 1940], ['a packinghouse family', 'Packinghouse worker', null, 15000], [['homeBy', 45], ['degree']], [['millionBy', 60]]),
  T('dublinDocks', 'IE', 'dublin', [1880, 1950], ['a docker\'s family', 'Docker', null, 10000], [['homeBy', 50], ['abroad50']], [['runThePlace']]),
  T('garment', 'US', 'nyc', [1890, 1940], ['a garment worker\'s family', null, 'Garment worker', 13000], [['degree'], ['homeBy', 45]], [['millionBy', 55]]),
  T('busDriver', 'GB', 'london', [1975, 2005], ['a bus driver\'s family', 'Bus driver', null, 30000], [['degree'], ['homeBy', 40]], [['millionBy', 50]]),
  T('builder', 'CA', 'toronto', [1955, 2000], ['a construction family', 'Construction labourer', null, 32000], [['homeBy', 35], ['clean70']], [['millionBy', 55]]),
  T('hafen', 'DE', 'hamburg', [1950, 1990], ['a harbour family', 'Dock worker', null, 28000], [['homeBy', 45], ['liveTo', 85]], [['runThePlace']]),
  T('warsawTram', 'PL', 'warsaw', [1950, 1990], ['a tram driver\'s family', 'Tram driver', null, 8000], [['liveTo', 80], ['degree']], [['millionBy', 60]]),
  T('vendors', 'MX', 'cdmx', [1940, 1990], ['a family of street vendors', null, 'Street vendor', 5000], [['degree'], ['homeBy', 45]], [['millionBy', 60]]),
];

const cityName = (id) => (REGIONS[id]?.name ?? id).replace(/,.*$/, '');

/** The challenge for a date: 'daily' or 'weekly'. Same date, same challenge, everywhere. */
export function datedSpec(kind = 'daily', date = new Date()) {
  const key = kind === 'weekly' ? weekKey(date) : dayKey(date);
  const r = stream(hashSeed(`lifesim:${kind}:${key}`));
  const t = r.pick(STARTS);
  let goals = kind === 'weekly' ? t.weekly : t.daily;
  let year = r.int(t.years[0], t.years[1]);
  let [goal, n] = r.pick(goals);
  // A year to be alive in must still lie ahead.
  if (goal === 'seeYear' && year >= n - 10) { goals = goals.filter(([g]) => g !== 'seeYear'); if (goals.length) [goal, n] = r.pick(goals); else { goal = 'liveTo'; n = 80; } }
  const text = `Born in ${cityName(t.region)} in ${year} to ${t.family.label}: ${GOALS[goal][0](n)}.`;
  return {
    key, kind, start: t.id, text, goal: [goal, n ?? null], family: t.family,
    scenario: { countryId: t.cc, startYear: year, regionId: t.region, worldSeed: hashSeed(`world:${kind}:${key}`) % 100000 },
  };
}

const goalOf = (s) => s.challenge?.spec?.goal ?? null;
export function goalWon(s) {
  const g = goalOf(s);
  return Boolean(g && GOALS[g[0]]?.[1](s, g[1]));
}
export function goalLost(s) {
  const g = goalOf(s);
  return (g && GOALS[g[0]]?.[2](s, g[1])) || null;
}
export const goalPoints = (spec) => GOALS[spec?.goal?.[0]]?.[3] ?? 200;

const dated = (kind, name, icon, desc) => ({
  name, icon, desc, dated: kind,
  /** Today's start (for the new-life form); a life keeps the one it was given (state.challenge.spec). */
  get scenario() { return datedSpec(kind).scenario; },
  won: goalWon,
  lost: goalLost,
});
export const DATED_CHALLENGES = {
  daily: dated('daily', 'Challenge of the Day', '📅', 'Today\'s challenge life: the same start and the same goal for everyone today (UTC).'),
  weekly: dated('weekly', 'Challenge of the Week', '🗓️', 'This week\'s challenge life, with a harder goal: the same for everyone until Monday (UTC).'),
};
