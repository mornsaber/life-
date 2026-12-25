/**
 * Computer crime and its defenders, by era. Told as a story, never a manual: nothing here says how
 * any of it was done. Builds on the one-off "Run a Ransomware Attack" and "Steal Identities" jobs
 * (legal/StreetCrime.js), the cybersecurity ladder (content/packs/careers-workforce.js), its
 * specialties and courses (career/vocations/digital.js) and engagements (career/engines/Projects.js),
 * and the tech eras (career/eras/TechEras.js). This adds:
 *
 *   The scene    a young person with a head for it may be drawn into the underground of the day:
 *                phone phreaking (the "blue box" years, 1971 to the digital exchanges of the early
 *                1990s), the bulletin-board hackers (1983–95), the website defacers on IRC
 *                (1996–2003), the carding forums (2002–13), ransomware affiliates (2016 on). Each
 *                year: push further, keep it small, or get out, perhaps into a security job.
 *   The law      before a computer-crime law there was nothing, or an old law stretched: in
 *                Britain the Prestel case collapsed in the House of Lords (1988) and Parliament
 *                passed the Computer Misuse Act 1990; in America the Computer Fraud and Abuse Act
 *                (1984, strengthened 1986); elsewhere each country's own date. The raids of the
 *                day: Operation Sundevil (May 1990), Operation Firewall against ShadowCrew (2004).
 *   Defenders    for computing and security staff, the moments of the trade: the Morris worm and
 *                the first emergency response team (1988), the Computer Misuse Act, Michelangelo
 *                (1992), ILOVEYOU (2000), Slammer (2003), Stuxnet (2010), Heartbleed (2014),
 *                WannaCry and NotPetya (2017), SolarWinds (2020), Colonial Pipeline and Log4Shell
 *                (2021), the faulty update of July 2024. And two dilemmas: what to do with a flaw you
 *                found, and the break-in test whose paperwork is not signed.
 *
 * state.cybercrime = { seen: { id: year }, scene: { id, joined, skill } | null, years, raided }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow, PRESENT, hasTech } from '../world/Eras.js';
import { regimeHere } from '../world/Regimes.js';
import { commitOffense } from '../legal/JusticeSystem.js';
import { crimeOf } from '../legal/StreetCrime.js';
import { hire } from '../career/CareerEngine.js';
import { getProfession } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';

const cc = (s) => s.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6007) ^ (state.character.age * 541 + 0x7c1 + salt)) >>> 0);
const ensure = (state) => (state.cybercrime ??= { seen: {}, scene: null, years: 0 });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('cybercrime.'));
const prof = (s) => s.career?.job?.professionId;
const DEFENDERS = ['cybersecurity', 'tech', 'aiOps'];
const EARLY_NET = ['US', 'CA', 'GB', 'DE', 'NL', 'AU', 'SE', 'FI', 'FR', 'DK', 'NO', 'IL', 'NZ', 'CH', 'AT', 'BE', 'IE'];
const PHONE = ['US', 'CA', 'GB', 'AU'];
// (The era layer leaves the regime's internet field unset in history, so: the internet's year, and no North Korea.)
const online = (s) => cc(s) !== 'KP' && hasTech(s, 'internet') && (yearNow(s) < PRESENT || regimeHere(s).internet !== 'none');

/** The underground of each era. `where` null: anywhere with the internet. */
export const SCENES = [
  { id: 'phreak', from: 1971, until: 1993, where: PHONE, minAge: 12, offense: 'phoneFraud', label: 'the phone phreaks',
    invite: 'A friend has a homemade box that makes free long-distance calls. The phone phreaks trade numbers and tricks on conference lines late at night, and they want new ears.',
    push: 'You spent the year exploring the telephone network from public phones: switching centres in other countries, test lines, the operators\' secret world. It cost you nothing, and the phone company noticed.',
    small: 'A few free calls to friends abroad, and a lot of listening on the conference lines.' },
  { id: 'bbs', from: 1983, until: 1996, where: EARLY_NET, minAge: 12, offense: 'computerMisuse', label: 'the bulletin-board hackers',
    invite: 'On a bulletin board you dial into with a modem, someone with a hacker handle invites you into a private section: lists of university, bank and military computers, and people who brag of getting into them.',
    push: 'You got into machines you had no business being in: a university, a phone company, once something that looked military. You touched nothing, you told yourself, and you told everyone on the board.',
    small: 'Nights on the boards, swapping files and stories at 1200 baud, while your parents complained about the phone bill.' },
  { id: 'deface', from: 1996, until: 2004, where: null, minAge: 13, offense: 'computerMisuse', label: 'a defacement crew',
    invite: 'In an IRC channel, a crew that defaces websites for bragging rights wants a new member. The archives of "hacked" pages are their trophy cabinet.',
    push: 'Your crew\'s name went up on a government website for an afternoon. The archive mirrored it; the newspapers called you "cyber-vandals".',
    small: 'You hung around the channel, learned a great deal, and defaced nothing bigger than a friend\'s fan page, with permission.' },
  { id: 'carding', from: 2002, until: 2014, where: null, minAge: 16, offense: 'identityTheft', label: 'the carding forums', money: [20000, 120000],
    invite: 'A carding forum, invitation only: stolen card numbers bought and sold by the thousand, sellers vouched for by reputation, and the moderators speak Russian as often as English.',
    push: 'You moved thousands of stolen card numbers through the forum and cashed them out through people you never met.',
    small: 'A few hundred numbers, cashed out carefully. Less money, fewer people who know your name.' },
  { id: 'ransom', from: 2016, until: PRESENT + 1, where: null, minAge: 18, offense: 'computerIntrusion', label: 'a ransomware gang', money: [100000, 900000],
    invite: 'A ransomware gang is recruiting "affiliates": you break in, they supply the software and the negotiators, and the bitcoin is split 80–20.',
    push: 'Your affiliate account hit a manufacturer, a school and, before you checked, a hospital. The bitcoin came; so did the news reports of ambulances diverted.',
    small: 'You picked small companies that paid quietly and never made the papers.' },
];
export function sceneNow(state) {
  const y = yearNow(state);
  const c = cc(state);
  // Where two overlap (the phreaks and the boards, 1983–92), the newer one.
  return SCENES.filter((s) => y >= s.from && y < s.until && (s.where ? s.where.includes(c) : online(state) && y >= 1996)).at(-1) ?? null;
}

