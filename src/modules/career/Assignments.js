/**
 * Postings within a rank: in a police force a detective isn't a separate career, it's where a
 * constable, a sergeant or an inspector is posted (CID, the detective bureau, the Kripo). The rank
 * stays (and its insignia); the title changes: Police Constable → Detective Constable, Sergeant →
 * Detective Sergeant, Polizeikommissar → Kriminalkommissar. Other postings keep the title and add
 * the work: traffic, the dog section, firearms, Special Branch, training. Fire services post their
 * people to fire investigation and fire prevention, rescue and hazmat; ambulance services to the air
 * ambulance.
 *
 * Each posting has its year (the Metropolitan Police's Detective Branch in 1842, the first police
 * dogs after the Second World War, armed response units from the late 1960s).
 *
 * job.assignment = { id, since }   (job.posting is something else: a duty station abroad)
 * The separate detective rungs of the old ladders are folded into postings (Ladder.js).
 */
import { clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { getProfession } from './JobTrees.js';
import { levelById, isAssignmentLevel, ladderFor } from './Ladder.js';
import { yearNow } from '../world/Eras.js';

const ccOf = (state) => state.character.countryId ?? 'US';
export const POLICE_FAMILY = ['police', 'transitPolice', 'airportPolice', 'universityPolice', 'sheriff', 'statePolice'];
export const FIRE_FAMILY = ['fire', 'airportFire', 'stateFire'];
export const EMS_FAMILY = ['ems'];
/** Other services whose specialist work is a posting, not a rung: the family each career belongs to. */
const OTHER_FAMILY = { borderPatrol: 'border', corrections: 'corrections', jail: 'corrections', gameWarden: 'warden' };
const familyOf = (profession) => {
  const id = profession?.template ?? profession?.id;
  return POLICE_FAMILY.includes(id) ? 'police' : FIRE_FAMILY.includes(id) ? 'fire' : EMS_FAMILY.includes(id) ? 'ems' : OTHER_FAMILY[id] ?? null;
};

/** Where the detective ranks were founded: CID in London 1842/1878, New York's bureau 1857, the Sûreté 1812. */
const CID_FROM = { GB: 1842, IE: 1858, US: 1857, FR: 1812, DE: 1872, AT: 1872, IT: 1890, ES: 1908, JP: 1881, AU: 1862, CA: 1870, NZ: 1886, IN: 1902, '*': 1880 };
/** The detective branch's own name, where a rank doesn't simply take "Detective". */
const CID_NAME = { GB: 'CID', IE: 'the Detective Branch', US: 'the Detective Bureau', FR: 'la police judiciaire', DE: 'the Kriminalpolizei', AT: 'the Kriminalpolizei', IT: 'the Squadra Mobile', ES: 'the Policía Judicial', NL: 'the Recherche', BE: 'the Recherche', JP: 'the criminal investigation division', '*': 'the criminal investigation department' };
const ENGLISH = ['US', 'GB', 'IE', 'AU', 'NZ', 'CA', 'ZA', 'IN', 'SG', 'JM', 'NG', 'KE', 'GH', 'PK', 'MY', 'HK', 'MT', 'BS', 'TT', 'BB'];

/** The postings, by service. title(job, base) gives the posted title, or null to keep the rank's. */
export const ASSIGNMENTS = {
  police: [
    { id: 'cid', icon: '🕵️', name: (s) => CID_NAME[ccOf(s)] ?? CID_NAME['*'], from: (s) => CID_FROM[ccOf(s)] ?? CID_FROM['*'], minYears: 2, abilities: ['audit'], pay: 1.04, detective: true,
      blurb: 'Plain clothes, case files, interviews and informants. Murders, robberies and frauds are yours to solve.' },
    { id: 'traffic', icon: '🏍️', name: (s) => (ccOf(s) === 'GB' && yearNow(s) >= 2000 ? 'Roads Policing' : 'Traffic'), from: () => 1925, minYears: 1, blurb: 'Motor patrols, crashes, drink-drivers and the fast roads.' },
    { id: 'k9', icon: '🐕', name: (s) => (ENGLISH.includes(ccOf(s)) && ccOf(s) !== 'US' ? 'the Dog Section' : 'K-9'), from: () => 1946, minYears: 2, blurb: 'You and your dog: tracking, searches and the fights nobody else can break up.' },
    { id: 'armed', icon: '🎯', name: (s) => (ccOf(s) === 'US' ? 'SWAT' : ccOf(s) === 'GB' ? 'the Firearms Unit' : 'the tactical unit'), from: (s) => (ccOf(s) === 'US' ? 1968 : 1966), minYears: 3, pay: 1.03, blurb: 'Armed response, raids and sieges. Long waits, short moments.' },
    { id: 'special', icon: '🗂️', name: (s) => (ccOf(s) === 'GB' || ccOf(s) === 'IE' ? 'Special Branch' : ccOf(s) === 'US' ? 'the Intelligence Division' : 'political intelligence'), from: (s) => (ccOf(s) === 'GB' ? 1883 : 1910), minYears: 4, abilities: ['audit'], detective: true, blurb: 'Anarchists, spies, protection of ministers; files that never see a court.' },
    { id: 'training', icon: '🎓', name: () => 'the training school', from: () => 1890, minYears: 5, blurb: 'Teaching recruits the job you learned the hard way.' },
  ],
  fire: [
    { id: 'investigation', icon: '🔥', name: () => 'Fire Investigation', from: () => 1920, minYears: 3, abilities: ['inspect', 'arrest'], pay: 1.03, blurb: 'Cause and origin: accidents, insurance jobs and arson.' },
    { id: 'prevention', icon: '📋', name: () => 'Fire Prevention', from: () => 1910, minYears: 2, abilities: ['inspect'], blurb: 'Inspections, fire certificates and the talk to every school in town.' },
    { id: 'rescue', icon: '🪢', name: () => 'Technical Rescue', from: () => 1960, minYears: 3, blurb: 'Ropes, collapses, water and cutting people out of wrecks.' },
    { id: 'hazmat', icon: '☣️', name: () => 'Hazardous Materials', from: () => 1975, minYears: 3, blurb: 'Chemical spills, gas leaks and the suits.' },
    { id: 'training', icon: '🎓', name: () => 'the training centre', from: () => 1920, minYears: 5, blurb: 'Teaching recruits the job you learned the hard way.' },
  ],
  ems: [
    { id: 'air', icon: '🚁', name: () => 'the air ambulance', from: (s) => (ccOf(s) === 'US' ? 1972 : 1987), minYears: 3, pay: 1.04, blurb: 'Helicopter medicine: the worst calls, the fastest flights.' },
    { id: 'tactical', icon: '🛡️', name: () => 'tactical medicine', from: () => 1990, minYears: 3, blurb: 'Medics who go in with the armed police.' },
  ],
  // `rung`: the old ladder rung this posting replaces; a line officer posted here takes that rung's title.
  border: [
    { id: 'bortac', icon: '🎯', rung: 'bortac', name: (s) => (ccOf(s) === 'US' ? 'BORTAC' : 'the tactical unit'), from: (s) => (ccOf(s) === 'US' ? 1984 : 1990), minYears: 3, pay: 1.04, blurb: 'The tactical unit: high-risk warrants, smuggling cells, deployments abroad. Brutal selection.' },
    { id: 'borstar', icon: '🧗', name: (s) => (ccOf(s) === 'US' ? 'BORSTAR' : 'search and rescue'), from: (s) => (ccOf(s) === 'US' ? 1998 : 2000), minYears: 3, pay: 1.02, blurb: 'Search, trauma and rescue: the migrants lost in the desert and the agents hurt in it.' },
    { id: 'k9', icon: '🐕', name: () => 'the canine unit', from: () => 1986, minYears: 2, blurb: 'You and your dog at the checkpoints: drugs, people hidden in trucks.' },
    { id: 'horse', icon: '🐎', name: () => 'the horse patrol', from: () => 1924, minYears: 2, blurb: 'Mounted patrols in country no truck can cross.' },
    { id: 'training', icon: '🎓', name: () => 'the academy', from: () => 1934, minYears: 5, blurb: 'Teaching trainees tracking, law, Spanish and the line.' },
  ],
  corrections: [
    { id: 'investigation', icon: '🔍', rung: 'investigator', name: () => 'investigations', from: () => 1950, minYears: 3, abilities: ['audit'], pay: 1.03, blurb: 'Contraband, assaults and staff corruption: the prison\'s own detectives.' },
    { id: 'gang', icon: '🧢', rung: 'gang', name: () => 'gang intelligence', from: () => 1985, minYears: 3, abilities: ['audit'], pay: 1.03, blurb: 'Who runs which tier, which letters carry orders, and who will be hit next.' },
    // Prison tactical teams spread after Attica (1971); the year here is approximate.
    { id: 'cert', icon: '🛡️', name: () => 'the emergency response team', from: () => 1975, minYears: 3, pay: 1.02, blurb: 'Cell extractions, riots and searches in full kit.' },
    { id: 'classification', icon: '🗂️', rung: 'classification', name: () => 'classification', from: () => 1960, minYears: 2, blurb: 'Who goes where: security levels, cellmates and who must never share a yard.' },
    { id: 'reentry', icon: '🚪', rung: 'reentry', name: () => 'reentry programmes', from: () => 1995, minYears: 3, blurb: 'Jobs, IDs and housing for the ones about to walk out.' },
    { id: 'training', icon: '🎓', name: () => 'the training academy', from: () => 1960, minYears: 5, blurb: 'Teaching new officers to keep their heads on the tiers.' },
  ],
  warden: [
    { id: 'investigation', icon: '🔍', rung: 'investigator', name: () => 'wildlife crimes investigation', from: () => 1950, minYears: 3, abilities: ['audit'], pay: 1.03, blurb: 'Poaching rings, illegal trade in game and fish, undercover buys.' },
    { id: 'aviation', icon: '🛩️', rung: 'pilot', name: () => 'the aviation unit', from: () => 1946, minYears: 3, pay: 1.04, blurb: 'Flying game counts, spotting night hunters and searching for the lost.' },
    { id: 'marine', icon: '🚤', name: () => 'marine enforcement', from: () => 1960, minYears: 2, blurb: 'The lakes and the coast: boating, fishing limits and drownings.' },
    { id: 'training', icon: '🎓', name: () => 'the training academy', from: () => 1960, minYears: 5, blurb: 'Teaching cadets the law, the woods and the boat.' },
  ],
};

/**
 * Postings that are the same duty as a service's own side list, kept in step so each shows once:
 * the police specialty units (PoliceLife UNITS), the fire special teams (FireLife TEAMS), the
 * ambulance special assignments (EmsLife ASSIGNMENTS).
 */
export const LINKED = {
  police: { k9: 'k9', armed: 'swat', traffic: 'traffic', training: 'instructor' },
  fire: { hazmat: 'hazmat', rescue: 'techRescue', training: 'training' },
  ems: { tactical: 'tactical' },
};
export const UNIT_OF_POSTING = LINKED.police;
/** The side-list ids that a posting open to you already covers (hidden from that list). */
export const linkedShown = (state, family) => assignmentsFor(state).map((o) => LINKED[family]?.[o.def.id]).filter(Boolean);

/** Put the side duty that goes with a posting on (or take it off) as the posting starts or ends. */
function syncLinked(state, job, postId, on) {
  const fam = familyOf(getProfession(job.professionId));
  const side = LINKED[fam]?.[postId];
  if (fam === 'police' && state.police) {
    // Police: one posting or unit at a time.
    if (on) state.police.unit = side ?? null;
    else if (state.police.unit === side) state.police.unit = null;
    return;
  }
  const list = fam === 'fire' ? state.fireLife?.teams : fam === 'ems' ? state.ems?.assignments : null;
  if (!list || !side) return;
  if (on) list[side] ??= state.character.age; else delete list[side];
}

/** The uniformed rank each old detective rung stands for (for saves made before postings). */
const RANK_OF = { bortac: ['senior', 'agent'], gang: ['senior', 'officer'], classification: ['senior', 'officer'], reentry: ['senior', 'officer'], pilot: ['warden'], detective: ['senior', 'officer', 'deputy', 'trooper'], seniorDetective: ['senior', 'officer'], investigator: ['senior', 'deputy', 'trooper', 'engineer', 'firefighter', 'warden'], majorCrimes: ['senior', 'trooper'], detSergeant: ['sergeant'], detLieutenant: ['lieutenant'], detCaptain: ['captain'], inspector: ['engineer', 'firefighter'] };
/** The detective rung whose (localised) title a rank takes in CID. */
const DET_OF = { officer: ['detective', 'investigator'], senior: ['detective', 'investigator'], deputy: ['investigator'], trooper: ['investigator'], sergeant: ['detSergeant'], lieutenant: ['detLieutenant'], captain: ['detCaptain'] };

/** The posted title: the detective rung's own title where the service has one, else "Detective" + rank. */
export function assignedTitle(state, job, base = job.baseTitle ?? job.title) {
  const a = job.assignment && defOf(job);
  if (!a) return base;
  const fam = familyOf(getProfession(job.professionId));
  if (a.detective && a.id === 'cid') {
    // Already a detective's title (a Detective, a Detective Sergeant): the posting adds nothing to it.
    if (/\bDetective\b|\bInvestigator\b|^Kriminal/.test(base)) return base;
    const prof = getProfession(job.professionId);
    const det = (DET_OF[job.levelId] ?? []).find((id) => job.titleMap?.[id] || prof.levels.some((l) => l.id === id));
    const local = det && (job.titleMap?.[det] ?? prof.levels.find((l) => l.id === det)?.title);
    // A line detective's grade within the bureau (NYPD Third, Second, First Grade; LAPD Detective I–III).
    const g = DET_LINE.test(job.levelId) ? job.assignment?.grade ?? 0 : 0;
    if (g && local) return gradedTitle(local, g, job.titleMap?.seniorDetective ?? prof.levels.find((l) => l.id === 'seniorDetective')?.title);
    if (local && !/Senior|Major Case|\(/.test(local)) return local;
    if (ENGLISH.includes(ccOf(state))) {
      const rank = base.replace(/^(Police|Senior Patrol|Patrol|Sheriff's|State)\s+/, '');
      if (/^(Officer|Deputy Sheriff|Deputy|Trooper|State Trooper)$/.test(rank)) return g ? gradedTitle('Detective', g, 'Senior Detective') : 'Detective';
      return `Detective ${rank}`;
    }
    if (['DE', 'AT', 'CH'].includes(ccOf(state)) && /^Polizei/.test(base)) return base.replace(/^Polizei/, 'Kriminal');
    return `${base}, ${unitOf(CID_NAME[ccOf(state)] ?? CID_NAME['*'])}`;
  }
  // A line officer posted to work that used to be its own rung takes that rung's title (Gang Intelligence Officer, Warden Pilot).
  if (a.rung) {
    const prof = getProfession(job.professionId);
    const lvl = levelById(prof, job.levelId);
    const own = job.titleMap?.[a.rung] ?? prof.levels.find((l) => l.id === a.rung)?.title;
    if (own && lvl?.track === 'shared') return own;
  }
  if (fam === 'fire' && ['investigation', 'prevention'].includes(a.id) && /^(Firefighter|Driver\/Engineer|Fire ?fighter)$/.test(base)) return a.id === 'investigation' ? 'Fire Investigator' : 'Fire Inspector';
  return `${base}, ${unitOf(a.name(state))}`;
}
/** A posting's name as a title's unit: "the training school" → "Training School", "la police judiciaire" → "Police judiciaire". */
function unitOf(name) {
  const english = /^the /.test(name);
  const bare = name.replace(/^(the|la|le|les|die|der) /, '');
  if (!english) return bare[0].toUpperCase() + bare.slice(1);
  return bare.replace(/\b([a-z])([a-z]*)/g, (w, c, r) => (['of', 'and'].includes(w) ? w : c.toUpperCase() + r));
}
/** The line ranks that hold detective grades (sergeants and above have their own ranks). */
const DET_LINE = /^(officer|senior|deputy|trooper|court)$/;
/** A detective's title one or two grades up: Third → Second → First Grade; I → II → III; else Senior. */
function gradedTitle(base, g, top) {
  if (/Third Grade/.test(base)) return base.replace('Third Grade', g >= 2 ? 'First Grade' : 'Second Grade');
  if (/Detective I$/.test(base)) return base.replace(/I$/, g >= 2 ? 'III' : 'II');
  if (g >= 2 && top && top !== base) return top;
  return g >= 2 ? `Senior ${base}` : `${base} II`;
}
const defOf = (job) => {
  const fam = familyOf(getProfession(job.professionId));
  return (ASSIGNMENTS[fam] ?? []).find((a) => a.id === job.assignment?.id) ?? null;
};

/** The postings open to you now: [{ def, ok, reason }]. */
export function assignmentsFor(state) {
  const job = state.career?.job;
  if (!job) return [];
  let prof;
  try { prof = getProfession(job.professionId); } catch { return []; }
  const fam = familyOf(prof);
  if (!fam) return [];
  const level = levelById(prof, job.levelId);
  const training = /recruit|cadet|trainee/i.test(job.levelId);
  return ASSIGNMENTS[fam].map((def) => {
    const from = def.from(state);
    const years = job.yearsAtEmployer ?? 0;
    const reason = yearNow(state) < from ? `Not yet (from ${from})`
      : training ? 'Finish your training first'
      : years < def.minYears ? `${def.minYears} years in the job first`
      : (level?.abilities ?? []).includes('exec') ? 'You run the service now'
      : null;
    return { def, ok: !reason, reason };
  });
}

/** Re-apply the posted title and pay after a promotion or a pay review. */
export function applyAssignment(state, job) {
  if (!job) return;
  const a = job.assignment ? defOf(job) : null;
  if (!a) { delete job.assignment; if (job.baseTitle) job.title = job.baseTitle; delete job.baseTitle; delete job.assignmentPay; return; }
  job.baseTitle ??= job.title;
  job.title = assignedTitle(state, job, job.baseTitle);
  // Each detective grade up pays more (in New York a first-grade detective earns about a lieutenant's pay).
  const g = a.id === 'cid' && DET_LINE.test(job.levelId) ? job.assignment.grade ?? 0 : 0;
  if (a.pay || g) job.assignmentPay = Math.round((a.pay ?? 1) * (1 + 0.07 * g) * 1000) / 1000; else delete job.assignmentPay;
  for (const ab of a.abilities ?? []) if (!job.abilities.includes(ab)) job.abilities.push(ab);
}

/** A job sitting on an old detective rung becomes the matching rank, posted to CID (or fire investigation). */
export function migrateAssignmentLevel(state, job, applyLevel) {
  if (!job) return false;
  let prof;
  try { prof = getProfession(job.professionId); } catch { return false; }
  const level = levelById(prof, job.levelId);
  if (!level || !isAssignmentLevel(prof, level)) return false;
  const ladder = ladderFor(prof, job.employer?.size);
  const rank = (RANK_OF[job.levelId] ?? []).map((id) => ladder.find((l) => l.id === id)).find(Boolean)
    ?? [...ladder].filter((l) => l.grade <= level.grade && !/recruit|cadet|trainee/.test(l.id)).sort((a, b) => b.grade - a.grade)[0];
  if (!rank) return false;
  const fam = familyOf(prof);
  applyLevel(job, rank);
  const byRung = (ASSIGNMENTS[fam] ?? []).find((d) => d.rung === job.levelId)?.id;
  job.assignment = { id: byRung ?? (fam === 'fire' ? (job.levelId === 'inspector' ? 'prevention' : 'investigation') : 'cid'), since: state.character.age };
  delete job.baseTitle;
  applyAssignment(state, job);
  return true;
}

export const AssignmentsModule = {
  id: 'assignments',
  order: 9.5,
  setup(engine) {
    engine.bus.on('career:promoted', ({ ctx }) => { const job = ctx?.state.career?.job; if (job?.assignment) { delete job.baseTitle; applyAssignment(ctx.state, job); } });
    // Left through the police specialty units (PoliceLife): back to the rank's own title.
    engine.bus.on('assignments:left', ({ ctx }) => { const job = ctx?.state.career?.job; if (job) applyAssignment(ctx.state, job); });
    // Selected for a unit through a scene (career/Scenes.js): that is the posting.
    engine.bus.on('assignments:posted', ({ ctx, id }) => {
      const job = ctx?.state.career?.job;
      if (!job || job.assignment?.id === id || !assignmentsFor(ctx.state).some((o) => o.def.id === id)) return;
      if (job.assignment) { syncLinked(ctx.state, job, job.assignment.id, false); delete job.assignment; applyAssignment(ctx.state, job); }
      job.assignment = { id, since: ctx.state.character.age };
      delete job.baseTitle;
      applyAssignment(ctx.state, job);
      syncLinked(ctx.state, job, id, true);
    });
    // Left a fire team or ambulance assignment that is your posting's own work: the posting ends too.
    engine.bus.on('assignments:sideLeft', ({ ctx, family, id }) => {
      const job = ctx?.state.career?.job;
      if (!job?.assignment || LINKED[family]?.[job.assignment.id] !== id) return;
      const name = defOf(job)?.name(ctx.state) ?? 'your posting';
      delete job.assignment;
      applyAssignment(ctx.state, job);
      ctx.log(`That ended your posting to ${name}: back to general duties as ${job.title}.`, '↩️', 'info');
    });
  },
  actions: {
    /** Ask for a posting. arg: assignment id */
    request(ctx, id) {
      const { state, rng } = ctx;
      const job = state.career?.job;
      const opt = assignmentsFor(state).find((o) => o.def.id === id);
      if (!job || !opt) return;
      if (!opt.ok) return ctx.toast(opt.reason, 'warn');
      if (yearlyCount(state, 'assignments.request')) return ctx.toast('You\'ve already put in for a posting this year.', 'warn');
      bumpYearly(state, 'assignments.request');
      const odds = clamp(0.3 + ((job.performance ?? 55) - 50) / 80 + (job.boss ?? 50) / 400, 0.15, 0.9);
      if (!rng.chance(odds)) return ctx.log(`You put in for ${opt.def.name(state)}. No vacancy this year: someone with a better word from the guv'nor got it.`, opt.def.icon, 'info');
      if (job.assignment) { syncLinked(state, job, job.assignment.id, false); delete job.assignment; applyAssignment(state, job); }
      job.assignment = { id, since: state.character.age };
      delete job.baseTitle;
      applyAssignment(state, job);
      // A posting is also the unit or team that does that work (a police posting takes you out of any other unit).
      syncLinked(state, job, id, true);
      ctx.log(`You were posted to ${opt.def.name(state)}: you're ${job.title} now.`, opt.def.icon, 'good');
    },
    /** Back to general duties (back into uniform). */
    leave(ctx) {
      const job = ctx.state.career?.job;
      if (!job?.assignment) return;
      const name = defOf(job)?.name(ctx.state) ?? 'your posting';
      syncLinked(ctx.state, job, job.assignment.id, false);
      delete job.assignment;
      applyAssignment(ctx.state, job);
      ctx.log(`You left ${name} and went back to general duties as ${job.title}.`, '↩️', 'info');
    },
  },
  onAgeUp(ctx) {
    const job = ctx.state.career?.job;
    if (!job) return;
    migrateAssignmentLevel(ctx.state, job, applyLevelRef);
    // Detective grades: years in the bureau and a good record bring Second Grade, then First.
    const a = job.assignment;
    if (a?.id === 'cid' && DET_LINE.test(job.levelId) && (a.grade ?? 0) < 2) {
      const years = ctx.state.character.age - (a.since ?? ctx.state.character.age);
      const need = (a.grade ?? 0) === 0 ? 4 : 8;
      if (years >= need && (job.performance ?? 55) >= 65 && ctx.rng.chance(0.5)) {
        a.grade = (a.grade ?? 0) + 1;
        applyAssignment(ctx.state, job);
        ctx.log(`You were promoted to ${job.title}: more pay, and the cases nobody else can close.`, '🕵️', 'milestone');
        return;
      }
    }
    if (job.assignment) applyAssignment(ctx.state, job);
  },
};

/** Set by CareerEngine (it owns applyLevel); avoids an import cycle. */
let applyLevelRef = (job, level) => { job.levelId = level.id; job.title = level.title; job.track = level.track; job.grade = level.grade; job.abilities = [...level.abilities]; };
export const setApplyLevel = (fn) => { applyLevelRef = fn; };
