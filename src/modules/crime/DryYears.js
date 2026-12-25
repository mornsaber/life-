/**
 * The dry years: Prohibition as a life you live, not only a law on the books.
 *
 *   Where and when   National prohibition comes from politics/StatuteBook.js (America 1920–33,
 *                    Finland 1919–32, Norway 1916–27, Iceland 1915–35, Russia 1914–25). Under it,
 *                    the states that went dry first (Georgia 1908, Tennessee 1909, …) and stayed
 *                    dry after Repeal (Tennessee to 1939), and Canada's provinces (Ontario
 *                    1916–27, Nova Scotia 1916–30, Prince Edward Island's neighbours…) plus the
 *                    Dominion's wartime ban of 1918–20.
 *   Running liquor   Routes of the day and place: Canadian whisky across the Detroit River, Rum
 *                    Row off the Atlantic coast, moonshine stills, "medicinal" whisky on a
 *                    doctor's prescription; Estonian spirit across the Gulf of Finland; samogon
 *                    in Russia; and from Canada, "export" whisky south — legal on the Canadian side.
 *   A speakeasy      Open your own joint: takings, an envelope for the cop on the beat, raids
 *                    and padlocks. At Repeal it can go legitimate.
 *   The outfit       Run enough liquor through a city and its outfit wants a cut — or wants you.
 *   The beat         Police during the dry years are offered the envelope too.
 *   Repeal           The Twenty-first Amendment (5 December 1933), Finland's referendum, Norway's
 *                    Vinmonopolet, Iceland's beer ban that lasted until Beer Day in 1989.
 *
 * state.dry = { on, runs, earned, joint: { since, raids, padlocked }, cut, seen: [] }
 * Its own random stream.
 */
import { Random, clamp } from '../../core/Random.js';
import { currentYear, yearlyCount, bumpYearly } from '../../core/State.js';
import { prohibitionHere } from '../legal/LawOfTheDay.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { STATES } from '../life/States.js';

const cc = (state) => state.character?.countryId ?? 'US';
const historic = (state) => Boolean(state?.era) && yearNow(state) < PRESENT;

/**
 * US states with prohibition of their own, outside (or beyond) the national years. Only states the
 * game models are listed. Approximation: the year a statewide ban took effect to the year the
 * state allowed sales again (often by county option); partial "local option" years are ignored.
 */
export const DRY_STATES = {
  GA: [1908, 1935], NC: [1909, 1937], TN: [1909, 1939], WV: [1914, 1934], VA: [1916, 1934], AZ: [1915, 1933],
  WA: [1916, 1933], OR: [1916, 1933], CO: [1916, 1933], IA: [1916, 1933], UT: [1917, 1933], MI: [1918, 1933],
  AK: [1918, 1933], MT: [1919, 1926], TX: [1919, 1935], OH: [1919, 1933], FL: [1919, 1933], NV: [1919, 1933],
};
/** Canada's provincial prohibitions (Quebec banned spirits only, 1919–21), and the Dominion's wartime ban. */
export const DRY_PROVINCES = {
  'CA-ON': [1916, 1927, 'the Ontario Temperance Act'], 'CA-NS': [1916, 1930, 'the Nova Scotia Temperance Act'], 'CA-AB': [1916, 1924, 'the Liquor Act'],
  'CA-SK': [1915, 1925, 'the province\'s prohibition law'], 'CA-BC': [1917, 1921, 'the British Columbia Prohibition Act'], 'CA-QC': [1919, 1921, 'Quebec\'s ban on spirits (beer and wine stayed legal)'],
};
const CA_WARTIME = [1918, 1920];

/** The prohibition you live under, if any: { scope, name, from, until }. */
export function dryInfo(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (prohibitionHere(state)) return { scope: 'national', name: c === 'US' ? 'the Eighteenth Amendment and the Volstead Act' : 'national prohibition', from: null, until: null };
  if (!historic(state)) return null;
  const sid = stateIdOf(state);
  if (c === 'US' && DRY_STATES[sid]) {
    const [a, b] = DRY_STATES[sid];
    if (y >= a && y < b) return { scope: 'state', name: `${STATES[sid]?.name ?? 'the state'}'s prohibition law`, from: a, until: b };
  }
  if (c === 'CA') {
    const p = DRY_PROVINCES[sid];
    if (p && y >= p[0] && y < p[1]) return { scope: 'province', name: p[2], from: p[0], until: p[1] };
    if (y >= CA_WARTIME[0] && y < CA_WARTIME[1]) return { scope: 'national', name: 'the Dominion\'s wartime ban on making and importing liquor', from: CA_WARTIME[0], until: CA_WARTIME[1] };
  }
  return null;
}
export const dryHere = (state) => Boolean(dryInfo(state));
/** Canadian distillers could legally ship "export" whisky while the United States was dry. */
export const exportWindow = (state) => cc(state) === 'CA' && historic(state) && yearNow(state) >= 1920 && yearNow(state) < 1934;

