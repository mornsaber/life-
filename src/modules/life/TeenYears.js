/**
 * The teen years by era and country: the lines that are the law of the day and the customs of the
 * day (choices and scrapes: content/packs/life-childhood.js; the youth tribes: life/Subcultures.js;
 * drinking in the local: life/TheLocal.js; the licence itself: credentials/LicensingEngine.js).
 *
 *   First love    walking out after church, the back row of the pictures, going steady with his
 *                 class ring, the school disco, the mixtape, MSN Messenger (1999–2013), the streak.
 *   Working age   Britain's Children and Young Persons Act (1933): light work from thirteen; the
 *                 Fair Labor Standards Act (1938): fourteen in America, sixteen for factories.
 *   Driving       the learner's permit at the driving age (a year early in America), driver's ed
 *                 at school, L plates, the theory test (1996); before the test, a licence for a fee.
 *   Tobacco       the age to buy: Britain 16 (Children Act 1908) then 18 (2007); Canada 16 (1908)
 *                 then 18 (1994); Japan 20 (1900); America 21 nationally from December 2019.
 *   Drink         Britain's beer with a meal at sixteen (Licensing Act 1923); America's 18 and 21.
 *   Curfew        home before the streetlights; the American city curfews of the 1990s.
 *   Bullying      the names of the day, the bumps, the swirly.
 *
 * state.teenYears = { seen }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { REGIONS } from './Regions.js';
import { drinkingAge } from './TheLocal.js';
import { drivingAge, drivingTestHere, carInTheFamily } from '../vehicles/DrivingOfTheDay.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 4783) ^ (state.character.age * 733 + 0x7e3)) >>> 0);
const once = (state, id) => { const s = (state.teenYears ??= { seen: {} }); if (s.seen[id]) return false; s.seen[id] = true; return true; };
const ANGLO = ['GB', 'IE', 'AU', 'NZ', 'CA'];
const RESERVED = ['IN', 'PK', 'BD', 'EG', 'IR', 'SA', 'AF', 'IQ', 'SY', 'YE', 'MA', 'DZ'];

/** [[from year, the age to buy tobacco], …] by country (null before the first law). */
const TOBACCO = {
  GB: [[1909, 16], [2007, 18]], CA: [[1908, 16], [1994, 18]], JP: [[1900, 20]], NZ: [[1997, 18]],
  FR: [[2003, 16], [2009, 18]], DE: [[1985, 16], [2007, 18]], IN: [[2004, 18]], KR: [[1997, 19]],
  // Approximation: America's state laws were mostly 18 by the 1990s (the Synar Amendment, 1992, made states enforce it); Tobacco 21 from December 2019.
  US: [[1992, 18], [2020, 21]],
  // Approximation: the Australian states had all settled on 18 by about 1990.
  AU: [[1990, 18]], IE: [[1988, 16], [2001, 18]],
};
export function tobaccoAge(state) {
  const rows = TOBACCO[cc(state)];
  if (!rows) return null;
  const y = yearNow(state);
  return rows.filter(([from]) => y >= from).at(-1)?.[1] ?? null;
}

function firstLove(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  if (RESERVED.includes(c)) return 'There is someone on the bus you look at, and who looks back. Neither of you will ever say a word; that is how it is done here.';
  if (c === 'JP' && y >= 1950) return 'You left a letter in the shoe locker of the one you liked, and couldn\'t look at them for a week.';
  if (y < 1920) return 'Walking out after church on a Sunday, the length of the lane and back, with your little brother sent along to keep an eye.';
  if (y < 1945) return 'The back row of the pictures on a Saturday, holding hands through the whole of the newsreel.';
  if (y < 1965) return c === 'US' ? 'You went steady: a class ring on a chain round a neck, and the sock hop every Friday.' : ANGLO.includes(c) && y >= 1955 ? 'The coffee bar after school, a frothy coffee each and the jukebox playing, for as long as one cup could last.' : 'The Saturday dance, the long walk home, and the doorstep.';
  if (y < 1985) return c === 'US' ? 'The drive-in on a Saturday night, and not much of the film.' : ANGLO.includes(c) ? 'The school disco: the slow dance at the end, and the walk home after.' : 'The dance on a summer Saturday, and the bench in the square after.';
  if (y < 2000) return 'A mixtape, made with care and a pause button, and the phone cord stretched under your bedroom door.';
  if (y < 2012) return 'MSN Messenger until two in the morning, and a text on your Nokia that took twenty minutes to write.';
  return 'A streak on Snapchat that lasted longer than the relationship.';
}

function workAge(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  const age = state.character.age;
  const job = state.k12?.job;
  if (c === 'GB' && y >= 1933 && age === 13) return job ? 'The council\'s work permit came through: under the 1933 Act you may work at thirteen, two hours on a school day and never before six in the morning.' : 'The newsagent takes paper boys and girls from thirteen now, two hours a school day under the 1933 Act. Half your class is out at six with the bag.';
  if (c === 'US' && y >= 1938 && age === 14) return 'You got your working papers from the school office: the Fair Labor Standards Act (1938) lets you work after school at fourteen, but not in a factory until sixteen.';
  return null;
}

