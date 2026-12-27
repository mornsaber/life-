/**
 * The peerage: five ranks — Baron, Viscount, Earl, Marquess, Duke — held for life or by
 * inheritance.
 *
 *   Life peers     Barons and baronesses created on the honours list or for public service:
 *                  a seat in the Lords for life; the title dies with them.
 *   Hereditary     Old titles that pass to the heir (the eldest son first, as most old patents
 *                  run). Only by birth: a noble start is opt-in and very rare. An heir uses a
 *                  courtesy style; the holder sits in the Lords only if elected by the other
 *                  hereditary peers. A hereditary peer can disclaim the title (to stand for the
 *                  Commons) — for life.
 *   Royal          Royal dukedoms, created for the monarch's children (Crown.js).
 *   Creations      The few hereditary titles still made for commoners: the customary earldom for
 *                  a former prime minister, a viscountcy for a Speaker of the Commons or a
 *                  victorious three-star commander, an earldom (or, once in a generation, a
 *                  dukedom) for the commander who won a war, and a marquessate for a national
 *                  figure of the very first rank. Spain's monarch still creates marquesados for
 *                  eminent Spaniards. A higher creation raises an existing peer's rank.
 *   Great posts    The Crown's customary rewards for its great servants, wherever they served:
 *                  a viceroy of India's viscountcy or earldom; a barony now and then for a great
 *                  colonial governor (Lugard, Lloyd, Hailey) or a British governor-general of a
 *                  dominion (Tweedsmuir); and, after the Life Peerages Act (1958), life baronies for
 *                  Cabinet Secretaries and permanent secretaries, chiefs of the defence staff,
 *                  Metropolitan Police Commissioners (from 1990), TUC general secretaries and
 *                  ambassadors. A colonial governor is knighted in St Michael and St George on
 *                  taking up the post (KCMG), and made GCMG after five years.
 *   By-elections   Hereditary peers win one of the Lords' hereditary seats when one falls vacant:
 *                  a ballot of their own party's hereditary peers (or the crossbenchers').
 *
 * state.character.peerage = { rank, place, kind: 'life'|'hereditary'|'royal', seat, created }
 * state.character.style.peerage = 'Earl of Ashby' (the formal title; the Lords reads it)
 * state.noble = { rank, place, holderId, heir: true|false } — born into a titled family
 */
