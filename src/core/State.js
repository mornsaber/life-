/**
 * Global game state: shape, persistence (LocalStorage) and shared selectors.
 *
 * The state tree is plain JSON — no functions, no class instances — so it can
 * be saved after every mutation and restored verbatim. Each domain module owns
 * one top-level slice (career, military, credentials, legal, ...) and may
 * *read* other slices through the selectors exported here, but only mutates
 * its own. Cross-domain effects travel over the engine's event bus.
 */
import { bornIn } from '../modules/world/Habitation.js';
import { migrate } from './Migrations.js';
import { clamp, Random } from './Random.js';
import { DIASPORA, COMMUNITY_NAMES } from '../modules/world/Diaspora.js';
import { COUNTRIES, localizeTerms } from '../modules/world/Countries.js';
import { setCurrentCountry } from './Locale.js';
import { DIFFICULTIES } from './Difficulty.js';
import { validStartYear, periodThrone, republicGap, PERIOD_THRONE_YEARS, EARLIEST, PRESENT, periodText, fitsEra } from '../modules/world/Eras.js';
import { eraFirstNames, dataYear, setDataYear, demographyAt } from '../modules/world/HistoricalData.js';
import { OLD_FIRST_NAMES, US_OLD_SURNAMES } from '../modules/world/data/oldNames.js';
import { decodePicks } from '../modules/world/StartPicks.js';

export const STATE_VERSION = 5;
export const SAVE_KEY = 'lifesim.save.v4';
export const START_YEAR = 2026;

export const STAT_KEYS = ['health', 'happiness', 'smarts', 'looks', 'fitness', 'stress'];

export const STAT_META = {
  health: { label: 'Health', icon: '❤️' },
  happiness: { label: 'Happiness', icon: '😊' },
  smarts: { label: 'Smarts', icon: '🧠' },
  looks: { label: 'Looks', icon: '✨' },
  fitness: { label: 'Fitness', icon: '💪' },
  stress: { label: 'Stress', icon: '😰', inverse: true },
};

const FIRST_NAMES = {
  male: ['James', 'Marcus', 'Diego', 'Ethan', 'Malik', 'Noah', 'Hiro', 'Liam', 'Mateo', 'Owen', 'Caleb', 'Andre', 'Ravi', 'Wyatt'],
  female: ['Ava', 'Maya', 'Sofia', 'Zoe', 'Priya', 'Harper', 'Elena', 'Nia', 'Chloe', 'Grace', 'Aaliyah', 'Mei', 'Riley', 'Camila'],
};
const LAST_NAMES = ['Carter', 'Nguyen', 'Okafor', 'Ramirez', 'Kowalski', 'Bennett', 'Hayes', 'Patel', 'Morales', 'Sullivan', 'Kim', 'Reyes', 'Brooks', 'Lindqvist', 'Washington', 'Adeyemi'];
const HOMETOWNS = ['smalltown', 'midcity', 'sunbelt', 'chicago', 'denver', 'miami', 'atlanta', 'philadelphia', 'phoenix', 'detroit', 'nashville', 'charlotte', 'pittsburgh', 'amarillo'];

/** Whose names people have: set when a life starts or loads (one life plays at a time). */
let namePool = null;
let mix = null;
let nameCountry = 'US';
export function setNameCountry(countryId = 'US') {
  setCurrentCountry(countryId);
  nameCountry = countryId ?? 'US';
  namePool = countryId !== 'US' ? COUNTRIES[countryId]?.names ?? null : null;
  // Immigrant-background names, as common as they are in the country.
  const d = namePool ? DIASPORA[countryId] : null;
  mix = d?.share ? { share: d.share, pools: d.from.flatMap(([src, w]) => Array(w).fill(COMMUNITY_NAMES[src] ?? (src === 'US' ? { male: FIRST_NAMES.male, female: FIRST_NAMES.female, last: LAST_NAMES } : COUNTRIES[src]?.names)).filter(Boolean)) } : null;
  // Before the post-war migrations, the country's old surnames only (no Yılmaz in 1910 Berlin).
  const incomers = new Set((mix?.pools ?? []).flatMap((p) => p.last ?? []));
  const oldLast = namePool?.last?.filter((n) => !incomers.has(n)) ?? [];
  oldSurnames = oldLast.length >= 4 ? oldLast : namePool?.last ?? null;
}
let oldSurnames = null;

export function randomName(rng, gender) {
  // The year people are being named in (HistoricalData): born about twenty years before.
  const y = dataYear();
  const born = y - 20;
  if (namePool) {
    // Today's immigrant communities mostly arrived after the war: before then, the old names.
    const pool = born >= 1950 && mix?.pools.length && rng.chance(mix.share) ? rng.pick(mix.pools) : namePool;
    const old = born < 1950 ? OLD_FIRST_NAMES[nameCountry] : null;
    const share = born < 1920 ? 0.9 : born < 1950 ? 0.6 : 0;
    const first = old && pool === namePool && rng.chance(share) ? rng.pick(old[gender] ?? old.male) : rng.pick(pool[gender] ?? pool.male);
    return { firstName: first, lastName: rng.pick(born < 1950 && pool === namePool && oldSurnames ? oldSurnames : pool.last) };
  }
  // In the past, the first names of the day (the SSA's most popular names of the decade) and the
  // surnames of the older censuses.
  const then = y < 2010 ? eraFirstNames(born, gender) : null;
  const surname = () => (born < 1950 && rng.chance(born < 1920 ? 0.85 : 0.6) ? rng.pick(US_OLD_SURNAMES) : rng.pick(LAST_NAMES));
  if (then && rng.chance(0.85)) return { firstName: rng.pick(then), lastName: surname() };
  if (then) return { firstName: rng.pick(FIRST_NAMES[gender] ?? FIRST_NAMES.male), lastName: surname() };
  return { firstName: rng.pick(FIRST_NAMES[gender] ?? FIRST_NAMES.male), lastName: rng.pick(LAST_NAMES) };
}

