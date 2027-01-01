/**
 * Music fandom by era: being a listener and a fan, from the parlour piano to the streaming app.
 *
 *   Favourites   up to three genres open here and now (music/MusicData.js GENRES): ragtime from 1897,
 *                jazz from 1917, rock 'n' roll from 1954, punk from 1976, K-pop from 1992...
 *                A teenager falls for one by themselves if they haven't chosen. Loving music is a
 *                small yearly lift; a friend who shares it grows closer.
 *   Buying       once a year, in the format of the day: sheet music, cylinders, Victrola records
 *                (1906), 78s, LPs (1948) and 45s (1949), cassettes, CDs (1982), downloads (iTunes,
 *                2003), vinyl again; or free and illegal on Napster and its heirs (1999–2012; in
 *                America the record industry sued about 35,000 people in 2003–08); or a streaming
 *                subscription (Spotify from October 2008).
 *   Shows        the real concerts and festivals in your country that year (SHOWS): Jenny Lind in
 *                1850, Elvis in 1956, the Beatles 1963–66, Monterey, Woodstock, Altamont, the Isle of
 *                Wight, Glastonbury from 1970, Roskilde from 1971, Studio 54's door, Fuji Rock 1997,
 *                BTS, the Eras Tour. In your own city it's a ticket; elsewhere in the country it's a
 *                journey too. Big shows sell out: queue, or pay a tout three times over (and risk a
 *                fake). A show in your city in a genre you love comes as a prompt, once in a while.
 *   Bans         where your music is forbidden (BANS: jazz under the Nazis, "bones" in Stalin's last
 *                years, the Cultural Revolution, the Taliban, the Islamic Republic, apartheid's
 *                censors), buying it means the black market, at a price and a risk.
 *   Radio and TV the wireless, Radio Luxembourg, the pirates (Radio Caroline 1964), the charts
 *                (the NME's from 1952, the Hot 100 from 1958), Top of the Pops (1964–2006), MTV
 *                (1981): a line apiece, once a life, when you have the set.
 *   Collecting   a record collection built over the years can be valued and becomes a lot in your
 *                collection (life/Estate.js, sold at auction from the Property tab).
 *
 * state.music = { favs: [{ id, year }], records, vinyl, stream, gigs: [{ id, year }], seen: {}, bans: {}, prompted, valued }
 */
import { Random } from '../../../core/Random.js';
import { yearNow } from '../../world/Eras.js';
import { makePerson } from '../../people/PeopleEngine.js';
import { living, parentsOf, clampRel } from '../../people/People.js';
import {
  GENRES, genresNow, genreLabel, banOn, formatNow, piracyOpen, piracyName, streamingOpen, streamingName,
  MEDIA, SHOWS, showsNow, showName, showText, showPrice, showBig, toutWord, cc,
} from './MusicData.js';
import { vary } from '../../../core/Variants.js';

/** Wordings taken in turn (core/Variants.js), so a life does not hear the same one twice running. */
const MUSIC_FRIEND = [
  { t: (v) => `You and ${v.n} sang round the piano all year and argued about ${v.g}.`, until: 1950 },
  { t: (v) => `You and ${v.n} sang duets at the piano all winter, and fell out over ${v.g}.`, until: 1950 },
  { t: (v) => `You and ${v.n} went to every concert you could afford, and argued about ${v.g} on the way home.`, until: 1950 },
  { t: (v) => `${v.n} lent you sheet music, you played it badly together, and argued about ${v.g}.`, until: 1950 },
  { t: (v) => `You and ${v.n} swapped records all year and argued about ${v.g}.`, from: 1950, until: 1985 },
  { t: (v) => `You and ${v.n} spent the year round the record player, arguing about ${v.g}.`, from: 1950, until: 1985 },
  { t: (v) => `${v.n} lent you an LP and you lent back two; you argued about ${v.g} all year.`, from: 1950, until: 1985 },
  { t: (v) => `${v.n} taped the charts for you every Sunday, and you argued about ${v.g}.`, from: 1968, until: 1985 },
  { t: (v) => `You and ${v.n} swapped mixtapes and CDs all year and argued about ${v.g}.`, from: 1985, until: 2005 },
  { t: (v) => `You and ${v.n} made each other tapes all year, and argued about ${v.g}.`, from: 1985, until: 2005 },
  { t: (v) => `${v.n} burned you a CD a month, and you argued about ${v.g}.`, from: 1998, until: 2005 },
  { t: (v) => `You and ${v.n} went to gigs together all year, and argued about ${v.g} on the way home.`, from: 1985 },
  { t: (v) => `You and ${v.n} swapped playlists all year and argued about ${v.g}.`, from: 2005 },
  { t: (v) => `You and ${v.n} sent each other songs all year, and argued about ${v.g}.`, from: 2005 },
  { t: (v) => `A shared playlist with ${v.n} grew all year, and so did the argument about ${v.g}.`, from: 2008 },
];

