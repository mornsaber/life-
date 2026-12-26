/**
 * Peoples inside empires and republics, and what their states did to them.
 *
 *   The Ottoman millets   Armenians, Greeks and Assyrians: dhimmi, with the jizya, until the
 *                         Tanzimat reforms (1839, 1856) made them equal on paper; the military
 *                         exemption tax (bedel); the Hamidian massacres (1894–96); the genocide of
 *                         1915–16 (deportation marches to the Syrian desert); the Greeks' labour
 *                         battalions and the 1923 population exchange.
 *   Stalin's deportations the Soviet Koreans (1937, to Kazakhstan), the Volga Germans (1941, and the
 *                         labour army), the Kalmyks (1943), the Chechens and Ingush (February 1944),
 *                         the Crimean Tatars (May 1944), the Meskhetian Turks (November 1944): special
 *                         settlement until 1956, and a return allowed in 1957 for some, 1989 for the
 *                         Tatars; the Germans' emigration to Germany from the 1970s.
 *   Latin America         after independence: the Andes' Indians under the hacienda (pongueaje,
 *                         unpaid service, until Bolivia's revolution of 1952), Guatemala's vagrancy
 *                         law (1934–44) and the scorched earth of 1981–83, the Zapatistas (1994);
 *                         Brazil's "racial democracy", the colour line nobody admitted to, until
 *                         racism became a crime (1989).
 *
 * Its own random stream. state.peoples = { seen: {}, settler }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { nationalityOf, PEOPLE_NAMES, groupHere, africanDescent, jewish } from '../people/Ancestry.js';
import { ADMISSION_HOOKS } from '../education/EducationEngine.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';
import { wageScale } from '../economy/EraEconomy.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 3889) ^ (state.character.age * 577 + 0x9e0 + salt)) >>> 0);
const ensure = (state) => (state.peoples ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key]) return false; s.seen[key] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('peoples.'));
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'UZ', 'GE', 'AM', 'AZ', 'KG', 'TJ', 'TM', 'MD'];

/** The deportations: [people, year, where from, where to, the decree, return year]. */
const DEPORTATIONS = {
  korean: { year: 1937, from: ['RU'], to: 'KZ', text: 'The Far East\'s Koreans are "unreliable" in case of war with Japan: 172,000 put on cattle trains to Kazakhstan and Uzbekistan in a month.', back: 1956 },
  german: { year: 1941, from: ['RU', 'UA'], to: 'KZ', text: 'The decree of 28 August: the Volga Germans, all of them, are "spies and saboteurs". The republic is abolished; the trains go east.', back: 1972 },
  kalmyk: { year: 1943, from: ['RU'], to: 'KZ', text: 'Operation Ulusy, 28 December: the Kalmyks accused of collaborating, deported in a day to Siberia.', back: 1957 },
  chechen: { year: 1944, from: ['RU'], to: 'KZ', text: 'Operation Lentil, 23 February, Red Army Day: soldiers at every door at dawn. Two hours to pack. Half a million Chechens and Ingush to Kazakhstan.', back: 1957 },
  crimeanTatar: { year: 1944, from: ['UA'], to: 'UZ', text: '18 May: the NKVD at the door before dawn. Fifteen minutes to leave. The whole Crimean Tatar nation, to Uzbekistan in sealed wagons. Nearly half died in the first two years.', back: 1989 },
  meskhetian: { year: 1944, from: ['GE'], to: 'UZ', text: 'November: the Meskhetian Turks of the Georgian border, deported to Central Asia while their sons were at the front.', back: 9999 },
};

/** Your people's standing, for the place-in-society card (world/Standing.js asks). */
/** Quotas on Jewish students between the wars: Hungary's numerus clausus (1920), Poland's "ghetto benches", Romania's riots, the Ivy League's quiet quotas. */
export const JEWISH_QUOTA = { HU: [1920, 1945], PL: [1923, 1939], RO: [1922, 1944], LV: [1934, 1940], US: [1922, 1960] };
const quotaNow = (state) => { const q = JEWISH_QUOTA[cc(state)]; const y = yearNow(state); return Boolean(q && y >= q[0] && y < q[1] && jewish(state)); };
ADMISSION_HOOKS.push({ boost: (state, programId) => (quotaNow(state) && ['bachelor', 'master', 'jd', 'md', 'phd'].includes(programId) ? (cc(state) === 'US' ? -0.15 : -0.3) : 0) });

