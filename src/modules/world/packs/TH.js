/**
 * Thailand, built on the Philippines: a constitutional monarchy under the 2017
 * constitution, an elected House of Representatives and an indirectly chosen
 * Senate, 76 provinces under appointed governors (Bangkok elects its own), one
 * national Royal Thai Police, municipal fire stations under the Department of
 * Disaster Prevention and Mitigation, 1669 ambulances run with the rescue
 * foundations (Ruamkatanyu, Poh Teck Tung), the Social Security Office for
 * employees and the "30-baht" Universal Coverage card for everyone else, and a
 * draft lottery for men of 21.
 *
 * Amounts are baht converted at about ฿11 per US$ at PPP (World Bank 2023,
 * approximate), 2025 rates. Earlier Thailand (absolute monarchy in Siam to
 * 1932, Phibun and the name Thailand from 1939, Sarit, 14 October 1973,
 * 6 October 1976, Prem, Black May 1992, the coups of 2006 and 2014) is in
 * world/Eras.js, CoupDaysData.js and TrThPkBdPhEpisodes.js.
 */

const THB = 11;
const ppp = (local) => Math.round(local / THB);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Bangkok daily minimum wage from 2025: about ฿372 (provinces ฿337–400).
const MIN_DAY = 372;
// Social Security: 5% of wages up to ฿15,000 a month (2025).
const SSO_CAP = 15000 * 12;
const prov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.003, salesTax: 0.07, rightToWork: false, cannabis: false, dui: { fineMult: 1, suspendYears: 0.5 }, minWage: ppp(MIN_DAY * 313 / 2300), population: 'large', disasters: { flood: 0.06 }, ...extra });
const city = (name, icon, type, state, size, pop, col, market, transit, fare) => ({ name, icon, type, state, col, market, locality: 0.12, transit, fare: ppp(fare), walkable: type !== 'Rural', size, population: pop });
const ENLISTED = ['Phon Thahan (Private)', 'Sip Tri (Lance Corporal)', 'Sip Tho (Corporal)', 'Sip Ek (Sergeant)', 'Chasip Tri (Staff Sergeant)', 'Chasip Tho (Sergeant First Class)', 'Chasip Ek (Master Sergeant)', 'Chasip Ek Phiset (Sergeant Major, special grade)', 'Chasip Ek Phiset (senior)'];
// Thailand has no brigadier: the special colonel (phan ek phiset) sits between colonel and major general.
const OFFICERS = ['Roi Tri (Second Lieutenant)', 'Roi Tho (Lieutenant)', 'Roi Ek (Captain)', 'Phan Tri (Major)', 'Phan Tho (Lieutenant Colonel)', 'Phan Ek (Colonel)', 'Phan Ek Phiset (Special Colonel)', 'Phon Tri (Major General)', 'Phon Tho (Lieutenant General)', 'Phon Ek (General)'];
const NAVY_ENLISTED = ['Phon Thahan (Seaman)', 'Ja Tri (Leading Seaman)', 'Ja Tho (Petty Officer 3rd class)', 'Ja Ek (Petty Officer 2nd class)', 'Phan Ja Tri (Petty Officer 1st class)', 'Phan Ja Tho (Chief Petty Officer)', 'Phan Ja Ek (Senior Chief Petty Officer)', 'Phan Ja Ek Phiset (Master Chief, special grade)', 'Phan Ja Ek Phiset (senior)'];
const NAVY_OFFICERS = ['Ruea Tri (Sub-Lieutenant)', 'Ruea Tho (Lieutenant, junior)', 'Ruea Ek (Lieutenant)', 'Nawa Tri (Lieutenant Commander)', 'Nawa Tho (Commander)', 'Nawa Ek (Captain)', 'Nawa Ek Phiset (Special Captain)', 'Phon Ruea Tri (Rear Admiral)', 'Phon Ruea Tho (Vice Admiral)', 'Phon Ruea Ek (Admiral)'];
const AIR_ENLISTED = ['Phon Thahan (Airman)', 'Ja Akat Tri (Leading Aircraftman)', 'Ja Akat Tho (Corporal)', 'Ja Akat Ek (Sergeant)', 'Phan Ja Akat Tri (Flight Sergeant 3rd class)', 'Phan Ja Akat Tho (Flight Sergeant 2nd class)', 'Phan Ja Akat Ek (Flight Sergeant 1st class)', 'Phan Ja Akat Ek Phiset (special grade)', 'Phan Ja Akat Ek Phiset (senior)'];
const AIR_OFFICERS = ['Ruea Akat Tri (Pilot Officer)', 'Ruea Akat Tho (Flying Officer)', 'Ruea Akat Ek (Flight Lieutenant)', 'Nawa Akat Tri (Squadron Leader)', 'Nawa Akat Tho (Wing Commander)', 'Nawa Akat Ek (Group Captain)', 'Nawa Akat Ek Phiset (Special Group Captain)', 'Phon Akat Tri (Air Vice Marshal)', 'Phon Akat Tho (Air Marshal)', 'Phon Akat Ek (Air Chief Marshal)'];
const town = (c) => c.split(',')[0];
const only = (mine) => (b) => ({ ...Object.fromEntries(Object.keys(b ?? {}).map((k) => [k, null])), ...mine });