import { firmInfo } from './FirmHooks.js';
import { eraSum, wageScale } from '../economy/EraEconomy.js';
import { clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { eminence, CHIVALRY, award } from './Honours.js';
import { partyName } from '../politics/Parties.js';
import { yearNow } from './Eras.js';

export const RANKS = {
  baron: { order: 1, male: 'Baron', female: 'Baroness', style: { male: 'Lord', female: 'Lady' }, of: false },
  viscount: { order: 2, male: 'Viscount', female: 'Viscountess', style: { male: 'Viscount', female: 'Viscountess' }, of: false },
  earl: { order: 3, male: 'Earl', female: 'Countess', style: { male: 'Earl', female: 'Countess' }, of: true },
  marquess: { order: 4, male: 'Marquess', female: 'Marchioness', style: { male: 'Marquess', female: 'Marchioness' }, of: true },
  duke: { order: 5, male: 'Duke', female: 'Duchess', style: { male: 'Duke', female: 'Duchess' }, of: true },
};
/** How rare a noble birth is, when you opt in: a few lives in a thousand. */
export const NOBLE_BIRTH_CHANCE = 0.004;
/** Countries with a peerage that still passes titles (and still creates new ones). */
export const PEERAGE_COUNTRIES = ['GB', 'ES'];
/**
 * Where you can be born titled: the British and Spanish peerages; the nobilities the Benelux and
 * Scandinavian monarchies still recognise; and the old families of republics, whose titles live on
 * by courtesy and in the family (France, Italy, Germany, Austria, Portugal).
 *   ranks [male, female] by peerage rank (viscount and marquess fold into the nearest local rank
 *   where a country never had them) · of: the particle · estate: the family seat's name
 */
export const NOBILITY = {
  ES: { ranks: { baron: ['Barón', 'Baronesa'], viscount: ['Vizconde', 'Vizcondesa'], earl: ['Conde', 'Condesa'], marquess: ['Marqués', 'Marquesa'], duke: ['Duque', 'Duquesa'] }, of: 'de', estate: (p, r) => `${{ baron: 'Casa', viscount: 'Casa', earl: 'Palacio', marquess: 'Palacio', duke: 'Castillo' }[r]} de ${p}` },
  FR: { ranks: { baron: ['Baron', 'Baronne'], viscount: ['Vicomte', 'Vicomtesse'], earl: ['Comte', 'Comtesse'], marquess: ['Marquis', 'Marquise'], duke: ['Duc', 'Duchesse'] }, of: 'de', places: ['Beaumont', 'Valrose', 'Montfort', 'Rochebrune', 'Saint-Aubin', 'Chantelle', 'Brissac'], estate: (p) => `Château de ${p}`, recognised: false },
  BE: { ranks: { baron: ['Baron', 'Baronne'], viscount: ['Vicomte', 'Vicomtesse'], earl: ['Comte', 'Comtesse'], marquess: ['Marquis', 'Marquise'], duke: ['Duc', 'Duchesse'] }, of: 'de', places: ['Hemricourt', 'Ligne', 'Beaufort', 'Merode', 'Ursel', 'Lannoy'], estate: (p) => `Château de ${p}` },
  NL: { ranks: { baron: ['Baron', 'Barones'], viscount: ['Burggraaf', 'Burggravin'], earl: ['Graaf', 'Gravin'], marquess: ['Graaf', 'Gravin'], duke: ['Graaf', 'Gravin'] }, of: 'van', places: ['Wassenaer', 'Rechteren', 'Lynden', 'Heeckeren', 'Bentinck', 'Limburg'], estate: (p) => `Kasteel ${p}` },
  SE: { ranks: { baron: ['Friherre', 'Friherrinna'], viscount: ['Friherre', 'Friherrinna'], earl: ['Greve', 'Grevinna'], marquess: ['Greve', 'Grevinna'], duke: ['Greve', 'Grevinna'] }, of: 'af', places: ['Wachtmeister', 'Bonde', 'De la Gardie', 'Piper', 'Wrede', 'Bielke'], estate: (p) => `${p}s slott` },
  DK: { ranks: { baron: ['Baron', 'Baronesse'], viscount: ['Baron', 'Baronesse'], earl: ['Greve', 'Grevinde'], marquess: ['Lensgreve', 'Lensgrevinde'], duke: ['Lensgreve', 'Lensgrevinde'] }, of: 'af', places: ['Ahlefeldt', 'Moltke', 'Holstein', 'Reventlow', 'Danneskiold', 'Schack'], estate: (p) => `${p} Gods` },
  IT: { ranks: { baron: ['Barone', 'Baronessa'], viscount: ['Visconte', 'Viscontessa'], earl: ['Conte', 'Contessa'], marquess: ['Marchese', 'Marchesa'], duke: ['Duca', 'Duchessa'] }, of: 'di', places: ['Valdora', 'Montebello', 'Roccalta', 'San Lorenzo', 'Castelvecchio', 'Sermoneta'], estate: (p) => `Castello di ${p}`, recognised: false },
  DE: { ranks: { baron: ['Freiherr', 'Freifrau'], viscount: ['Freiherr', 'Freifrau'], earl: ['Graf', 'Gräfin'], marquess: ['Graf', 'Gräfin'], duke: ['Fürst', 'Fürstin'] }, of: 'von', places: ['Lindenau', 'Rosenfeld', 'Falkenstein', 'Waldeck', 'Eichberg', 'Stolberg'], estate: (p) => `Schloss ${p}`, recognised: false },
  AT: { ranks: { baron: ['Freiherr', 'Freifrau'], viscount: ['Freiherr', 'Freifrau'], earl: ['Graf', 'Gräfin'], marquess: ['Graf', 'Gräfin'], duke: ['Fürst', 'Fürstin'] }, of: 'von', places: ['Harrach', 'Khevenhüller', 'Starhemberg', 'Trauttmansdorff', 'Kinsky', 'Esterházy'], estate: (p) => `Schloss ${p}`, recognised: false },
  PT: { ranks: { baron: ['Barão', 'Baronesa'], viscount: ['Visconde', 'Viscondessa'], earl: ['Conde', 'Condessa'], marquess: ['Marquês', 'Marquesa'], duke: ['Duque', 'Duquesa'] }, of: 'de', places: ['Valença', 'Vila Real', 'Palmela', 'Lavradio', 'Belmonte', 'Murça'], estate: (p) => `Paço de ${p}`, recognised: false },
  // The Tsar's nobility (to 1917): princes (Knyaz), counts and barons; titles go before the family name.
  RU: { ranks: { baron: ['Baron', 'Baronessa'], viscount: ['Baron', 'Baronessa'], earl: ['Graf', 'Grafinya'], marquess: ['Graf', 'Grafinya'], duke: ['Knyaz', 'Knyaginya'] }, of: '', places: ['Volkonsky', 'Sheremetev', 'Golitsyn', 'Obolensky', 'Stroganov', 'Orlov', 'Trubetskoy'], estate: (p) => `the ${p} estate` },
  // The kazoku (1869–1947): the five ranks of the Meiji peerage, after the Chinese model.
  JP: { ranks: { baron: ['Danshaku', 'Danshaku Fujin'], viscount: ['Shishaku', 'Shishaku Fujin'], earl: ['Hakushaku', 'Hakushaku Fujin'], marquess: ['Kōshaku', 'Kōshaku Fujin'], duke: ['Kōshaku', 'Kōshaku Fujin'] }, of: '', places: ['Konoe', 'Saionji', 'Tokugawa', 'Matsudaira', 'Hosokawa', 'Kuroda', 'Nabeshima'], estate: (p) => `the ${p} residence` },
  // Hungary's magnates (to 1947): báró, gróf, herceg.
  HU: { ranks: { baron: ['Báró', 'Bárónő'], viscount: ['Báró', 'Bárónő'], earl: ['Gróf', 'Grófnő'], marquess: ['Gróf', 'Grófnő'], duke: ['Herceg', 'Hercegnő'] }, of: '', places: ['Andrássy', 'Károlyi', 'Apponyi', 'Széchenyi', 'Batthyány', 'Zichy'], estate: (p) => `the ${p} kastély` },
  // The great Polish families (titles from the partitioning powers and the Holy See), to 1921.
  PL: { ranks: { baron: ['Baron', 'Baronowa'], viscount: ['Baron', 'Baronowa'], earl: ['Hrabia', 'Hrabina'], marquess: ['Margrabia', 'Margrabina'], duke: ['Książę', 'Księżna'] }, of: '', places: ['Potocki', 'Zamoyski', 'Lubomirski', 'Czartoryski', 'Tarnowski', 'Krasiński'], estate: (p) => `the ${p} pałac` },
  // The Empire of Brazil (1822–89): titles granted for life, not inherited (coffee barons).
  BR: { ranks: { baron: ['Barão', 'Baronesa'], viscount: ['Visconde', 'Viscondessa'], earl: ['Conde', 'Condessa'], marquess: ['Marquês', 'Marquesa'], duke: ['Duque', 'Duquesa'] }, of: 'de', places: ['Mauá', 'Itamaraty', 'Rio Branco', 'Paranaguá', 'Cotegipe', 'Ouro Preto'], estate: (p) => `Fazenda ${p}`, lifeOnly: true },
};
/**
 * Titles in law, by country and year: [from, status, creating, what changed]. status:
 *   recognised  a title in law (and often a seat in a house of nobles)
 *   courtesy    no longer recognised; used socially (and in Germany as part of the surname)
 *   banned      using it is an offence (Austria from 1919)
 *   abolished   swept away, often with the land (Russia 1917, Hungary and Japan 1947)
 *   none        no nobility (Brazil before the Empire)
 */
export const NOBILITY_LAW = {
  GB: [[0, 'recognised', true]],
  ES: [[0, 'recognised', true], [1931, 'courtesy', false, 'The Second Republic has abolished titles of nobility.'], [1948, 'recognised', true, 'Franco has restored the titles of nobility.']],
  FR: [[0, 'recognised', true], [1848, 'courtesy', false, 'The Second Republic has abolished titles of nobility.'], [1852, 'recognised', true, 'The Second Empire has restored them: the Emperor makes counts and barons again.'], [1870, 'courtesy', false, 'The Third Republic neither grants nor recognises titles: they are courtesy now.']],
  BE: [[0, 'recognised', true]],
  NL: [[0, 'recognised', true]],
  DK: [[0, 'recognised', true]],
  SE: [[0, 'recognised', true], [1903, 'recognised', false]],
  IT: [[0, 'recognised', true], [1948, 'courtesy', false, 'The Republic\'s constitution does not recognise titles of nobility.']],
  DE: [[0, 'recognised', true], [1919, 'courtesy', false, 'The Weimar constitution has abolished the privileges of nobility: your title is now just part of your surname.']],
  AT: [[0, 'recognised', true], [1919, 'banned', false, 'The Republic has abolished the nobility outright: using a title, even "von", is now an offence.']],
  PT: [[0, 'recognised', true], [1910, 'courtesy', false, 'The Republic has abolished titles of nobility.']],
  RU: [[0, 'recognised', true], [1917, 'abolished', false, 'The Bolsheviks have abolished the nobility and seized its estates.'], [1991, 'courtesy', false, 'With the Soviet Union gone, the old families use their titles again, by courtesy.']],
  JP: [[0, 'recognised', true], [1947, 'abolished', false, 'The new constitution has abolished the kazoku: no more peers.']],
  HU: [[0, 'recognised', true], [1947, 'abolished', false, 'The Republic has abolished titles of nobility, and land reform has taken the estates.']],
  PL: [[0, 'recognised', true], [1921, 'courtesy', false, 'The March Constitution has abolished privileges of birth and title.']],
  BR: [[0, 'none', false], [1822, 'recognised', true, 'The Empire of Brazil grants titles, for life.'], [1889, 'courtesy', false, 'The Republic has abolished the imperial titles.']],
};
/** The law of titles in a country this year: { status, creating, note, since }. */
export function nobilityLaw(cc, year) {
  const rows = NOBILITY_LAW[cc];
  if (!rows) return { status: NOBILITY[cc] ? 'courtesy' : 'none', creating: false, note: null, since: 0 };
  const row = [...rows].reverse().find(([from]) => year >= from) ?? rows[0];
  return { status: row[1], creating: row[2], note: row[3] ?? null, since: row[0] };
}
/** The houses of nobles of their day, where a title brought a seat: [from, until, name]. */
export const NOBLE_HOUSES = {
  GB: [1800, 9999, 'the House of Lords'], DE: [1854, 1918, 'the Prussian House of Lords (Herrenhaus)'], AT: [1861, 1918, 'the Herrenhaus of the Reichsrat'],
  JP: [1890, 1947, 'the House of Peers'], HU: [1885, 1945, 'the House of Magnates'], ES: [1876, 1923, 'the Senate (as a senator by right)'],
  IT: [1848, 1946, 'the Senate of the Kingdom'], PT: [1826, 1910, 'the Chamber of Peers'], FR: [1814, 1848, 'the Chamber of Peers'], RU: [1906, 1917, 'the State Council'],
  SE: [1800, 1866, 'the House of Nobility in the Riksdag of the Estates'],
};
export const nobleHouse = (cc, year) => { const h = NOBLE_HOUSES[cc]; return h && year >= h[0] && year < h[1] ? h[2] : null; };
export const NOBLE_COUNTRIES = ['GB', ...Object.keys(NOBILITY)];
/** A rank's name in its own country ("Graf", "Contessa", "Earl"). */
export const rankLabel = (rank, gender, cc = 'GB') => NOBILITY[cc]?.ranks[rank]?.[gender === 'female' ? 1 : 0] ?? RANKS[rank]?.[gender === 'female' ? 'female' : 'male'] ?? '';
const PLACES_ES = ['Valdeflores', 'Torrealta', 'Santa Inés', 'Peñaranda', 'Villafranca', 'Montesclaros', 'Almenara'];
const PLACES = ['Ashby', 'Harcourt', 'Wexley', 'Brantham', 'Coldmoor', 'Elvaston', 'Sallowfield', 'Thornbury', 'Kilmarren', 'Ravensworth'];

const gkey = (g) => (g === 'female' ? 'female' : 'male');
export const peerTitle = (rank, place, gender, lastName, cc = 'GB') => {
  const n = NOBILITY[cc];
  if (n) return n.of ? `${rankLabel(rank, gender, cc)} ${n.of} ${place ?? lastName}` : `${rankLabel(rank, gender, cc)} ${place ?? lastName}`;
  const r = RANKS[rank];
  return r.of ? `${r[gkey(gender)]} of ${place}` : `${r[gkey(gender)]} ${lastName ?? place}${rank === 'baron' && place ? `, of ${place}` : ''}`;
};
/** How a peer is addressed: "The Earl of Ashby", "Lord Smith", "His Grace the Duke of …". */
export function peerAddress(state) {
  const p = state.character.peerage;
  if (!p) return null;
  const g = gkey(state.character.gender);
  const r = RANKS[p.rank];
  if (p.rank === 'duke') return `${g === 'female' ? 'Her' : 'His'} Grace the ${r[g]} of ${p.place}`;
  if (r.of) return `The ${r[g]} of ${p.place}`;
  return `${r.style[g]} ${state.character.lastName}`;
}

const SUB_PLACES = ['Carrow', 'Dunmere', 'Holcombe', 'Ilsley', 'Merrow', 'Penhallow', 'Rossmore', 'Stratton', 'Tolland', 'Wyvern', 'Ardley', 'Bexton'];
const SUB_ORDER = ['marquess', 'earl', 'viscount', 'baron'];
/**
 * The lesser titles a great title carries with it (a duke is usually also a marquess, an earl
 * and a baron): the eldest son uses the highest of them by courtesy. Deterministic from the place.
 */
export function subsidiaryTitles(rank, place, gender = 'male', cc = 'GB') {
  // Subsidiary titles and courtesy use of them are a British custom.
  if (cc !== 'GB') return [];
  const order = RANKS[rank]?.order ?? 1;
  const seed = [...String(place)].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  const below = SUB_ORDER.filter((r) => RANKS[r].order < order).slice(0, order >= 5 ? 3 : order >= 3 ? 2 : 0);
  return below.map((r, i) => {
    const pl = SUB_PLACES[(seed + i * 5) % SUB_PLACES.length];
    return RANKS[r].of ? `${RANKS[r][gender === 'female' ? 'female' : 'male']} of ${pl}` : `${RANKS[r][gender === 'female' ? 'female' : 'male']} ${pl}`;
  });
}
const ORD = (n) => `${n}${[, 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`;
/** "7th Earl of Ashby" for an inherited title; the title alone for a new creation. */
export const numberedTitle = (state) => {
  const p = state.character.peerage;
  const t = state.character.style?.peerage;
  return p?.number > 1 && t ? `${ORD(p.number)} ${t}` : t ?? null;
};

/** The form of address, with the ordinal for an inherited title: "The 7th Earl of Ashby". */
export const numberedAddress = (state) => {
  const a = peerAddress(state);
  const n = state.character.peerage?.number;
  return n > 1 && a ? a.replace(/(the|The) (?=\S+ of )/, `$1 ${ORD(n)} `) : a;
};

/** Create (or inherit) a peerage. */
export function grantPeerage(ctx, { rank, place, kind, seat }) {
  const { state } = ctx;
  const c = state.character;
  // A title belongs to the country that created it, wherever you later live.
  c.peerage = { cc: state.noble?.cc ?? c.countryId ?? 'GB', rank, place: place ?? null, kind, seat: Boolean(seat), created: c.age, subsidiary: kind === 'life' ? [] : subsidiaryTitles(rank, place ?? c.lastName, c.gender), number: kind === 'hereditary' ? (state.noble?.number ?? 0) + 1 || 1 : 1 };
  const cc = c.peerage.cc;
  c.peerage.subsidiary = kind === 'life' ? [] : subsidiaryTitles(rank, place ?? c.lastName, c.gender, cc);
  c.style = { ...(c.style ?? {}), prefix: NOBILITY[cc] ? rankLabel(rank, c.gender, cc) : RANKS[rank].style[gkey(c.gender)], peerage: peerTitle(rank, place, c.gender, c.lastName, cc) };
  if (kind === 'life') c.style.prefix = gkey(c.gender) === 'female' ? 'Baroness' : 'Lord';
  return c.peerage;
}

/** A noble birth (opt-in, rare): a titled parent, a courtesy style, a family seat's wealth. */
export function nobleBirth(state, rng) {
  const cc = state.character.countryId ?? 'US';
  // Chosen on the start screen (a rank, heir or younger child), or the rare opt-in chance.
  const chosen = state.flags?.nobleStart;
  if (!NOBLE_COUNTRIES.includes(cc) || state.royal || NOBILITY[cc]?.lifeOnly) return false;
  // Before a country had a nobility, there's none to be born into.
  if (nobilityLaw(cc, yearNow(state)).status === 'none') return false;
  if (!chosen && (!state.flags?.nobleOptIn || !rng.chance(NOBLE_BIRTH_CHANCE))) return false;
  const rank = chosen?.rank ?? rng.weighted([['baron', 40], ['viscount', 22], ['earl', 26], ['marquess', 7], ['duke', 5]], ([, w]) => w)[0];
  const parents = (state.people?.list ?? []).filter((p) => p.relation === 'father' || p.relation === 'mother');
  const holder = parents.find((p) => p.relation === 'father') ?? parents[0];
  const heir = chosen?.heir ?? rng.chance(state.character.gender === 'male' ? 0.65 : 0.3);
  state.noble = { rank, place: rng.pick(cc === 'ES' ? PLACES_ES : NOBILITY[cc]?.places ?? PLACES), holderId: holder?.id ?? null, heir, number: rng.int(2, 11), cc };
  state.noble.law = nobilityLaw(cc, yearNow(state)).status;
  if (holder) {
    holder.title = peerTitle(rank, state.noble.place, holder.gender, holder.lastName, cc);
    holder.titles = subsidiaryTitles(rank, state.noble.place, holder.gender, cc);
    // The holder's spouse takes the title's feminine (or masculine) form by marriage.
    const other = parents.find((p) => p !== holder);
    // (A peeress's husband takes no title.)
    if (other?.gender === 'female') other.title = peerTitle(rank, state.noble.place, 'female', other.lastName, cc);
  }
  // The heir uses the highest lesser title by courtesy ("Marquess of Carrow").
  const subs = subsidiaryTitles(rank, state.noble.place, state.character.gender, cc);
  if (heir && subs.length) state.noble.courtesyTitle = subs[0];
  // Brothers and sisters carry the courtesy style too: "Lord Henry Ashby", "The Hon. Clara Ashby".
  const order = RANKS[rank].order;
  for (const s of (state.people?.list ?? []).filter((p) => p.relation === 'sibling')) {
    const female = s.gender === 'female';
    // On the Continent the children share the rank ("Graf", "Contessa"); in Britain they take courtesy styles.
    s.title = cc !== 'GB' ? (cc === 'ES' ? null : rankLabel(rank, s.gender, cc)) : order >= 4 || (order === 3 && female) ? (female ? 'Lady' : 'Lord') : 'The Hon.';
  }
  if (state.people) state.people.wealth = 'upper';
  state.character.style = { ...(state.character.style ?? {}), prefix: courtesy(state) };
  return true;
}
/** The courtesy style of a peer's child: Lord/Lady for a duke's or marquess's children (and an earl's daughters), "The Hon." otherwise. */
export function courtesy(state) {
  const n = state.noble;
  if (!n || state.character.peerage) return null;
  // Continental families: every child carries the rank (except in Spain, where only the holder does).
  if ((n.cc ?? 'GB') !== 'GB') return n.cc === 'ES' ? null : rankLabel(n.rank, state.character.gender, n.cc);
  const rank = RANKS[n.rank].order;
  const female = state.character.gender === 'female';
  if (rank >= 4 || (rank === 3 && (female || n.heir))) return female ? 'Lady' : 'Lord';
  return 'The Hon.';
}

/** Yearly: the title passes when its holder dies; hereditary peers may win a seat in the Lords. */
/** A peer's children take courtesy styles from birth; the eldest son of an earl or higher uses a lesser title. */
function childStyles(state) {
  const pe = state.character.peerage;
  if (!pe || pe.kind === 'royal' || state.royal) return;
  const order = RANKS[pe.rank]?.order ?? 1;
  const kids = (state.people?.list ?? []).filter((p) => p.relation === 'child' && p.alive !== false).sort((a, b) => b.ageOffset - a.ageOffset);
  const eldestSon = pe.kind === 'hereditary' ? kids.find((k) => k.gender === 'male') : null;
  for (const k of kids) {
    if (k.courtesyStyled) continue;
    k.courtesyStyled = true;
    const female = k.gender === 'female';
    if (k === eldestSon && order >= 3 && pe.subsidiary?.length) k.titles = [...new Set([...(k.titles ?? []), pe.subsidiary[0]])];
    else k.title = pe.kind !== 'life' && (order >= 4 || (order === 3 && female)) ? (female ? 'Lady' : 'Lord') : 'The Hon.';
  }
}

function peerageYear(ctx) {
  const { state, rng } = ctx;
  childStyles(state);
  const n = state.noble;
  const c = state.character;
  if (n?.heir && !c.peerage && !n.disclaimed) {
    const holder = state.people?.list.find((p) => p.id === n.holderId);
    if (!holder || holder.alive === false) {
      const gb = (n.cc ?? c.countryId ?? 'GB') === 'GB';
      const y = yearNow(state);
      grantPeerage(ctx, { rank: n.rank, place: n.place, kind: 'hereditary', seat: gb && lordsByRight(state) });
      n.courtesyTitle = null;
      ctx.log(`Your ${holder?.relation ?? 'parent'} has died. You succeed to the title: ${c.style.peerage}.${c.peerage.seat ? ' The writ of summons follows: you take your seat in the House of Lords.' : ''}`, '👑', 'milestone');
      // Before 1999 a peer could not sit in the Commons: an MP who succeeded left it (Tony Benn, 1960),
      // until the Peerage Act 1963 let him disclaim the title within a month and keep his seat.
      if (gb && y < 2000 && inOffice(state, /^gb_(mp|pm)$/)) {
        if (y >= 1963) {
          ctx.prompt({ type: 'peerage.succeedMP', icon: '📜', title: 'The Commons or the Lords?', text: `As ${c.style.peerage} you can no longer sit in the Commons. The Peerage Act 1963 gives a sitting MP one month to disclaim the title for life and keep the seat.`,
            options: [{ id: 'disclaim', label: '📜 Disclaim the title, stay an MP' }, { id: 'lords', label: '🏛️ Go to the Lords' }], data: {} });
        } else {
          ctx.emit('politics:leave', { reason: 'Succeeded to a peerage: a peer cannot sit in the Commons' });
          ctx.log('A peer cannot sit in the House of Commons. Your seat was declared vacant, and a by-election called.', '🏛️', 'warn');
        }
      }
    }
  }
  // Pre-1999: an hereditary peer sits by right from 21 (peeresses in their own right from 1963).
  const pe = c.peerage;
  const y = yearNow(state);
  if (pe?.kind === 'hereditary' && (pe.cc ?? 'GB') === 'GB' && !pe.seat && !pe.retiredLords && !pe.excluded && lordsByRight(state)) {
    pe.seat = true;
    ctx.log('You took your seat in the House of Lords, by right of your peerage.', '🏛️', 'milestone');
  }
  // The House of Lords Act 1999: the hereditary peers lose their seats, but for 92 they elect among themselves.
  if (pe?.kind === 'hereditary' && (pe.cc ?? 'GB') === 'GB' && pe.seat && !pe.firstCreation && y >= 2000 && !pe.elected92) {
    if (rng.chance(0.12)) {
      pe.elected92 = true;
      ctx.log('Under the House of Lords Act 1999 the hereditary peers lost their seats, but 92 stay on, elected by their fellows. You were one of them.', '🏛️', 'good');
    } else {
      pe.seat = false;
      pe.excluded = true;
      if (state.legislature?.seat?.bodyId?.startsWith('upper_')) state.legislature.seat = null;
      ctx.log('The House of Lords Act 1999 took your seat: you keep the title, but only 92 hereditary peers sit now, and you were not elected among them. You may now stand for the Commons.', '🏛️', 'warn');
    }
  }
  // A hereditary seat falls vacant in your group: stand?
  const p = c.peerage;
  if (p?.kind === 'hereditary' && !p.seat && c.age >= 21 && yearNow(state) >= 2003 && (p.cc ?? 'GB') === 'GB' && (state.character.countryId ?? 'US') === 'GB' && !state.prompts.some((x) => x.type === 'peerage.byElection') && rng.chance(0.35)) {
    const bloc = state.civic?.party?.bloc;
    const group = bloc ? `${partyName(state, bloc).replace(/ Party$/, '')} hereditary peers` : 'crossbench hereditary peers';
    ctx.prompt({
      type: 'peerage.byElection', icon: '🏛️', title: 'A Hereditary By-Election',
      text: `A hereditary peer has died, and his seat in the Lords is open. The electorate: the ${group}. ${p.byElections ? `You've stood ${p.byElections} time${p.byElections > 1 ? 's' : ''} before.` : 'Candidates write a 75-word statement; the electors vote by preference.'}`,
      options: [
        { id: 'stand', label: '✍️ Stand, with a statement' },
        { id: 'campaign', label: '🍷 Stand, and lunch every elector', hint: `${eraSum(15000)} of lunches` },
        { id: 'skip', label: '🙅 Not this time' },
      ],
      data: { group },
    });
  }
  creationsYear(ctx);
}

/* ------------------------------------------------------------------ */
/* Creations for commoners                                             */
/* ------------------------------------------------------------------ */

/** Whether an hereditary peer sits in the Lords by right this year: from 21, before the 1999 Act; women from 1963. */
function lordsByRight(state) {
  const c = state.character;
  const y = yearNow(state);
  return y < 2000 && c.age >= 21 && (c.gender !== 'female' || y >= 1963);
}
const held = (state, re) => (state.politics?.history ?? []).some((h) => re.test(h.officeId));
const inOffice = (state, re) => re.test(state.politics?.office?.id ?? '');
const rankOrder = (rank) => RANKS[rank]?.order ?? 0;

/* ------------------------------------------------------------------ */
/* The great posts, and what the Crown gave for them                    */
/* ------------------------------------------------------------------ */

/** The great posts you hold this year, recorded once: state.greatPosts = { key: firstYear }. */
function notePosts(state) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const job = state.career?.job;
  const posts = (state.greatPosts ??= {});
  const note = (key) => { posts[key] ??= y; };
  if (job?.professionId === 'colonialService' && job.levelId === 'governor') note(cc === 'IN' && y < 1948 ? 'viceroy' : 'governor');
  if (job?.employer?.agencyId === 'met' && /^chief/.test(job.levelId ?? '')) note('met');
  if (job?.professionId === 'gb_ministry' && job.levelId === 'permSec') note('permSec');
  if (job?.professionId === 'gb_foreignService' && /^ambassador/.test(job.levelId ?? '')) note('ambassador');
  const svc = state.military?.service;
  if (svc && (svc.nation ?? cc) === 'GB' && svc.track === 'officer' && (svc.grade ?? 0) >= 9) note('fourStar');
  const u = state.unions?.mine;
  if (cc === 'GB' && u?.role === 'general' && u.federation) note('tuc');
  for (const [key, h] of Object.entries(state.world?.viceRegal ?? {})) if (h?.you && /_gg$/.test(key)) note(`gg:${key}`);
  // The head of a great company or a national charity (world/NamedFirms.js): a captain of industry, a charity's chief.
  const firm = firmInfo(job?.employer?.firmId);
  if (firm && (job.grade ?? 0) >= 9 && job.abilities?.includes('exec')) note(firm.ngo ? 'charity' : 'industry');
}

