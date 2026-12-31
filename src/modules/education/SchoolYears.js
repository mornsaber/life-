/**
 * The school years as a pupil remembers them, by country, era and class (the classroom, the cane
 * and the leaving exams: SchoolDays.js; uniforms, boarding and integration: SchoolLife.js; who
 * went and for how long, the eleven-plus: SchoolingOfTheDay.js; the GPA and the clubs: K12.js).
 *
 *   Teachers      named people: your first teacher at six, the one who changed things, the one you
 *                 dreaded; how you addressed them (Miss, Madame, Fräulein, -sensei, laoshi); the
 *                 marriage bar that sent women teachers home on their wedding (Britain to 1944).
 *   Subjects      the favourite and the dreaded, from the subjects of the day: drill and scripture,
 *                 needlework and woodwork by sex, Latin on the academic side, Russian under the
 *                 bloc, calligraphy and the abacus in Japan, computing from the 1980s.
 *   Reports       the school report ("could try harder"), the American report card with its
 *                 deportment grade, the bulletin's marks out of twenty, the Zeugnis's 1 to 6 and
 *                 the year repeated, the Soviet dnevnik and its five-point marks, the class rank.
 *   Punishment    the dunce's cap (to about the 1920s), lines and detention; the day the cane ended
 *                 (Britain: the Commons voted it out by 231 to 230 in July 1986, from August 1987).
 *   Dinners       Britain's Provision of Meals Act (1906) and the post-war school dinner, the 1980
 *                 Act and the Turkey Twizzler (2005); America's National School Lunch Act (1946);
 *                 Japan's kyūshoku (School Lunch Act 1954); India's noon meal (Tamil Nadu 1982,
 *                 national 1995); German school that ended at lunchtime.
 *   Sport, clubs  rugby and netball, Friday-night football and Title IX (1972), Kōshien, the GTO
 *                 badge, the Bundesjugendspiele (1951), France's free Thursday (Wednesday from
 *                 1972), 4-H (1902) and the FFA (1928); the school play.
 *   Exams, last day  the first GCSEs (1988); ROSLA (1972); the bac results on the lycée railings;
 *                 the Abitur; the gaokao in June; the yearbook, the signed shirt, the second button.
 *
 * state.schoolYears = { seen, teachers: [{ role, name, subject }], fav, worst, reports: [{ age, text }], cane }
 * Its own random stream (seeded by life and age), so the rest of the year rolls as before.
 */
import { Random } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { caneHere, leavingExam } from './SchoolDays.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6271) ^ (state.character.age * 457 + 0x5c40)) >>> 0);
const sy = (state) => (state.schoolYears ??= { seen: {}, teachers: [], fav: null, worst: null, reports: [], cane: null });
const once = (state, id) => { const s = sy(state); if (s.seen[id]) return false; s.seen[id] = true; return true; };
const ANGLO = ['GB', 'IE', 'AU', 'NZ', 'CA', 'ZA'];
const SOVIET = ['RU', 'UA', 'BY'];
const BLOC = ['RU', 'UA', 'BY', 'PL', 'CZ', 'HU', 'RO', 'BG', 'DD'];
const HISPANIC = ['ES', 'MX', 'AR', 'CO', 'PE', 'CL', 'VE', 'CU'];
const MUSLIM = ['PK', 'BD', 'EG', 'TR', 'IR', 'ID', 'SA', 'MA', 'DZ', 'IQ', 'SY', 'NG'];

function inSchool(state) {
  const k = state.k12;
  return Boolean(k) && !k.done && !k.dropout && !k.expelled && !state.schooling?.unschooled && !state.legal?.incarceration;
}

