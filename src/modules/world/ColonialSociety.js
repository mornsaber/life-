/**
 * The other places in colonial society: the settlers at the top, and the communities in between.
 * (world/Standing.js is the law of who was who; world/ColonialLife.js the colonial services.)
 *
 *   Settlers        the club (and its blackball), the household's servants and what you pay them,
 *                   the settlers' own politics (the Legislative Council's European seats), the
 *                   Emergencies from the farmhouse (Kenya 1952–60: the Kenya Police Reserve;
 *                   Malaya 1948–60: the planters' guards), and going "home" at independence
 *                   (Kenya 1963, Zambia 1964, Zimbabwe 1980) or staying on.
 *   Anglo-Indians   the railways, telegraphs and customs kept posts for them; in 1947 a choice
 *                   between India and Britain (Australia's White Australia policy kept most out).
 *   Asians of East Africa  the duka, the shop that was every town's bank and store; Kenya's
 *                   Trade Licensing Act (1967) and the race to Britain before the Commonwealth
 *                   Immigrants Act closed the door (March 1968); Tanzania's 1971 building seizures.
 *   Chinese of Southeast Asia  Malaya's New Villages (the Briggs Plan, 1950–52), 13 May 1969;
 *                   the Indies and Indonesia: the 1959 ban on village traders, 1965–66, May 1998.
 *   Lebanese of West Africa  the trading house between the European firms and the market;
 *                   Nigeria's Indigenisation Decrees (1972, 1977).
 *
 * And the lines inside a nation: caste in India (the well and the temple, Ambedkar's conversion at
 * Nagpur in 1956), Northern Ireland's Catholics (civil rights 1968, internment 1971, the Troubles,
 * the Good Friday Agreement), and the Windrush generation (1948–73, and the scandal of 2018).
 *
 * Its own random stream. state.colonialSociety = { seen: {}, club, servants }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonialHere } from './Eras.js';
import { groupHere, casteOf, confessionOf } from '../people/Ancestry.js';
import { stateIdOf } from '../life/Regions.js';
import { COUNTRIES } from './Countries.js';
import { arrive } from './Migration.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';
import { hire } from '../career/CareerEngine.js';
import { wageScale } from '../economy/EraEconomy.js';
import { toneRegion } from '../people/SkinTone.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 4271) ^ (state.character.age * 911 + 0xc5c + salt)) >>> 0);
const ensure = (state) => (state.colonialSociety ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key]) return false; s.seen[key] = yearNow(state); return true; };
const sum = (state, today) => Math.round(today * wageScale(state));
const SETTLER_COLONIES = ['KE', 'ZW', 'ZM', 'NA', 'DZ', 'AO', 'MZ', 'TN', 'MA', 'MY', 'IN', 'CD', 'ID'];
/** Independence, and the settlers' choice: [year, where "home" was, the other way out]. */
const GOING_HOME = { KE: [1963, 'GB', 'ZA'], ZM: [1964, 'GB', 'ZA'], ZW: [1980, 'GB', 'ZA'] };
const SERVANT = { KE: 'houseboy', ZW: 'cook-boy', ZM: 'houseboy', IN: 'bearer', MY: 'amah', ID: 'baboe', DZ: 'fatma', CD: 'boy', AO: 'criado', MZ: 'criado' };

