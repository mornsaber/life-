/**
 * Exile: getting out of a country that is hunting you, the émigré life abroad, the governments in
 * exile some of them served, and the day (if it comes) when you can go home.
 *
 *   Flight       someone the regime is after (Revolution.js, civic/ProtestMovements.js and
 *                civic/Movements.js mark them persecuted or exiled) is offered a way out each few
 *                years: the routes of their own time and country (Hungary 1956 to Austria, Cuba to
 *                Miami, Chile 1973 to Sweden and Mexico, China 1989 by the Yellowbird route through
 *                Hong Kong...). Asylum from 1951; a refugee's welcome, or not, before.
 *   Émigrés      the community you land in: its papers, clubs, quarrels, the men from the embassy,
 *                the family left behind.
 *   Governments  the governments in exile, where and when they sat: Poland's in London (1940–90),
 *   in exile     the occupied countries' in London (1940–45), the Spanish Republic's in Mexico City
 *                and Paris (1939–77), Korea's Provisional Government in China (1919–45), the Tibetan
 *                administration at Dharamsala (1960– ). Serve one, or pay its voluntary tax.
 *   Return       when the regime at home falls, the way back; a draft resister, from Carter's
 *                pardon (1977).
 *
 * Its own random stream. state.exile = { from, since, why, gov, served, asked, returned }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { regimeOf } from './Regimes.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';

const cc = (s) => s.character.countryId ?? 'US';
const rngOf = (s, salt = 0) => new Random((((s.world?.seed ?? 7) * 7349) ^ (s.character.age * 433 + 0xe71 + salt)) >>> 0);
const UNFREE = ['authoritarian', 'oneParty', 'junta', 'theocracy', 'absoluteMonarchy', 'totalitarian'];
/** A regime that hunts its opponents: the exile's reason not to go home. */
export const unfreeAt = (c) => { const r = regimeOf(c); return UNFREE.includes(r.kind) || r.press === 'state'; };

/**
 * Governments in exile: [origin, seat (country), from, to, name, the end].
 * Approximation: each sits in one country for its whole life (Poland's was in France 1939–40; the
 * Korean Provisional Government moved from Shanghai to Hangzhou, then Chongqing).
 */
export const GOVERNMENTS = [
  ['PL', 'GB', 1940, 1990, 'the Polish government in exile in London', 'In December 1990 the last President in exile, Ryszard Kaczorowski, handed the pre-war insignia of the Republic to Lech Wałęsa in Warsaw. The government in exile dissolved itself.'],
  ['CZ', 'GB', 1940, 1945, 'the Czechoslovak government in exile in London', 'Beneš flew home in 1945. The government in exile went back with him, for three years.'],
  ['SK', 'GB', 1940, 1945, 'the Czechoslovak government in exile in London', 'Beneš flew home in 1945. The government in exile went back with him, for three years.'],
  ['NO', 'GB', 1940, 1945, 'the Norwegian government in exile in London', 'King Haakon came home to Oslo on 7 June 1945, five years to the day after he left.'],
  ['NL', 'GB', 1940, 1945, 'the Dutch government in exile in London', 'The Queen and her ministers came home in 1945 to a hungry country.'],
  ['BE', 'GB', 1940, 1944, 'the Belgian government in exile in London', 'The ministers came home to Brussels in September 1944.'],
  ['LU', 'GB', 1940, 1944, 'the Luxembourg government in exile in London', 'The Grand Duchess came home in 1945.'],
  ['FR', 'GB', 1940, 1943, 'Free France, in London', 'De Gaulle took Free France to Algiers in 1943, and into Paris in August 1944.'],
  ['GR', 'GB', 1941, 1944, 'the Greek government in exile', 'The government came home to Athens in October 1944, into a civil war.'],
  ['RS', 'GB', 1941, 1945, 'the Yugoslav government in exile in London', 'Tito\'s Partisans held the country; the King never went home.'],
  ['HR', 'GB', 1941, 1945, 'the Yugoslav government in exile in London', 'Tito\'s Partisans held the country; the King never went home.'],
  ['ES', 'MX', 1939, 1946, 'the government of the Spanish Republic in exile, in Mexico City', 'The Republic\'s government moved on to Paris in 1946.'],
  ['ES', 'FR', 1946, 1977, 'the government of the Spanish Republic in exile, in Paris', 'After the first free elections in 1977, the government in exile dissolved itself and recognised the new Spain.'],
  ['KR', 'CN', 1919, 1945, 'the Provisional Government of the Republic of Korea', 'Japan surrendered in August 1945; the Provisional Government came home, but the Americans and Soviets were in charge now.'],
  ['TIBET', 'IN', 1960, 9999, 'the Central Tibetan Administration at Dharamsala', null],
];
export const governmentFor = (from, here, y) => GOVERNMENTS.find(([o, seat, a, b]) => o === from && seat === here && y >= a && y <= b) ?? null;

