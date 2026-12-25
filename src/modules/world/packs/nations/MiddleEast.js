/**
 * The Middle East and Afghanistan–Pakistan: Gulf monarchies that host foreign
 * bases, the countries of the wars in Iraq, Syria, Yemen and Afghanistan, and
 * the UN missions in Lebanon and the Golan. Built with nation(); PPP factors
 * are World Bank 2023 (local currency per US$), approximate where the currency
 * has collapsed.
 */
import { nation } from '../Nation.js';

const ARAB_ENLISTED = ['Jundi (Private)', 'Jundi Awwal', "Areef (Corporal)", 'Raqib (Sergeant)', 'Raqib Awwal', 'Musa\'id (Warrant Officer)', 'Musa\'id Awwal', 'Senior Warrant Officer', 'Chief Warrant Officer'];
const ARAB_OFFICERS = ['Mulazim (Second Lieutenant)', 'Mulazim Awwal (Lieutenant)', 'Naqib (Captain)', 'Ra\'id (Major)', 'Muqaddam (Lieutenant Colonel)', 'Aqid (Colonel)', 'Amid (Brigadier)', 'Liwa (Major General)', 'Fariq (Lieutenant General)', 'Fariq Awwal (General)'];
const ARAB_POLICE = ['Police recruit', 'Shurti (Constable)', 'Areef', 'Raqib', 'Mulazim', 'Naqib', 'Ra\'id', 'Muqaddam', 'Aqid', 'Liwa'];
const arabNames = (extra = {}) => ({
  male: ['Mohammed', 'Ahmed', 'Ali', 'Omar', 'Khalid', 'Abdullah', 'Yousef', 'Hassan', 'Ibrahim', 'Faisal', 'Saeed', 'Tariq', ...(extra.male ?? [])],
  female: ['Fatima', 'Aisha', 'Mariam', 'Noura', 'Sara', 'Huda', 'Layla', 'Reem', 'Amal', 'Hanan', 'Zainab', 'Lina', ...(extra.female ?? [])],
  last: extra.last,
});
const GULF = (o) => ({ informality: 0.05, retire: 60, cityFare: 3, fees: 0, redCrescent: true, death: 'execution', immig: { work: 'Employment visa and residence permit (kafala sponsorship)', pr: 'Long-term "golden" residence', natYears: 30, dual: false, asylum: false }, sentence: 1.2, diaspora: 0.4, diasporaFrom: [['IN', 3], ['PH', 2], ['PK', 1]], ...o });

export const SA = nation(GULF({
  id: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', demonym: 'Saudi', capital: 'Riyadh', cur: ['SAR', '﷼'], ppp: 1.6, languages: ['Arabic'], emergency: '911 / 999',
  tax: { allowance: 0, brackets: [[Infinity, 0]], contributions: [['GOSI social insurance', 0.0975, 540000]], label: 'Zakat, Tax and Customs Authority (ZATCA)', vat: 0.15, corporate: 0.2 },
  pension: { name: 'GOSI pension', short: 'GOSI', rate: 0.18, cap: 540000 }, health: { name: 'Ministry of Health hospitals', short: 'MOH care', coinsurance: 0.05, oopMax: 2000, wait: 4 }, unemployment: ['SANED unemployment insurance', 0.6, 108000, 1],
  names: arabNames({ male: ['Turki', 'Bandar', 'Nayef', 'Sultan'], female: ['Haya', 'Lulwa', 'Dana', 'Shahad'], last: ['Al-Otaibi', 'Al-Qahtani', 'Al-Ghamdi', 'Al-Zahrani', 'Al-Shehri', 'Al-Harbi', 'Al-Dosari', 'Al-Mutairi', 'Al-Shammari', 'Al-Anazi', 'Al-Subaie', 'Al-Saud'] }),
  provinceWord: 'Province', provinces: [['SA-01', 'Riyadh Province', 8.6], ['SA-02', 'Makkah Province', 8.0], ['SA-04', 'Eastern Province', 5.1], ['SA-07', 'Tabuk Province', 0.9]],
  cities: [['riyadh', 'Riyadh', '🏙️', 'Capital region', 'SA-01', 'mega', 7000000, 0.75, 0.9], ['jeddah', 'Jeddah', '🌊', 'Coastal metro', 'SA-02', 'large', 3700000, 0.72, 0.85], ['mecca', 'Mecca', '🕋', 'Major metro', 'SA-02', 'large', 2400000, 0.7, 0.75], ['dammam', 'Dammam', '🛢️', 'Coastal metro', 'SA-04', 'large', 1300000, 0.72, 0.9], ['tabuk', 'Tabuk', '🏜️', 'Small town', 'SA-07', 'medium', 600000, 0.6, 0.7]],
  gov: { system: 'absolute', head: 'King and Prime Minister', lower: ['Consultative Assembly (Majlis ash-Shura)', 150], parties: ['(political parties are banned)', '(political parties are banned)'], pardon: 'the King' },
  police: { name: 'Public Security (Saudi Police)', local: (c) => `${c.split(',')[0]} Police`, academy: 'the King Fahd Security College', head: 'Director of Public Security', ranks: ARAB_POLICE },
  fire: 'General Directorate of Civil Defense', ems: 'Saudi Red Crescent Authority', prosecution: 'Public Prosecution', prosecutor: 'Attorney General', intel: 'General Intelligence Presidency', foreign: 'Ministry of Foreign Affairs', prisons: 'General Directorate of Prisons', border: 'Border Guard', post: 'Saudi Post (SPL)', pensionAgency: 'GOSI', centralBank: 'Saudi Central Bank (SAMA)', audit: 'General Court of Audit', nationalFire: true, civilDefence: 'General Directorate of Civil Defense',
  forces: { army: 'Royal Saudi Land Forces', navy: 'Royal Saudi Navy', air: 'Royal Saudi Air Force', reserve: 'Saudi Arabian National Guard', academy: 'the King Abdulaziz Military Academy', head: 'Chief of the General Staff', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 0.8, bases: { army: [['riyadh', 'Riyadh military city'], ['tabuk', 'King Faisal Military City, Tabuk']], navy: [['jeddah', 'King Faisal Naval Base'], ['dammam', 'King Abdulaziz Naval Base']], airforce: [['riyadh', 'Prince Sultan Air Base'], ['dammam', 'King Abdulaziz Air Base, Dhahran']] }, overseas: [['Yemen', 'the coalition intervention in Yemen']] },
  war: [{ id: 'yemen', name: 'the war in Yemen', adversary: 'the Houthis', intensity: 2, home: 0.1, weight: 30 }], warChance: 0.006,
  orders: [['', 'Order of King Abdulaziz (3rd class)'], ['', 'Order of King Abdulaziz (2nd class)'], ['', 'Order of King Abdulaziz (1st class)'], ['', 'Order of King Abdulaziz (Excellent class)']],
  medals: { top: 'Order of King Faisal', valour: 'Medal of Courage', service: 'Military Service Medal', campaign: 'Decisive Storm Medal' },
  courts: { top: 'Supreme Court', high: 'General Court', appeal: 'Court of Appeal', magistrate: 'Judge (qadi)', appointedBy: 'the King, on the Supreme Judicial Council\'s recommendation' },
  edu: { exam: 'Qudurat and Tahsili tests', state: 'King Saud University', private: 'Prince Sultan University', elite: 'King Abdullah University of Science and Technology (KAUST)', tvet: 'Technical and Vocational Training Corporation college' },
  unions: null, stock: 'Tadawul All Share Index (TASI)', lender: 'Al Rajhi Bank',
  religion: { sunni: 85, shia: 10, catholic: 3, hindu: 1, none: 1 },
  farm: { price: 2000, unit: 'ha', plots: [5, 10, 25, 50, 100], prod: 0.6, grass: 0.2, drought: 2.5, flood: 0.3, crops: ['wheat', 'vegetables', 'orchard', 'hay', 'pasture'] },
}));

