/**
 * The American volunteer fire company and rescue squad, year by year (data: USVolunteerHistory.js).
 * EmergencyEngine runs the calls, ranks and the unit; this adds the life around it:
 *
 *   Who joins     fire companies took men only, but for the war years when women filled in
 *                 (1942–45); women were admitted generally from the early 1970s. Under Jim Crow a
 *                 Black volunteer joins the town's segregated "colored" company or squad (they
 *                 existed across the South) — and auxiliary police were closed. The Ladies'
 *                 Auxiliary (from the late 1800s; just "the Auxiliary" from about 1980) is open to
 *                 those the company isn't.
 *   Juniors       junior firefighters and Fire Explorer posts for 14–17-year-olds (after the BSA's
 *                 Exploring program, 1949; girls from 1971, when Exploring went co-ed). Junior years
 *                 count as experience when you join at 16.
 *   The year      how the call reaches you (bell, box alarm, the noon siren, the Plectron, the
 *                 Minitor, the phone app), the reports and laws of the service's history, the
 *                 falling numbers since the 1980s — as one line each, never repeated.
 *   One choice    at most one question a year, and often none: a course at the fire school (which
 *                 earns the real certification through the licence system), the fair or muster,
 *                 the membership's vote on a new engine, the pager going off at work. In its year a
 *                 real disaster calls for mutual aid (the Chicago Fire to the Camp Fire).
 *   Long service  "exempt fireman" (before 1900 states freed long-serving volunteers from jury and
 *                 militia duty; approximation: seven years), life membership at twenty years,
 *                 the badge retired at the banquet, and from the late 1970s a LOSAP pension.
 *   Later life    firefighters' cancers after long exposure to smoke, and the World Trade Center dust.
 *
 * state.usVol = { seen: {}, junior, auxiliary, losap: { [unit]: years }, exposure, wtc, employerOk, active, lastChoice }
 */
import { Random } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { REGIONS, stateIdOf } from '../life/Regions.js';
import { jimCrowHere } from '../world/History.js';
import { getCondition } from '../health/Conditions.js';
import { pursueEligibility, pursueCredential, hasCredential } from '../credentials/LicensingEngine.js';
import { credentialName } from '../credentials/CredentialRegistry.js';
import { roster, releaseVolunteerOrg, ensureVolunteerOrg } from '../org/VolunteerOrgs.js';
import { addJoinRule, addUnitRule, SERVICES, nextRankStatus } from './EmergencyEngine.js';
import { alertingFor, apparatusFor, socialFor, MUTUAL_AID, MILESTONES, AUXILIARY_LINES, JUNIOR_LINES } from './USVolunteerHistory.js';

const COMPANY = ['fire', 'ambulance'];
const inUS = (state) => (state.character?.countryId ?? 'US') === 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6007) ^ ((state.character?.age ?? 0) * 1453 + 0xf12e)) >>> 0);
const blankUsVol = () => ({ seen: {}, junior: null, auxiliary: null, losap: {}, exposure: 0, wtc: false, employerOk: false, active: {}, lastChoice: null });
export const usVol = (state) => (state.usVol ??= blankUsVol());
/** Read without creating: views and eligibility checks must not change the save. */
export const usVolView = (state) => state.usVol ?? blankUsVol();
const townOf = (state) => (REGIONS[state.character.regionId]?.name ?? 'Your town').split(',')[0];
const once = (s, key, y) => { if (s.seen[key]) return false; s.seen[key] = y ?? true; return true; };
const pending = (state) => state.prompts.some((p) => String(p.type).startsWith('usVolunteer.'));
const orgOfMember = (state, m) => state.orgs?.byId?.[m?.orgId] ?? null;

/* ── Who may join ───────────────────────────────────────────────────────────────────────── */

/**
 * Women as firefighters: the war years, when companies short of men took women (1942–45), and
 * generally from 1972. Approximation: the first women volunteers served in the 1800s here and
 * there, and some companies held out into the 1980s.
 */
