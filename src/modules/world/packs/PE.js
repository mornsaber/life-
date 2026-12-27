/**
 * Peru, built on Mexico: a unitary presidential republic of 25 regions and Lima, with one
 * national police (the Policía Nacional del Perú, formed in 1988 from the Guardia Civil, the
 * Policía de Investigaciones and the Guardia Republicana), volunteer fire companies (the CGBVP),
 * the Ministerio Público, the ONP and the private AFPs, EsSalud and the SIS, free public
 * universities with their own admission exams, and a voluntary military service since 1999.
 * The Congress is bicameral again from July 2026 (Ley 31988): 60 senators and 130 deputies.
 *
 * Amounts are soles converted at about 2023 PPP (S/ 1.8 per US$), 2025 rules.
 * The history (the caudillos, Leguía's Oncenio, Odría, Velasco 1968–75, the Shining Path
 * 1980–2000, Fujimori 1990–2000) lives in world/Eras.js; the money of the day (the sol de oro,
 * the inti 1985–91, the nuevo sol) in data/currencies.js; the names of the day (the Guardia
 * Civil, the PIP, the IPSS, the unicameral Congress) in Eras.js RENAMES.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const PEN = 1.8;
const ppp = (local) => Math.round(local / PEN);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
const town = (c) => String(c).split(',')[0];
const region = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.006, salesTax: 0.18, rightToWork: false, cannabis: false, dui: { fineMult: 1.2, suspendYears: 3 }, minWage: ppp(5.6), population: 'medium', disasters: { earthquake: 0.03, flood: 0.03 }, ...extra });
const city = (name, icon, type, state, col, market, size, population, fare) => ({ name, icon, type, state, col, market, locality: 0.14, transit: type === 'Rural' ? 3 : size === 'small' ? 10 : 45, fare: type === 'Rural' ? 0 : ppp(fare), walkable: type !== 'Rural', size, population });
// Approximation: the Army's technicians and suboficiales sit between the sergeants, compressed to nine grades.
const ARMY_ENLISTED = ['Soldado (servicio militar voluntario)', 'Cabo', 'Sargento segundo', 'Sargento primero', 'Técnico de tercera', 'Técnico de segunda', 'Técnico de primera', 'Técnico jefe', 'Técnico jefe superior'];
// Approximation: the tenth rung is the general who is Commander-General of the Army.
const ARMY_OFFICERS = ['Subteniente', 'Teniente', 'Capitán', 'Mayor', 'Teniente coronel', 'Coronel', 'General de brigada', 'General de división', 'General de ejército', 'General de ejército (Comandante General del Ejército)'];
const NAVY_ENLISTED = ['Marinero', 'Cabo', 'Oficial de mar tercero', 'Oficial de mar segundo', 'Oficial de mar primero', 'Técnico tercero', 'Técnico segundo', 'Técnico primero', 'Técnico supervisor primero'];
const NAVY_OFFICERS = ['Alférez de fragata', 'Teniente segundo', 'Teniente primero', 'Capitán de corbeta', 'Capitán de fragata', 'Capitán de navío', 'Contralmirante', 'Vicealmirante', 'Almirante', 'Almirante (Comandante General de la Marina)'];
const AIR_OFFICERS = ['Alférez', 'Teniente', 'Capitán', 'Mayor', 'Comandante', 'Coronel', 'Mayor general', 'Teniente general', 'General del aire', 'General del aire (Comandante General de la FAP)'];
const POLICE_HQ = { Lima: 'Región Policial Lima', Arequipa: 'Región Policial Arequipa', Cusco: 'Región Policial Cusco', Trujillo: 'Región Policial La Libertad', Piura: 'Región Policial Piura', Iquitos: 'Región Policial Loreto', Ayacucho: 'Región Policial Ayacucho' };

export const PE = {
  id: 'PE',
  basedOn: 'MX',
  groups: [],
  agreements: ['ES', 'AR', 'CL', 'CO', 'EC', 'UY', 'BO', 'KR', 'CA'],
  licenceExchange: ['CO', 'CL', 'EC', 'BO', 'AR', 'ES'],
  peers: [],
  // The Andean Community and Mercosur residence (associated).
  freeMovement: ['CO', 'EC', 'BO', 'AR', 'BR', 'UY', 'PY', 'CL'],
  religion: { catholic: 76, evangelical: 14, none: 10 },
  farm: { price: 4000, unit: 'ha', plots: [1, 3, 5, 10, 25], prod: 0.5, grass: 0.8, drought: 1.1, flood: 1.1, crops: ['potatoes', 'corn', 'rice', 'vegetables', 'orchard', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Peru',
    flag: '🇵🇪',
    demonym: 'Peruvian',
    capital: 'Lima',
    emergency: '105 / 116 / 106',
    currency: { code: 'PEN', symbol: 'S/ ', perUsd: PEN },
    languages: ['Spanish', 'Quechua'],
    retirementAge: 65,
    informality: 0.72,
    tax: {
      // Renta de quinta categoría, 2025: seven UIT (S/ 5,350) deducted; 8% to 5 UIT, 14% to 20, 17% to 35, 20% to 45, 30% above.
      allowance: ppp(37450),
      brackets: [[ppp(26750), 0.08], [ppp(80250), 0.14], [ppp(80250), 0.17], [ppp(53500), 0.2], [Infinity, 0.3]],
      // 13% to the ONP, or about 12.5% to an AFP (10% fund, insurance and commission). EsSalud's 9% is the employer's.
      contributions: [{ name: 'Aporte al SNP (ONP) o al SPP (AFP)', rate: 0.13, from: 0, to: Infinity }],
      label: 'SUNAT',
    },
    // Approximation: the AFP account (most young workers); the ONP pays a pension after twenty years, at 65.
    pension: { kind: 'account', name: 'Pensión de jubilación (AFP / ONP)', rate: 0.1, growth: 0.04, cap: ppp(400000), annuity: 18, flat: 0, ages: [65, 65] },
    health: { name: 'EsSalud (for employees) or the SIS', short: 'EsSalud', deductible: 0, coinsurance: 0.2, oopMax: ppp(3000) },
    // The asignación familiar: 10% of the minimum wage, paid by the employer to workers with children under 18.
    childBenefit: { amount: ppp(1356), phaseOutFrom: Infinity, name: 'Asignación familiar (10% de la remuneración mínima)' },
    terms: {
      'Federal government': 'Gobierno central', 'National government': 'Gobierno central', 'State government': 'Gobierno Regional', 'Federal income tax': 'impuesto a la renta', 'State income tax': 'impuesto a la renta',
      'Social Security': 'ONP', '401(k)': 'aportes voluntarios a la AFP', IRA: 'aportes voluntarios con fin previsional', IRS: 'SUNAT', Medicaid: 'SIS (Seguro Integral de Salud)', Medicare: 'EsSalud', 'GI Bill': 'veterans\' education support',
      AFORE: 'AFP', IMSS: 'EsSalud', ISSSTE: 'EsSalud', Infonavit: 'Fondo MiVivienda', CDMX: 'Lima', SAT: 'SUNAT',
      'high school': 'colegio', 'High School': 'Colegio',
    },
    names: {
      male: ['José', 'Luis', 'Carlos', 'Jorge', 'Juan', 'Miguel', 'César', 'Raúl', 'Renzo', 'Diego', 'Alonso', 'Wilmer', 'Víctor', 'Percy', 'Julio', 'Santiago'],
      female: ['María', 'Rosa', 'Ana', 'Carmen', 'Lucía', 'Milagros', 'Ximena', 'Fiorella', 'Gabriela', 'Yesenia', 'Flor', 'Sofía', 'Luz', 'Elena', 'Valeria', 'Camila'],
      last: ['Quispe', 'Flores', 'Sánchez', 'Rodríguez', 'García', 'Mamani', 'Huamán', 'Rojas', 'Vargas', 'Chávez', 'Ramírez', 'Torres', 'Mendoza', 'Gutiérrez', 'Castillo', 'Condori'],
    },
    provinces: {
      'PE-LIM': region('Lima', { population: 'enterprise', disasters: { earthquake: 0.04, flood: 0.02 } }),
      'PE-ARE': region('Arequipa', { population: 'large', disasters: { earthquake: 0.05 } }),
      'PE-CUS': region('Cusco', { population: 'large', disasters: { earthquake: 0.03, flood: 0.03 } }),
      'PE-LAL': region('La Libertad', { population: 'large', disasters: { flood: 0.05 } }),
      'PE-PIU': region('Piura', { population: 'large', disasters: { flood: 0.07 } }),
      'PE-LOR': region('Loreto', { disasters: { flood: 0.06 } }),
      'PE-AYA': region('Ayacucho', { disasters: { earthquake: 0.03 } }),
    },
    cities: {
      lima: city('Lima', '🏛️', 'Capital region', 'PE-LIM', 0.46, 0.3, 'mega', [10000000, 11000000], 150),
      arequipa: city('Arequipa', '🌋', 'Major metro', 'PE-ARE', 0.42, 0.27, 'large', [1100000, 1100000], 100),
      cuscocity: city('Cusco', '🏔️', 'Mid-size city', 'PE-CUS', 0.4, 0.26, 'medium', [430000, 430000], 80),
      cusco: city('a mountain town near Cusco', '🦙', 'Rural', 'PE-CUS', 0.33, 0.2, 'small', [30000, 30000], 0),
      trujillo: city('Trujillo', '🏺', 'Coastal metro', 'PE-LAL', 0.4, 0.26, 'large', [900000, 1000000], 90),
      piura: city('Piura', '☀️', 'Mid-size city', 'PE-PIU', 0.38, 0.24, 'large', [500000, 500000], 80),
      iquitos: city('Iquitos', '🛶', 'River port', 'PE-LOR', 0.4, 0.25, 'medium', [480000, 480000], 0),
      ayacucho: city('Ayacucho', '⛪', 'Mid-size city', 'PE-AYA', 0.34, 0.2, 'medium', [220000, 220000], 60),
    },
    hometowns: ['lima', 'lima', 'lima', 'lima', 'lima', 'arequipa', 'arequipa', 'cuscocity', 'cusco', 'trujillo', 'trujillo', 'piura', 'iquitos', 'ayacucho'],
    population: { 'PE-LIM': 10.9e6, 'PE-ARE': 1.5e6, 'PE-CUS': 1.4e6, 'PE-LAL': 2.0e6, 'PE-PIU': 2.1e6, 'PE-LOR': 1.0e6, 'PE-AYA': 0.67e6 },
  },
  // Constitution of 1993 (as reformed in 2024): deputies at 25, senators at 45, the President at 35 for five
  // years, not again in the next term; regional governors and mayors may not be re-elected (2015).
  offices: {
    pe_mpa: { country: 'PE', name: 'Consejero regional', icon: '🏛️', level: 3, term: 4, termLimit: 0, salary: ppp(40000), minAge: 18, residency: 2, cost: ppp(30000), fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    pe_governor: { country: 'PE', name: 'Gobernador regional', icon: '⭐', level: 4, term: 4, termLimit: 1, salary: ppp(170000), minAge: 25, residency: 2, cost: ppp(800000), fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    pe_mp: { country: 'PE', name: 'Diputado', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: ppp(240000), minAge: 25, residency: 2, cost: ppp(250000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    pe_senator: { country: 'PE', name: 'Senador', icon: '🏛️', level: 4, term: 5, termLimit: 0, salary: ppp(240000), minAge: 45, residency: 2, cost: ppp(500000), statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    pe_president: { country: 'PE', name: 'President of Peru', icon: '🇵🇪', level: 5, term: 5, termLimit: 1, salary: ppp(190000), minAge: 35, residency: 1, cost: ppp(30000000), statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // The Nuevo Código Procesal Penal (2004, in force by district from 2006): oral trials before judges.
    JUSTICE: { trial: 'bench', sentence: 1, jail: (c) => `carceleta judicial de ${town(c)}`, prison: 'an INPE establecimiento penitenciario', legalAid: 'a defensor público (Ministerio de Justicia)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Procedimiento concursal (INDECOPI)', wait: 2 }, plan: { name: 'Plan de refinanciación (INDECOPI)', years: 3, wait: 2 }, homestead: 0, wildcard: ppp(3000), creditYears: 5 },
    // Peru abolished its inheritance tax in 1979.
    INHERITANCE: { name: 'no inheritance tax (abolished in 1979)', exemption: Infinity, brackets: [[Infinity, 0]] },
    UNEMPLOYMENT: { name: 'no unemployment insurance (the CTS deposit tides you over)', flat: 0, years: 0 },
    // The CTS (half a month's pay a year into a bank account) plus, on arbitrary dismissal, 1.5 months' pay a year up to twelve.
    SEVERANCE: { perYear: 0.125, base: 0 },
    DISABILITY: { name: 'Pensión de invalidez (ONP / AFP)', rate: 0.5, floor: ppp(6000), cap: ppp(60000), minYears: 3, odds: 0.55, stages: ['Comisión Médica (COMAFP / EsSalud)', 'Comisión Médica de Apelación', 'Juzgado de trabajo'] },
    // Recibos por honorarios: 8% withheld at source; no compulsory pension for the self-employed.
    SELF_EMPLOYED: { name: 'Renta de cuarta categoría (recibos por honorarios)', rate: 0.08, cap: Infinity },
    CREDIT: { name: 'Central de Riesgos de la SBS and Equifax (INFOCORP)', registry: true },
    SMALL_BIZ_LOAN: 'a caja municipal loan (with a COFIDE guarantee)',
    VETERANS: { orgs: ['Asociación de Licenciados de las Fuerzas Armadas', 'Asociación de Defensores de la Patria (Cenepa, 1995)'], care: 'the Hospital Militar Central and the FOSPEME' },
    STOCK_INDEX: 'S&P/BVL Peru General (Bolsa de Valores de Lima)',
    MORTGAGES: {
      closing: 0.03, stress: 0.03,
      products: {
        banco: { name: 'Crédito hipotecario (BCP, 20 años)', years: 20, rateAdj: 0.04, minDown: 0.2, minScore: 600, maxDti: 0.35 },
        mivivienda: { name: 'Nuevo Crédito MiVivienda (with the Bono del Buen Pagador)', years: 20, rateAdj: 0.03, minDown: 0.075, minScore: 550, maxDti: 0.35 },
      },
    },
    UNIONS: { police: null, fire: null, ems: 'Federación Médica Peruana', health: 'Federación Nacional Unificada de Trabajadores del Sector Salud (FENUTSSA)', education: 'SUTEP', public: 'CITE (Confederación Intersectorial de Trabajadores Estatales)', prisons: null, transport: 'CGTP (transporte)', rail: null, aviation: 'Sindicato de Tripulantes de Cabina LATAM Perú', pilots: 'Sindicato de Pilotos LATAM Perú', trades: 'Federación de Trabajadores en Construcción Civil (FTCCP)', industry: 'Federación Nacional de Trabajadores Mineros', retail: 'CGTP', hospitality: 'CGTP', services: 'CGTP', media: 'Asociación Nacional de Periodistas', tech: null, arts: 'Sindicato de Artistas Intérpretes del Perú', postal: 'Sindicato de Trabajadores de Serpost' },
    CADETS: { jrotc: 'colegio militar (Leoncio Prado)', seaCadets: 'colegio naval' },
    FOREIGN_SERVICE_EXAM: 'Concurso de admisión a la Academia Diplomática del Perú Javier Pérez de Cuéllar',
    PROSECUTORS: ['Ministerio Público (Fiscalía de la Nación)', 'Defensa Pública (Ministerio de Justicia)', 'INPE (medio libre)'],
    VOLUNTEER_SERVICES: { fire: 'Cuerpo General de Bomberos Voluntarios del Perú', police: null, sar: 'Defensa Civil (INDECI) volunteers', ambulance: null, wildland: null, auxiliary: null, cap: null, cert: 'INDECI brigadas de voluntarios', redcross: 'Cruz Roja Peruana', skiPatrol: null, mrc: null },
    // The CGBVP's grades, from the seccionario to the brigadier general who commands it.
    VOLUNTEER_RANKS: { fire: ['Aspirante', 'Seccionario', 'Subteniente', 'Teniente', 'Capitán', 'Teniente brigadier', 'Brigadier'] },
    VOLUNTEER_PARENTS: { fire: { name: 'the CGBVP company in {area}', level: 'national', funds: 0.5, grant: 'equipment from the Intendencia Nacional de Bomberos del Perú (INBP)' } },
    VOLUNTEER_MEDAL: 'Condecoración del Cuerpo General de Bomberos Voluntarios del Perú',
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'Aportes voluntarios con fin previsional (AFP)', roth: { name: 'Fondo mutuo', limit: ppp(60000) }, traditional: { name: 'Aportes voluntarios sin fin previsional (AFP)', limit: ppp(20000), share: 0.2 } },
    REFERENDUMS: {
      revocatoria: { name: 'Consulta popular de revocatoria del alcalde', icon: '🗳️', support: 0.35, effects: { services: -1 }, pitch: 'Recall the district mayor over the unfinished market.' },
    },
    ENTRANCE_EXAMS: { name: 'examen de admisión (San Marcos, UNI and the other public universities)', prep: { name: 'an academia preuniversitaria', cost: ppp(3000) }, weight: 0.95 },
    AVIATION_AUTHORITY: 'DGAC (Ministerio de Transportes y Comunicaciones)',
    COUNTY: 'Provincia',
    LONG_TERM_CARE: { name: 'family care (Pensión 65 for the poorest elderly)', covers: 0.05, safetyNet: 'Pensión 65 and the municipal DEMUNA' },
    WORKPLACE: { equality: 'SUNAFIL (labour inspectorate)', reservist: 'job protection for reservists called up', labourBoard: 'a juzgado especializado de trabajo' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'Radio digital + cámara corporal', 'Patrol sedan': 'Patrullero (Toyota Corolla)', 'Police SUV': 'Camioneta policial (Toyota Hilux)', 'Pumper engine': 'Autobomba', '100-ft aerial ladder truck': 'Escala telescópica',
      HMMWV: 'HMMWV', JLTV: 'HMMWV', 'M2 Bradley': 'BMP-1', Stryker: 'BTR-80', 'M1A2 Abrams': 'T-55', 'F-16': 'MiG-29', 'F-35A': 'Mirage 2000P', 'C-130J': 'C-27J Spartan', 'MH-60R Seahawk': 'AB-212', 'F/A-18E/F Super Hornet': 'MiG-29', 'AAV-7 amphibious assault vehicle': 'LAV II', 'MV-22 Osprey': 'Mi-171',
    },
    LOCAL_ENTITIES: { sole: 'Persona natural con negocio (RUS)', llc: 'SAC (Sociedad Anónima Cerrada)', ccorp: 'SA (Sociedad Anónima)' },
    PRIVATE_TITLES: { 'Junior Analyst': 'Analista junior', Analyst: 'Analista', 'Senior Analyst': 'Analista senior', 'Team Supervisor': 'Jefe de equipo', 'Operations Manager': 'Gerente de operaciones', Director: 'Subgerente', 'Senior Director': 'Gerente de división', 'Vice President': 'Vicepresidente', 'Chief Executive Officer': 'Gerente general', 'Store Manager': 'Administrador de tienda' },

    /* Schools and credentials */
    EDUCATION: {
      // Public universities charge no tuition (Constitution, art. 17); private ones do.
      tuition: { community: ppp(2500), technical: 0, online: ppp(3000), state: 0, private: ppp(15000), elite: ppp(35000) },
      loans: undefined,
      schools: { community: 'SENATI', technical: 'Universidad Nacional de Ingeniería (UNI)', online: 'Universidad Continental (virtual)', state: 'Universidad Nacional Mayor de San Marcos', private: 'Universidad del Pacífico', elite: 'Pontificia Universidad Católica del Perú', academy: 'Escuela Militar de Chorrillos Coronel Francisco Bolognesi' },
      words: { 'High School': 'Colegio', 'high-school diploma': 'certificado de estudios de secundaria', 'high school': 'colegio (secundaria)', GED: 'secundaria por educación básica alternativa (CEBA)' },
      licenses: {
        'State Bar License': 'Título de abogado + colegiatura (Colegio de Abogados)', 'Medical License (MD)': 'Médico cirujano + SERUMS + colegiatura (Colegio Médico del Perú)', 'Board Certification': 'Título de especialista (residentado médico)', 'Certified Public Accountant (CPA)': 'Contador público colegiado',
        'Peace Officer (POST Basic Academy)': 'Escuela de Educación Superior Técnico Profesional PNP', 'Registered Nurse (RN)': 'Licenciado en enfermería (Colegio de Enfermeros)', 'Commercial Driver License (Class A)': 'Licencia de conducir A-IIIc', 'Commercial Driver License (Class B)': 'Licencia de conducir A-IIIb',
        'Driver\'s License (Class D)': 'Licencia de conducir A-I', 'Learner\'s Permit': 'escuela de conductores', 'Professional Engineer (PE)': 'Ingeniero colegiado (CIP)', 'EMT (NREMT)': 'Técnico en emergencias', 'Paramedic (NRP)': 'Técnico en atención prehospitalaria (SAMU)', 'Pharmacist License (NAPLEX + MPJE)': 'Químico farmacéutico colegiado',
      },
    },
    SHORT_CYCLE: 'Profesional técnico (instituto de educación superior)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Licencia de conducir A-I', 'Heavy goods vehicle licence (articulated)': 'Licencia A-IIIc', 'Heavy goods vehicle licence (rigid)': 'Licencia A-IIb', 'Bus & coach licence': 'Licencia A-IIIb', 'Security licence': 'Carné de vigilante (SUCAMEC)', 'Construction site safety card': 'Curso de seguridad en obra (SENCICO)' },
    PROFESSIONAL_DEGREES: { jd: 'Derecho (six years) + título de abogado', md: 'Medicina humana (seven years, with the internado)' },
    UNDERGRAD_ENTRY: { jd: 6, md: 7 },
    APPRENTICESHIP_SYSTEMS: { name: 'Formación dual (SENATI)', years: 3, pay: ppp(9000), exam: 'título de profesional técnico' },
    MEDICAL_SYSTEMS: { foundation: 1, foundationTitle: 'Médico SERUMS (servicio rural y urbano marginal)', allocation: { name: 'the Examen Nacional de Medicina and the residentado médico exam (CONAREME)', kind: 'ranking', comp: 0.85 }, training: 1 },
    LAW_SYSTEMS: { split: false, silk: null, training: 'the título de abogado (thesis or exam) and the colegiatura' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Visa de vacaciones y trabajo', odds: 0.9, years: 1, fee: 60, once: true, partners: { AU: 30, NZ: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Calidad migratoria de trabajador residente (carné de extranjería)', odds: 0.7, years: 1, degree: false, fee: 120 },
        transfer: { name: 'Calidad migratoria de trabajador designado', odds: 0.85, years: 1, fee: 120 },
        student: { name: 'Calidad migratoria de estudiante', odds: 0.9, years: 1, postStudy: 0, fee: 80 },
        family: { name: 'Residencia por reunificación familiar', odds: 0.9, years: 2, fee: 80 },
        retiree: { name: 'Calidad migratoria de rentista', odds: 0.85, amount: ppp(12000), minAge: 18, years: 2, fee: 120 },
      },
      pr: { name: 'Calidad migratoria de residente permanente', years: 3, fee: 100 },
      // Ley 26574: nationality after two years' residence.
      nat: { years: 2, married: 2, needsPR: false, fromArrival: true, prMin: 0, fee: 100 },
      dualIn: true, dualOut: true, birthright: true, prLapse: 2,
      intlTuition: { mult: 1 },
    },
    // Venezuelans: the Permiso Temporal de Permanencia (PTP, 2017) and the carné CPP (2021).
    ASYLUM: { name: 'Solicitud de refugio (Comisión Especial para los Refugiados, Cancillería)', odds: 0.05, decision: 3, workAfter: 0.25, prYears: 3, support: 0, temporary: 'Carné de Permiso Temporal de Permanencia (CPP)' },
    LICENCE_EXCHANGE: ['CO', 'CL', 'EC', 'BO', 'AR', 'ES'],
    OVERSTAY_BAN: 1,
    BIRTH_REGISTRATION: { name: 'inscripción en el RENIEC at a Peruvian consulate', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Residencia por reunificación familiar (padres)', needs: 'resident', odds: 0.85, wait: 1, fee: 80 },
    DIASPORA: { share: 0.05, from: [['VE', 8], ['CO', 1], ['chinese', 1], ['JP', 1]] },
    PEERS: [],

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `Consejo Regional de ${p}`, seats: 15, presiding: 'Consejero delegado', office: 'pe_mpa', exec: 'Gobernador regional', execOffice: 'pe_governor', veto: false },
      lower: { name: 'Cámara de Diputados', seats: 130, presiding: 'Presidente de la Cámara de Diputados', office: 'pe_mp' },
      upper: { name: 'Senado de la República', seats: 60, presiding: 'Presidente del Senado (y del Congreso)', office: 'pe_senator' },
      exec: 'President of Peru', execOffice: 'pe_president', veto: true,
    },
    PARTY_NAMES: { labor: 'Perú Libre', business: 'Fuerza Popular' },
    CORPORATE_RATE: 0.295,
    HEALTH_SYSTEMS: { wait: 6, waitName: 'cita en EsSalud (the queue at dawn)', private: { name: 'EPS / seguro privado (Pacífico, Rímac)', premium: ppp(2500), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military'], association: [] },
    AGENCIES: {
      fbi: { name: 'DIRINCRI (Dirección de Investigación Criminal, PNP)', employers: ['DIRINCRI — Lima', 'DIVINCRI — Arequipa'], titles: { trainee: 'Alumno (Escuela de Oficiales PNP)', agent: 'Suboficial de tercera (pesquisa)', senior: 'Suboficial de primera (pesquisa)', bau: 'Perito criminalístico (DIRCRI)', ssa: 'Capitán (jefe de departamento)', asac: 'Mayor', sac_cmd1: 'Comandante', sac_cmd2: 'Coronel (jefe de división)', sac_cmd3: 'General (director)', sac: 'Director de Investigación Criminal' } },
      usss: { name: 'Casa Militar / División de Seguridad Presidencial (PNP)', employers: ['Palacio de Gobierno'] },
      dea: { name: 'DIRANDRO (Dirección Antidrogas, PNP)', employers: ['DIRANDRO — Lima', 'DIRANDRO — base de Pichari (VRAEM)'] },
      borderPatrol: { name: 'Superintendencia Nacional de Migraciones', employers: ['Migraciones — Aeropuerto Jorge Chávez', 'Migraciones — Puesto de control de Santa Rosa (Tacna)'] },
      tsa: { name: 'Lima Airport Partners security / PNP aeroportuaria', employers: ['Aeropuerto Internacional Jorge Chávez'] },
      federalPrisons: { name: 'INPE (Instituto Nacional Penitenciario)', employers: ['Establecimiento Penitenciario de Lurigancho', 'Establecimiento Penitenciario Miguel Castro Castro', 'Establecimiento Penitenciario de Mujeres de Chorrillos'] },
      postal: { name: 'Serpost', employers: ['Serpost — centro de clasificación, Lima'] },
      benefitsClaims: { name: 'ONP (Oficina de Normalización Previsional)', employers: ['ONP — centro de atención'] },
      caseOfficer: { name: 'Dirección Nacional de Inteligencia (DINI)', employers: ['DINI — Lima'] },
      intelligence: { name: 'Dirección Nacional de Inteligencia (DINI)', employers: ['DINI — Lima'] },
      sigint: { name: 'Segunda División del Comando Conjunto (inteligencia)', employers: ['Comando Conjunto de las Fuerzas Armadas — Lima'] },
      meteorology: { name: 'SENAMHI', employers: ['SENAMHI — Lima'] },
      regulatory: { name: 'Financial Regulation (SBS · BCRP · SUNAT)', employers: ['Superintendencia de Banca, Seguros y AFP', 'Banco Central de Reserva del Perú', 'SUNAT'] },
      foreignService: { name: 'Ministerio de Relaciones Exteriores (Torre Tagle)', employers: ['Palacio de Torre Tagle — Lima'] },
      parkService: { name: 'SERNANP (guardaparques)', employers: ['Parque Nacional del Manu', 'Parque Nacional Huascarán', 'Santuario Histórico de Machu Picchu'] },
      airTrafficControl: { name: 'CORPAC air traffic control', employers: ['Centro de Control de Área Lima', 'Torre de control Jorge Chávez'] },
      nationalLab: { name: 'Instituto Geofísico del Perú / IPEN', employers: ['Instituto Geofísico del Perú', 'Instituto Peruano de Energía Nuclear'] },
      oig: { name: 'Contraloría General de la República', employers: ['Contraloría General de la República — Lima'] },
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, stateFire: null, gameWarden: null, probation: null,
      education: { name: 'Instituciones educativas públicas (UGEL)', employer: (c) => `colegio nacional en ${town(c)} (UGEL)`, titles: { sub: 'Docente contratado', teacher: 'Docente nombrado (escala I)', senior: 'Docente (escala IV, carrera pública magisterial)', coach: 'Docente de educación física', specialist: 'Psicólogo del colegio', chair: 'Coordinador pedagógico', ap: 'Subdirector', principal: 'Director de la institución educativa', director: 'Especialista de la UGEL', assistantSuper: 'Director de la UGEL', ...cmd('superintendent', ['Director regional de educación', 'Viceministro de Gestión Pedagógica'], 'Ministro de Educación') } },
      municipalAdmin: { name: 'Municipalidad', employer: (c) => `Municipalidad de ${town(c)}`, titles: { clerk: 'Auxiliar administrativo', deputyClerk: 'Técnico administrativo', cityClerk: 'Secretario general', analyst: 'Especialista', seniorAnalyst: 'Especialista senior', financeDirector: 'Gerente de Administración y Finanzas', manager: 'Gerente de área', acm: 'Gerente municipal', ...cmd('cityManager', ['Regidor (elected)'], 'Alcalde (elected)') } },
      police: {
        name: 'Policía Nacional del Perú (PNP)', employer: (c) => `${POLICE_HQ[town(c)] ?? 'Región Policial'} — Comisaría PNP de ${town(c)}`,
        titles: { recruit: 'Alumno (Escuela de Educación Superior Técnico Profesional PNP)', officer: 'Suboficial de tercera', senior: 'Suboficial de segunda', detective: 'Suboficial de primera (investigaciones)', seniorDetective: 'Suboficial técnico (investigaciones)', detSergeant: 'Suboficial brigadier (DEPINCRI)', detLieutenant: 'Teniente (DEPINCRI)', detCaptain: 'Capitán (jefe del DEPINCRI)', sergeant: 'Suboficial superior', lieutenant: 'Teniente', captain: 'Capitán', deputyChief: 'Mayor (comisario)', ...cmd('chief', ['Comandante', 'Coronel (jefe de división)', 'General (jefe de región policial)'], 'Teniente general (Comandante General de la PNP)') },
      },
      corrections: { name: 'INPE', employer: (c) => `Establecimiento penitenciario de ${town(c)} (INPE)` },
      fire: {
        name: 'Cuerpo General de Bomberos Voluntarios del Perú (CGBVP)', employer: (c) => `Compañía de Bomberos de ${town(c)} (CGBVP)`,
        titles: { recruit: 'Aspirante', firefighter: 'Seccionario', engineer: 'Seccionario (piloto de máquina)', inspector: 'Inspector técnico de seguridad en edificaciones (municipal)', investigator: 'Perito en investigación de incendios', lieutenant: 'Subteniente', captain: 'Teniente', battalion: 'Capitán (primer jefe de compañía)', deputyChief: 'Teniente brigadier', ...cmd('chief', ['Brigadier (comandante departamental)', 'Brigadier mayor'], 'Brigadier general (Comandante General del CGBVP)') },
      },
      ems: {
        name: 'SAMU (106)', employer: (c, s) => (s === 'PE-LIM' ? 'Programa Nacional SAMU — Lima' : `SAMU — ${town(c)}`),
        titles: { emt: 'Técnico en emergencias', paramedic: 'Técnico de ambulancia (SAMU)', criticalCare: 'Enfermero de ambulancia tipo III', flight: 'Enfermero de evacuación aeromédica', fto: 'Instructor de emergencias', supervisor: 'Coordinador de turno', captain: 'Jefe de base', deputy: 'Médico regulador', ...cmd('chief', ['Director del SAMU', 'Viceministro de Prestaciones'], 'Ministro de Salud') },
      },
      dispatch: { name: 'Central 105 (PNP)', employer: (c) => `Central 105 — ${town(c)}`, titles: { trainee: 'Operador en capacitación', telecommunicator: 'Operador de la Central 105', senior: 'Operador despachador', training: 'Instructor', supervisor: 'Jefe de turno', ...cmd('director', ['Jefe de la central', 'Director de Tecnologías de la Información PNP'], 'Comandante General de la PNP') } },
      prosecution: { name: 'Ministerio Público', employer: (c) => `Fiscalía Provincial Penal de ${town(c)}`, titles: { clerk: 'Asistente en función fiscal', ada: 'Fiscal adjunto provincial', senior: 'Fiscal provincial', trial: 'Fiscal superior', chiefDeputy: 'Fiscal adjunto supremo', ...cmd('first', ['Fiscal supremo'], 'Fiscal de la Nación') } },
      revenue: { name: 'SUNAT', employer: (c) => `SUNAT — Intendencia Regional ${town(c)}`, titles: { agent: 'Auxiliar de fiscalización', auditor: 'Auditor tributario', senior: 'Auditor senior', fraud: 'Oficial de aduanas', supervisor: 'Supervisor', commissioner: 'Intendente regional' } },
    }),
    NATIONAL_SERVICES: ['police'],
    POLICE_UNITS: { k9: 'Unidad de Canes PNP', swat: 'SUAT (Subunidad de Acciones Tácticas)', traffic: 'División de Tránsito / Policía de Carreteras', narcotics: 'DIRANDRO', gang: 'DIRINCRI (crimen organizado)', negotiator: 'Negociador (DIROES)', sro: 'Policía comunitaria (juntas vecinales)', instructor: 'Escuela de Oficiales PNP, Chorrillos', ia: 'Inspectoría General PNP', protection: 'DIROES (Dirección de Operaciones Especiales)' },
    POLICE_BUREAUS: { homicide: 'División de Homicidios (DIRINCRI)', svu: 'Comisaría de Familia', property: 'División de Robos', robbery: 'División de Robos', cyber: 'División de Investigación de Delitos de Alta Tecnología (DIVINDAT)' },
    DIRECT_ENTRY: { police: [{ id: 'cadetInspector', name: 'Cadete (Escuela de Oficiales PNP)', levelId: 'lieutenant', education: 'highschool', maxAge: 24, odds: 0.12, school: 'the Escuela de Oficiales de la Policía Nacional del Perú, Chorrillos' }] },

    /* The armed forces (Fuerzas Armadas del Perú) */
    FORCES: {
      pay: 0.3, exposure: 0.15,
      // Compulsory service ended in 1999 (Ley 27178); the 2008 law allows a sorteo that has never been applied.
      conscription: null,
      branches: {
        army: { name: 'Ejército del Perú', icon: '🇵🇪', motto: 'Ejército del Perú, desde 1821', basic: 'instrucción básica (servicio militar voluntario) at a battalion', officerSchool: 'the Escuela Militar de Chorrillos Coronel Francisco Bolognesi', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        navy: { name: 'Marina de Guerra del Perú', icon: '⚓', motto: 'Marina de Guerra del Perú', basic: 'the Centro de Instrucción Técnica y Entrenamiento Naval (CITEN), Callao', officerSchool: 'the Escuela Naval del Perú, La Punta', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Fuerza Aérea del Perú (FAP)', icon: '✈️', motto: 'Fuerza Aérea del Perú', basic: 'the Escuela de Suboficiales FAP, Lima', officerSchool: 'the Escuela de Oficiales de la FAP, Las Palmas', enlisted: ARMY_ENLISTED, officer: AIR_OFFICERS },
        marines: { name: 'Infantería de Marina del Perú', icon: '⚓', motto: 'Marina de Guerra del Perú', basic: 'the Escuela de Infantería de Marina, Ancón', officerSchool: 'the Escuela Naval del Perú, La Punta', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        guard: { name: 'Reserva del Ejército del Perú', icon: '🛡️', motto: 'Ejército del Perú, desde 1821', basic: 'instrucción de reservistas', officerSchool: 'the Escuela Militar de Chorrillos (oficiales de reserva)', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['lima', 'Cuartel General del Ejército (el Pentagonito), San Borja'], ['lima', 'Fuerte Rímac'], ['ayacucho', 'Comando Especial VRAEM (Pichari)'], ['cuscocity', 'V Brigada de Montaña, Cusco'], ['piura', 'I División de Ejército, Piura'], ['arequipa', 'III División de Ejército, Arequipa']],
        navy: [['lima', 'Base Naval del Callao'], ['iquitos', 'Comandancia de la Fuerza de Operaciones de la Amazonía, Iquitos']],
        airforce: [['lima', 'Base Aérea Las Palmas'], ['arequipa', 'Ala Aérea N.º 3, La Joya'], ['piura', 'Ala Aérea N.º 1, Talara']],
        marines: [['lima', 'Fuerza de Infantería de Marina, Ancón'], ['iquitos', 'Batallón Fluvial de Infantería de Marina, Iquitos']],
        guard: [['lima', 'Fuerte Rímac']],
      },
      overseas: {
        army: [['Central African Republic', 'UN mission (MINUSCA)', 1, false], ['Antarctica', 'Estación Machu Picchu', 1, false]],
        navy: [['Antarctica', 'BAP Carrasco (campaña antártica)', 1, false]],
        airforce: [['Central African Republic', 'UN mission (MINUSCA), air component', 1, false]],
        marines: [['Central African Republic', 'UN mission (MINUSCA)', 1, false]],
      },
    },
    MIL_SPECIAL: {
      drill: { names: 'Instructor de soldados' },
      recruiter: { names: 'Oficina de Registro Militar (servicio militar voluntario)' },
      honorGuard: { names: 'Regimiento de Caballería Mariscal Domingo Nieto (Escolta del Presidente)', desc: 'The Dragoons of the Palacio de Gobierno and the changing of the guard on the Plaza de Armas.' },
      rotc: { names: { army: 'Instructor, Colegio Militar Leoncio Prado' }, desc: 'Train the cadets of a colegio militar.' },
      joint: { names: 'Oficial del Comando Conjunto de las Fuerzas Armadas' },
      fellow: { names: 'Investigador, Centro de Altos Estudios Nacionales (CAEN)' },
      commissioning: 'the curso de oficiales de servicios for technicians',
      chiefs: { army: 'Comandante General del Ejército', navy: 'Comandante General de la Marina', airforce: 'Comandante General de la Fuerza Aérea', marines: 'Comandante General de la Fuerza de Infantería de Marina' },
      chairman: 'Jefe del Comando Conjunto de las Fuerzas Armadas',
    },
    PME: { enlisted: ['Curso de cabo', 'Escuela Técnica del Ejército (ETE)', 'Curso de técnico', 'Curso de técnico jefe', 'Curso de técnico jefe superior'], officer: ['Curso de capitanes', 'Escuela Superior de Guerra del Ejército', 'Centro de Altos Estudios Nacionales (CAEN)'] },
    QUALS: { airborne: 'Curso de paracaidismo militar', rangerSchool: 'Curso de comandos (Escuela de Comandos, Chorrillos)', jumpmaster: 'Curso de jefe de salto', pathfinder: 'Curso de contrasubversión', combatDiver: 'Curso de buzo táctico', dli: 'Curso de idiomas', instructor: 'Curso de instructor', sere: 'Curso de supervivencia en selva', expertBadge: 'Curso de selva (Escuela de Selva, Iquitos)' },
    SOF: {
      ranger: sf('Comandos del Ejército', 'the curso de comandos', 'Escuela de Comandos del Ejército, Chorrillos', 'comando badge', 'The Army\'s commandos: the 1997 Chavín de Huántar rescue was theirs.', ['an operation against the Shining Path remnant in the VRAEM', 'a hostage-rescue standby in Lima']),
      seal: sf('Fuerza de Operaciones Especiales (FOES)', 'the curso de comandos anfibios', 'Fuerza de Operaciones Especiales, Callao', 'FOES badge', 'The Navy\'s special operations and combat divers.', ['a river operation in the Amazon', 'a coastal interdiction']),
      pararescue: sf('Fuerzas Especiales de la FAP', 'the FAP special forces course', 'Grupo de Fuerzas Especiales FAP', 'FAP special forces badge', 'Airfield security and combat rescue.', ['a rescue in the Andes']),
    },
    BILLETS: { ground: { member: 'Soldado', teamLeader: 'Cabo (jefe de equipo)', squadLeader: 'Sargento (jefe de escuadra)', platoonSergeant: 'Técnico de sección', opsNco: 'Técnico de operaciones', firstSergeant: 'Técnico de compañía', seniorStaffNco: 'Técnico jefe del batallón', csm: 'Técnico jefe superior de la brigada', platoonLeader: 'Jefe de sección', xo: 'Segundo comandante de compañía', companyCommander: 'Comandante de compañía', staff: 'Oficial de operaciones (S3)', battalionCommander: 'Comandante de batallón', higher: 'Estado mayor de la brigada', units: { squad: 'Escuadra', platoon: 'Sección', company: 'Compañía', battalion: 'Batallón' } } },
    MIL_UNITS: { ground: ['Regimiento Mariscal Domingo Nieto', 'Batallón de Comandos N.º 19', 'Brigada de Fuerzas Especiales', 'División de Selva (Iquitos)'], naval: ['BAP Almirante Grau', 'BAP Guise', 'BAP Unión (training ship)', 'BAP Carrasco'], air: ['Grupo Aéreo N.º 6 (MiG-29)', 'Grupo Aéreo N.º 8 (transport)', 'Grupo Aéreo N.º 2 (helicopters)'], marines: ['Fuerza de Infantería de Marina', 'Batallón de Infantería de Marina N.º 1'] },
    MIL_SUMMARY: 'a sanción disciplinaria (Ley del Régimen Disciplinario de las Fuerzas Armadas)',
    SERVICE_TERMS: { maxYears: { enlisted: 30, officer: 35 }, ages: { enlisted: 55, officer: 60, flag: 64 }, join: { enlisted: [18, 25], officer: [16, 22] }, name: 'tiempo de servicio' },
    MILITARY_JUSTICE: { code: 'the Código Penal Militar Policial', court: 'the Fuero Militar Policial', prison: 'a centro de reclusión militar', counsel: 'abogado defensor' },
    VETTING: { form: 'acreditación de seguridad (DINI)', publicTrust: 'Reservado', secret: 'Secreto', topSecret: 'Secreto (máximo)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Escuela Militar de Chorrillos', navy: 'Escuela Naval del Perú', airforce: 'Escuela de Oficiales de la FAP' },
    COMBAT_TEMPO: 0.2,
    MIL_PENSIONS: { name: 'Pensión de retiro (Caja de Pensiones Militar Policial)', rate: 0.03, cap: 1.0, vest: 20, immediate: { enlisted: 20, officer: 20 }, deferredAge: 65 },
    THEATERS: [
      { id: 'vraem', name: 'operations in the VRAEM valley', adversary: 'the Militarizado Partido Comunista (Shining Path remnant) and drug traffickers', intensity: 1, home: 0.05, weight: 15, internal: true },
      { id: 'peacekeeping', name: 'a UN peacekeeping mission that turned into combat', adversary: 'militias', intensity: 1, home: 0, weight: 8 },
    ],
    WAR_START_CHANCE: 0.003,
    // Approximation: the Army's decorations stand in for the three services'.
    MEDALS: {
      moh: { name: 'Orden Militar de Ayacucho (Gran Cruz)', ribbon: R('#d91023', '#fff', '#d91023') }, serviceCross: { name: 'Cruz Peruana al Mérito Militar (distintivo rojo)' }, silverStar: { name: 'Cruz Peruana al Mérito Militar' },
      dsm: { name: 'Orden Militar de Ayacucho (Comendador)' }, legionOfMerit: { name: 'Orden Militar de Ayacucho (Oficial)' }, bronzeStar: { name: 'Condecoración por Acción Distinguida' }, purpleHeart: { name: 'Distintivo de herido en acción de armas' },
      msm: { name: 'Medalla por años de servicio' }, commendation: { name: 'Felicitación del Comandante General' }, achievement: { name: 'Felicitación' },
      combatAction: { name: 'Distintivo de Pacificación Nacional' }, goodConduct: { name: 'Distintivo de buena conducta' }, humanitarian: null, expeditionary: { name: 'United Nations Medal (MINUSCA)' }, ndsm: null,
    },
    // The Order of the Sun of Peru (1821) and the Order of Merit for Distinguished Services (1950).
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'meritoCab', name: 'Orden al Mérito por Servicios Distinguidos (Caballero)', min: 40, ribbon: R('#d91023', '#fff', '#d91023') },
        { id: 'meritoOf', name: 'Orden al Mérito por Servicios Distinguidos (Oficial)', min: 90, ribbon: R('#d91023', '#fff', '#d91023') },
        { id: 'meritoCom', name: 'Orden al Mérito por Servicios Distinguidos (Comendador)', min: 140, ribbon: R('#d91023', '#fff', '#d91023') },
        { id: 'solGranOf', name: 'Orden El Sol del Perú (Gran Oficial)', min: 200, ribbon: R('#ffd100', '#d91023', '#ffd100') },
        { id: 'solGranCruz', name: 'Orden El Sol del Perú (Gran Cruz)', min: 270, ribbon: R('#ffd100', '#d91023', '#ffd100') },
      ],
    },
    PARDON: 'the President (indulto)',
    BENCHES: {
      route: 'career', appointedBy: 'the Junta Nacional de Justicia (the Consejo Nacional de la Magistratura before 2019)', retire: 70,
      school: { name: 'the Programa de Formación de Aspirantes at the Academia de la Magistratura (AMAG)', exam: 'the Junta Nacional de Justicia\'s concurso', years: 1, maxAge: 60, practiceInstead: 0, minSmarts: 60 },
      ladder: [
        { id: 'pazLetrado', name: 'Juez de paz letrado', icon: '🔨', salary: ppp(90000), minYears: 2, entry: true },
        { id: 'especializado', name: 'Juez especializado', icon: '⚖️', salary: ppp(130000), minYears: 5, entry: true },
        { id: 'superior', name: 'Juez superior (Corte Superior de Justicia)', icon: '📜', salary: ppp(180000), minYears: 10 },
        { id: 'supremo', name: 'Juez supremo (Corte Suprema de Justicia de la República)', icon: '🏛️', salary: ppp(250000), minYears: 15 },
      ],
    },
  },
};
