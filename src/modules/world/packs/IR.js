/**
 * Iran, built on the Philippines: the Islamic Republic of 31 provinces under a
 * Supreme Leader, an elected President and Majlis vetted by the Guardian
 * Council, elected Islamic city and village councils (not provincial
 * legislatures: governors-general are appointed by the Interior Ministry),
 * one national police (FARAJA, the Law Enforcement Command), municipal fire
 * services, the 115 Emergency Medical Services, the Social Security
 * Organization's pensions and health cover, two years' sarbazi for men, and
 * two armed forces side by side: the Artesh (the regular army) and the
 * Islamic Revolutionary Guard Corps, with the Basij as its militia.
 *
 * Amounts are rials converted at about 70,000 rials per US$ at PPP (World Bank
 * 2023 order of magnitude; approximate, the rial lost much of its value since),
 * 1404 (2025/26) rates. Iranians count in tomans (ten rials); the law in rials.
 * Earlier Iran (the Qajar shahs, the 1906 constitution, the Pahlavis, 1953,
 * 1979, the war with Iraq) is in world/Eras.js, CountryEpisodes.js and
 * RegionalEpisodes.js. See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const IRR = 70000;
const ppp = (local) => Math.round(local / IRR);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Minimum wage 1404: about 104 million rials a month (10.4 million tomans).
const MIN_MONTH = 104000000;
const prov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.002, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 1, suspendYears: 1 }, minWage: ppp(MIN_MONTH * 12 / 2300), population: 'large', disasters: { earthquake: 0.04, flood: 0.03 }, ...extra });
const ENLISTED = ['Sarbaz (Private)', 'Sarbaz-e Yekom (Private First Class)', 'Sarjukheh (Corporal)', 'Gorouhban-e Sevom (Sergeant 3rd class)', 'Gorouhban-e Dovom (Sergeant 2nd class)', 'Gorouhban-e Yekom (Sergeant 1st class)', 'Ostovar-e Dovom (Warrant Officer 2nd class)', 'Ostovar-e Yekom (Warrant Officer 1st class)', 'Ostovar-e Yekom (senior)'];
const OFFICERS = ['Setvan-e Sevom (Second Lieutenant)', 'Setvan-e Yekom (Lieutenant)', 'Sarvan (Captain)', 'Sargord (Major)', 'Sarhang-e Dovom (Lieutenant Colonel)', 'Sarhang (Colonel)', 'Sartip-e Dovom (Brigadier General 2nd class)', 'Sartip (Brigadier General)', 'Sarlashkar (Major General)', 'Sepahbod (Lieutenant General)'];
// The Islamic Republic has not conferred Arteshbod since 1979: Sepahbod is the top rank in use (the shah's
// Arteshbod comes back for earlier years through world/Eras.js).
// Grade for grade with the army's: Navsarvan is the naval Sarvan (a lieutenant), the Nakhodas the field
// grades, Daryadar to Daryabod the Sartips to the Sepahbod (Daryasalar, the admiral, is the Arteshbod's peer).
const NAVY_OFFICERS = ['Navban-e Sevom (Ensign)', 'Navban-e Yekom (Lieutenant, junior grade)', 'Navsarvan (Lieutenant)', 'Nakhoda-ye Sevom (Lieutenant Commander)', 'Nakhoda-ye Dovom (Commander)', 'Nakhoda-ye Yekom (Captain)', 'Daryadar-e Dovom (Rear Admiral 2nd class)', 'Daryadar (Rear Admiral, lower half)', 'Daryaban (Rear Admiral)', 'Daryabod (Vice Admiral)'];
const town = (c) => c.split(',')[0];
const only = (mine) => (b) => ({ ...Object.fromEntries(Object.keys(b ?? {}).map((k) => [k, null])), ...mine });

export const IR = {
  id: 'IR',
  basedOn: 'PH',
  groups: [],
  agreements: [],
  licenceExchange: [],
  peers: [],
  religion: { shia: 90, sunni: 8, catholic: 0.5, none: 1.5 },
  farm: { price: 6000, unit: 'ha', plots: [2, 5, 10, 25, 50], prod: 0.5, grass: 0.6, drought: 1.8, flood: 0.8, crops: ['wheat', 'barley', 'orchard', 'vegetables', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Iran',
    flag: '🇮🇷',
    demonym: 'Iranian',
    capital: 'Tehran',
    currency: { code: 'IRR', symbol: '﷼', perUsd: IRR },
    languages: ['Persian'],
    emergency: '110 / 115 / 125',
    retirementAge: 62,
    informality: 0.4,
    tax: {
      // Wage tax 1404: the first 24 million tomans a month are exempt; then 10%, 15%, 20% and 30% above 50 million tomans.
      allowance: ppp(2880000000),
      brackets: [[ppp(720000000), 0.1], [ppp(960000000), 0.15], [ppp(1440000000), 0.2], [Infinity, 0.3]],
      // Employees pay 7% to the Social Security Organization, up to seven times the minimum wage.
      contributions: [{ name: 'Social Security Organization (7%)', rate: 0.07, from: 0, to: ppp(MIN_MONTH * 12 * 7) }],
      label: 'Iranian National Tax Administration (INTA)',
    },
    // SSO old-age pension: a thirtieth of average pay over the last two years for each year of contributions
    // (30 years for a full pension, up to 35), at 62 for men and 55 for women after the 2023 reform (phasing in).
    pension: { kind: 'tiered', name: 'SSO old-age pension (Sazman-e Ta\'min-e Ejtema\'i)', basic: 0, years: 20, cap: ppp(MIN_MONTH * 12 * 7), accrual: 1 / 30, ages: [55, 62] },
    employerSuper: 0.2,
    health: { name: 'SSO and Iran Health Insurance Organization cover', short: 'public health insurance', deductible: 0, coinsurance: 0.3, oopMax: ppp(84000000) },
    // No universal child benefit: the cash subsidy (yaraneh) is paid per person to most households.
    childBenefit: { amount: ppp(3000000 * 12), phaseOutFrom: ppp(MIN_MONTH * 12 * 4), name: 'cash subsidy (yaraneh) for each family member' },
    terms: {
      'Federal government': 'Central government', 'State government': 'Provincial government (ostandari)', 'Federal income tax': 'Wage tax', 'State income tax': 'Wage tax',
      'Social Security': 'the SSO', '401(k)': 'supplementary pension fund', IRA: 'supplementary pension', IRS: 'INTA', Medicaid: 'Iran Health Insurance (universal scheme)', Medicare: 'SSO health cover', 'GI Bill': 'veterans\' university quota (Bonyad-e Shahid)',
      'SSS pension': 'SSO pension', SSS: 'the SSO', PhilHealth: 'public health insurance', 'Pag-IBIG': 'Bank Maskan',
    },
    names: {
      male: ['Mohammad', 'Ali', 'Hossein', 'Reza', 'Amir', 'Mehdi', 'Hamid', 'Saeed', 'Arash', 'Babak', 'Dariush', 'Kian', 'Mohsen', 'Majid', 'Behrouz', 'Farhad'],
      female: ['Fatemeh', 'Zahra', 'Maryam', 'Narges', 'Shirin', 'Leila', 'Parisa', 'Mahsa', 'Nazanin', 'Sara', 'Yasaman', 'Roya', 'Masoumeh', 'Elham', 'Nasrin', 'Mina'],
      last: ['Mohammadi', 'Hosseini', 'Ahmadi', 'Rezaei', 'Moradi', 'Karimi', 'Jafari', 'Rahimi', 'Hashemi', 'Mousavi', 'Kazemi', 'Ebrahimi', 'Sadeghi', 'Tehrani', 'Shirazi', 'Najafi'],
    },
    provinces: {
      'IR-23': prov('Tehran Province', { population: 'mega' }),
      'IR-04': prov('Isfahan Province', { population: 'enterprise', disasters: { earthquake: 0.02 } }),
      'IR-14': prov('Fars Province', { population: 'enterprise' }),
      'IR-06': prov('Bushehr Province', { population: 'medium', disasters: { earthquake: 0.04 } }),
      'IR-09': prov('Razavi Khorasan Province', { population: 'enterprise' }),
      'IR-03': prov('East Azerbaijan Province', { disasters: { earthquake: 0.05 } }),
      'IR-10': prov('Khuzestan Province', { disasters: { flood: 0.06 } }),
      'IR-25': prov('Qom Province', { population: 'medium' }),
      'IR-17': prov('Kermanshah Province', { population: 'medium', disasters: { earthquake: 0.06 } }),
      'IR-01': prov('Gilan Province', { population: 'medium', disasters: { flood: 0.06, earthquake: 0.03 } }),
    },
    cities: {
      tehran: { name: 'Tehran', icon: '🏔️', type: 'High-cost metro', state: 'IR-23', col: 0.6, market: 0.6, locality: 0.15, transit: 40, fare: ppp(30000000), walkable: true, size: 'mega', population: [9000000, 16000000] },
      isfahan: { name: 'Isfahan', icon: '🕌', type: 'Major metro', state: 'IR-04', col: 0.45, market: 0.42, locality: 0.12, transit: 20, fare: ppp(20000000), walkable: true, size: 'enterprise', population: [2200000, 2200000] },
      shiraz: { name: 'Shiraz', icon: '🌹', type: 'Major metro', state: 'IR-14', col: 0.45, market: 0.4, locality: 0.12, transit: 15, fare: ppp(18000000), walkable: true, size: 'enterprise', population: [1600000, 1600000] },
      bushehr: { name: 'Bushehr', icon: '⚓', type: 'Coastal metro', state: 'IR-06', col: 0.4, market: 0.35, locality: 0.11, transit: 5, fare: ppp(12000000), walkable: true, size: 'medium', population: [230000, 230000] },
      mashhad: { name: 'Mashhad', icon: '🕌', type: 'Major metro', state: 'IR-09', col: 0.42, market: 0.4, locality: 0.12, transit: 20, fare: ppp(18000000), walkable: true, size: 'enterprise', population: [3000000, 3000000] },
      tabriz: { name: 'Tabriz', icon: '🧶', type: 'Major metro', state: 'IR-03', col: 0.42, market: 0.4, locality: 0.12, transit: 15, fare: ppp(16000000), walkable: true, size: 'enterprise', population: [1600000, 1600000] },
      ahvaz: { name: 'Ahvaz', icon: '🛢️', type: 'Major metro', state: 'IR-10', col: 0.4, market: 0.38, locality: 0.12, transit: 10, fare: ppp(14000000), walkable: false, size: 'large', population: [1200000, 1200000] },
      qom: { name: 'Qom', icon: '📿', type: 'Major metro', state: 'IR-25', col: 0.4, market: 0.38, locality: 0.11, transit: 10, fare: ppp(14000000), walkable: true, size: 'large', population: [1300000, 1300000] },
      kermanshah: { name: 'Kermanshah', icon: '⛰️', type: 'Mid-size city', state: 'IR-17', col: 0.36, market: 0.32, locality: 0.1, transit: 8, fare: ppp(12000000), walkable: true, size: 'medium', population: [950000, 950000] },
      rasht: { name: 'Rasht', icon: '🌧️', type: 'Mid-size city', state: 'IR-01', col: 0.38, market: 0.35, locality: 0.11, transit: 8, fare: ppp(12000000), walkable: true, size: 'medium', population: [700000, 700000] },
    },
    hometowns: ['tehran', 'tehran', 'tehran', 'mashhad', 'mashhad', 'isfahan', 'shiraz', 'tabriz', 'ahvaz', 'qom', 'kermanshah', 'rasht', 'bushehr'],
    population: { 'IR-23': 13.3e6, 'IR-04': 5.1e6, 'IR-14': 4.9e6, 'IR-06': 1.2e6, 'IR-09': 6.4e6, 'IR-03': 3.9e6, 'IR-10': 4.7e6, 'IR-25': 1.3e6, 'IR-17': 2.0e6, 'IR-01': 2.5e6 },
  },
  offices: {
    ir_council: { country: 'IR', name: 'Member of the Islamic City Council', icon: '🏛️', level: 3, term: 4, termLimit: 0, salary: 15000, minAge: 25, residency: 1, cost: 40000, fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    ir_mp: { country: 'IR', name: 'Member of the Majlis (Islamic Consultative Assembly)', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: 45000, minAge: 30, residency: 1, cost: 150000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    ir_president: { country: 'IR', name: 'President of Iran', icon: '🇮🇷', level: 5, term: 4, termLimit: 2, salary: 80000, minAge: 40, residency: 1, cost: 15000000, requires: ['ir_mp'], statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // Courts sit without juries (except press and political offences); qisas, diyeh and the death penalty apply.
    JUSTICE: { trial: 'bench', death: { status: 'active', method: 'hanging' }, sentence: 1.3, jail: (c) => `${town(c)} detention centre (bazdashtgah)`, prison: 'a prison of the Prisons Organization', legalAid: 'a court-appointed lawyer (vakil-e taskhiri)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Bankruptcy (Commercial Code, ver-shekastegi)', wait: 5 }, plan: { name: 'Insolvency petition (e\'sar) and instalments', years: 3, wait: 2 }, homestead: 0, wildcard: ppp(500000000), creditYears: 5 },
    // Inheritance tax: a flat percentage by kind of asset (bank deposits 3%, shares 0.75%, property 7.5% of the transaction value); approximated as one rate.
    INHERITANCE: { name: 'Inheritance tax (INTA)', exemption: 0, brackets: [[Infinity, 0.05]] },
    UNEMPLOYMENT: { name: 'Unemployment insurance (SSO)', rate: 0.55, cap: ppp(MIN_MONTH * 12 * 2), years: 1 },
    SEVERANCE: { perYear: 1 / 12, base: 0 },
    DISABILITY: { name: 'SSO disability pension (az kar oftadegi)', rate: 0.5, floor: ppp(MIN_MONTH * 12), cap: ppp(MIN_MONTH * 12 * 5), minYears: 1, odds: 0.6, stages: ['Medical commission', 'Appeal commission', 'Administrative Justice Court'] },
    SELF_EMPLOYED: { name: 'SSO self-employed insurance (bimeh-ye khish-farma)', rate: 0.12, cap: ppp(MIN_MONTH * 12 * 7) },
    CREDIT: { name: 'credit rating (Iran Credit Scoring)' },
    SMALL_BIZ_LOAN: 'interest-free gharz-ol-hasaneh loan',
    VETERANS: { orgs: ['Foundation of Martyrs and Veterans Affairs (Bonyad-e Shahid)', 'Veterans\' association (isargaran)'], care: 'the Foundation of Martyrs and Veterans Affairs' },
    STOCK_INDEX: 'TEDPIX (Tehran Stock Exchange)',
    MORTGAGES: { closing: 0.04, stress: 0.03, products: { maskan: { name: 'Bank Maskan housing loan (mosharekat)', years: 12, rateAdj: 0.05, minDown: 0.5, minScore: 600, maxDti: 0.4, arm: false }, national: { name: 'National Housing Movement loan', years: 20, rateAdj: 0.02, minDown: 0.3, minScore: 550, maxDti: 0.4 } } },
    // No independent unions: Islamic Labour Councils and the state-recognised Workers' House.
    UNIONS: { police: null, fire: 'Islamic Labour Council', ems: 'Iranian Nursing Organization', health: 'Iranian Nursing Organization', education: 'Teachers\' Trade Associations (independent; often prosecuted)', public: 'Islamic Labour Council', prisons: null, transport: 'Workers\' House', rail: 'Islamic Labour Council (railways)', aviation: 'Workers\' House', pilots: 'Iranian Pilots\' Association', trades: 'Construction Workers\' Guild', industry: 'Workers\' House', retail: 'Guild Chamber (bazaar)', hospitality: 'Workers\' House', services: 'Workers\' House', media: 'Association of Iranian Journalists (closed 2009)', tech: null, arts: 'House of Cinema', postal: 'Islamic Labour Council' },
    CADETS: { jrotc: 'Student Basij', seaCadets: 'Student Basij (naval)' },
    FOREIGN_SERVICE_EXAM: 'Ministry of Foreign Affairs entrance exam (School of International Relations)',
    PROSECUTORS: ['Prosecutor\'s Office (dadsara)', 'Court-appointed defence (vakil-e taskhiri)', 'Supervision and probation'],
    VOLUNTEER_SERVICES: { fire: null, police: 'Basij (neighbourhood patrols)', sar: 'Iranian Red Crescent rescue volunteers', ambulance: 'Iranian Red Crescent volunteers', wildland: 'Forest guards\' volunteers', auxiliary: null, cap: null, cert: 'Passive defence volunteers', redcross: 'Iranian Red Crescent Society', skiPatrol: null, mrc: null },
    VOLUNTEER_PARENTS: { sar: { name: 'the Iranian Red Crescent Society', level: 'national', funds: 0.7, grant: null }, police: { name: 'the Basij Resistance Force', level: 'national', funds: 1, grant: null } },
    NATIONAL_SERVICE: { overseas: null, domestic: 'Sarbaz-moallem (conscript teachers) and Sarbaz-e salamat (conscript doctors)' },
    ACCOUNTS: { dc: 'supplementary pension fund', roth: { name: 'Bourse brokerage account', limit: ppp(50000000000) }, traditional: { name: 'Supplementary pension insurance', limit: ppp(1000000000), share: 0.2 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'Konkur (national university entrance exam)', prep: { name: 'Konkur cram school (amouzeshgah)', cost: ppp(500000000) }, weight: 0.95 },
    AVIATION_AUTHORITY: 'Civil Aviation Organization of Iran',
    COUNTY: 'County (shahrestan)',
    LONG_TERM_CARE: { name: 'family care (the Welfare Organization for the poorest)', covers: 0.05, safetyNet: 'the State Welfare Organization (Behzisti)' },
    WORKPLACE: { equality: 'the Labour Dispute Settlement Board', reservist: 'Basij leave', labourBoard: 'the Labour Dispute Settlement Board' },
    EQUIPMENT: { 'Digital radio + body camera kit': 'Police radio', 'Patrol sedan': 'Patrol car (IKCO Samand)', 'Police SUV': 'Patrol SUV (Toyota Land Cruiser)', 'Pumper engine': 'Fire engine', '100-ft aerial ladder truck': 'Aerial ladder truck', HMMWV: 'Safir jeep', JLTV: 'Toofan armoured car', 'M2 Bradley': 'BMP-2', Stryker: 'Rakhsh APC', 'M1A2 Abrams': 'Karrar tank', 'F-16': 'F-4 Phantom II', 'F-35A': 'MiG-29', 'C-130J': 'C-130H', 'MH-60R Seahawk': 'Sea King', 'F/A-18E/F Super Hornet': 'F-14 Tomcat', 'AAV-7 amphibious assault vehicle': 'BTR-60' },
    LOCAL_ENTITIES: { sole: 'Sole trader (with a guild licence)', llc: 'Sherkat-e Ba Mas\'uliyat-e Mahdud (limited liability company)', ccorp: 'Sherkat-e Sahami-ye Am (public joint-stock company)' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Modir-e Amel (managing director)' },

    /* Schools and credentials */
    EDUCATION: {
      tuition: { community: ppp(150000000), technical: ppp(200000000), online: ppp(150000000), state: 0, private: ppp(600000000), elite: 0 },
      schools: { community: 'Technical and Vocational University', technical: 'Amirkabir University of Technology', online: 'Payame Noor University', state: 'University of Tehran', private: 'Islamic Azad University', elite: 'Sharif University of Technology', academy: 'Imam Ali Officers\' University' },
      words: { 'High School': 'Secondary School (dabirestan)', 'high-school diploma': 'Diploma (Diplom)', 'high school': 'secondary school (dabirestan)', GED: 'adult education diploma (Nehzat-e Savad-amouzi)' },
      licenses: {
        'State Bar License': 'Advocate (Iranian Bar Association, Kanun-e Vokala)', 'Medical License (MD)': 'Medical Council licence (Nezam-e Pezeshki)', 'Board Certification': 'Specialty board (Board-e Takhassosi)', 'Certified Public Accountant (CPA)': 'Certified Accountant (Iranian Association of Certified Public Accountants)',
        'Peace Officer (POST Basic Academy)': 'FARAJA basic training', 'Registered Nurse (RN)': 'Nursing Organization licence', 'Commercial Driver License (Class A)': 'Grade 1 driving licence', 'Commercial Driver License (Class B)': 'Grade 2 driving licence', 'Driver\'s License (Class D)': 'Grade 3 driving licence (base 3)', 'Learner\'s Permit': 'Driving school certificate',
        'Professional Engineer (PE)': 'Engineering Organization licence (Nezam-e Mohandesi)', 'EMT (NREMT)': 'Emergency medical technician (115)', 'Paramedic (NRP)': 'Emergency medicine graduate (115)', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacist (Medical Council)',
      },
    },
    SHORT_CYCLE: 'Kardani (associate degree)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Grade 3 driving licence (gavahinameh-ye paye 3)', 'Heavy goods vehicle licence (articulated)': 'Grade 1 driving licence', 'Heavy goods vehicle licence (rigid)': 'Grade 2 driving licence', 'Bus & coach licence': 'Grade 1 public transport licence', 'Security licence': 'Police-approved guard card', 'Construction site safety card': 'Technical and Vocational safety certificate' },
    PROFESSIONAL_DEGREES: { jd: 'Licence in law + Bar internship (karamuzi)', md: 'Doctor of Medicine (seven years, plus two years\' service)' },
    UNDERGRAD_ENTRY: { jd: 4, md: 7 },
    APPRENTICESHIP_SYSTEMS: { name: 'Technical and Vocational Training Organization course', years: 1, pay: ppp(MIN_MONTH * 6), exam: 'TVTO skills certificate' },

    /* Moving here */
    WORKING_HOLIDAY: null,
    IMMIGRATION: {
      visas: {
        work: { name: 'Work visa (Ministry of Labour work permit)', odds: 0.5, years: 1, degree: true, fee: 100 },
        transfer: { name: 'Work visa (foreign company branch)', odds: 0.6, years: 1, fee: 100 },
        student: { name: 'Student visa', odds: 0.8, years: 4, postStudy: 0, fee: 50 },
        family: { name: 'Residence for the wife of an Iranian man', odds: 0.8, years: 1, fee: 50 },
        retiree: null,
      },
      pr: { name: 'Residence permit (eqamat)', years: 5, fee: 100 },
      // Citizenship by the Civil Code: five years' residence, granted by the Council of Ministers; a foreign wife of an Iranian takes his nationality.
      nat: { years: 5, married: 0, needsPR: true, fromArrival: false, prMin: 5, fee: 100 },
      dualIn: false, dualOut: false, birthright: false, prLapse: 1,
      intlTuition: { mult: 2 },
    },
    ASYLUM: { name: 'Refugee card (amayesh, BAFIA)', odds: 0.3, decision: 2, workAfter: 1, prYears: 0, support: 0 },
    LICENCE_EXCHANGE: [],
    PEERS: [],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'Birth certificate (shenasnameh) at an Iranian consulate', fee: 10, deadline: true },
    PARENT_VISAS: { name: 'Family visa (parent)', needs: 'citizen', odds: 0.6, wait: 1, fee: 50 },
    DIASPORA: { share: 0.04, from: [['AF', 4], ['IQ', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      lower: { name: 'Islamic Consultative Assembly (the Majlis)', seats: 290, presiding: 'Speaker of the Majlis', office: 'ir_mp' },
      exec: 'President of Iran', execOffice: 'ir_president', veto: false,
    },
    PARTY_NAMES: { labor: 'Reformists', business: 'Principlists' },
    CORPORATE_RATE: 0.25,
    HEALTH_SYSTEMS: { wait: 4, waitName: 'public hospital queue', private: { name: 'Supplementary health insurance (bimeh-ye takmili)', premium: ppp(150000000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons'], association: ['education'] },
    AGENCIES: only({
      fbi: { name: 'FARAJA Criminal Investigation Police (Police Agahi)', employers: ['Police Agahi — Tehran', 'Police Agahi — Mashhad'], titles: { trainee: 'Detective (probation)', agent: 'Detective (karagah)', senior: 'Senior Detective', bau: 'Criminal psychologist', ssa: 'Head of Department (Sargord)', asac: 'Deputy Chief (Sarhang)', sac_cmd1: 'Provincial Agahi chief', sac_cmd2: 'Deputy Commander, Police Agahi', sac_cmd3: 'Commander, Police Agahi (Sartip)', sac: 'Commander of the Criminal Investigation Police' } },
      dea: { name: 'FARAJA Anti-Narcotics Police', employers: ['Anti-Narcotics Police — Tehran', 'Anti-Narcotics Police — Sistan and Baluchestan'] },
      usss: { name: 'Ansar al-Mahdi Protection Corps (IRGC)', employers: ['Ansar al-Mahdi Corps — Tehran'] },
      borderPatrol: { name: 'Border Guard Command (Marzbani)', employers: ['Border Guard — Imam Khomeini International Airport', 'Border Guard — Mirjaveh crossing'] },
      federalPrisons: { name: 'Prisons Organization', employers: ['Evin Prison', 'Greater Tehran Central Prison (Fashafuyeh)'] },
      postal: { name: 'Iran Post', employers: ['Iran Post — Tehran sorting centre'] },
      benefitsClaims: { name: 'Social Security Organization', employers: ['SSO branch office'] },
      caseOfficer: { name: 'Ministry of Intelligence (VAJA)', employers: ['VAJA — Tehran'] },
      intelligence: { name: 'Ministry of Intelligence (VAJA)', employers: ['VAJA — Tehran'] },
      meteorology: { name: 'Iran Meteorological Organization', employers: ['IRIMO — Tehran'] },
      regulatory: { name: 'Financial Regulation (Central Bank of Iran · Securities and Exchange Organization · INTA)', employers: ['Central Bank of Iran', 'Securities and Exchange Organization'] },
      foreignService: { name: 'Ministry of Foreign Affairs', employers: ['Ministry of Foreign Affairs — Tehran'] },
      parkService: { name: 'Department of Environment game wardens (mohitban)', employers: ['Golestan National Park', 'Touran Protected Area'] },
      airTrafficControl: { name: 'Iran Airports and Air Navigation Company', employers: ['Tehran Area Control Centre'] },
      nationalLab: { name: 'Atomic Energy Organization of Iran', employers: ['AEOI — Tehran'] },
      oig: { name: 'Supreme Audit Court', employers: ['Supreme Audit Court — Tehran'] },
    }),
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, corrections: null,
      education: { name: 'Ministry of Education', employer: (c) => `Education Department of ${town(c)} — state school`, titles: { sub: 'Contract teacher (haqq-ol-tadris)', teacher: 'Teacher (Farhangian graduate)', senior: 'Senior Teacher', coach: 'Subject adviser', specialist: 'Deputy for education (moaven-e amouzeshi)', chair: 'Head of subject group', ap: 'Deputy Principal (moaven)', principal: 'Principal (modir)', director: 'District Education Director', assistantSuper: 'Deputy Provincial Director-General', ...cmd('superintendent', ['Provincial Director-General of Education'], 'Deputy Minister of Education') } },
      municipalAdmin: { name: 'Municipality (shahrdari)', employer: (c) => `${town(c)} Municipality`, titles: { clerk: 'Clerk (karmand)', deputyClerk: 'Administrative expert', cityClerk: 'Secretary of the City Council', analyst: 'Financial expert', seniorAnalyst: 'Senior financial expert', financeDirector: 'Deputy Mayor for Finance', manager: 'District Mayor', acm: 'Deputy Mayor', ...cmd('cityManager', ['First Deputy Mayor'], 'Mayor (shahrdar, chosen by the City Council)') } },
      police: {
        name: 'Law Enforcement Command (FARAJA)', employer: (c) => `FARAJA — ${town(c)} police station (kalantari)`,
        titles: { recruit: 'Police conscript (sarbaz-e vazifeh)', officer: 'Police Gorouhban-e Sevom', senior: 'Police Gorouhban-e Yekom', detective: 'Agahi detective', seniorDetective: 'Agahi senior detective', detSergeant: 'Ostovar (Agahi)', detLieutenant: 'Setvan (Agahi)', detCaptain: 'Sarvan (Agahi)', sergeant: 'Ostovar-e Yekom', lieutenant: 'Setvan-e Yekom', captain: 'Sarvan (station chief)', deputyChief: 'Sargord', ...cmd('chief', ['Sarhang (county police chief)', 'Sartip-e Dovom (provincial commander)', 'Sardar (Deputy Commander of FARAJA)'], 'Commander of FARAJA') },
      },
      fire: {
        name: 'Fire and Safety Services Organization (Atash-neshani)', employer: (c) => `${town(c)} Municipality Fire and Safety Services — station`,
        titles: { recruit: 'Trainee firefighter', firefighter: 'Firefighter (atash-neshan)', engineer: 'Fire engine driver', inspector: 'Fire safety inspector', investigator: 'Fire investigator', lieutenant: 'Shift commander', captain: 'Station chief', battalion: 'Zone commander', deputyChief: 'Deputy for operations', ...cmd('chief', ['Deputy Director'], 'Director of the Fire and Safety Services Organization') },
      },
      ems: {
        name: 'Emergency Medical Services (115)', employer: (c) => `115 Emergency — ${town(c)} base`,
        titles: { emt: 'Emergency medical technician', paramedic: 'Emergency medicine technician (BSc)', criticalCare: 'Senior technician (ALS)', flight: 'Air ambulance technician', fto: 'Instructor', supervisor: 'Base supervisor', captain: 'Head of dispatch (EOC)', deputy: 'Deputy director, provincial EMS', ...cmd('chief', ['Director of provincial EMS'], 'Head of the National Emergency Organization') },
      },
      dispatch: { name: '110 / 115 / 125 call centre', employer: (c) => `Emergency operations centre — ${town(c)}`, titles: { trainee: 'Operator (trainee)', telecommunicator: 'Operator', senior: 'Senior operator', training: 'Trainer', supervisor: 'Shift supervisor', ...cmd('director', ['Centre manager'], 'Head of emergency communications') } },
      prosecution: { name: 'Prosecutor\'s Office (Dadsara)', employer: (c) => `Public and Revolutionary Prosecutor's Office of ${town(c)}`, titles: { clerk: 'Court clerk', ada: 'Assistant prosecutor (dadyar)', senior: 'Investigating magistrate (bazpors)', trial: 'Deputy prosecutor', chiefDeputy: 'Public and Revolutionary Prosecutor', ...cmd('first', ['Provincial chief justice'], 'Prosecutor-General of Iran') } },
    }),
    NATIONAL_SERVICES: ['police'],
    POLICE_UNITS: { k9: 'Police K9 unit', swat: 'NOPO (Special Unit for Counter-Terrorism)', traffic: 'Traffic Police (Police-e Rahvar)', narcotics: 'Anti-Narcotics Police', gang: 'Agahi organised crime department', negotiator: 'Crisis negotiation team', sro: 'Moral Security Police (gasht-e ershad)', instructor: 'Amin Police University', ia: 'FARAJA inspectorate (Bazresi)', protection: 'Special Units (Yegan-e Vizheh)' },
    POLICE_BUREAUS: { homicide: 'Agahi homicide department', svu: 'Family and juvenile police', property: 'Agahi theft department', robbery: 'Agahi armed robbery department', cyber: 'FATA (Cyber Police)' },
    VOLUNTEER_MEDAL: 'Red Crescent volunteer award',

    /* The armed forces: the Artesh and the Revolutionary Guards */
    FORCES: {
      pay: 0.3, exposure: 0.4,
      // Sarbazi: about 21 months at 18 or after university, longer in border regions; the end-of-service card
      // is needed for a passport, a government job and many licences. Women are exempt.
      conscription: { kind: 'universal', age: 18, months: 21, genders: ['male'], branches: ['army'], name: 'Sarbazi (military service)', text: 'Your call-up has come: about 21 months as a sarbaz. Without the end-of-service card (kart-e payan-e khedmat) you can\'t get a passport or a government job.' },
      branches: {
        army: { name: 'Islamic Republic of Iran Army Ground Forces (Artesh)', icon: '🇮🇷', motto: 'Allahu Akbar', basic: 'basic training (amouzesh-e nezami) at a training centre', officerSchool: 'Imam Ali Officers\' University', enlisted: ENLISTED, officer: OFFICERS },
        navy: { name: 'Islamic Republic of Iran Navy', icon: '⚓', motto: 'Allahu Akbar', basic: 'naval training centre, Bandar Anzali', officerSchool: 'Imam Khomeini Naval University, Nowshahr', enlisted: ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Islamic Republic of Iran Air Force', icon: '✈️', motto: 'Allahu Akbar', basic: 'air force training centre', officerSchool: 'Shahid Sattari Aeronautical University', enlisted: ENLISTED, officer: OFFICERS },
        marines: { name: 'Islamic Revolutionary Guard Corps (Sepah)', icon: '🟩', motto: 'Wa a\'iddu lahum (Prepare against them)', basic: 'IRGC basic training', officerSchool: 'Imam Hossein University', enlisted: ENLISTED, officer: OFFICERS },
        guard: { name: 'Basij Resistance Force', icon: '🛡️', motto: 'Allahu Akbar', basic: 'Basij training camp', officerSchool: 'the Basij commanders\' course', enlisted: ENLISTED, officer: OFFICERS },
      },
      bases: {
        army: [['tehran', 'Lavizan garrison, Tehran'], ['isfahan', '55th Airborne Brigade, Shiraz road'], ['kermanshah', '81st Armoured Division'], ['tabriz', '21st Infantry Division'], ['mashhad', '77th Infantry Division']],
        navy: [['bushehr', 'Bushehr naval base'], ['rasht', 'Bandar Anzali naval base (Caspian)']],
        airforce: [['tehran', 'Mehrabad (1st Tactical Air Base)'], ['shiraz', '7th Tactical Air Base, Shiraz'], ['isfahan', '8th Tactical Air Base, Isfahan'], ['bushehr', '6th Tactical Air Base, Bushehr']],
        marines: [['tehran', 'Sarallah Headquarters'], ['ahvaz', 'Karbala Base'], ['qom', 'Ali Ibn Abi Taleb division']],
      },
      overseas: {
        army: [['Syria', 'military advisers (to 2024)', 1, false]],
        navy: [['Gulf of Aden', 'anti-piracy flotilla', 1, false]],
        airforce: [],
        marines: [['Syria', 'military advisers (to 2024)', 1, false], ['Iraq', 'advisers to the Popular Mobilization Forces', 1, false]],
      },
    },
    MIL_SPECIAL: { drill: { names: 'Training centre instructor' }, recruiter: { names: 'NAJA conscription office (Nezam Vazifeh) officer' }, honorGuard: { names: 'Army honour guard', desc: 'Armed Forces Day (29 Farvardin) and state ceremonies.' }, rotc: { names: 'Instructor, Imam Ali Officers\' University' }, joint: { names: 'Staff officer, General Staff of the Armed Forces' }, fellow: { names: 'Fellow, Supreme National Defence University' }, commissioning: 'officer course from the ranks (Ostovari to Setvani)', chiefs: { army: 'Commander of the Army Ground Forces', navy: 'Commander of the Navy', airforce: 'Commander of the Air Force', marines: 'Commander-in-Chief of the IRGC' }, chairman: 'Chief of the General Staff of the Armed Forces' },
    PME: { enlisted: ['Basic NCO course', 'Gorouhban course', 'Advanced NCO course', 'Ostovar course', 'Senior Ostovar course'], officer: ['Officers\' basic course', 'Command and Staff University (DAFOOS)', 'Supreme National Defence University'] },
    QUALS: { airborne: 'Parachute course (Shiraz)', rangerSchool: 'Takavar (commando) course', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance course', combatDiver: 'Combat diver course', dli: 'Language course', instructor: 'Instructors\' course', sere: 'Survival course', expertBadge: 'Takavar badge' },
    SOF: {
      ranger: sf('65th Airborne Special Forces Brigade (NOHED)', 'NOHED selection and commando course', '65th Airborne Special Forces Brigade', 'NOHED badge', 'The Artesh\'s special forces: reconnaissance, raids and hostage rescue.', ['a counter-terrorism operation in Sistan and Baluchestan', 'a hostage-rescue standby']),
      seal: sf('Navy Takavaran', 'the naval commando course', 'Takavaran Brigade, Bandar Abbas', 'naval commando badge', 'Navy commandos and boarding teams.', ['an escort mission in the Gulf of Aden']),
    },
    MIL_UNITS: { ground: ['55th Airborne Brigade', '65th Airborne Special Forces Brigade', '81st Armoured Division', '92nd Armoured Division'], naval: ['IRIS Jamaran', 'IRIS Sahand', 'IRIS Fateh (submarine)'], air: ['TFB.1 Mehrabad', '8th Tactical Air Base (F-14)', '6th Tactical Air Base (F-4)'], marines: ['27th Mohammad Rasulullah Division', '8th Najaf Ashraf Division', '41st Sarallah Division'] },
    MIL_SUMMARY: 'a disciplinary punishment by your commander (armed forces disciplinary regulations)',
    SERVICE_TERMS: { maxYears: { enlisted: 30, officer: 35 }, ages: { enlisted: 55, officer: 58, flag: 62 }, join: { enlisted: [18, 25], officer: [18, 22] }, name: 'service obligation (ta\'ahhod-e khedmat)' },
    MILITARY_JUSTICE: { code: 'the Armed Forces Crimes Law', court: 'a military court (dadgah-e nezami)', prison: 'a military prison', counsel: 'a military defence lawyer' },
    VETTING: { form: 'ideological-political vetting (gozinesh) and the Counter-Intelligence Protection Organization', publicTrust: 'Mahramaneh (confidential)', secret: 'Serri (secret)', topSecret: 'Kamelan Serri (top secret)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Imam Ali Officers\' University', navy: 'Imam Khomeini Naval University, Nowshahr', airforce: 'Shahid Sattari Aeronautical University' },
    THEATERS: [
      { id: 'israelStrikes', name: 'a missile and air war with Israel', adversary: 'Israel', intensity: 3, home: 0.5, weight: 15 },
      { id: 'baluch', name: 'clashes with insurgents in Sistan and Baluchestan', adversary: 'Baluch insurgents', intensity: 1, home: 0.1, weight: 25, internal: true },
      { id: 'kurdish', name: 'border fighting with Kurdish armed groups', adversary: 'Kurdish armed groups', intensity: 1, home: 0.1, weight: 20, internal: true },
    ],
    WAR_START_CHANCE: 0.006,
    MEDALS: {
      moh: { name: 'Order of Fath (1st class)', ribbon: R('#239f40', '#ffffff', '#da0000') }, serviceCross: { name: 'Order of Fath (2nd class)' }, silverStar: { name: 'Order of Courage (Nishan-e Shoja\'at)' },
      dsm: { name: 'Order of Nasr' }, legionOfMerit: { name: 'Order of Service (military)' }, bronzeStar: { name: 'Order of Fath (3rd class)' },
      purpleHeart: { name: 'Janbaz (wounded veteran) status' }, msm: { name: 'Medal of Merit' }, commendation: { name: 'Commander\'s commendation (taqdirnameh)' }, achievement: { name: 'Letter of appreciation' },
      combatAction: null, goodConduct: { name: 'Medal of Discipline' }, humanitarian: { name: 'Red Crescent medal' }, expeditionary: { name: 'Defence Medal' }, ndsm: null,
    },
    // State orders under the 1990 law: the Order of Independence, Service, Knowledge, Culture and Art, Labour and Production…
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'labour', name: 'Order of Labour and Production', min: 40, ribbon: R('#239f40', '#ffffff', '#239f40') },
        { id: 'culture', name: 'Order of Culture and Art', min: 80, ribbon: R('#239f40', '#ffffff', '#da0000') },
        { id: 'knowledge', name: 'Order of Knowledge (Danesh)', min: 130, ribbon: R('#239f40', '#ffd700', '#239f40') },
        { id: 'service', name: 'Order of Service (Khedmat)', min: 190, ribbon: R('#239f40', '#ffd700', '#da0000') },
        { id: 'independence', name: 'Order of Independence (Esteqlal)', min: 260, ribbon: R('#da0000', '#ffd700', '#239f40') },
      ],
    },
    PARDON: 'the Supreme Leader (amnesty on religious and national holidays)',
    COMBAT_TEMPO: 0.25,
    MIL_PENSIONS: { name: 'Armed Forces Social Security Organization (SATA) pension', rate: 1 / 30, cap: 1, vest: 10, immediate: { enlisted: 30, officer: 30 }, deferredAge: 55, lumpSum: 0.05 },
    DIRECT_ENTRY: {
      police: [{ id: 'amin', name: 'Amin Police University cadetship', levelId: 'lieutenant', education: 'highschool', maxAge: 22, odds: 0.08, school: 'four years at Amin Police University' }],
    },
    BENCHES: {
      route: 'career', appointedBy: 'the Head of the Judiciary', retire: 65,
      school: { name: 'judicial training (Judiciary\'s Judicial Sciences University)', exam: 'judges\' entrance exam (azmoun-e qezavat), with gozinesh vetting', years: 2, maxAge: 40, practiceInstead: 0, stipend: 8000, minSmarts: 60 },
      ladder: [
        { id: 'peace', name: 'Judge of a Dispute Resolution Council', icon: '🔨', salary: 15000, entry: true },
        { id: 'general', name: 'Judge of the General Court (dadgah-e omumi)', icon: '⚖️', salary: 22000, after: 4 },
        { id: 'appeal', name: 'Judge of the Provincial Court of Appeals', icon: '📜', salary: 30000, after: 12 },
        { id: 'supreme', name: 'Judge of the Supreme Court of Iran', icon: '🏛️', salary: 40000, pick: 'nominated', minYears: 20, appointedBy: 'the Head of the Judiciary' },
      ],
    },
  },
};
