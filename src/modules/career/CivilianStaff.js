/**
 * Civilian staff as part of the agency, not a separate world: the same force, the same chief, and
 * doors between the two sides.
 *
 *   Sworn → civilian  a police officer or firefighter can move to a civilian post in the same
 *                     department (records, analysis, crime scene, fire prevention), keeping their
 *                     years with the employer: by choice, or offered on light duty after an injury
 *                     or when the job has worn them down.
 *   Civilian → sworn  civilian staff young and fit enough can be put forward for the academy by
 *                     their own department, and join as a recruit.
 *   Veterans          leaving the services with no job lined up, a veteran is offered a civilian
 *                     post in the defence department (veterans' preference).
 *
 * The whole thing is optional: with "Civilian staff jobs" off in Settings (world/Eras.js GAME_OPTIONS),
 * the careers are hidden and nothing here is offered; a job you already hold stays yours.
 */
import { hire, leaveJob } from './CareerEngine.js';
import { getProfession, PROFESSIONS } from './JobTrees.js';
import { createEmployer } from './Employers.js';
import { GAME_OPTIONS, eraWorkBlock, eraHidden } from '../world/Eras.js';
import { Random } from '../../core/Random.js';

/** The sworn careers and the civilian posts in the same agency. */
const POLICE = ['police', 'sheriff', 'statePolice', 'transitPolice', 'universityPolice', 'airportPolice', 'gendarmerie', 'colonialPolice'];
const FIRE = ['fire', 'stateFire', 'airportFire'];
export const CIVILIAN_FOR = Object.fromEntries([...POLICE.map((id) => [id, ['policeStaff', 'crimeScene']]), ...FIRE.map((id) => [id, ['fireCivilian']])]);
export const SWORN_FOR = { policeStaff: 'police', crimeScene: 'police', fireCivilian: 'fire' };

const safeProf = (id) => { try { return getProfession(id); } catch { return null; } };
const base = (job) => { const p = safeProf(job?.professionId); return p?.template ?? p?.id ?? job?.professionId; };
const open = (state, id) => { const p = safeProf(id) ?? PROFESSIONS[id]; return Boolean(p && !eraHidden(state, p) && !eraWorkBlock(state, p)); };
const rngOf = (state, salt) => new Random((((state.world?.seed ?? 7) * 2741) ^ (state.character.age * 131 + salt)) >>> 0);

/** The level of the other side's ladder nearest your grade (not above it), from the bottom. */
function levelFor(prof, grade, mgmt) {
  const lv = prof.levels.filter((l) => (l.track === 'mgmt') === Boolean(mgmt) || !l.track);
  return [...lv].reverse().find((l) => (l.grade ?? 0) <= grade) ?? prof.levels[0];
}

/** Where you could cross to, from the job you hold now. */
export function crossings(state) {
  const job = state.career?.job;
  if (!job || !GAME_OPTIONS.civilianStaff) return [];
  const id = base(job);
  const out = [];
  for (const to of CIVILIAN_FOR[id] ?? []) if (open(state, to)) out.push({ to, kind: 'civilian', label: `🗂️ Move to a civilian post: ${getProfession(to).name}`, hint: 'Same department, same years of service; no more patrol or fireground' });
  const sworn = SWORN_FOR[id];
  if (sworn && open(state, sworn)) {
    const fit = state.character.age <= 44 && (state.stats.fitness ?? 50) >= 45 && (state.stats.health ?? 50) >= 55;
    out.push({ to: sworn, kind: 'sworn', label: `🎓 Apply to the academy: ${getProfession(sworn).name}`, hint: fit ? 'Your department puts you forward; you start as a recruit' : 'Needs age 44 or under, fitness 45+ and good health', disabled: !fit });
  }
  return out;
}

/** Cross to the other side of the same department. */
export function crossOver(ctx, to, reason = '') {
  const { state } = ctx;
  const job = state.career?.job;
  const prof = getProfession(to);
  if (!job || !prof) return false;
  const employer = job.employer;
  const years = job.yearsAtEmployer ?? 0;
  const from = job.title;
  const toSworn = Boolean(SWORN_FOR[base(job)] === to);
  const level = toSworn ? prof.levels[0] : levelFor(prof, job.grade ?? 2, job.track === 'mgmt');
  // Same employer: the old post ends, the new one starts the same day.
  leaveJob(ctx, toSworn ? `Entered the academy at ${employer.name}` : `Moved to a civilian post at ${employer.name}`);
  const ok = hire(ctx, { professionId: prof.id, levelId: level.id, employer });
  if (!ok || !state.career.job) return false;
  state.career.job.yearsAtEmployer = years;
  state.career.job.crossedFrom = from;
  ctx.log(toSworn
    ? `${reason}Your own department put you forward for the academy. After the weeks of drill, law and the range, you were sworn in as a ${state.career.job.title} at ${employer.name}.`
    : `${reason}You handed in your ${/fire/i.test(base(job) ?? '') ? 'helmet' : 'warrant card and gun'} and moved across the corridor: ${state.career.job.title}, still at ${employer.name}, with your ${years} year${years === 1 ? '' : 's'} of service counted.`, toSworn ? '🎓' : '🗂️', 'milestone');
  return true;
}

