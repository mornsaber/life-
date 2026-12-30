/**
 * Colombia, built on Mexico: a unitary presidential republic of 32 departments and the Capital
 * District, with one national police (the Policía Nacional, a body of the Ministry of Defence),
 * municipal and volunteer fire brigades, the Fiscalía General de la Nación (1991), the dual
 * pension system of Colpensiones and the private AFPs (Ley 100 de 1993), the EPS health system,
 * the ICFES Saber 11, and military service for men at 18 (la libreta militar).
 *
 * Amounts are pesos converted at about 2023 PPP (COP 1,450 per US$), 2025 rules.
 * The history (Gran Colombia, the Thousand Days' War, La Violencia, the Frente Nacional, the
 * conflict and the 2016 peace) lives in world/Eras.js; the names of the day (the DAS, the ISS,
 * the Seguro Social, the Examen de Estado) in its RENAMES; the draft of each era in Conscription.js;
 * the parties in politics/PartySystem.js; moments in world/AndesAegeanEpisodes.js.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const COP = 1450;
const ppp = (local) => Math.round(local / COP);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
const town = (c) => String(c).split(',')[0];
// No departmental income tax: departments live on liquor, tobacco and vehicle taxes; cities on the predial and ICA.
const dept = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.008, salesTax: 0.19, rightToWork: false, cannabis: false, dui: { fineMult: 1.3, suspendYears: 3 }, minWage: ppp(6000), population: 'medium', disasters: { flood: 0.04 }, ...extra });
const city = (name, icon, type, state, col, market, size, population, fare) => ({ name, icon, type, state, col, market, locality: 0.15, transit: type === 'Rural' ? 4 : size === 'small' ? 15 : 50, fare: type === 'Rural' ? 0 : ppp(fare), walkable: type !== 'Rural', size, population });
/** The metropolitan police of the big cities; elsewhere the department's police command. */
const METRO = { Bogotá: 'Policía Metropolitana de Bogotá (MEBOG)', Medellín: 'Policía Metropolitana del Valle de Aburrá (MEVAL)', Cali: 'Policía Metropolitana de Santiago de Cali (MECAL)', Barranquilla: 'Policía Metropolitana de Barranquilla (MEBAR)', Cartagena: 'Policía Metropolitana de Cartagena de Indias (MECAR)', Bucaramanga: 'Policía Metropolitana de Bucaramanga (MEBUC)', Villavicencio: 'Policía Metropolitana de Villavicencio (MEVIL)' };
const policeHq = (c, s, sn) => METRO[town(c)] ?? `Departamento de Policía ${sn}`;
const FIRE = { Bogotá: 'Unidad Administrativa Especial Cuerpo Oficial de Bomberos de Bogotá', Medellín: 'Cuerpo Oficial de Bomberos de Medellín', Cali: 'Cuerpo de Bomberos Voluntarios de Cali', Barranquilla: 'Cuerpo Oficial de Bomberos de Barranquilla', Cartagena: 'Cuerpo de Bomberos de Cartagena de Indias', Bucaramanga: 'Bomberos de Bucaramanga' };
const ARMY_ENLISTED = ['Soldado', 'Cabo tercero', 'Cabo segundo', 'Cabo primero', 'Sargento segundo', 'Sargento viceprimero', 'Sargento primero', 'Sargento mayor', 'Sargento mayor de comando'];
// Approximation: Colombia has nine officer grades (no general de división); the tenth rung is the general who commands the Military Forces.
const ARMY_OFFICERS = ['Subteniente', 'Teniente', 'Capitán', 'Mayor', 'Teniente coronel', 'Coronel', 'Brigadier general', 'Mayor general', 'General', 'General (Comandante General de las Fuerzas Militares)'];
const NAVY_ENLISTED = ['Marinero', 'Cabo tercero', 'Cabo segundo', 'Cabo primero', 'Suboficial segundo', 'Suboficial primero', 'Suboficial jefe', 'Suboficial jefe técnico', 'Suboficial jefe técnico de comando'];
const NAVY_OFFICERS = ['Guardiamarina', 'Teniente de corbeta', 'Teniente de fragata', 'Teniente de navío', 'Capitán de corbeta', 'Capitán de fragata', 'Capitán de navío', 'Contraalmirante', 'Vicealmirante', 'Almirante'];
const AIR_ENLISTED = ['Soldado', 'Aerotécnico', 'Técnico cuarto', 'Técnico tercero', 'Técnico segundo', 'Técnico primero', 'Técnico subjefe', 'Técnico jefe', 'Técnico jefe de comando'];

