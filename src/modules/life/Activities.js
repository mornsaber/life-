/**
 * Self-improvement activities. Each can be done once per year.
 */
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { regionsHere } from './Regions.js';
import { libraryHere } from './reading/Libraries.js';
import { yearNow } from '../world/Eras.js';

/*
 * What each activity was like in its day (the buttons' own wording is life/LeisureOfTheDay.js
 * activityLabel). A line is chosen by age and year, not by a random draw, so the activity keeps
 * the random stream it always had.
 */
const pickFor = (state, lines) => lines[(state.character.age * 7 + yearNow(state)) % lines.length];
const female = (state) => state.character.gender === 'female';
/**
 * Approximation: the chance the doctor you see is a woman. Elizabeth Blackwell qualified in 1849 and a
 * handful followed; a few per cent of doctors by 1910, under a tenth until the 1960s, about a quarter by
 * 1990, a third by 2005, close to half after 2015 (OECD averages; the Soviet bloc much higher sooner).
 */
const SOVIET_STYLE = ['RU', 'UA', 'BY', 'KZ', 'PL', 'RO', 'BG', 'HU', 'CZ', 'SK', 'GE', 'AM', 'AZ', 'UZ', 'LT', 'LV', 'EE'];
export function womanDoctorShare(state) {
  const y = yearNow(state);
  if (y < 1870) return 0;
  if (SOVIET_STYLE.includes(state.character.countryId) && y >= 1935) return y < 1950 ? 0.5 : 0.7;
  return y < 1910 ? 0.02 : y < 1960 ? 0.06 : y < 1980 ? 0.12 : y < 1995 ? 0.25 : y < 2010 ? 0.35 : 0.45;
}

function gymLine(state) {
  const y = yearNow(state), age = state.character.age;
  if (y < 1880) return pickFor(state, ['A brisk constitutional every morning: miles of road and good air.', 'You walked out to the next village and back each Sunday, and slept like a stone.']);
  if (y < 1950) return pickFor(state, female(state) ? ['Drill and Swedish exercises with the ladies\' physical culture class.', 'Indian clubs and a skipping rope, twice a week at the gymnasium.'] : ['Dumbbells, Indian clubs and the vaulting horse at the gymnasium.', 'A boxing club in a church hall: skipping, the heavy bag, and a cold shower.']);
  if (y < 1980) return pickFor(state, age < 18 ? ['Circuits in the school gym, and laps of the field.'] : ['Weights, a skipping rope and the heavy bag at a sweaty gym.', 'A keep-fit class twice a week in the community hall.']);
  return pickFor(state, age < 18 ? ['Practice after school, and a few sessions in the weights room.', 'You trained hard and it showed.'] : ['You crushed a training block at the gym.', 'Three sessions a week, and you stuck to it.', 'A new routine at the gym, and the stairs stopped winding you.']);
}
function libraryLine(state) {
  const y = yearNow(state);
  if (y < 1850) return pickFor(state, ['A three-volume novel from the circulating library, a volume at a time.', 'Sermons, a history of England and a travel book, borrowed one by one.']);
  if (y < 1920) return pickFor(state, ['Evenings in the reading room: newspapers on their poles and books from the lending desk.', 'You borrowed your way through a shelf of the lending library.']);
  return pickFor(state, ['You lost yourself in the stacks for a few weekends.', 'A pile of books on the bedside table, every one finished.', 'A quiet corner of the reading room, week after week.']);
}
function meditateLine(state) {
  const y = yearNow(state);
  if (y < 1965) return pickFor(state, ['An hour of quiet prayer each evening steadied you.', 'Long walks alone, and a little peace in an empty church.']);
  return pickFor(state, ['You found a little stillness.', 'Ten minutes every morning, sitting with your breath.', 'A meditation class on Tuesday evenings, and fewer sleepless nights.']);
}
function doctorLine(state) {
  const y = yearNow(state);
  // Approximation: before 1900 the doctor you could see was a man.
  if (y < 1900) return pickFor(state, ['The doctor took your pulse, looked at your tongue and prescribed a tonic.', y < 1870 ? 'The doctor sounded your chest, let a little blood and sent his bill.' : 'The doctor sounded your chest with his stethoscope and sent his bill.']);
  const she = (state.character.age * 13 + y) % 100 < womanDoctorShare(state) * 100;
  const pr = she ? 'she' : 'he';
  if (y < 1950) return pickFor(state, [`The doctor listened to your chest, took your pulse and wrote a prescription. You felt better for it.`, `The doctor looked you over in ${she ? 'her' : 'his'} front-room surgery and sent you home with a bottle of medicine.`]);
  return pickFor(state, [`Your doctor ran a full checkup and treated what ${pr} found.`, `A checkup, blood tests and a prescription: your doctor caught something early.`, `Your doctor gave you a thorough going-over and some advice ${pr} expected you to ignore.`]);
}
function salonLine(state) {
  const y = yearNow(state), f = female(state);
  if (y < 1900) return f ? pickFor(state, ['A hot bath, and your hair washed, dressed and pinned for Sunday.', 'Your hair curled with hot tongs and a new ribbon for church.']) : pickFor(state, ['A shave and a haircut at the barber\'s, then a soak at the bathhouse.', 'A hot towel and a close shave at the barber\'s.']);
  if (y < 1960) return f ? pickFor(state, ['A shampoo and set at the hairdresser\'s, and a week of looking your best.', 'A permanent wave at the hairdresser\'s: hours under the machine, worth it.']) : pickFor(state, ['A short back and sides and a hot towel at the barber\'s.', 'A haircut, a shave and a talk about the football at the barber\'s.']);
  return pickFor(state, ['You walked out looking sharp.', 'A new cut, and three people noticed.', f ? 'A cut, colour and a manicure: an afternoon to yourself.' : 'A fresh cut and a beard trim.']);
}


