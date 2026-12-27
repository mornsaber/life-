/**
 * Türkiye, built on the Philippines: a presidential republic since the 2017
 * referendum (in force from 2018), a 600-seat Grand National Assembly, 81
 * provinces under appointed governors (vali) and elected mayors, the
 * General Directorate of Security (Emniyet) in the cities and the Jandarma in
 * the countryside, municipal fire brigades (itfaiye), the Ministry of Health's
 * 112 ambulances, the Social Security Institution (SGK) for pensions and
 * General Health Insurance, six months' military service for men (paid
 * exemption allowed), and the Turkish Armed Forces in Cyprus, Syria and Qatar.
 *
 * Amounts are lira converted at about ₺13 per US$ at PPP (World Bank 2023 was
 * near ₺10; approximation for 2025 after the inflation), 2025 rates. Earlier
 * Türkiye (the Ottoman Empire, the War of Independence, the one-party republic,
 * the multi-party elections of 1946 and 1950, the coups of 1960, 1971 and 1980,
 * the night of 15 July 2016) is in world/Eras.js, CoupDaysData.js, the episode
 * files and TrThPkBdPhEpisodes.js. See docs/ADDING-A-COUNTRY.md.
 */

const TRY = 13;
const ppp = (local) => Math.round(local / TRY);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Gross monthly minimum wage, 2025: ₺26,005.50 (exempt from income tax since 2022).
const MIN_MONTH = 26005.5;
// SGK ceiling: 7.5 times the minimum wage.
const CEILING = MIN_MONTH * 7.5 * 12;
const prov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.002, salesTax: 0.2, rightToWork: false, cannabis: false, dui: { fineMult: 1, suspendYears: 0.5 }, minWage: ppp(MIN_MONTH * 12 / 2300), population: 'large', disasters: { earthquake: 0.03, flood: 0.02 }, ...extra });
const city = (name, icon, type, state, size, pop, col, market, transit, fare) => ({ name, icon, type, state, col, market, locality: 0.12, transit, fare: ppp(fare), walkable: type !== 'Rural', size, population: pop });
const ENLISTED = ['Er', 'Onbaşı', 'Çavuş', 'Uzman Çavuş', 'Astsubay Çavuş', 'Astsubay Kıdemli Çavuş', 'Astsubay Üstçavuş', 'Astsubay Kıdemli Üstçavuş', 'Astsubay Başçavuş'];
const OFFICERS = ['Teğmen', 'Üsteğmen', 'Yüzbaşı', 'Binbaşı', 'Yarbay', 'Albay', 'Tuğgeneral', 'Tümgeneral', 'Korgeneral', 'Orgeneral'];
const NAVY_OFFICERS = ['Teğmen', 'Üsteğmen', 'Yüzbaşı', 'Binbaşı', 'Yarbay', 'Albay', 'Tuğamiral', 'Tümamiral', 'Koramiral', 'Oramiral'];
const town = (c) => c.split(',')[0];
const only = (mine) => (b) => ({ ...Object.fromEntries(Object.keys(b ?? {}).map((k) => [k, null])), ...mine });