/** How a pupil here and now would name a teacher. */
export function teacherTitle(state, female, married, { first, last }) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'JP') return `${last}-sensei`;
  if (c === 'CN') return `${last} Laoshi`;
  if (c === 'KR') return `${last} seonsaengnim`;
  if (c === 'FR') return `${female ? (married ? 'Madame' : 'Mademoiselle') : 'Monsieur'} ${last}`;
  // "Fräulein" for unmarried women teachers until West Germany dropped it from official use (1972).
  if (['DE', 'AT', 'CH', 'DD'].includes(c)) return `${female ? (!married && y < 1972 ? 'Fräulein' : 'Frau') : 'Herr'} ${last}`;
  if (c === 'IT') return `${female ? 'la maestra' : 'il maestro'} ${last}`;
  if (HISPANIC.includes(c)) return `${female ? (married ? 'la señora' : 'la señorita') : 'don'} ${first}`;
  if (c === 'BR' || c === 'PT') return `${female ? 'Dona' : 'Seu'} ${first}`;
  // Russian surnames take the feminine ending (Novikov, Novikova; Sokolsky, Sokolskaya).
  if (SOVIET.includes(c)) return `${first} ${female ? last.replace(/(ov|ev|in)$/, '$1a').replace(/(sk|tsk)(i|iy|y)$/, '$1aya') : last}`;
  // Pupils in South Asia call a teacher "Sharma Sir", "Gupta Ma'am".
  if (['IN', 'PK', 'BD', 'LK'].includes(c)) return `${last} ${female ? 'Ma\'am' : 'Sir'}`;
  // "Ms." caught on in American schools from the 1970s.
  if (female) return `${married ? 'Mrs' : c === 'US' && y >= 1975 ? 'Ms' : 'Miss'}${c === 'US' && (married || y >= 1975) ? '.' : ''} ${last}`;
  return `${c === 'US' ? 'Mr.' : 'Mr'} ${last}`;
}

function newTeacher(state, rng, role, subject = null) {
  const y = yearNow(state);
  // Approximation: before about 1880 most schoolteachers were men; after 1900 most primary teachers
  // were women nearly everywhere schools spread; secondary staff stayed more mixed.
  const pFemale = role === 'first' ? (y < 1880 ? 0.3 : y < 1920 ? 0.65 : 0.85) : y < 1900 ? 0.25 : 0.5;
  const female = rng.chance(pFemale);
  const n = randomName(rng, female ? 'female' : 'male');
  // The marriage bar kept married women out of many classrooms until the war (Britain to 1944, much of America to the 1940s).
  const bar = (cc(state) === 'GB' && y < 1944) || (cc(state) === 'US' && y < 1945);
  const married = female ? (bar ? false : rng.chance(0.6)) : null;
  const t = { role, name: teacherTitle(state, female, married, { first: n.firstName, last: n.lastName }), subject, female, married };
  sy(state).teachers.push(t);
  if (sy(state).teachers.length > 6) sy(state).teachers.shift();
  return t;
}

/** The subjects a child here and now might love or dread. */
export function subjectsHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const girl = state.character.gender === 'female';
  const academic = state.schooling?.track === 'academic' || ['private', 'boarding', 'magnet'].includes(state.k12?.type);
  const s = ['reading', 'arithmetic', 'history', 'geography', y < 1950 ? 'handwriting' : 'art', 'music'];
  s.push(y < 1930 && ANGLO.includes(c) ? 'drill' : c === 'US' ? 'gym' : 'PE');
  if (y >= 1900 && y < 1965) s.push('nature study');
  if (y >= 1930) s.push('science');
  if (['GB', 'IE'].includes(c) || state.k12?.type === 'religious') s.push(y < 1950 ? 'scripture' : 'religious education');
  // Needlework and cookery for girls, woodwork for boys, until Britain's Sex Discrimination Act (1975) and Title IX (1972).
  if (y < 1975) s.push(girl ? (y < 1930 ? 'needlework' : 'domestic science') : 'woodwork');
  if (academic && y < 1970 && !['CN', 'JP', 'KR', 'IN'].includes(c)) s.push('Latin');
  if (ANGLO.includes(c) && y >= 1900) s.push('French');
  if (!ANGLO.includes(c) && c !== 'US' && y >= 1950) s.push('English');
  if (BLOC.includes(c) && !SOVIET.includes(c) && y >= 1949 && y < 1990) s.push('Russian');
  if (BLOC.includes(c) && y >= 1950 && y < 1990) s.push('political instruction');
  if (c === 'JP') s.push(y < 1945 ? 'morals (shūshin)' : 'calligraphy', ...(y < 1970 ? ['the abacus'] : []));
  if (c === 'CN') s.push(y >= 1966 && y <= 1976 ? 'Mao Zedong Thought' : 'politics', 'calligraphy');
  if (['IN', 'PK', 'BD'].includes(c)) s.push(c === 'IN' ? 'Hindi' : 'Urdu');
  if (MUSLIM.includes(c)) s.push('Quran recitation');
  // The BBC Micro (1981) and the Apple II reached classrooms in the early 1980s.
  if (y >= 1983) s.push(y >= 2000 ? 'ICT' : 'computers');
  return [...new Set(s)];
}