/**
 * Where a random life is born: weighted by how much of the game is written for each country.
 * America and Britain most (about a fifth of lives each); then the countries with full careers,
 * ranks and history of their own; then those with a good deal; and the rest of the world shares
 * what is left by population (damped, so small countries still turn up now and then).
 */
export const BIRTH_SHARES = {
  US: 0.22, GB: 0.22,
  DE: 0.045, FR: 0.045, CA: 0.045, AU: 0.045, JP: 0.045, IN: 0.045,
  KR: 0.013, IT: 0.013, MX: 0.013, ZA: 0.013, NG: 0.013, NZ: 0.013, IE: 0.013, RU: 0.013, ES: 0.013, CN: 0.013, BR: 0.013, NL: 0.013,
};
const REST_SHARE = 1 - Object.values(BIRTH_SHARES).reduce((a, b) => a + b, 0);
export function randomCountryId(rng, year = 9999) {
  const y = Math.min(year, PRESENT);
  const ids = Object.keys(COUNTRIES).filter((id) => bornIn(id, year));
  const pop = (id) => Math.pow(Math.max(0.05, demographyAt(id, y)?.pop ?? 1), 0.75);
  const rest = ids.filter((id) => !(id in BIRTH_SHARES));
  const restTotal = rest.reduce((sum, id) => sum + pop(id), 0) || 1;
  const weight = (id) => (id in BIRTH_SHARES ? BIRTH_SHARES[id] : REST_SHARE * pop(id) / restTotal);
  return rng.weighted(ids.map((id) => [id, weight(id)]), ([, w]) => w)[0];
}

/** A royal birth is in a kingdom: the country you chose if it has a crown of its own, else Britain. */
export const ROYAL_HOMES = ['GB', 'JP', 'SE', 'NL', 'ES', 'NO', 'DK', 'BE', 'LU', 'TH', 'MY', 'BN', 'KH', 'BT', 'TO', 'JO', 'SA', 'MA', 'KW', 'QA', 'BH', 'AE', 'OM'];
/** Realms that share the British crown: its royal family lives in Britain. */
export const SHARED_CROWN = ['CA', 'AU', 'NZ', 'PG', 'SB', 'JM', 'BS'];
export const ROYAL_LEVEL_IDS = ['heir', 'child', 'grandchild', 'distant'];

/**
 * Whether a new life is born royal, and where. Picking a place in the family on the start
 * screen makes you royal wherever there's a crown (a realm's is the British one); the Born
 * Royal difficulty always does (in Britain if you chose a republic).
 */
export function royalBirth(rng, options) {
  const year = validStartYear(options.startYear);
  // Born into the Hohenzollerns in 1910 is born royal: that throne still stands.
  if (['head', 'heir', 'cadet', 'random'].includes(options.housePlace) && periodThrone(options.countryId, year)) return { countryId: options.countryId, level: options.housePlace === 'cadet' ? 'grandchild' : 'heir' };
  const level = ROYAL_LEVEL_IDS.includes(options.royalLevel) ? options.royalLevel : null;
  if (options.difficulty !== 'royal' && !level) return null;
  const cc = options.countryId;
  // A royal birth in a kingdom between its reigns (France in 1850, Spain in 1940) is a birth into its house.
  if (level && betweenReigns(cc, year)) return null;
  const thrones = crownsIn(year < PRESENT ? year : null).kingdoms;
  const home = thrones.includes(cc) ? cc : SHARED_CROWN.includes(cc) && thrones.includes('GB') ? 'GB' : cc === 'random' ? rng.pick(thrones) : options.difficulty === 'royal' ? 'GB' : level ? rng.pick(thrones) : null;
  return home ? { countryId: home, level: level ?? 'child' } : null;
}

/** Countries whose peerages still pass titles (Peerage.js), and the ranks. */
/** Countries with a nobility to be born into (Peerage.NOBLE_COUNTRIES). */
export const PEERAGE_HOMES = ['GB', 'ES', 'FR', 'BE', 'NL', 'SE', 'DK', 'IT', 'DE', 'AT', 'PT', 'RU', 'JP', 'HU', 'PL'];
export const NOBLE_RANK_IDS = ['baron', 'viscount', 'earl', 'marquess', 'duke'];

/**
 * Born into the nobility (not royal): a titled family in a country that has one — Britain if you
 * chose a country without one. { countryId, rank|null (random), heir: true|false|null (random) } or null.
 */
export function nobleStart(rng, options) {
  const rank = NOBLE_RANK_IDS.includes(options.nobleRank) ? options.nobleRank : options.nobleRank === 'random' ? null : undefined;
  if (rank === undefined) return null;
  const cc = options.countryId;
  const home = PEERAGE_HOMES.includes(cc) ? cc : cc === 'random' ? rng.pick(PEERAGE_HOMES) : 'GB';
  const heir = options.nobleHeir === 'heir' ? true : options.nobleHeir === 'younger' ? false : null;
  return { countryId: home, rank, heir };
}

/** Former ruling houses (Houses.js): born into one, in its own country (a random one if yours had none). */
export const HOUSE_HOMES = ['DE', 'FR', 'IT', 'AT', 'RU', 'BR', 'RO'];
/** Every former ruling house's country (Houses.FORMER_HOUSES), for a life born into one. */
const ALL_HOUSE_HOMES = [...HOUSE_HOMES, 'PT', 'TR', 'CN', 'IR', 'EG', 'GR', 'ET', 'AF', 'LY', 'IQ', 'KR', 'VN', 'MX', 'NP', 'YE', 'MM', 'ES'];
/** A kingdom between its reigns in a year: its throne existed before and isn't standing now. */
const betweenReigns = (cc, year) => (republicGap(cc, year) || (PERIOD_THRONE_YEARS[cc] && !periodThrone(cc, year) && PERIOD_THRONE_YEARS[cc][0][0] < year));
/**
 * The start screen's crowns in a year: kingdoms whose royal family you can be born into (a throne
 * standing that year: today's monarchies outside their republican gaps and before they existed,
 * the old thrones while they stood), and former ruling houses (a throne that had fallen by then,
 * or is between reigns). A range of years or a random one: today's lists.
 */
