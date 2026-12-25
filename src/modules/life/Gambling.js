/**
 * Gambling as the law and the day allowed it: the lottery, the bookmaker, the races, the pools,
 * the casino, the slot machine and the betting app, where and when each was legal (or not).
 *
 *   Lotteries      Spain's Lotería Nacional (El Gordo since 1812), Italy's Lotto, the Dutch
 *                  Staatsloterij; Britain's ended in 1826 and came back as the National Lottery
 *                  (first draw 19 November 1994); the Irish Hospitals' Sweepstake (1930–87);
 *                  America's state lotteries from New Hampshire 1964 and New York 1967, and the
 *                  illegal numbers game before them; Japan's takarakuji from 1945; China's
 *                  Welfare Lottery from 1987.
 *   Bookmakers     Britain's street bookies (cash betting off the course was illegal until the
 *                  betting shops opened on 1 May 1961); the TAB (New Zealand 1951, Victoria
 *                  1961); France's PMU (1930); America's sportsbooks, Nevada only from 1949 until
 *                  the Supreme Court struck down the federal ban in 2018.
 *   Casinos        Monte Carlo (1863); Nevada (legal from 1931: Las Vegas and Reno); Britain's
 *                  gaming clubs from 1961; Macau since 1847; Germany's spa casinos banned in
 *                  1872; Havana's until 1959; Kangwon Land the one casino open to South Koreans
 *                  (2000); Singapore from 2010; none under communism or in much of the Muslim world.
 *   Slots          Pachinko in post-war Japan, the pokies in New South Wales clubs (from 1956),
 *                  the fruit machine, the Las Vegas slot.
 *   Online         from about 2000; in America offshore and illegal until state apps from 2019.
 *
 * Every bet loses on average (the house edge). Each one feeds a habit: the more you play, the
 * likelier a gambling addiction (health/Conditions.js `gambling`), which HealthEngine then runs.
 *
 * state.gambling = { hook, net, played, lastYear }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from './Regions.js';

const cc = (state) => state.character?.countryId ?? 'US';
const between = (y, a, b) => y >= a && y <= b;

/** Where gambling of any kind is forbidden by religious law. Approximation: Iran from 1979. */
const BANNED = ['SA', 'AF', 'PK', 'AE', 'QA', 'KW', 'YE', 'LY', 'SD', 'BN', 'MV', 'MR', 'BD'];
const EAST_BLOC = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'AL', 'DD', 'EE', 'LV', 'LT', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'RS', 'HR', 'SI', 'BA', 'ME', 'MK'];
const banned = (state, y = yearNow(state)) => BANNED.includes(cc(state)) || (cc(state) === 'IR' && y >= 1979);
/** Under communism: state lotteries and sports pools, never a casino or a bookmaker. */
function communist(state, y = yearNow(state)) {
  const c = cc(state);
  if (c === 'RU') return between(y, 1922, 1990);
  if (EAST_BLOC.includes(c)) return between(y, 1948, 1989);
  if (c === 'CN') return y >= 1949;
  if (c === 'CU') return y >= 1959;
  if (c === 'VN') return y >= 1975;
  return c === 'KP';
}

/** The year each American state's lottery began (none in Nevada, Utah, Alaska or Hawaii). */
const US_LOTTERY = { NY: 1967, MA: 1972, MI: 1972, PA: 1972, IL: 1974, OH: 1974, AZ: 1981, WA: 1982, DC: 1982, CO: 1983, CA: 1985, OR: 1985, IA: 1985, WV: 1986, MT: 1987, FL: 1988, VA: 1988, MN: 1990, LA: 1991, TX: 1992, GA: 1993, TN: 2004 };

