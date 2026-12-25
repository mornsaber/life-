/**
 * Argentina, built on Mexico: a presidential federation of 23 provinces and the
 * autonomous City of Buenos Aires. Each province runs its own police (patrol and
 * investigations in one body), courts, prosecutors and prisons; the nation has the
 * Federal Police, the Gendarmería, the Prefectura and the Federal Penitentiary
 * Service. Health runs on the union-run obras sociales, the free public hospitals
 * and private prepagas; public universities charge no fees; anyone born on
 * Argentine soil is Argentine. The draft (la colimba) ended in 1995 (Conscription.js
 * ERA_CONSCRIPTION); the Malvinas, the junta and the crises are told as episodes
 * (RegionalEpisodes / LatinAmericaEpisodes) and the parties of each era live in
 * politics/PartySystem.js.
 *
 * Amounts are written in US dollars at purchasing-power parity, at the same
 * ARS 300 per US$ the country entry has always used (money-of-the-day FX for the
 * peso's many redenominations lives in data/currencies.js, untouched).
 * Approximation: Argentina's PPP factor moves monthly with inflation, so sums are
 * set from the shape of the 2025 rules (who pays, at what share of pay) rather than
 * from converting nominal pesos.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const ARS = 300;
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
// Provinces levy Ingresos Brutos on business turnover and a property tax (inmobiliario); no provincial income tax.
const prov = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.007, salesTax: 0.21, rightToWork: false, cannabis: false, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: 3, population: 'medium', disasters: {}, ...extra });
const town = (c) => String(c).split(',')[0];
/** The police of each province (and of the City since 2017; the Federal Police patrolled it before). */
const POLICE = { 'AR-C': 'Policía de la Ciudad', 'AR-B': 'Policía de la Provincia de Buenos Aires', 'AR-X': 'Policía de la Provincia de Córdoba', 'AR-S': 'Policía de Santa Fe', 'AR-M': 'Policía de Mendoza', 'AR-T': 'Policía de Tucumán', 'AR-A': 'Policía de la Provincia de Salta', 'AR-Q': 'Policía de la Provincia del Neuquén', 'AR-U': 'Policía del Chubut', 'AR-V': 'Policía de Tierra del Fuego' };
const police = (s, sn) => POLICE[s] ?? `Policía de ${sn}`;
const PRISONS = { 'AR-B': 'Servicio Penitenciario Bonaerense', 'AR-X': 'Servicio Penitenciario de Córdoba', 'AR-C': 'Servicio Penitenciario Federal' };
const ARMY_OFFICERS = ['Subteniente', 'Teniente', 'Teniente primero', 'Capitán', 'Mayor', 'Teniente coronel', 'Coronel', 'General de brigada', 'General de división', 'Teniente general'];
const ARMY_ENLISTED = ['Soldado voluntario', 'Cabo', 'Cabo primero', 'Sargento', 'Sargento primero', 'Sargento ayudante', 'Suboficial auxiliar', 'Suboficial principal', 'Suboficial mayor'];
// The Armada has seven enlisted grades; the top rungs repeat Suboficial mayor in its senior posts.
// The Armada's ladder has three corporals (segundo, primero, principal) below its four suboficiales.
const NAVY_ENLISTED = ['Marinero (voluntario)', 'Cabo segundo', 'Cabo primero', 'Cabo principal', 'Suboficial segundo', 'Suboficial primero', 'Suboficial principal', 'Suboficial mayor', 'Suboficial mayor de la Armada'];
const NAVY_OFFICERS = ['Guardiamarina', 'Teniente de corbeta', 'Teniente de fragata', 'Teniente de navío', 'Capitán de corbeta', 'Capitán de fragata', 'Capitán de navío', 'Contraalmirante', 'Vicealmirante', 'Almirante'];
const AIR_OFFICERS = ['Alférez', 'Teniente', 'Primer teniente', 'Capitán', 'Mayor', 'Vicecomodoro', 'Comodoro', 'Brigadier', 'Brigadier mayor', 'Brigadier general'];

