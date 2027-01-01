/**
 * Raising money for a good cause, as it was done in its day.
 *
 *   By hand        a church bazaar or jumble sale, a bake sale, a flag day with a tin; the
 *                  sponsored walk (Britain's craze from the late 1960s), the sponsored fun run, a
 *                  marathon place for a charity (London from 1981, Komen's Race for the Cure 1983,
 *                  Relay For Life 1985). What you raise goes to the cause, not your pocket.
 *   Appeals        the Poppy Appeal (1921), Jerry Lewis's Labor Day telethon (1966–2014),
 *                  Australia's Telethon (Perth, 1968), Japan's 24-Hour Television (1978),
 *                  Children in Need (1980), Band Aid (Christmas 1984), Live Aid (13 July 1985),
 *                  Red Nose Day (1988; America's from 2015), Movember (2003), and the Ice Bucket
 *                  Challenge (summer 2014).
 *
 * state.fundraising = { raised, events: [{ year, what, amount }], seen: { [appeal.year]: true } }
 * Sums in today's dollars (ctx.today). Its own random stream.
 */
import { Random, clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { vary } from '../../core/Variants.js';

/** Wordings taken in turn (core/Variants.js), so a life does not hear the same one twice running. */
const POPPY = [
  'A paper poppy for your coat, a coin in the veterans\' tin, and two minutes\' silence on the 11th of November.',
  'A poppy pinned on, a coin in the tin, and the two minutes\' silence at eleven on the 11th.',
  'A poppy for your lapel from the Legion seller, and the silence at the war memorial.',
  'A poppy on your coat, a coin in the veterans\' tin, and the Last Post at the memorial.',
];

const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 3266489917) ^ ((state.character?.age ?? 0) * 6113 + 4021 + salt)) >>> 0);
const cc = (state) => state.character?.countryId ?? 'US';
const mine = (state) => (state.fundraising ??= { raised: 0, events: [], seen: {} });
export const fundraisingOf = (state) => state.fundraising ?? { raised: 0, events: [], seen: {} };
const BRIT = ['GB', 'IE', 'AU', 'NZ', 'CA', 'ZA'];
const RICH = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'DE', 'FR', 'NL', 'BE', 'SE', 'NO', 'DK', 'FI', 'AT', 'CH', 'IT', 'ES', 'JP', 'KR', 'SG', 'IL'];
/** Red Nose Day years in Britain: 1988, every odd year to 2021, then every year (Approximation on the 2020s). */
export const redNoseYear = (y) => y === 1988 || (y >= 1989 && y <= 2021 && y % 2 === 1) || y >= 2022;

/** The sale you'd hold, by era and country. */
export function saleKind(state) {
  const y = yearNow(state);
  if (y < 1900) return { name: 'a church bazaar', icon: '🧺' };
  if (BRIT.includes(cc(state)) && y < 1960) return { name: 'a jumble sale in the church hall', icon: '👗' };
  return { name: 'a bake sale', icon: '🧁' };
}
/** The sponsored challenge of your day (null before there was one). */
export function challengeKind(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'GB' && y >= 1981) return { name: 'the London Marathon, for a charity place', icon: '🏃', fit: 55 };
  if (c === 'US' && y >= 1983) return { name: y >= 1985 && y % 2 ? 'an overnight Relay For Life' : 'a Race for the Cure 5K', icon: '🎗️', fit: 35 };
  if (RICH.includes(c) && y >= 1980) return { name: 'a sponsored fun run', icon: '🏃', fit: 35 };
  if (BRIT.includes(c) && y >= 1967) return { name: 'a sponsored walk, twenty miles in a day', icon: '🚶', fit: 30 };
  return null;
}