export const womenFireOpen = (y) => y >= 1972 || (y >= 1942 && y <= 1945);
addJoinRule((state, serviceId) => {
  if (!inUS(state)) return null;
  if (serviceId === 'fire' && state.character.gender === 'female' && !womenFireOpen(yearNow(state))) return 'The fire company takes only men (its Ladies\' Auxiliary is open to you)';
  // Auxiliary and reserve police in the segregated South were white.
  if (serviceId === 'police' && jimCrowHere(state)) return 'Closed to Black applicants under Jim Crow';
  return null;
});
/** Under Jim Crow a Black volunteer joins the segregated company (Approximation: not every town had one). */
addUnitRule((state, svc, town) => {
  if (!COMPANY.includes(svc.id) || !jimCrowHere(state)) return null;
  return svc.id === 'fire' ? `${town} Colored Volunteer Fire Company` : `${town} Colored First Aid Squad`;
});

/* ── Juniors and the Auxiliary ──────────────────────────────────────────────────────────── */

export function juniorEligibility(state) {
  const y = yearNow(state);
  const s = usVolView(state);
  if (!inUS(state)) return { ok: false, reason: 'American programs' };
  if (s.junior) return { ok: false, reason: 'Already a junior' };
  // Approximation: junior programs spread through the 1950s.
  if (y < 1950) return { ok: false, reason: 'No junior program yet (from about 1950)' };
  if (state.character.age < 14 || state.character.age > 17) return { ok: false, reason: 'Ages 14–17' };
  if (state.emergency?.fire) return { ok: false, reason: 'Already a member' };
  if (state.character.gender === 'female' && y < 1971) return { ok: false, reason: 'Boys only until 1971' };
  return { ok: true };
}
export const juniorName = (state, n = 1) => (yearNow(state) < 1972 ? `${townOf(state)} Junior Firefighters` : `Fire Explorer Post ${n} — ${townOf(state)}`);

export function auxiliaryEligibility(state) {
  const y = yearNow(state);
  const s = usVolView(state);
  if (!inUS(state)) return { ok: false, reason: 'American programs' };
  if (s.auxiliary) return { ok: false, reason: 'Already a member' };
  if (y < 1880) return { ok: false, reason: 'No auxiliary yet (from about 1880)' };
  if (state.character.age < 16) return { ok: false, reason: 'Must be 16+' };
  if (state.emergency?.fire) return { ok: false, reason: 'You are in the company itself' };
  if (y < 1980 && state.character.gender !== 'female') return { ok: false, reason: 'A ladies\' auxiliary (the men join the company)' };
  return { ok: true };
}
export const auxiliaryName = (state) => `${townOf(state)} Volunteer Fire Department ${yearNow(state) < 1980 ? 'Ladies\' ' : ''}Auxiliary`;

function juniorYear(ctx, s, rng) {
  const j = s.junior;
  if (!j) return;
  if (ctx.state.emergency?.fire) {
    const credit = j.years * 15;
    ctx.state.emergency.fire.xp += credit;
    ctx.log(`Your ${j.years} year${j.years === 1 ? '' : 's'} as a junior count: you came into the company knowing the engines, the knots and the drills (+${credit} XP).`, '🧒', 'good');
    s.junior = null;
    return;
  }
  if (ctx.state.character.age >= 18) {
    ctx.log(`You aged out of ${j.name}. The company would take you as a member any time.`, '🧒', 'muted');
    s.junior = null;
    return;
  }
  j.years += 1;
  ctx.stat('fitness', 2);
  ctx.log(`${j.name}: ${rng.pick(JUNIOR_LINES)}`, '🧒', 'muted');
}

function auxiliaryYear(ctx, s, rng) {
  const a = s.auxiliary;
  if (!a) return;
  a.years += 1;
  ctx.stat('happiness', 2);
  if (rng.chance(0.6)) ctx.log(rng.pick(AUXILIARY_LINES), '🥧', 'muted');
  if (a.years === 25) addHonor(ctx.state, { id: 'auxiliary25', name: `Twenty-five years: ${a.name}`, source: 'civil', icon: '🎗️', prestige: 4, precedence: 61, ribbon: [['#7a1f1f', 2], ['#f4f4f4', 1], ['#7a1f1f', 2]], citation: 'For twenty-five years with the Auxiliary.' });
}

