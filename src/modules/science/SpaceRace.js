/**
 * The space race and after: astronaut and cosmonaut selection by era, training, flights, and the
 * hundreds of thousands who built it.
 *
 *   Selection   NASA (1958) picked its first seven from military test pilots in 1959, scientists
 *               in 1965 and 1967, and its first women and first African American astronauts in
 *               1978. The Soviet corps took air force fighter pilots in 1960 and five women in
 *               1962 (Valentina Tereshkova flew in 1963); the next Soviet women came in 1980.
 *               ESA (1975) selected in 1978, 1992, 2009 and 2022; France, Germany, Italy, Japan,
 *               Canada, China (1998, women from 2010) and India (2019) picked their own. The
 *               Soviet Interkosmos programme (1976–88) and Britain's private Project Juno (1989)
 *               chose two candidates each: one flew, one was the backup. You are the backup.
 *   Flights     The famous early flights had famous crews, so here an astronaut of the Mercury,
 *               Gemini and Apollo years serves on support crews and as capsule communicator. You
 *               fly from the Shuttle (1981), Salyut 6 (1977), or your agency's first seats.
 *               The real disasters happen on their real dates (Apollo 1, Soyuz 1 and 11,
 *               Challenger, Columbia), to the real crews, and ground everyone for years.
 *   The builders Engineers on Apollo contracts (1962–72, 400,000 people), the secret Soviet design
 *               bureau OKB-1, and the Soyuz seats sold to the very rich, 2001–09.
 *
 * state.space = { agency, group, status: 'candidate'|'astronaut'|'backup'|'veteran', since, flights: [...], applied: { year: true }, seen: {}, apollo }
 */
import { Random } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { MOS } from '../military/MOS.js';

const cc = (s) => s.character.countryId ?? 'US';
const sideRng = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 48611 + state.character.age * 2381 + salt + 0x5ace) >>> 0);
const pending = (state, type) => state.prompts.some((p) => p.type === type);
const STEM = ['physics', 'chemistry', 'biology', 'mathematics', 'engineering', 'computerScience', 'aviation', 'atmosphericScience', 'environmentalScience', 'geomatics'];
const STEM_JOBS = ['research', 'nationalLab', 'university', 'college', 'medical', 'engineering', 'electricalEng', 'mechanicalEng', 'aerospaceEng', 'chemicalEng', 'nuclearEng', 'tech', 'dataScience', 'meteorology', 'aviation', 'charterAviation', 'spaceIndustry'];
const ESA = { BE: 1975, DK: 1975, FR: 1975, DE: 1975, IT: 1975, NL: 1975, ES: 1975, SE: 1975, CH: 1975, GB: 1975, IE: 1980, AT: 1987, NO: 1987, FI: 1995, PT: 2000, GR: 2005, LU: 2005, CZ: 2008, RO: 2011, PL: 2012, EE: 2015, HU: 2015 };

/**
 * Agencies: select: { year: 'pilots' | 'scientists' | 'both' }, women: years whose group took
 * women (or `womenFrom`), flyFrom: the first year one of your fictional astronauts may fly.
 * Approximation: Soviet and Russian groups are listed by their main selection years.
 */
