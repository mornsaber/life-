/**
 * Disability sport, as an athlete met it: who you could compete as, in which sports, at which
 * Games, under which classification, and in which year. Shared by sport/ParaSport.js (the
 * yearly career) and ui/views/ParaSportCard.js. A near-leaf: no game systems with yearly logic.
 *
 *   Groups      wheelchair users (spinal injury, polio, war; the Stoke Mandeville athletes),
 *               cerebral palsy and other impairments from birth (in the Games from Arnhem 1980),
 *               blind and partially sighted (Toronto 1976), intellectually disabled (Atlanta
 *               1996 and Sydney 2000, then shut out 2001–2011 after the Spanish basketball
 *               scandal, back at London 2012), and deaf athletes, who never joined the
 *               Paralympics and have their own Games (Paris 1924).
 *   Games       the Stoke Mandeville Games (1948; international 1952), the Paralympics (Rome
 *               1960, the name official from Seoul 1988, the first in the Olympic venues), the
 *               Winter Paralympics (Örnsköldsvik 1976), the International Silent Games / World
 *               Games for the Deaf / Deaflympics, the Special Olympics World Games (Chicago
 *               1968), and the Invictus Games for wounded service people (London 2014).
 *   Classes     medical classes by spinal lesion (to 1976), by disability group (1976–91),
 *               functional classes (Barcelona 1992), the IPC Classification Code (2007).
 */
import { yearNow } from '../world/Eras.js';
import { paraGamesFor, teamOf } from './SportGates.js';
import { activeConditions } from '../health/Conditions.js';

const cc = (state) => state.character?.countryId ?? 'US';

export const GROUPS = {
  wheelchair: { name: 'Wheelchair athlete', icon: '🦽' },
  cp: { name: 'Physical impairment from birth', icon: '♿' },
  blind: { name: 'Visually impaired', icon: '🦯' },
  intellectual: { name: 'Intellectual impairment', icon: '🧩' },
  deaf: { name: 'Deaf', icon: '🧏' },
};

/**
 * Which group you'd compete in, from the disability you live with (health/DisabilityLives.js's
 * state.disability) or an acquired spinal injury bad enough to disable you; null if none.
 * Approximation: everyone born with a mobility impairment is treated as the cerebral palsy group.
 */
export function paraGroup(state) {
  const d = state.disability;
  if (d?.kind === 'deaf') return 'deaf';
  if (d?.kind === 'blind') return 'blind';
  if (d?.kind === 'intellectual') return 'intellectual';
  if (d?.kind === 'mobility') return d.cause === 'birth' ? 'cp' : 'wheelchair';
  if (activeConditions(state).some((c) => c.id === 'backInjury' && (c.severity ?? 0) >= 75)) return 'wheelchair';
  return null;
}
/** A wounded veteran: disabled in war, or living with a serious service-connected injury. */
export const veteran = (state) => state.disability?.cause === 'war' || activeConditions(state).some((c) => c.serviceConnected && (c.severity ?? 0) >= 40);

/**
 * The sports. `para` is the year each group's events entered the Paralympics (summer, or the
 * winter Games for `winter` sports); `women` the year a women's event came in, for team sports;
 * `deaf` and `so` mark sports at the deaf Games and the Special Olympics; `id` the Paralympic
 * sports open to intellectually disabled athletes when they were allowed in; `long` sports you
 * can stay at the top of into your fifties.
 */
