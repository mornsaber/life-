/**
 * Egypt, built on the Philippines: a presidential republic of 27
 * governorates under appointed governors (the elected local councils have not
 * sat since 2011), a House of Representatives and a Senate, one national
 * police under the Ministry of the Interior organised in governorate security
 * directorates and district police stations (aqsam), the Civil Protection
 * Authority for fires, the Egyptian Ambulance Organization (123), the
 * National Organization for Social Insurance under Law 148 of 2019, the
 * Universal Health Insurance rolling out governorate by governorate, a very
 * large informal economy, and conscription of men by education.
 *
 * Amounts are Egyptian pounds converted at about E£5 per US$ at PPP (World
 * Bank 2023 order of magnitude; approximate after the 2023–24 devaluations),
 * 2025 rates. Earlier Egypt (the Khedivate, the British occupation of 1882, the
 * kingdom of 1922, 1952, Suez, 1967, 1973, 2011) is in world/Eras.js,
 * CountryEpisodes.js and RegionalEpisodes.js. See docs/ADDING-A-COUNTRY.md.
 */

const EGP = 5;
const ppp = (local) => Math.round(local / EGP);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Private-sector minimum wage from March 2025: E£7,000 a month.
const MIN_MONTH = 7000;
// Social insurance wage ceiling 2025: E£14,500 a month.
const CEILING = 14500 * 12;
const gov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.1 * 0.3, salesTax: 0.14, rightToWork: false, cannabis: false, dui: { fineMult: 1, suspendYears: 1 }, minWage: ppp(MIN_MONTH * 12 / 2300), population: 'large', disasters: { flood: 0.01, earthquake: 0.01 }, ...extra });
const ENLISTED = ['Jundi (Private)', 'Areef (Corporal)', 'Raqib (Sergeant)', 'Raqib Awwal (Staff Sergeant)', 'Musa\'id (Warrant Officer)', 'Musa\'id Awwal (Chief Warrant Officer)', 'Musa\'id Mumtaz', 'Senior Musa\'id', 'Sergeant Major of the Forces'];
const OFFICERS = ['Mulazim (Second Lieutenant)', 'Mulazim Awwal (Lieutenant)', 'Naqib (Captain)', 'Ra\'id (Major)', 'Muqaddam (Lieutenant Colonel)', 'Aqid (Colonel)', 'Amid (Brigadier)', 'Liwa (Major General)', 'Fariq (Lieutenant General)', 'Fariq Awwal (General)'];
const NAVY_OFFICERS = ['Mulazim (Ensign)', 'Mulazim Awwal (Lieutenant, junior)', 'Naqib (Lieutenant)', 'Ra\'id (Lieutenant Commander)', 'Muqaddam (Commander)', 'Aqid (Captain)', 'Amid (Commodore)', 'Liwa Bahri (Rear Admiral)', 'Fariq Bahri (Vice Admiral)', 'Fariq Awwal (Admiral)'];
const town = (c) => c.split(',')[0];
const only = (mine) => (b) => ({ ...Object.fromEntries(Object.keys(b ?? {}).map((k) => [k, null])), ...mine });

