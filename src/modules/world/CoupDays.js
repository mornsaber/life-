/**
 * The real coups, lived as an ordinary citizen (world/Coups.js is the engine for the coups a
 * world invents, and for plotting and ruling one; this is the ones that happened).
 *
 *   The day      the morning the tanks were out and the radio played marches, the decrees that
 *                followed (curfews, bans on gatherings, parties dissolved), and what it meant in
 *                your line of work: civil servants screened or purged, soldiers ordered out,
 *                journalists censored, students and unionists hunted, politicians deposed. Your
 *                party, and your people (Indo-Fijians in 1987, Chinese Indonesians after 1965,
 *                Burma's Indians in 1963), change the odds and the story.
 *   One choice   lie low, join the protest (or, in uniform, refuse the order), or leave by the
 *                Exile routes, unless a LivingHistory episode already asks it for that coup.
 *                A protester the regime marks is offered flight again by world/Exile.js.
 *   The years    a line or two from life under the junta: informers, the disappeared, the curfew.
 *   The return   the elections, truth commissions, trials and amnesty laws, where they came.
 *
 * Data in CoupDaysData.js. Its own random stream.
 * state.coupDays = { seen: { id: year }, lived: { id: true }, under: { id: n }, after: { key: year } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { COUNTRIES } from './Countries.js';
import { flee, unfreeAt } from './Exile.js';
import { ancestryOf } from '../people/Ancestry.js';
import { OFFICES } from '../politics/Offices.js';
import { COUP_DAYS } from './CoupDaysData.js';

const cc = (s) => s.character.countryId ?? 'US';
const rngOf = (s, salt = 0) => new Random((((s.world?.seed ?? 5) * 6151) ^ (yearNow(s) * 389 + 0xc0d + salt)) >>> 0);
const book = (s) => {
  const b = (s.coupDays ??= {});
  b.seen ??= {}; b.lived ??= {}; b.under ??= {}; b.after ??= {};
  return b;
};
const byId = Object.fromEntries(COUP_DAYS.map((c) => [c.id, c]));

/** The year this coup happens in this world, or null (a timeline event that hasn't come). */
export function coupYear(state, coup) {
  if (coup.event) return state.era?.events?.[coup.event]?.year ?? null;
  if (coup.needs && state.era && !state.era.events?.[coup.needs]) return null;
  return coup.year;
}

const inNationalOffice = (state, c) => {
  const o = state.politics?.office;
  return Boolean(o && OFFICES[o.id] && (o.id.startsWith(`${c.toLowerCase()}_`) || OFFICES[o.id].country === c));
};

const ROLE_ORDER = ['politician', 'soldier', 'officer', 'police', 'judge', 'journalist', 'academic', 'teacher', 'doctor', 'civil', 'student', 'unionist', 'left', 'activist'];
/** Who you are, as a junta sees it. */
export function rolesOf(state, c = cc(state)) {
  const r = new Set();
  const job = state.career?.job;
  const p = job?.professionId;
  const svc = state.military?.service;
  if (svc && (svc.nation ?? 'US') === c) r.add(svc.track === 'officer' ? 'officer' : 'soldier');
  if (['police', 'statePolice', 'sheriff'].includes(p)) r.add('police');
  if (p === 'journalism') r.add('journalist');
  if (['judiciary', 'courts'].includes(p)) r.add('judge');
  if (['university', 'college', 'research'].includes(p)) r.add('academic');
  if (p === 'education') r.add('teacher');
  if (['medical', 'nursing'].includes(p)) r.add('doctor');
  if (job && !r.has('police') && !r.has('judge') && (['federal', 'state', 'public'].includes(job.sector) || ['ministry', 'stateCivilService', 'foreignService', 'revenue', 'postal'].includes(p))) r.add('civil');
  if (state.education?.enrolled) r.add('student');
  if (job?.unionMember || state.unions?.mine) r.add('unionist');
  if (state.civic?.party?.bloc === 'labor') r.add('left');
  if (state.civic?.activism || state.civic?.movement) r.add('activist');
  if (inNationalOffice(state, c)) r.add('politician');
  return ROLE_ORDER.filter((x) => r.has(x));
}

