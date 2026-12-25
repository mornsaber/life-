/**
 * Newsrooms on air, and the censor in the newsroom. Builds on the journalism ladder (reporter →
 * editor, content/packs/careers-private.js) and foreign bureaus (career/Correspondent.js).
 *
 *   On air     from the 1920s a reporter can move to radio news as an announcer (KDKA 1920 in
 *              America, the BBC 1922 in Britain; FameOfTheDay's dates elsewhere), and once
 *              television news arrives (1948 in America, 1950s in most of Europe) to the screen:
 *              an anchor in America (the word dates from 1952), a newsreader in Britain (seen on
 *              screen from 1955), a presenter elsewhere. The broadcasters are the real ones of
 *              the day: the BBC, the American networks, the CBC, NHK, the RAI, ARD and ZDF.
 *   The censor at home: wartime censorship in the democracies (1914–18, 1939–45) and the
 *              dictatorships' press laws (media/Censors.js). Run it straight, trim it, or say it
 *              between the lines. Under the Nazi Editors Law (1933) Jews could not be editors.
 *
 * job.medium = 'radio' | 'tv' (print when unset). state.broadcast = { seen: {}, onAir, held, struck }
 */
import { Random } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { addBuzz } from '../life/Fame.js';
import { registerFameSource } from '../life/FameHooks.js';
import { radioHere, tvHere } from '../life/FameOfTheDay.js';
import { persecutedAsJew } from '../community/FaithOfTheDay.js';
import { censorHere } from './Censors.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 6271) ^ (state.character.age * 733 + 0xb0a + salt)) >>> 0);
const ensure = (state) => (state.broadcast ??= { seen: {}, onAir: 0, held: 0, struck: 0 });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('broadcast.'));
export const isJournalist = (state) => state.career?.job?.professionId === 'journalism';
const abroad = (job) => job?.bureau && job.bureau.until > 0 && !job.bureau.expelled;

/** The broadcaster you would work for, by country, medium and year. */
export function broadcasterHere(state, medium) {
  const y = yearNow(state);
  const c = cc(state);
  const tv = medium === 'tv';
  switch (c) {
    case 'GB': return tv && y >= 1955 && y % 2 ? 'ITN' : y < 1927 ? 'the British Broadcasting Company' : 'the BBC';
    case 'US': return y >= 1980 && tv && y % 3 === 0 ? 'CNN' : y < 1927 ? 'a local station' : y >= 1945 && y % 2 ? 'ABC' : y % 3 ? 'NBC' : 'CBS';
    case 'CA': return y >= 1936 ? 'the CBC' : 'a local station';
    case 'AU': return y >= 1932 ? 'the ABC (the Australian Broadcasting Commission)' : 'a local station';
    case 'JP': return y >= 1926 ? 'NHK' : 'the Tokyo Broadcasting Station';
    case 'IT': return y < 1944 ? 'EIAR, the state radio' : 'the RAI';
    case 'DE': return y < 1933 ? 'the regional broadcasting company' : y < 1945 ? 'the Reich radio (under the Propaganda Ministry)' : tv && y >= 1963 && y % 2 ? 'ZDF' : y >= 1950 ? 'ARD' : 'the occupation-licensed radio';
    case 'FR': return y < 1940 ? 'the state radio (Radio-PTT)' : y < 1949 ? 'Radiodiffusion française' : y < 1964 ? 'the RTF' : y < 1975 ? 'the ORTF' : tv ? 'TF1 or Antenne 2' : 'Radio France';
    case 'IE': return y < 1937 ? '2RN' : tv && y >= 1961 ? 'Telefís Éireann' : y >= 1966 ? 'RTÉ' : 'Radio Éireann';
    case 'IN': return y >= 1936 ? (tv ? 'Doordarshan' : 'All India Radio') : 'the Indian Broadcasting Company';
    case 'RU': return y < 1992 ? 'Soviet state radio and television' : 'a Moscow channel';
    default: return 'the national broadcaster';
  }
}
/** The on-air title of the day. */
export function onAirTitle(state, medium) {
  const y = yearNow(state);
  const c = cc(state);
  if (medium === 'radio') return y < 1950 ? 'Radio Announcer' : c === 'GB' ? 'Radio Newsreader' : 'Radio News Presenter';
  if (c === 'US' || c === 'CA') return y >= 1952 ? 'News Anchor' : 'Television Newscaster';
  if (c === 'GB' || c === 'IE' || c === 'AU' || c === 'NZ') return 'Newsreader';
  return 'Television News Presenter';
}
export function moveCheck(state, medium) {
  const job = state.career?.job;
  if (!isJournalist(state)) return { ok: false, reason: 'Journalists only' };
  if (abroad(job) && job.bureau.until > state.character.age) return { ok: false, reason: 'Not while posted abroad' };
  if (job.medium === medium) return { ok: false, reason: 'Already there' };
  if (medium === 'radio' && !radioHere(state)) return { ok: false, reason: 'No radio news here yet' };
  // Approximation: television news came a year or so after regular broadcasts; FameOfTheDay's dates.
  if (medium === 'tv' && !tvHere(state)) return { ok: false, reason: 'No television news here yet' };
  if (yearlyCount(state, 'broadcast.move')) return { ok: false, reason: 'Once a year' };
  return { ok: true };
}

registerFameSource((state, add) => {
  const b = state.broadcast;
  if (b?.onAir) add('onAir', 'Your voice and face on the news', Math.min(30, b.onAir * (state.career?.job?.medium === 'tv' ? 3 : 1.5)));
});