export function crownsIn(year) {
  const y = Number.isInteger(year) && year < PRESENT ? year : null;
  if (y == null) return { kingdoms: [...ROYAL_HOMES], houses: ALL_HOUSE_HOMES.filter((cc) => betweenReigns(cc, PRESENT - 1)) };
  // A crown can rule under military government (Thailand's generals, Japan's shoguns): only the
  // years it was abolished count against it.
  const lapsed = (cc) => (CROWN_LAPSES[cc] ?? []).some(([from, until]) => y >= from && y < until);
  const standing = (cc) => (PERIOD_THRONE_YEARS[cc] ? periodThrone(cc, y) : ROYAL_HOMES.includes(cc) && !republicGap(cc, y) && !lapsed(cc) && crownFrom(cc) <= y);
  const kingdoms = [...new Set([...ROYAL_HOMES, ...Object.keys(PERIOD_THRONE_YEARS)])].filter(standing);
  const houses = ALL_HOUSE_HOMES.filter((cc) => betweenReigns(cc, y));
  return { kingdoms, houses };
}
/** When today's kingdoms got their crowns as independent states (Belgium 1831, Norway 1905, the Gulf in 1961–71...). */
const CROWN_FROM = { BE: 1831, NO: 1905, JO: 1946, SA: 1932, MA: 1956, KW: 1961, QA: 1971, BH: 1971, AE: 1971, BN: 1984, MY: 1957, KH: 1953, JM: 1962, BS: 1973, PG: 1975, SB: 1978, NL: 1815, TO: 1845, BT: 1907 };
const crownFrom = (cc) => CROWN_FROM[cc] ?? 0;
/** Years a crown of today was abolished (Cambodia's Khmer Republic, Khmer Rouge and People's Republic, 1970–93). */
const CROWN_LAPSES = { KH: [[1970, 1993]] };

export function houseStart(rng, options) {
  const year = validStartYear(options.startYear);
  const royalAsked = ROYAL_LEVEL_IDS.includes(options.royalLevel) && betweenReigns(options.countryId, year);
  const place = royalAsked ? (options.royalLevel === 'monarch' ? 'head' : 'heir') : ['head', 'heir', 'cadet'].includes(options.housePlace) ? options.housePlace : options.housePlace === 'random' ? rng.pick(['heir', 'heir', 'cadet']) : null;
  if (!place) return null;
  const cc = ALL_HOUSE_HOMES.includes(options.countryId) ? options.countryId : rng.pick(HOUSE_HOMES);
  return { countryId: cc, place };
}

export function createInitialState(rng, options = {}) {
  // A random year — anywhere since 1800, or within an era ({ from, to }) — is drawn first, so a
  // royal or noble birth sees the same year the life starts in.
  if (options.startYear === 'random') options = { ...options, startYear: rng.int(EARLIEST, PRESENT) };
  else if (options.startYear && typeof options.startYear === 'object') options = { ...options, startYear: rng.int(validStartYear(options.startYear.from), validStartYear(options.startYear.to)) };
  // A state of the day (East Germany, Bavaria, Yugoslavia): one of today's countries, and its cities then.
  let chosenRegion = null;
  let chosenCc = null;
  if (/[@|]/.test(options.countryId ?? '')) {
    const [cc, regions] = rng.pick(decodePicks(options.countryId));
    chosenRegion = regions ? rng.pick(regions) : null;
    options = { ...options, countryId: cc };
    chosenCc = cc;
  }
  const birth = royalBirth(rng, options);
  const royal = Boolean(birth);
  if (royal) options = { ...options, countryId: birth.countryId, royalLevel: birth.level };
  const house = royal ? null : houseStart(rng, options);
  if (house) options = { ...options, countryId: house.countryId };
  const noble = royal || house ? null : nobleStart(rng, options);
  if (noble) options = { ...options, countryId: noble.countryId };
  if (options.countryId === 'random') options = { ...options, countryId: randomCountryId(rng, options.startYear ?? 9999) };
  const country = options.countryId && options.countryId !== 'US' ? COUNTRIES[options.countryId] : null;
  setNameCountry(country?.id ?? 'US');
  const gender = options.gender === 'female' || options.gender === 'male' ? options.gender : rng.pick(['male', 'female']);
  // Any year from 1800, or a random one (world/Eras.js).
  const startYear = validStartYear(options.startYear);
  // Names of the day for you and your family (HistoricalData), before anyone is named.
  setDataYear(startYear < PRESENT ? startYear + 20 : 9999);
  const generated = randomName(rng, gender);
  const firstName = (options.firstName || '').trim() || generated.firstName;
  const lastName = (options.lastName || '').trim() || generated.lastName;

  return {
    version: STATE_VERSION,
    lifeId: rng.id('life_'),
    character: {
      firstName,
      lastName,
      gender,
      ...(Number(options.skinTone) >= 1 && Number(options.skinTone) <= 5 ? { skinTone: Number(options.skinTone) } : {}),
      ...(['white', 'black', 'asian', 'indigenous', 'mixed', 'jewish'].includes(options.ancestry) ? { ancestryChoice: options.ancestry } : {}),
      age: 0,
      birthYear: startYear,
      alive: true,
      causeOfDeath: null,
      regionId: (chosenCc === options.countryId ? chosenRegion : null) ?? rng.pick(country?.hometowns ?? HOMETOWNS),
      residencySince: 0,
      ...(country ? { countryId: country.id } : {}),
    },
    stats: {
      health: rng.int(75, 100),
      happiness: rng.int(65, 100),
      smarts: rng.int(25, 95),
      looks: rng.int(25, 95),
      fitness: rng.int(40, 75),
      stress: rng.int(5, 15),
    },
    finances: {
      cash: 0,
      loans: 0,
      lifetimeEarnings: 0,
      taxesPaid: 0,
      bankruptcies: 0,
      ledger: { income: [], expenses: [], deductions: [] },
      lastYear: null,
    },
    education: { degrees: [], enrolled: null },
    credentials: { held: {}, training: [], logbook: { flightHours: 0 } },
    career: { job: null, history: [] },
    publicService: { exams: {}, clearance: null, federal: { stability: 60, shutdown: false } },
    military: { service: null, history: [] },
    emergency: { fire: null, police: null, sar: null, history: [] },
    legal: { record: [], investigations: [], incarceration: null, probationYears: 0, flags: {} },
    retirement: { retired: false, dc: 0, dcFund: 'balanced', pensions: [], plans: {}, ssEarnings: [], socialSecurity: null },
    housing: {
      withParents: true,
      everOwned: false,
      rental: null,
      properties: [],
      listings: [],
      credit: { score: 680, onTime: 0, events: [] },
      market: {},
      rates: { base: 0.065 },
      homelessYears: 0,
      manager: false,
    },
    politics: { office: null, campaign: null, history: [], recognition: 0 },
    honors: [],
    // Achievements unlocked this life ({ id: age }) and the challenge chosen at the start (life/Achievements).
    achievements: {},
    challenge: options.challenge ? { id: options.challenge, status: 'active' } : null,
    // A start scenario (Paris 1840, Berlin 1938) and the family background chosen (life/StartScenarios.js).
    ...(options.startScenario || ['low', 'middle', 'upper'].includes(options.background) ? { start: { scenario: options.startScenario ?? null, background: ['low', 'middle', 'upper'].includes(options.background) ? options.background : null } } : {}),
    difficulty: { id: DIFFICULTIES[options.difficulty] ? options.difficulty : 'normal', assisted: false },
    // Born royal (Crown.js finishes setting it up) — and a noble birth, only if you opted in (Peerage.js).
    royal: royal ? { crownId: options.countryId, level: options.royalLevel } : null,
    yearly: {},
    prompts: [],
    log: [{ age: 0, year: startYear, entries: [{ text: `${firstName} ${lastName} was born. Welcome to the world!`, icon: '👶', kind: 'milestone' }] }],
    flags: { promptSeq: 0, ...(options.sandbox ? { sandbox: true } : {}), ...(options.bornFree ? { bornFree: true } : {}), ...(options.noble ? { nobleOptIn: true } : {}), ...(noble ? { nobleStart: { rank: noble.rank, heir: noble.heir } } : {}), ...(house ? { houseStart: house.place } : {}) },
  };
}

