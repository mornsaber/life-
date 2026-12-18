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
 *                     post in the defence department, where the law gives veterans preference.
 *
 * What exists is the law's business, not a setting (politics/StatuteBook.js; a bill can change it):
 *   policeCivilians         civilianisation: analysts, scenes-of-crime examiners, civilian managers.
 *                           Before it, the civilian side stops at the records office and the bench.
 *   communitySupportOfficers  uniformed civilian patrol (America's CSOs, England's PCSOs from 2002):
 *                           designated powers, and a common road to the constable's oath.
 *   fireSafetyCivilians     civilian fire prevention, inspection and plans review.
 *   veteransPreference      veterans to the front of the list for the defence department's posts.
 *   seniorExecutiveService  the top rung of the defence civilian ladder.
 * The rungs a law hasn't opened are skipped on the way up (career/Ladder.js LEVEL_SKIPS).
 *
 * And the politics of it, year by year:
 *   The law arrives     civilian posts open in your force; the new PCSOs are on the beat.
 *   Civilianisation     with money tight, desk posts held by sworn officers are civilianised: back
 *                       to the street, or stay on the desk as a civilian with your pay protected.
 *   Cuts                when the police budget is cut, civilian staff go first: voluntary
 *                       redundancy, or take your chances.
 *   Strikes             civilian staff may strike where unions are lawful; their sworn colleagues may not.
 *   Designated powers   a PCSO's half-hour detention, fixed penalties, and the "plastic police" jibes.
 *
 * state.career.job.protectedPay = { salary, until }; state.civilianLaws = { [statute]: yearSeen }
 */
import { hire, leaveJob, applyLevel } from './CareerEngine.js';
import { getProfession, PROFESSIONS, professionsFor } from './JobTrees.js';
import { createEmployer } from './Employers.js';
import { eraWorkBlock, eraHidden, getEraState, yearNow, addEraWorkRule } from '../world/Eras.js';
import { statuteIn, STATUTES } from '../politics/StatuteBook.js';
import { LEVEL_SKIPS } from './Ladder.js';
import { budgetOf } from '../publicsafety/ServiceBudget.js';
import { isServiceHead } from '../publicsafety/ChiefsOffice.js';
import { Random } from '../../core/Random.js';

/** The sworn careers and the civilian posts in the same agency. */
const POLICE = ['police', 'sheriff', 'statePolice', 'transitPolice', 'universityPolice', 'airportPolice', 'gendarmerie', 'colonialPolice'];
const FIRE = ['fire', 'stateFire', 'airportFire'];
export const CIVILIAN_FOR = Object.fromEntries([...POLICE.map((id) => [id, ['policeStaff', 'communityOfficer', 'crimeScene']]), ...FIRE.map((id) => [id, ['fireCivilian']])]);
export const SWORN_FOR = { policeStaff: 'police', communityOfficer: 'police', crimeScene: 'police', fireCivilian: 'fire' };

const safeProf = (id) => { try { return getProfession(id); } catch { return null; } };
const base = (job) => { const p = safeProf(job?.professionId); return p?.template ?? p?.id ?? job?.professionId; };
const open = (state, id) => { const p = safeProf(id) ?? PROFESSIONS[id]; return Boolean(p && !eraHidden(state, p) && !eraWorkBlock(state, p)); };
const rngOf = (state, salt) => new Random((((state.world?.seed ?? 7) * 2741) ^ (state.character.age * 131 + salt)) >>> 0);

/** The level of the other side's ladder nearest your grade (not above it), from the bottom. */
/** A rung the law of the day hasn't opened yet. */
export const closedByLaw = (state, level) => Boolean(level?.statute && state && !statuteIn(state, level.statute));
function levelFor(prof, grade, mgmt, state) {
  const lv = prof.levels.filter((l) => ((l.track === 'mgmt') === Boolean(mgmt) || l.track === 'shared') && !closedByLaw(state, l));
  return [...lv].reverse().find((l) => (l.grade ?? 0) <= grade) ?? prof.levels[0];
}

