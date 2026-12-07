/**
 * Schooling of its day: how long children stayed at school, whether they went at all, and who
 * got to university, by country and year.
 *
 *   Leaving age   the law and the custom: ten in Britain before compulsory schooling, fourteen
 *                 until 1947, fifteen until 1972; thirteen in France until 1936; fourteen in
 *                 Germany's Volksschule into the 1960s; six years in Japan before 1907.
 *   Never at school  in the nineteenth century, and in poor countries long after, many children
 *                 never went: you grow up unable to read. Evening classes can still teach you.
 *   School fees   before free schooling (France 1881, Britain 1891), the family paid its pennies.
 *   The exam at 11  Britain's eleven-plus (1944–76), the Gymnasium at ten in Germany and Austria,
 *                 France's lycée entrance before 1959: pass, and the academic school leads to
 *                 university; fail, and school ends at the leaving age.
 *   University    open to women from their dates (Zurich 1867, London 1878, Germany 1908…); before
 *                 the Second World War, for the well-off and a handful of scholarship winners.
 *
 * state.schooling = { seed, unschooled, literate, track, examTaken, feesPaid }
 * Its own random stream: the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT, setLeavingAge, setUniversityGate, addEraWorkRule } from '../world/Eras.js';
import { JOB_FIELDS, getProfession } from '../career/JobTrees.js';
import { promote, leaveJob } from '../career/CareerEngine.js';
import { demographyAt } from '../world/HistoricalData.js';
import { ADMISSION_HOOKS } from './EducationEngine.js';
import { statuteIn, statuteOverride, FREE_FROM } from '../politics/StatuteBook.js';

const cc = (state) => state.character?.countryId ?? 'US';

/** [until year, leaving age] by country; after the last row school runs to 16–18 (no early leaving). */
const LEAVING = {
  GB: [[1880, 10], [1893, 11], [1899, 12], [1918, 13], [1947, 14], [1972, 15]], IE: [[1892, 10], [1926, 12], [1972, 14]],
  US: [[1890, 12], [1918, 13], [1940, 14]], CA: [[1890, 12], [1920, 14], [1950, 15]], AU: [[1880, 12], [1940, 14], [1964, 15]], NZ: [[1877, 12], [1944, 14]],
  FR: [[1882, 11], [1936, 13], [1959, 14], [1967, 15]], BE: [[1914, 12], [1983, 14]], NL: [[1901, 11], [1969, 14]],
  DE: [[1919, 14], [1969, 15]], AT: [[1869, 12], [1962, 14]], CH: [[1874, 12], [1960, 15]], IT: [[1877, 9], [1923, 10], [1962, 14]], ES: [[1909, 9], [1964, 12], [1970, 14]], PT: [[1956, 10], [1964, 12], [1986, 14]],
  SE: [[1842, 9], [1962, 14]], NO: [[1889, 13], [1969, 14]], DK: [[1972, 14]], FI: [[1921, 11], [1970, 14]], JP: [[1907, 10], [1947, 12]], KR: [[1953, 12], [1985, 15]],
  RU: [[1930, 11], [1958, 14]], PL: [[1919, 11], [1966, 14]], CN: [[1949, 10], [1986, 12]], IN: [[1950, 10], [2009, 12]], BR: [[1934, 10], [1971, 11], [1996, 14]],
  MX: [[1934, 10], [1993, 12]], AR: [[1884, 10], [1968, 12]], ZA: [[1950, 12], [1996, 15]], TR: [[1924, 10], [1997, 11]], EG: [[1950, 10], [1981, 12]],
};
/** When elementary school stopped charging fees. */
/** When universities first admitted women to degrees there. */
const WOMEN_UNI = { CH: 1867, US: 1837, GB: 1878, IE: 1880, FR: 1880, NL: 1871, SE: 1873, DK: 1875, FI: 1870, NO: 1882, IT: 1876, BE: 1880, CA: 1875, AU: 1880, NZ: 1877, IN: 1883, BR: 1879, AR: 1885, AT: 1897, DE: 1908, ES: 1910, PT: 1911, RU: 1905, JP: 1913, CN: 1920, TR: 1914, KR: 1945, EG: 1929, MX: 1910, ZA: 1880, GR: 1890, PL: 1894, HU: 1895, CZ: 1897 };
/** Selective schooling at 10–11: [from, until, age, academic school, the rest]. */
const TRACKS = {
  GB: [1944, 1976, 11, 'grammar school', 'secondary modern'], IE: [1900, 1967, 12, 'secondary school (fee-paying)', 'national school to fourteen'],
  DE: [1800, PRESENT, 10, 'Gymnasium', 'Hauptschule'], AT: [1800, PRESENT, 10, 'Gymnasium', 'Hauptschule'], CH: [1800, PRESENT, 12, 'Gymnasium', 'Sekundarschule'],
  FR: [1800, 1959, 11, 'lycée', 'école primaire supérieure'], NL: [1800, PRESENT, 12, 'gymnasium (VWO)', 'vocational school (VMBO)'], BE: [1800, 1970, 12, 'athénée', 'école moyenne'],
  IT: [1859, 1963, 11, 'ginnasio', 'avviamento professionale'], JP: [1886, 1947, 12, 'middle school (chūgakkō)', 'higher elementary school'], SE: [1800, 1962, 11, 'läroverk', 'folkskola'],
};

