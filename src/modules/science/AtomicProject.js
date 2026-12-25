/**
 * The bomb projects and the secret science around them, and the loyalty hearings after.
 *
 *   The projects  The Manhattan Project (August 1942 to the Atomic Energy Commission on 1 January
 *                 1947): Los Alamos, the Chicago Metallurgical Laboratory, Oak Ridge and Hanford.
 *                 Britain's Tube Alloys (1941), folded into it by the Quebec Agreement (1943) with
 *                 a British Mission at Los Alamos; the Montreal Laboratory and Chalk River; the
 *                 Soviet project (Laboratory No. 2, 1943; Arzamas-16; first test 29 August 1949);
 *                 Germany's Uranverein and Japan's Ni-Go, which never came close; and the later
 *                 bombs: Britain's (Hurricane, 3 October 1952), France's (Gerboise Bleue, 13
 *                 February 1960), China's (Project 596, 16 October 1964), India's (Smiling Buddha,
 *                 18 May 1974).
 *   On the hill   You can't say where you are going or what you do. A clearance (the existing
 *                 clearance system), a secret town, a criticality accident, a stranger who wants
 *                 to talk about your work, and, in July 1945, a petition against using the bomb.
 *   After         The loyalty-security programme: Truman's Executive Order 9835 (1947), the
 *                 Atomic Energy Commission's security boards, Eisenhower's EO 10450 (1953);
 *                 Britain's purge procedure (1948) and positive vetting (1952); in the Soviet
 *                 Union, the campaign against "rootless cosmopolitans" (1949–53).
 *
 * state.atomic = { project, site, since, active, risk, setJobClearance, spy, done: { project: year }, hearing }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { leaveJob } from '../career/CareerEngine.js';

const cc = (s) => s.character.countryId ?? 'US';
const sideRng = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 39119 + state.character.age * 2741 + salt + 0xa70) >>> 0);
const pending = (state, type) => state.prompts.some((p) => p.type === type);
export const ATOMIC_PROFESSIONS = ['research', 'nationalLab', 'university', 'college', 'chemicalEng', 'electricalEng', 'mechanicalEng', 'engineering', 'nuclearEng', 'structuralEng'];
const MAJORS = ['physics', 'chemistry', 'engineering', 'mathematics'];

/** Projects: [from, to) are the years you could be on it; test: the year and words of its first test. */
export const PROJECTS = {
  manhattan: { name: 'the Manhattan Project', countries: ['US'], from: 1942, to: 1947, sites: ['Los Alamos, New Mexico ("Project Y", a post-office box in Santa Fe)', 'the Metallurgical Laboratory in Chicago', 'the Clinton Engineer Works at Oak Ridge, Tennessee', 'the Hanford Engineer Works in Washington State'], test: [1945, 'At 5:29 on the morning of 16 July 1945 the Trinity test lit the New Mexico desert brighter than noon.'], use: 'On 6 August 1945 a uranium bomb destroyed Hiroshima; on 9 August a plutonium bomb destroyed Nagasaki.', end: 'On 1 January 1947 the Atomic Energy Commission took over; the project\'s laboratories became national laboratories.', spies: true },
  tubeAlloys: { name: 'the Directorate of Tube Alloys', countries: ['GB'], from: 1941, to: 1946, sites: ['the Cavendish Laboratory in Cambridge', 'the University of Birmingham', 'ICI\'s laboratories'], test: [1945, 'In July 1945 the Americans tested the bomb in New Mexico; British scientists of the Mission were there.'], use: 'In August 1945 the bombs fell on Hiroshima and Nagasaki.', end: 'In 1946 the McMahon Act shut Britain out of American atomic secrets. Britain would build its own.', spies: true, mission: 1944 },
  montreal: { name: 'the Montreal Laboratory', countries: ['CA'], from: 1942, to: 1947, sites: ['the Montreal Laboratory', 'the Chalk River Laboratories'], test: [1945, 'In September 1945 ZEEP at Chalk River became the first reactor to run outside the United States.'], use: 'In August 1945 the bombs fell on Hiroshima and Nagasaki.', end: 'The laboratory became Canada\'s civil nuclear programme.', spies: true },
  soviet: { name: 'the Soviet atomic project', countries: ['RU'], from: 1943, to: 1950, sites: ['Laboratory No. 2 in Moscow', 'KB-11 at Arzamas-16, a city on no map', 'the Chelyabinsk-40 plutonium works'], test: [1949, 'On 29 August 1949 the first Soviet bomb was exploded at Semipalatinsk. The Americans had thought it years away.'], end: 'Those who built it got dachas, cars and the Stalin Prize; Beria had made sure everyone knew the alternative.', soviet: true },
  uranverein: { name: 'the Uranverein, the army\'s uranium project', countries: ['DE'], from: 1939, to: 1945, sites: ['the Kaiser Wilhelm Institute for Physics in Berlin', 'a reactor in a cave at Haigerloch'], end: 'In April 1945 the American Alsos mission seized the laboratory. You were questioned and released; there had been no German bomb.' },
  niGo: { name: 'the Ni-Go project', countries: ['JP'], from: 1941, to: 1945, sites: ['RIKEN in Tokyo'], end: 'An air raid burned the separation apparatus in April 1945. Four months later the American bomb destroyed Hiroshima.' },
  britishBomb: { name: 'High Explosive Research', countries: ['GB'], from: 1947, to: 1953, sites: ['Fort Halstead in Kent', 'the Atomic Weapons Research Establishment at Aldermaston'], test: [1952, 'On 3 October 1952 Operation Hurricane exploded Britain\'s first bomb in a frigate off the Monte Bello Islands.'], end: 'Britain was the third atomic power.', spies: true },
  france: { name: 'the Commissariat à l\'énergie atomique\'s military programme', countries: ['FR'], from: 1954, to: 1961, sites: ['the CEA centre at Saclay', 'the Bruyères-le-Châtel centre', 'the Reggane test site in the Algerian Sahara'], test: [1960, 'On 13 February 1960 Gerboise Bleue was exploded at Reggane in the Sahara.'], end: 'France was the fourth atomic power.' },
  china: { name: 'Project 596', countries: ['CN'], from: 1959, to: 1965, sites: ['the Ninth Academy on the Qinghai plateau', 'the Lop Nur test base'], test: [1964, 'On 16 October 1964 China exploded its first bomb at Lop Nur.'], end: 'The Soviet advisers had left in 1960, taking their blueprints. You had done it alone.' },
  india: { name: 'the Bhabha Atomic Research Centre\'s secret device', countries: ['IN'], from: 1967, to: 1975, sites: ['the Bhabha Atomic Research Centre at Trombay', 'the Pokhran range'], test: [1974, 'On 18 May 1974 the "peaceful nuclear explosion" known as Smiling Buddha was set off at Pokhran.'], end: 'India called it peaceful. The world called it the bomb.' },
};

