/**
 * Your place in society: where the law and custom of the day put you by descent.
 *
 * Ancestry   every life has one: drawn at birth from where you're born, weighted by who lived
 *            there and matched to your skin tone (or chosen on the new-life form). Groups:
 *            white, black, native (the colonised majority, or the indios of Spanish America),
 *            indigenous (the first peoples of the settler states), mixed, indian (the South Asian
 *            diaspora), chinese, japanese. Jewish descent comes from the faith you were raised in.
 *
 * Standing   the legal category that ancestry put you in, here and now:
 *   South Africa   segregation, then apartheid's Population Registration Act (1950): White,
 *                  Coloured, Indian, "Native" (Bantu, Black); pass laws, the Group Areas Act,
 *                  Bantu Education, job reservation, the homelands; the vote in 1994.
 *   Settler rule   Kenya, the Rhodesias, South West Africa: the kipande and situpa passes, the
 *                  White Highlands and Land Apportionment Act, the "African scale" of pay.
 *   France         the code de l'indigénat (Algeria 1881, the empire 1887 to 1946): sujets, not
 *                  citizens; punished by the administrator without trial; the prestation (unpaid
 *                  road labour); citizenship by naturalisation, rarely granted. Algeria's Jews
 *                  were made citizens by the Crémieux decree (1870), stripped of it 1940–43.
 *   Portugal       the indigenato (1926–61): indígena or assimilado; chibalo, forced labour.
 *   Belgium        the Congo's colour bar; the évolués' carte du mérite civique (1948) and
 *                  immatriculation (1952); the chicotte until 1959.
 *   Netherlands    the Indies' three classes: Europeans, Foreign Orientals, Natives (Inlanders);
 *                  equalisation (gelijkstelling) with Europeans by petition.
 *   British India  Europeans, Anglo-Indians and Indians: the clubs, the first-class carriages,
 *                  the Ilbert Bill (1883), the slow Indianisation of the services.
 *   Spanish America  the sistema de castas before independence: peninsulares, criollos,
 *                  castas, indios (who paid tribute, long after independence in the Andes).
 *   Settler states  Australia's Aboriginal protection acts (wages held by the Protector,
 *                  children taken: the Stolen Generations; the federal vote 1962, the 1967
 *                  referendum); Canada's Indian Act (residential schools, the vote 1960);
 *                  American Indians (boarding schools, citizenship 1924); Māori Native Schools.
 *   Asian America  Chinese exclusion (1882–1943); Japanese American internment (1942–45) and
 *                  redress (1988); Japanese Canadians (1942–49).
 *   Jews           the Pale of Settlement (to 1917): pogroms, quotas, emigration to America;
 *                  the Soviet "fifth line" and the refuseniks. (Nazi persecution: community/FaithOfTheDay.js.)
 *   Endings        the pieds-noirs (1962), the retornados (1975), the Ugandan Asians (1972).
 *
 * Effects go through the game's own hooks: work barred (addEraWorkRule), pay on a lower scale,
 * promotion ceilings and the top posts kept for the ruler's men, the vote (legal/Rights.js), who
 * you may marry (Rights.js), and the scenes of a life. Its own random stream.
 *
 * state.character.ancestry = group id; state.standing = { seen: {}, naturalised, interned, ... }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonialHere, colonyStage, PRESENT, RULER_NAME, addEraWorkRule, setGroupOf } from './Eras.js';
import { TRADITIONS } from '../community/Religions.js';
import { stateIdOf } from '../life/Regions.js';
import { COUNTRIES } from './Countries.js';
import { wageScale } from '../economy/EraEconomy.js';
import { arrive } from './Migration.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { PROMO_FACTORS, addLevelGate } from '../career/CareerEngine.js';
import { PAY_RATES } from '../career/EraPay.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { toneRegion } from '../people/SkinTone.js';
import { peopleStanding, americasStanding } from './Peoples.js';
import { knob } from '../../core/Difficulty.js';

/* ------------------------------------------------------------------ ancestry (people/Ancestry.js) */
export { GROUPS, deriveGroup, toneForGroup, ancestryOf, personAncestry, jewish, groupHere, africanDescent, childGroup } from '../people/Ancestry.js';
import { GROUPS, toneForGroup, ancestryOf, personAncestry, jewish, groupHere, POP, NATIVE_TONE, AFRICA, LATAM, WEST_COAST, birthCountry, keyOf, personJewish, africanDescent, casteOf, confessionOf } from '../people/Ancestry.js';

/* ------------------------------------------------------------------ the place */

const cc = (state) => state.character.countryId ?? 'US';
const historic = (state) => Boolean(state.era) && yearNow(state) < PRESENT;
const ruledBy = (state) => colonialHere(state)?.ruler ?? null;
const SA_LABEL = (y) => ({ white: 'White', mixed: 'Coloured', indian: 'Indian', chinese: 'Coloured (Chinese)', japanese: y >= 1961 ? 'an "honorary white" (Japanese)' : 'Coloured (Japanese)', native: y >= 1978 ? 'Black' : y >= 1951 ? 'Bantu' : 'Native', black: 'Native', indigenous: 'Native' });
const SETTLER = { KE: [1902, 1963], ZW: [1923, 1980], ZM: [1924, 1964], NA: [1920, 1990] };
const FRENCH_INDIGENAT = (c) => (c === 'DZ' ? [1881, 1944] : [1887, 1946]);
const TRIBUTE_UNTIL = { PE: 1854, BO: 1882, EC: 1857, GT: 1871, MX: 1821, CO: 1832 };
const PALE = ['UA', 'BY', 'LT', 'MD', 'PL', 'LV'];
const RUSSIAN = (state) => { const c = cc(state); return c === 'RU' || ((PALE.includes(c)) && colonyStage(state, c)?.ruler === 'RU'); };
const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];

/**
 * Your standing, or null where the law doesn't single you out:
 * { system, label, text, rows: [{ icon, text, bad }], work, pay, ceiling: [grade, factor], top, vote }
 */
export function standingOf(state) {
  const base = historic(state) ? withCaste(state, withConfession(state, baseStanding(state) ?? peopleStanding(state) ?? americasStanding(state))) : null;
  return withCircumstance(state, base);
}

/** Where you are now, whatever your papers say: the ghetto, the hiding place, the camp, the asylum, a labour contract. */
function withCircumstance(state, s) {
  const sh = state.shoah;
  const con = state.contract;
  const asy = state.institutions?.committed;
  const rows = [
    sh?.camp && !sh.liberated ? { icon: '⛓️', text: `A prisoner in ${sh.camp.name}${sh.number ? `, number ${sh.number}` : ''}.`, bad: true } : null,
    sh?.hidden && !sh.hidden.survived && !sh.hidden.caught ? { icon: '🏚️', text: `In hiding since ${sh.hidden.since}: officially you do not exist.`, bad: true } : null,
    sh?.ghetto && !sh.camp && !sh.hidden && !sh.fled ? { icon: '🧱', text: `Confined to ${sh.ghetto.name}.`, bad: true } : null,
    con && !con.over && !con.stayed ? { icon: '🧳', text: `On a labour contract (${con.id === 'kafala' ? 'your sponsor holds your passport' : 'your stay ends with it'}), until you are ${con.ends}.`, bad: con.id === 'kafala' } : null,
    asy && !asy.released ? { icon: '🏚️', text: `Committed to ${asy.place} since ${asy.since}.`, bad: true } : null,
  ].filter(Boolean);
  if (!rows.length) return s;
  if (!s) return { system: 'circumstance', label: 'Your situation', text: 'Not a status the law gives a name to, but it decides your days.', rows };
  return { ...s, rows: [...(s.rows ?? []), ...rows] };
}

