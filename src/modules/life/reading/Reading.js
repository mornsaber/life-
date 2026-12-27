/**
 * The reader's life: what you could read, where you borrowed it, and who could take it away.
 * The writer's side (outlets, censors, trials) is media/Pen.js and media/Censors.js; schooling
 * and learning to read are education/SchoolingOfTheDay.js; this is the reader.
 *
 *   Read          one tap: a real book of the year in a language you read (life/reading/Books.js),
 *                 or the penny dreadful, dime novel, pulp or comic of the day. A few a year.
 *                 Smarts and happiness by kind. Bought, or borrowed free with a library card.
 *   The library   join the subscription library (Mudie's 1842–1937), or the free public library
 *                 once there is one; barred under Jim Crow, apartheid and Nazi rule
 *                 (life/reading/Libraries.js).
 *   Bans          a banned book can still be read: smuggled, under the counter, in samizdat. Where
 *                 a censor watches (media/Censors.js), you can be caught. The Catholic Index
 *                 (to 1966) weighs on a Catholic's conscience.
 *   Moments       the Nazi book burnings (1933), the Ulysses ruling (1933), Penguin (1935),
 *                 Pocket Books (1939), the Book-of-the-Month Club (1926), the Alexandria library
 *                 sit-in (1939), the Armed Services Editions (1943–47), the comic-book hearings and
 *                 the Comics Code (1954), Tintin (1929), Astro Boy (1952), the Lady Chatterley trial
 *                 (1960), the end of the Index (1966), the Little Red Book (1966), the Satanic
 *                 Verses fatwa (1989), Oprah's Book Club (1996), the Kindle (2007), BookTok (2021).
 *   Samizdat      in the Soviet bloc, a friend lends you a typescript for one night (one prompt).
 *
 * state.reading = { log: [{ year, id, title }], library: { name, kind, since, fee } | null, seen: {}, caught, samizdatAt }
 */
import { Random } from '../../../core/Random.js';
import { yearNow } from '../../world/Eras.js';
import { COUNTRIES } from '../../world/Countries.js';
import { censorHere } from '../../media/Censors.js';
import { isWriter } from '../../media/Pen.js';
import { BOOKS, BOOK_BY_ID, BANS, INDEX, INDEX_UNTIL } from './Books.js';
import { libraryHere, inVirginia } from './Libraries.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6151) ^ (state.character.age * 389 + 0x5ead + salt)) >>> 0);
const ensure = (state) => (state.reading ??= { log: [], library: null, seen: {}, caught: 0 });
export const READS_A_YEAR = 3;
const USSR = ['RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MD'];
const BLOC = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG'];
const CHEAP = ['comic', 'dreadful', 'dime', 'pulp'];
/** Where each cheap format was sold. Approximation: the pulps also crossed to Britain and Australia. */
const FORMAT_WHERE = { dreadful: ['GB', 'IE'], dime: ['US', 'CA'], pulp: ['US', 'CA', 'GB', 'AU', 'NZ'] };
const COMIC_WHERE = { 'the-beano': ['GB', 'IE', 'AU', 'NZ'], 'action-comics-1-superman': ['US', 'CA'], 'amazing-fantasy-15-spider-man': ['US', 'CA', 'GB'], 'tales-from-the-crypt': ['US', 'CA'] };

export const canRead = (state) => state.schooling?.literate !== false && state.character.age >= 6;

/** The languages you read: your country's, any you're fluent in; Russian across the Soviet Union. */
export function readLanguages(state) {
  const y = yearNow(state);
  const langs = new Set(COUNTRIES[cc(state)]?.languages ?? ['English']);
  for (const [l, p] of Object.entries(state.migration?.languages ?? {})) if (p >= 100) langs.add(l);
  if (USSR.includes(cc(state)) && y >= 1922 && y < 1992) langs.add('Russian');
  if (langs.has('Cantonese')) langs.add('Mandarin');
  if (langs.has('Bengali') || langs.has('Urdu')) langs.add('Hindi');
  return langs;
}

