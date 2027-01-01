/**
 * Defection: the way out of a state that keeps its people in, by the country, the city and the
 * year you are in. world/Regimes.js offers it wherever leaving is a crime (exit 'closed'); this
 * file says which road there was, what it cost, the odds, where it ended, the papers you got on
 * the far side and what happened to those left behind.
 *
 *   North Korea    1948–49 over the 38th parallel; 1950–53 south with the refugees; to 1989 almost
 *                  nobody (the DMZ, a fishing boat, China); from the 1990s the Tumen, a broker,
 *                  Laos or Thailand, Seoul and Hanawon.
 *   East Germany   to August 1961 the S-Bahn to West Berlin and Marienfelde; 1961–89 the Wall and
 *                  the inner border, tunnels, a car on the transit road, Hungary or Czechoslovakia,
 *                  the application to leave (Freikauf follows a conviction: legal/PrisonDays.js);
 *                  1989 Hungary to Austria and the Prague embassy.
 *   The Soviet     the White emigration (to 1924); then staying behind on a tour, a conference or a
 *   Union          voyage; rarely the Finnish border or the Baltic to Sweden.
 *   The bloc       Hungary 1956, Czechoslovakia 1968–69, Poland, Romania (the Danube), Bulgaria,
 *                  Albania (the mountains; the embassies of July 1990), Mongolia (no route).
 *   Asia           Mao's China: the freedom swimmers to Hong Kong; Vietnam 1976–85: the boat people
 *                  and the Orderly Departure Program; Democratic Kampuchea: the jungle to Thailand;
 *                  Joseon and Tokugawa Japan.
 *   Others         Afghanistan 1978–92, Ba'athist Iraq and Syria, the Derg, Oman before 1970, and a
 *                  plain fallback.
 *
 * Landing uses the migration machinery (Exile.js flee → Migration.js arrive: refugee status,
 * asylum claims, residence); a German from the GDR simply moves west, a German already. At home
 * you are tried in your absence (a political conviction, which records abroad never show:
 * legal/RecordAbroad.js) and your family pays. Caught, you are charged with the offence of the
 * place (legal/Offenses.js) and the political prisons of legal/PrisonDays.js take over.
 *
 * No yearly logic: everything happens in the resolver, with the engine's stream as before.
 * state.regime.defected = { from, year, route, to }
 */
import { yearNow, cityStateOfDay } from './Eras.js';
import { COUNTRIES } from './Countries.js';
import { ensureMigration } from './Migration.js';
import { flee, routesFrom } from './Exile.js';
import { changeRegion } from '../life/Regions.js';
import { addRecord } from '../../core/State.js';
import { OFFENSES } from '../legal/Offenses.js';
import { eraSum, wageScale } from '../economy/EraEconomy.js';
import { spouseOf, livingChildren, parentsOf } from '../people/People.js';

const cc = (s) => s.character.countryId ?? 'US';
const O = (id, label, o = {}) => ({ id, label, odds: 0.5, ...o });
const WAIT = O('wait', '🏠 Not now', { hint: 'Nothing changes' });
const feeLabel = (label, fee) => `${label} (${eraSum(fee)})`;
const inGDR = (s) => cc(s) === 'DE' && /East Germany/.test(cityStateOfDay(s, s.character.regionId)?.name ?? '');
const sovietRule = (s) => cc(s) === 'RU' || /Soviet (Union|republic)/.test(regimeName(s));
let regimeName = () => '';
/** Regimes.js hands over the regime lookup (it imports this file). */
export const setDefectionRegime = (fn) => { regimeName = (s) => fn(s)?.name ?? ''; };

/** Professions that took you abroad in the Soviet bloc: sport, the stage, science, the sea, diplomacy. */
const TRAVELS = /athlet|sport|music|danc|ballet|perform|theat|circus|chess|research|university|academ|scien|merchantMarine|fishing|foreignService|diplom|aviation|pilot|journal|correspond/i;
const travels = (s) => TRAVELS.test(`${s.career?.job?.professionId ?? ''} ${s.career?.job?.template ?? ''}`);
const seafarer = (s) => /merchantMarine|fishing|navy/i.test(s.career?.job?.professionId ?? '');
const WEST_DE = ['hamburg', 'frankfurt', 'cologne', 'hanover', 'stuttgart', 'munich'];

/* ------------------------------------------------------------------ */
/* The plans                                                           */
/* ------------------------------------------------------------------ */

function northKorea(s, y) {
  const kr = (text, o = {}) => ({ to: 'KR', visa: 'resident', citizen: true, city: 'seoul', text, ...o });
  const base = { key: 'kp', icon: '🌊', offense: 'illegalBorder', family: 'Under the rule of three generations (yeonjwaje) your family was questioned, moved out of their flat and some sent to the mountains.', absentia: null };
  if (y < 1950) {
    return { ...base, icon: '🚶', title: 'Over the 38th Parallel', hint: 'South across the 38th parallel', verb: 'Go south',
      text: 'The line across Korea is new and not yet a wall. Hundreds of thousands have already walked south over the hills at night or paid a fisherman to take them down the coast. Soviet and Korean guards shoot at some of them.',
      options: [O('parallel', '🚶 Walk south over the hills at night', { odds: 0.7, tone: 'danger', land: kr('You crossed the 38th parallel at night and walked into the American zone.') }),
        O('boat', '⛵ Pay a fisherman to take you down the coast', { odds: 0.65, fee: 600, land: kr('A fishing boat put you ashore south of the line.', { city: 'busan' }) }), WAIT] };
  }
  if (y <= 1953) {
    return { ...base, icon: '🚶', title: 'South with the Refugees', hint: 'South with the refugees', verb: 'Flee south',
      text: 'The war has turned the whole peninsula into a road. Columns of refugees follow the retreating armies south, strafed from the air; in December 1950 ships took tens of thousands off the beach at Hungnam.',
      options: [O('road', '🚶 Walk south with the columns', { odds: 0.65, tone: 'danger', death: [0.25, 'Killed on the road south in the Korean War'], land: kr('You walked south with the refugee columns and were registered in a camp near Busan.', { city: 'busan' }) }),
        ...(y === 1950 ? [O('hungnam', '🚢 Get to the beach at Hungnam and onto a ship', { odds: 0.75, land: kr('You were taken off the beach at Hungnam on an American ship, one of the last out, and landed at Geoje and Busan.', { city: 'busan' }) })] : []),
        O('front', '🪖 Cross the front line', { odds: 0.35, tone: 'danger', death: [0.4, 'Shot crossing the front line in the Korean War'], land: kr('You crossed the lines into the South and were screened and let go.') }), WAIT] };
  }
  if (y < 1990) {
    // Approximation: before the famine a few hundred people in forty years got out; the odds are kept low.
    return { ...base, title: 'A Closed Country', hint: 'The DMZ, the sea or China: almost nobody makes it', text: 'Before the famine almost nobody left. The DMZ is mined and watched from both sides; the coast is patrolled; China sends back anyone it catches. A soldier at the line or a fisherman at sea sometimes makes it. Your family would pay for it.',
      options: [O('dmz', '🪖 Across the DMZ', { odds: 0.08, tone: 'danger', death: [0.5, 'Killed crossing the DMZ'], land: kr('You crawled through the wire and the mines of the DMZ and walked up to a South Korean post with your hands up.', { grant: 20000 }) }),
        O('sea', '⛵ By fishing boat south across the sea line', { odds: 0.12, tone: 'danger', land: kr('Your fishing boat drifted south over the Northern Limit Line and a South Korean patrol boat took you in.', { grant: 20000 }) }),
        O('china', '🌊 Over the Tumen into China, and hide', { odds: 0.25, tone: 'danger', land: { to: 'CN', visa: 'irregular', city: 'beijing', text: 'You crossed the frozen Tumen and hid among the Korean-Chinese villages of Yanbian, without papers.' } }), WAIT] };
  }
  return { ...base, title: 'Crossing the River', hint: 'Across the river, then to Seoul',
    text: 'A broker can get you across the Tumen into China, then down through Laos or Thailand to a South Korean embassy. If the border guards or the Chinese police catch you, you\'ll be sent back to a prison camp — and your family will suffer.',
    options: [O('broker', feeLabel('💵 Pay a broker', 8000), { hint: 'Better odds', odds: 0.65, fee: 8000, wageFee: true, land: kr('After months in hiding you reached a South Korean consulate. You were flown to Seoul.', { grant: 20000, hanawon: true }) }),
      O('alone', '🏃 Go alone at night', { tone: 'danger', odds: 0.3, land: kr('After months in hiding you reached a South Korean consulate. You were flown to Seoul.', { grant: 20000, hanawon: true }) }),
      O('china', '🧺 Cross and stay in China, working without papers', { odds: 0.5, tone: 'danger', hint: 'China sends back those it catches', land: { to: 'CN', visa: 'irregular', city: 'beijing', text: 'You crossed the Tumen and found work in China, without papers, always listening for the police.' } }), WAIT] };
}

