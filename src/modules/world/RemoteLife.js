/**
 * Life at the edges: the Pacific islands, the Arctic and the Australian outback.
 *
 *   Islands     the supply ship that is late, the medical evacuation that depends on it; Nauru's
 *               phosphate (the British Phosphate Commissioners, 1920–68) and its money running out;
 *               Banaba's people moved to Rabi in Fiji (1945); the bombs: Bikini (1946), Castle
 *               Bravo's fallout on Rongelap (1 March 1954), the British tests at Kiritimati
 *               (Operation Grapple, 1957–58); leaving for New Zealand (the Pacific Access Category,
 *               2002) and Tuvalu's Falepili Union with Australia (signed 2023).
 *   Greenland   the polar night; the 22 children sent to Denmark in 1951 to be made Danish;
 *               the Inughuit moved from Uummannaq for the Thule air base (1953); the B-52 crash at
 *               Thule (21 January 1968); the coil campaign (1966–75); leaving the EEC (vote 1982);
 *               self-rule (vote 2008). (Qullissat's closing is RegionalEpisodes'.)
 *   Inuit of Canada  disc numbers (1941–78), the sled dogs shot (1950s–60s), tuberculosis and the
 *               ship south to the sanatorium (1950s), Nunavut (1 April 1999). (Residential schools
 *               and the High Arctic relocation are Standing's and HardTimes'.)
 *   Sámi        Norway's Norwegianisation and the boarding schools, Sweden's nomad schools
 *               (1913–62) and the State Institute for Racial Biology (Uppsala, 1922), the Alta
 *               dam protests (1979–81), Chernobyl's fallout on the reindeer (1986), and the Sámi
 *               parliaments (Norway 1989, Sweden 1993, Finland 1996).
 *   Outback     the nearest doctor days away; the Flying Doctor from 1928 (the Australian Inland
 *               Mission's Aerial Medical Service at Cloncurry; Royal from 1955) called up on
 *               Traeger's pedal wireless (1929); School of the Air (Alice Springs 1951, Broken Hill
 *               1956, Kalgoorlie 1962); the Ghan reaching Alice Springs (1929); the Gurindji
 *               walk-off at Wave Hill (1966); Uluru handed back (26 October 1985).
 *
 * Its own random stream. state.remoteLife = { seen: {}, sami, inuit }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { groupHere } from '../people/Ancestry.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 7177) ^ (state.character.age * 389 + 0x7e1 + salt)) >>> 0);
const ensure = (state) => (state.remoteLife ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key]) return false; s.seen[key] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('remoteLife.'));
const female = (state) => state.character.gender === 'female';

export const ISLANDS = ['FJ', 'KI', 'MH', 'TV', 'SB', 'VU', 'WS', 'TO', 'NR', 'PW', 'FM', 'NU', 'TK', 'PN', 'CK', 'WF', 'NF', 'CX', 'CC'];
export const OUTBACK = ['alicesprings', 'brokenhill', 'kalgoorlie', 'longreach', 'mountisa', 'bourke', 'cooberpedy', 'katherine', 'tennantcreek', 'broome', 'portaugusta'];
/** School of the Air: the year each base opened (Approximation: the nearest base for each outback town). */
const AIR_SCHOOL = { alicesprings: 1951, tennantcreek: 1951, katherine: 1968, cooberpedy: 1951, brokenhill: 1956, bourke: 1956, kalgoorlie: 1962, longreach: 1960, mountisa: 1964, broome: 1960, portaugusta: 1958 };
/** Northern regions where a Sámi heritage is drawn. Approximation: Sámi are a minority there too. */
const SAPMI = ['tromso', 'bardufoss', 'lycksele', 'storuman', 'umea', 'rovaniemi'];
const where = (state) => state.character.regionId;

export const flyingDoctor = (y) => (y < 1928 ? null : y < 1934 ? 'the Australian Inland Mission\'s Aerial Medical Service' : y < 1942 ? 'the Australian Aerial Medical Services' : y < 1955 ? 'the Flying Doctor Service' : 'the Royal Flying Doctor Service');