/** Books you could get hold of this year (banned ones included: you might find a copy). */
export function booksNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const langs = readLanguages(state);
  const kid = state.character.age < 12;
  return BOOKS.filter((b) => {
    if (b.year > y || (b.until && y > b.until)) return false;
    if (!(langs.has(b.lang) || (b.world && y >= b.year + 2))) return false;
    if (FORMAT_WHERE[b.kind] && !FORMAT_WHERE[b.kind].includes(c)) return false;
    if (COMIC_WHERE[b.id] && !COMIC_WHERE[b.id].includes(c)) return false;
    if (kid && !['kids', 'comic'].includes(b.kind)) return false;
    return true;
  });
}

/** Why this book is banned here now (or null). China's Cultural Revolution shut nearly every book. */
export function banOf(state, book) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'CN' && y >= 1966 && y < 1977 && !['quotations-from-chairman-mao-the-little', 'how-the-steel-was-tempered'].includes(book.id)) return 'condemned as feudal, bourgeois or revisionist in the Cultural Revolution';
  const hit = (BANS[book.id] ?? []).find(([from, until, where]) => y >= from && y < until && where.includes(c));
  return hit ? hit[3] : null;
}
const catholic = (state) => ['catholic', 'tradCatholic'].includes(state.community?.faith?.traditionId ?? state.community?.upbringing);
/** On the Index, for a Catholic, before 1966. */
export const onIndex = (state, book) => catholic(state) && INDEX[book.id] != null && yearNow(state) >= INDEX[book.id] && yearNow(state) < INDEX_UNTIL;

/** The decade's big books in your country's own language (titles only): up to n, newest first. */
export function bestsellers(state, n = 3) {
  const y = yearNow(state);
  const lang = COUNTRIES[cc(state)]?.languages?.[0] ?? 'English';
  const decade = Math.floor(y / 10) * 10;
  const own = BOOKS.filter((b) => b.lang === lang && b.year <= y && b.year >= decade - 5 && !CHEAP.includes(b.kind));
  const list = own.length ? own : BOOKS.filter((b) => b.world && b.year <= y - 2 && b.year >= decade - 10 && !CHEAP.includes(b.kind));
  return list.slice(-n).reverse();
}

/** Up to four books to choose from this year: the new, a classic, the cheap thrill of the day, and a banned one. */
export function picks(state) {
  const y = yearNow(state);
  const all = booksNow(state);
  const read = new Set((state.reading?.log ?? []).map((r) => r.id));
  const rng = new Random(((state.world?.seed ?? 3) * 977 + y * 31) >>> 0);
  const fresh = (list) => list.filter((b) => !read.has(b.id));
  const out = [];
  const add = (b) => { if (b && !out.includes(b)) out.push(b); };
  const notCheap = all.filter((b) => !CHEAP.includes(b.kind));
  for (const b of fresh(notCheap).filter((x) => x.year >= y - 12).slice(-2).reverse()) add(b);
  const classics = fresh(notCheap.filter((b) => b.year < y - 25 && !banOf(state, b)));
  add(classics.length ? rng.pick(classics) : null);
  const cheap = fresh(all.filter((b) => CHEAP.includes(b.kind) && b.year >= y - 30));
  add(cheap.length ? cheap.at(-1) : null);
  if (state.character.age >= 16) add(fresh(all.filter((b) => banOf(state, b)))[0]);
  if (!out.length) add(rng.pick(notCheap.length ? notCheap : all) ?? null);
  return out.slice(0, 4);
}

