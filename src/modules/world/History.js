/**
 * History, loosely: the twentieth century happens around you, but not on rails. Each event
 * has a window (the Depression between 1927 and 1932, the Soviet collapse between 1985 and
 * 2000); within it the year drifts, some events can fail to happen, and what follows depends on
 * what did. A Soviet Union that never falls stays. The two world wars keep history's dates in
 * every world (1914-18, 1939-45, each country entering in its own year); in a life on history's
 * dates, so do the revolutions and regimes that led to them (`dated`).
 *
 *   wars          the world wars, Spain, Korea, Vietnam and Afghanistan, fought through
 *                 world/War.js: the draft, the home front, mobilisation, casualties
 *   economy       the Depression, the oil shock, the dot-com bust, the 2008 crash, a pandemic
 *   regimes       revolutions and dictators (Eras.js PERIODS), which decide what you may do
 *   colonies      foreign rule (Eras.js COLONIES), the movement for independence, and the day
 *                 it comes: sometimes by negotiation, sometimes after a war
 *
 * A life started today has all of this behind it: nothing here runs for it.
 */
import { emergent, namedCrashes, crashedBetween, crisisHere, namedWars } from '../industry/IndustryEngine.js';
import { Random, clamp } from '../../core/Random.js';
import { BREAKUPS, setBreakups, setMembershipShift, SATELLITES } from './NewStates.js';
import { addHonor } from '../../core/State.js';
import { COUNTRIES } from './Countries.js';
import { declareWarWith, endWarNow, closeWarThisYear, warIn } from './War.js';
import { worldWarToll, worldWarName, WORLD_WAR_NAMES } from './data/worldWarDead.js';
import { setEraLayer, setReformLayer } from './Regimes.js';
import { leaveJob, hire, promote } from '../career/CareerEngine.js';
import { createEmployer } from '../career/Employers.js';
import { ladderFor, nextLevels } from '../career/Ladder.js';
import { groupHere } from '../people/Ancestry.js';
import { orgOf } from '../org/Organizations.js';
import { LEGISLATURES } from '../politics/NationalOffices.js';
import { OFFICES } from '../politics/Offices.js';
import { commitOffense } from '../legal/JusticeSystem.js';
import { setAvailabilityFilter, getProfession, professionsFor } from '../career/JobTrees.js';
import { eraHidden, colonialHere, eraWorkBlock , untilHere } from './Eras.js';
import { setSegregationHook } from '../education/EducationEngine.js';
import { abolish } from './Houses.js';
import { CROWNS } from './Crown.js';
import { priceLevel } from './Countries.js';
import { AUTOMATED_BY, leavingAge, setEraYear } from './Eras.js';
import { PRESENT, PERIOD_THRONES, PERIOD_THRONE_YEARS, EVENT_THRONES, REPUBLIC_GAPS, republicGap, periodThrone, yearNow, eraLayer, COLONIES, colonyStage, colonyHere, stageEnd, rulerAdj, rulerName, RULER_CAPITAL, rulerCapital, landName, addEraWorkRule } from './Eras.js';
import { stateIdOf, REGIONS } from '../life/Regions.js';
import { bornEnslaved } from './Bondage.js';
import { africanDescent } from '../people/Ancestry.js';
import { regimeHere } from './Regimes.js';
import { periodCountryName, setEraState, colonialWorkOpen } from './Eras.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { warsStarting, recordedWar, warIntensity, demographyAt, GDR_CITIES } from './HistoricalData.js';
import { postAbroad, postingOf, endPosting, liveAtPosting, settleAtPosting } from './Posting.js';
/** Your own country, while posted abroad too. */
const homeCc = (state) => postingOf(state)?.home?.countryId ?? state.character.countryId ?? 'US';
import { arrive } from './Migration.js';
import { empireColonies } from './Eras.js';
import { colonialStanding } from './ColonialLife.js';
import { closeBusiness } from '../business/BusinessEngine.js';
import { workBlock } from './Regimes.js';
import { presidencyInEra, AUTONOMOUS } from './Eras.js';
import { colonialEmployerName } from '../content/packs/careers-colonial.js';
import { regionsIn } from '../life/Regions.js';
import '../career/PlaceSize.js';
import { childWorkAge } from './ChildLabour.js';
import { INDENTURE_YEARS } from '../education/SchoolingOfTheDay.js';

const cname = (cc) => COUNTRIES[cc]?.name ?? cc;
const hereOf = (state) => state.character.countryId ?? 'US';
const sideRng = (state, salt) => new Random((((state.world?.seed ?? 1) * 40503 + yearNow(state) * 7919 + salt) >>> 0));
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const over = (s, id) => s.era?.events?.[id]?.ended != null;
const news = (ctx, headline, icon, tier = 'world', weight = 6) => ctx.emit('news:story', { tier, headline, weight, icon });
const only = (list) => list.filter((cc) => COUNTRIES[cc]);

/** The countries of a side, plus the colonies their rulers send to fight. */
function withEmpires(state, sides) {
  const out = new Set(only(sides));
  for (const cc of Object.keys(COLONIES)) {
    const st = colonyStage(state, cc);
    if (st && out.has(st.ruler) && COUNTRIES[cc]) out.add(cc);
  }
  return [...out];
}

function joinWar(ctx, cc, t) {
  if (warIn(ctx.state, cc)) return;
  const st = colonyStage(ctx.state, cc);
  const name = st && !t.own ? `${t.name} (as part of ${rulerName(st.ruler)}'s war)` : t.name;
  declareWarWith(ctx, cc, { scripted: true, ...t, name, home: t.homes?.[cc] ?? 0, intensity: t.intensities?.[cc] ?? t.intensity });
}
function endAll(ctx, id, outcomeOf) {
  for (const [cc, w] of Object.entries(ctx.state.world?.wars ?? {})) if (w.id === id) endWarNow(ctx, cc, outcomeOf(cc));
}
/** A world war's fronts close at the end of its last year, after that year's fighting (War.js). */
function closeAll(ctx, id, outcomeOf) {
  for (const [cc, w] of Object.entries(ctx.state.world?.wars ?? {})) if (w.id === id) closeWarThisYear(ctx, cc, outcomeOf(cc));
}
/**
 * The world wars' names move with the years (world/data/worldWarDead.js): the Great War becomes the
 * First World War when the second one comes, and America's World War becomes World War I in 1941.
 */
function renameWorldWars(state) {
  const y = yearNow(state);
  const era = state.era;
  const step = y >= 1941 ? 2 : y >= 1939 ? 1 : 0;
  if ((era.wwNamed ?? 0) >= step) return;
  era.wwNamed = step;
  const rename = (x, id, cc) => {
    const st = colonyStage(state, cc);
    const now = worldWarName(id, st?.ruler ?? cc, y);
    for (const k of ['name', 'operation']) { const old = WORLD_WAR_NAMES.find((n) => x[k]?.startsWith(n)); if (old) x[k] = now + x[k].slice(old.length); }
  };
  for (const h of state.world?.history ?? []) if (h.id === 'ww1' || (h.id == null && /^the Great War|^the World War/.test(h.name ?? ''))) rename(h, 'ww1', h.country);
}

function recession(ctx, causeId, years, text) {
  const e = ctx.state.economy;
  if (!e) return;
  // Where the economy runs itself, a world crash is your recession only if your own economy broke
  // (industry/IndustryEngine.js): a pandemic is the exception, it closes everything.
  if (causeId !== 'pandemic' && emergent(ctx.state) && !crisisHere(ctx.state)) return;
  e.phase = 'recession';
  e.phaseYears = -years;
  e.cause = { id: causeId, since: ctx.state.character.age };
  ctx.log(text, '📉', 'warn');
}
function expropriate(ctx, who) {
  const f = ctx.state.finances;
  if (!f || f.cash < 50_000) return;
  const lost = Math.round(f.cash * 0.85);
  f.cash -= lost;
  ctx.log(`${who} seized private fortunes. You lost $${lost.toLocaleString()} — nearly everything.`, '🚩', 'bad');
}
const hereIs = (ctx, ...cc) => cc.includes(hereOf(ctx.state));
/** Your job is in this wave's way. */
function exposed(ctx, wave, text) {
  const job = ctx.state.career?.job;
  if (job && AUTOMATED_BY(job.professionId).includes(wave)) ctx.log(text, '⚠️', 'warn');
}
/** A throne of the period falls (the Kaiser, the Tsar): the house becomes a former ruling house. */
function fallThrone(ctx, cc, headline) {
  const r = ctx.state.world?.restored?.[cc];
  if (!r?.period) return;
  news(ctx, headline, '👑', 'world', 8);
  abolish(ctx, cc, { period: true });
}

/* ------------------------------------------------------------------ */
/* Jim Crow: segregation in the American South until the Civil Rights Act */
/* ------------------------------------------------------------------ */

export const JIM_CROW = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA', 'OK', 'KY'];
const SEGREGATED_WORK = ['police', 'sheriff', 'statePolice', 'fire', 'stateFire', 'courts', 'prosecution', 'legislativeStaff', 'aviation', 'flightAttendant', 'finance', 'corporate', 'airTrafficControl'];
const inUS = (state) => (state.character.countryId ?? 'US') === 'US';
/** Segregation applies to you: a Black American in the South before the Civil Rights Act. */
export const jimCrowHere = (state) => Boolean(state.era) && yearNow(state) < PRESENT && inUS(state) && !hap(state, 'civilRights')
  && JIM_CROW.includes(stateIdOf(state)) && africanDescent(state);
/** A Black American anywhere before the Civil Rights Act: the movement is yours to join. */
const beforeCivilRights = (state) => Boolean(state.era) && yearNow(state) < PRESENT && inUS(state) && !hap(state, 'civilRights') && africanDescent(state) && yearNow(state) >= 1950;
setSegregationHook((state, uni) => segregatedFrom(state, uni));
setAvailabilityFilter((state, p) => !eraHidden(state, p));
addEraWorkRule((state, profession) => (jimCrowHere(state) && SEGREGATED_WORK.includes(profession?.id) ? 'Closed to Black applicants under Jim Crow' : null));
/** A university in a segregated state turns you away. */
export const segregatedFrom = (state, uni) => (jimCrowHere(state) && uni?.country === 'US' && uni.type !== 'online' && JIM_CROW.includes(stateOfRegion(uni.region)) ? 'Segregated: the state\'s universities turn away Black students (study out of state)' : null);
const stateOfRegion = (regionId) => REGIONS[regionId]?.state ?? null;

function civilRightsPrompt(ctx) {
  const { state } = ctx;
  if (!beforeCivilRights(state) || state.character.age < 16 || state.legal?.incarceration) return;
  const cr = (state.era.civilRights ??= { pressure: 0 });
  if (cr.asked != null && yearNow(state) - cr.asked < 3) return;
  if (!sideRng(state, 0xc1).chance(0.4)) return;
  cr.asked = yearNow(state);
  ctx.prompt({ type: 'history.civilRights', icon: '✊🏿', title: 'The Movement', text: 'The civil rights movement is organising: bus boycotts, lunch-counter sit-ins, voter registration drives, marches. Marchers are being beaten and jailed, and some are killed.', options: [
    { id: 'march', label: '✊ March', hint: 'The front line; the police will be waiting' },
    { id: 'register', label: '🗳️ Register voters door to door', hint: 'Quiet, dangerous work' },
    { id: 'support', label: '🤝 Support it: money, meals, a ride to the march', hint: 'From the second line' },
    { id: 'out', label: '🏠 Keep your family safe', hint: 'No one blames you' },
  ], data: {} });
}

/* ------------------------------------------------------------------ */
/* The timeline                                                        */
/* ------------------------------------------------------------------ */

/*
 * The world wars, country by country: the year each went to war (a colony goes with its ruler,
 * the year its ruler did). Every front closes in the war's last year (the Armistice of 11
 * November 1918; VE Day, 8 May 1945, and Japan's surrender on 2 September 1945).
 *   1914  Austria-Hungary, Serbia, Germany, Russia, France, Belgium, Britain and the Dominions
 *         (Canada, Australia, New Zealand, South Africa, India), Montenegro, Japan (23 August),
 *         the Ottoman Empire (November)
 *   1915  Italy (May), Bulgaria (October)   1916  Portugal (March), Romania (August)
 *   1917  the United States (6 April), Siam, Greece, China (August), Cuba, Panama, Brazil (October)
 *   1918  Guatemala, Nicaragua, Costa Rica, Haiti, Honduras
 * Russia made a separate peace at Brest-Litovsk (March 1918): its war ends in 1918 like everyone's,
 * but not in victory.
 */
const WW1_ALLIES = ['GB', 'FR', 'RU', 'RS', 'ME', 'BE', 'JP', 'CA', 'AU', 'NZ', 'ZA', 'IT', 'PT', 'RO', 'US', 'TH', 'GR', 'CN', 'CU', 'PA', 'BR', 'GT', 'NI', 'CR', 'HT', 'HN'];
const WW1_CENTRAL = ['DE', 'AT', 'HU', 'TR', 'BG'];
export const WW1_JOINS = { IT: 1915, BG: 1915, PT: 1916, RO: 1916, US: 1917, TH: 1917, GR: 1917, CN: 1917, CU: 1917, PA: 1917, BR: 1917, GT: 1918, NI: 1918, CR: 1918, HT: 1918, HN: 1918 };
/*
 * 1937  China and Japan (the Marco Polo Bridge, 7 July: the Second Sino-Japanese War, which
 *       became part of the world war)
 * 1939  Germany and Austria, Poland (1 September), Britain, France, Australia and New Zealand
 *       (3 September), South Africa (6 September), Canada (10 September), India with Britain
 * 1940  Denmark and Norway (April), the Netherlands, Belgium and Luxembourg (May), Italy (10 June),
 *       Greece (28 October)
 * 1941  Yugoslavia (April), Hungary, Romania, Finland and the Soviet Union (June), Bulgaria,
 *       the United States and Japan against the West (7-8 December)
 * 1942  Thailand (January), Mexico (May), Brazil (August)   1943  Iraq, Iran, Colombia, Bolivia
 * 1945  Türkiye, Egypt and Argentina, at the very end (February-March)
 * Neutral throughout: Sweden, Switzerland, Spain, Portugal, Ireland.
 * Approximation: an occupied country stays at war until 1945 (France after the armistice of June
 * 1940, the Netherlands, Denmark, Norway: the occupation, the resistance and the forces in exile),
 * and the countries that changed sides (Italy 1943, Romania and Bulgaria 1944, Finland's armistice
 * of 1944) count on the side they began on. The Soviet Union's invasion of Poland (September 1939)
 * and the Winter War with Finland (1939-40) are its own wars, before it joined this one.
 */
const WW2_ALLIES = ['GB', 'FR', 'PL', 'CA', 'AU', 'NZ', 'ZA', 'NO', 'DK', 'NL', 'BE', 'LU', 'GR', 'RS', 'RU', 'US', 'CN', 'MX', 'BR', 'IQ', 'IR', 'CO', 'BO', 'TR', 'EG', 'AR'];
const WW2_MINOR_AXIS = ['HU', 'RO', 'FI', 'BG', 'TH'];
export const WW2_JOINS = { CN: 1937, JP: 1941, NO: 1940, DK: 1940, NL: 1940, BE: 1940, LU: 1940, IT: 1940, GR: 1940, RS: 1941, HU: 1941, RO: 1941, FI: 1941, BG: 1941, RU: 1941, US: 1941, TH: 1942, MX: 1942, BR: 1942, IQ: 1943, IR: 1943, CO: 1943, BO: 1943, TR: 1945, EG: 1945, AR: 1945 };
const WW_INTENSITY = {
  ww1: { CA: 3, AU: 3, NZ: 3, ZA: 2, JP: 1, PT: 2, GR: 2, US: 3, TH: 1, CN: 1, CU: 1, PA: 1, BR: 1, GT: 1, NI: 1, CR: 1, HT: 1, HN: 1 },
  ww2: { CA: 3, AU: 3, NZ: 3, ZA: 3, MX: 1, BR: 2, IQ: 1, IR: 1, CO: 1, BO: 1, TR: 1, EG: 1, AR: 1, LU: 2, TH: 2, BG: 3 },
};
/**
 * A world war takes over from a lesser war a country is fighting (America's border war with
 * revolutionary Mexico in 1917, a Chinese civil war in 1937): it ends where the record has it
 * over, and gives way otherwise.
 */
function supersede(ctx, cc) {
  const w = warIn(ctx.state, cc);
  if (!w || !String(w.id).startsWith('cow.')) return;
  const rec = recordedWar(w.id.slice(4));
  // One the record still has going ends quietly: the world war's own news says what came next, and the lesser war is not carried into it.
  const done = rec && rec.to < yearNow(ctx.state);
  endWarNow(ctx, cc, done ? 'ended' : 'gave way to the world war', { quiet: !done });
}
/**
 * The world war a country is in by year y, and those its colonies follow: everyone on a side
 * whose year has come, with the empires their rulers send. A country already fighting a war of
 * its own that the record says is over (the Winter War, by 1941) leaves it for this one.
 */