/** The public appeals running here this year: [id, title, text]. */
export function appealsNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const out = [];
  if (BRIT.includes(c) && y >= 1921) out.push(['poppy', 'The Poppy Appeal', POPPY]);
  if (c === 'US' && y >= 1966 && y <= 2014) out.push(['mda', 'The Labor Day Telethon', 'Jerry Lewis, twenty-odd hours live, the tote board ticking up for muscular dystrophy.']);
  if (c === 'AU' && y >= 1968) out.push(['telethon', 'Telethon', 'Perth\'s Telethon on Channel 7: the whole state stays up to watch the total.']);
  if (c === 'JP' && y >= 1978) out.push(['24h', '24-Hour Television', 'Nippon TV\'s 24-hour charity broadcast, and a celebrity running a marathon through the night.']);
  if (c === 'GB' && y >= 1980) out.push(['cin', 'Children in Need', `The BBC's November night of fundraising${y >= 1985 ? ', with Pudsey Bear' : ''}.`]);
  if (c === 'GB' && redNoseYear(y)) out.push(['rnd', 'Red Nose Day', 'Comic Relief: a plastic red nose, sponsored silliness at school and work, and a night of comedy on the BBC.']);
  if (c === 'US' && y >= 2015) out.push(['rndus', 'Red Nose Day', 'Comic Relief comes to America: red noses at Walgreens and a night of comedy on NBC.']);
  if ((['AU', 'NZ'].includes(c) && y >= 2003) || (['GB', 'IE', 'CA', 'US'].includes(c) && y >= 2007)) out.push(['movember', 'Movember', 'Grow a moustache through November, sponsored, for men\'s health.']);
  return out;
}

const raiseFrom = (ctx, base) => ctx.today(Math.round(base * (0.6 + (ctx.state.stats.happiness ?? 50) / 200) * sideRng(ctx.state, 7).float(0.6, 1.5)));
function record(ctx, what, amount, icon) {
  const f = mine(ctx.state);
  f.raised += amount;
  f.events.push({ year: yearNow(ctx.state), what, amount });
  if (f.events.length > 12) f.events.shift();
  // Counted as volunteering hours where the service ledger keeps them.
  if (ctx.state.service && typeof ctx.state.service.volunteerHours === 'number') ctx.state.service.volunteerHours += 8;
  ctx.stat('happiness', 3);
  ctx.log(`${what}: you raised $${amount.toLocaleString()} for the cause.`, icon, 'good');
}