export const atomicOf = (state) => state.atomic ?? null;
const ensure = (state) => (state.atomic ??= { project: null, site: null, since: null, active: false, risk: 0, done: {} });

export function projectOpen(state, id, y = yearNow(state)) {
  const p = PROJECTS[id];
  const job = state.career?.job;
  if (!p || !job || y < p.from || y >= p.to - 1 || !p.countries.includes(cc(state))) return false;
  if (!ATOMIC_PROFESSIONS.includes(job.professionId) || state.character.age < 21 || state.character.age > 62) return false;
  return (state.education?.degrees ?? []).some((d) => MAJORS.includes(d.major));
}

/** The clearance that comes with the job: the existing clearance record, kept active while you're on it. */
function clear(ctx) {
  const { state } = ctx;
  const a = state.atomic;
  const age = state.character.age;
  const c = state.publicService?.clearance;
  if (!c || c.level === 'publicTrust') state.publicService.clearance = { level: 'secret', status: 'active', sinceAge: age, grantedAge: age, lastInvestigationAge: age, concealed: false };
  const job = state.career.job;
  if (job && !job.clearance) { job.clearance = 'secret'; a.setJobClearance = true; }
}

function join(ctx, id) {
  const { state } = ctx;
  const p = PROJECTS[id];
  const a = ensure(state);
  const site = sideRng(state, 0x51).pick(p.sites);
  Object.assign(a, { project: id, site, since: yearNow(state), active: true });
  clear(ctx);
  ctx.stat('stress', 4);
  ctx.log(`You joined ${p.name} at ${site}. ${p.soviet ? 'The NKVD checked your family back three generations.' : 'You were investigated, cleared and told never to say what you do, even at home.'}`, '⚛️', 'milestone');
}