/** British subjects only (the dominions' own citizens were barred from titles: Canada's Nickle Resolution, 1919). */
const britishSubject = (state) => (state.character.citizenships ?? [state.character.countryId ?? 'US']).includes('GB');

/** The peerage a great post earned, if any: { key, rank, why, chance, life }. */
function postPeerage(state) {
  const posts = state.greatPosts ?? {};
  const y = yearNow(state);
  const lifeEra = y >= 1958;
  const has = (k) => posts[k] != null;
  const out = [];
  if (has('viceroy')) out.push({ key: 'viceroy', rank: state.character.peerage?.rank === 'viscount' ? 'earl' : 'viscount', why: 'your viceroyalty of India', chance: 0.6 });
  const gg = Object.keys(posts).find((k) => k.startsWith('gg:'));
  if (gg && y < 1965) out.push({ key: 'gg', rank: 'baron', why: 'your service as Governor-General', chance: 0.4 });
  if (has('governor')) out.push(lifeEra ? { key: 'governor', life: true, why: 'your governorship', chance: 0.12 } : { key: 'governor', rank: 'baron', why: 'the governorship of a great colony', chance: 0.12 });
  if (has('fourStar')) out.push(lifeEra ? { key: 'fourStar', life: true, why: 'your service as one of the chiefs of staff', chance: 0.2 } : { key: 'fourStar', rank: 'baron', why: 'your command of the forces', chance: 0.12 });
  if (has('permSec')) out.push(lifeEra ? { key: 'permSec', life: true, why: 'your service at the head of the civil service', chance: 0.15 } : { key: 'permSec', rank: 'baron', why: 'your service at the head of the civil service', chance: 0.06 });
  if (has('met') && y >= 1990) out.push({ key: 'met', life: true, why: 'your service as Commissioner of Police of the Metropolis', chance: 0.4 });
  if (has('tuc') && lifeEra) out.push({ key: 'tuc', life: true, why: 'your leadership of the trade union movement', chance: 0.3 });
  // Industrialists were made barons (Nuffield 1934, Leverhulme 1917) and, after 1958, life peers; charity chiefs life peers.
  if (has('industry')) out.push(lifeEra ? { key: 'industry', life: true, why: 'your services to industry', chance: 0.06 } : { key: 'industry', rank: 'baron', why: 'your services to industry', chance: 0.06 });
  if (has('charity') && lifeEra) out.push({ key: 'charity', life: true, why: 'your services to charity', chance: 0.05 });
  if (has('ambassador')) out.push(lifeEra ? { key: 'ambassador', life: true, why: 'your service as ambassador', chance: 0.08 } : { key: 'ambassador', rank: 'baron', why: 'your service as ambassador at a great post', chance: 0.05 });
  return out;
}