export const AR = {
  id: 'AR',
  basedOn: 'MX',
  groups: [],
  // Bilateral social-security agreements (and the Mercosur multilateral one with BR, UY, PY).
  agreements: ['ES', 'IT', 'PT', 'FR', 'BR', 'CL', 'UY', 'PY', 'GR', 'BE'],
  licenceExchange: ['ES', 'IT', 'BR', 'CL', 'UY', 'PY'],
  peers: [],
  // The Mercosur Residence Agreement (2002, in force 2009): residence by nationality alone.
  freeMovement: ['BR', 'UY', 'PY', 'BO', 'CL', 'PE', 'CO', 'EC'],
  religion: { catholic: 63, evangelical: 15, none: 19, sunni: 1, conservativeJewish: 1, orthodoxChristian: 1 },
  farm: { price: 4000, unit: 'ha', plots: [100, 250, 500, 1000, 2500], prod: 0.85, grass: 1.2, drought: 1.2, flood: 0.9, crops: ['soybeans', 'corn', 'wheat', 'barley', 'vineyard', 'orchard', 'hay', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Argentina',
    flag: '🇦🇷',
    demonym: 'Argentine',
    capital: 'Buenos Aires',
    emergency: '911',
    currency: { code: 'ARS', symbol: '$', perUsd: ARS },
    languages: ['Spanish'],
    retirementAge: 65,
    informality: 0.4,
    tax: {
      // Impuesto a las Ganancias (cuarta categoría), 2025: the mínimo no imponible and the deducción
      // especial leave most employees untaxed; then nine bands from 5% to 35%.
      allowance: 35000,
      brackets: [[2500, 0.05], [2500, 0.09], [2500, 0.12], [5000, 0.15], [7500, 0.19], [15000, 0.23], [22500, 0.27], [30000, 0.31], [Infinity, 0.35]],
      // Employee contributions: 11% SIPA pension, 3% PAMI (INSSJP), 3% obra social, up to the base imponible máxima.
      contributions: [{ name: 'SIPA (jubilación)', rate: 0.11, from: 0, to: 70000 }, { name: 'PAMI (INSSJP)', rate: 0.03, from: 0, to: 70000 }, { name: 'Obra social', rate: 0.03, from: 0, to: 70000 }],
      label: 'ARCA',
    },
    // Jubilación ordinaria (Ley 24.241): 30 years of contributions; women at 60, men at 65. The PBU
    // (a flat universal part) plus about 1.5% of the last ten years' average pay per year of service.
    pension: { kind: 'cpp', name: 'Jubilación ordinaria (SIPA · ANSES)', years: 30, cap: 70000, replace: 0.45, flat: 3500, ages: [60, 65] },
    health: { name: 'the obra social and the public hospitals', short: 'the obra social', deductible: 0, coinsurance: 0.2, oopMax: 1500 },
    // Asignación Universal por Hijo (2009) for informal and unemployed parents; the asignación familiar for employees.
    childBenefit: { amount: 1500, phaseOutFrom: 30000, name: 'Asignación Universal por Hijo / asignación familiar' },
    terms: {
      'Federal government': 'Gobierno nacional', 'National government': 'Gobierno nacional', 'State government': 'Gobierno provincial', 'Federal income tax': 'Impuesto a las Ganancias', 'State income tax': 'Ingresos Brutos',
      'Social Security': 'jubilación (ANSES)', '401(k)': 'plan de retiro empresarial', IRA: 'seguro de retiro', IRS: 'ARCA', Medicaid: 'hospital público', Medicare: 'PAMI', 'GI Bill': 'veterans\' education support',
      AFORE: 'jubilación (SIPA)', IMSS: 'obra social', ISSSTE: 'obra social estatal', Infonavit: 'Procrear', CDMX: 'Buenos Aires',
      'high school': 'secundario', 'High School': 'Secundario',
    },
    names: {
      male: ['Santiago', 'Mateo', 'Juan', 'Lucas', 'Martín', 'Nicolás', 'Facundo', 'Matías', 'Agustín', 'Tomás', 'Gonzalo', 'Diego', 'Joaquín', 'Benjamín', 'Bautista', 'Federico'],
      female: ['Sofía', 'Valentina', 'Camila', 'Martina', 'Lucía', 'Florencia', 'Agustina', 'Julieta', 'Micaela', 'Carolina', 'Paula', 'Romina', 'Catalina', 'Milagros', 'Delfina', 'Abril'],
      last: ['González', 'Rodríguez', 'Gómez', 'Fernández', 'López', 'Díaz', 'Martínez', 'Pérez', 'García', 'Sánchez', 'Romero', 'Sosa', 'Álvarez', 'Torres', 'Ruiz', 'Benítez'],
    },
    // 2022 census populations.
    provinces: {
      'AR-C': prov('Ciudad Autónoma de Buenos Aires', { population: 'large', propertyTax: 0.005, disasters: { flood: 0.03 } }),
      'AR-B': prov('Buenos Aires', { population: 'mega', disasters: { flood: 0.05 } }),
      'AR-X': prov('Córdoba', { population: 'enterprise', disasters: { wildfire: 0.04 } }),
      'AR-S': prov('Santa Fe', { population: 'enterprise', disasters: { flood: 0.05 } }),
      'AR-M': prov('Mendoza', { population: 'large', disasters: { earthquake: 0.02 } }),
      'AR-T': prov('Tucumán', { population: 'large', disasters: { flood: 0.03 } }),
      'AR-A': prov('Salta', { population: 'large', disasters: { earthquake: 0.01 } }),
      'AR-Q': prov('Neuquén', { population: 'medium', disasters: { wildfire: 0.03 } }),
      'AR-U': prov('Chubut', { population: 'medium', disasters: { wildfire: 0.04 } }),
      'AR-V': prov('Tierra del Fuego', { population: 'small', disasters: { blizzard: 0.03 } }),
    },
    cities: {
      buenosaires: { name: 'Buenos Aires', icon: '💃', type: 'Capital region', state: 'AR-C', col: 0.6, market: 0.38, locality: 0.2, transit: 70, fare: 60, walkable: true, size: 'mega', population: [3120000, 15600000] },
      laplata: { name: 'La Plata, Buenos Aires', icon: '🏛️', type: 'Provincial capital', state: 'AR-B', col: 0.52, market: 0.33, locality: 0.16, transit: 40, fare: 50, walkable: true, size: 'large', population: [770000, 940000] },
      mardelplata: { name: 'Mar del Plata, Buenos Aires', icon: '🏖️', type: 'Coastal metro', state: 'AR-B', col: 0.5, market: 0.32, locality: 0.15, transit: 35, fare: 50, walkable: true, size: 'large', population: [680000, 680000] },
      bahiablanca: { name: 'Bahía Blanca, Buenos Aires', icon: '⚓', type: 'Port city', state: 'AR-B', col: 0.5, market: 0.32, locality: 0.15, transit: 25, fare: 45, walkable: true, size: 'medium', population: [340000, 340000] },
      pergamino: { name: 'Pergamino, Buenos Aires', icon: '🌾', type: 'Rural', state: 'AR-B', col: 0.42, market: 0.26, locality: 0.12, transit: 3, fare: 0, walkable: false, size: 'small', population: [110000, 110000] },
      cordoba: { name: 'Córdoba', icon: '⛪', type: 'Major metro', state: 'AR-X', col: 0.52, market: 0.33, locality: 0.16, transit: 45, fare: 50, walkable: true, size: 'enterprise', population: [1500000, 1700000] },
      rosario: { name: 'Rosario, Santa Fe', icon: '🚩', type: 'Major metro', state: 'AR-S', col: 0.52, market: 0.33, locality: 0.16, transit: 45, fare: 50, walkable: true, size: 'enterprise', population: [1000000, 1350000] },
      mendoza: { name: 'Mendoza', icon: '🍷', type: 'Mid-size city', state: 'AR-M', col: 0.5, market: 0.32, locality: 0.15, transit: 35, fare: 45, walkable: true, size: 'large', population: [115000, 1100000] },
      tucuman: { name: 'San Miguel de Tucumán', icon: '🌿', type: 'Provincial capital', state: 'AR-T', col: 0.45, market: 0.28, locality: 0.14, transit: 30, fare: 40, walkable: true, size: 'large', population: [550000, 900000] },
      salta: { name: 'Salta', icon: '⛰️', type: 'Provincial capital', state: 'AR-A', col: 0.45, market: 0.28, locality: 0.14, transit: 30, fare: 40, walkable: true, size: 'large', population: [620000, 650000] },
      neuquen: { name: 'Neuquén', icon: '🛢️', type: 'Oil town', state: 'AR-Q', col: 0.55, market: 0.35, locality: 0.16, transit: 25, fare: 45, walkable: true, size: 'medium', population: [290000, 400000] },
      comodororivadavia: { name: 'Comodoro Rivadavia, Chubut', icon: '🌬️', type: 'Oil town', state: 'AR-U', col: 0.55, market: 0.35, locality: 0.16, transit: 15, fare: 45, walkable: false, size: 'medium', population: [190000, 190000] },
      ushuaia: { name: 'Ushuaia', icon: '🐧', type: 'Small town', state: 'AR-V', col: 0.6, market: 0.38, locality: 0.16, transit: 10, fare: 45, walkable: true, size: 'small', population: [82000, 82000] },
    },
    hometowns: ['buenosaires', 'buenosaires', 'buenosaires', 'buenosaires', 'laplata', 'mardelplata', 'bahiablanca', 'pergamino', 'cordoba', 'cordoba', 'rosario', 'rosario', 'mendoza', 'tucuman', 'salta', 'neuquen', 'comodororivadavia', 'ushuaia'],
    population: { 'AR-C': 3.12e6, 'AR-B': 17.5e6, 'AR-X': 3.84e6, 'AR-S': 3.56e6, 'AR-M': 2.04e6, 'AR-T': 1.73e6, 'AR-A': 1.44e6, 'AR-Q': 0.71e6, 'AR-U': 0.59e6, 'AR-V': 0.19e6 },
  },
  offices: {
    ar_mpa: { country: 'AR', name: 'Legislador provincial', icon: '🏛️', level: 3, term: 4, termLimit: 0, salary: 35000, minAge: 21, residency: 2, cost: 40000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    ar_governor: { country: 'AR', name: 'Gobernador', icon: '⭐', level: 4, term: 4, termLimit: 2, salary: 60000, minAge: 30, residency: 2, cost: 900000, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    // Constitution, arts. 48, 55 and 89: deputies 25, senators and the President 30.
    ar_mp: { country: 'AR', name: 'Diputado nacional', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: 60000, minAge: 25, residency: 2, cost: 150000, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    ar_senator: { country: 'AR', name: 'Senador nacional', icon: '🏛️', level: 4, term: 6, termLimit: 0, salary: 70000, minAge: 30, residency: 2, cost: 250000, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    ar_president: { country: 'AR', name: 'President of Argentina', icon: '🇦🇷', level: 5, term: 4, termLimit: 2, salary: 120000, minAge: 30, residency: 1, cost: 15000000, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    // Bench trials; Córdoba (2005) and Buenos Aires province (2015) also try the gravest crimes before juries.
    JUSTICE: { trial: 'bench', sentence: 0.85, jail: (c) => `Alcaidía departamental de ${town(c)}`, prison: 'a provincial penitentiary (Servicio Penitenciario)', legalAid: 'defensor oficial (Defensoría Pública)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Quiebra (Ley de Concursos y Quiebras 24.522)', wait: 1 }, plan: { name: 'Concurso preventivo', years: 3, wait: 2 }, homestead: 0, wildcard: 3000, creditYears: 5 },
    // The national inheritance tax was abolished in 1976; only Buenos Aires province (ITGB, 2010) levies one.
    INHERITANCE: { name: 'no national inheritance tax', exemption: Infinity, brackets: [[Infinity, 0]] },
    UNEMPLOYMENT: { name: 'Prestación por desempleo (ANSES)', rate: 0.5, cap: 6000, years: 0.5 },
    // Ley de Contrato de Trabajo, art. 245: a month's best pay for each year of service.
    SEVERANCE: { perYear: 1 / 12, base: 0 },
    DISABILITY: { name: 'Retiro por invalidez (SIPA)', rate: 0.7, floor: 3500, cap: 30000, minYears: 1, odds: 0.6, stages: ['Comisión médica', 'Comisión Médica Central', 'Cámara Federal de la Seguridad Social'] },
    SELF_EMPLOYED: { name: 'Monotributo', rate: 0.07, cap: 25000 },
    CREDIT: { name: 'Veraz score (Central de Deudores del BCRA)' },
    SMALL_BIZ_LOAN: 'Banco Nación PyME loan',
    VETERANS: { orgs: ['Centro de Ex Combatientes de Malvinas', 'Círculo Militar'], care: 'IOSFA (the armed forces\' obra social)' },
    STOCK_INDEX: 'S&P Merval',
    MORTGAGES: {
      closing: 0.06, stress: 0.03,
      products: {
        uva: { name: 'Crédito hipotecario UVA (Banco Nación, 30 años)', years: 30, rateAdj: 0.01, minDown: 0.25, minScore: 620, maxDti: 0.25 },
        procrear: { name: 'Procrear (subsidised)', years: 30, rateAdj: -0.02, minDown: 0.1, minScore: 550, maxDti: 0.25 },
      },
    },
    UNIONS: { police: null, fire: 'Federación de Bomberos Voluntarios', ems: 'ATSA (Asociación de Trabajadores de la Sanidad Argentina)', health: 'FATSA (Federación de Asociaciones de Trabajadores de la Sanidad)', education: 'CTERA', public: 'ATE (Asociación Trabajadores del Estado)', prisons: null, transport: 'UTA (Unión Tranviarios Automotor)', rail: 'La Fraternidad', aviation: 'APA (Asociación del Personal Aeronáutico)', pilots: 'APLA (Asociación de Pilotos de Líneas Aéreas)', trades: 'UOCRA', industry: 'UOM (Unión Obrera Metalúrgica)', retail: 'FAECyS (Empleados de Comercio)', hospitality: 'UTHGRA', services: 'FAECyS (Empleados de Comercio)', media: 'SiPreBA (Sindicato de Prensa de Buenos Aires)', tech: null, arts: 'Asociación Argentina de Actores', postal: 'FOECYT' },
    CADETS: { jrotc: 'Liceo Militar', seaCadets: 'Liceo Naval' },
    FOREIGN_SERVICE_EXAM: 'Concurso de ingreso al ISEN (Instituto del Servicio Exterior de la Nación)',
    PROSECUTORS: ['Ministerio Público Fiscal', 'Defensoría General de la Nación', 'Patronato de Liberados'],
    VOLUNTEER_SERVICES: { fire: 'Bomberos Voluntarios', police: null, sar: 'Defensa Civil (voluntarios)', ambulance: null, wildland: 'Brigadistas del Servicio Nacional de Manejo del Fuego', auxiliary: null, cap: null, cert: 'Defensa Civil municipal', redcross: 'Cruz Roja Argentina', skiPatrol: null, mrc: null },
    VOLUNTEER_RANKS: { fire: ['Aspirante', 'Bombero', 'Cabo', 'Sargento', 'Suboficial mayor', 'Oficial inspector', 'Jefe del cuerpo activo'], wildland: ['Brigadista en formación', 'Brigadista', 'Brigadista experimentado', 'Jefe de cuadrilla', 'Jefe de brigada', 'Jefe de incendio', 'Coordinador regional'] },
    VOLUNTEER_PARENTS: {},
    VOLUNTEER_MEDAL: 'Distinción al mérito bomberil',
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    NATIONAL_SERVICES: ['police'],
    ACCOUNTS: { dc: 'Plan de retiro empresarial', roth: { name: 'Fondos comunes de inversión / CEDEARs', limit: 30000 }, traditional: { name: 'Seguro de retiro', limit: 3000, share: 0.2 } },
    REFERENDUMS: {},
    // Open admission: no national exam; the UBA's CBC and the faculties' cursos de ingreso sort students in the first year.
    ENTRANCE_EXAMS: { name: 'CBC (Ciclo Básico Común) / curso de ingreso', prep: { name: 'clases particulares para el ingreso', cost: 600 }, weight: 0.3 },
    AVIATION_AUTHORITY: 'ANAC',
    COUNTY: 'Departamento',
    LONG_TERM_CARE: { name: 'PAMI home care (retirees only)', covers: 0.2, safetyNet: 'PAMI and the provincial social services' },
    WORKPLACE: { equality: 'the labour courts (fuero laboral)', reservist: 'job protection for reservists', labourBoard: 'the Secretaría de Trabajo (conciliación obligatoria)' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'Handy digital + cámara corporal', 'Patrol sedan': 'Patrullero (Toyota Corolla)', 'Police SUV': 'Camioneta policial (Toyota Hilux)', 'Pumper engine': 'Autobomba', '100-ft aerial ladder truck': 'Autoescalera',
      HMMWV: 'Agrale Marruá', JLTV: 'Agrale Marruá', 'M2 Bradley': 'VCTP (familia TAM)', Stryker: 'M113', 'M1A2 Abrams': 'TAM 2C', 'F-16': 'IA-63 Pampa III', 'F-35A': 'IA-63 Pampa III', 'C-130J': 'C-130H Hercules', 'MH-60R Seahawk': 'AS555 Fennec', 'F/A-18E/F Super Hornet': 'Super Étendard', 'AAV-7 amphibious assault vehicle': 'LVTP-7', 'MV-22 Osprey': 'Sea King',
    },
    LOCAL_ENTITIES: { sole: 'Monotributista', llc: 'SRL (Sociedad de Responsabilidad Limitada)', ccorp: 'SA (Sociedad Anónima)' },
    PRIVATE_TITLES: { 'Junior Analyst': 'Analista junior', Analyst: 'Analista semi senior', 'Senior Analyst': 'Analista senior', 'Team Supervisor': 'Supervisor', 'Operations Manager': 'Gerente de operaciones', Director: 'Director', 'Senior Director': 'Director ejecutivo', 'Vice President': 'Vicepresidente', 'Chief Executive Officer': 'Presidente (CEO)', 'Store Manager': 'Gerente de sucursal' },

    EDUCATION: {
      // Public universities have charged no fees since 1949 (again since 1983); private ones charge.
      tuition: { community: 0, technical: 0, online: 800, state: 0, private: 6000, elite: 0 },
      loans: undefined,
      schools: { community: 'Instituto terciario (tecnicatura superior)', technical: 'Universidad Tecnológica Nacional (UTN)', online: 'Universidad Nacional de Quilmes (virtual)', state: 'Universidad Nacional (UNLP, UNC, UNR)', private: 'Universidad Católica Argentina (UCA)', elite: 'Universidad de Buenos Aires (UBA)', academy: 'Colegio Militar de la Nación (El Palomar)' },
      words: { 'High School': 'Secundario', 'high-school diploma': 'título de bachiller', 'high school': 'secundario', GED: 'Plan FinEs' },
      licenses: {
        'State Bar License': 'Matrícula de abogado (Colegio de Abogados)', 'Medical License (MD)': 'Matrícula médica', 'Board Certification': 'Residencia y título de especialista', 'Certified Public Accountant (CPA)': 'Contador Público (matrícula del CPCE)',
        'Peace Officer (POST Basic Academy)': 'Escuela de Policía (curso de agente)', 'Registered Nurse (RN)': 'Licenciatura en Enfermería (matrícula)', 'Commercial Driver License (Class A)': 'Licencia nacional de conducir clase E', 'Commercial Driver License (Class B)': 'Licencia nacional de conducir clase C',
        'Driver\'s License (Class D)': 'Licencia nacional de conducir clase B', 'Learner\'s Permit': 'Licencia de aprendizaje', 'Professional Engineer (PE)': 'Ingeniero matriculado', 'EMT (NREMT)': 'Técnico en emergencias médicas', 'Paramedic (NRP)': 'Enfermero de emergencias', 'Pharmacist License (NAPLEX + MPJE)': 'Farmacéutico matriculado',
      },
    },
    SHORT_CYCLE: 'Tecnicatura superior',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Licencia nacional de conducir clase B', 'Heavy goods vehicle licence (articulated)': 'Licencia nacional de conducir clase E', 'Heavy goods vehicle licence (rigid)': 'Licencia nacional de conducir clase C', 'Bus & coach licence': 'Licencia nacional de conducir clase D', 'Security licence': 'Credencial de vigilador', 'Construction site safety card': 'Curso de higiene y seguridad (UOCRA)' },
    PROFESSIONAL_DEGREES: { jd: 'Abogacía (título de abogado)', md: 'Medicina (6 años)' },
    UNDERGRAD_ENTRY: { jd: 5, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Escuela técnica / formación profesional', years: 2, pay: 6000, exam: 'título de técnico' },

    WORKING_HOLIDAY: { name: 'Visa de vacaciones y trabajo', odds: 0.9, years: 1, fee: 100, once: true, partners: { AU: 30, NZ: 35, FR: 30, DE: 30, IE: 30, JP: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Residencia temporaria (trabajador migrante)', odds: 0.75, years: 2, degree: false, fee: 100 },
        transfer: { name: 'Residencia temporaria (traslado intraempresa)', odds: 0.85, years: 2, fee: 100 },
        student: { name: 'Residencia temporaria (estudiante)', odds: 0.9, years: 4, postStudy: 0, fee: 80 },
        family: { name: 'Residencia por reunificación familiar', odds: 0.9, permanent: true, fee: 100 },
        retiree: { name: 'Residencia temporaria (rentista / pensionado)', odds: 0.85, amount: 6000, minAge: 50, years: 2, fee: 100 },
      },
      pr: { name: 'Residencia permanente', years: 3, fee: 100 },
      // Ley 346 (1869): citizenship after two years' residence, granted by a federal judge.
      nat: { years: 2, married: 2, needsPR: false, fromArrival: true, prMin: 0, fee: 20 },
      dualIn: true, dualOut: true, birthright: true, prLapse: 2,
      intlTuition: { mult: 1 },
    },
    ASYLUM: { name: 'Solicitud de reconocimiento de la condición de refugiado (CONARE)', odds: 0.45, decision: 2, workAfter: 0, prYears: 3, support: 0, humanitarian: 0.6 },
    LICENCE_EXCHANGE: ['ES', 'IT', 'BR', 'CL', 'UY', 'PY'],
    OVERSTAY_BAN: 2,
    BIRTH_REGISTRATION: { name: 'opción de nacionalidad (children of Argentines born abroad)', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Residencia por reunificación familiar (padres)', needs: 'resident', odds: 0.85, wait: 1, fee: 100 },
    DIASPORA: { share: 0.05, from: [['IT', 3], ['ES', 3], ['latinAmerican', 3], ['chinese', 1]] },
    PEERS: [],

    LEGISLATURES: {
      prov: { name: (p) => `Legislatura de ${p}`, seats: 50, presiding: 'Vicegobernador (presidente de la Legislatura)', office: 'ar_mpa', exec: 'Gobernador', execOffice: 'ar_governor', veto: true },
      lower: { name: 'Cámara de Diputados de la Nación', seats: 257, presiding: 'Presidente de la Cámara de Diputados', office: 'ar_mp' },
      upper: { name: 'Senado de la Nación', seats: 72, presiding: 'Vicepresidente de la Nación (presidente del Senado)', office: 'ar_senator' },
      exec: 'President of Argentina', execOffice: 'ar_president', veto: true,
    },
    PARTY_NAMES: { labor: 'Partido Justicialista (Peronismo)', business: 'La Libertad Avanza' },
    CORPORATE_RATE: 0.35,
    HEALTH_SYSTEMS: { wait: 4, waitName: 'turno en el hospital público', private: { name: 'Prepaga (OSDE, Swiss Medical)', premium: 2400, skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military'], association: [] },
    AGENCIES: {
      fbi: { name: 'Policía Federal Argentina (investigaciones)', employers: ['Policía Federal Argentina — Departamento Federal de Investigaciones', 'Policía Federal Argentina — Delegación Rosario'], titles: { trainee: 'Cadete (Escuela de Cadetes Comisario General Juan Ángel Pirker)', agent: 'Ayudante', senior: 'Subinspector', bau: 'Analista criminal', ssa: 'Inspector', asac: 'Principal', sac_cmd1: 'Subcomisario', sac_cmd2: 'Comisario', sac_cmd3: 'Comisario mayor', sac: 'Jefe de la Policía Federal Argentina' } },
      usss: { name: 'Casa Militar (custodia presidencial)', employers: ['Casa Militar — Casa Rosada'] },
      borderPatrol: { name: 'Dirección Nacional de Migraciones / Gendarmería Nacional', employers: ['Migraciones — Aeropuerto Internacional de Ezeiza', 'Gendarmería Nacional — Paso Internacional Cristo Redentor'] },
      tsa: { name: 'Policía de Seguridad Aeroportuaria (PSA)', employers: ['PSA — Aeropuerto Internacional de Ezeiza', 'PSA — Aeroparque Jorge Newbery'] },
      federalPrisons: { name: 'Servicio Penitenciario Federal', employers: ['Complejo Penitenciario Federal I (Ezeiza)', 'Complejo Penitenciario Federal II (Marcos Paz)'] },
      postal: { name: 'Correo Argentino', employers: ['Correo Argentino — centro de distribución'] },
      benefitsClaims: { name: 'ANSES', employers: ['ANSES — Unidad de Atención Integral'] },
      caseOfficer: { name: 'SIDE (Secretaría de Inteligencia de Estado)', employers: ['SIDE — Buenos Aires'] },
      intelligence: { name: 'SIDE (Secretaría de Inteligencia de Estado)', employers: ['SIDE — Buenos Aires'] },
      sigint: { name: 'Dirección General de Inteligencia del Estado Mayor Conjunto', employers: ['Estado Mayor Conjunto — Buenos Aires'] },
      meteorology: { name: 'Servicio Meteorológico Nacional (SMN)', employers: ['SMN — Buenos Aires'] },
      regulatory: { name: 'Financial Regulation (CNV · BCRA · ARCA)', employers: ['Comisión Nacional de Valores', 'Banco Central de la República Argentina', 'ARCA'] },
      foreignService: { name: 'Cancillería (Ministerio de Relaciones Exteriores)', employers: ['Cancillería — Palacio San Martín'] },
      parkService: { name: 'Administración de Parques Nacionales (guardaparques)', employers: ['Parque Nacional Iguazú', 'Parque Nacional Nahuel Huapi', 'Parque Nacional Los Glaciares'] },
      airTrafficControl: { name: 'EANA air traffic control', employers: ['ACC Ezeiza', 'ACC Córdoba'] },
      nationalLab: { name: 'CONICET / CNEA', employers: ['CONICET — Buenos Aires', 'Centro Atómico Bariloche (CNEA)'] },
      oig: { name: 'Auditoría General de la Nación (AGN)', employers: ['AGN — Buenos Aires'] },
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      education: { name: 'Escuela pública provincial', employer: (c, s, sn) => `Ministerio de Educación de ${sn} — escuela secundaria en ${town(c)}`, titles: { sub: 'Profesor suplente', teacher: 'Profesor de secundaria', senior: 'Profesor titular', coach: 'Profesor de educación física', specialist: 'Asesor pedagógico', chair: 'Jefe de departamento', ap: 'Vicedirector', principal: 'Director de escuela', director: 'Inspector de enseñanza', assistantSuper: 'Inspector jefe regional', ...cmd('superintendent', ['Director de nivel secundario', 'Subsecretario de Educación'], 'Ministro de Educación de la provincia') } },
      municipalAdmin: { name: 'Municipalidad', employer: (c) => `Municipalidad de ${town(c)}`, titles: { clerk: 'Auxiliar administrativo', deputyClerk: 'Administrativo', cityClerk: 'Secretario privado del intendente', analyst: 'Analista de presupuesto', seniorAnalyst: 'Analista senior', financeDirector: 'Secretario de Hacienda', manager: 'Director de área', acm: 'Subsecretario municipal', ...cmd('cityManager', ['Secretario de Gobierno', 'Secretario de Coordinación'], 'Jefe de Gabinete municipal') } },
      police: {
        name: 'Policía provincial', employer: (c, s, sn) => `${police(s, sn)} — comisaría de ${town(c)}`,
        titles: { recruit: 'Aspirante (Escuela de Policía)', officer: 'Agente', senior: 'Cabo', detective: 'Oficial de investigaciones', seniorDetective: 'Oficial principal de investigaciones', detSergeant: 'Subcomisario (investigaciones)', detLieutenant: 'Comisario (investigaciones)', detCaptain: 'Comisario inspector (investigaciones)', sergeant: 'Sargento', lieutenant: 'Oficial principal', captain: 'Subcomisario', deputyChief: 'Comisario inspector', ...cmd('chief', ['Comisario mayor', 'Subjefe de Policía'], 'Comisario general (Jefe de Policía)') },
      },
      statePolice: {
        name: 'Policía provincial (Seguridad Vial e Investigaciones)', employer: (c, s, sn) => `${police(s, sn)} — Unidad Regional de ${town(c)}`,
        titles: { cadet: 'Cadete (Escuela de Oficiales)', trooper: 'Oficial de Seguridad Vial', senior: 'Oficial de Seguridad Vial (encargado)', investigator: 'Oficial (Policía de Investigaciones)', majorCrimes: 'Oficial (División Homicidios)', detSergeant: 'Oficial principal (investigaciones)', detLieutenant: 'Subcomisario (investigaciones)', detCaptain: 'Comisario (investigaciones)', sergeant: 'Oficial subinspector', lieutenant: 'Oficial inspector', captain: 'Subcomisario', major: 'Comisario', ...cmd('superintendent', ['Comisario inspector', 'Comisario mayor', 'Superintendente', 'Subjefe de Policía'], 'Jefe de Policía de la provincia') },
      },
      probation: { name: 'Patronato de Liberados', employer: (c) => `Patronato de Liberados — delegación ${town(c)}`, titles: { trainee: 'Pasante', officer: 'Delegado de libertad asistida', senior: 'Delegado senior', specialized: 'Trabajador social del Patronato', supervisor: 'Jefe de delegación', chief: 'Presidente del Patronato de Liberados' } },
      jail: { name: 'Alcaidía', employer: (c) => `Alcaidía departamental de ${town(c)}` },
      corrections: { name: 'Servicio Penitenciario provincial', employer: (c, s, sn) => PRISONS[s] ?? `Servicio Penitenciario de ${sn}` },
      revenue: { name: 'Rentas provinciales', employer: (c, s, sn) => (s === 'AR-B' ? 'ARBA (Agencia de Recaudación de la Provincia de Buenos Aires)' : s === 'AR-C' ? 'AGIP (Administración Gubernamental de Ingresos Públicos)' : `Dirección General de Rentas de ${sn}`) },
      fire: {
        name: 'Bomberos (cuerpo oficial)', employer: (c, s, sn) => (s === 'AR-C' ? 'Bomberos de la Ciudad — cuartel' : `Dirección de Bomberos de la ${police(s, sn)} — ${town(c)}`),
        titles: { recruit: 'Aspirante a bombero', firefighter: 'Bombero', engineer: 'Cabo (conductor)', inspector: 'Sargento (prevención)', investigator: 'Perito en siniestros', lieutenant: 'Oficial ayudante', captain: 'Oficial principal', battalion: 'Subcomisario', deputyChief: 'Comisario', ...cmd('chief', ['Comisario inspector', 'Comisario mayor'], 'Director de Bomberos') },
      },
      ems: {
        name: 'Emergencias médicas (107)', employer: (c, s) => (s === 'AR-C' ? 'SAME (Sistema de Atención Médica de Emergencias)' : `Sistema de Emergencias 107 — ${town(c)}`),
        titles: { emt: 'Técnico en emergencias médicas', paramedic: 'Enfermero de emergencias', criticalCare: 'Médico de emergencias (unidad de alta complejidad)', flight: 'Médico (traslado aéreo sanitario)', fto: 'Instructor de emergencias', supervisor: 'Coordinador de guardia', captain: 'Jefe de base', deputy: 'Subdirector médico', ...cmd('chief', ['Director operativo', 'Director médico'], 'Director del Sistema de Emergencias') },
      },
      dispatch: { name: 'Central de Emergencias 911', employer: (c) => `Central de Emergencias 911 — ${town(c)}`, titles: { trainee: 'Operador en capacitación', telecommunicator: 'Operador 911', senior: 'Despachador', training: 'Capacitador', supervisor: 'Jefe de turno', ...cmd('director', ['Coordinador de la central', 'Director de operaciones'], 'Director del 911') } },
      prosecution: { name: 'Ministerio Público Fiscal provincial', employer: (c, s, sn) => `Ministerio Público Fiscal de ${sn} — Fiscalía de ${town(c)}`, titles: { clerk: 'Escribiente', ada: 'Ayudante fiscal', senior: 'Agente fiscal', trial: 'Fiscal de juicio', chiefDeputy: 'Fiscal general departamental', ...cmd('first', ['Fiscal adjunto', 'Fiscal de Estado adjunto'], 'Procurador General de la provincia') } },
    }),
    POLICE_UNITS: { k9: 'División Canes', swat: 'Grupo especial (GEOF · Grupo Halcón)', traffic: 'Policía de Seguridad Vial', narcotics: 'Dirección de Drogas Ilícitas', gang: 'Unidad Táctica de Operaciones Inmediatas (UTOI)', negotiator: 'Negociador (grupo especial)', ia: 'Asuntos Internos', protection: 'Custodia de funcionarios' },
    POLICE_BUREAUS: { homicide: 'División Homicidios', svu: 'Comisaría de la Mujer y la Familia', property: 'División Robos y Hurtos', robbery: 'Brigada de Investigaciones', cyber: 'División Delitos Tecnológicos' },
    DIRECT_ENTRY: { police: [{ id: 'cadetInspector', name: 'Oficial (graduate entry, Escuela de Oficiales)', levelId: 'lieutenant', education: 'bachelor', maxAge: 30, odds: 0.1, school: 'the provincial Escuela de Policía' }] },

    FORCES: {
      pay: 0.35, exposure: 0.2,
      // An all-volunteer force since the Ley de Servicio Militar Voluntario (1995); the draft of 1902–1995 is in Conscription.js.
      conscription: null,
      branches: {
        army: { name: 'Ejército Argentino', icon: '🇦🇷', motto: 'Nacido con la Patria', basic: 'instrucción básica at the Escuela de Suboficiales Sargento Cabral or a unit (soldados voluntarios)', officerSchool: 'the Colegio Militar de la Nación, El Palomar', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        // Approximation: the Armada and the Fuerza Aérea have no official motto; their founders' dates stand in.
        navy: { name: 'Armada Argentina', icon: '⚓', motto: 'Armada Argentina, desde 1814', basic: 'Escuela de Suboficiales de la Armada (ESSA), Puerto Belgrano', officerSchool: 'the Escuela Naval Militar, Río Santiago', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        // Approximation: the Fuerza Aérea's enlisted grades are given in the Army's words.
        airforce: { name: 'Fuerza Aérea Argentina', icon: '✈️', motto: 'Fuerza Aérea Argentina, desde 1945', basic: 'Escuela de Suboficiales de la Fuerza Aérea, Córdoba', officerSchool: 'the Escuela de Aviación Militar, Córdoba', enlisted: ARMY_ENLISTED, officer: AIR_OFFICERS },
        marines: { name: 'Infantería de Marina (IMARA)', icon: '⚓', motto: 'Armada Argentina, desde 1814', basic: 'Escuela de Suboficiales de Infantería de Marina, Puerto Belgrano', officerSchool: 'the Escuela Naval Militar, Río Santiago', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        guard: { name: 'Reserva del Ejército Argentino', icon: '🛡️', motto: 'Nacido con la Patria', basic: 'instrucción de reservistas', officerSchool: 'the Colegio Militar de la Nación (oficiales de reserva)', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['buenosaires', 'Guarnición Militar Campo de Mayo'], ['cordoba', 'IV Brigada Aerotransportada (Córdoba)'], ['mendoza', 'VIII Brigada de Montaña (Mendoza)'], ['salta', 'V Brigada de Montaña (Salta)'], ['neuquen', 'VI Brigada de Montaña (Neuquén)'], ['comodororivadavia', 'IX Brigada Mecanizada (Comodoro Rivadavia)']],
        navy: [['bahiablanca', 'Base Naval Puerto Belgrano'], ['mardelplata', 'Base Naval Mar del Plata'], ['ushuaia', 'Base Naval Ushuaia']],
        airforce: [['buenosaires', 'I Brigada Aérea (El Palomar)'], ['mendoza', 'IV Brigada Aérea (El Plumerillo)'], ['comodororivadavia', 'IX Brigada Aérea (Comodoro Rivadavia)'], ['cordoba', 'Escuela de Aviación Militar (Córdoba)']],
        marines: [['bahiablanca', 'Fuerza de Infantería de Marina de la Flota de Mar (Baterías)'], ['ushuaia', 'Batallón de Infantería de Marina N.º 5 (Tierra del Fuego)']],
        guard: [['buenosaires', 'Guarnición Militar Campo de Mayo']],
      },
      overseas: {
        army: [['Cyprus', 'UNFICYP (Fuerza de Tareas Argentina)', 1, false], ['Antarctica', 'Campaña Antártica (Base Esperanza)', 1, false]],
        navy: [['Antarctica', 'Campaña Antártica (rompehielos ARA Almirante Irízar)', 1, false]],
        airforce: [['Antarctica', 'Base Marambio', 1, false]],
        marines: [['Cyprus', 'UNFICYP', 1, false]],
      },
    },
    MIL_SPECIAL: {
      drill: { names: 'Instructor de soldados voluntarios' },
      recruiter: { names: 'Centro de incorporación (Ejército Argentino)' },
      honorGuard: { names: 'Regimiento de Granaderos a Caballo General San Martín', desc: 'The Casa Rosada, the President\'s escort, and the guard at San Martín\'s tomb in the Metropolitan Cathedral.' },
      rotc: { names: { army: 'Instructor, Liceo Militar' }, desc: 'Train the cadets of a Liceo Militar, who leave as reserve officers.' },
      joint: { names: 'Oficial del Estado Mayor Conjunto de las Fuerzas Armadas (Buenos Aires)' },
      fellow: { names: 'Investigador, Escuela Superior de Guerra Conjunta' },
      commissioning: 'Suboficial to oficial (cuerpo profesional)',
      chiefs: { army: 'Jefe del Estado Mayor General del Ejército', navy: 'Jefe del Estado Mayor General de la Armada', airforce: 'Jefe del Estado Mayor General de la Fuerza Aérea', marines: 'Comandante de la Infantería de Marina' },
      chairman: 'Jefe del Estado Mayor Conjunto de las Fuerzas Armadas',
    },
    PME: { enlisted: ['Curso de cabo', 'Curso de sargento', 'Curso de suboficial', 'Curso de encargado de unidad', 'Curso de suboficial mayor'], officer: ['Curso de capitanes', 'Escuela Superior de Guerra (Ejército)', 'Escuela Superior de Guerra Conjunta'] },
    QUALS: { airborne: 'Curso de paracaidista militar (Escuela de Tropas Aerotransportadas, Córdoba)', rangerSchool: 'Curso de comando', jumpmaster: 'Curso de jefe de salto', pathfinder: 'Curso de exploradores', combatDiver: 'Curso de buzo táctico', dli: 'Escuela de idiomas del Ejército', instructor: 'Curso de instructor', sere: 'Curso de supervivencia', expertBadge: 'Curso de montaña (Escuela Militar de Montaña, Bariloche)' },
    SOF: {
      ranger: sf('Agrupación de Fuerzas de Operaciones Especiales', 'the Curso de Comando', 'Agrupación de Fuerzas de Operaciones Especiales, Córdoba', 'boina verde', 'The Army\'s commandos and special forces, heirs of the 601 and 602 commando companies of the Malvinas.', ['a counter-terrorism standby in Buenos Aires', 'an exercise on the northern border']),
      seal: sf('Agrupación de Buzos Tácticos', 'the Curso de Buzo Táctico', 'Agrupación de Buzos Tácticos, Base Naval Mar del Plata', 'buzo táctico badge', 'The Navy\'s combat divers.', ['a maritime counter-terrorism standby', 'a harbour protection task']),
      raider: sf('Agrupación de Comandos Anfibios (APCA)', 'the Curso de Comando Anfibio', 'Agrupación de Comandos Anfibios, Base Naval Puerto Belgrano', 'comando anfibio badge', 'The marines\' amphibious commandos.', ['an amphibious raid exercise']),
      pararescue: sf('Grupo de Operaciones Especiales (GOE)', 'the curso de operaciones especiales', 'GOE (Fuerza Aérea Argentina)', 'GOE badge', 'The Air Force\'s special operations and rescue group.', ['a mountain rescue in the Andes']),
    },
    BILLETS: { ground: { member: 'Tirador', teamLeader: 'Cabo (jefe de equipo)', squadLeader: 'Jefe de grupo', platoonSergeant: 'Encargado de sección', opsNco: 'Suboficial de operaciones', firstSergeant: 'Encargado de compañía', seniorStaffNco: 'Encargado de unidad', csm: 'Suboficial mayor de la brigada', platoonLeader: 'Jefe de sección', xo: 'Segundo jefe de compañía', companyCommander: 'Jefe de compañía', staff: 'Oficial de operaciones (G3)', battalionCommander: 'Jefe de regimiento', higher: 'Estado mayor de la brigada', units: { squad: 'Grupo', platoon: 'Sección', company: 'Compañía', battalion: 'Regimiento' } } },
    MIL_UNITS: { ground: ['Regimiento de Granaderos a Caballo', 'IV Brigada Aerotransportada', 'X Brigada Mecanizada', 'VIII Brigada de Montaña'], naval: ['ARA Almirante Brown', 'ARA Hércules', 'ARA Almirante Irízar', 'ARA Libertad'], air: ['I Brigada Aérea (El Palomar)', 'V Brigada Aérea (Villa Reynolds)', 'IX Brigada Aérea (Comodoro Rivadavia)'], marines: ['Fuerza de Infantería de Marina de la Flota de Mar', 'Batallón de Infantería de Marina N.º 5'] },
    MIL_SUMMARY: 'a disciplinary sanction (régimen disciplinario)',
    SERVICE_TERMS: { maxYears: { enlisted: 35, officer: 35 }, ages: { enlisted: 55, officer: 60, flag: 65 }, join: { enlisted: [18, 24], officer: [17, 24] }, name: 'tiempo de servicio' },
    // The Código de Justicia Militar was repealed in 2008 (Ley 26.394): military crimes go to the ordinary federal courts.
    MILITARY_JUSTICE: { code: 'the Código Penal (military offences, Ley 26.394)', court: 'a federal criminal court', prison: 'a federal prison (Servicio Penitenciario Federal)', counsel: 'defensor oficial' },
    VETTING: { form: 'habilitación de seguridad (SIDE)', publicTrust: 'Reservado', secret: 'Secreto', topSecret: 'Estrictamente secreto y confidencial' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Colegio Militar de la Nación', navy: 'Escuela Naval Militar', airforce: 'Escuela de Aviación Militar' },
    COMBAT_TEMPO: 0.3,
    MIL_PENSIONS: { name: 'Retiro militar (IAF)', rate: 0.025, cap: 0.85, vest: 10, immediate: { enlisted: 25, officer: 25 }, deferredAge: 65 },
    THEATERS: [
      { id: 'peacekeeping', name: 'a UN peacekeeping mission that turned into combat', adversary: 'militias', intensity: 1, home: 0, weight: 20 },
    ],
    WAR_START_CHANCE: 0.002,
    MEDALS: {
      moh: { name: 'Cruz La Nación Argentina al Heroico Valor en Combate', ribbon: R('#74acdf', '#fff', '#74acdf') }, serviceCross: { name: 'Medalla La Nación Argentina al Valor en Combate' }, silverStar: { name: 'Medalla La Nación Argentina al Valor Militar' },
      dsm: { name: 'Medalla al Mérito Militar (servicios distinguidos)' }, legionOfMerit: { name: 'Medalla al Mérito Militar' }, bronzeStar: { name: 'Medalla al Esfuerzo y la Abnegación' }, purpleHeart: { name: 'Medalla La Nación Argentina al Herido en Combate' },
      msm: { name: 'Distintivo al Mérito' }, commendation: { name: 'Felicitación del Jefe de Estado Mayor' }, achievement: { name: 'Felicitación' },
      combatAction: null, goodConduct: { name: 'Distintivo por años de servicio' }, humanitarian: { name: 'Distintivo de ayuda humanitaria' }, expeditionary: { name: 'United Nations Medal' }, ndsm: { name: 'Distintivo de Operaciones de Mantenimiento de la Paz' },
    },
    // The Order of the Liberator San Martín (1943) and the Order of May (1946) are given only to
    // foreigners; the Constitution (art. 16) admits no titles, so Argentines get no state honours.
    ORDERS: null,
    PARDON: 'the President (indulto)',
    BENCHES: {
      route: 'appointed', appointedBy: 'the President, with the Senate\'s consent, from the Consejo de la Magistratura\'s shortlist', retire: 75,
      ladder: [
        { id: 'magistrate', name: 'Juez de paz', icon: '🔨', salary: 30000, minYears: 3, entry: true },
        { id: 'high', name: 'Juez de primera instancia', icon: '⚖️', salary: 55000, minYears: 8, entry: true },
        { id: 'appeal', name: 'Juez de cámara (Cámara de Apelaciones)', icon: '📜', salary: 65000, minYears: 12 },
        { id: 'supreme', name: 'Ministro de la Corte Suprema de Justicia de la Nación', icon: '🏛️', salary: 80000, minYears: 15 },
      ],
    },
  },
};