/** How people read here and now, in a line. */
export function readingDay(state) {
  const y = yearNow(state);
  const c = cc(state);
  const anglo = ['GB', 'IE', 'AU', 'NZ'].includes(c);
  if (y < 1836) return 'Books are dear: most readers borrow from a circulating library, a volume at a time.';
  if (y < 1895) return anglo ? 'The three-volume novel from Mudie\'s, Dickens in monthly numbers, and the penny dreadful for boys with a penny.' : c === 'US' ? 'Novels in monthly numbers, the story papers, and Beadle\'s dime novels on the newsstands.' : c === 'FR' ? 'The roman-feuilleton at the foot of the newspaper\'s front page, and the cabinet de lecture.' : 'Serials in the newspaper, and books borrowed or passed round.';
  if (y < 1935) return c === 'US' ? 'The pulps on the newsstand at a dime, the slicks with their serials, and the Book-of-the-Month Club for the middle class.' : 'Magazines and their serials, the cheap reprint, and the public library\'s new novels with a waiting list.';
  if (y < 1960) return anglo || c === 'US' || c === 'CA' ? 'The paperback (Penguin from 1935, Pocket Books from 1939), the comics, and the last of the pulps.' : 'The paperback reprint, the comics, and the newspaper serial.';
  if (y < 2007) return 'Paperbacks on the spinner rack, the airport novel, the bestseller list and, from the 1990s, the book club in the living room.';
  if (y < 2020) return 'Paperbacks, e-readers (the Kindle, from 2007), audiobooks on the phone, and the fan forums.';
  return 'E-readers, audiobooks on the phone, and BookTok, where a ten-year-old novel can top the charts again.';
}

/** A year's books cost: Approximation, in today's dollars (a three-volume novel was a luxury; a paperback, cheap). */
function priceOf(state, book) {
  const y = yearNow(state);
  if (CHEAP.includes(book.kind)) return y < 1900 ? 2 : 5;
  return y < 1850 ? 90 : y < 1935 ? 40 : 15;
}

function read(ctx, id) {
  const { state } = ctx;
  const r = ensure(state);
  if (state.schooling?.literate === false) return ctx.toast('You can\'t read yet: evening classes are on the School tab.', 'warn');
  if (state.character.age < 6) return ctx.toast('Too young to read on your own.', 'warn');
  if ((state.yearly['reading.read'] ?? 0) >= READS_A_YEAR) return ctx.toast('You\'ve read your fill this year.', 'info');
  const book = (id && BOOK_BY_ID[id] && booksNow(state).includes(BOOK_BY_ID[id])) ? BOOK_BY_ID[id] : picks(state)[0];
  if (!book) return ctx.toast('Nothing to read here this year.', 'info');
  const lib = r.library && !libraryHere(state).barred ? r.library : null;
  const ban = banOf(state, book);
  const cost = lib && !ban ? 0 : priceOf(state, book);
  if (cost && !ctx.spend(ctx.today(cost), `"${book.title}"`, { allowDebt: cost <= 20 })) return ctx.toast('You can\'t afford a copy.', 'warn');
  state.yearly['reading.read'] = (state.yearly['reading.read'] ?? 0) + 1;
  const rng = rngOf(state, r.log.length);
  const y = yearNow(state);
  r.log.push({ year: y, id: book.id, title: book.title });
  if (r.log.length > 60) r.log.splice(0, r.log.length - 60);
  const cheap = CHEAP.includes(book.kind);
  ctx.stat('smarts', (book.kind === 'nonfiction' ? 3 : cheap ? 0 : 2) + rng.int(0, 1) + (lib ? 1 : 0));
  ctx.stat('happiness', (cheap ? 4 : 2) + rng.int(0, 2));
  ctx.stat('stress', -2);
  const how = y >= 2010 && rng.chance(0.2) ? 'You listened to the audiobook on the way to work: ' : y >= 2008 && rng.chance(0.25) ? 'On your e-reader: ' : lib ? `From ${lib.name}: ` : '';
  const what = `"${book.title}"${CHEAP.includes(book.kind) && book.author.startsWith('the ') ? '' : `, by ${book.author}`}`;
  if (ban) return readBanned(ctx, rng, book, what, ban);
  if (onIndex(state, book)) {
    ctx.stat('happiness', -1);
    return ctx.log(`${how}${what}. It is on the Index of Forbidden Books; you read it anyway, and mentioned it at confession.`, '📕', 'info');
  }
  const line = { comic: 'You read it cover to cover, then again.', dreadful: 'Eight pages of blood and thunder for a penny; you passed it on to the next boy.', dime: 'A hundred pages of the frontier, read in an afternoon.', pulp: 'A dime, rough paper and a lurid cover: you read it in one sitting.', kids: 'You read it under the covers by torchlight.', nonfiction: 'It changed how you saw a few things.', poetry: 'You learned some of it by heart.' }[book.kind] ?? (y - book.year < 3 ? 'Everyone was reading it; now you are too.' : 'It has lasted for a reason.');
  return ctx.log(`${how}${what}. ${line}`, cheap ? '📰' : '📖', 'good');
}

