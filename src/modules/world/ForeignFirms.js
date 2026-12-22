/**
 * Working for a foreign firm at home: a Japanese car plant in Kentucky, an American bank in
 * London, a German engineering group in Sheffield. Some of the big private employers are
 * subsidiaries of groups based abroad, and the parent brings its ways with it.
 *
 *  - Who owns what: the share of big employers in foreign hands differs by country (high in
 *    Ireland, Singapore, Canada and Britain; low in Japan and Korea) and by era; the parents come
 *    from the countries investing abroad at the time (Americans and Britons throughout the
 *    century, Germans and the French from the 1960s, the Japanese from the mid-1970s, Koreans from
 *    the mid-1990s, Chinese and Indian groups from the mid-2000s). Not in planned economies.
 *  - The parent's ways: Japanese plants' team titles and morning exercises, suggestion schemes
 *    and decisions by consensus; American annual ratings, quarterly targets and stock grants;
 *    German apprentices and engineering before cost. Every parent sends its own people to the top
 *    jobs, and speaking the parent's language helps to get one of them.
 *  - Being bought: a home-grown firm can be taken over by a foreign group.
 *  - The parent's country is one of the firm's offices (world/CompanyOffices.js): head office is a
 *    transfer away.
 *
 * employer.parent = cc (the group's home), employer.hq = cc, employer.hostCc = where the subsidiary is
 * state.foreignFirm = { lastEvent }
 */
import { Random } from '../../core/Random.js';
import { setForeignOwner } from '../career/Employers.js';
import { COUNTRIES } from './Countries.js';
import { yearNow } from './Eras.js';
import { regimeOf } from './Regimes.js';
import { speaks, localLanguage, LANGUAGE_FLUENT } from './Immigration.js';
import { ensureMigration } from './Migration.js';
import { PROMO_FACTORS, leaveJob } from '../career/CareerEngine.js';
import { severancePay } from './CountryLaw.js';

const hash = (s) => [...String(s)].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 11);
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x7f1a + salt)) >>> 0);
const here = (state) => state.character?.countryId ?? 'US';

/** Careers where big multinationals hire. */
const MULTINATIONAL = ['corporate', 'finance', 'tech', 'manufacturing', 'mechanicalEng', 'electricalEng', 'chemicalEng', 'sales', 'marketing', 'humanResources', 'insurance', 'logistics', 'oilGas', 'automotive', 'dataScience', 'cybersecurity', 'retail', 'hospitality'];
const SIZES = ['large', 'enterprise', 'mega'];

/** Groups investing abroad: [country, weight, from]. */
const PARENTS = [
  ['US', 10, 1900], ['GB', 6, 1900], ['NL', 3, 1900], ['CH', 3, 1900], ['DE', 4, 1960], ['FR', 3, 1960], ['SE', 2, 1950],
  ['CA', 2, 1950], ['JP', 6, 1975], ['KR', 2, 1995], ['CN', 3, 2005], ['IN', 2, 2005],
];
/** Share of a country's big private employers in foreign hands. */
const SHARE = { IE: 0.35, SG: 0.4, CA: 0.3, GB: 0.22, AU: 0.22, NZ: 0.22, BE: 0.25, NL: 0.2, HK: 0.3, US: 0.1, JP: 0.03, KR: 0.05, MX: 0.2, BR: 0.18 };

/** The adjective for a parent's country ("a Japanese group"). */
const ADJ = { US: 'American', GB: 'British', NL: 'Dutch', CH: 'Swiss', DE: 'German', FR: 'French', SE: 'Swedish', CA: 'Canadian', JP: 'Japanese', KR: 'Korean', CN: 'Chinese', IN: 'Indian' };
export const parentAdjective = (cc) => ADJ[cc] ?? COUNTRIES[cc]?.name ?? 'foreign';