/** Caste, where it was the law's and the village's business (India and Nepal). */
function withCaste(state, s) {
  const caste = casteOf(state);
  const c = cc(state);
  if (!caste || !['dalit', 'adivasi'].includes(caste) || !['IN', 'NP'].includes(c)) return s;
  const y = yearNow(state);
  const dalit = caste === 'dalit';
  const after = c === 'IN' && y >= 1950;
  const label = dalit ? (after ? 'Scheduled Caste (Dalit)' : y >= 1935 ? 'one of the "Scheduled Castes" (the "untouchables")' : 'one of the "Depressed Classes" (the "untouchables")') : (after ? 'Scheduled Tribe (Adivasi)' : 'an Adivasi (a "hill tribe")');
  const rows = [
    ...(dalit && !after ? [{ icon: '🚰', text: 'The village well, the temple and the school bench are closed to you; even your shadow is said to pollute.', bad: true }] : []),
    ...(dalit && after ? [{ icon: '📜', text: 'The constitution (1950) abolishes untouchability and reserves you places in government jobs, universities and the legislature; the village has its own ideas.', bad: false }] : []),
    ...(!dalit ? [{ icon: '🌳', text: after ? 'Reserved places in jobs and colleges; the forest laws and the dams take your land.' : 'The forest laws make your forests the government\'s.', bad: !after }] : []),
  ];
  const base = s ?? { system: 'caste', label: '', text: '', rows: [] };
  return { ...base, system: base.system === 'caste' || !s ? 'caste' : base.system, label: s ? `${s.label}; ${label}` : `${label[0].toUpperCase()}${label.slice(1)}`, text: s ? s.text : (after ? 'The law is on your side now; custom often is not.' : 'Caste decides where you may live, draw water, work and pray.'), rows: [...(base.rows ?? []), ...rows], ceiling: after ? base.ceiling : [4, Math.min(0.5, base.ceiling?.[1] ?? 1)], reserved: after, caste };
}
/** Catholic in Northern Ireland: Stormont's state, the Troubles, and fair employment. */
function withConfession(state, s) {
  const y = yearNow(state);
  if ((state.character.countryId ?? 'US') !== 'GB' || stateIdOf(state) !== 'GB-NIR' || y < 1921 || y >= 1998 || confessionOf(state) !== 'catholic') return s;
  const fair = y >= 1989 ? 1 : y >= 1976 ? 0.85 : 0.6;
  return { ...(s ?? {}), system: 'ulster', label: 'A Catholic in Northern Ireland', text: y < 1972 ? '"A Protestant parliament for a Protestant people": Stormont, the B-Specials, and the shipyard gates.' : 'Direct rule from London, the army on the streets, and a long war.', rows: [
    ...(y < 1969 ? [{ icon: '🗳️', text: 'Only ratepayers vote in council elections, and the wards are drawn to keep Derry\'s council Unionist.', bad: true }] : []),
    ...(y < 1976 ? [{ icon: '🏭', text: 'The shipyard, the engineering works and the civil service hire few Catholics.', bad: true }] : [{ icon: '⚖️', text: y < 1989 ? 'The Fair Employment Act (1976) forbids religious discrimination; few cases are won.' : 'The 1989 Fair Employment Act monitors every workforce.', bad: false }]),
  ], ceiling: fair < 1 ? [5, fair] : s?.ceiling, pay: fair < 1 ? Math.max(0.85, fair) : s?.pay };
}