/** The lottery here and now: { name, illegal? } or null. */
export function lotteryHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (banned(state)) return null;
  if (c === 'US') {
    const st = stateIdOf(state);
    if (y < 1840) return { name: 'a state lottery ticket' };
    if (st === 'LA' && between(y, 1868, 1894)) return { name: 'the Louisiana Lottery' };
    if (y >= (US_LOTTERY[st] ?? 9999)) return { name: st === 'NY' ? 'the New York State Lottery' : 'the state lottery' };
    if (y >= 1920) return { name: 'the numbers (an illegal daily lottery)', illegal: true };
    return null;
  }
  if (communist(state)) return y >= (c === 'CN' ? 1987 : 1957) ? { name: c === 'CN' ? 'the Welfare Lottery' : c === 'RU' && y >= 1970 ? 'Sportloto' : 'the state lottery' } : null;
  switch (c) {
    case 'GB': return y < 1826 ? { name: 'the State Lottery' } : y >= 1994 ? { name: 'the National Lottery' } : null;
    case 'IE': return between(y, 1930, 1986) ? { name: 'the Irish Hospitals\' Sweepstake' } : y >= 1987 ? { name: 'the National Lottery' } : null;
    case 'FR': return y < 1836 ? { name: 'the Loterie royale' } : y >= 1976 ? { name: 'the Loto' } : y >= 1933 ? { name: 'the Loterie nationale' } : null;
    case 'ES': return { name: y >= 1812 ? 'the Lotería Nacional (El Gordo at Christmas)' : 'the Real Lotería' };
    case 'IT': return { name: 'the Lotto' };
    case 'DE': return { name: y >= 1955 ? 'Lotto 6 aus 49' : 'the class lottery' };
    case 'NL': return { name: 'the Staatsloterij' };
    case 'PT': return { name: 'the Lotaria Nacional' };
    case 'MX': return { name: 'the Lotería Nacional' };
    case 'AU': return y >= 1931 ? { name: 'the state lottery' } : y >= 1881 ? { name: 'Tattersall\'s sweep' } : null;
    case 'NZ': return y >= 1987 ? { name: 'Lotto' } : y >= 1961 ? { name: 'the Golden Kiwi' } : null;
    case 'CA': return y >= 1970 ? { name: 'a provincial lottery' } : null;
    case 'JP': return y >= 1945 ? { name: 'takarakuji' } : null;
    case 'IN': return y >= 1967 ? { name: 'a state lottery' } : null;
    case 'TR': return y >= 1939 ? { name: 'the Milli Piyango' } : null;
    case 'CN': return y < 1949 ? { name: 'a lottery ticket' } : null;
    default: return y >= 1950 ? { name: 'the national lottery' } : null; // Approximation
  }
}

/** Off-course betting with a bookmaker: { name, illegal? } or null. */
export function bookieHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (banned(state) || communist(state)) return null;
  if (c === 'GB') return y >= 1961 ? { name: 'the betting shop' } : { name: 'the street bookie\'s runner', illegal: true };
  if (c === 'IE') return y >= 1926 ? { name: 'the bookmaker\'s' } : null;
  if (c === 'AU') return y >= 1961 ? { name: 'the TAB' } : { name: 'the SP bookie', illegal: true };
  if (c === 'NZ') return y >= 1951 ? { name: 'the TAB' } : { name: 'a bookie', illegal: true };
  if (c === 'US') {
    // Approximation: states legalised sports betting one by one after Murphy v. NCAA (May 2018).
    if ((stateIdOf(state) === 'NV' && y >= 1949) || y >= 2019) return { name: 'a sportsbook' };
    return { name: 'a bookie', illegal: true };
  }
  if (c === 'FR') return y >= 1930 ? { name: 'the PMU' } : null;
  if (c === 'JP') return y >= 1948 ? { name: 'keirin and boat-race betting' } : null;
  return y >= 1960 ? { name: 'a bookmaker' } : null; // Approximation
}

const RACING = ['GB', 'IE', 'US', 'FR', 'AU', 'NZ', 'IN', 'AR', 'JP', 'HK', 'ZA', 'CA', 'DE', 'IT', 'BR', 'UY', 'CL', 'MX', 'SG', 'MY', 'KE', 'BE', 'AT'];
/** A day at the races, with the on-course bookies or the tote. */
export function racesHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (banned(state) || communist(state) || !RACING.includes(c)) return null;
  if (c === 'JP' && y < 1923) return null; // betting at the course was banned 1908–23
  return { name: c === 'US' ? 'the track' : 'the races' };
}

/** The football pools: Littlewoods 1923 in Britain; Sweden's Tipstjänst 1934; Totocalcio 1946. */
export function poolsHere(state) {
  const y = yearNow(state);
  const name = { GB: [1923, 'the football pools'], SE: [1934, 'Tipstjänst, the football pools'], IT: [1946, 'the Totocalcio'], ES: [1946, 'la Quiniela'], DE: [1948, 'Fußball-Toto'], IE: [1923, 'the football pools'] }[cc(state)];
  if (communist(state)) return y >= 1956 ? { name: 'the state sports pools' } : null;
  return name && y >= name[0] ? { name: name[1] } : null;
}