function shareFor(state, cc, y) {
  if (regimeOf(cc)?.party) return 0;
  // China took foreign partners from 1979 (joint ventures); India opened up in 1991.
  if (cc === 'CN') return y < 1979 ? 0 : y < 1992 ? 0.05 : 0.15;
  if (cc === 'IN') return y < 1991 ? 0.04 : 0.12;
  return (SHARE[cc] ?? 0.12) * (y < 1950 ? 0.5 : 1);
}

/** createEmployer hook: perhaps the employer belongs to a group abroad. */
/**
 * Group titles at the big multinationals (outside America, where the head stays the CEO): the head
 * of the whole group is its Group Managing Director, from the mid-1980s its Group Chief Executive,
 * with group directors and regional managing directors below; a foreign group's subsidiary here is
 * run by its Country Managing Director. A firm's own titles (a Japanese firm's buchō) stand.
 */
const GROUP_CAREERS = { corporate: { top: 'ceo', below: 'vp', region: 'seniorDirector' }, insurance: { top: 'ceo', below: 'vp' } };
function groupTitles(state, employer, profession) {
  const g = GROUP_CAREERS[profession.template ?? profession.id];
  const y = yearNow(state);
  if (!g || !['enterprise', 'mega'].includes(employer.size) || y < 1960) return;
  const ids = new Set(profession.levels.map((l) => l.id));
  const set = (id, title) => { if (id && ids.has(id) && !employer.titleMap?.[id]) employer.titleMap = { ...(employer.titleMap ?? {}), [id]: title }; };
  if (employer.parent) {
    set(g.top, 'Country Managing Director');
    set(g.below, 'Deputy Country Managing Director');
    return;
  }
  if (here(state) === 'US') { set(g.region, 'Regional President'); return; }
  set(g.top, y >= 1985 ? 'Group Chief Executive' : 'Group Managing Director');
  set(g.below, 'Group Director');
  set(g.region, 'Regional Managing Director');
}

function maybeForeign(state, employer, profession, regionId, known = null) {
  if (!state?.character) return;
  shapeOwner(state, employer, profession, regionId, known);
  groupTitles(state, employer, profession);
}

function shapeOwner(state, employer, profession, _regionId, known = null) {
  const cc = here(state);
  const y = yearNow(state);
  let parent = known;
  // A named firm's ownership is a matter of record: no foreign owner unless it had one.
  if (!parent && employer.firmId) return;
  if (!parent) {
    if (!SIZES.includes(employer.size) || !MULTINATIONAL.includes(profession.template ?? profession.id)) return;
    const rng = new Random((((state.world?.seed ?? 1) * 2654435761) ^ (hash(employer.id ?? employer.name) + 0x2b1)) >>> 0);
    if (!rng.chance(shareFor(state, cc, y))) return;
    const pool = PARENTS.filter(([p, , from]) => p !== cc && y >= from && COUNTRIES[p] && !regimeOf(p)?.party);
    if (!pool.length) return;
    const total = pool.reduce((n, [, w]) => n + w, 0);
    let r = rng.next() * total;
    parent = (pool.find(([, w]) => (r -= w) < 0) ?? pool.at(-1))[0];
  }
  if (parent === cc) return;
  Object.assign(employer, { parent, hq: parent, hostCc: cc });
  // Japanese plants abroad call the line their team: team members and group leaders.
  if (parent === 'JP' && (profession.template ?? profession.id) === 'manufacturing' && y >= 1980) {
    employer.titleMap = { ...(employer.titleMap ?? {}), assembler: 'Team Member', operator: 'Production Team Member', supervisor: 'Group Leader' };
  }
}
setForeignOwner(maybeForeign);

const parentOf = (job) => job?.employer?.parent ?? null;
const speaksParent = (state, cc) => speaks(state, localLanguage(cc));

/**
 * Promotion at a foreign subsidiary: the top jobs often go to people sent from head office.
 * Speaking the parent's language, or years abroad for the firm, opens them.
 */