function pickFavourites(state, rng) {
  const subs = subjectsHere(state);
  const st = state.stats;
  const pref = st.smarts >= 65 ? ['arithmetic', 'science', 'Latin', 'history', 'computers', 'calligraphy'] : st.fitness >= 65 ? ['PE', 'gym', 'drill'] : ['art', 'music', 'nature study', 'reading', 'woodwork', 'domestic science'];
  const lean = subs.filter((x) => pref.includes(x));
  const fav = lean.length && rng.chance(0.7) ? rng.pick(lean) : rng.pick(subs);
  const rest = subs.filter((x) => x !== fav && !pref.includes(x));
  const worst = rng.pick(rest.length ? rest : subs.filter((x) => x !== fav));
  return { fav, worst };
}

/** A report in the form of the day: { text, bad }. */
export function reportFor(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  const score = state.stats.smarts + (state.k12?.studied ? 10 : 0) - (state.k12?.skipped ?? 0) * 6 + rng.int(-18, 18);
  const band = score >= 75 ? 0 : score >= 55 ? 1 : score >= 38 ? 2 : 3;
  const { fav, worst } = sy(state);
  const size = y < 1950 ? rng.int(36, 48) : y < 1990 ? rng.int(28, 36) : rng.int(22, 30);
  const pos = Math.max(1, Math.min(size, Math.round(size * [0.08, 0.35, 0.65, 0.92][band] + rng.int(-2, 2))));
  if (ANGLO.includes(c)) {
    const remark = [['"A pleasure to teach."', '"Excellent work throughout."'], ['"Steady progress."', '"Could do better if she tried."'.replace('she', state.character.gender === 'female' ? 'she' : 'he')], ['"Easily distracted."', '"Talks too much in class."', '"Must try harder."'], ['"Lazy and disruptive."', '"Has made no effort this term."']][band];
    return { text: `Your school report: ${rng.pick(remark)}${y < 1980 ? ` ${ordinal(pos)} in a form of ${size}.` : ''}${worst && band >= 2 ? ` ${cap(worst)} is a disaster.` : ''}`, bad: band === 3 };
  }
  if (c === 'US') {
    const g = ['A', 'B', 'C', 'D'][band];
    return { text: `Your report card: mostly ${g}s${fav && band <= 1 ? `, an A in ${fav}` : ''}${y < 1960 ? `, and ${band >= 2 ? 'a D' : 'an A'} in deportment` : ''}. It has to come back signed.`, bad: band === 3 };
  }
  if (c === 'FR') {
    const m = [rng.int(15, 18), rng.int(12, 14), rng.int(9, 11), rng.int(5, 8)][band];
    return { text: `Your bulletin: ${m} out of 20 on average. ${['"Félicitations": you are on the tableau d\'honneur.', '"Bon trimestre."', '"Peut mieux faire."', '"Travail insuffisant": the conseil de classe talks of making you repeat the year.'][band]}`, bad: band === 3 };
  }
  if (['DE', 'AT', 'CH', 'DD'].includes(c)) {
    return { text: `Your Zeugnis: ${['a row of 1s (sehr gut)', 'mostly 2s (gut)', 'a 4 in ' + (worst ?? 'mathematics') + ' (ausreichend)', 'two 5s: you will be kept down a year (sitzenbleiben) unless next term is better'][band]}.`, bad: band === 3 };
  }
  if (SOVIET.includes(c) || (BLOC.includes(c) && y >= 1945 && y < 1991)) {
    return { text: `The teacher wrote in your dnevnik, the daybook your parents sign each week: ${['nothing but fives ("excellent")', 'fours and fives', 'a three in ' + (worst ?? 'mathematics'), 'a two in red ink, and "parents to see the teacher"'][band]}.`, bad: band === 3 };
  }
  if (c === 'JP') return { text: `Your tsūshinbo report: ${['5s in nearly everything', 'mostly 4s', 'a 2 in ' + (worst ?? 'mathematics'), 'a row of 2s, and a note asking your mother to come in'][band]}. ${y >= 1960 ? 'Your class ranking is the real report.' : ''}`.trim(), bad: band === 3 };
  if (c === 'CN') return { text: band === 0 && y >= 1953 ? `First in your class, and named a "three-good student": good health, good study, good work.` : `Your marks were posted by class rank: ${ordinal(pos)} of ${size}.`, bad: band === 3 };
  if (['IN', 'PK', 'BD', 'LK', 'NG', 'GH', 'KE'].includes(c)) return { text: `Your progress report: ${[rng.int(85, 96), rng.int(65, 80), rng.int(45, 60), rng.int(25, 38)][band]}% and ${ordinal(pos)} in a class of ${size}. ${band >= 2 ? 'Your father signed it without a word.' : 'Your mother showed it to the neighbours.'}`, bad: band === 3 };
  return { text: `Your end-of-year marks: ${['top of the class', 'good, with a word of praise', 'middling, and a warning about ' + (worst ?? 'arithmetic'), 'poor, with a note for your parents'][band]}.`, bad: band === 3 };
}
const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** School dinner as it was here and now (null: nothing worth saying). */
export function dinnerHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const poor = state.people?.wealth === 'low';
  if (c === 'GB') {
    if (y < 1906) return 'There are no school dinners: you bring bread and dripping in a cloth, or run home at noon.';
    if (y < 1941) return poor ? 'Under the Provision of Meals Act (1906) the council feeds the poorest children: you queue for soup and bread at a long table.' : 'You go home for dinner at noon, or eat your sandwiches in the cloakroom.';
    if (y < 1980) return `School dinners: mince, spam fritters, semolina with a blob of jam, and nobody leaves the table until the plate is clean.${poor ? ' Your dinner ticket is a different colour from the paying children\'s, and everyone knows what it means.' : ''}`;
    if (y < 2005) return `School dinners: the 1980 Education Act ended the old standards, and it's chips, beans and Turkey Twizzlers from the cafeteria.${poor ? ' You are on free school meals.' : ''}`;
    return `School dinners after Jamie Oliver's campaign (2005): the Turkey Twizzlers are gone, and so, you notice, is half the queue.${poor ? ' You are on free school meals.' : ''}`;
  }
  if (c === 'US') {
    if (y < 1946) return 'You carry your lunch in a pail or a paper sack; in winter some schools serve a hot penny lunch.';
    if (y < 1981) return `The hot lunch line, under the National School Lunch Act (1946): a tray with compartments, a half-pint carton of milk, and the lunch ladies in hairnets.${poor && y >= 1966 ? ' You get the free lunch; your ticket is the same colour, mostly.' : ''}`;
    if (y < 2012) return `Cafeteria lunch: pizza on Fridays, tater tots, chocolate milk.${y <= 1982 ? ' The papers are laughing about the plan to count ketchup as a vegetable.' : ''}${poor ? ' You are on the free-lunch program.' : ''}`;
    return 'Cafeteria lunch under the new federal rules (2012): whole-wheat crusts, a mandatory fruit cup, and a lot of it in the trash.';
  }
  if (c === 'JP' && y >= 1947) return y < 1976 ? 'Kyūshoku, the school lunch: bread and a cup of powdered skim milk, and on good days whale meat, served by pupils in white caps and smocks.' : 'Kyūshoku: rice now, miso soup and a carton of milk, served by your classmates in white caps, eaten together at your desks.';
  if (c === 'FR') return y < 1960 ? 'At noon you walk home for a two-hour lunch with your family.' : 'La cantine: a starter, a hot dish, cheese and a dessert, and a dinner lady who makes you finish the beetroot.';
  if (['DE', 'AT'].includes(c)) return y < 2003 ? 'School ends at lunchtime: you are home by half past one for the midday meal.' : 'Your school has become an all-day school (Ganztagsschule), with lunch in the new canteen.';
  if (SOVIET.includes(c) && y >= 1930 && y < 1992) return 'The school stolovaya: kasha, a meat patty, and a glass of kompot.';
  if (c === 'IN' && y >= 1995) return poor ? 'The midday meal at school (the national scheme since 1995): rice and dal cooked in the yard. For some of your classmates it is the only meal of the day.' : 'You bring your tiffin box from home: rotis and sabzi, swapped at break.';
  if (c === 'IN' && y < 1995) return 'You carry your lunch in a tiffin box from home.';
  if (c === 'BR' && y >= 1955) return 'The merenda escolar, the free school snack: a bowl of soup or sweet porridge at break.';
  return null;
}