export const AGENCIES = {
  nasa: { name: 'NASA', countries: ['US'], from: 1958, select: { 1959: 'pilots', 1962: 'pilots', 1963: 'pilots', 1965: 'scientists', 1966: 'pilots', 1967: 'scientists', 1978: 'both', 1980: 'both', 1984: 'both', 1985: 'both', 1987: 'both', 1990: 'both', 1992: 'both', 1994: 'both', 1996: 'both', 1998: 'both', 2000: 'both', 2004: 'both', 2009: 'both', 2013: 'both', 2017: 'both', 2021: 'both', 2025: 'both' }, womenFrom: 1978, flyFrom: 1981, title: 'astronaut' },
  soviet: { name: (y) => (y < 1992 ? 'the Soviet cosmonaut corps' : y < 2004 ? 'the Russian Space Agency' : 'Roscosmos'), countries: ['RU'], from: 1960, select: { 1960: 'pilots', 1962: 'pilots', 1963: 'pilots', 1965: 'both', 1967: 'both', 1970: 'both', 1976: 'both', 1978: 'both', 1980: 'both', 1985: 'both', 1987: 'both', 1989: 'both', 1992: 'both', 1996: 'both', 2003: 'both', 2006: 'both', 2010: 'both', 2012: 'both', 2018: 'both', 2023: 'both' }, women: [1962, 1980], womenFrom: 2012, flyFrom: 1977, title: 'cosmonaut' },
  esa: { name: 'the European Space Agency', countries: Object.keys(ESA), from: 1975, select: { 1978: 'scientists', 1992: 'both', 2009: 'both', 2022: 'both' }, womenFrom: 1992, flyFrom: 1983, title: 'astronaut' },
  cnes: { name: 'CNES, the French space agency', countries: ['FR'], from: 1980, select: { 1980: 'both', 1985: 'both', 1990: 'both' }, womenFrom: 1985, flyFrom: 1982, title: 'spationaute' },
  dlr: { name: 'the German aerospace research establishment', countries: ['DE'], from: 1982, select: { 1982: 'scientists', 1987: 'scientists' }, womenFrom: 1987, flyFrom: 1985, title: 'astronaut' },
  asi: { name: 'the Italian Space Agency', countries: ['IT'], from: 1989, select: { 1989: 'both' }, womenFrom: 1989, flyFrom: 1992, title: 'astronaut' },
  jaxa: { name: (y) => (y < 2003 ? 'NASDA, Japan\'s space agency' : 'JAXA'), countries: ['JP'], from: 1985, select: { 1985: 'scientists', 1992: 'both', 1996: 'both', 1999: 'both', 2009: 'both', 2023: 'both' }, womenFrom: 1985, flyFrom: 1992, title: 'astronaut' },
  csa: { name: (y) => (y < 1989 ? 'the National Research Council\'s astronaut programme' : 'the Canadian Space Agency'), countries: ['CA'], from: 1983, select: { 1983: 'scientists', 1992: 'both', 2009: 'both', 2017: 'both' }, womenFrom: 1983, flyFrom: 1984, title: 'astronaut' },
  cnsa: { name: 'the People\'s Liberation Army astronaut corps', countries: ['CN'], from: 1998, select: { 1998: 'pilots', 2010: 'pilots', 2020: 'both' }, womenFrom: 2010, flyFrom: 2008, title: 'taikonaut' },
  isro: { name: 'ISRO\'s Gaganyaan programme', countries: ['IN'], from: 2019, select: { 2019: 'pilots' }, womenFrom: 9999, flyFrom: 2025, title: 'gagannaut' },
};
/** Guest seats: your country's two candidates, one of whom history flew. */
export const GUEST_SEATS = {
  CZ: [1976, 'Interkosmos'], PL: [1976, 'Interkosmos'], BG: [1978, 'Interkosmos'], HU: [1978, 'Interkosmos'], CU: [1978, 'Interkosmos'], MN: [1978, 'Interkosmos'], RO: [1978, 'Interkosmos'],
  VN: [1979, 'Interkosmos'], IN: [1982, 'Interkosmos'], SY: [1985, 'Interkosmos'], AF: [1988, 'Interkosmos'], GB: [1989, 'Project Juno'],
};
/** The real disasters, to the real crews. */
const DISASTERS = {
  1967: { RU: 'Soyuz 1 crashed on landing; its cosmonaut was killed.', US: 'A fire in the Apollo 1 capsule during a launch rehearsal killed all three astronauts.' },
  1971: { RU: 'The Soyuz 11 crew died when their capsule lost its air on the way home from Salyut 1.' },
  1986: { '*': 'The Shuttle Challenger broke apart 73 seconds after launch. All seven were lost. The Shuttles are grounded.' },
  2003: { '*': 'The Shuttle Columbia broke up on re-entry. All seven were lost. The Shuttles are grounded.' },
};
const ESA_LIKE = ['esa', 'cnes', 'dlr', 'asi', 'jaxa', 'csa'];

export const agencyName = (a, y) => (typeof a.name === 'function' ? a.name(y) : a.name);
export const spaceOf = (state) => state.space ?? null;
const ensure = (state) => (state.space ??= { agency: null, group: null, status: null, flights: [], applied: {}, seen: {} });

/** Agencies whose selection this year you could apply to. */
export function selectionsOpen(state, y = yearNow(state)) {
  const c = cc(state);
  return Object.entries(AGENCIES).filter(([, a]) => a.select[y] && a.countries.includes(c) && (a !== AGENCIES.esa || y >= (ESA[c] ?? 9999))).map(([id]) => id);
}