/** A banned book: smuggled in, borrowed under the counter or retyped; where a censor watches, a risk. */
function readBanned(ctx, rng, book, what, why) {
  const { state } = ctx;
  const r = ensure(state);
  const censor = censorHere(state, 'books');
  const risk = censor ? (censor.obscenity ? 0 : 0.06 + (censor.deadlyNow ? 0.08 : 0)) : 0;
  const via = USSR.includes(cc(state)) || BLOC.includes(cc(state)) ? 'a smudged carbon copy in samizdat' : censor?.obscenity ? 'a copy smuggled back from Paris in a suitcase' : 'a copy brought in from abroad and passed hand to hand';
  ctx.stat('happiness', 2);
  if (!rng.chance(risk)) return ctx.log(`${what}: ${why} here. You read ${via}, and hid it afterwards.`, '🤫', 'info');
  r.caught = (r.caught ?? 0) + 1;
  ctx.stat('stress', 12);
  ctx.stat('happiness', -8);
  if (censor.deadlyNow) {
    ctx.stat('health', -8);
    ctx.emit('career:adjust', { performance: -15 });
    return ctx.log(`They found ${what} in your flat. A night of questions from the secret police, a file opened in your name, and a warning at work.`, '🚨', 'bad');
  }
  ctx.emit('career:adjust', { performance: -6 });
  return ctx.log(`Someone informed: you were caught with ${what}. ${USSR.includes(cc(state)) || BLOC.includes(cc(state)) ? 'A KGB officer had a "prophylactic talk" with you, and your boss was told.' : 'The book was confiscated, and your name went on a list.'}`, '🚨', 'warn');
}

function join(ctx) {
  const { state } = ctx;
  const r = ensure(state);
  if (state.character.age < 8) return ctx.toast('Children\'s tickets start at eight.', 'warn');
  if (state.schooling?.literate === false) return ctx.toast('You can\'t read yet.', 'warn');
  const lib = libraryHere(state);
  if (lib.barred) { ctx.log(lib.barred, '🚫', 'bad'); return ctx.toast(lib.barred, 'warn'); }
  if (r.library?.name === lib.name) return ctx.toast('You\'re already a member.', 'info');
  if (lib.fee && !ctx.spend(ctx.today(lib.fee), `Subscription to ${lib.name}`)) return ctx.toast('You can\'t afford the subscription.', 'warn');
  r.library = { name: lib.name, kind: lib.kind, since: yearNow(state), fee: lib.fee, lesser: lib.lesser };
  ctx.stat('happiness', 2);
  return ctx.log(`You joined ${lib.name}${lib.fee ? ' for a yearly subscription' : ' and got a ticket of your own'}. ${lib.note}`.trim(), '📇', 'good');
}
function leave(ctx) {
  const r = ensure(ctx.state);
  if (!r.library) return;
  ctx.log(`You let your ticket at ${r.library.name} lapse.`, '📇', 'muted');
  r.library = null;
}