function finish(ctx) {
  const { state } = ctx;
  const a = state.atomic;
  const p = PROJECTS[a.project];
  a.active = false;
  a.done[a.project] = yearNow(state);
  const job = state.career.job;
  if (a.setJobClearance && job) { job.clearance = null; a.setJobClearance = false; }
  if (p.end) ctx.log(p.end, '⚛️', 'info');
}

function projectYear(ctx) {
  const { state } = ctx;
  const a = state.atomic;
  const p = PROJECTS[a.project];
  const y = yearNow(state);
  const rng = sideRng(state, 0x9a);
  if (!state.career.job) { a.active = false; a.done[a.project] = y; return ctx.log(`You left ${p.name}. The secrets stay with you for life.`, '🤐', 'muted'); }
  if (y >= p.to) return finish(ctx);
  if (p.mission === y && !a.mission && rng.chance(0.4)) { a.mission = true; a.site = 'Los Alamos, with the British Mission'; ctx.log('Under the Quebec Agreement you sailed for America and joined the British Mission at Los Alamos.', '🚢', 'milestone'); }
  if (p.test?.[0] === y) {
    if (a.project === 'manhattan' && !a.petition && !pending(state, 'atomic.petition')) {
      a.petition = 'asked';
      return ctx.prompt({ type: 'atomic.petition', icon: '✍️', title: 'A Petition to the President', text: 'A physicist is quietly collecting signatures on a petition asking the President not to use the bomb on Japan without warning and without a chance to surrender. Signing goes into your security file.', options: [{ id: 'sign', label: '✍️ Sign it' }, { id: 'no', label: '🙅 Don\'t sign' }], data: {} });
    }
    ctx.log(p.test[1], '💥', 'milestone');
    if (p.use) { ctx.log(p.use, '🕯️', 'bad'); ctx.stat('happiness', -6); }
  }
  // A criticality or radiation accident. Approximation: a handful of serious exposures per project.
  if (rng.chance(0.03)) { ctx.stat('health', -15); ctx.log('A slip of a screwdriver, a blue flash and a wave of heat: a criticality accident. You were far enough away to live. Your blood counts take a year to recover.', '☢️', 'bad'); }
  if (p.spies && !a.spy && rng.chance(0.07) && !pending(state, 'atomic.approach')) {
    a.spy = 'approached';
    return ctx.prompt({ type: 'atomic.approach', icon: '🕵️', title: 'A Friendly Stranger', text: `A pleasant acquaintance from a discussion group asks, very casually, how the work is going, and says ${y < 1946 ? 'the Soviet Union, our ally, deserves to know what its friends are building' : 'peace depends on no one country having the bomb alone'}.`, options: [{ id: 'report', label: '🛡️ Report the approach to security' }, { id: 'refuse', label: '🙅 Change the subject and say nothing' }, { id: 'pass', label: '📄 Pass along what you know', hint: 'Espionage', illegal: true }], data: {} });
  }
  if (rng.chance(0.4) && !pending(state, 'atomic.home')) {
    const spouse = state.people?.list?.some((x) => x.relation === 'spouse' && x.alive !== false);
    if (spouse) return ctx.prompt({ type: 'atomic.home', icon: '🏠', title: 'What Do You Do All Day?', text: p.soviet ? 'Your spouse asks why the town is fenced and why the letters have no return address.' : 'Your spouse asks, again, what you are working on that keeps you up all night.', options: [{ id: 'tell', label: '🗣️ Tell them, just a little', hint: 'A security violation' }, { id: 'keep', label: '🤐 Keep the secret' }], data: {} });
    ctx.log(rng.pick([`Life at ${a.site}: mud, guards at the gate, and the best minds of the age at the next desk.`, 'You worked seven days a week. Nobody said why; everybody knew it mattered.', 'A mail censor opened your letters home. You learned to write about the weather.']), '⚛️', 'info');
  }
}