const GENERIC = {
  politician: 'Parliament was dissolved. You were a politician without a parliament.',
  soldier: 'Your unit was confined to barracks, then sent out to guard the radio station and the bridges. Nobody asked what you thought.',
  officer: 'Officers were called in one by one and asked which side they were on. You gave the right answer.',
  police: 'Your station took its orders from the army now: lists of names, and curfew patrols at night.',
  judge: 'The new decrees put themselves beyond the courts. Military tribunals took the political cases.',
  journalist: 'An officer came to the newsroom with a list of things that could no longer be printed.',
  academic: 'Soldiers stood at the university gates, and the faculty waited to see whose names were on the list.',
  teacher: 'The ministry sent new instructions on what to teach, and an inspector to see that you did.',
  doctor: 'The hospital treated the wounded from the streets, and an officer came to ask for their names.',
  civil: 'You went to work as usual. The minister had gone, and a colonel signed the papers now.',
  student: 'The university was closed for weeks, and student meetings were banned.',
  unionist: 'Strikes were banned and the union office was sealed.',
  left: 'Your party was banned. You burned the membership list.',
  activist: 'People you had marched with were being picked up.',
};
const ORDINARY = ['You queued for bread, watched the soldiers at the corner, and were home before the curfew.', 'You kept the radio on all day, and the children home from school.', 'At work nobody said anything about it at all, which said everything.'];
const UNDER = ['A neighbour stopped saying hello. People said he talked to the police.', 'Someone you knew was taken, and nobody asked where.'];
const DETAINED = 'Men in plain clothes took you from your home at dawn. You were held for weeks without charge, and came back changed.';

function day(ctx, coup) {
  const { state } = ctx;
  const b = book(state);
  const rng = rngOf(state, coup.id.length * 53);
  const age = state.character.age;
  b.seen[coup.id] = yearNow(state);
  b.lived[coup.id] = true;
  if (age < 6) return;
  if (age < 12) return ctx.log(`You were ${age}, and you remember it. ${coup.morning}`, coup.icon, 'info');
  ctx.log(coup.morning, coup.icon, coup.tone ?? 'bad');
  ctx.log(coup.rules, '📜', coup.tone === 'milestone' ? 'info' : 'warn');
  const roles = rolesOf(state, coup.cc);
  const main = roles.find((r) => coup.jobs?.[r]) ?? roles[0];
  ctx.log(main ? (coup.jobs?.[main] ?? GENERIC[main]) : rng.pick(ORDINARY), main === 'soldier' || main === 'officer' ? '🪖' : '💼', 'info');
  // A politician in national office loses the seat or post with the parliament.
  if (roles.includes('politician') && !coup.keepsParliament) ctx.emit('politics:leave', { reason: `Removed when the army took power in ${COUNTRIES[coup.cc]?.name ?? coup.cc}` });
  // Purged from the service.
  const purgedAs = roles.find((r) => coup.purge?.[r]);
  if (purgedAs && state.career?.job && rng.chance(coup.purge[purgedAs])) {
    ctx.emit('career:resign', { reason: 'Purged after the coup', fired: true });
    ctx.log('Your name was on the list. You were dismissed, with no reason given and no appeal.', '📋', 'bad');
  }
  // Taken.
  const odds = Math.max(0, ...roles.map((r) => coup.danger?.[r] ?? 0));
  if (odds && rng.chance(odds)) detain(ctx, coup);
  // Your people.
  const e = coup.ethnic;
  if (e && ancestryOf(state) === e.group && rng.chance(e.odds ?? 1)) {
    ctx.stat('stress', 10);
    ctx.log(e.text, '🧳', 'bad');
  }
  if (age >= 16 && !coup.episode && !state.legal?.incarceration) ask(ctx, coup);
}

function detain(ctx, coup) {
  const { state } = ctx;
  ctx.stat('health', -8);
  ctx.stat('happiness', -12);
  ctx.log(coup.detained ?? DETAINED, '⛓️', 'bad');
  ctx.emit('health:trauma', { amount: 8, source: 'detention' });
  // Still ruled by them next year: a marked name, and Exile.js offers a way out.
  if ((coup.rule?.[1] ?? 0) > yearNow(state)) ((state.legal ??= {}).flags ??= {}).persecuted = coup.cc;
}

/** Where you could go: the coup's own routes, still free countries. */
const exits = (coup, list) => (list ?? []).filter((d) => d !== coup.cc && COUNTRIES[d] && !unfreeAt(d));

function ask(ctx, coup) {
  const { state } = ctx;
  const ch = coup.choice;
  const mine = coup.ethnic && ancestryOf(state) === coup.ethnic.group;
  if (!ch && !(mine && coup.ethnic.flee)) return;
  const roles = rolesOf(state, coup.cc);
  const uniform = roles.includes('soldier') || roles.includes('officer');
  const to = exits(coup, ch?.leave ?? (mine && coup.ethnic.flee ? [coup.ethnic.flee] : []))[0];
  const options = [];
  if (uniform && ch?.soldier) {
    options.push({ id: 'obey', label: ch.soldier[0] }, { id: 'refuse', label: '🙅 Refuse the order', hint: 'Court-martial, or worse', tone: 'danger' });
  } else {
    options.push({ id: 'low', label: '🤐 Lie low', hint: 'Keep your head down' });
    if (ch?.protest) options.push({ id: 'protest', label: ch.protest[0], hint: ch.safeSide ? 'Into the streets' : 'They are making lists', tone: ch.safeSide ? undefined : 'danger' });
  }
  if (to) options.push({ id: 'leave', label: `✈️ Leave for ${COUNTRIES[to].name}`, hint: 'Start again abroad' });
  const text = ch?.text ?? coup.ethnic.text;
  ctx.prompt({ type: 'coupDays.choice', icon: coup.icon, title: coup.title, text, data: { id: coup.id, to: to ?? null }, options: options.map((o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))) });
}