/** A colonial governor is knighted in St Michael and St George on appointment, and made GCMG after five years. */
function governorsKnighthood(ctx) {
  const { state } = ctx;
  const since = state.greatPosts?.governor ?? state.greatPosts?.viceroy;
  const y = yearNow(state);
  if (since == null || y < 1868 || !britishSubject(state) || state.career?.job?.levelId !== 'governor') return;
  const smg = CHIVALRY.GB?.find((o) => o.id === 'smg');
  if (!smg) return;
  const heldTier = (id) => state.honors.some((h) => h.source === 'order' && h.tier === id);
  const t = !heldTier('smg_kcmg') && !heldTier('smg_gcmg') ? smg.tiers.find((x) => x.id === 'smg_kcmg') : y - since >= 5 && !heldTier('smg_gcmg') ? smg.tiers.find((x) => x.id === 'smg_gcmg') : null;
  if (!t) return;
  award(ctx, 'GB', t, smg.tiers, smg.name);
  if (!state.character.peerage && !state.royal) state.character.style = { ...(state.character.style ?? {}), prefix: state.character.gender === 'female' ? 'Dame' : 'Sir' };
}

/** What the Crown might offer this year, if anything: { rank, why }. */
function creationFor(state, rng) {
  const cc = state.character.countryId ?? 'US';
  const c = state.character;
  const offered = (state.peerageOffers ??= {});
  const mine = rankOrder(c.peerage?.rank);
  const pick = (key, rank, why, chance) => (!offered[key] && (rankOrder(rank) > mine || !c.peerage) && rng.chance(chance) ? (offered[key] = true, { rank, why, key }) : null);
  // The great posts: British subjects, wherever they served.
  if (britishSubject(state) && !state.royal && (!c.peerage || (c.peerage.cc ?? 'GB') === 'GB')) {
    for (const o of postPeerage(state)) {
      if (o.life ? Boolean(c.peerage) : rankOrder(o.rank) <= mine) continue;
      const hit = pick(o.key, o.life ? 'baron' : o.rank, o.why, o.chance);
      if (hit) return { ...hit, life: Boolean(o.life) };
    }
  }
  // Only a country's own citizens are ennobled by it; an existing title stays in its own peerage.
  if (!(c.citizenships ?? [cc]).includes(cc) || (c.peerage && (c.peerage.cc ?? 'GB') !== cc)) return null;
  if (cc === 'ES') return eminence(state) >= 280 ? pick('es', 'marquess', 'the King\'s grant of a marquesado for services to Spain', 0.03) : null;
  if (cc !== 'GB' || state.royal) return null;
  const e = eminence(state);
  // Victors: the commander of a won war.
  const v = state.flags?.victor?.nation === 'GB' ? state.flags.victor : null;
  if (v) {
    if (v.grade >= 9 && v.top && e >= 420) return pick('duke', 'duke', 'the victory in the war — a dukedom, the first for a commoner in a century', 0.5);
    if (v.grade >= 9) return pick('victor9', 'earl', 'command of the forces that won the war', 0.6);
    if (v.grade >= 8) return pick('victor8', 'viscount', 'a decisive command in the war', 0.5);
  }
  if (held(state, /^gb_pm$/) && !inOffice(state, /^gb_pm$/)) return pick('pm', 'earl', 'the customary earldom for a former prime minister', 0.35);
  if (state.politics?.wasSpeaker && !inOffice(state, /^gb_mp$/)) return pick('speaker', 'viscount', 'the customary viscountcy for a former Speaker of the Commons', 0.4);
  if (e >= 380) return pick('marquess', 'marquess', 'service to the nation of the very first rank', 0.01);
  return null;
}

