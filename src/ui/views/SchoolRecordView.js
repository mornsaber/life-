/**
 * The school record (folded): teachers, favourite and dreaded subjects, the latest reports and the
 * exams sat, and the ages the law of the day set for leaving school, working, driving, tobacco and
 * drink (modules/education/SchoolYears.js, modules/life/TeenYears.js).
 */
import { esc, card, kv } from '../Components.js';
import { leavingAgeHere } from '../../modules/education/SchoolingOfTheDay.js';
import { drinkingAge } from '../../modules/life/TheLocal.js';
import { drivingAge } from '../../modules/vehicles/DrivingOfTheDay.js';
import { tobaccoAge } from '../../modules/life/TeenYears.js';

const ROLE = { first: 'First teacher', favourite: 'The one who mattered', dreaded: 'The one you dreaded' };

export function schoolRecordCard(state) {
  const s = state.schoolYears;
  const age = state.character.age;
  if (!state.era || age < 6) return '';
  const rows = [];
  for (const t of s?.teachers ?? []) rows.push([ROLE[t.role] ?? 'Teacher', `${esc(t.name)}${t.subject ? ` · ${esc(t.subject)}` : ''}`]);
  if (s?.fav) rows.push(['Favourite subject', esc(s.fav)], ['Dreaded subject', esc(s.worst)]);
  for (const e of state.schoolDays?.exams ?? []) rows.push([esc(e.name), `${e.year}: ${e.pass ? 'passed' : 'not passed'}`]);
  const last = s?.reports?.at(-1);
  const law = [];
  const leave = leavingAgeHere(state);
  if (leave) law.push(['Leave school at', String(leave)]);
  if (age >= 12) {
    law.push(['Drive at', String(drivingAge(state))]);
    const t = tobaccoAge(state);
    if (t) law.push(['Buy tobacco at', String(t)]);
    const d = drinkingAge(state);
    if (d) law.push(['Drink at', String(d)]);
  }
  if (!rows.length && !last && !law.length) return '';
  return card('School Record', `${rows.length ? kv(rows) : ''}${last ? `<p class="fine">📄 Age ${last.age}: ${esc(last.text)}</p>` : ''}${law.length ? `<p class="muted">The law here, this year:</p>${kv(law)}` : ''}`, { icon: '📒', open: false, summary: s?.fav ? `Favourite: ${esc(s.fav)}` : '' });
}
