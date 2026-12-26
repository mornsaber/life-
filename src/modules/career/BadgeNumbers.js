/**
 * Badge numbers and the words on a badge, kept with the game rather than the drawing so the story can
 * use them too ("Sergeant Diaz, shield 412"): which ranks carry a number, numbering by seniority, the
 * rank word for the ribbon, the rank device, and how colleagues address you.
 */
import { getProfession } from './JobTrees.js';

/** A number that stays with the job (collar numbers and the like): from the employer, the profession and the age you joined. */
export function badgeNumber(job, lo, hi) {
  const k = `${job?.employer?.name ?? ''}|${job?.professionId ?? ''}|${job?.startAge ?? ''}`;
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619) >>> 0;
  return lo + (h % (hi - lo + 1));
}
/** How many sworn members a force has (its real headcount where the org knows it). */
const FORCE_SIZE = { small: 40, medium: 400, large: 3000, enterprise: 15000, mega: 35000 };
/**
 * Badge numbers by seniority, as many departments issue them: badge 1 is the longest-serving member of
 * that rank, a recruit gets the highest number, and the number falls as the senior people ahead of you
 * retire. Each rank band has its own, smaller series: sergeants' shields are numbered among the
 * sergeants, lieutenants', captains' and majors' among the command officers. The top chairs (chief,
 * deputy and assistant chiefs, sheriff, undersheriff, warden, superintendent, director) wear a ranked
 * badge with no number (TOP_BADGE).
 */
export function seniorityNumber(job, tier) {
  const staff = job?.employer?.agencyStaff ?? FORCE_SIZE[job?.employer?.size] ?? 400;
  const pool = Math.max(tier === 'command' ? 3 : 8, Math.round(staff * (tier === 'line' ? 0.85 : tier === 'command' ? 0.035 : 0.12)));
  const years = tier === 'line' ? job?.yearsAtEmployer ?? 0 : job?.yearsInLevel ?? 0;
  const career = tier === 'line' ? 30 : 15;
  const ahead = Math.max(0, 1 - years / career);
  const jitter = (badgeNumber(job, 0, 999) / 999) * 0.15;
  return Math.max(1, Math.round(pool * Math.min(1, ahead * (0.85 + jitter))) + (years < 1 ? 0 : 0));
}
/** The word on the ribbon: the rank, or the service's word for those below sergeant. */
export function rankWord(id, word) {
  const r = String(id ?? '').replace(/_cmd\d+$/, '');
  const W = { recruit: 'RECRUIT', cadet: 'CADET', trainee: 'TRAINEE', trooper: 'TROOPER', deputy: 'DEPUTY', detective: 'DETECTIVE', seniorDetective: 'DETECTIVE', detSergeant: 'SERGEANT', detLieutenant: 'LIEUTENANT', detCaptain: 'CAPTAIN', sergeant: 'SERGEANT', lieutenant: 'LIEUTENANT', captain: 'CAPTAIN', major: 'MAJOR', deputyChief: 'DEP. CHIEF', chief: 'CHIEF', superintendent: 'SUPT.', undersheriff: 'UNDERSHERIFF', deputyWarden: 'DEP. WARDEN', warden: 'WARDEN', investigator: 'INVESTIGATOR', majorCrimes: 'INVESTIGATOR', commander: 'COMMANDER', administrator: 'ADMINISTRATOR', supervisory: 'SUPERVISOR', supervisor: 'SUPERVISOR', firefighter: 'FIREFIGHTER', engineer: 'ENGINEER', inspector: 'INSPECTOR', battalion: 'BATT. CHIEF', emt: 'EMT', paramedic: 'PARAMEDIC', criticalCare: 'PARAMEDIC', flight: 'FLIGHT MEDIC', fto: 'FTO' };
  return W[r] ?? word;
}
/** The chairs at the very top: a ranked badge, no number ("CHIEF" on the ribbon, stars on the seal). */
export const TOP_BADGE = /chief|superintendent|undersheriff|^warden|deputyWarden|associateWarden|director|administrator|regional|commissioner/i;
/** Rank bands for numbering: the line (and its senior grades and specialists), sergeants, and command officers. */
const NUMBERED_LINE = /^(recruit|cadet|trainee|officer|senior|trooper|deputy|court|agent|firefighter|engineer|driver|inspector|emt|paramedic|criticalCare|flight|warden|gang|classification|reentry|investigator|detective|seniorDetective|majorCrimes)$/;
const NUMBERED_SUPER = /^(sergeant|detSergeant|supervisory|fto|supervisor)$/;
export function badgeTier(id) {
  const r = String(id ?? '');
  if (NUMBERED_LINE.test(r)) return 'line';
  if (NUMBERED_SUPER.test(r)) return 'supervisor';
  return 'command';
}
/** The rank device on the badge's centre. */
export function badgeDevice(id) {
  const r = String(id ?? '');
  const cmd = Number(r.match(/_cmd(\d)$/)?.[1] ?? 0);
  if (cmd) return `star${cmd}`;
  if (/^(sergeant|detSergeant|supervisory|supervisor|fto)$/.test(r)) return 'chev3';
  if (/^(lieutenant|detLieutenant)$/.test(r)) return 'bar1';
  if (/^(captain|detCaptain)$/.test(r)) return 'bar2';
  if (/^(major|battalion|commander|watch)$/.test(r)) return 'leaf1';
  if (/^(deputyChief|deputyWarden|deputy_?Chief|assistantChief)$/.test(r)) return 'star2';
  if (/^(undersheriff|superintendent|warden|pail|director|administrator|associateWarden)$/.test(r)) return 'star3';
  if (/^(chief|chiefPatrol|regional)$/.test(r)) return 'star4';
  return null;
}