export function peopleStanding(state) {
  const n = nationalityOf(state);
  const y = yearNow(state);
  const c = cc(state);
  // Between the wars: a Jew in the new nation-states of eastern Europe.
  if (jewish(state) && ['PL', 'HU', 'RO', 'LT', 'LV'].includes(c) && y >= 1919 && y < 1939) {
    return { system: 'interwar', label: 'Jewish (a national minority)', text: 'A citizen under the Minorities Treaty, and a stranger to the nationalists.', rows: [
      ...(quotaNow(state) ? [{ icon: '🎓', text: c === 'PL' && y >= 1937 ? 'The "ghetto benches": Jewish students must sit apart in lecture halls; many stand in protest.' : 'A numerus clausus limits Jewish students at the universities.', bad: true }] : []),
      ...(c === 'PL' && y >= 1936 ? [{ icon: '🛒', text: 'The boycott: "Don\'t buy from Jews", pickets outside Jewish shops; pogroms at Przytyk (1936).', bad: true }] : []),
    ], pay: 0.9, ceiling: [7, 0.7] };
  }
  // Malaysia's New Economic Policy (1971): the bumiputera, and the Chinese and Indians.
  if (c === 'MY' && y >= 1971) {
    const g = groupHere(state);
    if (g === 'chinese' || g === 'indian') return { system: 'bumiputera', label: g === 'chinese' ? 'Malaysian Chinese' : 'Malaysian Indian', text: 'A citizen, but not a bumiputera: the New Economic Policy reserves university places, civil-service posts, licences and share allocations for Malays.', rows: [
      { icon: '🎓', text: 'University quotas favour bumiputera students; many Chinese families send their children abroad.', bad: true },
      { icon: '🏛️', text: 'The civil service and the army are overwhelmingly Malay.', bad: true },
    ], ceiling: [7, 0.6] };
  }
  if (!n) return null;
  if (c === 'TR' && ['armenian', 'greek', 'assyrian'].includes(n) && y < 1923) {
    return { system: 'millet', label: `${PEOPLE_NAMES[n]} (a ${n === 'greek' ? 'Rum' : n === 'armenian' ? 'Ermeni' : 'Süryani'} millet)`, text: y < 1856 ? 'A dhimmi of the Sultan: protected, taxed (the jizya), and second.' : 'Equal on paper since the Reform Edict of 1856; in the villages, not.', rows: [
      ...(y < 1909 ? [{ icon: '💰', text: 'The bedel: a tax in place of military service.', bad: true }] : []),
    ], ceiling: [6, 0.6] };
  }
  // The Roma: registered, sterilised, schooled apart, and refused at the door, under every regime.
  if (n === 'roma') {
    const nazi = state.shoah?.camp || (y >= 1936 && y < 1945 && ['DE', 'AT', 'CZ', 'HR', 'RO', 'HU', 'SK'].includes(c));
    return {
      system: 'roma', label: nazi ? 'Roma ("Zigeuner" on the police register)' : 'Roma',
      text: nazi ? 'The racial-hygiene office has measured your family\'s skulls and taken your names. The camps are for people like you.' : y < 1990 && ['CZ', 'SK', 'HU', 'RO', 'BG', 'RS', 'MK'].includes(c) ? 'The state calls it "integrating citizens of Gypsy origin": the settlements, the special schools, the forms.' : 'Europe\'s largest minority: a door that closes when you give your name.',
      rows: [
        ...(y >= 1945 && y < 1990 && ['CZ', 'SK', 'HU', 'RO', 'BG'].includes(c) ? [{ icon: '🏫', text: 'Roma children sent to "special schools" for the mentally handicapped.', bad: true }] : []),
        ...(y >= 1971 && y < 1991 && ['CZ', 'SK'].includes(c) ? [{ icon: '🏥', text: 'Roma women sterilised, paid to consent or never asked.', bad: true }] : []),
      ],
      pay: y < 1990 ? 0.8 : 0.9, ceiling: y < 1990 ? [6, 0.6] : [7, 0.8],
    };
  }
  // The Burakumin: an outcast status (eta, hinin) under the Tokugawa; "new commoners" from 1871, and still in the registers.
  if (n === 'buraku' && c === 'JP') {
    if (y < 1871) return { system: 'buraku', label: 'Eta (an outcast status)', text: 'Outside the four classes: tanning, butchery, the execution ground. You may not enter a commoner\'s house, and live in your own hamlet.', rows: [{ icon: '🚫', text: 'Barred from shrines, schools and commoners\' villages.', bad: true }], pay: 0.6, ceiling: [3, 0.3] };
    return { system: 'buraku', label: y < 1946 ? 'Burakumin (a "new commoner" on the register)' : 'Burakumin', text: 'Equal in law since the Emancipation Edict of 1871; the family register and your address still give you away to employers and in-laws.', rows: [
      ...(y < 1976 ? [{ icon: '📜', text: 'Anyone can read your family register (koseki), and private detectives do.', bad: true }] : []),
    ], pay: y < 1970 ? 0.85 : 0.95, ceiling: y < 1970 ? [6, 0.6] : [7, 0.85] };
  }
  const st = ensure(state).settler;
  if (st && !st.freed) return { system: 'specialSettlement', label: `${PEOPLE_NAMES[n]}, a "special settler"`, text: 'On the special settlement register: report to the commandant every month; leave the district and it\'s twenty years\' hard labour.', rows: [{ icon: '🪪', text: 'No travel, no party card, no return home.', bad: true }], ceiling: [4, 0.4], pay: 0.7 };
  if (SOVIET.includes(c) && y >= 1932 && y < 1991 && ['german', 'chechen', 'crimeanTatar', 'korean', 'kalmyk', 'meskhetian'].includes(n)) {
    return { system: 'fifthLine', label: `${PEOPLE_NAMES[n]} ("the fifth line")`, text: 'Your passport\'s fifth line names your people, and the personnel department reads it.', rows: [], ceiling: [7, 0.75] };
  }
  return null;
}

