/**
 * Greece, built on France: a parliamentary republic (the Third Hellenic Republic, 1974) in the EU
 * (1981) and the euro (2001), with one national police (the Hellenic Police, ELAS, formed in 1984
 * from the Gendarmerie and the City Police), a national fire service, EKAV ambulances, the Areios
 * Pagos at the top of the courts, mixed jury courts for felonies, the e-EFKA pension, the ESY
 * health service, the Panhellenic exams, and twelve months' military service for men.
 *
 * Amounts are euros converted at about 2023 OECD PPP (€0.55 per US$), 2025 rates.
 * The history (Ottoman rule, the kingdom, the National Schism, Metaxas 1936–41, the occupation,
 * the civil war 1946–49, the Colonels 1967–74, the Metapolitefsi, the bailouts) lives in
 * world/Eras.js; the money of the day (the drachma to 2002) in data/currencies.js; the names
 * of the day (the Gendarmerie, the City Police, the KYP, IKA) in Eras.js RENAMES.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const EUR = 0.55;
const ppp = (local) => Math.round(local / EUR);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
const town = (c) => String(c).split(',')[0];
const region = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.004, salesTax: 0.24, rightToWork: false, cannabis: false, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: ppp(5.1), population: 'medium', disasters: { wildfire: 0.05, earthquake: 0.02 }, ...extra });
const city = (name, icon, type, state, col, market, size, population, fare) => ({ name, icon, type, state, col, market, locality: 0.16, transit: type === 'Rural' ? 4 : size === 'small' ? 20 : 60, fare: type === 'Rural' ? 0 : ppp(fare), walkable: type !== 'Rural', size, population });
const ARMY_ENLISTED = ['Stratiotis', 'Ypodekaneas', 'Dekaneas', 'Lochias', 'Epilochias', 'Archilochias', 'Anthypaspistis', 'Anthypaspistis (senior)', 'Anthypaspistis (chief)'];
const ARMY_OFFICERS = ['Anthypolochagos', 'Ypolochagos', 'Lochagos', 'Tagmatarchis', 'Antisyntagmatarchis', 'Syntagmatarchis', 'Taxiarchos', 'Ypostratigos', 'Antistratigos', 'Stratigos'];
const NAVY_ENLISTED = ['Naftis', 'Diopos', 'Kelefstis (third class)', 'Kelefstis', 'Archikelefstis', 'Anthypaspistis', 'Anthypaspistis (senior)', 'Anthypaspistis (chief)', 'Anthypaspistis (fleet)'];
const NAVY_OFFICERS = ['Simaioforos', 'Anthypoploiarchos', 'Ypoploiarchos', 'Plotarchis', 'Antiploiarchos', 'Ploiarchos', 'Archiploiarchos', 'Yponavarchos', 'Antinavarchos', 'Navarchos'];
// Approximation: the Air Force's NCO grades are given with the Army's warrant ranks above them.
const AIR_ENLISTED = ['Sminitis', 'Yposminias', 'Sminias', 'Episminias', 'Archisminias', 'Anthypaspistis', 'Anthypaspistis (senior)', 'Anthypaspistis (chief)', 'Anthypaspistis (air staff)'];
const AIR_OFFICERS = ['Anthyposminagos', 'Yposminagos', 'Sminagos', 'Episminagos', 'Antisminarchos', 'Sminarchos', 'Taxiarchos', 'Ypopterarchos', 'Antipterarchos', 'Pterarchos'];
/** The two big cities have general police directorates; elsewhere a regional directorate. */
const policeHq = (c) => (['Athens', 'Piraeus'].includes(town(c)) ? 'Attica General Police Directorate (GADA)' : town(c) === 'Thessaloniki' ? 'Thessaloniki General Police Directorate' : `Police Directorate of ${town(c)}`);

