/**
 * The bench as a career (the 'judiciary' profession, content/packs/careers-county.js and
 * world/JudicialLadders.js), and the judge under a regime that wants verdicts.
 *
 *   Cases        A judge hired through the career ladder hears cases too: the same docket as a
 *                seat on the bench (legal/Judiciary.js JUDGE_CASES), trial cases on the lower rungs,
 *                appeals higher up, the constitutional cases at the top. A good ruling helps your
 *                standing; one the court above reverses costs you.
 *   Honours      In Britain a High Court judge (and up) is knighted or made a dame on appointment;
 *                a Lord of Appeal in Ordinary (1876–2009) is made a life peer.
 *   Pressure     Where elections aren't free (world/Regimes.js), the ministry, the party or the
 *                junta lets you know the verdict it expects in a political case. Give it, and keep
 *                your seat with your conscience the poorer; refuse, and you may be removed, and
 *                watched; step aside, and your career stalls. Any judge: a career one or a seat.
 *
 * state.careerBench = { rulings, reversals, pressured, refused }
 */
import { Random, clamp } from '../../core/Random.js';
import { addHonor, yearlyCount, bumpYearly } from '../../core/State.js';
import { isOrderKnight, isKnightBachelor } from '../world/HonoursRules.js';
import { getProfession } from '../career/JobTrees.js';
import { regimeHere } from '../world/Regimes.js';
import { JUDGE_CASES, leaveBench } from './Judiciary.js';

const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x6b3 + 0x1d)) >>> 0);
const benchOf = (state) => (state.careerBench ??= { rulings: 0, reversals: 0, pressured: 0, refused: 0 });

/** Your career-ladder judgeship: { job, profession, level, tier }, or null. */
export function careerJudge(state) {
  const job = state.career?.job;
  if (!job) return null;
  let profession = null;
  try { profession = getProfession(job.professionId); } catch { return null; }
  if ((profession?.template ?? profession?.id) !== 'judiciary') return null;
  const levels = profession.levels.filter((l) => !l.founder);
  const i = Math.max(0, levels.findIndex((l) => l.id === job.levelId));
  const tier = i === levels.length - 1 ? 'supreme' : i >= levels.length * 0.6 ? 'appellate' : 'trial';
  return { job, profession, level: levels[i], tier };
}

/** Is the life a judge of any kind (a seat or the career)? */
const anyJudge = (state) => Boolean(state.judiciary?.seat || careerJudge(state));

/** A regime that leans on its judges: elections that aren't free. */
export const leansOnJudges = (state) => {
  try { return (regimeHere(state).elections ?? 'free') !== 'free'; } catch { return false; }
};

function caseYear(ctx) {
  const { state, rng } = ctx;
  const cj = careerJudge(state);
  if (!cj || state.judiciary?.seat || state.prompts.some((p) => p.type === 'careerBench.case' || p.type === 'judiciary.case')) return;
  const k = rng.pick(JUDGE_CASES[cj.tier]);
  ctx.prompt({
    type: 'careerBench.case', icon: '⚖️', title: k.title,
    text: k.text.replace('{issue}', k.issues ? rng.pick(k.issues) : ''),
    options: k.options.map(([id, label]) => ({ id, label })),
    data: { caseId: k.id, tier: cj.tier },
  });
}

/** Knighthoods and peerages that came with British judicial office. */
function benchHonours(ctx) {
  const { state } = ctx;
  const cj = careerJudge(state);
  if (!cj || (state.character.countryId ?? 'US') !== 'GB') return;
  const title = String(cj.job.title ?? cj.level?.title ?? '');
  const female = state.character.gender === 'female';
  // (A judge already knighted in an order of chivalry, or already a Knight Bachelor, is not knighted again: HonoursRules.js.)
  if (/High Court|Lord Justice|Lady Justice|Supreme Court|Lord of Appeal|Senator of the College|Lord Chief/i.test(title) && !state.honors.some((h) => h.id === 'judiciary.knighthood') && (female || !(isOrderKnight(state) || isKnightBachelor(state)))) {
    addHonor(state, { id: 'judiciary.knighthood', source: 'order', country: 'GB', name: female ? 'Dame Commander of the Order of the British Empire (DBE)' : 'Knight Bachelor', ...(female ? { order: 'Order of the British Empire', grade: 3, post: 'DBE' } : {}), icon: '👑', ribbon: [['#c8102e', 2], ['#fff', 1], ['#c8102e', 2]], prestige: 30, precedence: 5, citation: `On appointment as ${title}.` });
    state.character.style = { ...(state.character.style ?? {}), prefix: female ? 'Dame' : 'Sir' };
    ctx.log(`As is the custom for ${title.replace(/^the /i, '')}, you were ${female ? 'made a dame' : 'knighted'}.`, '👑', 'milestone');
  }
  if (/Lord of Appeal in Ordinary/i.test(title) && !state.honors.some((h) => h.id === 'judiciary.lawLord')) {
    addHonor(state, { id: 'judiciary.lawLord', source: 'civil', country: 'GB', name: `Life peer (${female ? 'Baroness' : 'Baron'}), a Lord of Appeal in Ordinary`, icon: '🏰', ribbon: [['#7a1f3d', 3], ['#bfa14a', 1], ['#7a1f3d', 3]], prestige: 45, precedence: 3, citation: 'Created a life peer under the Appellate Jurisdiction Act 1876, to sit in the House of Lords.' });
    ctx.log(`You were made a life peer under the Appellate Jurisdiction Act, to hear appeals in the House of Lords.`, '🏰', 'milestone');
  }
}