/* ------------------------------------------------------------------ */
/* Persistence                                                         */
/* ------------------------------------------------------------------ */

function defaultStorage() {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    /* storage blocked (private mode, sandboxed iframe) */
  }
  const memory = new Map();
  return {
    getItem: (key) => (memory.has(key) ? memory.get(key) : null),
    setItem: (key, value) => memory.set(key, String(value)),
    removeItem: (key) => memory.delete(key),
  };
}

export const SAVE_INDEX_KEY = 'lifesim.saves';
const SLOT_PREFIX = 'lifesim.slot.';
const LEGACY_KEYS = ['lifesim.save.v4', 'lifesim.save.v3', 'lifesim.save.v2', 'lifesim.save.v1'];
export const EXPORT_FORMAT = 'lifesim-life';

/** A fresh state used as the shape template for migrations. */
const migrationTemplate = () => createInitialState(new Random(1));

/**
 * Persistence with multiple save slots. Each slot holds one life under
 * `lifesim.slot.<id>`; `lifesim.saves` indexes them ({ active, slots }).
 * Saves from any earlier STATE_VERSION are migrated on load (Migrations.js),
 * and pre-slot saves are adopted into a slot the first time the game runs.
 *
 * Passing an explicit `key` keeps the old single-key behavior (tests, tools).
 */
/** Test runs that never reload a save skip serializing the whole life after every action (tests/run.js). */
export const skipSaves = () => typeof process !== 'undefined' && process.env?.LIFE_SKIP_SAVES === '1';

export class Store {
  constructor(storage = defaultStorage(), key = null) {
    this.storage = storage;
    this.fixedKey = key;
    this.state = null;
    this.migratedFrom = null;
  }

