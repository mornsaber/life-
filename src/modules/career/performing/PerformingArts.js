/**
 * A life in the performing arts, as it was lived in its day (the offers and credits are in
 * career/Showbiz.js; the fan base in career/engines/Audience.js; bands, labels and studios you own
 * in business/Entertainment.js). This is the world around a working actor or musician:
 *
 *   Music     the working year (the sound, the venue, the format of the decade); selling a song
 *             outright to a publisher; pit musicians thrown out by the talkies (1928–31); the
 *             musicians' union recording ban (America, 1942–44); flat fees and no royalties for
 *             Black artists, and the white cover version; payola (1950s) and the 1959–60 hearings;
 *             pirate radio (Britain, 1964–67); the British Invasion; the Detroit hit factory;
 *             disco and the 1979 backlash; punk bans; MTV (1981; Europe 1987); sample clearance
 *             (after 1991); Napster (1999) and the collapse of record sales; the streaming
 *             statement; managers who skim, statements that never recoup, the oldies circuit.
 *   Screen    the studio contract (seven years, suspension, loan-outs, a new name) until the
 *             Paramount decision (1948) in America and its equivalents abroad; the voice test of
 *             the talkies; the Production Code (1934–68); the Popular Front, the House Un-American
 *             Activities Committee (1947–) and the blacklist (to 1960); live television; residuals
 *             (1960); Bombay's underworld money (1990s); Lagos home video and the Alaba pirates;
 *             the shelf in Soviet studios; the Cultural Revolution; the Reich Chamber of Culture;
 *             the streamers (2013–) and the 2023 actors' strike.
 *   Stage     vaudeville and the TOBA circuit (to the early 1930s), the music hall, weekly rep and
 *             summer stock, the Lord Chamberlain's blue pencil (to 1968), troop shows (ENSA, the USO),
 *             the 1919 Actors' Equity strike.
 *
 * state.performing = { seen: {id: year}, left, contract, manager, skimmed, blacklisted, payola, disco, flatFee }
 */
import { Random, clamp } from '../../../core/Random.js';
import { currentYear } from '../../../core/State.js';
import { yearNow } from '../../world/Eras.js';
import { eraSum } from '../../economy/EraEconomy.js';
import { tvHere } from '../../life/FameOfTheDay.js';
import { africanDescent, jewish } from '../../people/Ancestry.js';
import { screenIndustry, talkiesNow, stageCircuit, bigStage, musicScene, PER_MILLION_STREAMS } from './Industries.js';

const cc = (s) => s.character.countryId ?? 'US';
const side = (s, salt) => new Random(((s.world?.seed ?? 7) * 40503 + s.character.age * 619 + salt) >>> 0);
export const performingOf = (s) => s.performing ?? null;
const P = (s) => (s.performing ??= { seen: {}, left: 0, contract: null, manager: null, skimmed: 0, blacklisted: null });
/** acting | music | null: performers only. */
export const performerKind = (s) => ({ acting: 'acting', music: 'music' }[s.career?.job?.professionId] ?? null);
const level = (s) => s.career?.job?.levelId ?? '';
const LOW = ['extra', 'working', 'gigging', 'session', 'touring'];
const HIGH = ['featured', 'regular', 'star', 'recording', 'headliner'];
const low = (s) => LOW.includes(level(s));
const high = (s) => HIGH.includes(level(s));
const black = (s) => { try { return africanDescent(s); } catch { return false; } };
const isJewish = (s) => { try { return jewish(s); } catch { return false; } };
const fame = (s) => s.fame?.score ?? 0;
const hint = (n) => `≈${eraSum(n)}`;
const blacklisted = (s) => Boolean(s.performing?.blacklisted && !s.performing.blacklisted.lifted);
const WEST = ['US', 'GB', 'DE', 'FR', 'IT', 'CA', 'NL', 'SE', 'ES', 'AU', 'BE'];

/* ------------------------------------------------------------------ */
/* Events: { id, kinds, when(s, y, c), icon, title, text, options }    */
/* An option's fx is an object (see apply) or a function (ctx, p).     */
/* ------------------------------------------------------------------ */
const blacklist = (ctx, how) => {
  const { state } = ctx;
  P(state).blacklisted = { since: yearNow(state), how };
  if (state.career?.job) ctx.emit('career:resign', { reason: 'Blacklisted by the studios', fired: true });
  ctx.stat('happiness', -15);
};