function eastGermany(s, y) {
  const west = (region, text) => ({ region, text });
  const flown = (rng) => (rng.chance(0.4) ? 'berlin' : rng.pick(WEST_DE));
  const absentia = y >= 1958 ? { offense: 'republikflucht', sentence: 'sentenced in absentia' } : null;
  const base = { key: 'gdr', icon: '🧱', offense: 'republikflucht', absentia, family: 'Your flat and what you left in it went to the state; your family was called in by the Stasi, and a brother lost his place at the university.' };
  if (y <= 1961) {
    // Approximation: 1961 is treated as the months before 13 August.
    return { ...base, icon: '🚆', title: 'The S-Bahn to West Berlin', hint: 'The S-Bahn to West Berlin', verb: 'Go west',
      text: `${y === 1961 ? 'Everyone says the border will be closed soon. ' : ''}In Berlin the S-Bahn still runs between the sectors. Take a train to the capital, change at Friedrichstraße and get off in the West; at the reception camp you will be a citizen of the Federal Republic the same day. Only take a briefcase: the Transport Police pull people with suitcases off the trains.`,
      options: [O('sbahn', '🚆 Alone, with a briefcase, on the S-Bahn', { odds: 0.9, land: (st, rng) => west(flown(rng), `You got off the S-Bahn in the West and reported to the emergency reception camp${y >= 1953 ? ' at Marienfelde' : ''}. After a week of interviews you were flown out of Tempelhof.`) }),
        O('family', '👨‍👩‍👧 With the whole family, a few at a time', { odds: 0.75, family: true, hint: 'Nobody is left behind', land: (st, rng) => west(flown(rng), `One by one the family crossed on the S-Bahn and met again at the reception camp${y >= 1953 ? ' at Marienfelde' : ''}.`) }),
        O('green', y < 1952 ? '🌲 Across the green border into the West' : '🌲 Across the inner border (closed since 1952)', { odds: y < 1952 ? 0.85 : 0.4, tone: y < 1952 ? undefined : 'danger', land: (st, rng) => west(rng.pick(['hanover', 'frankfurt', 'hamburg']), 'You crossed the fields at night into the West and reported to the reception camp.') }), WAIT] };
  }
  if (y === 1989) {
    return { ...base, icon: '🇭🇺', title: 'Through Hungary', hint: 'Through Hungary to Austria, or the Prague embassy', verb: 'Go west',
      text: 'Hungary has cut the wire on its Austrian border. Thousands of East Germans are driving their Trabants south on holiday and not coming back; hundreds more are camped in the garden of the West German embassy in Prague.',
      options: [O('hungary', '🚗 Drive to Hungary and cross into Austria', { odds: 0.9, land: west('munich', 'You crossed from Hungary into Austria and were bussed to a reception camp in Bavaria.') }),
        O('prague', '🏛️ Climb the fence of the West German embassy in Prague', { odds: 0.95, land: west('munich', 'After weeks in the mud of the embassy garden, a special train took you through the GDR, with the doors sealed, to Hof in Bavaria.') }),
        O('demo', '🕯️ Stay and march on Mondays instead', { odds: 1, refused: 'You stayed. On Monday evening you went to the Nikolaikirche with a candle: "We are staying here!"' }), WAIT] };
  }
  const opts = [
    O('wall', '🧱 Over the Wall in Berlin', { odds: 0.1, tone: 'danger', death: [0.3, 'Shot at the Berlin Wall'], context: 'an escape at the Berlin Wall', land: west('berlin', 'You got over the Wall into West Berlin.') }),
    O('border', '🌲 Across the inner border: mines, dogs and the order to shoot', { odds: 0.08, tone: 'danger', death: [0.3, y >= 1971 ? 'Killed by an SM-70 mine at the inner German border' : 'Killed at the inner German border'], context: 'an escape at the inner German border', land: (st, rng) => west(rng.pick(['hanover', 'frankfurt', 'hamburg']), 'You got through the fences and the death strip into the West, and were taken to the reception camp at Giessen.') }),
  ];
  if (y <= 1973) opts.push(O('tunnel', '🕳️ Through a tunnel dug from West Berlin', { odds: 0.35, tone: 'danger', context: 'an escape by tunnel', land: west('berlin', 'You crawled a hundred metres under the Wall and came up in a cellar in West Berlin.') }));
  if (y >= 1972) opts.push(O('car', feeLabel('🚗 Hidden in an escape helper\'s car on the transit road', 20000), { odds: 0.4, fee: 20000, tone: 'danger', context: 'an escape hidden in a car', land: west('hamburg', 'You lay in a space behind the back seat for six hours on the transit road and got out in the West.') }));
  opts.push(O('bloc', '🏖️ A holiday in Hungary or Czechoslovakia, then the Iron Curtain', { odds: 0.2, tone: 'danger', context: 'an escape attempt through the bloc; handed back to the Stasi', land: west('munich', 'You got across from Hungary into Austria and on to Bavaria.') }));
  if (y >= 1975) opts.push(O('apply', '📝 File an application to leave (Ausreiseantrag)', { odds: 0.25, hint: 'Legal since Helsinki, but it takes years', refused: 'You filed your application to leave. You lost your job, your friends crossed the street, and the answer was no.', fired: true, land: west('frankfurt', 'After years of waiting your application was granted. You had twenty-four hours to leave.') }));
  return { ...base, title: 'The Wall', hint: 'The Wall, a tunnel or a car, or Hungary', text: 'Since August 1961 the border is concrete, wire, mines and watchtowers, and the guards have orders to shoot. People still go: under it, hidden in cars, through the holiday countries of the bloc, or by applying to leave and waiting. Those caught go to prison, and the West sometimes buys them out.', options: [...opts, WAIT] };
}