export const PARA_SPORTS = {
  athletics: { label: 'Para athletics', labels: { wheelchair: 'Wheelchair racing', blind: 'Athletics with a guide runner', deaf: 'Deaf athletics', intellectual: 'Athletics' }, icon: '🏃', para: { wheelchair: 1960, cp: 1980, blind: 1976 }, deaf: true, so: true, id: true, invictus: true },
  swimming: { label: 'Para swimming', labels: { deaf: 'Deaf swimming', intellectual: 'Swimming' }, icon: '🏊', para: { wheelchair: 1960, cp: 1980, blind: 1976 }, deaf: true, so: true, id: true, invictus: true },
  archery: { label: 'Para archery', icon: '🏹', para: { wheelchair: 1960, cp: 1980 }, invictus: true, long: true },
  tableTennis: { label: 'Para table tennis', labels: { deaf: 'Deaf table tennis', intellectual: 'Table tennis' }, icon: '🏓', para: { wheelchair: 1960, cp: 1980 }, deaf: true, id: true, long: true },
  wheelchairBasketball: { label: 'Wheelchair basketball', icon: '🏀', para: { wheelchair: 1960 }, team: true, women: 1968, invictus: true },
  sittingVolleyball: { label: 'Sitting volleyball', icon: '🏐', para: { wheelchair: 1980, cp: 1980 }, team: true, women: 2004, invictus: true },
  goalball: { label: 'Goalball', icon: '🔔', para: { blind: 1976 }, team: true, women: 1984 },
  boccia: { label: 'Boccia', icon: '🔴', para: { cp: 1984 }, long: true },
  football: { label: 'Football', labels: { deaf: 'Deaf football', intellectual: 'Football' }, icon: '⚽', para: {}, deaf: true, so: true, team: true },
  basketball: { label: 'Basketball', icon: '🏀', para: {}, so: true, team: true },
  alpineSkiing: { label: 'Para alpine skiing', labels: { wheelchair: 'Sit-skiing', blind: 'Skiing with a guide' }, icon: '⛷️', para: { wheelchair: 1984, cp: 1980, blind: 1976 }, winter: true },
  sledgeHockey: { label: 'Sledge hockey', icon: '🏒', para: { wheelchair: 1994 }, team: true, winter: true },
};
/** "Soccer" in the US and Canada. */
export const sportLabel = (state, id, group) => {
  const s = PARA_SPORTS[id];
  const l = s.labels?.[group] ?? s.label;
  return ['US', 'CA'].includes(cc(state)) ? l.replace(/Football/, 'Soccer') : l;
};

/** Winter Paralympics, from Örnsköldsvik 1976. */
export const WINTER_PARA = {
  1976: 'Örnsköldsvik', 1980: 'Geilo', 1984: 'Innsbruck', 1988: 'Innsbruck', 1992: 'Tignes-Albertville', 1994: 'Lillehammer', 1998: 'Nagano', 2002: 'Salt Lake City',
  2006: 'Turin', 2010: 'Vancouver', 2014: 'Sochi', 2018: 'Pyeongchang', 2022: 'Beijing', 2026: 'Milan and Cortina', 2030: 'the French Alps',
};
/** The deaf Games (summer). 2021's were held in May 2022 at Caxias do Sul. */
export const DEAFLYMPICS = {
  1924: 'Paris', 1928: 'Amsterdam', 1931: 'Nuremberg', 1935: 'London', 1939: 'Stockholm', 1949: 'Copenhagen', 1953: 'Brussels', 1957: 'Milan', 1961: 'Helsinki', 1965: 'Washington, D.C.',
  1969: 'Belgrade', 1973: 'Malmö', 1977: 'Bucharest', 1981: 'Cologne', 1985: 'Los Angeles', 1989: 'Christchurch', 1993: 'Sofia', 1997: 'Copenhagen', 2001: 'Rome', 2005: 'Melbourne',
  2009: 'Taipei', 2013: 'Sofia', 2017: 'Samsun', 2022: 'Caxias do Sul', 2025: 'Tokyo',
};
/** What the deaf Games were called. */
export const deafGamesName = (y) => (y < 1928 ? 'International Silent Games' : y < 1966 ? 'International Games for the Deaf' : y < 2001 ? 'World Games for the Deaf' : 'Deaflympics');
/** Special Olympics World Summer Games. */
export const SPECIAL_OLYMPICS = {
  1968: 'Chicago', 1970: 'Chicago', 1972: 'Los Angeles', 1975: 'Mount Pleasant, Michigan', 1979: 'Brockport, New York', 1983: 'Baton Rouge', 1987: 'South Bend', 1991: 'Minneapolis and St. Paul',
  1995: 'New Haven', 1999: 'Raleigh and Durham', 2003: 'Dublin', 2007: 'Shanghai', 2011: 'Athens', 2015: 'Los Angeles', 2019: 'Abu Dhabi', 2023: 'Berlin', 2027: 'Santiago',
};
/** The Invictus Games, for wounded, injured and sick service people and veterans (2020's were held in 2022). */
export const INVICTUS = { 2014: 'London', 2016: 'Orlando', 2017: 'Toronto', 2018: 'Sydney', 2022: 'The Hague', 2023: 'Düsseldorf', 2025: 'Vancouver and Whistler', 2027: 'Birmingham' };
// Approximation: the nations that sent Invictus teams most years (the list grew from 13 in 2014 to over 20).
const INVICTUS_NATIONS = ['US', 'GB', 'CA', 'AU', 'NZ', 'DE', 'FR', 'NL', 'DK', 'EE', 'IT', 'GE', 'JO', 'BE', 'PL', 'KR', 'NG', 'CO', 'IL', 'ZA', 'UA', 'AF', 'IQ'];

