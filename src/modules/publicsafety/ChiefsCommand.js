/**
 * Running a service from the top, beyond the year's hard call (ChiefsOffice.js) and the politics
 * around it (ChiefPolitics.js):
 *
 *   your team      two deputies (operations, and administration) you choose yourself when you take
 *                  command and whenever one leaves: a loyalist, a reformer, the union's favourite or a
 *                  professional from outside, each pulling the service their own way every year
 *   the contract   the union's agreement runs three years; when it expires you negotiate. Hold the line
 *                  with a resentful workforce and they may walk out: a lawful strike where public
 *                  servants may strike (soldiers covered Britain's fire engines in 1977 and 2002), a
 *                  sick-out ("blue flu") where they may not
 *   supervision    after a run of bad years, outsiders take charge of reform: in America (from 1994)
 *                  the Justice Department's pattern-or-practice investigation and a consent decree
 *                  with a federal monitor; in England and Wales (from 2018) the inspectorate's
 *                  enhanced monitoring. Years of reports, money and resentment; then it's lifted
 *   a new master   a new mayor, commissioner or minister who doesn't like your record may want their
 *                  own chief: go with a settlement, dig in, or sign up to their plan
 *
 * state.chief.team = [{ post, name, style, since }], contract = { expires }, decree = { kind, until },
 * masterSeen
 */
import { Random, clamp } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { leaveJob } from '../career/CareerEngine.js';
import { serviceOfJob } from './Uniformed.js';
import { isServiceHead, chiefOf, masterOf } from './ChiefsOffice.js';
import { STANCES } from './ChiefPolitics.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x51c3 + salt)) >>> 0);
const pending = (state) => state.prompts.some((p) => p.type.startsWith('chiefsCommand.'));
const cap = (s) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const bump = (c, fx = {}) => { for (const k of ['confidence', 'union', 'public', 'budget']) if (fx[k]) c[k] = clamp((c[k] ?? 55) + fx[k], 0, 100); };

export const POSTS = { operations: 'deputy for operations', admin: 'deputy for administration' };
/** A deputy's style: what they do to the service each year, and how they're described. */
export const STYLES = {
  loyalist: { label: '🤝 A loyalist', hint: 'Yours, whatever happens: your master trusts the team', fx: { confidence: 2 } },
  reformer: { label: '📋 A reformer', hint: 'The public notices; the rank and file grumble', fx: { public: 3, union: -2 } },
  union: { label: '✊ The union\'s favourite', hint: 'Peace with the federation, at a price', fx: { union: 3, budget: -1 } },
  outsider: { label: '🎓 A professional from outside', hint: 'Sound management; the old guard resent them', fx: { budget: 2, union: -1 } },
};

/** Who may strike: public servants' strikes lawful (fire and ambulance staff in Britain and much of
 *  Europe); police nearly everywhere may not. */
const mayStrike = (state, service) => service !== 'police' && !['US', 'JP', 'KR', 'CN', 'RU', 'SA'].includes(cc(state));

function offerDeputy(ctx, post) {
  const { state } = ctx;
  const rng = rngOf(state, post.length);
  const options = Object.entries(STYLES).map(([style, s]) => {
    const n = randomName(rng, rng.chance(0.5) ? 'male' : 'female');
    return { id: `${style}|${n.firstName} ${n.lastName}`, label: `${s.label}: ${n.firstName} ${n.lastName}`, hint: s.hint };
  });
  ctx.prompt({ type: 'chiefsCommand.deputy', icon: '🧑‍✈️', title: `Your ${cap(POSTS[post])}`, text: `You need a ${POSTS[post]}. The candidates on your desk:`, options, data: { post } });
}

function contractTalks(ctx) {
  const { state } = ctx;
  const service = serviceOfJob(state.career.job);
  const lawful = mayStrike(state, service);
  ctx.prompt({
    type: 'chiefsCommand.contract', icon: '🤝', title: 'The Contract Is Up',
    text: `The ${service === 'police' ? 'police federation\'s' : 'union\'s'} three-year agreement expires this year. They want a rise well ahead of prices${lawful ? ', and a strike ballot is being talked about' : ', and there is talk of a sick-out'}.`,
    options: [
      { id: 'generous', label: '💷 A generous settlement', hint: 'Peace, and a hole in the budget' },
      { id: 'fair', label: '⚖️ Meet them halfway', hint: 'Nobody happy, nobody out' },
      { id: 'firm', label: '🪨 Hold the line', hint: lawful ? 'They may strike' : 'They may call in sick' },
    ],
    data: { lawful, service },
  });
}