/** Who you are, here: Sámi or Inuit, drawn once. */
function heritage(state, rng) {
  const r = ensure(state);
  if (r.sami == null && ['NO', 'SE', 'FI'].includes(cc(state)) && SAPMI.includes(where(state))) r.sami = groupHere(state) === 'white' && rng.chance(0.15);
  // Approximation: about one in eight of Canada's indigenous people is Inuit in the period sources.
  if (r.inuit == null && cc(state) === 'CA' && groupHere(state) === 'indigenous') r.inuit = rng.chance(0.12);
}

export function remoteKind(state) {
  const c = cc(state);
  if (ISLANDS.includes(c)) return 'island';
  if (c === 'GL') return 'greenland';
  if (c === 'SJ') return 'svalbard';
  if (c === 'AU' && OUTBACK.includes(where(state))) return 'outback';
  if (state.remoteLife?.inuit && c === 'CA') return 'inuit';
  if (state.remoteLife?.sami) return 'sami';
  return null;
}

function island(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const c = cc(state); const a = state.character.age;
  if (c === 'MH' && y === 1946 && a >= 6 && once(state, 'bikini')) { ctx.stat('stress', 6); return ctx.log('The Americans have moved the people of Bikini to Rongerik, "for the good of mankind and to end all world wars". Two atomic bombs went off over the lagoon in July.', '☢️', 'bad'); }
  if (c === 'MH' && y === 1954 && a >= 2 && once(state, 'bravo')) { ctx.stat('stress', 10); if (rng.chance(0.2)) { ctx.stat('health', -12); return ctx.log('1 March: Castle Bravo. A white powder fell like snow on Rongelap for hours; the children played in it. Two days later the Americans came to take everyone away, with burns and their hair falling out.', '☢️', 'bad'); } return ctx.log('1 March: Castle Bravo, a thousand times Hiroshima, at Bikini. The fallout fell on Rongelap and Utirik, and on a Japanese fishing boat.', '☢️', 'bad'); }
  if (c === 'KI' && y >= 1957 && y <= 1958 && a >= 6 && once(state, 'grapple')) return ctx.log('Operation Grapple: the British are testing their hydrogen bombs off Kiritimati and Malden. On test days you were taken out to sea on a ship, and told to turn your back and cover your eyes.', '☢️', 'warn');
  if (c === 'KI' && y === 1945 && a >= 4 && rng.chance(0.15) && once(state, 'banaba')) return go(ctx, 'FJ', 'The phosphate company and the colonial government moved the Banabans, whose island had been mined away, to Rabi in Fiji: a cold, wet place a thousand miles from home.');
  if (c === 'NR' && y >= 1920 && y < 1968 && a >= 16 && rng.chance(0.08) && once(state, `phosphate${Math.floor(y / 10)}`)) return ctx.log('The British Phosphate Commissioners\' cantilevers load the island onto ships for Australian farms. Nauruans get a few pence a ton; the island\'s middle is becoming a field of coral pinnacles.', '⛏️', 'warn');
  if (c === 'NR' && y >= 2000 && y <= 2005 && a >= 18 && once(state, 'trustGone')) { ctx.stat('stress', 8); return ctx.log('The phosphate is gone and so is the Royalties Trust\'s money, lost on bad investments abroad. The power goes off for days; the planes stop coming.', '📉', 'bad'); }
  if (c === 'TV' && y >= 2025 && a >= 18 && a <= 50 && once(state, 'falepili')) {
    return ctx.prompt({ type: 'remoteLife.leave', icon: '🌊', title: 'The Falepili Ballot', text: 'Under the Falepili Union, Australia will take 280 Tuvaluans a year to live, work and study, picked by ballot, as the sea comes up over the atolls.', options: [
      { id: 'AU', label: '🇦🇺 Enter the ballot', hint: 'A one-in-many chance' },
      { id: 'stay', label: '🏝️ Stay on Funafuti' },
    ], data: { odds: 0.2, text: 'Your name came up in the ballot. You flew to Australia with a suitcase and a mat your grandmother wove.' } });
  }
  if (['TO', 'TV', 'KI', 'FJ'].includes(c) && y >= 2002 && a >= 18 && a <= 45 && rng.chance(0.15) && once(state, 'pac')) {
    return ctx.prompt({ type: 'remoteLife.leave', icon: '✈️', title: 'The Pacific Access Ballot', text: 'New Zealand\'s Pacific Access Category takes a few hundred people a year from the islands, by ballot, if they can find a job offer in New Zealand.', options: [
      { id: 'NZ', label: '🇳🇿 Enter the ballot', hint: 'Then find a job in Auckland' },
      { id: 'stay', label: '🏝️ Stay home' },
    ], data: { odds: 0.15, text: 'You were drawn in the ballot and found work in a South Auckland factory. The remittances go home every fortnight.' } });
  }
  // The ship.
  if (a >= 4 && rng.chance(0.08) && once(state, `ship${Math.floor(y / 5)}`)) {
    ctx.stat('stress', 4);
    if (state.stats.health < 45 && y >= 1950) { ctx.stat('health', 6); return void ctx.log('You were ill enough to need the hospital in the capital. The medical evacuation waited a week for a plane with room.', '🛩️', 'warn'); }
    return void ctx.log(rng.pick(['The supply ship is three weeks late. The store has run out of rice, flour and kerosene; the island lives on fish, taro and coconut until it comes.', 'The ship came and went in an afternoon: the mail, the tinned fish, the school exam papers, and your cousin leaving for good.', 'A cyclone kept the ship away for a month. When it came, everyone was on the reef to watch the lighter come in.']), '🚢', 'info');
  }
  return undefined;
}