/** Where people fled from here, in their time: [from, to, [destinations]]. Fallback by era. */
const ROUTES = [
  ['RU', 1917, 1930, ['FR', 'DE', 'CN', 'RS']],
  ['DE', 1933, 1945, ['GB', 'US', 'NL', 'CH']],
  ['AT', 1938, 1945, ['GB', 'US', 'CH']],
  ['ES', 1936, 1950, ['FR', 'MX']],
  ['HU', 1956, 1957, ['AT', 'US', 'GB']],
  ['CU', 1959, 2025, ['US', 'ES', 'MX']],
  ['CZ', 1968, 1989, ['DE', 'AT', 'CA']],
  ['CL', 1973, 1990, ['SE', 'MX', 'FR']],
  ['AR', 1976, 1983, ['ES', 'MX', 'SE']],
  ['IR', 1978, 2025, ['US', 'FR', 'DE', 'GB']],
  ['PL', 1980, 1989, ['FR', 'DE', 'US']],
  ['CN', 1989, 2025, ['US', 'FR', 'GB']],
  ['ZA', 1960, 1990, ['GB', 'ZM', 'TZ']],
  ['RO', 1965, 1989, ['DE', 'US', 'FR']],
];
export function routesFrom(from, y) {
  const r = ROUTES.find(([c, a, b]) => c === from && y >= a && y <= b)?.[3];
  const fallback = y < 1940 ? ['FR', 'GB', 'US', 'CH'] : ['US', 'GB', 'SE', 'FR', 'DE'];
  return (r ?? fallback).filter((c) => c !== from && COUNTRIES[c] && !unfreeAt(c)).slice(0, 3);
}

/** The community you land in, in a line. */
const COMMUNITY = {
  'RU:FR': 'Paris is full of Russians: generals driving taxis, princesses sewing for the couture houses, the cathedral on the rue Daru and endless arguments about who lost Russia.',
  'RU:DE': 'Berlin has its Russian quarter around Charlottenburg: émigré publishers, cafés, and Nabokov\'s chess problems in the émigré paper.',
  'CU:US': 'In Miami the exiles are on Calle Ocho, drinking cafecito and planning the return "next year in Havana".',
  'IR:US': 'Los Angeles has so many Iranians they call it Tehrangeles: Persian bookshops and record labels on Westwood Boulevard.',
  'PL:GB': 'Polish London has its clubs, its churches, its Saturday schools and its own government, and is sure Yalta was a betrayal.',
  'CL:SE': 'In Sweden the Chileans have peñas with empanadas and Víctor Jara songs, and the solidarity committees meet every week.',
  'CN:US': 'The exiled students of 1989 are on campus lecture tours and in quarrelsome federations; the embassy is watching who comes.',
  'CN:FR': 'In Paris the Federation for a Democratic China was founded in September 1989, in the year of the bicentenary of the Revolution.',
  'ES:MX': 'Mexico City has taken in the Spanish Republic\'s refugees: schools, publishers and the Ateneo Español, and a country that never recognised Franco.',
  'HU:AT': 'The refugee camps around Vienna are full of Hungarians waiting for a country to take them.',
  'DE:US': 'The German exiles in New York and Los Angeles run their own papers, theatres and endless quarrels, waiting for the war to end.',
  'DE:GB': 'German refugees in London are "enemy aliens" now, some of them interned on the Isle of Man, waiting for the war to end.',
};

export const exileOf = (state) => state.exile ?? null;