export const MAX_FAVS = 3;
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 40693) ^ (state.character.age * 3253 + 0x6d75 + salt)) >>> 0);
export const musicOf = (state) => state.music ?? null;
const ensure = (state) => (state.music ??= { favs: [], records: 0, vinyl: 0, stream: false, gigs: [], seen: {}, bans: {} });
const favIds = (state) => (state.music?.favs ?? []).map((f) => f.id);
/** The bans on your favourites here and now. */
export const bansOnFavs = (state) => favIds(state).map((id) => [id, banOn(state, id)]).filter(([, b]) => b);
const TRAVEL = 150; // a journey across the country and a night away, today's dollars
const MIN_AGE = 13;

/** What a show costs you: the ticket, and the journey if it isn't in your city. */
export function showCost(state, id, local, y = yearNow(state)) {
  return showPrice(id, y) + (local ? 0 : TRAVEL);
}
/** Records you could have valued: a collection of thirty or more on vinyl or shellac, from 1990. */
export const canValue = (state) => {
  const m = state.music;
  return Boolean(m && m.vinyl >= 30 && state.character.age >= 30 && yearNow(state) >= 1990 && (!m.valued || yearNow(state) - m.valued >= 10));
};

function bestFriend(state) {
  return living(state).filter((p) => p.relation === 'friend').sort((a, b) => (b.relationship ?? 0) - (a.relationship ?? 0))[0] ?? null;
}
function trouble(ctx, ban) {
  if (!ban?.trouble) return;
  ctx.stat('stress', 8);
  if (ban.risk >= 0.1) ctx.stat('health', -4);
  ctx.log(ban.trouble, '🚨', 'bad');
}