function greenland(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age;
  if (y === 1951 && a >= 6 && a <= 9 && rng.chance(0.03) && once(state, 'experiment')) {
    ctx.stat('happiness', -20); ctx.stat('stress', 15);
    for (const p of state.people?.list ?? []) if (['mother', 'father'].includes(p.relation)) p.relationship = Math.min(p.relationship ?? 50, 25);
    return ctx.log('The Danish authorities and Save the Children picked you as one of 22 children to be sent to Denmark and "made Danish". You came back a year and a half later to an orphanage in Nuuk, unable to speak to your own mother.', '🚢', 'bad');
  }
  if (y === 1953 && a >= 4 && rng.chance(0.05) && once(state, 'thule')) return ctx.log('The Inughuit of Uummannaq were told to leave within days: the American air base at Thule is expanding. The families moved by dog sled to Qaanaaq, 100 kilometres north, to tents.', '🛷', 'bad');
  if (y === 1968 && a >= 18 && a <= 50 && !female(state) && rng.chance(0.15) && once(state, 'crestedIce')) { ctx.earn(ctx.today(4000), 'Clean-up work at Thule air base'); return ctx.log('A B-52 carrying four hydrogen bombs crashed on the sea ice near Thule. You were hired for the clean-up, Project Crested Ice, scraping contaminated snow into tanks, in your own clothes.', '☢️', 'warn'); }
  if (female(state) && y >= 1966 && y <= 1975 && a >= 12 && a <= 25 && rng.chance(0.15) && once(state, 'spiral')) { ctx.stat('health', -6); ctx.stat('happiness', -8); return ctx.log('At the school medical a Danish doctor fitted you with a coil. Nobody asked you, or your parents. Thousands of Greenlandic girls and women were fitted in those years; it was half a century before an inquiry began.', '🏥', 'bad'); }
  if (y === 1982 && a >= 18 && once(state, 'eec')) return ctx.log('You voted in the referendum on the European Community. Greenland voted to leave, to keep its fish; it left on 1 February 1985, the first part of the Community ever to walk out.', '🗳️', 'info');
  if (y === 2008 && a >= 18 && once(state, 'selfRule')) { ctx.stat('happiness', 4); return ctx.log('You voted in the self-rule referendum. Three in four said yes: from National Day 2009 Kalaallisut is the official language, and the minerals under the ice are Greenland\'s.', '🗳️', 'good'); }
  if (a >= 8 && rng.chance(0.06) && once(state, `night${Math.floor(y / 8)}`)) { ctx.stat('stress', 4); return void ctx.log(rng.pick(['Two months without the sun. When it came back over the mountain, the whole town went out to see it.', 'The dogs howled all night at the sledge stakes. In the morning the sea ice was strong enough to go hunting seal.', 'The ship with the year\'s goods is stuck in the ice off the harbour. The store rations the coffee.']), '🌌', 'info'); }
  return undefined;
}