/** Leave the country tonight: asylum from 1951, refugee before; a draft resister lands as an immigrant. */
export function flee(ctx, to, { why = 'politics', reason = '', visa = null } = {}) {
  const { state } = ctx;
  const from = cc(state);
  const y = yearNow(state);
  state.exile = { from, since: y, why, gov: null, served: 0, asked: {} };
  if (state.migration?.lastRegion?.CN === 'lhasa' || state.character.regionId === 'lhasa') state.exile.tibetan = true;
  try { arrive(ctx, to, { visa: visa ?? (why === 'draft resistance' ? 'resident' : y < 1951 ? 'refugee' : 'asylum'), reason: reason || `You got out to ${COUNTRIES[to]?.name ?? 'abroad'} with what you could carry.` }); } catch { /* a move the world can't make: you stay */ }
  if (cc(state) === from) state.exile = null;
}

/** Picked up from a life already abroad on asylum from a regime like that. */
function noticeExile(state) {
  if (state.exile) return;
  const res = state.migration?.residences?.[cc(state)];
  if (!res || !['asylum', 'refugee'].includes(res.status) || !res.from || res.from === cc(state)) return;
  if (!unfreeAt(res.from)) return;
  state.exile = { from: res.from, since: yearNow(state), why: 'politics', gov: null, served: 0, asked: {} };
}

const homeName = (e) => (e.from === 'TIBET' || e.tibetan ? 'Tibet' : COUNTRIES[e.from]?.name ?? 'home');

export const ExileResolvers = {
  flight(ctx, data, optionId) {
    const { state } = ctx;
    if (optionId === 'stay') return ctx.log('You stayed. Every knock at the door after that was the one.', '🚪', 'warn');
    flee(ctx, optionId, { why: data.why ?? 'politics' });
  },
  government(ctx, data, optionId) {
    const { state } = ctx;
    const e = exileOf(state);
    if (!e) return;
    if (optionId === 'serve') {
      e.gov = data.name;
      ctx.emit('fame:buzz', { amount: 2 });
      return ctx.log(`You took a post with ${data.name}: drafting notes no government would answer, broadcasting home, keeping the flag up in rented rooms.`, '🏛️', 'milestone');
    }
    if (optionId === 'tax') {
      e.tax = true;
      ctx.spend(ctx.today(300), `Voluntary contribution to ${data.name}`, { allowDebt: false });
      return ctx.log(`You paid your voluntary contribution to ${data.name}, as the émigrés did every year.`, '🪙', 'info');
    }
    ctx.log('You kept your distance from émigré politics and got on with a new life.', '🏠', 'info');
  },
  agent(ctx, data, optionId) {
    const { rng } = ctx;
    if (optionId === 'report') return ctx.log('You told the police. They took notes; the man was quietly expelled a month later.', '👮', 'good');
    if (optionId === 'inform') { ctx.stat('happiness', -10); return ctx.log('You agreed to "keep them informed". Your family at home got their exit visas. You never looked your friends in the eye again.', '👁️', 'bad'); }
    if (rng.chance(0.2)) { ctx.stat('health', -8); return ctx.log('A week later your car was broken into and your papers taken. Then the phone calls began.', '📞', 'warn'); }
    ctx.log('You told him to go to hell. He smiled and said your mother sends her regards.', '🚪', 'warn');
  },
  return(ctx, data, optionId) {
    const { state } = ctx;
    const e = exileOf(state);
    if (!e) return;
    e.asked.return = yearNow(state);
    if (optionId === 'stay') return ctx.log('Your life is here now: the children speak the language better than you. You went back to visit, and came home again.', '🏠', 'info');
    e.returned = yearNow(state);
    const from = e.from === 'TIBET' ? 'CN' : e.from;
    try { arrive(ctx, from, { reason: `You came home to ${homeName(e)} after ${yearNow(state) - e.since} years in exile. Everything was smaller, and everyone was older.` }); } catch { /* */ }
    ctx.stat('happiness', 12);
    state.exile = null;
  },
};

