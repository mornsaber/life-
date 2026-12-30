/**
 * Rank names one service keeps against its country's pattern.
 *
 *   London Fire Brigade  went back from the 2006 role names to ranks in October 2019: Leading
 *                        Firefighter, Sub Officer, Station Commander, Group Commander, the
 *                        Assistant Commissioners and the Commissioner (who has headed the Brigade
 *                        since 2007). The rest of the country kept the roles.
 *
 * The job's title map carries the local names, so the CV, the codex and the org chart all agree.
 */
import { yearNow } from '../world/Eras.js';
import { getProfession } from '../career/JobTrees.js';
import { levelById } from '../career/Ladder.js';
import { applyLevel } from '../career/CareerEngine.js';

const LFB = {
  lieutenant: 'Leading Firefighter', captain: 'Sub Officer', battalion: 'Station Commander', deputyChief: 'Group Commander',
  chief_cmd1: 'Deputy Assistant Commissioner', chief_cmd2: 'Assistant Commissioner', chief_cmd3: 'Deputy Commissioner', chief: 'Commissioner',
};
// The Brigade's head has been its Commissioner since 2007 (the Commissioner for Fire and Emergency Planning until the London Fire Commissioner of 2018).
const LFB_2007 = { chief: 'Commissioner for Fire and Emergency Planning' };
const RULES = [
  { when: (state, job) => job.professionId === 'fire' && (state.character.countryId ?? 'US') === 'GB' && /London Fire Brigade/.test(job.employer?.name ?? job.employerName ?? '') && yearNow(state) >= 2019, titles: LFB },
  { when: (state, job) => job.professionId === 'fire' && (state.character.countryId ?? 'US') === 'GB' && /London Fire Brigade/.test(job.employer?.name ?? job.employerName ?? '') && yearNow(state) >= 2007, titles: LFB_2007 },
];

/** Put a service's own rank names on the job (once they apply). */
export function applyLocalRanks(state, job) {
  if (!job) return false;
  const rule = RULES.find((r) => r.when(state, job));
  if (!rule) return false;
  const missing = Object.entries(rule.titles).some(([id, t]) => job.titleMap?.[id] !== t);
  if (!missing) return false;
  job.titleMap = { ...(job.titleMap ?? {}), ...rule.titles };
  const level = levelById(getProfession(job.professionId), job.levelId);
  if (level) { const { yearsInLevel } = job; applyLevel(job, level); job.yearsInLevel = yearsInLevel; }
  return true;
}

export const LocalRanksModule = {
  id: 'localRanks',
  order: 30.2,
  setup(engine) {
    engine.bus.on('career:hired', ({ ctx }) => { if (ctx) applyLocalRanks(ctx.state, ctx.state.career?.job); });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    if (applyLocalRanks(state, job) && yearNow(state) === 2019) ctx.log('The Brigade has gone back to ranks: you are now a ' + job.title + '.', '🚒', 'info');
  },
};
