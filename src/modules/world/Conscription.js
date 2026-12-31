/**
 * National service where it exists.
 *
 *  - South Korea: every able-bodied man serves 18–21 months between 18 and
 *    28 (Army and Marines 18, Navy 20, Air Force 21). University students
 *    can defer until 28. A weak physical grade means social service instead;
 *    conscientious objectors do 36 months of alternative service in prisons
 *    (since 2020). Refusing is a crime under the Military Service Act.
 *  - Mexico: men register for the Servicio Militar Nacional at 18 and draw a
 *    ball: one in two trains on Saturdays for a year. Registration earns the
 *    cartilla, which many government jobs and a passport still ask for.
 *  - Germany: since 2026 every 18-year-old man gets a questionnaire about
 *    serving (women may answer); volunteers serve at least six months, paid
 *    about €2,600 a month.
 *
 * state.military.conscription = { status: 'pending'|'deferred'|'serving'|'served'|'social'|'alternative'|'exempt'|'evaded', grade, until }
 */
import { isAbroad, countryOf, isCitizen } from './Countries.js';
import { FORCES } from './NationalForces.js';
import { yearNow } from './Eras.js';
import { statuteIn, statuteOverride } from '../politics/StatuteBook.js';
import { emergent } from '../industry/IndustryEngine.js';
import { recordNationalService, cityOf } from '../emergency/PaidOpportunities.js';
import { objectionRegime, evasionOptions, resolveEvasion, resolveObjection, notCalledUp, gdrScheme } from './NationalServiceChoice.js';

/** Months of service by branch (Korea, 2025). */
export const KOREA_MONTHS = { army: 18, marines: 18, navy: 20, airforce: 21 };

/** The age after which an unserved obligation lapses (Korea: 37; Mexico registers at 18). */
const CONSCRIPTION_AGE_LIMIT = { korea: 37, smn: 40, questionnaire: 25, universal: 30, lottery: 30, graduate: 30 };
/* Conscription of its day ------------------------------------------- */

const male = (name, months, extra = {}) => ({ kind: 'universal', age: 18, months: { male: months }, genders: ['male'], name, ...extra });
const ballot = (name, months, share, extra = {}) => ({ kind: 'lottery', age: 18, months, share, name, ...extra });
const OBJECTOR = (label, months, desc) => ({ alternative: { label, months, desc } });
/**
 * Peacetime and wartime call-ups by period (from ≤ year < until). Outside these periods a country's
 * present-day scheme (NationalForces) applies only from PRESENT_FROM.
 */
