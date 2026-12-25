/**
 * The writing life, as it paid in its day: where a writer's work went, and who could stop it.
 * Builds on the Writing & Letters ladder (content/packs/careers-crafts.js) and Works (life/Works.js,
 * which holds the novels, verdicts and prizes); this is the market and the censor.
 *
 *   Outlets     serial parts and magazine serials (Dickens's monthly numbers, 1836, to the
 *               slicks of the 1950s); penny dreadfuls (Britain, the 1830s "penny bloods" to about
 *               1900); dime novels (America, Beadle's from 1860, to the 1910s); the pulps (Argosy
 *               went all-fiction in 1896; Black Mask 1920, Weird Tales 1923, Amazing Stories 1926;
 *               gone by the mid-1950s); paperback originals (Penguin 1935 in Britain, Pocket Books
 *               1939 in America); and the hard book that might be banned.
 *   Censors     media/Censors.js: obscenity trials in the democracies, the dictatorships' censors,
 *               the writers' unions and socialist realism (USSR 1934, the Eastern bloc from 1949),
 *               samizdat and tamizdat (from the late 1950s), and the Nazi book burnings of
 *               10 May 1933.
 *
 * state.pen = { outlets: { id: n }, banned: n, trials: n, expelled, line: n, burned }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { addBuzz } from '../life/Fame.js';
import { registerFameSource } from '../life/FameHooks.js';
import { persecutedAsJew } from '../community/FaithOfTheDay.js';
import { censorHere, partyLineHere } from './Censors.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 7919) ^ (state.character.age * 613 + 0x9e2 + salt)) >>> 0);
const ensure = (state) => (state.pen ??= { outlets: {}, banned: 0, trials: 0, line: 0 });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('pen.'));
export const isWriter = (state) => state.career?.job?.professionId === 'letters';
const ENGLISH_PULP = ['US', 'CA'];
const SOVIET_BLOC = ['RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'GE', 'AM', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG'];

/** The pulp genre of the day (Approximation: the commonest new title of each period). */
const pulpGenre = (y) => (y < 1920 ? 'an adventure yarn for Argosy' : y < 1926 ? 'a hardboiled detective story for one of the new crime pulps' : y < 1935 ? 'a weird tale or a scientific romance for the new science-fiction pulps' : y < 1945 ? 'a hero pulp: a masked avenger, two novelettes a month' : 'a western, a romance, a space opera: whatever the pulps still buy');

/** Outlets of the day: id → { label, hint, pay (today's $), buzz, from, until, where }. */
export const OUTLETS = {
  serial: { label: '📰 A serial in a magazine', hint: 'Steady money, a public that waits for the next number', pay: 9000, buzz: 3, from: 1836, until: 1960 },
  dreadful: { label: '🩸 A penny dreadful', hint: 'Eight pages a week of highwaymen and vampires, for boys and the penny', pay: 2500, buzz: 0, from: 1836, until: 1901, where: ['GB', 'IE'] },
  dime: { label: '🤠 A dime novel', hint: 'Scouts, detectives and frontier girls, a book a fortnight', pay: 3500, buzz: 0, from: 1860, until: 1916, where: ['US', 'CA'] },
  pulp: { label: '🔫 Stories for the pulps', hint: 'A cent a word, a hundred thousand words a year', pay: 7000, buzz: 1, from: 1896, until: 1956, where: ENGLISH_PULP },
  paperback: { label: '📕 A paperback original', hint: 'Sixpence or a quarter on a railway bookstall: a big print run, a small royalty', pay: 8000, buzz: 2, from: 1935, until: 9999 },
  hard: { label: '🔥 The book you actually want to write', hint: 'Frank, political, true: it may be banned', pay: 4000, buzz: 6, from: 1800, until: 9999, tone: 'danger' },
  line: { label: '🚩 A novel that follows the Party line', hint: 'Socialist realism: a tractor plant, a heroine, a happy ending', pay: 12000, buzz: 1, from: 1934, until: 1990 },
  tamizdat: { label: '✈️ Smuggle the manuscript abroad (tamizdat)', hint: 'Published in the West; at home, a crime', pay: 6000, buzz: 10, from: 1957, until: 1990, tone: 'danger' },
};

export function outletsNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  const line = partyLineHere(state, 'books');
  return Object.entries(OUTLETS).filter(([id, o]) => {
    if (y < o.from || y >= o.until || (o.where && !o.where.includes(c))) return false;
    if (id === 'paperback' && y < (c === 'GB' ? 1935 : c === 'US' || c === 'CA' ? 1939 : 1950)) return false;
    if (id === 'line') return line;
    // Under the Party line the market outlets close: the state owns the presses.
    if (line && ['serial', 'paperback', 'pulp'].includes(id)) return false;
    if (id === 'tamizdat') return SOVIET_BLOC.includes(c) && Boolean(censorHere(state, 'books'));
    return true;
  }).map(([id, o]) => ({ id, ...o, hint: id === 'pulp' ? `${o.hint}: ${pulpGenre(y)}` : id === 'paperback' && y >= 1970 ? 'A big print run on the racks at every airport and supermarket; a small royalty' : o.hint }));
}

registerFameSource((state, add) => {
  const p = state.pen;
  if (p) add('pen', 'Your banned and serialised books', (p.banned ?? 0) * 4 + Math.min(12, (p.outlets?.serial ?? 0) * 2) + (p.tamizdat ?? 0) * 6);
});

