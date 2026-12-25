/**
 * Sport history as a competitor met it: which Games were held, where, and whether your country
 * (and you) could go; how drugs were taken and tested in each era; and the colour lines that kept
 * people out. Shared by life/Hobbies.js (sport as a pursuit), career/Sport.js (the national team)
 * and sport/SportHistory.js (the yearly events).
 *
 *   Games       Summer hosts from Athens 1896, Winter from Chamonix 1924, Paralympics from Rome
 *               1960; 1916, 1940 and 1944 cancelled; Tokyo 2020 held in 2021.
 *   Who went    the boycotts (1956, 1964, 1976, 1980, 1984, 1988), the exclusions (Germany 1920,
 *               1924 and 1948, Japan 1948, South Africa 1964–88, Rhodesia, Taliban Afghanistan),
 *               the Soviet Union's absence until 1952, the PRC's until 1980/84, and Russia's
 *               neutral years after the 2015–16 doping scandal.
 *   Doping      no rules, then rules without tests, then tests from 1968; steroids tested from
 *               1976, out-of-competition testing from 1989, WADA from 1999, the biological
 *               passport and stored samples; bans of two years, then four from 2015.
 *   Colour      apartheid sport in South Africa, its international isolation, and the Jim Crow
 *               South's whites-only championships.
 *
 * Keep this a near-leaf: no game systems with yearly logic are imported.
 */
import { yearNow, cityStateOfDay } from '../world/Eras.js';
import { africanDescent, groupHere } from '../people/Ancestry.js';
import { stateIdOf } from '../life/Regions.js';

export const SUMMER = {
  1896: 'Athens', 1900: 'Paris', 1904: 'St. Louis', 1908: 'London', 1912: 'Stockholm', 1920: 'Antwerp', 1924: 'Paris', 1928: 'Amsterdam', 1932: 'Los Angeles', 1936: 'Berlin',
  1948: 'London', 1952: 'Helsinki', 1956: 'Melbourne', 1960: 'Rome', 1964: 'Tokyo', 1968: 'Mexico City', 1972: 'Munich', 1976: 'Montreal', 1980: 'Moscow', 1984: 'Los Angeles',
  1988: 'Seoul', 1992: 'Barcelona', 1996: 'Atlanta', 2000: 'Sydney', 2004: 'Athens', 2008: 'Beijing', 2012: 'London', 2016: 'Rio de Janeiro', 2021: 'Tokyo', 2024: 'Paris', 2028: 'Los Angeles', 2032: 'Brisbane',
};
export const WINTER = {
  1924: 'Chamonix', 1928: 'St. Moritz', 1932: 'Lake Placid', 1936: 'Garmisch-Partenkirchen', 1948: 'St. Moritz', 1952: 'Oslo', 1956: "Cortina d'Ampezzo", 1960: 'Squaw Valley',
  1964: 'Innsbruck', 1968: 'Grenoble', 1972: 'Sapporo', 1976: 'Innsbruck', 1980: 'Lake Placid', 1984: 'Sarajevo', 1988: 'Calgary', 1992: 'Albertville', 1994: 'Lillehammer',
  1998: 'Nagano', 2002: 'Salt Lake City', 2006: 'Turin', 2010: 'Vancouver', 2014: 'Sochi', 2018: 'Pyeongchang', 2022: 'Beijing', 2026: 'Milan and Cortina', 2030: 'the French Alps',
};
/** The Paralympic Games (from 1960; before them, the Stoke Mandeville Games from 1948). */
export const PARALYMPICS = {
  1960: 'Rome', 1964: 'Tokyo', 1968: 'Tel Aviv', 1972: 'Heidelberg', 1976: 'Toronto', 1980: 'Arnhem', 1984: 'Stoke Mandeville and New York', 1988: 'Seoul', 1992: 'Barcelona',
  1996: 'Atlanta', 2000: 'Sydney', 2004: 'Athens', 2008: 'Beijing', 2012: 'London', 2016: 'Rio de Janeiro', 2021: 'Tokyo', 2024: 'Paris', 2028: 'Los Angeles', 2032: 'Brisbane',
};
export const CANCELLED = {
  1916: 'The 1916 Games, awarded to Berlin, were cancelled: the war.',
  1940: 'The 1940 Games (Tokyo, then Helsinki) were cancelled: the war.',
  1944: 'The 1944 London Games were cancelled: the war.',
  2020: 'The Tokyo Games were postponed a year by the pandemic.',
};
const W_CANCELLED = { 1940: 'The 1940 Winter Games were cancelled: the war.', 1944: "The 1944 Winter Games at Cortina d'Ampezzo were cancelled: the war." };