function censorYear(ctx, rng) {
  const { state } = ctx;
  const b = ensure(state);
  const y = yearNow(state);
  if (persecutedAsJew(state) && ['DE', 'AT'].includes(cc(state)) && !b.seen.editorsLaw) {
    b.seen.editorsLaw = y;
    b.struck += 1;
    ctx.emit('career:resign', { reason: 'Struck off the register of editors under the Editors Law' });
    return ctx.log('The Editors Law requires "Aryan" descent. You were struck off the register; no paper in the Reich may employ you.', '🚫', 'bad');
  }
  const censor = censorHere(state, 'press');
  if (!censor || !rng.chance(0.35)) return undefined;
  return ctx.prompt({
    type: 'broadcast.censor', icon: '✂️', title: 'The Censor\'s Pencil',
    text: censor.war ? `You have the story: a ship lost, a battle gone wrong. ${censor.name[0].toUpperCase()}${censor.name.slice(1)} will want it held.` : `You have a story the government will not like. Everything goes past ${censor.name} first.`,
    options: [
      { id: 'straight', label: '📰 Run it straight', hint: 'The truth, and the consequences', tone: 'danger' },
      { id: 'trim', label: '✂️ Cut it to what will pass', hint: 'Safe; you will know' },
      { id: 'between', label: '🪶 Say it between the lines', hint: 'Readers learned to read them' },
    ],
    data: {},
  });
}

export const BroadcastModule = {
  id: 'broadcast',
  order: 52.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !isJournalist(state) || pending(state)) return;
    const job = state.career.job;
    const b = ensure(state);
    if (job.medium) {
      b.onAir += 1;
      addBuzz(state, job.medium === 'tv' ? 3 : 1);
      if (job.medium === 'radio' && tvHere(state) && !b.seen.tvArrived) {
        b.seen.tvArrived = yearNow(state);
        ctx.log('Television news has arrived. Some of your colleagues are going in front of the cameras; you could too.', '📺', 'info');
      }
    }
    if (abroad(job) && job.bureau.until > state.character.age) return;
    censorYear(ctx, rngOf(state));
  },
  actions: {
    /** Move to radio or television news (arg: 'radio' | 'tv' | 'print'). */
    move(ctx, medium) {
      const { state } = ctx;
      const job = state.career?.job;
      if (medium === 'print') {
        if (!job?.medium) return ctx.toast('Already in print', 'warn');
        job.medium = null;
        return ctx.log('You went back to the newspaper: ink, deadlines, and no make-up.', '📰', 'info');
      }
      const check = moveCheck(state, medium);
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      bumpYearly(state, 'broadcast.move');
      const rng = rngOf(state, 1);
      const odds = 0.25 + (job.performance ?? 60) / 300 + (medium === 'tv' ? (state.stats.looks - 50) / 200 : (state.stats.smarts - 50) / 300);
      const where = broadcasterHere(state, medium);
      if (!rng.chance(Math.max(0.1, Math.min(0.85, odds)))) return ctx.log(`${where} auditioned you and chose someone else.`, medium === 'tv' ? '📺' : '📻', 'bad');
      job.medium = medium;
      job.salary = Math.round((job.salary ?? 0) * (medium === 'tv' ? 1.3 : 1.1));
      ctx.emit('career:adjust', { performance: 3 });
      return ctx.log(medium === 'tv' ? `You are a ${onAirTitle(state, 'tv').toLowerCase()} at ${where}. The red light came on, and a nation watched you read the news.` : `You are a ${onAirTitle(state, 'radio').toLowerCase()} at ${where}${yearNow(state) < 1940 && cc(state) === 'GB' ? ', reading the news in a dinner jacket to a microphone in a draped studio' : ''}.`, medium === 'tv' ? '📺' : '📻', 'milestone');
    },
  },
  resolvers: {
    censor(ctx, data, optionId) {
      const { state } = ctx;
      if (!isJournalist(state)) return undefined;
      const b = ensure(state);
      const censor = censorHere(state, 'press') ?? { name: 'the censor', risk: 0.3, fate: 'The story was spiked.' };
      const rng = rngOf(state, 2);
      if (optionId === 'trim') {
        b.held += 1;
        ctx.stat('happiness', -3);
        return ctx.log(censor.war ? 'You held the story until it was safe to print. Your editor thanked you; the families did not know for months.' : 'You cut it to what would pass. It ran, a shadow of itself.', '✂️', 'info');
      }
      const risk = censor.risk * (optionId === 'between' ? 0.35 : 1);
      if (!rng.chance(risk)) {
        ctx.emit('career:adjust', { performance: optionId === 'straight' ? 8 : 5 });
        addBuzz(state, optionId === 'straight' ? 4 : 2);
        return ctx.log(optionId === 'straight' ? 'It ran. Nobody came. Everyone read it.' : 'It ran, and the censor missed what the readers did not.', '📰', 'good');
      }
      ctx.stat('stress', 12);
      if (censor.deadlyNow && optionId === 'straight' && rng.chance(0.3)) {
        b.struck += 1;
        ctx.emit('career:resign', { reason: 'Arrested for an article' });
        ctx.stat('health', -15);
        return ctx.log(`${censor.fate} Then the arrest: months in a cell, and a camp after that.`, '⛓️', 'bad');
      }
      if (/register|struck/.test(censor.fate)) {
        b.struck += 1;
        ctx.emit('career:resign', { reason: 'Struck off the register of editors' });
      } else ctx.emit('career:adjust', { performance: -12 });
      return ctx.log(censor.fate, '🚫', 'bad');
    },
  },
};
