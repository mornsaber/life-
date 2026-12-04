/**
 * The news: a front page every year, world, national and local.
 *
 *   Stories   modules raise them with `news:story` ({ tier, headline, weight, icon }); the
 *             news also notices the world changing on its own — a new war, a coup, the
 *             economy turning — and fills the quiet corners with sport and celebrity.
 *   You       when you're newsworthy (fame, office, a scandal, a conviction), you're on it.
 *   Reactions a rival has something to say when you make the paper; a crash on the front page
 *             asks what you'll do with your shares.
 *
 * state.news = { current: [stories], pages: [{ age, year, stories }], seen: { wars, juntas, phase } }
 */
import { regimeHere } from '../world/Regimes.js';
import { Random } from '../../core/Random.js';
import { COUNTRIES } from '../world/Countries.js';
import { REGIONS } from './Regions.js';
import { fameScore } from './Fame.js';
import { rivalsOf } from '../people/Rivals.js';
import { portfolioValue, sell } from '../investing/Brokerage.js';
import { isOnActiveDuty } from '../../core/State.js';

const MAX_THREAD = 120;
const REL_WORD = { spouse: { male: 'your husband', female: 'your wife' }, mother: 'your mother', father: 'your father', child: { male: 'your son', female: 'your daughter' }, sibling: { male: 'your brother', female: 'your sister' } };
const relWord = (p) => { const w = REL_WORD[p.relation]; return typeof w === 'string' ? w : w?.[p.gender] ?? (p.relation === 'spouse' ? 'your partner' : 'your child'); };
/** The year's own moment in your life, kept for the news line (the heaviest wins). Other modules: threadMoment. */
export const threadMoment = (state, weight, text) => mine(state, weight, text);
function mine(state, weight, text) {
  const n = ensure(state);
  if (!n.mine || n.mine.weight < weight) n.mine = { weight, text };
}
/** Where you were in your own life this year, in a clause ("you were twelve, at school in Leeds"). */
export function whereYouWere(state) {
  const c = state.character;
  const city = REGIONS[c.regionId]?.name?.split(',')[0];
  const at = city ? ` in ${city}` : '';
  const job = state.career?.job;
  if (state.legal?.incarceration) return 'you were in prison';
  if (state.bondage?.status === 'enslaved') return `you were ${c.age}, enslaved${at}`;
  if (isOnActiveDuty(state)) return 'you were in uniform';
  if (c.age < 5) return `you were ${c.age === 0 ? 'a newborn' : `${c.age}`}${at}`;
  if (c.age < 18 && state.k12 && !state.k12.done && !state.k12.dropout && !state.schooling?.unschooled) return `you were ${c.age}, at school${at}`;
  if (c.age < 16) return `you were ${c.age}${at}`;
  if (state.education?.enrolled) return `you were a student${at}`;
  if (job) return `you were ${/^[aeiou]/i.test(job.title) ? 'an' : 'a'} ${job.title}${job.employer?.name ? ` at ${job.employer.name}` : ''}`;
  if (state.retirement?.retired || c.age >= 66) return `you were ${c.age} and retired${at}`;
  // At home: before the 1970s most married women kept house, and anyone with small children was busy.
  const people = state.people?.list ?? [];
  const married = people.some((p) => p.alive && p.relation === 'spouse');
  const little = people.some((p) => p.alive && p.relation === 'child' && c.age + (p.ageOffset ?? 0) < 6);
  const y = (c.birthYear ?? 0) + c.age;
  if (little && (c.gender === 'female' || married)) return `you were at home with the children${at}`;
  if (married && c.gender === 'female' && y < 1975) return `you were keeping house${at}`;
  if ((state.health?.conditions ?? []).some((x) => (x.severity ?? 0) >= 70 && !x.remission)) return `you were ${c.age} and in poor health${at}`;
  return `you were ${c.age}, between jobs${at}`;
}

export const TIERS = { world: { label: 'World', icon: '🌍' }, national: { label: 'National', icon: '🏛️' }, local: { label: 'Local', icon: '🏘️' } };
const MAX_PAGES = 30;
const sideRng = (state, salt) => new Random(((state.world?.seed ?? 1) * 81611 + state.character.age * 389 + salt) >>> 0);

