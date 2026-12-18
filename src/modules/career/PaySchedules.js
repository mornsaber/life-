/**
 * The real names of the pay grades. The game pays everyone on its own grades G1–G16 (PayGrades.js);
 * this module says what each one was called on the schedule of the service you are in, in its year:
 *
 *   United States, federal
 *     - Before 1924: the clerks' classes of 1853 (Clerk, Class 1–4), then chiefs of division.
 *     - 1924–1949 (Classification Act of 1923): CAF-1 to CAF-16 for clerical and administrative
 *       work, P-1 to P-8 for professional; the General Schedule from October 1949.
 *     - The "supergrades" GS-16 to GS-18 until the Senior Executive Service of 1979; the Executive
 *       Schedule (EX-I to EX-V) from 1964.
 *     - The Foreign Service: classes 1–8 (Rogers Act, 1924), FSO-1 to FSO-8 (1946), FS-1 to FS-6
 *       and the Senior Foreign Service (FE-OC, FE-MC, FE-CM) from the Foreign Service Act of 1980.
 *     - The Post Office: the Postal Field Service (PFS) schedule 1955–71, then the USPS's PS grades
 *       for the crafts and EAS for supervisors and postmasters; PCES for executives (1979).
 *   Abroad, national civil services (the national counterparts and the central bank)
 *     - Britain: the Clerical, Executive and Administrative Classes until the Fulton reforms (1971);
 *       then AA, AO, EO, HEO, SEO, Grade 7 and Grade 6, the Open Structure (Grades 5–1) to 1996 and
 *       the Senior Civil Service pay bands after.
 *     - Ireland: CO, EO, HEO, AP, PO, Assistant Secretary, Secretary General.
 *     - Canada: the occupational groups of 1967 (CR, PM, EC, EX) and deputy ministers.
 *     - Australia: Clerk classes to 1987, ASO and SOG to 1999, then APS 1–6, EL 1–2 and SES bands.
 *     - India: pay scales, the Sixth Pay Commission's pay bands (2006) and the Seventh's levels (2016).
 *     - Germany: the Besoldungsgruppen A and B of the Bundesbesoldungsgesetz (1957).
 *     - France: catégories C, B and A of the 1946 statut général, and the hors-échelle grades above.
 *     - Japan: the administrative service grades (行政職俸給表(一), 1957).
 *   Local and state government: Britain's APT&C scales (1946) and NJC grades (2004); Germany's BAT
 *     (1961) and TVöD (2005); France's fonction publique territoriale (1984); New York's Salary Grades
 *     and Texas's salary groups. The NHS: nurses' clinical grades (1988) and Agenda for Change bands
 *     (2004); doctors from house officer to consultant, FY and ST years from 2005.
 *   International organisations: the UN's P- and D-grades, the EU's AD grades, NATO and the OECD's
 *     A-grades, the World Bank Group's lettered grades (from the title when the ladder names them).
 */
import { getEraState, yearNow } from '../world/Eras.js';
import { getProfession } from './JobTrees.js';
import { stateIdHook } from '../life/StateIdHook.js';
import { setGradeNamer } from './PayGrades.js';

const GS = [null, 'GS-3', 'GS-5', 'GS-7', 'GS-9', 'GS-11', 'GS-12', 'GS-13', 'GS-14', 'GS-15', 'SES', 'SES', 'SES', 'EX-IV', 'EX-III', 'EX-II', 'EX-I'];
/** The General Schedule's number for a game grade (GS-15 at the top; supergrades above). */
const gsNumber = (grade) => Number(/GS-(\d+)/.exec(GS[grade] ?? '')?.[1] ?? 0);
/** 1923 Act: professional P-grades as the 1949 conversion matched them to GS. */
const P_OF_GS = { 5: 1, 7: 2, 9: 3, 11: 4, 12: 5, 13: 6, 14: 7, 15: 8 };