function settler(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const s = ensure(state);
  const home = GOING_HOME[c];
  // Going home, or staying on.
  if (home && y === home[0] && once(state, 'goingHome')) {
    return void ctx.prompt({ type: 'colonialSociety.goingHome', icon: '🧳', title: 'Uhuru', text: c === 'ZW' ? 'Mugabe has won the election. "Rhodies" are selling farms for what they can get; some say "take the gap" south, some say stay and see.' : 'Independence: the flag comes down at midnight. Some settlers are selling up for Britain or the south; the new government says the farms are safe, for now.', options: [
      { id: home[1], label: `🇬🇧 Go "home" to ${COUNTRIES[home[1]]?.name ?? home[1]}`, hint: 'A country you may never have lived in' },
      { id: home[2], label: `🧳 Go south to ${COUNTRIES[home[2]]?.name ?? home[2]}`, hint: 'The same life, for a while longer' },
      { id: 'stay', label: '🏡 Stay on', hint: 'A citizen of the new country, or a guest in it' },
    ], data: {} });
  }
  if (!colonialHere(state) || !SETTLER_COLONIES.includes(c)) return;
  // The Emergency, from the farmhouse.
  if (c === 'KE' && y >= 1952 && y <= 1956 && a >= 18 && a <= 50 && once(state, 'kprEmergency')) {
    return void ctx.prompt({ type: 'colonialSociety.emergency', icon: '🔦', title: 'The Kenya Police Reserve', text: 'Mau Mau. Every farmhouse in the Highlands has a revolver on the dining table. The Kenya Police Reserve wants men for the screening teams and the patrols.', options: [
      { id: 'kpr', label: '🔦 Join the Kenya Police Reserve', hint: 'Patrols, screenings, and things done in the camps you won\'t talk about' },
      { id: 'farm', label: '🏡 Guard your own farm', hint: 'A Home Guard post at the gate' },
    ], data: {} });
  }
  if (c === 'MY' && y >= 1948 && y <= 1955 && a >= 20 && once(state, 'malayaEmergency')) {
    ctx.stat('stress', 6);
    return void ctx.log('The Emergency: the planters drive in armoured cars to the estate, with special constables on the tappers\' paths. Three planters were shot this year.', '🪖', 'warn');
  }
  // The club.
  if (a >= 21 && !s.club && once(state, 'club')) {
    return void ctx.prompt({ type: 'colonialSociety.club', icon: '🍸', title: 'The Club', text: 'You have been proposed for the club: the bar, the tennis, the library of old Punch, and the dances. Members are European. Somebody may blackball you anyway.', options: [
      { id: 'join', label: '🍸 Stand for election', hint: 'The subscription, and the society' },
      { id: 'no', label: '🙅 Decline', hint: 'Talked about' },
    ], data: {} });
  }
  // The household.
  if (a >= 25 && !s.servants && once(state, 'servants')) {
    const word = SERVANT[c] ?? 'servant';
    return void ctx.prompt({ type: 'colonialSociety.servants', icon: '🧹', title: 'The Household', text: `Everyone has servants here: a cook, a ${word}, a gardener, a nanny for the children. The going rate is a few shillings a month and a room behind the kitchen.`, options: [
      { id: 'going', label: '💰 Pay the going rate', hint: 'As everyone does' },
      { id: 'fair', label: '🤝 Pay well, and send their children to school', hint: 'Your neighbours say you\'ll spoil them' },
    ], data: { word } });
  }
  if (s.club && rng.chance(0.05) && once(state, `clubLife${Math.floor(y / 8)}`)) {
    return void ctx.log(rng.pick(['Sundowners on the club verandah, and the same six conversations about the price of coffee and the Colonial Office.', 'The club\'s annual dance: a band down from the capital, and a fight in the car park over somebody\'s wife.', 'A newly arrived district officer was blackballed at the club. Nobody would say why; everybody knew.']), '🍸', 'info');
  }
}

function anglo(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  const c = cc(state);
  if (!['IN', 'PK', 'BD', 'MM'].includes(c)) return;
  // The railways' reserved posts.
  if (y < 1947 && a >= 17 && a <= 24 && !state.career?.job && once(state, 'railways')) {
    return void ctx.prompt({ type: 'colonialSociety.railways', icon: '🚂', title: 'The Railway Colony', text: 'The railways keep posts for the community: drivers, guards, station masters. A place in the railway colony, with its institute, its dances and its own church.', options: [
      { id: 'take', label: '🚂 Join the railway', hint: 'A post kept for Anglo-Indians' },
      { id: 'no', label: '🙅 Something else', hint: 'Your own way' },
    ], data: {} });
  }
  if (y >= 1947 && y <= 1962 && a >= 18 && once(state, 'exodus')) {
    return void ctx.prompt({ type: 'colonialSociety.angloExodus', icon: '🧳', title: 'Where Is Home?', text: 'The British have gone. The reserved posts end in ten years, and English-medium schools are under pressure. Half the community is applying to leave: Britain takes them; Australia, with its White Australia policy, takes the fair-skinned.', options: [
      { id: 'GB', label: '🇬🇧 Go to Britain', hint: 'Cold, grey, and "home"' },
      { id: 'AU', label: '🇦🇺 Apply to Australia', hint: 'If they\'ll have you' },
      { id: 'stay', label: '🇮🇳 Stay: this is home', hint: 'Indian, and Anglo-Indian' },
    ], data: {} });
  }
}

