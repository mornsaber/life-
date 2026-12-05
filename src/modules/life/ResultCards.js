/**
 * Result cards: the big moments that resolve — an election night, a verdict, an offer letter,
 * an Olympic final, the end of a season, a fund's year — pop up as a card of their own, and are
 * kept on the year in review.
 *
 *   showResult(ctx, { icon, title, big, sub, tone })   big: the headline ("Elected", "1st",
 *                                                     "+34%"); tone: 'good' | 'bad' | 'info'
 *
 * state.results = [{ age, icon, title, big, sub, tone }]   (the last 12)
 */
export function showResult(ctx, { icon = '🏁', title, big, sub = '', tone = 'info', popup = true, rank = null, job = null, dress = false, prev = null, ceremony = null }) {
  const { state } = ctx;
  // A promotion carries the rank (or the uniformed job's rung) so the card can draw the new badge.
  const r = { age: state.character.age, icon, title, big: String(big), sub, tone, ...(rank ? { rank } : {}), ...(job ? { job } : {}), ...(dress ? { dress: true } : {}), ...(prev ? { prev } : {}), ...(ceremony ? { ceremony } : {}) };
  state.results = [...(state.results ?? []).slice(-11), r];
  // One pop-up at a time: a second result in the same year waits in the year in review.
  if (popup && !state.prompts.some((p) => p.type === 'results.card')) {
    ctx.prompt({ type: 'results.card', icon, title, text: `${big}${sub ? ` — ${sub}` : ''}`, data: { card: r }, options: [{ id: 'ok', label: 'Continue' }] });
  }
  return r;
}
export const resultsThisYear = (state) => (state.results ?? []).filter((r) => r.age === state.character.age);

import { spouseOf, living } from '../people/People.js';

const UNIFORMED = /police|sheriff|trooper|fire|ems|corrections|jail|prison|gendarm|border|warden|forester|probation|parkService|usms|atf|fbi|dea|usss|transit|railroad|tsa|merchantMarine|aviation/i;
export const ResultCardsModule = {
  id: 'results',
  order: 0.5,
  setup(engine) {
    // A promotion in a uniformed service: the new badge, as a card.
    // A wedding in uniform (serving, or in a uniformed service): the card shows you in parade dress.
    engine.bus.on('people:married', ({ ctx }) => {
      if (!ctx) return;
      const st = ctx.state;
      if (!st.military?.service && !UNIFORMED.test(st.career?.job?.professionId ?? '')) return;
      showResult(ctx, { icon: '💍', title: 'Married', big: 'A wedding in uniform', sub: 'Your colleagues formed the arch outside the church.', tone: 'good', dress: true });
    });
    engine.bus.on('career:promoted', ({ ctx, job, kept }) => {
      if (!ctx || !job || !UNIFORMED.test(job.professionId ?? '')) return;
      // The ceremony: someone you love pins the new badge on; the old one is yours to keep.
      const st = ctx.state;
      const spouse = spouseOf(st);
      const parent = living(st).find((p) => p.relation === 'parent');
      const child = living(st).find((p) => p.relation === 'child' && (st.character.age + (p.ageOffset ?? 0)) >= 6);
      const pinner = spouse ? `${spouse.firstName} pinned the new badge on you` : child ? `${child.firstName} pinned the new badge on you, very seriously` : parent ? `Your ${parent.gender === 'female' ? 'mother' : 'father'} pinned the new badge on you` : 'The chief pinned the new badge on you';
      const ceremony = kept ? `${pinner}. The old one (${kept.title}) goes in a drawer at home: yours to keep.` : `${pinner}.`;
      showResult(ctx, { icon: '⬆️', title: 'Promoted', big: job.title, sub: job.employer?.name ?? '', tone: 'good', ceremony,
        job: { professionId: job.professionId, levelId: job.levelId, title: job.title, startAge: job.startAge, employer: { name: job.employer?.name, size: job.employer?.size, agencyStaff: job.employer?.agencyStaff }, yearsAtEmployer: job.yearsAtEmployer, yearsInLevel: 0, country: st.character.countryId ?? 'US' },
        prev: kept ?? null });
    });
  },
  resolvers: { card() { return undefined; } },
};