function soviet(s, y) {
  const c = cc(s);
  const absentia = { offense: 'treasonFlight', sentence: 'sentenced to death in absentia, commuted in practice to a lifetime ban' };
  const base = { key: 'su', icon: '✈️', offense: 'treasonFlight', absentia, family: 'You were tried in absentia for treason. Your family was questioned by the KGB, lost their jobs and their places at the institute, and their letters came opened, if at all.' };
  if (y < 1925) {
    return { ...base, key: 'white', icon: '🚢', title: 'The Emigration', hint: 'To Constantinople, Harbin or Finland', verb: 'Emigrate', absentia: null, family: 'The family you left were "former people" now: no ration cards, no vote, no places at school for the children.',
      text: 'The Whites are beaten. Ships are leaving the Crimea for Constantinople, trains run east to Harbin, and the Finnish border is still porous. Once the border is sealed there will be no more going.',
      options: [O('crimea', '🚢 By ship from the Crimea to Constantinople, then Paris', { odds: 0.7, land: { to: 'FR', visa: 'refugee', city: 'paris', text: 'A crowded ship took you from Sevastopol to Constantinople. Two years later, with a Nansen passport, you reached Paris.' } }),
        O('harbin', '🚂 East to Harbin in Manchuria', { odds: 0.7, land: { to: 'CN', visa: 'refugee', text: 'You reached Harbin, a Russian city in China, with its cathedral and its émigré newspapers.' } }),
        O('finland', '🌲 Across the ice of the gulf to Finland', { odds: 0.5, tone: 'danger', land: { to: 'FI', visa: 'refugee', city: 'helsinki', text: 'You crossed the frozen Gulf of Finland at night to Terijoki.' } }), WAIT] };
  }
  const baltic = ['EE', 'LV', 'LT'].includes(c);
  const west = (rng) => rng.pick([['US', 'nyc'], ['GB', 'london'], ['FR', 'paris'], ['SE', 'stockholm'], ['CA', 'toronto']]);
  const trip = travels(s);
  return { ...base, title: 'Staying in the West', hint: trip ? 'Stay behind on a tour abroad' : 'A trip abroad, or the Finnish border',
    text: `The border of the Soviet Union is ploughed, wired and watched for a thousand miles. The way out is through a door: ${trip ? 'your work takes you abroad — a tour, a competition, a conference or a voyage — with a minder counting heads' : 'a place on a delegation or a tour abroad, if the Party\'s exit commission passes you'}. Walk into a police station and say the word "asylum", and you can never come back.`,
    options: [
      O('tour', seafarer(s) ? '⚓ Jump ship in a Western port' : trip ? '🎭 Slip away from the tour and ask for asylum' : '🧳 Get onto a tour group to the West', { odds: trip ? 0.6 : 0.12, tone: 'danger', refused: trip ? null : 'The exit commission turned you down. Your file now says you asked.', caughtText: 'The minder saw you go. You were on the next flight home, under escort.', land: (st, rng) => { const [to, city] = west(rng); return { to, visa: 'refugee', city, text: 'You walked into a police station and asked for political asylum. After days of questioning it was granted.' }; } }),
      O('finland', '🌲 Across the Finnish border, and on to Sweden', { odds: 0.08, tone: 'danger', death: [0.2, 'Shot by Soviet border guards'], hint: 'Finland sends most back', land: { to: 'SE', visa: 'refugee', city: 'stockholm', text: 'You got through the border zone and across Finland to Sweden, which did not send you back.' } }),
      ...(baltic ? [O('baltic', '⛵ A small boat across the Baltic to Sweden', { odds: y <= 1945 ? 0.6 : 0.06, tone: 'danger', death: [0.3, 'Drowned in the Baltic'], land: { to: 'SE', visa: 'refugee', city: 'stockholm', text: 'Your boat reached Gotland and Sweden took you in.' } })] : []),
      WAIT] };
}

const refugeeTo = (pairs, text) => (st, rng) => { const [to, city] = rng.pick(pairs); return { to, visa: 'refugee', city, text: typeof text === 'function' ? text(to) : text }; };
const nameOf = (to) => COUNTRIES[to]?.name ?? 'the West';

function hungary(s, y) {
  const base = { key: 'hu', icon: '🇦🇹', offense: 'illegalDeparture', absentia: { offense: 'illegalDeparture', sentence: 'sentenced in absentia' }, family: 'Your family was questioned and your flat given away; the letters that came were read first.' };
  if (y === 1956 || y === 1957) {
    return { ...base, title: 'The Road to Andau', hint: 'Over the border to Austria', verb: 'Go west', absentia: null,
      text: 'The Soviet tanks have crushed the revolution. The mines on the Austrian border were lifted this summer; people are walking out across the marsh to the bridge at Andau, about two hundred thousand of them. The West is taking them in.',
      options: [O('austria', '🌉 Walk to Austria and stay', { odds: 0.85, land: { to: 'AT', visa: 'refugee', city: 'vienna', text: 'You crossed the bridge at Andau into Austria and were taken to a camp near Vienna.' } }),
        O('america', '🗽 Via Austria to America (Camp Kilmer)', { odds: 0.8, land: { to: 'US', visa: 'refugee', city: 'nyc', text: 'From the camps in Austria you were flown to Camp Kilmer in New Jersey, one of the "freedom fighters".' } }),
        O('onward', '🌍 Via Austria to wherever takes you', { odds: 0.8, land: refugeeTo([['CA', 'toronto'], ['GB', 'london'], ['AU', 'sydney'], ['CH', null], ['SE', 'stockholm']].filter(([c]) => COUNTRIES[c]), (to) => `From the camps in Austria you went on to ${nameOf(to)}, which took Hungarians by the trainload.`) }), WAIT] };
  }
  const opts = [O('fence', '🌾 Across the Iron Curtain into Austria', { odds: 0.15, tone: 'danger', death: [0.2, 'Killed at the Iron Curtain'], land: { to: 'AT', visa: 'refugee', city: 'vienna', text: 'You got through the wire into Austria and asked for asylum.' } }),
    O('yugo', '🚶 South into Yugoslavia, then on to Italy or Austria', { odds: 0.35, tone: 'danger', land: refugeeTo([['AT', 'vienna'], ['IT', 'trieste']], 'Yugoslavia let you go on; you reached the West and asked for asylum.') })];
  if (y >= 1964) opts.push(O('trip', y >= 1988 ? '🛂 Use your new "world passport" and stay in the West' : '🧳 Stay behind on a holiday in the West', { odds: y >= 1988 ? 0.95 : 0.6, hint: 'Hungarians could go west every few years', land: refugeeTo([['AT', 'vienna'], ['DE', 'munich'], ['US', 'nyc']], 'At the end of your holiday you did not go home, and asked for asylum.') }));
  return { ...base, title: 'The Iron Curtain', hint: y >= 1964 ? 'Stay behind on a trip west' : 'Mines and wire to Austria', text: 'The border with Austria is mined and wired again. The softest road is a holiday, if you get the permit, and a decision not to come home.', options: [...opts, WAIT] };
}