function enlist(ctx, rec, id) {
  const { state } = ctx;
  const y = yearNow(state);
  const joins = id === 'ww1' ? WW1_JOINS : WW2_JOINS;
  const shift = rec.year - EVENTS[id].at;
  // Japan's war in China, where it came in 1937, is already its part of the world war.
  const yearOf = (cc) => (id === 'ww2' && ['JP', 'CN'].includes(cc) ? (hap(state, 'sinoJapaneseWar') ? 1937 : 1941) : (joins[cc] ?? EVENTS[id].at) + shift);
  // When this world war ends: its fronts are fought through the year and close in it (1918, 1945).
  const lastYear = rec.year + (rec.lasts ?? EVENTS[id].lasts[0]) - 1;
  const popOf = (cc) => (demographyAt(cc, y)?.pop ?? 0);
  const homes = id === 'ww1' ? { FR: 0.4, BE: 0.6, RU: 0.3, DE: 0.1, AT: 0.25, HU: 0.15, IT: 0.2, RO: 0.35, TR: 0.15, GR: 0.1, RS: 0.6, ME: 0.5, BG: 0.1 }
    : { PL: 0.8, RU: 0.5, CN: 0.6, FR: 0.5, NL: 0.6, BE: 0.6, LU: 0.5, NO: 0.4, GR: 0.5, DK: 0.3, RS: 0.6, DE: 0.4, AT: 0.3, JP: 0.3, IT: 0.35, HU: 0.4, RO: 0.2, FI: 0.2, GB: 0.2, PH: 0.5, ID: 0.4, MY: 0.4, SG: 0.5, MM: 0.4 };
  const sides = [[rec.allies ?? [], id === 'ww1' ? 'the Central Powers' : 'the Axis'], [rec.central ?? rec.axis ?? [], 'the Allies']];
  for (const [list, adversary] of sides) {
    const due = only(list).filter((cc) => y >= yearOf(cc));
    for (const cc of withEmpires(state, due)) {
      if (warIn(state, cc)?.id === id) continue;
      supersede(ctx, cc);
      const ruler = colonyStage(state, cc)?.ruler ?? null;
      // A colony goes to war when its ruler does; it is named as its ruler named it.
      const since = ruler ? Math.max(yearOf(cc), yearOf(ruler)) : yearOf(cc);
      const name = worldWarName(id, ruler ?? cc, y);
      const toll = worldWarToll(id, cc, ruler, popOf);
      joinWar(ctx, cc, { id, name, operation: name, adversary, intensity: WW_INTENSITY[id][cc] ?? 4, homes, toll, tollYears: lastYear - Math.min(since, y) + 1, since, ...(id === 'ww2' && cc === 'US' ? { homes: { PH: 0.5 } } : {}) });
      if (id === 'ww2' && cc === 'US' && hereIs(ctx, 'US')) news(ctx, 'America enters the war', '🇺🇸', 'world', 8);
    }
  }
}

/**
 * Japan's war in China becomes part of the world war in December 1941 (Pearl Harbor, Malaya and
 * Hong Kong, 7-8 December): one war for both, under the world war's name, from then on.
 */
function pacificWar(ctx, announce) {
  const s = ctx.state;
  for (const cc of ['CN', 'JP']) {
    const w = warIn(s, cc);
    if (w?.id !== 'ww2' || w.pacific) continue;
    w.pacific = true;
    w.name = w.operation = worldWarName('ww2', cc, 1941);
    w.adversary = cc === 'CN' ? 'Japan and the Axis' : 'the United States, Britain and their allies';
    // Its toll is the whole war's, 1937-45 (world/data/worldWarDead.js).
    if (announce && hereIs(ctx, cc)) ctx.log(cc === 'JP' ? '📰 Japan has attacked the American fleet at Pearl Harbor, and British Malaya and Hong Kong: the war in China is a war with America and Britain now.' : '📰 Japan has attacked America and Britain: China\'s war of resistance is part of the world war now, with allies at last.', '⚔️', 'milestone');
  }
}

/**
 * id: { at (our history), window [from, to], lasts (years, rolled), odds (that it happens at
 * all), needs (state → bool), start(ctx, rec, rng), end(ctx, rec, rng), tick(ctx, rec, rng) }
 */
