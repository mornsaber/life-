/**
 * Self-improvement activities. Each can be done once per year.
 */
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { regionsHere } from './Regions.js';
import { libraryHere } from './reading/Libraries.js';

/** The holiday of its day (life/HolidaysOfTheDay.js sets plan): { label, cost, run(ctx) }, or null for today's. */
export const HOLIDAY_ERA = { plan: null };

export const ACTIVITIES = [
  { id: 'gym', label: 'Hit the Gym', icon: '🏋️', minAge: 12, cost: 0, desc: '+Fitness, +Health', run: (ctx) => { ctx.stat('fitness', ctx.rng.int(4, 8)); ctx.stat('health', ctx.rng.int(1, 3)); return 'You crushed a training block at the gym.'; } },
  { id: 'library', label: 'Visit the Library', icon: '📚', minAge: 6, cost: 0, desc: '+Smarts', run: (ctx) => {
    // Who the library let in (life/reading/Libraries.js): the colour bar, the subscription library, none at all.
    const lib = libraryHere(ctx.state);
    if (lib.barred) { ctx.stat('smarts', 1); return `${lib.barred} You read what you could borrow from neighbours.`; }
    ctx.stat('smarts', ctx.rng.int(lib.lesser ? 1 : 2, lib.lesser ? 3 : 5));
    return lib.lesser ? `You read what ${lib.name} had on its few shelves.` : 'You lost yourself in the stacks for a few weekends.';
  } },
  { id: 'meditate', label: 'Meditate', icon: '🧘', minAge: 10, cost: 0, desc: '−Stress, +Happiness', run: (ctx) => { ctx.stat('stress', -ctx.rng.int(8, 15)); ctx.stat('happiness', ctx.rng.int(2, 5)); return 'You found a little stillness.'; } },
  { id: 'doctor', label: 'See a Doctor', icon: '🩺', minAge: 0, cost: 400, insuredCost: 60, desc: '+Health', run: (ctx) => { ctx.stat('health', ctx.rng.int(5, 12)); ctx.emit('health:checkup', {}); return 'Your doctor ran a full checkup and treated what she found.'; } },
  { id: 'salon', label: 'Salon & Spa', icon: '💇', minAge: 14, cost: 250, desc: '+Looks ($250)', run: (ctx) => { ctx.stat('looks', ctx.rng.int(2, 6)); ctx.stat('happiness', 2); return 'You walked out looking sharp.'; } },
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