/** When a para-sport club near you could take you: [from, what it was]. */
export function clubOpens(state, id, group) {
  const c = cc(state);
  const s = PARA_SPORTS[id];
  if (group === 'deaf') {
    if (!s.deaf) return null;
    // Approximation: deaf sports clubs in the founding nations from 1924, the US from 1935, elsewhere after the war.
    return ['FR', 'BE', 'NL', 'GB', 'PL', 'CZ', 'HU', 'IT', 'DE', 'SE', 'DK'].includes(c) ? 1924 : c === 'US' ? 1935 : 1949;
  }
  if (group === 'intellectual') {
    // Approximation: Special Olympics programmes in the US from 1968, Canada from 1969, most other countries by the late 1970s.
    if (s.so) return c === 'US' ? 1968 : c === 'CA' ? 1969 : 1977;
    return s.id ? 1996 : null;
  }
  const debut = s.para[group];
  if (!debut) return null;
  if (group === 'wheelchair' && debut === 1960) {
    // The veterans' hospitals' wheelchair basketball (1946); the Stoke Mandeville Games (1948, international from 1952).
    if (id === 'wheelchairBasketball' && c === 'US') return 1946;
    if (c === 'GB') return 1948;
    if (c === 'NL') return 1952;
    // Approximation: elsewhere, spinal units started sports clubs through the 1950s.
    return 1956;
  }
  if (id === 'goalball' && ['DE', 'AT'].includes(c)) return 1946;
  if (id === 'sittingVolleyball' && c === 'NL') return 1956;
  if (id === 'sledgeHockey' && ['SE', 'NO'].includes(c)) return c === 'SE' ? 1961 : 1970;
  // Approximation: clubs a few years before the event entered the Games.
  return debut - 4;
}
/** The sports you could take up this year. */
export function sportsOpen(state, group = paraGroup(state)) {
  if (!group) return [];
  const y = yearNow(state);
  const female = state.character.gender === 'female';
  return Object.keys(PARA_SPORTS).filter((id) => {
    const s = PARA_SPORTS[id];
    const from = clubOpens(state, id, group);
    if (from == null || y < from) return false;
    if (group === 'intellectual' && id === 'tableTennis' && y < 2012) return false;
    // Approximation: no women's team before the women's event came into the Games (sledge hockey is mixed).
    return !(female && s.team && s.women && y < s.women);
  });
}

/** Intellectually disabled athletes at the Paralympics: Atlanta 1996, Sydney 2000, and from London 2012. */
export const idWindow = (y, id) => (id === 'basketball' ? y === 2000 : PARA_SPORTS[id]?.id && ((y >= 1996 && y <= 2000) || y >= 2012));

