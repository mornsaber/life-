/**
 * Vietnam, built on the Philippines: a one-party socialist republic led by the
 * Communist Party, with a National Assembly that elects the President and the
 * Prime Minister, 34 provinces and cities since the 2025 mergers (People's
 * Councils and People's Committees, with the district level abolished), the
 * People's Public Security as the one national police (fire and rescue
 * included), provincial 115 emergency centres, Vietnam Social Security's
 * pensions, health and unemployment insurance, a large informal economy, two
 * years' military service for men, and the People's Army on UN missions.
 *
 * Amounts are dong converted at about ₫7,700 per US$ at PPP (World Bank 2023,
 * approximate), 2025 rates. Earlier Vietnam (the Nguyễn emperors, French
 * Indochina, 1945, the partition of 1954, the war to 1975, reunification, Đổi
 * Mới in 1986) is in world/Eras.js, History.js, CountryEpisodes.js and
 * RegionalEpisodes.js. See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const VND = 7700;
const ppp = (local) => Math.round(local / VND);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Region I monthly minimum wage from 2024: ₫4.96 million.
const MIN_MONTH = 4960000;
// Social insurance ceiling: 20 times the base salary (₫2.34 million from July 2024).
const CEILING = 2340000 * 20 * 12;
const prov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.0003, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 1, suspendYears: 1 }, minWage: ppp(MIN_MONTH * 12 / 2300), population: 'large', disasters: { flood: 0.06, hurricane: 0.04 }, ...extra });
const ENLISTED = ['Binh nhì (Private 2nd class)', 'Binh nhất (Private 1st class)', 'Hạ sĩ (Corporal)', 'Trung sĩ (Sergeant)', 'Thượng sĩ (Senior Sergeant)', 'Thiếu úy QNCN (professional soldier)', 'Trung úy QNCN', 'Thượng úy QNCN', 'Đại úy QNCN'];
// Thượng tá is the colonel and Đại tá the senior colonel (as the PLA's 上校 and 大校).
// Approximation: ten steps from Thiếu úy to Đại tướng (the ladder also has Thượng úy and Thượng tướng).
const OFFICERS = ['Thiếu úy (Second Lieutenant)', 'Trung úy (Lieutenant)', 'Đại úy (Captain)', 'Thiếu tá (Major)', 'Trung tá (Lieutenant Colonel)', 'Thượng tá (Colonel)', 'Đại tá (Senior Colonel)', 'Thiếu tướng (Major General)', 'Trung tướng (Lieutenant General)', 'Đại tướng (General)'];
const NAVY_OFFICERS = ['Thiếu úy (Second Lieutenant)', 'Trung úy (Lieutenant)', 'Đại úy (Captain)', 'Thiếu tá (Major)', 'Trung tá (Lieutenant Colonel)', 'Thượng tá (Colonel)', 'Đại tá (Senior Colonel)', 'Chuẩn Đô đốc (Rear Admiral)', 'Phó Đô đốc (Vice Admiral)', 'Đô đốc (Admiral)'];
const town = (c) => c.split(',')[0];
const only = (mine) => (b) => ({ ...Object.fromEntries(Object.keys(b ?? {}).map((k) => [k, null])), ...mine });

export const VN = {
  id: 'VN',
  basedOn: 'PH',
  groups: [],
  agreements: [],
  licenceExchange: [],
  peers: [],
  religion: { buddhist: 15, chineseFolk: 30, catholic: 7, evangelical: 1, none: 47 },
  farm: { price: 15000, unit: 'ha', plots: [1, 2, 5, 10, 25], prod: 0.55, grass: 1, drought: 0.8, flood: 1.8, crops: ['rice', 'corn', 'vegetables', 'orchard', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Vietnam',
    flag: '🇻🇳',
    demonym: 'Vietnamese',
    capital: 'Hanoi',
    currency: { code: 'VND', symbol: '₫', perUsd: VND },
    languages: ['Vietnamese'],
    emergency: '113 / 114 / 115',
    retirementAge: 61,
    informality: 0.65,
    tax: {
      // Personal income tax: ₫11 million a month family deduction, then 5% to 35% above ₫80 million a month.
      allowance: ppp(132000000),
      brackets: [[ppp(60000000), 0.05], [ppp(60000000), 0.1], [ppp(96000000), 0.15], [ppp(168000000), 0.2], [ppp(240000000), 0.25], [ppp(336000000), 0.3], [Infinity, 0.35]],
      contributions: [{ name: 'Social insurance (8%)', rate: 0.08, from: 0, to: ppp(CEILING) }, { name: 'Health insurance (1.5%)', rate: 0.015, from: 0, to: ppp(CEILING) }, { name: 'Unemployment insurance (1%)', rate: 0.01, from: 0, to: ppp(MIN_MONTH * 20 * 12) }],
      label: 'Tax Department (Cục Thuế)',
    },
    // VSS pension: 45% of average insured pay after 20 years (men; 15 for women), plus 2% a year to 75%. Retirement
    // age 61 years 3 months for men and 56 years 8 months for women in 2025, rising to 62 and 60.
    pension: { kind: 'tiered', name: 'Vietnam Social Security retirement pension (lương hưu)', basic: 0, years: 15, cap: ppp(CEILING), accrual: 0.0225, ages: [57, 61] },
    employerSuper: 0.175,
    health: { name: 'Vietnam health insurance (bảo hiểm y tế)', short: 'health insurance', deductible: 0, coinsurance: 0.2, oopMax: ppp(MIN_MONTH * 12) },
    childBenefit: { amount: 0, phaseOutFrom: Infinity, name: 'no child benefit' },
    terms: {
      'Federal government': 'Central government', 'State government': 'Provincial People\'s Committee', 'Federal income tax': 'Personal income tax', 'State income tax': 'Personal income tax',
      'Social Security': 'Vietnam Social Security', '401(k)': 'voluntary pension fund', IRA: 'voluntary pension insurance', IRS: 'the Tax Department', Medicaid: 'free health insurance card (poor households)', Medicare: 'health insurance', 'GI Bill': 'demobilised soldiers\' vocational support',
      'SSS pension': 'VSS pension', SSS: 'Vietnam Social Security', PhilHealth: 'health insurance', 'Pag-IBIG': 'social housing loan (Bank for Social Policies)',
    },
    names: {
      male: ['Minh', 'Anh', 'Hùng', 'Dũng', 'Tuấn', 'Nam', 'Hoàng', 'Quang', 'Đức', 'Khoa', 'Huy', 'Long', 'Thành', 'Bảo', 'Phúc', 'Trung'],
      female: ['Linh', 'Lan', 'Hương', 'Ngọc', 'Trang', 'Mai', 'Thảo', 'Hà', 'Phương', 'Thủy', 'Vy', 'Hạnh', 'Nhung', 'Yến', 'Chi', 'Quyên'],
      last: ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý'],
    },
    provinces: {
      'VN-HN': prov('Hanoi', { population: 'mega', disasters: { flood: 0.06 } }),
      'VN-SG': prov('Ho Chi Minh City', { population: 'mega', disasters: { flood: 0.07 } }),
      'VN-DN': prov('Da Nang', { population: 'enterprise', disasters: { hurricane: 0.08, flood: 0.08 } }),
      'VN-37': prov('Ninh Bình', { population: 'enterprise' }),
      'VN-HP': prov('Hai Phong', { population: 'enterprise', disasters: { hurricane: 0.07, flood: 0.05 } }),
      'VN-26': prov('Huế', { population: 'medium', disasters: { hurricane: 0.08, flood: 0.1 } }),
      'VN-CT': prov('Cần Thơ', { population: 'enterprise', disasters: { flood: 0.08 } }),
      'VN-34': prov('Khánh Hòa', { population: 'medium', disasters: { hurricane: 0.06 } }),
      'VN-35': prov('Lâm Đồng', { population: 'large', disasters: { flood: 0.04 } }),
    },
    cities: {
      hanoi: { name: 'Hanoi', icon: '🏮', type: 'Capital region', state: 'VN-HN', col: 0.55, market: 0.6, locality: 0.14, transit: 30, fare: ppp(2400000), walkable: true, size: 'mega', population: [8500000, 8500000] },
      hcmc: { name: 'Ho Chi Minh City', icon: '🛵', type: 'High-cost metro', state: 'VN-SG', col: 0.6, market: 0.65, locality: 0.15, transit: 30, fare: ppp(2400000), walkable: true, size: 'mega', population: [9400000, 14000000] },
      danang: { name: 'Da Nang', icon: '🌉', type: 'Coastal metro', state: 'VN-DN', col: 0.48, market: 0.5, locality: 0.12, transit: 10, fare: ppp(1500000), walkable: true, size: 'large', population: [1200000, 3000000] },
      ninhbinh: { name: 'Ninh Bình', icon: '🌾', type: 'Rural', state: 'VN-37', col: 0.35, market: 0.3, locality: 0.1, transit: 3, fare: 0, walkable: false, size: 'small', population: [70000, 70000] },
      haiphong: { name: 'Hai Phong', icon: '⚓', type: 'Coastal metro', state: 'VN-HP', col: 0.45, market: 0.45, locality: 0.12, transit: 10, fare: ppp(1400000), walkable: true, size: 'large', population: [2100000, 4600000] },
      hue: { name: 'Huế', icon: '🏯', type: 'Mid-size city', state: 'VN-26', col: 0.38, market: 0.35, locality: 0.11, transit: 6, fare: ppp(1000000), walkable: true, size: 'medium', population: [650000, 1200000] },
      cantho: { name: 'Cần Thơ', icon: '🛶', type: 'Major metro', state: 'VN-CT', col: 0.4, market: 0.4, locality: 0.11, transit: 6, fare: ppp(1100000), walkable: true, size: 'large', population: [1250000, 4200000] },
      nhatrang: { name: 'Nha Trang', icon: '🏖️', type: 'Coastal metro', state: 'VN-34', col: 0.42, market: 0.42, locality: 0.11, transit: 6, fare: ppp(1100000), walkable: true, size: 'medium', population: [500000, 500000] },
      dalat: { name: 'Đà Lạt', icon: '🌲', type: 'Mid-size city', state: 'VN-35', col: 0.4, market: 0.38, locality: 0.11, transit: 4, fare: ppp(900000), walkable: true, size: 'medium', population: [430000, 430000] },
    },
    hometowns: ['hanoi', 'hanoi', 'hanoi', 'hcmc', 'hcmc', 'hcmc', 'haiphong', 'danang', 'cantho', 'hue', 'nhatrang', 'dalat', 'ninhbinh', 'ninhbinh'],
    population: { 'VN-HN': 8.5e6, 'VN-SG': 14e6, 'VN-DN': 3.0e6, 'VN-37': 4.4e6, 'VN-HP': 4.6e6, 'VN-26': 1.2e6, 'VN-CT': 4.2e6, 'VN-34': 2.2e6, 'VN-35': 3.9e6 },
  },
  offices: {
    vn_council: { country: 'VN', name: 'Delegate to the Provincial People\'s Council', icon: '🏛️', level: 3, term: 5, termLimit: 0, salary: 0, minAge: 21, residency: 1, cost: 10000, requires: ['cityCouncil'], fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    vn_deputy: { country: 'VN', name: 'Deputy to the National Assembly (Đại biểu Quốc hội)', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: 20000, minAge: 21, residency: 1, cost: 20000, requires: ['vn_council'], fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    vn_pm: { country: 'VN', name: 'Prime Minister of Vietnam', icon: '🇻🇳', level: 5, term: 5, termLimit: 2, salary: 30000, minAge: 45, residency: 1, cost: 500000, requires: ['vn_deputy'], leader: true, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    JUSTICE: { trial: 'bench', death: { status: 'active', method: 'lethal injection' }, sentence: 1.3, jail: (c) => `${town(c)} Provincial Police detention centre (trại tạm giam)`, prison: 'a prison camp (trại giam) of the Ministry of Public Security', legalAid: 'a state legal aid lawyer (Trung tâm Trợ giúp pháp lý)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Bankruptcy (Law on Bankruptcy 2014)', wait: 5 }, plan: { name: 'Business recovery plan (Law on Bankruptcy)', years: 3, wait: 3 }, homestead: 0, wildcard: ppp(50000000), creditYears: 5 },
    INHERITANCE: { name: 'Personal income tax on inheritances (10% above ₫10 million; family exempt)', exemption: ppp(10000000), brackets: [[Infinity, 0.1]] },
    UNEMPLOYMENT: { name: 'Unemployment insurance benefit (trợ cấp thất nghiệp)', rate: 0.6, cap: ppp(MIN_MONTH * 5 * 12), years: 0.5 },
    SEVERANCE: { perYear: 1 / 24, base: 0 },
    DISABILITY: { name: 'VSS disability pension (hưu trí do suy giảm khả năng lao động)', rate: 0.45, floor: ppp(MIN_MONTH * 12 * 0.5), cap: ppp(CEILING * 0.75), minYears: 15, odds: 0.6, stages: ['Medical Assessment Council', 'Central Medical Assessment Council', 'People\'s Court'] },
    SELF_EMPLOYED: { name: 'Voluntary social insurance (BHXH tự nguyện)', rate: 0.22, cap: ppp(CEILING) },
    CREDIT: { name: 'credit history (CIC, State Bank)' },
    SMALL_BIZ_LOAN: 'Bank for Social Policies job-creation loan',
    VETERANS: { orgs: ['Vietnam Veterans Association (Hội Cựu chiến binh)', 'Vietnam War Invalids Association'], care: 'the Ministry of Labour, War Invalids and Social Affairs (now Home Affairs)' },
    STOCK_INDEX: 'VN-Index',
    MORTGAGES: { closing: 0.02, stress: 0.03, products: { bank: { name: 'Bank home loan (floating after a fixed period)', years: 20, rateAdj: 0.03, minDown: 0.3, minScore: 600, maxDti: 0.5, arm: true, reset: 2 }, social: { name: 'Social housing loan (Bank for Social Policies)', years: 25, rateAdj: 0.0, minDown: 0.2, minScore: 550, maxDti: 0.4 } } },
    UNIONS: { police: null, fire: null, ems: 'Vietnam Health Trade Union', health: 'Vietnam Health Trade Union', education: 'Vietnam Education Trade Union', public: 'Vietnam General Confederation of Labour', prisons: null, transport: 'Vietnam Transport Trade Union', rail: 'Vietnam Railway Trade Union', aviation: 'Vietnam Aviation Trade Union', pilots: 'Vietnam Aviation Trade Union', trades: 'Vietnam Construction Trade Union', industry: 'Vietnam Industry and Trade Trade Union', retail: 'Vietnam General Confederation of Labour', hospitality: 'Vietnam General Confederation of Labour', services: 'Vietnam General Confederation of Labour', media: 'Vietnam Journalists Association', tech: 'Vietnam General Confederation of Labour', arts: 'Vietnam Writers\' Association', postal: 'Vietnam Post Trade Union' },
    CADETS: { jrotc: 'Ho Chi Minh Communist Youth Union', seaCadets: 'Ho Chi Minh Young Pioneers' },
    FOREIGN_SERVICE_EXAM: 'Ministry of Foreign Affairs civil service exam (Diplomatic Academy of Vietnam)',
    PROSECUTORS: ['People\'s Procuracy (Viện Kiểm sát nhân dân)', 'State legal aid', 'Commune police supervision (probation)'],
    VOLUNTEER_SERVICES: { fire: 'Civil defence fire team (đội PCCC cơ sở)', police: 'Grassroots security force (lực lượng bảo vệ an ninh trật tự ở cơ sở)', sar: 'Vietnam Red Cross rescue volunteers', ambulance: 'Vietnam Red Cross first-aid volunteers', wildland: 'Forest fire teams (kiểm lâm)', auxiliary: null, cap: null, cert: 'Militia and Self-Defence Forces (dân quân tự vệ)', redcross: 'Vietnam Red Cross Society', skiPatrol: null, mrc: null },
    VOLUNTEER_PARENTS: { cert: { name: 'the Ministry of National Defence', level: 'national', funds: 0.8, grant: null }, sar: { name: 'the Vietnam Red Cross Society', level: 'national', funds: 0.5, grant: null } },
    NATIONAL_SERVICE: { overseas: null, domestic: 'Youth volunteer corps (Thanh niên xung phong)' },
    ACCOUNTS: { dc: 'voluntary pension fund', roth: { name: 'Securities account', limit: ppp(5000000000) }, traditional: { name: 'Voluntary pension insurance', limit: ppp(12000000), share: 0.2 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'National High School Graduation Exam (thi tốt nghiệp THPT)', prep: { name: 'extra classes (học thêm)', cost: ppp(20000000) }, weight: 0.95 },
    AVIATION_AUTHORITY: 'Civil Aviation Authority of Vietnam',
    COUNTY: 'Commune (xã) / ward (phường)',
    LONG_TERM_CARE: { name: 'family care (a few social protection centres)', covers: 0.02, safetyNet: 'the provincial social protection centres' },
    WORKPLACE: { equality: 'labour conciliation and the People\'s Court', reservist: 'reserve call-up leave', labourBoard: 'the labour conciliator (hòa giải viên lao động)' },
    EQUIPMENT: { 'Digital radio + body camera kit': 'Police radio + body camera', 'Patrol sedan': 'Police patrol car (Toyota Vios)', 'Police SUV': 'Police SUV (Toyota Fortuner)', 'Pumper engine': 'Fire engine (Hino)', '100-ft aerial ladder truck': 'Aerial ladder truck (Morita)', HMMWV: 'UAZ-469', JLTV: 'Dongfeng Mengshi', 'M2 Bradley': 'BMP-1', Stryker: 'BTR-60', 'M1A2 Abrams': 'T-90S', 'F-16': 'Su-22', 'F-35A': 'Su-30MK2', 'C-130J': 'CASA C-295', 'MH-60R Seahawk': 'Ka-28', 'F/A-18E/F Super Hornet': 'Su-30MK2', 'AAV-7 amphibious assault vehicle': 'PT-76' },
    LOCAL_ENTITIES: { sole: 'Household business (hộ kinh doanh)', llc: 'Limited liability company (Công ty TNHH)', ccorp: 'Joint-stock company (Công ty cổ phần)' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Tổng Giám đốc (General Director)' },

    /* Schools and credentials */
    EDUCATION: {
      tuition: { community: ppp(10000000), technical: ppp(15000000), online: ppp(8000000), state: ppp(20000000), private: ppp(300000000), elite: ppp(30000000) },
      schools: { community: 'vocational college (cao đẳng)', technical: 'Hanoi University of Science and Technology', online: 'Hanoi Open University', state: 'Vietnam National University, Ho Chi Minh City', private: 'RMIT University Vietnam', elite: 'Vietnam National University, Hanoi', academy: 'Army Officer School No. 1 (Trường Sĩ quan Lục quân 1)' },
      words: { 'High School': 'Upper Secondary School (THPT)', 'high-school diploma': 'upper secondary graduation certificate', 'high school': 'upper secondary school (THPT)', GED: 'continuing education diploma (giáo dục thường xuyên)' },
      licenses: {
        'State Bar License': 'Lawyer\'s certificate (Vietnam Bar Federation)', 'Medical License (MD)': 'Practising licence (Ministry of Health)', 'Board Certification': 'Specialist level I / II (bác sĩ chuyên khoa)', 'Certified Public Accountant (CPA)': 'Auditor\'s certificate (Ministry of Finance)',
        'Peace Officer (POST Basic Academy)': 'People\'s Police basic training', 'Registered Nurse (RN)': 'Nursing practising licence', 'Commercial Driver License (Class A)': 'Class FC driving licence', 'Commercial Driver License (Class B)': 'Class C driving licence', 'Driver\'s License (Class D)': 'Class B driving licence', 'Learner\'s Permit': 'Driving school certificate',
        'Professional Engineer (PE)': 'Construction practising certificate', 'EMT (NREMT)': 'Emergency nurse (115)', 'Paramedic (NRP)': 'Emergency physician\'s assistant (115)', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacy practising certificate',
      },
    },
    SHORT_CYCLE: 'College diploma (cao đẳng)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Class B driving licence', 'Heavy goods vehicle licence (articulated)': 'Class CE driving licence', 'Heavy goods vehicle licence (rigid)': 'Class C driving licence', 'Bus & coach licence': 'Class D driving licence', 'Security licence': 'Security guard training certificate', 'Construction site safety card': 'Occupational safety training card' },
    PROFESSIONAL_DEGREES: { jd: 'Bachelor of Law + Judicial Academy lawyer training', md: 'Doctor of Medicine (six years)' },
    UNDERGRAD_ENTRY: { jd: 4, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Vocational training (trung cấp nghề)', years: 2, pay: ppp(MIN_MONTH * 6), exam: 'national vocational skills certificate' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Work and Holiday visa (Australia–Vietnam)', odds: 0.5, years: 1, fee: 150, once: true, partners: { AU: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Work permit and temporary residence card (LĐ visa)', odds: 0.65, years: 2, degree: true, fee: 150 },
        transfer: { name: 'Work permit (intra-corporate transferee)', odds: 0.8, years: 2, fee: 150 },
        student: { name: 'Student visa (DH)', odds: 0.85, years: 4, postStudy: 0, fee: 50 },
        family: { name: 'Temporary residence card (spouse of a Vietnamese citizen, TT)', odds: 0.85, years: 3, fee: 100 },
        retiree: null,
      },
      pr: { name: 'Permanent residence card (thẻ thường trú)', years: 3, fee: 100 },
      nat: { years: 5, married: 5, needsPR: true, fromArrival: false, prMin: 0, fee: 150 },
      dualIn: false, dualOut: true, birthright: false, prLapse: 1,
      intlTuition: { mult: 2 },
    },
    ASYLUM: null,
    LICENCE_EXCHANGE: [],
    PEERS: [],
    OVERSTAY_BAN: 3,
    BIRTH_REGISTRATION: { name: 'Birth registration at a Vietnamese embassy', fee: 10, deadline: true },
    PARENT_VISAS: { name: 'Family visa (TT, parent)', needs: 'citizen', odds: 0.7, wait: 1, fee: 100 },
    DIASPORA: { share: 0.005, from: [['chinese', 3], ['KR', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      lower: { name: 'National Assembly (Quốc hội)', seats: 500, presiding: 'Chairman of the National Assembly', office: 'vn_deputy' },
      exec: 'Prime Minister', execOffice: 'vn_pm', veto: false,
    },
    // One party: the Communist Party holds about 96% of the seats; the Fatherland Front vets every candidate.
    PARTY_NAMES: { labor: 'Communist Party of Vietnam', business: 'independents vetted by the Fatherland Front', dominant: { bloc: 'labor', share: 0.96 } },
    CORPORATE_RATE: 0.2,
    HEALTH_SYSTEMS: { wait: 2, waitName: 'referral to a central hospital', private: { name: 'Private health insurance (Bảo Việt, Prudential)', premium: ppp(10000000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons', 'fire'], association: [] },
    AGENCIES: only({
      fbi: { name: 'Police Department for Criminal Investigation (C02, Ministry of Public Security)', employers: ['C02 — Hanoi', 'C02 — Ho Chi Minh City office'], titles: { trainee: 'Investigator (trainee)', agent: 'Elementary investigator (điều tra viên sơ cấp)', senior: 'Intermediate investigator', bau: 'Forensic psychologist', ssa: 'Senior investigator (điều tra viên cao cấp)', asac: 'Deputy Director', sac_cmd1: 'Director (Đại tá)', sac_cmd2: 'Deputy Minister of Public Security', sac_cmd3: 'Deputy Minister (senior)', sac: 'Director of the Criminal Police Department' } },
      dea: { name: 'Drug Crime Investigation Police (C04)', employers: ['C04 — Hanoi', 'C04 — Northwest border'] },
      usss: { name: 'High Command for Guards (Bộ Tư lệnh Cảnh vệ)', employers: ['Guard High Command — Hanoi'] },
      borderPatrol: { name: 'Immigration Department (Ministry of Public Security) and Border Guard', employers: ['Immigration — Nội Bài International Airport', 'Immigration — Tân Sơn Nhất International Airport'] },
      federalPrisons: { name: 'Police Department for Prison Management (C10)', employers: ['Hỏa Lò detention centre', 'Chí Hòa prison'] },
      postal: { name: 'Vietnam Post (VNPost)', employers: ['VNPost — Hanoi sorting centre'] },
      benefitsClaims: { name: 'Vietnam Social Security', employers: ['Vietnam Social Security — provincial office'] },
      caseOfficer: { name: 'General Department of Defence Intelligence (Tổng cục II)', employers: ['Defence Intelligence — Hanoi'] },
      intelligence: { name: 'Ministry of Public Security (security police)', employers: ['Ministry of Public Security — Hanoi'] },
      meteorology: { name: 'National Centre for Hydro-Meteorological Forecasting', employers: ['NCHMF — Hanoi'] },
      regulatory: { name: 'Financial Regulation (State Bank of Vietnam · State Securities Commission · Tax Department)', employers: ['State Bank of Vietnam', 'State Securities Commission'] },
      foreignService: { name: 'Ministry of Foreign Affairs', employers: ['Ministry of Foreign Affairs — Hanoi'] },
      parkService: { name: 'Forest Protection Department rangers (kiểm lâm)', employers: ['Cúc Phương National Park', 'Phong Nha–Kẻ Bàng National Park'] },
      airTrafficControl: { name: 'Vietnam Air Traffic Management Corporation (VATM)', employers: ['Hanoi Area Control Centre', 'Ho Chi Minh Area Control Centre'] },
      nationalLab: { name: 'Vietnam Academy of Science and Technology', employers: ['VAST — Hanoi'] },
      oig: { name: 'State Audit Office of Vietnam', employers: ['State Audit Office — Hanoi'] },
    }),
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, corrections: null,
      education: { name: 'Department of Education and Training', employer: (c) => `${town(c)} Department of Education and Training — public school`, titles: { sub: 'Contract teacher (giáo viên hợp đồng)', teacher: 'Teacher (giáo viên)', senior: 'Senior Teacher (giáo viên hạng II)', coach: 'Subject specialist (chuyên viên)', specialist: 'Head of subject group (tổ trưởng chuyên môn)', chair: 'Teacher grade I', ap: 'Vice Principal (phó hiệu trưởng)', principal: 'Principal (hiệu trưởng)', director: 'Head of the Education Office', assistantSuper: 'Deputy Director of the Department', ...cmd('superintendent', ['Director of the Department of Education and Training'], 'Deputy Minister of Education and Training') } },
      municipalAdmin: { name: 'People\'s Committee', employer: (c) => `${town(c)} People's Committee`, titles: { clerk: 'Officer (cán bộ)', deputyClerk: 'Specialist (chuyên viên)', cityClerk: 'Chief of Office of the People\'s Committee', analyst: 'Finance specialist', seniorAnalyst: 'Principal specialist (chuyên viên chính)', financeDirector: 'Director of the Department of Finance', manager: 'Department Director (giám đốc sở)', acm: 'Vice Chairman of the People\'s Committee', ...cmd('cityManager', ['Chairman of the People\'s Committee'], 'Provincial Party Secretary (Bí thư Tỉnh ủy)') } },
      police: {
        name: 'People\'s Public Security (Công an nhân dân)', employer: (c) => `${town(c)} Provincial Police — commune police station`,
        titles: { recruit: 'Police conscript (nghĩa vụ CAND)', officer: 'Hạ sĩ (People\'s Police)', senior: 'Trung sĩ', detective: 'Investigator (Thiếu úy)', seniorDetective: 'Investigator (Trung úy)', detSergeant: 'Investigator (Thượng úy)', detLieutenant: 'Head of investigation team (Đại úy)', detCaptain: 'Deputy head, Criminal Police Division (Thiếu tá)', sergeant: 'Thiếu úy', lieutenant: 'Thượng úy', captain: 'Đại úy (head of commune police)', deputyChief: 'Thiếu tá', ...cmd('chief', ['Trung tá (head of division)', 'Đại tá (Provincial Police Director)', 'Thiếu tướng (Deputy Minister)'], 'Minister of Public Security (Đại tướng)') },
      },
      fire: {
        name: 'Fire Prevention, Fighting and Rescue Police', employer: (c) => `${town(c)} Provincial Police — Fire and Rescue team`,
        titles: { recruit: 'Fire police conscript', firefighter: 'Fire police (Hạ sĩ)', engineer: 'Fire engine driver (Trung sĩ)', inspector: 'Fire safety inspector (Thiếu úy)', investigator: 'Fire investigator (Thượng úy)', lieutenant: 'Team leader (Đại úy)', captain: 'Head of fire and rescue team (Thiếu tá)', battalion: 'Deputy head of division (Trung tá)', deputyChief: 'Head of the Fire and Rescue Division (Thượng tá)', ...cmd('chief', ['Đại tá (Deputy Director, C07)'], 'Director of the Fire and Rescue Police Department (C07)') },
      },
      ems: {
        name: '115 Emergency Centre', employer: (c) => `${town(c)} 115 Emergency Centre`,
        titles: { emt: 'Emergency nurse (điều dưỡng)', paramedic: 'Physician\'s assistant (y sĩ)', criticalCare: 'Emergency physician (bác sĩ)', flight: 'Air ambulance physician', fto: 'Instructor', supervisor: 'Shift leader', captain: 'Head of station', deputy: 'Deputy Director of the 115 Centre', ...cmd('chief', ['Director of the 115 Centre'], 'Director of the provincial Department of Health') },
      },
      dispatch: { name: '113 / 114 / 115 call centre', employer: (c) => `Command and dispatch centre — ${town(c)}`, titles: { trainee: 'Operator (trainee)', telecommunicator: 'Operator', senior: 'Senior operator', training: 'Trainer', supervisor: 'Duty officer', ...cmd('director', ['Head of the command centre'], 'Director of the Provincial Police command centre') } },
      prosecution: { name: 'People\'s Procuracy', employer: (c) => `${town(c)} People's Procuracy`, titles: { clerk: 'Inspector (kiểm tra viên)', ada: 'Elementary procurator (kiểm sát viên sơ cấp)', senior: 'Intermediate procurator', trial: 'Senior procurator (kiểm sát viên cao cấp)', chiefDeputy: 'Chief Procurator of the province (Viện trưởng)', ...cmd('first', ['Deputy Prosecutor General'], 'Prosecutor General of the Supreme People\'s Procuracy') } },
    }),
    NATIONAL_SERVICES: ['police', 'fire'],
    POLICE_UNITS: { k9: 'Police dog unit (cảnh khuyển)', swat: 'Mobile Police (Cảnh sát cơ động) — Special Task Force', traffic: 'Traffic Police (Cảnh sát giao thông)', narcotics: 'Drug Crime Investigation Police', gang: 'Criminal Police (Cảnh sát hình sự)', negotiator: 'Negotiation team', sro: 'Commune police', instructor: 'People\'s Police Academy', ia: 'Inspectorate of the Ministry of Public Security', protection: 'Mobile Police Command' },
    POLICE_BUREAUS: { homicide: 'Criminal Police (homicide team)', svu: 'Criminal Police (women and children)', property: 'Economic Police and criminal police (theft)', robbery: 'Criminal Police (robbery team)', cyber: 'Cyber Security and High-Tech Crime Prevention Department (A05)' },
    VOLUNTEER_MEDAL: 'Certificate of merit (bằng khen)',

    /* The People's Army of Vietnam */
    FORCES: {
      pay: 0.4, exposure: 0.3,
      // Law on Military Service 2015: men from 18 to 25 (27 after university) are called by commune boards for 24 months in the
      // People's Army or the police; about a third of each age group goes. Women may volunteer.
      conscription: { kind: 'lottery', age: 18, months: 24, share: 0.3, branch: 'army', genders: ['male'], name: 'Nghĩa vụ quân sự (military service)', text: 'The commune military service council has called you: two years in the People\'s Army (or the People\'s Police). Students defer until 27.' },
      branches: {
        army: { name: 'People\'s Army of Vietnam (Quân đội nhân dân Việt Nam)', icon: '🇻🇳', motto: 'Determined to win (Quyết chiến, quyết thắng)', basic: 'recruit training at a regimental training unit', officerSchool: 'Army Officer School No. 1, Hanoi', enlisted: ENLISTED, officer: OFFICERS },
        navy: { name: 'Vietnam People\'s Navy', icon: '⚓', motto: 'Determined to win (Quyết chiến, quyết thắng)', basic: 'naval recruit training, Hai Phong', officerSchool: 'the Naval Academy, Nha Trang', enlisted: ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Vietnam People\'s Air Force (Air Defence – Air Force)', icon: '✈️', motto: 'Determined to win (Quyết chiến, quyết thắng)', basic: 'air defence – air force recruit training', officerSchool: 'the Air Force Officers\' School, Nha Trang', enlisted: ENLISTED, officer: OFFICERS },
        guard: { name: 'Militia and Self-Defence Forces / reserve', icon: '🛡️', motto: 'Determined to win (Quyết chiến, quyết thắng)', basic: 'reserve call-up training', officerSchool: 'the reserve officers\' course', enlisted: ENLISTED, officer: OFFICERS },
      },
      bases: {
        army: [['hanoi', 'Capital Military Command (Bộ Tư lệnh Thủ đô Hà Nội)'], ['ninhbinh', 'Military Region 3 garrison'], ['danang', 'Military Region 5 headquarters'], ['hcmc', 'Military Region 7 headquarters'], ['cantho', 'Military Region 9 headquarters'], ['hue', 'Military Region 4 garrison']],
        navy: [['haiphong', 'Naval Region 1 (Hai Phong)'], ['nhatrang', 'Cam Ranh naval base (Naval Region 4)'], ['danang', 'Naval Region 3 (Da Nang)']],
        airforce: [['hanoi', 'Air Defence – Air Force Command, Hanoi'], ['danang', '372nd Air Division, Da Nang'], ['hcmc', '370th Air Division, Biên Hòa']],
      },
      overseas: {
        army: [['South Sudan', 'UNMISS level-2 field hospital', 1, false], ['Abyei', 'UNISFA engineering company', 1, false]],
        navy: [['Spratly Islands', 'garrison duty on the Trường Sa islands', 1, false]],
        airforce: [],
      },
    },
    MIL_SPECIAL: { drill: { names: 'Recruit training instructor' }, recruiter: { names: 'District military command officer (Ban Chỉ huy Quân sự)' }, honorGuard: { names: 'Honour guard battalion (Đoàn Nghi lễ Quân đội)', desc: 'State ceremonies at the Presidential Palace and Ba Đình Square.' }, rotc: { names: 'Instructor, Army Officer School' }, joint: { names: 'Staff officer, General Staff' }, fellow: { names: 'Fellow, National Defence Academy' }, commissioning: 'officer course from the ranks (đào tạo sĩ quan từ quân nhân)', chiefs: { army: 'Chief of the General Staff', navy: 'Commander of the Navy', airforce: 'Commander of the Air Defence – Air Force' }, chairman: 'Minister of National Defence' },
    PME: { enlisted: ['Squad leader course', 'Junior NCO course', 'Senior NCO course', 'Professional soldier course', 'Senior professional soldier course'], officer: ['Platoon commanders\' course', 'Army Academy, Đà Lạt (battalion and regiment command)', 'National Defence Academy'] },
    QUALS: { airborne: 'Parachute course', rangerSchool: 'Đặc công (sapper commando) course', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance (trinh sát) course', combatDiver: 'Naval sapper diving course', dli: 'Military language course', instructor: 'Instructors\' course', sere: 'Jungle survival course', expertBadge: 'Đặc công badge' },
    SOF: {
      ranger: sf('Đặc công (Sapper Special Forces)', 'the Đặc công training school', 'Sapper Special Forces Command', 'Đặc công badge', 'Infiltration, raids and reconnaissance, the specialty that grew out of the war.', ['a reconnaissance exercise on the northern border']),
      seal: sf('Naval Đặc công (Brigade 126)', 'the naval sapper course', 'Naval Special Forces Brigade 126', 'naval sapper badge', 'Naval commandos and combat divers.', ['a patrol in the Spratly Islands']),
    },
    MIL_UNITS: { ground: ['1st Corps (Quyết Thắng)', '12th Corps', '308th Infantry Division', '304th Division'], naval: ['HQ-011 Đinh Tiên Hoàng (Gepard frigate)', 'HQ-182 Hà Nội (Kilo submarine)', 'HQ-016 Quang Trung'], air: ['923rd Fighter Regiment (Su-30)', '935th Fighter Regiment', '918th Transport Regiment'] },
    MIL_SUMMARY: 'a disciplinary punishment by your commander (army discipline regulations)',
    SERVICE_TERMS: { maxYears: { enlisted: 35, officer: 35 }, ages: { enlisted: 52, officer: 55, flag: 60 }, join: { enlisted: [18, 27], officer: [17, 22] }, name: 'service as a professional soldier (quân nhân chuyên nghiệp)' },
    MILITARY_JUSTICE: { code: 'the Penal Code (chapter on military crimes)', court: 'a military court (Tòa án quân sự)', prison: 'a military prison camp', counsel: 'a defence lawyer' },
    VETTING: { form: 'political background check (lý lịch)', publicTrust: 'Mật (confidential)', secret: 'Tối mật (secret)', topSecret: 'Tuyệt mật (top secret)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Army Officer School No. 1 (Trường Sĩ quan Lục quân 1)', navy: 'the Naval Academy, Nha Trang', airforce: 'the Air Force Officers\' School, Nha Trang' },
    THEATERS: [
      { id: 'southChinaSea', name: 'a clash with China in the South China Sea (East Sea)', adversary: 'the People\'s Republic of China', intensity: 2, home: 0.05, weight: 15 },
    ],
    WAR_START_CHANCE: 0.002,
    MEDALS: {
      moh: { name: 'Hero of the People\'s Armed Forces', ribbon: R('#da251d', '#ffff00', '#da251d') }, serviceCross: { name: 'Military Exploit Order (Huân chương Quân công)' }, silverStar: { name: 'Feat Order (Huân chương Chiến công)' },
      dsm: { name: 'Fatherland Defence Order (1st class)' }, legionOfMerit: { name: 'Fatherland Defence Order (2nd class)' }, bronzeStar: { name: 'Fatherland Defence Order (3rd class)' },
      purpleHeart: { name: 'War invalid card (thương binh)' }, msm: { name: 'Glorious Soldier Medal (Huy chương Chiến sĩ vẻ vang)' }, commendation: { name: 'Certificate of merit (bằng khen)' }, achievement: { name: 'Emulation soldier title (chiến sĩ thi đua)' },
      combatAction: null, goodConduct: { name: 'Advanced soldier title (chiến sĩ tiên tiến)' }, humanitarian: null, expeditionary: { name: 'Medal for UN peacekeeping service' }, ndsm: null,
    },
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'labour3', name: 'Labour Order (3rd class)', min: 40, ribbon: R('#da251d', '#ffff00', '#da251d') },
        { id: 'labour1', name: 'Labour Order (1st class)', min: 80, ribbon: R('#da251d', '#ffff00', '#da251d') },
        { id: 'independence', name: 'Independence Order (Huân chương Độc lập)', min: 130, ribbon: R('#da251d', '#ffff00', '#da251d') },
        { id: 'hcm', name: 'Ho Chi Minh Order', min: 190, ribbon: R('#da251d', '#ffff00', '#da251d') },
        { id: 'goldStar', name: 'Gold Star Order (Huân chương Sao Vàng)', min: 260, ribbon: R('#ffff00', '#da251d', '#ffff00') },
      ],
    },
    PARDON: 'the President of Vietnam (special amnesty, đặc xá)',
    COMBAT_TEMPO: 0.15,
    MIL_PENSIONS: { name: 'Military pension (Vietnam Social Security)', rate: 0.0225, cap: 0.75, vest: 15, immediate: { enlisted: 25, officer: 25 }, deferredAge: 55, lumpSum: 0.05 },
    DIRECT_ENTRY: {
      police: [{ id: 'ppa', name: 'People\'s Police Academy cadetship', levelId: 'sergeant', education: 'highschool', maxAge: 22, odds: 0.05, school: 'four years at the People\'s Police Academy (or the People\'s Security Academy)' }],
    },
    BENCHES: {
      route: 'career', appointedBy: 'the President, on the National Council for Judge Selection and Supervision\'s proposal', retire: 62,
      school: { name: 'the Judicial Academy (Học viện Tư pháp)', exam: 'the judge selection examination', years: 1, maxAge: 40, practiceInstead: 0, stipend: 5000, minSmarts: 60 },
      lay: { id: 'assessor', name: 'People\'s assessor (hội thẩm nhân dân)', icon: '🤝', allowance: 300, minAge: 25, maxAge: 70, noLaw: true, desc: 'Sit with a judge on a trial panel, elected by the People\'s Council.' },
      ladder: [
        { id: 'elementary', name: 'Elementary judge, regional People\'s Court', icon: '⚖️', salary: 15000, entry: true },
        { id: 'intermediate', name: 'Intermediate judge, Provincial People\'s Court', icon: '🔨', salary: 20000, after: 8 },
        { id: 'senior', name: 'Senior judge (thẩm phán cao cấp)', icon: '📜', salary: 26000, after: 16 },
        { id: 'supreme', name: 'Judge of the Supreme People\'s Court', icon: '🏛️', salary: 35000, pick: 'nominated', minYears: 20, appointedBy: 'the National Assembly' },
      ],
    },
  },
};