/** What the illegal drink and the illegal bar were called. */
export function dryWords(state) {
  const c = cc(state);
  if (c === 'US') return { bar: 'speakeasy', drink: 'bathtub gin' };
  if (c === 'CA') return { bar: 'blind pig', drink: 'bootleg whisky' };
  if (c === 'FI') return { bar: 'back-room bar', drink: 'pirtu (smuggled spirit)' };
  if (c === 'RU') return { bar: 'shinok', drink: 'samogon' };
  return { bar: 'back-room bar', drink: 'smuggled spirits' };
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */
/** income: today's dollars; risk: chance of a case; danger: chance of violence. */
export const ROUTES = {
  detroit: { label: 'Run Canadian whisky across the Detroit River', icon: '🚤', cc: ['US'], national: true, income: [8000, 30000], risk: 0.18, danger: 0.06,
    text: 'You brought cases across from Windsor at night: the river is a mile wide and the Coast Guard can\'t watch all of it.' },
  rumrow: { label: 'Run liquor in from Rum Row', icon: '⛴️', cc: ['US'], national: true, income: [10000, 40000], risk: 0.2, danger: 0.08,
    text: (y) => `You met the schooners anchored off the coast ${y >= 1924 ? 'beyond the new twelve-mile limit' : 'just past the three-mile limit'} and ran the cases ashore in a fast boat.` },
  pharmacy: { label: 'Sell "medicinal" whisky on prescriptions', icon: '💊', cc: ['US'], national: true, income: [4000, 15000], risk: 0.1, danger: 0,
    text: 'A doctor writes the prescriptions, a druggist fills them, and you sell the pints. On paper, it\'s medicine.' },
  still: { label: 'Cook moonshine in a still', icon: '🔥', cc: ['US', 'CA'], income: [3000, 12000], risk: 0.14, danger: 0.05,
    text: 'You run a copper still in a shed out of town and sell the jars to the roadhouses.' },
  blindpig: { label: 'Sell drink from a blind pig', icon: '🐖', cc: ['CA'], income: [3000, 14000], risk: 0.16, danger: 0.02,
    text: 'You sold drink out of a back room to anyone who knew the knock.' },
  estonia: { label: 'Bring spirit across the Gulf of Finland', icon: '🛥️', cc: ['FI'], income: [5000, 20000], risk: 0.2, danger: 0.05,
    text: 'You ran canisters of Estonian pirtu across the Gulf by night and sank them off the skerries for collection.' },
  coast: { label: 'Smuggle spirits off foreign ships', icon: '🛥️', cc: ['NO', 'IS'], income: [4000, 16000], risk: 0.18, danger: 0.03,
    text: 'You rowed out to the foreign ships beyond the limit and came back low in the water.' },
  samogon: { label: 'Distil samogon and sell it', icon: '🫙', cc: ['RU'], income: [1500, 6000], risk: 0.15, danger: 0.02,
    text: 'You distilled samogon from grain in the bathhouse and sold it by the bottle.' },
  export: { label: 'Ship "export" whisky to the United States', icon: '🛳️', cc: ['CA'], exportRoute: true, income: [10000, 35000], risk: 0, danger: 0.07,
    text: 'You loaded whisky cleared for Cuba or St Pierre. It never got further than the American shore — legal on this side of the border.' },
};
export function routesHere(state) {
  const c = cc(state);
  const info = dryInfo(state);
  return Object.entries(ROUTES).filter(([, r]) => r.cc.includes(c) && (r.exportRoute ? exportWindow(state) : info && (!r.national || info.scope === 'national'))).map(([id]) => id);
}

/* ------------------------------------------------------------------ */
/* Start and end                                                       */
/* ------------------------------------------------------------------ */
const STARTS = {
  US: 'The Eighteenth Amendment and the Volstead Act took effect on 17 January 1920: making, selling or transporting intoxicating liquor is now a federal crime.',
  FI: 'Finland\'s prohibition law took effect on 1 June 1919.',
  NO: 'Norway banned spirits and fortified wine; the bars sell only beer and light wine.',
  IS: 'Iceland\'s ban on all alcohol took effect on 1 January 1915.',
  RU: 'With the war, the Tsar\'s government banned the sale of vodka.',
};
const REPEALS = {
  US: 'Repeal: the Twenty-first Amendment was ratified on 5 December 1933. Prohibition is over.',
  FI: 'After a referendum in which seven in ten voted for repeal, Finland\'s prohibition ended on 5 April 1932. Alko, the new state company, sells the drink now.',
  NO: 'Norway voted in 1926 to end the ban on spirits; from 1927 the state Vinmonopolet sells them.',
  IS: 'Iceland voted in 1933 to lift prohibition, and spirits went on sale again in 1935 — but strong beer stays banned.',
  RU: 'The Soviet state brought vodka back, under a state monopoly.',
};

function transitions(ctx, info) {
  const { state } = ctx;
  const d = state.dry;
  const key = info ? `${info.scope}:${info.name}` : null;
  const was = d.on ?? null;
  d.on = key;
  if (state.character.age < 10 || key === was) return;
  const c = cc(state);
  if (key && !was) {
    if (info.scope === 'national' && STARTS[c] && (c !== 'US' || yearNow(state) === 1920)) return void ctx.log(STARTS[c], '🚱', 'info');
    if (info.scope === 'state' || info.scope === 'province') return void ctx.log(`Prohibition here: under ${info.name}, the saloons are shut. Drink is sold in back rooms now.`, '🚱', 'info');
    return void ctx.log(`Prohibition: ${info.name}.`, '🚱', 'info');
  }
  if (!key && was) {
    if (was.startsWith('national') && REPEALS[c]) ctx.log(REPEALS[c], '🍾', 'good');
    else ctx.log(c === 'CA' ? 'Prohibition ended here: government liquor stores sell the drink now.' : 'Prohibition ended here: the bars reopened.', '🍾', 'good');
    if (d.joint && !d.joint.padlocked) {
      d.joint = null;
      ctx.earn(ctx.today(20000), 'Selling the speakeasy as a licensed bar');
      ctx.log('Your joint took down the peephole, got a licence and sold up as an ordinary bar.', '🍸', 'good');
    }
    return;
  }
  if (key && was && key !== was && was.startsWith('national') && info.scope === 'state') ctx.log(`Repeal came — but ${info.name} keeps ${STATES[stateIdOf(state)]?.name ?? 'the state'} dry.`, '🚱', 'info');
}

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */
const LAW_JOBS = ['police', 'statePolice', 'sheriff', 'fbi', 'prosecution', 'investigator'];

function dryLife(ctx, rng, info) {
  const { state } = ctx;
  const d = state.dry;
  const age = state.character.age;
  if (state.legal?.incarceration || age < 18) return;
  const w = dryWords(state);
  // Your own joint.
  if (d.joint && !d.joint.padlocked && info) {
    const take = ctx.today(rng.int(15000, 50000));
    const envelope = Math.round(take * 0.2);
    ctx.earn(take - envelope, `Takings from your ${w.bar}`, { informal: true });
    if (rng.chance(0.15)) {
      d.joint.raids = (d.joint.raids ?? 0) + 1;
      d.joint.padlocked = currentYear(state);
      ctx.log(`Agents raided your ${w.bar}, smashed the stock and padlocked the door for a year.`, '🔒', 'bad');
      ctx.emit('legal:offense', { offenseId: 'bootlegging', context: `running a ${w.bar}`, caught: rng.chance(0.5), evidence: 0.8 });
    } else ctx.log(`Your ${w.bar} had a good year. The cop on the beat had his envelope every Friday.`, '🍸', 'info');
  } else if (d.joint?.padlocked && currentYear(state) - d.joint.padlocked >= 1) {
    d.joint.padlocked = null;
    ctx.log(`The padlock came off your ${w.bar}. You moved the door round the back.`, '🔓', 'info');
  }
  // The law: the envelope on the beat.
  const job = state.career?.job;
  if (info && job && LAW_JOBS.includes(job.professionId) && !state.prompts.some((p) => p.type === 'dry.beat') && rng.chance(0.3)) {
    ctx.prompt({ type: 'dry.beat', icon: '🥃', title: `The ${w.bar[0].toUpperCase()}${w.bar.slice(1)} on Your Beat`, text: `There's a ${w.bar} behind a shop on your beat. The owner leaves an envelope for you every week, like he does for everyone.`, options: [
      { id: 'take', label: '💵 Take the envelope', tone: 'danger', hint: 'Everyone does' },
      { id: 'raid', label: '🪓 Raid it', hint: 'Your sergeant may not thank you' },
      { id: 'blind', label: '🙈 Look the other way, take nothing' },
    ] });
    return;
  }
  // A night out.
  if (info && !state.prompts.some((p) => p.type === 'dry.night') && rng.chance(0.25)) {
    ctx.prompt({ type: 'dry.night', icon: '🎷', title: `A ${w.bar[0].toUpperCase()}${w.bar.slice(1)}`, text: `A friend knows a ${w.bar}: a password at the door, ${w.drink} in teacups, and a band.`, options: [
      { id: 'go', label: '🍸 Go', hint: 'A raid, or bad liquor, now and then' },
      { id: 'no', label: '🏠 Stay home' },
    ] });
  }
}

/** Run enough liquor through a city and its outfit notices you. */
function outfitNotices(ctx, rng) {
  const { state } = ctx;
  const d = state.dry;
  if ((d.runs ?? 0) < 3 || d.cut || state.underworld?.me || state.prompts.some((p) => p.type === 'dry.cut')) return;
  const o = Object.values(state.underworld?.outfits ?? {}).find((x) => x.regionId === state.character.regionId && !x.dissolved);
  if (!o || !rng.chance(0.5)) return;
  ctx.prompt({ type: 'dry.cut', icon: '🎩', title: 'They Want a Cut', text: `Men from ${o.name} came to see you. They know how much liquor you've been moving. They'd like a third — or they'd like you to work for them.`, data: { outfitId: o.id }, options: [
    { id: 'pay', label: '💵 Pay them a third' },
    { id: 'join', label: '🤝 Work for them', tone: 'danger', hint: 'A way in' },
    { id: 'refuse', label: '✊ Tell them no', tone: 'danger', hint: 'They hijack trucks' },
  ] });
}

export const DryYearsModule = {
  id: 'dry',
  order: 61.7,
  init(state) { state.dry ??= { on: null, runs: 0, earned: 0, joint: null, cut: null }; },
  guard(state, actionId) {
    if (actionId === 'dry.run' && !routesHere(state).length) return 'Drink is legal here.';
    if (actionId === 'dry.openJoint' && !dryHere(state)) return 'Drink is legal here.';
    return null;
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.legal) return;
    state.dry ??= { on: null, runs: 0, earned: 0, joint: null, cut: null };
    // Its own stream, so the dry years don't reshuffle the rest of a life.
    const rng = new Random(((state.world?.seed ?? 1) * 7919 + currentYear(state) * 271 + 0x0d) >>> 0);
    const info = dryInfo(state);
    transitions(ctx, info);
    // Iceland's strong beer: banned from 1915 until Beer Day, 1 March 1989.
    if (cc(state) === 'IS' && yearNow(state) === 1989 && state.character.age >= 10 && !(state.dry.seen ??= []).includes('beer')) {
      state.dry.seen.push('beer');
      ctx.log('Beer Day: on 1 March 1989 strong beer went on sale in Iceland for the first time since 1915.', '🍺', 'good');
    }
    dryLife(ctx, rng, info);
    if (info || exportWindow(state)) outfitNotices(ctx, rng);
  },
  actions: {
    /** Run liquor along one of the routes of the day (arg: route id). */
    run(ctx, id) {
      const { state, rng } = ctx;
      const r = ROUTES[id];
      if (!r || !routesHere(state).includes(id)) return ctx.toast('Not here, not now.', 'warn');
      if (state.character.age < 18) return ctx.toast('Too young.', 'warn');
      if (state.legal?.incarceration) return ctx.toast('Not from in here.', 'warn');
      if (yearlyCount(state, 'dry.run')) return ctx.toast('You\'ve run your loads this year.', 'warn');
      bumpYearly(state, 'dry.run');
      const d = state.dry;
      let take = ctx.today(rng.int(...r.income));
      if (d.cut === 'pay') take = Math.round(take * 2 / 3);
      ctx.earn(take, 'Bootlegging', { informal: true });
      d.runs = (d.runs ?? 0) + 1;
      d.earned = (d.earned ?? 0) + take;
      ctx.log(typeof r.text === 'function' ? r.text(yearNow(state)) : r.text, r.icon, 'warn');
      if (state.legal?.crime) state.legal.crime.rep = clamp((state.legal.crime.rep ?? 0) + 4, 0, 100);
      if (rng.chance(r.danger * (d.cut === 'refuse' ? 3 : 1))) {
        ctx.stat('health', -rng.int(5, 25));
        ctx.log('Hijackers stopped your load on the road. You lost the cases and some teeth.', '🔫', 'bad');
      }
      if (id === 'still' && rng.chance(0.04)) { ctx.stat('health', -rng.int(10, 30)); ctx.log('The still blew. You were burned.', '🔥', 'bad'); }
      if (r.risk && rng.chance(r.risk)) ctx.emit('legal:offense', { offenseId: 'bootlegging', context: r.label.toLowerCase(), caught: true, evidence: 0.75 });
      return take;
    },
    /** Open a speakeasy (or blind pig) of your own. */
    openJoint(ctx) {
      const { state } = ctx;
      const d = state.dry;
      const w = dryWords(state);
      if (state.character.age < 21) return ctx.toast('21+', 'warn');
      if (d.joint) return ctx.toast('You already run one.', 'warn');
      const cost = ctx.today(8000);
      if (!ctx.spend(cost, `Fitting out a ${w.bar}`)) return ctx.toast('You need the money for the stock and the door.', 'warn');
      d.joint = { since: currentYear(state), raids: 0, padlocked: null };
      return ctx.log(`You opened a ${w.bar} in a cellar: a steel door, a peephole, a password, and a back way out.`, '🍸', 'milestone');
    },
    closeJoint(ctx) {
      const d = ctx.state.dry;
      if (!d?.joint) return;
      d.joint = null;
      ctx.log('You closed your joint and sold the stock.', '🚪', 'info');
    },
  },
  resolvers: {
    beat(ctx, data, optionId) {
      const { state, rng } = ctx;
      const job = state.career?.job;
      if (optionId === 'take') {
        ctx.earn(ctx.today(rng.int(1500, 6000)), 'Undisclosed income');
        if (rng.chance(0.12)) ctx.emit('legal:offense', { offenseId: 'bribery', context: 'taking payoffs from a speakeasy', discovery: 0.4, evidence: 0.6 });
        return ctx.log('You took the envelope. It was waiting every week after that.', '💵', 'warn');
      }
      if (optionId === 'raid') {
        if (job) job.performance = Math.min(100, (job.performance ?? 60) + 4);
        return ctx.log(rng.chance(0.4) ? 'You raided it and made the papers. Your sergeant, who was on the same envelope, moved you to nights.' : 'You raided it: barrels in the gutter, a dozen arrests. It reopened down the street within a month.', '🪓', 'info');
      }
      return ctx.log('You walked past the door every night and never went in.', '🙈', 'info');
    },
    night(ctx, data, optionId) {
      const { state, rng } = ctx;
      if (optionId !== 'go') return ctx.log('You stayed home.', '🏠', 'info');
      ctx.stat('happiness', 5);
      // From 1927 the federal government required more poisonous denaturants in industrial alcohol; bootleggers redistilled it badly.
      if (cc(state) === 'US' && yearNow(state) >= 1926 && rng.chance(0.04)) {
        ctx.stat('health', -rng.int(15, 35));
        return ctx.log('The gin was cut with wood alcohol. You woke up in hospital, half-blind for a week. Others that night were not so lucky.', '☠️', 'bad');
      }
      if (rng.chance(0.08)) {
        ctx.emit('legal:offense', { offenseId: 'bootlegging', context: 'caught drinking in a raid', caught: true, evidence: 0.5 });
        return ctx.log('Agents raided the place at midnight. You were taken in with everyone else.', '🚨', 'bad');
      }
      return ctx.log('A password at the door, a good trumpet player, and nobody asked your name.', '🎷', 'good');
    },
    cut(ctx, data, optionId) {
      const { state } = ctx;
      const d = state.dry;
      const o = state.underworld?.outfits?.[data.outfitId];
      d.cut = optionId;
      if (optionId === 'join' && o && !state.underworld.me) {
        state.underworld.me = { outfitId: o.id, rank: 0, respect: 25, trust: 55, rackets: [], skim: 0, crew: [], dirty: 0, made: false, joinedAge: state.character.age, history: [] };
        return ctx.log(`You work for ${o.name} now: their trucks, their customers, their rules.`, '🎩', 'milestone');
      }
      if (optionId === 'pay') return ctx.log(`You pay ${o?.name ?? 'them'} a third. Nobody hijacks your trucks.`, '💵', 'warn');
      return ctx.log(`You told ${o?.name ?? 'them'} no. Watch the roads.`, '✊', 'warn');
    },
  },
};