export const ERA_CONSCRIPTION = {
  GB: [
    { from: 1916, until: 1920, scheme: male('Conscription (the Military Service Act)', 36, { text: 'Every single man of military age is now deemed enlisted: the call-up papers have come.', ...OBJECTOR('Go before a tribunal as a conscientious objector', 36, 'Non-combatant work, or prison if the tribunal refuses you') }) },
    { from: 1939, until: 1949, scheme: male('Call-up (National Service)', 36, { text: 'Your call-up papers have arrived: report for a medical and then your unit.', ...OBJECTOR('Register as a conscientious objector', 36, 'A tribunal; then farm, hospital or civil-defence work') }) },
    { from: 1949, until: 1961, scheme: male('National Service', 24, { text: 'National Service: two years with the colours, then reserve liability. Every fit young man goes.', ...OBJECTOR('Register as a conscientious objector', 24, 'A tribunal; then farm or hospital work') }) },
  ],
  FR: [{ from: 1872, until: 1997, scheme: male('Service militaire', 12, { text: 'The conseil de révision has passed you fit: your service militaire begins.', ...OBJECTOR('Serve as an objecteur de conscience', 24, 'Civilian service, twice as long (from 1963)') }) }],
  DE: [
    { from: 1871, until: 1919, scheme: male('Militärdienst', 24, { text: 'Your year group is mustered: two years in the army.' }) },
    { from: 1935, until: 1946, scheme: male('Wehrpflicht', 24, { text: 'The Wehrmacht has called up your year group.' }) },
    { from: 1957, until: 2011, scheme: male('Wehrdienst', 12, { text: 'The Kreiswehrersatzamt has called you for Wehrdienst.', ...OBJECTOR('Do Zivildienst instead', 13, 'Civilian service in hospitals, care homes or ambulances') }) },
  ],
  IT: [{ from: 1861, until: 2005, scheme: male('Servizio di leva', 12, { text: 'The cartolina precetto has arrived: your servizio di leva begins.', ...OBJECTOR('Do servizio civile instead', 15, 'Civilian service (from 1972)') }) }],
  ES: [{ from: 1912, until: 2002, scheme: male('Servicio militar (la mili)', 12, { text: 'Your quinta has been called up: la mili begins.', ...OBJECTOR('Do the prestación social sustitutoria', 13, 'Civilian service (from 1988)') }) }],
  // Portugal: the draft of the Republic (1911), lengthened for the colonial wars in Angola, Guinea and Mozambique (1961–74),
  // shortened after the revolution, ended in 2004. Approximation: terms averaged (two to four years in the wars).
  PT: [
    { from: 1911, until: 1961, scheme: male('Serviço militar obrigatório', 18, { text: 'Your class has been called to the inspeção: military service begins.' }) },
    { from: 1961, until: 1975, scheme: male('Serviço militar obrigatório (the Ultramar)', 36, { text: 'The inspeção has passed you apto: two years and more, and the boat to Angola, Guinea or Mozambique.' }) },
    { from: 1975, until: 2004, scheme: male('Serviço militar obrigatório', 12, { text: 'Your class has been called to the inspeção: a few months to a year in the forces.', ...OBJECTOR('Do the serviço cívico as an objector', 12, 'Civic service (from 1976)') }) },
  ],
  // Greece: two years and more through the wars, the civil war and the junta; then shorter, to nine months (2009) and twelve (2021).
  // Approximation: the Army's terms (the Navy and Air Force served longer).
  GR: [
    { from: 1911, until: 1977, scheme: male('Military service (thiteia)', 24, { text: 'Your call-up papers have come: two years in the Army.' }) },
    { from: 1977, until: 2004, scheme: male('Military service (thiteia)', 18, { age: 19, text: 'Your call-up papers have come: eighteen months or more in the Army.', ...OBJECTOR('Do alternative civilian service', 36, 'Social service, much longer (from 1997)') }) },
    { from: 2004, until: 2009, scheme: male('Military service (thiteia)', 12, { age: 19, text: 'Your call-up papers have come: twelve months in the forces.' }) },
    { from: 2009, until: 2021, scheme: male('Military service (thiteia)', 9, { age: 19, text: 'Your call-up papers have come: nine months in the Army.' }) },
  ],
  // Chile: the Ley de Reclutas y Reemplazos (1900): the year's class called up, a year as a conscript, until the
  // voluntary-first law of 2005. Approximation: a quarter of each class was taken.
  CL: [{ from: 1900, until: 2005, scheme: ballot('Servicio Militar Obligatorio', 12, 0.25, { genders: ['male'], text: 'Your class has been called: report to the cantón de reclutamiento for a year as a soldado conscripto.' }) }],
  // Peru: compulsory service from the 1898 law (with forced levas in the provinces) until Ley 27178 (1999). Approximation: two years, a third of each class.
  PE: [{ from: 1898, until: 1999, scheme: ballot('Servicio militar obligatorio', 24, 0.3, { genders: ['male'], text: 'The leva has come to your town: two years in the Army.' }) }],
  // Colombia: two years for soldados regulares (one for bachilleres) until Ley 1861 de 2017. Approximation: the regular term.
  CO: [{ from: 1900, until: 2017, scheme: ballot('Servicio militar obligatorio (la libreta militar)', 24, 0.3, { genders: ['male'], text: 'The junta de reclutamiento has drawn you: two years as a soldado regular (one with your bachillerato).' }) }],
  BE: [{ from: 1909, until: 1994, scheme: male('Service militaire', 12, { text: 'Your year has been called for military service.' }) }],
  NL: [{ from: 1898, until: 1996, scheme: male('Dienstplicht', 18, { text: 'You have been called for military service.' }) }],
  SE: [{ from: 1901, until: 2010, scheme: male('Värnplikt', 10, { text: 'Your mönstring is done: värnplikt begins.' }) }],
  JP: [{ from: 1873, until: 1946, scheme: male('Conscription (Chōhei)', 24, { text: 'The conscription examination has passed you Class A: you report to your regiment.' }) }],
  RU: [{ from: 1918, until: 1992, scheme: male('Military service (Soviet Army)', 24, { text: 'Your call-up notice from the voenkomat: two years in the Soviet Army.' }) }],
  AU: [
    { from: 1951, until: 1960, scheme: male('National Service ("Nashos")', 6, { text: 'National Service: 176 days of training, then the Citizen Military Forces.' }) },
    { from: 1965, until: 1973, scheme: ballot('National Service ballot', 24, 0.15, { text: 'You registered at 20. Your birthday has been drawn in the ballot: two years, and possibly Vietnam.' }) },
  ],
  NZ: [
    { from: 1949, until: 1959, scheme: male('Compulsory Military Training', 4, { text: 'Compulsory military training: fourteen weeks, then part-time service.' }) },
    { from: 1962, until: 1973, scheme: ballot('National Service ballot', 3, 0.2, { text: 'Your birthday was drawn in the National Service ballot.' }) },
  ],
  // Argentina's draft (Ley Riccheri, 1901) by lottery on the last digits of your document number: the
  // class of 20-year-olds until 1976, then of 18-year-olds, until the Carrasco case ended it (1994–95).
  // Approximation: share and term (a year in the army; the navy took two in some decades) are averaged.
  AR: [
    { from: 1902, until: 1976, scheme: ballot('Servicio militar obligatorio (la colimba)', 12, 0.6, { age: 20, text: 'The sorteo has drawn a high number for your document: you are a colimba. Report to your district for a year under arms.' }) },
    { from: 1976, until: 1995, scheme: ballot('Servicio militar obligatorio (la colimba)', 12, 0.6, { text: 'The sorteo has drawn a high number for your document: you are a colimba. Report to your district for a year under arms.' }) },
  ],
  // Egypt: conscription by lot from Muhammad Ali's day, with the badal (a cash exemption) for families who could pay,
  // until Law 140 of 1947 (approximation: the share called and the years served varied).
  EG: [
    { from: 1822, until: 1947, scheme: ballot('Conscription by lot (the badal buys exemption)', 36, 0.08, { text: 'The omda has put your name forward for the army. Families who can afford it pay the badal; yours must decide.' }) },
    { from: 1947, until: 1955, scheme: male('Military service (Law 140 of 1947)', 36, { text: 'The badal is gone: your call-up has come for military service.' }) },
  ],
  // Türkiye: Law 1111 of 1927. Approximation: about two years until the 1980s, then 18 months, 15 from 2003, 12 from 2014,
  // before the six months of Law 7179 (2019).
  TR: [
    { from: 1927, until: 1984, scheme: male('Askerlik (military service)', 24, { age: 20, text: 'Your call-up papers have come from the askerlik şubesi: two years in the army.' }) },
    { from: 1984, until: 2003, scheme: male('Askerlik (military service)', 18, { age: 20, text: 'Your call-up papers have come: eighteen months as a private, or as a reserve officer if you graduated.' }) },
    { from: 2003, until: 2014, scheme: male('Askerlik (military service)', 15, { age: 20, text: 'Your call-up papers have come: fifteen months as a private, or twelve as a reserve officer.' }) },
    { from: 2014, until: 2019, scheme: male('Askerlik (military service)', 12, { age: 20, text: 'Your call-up papers have come: twelve months in uniform.' }) },
  ],
  // The Philippine Commonwealth's National Defense Act (Commonwealth Act No. 1, 1935): men of 20 trained for five and a half months.
  PH: [{ from: 1936, until: 1942, scheme: male('Trainee instruction (National Defense Act)', 6, { age: 20, text: 'Your class of twenty-year-olds has been called for trainee instruction in the Philippine Army: five and a half months, then the reserve.' }) }],
  // Iran in the war with Iraq: service lengthened and the front called whole year groups.
  IR: [{ from: 1980, until: 1989, scheme: male('Sarbazi (wartime)', 24, { text: 'The war with Iraq: your call-up has come, and conscripts go to the front.' }) }],
  // Vietnam: service for the duration of the war (the 1960 Military Service Law in the North, general mobilisation in
  // the South), then three years (with the war in Cambodia), before the two years of the 2015 law.
  VN: [
    { from: 1960, until: 1976, scheme: male('Military service (for the duration of the war)', 60, { text: 'Your call-up has come: you serve until the war is won.' }) },
    { from: 1976, until: 1991, scheme: male('Nghĩa vụ quân sự (three years)', 36, { text: 'Your call-up has come: three years in the People\'s Army, and possibly Cambodia or the northern border.' }) },
  ],
};
/** When women were first called up (outside wartime volunteering): Israel from its founding, Norway 2015, Sweden 2017… */
const WOMEN_CALLED_UP_FROM = { IL: 1949, NG: 1973, ER: 1995, NO: 2015, SE: 2017, DK: 2026, MA: 2019, MM: 2024, KP: 2003, CV: 1990, BO: 2000, TN: 2000, MY: 2004 };
/** When a country's present-day scheme began (or resumed): before it, no call-up. */
const PRESENT_FROM = { IL: 1949, SG: 1967, KR: 1949, TW: 1951, NG: 1973, CN: 1955, AT: 1955, CH: 1874, FI: 1919, GR: 1911, TR: 1927, EG: 1955, DE: 2025, RU: 1992, LT: 2015, LV: 2024, UA: 2014, CY: 1964, AE: 2014, QA: 2013, KW: 2017, IR: 1925, VN: 1960, KP: 1958, MX: 1942, BR: 1946, CL: 1900, CO: 1900, NO: 1897, DK: 1849, EE: 1992, TH: 1905, MM: 2011, MA: 2019, DZ: 1969, CU: 1963, MN: 1921 };
const conscriptionOf = (state) => {
  if (!isAbroad(state)) return null;
  const cc = countryOf(state).id;
  const y = yearNow(state);
  // Where the world runs itself, a call-up is a law passed in war (industry/IndustryPolicy.js): the
  // country's own scheme of its kind, whatever the year.
  // A standing national service (Korea, Israel, Singapore…) stays unless a bill repeals it; wartime
  // call-ups come only with the law.
  if (state.industry && emergent(state)) {
    if (statuteIn(state, 'conscription', cc)) return FORCES[cc]?.conscription ?? ERA_CONSCRIPTION[cc]?.[0]?.scheme ?? male('Conscription', 24, { text: 'Your call-up papers have come: report for a medical, then your unit.' });
    if (statuteOverride(state, 'conscription', cc) === false || y < (PRESENT_FROM[cc] ?? 0)) return null;
    return FORCES[cc]?.conscription ?? null;
  }
  // East Germany kept its own call-up (world/NationalServiceChoice.js).
  const gdr = gdrScheme(state);
  if (gdr !== undefined) return gdr;
  const era = ERA_CONSCRIPTION[cc]?.find((p) => y >= p.from && y < p.until);
  if (era) return era.scheme;
  if (y < (PRESENT_FROM[cc] ?? 0)) return null;
  return FORCES[cc]?.conscription ?? null;
};
/** The kind of national service: 'korea', 'smn', 'questionnaire', or a declared scheme's kind ('universal', 'lottery'). */
const kind = (state) => { const c = conscriptionOf(state); return typeof c === 'string' ? c : c?.kind ?? null; };
const record = (state) => (state.military.conscription ??= { status: 'pending' });