  /* ---- raw storage ---- */
  read(key) {
    try {
      const raw = this.storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  write(key, value) {
    try {
      this.storage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false; /* quota exceeded or storage unavailable — game keeps running in memory */
    }
  }

  remove(key) {
    try {
      this.storage.removeItem(key);
    } catch {
      /* ignore */
    }
  }

  /* ---- slot index ---- */
  index() {
    if (this.fixedKey) return { active: 'fixed', slots: {} };
    let idx = this.read(SAVE_INDEX_KEY);
    if (!idx?.slots) {
      idx = { active: 'slot1', slots: {} };
      // Adopt a pre-slot save (any version) into the first slot.
      for (const key of LEGACY_KEYS) {
        const legacy = this.read(key);
        if (legacy?.character) {
          this.write(SLOT_PREFIX + idx.active, legacy);
          idx.slots[idx.active] = slotMeta(legacy);
          this.remove(key);
          break;
        }
      }
      this.write(SAVE_INDEX_KEY, idx);
    }
    return idx;
  }

  get activeSlot() {
    return this.index().active;
  }

  get key() {
    return this.fixedKey ?? SLOT_PREFIX + this.activeSlot;
  }

  listSlots() {
    const idx = this.index();
    return Object.entries(idx.slots).map(([id, meta]) => ({ id, ...meta, active: id === idx.active }));
  }

  /** Switch to a slot (creating it if new). Returns the loaded state or null for an empty slot. */
  useSlot(id) {
    const idx = this.index();
    idx.active = id;
    idx.slots[id] ??= { empty: true, updated: Date.now() };
    this.write(SAVE_INDEX_KEY, idx);
    this.state = null;
    return this.load();
  }

  newSlotId() {
    const ids = Object.keys(this.index().slots);
    let n = ids.length + 1;
    while (ids.includes(`slot${n}`)) n += 1;
    return `slot${n}`;
  }

  deleteSlot(id) {
    const idx = this.index();
    delete idx.slots[id];
    this.remove(SLOT_PREFIX + id);
    if (idx.active === id) {
      idx.active = Object.keys(idx.slots)[0] ?? 'slot1';
      this.state = null;
    }
    this.write(SAVE_INDEX_KEY, idx);
  }

  /* ---- life load/save ---- */
  load() {
    const raw = this.read(this.key);
    if (!raw) return null;
    const result = migrate(raw, STATE_VERSION, migrationTemplate());
    if (!result) return null;
    this.state = result.state;
    this.migratedFrom = result.from < STATE_VERSION ? result.from : null;
    return this.state;
  }

  /** Returns false when the browser refused the write (storage full or unavailable). */
  save() {
    if (!this.state || skipSaves()) return true;
    const ok = this.write(this.key, this.state);
    if (this.fixedKey) return ok;
    const idx = this.index();
    idx.slots[idx.active] = slotMeta(this.state);
    this.write(SAVE_INDEX_KEY, idx);
    return ok;
  }

  clear() {
    this.state = null;
    this.remove(this.key);
    if (this.fixedKey) return;
    const idx = this.index();
    idx.slots[idx.active] = { empty: true, updated: Date.now() };
    this.write(SAVE_INDEX_KEY, idx);
  }

  /* ---- export / import ---- */
  exportLife(state = this.state) {
    return JSON.stringify({ format: EXPORT_FORMAT, version: state.version, exportedAt: new Date().toISOString(), state }, null, 1);
  }

  /** Parse an exported life (or a bare saved state). Returns { state, from } or throws with a readable reason. */
  parseImport(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('That file is not valid JSON.');
    }
    const raw = data?.format === EXPORT_FORMAT ? data.state : data;
    if (raw?.version > STATE_VERSION) throw new Error(`That life was saved by a newer version (v${raw.version}).`);
    const result = migrate(raw, STATE_VERSION, migrationTemplate());
    if (!result) throw new Error('That file is not a LIFE//SIM save.');
    return result;
  }
}

function slotMeta(state) {
  const c = state.character;
  return { name: `${c.firstName} ${c.lastName}`, age: c.age, alive: c.alive, version: state.version, updated: Date.now() };
}

/* ------------------------------------------------------------------ */
/* Mutation helpers shared by all modules                              */
/* ------------------------------------------------------------------ */

export function currentYearBlock(state) {
  return state.log[state.log.length - 1];
}

/** Money written as `$${n}` with a negative n reads "$-5"; show it as "-$5". */
export const fixMoneySigns = (s) => String(s).replace(/\$-(?=\d)/g, '-$');

/** Player-facing text clean-up: money signs, doubled spaces, and an icon repeated at the start of the text. */
export function tidyText(text, icon = '') {
  // Collapse spaces, and the double full stop after a name ending in one ("Corner Hardware Co..").
  let t = fixMoneySigns(text).replace(/ {2,}/g, ' ').replace(/(?<!\.)\.\.(?!\.)/g, '.').trim();
  if (icon && icon !== '•' && t.startsWith(icon)) t = t.slice(icon.length).trimStart();
  // A sentence that opens with a country's old name ("the Russian Empire…") still opens with a capital.
  if (/^the [A-Z]/.test(t)) t = `T${t.slice(1)}`;
  return periodText(t);
}

/** Lines kept out of a period life's story because they give themselves away as modern (for tools/weirdness.mjs). */
export const ERA_DROPPED = [];
export function addLog(state, text, icon = '•', kind = 'info') {
  // The last line of defence for era-correctness: a line that needs technology this year hasn't got
  // (a learner's permit in 1895, a tech bubble in 1897) stays out of the story. Deaths are always told.
  // (Judged after the period wording is applied: "a long video call" in 1930 reads "a long telephone call".)
  const tidy = tidyText(text, icon);
  if (state.era && kind !== 'death' && typeof tidy === 'string' && !fitsEra(state, tidy)) {
    if (ERA_DROPPED.length < 500) ERA_DROPPED.push({ year: state.character?.birthYear + state.character?.age, text: tidy });
    return;
  }
  const entries = currentYearBlock(state).entries;
  if (entries.length < LOG_MAX_PER_YEAR) entries.push({ text: tidy, icon, kind });
}

/** Log growth caps: full detail for recent years; older years keep only their headline moments. */
export const LOG_DETAIL_YEARS = 25;
export const LOG_MAX_PER_YEAR = 60;
const LOG_HEADLINE_KINDS = new Set(['milestone', 'death', 'good', 'bad', 'honor']);
const LOG_HEADLINES_KEPT = 4;

export function compactLog(state) {
  const cutoff = state.log.length - LOG_DETAIL_YEARS;
  for (let i = 0; i < cutoff; i++) {
    const block = state.log[i];
    if (block.compacted) continue;
    const headlines = block.entries.filter((e) => LOG_HEADLINE_KINDS.has(e.kind)).slice(0, LOG_HEADLINES_KEPT);
    block.entries = headlines.length ? headlines : block.entries.slice(0, 1);
    block.compacted = true;
  }
}

export function adjustStat(state, key, delta) {
  if (!(key in state.stats)) throw new Error(`Unknown stat: ${key}`);
  state.stats[key] = clamp(Math.round(state.stats[key] + delta), 0, 100);
  return state.stats[key];
}

/**
 * An honour belongs to the country that awarded it: it's named in that country's terms when
 * it's awarded (a British George Medal stays one after you move to Canada) and keeps its flag.
 * Military honours come from the armed forces you serve in; everything else from where you live.
 */
export function addHonor(state, honor) {
  // (A field left undefined would not survive a save.)
  honor = Object.fromEntries(Object.entries(honor).filter(([, v]) => v !== undefined));
  // Grades of one order: a higher grade replaces a lower one; a lower one is not added beside a higher.
  if (honor.order && honor.grade != null) {
    const same = state.honors.filter((h) => h.order === honor.order && h.grade != null && h.id !== honor.id);
    if (same.some((h) => h.grade > honor.grade)) return false;
    state.honors = state.honors.filter((h) => !same.includes(h) || h.grade >= honor.grade);
  }
  const svc = state.military?.service;
  const country = honor.country ?? (honor.source === 'military' && svc ? svc.nation ?? 'US' : state.character.countryId ?? 'US');
  const name = country === 'US' ? honor.name : localizeTerms(honor.name, COUNTRIES[country]);
  const citation = honor.citation && country !== 'US' ? localizeTerms(honor.citation, COUNTRIES[country]) : honor.citation;
  state.honors.push({ ...honor, name, ...(citation !== undefined ? { citation } : {}), country, ...(name !== honor.name ? { baseName: honor.name } : {}), age: state.character.age, year: currentYear(state) });
}

/** Per-year counters (reset every age-up) used for diminishing returns. */
export function yearlyCount(state, key) {
  return state.yearly[key] ?? 0;
}

export function bumpYearly(state, key) {
  state.yearly[key] = yearlyCount(state, key) + 1;
  return state.yearly[key];
}

/* ------------------------------------------------------------------ */
/* Read-only selectors                                                 */
/* ------------------------------------------------------------------ */

/**
 * In work, in any form: a civilian job, active military service, a seat on the bench, a full-time
 * elected office or ministry, running your own business, or the royal round. Reservists and
 * part-time officeholders count only through their civilian job.
 */
export function isEmployed(state) {
  const svc = state.military?.service;
  return Boolean(
    state.career?.job
    || (svc && svc.component !== 'reserve')
    || state.judiciary?.seat
    || state.politics?.office?.fullTime
    || state.politics?.ministry
    || ['operator', 'executive'].includes(state.business?.current?.role)
    || (state.royal?.working && !state.royal.steppedBack && !state.royal.abdicated),
  );
}

export const fullName = (state) => `${state.character.firstName} ${state.character.lastName}`;

export const currentYear = (state) => state.character.birthYear + state.character.age;

/** Market value minus mortgage and HELOC balances across all properties. */
export function homeEquity(state) {
  return state.housing.properties.reduce((sum, p) => sum + p.value - (p.mortgage?.balance ?? 0) - (p.heloc?.balance ?? 0) - (p.project?.loan?.balance ?? 0), 0);
}

export function netWorth(state) {
  const f = state.finances;
  return Math.round(f.cash + state.retirement.dc + homeEquity(state) + investmentsValue(state) + businessEquity(state) + vehicleEquity(state) + farmlandEquity(state) - f.loans - (state.health?.medicalDebt ?? 0) - (f.tax?.debt ?? 0) - (state.civil?.judgments ?? 0));
}

/** Farmland you own, the herd, machinery and stored grain, net of the farm loan. Mirrors farm/Farm.js farmEquity. */
const HEAD_VALUE = { beef: 1600, dairy: 1900, sheep: 220 };
export function farmlandEquity(state) {
  const f = state.farm;
  if (!f?.acres && !f?.leased) return 0;
  const herd = f.herd?.head ? f.herd.head * (HEAD_VALUE[f.herd.kind] ?? 0) : 0;
  return Math.max(0, Math.round((f.acres ?? 0) * f.valuePerAcre + herd + (f.machinery?.value ?? 0) + (f.stored ?? 0) * 0.97 - (f.loan?.balance ?? 0)));
}

/** Vehicles you own, net of their loans (leases carry no equity). Mirrors vehicles/Vehicles.js. */
export function vehicleEquity(state) {
  return (state.vehicles?.owned ?? []).reduce((s, v) => s + (v.lease ? 0 : v.value - (v.loan?.balance ?? 0)), 0);
}

/** Your share of every business you own (valuation is already net of business debt), plus a holding company's treasury. */
export function businessEquity(state) {
  const bs = [state.business?.current, ...(state.business?.holdings ?? [])].filter(Boolean);
  const stakes = bs.reduce((s, b) => s + Math.max(0, (b.valuation ?? 0) * b.ownerPct), 0) + (state.concerns ?? []).reduce((s, c) => s + Math.max(0, (c.value ?? 0) - (c.debt ?? 0)), 0);
  return Math.round(stakes + Math.max(0, state.business?.conglomerate?.treasury ?? 0) + Math.max(0, state.club?.value ?? 0) + (state.society?.art ?? []).reduce((t, a) => t + (a.value ?? 0), 0) + (state.estate?.villas ?? []).reduce((t, v) => t + (v.value ?? 0), 0) + (state.estate?.collection ?? []).reduce((t, x) => t + (x.value ?? 0), 0));
}

/** Brokerage holdings, speculative positions and IRAs. */
export function investmentsValue(state) {
  const inv = state.investing;
  if (!inv) return Math.max(0, state.fund?.yours ?? 0);
  const holdings = Object.values(inv.holdings).reduce((s, h) => s + h.value, 0);
  const spec = inv.speculative.reduce((s, p) => s + (p.value ?? 0), 0);
  return holdings + spec + inv.ira.roth.value + inv.ira.traditional.value + stocksValue(state) + Math.max(0, state.fund?.yours ?? 0);
}

/** Named stocks, short positions (collateral plus or minus the result) and options. Mirrors investing/StockMarket.js. */
export function stocksValue(state) {
  const st = state.stocks;
  if (!st) return 0;
  const price = (id) => st.companies[id]?.price ?? 0;
  const long = Object.entries(st.positions).reduce((s, [id, p]) => s + p.shares * price(id), 0);
  const short = Object.entries(st.shorts).reduce((s, [id, p]) => s + Math.max(0, (2 * p.entry - price(id)) * p.shares), 0);
  const options = st.options.reduce((s, o) => s + Math.max(0, (o.kind === 'call' ? price(o.companyId) - o.strike : o.strike - price(o.companyId)) * o.shares), 0);
  return Math.round(long + short + options);
}

/** Academic rank of each degree type. Certificates/diplomas sit beside high school. */
export const DEGREE_RANK = {
  highschool: 1,
  certificate: 1,
  vocational: 1,
  associate: 2,
  bachelor: 3,
  master: 4,
  professional: 5,
  doctorate: 5,
};

/**
 * Education requirement check. `req` may be:
 *   { level: 'bachelor' }                         — any degree at or above that rank
 *   { level: 'bachelor', majors: ['nursing'] }    — at/above rank in one of these majors
 *   { program: 'jd' }                             — a specific program (jd, md, mba, paralegal...)
 *   { anyOf: [req, req] }                         — any alternative satisfies
 */
/** Degrees that make you a physician: M.D., D.O. and an international M.D. all meet an M.D. requirement. */
export const MEDICAL_DEGREES = ['md', 'do', 'imd'];
export const medicalDegree = (state) => state.education.degrees.find((d) => MEDICAL_DEGREES.includes(d.programId)) ?? null;

export function meetsEducation(state, req) {
  if (!req) return true;
  if (req.anyOf) return req.anyOf.some((r) => meetsEducation(state, r));
  const degrees = state.education.degrees;
  if (req.program) return degrees.some((d) => d.programId === req.program || (req.program === 'md' && MEDICAL_DEGREES.includes(d.programId)));
  const rank = DEGREE_RANK[req.level] ?? 0;
  return degrees.some((d) => DEGREE_RANK[d.type] >= rank && (!req.majors?.length || req.majors.includes(d.major)));
}

export function highestDegree(state) {
  return state.education.degrees.reduce((best, d) => (!best || DEGREE_RANK[d.type] > DEGREE_RANK[best.type] ? d : best), null);
}

/** Convictions employers, licensing boards and recruiters can see: sealed records are hidden and pardons restore your rights. */
/**
 * Where a conviction is seen: set by legal/RecordAbroad.js (another country sees it only where
 * records are shared, or when you declare it at the border). Without it, everything is seen.
 */
export const RECORD_VIEW = { fn: null };
/** Record a conviction, stamped with the country that handed it down. */
export function addRecord(state, rec) {
  rec.country ??= state.character.countryId ?? 'US';
  state.legal.record.push(rec);
  return rec;
}
/**
 * The convictions that count against you: not sealed or pardoned, and seen in the country
 * asking (where you live, unless `cc` says otherwise) by whoever is asking ('job' — employers,
 * licensing boards, courts and offices; 'border' — visa, residence and citizenship applications).
 */
export const visibleRecord = (state, { cc = state.character.countryId ?? 'US', purpose = 'job' } = {}) => state.legal.record.filter((r) => !r.sealed && !r.pardoned && (RECORD_VIEW.fn ? RECORD_VIEW.fn(state, r, cc, purpose) : true));
/** Convictions that count as a criminal record: tickets (infractions) and civil violations don't. */
export const criminalRecord = (state, opts) => visibleRecord(state, opts).filter((r) => r.severity === 'misdemeanor' || r.severity === 'felony');
/** Tickets and civil violations drop off your record on their own after a few years. */
export const SPENT_AFTER = 3;
export const hasFelony = (state, opts) => visibleRecord(state, opts).some((r) => r.severity === 'felony');
export const isIncarcerated = (state) => Boolean(state.legal.incarceration);

/**
 * Credit-card limit: what you can put on cards for things you choose to buy.
 * Set by credit score and income; a recent bankruptcy leaves only a secured card.
 * Bills, fines and taxes still pile up past it — they aren't purchases.
 */
export function creditLimit(state) {
  if (state.character.age < 18) return 0;
  const score = state.housing?.credit?.score ?? 650;
  const f = state.finances;
  const income = Math.max(state.career?.job?.salary ?? 0, f.lastYear?.gross ?? 0);
  if (f.lastBankruptcy && state.character.age - f.lastBankruptcy.age < 2) return 500;
  const share = score >= 740 ? 0.3 : score >= 670 ? 0.2 : score >= 580 ? 0.1 : 0.03;
  const base = Math.min(60000, Math.max(score >= 580 ? 1000 : 300, income * share));
  // Cards in your wallet (life/CreditCards): a secured card alone is its deposit; each extra card adds 40%.
  const held = f.cards?.held ?? [];
  const regular = held.filter((c) => c.typeId !== 'secured').length;
  if (held.length && !regular) return held.reduce((s, c) => s + (c.deposit ?? 0), 0);
  return Math.round(Math.min(120000, base * (1 + Math.max(0, regular - 1) * 0.4)));
}

/** Remaining room on your cards (0 once you're past the limit). */
export const availableCredit = (state) => Math.max(0, creditLimit(state) + Math.min(0, state.finances.cash));

/** Can you pay for a purchase with cash plus remaining credit? */
export const canAfford = (state, amount) => state.finances.cash - amount >= -creditLimit(state) || familyCovers(state, amount - Math.max(0, state.finances.cash));

/**
 * A child's bills are their parents' bills: until 18, what your own savings don't cover your family
 * pays — application fees, exam fees, the doctor — up to what the household can manage. Null when
 * you have no family to pay (or you're an adult).
 */
const FAMILY_CAP = { low: 400, middle: 3000, upper: 25000 };
/** Still a dependant: a minor, or a young adult (to 21) living at home without earnings of their own. */
export function dependant(state) {
  const age = state.character.age;
  if (age < 18) return true;
  return age <= 21 && Boolean(state.housing?.withParents) && !state.career?.job && !state.business?.current && !state.military?.service && !(state.finances?.lastYear?.gross > 3000);
}
export function familyCovers(state, shortfall) {
  if (!dependant(state) || shortfall <= 0) return shortfall <= 0 && dependant(state);
  const parents = (state.people?.list ?? []).some((p) => p.alive !== false && (['mother', 'father', 'guardian'].includes(p.relation) || p.guardian));
  if (!parents && !state.royal) return false;
  return shortfall <= (state.royal ? Infinity : FAMILY_CAP[state.people?.wealth] ?? FAMILY_CAP.middle);
}

export function isOnActiveDuty(state) {
  return state.military.service?.component === 'active';
}

export function isDeployed(state) {
  return Boolean(state.military.service?.deployedThisYear);
}

/** Total years worked in any of the given professions (past jobs + current). */
export function yearsInProfession(state, professionIds) {
  const ids = Array.isArray(professionIds) ? professionIds : [professionIds];
  const past = state.career.history.filter((h) => ids.includes(h.professionId)).reduce((sum, h) => sum + (h.endAge - h.startAge), 0);
  const job = state.career.job;
  return past + (job && ids.includes(job.professionId) ? job.yearsAtEmployer : 0);
}

/** Everything competing for the character's time this year. */
export function getCommitments(state) {
  const list = [];
  const job = state.career.job;
  if (job) {
    const micro = job.department ? Object.values(job.department.delegation).filter((d) => !d).length * (job.department.headcount >= 8 ? 0.5 : 0) : 0;
    list.push({ id: 'job', label: job.department ? `${job.title} (+team)` : job.title, load: 3 + micro });
  }
  const biz = state.business?.current;
  if (biz) {
    const delegated = biz.staff.headcount >= 8 ? Object.values(biz.staff.delegation).filter(Boolean).length : 0;
    list.push({ id: 'business', label: biz.role === 'operator' ? `Running ${biz.name}` : `Owner of ${biz.name}`, load: biz.role === 'operator' ? 3 - delegated * 0.5 : 0.5 });
  }
  const therapy = (state.health?.conditions ?? []).filter((c) => c.care?.therapy && !c.care.waitlist && !c.remission).length;
  if (therapy) list.push({ id: 'therapy', label: 'Therapy', load: 0.25 * therapy });
  const emeritus = state.career?.emeritus;
  if (emeritus?.teaching || emeritus?.research) list.push({ id: 'emeritus', label: `${emeritus.title}${emeritus.teaching ? ' (teaching)' : ''}`, load: (emeritus.teaching ? 0.5 : 0) + (emeritus.research ? 0.25 : 0) });
  if (state.judiciary?.seat) list.push({ id: 'bench', label: 'On the bench', load: 3 });
  const gig = state.gig?.active;
  if (gig) list.push({ id: 'gig', label: gig.hours === 'full' ? 'Gig work (full time)' : 'Side hustle', load: gig.hours === 'full' ? 3 : 1 });
  const k12 = state.k12;
  if (k12?.job && state.character.age < 18) list.push({ id: 'teenJob', label: 'Part-time job', load: 1 });
  if (k12?.activities.length && state.character.age < 18) list.push({ id: 'activities', label: `${k12.activities.length} activit${k12.activities.length > 1 ? 'ies' : 'y'}`, load: 0.5 * k12.activities.length });
  const school = state.education.enrolled;
  if (school) list.push({ id: 'school', label: `School (${school.pace === 'part' ? 'part-time' : 'full-time'})`, load: school.pace === 'part' ? 1.5 : 3 });
  for (const t of state.credentials.training) list.push({ id: `train.${t.id}`, label: `Training: ${t.name}`, load: 1 });
  const svc = state.military.service;
  // A sealift officer's reserve duty is a few weeks a year, fitted into a seafarer's time ashore.
  if (svc) list.push({ id: 'military', label: svc.component === 'active' ? 'Active duty' : svc.mos === 'navy.1665' ? 'Navy Reserve (sealift)' : 'Military reserves', load: svc.component === 'active' ? 4 : svc.mos === 'navy.1665' ? 0.75 : 1.5 });
  const c = state.campus;
  if (c && school) {
    if (c.greek) list.push({ id: 'greek', label: c.greek.name, load: 0.5 });
    if (c.sport) list.push({ id: 'sport', label: `Varsity ${c.sport.name}`, load: 1 });
    if (c.rotc) list.push({ id: 'rotc', label: 'ROTC', load: 1 });
    if (c.studentGov) list.push({ id: 'studentGov', label: 'Student government', load: 0.5 });
    if (c.clubs.length) list.push({ id: 'clubs', label: `${c.clubs.length} club${c.clubs.length > 1 ? 's' : ''}`, load: 0.25 * c.clubs.length });
  }
  // Elder care (see people/ElderCare ARRANGEMENTS — kept in sync by hand to avoid an import cycle).
  const CARE_LOAD = { self: { help: 1, full: 2.5 }, moveIn: { help: 0.75, full: 2 }, aide: { help: 0.25, full: 0.5 }, assisted: { help: 0.25, full: 0.25 }, nursing: { help: 0.25, full: 0.25 } };
  for (const c of Object.values(state.elderCare?.cases ?? {})) {
    const load = CARE_LOAD[c.arrangement]?.[c.level];
    const parent = state.people?.list.find((p) => p.id === c.personId);
    if (load && parent?.alive) list.push({ id: `care.${c.personId}`, label: `Caring for ${parent.firstName}`, load });
  }
  const cm = state.community;
  if (cm) {
    const faith = cm.faith;
    if (faith && faith.attendance !== 'occasional' && job?.professionId !== 'clergy') list.push({ id: 'faith', label: faith.congregation, load: (faith.attendance === 'devout' ? 0.5 : 0.25) + (faith.role ? 0.25 : 0) });
    if (cm.volunteering.length) list.push({ id: 'volunteer', label: `Volunteering (${cm.volunteering.length})`, load: 0.5 * cm.volunteering.length });
    if (cm.mentoring) list.push({ id: 'mentor', label: 'Mentoring', load: 0.5 });
  }
  for (const [key, member] of Object.entries(state.emergency)) {
    if (key === 'history') continue;
    if (member && !member.onLeave) list.push({ id: key, label: member.serviceName, load: 1.5 });
  }
  return list;
}

export const commitmentLoad = (state) => getCommitments(state).reduce((sum, c) => sum + c.load, 0);

export function prestige(state) {
  return state.honors.reduce((sum, h) => sum + (h.prestige ?? 0), 0);
}