/** The loyalty-security years: a hearing for those who were on the project. */
function hearingTick(ctx) {
  const { state } = ctx;
  const a = state.atomic;
  const y = yearNow(state);
  const c = cc(state);
  if (!a || a.hearing || a.active || pending(state, 'atomic.hearing')) return;
  const window = { US: [1947, 1957], GB: [1948, 1957], CA: [1946, 1957], RU: [1949, 1954] }[c];
  if (!window || y < window[0] || y >= window[1] || !Object.keys(a.done).length) return;
  if (!sideRng(state, 0x4e).chance(0.04 + a.risk * 0.06)) return;
  a.hearing = 'called';
  const board = c === 'US' ? (y < 1953 ? 'a loyalty review board under Executive Order 9835' : 'an Atomic Energy Commission personnel security board') : c === 'GB' ? (y < 1952 ? 'a security inquiry under the purge procedure' : 'a positive vetting inquiry') : c === 'CA' ? 'a security inquiry after the Gouzenko affair' : 'the Party committee';
  ctx.prompt({
    type: 'atomic.hearing', icon: '🏛️', title: c === 'RU' ? 'A Denunciation' : 'A Security Hearing',
    text: c === 'RU' ? 'Someone has written to the organs that you are a "rootless cosmopolitan" with doubtful contacts. The Party committee wants an explanation.' : `You are summoned before ${board}. They have your file: old friends, old meetings${a.risk ? ', and things you thought nobody knew' : ''}. They want to know who else was there.`,
    options: [
      { id: 'self', label: '🙋 Answer for yourself only' },
      { id: 'names', label: '📋 Name names', hint: 'Save yourself; sink others' },
      ...(c === 'US' ? [{ id: 'fifth', label: '🤐 Refuse to answer', hint: 'Your clearance will go' }] : []),
      { id: 'resign', label: '🚪 Resign rather than go through it' },
    ],
    data: { c },
  });
}

function revoke(ctx, why) {
  const { state } = ctx;
  if (state.publicService?.clearance) { state.publicService.clearance = null; ctx.emit('career:clearanceRevoked', {}); }
  const job = state.career.job;
  if (job && ['nationalLab', 'nuclearEng'].includes(job.professionId)) leaveJob(ctx, why, { fired: true });
}