function supervision(ctx, c) {
  const { state } = ctx;
  const y = yearNow(state);
  const service = serviceOfJob(state.career.job);
  const usPolice = cc(state) === 'US' && service === 'police' && y >= 1994;
  const ewMonitored = cc(state) === 'GB' && ['police', 'fire'].includes(service) && y >= 2018;
  if (!usPolice && !ewMonitored) return false;
  const troubled = c.public < 35 || c.record.slice(-4).some((r) => r.choice === 'back' || r.flag);
  if (!troubled || !rngOf(state, 7).chance(0.25)) return false;
  ctx.prompt(usPolice ? {
    type: 'chiefsCommand.decree', icon: '⚖️', title: 'The Justice Department',
    text: 'The Justice Department has found a pattern or practice of unconstitutional policing in your department. It wants a consent decree: a federal judge, an independent monitor, and years of reforms on its timetable.',
    options: [
      { id: 'sign', label: '✍️ Sign the decree', hint: 'Years of reports and spending; the public comes round' },
      { id: 'fight', label: '🥊 Fight it in court', hint: 'The union cheers; you may lose anyway' },
    ],
    data: { kind: 'decree' },
  } : {
    type: 'chiefsCommand.decree', icon: '🔍', title: 'Enhanced Monitoring',
    text: `The inspectorate has graded your ${service === 'fire' ? 'service' : 'force'} inadequate in key areas and moved it into enhanced monitoring: an improvement plan, regular reviews, and the Home Office watching.`,
    options: [
      { id: 'sign', label: '📋 Accept it and lead the improvement plan', hint: 'Hard years; the grades come up' },
      { id: 'fight', label: '🛡️ Dispute the findings', hint: 'Your people like it; the inspectorate won\'t' },
    ],
    data: { kind: 'monitoring' },
  });
  return true;
}