function usFederal(grade, y, professional) {
  if (grade >= 13) return y >= 1964 ? GS[grade] : y >= 1949 ? 'GS-18' : professional ? 'P-8' : 'CAF-16';
  if (grade >= 10) return y >= 1979 ? 'SES' : y >= 1949 ? `GS-${Math.min(18, 6 + grade)}` : professional ? 'P-8' : 'CAF-16';
  const n = gsNumber(grade);
  if (y >= 1949) return `GS-${n}`;
  if (y >= 1924) return professional && P_OF_GS[n] ? `P-${P_OF_GS[n]}` : `CAF-${n}`;
  return n <= 9 ? `Clerk, Class ${Math.max(1, Math.min(4, Math.ceil((n - 2) / 2)))}` : 'Chief of Division';
}

/** The Foreign Service by level, in its three systems. */
const FS = {
  fs6: ['Class 8', 'FSO-7', 'FS-6'], fs4: ['Class 6', 'FSO-5', 'FS-4'], fs3: ['Class 4', 'FSO-4', 'FS-3'],
  fs2: ['Class 3', 'FSO-3', 'FS-2'], fs1: ['Class 2', 'FSO-2', 'FS-1'], consul: ['Class 2', 'FSO-2', 'FS-1'],
  mc: ['Class 1', 'FSO-1', 'FE-MC'], dcm: ['Class 1', 'FSO-1', 'FE-OC'], cm: ['Career Minister', 'Career Minister', 'FE-CM'], ambassador: ['Chief of Mission', 'Chief of Mission', 'Chief of Mission'],
};
const foreignService = (levelId, y) => FS[levelId]?.[y >= 1980 ? 2 : y >= 1946 ? 1 : 0] ?? null;

function postal(levelId, y) {
  if (y >= 1971) return { cca: 'CCA', carrier: 'PS-5', bid: 'PS-5', clerk: 'PS-6', supervisor: 'EAS-17', postmaster: 'EAS-22' }[levelId] ?? (y >= 1979 ? 'PCES' : 'EAS-26');
  if (y >= 1955) return { cca: 'PFS-4 (substitute)', carrier: 'PFS-4', bid: 'PFS-5', clerk: 'PFS-4', supervisor: 'PFS-8', postmaster: 'PFS-11' }[levelId] ?? 'PFS-16';
  return null;
}

/**
 * National civil services abroad, by the ministry ladder's rungs (analyst, specialist, senior, expert,
 * lead, chief, das, director, permSec): each country's own grade for the post, in its year.
 */
