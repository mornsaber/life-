/**
 * Self-improvement activities. Each can be done once per year.
 */
import { yearlyCount, bumpYearly } from '../../core/State.js';
import { regionsHere } from './Regions.js';
import { libraryHere } from './reading/Libraries.js';
import { yearNow } from '../world/Eras.js';
import { vary } from '../../core/Variants.js';
import { GYM, LIBRARY, MEDITATE, DOCTOR, SALON, VACATION, tierOf } from './ActivityOutcomes.js';

const OUTCOMES = { gym: GYM, library: LIBRARY, meditate: MEDITATE, doctor: DOCTOR, salon: SALON, vacation: VACATION };

/*
 * What each activity was like in its day, and how it went (life/ActivityOutcomes.js; the buttons' own
 * wording is life/LeisureOfTheDay.js activityLabel). The outcome follows the gain already rolled and
 * the wording is picked by core/Variants.js, which draws no random numbers, so each activity keeps
 * the random stream it always had.
 */
const said = (state, id, tier, vars) => vary(state, `act.${id}.${tier}`, OUTCOMES[id][tier], vars);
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

/** The doctor's pronouns: before 1900 the doctor you could see was a man (approximation). */
function doctorVars(state) {
  const y = yearNow(state);
  const she = y >= 1900 && (state.character.age * 13 + y) % 100 < womanDoctorShare(state) * 100;
  return { pr: she ? 'she' : 'he', his: she ? 'her' : 'his' };
}

/** The holiday of its day (life/HolidaysOfTheDay.js sets plan): { label, cost, run(ctx) }, or null for today's. */
export const HOLIDAY_ERA = { plan: null };

export const ACTIVITIES = [
  { id: 'gym', label: 'Hit the Gym', icon: '🏋️', minAge: 12, cost: 0, desc: '+Fitness, +Health', run: (ctx) => { const f = ctx.rng.int(4, 8); ctx.stat('fitness', f); ctx.stat('health', ctx.rng.int(1, 3)); return said(ctx.state, 'gym', tierOf(f, 4, 8)); } },
  { id: 'library', label: 'Visit the Library', icon: '📚', minAge: 6, cost: 0, desc: '+Smarts', run: (ctx) => {
    // Who the library let in (life/reading/Libraries.js): the colour bar, the subscription library, none at all.
    const lib = libraryHere(ctx.state);
    if (lib.barred) { ctx.stat('smarts', 1); return `${lib.barred} You read what you could borrow from neighbours.`; }
    const lo = lib.lesser ? 1 : 2, hi = lib.lesser ? 3 : 5;
    const g = ctx.rng.int(lo, hi);
    ctx.stat('smarts', g);
    return lib.lesser ? `You read what ${lib.name} had on its few shelves.` : said(ctx.state, 'library', tierOf(g, lo, hi));
  } },
  { id: 'meditate', label: 'Meditate', icon: '🧘', minAge: 10, cost: 0, desc: '−Stress, +Happiness', run: (ctx) => { const calm = ctx.rng.int(8, 15); ctx.stat('stress', -calm); ctx.stat('happiness', ctx.rng.int(2, 5)); return said(ctx.state, 'meditate', tierOf(calm, 8, 15)); } },
  { id: 'doctor', label: 'See a Doctor', icon: '🩺', minAge: 0, cost: 400, insuredCost: 60, desc: '+Health', run: (ctx) => { const h = ctx.rng.int(5, 12); ctx.stat('health', h); ctx.emit('health:checkup', {}); return said(ctx.state, 'doctor', tierOf(h, 5, 12), doctorVars(ctx.state)); } },
  { id: 'salon', label: 'Salon & Spa', icon: '💇', minAge: 14, cost: 250, desc: '+Looks ($250)', run: (ctx) => { const l = ctx.rng.int(2, 6); ctx.stat('looks', l); ctx.stat('happiness', 2); return said(ctx.state, 'salon', tierOf(l, 2, 6)); } },
  // A holiday at home; trips abroad (on your passports) are on the Move tab.
  { id: 'vacation', label: 'Holiday at Home', icon: '🏝️', minAge: 18, cost: 1500, desc: '−Stress, +Happiness ($1,500) · abroad: Move tab', run: (ctx) => { const era = HOLIDAY_ERA.plan?.(ctx.state); if (era) return era.run(ctx); const calm = ctx.rng.int(12, 20); ctx.stat('stress', -calm); ctx.stat('happiness', ctx.rng.int(6, 10)); const places = regionsHere(ctx.state).filter((r) => r.id !== ctx.state.character.regionId); return said(ctx.state, 'vacation', tierOf(calm, 12, 20), { place: places.length ? ctx.rng.pick(places).name : 'the countryside' }); } },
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