const SPORT = ['{city} win the championship in extra time', 'Underdogs {city} stun the league leaders', 'Star striker signs record deal', 'Marathon record falls by four seconds', 'Veteran captain announces retirement', 'National team crashes out on penalties'];
const CELEB = ['Pop star\'s surprise wedding breaks the internet', 'Film franchise\'s ninth instalment tops the box office', 'Reality star launches a political party', 'Chef\'s restaurant loses its stars', 'Celebrity couple announce split after nine years'];
const LOCAL = ['New bypass opens three years late', 'Council approves {city} riverside housing', 'Beloved bakery closes after 60 years', 'Fire guts empty warehouse; nobody hurt', 'Schools rated above average in new report', 'Potholes: residents demand action'];

/** The quiet corners of the paper, in the style of the day. */
const ERA_FILL = [
  { until: 1900, sport: ['{city} cricket club beats the county side', 'Prize fight draws ten thousand to a field outside town', 'The great sculling match: a win by two lengths', 'Outsider wins the big race at long odds'], celeb: ['Famous actress weds a lord', 'A new serial by the popular novelist begins this week', 'The celebrated tenor sings to a packed hall'], world: ['Steamship crosses the ocean in record time', 'Treaty signed in a European capital', 'Cholera reported in the eastern ports', 'Gold discovered in a far colony'], local: ['New gasworks proposed for {city}', 'Runaway horse injures three in the high street', 'Fire at the corn exchange', 'The guardians of the workhouse accused of meanness'] },
  { until: 1950, sport: ['Cup final draws a record crowd', 'Boxing: the champion keeps his title', 'Olympic team sails for the Games', '{city} promoted after a thrilling season'], celeb: ['Film star\'s wedding stops the traffic', 'Wireless comedian signs a record contract', 'Aviator flies the ocean alone'], world: ['Airship crosses the ocean', 'Earthquake in the Far East', 'Expedition reaches the Pole', 'Statesmen meet to talk of peace'], local: ['New picture house opens in {city}', 'Tram fares to rise by a penny', 'Council approves a new housing scheme', 'Fire guts an empty warehouse; nobody hurt'] },
  { until: 1995, sport: ['{city} win the championship in extra time', 'Underdogs {city} stun the league leaders', 'Marathon record falls by four seconds', 'National team crashes out on penalties'], celeb: ['Rock star\'s surprise wedding', 'Film star announces split after nine years', 'Television host\'s surprise exit', 'Chef\'s restaurant loses its stars'], world: ['Summit ends without agreement', 'Satellite launched into orbit', 'Oil prices climb again', 'Famine appeal raises millions'], local: ['New bypass opens three years late', 'Beloved bakery closes after 60 years', 'Fire guts empty warehouse; nobody hurt', 'Potholes: residents demand action'] },
];
const eraFill = (y) => ERA_FILL.find((e) => y < e.until) ?? null;