const RUNGS = ['analyst', 'specialist', 'senior', 'expert', 'lead', 'chief', 'das', 'director', 'permSec'];
const row = (...codes) => (levelId) => codes[RUNGS.indexOf(levelId)] ?? null;
const MINISTRY = {
  GB: (y) => (y < 1971 ? (id) => (['analyst', 'specialist', 'senior'].includes(id) ? 'Executive Class' : 'Administrative Class')
    : y < 1984 ? row('EO', 'HEO', 'SEO')
      : y < 1996 ? row('EO', 'HEO', 'SEO', 'Grade 6', 'Grade 7', 'Grade 5', 'Grade 3', 'Grade 2', 'Grade 1')
        : row('EO', 'HEO', 'SEO', 'Grade 6', 'Grade 7', 'SCS Pay Band 1', 'SCS Pay Band 2', 'SCS Pay Band 3', 'Permanent Secretary')),
  IE: () => row('EO', 'HEO', 'AO', 'PO', 'AP', 'PO', 'Assistant Secretary', 'Deputy Secretary', 'Secretary General'),
  CA: (y) => (y < 1967 ? () => null : y < 1981 ? row('ES-02', 'ES-03', 'ES-04', 'ES-06', 'ES-05', 'SX-1', 'SX-2', 'SX-3', 'DM-1')
    : y < 1999 ? row('ES-02', 'ES-03', 'ES-04', 'ES-06', 'ES-05', 'EX-01', 'EX-03', 'EX-04', 'DM-1') : row('EC-03', 'EC-04', 'EC-05', 'EC-07', 'EC-06', 'EX-01', 'EX-03', 'EX-04', 'DM-1')),
  AU: (y) => (y < 1984 ? row('Clerk, Class 5', 'Clerk, Class 7', 'Clerk, Class 9', 'Clerk, Class 11', 'Clerk, Class 11', 'Second Division', 'Second Division', 'Second Division', 'First Division')
    : y < 1999 ? row('ASO 4', 'ASO 6', 'SOG C', 'SOG B', 'SOG A', 'SES Band 1', 'SES Band 2', 'SES Band 3', 'Secretary')
      : row('APS 4', 'APS 6', 'EL 1', 'EL 2', 'EL 2', 'SES Band 1', 'SES Band 2', 'SES Band 3', 'Secretary')),
  IN: (y) => (y < 1950 ? () => null : y < 2006 ? row('Junior Time Scale', 'Senior Time Scale', 'Junior Administrative Grade', 'Selection Grade', 'Selection Grade', 'Super Time Scale', 'Above Super Time Scale', 'Apex Scale', 'Cabinet Secretary')
    : y < 2016 ? row('PB-3 (GP 5400)', 'PB-3 (GP 6600)', 'PB-4 (GP 7600)', 'PB-4 (GP 8700)', 'PB-4 (GP 8900)', 'PB-4 (GP 10000)', 'HAG', 'Apex Scale', 'Cabinet Secretary')
      : row('Pay Level 10', 'Pay Level 11', 'Pay Level 12', 'Pay Level 13', 'Pay Level 13A', 'Pay Level 14', 'Pay Level 15', 'Pay Level 17', 'Pay Level 18')),
  DE: (y) => (y < 1957 ? () => null : row('A 9', 'A 11', 'A 13', 'A 14', 'A 15', 'A 16', 'B 6', 'B 9', 'B 11')),
  FR: (y) => (y < 1946 ? () => null : row('Catégorie B', 'Catégorie A', 'Catégorie A', 'Catégorie A+', 'Catégorie A+', 'Hors échelle B', 'Hors échelle C', 'Hors échelle D', 'Hors échelle E')),
  // China: the 30 administrative grades of 1956 (grade 1 the highest), then the 1993 civil-service levels.
  CN: (y) => (y < 1956 ? () => null : y < 1993 ? row('Admin. Grade 23', 'Admin. Grade 21', 'Admin. Grade 19', 'Admin. Grade 17', 'Admin. Grade 16', 'Admin. Grade 13', 'Admin. Grade 11', 'Admin. Grade 8', 'Admin. Grade 5')
    : row('Keyuan (staff level)', 'Deputy section level (fukeji)', 'Section level (zhengkeji)', 'Deputy division level (fuchuji)', 'Division level (zhengchuji)', 'Deputy bureau level (fujuji)', 'Bureau level (zhengjuji)', 'Vice-ministerial level', 'Ministerial level')),
  JP: (y) => (y < 1957 ? () => null : row('Admin. Grade 2', 'Admin. Grade 4', 'Admin. Grade 6', 'Admin. Grade 7', 'Admin. Grade 8', 'Admin. Grade 10', 'Designated Service (指定職)', 'Designated Service (指定職)', 'Designated Service (指定職)')),
};

/** International organisations: the grade written in the title, or the post's own grade. */
const TITLE_CODE = /\(((?:P|D|G)-\d|AD\d+(?:–AD\d+)?|AST\d+|A\d|G[A-K]|FS-\d)\)/;
const TITLE_GRADES = [[/^Assistant Secretary-General\b/, 'ASG'], [/^Under-Secretary-General\b/, 'USG'], [/^Deputy Secretary-General$/, 'USG'], [/^Junior Professional Officer$/, 'P-1'], [/^Deputy Director-General$/, 'AD15'], [/^Assistant Secretary General$/, 'A7']];

/* ------------------------------------------------------------------ */
/* Local and state government, and the NHS                              */
/* ------------------------------------------------------------------ */

