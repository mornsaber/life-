/**
 * Pacing: the same scene shouldn't come back every year. Each paced scene has a minimum gap in years
 * and a most-per-life; a prompt that comes too soon (or once too often) is quietly dropped, so the
 * year stays as it was without it. The counts go with the life (state.pacing).
 *
 * Also the scenes that belong to some jobs and some times only: an expense report is an office
 * worker's, a headhunter's call a post-war executive's.
 */
import { yearNow } from '../world/Eras.js';

const GADGET = /^An? (refrigerator|telephone|television set|colour television|washing machine|vacuum cleaner|wireless set|gas cooker|microwave oven|home computer|indoor flush toilet|electric iron|radiogram|record player)|^Central heating/;
/** [title pattern, minimum years between, most per life] */
const RULES = [
  [/^Refugees Arrive$/, 10, 2],
  [/The Property Line$/, 8, 3],
  [/The Tree Dispute$/, 8, 3],
  [/^(Garbage Contract|The 4–3 Vote|Signing Authority|Public Records Request|Ransomware|Contested Zoning Hearing|Affordable Housing Fight|Historic District)$/, 6, 3],
  [/^An Endorsement Deal$/, 3, 5],
  [/^The Rival$/, 4, 4],
  [/^Old, and Nothing Put By$/, 5, 4],
  [/^(Short of Money|A Hard Year|Keeping Up|Drowning in Debt)$/, 2, 12],
  [/^Repair Needed/, 3, 8],
  [/^Your Witness Recants$/, 5, 3],
  [/^Expense Report$/, 4, 4],
  [/^A Recruiter Calls$/, 3, 6],
  [/^A Family Reunion$/, 4, 6],
  [GADGET, 4, 2],
];
/** Office work: the jobs that file expense reports and get headhunted. */
const OFFICE = /corporate|finance|sales|consult|tech|accounting|law|marketing|media|insurance|realEstate|management|hr|pr|advert|bank|exec|analyst|engineer|architect|design|publish|journal/i;

export const PacingModule = {
  id: 'pacing',
  order: 0.4,
  setup(engine) {
    (engine.promptFilters ??= []).push((state, spec) => {
      const title = spec.title ?? '';
      const y = yearNow(state);
      // Scenes of their job and day.
      if (title === 'Expense Report' && (y < 1950 || !OFFICE.test(state.career?.job?.professionId ?? ''))) return false;
      if (title === 'A Recruiter Calls' && y < 1955) return false;
      const rule = RULES.find(([re]) => re.test(title));
      if (!rule) return true;
      const [, gap, most] = rule;
      // Gadgets are counted one by one; the rest by their own title.
      const key = title;
      const p = ((state.pacing ??= {})[key] ??= { n: 0, last: null });
      const age = state.character.age;
      if (p.n >= most || (p.last != null && age - p.last < gap)) return false;
      p.n += 1;
      p.last = age;
      return true;
    });
  },
};