function baseStanding(state) {
  if (!historic(state)) return null;
  const y = yearNow(state);
  const c = cc(state);
  const g = groupHere(state);
  const st = state.standing ?? {};
  const col = colonialHere(state);
  const ruler = col?.ruler ?? colonyStage(state, c)?.ruler;
  const rName = RULER_NAME[ruler] ?? COUNTRIES[ruler]?.name ?? ruler;
  // South Africa (and South West Africa under it).
  if ((c === 'ZA' && y >= 1910 && y < 1994) || (c === 'NA' && ruler === 'ZA' && y >= 1920)) {
    const apartheid = y >= 1948;
    const label = SA_LABEL(y)[g] ?? 'Coloured';
    if (g === 'white') return { system: apartheid ? 'apartheid' : 'segregation', label, text: apartheid ? 'Classified White under the Population Registration Act: the vote, the good jobs, the suburbs and the beaches are yours by law.' : 'White: the vote, the land and the skilled trades are kept for you.', rows: [] };
    const native = g === 'native';
    const rows = [
      native && y >= 1923 && y < 1986 ? { icon: '🪪', text: 'You must carry a pass ("dompas") everywhere: without it, arrest.', bad: true } : null,
      apartheid && y < 1991 ? { icon: '🏘️', text: 'The Group Areas Act decides where you may live; the beaches, buses, benches and hospitals are separate.', bad: true } : null,
      native && y >= 1913 ? { icon: '🌾', text: 'The Natives Land Act: Africans may own land only in the reserves (a tenth of the country, later 13%).', bad: true } : null,
      native && y >= 1953 && y < 1980 ? { icon: '📕', text: 'Bantu Education: schooling for "hewers of wood and drawers of water".', bad: true } : null,
    ].filter(Boolean);
    return { system: apartheid ? 'apartheid' : 'segregation', label, text: `Classified ${label}${apartheid ? ' under the Population Registration Act' : ''}.`, rows, work: 'apartheid', pay: native ? 0.5 : 0.65, ceiling: [4, 0.25], vote: saVote(y, g) };
  }
  // Settler colonies: Kenya, the Rhodesias.
  if (SETTLER[c] && c !== 'NA' && y >= SETTLER[c][0] && y < SETTLER[c][1]) {
    if (g === 'white') return { system: 'settler', label: 'European settler', text: 'A European: the Highlands, the club and the colony\'s council are yours.', rows: [] };
    const label = g === 'indian' ? 'Asian' : g === 'mixed' ? 'Coloured' : 'African';
    const pass = c === 'KE' ? (y >= 1920 && y < 1950 ? 'the kipande, a registration certificate in a metal case worn round your neck' : null) : y < 1960 ? 'a pass (the situpa)' : null;
    return {
      system: 'settler', label, text: `${label}: a subject of the colony, ruled by its settlers.`,
      rows: [pass && g === 'native' ? { icon: '🪪', text: `You must carry ${pass}.`, bad: true } : null,
        { icon: '🌾', text: c === 'KE' ? 'The White Highlands are for Europeans only.' : 'The Land Apportionment Act keeps the best land for Europeans.', bad: true }].filter(Boolean),
      pay: g === 'native' ? 0.6 : 0.8, ceiling: [5, 0.3], top: true,
      vote: g === 'white' ? null : (c === 'KE' && y >= 1957) || (c === 'ZM' && y >= 1962) ? null : 'The colony\'s vote is for its Europeans',
    };
  }
  // The Pale of Settlement (Jews in the Russian Empire).
  if (jewish(state) && RUSSIAN(state) && y < 1917) {
    return { system: 'pale', label: 'A Jew of the Russian Empire', text: 'You may live only in the Pale of Settlement (unless a merchant of the first guild, a graduate or a licensed artisan).', rows: [
      y >= 1887 ? { icon: '🎓', text: 'The universities take Jews only up to a quota (10% in the Pale, 3% in the capitals).', bad: true } : null,
      y >= 1882 ? { icon: '📜', text: 'The May Laws: no new homes in the villages, no trading on Sundays.', bad: true } : null,
      { icon: '🎖️', text: 'No commission in the army, and no post in the state\'s service.', bad: true },
    ].filter(Boolean), work: 'pale' };
  }
  // The Soviet "fifth line".
  if (jewish(state) && SOVIET.includes(c) && y >= 1932 && y < 1991 && colonyStage(state, c)?.ruler !== 'DE') {
    return { system: 'fifthLine', label: 'Jewish ("the fifth line")', text: 'Your internal passport says "Jew" on its fifth line: the quiet quotas at the good universities and the institutes.', rows: [], ceiling: [7, y >= 1948 ? 0.6 : 0.85] };
  }
  // Settler states: the first peoples.
  if (g === 'indigenous' && c === 'AU' && y < 1972) {
    const act = y >= 1869;
    return { system: 'aboriginal', label: 'Aboriginal', text: act ? 'Under the state\'s Aborigines Act: the Protector decides where you live, whom you marry and who holds your wages.' : 'Aboriginal: dispossessed, and not counted in the census.', rows: [
      act && y < 1970 ? { icon: '💷', text: 'Your wages are paid to the Protector, to hold "in trust".', bad: true } : null,
      y < 1967 ? { icon: '📋', text: 'Not counted as part of the population (until the 1967 referendum).', bad: true } : null,
      act && y < 1970 ? { icon: '👶', text: 'Children can be taken from their families by the Board.', bad: true } : null,
    ].filter(Boolean), pay: act && y < 1970 ? 0.4 : 0.7, vote: y < 1962 ? 'Aboriginal people may not vote in federal elections (until 1962)' : null };
  }
  if (g === 'indigenous' && c === 'CA' && y >= 1876) {
    return { system: 'indianAct', label: 'Status Indian, under the Indian Act', text: 'Registered under the Indian Act: the Indian Agent runs the reserve.', rows: [
      y >= 1883 && y < 1996 ? { icon: '🏫', text: 'Children are sent to residential schools.', bad: true } : null,
      y >= 1885 && y < 1951 ? { icon: '🪶', text: 'The potlatch and the Sun Dance are banned.', bad: true } : null,
      y >= 1885 && y < 1941 ? { icon: '🪪', text: 'On the Prairies, a pass from the Agent to leave the reserve.', bad: true } : null,
    ].filter(Boolean), vote: y < 1960 ? 'Status Indians may vote only by giving up their status (until 1960)' : null };
  }
  if (g === 'indigenous' && c === 'US' && y < 1968) {
    return { system: 'nativeAmerican', label: 'American Indian', text: y < 1924 ? 'A ward of the government, not a citizen.' : 'A citizen since 1924, under the Bureau of Indian Affairs.', rows: [
      y >= 1879 && y < 1935 ? { icon: '🏫', text: 'Indian children are sent to boarding schools: "Kill the Indian, save the man."', bad: true } : null,
      y >= 1887 && y < 1934 ? { icon: '🌾', text: 'Allotment: tribal land cut up, and the "surplus" sold.', bad: true } : null,
    ].filter(Boolean), vote: y < 1924 ? 'American Indians aren\'t citizens (until 1924)' : y < 1948 && ['AZ', 'NM'].includes(stateIdOf(state)) ? 'The state still bars Indians from voting (until 1948)' : null };
  }
  if (g === 'indigenous' && c === 'NZ' && y < 1970) {
    return { system: 'maori', label: 'Māori', text: 'Māori: four seats of your own in Parliament, and the Native Land Court deciding your land.', rows: [
      y >= 1900 && y < 1960 ? { icon: '🏫', text: 'Children are punished at school for speaking te reo.', bad: true } : null,
    ].filter(Boolean) };
  }
  // Asian Americans and Canadians.
  if ((g === 'chinese' || g === 'japanese') && (c === 'US' || c === 'CA')) {
    const interned = st.interned && !st.interned.released;
    const born = birthCountry(state) === c;
    const rows = [
      g === 'chinese' && c === 'US' && y >= 1882 && y < 1943 && !born ? { icon: '🚫', text: 'The Chinese Exclusion Act: you can never be naturalised.', bad: true } : null,
      g === 'chinese' && c === 'CA' && y >= 1885 && y < 1947 ? { icon: '💰', text: y < 1923 ? 'The head tax on every Chinese arrival ($500 from 1903).' : 'The Chinese Immigration Act: no more Chinese may come.', bad: true } : null,
      c === 'US' && ['CA', 'WA', 'OR'].includes(stateIdOf(state)) && y >= 1913 && y < 1952 && !born ? { icon: '🌾', text: 'The alien land law: as an alien "ineligible for citizenship", you may not own farmland.', bad: true } : null,
      interned ? { icon: '🏚️', text: `Interned at ${st.interned.camp}, behind barbed wire.`, bad: true } : null,
    ].filter(Boolean);
    if (!rows.length) return null;
    return { system: 'asianAmerican', label: g === 'chinese' ? `Chinese ${c === 'US' ? 'American' : 'Canadian'}` : `Japanese ${c === 'US' ? 'American' : 'Canadian'}`, text: interned ? 'Removed from the coast as "enemy aliens" and "non-aliens".' : 'The law draws a line round Asians.', rows, work: interned ? 'interned' : null, vote: c === 'CA' && y < (g === 'chinese' ? 1947 : 1949) && stateIdOf(state) === 'BC' ? 'British Columbia keeps Asians off the voters\' list' : null };
  }
  // Spanish America under the Crown: the castas.
  if (ruler === 'ES' && LATAM[c]) {
    const peninsular = g === 'white' && birthCountry(state) === 'ES';
    const label = peninsular ? 'Peninsular (born in Spain)' : g === 'white' ? 'Criollo (Spanish, born here)' : g === 'native' ? 'Indio' : g === 'black' ? 'Negro or mulato (a casta)' : 'Mestizo (a casta)';
    return { system: 'castas', label, text: peninsular ? 'Born in Spain: the viceroyalty\'s highest posts are yours.' : g === 'white' ? 'A criollo: rich perhaps, but the top posts go to men born in Spain.' : g === 'native' ? 'An indio: you pay the Crown\'s tribute, under your own república de indios.' : 'One of the castas: "impure blood" bars the university, the priesthood and the professions.', rows: [],
      work: !['white'].includes(g) && g !== 'native' ? 'castas' : g === 'native' ? 'castas' : null, ceiling: peninsular ? null : [6, g === 'white' ? 0.6 : 0.2], top: !peninsular };
  }
  // The colour line in the white-majority countries, until a race relations act.
  const minority = colourLine(state, { y, c, g });
  if (minority) return minority;
  if (g === 'native' && TRIBUTE_UNTIL[c] && y < TRIBUTE_UNTIL[c] && !col) return { system: 'tribute', label: 'Indígena', text: 'The republic still collects the old tribute from its Indians (the "contribución de indígenas").', rows: [] };
  // Algeria's Jews: citizens by the Crémieux decree (1870), stripped of it under Vichy (1940–43).
  if (c === 'DZ' && jewish(state) && ruler === 'FR' && y >= 1870) {
    if (y >= 1940 && y < 1943) return { system: 'cremieux', label: 'Jew of Algeria, citizenship revoked', text: 'Vichy has abolished the Crémieux decree: you are a citizen no longer, and the schools have expelled Jewish children.', rows: [], vote: 'Your citizenship was taken away in 1940 (restored 1943)', work: 'vichy' };
    return { system: 'cremieux', label: 'French citizen (by the Crémieux decree)', text: 'A Jew of Algeria, made a French citizen in 1870.', rows: [] };
  }
  // Colonial rule: the ruler's own people, and the ruled.
  if (col) {
    const local = g !== 'white';
    if (!local) return { system: 'colonial', label: ruler === 'NL' ? 'European (Europeaan)' : ruler === 'FR' ? 'French citizen' : ruler === 'PT' ? 'Civilizado (European)' : 'European', text: `One of the colony's Europeans: the top of its society, by law and custom.`, rows: [] };
    return colonialStanding(state, { y, c, g, ruler, rName, st });
  }
  return null;
}

const PLAIN = { white: 'White', black: 'Black', native: 'Native', indigenous: 'Indigenous', mixed: 'Mixed', indian: 'Indian', chinese: 'Chinese', japanese: 'Japanese', levantine: 'Lebanese' };
/**
 * What the place and year called someone of this group: the register's word where there was one
 * (Coloured, Bantu, Inlander, Anglo-Indian, sujet), or null where the law didn't sort people so.
 */
export function registerLabel(state, g) {
  const me = standingOf(state);
  const c = cc(state);
  const y = yearNow(state);
  const jc = c === 'US' && historic(state) && y < 1965;
  if (!me && !jc) return null;
  if (me && ['apartheid', 'segregation'].includes(me.system)) return SA_LABEL(y)[g] ?? 'Coloured';
  const ruler = colonialHere(state)?.ruler;
  if (ruler === 'NL') return g === 'white' || g === 'mixed' ? 'European' : g === 'chinese' || g === 'indian' ? 'Foreign Oriental' : 'Native (Inlander)';
  if (ruler === 'GB' && ['IN', 'PK', 'BD', 'LK', 'MM'].includes(c)) return g === 'white' ? 'European' : g === 'mixed' ? (c === 'LK' ? 'Burgher' : 'Anglo-Indian') : g === 'indian' || g === 'native' ? 'Indian' : PLAIN[g];
  if (ruler === 'FR') return g === 'white' ? 'French citizen' : 'French subject (indigène)';
  if (ruler === 'ES' && LATAM[c]) return g === 'white' ? 'Español' : g === 'native' ? 'Indio' : g === 'black' ? 'Negro or mulato' : 'Mestizo';
  if (jc) return g === 'black' ? 'Colored' : g === 'white' ? 'White' : PLAIN[g];
  return PLAIN[g] ?? null;
}

