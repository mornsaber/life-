/**
 * Postings abroad: a deployment, an overseas tour, a UN or Interpol
 * secondment, a training exercise or a diplomatic mission puts you in a real
 * country, and you live there for the duration — the top bar says where you
 * are, you pick up the language, your volunteer service at home is on hold
 * and you come home when it ends. Home (your region, residency, taxes) stays
 * where it was: this is where you are, not where you're from.
 *
 * Every country a posting can send you to is a playable country, so the posting
 * moves you there for its duration: you live in one of its cities (the one
 * named, the base's town, or the capital), the top bar shows it, and its war
 * and its language are yours while you're there. Territories count as their
 * country (Guam, Greenland, Gibraltar, the Falklands).
 *
 * The one standard posting (every service uses postAbroad: the forces, diplomats, colonial and
 * international civil servants, correspondents, missionaries, peacekeepers, contractors, foreign
 * commissions):
 *   - you are physically in the host country: its city on the top bar and flag, its language, and
 *     money shown in its currency, as its residents see it (postedMoneyCountry);
 *   - your home stays home: citizenship, tax residence, home region, job, pension record and vote
 *     (absentee) stay where they were, and no host residency or naturalisation clock starts;
 *   - a family goes with you on an accompanied tour, not on a combat deployment (`accompanied`);
 *   - when it ends (or the next posting starts) you are home again, region and all.
 * A colonial tour (liveAtPosting) is the one kind that moves your household for real: it keeps a
 * `home` to come back to, its residence is marked `posted` and never counts toward naturalisation,
 * and it is undone when you come home (or made yours if you settle).
 *
 * state.character.posting = { place, country, countryId, regionId, language, atSea, kind, since, until,
 *   accompanied, homeAt: { countryId, regionId }, v: 2 }
 *   kind: 'deployment' | 'tour' | 'secondment' | 'exercise' | 'mission' | 'intl' | 'colonial' | 'contract'
 */
import { COUNTRIES, FOREIGN_CITIES } from './Countries.js';
import { setNameCountry } from '../../core/State.js';
import { eraYear, yearNow } from './Eras.js';
/** Capitals built later: the colonial seat was elsewhere (Lagos, not Abuja). */
const LATER_CITY = { abuja: 1976, yamoussoukro: 1983, lilongwe: 1975, naypyidaw: 2005, islamabad: 1961, tema: 1962, putrajaya: 1999, shahalam: 1978 };
import { speaks, LANGUAGE_FLUENT } from './Immigration.js';
import { FORCES } from './NationalForces.js';
import { HARDSHIP, ordainedPriest } from '../career/IntlOrgCareers.js';
import { INTL_ORG_PROFESSIONS } from '../content/careerPacks.js';