export const CO = {
  id: 'CO',
  basedOn: 'MX',
  groups: [],
  // Bilateral social-security agreements (and the Ibero-American multilateral one).
  agreements: ['ES', 'AR', 'CL', 'UY', 'EC', 'PE', 'FR', 'DE'],
  licenceExchange: ['ES', 'PE', 'EC', 'CL'],
  peers: [],
  // The Andean Community and the Mercosur Residence Agreement (associated, 2012).
  freeMovement: ['EC', 'PE', 'BO', 'AR', 'BR', 'UY', 'PY', 'CL'],
  religion: { catholic: 70, evangelical: 14, pentecostal: 5, none: 11 },
  farm: { price: 3500, unit: 'ha', plots: [5, 10, 25, 50, 100], prod: 0.55, grass: 1.3, drought: 0.8, flood: 1.2, crops: ['corn', 'rice', 'vegetables', 'orchard', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Colombia',
    flag: '🇨🇴',
    demonym: 'Colombian',
    capital: 'Bogotá',
    emergency: '123',
    currency: { code: 'COP', symbol: '$', perUsd: COP },
    languages: ['Spanish'],
    retirementAge: 62,
    informality: 0.56,
    tax: {
      // Impuesto de renta, 2025, in UVT (COP 49,799): nothing to 1,090 UVT; 19%, 28%, 33%, 35%, 37%, 39% above.
      // Approximation: the 25% exemption on labour income is folded into a larger allowance.
      allowance: ppp(65000000),
      brackets: [[ppp(30400000), 0.19], [ppp(119500000), 0.28], [ppp(227600000), 0.33], [ppp(512900000), 0.35], [ppp(599100000), 0.37], [Infinity, 0.39]],
      // Employee shares: 4% pension, 4% health (EPS), up to 25 minimum wages a month.
      contributions: [{ name: 'Aporte a pensión (Colpensiones / AFP)', rate: 0.04, from: 0, to: ppp(427000000) }, { name: 'Aporte a salud (EPS)', rate: 0.04, from: 0, to: ppp(427000000) }],
      label: 'DIAN',
    },
    // Colpensiones (the RPM): 1,300 weeks; women at 57, men at 62; 65–80% of the last ten years' pay.
    pension: { kind: 'cpp', name: 'Pensión de vejez (Colpensiones / fondo privado)', years: 25, cap: ppp(427000000), replace: 0.65, flat: 0, ages: [57, 62] },
    health: { name: 'the EPS (Sistema General de Seguridad Social en Salud)', short: 'the EPS', deductible: 0, coinsurance: 0.1, oopMax: ppp(1200000) },
    // The cuota monetaria of the family subsidy, paid by the cajas de compensación to workers earning up to four minimum wages.
    childBenefit: { amount: ppp(600000), phaseOutFrom: ppp(68000000), name: 'Cuota monetaria del subsidio familiar (caja de compensación)' },
    terms: {
      'Federal government': 'Gobierno nacional', 'National government': 'Gobierno nacional', 'State government': 'Gobernación', 'Federal income tax': 'impuesto de renta', 'State income tax': 'impuesto de renta',
      'Social Security': 'pensión (Colpensiones)', '401(k)': 'fondo de pensiones voluntarias', IRA: 'cuenta AFC', IRS: 'DIAN', Medicaid: 'Sisbén (régimen subsidiado)', Medicare: 'EPS', 'GI Bill': 'veterans\' education support',
      AFORE: 'fondo de pensiones (AFP)', IMSS: 'EPS', ISSSTE: 'EPS', Infonavit: 'Fondo Nacional del Ahorro', CDMX: 'Bogotá', SAT: 'DIAN',
      'high school': 'colegio', 'High School': 'Colegio',
    },
    names: {
      male: ['Santiago', 'Sebastián', 'Juan David', 'Andrés', 'Carlos', 'Daniel', 'Alejandro', 'Felipe', 'Camilo', 'Julián', 'Mateo', 'Jhon', 'Juan Pablo', 'Luis Fernando', 'Óscar', 'Jorge'],
      female: ['Valentina', 'Mariana', 'Daniela', 'Laura', 'Natalia', 'Paula', 'Juliana', 'Camila', 'Isabella', 'Andrea', 'Carolina', 'Luisa', 'Diana', 'Paola', 'Sara', 'Marcela'],
      last: ['Rodríguez', 'Gómez', 'González', 'Martínez', 'García', 'López', 'Hernández', 'Sánchez', 'Ramírez', 'Pérez', 'Díaz', 'Torres', 'Moreno', 'Rojas', 'Vargas', 'Restrepo'],
    },
    provinces: {
      'CO-DC': dept('Bogotá D.C.', { population: 'enterprise', propertyTax: 0.009, disasters: { earthquake: 0.01 } }),
      'CO-ANT': dept('Antioquia', { population: 'enterprise', disasters: { flood: 0.07 } }),
      'CO-VAC': dept('Valle del Cauca', { population: 'large', disasters: { flood: 0.04, earthquake: 0.01 } }),
      'CO-ATL': dept('Atlántico', { population: 'large', disasters: { flood: 0.05 } }),
      'CO-BOL': dept('Bolívar', { population: 'large', disasters: { flood: 0.05, hurricane: 0.01 } }),
      'CO-SAN': dept('Santander', { population: 'large', disasters: { earthquake: 0.02 } }),
      'CO-TOL': dept('Tolima', { disasters: { flood: 0.03 } }),
      'CO-MET': dept('Meta', { disasters: { flood: 0.05, wildfire: 0.02 } }),
      'CO-AMA': dept('Amazonas', { population: 'small', disasters: { flood: 0.06 } }),
    },
    cities: {
      bogota: city('Bogotá', '🏔️', 'Capital region', 'CO-DC', 0.5, 0.34, 'mega', [7900000, 11300000], 160000),
      medellin: city('Medellín', '🚡', 'Major metro', 'CO-ANT', 0.47, 0.32, 'enterprise', [2600000, 4100000], 150000),
      cali: city('Cali', '💃', 'Major metro', 'CO-VAC', 0.43, 0.29, 'enterprise', [2300000, 3000000], 130000),
      barranquilla: city('Barranquilla', '🎭', 'Coastal metro', 'CO-ATL', 0.42, 0.28, 'large', [1300000, 2400000], 120000),
      cartagena: city('Cartagena', '🏰', 'Coastal metro', 'CO-BOL', 0.47, 0.32, 'large', [1050000, 1100000], 120000),
      bucaramanga: city('Bucaramanga', '🐜', 'Mid-size city', 'CO-SAN', 0.42, 0.28, 'large', [600000, 1300000], 110000),
      villavicencio: city('Villavicencio', '🐄', 'Mid-size city', 'CO-MET', 0.38, 0.26, 'medium', [550000, 550000], 90000),
      tolemaida: city('Tolemaida, Tolima', '🪖', 'Rural', 'CO-TOL', 0.35, 0.22, 'small', [30000, 30000], 0),
      leticia: city('Leticia, Amazonas', '🌳', 'Small town', 'CO-AMA', 0.36, 0.22, 'small', [50000, 50000], 40000),
    },
    hometowns: ['bogota', 'bogota', 'bogota', 'bogota', 'medellin', 'medellin', 'medellin', 'cali', 'cali', 'barranquilla', 'barranquilla', 'cartagena', 'bucaramanga', 'villavicencio', 'tolemaida', 'leticia'],
    population: { 'CO-DC': 7.9e6, 'CO-ANT': 6.8e6, 'CO-VAC': 4.6e6, 'CO-ATL': 2.8e6, 'CO-BOL': 2.2e6, 'CO-SAN': 2.3e6, 'CO-TOL': 1.35e6, 'CO-MET': 1.1e6, 'CO-AMA': 0.08e6 },
  },
  // Constitution of 1991: representatives at 25, senators and the President at 30; the President
  // serves four years and (since 2015) cannot be re-elected; governors and mayors serve one term.
  offices: {
    co_mpa: { country: 'CO', name: 'Diputado a la Asamblea Departamental', icon: '🏛️', level: 3, term: 4, termLimit: 0, salary: ppp(70000000), minAge: 21, residency: 1, cost: ppp(60000000), fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    co_governor: { country: 'CO', name: 'Gobernador', icon: '⭐', level: 4, term: 4, termLimit: 1, salary: ppp(250000000), minAge: 30, residency: 1, cost: ppp(1500000000), fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    co_mp: { country: 'CO', name: 'Representante a la Cámara', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: ppp(560000000), minAge: 25, residency: 1, cost: ppp(400000000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    co_senator: { country: 'CO', name: 'Senador de la República', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: ppp(560000000), minAge: 30, residency: 1, cost: ppp(900000000), statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    co_president: { country: 'CO', name: 'President of Colombia', icon: '🇨🇴', level: 5, term: 4, termLimit: 1, salary: ppp(470000000), minAge: 30, residency: 1, cost: ppp(30000000000), statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // The 2004 accusatory system (Ley 906): oral trials before a judge; no juries since 1991.
    JUSTICE: { trial: 'bench', sentence: 0.9, jail: (c) => `Unidad de Reacción Inmediata (URI) de ${town(c)}`, prison: 'an INPEC establecimiento penitenciario', legalAid: 'a defensor público (Defensoría del Pueblo)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Liquidación patrimonial de persona natural no comerciante', wait: 2 }, plan: { name: 'Negociación de deudas (insolvencia de persona natural, centro de conciliación)', years: 5, wait: 2 }, homestead: 0, wildcard: ppp(5000000), creditYears: 4 },
    // Inheritances pay the 15% ganancia ocasional above the exempt parts (the family home and 13,000 UVT for heirs). Approximation.
    INHERITANCE: { name: 'Ganancia ocasional (herencias)', perHeir: true, exemption: ppp(160000000), brackets: [[Infinity, 0.15]] },
    // The Mecanismo de Protección al Cesante: up to six months of health and pension contributions and a small bonus. Approximation as a flat sum.
    UNEMPLOYMENT: { name: 'Mecanismo de Protección al Cesante (caja de compensación)', flat: ppp(4200000), years: 0.5 },
    // Cesantías: a month's pay a year into the severance fund, paid out on leaving (dismissal without cause adds 20–30 days a year).
    SEVERANCE: { perYear: 1 / 12, base: 0 },
    DISABILITY: { name: 'Pensión de invalidez (Colpensiones / AFP)', rate: 0.45, floor: ppp(17082000), cap: ppp(120000000), minYears: 1, odds: 0.6, stages: ['Calificación de pérdida de capacidad laboral (EPS / AFP)', 'Junta Regional de Calificación de Invalidez', 'Junta Nacional de Calificación de Invalidez'] },
    // Independent workers pay health and pension on 40% of their income (the Planilla PILA).
    SELF_EMPLOYED: { name: 'Aportes como independiente (PILA, 40% del ingreso)', rate: 0.114, cap: ppp(170000000) },
    CREDIT: { name: 'DataCrédito Experian / TransUnion score', registry: true },
    SMALL_BIZ_LOAN: 'Bancóldex loan with a Fondo Nacional de Garantías guarantee',
    VETERANS: { orgs: ['Asociación Colombiana de Oficiales en Retiro de las Fuerzas Militares (ACORE)', 'Asociación de Suboficiales en Retiro'], care: 'the Hospital Militar Central and the Subsistema de Salud de las Fuerzas Militares' },
    STOCK_INDEX: 'MSCI COLCAP (Bolsa de Valores de Colombia)',
    MORTGAGES: {
      closing: 0.03, stress: 0.03,
      products: {
        pesos: { name: 'Crédito hipotecario en pesos (tasa fija, 20 años)', years: 20, rateAdj: 0.05, minDown: 0.3, minScore: 600, maxDti: 0.3 },
        uvr: { name: 'Crédito hipotecario en UVR (indexed to inflation)', years: 20, rateAdj: 0.02, minDown: 0.3, minScore: 600, maxDti: 0.3, arm: true, reset: 1 },
        fna: { name: 'Fondo Nacional del Ahorro (with a Mi Casa Ya subsidy)', years: 20, rateAdj: 0.01, minDown: 0.2, minScore: 550, maxDti: 0.3 },
      },
    },
    UNIONS: { police: null, fire: 'Sindicato de Bomberos de Bogotá (Sinalbobo)', ems: 'ANTHOC', health: 'ANTHOC (Asociación Nacional de Trabajadores Hospitalarios)', education: 'FECODE', public: 'CUT', prisons: null, transport: 'CUT (transporte)', rail: null, aviation: 'ACAV (Asociación Colombiana de Auxiliares de Vuelo)', pilots: 'ACDAC (Asociación Colombiana de Aviadores Civiles)', trades: 'CGT (construcción)', industry: 'USO (Unión Sindical Obrera)', retail: 'CTC', hospitality: 'CGT', services: 'CGT', media: 'FECOLPER', tech: null, arts: 'ACA (Asociación Colombiana de Actores)', postal: 'CUT' },
    CADETS: { jrotc: 'colegio militar (bachillerato con instrucción militar)', seaCadets: 'colegio naval' },
    FOREIGN_SERVICE_EXAM: 'Concurso de ingreso a la Carrera Diplomática y Consular (Academia Diplomática Augusto Ramírez Ocampo)',
    PROSECUTORS: ['Fiscalía General de la Nación', 'Defensoría del Pueblo', 'INPEC (vigilancia electrónica)'],
    VOLUNTEER_SERVICES: { fire: 'Bomberos Voluntarios', police: null, sar: 'Defensa Civil Colombiana', ambulance: 'Cruz Roja Colombiana (socorristas)', wildland: null, auxiliary: null, cap: null, cert: 'Defensa Civil Colombiana', redcross: 'Cruz Roja Colombiana', skiPatrol: null, mrc: null },
    VOLUNTEER_RANKS: { fire: ['Aspirante', 'Bombero raso', 'Cabo', 'Sargento', 'Teniente', 'Capitán', 'Comandante del cuerpo'], sar: ['Voluntario en formación', 'Voluntario', 'Coordinador de grupo', 'Jefe de seccional', 'Director seccional', 'Subdirector', 'Director Nacional'] },
    VOLUNTEER_PARENTS: {},
    VOLUNTEER_MEDAL: 'Medalla al Mérito Bomberil',
    NATIONAL_SERVICE: { overseas: null, domestic: null },
    ACCOUNTS: { dc: 'Fondo de pensiones voluntarias (empresa)', roth: { name: 'Cuenta AFC (Ahorro para el Fomento de la Construcción)', limit: ppp(60000000) }, traditional: { name: 'Fondo de pensiones voluntarias', limit: ppp(20000000), share: 0.3 } },
    REFERENDUMS: {
      consulta: { name: 'Consulta popular municipal on a mining project', icon: '⛏️', support: 0.8, effects: { services: 0 }, pitch: 'Vote on whether to allow a gold mine in the municipality\'s páramo.' },
    },
    ENTRANCE_EXAMS: { name: 'Saber 11 (ICFES) and the university\'s own admission exam', prep: { name: 'a preicfes course', cost: ppp(1200000) }, weight: 0.75 },
    AVIATION_AUTHORITY: 'Aerocivil (Unidad Administrativa Especial de Aeronáutica Civil)',
    COUNTY: 'Municipio',
    LONG_TERM_CARE: { name: 'family care (the Programa Colombia Mayor pays a small subsidy)', covers: 0.05, safetyNet: 'Colombia Mayor and the ICBF' },
    WORKPLACE: { equality: 'the Ministerio del Trabajo labour inspectorate', reservist: 'job protection for reservists called up', labourBoard: 'a juez laboral' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'Radio digital + cámara corporal', 'Patrol sedan': 'Patrulla (Chevrolet Sail)', 'Police SUV': 'Camioneta de policía (Toyota Hilux)', 'Pumper engine': 'Máquina extintora', '100-ft aerial ladder truck': 'Máquina escalera',
      HMMWV: 'Hummer HMMWV', JLTV: 'Cobra (Otokar)', 'M2 Bradley': 'LAV III', Stryker: 'LAV III', 'M1A2 Abrams': 'Cascavel (EE-9)', 'F-16': 'Kfir C10', 'F-35A': 'Kfir C10', 'C-130J': 'C-130H Hercules', 'MH-60R Seahawk': 'AS565 Panther', 'F/A-18E/F Super Hornet': 'Kfir C10', 'AAV-7 amphibious assault vehicle': 'LVTP', 'MV-22 Osprey': 'UH-60 Black Hawk',
    },
    LOCAL_ENTITIES: { sole: 'Persona natural comerciante', llc: 'SAS (Sociedad por Acciones Simplificada)', ccorp: 'SA (Sociedad Anónima)' },
    PRIVATE_TITLES: { 'Junior Analyst': 'Analista junior', Analyst: 'Analista', 'Senior Analyst': 'Analista senior', 'Team Supervisor': 'Coordinador', 'Operations Manager': 'Gerente de operaciones', Director: 'Director', 'Senior Director': 'Vicepresidente de área', 'Vice President': 'Vicepresidente', 'Chief Executive Officer': 'Presidente (gerente general)', 'Store Manager': 'Administrador de tienda' },

    /* Schools and credentials */
    EDUCATION: {
      // Public universities charge by family income (estrato); Matrícula Cero (2020, law in 2023) waives it for most. Private ones charge in full.
      tuition: { community: 0, technical: 0, online: ppp(3000000), state: ppp(1500000), private: ppp(25000000), elite: ppp(36000000) },
      loans: undefined,
      schools: { community: 'SENA (Servicio Nacional de Aprendizaje)', technical: 'Universidad Tecnológica de Pereira', online: 'UNAD (Universidad Nacional Abierta y a Distancia)', state: 'Universidad Nacional de Colombia', private: 'Pontificia Universidad Javeriana', elite: 'Universidad de los Andes', academy: 'Escuela Militar de Cadetes General José María Córdova' },
      words: { 'High School': 'Colegio', 'high-school diploma': 'título de bachiller', 'high school': 'colegio', GED: 'validación del bachillerato (ICFES)' },
      licenses: {
        'State Bar License': 'Tarjeta profesional de abogado (Consejo Superior de la Judicatura)', 'Medical License (MD)': 'Registro médico (ReTHUS) after the año rural', 'Board Certification': 'Título de especialista (residencia)', 'Certified Public Accountant (CPA)': 'Contador público (tarjeta profesional, Junta Central de Contadores)',
        'Peace Officer (POST Basic Academy)': 'Escuela de formación de patrulleros (Policía Nacional)', 'Registered Nurse (RN)': 'Enfermero profesional (ReTHUS)', 'Commercial Driver License (Class A)': 'Licencia de conducción C3', 'Commercial Driver License (Class B)': 'Licencia de conducción C2',
        'Driver\'s License (Class D)': 'Licencia de conducción B1', 'Learner\'s Permit': 'curso en un centro de enseñanza automovilística', 'Professional Engineer (PE)': 'Matrícula profesional de ingeniero (COPNIA)', 'EMT (NREMT)': 'Técnico en atención prehospitalaria', 'Paramedic (NRP)': 'Tecnólogo en atención prehospitalaria (APH)', 'Pharmacist License (NAPLEX + MPJE)': 'Químico farmacéutico (tarjeta profesional)',
      },
    },
    SHORT_CYCLE: 'Tecnólogo (SENA)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Licencia de conducción B1', 'Heavy goods vehicle licence (articulated)': 'Licencia de conducción C3', 'Heavy goods vehicle licence (rigid)': 'Licencia de conducción C2', 'Bus & coach licence': 'Licencia de conducción C2 (servicio público)', 'Security licence': 'Credencial de vigilante (Supervigilancia)', 'Construction site safety card': 'Curso de trabajo seguro en alturas', 'Learner licence': 'curso de conducción (CEA)' },
    PROFESSIONAL_DEGREES: { jd: 'Derecho (five years) + judicatura', md: 'Medicina (six years with the internado) + año rural' },
    UNDERGRAD_ENTRY: { jd: 5, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Contrato de aprendizaje (SENA)', years: 2, pay: ppp(10000000), exam: 'título de técnico (SENA)' },
    PROFESSION_TITLES: {
      medical: { resident: 'Médico residente', chiefResident: 'Residente de último año', attending: 'Médico especialista', senior: 'Especialista de planta', renowned: 'Profesor titular de medicina', head: 'Jefe de servicio', chief: 'Director médico' },
      law: { clerk: 'Judicante', associate: 'Abogado asociado', senior: 'Abogado senior', counsel: 'Consultor', partner: 'Socio', seniorPartner: 'Socio senior', managingPartner: 'Socio director' },
      university: { adjunct: 'Profesor de cátedra', assistant: 'Profesor auxiliar', associate: 'Profesor asociado', professor: 'Profesor titular', distinguished: 'Profesor emérito', chair: 'Director de departamento', dean: 'Decano', provost: 'Vicerrector académico', president: 'Rector' },
    },
    // Six years of medicine, the año rural (servicio social obligatorio), then a residency place by exam.
    MEDICAL_SYSTEMS: { foundation: 1, foundationTitle: 'Médico de servicio social obligatorio (año rural)', allocation: { name: 'the university residency exams', kind: 'ranking', comp: 0.9 }, training: 1 },
    LAW_SYSTEMS: { split: false, silk: null, training: 'the judicatura or the consultorio jurídico, then the tarjeta profesional (and, since 2022, the Examen de Estado for lawyers)' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Visa V (vacaciones-trabajo)', odds: 0.9, years: 1, fee: 100, once: true, partners: { FR: 30, NZ: 30, AU: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Visa M (migrante trabajador)', odds: 0.75, years: 3, degree: false, fee: 230 },
        transfer: { name: 'Visa M (trabajador, traslado intraempresa)', odds: 0.85, years: 3, fee: 230 },
        student: { name: 'Visa V (estudiante)', odds: 0.9, years: 2, postStudy: 0, fee: 80 },
        family: { name: 'Visa M (cónyuge o compañero permanente de colombiano)', odds: 0.9, years: 3, fee: 230 },
        retiree: { name: 'Visa M (pensionado)', odds: 0.85, amount: ppp(4300000 * 12), minAge: 18, years: 3, fee: 230 },
      },
      pr: { name: 'Visa R (residente)', years: 5, fee: 350 },
      // Nationality by adoption: five years with a Visa R (two if married to a Colombian, one for Latin Americans and Spaniards by birth).
      nat: { years: 5, married: 2, needsPR: true, fromArrival: false, prMin: 5, fee: 200 },
      dualIn: true, dualOut: true, birthright: false, prLapse: 2,
      intlTuition: { mult: 1 },
    },
    // Venezuelans: the Estatuto Temporal de Protección (2021), ten years' status with the right to work.
    ASYLUM: { name: 'Solicitud de reconocimiento de la condición de refugiado (Cancillería, CONARE)', odds: 0.2, decision: 2, workAfter: 0.5, prYears: 5, support: 0, temporary: 'Permiso por Protección Temporal (PPT)' },
    LICENCE_EXCHANGE: ['ES', 'PE', 'EC', 'CL'],
    OVERSTAY_BAN: 2,
    BIRTH_REGISTRATION: { name: 'registro civil de nacimiento at a Colombian consulate', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Visa M (padre de colombiano)', needs: 'citizen', odds: 0.85, wait: 1, fee: 230 },
    DIASPORA: { share: 0.06, from: [['VE', 8], ['latinAmerican', 1], ['ES', 1]] },
    PEERS: [],

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `Asamblea Departamental de ${p}`, seats: 20, presiding: 'Presidente de la Asamblea', office: 'co_mpa', exec: 'Gobernador', execOffice: 'co_governor', veto: true },
      lower: { name: 'Cámara de Representantes', seats: 188, presiding: 'Presidente de la Cámara de Representantes', office: 'co_mp' },
      upper: { name: 'Senado de la República', seats: 108, presiding: 'Presidente del Senado (y del Congreso)', office: 'co_senator' },
      exec: 'President of Colombia', execOffice: 'co_president', veto: true,
    },
    PARTY_NAMES: { labor: 'Pacto Histórico', business: 'Centro Democrático' },
    CORPORATE_RATE: 0.35,
    HEALTH_SYSTEMS: { wait: 4, waitName: 'cita con especialista por la EPS (a tutela if it never comes)', private: { name: 'Medicina prepagada (Colsanitas, Sura)', premium: ppp(3600000), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military'], association: [] },
    AGENCIES: {
      fbi: { name: 'DIJIN (Dirección de Investigación Criminal e INTERPOL)', employers: ['DIJIN — Bogotá', 'SIJIN — Policía Metropolitana del Valle de Aburrá'], titles: { trainee: 'Patrullero (curso de investigador criminal)', agent: 'Investigador criminal (patrullero)', senior: 'Subintendente investigador', bau: 'Analista criminal', ssa: 'Intendente (jefe de grupo)', asac: 'Capitán (jefe de sección)', sac_cmd1: 'Mayor (jefe de seccional)', sac_cmd2: 'Teniente coronel', sac_cmd3: 'Coronel (subdirector)', sac: 'Brigadier general (Director de la DIJIN)' } },
      usss: { name: 'Unidad Nacional de Protección (UNP) / Casa Militar', employers: ['Casa Militar — Casa de Nariño', 'Unidad Nacional de Protección — Bogotá'] },
      dea: { name: 'Dirección de Antinarcóticos (DIRAN)', employers: ['DIRAN — Bogotá', 'DIRAN — base antinarcóticos de Tumaco'] },
      borderPatrol: { name: 'Migración Colombia', employers: ['Migración Colombia — Aeropuerto El Dorado', 'Migración Colombia — Puente Internacional Simón Bolívar (Cúcuta)'] },
      tsa: { name: 'Policía Aeroportuaria / Aerocivil security', employers: ['Policía Aeroportuaria — El Dorado'] },
      federalPrisons: { name: 'INPEC (Instituto Nacional Penitenciario y Carcelario)', employers: ['Complejo Carcelario y Penitenciario Metropolitano de Bogotá (La Picota)', 'Establecimiento Penitenciario de Medellín (Bellavista)', 'Cárcel Nacional La Modelo'] },
      postal: { name: '4-72 (Servicios Postales Nacionales)', employers: ['4-72 — centro de distribución'] },
      benefitsClaims: { name: 'Colpensiones', employers: ['Colpensiones — punto de atención'] },
      caseOfficer: { name: 'Dirección Nacional de Inteligencia (DNI)', employers: ['DNI — Bogotá'] },
      intelligence: { name: 'Dirección Nacional de Inteligencia (DNI)', employers: ['DNI — Bogotá'] },
      sigint: { name: 'Jefatura de Inteligencia y Contrainteligencia Militar Conjunta', employers: ['Comando General de las Fuerzas Militares — Bogotá'] },
      meteorology: { name: 'IDEAM', employers: ['IDEAM — Bogotá'] },
      regulatory: { name: 'Financial Regulation (Superfinanciera · Banco de la República · DIAN)', employers: ['Superintendencia Financiera de Colombia', 'Banco de la República', 'DIAN'] },
      foreignService: { name: 'Cancillería (Ministerio de Relaciones Exteriores)', employers: ['Palacio de San Carlos — Bogotá'] },
      parkService: { name: 'Parques Nacionales Naturales de Colombia (guardaparques)', employers: ['PNN Tayrona', 'PNN Los Nevados', 'PNN Serranía de Chiribiquete'] },
      airTrafficControl: { name: 'Aerocivil air traffic control', employers: ['Centro de Control Bogotá', 'Torre de control Rionegro (José María Córdova)'] },
      nationalLab: { name: 'Servicio Geológico Colombiano / Minciencias', employers: ['Servicio Geológico Colombiano — Bogotá', 'Instituto Nacional de Salud'] },
      oig: { name: 'Contraloría General de la República / Procuraduría General de la Nación', employers: ['Contraloría General de la República', 'Procuraduría General de la Nación'] },
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, statePolice: null, transitPolice: null, stateFire: null, gameWarden: null,
      education: { name: 'Colegios oficiales (Secretaría de Educación)', employer: (c) => `colegio oficial en ${town(c)} (Secretaría de Educación)`, titles: { sub: 'Docente provisional', teacher: 'Docente de aula', senior: 'Docente (escalafón 2A)', coach: 'Docente de educación física', specialist: 'Orientador escolar', chair: 'Jefe de área', ap: 'Coordinador académico', principal: 'Rector', director: 'Director de núcleo', assistantSuper: 'Subsecretario de Educación', ...cmd('superintendent', ['Secretario de Educación', 'Viceministro de Educación'], 'Ministro de Educación Nacional') } },
      municipalAdmin: { name: 'Alcaldía', employer: (c) => `Alcaldía de ${town(c)}`, titles: { clerk: 'Auxiliar administrativo', deputyClerk: 'Técnico administrativo', cityClerk: 'Secretario general', analyst: 'Profesional universitario', seniorAnalyst: 'Profesional especializado', financeDirector: 'Secretario de Hacienda', manager: 'Director de área', acm: 'Secretario de despacho', ...cmd('cityManager', ['Secretario de Gobierno', 'Jefe de la Oficina de Planeación'], 'Alcalde (elected)') } },
      police: {
        name: 'Policía Nacional de Colombia', employer: (c, s, sn) => `${policeHq(c, s, sn)} — estación ${town(c)}`,
        titles: { recruit: 'Estudiante (escuela de formación de patrulleros)', officer: 'Patrullero', senior: 'Patrullero (servicio de vigilancia)', detective: 'Investigador (SIJIN)', seniorDetective: 'Subintendente (SIJIN)', detSergeant: 'Intendente (SIJIN)', detLieutenant: 'Teniente (jefe de grupo SIJIN)', detCaptain: 'Capitán (jefe de SIJIN)', sergeant: 'Subintendente', lieutenant: 'Teniente', captain: 'Capitán (comandante de estación)', deputyChief: 'Mayor', ...cmd('chief', ['Teniente coronel', 'Coronel (comandante de policía metropolitana)', 'Brigadier general'], 'General (Director General de la Policía Nacional)') },
      },
      corrections: { name: 'INPEC', employer: (c) => `Establecimiento penitenciario de ${town(c)} (INPEC)` },
      fire: {
        name: 'Cuerpo Oficial de Bomberos', employer: (c) => FIRE[town(c)] ?? `Cuerpo de Bomberos Voluntarios de ${town(c)}`,
        titles: { recruit: 'Bombero en formación', firefighter: 'Bombero', engineer: 'Bombero maquinista', inspector: 'Inspector de seguridad humana', investigator: 'Investigador de incendios', lieutenant: 'Cabo', captain: 'Sargento', battalion: 'Teniente (jefe de estación)', deputyChief: 'Capitán', ...cmd('chief', ['Mayor', 'Subdirector operativo'], 'Director (comandante) del cuerpo de bomberos') },
      },
      ems: {
        name: 'Atención prehospitalaria (CRUE)', employer: (c, s, sn) => (town(c) === 'Bogotá' ? 'Secretaría Distrital de Salud — Programa de Atención Prehospitalaria' : `Centro Regulador de Urgencias y Emergencias (CRUE) de ${sn}`),
        titles: { emt: 'Técnico en atención prehospitalaria', paramedic: 'Tecnólogo en atención prehospitalaria (APH)', criticalCare: 'Médico de ambulancia medicalizada', flight: 'Tripulante de ambulancia aérea', fto: 'Instructor de APH', supervisor: 'Coordinador de turno', captain: 'Jefe de base', deputy: 'Médico regulador', ...cmd('chief', ['Coordinador del CRUE', 'Subsecretario de Salud Pública'], 'Secretario de Salud') },
      },
      dispatch: { name: 'Línea 123 (NUSE)', employer: (c) => `Línea 123 — ${town(c)}`, titles: { trainee: 'Operador en entrenamiento', telecommunicator: 'Operador de la Línea 123', senior: 'Despachador', training: 'Instructor', supervisor: 'Supervisor de sala', ...cmd('director', ['Coordinador del NUSE', 'Director de seguridad'], 'Secretario de Seguridad, Convivencia y Justicia') } },
      prosecution: { name: 'Fiscalía General de la Nación', employer: (c, s, sn) => `Fiscalía — Dirección Seccional de ${sn}`, titles: { clerk: 'Asistente de fiscal', ada: 'Fiscal local', senior: 'Fiscal seccional', trial: 'Fiscal especializado', chiefDeputy: 'Fiscal delegado ante el Tribunal', ...cmd('first', ['Fiscal delegado ante la Corte Suprema', 'Vicefiscal General de la Nación'], 'Fiscal General de la Nación') } },
      revenue: { name: 'DIAN', employer: (c) => `DIAN — Dirección Seccional de Impuestos de ${town(c)}`, titles: { agent: 'Gestor I', auditor: 'Gestor de fiscalización', senior: 'Gestor IV', fraud: 'Inspector (POLFA)', supervisor: 'Jefe de división', commissioner: 'Director seccional' } },
      probation: null,
    }),
    NATIONAL_SERVICES: ['police'],
    POLICE_UNITS: { k9: 'Guías caninos', swat: 'GOES (Grupo de Operaciones Especiales)', traffic: 'Policía de Tránsito y Transporte', narcotics: 'Dirección de Antinarcóticos (DIRAN)', gang: 'GAULA (antisecuestro y antiextorsión)', negotiator: 'Negociador (GAULA)', sro: 'Policía de infancia y adolescencia', instructor: 'Escuela de Cadetes de Policía General Santander', ia: 'Inspección General de la Policía', protection: 'Dirección de Protección y Servicios Especiales' },
    POLICE_BUREAUS: { homicide: 'SIJIN — homicidios', svu: 'CAIVAS (Centro de Atención a Víctimas de Abuso Sexual)', property: 'SIJIN — hurtos', robbery: 'SIJIN — atracos', cyber: 'Centro Cibernético Policial' },
    DIRECT_ENTRY: { police: [{ id: 'cadetInspector', name: 'Cadete (Escuela de Cadetes de Policía General Santander)', levelId: 'lieutenant', education: 'highschool', maxAge: 24, odds: 0.15, school: 'the Escuela de Cadetes de Policía General Francisco de Paula Santander' }] },

    /* The armed forces (Fuerzas Militares de Colombia) */
    FORCES: {
      pay: 0.3, exposure: 0.4,
      // Ley 1861 de 2017: men define their military situation at 18; soldados regulares serve 18 months,
      // bachilleres 12; students defer; a fee buys exemption. The Servicio Social para la Paz (2022) is the alternative.
      conscription: { kind: 'lottery', age: 18, months: 18, share: 0.25, branch: 'army', genders: ['male'], name: 'Servicio militar obligatorio (la libreta militar)', text: 'You are 18 and must define your military situation: the junta de reclutamiento has drawn you as a soldado regular. Eighteen months, or twelve with your bachillerato.', alternative: { label: 'Do the Servicio Social para la Paz', months: 12, desc: 'A year of community, victims\' or environmental work instead (Ley 2272 de 2022)' } },
      branches: {
        army: { name: 'Ejército Nacional de Colombia', icon: '🇨🇴', motto: 'Patria, Honor, Lealtad', basic: 'instrucción de soldados at a battalion (or the Escuela de Soldados Profesionales, Nilo)', officerSchool: 'the Escuela Militar de Cadetes General José María Córdova, Bogotá', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        navy: { name: 'Armada de la República de Colombia (ARC)', icon: '⚓', motto: 'Patria, Honor, Lealtad', basic: 'the Escuela Naval de Suboficiales ARC Barranquilla', officerSchool: 'the Escuela Naval de Cadetes Almirante Padilla, Cartagena', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Fuerza Aeroespacial Colombiana (FAC)', icon: '✈️', motto: 'Sic itur ad astra', basic: 'the Escuela de Suboficiales FAC CT. Andrés M. Díaz, Madrid (Cundinamarca)', officerSchool: 'the Escuela Militar de Aviación Marco Fidel Suárez, Cali', enlisted: AIR_ENLISTED, officer: ARMY_OFFICERS },
        marines: { name: 'Infantería de Marina de Colombia', icon: '⚓', motto: 'Patria, Honor, Lealtad', basic: 'the Centro de Entrenamiento de Infantería de Marina, Coveñas', officerSchool: 'the Escuela Naval de Cadetes Almirante Padilla, Cartagena', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        guard: { name: 'Reserva del Ejército Nacional', icon: '🛡️', motto: 'Patria, Honor, Lealtad', basic: 'instrucción de reservistas', officerSchool: 'the Escuela Militar de Cadetes (oficiales de reserva)', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['tolemaida', 'Fuerte Militar de Tolemaida'], ['bogota', 'Cantón Norte (Brigada XIII)'], ['medellin', 'IV Brigada, Medellín'], ['cali', 'III Brigada, Cali'], ['bucaramanga', 'Quinta Brigada, Bucaramanga'], ['villavicencio', 'Séptima División, Villavicencio']],
        navy: [['cartagena', 'Base Naval ARC Bolívar, Cartagena'], ['cali', 'Base Naval ARC Bahía Málaga (Pacific)'], ['leticia', 'Base Naval ARC Leticia (Amazon)']],
        airforce: [['bogota', 'Comando Aéreo de Transporte Militar (CATAM)'], ['cali', 'Base Aérea Marco Fidel Suárez'], ['tolemaida', 'Comando Aéreo de Combate N.º 4, Melgar'], ['medellin', 'Comando Aéreo de Combate N.º 5, Rionegro']],
        marines: [['cartagena', 'Brigada de Infantería de Marina N.º 1, Corozal'], ['leticia', 'Batallón Fluvial de Infantería de Marina, Leticia']],
        guard: [['bogota', 'Cantón Norte']],
      },
      overseas: {
        army: [['Egypt', 'Multinational Force and Observers (Sinai)', 1, false]],
        navy: [['Indian Ocean', 'Operation Atalanta (with the EU)', 1, false]],
        airforce: [['Haiti', 'humanitarian airlift', 1, false]],
        marines: [['Egypt', 'Multinational Force and Observers (Sinai)', 1, false]],
      },
    },
    MIL_SPECIAL: {
      drill: { names: 'Instructor de soldados (Escuela de Soldados Profesionales)' },
      recruiter: { names: 'Distrito Militar (zona de reclutamiento)' },
      honorGuard: { names: 'Batallón Guardia Presidencial', desc: 'The Casa de Nariño and the President\'s escort, in the uniform of the Battle of Boyacá.' },
      rotc: { names: { army: 'Instructor, colegio militar' }, desc: 'Teach the cadets of a colegio militar, who leave as reservists.' },
      joint: { names: 'Oficial del Comando General de las Fuerzas Militares (Bogotá)' },
      fellow: { names: 'Investigador, Escuela Superior de Guerra General Rafael Reyes Prieto' },
      commissioning: 'the curso de oficiales for professional NCOs',
      chiefs: { army: 'Comandante del Ejército Nacional', navy: 'Comandante de la Armada Nacional', airforce: 'Comandante de la Fuerza Aeroespacial Colombiana', marines: 'Comandante de la Infantería de Marina' },
      chairman: 'Comandante General de las Fuerzas Militares',
    },
    PME: { enlisted: ['Curso de cabo (Escuela de Suboficiales Sargento Inocencio Chincá)', 'Curso de sargento', 'Curso de sargento primero', 'Curso de sargento mayor', 'Curso de sargento mayor de comando'], officer: ['Curso de capitanes', 'Curso de Estado Mayor (Escuela Superior de Guerra)', 'Curso de Altos Estudios Militares (CAEM)'] },
    QUALS: { airborne: 'Curso de paracaidismo militar (Escuela de Paracaidismo, Tolemaida)', rangerSchool: 'Curso de Lanceros (Escuela de Lanceros, Tolemaida)', jumpmaster: 'Curso de jefe de salto', pathfinder: 'Curso de contraguerrilla', combatDiver: 'Curso de buzo de combate', dli: 'Escuela de Idiomas del Ejército', instructor: 'Curso de instructor militar', sere: 'Curso de supervivencia en selva', expertBadge: 'Curso de explosivos y desminado (Batallón de Ingenieros de Desminado)' },
    SOF: {
      ranger: sf('Lanceros (Fuerzas Especiales del Ejército)', 'the Curso de Lanceros', 'Escuela de Lanceros, Tolemaida', 'Lancero badge', 'Jungle and mountain special operations against armed groups; the school trains Latin America\'s rangers.', ['an operation against an ELN front in Arauca', 'a hostage rescue in the jungle']),
      seal: sf('Fuerza Naval Especial (buzos tácticos)', 'the curso de comandos anfibios y buzos tácticos', 'Batallón de Fuerzas Especiales de Infantería de Marina, Coveñas', 'buzo táctico badge', 'The Navy\'s special forces: rivers, coasts and narco-submarines.', ['an interdiction of a semi-submersible off Tumaco', 'a river operation on the Atrato']),
      raider: sf('Agrupación de Fuerzas Especiales Antiterroristas Urbanas (AFEAU)', 'the AFEAU selection', 'AFEAU, Bogotá', 'AFEAU badge', 'The joint urban counter-terrorism unit.', ['a counter-terrorism standby in Bogotá']),
      pararescue: sf('Comando Jungla (Policía Nacional)', 'the Curso de Jungla', 'Compañía Jungla Antinarcóticos, base de San Luis (Tolima)', 'Jungla badge', 'The National Police\'s jungle commandos, trained by the British SAS.', ['a raid on a cocaine laboratory in the Catatumbo']),
    },
    BILLETS: { ground: { member: 'Soldado (fusilero)', teamLeader: 'Cabo (comandante de escuadra)', squadLeader: 'Sargento (comandante de pelotón)', platoonSergeant: 'Sargento viceprimero', opsNco: 'Sargento primero de operaciones', firstSergeant: 'Sargento mayor de compañía', seniorStaffNco: 'Sargento mayor de batallón', csm: 'Sargento mayor de comando de la brigada', platoonLeader: 'Comandante de pelotón (subteniente)', xo: 'Segundo comandante de compañía', companyCommander: 'Comandante de compañía', staff: 'Oficial de operaciones (S3)', battalionCommander: 'Comandante de batallón', higher: 'Estado mayor de la brigada', units: { squad: 'Escuadra', platoon: 'Pelotón', company: 'Compañía', battalion: 'Batallón' } } },
    MIL_UNITS: { ground: ['Batallón Guardia Presidencial', 'Fuerza de Despliegue Rápido (FUDRA)', 'Batallón de Alta Montaña', 'Brigada contra el Narcotráfico'], naval: ['ARC Almirante Padilla', 'ARC 7 de Agosto', 'ARC Gloria (training ship)', 'ARC Tayrona (submarine)'], air: ['Comando Aéreo de Combate N.º 1, Palanquero (Kfir)', 'Comando Aéreo de Transporte Militar (CATAM)', 'Escuadrón de Combate (A-29 Super Tucano)'], marines: ['Brigada de Infantería de Marina N.º 1', 'Brigada Fluvial de Infantería de Marina'] },
    MIL_SUMMARY: 'a disciplinary proceeding under the Código Disciplinario Militar (Ley 1862 de 2017)',
    SERVICE_TERMS: { maxYears: { enlisted: 35, officer: 35 }, ages: { enlisted: 55, officer: 60, flag: 65 }, join: { enlisted: [18, 24], officer: [17, 24] }, name: 'tiempo de servicio' },
    MILITARY_JUSTICE: { code: 'the Código Penal Militar (Ley 1407 de 2010)', court: 'the Justicia Penal Militar y Policial', prison: 'a centro de reclusión militar', counsel: 'defensor técnico' },
    VETTING: { form: 'estudio de seguridad de personal', publicTrust: 'Reservado', secret: 'Secreto', topSecret: 'Ultrasecreto' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Escuela Militar de Cadetes General José María Córdova', navy: 'Escuela Naval de Cadetes Almirante Padilla', airforce: 'Escuela Militar de Aviación Marco Fidel Suárez' },
    COMBAT_TEMPO: 0.35,
    // Asignación de retiro after 20 years (officers and NCOs), up to 95% of pay.
    MIL_PENSIONS: { name: 'Asignación de retiro (CREMIL)', rate: 0.03, cap: 0.95, vest: 20, immediate: { enlisted: 20, officer: 20 }, deferredAge: 62 },
    THEATERS: [
      { id: 'armedGroups', name: 'the conflict with armed groups', adversary: 'the ELN, FARC dissidents and the Clan del Golfo', intensity: 1, home: 0.2, weight: 50, internal: true },
      { id: 'venezuelaBorder', name: 'a border crisis with Venezuela', adversary: 'Venezuela', intensity: 2, home: 0.05, weight: 3 },
    ],
    WAR_START_CHANCE: 0.008,
    MEDALS: {
      moh: { name: 'Orden de Boyacá (Cruz de Boyacá)', ribbon: R('#fcd116', '#003893', '#ce1126') }, serviceCross: { name: 'Medalla Militar al Valor' }, silverStar: { name: 'Medalla de Servicios en Guerra Internacional' },
      dsm: { name: 'Orden del Mérito Militar José María Córdova' }, legionOfMerit: { name: 'Orden del Mérito Militar Antonio Nariño' }, bronzeStar: { name: 'Medalla de Servicios Distinguidos en Orden Público' }, purpleHeart: { name: 'Medalla Herido en Combate' },
      msm: { name: 'Medalla Militar Francisco José de Caldas' }, commendation: { name: 'Felicitación del Comandante del Ejército' }, achievement: { name: 'Felicitación' },
      combatAction: { name: 'Distintivo de Orden Público' }, goodConduct: { name: 'Medalla por Tiempo de Servicio' }, humanitarian: null, expeditionary: { name: 'MFO Medal (Sinai)' }, ndsm: null,
    },
    // The Order of Boyacá (1919) and the National Order of Merit (1958).
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'merito', name: 'Orden Nacional al Mérito (Caballero)', min: 40, ribbon: R('#ce1126', '#fff', '#ce1126') },
        { id: 'boyacaOficial', name: 'Orden de Boyacá (Oficial)', min: 90, ribbon: R('#fcd116', '#003893', '#ce1126') },
        { id: 'boyacaComendador', name: 'Orden de Boyacá (Comendador)', min: 140, ribbon: R('#fcd116', '#003893', '#ce1126') },
        { id: 'boyacaGranOficial', name: 'Orden de Boyacá (Gran Oficial)', min: 200, ribbon: R('#fcd116', '#003893', '#ce1126') },
        { id: 'boyacaGranCruz', name: 'Orden de Boyacá (Gran Cruz)', min: 270, ribbon: R('#fcd116', '#003893', '#ce1126') },
      ],
    },
    PARDON: 'the President (indulto, for political crimes only)',
    BENCHES: {
      route: 'career', appointedBy: 'the courts themselves, from the judicial career\'s merit lists (Consejo Superior de la Judicatura)', retire: 70,
      school: { name: 'the Curso de Formación Judicial at the Escuela Judicial Rodrigo Lara Bonilla', exam: 'the concurso de méritos for the judicial career', years: 1, maxAge: 60, practiceInstead: 0, minSmarts: 60 },
      ladder: [
        { id: 'municipal', name: 'Juez municipal', icon: '🔨', salary: ppp(110000000), minYears: 2, entry: true },
        { id: 'circuito', name: 'Juez de circuito', icon: '⚖️', salary: ppp(150000000), minYears: 4, entry: true },
        { id: 'tribunal', name: 'Magistrado de Tribunal Superior de Distrito Judicial', icon: '📜', salary: ppp(250000000), minYears: 8 },
        { id: 'corte', name: 'Magistrado de la Corte Suprema de Justicia', icon: '🏛️', salary: ppp(500000000), minYears: 15 },
      ],
    },
  },
};