function creationsYear(ctx) {
  const { state, rng } = ctx;
  // A Speaker's chair is remembered.
  const seat = state.legislature?.seat;
  if (seat?.post === 'presiding' && /^lower_GB/.test(seat.bodyId ?? '')) state.politics.wasSpeaker = true;
  notePosts(state);
  governorsKnighthood(ctx);
  if (state.prompts.some((x) => x.type === 'peerage.creation') || !state.character.alive) return;
  const offer = creationFor(state, rng);
  if (!offer) return;
  const c = state.character;
  const title = peerTitle(offer.rank, rng.pick(PLACES), c.gender, c.lastName);
  if (offer.life) {
    ctx.prompt({
      type: 'peerage.creation', icon: '🏛️', title: 'A Life Peerage',
      text: `For ${offer.why}, the Prime Minister proposes you for a life peerage: ${title}, with a seat in the House of Lords. The title is yours alone.${inOffice(state, /^gb_mp$/) ? ' You would leave the Commons for the Lords.' : ''}`,
      options: [{ id: 'life', label: `🏛️ Accept: ${title}`, hint: 'A seat in the Lords for life' }, { id: 'decline', label: '🙅 Decline with thanks' }],
      data: { rank: 'baron', place: title.split(' of ')[1] ?? null },
    });
    return;
  }
  ctx.prompt({
    type: 'peerage.creation', icon: '👑', title: 'A Hereditary Peerage',
    text: `For ${offer.why}, the Crown offers you a hereditary title: ${title}. ${c.peerage ? `It would raise you from ${c.style?.peerage}.` : ''}${inOffice(state, /^gb_mp$/) ? ' You would leave the Commons for the Lords.' : ''}`,
    options: [
      { id: 'accept', label: `👑 Accept: ${title}`, hint: 'Hereditary: your heir inherits it' },
      ...(offer.rank === 'earl' && offer.key === 'pm' ? [{ id: 'life', label: '🏛️ A life barony instead', hint: 'A seat in the Lords; nothing to pass on' }] : []),
      { id: 'decline', label: '🙅 Decline with thanks' },
    ],
    data: { rank: offer.rank, place: title.split(' of ')[1] ?? null },
  });
}