const SOUTH = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA', 'OK', 'KY'];
const WHITE_MAJORITY = ['US', 'GB', 'CA', 'AU', 'NZ', 'FR', 'DE', 'NL', 'BE', 'IE', 'SE', 'IT', 'ES'];
/** Black and Asian lives in the white-majority countries before the law forbade the colour bar. */
function colourLine(state, { y, c, g }) {
  if (!WHITE_MAJORITY.includes(c) || statuteIn(state, 'raceRelations')) return null;
  const fromAbroad = g === 'native' && !['north', 'south', 'anglo'].includes(toneRegion(birthCountry(state)));
  if (!africanDescent(state) && !fromAbroad && !['black', 'indian', 'chinese', 'japanese', 'mixed'].includes(g)) return null;
  if (c === 'US') {
    if (!africanDescent(state) || y < 1866) return null;
    const south = SOUTH.includes(stateIdOf(state));
    return { system: 'colourLine', label: south ? 'Colored, under Jim Crow' : 'Negro (the colour line in the North)', text: south ? 'Segregated by law: separate schools, the back of the bus, the jobs nobody white wants.' : 'No law against you, and no law for you: "white only" in the want ads, the union that won\'t take you, the neighbourhood the bank won\'t lend in.', rows: [
      { icon: '💵', text: 'The same work pays less, when they\'ll hire you at all.', bad: true },
      ...(south ? [] : [{ icon: '🏘️', text: 'Restrictive covenants and redlining keep you to a few neighbourhoods.', bad: true }]),
    ], pay: south ? 0.7 : 0.85, ceiling: [5, 0.5] };
  }
  if (y < 1945 && c !== 'GB' && c !== 'FR') return null;
  return { system: 'colourLine', label: c === 'GB' || c === 'IE' ? 'Coloured (as Britain said then)' : 'A minority', text: 'No law forbids the colour bar: the landlady\'s card in the window, the dance hall that won\'t let you in, the promotion that goes to someone else.', rows: [
    { icon: '🏠', text: '"No Irish, no Blacks, no dogs": the lodging cards in the windows.', bad: true },
  ], pay: 0.9, ceiling: [4, 0.6] };
}

function saVote(y, g) {
  if (g === 'native') return 'Only White South Africans vote (until 1994)';
  if (g === 'mixed' && y < 1956) return null; // the Cape's Coloured voters, until the Separate Representation of Voters Act
  if ((g === 'mixed' || g === 'indian') && y >= 1984) return null; // the tricameral parliament's own houses
  return 'Only White South Africans vote (until 1994)';
}

function colonialStanding(state, { y, c, g, ruler, rName, st }) {
  // The Lebanese and Syrian traders: neither rulers nor ruled, foreigners in both their eyes.
  if (g === 'levantine') return { system: 'levantine', label: ruler === 'FR' ? 'Syro-Libanais (a foreigner)' : 'Lebanese (a "Syrian" trader)', text: 'A trader between the European firms and the African market: foreign to both, needed by both, trusted by neither.', rows: [] };
  // France: citizens and subjects.
  if (ruler === 'FR') {
    const [from, until] = FRENCH_INDIGENAT(c);
    if (st.naturalised) return { system: 'indigenat', label: 'French citizen (naturalised)', text: 'You applied, and were made a French citizen: the indigénat no longer touches you.', rows: [] };
    if (y < from) return { system: 'colonial', label: 'Subject of France', text: 'Ruled by French officers and the chiefs they appoint.', rows: [], ceiling: [5, 0.4], top: true };
    if (y < until) {
      return { system: 'indigenat', label: 'Sujet français (indigène)', text: 'A French subject, not a citizen: under the code de l\'indigénat, an administrator can fine or jail you without trial.', rows: [
        { icon: '⛏️', text: 'The prestation: days of unpaid labour on the roads each year, or the tax instead.', bad: true },
        { icon: '🪪', text: 'You need a permit to travel outside your district.', bad: true },
      ], pay: 0.6, ceiling: [5, 0.35], top: true, vote: c === 'DZ' && y >= 1919 ? null : 'Subjects have no vote' };
    }
    if (c === 'DZ' && y < 1958) return { system: 'twoColleges', label: 'Muslim French citizen (the second college)', text: 'A citizen since 1946, but voting in the second college: nine million Muslims elect as many deputies as a million Europeans.', rows: [], pay: 0.7, ceiling: [5, 0.5], top: true };
    return { system: 'frenchUnion', label: 'Citizen of the French Union', text: 'The indigénat and forced labour are gone (1946); citizenship is yours, in a second-class way.', rows: [], pay: 0.8, ceiling: [6, 0.6], top: true };
  }
  if (ruler === 'PT') {
    if (st.naturalised || (y >= 1961)) return { system: 'indigenato', label: y >= 1961 ? 'Portuguese citizen' : 'Assimilado', text: y >= 1961 ? 'The indigenato was abolished in 1961: everyone is a citizen now, on paper.' : 'An assimilado: you passed the tests (Portuguese, a trade, "civilised habits") and have a citizen\'s rights.', rows: [], pay: 0.8, ceiling: [6, 0.5], top: true };
    return { system: 'indigenato', label: y >= 1926 ? 'Indígena' : 'Native', text: 'An indígena under the Native Statute: no citizenship, and liable to chibalo, forced labour for the state or a planter.', rows: [
      { icon: '🪪', text: 'You must carry a caderneta, your native pass book.', bad: true },
    ], pay: 0.5, ceiling: [4, 0.2], top: true, vote: 'Indígenas have no vote' };
  }
  if (ruler === 'BE') {
    if (st.naturalised) return { system: 'evolue', label: y >= 1952 ? 'Immatriculé (an évolué)' : 'Évolué (carte du mérite civique)', text: 'An évolué: registered as "civilised", tried in European courts, spared the chicotte, and still not allowed in the European quarter after dark.', rows: [], pay: 0.7, ceiling: [5, 0.3], top: true };
    return { system: 'congo', label: 'Congolese (indigène)', text: 'A subject of the Belgian Congo: the colour bar keeps you out of the European town after dark, and there are no Congolese officers or graduates.', rows: [
      y < 1959 ? { icon: '🩸', text: 'The chicotte, the hippo-hide whip, is still a lawful punishment.', bad: true } : null,
    ].filter(Boolean), pay: 0.5, ceiling: [4, 0.15], top: true, vote: y < 1957 ? 'Congolese have no vote (the first town elections are in 1957)' : null };
  }
  if (ruler === 'NL') {
    if (g === 'mixed') return { system: 'indies', label: 'European (an Indo)', text: 'An Indo-European, counted as European by law, if not always by the Dutch.', rows: [], ceiling: [7, 0.8] };
    if (st.naturalised) return { system: 'indies', label: 'European by equalisation (gelijkgesteld)', text: 'Your petition for equalisation was granted: you are counted a European in law.', rows: [], ceiling: [6, 0.7] };
    if (g === 'chinese' || g === 'indian') return { system: 'indies', label: 'Foreign Oriental (Vreemde Oosterling)', text: 'A Foreign Oriental: until 1919, the pass system and the quarter system kept you to the Chinese quarter.', rows: [], pay: 0.8, ceiling: [6, 0.5] };
    return { system: 'indies', label: 'Native (Inlander)', text: 'A Native, the lowest of the Indies\' three classes in law: separate courts, separate schools, and pay on the native scale.', rows: [], pay: 0.5, ceiling: [5, 0.3], top: true };
  }
  if (ruler === 'GB') {
    const india = ['IN', 'PK', 'BD', 'LK', 'MM'].includes(c);
    const label = g === 'mixed' ? (c === 'LK' ? 'Burgher' : india ? 'Anglo-Indian (a "Eurasian")' : 'Coloured') : g === 'indian' ? 'Asian' : g === 'chinese' ? 'Chinese' : india ? 'Indian' : g === 'black' ? 'Black' : 'Native';
    const raised = india ? (y >= 1920 ? 0.7 : 0.4) : y >= 1950 ? 0.6 : 0.3;
    return { system: 'british', label, text: `A British subject, ${g === 'mixed' && india ? 'reserved a place on the railways, in the telegraphs and customs, and in neither world' : 'but in practice behind the colour bar: the club, the hotel, the first-class carriage, the senior posts are for Europeans'}.`, rows: [], pay: india ? 0.75 : 0.6, ceiling: [6, raised], top: true };
  }
  // Japan's colonies: Korea (1910–45) and Taiwan (1895–45). The family register, the Shintō shrine,
  // the name change, the labour draft and the "comfort stations".
  if (ruler === 'JP' && ['KR', 'KP', 'TW'].includes(c) && g !== 'japanese') {
    const korea = c !== 'TW';
    const rows = [
      { icon: '📜', text: `Your family is on the ${korea ? 'Korean' : 'Taiwanese'} register (koseki), not the "inner land" one: a subject, not a citizen.`, bad: true },
      ...(y >= 1937 ? [{ icon: '⛩️', text: 'Shrine worship is compulsory; the schools teach in Japanese only, and pupils are punished for speaking their own language.', bad: true }] : []),
      ...(y >= 1940 && korea ? [{ icon: '🪪', text: 'Sōshi-kaimei: you have been "encouraged" to take a Japanese family name. Refusers lose ration books and school places.', bad: true }] : []),
      ...(y >= 1939 ? [{ icon: '⛏️', text: 'The labour draft: men to the mines and docks of Japan and Sakhalin; young women to the "comfort stations".', bad: true }] : []),
    ];
    return { system: 'japaneseColony', label: korea ? 'Chōsenjin (a Korean subject)' : 'Hontōjin (an islander)', text: `A subject of the Empire of Japan, ruled by the Governor-General${korea ? ' in Keijō' : ' in Taihoku'}.`, rows, pay: 0.6, ceiling: [5, 0.3], top: true, vote: 'Colonial subjects have no vote in the Diet' };
  }
  // Other rulers: subject, not citizen.
  return { system: 'colonial', label: `Subject of ${rName}`, text: `Ruled from ${rName}: the top posts go to men sent out from there.`, rows: [], ceiling: [5, 0.4], top: true };
}