/** A casino here and now: { name } or null. */
export function casinoHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (banned(state) || communist(state)) return null;
  switch (c) {
    case 'US': {
      const st = stateIdOf(state);
      if (st === 'NV' && y >= 1931) return { name: y >= 1946 ? 'a Las Vegas casino' : 'a Reno gambling hall' };
      if (y < 1910) return { name: 'a gambling hall', illegal: y >= 1890 }; // Approximation: most states had outlawed them by 1910
      return y >= 1992 ? { name: 'a riverboat or tribal casino' } : null; // IGRA 1988; Iowa's riverboats 1991
    }
    case 'MC': return y >= 1863 ? { name: 'the Casino de Monte-Carlo' } : null;
    case 'GB': return y >= 1968 ? { name: 'a casino' } : y >= 1961 ? { name: 'a gaming club' } : null;
    case 'FR': return { name: 'a casino at a spa or seaside town' };
    case 'DE': return y < 1872 || between(y, 1933, 1944) || y >= 1949 ? { name: 'the spa casino at Baden-Baden' } : null;
    case 'AT': return y >= 1934 ? { name: 'a Casinos Austria casino' } : null;
    case 'IT': return y >= 1905 ? { name: 'the casino at Sanremo' } : null;
    case 'ES': return y >= 1977 ? { name: 'a casino' } : null;
    case 'PT': return y >= 1927 ? { name: 'the casino at Estoril' } : null;
    case 'NL': return y >= 1976 ? { name: 'Holland Casino' } : null;
    case 'BE': return { name: 'the casino at Spa or Ostend' };
    case 'CH': return y >= 1929 ? { name: y >= 2002 ? 'a casino' : 'a kursaal (stakes capped by law)' } : null;
    case 'MO': return { name: 'a Macau casino' };
    case 'AU': return y >= 1973 ? { name: 'a casino' } : null;
    case 'NZ': return y >= 1994 ? { name: 'a casino' } : null;
    case 'CA': return y >= 1989 ? { name: 'a casino' } : null;
    case 'KR': return y >= 2000 ? { name: 'Kangwon Land' } : null;
    case 'SG': return y >= 2010 ? { name: 'a resort casino (with the levy for citizens)' } : null;
    case 'PH': return y >= 1977 ? { name: 'a PAGCOR casino' } : null;
    case 'ZA': return y >= 1996 ? { name: 'a casino' } : y >= 1979 ? { name: 'Sun City, in Bophuthatswana' } : null;
    case 'TR': return between(y, 1984, 1997) ? { name: 'a casino' } : null;
    case 'LB': return y >= 1959 ? { name: 'the Casino du Liban' } : null;
    case 'CU': return y < 1959 && y >= 1920 ? { name: 'a Havana casino' } : null;
    case 'RU': return between(y, 1991, 2008) ? { name: 'a casino' } : null;
    case 'IN': return y >= 1992 ? { name: 'a casino boat in Goa' } : null;
    case 'AR': return y >= 1939 ? { name: 'the casino at Mar del Plata' } : null;
    case 'BR': return y < 1946 && y >= 1920 ? { name: 'a casino' } : null;
    case 'MX': return y < 1935 && y >= 1920 ? { name: 'a casino' } : y >= 2004 ? { name: 'a casino' } : null;
    case 'MY': return y >= 1971 ? { name: 'the casino at Genting Highlands' } : null;
    case 'JP': case 'CN': case 'IE': case 'EG': case 'IL': case 'ID': case 'TH': return null;
    default: return y >= 1970 ? { name: 'a casino' } : null; // Approximation
  }
}

/** Slot machines: { name } or null. */
export function slotsHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'JP') return y >= 1948 ? { name: 'the pachinko parlour' } : null;
  if (banned(state) || communist(state)) return null;
  if (c === 'AU') return y >= 1956 ? { name: 'the pokies at the club' } : null;
  if (c === 'GB') return y >= 1961 ? { name: y >= 2001 ? 'the machines in the betting shop' : 'a fruit machine' } : null;
  if (c === 'US') return stateIdOf(state) === 'NV' && y >= 1931 ? { name: 'the slot machines' } : y >= 1992 ? { name: 'the slots at a tribal casino' } : null;
  return casinoHere(state) && y >= 1900 ? { name: 'the slot machines' } : null;
}

/** Betting online: { name, illegal? } or null. */
export function onlineHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (y < 2000 || banned(state)) return null;
  if (c === 'US') return y >= 2019 ? { name: 'a sports-betting app' } : { name: 'an offshore betting site', illegal: y >= 2006 };
  if (c === 'CN' || c === 'JP' || c === 'KP') return { name: 'an offshore betting site', illegal: true };
  if (c === 'AU') return { name: 'a betting app' };
  return { name: y >= 2010 ? 'a betting app' : 'a betting website' };
}

/**
 * The games: stake in today's dollars, win chance, payout multiple (each loses on average) and
 * how much a habit it feeds.
 */