/** Latin America after independence: the hacienda, the colour line nobody admitted to. */
export function americasStanding(state) {
  const c = cc(state);
  const y = yearNow(state);
  const g = groupHere(state);
  if (c === 'BR' && y > 1888 && y < 1989 && (africanDescent(state) || g === 'mixed')) {
    return { system: 'racialDemocracy', label: g === 'mixed' ? 'Pardo' : 'Preto', text: '"Racial democracy," the textbooks say: no law against you, and the good jobs, the officers\' mess and the elevator for residents still somehow white.', rows: [
      { icon: '🛗', text: 'The "service elevator" is for maids and Black visitors.', bad: true },
      ...(y >= 1951 ? [{ icon: '⚖️', text: 'The Afonso Arinos Law (1951) makes some discrimination a misdemeanour; hardly anyone is charged.', bad: false }] : []),
    ], pay: 0.8, ceiling: [5, 0.6] };
  }
  if (g === 'native' && ['BO', 'PE', 'EC', 'GT'].includes(c) && y < (c === 'BO' ? 1953 : c === 'GT' ? 1945 : 1970)) {
    return { system: 'hacienda', label: 'Indio (a colono of the hacienda)', text: c === 'GT' ? 'The vagrancy law: a hundred days\' work a year on the plantations, with your labour book stamped.' : 'Pongueaje: unpaid service in the landlord\'s house a week in four, for the right to farm your plot.', rows: [
      { icon: '🗳️', text: 'Only the literate vote.', bad: true },
    ], pay: 0.6, ceiling: [4, 0.4] };
  }
  return null;
}

