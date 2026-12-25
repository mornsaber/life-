/**
 * Flying for a living, by era (the ladders, medicals, seniority, furloughs and the age-65 rule
 * live in career/Transport.js; the airlines by name in world/NamedFirms.js). This adds what the
 * years did to the people in the job:
 *
 *   Pioneers     the US Air Mail Service (1918–27), barnstorming in war-surplus Jennies until the
 *                Air Commerce Act (1926), the lighted airway, Imperial Airways' Empire routes,
 *                J.R.D. Tata's first Karachi–Bombay mail (1932), Air-India International (1948).
 *   Stewardesses Ellen Church and the first eight (Boeing Air Transport, 1930): nurses, small and
 *                single. The age ceiling (US: grounded at 32 until the EEOC rulings of 1968; Air
 *                India's air hostesses at 35 until the Nergesh Meerza case, 1981), the weigh-in,
 *                and men kept out of the cabin until Diaz v. Pan Am (1971). The no-marriage rule
 *                itself is a marriage bar (career/EraPay.js).
 *   Jet age      the Comet (BOAC, 1952) and its grounding (1954), the 707 across the Atlantic
 *                (Pan Am and BOAC, October 1958), the hijackings to Cuba and airport screening
 *                (US, January 1973), Tenerife (1977).
 *   Deregulation the US Airline Deregulation Act (1978): fare wars and two-tier pay; PATCO (1981).
 *   The age-60 rule  US airline pilots left the flight deck at 60 from 1960 until December 2007.
 *   After 9/11   furloughs, the locked cockpit door, bankruptcies and pensions handed to the PBGC;
 *                COVID groundings (2020) and the pilot shortage that followed (2022–23).
 *
 * state.airEras = { seen: { id: year } }
 */
import { Random } from '../../../core/Random.js';
import { yearNow, PRESENT } from '../../world/Eras.js';
import { getProfession } from '../JobTrees.js';
import { levelById, ladderFor } from '../Ladder.js';
import { hire, leaveJob } from '../CareerEngine.js';
import { createEmployer } from '../Employers.js';
import { unemploymentBenefit } from '../../world/CountryLaw.js';
import { flagAirline } from '../../world/Airlines.js';

const AIR = ['aviation', 'charterAviation', 'flightAttendant', 'airTrafficControl'];
const PILOTS = ['aviation', 'charterAviation'];
const cc = (s) => s.character.countryId ?? 'US';
const female = (s) => s.character.gender === 'female';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 6113) ^ (state.character.age * 457 + 0x3a1)) >>> 0);
const profOf = (s) => s.career?.job?.professionId;
const pilot = (s) => PILOTS.includes(profOf(s));
const fa = (s) => profOf(s) === 'flightAttendant';
const atc = (s) => profOf(s) === 'airTrafficControl';

/** The national airline of the day, for the text (null where there was none). */
export function flagCarrier(c, y) {
  const T = {
    GB: [[1924, 'Imperial Airways'], [1940, 'BOAC'], [1974, 'British Airways']],
    // Tata Air Services (1932), Tata Air Lines (1938), Air India (1946); nationalised 1953; back to Tata in 2022.
    IN: [[1932, 'Tata Air Services'], [1938, 'Tata Air Lines'], [1946, 'Air India'], [1948, 'Air-India International'], [1962, 'Air India']],
    FR: [[1933, 'Air France']],
    // Deutsche Luft Hansa (1926–45); the new Lufthansa flew from 1955.
    DE: [[1926, 'Deutsche Luft Hansa'], [1945, null], [1955, 'Lufthansa']],
    NL: [[1919, 'KLM']],
    AU: [[1920, 'Qantas'], [1934, 'Qantas Empire Airways'], [1967, 'Qantas']],
    CA: [[1937, 'Trans-Canada Air Lines'], [1965, 'Air Canada']],
    JP: [[1951, 'Japan Air Lines']],
    IE: [[1936, 'Aer Lingus']],
    RU: [[1932, 'Aeroflot']],
    // Pan Am flew the flag abroad without being one (1927–91).
    US: [[1927, 'Pan Am'], [1992, null]],
  }[c];
  // Elsewhere the flag carrier marked in world/Airlines.js (Swissair, Garuda, El Al).
  if (!T) return flagAirline(c, y);
  let name = null;
  for (const [from, n] of T) if (y >= from) name = n;
  return name;
}

