/**
 * Pakistan, built on the Philippines: a federal parliamentary Islamic republic
 * under the 1973 constitution (and its many amendments), a National Assembly
 * that chooses the Prime Minister and a Senate chosen by the provincial
 * assemblies, four provinces with their own police forces (Punjab, Sindh,
 * Khyber Pakhtunkhwa, Balochistan) and the capital territory, Rescue 1122 for
 * fire and ambulance since 2004, the EOBI old-age pension for private
 * employees, a volunteer army of about 650,000 that has ruled the country for
 * half its life, and UN peacekeepers in Africa.
 *
 * Amounts are rupees converted at about Rs 65 per US$ at PPP (approximation
 * for 2025, after the inflation of 2022–24), 2025–26 rates. Earlier Pakistan
 * (British India to 1947, partition, the dominion to 1956, Ayub Khan from 1958,
 * the war of 1971 and the loss of the East, Zia from 1977, Musharraf from 1999)
 * is in world/Eras.js, CoupDaysData.js and the episode files.
 */

const PKR = 65;
const ppp = (local) => Math.round(local / PKR);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Federal minimum wage, 2025–26: Rs 40,000 a month.
const MIN_MONTH = 40000;
const prov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.005, salesTax: 0.18, rightToWork: false, cannabis: false, dui: { fineMult: 1, suspendYears: 1 }, minWage: ppp(MIN_MONTH * 12 / 2300), population: 'mega', disasters: { flood: 0.06, earthquake: 0.02 }, ...extra });
const city = (name, icon, type, state, size, pop, col, market, transit, fare) => ({ name, icon, type, state, col, market, locality: 0.12, transit, fare: ppp(fare), walkable: type !== 'Rural', size, population: pop });
// The Pakistan Army keeps the Indian Army's junior commissioned officers (Naib Subedar, Subedar, Subedar Major).
const ENLISTED = ['Sepoy', 'Lance Naik', 'Naik', 'Havildar', 'Naib Subedar', 'Subedar', 'Subedar Major', 'Honorary Lieutenant', 'Honorary Captain'];
const OFFICERS = ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier', 'Major General', 'Lieutenant General', 'General'];
const NAVY_ENLISTED = ['Ordinary Seaman', 'Able Seaman', 'Leading Seaman', 'Petty Officer', 'Chief Petty Officer', 'Fleet Chief Petty Officer', 'Master Chief Petty Officer', 'Honorary Sub-Lieutenant', 'Honorary Lieutenant'];
const NAVY_OFFICERS = ['Midshipman', 'Sub-Lieutenant', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Commodore', 'Rear Admiral', 'Vice Admiral', 'Admiral'];
const AIR_ENLISTED = ['Aircraftman', 'Leading Aircraftman', 'Corporal Technician', 'Senior Technician', 'Chief Technician', 'Junior Warrant Officer', 'Warrant Officer', 'Chief Warrant Officer', 'Honorary Flying Officer'];
const AIR_OFFICERS = ['Pilot Officer', 'Flying Officer', 'Flight Lieutenant', 'Squadron Leader', 'Wing Commander', 'Group Captain', 'Air Commodore', 'Air Vice Marshal', 'Air Marshal', 'Air Chief Marshal'];
const town = (c) => c.split(',')[0];
const only = (mine) => (b) => ({ ...Object.fromEntries(Object.keys(b ?? {}).map((k) => [k, null])), ...mine });

export const PK = {
  id: 'PK',
  basedOn: 'PH',
  groups: ['COMMON_LAW'],
  agreements: [],
  licenceExchange: [],
  peers: [],
  religion: { sunni: 85, shia: 12, hindu: 1.6, catholic: 0.7, evangelical: 0.7 },
  farm: { price: 15000, unit: 'acre', plots: [2, 5, 12, 25, 50], prod: 0.45, grass: 0.6, drought: 1.4, flood: 1.6, crops: ['wheat', 'rice', 'cotton', 'corn', 'vegetables', 'orchard', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Pakistan',
    flag: '🇵🇰',
    demonym: 'Pakistani',
    capital: 'Islamabad',
    currency: { code: 'PKR', symbol: 'Rs', perUsd: PKR },
    languages: ['Urdu', 'English', 'Punjabi'],
    emergency: '15 / 1122',
    retirementAge: 60,
    informality: 0.72,
    tax: {
      // Salaried income tax, 2025–26: nothing to Rs 600,000; 1% to Rs 1.2 million, 11% to 2.2 million, 23% to 3.2 million,
      // 30% to 4.1 million, then 35% (a 9% surcharge above Rs 10 million is left out).
      allowance: ppp(600000),
      brackets: [[ppp(600000), 0.01], [ppp(1000000), 0.11], [ppp(1000000), 0.23], [ppp(900000), 0.3], [Infinity, 0.35]],
      contributions: [{ name: 'EOBI (1% of the minimum wage)', rate: 0.01, from: 0, to: ppp(MIN_MONTH * 12) }],
      label: 'Federal Board of Revenue (FBR)',
    },
    // EOBI old-age pension after 15 years' contributions, from 60 (men) or 55 (women); a minimum of Rs 10,000 a month.
    pension: { kind: 'flat', name: 'EOBI old-age pension', full: ppp(10000 * 12), years: 15, minYears: 15, ages: [55, 60] },
    employerSuper: 0.05,
    health: { name: 'Sehat Sahulat Programme (the Sehat card) and government hospitals', short: 'the Sehat card', deductible: 0, coinsurance: 0.4, oopMax: ppp(75000) },
    childBenefit: { amount: 0, phaseOutFrom: Infinity, name: 'no child benefit (BISP stipends for poor families\' schoolchildren)' },
    terms: {
      'Federal government': 'Federal Government', 'State government': 'Provincial Government', 'Federal income tax': 'Income tax', 'State income tax': 'Income tax',
      'Social Security': 'EOBI', '401(k)': 'provident fund', IRA: 'Voluntary Pension System', IRS: 'the FBR', Medicaid: 'the Sehat card', Medicare: 'the Sehat card', 'GI Bill': 'Fauji Foundation welfare',
      'SSS pension': 'EOBI pension', SSS: 'EOBI', PhilHealth: 'the Sehat card', 'Pag-IBIG': 'House Building Finance Company loan',
    },
    names: {
      male: ['Muhammad', 'Ali', 'Ahmed', 'Hassan', 'Bilal', 'Usman', 'Imran', 'Faisal', 'Zain', 'Hamza', 'Asad', 'Shahid', 'Tariq', 'Kamran', 'Waqar', 'Junaid'],
      female: ['Ayesha', 'Fatima', 'Zainab', 'Sana', 'Hira', 'Maryam', 'Amna', 'Iqra', 'Mahnoor', 'Sadia', 'Nida', 'Rabia', 'Saima', 'Shazia', 'Kiran', 'Bushra'],
      last: ['Khan', 'Ahmed', 'Ali', 'Malik', 'Hussain', 'Butt', 'Qureshi', 'Chaudhry', 'Shah', 'Siddiqui', 'Raza', 'Awan', 'Baloch', 'Mirza', 'Sheikh', 'Abbasi'],
    },
    provinces: {
      'PK-PB': prov('Punjab', { disasters: { flood: 0.06, earthquake: 0.01 } }),
      'PK-SD': prov('Sindh', { disasters: { flood: 0.08, hurricane: 0.01 } }),
      'PK-KP': prov('Khyber Pakhtunkhwa', { disasters: { flood: 0.06, earthquake: 0.04 } }),
      'PK-BA': prov('Balochistan', { population: 'enterprise', disasters: { flood: 0.04, earthquake: 0.04 } }),
      'PK-IS': prov('Islamabad Capital Territory', { population: 'large', disasters: { earthquake: 0.02 } }),
      'PK-GB': prov('Gilgit-Baltistan', { population: 'medium', disasters: { flood: 0.05, earthquake: 0.04, blizzard: 0.05 } }),
    },
    cities: {
      islamabad: city('Islamabad', '🕌', 'Capital region', 'PK-IS', 'medium', [1200000, 2400000], 0.45, 0.32, 15, 3000),
      karachi: city('Karachi', '⚓', 'Coastal metro', 'PK-SD', 'mega', [16000000, 20000000], 0.38, 0.28, 15, 3000),
      lahore: city('Lahore', '🏰', 'Major metro', 'PK-PB', 'mega', [13000000, 13000000], 0.38, 0.28, 20, 3000),
      peshawar: city('Peshawar', '⛰️', 'Major metro', 'PK-KP', 'large', [2000000, 4700000], 0.32, 0.22, 8, 2000),
      rawalpindi: city('Rawalpindi', '🪖', 'Major metro', 'PK-PB', 'large', [2300000, 2300000], 0.36, 0.26, 10, 2500),
      faisalabad: city('Faisalabad', '🧵', 'Major metro', 'PK-PB', 'large', [3600000, 3600000], 0.33, 0.24, 6, 2000),
      multan: city('Multan', '🏺', 'Major metro', 'PK-PB', 'large', [2200000, 2200000], 0.32, 0.22, 6, 2000),
      quetta: city('Quetta', '🍇', 'Mid-size city', 'PK-BA', 'large', [1600000, 2600000], 0.32, 0.2, 4, 1500),
      sargodha: city('Sargodha', '🍊', 'Mid-size city', 'PK-PB', 'medium', [980000, 980000], 0.3, 0.2, 4, 1500),
      gilgit: city('Gilgit', '🏔️', 'Small town', 'PK-GB', 'small', [250000, 250000], 0.3, 0.2, 2, 0),
      okara: city('Okara, Punjab', '🌾', 'Rural', 'PK-PB', 'small', [50000, 50000], 0.28, 0.18, 2, 0),
    },
    hometowns: ['karachi', 'karachi', 'karachi', 'lahore', 'lahore', 'lahore', 'faisalabad', 'faisalabad', 'rawalpindi', 'multan', 'peshawar', 'peshawar', 'islamabad', 'quetta', 'sargodha', 'gilgit', 'okara', 'okara', 'okara'],
    population: { 'PK-PB': 127e6, 'PK-SD': 56e6, 'PK-KP': 41e6, 'PK-BA': 15e6, 'PK-IS': 2.4e6, 'PK-GB': 1.5e6 },
  },
  offices: {
    pk_mpa: { country: 'PK', name: 'Member of the Provincial Assembly (MPA)', icon: '🏛️', level: 3, term: 5, termLimit: 0, salary: 12000, minAge: 25, residency: 1, cost: 40000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    pk_cm: { country: 'PK', name: 'Chief Minister of the province', icon: '⭐', level: 4, term: 5, termLimit: 0, salary: 25000, minAge: 25, residency: 1, cost: 500000, requires: ['pk_mpa'], fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    pk_mp: { country: 'PK', name: 'Member of the National Assembly (MNA)', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: 15000, minAge: 25, residency: 1, cost: 150000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    pk_pm: { country: 'PK', name: 'Prime Minister of Pakistan', icon: '🇵🇰', level: 5, term: 5, termLimit: 0, salary: 30000, minAge: 25, residency: 1, cost: 800000, requires: ['pk_mp'], leader: true, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // Hanging: a moratorium from 2008, lifted after the Peshawar school massacre in December 2014.
    JUSTICE: { trial: 'bench', death: { status: 'active', method: 'hanging' }, sentence: 1.2, jail: (c) => `${town(c)} District Jail`, prison: 'a central jail of the provincial prisons department', legalAid: 'a state counsel appointed by the court', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Insolvency (Provincial Insolvency Act 1920)', wait: 5 }, plan: { name: 'Corporate rehabilitation (Corporate Rehabilitation Act 2018)', years: 3, wait: 3 }, homestead: 0, wildcard: ppp(100000), creditYears: 5 },
    // Estate duty was abolished in 1979.
    INHERITANCE: { name: 'no inheritance tax (estate duty abolished 1979)', exemption: Infinity, brackets: [[Infinity, 0]] },
    UNEMPLOYMENT: { name: 'no unemployment benefit', flat: 0, years: 0 },
    // Gratuity for permanent workmen: thirty days' wages for each year of service.
    SEVERANCE: { perYear: 1, base: 0 },
    DISABILITY: { name: 'EOBI invalidity pension', rate: 0.3, floor: ppp(10000 * 12), cap: ppp(MIN_MONTH * 12), minYears: 5, odds: 0.5, stages: ['EOBI medical board', 'EOBI Board of Trustees', 'the High Court'] },
    SELF_EMPLOYED: { name: 'EOBI voluntary contributions', rate: 0.06, cap: ppp(MIN_MONTH * 12) },
    CREDIT: { name: 'credit report (State Bank eCIB)' },
    SMALL_BIZ_LOAN: 'Prime Minister\'s Youth Business and Agriculture Loan',
    VETERANS: { orgs: ['Pakistan Ex-Servicemen Society', 'Fauji Foundation'], care: 'the Fauji Foundation and the Combined Military Hospitals (CMH)' },
    STOCK_INDEX: 'KSE-100',
    MORTGAGES: { closing: 0.04, stress: 0.04, products: { bank: { name: 'Bank home finance (floating on KIBOR)', years: 20, rateAdj: 0.06, minDown: 0.3, minScore: 600, maxDti: 0.4, arm: true, reset: 1 }, hbfc: { name: 'House Building Finance Company loan', years: 20, rateAdj: 0.04, minDown: 0.2, minScore: 550, maxDti: 0.4 } } },
    UNIONS: { police: null, fire: 'Pakistan Workers\' Federation', ems: 'Pakistan Workers\' Federation', health: 'Young Doctors\' Association', education: 'All Pakistan Teachers\' Association', public: 'All Pakistan Clerks Association (APCA)', prisons: null, transport: 'Pakistan Workers\' Federation', rail: 'Pakistan Railway Workers Union (Premier)', aviation: 'PIA Peoples Unity', pilots: 'Pakistan Airline Pilots\' Association (PALPA)', trades: 'Pakistan Workers\' Federation', industry: 'Pakistan Workers\' Federation', retail: 'Pakistan Workers\' Federation', hospitality: 'Pakistan Workers\' Federation', services: 'Pakistan Workers\' Federation', media: 'Pakistan Federal Union of Journalists (PFUJ)', tech: 'Pakistan Workers\' Federation', arts: 'Pakistan Academy of Letters', postal: 'Pakistan Post Employees Union' },
    CADETS: { jrotc: 'Pakistan Boy Scouts Association', seaCadets: 'Pakistan Girl Guides Association' },
    FOREIGN_SERVICE_EXAM: 'CSS examination (Federal Public Service Commission), Foreign Service of Pakistan',
    PROSECUTORS: ['Public Prosecution Department', 'District Legal Empowerment Committee (free legal aid)', 'Probation and Parole Department'],
    VOLUNTEER_SERVICES: { fire: null, police: null, sar: 'Edhi Foundation rescue volunteers', ambulance: 'Edhi Foundation ambulance volunteers', wildland: null, auxiliary: 'Civil Defence volunteers (wardens)', cap: null, cert: 'Civil Defence volunteers', redcross: 'Pakistan Red Crescent Society', skiPatrol: null, mrc: null },
    VOLUNTEER_PARENTS: { cert: { name: 'the Directorate General of Civil Defence', level: 'national', funds: 0.6, grant: null }, sar: { name: 'the Edhi Foundation', level: 'national', funds: 0.1, grant: null } },
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'employees\' provident fund', roth: { name: 'National Savings certificates (Behbood)', limit: ppp(5000000) }, traditional: { name: 'Voluntary Pension System (VPS)', limit: ppp(MIN_MONTH * 12), share: 0.2 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'Intermediate (FSc/FA) results and the MDCAT/ECAT entry tests', prep: { name: 'tuition academy', cost: ppp(100000) }, weight: 0.9 },
    AVIATION_AUTHORITY: 'Pakistan Civil Aviation Authority',
    COUNTY: 'District (tehsil)',
    LONG_TERM_CARE: { name: 'family care', covers: 0, safetyNet: 'the Benazir Income Support Programme (BISP)' },
    WORKPLACE: { equality: 'the Labour Court', reservist: 'reserve call-up leave', labourBoard: 'the National Industrial Relations Commission (NIRC)' },
    EQUIPMENT: { 'Digital radio + body camera kit': 'Police wireless set', 'Patrol sedan': 'Police patrol car (Toyota Corolla)', 'Police SUV': 'Police pick-up (Toyota Hilux, "dala")', 'Pumper engine': 'Rescue 1122 fire vehicle', '100-ft aerial ladder truck': 'Snorkel (aerial platform)', HMMWV: 'Toyota Land Cruiser', JLTV: 'Mohafiz armoured vehicle', 'M2 Bradley': 'M113 (Talha)', Stryker: 'Saad APC', 'M1A2 Abrams': 'Al-Khalid', 'F-16': 'F-16A/B', 'F-35A': 'J-10CE', 'C-130J': 'C-130E/H', 'MH-60R Seahawk': 'Sea King', 'F/A-18E/F Super Hornet': 'JF-17 Thunder', 'AAV-7 amphibious assault vehicle': 'Pakistan Marines landing craft' },
    LOCAL_ENTITIES: { sole: 'Sole proprietorship', llc: 'Private limited company ((Pvt.) Ltd.)', ccorp: 'Public limited company' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Chief Executive' },

    /* Schools and credentials */
    EDUCATION: {
      tuition: { community: ppp(30000), technical: ppp(150000), online: ppp(20000), state: ppp(100000), private: ppp(1500000), elite: ppp(400000) },
      schools: { community: 'a TEVTA government technical college', technical: 'the University of Engineering and Technology (UET), Lahore', online: 'Allama Iqbal Open University', state: 'the University of the Punjab', private: 'Lahore University of Management Sciences (LUMS)', elite: 'the National University of Sciences and Technology (NUST)', academy: 'the Pakistan Military Academy, Kakul' },
      words: { 'High School': 'Intermediate college (higher secondary)', 'high-school diploma': 'Intermediate certificate (FA/FSc)', 'high school': 'intermediate college', GED: 'Intermediate (private candidate)' },
      licenses: {
        'State Bar License': 'Advocate (provincial Bar Council licence)', 'Medical License (MD)': 'Registration with the Pakistan Medical and Dental Council', 'Board Certification': 'FCPS (College of Physicians and Surgeons Pakistan)', 'Certified Public Accountant (CPA)': 'Chartered Accountant (ICAP)',
        'Peace Officer (POST Basic Academy)': 'Police Training College recruit course', 'Registered Nurse (RN)': 'Pakistan Nursing and Midwifery Council registration', 'Commercial Driver License (Class A)': 'HTV driving licence', 'Commercial Driver License (Class B)': 'HTV driving licence', 'Driver\'s License (Class D)': 'LTV driving licence', 'Learner\'s Permit': 'Learner driving permit',
        'Professional Engineer (PE)': 'Pakistan Engineering Council registration', 'EMT (NREMT)': 'Emergency Medical Technician (Rescue 1122)', 'Paramedic (NRP)': 'Paramedic diploma', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacy Council of Pakistan registration',
      },
    },
    SHORT_CYCLE: 'Diploma of Associate Engineer (DAE)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'LTV driving licence', 'Heavy goods vehicle licence (articulated)': 'HTV driving licence', 'Heavy goods vehicle licence (rigid)': 'HTV driving licence', 'Bus & coach licence': 'PSV driving licence', 'Security licence': 'Security guard training certificate', 'Construction site safety card': 'Occupational safety training certificate' },
    PROFESSIONAL_DEGREES: { jd: 'LL.B. (five years) + Bar Council enrolment', md: 'MBBS (five years) + a house job' },
    UNDERGRAD_ENTRY: { jd: 5, md: 5 },
    APPRENTICESHIP_SYSTEMS: { name: 'Apprenticeship (TEVTA, Apprenticeship Act)', years: 2, pay: ppp(MIN_MONTH * 6), exam: 'trade test (Punjab Board of Technical Education)' },

    /* Moving here */
    WORKING_HOLIDAY: null,
    IMMIGRATION: {
      visas: {
        work: { name: 'Work visa (employment)', odds: 0.5, years: 2, degree: true, fee: 100 },
        transfer: { name: 'Work visa (intra-company)', odds: 0.7, years: 2, fee: 100 },
        student: { name: 'Student visa', odds: 0.85, years: 4, postStudy: 0, fee: 50 },
        family: { name: 'Family visa (spouse of a Pakistani citizen)', odds: 0.85, years: 2, fee: 50 },
        retiree: null,
      },
      pr: { name: 'Permanent residence card (foreign investors)', years: 5, fee: 500 },
      nat: { years: 5, married: 3, needsPR: false, fromArrival: true, prMin: 0, fee: 200 },
      dualIn: true, dualOut: true, birthright: true, prLapse: 2,
      intlTuition: { mult: 2 },
    },
    // Not a party to the Refugee Convention; Afghans held UNHCR Proof of Registration cards (deportations from 2023).
    ASYLUM: { name: 'Proof of Registration card (UNHCR, Afghans)', odds: 0.3, decision: 1, workAfter: 99, prYears: 0, support: 0 },
    LICENCE_EXCHANGE: [],
    PEERS: [],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'Birth registration at a Pakistani mission (NADRA)', fee: 10, deadline: false },
    PARENT_VISAS: { name: 'Family visa (parent)', needs: 'citizen', odds: 0.7, wait: 1, fee: 50 },
    DIASPORA: { share: 0.015, from: [['AF', 5]] },

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `Provincial Assembly of ${p}`, seats: 371, presiding: 'Speaker', office: 'pk_mpa', exec: 'Chief Minister', execOffice: 'pk_cm', veto: false },
      lower: { name: 'National Assembly of Pakistan', seats: 336, presiding: 'Speaker of the National Assembly', office: 'pk_mp' },
      upper: { name: 'Senate of Pakistan', seats: 96, presiding: 'Chairman of the Senate', office: null },
      exec: 'Prime Minister', execOffice: 'pk_pm', veto: false,
    },
    PARTY_NAMES: { labor: 'Pakistan Peoples Party (PPP)', business: 'Pakistan Muslim League (N)' },
    CORPORATE_RATE: 0.29,
    HEALTH_SYSTEMS: { wait: 8, waitName: 'the outpatient queue at a government hospital', private: { name: 'Private health insurance (State Life, Jubilee)', premium: ppp(80000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons'], association: [] },
    AGENCIES: only({
      fbi: { name: 'Federal Investigation Agency (FIA)', employers: ['FIA headquarters, Islamabad', 'FIA — Karachi zone', 'FIA — Lahore zone'], titles: { trainee: 'Assistant Sub-Inspector (FIA)', agent: 'Sub-Inspector (FIA)', senior: 'Inspector (FIA)', bau: 'Forensic analyst', ssa: 'Assistant Director', asac: 'Deputy Director', sac_cmd1: 'Director (zone)', sac_cmd2: 'Additional Director General', sac_cmd3: 'Additional Director General (senior)', sac: 'Director General of the FIA' } },
      dea: { name: 'Anti-Narcotics Force (ANF)', employers: ['ANF — Rawalpindi', 'ANF — Peshawar'] },
      usss: { name: 'Special Security Unit (prime ministerial and VIP protection)', employers: ['PM House, Islamabad'] },
      borderPatrol: { name: 'FIA Immigration Wing', employers: ['FIA Immigration — Jinnah International Airport, Karachi', 'Torkham border crossing'] },
      federalPrisons: { name: 'provincial prisons department', employers: ['Adiala Jail, Rawalpindi', 'Central Jail Karachi'] },
      postal: { name: 'Pakistan Post', employers: ['Pakistan Post — General Post Office, Lahore'] },
      benefitsClaims: { name: 'Employees\' Old-Age Benefits Institution (EOBI)', employers: ['EOBI — regional office'] },
      caseOfficer: { name: 'Inter-Services Intelligence (ISI)', employers: ['ISI headquarters, Islamabad'] },
      intelligence: { name: 'Intelligence Bureau (IB)', employers: ['Intelligence Bureau — Islamabad'] },
      gendarmerie: { name: 'Pakistan Rangers', employers: ['Rangers Wing (Punjab)', 'Rangers Wing (Sindh)'], titles: { gendarme: 'Sepoy', corporal: 'Lance Naik', sergeant: 'Havildar', adjutant: 'Subedar', lieutenant: 'Lieutenant', captain: 'Captain', major: 'Major', ltColonel: 'Lieutenant Colonel', colonel: 'Brigadier', general: 'Major General (Director General)' } },
      meteorology: { name: 'Pakistan Meteorological Department', employers: ['PMD — Islamabad'] },
      regulatory: { name: 'Financial Regulation (State Bank of Pakistan · SECP)', employers: ['State Bank of Pakistan, Karachi', 'Securities and Exchange Commission of Pakistan'] },
      foreignService: { name: 'Ministry of Foreign Affairs (Foreign Service of Pakistan)', employers: ['Ministry of Foreign Affairs — Islamabad'] },
      parkService: { name: 'provincial wildlife departments', employers: ['Margalla Hills National Park', 'Khunjerab National Park'] },
      airTrafficControl: { name: 'Pakistan Airports Authority (air navigation services)', employers: ['Karachi Area Control Centre', 'Lahore Area Control Centre'] },
      nationalLab: { name: 'Pakistan Council of Scientific and Industrial Research (PCSIR)', employers: ['PCSIR Laboratories, Karachi'] },
      oig: { name: 'Auditor-General of Pakistan', employers: ['Auditor-General of Pakistan — Islamabad'] },
    }),
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, corrections: null,
      education: { name: 'provincial School Education Department', employer: (c) => `${town(c)} government school`, titles: { sub: 'Educator (contract)', teacher: 'Primary School Teacher', senior: 'Secondary School Teacher', coach: 'Assistant Education Officer', specialist: 'Subject Specialist', chair: 'Senior Subject Specialist', ap: 'Deputy Headmaster', principal: 'Headmaster / Principal', director: 'District Education Officer', assistantSuper: 'Chief Executive Officer, District Education Authority', ...cmd('superintendent', ['Secretary, School Education Department'], 'Federal Secretary for Education') } },
      municipalAdmin: { name: 'district administration and municipal corporation', employer: (c) => `${town(c)} Municipal Corporation`, titles: { clerk: 'Junior Clerk', deputyClerk: 'Senior Clerk', cityClerk: 'Office Superintendent', analyst: 'Accounts Officer', seniorAnalyst: 'Budget and Accounts Officer', financeDirector: 'Director Finance', manager: 'Assistant Commissioner', acm: 'Deputy Commissioner', ...cmd('cityManager', ['Commissioner of the division'], 'Chief Secretary of the province') } },
      police: {
        name: 'provincial police', employer: (c) => `${town(c)} Police — police station (thana)`,
        titles: { recruit: 'Recruit Constable (Police Training School)', officer: 'Constable', senior: 'Head Constable', detective: 'Assistant Sub-Inspector (investigation)', seniorDetective: 'Sub-Inspector (investigation officer)', detSergeant: 'Inspector (investigation)', detLieutenant: 'Station House Officer (SHO)', detCaptain: 'Deputy Superintendent of Police (investigation)', sergeant: 'Assistant Sub-Inspector', lieutenant: 'Sub-Inspector', captain: 'Inspector', deputyChief: 'Deputy Superintendent of Police (DSP)', ...cmd('chief', ['Superintendent of Police (SP)', 'District Police Officer (SSP)', 'Deputy Inspector General (DIG)'], 'Inspector General of Police') },
      },
      fire: {
        name: 'Rescue 1122 (Emergency Service)', employer: (c) => `${town(c)} Rescue 1122 station`,
        titles: { recruit: 'Rescuer (trainee)', firefighter: 'Fire Rescuer', engineer: 'Emergency vehicle driver', inspector: 'Rescue and Safety Officer (fire safety)', investigator: 'Fire investigation officer', lieutenant: 'Lead Fire Rescuer', captain: 'Shift In-charge', battalion: 'Station Coordinator', deputyChief: 'District Emergency Officer', ...cmd('chief', ['Provincial Director, Rescue 1122'], 'Director General, Emergency Services (Rescue 1122)') },
      },
      ems: {
        name: 'Rescue 1122 ambulance service', employer: (c) => `${town(c)} Rescue 1122 ambulance station`,
        titles: { emt: 'Emergency Medical Technician', paramedic: 'Paramedic', criticalCare: 'Emergency medical officer', flight: 'Air ambulance paramedic', fto: 'Instructor, Emergency Services Academy', supervisor: 'Shift In-charge', captain: 'Station Coordinator', deputy: 'District Emergency Officer', ...cmd('chief', ['Provincial Director, Rescue 1122'], 'Director General, Emergency Services (Rescue 1122)') },
      },
      dispatch: { name: '15 / 1122 emergency control room', employer: (c) => `${town(c)} emergency control room`, titles: { trainee: 'Call taker (trainee)', telecommunicator: 'Emergency call taker', senior: 'Senior call taker', training: 'Trainer', supervisor: 'Control room in-charge', ...cmd('director', ['Head of the control room'], 'Director of Emergency Communications') } },
      prosecution: { name: 'Public Prosecution Department', employer: (c) => `${town(c)} District Public Prosecutor's office`, titles: { clerk: 'Prosecution clerk', ada: 'Assistant District Public Prosecutor', senior: 'Deputy District Public Prosecutor', trial: 'District Public Prosecutor', chiefDeputy: 'Additional Prosecutor General', ...cmd('first', ['Prosecutor General of the province'], 'Attorney General for Pakistan') } },
    }),
    NATIONAL_SERVICES: [],
    POLICE_UNITS: { k9: 'Police dog squad', swat: 'Elite Police Force (counter-terrorism)', traffic: 'Traffic police', narcotics: 'Anti-narcotics cell', gang: 'Crime Investigation Agency (CIA)', negotiator: 'Negotiation team', sro: 'Community policing (Dolphin Force)', instructor: 'the Police Training College', ia: 'Internal accountability branch', protection: 'Special Protection Unit (SPU)' },
    POLICE_BUREAUS: { homicide: 'Investigation wing (murder cell)', svu: 'Gender crime cell', property: 'Investigation wing (theft)', robbery: 'Anti-Vehicle Lifting / robbery cell', cyber: 'FIA Cyber Crime Wing (NCCIA)' },
    VOLUNTEER_MEDAL: 'Civil Defence volunteer certificate',

    /* The Pakistan Armed Forces */
    FORCES: {
      pay: 0.3, exposure: 0.4,
      // A volunteer force: the National Service Ordinance of 1970 allows a call-up but has never been used.
      conscription: null,
      branches: {
        army: { name: 'Pakistan Army', icon: '🇵🇰', motto: 'Faith, Piety, Jihad in the way of God (Iman, Taqwa, Jihad fi Sabilillah)', basic: 'recruit training at a regimental centre', officerSchool: 'the Pakistan Military Academy, Kakul', enlisted: ENLISTED, officer: OFFICERS },
        navy: { name: 'Pakistan Navy', icon: '⚓', motto: 'Faith, Piety, Jihad in the way of God', basic: 'PNS Himalaya, Karachi', officerSchool: 'the Pakistan Naval Academy (PNS Rahbar), Karachi', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Pakistan Air Force', icon: '✈️', motto: 'Faith, Piety, Jihad in the way of God', basic: 'PAF airmen\'s training, Korangi Creek', officerSchool: 'the PAF Academy, Risalpur', enlisted: AIR_ENLISTED, officer: AIR_OFFICERS },
        guard: { name: 'Pakistan Army Reserve (and the National Guard)', icon: '🛡️', motto: 'Faith, Piety, Jihad in the way of God', basic: 'reserve refresher training', officerSchool: 'the Pakistan Military Academy, Kakul', enlisted: ENLISTED, officer: OFFICERS },
      },
      bases: {
        army: [['rawalpindi', 'General Headquarters (GHQ), Rawalpindi'], ['peshawar', 'XI Corps, Peshawar'], ['lahore', 'IV Corps, Lahore'], ['karachi', 'V Corps, Karachi'], ['quetta', 'XII Corps, Quetta'], ['multan', 'II Corps, Multan'], ['gilgit', 'Force Command Northern Areas, Gilgit']],
        navy: [['karachi', 'PNS Dockyard, Karachi'], ['karachi', 'Jinnah Naval Base, Ormara']],
        airforce: [['sargodha', 'PAF Base Mushaf, Sargodha'], ['karachi', 'PAF Base Masroor, Karachi'], ['peshawar', 'PAF Base Peshawar'], ['rawalpindi', 'PAF Base Nur Khan, Chaklala']],
      },
      overseas: {
        army: [['DR Congo', 'UN mission (MONUSCO)', 1, false], ['Central African Republic', 'UN mission (MINUSCA)', 1, false], ['South Sudan', 'UN mission (UNMISS)', 1, false], ['Saudi Arabia', 'training and advisory mission', 1, false]],
        navy: [['Arabian Sea', 'Combined Task Force 150', 1, false]],
        airforce: [],
      },
    },
    MIL_SPECIAL: { drill: { names: 'Regimental centre instructor' }, recruiter: { names: 'Army Selection and Recruitment Centre officer' }, honorGuard: { names: 'Guard of honour at the Quaid\'s Mausoleum', desc: 'The Defence Day and Pakistan Day parades and the changing of the guard at Mazar-e-Quaid.' }, rotc: { names: 'Instructor, Pakistan Military Academy' }, joint: { names: 'Staff officer, Joint Staff Headquarters' }, fellow: { names: 'Fellow, National Defence University' }, commissioning: 'commission from the ranks', chiefs: { army: 'Chief of Army Staff', navy: 'Chief of the Naval Staff', airforce: 'Chief of the Air Staff' }, chairman: 'Chief of Defence Forces' },
    PME: { enlisted: ['Junior leaders\' course', 'Havildar course', 'JCO course', 'Senior JCO course', 'Subedar Major course'], officer: ['Young officers\' course', 'Command and Staff College, Quetta', 'National Defence University, Islamabad'] },
    QUALS: { airborne: 'Parachute course (Peshawar)', rangerSchool: 'Commando course (Cherat)', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance course', combatDiver: 'Combat diver course', dli: 'Language course (National University of Modern Languages)', instructor: 'Instructors\' course', sere: 'High-altitude warfare course (Siachen)', expertBadge: 'SSG badge' },
    SOF: {
      ranger: sf('Special Service Group (SSG)', 'the SSG selection and commando course', 'SSG, Cherat', 'SSG badge', 'Counter-terrorism in the tribal districts and Balochistan.', ['an operation in North Waziristan']),
      seal: sf('Special Service Group Navy (SSGN)', 'the SSGN course', 'SSGN, Karachi', 'SSGN badge', 'Naval commandos and divers.', ['a boarding in the Arabian Sea']),
    },
    MIL_UNITS: { ground: ['X Corps (Rawalpindi)', 'XI Corps (Peshawar)', '1st Armoured Division', '111th Infantry Brigade'], naval: ['PNS Tughril (frigate)', 'PNS Hamza (Agosta-90B submarine)', 'PNS Babur (corvette)'], air: ['No. 9 Squadron "Griffins" (F-16)', 'No. 16 Squadron "Black Panthers" (JF-17)', 'No. 6 Squadron "Antelopes" (C-130)'] },
    MIL_SUMMARY: 'a summary trial by your commanding officer (Pakistan Army Act 1952)',
    SERVICE_TERMS: { maxYears: { enlisted: 30, officer: 35 }, ages: { enlisted: 52, officer: 55, flag: 60 }, join: { enlisted: [17, 23], officer: [17, 22] }, name: 'regular service' },
    MILITARY_JUSTICE: { code: 'the Pakistan Army Act 1952', court: 'a Field General Court Martial', prison: 'military detention', counsel: 'a defending officer' },
    VETTING: { form: 'security clearance (ISI / IB vetting)', publicTrust: 'Restricted', secret: 'Secret', topSecret: 'Top Secret' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'the Pakistan Military Academy, Kakul', navy: 'the Pakistan Naval Academy, Karachi', airforce: 'the PAF Academy, Risalpur' },
    THEATERS: [
      { id: 'ttp', name: 'the fight against the Pakistani Taliban (TTP)', adversary: 'the TTP', intensity: 2, home: 0.2, weight: 35, internal: true },
      { id: 'baloch', name: 'the insurgency in Balochistan', adversary: 'Baloch separatists', intensity: 1, home: 0.1, weight: 20, internal: true },
      { id: 'kashmir', name: 'a border war with India', adversary: 'India', intensity: 3, home: 0.2, weight: 10 },
    ],
    WAR_START_CHANCE: 0.008,
    MEDALS: {
      moh: { name: 'Nishan-e-Haider', ribbon: R('#01411c', '#ffffff', '#01411c') }, serviceCross: { name: 'Hilal-e-Jurat' }, silverStar: { name: 'Sitara-e-Jurat' },
      dsm: { name: 'Hilal-e-Imtiaz (Military)' }, legionOfMerit: { name: 'Sitara-e-Imtiaz (Military)' }, bronzeStar: { name: 'Tamgha-e-Jurat' },
      purpleHeart: null, msm: { name: 'Tamgha-e-Imtiaz (Military)' }, commendation: { name: 'Imtiazi Sanad (mention in despatches)' }, achievement: { name: 'Chief of Army Staff Commendation Card' },
      combatAction: null, goodConduct: { name: 'Tamgha-e-Khidmat (long service)' }, humanitarian: null, expeditionary: { name: 'UN peacekeeping medal' }, ndsm: null,
    },
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'TI', name: 'Tamgha-e-Imtiaz (TI)', min: 40, ribbon: R('#01411c', '#ffffff', '#01411c') },
        { id: 'pride', name: 'Pride of Performance', min: 80, ribbon: R('#01411c', '#ffffff', '#01411c') },
        { id: 'SI', name: 'Sitara-e-Imtiaz (SI)', min: 130, ribbon: R('#01411c', '#ffffff', '#01411c') },
        { id: 'HI', name: 'Hilal-e-Imtiaz (HI)', min: 190, ribbon: R('#01411c', '#ffffff', '#01411c') },
        { id: 'NI', name: 'Nishan-e-Imtiaz (NI)', min: 260, ribbon: R('#ffffff', '#01411c', '#ffffff') },
      ],
    },
    PARDON: 'the President of Pakistan (Article 45)',
    COMBAT_TEMPO: 0.35,
    MIL_PENSIONS: { name: 'Armed Forces pension', rate: 0.025, cap: 0.7, vest: 15, immediate: { enlisted: 15, officer: 20 }, deferredAge: 55, lumpSum: 0.35 },
    DIRECT_ENTRY: {
      police: [
        { id: 'pspAsp', name: 'Police Service of Pakistan (ASP, through the CSS examination)', levelId: 'deputyChief', education: 'bachelor', maxAge: 30, odds: 0.02, school: 'a year and a half at the National Police Academy, Islamabad' },
        { id: 'directSi', name: 'Direct-entry Sub-Inspector (provincial Public Service Commission)', levelId: 'lieutenant', education: 'bachelor', maxAge: 28, odds: 0.08, school: 'the Police Training College, Sihala' },
      ],
    },
    BENCHES: {
      route: 'career', appointedBy: 'the High Court', retire: 60,
      school: { name: 'the provincial Judicial Academy', exam: 'the Civil Judge-cum-Judicial Magistrate examination', years: 1, maxAge: 35, practiceInstead: 2, stipend: 8000, minSmarts: 60 },
      ladder: [
        { id: 'civil', name: 'Civil Judge-cum-Judicial Magistrate', icon: '⚖️', salary: 18000, entry: true },
        { id: 'senior', name: 'Senior Civil Judge', icon: '🔨', salary: 24000, after: 8 },
        { id: 'district', name: 'District and Sessions Judge', icon: '📜', salary: 32000, after: 15 },
        { id: 'high', name: 'Justice of the High Court', icon: '🏛️', salary: 45000, pick: 'nominated', minYears: 20, appointedBy: 'the Judicial Commission of Pakistan' },
      ],
    },
  },
};
