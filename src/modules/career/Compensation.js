/**
 * Applies the pay-grade formula to a live job snapshot. Kept separate from
 * CareerEngine so management, union and public-service code can re-price a
 * job without importing the whole career engine.
 */
import { getProfession } from './JobTrees.js';
import { levelById } from './Ladder.js';
import { SIZE_ORDER } from './Ladder.js';
import { salaryBreakdown, onBands, bandFromStep, payCap, gradeGainPay } from './PayGrades.js';
import { stateOf } from '../life/Regions.js';
import { clearedPremium } from './ClearedWork.js';
import { lawValue } from '../politics/Laws.js';
import { knob } from '../../core/Difficulty.js';
import { eraScale, countryWageFactor } from '../economy/EraEconomy.js';
import { womensRate, PAY_RATES } from './EraPay.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { yearNow } from '../world/Eras.js';

/** A legal minimum wage here: the national statute, or in America a state law from 1912 (for women first) before the federal one. */
export function minimumWageHere(state) {
  if (statuteIn(state, 'minimumWage')) return true;
  return (state.character?.countryId ?? 'US') === 'US' && yearNow(state) >= 1912 && Boolean(stateOf(state)?.minWage) && yearNow(state) >= (STATE_MIN_WAGE_FROM[stateOf(state)?.id] ?? 1938);
}
const STATE_MIN_WAGE_FROM = { MA: 1912, CA: 1913, OR: 1913, WA: 1913, WI: 1913, MN: 1913, UT: 1913, NE: 1913, CO: 1917, AR: 1915, KS: 1915, ND: 1919, TX: 1919, AZ: 1917, DC: 1918 };

/**
 * Government command staff (grade 7+) are paid more at bigger agencies (a big-city chief vs a
 * small-town chief); rank-and-file and first-line supervisors follow the union scale and locality,
 * and federal pay is set nationally.
 */
export const PUBLIC_MGMT_SCALE = { micro: 0.85, small: 0.93, medium: 1, large: 1.06, enterprise: 1.12, mega: 1.2 };

export function recalcSalary(state, job) {
  const profession = getProfession(job.professionId);
  const level = profession ? levelById(profession, job.levelId) : null;
  const managerial = Boolean(level?.abilities?.includes('supervise'));
  // The head of an agency out-earns every command rank under it: as many steps as there are command ranks at this size.
  const sizeAt = SIZE_ORDER.indexOf(job.employer.size ?? 'medium');
  const commandHere = level?.megaHeadPay ? profession.levels.filter((l) => l.command && SIZE_ORDER.indexOf(l.minSize ?? 'micro') <= sizeAt && (!l.onlyIn || l.onlyIn.includes(state.character?.countryId ?? 'US'))).length : 0;
  const headPay = commandHere ? Math.round((1 + 0.04 * (commandHere + 1)) * 100) / 100 : 1;
  const rankPay = (level?.rankPay ?? 1) * headPay * gradeGainPay(level?.origGrade, job.grade);
  // Command staff only (lieutenants and sergeants are on the union scale); federal pay is set nationally.
  const agencyScale = ['municipal', 'state', 'public'].includes(job.sector) && managerial && (level?.origGrade ?? level?.grade ?? 0) >= 7 ? PUBLIC_MGMT_SCALE[job.employer.size] ?? 1 : 1;
  // Old saves: a company job's position in its band starts where its step put it.
  if (onBands(job)) job.band ??= bandFromStep(job.step);
  job.pay = salaryBreakdown({
    grade: job.grade,
    step: job.step,
    band: onBands(job) ? job.band : null,
    merit: job.merit,
    // Job-specific adjustments (a physician's specialty) ride on top of the profession's market premium.
    // Cleared roles on classified programs pay a premium.
    payMultiplier: profession.payMultiplier * (job.payAdjust ?? 1) * (job.assignmentPay ?? 1) * (1 + clearedPremium(job)) * rankPay * agencyScale,
    sector: job.sector,
    size: job.employer.size,
    regionId: state.character.regionId,
    posting: job.posting,
    exec: job.abilities.includes('exec'),
  });
  // State minimum wage floors full-time pay (2,080 hours).
  // Abroad the minimum follows the country's wage level too; informal work has no legal minimum.
  // No floor before the country (or, in America, the state) had a minimum wage.
  const floor = job.informal || !minimumWageHere(state) ? 0 : Math.round((lawValue(state, 'minWage') ?? stateOf(state).minWage) * 2080 * eraScale(state, 'wage') * countryWageFactor(state));
  // Legislated pay adjustments for government employees at that level.
  const adj = lawValue(state, 'publicPay');
  const publicAdj = job.sector === 'federal' ? adj?.federal : job.sector === 'state' ? adj?.state : job.sector === 'municipal' ? adj?.city : 0;
  // Difficulty: everyone's paid a little more (Story) or less (Hard, Brutal).
  // Pay of its era: a wage in 1850 bought far less, in today's money (economy/EraEconomy.js).
  const era = eraScale(state, 'wage') * countryWageFactor(state);
  // The women's rate, before an equal pay law (career/EraPay.js).
  const womens = womensRate(state, job);
  if (womens < 1) job.womensRate = womens; else delete job.womensRate;
  // The scale for your kind, where the law or the employer kept one (world/Standing.js).
  const scale = PAY_RATES.reduce((m, f) => m * f(state, job), 1);
  if (scale < 1) job.scaleRate = scale; else delete job.scaleRate;
  const rate = womens * scale;
  const total = Math.round(job.pay.total * knob(state, 'income') * era * rate);
  // Government pay stops at the legal cap, however senior the post.
  const cap = Math.round(payCap(job, state.character.countryId) * knob(state, 'income'));
  const capped = Math.min(publicAdj ? Math.round(total * (1 + publicAdj)) : total, cap);
  job.pay.capped = capped < total;
  // The factors after the grade formula, so the breakdown on the Career tab multiplies out to the salary.
  job.pay.era = Math.round(era * 1000) / 1000;
  job.pay.difficulty = knob(state, 'income');
  job.pay.rate = rate;
  job.pay.publicAdj = publicAdj || 0;
  // Vowed religious draw no salary: the order houses and feeds them.
  job.salary = profession.unpaid ? 0 : Math.max(capped, job.sector === 'federal' ? 0 : floor);
  job.pay.floored = !profession.unpaid && job.salary > capped;
  return job.salary;
}
