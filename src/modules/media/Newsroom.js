/**
 * The newsroom at home, and the dangers of the trade. Builds on the journalism ladder
 * (content/packs/careers-private.js), foreign bureaus (career/Correspondent.js: three-year postings,
 * expulsion, arrest by a closed state) and the censor (media/Broadcast.js, media/Censors.js). The
 * player is always a reporter or an editor at a paper of their own, never one of the famous names.
 *
 *   The trade    once-a-life moments of the day: the yellow press (US 1895–99), Northcliffe's
 *                halfpenny Daily Mail (1896), Baldwin on the press barons (1931), Fleet Street's hot
 *                metal, the move to Wapping (1986), screens in the newsroom, the paper's first
 *                website, classified ads leaving for the web, Twitter, the pivot to video, the
 *                closure of the News of the World and the Leveson Inquiry (2011–12).
 *   Sources      a leak: publish and protect the source, sit on it, or drop it, and then perhaps a
 *                subpoena (America after Branzburg v. Hayes, 1972; Britain's Contempt of Court Act
 *                1981, s.10). In June 1971 the Pentagon Papers reached papers beyond the Times; in
 *                2013 files from the NSA reached the Guardian and the Washington Post.
 *   Libel        run it, lawyer it or spike it, under the law of the day: New York Times v. Sullivan
 *                (1964) in America; in Britain the defendant proved truth, the Reynolds defence
 *                (1999), then the Defamation Act 2013 (in force 2014).
 *   Hacking      British tabloid news desks, 1998–2011: the investigator's voicemail transcripts,
 *                and the reckoning after July 2011 (Operation Weeting, under RIPA 2000).
 *   War          a fly-in assignment to the war of the day, alone or with the army's minders
 *                ("embedded" from 2003): wounds, death, and kidnapping in Lebanon (1984–91), Iraq
 *                (2004–08) and Syria (2012–15).
 *   Proprietors  the press baron, then the media mogul, on the phone to the editor.
 *   Closures     television killing the American afternoon paper (1955–85); from 2005 the internet
 *                emptying the local paper.
 *
 * state.newsroom = { seen: { id: year }, sources, libel, hacked, war, kidnapped }
 */
import { Random } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { regimeHere } from '../world/Regimes.js';
import { addBuzz } from '../life/Fame.js';
import { leaveJob } from '../career/CareerEngine.js';
import { severancePay } from '../world/CountryLaw.js';
import { commitOffense } from '../legal/JusticeSystem.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 4447) ^ (state.character.age * 919 + 0x5e7 + salt)) >>> 0);
const ensure = (state) => (state.newsroom ??= { seen: {}, sources: 0, libel: 0, war: 0, kidnapped: 0 });
const pending = (state) => state.prompts.some((p) => /^(newsroom|broadcast|correspondent)\./.test(p.type ?? ''));
const job = (state) => state.career?.job;
export const isReporter = (state) => job(state)?.professionId === 'journalism';
const abroad = (state) => (job(state)?.bureau?.until ?? 0) > state.character.age || Boolean(job(state)?.posting);
const freePress = (state) => regimeHere(state).press === 'free';
const EDITORS = ['editor', 'deputyEditor', 'managing', 'editorInChief'];
const SENIOR = ['senior', 'investigative', 'correspondent', 'columnist'];
const isEditor = (state) => EDITORS.includes(job(state)?.levelId);
const FLEET = ['GB'];
const ANGLO = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE'];
const perf = (ctx, n) => ctx.emit('career:adjust', { performance: n });