function eastAfricanAsian(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  if (!['KE', 'UG', 'TZ'].includes(c) || state.character.age < 16) return;
  if (c === 'KE' && y >= 1967 && y <= 1968 && once(state, 'race1968')) {
    return void ctx.prompt({ type: 'colonialSociety.kenyaAsians', icon: '✈️', title: 'Before the Door Closes', text: 'The Trade Licensing Act takes non-citizens\' licences; and London is rushing through a bill to stop Kenya\'s Asians using their British passports. Thousands are on every flight out.', options: [
      { id: 'GB', label: '✈️ Get on a plane to London now', hint: 'Before 1 March' },
      { id: 'stay', label: '🏪 Stay and take Kenyan citizenship', hint: 'If they\'ll grant it' },
    ], data: {} });
  }
  if (c === 'TZ' && y === 1971 && once(state, 'tz1971')) {
    ctx.stat('happiness', -8);
    return void ctx.log('The Acquisition of Buildings Act: the state took every building worth more than 100,000 shillings. The family\'s block of flats in Dar is the government\'s now.', '🏚️', 'bad');
  }
  if (rng.chance(0.05) && once(state, `duka${Math.floor(y / 8)}`)) {
    ctx.earn(sum(state, 2500), 'The duka');
    return void ctx.log(rng.pick(['The duka at the crossroads did well this year: sugar, paraffin, cloth by the yard, and credit to every family till harvest.', 'You lent money to half the district against the coffee crop. That\'s what a duka is, besides a shop.']), '🏪', 'good');
  }
}

function southeastAsianChinese(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'MY' && y >= 1950 && y <= 1952 && once(state, 'newVillage')) {
    ctx.stat('happiness', -8);
    return void ctx.log('The Briggs Plan: soldiers came at dawn, burned the squatter huts on the jungle edge, and moved everyone into a New Village behind barbed wire and floodlights, with a curfew and food searches at the gate.', '🏘️', 'bad');
  }
  if (c === 'MY' && y === 1969 && once(state, 'may13')) return void ctx.log('13 May: after the election, rioting in Kuala Lumpur. Hundreds dead, a curfew, and afterwards the New Economic Policy.', '🔥', 'bad');
  if (c === 'ID' && y >= 1959 && y <= 1960 && once(state, 'pp10')) return void ctx.log('Presidential Regulation 10: foreign Chinese traders banned from the villages. Thousands of families moved to the towns, or "returned" to a China they had never seen.', '📜', 'bad');
  if (c === 'ID' && y >= 1965 && y <= 1966 && once(state, 'g30s')) { ctx.stat('stress', 12); return void ctx.log('After the coup of 30 September: the killings of communists, real and accused, across Java and Bali, and Chinese families hiding behind locked shutters.', '🕯️', 'bad'); }
  if (c === 'ID' && y === 1998 && once(state, 'may98')) { ctx.stat('stress', 12); return void ctx.log('May 1998: the riots in Jakarta. Chinese shops burned, and worse. Your family sat it out behind a sign on the door saying "Pribumi" (native-owned).', '🔥', 'bad'); }
}

function levantine(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (state.character.age < 18) return;
  if (cc(state) === 'NG' && (y === 1972 || y === 1977) && once(state, `indigenise${y}`)) {
    return void ctx.prompt({ type: 'colonialSociety.indigenise', icon: '📜', title: 'The Indigenisation Decree', text: 'The decree lists the businesses foreigners may no longer own, and those where Nigerians must hold most of the shares. Your trading house is on the list.', options: [
      { id: 'sell', label: '🤝 Sell to a Nigerian partner', hint: 'At the price on offer' },
      { id: 'front', label: '🎭 Find a front man', hint: 'Everyone does; it\'s a crime', tone: 'danger' },
    ], data: {} });
  }
  if (rng.chance(0.05) && once(state, `trade${Math.floor(y / 8)}`)) {
    ctx.earn(sum(state, 3000), 'The trading house');
    return void ctx.log(rng.pick(['You bought the groundnut crop up-country and sold it to the French firms at the port, as your uncle did.', 'Cloth, enamel basins, transistor radios: the store sells what the market wants, on credit.']), '🏪', 'good');
  }
}