function ottoman(ctx, rng) {
  const { state } = ctx;
  const n = nationalityOf(state);
  const y = yearNow(state);
  if (cc(state) !== 'TR' || !['armenian', 'greek', 'assyrian'].includes(n)) return false;
  const a = state.character.age;
  if (n === 'armenian' && y >= 1894 && y <= 1896 && once(state, 'hamidian')) {
    ctx.stat('stress', 15);
    ctx.log('The massacres of 1894–96: Kurdish irregulars and townsmen, with the Sultan\'s blessing, went through the Armenian quarters. Tens of thousands killed.', '🕯️', 'bad');
    return true;
  }
  if ((n === 'armenian' || n === 'assyrian') && y >= 1915 && y <= 1916 && once(state, 'genocide')) {
    ctx.prompt({ type: 'peoples.genocide', icon: '🕯️', title: 'The Deportation Order', text: 'The town crier read it out: all Armenians are to be "relocated" to the Syrian desert. The men of the town were taken away first and have not come back. The columns leave tomorrow.', options: [
      { id: 'hide', label: '🏚️ Hide with a Turkish or Kurdish neighbour who offered', hint: 'If they keep their word' },
      { id: 'flee', label: '🏔️ Flee over the mountains to the Russian lines', hint: 'Hundreds of miles, in winter' },
      { id: 'go', label: '🚶 Go with the column', hint: 'Few came back', tone: 'danger' },
    ], data: { a } });
    return true;
  }
  if (n === 'greek' && y === 1923 && once(state, 'exchange')) {
    ctx.log('The population exchange under the Treaty of Lausanne: as an Orthodox Christian you are "Greek", whatever language you speak. You left on a ship for a Greece you had never seen.', '🚢', 'bad');
    try { arrive(ctx, 'GR', { visa: 'resident', reason: 'the population exchange of 1923' }); } catch { /* the move's own rules */ }
    return true;
  }
  if (n === 'greek' && y >= 1914 && y <= 1918 && state.character.gender !== 'female' && a >= 18 && a <= 45 && rng.chance(0.3) && once(state, 'amele')) {
    ctx.stat('health', -12);
    ctx.log('Called up to the amele taburları, the labour battalions: roads and quarries in the interior, on half rations. Many didn\'t come back.', '⛏️', 'bad');
    return true;
  }
  return false;
}

function soviet(ctx, rng) {
  const { state } = ctx;
  const n = nationalityOf(state);
  const y = yearNow(state);
  const d = DEPORTATIONS[n];
  const s = ensure(state);
  if (!d) return false;
  // The deportation, from the homeland in that year.
  if (y === d.year && d.from.includes(cc(state)) && !s.settler && once(state, 'deported')) {
    s.settler = { since: y, people: n };
    ctx.stat('happiness', -20);
    ctx.stat('health', -10);
    ctx.stat('stress', 20);
    if (state.career?.job) ctx.emit('career:resign', { reason: 'Deported as a "punished people"' });
    ctx.log(d.text, '🚂', 'bad');
    try { arrive(ctx, d.to, { visa: 'resident', reason: 'deportation' }); } catch { /* the move's own rules */ }
    if (n === 'german' && state.character.age >= 16 && state.character.age <= 55) ctx.log('Then the trudarmiya, the labour army: a camp behind wire, felling timber and digging mines, until 1946.', '⛏️', 'bad');
    return true;
  }
  // Released from the special settlement register (1955–56), but not home.
  if (s.settler && !s.settler.freed && y >= 1956) {
    s.settler.freed = y;
    ctx.log('The special settlement register was abolished. You are free to move, though not to reclaim your house, and not, yet, to go home.', '🪪', 'warn');
    return true;
  }
  if (s.settler && y >= d.back && y <= d.back + 3 && !s.seen.home && !pending(state)) {
    s.seen.home = y;
    ctx.prompt({ type: 'peoples.return', icon: '🏡', title: n === 'german' ? 'To Germany?' : 'Going Home', text: n === 'german' ? 'Soviet Germans may now apply to "return" to West Germany as Aussiedler: a passport, a language course, a German pension.' : `Your people may go home now. Strangers live in your village; the gravestones have been used for roads.`, options: [
      { id: 'go', label: n === 'german' ? '🇩🇪 Apply to leave for Germany' : '🏡 Go home', hint: 'Start again, again' },
      { id: 'stay', label: '🏠 Stay where your life is now', hint: 'Exile has become home' },
    ], data: { to: n === 'german' ? 'DE' : n === 'crimeanTatar' ? 'UA' : n === 'meskhetian' ? 'GE' : 'RU' } });
    return true;
  }
  return false;
}

