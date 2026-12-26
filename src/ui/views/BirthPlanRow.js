/**
 * Love Life card: while a baby is on the way, one small button for where to have it (and what for
 * the pain), where the day and the place offered a choice (people/Childbirth.js).
 */
import { button } from '../Components.js';
import { canPlanBirth, currentPlan } from '../../modules/people/Childbirth.js';

export function birthPlanRow(state) {
  if (!canPlanBirth(state)) return '';
  const plan = currentPlan(state);
  return `<div class="toggle-row">${button(plan ? `🤰 Birth plan: ${plan.label.replace(/^\S+\s/, '').toLowerCase()}` : '🤰 Where to have the baby', 'childbirth.plan', { variant: 'small', hint: plan ? 'Change the plan' : 'Unplanned, it goes as most births did here' })}</div>`;
}