/** The Games this year for this athlete, as [{ kind, year, city, label, bar, note }]. */
export function eventsFor(state, p, y = yearNow(state)) {
  const out = [];
  const c = cc(state);
  const s = PARA_SPORTS[p.sport];
  const group = p.group;
  if (group === 'deaf') {
    const city = DEAFLYMPICS[y];
    if (city) {
      const name = deafGamesName(y);
      let bar = null;
      // Approximation: the Soviet Union first sent a team in 1957; Russia and Belarus were suspended from 2022.
      if (teamOf(state, y) === 'SU' && y < 1957) bar = 'The Soviet Union sends no team to the deaf Games.';
      if (['RU', 'BY'].includes(c) && y >= 2022) bar = 'Your country is suspended over the invasion of Ukraine.';
      out.push({ kind: 'deaf', year: y, city, label: `the ${name} in ${city}`, short: name, bar });
    }
    return out;
  }
  if (group === 'intellectual' && s.so && SPECIAL_OLYMPICS[y]) out.push({ kind: 'so', year: y, city: SPECIAL_OLYMPICS[y], label: `the Special Olympics World Games in ${SPECIAL_OLYMPICS[y]}`, short: 'Special Olympics World Games', bar: null });
  // Before Rome: the Stoke Mandeville Games every July (international from 1952).
  if (group === 'wheelchair' && y >= 1948 && y < 1960 && !s.winter && s.para.wheelchair) {
    if (c === 'GB' || y >= 1952) out.push({ kind: 'stoke', year: y, city: 'Stoke Mandeville', label: y < 1952 ? 'the Stoke Mandeville Games' : 'the International Stoke Mandeville Games', short: 'Stoke Mandeville Games', bar: null });
  }
  const para = paraEvent(state, p, y);
  if (para) out.push(para);
  if (veteran(state) && s.invictus && INVICTUS[y] && INVICTUS_NATIONS.includes(c) && !(c === 'AF' && y > 2018) && !(c === 'UA' && y < 2017)) {
    out.push({ kind: 'invictus', year: y, city: INVICTUS[y], label: `the Invictus Games in ${INVICTUS[y]}`, short: 'Invictus Games', bar: null });
  }
  return out;
}

/** The Paralympic (summer or winter) event this year for your sport and group, or null. */
function paraEvent(state, p, y) {
  const s = PARA_SPORTS[p.sport];
  const group = p.group;
  const c = cc(state);
  if (group === 'intellectual') { if (!idWindow(y, p.sport)) return null; } else if (!s.para[group] || y < s.para[group]) return null;
  if (s.team && s.women && state.character.gender === 'female' && y < s.women) return null;
  let city;
  let bar = null;
  let note = null;
  if (s.winter) {
    city = WINTER_PARA[y];
    if (!city) return null;
    if (teamOf(state, y) === 'SU' && y < 1988) bar = 'The Soviet Union says it has no invalids to send.';
    if (c === 'ZA' && y >= 1980 && y <= 1988) bar = 'South Africa is excluded over apartheid.';
  } else {
    const g = paraGamesFor(state, y);
    if (!g) return null;
    city = g.city;
    bar = g.bar;
    if (city && y === 1984) city = group === 'wheelchair' ? 'Stoke Mandeville' : 'New York';
  }
  if (!city) return { kind: 'para', year: y, city: null, label: `${y}`, short: 'Paralympics', bar };
  // Approximation: the People's Republic sent its first Paralympic team in 1984; North Korea in 2012.
  if (c === 'CN' && y < 1984) bar ??= 'The People\'s Republic has not yet sent a team to the Games for the disabled.';
  if (c === 'KP' && y < 2012) bar ??= 'North Korea has never sent a disabled team.';
  if (['RU', 'BY'].includes(c)) {
    if (y === 2022) bar ??= 'The IPC has barred your country over the invasion of Ukraine.';
    else if (c === 'RU' && y === 2018) note = 'You competed as a "Neutral Paralympic Athlete": no flag, no anthem.';
    else if (c === 'RU' && y === 2021) note = 'You competed for "RPC", the Russian Paralympic Committee, without the flag.';
    // Approximation: in 2024 and 2026 a few vetted athletes competed as neutrals.
    else if (y >= 2024) { if (s.team) bar ??= 'No Russian or Belarusian teams since the invasion of Ukraine.'; else note = 'You competed as a Neutral Paralympic Athlete.'; }
  }
  const label = y === 2021 ? 'the Tokyo 2020 Paralympics (held in 2021)'
    : y === 1960 ? 'the Rome Games of 1960 (officially the 9th International Stoke Mandeville Games; later counted as the first Paralympics)'
      : y === 1964 ? 'the Tokyo Games of 1964, the first to be called the "Paralympics"'
        : y < 1988 && !s.winter ? `the ${city} ${y} Games for the disabled (the "Paralympics", unofficially)`
          : `the ${city} ${y} ${s.winter ? 'Winter ' : ''}Paralympics`;
  return { kind: s.winter ? 'winter' : 'para', year: y, city, label, short: s.winter ? 'Winter Paralympics' : 'Paralympics', bar, note };
}