/** When unlawful access to a computer became a crime here, and the law that made it one. */
const LAWS = {
  US: [1984, 'the Computer Fraud and Abuse Act'], GB: [1990, 'the Computer Misuse Act 1990'], DE: [1986, 'section 202a of the Criminal Code'],
  FR: [1988, 'the Loi Godfrain (1988)'], CA: [1985, 'section 342.1 of the Criminal Code'], SE: [1973, 'the data trespass law of the Data Act'],
  NL: [1993, 'the Computer Crime Act (1993)'], IL: [1995, 'the Computers Law (1995)'], JP: [2000, 'the Unauthorized Computer Access Law (2000)'],
  IN: [2000, 'the Information Technology Act 2000'], CN: [1997, 'Article 285 of the Criminal Law'], RU: [1997, 'Article 272 of the Criminal Code'],
  PH: [2000, 'the E-Commerce Act (2000)'], BR: [2012, 'the 2012 computer-crimes law'], AU: [1989, 'the federal computer offences of 1989'],
};
// Approximation: elsewhere, a computer-crime law by the Budapest Convention years.
export const hackingLaw = (state) => LAWS[cc(state)] ?? [2001, 'the computer-crime law'];
const hackingIllegal = (state) => yearNow(state) >= hackingLaw(state)[0];