export const EG = {
  id: 'EG',
  basedOn: 'PH',
  groups: [],
  agreements: [],
  licenceExchange: [],
  peers: [],
  religion: { sunni: 90, orthodoxChristian: 9, catholic: 0.5, none: 0.5 },
  farm: { price: 40000, unit: 'ha', plots: [0.5, 1, 2, 4, 8], prod: 0.6, grass: 0.4, drought: 0.6, flood: 0.4, crops: ['wheat', 'rice', 'cotton', 'vegetables', 'orchard'] },
  monarchy: false,
  country: {
    name: 'Egypt',
    flag: '🇪🇬',
    demonym: 'Egyptian',
    capital: 'Cairo',
    currency: { code: 'EGP', symbol: 'E£', perUsd: EGP },
    languages: ['Arabic'],
    emergency: '122 / 123 / 180',
    retirementAge: 60,
    informality: 0.6,
    tax: {
      // Law 7 of 2024: E£20,000 personal exemption and a zero band to E£40,000, then 10% to 27.5% above E£1.2 million.
      allowance: ppp(60000),
      brackets: [[ppp(15000), 0.1], [ppp(15000), 0.15], [ppp(130000), 0.2], [ppp(200000), 0.225], [ppp(800000), 0.25], [Infinity, 0.275]],
      // Law 148 of 2019: the employee pays 11% of insurable pay, up to the ceiling.
      contributions: [{ name: 'Social insurance (NOSI, 11%)', rate: 0.11, from: 0, to: ppp(CEILING) }],
      label: 'Egyptian Tax Authority',
    },
    // NOSI old-age pension: 2% of average insurable pay for each year (up to 80%), at 60 (rising to 65 by 2040), after 15 years (rising).
    pension: { kind: 'tiered', name: 'NOSI old-age pension (Law 148 of 2019)', basic: 0, years: 15, cap: ppp(CEILING), accrual: 0.02, ages: [60, 60] },
    employerSuper: 0.1875,
    health: { name: 'Health Insurance Organization and public hospitals (Universal Health Insurance in the pilot governorates)', short: 'public health insurance', deductible: 0, coinsurance: 0.4, oopMax: ppp(20000) },
    childBenefit: { amount: ppp(900 * 12), phaseOutFrom: ppp(MIN_MONTH * 12 * 2), name: 'Takaful and Karama cash support' },
    terms: {
      'Federal government': 'Central government', 'State government': 'Governorate', 'Federal income tax': 'Salary tax', 'State income tax': 'Salary tax',
      'Social Security': 'NOSI', '401(k)': 'private insurance fund', IRA: 'private pension policy', IRS: 'the Egyptian Tax Authority', Medicaid: 'state-funded treatment (ala nafaqat al-dawla)', Medicare: 'the Health Insurance Organization', 'GI Bill': 'armed forces education support',
      'SSS pension': 'NOSI pension', SSS: 'NOSI', PhilHealth: 'the Health Insurance Organization', 'Pag-IBIG': 'the Social Housing Fund',
    },
    names: {
      male: ['Mohamed', 'Ahmed', 'Mahmoud', 'Mostafa', 'Amr', 'Karim', 'Omar', 'Khaled', 'Tarek', 'Hany', 'Sherif', 'Ashraf', 'Mina', 'Bishoy', 'Youssef', 'Ali'],
      female: ['Fatma', 'Mona', 'Yasmin', 'Heba', 'Nada', 'Hoda', 'Dina', 'Rania', 'Nourhan', 'Mariam', 'Aya', 'Salma', 'Marina', 'Sara', 'Esraa', 'Shaimaa'],
      last: ['Mohamed', 'Ahmed', 'Hassan', 'Ibrahim', 'Mahmoud', 'Abdel Rahman', 'El-Sayed', 'Mostafa', 'Fawzy', 'Salah', 'Gamal', 'Farouk', 'Mansour', 'Girgis', 'Hanna', 'Soliman'],
    },
    provinces: {
      'EG-C': gov('Cairo Governorate', { population: 'mega' }),
      'EG-ALX': gov('Alexandria Governorate', { population: 'enterprise', disasters: { flood: 0.03 } }),
      'EG-JS': gov('South Sinai Governorate', { population: 'small' }),
      'EG-ASN': gov('Aswan Governorate', { population: 'medium' }),
      'EG-GZ': gov('Giza Governorate', { population: 'mega' }),
      'EG-PTS': gov('Port Said Governorate', { population: 'medium' }),
      'EG-SUZ': gov('Suez Governorate', { population: 'medium' }),
      'EG-LX': gov('Luxor Governorate', { population: 'medium' }),
      'EG-DK': gov('Dakahlia Governorate', { population: 'enterprise' }),
      'EG-GH': gov('Gharbia Governorate', { population: 'enterprise' }),
      'EG-AST': gov('Asyut Governorate', { population: 'enterprise' }),
    },
    cities: {
      cairo: { name: 'Cairo', icon: '🏛️', type: 'High-cost metro', state: 'EG-C', col: 0.5, market: 0.5, locality: 0.14, transit: 45, fare: ppp(4000), walkable: true, size: 'mega', population: [10000000, 22000000] },
      alexandria: { name: 'Alexandria', icon: '⚓', type: 'Coastal metro', state: 'EG-ALX', col: 0.45, market: 0.42, locality: 0.12, transit: 25, fare: ppp(3000), walkable: true, size: 'enterprise', population: [5400000, 5400000] },
      sharm: { name: 'Sharm El-Sheikh', icon: '🏖️', type: 'Small town', state: 'EG-JS', col: 0.55, market: 0.5, locality: 0.12, transit: 5, fare: ppp(2000), walkable: false, size: 'small', population: [75000, 75000] },
      aswan: { name: 'Aswan', icon: '🐪', type: 'Mid-size city', state: 'EG-ASN', col: 0.35, market: 0.3, locality: 0.1, transit: 5, fare: ppp(1500), walkable: true, size: 'medium', population: [300000, 300000] },
      giza: { name: 'Giza', icon: '🔺', type: 'Major metro', state: 'EG-GZ', col: 0.45, market: 0.45, locality: 0.13, transit: 35, fare: ppp(3500), walkable: true, size: 'enterprise', population: [4000000, 9000000] },
      portsaid: { name: 'Port Said', icon: '🚢', type: 'Coastal metro', state: 'EG-PTS', col: 0.4, market: 0.38, locality: 0.12, transit: 10, fare: ppp(2000), walkable: true, size: 'medium', population: [750000, 750000] },
      suez: { name: 'Suez', icon: '⛴️', type: 'Mid-size city', state: 'EG-SUZ', col: 0.38, market: 0.35, locality: 0.11, transit: 8, fare: ppp(1800), walkable: true, size: 'medium', population: [750000, 750000] },
      luxor: { name: 'Luxor', icon: '🏺', type: 'Mid-size city', state: 'EG-LX', col: 0.36, market: 0.33, locality: 0.11, transit: 5, fare: ppp(1500), walkable: true, size: 'medium', population: [500000, 500000] },
      mansoura: { name: 'Mansoura', icon: '🌾', type: 'Mid-size city', state: 'EG-DK', col: 0.34, market: 0.3, locality: 0.1, transit: 8, fare: ppp(1500), walkable: true, size: 'medium', population: [600000, 600000] },
      tanta: { name: 'Tanta', icon: '🕌', type: 'Mid-size city', state: 'EG-GH', col: 0.33, market: 0.3, locality: 0.1, transit: 8, fare: ppp(1500), walkable: true, size: 'medium', population: [450000, 450000] },
      asyut: { name: 'Asyut', icon: '⛪', type: 'Mid-size city', state: 'EG-AST', col: 0.32, market: 0.28, locality: 0.1, transit: 6, fare: ppp(1400), walkable: true, size: 'medium', population: [450000, 450000] },
    },
    hometowns: ['cairo', 'cairo', 'cairo', 'giza', 'giza', 'alexandria', 'alexandria', 'mansoura', 'tanta', 'asyut', 'portsaid', 'suez', 'luxor', 'aswan'],
    population: { 'EG-C': 10.0e6, 'EG-ALX': 5.4e6, 'EG-JS': 0.1e6, 'EG-ASN': 1.6e6, 'EG-GZ': 9.0e6, 'EG-PTS': 0.75e6, 'EG-SUZ': 0.75e6, 'EG-LX': 1.3e6, 'EG-DK': 6.8e6, 'EG-GH': 5.2e6, 'EG-AST': 4.7e6 },
  },
  offices: {
    eg_mp: { country: 'EG', name: 'Member of the House of Representatives', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: 30000, minAge: 25, residency: 1, cost: 150000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    eg_senator: { country: 'EG', name: 'Member of the Senate (Majlis al-Shuyukh)', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: 30000, minAge: 35, residency: 1, cost: 200000, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    eg_president: { country: 'EG', name: 'President of Egypt', icon: '🇪🇬', level: 5, term: 6, termLimit: 2, salary: 60000, minAge: 40, residency: 1, cost: 15000000, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    JUSTICE: { trial: 'bench', death: { status: 'active', method: 'hanging' }, sentence: 1.2, jail: (c) => `${town(c)} police station holding cells (pretrial detention)`, prison: 'a reform and rehabilitation centre', legalAid: 'a court-appointed lawyer (Bar Association)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Bankruptcy (Law 11 of 2018)', wait: 5 }, plan: { name: 'Restructuring (Law 11 of 2018)', years: 3, wait: 3 }, homestead: 0, wildcard: ppp(20000), creditYears: 5 },
    INHERITANCE: { name: 'no inheritance tax (shares fixed by Islamic law for Muslims)', exemption: Infinity, brackets: [[Infinity, 0]] },
    UNEMPLOYMENT: { name: 'Unemployment benefit (NOSI)', rate: 0.6, cap: ppp(CEILING), years: 0.5 },
    SEVERANCE: { perYear: 2 / 12, base: 0 },
    DISABILITY: { name: 'NOSI disability pension', rate: 0.65, floor: ppp(MIN_MONTH * 6), cap: ppp(CEILING * 0.8), minYears: 1, odds: 0.6, stages: ['Medical commission (General Authority for Health Insurance)', 'Appeal committee', 'Labour court'] },
    SELF_EMPLOYED: { name: 'NOSI insurance for employers and the self-employed', rate: 0.21, cap: ppp(CEILING) },
    CREDIT: { name: 'credit score (I-Score)' },
    SMALL_BIZ_LOAN: 'MSMEDA small enterprise loan',
    VETERANS: { orgs: ['Association of October War veterans', 'Armed Forces Officers\' Club'], care: 'the armed forces hospitals' },
    STOCK_INDEX: 'EGX 30',
    MORTGAGES: { closing: 0.03, stress: 0.03, products: { bank: { name: 'Bank mortgage (Mortgage Finance Law)', years: 15, rateAdj: 0.04, minDown: 0.2, minScore: 600, maxDti: 0.4, arm: true, reset: 1 }, social: { name: 'Social Housing Fund unit (subsidised, 8%)', years: 20, rateAdj: -0.1, minDown: 0.15, minScore: 500, maxDti: 0.25 } } },
    UNIONS: { police: null, fire: null, ems: 'Egyptian Nursing Syndicate', health: 'Egyptian Medical Syndicate', education: 'Teachers\' Syndicate', public: 'Egyptian Trade Union Federation', prisons: null, transport: 'General Union of Land Transport Workers', rail: 'Railway workers\' union (ETUF)', aviation: 'Civil Aviation Workers\' Union', pilots: 'Egyptian Air Line Pilots Association', trades: 'Building and Woodworkers\' Union', industry: 'General Union of Textile Workers', retail: 'Commercial Workers\' Union', hospitality: 'Tourism and Hotels Workers\' Union', services: 'Egyptian Trade Union Federation', media: 'Egyptian Journalists\' Syndicate', tech: 'Engineers\' Syndicate', arts: 'Actors\' Syndicate', postal: 'Postal Workers\' Union' },
    CADETS: { jrotc: 'military education in secondary schools (tarbiya askariya)', seaCadets: 'Egyptian Sea Scouts' },
    FOREIGN_SERVICE_EXAM: 'Ministry of Foreign Affairs attaché competition',
    PROSECUTORS: ['Public Prosecution (al-Niyaba al-Amma)', 'Bar Association legal aid', 'Social defence (probation)'],
    VOLUNTEER_SERVICES: { fire: null, police: null, sar: 'Egyptian Red Crescent search and rescue', ambulance: 'Egyptian Red Crescent volunteers', wildland: null, auxiliary: null, cap: null, cert: 'Civil Protection volunteers', redcross: 'Egyptian Red Crescent', skiPatrol: null, mrc: null },
    VOLUNTEER_PARENTS: { sar: { name: 'the Egyptian Red Crescent', level: 'national', funds: 0.6, grant: null } },
    NATIONAL_SERVICE: { overseas: null, domestic: 'Public service (al-khidma al-amma) for women graduates' },
    ACCOUNTS: { dc: 'private insurance fund (sanduq khass)', roth: { name: 'Brokerage account (EGX)', limit: ppp(10000000) }, traditional: { name: 'Life and pension policy', limit: ppp(10000), share: 0.15 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'Thanaweya Amma (general secondary certificate)', prep: { name: 'private lessons (durus khususiya)', cost: ppp(30000) }, weight: 0.95 },
    AVIATION_AUTHORITY: 'Egyptian Civil Aviation Authority',
    COUNTY: 'Markaz (district)',
    LONG_TERM_CARE: { name: 'family care (a few Ministry of Social Solidarity homes)', covers: 0.03, safetyNet: 'the Ministry of Social Solidarity' },
    WORKPLACE: { equality: 'the labour courts', reservist: 'call-up leave (Military Service Law)', labourBoard: 'the labour courts' },
    EQUIPMENT: { 'Digital radio + body camera kit': 'Police radio', 'Patrol sedan': 'Police patrol car (Hyundai Elantra)', 'Police SUV': 'Police pickup (Toyota Hilux)', 'Pumper engine': 'Civil Protection fire engine', '100-ft aerial ladder truck': 'Civil Protection ladder truck', HMMWV: 'HMMWV (M1151)', JLTV: 'Temsah armoured vehicle', 'M2 Bradley': 'YPR-765', Stryker: 'Fahd APC', 'M1A2 Abrams': 'M1A1 Abrams (built in Egypt)', 'F-16': 'F-16C/D Block 40', 'F-35A': 'Dassault Rafale', 'C-130J': 'C-130H', 'MH-60R Seahawk': 'SH-2G Super Seasprite', 'F/A-18E/F Super Hornet': 'MiG-29M', 'AAV-7 amphibious assault vehicle': 'BMP-1' },
    LOCAL_ENTITIES: { sole: 'Sole proprietorship (munsha\'a fardiya)', llc: 'Limited liability company (sharika dhat mas\'uliya mahduda)', ccorp: 'Joint-stock company (sharika musahama)' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Managing Director (al-udw al-muntadab)' },

    /* Schools and credentials */
    EDUCATION: {
      tuition: { community: ppp(5000), technical: ppp(8000), online: ppp(6000), state: ppp(2000), private: ppp(120000), elite: ppp(2000) },
      schools: { community: 'Technical Institute (two years)', technical: 'Egypt-Japan University of Science and Technology', online: 'Open education (Cairo University)', state: 'Ain Shams University', private: 'The American University in Cairo', elite: 'Cairo University', academy: 'the Egyptian Military Academy, Heliopolis' },
      words: { 'High School': 'Secondary School (thanawi)', 'high-school diploma': 'Thanaweya Amma certificate', 'high school': 'secondary school', GED: 'literacy and adult education certificate' },
      licenses: {
        'State Bar License': 'Lawyer (Egyptian Bar Association)', 'Medical License (MD)': 'Licence to practise (Ministry of Health and Medical Syndicate)', 'Board Certification': 'Egyptian Fellowship', 'Certified Public Accountant (CPA)': 'Registered accountant (Egyptian Society of Accountants and Auditors)',
        'Peace Officer (POST Basic Academy)': 'Police Academy graduate', 'Registered Nurse (RN)': 'Nursing Syndicate licence', 'Commercial Driver License (Class A)': 'Professional driving licence (1st degree)', 'Commercial Driver License (Class B)': 'Professional driving licence (2nd degree)', 'Driver\'s License (Class D)': 'Private driving licence (rukhsa khassa)', 'Learner\'s Permit': 'Driving school certificate',
        'Professional Engineer (PE)': 'Engineers\' Syndicate membership', 'EMT (NREMT)': 'Ambulance technician (EAO)', 'Paramedic (NRP)': 'Emergency medical technician (EAO, advanced)', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacist (Pharmacists\' Syndicate)',
      },
    },
    SHORT_CYCLE: 'Technical diploma (two-year institute)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Private driving licence', 'Heavy goods vehicle licence (articulated)': 'Professional licence (1st degree)', 'Heavy goods vehicle licence (rigid)': 'Professional licence (2nd degree)', 'Bus & coach licence': 'Professional licence (1st degree, passengers)', 'Security licence': 'Ministry of Interior security guard permit', 'Construction site safety card': 'Occupational safety certificate' },
    PROFESSIONAL_DEGREES: { jd: 'Licence in law (LLB) + Bar training', md: 'MBBCh (six years and a house year)' },
    UNDERGRAD_ENTRY: { jd: 4, md: 7 },
    APPRENTICESHIP_SYSTEMS: { name: 'Mubarak-Kohl dual system (technical secondary)', years: 3, pay: ppp(MIN_MONTH * 4), exam: 'technical diploma' },

    /* Moving here */
    WORKING_HOLIDAY: null,
    IMMIGRATION: {
      visas: {
        work: { name: 'Work permit (Ministry of Manpower) and residence', odds: 0.6, years: 1, degree: true, fee: 100 },
        transfer: { name: 'Work permit (foreign company)', odds: 0.75, years: 1, fee: 100 },
        student: { name: 'Student residence (Al-Azhar or university)', odds: 0.85, years: 4, postStudy: 0, fee: 50 },
        family: { name: 'Residence for the spouse of an Egyptian', odds: 0.85, years: 3, fee: 50 },
        retiree: { name: 'Tourist residence (owners of property)', odds: 0.8, amount: ppp(500000), minAge: 50, permanent: false, fee: 100 },
      },
      pr: { name: 'Special residence (ten years)', years: 10, fee: 300 },
      // Law 26 of 1975: ten years' residence; a foreign wife after two years of marriage.
      nat: { years: 10, married: 2, needsPR: false, fromArrival: true, prMin: 0, fee: 200 },
      dualIn: true, dualOut: true, birthright: false, prLapse: 1,
      intlTuition: { mult: 3 },
    },
    ASYLUM: { name: 'UNHCR registration (yellow card)', odds: 0.5, decision: 2, workAfter: 99, prYears: 0, support: 0 },
    LICENCE_EXCHANGE: [],
    PEERS: [],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'Birth registration at an Egyptian consulate', fee: 10, deadline: true },
    PARENT_VISAS: { name: 'Family residence (parent)', needs: 'citizen', odds: 0.7, wait: 1, fee: 50 },
    DIASPORA: { share: 0.06, from: [['SD', 4], ['SY', 2], ['PS', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      lower: { name: 'House of Representatives (Majlis al-Nuwwab)', seats: 596, presiding: 'Speaker of the House of Representatives', office: 'eg_mp' },
      upper: { name: 'Senate (Majlis al-Shuyukh)', seats: 300, presiding: 'President of the Senate', office: 'eg_senator' },
      exec: 'President of Egypt', execOffice: 'eg_president', veto: true,
    },
    PARTY_NAMES: { labor: 'Egyptian Social Democratic Party', business: 'Nation\'s Future Party (Mostaqbal Watan)' },
    CORPORATE_RATE: 0.225,
    HEALTH_SYSTEMS: { wait: 6, waitName: 'public hospital waiting list', private: { name: 'Private medical insurance', premium: ppp(25000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons', 'fire'], association: [] },
    AGENCIES: only({
      fbi: { name: 'General Directorate of Criminal Investigation (Mabahith)', employers: ['Criminal Investigation — Cairo Security Directorate', 'Criminal Investigation — Alexandria Security Directorate'], titles: { trainee: 'Detective officer (Mulazim)', agent: 'Detective officer (Naqib)', senior: 'Head of investigations unit (Ra\'id)', bau: 'Forensic psychologist (Medico-Legal Authority)', ssa: 'Head of Criminal Investigation, district (Muqaddam)', asac: 'Deputy Director (Aqid)', sac_cmd1: 'Director of Criminal Investigation, governorate (Amid)', sac_cmd2: 'Deputy Director-General (Liwa)', sac_cmd3: 'Assistant Minister for Public Security', sac: 'Director-General of Criminal Investigation' } },
      dea: { name: 'Anti-Narcotics General Administration', employers: ['Anti-Narcotics — Cairo', 'Anti-Narcotics — Sinai'] },
      usss: { name: 'Republican Guard (presidential protection)', employers: ['Republican Guard — Heliopolis Palace'] },
      borderPatrol: { name: 'Passports, Immigration and Nationality Administration', employers: ['Cairo International Airport passport control', 'Nuweiba port passport control'] },
      federalPrisons: { name: 'Community Protection Sector (prisons)', employers: ['Tora Prison complex', 'Wadi el-Natrun Reform and Rehabilitation Centre'] },
      postal: { name: 'Egypt Post', employers: ['Egypt Post — Cairo head office (Ataba)'] },
      benefitsClaims: { name: 'National Organization for Social Insurance (NOSI)', employers: ['NOSI insurance office'] },
      caseOfficer: { name: 'General Intelligence Directorate (Mukhabarat)', employers: ['General Intelligence — Cairo'] },
      intelligence: { name: 'National Security Agency (Amn al-Watani)', employers: ['National Security — Cairo'] },
      meteorology: { name: 'Egyptian Meteorological Authority', employers: ['EMA — Cairo'] },
      regulatory: { name: 'Financial Regulation (Central Bank of Egypt · Financial Regulatory Authority · Tax Authority)', employers: ['Central Bank of Egypt', 'Financial Regulatory Authority'] },
      foreignService: { name: 'Ministry of Foreign Affairs', employers: ['Ministry of Foreign Affairs — Cairo (Maspero)'] },
      parkService: { name: 'Nature Conservation Sector rangers', employers: ['Ras Mohammed National Park', 'Wadi El Gemal National Park'] },
      airTrafficControl: { name: 'National Air Navigation Services Company', employers: ['Cairo Area Control Centre'] },
      nationalLab: { name: 'National Research Centre', employers: ['National Research Centre — Dokki'] },
      oig: { name: 'Accountability State Authority', employers: ['ASA — Cairo'] },
    }),
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, corrections: null,
      education: { name: 'Ministry of Education and Technical Education', employer: (c) => `${town(c)} Educational Administration — government school`, titles: { sub: 'Contract teacher (bil-hissa)', teacher: 'Teacher (mudarris)', senior: 'Senior Teacher (mudarris awwal)', coach: 'Subject inspector (muwajjih)', specialist: 'Senior Teacher A', chair: 'Expert teacher', ap: 'Deputy Head (wakil)', principal: 'Head (mudir madrasa)', director: 'Director of the Educational Administration', assistantSuper: 'Deputy Director of the Directorate', ...cmd('superintendent', ['Undersecretary of the Ministry (governorate directorate)'], 'Deputy Minister of Education') } },
      municipalAdmin: { name: 'Local administration (city council)', employer: (c) => `${town(c)} City Council (majlis al-madina)`, titles: { clerk: 'Clerk (muwazzaf)', deputyClerk: 'Administrative officer', cityClerk: 'Secretary-General of the city', analyst: 'Accountant', seniorAnalyst: 'Chief Accountant', financeDirector: 'Director of Finance', manager: 'Head of the district (ra\'is al-hayy)', acm: 'Deputy Head of the city', ...cmd('cityManager', ['Head of the city (ra\'is al-madina)', 'Secretary-General of the governorate'], 'Governor (appointed by the President)') } },
      police: {
        name: 'Egyptian National Police', employer: (c) => `${town(c)} Security Directorate — police station (qism)`,
        titles: { recruit: 'Police conscript (amn markazi)', officer: 'Police secretary (amin shurta)', senior: 'Senior police secretary', detective: 'Criminal investigation officer (Mulazim)', seniorDetective: 'Criminal investigation officer (Naqib)', detSergeant: 'Head of investigations, qism (Ra\'id)', detLieutenant: 'Head of investigations, markaz (Muqaddam)', detCaptain: 'Deputy Director of Criminal Investigation (Aqid)', sergeant: 'Mulazim (Police Academy graduate)', lieutenant: 'Naqib', captain: 'Ra\'id (station head, ma\'mur qism)', deputyChief: 'Muqaddam', ...cmd('chief', ['Aqid', 'Amid', 'Liwa (Director of the Security Directorate)'], 'Minister of the Interior') },
      },
      fire: {
        name: 'Civil Protection Authority', employer: (c) => `${town(c)} Civil Protection Directorate — station`,
        titles: { recruit: 'Civil Protection conscript', firefighter: 'Firefighter (amin)', engineer: 'Fire engine driver', inspector: 'Fire prevention officer', investigator: 'Fire investigator (Mulazim)', lieutenant: 'Station officer (Naqib)', captain: 'Station head (Ra\'id)', battalion: 'Sector commander (Muqaddam)', deputyChief: 'Deputy Director (Amid)', ...cmd('chief', ['Director of Civil Protection, governorate (Liwa)'], 'Assistant Minister for Civil Protection') },
      },
      ems: {
        name: 'Egyptian Ambulance Organization (123)', employer: (c) => `Egyptian Ambulance Organization — ${town(c)} point`,
        titles: { emt: 'Ambulance technician (musif)', paramedic: 'Senior ambulance technician', criticalCare: 'Emergency physician', flight: 'Air ambulance technician', fto: 'Training centre instructor', supervisor: 'Point supervisor', captain: 'Sector head', deputy: 'Governorate ambulance director', ...cmd('chief', ['Deputy Chairman'], 'Chairman of the Egyptian Ambulance Organization') },
      },
      dispatch: { name: '122 / 123 / 180 operations room', employer: (c) => `Operations room — ${town(c)}`, titles: { trainee: 'Operator (trainee)', telecommunicator: 'Operator', senior: 'Senior operator', training: 'Trainer', supervisor: 'Shift officer', ...cmd('director', ['Operations room director'], 'Head of operations rooms') } },
      prosecution: { name: 'Public Prosecution (al-Niyaba al-Amma)', employer: (c) => `${town(c)} Prosecution (niyabat ${town(c)})`, titles: { clerk: 'Prosecution clerk', ada: 'Assistant prosecutor (mu\'awin niyaba)', senior: 'Deputy prosecutor (wakil niyaba)', trial: 'Chief prosecutor (ra\'is niyaba)', chiefDeputy: 'Head of the Plenary Prosecution (muhami amm)', ...cmd('first', ['First Attorney-General (muhami amm awwal)', 'Assistant Public Prosecutor'], 'Public Prosecutor (al-Na\'ib al-Amm)') } },
    }),
    NATIONAL_SERVICES: ['police', 'fire'],
    POLICE_UNITS: { k9: 'Police dog unit', swat: 'Special Operations Forces (Central Security)', traffic: 'Traffic police (al-murur)', narcotics: 'Anti-Narcotics General Administration', gang: 'Public Security sector', negotiator: 'Negotiation team', sro: 'Community police (al-shurta al-mujtama\'iya)', instructor: 'the Police Academy (Abbasiya)', ia: 'Inspection and Oversight sector', protection: 'Central Security Forces (al-Amn al-Markazi)' },
    POLICE_BUREAUS: { homicide: 'Criminal investigation (homicide)', svu: 'Women and children protection (violence against women unit)', property: 'Criminal investigation (theft)', robbery: 'Criminal investigation (robbery)', cyber: 'General Administration for Information Technology (cybercrime)' },
    VOLUNTEER_MEDAL: 'Red Crescent volunteer award',

    /* The Egyptian Armed Forces */
    FORCES: {
      pay: 0.35, exposure: 0.35,
      // Military Service Law 127 of 1980: men serve by education — about 12 months for graduates (longer as reserve officers),
      // 24 for secondary-school leavers, 36 for those without; only sons and some others are exempt; women are not called.
      conscription: { kind: 'universal', age: 18, months: 24, genders: ['male'], branches: ['army'], name: 'Military conscription (al-tajnid)', text: 'Your call-up has come from the recruitment zone: 12 months if you graduated, two years with a secondary certificate, three without. No exit permit, government job or passport stamp until you\'ve settled your status.' },
      branches: {
        army: { name: 'Egyptian Army', icon: '🇪🇬', motto: 'Victory or martyrdom', basic: 'basic training at a recruit training centre', officerSchool: 'the Egyptian Military Academy, Heliopolis', enlisted: ENLISTED, officer: OFFICERS },
        navy: { name: 'Egyptian Navy', icon: '⚓', motto: 'Victory or martyrdom', basic: 'naval training institute, Alexandria', officerSchool: 'the Egyptian Naval Academy, Abu Qir', enlisted: ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Egyptian Air Force', icon: '✈️', motto: 'Higher and higher for glory', basic: 'air force training centre', officerSchool: 'the Egyptian Air Academy, Bilbeis', enlisted: ENLISTED, officer: OFFICERS },
        guard: { name: 'Egyptian Armed Forces reserve', icon: '🛡️', motto: 'Victory or martyrdom', basic: 'reserve refresher training', officerSchool: 'the reserve officers\' course', enlisted: ENLISTED, officer: OFFICERS },
      },
      bases: {
        army: [['cairo', 'Almaza (Central Military Zone)'], ['suez', 'Third Field Army, Suez'], ['portsaid', 'Second Field Army, Ismailia'], ['alexandria', 'Northern Military Zone'], ['asyut', 'Southern Military Zone'], ['sharm', 'Sinai garrison']],
        navy: [['alexandria', 'Ras el-Tin naval base'], ['portsaid', 'Port Said naval base'], ['suez', 'Berenice / Red Sea Fleet (Safaga)']],
        airforce: [['cairo', 'Cairo West Air Base'], ['luxor', 'Luxor air base'], ['aswan', 'Aswan air base']],
      },
      overseas: {
        army: [['Somalia', 'African Union mission (AUSSOM)', 1, false], ['Central African Republic', 'MINUSCA', 1, false]],
        navy: [['Red Sea', 'Bab el-Mandeb patrols', 1, false]],
        airforce: [],
      },
    },
    MIL_SPECIAL: { drill: { names: 'Recruit training centre instructor' }, recruiter: { names: 'Recruitment and mobilisation zone officer' }, honorGuard: { names: 'Republican Guard honour guard', desc: 'State ceremonies at the presidential palaces and the Unknown Soldier memorial.' }, rotc: { names: 'Instructor, Egyptian Military Academy' }, joint: { names: 'Staff officer, General Command of the Armed Forces' }, fellow: { names: 'Fellow, Nasser Higher Military Academy' }, commissioning: 'officer course from the ranks (specialist officers\' institute)', chiefs: { army: 'Chief of Staff of the Armed Forces', navy: 'Commander of the Navy', airforce: 'Commander of the Air Force' }, chairman: 'Commander-in-Chief and Minister of Defence' },
    PME: { enlisted: ['NCO course', 'Raqib course', 'Senior NCO course', 'Warrant officers\' institute', 'Senior warrant officers\' course'], officer: ['Basic officers\' course', 'Command and Staff College', 'Nasser Higher Military Academy (War College)'] },
    QUALS: { airborne: 'Parachute course (Inshas)', rangerSchool: 'Sa\'ka (Thunderbolt) course', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance course', combatDiver: 'Combat diving course (Abu Qir)', dli: 'Language institute', instructor: 'Instructors\' course', sere: 'Desert survival course', expertBadge: 'Sa\'ka badge' },
    SOF: {
      ranger: sf('Sa\'ka (Thunderbolt) Forces', 'the Sa\'ka course', 'Unit 777 / Sa\'ka Forces', 'Sa\'ka badge', 'The army\'s commandos and counter-terrorism Unit 777.', ['a counter-terrorism operation in North Sinai', 'a hostage-rescue standby']),
      seal: sf('Navy Underwater Operations Group', 'the combat frogmen course', 'Underwater Operations Group, Abu Qir', 'frogman badge', 'Navy combat divers, famous for the 1967 Eilat raid.', ['a harbour-security operation in the Red Sea']),
    },
    MIL_UNITS: { ground: ['Second Field Army', 'Third Field Army', 'Rapid Deployment Forces', 'Republican Guard'], naval: ['ENS Gamal Abdel Nasser (Mistral)', 'ENS Anwar El Sadat (Mistral)', 'ENS Tahya Misr (FREMM)'], air: ['Rafale squadron, Gebel el-Basur', 'F-16 wing, Beni Suef', 'C-130 transport wing'] },
    MIL_SUMMARY: 'a disciplinary punishment by your commander (Military Judiciary Law)',
    SERVICE_TERMS: { maxYears: { enlisted: 30, officer: 35 }, ages: { enlisted: 50, officer: 55, flag: 60 }, join: { enlisted: [18, 30], officer: [17, 21] }, name: 'service contract (volunteer)' },
    MILITARY_JUSTICE: { code: 'the Military Judiciary Law (Law 25 of 1966)', court: 'a military court', prison: 'a military prison', counsel: 'a military defence lawyer' },
    VETTING: { form: 'security clearance (Military Intelligence and National Security)', publicTrust: 'Restricted', secret: 'Secret (sirri)', topSecret: 'Top Secret (sirri lil-ghaya)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'the Egyptian Military Academy, Heliopolis', navy: 'the Egyptian Naval Academy, Abu Qir', airforce: 'the Egyptian Air Academy, Bilbeis' },
    THEATERS: [
      { id: 'sinai', name: 'counter-insurgency in North Sinai', adversary: 'Sinai insurgents', intensity: 1, home: 0.1, weight: 25, internal: true },
      { id: 'libyaBorder', name: 'strikes on militants across the Libyan border', adversary: 'militants in eastern Libya', intensity: 1, home: 0, weight: 10 },
    ],
    WAR_START_CHANCE: 0.004,
    MEDALS: {
      moh: { name: 'Order of the Sinai Star (1st class)', ribbon: R('#ce1126', '#ffffff', '#000000') }, serviceCross: { name: 'Order of the Sinai Star (2nd class)' }, silverStar: { name: 'Military Medal of Courage' },
      dsm: { name: 'Order of Military Merit' }, legionOfMerit: { name: 'Order of Military Duty' }, bronzeStar: { name: 'Medal of Distinguished Military Service' },
      purpleHeart: { name: 'Wounded in Action Medal' }, msm: { name: 'Medal of Long Service and Good Example' }, commendation: { name: 'Commander\'s certificate of appreciation' }, achievement: { name: 'Letter of appreciation' },
      combatAction: null, goodConduct: { name: 'Medal of Military Duty' }, humanitarian: null, expeditionary: { name: 'Medal of Service (peacekeeping)' }, ndsm: null,
    },
    // State decorations: the Order of Merit, the Order of the Republic and, highest, the Order of the Nile.
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'sciencesArts', name: 'Order of Sciences and Arts', min: 40, ribbon: R('#ce1126', '#ffffff', '#ce1126') },
        { id: 'merit', name: 'Order of Merit (Wisam al-Istihqaq)', min: 80, ribbon: R('#ce1126', '#ffffff', '#000000') },
        { id: 'republic', name: 'Order of the Republic (2nd class)', min: 130, ribbon: R('#ce1126', '#ffd700', '#000000') },
        { id: 'republic1', name: 'Order of the Republic (1st class)', min: 190, ribbon: R('#ce1126', '#ffd700', '#000000') },
        { id: 'nile', name: 'Order of the Nile', min: 260, ribbon: R('#1e90ff', '#ffd700', '#1e90ff') },
      ],
    },
    PARDON: 'the President (presidential pardon on national and religious holidays)',
    COMBAT_TEMPO: 0.2,
    MIL_PENSIONS: { name: 'Armed Forces pension (Law 90 of 1975)', rate: 1 / 40, cap: 0.8, vest: 15, immediate: { enlisted: 20, officer: 20 }, deferredAge: 60, lumpSum: 0.05 },
    DIRECT_ENTRY: {
      police: [
        { id: 'policeAcademy', name: 'Police Academy cadetship (four years, Abbasiya)', levelId: 'sergeant', education: 'highschool', maxAge: 21, odds: 0.05, school: 'four years at the Police Academy' },
        { id: 'specialists', name: 'Specialist officer entry (law graduates)', levelId: 'sergeant', education: 'bachelor', maxAge: 26, odds: 0.08, school: 'a year at the Police Academy' },
      ],
    },
    BENCHES: {
      route: 'career', appointedBy: 'the Supreme Judicial Council', retire: 70,
      school: { name: 'the National Center for Judicial Studies', exam: 'Public Prosecution appointment (graduates with high marks)', years: 2, maxAge: 30, practiceInstead: 0, stipend: 6000, minSmarts: 65 },
      ladder: [
        { id: 'first', name: 'Judge of the Court of First Instance', icon: '⚖️', salary: 25000, entry: true },
        { id: 'presiding', name: 'President of a Chamber, Court of First Instance', icon: '🔨', salary: 32000, after: 10 },
        { id: 'appeal', name: 'Counsellor of the Court of Appeal', icon: '📜', salary: 40000, after: 18 },
        { id: 'cassation', name: 'Counsellor of the Court of Cassation', icon: '🏛️', salary: 50000, pick: 'nominated', minYears: 22, appointedBy: 'the Supreme Judicial Council' },
      ],
    },
  },
};