/** Going to a show: the queue (or the tout), the night itself, and who you went with. */
export function attend(ctx, id, viaTout = false) {
  const { state } = ctx;
  const y = yearNow(state);
  const show = SHOWS[id];
  const here = showsNow(state).find((s) => s.id === id);
  if (!show || !here) return ctx.toast('Not on here this year', 'warn');
  if (state.character.age < MIN_AGE) return ctx.toast('Too young to go', 'warn');
  const m = ensure(state);
  if (m.gigs.some((g) => g.id === id && g.year === y)) return ctx.toast('You went this year', 'info');
  const rng = rngOf(state, 0x61 + id.length * 7 + (viaTout ? 1 : 0));
  const name = showName(state, id);
  if (show.door) {
    if (state.yearly[`music.door.${id}`]) return ctx.toast('Turned away once this year already', 'warn');
    state.yearly[`music.door.${id}`] = 1;
    const fame = Math.min(100, state.fame?.score ?? 0);
    if (!rng.chance(Math.min(0.9, 0.2 + (state.stats.looks ?? 50) / 200 + fame / 100))) {
      ctx.stat('happiness', -2);
      return ctx.log(`You queued on West 54th Street for hours. At the velvet rope they looked you up and down, and looked past you. Not tonight.`, '🚫', 'warn');
    }
  }
  const big = showBig(id, y);
  if (big && !viaTout && !show.free) {
    if (state.yearly[`music.queue.${id}`]) return ctx.toast(`Sold out. There's always a ${toutWord(state)}`, 'warn');
    if (!rng.chance(y < 1995 ? 0.6 : 0.35)) {
      state.yearly[`music.queue.${id}`] = 1;
      return ctx.log(y < 1995 ? `You queued all night at the box office for ${name}, and the tickets ran out ten places ahead of you.` : `You sat in the online queue for ${name} for three hours. When you got to the front, sold out.`, '🎟️', 'warn');
    }
  }
  if (big && show.free && !rng.chance(0.4)) {
    state.yearly[`music.queue.${id}`] = 1;
    return ctx.log(`The free tickets for ${name} went by ballot, and your name didn't come out.`, '🎟️', 'warn');
  }
  let cost = ctx.today(showCost(state, id, here.local));
  if (viaTout) {
    const markup = rng.float(2, 5);
    const ticket = ctx.today(Math.max(30, showPrice(id, y)) * markup);
    if (!ctx.spend(ticket, `Ticket from a ${toutWord(state)}: ${name}`)) return ctx.toast(`The ${toutWord(state)} wants $${ticket.toLocaleString()}`, 'warn');
    cost -= ctx.today(showPrice(id, y));
    if (rng.chance(y >= 2000 ? 0.15 : 0.1)) {
      state.yearly[`music.queue.${id}`] = 1;
      ctx.stat('happiness', -6);
      return ctx.log(`The ${toutWord(state)}'s ticket for ${name} was a fake. The steward at the gate barely looked at it before turning you away.`, '🎫', 'bad');
    }
  }
  if (show.cancelled) {
    ctx.stat('happiness', -4);
    m.gigs.push({ id, year: y, cancelled: true });
    return ctx.log(show.cancelled, '❌', 'warn');
  }
  if (cost > 0 && !ctx.spend(cost, here.local ? `Ticket: ${name}` : `Ticket and travel: ${name}`, { allowDebt: cost <= ctx.today(200) })) return ctx.toast(`It costs about $${cost.toLocaleString()}`, 'warn');
  m.gigs.push({ id, year: y });
  if (m.gigs.length > 40) m.gigs.shift();
  const loved = show.genres.some((g) => favIds(state).includes(g));
  ctx.stat('happiness', loved ? 12 : 7);
  ctx.stat('stress', -5);
  ctx.log(`${name}${here.local ? '' : ' (a long way from home, and worth it)'}: ${showText(state, id)}`, show.door ? '🪩' : '🎤', 'milestone');
  if (show.risk && rng.chance(show.risk[0])) {
    ctx.stat('health', -5);
    ctx.stat('stress', 8);
    ctx.log(show.risk[1], '🚨', 'bad');
  }
  // Who you went with.
  if (state.character.age < 16) {
    const p = parentsOf(state).find((x) => x.alive);
    if (p) { p.relationship = clampRel((p.relationship ?? 60) + 3); ctx.log(`Your ${p.relation} took you, and pretended not to enjoy it.`, '👪', 'info'); }
    return;
  }
  const friend = bestFriend(state);
  if (friend && rng.chance(0.7)) {
    friend.relationship = clampRel((friend.relationship ?? 50) + 6);
    ctx.log(`You went with ${friend.firstName}. You will both be telling people about it for years.`, '🫂', 'good');
  } else if (rng.chance(0.3)) {
    const age = state.character.age + rng.int(-3, 3);
    state.people.list.push(makePerson({ rng, state }, { relation: 'friend', age: Math.max(MIN_AGE, age), relationship: 55, metAge: state.character.age }));
    const p = state.people.list[state.people.list.length - 1];
    ctx.log(`You got talking to ${p.firstName} in the crowd, and swapped numbers. A friend made at a gig.`, '🤝', 'good');
  }
}