/** Caught: by the law of the day. */
export function caught(ctx, scene, context) {
  const { state } = ctx;
  const c = cc(state);
  const y = yearNow(state);
  ctx.stat('stress', 15);
  if (scene.offense === 'computerMisuse' && !hackingIllegal(state)) {
    if (c === 'GB') return ctx.log('The police came for your computer and charged you under the Forgery Act, of all things. The case was thrown out on appeal: there was no law against what you did. (The House of Lords said so in the Prestel case in 1988, and Parliament passed the Computer Misuse Act in 1990.)', '⚖️', 'warn');
    if (c === 'US') return commitOffense(ctx, { offenseId: 'wireFraud', caught: true, evidence: 0.6, context: `${context}; with no computer-crime law yet, prosecutors charged fraud by wire` });
    return ctx.log('The police took your computer and every floppy disk in the house. There was no law here to charge you under, so they gave you a lecture and kept the machine.', '🖥️', 'warn');
  }
  if (scene.offense === 'computerMisuse') ctx.log(`You were charged under ${hackingLaw(state)[1]}.`, '⚖️', 'warn');
  if (scene.id === 'phreak' && c === 'GB') ctx.log('British Telecom\'s investigators had been listening for months.', '☎️', 'warn');
  return commitOffense(ctx, { offenseId: scene.offense, caught: true, evidence: y < 1990 ? 0.7 : 0.85, context });
}

/** A year in the scene. */
function sceneYear(ctx, rng, choice) {
  const { state } = ctx;
  const t = ensure(state);
  const s = t.scene;
  const scene = SCENES.find((x) => x.id === s?.id);
  if (!scene) return undefined;
  const y = yearNow(state);
  const c = cc(state);
  const push = choice === 'push';
  t.years += 1;
  s.skill = Math.min(6, (s.skill ?? 0) + (push ? 1 : 0.5));
  const crime = crimeOf(state);
  crime.heat = clamp((crime.heat ?? 0) + (push ? 8 : 3), 0, 100);
  // The raids of the day.
  if (scene.id === 'bbs' && c === 'US' && y === 1990 && push && !t.raided && rng.chance(0.35)) {
    t.raided = y;
    t.scene = null;
    ctx.log('May 1990: Operation Sundevil. Secret Service agents came through your door at dawn with a warrant and carried out the computer, the modem and every disk you owned.', '🚪', 'bad');
    return caught(ctx, scene, 'Operation Sundevil');
  }
  if (scene.id === 'carding' && y === 2004 && !t.raided && rng.chance(push ? 0.45 : 0.2)) {
    t.raided = y;
    t.scene = null;
    ctx.log('On 26 October 2004 the Secret Service\'s Operation Firewall arrested twenty-eight people in eight states and six countries. One of the forum\'s own administrators had been working for them for months.', '🚪', 'bad');
    return caught(ctx, scene, 'Operation Firewall');
  }
  // Approximation: ransomware crews in countries that do not extradite their own were rarely caught at home.
  const shelter = scene.id === 'ransom' && ['RU', 'BY', 'KP', 'IR'].includes(c) ? 0.25 : 1;
  const odds = (push ? 0.07 : 0.025) * (1 + (crime.heat ?? 0) / 200) * shelter;
  if (rng.chance(odds)) {
    t.scene = null;
    return caught(ctx, scene, scene.id === 'phreak' ? 'the phone company\'s security men traced the calls' : scene.id === 'ransom' ? 'investigators followed the bitcoin' : 'a member of the group talked');
  }
  if (scene.money) {
    const take = ctx.today(rng.int(...scene.money) * (push ? 1 : 0.15));
    crime.earned = (crime.earned ?? 0) + take;
    crime.dirty = (crime.dirty ?? 0) + take;
    ctx.earn(take, 'Undisclosed income');
    if (push) commitOffense(ctx, { offenseId: scene.offense, discovery: 0.12, evidence: 0.8, context: 'a cash-out mule talked' });
  }
  if (push && scene.id === 'ransom') ctx.stat('happiness', -4);
  ctx.stat('stress', push ? 6 : 2);
  return ctx.log(push ? scene.push : scene.small, scene.id === 'phreak' ? '☎️' : '💻', push ? 'warn' : 'info');
}