function inuit(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age;
  if (y >= 1941 && y < 1970 && a >= 1 && once(state, 'disc')) return ctx.log(`The government doesn't use your name: you are E${rng.int(1, 9)}-${rng.int(100, 2999)}, stamped on a leather disc you must wear or carry.`, '🏷️', 'warn');
  if (y >= 1955 && y <= 1965 && a >= 14 && rng.chance(0.15) && once(state, 'qimmiit')) { ctx.stat('happiness', -10); return ctx.log('The RCMP shot your family\'s sled dogs: loose dogs are a "hazard" in the settlement. Without the team you can\'t hunt or go back to the land.', '🐕', 'bad'); }
  if (y >= 1950 && y <= 1965 && rng.chance(0.06) && once(state, 'tb')) { ctx.stat('health', -10); ctx.stat('happiness', -10); return ctx.log('The X-ray on the C.D. Howe showed a shadow. You were kept on the ship and taken south to a sanatorium in Hamilton for two years. Some never came home; their families were not told where they were buried.', '🚢', 'bad'); }
  if (y === 1999 && a >= 10 && once(state, 'nunavut')) { ctx.stat('happiness', 8); return ctx.log('1 April 1999: Nunavut, "our land", is a territory of its own, with Inuktitut in the legislature at Iqaluit.', '🎉', 'milestone'); }
  return undefined;
}

function sami(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age; const c = cc(state);
  if (a === 7 && once(state, 'school')) {
    if (c === 'SE' && y >= 1913 && y <= 1962) return ctx.log('Your family herds reindeer, so the law says you go to the nomad school, a turf hut school, taught just enough to stay a herder: "a Lapp shall remain a Lapp".', '🏫', 'warn');
    if (y >= 1880 && y <= 1965) { ctx.stat('happiness', -6); return ctx.log(`You were sent away to the boarding school. ${c === 'NO' ? 'Norwegian' : c === 'FI' ? 'Finnish' : 'Swedish'} only: the teachers punished you for speaking Sámi, and by the end you were ashamed to.`, '🏫', 'bad'); }
  }
  if (c === 'SE' && y >= 1922 && y <= 1935 && a >= 8 && rng.chance(0.08) && once(state, 'rasbiologi')) { ctx.stat('happiness', -6); return ctx.log('Men from the State Institute for Racial Biology came to the school to measure the Sámi children\'s skulls and photograph them undressed.', '📏', 'bad'); }
  if (c === 'NO' && y === 1979 && a >= 16 && once(state, 'alta')) {
    return ctx.prompt({ type: 'remoteLife.alta', icon: '🏞️', title: 'The Alta River', text: 'The state will dam the Alta-Kautokeino river through reindeer land. Sámi activists have put up a lavvo outside the Storting and gone on hunger strike.', options: [
      { id: 'join', label: '⛺ Join the protest', hint: 'At the Storting, or chained at Stilla' },
      { id: 'no', label: '🏠 Stay out of it' },
    ], data: {} });
  }
  if ((c === 'SE' || c === 'NO') && y === 1986 && a >= 14 && once(state, 'chernobyl')) { ctx.stat('stress', 6); return ctx.log('Chernobyl\'s rain fell on the summer grazing. The reindeer meat is too radioactive to sell; tens of thousands of animals were slaughtered and buried.', '☢️', 'bad'); }
  const parl = { NO: 1989, SE: 1993, FI: 1996 }[c];
  if (parl && y === parl && a >= 18 && once(state, 'samediggi')) { ctx.stat('happiness', 4); return ctx.log('You voted in the first election to the Sámi Parliament.', '🗳️', 'good'); }
  return undefined;
}