export const AtomicModule = {
  id: 'atomic',
  order: 31.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (state.legal?.incarceration || state.character.age < 18) return;
    const a = state.atomic;
    const y = yearNow(state);
    if (a?.active) projectYear(ctx);
    else if (!pending(state, 'atomic.offer') && state.career?.job) {
      const id = Object.keys(PROJECTS).find((k) => !a?.done?.[k] && projectOpen(state, k, y));
      if (id && sideRng(state, 0x0f).chance(0.4)) {
        const p = PROJECTS[id];
        ctx.prompt({ type: 'atomic.offer', icon: '✉️', title: 'Work You Can\'t Be Told About', text: p.soviet ? 'Two men from the ministry tell you that you have been chosen for work of state importance. It is not really a question.' : 'A senior colleague asks whether you would take on war work: important, secret, far away. He can\'t say what or where until you say yes.', options: [{ id: 'yes', label: '✅ Say yes' }, ...(p.soviet ? [] : [{ id: 'no', label: '🙅 Decline' }])], data: { id } });
      }
    }
    // A spy's past catches up: Venona and Klaus Fuchs's confession (1950) unravelled the rings.
    if (a?.spy === 'passed' && y >= 1950 && sideRng(state, 0x5b).chance(0.3)) {
      a.spy = 'caught';
      ctx.emit('legal:offense', { offenseId: 'espionage', context: 'passing atomic secrets to Soviet intelligence', caught: true, evidence: 0.9 });
      ctx.log('The FBI and MI5 had been reading old Soviet cables. Your name was in them.', '🕵️', 'bad');
    }
    hearingTick(ctx);
  },
  resolvers: {
    offer(ctx, data, optionId) {
      if (optionId === 'no') { ensure(ctx.state).done[data.id] = yearNow(ctx.state); return ctx.log('You declined the war work. You never found out what it was, until the newspapers told you.', '🙅', 'muted'); }
      join(ctx, data.id);
    },
    petition(ctx, _data, optionId) {
      const { state } = ctx;
      const a = state.atomic;
      if (optionId === 'sign') { a.petition = 'signed'; a.risk += 1; ctx.log('You signed. The petition was routed slowly through the Army, and never reached the President before August.', '✍️', 'info'); } else a.petition = 'declined';
      const p = PROJECTS.manhattan;
      ctx.log(p.test[1], '💥', 'milestone');
      ctx.log(p.use, '🕯️', 'bad');
      ctx.stat('happiness', -6);
    },
    approach(ctx, _data, optionId) {
      const { state } = ctx;
      const a = state.atomic;
      if (optionId === 'report') { a.spy = 'reported'; if (state.career.job) state.career.job.performance = Math.min(100, (state.career.job.performance ?? 50) + 4); return ctx.log('You reported it. Security thanked you and told you to keep seeing your "friend" as if nothing had happened.', '🛡️', 'good'); }
      if (optionId === 'refuse') { a.spy = 'refused'; a.risk += 1; return ctx.log('You changed the subject and never went back. You never told security, either.', '🙅', 'muted'); }
      a.spy = 'passed';
      a.risk += 2;
      ctx.earn(ctx.today(500), 'Expenses from a Soviet contact');
      ctx.stat('stress', 12);
      ctx.log('You handed over what you knew in a park, folded inside a newspaper. You told yourself it was for peace.', '📄', 'bad');
    },
    home(ctx, _data, optionId) {
      const a = ctx.state.atomic;
      if (optionId === 'tell') { a.risk += 1; return ctx.log('You said a little: something big, something that would end the war. Your spouse promised never to repeat it.', '🗣️', 'warn'); }
      ctx.stat('happiness', -2);
      ctx.log('You said you couldn\'t say. It sat between you at dinner.', '🤐', 'muted');
    },
    hearing(ctx, data, optionId) {
      const { state } = ctx;
      const a = state.atomic;
      const rng = sideRng(state, 0x4f);
      a.hearing = optionId;
      if (optionId === 'resign') { revoke(ctx, 'Resigned rather than face a security hearing'); return ctx.log('You resigned. People in the field stopped returning your calls.', '🚪', 'bad'); }
      if (optionId === 'names') { ctx.stat('happiness', -12); return ctx.log('You gave them names. You kept your clearance. Two old friends lost theirs, and never spoke to you again.', '📋', 'warn'); }
      if (optionId === 'fifth') { revoke(ctx, 'Clearance revoked after refusing to testify'); ctx.stat('happiness', -6); return ctx.log('You refused to answer. Your clearance was revoked, and the papers printed your name.', '🤐', 'bad'); }
      if (rng.chance(0.75 - a.risk * 0.15)) return ctx.log(data.c === 'RU' ? 'You explained yourself, and the committee let it drop. That year, others were not so lucky.' : 'You answered for yourself, and the board found you no risk. It took a year and your savings in legal fees.', '🏛️', 'info');
      revoke(ctx, 'Clearance revoked as a security risk');
      ctx.log(data.c === 'RU' ? 'You were removed from your post and sent to a provincial institute. It could have been worse.' : 'The board found you "a security risk": not disloyal, but your associations raised doubts. Your clearance was revoked.', '🏛️', 'bad');
    },
  },
};