/** The age most children left school this year where you live (null: school runs to the end). */
export function leavingAgeHere(state) {
  const y = yearNow(state);
  if (!state?.era || y >= PRESENT) return null;
  const rows = LEAVING[cc(state)];
  if (rows) return rows.find(([until]) => y < until)?.[1] ?? null;
  // Elsewhere: by how rich the country was.
  const gdp = demographyAt(cc(state), y)?.gdp ?? 3000;
  return y < 1900 ? 10 : gdp < 2500 ? (y < 1990 ? 11 : 12) : y < 1950 ? 12 : y < 1975 ? 14 : null;
}
/** How likely a child here and now was to go to school at all (by year and the country's wealth). */
export function enrolment(state) {
  const y = yearNow(state);
  if (!state?.era || y >= PRESENT) return 1;
  if (statuteIn(state, 'freeSchooling') && (statuteOverride(state, 'freeSchooling') || (FREE_FROM[cc(state)] != null && y >= FREE_FROM[cc(state)] + 10))) return 0.98;
  const gdp = demographyAt(cc(state), y)?.gdp ?? 3000;
  const base = y < 1850 ? 0.35 : y < 1900 ? 0.5 : y < 1950 ? 0.7 : y < 1980 ? 0.85 : 0.95;
  return Math.min(0.99, base * (gdp > 6000 ? 1.4 : gdp > 3000 ? 1.15 : gdp < 1500 ? 0.75 : 1));
}
export const trackHere = (state) => { const t = TRACKS[cc(state)]; const y = yearNow(state); return t && y >= t[0] && y < t[1] ? { age: t[2], academic: t[3], general: t[4] } : null; };
export const womenAtUniversity = (state) => yearNow(state) >= (WOMEN_UNI[cc(state)] ?? 1920);

