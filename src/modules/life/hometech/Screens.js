/**
 * Screens and speakers: what the things in the house did to an evening, a week and a mood.
 *
 *   Radio serials    with a wireless set, 1930–1965: the serial everyone listened to here (Amos 'n'
 *                    Andy and The Lone Ranger in America, Dick Barton and The Archers in Britain,
 *                    Kimi no Na wa in Japan, Blue Hills in Australia, O Direito de Nascer in Brazil,
 *                    Binaca Geetmala on Radio Ceylon for India).
 *   Shared moments   broadcasts the whole country heard or watched at once, if your house had the
 *                    set: The War of the Worlds (1938), the Coronation (1953), Kennedy's death (1963),
 *                    the World Cup final (1966), the Moon landing (1969), Live Aid (1985), Diana's
 *                    funeral (1997), 11 September (2001).
 *   Games consoles   the console of its day in your country (the Atari 2600, the Famicom/NES, the
 *                    Mega Drive, the PlayStation, the Wii).
 *   Dial-up          where local calls were metered (most of Europe), the modem ran up the phone bill.
 *   Social media     with the internet or a smartphone at home, from 13: the network people used
 *                    here and then (MySpace, Friendster, Orkut, mixi, Cyworld, VKontakte, QQ and
 *                    WeChat, Facebook, Instagram, TikTok). Light use keeps you in touch; heavy use
 *                    costs sleep and peace of mind, teenagers most of all in the smartphone years.
 *                    Approximation: the research on harm is contested; the effects are kept small.
 *   Housework        hometech/Chores.js: the hours a home without a tap, a washing machine or a
 *                    fridge took (TimeBudget counts them).
 *
 * state.screens = { seen: { [momentId]: year }, social: { network, since, heavy } | null, declined, serialDecade, consoleYear }
 */
import { Random } from '../../../core/Random.js';
import { yearNow } from '../../world/Eras.js';