export const EVENTS = {
  /* ---------------- The nineteenth century ---------------- */
  napoleonicWars: {
    at: 1803, window: [1800, 1805], lasts: [9, 12],
    start(ctx) {
      const t = { id: 'napoleonicWars', name: 'the Napoleonic Wars', operation: 'the Napoleonic Wars', intensity: 4, homes: { ES: 0.5, PT: 0.4, AT: 0.4, DE: 0.4, RU: 0.3, IT: 0.3, PL: 0.4 } };
      joinWar(ctx, 'FR', { ...t, adversary: 'the coalitions of Europe' });
      for (const cc of only(['GB', 'AT', 'RU', 'DE', 'ES', 'PT', 'SE', 'NL'])) joinWar(ctx, cc, { ...t, adversary: 'Napoleon\'s France' });
      news(ctx, 'Napoleon\'s armies march across Europe', '⚔️', 'world', 9);
    },
    end(ctx, rec, rng) {
      rec.outcome = rng.chance(0.85) ? 'coalition' : 'france';
      endAll(ctx, 'napoleonicWars', (cc) => ((cc === 'FR') === (rec.outcome === 'france') ? 'ended in victory' : 'ended in defeat'));
      news(ctx, rec.outcome === 'coalition' ? 'Napoleon defeated at Waterloo; exiled to St Helena' : 'Napoleon dictates the peace of Europe', '🕊️', 'world', 10);
    },
  },
  napoleonFalls: { at: 1814, window: [1812, 1816], needs: (s) => hap(s, 'napoleonicWars') && s.era.events.napoleonicWars.outcome !== 'france', start(ctx) { if (hereIs(ctx, 'FR')) ctx.log('The Emperor has abdicated. A Bourbon king is back on the throne of France.', '👑', 'milestone'); } },
  latinIndependence: { at: 1810, window: [1808, 1812], start(ctx) { news(ctx, 'Revolt against Spain spreads across the Americas', '✊', 'world', 8); } },
  war1812: {
    at: 1812, window: [1811, 1813], lasts: [2, 3], odds: 0.85,
    start(ctx) { joinWar(ctx, 'US', { id: 'war1812', name: 'the War of 1812', adversary: 'Britain', operation: 'the War of 1812', intensity: 2, homes: { US: 0.15, CA: 0.3 } }); joinWar(ctx, 'CA', { id: 'war1812', name: 'the War of 1812', adversary: 'the United States', operation: 'the War of 1812', intensity: 2, homes: { CA: 0.3 } }); news(ctx, 'War between America and Britain', '⚔️'); },
    end(ctx) { endAll(ctx, 'war1812', () => 'ended in a peace that changed nothing'); },
  },
  cholera: {
    at: 1832, window: [1830, 1834], lasts: [2, 3],
    start(ctx) { news(ctx, 'Cholera arrives: thousands dead in the cities', '🦠', 'world', 8); ctx.log('Cholera is in the city. Nobody knows how it spreads; the rich are leaving for the country.', '🦠', 'warn'); },
    tick(ctx, rec, rng) { if (rng.chance(0.2)) { ctx.stat('health', -rng.int(10, 25)); ctx.log('You caught the cholera and lived. Many on your street didn\'t.', '🤒', 'bad'); } },
  },
  abolitionUK: { at: 1833, window: [1831, 1836], start(ctx) { news(ctx, 'Parliament abolishes slavery across the British Empire', '⛓️', 'world', 8); } },
  opiumWar: {
    at: 1839, window: [1838, 1841], lasts: [2, 4],
    start(ctx) { joinWar(ctx, 'CN', { id: 'opiumWar', name: 'the Opium War', adversary: 'Britain', operation: 'the Opium War', intensity: 2, homes: { CN: 0.3 }, own: true }); joinWar(ctx, 'GB', { id: 'opiumWar', name: 'the Opium War', adversary: 'Qing China', operation: 'the First Opium War', intensity: 1 }); news(ctx, 'Britain goes to war with China over opium', '⚔️'); },
    end(ctx) { endAll(ctx, 'opiumWar', (cc) => (cc === 'CN' ? 'ended in defeat and an unequal treaty' : 'ended in victory')); },
  },
  irishFamine: {
    at: 1845, window: [1845, 1846], lasts: [4, 5],
    start(ctx) { news(ctx, 'The potato blight: famine in Ireland', '🥔', 'world', 8); if (hereIs(ctx, 'IE')) ctx.log('The potatoes have rotted in the ground. There is famine, and the landlords are still shipping grain to England.', '🥔', 'bad'); },
    tick(ctx, rec, rng) { if (hereIs(ctx, 'IE') && rng.chance(0.3)) { ctx.stat('health', -rng.int(8, 20)); ctx.log(['Hunger and fever went through the family this winter.', 'Half the townland has gone to America on the coffin ships.'][yearNow(ctx.state) % 2], '🥔', 'bad'); } },
  },
  mexicanAmericanWar: {
    at: 1846, window: [1845, 1847], lasts: [2, 2], odds: 0.9,
    start(ctx) { joinWar(ctx, 'US', { id: 'mexicanAmericanWar', name: 'the Mexican–American War', adversary: 'Mexico', operation: 'the Mexican War', intensity: 2 }); joinWar(ctx, 'MX', { id: 'mexicanAmericanWar', name: 'the Mexican–American War', adversary: 'the United States', operation: 'the war with the United States', intensity: 3, homes: { MX: 0.4 } }); news(ctx, 'War between the United States and Mexico', '⚔️'); },
    end(ctx) { endAll(ctx, 'mexicanAmericanWar', (cc) => (cc === 'MX' ? 'ended in defeat and the loss of half the country' : 'ended in victory')); },
  },
  revolutions1848: { at: 1848, window: [1847, 1849], start(ctx) { news(ctx, 'Revolution sweeps Europe: barricades in Paris, Vienna, Berlin', '🔥', 'world', 9); if (hereIs(ctx, 'FR', 'DE', 'AT', 'IT', 'HU')) ctx.log('There are barricades in the streets. The king has fled; everyone is talking about a constitution.', '🔥', 'milestone'); } },
  secondEmpire: { at: 1852, window: [1851, 1853], needs: (s) => hap(s, 'revolutions1848'), start(ctx) { if (hereIs(ctx, 'FR')) ctx.log('Napoleon\'s nephew has made himself Emperor of the French.', '👑', 'milestone'); } },
  taiping: {
    at: 1850, window: [1849, 1852], lasts: [12, 14],
    start(ctx) { joinWar(ctx, 'CN', { id: 'taiping', name: 'the Taiping Rebellion', adversary: 'the Taiping Heavenly Kingdom', operation: 'the Taiping Rebellion', intensity: 4, homes: { CN: 0.6 }, internal: true, own: true }); news(ctx, 'A rebel "Heavenly Kingdom" rises in southern China', '🔥'); },
    end(ctx) { endAll(ctx, 'taiping', () => 'ended with the rebellion crushed, and twenty million dead'); },
  },
  crimeanWar: {
    at: 1853, window: [1852, 1854], lasts: [2, 3],
    start(ctx) {
      const t = { id: 'crimeanWar', name: 'the Crimean War', operation: 'the Crimean War', intensity: 3 };
      joinWar(ctx, 'RU', { ...t, adversary: 'Britain, France and the Ottomans', homes: { RU: 0.2 } });
      for (const cc of only(['GB', 'FR', 'TR', 'IT'])) joinWar(ctx, cc, { ...t, adversary: 'Russia' });
      news(ctx, 'War in the Crimea', '⚔️', 'world', 8);
    },
    end(ctx) { endAll(ctx, 'crimeanWar', (cc) => (cc === 'RU' ? 'ended in defeat' : 'ended in victory')); },
  },
  indianRebellion: {
    at: 1857, window: [1856, 1858], lasts: [1, 2],
    start(ctx) { joinWar(ctx, 'IN', { id: 'indianRebellion', name: 'the Rebellion of 1857', adversary: 'the Company\'s army', operation: 'the Rebellion', intensity: 3, homes: { IN: 0.5 }, internal: true, own: true }); news(ctx, 'Rebellion against the East India Company in India', '🔥', 'world', 8); },
    end(ctx) { endAll(ctx, 'indianRebellion', () => 'ended with the rising crushed and the Company abolished'); },
  },
  italianUnification: { at: 1861, window: [1859, 1866], start(ctx) { news(ctx, 'A Kingdom of Italy is proclaimed', '🇮🇹', 'world', 8); if (hereIs(ctx, 'IT')) ctx.log('Garibaldi\'s redshirts and the King of Sardinia have made Italy one kingdom.', '🇮🇹', 'milestone'); } },
  serfdomEnds: { at: 1861, window: [1855, 1865], start(ctx) { news(ctx, 'The Tsar frees Russia\'s serfs', '⛓️', 'world', 7); if (hereIs(ctx, 'RU', 'UA')) ctx.log('The serfs are free. Free, and owing the landlord for the land they farm.', '⛓️', 'milestone'); } },
  usCivilWar: {
    at: 1861, window: [1859, 1863], lasts: [4, 5],
    start(ctx) {
      joinWar(ctx, 'US', { id: 'usCivilWar', name: 'the Civil War', adversary: 'the Confederacy', operation: 'the Civil War', intensity: 4, homes: { US: 0.45 }, internal: true, own: true });
      const w = warIn(ctx.state, 'US');
      if (w?.id === 'usCivilWar') w.draft = true;
      news(ctx, 'Civil war: the Southern states secede', '⚔️', 'world', 10);
    },
    end(ctx, rec, rng) {
      rec.outcome = rng.chance(0.85) ? 'union' : 'confederacy';
      endAll(ctx, 'usCivilWar', () => (rec.outcome === 'union' ? 'ended with the Union restored and slavery abolished' : 'ended with the South gone its own way'));
      news(ctx, rec.outcome === 'union' ? 'The Confederacy surrenders; slavery is abolished' : 'The South wins its independence', '🕊️', 'world', 10);
      if (hereIs(ctx, 'US')) ctx.log(rec.outcome === 'union' ? 'The war is over. Four million people who were enslaved are free.' : 'The war is over, and the country is two countries now.', '🕊️', 'milestone');
    },
  },
  meiji: { at: 1868, window: [1866, 1870], start(ctx) { news(ctx, 'Japan\'s shogun falls; the Emperor Meiji opens the country', '🎌', 'world', 8); if (hereIs(ctx, 'JP')) ctx.log('The Shōgun has fallen. The Emperor rules now, and everything is changing: railways, Western clothes, a conscript army.', '🎌', 'milestone'); } },
  francoPrussianWar: {
    at: 1870, window: [1869, 1871], lasts: [1, 1],
    start(ctx) { joinWar(ctx, 'FR', { id: 'francoPrussianWar', name: 'the Franco-Prussian War', adversary: 'Prussia', operation: 'the war with Prussia', intensity: 3, homes: { FR: 0.4 } }); joinWar(ctx, 'DE', { id: 'francoPrussianWar', name: 'the Franco-Prussian War', adversary: 'France', operation: 'the war with France', intensity: 3 }); news(ctx, 'France and Prussia at war', '⚔️', 'world', 8); },
    end(ctx) { endAll(ctx, 'francoPrussianWar', (cc) => (cc === 'FR' ? 'ended in defeat and the loss of Alsace-Lorraine' : 'ended in victory')); if (hereIs(ctx, 'FR')) ctx.log('The Emperor has been captured at Sedan. France is a republic again.', '🏛️', 'milestone'); },
  },
  germanUnification: { at: 1871, window: [1866, 1872], start(ctx) { news(ctx, 'The German Empire is proclaimed at Versailles', '🦅', 'world', 8); if (hereIs(ctx, 'DE')) ctx.log('The King of Prussia is German Emperor now. There is one Germany.', '🦅', 'milestone'); } },
  longDepression: { econ: true, at: 1873, window: [1873, 1874], lasts: [6, 8], start(ctx) { news(ctx, 'Panic: banks fail from Vienna to New York', '📉', 'world', 8); recession(ctx, 'financial', 4, '📉 The Long Depression: since the Panic of 1873 banks have failed, railways gone bankrupt and wages fallen.'); } },
  scrambleForAfrica: { at: 1884, window: [1883, 1886], start(ctx) { news(ctx, 'The powers carve up Africa at Berlin', '🗺️', 'world', 8); } },
  brazilRepublic: { at: 1889, window: [1886, 1891], start(ctx) { fallThrone(ctx, 'BR', 'The Emperor of Brazil is deposed; a republic is proclaimed'); } },
  spanishAmericanWar: {
    at: 1898, window: [1897, 1899], lasts: [1, 1], odds: 0.9,
    start(ctx) { joinWar(ctx, 'US', { id: 'spanishAmericanWar', name: 'the Spanish–American War', adversary: 'Spain', operation: 'the war with Spain', intensity: 2 }); joinWar(ctx, 'ES', { id: 'spanishAmericanWar', name: 'the Spanish–American War', adversary: 'the United States', operation: 'the disaster of \'98', intensity: 2 }); news(ctx, 'The United States goes to war with Spain over Cuba', '⚔️'); if (hereIs(ctx, 'US')) ctx.log('Remember the Maine! The papers have been shouting it for weeks, and now it is war with Spain.', '⚔️', 'info'); },
    end(ctx) { endAll(ctx, 'spanishAmericanWar', (cc) => (cc === 'ES' ? 'ended in defeat and the loss of the last colonies' : 'ended in victory')); },
  },
  boerWar: {
    at: 1899, window: [1898, 1900], lasts: [2, 3],
    start(ctx) { joinWar(ctx, 'ZA', { id: 'boerWar', name: 'the Boer War', adversary: 'the British Empire', operation: 'the war against the British', intensity: 3, homes: { ZA: 0.6 }, own: true }); for (const cc of only(['GB', 'CA', 'AU', 'NZ'])) joinWar(ctx, cc, { id: 'boerWar', name: 'the Boer War', adversary: 'the Boer republics', operation: 'the South African War', intensity: 2 }); news(ctx, 'War with the Boers in South Africa', '⚔️'); },
    end(ctx) { endAll(ctx, 'boerWar', (cc) => (cc === 'ZA' ? 'ended in defeat; the Boer republics annexed' : 'ended in victory')); },
  },
  russoJapaneseWar: {
    at: 1904, window: [1903, 1905], lasts: [1, 2],
    start(ctx) { joinWar(ctx, 'RU', { id: 'russoJapaneseWar', name: 'the Russo-Japanese War', adversary: 'Japan', operation: 'the war with Japan', intensity: 3 }); joinWar(ctx, 'JP', { id: 'russoJapaneseWar', name: 'the Russo-Japanese War', adversary: 'Russia', operation: 'the war with Russia', intensity: 3 }); news(ctx, 'Japan attacks the Russian fleet at Port Arthur', '⚔️', 'world', 8); },
    end(ctx) { endAll(ctx, 'russoJapaneseWar', (cc) => (cc === 'RU' ? 'ended in a humiliating defeat' : 'ended in victory')); },
  },
  ottomanEnd: { at: 1922, window: [1918, 1924], needs: (s) => over(s, 'ww1') || yearNow(s) >= 1923, start(ctx) { news(ctx, 'The Ottoman sultanate is abolished; a Turkish republic rises', '🌙', 'world', 8); if (hereIs(ctx, 'TR')) ctx.log('The Sultan is gone. The Republic of Turkey is proclaimed, and Atatürk is remaking everything.', '🌙', 'milestone'); } },
  xinhai: { at: 1911, window: [1908, 1913], start(ctx) { news(ctx, 'Revolution in China: the last emperor abdicates', '🏯'); if (hereIs(ctx, 'CN')) ctx.log('The Qing dynasty fell. China is a republic now — in name, at least; the warlords have other ideas.', '🏯', 'milestone'); } },
  // The world wars keep history's dates in every world (world/History.js WW1_JOINS, WW2_JOINS; the
  // world model's own GREAT_WARS): who wins them is this world's, unless the life runs on history's dates.
  ww1: {
    war: true, dated: true, at: 1914, window: [1914, 1914], lasts: [5, 5],
    start(ctx, rec) {
      const s = ctx.state;
      // Where the world runs itself, its great war is fought by the powers its model put in it, with their friends and empires.
      const model = emergent(s) ? namedWars(s).ww1 : null;
      const central = model ? [...new Set([...model.aggressors, ...(model.aggressors.includes('DE') ? WW1_CENTRAL : [])])] : WW1_CENTRAL;
      rec.central = central;
      rec.allies = [...new Set([...WW1_ALLIES, ...(model?.defenders ?? [])])].filter((cc) => !central.includes(cc));
      enlist(ctx, rec, 'ww1');
      if (yearNow(s) === rec.year) news(ctx, 'War in Europe: the great powers mobilise', '⚔️', 'world', 9);
    },
    tick(ctx, rec) { if (rec.allies) enlist(ctx, rec, 'ww1'); },
    end(ctx, rec, rng) {
      const model = emergent(ctx.state) ? namedWars(ctx.state).ww1 : null;
      rec.outcome = !emergent(ctx.state) ? 'allies' : model?.winner ? (model.winner === 'aggressor' ? 'central' : 'allies') : rng.chance(0.85) ? 'allies' : 'central';
      const central = rec.central ?? WW1_CENTRAL;
      const won = (cc) => (central.includes(cc) ? rec.outcome === 'central' : rec.outcome === 'allies');
      // Russia's revolution took it out of the war: the separate peace of Brest-Litovsk.
      const separate = (cc) => cc === 'RU' && hap(ctx.state, 'russianRevolution') && rec.outcome === 'allies';
      // The wars are fought on history's dates in every world: an Allied victory comes with the Armistice of 11 November 1918 (Bulgaria's, Turkey's and Austria-Hungary's came in the six weeks before).
      const armistice = rec.outcome === 'allies' ? ' with the Armistice of 11 November 1918' : ' and an armistice';
      closeAll(ctx, 'ww1', (cc) => (separate(cc) ? 'ended in a separate peace at Brest-Litovsk' : won(cc) ? `ended in victory${armistice}` : 'ended in defeat and a harsh peace'));
      if (rec.outcome === 'allies') { if (central.includes('DE')) fallThrone(ctx, 'DE', 'The Kaiser abdicates; Germany is a republic'); if (central.includes('AT')) fallThrone(ctx, 'AT', 'The Habsburg Emperor gives up the throne'); }
      news(ctx, rec.outcome === 'allies' ? 'Armistice: the guns fall silent on the Western Front' : 'The Central Powers dictate the peace', '🕊️', 'world', 9);
    },
  },
  spanishFlu: {
    at: 1918, window: [1917, 1920], lasts: [2, 2], needs: (s) => hap(s, 'ww1'),
    start(ctx) { news(ctx, 'Influenza pandemic sweeps the world', '🦠', 'world', 8); ctx.log('A new influenza is killing the young and the healthy. Schools and theatres are closing; masks are everywhere.', '🦠', 'warn'); },
    tick(ctx, rec, rng) {
      if (rng.chance(0.25)) { ctx.stat('health', -rng.int(8, 18)); ctx.log(['You caught the flu and spent three weeks in bed. You were luckier than many.', 'The flu went through your street. You survived it.'][yearNow(ctx.state) % 2], '🤒', 'bad'); }
    },
    end(ctx) { ctx.log('The influenza burned itself out. Tens of millions died worldwide.', '🕯️', 'info'); },
  },
  russianRevolution: {
    dated: true, at: 1917, window: [1915, 1920], needs: (s) => hap(s, 'ww1') || yearNow(s) >= 1918,
    start(ctx) {
      news(ctx, 'Revolution in Russia: the Tsar is overthrown; the Bolsheviks take power', '🚩', 'world', 9);
      fallThrone(ctx, 'RU', 'The Tsar abdicates');
      if (hereIs(ctx, 'RU', 'UA')) { ctx.log('The Tsar is gone. The Bolsheviks have taken power, and civil war has followed.', '🚩', 'milestone'); expropriate(ctx, 'The Bolsheviks'); }
    },
  },
  fascismIT: { dated: true, at: 1922, window: [1920, 1925], odds: 0.9, start(ctx) { news(ctx, 'Mussolini\'s Blackshirts march on Rome', '⚫'); if (hereIs(ctx, 'IT')) ctx.log('Mussolini is in power. The Blackshirts are on every street corner.', '⚫', 'warn'); } },
  depression: { econ: true,
    at: 1929, window: [1927, 1932], lasts: [6, 10],
    start(ctx) { news(ctx, 'Wall Street crashes; banks fail across the world', '📉', 'world', 9); if (regimeHere(ctx.state).business === 'state') ctx.log('In the West the banks are failing and the factories are closing. Here the papers say it proves capitalism is dying; the Five-Year Plan goes on.', '📉', 'info'); else recession(ctx, 'financial', 5, '📉 The stock market crashed and the banks followed. The Great Depression has begun: breadlines, shuttered factories, families on the road.'); },
    end(ctx) { ctx.log('The Depression is lifting at last.', '🌱', 'info'); },
  },
  fascismDE: { dated: true, at: 1933, window: [1930, 1935], odds: 0.85, needs: (s) => hap(s, 'depression') || (emergent(s) && crashedBetween(s, 'DE', 1919, Math.min(1935, yearNow(s)))), start(ctx) { news(ctx, 'Hitler becomes Chancellor of Germany', '⚫', 'world', 8); if (hereIs(ctx, 'DE', 'AT')) ctx.log('The Nazis have taken power. Opponents are being arrested; Jewish families are being driven out of their jobs, and many are leaving while they can.', '⚫', 'bad'); } },
  militarismJP: { dated: true, at: 1931, window: [1930, 1937], odds: 0.85, start(ctx) { news(ctx, 'Japan\'s army seizes Manchuria; the generals rule in Tokyo', '🎌'); } },
  spanishCivilWar: {
    at: 1936, window: [1933, 1939], odds: 0.85, lasts: [2, 4],
    start(ctx) { joinWar(ctx, 'ES', { id: 'spanishCivilWar', name: 'the Spanish Civil War', adversary: 'the Nationalists', operation: 'the Civil War', intensity: 3, homes: { ES: 0.8 }, internal: true, own: true }); news(ctx, 'Civil war in Spain', '🇪🇸'); },
    end(ctx) { endAll(ctx, 'spanishCivilWar', () => 'ended with Franco in power'); },
  },
  // The war in China from the Marco Polo Bridge (7 July 1937): the first front of the Second World War.
  sinoJapaneseWar: {
    dated: true, at: 1937, window: [1937, 1937], needs: (s) => hap(s, 'militarismJP'),
    start(ctx) {
      for (const [cc, adversary] of [['CN', 'Japan'], ['JP', 'China']]) supersede(ctx, cc), joinWar(ctx, cc, { id: 'ww2', name: 'the Second Sino-Japanese War', adversary, operation: cc === 'JP' ? 'the China Incident' : 'the War of Resistance against Japan', intensity: 4, homes: { CN: 0.6 }, own: true, toll: worldWarToll('ww2', cc, null, () => 0), tollYears: 9, since: 1937 });
      news(ctx, 'Fighting at the Marco Polo Bridge: Japan and China at war', '⚔️', 'world', 8);
    },
  },
  ww2: {
    war: true, dated: true, at: 1939, window: [1939, 1939], lasts: [7, 7],
    needs: (s) => hap(s, 'fascismDE') || hap(s, 'militarismJP') || hap(s, 'fascismIT'),
    start(ctx, rec) {
      const s = ctx.state;
      const model = emergent(s) ? namedWars(s).ww2 : null;
      const fascist = [...(hap(s, 'fascismDE') ? ['DE', 'AT', ...WW2_MINOR_AXIS] : []), ...(hap(s, 'fascismIT') ? ['IT'] : []), ...(hap(s, 'militarismJP') ? ['JP'] : [])];
      // In a world of its own making, the powers its model put in the war (and any regimes the slump brought to power).
      const axis = only(model ? [...new Set([...model.aggressors, ...(model.aggressors.includes('DE') ? ['AT', ...WW2_MINOR_AXIS] : []), ...fascist.filter((cc) => !model.defenders.includes(cc))])] : fascist);
      rec.axis = axis;
      rec.allies = WW2_ALLIES.filter((cc) => !axis.includes(cc));
      enlist(ctx, rec, 'ww2');
      // The war in China, already two years old, is part of it now.
      if (yearNow(s) >= 1941) pacificWar(ctx, false);
      if (yearNow(s) === rec.year) news(ctx, 'The world is at war again', '⚔️', 'world', 10);
    },
    tick(ctx, rec) {
      if (!rec.allies) return;
      enlist(ctx, rec, 'ww2');
      if (yearNow(ctx.state) >= 1941) pacificWar(ctx, yearNow(ctx.state) === 1941);
    },
    end(ctx, rec, rng) {
      const model = emergent(ctx.state) ? namedWars(ctx.state).ww2 : null;
      rec.axisWon = !emergent(ctx.state) ? false : model?.winner ? model.winner === 'aggressor' : rng.chance(0.12);
      // An Allied victory on history's dates: Germany surrendered on 8 May 1945 (VE Day), Japan on 15 August (VJ Day), signed on 2 September.
      const dated = !rec.axisWon;
      const pacific = (cc) => ['JP', 'US', 'CN', 'AU', 'NZ', 'IN', 'PH', 'KR', 'TW', 'TH', 'GB', 'CA', 'FR', 'NL'].includes(cc) || ['JP', 'US', 'GB'].includes(colonyStage(ctx.state, cc)?.ruler);
      // The Axis's lesser partners left before the end: Italy's armistice of September 1943, Romania's, Finland's and Bulgaria's of 1944.
      const LEFT = { IT: 'the armistice of September 1943', RO: 'the armistice of September 1944', FI: 'the armistice of September 1944', BG: 'the armistice of October 1944' };
      const lost = (cc) => (!dated ? 'ended in defeat and occupation' : LEFT[cc] ? `ended in defeat with ${LEFT[cc]}` : cc === 'JP' ? 'ended in defeat and occupation with the surrender of August 1945' : pacific(cc) ? 'ended in defeat with Japan\'s surrender in August 1945' : ['DE', 'AT'].includes(cc) ? 'ended in defeat and occupation with the surrender of 8 May 1945' : 'ended in defeat and occupation');
      const won = (cc) => (!dated ? 'ended in victory' : pacific(cc) ? 'ended in victory with Japan\'s surrender in August 1945' : 'ended in victory on VE Day, 8 May 1945');
      closeAll(ctx, 'ww2', (cc) => ((rec.axis ?? []).includes(cc) === rec.axisWon ? won(cc) : lost(cc)));
      news(ctx, rec.axisWon ? 'The Allies sue for peace; the Axis redraws the map' : dated ? 'Victory: Germany surrenders in May, Japan in August; the war is over' : 'Victory: the war is over', '🕊️', 'world', 10);
      if (rec.axisWon) ctx.log('The war ended the other way. Europe and Asia are ruled from Berlin and Tokyo now.', '⚫', 'bad');
    },
  },
  prc: { at: 1949, window: [1945, 1951], needs: (s) => yearNow(s) >= 1945, start(ctx) { news(ctx, 'Mao proclaims the People\'s Republic of China', '🚩', 'world', 8); if (hereIs(ctx, 'CN')) { ctx.log('The Communists have won the civil war. Landlords and businesses are being taken over.', '🚩', 'milestone'); expropriate(ctx, 'The new government'); } } },
  coldWar: { at: 1947, window: [1945, 1949], needs: (s) => over(s, 'ww2') && !s.era.events.ww2.axisWon && hap(s, 'russianRevolution'), start(ctx) { news(ctx, 'An Iron Curtain has descended across Europe', '🧱', 'world', 7); fallThrone(ctx, 'RO', 'Romania\'s king forced to abdicate by the communists'); } },
  italyRepublic: { at: 1946, window: [1945, 1948], odds: 0.6, needs: (s) => over(s, 'ww2') && Boolean(s.world?.restored?.IT?.period), start(ctx) { fallThrone(ctx, 'IT', 'Italy votes to become a republic'); } },
  apartheid: { at: 1948, window: [1946, 1950], odds: 0.9, start(ctx) { if (hereIs(ctx, 'ZA')) ctx.log('The National Party has won and brought in apartheid: separate areas, separate schools, separate lives, and votes for white South Africans only.', '🚫', 'bad'); news(ctx, 'South Africa\'s new government brings in apartheid', '🚫'); } },
  koreanWar: {
    at: 1950, window: [1949, 1953], odds: 0.8, lasts: [2, 4], needs: (s) => hap(s, 'coldWar'),
    start(ctx) {
      joinWar(ctx, 'KR', { id: 'koreanWar', name: 'the Korean War', adversary: 'the North and China', operation: 'the Korean War', intensity: 4, homes: { KR: 0.8 }, own: true });
      for (const cc of only(['US', 'GB', 'AU', 'CA', 'TR', 'PH', 'NZ'])) joinWar(ctx, cc, { id: 'koreanWar', name: 'the Korean War', adversary: 'North Korea and China', operation: 'the UN Command in Korea', intensity: cc === 'US' ? 3 : 2 });
      news(ctx, 'War in Korea', '⚔️', 'world', 8);
    },
    end(ctx) { endAll(ctx, 'koreanWar', () => 'ended in an armistice along the old border'); },
  },
  vietnamWar: {
    at: 1965, window: [1961, 1967], odds: 0.85, lasts: [8, 11], needs: (s) => hap(s, 'coldWar'),
    start(ctx) {
      joinWar(ctx, 'VN', { id: 'vietnamWar', name: 'the Vietnam War', adversary: 'the North Vietnamese and the Viet Cong', operation: 'the war', intensity: 4, homes: { VN: 0.8 }, internal: true, own: true });
      for (const cc of only(['US', 'AU', 'KR', 'NZ'])) joinWar(ctx, cc, { id: 'vietnamWar', name: 'the Vietnam War', adversary: 'North Vietnam', operation: 'the war in Vietnam', intensity: cc === 'US' ? 3 : 2 });
      const us = warIn(ctx.state, 'US');
      if (us?.id === 'vietnamWar') us.draft = true;
      news(ctx, 'Troops pour into Vietnam', '🚁', 'world', 8);
    },
    end(ctx) { endAll(ctx, 'vietnamWar', (cc) => (cc === 'VN' ? 'ended with the North taking Saigon' : 'ended in withdrawal')); },
  },
  oilShock: { econ: true, at: 1973, window: [1971, 1976], start(ctx) { news(ctx, 'Oil embargo: queues at every petrol station', '🛢️', 'world', 7); recession(ctx, 'oil', 1, '🛢️ An oil embargo has quadrupled the price of oil. Queues at the pumps; prices rising every month.'); } },
  carnationRevolution: { at: 1974, window: [1972, 1976], start(ctx) { news(ctx, 'Carnation Revolution: Portugal\'s dictatorship falls without a shot', '🌺'); if (hereIs(ctx, 'PT')) { ctx.log('Soldiers with carnations in their rifles ended the dictatorship. Portugal will be a democracy.', '🌺', 'milestone'); ctx.stat('happiness', 5); } } },
  francoDies: { at: 1975, window: [1973, 1977], needs: (s) => over(s, 'spanishCivilWar'), start(ctx) { news(ctx, 'Franco is dead; Spain turns to democracy', '🇪🇸'); if (hereIs(ctx, 'ES')) { ctx.log('Franco is dead. A king and a constitution will take Spain back to democracy.', '🗳️', 'milestone'); ctx.stat('happiness', 4); } } },
  reformOpening: { at: 1978, window: [1975, 1982], needs: (s) => hap(s, 'prc'), start(ctx) { news(ctx, 'China opens to the world: "to get rich is glorious"', '🏭'); if (hereIs(ctx, 'CN')) ctx.log('Mao is gone. The new leaders are letting people farm for themselves and start businesses.', '🏭', 'milestone'); } },
  iranRevolution: { at: 1979, window: [1976, 1981], odds: 0.85, start(ctx) { news(ctx, 'The Shah flees; Iran becomes an Islamic republic', '🕌', 'world', 8); if (hereIs(ctx, 'IR')) ctx.log('The Shah has fled. The new Islamic Republic has brought in religious law: veils, no alcohol, no dissent.', '🕌', 'milestone'); } },
  koreaDemocracy: { at: 1987, window: [1984, 1990], needs: (s) => yearNow(s) >= 1960, start(ctx) { if (hereIs(ctx, 'KR')) { ctx.log('Students and workers filled the streets until the generals gave in: free elections at last.', '🗳️', 'milestone'); ctx.stat('happiness', 4); } } },
  taiwanDemocracy: { at: 1987, window: [1984, 1991], needs: (s) => yearNow(s) >= 1960, start(ctx) { if (hereIs(ctx, 'TW')) { ctx.log('Martial law is over. Taiwan is becoming a democracy.', '🗳️', 'milestone'); ctx.stat('happiness', 4); } } },
  // History's breakups can come early, late or not at all (fixed: for a life begun after our date, they happened on it).
  sovietCollapse: {
    at: 1991, window: [1985, 2000], odds: 0.85, fixed: true, needs: (s) => hap(s, 'russianRevolution') && !s.era?.events?.ww2?.axisWon,
    start(ctx) {
      news(ctx, 'The Berlin Wall falls; the Soviet Union breaks apart', '🧱', 'world', 10);
      if (hereIs(ctx, 'RU', 'PL', 'RO')) { ctx.log('The communist state has collapsed. Shops are empty, savings are worthless, and anything seems possible.', '🧱', 'milestone'); recession(ctx, 'financial', 3, '📉 The planned economy has collapsed. Prices have gone through the roof.'); }
    },
  },
  yugoslaviaBreakup: {
    at: 1991, window: [1987, 2000], odds: 0.85, fixed: true,
    start(ctx) {
      news(ctx, 'Yugoslavia breaks apart: Slovenia and Croatia declare independence', '💔', 'world', 9);
      if (hereIs(ctx, 'HR', 'SI', 'BA', 'MK', 'RS', 'ME', 'XK')) { ctx.log('Yugoslavia is coming apart. Neighbours who were Yugoslavs last year are Croats, Serbs and Bosniaks now, and some of them are arming.', '💔', 'milestone'); ctx.stat('stress', 8); }
    },
  },
  velvetDivorce: {
    at: 1993, window: [1990, 2005], odds: 0.6, fixed: true, needs: (s) => hap(s, 'sovietCollapse'),
    start(ctx) {
      news(ctx, 'The Velvet Divorce: Czechoslovakia splits in two, without a shot', '✂️', 'world', 7);
      if (hereIs(ctx, 'CZ', 'SK')) ctx.log('At midnight Czechoslovakia ceased to exist: two countries now, the Czech Republic and Slovakia. Nobody was asked in a referendum.', '✂️', 'milestone');
    },
  },
  apartheidEnds: { at: 1994, window: [1986, 2000], odds: 0.92, fixed: true, needs: (s) => hap(s, 'apartheid'), start(ctx) { news(ctx, 'Mandela is free; South Africa votes as one nation', '🗳️', 'world', 9); if (hereIs(ctx, 'ZA')) { ctx.log('Apartheid is over. Everyone queued together to vote, for hours, and nobody minded.', '🗳️', 'milestone'); ctx.stat('happiness', 6); } } },
  dotcom: { econ: true, at: 2000, window: [1999, 2002], start(ctx) { news(ctx, 'The dot-com bubble bursts', '💻'); recession(ctx, 'tech', 1, '💻 The dot-com bubble has burst. Start-ups are folding by the hundred.'); } },
  afghanistan: { at: 2001, window: [2000, 2003], odds: 0.9, start(ctx) { for (const cc of only(['US', 'GB', 'CA', 'AU'])) declareWarWith(ctx, cc, { id: 'afghanistan', name: 'the war in Afghanistan', adversary: 'the Taliban and al-Qaeda', intensity: cc === 'US' ? 2 : 1, home: 0 }); news(ctx, 'Attacks on America; war in Afghanistan', '🏙️', 'world', 10); } },
  gfc: { econ: true, at: 2008, window: [2006, 2010], start(ctx) { news(ctx, 'Banks collapse: the worst crash since the Depression', '🏦', 'world', 9); recession(ctx, 'financial', 1, '🏦 The banks have collapsed. The worst crash since the Depression.'); } },
  brownVBoard: { at: 1954, window: [1952, 1956], start(ctx) { news(ctx, 'Supreme Court: segregated schools are unconstitutional', '⚖️', 'national', 8); if (jimCrowHere(ctx.state)) ctx.log('The Supreme Court has ruled school segregation unconstitutional. The state government says it will never comply.', '⚖️', 'milestone'); } },
  civilRights: {
    at: 1964, window: [1961, 1967], boost: (s) => (s.era.civilRights?.pressure ?? 0) * 0.04,
    start(ctx) {
      const s = ctx.state;
      const was = inUS(s) && JIM_CROW.includes(stateIdOf(s)) && africanDescent(s);
      news(ctx, 'Civil Rights Act signed: segregation is outlawed', '⚖️', 'national', 10);
      if (was) { ctx.log('The Civil Rights Act is law, and the Voting Rights Act is coming. The "Whites Only" signs are coming down. Nobody pretends that changes everything.', '⚖️', 'milestone'); ctx.stat('happiness', 6); }
      if (s.era.civilRights?.marched) ctx.log('You were there, on the bridges and in the jails. This is partly yours.', '✊🏿', 'good');
    },
  },
  /* ---------------- Loose futures: after today, nothing is certain ---------------- */
  aiWave: {
    future: true, at: 2029, window: [2027, 2033],
    start(ctx) {
      news(ctx, 'AI now does work that took whole offices of people', '🤖', 'world', 9);
      ctx.log('🤖 AI systems can now do much of the work of clerks, paralegals, translators, junior coders and copywriters. Some jobs are going; new ones are appearing.', '🤖', 'milestone');
      exposed(ctx, 'aiWave', 'Your line of work is one of the first the AI systems are taking over. Colleagues are being let go.');
    },
  },
  selfDriving: {
    future: true, at: 2034, window: [2030, 2040], odds: 0.8, needs: (s) => hap(s, 'aiWave'),
    start(ctx) { news(ctx, 'Robotaxis and driverless trucks take over the roads', '🚗', 'world', 8); ctx.log('Driverless cars and lorries are everywhere now. Taxi ranks are empty; truck stops are closing.', '🚗', 'info'); exposed(ctx, 'selfDriving', 'Driverless vehicles are coming for your job. The company is "transitioning the fleet".'); },
  },
  humanoidRobots: {
    future: true, at: 2041, window: [2036, 2048], odds: 0.65, needs: (s) => hap(s, 'aiWave'),
    start(ctx) { news(ctx, 'Humanoid robots go on sale; factories and warehouses switch over', '🦾', 'world', 8); ctx.log('General-purpose robots are working in warehouses, kitchens and care homes.', '🦾', 'info'); exposed(ctx, 'humanoidRobots', 'Robots are doing your job on the next shift over. The writing is on the wall.'); },
  },
  ubi: {
    future: true, at: 2040, window: [2034, 2050], odds: 0.5, needs: (s) => hap(s, 'aiWave'),
    start(ctx, rec, rng) {
      rec.countries = only(['FI', 'NO', 'SE', 'DK', 'NL', 'DE', 'CA', 'NZ', 'IE', 'GB', 'US', 'AU', 'KR', 'JP', 'CH', 'BE', 'AT', 'FR', 'ES', 'SG']).filter((cc) => rng.chance(cc === 'US' ? 0.3 : 0.45));
      if (!rec.countries.length) rec.countries = ['FI'];
      news(ctx, `${rec.countries.length} countries bring in a universal basic income`, '💶', 'world', 8);
      if (rec.countries.includes(hereOf(ctx.state))) ctx.log('Parliament has passed a universal basic income: every adult gets a monthly payment, job or no job.', '💶', 'milestone');
    },
    tick(ctx, rec) {
      const s = ctx.state;
      // Vowed to poverty: it goes to the order.
      if (s.community?.religious && !s.community.religious.left) return;
      if (s.character.age >= 18 && (rec.countries ?? []).includes(hereOf(s))) ctx.earn(Math.round(12000 * priceLevel(s) / 100) * 100, 'Universal basic income');
    },
  },
  carbonTax: {
    future: true, at: 2032, window: [2028, 2042], odds: 0.6,
    start(ctx, rec, rng) {
      rec.countries = only(['GB', 'DE', 'FR', 'SE', 'NO', 'DK', 'NL', 'CA', 'NZ', 'IE', 'ES', 'IT', 'AT', 'BE', 'FI', 'CH', 'JP', 'KR', 'AU', 'US']).filter((cc) => rng.chance(cc === 'US' ? 0.3 : 0.6));
      news(ctx, 'A carbon tax comes in across much of the rich world', '🏭');
      if ((rec.countries ?? []).includes(hereOf(ctx.state))) ctx.log('A carbon tax has come in: petrol, gas heating and flights all cost more.', '🏭', 'warn');
    },
    tick(ctx, rec) {
      const s = ctx.state;
      if (s.character.age < 18 || !(rec.countries ?? []).includes(hereOf(s))) return;
      if ((s.vehicles?.owned ?? []).length || (s.housing?.properties ?? []).length) ctx.spend(Math.round(900 * priceLevel(s) / 50) * 50, 'Carbon tax', { allowDebt: true });
    },
  },
  longevity: { future: true, at: 2040, window: [2034, 2050], odds: 0.6, start(ctx) { news(ctx, 'New drugs slow the diseases of old age', '💊', 'world', 8); ctx.log('Doctors have new drugs that slow heart disease, dementia and the rest of what ageing brings. People are living longer.', '💊', 'info'); } },
  agingTherapy: { future: true, at: 2058, window: [2050, 2070], odds: 0.35, needs: (s) => hap(s, 'longevity'), start(ctx) { news(ctx, 'Therapies that reverse ageing reach the clinic', '🧬', 'world', 9); ctx.log('Therapies that reverse parts of ageing are in the clinics. Eighty is the new sixty — for those who can afford it.', '🧬', 'milestone'); } },
  climateTipping: { future: true, at: 2042, window: [2035, 2055], odds: 0.7, start(ctx) { news(ctx, 'Scientists: a climate tipping point has been crossed', '🌡️', 'world', 9); ctx.log('The ice sheets are going faster than anyone predicted. Storms, fires and floods will get worse every year now.', '🌡️', 'warn'); } },
  spaceIndustry: { future: true, at: 2033, window: [2029, 2040], odds: 0.75, start(ctx) { news(ctx, 'Commercial space stations open as launch costs collapse', '🚀', 'world', 7); } },
  marsLanding: { future: true, at: 2040, window: [2034, 2052], odds: 0.55, needs: (s) => hap(s, 'spaceIndustry'), start(ctx) { news(ctx, 'Humans walk on Mars', '🔴', 'world', 10); ctx.log('You watched the first people walk on Mars, live, with half the world.', '🔴', 'milestone'); } },
  pandemic2: {
    future: true, at: 2045, window: [2035, 2065], odds: 0.5,
    start(ctx) {
      const s = ctx.state;
      news(ctx, 'A new pandemic: borders close again', '🦠', 'world', 10);
      recession(ctx, 'pandemic', 0, '🦠 A new virus is spreading. The lockdowns are back.');
      (s.world ??= {}).pandemic = { active: true, since: s.character.age, name: 'a new respiratory virus' };
    },
  },
  blocTension: { future: true, at: 2029, window: [2027, 2034], odds: 0.6, start(ctx) { news(ctx, 'A new Cold War: the blocs harden', '🧊', 'world', 8); ctx.log('The great powers are arming again: sanctions, blocs, a race for chips and missiles. Wars everywhere feel closer.', '🧊', 'warn'); } },
  greatPowerWar: {
    future: true, at: 2042, window: [2035, 2060], odds: 0.2, lasts: [2, 5], needs: (s) => hap(s, 'blocTension') && !hap(s, 'detente'),
    start(ctx) {
      const homes = { TW: 0.8, JP: 0.3, KR: 0.3, PH: 0.4, CN: 0.3, US: 0.05, AU: 0.05 };
      for (const cc of only(['US', 'JP', 'KR', 'TW', 'AU', 'PH', 'GB', 'CA', 'NZ'])) joinWar(ctx, cc, { id: 'greatPowerWar', name: 'the Pacific War', adversary: 'China', operation: 'the Pacific War', intensity: 4, homes });
      joinWar(ctx, 'CN', { id: 'greatPowerWar', name: 'the Pacific War', adversary: 'the United States and its allies', operation: 'the Pacific War', intensity: 4, homes });
      news(ctx, 'War in the Pacific', '⚔️', 'world', 10);
    },
    end(ctx) { endAll(ctx, 'greatPowerWar', () => 'ended in an exhausted armistice'); news(ctx, 'Armistice in the Pacific', '🕊️', 'world', 9); },
  },
  detente: { future: true, at: 2050, window: [2040, 2062], odds: 0.6, needs: (s) => hap(s, 'blocTension'), start(ctx) { news(ctx, 'The blocs sign a grand bargain; the new Cold War thaws', '🤝', 'world', 8); } },
  fusionPower: { future: true, at: 2055, window: [2045, 2070], odds: 0.4, start(ctx) { news(ctx, 'The first fusion power stations switch on; oil prices collapse', '⚛️', 'world', 9); exposed(ctx, 'fusionPower', 'Cheap fusion power is ending the oil business. The rigs are being decommissioned.'); } },
  covid: {
    at: 2020, window: [2018, 2022],
    start(ctx) {
      const s = ctx.state;
      news(ctx, 'A new coronavirus: the world locks down', '🦠', 'world', 10);
      recession(ctx, 'pandemic', 0, '🦠 A new coronavirus is spreading. Lockdowns have closed shops, restaurants and borders.');
      (s.world ??= {}).pandemic = { active: true, since: s.character.age, name: 'a novel coronavirus' };
    },
  },
};