export function foreignFactor(state, job, target) {
  const p = parentOf(job);
  if (!p || p === here(state)) return 1;
  const grade = target?.grade ?? 0;
  const inside = speaksParent(state, p) || (state.intlCareer?.years ?? 0) >= 2;
  let f = 1;
  if (grade >= 8) f *= inside ? 1.1 : p === 'JP' ? 0.6 : 0.8;
  // American owners: rated every year, and promoted (or not) on the rating.
  if (p === 'US' && yearNow(state) >= 1975) f *= (job.performance ?? 50) >= 80 ? 1.15 : (job.performance ?? 50) < 50 ? 0.8 : 1;
  return f;
}
PROMO_FACTORS.push(foreignFactor);

/** The parent's ways, by parent: { id, when(state, y, job), title, icon, text, options: [{ id, label, hint?, fx, log }] }. */
const EVENTS = [
  { id: 'exercise', parents: ['JP'], when: () => true, title: 'Morning Exercises', icon: '🤸',
    text: 'The day starts on the shop floor with the parent company\'s morning exercises. Some of your colleagues think it\'s ridiculous.',
    options: [
      { id: 'join', label: '🙆 Join in', fx: { boss: 4, happy: 1 }, log: 'You did the exercises with everyone else. The Japanese managers noticed who did.' },
      { id: 'skip', label: '☕ Hang back with the sceptics', fx: { boss: -3 }, log: 'You stood at the back with a coffee.' },
    ] },
  { id: 'kaizen', parents: ['JP'], when: () => true, title: 'The Suggestion Box', icon: '💡',
    text: 'The plant runs on small improvements: every team is asked for suggestions, and the good ones go on the wall.',
    options: [
      { id: 'suggest', label: '📝 Put in a suggestion', fx: { perf: 5, smarts: 1 }, log: 'Your idea saved a few seconds on every unit. It went up on the wall with your name on it.' },
      { id: 'pass', label: '🤷 Leave it to others', fx: {}, log: 'You left the suggestions to others.' },
    ] },
  { id: 'consensus', parents: ['JP'], when: () => true, title: 'Decision by Consensus', icon: '🤝',
    text: 'Your proposal needs every department\'s seal before it goes up the line. It has been six weeks.',
    options: [
      { id: 'wait', label: '🍵 Walk it round, one meeting at a time', fx: { perf: 3, stress: 3 }, log: 'You sat with every department in turn. When the decision came, it stuck.' },
      { id: 'push', label: '⚡ Take it straight to the top', fx: { boss: -5, perf: -1 }, log: 'You went over everyone\'s heads. The proposal was approved, and quietly never carried out.' },
    ] },
  { id: 'ratings', parents: ['US'], when: (s, y) => y >= 1980, title: 'The Annual Ratings', icon: '📊',
    text: 'Head office wants every manager to rank their people, and the bottom tenth will be managed out.',
    options: [
      { id: 'rank', label: '📉 Rank them honestly', fx: { perf: 3, happy: -2 }, log: 'You ranked your team. Two people you liked were let go.' },
      { id: 'protect', label: '🛡️ Bunch everyone in the middle', fx: { perf: -4, boss: -3 }, log: 'You rated everyone the same. Head office sent the forms back.' },
    ] },
  { id: 'quarter', parents: ['US'], when: (s, y) => y >= 1970, title: 'Making the Quarter', icon: '📆',
    text: 'The parent is short of its quarterly earnings target. Every subsidiary has been told to cut spending for the last six weeks.',
    options: [
      { id: 'cut', label: '✂️ Freeze hiring and travel', fx: { perf: 3, stress: 2 }, log: 'You froze hiring and travel. The quarter was made.' },
      { id: 'argue', label: '📣 Argue for the long term', fx: { boss: -4 }, log: 'You argued for the investment. Head office was polite and unmoved.' },
    ] },
  { id: 'stock', parents: ['US'], when: (s, y, job) => y >= 1990 && (job.grade ?? 0) >= 5, title: 'Stock in the Parent', icon: '📈',
    text: 'Your grant of shares in the American parent has vested.',
    options: [
      { id: 'sell', label: '💵 Sell them', fx: { earn: 0.08 }, log: 'You sold the vested shares.' },
      { id: 'hold', label: '📈 Hold on to them', fx: { earn: 0.04, happy: 1 }, log: 'You held on to most of the shares.' },
    ] },
  { id: 'apprentices', parents: ['DE', 'CH'], when: () => true, title: 'Apprentices', icon: '🛠️',
    text: 'The parent wants a proper apprenticeship here, on the model it runs at home: three years, a trade school and a qualification at the end.',
    options: [
      { id: 'champion', label: '🙋 Champion it', fx: { perf: 4, happy: 2 }, log: 'You set up the apprentice scheme. The first intake started in September.' },
      { id: 'cost', label: '💰 Point out the cost', fx: { boss: -2 }, log: 'You raised the cost. The parent went ahead anyway, with someone else in charge.' },
    ] },
  { id: 'visit', parents: null, when: () => true, title: 'Visitors from Head Office', icon: '✈️',
    text: (p) => `A delegation from the ${parentAdjective(p)} parent is touring the site. Someone has to show them round.`,
    options: [
      { id: 'host', label: '🙋 Volunteer to host them', fx: { boss: 4, perf: 2, stress: 2 }, log: 'You showed the visitors round. One of them asked for your name.' },
      { id: 'avoid', label: '🫥 Keep your head down', fx: {}, log: 'You stayed at your desk while the visitors went past.' },
    ] },
  { id: 'language', parents: null, when: (s, y, job, p) => p !== 'US' && p !== 'GB' && !speaksParent(s, p), title: 'The Parent\'s Language', icon: '🗣️',
    text: (p) => `The real conversations at the top happen in ${localLanguage(p)}. The company will pay for lessons.`,
    options: [
      { id: 'learn', label: '📚 Take the lessons', fx: { smarts: 1, stress: 2, learn: 12 }, log: (p) => `You started ${localLanguage(p)} lessons at lunchtime.` },
      { id: 'no', label: '🙅 Not for you', fx: {}, log: 'You passed on the lessons.' },
    ] },
  { id: 'homeFirst', parents: null, when: () => true, title: 'Home Comes First', icon: '🏭',
    text: (p) => `Sales are down, and the ${parentAdjective(p)} parent is cutting capacity. The rumour is that the foreign sites go before the ones at home.`,
    options: [
      { id: 'stay', label: '🤞 Stay and hope', fx: { stress: 4 }, log: 'You stayed.', risk: { chance: 0.25, laidOff: true, log: 'The parent closed your site. Everyone was let go.' } },
      { id: 'look', label: '🔎 Start looking elsewhere', fx: { stress: 2, boss: -2 }, log: 'You started looking around, quietly.' },
    ] },
];

