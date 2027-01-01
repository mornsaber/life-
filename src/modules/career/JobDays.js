/**
 * What the job was really like: for forty careers that had few moments of their own, the texture of
 * the work by era and country (the lineman's spurs and the bucket truck, the dispatcher's silent
 * call, the luna's bango numbers, the typesetter's hot metal), and for the occupations of the day
 * (the carter, the griot, the feldsher), once each a life, a line or two a
 * year while you hold the job; and once in a while, one decision of the trade, with a quiet answer
 * for a busy year. Tables: career/jobdays/ (office.js, safety.js, hands.js, daywork.js).
 *
 * state.jobDays = { seen: { [professionId]: [index, ...] }, asked: { [professionId]: year } }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { wageScale } from '../economy/EraEconomy.js';
import { engineKey } from './engines/Kit.js';
import { OFFICE_DAYS } from './jobdays/office.js';
import { SAFETY_DAYS } from './jobdays/safety.js';
import { HANDS_DAYS } from './jobdays/hands.js';
import { DAYWORK_DAYS } from './jobdays/daywork.js';

export const JOB_DAYS = { ...OFFICE_DAYS, ...SAFETY_DAYS, ...HANDS_DAYS, ...DAYWORK_DAYS };

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 6323) ^ (state.character.age * 577 + 0x4b1)) >>> 0);
const placed = (where, state, y, c) => !where || (typeof where === 'function' ? where(state, y, c) : where.includes(c));
const fitsLine = ([from, until, where], state, y, c) => y >= from && y < until && placed(where, state, y, c);
const fitsAsk = (ask, state, y, c) => y >= (ask.from ?? 0) && y < (ask.until ?? 9999) && placed(ask.where, state, y, c);

/** The lines of your trade that fit this year and place, not yet seen this life: [index, line]. */
export function linesNow(state, pid = engineKey(state.career?.job)) {
  const t = JOB_DAYS[pid];
  if (!t) return [];
  const y = yearNow(state);
  const c = cc(state);
  const seen = new Set(state.jobDays?.seen?.[pid] ?? []);
  return t.lines.map((l, i) => [i, l]).filter(([i, l]) => !seen.has(i) && fitsLine(l, state, y, c));
}

function sayLine(ctx, pid, [i, line]) {
  const [, , , text, icon, stats] = line;
  const rec = (ctx.state.jobDays ??= { seen: {}, asked: {} });
  (rec.seen[pid] ??= []).push(i);
  ctx.log(text, icon, 'info');
  for (const [k, v] of Object.entries(stats ?? {})) ctx.stat(k, v);
}

export const JobDaysModule = {
  id: 'jobDays',
  order: 31.65,
  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    if (!job || state.legal?.incarceration || state.character.age < 14) return;
    const pid = engineKey(job);
    const t = JOB_DAYS[pid];
    if (!t) return;
    const rng = sideRng(state);
    const y = yearNow(state);
    const c = cc(state);
    const fits = linesNow(state, pid);
    // A line for a short-lived moment (a strike, a new law) comes before the ones that keep.
    const dated = fits.filter(([, l]) => l[1] - l[0] <= 3);
    const first = dated.length ? rng.pick(dated) : fits.length && rng.chance(0.75) ? rng.pick(fits) : null;
    if (first) {
      sayLine(ctx, pid, first);
      const rest = fits.filter((f) => f !== first);
      if (rest.length >= 4 && rng.chance(0.35)) sayLine(ctx, pid, rng.pick(rest));
    }
    // One decision of the trade, rarely, and only once you know the job.
    const rec = (state.jobDays ??= { seen: {}, asked: {} });
    const ask = t.ask;
    if (!ask || rec.asked[pid] != null || (job.yearsAtEmployer ?? 0) < 1 || !fitsAsk(ask, state, y, c)) return;
    if (state.prompts.some((p) => p.type === 'jobDays.ask') || !rng.chance(0.14)) return;
    rec.asked[pid] = y;
    ctx.prompt({
      type: 'jobDays.ask',
      icon: t.lines[0]?.[4] ?? '💼',
      title: ask.title,
      text: `${job.employer?.name ? `${job.employer.name}\n` : ''}${ask.text}`,
      options: ask.options.map((o) => ({ id: o.id, label: o.label, ...(o.tone ? { tone: o.tone } : {}) })),
      data: { pid },
    });
  },
  resolvers: {
    ask(ctx, data, optionId) {
      const { state, rng } = ctx;
      const o = JOB_DAYS[data?.pid]?.ask?.options.find((x) => x.id === optionId);
      if (!o || !state.career.job) return;
      let perf = o.perf ?? 0;
      let { boss = 0, coworkers = 0, money = 0 } = o;
      if (o.check && (state.stats[o.check] ?? 50) + rng.int(-15, 15) < 55) {
        perf = -Math.abs(perf || 2);
        ctx.log('It didn\'t go the way you hoped.', '😬', 'warn');
      } else ctx.log(o.text, '💼', perf > 0 ? 'good' : undefined);
      for (const [k, v] of Object.entries(o.stats ?? {})) ctx.stat(k, v);
      const r = o.risky;
      if (r && rng.chance(r.chance)) {
        ctx.log(r.text, '⚠️', 'bad');
        perf += r.perf ?? 0;
        boss += r.boss ?? 0;
        money += r.money ?? 0;
        for (const [k, v] of Object.entries(r.stats ?? {})) ctx.stat(k, v);
      }
      // Written in today's dollars, priced as wages are for the era and country, and never more than a season's pay.
      money = Math.round(money * wageScale(state));
      const salary = state.career.job.salary ?? 0;
      if (salary > 0) money = Math.sign(money) * Math.min(Math.abs(money), Math.round(salary * 0.2));
      if (money > 0) ctx.earn(money, `${JOB_DAYS[data.pid].ask.title} (${state.career.job.employer?.name ?? 'work'})`, { wage: true });
      else if (money < 0) ctx.spend(-money, JOB_DAYS[data.pid].ask.title, { allowDebt: true });
      ctx.emit('career:adjust', { performance: clamp(perf, -15, 15), boss, coworkers });
    },
  },
};