/* ------------------------------------------------------------------ */
/* Colonies: the movement and the day of independence                 */
/* ------------------------------------------------------------------ */

function colonyYear(ctx, cc) {
  const { state } = ctx;
  const st = colonyStage(state, cc);
  if (!st) return;
  const rec = (state.era.colonies[cc] ??= { done: [], pressure: 0 });
  const y = yearNow(state);
  const end = stageEnd(state, st);
  const rng = sideRng(state, cc.charCodeAt(0) * 31 + cc.charCodeAt(1));
  // Posted out from the ruling country, you watch it as a foreigner (the tour's end handles you).
  const mine = hereOf(state) === cc && !postingOf(state)?.home;
  // A war of independence starts a few years before the end.
  if (st.war && typeof st.until === 'number' && !rec.war?.[st.index] && y >= end - 5 && rng.chance(0.4)) {
    (rec.war ??= {})[st.index] = y;
    declareWarWith(ctx, cc, { id: `independence.${cc}`, name: 'the war of independence', adversary: `the ${rulerAdj(st.ruler)} army`, intensity: 2, home: 0.5, internal: true, scripted: true, operation: 'the independence war' });
    if (!mine) news(ctx, `Rising against ${rulerAdj(st.ruler)} rule in ${cname(cc)}`, '✊');
  }
  let due = false;
  // A colony whose end came with a war's outcome (Japan's, with its defeat in 1945) ends when that war does, if it was fought.
  const tied = st.endsWith && state.era.events?.[st.endsWith];
  if (tied && !tied.skipped) due = tied.ended != null && y >= tied.ended;
  else if (typeof st.until === 'number') {
    const pressure = rec.pressure ?? 0;
    // A treaty's date (Hong Kong's 1997, Macau's 1999) doesn't drift.
    if (st.fixed) due = y >= end;
    else if (y >= end + 3) due = true;
    else if (y >= end - 4) due = rng.chance(clamp(0.2 + pressure * 0.06 + (y - end + 4) * 0.05, 0, 0.9));
  } else due = hap(state, st.until);
  if (!due) return;
  rec.done.push(st.index);
  rec.since = y;
  if (warIn(state, cc)?.id === `independence.${cc}`) endWarNow(ctx, cc, 'ended in independence');
  const next = colonyStage(state, cc);
  if (mine) {
    if (next?.arrive) ctx.log(next.arrive, '🏳️', 'milestone');
    else if (next) ctx.log(`${rulerName(st.ruler)}'s rule is over. ${cname(cc)} is now ${next.name}, ruled from ${rulerCapital(next.ruler, yearNow(state))}.`, '🏳️', 'milestone');
    else if (AUTONOMOUS[cc]) handback(ctx, cc, st, rec, rng);
    else independence(ctx, cc, st, rec, rng);
  } else if (!next && AUTONOMOUS[cc] && hereOf(state) === cc && PROFESSIONS[state.career?.job?.professionId]?.colonial) {
    // Posted out to a territory handed back by treaty (Hong Kong 1997, Macau 1999): the force carries on,
    // and most expatriate officers stayed on in it on local terms rather than going home.
    news(ctx, AUTONOMOUS[cc].news ?? `${cname(cc)} is handed back to ${cname(AUTONOMOUS[cc].of)}`, '🏳️', 'world', 7);
    handOver(ctx, cc, st, state.career.job, rec, rng);
    if (!PROFESSIONS[state.career?.job?.professionId]?.colonial && postingOf(state) && settleAtPosting(ctx)) endPosting(ctx, null);
  } else if (!next && AUTONOMOUS[cc]) news(ctx, AUTONOMOUS[cc].news ?? `${cname(cc)} is handed back to ${cname(AUTONOMOUS[cc].of)}`, '🏳️', 'world', 7);
  else if (!next && !st.noMovement) news(ctx, `${cname(cc)} wins its independence`, '🏳️', 'world', 5);
}