/** The paper you read: its name, price and look in the year (state press under a one-party state). */
export function paperOf(state, year = (state.character.birthYear ?? 0) + state.character.age) {
  const cc = state.character.countryId ?? 'US';
  const city = REGIONS[state.character.regionId]?.name?.split(',')[0] ?? 'Local';
  const h = [...String(state.character.regionId ?? 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const EN = ['Gazette', 'Mercury', 'Courier', 'Herald', 'Chronicle', year >= 1880 ? 'Evening News' : 'Advertiser', 'Post'];
  const name = { DE: `${city}er Zeitung`, AT: `${city}er Zeitung`, CH: `${city}er Tagblatt`, FR: `Le Courrier de ${city}`, BE: `Le Courrier de ${city}`, ES: `El Diario de ${city}`, MX: `El Diario de ${city}`, AR: `El Diario de ${city}`, IT: `Il Corriere di ${city}`, NL: `${city}sch Dagblad`, PT: `O Diário de ${city}`, BR: `O Diário de ${city}`, JP: `${city} Shimbun`, SE: `${city}s Tidning`, DK: `${city} Tidende`, NO: `${city} Tidende`, PL: `Kurier ${city}`, RU: `${city}skie Vedomosti` }[cc] ?? `The ${city} ${EN[h % EN.length]}`;
  const look = year < 1890 ? 'eight close-printed columns, advertisements on the front page' : year < 1935 ? 'headlines across the page and the first photographs' : year < 1995 ? 'big headlines and photographs' : year < 2012 ? 'in print and online' : 'mostly read on a phone';
  const price = cc === 'GB' ? (year < 1855 ? '7d (with the stamp duty)' : year < 1914 ? '1d' : year < 1971 ? `${year < 1940 ? '1d' : year < 1960 ? '2d' : '4d'}` : null) : cc === 'US' ? (year < 1833 ? 'six cents' : year < 1920 ? 'a penny' : year < 1960 ? 'five cents' : null) : null;
  const state_ = ['totalitarian', 'oneParty'].includes(regimeHere(state).kind) || regimeHere(state).press === 'state';
  return { name: state_ ? `${name} (the party paper)` : name, look, price, controlled: state_ };
}

function ensure(state) {
  state.news ??= { current: [], pages: [], seen: {} };
  return state.news;
}
export const latestPage = (state) => state.news?.pages?.at(-1) ?? null;

/** Add a story to this year's paper (any module, via the bus or directly). */
export function addStory(state, { tier = 'national', headline, weight = 1, icon = '📰', you = false, auto = false }) {
  if (!headline || !TIERS[tier]) return;
  const n = ensure(state);
  if (n.current.some((s) => s.headline === headline)) return;
  n.current.push(auto ? { tier, headline, weight, icon, you, auto } : { tier, headline, weight, icon, you });
}

/** A war at home breaks out in the country; one fought abroad, the country goes to it. */
const warHeadline = (war, cc) => { const name = COUNTRIES[cc]?.name ?? cc; return (war?.homeFront ?? 0) > 0.1 || !war?.name ? `War breaks out in ${name}` : `${name} goes to war: ${war.name.replace(/^the /, 'the ')}`; };
/** What changed in the world since last year, seen by the newsroom. */
function worldWatch(state) {
  const n = ensure(state);
  const seen = n.seen;
  const wars = Object.keys(state.world?.wars ?? {});
  for (const cc of wars) if (!(seen.wars ?? []).includes(cc)) addStory(state, { auto: true, tier: cc === (state.character.countryId ?? 'US') ? 'national' : 'world', headline: warHeadline(state.world.wars[cc], cc), weight: 8, icon: '⚔️' });
  for (const cc of seen.wars ?? []) if (!wars.includes(cc)) addStory(state, { auto: true, tier: 'world', headline: `Ceasefire holds in ${COUNTRIES[cc]?.name ?? cc}`, weight: 5, icon: '🕊️' });
  seen.wars = wars;
  const juntas = Object.keys(state.world?.juntas ?? {});
  for (const cc of juntas) if (!(seen.juntas ?? []).includes(cc)) addStory(state, { auto: true, tier: cc === (state.character.countryId ?? 'US') ? 'national' : 'world', headline: state.world.juntas[cc]?.revolution ? `Revolution topples the government of ${COUNTRIES[cc]?.name ?? cc}` : `Military seizes power in ${COUNTRIES[cc]?.name ?? cc}`, weight: 7, icon: '🪖' });
  seen.juntas = juntas;
  const phase = state.economy?.phase;
  if (seen.phase && phase !== seen.phase) {
    const h = { recession: ['Recession confirmed as markets slump', 9, '📉'], recovery: ['Economy returns to growth', 5, '🌱'], peak: ['Boom times: jobs, prices and rates all up', 5, '🔥'], expansion: ['Economy expanding steadily', 3, '📈'] }[phase];
    if (h) addStory(state, { auto: true, tier: 'national', headline: h[0], weight: h[1], icon: h[2] });
  }
  seen.phase = phase;
}

/** Fill the quiet corners so every section has something on it. */
function filler(state, rng) {
  const city = REGIONS[state.character.regionId]?.name?.split(',')[0] ?? 'Local';
  const n = ensure(state);
  const fill = (tier, pool, icon) => { if (!n.current.some((s) => s.tier === tier)) addStory(state, { tier, headline: rng.pick(pool).replace('{city}', city), weight: 1, icon }); };
  const e = eraFill((state.character.birthYear ?? 0) + state.character.age);
  fill('local', e?.local ?? LOCAL, '🏘️');
  fill('national', e ? [...e.sport, ...e.celeb] : [...SPORT, ...CELEB], rng.chance(0.5) ? '⚽' : '🎬');
  fill('world', e?.world ?? ['Climate summit ends without a deal', 'Trade talks resume after a year of tariffs', 'Record heat across three continents', 'Space probe sends back first images', 'Global markets steady after a volatile week'], '🌍');
}

/** Close this year's paper: the front page is the heaviest stories in each tier. */
export function printPaper(ctx) {
  const { state } = ctx;
  const rng = sideRng(state, 0x0e);
  worldWatch(state);
  filler(state, rng);
  const n = ensure(state);
  const stories = Object.keys(TIERS).flatMap((t) => n.current.filter((s) => s.tier === t).sort((a, b) => b.weight - a.weight).slice(0, 3));
  n.pages.push({ age: state.character.age, year: (state.character.birthYear ?? 0) + state.character.age, stories });
  if (n.pages.length > MAX_PAGES) n.pages.shift();
  n.current = [];
  // Your life in the news: the year's big story, and where you were when it broke.
  // History's own stories first; the newsroom's automatic ones (a war somewhere far off) only when
  // they're about your own country or nothing else happened.
  const rank = (x) => x.weight + (x.tier === 'national' ? 2 : 0) - (x.auto ? (x.tier === 'national' ? 2 : 6) : 0);
  const big = stories.filter((x) => !x.you && x.weight >= 5 && x.tier !== 'local' && rank(x) >= 3).sort((a, b) => rank(b) - rank(a))[0];
  if (big) {
    const year = (state.character.birthYear ?? 0) + state.character.age;
    const head = big.headline.replace(/[.!]$/, '');
    const line = `${head[0].toUpperCase()}${head.slice(1)}; ${n.mine?.text ?? whereYouWere(state)}.`;
    (n.thread ??= []).push({ year, age: state.character.age, icon: big.icon, text: line });
    if (n.thread.length > MAX_THREAD) n.thread.shift();
    ctx.log(`${year}: ${line}`, big.icon ?? '📰', 'info');
  }
  delete n.mine;
  // You made the paper: a rival has something to say.
  const mine = stories.find((s) => s.you);
  const rival = rivalsOf(state).find((r) => !r.friend);
  if (mine && rival && rng.chance(0.5)) ctx.log(`${rival.name} sent you the clipping — "${mine.headline}" — ${(state.character.birthYear ?? 0) + state.character.age < 2000 ? 'with a single exclamation mark in the margin' : 'with a single raised-eyebrow emoji'}.`, '📰', 'info');
  // A crash on the front page: what about your shares?
  if (stories.some((s) => /Recession confirmed/.test(s.headline)) && state.investing && portfolioValue(state).brokerage >= 5000 && !state.prompts.some((p) => p.type === 'news.crash')) {
    ctx.prompt({
      type: 'news.crash', icon: '📉', title: 'Markets in Freefall',
      text: 'The front page is all red. Your brokerage account is down, and every expert has a different view.',
      options: [
        { id: 'hold', label: '🧘 Hold and ride it out' },
        { id: 'sell', label: '🏃 Sell before it gets worse', hint: 'Locks in the losses' },
        { id: 'buy', label: '🛒 Buy the dip', hint: 'Puts 20% of your cash into the index' },
      ],
      data: {},
    });
  }
}

export const NewsModule = {
  id: 'news',
  order: 98,

  setup(engine) {
    engine.bus.on('news:story', ({ ctx, ...story }) => addStory(ctx.state, story));
    // Your own year, for the news line: "…; the year you married Tom."
    const name = (s, id) => s.people?.list?.find((p) => p.id === id)?.firstName;
    engine.bus.on('people:married', ({ ctx, personId }) => mine(ctx.state, 6, `the year you married ${name(ctx.state, personId) ?? 'your sweetheart'}`));
    engine.bus.on('people:born', ({ ctx, person, adopted }) => mine(ctx.state, 6, adopted ? `the year you adopted ${person.firstName}` : `the year ${relWord(person)} ${person.firstName} was born`));
    engine.bus.on('people:died', ({ ctx, person }) => { if (['spouse', 'child', 'mother', 'father', 'sibling'].includes(person?.relation)) mine(ctx.state, person.relation === 'sibling' ? 4 : 7, `the year you lost ${relWord(person)}`); });
    engine.bus.on('legal:incarcerated', ({ ctx }) => mine(ctx.state, 6, 'the year you went to prison'));
    engine.bus.on('migration:moved', ({ ctx, to }) => mine(ctx.state, 5, `the year you emigrated to ${COUNTRIES[to]?.name ?? 'a new country'}`));
    engine.bus.on('conscription:enlist', ({ ctx }) => mine(ctx.state, 5, 'the year you were called up'));
    engine.bus.on('business:started', ({ ctx, biz }) => mine(ctx.state, 4, `the year you opened ${biz?.name ?? 'your own business'}`));
    engine.bus.on('career:promoted', ({ ctx, job }) => mine(ctx.state, 3, `the year you were made ${job?.title ?? 'up'}`));
    engine.bus.on('education:graduated', ({ ctx }) => mine(ctx.state, 3, 'the year you graduated'));
    engine.bus.on('career:hired', ({ ctx, job, returning }) => { if (!returning && job?.title) mine(ctx.state, 2, `the year you started as ${/^[aeiou]/i.test(job.title) ? 'an' : 'a'} ${job.title}${job.employer?.name ? ` at ${job.employer.name}` : ''}`); });
    engine.bus.on('disaster:struck', ({ ctx, disaster }) => addStory(ctx.state, { tier: 'local', headline: `${disaster?.name ?? 'Disaster'} strikes ${REGIONS[ctx.state.character.regionId]?.name?.split(',')[0] ?? 'the region'}`, weight: 7, icon: '🌪️' }));
    engine.bus.on('fame:scandal', ({ ctx, headline }) => { if (fameScore(ctx.state) >= 15) addStory(ctx.state, { tier: fameScore(ctx.state) >= 50 ? 'national' : 'local', headline: `${ctx.state.character.firstName} ${ctx.state.character.lastName} in ${headline ?? 'scandal'}`.slice(0, 120), weight: 6, icon: '🗞️', you: true }); });
    engine.bus.on('politics:officeChanged', ({ ctx, officeId }) => { if (officeId) addStory(ctx.state, { tier: 'local', headline: `${ctx.state.character.firstName} ${ctx.state.character.lastName} takes office`, weight: 4, icon: '🏛️', you: true }); });
    engine.bus.on('legal:convicted', ({ ctx, severity }) => { if (severity === 'felony' && fameScore(ctx.state) >= 10) addStory(ctx.state, { tier: 'local', headline: `${ctx.state.character.firstName} ${ctx.state.character.lastName} convicted`, weight: 6, icon: '⚖️', you: true }); });
  },

  onAgeUp(ctx) {
    if (ctx.state.character.age >= 6) printPaper(ctx);
  },

  resolvers: {
    crash(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'hold') return ctx.log('You held your nerve and didn\'t look at your account for months.', '🧘', 'info');
      if (optionId === 'sell') {
        let total = 0;
        for (const asset of Object.keys(state.investing.holdings)) total += sell(ctx, asset, 1);
        return ctx.log(`You sold everything at the bottom: $${total.toLocaleString()} back in cash.`, '🏃', 'warn');
      }
      const amount = Math.round(Math.max(0, state.finances.cash) * 0.2);
      if (amount < 500) return ctx.log('You didn\'t have the cash to buy the dip.', '🛒', 'muted');
      const h = (state.investing.holdings.index ??= { value: 0, basis: 0, lastBuyAge: state.character.age });
      h.value += amount; h.basis += amount; h.lastBuyAge = state.character.age;
      state.finances.cash -= amount;
      ctx.log(`You bought $${amount.toLocaleString()} of index funds while everyone else was selling.`, '🛒', 'good');
    },
  },
};