/** [id, when(state, y, c), text(state, y, c), icon, stats] — each once a life. */
export const AIR_MOMENTS = [
  ['airmail', (s, y, c) => c === 'US' && y >= 1918 && y < 1927 && pilot(s), () => 'You fly the Post Office\'s air mail in an open-cockpit DH-4: a canvas sack behind you, a road map on your knee, and no instruments worth the name. More than thirty Air Mail Service pilots were killed before the routes went to contractors.', '✉️', { stress: 4 }],
  ['barnstorm', (s, y, c) => ['US', 'CA'].includes(c) && y >= 1919 && y < 1927 && pilot(s), () => 'A war-surplus Curtiss Jenny bought for a few hundred dollars: you barnstorm from farm to farm, five dollars a ride, wing-walkers on Sundays. Nobody licenses pilots yet.', '🛩️', { happiness: 3 }],
  ['licence1926', (s, y, c) => c === 'US' && y >= 1927 && y <= 1928 && pilot(s), () => 'The Air Commerce Act means a federal pilot\'s licence and an inspected aircraft. The barnstorming days are ending.', '📜', {}],
  ['beacons', (s, y, c) => c === 'US' && y >= 1924 && y < 1935 && pilot(s), () => 'At night you fly from one rotating beacon to the next along the lighted airway, one every ten miles or so, and pray for clear skies.', '🗼', { stress: 2 }],
  ['empire', (s, y, c) => c === 'GB' && y >= 1924 && y < 1940 && (pilot(s) || fa(s)), () => 'Imperial Airways\' Empire routes: Croydon to Karachi or Cape Town in a week of hops, nights in rest houses, and from 1937 the great flying boats.', '🌍', { happiness: 2 }],
  ['tataMail', (s, y, c) => c === 'IN' && y >= 1932 && y < 1946 && (pilot(s) || fa(s)), () => 'Tata\'s airline began in 1932 with J.R.D. Tata flying the mail from Karachi to Bombay himself in a Puss Moth. Now you fly the line.', '✉️', {}],
  ['malabar', (s, y, c) => c === 'IN' && y >= 1948 && y < 1953 && (pilot(s) || fa(s)), () => 'Air-India International flies to London now, its Constellations named after Indian princesses; the first, the Malabar Princess, left Bombay in June 1948.', '👑', { happiness: 2 }],
  ['nurses', (s, y, c) => c === 'US' && y >= 1930 && y < 1942 && fa(s) && female(s), () => 'Stewardesses are registered nurses, as Ellen Church and the first eight were in 1930: under 25, small and light, single. You serve the meals, wind the clocks and sometimes help refuel the plane.', '🩺', {}],
  ['weighIn', (s, y, c) => ['US', 'GB', 'AU', 'CA'].includes(c) && y >= 1950 && y < 1990 && fa(s) && female(s), () => 'The supervisor weighs you before the trip. A few pounds over the airline\'s chart means suspension until you lose them; girdles are checked too.', '⚖️', { stress: 3, happiness: -2 }],
  // Approximation: Pan Am and a few others kept male stewards and pursers on international routes.
  ['menAisle', (s, y, c) => c === 'US' && y >= 1946 && y < 1972 && fa(s) && !female(s), () => 'Nearly every airline hires only women for the cabin; you are one of the few men, a purser on international routes. It takes Diaz v. Pan American (1971) to open the job to men.', '🧳', {}],
  ['diaz', (s, y, c) => c === 'US' && y >= 1972 && y < 1976 && fa(s), () => 'After Diaz v. Pan Am the airlines must hire men as cabin crew, and "stewardess" is giving way to "flight attendant".', '⚖️', {}],
  ['comet', (s, y, c) => c === 'GB' && y >= 1952 && y < 1954 && (pilot(s) || fa(s)), () => 'BOAC\'s Comet is the first jet airliner in service: twice as fast and so smooth that a coin stands on its edge on the tray table.', '✈️', { happiness: 3 }],
  ['cometDown', (s, y, c) => c === 'GB' && y >= 1954 && y <= 1955 && (pilot(s) || fa(s)), () => 'Two Comets broke up over the Mediterranean in 1954 and the fleet was grounded. Metal fatigue, the inquiry found.', '💥', { stress: 4 }],
  ['jetAge', (s, y, c) => y >= 1958 && y < 1963 && (pilot(s) || fa(s)) && ['US', 'GB', 'FR', 'NL', 'DE', 'AU', 'CA', 'IN', 'JP'].includes(c), (s, y, c) => `The jet age: ${flagCarrier(c, y) ?? 'the big airlines'} ${c === 'US' ? 'flies Boeing 707s across the Atlantic' : 'is buying jets'}, the piston men go back to school, and New York is seven hours from London.`, '🛫', { happiness: 2 }],
  ['hijack', (s, y, c) => c === 'US' && y >= 1968 && y < 1973 && (pilot(s) || fa(s)), () => '"Take me to Havana": hijackings come almost weekly. The airline issues approach charts for José Martí airport and tells crews to cooperate.', '🔫', { stress: 4 }],
  ['screening', (s, y, c) => c === 'US' && y >= 1973 && y <= 1974 && (pilot(s) || fa(s)), () => 'From January 1973 every passenger goes through a metal detector. The hijackings stop almost overnight.', '🛂', {}],
  ['tenerife', (s, y) => y >= 1977 && y <= 1978 && (pilot(s) || atc(s)), () => 'Tenerife: two 747s collided on a foggy runway, 583 dead, a misheard clearance. The industry starts teaching captains to listen to their crews.', '🌫️', { stress: 3 }],
  ['dereg', (s, y, c) => c === 'US' && y >= 1979 && y < 1986 && (pilot(s) || fa(s)), () => 'Deregulation: the Civil Aeronautics Board no longer sets fares or routes. New airlines undercut the old, fares tumble, and your contract now has a lower "B scale" for new hires.', '📉', { stress: 4 }],
  ['braniff', (s, y, c) => c === 'US' && y === 1982 && (pilot(s) || fa(s)), () => 'Braniff grounded its fleet in May: the first big airline to die after deregulation. Its crews are walking the job fairs.', '🪦', { stress: 3 }],
  ['panamEnd', (s, y, c) => c === 'US' && y >= 1991 && y <= 1992 && (pilot(s) || fa(s)), () => 'Pan Am and Eastern both stopped flying in 1991. The blue globe on the terminal is coming down.', '🌐', { happiness: -2 }],
  ['cockpitDoor', (s, y) => y >= 2002 && y < 2005 && (pilot(s) || fa(s)), () => 'The cockpit door is armoured and locked for the whole flight now. Nobody visits the flight deck any more.', '🔒', {}],
  ['pension', (s, y, c) => c === 'US' && y >= 2004 && y < 2007 && pilot(s) && (s.career.job?.yearsAtEmployer ?? 0) >= 10, () => 'Bankruptcy court: your airline handed its pilots\' pension plan to the federal pension insurer, which pays a fraction of what you were promised, and pay is cut by a third.', '💸', { stress: 6, happiness: -5 }],
  ['covid', (s, y) => y === 2020 && AIR.includes(profOf(s)), () => 'The pandemic: three in four aircraft parked in the desert, empty terminals, and the airline begging senior staff to take early retirement.', '🦠', { stress: 6, happiness: -3 }],
];