function tick(ctx) {
  const { state } = ctx;
  if (!state.character.alive) return;
  const age = state.character.age;
  if (age < 10) return;
  const y = yearNow(state);
  const rng = rngOf(state, y);
  // A teenager falls for something of their own.
  if (age >= 13 && age <= 17 && !state.music?.favs?.length && rng.chance(0.4)) {
    const open = genresNow(state).filter((id) => !['traditional', 'classical'].includes(id) || genresNow(state).length <= 2);
    if (open.length) {
      // The newest sounds are the likeliest at fifteen.
      const pick = rng.chance(0.65) ? open[open.length - 1 - rng.int(0, Math.min(3, open.length - 1))] : rng.pick(open);
      ensure(state).favs.push({ id: pick, year: y });
      ctx.stat('happiness', 2);
      ctx.log(`You fell for ${genreLabel(state, pick).toLowerCase()}, the way you only can at ${age}.`, GENRES[pick].icon, 'good');
    }
  }
  const m = state.music;
  if (!m) return;
  // Loving music: a small lift every year, unless all of it is forbidden.
  const banned = bansOnFavs(state);
  if (m.favs.length && banned.length < m.favs.length) ctx.stat('happiness', 1);
  for (const [gid, ban] of banned) {
    if (!m.bans[ban.id]) {
      m.bans[ban.id] = y;
      ctx.log(`${ban.text} You get your ${genreLabel(state, gid).toLowerCase()} from ${ban.black}.`, '🚫', 'warn');
    } else if (ban.risk && rng.chance(ban.risk / 2)) trouble(ctx, ban);
  }
  // The wireless, the charts, the music television: a line of the day, once a life.
  if (rng.chance(0.35)) {
    const owned = state.homeGadgets?.owned ?? {};
    const line = MEDIA.find(([id, from, until, where, needs]) => !m.seen[id] && y >= from && y < until && (!where || where.includes(cc(state))) && (!needs || owned[needs]));
    if (line) { m.seen[line[0]] = y; ctx.log(line[5], '📻', 'info'); }
  }
  // A streaming subscription renews.
  if (m.stream) {
    if (!streamingOpen(state) || !ctx.spend(ctx.today(130), `${streamingName(state)} subscription`)) { m.stream = false; ctx.log('You let the streaming subscription lapse.', '🎧', 'info'); }
    else ctx.stat('happiness', 1);
  }
  // A friend who loves the same music.
  if (m.favs.length && age >= 12 && rng.chance(0.15)) {
    const f = bestFriend(state);
    if (f) {
      f.relationship = clampRel((f.relationship ?? 50) + 3);
      ctx.log(vary(state, 'music.friend', MUSIC_FRIEND, { n: f.firstName, g: genreLabel(state, rng.pick(favIds(state))).toLowerCase() }), '🎶', 'good');
    }
  }
  // A big show in your city, in a genre you love: once in a while it comes to you.
  if (age >= MIN_AGE && age <= 75 && (!m.prompted || y - m.prompted >= 4) && !state.prompts.some((p) => p.type === 'music.show')) {
    const s = showsNow(state).find((x) => x.local && SHOWS[x.id].genres.some((g) => favIds(state).includes(g)) && !m.gigs.some((g) => g.id === x.id && g.year === y) && !SHOWS[x.id].door);
    if (s) {
      m.prompted = y;
      const big = showBig(s.id, y);
      ctx.prompt({ type: 'music.show', icon: '🎟️', title: showName(state, s.id), text: `Coming to your city this year, and it's your kind of music.${big ? ' It will sell out in minutes.' : ''}`, data: { id: s.id }, options: [
        { id: 'go', label: big ? '🎟️ Queue for tickets' : '🎟️ Get tickets', hint: `About $${ctx.today(showPrice(s.id, y)).toLocaleString()}` },
        ...(big && !SHOWS[s.id].free ? [{ id: 'tout', label: `💸 Pay a ${toutWord(state)}`, hint: 'Three times the price, and it might be fake' }] : []),
        { id: 'skip', label: '🏠 Give it a miss' },
      ] });
    }
  }
}

