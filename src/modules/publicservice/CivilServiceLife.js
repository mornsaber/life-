/**
 * A civil servant's life between the departments and the politicians.
 *
 *   Transfers     a desk officer can move to another department at the same grade (once a year,
 *                 judged on the record): the Treasury to Commerce, the Home Office to the Cabinet Office.
 *   Spoils        America before the Pendleton Act (1883): federal jobs were the victorious party's.
 *                 Officeholders paid the party an "assessment" every year, and when the White House
 *                 changed hands the new men swept the old ones out. Postmasters stayed political
 *                 appointees until the Postal Reorganization Act (1970).
 *   Appointees    from 1979 the career Senior Executive Service serves each new administration's
 *                 political appointees; some career executives leave when the government changes.
 *   The way back  a former senior official in private work may be asked back as a political
 *                 appointee (a Deputy Assistant Secretary), and leaves when the administration does.
 *
 * Rolled on the side stream (org/Organizations.js sideRng) so other lives' dice don't move.
 */
import { clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { yearNow, addEraWorkRule } from '../world/Eras.js';
import { getProfession, professionsFor } from '../career/JobTrees.js';
import { hire, leaveJob } from '../career/CareerEngine.js';
import { createEmployer } from '../career/Employers.js';
import { sideRng } from '../org/Organizations.js';
import { isCitizen } from '../world/Countries.js';

/**
 * The Gulf states keep government administration for their own citizens (Kuwait from independence,
 * Saudi Arabia's Saudization, the Emirates' Emiratisation): teachers and doctors were hired from abroad,
 * desk posts were not.
 */
const GULF = ['SA', 'AE', 'KW', 'QA', 'BH', 'OM'];
const CONTRACT_OK = ['education', 'university', 'communityCollege', 'medical', 'nursing'];
addEraWorkRule((state, profession) => {
  const cc = state.character?.countryId;
  if (!GULF.includes(cc) || !profession || profession.intl || !['municipal', 'state', 'federal'].includes(profession.sector) || CONTRACT_OK.includes(profession.template ?? profession.id)) return null;
  return isCitizen(state, cc) ? null : 'Government posts here are for citizens (expatriates are hired as teachers and doctors)';
});

/** Desk departments you can move between at the same grade (not the ranked or sworn services). */
export const DESK = ['ministry', 'regulatory', 'benefitsClaims', 'oig', 'defenseCivilian', 'immigration'];
const templateOf = (p) => p?.template ?? p?.id;
const isDesk = (p) => p && DESK.includes(templateOf(p)) && !p.intl;

/** Years a new party took the White House (and the purges within a party: Buchanan 1857, Garfield 1881). */
export const TURNOVERS = [1801, 1829, 1841, 1845, 1849, 1853, 1857, 1861, 1869, 1877, 1881, 1885, 1889, 1893, 1897, 1913, 1921, 1933, 1953, 1961, 1969, 1977, 1981, 1993, 2001, 2009, 2017, 2021, 2025];
const isUS = (state) => (state.character.countryId ?? 'US') === 'US';

/** Is this job a patronage post in its year? */
export function patronagePost(state, job) {
  if (!job || !isUS(state)) return false;
  const p = getProfession(job.professionId);
  if (p?.sector !== 'federal' || p.intl) return false;
  const y = yearNow(state);
  if (y < 1883) return true;
  return job.professionId === 'postal' && job.levelId === 'postmaster' && y < 1970;
}

/** The departments you could move to at your grade: [{ p, level }]. */
export function transferOptions(state) {
  const job = state.career?.job;
  const here = job && getProfession(job.professionId);
  if (!isDesk(here) || job.appointee) return [];
  return professionsFor(state).filter((p) => isDesk(p) && p.id !== here.id && (p.country ?? null) === (here.country ?? null)).map((p) => {
    const fits = p.levels.filter((l) => l.grade <= job.grade && !l.id.includes('_cmd'));
    const level = fits.filter((l) => (l.track ?? 'shared') === (job.track ?? 'shared')).sort((a, b) => b.grade - a.grade)[0] ?? fits.sort((a, b) => b.grade - a.grade)[0];
    return level ? { p, level } : null;
  }).filter(Boolean);
}

/** Party assessments and the sweep when the White House changes hands. */
function spoils(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!patronagePost(state, job)) return;
  const y = yearNow(state);
  if (y < 1883) {
    const levy = Math.round((job.salary ?? 0) * 0.02);
    if (levy > 0) { ctx.spend(levy, 'Party assessment (2% of salary)', { allowDebt: true }); if (!yearlyCount(state, 'civilService.levyNote') && sideRng(state).chance(0.3)) ctx.log('The party\'s collector came round for this year\'s assessment: two per cent of your salary, "voluntary".', '🎩', 'info'); bumpYearly(state, 'civilService.levyNote'); }
  }
  if (!TURNOVERS.includes(y) || state.prompts.some((p) => p.type === 'civilService.spoils')) return;
  ctx.prompt({ type: 'civilService.spoils', icon: '🎩', title: y < 1883 ? 'To the Victors Belong the Spoils' : 'A New Postmaster General', text: y < 1883 ? 'A new administration has come in. Office-seekers crowd the department\'s corridors with letters from their congressmen, and the new chief has a list of the old party\'s men.' : 'The new administration wants its own postmasters. Your post is a presidential appointment, and the party\'s county chairman has a candidate.', options: [
    { id: 'friends', label: '🤝 Find friends in the new party', hint: 'A congressman\'s letter might save you' },
    { id: 'go', label: '🚪 Clear your desk', hint: 'Go before you are pushed' },
  ] });
}