/** The Lords by-election: a handful of electors, a crowded field. */
function byElection(ctx, data, optionId) {
  const { state, rng } = ctx;
  const p = state.character.peerage;
  if (!p || optionId === 'skip') return;
  if (optionId === 'campaign') ctx.spend(Math.round(15000 * wageScale(ctx.state)), 'Lunches for hereditary peers', { allowDebt: true });
  p.byElections = (p.byElections ?? 0) + 1;
  const electors = rng.int(3, 45);
  const rivals = rng.int(2, 14);
  const odds = clamp((1 + (state.politics?.recognition ?? 0) / 50 + (rankOrder(p.rank) - 1) * 0.1 + (state.civic?.party ? 0.3 : 0) + (optionId === 'campaign' ? 0.5 : 0) + (p.byElections - 1) * 0.2) / (rivals + 1), 0.03, 0.7);
  if (rng.chance(odds)) {
    p.seat = true;
    const yours = Math.max(1, Math.round(electors * rng.float(0.3, 0.6)));
    ctx.log(`You won the by-election among the ${data.group}: ${yours} of ${electors} first preferences against ${rivals} rivals. You take your seat in the House of Lords.`, '🏛️', 'good');
    ctx.stat('happiness', 6);
  } else ctx.log(`You lost the by-election among the ${data.group} (${rivals} rivals, ${electors} electors).`, '🏛️', 'warn');
}