/** Ranked or schooled services keep their own ranks and pay scales; the rest are on the council's or state's schedule. */
const OWN_SCALES = new Set(['police', 'sheriff', 'statePolice', 'transitPolice', 'airportPolice', 'universityPolice', 'fire', 'stateFire', 'airportFire', 'ems', 'corrections', 'jail', 'gameWarden', 'gendarmerie', 'education', 'university', 'communityCollege', 'maritimeFaculty', 'schoolBus', 'prosecution', 'publicDefender', 'colonialService', 'colonialPolice', 'colonialTroops', 'colonialMedical']);
const gsOf = (g) => [0, 3, 5, 7, 9, 11, 12, 13, 14, 15][g] ?? 15;
/** Britain's councils: the APT&C scales of the Whitley Council (1946) and the single-status NJC grades (2004). */
function gbCouncil(g, y) {
  if (y < 1946) return null;
  // Chief officers (and the chief executive) are on the JNC's terms, not a numbered scale.
  if (g >= 8) return 'JNC Chief Officer';
  if (y < 2004) return ['Scale 1', 'Scale 1', 'Scale 3', 'Scale 5', 'SO1', 'PO1', 'PO3', 'PO6'][g] ?? 'PO6';
  return `NJC Grade ${[0, 2, 4, 6, 7, 9, 10, 11, 12][g] ?? 12}`;
}
/** German public employees: BAT's Vergütungsgruppen (1961) and the TVöD's Entgeltgruppen (2005). */
function deCouncil(g, y) {
  if (y < 1961) return null;
  if (g >= 11) return 'B 2 (Beigeordneter)';
  if (y < 2005) return ['BAT VIII', 'BAT VIII', 'BAT VII', 'BAT Vc', 'BAT Vb', 'BAT IVa', 'BAT III', 'BAT IIa', 'BAT Ib', 'BAT Ia', 'BAT I'][g] ?? 'BAT I';
  return ['E 3', 'E 3', 'E 5', 'E 8', 'E 9b', 'E 10', 'E 11', 'E 12', 'E 13', 'E 14', 'E 15'][g] ?? 'E 15';
}
/** US states with a numbered schedule: New York's Salary Grades, Texas's salary groups. */
const US_STATES = {
  NY: (g, y) => (y < 1955 ? null : g >= 9 ? `M-${Math.min(8, g - 7)}` : `SG-${Math.min(38, gsOf(g) * 2 + 1)}`),
  TX: (g, y) => (y < 1961 ? null : `${y >= 2001 ? 'B' : 'Group '}${Math.min(30, gsOf(g) + 10)}`),
};
/** French local government: the fonction publique territoriale of 1984, on the same catégories as the state's. */
const frCategory = (g) => (g <= 3 ? 'Catégorie C' : g <= 5 ? 'Catégorie B' : g <= 8 ? 'Catégorie A' : 'Emploi fonctionnel de direction');

function localGrade(profession, grade, cc, y, stateId) {
  const id = profession.template ?? profession.id;
  if (OWN_SCALES.has(id)) return null;
  if (cc === 'GB' && profession.sector === 'municipal') return gbCouncil(grade, y);
  if (cc === 'DE') return deCouncil(grade, y);
  if (cc === 'FR' && profession.sector === 'municipal') return y >= 1984 ? frCategory(grade) : null;
  if (cc === 'US' && profession.sector === 'state') return US_STATES[stateId]?.(grade, y) ?? null;
  return null;
}

/**
 * The NHS (from 1948): nurses on the clinical grades A–I (1988) and Agenda for Change's bands (2004);
 * doctors from house officer to consultant, and the foundation and specialty training years of 2005.
 */
const NURSE_GRADES = { cna: ['A', 'Band 3'], rn: ['D', 'Band 5'], seniorRn: ['E', 'Band 6'], icu: ['E', 'Band 5'], charge: ['F', 'Band 6'], flightNurse: ['F', 'Band 6'], cns: ['H', 'Band 7'], np: ['H', 'Band 8a'], crna: ['G', 'Band 7'], manager: ['G', 'Band 7'], director: ['I', 'Band 8c'], cno: ['Senior Manager', 'VSM'] };
const DOCTOR_GRADES = { resident: ['House Officer', 'FY1–FY2'], chiefResident: ['Registrar', 'ST3'], fellow: ['Senior Registrar', 'ST6'], attending: ['Consultant', 'Consultant'], senior: ['Consultant', 'Consultant'], renowned: ['Consultant (A+ distinction award)', 'Consultant (Clinical Excellence Award)'], head: ['Consultant (Clinical Director)', 'Consultant (Clinical Director)'] };
function nhsGrade(id, levelId, y) {
  if (id === 'nursing' && y >= 1988) return NURSE_GRADES[levelId]?.[y >= 2004 ? 1 : 0] ?? null;
  // Clinical directors came with the 1990 reforms; before, a consultant who ran a department was still a consultant.
  if (id === 'medical' && y >= 1948) return levelId === 'head' && y < 1990 ? 'Consultant' : DOCTOR_GRADES[levelId]?.[y >= 2005 ? 1 : 0] ?? null;
  return null;
}