export const ChiefsCommandModule = {
  id: 'chiefsCommand',
  order: 31.35,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!isServiceHead(state) || pending(state) || state.prompts.some((p) => p.type === 'chiefsOffice.noConfidence')) return;
    const c = chiefOf(state);
    // One decision a year at the top: the hard call comes first, unless you have no team at all.
    const busy = state.prompts.some((p) => p.type === 'chiefsOffice.call') && (c.team?.length ?? 0) > 0;
    const y = yearNow(state);
    const rng = rngOf(state);
    c.team ??= [];
    // The team at work, and the one who moves on.
    for (const d of c.team) bump(c, STYLES[d.style]?.fx);
    const leaving = c.team.find((d) => y - d.since >= 3 && rng.chance(0.1));
    if (leaving) {
      c.team = c.team.filter((d) => d !== leaving);
      ctx.log(`${leaving.name}, your ${POSTS[leaving.post]}, ${rng.pick(['retired', 'was poached to run another service', 'took a post in the ministry'])}.`, '🧑‍✈️', 'info');
    }
    // Under supervision: the reports, the money, and the end of it.
    if (c.decree) {
      bump(c, { budget: -3, public: 2, union: -1 });
      if (y >= c.decree.until) {
        ctx.log(c.decree.kind === 'decree' ? 'The federal monitor found substantial compliance, and the judge lifted the consent decree.' : 'The inspectorate took the service out of enhanced monitoring.', '✅', 'milestone');
        c.decree = null;
        bump(c, { confidence: 8, public: 5 });
      }
    }
    // A new master: do they want their own chief?
    const m = c.master;
    if (m && c.masterSeen && c.masterSeen !== m.name && STANCES[m.stance]) {
      c.masterSeen = m.name;
      const likes = STANCES[m.stance].likes;
      const recent = c.record.slice(-4);
      const disliked = recent.filter((r) => !likes.includes(r.choice)).length;
      if (recent.length >= 2 && disliked > recent.length / 2 && rngOf(state, 3).chance(0.5)) {
        return ctx.prompt({
          type: 'chiefsCommand.newMaster', icon: '🏛️', title: 'They Want Their Own Chief',
          text: `${cap(masterOf(state))}, ${m.name}, doesn't care for your record, and has let it be known they'd like their own chief.`,
          options: [
            { id: 'go', label: '🚪 Go, with a settlement', hint: 'A year\'s pay and a dignified statement' },
            { id: 'plan', label: '📋 Sign up to their plan', hint: 'Keep the job, on their terms' },
            { id: 'dig', label: '🪨 Dig in', hint: 'Your people rally; it could end badly' },
          ],
        });
      }
    }
    c.masterSeen ??= m?.name ?? null;
    // An empty chair on the team.
    const missing = Object.keys(POSTS).find((p) => !c.team.some((d) => d.post === p));
    // (An empty seat on your team is filled whatever else the year brings.)
    if (missing) return offerDeputy(ctx, missing);
    if (busy) return;
    // The contract cycle.
    c.contract ??= { expires: y + 1 + rng.int(0, 2) };
    if (y >= c.contract.expires) return contractTalks(ctx);
    if (!c.decree) supervision(ctx, c);
  },
  resolvers: {
    deputy(ctx, data, optionId) {
      const c = chiefOf(ctx.state);
      const [style, name] = String(optionId).split('|');
      if (!STYLES[style] || !POSTS[data?.post]) return;
      c.team = [...(c.team ?? []).filter((d) => d.post !== data.post), { post: data.post, name, style, since: yearNow(ctx.state) }];
      ctx.log(`You appointed ${name} as your ${POSTS[data.post]}.`, '🧑‍✈️', 'info');
    },
    contract(ctx, data, optionId) {
      const { state } = ctx;
      const c = chiefOf(state);
      const y = yearNow(state);
      c.contract = { expires: y + 3 };
      if (optionId === 'generous') { bump(c, { union: 15, budget: -12, confidence: -4 }); return ctx.log('You settled generously. The union called it a fair deal; the finance department called it something else.', '💷', 'info'); }
      if (optionId === 'fair') { bump(c, { union: 3, budget: -5 }); return ctx.log('You met them halfway after weeks of talks. Nobody walked out.', '⚖️', 'info'); }
      // Holding the line: a strike, if they're angry enough.
      if (c.union < 45 && rngOf(state, 11).chance(0.6)) {
        bump(c, { union: -10, public: -8, confidence: -8, budget: 4 });
        const fire = data?.service === 'fire';
        const troops = fire && cc(state) === 'GB';
        return ctx.log(data?.lawful
          ? `The union struck.${troops ? ' Soldiers with old army fire engines covered the stations; the pickets warmed their hands on braziers outside.' : ' Managers and volunteers covered what they could.'} After weeks, it went to arbitration.`
          : `Your officers didn't strike — they're not allowed to — but half of them called in sick for a week. The papers called it the blue flu.`, '🪧', 'warn');
      }
      bump(c, { union: -12, budget: 6 });
      return ctx.log('You held the line. They grumbled and signed.', '🪨', 'info');
    },
    decree(ctx, data, optionId) {
      const { state } = ctx;
      const c = chiefOf(state);
      const y = yearNow(state);
      const rng = rngOf(state, 13);
      if (optionId === 'sign') {
        c.decree = { kind: data?.kind ?? 'decree', until: y + (data?.kind === 'monitoring' ? 2 : rng.int(5, 9)) };
        bump(c, { public: 8, union: -8, confidence: 4 });
        return ctx.log(data?.kind === 'monitoring' ? 'You accepted the findings and took charge of the improvement plan.' : 'You signed the consent decree. A federal monitor moved into an office down the corridor.', '✍️', 'milestone');
      }
      if (rng.chance(0.45)) { bump(c, { union: 8, confidence: -6 }); return ctx.log(data?.kind === 'monitoring' ? 'You disputed the findings; the inspectorate softened its language, and moved on.' : 'You fought it in court, and the case was dropped after the election.', '🥊', 'info'); }
      c.decree = { kind: data?.kind ?? 'decree', until: y + (data?.kind === 'monitoring' ? 3 : rng.int(7, 11)) };
      bump(c, { union: 6, public: -10, confidence: -12 });
      return ctx.log(data?.kind === 'monitoring' ? 'The inspectorate stood by its findings, and the Home Secretary said so in public.' : 'You fought it, and lost: the judge imposed a stricter decree than the one you were offered.', '⚖️', 'bad');
    },
    newMaster(ctx, _data, optionId) {
      const { state } = ctx;
      const c = chiefOf(state);
      const job = state.career.job;
      if (optionId === 'go' && job) {
        ctx.earn(Math.round(job.salary), 'Settlement on leaving command', { wage: true });
        leaveJob(ctx, `Stood down when ${masterOf(state)} wanted their own chief`);
        state.chief = null;
        return ctx.log('You stood down with a settlement and a dignified statement.', '🚪', 'info');
      }
      if (optionId === 'plan') { bump(c, { confidence: 15, union: -8 }); return ctx.log('You signed up to the new plan, with its targets and its press releases.', '📋', 'info'); }
      bump(c, { union: 10, confidence: -15 });
      ctx.log('You dug in. The federation rallied round you; the new administration noted it.', '🪨', 'warn');
    },
  },
};

/** For the chief's card: the team, the contract, any supervision. */
export function commandLines(state) {
  const c = state.chief;
  if (!c) return [];
  const y = yearNow(state);
  const out = (c.team ?? []).map((d) => [cap(POSTS[d.post]), `${d.name} (${STYLES[d.style]?.label.replace(/^\S+\s/, '') ?? d.style})`]);
  if (c.contract) out.push(['Union contract', c.contract.expires <= y ? 'Up for renewal' : `Runs to ${c.contract.expires}`]);
  if (c.decree) out.push([c.decree.kind === 'decree' ? 'Consent decree' : 'Enhanced monitoring', `Until about ${c.decree.until}`]);
  return out;
}