/** A new administration's appointees arrive; appointees leave when it does. */
function newAdministration(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const y = yearNow(state);
  if (!job || !isUS(state) || !TURNOVERS.includes(y) || y < 1979) return;
  if (job.appointee) {
    ctx.log(`A new administration came in, and with it its own appointees: as a political appointee you handed in your resignation, as is the custom.`, '🏛️', 'info');
    return leaveJob(ctx, 'Resigned at the change of administration');
  }
  if (getProfession(job.professionId)?.sector === 'federal' && (job.grade ?? 0) >= 8 && !state.prompts.some((p) => p.type === 'civilService.newAdmin')) {
    ctx.prompt({ type: 'civilService.newAdmin', icon: '🏛️', title: 'The New Administration', text: 'The new administration\'s political appointees have arrived with a mandate to change your agency\'s direction. A career executive serves whoever wins.', options: [
      { id: 'serve', label: '🫡 Serve the new team', hint: 'The career service\'s way' },
      { id: 'resign', label: '🚪 Resign on principle' },
    ] });
  }
}

/** A former senior official in private work, asked back as a political appointee. */
function wayBack(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const y = yearNow(state);
  if (!isUS(state) || y < 1933 || !TURNOVERS.includes(y) || state.character.age > 68) return;
  if (!job || job.sector !== 'private' || (job.grade ?? 0) < 7) return;
  const past = (state.career.history ?? []).some((h) => getProfession(h.professionId)?.sector === 'federal' && (h.peakGrade ?? 0) >= 7);
  if (!past || state.prompts.some((p) => p.type === 'civilService.wayBack') || !sideRng(state).chance(0.35)) return;
  ctx.prompt({ type: 'civilService.wayBack', icon: '🏛️', title: 'A Call from the Transition Team', text: 'The incoming administration\'s transition team remembers your years in government. They want you back as a Deputy Assistant Secretary: a political appointment, at a fraction of your private salary, for as long as the administration lasts.', options: [
    { id: 'accept', label: '🏛️ Go back in', hint: 'Public service, a pay cut, and out when the administration goes' },
    { id: 'decline', label: '💼 Stay where you are' },
  ] });
}

export const CivilServiceModule = {
  id: 'civilService',
  // After the career's year (30) and the city agencies (30.3).
  order: 30.4,
  onAgeUp(ctx) {
    spoils(ctx);
    newAdministration(ctx);
    wayBack(ctx);
  },
  actions: {
    /** Move to another department at your grade (once a year): arg is the profession id. */
    transfer(ctx, professionId) {
      const { state } = ctx;
      const job = state.career.job;
      const opt = transferOptions(state).find((o) => o.p.id === professionId);
      if (!job || !opt) return ctx.toast('No such transfer.', 'warn');
      if (yearlyCount(state, 'civilService.transfer')) return ctx.toast('One transfer request a year.', 'warn');
      bumpYearly(state, 'civilService.transfer');
      const odds = clamp(0.3 + ((job.performance ?? 55) - 55) / 70 - (job.warnings ?? 0) * 0.1, 0.05, 0.85);
      if (!ctx.rng.chance(odds)) return ctx.log(`${opt.p.name} turned down your transfer request this year. Try again next year.`, '📭', 'warn');
      const step = job.step;
      const from = job.employer.name;
      leaveJob(ctx, `Transfer to ${opt.p.name}`);
      const nj = hire(ctx, { professionId: opt.p.id, levelId: opt.level.id, employer: createEmployer(ctx.rng, state, opt.p, state.character.regionId), step });
      if (nj) { nj.priorService = true; ctx.log(`You transferred from ${from} to ${nj.employer.name} as ${nj.title}, keeping your grade and step.`, '🔁', 'good'); }
      return undefined;
    },
  },
  resolvers: {
    spoils(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'go') { ctx.log('You cleared your desk before the new men arrived.', '🚪', 'info'); return leaveJob(ctx, 'Swept out by the new administration'); }
      const keep = sideRng(state).chance(clamp(0.25 + (state.stats.looks - 50) / 300 + (state.career.job?.performance ?? 50) / 400, 0.1, 0.6));
      if (keep) { ctx.log('A congressman of the new party vouched for you. You kept your place, and the new party\'s assessments.', '🤝', 'good'); return undefined; }
      ctx.log('No letter could save you: a man with the right friends took your desk.', '🎩', 'bad');
      return leaveJob(ctx, 'Swept out by the new administration');
    },
    newAdmin(ctx, data, optionId) {
      if (optionId === 'resign') { ctx.log('You resigned rather than carry out the new direction.', '🚪', 'info'); return leaveJob(ctx, 'Resigned on principle'); }
      ctx.stat('stress', 4);
      return ctx.log('You briefed the new appointees and carried on. Governments change; the career service stays.', '🫡', 'info');
    },
    wayBack(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'accept') return ctx.log('You stayed in the private sector.', '💼', 'info');
      const p = getProfession('ministry');
      const level = p?.levels.find((l) => l.id === 'das');
      if (!level) return undefined;
      leaveJob(ctx, 'Left for a political appointment');
      const nj = hire(ctx, { professionId: 'ministry', levelId: level.id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
      if (nj) {
        nj.appointee = true;
        ctx.log(`You went back into government as ${nj.title} at ${nj.employer.name}: a political appointee, until the administration changes.`, '🏛️', 'milestone');
      }
      return undefined;
    },
  },
};