/** The Windrush generation: Commonwealth citizens who came to Britain to work, 1948–1973, and the scandal of 2018. */
const COMMONWEALTH_REGIONS = ['caribbean', 'south_asia', 'africa'];
function windrush(ctx) {
  const { state } = ctx;
  const w = ensure(state).windrush;
  if (!w || cc(state) !== 'GB' || state.character.age < 18) return false;
  const y = yearNow(state);
  if (y === 2018 && w.arrived < 1973 && !isCitizenOfGB(state) && once(state, 'windrushScandal')) {
    ctx.prompt({ type: 'colonialSociety.windrushScandal', icon: '✉️', title: 'A Letter from the Home Office', text: `You came here in ${w.arrived}, as a child of the Commonwealth with every right to. Now a letter says you have no proof of your right to be here: the "hostile environment". Your employer has been told to let you go; the NHS wants a bill paid.`, options: [
      { id: 'fight', label: '📰 Go to your MP and the papers', hint: 'The Guardian is collecting cases' },
      { id: 'quiet', label: '🤐 Keep your head down and gather papers', hint: 'Fifty years of payslips' },
    ], data: {} });
    return true;
  }
  return false;
}
/** Caste in India: the well and the temple, Ambedkar's conversion (1956), reserved places. */
function casteScenes(ctx, rng) {
  const { state } = ctx;
  const caste = casteOf(state);
  if (caste !== 'dalit' || cc(state) !== 'IN') return false;
  const y = yearNow(state);
  if (y === 1956 && state.character.age >= 16 && once(state, 'nagpur')) {
    ctx.prompt({ type: 'colonialSociety.nagpur', icon: '☸️', title: 'Nagpur, October 1956', text: 'Dr Ambedkar, who wrote the constitution, is leaving Hinduism: on 14 October at Nagpur he will take the Three Refuges and the Five Precepts, and has called on the "untouchables" to follow him into Buddhism. Hundreds of thousands are going.', options: [
      { id: 'convert', label: '☸️ Go to Nagpur, and convert', hint: 'Out of caste, if not out of the village\'s eyes' },
      { id: 'stay', label: '🕉️ Stay in your family\'s faith', hint: 'Change it from inside' },
    ], data: {} });
    return true;
  }
  if (rng.chance(y < 1950 ? 0.06 : 0.03) && once(state, `caste${Math.floor(y / 8)}`)) {
    ctx.stat('happiness', -5);
    ctx.log(rng.pick(y < 1950 ? ['You were beaten for drawing water from the upper-caste well in a drought year.', 'At school you sat outside the classroom door, on the step, and listened.', 'The temple priest had the steps washed after your shadow fell on them.'] : ['A clerk read your surname and your file went to the bottom of the pile.', 'The landlord in the city asked your caste before your name, and the flat was let.', 'Your reserved seat at the college: classmates called you a "quota" student all year.']), '🚫', 'warn');
    return true;
  }
  return false;
}
/** Northern Ireland, 1968–1998: civil rights, internment, the long war. */
function ulsterScenes(ctx, rng) {
  const { state } = ctx;
  if (cc(state) !== 'GB' || stateIdOf(state) !== 'GB-NIR') return false;
  const y = yearNow(state);
  const conf = confessionOf(state);
  const a = state.character.age;
  if (conf === 'catholic' && y === 1968 && a >= 16 && once(state, 'nicra')) {
    ctx.prompt({ type: 'colonialSociety.nicra', icon: '✊', title: 'Duke Street, Derry', text: 'The Civil Rights Association is marching on 5 October for "one man, one vote", fair housing and fair jobs. The Minister of Home Affairs has banned it. The RUC will be waiting.', options: [
      { id: 'march', label: '✊ March', hint: 'Batons, and the television cameras' },
      { id: 'home', label: '🏠 Stay home', hint: 'Watch it on the news' },
    ], data: {} });
    return true;
  }
  if (conf === 'catholic' && state.character.gender !== 'female' && y === 1971 && a >= 18 && a <= 45 && rng.chance(0.08) && once(state, 'internment')) {
    ctx.stat('stress', 20);
    ctx.stat('health', -6);
    ctx.log('Operation Demetrius, 9 August: soldiers took you from your bed at 4 a.m. Internment without trial in Long Kesh, the hoods, the noise. You were never charged.', '⛓️', 'bad');
    return true;
  }
  if (y === 1972 && once(state, 'bloodySunday')) { ctx.stat('stress', 6); ctx.log('Bloody Sunday in Derry: thirteen marchers shot dead by the Paras. Everything got worse after that.', '🕯️', 'bad'); return true; }
  if (y === 1998 && a >= 18 && once(state, 'gfa')) { ctx.stat('happiness', 6); ctx.log('You voted in the referendum on the Good Friday Agreement. 71 per cent said yes.', '🕊️', 'milestone'); return true; }
  if (y >= 1970 && y < 1998 && rng.chance(0.05) && once(state, `troubles${Math.floor(y / 5)}`)) {
    ctx.stat('stress', 6);
    ctx.log(rng.pick(['A bomb in the town centre on a Saturday afternoon. The warning came too late.', 'The army searched your street at dawn, house by house.', 'A neighbour was shot on his doorstep. Nobody saw anything.', 'Another funeral, another cortège through the estate.']), '💥', 'bad');
    return true;
  }
  return false;
}
const isCitizenOfGB = (state) => (state.migration?.citizenships ?? []).includes('GB') || (state.migration?.birthCountry ?? 'GB') === 'GB';