export const CoupDaysResolvers = {
  choice(ctx, data, optionId) {
    const { state } = ctx;
    const coup = byId[data.id];
    if (!coup) return;
    const ch = coup.choice ?? {};
    const rng = rngOf(state, 0x51);
    (book(state).chose ??= {})[coup.id] = optionId;
    switch (optionId) {
      case 'protest': {
        const [, line, risk = 0.1, hurt] = ch.protest;
        ctx.stat('stress', 6);
        ctx.log(line, '✊', 'warn');
        if (rng.chance(risk)) {
          if (ch.safeSide) { ctx.stat('health', -12); return ctx.log(hurt, '🩹', 'bad'); }
          ctx.stat('health', -6);
          ctx.log(hurt, '⛓️', 'bad');
          return detain(ctx, coup);
        }
        return ctx.stat('happiness', 3);
      }
      case 'obey':
        ctx.emit('health:trauma', { amount: 6, source: 'coup' });
        ctx.log(ch.soldier?.[1] ?? 'You did what you were ordered.', '🪖', 'warn');
        if (ch.soldier?.[2]) ctx.emit('career:resign', { reason: 'Dismissed after the failed coup', fired: true });
        return undefined;
      case 'refuse':
        if (rng.chance(0.5)) {
          ctx.emit('career:resign', { reason: 'Dismissed for refusing orders', fired: true });
          return ctx.log('You refused. You were stripped of your rank and locked up in the guardroom, and then thrown out.', '🙅', 'bad');
        }
        return ctx.log('You refused. Your officer looked at you for a long moment and sent you to guard the stores instead.', '🙅', 'warn');
      case 'leave':
        if (data.to) {
          ctx.log(`You packed what you could carry and left for ${COUNTRIES[data.to]?.name ?? 'abroad'}.`, '✈️', 'milestone');
          const visa = ch.visa ?? coup.ethnic?.visa ?? null;
          flee(ctx, data.to, { why: 'politics', ...(visa ? { visa } : {}) });
        }
        return undefined;
      default:
        ctx.stat('stress', 3);
        return ctx.log(ch.low ?? 'You kept your head down and waited.', '🤐', 'info');
    }
  },
};

function tick(ctx) {
  const { state } = ctx;
  if (!state.character.alive) return;
  const y = yearNow(state);
  const here = cc(state);
  const age = state.character.age;
  const b = book(state);
  const abroadFrom = state.exile?.from ?? null;
  for (const coup of COUP_DAYS) {
    if (coup.cc !== here && coup.cc !== abroadFrom) continue;
    const at = coupYear(state, coup);
    if (at == null) continue;
    const home = coup.cc === here;
    if (home && y === at && !b.seen[coup.id]) { day(ctx, coup); continue; }
    // Life under them.
    const [from, to] = coup.rule ?? [];
    if (home && b.lived[coup.id] && from != null && y >= from && y <= to && y > at && age >= 12 && (b.under[coup.id] ?? 0) < 2) {
      const rng = rngOf(state, coup.id.length * 7 + 3);
      const lines = (coup.under?.length ? coup.under : UNDER).filter((l) => !Array.isArray(l) || y >= l[0]);
      if (lines.length && rng.chance(0.3)) {
        const l = rng.pick(lines);
        b.under[coup.id] = (b.under[coup.id] ?? 0) + 1;
        ctx.log(Array.isArray(l) ? l[1] : l, '👁️', 'warn');
      }
    }
    // The way back.
    if (age < 12) continue;
    for (const [ay, line] of coup.after ?? []) {
      const key = `${coup.id}.${ay}`;
      if (ay !== y || b.after[key]) continue;
      b.after[key] = y;
      ctx.log(home ? line : `News from ${COUNTRIES[coup.cc]?.name ?? 'home'}: ${line}`, '🕊️', 'milestone');
    }
  }
}

export const CoupDaysModule = {
  id: 'coupDays',
  order: 61.3,
  resolvers: CoupDaysResolvers,
  onAgeUp: tick,
};