function apply(ctx, fx = {}, job, p) {
  const { state } = ctx;
  if (fx.boss && job) job.boss = Math.max(0, Math.min(100, (job.boss ?? 50) + fx.boss));
  if (fx.perf && job) job.performance = Math.max(0, Math.min(100, (job.performance ?? 50) + fx.perf));
  for (const k of ['happy', 'stress', 'smarts']) if (fx[k]) ctx.stat(k === 'happy' ? 'happiness' : k, fx[k]);
  if (fx.earn && job) ctx.earn(Math.round(job.salary * fx.earn), 'Shares in the parent company', { wage: true });
  if (fx.learn && p) {
    const m = ensureMigration(state);
    const lang = localLanguage(p);
    m.languages[lang] = Math.min(LANGUAGE_FLUENT, (m.languages[lang] ?? 0) + fx.learn);
  }
}

export const ForeignFirmsModule = {
  id: 'foreignFirms',
  order: 43.4,

  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    if (!job || job.sector !== 'private' || state.prompts.some((x) => x.type.startsWith('foreignFirms.'))) return;
    const ff = (state.foreignFirm ??= { lastEvent: -9 });
    const y = yearNow(state);
    const p = parentOf(job);
    // A home-grown firm bought by a group from abroad.
    if (!p && SIZES.includes(job.employer?.size) && MULTINATIONAL.includes(job.professionId) && !job.employer.firmId && rngOf(state, 1).chance(0.012 * (shareFor(state, here(state), y) / 0.12))) {
      const pool = PARENTS.filter(([c, , from]) => c !== here(state) && y >= from && !regimeOf(c)?.party);
      const buyer = pool[rngOf(state, 2).int(0, pool.length - 1)]?.[0];
      if (!buyer) return;
      return ctx.prompt({
        type: 'foreignFirms.takeover', icon: '🤝', title: 'New Owners',
        text: `${job.employer.name} has agreed to be bought by a ${parentAdjective(buyer)} group. The new owners promise no changes; everyone has heard that before.`,
        options: [{ id: 'stay', label: '🏢 Stay under the new owners' }, { id: 'leave', label: '📦 Take the package and go', hint: 'Severance; out of work' }],
        data: { buyer },
      });
    }
    if (!p || state.character.age - ff.lastEvent < 2 || !rngOf(state, 3).chance(0.3)) return;
    const pool = EVENTS.filter((e) => (!e.parents || e.parents.includes(p)) && e.when(state, y, job, p));
    if (!pool.length) return;
    const e = pool[rngOf(state, 4).int(0, pool.length - 1)];
    ff.lastEvent = state.character.age;
    ctx.prompt({ type: 'foreignFirms.event', icon: e.icon, title: e.title, text: typeof e.text === 'function' ? e.text(p) : e.text, options: e.options.map((o) => ({ id: o.id, label: o.label, ...(o.hint ? { hint: o.hint } : {}) })), data: { id: e.id, parent: p } });
  },

  resolvers: {
    event(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      const e = EVENTS.find((x) => x.id === data?.id);
      const o = e?.options.find((x) => x.id === optionId);
      if (!o) return;
      apply(ctx, o.fx, job, data.parent);
      ctx.log(typeof o.log === 'function' ? o.log(data.parent) : o.log, e.icon);
      if (o.risk && job && rngOf(state, 5).chance(o.risk.chance)) {
        ctx.log(o.risk.log, e.icon, 'bad');
        if (o.risk.laidOff) {
          const sev = severancePay(state.character.countryId, job.salary, job.yearsAtEmployer ?? 1);
          leaveJob(ctx, 'Laid off when the foreign parent closed the site');
          if (sev) ctx.earn(sev, 'Severance pay', { wage: true });
        }
      }
    },
    takeover(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (!job) return;
      if (optionId === 'leave') {
        const sev = severancePay(state.character.countryId, job.salary, job.yearsAtEmployer ?? 1);
        leaveJob(ctx, `Left after the takeover by a ${parentAdjective(data.buyer)} group`);
        if (sev) ctx.earn(sev, 'Severance pay', { wage: true });
        return ctx.log('You took the package and left before the new owners arrived.', '📦', 'warn');
      }
      Object.assign(job.employer, { parent: data.buyer, hq: data.buyer, hostCc: here(state) });
      delete job.employer.offices;
      ctx.stat('stress', 3);
      ctx.log(`${job.employer.name} now belongs to a ${parentAdjective(data.buyer)} group. The new owners' people arrived the following month.`, '🤝', 'milestone');
    },
  },
};

/** For the Career tab: "Owned by a Japanese group", or null. */
export function ownerNote(state, job) {
  const p = parentOf(job);
  if (!p || p === here(state)) return null;
  return `Owned by a ${parentAdjective(p)} group${speaksParent(state, p) ? '' : ` · the top jobs go to people who speak ${localLanguage(p)} or have worked abroad`}`;
}