export const TH = {
  id: 'TH',
  basedOn: 'PH',
  groups: [],
  agreements: [],
  licenceExchange: [],
  peers: [],
  religion: { buddhist: 93, sunni: 5.4, catholic: 1.2, none: 0.4 },
  farm: { price: 6000, unit: 'acre', plots: [4, 10, 25, 50, 100], prod: 0.55, grass: 1, drought: 1, flood: 1.5, crops: ['rice', 'corn', 'vegetables', 'orchard', 'pasture'] },
  monarchy: true,
  country: {
    name: 'Thailand',
    flag: '🇹🇭',
    demonym: 'Thai',
    capital: 'Bangkok',
    currency: { code: 'THB', symbol: '฿', perUsd: THB },
    languages: ['Thai'],
    emergency: '191 / 199 / 1669',
    retirementAge: 60,
    informality: 0.5,
    tax: {
      // Personal income tax on net income: 0% to ฿150,000, then 5% to 35% above ฿5 million. Allowance: the ฿60,000 personal
      // allowance and the 50% employment-expense deduction (to ฿100,000).
      allowance: ppp(160000),
      brackets: [[ppp(150000), 0], [ppp(150000), 0.05], [ppp(200000), 0.1], [ppp(250000), 0.15], [ppp(250000), 0.2], [ppp(1000000), 0.25], [ppp(3000000), 0.3], [Infinity, 0.35]],
      contributions: [{ name: 'Social Security Fund (5%)', rate: 0.05, from: 0, to: ppp(SSO_CAP) }],
      label: 'Revenue Department (Krom Sanphakon)',
    },
    // SSO old-age pension: 20% of the last five years' average insured wage after 180 months, plus 1.5% for each year beyond, from 55.
    pension: { kind: 'tiered', name: 'Social Security old-age pension (SSO)', basic: 0, years: 15, cap: ppp(SSO_CAP), accrual: 0.015, ages: [55, 55] },
    employerSuper: 0.05,
    health: { name: 'Universal Coverage Scheme (the "30-baht" gold card)', short: 'the gold card', deductible: 0, coinsurance: 0.02, oopMax: ppp(3000) },
    // Approximation: the ฿600-a-month Child Support Grant is for children under six in poorer households.
    childBenefit: { amount: ppp(7200), phaseOutFrom: Infinity, name: 'Child Support Grant (under six)' },
    terms: {
      'Federal government': 'Royal Thai Government', 'State government': 'Provincial Hall (sala klang changwat)', 'Federal income tax': 'Personal income tax', 'State income tax': 'Personal income tax',
      'Social Security': 'the Social Security Office', '401(k)': 'provident fund', IRA: 'retirement mutual fund (RMF)', IRS: 'the Revenue Department', Medicaid: 'the gold card', Medicare: 'the gold card', 'GI Bill': 'veterans\' welfare (War Veterans Organization)',
      'SSS pension': 'SSO pension', SSS: 'the Social Security Office', PhilHealth: 'the gold card', 'Pag-IBIG': 'Government Housing Bank loan',
    },
    names: {
      male: ['Somchai', 'Somsak', 'Anan', 'Prasert', 'Chaiyaporn', 'Kittisak', 'Nattapong', 'Thanakorn', 'Wichai', 'Sompong', 'Arthit', 'Pongsakorn', 'Surasak', 'Boonsong', 'Teerapat', 'Wanchai'],
      female: ['Siriporn', 'Malee', 'Nittaya', 'Pornthip', 'Supaporn', 'Wanida', 'Kanokwan', 'Ratana', 'Sasithorn', 'Jintana', 'Achara', 'Pimchanok', 'Duangjai', 'Kannika', 'Somjit', 'Orawan'],
      last: ['Saetang', 'Srisuk', 'Wongsawat', 'Chaiyasit', 'Rattanakul', 'Sukprasert', 'Boonmee', 'Thongchai', 'Phromma', 'Kaewkham', 'Charoenrat', 'Sombat', 'Saelim', 'Intharasuwan', 'Panyasiri', 'Jaidee'],
    },
    provinces: {
      'TH-10': prov('Bangkok', { population: 'mega', disasters: { flood: 0.08 } }),
      'TH-50': prov('Chiang Mai Province', { population: 'enterprise', disasters: { flood: 0.05, wildfire: 0.05 } }),
      'TH-20': prov('Chonburi Province', { population: 'enterprise', disasters: { flood: 0.04 } }),
      'TH-83': prov('Phuket Province', { population: 'medium', disasters: { flood: 0.03, hurricane: 0.01 } }),
      'TH-30': prov('Nakhon Ratchasima Province', { population: 'enterprise', disasters: { flood: 0.05 } }),
      'TH-40': prov('Khon Kaen Province', { population: 'enterprise', disasters: { flood: 0.05 } }),
      'TH-90': prov('Songkhla Province', { population: 'large', disasters: { flood: 0.07 } }),
      'TH-95': prov('Yala Province', { population: 'medium', disasters: { flood: 0.06 } }),
      'TH-41': prov('Udon Thani Province', { population: 'large', disasters: { flood: 0.05 } }),
      'TH-32': prov('Surin Province', { population: 'large', disasters: { flood: 0.05 } }),
    },
    cities: {
      bangkok: city('Bangkok', '🛕', 'Capital region', 'TH-10', 'mega', [10700000, 17000000], 0.55, 0.42, 40, 18000),
      chiangmai: city('Chiang Mai', '🐘', 'Mid-size city', 'TH-50', 'medium', [1200000, 1200000], 0.45, 0.33, 5, 6000),
      pattaya: city('Pattaya', '🏖️', 'Coastal metro', 'TH-20', 'medium', [120000, 330000], 0.5, 0.38, 6, 6000),
      phuket: city('Phuket', '🏝️', 'Coastal metro', 'TH-83', 'small', [420000, 420000], 0.55, 0.4, 4, 6000),
      korat: city('Nakhon Ratchasima', '🌾', 'Small town', 'TH-30', 'medium', [170000, 450000], 0.38, 0.28, 4, 4000),
      khonkaen: city('Khon Kaen', '🦖', 'Mid-size city', 'TH-40', 'medium', [120000, 400000], 0.38, 0.29, 4, 4000),
      hatyai: city('Hat Yai, Songkhla', '🛍️', 'Mid-size city', 'TH-90', 'medium', [160000, 800000], 0.4, 0.3, 4, 4000),
      yala: city('Yala', '🕌', 'Small town', 'TH-95', 'small', [60000, 60000], 0.33, 0.24, 2, 0),
      udon: city('Udon Thani', '✈️', 'Mid-size city', 'TH-41', 'medium', [130000, 400000], 0.38, 0.28, 4, 4000),
      surin: city('Surin', '🐘', 'Rural', 'TH-32', 'small', [40000, 40000], 0.3, 0.22, 2, 0),
    },
    hometowns: ['bangkok', 'bangkok', 'bangkok', 'bangkok', 'chiangmai', 'korat', 'korat', 'khonkaen', 'udon', 'hatyai', 'pattaya', 'phuket', 'yala', 'surin', 'surin', 'surin'],
    population: { 'TH-10': 10.7e6, 'TH-50': 1.8e6, 'TH-20': 1.6e6, 'TH-83': 0.42e6, 'TH-30': 2.6e6, 'TH-40': 1.8e6, 'TH-90': 1.4e6, 'TH-95': 0.54e6, 'TH-41': 1.6e6, 'TH-32': 1.4e6 },
  },
  offices: {
    th_mp: { country: 'TH', name: 'Member of the House of Representatives (Sor Sor)', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: 35000, minAge: 25, residency: 1, cost: 150000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    th_pm: { country: 'TH', name: 'Prime Minister of Thailand', icon: '🇹🇭', level: 5, term: 4, termLimit: 2, salary: 45000, minAge: 35, residency: 1, cost: 600000, requires: ['th_mp'], leader: true, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // Death by lethal injection since 2003 (the firing squad before); the last execution was in 2018.
    JUSTICE: { trial: 'bench', death: { status: 'active', method: 'lethal injection' }, sentence: 1.3, jail: (c) => `${town(c)} provincial prison (remand)`, prison: 'a central prison of the Department of Corrections', legalAid: 'a court-appointed lawyer (thanai khwam)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Bankruptcy (Central Bankruptcy Court)', wait: 3 }, plan: { name: 'Business reorganisation (Central Bankruptcy Court)', years: 5, wait: 3 }, homestead: 0, wildcard: ppp(100000), creditYears: 3 },
    INHERITANCE: { name: 'Inheritance tax (5% above ฿100 million, from 2016)', exemption: ppp(100000000), brackets: [[Infinity, 0.05]] },
    UNEMPLOYMENT: { name: 'Unemployment benefit (Social Security Office)', rate: 0.5, cap: ppp(SSO_CAP * 0.5), years: 0.5 },
    // Labour Protection Act: 30 days' pay after 120 days, rising to 400 days after twenty years.
    SEVERANCE: { perYear: 0.5, base: 3 },
    DISABILITY: { name: 'SSO invalidity benefit', rate: 0.5, floor: ppp(MIN_DAY * 313 * 0.3), cap: ppp(SSO_CAP * 0.5), minYears: 1, odds: 0.6, stages: ['SSO medical committee', 'Social Security Appeal Committee', 'the Labour Court'] },
    SELF_EMPLOYED: { name: 'Social Security Section 40 (voluntary, informal workers)', rate: 0.05, cap: ppp(4800 * 12) },
    CREDIT: { name: 'credit report (National Credit Bureau)' },
    SMALL_BIZ_LOAN: 'SME Development Bank loan',
    VETERANS: { orgs: ['The War Veterans Organization of Thailand'], care: 'the War Veterans Organization under royal patronage' },
    STOCK_INDEX: 'SET Index',
    MORTGAGES: { closing: 0.03, stress: 0.03, products: { bank: { name: 'Bank home loan (floating after a fixed teaser)', years: 30, rateAdj: 0.02, minDown: 0.1, minScore: 600, maxDti: 0.5, arm: true, reset: 3 }, ghb: { name: 'Government Housing Bank loan', years: 30, rateAdj: 0.01, minDown: 0.05, minScore: 550, maxDti: 0.45 } } },
    UNIONS: { police: null, fire: null, ems: 'State Enterprise Workers\' Relations Confederation', health: 'Thai Nurses\' Council', education: 'Teachers\' Council of Thailand', public: 'State Enterprise Workers\' Relations Confederation', prisons: null, transport: 'Bangkok Mass Transit Authority Labour Union', rail: 'State Railway Workers\' Union of Thailand', aviation: 'Thai Airways International Labour Union', pilots: 'Thai Pilots Association', trades: 'Thai Labour Solidarity Committee', industry: 'Thai Labour Solidarity Committee', retail: 'Thai Labour Solidarity Committee', hospitality: 'Thai Labour Solidarity Committee', services: 'Thai Labour Solidarity Committee', media: 'Thai Journalists Association', tech: 'Thai Labour Solidarity Committee', arts: 'Writers\' Association of Thailand', postal: 'Thailand Post Labour Union' },
    CADETS: { jrotc: 'Territorial Defence Students (Ror Dor)', seaCadets: 'Scouts (Luk Suea)' },
    FOREIGN_SERVICE_EXAM: 'Ministry of Foreign Affairs diplomat examination (Saranrom)',
    PROSECUTORS: ['Office of the Attorney General (Ai-yakan)', 'the Lawyers Council legal aid', 'Department of Probation'],
    VOLUNTEER_SERVICES: { fire: 'Civil defence volunteers (Or Por Phor)', police: 'Village defence volunteers (Or Sor)', sar: 'Ruamkatanyu Foundation rescue volunteers', ambulance: 'Poh Teck Tung Foundation rescue volunteers', wildland: 'Forest fire volunteers (Department of National Parks)', auxiliary: 'Volunteer Defence Corps (Or Sor)', cap: null, cert: 'Civil Defence Volunteers (Or Por Phor)', redcross: 'Thai Red Cross Society', skiPatrol: null, mrc: 'Village health volunteers (Or Sor Mor)' },
    VOLUNTEER_PARENTS: { cert: { name: 'the Department of Disaster Prevention and Mitigation', level: 'national', funds: 0.7, grant: null }, sar: { name: 'the rescue foundations', level: 'national', funds: 0.2, grant: null } },
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'provident fund', roth: { name: 'Thai ESG fund', limit: ppp(300000) }, traditional: { name: 'Retirement Mutual Fund (RMF)', limit: ppp(500000), share: 0.3 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'TCAS (university admission, with the TGAT/TPAT and A-Level tests)', prep: { name: 'tutoring school (rong rian kuat wicha)', cost: ppp(40000) }, weight: 0.9 },
    AVIATION_AUTHORITY: 'Civil Aviation Authority of Thailand (CAAT)',
    COUNTY: 'District (amphoe)',
    LONG_TERM_CARE: { name: 'family care (and village health volunteers)', covers: 0.05, safetyNet: 'the old-age allowance (bia yang chip)' },
    WORKPLACE: { equality: 'the Labour Court', reservist: 'reserve call-up leave', labourBoard: 'the Labour Relations Committee' },
    EQUIPMENT: { 'Digital radio + body camera kit': 'Police radio + body camera', 'Patrol sedan': 'Police patrol car (Toyota Camry)', 'Police SUV': 'Police pick-up (Toyota Hilux)', 'Pumper engine': 'Fire engine (Isuzu)', '100-ft aerial ladder truck': 'Aerial ladder (Bronto)', HMMWV: 'M1151 Humvee', JLTV: 'Black Widow Spider MRAP', 'M2 Bradley': 'BTR-3E1', Stryker: 'BTR-3E1', 'M1A2 Abrams': 'VT-4', 'F-16': 'F-16A/B', 'F-35A': 'JAS 39 Gripen C/D', 'C-130J': 'C-130H', 'MH-60R Seahawk': 'S-70B Seahawk', 'F/A-18E/F Super Hornet': 'JAS 39 Gripen C/D', 'AAV-7 amphibious assault vehicle': 'AAV-7A1 (Royal Thai Marine Corps)' },
    LOCAL_ENTITIES: { sole: 'Sole proprietorship', llc: 'Company limited (Co., Ltd.)', ccorp: 'Public company limited (PCL)' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Managing Director (Krammakan Phu Jatkan)' },

    /* Schools and credentials */
    EDUCATION: {
      tuition: { community: ppp(15000), technical: ppp(40000), online: ppp(8000), state: ppp(30000), private: ppp(90000), elite: ppp(35000) },
      schools: { community: 'a Rajamangala University of Technology campus', technical: 'King Mongkut\'s Institute of Technology Ladkrabang', online: 'Sukhothai Thammathirat Open University', state: 'Thammasat University', private: 'Assumption University', elite: 'Chulalongkorn University', academy: 'Chulachomklao Royal Military Academy' },
      words: { 'High School': 'Mathayom (upper secondary school)', 'high-school diploma': 'Mathayom 6 certificate', 'high school': 'mathayom', GED: 'non-formal education certificate (Kor Sor Nor)' },
      licenses: {
        'State Bar License': 'Lawyer\'s licence (Lawyers Council of Thailand)', 'Medical License (MD)': 'Medical licence (Medical Council of Thailand)', 'Board Certification': 'Diploma of the Thai Board', 'Certified Public Accountant (CPA)': 'Certified Public Accountant (Federation of Accounting Professions)',
        'Peace Officer (POST Basic Academy)': 'Royal Thai Police non-commissioned officer school', 'Registered Nurse (RN)': 'Nursing licence (Thailand Nursing and Midwifery Council)', 'Commercial Driver License (Class A)': 'Type 4 driving licence (articulated)', 'Commercial Driver License (Class B)': 'Type 2 driving licence (trucks and buses)', 'Driver\'s License (Class D)': 'Private car driving licence', 'Learner\'s Permit': 'Temporary (two-year) driving licence',
        'Professional Engineer (PE)': 'Professional engineer licence (Council of Engineers)', 'EMT (NREMT)': 'Emergency Medical Technician (EMT-B)', 'Paramedic (NRP)': 'Paramedic (four-year degree)', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacy licence (Pharmacy Council)',
      },
    },
    SHORT_CYCLE: 'High Vocational Certificate (Por Wor Sor)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Private car driving licence', 'Heavy goods vehicle licence (articulated)': 'Type 4 public driving licence', 'Heavy goods vehicle licence (rigid)': 'Type 2 driving licence', 'Bus & coach licence': 'Type 2 public driving licence', 'Security licence': 'Security guard licence', 'Construction site safety card': 'Occupational safety officer certificate' },
    PROFESSIONAL_DEGREES: { jd: 'Bachelor of Laws + the Thai Bar\'s barrister course (Nittibandit)', md: 'Doctor of Medicine (six years)' },
    UNDERGRAD_ENTRY: { jd: 4, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Dual vocational training (thawiphakhi)', years: 3, pay: ppp(MIN_DAY * 313 * 0.5), exam: 'Vocational Certificate (Por Wor Chor)' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Work and Holiday visa (Australia–Thailand)', odds: 0.5, years: 1, fee: 150, once: true, partners: { AU: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Non-Immigrant B visa and work permit', odds: 0.65, years: 1, degree: true, fee: 100 },
        transfer: { name: 'Non-Immigrant B visa (BOI company)', odds: 0.8, years: 2, fee: 100 },
        student: { name: 'Non-Immigrant ED visa', odds: 0.85, years: 4, postStudy: 0, fee: 60 },
        family: { name: 'Non-Immigrant O visa (spouse of a Thai citizen)', odds: 0.85, years: 1, fee: 60 },
        retiree: { name: 'Non-Immigrant O-A retirement visa', odds: 0.9, amount: 30000, minAge: 50, years: 1, fee: 60 },
      },
      pr: { name: 'Permanent residence (a quota of 100 per nationality a year)', years: 3, fee: 6000 },
      nat: { years: 5, married: 3, needsPR: true, fromArrival: false, prMin: 0, fee: 600 },
      dualIn: false, dualOut: true, birthright: false, prLapse: 1,
      intlTuition: { mult: 2 },
    },
    // Thailand has not signed the Refugee Convention; refugees from Myanmar live in the border camps.
    ASYLUM: null,
    LICENCE_EXCHANGE: [],
    PEERS: [],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'Birth registration at a Thai embassy', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Non-Immigrant O visa (parent)', needs: 'citizen', odds: 0.6, wait: 1, fee: 60 },
    DIASPORA: { share: 0.06, from: [['MM', 4], ['KH', 1], ['LA', 1], ['chinese', 2]] },

    /* Government and politics */
    LEGISLATURES: {
      lower: { name: 'House of Representatives (Sapha Phuthaen Ratsadon)', seats: 500, presiding: 'Speaker of the House', office: 'th_mp' },
      upper: { name: 'Senate (Wuthisapha)', seats: 200, presiding: 'President of the Senate', office: null },
      exec: 'Prime Minister', execOffice: 'th_pm', veto: false,
    },
    PARTY_NAMES: { labor: 'People\'s Party (Phak Prachachon)', business: 'Pheu Thai / Bhumjaithai' },
    CORPORATE_RATE: 0.2,
    HEALTH_SYSTEMS: { wait: 3, waitName: 'the queue at a public hospital', private: { name: 'Private health insurance (Bumrungrad, Bangkok Hospital)', premium: ppp(30000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons', 'fire'], association: [] },
    AGENCIES: only({
      fbi: { name: 'Department of Special Investigation (DSI, Ministry of Justice)', employers: ['DSI — Bangkok headquarters', 'DSI — regional centre, Chiang Mai'], titles: { trainee: 'Special case officer (trainee)', agent: 'Special case officer', senior: 'Senior special case officer', bau: 'Forensic analyst', ssa: 'Expert special case officer', asac: 'Director of a bureau', sac_cmd1: 'Director of the special case division', sac_cmd2: 'Deputy Director-General', sac_cmd3: 'Deputy Director-General (senior)', sac: 'Director-General of the DSI' } },
      dea: { name: 'Narcotics Suppression Bureau (Royal Thai Police)', employers: ['Narcotics Suppression Bureau — Bangkok', 'Narcotics Suppression Bureau — Chiang Rai'] },
      usss: { name: 'Royal Security Command', employers: ['Royal Security Command — the Grand Palace'] },
      borderPatrol: { name: 'Immigration Bureau and Border Patrol Police', employers: ['Immigration — Suvarnabhumi Airport', 'Border Patrol Police — Mae Sot'] },
      federalPrisons: { name: 'Department of Corrections', employers: ['Bang Kwang Central Prison', 'Klong Prem Central Prison'] },
      postal: { name: 'Thailand Post', employers: ['Thailand Post — Bangkok GPO'] },
      benefitsClaims: { name: 'Social Security Office (SSO)', employers: ['Social Security Office — provincial office'] },
      caseOfficer: { name: 'National Intelligence Agency (NIA)', employers: ['National Intelligence Agency — Bangkok'] },
      intelligence: { name: 'Internal Security Operations Command (ISOC)', employers: ['ISOC — Bangkok'] },
      meteorology: { name: 'Thai Meteorological Department', employers: ['Thai Meteorological Department — Bangkok'] },
      regulatory: { name: 'Financial Regulation (Bank of Thailand · SEC Thailand)', employers: ['Bank of Thailand', 'Securities and Exchange Commission'] },
      foreignService: { name: 'Ministry of Foreign Affairs (Saranrom)', employers: ['Ministry of Foreign Affairs — Bangkok'] },
      parkService: { name: 'Department of National Parks, Wildlife and Plant Conservation', employers: ['Khao Yai National Park', 'Doi Inthanon National Park'] },
      airTrafficControl: { name: 'Aeronautical Radio of Thailand (AEROTHAI)', employers: ['Bangkok Area Control Centre'] },
      nationalLab: { name: 'National Science and Technology Development Agency (NSTDA)', employers: ['NSTDA — Thailand Science Park, Pathum Thani'] },
      oig: { name: 'State Audit Office of the Kingdom of Thailand', employers: ['State Audit Office — Bangkok'] },
    }),
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, corrections: null,
      education: { name: 'Office of the Basic Education Commission (OBEC)', employer: (c) => `${town(c)} government school (OBEC)`, titles: { sub: 'Contract teacher (khru attra jang)', teacher: 'Teacher (khru)', senior: 'Senior professional teacher (khru chamnan kan)', coach: 'Educational supervisor (sueksanithet)', specialist: 'Special senior professional teacher (khru chamnan kan phiset)', chair: 'Head of the subject department', ap: 'Deputy School Director', principal: 'School Director (phu amnuai kan)', director: 'Director of the Educational Service Area', assistantSuper: 'Deputy Secretary-General of OBEC', ...cmd('superintendent', ['Secretary-General of the Basic Education Commission'], 'Permanent Secretary for Education') } },
      municipalAdmin: { name: 'Municipality (thesaban)', employer: (c) => `${town(c)} Municipality (thesaban)`, titles: { clerk: 'Municipal officer (chao nathi)', deputyClerk: 'Practitioner-level officer', cityClerk: 'Deputy Municipal Clerk', analyst: 'Policy and plan analyst', seniorAnalyst: 'Senior professional analyst', financeDirector: 'Director of the Finance Division', manager: 'Director of a bureau (phu amnuai kan kong)', acm: 'Municipal Clerk (palat thesaban)', ...cmd('cityManager', ['Deputy Permanent Secretary of Bangkok'], 'Permanent Secretary of the Bangkok Metropolitan Administration') } },
      police: {
        name: 'Royal Thai Police', employer: (c) => `${town(c)} Provincial Police — police station (sathani tamruat)`,
        titles: { recruit: 'Police cadet (non-commissioned officer school)', officer: 'Police Lance Corporal (Sip Tamruat Tri)', senior: 'Police Corporal (Sip Tamruat Tho)', detective: 'Police Sergeant (investigation)', seniorDetective: 'Police Senior Sergeant Major (investigation)', detSergeant: 'Police Lieutenant (inquiry officer)', detLieutenant: 'Police Captain (inquiry officer)', detCaptain: 'Police Major (chief inquiry officer)', sergeant: 'Police Senior Sergeant Major (Dap Tamruat)', lieutenant: 'Police Sub-Lieutenant', captain: 'Police Captain', deputyChief: 'Police Lieutenant Colonel (deputy superintendent)', ...cmd('chief', ['Police Colonel (station superintendent)', 'Police Major General (provincial police commander)', 'Police Lieutenant General (regional commissioner)'], 'Commissioner-General of the Royal Thai Police') },
      },
      fire: {
        name: 'Municipal fire and rescue (Department of Disaster Prevention and Mitigation)', employer: (c) => `${town(c)} Municipality fire station`,
        titles: { recruit: 'Fire trainee', firefighter: 'Firefighter (phanakngan dap phloeng)', engineer: 'Fire engine driver', inspector: 'Disaster prevention officer', investigator: 'Fire investigator', lieutenant: 'Crew leader', captain: 'Station chief (huana sathani dap phloeng)', battalion: 'Head of the fire and rescue section', deputyChief: 'Deputy Director of the Disaster Prevention Division', ...cmd('chief', ['Director of the Disaster Prevention and Mitigation Division'], 'Director-General of the Department of Disaster Prevention and Mitigation') },
      },
      ems: {
        name: '1669 Emergency Medical Services (National Institute for Emergency Medicine)', employer: (c) => `${town(c)} hospital emergency unit (1669)`,
        titles: { emt: 'Emergency Medical Technician (EMT-B)', paramedic: 'Paramedic', criticalCare: 'Emergency physician', flight: 'Sky Doctor (air ambulance)', fto: 'EMS trainer', supervisor: 'Head of the emergency unit', captain: 'Provincial EMS coordinator', deputy: 'Deputy Hospital Director', ...cmd('chief', ['Provincial Chief Medical Officer'], 'Secretary-General of the National Institute for Emergency Medicine') },
      },
      dispatch: { name: '191 / 199 / 1669 command centre', employer: (c) => `${town(c)} command and dispatch centre`, titles: { trainee: 'Call taker (trainee)', telecommunicator: 'Call taker', senior: 'Senior call taker', training: 'Trainer', supervisor: 'Duty officer', ...cmd('director', ['Head of the command centre'], 'Director of the provincial command centre') } },
      prosecution: { name: 'Office of the Attorney General (Ai-yakan)', employer: (c) => `${town(c)} Provincial Public Prosecutor's Office`, titles: { clerk: 'Prosecution clerk', ada: 'Assistant Public Prosecutor', senior: 'Provincial Public Prosecutor', trial: 'Chief Provincial Public Prosecutor', chiefDeputy: 'Executive Director of a region', ...cmd('first', ['Deputy Attorney General'], 'Attorney General of Thailand') } },
    }),
    NATIONAL_SERVICES: ['police'],
    POLICE_UNITS: { k9: 'Police dog unit', swat: 'Arintharat 26 (special operations)', traffic: 'Traffic police', narcotics: 'Narcotics Suppression Bureau', gang: 'Crime Suppression Division (CSD)', negotiator: 'Negotiation team', sro: 'Community police', instructor: 'the Royal Police Cadet Academy', ia: 'Office of the Inspector-General', protection: 'Royal Security Command' },
    POLICE_BUREAUS: { homicide: 'Crime Suppression Division (homicide)', svu: 'Women and Children Protection Division', property: 'Investigation (theft)', robbery: 'Crime Suppression Division (robbery)', cyber: 'Cyber Crime Investigation Bureau (CCIB)' },
    VOLUNTEER_MEDAL: 'Civil defence volunteer certificate',

    /* The Royal Thai Armed Forces */
    FORCES: {
      pay: 0.35, exposure: 0.3,
      // Military Service Act 1954: men register at 17 and report at 21; volunteers and graduates serve less, the rest draw
      // lots, a red card for two years in the army. Three years of Ror Dor cadet training exempts.
      conscription: { kind: 'lottery', age: 21, months: 24, share: 0.2, branch: 'army', genders: ['male'], name: 'Military draft lottery (kan khatlueak thahan)', text: 'Draft day at the temple: you reach into the jar. A red card means two years in the army; a black one, home. Volunteers and graduates serve less.' },
      branches: {
        army: { name: 'Royal Thai Army', icon: '🇹🇭', motto: 'Nation, Religion, King', basic: 'recruit training at a regimental training centre', officerSchool: 'Chulachomklao Royal Military Academy, Nakhon Nayok', enlisted: ENLISTED, officer: OFFICERS },
        navy: { name: 'Royal Thai Navy', icon: '⚓', motto: 'Nation, Religion, King', basic: 'naval recruit training, Sattahip', officerSchool: 'the Royal Thai Naval Academy, Samut Prakan', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Royal Thai Air Force', icon: '✈️', motto: 'Nation, Religion, King', basic: 'air force recruit training, Don Mueang', officerSchool: 'Navaminda Kasatriyadhiraj Royal Air Force Academy', enlisted: AIR_ENLISTED, officer: AIR_OFFICERS },
        guard: { name: 'Royal Thai Armed Forces reserve', icon: '🛡️', motto: 'Nation, Religion, King', basic: 'reserve call-up training', officerSchool: 'the Territorial Defence (Ror Dor) officers\' course', enlisted: ENLISTED, officer: OFFICERS },
      },
      bases: {
        army: [['bangkok', '1st Army Area, Bangkok'], ['korat', '2nd Army Area, Nakhon Ratchasima'], ['chiangmai', '33rd Military Circle, Chiang Mai (3rd Army Area)'], ['hatyai', '42nd Military Circle, Songkhla (4th Army Area)'], ['yala', 'Internal Security Operations, Region 4 Forward (the Deep South)']],
        navy: [['pattaya', 'Sattahip naval base (First Naval Area)'], ['phuket', 'Third Naval Area, Phang Nga']],
        airforce: [['korat', 'Wing 1, Korat'], ['bangkok', 'Wing 6, Don Mueang'], ['udon', 'Wing 23, Udon Thani'], ['hatyai', 'Wing 56, Hat Yai']],
      },
      overseas: {
        army: [['South Sudan', 'UNMISS engineer company', 1, false]],
        navy: [['Gulf of Aden', 'counter-piracy task force (CTF-151)', 1, false]],
        airforce: [],
      },
    },
    MIL_SPECIAL: { drill: { names: 'Recruit training instructor' }, recruiter: { names: 'Military circle (sasadi) recruitment officer' }, honorGuard: { names: 'King\'s Guard (Royal Guards)', desc: 'Guard duty at the Grand Palace and royal ceremonies.' }, rotc: { names: 'Instructor, Territorial Defence Students (Ror Dor)' }, joint: { names: 'Staff officer, Royal Thai Armed Forces Headquarters' }, fellow: { names: 'Fellow, the National Defence College' }, commissioning: 'NCO-to-officer course', chiefs: { army: 'Commander-in-Chief of the Royal Thai Army', navy: 'Commander-in-Chief of the Royal Thai Navy', airforce: 'Commander-in-Chief of the Royal Thai Air Force' }, chairman: 'Chief of Defence Forces' },
    PME: { enlisted: ['NCO school course', 'Section leader course', 'Senior NCO course', 'Sergeant major course', 'Senior enlisted course'], officer: ['Branch basic course', 'Command and General Staff College', 'National Defence College'] },
    QUALS: { airborne: 'Airborne course (Lopburi)', rangerSchool: 'Ranger course (Lopburi)', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance course', combatDiver: 'Combat diver course', dli: 'Language course', instructor: 'Instructors\' course', sere: 'Jungle survival course', expertBadge: 'Ranger tab' },
    SOF: {
      ranger: sf('Special Warfare Command', 'the special forces course, Lopburi', 'Special Warfare Command, Lopburi', 'special forces badge', 'Counter-insurgency and border operations.', ['an operation in the Deep South']),
      seal: sf('Royal Thai Navy SEALs', 'the Navy SEAL course, Sattahip', 'Naval Special Warfare Command', 'SEAL badge', 'Naval commandos; the rescuers of Tham Luang cave (2018).', ['a rescue in flooded caves']),
    },
    MIL_UNITS: { ground: ['1st Division, King\'s Guard', '2nd Infantry Division, Queen\'s Guard', '9th Infantry Division', '15th Infantry Division (Deep South)'], naval: ['HTMS Chakri Naruebet (helicopter carrier)', 'HTMS Bhumibol Adulyadej (frigate)', 'HTMS Naresuan'], air: ['102 Squadron (F-16), Korat', '701 Squadron (Gripen), Surat Thani', '601 Squadron (C-130), Don Mueang'] },
    MIL_SUMMARY: 'a disciplinary punishment by your commander (Military Discipline Act)',
    SERVICE_TERMS: { maxYears: { enlisted: 40, officer: 40 }, ages: { enlisted: 60, officer: 60, flag: 60 }, join: { enlisted: [18, 25], officer: [17, 20] }, name: 'career service' },
    MILITARY_JUSTICE: { code: 'the Military Penal Code', court: 'a military court (San Thahan)', prison: 'a military prison', counsel: 'a defending officer' },
    VETTING: { form: 'background check', publicTrust: 'Lap (confidential)', secret: 'Lap Mak (secret)', topSecret: 'Lap Thi Sut (top secret)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Chulachomklao Royal Military Academy', navy: 'the Royal Thai Naval Academy', airforce: 'Navaminda Kasatriyadhiraj Royal Air Force Academy' },
    THEATERS: [
      { id: 'south', name: 'the insurgency in the Deep South', adversary: 'Malay Muslim separatists', intensity: 1, home: 0.1, weight: 30, internal: true },
      { id: 'cambodia', name: 'a border war with Cambodia', adversary: 'Cambodia', intensity: 2, home: 0.05, weight: 10 },
    ],
    WAR_START_CHANCE: 0.004,
    MEDALS: {
      moh: { name: 'Order of Rama (Ramathibodi), for valour in war', ribbon: R('#c8102e', '#ffffff', '#003087') }, serviceCross: { name: 'Bravery Medal (Rian Klahan)' }, silverStar: { name: 'Victory Medal (Rian Chai Samoraphum)' },
      dsm: { name: 'Order of the White Elephant (military)' }, legionOfMerit: { name: 'Order of the Crown of Thailand (military)' }, bronzeStar: { name: 'Freeman Safeguarding Medal (Rian Phitak Seri Chon)' },
      purpleHeart: null, msm: { name: 'Chakra Mala Medal (long service)' }, commendation: { name: 'Certificate of commendation' }, achievement: { name: 'Commander\'s commendation' },
      combatAction: null, goodConduct: null, humanitarian: null, expeditionary: { name: 'UN peacekeeping medal' }, ndsm: null,
    },
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'crown4', name: 'Order of the Crown of Thailand (Companion, 4th class)', min: 40, ribbon: R('#003087', '#ffffff', '#003087') },
        { id: 'elephant3', name: 'Order of the White Elephant (Commander, 3rd class)', min: 80, ribbon: R('#c8102e', '#00843d', '#c8102e') },
        { id: 'crownGc', name: 'Order of the Crown of Thailand (Knight Grand Cross)', min: 130, ribbon: R('#003087', '#ffffff', '#003087') },
        { id: 'elephantGc', name: 'Order of the White Elephant (Knight Grand Cross)', min: 190, ribbon: R('#c8102e', '#00843d', '#c8102e') },
        { id: 'chula', name: 'Order of Chula Chom Klao', min: 260, ribbon: R('#e75480', '#ffffff', '#e75480') },
      ],
    },
    PARDON: 'the King (royal pardon)',
    COMBAT_TEMPO: 0.15,
    MIL_PENSIONS: { name: 'Military pension (Government Pension Fund)', rate: 0.02, cap: 0.7, vest: 10, immediate: { enlisted: 25, officer: 25 }, deferredAge: 60, lumpSum: 0.1 },
    DIRECT_ENTRY: {
      police: [{ id: 'rpca', name: 'Royal Police Cadet Academy cadetship', levelId: 'lieutenant', education: 'highschool', maxAge: 22, odds: 0.05, school: 'four years at the Royal Police Cadet Academy, Sam Phran' }],
    },
    BENCHES: {
      route: 'career', appointedBy: 'the King, on the Judicial Commission\'s nomination', retire: 70,
      school: { name: 'the Judicial Training Institute', exam: 'the judge-trainee examination (Office of the Judiciary)', years: 1, maxAge: 40, practiceInstead: 0, stipend: 12000, minSmarts: 65 },
      lay: { id: 'associate', name: 'Associate judge (juvenile and family, labour or IP court)', icon: '🤝', allowance: 500, minAge: 30, maxAge: 70, noLaw: true, desc: 'Sit beside the career judges in a specialised court.' },
      ladder: [
        { id: 'first', name: 'Judge of a Court of First Instance', icon: '⚖️', salary: 24000, entry: true },
        { id: 'chief', name: 'Chief Judge of a provincial court', icon: '🔨', salary: 32000, after: 10 },
        { id: 'appeal', name: 'Justice of the Court of Appeal', icon: '📜', salary: 38000, after: 16 },
        { id: 'dika', name: 'Justice of the Supreme Court (San Dika)', icon: '🏛️', salary: 46000, pick: 'nominated', minYears: 22, appointedBy: 'the Judicial Commission' },
      ],
    },
  },
};