const isPilot = (state) => {
  const svc = state.military?.service;
  if (svc && MOS[svc.mos]?.pilot && svc.track === 'officer') return true;
  return ['aviation', 'charterAviation'].includes(state.career?.job?.professionId) && (state.career.job.levelId ?? '') !== 'student';
};
const degreeIn = (state, programs) => (state.education?.degrees ?? []).some((d) => STEM.includes(d.major) && (!programs || programs.includes(d.programId) || programs.includes(d.type)));

/** Can you apply to this agency's group this year? { ok, reason } */
export function eligibility(state, id, y = yearNow(state)) {
  const a = AGENCIES[id];
  const kind = a?.select[y];
  if (!kind) return { ok: false, reason: 'No selection this year' };
  const age = state.character.age;
  if (age < 25 || age > (y < 1970 ? 39 : 46)) return { ok: false, reason: y < 1970 ? 'Ages 25–39' : 'Ages 25–46' };
  if (state.character.gender === 'female' && !(a.women ?? []).includes(y) && y < a.womenFrom) return { ok: false, reason: `${agencyName(a, y)} is not selecting women` };
  // Approximation: no Black American was selected by NASA before the 1978 group.
  if (id === 'nasa' && y < 1978 && state.character.ancestry === 'black') return { ok: false, reason: 'NASA is not selecting Black Americans yet' };
  if ((state.stats.health ?? 0) < 70 || (state.stats.fitness ?? 50) < 55) return { ok: false, reason: 'Needs health 70+ and fitness 55+' };
  if (state.legal?.incarceration || state.legal?.record?.some((r) => r.severity === 'felony')) return { ok: false, reason: 'A clean record' };
  const pilot = isPilot(state);
  // Mercury (1959), the first Soviet group (1960) and China's (1998) took only military pilots.
  const militaryOnly = (id === 'nasa' && y === 1959) || (id === 'soviet' && y <= 1963) || (id === 'cnsa' && y < 2020) || id === 'isro';
  if (militaryOnly && !(pilot && state.military?.service)) return { ok: false, reason: 'Military jet pilots only' };
  if (kind === 'pilots') return pilot ? { ok: true, route: 'pilot' } : { ok: false, reason: 'Test and jet pilots only' };
  const scientist = kind === 'scientists' && id === 'nasa' ? degreeIn(state, ['phd', 'doctorate']) : degreeIn(state);
  if (scientist && STEM_JOBS.includes(state.career?.job?.professionId)) return { ok: true, route: 'scientist' };
  if (kind === 'both' && pilot) return { ok: true, route: 'pilot' };
  return { ok: false, reason: kind === 'scientists' && id === 'nasa' ? 'A doctorate in science and a research post' : 'A science or engineering degree and a job in the field, or jet piloting' };
}

/** Interkosmos wanted pilots or scientists; Project Juno took any scientifically trained adult. */
function guestEligible(state, prog) {
  const age = state.character.age;
  if (age < (prog === 'Project Juno' ? 21 : 25) || age > 45 || (state.stats.health ?? 0) < 70) return false;
  return degreeIn(state) || (prog !== 'Project Juno' && isPilot(state));
}

export function selectionOdds(state, id) {
  const s = state.stats;
  return Math.max(0.02, Math.min(0.22, 0.05 + ((s.smarts ?? 50) - 60) / 400 + ((s.fitness ?? 50) - 55) / 800 + (isPilot(state) ? 0.03 : 0) + (ESA_LIKE.includes(id) ? 0.02 : 0)));
}

/** You are in: candidate training begins. */
export function admit(ctx, id) {
  const { state } = ctx;
  const sp = ensure(state);
  const y = yearNow(state);
  const a = AGENCIES[id];
  Object.assign(sp, { agency: id, group: y, status: 'candidate', since: y });
  ctx.stat('happiness', 15);
  ctx.emit('fame:buzz', { amount: 8 });
  ctx.emit('news:story', { tier: 'national', headline: `${agencyName(a, y)} names its new ${a.title}s`, weight: 5, icon: '🚀', you: true });
  ctx.log(`You were selected as a ${a.title} candidate by ${agencyName(a, y)}, one of a handful from thousands. Training starts now: jets, survival, systems, and a centrifuge.`, '🚀', 'milestone');
}