/** The Jim Crow South (as world/History.js's jimCrowHere; copied here to keep this file a near-leaf). */
const JIM_CROW = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA', 'OK', 'KY'];
export const jimCrowSport = (state) => Boolean(state.era) && cc(state) === 'US' && !state.era?.events?.civilRights && yearNow(state) < 1965
  && JIM_CROW.includes(stateIdOf(state)) && africanDescent(state);
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'UZ', 'GE', 'AM', 'AZ', 'KG', 'TJ', 'TM', 'MD'];
const BALTIC = ['EE', 'LV', 'LT'];
const cc = (state) => state.character?.countryId ?? 'US';
/** East Germany: a city on the GDR side of the inner border (1949–90). */
export const inGDR = (state) => cc(state) === 'DE' && /East Germany/.test(cityStateOfDay(state, state.character?.regionId)?.name ?? '');
/** The team you'd march with: the Soviet Union, East Germany, or your own country. */
export function teamOf(state, y = yearNow(state)) {
  const c = cc(state);
  if ((SOVIET.includes(c) && y >= 1922 && y < 1992) || (BALTIC.includes(c) && y >= 1940 && y < 1991)) return 'SU';
  if (y >= 1949 && y < 1991 && inGDR(state)) return 'GDR';
  return c;
}

/**
 * Summer boycotts: [[teams, why], …]. The 1976 walk-out was over a New Zealand rugby tour of
 * South Africa. Lists hold the countries the game knows that are well attested.
 */
const BOYCOTTS = {
  1956: [[['NL', 'ES', 'CH'], 'over the Soviet invasion of Hungary'], [['EG', 'IQ', 'LB'], 'over the Suez invasion']],
  1964: [[['ID', 'KP'], 'after the row over the GANEFO games']],
  1976: [[['DZ', 'CM', 'CF', 'TD', 'CG', 'EG', 'ET', 'GA', 'GM', 'GH', 'GY', 'IQ', 'KE', 'LS', 'LY', 'MG', 'MW', 'ML', 'MU', 'MA', 'NE', 'NG', 'SD', 'SZ', 'TZ', 'TG', 'TN', 'UG', 'BF', 'CD', 'ZM'], "over New Zealand's rugby tour of apartheid South Africa"]],
  1980: [[['US', 'CA', 'JP', 'KR', 'DE', 'CN', 'KE', 'AR', 'TR', 'PK', 'NO', 'IL', 'EG', 'MA', 'TN', 'PH', 'ID', 'MY', 'SG', 'TH', 'SA', 'IR', 'CL', 'BO', 'PY', 'HN', 'SV', 'GH', 'LR', 'SO', 'SD', 'CD', 'HK'], 'over the Soviet invasion of Afghanistan']],
  1984: [[['SU', 'GDR', 'PL', 'HU', 'BG', 'CZ', 'SK', 'CU', 'MN', 'VN', 'LA', 'AF', 'ET', 'KP', 'YE', 'AO', 'IR', 'LY'], 'in the Eastern bloc\'s reply to 1980']],
  1988: [[['KP', 'CU', 'ET', 'NI'], 'in solidarity with North Korea']],
};
const boycottOf = (team, y) => (BOYCOTTS[y] ?? []).find(([who]) => who.includes(team)) ?? null;
/** In 1980 these went to Moscow against their governments' wishes, under the Olympic flag. */
const OLYMPIC_FLAG_1980 = ['GB', 'AU', 'FR', 'IT', 'ES', 'NL', 'BE', 'DK', 'IE', 'LU', 'PT', 'CH', 'SM', 'AD', 'PR', 'NZ'];