/** One-off moments of the day for writers: the book burnings, the writers' union, exclusion. */
function moments(ctx) {
  const { state } = ctx;
  const p = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'DE' && y === 1933 && !p.burned) {
    p.burned = true;
    ctx.log('On 10 May students burned "un-German" books in the Opernplatz in Berlin and in squares across Germany: Heine, Mann, Remarque, Freud, Kästner, who stood in the crowd and watched his own go in.', '🔥', 'warn');
    return;
  }
  if (persecutedAsJew(state) && ['DE', 'AT', 'CZ'].includes(c) && !p.excluded) {
    p.excluded = true;
    ctx.stat('happiness', -10);
    ctx.log('As a Jew you are barred from the Reich Chamber of Literature. No German publisher may print you; only the exile presses abroad.', '🚫', 'bad');
    return;
  }
  if (partyLineHere(state, 'books') && !p.union) {
    p.union = y;
    const name = censorHere(state, 'books').union;
    ctx.log(`Socialist realism is now the only way to write. Membership of ${name} means a publisher, a flat and a dacha; without it, nothing.`, '🚩', 'warn');
  }
}

export const PenModule = {
  id: 'pen',
  order: 96.3,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !isWriter(state) || pending(state)) return;
    moments(ctx);
    const outlets = outletsNow(state);
    if (!outlets.length) return;
    ctx.prompt({
      type: 'pen.market', icon: '🖋️', title: 'What You Write This Year',
      text: censorHere(state, 'books') ? `You write in the shadow of ${censorHere(state, 'books').name}. What goes to the publisher this year?` : 'The rent is due and the editors are buying. What do you write this year?',
      options: outlets.map((o) => ({ id: o.id, label: o.label, hint: o.hint, ...(o.tone ? { tone: o.tone } : {}) })),
      data: {},
    });
  },
  resolvers: {
    market(ctx, data, optionId) {
      const { state } = ctx;
      const o = OUTLETS[optionId];
      if (!o || !isWriter(state)) return undefined;
      const p = ensure(state);
      const rng = rngOf(state, 1);
      p.outlets[optionId] = (p.outlets[optionId] ?? 0) + 1;
      const perf = (n) => ctx.emit('career:adjust', { performance: n });
      if (optionId === 'hard' || optionId === 'tamizdat') return frank(ctx, rng, optionId);
      ctx.earn(ctx.today(o.pay + rng.int(0, o.pay)), o.label.replace(/^\S+ /, ''), { wage: true, selfEmployed: true });
      addBuzz(state, o.buzz);
      if (optionId === 'line') {
        p.line += 1;
        perf(5);
        ctx.stat('happiness', -3);
        return ctx.log(p.line >= 3 ? 'Another production novel. The union gave you a dacha at the writers\' colony; you have stopped reading your own books.' : 'The novel followed the line. It was printed in a run of 100,000 and assigned in schools.', '🚩', 'info');
      }
      perf(3);
      const lines = {
        serial: 'The monthly numbers sold well; readers wrote to beg you to spare the heroine.',
        dreadful: 'Eight pages of murder every Saturday. The magistrates blame you for juvenile crime; the boys can\'t get enough.',
        dime: 'Another dime novel off the presses, a hundred pages in a week. Nobody knows your real name.',
        pulp: 'A year of pulp: rejection slips, cheques at a cent a word, and a cover with a girl and a ray gun.',
        paperback: 'The paperback went into a second printing; it sits in every station bookstall.',
      };
      return ctx.log(lines[optionId] ?? 'You wrote, and it sold.', '🖋️', 'good');
    },
  },
};

/** The hard book: banned, tried, or praised, by the censor of the day. */
function frank(ctx, rng, kind) {
  const { state } = ctx;
  const p = ensure(state);
  const censor = censorHere(state, 'books');
  const risk = kind === 'tamizdat' ? Math.max(0.5, censor?.risk ?? 0) : censor?.risk ?? 0;
  if (!censor || !rng.chance(risk)) {
    if (kind === 'tamizdat') p.tamizdat = (p.tamizdat ?? 0) + 1;
    addBuzz(state, OUTLETS[kind].buzz);
    ctx.emit('career:adjust', { performance: 6 });
    ctx.earn(ctx.today(OUTLETS[kind].pay + rng.int(0, 8000)), kind === 'tamizdat' ? 'Royalties held abroad' : 'The book', { wage: true, selfEmployed: true });
    return ctx.log(kind === 'tamizdat' ? 'Your novel came out in Paris and Milan, and was read aloud on the foreign radio. At home it passes from hand to hand.' : censor ? 'The book slipped past the censor. It was the talk of every kitchen table.' : 'The book was talked about everywhere. Some called it shocking; it sold.', '📚', 'good');
  }
  p.banned += 1;
  addBuzz(state, 4);
  ctx.stat('stress', 12);
  if (censor.obscenity) {
    p.trials += 1;
    // After the Lady Chatterley verdict (GB 1960) the trials stop; before it, juries convicted.
    return ctx.log(censor.fate, '⚖️', 'warn');
  }
  if (censor.deadlyNow && rng.chance(0.25)) {
    p.expelled = true;
    ctx.emit('career:resign', { reason: 'Arrested as an enemy of the state' });
    ctx.stat('health', -20);
    ctx.stat('happiness', -25);
    return ctx.log(`${censor.fate} Then they came at night. Interrogation, a sentence, and years in a camp before you were let go.`, '⛓️', 'bad');
  }
  if (censor.union) {
    p.expelled = true;
    ctx.emit('career:adjust', { performance: -20 });
  }
  ctx.stat('happiness', -10);
  return ctx.log(censor.fate, '🚫', 'bad');
}