function driving(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  if (y < 1910) return null;
  if (!drivingTestHere(state)) return `There is no driving test here yet: at ${drivingAge(state)} a licence is a form and a fee${c === 'GB' ? ' at the county council office' : ''}, and you learn on the road.`;
  if (!carInTheFamily(state)) return 'Nobody in your family has a car. Learning to drive will have to wait until you can pay for lessons.';
  if (c === 'US') return y >= 1950 && y < 2005 ? 'You got your learner\'s permit and took driver\'s ed at school: a dual-control sedan, the instructor\'s foot over his own brake, and a film about crashes.' : 'You got your learner\'s permit. Your father taught you in an empty parking lot on Sunday mornings, and nobody shouted, much.';
  if (ANGLO.includes(c)) return `L plates on the family car, and your father gripping the door handle in the passenger seat.${c === 'GB' && y >= 1996 ? ' The theory test first, now, on a computer at the test centre.' : ''}`;
  if (['FR', 'DE', 'AT', 'CH', 'BE', 'NL'].includes(c) && y >= 1960) return 'Driving school costs a fortune: the lessons, the theory exam, and the examiner who fails half the town the first time.';
  return 'An older cousin taught you to drive on the back roads, before you could get a licence.';
}

function drink(state) {
  const y = yearNow(state);
  const c = cc(state);
  const a = drinkingAge(state);
  if (a == null) return y < 1950 && !RESERVED.includes(c) && !['TR', 'SA'].includes(c) ? 'Nobody asks your age at the bar, if you can see over it.' : null;
  if (c === 'GB' && y >= 1923) return 'At sixteen the law lets you have a beer or cider with a meal in the pub\'s dining room; at the bar it\'s eighteen, and the landlord looks hard at you.';
  if (c === 'US') return a === 21 ? 'The drinking age is twenty-one. An older brother\'s friend buys the beer, and you drink it in a field.' : 'The drinking age here is eighteen. Two more years, and the older kids are already in the bars.';
  if (a <= 16) return `At ${a} you can order a beer in a café, legally, and nobody thinks anything of it.`;
  return `The legal age to drink here is ${a}. Until then, it is the back of the bus shelter.`;
}

function smoke(state) {
  const a = tobaccoAge(state);
  const y = yearNow(state);
  const age = state.character.age;
  if (a == null) return y < 1970 ? 'Half the boys in your class smoke, and the shopkeeper sells single cigarettes to anyone with a penny.' : null;
  return age < a ? `The tobacconist won't sell to you: the age here is ${a}. You get them from an older friend.` : `At ${a} you may buy cigarettes here, and a lot of your friends do.`;
}

function curfew(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  const urban = /city|urban|metro/i.test(REGIONS[state.character.regionId]?.type ?? '');
  // Approximation: by the late 1990s most large American cities had a juvenile curfew.
  if (c === 'US' && urban && y >= 1991 && y <= 2010) return 'The city has a juvenile curfew: under-seventeens off the streets by eleven on school nights, and the police do stop you.';
  if (['US', 'CA', 'AU'].includes(c) && y >= 1945 && y < 1990) return 'The rule at home: be in when the streetlights come on.';
  return rng.pick(['Home by ten, and your father waiting up in the kitchen with the clock.', 'Your mother sets a time to be home, and you miss it by a little more each week.']);
}

function bullying(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  const poor = state.people?.wealth === 'low';
  const opts = ['They called you names over your glasses, "four-eyes", for a whole year.'];
  if (poor && y < 1970) opts.push('Your patched trousers and your brother\'s old boots are the joke of the class.');
  if (c === 'GB' && y >= 1950) opts.push('On your birthday the older ones gave you the bumps, hard, on the playground tarmac.');
  if (c === 'US' && y >= 1980) { const g = state.character.gender === 'female' ? 'girls' : 'boys'; opts.push(`Some older ${g} gave you a swirly in the ${g}' room, and the whole school knew by lunch.`); }
  return rng.pick(opts);
}

function teenYear(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  if (age >= 10 && age <= 14 && rng.chance(0.1) && once(state, 'bully')) { ctx.log(bullying(state, rng), '😞', 'warn'); ctx.stat('happiness', -2); }
  if (age >= 13 && age <= 16 && rng.chance(0.3) && once(state, 'love')) { ctx.log(firstLove(state, rng), '💌', 'info'); ctx.stat('happiness', 2); }
  const w = workAge(state, rng);
  if (w && once(state, 'work')) ctx.log(w, '🗞️', 'info');
  const permitAge = drivingAge(state) - (cc(state) === 'US' ? 1 : 0);
  if (age === permitAge && once(state, 'drive')) { const d = driving(state, rng); if (d) ctx.log(d, '🚗', 'info'); }
  if (age >= 14 && age <= 16 && rng.chance(0.35) && once(state, 'smoke')) { const s = smoke(state); if (s) ctx.log(s, '🚬', 'info'); }
  if (age === 16 && once(state, 'drink')) { const d = drink(state); if (d) ctx.log(d, '🍺', 'info'); }
  if (age >= 14 && age <= 16 && rng.chance(0.25) && once(state, 'curfew')) ctx.log(curfew(state, rng), '🕙', 'info');
}

export const TeenYearsModule = {
  id: 'teenYears',
  order: 9.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    const age = state.character.age;
    if (!state.era || yearNow(state) >= PRESENT || age < 10 || age > 17 || state.legal?.incarceration || !state.character.alive) return;
    teenYear(ctx, rngOf(state));
  },
};