/** A colony handed back by treaty to a state that lets it keep its own system (Hong Kong, Macau). */
function handback(ctx, cc, st, rec, rng) {
  const { state } = ctx;
  const a = AUTONOMOUS[cc];
  ctx.log(a.news ? `🏳️ ${a.handover}` : `🏳️ The handover. ${a.handover} You live in ${a.name} now.`, '🏳️', 'milestone');
  news(ctx, a.news ?? `${cname(cc)} returns to ${cname(a.of)}`, '🏳️', 'national', 10);
  // Some had left before it: the queues at the consulates for a foreign passport in the 1990s.
  ctx.stat('stress', 3);
  // The civil service and the police carry on under the new flag: "Royal" comes off the badge.
  const job = state.career?.job;
  if (job && PROFESSIONS[job.professionId]?.colonial && (state.character.countryId ?? 'US') === cc) handOver(ctx, cc, st, job, rec, rng);
  if (rec.loyal) ctx.log(`You served the ${rulerAdj(st.ruler)} administration to the end. The new one kept most of you on.`, '👀', 'info');
}

function independence(ctx, cc, st, rec, rng) {
  const { state } = ctx;
  ctx.log(`🏳️ Independence! ${rulerName(st.ruler)}'s flag came down at midnight and ${cname(cc)}'s went up. You are a citizen of a free country.`, '🏳️', 'milestone');
  news(ctx, `${cname(cc)} is independent`, '🏳️', 'national', 10);
  ctx.stat('happiness', rec.joined ? 10 : 5);
  if (rec.joined) {
    addHonor(state, { id: `independence.${cc}`, source: 'civil', country: cc, name: `${cname(cc)} Independence Medal`, icon: '🏅', prestige: 3, precedence: 60, citation: `For service in the struggle for the independence of ${cname(cc)}.` });
    ctx.log('You were there from the start. The new government gave the veterans of the movement a medal, and some of them jobs.', '🏅', 'honor');
  }
  // The colonial services pass to the new government, most of their local officers with them (the
  // Indian Civil Service became the IAS; Kenya kept its District Officers). Not all: some were let go,
  // the old regime's loyalists first; the Governor's post ends. Those let go are compensated.
  const job = state.career?.job;
  if (job && PROFESSIONS[job.professionId]?.colonial && (state.character.countryId ?? 'US') === cc) handOver(ctx, cc, st, job, rec, rng);
  // The leader of the movement leads the country.
  const office = LEGISLATURES[cc]?.execOffice;
  if (rec.leader && office && OFFICES[office] && !state.legal?.incarceration && state.character.age >= 25) {
    ctx.emit('politics:take', { officeId: office, appointed: true });
    ctx.log(`You were sworn in as the first ${OFFICES[office].name.replace(/^(?:the )?/i, '')} of independent ${cname(cc)}.`, '🏛️', 'milestone');
    addHonor(state, { id: `founder.${cc}`, source: 'civil', country: cc, name: `Father of the Nation`.replace('Father', state.character.gender === 'female' ? 'Mother' : 'Father'), icon: '🏛️', prestige: 8, precedence: 5, citation: `For leading ${cname(cc)} to independence.` });
  }
  if (rec.loyal) { ctx.stat('stress', 6); ctx.log(`People remember you served the ${rulerAdj(st.ruler)} administration. Not everyone has forgiven it.`, '👀', 'warn'); }
  if (st.partition && rng.chance(0.35)) {
    ctx.emit('health:trauma', { amount: 14, source: 'partition' });
    ctx.log('Partition tore the country in two. Mobs, burning trains, whole families walking for weeks. You will never talk about what you saw.', '🔥', 'bad');
  }
}

/** In early eras most children left school at fourteen (twelve before the 1880s) to work. */
function leaveSchoolPrompt(ctx) {
  const { state } = ctx;
  const k = state.k12;
  const at = leavingAge(state);
  if (!at || !k || k.dropout || k.done || k.leaveAsked || state.character.age !== at) return;
  k.leaveAsked = true;
  const poor = state.people?.wealth === 'low';
  ctx.prompt({ type: 'history.leaveSchool', icon: '🏭', title: 'Leaving School', text: `You're ${at}. Most children your age are leaving school for work${poor ? ', and your family needs the wages' : ''}. Staying on means more years of no pay.`, options: [
    { id: 'leave', label: '🏭 Leave school and start work', hint: poor ? 'The family needs it' : 'Like nearly everyone' },
    { id: 'stay', label: '📚 Stay on at school', hint: poor ? 'A sacrifice for your family' : 'For a better job later' },
  ], data: {} });
}

/**
 * What a child who has left school does next: the work children did, by era and place. A
 * half-timer in the mill, a farm hand, a pit boy (until girls and women were barred from the pits),
 * a hall boy or a scullery maid in service, an errand boy, a trade apprenticeship, or helping at
 * home. Each is the bottom rung of a real career (the job board takes children who left early).
 */
const CHILD_WORK = [
  ['agriculture', '🌾 Work on the land', 'Farm hand: up at five, paid at harvest'],
  ['millWork', '🧵 Into the mill', 'A half-timer: mornings at the frames, afternoons at school'],
  ['coalMining', '⛏️ Down the pit', 'A trapper boy, opening the ventilation doors in the dark', (s) => s.character.gender === 'male'],
  ['domesticService', '🧹 Into service', (s) => (s.character.gender === 'male' ? 'Hall boy in a big house' : 'Scullery maid in a big house')],
  ['milkRound', '🛒 Errands and deliveries', (s) => (s.character.gender === 'male' ? 'Errand boy for the dairy and the shops' : 'Delivering for the dairy and the shops')],
  ['blacksmith', '🔨 Apprenticed to a trade', 'Seven years bound to a master, and a trade for life'],
  ['carpentry', '🪚 Apprenticed to a carpenter', 'Bound to a master joiner'],
  ['fishing', '🎣 To sea with the boats', 'Ship\'s boy on a fishing smack'],
];
function firstWorkPrompt(ctx) {
  const { state } = ctx;
  // Under ten: at home until then.
  if (state.character.age < 10) {
    (state.k12 ??= {}).workAt = 10;
    return void ctx.log('Too young to be sent out to work yet: you help at home until you are ten.', '🏠', 'info');
  }
  const open = new Set(professionsFor(state).map((p) => p.id));
  const options = CHILD_WORK.filter(([id, , , ok]) => open.has(id) && (!ok || ok(state)) && state.character.age >= childWorkAge(state, id)).map(([id, label, hint]) => ({ id, label, hint: typeof hint === 'function' ? hint(state) : hint }));
  ctx.prompt({ type: 'history.firstWork', icon: '🧒', title: 'Your First Work', text: `You're ${state.character.age}, and school is behind you. Children your age work: what will it be?`, data: {}, options: [
    ...options,
    { id: 'home', label: '🏠 Help at home', hint: 'The washing, the younger ones, the garden plot' },
  ] });
}

function movementPrompt(ctx) {
  const { state } = ctx;
  const st = colonyHere(state);
  if (!st || st.noMovement || state.character.age < 16 || state.legal?.incarceration || postingOf(state)?.home) return;
  // National movements had their own decades: Bessarabia's after 1905, not under Alexander I.
  if (yearNow(state) < (st.movementFrom ?? (st.war ? 0 : 1850))) return;
  const rec = (state.era.colonies[hereOf(state)] ??= { done: [], pressure: 0 });
  // Asked again every decade or so (every five years once you're in it), not every election cycle.
  if (rec.asked != null && yearNow(state) - rec.asked < (rec.joined ? 5 : 10)) return;
  if (!sideRng(state, 0x30c).chance(0.35)) return;
  rec.asked = yearNow(state);
  const ruler = rulerAdj(st.ruler);
  const job = state.career?.job;
  ctx.prompt({ type: 'history.movement', icon: '✊', title: 'The Independence Movement', text: `The movement to end ${ruler} rule over ${landName(st, cname(hereOf(state)))} is growing: meetings at night, strikes, boycotts of ${ruler} goods. Some go to prison for it.`, options: [
    ...(rec.joined && state.character.age >= 21 ? [{ id: 'lead', label: '📣 Lead it', hint: 'Speeches, strategy, prison likely — and if it wins, the country', tone: 'danger' }] : []),
    { id: 'join', label: '✊ Join the movement', hint: 'Marches, organising, maybe prison' },
    { id: 'quiet', label: '🤫 Support it quietly', hint: 'Money and a spare room' },
    ...(job ? [{ id: 'loyal', label: `🏛️ Serve the ${ruler} administration loyally`, hint: 'Safe and well paid — for now' }] : []),
    { id: 'out', label: '🙈 Keep your head down' },
  ], data: { cc: hereOf(state) } });
}

/* ------------------------------------------------------------------ */
/* The module                                                          */
/* ------------------------------------------------------------------ */

/**
 * When an event can come. A `dated` event keeps history's year in a life on history's dates (the
 * revolutions and regimes that bring the world wars); the world wars themselves keep it everywhere.
 */
/**
 * The year a war that lasted `lasts` years from `at` is recorded as ending. A world war is fought
 * through its last year (1918, 1945) and its fronts close at the turn of the next; it ended in 1918.
 */
const endedIn = (ev, at, lasts) => (ev.dated && ev.war ? at + lasts - 1 : at + lasts);
export const windowOf = (state, ev) => (ev.dated && (ev.war || !emergent(state)) ? [ev.at, ev.at] : ev.window);
/** What our history says had already happened before a life starting in `start`. */
function seedPast(state) {
  const era = state.era;
  for (const [id, ev] of Object.entries(EVENTS)) {
    // The economy's crashes, where the economy runs itself: when the model had them, if before this life.
    const modelled = (ev.econ || (ev.war && !ev.dated)) && emergent(state);
    const at = modelled ? (ev.war ? namedWars(state)[id]?.from : namedCrashes(state)[id]) : ev.at;
    if (modelled) { if (era.events[id] || at == null || at >= era.start) continue; }
    else if (era.events[id] || (windowOf(state, ev)[1] >= era.start && !(ev.fixed && ev.at < era.start))) continue;
    const until = modelled && ev.war ? namedWars(state)[id]?.until : null;
    const lasts = until != null ? Math.max(1, until - at) : modelled && ev.war ? Math.max(1, era.start - at + 1) : ev.lasts ? Math.round((ev.lasts[0] + ev.lasts[1]) / 2) : null;
    const rec = (era.events[id] = { year: at, past: true, ...(modelled ? { emergent: true } : {}) });
    if (lasts != null) { rec.lasts = lasts; if (at + lasts <= era.start) rec.ended = endedIn(ev, at, lasts); else rec.resume = true; }
  }
  for (const [cc, stages] of Object.entries(COLONIES)) {
    const rec = (era.colonies[cc] ??= { done: [], pressure: 0 });
    stages.forEach((st, i) => { if (stageEnd(state, st) < era.start && !rec.done.includes(i)) rec.done.push(i); });
  }
  era.seeded = true;
}

/** This world's breakups, for sovereignIn (world/NewStates.js). */
function breakupLayer(state) {
  const out = {};
  const era = state.era;
  if (!era) return out;
  for (const [id, members] of Object.entries(BREAKUPS)) {
    const ev = EVENTS[id];
    if (era.start > ev.at) continue;
    const rec = era.events?.[id];
    for (const [cc, ours] of Object.entries(members)) out[cc] = { ours, here: rec ? rec.year + (ours - ev.at) : Infinity };
  }
  return out;
}
/** Years later than ours each country could join the EU and NATO (world/NewStates.js membershipShift). */
function membershipShifts(state) {
  const out = {};
  for (const [cc, h] of Object.entries(breakupLayer(state))) if (!BREAKUPS.velvetDivorce[cc]) out[cc] = h.here - h.ours;
  const era = state.era;
  if (era && era.start <= EVENTS.sovietCollapse.at) {
    const rec = era.events?.sovietCollapse;
    const d = rec ? rec.year - EVENTS.sovietCollapse.at : Infinity;
    for (const cc of SATELLITES) out[cc] = Math.max(out[cc] ?? 0, d);
  }
  return out;
}
/** East Germany ends the year before this world's Soviet collapse (1990, in ours). */
function heldRegions(state) {
  const era = state.era;
  if (!era || era.start > EVENTS.sovietCollapse.at) return {};
  const rec = era.events?.sovietCollapse;
  const here = rec ? rec.year - 1 : Infinity;
  return Object.fromEntries(GDR_CITIES().map((id) => [id, { ours: 1990, here }]));
}
export const sync = (state) => { setBreakups(breakupLayer(state), heldRegions(state)); setMembershipShift(membershipShifts(state)); setEraLayer(eraLayer(state)); setReformLayer(state.world?.reforms ?? {}); setEraYear(yearNow(state)); setEraState(state); };

/** Trades that die out take their workers with them: the pit closes, the docks containerise. */
const TRADE_DIES = {
  blacksmith: 'Nobody needs a smith now that the horses are gone. The forge went cold.',
  telegraph: 'The telegraph office closed: everyone telephones now.',
  coachman: 'The motor car has put the coaches out of business.',
  whaling: 'Kerosene killed the whaling trade. The ship was sold for scrap.',
  coalMining: 'The pit closed. The whole valley was laid off in a single morning.',
  millWork: 'The mill shut for good: the work had gone abroad.',
  domesticService: 'The household let its staff go. Nobody keeps servants any more.',
  typingPool: 'The typing pool was closed: everyone types their own letters on computers now.',
  switchboard: 'The exchange went automatic. The operators were let go.',
  docks: 'The containers came: one crane does the work of a hundred dockers. You were laid off.',
  milkRound: 'The dairy ended the round: everyone buys milk at the supermarket now.',
  steamRailway: 'Steam was withdrawn. The diesels need fewer hands, and yours weren\'t among them.',
  travellingSales: 'The firm stopped selling door to door.',
  lamplighter: 'The street lamps went electric. Lamplighting is over.',
};
/**
 * What took over from a trade that ended: [profession, how you cross over, what it is]. 'rank'
 * keeps your grade (a merger, a new kind of the same work); 'retrain' starts you near the bottom.
 */