/** The ministry's telephone call. */
function pressureYear(ctx) {
  const { state } = ctx;
  if (!anyJudge(state) || !leansOnJudges(state) || yearlyCount(state, 'careerBench.pressure')) return;
  const rng = sideRng(state);
  if (!rng.chance(0.22) || state.prompts.length >= 3) return;
  bumpYearly(state, 'careerBench.pressure');
  const r = regimeHere(state);
  const who = r.kind === 'junta' ? 'the military governor\u2019s office' : r.elections === 'sham' ? 'the party\u2019s legal department' : 'the Ministry of Justice';
  const accused = rng.pick(['an opposition newspaper editor', 'a striking union leader', 'a student who organised a protest', 'a lawyer who defended dissidents', 'a former minister who fell out of favour']);
  ctx.prompt({
    type: 'careerBench.pressure', icon: '📞', title: 'A Call About a Case',
    text: `The case of ${accused} is on your list. Someone from ${who} telephoned your chambers: the verdict is expected to be guilty, and the sentence long. Nothing was written down.`,
    options: [
      { id: 'comply', label: '🖋️ Give the verdict they want', hint: 'Your career is safe. Your conscience is not.' },
      { id: 'judge', label: '⚖️ Judge it on the evidence', hint: 'You may be removed from the bench, and watched' },
      { id: 'aside', label: '🩺 Step aside from the case', hint: 'A medical certificate; it will be noticed' },
    ],
    data: { accused },
  });
}

export const CareerBenchModule = {
  id: 'careerBench',
  order: 80.6,
  onAgeUp(ctx) {
    if (!ctx.state.character?.alive) return;
    caseYear(ctx);
    benchHonours(ctx);
    pressureYear(ctx);
  },
  resolvers: {
    case(ctx, data, optionId) {
      const { state, rng } = ctx;
      const pool = [...JUDGE_CASES.trial, ...JUDGE_CASES.appellate, ...JUDGE_CASES.supreme];
      const k = pool.find((x) => x.id === data.caseId);
      const opt = k?.options.find(([id]) => id === optionId);
      const cj = careerJudge(state);
      if (!opt || !cj) return;
      const fx = opt[2];
      const b = benchOf(state);
      b.rulings += 1;
      const job = cj.job;
      job.performance = clamp((job.performance ?? 60) + (fx.rep ?? 0) * 2 + (fx.approval ?? 0) * 0.3, 0, 100);
      let note = '';
      if (fx.reverse && rng.chance(fx.reverse)) {
        b.reversals += 1;
        job.performance = clamp(job.performance - 5, 0, 100);
        note = ' The court above reversed you.';
      }
      if (fx.risk && rng.chance(fx.risk)) {
        job.performance = clamp(job.performance - 8, 0, 100);
        note += ' The defendant broke the order and hurt someone; the papers named you.';
      }
      ctx.log(`${k.title}: ${opt[1].replace(/^\S+\s/, '')}.${note}`, '⚖️', note ? 'warn' : undefined);
    },
    pressure(ctx, data, optionId) {
      const { state } = ctx;
      const b = benchOf(state);
      b.pressured += 1;
      const rng = sideRng(state);
      if (optionId === 'comply') {
        ctx.stat('happiness', -6);
        ctx.stat('stress', 4);
        ctx.log(`You convicted ${data.accused}. The sentence was long. Nobody from the ministry called again that year.`, '🖋️', 'warn');
        return;
      }
      if (optionId === 'aside') {
        ctx.stat('stress', 3);
        const job = careerJudge(state)?.job;
        if (job) job.performance = clamp((job.performance ?? 60) - 6, 0, 100);
        ctx.log(`You stepped aside from the case of ${data.accused}. Another judge gave the verdict; your next promotion went to someone else.`, '🩺', 'info');
        return;
      }
      b.refused += 1;
      ctx.stat('happiness', 4);
      if (rng.chance(0.5)) {
        ctx.log(`You acquitted ${data.accused} on the evidence. Within the month you were removed from the bench "for the needs of the service".`, '⚖️', 'bad');
        if (state.judiciary?.seat) leaveBench(ctx, 'Removed after an acquittal the government did not want');
        else if (careerJudge(state)) ctx.emit('career:resign', { reason: 'Removed from the bench after an acquittal the government did not want', fired: true });
        if (rng.chance(0.35)) ctx.log('A car has been parked outside your house most evenings since.', '👁️', 'warn');
      } else {
        ctx.log(`You acquitted ${data.accused} on the evidence. The ministry said nothing, and remembered.`, '⚖️', 'good');
      }
    },
  },
};