/** Getting out: a security firm that wants poachers turned gamekeepers. */
function goStraight(ctx, rng) {
  const { state } = ctx;
  const t = ensure(state);
  const skill = t.scene?.skill ?? 0;
  t.scene = null;
  const y = yearNow(state);
  const convicted = (state.legal?.record ?? []).some((r) => ['computerMisuse', 'computerIntrusion', 'identityTheft', 'phoneFraud'].includes(r.offenseId));
  if (skill >= 2 && y >= 1990 && state.character.age >= 18 && !state.career?.job && rng.chance(convicted ? 0.25 : 0.5)) {
    return ctx.prompt({ type: 'cybercrime.legit', icon: '🛡️', title: 'Poacher Turned Gamekeeper', text: `A security firm has heard of you${convicted ? ', record and all' : ''}. They want someone who knows how the other side thinks.`, options: [
      { id: 'yes', label: '🛡️ Take the job' }, { id: 'no', label: '🚪 Walk away from all of it' },
    ], data: {} });
  }
  return ctx.log('You logged off for good, wiped the drives, and stopped answering to your handle.', '🚪', 'info');
}

/** [id, when(y, c), text, icon] — the defenders' moments, each once a life. */
export const DEFENDER_MOMENTS = [
  ['morris', (y) => y >= 1988 && y <= 1989, 'In November 1988 a self-copying program, a "worm", jammed thousands of university and military machines on the research networks in a day. Within weeks DARPA set up the Computer Emergency Response Team at Carnegie Mellon. Security is suddenly somebody\'s job.', '🪱'],
  ['cfaa', (y, c) => c === 'US' && y >= 1986 && y <= 1989, 'Congress has passed the Computer Fraud and Abuse Act (1986): breaking into a federal or a bank\'s computer is now a federal crime in its own right.', '⚖️'],
  ['cma', (y, c) => c === 'GB' && y >= 1990 && y <= 1992, 'The Computer Misuse Act 1990: after the Prestel hacking case was thrown out in the House of Lords, Parliament has made unauthorised access a crime of its own.', '⚖️'],
  ['michelangelo', (y) => y === 1992, 'March 1992: the Michelangelo virus was meant to wipe hard disks on the artist\'s birthday. You spent the week before going from desk to desk with a box of floppy disks and a virus scanner.', '🎨'],
  ['firewall', (y) => y >= 1996 && y < 2000, 'Your job now is the firewall: the one box between the company network and the internet, and a rulebook nobody else understands.', '🧱'],
  ['iloveyou', (y) => y === 2000, 'May 2000: an e-mail headed ILOVEYOU, sent from Manila, overwrote files on tens of millions of machines in a day. The Philippines had no law to charge its author under, and passed one that June.', '💌'],
  ['slammer', (y) => y === 2003, 'January 2003: the Slammer worm doubled every few seconds, knocked out cash machines and an airline\'s booking system, and was everywhere it could reach in ten minutes.', '🪱'],
  ['pentester', (y, c, s) => s.career?.job?.professionId === 'cybersecurity' && y >= 2004 && y < 2012, 'You do penetration tests now: paid to break into a client, with a signed letter in your pocket saying so. The free exploit frameworks have made the work faster, for both sides.', '🗡️'],
  ['stuxnet', (y) => y === 2010 || y === 2011, 'Stuxnet: a worm that made the centrifuges at Iran\'s Natanz plant tear themselves apart while the screens said all was well. It was written by a state, and everyone in your trade knows what that means.', '☢️'],
  ['bounty', (y, c, s) => s.career?.job?.professionId === 'cybersecurity' && y >= 2012 && y < 2017, 'Bug bounties: platforms like HackerOne and Bugcrowd (2012) pay strangers to find your company\'s flaws before criminals do. Teenagers are out-earning your team.', '🐞'],
  ['heartbleed', (y) => y === 2014, 'April 2014: Heartbleed, a two-year-old bug in OpenSSL, the code that secures half the web. You spent a week replacing certificates and telling the board it was not the end of the world.', '🩸'],
  ['wannacry', (y, c) => y === 2017 && c !== 'UA', (c) => (c === 'GB' ? 'On 12 May 2017 WannaCry ransomware hit a third of the NHS trusts in England: operations cancelled, ambulances diverted. A British researcher stopped it that afternoon by registering a domain name buried in its code.' : 'May 2017: WannaCry ransomware hit 200,000 machines in 150 countries in a weekend, spreading through a flaw from a stolen NSA toolkit.'), '💀'],
  ['notpetya', (y, c) => y === 2017 && c === 'UA', 'June 2017: NotPetya came in through an update to M.E.Doc, the accounting software every Ukrainian firm uses, and wiped machines across the country and around the world. It only looked like ransomware.', '💀'],
  ['solarwinds', (y) => y === 2020 || y === 2021, 'December 2020: a poisoned software update from SolarWinds had carried spies into American government agencies and thousands of companies for most of a year. You checked your own servers twice.', '🕵️'],
  ['colonial', (y, c) => y === 2021 && c === 'US', 'May 2021: ransomware shut the Colonial Pipeline, and the East Coast queued for gas. Suddenly the board wants a briefing from you every month.', '⛽'],
  ['log4shell', (y) => y === 2021 || y === 2022, 'December 2021: Log4Shell, a flaw in a tiny logging library hidden inside millions of programs. You spent Christmas finding everywhere it was.', '🪵'],
  ['crowdstrike', (y) => y === 2024, '19 July 2024: not an attack but a faulty security update blue-screened 8.5 million Windows machines. Airlines, hospitals and banks went down for a day, and you spent it rebooting laptops one by one.', '🟦'],
];