function outback(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age; const w = where(state);
  if (a === 6 && once(state, 'school')) {
    if (AIR_SCHOOL[w] && y >= AIR_SCHOOL[w]) return ctx.log('Your school is a radio set on the station verandah: School of the Air. Your classmates are voices hundreds of kilometres away; the lessons come back by the mail plane, marked.', '📻', 'info');
    if (y >= 1916) return ctx.log('Your lessons come by correspondence, a parcel of booklets on the mail truck every fortnight, with your mother as the teacher.', '📦', 'info');
  }
  if (w === 'alicesprings' && y === 1929 && a >= 6 && once(state, 'ghan')) return ctx.log('The railway has reached Alice Springs: the train they call the Ghan, after the Afghan cameleers it replaces.', '🚂', 'info');
  if (groupHere(state) === 'indigenous' && ['katherine', 'tennantcreek', 'alicesprings'].includes(w) && y === 1966 && a >= 14 && once(state, 'waveHill')) {
    return ctx.prompt({ type: 'remoteLife.waveHill', icon: '✊', title: 'The Walk-Off', text: 'Vincent Lingiari has led the Gurindji stockmen off Wave Hill station: no more working for rations and a few shillings while the white stockmen get award wages. And they want their land back.', options: [
      { id: 'join', label: '✊ Walk off and join them at Wattie Creek', hint: 'No wages, maybe for years' },
      { id: 'no', label: '🐂 Keep working' },
    ], data: {} });
  }
  if (y === 1985 && a >= 10 && ['alicesprings', 'cooberpedy', 'tennantcreek'].includes(w) && once(state, 'uluru')) return ctx.log('26 October: the Governor-General handed the title to Uluru back to the Anangu, who leased it straight back to the national park.', '🪨', 'info');
  // Getting sick or hurt, a long way from anywhere.
  if (a >= 2 && rng.chance(0.06) && once(state, `hurt${Math.floor(y / 4)}`)) {
    const what = rng.pick(['A king brown bit you at the woodpile.', 'Your horse fell in a gully at mustering and rolled on you.', 'A fever came on, and kept rising.']);
    const fd = flyingDoctor(y);
    if (fd) {
      ctx.stat('health', -6);
      return void ctx.log(`${what} ${y < 1955 ? 'Your father pedalled the wireless set to call the base' : 'The station called the base on the radio'}, and ${fd} landed on the claypan before dark.`, '🛩️', 'warn');
    }
    ctx.stat('health', -rng.int(12, 22));
    return void ctx.log(`${what} The nearest doctor was four days away by buggy. You got better, slowly, because there was nothing else to do.`, '🐎', 'bad');
  }
  return undefined;
}

function svalbard(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state); const a = state.character.age;
  if (a >= 8 && rng.chance(0.08) && once(state, `sj${Math.floor(y / 8)}`)) return void ctx.log(rng.pick(['You never leave the settlement without a rifle: polar bears come into town.', 'The dark season: four months of night, with the mine lit up on the mountainside.', 'Nobody is buried here any more: the dead don\'t decay in the permafrost. The old and the very ill are sent to the mainland.']), '🐻‍❄️', 'info');
  return undefined;
}

const go = (ctx, to, reason) => { if (!COUNTRIES[to]) return ctx.log(reason, '🧳', 'info'); try { return arrive(ctx, to, { visa: 'resident', reason }); } catch { return ctx.log(reason, '🧳', 'info'); } };
const SCENES = { island, greenland, inuit, sami, outback, svalbard };

export const RemoteLifeModule = {
  id: 'remoteLife',
  order: 14.97,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || pending(state)) return;
    const rng = rngOf(state);
    heritage(state, rng);
    const kind = remoteKind(state);
    if (kind) SCENES[kind](ctx, rng);
  },
  resolvers: {
    leave(ctx, data, optionId) {
      if (optionId === 'stay') return ctx.log('You stayed home.', '🏝️', 'info');
      if (!rngOf(ctx.state, 1).chance(data.odds)) return ctx.log('Your name wasn\'t drawn this year.', '🎟️', 'info');
      return go(ctx, optionId, data.text);
    },
    alta(ctx, data, optionId) {
      if (optionId !== 'join') return ctx.log('You stayed out of it. The dam was built, smaller than planned.', '🏠', 'info');
      ctx.stat('stress', 6); ctx.stat('happiness', 4);
      return ctx.log('You joined the protest. The police carried you off the road at Stilla; the dam was built, but out of Alta came the Sámi Parliament.', '⛺', 'milestone');
    },
    waveHill(ctx, data, optionId) {
      if (optionId !== 'join') return ctx.log('You kept working on the station. Two years later equal wages came in, and many Aboriginal stockmen lost their jobs.', '🐂', 'info');
      ctx.stat('stress', 6); ctx.stat('happiness', 6);
      return ctx.log('You walked off to Wattie Creek. Nine years later Gough Whitlam poured a handful of soil into Vincent Lingiari\'s hand.', '✊', 'milestone');
    },
  },
};
