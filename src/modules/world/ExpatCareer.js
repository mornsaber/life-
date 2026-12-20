/**
 * A career abroad, not only a life abroad (world/ExpatLife.js has the living). For people at the
 * big firms with offices in several countries (world/CompanyOffices.js):
 *
 *  - International experience: years worked abroad for the firm and the countries served. From
 *    1960 the multinationals wanted it in their senior people: it helps toward the top grades, and
 *    the very top of a multinational expects some.
 *  - The international graduate programme (from 1970): a young graduate rotates through two of
 *    the firm's offices abroad, a year in each, and comes home a rung up.
 *  - Regional headquarters: a senior manager is asked to run the firm's region from its hub
 *    (Asia-Pacific from Singapore or Hong Kong, Europe from London, Latin America from Miami...),
 *    a promotion and a four-year assignment with a bigger allowance.
 *  - Coming home: the job you left has been filled. Take a sideways role, push for the promotion
 *    the years abroad were meant to earn, or take the experience to a rival that values it.
 *
 * state.intlCareer = { years, countries: [cc], programme: { left, home, done } | null, offeredAt, cameHome }
 */
import { Random } from '../../core/Random.js';
import { COUNTRIES } from './Countries.js';
import { yearNow } from './Eras.js';
import { arrive, ensureMigration } from './Migration.js';
import { officesOf } from './CompanyOffices.js';
import { transferAbroadCheck } from './Expat.js';
import { TRANSFER_SIZES } from './Immigration.js';
import { getProfession } from '../career/JobTrees.js';
import { ladderFor } from '../career/Ladder.js';
import { promote, leaveJob, hire, PROMO_FACTORS } from '../career/CareerEngine.js';
import { createEmployer } from '../career/Employers.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x6e17 + salt)) >>> 0);
const here = (state) => state.character.countryId ?? 'US';
const pending = (state, type) => state.prompts.some((p) => p.type === type);

export const REGIONAL_YEARS = 4;
export const REGIONAL_UPLIFT = 0.25;

/** Regional headquarters: the region's name and the hubs a firm runs it from, in order of preference. */
const REGIONS_HQ = [
  { name: 'Asia-Pacific', hubs: ['SG', 'HK', 'JP', 'AU'], serves: ['SG', 'HK', 'JP', 'AU', 'CN', 'IN', 'KR', 'ID', 'TH', 'MY', 'PH', 'NZ'] },
  { name: 'Europe, Middle East & Africa', hubs: ['GB', 'NL', 'CH', 'BE', 'DE', 'IE', 'FR'], serves: ['GB', 'NL', 'CH', 'BE', 'DE', 'IE', 'FR', 'IT', 'ES', 'SE', 'DK', 'NO', 'AT', 'PL', 'CZ', 'HU', 'RU', 'TR', 'IL', 'AE', 'ZA'] },
  { name: 'Middle East', hubs: ['AE'], serves: ['AE', 'IL', 'TR'] },
  { name: 'Latin America', hubs: ['BR', 'MX', 'AR'], serves: ['BR', 'MX', 'AR'] },
  { name: 'North America', hubs: ['US', 'CA'], serves: ['US', 'CA'] },
];

export function intlOf(state) {
  state.intlCareer ??= { years: 0, countries: [], programme: null, offeredAt: -99, cameHome: null };
  return state.intlCareer;
}

const bigFirm = (job) => Boolean(job && job.sector === 'private' && !job.remote && TRANSFER_SIZES.includes(job.employer?.size));
/** Working abroad for the firm: on assignment, on the programme, or in an office away from its home. */
const workingAbroad = (state, job) => Boolean(job && (state.migration?.assignment || state.intlCareer?.programme || (job.employer?.hq && job.employer.hq !== here(state))));

/** Promotion: from 1960 the multinationals want senior people who have worked abroad. */
export function intlFactor(state, job, target) {
  if (!bigFirm(job) || yearNow(state) < 1960 || (target?.grade ?? 0) < 7) return 1;
  const years = state.intlCareer?.years ?? 0;
  if (years >= 2) return Math.min(1.35, 1.1 + years * 0.04);
  // The top of a multinational: a board looks for someone who has run something abroad.
  if ((target.grade ?? 0) >= 9 && ['enterprise', 'mega'].includes(job.employer.size) && yearNow(state) >= 1980) return 0.8;
  return 1;
}
PROMO_FACTORS.push(intlFactor);

/** The next rung up the ladder (not an appointed post), or null. */
function nextRung(job) {
  const p = getProfession(job.professionId);
  const ladder = ladderFor(p, job.employer.size);
  const at = ladder.findIndex((l) => l.id === job.levelId);
  const me = ladder[at];
  if (!me) return null;
  return ladder.slice(at + 1).find((l) => !l.appointed && l.grade > me.grade && (l.track === me.track || l.track === 'mgmt' || l.track === 'shared')) ?? null;
}