function czech(s, y) {
  const base = { key: 'cs', icon: '🇦🇹', offense: 'illegalDeparture', absentia: { offense: 'illegalDeparture', sentence: 'sentenced in absentia for leaving the republic' }, family: 'At home you were sentenced in absentia. Your family was interrogated, your flat confiscated, and your sister\'s children kept out of the gymnasium.' };
  if (y === 1968 || y === 1969) {
    return { ...base, title: 'The Border Is Open', hint: 'Through the open border, before it closes', verb: 'Go west', absentia: y === 1969 ? base.absentia : null,
      text: 'After the invasion of August the border guards are still waving people through with exit stamps. Tens of thousands are driving to Austria and not coming back. Nobody knows how long it will last.',
      options: [O('austria', '🚗 Drive to Vienna and stay', { odds: 0.95, land: { to: 'AT', visa: 'refugee', city: 'vienna', text: 'You drove to Vienna with what fitted in the car.' } }),
        O('swiss', '🇨🇭 On to Switzerland, which is taking Czechs', { odds: 0.9, land: refugeeTo([['CH', null], ['DE', 'munich']].filter(([c]) => COUNTRIES[c]), (to) => `You went on through Austria to ${nameOf(to)}, and were given asylum.`) }),
        O('canada', '🍁 Via Vienna to Canada', { odds: 0.9, land: { to: 'CA', visa: 'refugee', city: 'toronto', text: 'Canada flew Czechoslovak refugees over from Vienna. You were one of them.' } }), WAIT] };
  }
  const opts = [O('curtain', '⚡ Across the electric fence into Bavaria or Austria', { odds: 0.1, tone: 'danger', death: [0.25, 'Killed at the Iron Curtain'], land: { to: 'DE', visa: 'refugee', city: 'munich', text: 'You got through the wire into Bavaria and asked for asylum.' } })];
  if (y >= 1964) opts.push(O('yugo', '🏖️ A holiday in Yugoslavia, then over to Austria or Italy', { odds: 0.5, tone: 'danger', land: refugeeTo([['AT', 'vienna'], ['IT', 'trieste'], ['DE', 'munich']], 'From the Adriatic you crossed into the West and asked for asylum.') }));
  if (y >= 1963) opts.push(O('trip', '🧳 A rare permit to visit the West, and stay', { odds: 0.2, refused: 'The permit was refused. Your file now says you asked.', land: refugeeTo([['AT', 'vienna'], ['DE', 'munich'], ['CA', 'toronto']], 'You did not take the train home, and asked for asylum.') }));
  return { ...base, title: 'The Iron Curtain', hint: 'Through Yugoslavia, or the wire', text: 'The border with the West is an electric fence with watchtowers, and the guards shoot. The softer road is a holiday on the Yugoslav coast and a walk across another border.', options: [...opts, WAIT] };
}

function poland(s, y) {
  if (y >= 1939 && y <= 1945) {
    return { key: 'plWar', icon: '🏔️', title: 'Out of Occupied Poland', hint: 'Over the mountains, or by ship to Sweden', verb: 'Escape', offense: 'antiState', absentia: null, family: 'The Germans took hostages for those who ran; your family kept your name out of every conversation.',
      text: 'Couriers take soldiers and the wanted over the Tatras to Hungary, and on through Yugoslavia to the Polish army in the West. In Gdynia some stow away on the coal ships to Sweden. The Gestapo hangs those it catches.',
      options: [O('tatra', '🏔️ Over the Tatras with a courier, to the Polish army in Britain', { odds: 0.45, tone: 'danger', death: [0.4, 'Shot by a German patrol in the Tatras'], land: { to: 'GB', visa: 'refugee', city: 'london', text: 'Over the Tatras, through Hungary and the Balkans, you reached the Polish forces in Britain.' } }),
        O('sweden', '🚢 Stow away on a coal ship to Sweden', { odds: 0.35, tone: 'danger', death: [0.3, 'Found on a coal ship by the Gestapo and shot'], land: { to: 'SE', visa: 'refugee', city: 'stockholm', text: 'You hid in the coal for two days and climbed out in a Swedish port.' } }), WAIT] };
  }
  const martial = y >= 1982 && y <= 1983;
  const tripOdds = martial ? 0.1 : y >= 1970 ? 0.75 : y >= 1956 ? 0.4 : 0.1;
  return { key: 'pl', icon: '🧳', title: 'Staying in the West', hint: martial ? 'Martial law: the borders are shut' : 'Stay on after a trip abroad', offense: 'illegalDeparture', absentia: { offense: 'illegalDeparture', sentence: 'sentenced in absentia' }, family: 'Your family was called in by the security service and lost their own passports for years.',
    text: `${martial ? 'Under martial law the borders are shut and the phones are dead. ' : ''}Poles get passports more easily than most in the bloc${y < 1956 ? ', though not yet' : ''}: a visit to relatives in the West, a coach tour, and then a decision. The camps in Austria are full of Poles waiting for America, Canada or Australia.`,
    options: [O('trip', '🧳 Go on a visit to the West and stay', { odds: tripOdds, refused: 'The passport office said no.', land: refugeeTo([['US', 'chicago'], ['CA', 'toronto'], ['AU', 'sydney'], ['DE', 'frankfurt'], ['AT', 'vienna']], (to) => `You went through the refugee camp at Traiskirchen in Austria and were resettled in ${nameOf(to)}.`) }),
      O('ship', seafarer(s) ? '⚓ Jump ship in a Western port' : '🚢 Stow away on a ship from Gdańsk or Gdynia', { odds: seafarer(s) ? 0.55 : 0.15, tone: 'danger', land: refugeeTo([['SE', 'stockholm'], ['GB', 'london']], 'You walked off the ship in a Western port and asked for asylum.') }),
      O('baltic', '⛵ A small boat across the Baltic to Bornholm or Sweden', { odds: 0.15, tone: 'danger', death: [0.25, 'Drowned in the Baltic'], land: { to: 'SE', visa: 'refugee', city: 'stockholm', text: 'Your boat reached Sweden and you asked for asylum.' } }), WAIT] };
}

function romania(s, y) {
  const opts = [O('danube', '🌊 Across the Danube to Yugoslavia', { odds: 0.3, tone: 'danger', death: [0.3, 'Shot or drowned crossing the Danube'], hint: 'Yugoslavia sends many back', land: refugeeTo([['DE', 'munich'], ['AT', 'vienna'], ['US', 'nyc']], (to) => `You swam the Danube, walked to the UN office in Belgrade, and were resettled in ${nameOf(to)}.`) })];
  if (y >= 1987) opts.push(O('hungary', '🌾 Over the border into Hungary, which no longer sends Romanians back', { odds: 0.6, tone: 'danger', land: { to: 'AT', visa: 'refugee', city: 'vienna', text: 'You crossed into Hungary, which let you go on to Austria.' } }));
  opts.push(O('trip', '🧳 A passport for a visit to the West, and stay', { odds: y >= 1965 ? 0.08 : 0.04, refused: 'The Securitate refused your passport and noted that you asked.', land: refugeeTo([['DE', 'munich'], ['FR', 'paris']], 'You did not come home, and asked for asylum.') }));
  return { key: 'ro', icon: '🌊', title: 'Across the Danube', hint: 'Across the Danube to Yugoslavia', offense: 'illegalDeparture', absentia: { offense: 'illegalDeparture', sentence: 'sentenced in absentia for fraudulent crossing of the border' }, family: 'The Securitate questioned your family for weeks and put an informer in their building.',
    text: 'The Securitate guards every border. People swim the Danube at night to Yugoslavia, where the UN may resettle them if the Yugoslavs do not send them back first. Guards shoot at swimmers.', options: [...opts, WAIT] };
}