export const TR = {
  id: 'TR',
  basedOn: 'PH',
  groups: [],
  agreements: [],
  licenceExchange: [],
  peers: [],
  // Approximation: Alevis (perhaps 10–15%) are counted with the Shia.
  religion: { sunni: 82, shia: 10, orthodoxChristian: 0.2, none: 7.8 },
  farm: { price: 250000, unit: 'ha', plots: [2, 5, 10, 25, 50], prod: 0.5, grass: 0.8, drought: 1.3, flood: 0.8, crops: ['wheat', 'corn', 'cotton', 'vegetables', 'orchard', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Türkiye',
    flag: '🇹🇷',
    demonym: 'Turkish',
    capital: 'Ankara',
    currency: { code: 'TRY', symbol: '₺', perUsd: TRY },
    languages: ['Turkish', 'Kurdish'],
    emergency: '112',
    retirementAge: 60,
    informality: 0.27,
    tax: {
      // Wage-earners' income tax, 2025: 15% to ₺158,000, 20% to ₺330,000, 27% to ₺1.2 million, 35% to ₺4.3 million, then 40%.
      // Approximation: the minimum-wage exemption is shown as an allowance.
      allowance: ppp(MIN_MONTH * 12),
      brackets: [[ppp(158000), 0.15], [ppp(172000), 0.2], [ppp(870000), 0.27], [ppp(3100000), 0.35], [Infinity, 0.4]],
      contributions: [{ name: 'SGK social insurance (14%)', rate: 0.14, from: 0, to: ppp(CEILING) }, { name: 'Unemployment insurance (1%)', rate: 0.01, from: 0, to: ppp(CEILING) }],
      label: 'Revenue Administration (Gelir İdaresi Başkanlığı)',
    },
    // SGK old-age pension: about 2% of average insured earnings per year (the post-2008 formula), after 7,200 days
    // (20 years); the age rises from 58 (women) and 60 (men) to 65 by 2048. Those insured before 1999 retired by years (EYT, 2023).
    pension: { kind: 'tiered', name: 'SGK old-age pension (emekli aylığı)', basic: 0, years: 20, cap: ppp(CEILING), accrual: 0.02, ages: [58, 60] },
    employerSuper: 0.1775,
    health: { name: 'General Health Insurance (Genel Sağlık Sigortası, SGK)', short: 'GSS', deductible: 0, coinsurance: 0.1, oopMax: ppp(MIN_MONTH * 2) },
    childBenefit: { amount: 0, phaseOutFrom: Infinity, name: 'no child benefit (a birth grant only)' },
    terms: {
      'Federal government': 'Central government', 'State government': 'Governor\'s office (valilik)', 'Federal income tax': 'Income tax (gelir vergisi)', 'State income tax': 'Income tax (gelir vergisi)',
      'Social Security': 'SGK', '401(k)': 'BES private pension', IRA: 'BES private pension', IRS: 'the Revenue Administration', Medicaid: 'green card (yeşil kart) health cover', Medicare: 'GSS', 'GI Bill': 'veterans\' job priority',
      'SSS pension': 'SGK pension', SSS: 'SGK', PhilHealth: 'GSS', 'Pag-IBIG': 'TOKİ housing',
    },
    names: {
      male: ['Mehmet', 'Mustafa', 'Ahmet', 'Ali', 'Hüseyin', 'Hasan', 'Yusuf', 'Emre', 'Burak', 'Murat', 'Can', 'Kerem', 'İbrahim', 'Ömer', 'Selim', 'Kemal'],
      female: ['Ayşe', 'Fatma', 'Zeynep', 'Elif', 'Emine', 'Hatice', 'Merve', 'Esra', 'Büşra', 'Selin', 'Defne', 'Ece', 'Özlem', 'Gül', 'Sevgi', 'Nur'],
      last: ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Yıldırım', 'Öztürk', 'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Koç'],
    },
    provinces: {
      'TR-34': prov('Istanbul Province', { population: 'mega', disasters: { earthquake: 0.05, flood: 0.02 } }),
      'TR-06': prov('Ankara Province', { population: 'mega', disasters: { earthquake: 0.01, blizzard: 0.03 } }),
      'TR-35': prov('İzmir Province', { population: 'enterprise', disasters: { earthquake: 0.05, wildfire: 0.04 } }),
      'TR-01': prov('Adana Province', { population: 'enterprise', disasters: { earthquake: 0.04, flood: 0.03 } }),
      'TR-16': prov('Bursa Province', { population: 'enterprise', disasters: { earthquake: 0.04 } }),
      'TR-07': prov('Antalya Province', { population: 'enterprise', disasters: { wildfire: 0.06, flood: 0.02 } }),
      'TR-42': prov('Konya Province', { population: 'large', disasters: { earthquake: 0.01, blizzard: 0.02 } }),
      'TR-61': prov('Trabzon Province', { population: 'medium', disasters: { flood: 0.06 } }),
      'TR-21': prov('Diyarbakır Province', { population: 'large', disasters: { earthquake: 0.04 } }),
      'TR-27': prov('Gaziantep Province', { population: 'large', disasters: { earthquake: 0.06 } }),
      'TR-25': prov('Erzurum Province', { population: 'medium', disasters: { earthquake: 0.04, blizzard: 0.08 } }),
      'TR-38': prov('Kayseri Province', { population: 'large', disasters: { earthquake: 0.02, blizzard: 0.04 } }),
      'TR-65': prov('Van Province', { population: 'medium', disasters: { earthquake: 0.06, blizzard: 0.08 } }),
    },
    cities: {
      istanbul: city('Istanbul', '🕌', 'Major metro', 'TR-34', 'mega', [15600000, 15600000], 0.7, 0.55, 40, 20000),
      ankara: city('Ankara', '🏛️', 'Capital region', 'TR-06', 'large', [5800000, 5800000], 0.6, 0.5, 30, 15000),
      izmir: city('İzmir', '🌊', 'Coastal metro', 'TR-35', 'large', [4500000, 4500000], 0.62, 0.5, 30, 14000),
      adana: city('Adana', '🌶️', 'Major metro', 'TR-01', 'large', [1800000, 2300000], 0.55, 0.42, 15, 10000),
      incirlik: city('İncirlik, Adana', '✈️', 'Rural', 'TR-01', 'small', [20000, 20000], 0.5, 0.38, 3, 0),
      bursa: city('Bursa', '🧵', 'Major metro', 'TR-16', 'large', [3000000, 3200000], 0.45, 0.36, 15, 10000),
      antalya: city('Antalya', '🏖️', 'Coastal metro', 'TR-07', 'large', [1300000, 2700000], 0.5, 0.4, 10, 9000),
      konya: city('Konya', '🌀', 'Major metro', 'TR-42', 'large', [1400000, 2300000], 0.4, 0.32, 10, 8000),
      trabzon: city('Trabzon', '🐟', 'Mid-size city', 'TR-61', 'medium', [300000, 820000], 0.4, 0.31, 6, 6000),
      diyarbakir: city('Diyarbakır', '🏰', 'Major metro', 'TR-21', 'large', [1000000, 1800000], 0.35, 0.27, 6, 6000),
      gaziantep: city('Gaziantep', '🥙', 'Major metro', 'TR-27', 'large', [2000000, 2100000], 0.38, 0.3, 8, 7000),
      erzurum: city('Erzurum', '🏔️', 'Mid-size city', 'TR-25', 'medium', [400000, 750000], 0.36, 0.28, 5, 5000),
      kayseri: city('Kayseri', '🏭', 'Mid-size city', 'TR-38', 'large', [1100000, 1450000], 0.4, 0.33, 8, 7000),
      van: city('Van', '🐈', 'Small town', 'TR-65', 'medium', [550000, 1100000], 0.33, 0.25, 4, 4000),
    },
    hometowns: ['istanbul', 'istanbul', 'istanbul', 'istanbul', 'ankara', 'ankara', 'izmir', 'izmir', 'bursa', 'adana', 'antalya', 'konya', 'gaziantep', 'diyarbakir', 'kayseri', 'trabzon', 'erzurum', 'van'],
    population: { 'TR-34': 15.6e6, 'TR-06': 5.8e6, 'TR-35': 4.5e6, 'TR-01': 2.3e6, 'TR-16': 3.2e6, 'TR-07': 2.7e6, 'TR-42': 2.3e6, 'TR-61': 0.82e6, 'TR-21': 1.8e6, 'TR-27': 2.1e6, 'TR-25': 0.75e6, 'TR-38': 1.45e6, 'TR-65': 1.1e6 },
  },
  offices: {
    tr_council: { country: 'TR', name: 'Member of the Municipal Council (belediye meclis üyesi)', icon: '🏛️', level: 3, term: 5, termLimit: 0, salary: 4000, minAge: 18, residency: 1, cost: 15000, requires: ['cityCouncil'], fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    tr_mp: { country: 'TR', name: 'Member of the Grand National Assembly (milletvekili)', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: 60000, minAge: 18, residency: 1, cost: 150000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    tr_president: { country: 'TR', name: 'President of Türkiye (Cumhurbaşkanı)', icon: '🇹🇷', level: 5, term: 5, termLimit: 2, salary: 120000, minAge: 40, residency: 1, cost: 15000000, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // The death penalty: no executions after 1984; abolished in peacetime 2002, entirely 2004.
    JUSTICE: { trial: 'bench', sentence: 1.2, jail: (c) => `${town(c)} closed prison (tutukevi)`, prison: 'an F-type high-security prison (Ministry of Justice)', legalAid: 'a court-appointed lawyer from the bar (CMK)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Bankruptcy (iflas, Enforcement and Bankruptcy Law)', wait: 5 }, plan: { name: 'Concordat (konkordato)', years: 3, wait: 3 }, homestead: 0, wildcard: ppp(100000), creditYears: 5 },
    // Approximation: 2025 bands for heirs (1% to 10%), each child's exemption about ₺2.7 million.
    INHERITANCE: { name: 'Inheritance and gift tax (veraset ve intikal vergisi)', exemption: ppp(2700000), brackets: [[ppp(2100000), 0.01], [ppp(5000000), 0.03], [ppp(11000000), 0.05], [ppp(22000000), 0.07], [Infinity, 0.1]] },
    UNEMPLOYMENT: { name: 'Unemployment insurance benefit (işsizlik ödeneği, İŞKUR)', rate: 0.4, cap: ppp(MIN_MONTH * 0.8 * 12), years: 0.5 },
    // Kıdem tazminatı: thirty days' pay for each year of service.
    SEVERANCE: { perYear: 1, base: 0 },
    DISABILITY: { name: 'SGK invalidity pension (malullük aylığı)', rate: 0.5, floor: ppp(MIN_MONTH * 12 * 0.5), cap: ppp(CEILING * 0.7), minYears: 10, odds: 0.6, stages: ['SGK health board', 'Provincial health directorate referee board', 'Labour court (iş mahkemesi)'] },
    SELF_EMPLOYED: { name: 'Bağ-Kur (self-employed social insurance, 4/b)', rate: 0.345, cap: ppp(CEILING) },
    CREDIT: { name: 'credit score (KKB Findeks)' },
    SMALL_BIZ_LOAN: 'KOSGEB-supported loan',
    VETERANS: { orgs: ['Turkish Disabled Veterans, Martyrs\' Widows and Orphans Association', 'Turkish Retired Officers\' Association (TEMAD)'], care: 'the Ministry of Family and Social Services' },
    STOCK_INDEX: 'BIST 100',
    MORTGAGES: { closing: 0.04, stress: 0.05, products: { bank: { name: 'Bank housing loan (konut kredisi, fixed)', years: 10, rateAdj: 0.08, minDown: 0.2, minScore: 600, maxDti: 0.5 }, toki: { name: 'TOKİ social housing (monthly instalments)', years: 15, rateAdj: 0, minDown: 0.1, minScore: 500, maxDti: 0.4 } } },
    UNIONS: { police: null, fire: 'Tüm Bel-Sen', ems: 'Türk Sağlık-Sen', health: 'Türk Sağlık-Sen', education: 'Eğitim-Bir-Sen / Eğitim-Sen', public: 'Memur-Sen', prisons: null, transport: 'TÜMTİS', rail: 'Demiryol-İş', aviation: 'Hava-İş', pilots: 'Turkish Airline Pilots Association (TALPA)', trades: 'Yol-İş', industry: 'Türk Metal', retail: 'Tez-Koop-İş', hospitality: 'Toleyis', services: 'Hizmet-İş', media: 'Journalists\' Union of Turkey (TGS)', tech: 'Haber-İş', arts: 'Turkish Writers\' Union', postal: 'Haber-Sen' },
    CADETS: { jrotc: 'Scouting and Guiding Federation of Türkiye', seaCadets: null },
    FOREIGN_SERVICE_EXAM: 'Career diplomat (aday meslek memuru) examination, Ministry of Foreign Affairs',
    PROSECUTORS: ['Chief Public Prosecutor\'s Office (Cumhuriyet Başsavcılığı)', 'the bar\'s legal aid office (CMK)', 'Probation directorate (denetimli serbestlik)'],
    VOLUNTEER_SERVICES: { fire: 'Village fire volunteers (köy gönüllü itfaiyecisi)', police: null, sar: 'AKUT Search and Rescue Association', ambulance: 'Turkish Red Crescent (Kızılay) first-aid volunteers', wildland: 'Forest fire volunteers (General Directorate of Forestry)', auxiliary: null, cap: null, cert: 'AFAD disaster volunteers', redcross: 'Turkish Red Crescent (Kızılay)', skiPatrol: null, mrc: null },
    VOLUNTEER_PARENTS: { cert: { name: 'AFAD (the Disaster and Emergency Management Authority)', level: 'national', funds: 0.8, grant: null }, sar: { name: 'AKUT', level: 'national', funds: 0.3, grant: null } },
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'BES private pension (automatic enrolment)', roth: { name: 'Investment fund (yatırım fonu)', limit: ppp(5000000) }, traditional: { name: 'BES private pension (with the state contribution)', limit: ppp(MIN_MONTH * 12), share: 0.3 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'YKS (the higher education exam, ÖSYM)', prep: { name: 'private tutoring course (dershane / etüt merkezi)', cost: ppp(150000) }, weight: 0.95 },
    AVIATION_AUTHORITY: 'Directorate General of Civil Aviation (SHGM)',
    COUNTY: 'District (ilçe)',
    LONG_TERM_CARE: { name: 'home care allowance (evde bakım maaşı) and family care', covers: 0.15, safetyNet: 'the Ministry of Family and Social Services' },
    WORKPLACE: { equality: 'the labour court (after compulsory mediation)', reservist: 'call-up leave', labourBoard: 'the labour mediator (arabulucu)' },
    EQUIPMENT: { 'Digital radio + body camera kit': 'Police radio + body camera', 'Patrol sedan': 'Police patrol car (Renault Mégane)', 'Police SUV': 'Police pick-up (Ford Ranger)', 'Pumper engine': 'Fire engine (Mercedes-Benz Atego)', '100-ft aerial ladder truck': 'Aerial ladder (Magirus)', HMMWV: 'Otokar Cobra', JLTV: 'BMC Kirpi', 'M2 Bradley': 'ACV-15', Stryker: 'FNSS Pars', 'M1A2 Abrams': 'Leopard 2A4', 'F-16': 'F-16C Block 50', 'F-35A': 'F-16C Block 50+', 'C-130J': 'A400M Atlas', 'MH-60R Seahawk': 'S-70B Seahawk', 'F/A-18E/F Super Hornet': 'F-16C Block 50', 'AAV-7 amphibious assault vehicle': 'FNSS ZAHA' },
    LOCAL_ENTITIES: { sole: 'Sole proprietorship (şahıs şirketi)', llc: 'Limited company (Ltd. Şti.)', ccorp: 'Joint-stock company (A.Ş.)' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Genel Müdür (General Manager)' },

    /* Schools and credentials */
    EDUCATION: {
      // State universities have charged regular students no fees since 2012; foundation (vakıf) universities charge.
      tuition: { community: 0, technical: 0, online: ppp(3000), state: 0, private: ppp(700000), elite: 0 },
      schools: { community: 'a vocational school (meslek yüksekokulu)', technical: 'Istanbul Technical University', online: 'Anadolu University Open Education Faculty', state: 'Istanbul University', private: 'Koç University', elite: 'Middle East Technical University (ODTÜ)', academy: 'the Turkish Military Academy (Kara Harp Okulu)' },
      words: { 'High School': 'Lise', 'high-school diploma': 'lise diploması', 'high school': 'lise', GED: 'Open High School (Açık Lise) diploma' },
      licenses: {
        'State Bar License': 'Lawyer\'s licence (bar traineeship, avukatlık ruhsatı)', 'Medical License (MD)': 'Medical diploma registration (Ministry of Health)', 'Board Certification': 'Specialist certificate (after TUS and residency)', 'Certified Public Accountant (CPA)': 'Sworn financial adviser (YMM)',
        'Peace Officer (POST Basic Academy)': 'Police vocational training (POMEM)', 'Registered Nurse (RN)': 'Nursing diploma registration', 'Commercial Driver License (Class A)': 'CE-class licence + SRC', 'Commercial Driver License (Class B)': 'C-class licence + SRC', 'Driver\'s License (Class D)': 'B-class licence (ehliyet)', 'Learner\'s Permit': 'Driving course certificate',
        'Professional Engineer (PE)': 'Chamber of Engineers registration (TMMOB)', 'EMT (NREMT)': 'Emergency medical technician (ATT)', 'Paramedic (NRP)': 'Paramedic (two-year degree)', 'Pharmacist License (NAPLEX + MPJE)': 'Pharmacist\'s diploma registration',
      },
    },
    SHORT_CYCLE: 'Associate degree (ön lisans)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'B-class driving licence', 'Heavy goods vehicle licence (articulated)': 'CE-class driving licence', 'Heavy goods vehicle licence (rigid)': 'C-class driving licence', 'Bus & coach licence': 'D-class driving licence', 'Security licence': 'Private security ID card (özel güvenlik)', 'Construction site safety card': 'Occupational safety training certificate' },
    PROFESSIONAL_DEGREES: { jd: 'Faculty of Law (four years) + a year\'s bar traineeship', md: 'Doctor of Medicine (six years)' },
    UNDERGRAD_ENTRY: { jd: 4, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Apprenticeship at a vocational education centre (MESEM, çıraklık)', years: 4, pay: ppp(MIN_MONTH * 0.3 * 12), exam: 'journeyman and master certificates (kalfalık, ustalık)' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Work and Holiday visa (Australia–Türkiye)', odds: 0.5, years: 1, fee: 150, once: true, partners: { AU: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Work permit (Ministry of Labour)', odds: 0.6, years: 1, degree: true, fee: 300 },
        transfer: { name: 'Work permit (intra-company)', odds: 0.75, years: 1, fee: 300 },
        student: { name: 'Student residence permit', odds: 0.85, years: 4, postStudy: 0, fee: 50 },
        family: { name: 'Family residence permit (spouse of a Turkish citizen)', odds: 0.85, years: 2, fee: 100 },
        retiree: null,
      },
      pr: { name: 'Long-term residence permit (uzun dönem ikamet)', years: 8, fee: 200 },
      nat: { years: 5, married: 3, needsPR: false, fromArrival: true, prMin: 0, fee: 200 },
      dualIn: true, dualOut: true, birthright: false, prLapse: 1,
      intlTuition: { mult: 2 },
    },
    ASYLUM: { name: 'International protection (conditional refugee status; temporary protection for Syrians)', odds: 0.4, decision: 2, workAfter: 0.5, prYears: 0, support: 0 },
    LICENCE_EXCHANGE: [],
    PEERS: [],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'Birth registration at a Turkish consulate', fee: 0, deadline: true },
    PARENT_VISAS: { name: 'Family residence permit (parent)', needs: 'resident', odds: 0.6, wait: 1, fee: 100 },
    DIASPORA: { share: 0.05, from: [['SY', 5], ['AF', 1], ['IR', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      lower: { name: 'Grand National Assembly of Türkiye (TBMM)', seats: 600, presiding: 'Speaker of the Grand National Assembly', office: 'tr_mp' },
      exec: 'President of Türkiye', execOffice: 'tr_president', veto: true,
    },
    PARTY_NAMES: { labor: 'Republican People\'s Party (CHP)', business: 'Justice and Development Party (AKP)' },
    CORPORATE_RATE: 0.25,
    HEALTH_SYSTEMS: { wait: 2, waitName: 'a hospital appointment through MHRS', private: { name: 'Private health insurance (özel sağlık sigortası)', premium: ppp(40000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons'], association: [] },
    AGENCIES: only({
      fbi: { name: 'Anti-Smuggling and Organised Crime Department (KOM, Emniyet)', employers: ['KOM — Ankara headquarters', 'KOM — Istanbul branch'], titles: { trainee: 'Polis Memuru (trainee)', agent: 'Polis Memuru (investigator)', senior: 'Başpolis Memuru', bau: 'Criminal analyst', ssa: 'Komiser', asac: 'Başkomiser', sac_cmd1: 'Emniyet Amiri', sac_cmd2: '1st-degree Emniyet Müdürü', sac_cmd3: 'Deputy Director General of Security', sac: 'Head of the KOM Department' } },
      dea: { name: 'Narcotics Crimes Department (Narkotik, Emniyet)', employers: ['Narkotik — Istanbul', 'Narkotik — Van border'] },
      usss: { name: 'Presidential Protection Department (Cumhurbaşkanlığı Koruma)', employers: ['Presidential Complex, Ankara'] },
      borderPatrol: { name: 'Presidency of Migration Management and the border police', employers: ['Istanbul Airport border gate', 'Kapıkule border gate (Edirne)'] },
      federalPrisons: { name: 'General Directorate of Prisons and Detention Houses (Ministry of Justice)', employers: ['Silivri prisons campus', 'Sincan prisons, Ankara'] },
      postal: { name: 'PTT (Turkish Post)', employers: ['PTT — Istanbul regional directorate'] },
      benefitsClaims: { name: 'Social Security Institution (SGK)', employers: ['SGK — provincial directorate'] },
      caseOfficer: { name: 'National Intelligence Organisation (MİT)', employers: ['MİT — Ankara headquarters'] },
      intelligence: { name: 'National Intelligence Organisation (MİT)', employers: ['MİT — Ankara headquarters'] },
      gendarmerie: { name: 'Jandarma (Gendarmerie General Command)', employers: ['Jandarma Bölge Komutanlığı', 'İl Jandarma Komutanlığı'], titles: { gendarme: 'Jandarma Er', corporal: 'Onbaşı', sergeant: 'Astsubay Çavuş', adjutant: 'Astsubay Kıdemli Başçavuş', lieutenant: 'Teğmen', captain: 'Yüzbaşı', major: 'Binbaşı', ltColonel: 'Yarbay', colonel: 'Albay', general: 'Orgeneral' } },
      meteorology: { name: 'Turkish State Meteorological Service (MGM)', employers: ['MGM — Ankara'] },
      regulatory: { name: 'Financial Regulation (Capital Markets Board · BDDK · Central Bank of the Republic of Türkiye)', employers: ['Capital Markets Board (SPK)', 'Banking Regulation and Supervision Agency (BDDK)'] },
      foreignService: { name: 'Ministry of Foreign Affairs (Dışişleri)', employers: ['Ministry of Foreign Affairs — Ankara'] },
      parkService: { name: 'General Directorate of Nature Conservation and National Parks', employers: ['Göreme Historical National Park', 'Köprülü Kanyon National Park'] },
      airTrafficControl: { name: 'State Airports Authority (DHMİ)', employers: ['Ankara Area Control Centre', 'Istanbul Approach'] },
      nationalLab: { name: 'TÜBİTAK (Scientific and Technological Research Council)', employers: ['TÜBİTAK Marmara Research Centre, Gebze'] },
      oig: { name: 'Turkish Court of Accounts (Sayıştay)', employers: ['Sayıştay — Ankara'] },
    }),
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, corrections: null,
      education: { name: 'Ministry of National Education (MEB)', employer: (c) => `${town(c)} Directorate of National Education — public school`, titles: { sub: 'Paid substitute teacher (ücretli öğretmen)', teacher: 'Teacher (öğretmen)', senior: 'Expert Teacher (uzman öğretmen)', coach: 'Guidance teacher (rehber öğretmen)', specialist: 'Head of department (zümre başkanı)', chair: 'Head Teacher (başöğretmen)', ap: 'Deputy Principal (müdür yardımcısı)', principal: 'Principal (okul müdürü)', director: 'District Director of National Education', assistantSuper: 'Deputy Provincial Director', ...cmd('superintendent', ['Provincial Director of National Education'], 'Deputy Minister of National Education') } },
      municipalAdmin: { name: 'Municipality (belediye)', employer: (c) => `${town(c)} Municipality`, titles: { clerk: 'Civil servant (memur)', deputyClerk: 'Section chief (şef)', cityClerk: 'Director of Clerical Affairs (yazı işleri müdürü)', analyst: 'Specialist (uzman)', seniorAnalyst: 'Financial services specialist', financeDirector: 'Director of Financial Services', manager: 'Head of department (daire başkanı)', acm: 'Deputy Secretary-General', ...cmd('cityManager', ['Secretary-General (genel sekreter)'], 'Secretary-General of the Metropolitan Municipality') } },
      police: {
        name: 'General Directorate of Security (Emniyet)', employer: (c) => `${town(c)} Provincial Police Directorate — district police station`,
        titles: { recruit: 'Police candidate (POMEM)', officer: 'Polis Memuru', senior: 'Kıdemli Polis Memuru', detective: 'Polis Memuru (criminal investigation)', seniorDetective: 'Başpolis Memuru (criminal investigation)', detSergeant: 'Komiser Yardımcısı (investigation team)', detLieutenant: 'Komiser (homicide bureau)', detCaptain: 'Başkomiser (bureau chief)', sergeant: 'Komiser Yardımcısı', lieutenant: 'Komiser', captain: 'Başkomiser', deputyChief: 'Emniyet Amiri', ...cmd('chief', ['4th-degree Emniyet Müdürü (district police chief)', '1st-degree Emniyet Müdürü (Provincial Police Director)', 'Deputy Director General of Security'], 'Director General of Security') },
      },
      fire: {
        name: 'Municipal fire brigade (itfaiye)', employer: (c) => `${town(c)} Municipality Fire Department (itfaiye)`,
        titles: { recruit: 'Firefighter candidate', firefighter: 'İtfaiye Eri (Firefighter)', engineer: 'Fire engine driver', inspector: 'Fire prevention inspector', investigator: 'Fire investigator (expert)', lieutenant: 'İtfaiye Çavuşu (crew chief)', captain: 'İtfaiye Amiri (station chief)', battalion: 'Grup Amiri (group chief)', deputyChief: 'Deputy Head of the Fire Department', ...cmd('chief', ['Head of the Fire Department (itfaiye daire başkanı)'], 'Head of the Fire Department, Istanbul Metropolitan Municipality') },
      },
      ems: {
        name: '112 Emergency Health Services (Ministry of Health)', employer: (c) => `${town(c)} 112 ambulance station`,
        titles: { emt: 'Emergency medical technician (ATT)', paramedic: 'Paramedic', criticalCare: 'Emergency physician', flight: 'Air ambulance paramedic', fto: 'Trainer', supervisor: 'Station chief', captain: 'Head of the 112 command centre', deputy: 'Deputy Head of Ambulance Services', ...cmd('chief', ['Head of Provincial Ambulance Services'], 'Provincial Director of Health') },
      },
      dispatch: { name: '112 Emergency Call Centre (Ministry of Interior)', employer: (c) => `${town(c)} 112 Emergency Call Centre`, titles: { trainee: 'Call taker (trainee)', telecommunicator: 'Call taker', senior: 'Senior call taker', training: 'Trainer', supervisor: 'Shift supervisor', ...cmd('director', ['Director of the 112 centre'], 'Head of 112 Emergency Call Services') } },
      prosecution: { name: 'Chief Public Prosecutor\'s Office (Cumhuriyet Başsavcılığı)', employer: (c) => `${town(c)} Chief Public Prosecutor's Office`, titles: { clerk: 'Court clerk (zabıt kâtibi)', ada: 'Prosecutor (Cumhuriyet savcısı)', senior: 'Senior prosecutor (birinci sınıf)', trial: 'Deputy Chief Public Prosecutor', chiefDeputy: 'Chief Public Prosecutor', ...cmd('first', ['Prosecutor of the Court of Cassation'], 'Chief Public Prosecutor of the Court of Cassation') } },
    }),
    NATIONAL_SERVICES: ['police'],
    POLICE_UNITS: { k9: 'Police dog unit (narkotik köpek)', swat: 'Special Operations (Özel Harekât)', traffic: 'Traffic police (trafik)', narcotics: 'Narcotics Crimes Department', gang: 'Anti-Smuggling and Organised Crime (KOM)', negotiator: 'Negotiation team', sro: 'Community policing (toplum destekli polislik)', instructor: 'the Police Academy', ia: 'Inspection Board (Teftiş Kurulu)', protection: 'Protection department (koruma)' },
    POLICE_BUREAUS: { homicide: 'Homicide bureau (cinayet büro)', svu: 'Juvenile and domestic violence bureau', property: 'Public order (asayiş) — theft', robbery: 'Public order (asayiş) — robbery', cyber: 'Cybercrime Department (siber)' },
    VOLUNTEER_MEDAL: 'AFAD volunteer certificate',

    /* The Turkish Armed Forces */
    FORCES: {
      pay: 0.35, exposure: 0.4,
      // Military Service Law 7179 (2019): six months for men between 20 and 41 (twelve as a reserve officer, or by choice),
      // or bedelli askerlik — a payment and a month's basic training. Students defer until they graduate.
      conscription: { kind: 'universal', age: 20, months: 6, genders: ['male'], branches: ['army'], name: 'Askerlik (military service)', text: 'Your call-up papers (sevk belgesi) have come: six months as a private, or twelve as a reserve officer if you graduated. Bedelli — paying instead — is open to those who can afford it.' },
      branches: {
        army: { name: 'Turkish Land Forces (Kara Kuvvetleri)', icon: '🇹🇷', motto: 'Peace at home, peace in the world', basic: 'basic training at a recruit training brigade', officerSchool: 'the Turkish Military Academy, Ankara', enlisted: ENLISTED, officer: OFFICERS },
        navy: { name: 'Turkish Naval Forces (Deniz Kuvvetleri)', icon: '⚓', motto: 'Peace at home, peace in the world', basic: 'naval recruit training, Karamürsel', officerSchool: 'the Turkish Naval Academy, Tuzla', enlisted: ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Turkish Air Force (Hava Kuvvetleri)', icon: '✈️', motto: 'The future is in the skies', basic: 'air force recruit training, İzmir', officerSchool: 'the Turkish Air Force Academy, Istanbul', enlisted: ENLISTED, officer: OFFICERS },
        guard: { name: 'Turkish Armed Forces reserve (yedek)', icon: '🛡️', motto: 'Peace at home, peace in the world', basic: 'reserve refresher training', officerSchool: 'the reserve officer course (yedek subay)', enlisted: ENLISTED, officer: OFFICERS },
      },
      bases: {
        army: [['ankara', 'Land Forces Command, Ankara'], ['istanbul', '1st Army, Selimiye Barracks'], ['izmir', 'Aegean Army, İzmir'], ['erzurum', '3rd Army area, Erzurum garrison'], ['diyarbakir', '7th Corps, Diyarbakır'], ['van', 'Van border brigade']],
        // Approximation: the Gölcük (Kocaeli) and Foça (İzmir) bases are placed in the nearest city here.
        navy: [['istanbul', 'Northern Sea Area / Gölcük naval base'], ['izmir', 'Southern Sea Area, Foça'], ['antalya', 'Aksaz naval base (Southern Sea Area)']],
        airforce: [['incirlik', 'İncirlik Air Base (10th Tanker Base)'], ['konya', '3rd Main Jet Base, Konya'], ['diyarbakir', '8th Main Jet Base, Diyarbakır'], ['ankara', 'Akıncı / Etimesgut, Ankara']],
      },
      overseas: {
        army: [['Northern Cyprus', 'Cyprus Turkish Peace Forces', 1, false], ['Syria', 'operations in northern Syria', 2, false], ['Qatar', 'Qatar–Turkey Combined Joint Force', 1, false], ['Somalia', 'TURKSOM training base, Mogadishu', 1, false], ['Kosovo', 'KFOR', 1, false]],
        navy: [['Eastern Mediterranean', 'Mavi Vatan patrols', 1, false]],
        airforce: [['Northern Iraq', 'air operations against the PKK', 1, false]],
      },
    },
    MIL_SPECIAL: { drill: { names: 'Recruit training instructor' }, recruiter: { names: 'Military branch office (askerlik şubesi) officer' }, honorGuard: { names: 'Presidential Guard Regiment (Muhafız Alayı)', desc: 'State ceremonies at the Presidential Complex and Anıtkabir.' }, rotc: { names: 'Instructor, National Defence University' }, joint: { names: 'Staff officer, General Staff' }, fellow: { names: 'Fellow, Armed Forces College' }, commissioning: 'NCO-to-officer course', chiefs: { army: 'Commander of the Land Forces', navy: 'Commander of the Naval Forces', airforce: 'Commander of the Air Force' }, chairman: 'Chief of the General Staff' },
    PME: { enlisted: ['Corporal course', 'NCO vocational school (astsubay meslek yüksekokulu)', 'Senior NCO course', 'Başçavuş course', 'Senior enlisted course'], officer: ['Branch school (sınıf okulu)', 'Army War College (Harp Akademisi)', 'Armed Forces College (Silahlı Kuvvetler Akademisi)'] },
    QUALS: { airborne: 'Parachute course', rangerSchool: 'Commando course (komando), Eğirdir', jumpmaster: 'Jumpmaster course', pathfinder: 'Reconnaissance course', combatDiver: 'Underwater Offence (SAT) course', dli: 'Language course', instructor: 'Instructors\' course', sere: 'Mountain and winter warfare course', expertBadge: 'Commando badge' },
    SOF: {
      ranger: sf('Special Forces Command (the "Maroon Berets")', 'the ÖKK selection', 'Special Forces Command, Ankara', 'maroon beret', 'Counter-terror raids and cross-border operations.', ['a cross-border raid in northern Iraq']),
      seal: sf('Underwater Offence Command (SAT)', 'the SAT course', 'SAT Group Command, Foça', 'SAT badge', 'Naval commandos and combat divers.', ['a boarding in the Aegean']),
    },
    MIL_UNITS: { ground: ['1st Army', '2nd Army (Malatya)', '3rd Army (Erzincan)', 'Aegean Army', '66th Mechanised Infantry Brigade'], naval: ['TCG Anadolu (L-400)', 'TCG Gaziantep (F-490)', 'TCG Preveze (S-353)'], air: ['141st Squadron "Kurt" (F-16)', '181st Squadron "Pars" (F-16)', '221st Squadron "Esen" (A400M)'] },
    MIL_SUMMARY: 'a disciplinary penalty from your commander (Disciplinary Law of the Armed Forces)',
    SERVICE_TERMS: { maxYears: { enlisted: 30, officer: 35 }, ages: { enlisted: 56, officer: 60, flag: 65 }, join: { enlisted: [18, 27], officer: [17, 21] }, name: 'contract service (sözleşmeli er / astsubay)' },
    // Military courts were abolished by the 2017 constitutional amendment.
    MILITARY_JUSTICE: { code: 'the Military Penal Code (tried in civilian courts since 2017)', court: 'a civilian criminal court', prison: 'a civilian prison', counsel: 'a defence lawyer' },
    VETTING: { form: 'security investigation and archive check (güvenlik soruşturması)', publicTrust: 'Hizmete özel (restricted)', secret: 'Gizli (secret)', topSecret: 'Çok gizli (top secret)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'the Turkish Military Academy (Kara Harp Okulu)', navy: 'the Turkish Naval Academy (Deniz Harp Okulu)', airforce: 'the Turkish Air Force Academy (Hava Harp Okulu)' },
    THEATERS: [
      { id: 'pkk', name: 'operations against the PKK', adversary: 'the PKK', intensity: 1, home: 0.1, weight: 30, internal: true },
      { id: 'aegean', name: 'a clash with Greece in the Aegean', adversary: 'Greece', intensity: 2, home: 0.1, weight: 5 },
    ],
    WAR_START_CHANCE: 0.004,
    MEDALS: {
      moh: { name: 'Turkish Armed Forces Medal of Distinguished Courage and Self-Sacrifice', ribbon: R('#e30a17', '#ffffff', '#e30a17') }, serviceCross: { name: 'Medal of Honour (Şeref Madalyası)' }, silverStar: { name: 'War Medal (Harp Madalyası)' },
      dsm: { name: 'Turkish Armed Forces Distinguished Service Medal' }, legionOfMerit: { name: 'Turkish Armed Forces Medal of Merit (Liyakat Madalyası)' }, bronzeStar: { name: 'Certificate of bravery (cesaret belgesi)' },
      purpleHeart: { name: 'Veteran\'s status (gazilik)' }, msm: { name: 'Long service certificate' }, commendation: { name: 'Certificate of appreciation (takdirname)' }, achievement: { name: 'Certificate of merit (teşekkür belgesi)' },
      combatAction: null, goodConduct: { name: 'Good conduct certificate' }, humanitarian: null, expeditionary: { name: 'Overseas Operations Medal' }, ndsm: null,
    },
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'tsk', name: 'State Medal of Distinguished Service (Devlet Üstün Hizmet Madalyası)', min: 80, ribbon: R('#e30a17', '#ffffff', '#e30a17') },
        { id: 'republic', name: 'Order of the Republic (Cumhuriyet Nişanı)', min: 150, ribbon: R('#e30a17', '#ffffff', '#e30a17') },
        { id: 'state', name: 'Order of the State of the Republic of Türkiye (Devlet Nişanı)', min: 250, ribbon: R('#ffffff', '#e30a17', '#ffffff') },
      ],
    },
    PARDON: 'the President of Türkiye (for illness, disability or old age)',
    COMBAT_TEMPO: 0.25,
    MIL_PENSIONS: { name: 'Military pension (SGK, the former Emekli Sandığı)', rate: 0.025, cap: 0.75, vest: 15, immediate: { enlisted: 25, officer: 25 }, deferredAge: 60, lumpSum: 0.1 },
    DIRECT_ENTRY: {
      police: [{ id: 'paem', name: 'Police Academy cadetship (Polis Amirleri Eğitim Merkezi)', levelId: 'sergeant', education: 'bachelor', maxAge: 30, odds: 0.08, school: 'a year at the Police Academy\'s officer training centre (PAEM)' }],
    },
    BENCHES: {
      route: 'career', appointedBy: 'the Council of Judges and Prosecutors (HSK)', retire: 65,
      school: { name: 'the Justice Academy of Türkiye', exam: 'the judge and prosecutor candidacy examination', years: 1, maxAge: 35, practiceInstead: 0, stipend: 15000, minSmarts: 60 },
      ladder: [
        { id: 'first', name: 'Judge (Court of First Instance)', icon: '⚖️', salary: 30000, entry: true },
        { id: 'firstClass', name: 'Judge, first class (birinci sınıf hâkim)', icon: '🔨', salary: 40000, after: 10 },
        { id: 'appeal', name: 'Judge of a Regional Court of Appeal (istinaf)', icon: '📜', salary: 48000, after: 14 },
        { id: 'cassation', name: 'Member of the Court of Cassation (Yargıtay)', icon: '🏛️', salary: 60000, pick: 'nominated', minYears: 20, appointedBy: 'the Council of Judges and Prosecutors' },
      ],
    },
  },
};