/** The next Games you'd aim at (for the card), or null. */
export function nextEvent(state, p, y = yearNow(state)) {
  for (let x = y; x <= y + 8; x++) {
    const e = eventsFor(state, p, x).filter((ev) => ev.kind !== 'invictus' && ev.city).at(-1);
    if (e) return e;
  }
  return null;
}

/** Your class, by the classification system of the day. */
export function classify(state, p, rng, y = yearNow(state)) {
  const { group, sport } = p;
  const pick = (list) => rng.pick(list);
  const code = y >= 2007 ? ' under the IPC Athlete Classification Code' : '';
  if (group === 'deaf') return 'a hearing loss of at least 55 decibels in the better ear; hearing aids off on the start line';
  if (group === 'intellectual') {
    if (!idWindow(y, sport) && PARA_SPORTS[sport].so) return 'a Special Olympics division, grouped by ability, age and sex so every heat is close';
    // Approximation: INAS-FID's eligibility (an IQ of 75 or below, before 18), checked properly only after Sydney.
    return y >= 2012 ? `${sport === 'swimming' ? 'S14' : sport === 'tableTennis' ? 'Class 11' : 'T20'}, after the eligibility checks brought in since Sydney` : 'INAS-FID eligible: an IQ of 75 or below, shown before the age of 18, on a form from your doctor';
  }
  if (y < 1976) return `Stoke Mandeville class ${pick(['Ia', 'Ib', 'Ic', 'II', 'III', 'IV', 'V'])}, by the level of your spinal injury`;
  if (y < 1992) {
    if (group === 'blind') return `${pick(['B1', 'B2', 'B3'])}, by how much you can see`;
    if (group === 'cp') return `CP class ${rng.int(1, 8)} (medical classification by disability group)`;
    return `class ${pick(['1A', '1B', '1C', '2', '3', '4', '5', '6'])} (medical classification by disability group)`;
  }
  const fn = {
    swimming: { wheelchair: `S${rng.int(2, 7)}`, cp: `S${rng.int(5, 10)}`, blind: `S${rng.int(11, 13)}` },
    athletics: { wheelchair: `T${rng.int(51, 54)}`, cp: `T${rng.int(33, 38)}`, blind: `T${rng.int(11, 13)}` },
    wheelchairBasketball: { wheelchair: `a ${pick(['1.0', '1.5', '2.0', '2.5', '3.0', '3.5', '4.0', '4.5'])}-point player (five on court may total no more than 14)` },
    boccia: { cp: pick(['BC1', 'BC2', 'BC3', 'BC4']) },
    goalball: { blind: `${pick(['B1', 'B2', 'B3'])}: but on court everyone wears blackout goggles` },
    tableTennis: { wheelchair: `Class ${rng.int(1, 5)} (seated)`, cp: `Class ${rng.int(6, 10)} (standing)` },
    archery: { wheelchair: pick(['W1', 'Open']), cp: 'Open' },
    sittingVolleyball: { wheelchair: 'eligible to sit on court: a lower-limb impairment', cp: 'eligible to sit on court' },
    alpineSkiing: { wheelchair: `LW${rng.int(10, 12)} (sitting)`, cp: `LW${rng.int(1, 9)} (standing)`, blind: pick(['B1', 'B2', 'B3']) },
    sledgeHockey: { wheelchair: 'one class: a lower-limb impairment' },
  }[sport]?.[group] ?? 'Open';
  return `${fn} (functional classification, by what your body can do${code ? `,${code}` : ''})`;
}