export const GR = {
  id: 'GR',
  basedOn: 'FR',
  groups: ['EU', 'RICH_SYSTEMS'],
  agreements: ['US', 'CA', 'AU', 'NZ', 'AR', 'BR', 'CL', 'UY', 'VE', 'ZA'],
  licenceExchange: ['US', 'CA', 'AU', 'JP', 'KR'],
  peers: [],
  religion: { orthodoxChristian: 88, sunni: 4, catholic: 1, none: 7 },
  farm: { price: 15000, unit: 'ha', plots: [1, 2, 5, 10, 20], prod: 0.7, grass: 0.8, drought: 1.3, flood: 0.8, crops: ['orchard', 'vineyard', 'wheat', 'vegetables', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Greece',
    flag: '🇬🇷',
    demonym: 'Greek',
    capital: 'Athens',
    emergency: '112 / 100',
    currency: { code: 'EUR', symbol: '€', perUsd: EUR },
    languages: ['Greek'],
    retirementAge: 67,
    informality: 0.22,
    tax: {
      // 2025 scale: 9% to €10,000, 22%, 28%, 36% and 44% above €40,000; the €777 tax credit works as an allowance.
      allowance: ppp(8636),
      brackets: [[ppp(10000), 0.09], [ppp(10000), 0.22], [ppp(10000), 0.28], [ppp(10000), 0.36], [Infinity, 0.44]],
      // Employee e-EFKA contributions 13.37%, up to the insurable ceiling (about €7,570 a month, fourteen pays).
      contributions: [{ name: 'e-EFKA (pension and health)', rate: 0.1337, from: 0, to: ppp(106000) }],
      label: 'AADE (Independent Authority for Public Revenue)',
    },
    // The national pension (about €420 a month after twenty years) plus a contributory part; 67, or 62 with forty years.
    pension: { kind: 'cpp', name: 'Old-age pension (e-EFKA)', years: 40, cap: ppp(106000), replace: 0.5, flat: ppp(5880), ages: [67, 67] },
    health: { name: 'the National Health System (ESY / EOPYY)', short: 'the ESY', deductible: 0, coinsurance: 0.25, oopMax: ppp(2000) },
    // The means-tested child benefit (OPEKA), from €70 a month for the first child.
    childBenefit: { amount: ppp(840), phaseOutFrom: ppp(15000), name: 'Epidoma paidiou (OPEKA)' },
    terms: {
      'Federal government': 'the Government', 'National government': 'the Government', 'State government': 'the Region', 'Regional council': 'the Regional Council',
      'Federal income tax': 'income tax (AADE)', 'State income tax': 'income tax (AADE)', 'Social Security': 'e-EFKA pension', '401(k)': 'occupational pension fund (TEA)',
      IRS: 'AADE', DGFiP: 'AADE', Medicaid: 'the ESY', Medicare: 'EOPYY', 'Assurance Maladie': 'EOPYY', 'GI Bill': 'veterans\' training support',
      'Impôt sur le revenu': 'income tax (AADE)', 'retraite (CNAV)': 'e-EFKA pension', 'PER collectif': 'occupational pension fund (TEA)', baccalauréat: 'Panhellenic exams', lycée: 'lykeio', Lycée: 'Lykeio',
      'high school': 'lykeio', 'High School': 'Lykeio',
    },
    names: {
      male: ['Georgios', 'Konstantinos', 'Ioannis', 'Dimitrios', 'Nikolaos', 'Panagiotis', 'Christos', 'Vasileios', 'Athanasios', 'Michail', 'Evangelos', 'Spyridon', 'Emmanouil', 'Stavros', 'Theodoros', 'Alexandros'],
      female: ['Maria', 'Eleni', 'Aikaterini', 'Vasiliki', 'Sofia', 'Angeliki', 'Georgia', 'Dimitra', 'Konstantina', 'Paraskevi', 'Anastasia', 'Christina', 'Eirini', 'Panagiota', 'Despoina', 'Evangelia'],
      last: ['Papadopoulos', 'Papageorgiou', 'Oikonomou', 'Georgiou', 'Nikolaidis', 'Karagiannis', 'Vlachos', 'Angelopoulos', 'Pappas', 'Dimitriou', 'Makris', 'Antoniou', 'Ioannou', 'Konstantinidis', 'Papadakis', 'Alexiou'],
    },
    provinces: {
      'GR-I': region('Attica', { population: 'enterprise', disasters: { wildfire: 0.06, earthquake: 0.02, flood: 0.02 } }),
      'GR-B': region('Central Macedonia', { population: 'large', disasters: { wildfire: 0.03, earthquake: 0.02 } }),
      'GR-M': region('Crete', { disasters: { wildfire: 0.03, earthquake: 0.03 } }),
      'GR-F': region('Ionian Islands', { population: 'small', disasters: { earthquake: 0.04, wildfire: 0.03 } }),
      'GR-G': region('Western Greece', { disasters: { wildfire: 0.05, earthquake: 0.03 } }),
      'GR-E': region('Thessaly', { disasters: { flood: 0.05, earthquake: 0.02 } }),
      'GR-A': region('Eastern Macedonia and Thrace', { disasters: { wildfire: 0.05, flood: 0.03 } }),
    },
    cities: {
      athensgr: city('Athens', '🏛️', 'Capital region', 'GR-I', 0.85, 0.8, 'enterprise', [640000, 3150000], 30),
      piraeus: city('Piraeus', '🚢', 'Coastal metro', 'GR-I', 0.85, 0.8, 'medium', [170000, 3150000], 30),
      thessaloniki: city('Thessaloniki', '🌊', 'Major metro', 'GR-B', 0.8, 0.72, 'large', [320000, 1000000], 30),
      patras: city('Patras', '⛵', 'Coastal metro', 'GR-G', 0.75, 0.65, 'medium', [215000, 215000], 25),
      heraklion: city('Heraklion, Crete', '🏺', 'Mid-size city', 'GR-M', 0.8, 0.7, 'medium', [180000, 210000], 20),
      larissa: city('Larissa', '🌾', 'Mid-size city', 'GR-E', 0.7, 0.6, 'medium', [150000, 150000], 15),
      alexandroupoli: city('Alexandroupoli, Evros', '🪖', 'Small town', 'GR-A', 0.7, 0.58, 'small', [72000, 72000], 10),
      corfu: city('Corfu', '🏝️', 'Small town', 'GR-F', 0.85, 0.7, 'small', [32000, 100000], 10),
    },
    hometowns: ['athensgr', 'athensgr', 'athensgr', 'athensgr', 'piraeus', 'thessaloniki', 'thessaloniki', 'patras', 'heraklion', 'larissa', 'alexandroupoli', 'corfu'],
    population: { 'GR-I': 3.8e6, 'GR-B': 1.8e6, 'GR-M': 0.62e6, 'GR-F': 0.2e6, 'GR-G': 0.65e6, 'GR-E': 0.69e6, 'GR-A': 0.56e6 },
  },
  // The President of the Hellenic Republic (gr_president) is chosen by Parliament (politics/NationalOffices.js).
  offices: {
    gr_mpa: { country: 'GR', name: 'Regional councillor (Periferiakos Symvoulos)', icon: '🏛️', level: 3, term: 5, termLimit: 0, salary: ppp(12000), minAge: 18, residency: 0, cost: ppp(15000), fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    gr_governor: { country: 'GR', name: 'Regional Governor (Periferiarchis)', icon: '⭐', level: 4, term: 5, termLimit: 0, salary: ppp(80000), minAge: 21, residency: 0, cost: ppp(250000), requires: [], fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    gr_mp: { country: 'GR', name: 'Member of the Hellenic Parliament (Vouleftis)', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: ppp(90000), minAge: 25, residency: 0, cost: ppp(120000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    gr_pm: { country: 'GR', name: 'Prime Minister of Greece', icon: '🇬🇷', level: 5, term: 4, termLimit: 0, salary: ppp(150000), minAge: 25, residency: 0, cost: ppp(2000000), requires: ['gr_mp'], leader: true, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // Felonies go before mixed jury courts (three judges and four jurors); everything else before judges alone.
    JUSTICE: { trial: 'jury', juror: 'service as an enorkos (juror) on a mixed jury court', jurorPay: ppp(30), sentence: 0.8, jail: (c) => (['Athens', 'Piraeus'].includes(town(c)) ? 'Korydallos Prison' : `holding cells of the ${policeHq(c)}`), prison: 'a Greek prison (Korydallos, Diavata, Malandrino)', legalAid: 'a court-appointed lawyer (legal aid, Law 3226/2004)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Personal bankruptcy (Law 4738/2020, a fresh start after three years)', wait: 3 }, plan: { name: 'Out-of-court debt settlement (Law 4738/2020)', years: 20, wait: 2 }, homestead: 0, wildcard: ppp(5000), creditYears: 5 },
    // Category A heirs (spouse, children): the first €150,000 is free, then 1%, 5% and 10%.
    INHERITANCE: { name: 'Inheritance tax (category A)', perHeir: true, exemption: ppp(150000), brackets: [[ppp(150000), 0.01], [ppp(300000), 0.05], [Infinity, 0.1]] },
    UNEMPLOYMENT: { name: 'Unemployment benefit (DYPA)', flat: ppp(6500), years: 1 },
    // Approximation: dismissal compensation rises with service to twelve months' pay after sixteen years.
    SEVERANCE: { perYear: 0.08 },
    DISABILITY: { name: 'Disability pension (e-EFKA, KEPA certification)', rate: 0.5, floor: ppp(5000), cap: ppp(30000), minYears: 4.5, odds: 0.8 },
    SELF_EMPLOYED: { name: 'e-EFKA contributions for the self-employed (by class)', rate: 0.25, cap: ppp(30000) },
    CREDIT: { name: 'Tiresias record', registry: true },
    SMALL_BIZ_LOAN: 'a Hellenic Development Bank (HDB) guaranteed loan',
    VETERANS: { orgs: ['Union of Retired Officers of the Army', 'Panhellenic Federation of Reservists'], care: 'the 401 General Military Hospital of Athens' },
    STOCK_INDEX: 'Athens Stock Exchange General Index',
    MORTGAGES: {
      closing: 0.05, stress: 0.02,
      products: {
        variable: { name: 'Variable-rate mortgage (Euribor + margin)', years: 30, rateAdj: -0.01, minDown: 0.2, minScore: 600, maxDti: 0.35, arm: true, reset: 1 },
        spiti: { name: 'Spiti mou II (subsidised mortgage for young buyers)', years: 30, rateAdj: -0.03, minDown: 0.1, minScore: 550, maxDti: 0.35 },
      },
    },
    UNIONS: { police: 'POASY (Panhellenic Federation of Police Officers\' Unions)', fire: 'POEYPS (Federation of Fire Service Employees)', ems: 'POEDIN', health: 'POEDIN (hospital workers)', education: 'OLME (secondary teachers)', public: 'ADEDY', prisons: 'Federation of Prison Officers', transport: 'GSEE (transport)', rail: 'Panhellenic Union of Train Drivers', aviation: 'Union of Civil Aviation Cabin Crew', pilots: 'Hellenic Airline Pilots Association', trades: 'Federation of Construction Workers', industry: 'GSEE', retail: 'Federation of Private Employees (OIYE)', hospitality: 'Federation of Food and Tourism Workers', services: 'GSEE', media: 'ESIEA (Journalists\' Union of Athens)', tech: null, arts: 'Hellenic Actors\' Union', postal: 'Federation of ELTA Employees' },
    CADETS: { jrotc: null, seaCadets: 'Sea Scouts of Greece' },
    FOREIGN_SERVICE_EXAM: 'the Diplomatic Academy entrance competition (Ministry of Foreign Affairs)',
    PROSECUTORS: ['Public Prosecutor\'s Office (Eisaggelia)', 'Legal aid (court-appointed counsel)', 'Social Services of the Prisons'],
    VOLUNTEER_SERVICES: { fire: 'volunteer firefighters (Ethelontes Pyrosvestes)', police: null, sar: 'EOD (Hellenic Rescue Team)', ambulance: 'Hellenic Red Cross ambulance volunteers', wildland: 'Volunteer forest fire-watch groups', auxiliary: null, cap: null, cert: 'Civil Protection volunteer groups', redcross: 'Hellenic Red Cross', skiPatrol: null, mrc: null },
    VOLUNTEER_RANKS: { fire: ['Volunteer firefighter (trainee)', 'Volunteer firefighter', 'Senior volunteer firefighter', 'Driver', 'Team leader', 'Station chief', 'Head of the volunteer station'] },
    VOLUNTEER_PARENTS: { fire: { name: 'the {area} volunteer fire station (Hellenic Fire Service)', level: 'national', funds: 0.7, grant: 'equipment from the Hellenic Fire Service' } },
    VOLUNTEER_MEDAL: 'Commendation of the Hellenic Fire Service',
    NATIONAL_SERVICE: { overseas: 'European Solidarity Corps', domestic: null },
    ACCOUNTS: { dc: 'Occupational pension fund (TEA)', roth: { name: 'Mutual funds (AEDAK)', limit: ppp(60000) }, traditional: { name: 'Group pension insurance', limit: ppp(1500), share: 0.2 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'Panhellenic examinations (Panellinies)', prep: { name: 'a frontistirio (cram school)', cost: ppp(3500) }, weight: 0.95 },
    AVIATION_AUTHORITY: 'Hellenic Civil Aviation Authority',
    COUNTY: 'Regional unit',
    LONG_TERM_CARE: { name: 'family care (KAPI day centres and Help at Home)', covers: 0.15, safetyNet: 'the municipality\'s Help at Home programme' },
    WORKPLACE: { equality: 'the Labour Inspectorate (SEPE)', reservist: 'job protection for reservists called up', labourBoard: 'the Single Court of First Instance (labour disputes)' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'TETRA radio', 'Patrol sedan': 'Patrol car (Hyundai i30)', 'Police SUV': 'Patrol 4×4 (Toyota Land Cruiser)', 'Pumper engine': 'Fire engine', '100-ft aerial ladder truck': 'Aerial ladder',
      HMMWV: 'HMMWV', JLTV: 'M-ATV', 'M2 Bradley': 'BMP-1A1 / Leonidas', Stryker: 'M113', 'M1A2 Abrams': 'Leopard 2A6 HEL', 'F-16': 'F-16 Viper', 'F-35A': 'Rafale', 'C-130J': 'C-130H Hercules', 'MH-60R Seahawk': 'S-70B Aegean Hawk', 'F/A-18E/F Super Hornet': 'Mirage 2000-5', 'AAV-7 amphibious assault vehicle': 'Zubr hovercraft', 'MV-22 Osprey': 'CH-47 Chinook',
    },
    LOCAL_ENTITIES: { sole: 'Atomiki epicheirisi (sole trader)', llc: 'IKE (private company)', ccorp: 'AE (société anonyme)' },
    PRIVATE_TITLES: { 'Chief Executive Officer': 'Chief Executive (Dieythynon Symvoulos)' },

    /* Schools and credentials */
    EDUCATION: {
      // Public universities charge no fees; non-state universities were allowed from 2024.
      tuition: { community: 0, technical: 0, online: ppp(1300), state: 0, private: ppp(9000), elite: 0 },
      schools: { community: 'Institute of Vocational Training (IEK)', technical: 'University of West Attica', online: 'Hellenic Open University', state: 'National and Kapodistrian University of Athens', private: 'American College of Greece (Deree)', elite: 'National Technical University of Athens', academy: 'Hellenic Army Academy (Evelpidon)' },
      words: { 'High School': 'Lykeio', 'high-school diploma': 'apolytirio lykeiou', 'high school': 'lykeio', GED: 'second-chance school (Scholeio Defteris Efkairias)' },
      licenses: {
        'State Bar License': 'Admission to the Bar (after the traineeship and the bar exam)', 'Medical License (MD)': 'Licence to practise medicine (Iatrikos Syllogos)', 'Board Certification': 'Specialty title (after the waiting list and training)', 'Certified Public Accountant (CPA)': 'Certified auditor (SOEL)',
        'Peace Officer (POST Basic Academy)': 'Hellenic Police Academy (School of Constables)', 'Registered Nurse (RN)': 'Registered nurse (ENE)', 'Commercial Driver License (Class A)': 'Driving licence category CE', 'Commercial Driver License (Class B)': 'Driving licence category C',
        'Driver\'s License (Class D)': 'Driving licence category B', 'Learner\'s Permit': 'driving school learner permit', 'Professional Engineer (PE)': 'Licence of the Technical Chamber of Greece (TEE)', 'EMT (NREMT)': 'Rescuer-ambulance crew (EKAV)', 'Paramedic (NRP)': 'Diasostis (EKAV)', 'Pharmacist License (NAPLEX + MPJE)': 'Licence to practise pharmacy',
      },
    },
    SHORT_CYCLE: 'IEK diploma',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Category B licence', 'Heavy goods vehicle licence (articulated)': 'Category CE licence', 'Heavy goods vehicle licence (rigid)': 'Category C licence', 'Bus & coach licence': 'Category D licence', 'Security licence': 'Private security licence (Hellenic Police)', 'Construction site safety card': 'Construction safety training' },
    PROFESSIONAL_DEGREES: { jd: 'Law degree (four years) + eighteen months\' traineeship + bar exam', md: 'Medicine (six years)' },
    UNDERGRAD_ENTRY: { jd: 4, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'DYPA apprenticeship schools (EPAS)', years: 2, pay: ppp(4000), exam: 'vocational certificate' },
    PROFESSION_TITLES: {
      medical: { resident: 'Eidikevomenos (doctor in specialty training)', chiefResident: 'Senior trainee', attending: 'Epimelitis B (consultant)', senior: 'Epimelitis A', renowned: 'Professor of medicine', head: 'Director of the clinic', chief: 'Medical director' },
      law: { clerk: 'Askoumenos dikigoros (trainee lawyer)', associate: 'Dikigoros (lawyer)', senior: 'Senior associate', counsel: 'Of counsel', partner: 'Partner', seniorPartner: 'Senior partner', managingPartner: 'Managing partner' },
      university: { adjunct: 'Didaskon (adjunct teaching staff)', assistant: 'Lektoras (lecturer)', associate: 'Anaplirotis Kathigitis (associate professor)', professor: 'Kathigitis (professor)', distinguished: 'Omotimos Kathigitis (emeritus)', chair: 'Proedros Tmimatos (head of department)', dean: 'Kosmitoras (dean)', provost: 'Antiprytanis (vice-rector)', president: 'Prytanis (rector)' },
    },
    // After the degree, a place on the waiting list for a specialty (the wait can run to years); rural service was once compulsory.
    MEDICAL_SYSTEMS: { foundation: 1, foundationTitle: 'Agrotikos iatros (rural doctor, on the specialty waiting list)', allocation: { name: 'the specialty waiting list (seniority)', kind: 'queue', comp: 0.6 }, training: 1.2 },
    LAW_SYSTEMS: { split: false, silk: null, training: 'eighteen months as a trainee lawyer and the bar exam' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Working holiday visa', odds: 0.9, years: 1, fee: 75, once: true, partners: { AU: 30, CA: 35 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'National visa (D) for dependent work', odds: 0.5, years: 2, degree: false, fee: 75 },
        transfer: { name: 'Residence permit for intra-corporate transferees', odds: 0.85, years: 3, fee: 75 },
        student: { name: 'National visa for studies', odds: 0.85, years: 4, postStudy: 0, fee: 75 },
        family: { name: 'Residence card of a family member of a Greek citizen', odds: 0.85, years: 5, fee: 16 },
        retiree: { name: 'Residence permit for financially independent persons', odds: 0.85, amount: ppp(42000), minAge: 18, years: 3, fee: 75 },
      },
      pr: { name: 'Long-term resident permit', years: 5, fee: 150 },
      // Seven years' residence and the naturalisation exam (PEGP); three for a Greek's spouse with a child.
      nat: { years: 7, married: 3, needsPR: false, fromArrival: true, prMin: 0, fee: 550 },
      dualIn: true, dualOut: true, birthright: false, prLapse: 1,
      intlTuition: { mult: 1, floor: ppp(1500) },
    },
    ASYLUM: { name: 'Application for international protection (Asylum Service)', odds: 0.4, decision: 1, workAfter: 0.5, prYears: 0, support: ppp(1800), temporary: 'Temporary protection (Ukrainians)' },
    LICENCE_EXCHANGE: ['US', 'CA', 'AU', 'JP', 'KR'],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'registration at the special registry office (Athens) via a consulate', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Family reunification permit (parent)', needs: 'resident', odds: 0.3, wait: 2, fee: 75 },
    DIASPORA: { share: 0.1, from: [['AL', 6], ['BG', 1], ['GE', 1], ['PK', 1], ['RO', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `Regional Council of ${p}`, seats: 51, presiding: 'President of the Regional Council', office: 'gr_mpa', exec: 'Regional Governor', execOffice: 'gr_governor', veto: false },
      lower: { name: 'Hellenic Parliament (Vouli ton Ellinon)', seats: 300, presiding: 'Speaker of the Hellenic Parliament', office: 'gr_mp' },
      exec: 'Prime Minister of Greece', execOffice: 'gr_pm', veto: false,
    },
    PARTY_NAMES: { labor: 'PASOK – Movement for Change / SYRIZA', business: 'New Democracy' },
    CORPORATE_RATE: 0.22,
    HEALTH_SYSTEMS: { wait: 8, waitName: 'surgery waiting list (and the fakelaki, the envelope)', private: { name: 'Private health insurance (Interamerican, NN)', premium: ppp(900), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['military'], association: ['police'] },
    AGENCIES: {
      fbi: { name: 'Hellenic Police — Criminal Investigations (Asfaleia)', employers: ['Attica Security Directorate (Asfaleia Attikis)', 'Thessaloniki Security Directorate'], titles: { trainee: 'Police cadet (Hellenic Police Academy)', agent: 'Astyfylakas (Asfaleia)', senior: 'Archifylakas (Asfaleia)', bau: 'Criminal analyst (Forensic Science Division)', ssa: 'Ypastynomos A', asac: 'Astynomos A', sac_cmd1: 'Astynomikos Diefthyntis', sac_cmd2: 'Taxiarchos', sac_cmd3: 'Ypostratigos', sac: 'Director of the Security Directorate' } },
      usss: { name: 'Hellenic Police — Directorate for the Protection of Prominent Persons', employers: ['Maximos Mansion protection detail'] },
      dea: { name: 'SDOE / Hellenic Police Drugs Squad', employers: ['Drugs Squad — Attica'] },
      borderPatrol: { name: 'Hellenic Coast Guard / Hellenic Police border units', employers: ['Hellenic Coast Guard — Piraeus', 'Border guards — Evros'] },
      tsa: { name: 'Athens International Airport security (Hellenic Police)', employers: ['Athens International Airport Eleftherios Venizelos'] },
      federalPrisons: { name: 'General Secretariat for Crime Policy (prisons)', employers: ['Korydallos Prison', 'Diavata Prison (Thessaloniki)', 'Malandrino Prison'] },
      postal: { name: 'ELTA (Hellenic Post)', employers: ['ELTA — post office'] },
      benefitsClaims: { name: 'e-EFKA / DYPA', employers: ['e-EFKA — local branch', 'DYPA — employment office'] },
      caseOfficer: { name: 'National Intelligence Service (EYP)', employers: ['EYP — Athens'] },
      intelligence: { name: 'National Intelligence Service (EYP)', employers: ['EYP — Athens'] },
      sigint: { name: 'Hellenic National Defence General Staff (signals intelligence)', employers: ['GEETHA — Athens'] },
      meteorology: { name: 'Hellenic National Meteorological Service (EMY)', employers: ['EMY — Elliniko'] },
      regulatory: { name: 'Financial Regulation (Capital Market Commission · Bank of Greece · AADE)', employers: ['Hellenic Capital Market Commission', 'Bank of Greece', 'AADE'] },
      foreignService: { name: 'Ministry of Foreign Affairs', employers: ['Ministry of Foreign Affairs — Athens'] },
      parkService: { name: 'Forest Service (forest rangers)', employers: ['Olympus National Park', 'Samaria National Park', 'Vikos–Aoös National Park'] },
      airTrafficControl: { name: 'HCAA air traffic control', employers: ['Athinai Area Control Centre', 'Thessaloniki approach'] },
      nationalLab: { name: 'NCSR Demokritos / National Observatory of Athens', employers: ['NCSR Demokritos', 'National Observatory of Athens'] },
      oig: { name: 'Hellenic Court of Audit (Elegktiko Synedrio)', employers: ['Hellenic Court of Audit — Athens'] },
      gendarmerie: null,
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, stateFire: null, gameWarden: null,
      education: { name: 'Public schools (Ministry of Education)', citizensOnly: true, employer: (c) => `a public lykeio in ${town(c)}`, titles: { sub: 'Anaplirotis (supply teacher)', teacher: 'Teacher (monimos ekpaideftikos)', senior: 'Senior teacher', coach: 'Physical education teacher', specialist: 'School counsellor', chair: 'Head of section', ap: 'Deputy head (Ypodiefthyntis)', principal: 'Head teacher (Diefthyntis)', director: 'Director of Secondary Education', assistantSuper: 'Regional Director of Education', ...cmd('superintendent', ['Secretary General of the Ministry'], 'Minister of Education') } },
      municipalAdmin: { name: 'Municipality (Dimos)', employer: (c) => `Municipality of ${town(c)}`, titles: { clerk: 'Administrative officer', deputyClerk: 'Senior administrative officer', cityClerk: 'General Secretary of the municipality', analyst: 'Economist (PE)', seniorAnalyst: 'Head of section', financeDirector: 'Director of Finance', manager: 'Director of services', acm: 'Deputy mayor (Antidimarchos)', ...cmd('cityManager', ['General Secretary'], 'Mayor (Dimarchos)') } },
      police: {
        name: 'Hellenic Police (ELAS)', citizensOnly: true, employer: (c) => `${policeHq(c)} — police station of ${town(c)}`,
        titles: { recruit: 'Police cadet (School of Constables)', officer: 'Astyfylakas (police constable)', senior: 'Archifylakas (sergeant)', detective: 'Astyfylakas (Asfaleia)', seniorDetective: 'Archifylakas (Asfaleia)', detSergeant: 'Anthypastynomos (Asfaleia)', detLieutenant: 'Ypastynomos A (Asfaleia)', detCaptain: 'Astynomos A (head of the Asfaleia)', sergeant: 'Anthypastynomos (warrant officer)', lieutenant: 'Ypastynomos B', captain: 'Astynomos B (station commander)', deputyChief: 'Astynomos A', ...cmd('chief', ['Astynomikos Diefthyntis (police director)', 'Taxiarchos (brigadier)', 'Ypostratigos (major general)'], 'Antistratigos (Chief of the Hellenic Police)') },
      },
      corrections: { name: 'Prisons (General Secretariat for Crime Policy)', employer: (c) => (['Athens', 'Piraeus'].includes(town(c)) ? 'Korydallos Prison' : `${town(c)} prison`) },
      fire: {
        name: 'Hellenic Fire Service', citizensOnly: true, employer: (c) => `Hellenic Fire Service — ${town(c)} fire station`,
        titles: { recruit: 'Dokimos Pyrosvestis (cadet)', firefighter: 'Pyrosvestis (firefighter)', engineer: 'Pyrosvestis (driver-operator)', inspector: 'Pyrosvestis (fire safety inspection)', investigator: 'Fire investigator (DAEE)', lieutenant: 'Anthypopyragos', captain: 'Epipyragos', battalion: 'Antipyragos (station commander)', deputyChief: 'Pyragos', ...cmd('chief', ['Archipyragos', 'Ypostratigos'], 'Antistratigos (Chief of the Fire Service)') },
      },
      ems: {
        name: 'EKAV (National Centre for Emergency Care)', employer: (c) => `EKAV — ${town(c)} station`,
        titles: { emt: 'Diasostis (rescuer-ambulance crew)', paramedic: 'Diasostis (advanced)', criticalCare: 'Doctor on a mobile intensive care unit (KIMM)', flight: 'Air ambulance crew (EKAB air rescue)', fto: 'EKAV instructor', supervisor: 'Shift supervisor', captain: 'Head of the station', deputy: 'Medical coordinator (Coordination Centre, 166)', ...cmd('chief', ['Regional Director of EKAV', 'Vice-President of EKAV'], 'President of EKAV') },
      },
      dispatch: { name: '100 Emergency Response Centre', employer: (c) => `Emergency Response Centre (100) — ${town(c)}`, titles: { trainee: 'Call handler (trainee)', telecommunicator: 'Call handler', senior: 'Senior call handler', training: 'Trainer', supervisor: 'Duty officer', ...cmd('director', ['Head of the centre'], 'Director of the Emergency Response Directorate') } },
      prosecution: { name: 'Public Prosecutor\'s Office (Eisaggelia)', employer: (c) => `Public Prosecutor's Office at the Court of First Instance of ${town(c)}`, titles: { clerk: 'Court clerk', ada: 'Associate Public Prosecutor (Paredros)', senior: 'Public Prosecutor at the Court of First Instance (Eisaggeleas Protodikon)', trial: 'Public Prosecutor at the Court of Appeal (Eisaggeleas Efeton)', chiefDeputy: 'Deputy Prosecutor of the Areios Pagos', ...cmd('first', ['Antieisaggeleas tou Areiou Pagou'], 'Prosecutor of the Areios Pagos') } },
    }),
    NATIONAL_SERVICES: ['police', 'fire'],
    POLICE_UNITS: { k9: 'K9 Unit (Hellenic Police)', swat: 'EKAM (Special Anti-Terrorist Unit)', traffic: 'Traffic Police (Trochaia)', narcotics: 'Drugs Squad', gang: 'Directorate against Organised Crime', negotiator: 'Negotiator (EKAM)', sro: 'Neighbourhood police officer', instructor: 'Hellenic Police Academy', ia: 'Directorate of Internal Affairs', protection: 'Directorate for the Protection of Prominent Persons' },
    POLICE_BUREAUS: { homicide: 'Homicide Department (Asfaleia)', svu: 'Department for the Protection of Minors', property: 'Department for Property Crimes', robbery: 'Robbery Department', cyber: 'Cyber Crime Division' },

    /* The armed forces (Hellenic Armed Forces) */
    FORCES: {
      pay: 0.55, exposure: 0.25,
      // Law 4812/2021: twelve months in the Army (nine if served in the border regions), twelve in the Navy and Air Force.
      conscription: { kind: 'universal', age: 19, months: 12, genders: ['male'], branches: ['army', 'navy', 'airforce'], name: 'Military service (thiteia)', text: 'Your call-up papers have come: twelve months\' service, nine if you serve on the Evros or the islands.', alternative: { label: 'Do alternative civilian service as a conscientious objector', months: 15, desc: 'Social service in hospitals, municipalities or the public sector (from 1997)' } },
      branches: {
        army: { name: 'Hellenic Army', icon: '🇬🇷', motto: 'Hellenic Army', basic: 'recruit training at a Training Centre (KEN)', officerSchool: 'the Hellenic Army Academy (Evelpidon), Vari', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        navy: { name: 'Hellenic Navy', icon: '⚓', motto: 'Hellenic Navy', basic: 'the Naval Training Centre, Skaramangas', officerSchool: 'the Hellenic Naval Academy, Piraeus', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Hellenic Air Force', icon: '✈️', motto: 'Aien ypsikratein', basic: 'the Air Force Training Centre (KEA), Tripoli', officerSchool: 'the Hellenic Air Force Academy (Scholi Ikaron), Dekelia', enlisted: AIR_ENLISTED, officer: AIR_OFFICERS },
        marines: { name: '32nd Marine Brigade (Hellenic Army)', icon: '⚓', motto: 'Hellenic Army', basic: 'recruit training at a Training Centre (KEN)', officerSchool: 'the Hellenic Army Academy (Evelpidon), Vari', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        guard: { name: 'National Guard (Ethnofylaki)', icon: '🛡️', motto: 'Hellenic Army', basic: 'reserve training', officerSchool: 'the Reserve Officers\' School', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['thessaloniki', 'III Army Corps / NATO Rapid Deployable Corps – Greece'], ['alexandroupoli', 'XII Mechanised Infantry Division, Evros'], ['athensgr', 'Hellenic Army General Staff, Papagou'], ['larissa', 'First Army, Larissa']],
        navy: [['piraeus', 'Salamis Naval Base'], ['heraklion', 'Souda Naval Base, Crete']],
        airforce: [['larissa', 'Larissa Air Base (Tactical Air Force)'], ['athensgr', 'Tanagra Air Base (114 Combat Wing)'], ['heraklion', 'Souda Air Base (115 Combat Wing)'], ['patras', 'Andravida Air Base (117 Combat Wing)']],
        marines: [['alexandroupoli', '32nd Marine Brigade, Volos and the islands']],
        guard: [['athensgr', 'National Guard command']],
      },
      overseas: {
        army: [['Cyprus', 'ELDYK (Hellenic Force in Cyprus)', 1, false], ['Kosovo', 'NATO KFOR', 1, false], ['Lebanon', 'UN mission (UNIFIL)', 1, false]],
        navy: [['Red Sea', 'EUNAVFOR Aspides', 1, false], ['Lebanon', 'UNIFIL Maritime Task Force', 1, false]],
        airforce: [['Saudi Arabia', 'Patriot battery deployment', 1, false]],
        marines: [['Kosovo', 'NATO KFOR', 1, false]],
      },
    },
    MIL_SPECIAL: {
      drill: { names: 'Training Centre instructor (KEN)' },
      recruiter: { names: 'Recruitment Office officer' },
      honorGuard: { names: 'Presidential Guard (Evzones)', desc: 'The Tomb of the Unknown Soldier on Syntagma Square and the Presidential Mansion, in the fustanella.' },
      rotc: null,
      joint: { names: 'Staff officer, Hellenic National Defence General Staff' },
      fellow: { names: 'Fellow, National Defence College' },
      commissioning: 'the Military NCO Academy (SMYKh) to officer',
      chiefs: { army: 'Chief of the Hellenic Army General Staff', navy: 'Chief of the Hellenic Navy General Staff', airforce: 'Chief of the Hellenic Air Force General Staff' },
      chairman: 'Chief of the Hellenic National Defence General Staff',
    },
    PME: { enlisted: ['Military NCO Academy (SMYKh, Trikala)', 'Senior NCO course', 'Warrant officers\' course', 'Branch school course', 'Senior enlisted leaders\' course'], officer: ['Branch school (captains\' course)', 'Hellenic Army War College', 'National Defence College'] },
    QUALS: { airborne: 'Parachute School (Aspropyrgos)', rangerSchool: 'Special forces course (Raider School)', jumpmaster: 'Jumpmaster course', pathfinder: 'Pathfinder course', combatDiver: 'Underwater demolition course', dli: 'Language school', instructor: 'Instructors\' course', sere: 'Survival course', expertBadge: 'Mountain warfare course' },
    SOF: {
      ranger: sf('Hellenic Army Special Forces (LOK)', 'the special forces course at the Raider School', '1st Raider/Paratrooper Brigade, Rentina', 'beret of the Raiders', 'Raiders, paratroopers and special reconnaissance.', ['an exercise on the Evros', 'a deployment to the islands']),
      seal: sf('Underwater Demolition Command (DYK)', 'the DYK course', 'Underwater Demolition Command, Skaramangas', 'DYK badge', 'The Navy\'s frogmen; they landed on Imia in 1996.', ['an Aegean islet standby', 'a ship-boarding team in the Red Sea']),
    },
    MIL_UNITS: { ground: ['XII Mechanised Infantry Division', '1st Raider/Paratrooper Brigade', '32nd Marine Brigade', 'XVI Infantry Division'], naval: ['HS Elli (frigate)', 'HS Hydra (frigate)', 'HS Kimon (FDI frigate)', 'HS Papanikolis (submarine)'], air: ['114 Combat Wing (Tanagra)', '115 Combat Wing (Souda)', '111 Combat Wing (Nea Anchialos)'] },
    MIL_SUMMARY: 'a disciplinary penalty under the Military Discipline Regulations',
    SERVICE_TERMS: { maxYears: { enlisted: 35, officer: 35 }, ages: { enlisted: 58, officer: 60, flag: 62 }, join: { enlisted: [18, 32], officer: [17, 22] }, name: 'engagement' },
    MILITARY_JUSTICE: { code: 'the Military Penal Code', court: 'a Permanent Military Court (Diarkes Stratodikeio)', prison: 'the Avlona Military Prison', counsel: 'defence counsel' },
    VETTING: { form: 'security clearance (EYP / GEETHA)', publicTrust: 'Restricted (Periorismenis Chriseos)', secret: 'Secret (Aporrito)', topSecret: 'Top Secret (Akros Aporrito)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Hellenic Army Academy (Evelpidon)', navy: 'Hellenic Naval Academy', airforce: 'Hellenic Air Force Academy (Scholi Ikaron)' },
    COMBAT_TEMPO: 0.1,
    MIL_PENSIONS: { name: 'Military pension (e-EFKA)', rate: 0.02, cap: 0.75, vest: 25, immediate: { enlisted: 35, officer: 35 }, deferredAge: 62 },
    THEATERS: [
      { id: 'aegean', name: 'a clash with Turkey in the Aegean', adversary: 'Turkey', intensity: 2, home: 0.15, weight: 10 },
      { id: 'peacekeeping', name: 'a UN peacekeeping mission that turned into combat', adversary: 'militias', intensity: 1, home: 0, weight: 8 },
      { id: 'natoEast', name: 'a NATO war after an attack on an ally', adversary: 'Russia', intensity: 2, home: 0.02, weight: 4, alliance: 'nato' },
    ],
    WAR_START_CHANCE: 0.003,
    MEDALS: {
      moh: { name: 'Cross of Valour (Gold)', ribbon: R('#0d5eaf', '#fff', '#0d5eaf') }, serviceCross: { name: 'War Cross (First Class)' }, silverStar: { name: 'Medal for Outstanding Acts' },
      dsm: { name: 'Commander of the Order of the Phoenix (military)' }, legionOfMerit: { name: 'Medal of Military Merit (First Class)' }, bronzeStar: { name: 'Medal of Military Merit (Third Class)' }, purpleHeart: null,
      msm: { name: 'Distinguished Service Medal' }, commendation: { name: 'Commendation of the Chief of the General Staff' }, achievement: { name: 'Commendation' },
      combatAction: null, goodConduct: { name: 'Long service medal' }, humanitarian: null, expeditionary: { name: 'Commemorative Medal for Peace Operations' }, ndsm: null,
    },
    // The Order of the Redeemer (1833), the Order of the Phoenix (1926) and the Order of Honour (1975).
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'phoenixSilver', name: 'Silver Cross of the Order of the Phoenix', min: 40, ribbon: R('#ff8c00', '#000', '#ff8c00') },
        { id: 'honourGold', name: 'Gold Cross of the Order of Honour', min: 90, ribbon: R('#0d5eaf', '#fff', '#0d5eaf') },
        { id: 'phoenixCommander', name: 'Commander of the Order of the Phoenix', min: 140, ribbon: R('#ff8c00', '#000', '#ff8c00') },
        { id: 'honourGrand', name: 'Grand Commander of the Order of Honour', min: 200, ribbon: R('#0d5eaf', '#fff', '#0d5eaf') },
        { id: 'redeemer', name: 'Grand Cross of the Order of the Redeemer', min: 280, ribbon: R('#0d5eaf', '#fff', '#0d5eaf') },
      ],
    },
    PARDON: 'the President of the Hellenic Republic (on the Minister of Justice\'s proposal)',
    BENCHES: {
      route: 'career', appointedBy: 'presidential decree, on the Supreme Judicial Council\'s decision', retire: 67,
      school: { name: 'the National School of Judges (ESDi), Thessaloniki', exam: 'the ESDi entrance competition', years: 1.5, maxAge: 40, practiceInstead: 0, minSmarts: 65 },
      ladder: [
        { id: 'eirinodikis', name: 'Justice of the Peace (Eirinodikis)', icon: '🔨', salary: ppp(40000), minYears: 2, entry: true },
        { id: 'protodikis', name: 'Judge of the Court of First Instance (Protodikis)', icon: '⚖️', salary: ppp(50000), minYears: 2, entry: true },
        { id: 'efetis', name: 'Judge of the Court of Appeal (Efetis)', icon: '📜', salary: ppp(65000), minYears: 10 },
        { id: 'areopagitis', name: 'Justice of the Areios Pagos (Areopagitis)', icon: '🏛️', salary: ppp(80000), minYears: 18 },
      ],
    },
  },
};