export const AE = nation(GULF({
  id: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', demonym: 'Emirati', capital: 'Abu Dhabi', cur: ['AED', 'د.إ'], ppp: 2.2, languages: ['Arabic', 'English'], emergency: '999',
  tax: { allowance: 0, brackets: [[Infinity, 0]], contributions: [['GPSSA pension (citizens)', 0.05, null]], label: 'Federal Tax Authority', vat: 0.05, corporate: 0.09 },
  pension: { name: 'GPSSA pension', short: 'GPSSA', rate: 0.2 }, health: { name: 'mandatory employer health insurance', short: 'health insurance', coinsurance: 0.2, oopMax: 3000, wait: 1 }, unemployment: ['Involuntary Loss of Employment scheme', 0.6, 240000, 0.25],
  names: arabNames({ male: ['Rashid', 'Hamdan', 'Mansour', 'Zayed'], female: ['Shamma', 'Mahra', 'Hessa', 'Alia'], last: ['Al-Mansoori', 'Al-Nahyan', 'Al-Maktoum', 'Al-Dhaheri', 'Al-Ketbi', 'Al-Mazrouei', 'Al-Suwaidi', 'Al-Hammadi', 'Al-Shamsi', 'Al-Falasi', 'Al-Nuaimi', 'Al-Qasimi'] }),
  provinceWord: 'Emirate', provinces: [['AE-AZ', 'Abu Dhabi', 3.8], ['AE-DU', 'Dubai', 3.6], ['AE-SH', 'Sharjah', 1.8]],
  cities: [['abudhabi', 'Abu Dhabi', '🕌', 'Capital region', 'AE-AZ', 'large', 1500000, 1.0, 1.2], ['dubai', 'Dubai', '🏙️', 'Major metro', 'AE-DU', 'large', 3600000, 1.1, 1.3], ['sharjah', 'Sharjah', '📚', 'Coastal metro', 'AE-SH', 'large', 1800000, 0.85, 1.0], ['alain', 'Al Ain', '🌴', 'Mid-size city', 'AE-AZ', 'medium', 770000, 0.85, 0.95]],
  gov: { system: 'absolute', head: 'Prime Minister (Ruler of Dubai)', lower: ['Federal National Council', 40], parties: ['(no political parties)', '(no political parties)'], pardon: 'the President of the UAE' },
  police: { name: 'UAE police (emirate police forces)', local: (c) => `${c.split(',')[0]} Police`, academy: 'the Police Academy', head: 'Commander-in-Chief of Police', ranks: ARAB_POLICE },
  fire: 'Civil Defence Authority', ems: 'National Ambulance', prosecution: 'Federal Public Prosecution', prosecutor: 'Attorney General', intel: 'Signals Intelligence Agency / State Security', foreign: 'Ministry of Foreign Affairs', prisons: 'Punitive and Correctional Establishments', border: 'Federal Authority for Identity, Citizenship, Customs and Port Security', post: 'Emirates Post', centralBank: 'Central Bank of the UAE', audit: 'UAE Accountability Authority', nationalFire: true,
  forces: { army: 'UAE Land Forces', navy: 'UAE Navy', air: 'UAE Air Force and Air Defence', reserve: 'UAE National Service reserve', academy: 'the Zayed II Military College', head: 'Chief of Staff of the Armed Forces', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 0.9, conscription: { kind: 'universal', age: 18, months: 11, genders: ['male'], branches: ['army'], name: 'National and Reserve Service', text: 'Emirati men serve eleven months of national service between 18 and 30 (women may volunteer).' }, bases: { army: [['abudhabi', 'Zayed Military City'], ['alain', 'Al Ain garrison']], navy: [['abudhabi', 'Abu Dhabi naval base']], airforce: [['abudhabi', 'Al Dhafra Air Base']] }, overseas: [['Yemen', 'the coalition in Yemen']] },
  orders: [['', 'Order of Independence (4th class)'], ['', 'Order of Independence (2nd class)'], ['', 'Order of Zayed (2nd class)'], ['', 'Order of Zayed']],
  courts: { top: 'Federal Supreme Court', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Judge', appointedBy: 'the President of the UAE' },
  edu: { exam: 'Emirates Standardized Test (EmSAT)', state: 'United Arab Emirates University', private: 'American University of Sharjah', elite: 'Khalifa University', tvet: 'Higher Colleges of Technology' },
  unions: null, stock: 'ADX General Index', lender: 'Emirates NBD', diaspora: 0.85,
  religion: { sunni: 70, shia: 6, hindu: 12, catholic: 6, buddhist: 2, none: 4 },
}));

export const QA = nation(GULF({
  id: 'QA', name: 'Qatar', flag: '🇶🇦', demonym: 'Qatari', capital: 'Doha', cur: ['QAR', 'ر.ق'], ppp: 2.4, languages: ['Arabic', 'English'], emergency: '999',
  tax: { allowance: 0, brackets: [[Infinity, 0]], contributions: [['Social insurance (citizens)', 0.07, null]], label: 'General Tax Authority', vat: 0, corporate: 0.1 },
  pension: { name: 'General Retirement and Social Insurance Authority pension', short: 'GRSIA', rate: 0.2 }, health: { name: 'Hamad Medical Corporation', short: 'HMC', coinsurance: 0.05, oopMax: 1000, wait: 2 },
  names: arabNames({ male: ['Tamim', 'Jassim', 'Hamad', 'Nasser'], female: ['Moza', 'Al-Anoud', 'Sheikha', 'Maha'], last: ['Al-Thani', 'Al-Kuwari', 'Al-Marri', 'Al-Sulaiti', 'Al-Mohannadi', 'Al-Naimi', 'Al-Hajri', 'Al-Kubaisi', 'Al-Emadi', 'Al-Attiyah', 'Al-Khulaifi', 'Al-Mannai'] }),
  provinceWord: 'Municipality', provinces: [['QA-DA', 'Doha', 1.2], ['QA-RA', 'Al Rayyan', 1.0]],
  cities: [['doha', 'Doha', '🏙️', 'Capital region', 'QA-DA', 'large', 1200000, 1.0, 1.3], ['alrayyan', 'Al Rayyan', '🏟️', 'Mid-size city', 'QA-RA', 'medium', 600000, 0.95, 1.2], ['aludeid', 'Al Udeid', '✈️', 'Rural', 'QA-RA', 'small', 10000, 0.9, 1.1]],
  gov: { system: 'absolute', head: 'Prime Minister (appointed by the Emir)', lower: ['Shura Council', 45], parties: ['(no political parties)', '(no political parties)'], pardon: 'the Emir' },
  police: { name: 'Qatar Police (Ministry of Interior)', local: (c) => `${c.split(',')[0]} Security Department`, academy: 'the Police College', head: 'Director General of Public Security', ranks: ARAB_POLICE },
  fire: 'General Directorate of Civil Defence', ems: 'Hamad Medical Corporation Ambulance Service', prosecution: 'Public Prosecution', prosecutor: 'Attorney General', intel: 'State Security Bureau', foreign: 'Ministry of Foreign Affairs', prisons: 'Penal and Correctional Institutions Department', post: 'Qatar Post', centralBank: 'Qatar Central Bank', audit: 'State Audit Bureau', nationalFire: true,
  forces: { army: 'Qatari Emiri Land Force', navy: 'Qatari Emiri Navy', air: 'Qatari Emiri Air Force', reserve: 'Qatar National Service reserve', academy: 'the Ahmed bin Mohammed Military College', head: 'Chief of Staff', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 1, conscription: { kind: 'universal', age: 18, months: 12, genders: ['male'], branches: ['army'], name: 'National Service', text: 'Qatari men aged 18 to 35 serve twelve months of national service.' }, bases: { army: [['doha', 'Doha garrison']], navy: [['doha', 'Doha naval base']], airforce: [['aludeid', 'Al Udeid Air Base']] }, overseas: [] },
  orders: [['', 'Order of Merit (Qatar)'], ['', 'Order of Independence'], ['', 'Order of the Emir'], ['', 'Collar of Independence']],
  courts: { top: 'Court of Cassation', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Judge', appointedBy: 'the Emir, on the Supreme Judiciary Council\'s proposal' },
  edu: { exam: 'secondary school certificate', state: 'Qatar University', private: 'Georgetown University in Qatar', elite: 'Hamad Bin Khalifa University', tvet: 'Community College of Qatar' },
  unions: null, stock: 'QE Index', lender: 'Qatar National Bank', diaspora: 0.85,
  religion: { sunni: 65, shia: 5, hindu: 15, catholic: 10, buddhist: 3, none: 2 },
}));

export const KW = nation(GULF({
  id: 'KW', name: 'Kuwait', flag: '🇰🇼', demonym: 'Kuwaiti', capital: 'Kuwait City', cur: ['KWD', 'د.ك'], ppp: 0.17, languages: ['Arabic'], emergency: '112',
  tax: { allowance: 0, brackets: [[Infinity, 0]], contributions: [['PIFSS social security (citizens)', 0.105, null]], label: 'Ministry of Finance', vat: 0, corporate: 0.15 },
  pension: { name: 'PIFSS pension', short: 'PIFSS', rate: 0.22 }, health: { name: 'Ministry of Health hospitals', short: 'public hospitals', coinsurance: 0.05, oopMax: 300, wait: 3 },
  names: arabNames({ male: ['Fahad', 'Mishal', 'Bader', 'Jaber'], female: ['Dalal', 'Shaikha', 'Ghadeer', 'Bashayer'], last: ['Al-Sabah', 'Al-Mutairi', 'Al-Ajmi', 'Al-Enezi', 'Al-Rashidi', 'Al-Kandari', 'Al-Awadhi', 'Al-Shammari', 'Al-Hajeri', 'Al-Fadhli', 'Al-Saleh', 'Behbehani'] }),
  provinceWord: 'Governorate', provinces: [['KW-KU', 'Capital Governorate', 0.6], ['KW-AH', 'Al Ahmadi Governorate', 1.0], ['KW-JA', 'Al Jahra Governorate', 0.6]],
  cities: [['kuwaitcity', 'Kuwait City', '🏙️', 'Capital region', 'KW-KU', 'large', 3100000, 0.85, 1.1], ['ahmadi', 'Al Ahmadi', '🛢️', 'Mid-size city', 'KW-AH', 'medium', 600000, 0.8, 1.0], ['arifjan', 'Camp Arifjan', '🪖', 'Rural', 'KW-AH', 'small', 10000, 0.75, 0.95], ['jahra', 'Al Jahra', '🏜️', 'Small town', 'KW-JA', 'medium', 500000, 0.75, 0.9]],
  gov: { system: 'absolute', head: 'Prime Minister (appointed by the Emir)', lower: ['National Assembly (suspended)', 50], parties: ['(no legal parties)', '(no legal parties)'], pardon: 'the Emir' },
  police: { name: 'Kuwait Police (Ministry of Interior)', local: (c) => `${c.split(',')[0]} Security Directorate`, academy: 'the Saad Al-Abdullah Academy for Security Sciences', head: 'Undersecretary of the Interior', ranks: ARAB_POLICE },
  fire: 'Kuwait Fire Force', ems: 'Emergency Medical Services Department', prosecution: 'Public Prosecution', prosecutor: 'Attorney General', intel: 'Kuwait State Security', foreign: 'Ministry of Foreign Affairs', prisons: 'Correctional Institutions Department', post: 'Kuwait Post', centralBank: 'Central Bank of Kuwait', audit: 'State Audit Bureau', nationalFire: true,
  forces: { army: 'Kuwait Land Forces', navy: 'Kuwait Naval Force', air: 'Kuwait Air Force', reserve: 'Kuwait National Guard', academy: 'the Ali Al-Sabah Military College', head: 'Chief of the General Staff', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 0.9, conscription: { kind: 'universal', age: 18, months: 12, genders: ['male'], branches: ['army'], name: 'Military service', text: 'Kuwaiti men aged 18 to 35 serve twelve months, brought back in 2017.' }, bases: { army: [['arifjan', 'Camp Arifjan'], ['jahra', 'Camp Buehring']], navy: [['ahmadi', 'Mohammed Al-Ahmad Naval Base']], airforce: [['jahra', 'Ali Al Salem Air Base']] }, overseas: [] },
  orders: [['', 'Order of Kuwait (Merit)'], ['', 'Order of Kuwait (2nd class)'], ['', 'Order of Kuwait (1st class)'], ['', 'Order of Mubarak the Great']],
  courts: { top: 'Court of Cassation', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Judge', appointedBy: 'the Emir, on the Supreme Judicial Council\'s nomination' },
  edu: { exam: 'secondary school certificate', state: 'Kuwait University', private: 'American University of Kuwait', elite: 'Kuwait University', tvet: 'Public Authority for Applied Education and Training (PAAET)' },
  unions: 'Kuwait Trade Union Federation', stock: 'Boursa Kuwait All-Share Index', lender: 'National Bank of Kuwait', diaspora: 0.7,
  religion: { sunni: 55, shia: 20, catholic: 12, hindu: 10, none: 3 },
}));

export const BH = nation(GULF({
  id: 'BH', name: 'Bahrain', flag: '🇧🇭', demonym: 'Bahraini', capital: 'Manama', cur: ['BHD', '.د.ب'], ppp: 0.18, languages: ['Arabic'], emergency: '999',
  tax: { allowance: 0, brackets: [[Infinity, 0]], contributions: [['SIO social insurance', 0.07, null], ['Unemployment insurance', 0.01, null]], label: 'National Bureau for Revenue', vat: 0.1, corporate: 0 },
  pension: { name: 'Social Insurance Organization pension', short: 'the SIO', rate: 0.18 }, health: { name: 'the government hospitals (Salmaniya)', short: 'public health care', coinsurance: 0.05, oopMax: 300, wait: 3 },
  names: arabNames({ male: ['Salman', 'Isa', 'Hamad', 'Jasim'], female: ['Sabika', 'Fatema', 'Zahra', 'Maryam'], last: ['Al-Khalifa', 'Al-Jalahma', 'Al-Dosari', 'Al-Mahmood', 'Fakhro', 'Kanoo', 'Al-Sayed', 'Al-Aradi', 'Al-Ansari', 'Al-Zayani', 'Al-Hashimi', 'Al-Mannai'] }),
  provinceWord: 'Governorate', provinces: [['BH-13', 'Capital Governorate', 0.55], ['BH-14', 'Southern Governorate', 0.3], ['BH-15', 'Muharraq Governorate', 0.3]],
  cities: [['manama', 'Manama', '🏙️', 'Capital region', 'BH-13', 'medium', 600000, 0.8, 1.0], ['muharraq', 'Muharraq', '⚓', 'Coastal metro', 'BH-15', 'medium', 260000, 0.75, 0.9], ['riffa', 'Riffa', '🏰', 'Mid-size city', 'BH-14', 'small', 120000, 0.75, 0.9]],
  gov: { system: 'monarchy', head: 'Prime Minister (Crown Prince)', lower: ['Council of Representatives', 40, 'Member of the Council of Representatives'], upper: ['Shura Council', 40, 'Member of the Shura Council', false], term: 4, parties: ['Al-Wefaq (banned) / independents', 'Al-Asalah (Salafi) / pro-government independents'], pardon: 'the King' },
  police: { name: 'Bahrain Public Security (Ministry of Interior)', local: (c) => `${c.split(',')[0]} Governorate Police`, academy: 'the Royal Academy of Police', head: 'Chief of Public Security', ranks: ARAB_POLICE },
  fire: 'General Directorate of Civil Defence', ems: 'National Ambulance', prosecution: 'Public Prosecution', prosecutor: 'Attorney General', intel: 'National Security Agency', foreign: 'Ministry of Foreign Affairs', prisons: 'Reform and Rehabilitation Directorate', post: 'Bahrain Post', centralBank: 'Central Bank of Bahrain', audit: 'National Audit Office', nationalFire: true,
  forces: { army: 'Royal Bahraini Army', navy: 'Royal Bahrain Naval Force', air: 'Royal Bahraini Air Force', reserve: 'Bahrain National Guard', academy: 'the Isa Royal Military College', head: 'Commander-in-Chief of the Bahrain Defence Force', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, bases: { army: [['riffa', 'Riffa garrison']], navy: [['manama', 'NSA Bahrain / Mina Salman']], airforce: [['muharraq', 'Isa Air Base']] }, overseas: [['Yemen', 'the coalition in Yemen']] },
  orders: [['', 'Order of Bahrain (4th class)'], ['', 'Order of Bahrain (2nd class)'], ['', 'Order of Sheikh Isa bin Salman (1st class)'], ['', 'Order of Al-Khalifa']],
  courts: { top: 'Court of Cassation', high: 'High Civil Court', appeal: 'High Court of Appeal', magistrate: 'Lower Court judge', appointedBy: 'the King' },
  edu: { exam: 'secondary school certificate', state: 'University of Bahrain', private: 'Royal University for Women', elite: 'Arabian Gulf University', tvet: 'Bahrain Polytechnic' },
  unions: 'General Federation of Bahrain Trade Unions', stock: 'Bahrain All Share Index', lender: 'National Bank of Bahrain', diaspora: 0.5,
  religion: { shia: 45, sunni: 30, catholic: 10, hindu: 10, none: 5 },
}));

export const JO = nation({
  id: 'JO', name: 'Jordan', flag: '🇯🇴', demonym: 'Jordanian', capital: 'Amman', cur: ['JOD', 'د.ا'], ppp: 0.3, languages: ['Arabic'], emergency: '911', retire: 60, informality: 0.45, cityFare: 10, redCrescent: true, death: 'hanging',
  tax: { allowance: 9000, brackets: [[5000, 0.05], [5000, 0.1], [5000, 0.15], [5000, 0.2], [Infinity, 0.25]], contributions: [['Social Security Corporation', 0.075, null]], label: 'Income and Sales Tax Department', vat: 0.16, corporate: 0.2 },
  pension: { name: 'Social Security Corporation pension', short: 'the SSC', rate: 0.215 }, health: { name: 'Ministry of Health hospitals', short: 'public hospitals', coinsurance: 0.3, oopMax: 600, wait: 6 },
  names: arabNames({ male: ['Hussein', 'Zaid', 'Rami', 'Hamza'], female: ['Rania', 'Dima', 'Rawan', 'Ruba'], last: ['Al-Majali', 'Al-Khasawneh', 'Al-Zoubi', 'Haddad', 'Al-Rawashdeh', 'Obeidat', 'Al-Tal', 'Abu Ghazaleh', 'Al-Fayez', 'Nusseibeh', 'Al-Masri', 'Al-Momani'] }),
  provinceWord: 'Governorate', provinces: [['JO-AM', 'Amman Governorate', 4.6], ['JO-IR', 'Irbid Governorate', 2.0], ['JO-AQ', 'Aqaba Governorate', 0.22], ['JO-MA', 'Mafraq Governorate', 0.6]],
  cities: [['amman', 'Amman', '🏛️', 'Capital region', 'JO-AM', 'large', 4000000, 0.6, 0.5], ['irbid', 'Irbid', '🌾', 'Mid-size city', 'JO-IR', 'medium', 600000, 0.5, 0.42], ['aqaba', 'Aqaba', '🌊', 'Coastal metro', 'JO-AQ', 'small', 150000, 0.55, 0.45], ['mafraq', 'Mafraq', '🏜️', 'Rural', 'JO-MA', 'small', 60000, 0.45, 0.35]],
  gov: { system: 'monarchy', head: 'Prime Minister (appointed by the King)', lower: ['House of Representatives', 138, 'Member of the House of Representatives'], upper: ['House of Senates', 69, 'Senator', false], term: 4, parties: ['Islamic Action Front', 'Mithaq / pro-government lists'], pardon: 'the King' },
  police: { name: 'Public Security Directorate', local: (c) => `${c.split(',')[0]} Police Directorate`, academy: 'the Royal Police Academy', head: 'Director of Public Security', ranks: ARAB_POLICE },
  fire: 'Civil Defence Directorate', ems: 'Civil Defence ambulance', prosecution: 'Public Prosecution', prosecutor: 'Attorney General', intel: 'General Intelligence Directorate (GID)', foreign: 'Ministry of Foreign Affairs and Expatriates', prisons: 'Correctional and Rehabilitation Centres', post: 'Jordan Post', pensionAgency: 'Social Security Corporation', centralBank: 'Central Bank of Jordan', audit: 'Audit Bureau', nationalFire: true, civilDefence: 'Civil Defence Directorate',
  forces: { army: 'Royal Jordanian Army', navy: 'Royal Jordanian Navy', air: 'Royal Jordanian Air Force', reserve: 'Jordanian reserve', academy: 'Mutah University (military wing)', head: 'Chairman of the Joint Chiefs of Staff', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, bases: { army: [['amman', 'Amman garrison'], ['mafraq', 'Mafraq garrison']], navy: [['aqaba', 'Aqaba naval base']], airforce: [['mafraq', 'Muwaffaq Salti Air Base']] }, overseas: [['Central African Republic', 'UN mission (MINUSCA)']], sof: ['Royal Jordanian Special Forces', 'the special forces selection', 'King Abdullah II Special Operations Training Center', 'SF badge', 'Counter-terrorism and border raids.'] },
  orders: [['', 'Order of Independence (4th class)'], ['', 'Order of Independence (2nd class)'], ['', 'Order of the Star of Jordan (1st class)'], ['', 'Order of al-Nahda']],
  courts: { top: 'Court of Cassation', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Magistrate (Sulh)', appointedBy: 'the Judicial Council' },
  edu: { exam: 'Tawjihi', state: 'University of Jordan', private: 'Princess Sumaya University for Technology', elite: 'Jordan University of Science and Technology', tvet: 'community college' },
  immig: { work: 'Work permit (Ministry of Labour)', pr: 'Investor residence', natYears: 15, dual: true }, unions: 'General Federation of Jordanian Trade Unions', stock: 'ASE General Index', lender: 'Arab Bank', fees: 2000, diasporaFrom: [['PS', 3]],
  religion: { sunni: 95, orthodoxChristian: 2, catholic: 1, none: 2 },
});

export const LB = nation({
  id: 'LB', name: 'Lebanon', flag: '🇱🇧', demonym: 'Lebanese', capital: 'Beirut', cur: ['LBP', 'ل.ل'], ppp: 25000, languages: ['Arabic', 'French'], emergency: '112 / 140', retire: 64, informality: 0.55, cityFare: 15, redCrescent: false,
  tax: { allowance: 0, brackets: [[Infinity, 0.15]], contributions: [['NSSF', 0.03, null]], label: 'Ministry of Finance', vat: 0.11, corporate: 0.17 },
  pension: { name: 'NSSF end-of-service indemnity', short: 'the NSSF', rate: 0.085 }, health: { name: 'the NSSF and Ministry of Public Health', short: 'the NSSF', coinsurance: 0.5, oopMax: 25000 * 1500, wait: 4 },
  names: arabNames({ male: ['Elie', 'Georges', 'Joseph', 'Hussein', 'Rabih', 'Walid'], female: ['Rita', 'Nadine', 'Carla', 'Maya', 'Joelle', 'Zeina'], last: ['Haddad', 'Khoury', 'Sleiman', 'Nassar', 'Gemayel', 'Aoun', 'Hariri', 'Jumblatt', 'Berri', 'Saad', 'Frangieh', 'Chamoun'] }),
  provinceWord: 'Governorate', provinces: [['LB-BA', 'Beirut Governorate', 2.2], ['LB-JL', 'Mount Lebanon', 1.8], ['LB-JA', 'South Governorate', 0.75], ['LB-BH', 'Baalbek-Hermel', 0.4]],
  cities: [['beirut', 'Beirut', '🌲', 'Capital region', 'LB-BA', 'large', 2200000, 0.7, 0.5], ['jounieh', 'Jounieh', '⛵', 'Coastal metro', 'LB-JL', 'medium', 100000, 0.7, 0.5], ['tyre', 'Tyre', '🏛️', 'Coastal metro', 'LB-JA', 'small', 160000, 0.55, 0.4], ['naqoura', 'Naqoura', '🇺🇳', 'Rural', 'LB-JA', 'small', 10000, 0.5, 0.35], ['baalbek', 'Baalbek', '🏛️', 'Small town', 'LB-BH', 'small', 82000, 0.5, 0.35]],
  gov: { system: 'parliamentary', head: 'Prime Minister (a Sunni Muslim, by convention)', lower: ['Parliament of Lebanon', 128, 'Member of Parliament'], term: 4, parties: ['Hezbollah–Amal (Shia bloc)', 'Lebanese Forces (Christian bloc)'], pardon: 'the President of Lebanon' },
  police: { name: 'Internal Security Forces (ISF)', local: (c) => `ISF — ${c.split(',')[0]} region`, academy: 'the ISF Academy', head: 'Director General of the ISF', ranks: ARAB_POLICE },
  fire: 'Lebanese Civil Defence', ems: 'Lebanese Red Cross', prosecution: 'Public Prosecution (Cassation)', prosecutor: 'Prosecutor General at the Court of Cassation', intel: 'General Directorate of General Security', foreign: 'Ministry of Foreign Affairs and Emigrants', prisons: 'Lebanese prisons (ISF)', post: 'LibanPost', centralBank: 'Banque du Liban', audit: 'Court of Audit', nationalFire: true,
  forces: { army: 'Lebanese Armed Forces', navy: 'Lebanese Navy', air: 'Lebanese Air Force', reserve: 'Lebanese reserve', academy: 'the Fouad Chehab Military Academy', head: 'Commander of the Army', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 0.25, bases: { army: [['beirut', 'Yarze (Ministry of Defence)'], ['tyre', 'South Litani sector']], navy: [['beirut', 'Beirut naval base']], airforce: [['baalbek', 'Rayak Air Base']] }, overseas: [] },
  war: [{ id: 'southBorder', name: 'fighting on the southern border', adversary: 'Israel', intensity: 2, home: 0.4, weight: 20 }], warChance: 0.01,
  orders: [['', 'National Order of the Cedar (Knight)'], ['', 'National Order of the Cedar (Officer)'], ['', 'National Order of the Cedar (Commander)'], ['', 'National Order of the Cedar (Grand Cordon)']],
  courts: { top: 'Court of Cassation', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Single judge (qadi munfarid)', appointedBy: 'the Higher Judicial Council' },
  edu: { exam: 'Lebanese Baccalaureate', state: 'Lebanese University', private: 'Université Saint-Joseph', elite: 'American University of Beirut', tvet: 'technical institute' },
  immig: { work: 'Work and residence permit (General Security)', pr: 'Residence permit', natYears: 30, dual: true, asylum: false }, unions: 'General Labour Confederation (CGTL)', stock: 'BLOM Stock Index', lender: 'Bank Audi', fees: 25000 * 400, diasporaFrom: [['SY', 3], ['PS', 1]],
  religion: { shia: 31, sunni: 31, catholic: 21, orthodoxChristian: 8, evangelical: 1, none: 8 },
});

export const SY = nation({
  id: 'SY', name: 'Syria', flag: '🇸🇾', demonym: 'Syrian', capital: 'Damascus', cur: ['SYP', 'ل.س'], ppp: 2500, languages: ['Arabic', 'Kurdish'], emergency: '112', retire: 60, informality: 0.7, cityFare: 5, redCrescent: true, death: 'hanging',
  tax: { allowance: 0, brackets: [[Infinity, 0.1]], contributions: [['General Organisation for Social Insurance', 0.07, null]], label: 'General Commission for Taxes and Fees', vat: 0.05, corporate: 0.22 },
  pension: { name: 'Social insurance pension', short: 'social insurance', rate: 0.17 }, health: { name: 'public hospitals', short: 'public hospitals', coinsurance: 0.6, oopMax: 2500 * 1000, wait: 10 },
  names: arabNames({ male: ['Bashar', 'Fadi', 'Nizar', 'Samer'], female: ['Rasha', 'Ghada', 'Hiba', 'Nour'], last: ['Al-Halabi', 'Al-Shami', 'Haddad', 'Al-Hamwi', 'Kabbani', 'Al-Atassi', 'Mardini', 'Khaddam', 'Al-Ahmad', 'Hassoun', 'Shukri', 'Al-Masri'] }),
  provinceWord: 'Governorate', provinces: [['SY-DI', 'Damascus', 2.5], ['SY-HL', 'Aleppo Governorate', 4.0], ['SY-LA', 'Latakia Governorate', 1.2], ['SY-HA', 'Al-Hasakah Governorate', 1.5]],
  cities: [['damascus', 'Damascus', '🕌', 'Capital region', 'SY-DI', 'large', 2500000, 0.4, 0.25], ['aleppo', 'Aleppo', '🏰', 'Major metro', 'SY-HL', 'large', 2000000, 0.35, 0.2], ['latakia', 'Latakia', '⚓', 'Coastal metro', 'SY-LA', 'medium', 700000, 0.4, 0.25], ['qamishli', 'Qamishli', '🌾', 'Small town', 'SY-HA', 'small', 250000, 0.3, 0.18]],
  gov: { system: 'military', head: 'Head of the transitional government', lower: ['People\'s Assembly (transitional)', 210], parties: ['(transitional period)', '(transitional period)'], pardon: 'the President' },
  police: { name: 'Syrian Internal Security Forces', local: (c) => `Internal Security — ${c.split(',')[0]}`, academy: 'the Police College', head: 'Minister of the Interior', ranks: ARAB_POLICE },
  fire: 'Civil Defence (White Helmets)', ems: 'Syrian Arab Red Crescent ambulance', prosecution: 'Public Prosecution', prosecutor: 'Attorney General', intel: 'General Intelligence Service', foreign: 'Ministry of Foreign Affairs', prisons: 'Syrian prisons', post: 'Syrian Post', centralBank: 'Central Bank of Syria', audit: 'Central Organisation for Financial Control', nationalFire: true, civilDefence: 'Syria Civil Defence (White Helmets)',
  forces: { army: 'Syrian Army', navy: 'Syrian Navy', air: 'Syrian Air Force', reserve: 'Syrian reserve', academy: 'the Homs Military Academy', head: 'Chief of the General Staff', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 0.1, exposure: 1, tempo: 0.8, bases: { army: [['damascus', 'Damascus garrison'], ['aleppo', 'Aleppo garrison']], navy: [['latakia', 'Latakia naval base']], airforce: [['latakia', 'Hmeimim air base']] }, overseas: [] },
  war: [{ id: 'civilWar', name: 'the aftermath of the civil war', adversary: 'armed factions', intensity: 2, home: 0.6, weight: 50, internal: true }], warChance: 0.02,
  orders: [['', 'Order of Merit (Syria)'], ['', 'Order of Civil Merit'], ['', 'Order of Umayyad (2nd class)'], ['', 'Order of Umayyad (1st class)']],
  courts: { top: 'Court of Cassation', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Magistrate (Sulh)', appointedBy: 'the Supreme Judicial Council' },
  edu: { exam: 'Baccalaureate (thanawiya)', state: 'Damascus University', private: 'Syrian Private University', elite: 'Aleppo University', tvet: 'intermediate institute' },
  immig: { work: 'Work and residence permit', pr: 'Residence permit', natYears: 10, dual: true, asylum: false }, unions: 'General Federation of Trade Unions', stock: 'DWX index', lender: 'Commercial Bank of Syria', fees: 2500 * 100,
  religion: { sunni: 74, shia: 13, orthodoxChristian: 7, catholic: 3, none: 3 },
});

export const IQ = nation({
  id: 'IQ', name: 'Iraq', flag: '🇮🇶', demonym: 'Iraqi', capital: 'Baghdad', cur: ['IQD', 'ع.د'], ppp: 520, languages: ['Arabic', 'Kurdish'], emergency: '104 / 115 / 122', retire: 63, informality: 0.6, cityFare: 5, redCrescent: true, death: 'hanging',
  tax: { allowance: 2500000, brackets: [[250000, 0.03], [500000, 0.05], [500000, 0.1], [Infinity, 0.15]], contributions: [['Social security', 0.05, null]], label: 'General Commission for Taxes', vat: 0, corporate: 0.15 },
  pension: { name: 'National Retirement Authority pension', short: 'the Retirement Authority', rate: 0.15 }, health: { name: 'Ministry of Health hospitals', short: 'public hospitals', coinsurance: 0.5, oopMax: 520 * 2000, wait: 8 },
  names: arabNames({ male: ['Mustafa', 'Haider', 'Abbas', 'Karrar', 'Sajad', 'Hawre'], female: ['Zahraa', 'Shahad', 'Ruqaya', 'Ban', 'Dilan', 'Rozhin'], last: ['Al-Jubouri', 'Al-Dulaimi', 'Al-Tamimi', 'Al-Saadi', 'Al-Obeidi', 'Al-Shammari', 'Al-Hashimi', 'Barzani', 'Talabani', 'Al-Maliki', 'Al-Sudani', 'Kareem'] }),
  provinceWord: 'Governorate', provinces: [['IQ-BG', 'Baghdad Governorate', 8.8], ['IQ-BA', 'Basra Governorate', 3.0], ['IQ-AR', 'Erbil Governorate (Kurdistan Region)', 2.0], ['IQ-AN', 'Anbar Governorate', 1.8], ['IQ-NI', 'Nineveh Governorate', 3.9]],
  cities: [['baghdad', 'Baghdad', '🏛️', 'Capital region', 'IQ-BG', 'mega', 8000000, 0.45, 0.35], ['basra', 'Basra', '🛢️', 'Coastal metro', 'IQ-BA', 'large', 1400000, 0.42, 0.35], ['erbil', 'Erbil, Kurdistan Region', '🏰', 'Major metro', 'IQ-AR', 'large', 1600000, 0.5, 0.4], ['mosul', 'Mosul', '🕌', 'Major metro', 'IQ-NI', 'large', 1700000, 0.38, 0.3], ['alasad', 'Al Asad, Anbar', '✈️', 'Rural', 'IQ-AN', 'small', 10000, 0.35, 0.28]],
  gov: { system: 'parliamentary', head: 'Prime Minister', lower: ['Council of Representatives', 329, 'Member of the Council of Representatives'], local: ['Governor', 'Provincial Council'], term: 4, parties: ['Sadrist Movement', 'Coordination Framework'], pardon: 'the President of Iraq' },
  police: { name: 'Iraqi Police (Ministry of Interior)', local: (c) => `${c.split(',')[0]} Police Directorate`, academy: 'the Baghdad Police College', head: 'Minister of the Interior', ranks: ARAB_POLICE },
  fire: 'General Directorate of Civil Defence', ems: 'Ministry of Health ambulance service', prosecution: 'Public Prosecution', prosecutor: 'Chief Public Prosecutor', intel: 'Iraqi National Intelligence Service (INIS)', foreign: 'Ministry of Foreign Affairs', prisons: 'Iraqi Correctional Service', border: 'Border Forces Command', post: 'Iraqi Post', centralBank: 'Central Bank of Iraq', audit: 'Federal Board of Supreme Audit', nationalFire: true,
  forces: { army: 'Iraqi Ground Forces', navy: 'Iraqi Navy', air: 'Iraqi Air Force', reserve: 'Popular Mobilisation Forces', academy: 'the Iraqi Military Academy, Rustamiyah', head: 'Chief of Staff of the Army', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 0.4, exposure: 0.8, tempo: 0.6, bases: { army: [['baghdad', 'Camp Taji'], ['alasad', 'Al Asad Air Base'], ['erbil', 'Erbil (Peshmerga)']], navy: [['basra', 'Umm Qasr naval base']], airforce: [['baghdad', 'Balad Air Base']] }, overseas: [], sof: ['Counter Terrorism Service ("Golden Division")', 'the CTS selection', 'Iraqi Special Operations Forces, Baghdad', 'CTS badge', 'Raids against ISIS cells.'] },
  war: [{ id: 'isis', name: 'the fight against ISIS remnants', adversary: 'ISIS', intensity: 1, home: 0.3, weight: 40, internal: true }], warChance: 0.01,
  orders: [['', 'Medal of Merit'], ['', 'Order of the Two Rivers (5th class)'], ['', 'Order of the Two Rivers (2nd class)'], ['', 'Order of the Two Rivers (1st class)']],
  medals: { top: 'Medal of Bravery', valour: 'Medal of Courage', service: 'Service Medal', campaign: 'Medal of Victory over ISIS' },
  courts: { top: 'Federal Supreme Court', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Investigative judge', appointedBy: 'the Supreme Judicial Council' },
  edu: { exam: 'Ministerial exam (baccalaureate)', state: 'University of Baghdad', private: 'American University of Iraq', elite: 'University of Technology, Baghdad', tvet: 'technical institute' },
  immig: { work: 'Work visa and residence permit', pr: 'Residence permit', natYears: 10, dual: true }, unions: 'General Federation of Iraqi Workers', stock: 'ISX 60', lender: 'Rafidain Bank', fees: 520 * 200,
  religion: { shia: 62, sunni: 34, catholic: 1, orthodoxChristian: 1, none: 2 },
});

export const YE = nation({
  id: 'YE', name: 'Yemen', flag: '🇾🇪', demonym: 'Yemeni', capital: 'Aden (temporary)', cur: ['YER', '﷼'], ppp: 250, languages: ['Arabic'], emergency: '199', retire: 60, informality: 0.8, cityFare: 3, redCrescent: true, death: 'shooting',
  tax: { allowance: 0, brackets: [[Infinity, 0.15]], contributions: [['General Corporation for Social Security', 0.06, null]], label: 'Tax Authority', vat: 0.05, corporate: 0.2 },
  pension: { name: 'Social security pension', short: 'social security', rate: 0.15 }, health: { name: 'public hospitals (what remains of them)', short: 'public hospitals', coinsurance: 0.7, oopMax: 250 * 1500, wait: 12 },
  names: arabNames({ male: ['Abdulmalik', 'Nabil', 'Waleed', 'Majed'], female: ['Tawakkol', 'Raghad', 'Asma', 'Wafa'], last: ['Al-Hamdani', 'Al-Ahmar', 'Al-Hadi', 'Saleh', 'Al-Awlaki', 'Bin Mubarak', 'Al-Shami', 'Al-Iryani', 'Ba Abbad', 'Al-Kibsi', 'Al-Aidroos', 'Al-Saqqaf'] }),
  provinceWord: 'Governorate', provinces: [['YE-AD', 'Aden Governorate', 1.0], ['YE-SA', 'Amanat Al Asimah (Sanaa)', 3.9], ['YE-HD', 'Hadhramaut Governorate', 1.5]],
  cities: [['aden', 'Aden', '⚓', 'Coastal metro', 'YE-AD', 'large', 1000000, 0.3, 0.15], ['sanaa', 'Sanaa', '🏰', 'Major metro', 'YE-SA', 'large', 3000000, 0.3, 0.15], ['mukalla', 'Mukalla', '🌊', 'Coastal metro', 'YE-HD', 'medium', 500000, 0.28, 0.13]],
  gov: { system: 'military', head: 'Chairman of the Presidential Leadership Council', lower: ['House of Representatives (in exile)', 301], parties: ['(wartime)', '(wartime)'], pardon: 'the Presidential Leadership Council' },
  police: { name: 'Yemeni Police', local: (c) => `${c.split(',')[0]} Police`, academy: 'the Police College', head: 'Minister of the Interior', ranks: ARAB_POLICE },
  prosecution: 'Public Prosecution', intel: 'Political Security Organisation', foreign: 'Ministry of Foreign Affairs', prisons: 'Yemeni prisons', post: 'Yemen Post', centralBank: 'Central Bank of Yemen', nationalFire: true, civilDefence: 'Civil Defence',
  forces: { army: 'Yemeni Army', navy: 'Yemeni Navy', air: 'Yemeni Air Force', reserve: 'Popular Resistance', academy: 'the Yemen Military Academy', head: 'Chief of the General Staff', ranks: { enlisted: ARAB_ENLISTED, officer: ARAB_OFFICERS }, pay: 0.15, exposure: 1, tempo: 0.9, bases: { army: [['aden', 'Aden garrison'], ['mukalla', 'Mukalla garrison']], navy: [['aden', 'Aden naval base']], airforce: [['aden', 'Al-Anad Air Base']] }, overseas: [] },
  war: [{ id: 'civilWar', name: 'the civil war against the Houthis', adversary: 'the Houthis', intensity: 3, home: 0.7, weight: 100, internal: true }], warChance: 0.02,
  orders: [['', 'Order of Merit (Yemen)'], ['', 'Order of Unity'], ['', 'Order of 22 May'], ['', 'Order of the Republic']],
  courts: { top: 'Supreme Court', high: 'Court of First Instance', appeal: 'Court of Appeal', magistrate: 'Judge', appointedBy: 'the Supreme Judicial Council' },
  edu: { exam: 'general secondary certificate', state: 'University of Aden', private: 'University of Science and Technology', elite: 'Sana\'a University', tvet: 'community college' },
  immig: { work: 'Work permit', pr: 'Residence permit', natYears: 15, dual: true, asylum: false }, unions: 'General Federation of Yemen Trade Unions', stock: 'no stock exchange', lender: 'Yemen Kuwait Bank', fees: 250 * 200,
  religion: { sunni: 64, shia: 35, none: 1 },
});

export const AF = nation({
  id: 'AF', name: 'Afghanistan', flag: '🇦🇫', demonym: 'Afghan', capital: 'Kabul', cur: ['AFN', '؋'], ppp: 20, languages: ['Pashto', 'Dari'], emergency: '119', retire: 65, informality: 0.9, cityFare: 2, redCrescent: true, death: 'public execution',
  tax: { allowance: 60000, brackets: [[90000, 0.02], [1050000, 0.1], [Infinity, 0.2]], contributions: [], label: 'Afghanistan Revenue Department', vat: 0.1, corporate: 0.2 },
  pension: { name: 'state pension (civil servants)', short: 'the pension department', rate: 0.08 }, health: { name: 'public clinics', short: 'public clinics', coinsurance: 0.8, oopMax: 20 * 1500, wait: 12 },
  names: { male: ['Ahmad', 'Mohammad', 'Abdul', 'Najib', 'Hamid', 'Farid', 'Zalmai', 'Gul', 'Wahid', 'Rahim', 'Sharif', 'Hekmat'], female: ['Fatima', 'Zahra', 'Mariam', 'Malalai', 'Shabnam', 'Freshta', 'Roya', 'Laila', 'Nargis', 'Homa', 'Parwana', 'Soraya'], last: ['Ahmadzai', 'Popalzai', 'Karimi', 'Rahimi', 'Hakimi', 'Sultani', 'Noori', 'Wardak', 'Stanikzai', 'Durrani', 'Safi', 'Haidari'] },
  provinceWord: 'Province', provinces: [['AF-KAB', 'Kabul Province', 5.5], ['AF-HER', 'Herat Province', 2.1], ['AF-KAN', 'Kandahar Province', 1.4], ['AF-BAL', 'Balkh Province', 1.5]],
  cities: [['kabul', 'Kabul', '🏔️', 'Capital region', 'AF-KAB', 'large', 4500000, 0.3, 0.12], ['herat', 'Herat', '🕌', 'Major metro', 'AF-HER', 'medium', 600000, 0.25, 0.1], ['kandahar', 'Kandahar', '🏜️', 'Major metro', 'AF-KAN', 'medium', 650000, 0.25, 0.1], ['mazar', 'Mazar-i-Sharif', '🕌', 'Mid-size city', 'AF-BAL', 'medium', 500000, 0.25, 0.1], ['bagram', 'Bagram, Parwan', '✈️', 'Rural', 'AF-KAB', 'small', 20000, 0.22, 0.08]],
  gov: { system: 'military', head: 'Prime Minister of the Taliban government', lower: ['Leadership Council (Rahbari Shura)', 30], parties: ['(no political parties)', '(no political parties)'], pardon: 'the Supreme Leader' },
  police: { name: 'Afghan police (Ministry of Interior)', local: (c) => `${c.split(',')[0]} Police Headquarters`, academy: 'the Police Academy, Kabul', head: 'Minister of the Interior' },
  prosecution: 'Attorney General\'s Office', intel: 'General Directorate of Intelligence', foreign: 'Ministry of Foreign Affairs', prisons: 'Prisons Administration', post: 'Afghan Post', centralBank: 'Da Afghanistan Bank', nationalFire: true,
  forces: { army: 'Afghan Army', navy: null, air: 'Afghan Air Force', reserve: 'Afghan reserve', academy: 'the National Military Academy', head: 'Chief of Army Staff', pay: 0.1, exposure: 0.7, tempo: 0.5, bases: { army: [['kabul', 'Kabul garrison'], ['kandahar', 'Kandahar garrison']], airforce: [['bagram', 'Bagram Air Base']] }, overseas: [] },
  war: [{ id: 'iskp', name: 'the insurgency of ISIS-K', adversary: 'ISIS-K', intensity: 1, home: 0.4, weight: 40, internal: true }], warChance: 0.01,
  orders: null, medals: { top: 'Medal of Bravery', valour: 'Medal of Courage', service: 'Service Medal', campaign: 'Campaign Medal' },
  courts: { top: 'Supreme Court', high: 'Primary Court', appeal: 'Appeal Court', magistrate: 'Judge (qazi)', appointedBy: 'the Supreme Leader' },
  edu: { exam: 'Kankor (university entrance exam)', state: 'Kabul University', private: 'Kardan University', elite: 'Kabul Polytechnic University', tvet: 'technical and vocational institute', words: {} },
  immig: { work: 'Work visa', pr: 'Residence permit', natYears: 5, dual: true, asylum: false }, unions: null, stock: 'no stock exchange', lender: 'Azizi Bank', fees: 2000,
  religion: { sunni: 89, shia: 10, none: 1 },
  farm: { price: 3000, unit: 'acre', plots: [1, 2, 5, 10, 25], prod: 0.3, grass: 0.4, drought: 2, flood: 1, crops: ['wheat', 'corn', 'rice', 'orchard', 'vegetables', 'pasture'] },
});

export const NP = nation({
  id: 'NP', name: 'Nepal', flag: '🇳🇵', demonym: 'Nepali', capital: 'Kathmandu', cur: ['NPR', 'Rs'], ppp: 40, languages: ['Nepali', 'English'], emergency: '100 / 101 / 102', retire: 58, informality: 0.84, cityFare: 2,
  tax: { allowance: 500000, brackets: [[500000, 0.01], [200000, 0.1], [300000, 0.2], [1000000, 0.3], [Infinity, 0.36]], contributions: [['Social Security Fund', 0.11, null]], label: 'Inland Revenue Department', vat: 0.13, corporate: 0.25 },
  pension: { name: 'Social Security Fund pension', short: 'the SSF', rate: 0.05 }, health: { name: 'national health insurance (Swasthya Bima)', short: 'health insurance', coinsurance: 0.5, oopMax: 40 * 1500, wait: 8 },
  names: { male: ['Bishal', 'Suman', 'Rajesh', 'Prakash', 'Dipendra', 'Kiran', 'Bikash', 'Sanjay', 'Ramesh', 'Hari', 'Tek', 'Dil'], female: ['Sita', 'Gita', 'Sarita', 'Anjali', 'Puja', 'Sunita', 'Kamala', 'Rina', 'Asmita', 'Laxmi', 'Pabitra', 'Manisha'], last: ['Gurung', 'Magar', 'Rai', 'Limbu', 'Thapa', 'Tamang', 'Shrestha', 'Sharma', 'Adhikari', 'Pun', 'Ghale', 'Shah'] },
  provinceWord: 'Province', provinces: [['NP-P3', 'Bagmati Province', 6.1], ['NP-P4', 'Gandaki Province', 2.5], ['NP-P1', 'Koshi Province', 5.0]],
  cities: [['kathmandu', 'Kathmandu', '🛕', 'Capital region', 'NP-P3', 'large', 1500000, 0.38, 0.22], ['pokhara', 'Pokhara', '🏔️', 'Mid-size city', 'NP-P4', 'medium', 520000, 0.34, 0.2], ['dharan', 'Dharan', '⛰️', 'Small town', 'NP-P1', 'small', 170000, 0.3, 0.18], ['gorkha', 'Gorkha', '🏞️', 'Rural', 'NP-P4', 'small', 30000, 0.26, 0.14]],
  gov: { system: 'parliamentary', head: 'Prime Minister', lower: ['House of Representatives', 275, 'Member of the House of Representatives'], upper: ['National Assembly', 59, 'Member of the National Assembly', false], local: ['Chief Minister', 'Provincial Assembly'], term: 5, parties: ['Nepali Congress', 'CPN (Unified Marxist–Leninist)'], pardon: 'the President of Nepal' },
  police: { name: 'Nepal Police', local: (c) => `Nepal Police — ${c.split(',')[0]} District Police Office`, academy: 'the National Police Academy', head: 'Inspector General of Police', ranks: ['Police recruit', 'Police Constable', 'Head Constable', 'Assistant Sub-Inspector', 'Sub-Inspector', 'Inspector', 'Deputy Superintendent', 'Superintendent', 'Senior Superintendent', 'Deputy Inspector General'] },
  fire: 'municipal fire brigades', ems: 'Nepal Ambulance Service', prosecution: 'Office of the Attorney General', prosecutor: 'Attorney General', intel: 'National Investigation Department', foreign: 'Ministry of Foreign Affairs', prisons: 'Department of Prison Management', post: 'Nepal Post', centralBank: 'Nepal Rastra Bank', audit: 'Office of the Auditor General', nationalFire: true,
  forces: { army: 'Nepali Army', navy: null, air: 'Nepali Army Air Service', reserve: 'Nepali Army reserve', academy: 'the Nepali Military Academy, Kharipati', head: 'Chief of the Army Staff', pay: 0.2, bases: { army: [['kathmandu', 'Army Headquarters, Bhadrakali'], ['pokhara', 'Western Division, Pokhara']], airforce: [['kathmandu', 'Tribhuvan airfield']] }, overseas: [['Lebanon', 'UN mission (UNIFIL)'], ['DR Congo', 'UN mission (MONUSCO)'], ['South Sudan', 'UN mission (UNMISS)']] },
  orders: [['', 'Suprabal Janasewa Shree'], ['', 'Prasiddha Prabal Gorkha Dakshin Bahu'], ['', 'Rastra Gaurav Mana Padavi'], ['', 'Nepal Ratna Mana Padavi']],
  courts: { top: 'Supreme Court of Nepal', high: 'District Court', appeal: 'High Court', magistrate: 'District Court judge', appointedBy: 'the Judicial Council' },
  edu: { exam: 'National Examinations Board Grade 12', state: 'Tribhuvan University', private: 'Kathmandu University', elite: 'Tribhuvan University Institute of Engineering', tvet: 'CTEVT technical school' },
  immig: { work: 'Work visa', pr: 'Non-tourist residence', natYears: 15, dual: false }, unions: 'General Federation of Nepalese Trade Unions (GEFONT)', stock: 'Nepal Stock Exchange', lender: 'Nabil Bank', fees: 40 * 800,
  religion: { hindu: 81, buddhist: 9, sunni: 4, evangelical: 2, none: 4 },
  farm: { price: 600000, unit: 'ha', plots: [0.5, 1, 2, 5, 10], prod: 0.35, grass: 0.6, drought: 1.1, flood: 1.5, crops: ['rice', 'corn', 'wheat', 'vegetables', 'orchard', 'pasture'] },
});

export const PK = nation({
  id: 'PK', name: 'Pakistan', flag: '🇵🇰', demonym: 'Pakistani', capital: 'Islamabad', cur: ['PKR', 'Rs'], ppp: 50, languages: ['Urdu', 'English'], emergency: '15 / 1122', retire: 60, informality: 0.72, cityFare: 3, redCrescent: true, death: 'hanging',
  tax: { allowance: 600000, brackets: [[600000, 0.05], [1000000, 0.15], [1000000, 0.25], [1000000, 0.3], [Infinity, 0.35]], contributions: [['EOBI', 0.01, null]], label: 'Federal Board of Revenue (FBR)', vat: 0.18, corporate: 0.29 },
  pension: { name: 'EOBI old-age pension', short: 'EOBI', rate: 0.06 }, health: { name: 'Sehat Sahulat programme / public hospitals', short: 'the Sehat card', coinsurance: 0.4, oopMax: 50 * 1500, wait: 8 },
  names: { male: ['Muhammad', 'Ali', 'Ahmed', 'Hassan', 'Bilal', 'Usman', 'Imran', 'Faisal', 'Zain', 'Hamza', 'Asad', 'Shahid'], female: ['Ayesha', 'Fatima', 'Zainab', 'Sana', 'Hira', 'Maryam', 'Amna', 'Iqra', 'Mahnoor', 'Sadia', 'Nida', 'Rabia'], last: ['Khan', 'Ahmed', 'Ali', 'Malik', 'Hussain', 'Butt', 'Qureshi', 'Chaudhry', 'Shah', 'Siddiqui', 'Raza', 'Awan'] },
  provinceWord: 'Province', provinces: [['PK-PB', 'Punjab', 127], ['PK-SD', 'Sindh', 56], ['PK-KP', 'Khyber Pakhtunkhwa', 41], ['PK-IS', 'Islamabad Capital Territory', 2.4]],
  cities: [['islamabad', 'Islamabad', '🕌', 'Capital region', 'PK-IS', 'medium', 1200000, 0.45, 0.32], ['karachi', 'Karachi', '⚓', 'Coastal metro', 'PK-SD', 'mega', 16000000, 0.38, 0.28], ['lahore', 'Lahore', '🏰', 'Major metro', 'PK-PB', 'mega', 13000000, 0.38, 0.28], ['peshawar', 'Peshawar', '⛰️', 'Major metro', 'PK-KP', 'large', 2000000, 0.32, 0.22], ['rawalpindi', 'Rawalpindi', '🪖', 'Major metro', 'PK-PB', 'large', 2300000, 0.36, 0.26], ['okara', 'Okara, Punjab', '🌾', 'Rural', 'PK-PB', 'small', 50000, 0.28, 0.18]],
  gov: { system: 'parliamentary', head: 'Prime Minister', lower: ['National Assembly', 336, 'Member of the National Assembly (MNA)'], upper: ['Senate', 96, 'Senator', false], local: ['Chief Minister', 'Provincial Assembly'], term: 5, parties: ['Pakistan Peoples Party (PPP)', 'Pakistan Muslim League (N)'], pardon: 'the President of Pakistan' },
  police: { name: 'Pakistan police (provincial police)', local: (c) => `${c.split(',')[0]} Police`, academy: 'the National Police Academy', head: 'Inspector General of Police', ranks: ['Police recruit', 'Constable', 'Head Constable', 'Assistant Sub-Inspector', 'Sub-Inspector', 'Inspector', 'Deputy Superintendent', 'Senior Superintendent', 'Deputy Inspector General', 'Additional Inspector General'] },
  fire: 'Rescue 1122', ems: 'Rescue 1122 ambulance service', prosecution: 'Public Prosecution Department', prosecutor: 'Prosecutor General', intel: 'Inter-Services Intelligence (ISI)', foreign: 'Ministry of Foreign Affairs', prisons: 'provincial prisons department', border: 'Federal Investigation Agency (immigration wing)', post: 'Pakistan Post', pensionAgency: 'EOBI', centralBank: 'State Bank of Pakistan', audit: 'Auditor-General of Pakistan', cid: 'Federal Investigation Agency (FIA)',
  forces: { army: 'Pakistan Army', navy: 'Pakistan Navy', air: 'Pakistan Air Force', reserve: 'Pakistan Army Reserve', academy: 'the Pakistan Military Academy, Kakul', head: 'Chief of Army Staff', pay: 0.3, bases: { army: [['rawalpindi', 'General Headquarters (GHQ)'], ['peshawar', 'Peshawar Corps']], navy: [['karachi', 'PNS Dockyard, Karachi']], airforce: [['okara', 'PAF Base Mushaf']] }, overseas: [['DR Congo', 'UN mission (MONUSCO)'], ['Central African Republic', 'UN mission (MINUSCA)']], sof: ['Special Service Group (SSG)', 'the SSG selection', 'SSG, Cherat', 'SSG badge', 'Counter-terrorism in the tribal districts.'] },
  war: [{ id: 'ttp', name: 'the fight against the Pakistani Taliban (TTP)', adversary: 'the TTP', intensity: 2, home: 0.2, weight: 40, internal: true }, { id: 'kashmir', name: 'a border war with India', adversary: 'India', intensity: 3, home: 0.2, weight: 10 }], warChance: 0.008,
  orders: [['TI', 'Tamgha-e-Imtiaz'], ['SI', 'Sitara-e-Imtiaz'], ['HI', 'Hilal-e-Imtiaz'], ['NI', 'Nishan-e-Imtiaz']],
  medals: { top: 'Nishan-e-Haider', valour: 'Sitara-e-Jurat', service: 'Tamgha-e-Basalat', campaign: 'Tamgha-e-Diffa' },
  courts: { top: 'Supreme Court of Pakistan', high: 'Sessions Court', appeal: 'High Court', magistrate: 'Civil Judge / Judicial Magistrate', appointedBy: 'the Judicial Commission of Pakistan' },
  edu: { exam: 'Intermediate (FSc/FA) and MDCAT/ECAT', state: 'University of the Punjab', private: 'Lahore University of Management Sciences (LUMS)', elite: 'National University of Sciences and Technology (NUST)', tvet: 'TEVTA technical college' },
  immig: { work: 'Work visa', pr: 'Pakistan Origin Card / residence', natYears: 5, dual: true }, unions: 'Pakistan Workers\' Federation', stock: 'KSE-100', lender: 'Habib Bank', fees: 50 * 1000, diasporaFrom: [['AF', 3]],
  religion: { sunni: 82, shia: 14, hindu: 2, catholic: 1, none: 1 },
  farm: { price: 15000, unit: 'acre', plots: [2, 5, 12, 25, 50], prod: 0.45, grass: 0.6, drought: 1.4, flood: 1.6, crops: ['wheat', 'rice', 'cotton', 'corn', 'vegetables', 'orchard', 'pasture'] },
});