/* ------------------------------------------------------------------ hooks */

/** Skilled work reserved for White South Africans (job reservation). */
export const APARTHEID_RESERVED = ['trades', 'plumbing', 'welding', 'carpentry', 'ironworking', 'craneOperator', 'lineworker', 'railroad', 'aviation', 'airTrafficControl', 'manufacturing', 'mechanicalEng', 'electricalEng'];
const GOV = ['federal', 'state', 'municipal'];
const PROFESSIONS_OF_LEARNING = /^(law|medicine|clergy|catholicClergy|anglicanClergy|jesuits|university|professor|academic|judiciary|courts|prosecution)/;
/** Why this work is closed to you by your standing, or null. */
export function standingWorkBlock(state, profession) {
  const s = standingOf(state);
  if (!s?.work || !profession) return null;
  const id = profession.template ?? profession.id;
  if (s.work === 'apartheid') return APARTHEID_RESERVED.includes(profession.id) || APARTHEID_RESERVED.includes(id) ? 'Reserved for White workers (job reservation)' : null;
  if (s.work === 'pale') return GOV.includes(profession.sector) || /officer|officerCorps/.test(profession.id) || (id === 'law' && yearNow(state) >= 1889) ? 'Closed to Jews in the Russian Empire' : null;
  if (s.work === 'castas') return PROFESSIONS_OF_LEARNING.test(id) ? 'Closed without proof of limpieza de sangre ("pure" Spanish blood)' : null;
  if (s.work === 'interned') return 'You are interned in a camp';
  if (s.work === 'vichy') return GOV.includes(profession.sector) || PROFESSIONS_OF_LEARNING.test(id) ? 'Closed to Jews under Vichy\'s statut des Juifs' : null;
  return null;
}
/** Pay on the scale for your kind (the "native" or "African" scale), in the jobs where it applied. */
export function standingPay(state, job) {
  const s = standingOf(state);
  if (!s?.pay || !job) return 1;
  // The gap was a matter of the separate scales of the state's services, the mines and the big firms.
  const scaled = GOV.includes(job.sector) || PROFESSIONS[job.professionId]?.colonial || ['large', 'enterprise', 'mega'].includes(job.employer?.size) || s.system === 'apartheid' || s.system === 'aboriginal';
  return scaled ? s.pay : Math.min(1, s.pay + 0.25);
}
/** The ceiling: senior posts were for the ruler's men, or the right colour. */
export function standingPromo(state, job, target) {
  const s = standingOf(state);
  // India's reservations (1950): places kept for the Scheduled Castes and Tribes in government service.
  if (s?.reserved && GOV.includes(job?.sector)) return 1.2;
  if (!s?.ceiling || (target?.grade ?? 0) < s.ceiling[0]) return 1;
  return s.ceiling[1];
}
/** The top of a colonial service: governors and commissioners were sent out from the ruling country. */
export function standingTopGate(state, level) {
  const s = standingOf(state);
  if (!s?.top || (level?.grade ?? 0) < 10) return null;
  return 'The governorships go to men sent out from the ruling country';
}
/** Why you can't vote here by your standing, or null. */
export const standingVote = (state) => standingOf(state)?.vote ?? null;

/** Marriage across the line, for a law that drew it by descent: { a, b } groups to compare. */
export function mixedByLaw(state, person) {
  const c = cc(state);
  if (c === 'ZA' || c === 'NA') return (groupHere(state) === 'white') !== (personAncestry(state, person) === 'white');
  if (c === 'DE' || c === 'AT') return jewish(state) !== personJewish(person);
  return null;
}

/* ------------------------------------------------------------------ the scenes */

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 6151) ^ (state.character.age * 733 + 0x57a7 + salt)) >>> 0);
const ensure = (state) => (state.standing ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key]) return false; s.seen[key] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('standing.'));
const kin = (state, rels) => (state.people?.list ?? []).filter((p) => rels.includes(p.relation) && p.alive !== false);
/** A sum in today's money, in the year's. */
const sum = (state, today) => Math.round(today * wageScale(state));

function childhood(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  const c = cc(state);
  const g = groupHere(state);
  // The Stolen Generations (about 1910–1970).
  if (c === 'AU' && g === 'indigenous' && y >= 1910 && y < 1970 && a >= 1 && a <= 12 && !ensure(state).seen.removed && rng.chance(0.03)) {
    once(state, 'removed');
    for (const p of kin(state, ['mother', 'father'])) p.relationship = Math.min(p.relationship ?? 50, 15);
    ctx.stat('happiness', -20);
    ctx.stat('stress', 12);
    return void ctx.log('A man from the Aborigines Protection Board came with a policeman and took you from your mother. You were sent to a children\'s home far away, given a new name, and told your family didn\'t want you.', '🚓', 'bad');
  }
  // Residential and boarding schools.
  if (g === 'indigenous' && a === 6 && once(state, 'school')) {
    if (c === 'CA' && y >= 1883 && y < 1996 && rng.chance(y < 1970 ? 0.6 : 0.2)) {
      ensure(state).residential = y;
      ctx.stat('happiness', -15);
      ctx.stat('health', -4);
      return void ctx.log('The Indian Agent came for you with the RCMP. At the residential school they cut your hair, gave you a number, and strapped you for speaking your own language.', '🏫', 'bad');
    }
    if (c === 'US' && y >= 1879 && y < 1970 && rng.chance(y < 1935 ? 0.45 : 0.15)) {
      ctx.stat('happiness', -12);
      return void ctx.log('You were sent away to an Indian boarding school: a uniform, a new English name, drill on the parade ground, and a beating for a word of your own language.', '🏫', 'bad');
    }
    if (c === 'NZ' && y >= 1900 && y < 1960 && rng.chance(0.5)) return void ctx.log('At the Native School you were caned for speaking Māori in the playground. English only.', '🏫', 'warn');
  }
  if ((c === 'ZA' || c === 'NA') && g === 'native' && a === 7 && y >= 1955 && y < 1980 && once(state, 'bantuEd')) {
    return void ctx.log('You started at a Bantu Education school: sixty to a class, and lessons in Afrikaans meant to fit you for labour.', '📕', 'warn');
  }
  if (standingOf(state)?.system === 'cremieux' && y >= 1940 && y < 1943 && a >= 6 && a <= 17 && once(state, 'vichySchool')) {
    return void ctx.log('Vichy\'s quota expelled you from your school, with the other Jewish children.', '🏫', 'bad');
  }
}