/* ── The year in the company ────────────────────────────────────────────────────────────── */

function memberYear(ctx, s, rng, y, id, m) {
  const { state } = ctx;
  let org = orgOfMember(state, m);
  // How the call reaches you, once each era.
  const [, alertId, alertText] = alertingFor(y);
  if (once(s, `alert.${alertId}`, y)) ctx.log(alertText, '📟', 'info');
  for (const ms of MILESTONES) {
    if (y < ms.year || y > ms.year + 2 || !ms.services.includes(id) || (ms.states && !ms.states.includes(stateIdOf(state)))) continue;
    if (once(s, `ms.${ms.id}`, y)) ctx.log(ms.text, '📰', 'info');
  }
  // Integration: the colored company merges into the town department once segregation ends.
  if (/\bColored\b/.test(m.unit) && !jimCrowHere(state) && y >= 1964) {
    const was = m.unit;
    m.unit = id === 'fire' ? `${townOf(state)} Volunteer Fire Department` : `${townOf(state)} First Aid Squad`;
    if (m.orgId) releaseVolunteerOrg(state, m.orgId);
    m.orgId = null;
    org = ensureVolunteerOrg(state, SERVICES[id], m);
    ctx.log(`${was} has merged into the ${m.unit}. One company, one firehouse — not everyone in either was glad.`, SERVICES[id].icon, 'milestone');
  }
  if (id === 'fire' && m.rankIndex >= 1) s.exposure += 1;
  // Fewer volunteers every year from the 1980s: the company loses a member it can't replace.
  if (org && y >= 1988 && rng.chance(0.2)) {
    const leaver = roster(org).find((p) => p.rankIndex === 0);
    if (leaver) delete org.people[leaver.id];
  }
  // LOSAP: a town or fire district adopts a length-of-service award program (from the late 1970s;
  // approximation: about one town in twelve a year adopts one).
  if (org && y >= 1978 && state.character.age >= 18) {
    if (!org.losap && rng.chance(0.08)) {
      org.losap = y;
      ctx.log(`The voters approved a Length of Service Award Program for ${org.name}: every year you make your points (calls, drills, meetings), you earn credit toward a monthly benefit from age 65.`, '🏦', 'good');
    }
    if (org.losap) s.losap[org.name] = (s.losap[org.name] ?? 0) + 1;
  }
  // Long service.
  if (id === 'fire' && y < 1900 && m.years >= 7 && !state.honors.some((h) => h.id === 'exemptFireman')) {
    addHonor(state, { id: 'exemptFireman', name: 'Exempt Fireman', source: 'civil', icon: '🔰', prestige: 4, precedence: 62, ribbon: [['#c8102e', 2], ['#1d2b4f', 1], ['#c8102e', 2]], citation: `Seven years with ${m.unit}.` });
    ctx.log('Seven years with the company: you are an exempt fireman, free of jury duty and the militia, and a member of the Exempt Firemen\'s Association.', '🔰', 'honor');
  }
  if (m.years >= 20 && !state.honors.some((h) => h.id === `lifeMember.${id}`)) {
    addHonor(state, { id: `lifeMember.${id}`, name: `Life Member, ${m.unit}`, source: 'civil', icon: '🏅', prestige: 6, precedence: 59, ribbon: [['#c8102e', 1], ['#d4a017', 3], ['#c8102e', 1]], citation: `Twenty years of active service with ${m.unit}.` });
    ctx.log(`Twenty years: the membership voted you a life member of ${m.unit}. You never pay dues again.`, '🏅', 'honor');
  }
}