export const EVENTS = [
  /* ---------------- Music ---------------- */
  { id: 'sheetMusic', kinds: ['music'], when: (s, y) => y < 1930, icon: '🎼', title: 'A Publisher for Your Song',
    text: (s) => `A ${cc(s) === 'US' ? 'Tin Pan Alley' : 'music'} publisher likes a song of yours. He'll buy it outright for cash — or print it and pay you a royalty on every copy of the sheet music${yearNow(s) >= 1914 ? ` (the new ${cc(s) === 'US' ? 'ASCAP' : cc(s) === 'GB' ? 'Performing Right Society' : 'performing-rights society'} would collect when it's played)` : ''}.`,
    options: [
      { id: 'sell', label: '💵 Sell it outright', hint: hint(1500), fx: { money: 1500, moneyLabel: 'Song sold outright', text: 'You sold the song. If it ever becomes a standard, the money will be his.', icon: '💵' } },
      { id: 'royalty', label: '📜 Keep the royalty', fx: { chance: 0.15, ok: { money: 25000, moneyLabel: 'Sheet-music royalties', buzz: 6, text: 'The song took off: every parlour piano had a copy. The royalty cheques kept coming.', tone: 'good' }, fail: { money: 300, moneyLabel: 'Sheet-music royalties', text: 'A few hundred copies. Pin money.' } } },
    ] },
  { id: 'pitTalkies', kinds: ['music'], when: (s, y, c) => ['US', 'GB'].includes(c) && y >= 1928 && y <= 1931 && low(s), icon: '🎞️', title: 'The Talkies',
    text: 'The picture house has been wired for sound. The orchestra that played to the silent films is let go — you with it. Tens of thousands of musicians are out of work.',
    options: [
      { id: 'dance', label: '💃 Find a dance band', fx: { chance: 0.55, ok: { text: 'A dance band took you on. Ballrooms still needed live music.', tone: 'good' }, fail: { text: 'No band had room. A lean year.', happiness: -6, stress: 5 } } },
      { id: 'busk', label: '🎩 Busk', fx: { money: 400, moneyLabel: 'Busking', text: 'You played on street corners and outside the theatre queues.', happiness: -3 } },
    ] },
  { id: 'petrillo', kinds: ['music'], when: (s, y, c) => c === 'US' && y >= 1942 && y <= 1944, icon: '🚫', title: 'The Recording Ban',
    text: 'The American Federation of Musicians has banned its members from making records until the labels pay into a fund for musicians put out of work by records and jukeboxes.',
    options: [{ id: 'ok', label: '🤝 Honour the ban', fx: { stress: 3, text: 'No record dates. Singers recorded with choirs instead of bands, and the big bands never quite recovered.' } }] },
  { id: 'flatFee', kinds: ['music'], when: (s, y, c) => c === 'US' && y >= 1940 && y <= 1965 && black(s), icon: '💵', title: 'A Flat Fee',
    text: 'A label will record you — a flat fee per side, cash on the day. No royalties, and the owner\'s name goes on the songwriting credit beside yours. It is what they offer Black artists.',
    options: [
      { id: 'take', label: '💵 Take the cash', hint: hint(1500), fx: { money: 1500, moneyLabel: 'Recording fee', set: { flatFee: true }, text: 'You cut four sides and walked out with cash. Whatever they earn now is theirs.' } },
      { id: 'hold', label: '✋ Hold out for a royalty', fx: { chance: 0.3, ok: { text: 'They gave in: a royalty, small, but yours.', tone: 'good' }, fail: { text: 'They found someone else who would take the fee.', happiness: -4 } } },
    ] },
  { id: 'coverVersion', kinds: ['music'], when: (s, y) => s.performing?.flatFee && y <= 1966, icon: '📻', title: 'Your Song, Their Hit',
    text: 'A white singer has covered one of your songs. Theirs is played on the pop stations you can\'t get on, and it outsold yours many times over.',
    options: [{ id: 'ok', label: '😶 Nothing to be done', fx: { happiness: -8, text: 'You heard your song on every radio in the country and were paid nothing for it.', icon: '📻', tone: 'warn' } }] },
  { id: 'payola', kinds: ['music'], when: (s, y, c) => c === 'US' && y >= 1950 && y <= 1959 && !low(s), icon: '📻', title: 'A Word With the Disc Jockey',
    text: 'A disc jockey lets it be known that your record would get a lot more spins with a little something in an envelope. It isn\'t illegal. Everybody does it.',
    options: [
      { id: 'pay', label: '✉️ Pay', hint: hint(4000), fx: { cost: 4000, costLabel: 'A "consulting fee" for a disc jockey', set: { payola: true }, buzz: 8, text: 'Your record was suddenly on the air every hour.', tone: 'good' } },
      { id: 'no', label: '🙅 Refuse', fx: { text: 'Your record got the airplay it got.' } },
    ] },
  { id: 'payolaHearings', kinds: ['music'], when: (s, y, c) => c === 'US' && y >= 1959 && y <= 1960 && s.performing?.payola, icon: '🏛️', title: 'The Payola Hearings',
    text: 'A House subcommittee is investigating payments to disc jockeys, and your label\'s books are full of them. Congress will make undisclosed payola a crime in 1960.',
    options: [{ id: 'ok', label: '😬 Ride it out', fx: (ctx) => { ctx.emit('fame:scandal', { severity: 5, headline: 'the payola hearings' }); ctx.stat('stress', 8); ctx.log('Your name came up in the payola hearings. The disc jockeys took most of the blame.', '🏛️', 'warn'); } }] },
  { id: 'promoters', kinds: ['music'], when: (s, y, c) => c === 'US' && y >= 1980 && y <= 1999 && high(s), icon: '💼', title: 'Independent Promotion',
    text: 'The label says your single needs "independent promotion": men who get records onto radio playlists, for fees nobody asks about. It comes out of your royalties.',
    options: [
      { id: 'yes', label: '💼 Let them', hint: hint(15000), fx: { cost: 15000, costLabel: 'Independent promotion (recouped)', buzz: 6, text: 'The single was added at every big station that week. Your royalty account went deeper into the red.' } },
      { id: 'no', label: '🙅 Do without', fx: { text: 'Radio was slow to pick it up.' } },
    ] },
  { id: 'pirateRadio', kinds: ['music'], when: (s, y, c) => c === 'GB' && y >= 1964 && y <= 1967, icon: '🏴‍☠️', title: 'Pirate Radio',
    text: 'The pirate stations broadcasting from ships off the coast — Radio Caroline and the rest — are playing your record, which the BBC won\'t.',
    options: [{ id: 'ok', label: '📻 Turn it up', fx: { buzz: 6, happiness: 4, text: 'Kids heard you on transistor radios under the bedclothes. (The Marine Offences Act sank the pirates in 1967; BBC Radio 1 hired their DJs.)', tone: 'good' } }] },
  { id: 'invasion', kinds: ['music'], when: (s, y, c) => c === 'GB' && y >= 1964 && y <= 1966 && !['gigging', 'session'].includes(level(s)), icon: '🇺🇸', title: 'America Calls',
    text: 'After the Beatles, America wants anything British with a guitar. A promoter offers a tour of the States and a spot on The Ed Sullivan Show.',
    options: [
      { id: 'go', label: '✈️ Go', hint: hint(40000), fx: { money: 40000, moneyLabel: 'American tour', buzz: 10, stress: 6, text: 'Screaming in every city. You could barely hear yourselves play.', tone: 'good' } },
      { id: 'stay', label: '🏠 Stay home', fx: { text: 'You stayed in Britain. The moment passed.' } },
    ] },
  { id: 'hitFactory', kinds: ['music'], when: (s, y, c) => c === 'US' && y >= 1960 && y <= 1971 && black(s), icon: '🏭', title: 'The Hit Factory',
    text: 'A Detroit label that runs like a car plant wants you: its own songwriters and house band, a charm school to teach you how to walk and talk — and it owns everything, publishing included.',
    options: [
      { id: 'sign', label: '✍️ Sign', fx: { buzz: 8, set: { factory: true }, text: 'The hits came, polished and played on white radio too. The money stayed with the label.', tone: 'good' } },
      { id: 'no', label: '🙅 Stay your own act', fx: { text: 'You kept control and played the clubs.' } },
    ] },
  { id: 'disco', kinds: ['music'], when: (s, y, c) => WEST.includes(c) && y >= 1976 && y <= 1978, icon: '🪩', title: 'Go Disco?',
    text: 'Disco is everywhere. The label wants a four-on-the-floor version of everything you do.',
    options: [
      { id: 'yes', label: '🪩 Go disco', hint: hint(20000), fx: { money: 20000, moneyLabel: 'Disco single', buzz: 8, set: { disco: true }, text: 'Your disco single filled every dance floor.', tone: 'good' } },
      { id: 'no', label: '🎸 Stay the course', fx: { text: 'You kept your sound.' } },
    ] },
  { id: 'discoBacklash', kinds: ['music'], when: (s, y) => s.performing?.disco && y >= 1979 && y <= 1981, icon: '💥', title: 'Disco Sucks',
    text: 'A radio stunt in Chicago blew up a crate of disco records between baseball games in July 1979, and the crowd rioted. Radio is dropping disco by the week.',
    options: [{ id: 'ok', label: '😩 Ride it out', fx: { buzz: -8, happiness: -6, text: 'Your disco records were suddenly an embarrassment. Bookings dried up.', tone: 'warn' } }] },
  { id: 'punk', kinds: ['music'], when: (s, y, c) => ((c === 'GB' && y >= 1976 && y <= 1979) || (c === 'US' && y >= 1976 && y <= 1980)) && low(s), icon: '🧷', title: 'Banned',
    text: 'Your band is the kind the papers are frightened of. Councils are cancelling punk gigs; half the dates on your tour have been pulled.',
    options: [
      { id: 'lean', label: '🧷 Lean into it', fx: { buzz: 6, stress: 4, text: 'Every ban made you more famous. The gigs you did play were packed and furious.', tone: 'good' } },
      { id: 'tone', label: '🎤 Tone it down', fx: { text: 'You played it safer and got your dates back.' } },
    ] },
  { id: 'mtv', kinds: ['music'], when: (s, y, c) => high(s) && ((c === 'US' && y >= 1981 && y <= 1995) || (WEST.includes(c) && c !== 'US' && y >= 1987 && y <= 1998)), icon: '📺', title: 'The Video',
    text: (s) => (cc(s) === 'US' && yearNow(s) <= 1982 && black(s) ? 'MTV says your music doesn\'t fit its rock format — it barely plays Black artists. (That will change in 1983.) The label asks whether to make a video anyway.' : `${cc(s) === 'US' ? 'MTV' : 'MTV Europe'} can make a record. The label wants to spend big on a video.`),
    options: [
      { id: 'big', label: '🎬 A big-budget video', hint: hint(30000), fx: { cost: 30000, costLabel: 'Music video (recouped)', chance: (s) => clamp(s.stats.looks / 110, 0.2, 0.85), ok: { buzz: 12, text: 'The video was on heavy rotation. Teenagers knew your face before they knew your songs.', tone: 'good' }, fail: { buzz: 2, text: 'An expensive video nobody played.' } } },
      { id: 'cheap', label: '🎥 Shoot it cheap', fx: { buzz: 2, text: 'A performance video in a warehouse. It got some late-night plays.' } },
    ] },
  { id: 'samples', kinds: ['music'], when: (s, y) => y >= 1992, icon: '💽', title: 'The Samples',
    text: 'Since a court ruled in 1991 that sampling without permission is theft, every sample on your new record needs clearing — and paying for.',
    options: [
      { id: 'clear', label: '✅ Clear them', hint: hint(15000), fx: { cost: 15000, costLabel: 'Sample clearances', text: 'Lawyers and invoices, but the record came out clean.' } },
      { id: 'risk', label: '🎲 Risk it', fx: { chance: 0.3, ok: { cost: 60000, costLabel: 'Sampling settlement', text: 'The owner of a 1970s riff sued. You settled, and lost the royalties too.', tone: 'bad' }, fail: { text: 'Nobody noticed.' } } },
    ] },
  { id: 'napster', kinds: ['music'], when: (s, y) => y >= 1999 && y <= 2003 && high(s), icon: '💻', title: 'Napster',
    text: 'Your whole catalogue is on every student\'s computer, free. Record sales are starting the longest fall in their history; the labels are suing their own customers.',
    options: [
      { id: 'sue', label: '⚖️ Back the lawsuits', fx: { buzz: -3, stress: 4, text: 'You were right, legally. Your fans hated you for it.' } },
      { id: 'embrace', label: '🤝 Embrace it', fx: { buzz: 6, text: 'You gave tracks away and gained a younger audience.' } },
      { id: 'tour', label: '🚌 Tour harder', hint: hint(30000), fx: { money: 30000, moneyLabel: 'Touring', stress: 8, text: 'The money had moved to live shows. You followed it.' } },
    ] },
  { id: 'streams', kinds: ['music'], when: (s, y) => y >= 2009, icon: '📱', title: 'Your Streaming Statement',
    text: 'Your first full statement from the streaming services has arrived.',
    options: [{ id: 'read', label: '📄 Read it', fx: (ctx) => {
      const { state } = ctx;
      const millions = Math.max(0.05, Math.round((fame(state) * fame(state) / 20 + side(state, 0x5ee).float(0.1, 3)) * 10) / 10);
      const pay = ctx.today(millions * PER_MILLION_STREAMS * 0.2); // the label keeps most: approximation, an 80/20 split
      ctx.earn(pay, 'Streaming royalties', { selfEmployed: true });
      ctx.log(`${millions} million streams. After the services and the label took their shares, you were paid ${eraSum(millions * PER_MILLION_STREAMS * 0.2)}.`, '📱', 'info');
    } }] },
  { id: 'unrecouped', kinds: ['music'], when: (s, y) => y >= 1950 && high(s), icon: '📉', title: 'The Royalty Statement',
    text: 'Your royalty statement says you are still "unrecouped": the advance, the studio time, the videos and the tour support all come out of your royalty first, and you owe the label money.',
    options: [
      { id: 'audit', label: '🔍 Audit the label', hint: hint(4000), fx: { cost: 4000, costLabel: 'Royalty audit', chance: 0.35, ok: { money: 20000, moneyLabel: 'Recovered royalties', text: 'The auditors found "breakage" deductions and packaging charges on records sold as downloads. The label paid up quietly.', tone: 'good' }, fail: { text: 'The audit found nothing they would admit to.' } } },
      { id: 'accept', label: '😮‍💨 Accept it', fx: { happiness: -3, text: 'Platinum records on the wall, and you owed the label money.' } },
    ] },
  { id: 'manager', kinds: ['music', 'acting'], when: (s, y) => y >= 1900 && !s.performing?.manager && (high(s) || level(s) === 'touring'), icon: '🤝', title: 'A Manager',
    text: 'A manager with a cigar and a fast line in talk wants to take you on. He\'ll handle the bookings, the money and the label.',
    options: [
      { id: 'handshake', label: '🤝 Shake on it', hint: 'A quarter of everything', fx: (ctx, p) => { p.manager = { cut: 0.25, crooked: side(ctx.state, 0x3a).chance(yearNow(ctx.state) < 1970 ? 0.5 : 0.3), since: yearNow(ctx.state) }; ctx.log('You shook hands on it. He takes a quarter.', '🤝', 'info'); } },
      { id: 'lawyer', label: '⚖️ Have a lawyer read the contract', hint: `15%; the lawyer ${hint(3000)}`, fx: (ctx, p) => { ctx.spend(ctx.today(3000), 'Entertainment lawyer', { allowDebt: true }); p.manager = { cut: 0.15, crooked: side(ctx.state, 0x3b).chance(0.1), since: yearNow(ctx.state) }; ctx.log('The lawyer cut his share to 15% and wrote in an audit clause.', '⚖️', 'good'); } },
      { id: 'no', label: '🙅 Manage yourself', fx: { text: 'You kept doing your own bookings.' } },
    ] },
  { id: 'audit', kinds: ['music', 'acting'], when: (s, y) => s.performing?.manager && y - s.performing.manager.since >= 3, icon: '📒', title: 'The Books',
    text: 'An accountant friend looked at your statements and frowned. "Who signs your cheques?"',
    options: [
      { id: 'audit', label: '🔍 Audit your manager', hint: hint(5000), fx: (ctx, p) => {
        ctx.spend(ctx.today(5000), 'Forensic accountant', { allowDebt: true });
        if (!p.manager?.crooked) return ctx.log('The books were clean. Your manager was, it turned out, honest.', '📒', 'good');
        const taken = p.skimmed;
        const back = side(ctx.state, 0xa0).chance(0.4) ? Math.round(taken * 0.5) : 0;
        if (back) ctx.earn(back, 'Recovered from your former manager');
        p.manager = null;
        ctx.stat('happiness', -6);
        return ctx.log(`Your manager had been skimming for years: about ${'$' + Math.round(taken).toLocaleString()} gone. ${back ? 'The court got half of it back.' : 'It was spent; there was nothing to recover.'} You fired him.`, '📒', 'bad');
      } },
      { id: 'trust', label: '🤝 Trust him', fx: { text: 'He\'d been with you from the start.' } },
    ] },
  { id: 'playback', kinds: ['music'], when: (s, y, c) => c === 'IN' && y >= 1935, icon: '🎙️', title: 'A Playback Singer',
    text: 'A Bombay music director wants your voice: the stars mime the songs on screen, and the playback singer records them. The songs are the reason audiences go.',
    options: [
      { id: 'yes', label: '🎙️ Record the songs', hint: hint(8000), fx: { money: 8000, moneyLabel: 'Playback recording', buzz: 6, text: 'Your voice came out of a film star\'s mouth in every cinema in the country, and the film\'s songs were on every radio.', tone: 'good' } },
      { id: 'no', label: '🙅 Not for me', fx: { text: 'You kept to the stage.' } },
    ] },
  { id: 'oldies', kinds: ['music'], when: (s, y) => y >= 1955 && s.character.age >= 45 && high(s), icon: '🕰️', title: 'The Hits Have Dried Up',
    text: 'The new records don\'t sell. The audience that loved you has mortgages now. There are offers to play the old songs.',
    options: [
      { id: 'nostalgia', label: '🎤 The nostalgia circuit', hint: hint(25000), fx: { money: 25000, moneyLabel: 'Nostalgia tour', text: 'Package tours with other acts of your day. They sang along to every word.' } },
      { id: 'residency', label: '🎰 A residency', hint: hint(80000), fx: (ctx) => { const us = cc(ctx.state) === 'US'; ctx.earn(ctx.today(us ? 80000 : 30000), us ? 'Las Vegas residency' : 'A summer season', { selfEmployed: true }); ctx.log(us ? 'Two shows a night in Las Vegas. The hits, in sequins.' : 'A summer season at the seaside. The hits, twice nightly.', '🎰', 'info'); } },
      { id: 'retire', label: '🌅 Retire from performing', fx: (ctx) => { ctx.emit('career:resign', { reason: 'Retired from performing' }); ctx.log('You played your last show and went home.', '🌅', 'info'); } },
    ] },

  /* ---------------- Screen ---------------- */
  { id: 'studioContract', kinds: ['acting'], when: (s, y, c) => screenIndustry(c, y)?.system === 'studio' && !s.performing?.contract && !low(s) && !blacklisted(s), icon: '📜', title: 'A Studio Contract',
    text: (s) => {
      const y = yearNow(s); const c = cc(s);
      const where = screenIndustry(c, y).name;
      if (c === 'HK') return `A studio of ${where} offers a contract: a room in the studio dormitory, a modest salary, and a film every few weeks for as long as they choose.`;
      if (c === 'GB' && y >= 1945) return 'The Rank Organisation wants you for its "Company of Youth" — the charm school: deportment, elocution, a salary and whatever parts they hand you.';
      if (c === 'JP' && y >= 1953) return `One of ${where} offers a contract. Under the majors' agreement you may not work for any other studio.`;
      return `${where.replace(/^./, (x) => x.toUpperCase())} offers you a seven-year contract: a weekly salary, renewed at the studio's option every six months; a morals clause; and the studio picks your parts, your publicity — and perhaps your name.`;
    },
    options: [
      { id: 'sign', label: '✍️ Sign', fx: (ctx, p) => { const y = yearNow(ctx.state); p.contract = { studio: screenIndustry(cc(ctx.state), y).name, since: y, until: y + 7 }; ctx.emit('fame:buzz', { amount: 4 }); ctx.log('You signed. They gave you a new name, a new birthday and a new smile.', '📜', 'milestone'); } },
      { id: 'free', label: '🦅 Stay a freelancer', fx: { text: 'You stayed free, and took what parts came.' } },
    ] },
  { id: 'talkies', kinds: ['acting'], when: (s, y, c) => talkiesNow(c, y), icon: '🎙️', title: 'The Voice Test',
    text: 'The pictures have learned to talk. Every silent player is being sent to the sound stage for a voice test, and careers are ending in an afternoon.',
    options: [
      { id: 'lessons', label: '🗣️ Elocution lessons first', hint: hint(1500), fx: { cost: 1500, costLabel: 'Elocution lessons', chance: 0.75, ok: { text: 'Your voice recorded well. You made the jump to the talkies.', tone: 'good', buzz: 4 }, fail: { text: 'The microphone hated your voice. The studio let you go.', buzz: -10, happiness: -10, set: { contract: null }, tone: 'bad' } } },
      { id: 'trust', label: '🎤 Trust your voice', fx: { chance: (s) => clamp(s.stats.smarts / 120, 0.3, 0.75), ok: { text: 'You were a natural on the sound stage.', tone: 'good', buzz: 4 }, fail: { text: 'They laughed at the rushes. The studio let you go.', buzz: -10, happiness: -10, set: { contract: null }, tone: 'bad' } } },
    ] },
  { id: 'haysCode', kinds: ['acting'], when: (s, y, c) => c === 'US' && y >= 1934 && y <= 1967 && !low(s), icon: '✂️', title: 'The Production Code',
    text: 'The Production Code Administration has sent back your picture\'s script: no married couple in one bed, no crime that pays, a kiss no longer than they like.',
    options: [{ id: 'ok', label: '✂️ Reshoot', fx: { text: 'You did the scene again with twin beds and one foot on the floor.' } }] },
  { id: 'popularFront', kinds: ['acting', 'music'], when: (s, y, c) => c === 'US' && y >= 1935 && y <= 1945 && s.character.age >= 18, icon: '✊', title: 'A Cause',
    text: 'Friends in the business are organising against fascism: an anti-Nazi league, benefits for Spanish Republican refugees, a guild drive. Some of them are in the Communist Party, and ask whether you\'d come to a meeting.',
    options: [
      { id: 'join', label: '🚩 Join the Party', fx: { set: { left: 2 }, text: 'You joined the Communist Party. It seemed the people most serious about fighting fascism were in it.' } },
      { id: 'benefit', label: '🎟️ Play the benefits', fx: { set: { left: 1 }, text: 'You lent your name and played the benefits. It was the decent thing to do.' } },
      { id: 'no', label: '🙅 Stay out of politics', fx: { text: 'You kept out of it.' } },
    ] },
  { id: 'huac', kinds: ['acting', 'music'], when: (s, y, c) => c === 'US' && y >= 1947 && y <= 1958 && (s.performing?.left ?? 0) >= 1 && !blacklisted(s), icon: '🏛️', title: 'The Committee',
    text: (s) => {
      const y = yearNow(s);
      if (y === 1950 || y >= 1954) return 'Your name is in a pamphlet that lists "Red" influence in radio and television. Sponsors will not touch you unless you "clear" yourself: a letter of repentance, and the names of others.';
      return 'A subpoena from the House Un-American Activities Committee. "Are you now, or have you ever been, a member of the Communist Party?" — and they will want names.';
    },
    options: [
      { id: 'name', label: '📛 Name names', fx: { set: { namedNames: true }, happiness: -15, text: 'You named people they already knew about. Your career went on. Old friends crossed the street.', tone: 'warn' } },
      { id: 'fifth', label: '🤐 Take the Fifth', fx: (ctx) => { blacklist(ctx, 'fifth'); ctx.log('You refused to answer, citing the Fifth Amendment. The studios stopped calling the next morning. You were blacklisted.', '🚫', 'bad'); } },
      { id: 'defy', label: '🗽 Defy them on the First Amendment', fx: (ctx) => {
        const { state } = ctx;
        blacklist(ctx, 'defied');
        (state.legal.record ??= []).push({ name: 'Contempt of Congress', age: state.character.age, sentence: '1 yr federal prison', political: true });
        state.legal.incarceration = { yearsLeft: 1, total: 1, facility: 'a federal prison', kind: 'prison', served: 0, political: true };
        // Approximation: the Hollywood Ten were cited in 1947 and imprisoned in 1950 after their appeals; here the sentence follows at once.
        ctx.log('You told the Committee it had no right to ask. You were cited for contempt of Congress, and when the appeals ran out you went to federal prison. Blacklisted.', '⛓️', 'bad');
      } },
    ] },
  { id: 'liveTV', kinds: ['acting'], when: (s, y) => tvHere(s) && !s.performing?.seen?.liveTV && y <= 1965 && !blacklisted(s), icon: '📺', title: 'Live Television',
    text: 'Television wants actors for live drama: one performance, no retakes, cameras rolling across the studio floor. Film people look down on it.',
    options: [
      { id: 'yes', label: '📺 Do it', hint: hint(8000), fx: { money: 8000, moneyLabel: 'Television drama', buzz: 5, text: 'You went out live to millions of living rooms. You forgot one line and nobody noticed.', tone: 'good' } },
      { id: 'no', label: '🎬 Pictures only', fx: { text: 'You turned your nose up at the small screen.' } },
    ] },
  { id: 'residuals', kinds: ['acting'], when: (s, y, c) => c === 'US' && y === 1960, icon: '✊', title: 'The Screen Actors Guild Strike',
    text: 'The Screen Actors Guild has struck the studios for a share when old films are sold to television.',
    options: [{ id: 'ok', label: '✊ Walk out', fx: { stress: 3, text: 'Six weeks on strike. The Guild won residuals for films sold to TV — and a pension plan.', tone: 'good' } }] },
  { id: 'underworld', kinds: ['acting'], when: (s, y, c) => c === 'IN' && y >= 1990 && y <= 2001 && !low(s), icon: '📞', title: 'Money From Dubai',
    text: 'Banks won\'t lend to films, so a producer\'s money comes from men in Dubai with Bombay underworld connections. Now one of them wants you in his next picture — and to come to a party.',
    options: [
      { id: 'take', label: '🎬 Take the role', hint: hint(30000), fx: { money: 30000, moneyLabel: 'Film fee', chance: 0.3, ok: { stress: 15, text: 'Then the calls started: a "share" of your fees, or else. You paid, and hired a bodyguard.', tone: 'bad' }, fail: { text: 'The film was a hit. You never went to the party.' } } },
      { id: 'refuse', label: '🙅 Refuse', fx: { chance: 0.2, ok: { stress: 8, text: 'Threatening calls for a month. The police put a constable at your gate.', tone: 'warn' }, fail: { text: 'You turned it down politely. Nothing happened. That time.' } } },
    ] },
  { id: 'homeVideo', kinds: ['acting'], when: (s, y, c) => c === 'NG' && y >= 1992, icon: '📼', title: 'A Film in a Week',
    text: 'A producer from Idumota market will shoot a film in a week on a borrowed camera — rented house, your own costumes — and sell it on video cassette.',
    options: [
      { id: 'go', label: '🎬 Shoot it', hint: hint(2000), fx: { money: 2000, moneyLabel: 'Home-video fee', buzz: 5, text: 'Copies were on sale at Alaba market — pirated — before the producer\'s own were. But people all over West Africa knew your face.', tone: 'good' } },
      { id: 'no', label: '🙅 Pass', fx: { text: 'You held out for better.' } },
    ] },
  { id: 'nollyStream', kinds: ['acting'], when: (s, y, c) => c === 'NG' && y >= 2016 && !low(s), icon: '📱', title: 'The Streamers Come to Lagos',
    text: 'A global streaming service has started buying Nigerian films, and wants one of yours.',
    options: [{ id: 'yes', label: '✍️ Sign', hint: hint(10000), fx: { money: 10000, moneyLabel: 'Streaming rights', buzz: 6, text: 'Your film was watched in 190 countries.', tone: 'good' } }] },
  { id: 'shelf', kinds: ['acting'], when: (s, y, c) => c === 'RU' && y >= 1925 && y <= 1988 && !low(s), icon: '🗄️', title: 'On the Shelf',
    text: (s) => `${yearNow(s) >= 1963 ? 'Goskino' : 'The cinema committee'} has seen your new film and found it ideologically unsound.`,
    options: [{ id: 'ok', label: '😶 Accept it', fx: { happiness: -8, text: 'The film was "put on the shelf": no release, no reviews. (Some shelved films came out under glasnost, decades later.)', tone: 'warn' } }] },
  { id: 'culturalRevolution', kinds: ['acting', 'music'], when: (s, y, c) => c === 'CN' && y >= 1966 && y <= 1971, icon: '🚩', title: 'The Cultural Revolution',
    text: 'The studios and troupes have stopped work. Only the eight model operas may be performed. Cultural workers are being sent to the countryside to be re-educated.',
    options: [
      { id: 'go', label: '🌾 Go to the countryside', fx: { happiness: -15, health: -5, text: 'Years at a May Seventh cadre school: pig-keeping, self-criticism, no stage.', tone: 'bad' } },
      { id: 'opera', label: '🎭 Audition for a model-opera troupe', fx: { chance: 0.25, ok: { text: 'You were taken into a model-opera troupe. The same eight works, again and again, for the nation.', tone: 'good' }, fail: { happiness: -15, health: -5, text: 'Your background was wrong. To the countryside.', tone: 'bad' } } },
    ] },
  { id: 'reichChamber', kinds: ['acting', 'music'], when: (s, y, c) => c === 'DE' && y >= 1933 && y <= 1935, icon: '🏛️', title: 'The Reich Chamber of Culture',
    text: (s) => (isJewish(s) ? 'To work in film, theatre or music you must now be a member of the Reich Chamber of Culture. Jews are excluded.' : 'To work you must join the Reich Chamber of Culture. Jewish colleagues are being thrown out.'),
    options: (s) => (isJewish(s)
      ? [{ id: 'out', label: '🧳 You are barred', fx: (ctx) => { ctx.emit('career:resign', { reason: 'Excluded from the Reich Chamber of Culture', fired: true }); ctx.stat('happiness', -15); ctx.log('You were barred from your profession. Many colleagues were already leaving for Vienna, Paris, London and Hollywood.', '🧳', 'bad'); } }]
      : [
        { id: 'join', label: '📝 Join and keep quiet', fx: { happiness: -4, text: 'You joined. The empty chairs in the orchestra and the cast were never mentioned.' } },
        { id: 'help', label: '🤝 Help a colleague get out', fx: { chance: 0.2, ok: { stress: 12, text: 'Someone informed. The Gestapo questioned you for a day and let you go — with a warning.', tone: 'bad' }, fail: { happiness: 6, text: 'You helped a Jewish colleague with money and a contact abroad. They got out.', tone: 'good' } } },
      ]) },
  { id: 'streamer', kinds: ['acting'], when: (s, y) => y >= 2013 && !low(s) && !blacklisted(s), icon: '📱', title: 'A Streaming Series',
    text: 'A streaming service wants you for a prestige series: ten episodes, all released on one day.',
    options: [
      { id: 'yes', label: '✍️ Sign', hint: hint(60000), fx: { money: 60000, moneyLabel: 'Streaming series', buzz: 6, text: 'The whole series dropped on a Friday. By Monday people were stopping you in the street — and the residuals were a fraction of what network TV paid.', tone: 'good' } },
      { id: 'no', label: '🎬 Hold out for film', fx: { text: 'You held out for a feature.' } },
    ] },
  { id: 'strike2023', kinds: ['acting'], when: (s, y, c) => c === 'US' && y === 2023, icon: '✊', title: 'On Strike',
    text: 'SAG-AFTRA has called the actors out alongside the writers: residuals from streaming, and protection from studios scanning your face and using it for ever.',
    options: [{ id: 'ok', label: '✊ Picket', fx: { stress: 5, text: 'Four months on the picket line. The deal included consent and pay for digital replicas of you.' } }] },

  /* ---------------- Stage ---------------- */
  { id: 'vaudeville', kinds: ['acting', 'music'], when: (s, y, c) => c === 'US' && y >= 1885 && y <= 1931 && low(s), icon: '🎪', title: 'The Circuit',
    text: (s) => (stageCircuit('US', yearNow(s), black(s)).kind === 'vaudeville' && black(s) && yearNow(s) >= 1920
      ? 'The TOBA circuit will book you through the Black theatres of the South and the Midwest: low pay, hard travel and some of the best audiences in the country. Performers call it "Tough On Black Actors" — or worse.'
      : 'A booking office will put you on the vaudeville circuit. Small time is four shows a day in the sticks; big time is the two-a-day in the good houses — if you\'re good enough.'),
    options: [
      { id: 'small', label: '🚂 Take the small time', hint: hint(3000), fx: { money: 3000, moneyLabel: 'Vaudeville bookings', stress: 4, text: 'Forty weeks of trains, boarding houses and the same eleven minutes four times a day.' } },
      { id: 'big', label: '⭐ Try out for the big time', fx: { chance: (s) => clamp((s.stats.looks + s.stats.smarts) / 220, 0.15, 0.7), ok: { money: 10000, moneyLabel: 'Big-time vaudeville', buzz: 6, text: (s) => (yearNow(s) >= 1913 ? 'You made the big time — and in the end you played the Palace.' : 'You made the big time: two shows a day in the best houses.'), tone: 'good' }, fail: { text: 'The booker watched three minutes and said "next".', happiness: -3 } } },
    ] },
  { id: 'vaudevilleDies', kinds: ['acting', 'music'], when: (s, y, c) => c === 'US' && y >= 1930 && y <= 1933 && s.performing?.seen?.vaudeville, icon: '🎞️', title: 'Vaudeville Is Dying',
    text: 'The vaudeville houses are being wired for sound and turned into cinemas; the Depression has emptied the rest.',
    options: [
      { id: 'radio', label: '📻 Try radio', fx: { chance: 0.4, ok: { buzz: 5, text: 'Your act worked on the radio. A national audience, without the trains.', tone: 'good' }, fail: { text: 'Your act was all visual. Radio had no use for it.' } } },
      { id: 'pictures', label: '🎬 Try the pictures', fx: { chance: 0.3, ok: { text: 'A studio put you in two-reel comedies.', tone: 'good' }, fail: { text: 'Hollywood was full of vaudevillians that year.' } } },
    ] },
  { id: 'musicHall', kinds: ['acting', 'music'], when: (s, y, c) => c === 'GB' && y >= 1860 && y <= 1955 && low(s), icon: '🎩', title: 'A Turn on the Halls',
    text: 'An agent can get you a turn on the halls: bottom of the bill, twice nightly, a different town each week.',
    options: [
      { id: 'go', label: '🎩 Take the booking', fx: { money: 2500, moneyLabel: 'Music-hall bookings', chance: (s) => clamp((s.stats.looks + s.stats.smarts) / 250, 0.1, 0.5), ok: { buzz: 8, text: (s) => (yearNow(s) >= 1912 ? 'You worked your way up the bill — and were asked to appear at the Royal Command Performance.' : 'You worked your way up the bill. Your song was whistled in the street.'), tone: 'good' }, fail: { text: 'Fifty-two weeks of digs, landladies and second-house Friday crowds.' } } },
      { id: 'no', label: '🙅 Not the halls', fx: { text: 'You turned it down.' } },
    ] },
  { id: 'rep', kinds: ['acting'], when: (s, y, c) => (['GB', 'IE', 'AU', 'NZ'].includes(c) && y >= 1907 && y <= 1975) || (c === 'US' && y >= 1920 && y <= 1970), icon: '📚', title: (s) => (cc(s) === 'US' ? 'Summer Stock' : 'A Season in Rep'),
    text: (s) => (cc(s) === 'US' ? 'A summer-stock company in a barn theatre wants you: a different play every week all summer.' : 'A repertory company wants you for the season — weekly rep: play one part at night, rehearse next week\'s by day, learn the one after in bed.'),
    options: [
      { id: 'go', label: '📚 Do the season', fx: { smarts: 3, stress: 5, money: 1500, moneyLabel: 'Repertory season', text: 'Thirty plays in thirty weeks. You learned more than drama school taught you.', tone: 'good' } },
      { id: 'no', label: '🙅 Wait for better', fx: { text: 'You waited for a better offer.' } },
    ] },
  { id: 'lordChamberlain', kinds: ['acting'], when: (s, y, c) => c === 'GB' && y >= 1843 && y <= 1967 && !low(s), icon: '✏️', title: 'The Blue Pencil',
    text: (s) => `Your play has come back from the Lord Chamberlain's Office with whole scenes struck out in blue pencil — ${yearNow(s) >= 1950 ? 'a reference to homosexuality, a swear word and an unflattering line about the Royal Family' : 'an oath, a suggestive line and a scene with a bed in it'}. No licence, no performance.`,
    options: [
      { id: 'cut', label: '✂️ Make the cuts', fx: { text: 'You made the cuts. The play opened, toothless.' } },
      { id: 'club', label: '🔑 Turn the theatre into a club', fx: { chance: 0.25, ok: { cost: 2000, costLabel: 'Fine', text: 'Private members-only performances usually escaped the censor. Not this time: the theatre was prosecuted and fined.', tone: 'warn' }, fail: { buzz: 5, text: 'The "private club" performance went ahead uncut and became the talk of London.', tone: 'good' } } },
    ] },
  { id: 'censorEnds', kinds: ['acting'], when: (s, y, c) => c === 'GB' && y === 1968, icon: '🎭', title: 'No More Blue Pencil',
    text: 'The Theatres Act 1968 has abolished the Lord Chamberlain\'s power to license plays. The day after it came into force, a rock musical with a nude scene opened in the West End.',
    options: [{ id: 'ok', label: '🎉 Raise a glass', fx: { happiness: 5, text: 'Two hundred and thirty years of stage censorship, over.' } }] },
  { id: 'troopShows', kinds: ['acting', 'music'], when: (s, y, c) => (c === 'GB' && y >= 1939 && y <= 1945) || (c === 'US' && y >= 1942 && y <= 1945), icon: '🎖️', title: (s) => (cc(s) === 'GB' ? 'ENSA' : 'USO Camp Shows'),
    text: (s) => (cc(s) === 'GB' ? 'The Entertainments National Service Association wants you to entertain the troops — factories, camps, and the desert. ("Every Night Something Awful," the troops call it.)' : 'USO Camp Shows wants you to entertain the troops overseas.'),
    options: [
      { id: 'go', label: '🎖️ Go', fx: { buzz: 4, stress: 6, happiness: 5, text: 'You played on the backs of lorries to men who might be dead next week. The best audiences you ever had.', tone: 'good' } },
      { id: 'no', label: '🏠 Stay', fx: { text: 'You stayed home.' } },
    ] },
  { id: 'equity1919', kinds: ['acting'], when: (s, y, c) => c === 'US' && y === 1919, icon: '✊', title: 'Actors\' Equity Strikes',
    text: 'Actors\' Equity has called out Broadway: the managers want rehearsals unpaid and the right to close shows without notice.',
    options: [
      { id: 'strike', label: '✊ Walk out', fx: { stress: 4, text: 'A month of benefits and picket lines closed Broadway. The managers recognised Equity.', tone: 'good' } },
      { id: 'scab', label: '🎭 Keep performing', fx: { happiness: -4, text: 'You crossed the line. People remembered.' } },
    ] },
];

/* ------------------------------------------------------------------ */
/* Applying an option                                                   */
/* ------------------------------------------------------------------ */
const val = (x, s) => (typeof x === 'function' ? x(s) : x);
function apply(ctx, fx, icon) {
  if (!fx) return;
  const { state } = ctx;
  if (typeof fx === 'function') return fx(ctx, P(state));
  if (fx.cost) ctx.spend(ctx.today(fx.cost), fx.costLabel ?? 'Expenses', { allowDebt: true });
  if (fx.chance != null) return apply(ctx, { ...(ctx.rng.chance(val(fx.chance, state)) ? fx.ok : fx.fail) }, icon);
  if (fx.money) ctx.earn(ctx.today(fx.money), fx.moneyLabel ?? 'Performing', { selfEmployed: true });
  for (const k of ['happiness', 'stress', 'health', 'smarts', 'looks']) if (fx[k]) ctx.stat(k, fx[k]);
  if (fx.buzz) ctx.emit('fame:buzz', { amount: fx.buzz });
  if (fx.set) Object.assign(P(state), fx.set);
  if (fx.text) ctx.log(val(fx.text, state), fx.icon ?? icon, fx.tone ?? 'info');
  return undefined;
}

/** The events open to this performer now. */
export function eventsNow(state) {
  const k = performerKind(state);
  if (!k) return [];
  const y = yearNow(state);
  const c = cc(state);
  const seen = state.performing?.seen ?? {};
  return EVENTS.filter((e) => e.kinds.includes(k) && !seen[e.id] && e.when(state, y, c));
}

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */
function workingYear(ctx, rng) {
  const { state } = ctx;
  const k = performerKind(state);
  if (!low(state) || !rng.chance(0.35)) return;
  const y = yearNow(state);
  const c = cc(state);
  if (k === 'music') {
    const m = musicScene(c, y, black(state));
    const busk = level(state) === 'gigging' && rng.chance(0.4);
    return ctx.log(`A working year: ${m.sound} in ${busk ? 'the street, hat on the pavement' : m.venue}${level(state) === 'session' ? ', and session dates on other people\'s records' : ''}. The money was in ${m.format}${y < 1955 ? ' and live work' : ''}.`, '🎶', 'info');
  }
  const screen = screenIndustry(c, y);
  const stage = stageCircuit(c, y, black(state));
  const onScreen = screen && level(state) === 'extra' && rng.chance(0.6);
  return ctx.log(onScreen ? `A working year as an extra in ${screen.name}${c === 'IN' && y >= 1960 ? ', dancing behind the stars in the song sequences' : ''}: crowd scenes, long days, a hot meal.` : `A working year on ${stage.name}, hoping to reach ${bigStage(c, y)}.`, onScreen ? '🎬' : '🎭', 'info');
}

function contractYear(ctx, rng) {
  const { state } = ctx;
  const p = state.performing;
  const ct = p?.contract;
  if (!ct) return;
  const y = yearNow(state);
  const c = cc(state);
  if (performerKind(state) !== 'acting') { p.contract = null; return; }
  if (y >= ct.until || (c === 'US' && y >= 1949 && rng.chance(0.4))) {
    p.contract = null;
    return ctx.log(c === 'US' && y >= 1949 ? 'After the Paramount decision the studio lost its cinemas, and with them the need for a stable of stars. Your contract was not renewed. You are a freelancer now.' : 'Your studio contract ran out. You are a freelancer now.', '📜', 'info');
  }
  if (rng.chance(0.2)) {
    ctx.earn(ctx.today(5000), 'Studio salary (loan-out bonus)', { selfEmployed: true });
    ctx.emit('fame:buzz', { amount: 3 });
    return ctx.log('The studio loaned you to a rival for one picture — charging twice your salary and keeping the difference.', '🔁', 'info');
  }
  if (rng.chance(0.25) && !state.prompts.some((x) => x.type?.startsWith('performing.'))) {
    ctx.prompt({ type: 'performing.suspension', icon: '📜', title: 'A Part You Hate', text: 'The studio has cast you in a picture beneath you — the third of its kind. Refuse, and they will suspend you without pay.', data: {}, options: [
      { id: 'do', label: '🎬 Do the picture' },
      { id: 'refuse', label: '🙅 Refuse and take the suspension' },
    ] });
  }
}

function managerYear(ctx, rng) {
  const { state } = ctx;
  const m = state.performing?.manager;
  if (!m) return;
  if (!performerKind(state)) { state.performing.manager = null; return; }
  const pay = state.career?.job?.salary ?? 0;
  if (pay <= 0) return;
  // The commission comes out of what you earn; a crooked manager's skim hides in the same line.
  const skim = m.crooked ? Math.round(pay * rng.float(0.05, 0.15)) : 0;
  state.performing.skimmed = (state.performing.skimmed ?? 0) + skim;
  ctx.spend(Math.round(pay * m.cut) + skim, 'Manager\'s commission', { allowDebt: true });
  if (!m.crooked) ctx.emit('fame:buzz', { amount: 2 });
}

function blacklistYear(ctx) {
  const { state } = ctx;
  const b = state.performing?.blacklisted;
  if (!b || b.lifted || state.legal?.incarceration) return;
  if (yearNow(state) >= 1960) {
    b.lifted = currentYear(state);
    return ctx.log('The blacklist cracked in 1960, when a blacklisted writer was openly credited on two of the year\'s biggest pictures. Slowly, the work came back.', '🕊️', 'good');
  }
  if (state.prompts.some((x) => x.type?.startsWith('performing.'))) return;
  ctx.prompt({ type: 'performing.blacklist', icon: '🚫', title: 'Blacklisted', text: 'No studio, network or sponsor will hire you. What will you do this year?', data: {}, options: [
    { id: 'abroad', label: '✈️ Work in London and Europe', hint: hint(15000) },
    { id: 'stage', label: '🎭 The New York stage', hint: 'Broadway never kept a list' },
    { id: 'clear', label: '📝 Write a letter to "clear" yourself', disabled: b.how === 'defied' },
    { id: 'other', label: '🧰 Other work' },
  ] });
}

export const PerformingArtsModule = {
  id: 'performing',
  order: 31.85,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    blacklistYear(ctx);
    if (!performerKind(state) || state.legal?.incarceration) return;
    const rng = side(state, 0x9e7f);
    workingYear(ctx, rng);
    contractYear(ctx, rng);
    managerYear(ctx, rng);
    if (state.prompts.some((x) => x.type?.startsWith('performing.'))) return;
    const open = eventsNow(state);
    if (!open.length || !rng.chance(0.6)) return;
    const e = rng.pick(open);
    P(state).seen[e.id] = currentYear(state);
    const options = val(e.options, state).map((o) => ({ id: o.id, label: o.label, ...(o.hint ? { hint: o.hint } : {}) }));
    ctx.prompt({ type: 'performing.event', icon: e.icon, title: val(e.title, state), text: val(e.text, state), data: { id: e.id }, options });
  },
  resolvers: {
    event(ctx, data, optionId) {
      const e = EVENTS.find((x) => x.id === data.id);
      const o = e && val(e.options, ctx.state).find((x) => x.id === optionId);
      if (o) apply(ctx, o.fx, e.icon);
    },
    suspension(ctx, _d, optionId) {
      const { state } = ctx;
      const ct = state.performing?.contract;
      if (!ct) return;
      if (optionId === 'do') return ctx.log('You made the picture. It made money. Nobody remembers it.', '🎬', 'info');
      ctx.spend(Math.round((state.career?.job?.salary ?? 0) * 0.3), 'Unpaid studio suspension', { allowDebt: true });
      // Before the De Havilland ruling (California, 1944) suspensions were added to the end of the contract.
      if (cc(state) === 'US' && yearNow(state) < 1944) { ct.until += 1; return ctx.log('Suspended without pay — and the months were added to the end of your seven years.', '📜', 'warn'); }
      return ctx.log('Suspended without pay. You held out, and the studio found someone else.', '📜', 'warn');
    },
    blacklist(ctx, _d, optionId) {
      const { state, rng } = ctx;
      const b = state.performing?.blacklisted;
      if (!b) return;
      if (optionId === 'abroad') { ctx.earn(ctx.today(15000), 'Work abroad', { selfEmployed: true }); return ctx.log('You worked in London and Rome under your own name, for less, while the FBI kept a file on where you went.', '✈️', 'info'); }
      if (optionId === 'stage') { ctx.earn(ctx.today(6000), 'Stage work', { selfEmployed: true }); return ctx.log('Broadway kept no blacklist. You worked on the stage for a fraction of film money.', '🎭', 'info'); }
      if (optionId === 'clear') {
        ctx.stat('happiness', -10);
        if (rng.chance(0.4)) { b.lifted = currentYear(state); return ctx.log('A "clearance" consultant accepted your letter of repentance. The studios could hire you again. You never quite forgave yourself.', '📝', 'warn'); }
        return ctx.log('Your letter wasn\'t abject enough, they said. Still blacklisted.', '📝', 'bad');
      }
      return ctx.log('You sold insurance, drove a cab, taught acting in your living room.', '🧰', 'info');
    },
  },
};