/** Once-only moments of the reading year: [id, year, countries | null, test(state), icon, text]. */
const adult = (s) => s.character.age >= 16;
const young = (s) => s.character.age >= 6 && s.character.age <= 17;
const MOMENTS = [
  ['bomc', 1926, ['US'], adult, '📬', 'The Book-of-the-Month Club mailed its first selection, Sylvia Townsend Warner\'s Lolly Willowes: a good book a month, chosen by a panel of judges, to your door.'],
  ['tintin', 1929, ['BE'], young, '🐕', 'A boy reporter with a quiff and a white dog, Snowy, set off for the Soviet Union in Le Petit Vingtième\'s children\'s supplement: Hergé\'s Tintin.'],
  ['tintin', 1930, ['FR'], young, '🐕', 'Tintin and Snowy reached French children in Cœurs Vaillants: Hergé\'s boy reporter, a page a week.'],
  ['burning', 1933, ['DE'], (s) => s.character.age >= 10 && !isWriter(s), '🔥', 'On 10 May students burned "un-German" books in the Opernplatz in Berlin and in university towns across Germany: Heine, Mann, Remarque, Freud. Some of the books on your shelf went into the fire.'],
  ['ulysses', 1933, ['US'], adult, '⚖️', 'In December Judge John M. Woolsey ruled that Ulysses was not obscene: James Joyce\'s novel could come into America at last, and Random House set the type.'],
  ['penguin', 1935, ['GB', 'IE'], adult, '🐧', 'Allen Lane\'s Penguin Books: ten paperbacks for sixpence each, the price of ten cigarettes, sold at Woolworths. A Farewell to Arms, The Mysterious Affair at Styles, Ariel. Good books for everyone.'],
  ['pocket', 1939, ['US', 'CA'], adult, '📕', 'Pocket Books: a paperback for a quarter, in drugstores and bus stations. Number one was Lost Horizon.'],
  ['alexandria', 1939, ['US'], (s) => adult(s) && inVirginia(s), '✊🏿', 'On 21 August five young Black men asked for cards at the Alexandria library, were refused, and sat down to read until the police carried them out. Their lawyer, Samuel Tucker, had planned it. The city answered with a separate library for Black readers.'],
  ['ase', 1943, ['US'], (s) => s.military?.service && (s.military.service.nation ?? 'US') === 'US', '🎒', 'The Armed Services Editions: paperbacks cut to fit a uniform pocket, free to every man in service. Over a hundred million copies; in a foxhole you read The Great Gatsby, and so did half the company.'],
  ['astro', 1952, ['JP'], young, '🤖', 'Tezuka Osamu\'s Tetsuwan Atomu (Astro Boy) began in Shōnen magazine: a boy robot with jets in his feet, and manga you could not put down.'],
  ['comicsCode', 1954, ['US'], (s) => s.character.age >= 6 && s.character.age <= 25, '🦇', 'The Senate held hearings on comic books and juvenile delinquency; a psychiatrist, Fredric Wertham, said they made criminals of children. By October the publishers had a Comics Code, and the horror comics you loved were gone.'],
  ['chatterley', 1960, ['GB'], adult, '⚖️', 'The Lady Chatterley trial: "Is it a book you would wish your wife or your servants to read?" asked the prosecution. The jury acquitted Penguin on 2 November, and 200,000 copies sold on the first day.'],
  ['index', 1966, null, (s) => adult(s) && catholic(s), '⛪', 'The Vatican abolished the Index of Forbidden Books. What a Catholic reads is now a matter for conscience, not a list.'],
  ['redBook', 1966, ['CN'], (s) => s.character.age >= 8, '📕', 'The Little Red Book is everywhere: in every pocket, waved at every rally, read aloud before work. Almost every other book is now dangerous to own.'],
  ['verses', 1988, ['IN'], adult, '🚫', 'The government banned the import of Salman Rushdie\'s The Satanic Verses, weeks after it came out in London.'],
  ['verses', 1989, ['GB', 'US', 'IR', 'PK', 'CA', 'AU', 'IE', 'FR', 'DE'], adult, '🔥', 'The Satanic Verses: copies burned in Bradford in January; on 14 February Ayatollah Khomeini called for the author\'s death. Rushdie went into hiding under police guard, and bookshops that stocked the novel were bombed.'],
  ['oprah', 1996, ['US'], adult, '📺', 'Oprah Winfrey started a book club on her show; her first pick, The Deep End of the Ocean, sold out across the country within days.'],
  ['kindle', 2007, ['US'], adult, '📱', 'Amazon\'s Kindle: a grey screen that looked like paper and held hundreds of books. It sold out in five and a half hours.'],
  ['kindle', 2010, ['GB', 'IE', 'CA', 'AU', 'NZ', 'DE', 'FR'], adult, '📱', 'E-readers are everywhere: on the train, half the carriage is reading on a Kindle.'],
  ['bookTok', 2021, null, (s) => s.character.age >= 13 && s.character.age <= 35, '📱', 'BookTok: teenagers crying on camera about a novel, and a five-year-old paperback back at the top of the bestseller list.'],
];