/** [id, when(y, c, state), text, icon] — each once a life. */
export const NEWS_MOMENTS = [
  ['yellow', (y, c) => c === 'US' && y >= 1895 && y < 1900, 'Hearst\'s Journal and Pulitzer\'s World are fighting a circulation war in New York: screaming headlines, the Yellow Kid in colour, and in 1898 "Remember the Maine!" until there is a war with Spain to sell.', '🟨'],
  ['halfpenny', (y, c) => c === 'GB' && y >= 1896 && y < 1914, 'Alfred Harmsworth\'s Daily Mail (1896) sells for a halfpenny and half a million copies a day. Lord Salisbury sniffed that it was written by office boys for office boys; every proprietor in Fleet Street is copying it.', '🗞️'],
  ['barons', (y, c) => c === 'GB' && y >= 1931 && y < 1940, 'In March 1931 Stanley Baldwin said of Lords Rothermere and Beaverbrook that their papers wanted "power without responsibility, the prerogative of the harlot throughout the ages". Your proprietor took it personally.', '🎩'],
  ['hotMetal', (y, c) => FLEET.includes(c) && y >= 1920 && y < 1980, 'Fleet Street at night: hot metal on the Linotypes, the presses shaking the building, the print unions\' closed shop, and the pubs where the stories really get written.', '🖨️'],
  ['wapping', (y, c) => c === 'GB' && y >= 1986 && y < 1988, 'In January 1986 News International moved its papers overnight to a fortified plant at Wapping, with computers and no printers\' unions. The pickets stayed outside for a year; Fleet Street will never be the same.', '🏭'],
  ['screens', (y, c, s) => freePress(s) && y >= 1978 && y < 1992, 'The typewriters have gone from the newsroom. You write on a green-screen terminal now, and the composing room downstairs is being closed.', '🖥️'],
  ['firstSite', (y, c, s) => freePress(s) && y >= 1995 && y < 2002, 'The paper has a website. Every story goes up the morning after it was printed, and the people upstairs are sure it will never make money.', '🌐'],
  ['classifieds', (y, c) => ANGLO.includes(c) && y >= 2000 && y < 2011, (c) => (c === 'AU' ? 'The classifieds, the paper\'s "rivers of gold", are drying up: jobs, cars and houses have all moved to websites of their own.' : 'The classified ads that paid for the newsroom are leaving for free websites. Jobs, homes and used cars first; the rest will follow.'), '📉'],
  ['twitter', (y, c, s) => freePress(s) && y >= 2009 && y < 2016, 'Twitter has become the newsroom\'s wire service: stories break there first, and your editor wants you to "build your personal brand".', '🐦'],
  ['pivot', (y, c, s) => freePress(s) && y >= 2015 && y < 2019, 'The pivot to video: the owners laid off writers to make short videos for Facebook, on the strength of viewing figures that later turned out to be inflated.', '🎬'],
  ['notw', (y, c) => c === 'GB' && y === 2011, 'In July 2011 it came out that the News of the World had hacked the phone of a murdered schoolgirl. Within days the 168-year-old paper closed, and the Leveson Inquiry was set up into the culture and ethics of the press.', '📵'],
  ['deserts', (y, c) => c === 'US' && y >= 2018, 'Two hundred American counties have no local paper at all now, and half the rest have only one. Researchers call them "news deserts"; nobody covers the school board.', '🏜️'],
];

/** The war of the day a reporter could be sent to. `where` null: any country with a free press. */
export const WARS = [
  { id: 'civilWar', from: 1861, until: 1866, where: ['US'], name: 'the Civil War', place: 'Virginia', die: 0.02, kidnap: 0 },
  { id: 'boer', from: 1899, until: 1903, where: ['GB', 'CA', 'AU', 'NZ'], name: 'the war in South Africa', place: 'the Transvaal', die: 0.02, kidnap: 0 },
  // Approximation: Kitchener barred correspondents in 1914; a few were accredited from 1915.
  { id: 'greatWar', from: 1915, until: 1919, where: ['GB', 'FR', 'CA', 'AU', 'NZ', 'IT'], name: 'the Great War', place: 'the Western Front', die: 0.01, kidnap: 0 },
  { id: 'greatWarUS', from: 1917, until: 1919, where: ['US'], name: 'the war in France', place: 'the Western Front', die: 0.01, kidnap: 0 },
  { id: 'spain', from: 1936, until: 1940, where: null, not: ['ES'], name: 'the Spanish Civil War', place: 'Madrid', die: 0.02, kidnap: 0 },
  { id: 'ww2', from: 1939, until: 1946, where: ['GB', 'CA', 'AU', 'NZ'], name: 'the war', place: 'the front', die: 0.02, kidnap: 0 },
  { id: 'ww2US', from: 1942, until: 1946, where: ['US'], name: 'the war', place: 'the front', die: 0.02, kidnap: 0 },
  { id: 'korea', from: 1950, until: 1954, where: null, not: ['KR', 'KP'], name: 'the Korean War', place: 'Korea', die: 0.02, kidnap: 0 },
  { id: 'vietnam', from: 1965, until: 1976, where: null, not: ['VN'], name: 'the Vietnam War', place: 'Vietnam', die: 0.02, kidnap: 0.01 },
  { id: 'lebanon', from: 1982, until: 1992, where: null, not: ['LB'], name: 'the war in Lebanon', place: 'Beirut', die: 0.015, kidnap: 0.06, kidnapFrom: 1984 },
  { id: 'bosnia', from: 1992, until: 1996, where: null, not: ['BA', 'RS', 'HR'], name: 'the war in Bosnia', place: 'Sarajevo', die: 0.02, kidnap: 0.005 },
  { id: 'afghanistan', from: 2001, until: 2015, where: null, not: ['AF'], name: 'the war in Afghanistan', place: 'Helmand', die: 0.01, kidnap: 0.02 },
  { id: 'iraq', from: 2003, until: 2012, where: null, not: ['IQ'], name: 'the Iraq war', place: 'Baghdad', die: 0.025, kidnap: 0.05, kidnapFrom: 2004, kidnapUntil: 2009 },
  { id: 'syria', from: 2012, until: 2018, where: null, not: ['SY'], name: 'the Syrian civil war', place: 'Aleppo', die: 0.03, kidnap: 0.07, kidnapUntil: 2016 },
  { id: 'ukraine', from: 2022, until: PRESENT + 1, where: null, not: ['RU', 'BY'], name: 'the war in Ukraine', place: 'the Donbas', die: 0.015, kidnap: 0 },
];
export function warNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  // Where two overlap (Afghanistan and Iraq), the newer one.
  return WARS.filter((w) => y >= w.from && y < w.until && (w.where ? w.where.includes(c) : freePress(state) && !w.not?.includes(c))).at(-1) ?? null;
}

