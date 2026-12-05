/**
 * After the war: going home takes its turn, and the ones who wouldn't go are forgiven, or not.
 *
 *   Points      America in 1945 sent men home by the Adjusted Service Rating: a point a month in
 *               uniform, one more for each month overseas, five for each campaign star or
 *               decoration, twelve for each child under 18; 85 to go home at once. Britain's
 *               release groups ranked you by age and length of service (the young and the newly
 *               joined last). Elsewhere, the old classes first.
 *   The boat    Waiting for a berth home ("Operation Magic Carpet"; the troopships from India and
 *               the Far East) can take months.
 *   Forgiven    America's deserters and draft evaders of Vietnam: Ford's clemency programme
 *               (1974–75: alternative service for a clean discharge) and Carter's pardon of the draft
 *               evaders (21 January 1977; deserters not included).
 *
 * svc.demob = { at, points, need }
 */
import { yearNow } from '../world/Eras.js';
import { discharge } from './MilitaryEngine.js';
import { living, ageOf } from '../people/People.js';

const nation = (svc) => svc?.nation ?? 'US';

/** The US Adjusted Service Rating (1945) or a release-group number: higher goes home sooner. */
export function demobPoints(state, svc) {
  const months = Math.round((svc.yearsOfService - (svc.priorYears ?? 0)) * 12) || 12;
  const overseas = Math.min(months, (svc.deployments ?? 0) * 10);
  const stars = (svc.campaigns ?? svc.combatTours ?? 0) + (state.honors ?? []).filter((h) => h.source === 'military').length;
  const kids = living(state).filter((p) => p.relation === 'child' && ageOf(state, p) < 18).length;
  return months + overseas + 5 * stars + 12 * Math.min(3, kids);
}

/** Choosing your discharge at the end of a war: now, or when your turn comes. Returns true if handled. */
export function takeDischarge(ctx, svc) {
  const { state } = ctx;
  const y = yearNow(state);
  if (nation(svc) === 'US' && y >= 1944 && y <= 1947) {
    const points = demobPoints(state, svc);
    if (points >= 85) { discharge(ctx, 'honorable', `Demobilized on points (${points}): home on the first ship.`); return true; }
    svc.demob = { at: state.character.age + 1, points, need: 85 };
    svc.contractYearsLeft = Math.max(svc.contractYearsLeft ?? 0, 1);
    ctx.log(`Your Adjusted Service Rating was ${points}; 85 went home first. You waited your turn, and then for a berth on a ship home.`, '⏳', 'warn');
    return true;
  }
  if (nation(svc) === 'GB' && y >= 1945 && y <= 1948) {
    const group = Math.max(1, 70 - Math.round((state.character.age - 18) * 2 + (svc.yearsOfService ?? 0) * 3));
    if (group <= 25) { discharge(ctx, 'honorable', `Released in Group ${group} (by age and service): a demob suit, a trilby, and the train home.`); return true; }
    svc.demob = { at: state.character.age + 1, points: group, need: 25 };
    svc.contractYearsLeft = Math.max(svc.contractYearsLeft ?? 0, 1);
    ctx.log(`You were in release Group ${group}: the older men and the longest-serving went first. Another year in uniform.`, '⏳', 'warn');
    return true;
  }
  return false;
}

/** The year your turn comes: home, at last. Returns true if you were discharged. */
export function demobTurn(ctx, svc) {
  if (!svc?.demob || ctx.state.character.age < svc.demob.at) return false;
  const d = svc.demob;
  delete svc.demob;
  discharge(ctx, 'honorable', nation(svc) === 'US' ? 'Demobilized: your turn came, and a berth on a troopship home.' : nation(svc) === 'GB' ? `Released at last with Group ${d.points}: a demob suit, a trilby, and the train home.` : 'Demobilized when your class was released.');
  return true;
}

/** America forgives (some of) the Vietnam generation. Called once a year. */
export function amnesties(ctx) {
  const { state } = ctx;
  if ((state.character.countryId ?? 'US') !== 'US') return;
  const y = yearNow(state);
  const legal = state.legal;
  const open = (id) => legal.investigations.filter((i) => i.offenseId === id);
  const done = (state.amnesty ??= {});
  // Ford's clemency programme (September 1974 – March 1975): two years' alternative service for a clean slate.
  if (y >= 1974 && y <= 1975 && !done.ford && (open('desertion').length || open('draftEvasion').length) && !state.prompts.some((p) => p.type === 'demobilization.clemency')) {
    done.ford = true;
    return void ctx.prompt({ type: 'demobilization.clemency', icon: '🕊️', title: 'The Clemency Programme', text: 'President Ford has offered clemency to the war\'s deserters and draft evaders: reaffirm your allegiance and do up to two years of alternative service (a hospital, a charity), and the charges are dropped and a clemency discharge issued.', options: [
      { id: 'accept', label: '🏥 Turn yourself in and serve', hint: 'Two years of public service' },
      { id: 'no', label: '🙅 Stay where you are', hint: 'The warrant stands' },
    ], data: {} });
  }
  // Carter's pardon (21 January 1977): draft evaders, not deserters.
  if (y >= 1977 && !done.carter) {
    const evaded = open('draftEvasion');
    const convicted = legal.record.filter((r) => r.offenseId === 'draftEvasion' && !r.pardoned);
    if (evaded.length || convicted.length) {
      done.carter = true;
      legal.investigations = legal.investigations.filter((i) => i.offenseId !== 'draftEvasion');
      for (const r of convicted) r.pardoned = true;
      ctx.log('On his first full day in office, President Carter pardoned the draft evaders of the Vietnam years. Your name is clear. The deserters were not included.', '🕊️', 'milestone');
    }
  }
}

export const DemobilizationModule = {
  id: 'demobilization',
  order: 34.9,
  onAgeUp(ctx) { amnesties(ctx); },
  resolvers: {
    clemency(ctx, data, optionId) {
      const legal = ctx.state.legal;
      if (optionId !== 'accept') return ctx.log('You stayed away. The warrant still has your name on it.', '🏃', 'warn');
      legal.investigations = legal.investigations.filter((i) => !['desertion', 'draftEvasion'].includes(i.offenseId));
      ctx.stat('stress', -10);
      return ctx.log('You reported, signed the oath, and spent two years as an orderly in a veterans\' hospital. A clemency discharge, and the charges dropped.', '🏥', 'milestone');
    },
  },
};