/** The holiday of its day (life/HolidaysOfTheDay.js sets plan): { label, cost, run(ctx) }, or null for today's. */
export const HOLIDAY_ERA = { plan: null };

export const ACTIVITIES = [
  { id: 'gym', label: 'Hit the Gym', icon: '🏋️', minAge: 12, cost: 0, desc: '+Fitness, +Health', run: (ctx) => { ctx.stat('fitness', ctx.rng.int(4, 8)); ctx.stat('health', ctx.rng.int(1, 3)); return gymLine(ctx.state); } },
  { id: 'library', label: 'Visit the Library', icon: '📚', minAge: 6, cost: 0, desc: '+Smarts', run: (ctx) => {
    // Who the library let in (life/reading/Libraries.js): the colour bar, the subscription library, none at all.
    const lib = libraryHere(ctx.state);
    if (lib.barred) { ctx.stat('smarts', 1); return `${lib.barred} You read what you could borrow from neighbours.`; }
    ctx.stat('smarts', ctx.rng.int(lib.lesser ? 1 : 2, lib.lesser ? 3 : 5));
    return lib.lesser ? `You read what ${lib.name} had on its few shelves.` : libraryLine(ctx.state);
  } },
  { id: 'meditate', label: 'Meditate', icon: '🧘', minAge: 10, cost: 0, desc: '−Stress, +Happiness', run: (ctx) => { ctx.stat('stress', -ctx.rng.int(8, 15)); ctx.stat('happiness', ctx.rng.int(2, 5)); return meditateLine(ctx.state); } },
  { id: 'doctor', label: 'See a Doctor', icon: '🩺', minAge: 0, cost: 400, insuredCost: 60, desc: '+Health', run: (ctx) => { ctx.stat('health', ctx.rng.int(5, 12)); ctx.emit('health:checkup', {}); return doctorLine(ctx.state); } },
  { id: 'salon', label: 'Salon & Spa', icon: '💇', minAge: 14, cost: 250, desc: '+Looks ($250)', run: (ctx) => { ctx.stat('looks', ctx.rng.int(2, 6)); ctx.stat('happiness', 2); return salonLine(ctx.state); } },
  // A holiday at home; trips abroad (on your passports) are on the Move tab.
  { id: 'vacation', label: 'Holiday at Home', icon: '🏝️', minAge: 18, cost: 1500, desc: '−Stress, +Happiness ($1,500) · abroad: Move tab', run: (ctx) => { const era = HOLIDAY_ERA.plan?.(ctx.state); if (era) return era.run(ctx); ctx.stat('stress', -ctx.rng.int(12, 20)); ctx.stat('happiness', ctx.rng.int(6, 10)); const places = regionsHere(ctx.state).filter((r) => r.id !== ctx.state.character.regionId); return `You spent a week in ${places.length ? ctx.rng.pick(places).name : 'the countryside'}.`; } },
];

/** Doctor visits are cheap with insurance (employer plan, under 26, Medicare, military). */
export function activityCost(state, activity) {
  if (activity.id === 'vacation' && HOLIDAY_ERA.plan?.(state)) return HOLIDAY_ERA.plan(state).cost;
  if (activity.insuredCost == null) return activity.cost;
  const age = state.character.age;
  const insured = age < 26 || age >= 65 || state.career.job?.employer.benefits.health || state.military.service;
  return insured ? activity.insuredCost : activity.cost;
}

export const Activities = {
  id: 'activities',
  order: 5,
  actions: {
    do(ctx, activityId) {
      const activity = ACTIVITIES.find((a) => a.id === activityId);
      if (!activity) return;
      const key = `activity.${activity.id}`;
      if (ctx.state.character.age < activity.minAge) return ctx.toast(`You must be ${activity.minAge}+ for that.`, 'warn');
      if (yearlyCount(ctx.state, key)) return ctx.toast('Already done this year.', 'warn');
      const cost = activityCost(ctx.state, activity);
      if (cost && !ctx.spend(cost, activity.label)) return ctx.toast(`You need $${cost.toLocaleString()}.`, 'warn');
      bumpYearly(ctx.state, key);
      const text = activity.run(ctx);
      ctx.log(text, activity.icon);
      ctx.toast(text, 'good');
    },
  },
};