export const GAMES = {
  lottery: { label: 'Buy lottery tickets', icon: '🎟️', where: lotteryHere, stake: 50, hook: 2 },
  pools: { label: 'Do the pools', icon: '⚽', where: poolsHere, stake: 30, hook: 2 },
  races: { label: 'A day at the races', icon: '🏇', where: racesHere, stake: 100, p: 0.3, mult: 2.8, hook: 4 },
  bookie: { label: 'Put a bet on', icon: '🎲', where: bookieHere, stake: 80, p: 0.3, mult: 2.8, hook: 5 },
  casino: { label: 'A night at the casino', icon: '🎰', where: casinoHere, stake: 300, p: 18 / 37, mult: 2, hook: 6 },
  slots: { label: 'Play the machines', icon: '🍒', where: slotsHere, stake: 100, p: 0.25, mult: 3.6, hook: 8 },
  online: { label: 'Bet online', icon: '📱', where: onlineHere, stake: 150, p: 0.3, mult: 2.9, hook: 9 },
};

/** The games open to you here and now. */
export function gamesHere(state) {
  if (state.character.age < 18) return [];
  return Object.entries(GAMES).map(([id, g]) => ({ id, ...g, at: g.where(state) })).filter((g) => g.at);
}

const grng = (state) => new Random((((state.world?.seed ?? 1) * 6007) ^ (state.character.age * 1291 + (state.gambling?.played ?? 0) * 7919 + 0x6a3)) >>> 0);
const mine = (state) => (state.gambling ??= { hook: 0, net: 0, played: 0 });

function play(ctx, id) {
  const { state } = ctx;
  const g = gamesHere(state).find((x) => x.id === id);
  if (!g) return ctx.toast('Not here, not now', 'warn');
  if (state.yearly[`gamble.${id}`]) return ctx.toast('Once a year', 'warn');
  const stake = ctx.today(g.stake);
  if (!ctx.spend(stake, `Gambling: ${g.at.name}`, { credit: true })) return ctx.toast(`It takes ${stake.toLocaleString()} to play`, 'warn');
  state.yearly[`gamble.${id}`] = 1;
  const rng = grng(state);
  const s = mine(state);
  s.played += 1;
  s.lastYear = yearNow(state);
  let won = 0;
  if (id === 'lottery') {
    const r = rng.next();
    won = r < 0.00002 ? ctx.today(1_000_000) : r < 0.003 ? ctx.today(5000) : r < 0.06 ? ctx.today(100) : 0;
  } else if (id === 'pools') {
    const r = rng.next();
    won = r < 0.0005 ? ctx.today(60000) : r < 0.05 ? ctx.today(90) : 0;
  } else if (rng.chance(g.p)) won = Math.round(stake * g.mult);
  if (won > 0) ctx.earn(won, `Gambling winnings: ${g.at.name}`);
  s.net += won - stake;
  const big = won >= ctx.today(5000);
  ctx.log(won > stake ? `${g.icon} ${g.at.name[0].toUpperCase()}${g.at.name.slice(1)}: you won $${won.toLocaleString()}${big ? '! The kind of win people talk about for years.' : '.'}` : `${g.icon} ${g.at.name[0].toUpperCase()}${g.at.name.slice(1)}: ${won ? `back $${won.toLocaleString()} of $${stake.toLocaleString()}` : `you lost your $${stake.toLocaleString()}`}.`, g.icon, won > stake ? 'good' : 'info');
  ctx.stat('happiness', won > stake ? (big ? 15 : 4) : -1);
  if (g.at.illegal && rng.chance(0.04)) {
    ctx.spend(ctx.today(100), 'Fine for illegal gambling', { allowDebt: true });
    ctx.log('The police raided the place and took names. A fine in the magistrates\' court the next week.', '🚓', 'warn');
  }
  // The habit: wins hook harder than losses, stress makes it worse.
  s.hook = clamp(s.hook + g.hook + (won > stake ? 3 : 0) + ((state.stats?.stress ?? 0) > 70 ? 2 : 0), 0, 100);
  if (s.hook >= 35 && !(state.health?.conditions ?? []).some((c) => c.id === 'gambling') && rng.chance((s.hook - 25) / 250)) {
    ctx.emit('health:addCondition', { id: 'gambling', severity: rng.int(30, 50) });
    ctx.log(`You've started chasing your losses: more than you can afford, more often, and lying about it. ${yearNow(state) >= 1957 ? 'Gamblers Anonymous meets on Tuesday evenings.' : ''}`, '🎰', 'bad');
  }
}

export const GamblingModule = {
  id: 'gambling',
  order: 13.6,
  onAgeUp(ctx) {
    const s = ctx.state.gambling;
    if (!s) return;
    // A habit fades in the years you stay away.
    s.hook = clamp(s.hook - ((s.lastYear ?? -99) >= yearNow(ctx.state) - 1 ? 2 : 6), 0, 100);
  },
  actions: { play },
};
