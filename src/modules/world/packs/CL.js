/**
 * Chile, built on Mexico: a unitary presidential republic of sixteen regions, policed by the
 * Carabineros de Chile (a uniformed national force since 1927) beside the Policía de
 * Investigaciones (PDI), with all-volunteer fire brigades (Bomberos de Chile), the Ministerio
 * Público of the 2000 criminal-procedure reform, the AFP individual pension accounts (1981),
 * Fonasa or an Isapre for health, the PAES for university entrance and a voluntary-first draft.
 *
 * Amounts are pesos converted at about 2023 PPP (CLP 430 per US$), 2025 rules.
 * The history (the Portalian republic, the Parliamentary Republic, Ibáñez, the Popular Unity,
 * Pinochet 1973–90 and the transition) lives in world/Eras.js; the money of the day (the old
 * peso, the escudo 1960–75, the peso again) in data/currencies.js; the names of the day (the
 * Servicio Nacional de Salud, the PAA and PSU, the DINA and CNI) in Eras.js RENAMES.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const CLP = 430;
const ppp = (local) => Math.round(local / CLP);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
const town = (c) => String(c).split(',')[0];
const region = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.01, salesTax: 0.19, rightToWork: false, cannabis: false, dui: { fineMult: 1.4, suspendYears: 2 }, minWage: ppp(3100), population: 'medium', disasters: { earthquake: 0.03 }, ...extra });
const city = (name, icon, type, state, col, market, size, population, fare) => ({ name, icon, type, state, col, market, locality: 0.15, transit: type === 'Rural' ? 4 : size === 'small' ? 20 : 65, fare: type === 'Rural' ? 0 : ppp(fare), walkable: type !== 'Rural', size, population });
const ARMY_ENLISTED = ['Soldado conscripto', 'Cabo', 'Cabo segundo', 'Cabo primero', 'Sargento segundo', 'Sargento primero', 'Suboficial', 'Suboficial mayor', 'Suboficial mayor del Ejército'];
// Approximation: the tenth rung is the general who is Commander-in-Chief (a post, not a grade).
const ARMY_OFFICERS = ['Subteniente', 'Teniente', 'Capitán', 'Mayor', 'Teniente coronel', 'Coronel', 'General de brigada', 'General de división', 'General de ejército', 'General de ejército (Comandante en Jefe)'];
const NAVY_ENLISTED = ['Grumete', 'Marinero', 'Cabo segundo', 'Cabo primero', 'Sargento segundo', 'Sargento primero', 'Suboficial', 'Suboficial mayor', 'Suboficial mayor de la Armada'];
const NAVY_OFFICERS = ['Guardiamarina', 'Subteniente', 'Teniente segundo', 'Teniente primero', 'Capitán de corbeta', 'Capitán de fragata', 'Capitán de navío', 'Contraalmirante', 'Vicealmirante', 'Almirante'];
const AIR_ENLISTED = ['Soldado conscripto', 'Cabo', 'Cabo segundo', 'Cabo primero', 'Sargento segundo', 'Sargento primero', 'Suboficial', 'Suboficial mayor', 'Suboficial mayor de la Fuerza Aérea'];
const AIR_OFFICERS = ['Alférez', 'Teniente', 'Capitán de bandada', 'Comandante de escuadrilla', 'Comandante de grupo', 'Coronel de aviación', 'General de brigada aérea', 'General de aviación', 'General del aire', 'General del aire (Comandante en Jefe)'];
/** Carabineros: a comisaría in each comuna, under a prefectura. */
const comisaria = (c) => `Comisaría de Carabineros de ${town(c)}`;
const FIRE = { Santiago: 'Cuerpo de Bomberos de Santiago', Valparaíso: 'Cuerpo de Bomberos de Valparaíso', Concepción: 'Cuerpo de Bomberos de Concepción', Antofagasta: 'Cuerpo de Bomberos de Antofagasta', 'Punta Arenas': 'Cuerpo de Bomberos de Punta Arenas', Temuco: 'Cuerpo de Bomberos de Temuco', Arica: 'Cuerpo de Bomberos de Arica' };

