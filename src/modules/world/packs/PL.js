/**
 * Poland, built on Germany: an EU state (2004) and NATO member (1999) with
 * one national police (Policja), a national fire service (PSP) beside the
 * village volunteer brigades (OSP), sixteen voivodeships, a Sejm and Senate,
 * a president elected by the people beside a prime minister who governs, the
 * ZUS notional-account pension, the NFZ, and judges trained through the
 * national school in Kraków.
 *
 * Amounts are złoty converted at about 2023 OECD PPP (2.0 zł per US$), 2025 rates.
 * The history (partition, the Second Republic, occupation, the People's
 * Republic, the Third Republic) lives in world/Eras.js; the names of the
 * day (Milicja Obywatelska, Kasa Chorych, UOP…) in its PERIOD_TEXT.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const PLN = 2.0;
const ppp = (local) => Math.round(local / PLN);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Polish VAT is national (23%); no regional income tax.
const voivodeship = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.002, salesTax: 0.23, rightToWork: false, cannabis: false, dui: { fineMult: 1.4, suspendYears: 3 }, minWage: ppp(30.5), population: 'large', disasters: { flood: 0.03 }, ...extra });
const town = (c) => c.split(',')[0];
const city = (name, icon, type, state, col, market, size, population, fare, extra = {}) => ({ name, icon, type, state, col, market, locality: 0.15, transit: type === 'Rural' ? 4 : size === 'small' ? 25 : 60, fare: ppp(fare), walkable: type !== 'Rural', size, population, ...extra });
const ARMY_ENLISTED = ['Szeregowy', 'Starszy szeregowy', 'Kapral', 'Plutonowy', 'Sierżant', 'Starszy sierżant', 'Młodszy chorąży', 'Starszy chorąży', 'Starszy chorąży sztabowy'];
const ARMY_OFFICERS = ['Podporucznik', 'Porucznik', 'Kapitan', 'Major', 'Podpułkownik', 'Pułkownik', 'Generał brygady', 'Generał dywizji', 'Generał broni', 'Generał'];
/** Warsaw has a metropolitan command (Komenda Stołeczna); other cities a city command. */
const policeHq = (c) => (town(c) === 'Warsaw' ? 'Komenda Stołeczna Policji' : `Komenda Miejska Policji w ${town(c)}`);