function defenderYear(ctx, rng, y, c) {
  const { state } = ctx;
  const t = ensure(state);
  const fits = DEFENDER_MOMENTS.filter(([id, when]) => !t.seen[id] && when(y, c, state));
  if (fits.length && rng.chance(0.5)) {
    const [id, , text, icon] = rng.pick(fits);
    t.seen[id] = y;
    ctx.log(typeof text === 'function' ? text(c) : text, icon, 'info');
  }
  if (prof(state) !== 'cybersecurity' || (state.career.job.grade ?? 1) < 3 || !rng.chance(0.12)) return;
  if (y >= 1996 && !t.seen.flaw) {
    t.seen.flaw = y;
    return ctx.prompt({ type: 'cybercrime.flaw', icon: '🐛', title: 'The Flaw You Found', text: 'You have found a serious hole in a product thousands of companies run. Nobody else seems to know.', options: [
      { id: 'quiet', label: '🤝 Tell the vendor quietly and give them time', hint: 'Coordinated disclosure' },
      { id: 'full', label: '📢 Publish it to the security lists', hint: 'Full disclosure: they will fix it fast' },
      ...(y >= 2012 ? [{ id: 'sell', label: '💰 Sell it to an exploit broker', hint: 'A fortune; you will not know who buys it', tone: 'danger' }] : []),
    ], data: {} });
  }
  if (y >= 2000 && !t.seen.scope) {
    t.seen.scope = y;
    return ctx.prompt({ type: 'cybercrime.scope', icon: '🔦', title: 'The Night Test', text: 'Tonight\'s job is a physical break-in test of a client\'s building. The signed authorisation letter has not come back from their lawyers yet.', options: [
      { id: 'wait', label: '⏳ Wait for the paperwork' },
      { id: 'go', label: '🔦 Go anyway: the client said yes on the phone', tone: 'danger' },
    ], data: {} });
  }
  return undefined;
}