function americas(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const g = groupHere(state);
  if (g !== 'native' && c !== 'BR') return false;
  if (c === 'BO' && y === 1952 && once(state, 'bo1952')) { ctx.stat('happiness', 8); ctx.log('The revolution of 1952: the vote for everyone, the mines nationalised, and next year the land reform: the hacienda\'s land to those who work it, and the end of pongueaje.', '✊', 'good'); return true; }
  if (c === 'GT' && y >= 1981 && y <= 1983 && g === 'native' && once(state, 'gt1981')) { ctx.stat('stress', 18); ctx.log('The army\'s scorched-earth campaign in the highlands: villages burned, hundreds of massacres. A truth commission later called it genocide against the Maya.', '🔥', 'bad'); return true; }
  if (c === 'MX' && y === 1994 && g === 'native' && once(state, 'ezln')) { ctx.log('1 January: the Zapatistas, masked Maya farmers, took San Cristóbal on the day NAFTA began. "¡Ya basta!"', '✊', 'info'); return true; }
  if (c === 'BR' && (africanDescent(state) || g === 'mixed') && y < 1989 && rng.chance(0.04) && once(state, `br${Math.floor(y / 8)}`)) {
    ctx.stat('happiness', -4);
    ctx.log(rng.pick(['The doorman pointed you to the service elevator.', 'The job advert said "boa aparência", good appearance. Everyone knew what it meant.', 'The police stopped you, again, on your own street.']), '🚫', 'warn');
    return true;
  }
  return false;
}

export const PeoplesModule = {
  id: 'peoples',
  order: 14.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    if (ottoman(ctx, rng) || soviet(ctx, rng)) return;
    if (state.character.age >= 16) americas(ctx, rng);
  },
  resolvers: {
    genocide(ctx, data, optionId) {
      const rng = rngOf(ctx.state, 1);
      const live = { hide: 0.55, flee: 0.4, go: 0.12 }[optionId] ?? 0.2;
      if (!rng.chance(live)) return ctx.die(optionId === 'go' ? 'Killed on the deportation march to Deir ez-Zor' : 'Murdered in the Armenian genocide');
      ctx.stat('happiness', -25);
      ctx.stat('health', -15);
      if (optionId === 'flee') { try { arrive(ctx, 'RU', { visa: 'asylum', reason: 'the genocide' }); } catch { /* */ } return ctx.log('You crossed the mountains to the Russian lines with a handful of others. Of your family, you were the one who reached Yerevan.', '🏔️', 'bad'); }
      if (optionId === 'hide') return ctx.log('Your neighbours hid you in their stable for a year, and gave you a Muslim name. You survived. Your parents did not.', '🏚️', 'bad');
      return ctx.log('You walked to the desert with the column. You were one of the few who lived, taken in by an Arab family near Aleppo.', '🚶', 'bad');
    },
    return(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('You stayed. The steppe has your parents\' graves now.', '🏠', 'info');
      if (!COUNTRIES[data.to]) return ctx.log('You went home.', '🏡', 'good');
      try { arrive(ctx, data.to, { visa: 'resident', reason: 'the return of a deported people' }); } catch { /* */ }
      return ctx.log(data.to === 'DE' ? 'You landed in Friedland transit camp with two suitcases and a German your grandparents would have understood. Your neighbours call you "the Russian".' : 'You went home. The village had a different name; a family from somewhere else lived in your house. You built another.', '🏡', 'milestone');
    },
  },
};