/** Sport at school, here and now. */
function sportLine(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  const girl = state.character.gender === 'female';
  if (c === 'GB') return girl ? `${rng.pick(['Hockey', 'Netball', 'Rounders'])} in all weathers, and the cross-country run that the PE teacher calls character-building.` : `${state.schooling?.track === 'academic' || state.k12?.type === 'boarding' ? 'Rugby' : 'Football'} on a frozen pitch in the winter term, cricket in the summer, and communal showers after.`;
  if (c === 'US') {
    if (!girl) return y >= 1920 ? 'Friday nights the whole town comes out for the high-school football game, under the lights.' : 'Baseball in the schoolyard after school.';
    return y >= 1973 ? 'Title IX (1972) means there is a girls\' team now, with a coach and a bus to away games.' : 'For girls there is no varsity team: cheerleading, or a "play day" with the girls from the next school.';
  }
  if (c === 'JP' && y >= 1950) return girl ? 'Your bukatsu, the after-school club, is volleyball: practice every day, even Sundays, and bowing to the seniors.' : 'Your bukatsu is the baseball club: shaved heads, practice until dark, and the dream of Kōshien.';
  if (SOVIET.includes(c) && y >= 1931 && y < 1992) return 'You passed the GTO tests, "Ready for Labour and Defence": running, jumping, throwing a grenade, and a badge on your chest.';
  if (c === 'DE' && y >= 1951) return 'The Bundesjugendspiele: sprint, long jump and the throw, and the Ehrenurkunde certificate if you score enough.';
  if (c === 'FR' && y >= 1882) return y < 1972 ? 'Thursday is the day off school, and the day for sport and the patronage.' : 'Wednesday afternoon off school (since 1972) is for sport: the UNSS team, or nothing at all.';
  if (c === 'CN' && y >= 1951) return 'Every morning, the whole school in the yard for the radio calisthenics, in rows.';
  if (['IN', 'PK', 'AU', 'NZ', 'ZA', 'LK'].includes(c)) return 'Cricket in the school grounds, and Sports Day with the parents watching from the shade.';
  return null;
}