/** Offices abroad the firm could send you to now (where the move is possible). */
function postable(state, job, prefer = null) {
  officesOf(state, job, yearNow(state), { keep: true });
  const ok = (c) => c !== here(state) && transferAbroadCheck(state, c).ok;
  const offices = job.employer.offices ?? [];
  return (prefer ? prefer.filter((c) => offices.includes(c)) : offices).filter(ok);
}

function moveTo(ctx, to, reason) {
  const visa = transferAbroadCheck(ctx.state, to).visa;
  ensureMigration(ctx.state).toCity = null;
  arrive(ctx, to, { visa, keepJob: true, reason });
  return here(ctx.state) === to;
}

function offerProgramme(ctx, job) {
  const { state } = ctx;
  const intl = intlOf(state);
  const y = yearNow(state);
  if (y < 1970 || intl.programme || intl.programmeDone || state.migration?.assignment) return;
  if (state.character.age < 21 || state.character.age > 28 || (job.grade ?? 9) > 4 || (job.yearsAtEmployer ?? 0) < 1) return;
  if (!state.education?.degrees?.some((d) => ['bachelor', 'master'].includes(d.type))) return;
  if (!rngOf(state, 1).chance(0.2) || !postable(state, job).length) return;
  intl.offeredAt = state.character.age;
  ctx.prompt({
    type: 'expatCareer.programme', icon: '🌐', title: 'The International Graduate Programme',
    text: `${job.employer.name} picks a handful of young graduates each year for its international programme: two rotations of a year each in its offices abroad, then home on a fast track.`,
    options: [{ id: 'join', label: '✈️ Apply for it', hint: 'Two years, two countries' }, { id: 'stay', label: '🏠 Stay put' }],
  });
}

function offerRegional(ctx, job) {
  const { state } = ctx;
  const intl = intlOf(state);
  const y = yearNow(state);
  if (y < 1960 || state.migration?.assignment || intl.programme || state.character.age < 35 || state.character.age > 58) return;
  if ((job.grade ?? 0) < 6 || !['enterprise', 'mega'].includes(job.employer.size) || state.character.age - intl.offeredAt < 4) return;
  const up = nextRung(job);
  if (!up || !rngOf(state, 2).chance(0.06)) return;
  const options = REGIONS_HQ.filter((r) => !r.serves.includes(here(state))).map((r) => ({ r, hub: postable(state, job, r.hubs)[0] })).filter((x) => x.hub);
  if (!options.length) return;
  const { r, hub } = options[rngOf(state, 3).int(0, options.length - 1)];
  intl.offeredAt = state.character.age;
  ctx.prompt({
    type: 'expatCareer.regional', icon: '🗺️', title: `Run ${r.name}`,
    text: `${job.employer.name} wants you to run its ${r.name} region from ${COUNTRIES[hub].name}: a promotion to ${up.title}, ${REGIONAL_YEARS} years, a ${Math.round(REGIONAL_UPLIFT * 100)}% overseas allowance and housing.`,
    options: [{ id: 'go', label: `${COUNTRIES[hub].flag} Take the region`, hint: `${up.title} · ${REGIONAL_YEARS} years` }, { id: 'stay', label: '🏠 Turn it down', hint: 'The next offer may be a while coming' }],
    data: { to: hub, region: r.name, levelId: up.id },
  });
}

function programmeYear(ctx, job) {
  const { state } = ctx;
  const intl = intlOf(state);
  const pr = intl.programme;
  if (!job || !bigFirm(job)) { intl.programme = null; return ctx.log('Without the job, the graduate programme ended.', '🌐', 'warn'); }
  pr.left -= 1;
  job.performance = Math.min(100, (job.performance ?? 50) + 5);
  if (pr.left > 0) {
    const next = postable(state, job).filter((c) => !pr.seen.includes(c))[0];
    if (next && moveTo(ctx, next, `The programme moved you on to ${job.employer.name}'s office in ${COUNTRIES[next].name}.`)) pr.seen.push(next);
    return;
  }
  // Home, a rung up.
  intl.programme = null;
  intl.programmeDone = true;
  if (here(state) !== pr.home) moveTo(ctx, pr.home, 'The graduate programme over, you came home.');
  const up = nextRung(state.career.job ?? job);
  if (up && state.career.job) promote(ctx, up.id);
  ctx.log(`You finished ${job.employer.name}'s international programme: ${pr.seen.length} countr${pr.seen.length === 1 ? 'y' : 'ies'} and a name the partners know.`, '🎓', 'milestone');
}