/** Countries a posting can be in, with the language you'd pick up there. */
export const WORLD = {
  Syria: 'Arabic', Iraq: 'Arabic', Qatar: 'Arabic', Bahrain: 'Arabic', Kuwait: 'Arabic', Jordan: 'Arabic', Lebanon: 'Arabic', 'Saudi Arabia': 'Arabic', 'United Arab Emirates': 'Arabic', Egypt: 'Arabic',
  Djibouti: 'French', Mali: 'French', Niger: 'French', Chad: 'French', 'Central African Republic': 'French', 'DR Congo': 'French', Haiti: 'French', France: 'French',
  Somalia: 'Somali', 'South Sudan': 'English', Kenya: 'Swahili', Afghanistan: 'Pashto', Kosovo: 'Albanian', Cyprus: 'Greek', Türkiye: 'Turkish',
  Lithuania: 'Lithuanian', Estonia: 'Estonian', Latvia: 'Latvian', Poland: 'Polish', Romania: 'Romanian', Norway: 'Norwegian', Greenland: 'Danish', Germany: 'German',
  Japan: 'Japanese', 'South Korea': 'Korean', Philippines: 'Tagalog', Brunei: 'Malay', Singapore: 'English', Australia: 'English', 'Solomon Islands': 'English', 'Papua New Guinea': 'Tok Pisin',
  Italy: 'Italian', Spain: 'Spanish', Netherlands: 'Dutch', Argentina: 'Spanish', Colombia: 'Spanish', 'United Kingdom': 'English', Gibraltar: 'English', 'Falkland Islands': 'English', Guam: 'English',
  'United States': 'English', Belgium: 'French',
};
/** Regions and missions that stand for a country. */
const ALIASES = [
  [/Sahel/, 'Mali'], [/Horn of Africa/, 'Djibouti'], [/Baltic/, 'Lithuania'], [/Kurd|Peshmerga/, 'Iraq'], [/West Africa/, 'Niger'], [/Okinawa|Yokosuka|Iwakuni|Zama|Kadena|Yokota/, 'Japan'],
  [/Turkey/, 'Türkiye'], [/Ramstein|Grafenwöhr|Stuttgart|Bavaria/, 'Germany'], [/Humphreys|Osan|Mujuk/, 'South Korea'], [/Lyon/, 'France'], [/The Hague/, 'Netherlands'], [/Golan/, 'Syria'],
  [/Kabul/, 'Afghanistan'], [/Lakenheath|Fylingdales/, 'United Kingdom'], [/Pituffik/, 'Greenland'], [/Rota/, 'Spain'], [/Naples|Aviano|Vicenza/, 'Italy'],
  // Approximation: the Abyei Area (UNISFA) is claimed by both Sudans; it is lived as Sudan's, the sovereign under the 2005 peace agreement until its unheld referendum.
  [/Abyei|UNISFA/, 'Sudan'],
  // Approximation: the Spratlys are disputed by six claimants; only Vietnam's navy posts there here, to the islands it holds
  // (Trường Sa district of Khánh Hòa), so they count as Vietnam's: for a Vietnamese sailor, a posting at home.
  [/Spratly|Trường Sa/, 'Vietnam'],
];
/** Territories, and the country they belong to. */
// Approximation: Guantánamo Bay is leased from Cuba but run as an American base (dollars, US law): it counts as the US's.
const TERRITORIES = { 'Guantánamo Bay': 'US', Guantanamo: 'US', Greenland: 'DK', Guam: 'US', 'Puerto Rico': 'US', Gibraltar: 'GB', 'Falkland Islands': 'GB', 'Diego Garcia': 'GB', Okinawa: 'JP', 'New Caledonia': 'FR', 'French Guiana': 'FR', Mayotte: 'FR', Réunion: 'FR', Curaçao: 'NL', Aruba: 'NL' };
/** Other spellings of playable countries. */
const OTHER_NAMES = { 'Democratic Republic of the Congo': 'CD', Turkey: 'TR', 'Republic of Korea': 'KR', Burma: 'MM', UAE: 'AE', 'Gaza': 'PS', 'West Bank': 'PS' };
/** The playable country a place name belongs to (by name, territory or other spelling). */
export function countryIdOfName(name) {
  if (!name) return null;
  return Object.values(COUNTRIES).find((c) => c.name === name)?.id ?? TERRITORIES[name] ?? OTHER_NAMES[name] ?? null;
}
/** Where in that country you live: a city named in the place, the base's town, or the capital. */
/** Bases and missions, and the town you'd live in. */
const CITY_HINTS = [
  [/Ramstein|Landstuhl/, 'kaiserslautern'], [/Grafenwöhr|Vilseck/, 'grafenwoehr'], [/Pituffik|Greenland/, 'gl_nuuk'], [/Pituffik|Greenland/, 'nuuk'], [/UNIFIL/, 'naqoura'], [/Golan|UNDOF/, 'damascus'],
  // NATO's battlegroups on the eastern flank (the country check picks the right one).
  [/Forward Presence|battlegroup|Rukla/, 'rukla'], [/Forward Presence|battlegroup|Ādaži|Adazi/, 'adazi'], [/Forward Presence|battlegroup|Tapa\b/, 'tapa'],
  [/Forward Presence|battlegroup|Żagań|Zagan/, 'zagan'], [/Forward Presence|battlegroup|Kogălniceanu|Kogalniceanu/, 'kogalniceanu'], [/KFOR|Bondsteel/, 'ferizaj'], [/EUFOR|Butmir/, 'butmir'],
  [/Arifjan/, 'arifjan'], [/Buehring|Ali Al Salem/, 'jahra'], [/Udeid/, 'aludeid'], [/Al Asad/, 'alasad'], [/Erbil|Kurd|Peshmerga/, 'erbil'], [/Bagram/, 'bagram'], [/Incirlik/, 'incirlik'],
  // American bases abroad, and the town outside the gate. Approximation: Iwakuni (Yamaguchi) has no city of its own here, so
  // the nearest, Fukuoka; Camp Bastion and Leatherneck in Helmand are lived as Kandahar's.
  [/Okinawa|Camp Butler|Camp Schwab|Camp Foster|Camp Hansen|Camp Courtney|Camp Kinser|Futenma|Kadena/, 'okinawa'], [/Iwakuni/, 'fukuoka'], [/Yokosuka/, 'yokosuka'], [/Zama|Yokota/, 'tokyo'],
  [/Humphreys|Osan|Pyeongtaek/, 'pyeongtaek'], [/Mujuk|Pohang/, 'pohang'], [/Bastion|Leatherneck|Helmand|Sangin|Marjah|Garmsir|Lashkar Gah|Kandahar/, 'kandahar'],
  [/Fallujah|Ramadi|Anbar/, 'alasad'], [/Shanghai/, 'shanghai'], [/Peking|Peiping|Tientsin|Legation Guard/, 'beijing'], [/Nicaragua|Guardia Nacional/, 'managua'],
  [/Gendarmerie d'Haïti|Haiti/, 'portauprince'], [/Darwin|Rotational Force/, 'darwin'], [/Beirut/, 'beirut'], [/Khe Sanh|Hue\b|Huế/, 'hue'], [/Da Nang/, 'danang'],
  [/Baledogle/, 'baledogle'], [/Lemonnier/, 'djibouti'], [/Agadez|Air Base 201/, 'agadez'], [/Gao\b|MINUSMA/, 'gao'], [/MONUSCO/, 'goma'], [/MINUSCA/, 'bangui'], [/UNMISS/, 'juba'], [/UNFICYP/, 'nicosia'],
];
/** Words in a base's name too common to say which base it is ("Camp", "Naval", "Air"). */
const GENERIC_WORDS = /^(Camp|Fort|Base|Naval|Air|Army|Station|Marine|Corps|the|of|and|Joint|Garrison|Barracks|Kaserne|Caserma)$/i;
const ofDay = (id) => !(LATER_CITY[id] > eraYear());
function cityFor(countryId, place) {
  const cities = Object.entries(FOREIGN_CITIES).filter(([id, c]) => c.country === countryId && ofDay(id));
  if (!cities.length) return null;
  const s = String(place ?? '');
  const hinted = CITY_HINTS.find(([re, id]) => re.test(s) && FOREIGN_CITIES[id]?.country === countryId);
  if (hinted) return hinted[1];
  const named = cities.find(([, c]) => s.includes(c.name.split(',')[0]));
  if (named) return named[0];
  const bases = Object.values(FORCES[countryId]?.bases ?? {}).flat();
  const base = bases.find(([, name]) => String(name).split(/[ ,()]+/).some((w) => w.length > 3 && !GENERIC_WORDS.test(w) && s.includes(w)));
  if (base && FOREIGN_CITIES[base[0]]?.country === countryId) return base[0];
  const capital = COUNTRIES[countryId]?.capital;
  return (cities.find(([, c]) => c.name.split(',')[0] === capital) ?? cities[0])[0];
}

/** At sea: a deployment aboard ship has no country to live in. */
const AT_SEA = /\bSea\b|Strait|Gulf\b|Pacific|Caribbean|Mediterranean|Atlantic|amphibious|maritime task force|aboard|Mozambique Channel/i;

/** Which country (and language) a place is in. */
export function placeCountry(text) {
  const s = String(text ?? '');
  if (AT_SEA.test(s) && !/\bBase\b|\bStation\b|Camp\b/.test(s)) return { country: null, language: null, atSea: true };
  // Guantánamo Bay and Puerto Rico are American ground (TERRITORIES), whatever country the name also mentions.
  if (/Guant[aá]namo|Puerto Rico/.test(s)) return { country: 'United States', countryId: 'US', regionId: null, language: 'English', atSea: false };
  const names = { ...Object.fromEntries(Object.values(COUNTRIES).map((c) => [c.name, c.languages?.[0] ?? 'English'])), ...WORLD };
  let country = Object.keys(names).filter((n) => s.includes(n)).sort((a, b) => b.length - a.length)[0] ?? null;
  if (!country) country = ALIASES.find(([re]) => re.test(s))?.[1] ?? null;
  const countryId = countryIdOfName(country);
  return { country, countryId, regionId: countryId ? cityFor(countryId, s) : null, language: country ? names[country] ?? COUNTRIES[countryId]?.languages?.[0] ?? null : null, atSea: false };
}

export const postingOf = (state) => state.character?.posting ?? null;

/** Kinds of posting no family comes on: a deployment, an exercise, a peacekeeping or a contract tour in the field. */
const UNACCOMPANIED = ['deployment', 'exercise'];
/**
 * Post the player abroad for `years` (a deployment inside the year: 1). `accompanied`: whether a
 * family comes too (the default: not on a deployment or exercise, or to a hardship or war-zone post;
 * otherwise yes).
 */
export function postAbroad(ctx, { place, kind = 'deployment', years = 1, country = null, accompanied = null }) {
  const { state } = ctx;
  const id = country ? countryIdOfName(country) : null;
  const where = country ? { country, countryId: id, regionId: id ? cityFor(id, place) : null, language: WORLD[country] ?? COUNTRIES[id]?.languages?.[0] ?? null, atSea: false } : placeCountry(place);
  // A posting to the country you already live in is just work.
  const home = state.character.countryId ?? 'US';
  if (where.countryId === home || where.country === COUNTRIES[home]?.name) return null;
  const family = accompanied ?? !(UNACCOMPANIED.includes(kind) || HARDSHIP.includes(place));
  state.character.posting = { place, ...where, kind, since: state.character.age, until: state.character.age + years, accompanied: Boolean(family), homeAt: { countryId: home, regionId: state.character.regionId }, v: 2 };
  // Volunteer service at home goes on hold while you're away.
  for (const [id, m] of Object.entries(state.emergency ?? {})) {
    if (id === 'history' || !m || m.onLeave) continue;
    m.onLeave = true;
    m.postingLeave = true;
  }
  return state.character.posting;
}

/**
 * Where you live at an international duty station: 'provided' (a compound at a hardship post,
 * the Swiss Guard's barracks, a nunciature, a Vatican apartment) or 'local' (you rent in the city,
 * with a rental subsidy at first). Null when you aren't on an international posting.
 */
export function postedHousing(state) {
  const p = postingOf(state);
  if (!p || p.kind !== 'intl') return null;
  const job = state.career.job;
  if (HARDSHIP.includes(p.place)) return 'provided';
  if (['swissGuard', 'holySeeDiplomacy'].includes(job?.professionId)) return 'provided';
  if (job?.professionId === 'romanCuria' && ordainedPriest(state)) return 'provided';
  return 'local';
}

/**
 * A posting you live at (a colonial tour): you move there for real, house, town and all, keeping
 * your citizenship and your pension at home. `p.home` remembers where to come back to.
 */
export function liveAtPosting(ctx, p) {
  const { state } = ctx;
  const to = p.countryId;
  const city = FOREIGN_CITIES[p.regionId]?.country === to && ofDay(p.regionId) ? p.regionId : Object.values(FOREIGN_CITIES).find((r) => r.country === to && ofDay(r.id))?.id;
  if (!to || !city) return false;
  const from = state.character.countryId ?? 'US';
  state.character.citizenships ??= [from];
  const m = (state.migration ??= { birthCountry: from, residences: {}, languages: {}, history: [] });
  m.residences ??= {};
  p.home = { countryId: from, regionId: state.character.regionId };
  // An official's right to live there, for the tour: `posted` keeps it off the naturalisation clock (Immigration.js).
  m.residences[to] = { status: 'permanent', visa: 'official', arrived: state.character.age, qualifyingSince: null, posted: true };
  if (to === 'US') delete state.character.countryId; else state.character.countryId = to;
  setNameCountry(to);
  ctx.emit('migration:moved', { from, to });
  p.regionId = city;
  state.character.regionId = city;
  state.character.residencySince = state.character.age;
  ctx.emit('region:changed', { from: p.home.regionId, to: city, voluntary: false });
  const job = state.career?.job;
  if (job?.employer) { job.employer.city = FOREIGN_CITIES[city].name.split(',')[0]; job.employer.stateId = FOREIGN_CITIES[city].state ?? job.employer.stateId; job.employer.homeCountry ??= from; }
  return true;
}

/** Home from a posting you lived at: back to your own country and town. */
function comeHome(ctx, p) {
  const { state } = ctx;
  const { countryId: to, regionId } = p.home;
  const from = state.character.countryId ?? 'US';
  const res = state.migration?.residences?.[from];
  if (res?.posted) delete state.migration.residences[from];
  if (to === 'US') delete state.character.countryId; else state.character.countryId = to;
  setNameCountry(to);
  ctx.emit('migration:moved', { from, to });
  state.character.regionId = regionId;
  state.character.residencySince = state.character.age;
  ctx.emit('region:changed', { from: p.regionId, to: regionId, voluntary: false });
  const job = state.career?.job;
  if (job?.employer && job.employer.homeCountry === to) {
    job.employer.city = (FOREIGN_CITIES[regionId]?.name ?? '').split(',')[0] || job.employer.city;
    job.employer.stateId = FOREIGN_CITIES[regionId]?.state ?? job.employer.stateId;
  }
}

/** Staying on where you were posted: the posting ends but you live there now, on your own account. */
export function settleAtPosting(ctx) {
  const { state } = ctx;
  const p = postingOf(state);
  if (!p?.home) return false;
  const res = state.migration?.residences?.[state.character.countryId ?? 'US'];
  if (res) { delete res.posted; res.visa = 'freeMovement'; res.qualifyingSince = state.character.age; res.permanentSince = state.character.age; }
  delete p.home;
  return true;
}

/** Back home: the posting ends and your volunteer service picks up again. `moving`: straight on to another post. */
export function endPosting(ctx, why, { moving = false } = {}) {
  const { state } = ctx;
  const p = postingOf(state);
  if (!p) return;
  state.character.posting = null;
  if (p.home) comeHome(ctx, p);
  if (!moving && (p.kind === 'intl' || state.housing?.rental?.posted)) ctx.emit('housing:postingEnded', {});
  for (const [id, m] of Object.entries(state.emergency ?? {})) {
    if (id === 'history' || !m?.postingLeave) continue;
    m.onLeave = false;
    delete m.postingLeave;
  }
  if (why) ctx.log(why, '🛬', 'info');
}

/** A label for where you are: "Camp Humphreys, South Korea" or "at sea". */
export const postingLabel = (p) => {
  const town = p.regionId ? FOREIGN_CITIES[p.regionId]?.name.split(',')[0] : null;
  const base = p.atSea ? `${p.place} (at sea)` : p.country && !p.place.includes(p.country) ? `${p.place}, ${p.country}` : p.place;
  return `${p.countryId ? `${COUNTRIES[p.countryId]?.flag ?? ''} ` : ''}${base}${town && !base.includes(town) ? ` · ${town}` : ''}`;
};

/**
 * The money you see while posted: the host country's, as its residents see it (yen on Okinawa,
 * won at Camp Humphreys); null when you're home, at sea, or living there for real (a colonial tour
 * already makes it your country). Okinawa under American rule (1945–72) ran on B-yen scrip and,
 * from 1958, the dollar.
 */
export function postedMoneyCountry(state) {
  const p = postingOf(state);
  if (!p?.countryId || p.atSea || p.home) return null;
  // Approximation: the B-yen military scrip of 1945–58 is shown as dollars.
  const y = yearNow(state);
  if (p.regionId === 'okinawa' && y != null && y >= 1945 && y < 1972) return 'US';
  return p.countryId;
}

/**
 * An in-progress posting from an older save: fill in what the standard posting now records
 * (where home is, whether the family came), so it ends and brings you home the same way.
 */
export function standardisePosting(state) {
  const p = postingOf(state);
  if (!p || p.v === 2) return;
  p.homeAt ??= p.home ? { ...p.home } : { countryId: state.character.countryId ?? 'US', regionId: state.character.regionId };
  if (p.accompanied == null) p.accompanied = !(UNACCOMPANIED.includes(p.kind) || HARDSHIP.includes(p.place));
  if (p.until == null) p.until = (p.since ?? state.character.age) + 1;
  p.v = 2;
}

/** Where you physically are: the country and city of a posting, or home. */
export function whereNow(state) {
  const p = postingOf(state);
  if (p?.countryId) return { countryId: p.countryId, regionId: p.regionId ?? null, posted: true };
  return { countryId: state.character.countryId ?? 'US', regionId: state.character.regionId, posted: false };
}

export const PostingModule = {
  id: 'posting',
  // Before military, careers and secondments, so a new posting can start the year an old one ends.
  order: 1.5,
  init(state) { standardisePosting(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    const p = postingOf(state);
    if (!p) return;
    standardisePosting(state);
    // Living there teaches you the language (a ship teaches you nothing of the kind).
    const lang = p.language;
    state.migration ??= { birthCountry: state.character.countryId ?? 'US', residences: {}, languages: {}, history: [] };
    if (lang && !speaks(state, lang)) {
      const before = state.migration.languages[lang] ?? 0;
      state.migration.languages[lang] = Math.min(LANGUAGE_FLUENT, before + Math.round(6 + state.stats.smarts / 12));
      if (state.migration.languages[lang] >= LANGUAGE_FLUENT) ctx.log(`Your ${lang} is fluent now — a souvenir of ${p.country}.`, '🗣️', 'good');
    }
    // An international organisation moves its staff between stations itself (IntlOrgs.js): no gap at the end of a tour.
    const intlJob = INTL_ORG_PROFESSIONS[state.career.job?.professionId];
    if (p.kind === 'intl' && intlJob) return;
    // A colonial tour ends with a choice (world/History.js colonialTours).
    if (p.kind === 'colonial') return;
    if (state.character.age >= p.until || p.kind === 'intl') endPosting(ctx, p.kind === 'deployment' ? null : `Your time in ${postingLabel(p)} ended. You came home.`);
  },
};