/** Physical grade (1–7) from health and fitness: 1–3 active duty, 4 social service, 5–6 exempt in peacetime. */
export function physicalGrade(state) {
  const h = state.stats.health;
  const f = state.stats.fitness;
  if (h < 30) return 6;
  if (h < 45) return 5;
  if (h < 60 || f < 30) return 4;
  return h + f >= 150 ? 1 : h + f >= 120 ? 2 : 3;
}

function koreaPrompt(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  const c = record(state);
  const grade = (c.grade ??= physicalGrade(state));
  if (grade >= 5) {
    c.status = 'exempt';
    ctx.log(`Your conscription physical came back grade ${grade}: exempt from service in peacetime.`, '🩺', 'info');
    return;
  }
  const student = Boolean(state.education.enrolled) && age < 28;
  const enlist = (id, label) => ({ id, label: `${FORCES.KR.branches[id].icon} ${label}`, hint: `${KOREA_MONTHS[id]} months` });
  ctx.prompt({
    type: 'conscription.korea',
    icon: '🇰🇷',
    title: grade === 4 ? 'Conscription: Social Service' : 'Conscription Notice',
    text: grade === 4
      ? `Your physical came back grade 4. You'll serve 21 months as a social service agent (public offices, welfare centers, subway stations) instead of in uniform.`
      : `Physical grade ${grade}. Every able-bodied man serves before he turns 28.${student ? ' As a university student you can put it off.' : age >= 27 ? ' This is your last year to defer.' : ''}`,
    options: grade === 4
      ? [{ id: 'social', label: '🏢 Report for social service', hint: '21 months, live at home' }, { id: 'social119', label: '🚒 Social service at a 119 safety center', hint: '21 months alongside firefighters: counts if you join the fire service' }, { id: 'refuse', label: '🙅 Refuse to serve', hint: 'A crime: prison', tone: 'danger' }]
      : [
          enlist('army', 'Army'),
          enlist('navy', 'Navy'),
          enlist('airforce', 'Air Force'),
          ...(state.stats.fitness >= 60 ? [enlist('marines', 'Marine Corps')] : []),
          ...(student ? [{ id: 'defer', label: '🎓 Defer while you study', hint: 'Until 28 at the latest' }] : []),
          // Alternative service began in October 2020, after the Constitutional Court's ruling of June 2018.
          ...(yearNow(state) >= 2020 ? [{ id: 'alternative', label: '🕊️ Conscientious objection', hint: '36 months of alternative service in prisons' }] : []),
          { id: 'refuse', label: yearNow(state) >= 2020 ? '🙅 Refuse to serve' : '🙅 Refuse to serve, as a conscientious objector', hint: yearNow(state) >= 2020 ? 'A crime: about 18 months in prison' : 'No alternative service yet: about 18 months in prison, and a record', tone: 'danger' },
        ],
    data: {},
  });
}

