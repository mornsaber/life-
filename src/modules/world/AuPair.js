/**
 * The au pair year: a young person lives with a family abroad, minds the children, and gets a
 * room, meals, pocket money and the language in return.
 *
 *   Europe   From the 1960s in Britain, France and West Germany, mostly young women from
 *            the rest of Western Europe (Spain and Portugal under their dictatorships too);
 *            the Council of Europe's Agreement on "au pair" placement (1969). Eastern Europeans
 *            joined after 1990, in numbers after the EU's enlargement of 2004. Britain's own au
 *            pair scheme closed in 2008, but Europeans came under free movement until it
 *            ended with 2020.
 *   America  The State Department's J-1 au pair programme, a pilot from 1986: a year (extendable
 *            once), up to 45 hours of childcare a week, a weekly stipend (about $196 from 2009)
 *            and six college credits paid by the family.
 *
 * Approximation: who could go from where is simplified to Western Europe (and EU members) for
 * the European destinations, plus Americans to France and Germany, and to America from those
 * countries and a handful of big senders from 2000.
 *
 * Its own random stream. state.auPair = { asked, home, to, ends, years, active }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';
import { euMemberIn } from './EuMembership.js';
import { partnerOf } from '../people/People.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((Math.imul(state.world?.seed ?? 13, 40503) ^ (state.character.age * 577 + 0xa0 + salt)) >>> 0);
const WEST = ['FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'LU', 'AT', 'CH', 'SE', 'DK', 'NO', 'FI', 'IE', 'GB', 'GR', 'IS'];
const LATER_TO_US = ['BR', 'CO', 'MX', 'ZA', 'TH', 'PL', 'UA'];

/** Destinations: from, until, who may come (home, year), pocket money a year (today's dollars), the offer. */
export const PLACEMENTS = {
  GB: { from: 1960, until: 2020, who: (h, y) => h !== 'GB' && (WEST.includes(h) || euMemberIn(h, y)), pay: 4000,
    text: (y) => (y < 1980 ? 'A family in Hampstead wants a girl to help with the children: her own room, her keep, pocket money, and English classes in the mornings.' : 'An agency has a family in Surrey: two boys, a dog, the school run, and evenings free for English classes.') },
  FR: { from: 1960, until: 9999, who: (h, y) => h !== 'FR' && (WEST.includes(h) || euMemberIn(h, y) || h === 'US'), pay: 4000,
    text: () => 'A family in the seventh arrondissement needs a jeune fille au pair: the children to school and back, a room under the roof, and the Alliance française in the mornings.' },
  DE: { from: 1960, until: 9999, who: (h, y) => h !== 'DE' && (WEST.includes(h) || euMemberIn(h, y) || h === 'US'), pay: 3800,
    text: () => 'A family in Munich is looking for an au pair: three children, a room of your own, a monthly Taschengeld, and the Goethe-Institut.' },
  US: { from: 1986, until: 9999, who: (h, y) => h !== 'US' && (WEST.includes(h) || euMemberIn(h, y) || (y >= 2000 && LATER_TO_US.includes(h))), pay: 10000,
    text: () => 'An exchange agency places au pairs with American families on a J-1 visa: a year, up to forty-five hours of childcare a week, a weekly stipend, and six college credits the family pays for.' },
};

/** Where you could go this year, or []. */
export function auPairOptions(state) {
  const y = yearNow(state);
  const home = cc(state);
  return Object.entries(PLACEMENTS).filter(([, p]) => y >= p.from && y <= p.until && p.who(home, y)).map(([id]) => id);
}

export function auPairEligible(state) {
  const a = state.character.age;
  if (!state.character.alive || a < 18 || a > 26 || state.legal?.incarceration) return false;
  if (state.education?.enrolled || (state.career?.job?.salary ?? 0) > 0 || state.auPair?.active) return false;
  if (partnerOf(state) || (state.people?.list ?? []).some((p) => p.relation === 'child' && p.alive)) return false;
  return auPairOptions(state).length > 0;
}

const pending = (state) => state.prompts.some((p) => p.type?.startsWith('auPair.'));

export const AuPairModule = {
  id: 'auPair',
  order: 14.95, // beside the labour contracts
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.era || pending(state)) return;
    const ap = state.auPair;
    const rng = rngOf(state);
    if (ap?.active) {
      if (state.character.age < ap.ends) return;
      const p = PLACEMENTS[ap.to];
      ctx.earn(ctx.today(p.pay), ap.to === 'US' ? 'Au pair stipend' : 'Au pair pocket money', {});
      ctx.log(rng.pick([
        'The youngest cried at the airport, and so did you.',
        'You can dream in the language now. The family\'s mother still corrects your grammar at dinner.',
        'A year of school runs, bath times and the other au pairs at the café on your day off.',
      ]), '🧸', 'info');
      const options = [{ id: 'home', label: `🏡 Go home to ${COUNTRIES[ap.home]?.name ?? 'your country'}` }];
      if (ap.years < 2) options.push({ id: 'again', label: '🧸 Stay another year with the family', hint: ap.to === 'US' ? 'The programme allows one extension' : 'They\'ve asked you to' });
      ctx.prompt({ type: 'auPair.end', icon: '🧸', title: 'The Au Pair Year Is Up', text: `Your year with the family in ${COUNTRIES[ap.to]?.name ?? ap.to} is over.`, options });
      return;
    }
    if ((state.auPair?.asked ?? 0) >= 2 || !auPairEligible(state)) return;
    const female = state.character.gender === 'female';
    if (!rng.chance(female ? 0.12 : 0.025)) return;
    const to = rng.pick(auPairOptions(state));
    state.auPair = { ...(state.auPair ?? {}), asked: (state.auPair?.asked ?? 0) + 1 };
    ctx.prompt({
      type: 'auPair.offer', icon: '🧸', title: `Au Pair in ${COUNTRIES[to]?.name ?? to}`, text: PLACEMENTS[to].text(yearNow(state)),
      options: [
        { id: 'no', label: '🏡 Stay home' },
        { id: 'go', label: '✈️ Go for a year', hint: 'Room, board, pocket money and the language' },
      ],
      data: { to },
    });
  },
  resolvers: {
    offer(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'go') return ctx.log('You said no to the au pair year.', '🏡', 'info');
      const home = cc(state);
      try { arrive(ctx, data.to, { visa: 'contract', reason: `You arrived to live with your host family in ${COUNTRIES[data.to]?.name ?? data.to}.` }); } catch { return undefined; }
      Object.assign(state.auPair, { active: true, home, to: data.to, ends: state.character.age + 1, years: 1 });
      ctx.stat('happiness', 4);
      return ctx.log('You moved in with your host family as their au pair.', '🧸', 'good');
    },
    end(ctx, _data, optionId) {
      const { state } = ctx;
      const ap = state.auPair;
      if (!ap?.active) return undefined;
      if (optionId === 'again' && ap.years < 2) {
        Object.assign(ap, { ends: state.character.age + 1, years: ap.years + 1 });
        return ctx.log('You stayed on with the family for another year.', '🧸', 'info');
      }
      ap.active = false;
      try { arrive(ctx, ap.home, { reason: 'You came home from your au pair year.' }); } catch { /* */ }
      ctx.stat('happiness', 2);
      return ctx.log('You came home with a second language, and a family abroad who send a card every Christmas.', '🏡', 'good');
    },
  },
};