/* ------------------------------------------------------------------ */
/* Teachers and the police                                              */
/* ------------------------------------------------------------------ */

/**
 * Teachers. America's single salary schedule (Des Moines and Denver, 1921): a lane for your degree and
 * a step for your years. Britain: the Burnham scales (1919), Scales 1–4 (1971), the Main Professional
 * Grade (1987), then the Main and Upper Pay Ranges (2000) and the leadership spine.
 */
function teacherGrade(cc, y, levelId) {
  const st = getEraState();
  if (cc === 'US') {
    if (y < 1921 || !['teacher', 'senior', 'coach', 'specialist', 'chair'].includes(levelId)) return null;
    const lane = ['master', 'doctorate', 'professional'].includes(st?.education?.highest) ? 'MA lane' : 'BA lane';
    return `${lane}${levelId === 'teacher' ? '' : ' +30'}`;
  }
  if (cc !== 'GB' || y < 1919) return null;
  const row = {
    sub: ['Supply (daily rate)', 'Supply (daily rate)', 'Supply (daily rate)', 'Supply (daily rate)'],
    teacher: ['Burnham basic scale', 'Burnham Scale 1', 'Main Professional Grade', 'Main Pay Range'],
    senior: ['Burnham basic scale (graded post)', 'Burnham Scale 2', 'MPG + incentive allowance', 'Upper Pay Range'],
    coach: ['Burnham basic scale (graded post)', 'Burnham Scale 2', 'MPG + incentive allowance', 'Main Pay Range + TLR'],
    specialist: ['Head of department allowance', 'Burnham Scale 3', 'MPG + incentive allowance', 'Upper Pay Range + TLR'],
    chair: ['Head of department allowance', 'Burnham Scale 4', 'MPG + incentive allowance', 'Upper Pay Range + TLR'],
    ap: ['Deputy head scale', 'Deputy head scale', 'Deputy head scale', 'Leadership spine'],
    principal: ['Head teacher group scale', 'Head teacher group scale', 'Head teacher group scale', 'Leadership spine (head teacher)'],
  }[levelId];
  return row?.[y < 1971 ? 0 : y < 1987 ? 1 : y < 2000 ? 2 : 3] ?? null;
}

/**
 * Britain's police pay: the Desborough scales (1919), the Police Negotiating Board's (1980) and the
 * pay points of 2014. A constable climbs the points (0 to 7) a year at a time, so the point is your
 * years in the job, not your rung; the other ranks show their scale (we don't model their points).
 */
function gbPolice(y, levelId) {
  if (y < 1919) return null;
  const pp = y >= 2014;
  const job = getEraState()?.career?.job;
  const constable = ['recruit', 'officer', 'senior', 'detective', 'seniorDetective'].includes(levelId);
  if (constable) {
    if (!pp) return levelId === 'recruit' ? 'Constable scale (probationer)' : 'Constable scale';
    // Your own point where this is your job; otherwise (someone else on the rung) the scale.
    return job?.levelId === levelId ? `PC pay point ${Math.min(7, Math.max(0, job.yearsAtEmployer ?? 0))}` : 'PC pay scale';
  }
  return {
    sergeant: 'Sergeant scale', detSergeant: 'Sergeant scale',
    lieutenant: 'Inspector scale', detLieutenant: 'Inspector scale',
    captain: 'Chief inspector scale', detCaptain: 'Chief inspector scale', deputyChief: 'Superintendent scale',
  }[levelId] ?? (y >= 1980 ? 'Chief officer (PNB)' : 'Chief officer');
}
/** German police officers are Beamte on the A and B grades (1957), like the rest of the civil service. */
const DE_POLICE = { cadet: 'Anwärter', trooper: 'A 7', investigator: 'A 9', majorCrimes: 'A 11', major: 'A 13', recruit: 'Anwärter', officer: 'A 7', senior: 'A 8', detective: 'A 9', seniorDetective: 'A 10', detSergeant: 'A 10', sergeant: 'A 9', lieutenant: 'A 10', detLieutenant: 'A 11', captain: 'A 12', detCaptain: 'A 12', deputyChief: 'A 15' };