export const ExpatCareerModule = {
  id: 'expatCareer',
  order: 43.2,

  onAgeUp(ctx) {
    const { state } = ctx;
    if (state.character.age < 18) return;
    const job = state.career?.job;
    const intl = state.intlCareer;
    // A year abroad for the firm counts, in each country you served.
    if (job && bigFirm(job) && workingAbroad(state, job)) {
      const i = intlOf(state);
      i.years += 1;
      if (!i.countries.includes(here(state))) i.countries.push(here(state));
    }
    if (intl?.programme) return programmeYear(ctx, job);
    if (intl?.cameHome != null && intl.cameHome >= state.character.age - 1 && job && !pending(state, 'expatCareer.homecoming')) {
      intl.cameHome = null;
      return ctx.prompt({
        type: 'expatCareer.homecoming', icon: '🏠', title: 'Coming Home',
        text: `Back at ${job.employer.name}'s home office, your old job has been filled and nobody quite knows what to do with you. The years abroad were supposed to count.`,
        options: [
          { id: 'sideways', label: '🪑 Take the sideways role', hint: 'Safe; the career waits' },
          { id: 'push', label: '📈 Push for the promotion you were promised', hint: 'They may give it — or resent the asking' },
          { id: 'rival', label: '🚪 Take your experience to a rival', hint: 'Same rung, better pay elsewhere' },
        ],
      });
    }
    if (!job || !bigFirm(job) || pending(state, 'expatCareer.programme') || pending(state, 'expatCareer.regional')) return;
    offerProgramme(ctx, job);
    if (!pending(state, 'expatCareer.programme')) offerRegional(ctx, job);
  },

  resolvers: {
    programme(ctx, _data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (optionId !== 'join' || !job) return ctx.log('You stayed in your job at home.', '🏠');
      if (!rngOf(state, 4).chance(Math.min(0.9, 0.4 + (job.performance ?? 50) / 200 + (state.stats?.smarts ?? 50) / 400))) return ctx.log('You applied for the international programme. They took someone else this year.', '🌐', 'warn');
      const home = here(state);
      const first = postable(state, job)[0];
      if (!first || !moveTo(ctx, first, `${job.employer.name}'s graduate programme sent you to its office in ${COUNTRIES[first].name}.`)) return ctx.log('The programme had no placement abroad for you this year.', '🌐');
      intlOf(state).programme = { left: 2, home, seen: [first] };
      ctx.stat('happiness', 5);
    },
    regional(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (!job) return;
      if (optionId !== 'go') return ctx.log(`You turned down ${data.region}.`, '🏠');
      const home = here(state);
      if (!moveTo(ctx, data.to, `${job.employer.name} sent you to run its ${data.region} region from ${COUNTRIES[data.to].name}.`)) return;
      if (state.career.job?.levelId !== data.levelId) promote(ctx, data.levelId);
      ensureMigration(state).assignment = { home, to: data.to, endsAt: state.character.age + REGIONAL_YEARS, uplift: REGIONAL_UPLIFT, region: data.region };
      ctx.stat('happiness', 4);
      ctx.stat('stress', 6);
    },
    homecoming(ctx, _data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (!job) return;
      const years = state.intlCareer?.years ?? 0;
      if (optionId === 'sideways') {
        job.performance = Math.max(0, (job.performance ?? 50) - 5);
        ctx.stat('happiness', -4);
        return ctx.log('You took the sideways role. The people who stayed home had moved up in your absence.', '🪑', 'warn');
      }
      if (optionId === 'push') {
        const up = nextRung(job);
        if (up && rngOf(state, 5).chance(Math.min(0.8, 0.35 + years * 0.08 + (job.performance ?? 50) / 300))) {
          promote(ctx, up.id);
          return ctx.log('You made the case for what the years abroad had taught you. They agreed.', '📈', 'good');
        }
        job.boss = Math.max(0, (job.boss ?? 50) - 10);
        return ctx.log('You pushed. Your new boss didn\'t care for it, and the promotion went elsewhere.', '📉', 'warn');
      }
      // A rival hires the experience: same career and rung, better pay.
      const p = getProfession(job.professionId);
      const levelId = job.levelId;
      const was = job.employer.name;
      leaveJob(ctx, 'Left for a rival on coming home');
      const employer = createEmployer(ctx.rng, state, p, state.character.regionId);
      if (!TRANSFER_SIZES.includes(employer.size)) employer.size = 'large';
      const next = hire(ctx, { professionId: p.id, levelId, employer });
      if (next) {
        next.payAdjust = (next.payAdjust ?? 1) * (1.1 + Math.min(0.1, years * 0.02));
        ctx.log(`You left ${was} for ${next.employer.name}, who wanted someone who had worked abroad, and paid for it.`, '🚪', 'good');
      }
    },
  },
};

/** For the Career tab: "4 years abroad in 3 countries", or null. */
export function intlSummary(state) {
  const i = state.intlCareer;
  if (!i?.years) return null;
  const n = i.countries.length;
  return `${i.years} year${i.years === 1 ? '' : 's'} abroad for your employers${n ? ` in ${n} countr${n === 1 ? 'y' : 'ies'}` : ''}${i.programme ? ' · on the graduate programme' : ''}`;
}

export const _test = { nextRung, REGIONS_HQ };
