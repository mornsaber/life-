/**
 * Challenge lives (daily and weekly) and the ledger of finished lives.
 *
 *   start    a life begun as today's (or this week's) challenge gets the dated start and goal
 *            (DatedChallenges.js) written into state.challenge.spec, and the family it was born to:
 *            the parents' trades and a household income to match.
 *   result   at death the goal is settled (won or failed), scored, and kept in the challenge log
 *            on this device, with the streak of days played.
 *   ledger   every finished life goes into the cross-life ledger (Ledger.js) the lifetime
 *            achievements read.
 *
 * state.challenge.spec   { key, kind, text, goal, family, scenario }
 * state.challenge.result { won, score }
 */
import { priceLevel } from '../../world/Countries.js';
import { datedSpec, goalPoints, dayKey } from './DatedChallenges.js';
import { setLedgerStore, recordLife, recordChallenge, challengeLog } from './Ledger.js';

const local = (state, n) => Math.round(n * priceLevel(state));
const isDated = (state) => ['daily', 'weekly'].includes(state.challenge?.id);

function applyFamily(state) {
  const spec = state.challenge.spec;
  if (state.flags?.datedFamily || !spec?.family) return;
  state.flags.datedFamily = true;
  const f = spec.family;
  const parents = (state.people?.list ?? []).filter((p) => ['mother', 'father'].includes(p.relation));
  const earners = parents.filter((p) => (p.relation === 'father' ? f.father : f.mother));
  const each = earners.length ? local(state, f.income) / earners.length : 0;
  for (const p of parents) {
    const job = p.relation === 'father' ? f.father : f.mother;
    p.job = job ?? null;
    p.income = job ? Math.round(each) : 0;
    p.careerIncome = p.income;
    p.sector = 'private';
    if (p.life) p.life.netWorth = Math.min(p.life.netWorth ?? 0, local(state, f.income));
  }
  state.finances.cash = Math.min(state.finances.cash ?? 0, local(state, 200));
}

/** A finished challenge life's score: the goal, then how long and how much of a life it was. */
export function challengeScore(state) {
  const ch = state.challenge;
  const won = ch?.status === 'won';
  const base = won ? 1000 + goalPoints(ch.spec) : 0;
  return Math.round(base + Math.min(100, state.character.age) * 5 + Object.keys(state.achievements ?? {}).length * 10);
}

/** Days in a row (UTC) with a finished daily challenge, counting back from today or yesterday. */
export function dailyStreak(today = new Date()) {
  const days = new Set(challengeLog().history.filter((e) => e.kind === 'daily').map((e) => e.key));
  let d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (!days.has(dayKey(d))) d = new Date(d - 86400000);
  let n = 0;
  while (days.has(dayKey(d))) { n += 1; d = new Date(d - 86400000); }
  return n;
}
/** The best result so far for a dated challenge, or null. */
export const bestFor = (key, kind) => challengeLog().history.filter((e) => e.key === key && e.kind === kind).sort((a, b) => b.score - a.score)[0] ?? null;

function settle(state) {
  const ch = state.challenge;
  if (!isDated(state) || !ch.spec || ch.result) return;
  ch.result = { won: ch.status === 'won', score: challengeScore(state) };
  if (state.flags?.sandbox) return;
  recordChallenge({ key: ch.spec.key, kind: ch.spec.kind, text: ch.spec.text, won: ch.result.won, score: ch.result.score, age: state.character.age, date: dayKey(), lifeId: state.lifeId ?? null });
}

export const ChallengeLivesModule = {
  id: 'challengeLives',
  // After the scenario start is set (Scenarios.js, order 999) and every family member exists.
  order: 1000,
  init(state) {
    if (!isDated(state)) return;
    state.challenge.spec ??= datedSpec(state.challenge.id);
    applyFamily(state);
  },
  setup(engine) {
    setLedgerStore(engine.store);
    // After the achievements module (order 99) has settled the challenge.
    engine.bus.on('life:ended', ({ ctx }) => {
      setLedgerStore(engine.store);
      settle(ctx.state);
      recordLife(ctx.state);
    });
  },
};