/** The EU's AD grades (2004) as the A grades before them; an AD range becomes its A range. */
const AD_TO_A = { 5: 8, 6: 7, 7: 7, 8: 6, 9: 5, 10: 5, 11: 4, 12: 4, 13: 3, 14: 2, 15: 2, 16: 1 };
/** An international grade as it was called in its year (null before the scale existed). */
function intlInYear(code, y) {
  if (/^G[A-K]$/.test(code)) return y >= 1998 ? code : null; // the World Bank's lettered grades, 1998
  if (/^(P-|D-|ASG|USG)/.test(code)) return y >= 1951 ? code : null; // the UN common system's grades
  if (code.startsWith('AD')) return y >= 2004 ? code : y >= 1952 ? code.replace(/AD(\d+)/g, (m, n) => `A${AD_TO_A[n] ?? n}`) : null;
  return code;
}

/**
 * The official grade for a rung of a profession (or null where the game's own G/B grade is all
 * there is). `at` = { levelId, title, track }; `cc` and `y` default to the life being played.
 */
export function officialGrade(profession, grade, at = {}, cc = getEraState()?.character?.countryId ?? 'US', y = yearNow(getEraState() ?? { character: { birthYear: 2000, age: 25 } })) {
  if (!profession || !grade) return null;
  const id = profession.template ?? profession.id;
  if (profession.intl) {
    const code = (at.title && TITLE_CODE.exec(at.title)?.[1]) ?? (at.title && TITLE_GRADES.find(([re]) => re.test(at.title))?.[1]) ?? null;
    return code && intlInYear(code, y);
  }
  if (cc === 'GB' && ['nursing', 'medical'].includes(id)) return nhsGrade(id, at.levelId, y);
  if (id === 'education') return teacherGrade(cc, y, at.levelId);
  if (cc === 'GB' && ['police', 'statePolice', 'transitPolice'].includes(id)) return gbPolice(y, at.levelId);
  if (cc === 'DE' && ['police', 'statePolice'].includes(id)) return y >= 1957 ? DE_POLICE[at.levelId] ?? ({ 1: 'A 14', 2: 'A 15', 3: 'A 16', 4: 'B 2' }[/_cmd(\d)$/.exec(at.levelId ?? '')?.[1]]) ?? 'B (Polizeipräsident)' : null;
  if (['municipal', 'state'].includes(profession.sector)) return localGrade(profession, grade, cc, y, at.stateId ?? (getEraState() ? stateIdHook.of(getEraState()) : null));
  if (profession.sector !== 'federal' || profession.id === 'centralBank') return null;
  if (profession.country) return id === 'ministry' ? MINISTRY[profession.country]?.(y)(at.levelId) ?? null : null;
  if (cc !== 'US') return null;
  if (id === 'foreignService') return foreignService(at.levelId, y) ?? usFederal(grade, y, true);
  if (id === 'postal') return postal(at.levelId, y);
  const professional = ['bachelor', 'master', 'doctorate'].includes(profession.entry?.education?.level);
  // The 1853 classes were the departments' clerks in Washington; the field services had no schedule before 1924.
  if (y < 1924 && !['ministry', 'regulatory', 'benefitsClaims'].includes(id)) return null;
  return usFederal(grade, y, professional);
}

setGradeNamer((pid, grade, at, cc) => officialGrade(getProfession(pid), grade, at, cc ?? undefined));
