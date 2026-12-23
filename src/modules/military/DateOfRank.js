/**
 * Date of rank: when you first held each grade on your current track (enlisted or officer).
 *
 * A wartime promotion that the peace takes back (a reduction in force, or staying on in the
 * regulars at your permanent rank) returns you to a grade you never lost on the permanent list:
 * the war years count as time in that grade, as they did for the temporary officers and NCOs of
 * the world wars (US AUS/RA ranks, Commonwealth temporary rank). Without this, reverting reset
 * time in grade to nothing.
 *
 * svc.gradeAt = { 'officer:2': age first held, ... }
 */
const key = (svc, grade) => `${svc.track ?? 'enlisted'}:${grade}`;

/** Record the grade you hold now (the substantive one under an acting rank). Called each year. */
export function noteGrade(svc, age) {
  const grade = svc.acting?.substantive ?? svc.grade;
  const at = (svc.gradeAt ??= {});
  // A fresh promotion (time in grade 0) is a new date of rank; otherwise keep the first one.
  if ((svc.yearsInGrade ?? 0) === 0 || at[key(svc, grade)] == null) at[key(svc, grade)] = age - (svc.yearsInGrade ?? 0);
}

/** Back to a lower grade after the war: time in grade runs from when you first held it. */
export function revertGrade(svc, grade, age) {
  const was = svc.yearsInGrade ?? 0;
  svc.grade = grade;
  const since = svc.gradeAt?.[key(svc, grade)];
  // An older save with no date of rank: at least keep the time already served.
  svc.yearsInGrade = since != null && since <= age ? age - since : was;
}