/** Ranks as people say them: "Officer", "Sergeant", "Detective", "Chief". */
const SPOKEN = { RECRUIT: 'Recruit', CADET: 'Cadet', TRAINEE: 'Trainee', TROOPER: 'Trooper', DEPUTY: 'Deputy', DETECTIVE: 'Detective', SERGEANT: 'Sergeant', LIEUTENANT: 'Lieutenant', CAPTAIN: 'Captain', MAJOR: 'Major', 'DEP. CHIEF': 'Chief', CHIEF: 'Chief', 'SUPT.': 'Superintendent', UNDERSHERIFF: 'Undersheriff', 'DEP. WARDEN': 'Warden', WARDEN: 'Warden', INVESTIGATOR: 'Investigator', COMMANDER: 'Commander', ADMINISTRATOR: 'Administrator', SUPERVISOR: 'Supervisor', FIREFIGHTER: 'Firefighter', ENGINEER: 'Engineer', INSPECTOR: 'Inspector', 'BATT. CHIEF': 'Chief', EMT: 'EMT', PARAMEDIC: 'Paramedic', 'FLIGHT MEDIC': 'Medic', FTO: 'Officer' };
const UNIFORMED = /police|sheriff|constable|trooper|corrections|jail|prison|warden|borderPatrol|fire|^ems$|privateEms|probation/i;
const LINE_WORD = { fire: 'Firefighter', ems: 'Paramedic', sheriff: 'Deputy', statePolice: 'Trooper', corrections: 'Officer', jail: 'Officer', federalPrisons: 'Officer' };
/**
 * How people at work address you, or null for a job without a rank: "Sergeant Diaz, shield 412",
 * "Captain Okafor". Abroad, the rank as the force says it (from the job title) without a number.
 */
const SAID = [[/^Woman Police Constable/, 'WPC'], [/^Police Constable/, 'PC'], [/^Detective Constable/, 'DC'], [/^Detective Sergeant/, 'DS'], [/^Detective Inspector/, 'DI'], [/^Police Sergeant/, 'Sergeant'], [/^Student Officer|^Probationer/, 'PC']];
export function addressOf(state, job = state.career?.job) {
  if (!job) return null;
  const p = getProfession(job.professionId);
  const key = p?.template ?? p?.id ?? job.professionId;
  if (!UNIFORMED.test(key) || /Civilian|policeStaff|crimeScene/.test(key)) return null;
  const last = state.character.lastName ?? '';
  const id = job.acting?.levelId ?? job.levelId;
  const word = rankWord(id, null);
  const us = (state.character.countryId ?? 'US') === 'US';
  // The line rank as the day called it: Patrolman and Policewoman before "Officer", Fireman before "Firefighter".
  const period = /^(?:(?:Qualified|Senior|Probationary|Senior|Recruit|Trainee|Leading) )?(Patrolman|Patrolwoman|Policewoman|Policeman|Fireman|Firewoman|Constable|Deputy|Trooper)\b/.exec(job.title ?? '')?.[1];
  // Abroad, as the rank is said: "PC Wilson", "DS Khan", "Junsa Kato", "Garda O'Connor" — the force's own
  // rank from the title, never an American word for it ("Trooper Kato").
  const said = SAID.find(([re]) => re.test(job.title ?? ''))?.[1];
  const own = String(job.title ?? '').replace(/^(Police|Acting|Temporary|Qualified|Probationary|Trainee|Recruit|Student) /g, '').split(/[ (,]/)[0];
  // At home the rank word (rendered text puts "Firefighter" back to "Fireman" before 1975); abroad the
  // force's own word, unless an acting rank sits above the title.
  // The title wins where the rung is only a place on the ladder: the elected Sheriff sits on the top
  // (undersheriff) rung, and the command rungs above captain carry their own titles ("Chief of Patrol").
  const title = String(job.title ?? '');
  const byTitle = /^(County |High )?Sheriff$/i.test(title) ? 'Sheriff'
    : /_cmd\d+$/.test(String(id)) ? (/Chief/i.test(title) ? 'Chief' : /Commander/i.test(title) ? 'Commander' : /Commissioner/i.test(title) ? 'Commissioner' : /Colonel/i.test(title) ? 'Colonel' : /Major/i.test(title) ? 'Major' : /Inspector/i.test(title) ? 'Inspector' : null)
    : null;
  const spoken = byTitle ?? (word ? SPOKEN[word] ?? null : null);
  let rank = us ? spoken ?? period ?? said ?? LINE_WORD[key] ?? 'Officer' : (job.acting?.levelId && spoken) || period || said || own || spoken;
  if (job.acting?.levelId) rank = `Acting ${rank}`;
  const tier = badgeTier(id);
  const n = us && tier !== 'command' ? seniorityNumber(job, tier) : null;
  const noun = /fire/i.test(key) ? 'badge' : key === 'sheriff' ? 'star' : 'shield';
  return `${rank} ${last}${n != null ? `, ${noun} ${n}` : ''}`.trim();
}

/** The radio as a call comes in: "Sergeant Diaz, shield 412: car versus tree on the bypass." (null if no rank) */
export function radioCall(state, what, where = null) {
  let a = null;
  try { a = addressOf(state); } catch { a = null; }
  if (!a) return null;
  // Before the radio car (the 1930s) the call came by call box, telegraph or a runner from the station.
  const y = (state.character.birthYear ?? 2000) + (state.character.age ?? 0);
  const how = y >= 1933 ? '📻' : '📞';
  return `${how} “${a}: ${what}${where ? `, ${where}` : ''}.”`;
}