/** Grounded by age: [country, until, age]. Approximation: US carriers dropped the ceiling after the EEOC's 1968 rulings; Air India's retirement at 35 stood until 1981. */
const STEWARDESS_AGE = { US: { until: 1968, age: 32, what: 'the airline\'s age rule for stewardesses' }, IN: { until: 1981, age: 35, what: 'Air India\'s retirement age for air hostesses' } };

function moments(ctx, rng, y, c) {
  const { state } = ctx;
  const seen = (state.airEras ??= { seen: {} }).seen;
  const fits = AIR_MOMENTS.filter(([id, when]) => !seen[id] && when(state, y, c));
  if (!fits.length || !rng.chance(0.55)) return;
  const [id, , text, icon, stats] = rng.pick(fits);
  seen[id] = y;
  ctx.log(text(state, y, c), icon, 'info');
  for (const [k, v] of Object.entries(stats)) ctx.stat(k, v);
}

function stewardessAge(ctx, y, c) {
  const { state } = ctx;
  const rule = STEWARDESS_AGE[c];
  if (!rule || !fa(state) || !female(state) || y >= rule.until || state.character.age < rule.age) return false;
  const level = levelById(getProfession('flightAttendant'), state.career.job.levelId);
  if (level?.track === 'mgmt') return false; // a supervisor on the ground is not grounded
  leaveJob(ctx, `Grounded at ${rule.age} under ${rule.what}`);
  ctx.log(`You turned ${rule.age}, and under ${rule.what} you can no longer fly. They offered you a desk job in reservations.`, '🛬', 'bad');
  ctx.stat('happiness', -6);
  return true;
}