export const PL = {
  id: 'PL',
  basedOn: 'DE',
  groups: ['EU'],
  agreements: ['US', 'CA', 'AU', 'KR', 'DE', 'GB'],
  licenceExchange: [],
  peers: [],
  religion: { catholic: 85, orthodoxChristian: 1, evangelical: 1, none: 13 },
  country: {
    name: 'Poland',
    flag: '🇵🇱',
    demonym: 'Polish',
    capital: 'Warsaw',
    emergency: '112',
    currency: { code: 'PLN', symbol: 'zł ', perUsd: PLN },
    languages: ['Polish'],
    retirementAge: 65,
    informality: 0.12,
    tax: {
      // 2025: the first zł 30,000 is tax-free (kwota wolna); 12% to zł 120,000, then 32%.
      allowance: ppp(30000),
      brackets: [[ppp(90000), 0.12], [Infinity, 0.32]],
      // Employee ZUS (pension 9.76%, disability 1.5%, sickness 2.45%) up to 30 average wages; 9% health contribution, uncapped.
      contributions: [{ name: 'Składki ZUS (emerytalna, rentowa, chorobowa)', rate: 0.1371, from: 0, to: ppp(260190) }, { name: 'Składka zdrowotna (NFZ)', rate: 0.09, from: 0, to: Infinity }],
      label: 'Krajowa Administracja Skarbowa (urząd skarbowy)',
    },
    // The 1999 notional defined-contribution pension: 19.52% of pay credited to an account, annuitised.
    // Pension age 60 for women, 65 for men (the 2017 restoration of the old ages).
    pension: { kind: 'account', name: 'Emerytura z ZUS', rate: 0.1952, growth: 0.04, cap: ppp(260190), annuity: 18, flat: 0, ages: [60, 65] },
    health: { name: 'the National Health Fund (NFZ)', short: 'the NFZ', deductible: 0, coinsurance: 0.08, oopMax: ppp(3000) },
    childBenefit: { amount: ppp(9600), phaseOutFrom: Infinity, name: 'Rodzina 800+' },
    terms: {
      'Federal government': 'Rząd', 'National government': 'Rząd', 'State government': 'Urząd Marszałkowski', 'Federal income tax': 'PIT', 'State income tax': 'PIT',
      'Social Security': 'ZUS', '401(k)': 'PPK', IRA: 'IKE', IRS: 'urząd skarbowy', Medicaid: 'the NFZ', Medicare: 'the NFZ', 'GI Bill': 'veterans\' support',
      'high school': 'liceum', 'High School': 'Liceum',
      // The base country's words, where the shared code still prints them.
      Finanzamt: 'urząd skarbowy', Bundestag: 'Sejm', Landtag: 'Sejmik', Abitur: 'matura', Polizei: 'Policja', Feuerwehr: 'Straż Pożarna',
      // The base country's lawmaking words too (politics/ChamberProcedure.js speaks German here).
      Bundesgesetze: 'ustawy', Bundesgesetz: 'ustawa', Landesgesetze: 'uchwały sejmiku', Landesgesetz: 'uchwała sejmiku', 'after the Vermittlungsausschuss settled a dispute with the Bundesrat': "after the Senate's amendments went back to the Sejm", Bundesrat: 'Senat', Vermittlungsausschuss: "the Senate's amendments",
    },
    names: {
      male: ['Jan', 'Antoni', 'Aleksander', 'Franciszek', 'Jakub', 'Szymon', 'Filip', 'Piotr', 'Krzysztof', 'Tomasz', 'Paweł', 'Marek', 'Andrzej', 'Michał', 'Stanisław', 'Wojciech'],
      female: ['Zofia', 'Zuzanna', 'Hanna', 'Julia', 'Maja', 'Laura', 'Anna', 'Katarzyna', 'Agnieszka', 'Magdalena', 'Joanna', 'Ewa', 'Maria', 'Małgorzata', 'Barbara', 'Krystyna'],
      last: ['Nowak', 'Kowalski', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Jankowski', 'Mazur', 'Kwiatkowski', 'Krawczyk'],
    },
    provinces: {
      'PL-14': voivodeship('Masovian Voivodeship', { population: 'enterprise', disasters: { flood: 0.03 } }),
      'PL-12': voivodeship('Lesser Poland Voivodeship', { disasters: { flood: 0.05 } }),
      'PL-22': voivodeship('Pomeranian Voivodeship', { disasters: { flood: 0.03, hurricane: 0.01 } }),
      'PL-06': voivodeship('Lublin Voivodeship', { population: 'medium' }),
      'PL-08': voivodeship('Lubusz Voivodeship', { population: 'small', disasters: { flood: 0.04, wildfire: 0.02 } }),
      'PL-10': voivodeship('Łódź Voivodeship'),
      'PL-02': voivodeship('Lower Silesian Voivodeship', { disasters: { flood: 0.06 } }),
      'PL-30': voivodeship('Greater Poland Voivodeship'),
      'PL-24': voivodeship('Silesian Voivodeship', { population: 'enterprise', disasters: { flood: 0.03 } }),
      'PL-32': voivodeship('West Pomeranian Voivodeship', { population: 'medium' }),
      'PL-20': voivodeship('Podlaskie Voivodeship', { population: 'medium', disasters: { blizzard: 0.03 } }),
    },
    cities: {
      warsaw: city('Warsaw', '🧜‍♀️', 'Capital region', 'PL-14', 0.9, 0.78, 'large', [1860000, 3100000], 1100),
      krakow: city('Kraków', '🐉', 'Major metro', 'PL-12', 0.82, 0.72, 'large', [800000, 1500000], 1000),
      gdansk: city('Gdańsk', '⚓', 'Coastal metro', 'PL-22', 0.82, 0.72, 'medium', [486000, 1100000], 900),
      wroclaw: city('Wrocław', '🌉', 'Major metro', 'PL-02', 0.8, 0.7, 'large', [670000, 1200000], 1000),
      poznan: city('Poznań', '🐐', 'Major metro', 'PL-30', 0.75, 0.66, 'large', [540000, 1000000], 900),
      lodz: city('Łódź', '🧵', 'Major metro', 'PL-10', 0.65, 0.55, 'large', [650000, 1000000], 800),
      katowice: city('Katowice', '⛏️', 'Major metro', 'PL-24', 0.68, 0.56, 'large', [280000, 2200000], 900),
      lublin: city('Lublin', '🏰', 'Mid-size city', 'PL-06', 0.65, 0.58, 'medium', [330000, 660000], 700),
      szczecin: city('Szczecin', '⚓', 'Coastal metro', 'PL-32', 0.65, 0.55, 'medium', [390000, 770000], 700),
      bialystok: city('Białystok', '🌲', 'Mid-size city', 'PL-20', 0.6, 0.5, 'medium', [295000, 450000], 600),
      zagan: city('Żagań, Lubusz', '🪖', 'Rural', 'PL-08', 0.55, 0.45, 'small', [25000, 25000], 0),
    },
    hometowns: ['warsaw', 'warsaw', 'warsaw', 'krakow', 'krakow', 'gdansk', 'wroclaw', 'poznan', 'lodz', 'katowice', 'katowice', 'lublin', 'szczecin', 'bialystok', 'zagan'],
    population: { 'PL-14': 5.5e6, 'PL-12': 3.4e6, 'PL-22': 2.35e6, 'PL-06': 2.0e6, 'PL-08': 1.0e6, 'PL-10': 2.4e6, 'PL-02': 2.9e6, 'PL-30': 3.5e6, 'PL-24': 4.4e6, 'PL-32': 1.65e6, 'PL-20': 1.15e6 },
  },
  // The President of the Republic (pl_prezydent) is a ceremonial office in politics/NationalOffices.js.
  offices: {
    pl_radny: { country: 'PL', name: 'Radny sejmiku województwa (voivodeship councillor)', icon: '🏛️', level: 3, term: 5, termLimit: 0, salary: ppp(40000), minAge: 18, residency: 0, cost: ppp(20000), fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    pl_marszalek: { country: 'PL', name: 'Marszałek województwa (voivodeship marshal)', icon: '⭐', level: 4, term: 5, termLimit: 0, salary: ppp(220000), minAge: 18, residency: 0, cost: ppp(60000), requires: ['pl_radny'], leader: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    pl_mp: { country: 'PL', name: 'Poseł na Sejm (Member of the Sejm)', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: ppp(190000), minAge: 21, residency: 0, cost: ppp(150000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    pl_senator: { country: 'PL', name: 'Senator RP', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: ppp(190000), minAge: 30, residency: 0, cost: ppp(250000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    pl_pm: { country: 'PL', name: 'Prezes Rady Ministrów (Prime Minister)', icon: '🇵🇱', level: 5, term: 4, termLimit: 0, salary: ppp(330000), minAge: 21, residency: 0, cost: ppp(1000000), requires: ['pl_mp'], leader: true, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    JUSTICE: { trial: 'lay', juror: 'service as a ławnik (lay judge)', jurorPay: ppp(150), sentence: 0.7, jail: (c) => `Areszt Śledczy w ${town(c)}`, prison: 'a zakład karny (Służba Więzienna)', legalAid: 'an adwokat z urzędu (court-appointed counsel)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Upadłość konsumencka', wait: 6 }, plan: { name: 'Plan spłaty wierzycieli (sąd upadłościowy)', years: 3, wait: 2 }, homestead: 0, wildcard: ppp(20000), creditYears: 5 },
    // Spouses, children, parents and siblings pay no inheritance tax if they report the estate within six months.
    INHERITANCE: { name: 'Podatek od spadków i darowizn (group I exempt)', exemption: Infinity, brackets: [[Infinity, 0]] },
    // A flat benefit (about zł 1,660 a month in 2025), for six months (twelve for older workers in poorer counties).
    UNEMPLOYMENT: { name: 'Zasiłek dla bezrobotnych (powiatowy urząd pracy)', flat: ppp(19900), years: 0.5 },
    // Odprawa: one to three months' pay on redundancy, by length of service. Approximation: a quarter-month per year.
    SEVERANCE: { perYear: 1 / 48, base: 0 },
    DISABILITY: { name: 'Renta z tytułu niezdolności do pracy (ZUS)', rate: 0.4, floor: ppp(22536), cap: ppp(90000), minYears: 5, odds: 0.7, stages: ['Lekarz orzecznik ZUS', 'Komisja lekarska ZUS', 'Sąd okręgowy (ubezpieczeń społecznych)'] },
    // Approximation: the self-employed pay ZUS on a deemed base (60% of the forecast average wage), shown as a rate.
    SELF_EMPLOYED: { name: 'Składki ZUS przedsiębiorcy (działalność gospodarcza)', rate: 0.2, cap: ppp(110000) },
    CREDIT: { name: 'BIK credit report', registry: true },
    SMALL_BIZ_LOAN: 'BGK de minimis guaranteed loan',
    VETERANS: { orgs: ['Stowarzyszenie Rannych i Poszkodowanych w Misjach poza Granicami Kraju', 'Związek Weteranów i Rezerwistów Wojska Polskiego'], care: 'the Centrum Weterana Działań poza Granicami Państwa' },
    STOCK_INDEX: 'WIG20 (Warsaw Stock Exchange)',
    MORTGAGES: {
      closing: 0.03, stress: 0.025,
      products: {
        zmienna: { name: 'Kredyt hipoteczny, oprocentowanie zmienne (WIBOR)', years: 30, rateAdj: 0.02, minDown: 0.1, minScore: 600, maxDti: 0.4, arm: true, reset: 1 },
        stala: { name: 'Kredyt hipoteczny, okresowo stała stopa (5 lat)', years: 30, rateAdj: 0.015, minDown: 0.1, minScore: 600, maxDti: 0.4, arm: true, reset: 5 },
      },
    },
    UNIONS: { police: 'NSZZ Policjantów', fire: 'Związek Zawodowy Strażaków „Florian"', ems: 'Krajowy Związek Zawodowy Pracowników Ratownictwa Medycznego', health: 'Ogólnopolski Związek Zawodowy Pielęgniarek i Położnych (OZZPiP)', education: 'Związek Nauczycielstwa Polskiego (ZNP)', public: 'NSZZ „Solidarność"', prisons: 'NSZZ Funkcjonariuszy i Pracowników Więziennictwa', transport: 'OPZZ (transport)', rail: 'Związek Zawodowy Maszynistów Kolejowych w Polsce', aviation: 'Związek Zawodowy Personelu Pokładowego i Lotniczego', pilots: 'Związek Zawodowy Pilotów Komunikacyjnych', trades: 'ZZ „Budowlani"', industry: 'NSZZ „Solidarność" (metalowcy)', retail: 'NSZZ „Solidarność" (handel)', hospitality: 'OPZZ', services: 'OPZZ', media: 'Stowarzyszenie Dziennikarzy Polskich', tech: 'OZZ Inicjatywa Pracownicza', arts: 'ZASP', postal: 'NSZZ Pracowników Poczty' },
    CADETS: { jrotc: 'klasa mundurowa (uniformed class) and Związek Strzelecki „Strzelec"', seaCadets: 'Liga Morska i Rzeczna' },
    FOREIGN_SERVICE_EXAM: 'Akademia Dyplomatyczna MSZ (aplikacja dyplomatyczno-konsularna)',
    PROSECUTORS: ['Prokuratura Krajowa', 'Adwokat z urzędu', 'Kuratorska służba sądowa'],
    VOLUNTEER_SERVICES: { fire: 'Ochotnicza Straż Pożarna (OSP)', police: null, sar: 'GOPR / TOPR (mountain rescue)', ambulance: null, wildland: null, auxiliary: 'WOPR (water rescue)', cap: null, cert: 'Obrona Cywilna volunteers', redcross: 'Polski Czerwony Krzyż', skiPatrol: 'GOPR', mrc: null },
    VOLUNTEER_RANKS: { fire: ['Strażak (szkolenie podstawowe)', 'Strażak ratownik OSP', 'Starszy strażak', 'Kierowca-konserwator', 'Dowódca sekcji', 'Naczelnik OSP', 'Prezes zarządu OSP'], auxiliary: ['Młodszy ratownik', 'Ratownik WOPR', 'Starszy ratownik', 'Sternik motorowodny', 'Kierownik kąpieliska'] },
    VOLUNTEER_PARENTS: {
      fire: { name: 'the {area} gmina and its OSP', level: 'municipal', funds: 0.9, grant: 'a KSRG grant from the State Fire Service' },
      sar: { name: 'GOPR', level: 'national', funds: 0.7, grant: 'a Ministry of the Interior grant' },
      auxiliary: { name: 'WOPR', level: 'national', funds: 0.5, grant: 'a gmina lifeguard contract' },
    },
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'PPK (Pracownicze Plany Kapitałowe)', roth: { name: 'IKE (Indywidualne Konto Emerytalne)', limit: ppp(26019) }, traditional: { name: 'IKZE', limit: ppp(10407), share: 0.12 } },
    REFERENDUMS: {
      lokalne: { name: 'Referendum lokalne on recalling the mayor (burmistrz)', icon: '🗳️', support: 0.3, effects: { levy: 0, services: -1 }, pitch: 'Recall the mayor over the sale of the municipal swimming pool.' },
    },
    ENTRANCE_EXAMS: { name: 'Matura (extended level)', prep: { name: 'korepetycje (private tutoring)', cost: ppp(4000) }, weight: 0.85 },
    AVIATION_AUTHORITY: 'Urząd Lotnictwa Cywilnego (ULC)',
    COUNTY: 'Powiat',
    LONG_TERM_CARE: { name: 'family care and a dom pomocy społecznej (DPS)', covers: 0.4, safetyNet: 'the MOPS (municipal social welfare centre)' },
    WORKPLACE: { equality: 'the Rzecznik Praw Obywatelskich (Ombudsman)', reservist: 'job protection for soldiers of the active reserve (Act on the Defence of the Homeland)', labourBoard: 'the sąd pracy (labour court)' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'Radiostacja + kamera nasobna', 'Patrol sedan': 'Radiowóz (Kia Ceed)', 'Police SUV': 'Radiowóz (Toyota RAV4)', 'Pumper engine': 'GBA (Jelcz / Scania)', '100-ft aerial ladder truck': 'SD (drabina mechaniczna)',
      HMMWV: 'HMMWV', JLTV: 'Oshkosh M-ATV', 'M2 Bradley': 'BWP-1 / Borsuk', Stryker: 'KTO Rosomak', 'M1A2 Abrams': 'Leopard 2PL / K2 / M1A2 Abrams', 'F-16': 'F-16C Jastrząb', 'F-35A': 'F-35A Husarz', 'C-130J': 'C-130H Hercules', 'MH-60R Seahawk': 'AW101', 'F/A-18E/F Super Hornet': 'F-16C Jastrząb',
    },
    LOCAL_ENTITIES: { sole: 'Jednoosobowa działalność gospodarcza', llc: 'Spółka z o.o.', ccorp: 'Spółka akcyjna (S.A.)' },
    PRIVATE_TITLES: { 'Junior Analyst': 'Młodszy analityk', 'Senior Analyst': 'Starszy analityk', 'Team Supervisor': 'Kierownik zespołu', 'Operations Manager': 'Kierownik operacyjny', 'Senior Director': 'Dyrektor pionu', 'Vice President': 'Członek zarządu', 'Chief Executive Officer': 'Prezes zarządu', 'Store Manager': 'Kierownik sklepu' },

    /* Schools and credentials */
    EDUCATION: {
      // Full-time study at public universities is free; part-time and private study is paid.
      tuition: { community: 0, technical: 0, online: ppp(6000), state: 0, private: ppp(14000), elite: 0 },
      loans: undefined,
      schools: { community: 'szkoła policealna', technical: 'Warsaw University of Technology', online: 'part-time extramural studies (studia niestacjonarne)', state: 'University of Warsaw', private: 'Kozminski University', elite: 'Jagiellonian University', academy: 'Akademia Wojsk Lądowych, Wrocław' },
      words: { 'High School': 'Liceum', 'high-school diploma': 'Świadectwo dojrzałości (matura)', 'high school': 'liceum', GED: 'Matura (liceum dla dorosłych)' },
      licenses: {
        'State Bar License': 'Wpis na listę adwokatów (Naczelna Rada Adwokacka)', 'Medical License (MD)': 'Prawo wykonywania zawodu lekarza (Naczelna Izba Lekarska)', 'Board Certification': 'Tytuł specjalisty (PES)', 'Certified Public Accountant (CPA)': 'Biegły rewident (PIBR)',
        'Peace Officer (POST Basic Academy)': 'Szkolenie zawodowe podstawowe (Szkoła Policji)', 'Registered Nurse (RN)': 'Prawo wykonywania zawodu pielęgniarki', 'Commercial Driver License (Class A)': 'Prawo jazdy kat. C+E', 'Commercial Driver License (Class B)': 'Prawo jazdy kat. C',
        'Driver\'s License (Class D)': 'Prawo jazdy kat. B', 'Learner\'s Permit': 'Kurs na prawo jazdy (L)', 'Professional Engineer (PE)': 'Uprawnienia budowlane (PIIB)', 'EMT (NREMT)': 'Kwalifikowana pierwsza pomoc (KPP)', 'Paramedic (NRP)': 'Ratownik medyczny', 'Pharmacist License (NAPLEX + MPJE)': 'Prawo wykonywania zawodu farmaceuty',
      },
    },
    SHORT_CYCLE: 'Dyplom zawodowy (szkoła policealna)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Prawo jazdy kat. B', 'Heavy goods vehicle licence (articulated)': 'Prawo jazdy kat. C+E', 'Heavy goods vehicle licence (rigid)': 'Prawo jazdy kat. C', 'Bus & coach licence': 'Prawo jazdy kat. D', 'Security licence': 'Wpis na listę kwalifikowanych pracowników ochrony', 'Construction site safety card': 'Szkolenie BHP', 'Learner licence': 'Kurs na prawo jazdy (L)' },
    PROFESSIONAL_DEGREES: { jd: 'Magister prawa (five years) + aplikacja adwokacka', md: 'Lekarz (six-year jednolite studia magisterskie)' },
    UNDERGRAD_ENTRY: { jd: 5, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Szkoła branżowa I stopnia (dual vocational training)', years: 3, pay: ppp(8000), exam: 'Egzamin czeladniczy (Izba Rzemieślnicza)' },
    PROFESSION_TITLES: {
      medical: { resident: 'Lekarz rezydent', chiefResident: 'Rezydent (ostatni rok)', attending: 'Lekarz specjalista', senior: 'Starszy asystent', renowned: 'Profesor (kierownik kliniki)', head: 'Ordynator (kierownik oddziału)', chief: 'Dyrektor ds. medycznych' },
      law: { clerk: 'Aplikant adwokacki', associate: 'Adwokat (associate)', senior: 'Senior associate', counsel: 'Counsel', partner: 'Partner', seniorPartner: 'Partner kapitałowy', managingPartner: 'Partner zarządzający' },
      university: { adjunct: 'Wykładowca (umowa zlecenie)', assistant: 'Adiunkt', associate: 'Profesor uczelni', professor: 'Profesor', distinguished: 'Profesor (członek PAN)', chair: 'Kierownik katedry', dean: 'Dziekan', provost: 'Prorektor', president: 'Rektor' },
      college: { lecturer: 'Asystent', visiting: 'Profesor wizytujący', assistant: 'Adiunkt', associate: 'Profesor uczelni', professor: 'Profesor', endowed: 'Profesor (katedra fundowana)', university: 'Profesor (członek PAN)', chair: 'Kierownik katedry', dean: 'Dziekan', provost: 'Prorektor' },
    },
    // The 13-month staż podyplomowy, the LEK exam, then a residency place (rezydentura) by LEK score.
    MEDICAL_SYSTEMS: { foundation: 1, foundationTitle: 'Lekarz stażysta', allocation: { name: 'the LEK exam and the rezydentura allocation', kind: 'ranking', comp: 0.8 }, training: 1.3 },
    LAW_SYSTEMS: { split: false, silk: null, training: 'the three-year aplikacja adwokacka (or radcowska) and the bar exam' },
    ACADEMIC_SYSTEMS: { review: 'the habilitation (dr hab.)', clock: 8, permanent: 'on an indefinite contract (umowa na czas nieokreślony)' },

    /* Moving here */
    WORKING_HOLIDAY: null,
    IMMIGRATION: {
      visas: {
        work: { name: 'Zezwolenie na pobyt czasowy i pracę (single permit)', odds: 0.75, years: 3, degree: false, fee: ppp(440) },
        transfer: { name: 'Zezwolenie ICT (intra-corporate transfer)', odds: 0.85, years: 3, fee: ppp(440) },
        student: { name: 'Residence permit for studies', odds: 0.85, years: 3, postStudy: 0.75, fee: ppp(340) },
        family: { name: 'Residence permit for a citizen\'s spouse', odds: 0.85, years: 3, fee: ppp(340) },
      },
      pr: { name: 'Karta stałego pobytu (permanent residence)', years: 5, fee: ppp(640) },
      // Recognition as a Polish citizen: three years on a permanent residence card (two for a citizen's spouse), with B1 Polish.
      nat: { years: 8, married: 5, needsPR: true, fromArrival: true, prMin: 3, fee: ppp(219) },
      dualIn: true, dualOut: true, birthright: false, prLapse: 6,
      intlTuition: { mult: 1, floor: ppp(10000) },
    },
    // Ukrainians who fled the 2022 invasion have temporary protection under the special act (a PESEL UKR number).
    ASYLUM: { name: 'Ochrona międzynarodowa (Urząd do Spraw Cudzoziemców)', odds: 0.3, decision: 1, workAfter: 0.5, prYears: 0, support: ppp(9000), temporary: 'Tymczasowa ochrona (PESEL UKR)' },
    LICENCE_EXCHANGE: [],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'Transkrypcja aktu urodzenia (urząd stanu cywilnego)', fee: ppp(50), deadline: false },
    PARENT_VISAS: { name: 'Residence permit for family reunification (parent)', needs: 'resident', odds: 0.4, wait: 1, fee: ppp(340) },
    DIASPORA: { share: 0.06, from: [['UA', 5], ['BY', 1], ['vietnamese', 1], ['IN', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `Sejmik (${p})`, seats: 30, presiding: 'Przewodniczący sejmiku', office: 'pl_radny', exec: 'Marszałek województwa', execOffice: 'pl_marszalek', veto: false },
      lower: { name: 'Sejm', seats: 460, presiding: 'Marszałek Sejmu', office: 'pl_mp' },
      upper: { name: 'Senat', seats: 100, presiding: 'Marszałek Senatu', office: 'pl_senator' },
      exec: 'Prezes Rady Ministrów', execOffice: 'pl_pm', veto: false,
    },
    PARTY_NAMES: { labor: 'Koalicja Obywatelska / Lewica', business: 'Prawo i Sprawiedliwość (PiS)' },
    CORPORATE_RATE: 0.19,
    HEALTH_SYSTEMS: { wait: 10, waitName: 'NFZ waiting list (kolejka)', private: { name: 'Abonament medyczny (Medicover, Lux Med)', premium: ppp(2400), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'fire', 'prisons'], association: [] },
    AGENCIES: {
      fbi: { name: 'Centralne Biuro Śledcze Policji (CBŚP)', employers: ['CBŚP — Warsaw', 'CBŚP — Kraków'], titles: { trainee: 'Policjant CBŚP (okres próbny)', agent: 'Aspirant CBŚP', senior: 'Starszy aspirant CBŚP', bau: 'Psycholog policyjny (profiler)', ssa: 'Komisarz (naczelnik wydziału)', asac: 'Podinspektor (zastępca komendanta)', sac: 'Komendant CBŚP' } },
      usss: { name: 'Służba Ochrony Państwa (SOP)', employers: ['SOP — Warsaw'] },
      borderPatrol: { name: 'Straż Graniczna', employers: ['Straż Graniczna — Lotnisko Chopina', 'Straż Graniczna — Podlaski Oddział (Białystok)'] },
      tsa: { name: 'Służba Ochrony Lotniska', employers: ['Lotnisko Chopina — security screening'] },
      postal: { name: 'Poczta Polska', employers: ['Poczta Polska — urząd pocztowy'] },
      benefitsClaims: { name: 'ZUS (Zakład Ubezpieczeń Społecznych)', employers: ['ZUS — oddział'] },
      caseOfficer: { name: 'Agencja Wywiadu (AW)', employers: ['Agencja Wywiadu — Warsaw'] },
      sigint: { name: 'Służba Kontrwywiadu Wojskowego (SKW)', employers: ['SKW — Warsaw'] },
      intelligence: { name: 'Agencja Bezpieczeństwa Wewnętrznego (ABW)', employers: ['ABW — Warsaw'] },
      meteorology: { name: 'IMGW-PIB', employers: ['IMGW — Warsaw'] },
      regulatory: { name: 'Financial Regulation (KNF · NBP · KAS)', employers: ['Komisja Nadzoru Finansowego', 'Narodowy Bank Polski', 'Krajowa Administracja Skarbowa'] },
      foreignService: { name: 'Ministerstwo Spraw Zagranicznych (MSZ)', employers: ['MSZ — Warsaw'] },
      parkService: { name: 'Straż Parku Narodowego', employers: ['Tatrzański Park Narodowy', 'Białowieski Park Narodowy'] },
      airTrafficControl: { name: 'PAŻP (Polish Air Navigation Services Agency)', employers: ['PAŻP — Warsaw ACC', 'PAŻP — Kraków approach'] },
      nationalLab: { name: 'Polska Akademia Nauk (PAN)', employers: ['PAN institute — Warsaw', 'Narodowe Centrum Badań Jądrowych, Świerk'] },
      oig: { name: 'Najwyższa Izba Kontroli (NIK)', employers: ['NIK — Warsaw'] },
      federalPrisons: { name: 'Służba Więzienna', employers: ['Zakład Karny Wronki', 'Areszt Śledczy Warszawa-Białołęka'] },
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      police: null, jail: null, transitPolice: null, stateFire: null, gameWarden: null,
      education: { name: 'Szkoły publiczne (gmina)', employer: (c) => `szkoła publiczna w ${town(c)}`, titles: { sub: 'Nauczyciel początkujący', teacher: 'Nauczyciel mianowany', senior: 'Nauczyciel dyplomowany', coach: 'Doradca metodyczny', specialist: 'Pedagog szkolny', chair: 'Przewodniczący zespołu przedmiotowego', ap: 'Wicedyrektor', principal: 'Dyrektor szkoły', director: 'Wizytator (kuratorium oświaty)', assistantSuper: 'Wicekurator oświaty', ...cmd('superintendent', ['Dyrektor departamentu (Ministerstwo Edukacji)'], 'Kurator oświaty') } },
      municipalAdmin: { name: 'Urząd Miasta', employer: (c) => `Urząd Miasta ${town(c)}`, titles: { clerk: 'Referent', deputyClerk: 'Podinspektor', cityClerk: 'Sekretarz miasta', analyst: 'Inspektor', seniorAnalyst: 'Główny specjalista', financeDirector: 'Skarbnik miasta', manager: 'Naczelnik wydziału', acm: 'Zastępca prezydenta miasta', ...cmd('cityManager', ['Pierwszy zastępca prezydenta miasta'], 'Prezydent miasta') } },
      prosecution: { name: 'Prokuratura', employer: (c) => `Prokuratura Rejonowa w ${town(c)}`, titles: { clerk: 'Asystent prokuratora', ada: 'Prokurator prokuratury rejonowej', senior: 'Prokurator prokuratury okręgowej', trial: 'Prokurator prokuratury regionalnej', chiefDeputy: 'Zastępca Prokuratora Krajowego', ...cmd('first', ['Prokurator Krajowy'], 'Prokurator Generalny') } },
      revenue: { name: 'Krajowa Administracja Skarbowa', employer: (c) => `Urząd Skarbowy w ${town(c)}`, titles: { agent: 'Referent (KAS)', auditor: 'Inspektor kontroli skarbowej', senior: 'Starszy inspektor', fraud: 'Funkcjonariusz Służby Celno-Skarbowej', supervisor: 'Kierownik działu', commissioner: 'Naczelnik urzędu skarbowego' } },
      probation: { name: 'Kuratorska służba sądowa', employer: (c) => `Zespół kuratorskiej służby sądowej, Sąd Rejonowy w ${town(c)}`, titles: { trainee: 'Aplikant kuratorski', officer: 'Kurator zawodowy', senior: 'Starszy kurator zawodowy', specialized: 'Kurator specjalista', supervisor: 'Kierownik zespołu kuratorskiego', chief: 'Kurator okręgowy' } },
      statePolice: {
        name: 'Policja', employer: policeHq,
        titles: { cadet: 'Posterunkowy (szkolenie podstawowe)', trooper: 'Starszy posterunkowy', senior: 'Sierżant (służba patrolowa)', investigator: 'Aspirant (dochodzeniowiec)', majorCrimes: 'Starszy aspirant (wydział kryminalny)', detSergeant: 'Aspirant sztabowy (wydział kryminalny)', detLieutenant: 'Komisarz (wydział kryminalny)', detCaptain: 'Nadkomisarz (naczelnik wydziału kryminalnego)', sergeant: 'Starszy sierżant (kierownik zmiany)', lieutenant: 'Podkomisarz', captain: 'Komisarz', major: 'Nadkomisarz', ...cmd('superintendent', ['Podinspektor (komendant powiatowy)', 'Młodszy inspektor (komendant miejski)', 'Inspektor (komendant wojewódzki)', 'Nadinspektor (zastępca Komendanta Głównego)'], 'Generalny inspektor (Komendant Główny Policji)') },
      },
      corrections: { name: 'Służba Więzienna', employer: (c) => `Areszt Śledczy w ${town(c)}` },
      fire: {
        name: 'Państwowa Straż Pożarna (PSP)', employer: (c) => `Komenda Miejska PSP w ${town(c)} — Jednostka Ratowniczo-Gaśnicza`,
        titles: { recruit: 'Strażak (kandydat)', firefighter: 'Starszy strażak', engineer: 'Sekcyjny (kierowca)', inspector: 'Ogniomistrz (czynności kontrolno-rozpoznawcze)', investigator: 'Starszy ogniomistrz (biegły ds. przyczyn pożarów)', lieutenant: 'Młodszy aspirant (dowódca zastępu)', captain: 'Aspirant (dowódca zmiany JRG)', battalion: 'Młodszy brygadier (dowódca JRG)', deputyChief: 'Brygadier (zastępca komendanta)', ...cmd('chief', ['Starszy brygadier (komendant miejski)', 'Nadbrygadier (komendant wojewódzki)'], 'Generał brygadier (Komendant Główny PSP)') },
      },
      ems: {
        name: 'Państwowe Ratownictwo Medyczne', employer: (c, s, sn) => `Wojewódzka Stacja Pogotowia Ratunkowego (${sn})`,
        titles: { emt: 'Ratownik medyczny (początkujący)', paramedic: 'Ratownik medyczny', criticalCare: 'Kierownik zespołu ratownictwa medycznego', flight: 'Ratownik Lotniczego Pogotowia Ratunkowego (LPR)', fto: 'Instruktor ratownictwa', supervisor: 'Koordynator dyspozytorów medycznych', captain: 'Kierownik podstacji', deputy: 'Zastępca dyrektora ds. medycznych', ...cmd('chief', ['Dyrektor Wojewódzkiej Stacji Pogotowia Ratunkowego', 'Wojewódzki koordynator ratownictwa medycznego'], 'Dyrektor Departamentu Ratownictwa Medycznego (Ministerstwo Zdrowia)') },
      },
      // An airport's own fire service (LSRG) is airport staff, not the PSP: no PSP ranks, no city or provincial commanders.
      airportFire: { name: 'Lotniskowa Służba Ratowniczo-Gaśnicza (LSRG)', employer: (c) => `Lotniskowa Służba Ratowniczo-Gaśnicza — port lotniczy ${town(c)}`, titles: { recruit: 'Ratownik LSRG (szkolenie)', firefighter: 'Ratownik LSRG', driver: 'Kierowca-operator pojazdu ratowniczo-gaśniczego', lieutenant: 'Dowódca zmiany LSRG', captain: 'Kierownik zmiany LSRG', battalion: 'Zastępca kierownika LSRG', chief: 'Kierownik Lotniskowej Służby Ratowniczo-Gaśniczej' } },
      dispatch: { name: 'Centrum Powiadamiania Ratunkowego (112)', employer: (c, s, sn) => `Centrum Powiadamiania Ratunkowego (${sn})`, titles: { trainee: 'Operator numerów alarmowych (szkolenie)', telecommunicator: 'Operator numerów alarmowych', senior: 'Starszy operator', training: 'Instruktor', supervisor: 'Kierownik zmiany', ...cmd('director', ['Kierownik CPR'], 'Dyrektor Wydziału Bezpieczeństwa i Zarządzania Kryzysowego') } },
      forester: { name: 'Lasy Państwowe', employer: (c) => `Nadleśnictwo ${town(c)}` },
    }),
    NATIONAL_SERVICES: ['police', 'fire'],
    POLICE_UNITS: { k9: 'Przewodnicy psów służbowych', swat: 'Biuro Operacji Antyterrorystycznych (BOA)', traffic: 'Wydział Ruchu Drogowego (drogówka)', narcotics: 'Wydział do walki z przestępczością narkotykową', gang: 'CBŚP (przestępczość zorganizowana)', negotiator: 'Negocjator policyjny', sro: 'Dzielnicowy', instructor: 'Szkoła Policji w Pile', ia: 'Biuro Spraw Wewnętrznych Policji (BSWP)', protection: 'Służba Ochrony Państwa' },
    POLICE_BUREAUS: { homicide: 'Wydział kryminalny (zabójstwa)', svu: 'Wydział do walki z przestępczością przeciwko życiu i zdrowiu', property: 'Wydział do walki z przestępczością przeciwko mieniu', robbery: 'Sekcja rozbojów', cyber: 'Centralne Biuro Zwalczania Cyberprzestępczości (CBZC)' },
    VOLUNTEER_MEDAL: 'Medal „Za Zasługi dla Pożarnictwa"',

    /* The armed forces (Siły Zbrojne RP) */
    FORCES: {
      pay: 0.55, exposure: 0.4,
      // Conscription was suspended in 2009; since 2022 young people can take a voluntary basic service (DZSW).
      conscription: null,
      branches: {
        army: { name: 'Wojska Lądowe', icon: '🇵🇱', motto: 'Bóg, Honor, Ojczyzna', basic: 'dobrowolna zasadnicza służba wojskowa (basic training) at a brigade', officerSchool: 'Akademia Wojsk Lądowych, Wrocław', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        navy: { name: 'Marynarka Wojenna', icon: '⚓', motto: 'Bóg, Honor, Ojczyzna', basic: 'Centrum Szkolenia Marynarki Wojennej, Ustka', officerSchool: 'Akademia Marynarki Wojennej, Gdynia',
          enlisted: ['Marynarz', 'Starszy marynarz', 'Mat', 'Bosmanmat', 'Bosman', 'Starszy bosman', 'Młodszy chorąży marynarki', 'Starszy chorąży marynarki', 'Starszy chorąży sztabowy marynarki'],
          officer: ['Podporucznik marynarki', 'Porucznik marynarki', 'Kapitan marynarki', 'Komandor podporucznik', 'Komandor porucznik', 'Komandor', 'Kontradmirał', 'Wiceadmirał', 'Admirał floty', 'Admirał'] },
        airforce: { name: 'Siły Powietrzne', icon: '✈️', motto: 'Bóg, Honor, Ojczyzna', basic: 'basic training at an air base', officerSchool: 'Lotnicza Akademia Wojskowa, Dęblin', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        guard: { name: 'Wojska Obrony Terytorialnej (WOT)', icon: '🛡️', motto: 'Zawsze gotowi, zawsze blisko', basic: 'the 16-day WOT basic course', officerSchool: 'Akademia Wojsk Lądowych, Wrocław', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['zagan', '11 Lubuska Dywizja Kawalerii Pancernej, Żagań'], ['warsaw', 'Garnizon Warszawa'], ['szczecin', 'Multinational Corps Northeast, Szczecin'], ['krakow', '6 Brygada Powietrznodesantowa, Kraków'], ['lublin', 'Garnizon Lublin (Wielonarodowa Brygada LITPOLUKRBRIG)'], ['bialystok', '18 Dywizja Zmechanizowana (Podlasie)']],
        navy: [['gdansk', 'Port Wojenny Gdynia (3 Flotylla Okrętów)'], ['szczecin', 'Świnoujście (8 Flotylla Obrony Wybrzeża)']],
        airforce: [['poznan', '31 Baza Lotnictwa Taktycznego, Poznań-Krzesiny'], ['lodz', '32 Baza Lotnictwa Taktycznego, Łask'], ['krakow', '8 Baza Lotnictwa Transportowego, Kraków-Balice']],
      },
      overseas: {
        army: [['Latvia', 'NATO Forward Land Forces', 1, false], ['Lebanon', 'UN mission (UNIFIL)', 1, false], ['Kosovo', 'NATO KFOR', 1, false]],
        navy: [['Baltic Sea', 'Standing NATO Mine Countermeasures Group 1', 1, false]],
        airforce: [['Lithuania', 'NATO Baltic Air Policing', 1, false]],
      },
    },
    MIL_SPECIAL: {
      drill: { names: 'Instruktor szkolenia podstawowego' },
      recruiter: { names: 'Oficer Wojskowego Centrum Rekrutacji' },
      honorGuard: { names: 'Batalion Reprezentacyjny Wojska Polskiego', desc: 'The guard at the Tomb of the Unknown Soldier and state ceremonies in Warsaw.' },
      rotc: null,
      joint: { names: 'Oficer Sztabu Generalnego WP' },
      fellow: { names: 'Słuchacz, Akademia Sztuki Wojennej' },
      commissioning: 'the officer course for NCOs (kurs oficerski)',
      chiefs: { army: 'Inspektor Wojsk Lądowych', navy: 'Inspektor Marynarki Wojennej', airforce: 'Inspektor Sił Powietrznych' },
      chairman: 'Szef Sztabu Generalnego Wojska Polskiego',
    },
    PME: { enlisted: ['Szkoła podoficerska', 'Kurs doskonalący podoficerów', 'Kurs starszych podoficerów', 'Kurs chorążych', 'Kurs podoficerów dowódczych'], officer: ['Kurs doskonalący oficerów', 'Studia podyplomowe (Akademia Sztuki Wojennej)', 'Studia polityczno-wojskowe (Akademia Sztuki Wojennej)'] },
    QUALS: { airborne: 'Kurs spadochronowy (Centrum Szkolenia Wojsk Powietrznodesantowych)', rangerSchool: 'Selekcja do Wojsk Specjalnych', jumpmaster: 'Kurs instruktorów spadochronowych', pathfinder: 'Kurs zwiadowców', combatDiver: 'Kurs nurków bojowych', dli: 'Kurs językowy', instructor: 'Kurs instruktorski', sere: 'Kurs SERE (Centrum Szkolenia Wojsk Specjalnych)' },
    SOF: {
      ranger: sf('JW GROM', 'the GROM selection', 'Jednostka Wojskowa GROM, Warsaw', 'GROM badge', 'Poland\'s counter-terrorism and special operations unit.', ['a hostage-rescue standby', 'a special operations task group with NATO']),
      seal: sf('JW Formoza', 'the Formoza selection', 'Jednostka Wojskowa Formoza, Gdynia', 'Formoza combat diver badge', 'Naval special operations and combat divers.', ['a ship-boarding exercise in the Baltic', 'a harbour-protection standby']),
    },
    MIL_UNITS: { ground: ['11 Lubuska Dywizja Kawalerii Pancernej', '12 Szczecińska Dywizja Zmechanizowana', '16 Pomorska Dywizja Zmechanizowana', '18 Dywizja Zmechanizowana', '6 Brygada Powietrznodesantowa'], naval: ['ORP Gen. K. Pułaski', 'ORP Ślązak', 'ORP Kormoran', 'ORP Orzeł (submarine)'], air: ['31 Baza Lotnictwa Taktycznego (F-16)', '32 Baza Lotnictwa Taktycznego (F-16)', '33 Baza Lotnictwa Transportowego (C-130)'] },
    MIL_SUMMARY: 'disciplinary proceedings before your commander (Act on the Defence of the Homeland)',
    SERVICE_TERMS: { maxYears: { enlisted: 40, officer: 40 }, ages: { enlisted: 60, officer: 60, flag: 63 }, join: { enlisted: [18, 50], officer: [18, 35] }, name: 'kontrakt' },
    MILITARY_JUSTICE: { code: 'the Penal Code (offences against military duty)', court: 'a wojskowy sąd okręgowy (military district court)', prison: 'military detention (areszt)', counsel: 'obrońca (defence counsel)' },
    VETTING: { form: 'postępowanie sprawdzające (SKW / ABW)', publicTrust: 'Zastrzeżone', secret: 'Tajne', topSecret: 'Ściśle tajne' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Akademia Wojsk Lądowych, Wrocław', navy: 'Akademia Marynarki Wojennej, Gdynia', airforce: 'Lotnicza Akademia Wojskowa, Dęblin' },
    THEATERS: [
      { id: 'eastFlank', name: 'a war on NATO\'s eastern flank', adversary: 'Russia', intensity: 2, home: 0.2, weight: 10, alliance: 'nato' },
      { id: 'peacekeeping', name: 'a UN peacekeeping mission that turned into combat', adversary: 'militias', intensity: 1, home: 0, weight: 8 },
    ],
    WAR_START_CHANCE: 0.004,
    COMBAT_TEMPO: 0.08,
    // Approximation: 40% of pay after 15 years' service, rising to 75% (the pre-2013 entrants' rules).
    MIL_PENSIONS: { name: 'Emerytura wojskowa (Wojskowe Biuro Emerytalne)', rate: 0.026, cap: 0.75, vest: 15, immediate: { enlisted: 15, officer: 15 }, deferredAge: 65 },
    MEDALS: {
      moh: { name: 'Order Wojenny Virtuti Militari', ribbon: R('#1f3d99', '#000000', '#1f3d99') }, serviceCross: { name: 'Krzyż Wojskowy' }, silverStar: { name: 'Krzyż Zasługi za Dzielność' },
      dsm: { name: 'Krzyż Zasługi z Mieczami' }, legionOfMerit: { name: 'Złoty Krzyż Zasługi' }, bronzeStar: { name: 'Krzyż Walecznych' }, purpleHeart: { name: 'Odznaka za rany i kontuzje' },
      msm: { name: 'Medal za Długoletnią Służbę' }, commendation: { name: 'Wyróżnienie Ministra Obrony Narodowej' }, achievement: { name: 'Wyróżnienie dowódcy' },
      combatAction: null, goodConduct: { name: 'Medal „Siły Zbrojne w Służbie Ojczyzny"' }, humanitarian: null, expeditionary: { name: 'Gwiazda Misji Pokojowych' }, ndsm: null,
    },
    // The Cross of Merit, the Order of Polonia Restituta and the Order of the White Eagle.
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'kzBrazowy', name: 'Brązowy Krzyż Zasługi', min: 40, ribbon: R('#c8102e', '#003399', '#c8102e') },
        { id: 'kzSrebrny', name: 'Srebrny Krzyż Zasługi', min: 70, ribbon: R('#c8102e', '#003399', '#c8102e') },
        { id: 'kzZloty', name: 'Złoty Krzyż Zasługi', min: 100, ribbon: R('#c8102e', '#003399', '#c8102e') },
        { id: 'oopKawalerski', name: 'Krzyż Kawalerski Orderu Odrodzenia Polski', min: 140, ribbon: R('#c8102e', '#ffffff', '#c8102e') },
        { id: 'oopOficerski', name: 'Krzyż Oficerski Orderu Odrodzenia Polski', min: 180, ribbon: R('#c8102e', '#ffffff', '#c8102e') },
        { id: 'oopKomandorski', name: 'Krzyż Komandorski Orderu Odrodzenia Polski', min: 220, ribbon: R('#c8102e', '#ffffff', '#c8102e') },
        { id: 'orzelBialy', name: 'Order Orła Białego', min: 290, ribbon: R('#1f5fbf') },
      ],
    },
    PARDON: 'the President of the Republic (prawo łaski)',
    BENCHES: {
      route: 'career', appointedBy: 'the President, on the National Council of the Judiciary\'s (KRS) nomination', retire: 65,
      school: { name: 'the aplikacja sędziowska at the Krajowa Szkoła Sądownictwa i Prokuratury, Kraków', exam: 'the judges\' exam (egzamin sędziowski)', years: 3, maxAge: 40, practiceInstead: 0, minSmarts: 60 },
      lay: { id: 'lawnik', name: 'Ławnik (lay judge)', icon: '🧑‍⚖️', allowance: ppp(1500), minAge: 30, maxAge: 70, noLaw: true, desc: 'Lay judges sit with a professional judge in the district and regional courts, elected by the gmina council for four years.' },
      ladder: [
        { id: 'asesor', name: 'Asesor sądowy', icon: '🎓', salary: ppp(130000), entry: true },
        { id: 'rejonowy', name: 'Sędzia sądu rejonowego', icon: '⚖️', salary: ppp(160000), after: 3 },
        { id: 'okregowy', name: 'Sędzia sądu okręgowego', icon: '🔨', salary: ppp(200000), after: 5 },
        { id: 'apelacyjny', name: 'Sędzia sądu apelacyjnego', icon: '📜', salary: ppp(240000), after: 6 },
        { id: 'sn', name: 'Sędzia Sądu Najwyższego', icon: '🏛️', salary: ppp(330000), after: 8 },
      ],
    },
  },
};