const TRADE_SUCCESSOR = {
  gendarmerie: [['police', 'rank', 'The gendarmerie merged into the national police', { gendarme: 'officer', corporal: 'senior', sergeant: 'sergeant', adjutant: 'sergeant', lieutenant: 'lieutenant', captain: 'captain', major: 'captain', ltColonel: 'deputyChief', colonel: 'deputyChief' }]],
  steamRailway: [['railroad', 'rank', 'The diesels are coming, and crews who convert are kept on', { cleaner: 'brakeman', passed: 'brakeman', fireman: 'trainee', passedFireman: 'trainee', driver: 'engineer', topLink: 'expressEngineer', inspector: 'roadForeman', shedMaster: 'trainmaster', superintendent: 'superintendent' }]],
  telegraph: [['dispatch', 'retrain', 'Radio and teleprinter work']],
  switchboard: [['corporate', 'retrain', 'Office work'], ['dispatch', 'retrain', 'The emergency switchboard']],
  typingPool: [['corporate', 'retrain', 'Administration, on a computer'], ['legalSupport', 'retrain', 'A legal secretary']],
  docks: [['craneOperator', 'retrain', 'The container cranes'], ['logistics', 'retrain', 'The container terminal']],
  milkRound: [['logistics', 'retrain', 'Delivery work']],
  coachman: [['trucking', 'retrain', 'Motor driving']],
  blacksmith: [['automotive', 'retrain', 'The smithy becomes a garage'], ['welding', 'retrain', 'Welding']],
  lamplighter: [['lineworker', 'retrain', 'Electric street lighting']],
  millWork: [['manufacturing', 'retrain', 'A modern factory']],
  coalMining: [['craneOperator', 'retrain', 'Plant and machinery'], ['manufacturing', 'retrain', 'Factory work']],
  domesticService: [['hospitality', 'retrain', 'Hotel service'], ['caregiving', 'retrain', 'Care work']],
  plantation: [['agriculture', 'rank', 'The estate becomes a farm', { labourer: 'farmhand', kangany: 'hand', conductor: 'operator', creeper: 'headHerdsman', manager: 'manager', superintendent: 'estateManager', visitingAgent: 'operations', director: 'operations' }]],
  whaling: [['fishing', 'retrain', 'The fishing fleet'], ['merchantMarine', 'retrain', 'Merchant ships']],
  travellingSales: [['sales', 'rank', 'Selling from an office', { canvasser: 'sdr', rep: 'sdr', traveller: 'ae', senior: 'ae', area: 'seniorAe', branch: 'salesManager', regional: 'salesManager', national: 'director', sales: 'vpSales' }]],
  tradingCompany: [['logistics', 'retrain', 'Shipping and trade'], ['corporate', 'retrain', 'Head office']],
};
const successorRows = (p) => TRADE_SUCCESSOR[p.id] ?? TRADE_SUCCESSOR[p.template] ?? [];
/** The jobs that replaced yours, open to you this year. */
function successorsOf(state, p) {
  return successorRows(p)
    .map(([id, how, label, levels]) => ({ p: getProfession(id), how, label, levels }))
    .filter((x) => x.p && !x.p.templateOnly && !eraWorkBlock(state, x.p) && !workBlock(state, x.p));
}
function tradeEnds(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job || state.prompts.some((q) => q.type === 'history.tradeEnds')) return;
  const p = getProfession(job.professionId);
  const until = untilHere(state, p);
  if (!until || yearNow(state) < until) return;
  // A merger happens on its date; a dying trade goes a little at a time.
  const merger = successorRows(p)[0]?.[1] === 'rank';
  if (!merger && !sideRng(state, 0x7d).chance(0.35)) return;
  const next = successorsOf(state, p);
  const end = TRADE_DIES[p.id] ?? (merger ? `${p.name} is being wound up.` : 'Your line of work has disappeared.');
  if (!next.length) {
    leaveJob(ctx, 'The trade died out');
    return ctx.log(end, '🏚️', 'bad');
  }
  const pay = Math.round((job.salary ?? 30000) * 0.5 / 100) * 100;
  const why = merger ? `${p.name} is coming to an end. ${next[0].label}.` : end.replace(/ You were laid off\.$| The operators were let go\.$/, '');
  ctx.prompt({
    type: 'history.tradeEnds', icon: '🔁', title: merger ? 'A New Service' : 'The End of Your Trade',
    text: `${why} ${merger ? 'You can move across.' : 'Some of the old hands are being taken on in the work that replaced it.'}`,
    options: [
      ...next.map((x, i) => ({ id: String(i), label: `🔁 ${x.how === 'rank' ? 'Transfer' : 'Retrain'}: ${x.p.name}`, hint: `${x.label}${x.how === 'rank' ? ' · rank and years kept' : ' · starting near the bottom'}` })),
      { id: 'leave', label: '📦 Take the redundancy pay', hint: `About $${pay.toLocaleString()}` },
    ],
    data: { options: next.map((x) => [x.p.id, x.how, x.levels ?? null]), pay, end, was: { professionId: job.professionId, levelId: job.levelId, yearsAtEmployer: job.yearsAtEmployer ?? 0 } },
  });
}
/** Crossing into the work that replaced yours: a merger keeps your grade, retraining starts you low. */
function crossOver(ctx, professionId, how, levels = null, was = null) {
  const { state, rng } = ctx;
  // The job you had when the news came (it may have gone since).
  const old = was ?? state.career.job;
  const p = getProfession(professionId);
  const grade = old ? (getProfession(old.professionId)?.levels.find((l) => l.id === old.levelId)?.grade ?? 1) : 1;
  const ladder = p.levels.filter((l) => !l.appointed && l.track !== 'mgmt');
  // A merger maps rank to rank; otherwise your place on the old ladder to the same place on the new.
  const mapped = how === 'rank' && levels?.[old?.levelId] ? p.levels.find((l) => l.id === levels[old.levelId]) : null;
  const oldLadder = old ? getProfession(old.professionId).levels.filter((l) => !l.appointed) : ladder;
  const lo = Math.min(...oldLadder.map((l) => l.grade)), hi = Math.max(...oldLadder.map((l) => l.grade));
  const nlo = Math.min(...ladder.map((l) => l.grade)), nhi = Math.max(...ladder.map((l) => l.grade));
  const target = nlo + (hi > lo ? (grade - lo) / (hi - lo) : 0) * (nhi - nlo);
  const level = mapped ?? (how === 'rank' ? [...ladder].reverse().find((l) => l.grade <= target) ?? ladder[0] : ladder[Math.min(1, ladder.length - 1)]);
  const years = old?.yearsAtEmployer ?? 0;
  if (state.career.job) leaveJob(ctx, `Moved across to ${p.name}`);
  const job = hire(ctx, { professionId, levelId: level.id, employer: createEmployer(rng, state, p, state.character.regionId) });
  if (!job) return ctx.log(`You couldn't get a place in ${p.name}.`, '📭', 'warn');
  if (how === 'rank') job.yearsAtEmployer = years;
  return ctx.log(how === 'rank' ? `You moved across to ${p.name} as ${job.title}, your years of service counted.` : `You retrained and started over in ${p.name} as ${job.title}.`, '🔁', 'milestone');
}

/**
 * The Correlates of War record: every other war our countries fought before 1991 begins and ends
 * on its dates (the great wars above are history's own). Civil wars are fought at home.
 */
const WAR_WORDS = /war|rebellion|revolt|revolution|insurrection|uprising|conflict|crisis|intervention|invasion|conquest|occupation|campaign|expedition|insurgency|emergency|defeat|problem|massacre|resistance|struggle|liberation|independence|unification|secession|mutiny|siege|pacification|annexation|coup|overthrow/i;
/**
 * A Correlates of War name as a title: "First Argentina War" is the First Argentine Civil War;
 * "Second Carlist" the Second Carlist War; a small rising ("Karbala") a revolt.
 */
/** The country a civil war is fought in: the one it is named after, else the side that lost the most. */
function civilHost(w) {
  if (w.host) return w.host;
  const sides = (w.a ?? []).filter((cc) => COUNTRIES[cc]);
  const named = sides.find((cc) => [COUNTRIES[cc].baseName ?? COUNTRIES[cc].name, COUNTRIES[cc].name, COUNTRIES[cc].demonym].some((n) => n && w.name.includes(n)));
  return named ?? [...sides].sort((x, y) => (w.deaths?.[y] ?? 0) - (w.deaths?.[x] ?? 0))[0] ?? w.a?.[0];
}
function warTitle(w) {
  // A name the corrections give (data/warFixes.js) is the war's own.
  if (w.known) return w.name;
  const n = w.name.replace(/,? Phase \d+$/i, '').replace(/^(\w+)'s (.+)$/, '$2 in $1').trim();
  if (w.kind !== 'civil') return WAR_WORDS.test(n) ? `the ${n}` : `the ${n} War`;
  const own = COUNTRIES[civilHost(w)];
  const m = n.replace(/ War$/, '').match(/^((?:First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth) )?(.+)$/);
  if (own && m && [own.baseName ?? own.name, own.demonym].includes(m[2])) return `the ${m[1] ?? ''}${own.demonym} Civil War`;
  // "Indonesia Darul Islam": the Darul Islam Rebellion in Indonesia.
  const cname0 = own?.baseName ?? own?.name;
  const where = cname0 && n.startsWith(`${cname0} `) ? ` in ${cname0}` : '';
  const core = where ? n.slice(cname0.length + 1) : n;
  if (WAR_WORDS.test(core)) return `the ${core}${where}`;
  const dead = Object.values(w.deaths ?? {}).reduce((a, b) => a + b, 0);
  return `the ${core} ${dead >= 10000 ? 'War' : where ? 'Rebellion' : 'Revolt'}${where}`;
}
function dataWars(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const outcome = (w) => (cc) => (w.kind === 'civil' ? 'ended' : w.won?.includes(cc) ? 'ended in victory' : (w.won ?? []).length ? 'ended in defeat' : 'ended in a stalemate');
  // Every recorded war ends in the year after its last (the Gulf War, 1990–91, ends in 1992), even
  // one a save carried past its date.
  for (const w of Object.values(state.world?.wars ?? {})) {
    if (!String(w?.id ?? '').startsWith('cow.')) continue;
    const rec = recordedWar(w.id.slice(4));
    if (rec && rec.to < y) endAll(ctx, w.id, outcome(rec));
  }
  // New recorded wars start only up to 1990; later ones the world's own wars (War.js) tell.
  if (y >= 1991) return;
  for (const w of warsStarting(y)) {
    const sides = [...w.a, ...w.b].filter((cc) => COUNTRIES[cc]);
    const dead = Object.values(w.deaths ?? {}).reduce((a, b) => a + b, 0);
    const title = warTitle(w);
    if (dead >= 20000 || sides.includes(hereOf(state))) news(ctx, `War: ${title.replace(/^the /, 'the ').replace(/^./, (c) => c.toUpperCase())}`, '⚔️', 'world', dead >= 100000 ? 8 : 5);
    for (const cc of sides) {
      if (warIn(state, cc)) continue;
      const civil = w.kind === 'civil';
      const foes = civil ? (w.rebels && !/^-?\d+$/.test(w.rebels) ? `the ${w.rebels.replace(/^the /i, '')}` : 'the rebels')
        : (w.a.includes(cc) ? w.b : w.a).filter((c) => COUNTRIES[c]).map((c) => periodCountryName(state, c, COUNTRIES[c].name)).join(', ') || 'the enemy';
      // A civil war is fought at home only in its own country (the first side); a state that sends troops
      // into someone else's (India in Sri Lanka, 1987) fights it abroad. How close it comes scales with the dead.
      const ownCivil = civil && cc === civilHost(w);
      const home = ownCivil ? (dead >= 100000 ? 0.5 : dead >= 10000 ? 0.35 : 0.2) : civil ? 0 : 0.08;
      // Its toll for this country is the record's (the dataset's battle deaths), spread over the years it was fought.
      const toll = Number.isFinite(w.deaths?.[cc]) ? { toll: w.deaths[cc], tollYears: w.to - w.from + 1, since: w.from } : {};
      joinWar(ctx, cc, { id: `cow.${w.id}`, name: title, adversary: foes, operation: title, intensity: warIntensity(w, cc), homes: { [cc]: home }, internal: ownCivil, own: true, scripted: true, ...toll });
    }
  }
}

/** The titles the new state's services used for the colonial ranks it kept. */
const NATIONAL_TITLES = {
  colonialService: { cadet: 'Assistant District Officer', resident: 'Provincial Commissioner', colonialSecretary: 'Permanent Secretary', chiefSecretary: 'Head of the Civil Service', governor: 'Governor-General' },
  colonialTroops: { private: 'Private', lanceNaik: 'Lance Corporal', naik: 'Corporal', havildar: 'Sergeant', havildarMajor: 'Company Sergeant Major', jemadar: 'Lieutenant', subedar: 'Captain', subedarMajor: 'Major' },
  colonialMedical: { dresser: 'Medical Orderly', hospitalAssistant: 'Clinical Assistant', subAssistantSurgeon: 'Assistant Medical Officer', civilSurgeon: 'District Medical Officer', pmo: 'Chief Medical Officer', deputyDms: 'Deputy Director of Health Services', dms: 'Director of Health Services' },
  colonialPolice: { ig: 'Inspector-General of Police', asp: 'Assistant Superintendent of Police' },
};
/** The new state's name for a colonial service it takes over. */
const SUCCESSOR = {
  colonialService: (n) => `the ${n} Administrative Service`, colonialPolice: (n) => `the ${n} Police Service`, colonialTroops: (n) => `the ${n} Army`,
  colonialMedical: (n) => `the ${n} Medical Service`, tradingCompany: () => null, plantation: () => null,
};
/** The national career each colonial service becomes at independence. */
const NATIONAL_CAREER = { colonialService: 'ministry', colonialPolice: 'police' };
/** The ranks the new states kept from the old services (Kenya's District and Provincial Commissioners; the French commissaires). */
const SUCCESSOR_RANKS = {
  ministry: {
    GB: { analyst: 'District Officer', specialist: 'Senior District Officer', senior: 'District Commissioner', expert: 'Senior Assistant Secretary', lead: 'Under Secretary', chief: 'Provincial Commissioner', das: 'Deputy Secretary', director: 'Permanent Secretary', permSec: 'Head of the Civil Service' },
    FR: { analyst: 'Attaché d\'administration', specialist: 'Administrateur civil', senior: 'Sous-préfet', expert: 'Chargé de mission', lead: 'Sous-directeur', chief: 'Préfet', das: 'Directeur général', director: 'Secrétaire général du ministère', permSec: 'Secrétaire général du gouvernement' },
  },
  police: {
    GB: { recruit: 'Recruit Constable', officer: 'Constable', senior: 'Corporal', detective: 'Detective Constable', seniorDetective: 'Detective Corporal', detSergeant: 'Detective Sergeant', detLieutenant: 'Detective Inspector', detCaptain: 'Detective Chief Inspector', sergeant: 'Sergeant', lieutenant: 'Inspector', captain: 'Chief Inspector', deputyChief: 'Superintendent', chief_cmd1: 'Senior Superintendent', chief_cmd2: 'Assistant Commissioner', chief_cmd3: 'Senior Assistant Commissioner', chief_cmd4: 'Deputy Commissioner', chief: 'Commissioner of Police' },
    FR: { recruit: 'Élève gardien de la paix', officer: 'Gardien de la paix', senior: 'Brigadier', detective: 'Inspecteur', seniorDetective: 'Inspecteur principal', detSergeant: 'Inspecteur divisionnaire', detLieutenant: 'Commissaire', detCaptain: 'Commissaire principal', sergeant: 'Brigadier-chef', lieutenant: 'Officier de paix', captain: 'Commandant', deputyChief: 'Commissaire principal', chief_cmd1: 'Commissaire divisionnaire', chief_cmd2: 'Contrôleur général', chief_cmd3: 'Inspecteur général', chief_cmd4: 'Directeur adjoint', chief: 'Directeur général de la Sûreté nationale' },
  },
};
/** Where each colonial rank went (Africanisation: clerks and cadets became District Officers). */
const RANK_FOR = {
  // A colonial force's ranks onto the national ones (a head constable is a sergeant, not a constable).
  colonialPolice: { constable: 'officer', headConstable: 'sergeant', subInspector: 'lieutenant', inspector: 'lieutenant', asp: 'captain', superintendent: 'deputyChief', seniorSuperintendent: 'chief_cmd1', deputyIG: 'chief_cmd4', ig: 'chief' },
  colonialService: { clerk: 'analyst', seniorClerk: 'analyst', cadet: 'analyst', districtOfficer: 'specialist', seniorDistrictOfficer: 'senior', districtCommissioner: 'senior', resident: 'chief', colonialSecretary: 'director', chiefSecretary: 'permSec' } };
/** Move a kept-on colonial officer into the new state's own service at the nearest grade. */
function intoNationalService(ctx, job, cc, name, ruler = 'GB') {
  const { state } = ctx;
  const target = NATIONAL_CAREER[job.professionId];
  const prof = target && (PROFESSIONS[`${cc.toLowerCase()}_${target}`] ?? PROFESSIONS[target]);
  if (!prof) return null;
  const size = 'enterprise';
  const ladder = ladderFor(prof, size).filter((l) => !l.appointed && !l.founder);
  if (!ladder.length) return null;
  // The same place on the new ladder as on the old (a sub-inspector stays a middle rank), no higher than the next-to-top.
  const old = ladderFor(PROFESSIONS[job.professionId], job.employer?.size ?? size).filter((l) => !l.appointed && !l.founder);
  const at = Math.max(0, old.findIndex((l) => l.id === job.levelId));
  const frac = old.length > 1 ? at / (old.length - 1) : 0;
  const pinned = RANK_FOR[job.professionId]?.[job.levelId];
  const level = (pinned && ladder.find((l) => l.id === pinned)) ?? ladder[Math.min(ladder.length - 2, Math.max(0, Math.round(frac * (ladder.length - 1))))] ?? ladder[0];
  const keep = { yearsAtEmployer: job.yearsAtEmployer, startAge: job.startAge, performance: job.performance, step: job.step, merit: job.merit, probationLeft: 0, rungs: job.rungs, peakGrade: job.peakGrade };
  const from = job.employer?.name ?? PROFESSIONS[job.professionId]?.name;
  const employer = createEmployer(ctx.rng, state, prof, state.character.regionId);
  // The police keep the force's own name where the country has one (the Kenya Police, the Nigeria Police Force).
  const ownForce = target === 'police' && !/Police Department$/.test(employer.name);
  // A country with its own civil service in the data goes by its name (the Fonction publique sénégalaise).
  if (!ownForce) employer.name = prof.id !== target ? `the ${prof.name.replace(/^the /i, '')}` : name;
  name = employer.name;
  employer.size = size;
  // Not a resignation: the post itself moved.
  state.career.job = null;
  state.career.history.push({ ...job, employerName: from, endAge: state.character.age, reason: 'Transferred to the national service at independence', transferred: true });
  const moved = hire(ctx, { professionId: prof.id, levelId: level.id, employer, step: keep.step ?? 1, merit: keep.merit ?? 0 });
  if (!moved) return null;
  const nj = state.career.job;
  Object.assign(nj, { yearsAtEmployer: keep.yearsAtEmployer ?? 0, startAge: keep.startAge ?? state.character.age, performance: keep.performance ?? 55, probationLeft: 0, peakGrade: Math.max(keep.peakGrade ?? 0, nj.grade ?? 0), nationalized: { cc, since: state.character.age, from } });
  // The new state's own ranks, where it has no national service of its own in the data.
  if (!PROFESSIONS[`${cc.toLowerCase()}_${target}`]) {
    nj.titleMap = { ...(SUCCESSOR_RANKS[target]?.[ruler === 'FR' || ruler === 'BE' ? 'FR' : 'GB'] ?? {}) };
    if (nj.titleMap[nj.levelId]) nj.titleRaw = nj.title = nj.titleShown = nj.titleMap[nj.levelId];
  }
  const org = orgOf(state, nj.employer);
  if (org && !ownForce) org.name = name;
  // The hiring notice is the transfer's, not a new job's.
  const entries = state.log.at(-1)?.entries;
  if (entries) for (let i = entries.length - 1; i >= 0; i -= 1) if (/^You were hired as/.test(entries[i].text)) { entries.splice(i, 1); break; }
  return nj;
}
/**
 * Localisation (Africanisation, Indianisation, Malayanisation): at independence the expatriate
 * officers leave, and the local officers who were held under the colour bar's ceiling are promoted
 * into their places, often two ranks in as many years.
 */
function localise(ctx, rng) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job || groupHere(state) === 'white') return;
  const p = PROFESSIONS[job.professionId];
  let steps = rng.chance(0.5) ? 2 : 1;
  let rose = null;
  while (steps-- > 0) {
    const next = nextLevels(p, job.employer?.size ?? 'enterprise', state.career.job.levelId).find((l) => !l.appointed);
    if (!next) break;
    try { promote(ctx, next.id); rose = state.career.job.title; } catch { break; }
  }
  if (rose) ctx.log(`Localisation: the expatriate officers are going home, and their posts are being filled by people like you. You were promoted to ${rose}, a rank no one of your colour could have held a year ago.`, '📈', 'milestone');
}
/** At independence: kept on by the new government (most local officers), or let go with compensation. */
function handOver(ctx, cc, st, job, rec, rng) {
  const { state } = ctx;
  const p = PROFESSIONS[job.professionId];
  const country = cname(cc);
  const adj = COUNTRIES[cc]?.demonym ?? country;
  const firm = job.employer?.name ?? 'the firm';
  // Private firms (the trading houses, the estates) mostly carry on under new owners or the old ones.
  if (p.sector === 'private') {
    if (rng.chance(0.75)) { job.nationalized = { cc, since: state.character.age }; return ctx.log(`Independence changed the flag over ${firm}, not the work. You kept your post.`, '🌿'); }
    const comp = Math.round((job.salary ?? 30000) * 0.75 / 100) * 100;
    leaveJob(ctx, 'Nationalized after independence');
    ctx.earn(comp, 'Severance');
    return ctx.log(`The new government nationalized ${firm}. You were let go with $${comp.toLocaleString()} in severance.`, '🏳️', 'warn');
  }
  // The night the flag comes down: you're on duty at the ceremony.
  const back = AUTONOMOUS[cc];
  ctx.log(`At midnight you stood in uniform as the ${rulerAdj(st.ruler)} flag came down and ${back ? `the flags of ${cname(back.of)} and ${back.short ?? country}` : `${country}'s`} went up. ${rec.helped ? 'Someone in the crowd you once helped caught your eye and nodded.' : rec.loyal ? 'You felt the crowd\'s eyes on your old uniform.' : 'The cheering went on until dawn.'}`, '🏳️', 'milestone');
  // Officers who helped the movement are kept; loyalists who served the old order are let go first.
  const odds = rec.helped && !rec.loyal ? 0.95 : rec.loyal && !rec.helped ? 0.45 : 0.8;
  const keep = job.levelId !== 'governor' && rng.chance(odds);
  if (keep) {
    const name = SUCCESSOR[job.professionId]?.(adj) ?? `the ${adj} civil service`;
    // The service becomes the new state's own: its civil service, police or health service, with
    // its own ranks to climb (no more Colonial Secretary or Governor). Rank, seniority and pay go with you.
    const moved = intoNationalService(ctx, job, cc, name, st.ruler);
    if (moved) {
      ctx.stat('happiness', 3);
      ctx.log(`The ${rulerAdj(st.ruler)} service passed to the new government as ${moved.employer?.name ?? name}. You kept your rank, now ${moved.title}, answering to ${back ? `the government of ${back.short ?? country}` : `${country}'s own ministers`}.`, '🏛️', 'milestone');
      localise(ctx, rng);
      return undefined;
    }
    job.nationalized = { cc, since: state.character.age, from: job.employer?.name ?? p.name };
    job.titleMap = { ...(job.titleMap ?? {}), ...(NATIONAL_TITLES[job.professionId] ?? {}) };
    if (job.titleMap[job.levelId]) job.title = job.titleMap[job.levelId];
    job.employer = { ...(job.employer ?? {}), name, site: undefined };
    ctx.stat('happiness', 3);
    ctx.log(`The ${rulerAdj(st.ruler)} service passed to the new government as ${name}. You kept your rank as ${job.title}, now answering to ${country}'s own ministers.`, '🏛️', 'milestone');
    localise(ctx, rng);
    return undefined;
  }
  const comp = Math.round((job.salary ?? 40000) * 1.5 / 100) * 100;
  leaveJob(ctx, job.levelId === 'governor' ? 'The Governor\'s office ended at independence' : 'Not kept on by the new government');
  ctx.earn(comp, 'Compensation for loss of career');
  ctx.log(job.levelId === 'governor' ? `Your office ended with the flag. You were paid $${comp.toLocaleString()} for loss of career.` : `The new government didn't keep you on${rec.loyal ? ': too close to the old regime' : ''}. You were paid $${comp.toLocaleString()} for loss of career.`, '🏛️', 'warn');
}