/** Why your country isn't at these Games (summer unless `winter`), or null. */
function exclusion(state, team, y, winter) {
  const prc = team === 'CN' && y >= 1949;
  if (team === 'DE' && (winter ? [1924, 1948] : [1920, 1924, 1948]).includes(y)) return `Germany was not invited to the ${y} Games${y === 1948 ? ' after the war' : ' after the Great War'}.`;
  if (['AT', 'HU', 'BG', 'TR'].includes(team) && y === 1920 && !winter) return "The defeated Central Powers weren't invited to Antwerp in 1920.";
  if (team === 'JP' && y === 1948) return 'Japan was not invited to the 1948 Games after the war.';
  if (team === 'SU' && y < (winter ? 1956 : 1952)) return 'The Soviet Union stays out of the "bourgeois" Olympics.';
  if (cc(state) === 'RU' && y >= 1917 && y < 1922) return "There's no Russian Olympic team in the revolution and civil war.";
  if (team === 'GDR' && y === 1952) return 'The IOC does not recognise East Germany; only West Germany went to Helsinki.';
  if (team === 'ZA' && y >= 1964 && y <= 1988) return 'South Africa is barred from the Olympics over apartheid (expelled from the IOC in 1970).';
  if (team === 'ZW' && [1968, 1972, 1976].includes(y) && !winter) return 'Rhodesia, under white-minority rule, is kept out of the Games.';
  if (team === 'AF' && y === 2000) return "The IOC has suspended the Taliban's Afghanistan.";
  if (prc && !winter && y >= 1956 && y <= 1976) return 'The People\'s Republic has left the Olympic movement over Taiwan.';
  if (prc && winter && y < 1980) return 'The People\'s Republic has never sent a team to the Winter Games.';
  if (team === 'TW' && (y === 1976 || y === 1980)) return y === 1976 ? 'Taiwan withdrew: Canada would not let it compete as the "Republic of China".' : 'Taiwan stayed away rather than compete as anything but the "Republic of China".';
  if (team === 'KP' && !winter && (y < 1972 || y === 2021)) return y === 2021 ? 'North Korea stayed away from Tokyo, citing the pandemic.' : "North Korea hasn't yet sent a team to the Summer Games.";
  if (team === 'AL' && !winter && y >= 1976 && y <= 1988) return "Hoxha's Albania stays away from the Games.";
  return null;
}

const TEAM_SPORTS = ['football', 'rugby', 'basketball', 'iceHockey', 'baseball', 'cricket'];
const ATHLETICS = ['running', 'athletics'];
/**
 * The Games due this year, as { year, city, label, winter, bar, note }: `bar` is why you can't go,
 * `note` how you went (the Olympic flag, the Unified Team, as a neutral). null when no Games are
 * due. `sport` is a pursuit or discipline id.
 */