export const ExileModule = {
  id: 'exile',
  order: 40.7,
  resolvers: ExileResolvers,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.character.age < 16 || state.legal?.incarceration) return;
    if (state.prompts.some((p) => p.type?.startsWith('exile.'))) return;
    const y = yearNow(state);
    const here = cc(state);
    const rng = rngOf(state, y);
    const flags = state.legal?.flags ?? {};
    // Still at home, and hunted: a way out.
    if ((flags.persecuted === here || flags.exileFrom === here) && unfreeAt(here) && !state.exile) {
      const last = state.exileAsked ?? -99;
      if (y - last < 3) return;
      state.exileAsked = y;
      const to = routesFrom(here, y);
      if (!to.length) return;
      return ctx.prompt({ type: 'exile.flight', icon: '🧳', title: 'Get Out?', text: `Your name is on a list. ${y < 1951 ? 'There are people who can get you over the border.' : 'You could claim asylum abroad.'} Where would you go?`, data: { why: 'politics' }, options: [
        ...to.map((c) => ({ id: c, label: `${COUNTRIES[c].flag ?? ''} ${COUNTRIES[c].name}`.trim(), hint: COMMUNITY[`${here}:${c}`] ? 'A community of exiles waits' : 'Start again' })),
        { id: 'stay', label: '🧱 Stay and take your chances', tone: 'danger' },
      ] });
    }
    noticeExile(state);
    const e = exileOf(state);
    if (!e || here === e.from) return;
    const home = e.from === 'TIBET' ? 'TIBET' : e.from;
    // Going home: the regime fell (a draft resister: Carter's pardon, 21 January 1977).
    const free = e.why === 'draft resistance' ? y >= 1977 : home !== 'TIBET' && !e.tibetan && !unfreeAt(home);
    if (free && !e.asked.return) {
      return ctx.prompt({ type: 'exile.return', icon: '🌅', title: 'Going Home', text: e.why === 'draft resistance' ? 'President Carter has pardoned the draft resisters. You could go home without being arrested at the border.' : `The regime that drove you out of ${homeName(e)} has fallen. People are going back.`, data: {}, options: [
        { id: 'home', label: '🌅 Go home' }, { id: 'stay', label: '🏠 Stay: this is home now' },
      ] });
    }
    // The government in exile.
    const g = governmentFor(e.tibetan ? 'TIBET' : home, here, y);
    if (g && !e.gov && !e.asked[g[4]]) {
      e.asked[g[4]] = y;
      return ctx.prompt({ type: 'exile.government', icon: '🏛️', title: 'The Government in Exile', text: `${g[4][0].toUpperCase()}${g[4].slice(1)} needs people: clerks, couriers, broadcasters, soldiers in its army in exile.`, data: { name: g[4] }, options: [
        { id: 'serve', label: '🏛️ Take a post', hint: 'A pittance, and a cause' },
        { id: 'tax', label: '🪙 Pay its voluntary tax', hint: '$300' },
        { id: 'no', label: '🏠 Build a life instead' },
      ] });
    }
    if (e.gov) {
      e.served += 1;
      const gone = GOVERNMENTS.find((x) => x[4] === e.gov && y > x[3]);
      if (gone) {
        e.gov = null;
        if (gone[5]) ctx.log(gone[5], '🏛️', 'milestone');
        return;
      }
      ctx.earn(ctx.today(9000), `Stipend from ${e.gov}`);
      if (state.politics) state.politics.recognition = Math.min(100, (state.politics.recognition ?? 0) + 1);
      return ctx.log(`Another year serving ${e.gov}.`, '🏛️', 'info');
    }
    // Émigré life.
    if (unfreeAt(home === 'TIBET' ? 'CN' : home) && rng.chance(0.06)) {
      return ctx.prompt({ type: 'exile.agent', icon: '🕴️', title: 'A Man from the Embassy', text: `A polite man from the ${homeName(e)} embassy has been waiting outside your building. He knows your mother's address, and has a proposal: news of the émigrés, in return for her exit visa.`, data: {}, options: [
        { id: 'refuse', label: '🚪 Tell him to go to hell' }, { id: 'report', label: '👮 Report him to the police here' }, { id: 'inform', label: '👁️ Agree to keep him informed', tone: 'danger' },
      ] });
    }
    if (y - e.since <= 1 && !e.asked.community) {
      e.asked.community = y;
      return ctx.log(COMMUNITY[`${home}:${here}`] ?? `You found the other exiles from ${homeName(e)}: a church, a café, a newsletter, and the same argument every night about when you will all go home.`, '🧳', 'info');
    }
    if (rng.chance(0.15)) ctx.log(rng.pick([`A letter from ${homeName(e)}, opened and resealed by the censor. Your mother says everyone is well, which means they aren't.`, 'The émigré paper split in two over a quarrel twenty years old.', 'You dreamed in your first language and woke up homesick.', 'At the émigré club someone new arrived with news from home, and everyone bought him a drink.']), '🧳', 'info');
  },
};