function bulgaria(s, y) {
  // Approximation: the 1989 exodus of Bulgaria's Turks (the "Big Excursion") is mentioned, not played: ancestry isn't modelled that finely.
  return { key: 'bg', icon: '⛰️', title: 'The Southern Border', hint: 'Over the border to Greece or Turkey', offense: 'illegalDeparture', absentia: { offense: 'illegalDeparture', sentence: 'sentenced in absentia' }, family: 'State Security questioned your family and your brother lost his job at the combine.',
    text: `Bulgaria's borders with Greece and Turkey are fenced, wired and watched, and the guards shoot.${y === 1989 ? ' This summer hundreds of thousands of Bulgaria\'s Turks are being pushed over the border to Turkey.' : ''} Some try through Yugoslavia instead.`,
    options: [O('greece', '⛰️ Over the Rhodopes into Greece', { odds: 0.12, tone: 'danger', death: [0.3, 'Shot at the Bulgarian border'], land: { to: 'GR', visa: 'refugee', city: 'thessaloniki', text: 'You came down out of the mountains into Greece and asked for asylum.' } }),
      O('yugo', '🚶 West into Yugoslavia, then to Austria', { odds: 0.25, tone: 'danger', land: { to: 'AT', visa: 'refugee', city: 'vienna', text: 'Yugoslavia let you go on, and you asked for asylum in Austria.' } }),
      O('turkey', '🌙 Over the Strandzha into Turkey', { odds: 0.12, tone: 'danger', death: [0.3, 'Shot at the Bulgarian border'], land: { to: 'TR', visa: 'asylum', city: 'istanbul', text: 'You crossed into Turkey and were taken to Edirne.' } }), WAIT] };
}

function albania(s, y) {
  const base = { key: 'al', icon: '⛰️', offense: 'treasonFlight', absentia: { offense: 'treasonFlight', sentence: 'sentenced in absentia for flight from the state' }, family: 'Your family was sent to an internment camp in the countryside, as the law did with the families of those who fled.' };
  if (y === 1990) {
    return { ...base, icon: '🏛️', title: 'The Embassies', hint: 'Into a Western embassy in Tirana', verb: 'Go',
      text: 'In July thousands of Albanians are climbing the walls of the Western embassies in Tirana. The government, after days of standoff, has agreed to let them go.',
      options: [O('embassy', '🏛️ Climb into the West German embassy', { odds: 0.85, land: { to: 'DE', visa: 'refugee', city: 'cologne', text: 'After days in the embassy grounds you were taken by ship to Brindisi, then by train to West Germany.' } }),
        O('italy', '🇮🇹 Into the Italian embassy', { odds: 0.85, land: { to: 'IT', visa: 'refugee', city: 'rome', text: 'A ferry took you from Durrës to Brindisi.' } }),
        O('mountains', '⛰️ Over the mountains to Greece', { odds: 0.3, tone: 'danger', death: [0.2, 'Shot at the Albanian border'], land: { to: 'GR', visa: 'irregular', city: 'athensgr', text: 'You walked over the mountains into Greece.' } }), WAIT] };
  }
  return { ...base, title: 'The Mountains', hint: 'Over the mountains to Yugoslavia or Greece', text: 'Albania is sealed: the border is wired, mined and watched, and flight is treason. Those caught are shot or imprisoned for decades; their families are sent to internment camps.',
    options: [O('yugo', '⛰️ Over the mountains into Yugoslavia', { odds: 0.12, tone: 'danger', death: [0.35, 'Shot at the Albanian border'], land: { to: 'IT', visa: 'refugee', city: 'rome', text: 'You reached Yugoslavia, which let you go on to a refugee camp in Italy.' } }),
      O('greece', '⛰️ South into Greece', { odds: 0.12, tone: 'danger', death: [0.35, 'Shot at the Albanian border'], land: { to: 'GR', visa: 'refugee', city: 'athensgr', text: 'You came down into Greece and asked for asylum.' } }),
      O('swim', '🌊 Swim the straits to Corfu', { odds: 0.08, tone: 'danger', death: [0.5, 'Drowned in the Straits of Corfu'], land: { to: 'GR', visa: 'refugee', city: 'corfu', text: 'You swam the straits at night and crawled up a beach on Corfu.' } }), WAIT] };
}

function china(s, y) {
  const near = ['guangzhou', 'shenzhen'].includes(s.character.regionId);
  const hk = (city, text) => ({ to: 'HK', visa: 'resident', city, text: `${text} ${y >= 1974 ? 'Under the touch-base rule, because you reached the city, you could register for an identity card.' : 'You registered with the Hong Kong government and were allowed to stay.'}` });
  const k = near ? 1 : 0.6;
  const exodus = y === 1962;
  return { key: 'cn', icon: '🏊', title: 'Freedom Swimmers', hint: 'Swim to Hong Kong', offense: 'illegalDeparture', absentia: null,
    family: 'Your family had to "draw a line" between themselves and a traitor; your father\'s class label got worse, and your younger brother was not allowed to join the Youth League.',
    text: `${exodus ? 'In May the border guards are letting people through: tens of thousands are crossing to Hong Kong, though the Hong Kong police are rounding many up and sending them back. ' : ''}From the coast near Shenzhen people swim to Hong Kong at night: across Deep Bay to the New Territories, or across Mirs Bay, further and with sharks. ${near ? '' : 'First you will need to get to Guangdong without a permit. '}Those caught are sent to labour reform.`,
    options: [O('deepbay', '🏊 Across Deep Bay to the New Territories', { odds: (exodus ? 0.55 : 0.45) * k, tone: 'danger', death: [0.15, 'Drowned swimming to Hong Kong'], land: hk('hk_tuenmun', 'After six hours in the water you crawled onto the mudflats of the New Territories.') }),
      O('mirsbay', '🦈 Across Mirs Bay, further but less patrolled', { odds: 0.4 * k, tone: 'danger', death: [0.25, 'Drowned or taken by sharks in Mirs Bay'], land: hk('hk_shatin', 'A basketball tied to your waist kept you up through the night; you came ashore on the far side of Mirs Bay.') }),
      O('hills', '⛰️ Over the hills and the fence at Lo Wu', { odds: (exodus ? 0.6 : 0.3) * k, tone: 'danger', land: hk('hk_kowloon', 'You got over the fence in the hills and walked into Kowloon.') }), WAIT] };
}