function moments(ctx) {
  const { state } = ctx;
  const r = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  for (const [id, year, where, test, icon, text] of MOMENTS) {
    if (year !== y || r.seen[id] || (where && !where.includes(c)) || !test(state)) continue;
    r.seen[id] = y;
    ctx.log(text, icon, id === 'burning' || id === 'redBook' ? 'warn' : 'info');
  }
}

/** Samizdat: a friend's typescript, for one night. */
function samizdat(ctx) {
  const { state } = ctx;
  const r = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  if (!(USSR.includes(c) || BLOC.includes(c)) || y < 1966 || y >= 1989 || state.character.age < 16 || state.prompts.some((p) => p.type?.startsWith('reading.'))) return;
  if (r.samizdatAt && y - r.samizdatAt < 6) return;
  if (!rngOf(state, 0x5a).chance(0.12)) return;
  r.samizdatAt = y;
  const banned = booksNow(state).filter((b) => banOf(state, b));
  const book = banned.length ? rngOf(state, 0x5b).pick(banned) : null;
  const what = book ? `"${book.title}"` : 'a typescript of forbidden poems';
  ctx.prompt({
    type: 'reading.samizdat', icon: '📄', title: 'Samizdat',
    text: `A friend presses a bundle of onion-skin pages into your hands, the fifth carbon copy, barely legible: ${what}. You have it until morning.`,
    data: { id: book?.id ?? null, what },
    options: [
      { id: 'read', label: '🕯️ Read it through the night', hint: 'Smarts and happiness; a small risk' },
      { id: 'copy', label: '⌨️ Read it, and type more copies', hint: 'Spread it: more risk', tone: 'danger' },
      { id: 'no', label: '🙅 Give it back unread', hint: 'Safer' },
    ],
  });
}

export const ReadingModule = {
  id: 'reading',
  order: 96.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !canRead(state)) return;
    const r = ensure(state);
    // A subscription library charges every year; a library that bars you now (a new law, a move) ends it.
    if (r.library) {
      const lib = libraryHere(state);
      if (lib.barred || lib.name !== r.library.name) {
        ctx.log(lib.barred ? `Your ticket at ${r.library.name} is no good now. ${lib.barred}` : `You no longer use ${r.library.name}; there's ${lib.name} here now.`, '📇', lib.barred ? 'bad' : 'info');
        r.library = null;
      } else if (r.library.fee && !ctx.spend(ctx.today(r.library.fee), `Subscription to ${r.library.name}`)) {
        ctx.log(`You couldn't renew your subscription to ${r.library.name}.`, '📇', 'warn');
        r.library = null;
      }
    }
    moments(ctx);
    samizdat(ctx);
  },
  actions: { read, join, leave },
  resolvers: {
    samizdat(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You gave the pages back unread. Your friend shrugged; there would be others who wanted them.', '📄', 'muted');
      const rng = rngOf(state, 0x5c);
      ensure(state).log.push({ year: yearNow(state), id: data.id ?? 'samizdat', title: data.what.replace(/"/g, '') });
      ctx.stat('smarts', 2);
      ctx.stat('happiness', optionId === 'copy' ? 5 : 3);
      if (rng.chance(optionId === 'copy' ? 0.18 : 0.05)) {
        ensure(state).caught = (ensure(state).caught ?? 0) + 1;
        ctx.stat('stress', 14);
        ctx.emit('career:adjust', { performance: -12 });
        return ctx.log(optionId === 'copy' ? 'The KGB traced the typewriter. You were questioned for two days, fired from your job and warned that next time it would be Article 70: anti-Soviet agitation.' : 'Someone informed. A KGB officer had a "prophylactic talk" with you, and your boss was told.', '🚨', 'bad');
      }
      return ctx.log(optionId === 'copy' ? `You read ${data.what} by lamplight and typed four more carbons before dawn. Five more people will read it now.` : `You read ${data.what} by lamplight and gave it back at dawn, red-eyed.`, '🕯️', 'good');
    },
  },
};