const schrng = (state) => {
  state.schooling ??= {};
  state.schooling.seed = ((state.schooling.seed ?? (((state.world?.seed ?? 9) * 1597334677) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(state.schooling.seed);
};

// The era's leaving age (world/History.js asks Eras.leavingAge) is now the place's.
setLeavingAge(leavingAgeHere);
// Women at university: by the country's own date, not one date for the world.
setUniversityGate((state) => (state.character.gender === 'female' && !womenAtUniversity(state) ? 'The universities here don\'t admit women yet' : null));
// Before the Second World War, university was for the well-off, scholarship winners and the academic schools.
ADMISSION_HOOKS.push({
  eligibility(state, programId) {
    if (!state.era || yearNow(state) >= 1945 || !['bachelor', 'master', 'phd', 'jd', 'md'].includes(programId)) return null;
    const s = state.schooling ?? {};
    if (s.unschooled && !s.literate) return 'You never learned to read';
    if (s.track === 'general') return 'University takes boys and girls from the academic schools';
    if (state.people?.wealth !== 'upper' && state.stats.smarts < 78) return 'A university place needs money or a scholarship (smarts 78+)';
    return null;
  },
});

/** Work that needs reading and writing: the office, the professions, teaching, the civil service. */
const READING_FIELDS = ['business', 'office', 'digital', 'tech', 'law', 'health', 'therapy', 'social', 'education', 'government', 'federalLE', 'intel', 'corrections', 'intl'];
const readingWork = (id) => READING_FIELDS.some((f) => JOB_FIELDS[f]?.ids.includes(String(id).replace(/^[a-z]{2}_/, '')));
addEraWorkRule((state, profession) => (state.schooling?.literate === false && readingWork(profession?.id) ? 'You can\'t read: evening classes first' : null));

/** What finishing school at night is called here and then (the GED from 1942 in America). */
export function nightSchoolName(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'US') return y >= 1942 ? 'a GED (high school equivalency)' : 'a night-school diploma';
  if (['GB', 'IE', 'AU', 'NZ', 'CA'].includes(c)) return y >= 1951 ? 'O-levels at night school' : 'evening-class certificates';
  if (c === 'FR') return y >= 1950 ? 'the certificat d\'études at evening classes' : 'the certificat d\'études for adults';
  if (c === 'DE') return y >= 1950 ? 'the Abendschule leaving certificate' : 'evening-school certificates';
  return 'a night-school certificate';
}
/** Years of evening classes to finish school, and what they cost a year. */
export const NIGHT_SCHOOL = { years: 3, cost: 200 };
/** Can you start night school: left school early, can read, no school certificate yet. */
export function nightSchoolOpen(state) {
  const s = state.schooling ?? {};
  if (s.nightSchool || s.literate === false) return false;
  if (state.education?.degrees?.some((d) => d.type === 'highschool' || d.type === 'ged')) return false;
  // America from 1942 has the GED exam (K12) instead.
  if (cc(state) === 'US' && yearNow(state) >= 1942) return false;
  const k = state.k12;
  return state.character.age >= 14 && state.character.age <= 60 && Boolean(k?.dropout || k?.leftEarly || s.unschooled);
}
/** Where a child who never went to school might still learn letters. */
const PROTESTANT = ['GB', 'US', 'CA', 'AU', 'NZ', 'DE', 'NL', 'SE', 'NO', 'DK', 'FI', 'ZA'];
const CATHOLIC = ['FR', 'IT', 'ES', 'PT', 'BE', 'AT', 'PL', 'IE', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'PH'];
export function lettersSchool(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (['GB', 'IE'].includes(c) && y >= 1844 && y < 1880 && state.people?.wealth === 'low') return { name: 'the ragged school', what: 'free lessons for poor children, with a meal' };
  if (PROTESTANT.includes(c)) return { name: 'Sunday school', what: 'reading from the Bible on the one day off' };
  if (CATHOLIC.includes(c)) return { name: 'the parish catechism class', what: 'letters and the catechism from the priest' };
  if (c === 'IN') return { name: 'the village pathshala', what: 'letters and sums under a tree with the village teacher' };
  return { name: 'lessons with the village teacher', what: 'letters in the evenings' };
}
/** The scholarship that could take a bright working child back to school. */
export function scholarshipName(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (['GB', 'IE'].includes(c)) return y >= 1907 ? 'a free place at the grammar school' : 'a scholarship to the grammar school';
  if (c === 'FR') return 'a bourse to the lycée';
  if (['DE', 'AT', 'CH'].includes(c)) return 'a scholarship to the Gymnasium';
  if (c === 'US') return 'a scholarship to the high school';
  return 'a scholarship to go back to school';
}
/** The share of a working child's wages handed over to the family. */
export const WAGES_HOME = 0.7;

/** Indentures: the years an apprentice was bound to a master. */
export const INDENTURE_YEARS = { blacksmith: 7, carpentry: 5 };

export const SchoolingModule = {
  id: 'schooling',
  order: 8.9,
  init(state) { state.schooling ??= {}; },
  onAgeUp(ctx) {
    const { state } = ctx;
    nightSchoolYear(ctx);
    indentureYear(ctx);
    if (!state.era || yearNow(state) >= PRESENT) return;
    const s = state.schooling;
    const age = state.character.age;
    const rng = schrng(state);
    const k = state.k12;
    // Six: school, or none.
    if (age === 6 && s.unschooled == null) {
      s.unschooled = !rng.chance(enrolment(state));
      if (s.unschooled) {
        s.literate = false;
        if (k) { k.dropout = true; k.done = false; }
        ctx.log(state.people?.wealth === 'low' ? 'There was no school for you: your family needed you at home and in the fields.' : 'There was no school near enough to go to.', '🌾', 'warn');
        ctx.stat('smarts', -4);
      } else {
        s.literate = true;
        if (!statuteIn(state, 'freeSchooling') && state.people?.wealth !== 'upper') { s.feesPaid = true; ctx.log('You started school. Your family pays the schoolmaster a few pennies a week.', '🪙', 'info'); }
      }
    }
    // A child who never went to school: Sunday school, the ragged school, the village teacher.
    if (s.unschooled && s.literate === false && age >= 6 && age <= 14 && !s.lettersAsked && yearNow(state) < 1950 && rng.chance(0.3)) {
      s.lettersAsked = age;
      const l = lettersSchool(state);
      ctx.prompt({ type: 'schooling.letters', icon: '📖', title: l.name[0].toUpperCase() + l.name.slice(1), text: `There's ${l.name} nearby: ${l.what}. Will you go?`, data: { name: l.name }, options: [
        { id: 'go', label: `📖 Go to ${l.name}`, hint: 'Learn your letters' },
        { id: 'no', label: '🏠 No time for it', hint: 'Work and chores come first' },
      ] });
    }
    // A bright child at work: a scholarship back to school.
    if (k?.leftEarly && !s.scholarship && age >= 11 && age <= 13 && yearNow(state) < 1945 && state.stats.smarts >= 80 && s.literate !== false && rng.chance(0.4)) {
      s.scholarship = 'offered';
      const name = scholarshipName(state);
      ctx.prompt({ type: 'schooling.scholarship', icon: '🎓', title: 'A Scholarship', text: `Your old teacher put your name forward, and you've been offered ${name}. It means giving up your wages.`, data: { name }, options: [
        { id: 'accept', label: '🎓 Take the place', hint: 'Back to school; no wages' },
        { id: 'decline', label: '👛 The family needs the money', hint: 'Keep working' },
      ] });
    }
    // A working child's wages go home.
    if (k?.leftEarly && age < 16 && state.career?.job) {
      const pay = Math.round((state.career.job.salary ?? 0) * WAGES_HOME);
      if (pay > 0 && ctx.spend(pay, 'Wages handed over to your family')) {
        if (!s.wagesTold) { s.wagesTold = true; ctx.log('Every Friday your wage packet goes to your mother unopened; you get a few coppers back for yourself.', '👛', 'info'); }
        for (const p of (state.people?.list ?? []).filter((x) => ['mother', 'father'].includes(x.relation) && x.alive !== false)) p.relationship = Math.min(100, (p.relationship ?? 50) + 2);
      }
    }
    // The exam at ten or eleven.
    const t = trackHere(state);
    if (t && age === t.age && !s.examTaken && !s.unschooled && k && !k.done) {
      s.examTaken = age;
      const pass = state.stats.smarts + rng.int(-12, 12) + (state.people?.wealth === 'upper' ? 8 : 0) >= 62;
      s.track = pass ? 'academic' : 'general';
      ctx.log(pass ? `You passed the exam for the ${t.academic}: Latin, mathematics, and a road to university.` : `You didn't pass for the ${t.academic}. It's the ${t.general} for you, and work at the leaving age.`, pass ? '📜' : '📘', pass ? 'milestone' : 'info');
      ctx.stat('happiness', pass ? 4 : -3);
    }
  },
  resolvers: {
    letters(ctx, data, optionId) {
      const { state } = ctx;
      const s = state.schooling;
      if (optionId !== 'go') return ctx.log('There was no time for lessons: work and chores came first.', '🏠', 'info');
      if (schrng(state).chance(0.7)) { s.literate = true; ctx.stat('smarts', 3); return ctx.log(`At ${data.name} you learned to read and write.`, '📖', 'milestone'); }
      ctx.stat('smarts', 1);
      ctx.log(`You went to ${data.name} for a while and learned your letters, though reading still comes hard. Evening classes could finish the job.`, '📖', 'info');
    },
    scholarship(ctx, data, optionId) {
      const { state } = ctx;
      const s = state.schooling;
      if (optionId !== 'accept') { s.scholarship = 'declined'; ctx.stat('happiness', -3); return ctx.log(`You turned down ${data.name}. The family needed your wages.`, '👛', 'info'); }
      s.scholarship = 'taken';
      if (state.career?.job) leaveJob(ctx, 'Won a scholarship back to school');
      const k = state.k12;
      Object.assign(k, { leftEarly: false, dropout: false, done: false });
      state.schooling.indenture = null;
      state.schooling.track = 'academic';
      ctx.log(`You won ${data.name} and went back to school: Latin, mathematics, and a road that might lead to university.`, '🎓', 'milestone');
      ctx.stat('happiness', 6);
    },
  },
  actions: {
    /** Night school: finish your schooling after work. */
    nightSchool(ctx) {
      const { state } = ctx;
      if (!nightSchoolOpen(state)) return ctx.toast('Night school is for those who left school early and can read.', 'warn');
      if (!ctx.spend(NIGHT_SCHOOL.cost, 'Night school', { credit: true })) return ctx.toast(`A year of classes costs $${NIGHT_SCHOOL.cost}.`, 'warn');
      state.schooling.nightSchool = { yearsLeft: NIGHT_SCHOOL.years, name: nightSchoolName(state) };
      ctx.stat('stress', 4);
      ctx.log(`You enrolled at night school, three evenings a week after work, working towards ${nightSchoolName(state)}.`, '🌙', 'milestone');
    },
    /** Evening classes: learn to read as an adult. */
    literacy(ctx) {
      const { state } = ctx;
      const s = state.schooling ?? {};
      if (s.literate !== false) return ctx.toast('You can read.', 'info');
      if (state.character.age < 14) return ctx.toast('Classes are for older pupils.', 'warn');
      if (!ctx.spend(ctx.today(150), 'Evening classes', { credit: true })) return ctx.toast('The classes cost $150.', 'warn');
      s.literate = true;
      ctx.stat('smarts', 3);
      ctx.stat('happiness', 4);
      ctx.log('A year of evening classes after work: you can read and write.', '📖', 'milestone');
    },
  },
};

/** A year of night school: tired evenings, and at the end a school certificate. */
function nightSchoolYear(ctx) {
  const { state, rng } = ctx;
  const n = state.schooling?.nightSchool;
  if (!n || n.done) return;
  if (state.legal?.incarceration) return;
  if (n.yearsLeft < NIGHT_SCHOOL.years && !ctx.spend(NIGHT_SCHOOL.cost, 'Night school', { credit: true })) {
    state.schooling.nightSchool = null;
    return ctx.log('You couldn\'t keep up the night-school fees and gave it up.', '🌙', 'warn');
  }
  ctx.stat('stress', 3);
  n.yearsLeft -= 1;
  if (n.yearsLeft > 0) return;
  // The exam at the end.
  if (state.stats.smarts + rng.int(-15, 15) < 40) {
    state.schooling.nightSchool = null;
    return ctx.log(`You sat the exams for ${n.name} and didn't pass. You can enrol again.`, '📉', 'warn');
  }
  n.done = true;
  state.education.degrees.push({ type: 'highschool', programId: 'nightSchool', major: null, year: state.character.age, nightSchool: true, label: n.name.replace(/^(a|an|the) /, '').replace(/^./, (c) => c.toUpperCase()) });
  ctx.stat('smarts', 3);
  ctx.stat('happiness', 6);
  ctx.log(`Three years of evenings after work: you passed ${n.name}. Doors that were shut are open.`, '🎓', 'milestone');
}

/** An apprentice bound to a master: at the end of the indenture, out of your time as a journeyman. */
function indentureYear(ctx) {
  const { state } = ctx;
  const ind = state.schooling?.indenture;
  if (!ind) return;
  const job = state.career?.job;
  if (!job || job.professionId !== ind.professionId) { state.schooling.indenture = null; return ctx.log('You broke your indenture: the apprenticeship ended without a trade.', '🔨', 'warn'); }
  if (state.character.age < ind.until) return;
  state.schooling.indenture = null;
  const p = getProfession(job.professionId);
  const jm = p.levels.find((l) => l.id === 'journeyman');
  const at = p.levels.findIndex((l) => l.id === job.levelId);
  if (jm && at < p.levels.indexOf(jm)) promote(ctx, jm.id);
  state.education.degrees.push({ type: 'vocational', programId: `indenture:${p.id}`, label: `Apprenticeship served (${p.id === 'blacksmith' ? 'smith' : 'carpenter'})`, major: null, schoolName: `Indentured to ${job.employer?.name ?? 'a master'}`, year: state.character.age, apprenticeship: true });
  ctx.stat('happiness', 6);
  ctx.log(`Your indenture is served: at ${state.character.age} you are out of your time, a journeyman ${p.id === 'blacksmith' ? 'smith' : 'carpenter'} free to work for wages anywhere.`, '🔨', 'milestone');
}