/** A club of the day you might have joined (null: nothing apt). */
function clubLine(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  const rural = /rural/i.test(REGIONS[state.character.regionId]?.type ?? '');
  const opts = [];
  if (c === 'US' && rural && y >= 1902) opts.push('You joined 4-H: a calf to raise and show at the county fair.');
  if (c === 'US' && rural && y >= 1928) opts.push('You joined the Future Farmers of America, in the blue corduroy jacket.');
  if (c === 'GB' && rural && y >= 1932) opts.push('You joined the Young Farmers\' Club: stock judging and the barn dance.');
  if (y >= 1900) opts.push('You joined the chess club: six of you after school, and a trophy nobody else wanted.');
  if (y >= 1920) opts.push('You wrote for the school magazine, and saw your name in print for the first time.');
  if (['US', 'GB', 'IE', 'AU', 'NZ', 'CA', 'IN'].includes(c) && y >= 1900) opts.push('You joined the debating society, and found out you liked to argue in public.');
  return opts.length ? rng.pick(opts) : null;
}

function schoolPlay(state, rng) {
  const y = yearNow(state);
  const c = cc(state);
  if (!['US', 'GB', 'IE', 'AU', 'NZ', 'CA'].includes(c) || y < 1890) return null;
  const show = y < 1960 ? rng.pick(['The Pirates of Penzance', 'The Mikado', 'a Shakespeare in cut-down form']) : y < 1975 ? rng.pick(['Oliver!', 'The Mikado', 'A Midsummer Night\'s Dream']) : rng.pick(['Joseph and the Amazing Technicolor Dreamcoat', 'Grease', 'Bugsy Malone', 'Oliver!']);
  return `The school put on ${show}. ${rng.pick(['You were in the chorus, at the back.', 'You had three lines and forgot one of them.', 'You played a lead, and your family came both nights.', 'You worked the lights, which was better.'])}`;
}