/** Where you could cross to, from the job you hold now. */
export function crossings(state) {
  const job = state.career?.job;
  if (!job) return [];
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
  const level = toSworn ? prof.levels[0] : levelFor(prof, job.grade ?? 2, job.track === 'mgmt', state);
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

let wired = false;
const CIVIL_LAWS = ['policeCivilians', 'communitySupportOfficers', 'fireSafetyCivilians', 'veteransPreference', 'seniorExecutiveService'];
/** The civilian-staff laws in force here this year, for the Career tab: [{ id, name, icon, on, effect }]. */
const LAW_SIDE = { policeCivilians: ['police'], communitySupportOfficers: ['police'], fireSafetyCivilians: ['fire'], veteransPreference: ['defence'], seniorExecutiveService: ['defence'] };
export const civilianLaws = (state) => CIVIL_LAWS.map((id) => ({ id, name: STATUTES[id].name, icon: STATUTES[id].icon, on: statuteIn(state, id), effect: STATUTES[id].effect, side: LAW_SIDE[id] }));
const POLICE_SIDE = ['policeStaff', 'crimeScene', ...POLICE];
const FIRE_SIDE = ['fireCivilian', ...FIRE];
/** Which side of the services a job is on: 'police', 'fire', 'defence' or null. */
export const civilianSide = (job) => { const id = base(job); return POLICE_SIDE.includes(id) ? 'police' : FIRE_SIDE.includes(id) ? 'fire' : id === 'defenseCivilian' ? 'defence' : null; };

/** Your old pay, kept for a few years after your post was civilianised. */
function protectPay(ctx, job) {
  const pp = job.protectedPay;
  if (!pp) return;
  if (ctx.state.character.age >= pp.until) { delete job.protectedPay; return void ctx.log('Your pay protection ran out: you are on the civilian scale now.', '🛡️', 'info'); }
  const gap = Math.round(pp.salary - (job.salary ?? 0));
  if (gap > 0) ctx.earn(gap, 'Pay protection', { wage: true });
}

/** A law arrives while you work there: the new posts, the new colleagues. */
function lawArrives(ctx, job) {
  const { state } = ctx;
  const id = base(job);
  const seen = (state.civilianLaws ??= {});
  const y = yearNow(state);
  const say = [
    ['policeCivilians', POLICE_SIDE, 'The force is civilianising: civilian analysts, scenes-of-crime examiners and managers, so that warrant cards go back on the street.', '🗂️'],
    ['communitySupportOfficers', POLICE_SIDE, 'The first community support officers are on the beat: blue-trimmed uniforms, no warrant cards, half an hour\'s power to hold someone for a constable.', '🦺'],
    ['fireSafetyCivilians', FIRE_SIDE, 'Fire safety is going civilian: inspectors and plans examiners who never rode an engine.', '📐'],
  ];
  for (const [law, sides, text, icon] of say) {
    if (!sides.includes(id)) continue;
    const on = statuteIn(state, law);
    if (on && seen[law] == null) {
      seen[law] = y;
      // Only news when it came in during your time there.
      const joined = y - (job.yearsAtEmployer ?? 0);
      if ((job.yearsAtEmployer ?? 0) >= 1 && !statuteIn(state, law, state.character.countryId ?? 'US', joined)) { ctx.log(text, icon, 'info'); return true; }
    } else if (!on && seen[law] != null) {
      delete seen[law];
      ctx.log(`${STATUTES[law].name}: repealed. The posts it made are frozen as they stand.`, icon, 'warn');
      return true;
    }
  }
  return false;
}

/** Money, unions and the beat: the year's politics on the civilian side. */
function politics(ctx, job, rng) {
  const { state } = ctx;
  const id = base(job);
  const seen = (job.civilianSeen ??= {});
  const service = POLICE_SIDE.includes(id) ? 'police' : FIRE_SIDE.includes(id) ? 'fire' : null;
  if (!service) return;
  const money = budgetOf(state, service);
  const civilian = isCivilian(id);
  // Campaigning on the law itself: a chief, or a long-serving union member, takes it to the legislature.
  const voice = isServiceHead(state) ? 'chief' : job.unionMember && (job.yearsAtEmployer ?? 0) >= 8 ? 'union' : null;
  const y = yearNow(state);
  if (voice && (seen.lobbied == null || y - seen.lobbied >= 6) && rng.chance(0.1)) {
    const law = (service === 'police' ? ['policeCivilians', 'communitySupportOfficers'] : ['fireSafetyCivilians']).find((l) => STATUTES[l].history(state.character.countryId ?? 'US', 2000) || statuteIn(state, l));
    if (law) {
      seen.lobbied = y;
      const on = statuteIn(state, law);
      const who = voice === 'chief' ? 'As chief, you are asked to give evidence to the committee' : (civilian ? 'Your union' : 'The officers\' federation') + ' wants you to speak for it';
      return void ctx.prompt({ type: 'civilianStaff.lobby', icon: '🏛️', title: on ? `Repeal ${STATUTES[law].name}?` : `For ${STATUTES[law].name}?`, text: `${who}: a bill is coming on ${STATUTES[law].name.toLowerCase()}. ${STATUTES[law].effect}`, options: [
        { id: 'for', label: on ? '✋ Defend it' : '📣 Campaign for it', hint: civilian ? 'More posts like yours' : 'Officers back on the street, or "policing on the cheap"' },
        { id: 'against', label: on ? '📣 Campaign for repeal' : '✋ Oppose it', hint: civilian ? 'Against your own side' : 'Warrant cards, not substitutes' },
        { id: 'quiet', label: '🤐 Keep out of politics', hint: 'The bill takes its course' },
      ], data: { law, on } });
    }
  }
  // Civilianisation drive: a sworn officer long on a desk, the post handed to a civilian.
  if (!civilian && service === 'police' && statuteIn(state, 'policeCivilians') && money < 0.98 && !seen.review
    && (job.yearsAtEmployer ?? 0) >= 10 && state.character.age >= 38 && rng.chance(0.08)) {
    const to = crossings(state).find((c) => c.kind === 'civilian' && c.to === 'policeStaff');
    if (to) {
      seen.review = 1;
      return void ctx.prompt({ type: 'civilianStaff.review', icon: '📋', title: 'The Civilianisation Review', text: 'The review has found your post "does not require police powers". A civilian can do it for two-thirds of the money. You can go back to response policing, or stay on the desk as police staff.', options: [
        { id: 'street', label: '🚓 Back on the street', hint: 'Keep the warrant card; shifts and nights again' },
        { id: 'civ', label: '🗂️ Stay, as a civilian', hint: 'Your pay protected for 3 years, then the civilian scale' },
      ], data: { to: 'policeStaff', protectYears: 3 } });
    }
  }
  if (!civilian) return;
  // Cuts: civilian staff go first.
  if (money < 0.9 && !seen.redundancy && rng.chance(0.2)) {
    seen.redundancy = 1;
    return void ctx.prompt({ type: 'civilianStaff.redundancy', icon: '✂️', title: 'Voluntary Redundancy', text: `The ${service === 'police' ? 'force' : 'service'} has to save money, and the officers' numbers are protected. Civilian posts are being cut: volunteers first.`, options: [
      { id: 'take', label: '📦 Take the package', hint: 'A lump sum, and out' },
      { id: 'stay', label: '🤞 Stay and hope', hint: 'Compulsory redundancies may follow' },
    ], data: {} });
  }
  // A strike: lawful for civilian staff where unions are, never for the sworn.
  if (money < 0.95 && statuteIn(state, 'tradeUnionsLegal') && !seen[`strike${Math.floor(yearNow(state) / 5)}`] && rng.chance(0.06)) {
    seen[`strike${Math.floor(yearNow(state) / 5)}`] = 1;
    return void ctx.prompt({ type: 'civilianStaff.strike', icon: '✊', title: 'Ballot for Action', text: 'Pay has fallen behind for years and the union has balloted the civilian staff: control-room operators, detention officers, records. The officers can\'t strike; you can.', options: [
      { id: 'out', label: '✊ Walk out', hint: 'Two days, and a picket at the station gate' },
      { id: 'in', label: '🚶 Go in', hint: 'Someone has to answer the phones' },
    ], data: {} });
  }
  // A community support officer's designated powers.
  if (job.levelId === 'cso' && rng.chance(0.12)) {
    const lines = statuteIn(state, 'communitySupportOfficers') ? [
      'You held a shoplifter for the full thirty minutes your designated powers allow. The constable arrived at minute twenty-nine.',
      'Someone shouted "plastic police!" from a car. The child you\'d just walked home asked what it meant.',
      'You poured away the cider of three fifteen-year-olds in the park, under your powers to seize alcohol. They\'ll be back tomorrow.',
      'A fixed penalty notice for a dog fouling the war memorial. The owner called his councillor; the councillor thanked you.',
    ] : ['You walked the beat with no warrant card and no powers beyond a citizen\'s, which everyone on the estate seemed to know.'];
    return void ctx.log(rng.pick(lines), '🦺', 'info');
  }
}
const isCivilian = (id) => ['policeStaff', 'communityOfficer', 'crimeScene', 'fireCivilian', 'defenseCivilian'].includes(id);

// Community service / support officers exist only where their law does (England and Wales 2002).
addEraWorkRule((state, profession) => ((profession?.template ?? profession?.id) === 'communityOfficer' && !statuteIn(state, 'communitySupportOfficers') ? 'No community support officers here yet: the law hasn\'t created them' : null));

/** A save from when the community officer was a Police Staff rung: that officer joins their own grades. */
function migrateCso(state) {
  const job = state?.career?.job;
  if (!job || job.levelId !== 'cso' || (getProfession(job.professionId)?.template ?? job.professionId) !== 'policeStaff') return;
  const local = professionsFor(state).find((p) => (p.template ?? p.id) === 'communityOfficer') ?? getProfession('communityOfficer');
  delete job.titleMap;
  job.professionId = local.id;
  applyLevel(job, local.levels.find((l) => l.id === 'officer'));
}

export const CivilianStaffModule = {
  id: 'civilianStaff',
  order: 41,
  init(state) { migrateCso(state); },
  setup(engine) {
    // The rungs a law hasn't opened are passed over on the way up (once, however many engines).
    if (!wired) { wired = true; LEVEL_SKIPS.push((profession, level) => closedByLaw(getEraState(), level)); }
    // Leaving the services with nothing lined up: the defence department's civilian posts, veterans first.
    engine.bus.on('military:discharged', ({ ctx, type }) => {
      const { state } = ctx;
      // Only where the law puts veterans first.
      if (!statuteIn(state, 'veteransPreference') || type === 'kia' || type === 'dishonorable' || state.career?.job || !state.character.alive) return;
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
      if (statuteIn(state, 'veteransPreference') && !state.career?.job && !state.military?.service && open(state, vet)) {
        const p = getProfession(vet);
        return void ctx.prompt({ type: 'civilianStaff.veteran', icon: '🗃️', title: 'A Civilian Post', text: `The ${p.name.toLowerCase()} side has openings, and veterans go to the front of the list. Same base, same mess hall, no uniform.`, options: [
          { id: 'take', label: `🗃️ Take a post: ${(p.levels[1] ?? p.levels[0]).title}` },
          { id: 'no', label: '🙅 Not for me' },
        ], data: { id: vet } });
      }
    }
    const job = state.career?.job;
    if (!job) return;
    // Pay protection runs whatever else happens this year.
    protectPay(ctx, job);
    if (state.prompts.some((p) => p.type.startsWith('civilianStaff.'))) return;
    if (lawArrives(ctx, job)) return;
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
    if (SWORN_FOR[id] && !seen.academy && (job.yearsAtEmployer ?? 0) >= 2 && rng.chance(job.levelId === 'cso' ? 0.3 : 0.15)) {
      const c = crossings(state).find((x) => x.kind === 'sworn' && !x.disabled);
      if (!c) return;
      seen.academy = 1;
      ctx.prompt({ type: 'civilianStaff.academy', icon: '🎓', title: 'The Academy', text: `Your supervisor has noticed how you work, and the ${SWORN_FOR[id] === 'fire' ? 'fire chief' : 'chief'} wants to sponsor you for the next academy class. You would start again as a recruit, but in a department that already knows you.`, options: [
        { id: 'go', label: c.label, hint: c.hint },
        { id: 'stay', label: '🗂️ Stay a civilian' },
      ], data: { to: c.to } });
      return;
    }
    politics(ctx, job, rng);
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
    review(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'street') { ctx.stat('stress', 6); return ctx.log('You handed the desk to a civilian and went back on the street, on nights, at your age.', '🚓', 'warn'); }
      const before = state.career.job?.salary ?? 0;
      if (!crossOver(ctx, data.to, 'Your post was civilianised. ')) return undefined;
      const years = data.protectYears ?? 3;
      state.career.job.protectedPay = { salary: before, until: state.character.age + years };
      return ctx.log(`Your old pay is protected for ${years} years, then you go onto the civilian scale.`, '🛡️', 'info');
    },
    lobby(ctx, data, optionId) {
      const { state } = ctx;
      const { law, on } = data;
      if (optionId === 'quiet') return ctx.log('You kept out of it. The bill took its course without you.', '🤐', 'info');
      const want = (optionId === 'for') === true ? true : false;
      // A voice from the service moves a bill, sometimes; it only matters where the law would change.
      if (want === on) return ctx.log(`You spoke ${want ? 'for' : 'against'} the law as it stands. It stayed on the books.`, '🏛️', 'info');
      const won = rngOf(state, 0x10b).chance(0.3);
      if (!won) return ctx.log(`You gave evidence and wrote to every member. The bill ${want ? 'died in committee' : 'was defeated'}.`, '🏛️', 'warn');
      const cc = state.character.countryId ?? 'US';
      const laws = (state.laws ??= {});
      if (cc === 'US') (laws.federal ??= {})[law] = want; else ((laws.nations ??= {})[cc] ??= {})[law] = want;
      ctx.stat('happiness', 4);
      return ctx.log(`The bill passed: ${STATUTES[law].name.toLowerCase()} ${want ? 'is law' : 'is repealed'}. Your evidence was quoted in the debate.`, '🏛️', 'milestone');
    },
    redundancy(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      if (!job) return undefined;
      if (optionId === 'take') {
        const months = Math.min(21, Math.max(3, Math.round((job.yearsAtEmployer ?? 1) * 1.5)));
        const pay = Math.round(((job.salary ?? 0) * months) / 12);
        leaveJob(ctx, 'Took voluntary redundancy');
        ctx.earn(pay, 'Voluntary redundancy', { wage: true });
        return ctx.log(`You took voluntary redundancy: ${months} months' pay, and a leaving card from the control room.`, '📦', 'info');
      }
      if (rngOf(state, 0x4ed).chance(0.35)) {
        leaveJob(ctx, 'Made compulsorily redundant', { fired: true });
        ctx.stat('stress', 10);
        return ctx.log('The volunteers weren\'t enough. Your post went in the second round, on statutory terms.', '📦', 'bad');
      }
      return ctx.log('You stayed, and survived the cuts. Three posts on your floor didn\'t; the work did.', '🗂️', 'info');
    },
    strike(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'out') {
        ctx.stat('stress', 4);
        const won = rngOf(state, 0x57f).chance(0.45);
        if (won && state.career.job) state.career.job.salary = Math.round(state.career.job.salary * 1.03);
        return ctx.log(won ? 'The civilian staff walked out for two days: custody, control rooms and the front counters ran on sergeants. The authority found another 3 per cent.' : 'You struck for two days and lost two days\' pay. The offer didn\'t move.', '✊', won ? 'good' : 'warn');
      }
      return ctx.log('You crossed the picket line. Some of your colleagues still don\'t speak to you.', '🚶', 'info');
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