function adulthood(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  const c = cc(state);
  const g = groupHere(state);
  const s = standingOf(state);
  const st = ensure(state);
  const male = state.character.gender !== 'female';
  // Endings: the vote at last.
  if (c === 'ZA' && y === 1994 && g !== 'white' && a >= 18 && once(state, 'vote1994')) {
    ctx.stat('happiness', 15);
    return void ctx.log(`You voted for the first time, at ${a}, in a queue that wound round the block for hours. Nobody minded the wait.`, '🗳️', 'milestone');
  }
  if (c === 'US' && g === 'indigenous' && y === 1924 && once(state, 'citizen1924')) return void ctx.log('The Indian Citizenship Act: you are an American citizen now, by an act of Congress, in the land your people always lived in.', '🦅', 'info');
  // Redress.
  if (st.interned && c === 'US' && y === 1990 && once(state, 'redress')) {
    ctx.earn(sum(state, 48000), 'Redress for wartime internment');
    return void ctx.log('A cheque for $20,000 from the government, with a letter of apology signed by the President: redress, under the Civil Liberties Act, for the camp.', '✉️', 'good');
  }
  if (st.interned && c === 'CA' && y === 1988 && once(state, 'redress')) {
    ctx.earn(sum(state, 45000), 'Japanese Canadian redress');
    return void ctx.log('Ottawa apologised for the internment and the selling-off of your family\'s property: $21,000 in redress.', '✉️', 'good');
  }
  if (st.residential && c === 'CA' && y === 2008 && once(state, 'cep')) {
    ctx.earn(sum(state, 10000 + 3000 * 8), 'Residential schools settlement');
    return void ctx.log('The Common Experience Payment arrived, under the residential schools settlement; the Prime Minister apologised in the House of Commons.', '✉️', 'info');
  }
  // Departures at independence: the pieds-noirs, the retornados, Amin's expulsion.
  if (g === 'white' && c === 'DZ' && y === 1962 && once(state, 'exodus')) return void exodusPrompt(ctx, 'FR', 'La Valise ou le Cercueil', '"The suitcase or the coffin": Algeria is independent, and the Europeans are leaving by the boatload for Marseille.');
  if (g === 'white' && ['AO', 'MZ'].includes(c) && y === 1975 && once(state, 'exodus')) return void exodusPrompt(ctx, 'PT', 'The Air Bridge', 'Independence and civil war: the Portuguese are leaving on the air bridge to Lisbon, as retornados.');
  if (g === 'indian' && c === 'UG' && y === 1972 && once(state, 'exodus')) {
    return void ctx.prompt({ type: 'standing.expelled', icon: '✈️', title: 'Ninety Days', text: 'Idi Amin has given Uganda\'s Asians ninety days to leave. You may take one suitcase and £55; the shop, the house and the car stay behind.', options: [
      { id: 'GB', label: '🇬🇧 Go to Britain, on your British passport', hint: 'A resettlement camp, then a new life' },
      { id: 'CA', label: '🇨🇦 Go to Canada', hint: 'Trudeau has offered places' },
    ], data: {} });
  }
  if (!s || a < 16 || state.legal?.incarceration) return;
  if (st.interned && !st.interned.released) {
    if (c === 'US' && y === 1943 && once(state, 'loyalty')) {
      return void ctx.prompt({ type: 'standing.loyalty', icon: '📝', title: 'The Loyalty Questionnaire', text: 'Question 27: will you serve in the armed forces wherever ordered? Question 28: will you swear unqualified allegiance to the United States, and forswear the Emperor of Japan?', options: [
        { id: 'yes', label: '✅ Yes, and yes', hint: male && a <= 38 ? 'And the 442nd is recruiting' : 'Loyal, on paper' },
        { id: 'no', label: '✖️ No, and no: not from behind this wire', hint: 'Tule Lake, the segregation centre', tone: 'danger' },
      ], data: {} });
    }
    return void ctx.log(rng.pick([`A dust storm through the barracks at ${st.interned.camp}; a family to a room, a blanket for a wall.`, `Another year at ${st.interned.camp}: school in a barracks, a baseball league, the guard towers.`]), '🏚️', 'warn');
  }
  // The Pale: pogroms and the boat to America.
  if (s.system === 'pale') {
    const wave = (y >= 1881 && y <= 1884) ? '1881' : (y >= 1903 && y <= 1906) ? '1903' : null;
    if (wave && once(state, `pogrom${wave}`) && rng.chance(0.4)) {
      ctx.stat('stress', 15);
      ctx.stat('happiness', -10);
      ctx.spend(Math.min(state.finances.cash, sum(state, 2000)), 'Your home looted in the pogrom', { allowDebt: false });
      return void ctx.log(wave === '1881' ? 'After the Tsar\'s murder the mobs came through the Jewish streets: feather beds slit open in the road, the shop smashed, the police looking on.' : 'A pogrom: two days of it, with the police and the Black Hundreds looking on. Neighbours you had known all your life were killed.', '🔥', 'bad');
    }
    if (y >= 1881 && y <= 1914 && (st.askedEmigrate == null || y - st.askedEmigrate >= 8) && rng.chance(0.2) && !pending(state)) {
      st.askedEmigrate = y;
      return void ctx.prompt({ type: 'standing.emigrate', icon: '🚢', title: 'A Ticket to America', text: 'Two million Jews are leaving the Russian Empire: steerage from Hamburg or Bremen to Ellis Island, a cousin in New York with a bed and a job in the garment trade.', options: [
        { id: 'US', label: '🗽 Go to America', hint: 'The goldene medine' },
        { id: 'GB', label: '🇬🇧 Go to London\'s East End', hint: 'Nearer, poorer' },
        { id: 'stay', label: '🕯️ Stay', hint: 'Home, such as it is' },
      ], data: {} });
    }
    return;
  }
  // Refuseniks.
  if (s.system === 'fifthLine' && y >= 1970 && y < 1989 && a >= 20 && (st.askedEmigrate == null || y - st.askedEmigrate >= 10) && rng.chance(0.12) && !pending(state)) {
    st.askedEmigrate = y;
    return void ctx.prompt({ type: 'standing.refusenik', icon: '✡️', title: 'An Invitation from Israel', text: 'A cousin in Israel has sent a vyzov, an invitation. You could apply to OVIR for an exit visa. If they refuse, you will be a refusenik: no job, and watched.', options: [
      { id: 'apply', label: '📄 Apply for an exit visa', hint: 'Freedom, or limbo', tone: 'danger' },
      { id: 'stay', label: '🤐 Stay, and stay quiet', hint: 'The quotas, the quiet career' },
    ], data: {} });
  }
  // South Africa: the pass and the bulldozers.
  if (s.system === 'apartheid' || s.system === 'segregation') {
    if (g === 'native' && y >= 1923 && y < 1986 && (st.lastPass == null || y - st.lastPass >= 8) && (st.passes ?? 0) < 3 && rng.chance(0.12) && !pending(state)) {
      st.lastPass = y;
      st.passes = (st.passes ?? 0) + 1;
      return void ctx.prompt({ type: 'standing.pass', icon: '🪪', title: '"Dompas!"', text: 'Two policemen at the station entrance, checking passes. Yours is in your pocket; whether it is "in order" is up to them.', options: [
        { id: 'show', label: '🪪 Hand it over and wait', hint: 'Usually it is enough' },
        { id: 'run', label: '🏃 Slip away into the crowd', hint: 'A night in the cells if they catch you', tone: 'danger' },
      ], data: {} });
    }
    if (g !== 'white' && y >= 1958 && y < 1985 && rng.chance(0.04) && once(state, 'removal')) {
      ctx.stat('happiness', -15);
      ctx.stat('stress', 10);
      return void ctx.log(`Your neighbourhood was declared a White group area. The trucks came; the bulldozers followed. You were moved to a new township ${c === 'ZA' && rng.chance(0.5) ? 'out on the Cape Flats' : 'twenty miles from town'}, and the house you knew was flattened.`, '🚜', 'bad');
    }
    if (g === 'native' && c === 'ZA' && y >= 1976 && y <= 1981 && once(state, 'homeland')) return void ctx.log('A homeland was declared "independent" (Transkei, Bophuthatswana, Venda, Ciskei): Pretoria has made you its citizen, and a foreigner in South Africa.', '🏳️', 'bad');
    return;
  }
  // The indigénat.
  if (s.system === 'indigenat' && s.label.startsWith('Sujet')) {
    if (rng.chance(0.06) && !pending(state)) {
      return void ctx.prompt({ type: 'standing.indigenat', icon: '⚖️', title: 'The Administrator', text: 'The commandant de cercle has fined you fifteen days\' wages for "disrespect towards an agent of authority": you didn\'t stand when he passed. No court, no appeal: the code de l\'indigénat.', options: [
        { id: 'pay', label: '💰 Pay', hint: 'And keep your head down' },
        { id: 'refuse', label: '✋ Refuse to pay', hint: 'Prison, without trial', tone: 'danger' },
      ], data: {} });
    }
    if (male && rng.chance(0.08) && once(state, `prestation${Math.floor(y / 5)}`)) { ctx.stat('stress', 3); return void ctx.log('The prestation: twelve days\' unpaid labour on the road to the administrative post, under a guard.', '⛏️', 'warn'); }
  }
  // Petitions to cross the line: naturalisation, assimilação, the carte du mérite civique, gelijkstelling.
  const petition = petitionFor(state, s);
  if (petition && a >= 21 && a <= 55 && !st.naturalised && (st.petitioned == null || y - st.petitioned >= 10) && rng.chance(0.12) && !pending(state)) {
    st.petitioned = y;
    return void ctx.prompt({ type: 'standing.petition', icon: '📜', title: petition.title, text: petition.text, options: [
      { id: 'apply', label: `📜 ${petition.apply}`, hint: petition.hint },
      { id: 'no', label: '🙅 Not at that price', hint: 'Stay who you are' },
    ], data: { odds: petition.odds } });
  }
  // The colour line in Britain and America, before the law.
  if (s.system === 'colourLine') {
    if (c === 'GB' && y === 1963 && once(state, 'bristol')) return void ctx.log('In Bristol, the bus company won\'t employ Black or Asian crews. Paul Stephenson\'s boycott, on the model of Montgomery, won: the colour bar on the buses ended on 28 August, the day of the March on Washington.', '🚌', 'good');
    if (c === 'GB' && y === 1958 && once(state, 'nottingHill')) { ctx.stat('stress', 8); return void ctx.log('Notting Hill: a week of Teddy boys with iron bars hunting West Indians through the streets, and the West Indians fighting back.', '🔥', 'bad'); }
    if (rng.chance(0.05) && once(state, `line${Math.floor(y / 7)}`)) {
      ctx.stat('happiness', -4);
      return void ctx.log(rng.pick(c === 'US' ? ['The ad said "experienced machinist wanted". The foreman looked at you and said the job was gone.', 'The union local took your dues and gave the overtime to the white men.', 'The bank\'s map has your street shaded red. No mortgage, whatever you earn.'] : ['The room to let was let, the landlady said, with the card still in the window.', 'The dance hall had a "members only" night whenever you came.', 'The foreman said the men wouldn\'t work under you, and gave the charge-hand job to someone else.']), '🚫', 'warn');
    }
    return;
  }
  // The colour bar, everyday.
  if (colonialHere(state) && s.system !== 'castas' && s.ceiling && rng.chance(0.04) && once(state, `bar${Math.floor(y / 6)}`)) {
    ctx.stat('happiness', -4);
    const scenes = [
      'At the station a European told the guard to have you put out of the first-class carriage. Your ticket said first class. You went.',
      'The sign on the club gate says what it always says. You walked round to the servants\' entrance with the parcel.',
      `A man ten years your junior, sent out from ${RULER_NAME[ruledBy(state)] ?? 'the mother country'}, was made your superior. Nobody thought to explain.`,
      'The hotel was full, the clerk said, with the key rack behind him full of keys.',
    ];
    return void ctx.log(rng.pick(scenes), '🚫', 'warn');
  }
  // The tribute.
  if ((s.system === 'castas' || s.system === 'tribute') && g === 'native' && male && rng.chance(0.12) && once(state, `tribute${Math.floor(y / 5)}`)) {
    ctx.spend(Math.min(state.finances.cash, sum(state, 300)), 'The Indian tribute');
    return void ctx.log(s.system === 'castas' ? 'The corregidor\'s collector came for the tribute every Indian man owes the Crown, twice a year, in silver or in kind.' : 'The republic still collects the Indians\' "contribution", the old tribute under a new name.', '🪙', 'warn');
  }
  // The settler pass.
  if (s.system === 'settler' && g === 'native' && s.rows.some((r) => r.icon === '🪪') && rng.chance(0.06) && once(state, `kipande${Math.floor(y / 6)}`)) {
    ctx.stat('stress', 4);
    return void ctx.log(c === 'KE' ? 'An askari stopped you on the road to Nairobi and read your kipande, and your last employer\'s remarks in it, before he let you pass.' : 'A policeman demanded your situpa at the mine gate, and kept you waiting an hour in the sun.', '🪪', 'warn');
  }
  // The chicotte.
  if (s.system === 'congo' && yearNow(state) < 1959 && rng.chance(0.03) && once(state, `chicotte${Math.floor(y / 8)}`)) {
    ctx.stat('health', -6);
    return void ctx.log('Eight strokes of the chicotte, in the yard of the territorial administrator, for being late with the cotton quota.', '🩸', 'bad');
  }
  // The Protector's trust account.
  if (s.system === 'aboriginal' && state.career?.job && rng.chance(0.08) && once(state, `trust${Math.floor(y / 8)}`)) {
    return void ctx.log('You asked the Protector for some of your own wages, held "in trust". The form came back: refused. Your boss\'s cheque goes to the Board.', '💷', 'bad');
  }
}