function teacherYear(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const s = sy(state);
  // Your first teacher.
  // (Soviet children started school at seven.)
  if (age === (SOVIET.includes(cc(state)) && y >= 1937 && y < 1993 ? 7 : 6) && once(state, 'firstTeacher')) {
    const t = newTeacher(state, rng, 'first');
    ctx.log(y < 1880 && !t.female ? `Your teacher is ${t.name}, the schoolmaster: a stern man with a cane on his desk who teaches all the ages in one room.` : `Your first teacher is ${t.name}. ${rng.pick(['You think she knows everything.'.replace('she', t.female ? 'she' : 'he'), 'Kind, patient, and impossible to fool.', 'Strict: hands on the desk, eyes to the front.', t.female ? 'She smells of chalk and violets.' : 'He smells of chalk and pipe tobacco.'])}`, '🧑‍🏫', 'info');
  }
  // The marriage bar: Miss So-and-so leaves when she marries.
  if (age >= 7 && age <= 11 && ((cc(state) === 'GB' && y >= 1920 && y < 1944) || (cc(state) === 'US' && y >= 1900 && y < 1945)) && rng.chance(0.15) && once(state, 'marriageBar')) {
    const first = s.teachers.find((t) => t.female);
    ctx.log(`${first ? first.name : 'Your teacher'} left at Christmas to get married. Married women aren't allowed to teach here, and the class bought her a cake stand.`, '💍', 'info');
  }
  // Favourite and dreaded subjects, at nine.
  if (age === 9 && !s.fav && once(state, 'subjects')) {
    Object.assign(s, pickFavourites(state, rng));
    ctx.log(`Your favourite subject is ${s.fav}. You dread ${s.worst}.`, '📚', 'info');
  }
  // The teacher who mattered, and the one you dreaded.
  if (age >= 10 && age <= 15 && rng.chance(0.25) && once(state, 'goodTeacher')) {
    const t = newTeacher(state, rng, 'favourite', s.fav);
    ctx.log(`${t.name}${t.subject ? `, who teaches ${t.subject},` : ''} ${rng.pick(['lends you books from home and says you could go far.', 'is the first teacher who seems to like you, and you work harder for it.', 'stays after school to help you, for nothing.'])}`, '🍎', 'good');
    ctx.stat('smarts', 1);
    ctx.stat('happiness', 2);
  }
  if (age >= 9 && age <= 15 && rng.chance(0.2) && once(state, 'badTeacher')) {
    const t = newTeacher(state, rng, 'dreaded', s.worst);
    ctx.log(`${t.name}${t.subject ? `, who takes you for ${t.subject},` : ''} ${rng.pick(['throws the board rubber at anyone who talks.', 'reads out everyone\'s marks, lowest first.', 'has decided you are trouble, and nothing changes his mind.'.replace('his', t.female ? 'her' : 'his'), 'makes you stand on your chair when you get an answer wrong.'])}`, '😠', 'warn');
    ctx.stat('stress', 2);
  }
}