export const ColonialSocietyModule = {
  id: 'colonialSociety',
  order: 14.6,
  setup(engine) {
    // Coming to Britain from the Commonwealth, 1948–1973: the Windrush years.
    engine.bus.on('migration:moved', (payload) => {
      const ctx = payload?.ctx;
      const state = ctx?.state ?? engine.state;
      if (!state || payload.to !== 'GB') return;
      const y = yearNow(state);
      const from = state.migration?.birthCountry ?? payload.from;
      if (y < 1948 || y > 1973 || !COMMONWEALTH_REGIONS.includes(toneRegion(from))) return;
      ensure(state).windrush = { arrived: y, from };
      if (ctx && y <= 1962) ctx.log(y === 1948 ? 'You came over on the Empire Windrush, with 491 others, to Tilbury, in your best suit.' : 'You came to the "mother country" with a cardboard suitcase and a letter from a cousin in Brixton. It was colder than anyone had said.', '🚢', 'milestone');
    });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || state.character.age < 16 || state.prompts.some((p) => p.type?.startsWith('colonialSociety.'))) return;
    if (windrush(ctx)) return;
    const rng = rngOf(state);
    if (casteScenes(ctx, rng) || ulsterScenes(ctx, rng)) return;
    const g = groupHere(state);
    if (g === 'white') return void settler(ctx, rng);
    if (g === 'mixed') return void anglo(ctx, rng);
    if (g === 'indian') return void eastAfricanAsian(ctx, rng);
    if (g === 'chinese') return void southeastAsianChinese(ctx, rng);
    if (g === 'levantine') return void levantine(ctx, rng);
    return undefined;
  },
  resolvers: {
    goingHome(ctx, data, optionId) { return goTo(ctx, optionId, optionId === 'GB' ? 'You sold the farm for a fraction of its worth and flew to Gatwick. England was smaller and greyer than your parents had promised.' : 'You loaded the car and drove south, with the dogs.'); },
    emergency(ctx, data, optionId) {
      ctx.stat('stress', 8);
      if (optionId === 'kpr') return ctx.log('You served in the Kenya Police Reserve: night patrols, roadblocks, and the screening camps. Some of what was done there came out at the Hola inquiry; some never did.', '🔦', 'warn');
      return ctx.log('You stayed on the farm with a revolver and a Home Guard post at the gate. The labour lines were "screened" twice.', '🏡', 'info');
    },
    club(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'join') return ctx.log('You declined the club. It was noticed.', '🍸', 'info');
      if (rngOf(state, 1).chance(0.15)) return ctx.log('Blackballed. One black ball in the box was enough. Nobody would say who.', '⚫', 'bad');
      ensure(state).club = yearNow(state);
      ctx.spend(Math.min(state.finances.cash, sum(state, 400)), 'Club subscription');
      ctx.stat('happiness', 4);
      return ctx.log('Elected to the club. A bar chit in your name, and a seat on the verandah at sundown.', '🍸', 'good');
    },
    servants(ctx, data, optionId) {
      const { state } = ctx;
      ensure(state).servants = optionId;
      if (optionId === 'fair') { ctx.spend(Math.min(state.finances.cash, sum(state, 1500)), 'Servants\' wages and school fees'); return ctx.log(`You paid your ${data.word} and the rest properly and put their children through school. One of them became a teacher; your neighbours never forgave you.`, '🤝', 'good'); }
      ctx.spend(Math.min(state.finances.cash, sum(state, 300)), 'Servants\' wages');
      return ctx.log(`You paid what everyone paid. Your ${data.word} has worked for you for years; you realise one day you don't know his surname.`, '🧹', 'info');
    },
    railways(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'take') return ctx.log('You went your own way, outside the railway colony.', '🚂', 'info');
      const p = PROFESSIONS.steamRailway ?? PROFESSIONS.railroad;
      try { hire(ctx, { professionId: p.id, levelId: p.levels[0].id, employer: createEmployer(rngOf(state, 2), state, p, state.character.regionId) }); } catch { /* the hiring rules of the day */ }
      return ctx.log('You joined the railway: a uniform, a quarter in the railway colony, and the Saturday dance at the institute.', '🚂', 'milestone');
    },
    angloExodus(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed. The community grew smaller every year; the Christmas dance went on.', '🇮🇳', 'info');
      if (optionId === 'AU' && !rngOf(ctx.state, 3).chance(0.4)) return ctx.log('Australia House turned you down: "not of predominantly European descent". White Australia.', '🚫', 'bad');
      return goTo(ctx, optionId, optionId === 'GB' ? 'You sailed for Tilbury. In England they called you Indian; in India they had called you English.' : 'You emigrated to Perth, and kept quiet about your grandmother.');
    },
    nagpur(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'convert') return ctx.log('You stayed in your family\'s faith, and fought caste from inside it.', '🕉️', 'info');
      const c = state.community;
      if (c?.faith) c.faith.traditionId = 'buddhist';
      ctx.stat('happiness', 6);
      return ctx.log('At Nagpur, with half a million others, you took the Three Refuges. "I was born a Hindu," Ambedkar said, "but I will not die one." Nor will you.', '☸️', 'milestone');
    },
    nicra(ctx, data, optionId) {
      if (optionId !== 'march') return ctx.log('You watched it on the television: the RUC batoning a Westminster MP in Duke Street. The Troubles began that night, some say.', '📺', 'info');
      ctx.stat('health', -5);
      return ctx.log('You marched in Duke Street. The RUC charged with batons and water cannon from both ends; the pictures went round the world.', '✊', 'warn');
    },
    windrushScandal(ctx, data, optionId) {
      const { state } = ctx;
      ctx.stat('stress', 15);
      ctx.stat('happiness', -10);
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Let go: no proof of the right to work' });
      if (optionId === 'fight') return ctx.log('Your story ran on the front page. The Home Secretary resigned, the Prime Minister apologised, and the papers came through. The compensation scheme took four years.', '📰', 'warn');
      return ctx.log('You spent a year gathering fifty years of school reports, payslips and letters. In the end a Windrush taskforce caseworker confirmed what you already knew.', '📂', 'warn');
    },
    kenyaAsians(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed, applied for citizenship, and waited. The licence came in the end; for others it didn\'t.', '🏪', 'info');
      return goTo(ctx, 'GB', 'You flew to Heathrow with your British passport a week before the Act. Leicester, then a shop of your own.');
    },
    indigenise(ctx, data, optionId) {
      if (optionId === 'sell') { ctx.stat('happiness', -6); return ctx.log('You sold 60 per cent to a Nigerian partner at the government\'s price, and kept running the business for him.', '🤝', 'warn'); }
      ctx.emit('legal:offense', { offenseId: 'falsifiedRecords', context: 'fronting under the Indigenisation Decree', caught: rngOf(ctx.state, 4).chance(0.2), evidence: 0.5 });
      return ctx.log('A cousin\'s driver is the "owner" on paper now. Everyone knows; everyone pays someone.', '🎭', 'warn');
    },
  },
};

function goTo(ctx, to, reason) {
  if (to === 'stay' || !COUNTRIES[to]) return ctx.log('You stayed on.', '🏡', 'info');
  try { return arrive(ctx, to, { visa: 'resident', reason }); } catch { return ctx.log(reason, '🧳', 'info'); }
}