/** Where a flight of yours goes, by agency and year; null if no flight can happen. */
export function flightFor(state, id, y = yearNow(state)) {
  const a = AGENCIES[id];
  if (!a || y < a.flyFrom) return null;
  // The Shuttle stood down after Challenger (to September 1988) and Columbia (to July 2005).
  const grounded = (y >= 1986 && y <= 1987) || (y >= 2003 && y <= 2004);
  if (id === 'soviet') return { vehicle: 'a Soyuz', where: y < 1986 ? 'the Salyut station' : y < 2000 ? 'the Mir station' : 'the International Space Station', days: [120, 200] };
  if (id === 'cnsa') return y < 2021 ? { vehicle: 'a Shenzhou capsule', where: y < 2011 ? 'Earth orbit' : 'the Tiangong laboratory', days: [3, 33] } : { vehicle: 'a Shenzhou capsule', where: 'the Tiangong space station', days: [90, 190] };
  if (id === 'isro') return { vehicle: 'a commercial capsule', where: 'the International Space Station', days: [14, 20] };
  if (y >= 2020) return { vehicle: 'a SpaceX Crew Dragon', where: 'the International Space Station', days: [150, 200] };
  if (y >= 2012) return { vehicle: 'a Soyuz from Baikonur', where: 'the International Space Station', days: [150, 200] };
  if (grounded) return id === 'nasa' ? null : { vehicle: 'a Soyuz', where: y < 2000 ? 'the Mir station' : 'the International Space Station', days: [8, 14] };
  return { vehicle: 'the Space Shuttle', where: y >= 2000 ? 'the International Space Station' : y >= 1995 && y < 1999 ? 'the Mir station' : 'Earth orbit', days: [7, 16] };
}

function fly(ctx) {
  const { state } = ctx;
  const sp = state.space;
  const y = yearNow(state);
  const a = AGENCIES[sp.agency];
  const f = flightFor(state, sp.agency, y);
  const rng = sideRng(state, 0xf1);
  const days = rng.int(...f.days);
  const eva = rng.chance(0.3);
  sp.flights.push({ year: y, vehicle: f.vehicle, where: f.where, days, eva });
  ctx.stat('happiness', 14);
  ctx.emit('fame:buzz', { amount: sp.flights.length === 1 ? 14 : 6 });
  ctx.log(`You flew to ${f.where} aboard ${f.vehicle}: ${days} days in space${eva ? ', and a spacewalk with the Earth turning under your boots' : ''}.`, '🚀', 'milestone');
  if (rng.chance(0.03)) { ctx.stat('health', -6); ctx.log('An alarm, a leak, a long hour: a real emergency on the flight. You got through it, and nobody outside the agency heard.', '🚨', 'warn'); }
  if (sp.flights.length === 1) {
    const ussr = sp.agency === 'soviet';
    addHonor(state, { id: 'space.firstFlight', source: 'civil', name: ussr ? (y < 1992 ? 'Pilot-Cosmonaut of the USSR' : 'Pilot-Cosmonaut of the Russian Federation') : `${agencyName(a, y)} ${a.title} wings`, icon: '🚀', prestige: 10, precedence: 30, citation: 'For a flight into space.' });
    if (ussr) addHonor(state, { id: 'space.hero', source: 'civil', name: y < 1992 ? 'Hero of the Soviet Union' : 'Hero of the Russian Federation', icon: '⭐', prestige: 20, precedence: 5, citation: 'Awarded for a cosmonaut\'s first flight.' });
  }
}