export const MusicActions = {
  /** Make a genre one of your favourites, or drop it. */
  pick(ctx, id) {
    const { state } = ctx;
    const m = ensure(state);
    if (m.favs.some((f) => f.id === id)) { m.favs = m.favs.filter((f) => f.id !== id); return ctx.log(`You went off ${genreLabel(state, id).toLowerCase()}.`, '🎵', 'info'); }
    if (!genresNow(state).includes(id)) return ctx.toast('Not here, not yet', 'warn');
    if (m.favs.length >= MAX_FAVS) return ctx.toast(`Three favourites at most: drop one first`, 'warn');
    m.favs.push({ id, year: yearNow(state) });
    ctx.stat('happiness', 2);
    const ban = banOn(state, id);
    ctx.log(ban ? `You love ${genreLabel(state, id).toLowerCase()}, which is forbidden here. ${ban.text}` : `${genreLabel(state, id)} is your music now.`, GENRES[id].icon, ban ? 'warn' : 'good');
  },
  /** The year's records, in the format of the day (the black market where it's banned). */
  buy(ctx) {
    const { state } = ctx;
    if (state.yearly['music.buy']) return ctx.toast('Once a year', 'warn');
    const f = formatNow(state);
    const m = ensure(state);
    const ban = bansOnFavs(state)[0]?.[1];
    const allBanned = m.favs.length > 0 && bansOnFavs(state).length === m.favs.length;
    const black = allBanned && ban;
    const cost = ctx.today(f.price * (black ? 3 : 1));
    if (!ctx.spend(cost, black ? 'Records on the black market' : f.label)) return ctx.toast(`About $${cost.toLocaleString()}`, 'warn');
    state.yearly['music.buy'] = 1;
    const rng = rngOf(state, 0xb0);
    const n = rng.int(3, 12);
    m.records += n;
    if (f.vinyl) m.vinyl += n;
    ctx.stat('happiness', 3);
    ctx.log(black ? `On the black market: ${ban.black}.` : f.line, f.icon, 'good');
    if (black && rng.chance(ban.risk)) trouble(ctx, ban);
  },
  /** Free and illegal, 1999–2012. */
  pirate(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    if (!piracyOpen(state)) return ctx.toast('Not here, not now', 'warn');
    if (state.yearly['music.pirate']) return ctx.toast('Once a year', 'warn');
    state.yearly['music.pirate'] = 1;
    const m = ensure(state);
    m.records += 40;
    ctx.stat('happiness', 2);
    ctx.log(`A year of downloading on ${piracyName(y)}: thousands of songs, half of them mislabelled, and the family computer full of viruses.`, '💾', 'info');
    // The record industry's lawsuits against file-sharers, 2003–08: settlements of a few thousand dollars.
    if (cc(state) === 'US' && y >= 2003 && y <= 2008 && rngOf(state, 0x9a).chance(0.04)) {
      ctx.spend(ctx.today(4000), 'RIAA settlement for file-sharing', { allowDebt: true });
      ctx.stat('stress', 10);
      ctx.log('A letter from the record industry\'s lawyers: they had your IP address and a list of songs. You settled for thousands of dollars.', '⚖️', 'bad');
    }
  },
  /** A streaming subscription, renewed yearly. */
  stream(ctx) {
    const { state } = ctx;
    const m = ensure(state);
    if (m.stream) { m.stream = false; return ctx.log('You cancelled the streaming subscription.', '🎧', 'info'); }
    if (!streamingOpen(state)) return ctx.toast('No streaming here yet', 'warn');
    if (!ctx.spend(ctx.today(130), `${streamingName(state)} subscription`)) return ctx.toast('Not enough money', 'warn');
    m.stream = true;
    ctx.stat('happiness', 2);
    ctx.log(`${streamingName(state)}: every song ever made, for the price of an album a month, and the artists paid a fraction of a cent a play.`, '🎧', 'good');
  },
  gig(ctx, id) { attend(ctx, id, false); },
  tout(ctx, id) { attend(ctx, id, true); },
  /** Have your records valued: they go into your collection as a lot (life/Estate.js). */
  value(ctx) {
    const { state } = ctx;
    if (!canValue(state)) return ctx.toast('Not enough records worth valuing', 'warn');
    const m = state.music;
    const rng = rngOf(state, 0x7a);
    const rare = rng.chance(0.06);
    const worth = ctx.today(m.vinyl * rng.int(4, 18) + (rare ? rng.int(2000, 12000) : 0));
    (state.estate ??= { villas: [], collection: [], claims: {} }).collection.push({ kind: 'records', paid: worth, value: worth, year: yearNow(state), fake: false });
    m.valued = yearNow(state);
    m.vinyl = 0;
    ctx.stat('happiness', 3);
    ctx.log(`A dealer went through your ${m.records >= 100 ? 'hundreds of records' : 'records'} and put them at $${worth.toLocaleString()}.${rare ? ' One original pressing in its first sleeve was worth more than the rest put together.' : ' Most were worth a few dollars; a few, a lot more.'} They are a lot in your collection now.`, '💿', 'good');
  },
};

export const MusicFandomModule = {
  id: 'music',
  order: 13.75,
  onAgeUp: tick,
  actions: MusicActions,
  resolvers: {
    show(ctx, data, optionId) {
      if (optionId === 'go') return attend(ctx, data.id, false);
      if (optionId === 'tout') return attend(ctx, data.id, true);
      ctx.log(`You gave ${showName(ctx.state, data.id)} a miss.`, '🏠', 'muted');
    },
  },
};