export const CybercrimeModule = {
  id: 'cybercrime',
  order: 64.3,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.legal?.incarceration || pending(state)) return;
    const y = yearNow(state);
    if (y > PRESENT) return;
    const c = cc(state);
    const rng = rngOf(state);
    const t = ensure(state);
    if (DEFENDERS.includes(prof(state)) && y >= 1986) defenderYear(ctx, rng, y, c);
    if (pending(state)) return;
    const scene = sceneNow(state);
    if (t.scene) {
      if (!scene || scene.id !== t.scene.id) {
        const gone = { phreak: 'The exchanges have gone digital and the old tricks are dead.', bbs: 'The boards are emptying; everyone has moved to the internet.', deface: 'The crews have scattered; the old channels are quiet.', carding: 'The forums were seized, one after another.', ransom: 'The gang went quiet and its sites went dark.' }[t.scene.id] ?? 'The scene you knew has gone.';
        t.scene = null;
        return void ctx.log(`${gone} You drifted away from it.`, '🕸️', 'info');
      }
      return void ctx.prompt({ type: 'cybercrime.year', icon: '💻', title: 'Another Year Underground', text: `You are still part of ${scene.label}. What now?`, options: [
        { id: 'push', label: '🚀 Go further', hint: 'More reputation, more risk', tone: 'danger' },
        { id: 'small', label: '🤫 Keep it small' },
        { id: 'quit', label: '🚪 Get out' },
      ], data: {} });
    }
    const age = state.character.age;
    if (!scene || t.seen[`invite_${scene.id}`] || age < scene.minAge || age > 32 || (state.stats.smarts ?? 50) < 62 || !rng.chance(0.06)) return;
    t.seen[`invite_${scene.id}`] = y;
    ctx.prompt({ type: 'cybercrime.invite', icon: scene.id === 'phreak' ? '☎️' : '💻', title: 'An Invitation', text: scene.invite, options: [
      { id: 'join', label: '🕶️ Pick a handle and join', hint: 'It is a crime', tone: 'danger' },
      { id: 'no', label: '🙅 Not for you' },
    ], data: { scene: scene.id } });
  },
  resolvers: {
    invite(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'join') return ctx.log('You said no. You still wonder what was on the other end.', '🙅', 'info');
      const t = ensure(state);
      t.scene = { id: data.scene, joined: yearNow(state), skill: 0 };
      ctx.stat('happiness', 3);
      return ctx.log('You picked a handle and were let in. Nobody there knows your real name, which is the point.', '🕶️', 'warn');
    },
    year(ctx, data, optionId) {
      const { state } = ctx;
      if (!ensure(state).scene) return undefined;
      if (optionId === 'quit') return goStraight(ctx, rngOf(state, 1));
      return sceneYear(ctx, rngOf(state, 2), optionId);
    },
    legit(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'yes') return ctx.log('You walked away from computers altogether, for a while.', '🚪', 'info');
      const rng = rngOf(state, 3);
      const profession = getProfession('cybersecurity');
      if (!profession) return undefined;
      const job = hire(ctx, { professionId: 'cybersecurity', levelId: 'sysadmin', employer: createEmployer(rng, state, profession, state.character.regionId) });
      if (!job) return undefined;
      return ctx.log(`You joined ${job.employer.name}. The first week they asked you to break into their own network; you did it before lunch.`, '🛡️', 'milestone');
    },
    flaw(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 4);
      const perf = (n) => ctx.emit('career:adjust', { performance: n });
      if (optionId === 'quiet') {
        perf(5);
        return ctx.log(rng.chance(0.7) ? 'The vendor fixed it in ninety days and thanked you by name in the advisory.' : 'The vendor sat on it for a year and threatened you with lawyers. In the end you published anyway.', '🤝', 'good');
      }
      if (optionId === 'full') {
        perf(2);
        ctx.stat('stress', 4);
        return ctx.log('You posted it. The vendor shipped a fix in a week, furious; for those seven days every criminal had it too.', '📢', 'warn');
      }
      const pay = ctx.today(rng.int(100, 500) * 1000);
      ctx.earn(pay, 'Sale of a software flaw');
      ctx.stat('happiness', -6);
      return ctx.log('A broker paid you a fortune and asked no questions. Two years later a report on spyware used against journalists described something that looked a lot like your flaw.', '💰', 'warn');
    },
    scope(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 5);
      if (optionId === 'wait') return ctx.log('You waited. The letter came on Thursday, and the test went off without a hitch.', '⏳', 'info');
      if (rng.chance(0.3)) {
        ctx.stat('stress', 15);
        ctx.emit('career:adjust', { performance: -6 });
        return ctx.log('The alarm went, the police came, and nobody at the client would answer the phone at 1 a.m. You spent the night in a cell on burglary charges, dropped a week later, after the lawyers argued about what "yes on the phone" meant.', '🚔', 'bad');
      }
      ctx.emit('career:adjust', { performance: 5 });
      return ctx.log('You were through three doors and into the server room in forty minutes. The report made the client\'s board go pale.', '🔦', 'good');
    },
  },
};