function vietnam(s, y) {
  const camp = (rng) => rng.pick(['Pulau Bidong in Malaysia', 'a closed camp in Hong Kong', 'Songkhla in Thailand', 'Galang in Indonesia']);
  const resettle = (st, rng) => { const [to, city] = rng.pick([['US', 'sf'], ['US', 'sunbelt'], ['AU', 'sydney'], ['CA', 'toronto'], ['FR', 'paris']]); return { to, visa: 'refugee', city, text: `You spent ${rng.int(1, 3)} years in ${camp(rng)}, and were resettled in ${nameOf(to)}.` }; };
  const opts = [O('boat', feeLabel('🚤 Buy a place on a fishing boat (in gold)', 6000), { odds: 0.65, fee: 6000, tone: 'danger', lost: [0.12, 'Lost at sea as a boat person'], pirates: true, context: 'an illegal departure by boat', land: resettle })];
  if (y >= 1978 && y <= 1979) opts.push(O('semi', feeLabel('💰 Pay the police to leave "semi-officially"', 9000), { odds: 0.85, fee: 9000, hint: 'Mostly the ethnic Chinese', lost: [0.1, 'Lost at sea as a boat person'], land: resettle }));
  if (y >= 1979) opts.push(O('odp', '📝 Apply to the Orderly Departure Program', { odds: 0.2, hint: 'Legal, and slow', refused: 'Your name went on the list. You were dismissed from your job for applying, and waited.', fired: true, land: refugeeTo([['US', 'sunbelt'], ['AU', 'sydney'], ['CA', 'toronto']], (to) => `Your number came up: you flew out of Tan Son Nhat under the Orderly Departure Program to ${nameOf(to)}.`) }));
  opts.push(O('land', '🌳 Overland through Cambodia to Thailand', { odds: 0.2, tone: 'danger', death: [0.4, 'Killed by a mine on the way to the Thai border'], land: resettle }));
  return { key: 'vn', icon: '🚤', title: 'The Boat People', hint: 'By boat to the camps', offense: 'illegalDeparture', absentia: null,
    family: 'The family you left were marked as relatives of a "traitor to the Fatherland"; your house was taken, and they waited for your letters and parcels.',
    text: 'Re-education camps, the new economic zones, the ration book. At night boats leave the Mekong delta for Malaysia and Thailand, overloaded, with Thai pirates waiting in the Gulf. The camps are full; the West is resettling those who survive.', options: [...opts, WAIT] };
}

function cambodia() {
  const resettle = refugeeTo([['US', 'sunbelt'], ['FR', 'paris'], ['AU', 'melbourne'], ['CA', 'montreal']], (to) => `You reached the Thai border camps, and after years behind the wire were resettled in ${nameOf(to)}.`);
  return { key: 'kh', icon: '🌳', title: 'Through the Jungle', hint: 'Through the jungle to the Thai border', offense: 'antiState', absentia: null, family: 'The Khmer Rouge punished the families of those who fled.',
    text: 'The cities are empty and the cadres kill for a complaint. Some walk west for weeks through the jungle and the minefields to the Thai border, where the camps may take them in or the soldiers may push them back.',
    options: [O('thai', '🌳 West through the jungle to Thailand', { odds: 0.3, tone: 'danger', death: [0.6, 'Killed by the Khmer Rouge trying to reach Thailand'], land: resettle }),
      O('east', '🌾 East to Vietnam', { odds: 0.35, tone: 'danger', death: [0.6, 'Killed by the Khmer Rouge trying to flee'], land: { to: 'VN', visa: 'refugee', city: 'hcmc', text: 'You crossed into Vietnam and were put in a camp for Cambodian refugees.' } }), WAIT] };
}

function joseon(s, y) {
  // Approximation: Joseon law made crossing the northern border (beomwol) a capital crime; here it is a long sentence.
  return { key: 'joseon', icon: '🌊', title: 'Over the Tumen', hint: y >= 1863 ? 'Over the Tumen to the Russian Maritime Province' : 'Over the Tumen into forbidden Manchuria', verb: 'Cross', offense: 'leavingRealm', absentia: null, family: 'Your village headman was punished for letting you go.',
    text: `Crossing the northern border is forbidden on pain of death, and the Qing guard Manchuria as their ancestral land.${y >= 1863 ? ' But since 1863 families have been crossing the Tumen to farm in Russia\'s new Maritime Province, and after the famine of 1869 thousands went.' : ''}`,
    options: [...(y >= 1863 ? [O('russia', '🌾 Over the Tumen to farm in Russia', { odds: 0.6, tone: 'danger', land: { to: 'RU', visa: 'irregular', city: null, text: 'You crossed the Tumen and settled in a Korean village in the Russian Maritime Province.' } })] : []),
      O('manchuria', '🌲 Into Manchuria, to clear land in secret', { odds: 0.35, tone: 'danger', land: { to: 'CN', visa: 'irregular', city: null, text: 'You crossed into Manchuria and cleared a field in the forest, hidden from the Qing patrols.' } }),
      O('sea', '⛵ By boat to Japan or Shanghai', { odds: 0.1, tone: 'danger', death: [0.3, 'Drowned at sea'], land: { to: 'CN', visa: 'irregular', city: 'shanghai', text: 'A junk took you to Shanghai.' } }), WAIT] };
}

function tokugawa(s, y) {
  // Approximation: the seclusion edicts prescribed death for leaving; here those caught get a long sentence.
  const opts = [];
  if (y < 1854) opts.push(O('dejima', '🚢 Hide aboard the Dutch ship at Nagasaki', { odds: 0.03, tone: 'danger', land: { to: 'ID', visa: 'resident', city: null, text: 'The Dutch ship sailed for Batavia with you in its hold.' } }));
  if (y >= 1854) opts.push(O('warship', '🛶 Row out to a foreign ship at night', { odds: y >= 1859 ? 0.35 : 0.1, tone: 'danger', land: (st, rng) => { const [to, city] = rng.pick([['GB', 'london'], ['US', 'sf'], ['CN', 'shanghai']]); return { to, visa: 'resident', city, text: `A foreign ship took you out of Japan. You landed in ${nameOf(to)} with no passport and no English.` }; } }));
  if (y >= 1866) opts.push(O('passport', '📜 Apply for one of the shogunate\'s new passports (from 1866)', { odds: 0.5, refused: 'The magistrate refused you.', land: { to: 'US', visa: 'resident', city: 'sf', text: 'With a shogunate passport you sailed from Yokohama to San Francisco.' } }));
  opts.push(O('fish', '🎣 Go far out fishing and hope a foreign whaler picks you up', { odds: 0.05, tone: 'danger', death: [0.4, 'Lost at sea'], land: { to: 'US', visa: 'resident', city: 'sf', text: 'After weeks adrift an American whaler picked you up.' } }));
  return { key: 'sakoku', icon: '🛶', title: 'The Closed Country', hint: 'Sakoku: leaving is death', verb: 'Leave Japan', offense: 'leavingRealm', absentia: null, family: 'Your family was questioned by the magistrate and your village group held responsible.',
    text: `Under the seclusion edicts no Japanese may leave the country, and one who leaves may never return, on pain of death. Only the Dutch and Chinese trade, at Nagasaki.${y >= 1854 ? ' Now foreign warships come, and treaty ports are opening.' : ' For almost everyone there is no way out.'}`, options: [...opts, WAIT] };
}