function mexicoPrompt(ctx) {
  ctx.prompt({
    type: 'conscription.mexico',
    icon: '🇲🇽',
    title: 'Servicio Militar Nacional',
    text: 'Every Mexican man must register at 18 — it\'s compulsory under the Ley del Servicio Militar. A lottery decides who trains: a white ball means you\'re on reserve; a black ball means a year of Saturday training. Registering earns your cartilla.',
    options: [
      { id: 'register', label: '📝 Register and draw', hint: 'Half train on Saturdays for a year' },
      { id: 'skip', label: '🙈 Dodge registration', hint: 'Illegal: no cartilla, barred from government jobs and a passport until you regularise', tone: 'danger' },
    ],
    data: {},
  });
}

function germanyPrompt(ctx) {
  ctx.prompt({
    type: 'conscription.germany',
    icon: '🇩🇪',
    title: 'Wehrdienst Questionnaire',
    text: 'At 18 you get the Bundeswehr\'s questionnaire about serving. Volunteers do at least six months (a year here), paid about €2,600 a month, with the option to stay on.',
    options: [
      { id: 'volunteer', label: '🪖 Volunteer for a year of service', hint: 'Heer, Marine or Luftwaffe' },
      { id: 'feuerwehr', label: '🚒 Commit to the Freiwillige Feuerwehr instead', hint: 'Civil protection service: counts toward a career with the Berufsfeuerwehr' },
      { id: 'decline', label: '📨 Not interested', hint: 'Answer the form and move on' },
    ],
    data: {},
  });
}