export const FundraisingModule = {
  id: 'fundraising',
  order: 46.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character?.alive || state.legal?.incarceration) return;
    const y = yearNow(state);
    const age = state.character.age;
    const c = cc(state);
    const f = mine(state);
    // The great public moments: once each.
    if (y === 1984 && age >= 8 && ['GB', 'IE'].includes(c) && !f.seen.bandAid) {
      f.seen.bandAid = true;
      ctx.log('"Do They Know It\'s Christmas?": Band Aid\'s record for the Ethiopian famine is number one, and everyone you know has bought it.', '💿', 'info');
    }
    if (y === 1985 && age >= 8 && RICH.includes(c) && !f.seen.liveAid) {
      f.seen.liveAid = true;
      ctx.prompt({ type: 'fundraising.liveAid', icon: '🎸', title: 'Live Aid', text: `13 July 1985: Wembley and Philadelphia, sixteen hours live to the whole world, for the famine in Ethiopia. Bob Geldof is swearing at viewers to give their money now.`, data: {}, options: [
        { id: 'give', label: '☎️ Phone in a donation', hint: 'A week\'s spending money' },
        ...(age >= 14 && ['GB', 'US', 'IE'].includes(c) ? [{ id: 'go', label: '🎟️ Be there', hint: c === 'US' ? 'JFK Stadium' : 'Wembley' }] : []),
        { id: 'watch', label: '📺 Just watch' },
      ] });
      return;
    }
    if (y === 2014 && age >= 10 && age <= 70 && RICH.includes(c) && !f.seen.iceBucket) {
      f.seen.iceBucket = true;
      ctx.prompt({ type: 'fundraising.iceBucket', icon: '🧊', title: 'The Ice Bucket Challenge', text: 'A friend has nominated you on social media: tip a bucket of ice water over your head on video, or give to the ALS charity — or both, as most do.', data: {}, options: [
        { id: 'both', label: '🧊 Douse and donate' }, { id: 'douse', label: '📱 Just the bucket' }, { id: 'pass', label: '🙅 Pass' },
      ] });
      return;
    }
    const appeals = appealsNow(state);
    if (!appeals.length || age < 6) return;
    const rng = sideRng(state, 3);
    if (!rng.chance(0.3)) return;
    const [id, title, pool] = rng.pick(appeals);
    const text = Array.isArray(pool) ? vary(state, `fundraising.${id}`, pool) : pool;
    const gave = age >= 16 ? ctx.today(rng.int(5, 40)) : 0;
    if (gave && ctx.spend(gave, `${title}: donation`)) ctx.log(`${title}. ${text} You gave $${gave.toLocaleString()}.`, '🎗️', 'info');
    else ctx.log(`${title}. ${text}`, '🎗️', 'info');
  },
  actions: {
    /** Hold a sale for a cause, once a year. */
    sale(ctx) {
      const { state } = ctx;
      if (state.character.age < 8) return ctx.toast('From age 8', 'warn');
      if (yearlyCount(state, 'fundraising.sale')) return ctx.toast('One sale a year', 'warn');
      bumpYearly(state, 'fundraising.sale');
      const k = saleKind(state);
      record(ctx, `You helped run ${k.name}`, raiseFrom(ctx, 350), k.icon);
    },
    /** A sponsored challenge, once a year. */
    challenge(ctx) {
      const { state } = ctx;
      const k = challengeKind(state);
      if (!k) return ctx.toast('Nobody has thought of sponsoring a walk yet', 'warn');
      if (state.character.age < 10) return ctx.toast('From age 10', 'warn');
      if (yearlyCount(state, 'fundraising.challenge')) return ctx.toast('One challenge a year', 'warn');
      bumpYearly(state, 'fundraising.challenge');
      const fit = state.stats.fitness ?? state.stats.health ?? 50;
      if (fit < k.fit - 15) { ctx.stat('health', -3); ctx.stat('happiness', -2); return ctx.log(`You attempted ${k.name} and had to drop out. Your sponsors paid up anyway, out of pity.`, k.icon, 'warn'); }
      ctx.stat('health', 2);
      record(ctx, `You finished ${k.name}`, raiseFrom(ctx, clamp(k.fit * 30, 600, 2500)), k.icon);
    },
  },
  resolvers: {
    liveAid(ctx, data, optionId) {
      if (optionId === 'watch') return ctx.log('You watched Queen steal the show, and the phone lines jam all evening.', '📺', 'info');
      if (optionId === 'go') { ctx.stat('happiness', 8); ctx.spend(ctx.today(60), 'Live Aid ticket', { allowDebt: true }); return ctx.log('You were there for Live Aid. You will tell people about it for the rest of your life.', '🎸', 'milestone'); }
      const n = ctx.today(30);
      ctx.spend(n, 'Live Aid donation', { allowDebt: true });
      ctx.stat('happiness', 3);
      ctx.log(`You phoned in $${n.toLocaleString()} to Live Aid.`, '☎️', 'good');
    },
    iceBucket(ctx, data, optionId) {
      if (optionId === 'pass') return ctx.log('You let the nomination pass. Nobody noticed by September.', '🧊', 'muted');
      ctx.stat('happiness', 2);
      if (optionId === 'both') { const n = ctx.today(20); ctx.spend(n, 'ALS donation', { allowDebt: true }); mine(ctx.state).raised += n; }
      ctx.log(`You filmed yourself under a bucket of ice water${optionId === 'both' ? ' and gave to the ALS charity' : ''}, and nominated three friends.`, '🧊', 'good');
    },
  },
};