const cc = (state) => state.character.countryId ?? 'US';
const has = (state, id) => Boolean(state.homeGadgets?.owned?.[id]);
const rngOf = (state, salt) => new Random(((state.world?.seed ?? 1) * 52361 + state.character.age * 863 + salt) >>> 0);
const COMMONWEALTH = ['GB', 'IE', 'AU', 'NZ', 'CA', 'ZA'];
const ANGLO = ['US', 'GB', 'CA', 'AU', 'IE', 'NZ'];
const METERED = ['GB', 'IE', 'FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'AT', 'CH', 'SE', 'DK', 'NO', 'FI', 'PT', 'GR', 'JP', 'AU'];

/** The radio serial of its day here: [from, until, name, line]. */
const SERIALS = {
  US: [[1928, 1955, 'Amos \'n\' Andy', 'The whole street stopped at seven for Amos \'n\' Andy. (Its blackface humour has aged badly.)'], [1933, 1955, 'The Lone Ranger', 'The William Tell Overture, hoofbeats, and "Hi-yo, Silver!" from the wireless.'], [1935, 1960, 'Fibber McGee and Molly', 'Fibber McGee opened the hall closet again, and everything fell out on cue.']],
  GB: [[1939, 1949, 'ITMA', '"Can I do you now, sir?" ITMA on the wireless, and the catchphrases at work next morning.'], [1946, 1951, 'Dick Barton – Special Agent', 'Dick Barton, every weekday at a quarter to seven: the children would not come in to tea until it was over.'], [1951, 1966, 'The Archers', 'The Archers: an everyday story of country folk, and a family who talked about Grace Archer\'s death for a week.']],
  AU: [[1949, 1966, 'Blue Hills', 'Blue Hills at lunchtime, on the ABC: the whole country knew the Gordons.']],
  JP: [[1952, 1955, 'Kimi no Na wa', 'Kimi no Na wa on NHK: the women\'s bathhouses emptied while it was on.']],
  BR: [[1951, 1960, 'O Direito de Nascer', 'O Direito de Nascer, the radionovela: the family wept at the wireless every night.']],
  IN: [[1952, 1966, 'Binaca Geetmala', 'Binaca Geetmala on Radio Ceylon, Ameen Sayani counting down the film songs of the week.']],
};
const serialFor = (state, y) => (SERIALS[cc(state)] ?? (COMMONWEALTH.includes(cc(state)) ? SERIALS.GB : [])).find(([a, b]) => y >= a && y < b);

/** Broadcasts a country shared. set: what you needed to hear or see it. */
const MOMENTS = [
  { id: 'warOfWorlds', year: 1938, set: 'wireless', where: ['US'], text: 'Orson Welles\'s War of the Worlds came over the wireless as a news bulletin. For a few minutes, half the street thought the Martians had landed in New Jersey.' },
  { id: 'coronation', year: 1953, set: 'television', where: COMMONWEALTH, text: 'The Coronation, on the television: twenty neighbours squeezed into the front room to watch the grey little screen.', alt: 'wireless', altText: 'The Coronation on the wireless, the commentary from the Abbey, and a street party after.' },
  { id: 'kennedy', year: 1963, set: 'television', where: ['US'], text: 'President Kennedy was shot in Dallas. For four days the television showed nothing else, and nobody turned it off.' },
  { id: 'worldCup66', year: 1966, set: 'television', where: ['GB'], text: '"They think it\'s all over… it is now!" England won the World Cup at Wembley, on your own television.' },
  { id: 'moon', year: 1969, set: 'television', text: 'Men walked on the Moon, live on the television. You were let stay up to watch.', alt: 'wireless', altText: 'Men walked on the Moon. You listened on the radio, and looked up at it afterwards.' },
  { id: 'liveAid', year: 1985, set: 'television', where: ['GB', 'US', 'IE', 'AU', 'CA', 'DE', 'FR', 'NL', 'SE'], text: 'Live Aid, all day on the television: Queen at Wembley, and a phone number to pledge money for Ethiopia.' },
  { id: 'diana', year: 1997, set: 'television', where: ['GB'], text: 'Diana\'s funeral on the television: the flowers outside Kensington Palace, and the whole country quiet.' },
  { id: 'nineEleven', year: 2001, set: 'television', text: 'The towers in New York, on every channel: you watched the second plane hit, again and again.' },
];

/** The console of its day here. */
function consoleOf(state, y) {
  const jp = cc(state) === 'JP';
  const us = cc(state) === 'US';
  if (y < 1977) return 'home Pong game';
  if (y < 1983) return 'Atari 2600';
  if (y < 1989) return jp ? 'Famicom' : us || y >= 1987 ? 'Nintendo Entertainment System' : 'home micro';
  if (y < 1995) return us ? 'Sega Genesis' : 'Sega Mega Drive';
  if (y < 2000) return 'PlayStation';
  if (y < 2006) return 'PlayStation 2';
  if (y < 2013) return 'Nintendo Wii';
  return y < 2020 ? 'PlayStation 4' : 'PlayStation 5';
}

/** The social network people here used this year, or null. */
export function networkFor(state, y = yearNow(state)) {
  const c = cc(state);
  const age = state.character.age;
  if (c === 'CN') return y >= 2011 ? 'WeChat' : y >= 2009 ? 'Sina Weibo' : y >= 2005 ? 'Renren' : y >= 1999 ? 'QQ' : null;
  if (['RU', 'BY', 'KZ'].includes(c) || (c === 'UA' && y < 2017)) return y >= 2006 ? 'VKontakte' : null;
  if (c === 'KR') return y >= 2010 ? 'KakaoTalk' : y >= 1999 ? 'Cyworld' : null;
  if (c === 'JP') return y >= 2011 ? 'LINE' : y >= 2004 ? 'mixi' : null;
  if (['BR', 'IN'].includes(c) && y >= 2004 && y < 2011) return 'Orkut';
  if (['PH', 'ID', 'MY', 'SG'].includes(c) && y >= 2003 && y < 2008) return 'Friendster';
  if (ANGLO.includes(c) && y >= 2003 && y < 2006) return 'MySpace';
  if (y < 2006) return null;
  // Facebook opened to everyone over 13 with an email address in September 2006.
  if (age < 25 && y >= 2018 && !(c === 'IN' && y >= 2020)) return 'TikTok'; // banned in India from June 2020
  if (age < 25 && y >= 2013) return 'Instagram';
  return 'Facebook';
}

const online = (state) => has(state, 'internet') || has(state, 'smartphone');
const ensure = (state) => (state.screens ??= { seen: {}, social: null });

export function screensTick(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const age = state.character.age;
  if (age < 4 || state.legal?.incarceration) return;
  const sc = ensure(state);
  const rng = rngOf(state, 0x5c2);
  // Shared moments: once each, if the house had the set that year.
  for (const m of MOMENTS) {
    if (m.year !== y || sc.seen[m.id] || (m.where && !m.where.includes(cc(state)))) continue;
    if (has(state, m.set)) { sc.seen[m.id] = y; ctx.log(m.text, m.set === 'wireless' ? '📻' : '📺', 'info'); ctx.stat('happiness', m.id === 'kennedy' || m.id === 'nineEleven' || m.id === 'diana' ? -1 : 2); } else if (m.alt && has(state, m.alt)) { sc.seen[m.id] = y; ctx.log(m.altText, '📻', 'info'); }
  }
  // The radio serial of the decade.
  const serial = has(state, 'wireless') && serialFor(state, y);
  if (serial && sc.serialDecade !== Math.floor(y / 10) && rng.chance(0.35)) {
    sc.serialDecade = Math.floor(y / 10);
    ctx.log(serial[3], '📻', 'good');
    ctx.stat('happiness', 2);
  }
  // The console of its day.
  if (has(state, 'console') && age < 35 && !(sc.consoleYear > y - 5) && rng.chance(0.4)) {
    sc.consoleYear = y;
    const name = consoleOf(state, y);
    ctx.log(name === 'home micro' ? 'A home computer and a cassette of games that took ten minutes to load.' : `A ${name}: ${age < 18 ? 'homework went undone' : 'you meant to play for an hour'}, and it was two in the morning.`, '🎮', 'good');
    ctx.stat('happiness', 2);
    if (age < 18) ctx.stat('smarts', -1);
  }
  // Dial-up on a metered line.
  if (has(state, 'internet') && y < 2002 && METERED.includes(cc(state)) && age >= 16 && rng.chance(0.3)) {
    ctx.log('The phone bill came: every minute online on the modem had been charged as a local call.', '☎️', 'warn');
    ctx.stat('stress', 2);
  }
  socialTick(ctx, sc, rng, y);
}

function socialTick(ctx, sc, rng, y) {
  const { state } = ctx;
  const net = networkFor(state, y);
  if (!sc.social) {
    if (state.character.age < 13 || !net || !online(state) || sc.declined >= y - 3 || state.prompts.some((p) => p.type === 'screens.join')) return;
    ctx.prompt({
      type: 'screens.join', icon: '💬', title: net,
      text: `Everyone you know seems to be on ${net}. Sign up?`,
      options: [{ id: 'light', label: '👋 Sign up, now and then' }, { id: 'heavy', label: '📲 Sign up, and keep checking it' }, { id: 'no', label: '🚫 Not for me' }],
      data: { net },
    });
    return;
  }
  const s = sc.social;
  if (net && net !== s.network) { ctx.log(`Everyone moved on from ${s.network}: you're on ${net} now.`, '💬', 'info'); s.network = net; }
  const teen = state.character.age < 20;
  if (s.heavy) {
    ctx.stat('stress', 2);
    ctx.stat('happiness', teen && y >= 2012 ? -3 : -1);
  } else ctx.stat('happiness', 1);
  if (!rng.chance(s.heavy ? 0.5 : 0.3)) return;
  const events = [
    [true, `An old school friend found you on ${s.network}. You talked for the first time in years.`, 'good', { happiness: 3 }],
    [true, 'A row in the comments got out of hand. You lay awake rewriting your replies.', 'warn', { stress: 3 }],
    [true, 'Photos of an ex, looking very happy with someone new.', 'warn', { happiness: -2 }],
    [y >= 2010, 'A message from a "friend" stranded abroad, asking for money. It wasn\'t them.', 'warn', { stress: 1 }],
    [y >= 2009, 'Something you posted went round: thousands of strangers liked it, for a day.', 'good', { happiness: 3 }],
    [y >= 2018, 'The news was full of Cambridge Analytica and what had been done with everyone\'s data.', 'info', { stress: 1 }],
    [y >= 2020 && y <= 2022, 'Hours of doomscrolling the news in bed, in the long months of the pandemic.', 'warn', { stress: 3 }],
    [teen && y >= 2012, 'Everyone else\'s life looked better than yours, in the pictures.', 'warn', { happiness: -2 }],
    [Boolean(state.career?.job) && s.heavy, 'Someone at work saw what you\'d posted about the job.', 'warn', { stress: 3, performance: -5 }],
  ].filter((e) => e[0]);
  const [, text, kind, fx] = rng.pick(events);
  for (const [k, v] of Object.entries(fx)) {
    if (k === 'performance') { if (state.career.job) state.career.job.performance = Math.max(0, (state.career.job.performance ?? 50) + v); } else ctx.stat(k, v);
  }
  ctx.log(text, '💬', kind);
}

export const ScreensModule = {
  id: 'screens',
  order: 45.6,
  onAgeUp: screensTick,
  resolvers: {
    join(ctx, data, optionId) {
      const sc = ensure(ctx.state);
      if (optionId === 'no') { sc.declined = yearNow(ctx.state); return; }
      sc.social = { network: data.net, since: yearNow(ctx.state), heavy: optionId === 'heavy' };
      ctx.log(`You signed up for ${data.net}.`, '💬', 'info');
    },
  },
  actions: {
    cutBack(ctx) {
      const s = ctx.state.screens?.social;
      if (!s) return;
      s.heavy = !s.heavy;
      ctx.log(s.heavy ? 'You stopped pretending you weren\'t checking it all the time.' : 'You turned off the notifications and put the phone in another room at night.', '📵', 'info');
    },
    quit(ctx) {
      const sc = ctx.state.screens;
      if (!sc?.social) return;
      ctx.log(`You deleted your ${sc.social.network} account. The first week was strange; then it was quiet.`, '📵', 'good');
      ctx.stat('stress', -2);
      sc.social = null;
      sc.declined = yearNow(ctx.state);
    },
  },
};