function creation(ctx, data, optionId) {
  const { state } = ctx;
  if (optionId === 'decline') return ctx.log('You declined the peerage.', '🙅');
  const c = state.character;
  // Into the Lords: a sitting MP leaves the Commons.
  if (inOffice(state, /^gb_mp$/)) ctx.emit('politics:leave', { reason: 'Elevated to the House of Lords' });
  if (optionId === 'life') {
    if (!c.peerage) grantPeerage(ctx, { rank: 'baron', place: data.place, kind: 'life', seat: true });
    else if (!c.peerage.retiredLords) c.peerage.seat = true;
    return ctx.log(`You were created a life peer: ${c.style.peerage}.`, '🏛️', 'honor');
  }
  const was = c.style?.peerage;
  grantPeerage(ctx, { rank: data.rank, place: data.place, kind: 'hereditary', seat: true });
  // Those who create a title, rather than inherit one, sit for life (in 1999 the first holders were given life peerages to stay on).
  c.peerage.firstCreation = true;
  if (state.noble) state.noble.heir = false;
  return ctx.log(`${was ? `Raised from ${was}: you` : 'You'} were created ${c.style.peerage}, a hereditary title for you and your heirs.`, '👑', 'honor');
}

export const PeerageModule = {
  id: 'peerage',
  order: 33.6,
  init(state, rng) {
    if ((state.flags?.nobleOptIn || state.flags?.nobleStart) && !state.noble && state.character.age === 0 && rng) nobleBirth(state, rng);
  },
  setup(engine) {
    // The commander of a war won: remembered for a peerage.
    engine.bus.on('world:peace', ({ ctx, outcome }) => {
      const svc = ctx.state.military?.service;
      if (!svc || svc.track !== 'officer' || svc.grade < 8 || !/clear victory/.test(outcome ?? '')) return;
      ctx.state.flags.victor = { grade: svc.grade, top: Boolean(svc.topPost), nation: svc.nation ?? 'US' };
    });
  },
  onAgeUp(ctx) {
    peerageYear(ctx);
  },
  resolvers: {
    byElection,
    creation,
    /** An MP who has just succeeded to a peerage (1963–99): disclaim it, or go to the Lords. */
    succeedMP(ctx, _data, optionId) {
      if (optionId === 'disclaim') return PeerageModule.actions.disclaim(ctx);
      ctx.emit('politics:leave', { reason: 'Succeeded to a peerage and went to the Lords' });
      return ctx.log('You left the Commons for the Lords. Your old seat goes to a by-election.', '🏛️', 'milestone');
    },
  },
  actions: {
    /** Retire from the House of Lords (House of Lords Reform Act 2014): the title stays, the seat goes for good. */
    retireLords(ctx) {
      const { state } = ctx;
      const p = state.character.peerage;
      if (!p?.seat || p.retiredLords) return ctx.toast('You don\'t sit in the Lords.', 'warn');
      p.seat = false;
      p.leave = false;
      p.retiredLords = state.character.age;
      if (state.legislature?.seat?.bodyId?.startsWith('upper_')) state.legislature.seat = null;
      ctx.stat('stress', -4);
      return ctx.log(`You wrote to the Clerk of the Parliaments and retired from the House of Lords. You remain ${state.character.style?.peerage ?? 'a peer'}; you no longer sit, speak or vote.`, '🚪', 'milestone');
    },
    /** A leave of absence from the Lords (Standing Orders): no sitting until you return. */
    leave(ctx) {
      const { state } = ctx;
      const p = state.character.peerage;
      if (!p?.seat || p.retiredLords) return ctx.toast('You don\'t sit in the Lords.', 'warn');
      p.leave = !p.leave;
      return ctx.log(p.leave ? 'You applied for leave of absence from the House of Lords.' : 'You ended your leave of absence and took your seat again.', '🏛️', 'info');
    },
    /** Disclaim a hereditary peerage for life (the Peerage Act 1963): to sit in the Commons. */
    disclaim(ctx) {
      const { state } = ctx;
      const p = state.character.peerage;
      if (p?.kind !== 'hereditary') return ctx.toast('Only an inherited title can be disclaimed.', 'warn');
      if (yearNow(state) < 1963) return ctx.toast('A peerage cannot be given up: the law to disclaim one comes only with the Peerage Act 1963.', 'warn');
      if (yearlyCount(state, 'peerage.disclaim')) return undefined;
      bumpYearly(state, 'peerage.disclaim');
      const title = state.character.style?.peerage;
      state.character.peerage = null;
      if (state.noble) state.noble.disclaimed = true;
      state.character.style = { ...(state.character.style ?? {}), prefix: null, peerage: null };
      if (state.politics) state.politics.recognition = clamp((state.politics.recognition ?? 0) + 5, 0, 100);
      ctx.log(`You disclaimed the title ${title} for your lifetime. Your heir can still inherit it.`, '📜', 'milestone');
      return undefined;
    },
  },
};