export const CL = {
  id: 'CL',
  basedOn: 'MX',
  groups: [],
  agreements: ['ES', 'AR', 'BR', 'PE', 'CO', 'US', 'CA', 'DE', 'FR', 'AU'],
  licenceExchange: ['AR', 'ES', 'PE', 'CO', 'BR'],
  peers: [],
  // An associated state of Mercosur: residence by nationality (the 2009 agreement).
  freeMovement: ['AR', 'BR', 'UY', 'PY', 'BO', 'PE', 'CO', 'EC'],
  religion: { catholic: 54, evangelical: 14, none: 30, mainline: 2 },
  farm: { price: 15000, unit: 'ha', plots: [5, 10, 25, 50, 100], prod: 0.75, grass: 1.0, drought: 1.3, flood: 0.8, crops: ['vineyard', 'orchard', 'wheat', 'vegetables', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Chile',
    flag: '🇨🇱',
    demonym: 'Chilean',
    capital: 'Santiago',
    emergency: '133 / 131 / 132',
    currency: { code: 'CLP', symbol: '$', perUsd: CLP },
    languages: ['Spanish'],
    retirementAge: 65,
    informality: 0.27,
    tax: {
      // Impuesto Único de Segunda Categoría, 2025, in UTA (about CLP 816,000): exempt to 13.5 UTA; 4%, 8%,
      // 13.5%, 23%, 30.4%, 35% and 40% above 310 UTA.
      allowance: ppp(11000000),
      brackets: [[ppp(13500000), 0.04], [ppp(16300000), 0.08], [ppp(16300000), 0.135], [ppp(16300000), 0.23], [ppp(24500000), 0.304], [ppp(155000000), 0.35], [Infinity, 0.4]],
      // Employee: 10% to the AFP plus its commission, 7% for health, 0.6% unemployment insurance, up to the tope imponible (about 87.8 UF a month).
      contributions: [{ name: 'Cotización AFP (10% + comisión)', rate: 0.1145, from: 0, to: ppp(40000000) }, { name: 'Cotización de salud (Fonasa / Isapre)', rate: 0.07, from: 0, to: ppp(40000000) }, { name: 'Seguro de cesantía (AFC)', rate: 0.006, from: 0, to: ppp(60000000) }],
      label: 'SII (Servicio de Impuestos Internos)',
    },
    // The AFP individual account (DL 3.500, 1981); women from 60, men 65; the Pensión Garantizada Universal (2022) on top.
    pension: { kind: 'account', name: 'Pensión de vejez (AFP) y Pensión Garantizada Universal', rate: 0.1, growth: 0.04, cap: ppp(40000000), annuity: 20, flat: ppp(2700000), ages: [60, 65] },
    health: { name: 'Fonasa (public) or an Isapre', short: 'Fonasa', deductible: 0, coinsurance: 0.2, oopMax: ppp(2000000) },
    // The asignación familiar, by income tranche, for workers on modest pay.
    childBenefit: { amount: ppp(260000), phaseOutFrom: ppp(15600000), name: 'Asignación familiar (IPS)' },
    terms: {
      'Federal government': 'Gobierno de Chile', 'National government': 'Gobierno de Chile', 'State government': 'Gobierno Regional', 'Federal income tax': 'impuesto a la renta', 'State income tax': 'impuesto a la renta',
      'Social Security': 'AFP', '401(k)': 'APV colectivo', IRA: 'APV (ahorro previsional voluntario)', IRS: 'SII', Medicaid: 'Fonasa', Medicare: 'Fonasa', 'GI Bill': 'veterans\' education support',
      AFORE: 'AFP', IMSS: 'Fonasa', ISSSTE: 'Fonasa', Infonavit: 'SERVIU', CDMX: 'Santiago', SAT: 'SII',
      'high school': 'liceo', 'High School': 'Liceo',
    },
    names: {
      male: ['Agustín', 'Benjamín', 'Vicente', 'Matías', 'Cristóbal', 'Felipe', 'Sebastián', 'Rodrigo', 'Gonzalo', 'Alejandro', 'Claudio', 'Patricio', 'Tomás', 'Joaquín', 'Ignacio', 'Francisco'],
      female: ['Sofía', 'Isidora', 'Florencia', 'Josefa', 'Catalina', 'Valentina', 'Francisca', 'Camila', 'Javiera', 'Constanza', 'Paulina', 'Carolina', 'Antonia', 'Fernanda', 'Macarena', 'Daniela'],
      last: ['González', 'Muñoz', 'Rojas', 'Díaz', 'Pérez', 'Soto', 'Contreras', 'Silva', 'Martínez', 'Sepúlveda', 'Morales', 'Fuentes', 'Rodríguez', 'López', 'Araya', 'Espinoza'],
    },
    provinces: {
      'CL-RM': region('Región Metropolitana de Santiago', { population: 'enterprise', disasters: { earthquake: 0.03, wildfire: 0.02 } }),
      'CL-VS': region('Región de Valparaíso', { population: 'large', disasters: { earthquake: 0.03, wildfire: 0.05 } }),
      'CL-BI': region('Región del Biobío', { population: 'large', disasters: { earthquake: 0.04, wildfire: 0.05 } }),
      'CL-AN': region('Región de Antofagasta', { disasters: { earthquake: 0.04, flood: 0.01 } }),
      'CL-AR': region('Región de La Araucanía', { disasters: { earthquake: 0.03, wildfire: 0.03 } }),
      'CL-AP': region('Región de Arica y Parinacota', { population: 'small', disasters: { earthquake: 0.05 } }),
      'CL-MA': region('Región de Magallanes', { population: 'small', disasters: { blizzard: 0.03 } }),
    },
    cities: {
      santiagocl: city('Santiago', '🏔️', 'Capital region', 'CL-RM', 0.72, 0.62, 'enterprise', [6900000, 7100000], 48000),
      valparaiso: city('Valparaíso', '🎨', 'Coastal metro', 'CL-VS', 0.65, 0.55, 'medium', [300000, 1000000], 35000),
      concepcion: city('Concepción', '🌉', 'Major metro', 'CL-BI', 0.62, 0.52, 'large', [230000, 1000000], 32000),
      antofagasta: city('Antofagasta', '⛏️', 'Mining town', 'CL-AN', 0.75, 0.62, 'medium', [400000, 400000], 32000),
      temuco: city('Temuco', '🌲', 'Mid-size city', 'CL-AR', 0.58, 0.48, 'medium', [300000, 400000], 28000),
      arica: city('Arica', '🏜️', 'Coastal metro', 'CL-AP', 0.6, 0.5, 'medium', [250000, 250000], 25000),
      puntaarenas: city('Punta Arenas', '🐧', 'Small town', 'CL-MA', 0.7, 0.55, 'small', [130000, 130000], 25000),
    },
    hometowns: ['santiagocl', 'santiagocl', 'santiagocl', 'santiagocl', 'santiagocl', 'valparaiso', 'valparaiso', 'concepcion', 'concepcion', 'antofagasta', 'temuco', 'arica', 'puntaarenas'],
    population: { 'CL-RM': 8.1e6, 'CL-VS': 1.9e6, 'CL-BI': 1.6e6, 'CL-AN': 0.7e6, 'CL-AR': 1.0e6, 'CL-AP': 0.25e6, 'CL-MA': 0.17e6 },
  },
  // Constitution (1980, as reformed): deputies at 21, senators at 35, the President at 35 for four years
  // with no immediate re-election; elected regional governors since 2021.
  offices: {
    cl_mpa: { country: 'CL', name: 'Consejero regional (CORE)', icon: '🏛️', level: 3, term: 4, termLimit: 0, salary: ppp(14000000), minAge: 18, residency: 2, cost: ppp(15000000), fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    cl_governor: { country: 'CL', name: 'Gobernador regional', icon: '⭐', level: 4, term: 4, termLimit: 2, salary: ppp(70000000), minAge: 18, residency: 2, cost: ppp(400000000), fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    cl_mp: { country: 'CL', name: 'Diputado', icon: '🏛️', level: 4, term: 4, termLimit: 3, salary: ppp(90000000), minAge: 21, residency: 2, cost: ppp(150000000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    cl_senator: { country: 'CL', name: 'Senador', icon: '🏛️', level: 4, term: 8, termLimit: 2, salary: ppp(90000000), minAge: 35, residency: 2, cost: ppp(500000000), statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    cl_president: { country: 'CL', name: 'President of Chile', icon: '🇨🇱', level: 5, term: 4, termLimit: 1, salary: ppp(90000000), minAge: 35, residency: 1, cost: ppp(10000000000), statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // The 2000 reform: a juzgado de garantía, then an oral trial before three judges (Tribunal de Juicio Oral en lo Penal).
    JUSTICE: { trial: 'bench', sentence: 0.9, jail: (c) => (town(c) === 'Santiago' ? 'Centro de Detención Preventiva Santiago 1' : `Centro de Detención Preventiva de ${town(c)}`), prison: 'a Gendarmería de Chile penal (centro penitenciario)', legalAid: 'a defensor penal público (Defensoría Penal Pública)', privatePrisons: 0.2 },
    INSOLVENCY: { liquidation: { name: 'Liquidación voluntaria de persona deudora (Ley 20.720)', wait: 1 }, plan: { name: 'Renegociación de la persona deudora (Superintendencia de Insolvencia)', years: 3, wait: 2 }, homestead: 0, wildcard: ppp(2000000), creditYears: 5 },
    // Ley 16.271: 1% to 25% by bracket, after an exemption per heir for spouses and children.
    INHERITANCE: { name: 'Impuesto a las herencias, asignaciones y donaciones', perHeir: true, exemption: ppp(40000000), brackets: [[ppp(80000000), 0.05], [ppp(320000000), 0.15], [Infinity, 0.25]] },
    UNEMPLOYMENT: { name: 'Seguro de cesantía (AFC)', rate: 0.55, cap: ppp(14000000), years: 0.42 },
    // Indemnización por años de servicio: thirty days' pay a year, up to eleven years.
    SEVERANCE: { perYear: 1 / 12, base: 0, maxYears: 11 },
    DISABILITY: { name: 'Pensión de invalidez (AFP, Comisión Médica Regional)', rate: 0.5, floor: ppp(2700000), cap: ppp(20000000), minYears: 1, odds: 0.6, stages: ['Comisión Médica Regional', 'Comisión Médica Central', 'Corte de Apelaciones'] },
    // Boletas de honorarios: 15.25% withheld (2025), counted towards the AFP and health.
    SELF_EMPLOYED: { name: 'Retención de boletas de honorarios (cotización de independientes)', rate: 0.1525, cap: ppp(40000000) },
    CREDIT: { name: 'DICOM (Equifax) record', registry: true },
    SMALL_BIZ_LOAN: 'BancoEstado loan with a FOGAPE guarantee (CORFO)',
    VETERANS: { orgs: ['Círculo de Oficiales en Retiro de las Fuerzas Armadas', 'Asociación de Conscriptos de 1978'], care: 'the Hospital Militar de Santiago and CAPREDENA' },
    STOCK_INDEX: 'S&P IPSA (Bolsa de Santiago)',
    MORTGAGES: {
      closing: 0.025, stress: 0.02,
      products: {
        uf: { name: 'Crédito hipotecario en UF (tasa fija, 25 años)', years: 25, rateAdj: 0.0, minDown: 0.2, minScore: 600, maxDti: 0.25 },
        subsidio: { name: 'Crédito hipotecario con subsidio DS1 (SERVIU)', years: 25, rateAdj: -0.01, minDown: 0.1, minScore: 550, maxDti: 0.25 },
      },
    },
    UNIONS: { police: null, fire: null, ems: 'FENATS', health: 'CONFUSAM', education: 'Colegio de Profesores', public: 'ANEF', prisons: 'ANFUP (Gendarmería)', transport: 'Confederación Nacional de Trabajadores del Transporte', rail: 'Federación de Trabajadores Ferroviarios (EFE)', aviation: 'Sindicato de Tripulantes de Cabina LATAM', pilots: 'Sindicato de Pilotos LATAM', trades: 'CUT (construcción)', industry: 'Confederación de Trabajadores del Cobre (CTC)', retail: 'Federación de Sindicatos Walmart Chile', hospitality: 'CUT', services: 'CUT', media: 'Colegio de Periodistas', tech: null, arts: 'SIDARTE', postal: 'Federación de Trabajadores de Correos de Chile' },
    CADETS: { jrotc: 'Brigada escolar de tránsito / scouts', seaCadets: 'Liga Marítima de Chile' },
    FOREIGN_SERVICE_EXAM: 'Concurso de admisión a la Academia Diplomática Andrés Bello',
    PROSECUTORS: ['Ministerio Público (Fiscalía)', 'Defensoría Penal Pública', 'Gendarmería de Chile (medio libre)'],
    VOLUNTEER_SERVICES: { fire: 'Bomberos de Chile', police: null, sar: 'Cuerpo de Socorro Andino', ambulance: null, wildland: null, auxiliary: null, cap: null, cert: null, redcross: 'Cruz Roja Chilena', skiPatrol: null, mrc: null },
    // Chile's volunteer brigades: companies led by a Captain (and a Director for their affairs), the Cuerpo by its Comandante, the institution by its Superintendente.
    VOLUNTEER_RANKS: { fire: ['Aspirante', 'Bombero voluntario', 'Maquinista', 'Teniente', 'Capitán', 'Director de compañía', 'Comandante'], sar: ['Aspirante', 'Socorrista', 'Socorrista andino', 'Jefe de patrulla', 'Jefe de rescate', 'Director', 'Presidente del Cuerpo'] },
    VOLUNTEER_PARENTS: { fire: { name: 'the {area} Cuerpo de Bomberos', level: 'municipal', funds: 0.5, grant: 'a grant from the Junta Nacional de Cuerpos de Bomberos' } },
    VOLUNTEER_MEDAL: 'Premio de constancia (Bomberos de Chile)',
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'APV colectivo', roth: { name: 'APV régimen A', limit: ppp(9500000) }, traditional: { name: 'APV régimen B', limit: ppp(23000000), share: 0.4 } },
    REFERENDUMS: {
      plebiscitoComunal: { name: 'Plebiscito comunal on the plan regulador', icon: '🏗️', support: 0.5, effects: { services: 1 }, pitch: 'Cap the height of new towers in the comuna.' },
    },
    ENTRANCE_EXAMS: { name: 'PAES (Prueba de Acceso a la Educación Superior)', prep: { name: 'a preuniversitario', cost: ppp(900000) }, weight: 0.8 },
    AVIATION_AUTHORITY: 'DGAC (Dirección General de Aeronáutica Civil)',
    COUNTY: 'Comuna',
    LONG_TERM_CARE: { name: 'family care (a SENAMA residence, ELEAM, if you have no one)', covers: 0.1, safetyNet: 'SENAMA and the municipality' },
    WORKPLACE: { equality: 'the Dirección del Trabajo', reservist: 'job protection for reservists called up', labourBoard: 'a Juzgado de Letras del Trabajo' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'Radio TETRA + cámara corporal', 'Patrol sedan': 'Radiopatrulla (Hyundai Elantra)', 'Police SUV': 'Radiopatrulla (Toyota Hilux)', 'Pumper engine': 'Bomba', '100-ft aerial ladder truck': 'Mecánica (escala)',
      HMMWV: 'HMMWV', JLTV: 'Piranha', 'M2 Bradley': 'Marder 1A3', Stryker: 'Piranha', 'M1A2 Abrams': 'Leopard 2A4', 'F-16': 'F-16 Fighting Falcon', 'F-35A': 'F-16 Fighting Falcon', 'C-130J': 'C-130H Hercules', 'MH-60R Seahawk': 'AS532 Cougar', 'F/A-18E/F Super Hornet': 'F-16 Fighting Falcon', 'AAV-7 amphibious assault vehicle': 'Mowag Piranha (Infantería de Marina)', 'MV-22 Osprey': 'AS332 Super Puma',
    },
    LOCAL_ENTITIES: { sole: 'Empresa individual (EIRL)', llc: 'SpA (Sociedad por Acciones)', ccorp: 'SA (Sociedad Anónima)' },
    PRIVATE_TITLES: { 'Junior Analyst': 'Analista junior', Analyst: 'Analista', 'Senior Analyst': 'Analista senior', 'Team Supervisor': 'Jefe de equipo', 'Operations Manager': 'Gerente de operaciones', Director: 'Subgerente', 'Senior Director': 'Gerente de área', 'Vice President': 'Gerente corporativo', 'Chief Executive Officer': 'Gerente general', 'Store Manager': 'Jefe de local' },

    /* Schools and credentials */
    EDUCATION: {
      // Gratuidad (2016) for the poorer 60% at adhering universities; otherwise fees, often on the state-backed CAE loan.
      tuition: { community: ppp(1800000), technical: ppp(3500000), online: ppp(1500000), state: ppp(5000000), private: ppp(7000000), elite: ppp(8000000) },
      loans: undefined,
      schools: { community: 'INACAP (centro de formación técnica)', technical: 'Universidad Técnica Federico Santa María', online: 'Universidad de Santiago (online)', state: 'Universidad de Santiago de Chile (USACH)', private: 'Universidad Adolfo Ibáñez', elite: 'Universidad de Chile', academy: 'Escuela Militar del Libertador Bernardo O\'Higgins' },
      words: { 'High School': 'Liceo', 'high-school diploma': 'licencia de enseñanza media', 'high school': 'liceo', GED: 'exámenes libres (validación de estudios)' },
      licenses: {
        'State Bar License': 'Título de abogado (Corte Suprema)', 'Medical License (MD)': 'Título de médico cirujano + EUNACOM', 'Board Certification': 'Especialidad (CONACEM)', 'Certified Public Accountant (CPA)': 'Contador auditor',
        'Peace Officer (POST Basic Academy)': 'Escuela de Formación de Carabineros', 'Registered Nurse (RN)': 'Enfermero universitario (Superintendencia de Salud)', 'Commercial Driver License (Class A)': 'Licencia profesional clase A-5', 'Commercial Driver License (Class B)': 'Licencia profesional clase A-4',
        'Driver\'s License (Class D)': 'Licencia clase B', 'Learner\'s Permit': 'escuela de conductores', 'Professional Engineer (PE)': 'Ingeniero civil (título universitario)', 'EMT (NREMT)': 'TENS (técnico en enfermería)', 'Paramedic (NRP)': 'Técnico en atención prehospitalaria (SAMU)', 'Pharmacist License (NAPLEX + MPJE)': 'Químico farmacéutico',
      },
    },
    SHORT_CYCLE: 'Técnico de nivel superior (CFT)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Licencia clase B', 'Heavy goods vehicle licence (articulated)': 'Licencia profesional A-5', 'Heavy goods vehicle licence (rigid)': 'Licencia profesional A-4', 'Bus & coach licence': 'Licencia profesional A-3', 'Security licence': 'Curso OS-10 de guardia de seguridad (Carabineros)', 'Construction site safety card': 'Curso de prevención de riesgos (mutual de seguridad)', 'Learner licence': 'escuela de conductores' },
    PROFESSIONAL_DEGREES: { jd: 'Derecho (five years) + práctica en la Corporación de Asistencia Judicial', md: 'Medicina (seven years)' },
    UNDERGRAD_ENTRY: { jd: 5, md: 7 },
    APPRENTICESHIP_SYSTEMS: { name: 'Liceo técnico-profesional + práctica profesional', years: 2, pay: ppp(3000000), exam: 'título de técnico de nivel medio' },
    MEDICAL_SYSTEMS: { foundation: 0, allocation: { name: 'the EUNACOM score and the Etapa de Destinación y Formación (rural posts)', kind: 'ranking', comp: 0.8 }, training: 1 },
    LAW_SYSTEMS: { split: false, silk: null, training: 'the six-month práctica at the Corporación de Asistencia Judicial, then the Supreme Court swears you in' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Visa de vacaciones y trabajo', odds: 0.9, years: 1, fee: 100, once: true, partners: { AU: 30, NZ: 30, CA: 35, FR: 30, DE: 30, JP: 30, KR: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Residencia temporal (trabajo, Ley 21.325)', odds: 0.65, years: 2, degree: false, fee: 150 },
        transfer: { name: 'Residencia temporal (traslado intraempresa)', odds: 0.85, years: 2, fee: 150 },
        student: { name: 'Residencia temporal de estudiante', odds: 0.9, years: 2, postStudy: 0, fee: 100 },
        family: { name: 'Residencia temporal por vínculo con chileno', odds: 0.9, years: 2, fee: 100 },
        retiree: { name: 'Residencia temporal (rentista / jubilado)', odds: 0.85, amount: ppp(12000000), minAge: 18, years: 2, fee: 150 },
      },
      pr: { name: 'Residencia definitiva', years: 2, fee: 200 },
      // Carta de nacionalización after five years' residence.
      nat: { years: 5, married: 5, needsPR: true, fromArrival: true, prMin: 0, fee: 100 },
      dualIn: true, dualOut: true, birthright: true, prLapse: 1,
      intlTuition: { mult: 1 },
    },
    ASYLUM: { name: 'Solicitud de refugio (Servicio Nacional de Migraciones)', odds: 0.05, decision: 2, workAfter: 0.5, prYears: 2, support: 0 },
    LICENCE_EXCHANGE: ['AR', 'ES', 'PE', 'CO', 'BR'],
    OVERSTAY_BAN: 2,
    BIRTH_REGISTRATION: { name: 'inscripción del nacimiento at a Chilean consulate', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Residencia temporal (padre de chileno)', needs: 'resident', odds: 0.85, wait: 1, fee: 100 },
    DIASPORA: { share: 0.09, from: [['VE', 4], ['PE', 3], ['HT', 1], ['CO', 2], ['BO', 1]] },
    PEERS: [],

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `Consejo Regional (${p})`, seats: 20, presiding: 'Presidente del Consejo Regional', office: 'cl_mpa', exec: 'Gobernador regional', execOffice: 'cl_governor', veto: false },
      lower: { name: 'Cámara de Diputadas y Diputados', seats: 155, presiding: 'Presidente de la Cámara', office: 'cl_mp' },
      upper: { name: 'Senado', seats: 50, presiding: 'Presidente del Senado', office: 'cl_senator' },
      exec: 'President of Chile', execOffice: 'cl_president', veto: true,
    },
    PARTY_NAMES: { labor: 'Frente Amplio / Partido Socialista', business: 'Chile Vamos / Partido Republicano' },
    CORPORATE_RATE: 0.27,
    HEALTH_SYSTEMS: { wait: 8, waitName: 'lista de espera (GES guarantees for the listed illnesses)', private: { name: 'Isapre (Colmena, Cruz Blanca, Banmédica)', premium: ppp(1800000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military', 'prisons'], association: [] },
    AGENCIES: {
      fbi: { name: 'Policía de Investigaciones de Chile (PDI)', employers: ['PDI — Brigada de Homicidios Metropolitana', 'PDI — Brigada de Investigación Criminal de Valparaíso'], titles: { trainee: 'Aspirante a oficial policial (Escuela de Investigaciones)', agent: 'Detective', senior: 'Subinspector', bau: 'Perito (Laboratorio de Criminalística, LACRIM)', ssa: 'Inspector', asac: 'Subcomisario', sac_cmd1: 'Comisario', sac_cmd2: 'Subprefecto', sac_cmd3: 'Prefecto inspector', sac: 'Director General de la PDI' } },
      gendarmerie: { name: 'Carabineros de Chile', employers: ['Prefectura de Carabineros', 'Comisaría de Carabineros'], titles: { gendarme: 'Carabinero', corporal: 'Cabo', sergeant: 'Sargento', adjutant: 'Suboficial mayor', lieutenant: 'Teniente', captain: 'Capitán', major: 'Mayor', ltColonel: 'Teniente coronel', colonel: 'Coronel', general: 'General Director' } },
      usss: { name: 'Carabineros — Departamento de Seguridad Presidencial', employers: ['Palacio de La Moneda'] },
      dea: { name: 'OS-7 (Carabineros) / Brigada Antinarcóticos (PDI)', employers: ['OS-7 — Santiago'] },
      borderPatrol: { name: 'PDI — Jefatura Nacional de Migraciones y Policía Internacional', employers: ['PDI — Aeropuerto Arturo Merino Benítez', 'PDI — Complejo Fronterizo Chacalluta (Arica)'] },
      tsa: { name: 'DGAC — seguridad aeroportuaria (AVSEC)', employers: ['DGAC — Aeropuerto Arturo Merino Benítez'] },
      federalPrisons: { name: 'Gendarmería de Chile', employers: ['Centro de Detención Preventiva Santiago 1', 'Centro Penitenciario Colina II', 'Centro de Detención Preventiva Santiago Sur (ex Penitenciaría)'] },
      postal: { name: 'Correos de Chile', employers: ['Correos de Chile — centro de distribución'] },
      benefitsClaims: { name: 'IPS (Instituto de Previsión Social) / ChileAtiende', employers: ['ChileAtiende — sucursal'] },
      caseOfficer: { name: 'Agencia Nacional de Inteligencia (ANI)', employers: ['ANI — Santiago'] },
      intelligence: { name: 'Agencia Nacional de Inteligencia (ANI)', employers: ['ANI — Santiago'] },
      sigint: { name: 'Dirección de Inteligencia de Defensa (Estado Mayor Conjunto)', employers: ['Estado Mayor Conjunto — Santiago'] },
      meteorology: { name: 'Dirección Meteorológica de Chile', employers: ['Dirección Meteorológica de Chile — Santiago'] },
      regulatory: { name: 'Financial Regulation (CMF · Banco Central · SII)', employers: ['Comisión para el Mercado Financiero', 'Banco Central de Chile', 'SII'] },
      foreignService: { name: 'Ministerio de Relaciones Exteriores (Cancillería)', employers: ['Cancillería — Santiago'] },
      parkService: { name: 'CONAF (guardaparques)', employers: ['Parque Nacional Torres del Paine', 'Parque Nacional Conguillío', 'Parque Nacional Vicente Pérez Rosales'] },
      airTrafficControl: { name: 'DGAC air traffic control', employers: ['Centro de Control de Área Santiago', 'Torre de control Arturo Merino Benítez'] },
      nationalLab: { name: 'CChEN / ANID', employers: ['Comisión Chilena de Energía Nuclear', 'Agencia Nacional de Investigación y Desarrollo'] },
      oig: { name: 'Contraloría General de la República', employers: ['Contraloría General de la República — Santiago'] },
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, stateFire: null, gameWarden: null, probation: null,
      education: { name: 'Educación pública (Servicio Local de Educación Pública)', employer: (c) => `liceo municipal de ${town(c)}`, titles: { sub: 'Profesor de reemplazo', teacher: 'Profesor (carrera docente: temprano)', senior: 'Profesor (carrera docente: avanzado)', coach: 'Profesor de educación física', specialist: 'Orientador', chair: 'Jefe de UTP (Unidad Técnico-Pedagógica)', ap: 'Inspector general', principal: 'Director de liceo', director: 'Jefe del DAEM', assistantSuper: 'Director del Servicio Local de Educación Pública', ...cmd('superintendent', ['Seremi de Educación', 'Subsecretario de Educación'], 'Ministro de Educación') } },
      municipalAdmin: { name: 'Municipalidad', employer: (c) => `Municipalidad de ${town(c)}`, titles: { clerk: 'Administrativo municipal', deputyClerk: 'Técnico municipal', cityClerk: 'Secretario municipal', analyst: 'Profesional (SECPLA)', seniorAnalyst: 'Profesional grado alto', financeDirector: 'Director de Administración y Finanzas', manager: 'Director de obras municipales', acm: 'Administrador municipal', ...cmd('cityManager', ['Concejal (elected)'], 'Alcalde (elected)') } },
      police: {
        name: 'Carabineros de Chile', employer: (c) => comisaria(c),
        titles: { recruit: 'Carabinero alumno (Escuela de Formación de Carabineros)', officer: 'Carabinero', senior: 'Cabo segundo', detective: 'Cabo primero (SIP, Sección de Investigación Policial)', seniorDetective: 'Sargento segundo (SIP)', detSergeant: 'Sargento primero (Labocar)', detLieutenant: 'Teniente (OS-9, investigaciones)', detCaptain: 'Capitán (OS-9)', sergeant: 'Sargento primero', lieutenant: 'Teniente', captain: 'Capitán (subcomisario)', deputyChief: 'Mayor (comisario)', ...cmd('chief', ['Teniente coronel', 'Coronel (prefecto)', 'General (jefe de zona)', 'General Inspector'], 'General Director de Carabineros') },
      },
      corrections: { name: 'Gendarmería de Chile', employer: (c) => `Centro penitenciario de ${town(c)} (Gendarmería de Chile)` },
      fire: {
        name: 'Bomberos de Chile', employer: (c) => FIRE[town(c)] ?? `Cuerpo de Bomberos de ${town(c)}`,
        titles: { recruit: 'Aspirante', firefighter: 'Bombero voluntario', engineer: 'Maquinista', inspector: 'Inspector de prevención', investigator: 'Perito de incendios (Departamento de Investigación de Incendios)', lieutenant: 'Teniente', captain: 'Capitán', battalion: 'Director de compañía', deputyChief: 'Segundo Comandante', chief_cmd1: 'Comandante', chief: 'Superintendente' },
      },
      ems: {
        name: 'SAMU (131)', employer: (c, s, sn) => (s === 'CL-RM' ? 'SAMU Metropolitano' : `SAMU ${sn}`),
        titles: { emt: 'TENS reanimador', paramedic: 'Técnico paramédico (SAMU)', criticalCare: 'Enfermero reanimador (móvil avanzado)', flight: 'Enfermero de rescate aeromédico', fto: 'Instructor de reanimación', supervisor: 'Enfermero coordinador', captain: 'Jefe de base SAMU', deputy: 'Médico regulador', ...cmd('chief', ['Director del SAMU regional', 'Subsecretario de Redes Asistenciales'], 'Ministro de Salud') },
      },
      dispatch: { name: 'Central de Comunicaciones de Carabineros (CENCO, 133)', employer: (c, s, sn) => `CENCO — ${sn}`, titles: { trainee: 'Operador en formación', telecommunicator: 'Operador de la CENCO', senior: 'Operador senior', training: 'Instructor', supervisor: 'Jefe de turno', ...cmd('director', ['Jefe de la central', 'Jefe de la zona'], 'Director de Logística de Carabineros') } },
      prosecution: { name: 'Ministerio Público', employer: (c, s, sn) => `Fiscalía Local de ${town(c)} (Fiscalía Regional ${sn})`, titles: { clerk: 'Abogado asistente', ada: 'Fiscal adjunto', senior: 'Fiscal adjunto (delitos violentos)', trial: 'Fiscal jefe', chiefDeputy: 'Fiscal regional', ...cmd('first', ['Director ejecutivo nacional del Ministerio Público'], 'Fiscal Nacional') } },
      revenue: { name: 'SII', employer: (c) => `SII — Dirección Regional de ${town(c)}`, titles: { agent: 'Fiscalizador', auditor: 'Fiscalizador tributario', senior: 'Fiscalizador senior', fraud: 'Fiscalizador (delitos tributarios)', supervisor: 'Jefe de departamento', commissioner: 'Director regional' } },
    }),
    NATIONAL_SERVICES: ['police'],
    POLICE_UNITS: { k9: 'Escuela de Adiestramiento Canino (Carabineros)', swat: 'GOPE (Grupo de Operaciones Policiales Especiales)', traffic: 'SIAT (Sección de Investigación de Accidentes en el Tránsito)', narcotics: 'OS-7 (Departamento Antidrogas)', gang: 'OS-9 (Investigación de Organizaciones Criminales)', negotiator: 'Negociador (GOPE)', sro: 'Plan Cuadrante (Carabinero de cuadrante)', instructor: 'Escuela de Formación de Carabineros', ia: 'Departamento de Asuntos Internos', protection: 'Departamento de Seguridad Presidencial' },
    POLICE_BUREAUS: { homicide: 'Brigada de Homicidios (PDI)', svu: 'Brigada de Delitos Sexuales (PDI)', property: 'Brigada Investigadora de Robos (PDI)', robbery: 'Brigada Investigadora de Robos (PDI)', cyber: 'Brigada Investigadora del Cibercrimen (PDI)' },
    DIRECT_ENTRY: { police: [{ id: 'cadetInspector', name: 'Aspirante a oficial (Escuela de Carabineros del General Carlos Ibáñez del Campo)', levelId: 'lieutenant', education: 'highschool', maxAge: 24, odds: 0.12, school: 'the Escuela de Carabineros del General Carlos Ibáñez del Campo' }] },

    /* The armed forces (Fuerzas Armadas de Chile) */
    FORCES: {
      pay: 0.45, exposure: 0.15,
      // Ley 20.045 (2005): volunteers first; a sorteo fills any shortfall in the year's quota.
      conscription: { kind: 'lottery', age: 18, months: 12, share: 0.05, branch: 'army', genders: ['male'], name: 'Servicio Militar', text: 'The year\'s volunteers did not fill the quota: your name came up in the sorteo. Report to your regiment for a year as a soldado conscripto.' },
      branches: {
        army: { name: 'Ejército de Chile', icon: '🇨🇱', motto: 'Siempre vencedor, jamás vencido', basic: 'instrucción básica as a soldado conscripto at a regiment', officerSchool: 'the Escuela Militar del Libertador Bernardo O\'Higgins, Santiago', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        navy: { name: 'Armada de Chile', icon: '⚓', motto: 'Vencer o morir', basic: 'the Escuela de Grumetes Alejandro Navarrete Cisterna, Isla Quiriquina', officerSchool: 'the Escuela Naval Arturo Prat, Valparaíso', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Fuerza Aérea de Chile (FACh)', icon: '✈️', motto: 'Fuerza Aérea de Chile', basic: 'the Escuela de Especialidades Sargento 1.º Adolfo Menadier Rojas', officerSchool: 'the Escuela de Aviación Capitán Manuel Ávalos Prado, El Bosque', enlisted: AIR_ENLISTED, officer: AIR_OFFICERS },
        marines: { name: 'Cuerpo de Infantería de Marina', icon: '⚓', motto: 'Vencer o morir', basic: 'the Escuela de Grumetes, Isla Quiriquina', officerSchool: 'the Escuela Naval Arturo Prat, Valparaíso', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        guard: { name: 'Reserva del Ejército de Chile', icon: '🛡️', motto: 'Siempre vencedor, jamás vencido', basic: 'instrucción de reservistas', officerSchool: 'the Escuela Militar (oficiales de reserva)', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['santiagocl', 'II División Motorizada, Santiago'], ['antofagasta', 'I División de Ejército, Antofagasta'], ['arica', 'VI División de Ejército (Arica–Iquique)'], ['concepcion', 'III División de Montaña, Concepción'], ['puntaarenas', 'V División de Ejército, Punta Arenas']],
        navy: [['valparaiso', 'Base Naval de Valparaíso'], ['concepcion', 'Base Naval Talcahuano'], ['puntaarenas', 'Tercera Zona Naval, Punta Arenas']],
        airforce: [['santiagocl', 'Base Aérea El Bosque'], ['antofagasta', 'Base Aérea Cerro Moreno (F-16)'], ['puntaarenas', 'Base Aérea Chabunco']],
        marines: [['valparaiso', 'Destacamento de Infantería de Marina N.º 1 Patricio Lynch'], ['concepcion', 'Destacamento de Infantería de Marina N.º 3 Aldea']],
        guard: [['santiagocl', 'Guarnición de Santiago']],
      },
      overseas: {
        army: [['Cyprus', 'UNFICYP', 1, false], ['Bosnia and Herzegovina', 'EUFOR Althea', 1, false], ['Antarctica', 'Base General Bernardo O\'Higgins', 1, false]],
        navy: [['Antarctica', 'Campaña Antártica (AGS Almirante Viel)', 1, false]],
        airforce: [['Antarctica', 'Base Presidente Eduardo Frei Montalva', 1, false]],
        marines: [['Cyprus', 'UNFICYP', 1, false]],
      },
    },
    MIL_SPECIAL: {
      drill: { names: 'Instructor de conscriptos' },
      recruiter: { names: 'Dirección General de Movilización Nacional (cantón de reclutamiento)' },
      honorGuard: { names: 'Regimiento Escolta Presidencial N.º 1 Granaderos', desc: 'The President\'s mounted escort and the changing of the guard at La Moneda.' },
      rotc: null,
      joint: { names: 'Oficial del Estado Mayor Conjunto (Santiago)' },
      fellow: { names: 'Investigador, Academia Nacional de Estudios Políticos y Estratégicos (ANEPE)' },
      commissioning: 'the curso de oficiales de los servicios for NCOs',
      chiefs: { army: 'Comandante en Jefe del Ejército', navy: 'Comandante en Jefe de la Armada', airforce: 'Comandante en Jefe de la Fuerza Aérea', marines: 'Comandante General del Cuerpo de Infantería de Marina' },
      chairman: 'Jefe del Estado Mayor Conjunto',
    },
    PME: { enlisted: ['Escuela de Suboficiales del Ejército (curso de cabo)', 'Curso de sargento', 'Curso de suboficial', 'Curso de suboficial mayor', 'Curso de suboficial mayor de institución'], officer: ['Curso de capitanes', 'Academia de Guerra del Ejército', 'Curso de Alto Mando (ANEPE)'] },
    QUALS: { airborne: 'Curso de paracaidista militar (Escuela de Paracaidistas y Fuerzas Especiales, Peldehue)', rangerSchool: 'Curso de comando', jumpmaster: 'Curso de jefe de salto', pathfinder: 'Curso de explorador', combatDiver: 'Curso de buzo táctico', dli: 'Curso de idiomas', instructor: 'Curso de instructor', sere: 'Curso de supervivencia', expertBadge: 'Curso de montaña (Escuela de Montaña, Río Blanco)' },
    SOF: {
      ranger: sf('Brigada de Operaciones Especiales Lautaro', 'the curso de comando', 'Brigada de Operaciones Especiales Lautaro, Peldehue', 'boina negra', 'The Army\'s commandos and special forces.', ['a counter-terrorism standby in Santiago', 'a mountain exercise on the Andes border']),
      seal: sf('Agrupación de Buzos Tácticos', 'the curso de buzo táctico', 'Agrupación de Buzos Tácticos, Valparaíso', 'buzo táctico badge', 'The Navy\'s combat divers.', ['a harbour-protection standby in Valparaíso']),
      raider: sf('Agrupación de Comandos de Infantería de Marina', 'the curso de comando IM', 'Agrupación de Comandos IM N.º 51', 'comando IM badge', 'The marines\' amphibious commandos.', ['an amphibious raid exercise']),
    },
    BILLETS: { ground: { member: 'Fusilero', teamLeader: 'Cabo (jefe de escuadra)', squadLeader: 'Sargento (jefe de grupo)', platoonSergeant: 'Sargento primero de sección', opsNco: 'Suboficial de operaciones', firstSergeant: 'Suboficial de compañía', seniorStaffNco: 'Suboficial mayor del batallón', csm: 'Suboficial mayor de la brigada', platoonLeader: 'Comandante de sección', xo: 'Segundo comandante de compañía', companyCommander: 'Comandante de compañía', staff: 'Oficial de operaciones (S3)', battalionCommander: 'Comandante de batallón', higher: 'Estado mayor de la brigada', units: { squad: 'Escuadra', platoon: 'Sección', company: 'Compañía', battalion: 'Batallón' } } },
    MIL_UNITS: { ground: ['Regimiento de Infantería N.º 1 Buin', 'Regimiento Escolta Presidencial N.º 1 Granaderos', 'Brigada Acorazada Coraceros', 'Brigada de Operaciones Especiales Lautaro'], naval: ['Fragata Almirante Williams', 'Fragata Almirante Cochrane', 'Submarino O\'Higgins', 'Buque escuela Esmeralda'], air: ['Grupo de Aviación N.º 3 (F-16)', 'Grupo de Aviación N.º 10 (transport)', 'Grupo de Aviación N.º 12 (Punta Arenas)'], marines: ['Destacamento IM N.º 1 Patricio Lynch', 'Destacamento IM N.º 4 Cochrane'] },
    MIL_SUMMARY: 'a sanción disciplinaria (Reglamento de Disciplina)',
    SERVICE_TERMS: { maxYears: { enlisted: 35, officer: 38 }, ages: { enlisted: 55, officer: 60, flag: 62 }, join: { enlisted: [18, 24], officer: [17, 23] }, name: 'tiempo de servicio' },
    MILITARY_JUSTICE: { code: 'the Código de Justicia Militar', court: 'a Juzgado Militar (and the Corte Marcial)', prison: 'a recinto militar de detención', counsel: 'abogado defensor' },
    VETTING: { form: 'acreditación de seguridad (Estado Mayor Conjunto)', publicTrust: 'Reservado', secret: 'Secreto', topSecret: 'Secreto (alto mando)' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Escuela Militar del Libertador Bernardo O\'Higgins', navy: 'Escuela Naval Arturo Prat', airforce: 'Escuela de Aviación Capitán Manuel Ávalos Prado' },
    COMBAT_TEMPO: 0.15,
    // The armed forces keep their own pay-as-you-go retiro (CAPREDENA), outside the AFPs.
    MIL_PENSIONS: { name: 'Pensión de retiro (CAPREDENA)', rate: 0.03, cap: 1.0, vest: 20, immediate: { enlisted: 20, officer: 20 }, deferredAge: 65 },
    THEATERS: [
      { id: 'peacekeeping', name: 'a UN peacekeeping mission that turned into combat', adversary: 'militias', intensity: 1, home: 0, weight: 15 },
      { id: 'northBorder', name: 'a crisis on the northern border', adversary: 'a neighbour', intensity: 2, home: 0.05, weight: 3 },
    ],
    WAR_START_CHANCE: 0.002,
    // Approximation: decorations as the Army awards them (the Navy and FACh have their own names).
    MEDALS: {
      moh: { name: 'Condecoración al Valor', ribbon: R('#d52b1e', '#fff', '#0039a6') }, serviceCross: { name: 'Cruz al Mérito Militar' }, silverStar: { name: 'Condecoración al Mérito Militar' },
      dsm: { name: 'Condecoración Presidente de la República' }, legionOfMerit: { name: 'Gran Estrella al Mérito Militar' }, bronzeStar: { name: 'Condecoración al Mérito Militar (con distintivo)' }, purpleHeart: null,
      msm: { name: 'Estrella Militar de las Fuerzas Armadas (años de servicio)' }, commendation: { name: 'Anotación de mérito' }, achievement: { name: 'Felicitación' },
      combatAction: null, goodConduct: { name: 'Distintivo de buena conducta' }, humanitarian: null, expeditionary: { name: 'United Nations Medal (UNFICYP)' }, ndsm: null,
    },
    // The Order of Merit of Chile and the Order of Bernardo O'Higgins are given to foreigners; Chileans get none.
    ORDERS: null,
    PARDON: 'the President (indulto particular)',
    BENCHES: {
      route: 'career', appointedBy: 'the President, from the courts\' ternas (and the Senate for the Supreme Court)', retire: 75,
      school: { name: 'the Programa de Formación at the Academia Judicial', exam: 'the Academia Judicial\'s concurso', years: 1, maxAge: 50, practiceInstead: 0, minSmarts: 60 },
      ladder: [
        { id: 'policiaLocal', name: 'Juez de policía local', icon: '🔨', salary: ppp(40000000), minYears: 2, entry: true },
        { id: 'garantia', name: 'Juez de garantía', icon: '⚖️', salary: ppp(60000000), minYears: 3, entry: true },
        { id: 'top', name: 'Juez del Tribunal de Juicio Oral en lo Penal', icon: '⚖️', salary: ppp(70000000), minYears: 6 },
        { id: 'apelaciones', name: 'Ministro de Corte de Apelaciones', icon: '📜', salary: ppp(90000000), minYears: 12 },
        { id: 'suprema', name: 'Ministro de la Corte Suprema', icon: '🏛️', salary: ppp(110000000), minYears: 20 },
      ],
    },
  },
};
