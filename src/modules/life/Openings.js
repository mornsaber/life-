/**
 * Openings: the systems you can opt into, offered at the moment a life would meet them, once.
 *
 *   How          a line in the story ("the fire company had its engine out at the fair") and the
 *                menu row that leads there lit up for a few years (life/OpeningsState.js), and an
 *                entry in the "This Year" ideas. No prompt: you go and look, or you don't.
 *   Big turns    one comes as a question, once a life and only in a year with nothing else to
 *                decide, with a quiet "no": a seat on the lay bench (magistrate, Schöffe, juez de
 *                paz). In a busy year it's offered like the rest.
 *   Restraint    at most one opening a year, six a life, each at most once; none while you're
 *                inside, at war in uniform, or already in the thing.
 *
 *   The school side      a sport at school, ages 10–15, if you've no pursuit yet.
 *   The fire company     recruiting at the town fair, ages 18–50, where the volunteer
 *                        service takes you (EmergencyEngine's own join rules decide).
 *   Your own shop        ten years in a trade where small firms are common, ages 30–55.
 *   Writing              a sharp mind, ages 25–65, and no works yet.
 *   Volunteering         ages 25–70, no volunteer role.
 *   Society              money or a title brings the invitations (HighSociety's own gate).
 *   The bench            ages 30 to the bench's limit, a clean record, where a lay bench sits.
 *   A pastime            the first years of retirement, with no pursuit.
 *
 * Senior lawyers are already offered the bench by Judiciary.js (nominations), retirement already
 * asks about the over-sixties club (RetirementLife.js), and royalty and the peerage have their
 * own court calendar: this module doesn't repeat them.
 *
 * state.openings = { made: { [id]: age }, live: [{ id, tab, set, icon, label, why, until }] }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { getProfession } from '../career/JobTrees.js';
import { joinEligibility } from '../emergency/EmergencyEngine.js';
import { layEligibility, benchHere, Judiciary } from '../legal/Judiciary.js';
import { HOBBIES, hobbiesOf, pursuitsOpen } from './Hobbies.js';
import { inSociety } from './HighSociety.js';
import { liveOpenings, TAKEN } from './OpeningsState.js';

const sideRng = (state) => new Random(((state.world?.seed ?? 1) * 52697 + state.character.age * 577 + 0x0be) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const MAX_A_LIFE = 6;
const STAYS = 3;

const noHobby = (state) => Object.keys(hobbiesOf(state)).length === 0;
const sportsOpen = (state) => pursuitsOpen(state).filter((id) => HOBBIES[id].kind === 'sport');
/** The volunteer fire service, in the words of the place (approximation: the common name for it). */
function fireCompany(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'US' || c === 'CA') return y < 1900 ? 'the volunteer hose company' : 'the volunteer fire company';
  if (c === 'DE') return 'the Freiwillige Feuerwehr';
  if (c === 'FR') return 'the sapeurs-pompiers volontaires';
  if (c === 'AU') return y >= 1900 ? 'the volunteer bushfire brigade' : 'the volunteer fire brigade';
  return 'the volunteer fire brigade';
}
const fair = (state) => (cc(state) === 'US' && yearNow(state) >= 1880 ? 'the county fair' : cc(state) === 'DE' ? 'the Schützenfest' : 'the town fair');
const tenure = (state) => (state.career.job ? state.character.age - (state.career.job.startAge ?? state.character.age) : 0);

/**
 * id: { when(state), offer(state, rng) -> { text, icon, tab, set?, label, why } | null, prompt? }
 * `when` is the situation; OpeningsState's TAKEN closes the opening once you're in.
 */