function afghanistan() {
  return { key: 'af', icon: '⛰️', title: 'Over the Passes', hint: 'Over the passes to Pakistan or Iran', offense: 'antiState', absentia: null, family: 'The secret police (KhAD) questioned your family; your cousin was taken to Pul-e-Charkhi.',
    text: 'The war has emptied the villages: millions have walked over the mountains to the camps around Peshawar, or west to Iran. Soviet helicopters and mines watch the paths.',
    options: [O('pakistan', '⛰️ Over the passes to the camps at Peshawar', { odds: 0.75, tone: 'danger', death: [0.2, 'Killed on the road to Pakistan'], land: { to: 'PK', visa: 'refugee', city: 'peshawar', text: 'You walked over the passes and were registered as a refugee in a camp outside Peshawar.' } }),
      O('iran', '🏜️ West to Iran', { odds: 0.7, tone: 'danger', land: { to: 'IR', visa: 'refugee', city: 'mashhad', text: 'You crossed into Iran and found work in Mashhad, one of millions of Afghan refugees.' } }),
      O('europe', feeLabel('✈️ Through Pakistan with a smuggler to West Germany', 10000), { odds: 0.5, fee: 10000, land: { to: 'DE', visa: 'asylum', city: 'frankfurt', text: 'A smuggler got you on a flight from Karachi; you claimed asylum at Frankfurt.' } }), WAIT] };
}

function iraq() {
  return { key: 'iq', icon: '🏜️', title: 'Out of Iraq', hint: 'To Jordan, or north through Kurdistan', offense: 'antiState', absentia: { offense: 'antiState', sentence: 'sentenced in absentia' }, family: 'The Mukhabarat called your family in; your brother was barred from travelling and watched.',
    text: 'Leaving needs an exit permit the state rarely gives, and men of military age are barred. People go overland to Amman and the UN office there, or north through the mountains of Kurdistan to Turkey and Iran, or pay smugglers for Europe.',
    options: [O('jordan', '🚌 Overland to Amman', { odds: 0.6, tone: 'danger', land: { to: 'JO', visa: 'asylum', city: 'amman', text: 'You got through the border at Trebil and registered with the UN in Amman.' } }),
      O('north', '⛰️ North through Kurdistan to Turkey', { odds: 0.5, tone: 'danger', death: [0.15, 'Killed in the mountains on the way to Turkey'], land: { to: 'TR', visa: 'asylum', city: 'istanbul', text: 'You crossed the mountains into Turkey and asked for asylum.' } }),
      O('europe', feeLabel('🚚 Pay a smuggler for Sweden', 12000), { odds: 0.45, fee: 12000, tone: 'danger', land: { to: 'SE', visa: 'asylum', city: 'stockholm', text: 'After weeks in the back of lorries you claimed asylum in Sweden.' } }), WAIT] };
}

function syria(s, y) {
  const war = y >= 2011;
  return { key: 'sy', icon: '🏜️', title: war ? 'Out of the War' : 'Out of Syria', hint: war ? 'To Turkey, Lebanon or Europe' : 'To Lebanon or Jordan', offense: 'antiState', absentia: { offense: 'antiState', sentence: 'sentenced in absentia' }, family: 'The mukhabarat came for your family; your brother was taken for questioning and came back weeks later, silent.',
    text: war ? 'The country is at war with itself. Millions have crossed to Turkey, Lebanon and Jordan; from Turkey the smugglers\' dinghies cross to the Greek islands, and the road goes north to Germany.' : 'The border with Lebanon is easy for a Syrian, and Jordan is close; the mukhabarat keep lists of who may leave.',
    options: [O('lebanon', '🚌 To Lebanon', { odds: 0.75, land: { to: 'LB', visa: 'asylum', text: 'You crossed into Lebanon and registered as a refugee.' } }),
      war ? O('turkey', '🚶 North to Turkey', { odds: 0.75, tone: 'danger', land: { to: 'TR', visa: 'asylum', city: 'istanbul', text: 'You crossed into Turkey and were given temporary protection.' } })
        : O('jordan', '🚌 To Jordan', { odds: 0.65, land: { to: 'JO', visa: 'asylum', city: 'amman', text: 'You crossed into Jordan and asked for asylum.' } }),
      ...(war ? [O('europe', feeLabel('🚤 Via Turkey and a dinghy to Greece, then to Germany', 6000), { odds: 0.7, fee: 6000, tone: 'danger', lost: [0.02, 'Drowned in the Aegean'], land: { to: 'DE', visa: 'asylum', city: 'berlin', text: 'A dinghy got you to Lesbos; you walked the Balkan route to Germany and claimed asylum.' } })] : []), WAIT] };
}

function derg() {
  return { key: 'et', icon: '🏜️', title: 'Out of the Red Terror', hint: 'To the camps in Sudan', offense: 'antiState', absentia: null, family: 'The kebele cadres came for your family; they paid for the bullets, as families of the Red Terror\'s dead had to.',
    text: 'The Derg\'s Red Terror fills the prisons. People walk west to the camps in Sudan, south to Kenya or east to Djibouti; from the camps a few are resettled in America.',
    options: [O('sudan', '🏜️ West to the camps in Sudan', { odds: 0.6, tone: 'danger', death: [0.2, 'Died on the walk to Sudan'], land: (st, rng) => (rng.chance(0.35) ? { to: 'US', visa: 'refugee', city: 'dc', text: 'You walked to the camps at Gedaref in Sudan and after years there were resettled in America.' } : { to: 'SD', visa: 'refugee', city: 'khartoum', text: 'You walked to the camps in eastern Sudan and were registered as a refugee.' }) }),
      O('kenya', '🚶 South to Kenya', { odds: 0.55, tone: 'danger', land: { to: 'KE', visa: 'refugee', city: 'nairobi', text: 'You crossed into Kenya and asked for asylum in Nairobi.' } }),
      O('djibouti', '🚂 East on the railway to Djibouti', { odds: 0.5, tone: 'danger', land: { to: 'DJ', visa: 'refugee', city: 'djibouti', text: 'You rode the railway to Djibouti and registered as a refugee.' } }), WAIT] };
}

function oman() {
  // Approximation: under Sultan Said bin Taimur many Omanis left without leave to work in the Gulf; numbers and routes are indicative.
  return { key: 'om', icon: '⛵', title: 'By Dhow to the Gulf', hint: 'By dhow to Kuwait or Bahrain', offense: 'illegalDeparture', absentia: null, family: 'Your father was summoned by the wali and asked where you had gone.',
    text: 'The Sultan does not let his people leave, or bring in radios, spectacles or bicycles. Young men slip away by dhow to work in the oil towns of Kuwait, Bahrain and Saudi Arabia.',
    options: [O('kuwait', '⛵ By dhow to Kuwait', { odds: 0.6, land: { to: 'KW', visa: 'irregular', city: 'kuwaitcity', text: 'A dhow took you up the Gulf to Kuwait, where you found work without papers.' } }),
      O('bahrain', '⛵ By dhow to Bahrain', { odds: 0.6, land: { to: 'BH', visa: 'irregular', city: 'manama', text: 'A dhow took you to Bahrain and the oil company\'s labour camp.' } }),
      O('desert', '🐪 Across the desert to the Saudi oil fields', { odds: 0.45, tone: 'danger', death: [0.2, 'Died of thirst in the desert'], land: { to: 'SA', visa: 'irregular', city: 'dammam', text: 'You crossed the desert to Dammam and the Aramco camps.' } }), WAIT] };
}