export function gamesFor(state, { winter = false, sport = null, y = yearNow(state) } = {}) {
  const cancelled = winter ? W_CANCELLED[y] : CANCELLED[y];
  if (cancelled) return { year: y, city: null, label: `${y}`, winter, bar: cancelled, note: null };
  // Games beyond the last host chosen: every four years, host not yet named.
  const future = winter ? y > 2030 && y % 4 === 2 : y > 2032 && y % 4 === 0;
  const city = (winter ? WINTER : SUMMER)[y] ?? (future ? (winter ? 'the Winter Games' : 'the Summer Games') : null);
  if (!city) return null;
  const label = y === 2021 ? 'Tokyo 2020 (held in 2021)' : future ? `the ${y} ${winter ? 'Winter' : 'Summer'} Games` : `${city} ${y}`;
  const team = teamOf(state, y);
  const c = cc(state);
  const g = { year: y, city, label, winter, bar: null, note: null };
  const boy = winter ? null : boycottOf(team, y);
  if (boy) g.bar = `Your country boycotted the ${label} Games ${boy[1]}.`;
  g.bar ??= exclusion(state, team, y, winter);
  if (g.bar) return g;
  // Russia after the doping scandal (2015–16): barred, then neutral; then the war in Ukraine.
  if (c === 'RU') {
    if (y === 2016 && ATHLETICS.includes(sport)) g.bar = 'The IAAF has suspended Russia over state-sponsored doping: no Russian track team in Rio.';
    else if (y === 2018) g.note = 'You competed as an "Olympic Athlete from Russia": no flag, no anthem.';
    else if (y === 2021 || y === 2022) g.note = 'Russia was banned; you competed for "ROC", the Russian Olympic Committee, to Tchaikovsky instead of the anthem.';
    else if (y >= 2024) { if (TEAM_SPORTS.includes(sport)) g.bar = 'Russia is banned over the invasion of Ukraine: no Russian teams.'; else g.note = 'You competed as an Individual Neutral Athlete: vetted, no flag, no anthem.'; }
  }
  if (c === 'BY' && y >= 2024) { if (TEAM_SPORTS.includes(sport)) g.bar = 'Belarus is banned over the invasion of Ukraine: no Belarusian teams.'; else g.note = 'You competed as an Individual Neutral Athlete.'; }
  if (['RS', 'ME'].includes(c) && y === 1992 && !winter) { if (TEAM_SPORTS.includes(sport)) g.bar = 'UN sanctions: Yugoslav teams are barred from Barcelona.'; else g.note = 'Under UN sanctions you competed as an "Independent Olympic Participant".'; }
  if (g.bar) return g;
  if (y === 1992 && SOVIET.includes(c)) g.note = 'The Soviet Union was gone: you marched with the Unified Team under the Olympic flag.';
  if ((team === 'DE' || team === 'GDR') && y >= 1956 && y <= 1964) g.note = 'East and West marched together as the United Team of Germany, to Beethoven\'s "Ode to Joy".';
  if (y === 1980 && !winter && OLYMPIC_FLAG_1980.includes(c)) g.note = 'Your government wanted a boycott; your Olympic committee went anyway, marching under the Olympic flag.';
  if (team === 'TW' && y >= 1984) g.note = 'You competed as "Chinese Taipei", under your committee\'s flag, not your country\'s.';
  return g;
}

/** The Paralympic Games due this year, or null (no boycotts; the Soviet Union first came in 1988). */
export function paraGamesFor(state, y = yearNow(state)) {
  if (y === 2020) return { year: y, city: null, bar: 'The Tokyo Paralympics were postponed a year by the pandemic.' };
  const city = PARALYMPICS[y];
  if (!city) return null;
  let bar = null;
  if (teamOf(state, y) === 'SU' && y < 1988) bar = 'The Soviet Union says it has no invalids to send.';
  // Approximation: South Africa went to the Paralympics until 1976 and was excluded from 1980 to 1988.
  if (cc(state) === 'ZA' && y >= 1980 && y <= 1988) bar = 'South Africa is excluded over apartheid.';
  if (cc(state) === 'RU' && y === 2016) bar = 'The IPC has banned Russia over state-sponsored doping.';
  return { year: y, city, bar };
}

/**
 * Doping by era. `caught` is the yearly chance a doper at the top is caught; `ban` years. Before
 * 1968 there were no tests at the Games (the IAAF banned doping in 1928 but could not test).
 * Approximation: one ban length per era (in the early 1990s athletics briefly gave four years).
 */