export const CivilianStaffModule = {
  id: 'civilianStaff',
  order: 41,
  setup(engine) {
    // Leaving the services with nothing lined up: the defence department's civilian posts, veterans first.
    engine.bus.on('military:discharged', ({ ctx, type }) => {
      const { state } = ctx;
      if (!GAME_OPTIONS.civilianStaff || type === 'kia' || type === 'dishonorable' || state.career?.job || !state.character.alive) return;
      const cc = state.character.countryId ?? 'US';
      const id = [cc === 'US' ? 'defenseCivilian' : `${cc.toLowerCase()}_defenseCivilian`].find((k) => safeProf(k) && open(state, k));
      if (id) (state.civilianOffer ??= {}).veteran = id;
    });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    // A veteran still out of work a year on: the defence department's civilian posts, veterans first.
    const vet = state.civilianOffer?.veteran;
    if (vet) {
      delete state.civilianOffer.veteran;
      if (GAME_OPTIONS.civilianStaff && !state.career?.job && !state.military?.service && open(state, vet)) {
        const p = getProfession(vet);
        return void ctx.prompt({ type: 'civilianStaff.veteran', icon: '🗃️', title: 'A Civilian Post', text: `The ${p.name.toLowerCase()} side has openings, and veterans go to the front of the list. Same base, same mess hall, no uniform.`, options: [
          { id: 'take', label: `🗃️ Take a post: ${(p.levels[1] ?? p.levels[0]).title}` },
          { id: 'no', label: '🙅 Not for me' },
        ], data: { id: vet } });
      }
    }
    const job = state.career?.job;
    if (!job || !GAME_OPTIONS.civilianStaff || state.prompts.some((p) => p.type.startsWith('civilianStaff.'))) return;
    const id = base(job);
    const seen = (job.civilianSeen ??= {});
    const rng = rngOf(state, 0xc1f);
    // Light duty: hurt, or worn down by the years, a sworn officer is offered a civilian post in the same department.
    if (CIVILIAN_FOR[id] && !seen.lightDuty && ((state.stats.health ?? 100) < 45 || (state.character.age >= 52 && (state.stats.fitness ?? 100) < 35))) {
      const opts = crossings(state).filter((c) => c.kind === 'civilian');
      if (!opts.length) return;
      seen.lightDuty = 1;
      return void ctx.prompt({ type: 'civilianStaff.lightDuty', icon: '🩹', title: 'Light Duty', text: `${(state.stats.health ?? 100) < 45 ? 'The surgeon won\'t sign you fit for full duty.' : 'The physical is getting harder to pass every year.'} The chief offers you a civilian post in the department instead: the same building, your years of service kept.`, options: [
        ...opts.map((c) => ({ id: c.to, label: c.label.replace('Move to a civilian post: ', 'Take the post: '), hint: c.hint })),
        { id: 'stay', label: '💪 Stay sworn and fight to pass the physical' },
      ], data: {} });
    }
    // A capable civilian, put forward for the academy by their own department.
    if (SWORN_FOR[id] && !seen.academy && (job.yearsAtEmployer ?? 0) >= 2 && rng.chance(0.15)) {
      const c = crossings(state).find((x) => x.kind === 'sworn' && !x.disabled);
      if (!c) return;
      seen.academy = 1;
      ctx.prompt({ type: 'civilianStaff.academy', icon: '🎓', title: 'The Academy', text: `Your supervisor has noticed how you work, and the ${SWORN_FOR[id] === 'fire' ? 'fire chief' : 'chief'} wants to sponsor you for the next academy class. You would start again as a recruit, but in a department that already knows you.`, options: [
        { id: 'go', label: c.label, hint: c.hint },
        { id: 'stay', label: '🗂️ Stay a civilian' },
      ], data: { to: c.to } });
    }
  },
  actions: {
    /** arg: the career to move to (a civilian post in the same department, or the academy). */
    cross(ctx, to) {
      const c = crossings(ctx.state).find((x) => x.to === to);
      if (!c || c.disabled) return ctx.toast(c?.hint ?? 'Not open to you', 'warn');
      crossOver(ctx, to);
    },
  },
  resolvers: {
    lightDuty(ctx, data, optionId) {
      if (optionId === 'stay') { ctx.stat('stress', 6); return ctx.log('You stayed sworn, and worked on passing the physical.', '💪', 'info'); }
      crossOver(ctx, optionId, 'Light duty became a new job. ');
    },
    academy(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('You thanked the chief and stayed on the civilian side.', '🗂️', 'info');
      crossOver(ctx, data.to);
    },
    veteran(ctx, data, optionId) {
      if (optionId !== 'take') return ctx.log('You turned down the civilian post.', '🗃️', 'info');
      const { state } = ctx;
      const p = getProfession(data.id);
      if (!p) return undefined;
      try {
        const ok = hire(ctx, { professionId: p.id, levelId: (p.levels[1] ?? p.levels[0]).id, employer: createEmployer(rngOf(state, 0x7e7), state, p, state.character.regionId) });
        if (ok && state.career.job) ctx.log(`You went back on base as a civilian: ${state.career.job.title}.`, '🗃️', 'milestone');
        else ctx.log('The civilian post went to someone else in the end.', '🗃️', 'info');
      } catch { /* the hiring rules of the day */ }
      return undefined;
    },
  },
};