/** Members who left after twenty years or more: the badge is retired at the banquet. */
function retirements(ctx, s) {
  const { state } = ctx;
  for (const id of COMPANY) {
    const now = Boolean(state.emergency?.[id]);
    if (s.active[id] && !now) {
      const last = (state.emergency?.history ?? []).filter((h) => h.serviceId === id).at(-1);
      if (last && last.years >= 20 && !/full-time|Dismissed|terminated/.test(last.reason ?? '') && once(s, `retired.${id}.${last.unit}`)) {
        ctx.log(`At the annual banquet ${last.unit} retired your badge: it hangs in a frame by the engine-room door, with your ${last.years} years and ${last.calls.toLocaleString()} calls.`, '🛡️', 'milestone');
      }
    }
    s.active[id] = now;
  }
}

/** The LOSAP benefit, from 65, vested at five years: about $30 a month per year of credit. */
export const LOSAP_MONTHLY = 30; // Approximation: modelled on New York's programs (up to $20 a month per year, 1989 dollars).
export const losapYears = (s) => Object.values(s.losap ?? {}).reduce((a, b) => a + b, 0);
function losapPayout(ctx, s) {
  const years = Math.min(40, losapYears(s));
  if (ctx.state.character.age < 65 || years < 5) return;
  ctx.earn(years * LOSAP_MONTHLY * 12, 'LOSAP benefit (volunteer service)');
  if (once(s, 'losapStart')) ctx.log(`Your LOSAP benefit began: ${years} years of credit as a volunteer.`, '🏦', 'good');
}

function laterLife(ctx, s, rng, y) {
  const { state } = ctx;
  if (s.wtc && y === 2011 && once(s, 'zadroga')) ctx.log('The Zadroga Act has set up the World Trade Center Health Program. Responders who worked the pile, volunteers included, get a yearly check of their lungs, for life.', '🫁', 'info');
  if (getCondition(state, 'cancer') || s.seen.ffCancer) return;
  const odds = (s.wtc && y >= 2005 ? 0.01 : 0) + (s.exposure >= 10 && state.character.age >= 45 ? Math.min(0.006, s.exposure * 0.0003) : 0);
  if (!odds || !rng.chance(odds)) return;
  s.seen.ffCancer = y;
  ctx.emit('health:addCondition', { id: 'cancer', severity: 25 });
  // Approximation: most states passed firefighter cancer presumption laws between the 1980s and 2010s; cover for volunteers varies.
  ctx.log(s.wtc && y >= 2005
    ? 'The doctors found a cancer. You were at Ground Zero; the World Trade Center Health Program will cover your treatment.'
    : `The doctors found a cancer. Years of smoke and diesel exhaust in the engine bay${y >= 2010 ? ' — your state\'s presumption law treats it as a line-of-duty illness' : ''}.`, '🎗️', 'bad');
}

/* ── One choice a year ──────────────────────────────────────────────────────────────────── */

function mutualAid(ctx, s, rng, y) {
  const { state } = ctx;
  for (const ev of MUTUAL_AID) {
    if (ev.year !== y || s.seen[`aid.${ev.id}`]) continue;
    const serviceId = ev.services.find((id) => state.emergency?.[id] && !state.emergency[id].onLeave);
    if (!serviceId) continue;
    const local = ev.states.includes(stateIdOf(state));
    if (!local && !(ev.national && rng.chance(ev.national))) continue;
    s.seen[`aid.${ev.id}`] = y;
    const m = state.emergency[serviceId];
    ctx.prompt({
      type: 'usVolunteer.aid', icon: ev.icon, title: `Mutual Aid — ${ev.name[0].toUpperCase()}${ev.name.slice(1)}`,
      text: `${m.unit}\n${ev.text}`,
      options: [
        { id: 'go', label: `${ev.icon} Go with the company's crew`, hint: 'Days away, hard and dangerous', tone: 'danger' },
        { id: 'cover', label: '🏠 Stay and cover your own district', hint: 'Someone has to', tone: 'safe' },
      ],
      data: { id: ev.id, serviceId },
    });
    return true;
  }
  return false;
}

