/**
 * Bangladesh, built on the Philippines: a unitary parliamentary republic
 * under the 1972 constitution, a single-chamber Jatiya Sangsad (300 seats
 * elected and 50 reserved for women), eight divisions and 64 districts under
 * deputy commissioners, one national Bangladesh Police and a national Fire
 * Service and Civil Defence, a volunteer army famous for UN peacekeeping, a
 * very large informal economy (the garment factories aside), and the Universal
 * Pension Scheme of 2023 for those outside government service.
 *
 * Amounts are taka converted at about ৳35 per US$ at PPP (approximation for
 * 2025), 2024–25 rates. Earlier Bangladesh (Bengal in British India, East
 * Pakistan 1947–71, the Liberation War, Mujib, the coups of 1975, Zia, Ershad,
 * the return of democracy in 1991, the July uprising of 2024) is in
 * world/Eras.js and the episode files.
 */

const BDT = 35;
const ppp = (local) => Math.round(local / BDT);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Garment-sector minimum wage from December 2023: ৳12,500 a month.
const MIN_MONTH = 12500;
const prov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.005, salesTax: 0.15, rightToWork: false, cannabis: false, dui: { fineMult: 1, suspendYears: 1 }, minWage: ppp(MIN_MONTH * 12 / 2300), population: 'mega', disasters: { flood: 0.1, hurricane: 0.04 }, ...extra });
const city = (name, icon, type, state, size, pop, col, market, transit, fare) => ({ name, icon, type, state, col, market, locality: 0.12, transit, fare: ppp(fare), walkable: type !== 'Rural', size, population: pop });
// Approximation: the Bangladesh Army's soldiers' and JCOs' ranks took their present names (Sainik, Corporal, Sergeant,
// Warrant Officer) around 1999; earlier years read the old Sepoy–Subedar Major names (world/Eras.js).
const ENLISTED = ['Sainik (Soldier)', 'Lance Corporal', 'Corporal', 'Sergeant', 'Warrant Officer', 'Senior Warrant Officer', 'Master Warrant Officer', 'Honorary Lieutenant', 'Honorary Captain'];
const OFFICERS = ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General', 'Lieutenant General', 'General'];
const NAVY_ENLISTED = ['Sailor', 'Able Seaman', 'Leading Seaman', 'Petty Officer', 'Chief Petty Officer', 'Senior Chief Petty Officer', 'Master Chief Petty Officer', 'Honorary Sub-Lieutenant', 'Honorary Lieutenant'];
const NAVY_OFFICERS = ['Midshipman', 'Sub-Lieutenant', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Commodore', 'Rear Admiral', 'Vice Admiral', 'Admiral'];
const AIR_ENLISTED = ['Aircraftman', 'Leading Aircraftman', 'Corporal', 'Sergeant', 'Warrant Officer', 'Senior Warrant Officer', 'Master Warrant Officer', 'Honorary Flying Officer', 'Honorary Flight Lieutenant'];
const AIR_OFFICERS = ['Pilot Officer', 'Flying Officer', 'Flight Lieutenant', 'Squadron Leader', 'Wing Commander', 'Group Captain', 'Air Commodore', 'Air Vice Marshal', 'Air Marshal', 'Air Chief Marshal'];
const town = (c) => c.split(',')[0];
const only = (mine) => (b) => ({ ...Object.fromEntries(Object.keys(b ?? {}).map((k) => [k, null])), ...mine });

export const BD = {
  id: 'BD',
  basedOn: 'PH',
  groups: ['COMMON_LAW'],
  agreements: [],
  licenceExchange: [],
  peers: [],
  religion: { sunni: 91, hindu: 7.9, buddhist: 0.6, catholic: 0.3, none: 0.2 },
  farm: { price: 40000, unit: 'acre', plots: [0.5, 1, 2, 5, 10], prod: 0.5, grass: 0.5, drought: 0.8, flood: 2, crops: ['rice', 'potatoes', 'wheat', 'vegetables', 'orchard', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Bangladesh',
    flag: '🇧🇩',
    demonym: 'Bangladeshi',
    capital: 'Dhaka',
    currency: { code: 'BDT', symbol: '৳', perUsd: BDT },
    languages: ['Bengali'],
    emergency: '999',
    retirementAge: 59,
    informality: 0.85,
    tax: {
      // Income tax, 2024–25: nothing on the first ৳350,000; then 5%, 10%, 15%, 20%, 25% and 30% above ৳3.85 million.
      allowance: ppp(350000),
      brackets: [[ppp(100000), 0.05], [ppp(400000), 0.1], [ppp(500000), 0.15], [ppp(500000), 0.2], [ppp(2000000), 0.25], [Infinity, 0.3]],
      contributions: [],
      label: 'National Board of Revenue (NBR)',
    },
    // The Universal Pension Scheme (August 2023): voluntary monthly contributions (Probash, Pragati, Surokkha, Samata),
    // matched by the state for the poorest; a pension from 60 after at least ten years.
    pension: { kind: 'account', name: 'Universal Pension Scheme', rate: 0.05, growth: 0.05, cap: ppp(60000 * 12), annuity: 15, flat: 0, ages: [60, 60] },
    employerSuper: 0,
    health: { name: 'government hospitals and upazila health complexes', short: 'public hospitals', deductible: 0, coinsurance: 0.6, oopMax: ppp(300000) },
    childBenefit: { amount: 0, phaseOutFrom: Infinity, name: 'no child benefit (school stipends for primary pupils)' },
    terms: {
      'Federal government': 'Government of Bangladesh', 'State government': 'Deputy Commissioner\'s office', 'Federal income tax': 'Income tax', 'State income tax': 'Income tax',
      'Social Security': 'the Universal Pension Scheme', '401(k)': 'provident fund', IRA: 'Deposit Pension Scheme (DPS)', IRS: 'the National Board of Revenue', Medicaid: 'public hospitals', Medicare: 'public hospitals', 'GI Bill': 'freedom fighters\' allowance',
      'SSS pension': 'Universal Pension', SSS: 'the National Pension Authority', PhilHealth: 'public hospitals', 'Pag-IBIG': 'House Building Finance Corporation loan',
    },
    names: {
      male: ['Mohammad', 'Abdul', 'Rahim', 'Karim', 'Tanvir', 'Rakib', 'Sakib', 'Imran', 'Arif', 'Jamal', 'Shahid', 'Nayeem', 'Mahmud', 'Rafiq', 'Anwar', 'Habib'],
      female: ['Fatema', 'Nusrat', 'Sumaiya', 'Taslima', 'Sharmin', 'Ayesha', 'Farzana', 'Nasrin', 'Sadia', 'Rokeya', 'Sabina', 'Mithila', 'Shirin', 'Rahima', 'Jesmin', 'Nazma'],
      last: ['Rahman', 'Hossain', 'Islam', 'Ahmed', 'Khan', 'Chowdhury', 'Uddin', 'Sarkar', 'Miah', 'Das', 'Talukder', 'Sheikh', 'Mondal', 'Bhuiyan', 'Haque', 'Mollah'],
    },
    provinces: {
      'BD-C': prov('Dhaka Division', { disasters: { flood: 0.08, earthquake: 0.01 } }),
      'BD-B': prov('Chattogram Division', { disasters: { flood: 0.08, hurricane: 0.06 } }),
      'BD-E': prov('Rajshahi Division', { disasters: { flood: 0.06 } }),
      'BD-D': prov('Khulna Division', { disasters: { flood: 0.08, hurricane: 0.07 } }),
      'BD-G': prov('Sylhet Division', { population: 'enterprise', disasters: { flood: 0.12, earthquake: 0.02 } }),
      'BD-F': prov('Rangpur Division', { disasters: { flood: 0.1 } }),
      'BD-A': prov('Barishal Division', { population: 'enterprise', disasters: { flood: 0.1, hurricane: 0.08 } }),
    },
    cities: {
      dhaka: city('Dhaka', '🛺', 'Capital region', 'BD-C', 'mega', [10300000, 22000000], 0.5, 0.25, 15, 2500),
      chattogram: city('Chattogram', '⚓', 'Coastal metro', 'BD-B', 'large', [3200000, 5200000], 0.45, 0.22, 8, 1500),
      rajshahi: city('Rajshahi', '🥭', 'Mid-size city', 'BD-E', 'medium', [900000, 900000], 0.4, 0.2, 3, 800),
      coxsbazar: city('Cox\'s Bazar', '🏖️', 'Small town', 'BD-B', 'small', [250000, 250000], 0.4, 0.2, 2, 0),
      khulna: city('Khulna', '🐅', 'Mid-size city', 'BD-D', 'medium', [1000000, 1000000], 0.4, 0.2, 3, 800),
      sylhet: city('Sylhet', '🍃', 'Mid-size city', 'BD-G', 'medium', [700000, 700000], 0.42, 0.21, 3, 800),
      rangpur: city('Rangpur', '🌾', 'Mid-size city', 'BD-F', 'medium', [800000, 800000], 0.36, 0.18, 2, 600),
      barishal: city('Barishal', '🚤', 'Small town', 'BD-A', 'medium', [450000, 450000], 0.36, 0.18, 2, 600),
      sunamganj: city('Sunamganj', '🛶', 'Rural', 'BD-G', 'small', [100000, 100000], 0.3, 0.15, 1, 0),
    },
    hometowns: ['dhaka', 'dhaka', 'dhaka', 'dhaka', 'chattogram', 'chattogram', 'rajshahi', 'khulna', 'sylhet', 'rangpur', 'barishal', 'coxsbazar', 'sunamganj', 'sunamganj', 'sunamganj'],
    population: { 'BD-C': 44e6, 'BD-B': 33e6, 'BD-E': 20e6, 'BD-D': 17e6, 'BD-G': 11e6, 'BD-F': 17e6, 'BD-A': 9e6 },
  },
  offices: {
    bd_mp: { country: 'BD', name: 'Member of Parliament (Jatiya Sangsad)', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: 12000, minAge: 25, residency: 1, cost: 150000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    bd_pm: { country: 'BD', name: 'Prime Minister of Bangladesh', icon: '🇧🇩', level: 5, term: 5, termLimit: 0, salary: 20000, minAge: 25, residency: 1, cost: 800000, requires: ['bd_mp'], leader: true, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    JUSTICE: { trial: 'bench', death: { status: 'active', method: 'hanging' }, sentence: 1.2, jail: (c) => `${town(c)} District Jail`, prison: 'a central jail of the Department of Prisons', legalAid: 'a lawyer from the National Legal Aid Services Organisation', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Bankruptcy (Bankruptcy Act 1997)', wait: 5 }, plan: { name: 'Scheme of arrangement (Companies Act 1994)', years: 3, wait: 3 }, homestead: 0, wildcard: ppp(50000), creditYears: 5 },
    INHERITANCE: { name: 'no inheritance tax', exemption: Infinity, brackets: [[Infinity, 0]] },
    UNEMPLOYMENT: { name: 'no unemployment benefit', flat: 0, years: 0 },
    // Bangladesh Labour Act 2006: thirty days' wages for each year of service on termination.
    SEVERANCE: { perYear: 1, base: 0 },
    DISABILITY: { name: 'Disability Allowance (Department of Social Services)', rate: 0.1, floor: ppp(850 * 12), cap: ppp(850 * 12), minYears: 0, odds: 0.5, stages: ['Department of Social Services', 'Upazila committee', 'the High Court Division'] },
    SELF_EMPLOYED: { name: 'Universal Pension Scheme (Pragati / Surokkha)', rate: 0.05, cap: ppp(60000 * 12) },
    CREDIT: { name: 'credit report (Credit Information Bureau, Bangladesh Bank)' },
    SMALL_BIZ_LOAN: 'SME Foundation loan (or microcredit)',
    VETERANS: { orgs: ['Bangladesh Muktijoddha Sangsad (Freedom Fighters\' Council)', 'Bangladesh Armed Forces Retired Officers\' Welfare Association'], care: 'the Ministry of Liberation War Affairs and the Combined Military Hospitals' },
    STOCK_INDEX: 'DSEX (Dhaka Stock Exchange)',
    MORTGAGES: { closing: 0.05, stress: 0.04, products: { bank: { name: 'Bank home loan', years: 20, rateAdj: 0.05, minDown: 0.3, minScore: 600, maxDti: 0.4 }, bhbfc: { name: 'Bangladesh House Building Finance Corporation loan', years: 20, rateAdj: 0.02, minDown: 0.25, minScore: 550, maxDti: 0.4 } } },
    UNIONS: { police: null, fire: null, ems: 'Bangladesh Medical Association', health: 'Bangladesh Medical Association', education: 'Bangladesh Teachers\' Association', public: 'Bangladesh Secretariat Employees\' Association', prisons: null, transport: 'Bangladesh Road Transport Workers\' Federation', rail: 'Bangladesh Railway Employees\' League', aviation: 'Biman Employees\' Union', pilots: 'Bangladesh Airline Pilots\' Association', trades: 'Jatiya Sramik Federation', industry: 'Bangladesh Garment and Industrial Workers Federation', retail: 'Jatiya Sramik Federation', hospitality: 'Jatiya Sramik Federation', services: 'Jatiya Sramik Federation', media: 'Bangladesh Federal Union of Journalists', tech: 'Jatiya Sramik Federation', arts: 'Bangla Academy', postal: 'Bangladesh Postal Employees\' Union' },
    CADETS: { jrotc: 'Bangladesh National Cadet Corps (BNCC)', seaCadets: 'Bangladesh Scouts' },
    FOREIGN_SERVICE_EXAM: 'BCS examination (Bangladesh Public Service Commission), foreign affairs cadre',
    PROSECUTORS: ['Public Prosecutor\'s Office', 'National Legal Aid Services Organisation', 'Department of Social Services (probation)'],
    VOLUNTEER_SERVICES: { fire: 'Fire Service urban volunteers', police: null, sar: 'Cyclone Preparedness Programme (CPP) volunteers', ambulance: 'Bangladesh Red Crescent first-aid volunteers', wildland: null, auxiliary: 'Ansar and Village Defence Party (VDP)', cap: null, cert: 'Cyclone Preparedness Programme (CPP) volunteers', redcross: 'Bangladesh Red Crescent Society', skiPatrol: null, mrc: null },
    VOLUNTEER_PARENTS: { cert: { name: 'the Cyclone Preparedness Programme (the government and the Red Crescent)', level: 'national', funds: 0.6, grant: null }, sar: { name: 'the Bangladesh Red Crescent Society', level: 'national', funds: 0.4, grant: null } },
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'provident fund', roth: { name: 'Sanchayapatra (national savings certificates)', limit: ppp(5000000) }, traditional: { name: 'Deposit Pension Scheme (DPS)', limit: ppp(600000), share: 0.15 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'HSC results and the university admission tests', prep: { name: 'admission coaching centre', cost: ppp(30000) }, weight: 0.9 },
    AVIATION_AUTHORITY: 'Civil Aviation Authority of Bangladesh (CAAB)',
    COUNTY: 'Upazila',
    LONG_TERM_CARE: { name: 'family care', covers: 0, safetyNet: 'the Old Age Allowance (Department of Social Services)' },
    WORKPLACE: { equality: 'the Labour Court', reservist: 'Ansar call-up leave', labourBoard: 'the Department of Inspection for Factories and Establishments (DIFE)' },
    EQUIPMENT: { 'Digital radio + body camera kit': 'Police wireless set', 'Patrol sedan': 'Police patrol car', 'Police SUV': 'Police pick-up', 'Pumper engine': 'Fire Service water tender', '100-ft aerial ladder truck': 'Turntable ladder', HMMWV: 'Toyota Land Cruiser', JLTV: 'Otokar Cobra', 'M2 Bradley': 'BTR-80', Stryker: 'BTR-80', 'M1A2 Abrams': 'MBT-2000', 'F-16': 'MiG-29', 'F-35A': 'MiG-29', 'C-130J': 'C-130J', 'MH-60R Seahawk': 'AW109', 'F/A-18E/F Super Hornet': 'F-7BGI', 'AAV-7 amphibious assault vehicle': 'landing craft' },
    LOCAL_ENTITIES: { sole: 'Sole proprietorship', llc: 'Private limited company', ccorp: 'Public limited company' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Managing Director' },

    /* Schools and credentials */
    EDUCATION: {
      tuition: { community: ppp(10000), technical: ppp(20000), online: ppp(10000), state: ppp(15000), private: ppp(400000), elite: ppp(20000) },
      schools: { community: 'a government polytechnic institute', technical: 'Bangladesh University of Engineering and Technology (BUET)', online: 'Bangladesh Open University', state: 'the University of Rajshahi', private: 'North South University', elite: 'the University of Dhaka', academy: 'the Bangladesh Military Academy, Bhatiary' },
      words: { 'High School': 'Higher secondary college', 'high-school diploma': 'Higher Secondary Certificate (HSC)', 'high school': 'higher secondary college', GED: 'HSC (Bangladesh Open University)' },
      licenses: {
        'State Bar License': 'Advocate (Bangladesh Bar Council enrolment)', 'Medical License (MD)': 'Registration with the Bangladesh Medical and Dental Council', 'Board Certification': 'FCPS (Bangladesh College of Physicians and Surgeons)', 'Certified Public Accountant (CPA)': 'Chartered Accountant (ICAB)',
        'Peace Officer (POST Basic Academy)': 'Police Training Centre recruit course', 'Registered Nurse (RN)': 'Bangladesh Nursing and Midwifery Council registration', 'Commercial Driver License (Class A)': 'Heavy driving licence', 'Commercial Driver License (Class B)': 'Medium driving licence', 'Driver\'s License (Class D)': 'Light driving licence (BRTA)', 'Learner\'s Permit': 'Learner driving licence',
        'Professional Engineer (PE)': 'Institution of Engineers, Bangladesh membership', 'EMT (NREMT)': 'Emergency Medical Technician', 'Paramedic (NRP)': 'Medical Assistant (paramedic) diploma', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacy Council of Bangladesh registration',
      },
    },
    SHORT_CYCLE: 'Diploma in Engineering (polytechnic)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Light driving licence', 'Heavy goods vehicle licence (articulated)': 'Heavy driving licence', 'Heavy goods vehicle licence (rigid)': 'Medium driving licence', 'Bus & coach licence': 'Heavy driving licence (passenger)', 'Security licence': 'Security guard training certificate', 'Construction site safety card': 'Safety training certificate' },
    PROFESSIONAL_DEGREES: { jd: 'LL.B. (four years) + Bar Council enrolment', md: 'MBBS (five years) + internship' },
    UNDERGRAD_ENTRY: { jd: 4, md: 5 },
    APPRENTICESHIP_SYSTEMS: { name: 'Apprenticeship (Bangladesh Technical Education Board)', years: 2, pay: ppp(MIN_MONTH * 6), exam: 'National Skills Certificate' },

    /* Moving here */
    WORKING_HOLIDAY: null,
    IMMIGRATION: {
      visas: {
        work: { name: 'E-visa and work permit (BIDA)', odds: 0.5, years: 1, degree: true, fee: 100 },
        transfer: { name: 'Work permit (BIDA, intra-company)', odds: 0.7, years: 2, fee: 100 },
        student: { name: 'Student visa', odds: 0.85, years: 4, postStudy: 0, fee: 50 },
        family: { name: 'Family visa (spouse of a Bangladeshi citizen)', odds: 0.85, years: 2, fee: 50 },
        retiree: null,
      },
      pr: { name: 'Permanent residence (investment)', years: 5, fee: 500 },
      nat: { years: 5, married: 2, needsPR: false, fromArrival: true, prMin: 0, fee: 200 },
      dualIn: true, dualOut: true, birthright: false, prLapse: 2,
      intlTuition: { mult: 2 },
    },
    // Not a party to the Refugee Convention: the Rohingya are registered as Forcibly Displaced Myanmar Nationals.
    ASYLUM: { name: 'Forcibly Displaced Myanmar National registration (the Cox\'s Bazar camps)', odds: 0.5, decision: 1, workAfter: 99, prYears: 0, support: 0 },
    LICENCE_EXCHANGE: [],
    PEERS: [],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'Birth registration at a Bangladesh mission', fee: 5, deadline: false },
    PARENT_VISAS: { name: 'Family visa (parent)', needs: 'citizen', odds: 0.7, wait: 1, fee: 50 },
    DIASPORA: { share: 0.01, from: [['MM', 5], ['IN', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      lower: { name: 'Jatiya Sangsad (House of the Nation)', seats: 350, presiding: 'Speaker', office: 'bd_mp' },
      exec: 'Prime Minister', execOffice: 'bd_pm', veto: false,
    },
    // Approximation: the Awami League's activities were banned in May 2025, before the February 2026 election.
    PARTY_NAMES: { labor: 'Awami League', business: 'Bangladesh Nationalist Party (BNP)' },
    CORPORATE_RATE: 0.275,
    HEALTH_SYSTEMS: { wait: 14, waitName: 'the queue at a government hospital', private: { name: 'Private hospital (cash)', premium: ppp(40000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons', 'fire'], association: [] },
    AGENCIES: only({
      fbi: { name: 'Criminal Investigation Department (CID, Bangladesh Police)', employers: ['CID headquarters, Malibagh, Dhaka', 'CID — Chattogram'], titles: { trainee: 'Assistant Sub-Inspector (CID)', agent: 'Sub-Inspector (CID)', senior: 'Inspector (CID)', bau: 'Forensic analyst', ssa: 'Assistant Superintendent', asac: 'Additional Superintendent', sac_cmd1: 'Special Superintendent', sac_cmd2: 'Deputy Inspector General (CID)', sac_cmd3: 'Additional Inspector General', sac: 'Chief of the CID' } },
      dea: { name: 'Department of Narcotics Control (DNC)', employers: ['DNC — Dhaka', 'DNC — Cox\'s Bazar'] },
      usss: { name: 'Special Security Force (SSF)', employers: ['SSF — Dhaka'] },
      borderPatrol: { name: 'Special Branch immigration police and Border Guard Bangladesh', employers: ['Immigration — Hazrat Shahjalal International Airport', 'Benapole land port'] },
      federalPrisons: { name: 'Department of Prisons', employers: ['Dhaka Central Jail, Keraniganj', 'Kashimpur Central Jail'] },
      postal: { name: 'Bangladesh Post Office', employers: ['General Post Office, Dhaka'] },
      benefitsClaims: { name: 'National Pension Authority', employers: ['National Pension Authority — Dhaka'] },
      caseOfficer: { name: 'Directorate General of Forces Intelligence (DGFI)', employers: ['DGFI headquarters, Dhaka Cantonment'] },
      intelligence: { name: 'National Security Intelligence (NSI)', employers: ['NSI — Dhaka'] },
      gendarmerie: { name: 'Border Guard Bangladesh (BGB)', employers: ['BGB battalion', 'BGB sector headquarters'], titles: { gendarme: 'Sepoy', corporal: 'Lance Naik', sergeant: 'Havildar', adjutant: 'Subedar', lieutenant: 'Lieutenant (seconded from the army)', captain: 'Captain', major: 'Major', ltColonel: 'Lieutenant Colonel', colonel: 'Colonel', general: 'Major General (Director General)' } },
      meteorology: { name: 'Bangladesh Meteorological Department', employers: ['BMD — Agargaon, Dhaka'] },
      regulatory: { name: 'Financial Regulation (Bangladesh Bank · BSEC)', employers: ['Bangladesh Bank, Motijheel', 'Bangladesh Securities and Exchange Commission'] },
      foreignService: { name: 'Ministry of Foreign Affairs (Bangladesh Foreign Service)', employers: ['Ministry of Foreign Affairs — Dhaka'] },
      parkService: { name: 'Forest Department', employers: ['the Sundarbans (Forest Department)', 'Lawachara National Park'] },
      airTrafficControl: { name: 'Civil Aviation Authority of Bangladesh (air traffic services)', employers: ['Dhaka Area Control Centre'] },
      nationalLab: { name: 'Bangladesh Council of Scientific and Industrial Research (BCSIR)', employers: ['BCSIR — Dhanmondi, Dhaka'] },
      oig: { name: 'Comptroller and Auditor General of Bangladesh', employers: ['Office of the Comptroller and Auditor General — Dhaka'] },
    }),
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, corrections: null,
      education: { name: 'Directorate of Primary Education / Secondary and Higher Education', employer: (c) => `${town(c)} government school`, titles: { sub: 'Assistant Teacher (contract)', teacher: 'Assistant Teacher', senior: 'Senior Assistant Teacher', coach: 'Assistant Upazila Education Officer', specialist: 'Upazila Education Officer', chair: 'Assistant Head Teacher', ap: 'Assistant Headmaster', principal: 'Head Teacher', director: 'District Education Officer', assistantSuper: 'Deputy Director of Education (division)', ...cmd('superintendent', ['Director General of Secondary and Higher Education'], 'Secretary, Ministry of Education') } },
      municipalAdmin: { name: 'City Corporation / Pourashava', employer: (c) => `${town(c)} City Corporation`, titles: { clerk: 'Office Assistant', deputyClerk: 'Administrative Officer', cityClerk: 'Secretary of the City Corporation', analyst: 'Accounts Officer', seniorAnalyst: 'Revenue Officer', financeDirector: 'Chief Revenue Officer', manager: 'Chief Executive Officer of the City Corporation', acm: 'Deputy Commissioner (district)', ...cmd('cityManager', ['Divisional Commissioner'], 'Cabinet Secretary') } },
      police: {
        name: 'Bangladesh Police', employer: (c) => `${town(c)} police station (thana)`,
        titles: { recruit: 'Trainee Recruit Constable', officer: 'Constable', senior: 'Naik', detective: 'Assistant Sub-Inspector (investigation)', seniorDetective: 'Sub-Inspector (investigation officer)', detSergeant: 'Inspector (investigation)', detLieutenant: 'Officer-in-Charge of a thana (OC)', detCaptain: 'Assistant Superintendent (Detective Branch)', sergeant: 'Assistant Sub-Inspector', lieutenant: 'Sub-Inspector', captain: 'Inspector', deputyChief: 'Assistant Superintendent of Police', ...cmd('chief', ['Superintendent of Police (district)', 'Deputy Inspector General (range)', 'Additional Inspector General'], 'Inspector General of Police') },
      },
      fire: {
        name: 'Fire Service and Civil Defence', employer: (c) => `${town(c)} Fire Service and Civil Defence station`,
        titles: { recruit: 'Fireman (trainee)', firefighter: 'Fireman', engineer: 'Driver', inspector: 'Fire prevention inspector', investigator: 'Warehouse inspector (fire investigation)', lieutenant: 'Leader', captain: 'Station Officer', battalion: 'Senior Station Officer', deputyChief: 'Deputy Assistant Director', ...cmd('chief', ['Deputy Director (division)'], 'Director General of Fire Service and Civil Defence') },
      },
      ems: {
        name: 'government hospital ambulance service', employer: (c) => `${town(c)} District Hospital ambulance service`,
        titles: { emt: 'Ambulance attendant', paramedic: 'Medical Assistant (paramedic)', criticalCare: 'Emergency medical officer', flight: 'Air ambulance medic', fto: 'Trainer', supervisor: 'Ambulance supervisor', captain: 'Emergency department in-charge', deputy: 'Deputy Director of the hospital', ...cmd('chief', ['Civil Surgeon (district)'], 'Director General of Health Services') },
      },
      dispatch: { name: 'National Emergency Service 999', employer: () => 'National Emergency Service 999, Dhaka', titles: { trainee: 'Call taker (trainee)', telecommunicator: 'Call taker', senior: 'Senior call taker', training: 'Trainer', supervisor: 'Shift supervisor', ...cmd('director', ['Head of 999 operations'], 'Superintendent of Police, National Emergency Service') } },
      prosecution: { name: 'Public Prosecutor\'s Office', employer: (c) => `${town(c)} Public Prosecutor's office`, titles: { clerk: 'Bench assistant', ada: 'Assistant Public Prosecutor', senior: 'Additional Public Prosecutor', trial: 'Public Prosecutor (district)', chiefDeputy: 'Deputy Attorney General', ...cmd('first', ['Additional Attorney General'], 'Attorney General of Bangladesh') } },
    }),
    NATIONAL_SERVICES: ['police', 'fire'],
    POLICE_UNITS: { k9: 'Police dog section', swat: 'SWAT (Dhaka Metropolitan Police)', traffic: 'Traffic police', narcotics: 'Detective Branch (narcotics)', gang: 'Detective Branch (DB)', negotiator: 'Negotiation team', sro: 'Community policing', instructor: 'the Bangladesh Police Academy, Sarda', ia: 'Police Headquarters inspection wing', protection: 'Special Branch (VIP protection)' },
    POLICE_BUREAUS: { homicide: 'Detective Branch (murder)', svu: 'Women Support and Investigation Division', property: 'Detective Branch (theft)', robbery: 'Detective Branch (robbery)', cyber: 'Cyber Crime Investigation Division (CTTC)' },
    VOLUNTEER_MEDAL: 'Cyclone Preparedness Programme certificate',

    /* The Bangladesh Armed Forces */
    FORCES: {
      pay: 0.25, exposure: 0.25,
      // A volunteer force; Ansar and the Village Defence Party train villagers as auxiliaries.
      conscription: null,
      branches: {
        army: { name: 'Bangladesh Army', icon: '🇧🇩', motto: 'In war, in peace, everywhere for the country', basic: 'recruit training at a regimental training centre', officerSchool: 'the Bangladesh Military Academy, Bhatiary', enlisted: ENLISTED, officer: OFFICERS },
        navy: { name: 'Bangladesh Navy', icon: '⚓', motto: 'Invincible at sea', basic: 'BNS Shaheed Ruhul Amin (recruit training), Chattogram', officerSchool: 'the Bangladesh Naval Academy, Patenga', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Bangladesh Air Force', icon: '✈️', motto: 'The sky of Bangladesh stays free', basic: 'recruit training school, Shamshernagar', officerSchool: 'the Bangladesh Air Force Academy, Jashore', enlisted: AIR_ENLISTED, officer: AIR_OFFICERS },
        guard: { name: 'Ansar and Village Defence Party (VDP)', icon: '🛡️', motto: 'Peace, discipline, security, development', basic: 'Ansar basic training', officerSchool: 'the Ansar-VDP Academy, Gazipur', enlisted: ENLISTED, officer: OFFICERS },
      },
      bases: {
        army: [['dhaka', 'Dhaka Cantonment (Army Headquarters)'], ['chattogram', 'Chattogram Cantonment (24th Infantry Division)'], ['rajshahi', 'Rajshahi Cantonment'], ['sylhet', 'Jalalabad Cantonment, Sylhet'], ['rangpur', 'Rangpur Cantonment (66th Infantry Division)'], ['khulna', 'Jashore Cantonment (55th Infantry Division)']],
        navy: [['chattogram', 'BNS Issa Khan, Chattogram'], ['khulna', 'BNS Titumir, Khulna'], ['barishal', 'BNS Sher-e-Bangla, Patuakhali']],
        airforce: [['dhaka', 'BAF Base Kurmitola, Dhaka'], ['chattogram', 'BAF Base Zahurul Haque, Chattogram'], ['sylhet', 'BAF Base Shamshernagar']],
      },
      overseas: {
        army: [['South Sudan', 'UN mission (UNMISS)', 1, false], ['DR Congo', 'UN mission (MONUSCO)', 1, false], ['Central African Republic', 'UN mission (MINUSCA)', 1, false], ['Mali', 'UN mission (MINUSMA, to 2023)', 1, false]],
        navy: [['Lebanon', 'UNIFIL Maritime Task Force', 1, false]],
        airforce: [['DR Congo', 'UN helicopter unit (MONUSCO)', 1, false]],
      },
    },
    MIL_SPECIAL: { drill: { names: 'Regimental training centre instructor' }, recruiter: { names: 'Army recruiting officer' }, honorGuard: { names: 'President Guard Regiment', desc: 'State ceremonies at Bangabhaban and the National Memorial at Savar.' }, rotc: { names: 'Instructor, BNCC' }, joint: { names: 'Staff officer, Armed Forces Division' }, fellow: { names: 'Fellow, National Defence College, Mirpur' }, commissioning: 'commission from the ranks', chiefs: { army: 'Chief of Army Staff', navy: 'Chief of Naval Staff', airforce: 'Chief of Air Staff' }, chairman: 'Principal Staff Officer, Armed Forces Division' },
    PME: { enlisted: ['Junior leaders\' course', 'Corporal course', 'Sergeant course', 'Warrant Officer course', 'Senior Warrant Officer course'], officer: ['Basic course', 'Defence Services Command and Staff College, Mirpur', 'National Defence College, Mirpur'] },
    QUALS: { airborne: 'Parachute course', rangerSchool: 'Commando course (School of Infantry and Tactics, Sylhet)', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance course', combatDiver: 'SWADS diver course', dli: 'Language course (Bangladesh Institute of Peace Support Operation Training)', instructor: 'Instructors\' course', sere: 'Hill tracts jungle course', expertBadge: 'Commando badge' },
    SOF: {
      ranger: sf('Para-Commando Brigade', 'the commando course', '1st Para-Commando Battalion, Sylhet', 'commando badge', 'Counter-terrorism and hostage rescue (the Holey Artisan Bakery siege, 2016).', ['a counter-terror operation']),
      seal: sf('Special Warfare Diving and Salvage (SWADS)', 'the SWADS course', 'SWADS, Chattogram', 'SWADS badge', 'Naval commandos and divers.', ['a counter-piracy boarding in the Bay of Bengal']),
    },
    MIL_UNITS: { ground: ['9th Infantry Division (Savar)', '24th Infantry Division (Chattogram)', 'Para-Commando Brigade', '46th Independent Infantry Brigade'], naval: ['BNS Osman (frigate)', 'BNS Nabajatra (submarine)', 'BNS Abu Bakr (frigate)'], air: ['No. 8 Squadron (MiG-29)', 'No. 35 Squadron (F-7BGI)', 'No. 101 Special Flying Unit (C-130J)'] },
    MIL_SUMMARY: 'a summary trial by your commanding officer (Army Act 1952)',
    SERVICE_TERMS: { maxYears: { enlisted: 30, officer: 35 }, ages: { enlisted: 50, officer: 55, flag: 60 }, join: { enlisted: [17, 20], officer: [17, 21] }, name: 'regular service' },
    MILITARY_JUSTICE: { code: 'the Army Act 1952', court: 'a court martial', prison: 'military detention', counsel: 'a defending officer' },
    VETTING: { form: 'security clearance (DGFI / NSI verification)', publicTrust: 'Restricted', secret: 'Secret', topSecret: 'Top Secret' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'the Bangladesh Military Academy, Bhatiary', navy: 'the Bangladesh Naval Academy, Patenga', airforce: 'the Bangladesh Air Force Academy, Jashore' },
    THEATERS: [
      { id: 'cht', name: 'operations in the Chittagong Hill Tracts', adversary: 'armed groups in the hills', intensity: 1, home: 0.05, weight: 20, internal: true },
    ],
    WAR_START_CHANCE: 0.002,
    MEDALS: {
      moh: { name: 'Bir Sreshtho', ribbon: R('#006a4e', '#f42a41', '#006a4e') }, serviceCross: { name: 'Bir Uttom' }, silverStar: { name: 'Bir Bikrom' },
      dsm: { name: 'Oshamanno Sheba Padak (OSP)' }, legionOfMerit: { name: 'Bishishto Sheba Padak (BSP)' }, bronzeStar: { name: 'Bir Protik' },
      purpleHeart: null, msm: { name: 'Long service medal' }, commendation: { name: 'Chief of Army Staff commendation' }, achievement: { name: 'Commander\'s commendation' },
      combatAction: null, goodConduct: { name: 'Good conduct medal' }, humanitarian: null, expeditionary: { name: 'UN peacekeeping medal' }, ndsm: null,
    },
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'ekushey', name: 'Ekushey Padak', min: 80, ribbon: R('#006a4e', '#f42a41', '#006a4e') },
        { id: 'swadhinata', name: 'Independence Day Award (Swadhinata Padak)', min: 190, ribbon: R('#f42a41', '#006a4e', '#f42a41') },
      ],
    },
    PARDON: 'the President of Bangladesh (Article 49)',
    COMBAT_TEMPO: 0.15,
    MIL_PENSIONS: { name: 'Armed Forces pension', rate: 0.025, cap: 0.8, vest: 15, immediate: { enlisted: 15, officer: 20 }, deferredAge: 55, lumpSum: 0.5 },
    DIRECT_ENTRY: {
      police: [
        { id: 'bcsPolice', name: 'BCS (Police) cadre: Assistant Superintendent', levelId: 'deputyChief', education: 'bachelor', maxAge: 30, odds: 0.02, school: 'a year at the Bangladesh Police Academy, Sarda' },
        { id: 'directSi', name: 'Direct-entry Sub-Inspector', levelId: 'lieutenant', education: 'bachelor', maxAge: 27, odds: 0.08, school: 'a year at the Bangladesh Police Academy, Sarda' },
      ],
    },
    BENCHES: {
      route: 'career', appointedBy: 'the President, on the Supreme Court\'s advice', retire: 67,
      school: { name: 'the Judicial Administration Training Institute (JATI)', exam: 'the Bangladesh Judicial Service Commission examination', years: 1, maxAge: 32, practiceInstead: 0, stipend: 5000, minSmarts: 60 },
      ladder: [
        { id: 'assistant', name: 'Assistant Judge', icon: '⚖️', salary: 12000, entry: true },
        { id: 'joint', name: 'Joint District Judge', icon: '🔨', salary: 16000, after: 9 },
        { id: 'district', name: 'District and Sessions Judge', icon: '📜', salary: 22000, after: 15 },
        { id: 'hcd', name: 'Justice of the High Court Division', icon: '🏛️', salary: 30000, pick: 'nominated', minYears: 20, appointedBy: 'the President' },
      ],
    },
  },
};