/** The last territory goes: an empire's colonial services are wound up for the people it posted out. */
function endOfEmpire(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job || !PROFESSIONS[job.professionId]?.colonial || job.nationalized && !job.contractUntil || colonialWorkOpen(state)) return;
  // On contract to a new government: home when it runs out.
  if (job.contractUntil) {
    if (state.character.age < job.contractUntil) return;
    leaveJob(ctx, 'Contract with the new government ended');
    return ctx.log('Your contract with the new government ran out, and a local officer took over your post. You came home.', '🏠');
  }
  if (job.levelId !== 'governor' && ctx.rng.chance(colonialStanding(state) >= 65 ? 0.6 : colonialStanding(state) <= 30 ? 0.1 : 0.3)) {
    job.contractUntil = state.character.age + ctx.rng.int(3, 8);
    job.nationalized = { since: state.character.age, contract: true };
    return ctx.log(`The empire was gone, but the new government asked you to stay on, on contract, while it trained its own people. You stayed, for now.`, '📝', 'milestone');
  }
  const comp = Math.round((job.salary ?? 40000) * 1.5 / 100) * 100;
  leaveJob(ctx, 'The empire\'s last territories became independent');
  ctx.earn(comp, 'Compensation for loss of career');
  ctx.log(`With the last of the colonies gone, the service was wound up. You came home with $${comp.toLocaleString()} in compensation for loss of career.`, '🏛️', 'warn');
}

/** Thrones without a history event of their own rise and fall on their dates: Napoleon III in 1852, the Ottoman sultanate in 1922, Spain's republics. */
function thronesOnTheirDates(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  state.world ??= {};
  for (const [cc, reigns] of Object.entries(PERIOD_THRONE_YEARS)) {
    if (!CROWNS[cc]) continue;
    const r = state.world.restored?.[cc];
    if (!EVENT_THRONES.includes(cc) && r?.period && reigns.some(([, until]) => until === y)) {
      news(ctx, `The monarchy falls in ${COUNTRIES[cc]?.name ?? cc}`, '👑', 'world', 6);
      abolish(ctx, cc, { period: true });
    } else if (!r && reigns.some(([from]) => from === y && from > state.era.start)) {
      (state.world.restored ??= {})[cc] = { year: y, house: CROWNS[cc].houses[0], period: true };
      if (state.world.republics?.[cc]) delete state.world.republics[cc];
      news(ctx, `A monarchy is proclaimed in ${COUNTRIES[cc]?.name ?? cc}`, '👑', 'world', 6);
    }
  }
  for (const [cc, gaps] of Object.entries(REPUBLIC_GAPS)) {
    if (gaps.some(([from]) => from === y) && !state.world.republics?.[cc]) { news(ctx, `${COUNTRIES[cc]?.name ?? cc} becomes a republic`, '🏛️', 'world', 6); abolish(ctx, cc, { period: true }); }
    if (gaps.some(([, until]) => until === y) && state.world.republics?.[cc]) {
      delete state.world.republics[cc];
      delete state.world.crowns?.[cc];
      news(ctx, `The monarchy is restored in ${COUNTRIES[cc]?.name ?? cc}`, '👑', 'world', 6);
    }
  }
}

/** When the country you live in changes its name or its form of government, you hear of it. */
function governmentChange(ctx) {
  const { state } = ctx;
  const cc = state.character.countryId ?? 'US';
  const r = regimeHere(state);
  const name = periodCountryName(state, cc, COUNTRIES[cc]?.name ?? cc);
  const sig = `${cc}|${r.kind}|${r.name ?? ''}|${name}`;
  const prev = state.era.govSig;
  state.era.govSig = sig;
  // What the change means for you (offices, business, work, church), whatever the name says.
  const flags = { kind: r.kind, elections: r.elections ?? 'free', party: Boolean(r.party), business: r.business ?? 'free', women: r.women ?? 'equal', religion: r.religion ?? 'free', press: r.press ?? 'free', exit: r.exit ?? 'free', monarchy: !presidencyInEra(state, cc), cc };
  const before = state.era.govFlags;
  state.era.govFlags = flags;
  if (before && before.cc === cc) regimeConsequences(ctx, before, flags, r);
  if (!prev || prev === sig || prev.split('|')[0] !== cc) return;
  const [, kind, rname, pname] = prev.split('|');
  const what = r.name ?? GOVERNMENT_FORM[r.kind] ?? r.kind;
  if (pname !== name) ctx.log(`🏛️ ${pname[0].toUpperCase()}${pname.slice(1)} is now ${name}.${rname !== (r.name ?? '') || kind !== r.kind ? ` ${what[0].toUpperCase()}${what.slice(1)}.` : ''}`, '🏛️', 'milestone');
  else ctx.log(`🏛️ The government has changed: ${name} is now ${what}.`, '🏛️', 'milestone');
}
/**
 * When the form of government changes where you live, your life follows it: elected offices end when
 * elections do (and campaigns with them); a presidency ends with a restored crown; a one-party state
 * keeps only its own; private business is nationalised; work barred to women, a banned church and
 * a censored press reach you; closed borders, and free elections returning, are news to you.
 */
function regimeConsequences(ctx, a, b, r) {
  const { state } = ctx;
  const p = state.politics;
  const office = p?.office ? OFFICES[p.office.id] : null;
  const noVote = (f) => f.elections === 'none' || f.party;
  // Elections abolished (a junta, a dictatorship, a single party): elected offices and races end.
  if (office && !noVote(a) && noVote(b) && office.selection !== 'appointed' && !p.office.viaParty) {
    ctx.emit('politics:leave', { reason: b.party ? 'The single party took over and abolished the old offices' : 'The new regime dissolved the elected bodies' });
  }
  if (p?.campaign && noVote(b) && !noVote(a)) { p.campaign = null; ctx.log('Your campaign ended: there will be no election.', '🗳️', 'warn'); }
  // A crown restored: the presidency is gone.
  const now = p?.office ? OFFICES[p.office.id] : null;
  if (now?.headOfState && now.selection !== 'appointed' && !a.monarchy && b.monarchy) {
    ctx.emit('politics:leave', { reason: 'The monarchy was restored and the presidency abolished' });
  }
  // Free elections return.
  if (noVote(a) && !noVote(b)) ctx.log('Elections are back: parties can organise and you can stand for office again (Politics tab).', '🗳️', 'good');
  // Private enterprise nationalised.
  if (a.business !== 'state' && b.business === 'state' && state.business?.current) {
    const biz = state.business.current;
    // The state takes the business, its assets and its debts: nothing comes back, nothing is owed.
    biz.debts = {};
    if (biz.ops?.loan) biz.ops.loan.balance = 0;
    biz.cash = 0;
    biz.assets = 0;
    const cash = state.finances.cash;
    closeBusiness(ctx, 'Nationalised by the state', { liquidation: 0 });
    state.finances.cash = cash;
    ctx.log(`The state nationalised ${biz.name}, its stock, its premises and its debts. There was no compensation.`, '🚩', 'bad');
  }
  // Work barred to women, a banned church, a censored press.
  const job = state.career?.job;
  if (job && a.women !== 'barred' && b.women === 'barred' && state.character.gender === 'female') {
    const why = workBlock(state, getProfession(job.professionId));
    if (why) { leaveJob(ctx, 'Women were barred from your work'); ctx.log('The new government barred women from your work. You were sent home.', '🚫', 'bad'); }
  }
  if (job && a.religion !== 'banned' && b.religion === 'banned' && CLERGY.includes(job.professionId)) {
    leaveJob(ctx, 'The state closed the churches');
    ctx.log('The new government closed the churches and the seminaries. Your ministry went underground, or ended.', '⛪', 'bad');
  } else if (job && a.religion === 'free' && b.religion === 'restricted' && CLERGY.includes(job.professionId)) ctx.log('The state now licenses clergy and reads your sermons.', '⛪', 'warn');
  if (job?.professionId === 'journalism' && a.press === 'free' && b.press === 'state') ctx.log('The censors moved into the newsroom. Every story now goes to the ministry first.', '📰', 'warn');
  if (a.exit !== 'closed' && b.exit === 'closed') ctx.log('The borders are closed: citizens need permission to leave, and it isn\'t given.', '🚧', 'warn');
  if (a.exit === 'closed' && b.exit !== 'closed') ctx.log('The borders are open again: you can travel and emigrate.', '🛂', 'good');
}
const CLERGY = ['clergy', 'catholicClergy', 'anglicanClergy', 'jesuits', 'moc'];
const GOVERNMENT_FORM = { democracy: 'a democracy', monarchy: 'a monarchy', absoluteMonarchy: 'an absolute monarchy', oneParty: 'a one-party state', junta: 'ruled by a junta', militarist: 'ruled by its generals', theocracy: 'a theocracy', colony: 'a colony', authoritarian: 'an authoritarian state', totalitarian: 'a totalitarian dictatorship', dictatorship: 'a dictatorship', hybrid: 'half free', fragile: 'a fragile state', transitional: 'in transition', apartheid: 'an apartheid state' };

/**
 * Colonial tours. Joining a colonial service from the ruling country posts you out to one of its
 * territories for a tour of three to five years (you live there; home stays home). At the end of
 * a tour, or when the job or the colony ends, you choose: another tour, home, or settle there.
 */
function postOut(ctx, colony = null) {
  const { state, rng } = ctx;
  const home = state.character.countryId ?? 'US';
  const options = empireColonies(state, home);
  if (!options.length) return null;
  // Somewhere you can actually live (a town on the map), if the empire has one.
  const livable = options.filter((id) => regionsIn(id).length);
  const cc = colony && options.includes(colony) ? colony : rng.pick(livable.length ? livable : options);
  const st = colonyStage(state, cc);
  const years = rng.int(3, 5);
  const p = postAbroad(ctx, { place: st?.name ?? cname(cc), kind: 'colonial', years, country: COUNTRIES[cc].name });
  if (!p) return null;
  p.colony = cc;
  p.countryId ??= cc;
  ctx.log(`You sailed for ${st?.name ?? cname(cc)}: a ${years}-year tour with ${state.career.job?.employer?.name ?? 'the service'}.`, '⛵', 'milestone');
  liveAtPosting(ctx, p);
  nameColonialEmployer(state, home, cc);
  return p;
}
/** Your employer under its real name for the empire and the territory. */
function nameColonialEmployer(state, ruler, cc) {
  const job = state.career?.job;
  if (!job?.employer || job.nationalized || !PROFESSIONS[job.professionId]?.colonial) return;
  const name = colonialEmployerName(job.professionId, ruler, cc, yearNow(state));
  if (!name) return;
  job.employer.name = name;
  if (job.employer.orgName) job.employer.orgName = name;
}
function colonialTours(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  // On contract to a new government after independence: home when it runs out.
  if (job?.contractUntil && job.nationalized?.contract && state.character.age >= job.contractUntil) {
    leaveJob(ctx, 'Contract with the new government ended');
    if (postingOf(state)) endPosting(ctx, null);
    return ctx.log('Your contract ran out and a local officer you trained took over your post. You came home.', '🏠');
  }
  const p = postingOf(state);
  const colonial = job && PROFESSIONS[job.professionId]?.colonial && !job.nationalized;
  // At a desk at home: when the stint is done, the choice again.
  if (colonial && !p && job.homeDesk) {
    if (state.character.age < job.homeDesk.until || state.prompts.some((q) => q.type === 'history.tourEnds')) return undefined;
    return ctx.prompt({ type: 'history.tourEnds', icon: '🏛️', title: 'Back to the Colonies?', text: `Your time at the ${COLONIAL_OFFICE[homeCc(state)] ?? 'Colonial Office'} is up.`,
      options: [{ id: 'again', label: '⛵ A new posting overseas' }, { id: 'desk', label: '🏛️ Stay at the desk' }, { id: 'home', label: '🏠 Leave the service', hint: 'With a gratuity' }], data: { colony: null, why: 'deskDone' } });
  }
  // Hired at home into a colonial service: posted out.
  if (colonial && !p && !colonialHere(state)) return postOut(ctx);
  if (p?.kind !== 'colonial' || state.prompts.some((q) => q.type === 'history.tourEnds')) return undefined;
  const independent = p.colony && !colonyStage(state, p.colony);
  const why = !colonial ? 'jobEnded' : independent ? 'independence' : state.character.age >= p.until ? 'tourDone' : null;
  if (!why) return undefined;
  const where = postingLabelOf(p);
  if (why === 'independence' && !p.flagDown) {
    p.flagDown = true;
    ctx.log(`You watched the flag come down at midnight in ${cname(p.colony)}. ${colonialStanding(state) >= 65 ? 'Some of the new ministers shook your hand afterwards.' : colonialStanding(state) <= 30 ? 'Nobody in the crowd looked at you.' : 'You went home to the bungalow and sat up late.'}`, '🏳️', 'milestone');
  }
  const trusted = why === 'independence' && colonial && colonialStanding(state) >= 65;
  const text = { tourDone: `Your tour in ${where} is over.`, jobEnded: `You're no longer in the service, and still in ${where}.`, independence: `${cname(p.colony)} is independent. The new government is replacing the old administration's officers.${trusted ? ' Its ministers have asked you to stay on for a few years, on contract.' : ''}` }[why];
  return ctx.prompt({
    type: 'history.tourEnds', icon: '⛵', title: why === 'tourDone' ? 'End of Your Tour' : 'Going Home?', text,
    options: [
      ...(colonial && empireColonies(state, homeCc(state)).some((cc) => cc !== p.colony) ? [{ id: 'again', label: '⛵ Home leave, then another tour', hint: 'The service posts you wherever it needs you' }] : []),
      ...(colonial && why !== 'independence' ? [{ id: 'extend', label: `🌴 Stay on in ${cname(p.colony)} for another tour` }] : []),
      ...(colonial ? [{ id: 'desk', label: `🏛️ A desk at the ${COLONIAL_OFFICE[homeCc(state)] ?? 'Colonial Office'} at home`, hint: 'Stay in the service, at home' }] : []),
      ...(trusted ? [{ id: 'contract', label: `📝 Stay on, on contract to the new government`, hint: 'A few more years, then home' }] : []),
      { id: 'home', label: `🏠 Go home to ${cname(homeCc(state))}`, hint: colonial ? 'You leave the service, with a gratuity' : '' },
      { id: 'settle', label: `🏡 Settle in ${cname(p.colony)} for good`, hint: colonial ? 'You leave the service' : '' },
    ],
    data: { colony: p.colony, why },
  });
}
const postingLabelOf = (p) => p.place ?? cname(p.colony);
/** The home department that runs each empire's colonies. */
const COLONIAL_OFFICE = { GB: 'Colonial Office in London', FR: 'Ministry of the Colonies in Paris', PT: 'Overseas Ministry in Lisbon', NL: 'Ministry of the Colonies in The Hague', BE: 'Ministry of the Colonies in Brussels', IT: 'Ministry of the Colonies in Rome', ES: 'Overseas Ministry in Madrid', JP: 'Colonial Ministry in Tokyo', US: 'Bureau of Insular Affairs in Washington', DE: 'Colonial Office in Berlin' };