function mongolia() {
  return { key: 'mn', icon: '🏔️', title: 'No Way Out', hint: 'No realistic route', offense: 'illegalDeparture', absentia: null, family: 'Your family was questioned by state security.',
    text: 'Mongolia lies between the Soviet Union and a China whose border has been closed since the split. There was no realistic way out: almost nobody tried. (Approximation.)',
    options: [O('china', '🐎 Ride south over the Gobi into China', { odds: 0.05, tone: 'danger', death: [0.3, 'Shot at the Chinese border'], land: { to: 'CN', visa: 'irregular', city: 'beijing', text: 'You crossed the Gobi into China.' } }),
      O('trip', '🧳 Stay behind on a rare trip to the West', { odds: 0.05, refused: 'You were never chosen to travel.', land: { to: 'US', visa: 'refugee', city: 'nyc', text: 'You asked for asylum on a trip abroad.' } }), WAIT] };
}

/** Anywhere else with a closed border: the nearest free countries of the day, and asylum. Approximation. */
function fallback(s, y) {
  const to = routesFrom(cc(s), y).slice(0, 2);
  return { key: 'any', icon: '🌊', title: 'Over the Border', hint: 'Across the border, then asylum', offense: 'illegalDeparture', absentia: { offense: 'illegalDeparture', sentence: 'sentenced in absentia' }, family: 'Your family was questioned about you.',
    text: 'The border is closed and leaving is a crime. People still go, at night, with a guide or alone. (Approximation: the route is general.)',
    options: [...to.map((c) => O(`to_${c}`, `🌍 Try for ${nameOf(c)}`, { odds: 0.35, tone: 'danger', land: { to: c, visa: y < 1951 ? 'refugee' : 'asylum', text: `You got out and reached ${nameOf(c)}.` } })),
      O('alone', '🏃 Go alone at night', { odds: 0.2, tone: 'danger', land: { to: to[0] ?? 'US', visa: y < 1951 ? 'refugee' : 'asylum', text: 'You got out.' } }), WAIT] };
}

/** The way out from where you are this year: { key, icon, title, text, hint, verb, options, offense, absentia, family }. */
export function defectionPlan(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (inGDR(state)) return eastGermany(state, y);
  if (c === 'KP' && y >= 1948) return northKorea(state, y);
  if ((c === 'KP' || c === 'KR') && y < 1910) return joseon(state, y);
  if (sovietRule(state)) return soviet(state, y);
  const by = { HU: hungary, CZ: czech, SK: czech, PL: poland, RO: romania, BG: bulgaria, AL: albania, CN: china, VN: vietnam, KH: cambodia, JP: tokugawa, AF: afghanistan, IQ: iraq, SY: syria, ET: derg, OM: oman, MN: mongolia };
  return (by[c] ?? fallback)(state, y);
}

/* ------------------------------------------------------------------ */
/* The attempt                                                          */
/* ------------------------------------------------------------------ */

/** Who stays behind, in words. */
function leftBehind(state) {
  const names = [];
  const sp = spouseOf(state);
  if (sp) names.push(`your ${sp.gender === 'female' ? 'wife' : sp.gender === 'male' ? 'husband' : 'spouse'}`);
  if (livingChildren(state).length) names.push('your children');
  if (parentsOf(state).some((p) => p.alive)) names.push('your parents');
  return names.length ? names.join(', ').replace(/, ([^,]*)$/, ' and $1') : null;
}

const WEST_OFFENSE = (id) => OFFENSES[id] ? id : 'illegalBorder';

export function resolveDefection(ctx, data, optionId) {
  const { state, rng } = ctx;
  const plan = defectionPlan(state);
  const opt = plan.options.find((o) => o.id === optionId);
  if (!opt || optionId === 'wait') return ctx.log('Not this year. You kept the thought to yourself.', '🏠', 'info');
  if (opt.fee) {
    const sum = opt.wageFee ? Math.round(opt.fee * wageScale(state)) : ctx.today(opt.fee);
    if (!ctx.spend(sum, plan.key === 'kp' ? 'Defection broker' : 'Paid for the way out', { allowDebt: true })) return undefined;
  }
  const from = cc(state);
  const y = yearNow(state);
  if (!rng.chance(opt.odds)) {
    if (opt.refused) {
      if (opt.fired && state.career?.job) ctx.emit('career:resign', { reason: 'Dismissed after applying to leave', fired: true });
      ctx.stat('stress', 4);
      return ctx.log(opt.refused, '📝', 'warn');
    }
    if (opt.death && rng.chance(opt.death[0])) return ctx.die(opt.death[1]);
    ctx.log(opt.caughtText ?? 'You were caught before you got out.', '⛓️', 'bad');
    ctx.emit('legal:offense', { offenseId: WEST_OFFENSE(opt.offense ?? plan.offense), context: opt.context ?? 'attempted defection', caught: true, evidence: 0.99 });
    return undefined;
  }
  if (opt.lost && rng.chance(opt.lost[0])) return ctx.die(opt.lost[1]);
  if (opt.pirates && rng.chance(0.3)) {
    ctx.stat('health', -8);
    ctx.stat('happiness', -6);
    ctx.log('Pirates stopped the boat in the Gulf of Thailand. They took the gold, the rings, everything; you do not speak of the rest.', '🏴‍☠️', 'bad');
  }
  const dest = typeof opt.land === 'function' ? opt.land(state, rng) : opt.land;
  if (!dest) return undefined;
  if (dest.region) {
    changeRegion(ctx, dest.region, dest.text, { voluntary: true, crossBorder: true });
  } else {
    if (dest.city) ensureMigration(state).toCity = dest.city;
    if (dest.citizen) state.character.citizenships = [...new Set([...(state.character.citizenships ?? [from]), dest.to])];
    flee(ctx, dest.to, { why: 'defection', visa: dest.visa, reason: dest.text });
    if (cc(state) === from) return ctx.log('At the last moment it fell through. You came home and said nothing.', '🏠', 'warn');
  }
  const g = (state.regime ??= {});
  g.defected = { from, year: y, route: plan.key, to: dest.region ? 'west' : dest.to };
  if (dest.grant) ctx.earn(Math.round(dest.grant * wageScale(state)), dest.hanawon ? 'Resettlement grant (Hanawon)' : 'Resettlement grant');
  ctx.stat('happiness', 12);
  ctx.stat('stress', 6);
  if (dest.hanawon) ctx.log(`South Korea recognises you as a citizen. Three months at Hanawon taught you how to use a bank card, a subway map and ${y >= 2010 ? 'a smartphone' : 'a mobile phone'}.`, '🇰🇷', 'milestone');
  else if (plan.key === 'gdr') ctx.log('As a German under the Basic Law you were a citizen of the Federal Republic from the day you arrived: a West German passport, and the start-up money for new arrivals.', '🇩🇪', 'milestone');
  // At home: tried in your absence; the family pays.
  if (plan.absentia) addRecord(state, { offenseId: plan.absentia.offense, name: OFFENSES[plan.absentia.offense]?.name ?? 'Illegal departure', severity: 'felony', age: state.character.age, sentence: plan.absentia.sentence, country: from, absentia: true });
  const who = leftBehind(state);
  if (!opt.family && plan.family) ctx.log(`${who ? `You left behind ${who}. ` : ''}${plan.family}`, '🏚️', 'warn');
  return undefined;
}