/** The odds a libel action is lost, by the law of the day, and the line that explains it. */
export function libelLaw(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'US') return y >= 1964 ? { risk: 0.08, why: 'Since New York Times v. Sullivan (1964) an official, and now any public figure, has to prove you knew it was false or did not care.' } : { risk: 0.3, why: 'Before 1964 a paper had to prove every word true, and juries liked a wronged man.' };
  if (c === 'GB') {
    if (y >= 2014) return { risk: 0.14, why: 'Under the Defamation Act 2013 he has to show serious harm, and there is a public-interest defence.' };
    if (y >= 1999) return { risk: 0.25, why: 'The Reynolds defence (1999) protects responsible journalism on matters of public interest, if the judge agrees it was responsible.' };
    return { risk: 0.35, why: 'In an English court the paper must prove every word true. London is where the rich come to sue.' };
  }
  if (['IE', 'AU', 'NZ', 'CA', 'IN', 'SG'].includes(c)) return { risk: 0.3, why: 'Under the common law of libel the burden is on the paper to prove it true.' };
  return { risk: 0.2, why: 'The courts here weigh the public interest against his good name.' };
}

function proprietorTitle(y) {
  return y < 1950 ? 'The press baron who owns the paper' : y >= 1969 ? 'The media mogul who owns the paper' : 'The paper\'s proprietor';
}

/** The once-a-life moments of the trade. */
function moments(ctx, rng, y, c) {
  const n = ensure(ctx.state);
  const fits = NEWS_MOMENTS.filter(([id, when]) => !n.seen[id] && when(y, c, ctx.state));
  if (!fits.length || !rng.chance(0.45)) return;
  const [id, , text, icon] = rng.pick(fits);
  n.seen[id] = y;
  ctx.log(typeof text === 'function' ? text(c) : text, icon, 'info');
}

/** The paper folds under you: television in the afternoon, the internet everywhere. */
function closure(ctx, rng, y, c) {
  const { state } = ctx;
  const n = ensure(state);
  const j = job(state);
  if (j.medium || !['small', 'medium'].includes(j.employer?.size)) return false;
  let text = null;
  if (c === 'US' && y >= 1955 && y < 1986 && !n.seen.afternoon && rng.chance(0.02)) {
    n.seen.afternoon = y;
    text = `${j.employer.name}, an afternoon paper, has folded. People watch the evening news on television now instead of reading the paper on the train home.`;
  } else if (ANGLO.includes(c) && y >= 2005 && !n.seen.closed && rng.chance(y >= 2008 && y <= 2012 ? 0.07 : 0.03)) {
    n.seen.closed = y;
    text = c === 'US' ? `${j.employer.name} has printed its last edition. The ads went to the web years ago; now the reporters go too, and nobody will cover city hall.` : `The owners have closed ${j.employer.name}, merged what was left into a regional title and moved the subs to a hub fifty miles away. The town no longer has a paper of its own.`;
  }
  if (!text) return false;
  const sev = severancePay(c, j.salary ?? 0, j.yearsAtEmployer ?? 0);
  leaveJob(ctx, `${j.employer.name} closed`);
  if (sev > 0) ctx.earn(sev, 'Redundancy pay from the paper', { wage: true });
  ctx.stat('happiness', -8);
  ctx.stat('stress', 6);
  ctx.log(text, '📰', 'bad');
  return true;
}