const CHOICES = {
  course(state, s, y) {
    const id = COMPANY.find((x) => state.emergency?.[x] && !state.emergency[x].onLeave);
    if (!id) return null;
    const m = state.emergency[id];
    const svc = SERVICES[id];
    const want = [nextRankStatus(state, id, m).next?.cert, ...svc.credentials].filter(Boolean);
    const cert = want.find((c) => !hasCredential(state, c) && pursueEligibility(state, c).ok && !(y - (s.seen[`course.${c}`] ?? -99) < 4));
    if (cert) {
      return { type: 'usVolunteer.course', icon: '📚', title: `The Fire School: ${credentialName(cert)}`,
        text: `The county is running a ${credentialName(cert)} course on weeknights and weekends this spring. ${m.unit} will put you on the list if you want it.`,
        options: [{ id: 'enroll', label: `📚 Sign up for ${credentialName(cert)}`, hint: 'Your unit\'s training budget pays where it can' }, { id: 'pass', label: '🙅 Not this year' }],
        data: { serviceId: id, cert } };
    }
    // Before the certifications: the state fire school's short courses (approximation: from the 1920s).
    if (id === 'fire' && y >= 1925 && y < 1975 && !(y - (s.seen['course.school'] ?? -99) < 5)) {
      return { type: 'usVolunteer.course', icon: '📚', title: 'The State Fire School',
        text: 'The state fire school is holding its week of training at the university: pumps, ladders, rescue and first aid, with companies from all over the state.',
        options: [{ id: 'enroll', label: '📚 Take the week off and go' }, { id: 'pass', label: '🙅 Not this year' }],
        data: { serviceId: id, cert: null } };
    }
    return null;
  },
  social(state, s, y) {
    const id = COMPANY.find((x) => state.emergency?.[x] && !state.emergency[x].onLeave);
    if (!id) return null;
    const [, , name, text] = socialFor(y);
    const what = id === 'fire' ? name : 'the squad\'s fund drive';
    return { type: 'usVolunteer.social', icon: '🎡', title: `${what[0].toUpperCase()}${what.slice(1)}`,
      text: `${id === 'fire' ? text : 'Door to door with the coin cans and a dinner at the VFW hall: the squad runs on donations.'} The company's money for equipment comes from nights like these.`,
      options: [{ id: 'work', label: '🙋 Work every night of it', hint: 'Money for the company, goodwill for you' }, { id: 'enjoy', label: '🎉 Turn up and enjoy it' }, { id: 'skip', label: '🛋️ Skip it this year' }],
      data: { serviceId: id } };
  },
  apparatus(state, s, y) {
    const id = COMPANY.find((x) => state.emergency?.[x] && !state.emergency[x].onLeave && state.emergency[x].years >= 1);
    const m = id && state.emergency[id];
    const org = orgOfMember(state, m);
    const a = id && apparatusFor(id, y);
    if (!org || !a || y - (s.seen[`app.${id}`] ?? -99) < 12) return null;
    const [, , what, cost] = a;
    const rest = y < 1900 ? 'a subscription among the townspeople' : y < 1950 ? 'the town' : 'a fire-district bond';
    return { type: 'usVolunteer.apparatus', icon: SERVICES[id].icon, title: `${org.name}: The Vote on a New ${id === 'fire' ? 'Engine' : 'Ambulance'}`,
      text: `At the monthly meeting the membership votes on buying ${what}. About $${cost.toLocaleString()}: the company's fund would put in its share, the rest from ${rest}.`,
      options: [{ id: 'yes', label: '✋ Vote yes, and speak for it' }, { id: 'no', label: '✋ Vote no: the old one has years in it' }],
      data: { serviceId: id, cost, what } };
  },
  employer(state, s, y) {
    const job = state.career?.job;
    const id = COMPANY.find((x) => state.emergency?.[x] && !state.emergency[x].onLeave);
    if (!job || !id || s.employerOk || y < 1900) return null;
    const [, alertId] = alertingFor(y);
    const how = { bell: 'The fire bell rang', telegraph: 'The box alarm tapped out', siren: 'The siren went', plectron: 'The call came over the radio', pager: 'Your pager went off', app: 'Your pager and phone went off' }[alertId];
    return { type: 'usVolunteer.employer', icon: '📟', title: 'The Call Comes at Work',
      text: `${how} at ten in the morning: a working ${id === 'fire' ? 'fire' : 'call'}, and daytime crews are short. You're at work as ${job.title}, and your boss has noticed how often you leave.`,
      options: [{ id: 'go', label: '🏃 Go: the call comes first', hint: 'Your boss won\'t like it' }, { id: 'stay', label: '💼 Stay at work: others will cover' }, { id: 'ask', label: '🤝 Ask for an understanding about daytime calls' }],
      data: { serviceId: id } };
  },
};