export const HistoryModule = {
  id: 'history',
  order: 0.9,

  setup(engine) {
    // Joining a colonial service at home: you sail at once.
    engine.bus.on('career:hired', ({ ctx }) => {
      if (!ctx.state.era) return;
      const st = colonialHere(ctx.state);
      if (st) nameColonialEmployer(ctx.state, st.ruler, ctx.state.character.countryId ?? 'US');
      colonialTours(ctx);
    });
  },

  init(state) {
    setEraState(null);
    state.era ??= { start: state.character.birthYear ?? PRESENT, events: {}, colonies: {} };
    state.era.events ??= {};
    state.era.colonies ??= {};
    if (!state.era.seeded) {
      seedPast(state);
      // Before the Civil War, a free Black American family lives in the North (free people of colour were few in the South).
      // Unless history has them born enslaved (Bondage.js), or they chose to be born free.
      if (state.era.start < 1865 && inUS(state) && JIM_CROW.includes(stateIdOf(state)) && africanDescent(state) && !bornEnslaved(state)) {
        state.character.regionId = ['philadelphia', 'nyc', 'boston'][state.era.start % 3];
        state.era.freeNorth = true;
      }
      // Thrones that still stood when this life began reign until history takes them.
      for (const cc of Object.keys(PERIOD_THRONES)) {
        if (!periodThrone(cc, state.era.start) || !CROWNS[cc]) continue;
        state.world ??= {};
        (state.world.restored ??= {})[cc] ??= { year: state.era.start, house: CROWNS[cc].houses[0], period: true };
      }
      // Today's monarchies that were republics when this life began (Spain in the 1930s).
      for (const cc of Object.keys(REPUBLIC_GAPS)) if (republicGap(cc, state.era.start)) (state.world.republics ??= {})[cc] = { year: state.era.start, period: true };
    }
    sync(state);
  },

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.era) HistoryModule.init(state);
    // A child kept at home until old enough to work: the question comes now.
    if (state.k12?.workAt && state.character.age >= state.k12.workAt && !state.career?.job) { state.k12.workAt = null; firstWorkPrompt(ctx); }
    if (state.era.freeNorth && state.character.age === 1) ctx.log('Your family are free Black Americans in the North. In the Southern states, nearly four million people are held in slavery.', '⛓️', 'info');
    const y = yearNow(state);
    const presentLife = state.era.start >= PRESENT;
    tradeEnds(ctx);
    const rng = sideRng(state, 0x415);
    const era = state.era;
    for (const [id, ev] of Object.entries(EVENTS)) {
      if (presentLife && !ev.future) continue;
      const rec = era.events[id];
      if (rec) {
        if (rec.ended != null || rec.skipped) continue;
        // Still going when this life began (a 1970 start is born into Vietnam): pick it up.
        // (One that would be over this very year ended before you can remember: nothing to announce.)
        if (rec.resume && rec.lasts != null && y >= rec.year + rec.lasts) { delete rec.resume; rec.ended = endedIn(ev, rec.year, rec.lasts); continue; }
        if (rec.resume) { delete rec.resume; ev.start?.(ctx, rec, rng); }
        if (ev.war && rec.emergent) { const m = namedWars(state)[id]; if (m?.until != null) rec.lasts = Math.max(1, m.until - rec.year); }
        ev.tick?.(ctx, rec, rng);
        // A world war ends in its last year (1918, 1945), its fronts closing after that year's fighting (War.js).
        if (rec.lasts != null && y >= (ev.dated && ev.war ? endedIn(ev, rec.year, rec.lasts) : rec.year + rec.lasts)) { rec.ended = ev.dated && ev.war ? endedIn(ev, rec.year, rec.lasts) : y; ev.end?.(ctx, rec, rng); }
        continue;
      }
      // The economy's crashes, where the economy runs itself: they come when the world model has them.
      // The great wars likewise: when this world's powers go to war, and over when the model says.
      if (ev.war && !ev.dated && emergent(state)) {
        const war = namedWars(state)[id];
        if (!war || y < war.from) continue;
        const lasts = war.until != null ? Math.max(1, war.until - war.from) : 99;
        if (y > war.from + 2 && war.until != null && y > war.until) { era.events[id] = { year: war.from, past: true, quiet: true, emergent: true, lasts, ended: war.until }; continue; }
        const r = (era.events[id] = { year: war.from, emergent: true, lasts });
        ev.start?.(ctx, r, rng);
        continue;
      }
      if (ev.econ && emergent(state)) {
        const at = namedCrashes(state)[id];
        if (at == null || y < at) continue;
        const lasts = ev.lasts ? rng.int(...ev.lasts) : null;
        if (y > at + 2) { era.events[id] = { year: at, past: true, quiet: true, emergent: true, ...(lasts != null ? { lasts, ended: at + lasts } : {}) }; continue; }
        const r = (era.events[id] = { year: y, emergent: true, ...(lasts != null ? { lasts } : {}) });
        ev.start?.(ctx, r, rng);
        continue;
      }
      const [from, to] = windowOf(state, ev);
      // History's dates: what happened, happens, in its year.
      const onDate = ev.dated && !emergent(state);
      if (y < from || (era.skipped ?? []).includes(id)) continue;
      // (Where the world runs itself, its world wars come with its model's, whatever regimes it has.)
      if (ev.needs && !(ev.war && ev.dated && emergent(state)) && !ev.needs(state)) {
        if (y > to + 6) (era.skipped ??= []).push(id); // the moment passed
        continue;
      }
      if (ev.odds != null && !onDate && !(era.rolled ??= {})[id]) {
        era.rolled[id] = true;
        if (!rng.chance(ev.odds)) { (era.skipped ??= []).push(id); continue; }
      }
      // Years skipped past the whole window (an heir picked up decades on, a jump in age): it happened while you weren't looking.
      if (y > to + 2) {
        const lasts = ev.lasts ? Math.round((ev.lasts[0] + ev.lasts[1]) / 2) : null;
        era.events[id] = { year: Math.min(ev.at, to), past: true, quiet: true, ...(lasts != null ? { lasts, ended: endedIn(ev, Math.min(ev.at, to), lasts) } : {}) };
        continue;
      }
      const fire = y >= to || rng.chance(Math.min(1, 1 / Math.max(1, to - y + 1) + (ev.boost?.(state) ?? 0)));
      if (!fire) continue;
      const r = { year: ev.dated ? from : y, ...(ev.lasts ? { lasts: rng.int(...ev.lasts) } : {}) };
      era.events[id] = r;
      ev.start?.(ctx, r, rng);
    }
    renameWorldWars(state);
    setEraYear(yearNow(state));
    if (presentLife) return void setReformLayer(state.world?.reforms ?? {});
    leaveSchoolPrompt(ctx);
    for (const cc of Object.keys(COLONIES)) colonyYear(ctx, cc);
    thronesOnTheirDates(ctx);
    endOfEmpire(ctx);
    dataWars(ctx);
    colonialTours(ctx);
    sync(state);
    governmentChange(ctx);
    movementPrompt(ctx);
    civilRightsPrompt(ctx);
    if (state.character.age === 6 && jimCrowHere(state) && !state.bondage && yearNow(state) >= 1865) ctx.log('You started at a segregated school: hand-me-down books from the white school and a building the county never repairs.', '🏫', 'info');
  },

  resolvers: {
    tradeEnds(ctx, data, optionId) {
      const pick = data.options?.[Number(optionId)];
      if (pick) return crossOver(ctx, pick[0], pick[1], pick[2], data.was);
      if (ctx.state.career.job) leaveJob(ctx, 'The trade died out');
      ctx.earn(data.pay ?? 0, 'Redundancy pay');
      return ctx.log(`${data.end} You took $${(data.pay ?? 0).toLocaleString()} in redundancy pay.`, '🏚️', 'bad');
    },
    tourEnds(ctx, data, optionId) {
      const { state, rng } = ctx;
      const job = state.career?.job;
      const inService = job && PROFESSIONS[job.professionId]?.colonial && !job.nationalized;
      const p = postingOf(state);
      if (optionId === 'extend' && p && inService) {
        p.until = state.character.age + rng.int(3, 5);
        return ctx.log(`You signed on for another tour in ${postingLabelOf(p)}.`, '🌴');
      }
      if (optionId === 'contract' && inService && p) {
        job.contractUntil = state.character.age + rng.int(3, 6);
        job.nationalized = { cc: data.colony, since: state.character.age, contract: true };
        p.until = job.contractUntil;
        p.kind = 'contract';
        return ctx.log(`You stayed on in ${cname(data.colony)}, on contract to its new government, training the officers who'll replace you.`, '📝', 'milestone');
      }
      if (optionId === 'desk' && inService) {
        if (p) endPosting(ctx, `You came home to a desk at the ${COLONIAL_OFFICE[homeCc(state)] ?? 'Colonial Office'}.`);
        job.homeDesk = { until: state.character.age + rng.int(3, 5) };
        return undefined;
      }
      if (optionId === 'again' && inService) {
        if (job.homeDesk) delete job.homeDesk;
        if (!p) return postOut(ctx);
        endPosting(ctx, 'Six months\' home leave, then a new posting.', { moving: true });
        const others = empireColonies(state, state.character.countryId ?? 'US').filter((cc) => cc !== data.colony);
        return postOut(ctx, others.length ? rng.pick(others) : data.colony);
      }
      if (optionId === 'settle') {
        if (inService) leaveJob(ctx, 'Left the service to settle in the colony');
        if (settleAtPosting(ctx)) { endPosting(ctx, null); return ctx.log(`You stayed on in ${cname(data.colony)} for good: a house, a few acres, and the club on Saturdays.`, '🏡', 'milestone'); }
        endPosting(ctx, null);
        return arrive(ctx, data.colony, { visa: 'freeMovement', reason: `You stayed on in ${cname(data.colony)} for good: a house, a few acres, and the club on Saturdays.` });
      }
      // Home.
      if (inService && job.homeDesk) delete job.homeDesk;
      if (inService) {
        const gratuity = Math.round((job.salary ?? 40000) * 0.5 / 100) * 100;
        leaveJob(ctx, 'Came home from the colonies');
        ctx.earn(gratuity, 'Colonial service gratuity');
        ctx.log(`You came home with a gratuity of $${gratuity.toLocaleString()}, a sunburn and a trunk of stories.`, '🏠', 'good');
      }
      endPosting(ctx, `You came home to ${cname(homeCc(state))}.`);
      return undefined;
    },
    leaveSchool(ctx, _data, optionId) {
      const { state } = ctx;
      const k = state.k12;
      if (!k || k.done || state.education.degrees.some((d) => d.type === 'highschool')) return;
      if (optionId === 'leave') {
        k.dropout = true;
        k.leftEarly = true;
        k.activities = [];
        ctx.log(`You left school at ${state.character.age}, as most children did.`, '🏭', 'info');
        return void firstWorkPrompt(ctx);
      }
      if (state.people?.wealth === 'low') { ctx.stat('stress', 4); for (const p of state.people.list.filter((x) => ['mother', 'father'].includes(x.relation))) p.relationship = Math.max(0, p.relationship - 4); }
      ctx.log('You stayed on at school. Not many of your friends did.', '📚', 'good');
    },
    firstWork(ctx, _data, optionId) {
      const { state, rng } = ctx;
      if (optionId === 'home') { state.k12.helpsAtHome = true; return ctx.log('You stayed home to help your mother: the washing, the younger ones and the vegetables.', '🏠', 'info'); }
      const p = getProfession(optionId);
      // An apprentice is bound to a master for years; everyone else starts at the bottom rung.
      const years = INDENTURE_YEARS[p?.id];
      const level = (years && p.levels.find((l) => l.id === 'apprentice')) || p?.levels?.[0];
      if (!level) return;
      const job = hire(ctx, { professionId: p.id, levelId: level.id, employer: createEmployer(rng, state, p, state.character.regionId) });
      if (job && years) {
        (state.schooling ??= {}).indenture = { professionId: p.id, until: state.character.age + years };
        return ctx.log(`At ${state.character.age} you were bound apprentice to ${job.employer?.name ?? 'a master'} for ${years} years: board and lodging, pocket money, and at the end a trade.`, '🔨', 'milestone');
      }
      if (job) ctx.log(`At ${state.character.age} you started as ${/^[aeiou]/i.test(level.title) ? 'an' : 'a'} ${level.title.toLowerCase()} at ${job.employer?.name ?? 'your first place'}. Your wages go to your mother on Friday.`, '🧒', 'milestone');
    },
    civilRights(ctx, data, optionId) {
      const { state, rng } = ctx;
      const cr = (state.era.civilRights ??= { pressure: 0 });
      if (optionId === 'march' || optionId === 'register') {
        cr.marched = true;
        cr.pressure += optionId === 'march' ? 2 : 1;
        if (rng.chance(optionId === 'march' ? 0.35 : 0.2)) {
          ctx.stat('stress', 10);
          if (rng.chance(0.4)) ctx.emit('health:injury', { conditionId: 'backInjury', severity: rng.int(15, 35) });
          ctx.log(optionId === 'march' ? 'The police met the march with dogs, clubs and fire hoses. You spent two nights in jail.' : 'Night riders shot at the house where you were staying. You kept knocking on doors.', '🚨', 'bad');
        } else ctx.log(optionId === 'march' ? 'You marched, arms linked, singing. The world was watching on television.' : 'You walked the back roads registering voters. Forty new names this summer.', '✊🏿', 'good');
        ctx.stat('happiness', 3);
      } else if (optionId === 'support') { cr.pressure += 1; ctx.log('You fed marchers, drove carpools during the boycott and put money in the plate.', '🤝', 'good'); }
      else ctx.log('You kept your head down and your family safe.', '🏠');
    },
    movement(ctx, data, optionId) {
      const { state, rng } = ctx;
      const rec = (state.era.colonies[data.cc] ??= { done: [], pressure: 0 });
      switch (optionId) {
        case 'lead':
          rec.joined = true;
          rec.leader = true;
          rec.pressure = (rec.pressure ?? 0) + 4;
          ctx.stat('stress', 8);
          if (rng.chance(0.4)) {
            ctx.log('You were arrested for sedition. Your speech from the dock was printed in every paper in the country.', '⛓️', 'bad');
            commitOffense(ctx, { offenseId: 'antiState', caught: true, evidence: 0.85, context: 'leading the independence movement' });
          } else ctx.log('You lead the movement now: the speeches, the strikes, the talks with the Governor. The crowds chant your name.', '📣', 'milestone');
          break;
        case 'join':
          rec.joined = true;
          rec.pressure = (rec.pressure ?? 0) + 2;
          ctx.stat('happiness', 3);
          if (rng.chance(0.3)) {
            ctx.stat('stress', 10);
            ctx.stat('happiness', -6);
            ctx.log('You were arrested at a march and held for three months without trial. It made you more determined, not less.', '⛓️', 'bad');
          } else ctx.log('You joined the movement: leaflets, meetings, a strike that shut the port for a week.', '✊', 'good');
          break;
        case 'quiet':
          rec.pressure = (rec.pressure ?? 0) + 1;
          if (state.finances) state.finances.cash = Math.max(0, state.finances.cash - 200);
          ctx.log('You gave money and once hid a wanted organiser in your back room for a week.', '🤫');
          break;
        case 'loyal':
          rec.loyal = true;
          if (state.career?.job) state.career.job.performance = Math.round(clamp((state.career.job.performance ?? 50) + 6, 0, 100));
          ctx.log('You kept serving the administration. The pay is good; the looks from neighbours aren\'t.', '🏛️');
          break;
        default: ctx.log('You kept your head down and hoped it would all work out.', '🙈');
      }
    },
  },
};