/** The phone-hacking reckoning, from the summer of 2011. */
function reckoning(ctx, rng, y) {
  const { state } = ctx;
  const n = state.newsroom;
  if (!n?.hacked || n.reckoned || cc(state) !== 'GB' || y < 2011 || y > 2014) return;
  if (!rng.chance(y === 2011 ? 0.5 : 0.35)) return;
  n.reckoned = y;
  ctx.stat('stress', 15);
  ctx.log('Officers from Operation Weeting, the Metropolitan Police\'s phone-hacking inquiry, arrested you at dawn. The voicemail transcripts you used years ago are in the evidence bags.', '🚔', 'bad');
  if (job(state)?.professionId === 'journalism') leaveJob(ctx, 'Suspended after arrest in the phone-hacking inquiry', { fired: true });
  commitOffense(ctx, { offenseId: 'phoneHacking', caught: true, evidence: 0.65, context: 'Operation Weeting' });
}

/** This year's dilemma, if any. */
function dilemma(ctx, rng, y, c) {
  const { state } = ctx;
  const n = ensure(state);
  const j = job(state);
  const lvl = j.levelId;
  const options = [];
  if (freePress(state) && lvl !== 'cub') {
    if (c === 'US' && y === 1971 && !n.seen.pentagon) options.push('pentagon');
    else if ((c === 'US' || c === 'GB') && y === 2013 && !n.seen.nsa) options.push('nsa');
    else options.push('source');
    options.push('libel');
  }
  if (c === 'GB' && y >= 1998 && y < 2011 && !n.hacked && !n.seen.hackOffer && !EDITORS.slice(1).includes(lvl)) options.push('hacking');
  if (warNow(state) && (SENIOR.includes(lvl) || lvl === 'reporter') && !abroad(state)) options.push('war');
  if (isEditor(state) && freePress(state) && y >= 1890) options.push('proprietor');
  if (!options.length || !rng.chance(0.4)) return;
  const pick = rng.pick(options);
  const P = (o) => ctx.prompt({ ...o, type: `newsroom.${o.type}` });
  if (pick === 'pentagon') {
    n.seen.pentagon = y;
    return P({ type: 'source', icon: '📄', title: 'The Pentagon Papers', text: 'June 1971. A court has stopped the New York Times printing the secret Pentagon history of the Vietnam War. Now a source has offered your paper its own volumes of the study.', options: [
      { id: 'publish', label: '📰 Print them', hint: 'The government will go to court', tone: 'danger' },
      { id: 'hold', label: '⏳ Wait for the courts' },
    ], data: { kind: 'pentagon' } });
  }
  if (pick === 'nsa') {
    n.seen.nsa = y;
    return P({ type: 'source', icon: '💾', title: 'The NSA Files', text: c === 'GB' ? 'Your paper is working through files leaked from the American NSA and GCHQ. The government wants them back, and men from Whitehall are asking to see the hard drives.' : 'Your paper has some of the files leaked from the NSA: mass collection of Americans\' phone records. The agency asks for names to be held back.', options: [
      { id: 'publish', label: '📰 Publish, with names redacted', hint: 'The story of the year', tone: 'danger' },
      { id: 'hold', label: '⏳ Hold it back' },
    ], data: { kind: 'nsa' } });
  }
  if (pick === 'source') {
    return P({ type: 'source', icon: '🤫', title: 'A Source', text: rng.pick([
      'A clerk at the council hands you a folder: contracts going to a councillor\'s brother-in-law.',
      'A nurse tells you the hospital has been hiding deaths on one ward. She has the figures.',
      'An official slips you a memo the government swore did not exist.',
      'A worker at the plant says the company knew what it was pouring into the river.',
    ]), options: [
      { id: 'publish', label: '📰 Stand it up and publish', hint: 'Protect the source, whatever it costs' },
      { id: 'hold', label: '⏳ Sit on it until it is watertight', hint: 'Safer; slower' },
      { id: 'drop', label: '🗑️ Drop it' },
    ], data: { kind: 'source' } });
  }
  if (pick === 'libel') {
    const law = libelLaw(state);
    return P({ type: 'libel', icon: '⚖️', title: 'The Lawyers Read It', text: `Your story about a rich man\'s business is ready. His solicitors have already written to say he will sue. ${law.why}`.replace('solicitors', c === 'US' ? 'lawyers' : 'solicitors'), options: [
      { id: 'run', label: '📰 Run it as it is', tone: 'danger' },
      { id: 'lawyer', label: '✂️ Cut it to what can be proved' },
      { id: 'spike', label: '🗑️ Spike it' },
    ], data: { risk: law.risk } });
  }
  if (pick === 'hacking') {
    n.seen.hackOffer = y;
    return P({ type: 'hacking', icon: '📞', title: 'The Investigator', text: 'The news desk\'s private investigator has transcripts of a footballer\'s voicemail messages. Nobody asks how he gets them; half the stories in the paper seem to start that way.', options: [
      { id: 'use', label: '📰 Use them: it is how the paper works', tone: 'danger' },
      { id: 'refuse', label: '✋ Refuse, and stand the story up yourself' },
    ], data: {} });
  }
  if (pick === 'war') {
    const w = warNow(state);
    const embedLabel = y >= 2003 ? '🪖 Embed with the troops' : '🪖 Go accredited, with the army\'s minders';
    return P({ type: 'war', icon: '🪖', title: 'The Foreign Desk Calls', text: `The foreign desk wants someone in ${w.place} for ${w.name}. A few weeks, maybe a few months.`, options: [
      { id: 'alone', label: '🚙 Go alone, with a fixer', hint: 'Closer to the truth; nobody to protect you', tone: 'danger' },
      { id: 'embed', label: embedLabel, hint: 'Safer; you see what they show you' },
      { id: 'decline', label: '🏠 Not this time' },
    ], data: { war: w.id } });
  }
  return P({ type: 'proprietor', icon: '☎️', title: 'The Proprietor Rings', text: `${proprietorTitle(y)} rings you at home. ${rng.pick(['He wants the paper to back his candidate, on every page, until polling day.', 'He wants the story about his friend\'s company killed.', 'He wants a campaign against a minister who crossed him.'])}`, options: [
    { id: 'comply', label: '🫡 Do as he says' },
    { id: 'resist', label: '✋ Tell him the paper is not his to edit', tone: 'danger' },
  ], data: {} });
}