function corpsTick(ctx) {
  const { state } = ctx;
  const sp = state.space;
  const y = yearNow(state);
  const rng = sideRng(state, 0xc0);
  const a = AGENCIES[sp.agency];
  // The real disasters, to the real crews: you knew them.
  const dis = DISASTERS[y] && (DISASTERS[y][cc(state)] ?? DISASTERS[y]['*']);
  if (dis && !sp.seen[`d${y}`]) { sp.seen[`d${y}`] = true; ctx.stat('happiness', -8); ctx.log(`${dis} You trained with them.`, '🕯️', 'bad'); }
  if (sp.status === 'backup') {
    sp.status = 'veteran';
    return ctx.log(`You trained for the flight to the last day as the backup. The other candidate flew; you watched the launch from the bunker, and came home famous anyway.`, '🛰️', 'milestone');
  }
  const stillServing = state.career?.job || state.military?.service;
  if (!stillServing) { sp.status = 'veteran'; return ctx.log(`You left ${agencyName(a, y)}'s ${a.title} office.`, '🚪', 'info'); }
  if (sp.status === 'candidate') {
    // Approximation: 1960s astronauts died in training-jet crashes at about this rate.
    if (y < 1970 && rng.chance(0.004)) return ctx.die('Killed in the crash of a training jet');
    if (y - sp.since >= 2) { sp.status = 'astronaut'; ctx.log(`You finished training: a qualified ${a.title}, eligible for a crew.`, '🧑‍🚀', 'good'); }
    return;
  }
  if (sp.status !== 'astronaut') return;
  if (state.character.age >= 58 || (sp.flights.length >= 3 && rng.chance(0.25))) { sp.status = 'veteran'; return ctx.log(`You retired from the ${a.title} corps${sp.flights.length ? ` after ${sp.flights.length} flight${sp.flights.length > 1 ? 's' : ''}` : ''}.`, '🧑‍🚀', 'info'); }
  if (flightFor(state, sp.agency, y)) {
    if (rng.chance(0.32)) fly(ctx);
    return;
  }
  ctx.log(rng.pick([`You served on a support crew${y < 1973 ? ' for an Apollo mission' : ''}, and as capsule communicator: the voice the crew hears from the ground.`, 'You spent the year as a backup crew member: every simulation, none of the flight.', 'You tested hardware, sat on design reviews and flew chase planes.']), '🎧', 'info');
}

/** Engineers who built it: Apollo contracts and the Soviet design bureau. */
function buildersTick(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const y = yearNow(state);
  const sp = ensure(state);
  if (!job || sp.apollo || pending(state, 'spaceRace.builders')) return;
  const eng = ['aerospaceEng', 'electricalEng', 'mechanicalEng', 'engineering', 'tech', 'dataScience', 'manufacturing', 'chemicalEng'].includes(job.professionId);
  if (!eng) return;
  const us = cc(state) === 'US' && y >= 1962 && y <= 1971;
  const ru = cc(state) === 'RU' && y >= 1956 && y <= 1974;
  if (!(us || ru) || !sideRng(state, 0xb1).chance(0.25)) return;
  ctx.prompt({
    type: 'spaceRace.builders', icon: '🛠️', title: us ? 'An Apollo Contract' : 'The Design Bureau',
    text: us ? 'Your firm has won a contract on the Apollo programme and wants its best people on it: long hours, zero defects, and a deadline set by a dead president.' : 'Men from the ministry ask you to join an unnamed design bureau outside Moscow (OKB-1). Your work will be secret; so is the name of the Chief Designer.',
    options: [{ id: 'join', label: '🚀 Join the programme', hint: 'Long hours; part of history' }, { id: 'no', label: '🙅 Stay on your own work' }],
    data: { us },
  });
}