export const DOPING_ERAS = [
  { from: 0, drug: 'strychnine and brandy', offer: 'An old trainer swears by a few drops of strychnine in brandy before a big race.', caught: 0, ban: 0, health: 0.04, tests: 'No rules against it, and no tests.' },
  { from: 1930, drug: 'Benzedrine', offer: 'A trainer passes round Benzedrine tablets: pep pills, the same the bomber crews get.', caught: 0, ban: 0, health: 0.04, tests: 'Doping is banned on paper, but nobody tests.' },
  { from: 1955, drug: 'amphetamines', offer: 'There are amphetamines in the changing room, and everyone knows who takes them.', caught: 0, ban: 0, health: 0.05, tests: 'No tests at the Games yet; men have died on amphetamines in races.' },
  { from: 1968, drug: 'anabolic steroids', offer: 'A doctor at the training camp offers a course of anabolic steroids. The tests can only find stimulants.', caught: 0.02, ban: 2, health: 0.03, tests: 'Tests for stimulants since 1968; steroids can\'t be detected yet.' },
  { from: 1976, drug: 'anabolic steroids', offer: 'A coach offers steroids, timed to clear your system before the competition tests.', caught: 0.06, ban: 2, health: 0.03, tests: 'Steroids are tested for, but only at competitions: users stop in time.' },
  { from: 1989, drug: 'EPO', offer: 'A team doctor offers EPO: it thickens the blood, and no test can find it.', caught: 0.08, ban: 2, health: 0.04, tests: 'Out-of-competition testing has begun, but EPO is invisible to it.' },
  { from: 2000, drug: 'designer steroids and EPO microdoses', offer: 'A nutritionist offers "the clear": a designer steroid no lab has a test for.', caught: 0.15, ban: 2, health: 0.02, tests: 'WADA, an EPO test, and samples frozen for re-testing.' },
  { from: 2009, drug: 'microdoses and blood transfusions', offer: 'Your doctor proposes microdoses timed to stay under the biological passport\'s radar.', caught: 0.2, ban: 2, health: 0.02, tests: 'The biological passport tracks your blood over years; samples are kept and re-tested.' },
  { from: 2015, drug: 'microdoses and new compounds', offer: 'Someone from a clinic offers a compound so new it isn\'t on the banned list yet.', caught: 0.22, ban: 4, health: 0.02, tests: 'A four-year ban for a first serious offence; samples re-tested for ten years.' },
];
export const dopingEra = (y) => DOPING_ERAS.filter((e) => y >= e.from).at(-1);
/** The yearly chance a doping athlete is caught: none inside a state programme that tests its own first. */
export function catchChance(state) {
  const y = yearNow(state);
  const p = state.sportHistory?.programme;
  if (p === 'gdr' && y < 1990) return 0;
  if (p === 'russia' && y < 2016) return 0;
  return dopingEra(y).caught;
}
export const banYears = (state) => Math.max(2, dopingEra(yearNow(state)).ban);

/** South Africa: whites-only national teams until unity (1991–92), and the isolation of those teams. */
const ISOLATED = { cricket: [1971, 1991], rugby: [1985, 1992], football: [1961, 1992], tennis: [1970, 1992], running: [1966, 1992], athletics: [1966, 1992] };
export function apartheidBar(state, sport, honourId) {
  const y = yearNow(state);
  if (cc(state) !== 'ZA' || y >= 1992 || !['cap', 'olympics'].includes(honourId)) return null;
  // Approximation: national sides were white from the first tours (1888–94) until unity, under law from 1948.
  if (groupHere(state) !== 'white' && y >= 1888) return 'South Africa\'s national sides are for whites only.';
  const iso = ISOLATED[sport] ?? [1964, 1992];
  if (honourId === 'cap' && y >= iso[0] && y < iso[1]) return 'South Africa is isolated from international sport over apartheid: no Tests, no tours.';
  return null;
}

/**
 * Why a pursuit's honour is out of reach this year (life/Hobbies.js), or null: a ban, being declared
 * a professional in amateur days, the Games' politics, apartheid, the Jim Crow South.
 */
export function sportBarred(state, id, hon, h = state.hobbies?.[id]) {
  const y = yearNow(state);
  if (h?.banUntil && h.banUntil > state.character.age) return `You're serving a ban until age ${h.banUntil}.`;
  if (h?.declaredPro && ['cap', 'olympics'].includes(hon.id)) return 'Declared a professional, you are barred from amateur competition.';
  if (hon.olympic) {
    const g = gamesFor(state, { winter: hon.winter, sport: id });
    if (g?.bar) return g.bar;
    if (state.sportHistory?.dropped === y) return 'You were left out of the team.';
  }
  const ap = apartheidBar(state, id, hon.id);
  if (ap) return ap;
  if (hon.id === 'county' && jimCrowSport(state)) return 'The state championships are for whites only.';
  if (hon.id === 'cap' && cc(state) === 'US' && id === 'cycling' && africanDescent(state) && y >= 1894 && y < 1900) return 'The League of American Wheelmen has barred Black riders.';
  return null;
}