/**
 * A country's own universal national service (Israel, Singapore, Egypt, Vietnam…): every
 * citizen of the listed genders serves at 18 for `months` (by gender), with deferment for
 * study where allowed, alternative civilian service where it exists, and prison for refusal.
 *   { kind: 'universal', age, months: { male, female }, genders, branches, defer, alternative: { label, months, desc }, name }
 * A ballot draft (Brazil, Thailand…) calls up only a share of those who register:
 *   { kind: 'lottery', age, months, share, name }
 */
function universalPrompt(ctx, scheme) {
  const { state } = ctx;
  const c = record(state);
  const months = scheme.months?.[state.character.gender] ?? scheme.months?.male ?? 24;
  const student = scheme.defer && Boolean(state.education.enrolled) && state.character.age < (scheme.deferUntil ?? 25);
  const forces = FORCES[countryOf(state).id];
  const branches = (scheme.branches ?? Object.keys(forces?.branches ?? { army: 1 }).filter((b) => b !== 'guard')).filter((b) => forces?.branches?.[b] && (forces.branches[b].enlisted?.length ?? 1) > 0);
  const objection = objectionRegime(state);
  ctx.prompt({
    type: 'conscription.universal', icon: countryOf(state).flag ?? '🪖', title: scheme.name ?? 'National Service',
    text: `${scheme.text ?? `National service is compulsory: ${Math.round(months / 12 * 10) / 10} years for you, starting now.`}${student ? ' You can defer while you study.' : ''}`,
    options: [
      ...branches.map((b) => ({ id: `serve:${b}`, label: `${forces.branches[b].icon ?? '🪖'} Serve in the ${forces.branches[b].name}`, hint: `${months} months` })),
      ...(student ? [{ id: 'defer', label: '🎓 Defer while you study' }] : []),
      // A posting rather than an objection (Singapore's Home Team) stays as the scheme has it.
      ...(scheme.alternative && countryOf(state).id === 'SG' ? [{ id: 'alternative', label: `🕊️ ${scheme.alternative.label}`, hint: scheme.alternative.desc ?? `${scheme.alternative.months} months` }] : []),
      { id: 'object', label: `🕊️ ${objection.body}`, hint: objection.hint, ...(objection.right ? {} : { tone: 'danger' }) },
      ...evasionOptions(state, { scheme }),
      { id: 'refuse', label: '🙅 Refuse to serve', hint: 'A crime: prison', tone: 'danger' },
    ],
    data: { months },
  });
  c.grade ??= physicalGrade(state);
}