export const SpaceRaceModule = {
  id: 'spaceRace',
  order: 31.45,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (state.character.age < 18 || state.legal?.incarceration) return;
    const sp = state.space;
    const y = yearNow(state);
    if (sp?.status && sp.status !== 'veteran') corpsTick(ctx);
    if (!state.character.alive) return;
    buildersTick(ctx);
    const s2 = state.space;
    if (y === 1969 && s2 && !s2.seen.apollo11 && (s2.agency === 'nasa' || (s2.apollo && cc(state) === 'US'))) {
      s2.seen.apollo11 = true;
      ctx.log(s2.agency === 'nasa' ? 'In July you sat in Mission Control as Apollo 11 landed on the Moon: "The Eagle has landed."' : 'In July the hardware you helped build carried Apollo 11 to the Moon. The whole office watched on a television someone wheeled in.', '🌕', 'milestone');
    }
    if (state.space?.status) return;
    // A selection this year.
    const open = selectionsOpen(state, y).filter((id) => eligibility(state, id, y).ok && !state.space?.applied?.[`${id}${y}`]);
    if (open.length && !pending(state, 'spaceRace.select')) {
      const id = open[0];
      const a = AGENCIES[id];
      ctx.prompt({ type: 'spaceRace.select', icon: '🚀', title: `${agencyName(a, y)} Is Selecting ${a.title[0].toUpperCase()}${a.title.slice(1)}s`, text: `${agencyName(a, y)} has called for applications. Thousands will apply; a handful will be picked after weeks of medical tests and interviews.`, options: [{ id: 'apply', label: '📝 Apply', hint: `About a ${Math.round(selectionOdds(state, id) * 100)}% chance for someone like you` }, { id: 'no', label: '🙅 Not for me' }], data: { id, y } });
    }
    const guest = GUEST_SEATS[cc(state)];
    if (guest && guest[0] === y && !pending(state, 'spaceRace.guest') && guestEligible(state, guest[1])) {
      ctx.prompt({ type: 'spaceRace.guest', icon: '🛰️', title: guest[1] === 'Project Juno' ? 'Astronaut Wanted, No Experience Necessary' : 'A Seat on a Soviet Flight', text: guest[1] === 'Project Juno' ? 'A radio advertisement: "Astronaut wanted. No experience necessary." A private consortium is choosing a Briton to fly to the Mir station.' : 'The Interkosmos programme will fly one of your countrymen to a Soviet space station, and two candidates will train at Star City.', options: [{ id: 'apply', label: '📝 Apply' }, { id: 'no', label: '🙅 No' }], data: { prog: guest[1] } });
    }
  },
  actions: {
    /** A seat on a Soyuz to the station, 2001–09, for the very rich. */
    buySeat(ctx) {
      const { state } = ctx;
      const y = yearNow(state);
      if (y < 2001 || y > 2009) return ctx.toast('No seats are for sale this year', 'warn');
      if ((state.space?.flights?.length ?? 0) > 0) return ctx.toast('You have been', 'warn');
      if (state.character.age < 30 || (state.stats.health ?? 0) < 60) return ctx.toast('Ages 30+, health 60+', 'warn');
      const price = ctx.today(25000000);
      if (!ctx.spend(price, 'A seat on a Soyuz to the space station')) return ctx.toast(`A seat costs about $${price.toLocaleString()}`, 'warn');
      const sp = ensure(state);
      sp.flights.push({ year: y, vehicle: 'a Soyuz', where: 'the International Space Station', days: 10, eva: false, tourist: true });
      ctx.stat('happiness', 15);
      ctx.emit('fame:buzz', { amount: 20 });
      ctx.log(`After six months of training at Star City you flew a Soyuz to the International Space Station for ten days, as a paying "spaceflight participant".`, '🚀', 'milestone');
    },
  },
  resolvers: {
    select(ctx, data, optionId) {
      const { state } = ctx;
      const sp = ensure(state);
      sp.applied[`${data.id}${data.y}`] = true;
      if (optionId !== 'apply') return;
      if (!eligibility(state, data.id, data.y).ok) return ctx.log('Your application was screened out.', '📝', 'muted');
      if (sideRng(state, 0xa9).chance(selectionOdds(state, data.id))) return admit(ctx, data.id);
      ctx.stat('happiness', -3);
      ctx.log(`You made it to the medical tests and the interviews, and then a polite letter: not this time.`, '📝', 'warn');
    },
    guest(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'apply') return;
      if (sideRng(state, 0x9e).chance(0.15)) {
        const sp = ensure(state);
        Object.assign(sp, { agency: 'soviet', group: yearNow(state), status: 'backup', since: yearNow(state) });
        ctx.emit('fame:buzz', { amount: 10 });
        return ctx.log(`You were one of the two candidates chosen for ${data.prog}. You leave for Star City, outside Moscow, to learn Russian and the Soyuz.`, '🛰️', 'milestone');
      }
      ctx.log(`Thousands applied to ${data.prog}. You weren't one of the two.`, '📝', 'muted');
    },
    builders(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'join') return;
      ensure(state).apollo = yearNow(state);
      ctx.stat('stress', 5);
      if (state.career.job) state.career.job.performance = Math.min(100, (state.career.job.performance ?? 50) + 5);
      ctx.log(data.us ? 'You joined the Apollo programme: twelve-hour days, slide rules and a Moon to reach before the decade was out.' : 'You joined OKB-1. You may not say where you work, even at home.', '🚀', 'good');
    },
  },
};