function yearlyChoice(ctx, s, rng, y) {
  const { state } = ctx;
  if (pending(state) || state.prompts.length >= 4) return;
  if (mutualAid(ctx, s, rng, y)) return;
  if (!rng.chance(0.4)) return;
  const options = Object.entries(CHOICES).filter(([k]) => k !== s.lastChoice).map(([k, f]) => [k, f(state, s, y)]).filter(([, p]) => p);
  if (!options.length) return;
  const [k, spec] = rng.pick(options);
  s.lastChoice = k;
  ctx.prompt(spec);
}

/* ── Module ─────────────────────────────────────────────────────────────────────────────── */

export const USVolunteerLifeModule = {
  id: 'usVolunteer',
  order: 40.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.emergency) return;
    const s = usVol(state);
    const rng = rngOf(state);
    const y = yearNow(state);
    losapPayout(ctx, s);
    laterLife(ctx, s, rng, y);
    retirements(ctx, s);
    if (!inUS(state)) return;
    juniorYear(ctx, s, rng);
    auxiliaryYear(ctx, s, rng);
    for (const id of COMPANY) {
      const m = state.emergency[id];
      if (m && !m.onLeave) memberYear(ctx, s, rng, y, id, m);
    }
    if (state.character.alive) yearlyChoice(ctx, s, rng, y);
  },
  actions: {
    joinJunior(ctx) {
      const check = juniorEligibility(ctx.state);
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      const name = juniorName(ctx.state, rngOf(ctx.state).int(1, 99));
      usVol(ctx.state).junior = { name, years: 0, since: ctx.state.character.age };
      ctx.log(`You joined ${name}: Tuesday nights at the firehouse, washing engines and learning the trade.`, '🧒', 'milestone');
    },
    leaveJunior(ctx) {
      const s = usVol(ctx.state);
      if (s.junior) ctx.log(`You left ${s.junior.name}.`, '🚪');
      s.junior = null;
    },
    joinAuxiliary(ctx) {
      const check = auxiliaryEligibility(ctx.state);
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      const name = auxiliaryName(ctx.state);
      usVol(ctx.state).auxiliary = { name, years: 0, since: ctx.state.character.age };
      ctx.log(`You joined the ${name}.`, '🥧', 'milestone');
    },
    leaveAuxiliary(ctx) {
      const s = usVol(ctx.state);
      if (s.auxiliary) ctx.log(`You left the ${s.auxiliary.name}.`, '🚪');
      s.auxiliary = null;
    },
  },
  resolvers: {
    aid(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const m = state.emergency?.[data.serviceId];
      const ev = MUTUAL_AID.find((e) => e.id === data.id);
      if (!m || !ev) return;
      if (optionId !== 'go') {
        m.calls += rng.int(5, 15);
        m.xp += 10;
        return ctx.log(`You covered the district while the crew was away at ${ev.name}: a long week of your own calls.`, '🏠');
      }
      const saves = rng.int(0, 4);
      m.calls += rng.int(10, 30);
      m.saves += saves;
      m.xp += 60;
      ctx.stat('stress', 8);
      ctx.emit('health:trauma', { amount: ev.cancer ? 14 : 8, source: 'dispatch' });
      if (ev.cancer) usVol(state).wtc = true;
      ctx.log(ev.cancer
        ? 'You worked the pile at Ground Zero: bucket lines, the dust, the silence when they found someone. You came home a different person.'
        : `You went with the crew to ${ev.name}${saves ? ` and helped bring ${saves} ${saves === 1 ? 'person' : 'people'} out alive` : ''}. Twelve-hour shifts, sleeping on the engine-room floor.`, ev.icon, 'milestone');
      if (rng.chance(0.12)) {
        const dmg = rng.int(5, 15);
        m.injuries += 1;
        ctx.stat('health', -dmg);
        ctx.log(`You were hurt during the deployment (−${dmg} health).`, '🩹', 'bad');
      }
      addHonor(state, { id: `aid.${ev.id}`, name: `Mutual aid: ${ev.name}`, source: 'civil', icon: ev.icon, prestige: 4, precedence: 63, ribbon: [['#1d2b4f', 2], ['#c8102e', 1], ['#1d2b4f', 2]], citation: `Served with ${m.unit} at ${ev.name}, ${ev.year}.` });
    },
    course(ctx, data, optionId) {
      const s = usVol(ctx.state);
      s.seen[`course.${data.cert ?? 'school'}`] = yearNow(ctx.state);
      const m = ctx.state.emergency?.[data.serviceId];
      if (optionId !== 'enroll' || !m) return;
      if (data.cert) return pursueCredential(ctx, data.cert);
      m.xp += 35;
      ctx.stat('stress', 2);
      ctx.log('A week at the state fire school: pump operation, ladders, smoke-house drills and a certificate of attendance for the firehouse wall.', '📚', 'good');
    },
    social(ctx, data, optionId) {
      const m = ctx.state.emergency?.[data.serviceId];
      const org = orgOfMember(ctx.state, m);
      if (!m || optionId === 'skip') return;
      if (optionId === 'enjoy') { ctx.stat('happiness', 3); return ctx.log('You turned up, ate too much and danced with the band.', '🎉'); }
      const raised = rngOf(ctx.state).int(3, 12) * 1000;
      if (org) {
        org.funds += raised;
        for (const p of Object.values(org.people)) p.rel = Math.min(100, p.rel + 2);
      }
      ctx.stat('happiness', 3);
      ctx.stat('stress', 3);
      ctx.log(`You worked every night of it. The company cleared $${raised.toLocaleString()} for equipment, and the members noticed who did the work.`, '🎡', 'good');
    },
    apparatus(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const m = state.emergency?.[data.serviceId];
      const org = orgOfMember(state, m);
      usVol(state).seen[`app.${data.serviceId}`] = yearNow(state);
      if (!m || !org) return;
      if (!rng.chance(optionId === 'yes' ? 0.65 : 0.35)) {
        return ctx.log(`The vote on ${data.what.replace(/ —.*$/, '')} failed. The old one goes on.`, '✋', optionId === 'yes' ? 'warn' : 'muted');
      }
      // Approximation: the company's fund pays about a seventh; the town, a subscription or a bond pays the rest.
      org.funds = Math.max(0, org.funds - Math.round(data.cost * 0.15));
      org.readiness = Math.min(100, org.readiness + 8);
      ctx.log(`The vote carried. ${data.what[0].toUpperCase()}${data.what.slice(1).replace(/ —.*$/, '')} arrived in the spring, and the whole town came to the housing.`, SERVICES[data.serviceId].icon, 'good');
    },
    employer(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      const m = state.emergency?.[data.serviceId];
      if (!m) return;
      if (optionId === 'go') {
        m.xp += 15;
        m.calls += 1;
        if (job) job.performance = Math.max(0, (job.performance ?? 60) - 6);
        return ctx.log('You dropped everything and went. The crew was glad to see you; your boss was not.', '🏃');
      }
      if (optionId === 'stay') { if (job) job.performance = Math.min(100, (job.performance ?? 60) + 1); return ctx.log('You stayed at your desk and listened to the siren fade.', '💼', 'muted'); }
      const rng = rngOf(state);
      if (rng.chance(0.5)) {
        usVol(state).employerOk = true;
        return ctx.log('Your boss agreed: you can leave for daytime calls as long as the work gets done. A lot of small-town employers feel the same.', '🤝', 'good');
      }
      if (job) job.performance = Math.max(0, (job.performance ?? 60) - 2);
      ctx.log('Your boss said the job pays your wages and the fire company does not.', '🤝', 'warn');
    },
  },
};