/** 9/11: US crews furloughed by the tens of thousands, junior first. */
function nineEleven(ctx, rng, y, c) {
  const { state } = ctx;
  const seen = (state.airEras ??= { seen: {} }).seen;
  if (c !== 'US' || y !== 2001 || seen.nineEleven || !(pilot(state) || fa(state))) return false;
  seen.nineEleven = y;
  const job = state.career.job;
  ctx.log('September 11th: four airliners hijacked, crews among the dead, every aircraft in the country ordered down. When the skies reopened the airlines cut a fifth of their flying.', '🕯️', 'bad');
  ctx.stat('stress', 8);
  ctx.stat('happiness', -6);
  if ((job.yearsAtEmployer ?? 0) < 5 && rng.chance(0.5)) {
    const ui = unemploymentBenefit(c, job.salary);
    leaveJob(ctx, `Furloughed by ${job.employer.name} after September 11th`);
    ctx.earn(ui.amount, ui.name);
    return true;
  }
  return false;
}

/** The regional pilot shortage: signing bonuses for first officers (2022–23). */
function shortage(ctx, rng, y, c) {
  const { state } = ctx;
  const seen = (state.airEras ??= { seen: {} }).seen;
  if (c !== 'US' || y < 2022 || y > 2023 || seen.shortage || profOf(state) !== 'aviation' || state.career.job.levelId !== 'fo') return;
  seen.shortage = y;
  const bonus = ctx.today(rng.int(10, 30) * 1000);
  ctx.earn(bonus, 'Regional airline retention bonus', { wage: true });
  ctx.log(`Pilots retiring early in the pandemic left the airlines short. Your regional paid a retention bonus of $${bonus.toLocaleString()} to keep you from the majors.`, '💵', 'good');
}