export const OPENINGS = {
  schoolSide: {
    // Approximation: from 1880, when schooling was general in most of the game's countries; a child
    // at work instead isn't offered it.
    when: (s) => s.character.age >= 10 && s.character.age <= 15 && yearNow(s) >= 1880 && !s.career.job && noHobby(s) && sportsOpen(s).length > 0,
    offer: (s, rng) => {
      const d = HOBBIES[rng.pick(sportsOpen(s))];
      return { icon: d.icon, text: `A notice went up at school: ${d.label.toLowerCase()} after lessons, all welcome. A couple of your friends put their names down.`, tab: 'activities', set: 'actView=hobbies', label: `Try ${d.label.toLowerCase()}`, why: 'Hobbies & Sport: take it up, join a club' };
    },
  },
  fireCompany: {
    when: (s) => s.character.age >= 18 && s.character.age <= 50 && yearNow(s) >= 1850 && joinEligibility(s, 'fire').ok,
    offer: (s) => ({ icon: '🚒', text: `At ${fair(s)}, ${fireCompany(s)} had the engine out, polished till it shone, and a table for new volunteers.`, tab: 'emergency', label: 'Volunteer with the fire service', why: 'Emergency Services: join, drill, answer calls' }),
  },
  ownShop: {
    when: (s) => {
      const job = s.career.job;
      const p = job && getProfession(job.professionId);
      return s.character.age >= 30 && s.character.age <= 55 && !s.business?.current && p?.sector === 'private' && (p.sizes?.small ?? 0) >= 2 && tenure(s) >= 10;
    },
    offer: (s) => ({ icon: '🏪', text: `${tenure(s)} years in the trade: you knew the suppliers, the customers and every corner your employer cut. A place of your own stopped being a daydream.`, tab: 'business', label: 'Think about your own business', why: 'Business: start or buy one' }),
  },
  writing: {
    when: (s) => s.character.age >= 25 && s.character.age <= 65 && (s.stats.smarts ?? 0) >= 70 && !(s.works?.list?.length),
    offer: () => ({ icon: '✍️', text: 'A friend read one of your letters twice and said you ought to be writing for a living, or at least for someone.', tab: 'activities', set: 'actView=works', label: 'Write something', why: 'Works: write, paint, compose, publish' }),
  },
  volunteering: {
    when: (s) => s.character.age >= 25 && s.character.age <= 70 && !Object.keys(s.service?.roles ?? {}).length,
    offer: (s) => ({ icon: '🤝', text: yearNow(s) < 1900 ? 'The parish relief committee was short of hands for the winter, and asked after you by name.' : 'A notice in the local paper: volunteers wanted, a few hours a week, no experience needed.', tab: 'civic', label: 'Give a few hours a week', why: 'Volunteering: good causes near you' }),
  },
  society: {
    when: (s) => !s.society && inSociety(s) && !s.royal,
    offer: () => ({ icon: '🥂', text: 'The invitations began to arrive: a charity ball, a box at the races, dinners where you were placed next to people whose names you knew from the papers.', tab: 'society', label: 'Answer the invitations', why: 'High Society: the season, clubs, giving' }),
  },
  bench: {
    // Approximation: offered from 1950, when every lay bench here admitted women and ordinary
    // working people sat on them (England's first women JPs 1919; Schöffen in West Germany from 1950).
    when: (s) => {
      const lay = benchHere(s)?.lay;
      return Boolean(lay) && yearNow(s) >= 1950 && s.character.age >= Math.max(30, lay.minAge) && s.character.age <= lay.maxAge - 5 && (s.stats.smarts ?? 0) >= 45 && layEligibility(s).ok;
    },
    offer: (s) => ({ icon: benchHere(s).lay.icon, text: `Someone who sits as ${benchHere(s).lay.name.replace(/ \(.*\)$/, '')} asked whether you'd ever thought of it: they were short of people like you.`, tab: 'legal', label: `Apply to sit as ${benchHere(s).lay.name.replace(/ \(.*\)$/, '')}`, why: 'Legal: a lay seat on the bench' }),
    prompt: (s) => {
      const lay = benchHere(s).lay;
      const name = lay.name.replace(/ \(.*\)$/, '');
      return {
        type: 'openings.bench', icon: lay.icon, title: 'A Seat on the Bench?',
        text: `A neighbour who sits as ${name} thinks you should apply.\n${lay.desc}`,
        options: [{ id: 'apply', label: '🧑‍⚖️ Apply', hint: 'An advisory committee decides' }, { id: 'later', label: '🗓️ Maybe in a year or two', hint: 'It stays on the Legal tab' }, { id: 'decline', label: '🙅 Not for me' }],
      };
    },
  },
  pastime: {
    when: (s) => Boolean(s.retirement?.retired) && s.character.age >= 55 && s.character.age <= 75 && noHobby(s) && pursuitsOpen(s).some((id) => HOBBIES[id].kind !== 'sport'),
    offer: (s, rng) => {
      const d = HOBBIES[rng.pick(pursuitsOpen(s).filter((id) => HOBBIES[id].kind !== 'sport'))];
      return { icon: d.icon, text: `The days were your own now, and longer than you had expected. A neighbour swore by ${d.label.toLowerCase()}: something to get up for.`, tab: 'activities', set: 'actView=hobbies', label: `Try ${d.label.toLowerCase()}`, why: 'Hobbies & Sport: take up a pastime' };
    },
  },
};

function ensure(state) {
  return (state.openings ??= { made: {}, live: [] });
}

/** Light up an opening (the story line, the menu row, the idea), and remember it was made. */
function open(ctx, id, o) {
  const st = ensure(ctx.state);
  st.made[id] = ctx.state.character.age;
  st.live = st.live.filter((x) => x.id !== id);
  st.live.push({ id, tab: o.tab, ...(o.set ? { set: o.set } : {}), icon: o.icon, label: o.label, why: o.why, until: ctx.state.character.age + STAYS });
  ctx.log(o.text, o.icon, 'info');
}

export function openingsTick(ctx) {
  const { state } = ctx;
  if (state.character.age < 10 || state.legal?.incarceration || state.military?.service) return;
  const st = ensure(state);
  // Close what's been taken up, or has gone by.
  st.live = liveOpenings(state);
  if (Object.keys(st.made).length >= MAX_A_LIFE) return;
  const rng = sideRng(state);
  if (!rng.chance(0.3)) return;
  const ready = Object.entries(OPENINGS).filter(([id, d]) => st.made[id] == null && !TAKEN[id](state) && d.when(state));
  if (!ready.length) return;
  const [id, def] = rng.pick(ready);
  const o = def.offer(state, rng);
  if (!o) return;
  open(ctx, id, o);
  // The one question: only in a year with nothing else to decide.
  if (!def.prompt || state.prompts.length) return;
  const spec = def.prompt(state, rng);
  ctx.prompt({ ...spec, data: { id, ...(spec.data ?? {}) } });
}

export const OpeningsResolvers = {
  bench(ctx, data, optionId) {
    const st = ensure(ctx.state);
    if (optionId === 'apply') {
      st.live = st.live.filter((o) => o.id !== 'bench');
      return Judiciary.actions.applyLay(ctx);
    }
    if (optionId === 'decline') st.live = st.live.filter((o) => o.id !== 'bench');
    return undefined;
  },
};

export const OpeningsModule = { id: 'openings', order: 88, onAgeUp: openingsTick, resolvers: OpeningsResolvers };
