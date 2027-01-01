/**
 * Ukraine, built on Germany (a civil-law state): a semi-presidential republic
 * with a strong President and a one-chamber Verkhovna Rada, the National
 * Police created in 2015 out of the old militsiya, the State Emergency
 * Service (DSNS) for fire and rescue, oblasts and since 2020 hromadas, the
 * Pension Fund, the NSZU of the 2017 health reform, and Armed Forces at war
 * since Russia's full-scale invasion of 24 February 2022. Elections are
 * suspended under martial law.
 *
 * Amounts are hryvnias converted at about 2023 PPP (10 UAH per US$), 2025 rates.
 * The history (the Russian and Austrian empires, the Ukrainian People's
 * Republic of 1917–21, Soviet Ukraine, independence in 1991) lives in
 * world/Eras.js; the names of the day (militsiya, ZNO…) in its PERIOD_TEXT.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const UAH = 10;
const ppp = (local) => Math.round(local / UAH);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
const oblast = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.002, salesTax: 0.2, rightToWork: false, cannabis: false, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: ppp(48), population: 'large', disasters: { flood: 0.02, blizzard: 0.02 }, ...extra });
const town = (c) => c.split(',')[0];
const city = (name, icon, type, state, col, market, size, population, fare) => ({ name, icon, type, state, col, market, locality: 0.12, transit: type === 'Rural' ? 4 : size === 'small' ? 20 : 55, fare: ppp(fare), walkable: type !== 'Rural', size, population });
// The ranks of the 2020 reform, aligned with NATO's (brigadier general and master sergeant ranks added).
const ARMY_ENLISTED = ['Soldat', 'Starshyi soldat', 'Molodshyi serzhant', 'Serzhant', 'Starshyi serzhant', 'Holovnyi serzhant', 'Shtab-serzhant', 'Maister-serzhant', 'Holovnyi maister-serzhant'];
const ARMY_OFFICERS = ['Leitenant', 'Starshyi leitenant', 'Kapitan', 'Maior', 'Pidpolkovnyk', 'Polkovnyk', 'Brygadnyi general', 'General-maior', 'General-leitenant', 'General'];

export const UA = {
  id: 'UA',
  basedOn: 'DE',
  groups: [],
  agreements: ['PL', 'DE', 'ES', 'CA', 'IT'],
  licenceExchange: [],
  peers: [],
  religion: { orthodoxChristian: 72, catholic: 9, evangelical: 2, sunni: 1, none: 16 },
  country: {
    name: 'Ukraine',
    flag: '🇺🇦',
    demonym: 'Ukrainian',
    capital: 'Kyiv',
    emergency: '112 / 101 / 102 / 103',
    currency: { code: 'UAH', symbol: '₴', perUsd: UAH },
    languages: ['Ukrainian', 'Russian'],
    retirementAge: 60,
    informality: 0.3,
    tax: {
      // 2025: a flat 18% personal income tax and a 5% military levy (1.5% until December 2024).
      // The unified social contribution (22%) is paid by the employer on top of pay.
      allowance: 0,
      brackets: [[Infinity, 0.18]],
      contributions: [{ name: 'Viiskovyi zbir (military levy)', rate: 0.05, from: 0, to: Infinity }],
      label: 'State Tax Service of Ukraine',
    },
    // The solidarity pension: years of insurance and a wage coefficient; a minimum pension below.
    pension: { kind: 'cpp', name: 'Pension Fund of Ukraine old-age pension', years: 35, cap: ppp(1920000), replace: 0.35, flat: ppp(28300), ages: [60, 60] },
    health: { name: 'the Programme of Medical Guarantees (NSZU)', short: 'the NSZU', deductible: 0, coinsurance: 0.35, oopMax: ppp(25000) },
    // No universal child allowance: a birth grant and means-tested help for low-income families.
    childBenefit: { amount: ppp(6000), phaseOutFrom: ppp(120000), name: 'Dopomoha simiam z ditmy (means-tested family assistance)' },
    terms: {
      'Federal government': 'Cabinet of Ministers', 'National government': 'Cabinet of Ministers', 'State government': 'Oblast Administration', 'Federal income tax': 'personal income tax (PDFO)', 'State income tax': 'personal income tax (PDFO)',
      'Social Security': 'the Pension Fund', '401(k)': 'non-state pension fund', IRA: 'personal pension account', IRS: 'the State Tax Service', Medicaid: 'the NSZU', Medicare: 'the NSZU', 'GI Bill': 'veterans\' education support',
      'high school': 'lyceum', 'High School': 'Lyceum',
      Finanzamt: 'tax office', Bundestag: 'Verkhovna Rada', Landtag: 'Oblast Council', Abitur: 'NMT', Polizei: 'Police', Feuerwehr: 'DSNS',
      // The base country's lawmaking words too (politics/ChamberProcedure.js speaks German here).
      Bundesgesetze: 'laws', Bundesgesetz: 'law', Landesgesetze: 'oblast council decisions', Landesgesetz: 'oblast council decision', 'after the Vermittlungsausschuss settled a dispute with the Bundesrat': 'after a second reading in the Rada', Bundesrat: 'Rada committee', Vermittlungsausschuss: 'a conciliation committee',
    },
    names: {
      male: ['Oleksandr', 'Andriy', 'Dmytro', 'Serhiy', 'Mykola', 'Volodymyr', 'Ivan', 'Bohdan', 'Taras', 'Yuriy', 'Maksym', 'Artem', 'Vasyl', 'Petro', 'Oleh', 'Roman'],
      female: ['Olena', 'Iryna', 'Natalia', 'Tetiana', 'Oksana', 'Yulia', 'Anastasia', 'Kateryna', 'Sofia', 'Daria', 'Viktoria', 'Mariia', 'Halyna', 'Lesia', 'Svitlana', 'Liudmyla'],
      last: ['Melnyk', 'Shevchenko', 'Boyko', 'Kovalenko', 'Bondarenko', 'Tkachenko', 'Kovalchuk', 'Kravchenko', 'Oliynyk', 'Shevchuk', 'Polishchuk', 'Lysenko', 'Moroz', 'Savchenko', 'Rudenko', 'Marchenko'],
    },
    provinces: {
      'UA-30': oblast('Kyiv', { population: 'enterprise' }),
      'UA-46': oblast('Lviv Oblast'),
      'UA-63': oblast('Kharkiv Oblast'),
      'UA-51': oblast('Odesa Oblast', { disasters: { flood: 0.03 } }),
      'UA-12': oblast('Dnipropetrovsk Oblast'),
      'UA-23': oblast('Zaporizhzhia Oblast', { population: 'medium' }),
      'UA-05': oblast('Vinnytsia Oblast', { population: 'medium' }),
    },
    cities: {
      kyiv: city('Kyiv', '🌻', 'Capital region', 'UA-30', 0.65, 0.48, 'large', [2950000, 3500000], 3600),
      lviv: city('Lviv', '🦁', 'Major metro', 'UA-46', 0.58, 0.44, 'medium', [720000, 900000], 3000),
      kharkiv: city('Kharkiv', '🏭', 'Major metro', 'UA-63', 0.5, 0.36, 'large', [1400000, 1700000], 2400),
      odesa: city('Odesa', '⚓', 'Coastal metro', 'UA-51', 0.55, 0.4, 'large', [1000000, 1200000], 2400),
      dnipro: city('Dnipro', '🌉', 'Major metro', 'UA-12', 0.52, 0.38, 'large', [960000, 1300000], 2400),
      zaporizhzhia: city('Zaporizhzhia', '⚡', 'Major metro', 'UA-23', 0.45, 0.32, 'medium', [700000, 750000], 2000),
      vinnytsia: city('Vinnytsia', '⛲', 'Mid-size city', 'UA-05', 0.48, 0.36, 'medium', [370000, 400000], 1800),
      yavoriv: city('Yavoriv, Lviv Oblast', '🪖', 'Rural', 'UA-46', 0.42, 0.32, 'small', [13000, 13000], 0),
    },
    hometowns: ['kyiv', 'kyiv', 'kyiv', 'kharkiv', 'kharkiv', 'odesa', 'odesa', 'dnipro', 'dnipro', 'lviv', 'lviv', 'zaporizhzhia', 'vinnytsia', 'yavoriv'],
    population: { 'UA-30': 3.0e6, 'UA-46': 2.5e6, 'UA-63': 2.6e6, 'UA-51': 2.4e6, 'UA-12': 3.1e6, 'UA-23': 1.6e6, 'UA-05': 1.5e6 },
  },
  offices: {
    ua_councillor: { country: 'UA', name: 'Deputy of the Oblast Council', icon: '🏛️', level: 3, term: 5, termLimit: 0, salary: ppp(60000), minAge: 18, residency: 0, cost: ppp(100000), fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    ua_council_head: { country: 'UA', name: 'Head of the Oblast Council', icon: '⭐', level: 4, term: 5, termLimit: 0, salary: ppp(400000), minAge: 18, residency: 0, cost: ppp(300000), requires: ['ua_councillor'], leader: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    ua_mp: { country: 'UA', name: 'People\'s Deputy of Ukraine', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: ppp(480000), minAge: 21, residency: 5, cost: ppp(2000000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    ua_president: { country: 'UA', name: 'President of Ukraine', icon: '🇺🇦', level: 5, term: 5, termLimit: 2, salary: ppp(400000), minAge: 35, residency: 10, cost: ppp(150000000), statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // Juries (two judges and three jurors) sit only on charges carrying a life sentence, at the accused's request.
    JUSTICE: { trial: 'bench', sentence: 0.9, jail: (c) => `SIZO (pre-trial detention centre), ${town(c)}`, prison: 'a penal colony (State Criminal-Executive Service)', legalAid: 'a free legal aid lawyer (Coordination Centre for Legal Aid Provision)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Bankruptcy of an individual (Code on Bankruptcy Procedures, 2019)', wait: 5 }, plan: { name: 'Debt restructuring plan', years: 5, wait: 2 }, homestead: 0, wildcard: ppp(50000), creditYears: 5 },
    // 0% for spouses, children and parents; 5% for others (18% for non-residents), plus the military levy.
    INHERITANCE: { name: 'Inheritance tax (0% within the immediate family)', exemption: Infinity, brackets: [[Infinity, 0]] },
    // Approximation: since 2023, up to 70% of the former wage at first, then falling; capped near the minimum wage.
    UNEMPLOYMENT: { name: 'Unemployment benefit (State Employment Service)', rate: 0.5, cap: ppp(96000), years: 0.5 },
    SEVERANCE: { perYear: 0, base: 1 / 12 },
    DISABILITY: { name: 'Disability pension (Pension Fund of Ukraine)', rate: 0.4, floor: ppp(28300), cap: ppp(200000), minYears: 3, odds: 0.6, stages: ['Expert team for assessing daily functioning (MSEC until 2025)', 'Appeal to the oblast expert team', 'Administrative court'] },
    SELF_EMPLOYED: { name: 'FOP single tax (group 3, 5%) and the unified social contribution', rate: 0.05, cap: ppp(8000000) },
    CREDIT: { name: 'credit history (Ukrainian Bureau of Credit Histories, UBKI)' },
    SMALL_BIZ_LOAN: 'Affordable Loans 5-7-9% (state programme)',
    VETERANS: { orgs: ['Ukrainian Veterans Fund', 'Veteran Hub'], care: 'the Ministry of Veterans Affairs' },
    STOCK_INDEX: 'PFTS index',
    MORTGAGES: {
      closing: 0.04, stress: 0.04,
      products: {
        eoselia: { name: 'eOselia state-backed mortgage (3–7%)', years: 20, rateAdj: -0.02, minDown: 0.2, minScore: 600, maxDti: 0.4 },
        bank: { name: 'Bank mortgage (floating rate)', years: 15, rateAdj: 0.06, minDown: 0.3, minScore: 620, maxDti: 0.4, arm: true, reset: 1 },
      },
    },
    UNIONS: { police: null, fire: 'Trade Union of Civil Protection Workers', ems: 'Trade Union of Health Workers of Ukraine', health: 'Trade Union of Health Workers of Ukraine', education: 'Trade Union of Education and Science Workers of Ukraine', public: 'Federation of Trade Unions of Ukraine (FPU)', prisons: null, transport: 'Free Trade Union of Railway Workers of Ukraine', rail: 'Trade Union of Railway Workers and Transport Builders', aviation: 'Federation of Trade Unions of Ukraine (aviation)', pilots: 'Ukrainian Pilots\' Union', trades: 'Trade Union of Construction Workers', industry: 'Metallurgists and Miners\' Union of Ukraine', retail: 'Federation of Trade Unions of Ukraine', hospitality: 'Federation of Trade Unions of Ukraine', services: 'Confederation of Free Trade Unions (KVPU)', media: 'Independent Media Trade Union of Ukraine', tech: null, arts: 'Trade Union of Culture Workers', postal: 'Trade Union of Communications Workers' },
    CADETS: { jrotc: 'a military lyceum (Ivan Bohun Military Lyceum)', seaCadets: null },
    FOREIGN_SERVICE_EXAM: 'the Ministry of Foreign Affairs competition (Diplomatic Academy of Ukraine)',
    PROSECUTORS: ['Office of the Prosecutor General', 'Free Legal Aid Centre', 'Probation Centre'],
    VOLUNTEER_SERVICES: { fire: 'Local fire protection volunteer teams (hromada)', police: 'Voluntary formations of territorial communities', sar: 'Ukrainian Red Cross rescue teams', ambulance: 'Hospitallers volunteer medical battalion', wildland: null, auxiliary: null, cap: null, cert: 'Civil protection volunteers', redcross: 'Ukrainian Red Cross Society', skiPatrol: null, mrc: null },
    VOLUNTEER_PARENTS: {
      fire: { name: 'the {area} hromada fire team', level: 'municipal', funds: 0.6, grant: 'a DSNS equipment grant' },
      police: { name: 'the National Police', level: 'national', funds: 0.5, grant: null },
    },
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'Non-state pension fund (occupational)', roth: { name: 'Brokerage account (war bonds, OVDP)', limit: ppp(1000000) }, traditional: { name: 'Non-state pension fund (personal, tax credit)', limit: ppp(50000), share: 0.18 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'National Multi-Subject Test (NMT)', prep: { name: 'tutoring with a repetytor', cost: ppp(20000) }, weight: 0.9 },
    AVIATION_AUTHORITY: 'State Aviation Service of Ukraine',
    COUNTY: 'Hromada',
    LONG_TERM_CARE: { name: 'family care and state boarding homes (internaty)', covers: 0.2, safetyNet: 'the hromada social protection department' },
    WORKPLACE: { equality: 'the Ombudsman (Verkhovna Rada Commissioner for Human Rights)', reservist: 'job protection for the mobilised (Labour Code, art. 119)', labourBoard: 'the State Labour Service' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'Motorola radio + body camera', 'Patrol sedan': 'Patrol Police Toyota Prius', 'Police SUV': 'Mitsubishi L200 pickup', 'Pumper engine': 'AC-40 fire engine', '100-ft aerial ladder truck': 'Turntable ladder (AL-30)',
      HMMWV: 'HMMWV', JLTV: 'Kozak-2', 'M2 Bradley': 'M2A2 Bradley', Stryker: 'BTR-4 Bucephalus', 'M1A2 Abrams': 'T-64BV', 'F-16': 'F-16AM', 'F-35A': 'Su-27', 'C-130J': 'An-26', 'MH-60R Seahawk': 'Mi-8', 'F/A-18E/F Super Hornet': 'MiG-29',
    },
    LOCAL_ENTITIES: { sole: 'FOP (fizychna osoba-pidpryiemets)', llc: 'TOV (limited liability company)', ccorp: 'AT (joint-stock company)' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Director General (heneralnyi dyrektor)', 'Vice President': 'Deputy Director General', 'Store Manager': 'Store director' },

    /* Schools and credentials */
    EDUCATION: {
      // State-funded "budget" places go to the best NMT scores; everyone else pays a contract fee.
      tuition: { community: ppp(15000), technical: ppp(30000), online: ppp(20000), state: ppp(40000), private: ppp(80000), elite: ppp(60000) },
      loans: undefined,
      schools: { community: 'fakhovyi koledzh (professional college)', technical: 'Igor Sikorsky Kyiv Polytechnic Institute', online: 'distance learning', state: 'Taras Shevchenko National University of Kyiv', private: 'Ukrainian Catholic University', elite: 'National University of Kyiv-Mohyla Academy', academy: 'the Hetman Petro Sahaidachnyi National Army Academy, Lviv' },
      words: { 'High School': 'Lyceum', 'high-school diploma': 'certificate of complete general secondary education (atestat)', 'high school': 'lyceum', GED: 'atestat (external study)' },
      licenses: {
        'State Bar License': 'Advocate\'s certificate (Ukrainian National Bar Association)', 'Medical License (MD)': 'Licence to practise (internatura and the KROK exams)', 'Board Certification': 'Specialist category (likar-spetsialist)', 'Certified Public Accountant (CPA)': 'Auditor (Audit Chamber of Ukraine)',
        'Peace Officer (POST Basic Academy)': 'Police initial professional training', 'Registered Nurse (RN)': 'Nurse (medical college diploma)', 'Commercial Driver License (Class A)': 'Driving licence category CE', 'Commercial Driver License (Class B)': 'Driving licence category C',
        'Driver\'s License (Class D)': 'Driving licence category B', 'Learner\'s Permit': 'Driving school course', 'Professional Engineer (PE)': 'Certified engineer (atestovanyi inzhener)', 'EMT (NREMT)': 'Emergency medical technician', 'Paramedic (NRP)': 'Paramedic', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacist (provizor)',
      },
    },
    SHORT_CYCLE: 'Fakhovyi molodshyi bakalavr (junior bachelor)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Driving licence category B', 'Heavy goods vehicle licence (articulated)': 'Driving licence category CE', 'Heavy goods vehicle licence (rigid)': 'Driving licence category C', 'Bus & coach licence': 'Driving licence category D', 'Security licence': 'Security guard certificate', 'Construction site safety card': 'Labour safety certificate', 'Learner licence': 'Driving school course' },
    PROFESSIONAL_DEGREES: { jd: 'Master of Laws + the advocacy qualification exam', md: 'Master of Medicine (six years) + internatura' },
    UNDERGRAD_ENTRY: { jd: 4, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Vocational lyceum (profesiinyi litsei)', years: 3, pay: ppp(30000), exam: 'Qualification exam (worker\'s grade)' },
    PROFESSION_TITLES: {
      medical: { resident: 'Likar-intern', chiefResident: 'Likar-intern (final year)', attending: 'Likar-spetsialist', senior: 'Likar of the highest category', renowned: 'Professor (head of a clinic)', head: 'Head of department (zaviduvach viddilennia)', chief: 'Medical director (holovnyi likar)' },
      law: { clerk: 'Advocate\'s assistant', associate: 'Advocate (associate)', senior: 'Senior associate', counsel: 'Counsel', partner: 'Partner', seniorPartner: 'Senior partner', managingPartner: 'Managing partner' },
      university: { adjunct: 'Lecturer (part-time)', assistant: 'Dotsent', associate: 'Dotsent (Candidate of Sciences)', professor: 'Profesor', distinguished: 'Profesor (Academician of the NAS)', chair: 'Head of the kafedra', dean: 'Dean', provost: 'Vice-Rector', president: 'Rector' },
      college: { lecturer: 'Vykladach (lecturer)', visiting: 'Visiting lecturer', assistant: 'Starshyi vykladach (senior lecturer)', associate: 'Dotsent', professor: 'Profesor', endowed: 'Profesor (named chair)', university: 'Profesor (Academician of the NAS)', chair: 'Head of the kafedra', dean: 'Dean', provost: 'Vice-Rector' },
    },
    MEDICAL_SYSTEMS: { foundation: 0, foundationTitle: null, allocation: { name: 'the KROK exams and the internatura allocation', kind: 'ranking', comp: 0.7 }, training: 1.2 },
    LAW_SYSTEMS: { split: false, silk: null, training: 'two years\' practice, the qualification exam and a six-month advocacy internship' },
    ACADEMIC_SYSTEMS: { review: 'the dotsent title (Ministry of Education attestation)', clock: 5, permanent: 'on a fixed-term contract renewed by competition' },

    /* Moving here */
    WORKING_HOLIDAY: null,
    IMMIGRATION: {
      visas: {
        work: { name: 'Work permit (State Employment Service) and temporary residence', odds: 0.5, years: 3, degree: true, fee: ppp(4000) },
        transfer: { name: 'Work permit (intra-corporate transferee)', odds: 0.7, years: 3, fee: ppp(4000) },
        student: { name: 'Student visa (type D) and temporary residence', odds: 0.8, years: 4, postStudy: 0, fee: ppp(1000) },
        family: { name: 'Temporary residence (spouse of a citizen)', odds: 0.8, years: 2, fee: ppp(1000) },
      },
      pr: { name: 'Immigration permit and permanent residence card', years: 2, fee: ppp(1000) },
      // Since 2025 Ukrainians may hold the citizenship of countries on the government's list (not Russia).
      nat: { years: 5, married: 2, needsPR: true, fromArrival: false, prMin: 0, fee: ppp(500) },
      dualIn: true, dualOut: true, birthright: false, prLapse: 5,
      intlTuition: { mult: 1.3 },
    },
    ASYLUM: { name: 'Refugee status or complementary protection (State Migration Service)', odds: 0.15, decision: 1, workAfter: 1, prYears: 0, support: 0 },
    LICENCE_EXCHANGE: [],
    OVERSTAY_BAN: 3,
    BIRTH_REGISTRATION: { name: 'Registration of birth at a Ukrainian consulate', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Temporary residence (parent of a citizen)', needs: 'citizen', odds: 0.6, wait: 1, fee: ppp(1000) },
    DIASPORA: { share: 0.01, from: [['vietnamese', 1], ['IN', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `${p} Oblast Council`.replace('Oblast Oblast', 'Oblast'), seats: 64, presiding: 'Head of the Oblast Council', office: 'ua_councillor', exec: 'Head of the Oblast Council', execOffice: 'ua_council_head', veto: false },
      lower: { name: 'Verkhovna Rada', seats: 450, presiding: 'Chairman of the Verkhovna Rada', office: 'ua_mp' },
      exec: 'President of Ukraine', execOffice: 'ua_president', veto: true,
    },
    PARTY_NAMES: { labor: 'Batkivshchyna', business: 'Servant of the People' },
    CORPORATE_RATE: 0.18,
    HEALTH_SYSTEMS: { wait: 6, waitName: 'hospital queue', private: { name: 'Private medical insurance (DMS)', premium: ppp(15000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'fire', 'prisons'], association: [] },
    AGENCIES: {
      fbi: { name: 'State Bureau of Investigation (DBR)', employers: ['DBR — Kyiv', 'DBR — Lviv'], titles: { trainee: 'Investigator (probation)', agent: 'Investigator (slidchyi)', senior: 'Senior investigator', bau: 'Forensic psychologist', ssa: 'Head of an investigations unit', asac: 'Head of a territorial directorate', sac: 'Director of the State Bureau of Investigation' } },
      usss: { name: 'State Protection Department (UDO)', employers: ['UDO — Kyiv'] },
      borderPatrol: { name: 'State Border Guard Service', employers: ['Shehyni border crossing (Lviv detachment)', 'Chop border detachment'] },
      tsa: null,
      postal: { name: 'Ukrposhta', employers: ['Ukrposhta — post office'] },
      benefitsClaims: { name: 'Pension Fund of Ukraine', employers: ['Pension Fund — service centre'] },
      caseOfficer: { name: 'Foreign Intelligence Service of Ukraine (SZRU)', employers: ['SZRU — Kyiv'] },
      sigint: { name: 'Defence Intelligence of Ukraine (HUR)', employers: ['HUR — Kyiv'] },
      intelligence: { name: 'Security Service of Ukraine (SBU)', employers: ['SBU — Kyiv'] },
      meteorology: { name: 'Ukrainian Hydrometeorological Centre', employers: ['Hydrometeorological Centre — Kyiv'] },
      regulatory: { name: 'Financial Regulation (National Bank of Ukraine · NSSMC)', employers: ['National Bank of Ukraine', 'National Securities and Stock Market Commission'] },
      foreignService: { name: 'Ministry of Foreign Affairs of Ukraine', employers: ['MFA — Kyiv'] },
      parkService: { name: 'National nature park ranger', employers: ['Carpathian National Nature Park', 'Synevyr National Nature Park'] },
      airTrafficControl: { name: 'UkSATSE (air traffic services)', employers: ['UkSATSE — Kyiv ACC'] },
      nationalLab: { name: 'National Academy of Sciences of Ukraine', employers: ['Paton Electric Welding Institute', 'Kharkiv Institute of Physics and Technology'] },
      oig: { name: 'Accounting Chamber of Ukraine', employers: ['Accounting Chamber — Kyiv'] },
      federalPrisons: { name: 'State Criminal-Executive Service', employers: ['Lukianivka SIZO, Kyiv', 'A penal colony'] },
      gendarmerie: { name: 'National Guard of Ukraine (NGU)', employers: ['NGU brigade'], titles: { gendarme: 'Soldat', corporal: 'Starshyi soldat', sergeant: 'Serzhant', adjutant: 'Shtab-serzhant', lieutenant: 'Leitenant', captain: 'Kapitan', major: 'Maior', ltColonel: 'Pidpolkovnyk', colonel: 'Polkovnyk', general: 'Brygadnyi general' }, fromYear: 2014 },
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      police: null, jail: null, transitPolice: null, stateFire: null, gameWarden: null,
      education: { name: 'Public schools (hromada)', employer: (c) => `lyceum in ${town(c)} (hromada)`, titles: { sub: 'Teacher (no category)', teacher: 'Teacher (second category)', senior: 'Teacher (highest category)', coach: 'Methodologist', specialist: 'Teacher-methodologist', chair: 'Head of the subject methodological association', ap: 'Deputy director', principal: 'School director', director: 'Head of the hromada education department', assistantSuper: 'Head of the oblast education department', ...cmd('superintendent', ['Deputy Minister of Education and Science'], 'Head of the State Service of Education Quality') } },
      municipalAdmin: { name: 'City Council', employer: (c) => `${town(c)} City Council (executive committee)`, titles: { clerk: 'Specialist', deputyClerk: 'Leading specialist', cityClerk: 'Secretary of the City Council', analyst: 'Chief specialist', seniorAnalyst: 'Head of sector', financeDirector: 'Head of the finance department', manager: 'Head of department', acm: 'Deputy mayor', ...cmd('cityManager', ['First deputy mayor'], 'Mayor (miskyi holova)') } },
      prosecution: { name: 'Prosecutor\'s Office', employer: (c) => `District Prosecutor's Office, ${town(c)}`, titles: { clerk: 'Prosecutor\'s assistant', ada: 'District prosecutor', senior: 'Oblast prosecutor', trial: 'Head of a district prosecutor\'s office', chiefDeputy: 'Deputy Prosecutor General', ...cmd('first', ['First Deputy Prosecutor General'], 'Prosecutor General of Ukraine') } },
      revenue: { name: 'State Tax Service', employer: (c, s, sn) => `State Tax Service — ${sn}`, titles: { agent: 'Tax inspector', auditor: 'Tax auditor', senior: 'Chief tax inspector', fraud: 'Economic Security Bureau detective', supervisor: 'Head of division', commissioner: 'Head of the oblast tax directorate' } },
      probation: { name: 'Probation Centre', employer: (c) => `Probation Centre — ${town(c)} sector`, titles: { trainee: 'Probation officer (trainee)', officer: 'Probation officer', senior: 'Senior probation officer', specialized: 'Juvenile probation officer', supervisor: 'Head of sector', chief: 'Director of the Probation Centre' } },
      statePolice: {
        name: 'National Police of Ukraine', employer: (c, s, sn) => `Main Directorate of the National Police in ${sn}`,
        titles: { cadet: 'Police cadet', trooper: 'Ryadovyi politsii (patrol officer)', senior: 'Serzhant politsii', investigator: 'Leitenant politsii (investigator)', majorCrimes: 'Starshyi leitenant politsii (criminal police)', detSergeant: 'Kapitan politsii (investigator)', detLieutenant: 'Maior politsii (head of an investigations unit)', detCaptain: 'Pidpolkovnyk politsii (head of investigations)', sergeant: 'Starshyi serzhant politsii', lieutenant: 'Leitenant politsii', captain: 'Kapitan politsii', major: 'Maior politsii', ...cmd('superintendent', ['Pidpolkovnyk politsii (district chief)', 'Polkovnyk politsii (oblast chief)', 'General of Police (3rd rank)', 'General of Police (2nd rank)'], 'Head of the National Police (General of Police, 1st rank)') },
      },
      corrections: { name: 'State Criminal-Executive Service', employer: (c) => `SIZO, ${town(c)}` },
      fire: {
        name: 'State Emergency Service of Ukraine (DSNS)', employer: (c) => `DSNS state fire and rescue unit, ${town(c)}`,
        titles: { recruit: 'Rescuer (cadet)', firefighter: 'Firefighter-rescuer', engineer: 'Fire engine driver', inspector: 'State fire safety inspector', investigator: 'Fire investigator (DSNS)', lieutenant: 'Watch commander (leitenant)', captain: 'Head of a fire station (kapitan)', battalion: 'Head of a district DSNS unit (maior)', deputyChief: 'Deputy head of the oblast DSNS (polkovnyk)', ...cmd('chief', ['Head of the oblast DSNS directorate'], 'Head of the State Emergency Service of Ukraine') },
      },
      ems: {
        name: 'Emergency medical service (ekstrena medychna dopomoha)', employer: (c, s, sn) => `Oblast Centre for Emergency Medical Care — ${sn}`,
        titles: { emt: 'Emergency medical technician', paramedic: 'Paramedic', criticalCare: 'Emergency physician', flight: 'Medical evacuation crew', fto: 'Training centre instructor', supervisor: 'Senior dispatcher', captain: 'Head of a substation', deputy: 'Deputy director of the emergency centre', ...cmd('chief', ['Director of the Oblast Emergency Medical Centre'], 'Director of Emergency Care, Ministry of Health') },
      },
      dispatch: { name: '112 / 103 dispatch centre', employer: (c, s, sn) => `Emergency dispatch centre — ${sn}`, titles: { trainee: 'Call handler (trainee)', telecommunicator: 'Call handler', senior: 'Senior dispatcher', training: 'Trainer', supervisor: 'Shift supervisor', ...cmd('director', ['Head of the dispatch centre'], 'Director of the 112 system') } },
      forester: { name: 'Forests of Ukraine (state forestry)', employer: (c, s, sn) => `Forests of Ukraine — ${sn} branch` },
    }),
    NATIONAL_SERVICES: ['police', 'fire'],
    POLICE_UNITS: { k9: 'Cynology unit', swat: 'KORD (Rapid Operational Response Unit)', traffic: 'Patrol Police', narcotics: 'Drug Crime Department', gang: 'Department for Combating Organised Crime', negotiator: 'Police negotiator', sro: 'Community police officer (dilnychnyi)', instructor: 'National Academy of Internal Affairs', ia: 'Internal Security Department', protection: 'State Protection Department' },
    POLICE_BUREAUS: { homicide: 'Criminal police (crimes against life)', svu: 'Juvenile and domestic violence unit', property: 'Property crime unit', robbery: 'Robbery unit', cyber: 'Cyber Police Department' },
    VOLUNTEER_MEDAL: 'Badge of the State Emergency Service',

    /* The Armed Forces of Ukraine (ZSU) */
    FORCES: {
      pay: 0.5, exposure: 1,
      // Under martial law (since 24 February 2022) men aged 25 to 60 can be mobilised (27 until April 2024).
      conscription: { kind: 'universal', age: 25, months: 18, genders: ['male'], branches: ['army'], name: 'Mobilisation (martial law)', text: 'Under martial law men aged 25 to 60 can be mobilised; conscription of 18- to 24-year-olds is suspended, but many volunteer.' },
      branches: {
        army: { name: 'Ukrainian Ground Forces', icon: '🇺🇦', motto: 'Glory to Ukraine', basic: 'basic combined-arms training at a training centre', officerSchool: 'the Hetman Petro Sahaidachnyi National Army Academy, Lviv', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        navy: { name: 'Ukrainian Navy', icon: '⚓', motto: 'Glory to Ukraine', basic: 'naval basic training, Odesa', officerSchool: 'the Naval Institute of the Odesa Maritime Academy',
          enlisted: ['Matros', 'Starshyi matros', 'Molodshyi starshyna', 'Starshyna', 'Holovnyi starshyna', 'Holovnyi korabelnyi starshyna', 'Shtab-starshyna', 'Maister-starshyna', 'Holovnyi maister-starshyna'],
          officer: ['Leitenant', 'Starshyi leitenant', 'Kapitan-leitenant', 'Kapitan 3-ho ranhu', 'Kapitan 2-ho ranhu', 'Kapitan 1-ho ranhu', 'Komodor', 'Kontr-admiral', 'Vitse-admiral', 'Admiral'] },
        airforce: { name: 'Ukrainian Air Force', icon: '✈️', motto: 'Glory to Ukraine', basic: 'basic training at an air base', officerSchool: 'the Ivan Kozhedub Kharkiv National Air Force University', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        guard: { name: 'Territorial Defence Forces', icon: '🛡️', motto: 'Glory to Ukraine', basic: 'territorial defence basic training', officerSchool: 'the Hetman Petro Sahaidachnyi National Army Academy, Lviv', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['yavoriv', 'International Peacekeeping and Security Centre, Yavoriv'], ['kyiv', 'Kyiv garrison'], ['kharkiv', 'Kharkiv front-line garrison'], ['zaporizhzhia', 'Zaporizhzhia front-line garrison'], ['dnipro', 'Dnipro garrison']],
        navy: [['odesa', 'Odesa naval base']],
        airforce: [['vinnytsia', 'Air Force Command, Vinnytsia'], ['lviv', 'Lviv air base'], ['odesa', 'Odesa air base']],
      },
      overseas: { army: [], navy: [], airforce: [] },
    },
    MIL_SPECIAL: {
      drill: { names: 'Basic training instructor' },
      recruiter: { names: 'Recruiting officer (territorial recruitment centre, TCC)' },
      honorGuard: { names: 'Separate Presidential Brigade (honour guard)', desc: 'State ceremonies in Kyiv and the Independence Day parade.' },
      rotc: { names: 'Instructor, military department of a university' },
      joint: { names: 'Staff officer, General Staff of the Armed Forces' },
      fellow: { names: 'Student, National Defence University of Ukraine' },
      commissioning: 'the officer course for sergeants',
      chiefs: { army: 'Commander of the Ground Forces', navy: 'Commander of the Navy', airforce: 'Commander of the Air Force' },
      chairman: 'Commander-in-Chief of the Armed Forces of Ukraine',
    },
    PME: { enlisted: ['Junior sergeant course', 'Sergeant course', 'Senior sergeant course', 'Master sergeant course', 'Chief master sergeant course'], officer: ['Tactical-level course', 'Operational-tactical level (National Defence University)', 'Strategic level (National Defence University)'] },
    QUALS: { airborne: 'Parachute course (Air Assault Forces)', rangerSchool: 'SSO selection', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance course', combatDiver: 'Combat diver course (73rd Naval Centre)', dli: 'Language course', instructor: 'Instructors\' course', sere: 'Survival and evasion course' },
    SOF: {
      ranger: sf('Special Operations Forces of Ukraine (SSO)', 'the SSO selection', '3rd Special Purpose Regiment, Kropyvnytskyi', 'SSO badge', 'Raids, reconnaissance and sabotage behind the lines.', ['a raid behind the lines', 'a drone-guided strike on a depot']),
      seal: sf('73rd Naval Special Operations Centre', 'the naval special operations selection', '73rd Naval Centre, Ochakiv', 'combat diver badge', 'Naval raids and combat divers.', ['a night raid on the Kinburn Spit', 'a sea-drone mission in the Black Sea']),
    },
    MIL_UNITS: { ground: ['3rd Separate Assault Brigade', '47th Mechanised Brigade', '72nd Mechanised Brigade', '93rd Mechanised Brigade', '80th Air Assault Brigade'], naval: ['the Hetman Ivan Mazepa corvette', 'a Gyurza-M gunboat', 'a sea-drone unit'], air: ['204th Tactical Aviation Brigade', '299th Tactical Aviation Brigade', '456th Transport Aviation Brigade'] },
    MIL_SUMMARY: 'a disciplinary hearing before your commander (Disciplinary Statute of the Armed Forces)',
    SERVICE_TERMS: { maxYears: { enlisted: 40, officer: 40 }, ages: { enlisted: 60, officer: 60, flag: 65 }, join: { enlisted: [18, 60], officer: [18, 40] }, name: 'contract' },
    MILITARY_JUSTICE: { code: 'the Criminal Code (military crimes)', court: 'a general court (no separate military courts since 2010)', prison: 'a disciplinary battalion', counsel: 'defence counsel (advocate)' },
    VETTING: { form: 'access to state secrets (SBU)', publicTrust: 'For official use', secret: 'Secret', topSecret: 'Top secret' },
    CAMPUS: { army: 'Military department (university)', navy: null, airforce: null, obligation: false },
    ACADEMY_NAMES: { army: 'the Hetman Petro Sahaidachnyi National Army Academy', navy: 'the Naval Institute, Odesa', airforce: 'the Ivan Kozhedub Kharkiv National Air Force University' },
    THEATERS: [
      { id: 'invasion', name: 'the war against Russia\'s invasion', adversary: 'Russia', intensity: 4, home: 0.6, weight: 100 },
    ],
    WAR_START_CHANCE: 0.02,
    COMBAT_TEMPO: 1,
    MIL_PENSIONS: { name: 'Military pension (Pension Fund, Ministry of Defence rules)', rate: 0.03, cap: 0.7, vest: 20, immediate: { enlisted: 25, officer: 25 }, deferredAge: 60 },
    MEDALS: {
      moh: { name: 'Hero of Ukraine (Order of the Golden Star)', ribbon: R('#0057b7', '#ffd700', '#0057b7') }, serviceCross: { name: 'Order of Bohdan Khmelnytsky' }, silverStar: { name: 'Order "For Courage"' },
      dsm: { name: 'Order of Danylo Halytsky' }, legionOfMerit: { name: 'Medal "For Military Service to Ukraine"' }, bronzeStar: { name: 'Medal "Defender of the Fatherland"' }, purpleHeart: null,
      msm: { name: 'Medal "For Impeccable Service"' }, commendation: { name: 'Commander-in-Chief\'s commendation' }, achievement: { name: 'Commander\'s commendation' },
      combatAction: null, goodConduct: { name: 'Ministry of Defence long-service medal' }, humanitarian: null, expeditionary: { name: 'Medal "For Participation in Peacekeeping Operations"' }, ndsm: null,
    },
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'meritIII', name: 'Order of Merit (3rd class)', min: 50, ribbon: R('#0057b7', '#ffd700', '#0057b7') },
        { id: 'meritII', name: 'Order of Merit (2nd class)', min: 100, ribbon: R('#0057b7', '#ffd700', '#0057b7') },
        { id: 'meritI', name: 'Order of Merit (1st class)', min: 150, ribbon: R('#0057b7', '#ffd700', '#0057b7') },
        { id: 'yaroslavV', name: 'Order of Prince Yaroslav the Wise (5th class)', min: 210, ribbon: R('#0057b7', '#ffd700') },
        { id: 'hero', name: 'Hero of Ukraine (Order of the State)', min: 280, ribbon: R('#0057b7', '#ffd700', '#0057b7') },
      ],
    },
    PARDON: 'the President of Ukraine',
    BENCHES: {
      route: 'career', appointedBy: 'the President, on the High Council of Justice\'s submission', retire: 65,
      school: { name: 'the special training at the National School of Judges of Ukraine', exam: 'the qualification exam (High Qualification Commission of Judges)', years: 1, maxAge: 65, practiceInstead: 5, minSmarts: 60 },
      lay: { id: 'zasidatel', name: 'Narodnyi zasidatel (people\'s assessor)', icon: '🧑‍⚖️', allowance: ppp(5000), minAge: 30, maxAge: 65, noLaw: true, desc: 'Lay assessors sit with a judge in serious criminal cases, chosen from lists approved by the local council.' },
      ladder: [
        { id: 'local', name: 'Judge of a local general court', icon: '⚖️', salary: ppp(1200000), entry: true },
        { id: 'appeal', name: 'Judge of the Court of Appeal', icon: '🔨', salary: ppp(1600000), after: 3 },
        { id: 'hacc', name: 'Judge of the High Anti-Corruption Court', icon: '📜', salary: ppp(1900000), after: 5 },
        { id: 'supreme', name: 'Judge of the Supreme Court', icon: '🏛️', salary: ppp(2600000), after: 5 },
      ],
    },
  },
};