function petitionFor(state, s) {
  const lit = state.schooling?.literate !== false && !state.schooling?.unschooled;
  const rich = ['middle', 'upper'].includes(state.people?.wealth);
  const y = yearNow(state);
  if (s.system === 'indigenat' && s.label.startsWith('Sujet') && lit) {
    return { title: 'Become a French Citizen?', text: cc(state) === 'DZ' ? 'A Muslim of Algeria can become a citizen, but only by renouncing Muslim personal status: in your family\'s eyes, renouncing Islam. Few apply, and fewer are accepted.' : 'A literate subject can petition for French citizenship: a dossier, testimonials, years of waiting on the commandant\'s word.', apply: 'Submit a dossier', hint: 'A long shot', odds: 0.12 + (rich ? 0.1 : 0) };
  }
  if (s.system === 'indigenato' && s.label === 'Indígena' && lit) return { title: 'The Assimilado Test', text: 'With Portuguese, a trade, and a European way of living, an indígena can apply to be an assimilado: a citizen\'s rights, the end of chibalo. The administrator inspects your house and your table manners.', apply: 'Apply for assimilação', hint: 'Under 1% ever were', odds: 0.25 + (rich ? 0.2 : 0) };
  if (s.system === 'congo' && y >= 1948 && lit) return { title: 'The Carte du Mérite Civique', text: 'An évolué can apply for the civic merit card (and from 1952, registration as "civilised"): a commission inspects your home to see whether you live like a European.', apply: 'Apply', hint: 'Spared the chicotte, if granted', odds: 0.3 + (rich ? 0.2 : 0) };
  if (s.system === 'indies' && s.label.startsWith('Native') && lit && y >= 1890 && y < 1942) return { title: 'Equalisation with Europeans', text: 'A Native of education can petition the Governor-General for gelijkstelling, equalisation with Europeans in law: European courts, European pay scales.', apply: 'Petition the Governor-General', hint: 'Mostly for the well-connected', odds: 0.2 + (rich ? 0.25 : 0) };
  return null;
}

function exodusPrompt(ctx, to, title, text) {
  ctx.prompt({ type: 'standing.exodus', icon: '🧳', title, text, options: [
    { id: 'go', label: `🧳 Leave for ${COUNTRIES[to]?.name ?? to}`, hint: 'Everything you can carry' },
    { id: 'stay', label: '🏠 Stay', hint: 'Your home, in a new country' },
  ], data: { to } });
}

const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const CAMPS = ['Manzanar', 'Tule Lake', 'Heart Mountain', 'Poston', 'Gila River', 'Topaz', 'Minidoka', 'Granada (Amache)', 'Rohwer', 'Jerome'];
function intern(ctx) {
  const { state } = ctx;
  const ca = cc(state) === 'CA';
  const camp = ca ? new Random(hash(state.lifeId)).pick(['Tashme', 'Slocan', 'Lemon Creek', 'New Denver', 'Greenwood']) : new Random(hash(state.lifeId)).pick(CAMPS);
  ensure(state).interned = { since: yearNow(state), camp };
  if (state.career?.job) ctx.emit('career:resign', { reason: 'Removed under Executive Order 9066' });
  const lost = Math.round(state.finances.cash * 0.3);
  if (lost > 0) ctx.spend(lost, 'Sold up in a week, at a loss, before the evacuation');
  ctx.stat('happiness', -18);
  ctx.stat('stress', 15);
  ctx.log(ca ? `The government removed every Japanese Canadian from the coast. You were sent to a camp at ${camp}; the Custodian of Enemy Property sold your family's home without asking.` : `Executive Order 9066: notices on the telephone poles, a week to sell up, one suitcase each. You were sent to a camp at ${camp}, in the desert, behind barbed wire.`, '🏚️', 'bad');
}

/* ------------------------------------------------------------------ the module */