export const NewsroomModule = {
  id: 'newsroom',
  order: 52.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.legal?.incarceration) return;
    const y = yearNow(state);
    const rng = rngOf(state);
    reckoning(ctx, rng, y);
    if (!isReporter(state) || pending(state)) return;
    const c = cc(state);
    if (!abroad(state) && closure(ctx, rng, y, c)) return;
    if (!isReporter(state)) return;
    moments(ctx, rng, y, c);
    dilemma(ctx, rng, y, c);
  },
  resolvers: {
    source(ctx, data, optionId) {
      const { state } = ctx;
      if (!isReporter(state)) return undefined;
      const n = ensure(state);
      const rng = rngOf(state, 1);
      const y = yearNow(state);
      const c = cc(state);
      if (optionId === 'drop') { ctx.stat('happiness', -2); return ctx.log('You dropped it. The source stopped returning your calls.', '🗑️', 'info'); }
      if (optionId === 'hold') {
        if (data.kind === 'pentagon') return ctx.log('You waited. On 30 June the Supreme Court ruled 6–3 in New York Times Co. v. United States that the government could not stop the presses; by then a dozen other papers had printed what you sat on.', '⏳', 'info');
        if (data.kind === 'nsa') return ctx.log('Your paper held back. The story ran elsewhere and set the agenda for a year.', '⏳', 'info');
        perf(ctx, 1);
        return ctx.log('You spent months standing it up. By the time it was watertight, the story was smaller, and safer.', '⏳', 'info');
      }
      n.sources += 1;
      perf(ctx, 7);
      addBuzz(state, 4);
      if (data.kind === 'pentagon') {
        ctx.stat('stress', 8);
        return ctx.log('Your paper printed its share of the Pentagon Papers. The Justice Department went to court against you too, and on 30 June the Supreme Court ruled 6–3 that the government could not stop the presses.', '📄', 'milestone');
      }
      if (data.kind === 'nsa') {
        ctx.stat('stress', 10);
        return ctx.log(c === 'GB' ? 'The stories ran. In July, under the eyes of two men from GCHQ, editors took angle grinders to the hard drives in the basement; copies were safe in New York. In 2014 the Guardian US and the Washington Post shared the Pulitzer Prize for Public Service.' : 'The stories ran, and Congress argued about them for two years. In 2014 the Washington Post and the Guardian US shared the Pulitzer Prize for Public Service.', '💾', 'milestone');
      }
      if (!rng.chance(0.22)) return ctx.log('The story ran on the front page. There was an inquiry, and your source was never found.', '📰', 'good');
      // The subpoena: who told you?
      return ctx.prompt({ type: 'newsroom.subpoena', icon: '📜', title: 'Who Told You?', text: c === 'US' ? `A grand jury has subpoenaed you to name your source.${y >= 1972 ? ' Since Branzburg v. Hayes (1972) the First Amendment gives a reporter no right to refuse a grand jury.' : ''}` : c === 'GB' && y >= 1981 ? 'A court has ordered you to name your source. Section 10 of the Contempt of Court Act 1981 protects you, unless the judge decides justice needs the name.' : 'A court has ordered you to name your source.', options: [
        { id: 'refuse', label: '🤐 Refuse', hint: 'Contempt of court', tone: 'danger' },
        { id: 'reveal', label: '🗣️ Name them' },
      ], data: {} });
    },
    subpoena(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 2);
      if (optionId === 'reveal') {
        ctx.stat('happiness', -14);
        perf(ctx, -10);
        return ctx.log('You gave the name. Your source lost their job and was prosecuted. No one in a government office will ever talk to you again.', '🗣️', 'bad');
      }
      ctx.stat('stress', 10);
      if (rng.chance(0.4)) {
        const weeks = rng.int(2, 12);
        ctx.stat('happiness', -8);
        ctx.stat('health', -3);
        addBuzz(state, 5);
        return ctx.log(`You refused and were jailed for contempt of court: ${weeks} weeks, until the judge gave up. Reporters you had never met kept a vigil outside.`, '⛓️', 'warn');
      }
      perf(ctx, 4);
      return ctx.log('You refused. The judge fined the paper, which paid, and the matter was quietly dropped.', '🤐', 'good');
    },
    libel(ctx, data, optionId) {
      const { state } = ctx;
      if (!isReporter(state)) return undefined;
      const n = ensure(state);
      const rng = rngOf(state, 3);
      if (optionId === 'spike') { perf(ctx, -2); ctx.stat('happiness', -4); return ctx.log('The story was spiked. He is still in business.', '🗑️', 'info'); }
      const risk = (data.risk ?? 0.2) * (optionId === 'lawyer' ? 0.4 : 1);
      if (!rng.chance(0.5)) {
        perf(ctx, optionId === 'run' ? 6 : 3);
        addBuzz(state, optionId === 'run' ? 3 : 1);
        return ctx.log(optionId === 'run' ? 'It ran. The threatened writ never came.' : 'It ran, trimmed to what could be proved. It was still enough.', '📰', 'good');
      }
      n.libel += 1;
      ctx.stat('stress', 12);
      if (!rng.chance(risk)) {
        perf(ctx, 8);
        addBuzz(state, 4);
        return ctx.log('He sued for libel, and lost: the story was true and the paper proved it. His costs were ruinous; yours were the publisher\'s.', '⚖️', 'good');
      }
      perf(ctx, -15);
      ctx.stat('happiness', -10);
      if (rng.chance(0.3)) {
        leaveJob(ctx, 'Let go after a lost libel action', { fired: true });
        return ctx.log('He sued for libel and won. The paper paid heavy damages and printed an apology on page two, and you were let go.', '⚖️', 'bad');
      }
      return ctx.log('He sued for libel and won. The paper paid heavy damages and printed an apology on page two.', '⚖️', 'bad');
    },
    hacking(ctx, data, optionId) {
      const { state } = ctx;
      const n = ensure(state);
      if (optionId === 'refuse') {
        perf(ctx, -3);
        return ctx.log('You refused, and stood the story up the slow way. The news editor called you precious.', '✋', 'info');
      }
      n.hacked = yearNow(state);
      perf(ctx, 6);
      addBuzz(state, 2);
      ctx.stat('happiness', -2);
      return ctx.log('The splash ran on Sunday. You tried not to think about where the transcripts came from.', '📞', 'warn');
    },
    war(ctx, data, optionId) {
      const { state } = ctx;
      if (!isReporter(state)) return undefined;
      const n = ensure(state);
      const w = WARS.find((x) => x.id === data.war);
      if (!w) return undefined;
      if (optionId === 'decline') { perf(ctx, -2); return ctx.log('You stayed at home. Someone younger went instead.', '🏠', 'info'); }
      const rng = rngOf(state, 4);
      const y = yearNow(state);
      const alone = optionId === 'alone';
      n.war += 1;
      ctx.stat('stress', alone ? 14 : 9);
      if (rng.chance(w.die * (alone ? 1 : 0.6))) {
        addHonor(state, { id: 'press.fallen', source: 'civil', name: 'Named on the Journalists\' Memorial', icon: '🕯️', prestige: 10, posthumous: true, citation: `Killed reporting ${w.name}.` });
        ctx.log(`You were killed reporting ${w.name} in ${w.place}. Your last dispatch ran the next morning.`, '🕯️', 'bad');
        return ctx.die(`Killed reporting ${w.name}`);
      }
      const kidnapOn = w.kidnap && y >= (w.kidnapFrom ?? 0) && y < (w.kidnapUntil ?? 9999);
      if (alone && kidnapOn && rng.chance(w.kidnap)) {
        n.kidnapped += 1;
        // Approximation: captivity is told in months; some hostages in Lebanon were held for years.
        const months = rng.int(2, 11);
        if (w.id === 'syria' && y >= 2014 && rng.chance(0.15)) {
          ctx.log('You were seized on the road out of the city and sold on to the jihadists. Your family and your paper never stopped trying.', '🕯️', 'bad');
          return ctx.die(`Murdered by captors in ${w.place}`);
        }
        ctx.stat('health', -12);
        ctx.stat('happiness', -20);
        ctx.stat('stress', 20);
        if (y >= 1991 && !state.honors.some((h) => h.id === 'press.cpj')) addHonor(state, { id: 'press.cpj', source: 'civil', name: 'CPJ International Press Freedom Award', icon: '🗽', prestige: 15, precedence: 14, citation: 'For courage in reporting, at the cost of liberty.' });
        return ctx.log(`Gunmen took you from your car in ${w.place}. You were held for ${months} months, moved from cellar to cellar, until a negotiator nobody would name brought you out.`, '⛓️', 'bad');
      }
      if (rng.chance(alone ? 0.14 : 0.08)) {
        ctx.stat('health', -rng.int(8, 25));
        perf(ctx, 6);
        return ctx.log(`You were wounded by shellfire in ${w.place} and filed the story from a field hospital.`, '🩹', 'bad');
      }
      perf(ctx, alone ? 9 : 5);
      addBuzz(state, alone ? 4 : 2);
      return ctx.log(alone ? `Your dispatches from ${w.place} told what the official briefings would not.` : `You went with the army to ${w.place}. You saw what they showed you, and a little more.`, '🪖', 'good');
    },
    proprietor(ctx, data, optionId) {
      const { state } = ctx;
      if (!isReporter(state)) return undefined;
      const rng = rngOf(state, 5);
      if (optionId === 'comply') {
        perf(ctx, 3);
        ctx.stat('happiness', -5);
        return ctx.log('You did as he asked. The reporters stopped looking you in the eye.', '🫡', 'info');
      }
      if (rng.chance(0.35)) {
        leaveJob(ctx, 'Sacked by the proprietor', { fired: true });
        ctx.stat('happiness', -6);
        return ctx.log('You told him the paper was not his to edit. By Friday it was not yours either: you were sacked, and the new editor was his man.', '☎️', 'bad');
      }
      ctx.stat('happiness', 4);
      addBuzz(state, 2);
      return ctx.log('You told him the paper was not his to edit. He hung up; he never rang about it again.', '✋', 'good');
    },
  },
};