function lotteryPrompt(ctx, scheme) {
  ctx.prompt({
    type: 'conscription.lottery', icon: countryOf(ctx.state).flag ?? '🪖', title: scheme.name ?? 'Military Registration',
    text: scheme.text ?? `Registering at ${scheme.age ?? 18} is compulsory. Only some of those registered are called up to serve.`,
    options: [{ id: 'register', label: '📝 Register', hint: `About ${Math.round((scheme.share ?? 0.1) * 100)}% are called up` }, { id: 'skip', label: '🙈 Dodge registration', hint: 'Illegal: barred from public jobs, fines', tone: 'danger' }],
    data: {},
  });
}

export const ConscriptionModule = {
  id: 'conscription',
  order: 41.6,

  onAgeUp(ctx) {
    const { state } = ctx;
    const k = kind(state);
    const scheme = conscriptionOf(state);
    const genders = scheme && typeof scheme === 'object' ? scheme.genders ?? ['male'] : ['male'];
    if (!k || !genders.includes(state.character.gender) || !isCitizen(state, countryOf(state).id)) return;
    // Women were called up only from these years (a scheme that takes them today didn't always).
    if (state.character.gender === 'female' && yearNow(state) < (WOMEN_CALLED_UP_FROM[countryOf(state).id] ?? 2000)) return;
    if (state.legal.incarceration || state.military.service) return;
    const age = state.character.age;
    const c = record(state);
    // Åland is demilitarised (1921): its people aren't called up.
    if ((state.character.countryId === 'AX' || state.character.regionId === 'ax_mariehamn') && yearNow(state) >= 1921) {
      if (c.status !== 'exempt') { c.status = 'exempt'; ctx.log('You grew up on Åland: demilitarised since 1921, its young men are exempt from Finnish conscription.', '⛵', 'info'); }
      return;
    }
    // Some were never called (world/NationalServiceChoice.js).
    const spared = ['pending', 'deferred'].includes(c.status) && age >= 17 ? notCalledUp(state) : null;
    if (spared) { c.status = 'exempt'; return ctx.log(spared, '📜', 'info'); }
    // A career in the country's own forces discharges the duty; past the age limit it lapses.
    if (['pending', 'deferred'].includes(c.status) && state.military.history.some((h) => (h.nation ?? 'US') === countryOf(state).id && (h.yearsOfService ?? 0) >= 1)) {
      c.status = 'served';
      return;
    }
    if (['pending', 'deferred'].includes(c.status) && age > (CONSCRIPTION_AGE_LIMIT[k] ?? 30)) {
      c.status = 'exempt';
      return ctx.log('You aged out of the national service obligation.', '📜', 'info');
    }
    if (k === 'korea') {
      if (['alternative', 'social'].includes(c.status) && age >= c.until) {
        ctx.log(c.status === 'social' ? 'You finished your social service. Duty done.' : 'You finished 36 months of alternative service. Duty done.', '✅', 'good');
        if (c.post === 'fire') recordNationalService(state, { serviceId: 'fire', unit: c.unit, rankTitle: 'Social Service Agent (119)', years: 2, startAge: c.startAge ?? age - 2 });
        c.status = 'served';
        return;
      }
      if (!['pending', 'deferred'].includes(c.status) || age < 19) return;
      if (c.status === 'deferred' && age < 28 && state.education.enrolled) return;
      koreaPrompt(ctx);
    } else if (k === 'smn' && age === 18 && c.status === 'pending') {
      mexicoPrompt(ctx);
    } else if (k === 'questionnaire' && age === 18 && c.status === 'pending') {
      germanyPrompt(ctx);
    } else if (k === 'universal') {
      if (['alternative', 'social'].includes(c.status) && age >= c.until) {
        c.status = 'served';
        return ctx.log('You finished your alternative national service. Duty done.', '✅', 'good');
      }
      if (!['pending', 'deferred'].includes(c.status) || age < (scheme.age ?? 18)) return;
      if (c.status === 'deferred' && state.education.enrolled && age < (scheme.deferUntil ?? 25)) return;
      universalPrompt(ctx, scheme);
    } else if (k === 'lottery' && age === (scheme.age ?? 18) && c.status === 'pending') {
      lotteryPrompt(ctx, scheme);
    } else if (k === 'graduate') {
      // A year of civilian national service for every graduate (Nigeria's NYSC).
      if (c.status === 'social' && age >= c.until) {
        c.status = 'served';
        return ctx.log(`You completed your ${scheme.name ?? 'national service'} year and collected your discharge certificate.`, '✅', 'good');
      }
      const graduated = state.education.degrees.some((d) => ['bachelor', 'master', 'doctorate', 'professional'].includes(d.type));
      if (c.status !== 'pending' || !graduated || state.education.enrolled) return;
      ctx.prompt({
        type: 'conscription.graduate', icon: countryOf(state).flag ?? '🎓', title: scheme.name ?? 'National Youth Service',
        text: scheme.text ?? 'Every graduate under 30 serves a compulsory year of national service.',
        options: [{ id: 'serve', label: `🎓 Report for your service year`, hint: `${scheme.months ?? 12} months, a monthly allowance` }, { id: 'skip', label: '🙈 Don\'t report', hint: 'No discharge certificate: barred from public jobs', tone: 'danger' }],
        data: {},
      });
    }
  },

  resolvers: {
    graduate(ctx, _data, optionId) {
      const { state } = ctx;
      const c = record(state);
      const scheme = conscriptionOf(state);
      if (optionId === 'skip') {
        c.status = 'evaded';
        return ctx.log(`You didn't report for ${scheme?.name ?? 'national service'}. Without the discharge certificate, government employers won't hire you.`, '🙈', 'warn');
      }
      Object.assign(c, { status: 'social', until: state.character.age + Math.max(1, Math.round((scheme?.months ?? 12) / 12)) });
      if (scheme?.allowance) ctx.earn(scheme.allowance, `${scheme.name} allowance`, { wage: true });
      return ctx.log(`You began your ${scheme?.name ?? 'national service'} year${scheme?.posting ? `: ${scheme.posting}` : ''}.`, '🎓', 'milestone');
    },
    universal(ctx, data, optionId) {
      const { state } = ctx;
      const c = record(state);
      const scheme = conscriptionOf(state);
      if (optionId === 'defer') {
        c.status = 'deferred';
        return ctx.log('You deferred your national service while you study.', '🎓');
      }
      if (optionId === 'alternative') {
        Object.assign(c, { status: 'alternative', until: state.character.age + Math.max(1, Math.round((scheme.alternative?.months ?? data.months) / 12)) });
        return ctx.log(`You began ${scheme.alternative?.label?.toLowerCase() ?? 'alternative service'}.`, '🕊️');
      }
      // An objection before the tribunal, committee or exam of the day; or a way out (NationalServiceChoice.js).
      if (optionId === 'object') {
        const r = resolveObjection(ctx);
        if (r.outcome === 'granted') {
          if (!r.months) { c.status = 'exempt'; return undefined; }
          Object.assign(c, { status: 'alternative', until: state.character.age + Math.max(1, Math.round(r.months / 12)) });
          return undefined;
        }
        if (r.outcome !== 'serve') { c.status = r.outcome === 'exempt' ? 'exempt' : 'evaded'; return undefined; }
        optionId = `serve:${scheme.branches?.[0] ?? 'army'}`;
      } else if (['medical', 'flee', 'buy', 'westBerlin'].includes(optionId)) {
        const r = resolveEvasion(ctx, optionId);
        if (r !== 'serve') { c.status = r === 'exempt' ? 'exempt' : 'evaded'; return undefined; }
        optionId = `serve:${scheme.branches?.[0] ?? 'army'}`;
      }
      if (optionId === 'refuse') {
        c.status = 'evaded';
        ctx.emit('legal:offense', { offenseId: 'serviceRefusal', context: 'refusing national service', caught: true });
        return undefined;
      }
      const branch = String(optionId).split(':')[1] ?? 'army';
      ctx.emit('conscription:enlist', { branch, months: data.months });
      c.status = 'serving';
      return undefined;
    },
    lottery(ctx, _data, optionId) {
      const { state, rng } = ctx;
      const c = record(state);
      const scheme = conscriptionOf(state);
      if (optionId === 'skip') {
        c.status = 'evaded';
        return ctx.log('You never registered for military service. Public-sector employers will ask for proof.', '🙈', 'warn');
      }
      if (rng.chance(scheme.share ?? 0.1)) {
        ctx.log(`You were called up: ${scheme.months ?? 12} months of service.`, '📨', 'military');
        ctx.emit('conscription:enlist', { branch: scheme.branch ?? 'army', months: scheme.months ?? 12 });
        c.status = 'serving';
        return undefined;
      }
      c.status = 'exempt';
      return ctx.log('You registered and weren\'t called up: excess contingent, on the reserve list.', '📋', 'good');
    },
    korea(ctx, _data, optionId) {
      const { state } = ctx;
      const c = record(state);
      const age = state.character.age;
      if (optionId === 'defer') {
        c.status = 'deferred';
        return ctx.log('You deferred your military service while you study.', '🎓');
      }
      if (optionId === 'social' || optionId === 'social119') {
        Object.assign(c, { status: 'social', until: age + 2, ...(optionId === 'social119' ? { post: 'fire', unit: `${cityOf(state)} 119 Safety Center`, startAge: age } : {}) });
        if (optionId === 'social119') {
          ctx.stat('stress', 3);
          return ctx.log(`You started 21 months as a social service agent at the ${c.unit}: admin, equipment checks and ride-alongs with the crews.`, '🚒');
        }
        ctx.stat('stress', 3);
        return ctx.log('You started 21 months as a social service agent at a district office.', '🏢');
      }
      if (optionId === 'alternative') {
        Object.assign(c, { status: 'alternative', until: age + 3 });
        ctx.stat('happiness', -6);
        return ctx.log('You were recognized as a conscientious objector: 36 months of alternative service, living and working in a correctional facility.', '🕊️', 'warn');
      }
      if (optionId === 'refuse') {
        c.status = 'evaded';
        ctx.emit('legal:offense', { offenseId: 'serviceRefusal', context: 'refusing conscription', caught: true });
        return undefined;
      }
      ctx.emit('conscription:enlist', { branch: optionId, months: KOREA_MONTHS[optionId] });
      c.status = 'serving';
      return undefined;
    },
    mexico(ctx, _data, optionId) {
      const { state, rng } = ctx;
      const c = record(state);
      if (optionId === 'skip') {
        c.status = 'evaded';
        return ctx.log('You never registered for the Servicio Militar Nacional. No cartilla.', '🙈', 'warn');
      }
      state.military.cartilla = true;
      if (rng.chance(0.5)) {
        c.status = 'served';
        ctx.stat('fitness', 3);
        ctx.stat('stress', 2);
        return ctx.log('You drew a black ball: a year of Saturday drill. Your cartilla was released at the end.', '⚫', 'military');
      }
      c.status = 'exempt';
      return ctx.log('You drew a white ball: on reserve, no training. Your cartilla came in the mail.', '⚪', 'good');
    },
    germany(ctx, _data, optionId) {
      const c = record(ctx.state);
      if (optionId === 'feuerwehr') {
        Object.assign(c, { status: 'served', alternative: 'feuerwehr' });
        ctx.log('You answered the questionnaire with a commitment to the Freiwillige Feuerwehr: civil protection in place of military service.', '🚒', 'milestone');
        ctx.emit('emergency:enrol', { serviceId: 'fire' });
        return undefined;
      }
      if (optionId === 'decline') {
        c.status = 'exempt';
        return ctx.log('You sent back the Bundeswehr questionnaire: not interested.', '📨');
      }
      ctx.emit('conscription:enlist', { branch: 'army', months: 12 });
      c.status = 'serving';
      return undefined;
    },
  },
};