function punishmentYear(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  const s = sy(state);
  // The dunce's cap. Approximation: common in American and British schoolrooms in the 1800s, rare after the 1920s.
  if (['US', 'GB', 'IE', 'CA', 'AU'].includes(c) && y < 1925 && age >= 6 && age <= 10 && state.stats.smarts < 55 && rng.chance(0.12) && once(state, 'dunce')) {
    ctx.log('You got your sums wrong and were made to sit on a stool in the corner, in the tall paper dunce\'s cap, while the class looked at you.', '🎓', 'bad');
    ctx.stat('happiness', -3);
  }
  // Lines and detention.
  if (age >= 9 && age <= 16 && rng.chance(0.1) && once(state, 'lines')) {
    ctx.log(y >= 2005 ? 'A detention, and an email home before you got there.' : ANGLO.includes(c) || c === 'US' ? 'You wrote "I must not talk in class" a hundred times, in detention after school.' : 'Kept back after school to copy out the lesson three times.', '✏️', 'warn');
  }
  // The day the cane ended (the statute book can move it, so watch it change).
  const now = caneHere(state);
  if (s.cane === true && now === false && age >= 6 && age <= 17 && once(state, 'caneEnds')) {
    ctx.log(c === 'GB' ? 'From this term no teacher may cane you: Parliament voted it out last year, by 231 votes to 230.' : c === 'US' ? 'Your state has banned paddling in its schools: the paddle comes off the principal\'s wall.' : 'Corporal punishment in schools has been abolished: the strap is gone from the teacher\'s drawer.', '🪵', 'info');
  }
  s.cane = now;
}

function examYear(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  // Britain raised the leaving age to sixteen in September 1972: the "ROSLA" year, taught in prefab huts.
  if (c === 'GB' && (y === 1972 || y === 1973) && age === 15 && state.schooling?.track !== 'academic' && once(state, 'rosla')) {
    ctx.log('Last year\'s leavers went at fifteen; you can\'t. The school leaving age is sixteen now, and the "ROSLA" pupils are taught in new prefab huts at the back.', '🏚️', 'info');
  }
  if (c === 'GB' && y === 1988 && age === 16 && once(state, 'gcse1')) ctx.log('You are the first year to sit the new GCSEs: no more O-levels and CSEs, and nobody quite knows what the coursework is for.', '📝', 'info');
  if (c === 'GB' && y >= 1951 && age === 16 && leavingExam(state) && rng.chance(0.5) && once(state, 'results')) {
    ctx.log(y < 1995 ? 'Results day: a brown envelope through the letterbox in August, and your mother reading it over your shoulder.' : 'Results day in August: the envelope in the school hall, the hugs, the tears, and the photographer from the local paper.', '✉️', 'info');
  }
  if (c === 'FR' && y >= 1900 && age === 17 && state.schooling?.track !== 'general' && once(state, 'bacBoard')) ctx.log('The bac results are pinned to the railings of the lycée in July: you push through the crowd to find your name.', '📋', 'info');
  if (['DE', 'AT'].includes(c) && y >= 1960 && age === 18 && state.schooling?.track === 'academic' && once(state, 'abiStreich')) ctx.log('The Abitur is over: the Abi-Streich prank on the teachers, the Abiball, and the class motto on a T-shirt.', '🎉', 'good');
  // The gaokao: in July from 1979, June 7–8 from 2003.
  if (c === 'CN' && y >= 1979 && age === 17 && state.schooling?.track !== 'general' && once(state, 'gaokaoDay')) ctx.log(`The gaokao: two days in ${y >= 2003 ? 'June' : 'July'}, the roads near the school closed to traffic, your mother waiting at the gate with the others.`, '📝', 'info');
}