function age60Prompt(ctx, y, c) {
  const { state } = ctx;
  const job = state.career.job;
  if (c !== 'US' || y < 1960 || y >= 2008 || state.character.age < 60 || !pilot(state) || job.age60Prompted) return;
  const level = levelById(getProfession(job.professionId), job.levelId);
  if (!level?.part121 || state.prompts.some((p) => p.type === 'airEras.age60')) return;
  job.age60Prompted = true;
  ctx.prompt({
    type: 'airEras.age60', icon: '🎂', title: 'The Age-60 Rule',
    text: `The FAA bars airline pilots from the flight deck at 60. Your last trip as ${job.title} is coming up.`,
    options: [
      ...(y < 1995 ? [{ id: 'engineer', label: '🔧 Move to the flight engineer\'s seat', hint: 'The rule covers only the two pilots\' seats' }] : []),
      { id: 'corporate', label: '🛩️ Fly corporate or charter', hint: 'No age limit outside the airlines' },
      { id: 'retire', label: '🏖️ Retire' },
    ],
  });
}

function patcoPrompt(ctx, y, c) {
  const { state } = ctx;
  if (c !== 'US' || y !== 1981 || !atc(state) || state.airEras?.seen?.patco || state.prompts.some((p) => p.type === 'airEras.patco')) return;
  (state.airEras ??= { seen: {} }).seen.patco = y;
  ctx.prompt({
    type: 'airEras.patco', icon: '📡', title: 'The PATCO Strike',
    text: 'August 1981: the controllers\' union, PATCO, has called a strike for shorter hours and more pay. Federal employees may not strike. The President gives strikers 48 hours to return or be fired.',
    options: [
      { id: 'strike', label: '✊ Walk out with the union', hint: 'Fired, and barred from the FAA' },
      { id: 'work', label: '🎧 Stay at the scope', hint: 'Crossing the line' },
    ],
  });
}

export const AviationErasModule = {
  id: 'airEras',
  order: 32.75,

  onAgeUp(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    if (!state.era || y >= PRESENT || state.legal?.incarceration || !AIR.includes(profOf(state))) return;
    const c = cc(state);
    const rng = sideRng(state);
    if (stewardessAge(ctx, y, c) || nineEleven(ctx, rng, y, c)) return;
    patcoPrompt(ctx, y, c);
    age60Prompt(ctx, y, c);
    shortage(ctx, rng, y, c);
    moments(ctx, rng, y, c);
  },

  resolvers: {
    age60(ctx, _data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      if (!job) return;
      if (optionId === 'engineer') {
        job.title = 'Flight Engineer';
        job.salary = Math.round(job.salary * 0.6);
        job.age65Prompted = true; // Transport's age-65 rule is for pilots' seats
        ctx.log('You moved to the flight engineer\'s panel: less pay, the same trips, and a few more years in the air.', '🔧', 'info');
        return;
      }
      if (optionId === 'corporate') {
        const rng = sideRng(state);
        const profession = getProfession('charterAviation');
        const employer = createEmployer(rng, state, profession, state.character.regionId);
        const ladder = ladderFor(profession, employer.size);
        const pick = ['corporatePilot', 'charterCaptain'].find((id) => ladder.some((l) => l.id === id));
        if (pick && hire(ctx, { professionId: 'charterAviation', levelId: pick, employer })) {
          ctx.log('No age limit at a corporate flight department. You kept flying.', '🛩️', 'good');
          return;
        }
      }
      ctx.emit('retirement:mandatory', { age: 60 });
    },

    patco(ctx, _data, optionId) {
      const { state } = ctx;
      if (!state.career.job) return;
      if (optionId === 'strike') {
        leaveJob(ctx, 'Fired for joining the PATCO strike (barred from FAA employment)', { fired: true });
        ctx.log('You were one of 11,345 controllers fired. The union was decertified, and the ban on rehiring strikers lasted until 1993.', '✊', 'bad');
        ctx.stat('happiness', -8);
        ctx.stat('stress', 6);
      } else {
        ctx.log('You stayed at the scope through months of six-day weeks with supervisors and military controllers. Some old friends never spoke to you again.', '🎧', 'warn');
        ctx.stat('stress', 8);
        if (state.career.job) state.career.job.performance = Math.min(100, (state.career.job.performance ?? 50) + 6);
      }
    },
  },
};