let wired = false;
/** Where you can choose your background on the new-life form: map the choice to a group here. */
export function chooseAncestry(state, choice) {
  const c = birthCountry(state);
  const p = POP[c] ?? {};
  const pick = {
    white: 'white', black: p.black != null ? 'black' : p.native != null && NATIVE_TONE[c] === AFRICA ? 'native' : 'black',
    asian: p.chinese != null && (p.indian == null || p.chinese > p.indian) ? 'chinese' : p.indian != null ? 'indian' : p.japanese != null ? 'japanese' : 'chinese',
    indigenous: p.indigenous != null ? 'indigenous' : p.native != null ? 'native' : 'indigenous',
    mixed: 'mixed',
  }[choice];
  return pick ?? null;
}

/**
 * The family you are born into, as the law of the day left it: under a land act, a pass law or a
 * colour bar few families were rich and most were poor; a settler's family in a colony seldom was.
 * Only the drawn odds move; a background picked in the sandbox stays as picked.
 */
function birthWealth(state) {
  const p = state.people;
  if (!p?.generated || (state.character.age ?? 0) > 0 || typeof knob(state, 'wealth') === 'object') return;
  const rng = new Random([...`${keyOf(state)}:wealth`].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7));
  let st = null;
  try { st = standingOf(state); } catch { return; }
  const barred = st && ((st.pay ?? 1) < 1 || st.ceiling);
  if (barred) {
    if (p.wealth === 'upper' && rng.chance(0.85)) p.wealth = rng.chance(0.6) ? 'middle' : 'low';
    else if (p.wealth === 'middle' && rng.chance(0.55)) p.wealth = 'low';
  } else if (colonialHere(state) && groupHere(state) === 'white' && p.wealth === 'low' && rng.chance(0.6)) p.wealth = 'middle';
}

function initAncestry(state) {
  const ch = state.character;
  if ((ch.age ?? 0) > 0 || GROUPS.includes(ch.ancestry)) return;
  // A background chosen on the form (or drawn by where you're born).
  const chosen = ch.ancestryChoice;
  delete ch.ancestryChoice;
  if (chosen === 'jewish') {
    const c = state.community;
    if (c && TRADITIONS[c.upbringing]?.group !== 'Jewish') {
      c.upbringing = 'orthodoxJewish';
      if (c.faith) c.faith.traditionId = 'orthodoxJewish';
    }
    ch.ancestry = 'white';
  } else {
    const g = chooseAncestry(state, chosen);
    if (g) {
      ch.ancestry = g;
      if (!ch.skinTone) ch.skinTone = toneForGroup(g, birthCountry(state), keyOf(state));
    }
    // Otherwise it follows from birthplace and tone (people/Ancestry.js), worked out when asked.
  }
}

export const StandingModule = {
  id: 'standing',
  order: 14.5,
  init(state) {
    initAncestry(state);
    birthWealth(state);
  },
  setup() {
    // Once, however many engines are made: the hooks are the game's own lists.
    if (wired) return;
    wired = true;
    setGroupOf(groupHere);
    addEraWorkRule(standingWorkBlock);
    PROMO_FACTORS.push(standingPromo);
    addLevelGate(standingTopGate);
    PAY_RATES.push(standingPay);
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    // Internment took whole families, children too.
    const c = cc(state);
    if (groupHere(state) === 'japanese' && !state.standing?.interned && ((c === 'US' && WEST_COAST.includes(stateIdOf(state))) || (c === 'CA' && stateIdOf(state) === 'BC')) && yearNow(state) >= 1942 && yearNow(state) < 1945) return void intern(ctx);
    const camp = state.standing?.interned;
    if (camp && !camp.released && yearNow(state) >= (c === 'CA' ? 1949 : 1945)) {
      camp.released = yearNow(state);
      return void ctx.log(`Released from ${camp.camp} with $25 and a train ticket. The farm, the shop and the house are gone.`, '🚉', 'warn');
    }
    if (state.character.age < 16) return void childhood(ctx, rng);
    adulthood(ctx, rng);
  },
  resolvers: {
    pass(ctx, data, optionId) {
      const rng = rngOf(ctx.state, 1);
      ctx.stat('stress', 4);
      if (optionId === 'show') {
        if (rng.chance(0.15)) { ctx.stat('stress', 6); return ctx.log('Your pass was "not in order": the right stamp missing. A night in the cells and a fine, and you were endorsed out: 72 hours to leave the town.', '🪪', 'bad'); }
        return ctx.log('He turned your pass over, read your employer\'s signature twice, and handed it back without a word.', '🪪', 'info');
      }
      if (rng.chance(0.5)) { ctx.spend(Math.min(ctx.state.finances.cash, sum(ctx.state, 150)), 'A pass-law fine'); return ctx.log('They caught you at the corner. A night in the cells, ten minutes before a magistrate, and a fine. A hundred thousand people a year go through the pass courts.', '🚓', 'bad'); }
      return ctx.log('You were gone into the crowd before they looked up.', '🏃', 'warn');
    },
    indigenat(ctx, data, optionId) {
      if (optionId === 'pay') { ctx.spend(Math.min(ctx.state.finances.cash, sum(ctx.state, 400)), 'An indigénat fine'); return ctx.log('You paid the fine. The commandant didn\'t look up.', '💰', 'info'); }
      ctx.stat('stress', 8);
      ctx.stat('health', -3);
      return ctx.log('Fifteen days in the cells at the post, without a hearing, then sent home.', '⛓️', 'bad');
    },
    petition(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'apply') return ctx.log('You didn\'t apply.', '📜', 'info');
      if (rngOf(state, 2).chance(data.odds ?? 0.15)) {
        ensure(state).naturalised = yearNow(state);
        ctx.stat('happiness', 6);
        return ctx.log(`Your petition was granted: ${standingOf(state)?.label ?? 'a new status'}. Some at home call it betrayal; some ask you to write their letters.`, '📜', 'milestone');
      }
      ctx.stat('happiness', -4);
      return ctx.log('Two years later, a single line: your application was "not favourably received".', '📜', 'bad');
    },
    loyalty(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'yes') return ctx.log(state.character.gender !== 'female' && state.character.age <= 38 ? 'Yes and yes. The 442nd Regimental Combat Team is recruiting in the camps: "Go for broke".' : 'Yes and yes. You stayed in the camp, loyal on paper, behind the same wire.', '✅', 'info');
      ensure(state).interned.camp = 'Tule Lake';
      ctx.stat('stress', 6);
      return ctx.log('No and no. You were moved to Tule Lake, the segregation centre for the "disloyal".', '✖️', 'warn');
    },
    emigrate(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed. The letters from America come with photographs and, sometimes, dollars.', '🕯️', 'info');
      return goTo(ctx, optionId, optionId === 'US' ? 'You crossed in steerage and came through Ellis Island, your name spelled however the clerk heard it.' : 'You landed at the London docks with a bundle and an address in Whitechapel.');
    },
    refusenik(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'apply') return ctx.log('You stayed, and stayed quiet.', '🤐', 'info');
      const y = yearNow(state);
      if (rngOf(state, 3).chance(y >= 1987 ? 0.8 : y < 1980 ? 0.45 : 0.15)) return goTo(ctx, 'IL', 'OVIR granted the exit visa. You gave up your citizenship and your flat, and flew to Vienna, then Tel Aviv.');
      ensure(state).refusenik = y;
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Dismissed after applying to emigrate' });
      ctx.stat('stress', 12);
      return ctx.log('Refused: "state secrets", they said. You lost your job the next week. You are a refusenik now, and the KGB knows your friends.', '✡️', 'bad');
    },
    exodus(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed. The streets have new names now.', '🏠', 'info');
      return goTo(ctx, data.to, data.to === 'FR' ? 'You left with two suitcases for Marseille, a pied-noir in a France you had never lived in.' : 'You flew to Lisbon with what you could carry: a retornado, in a country that didn\'t want you.');
    },
    expelled(ctx, data, optionId) {
      return goTo(ctx, optionId, optionId === 'GB' ? 'You flew to Stansted and spent the winter in a resettlement camp, then found a corner shop in Leicester.' : 'You flew to Canada with one suitcase, and started again.');
    },
  },
};

function goTo(ctx, to, reason) {
  if (!COUNTRIES[to]) return ctx.log(reason, '🧳', 'info');
  try { return arrive(ctx, to, { visa: 'resident', reason }); } catch { return ctx.log(reason, '🧳', 'info'); }
}