function lastDay(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  const girl = state.character.gender === 'female';
  if (c === 'US' && age === 17 && y >= 1900 && once(state, 'yearbook')) ctx.log(`Everyone signed your yearbook: "${rng.pick(['Stay sweet', 'Never change', 'Remember chem class?', '2 good 2 be 4gotten'])}".`, '📘', 'info');
  if (c === 'GB' && age === 16 && y >= 1990 && once(state, 'shirt')) ctx.log('Your last day: everyone signs everyone\'s white school shirt in felt-tip, and nobody washes it after.', '👕', 'info');
  if (c === 'JP' && age === 17 && y >= 1960 && once(state, 'button')) ctx.log(girl ? 'At graduation you asked the boy you liked for the second button of his gakuran, the one nearest the heart. He gave it to you.' : `At graduation ${rng.chance(0.4) ? 'a girl from the year below asked for the second button of your gakuran, the one nearest the heart' : 'nobody asked for the second button of your gakuran. You kept it'}.`, '🌸', 'info');
}

function schoolYear(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const s = sy(state);
  if (!inSchool(state) || age < 6 || age > 18) { s.cane = null; return; }
  teacherYear(ctx, rng);
  // A report most years (kept to the last few).
  if (age >= 7 && age <= 16 && rng.chance(0.3)) {
    const r = reportFor(state, rng);
    const same = s.reports.at(-1)?.text === r.text;
    s.reports.push({ age, text: r.text });
    if (s.reports.length > 4) s.reports.shift();
    if (r.bad && age >= 10 && rng.chance(0.45) && once(state, 'badReport')) {
      ctx.prompt({ type: 'schoolYears.report', icon: '📄', title: 'The Report',
        text: `${r.text}\nIt has to go home, and come back signed.`,
        data: {},
        options: [
          { id: 'pass', label: '📄 Hand it over and take what comes' },
          { id: 'promise', label: '🤞 Show it, and promise to work harder', hint: 'Study harder next year' },
          { id: 'forge', label: '✍️ Sign it yourself', hint: 'If the school notices, worse trouble', tone: 'danger' },
        ] });
    } else if (!same) ctx.log(r.text, '📄', r.bad ? 'warn' : 'info');
  }
  if (age >= 7 && age <= 10 && once(state, 'dinner')) { const d = dinnerHere(state); if (d) ctx.log(d, '🍽️', 'info'); }
  punishmentYear(ctx, rng);
  if (age >= 12 && age <= 15 && rng.chance(0.4) && once(state, 'sport')) { const l = sportLine(state, rng); if (l) ctx.log(l, '🏃', 'info'); }
  if (age >= 11 && age <= 15 && rng.chance(0.2) && once(state, 'club')) { const l = clubLine(state, rng); if (l) { ctx.log(l, '♟️', 'good'); ctx.stat('happiness', 1); } }
  if (age >= 12 && age <= 16 && rng.chance(0.15) && once(state, 'play')) { const l = schoolPlay(state, rng); if (l) ctx.log(l, '🎭', 'info'); }
  examYear(ctx, rng);
  lastDay(ctx, rng);
}

export const SchoolYearsModule = {
  id: 'schoolYears',
  order: 9.3,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.era || yearNow(state) >= PRESENT || state.character.age > 19) return;
    schoolYear(ctx, rngOf(state));
  },
  resolvers: {
    report(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'promise') {
        ctx.log('Your parents read it in silence. You promised to do better, and next year you did, mostly.', '🤞', 'info');
        ctx.stat('smarts', 1);
        ctx.stat('stress', 3);
      } else if (optionId === 'forge') {
        if (rngOf(state).chance(0.4)) {
          ctx.log('The school knew your father\'s signature better than you did. Your parents heard from the headteacher, and that was worse.', '✍️', 'bad');
          ctx.stat('happiness', -4);
          if (state.k12) state.k12.suspensions = (state.k12.suspensions ?? 0) + 1;
        } else ctx.log('You practised the signature for an hour. Nobody noticed.', '✍️', 'warn');
      } else {
        ctx.log('You handed it over. There was shouting, and then it was over.', '📄', 'info');
        ctx.stat('stress', 2);
      }
    },
  },
};
