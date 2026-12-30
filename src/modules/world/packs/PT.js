/**
 * Portugal, built on France: a semi-presidential republic (the Third Republic, 1976) in the EU
 * since 1986 and the euro since 1999/2002, with two national police forces — the PSP in the
 * cities and the GNR, a gendarmerie, in the countryside — and the Polícia Judiciária for serious
 * crime; municipal sapadores and volunteer bombeiros under the ANEPC; INEM ambulances; the SNS;
 * the Segurança Social; the exames nacionais; two autonomous regions (the Azores and Madeira); and
 * no conscription since 2004 (only the Dia da Defesa Nacional at eighteen).
 *
 * Amounts are euros converted at about 2023 OECD PPP (€0.6 per US$), 2025 rates.
 * The history (the constitutional monarchy, the regicide of 1908, the First Republic 1910–26,
 * the Ditadura Nacional, Salazar's Estado Novo 1933–74, the colonial wars, the Carnation
 * Revolution and the PREC, the EU in 1986) lives in world/Eras.js; the money of the day (réis,
 * the escudo to 2002) in data/currencies.js; the names of the day (the PIDE, the Polícia Cívica,
 * the Caixas de Previdência, the SEF) in Eras.js RENAMES.
 * See docs/ADDING-A-COUNTRY.md for the shape of a pack.
 */

const EUR = 0.6;
const ppp = (local) => Math.round(local / EUR);
const cmd = (top, steps, head) => ({ ...Object.fromEntries(steps.map((t, i) => [`${top}_cmd${i + 1}`, t])), [top]: head });
const sf = (name, course, unitName, badge, desc, deployments) => ({ name, course, unitName, badge, desc, deployments });
const R = (...colors) => colors.map((c) => [c, 1]);
const town = (c) => String(c).split(',')[0];
const district = (name, extra = {}) => ({ name, incomeTax: [], propertyTax: 0.004, salesTax: 0.23, rightToWork: false, cannabis: false, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: ppp(5.6), population: 'medium', disasters: { wildfire: 0.05 }, ...extra });
const city = (name, icon, type, state, col, market, size, population, fare) => ({ name, icon, type, state, col, market, locality: 0.16, transit: type === 'Rural' ? 4 : size === 'small' ? 20 : 65, fare: type === 'Rural' ? 0 : ppp(fare), walkable: type !== 'Rural', size, population });
const ARMY_ENLISTED = ['Soldado', 'Segundo-cabo', 'Primeiro-cabo', 'Furriel', 'Segundo-sargento', 'Primeiro-sargento', 'Sargento-ajudante', 'Sargento-chefe', 'Sargento-mor'];
const ARMY_OFFICERS = ['Alferes', 'Tenente', 'Capitão', 'Major', 'Tenente-coronel', 'Coronel', 'Brigadeiro-general', 'Major-general', 'Tenente-general', 'General'];
const NAVY_ENLISTED = ['Grumete', 'Marinheiro', 'Cabo', 'Segundo-sargento', 'Primeiro-sargento', 'Sargento-ajudante', 'Sargento-chefe', 'Sargento-mor', 'Sargento-mor (chefe)'];
const NAVY_OFFICERS = ['Guarda-marinha', 'Segundo-tenente', 'Primeiro-tenente', 'Capitão-tenente', 'Capitão-de-fragata', 'Capitão-de-mar-e-guerra', 'Comodoro', 'Contra-almirante', 'Vice-almirante', 'Almirante'];
/** The PSP's metropolitan commands in Lisbon and Porto, regional ones on the islands, district ones elsewhere. */
const pspCommand = (c) => ({ Lisbon: 'Comando Metropolitano de Lisboa (COMETLIS)', Porto: 'Comando Metropolitano do Porto (COMETPOR)', 'Ponta Delgada': 'Comando Regional dos Açores', Funchal: 'Comando Regional da Madeira' }[town(c)] ?? `Comando Distrital de ${town(c)}`);
const FIRE = { Lisbon: 'Regimento de Sapadores Bombeiros de Lisboa', Porto: 'Batalhão de Sapadores Bombeiros do Porto', Coimbra: 'Companhia de Bombeiros Sapadores de Coimbra', Faro: 'Bombeiros Municipais de Faro' };

export const PT = {
  id: 'PT',
  basedOn: 'FR',
  groups: ['EU', 'RICH_SYSTEMS'],
  agreements: ['BR', 'CV', 'AO', 'MZ', 'US', 'CA', 'AR', 'CL', 'VE', 'GB', 'MA', 'TN'],
  licenceExchange: ['BR', 'AO', 'CV', 'MZ', 'GW', 'ST', 'TL', 'GB', 'US', 'CA', 'JP', 'KR'],
  peers: [],
  religion: { catholic: 80, evangelical: 3, orthodoxChristian: 1, none: 16 },
  farm: { price: 12000, unit: 'ha', plots: [2, 5, 10, 25, 50], prod: 0.7, grass: 0.9, drought: 1.2, flood: 0.8, crops: ['vineyard', 'orchard', 'corn', 'vegetables', 'pasture'] },
  monarchy: false,
  country: {
    name: 'Portugal',
    flag: '🇵🇹',
    demonym: 'Portuguese',
    capital: 'Lisbon',
    emergency: '112',
    currency: { code: 'EUR', symbol: '€', perUsd: EUR },
    languages: ['Portuguese'],
    retirementAge: 66,
    informality: 0.12,
    tax: {
      // IRS 2025: 13% to €8,059, then 16.5%, 22%, 25%, 32%, 35.5%, 43.5%, 45% and 48% above €83,696;
      // the €4,350 dedução específica for employees works as an allowance.
      allowance: ppp(4350),
      brackets: [[ppp(8059), 0.13], [ppp(4101), 0.165], [ppp(5073), 0.22], [ppp(5073), 0.25], [ppp(6094), 0.32], [ppp(13229), 0.355], [ppp(3358), 0.435], [ppp(38709), 0.45], [Infinity, 0.48]],
      contributions: [{ name: 'Segurança Social (TSU, trabalhador)', rate: 0.11, from: 0, to: Infinity }],
      label: 'Autoridade Tributária e Aduaneira (Finanças)',
    },
    // The old-age pension: about 2% of the reference pay a year of the career, at 66 years and some months.
    pension: { kind: 'cpp', name: 'Pensão de velhice (Segurança Social)', years: 40, cap: ppp(200000), replace: 0.75, flat: 0, ages: [66, 66] },
    health: { name: 'the Serviço Nacional de Saúde (SNS)', short: 'the SNS', deductible: 0, coinsurance: 0.03, oopMax: ppp(400) },
    childBenefit: { amount: ppp(600), phaseOutFrom: ppp(18000), name: 'Abono de família' },
    terms: {
      'Federal government': 'o Governo', 'National government': 'o Governo', 'State government': 'the Câmara Municipal', 'Regional council': 'the Assembleia Municipal',
      'Federal income tax': 'IRS', 'State income tax': 'IRS', 'Social Security': 'pensão (Segurança Social)', '401(k)': 'fundo de pensões da empresa',
      IRS: 'Finanças', DGFiP: 'Finanças', Medicaid: 'the SNS', Medicare: 'the SNS', 'Assurance Maladie': 'the SNS', 'GI Bill': 'veterans\' training support',
      'Impôt sur le revenu': 'IRS', 'retraite (CNAV)': 'pensão (Segurança Social)', 'PER collectif': 'fundo de pensões da empresa', baccalauréat: 'exames nacionais', lycée: 'escola secundária', Lycée: 'Escola secundária',
      'high school': 'escola secundária', 'High School': 'Escola secundária',
    },
    names: {
      male: ['João', 'Francisco', 'Santiago', 'Afonso', 'Tomás', 'Duarte', 'Miguel', 'Rodrigo', 'Pedro', 'Rui', 'Nuno', 'José', 'António', 'Manuel', 'Luís', 'Tiago'],
      female: ['Maria', 'Leonor', 'Matilde', 'Beatriz', 'Carolina', 'Ana', 'Inês', 'Mariana', 'Sofia', 'Rita', 'Catarina', 'Joana', 'Margarida', 'Teresa', 'Francisca', 'Sara'],
      last: ['Silva', 'Santos', 'Ferreira', 'Pereira', 'Oliveira', 'Costa', 'Rodrigues', 'Martins', 'Sousa', 'Fernandes', 'Gonçalves', 'Gomes', 'Lopes', 'Marques', 'Alves', 'Carvalho'],
    },
    provinces: {
      'PT-11': district('Lisboa', { population: 'large', disasters: { wildfire: 0.03, earthquake: 0.01, flood: 0.02 } }),
      'PT-13': district('Porto', { population: 'large', disasters: { wildfire: 0.04, flood: 0.03 } }),
      'PT-03': district('Braga', { disasters: { wildfire: 0.05 } }),
      'PT-06': district('Coimbra', { disasters: { wildfire: 0.07, flood: 0.03 } }),
      'PT-08': district('Faro (Algarve)', { population: 'small', disasters: { wildfire: 0.05, earthquake: 0.01 } }),
      'PT-20': district('Região Autónoma dos Açores', { population: 'small', disasters: { earthquake: 0.04, hurricane: 0.01 } }),
      'PT-30': district('Região Autónoma da Madeira', { population: 'small', disasters: { wildfire: 0.04, flood: 0.03 } }),
    },
    cities: {
      lisbon: city('Lisbon', '🚋', 'Capital region', 'PT-11', 0.92, 0.85, 'large', [545000, 2900000], 40),
      porto: city('Porto', '🍷', 'Major metro', 'PT-13', 0.85, 0.75, 'large', [232000, 1700000], 40),
      braga: city('Braga', '⛪', 'Mid-size city', 'PT-03', 0.75, 0.65, 'medium', [193000, 200000], 30),
      coimbra: city('Coimbra', '🎓', 'Mid-size city', 'PT-06', 0.75, 0.65, 'medium', [140000, 140000], 30),
      faro: city('Faro, Algarve', '🏖️', 'Mid-size city', 'PT-08', 0.85, 0.72, 'medium', [65000, 65000], 30),
      pontadelgada: city('Ponta Delgada, Azores', '🌋', 'Small town', 'PT-20', 0.8, 0.65, 'small', [68000, 68000], 20),
      funchal: city('Funchal, Madeira', '🌺', 'Small town', 'PT-30', 0.82, 0.7, 'small', [105000, 105000], 25),
    },
    hometowns: ['lisbon', 'lisbon', 'lisbon', 'lisbon', 'porto', 'porto', 'porto', 'braga', 'coimbra', 'faro', 'pontadelgada', 'funchal'],
    population: { 'PT-11': 2.3e6, 'PT-13': 1.8e6, 'PT-03': 0.85e6, 'PT-06': 0.42e6, 'PT-08': 0.47e6, 'PT-20': 0.24e6, 'PT-30': 0.25e6 },
  },
  // The President of the Republic (pt_presidente) is a directly elected office in politics/NationalOffices.js.
  offices: {
    pt_vereador: { country: 'PT', name: 'Vereador (Câmara Municipal)', icon: '🏛️', level: 3, term: 4, termLimit: 0, salary: ppp(40000), minAge: 18, residency: 0, cost: ppp(10000), fullTime: false, pension: 'electedOfficials', kind: 'legislative' },
    pt_mayor: { country: 'PT', name: 'Presidente da Câmara Municipal', icon: '⭐', level: 4, term: 4, termLimit: 3, salary: ppp(60000), minAge: 18, residency: 0, cost: ppp(60000), fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
    pt_mp: { country: 'PT', name: 'Deputado à Assembleia da República', icon: '🏛️', level: 4, term: 4, termLimit: 0, salary: ppp(55000), minAge: 18, residency: 0, cost: ppp(50000), fullTime: true, pension: 'electedOfficials', kind: 'legislative' },
    pt_pm: { country: 'PT', name: 'Primeiro-Ministro', icon: '🇵🇹', level: 5, term: 4, termLimit: 0, salary: ppp(85000), minAge: 18, residency: 0, cost: ppp(1500000), requires: ['pt_mp'], leader: true, statewide: true, fullTime: true, pension: 'electedOfficials', kind: 'executive', executive: true },
  },
  tables: {
    /* Law and money */
    // Trials before judges; a jury (tribunal do júri) only for grave crimes, and only if a party asks.
    JUSTICE: { trial: 'bench', sentence: 0.7, jail: (c) => (town(c) === 'Lisbon' ? 'Estabelecimento Prisional de Lisboa' : town(c) === 'Porto' ? 'Estabelecimento Prisional do Porto (Custóias)' : `Estabelecimento Prisional de ${town(c)}`), prison: 'an estabelecimento prisional (DGRSP)', legalAid: 'a defensor oficioso (apoio judiciário)', privatePrisons: 0 },
    INSOLVENCY: { liquidation: { name: 'Insolvência de pessoa singular com exoneração do passivo restante', wait: 3 }, plan: { name: 'Plano de pagamentos (PER / PEAP)', years: 5, wait: 2 }, homestead: 0, wildcard: ppp(3000), creditYears: 5 },
    // Spouses, children and parents pay no stamp duty on inheritance; others 10% (Imposto do Selo).
    INHERITANCE: { name: 'Imposto do Selo sobre heranças (spouse and children exempt)', exemption: Infinity, brackets: [[Infinity, 0]] },
    UNEMPLOYMENT: { name: 'Subsídio de desemprego', rate: 0.65, cap: ppp(15660), years: 1.5 },
    // Compensação por despedimento: fourteen days' pay a year of service.
    SEVERANCE: { perYear: 14 / 365 },
    DISABILITY: { name: 'Pensão de invalidez (Segurança Social)', rate: 0.55, floor: ppp(4000), cap: ppp(30000), minYears: 5, odds: 0.8 },
    SELF_EMPLOYED: { name: 'Contribuições dos trabalhadores independentes (21.4%)', rate: 0.214, cap: ppp(60000) },
    CREDIT: { name: 'Central de Responsabilidades de Crédito (Banco de Portugal)', registry: true },
    SMALL_BIZ_LOAN: 'a linha de crédito with a Banco Português de Fomento guarantee',
    VETERANS: { orgs: ['Liga dos Combatentes', 'ADFA (Associação dos Deficientes das Forças Armadas)'], care: 'the Hospital das Forças Armadas' },
    STOCK_INDEX: 'PSI (Euronext Lisbon)',
    MORTGAGES: {
      closing: 0.07, stress: 0.03,
      products: {
        variavel: { name: 'Crédito à habitação, taxa variável (Euribor 6 meses)', years: 35, rateAdj: -0.025, minDown: 0.1, minScore: 600, maxDti: 0.5, arm: true, reset: 0.5 },
        mista: { name: 'Crédito à habitação, taxa mista (fixa 5 anos)', years: 35, rateAdj: -0.02, minDown: 0.1, minScore: 600, maxDti: 0.5, arm: true, reset: 5 },
      },
    },
    UNIONS: { police: 'ASPP/PSP (Associação Sindical dos Profissionais da Polícia)', fire: 'Sindicato Nacional dos Bombeiros Profissionais', ems: 'Sindicato dos Técnicos de Emergência Pré-Hospitalar', health: 'Sindicato dos Enfermeiros Portugueses', education: 'FENPROF', public: 'Frente Comum (CGTP-IN)', prisons: 'Sindicato Nacional do Corpo da Guarda Prisional', transport: 'FECTRANS', rail: 'SMAQ (maquinistas)', aviation: 'SNPVAC (cabin crew)', pilots: 'SPAC (pilots)', trades: 'FEVICCOM', industry: 'FIEQUIMETAL', retail: 'CESP', hospitality: 'FESAHT', services: 'UGT', media: 'Sindicato dos Jornalistas', tech: null, arts: 'CENA-STE', postal: 'SNTCT' },
    CADETS: { jrotc: 'Colégio Militar', seaCadets: null },
    FOREIGN_SERVICE_EXAM: 'Concurso de ingresso na carreira diplomática (Instituto Diplomático)',
    PROSECUTORS: ['Ministério Público', 'Apoio judiciário (defensor oficioso)', 'DGRSP (reinserção social)'],
    VOLUNTEER_SERVICES: { fire: 'Bombeiros Voluntários', police: null, sar: null, ambulance: null, wildland: null, auxiliary: null, cap: null, cert: null, redcross: 'Cruz Vermelha Portuguesa', skiPatrol: null, mrc: null },
    VOLUNTEER_RANKS: { fire: ['Estagiário', 'Bombeiro de 3.ª', 'Bombeiro de 2.ª', 'Bombeiro de 1.ª', 'Subchefe', 'Chefe', 'Comandante do corpo de bombeiros'] },
    VOLUNTEER_PARENTS: {},
    VOLUNTEER_MEDAL: 'Medalha de Serviços Distintos (Liga dos Bombeiros Portugueses)',
    NATIONAL_SERVICE: { overseas: 'Corpo Europeu de Solidariedade', domestic: null },
    ACCOUNTS: { dc: 'Fundo de pensões da empresa', roth: { name: 'Fundo de investimento', limit: ppp(60000) }, traditional: { name: 'PPR (Plano Poupança Reforma)', limit: ppp(2000), share: 0.2 } },
    REFERENDUMS: {},
    ENTRANCE_EXAMS: { name: 'Exames nacionais (Concurso Nacional de Acesso)', prep: { name: 'explicações (private tutoring)', cost: ppp(1500) }, weight: 0.85 },
    AVIATION_AUTHORITY: 'ANAC (Autoridade Nacional da Aviação Civil)',
    COUNTY: 'Concelho',
    LONG_TERM_CARE: { name: 'a lar (care home) or the Rede Nacional de Cuidados Continuados Integrados', covers: 0.35, safetyNet: 'the Complemento Solidário para Idosos and the IPSS charities' },
    WORKPLACE: { equality: 'the ACT (Autoridade para as Condições do Trabalho) and the CITE', reservist: 'job protection for reservists called up', labourBoard: 'a Tribunal do Trabalho' },
    EQUIPMENT: {
      'Digital radio + body camera kit': 'Rádio SIRESP + câmara corporal', 'Patrol sedan': 'Carro-patrulha (Seat Leon)', 'Police SUV': 'Viatura todo-o-terreno (Nissan Navara)', 'Pumper engine': 'VUCI (veículo urbano de combate a incêndios)', '100-ft aerial ladder truck': 'VE (veículo escada)',
      HMMWV: 'HMMWV', JLTV: 'URO VAMTAC', 'M2 Bradley': 'M113', Stryker: 'Pandur II', 'M1A2 Abrams': 'Leopard 2A6', 'F-16': 'F-16 MLU', 'F-35A': 'F-16 MLU', 'C-130J': 'KC-390', 'MH-60R Seahawk': 'Super Lynx Mk95', 'F/A-18E/F Super Hornet': 'F-16 MLU', 'AAV-7 amphibious assault vehicle': 'LARC-V', 'MV-22 Osprey': 'EH-101 Merlin',
    },
    LOCAL_ENTITIES: { sole: 'Empresário em nome individual', llc: 'Sociedade por quotas (Lda.)', ccorp: 'Sociedade anónima (S.A.)' },
    PRIVATE_TITLES: { 'Junior Analyst': 'Analista júnior', Analyst: 'Analista', 'Senior Analyst': 'Analista sénior', 'Team Supervisor': 'Chefe de equipa', 'Operations Manager': 'Diretor de operações', Director: 'Diretor', 'Senior Director': 'Diretor-geral adjunto', 'Vice President': 'Administrador', 'Chief Executive Officer': 'Presidente executivo (CEO)', 'Store Manager': 'Gerente de loja' },

    /* Schools and credentials */
    EDUCATION: {
      // Propinas at public universities are capped (about €700 a year); private ones charge more.
      tuition: { community: ppp(700), technical: ppp(700), online: ppp(1200), state: ppp(700), private: ppp(6000), elite: ppp(700) },
      schools: { community: 'Escola profissional', technical: 'Instituto Politécnico do Porto', online: 'Universidade Aberta', state: 'Universidade de Lisboa', private: 'Universidade Católica Portuguesa', elite: 'Universidade de Coimbra', academy: 'Academia Militar' },
      words: { 'High School': 'Escola secundária', 'high-school diploma': 'diploma do ensino secundário', 'high school': 'escola secundária', GED: 'reconhecimento de competências (Centro Qualifica)' },
      licenses: {
        'State Bar License': 'Inscrição na Ordem dos Advogados (after the estágio)', 'Medical License (MD)': 'Inscrição na Ordem dos Médicos', 'Board Certification': 'Título de especialista (internato médico)', 'Certified Public Accountant (CPA)': 'Revisor Oficial de Contas (OROC)',
        'Peace Officer (POST Basic Academy)': 'Escola Prática de Polícia (Torres Novas)', 'Registered Nurse (RN)': 'Inscrição na Ordem dos Enfermeiros', 'Commercial Driver License (Class A)': 'Carta de condução categoria CE', 'Commercial Driver License (Class B)': 'Carta de condução categoria C',
        'Driver\'s License (Class D)': 'Carta de condução categoria B', 'Learner\'s Permit': 'licença de aprendizagem (escola de condução)', 'Professional Engineer (PE)': 'Inscrição na Ordem dos Engenheiros', 'EMT (NREMT)': 'Técnico de Emergência Pré-Hospitalar (TEPH)', 'Paramedic (NRP)': 'Enfermeiro de SIV (INEM)', 'Pharmacist License (NAPLEX + MPJE)': 'Inscrição na Ordem dos Farmacêuticos',
      },
    },
    SHORT_CYCLE: 'CTeSP (Curso Técnico Superior Profissional)',
    CREDENTIAL_LOCAL: { 'Driving licence (car)': 'Carta de condução B', 'Heavy goods vehicle licence (articulated)': 'Carta de condução CE', 'Heavy goods vehicle licence (rigid)': 'Carta de condução C', 'Bus & coach licence': 'Carta de condução D', 'Security licence': 'Cartão profissional de segurança privada (PSP)', 'Construction site safety card': 'Formação de segurança no trabalho' },
    PROFESSIONAL_DEGREES: { jd: 'Licenciatura em Direito (four years) + estágio da Ordem', md: 'Mestrado integrado em Medicina (six years)' },
    UNDERGRAD_ENTRY: { jd: 4, md: 6 },
    APPRENTICESHIP_SYSTEMS: { name: 'Cursos de Aprendizagem (IEFP)', years: 3, pay: ppp(3000), exam: 'certificado de qualificação (nível 4)' },
    PROFESSION_TITLES: {
      medical: { resident: 'Médico interno de formação especializada', chiefResident: 'Interno do último ano', attending: 'Assistente hospitalar', senior: 'Assistente graduado', renowned: 'Professor catedrático de medicina', head: 'Diretor de serviço', chief: 'Diretor clínico' },
      law: { clerk: 'Advogado estagiário', associate: 'Advogado associado', senior: 'Associado sénior', counsel: 'Consultor', partner: 'Sócio', seniorPartner: 'Sócio de capital', managingPartner: 'Sócio-gerente' },
      university: { adjunct: 'Assistente convidado', assistant: 'Professor auxiliar', associate: 'Professor associado', professor: 'Professor catedrático', distinguished: 'Professor catedrático jubilado (emérito)', chair: 'Diretor de departamento', dean: 'Diretor da faculdade', provost: 'Vice-reitor', president: 'Reitor' },
    },
    // The Prova Nacional de Acesso, a year of formação geral, then the specialty by PNA rank.
    MEDICAL_SYSTEMS: { foundation: 1, foundationTitle: 'Médico interno (formação geral)', allocation: { name: 'the Prova Nacional de Acesso (PNA) ranking', kind: 'ranking', comp: 0.85 }, training: 1.1 },
    LAW_SYSTEMS: { split: false, silk: null, training: 'the eighteen-month estágio of the Ordem dos Advogados and its final exam' },

    /* Moving here */
    WORKING_HOLIDAY: { name: 'Visto para programa de férias-trabalho', odds: 0.9, years: 1, fee: 90, once: true, partners: { AU: 30, NZ: 30, CA: 35, JP: 30, KR: 30 } },
    IMMIGRATION: {
      visas: {
        work: { name: 'Visto de residência para trabalho subordinado', odds: 0.65, years: 2, degree: false, fee: 90 },
        transfer: { name: 'Autorização de residência (transferência dentro da empresa)', odds: 0.85, years: 2, fee: 90 },
        student: { name: 'Visto de estudo', odds: 0.9, years: 1, postStudy: 1, fee: 90 },
        family: { name: 'Autorização de residência (familiar de cidadão português)', odds: 0.9, years: 5, fee: 90 },
        retiree: { name: 'Visto D7 (rendimentos próprios)', odds: 0.85, amount: ppp(10440), minAge: 18, years: 2, fee: 90 },
      },
      pr: { name: 'Autorização de residência permanente', years: 5, fee: 200 },
      // Approximation: five years' legal residence (Lei da Nacionalidade before the 2025 amendments, which are not modelled).
      nat: { years: 5, married: 3, needsPR: false, fromArrival: true, prMin: 0, fee: 250 },
      dualIn: true, dualOut: true, birthright: false, prLapse: 2,
      intlTuition: { mult: 4, floor: ppp(3000) },
    },
    ASYLUM: { name: 'Pedido de proteção internacional (AIMA)', odds: 0.3, decision: 1, workAfter: 0.25, prYears: 0, support: ppp(2400), temporary: 'Proteção temporária (Ucranianos)' },
    LICENCE_EXCHANGE: ['BR', 'AO', 'CV', 'MZ', 'GW', 'ST', 'TL', 'GB', 'US', 'CA', 'JP', 'KR'],
    OVERSTAY_BAN: 5,
    BIRTH_REGISTRATION: { name: 'registo de nascimento at a Portuguese consulate', fee: 0, deadline: false },
    PARENT_VISAS: { name: 'Reagrupamento familiar (ascendentes)', needs: 'resident', odds: 0.6, wait: 1, fee: 90 },
    DIASPORA: { share: 0.15, from: [['BR', 6], ['AO', 1], ['CV', 1], ['IN', 1], ['UA', 1], ['GB', 1]] },

    /* Government and politics */
    LEGISLATURES: {
      prov: { name: (p) => `Assembleia Municipal (${p})`, seats: 30, presiding: 'Presidente da Assembleia Municipal', office: 'pt_vereador', exec: 'Presidente da Câmara Municipal', execOffice: 'pt_mayor', veto: false },
      lower: { name: 'Assembleia da República', seats: 230, presiding: 'Presidente da Assembleia da República', office: 'pt_mp' },
      exec: 'Primeiro-Ministro', execOffice: 'pt_pm', veto: false,
    },
    PARTY_NAMES: { labor: 'Partido Socialista (PS)', business: 'PSD (Aliança Democrática)' },
    CORPORATE_RATE: 0.2,
    HEALTH_SYSTEMS: { wait: 8, waitName: 'lista de espera para cirurgia (SIGIC)', private: { name: 'Seguro de saúde (Médis, Multicare)', premium: ppp(600), skipsWait: true } },
    PUBLIC_LABOUR: { noStrike: ['police', 'military'], association: ['police'] },
    AGENCIES: {
      fbi: { name: 'Polícia Judiciária (PJ)', employers: ['Polícia Judiciária — Diretoria de Lisboa e Vale do Tejo', 'Polícia Judiciária — Diretoria do Norte (Porto)'], titles: { trainee: 'Inspetor estagiário (Escola de Polícia Judiciária)', agent: 'Inspetor', senior: 'Inspetor (escalão superior)', bau: 'Especialista de polícia científica (LPC)', ssa: 'Inspetor-chefe', asac: 'Coordenador de investigação criminal', sac_cmd1: 'Coordenador superior de investigação criminal', sac_cmd2: 'Diretor de unidade', sac_cmd3: 'Diretor nacional adjunto', sac: 'Diretor Nacional da Polícia Judiciária' } },
      gendarmerie: { name: 'Guarda Nacional Republicana', employers: ['Comando Territorial da GNR'], titles: { gendarme: 'Guarda', corporal: 'Cabo', sergeant: 'Sargento', adjutant: 'Sargento-mor', lieutenant: 'Tenente', captain: 'Capitão', major: 'Major', ltColonel: 'Tenente-coronel', colonel: 'Coronel', general: 'Tenente-general' } },
      usss: { name: 'PSP — Corpo de Segurança Pessoal', employers: ['Palácio de Belém / São Bento protection detail'] },
      dea: { name: 'PJ — Unidade Nacional de Combate ao Tráfico de Estupefacientes (UNCTE)', employers: ['UNCTE — Lisboa'] },
      borderPatrol: { name: 'PSP (UNEF) and GNR (UCCF) border control', employers: ['PSP — Aeroporto Humberto Delgado', 'GNR — Unidade de Controlo Costeiro e de Fronteiras'] },
      tsa: { name: 'PSP — airport security', employers: ['Aeroporto Humberto Delgado (Lisbon)'] },
      federalPrisons: { name: 'DGRSP (Direção-Geral de Reinserção e Serviços Prisionais)', employers: ['Estabelecimento Prisional de Lisboa', 'Estabelecimento Prisional do Porto (Custóias)', 'Estabelecimento Prisional de Monsanto'] },
      postal: { name: 'CTT Correios de Portugal', employers: ['CTT — centro de distribuição postal'] },
      benefitsClaims: { name: 'Segurança Social (ISS)', employers: ['Segurança Social — serviço local'] },
      caseOfficer: { name: 'SIED (Serviço de Informações Estratégicas de Defesa)', employers: ['SIED — Lisboa'] },
      intelligence: { name: 'SIS (Serviço de Informações de Segurança)', employers: ['SIS — Lisboa'] },
      sigint: { name: 'CISMIL (Centro de Informações e Segurança Militares)', employers: ['EMGFA — Lisboa'] },
      meteorology: { name: 'IPMA', employers: ['IPMA — Lisboa'] },
      regulatory: { name: 'Financial Regulation (CMVM · Banco de Portugal · AT)', employers: ['CMVM', 'Banco de Portugal', 'Autoridade Tributária e Aduaneira'] },
      foreignService: { name: 'Ministério dos Negócios Estrangeiros', employers: ['Palácio das Necessidades — Lisboa'] },
      parkService: { name: 'ICNF (vigilantes da natureza)', employers: ['Parque Nacional da Peneda-Gerês', 'Parque Natural da Serra da Estrela', 'Parque Natural da Arrábida'] },
      airTrafficControl: { name: 'NAV Portugal', employers: ['Centro de Controlo de Lisboa', 'Centro de Controlo Oceânico de Santa Maria (Azores)'] },
      nationalLab: { name: 'LNEC / Instituto Gulbenkian de Ciência', employers: ['Laboratório Nacional de Engenharia Civil', 'Instituto Gulbenkian de Ciência', 'INL (Braga)'] },
      oig: { name: 'Tribunal de Contas', employers: ['Tribunal de Contas — Lisboa'] },
    },
    LOCAL_AGENCIES: (b) => ({
      ...b,
      jail: null, transitPolice: null, stateFire: null, gameWarden: null,
      education: { name: 'Escola pública (Ministério da Educação)', citizensOnly: true, employer: (c) => `Agrupamento de escolas de ${town(c)}`, titles: { sub: 'Professor contratado', teacher: 'Professor do quadro', senior: 'Professor (escalão superior)', coach: 'Professor de educação física', specialist: 'Psicólogo escolar', chair: 'Coordenador de departamento', ap: 'Subdiretor', principal: 'Diretor do agrupamento', director: 'Inspetor (IGEC)', assistantSuper: 'Delegado regional de educação', ...cmd('superintendent', ['Diretor-geral dos Estabelecimentos Escolares', 'Secretário de Estado da Educação'], 'Ministro da Educação') } },
      municipalAdmin: { name: 'Câmara Municipal', employer: (c) => `Câmara Municipal de ${town(c)}`, titles: { clerk: 'Assistente técnico', deputyClerk: 'Coordenador técnico', cityClerk: 'Secretário do executivo', analyst: 'Técnico superior', seniorAnalyst: 'Técnico superior (especialista)', financeDirector: 'Diretor do departamento financeiro', manager: 'Diretor municipal', acm: 'Vereador com pelouro', ...cmd('cityManager', ['Vice-presidente da Câmara'], 'Presidente da Câmara Municipal') } },
      police: {
        name: 'Polícia de Segurança Pública (PSP)', citizensOnly: true, employer: (c) => `PSP — ${pspCommand(c)} — Esquadra de ${town(c)}`,
        titles: { recruit: 'Agente provisório (Escola Prática de Polícia)', officer: 'Agente', senior: 'Agente principal', detective: 'Agente (investigação criminal, PSP)', seniorDetective: 'Agente coordenador (investigação criminal)', detSergeant: 'Chefe (investigação criminal)', detLieutenant: 'Subcomissário (investigação criminal)', detCaptain: 'Comissário (investigação criminal)', sergeant: 'Chefe', lieutenant: 'Subcomissário', captain: 'Comissário (comandante de esquadra)', deputyChief: 'Subintendente', ...cmd('chief', ['Intendente', 'Superintendente', 'Superintendente-chefe'], 'Diretor Nacional da PSP') },
      },
      statePolice: {
        name: 'Guarda Nacional Republicana (GNR)', citizensOnly: true, employer: (c) => `GNR — Comando Territorial — Posto Territorial de ${town(c)}`,
        titles: { cadet: 'Guarda provisório (Escola da Guarda, Queluz)', trooper: 'Guarda', senior: 'Guarda principal', investigator: 'Cabo (Núcleo de Investigação Criminal)', majorCrimes: 'Cabo-chefe (NIC)', detSergeant: 'Sargento (NIC)', detLieutenant: 'Tenente (investigação criminal)', detCaptain: 'Capitão (investigação criminal)', sergeant: 'Sargento (comandante de posto)', lieutenant: 'Tenente', captain: 'Capitão (comandante de destacamento)', major: 'Major', ...cmd('superintendent', ['Tenente-coronel', 'Coronel (comandante territorial)', 'Major-general', 'Tenente-general (2.º comandante-geral)'], 'Tenente-general (Comandante-Geral da GNR)') },
      },
      corrections: { name: 'DGRSP (serviços prisionais)', employer: (c) => `Estabelecimento Prisional de ${town(c)}` },
      fire: {
        name: 'Bombeiros Sapadores / Municipais', citizensOnly: true, employer: (c) => FIRE[town(c)] ?? `Bombeiros Municipais de ${town(c)}`,
        titles: { recruit: 'Bombeiro sapador recruta', firefighter: 'Bombeiro sapador', engineer: 'Bombeiro sapador (motorista)', inspector: 'Técnico de segurança contra incêndios', investigator: 'Perito de averiguação de causas de incêndio', lieutenant: 'Subchefe', captain: 'Chefe', battalion: 'Chefe principal', deputyChief: 'Oficial bombeiro superior', ...cmd('chief', ['2.º Comandante'], 'Comandante do corpo de bombeiros') },
      },
      ems: {
        name: 'INEM (Instituto Nacional de Emergência Médica)', employer: (c) => `INEM — delegação de ${town(c)}`,
        titles: { emt: 'Técnico de Emergência Pré-Hospitalar (TEPH)', paramedic: 'Enfermeiro de SIV (Suporte Imediato de Vida)', criticalCare: 'Médico de VMER', flight: 'Equipa do helicóptero de emergência médica (HEM)', fto: 'Formador do INEM', supervisor: 'Coordenador de turno (CODU)', captain: 'Responsável de base', deputy: 'Médico regulador (CODU)', ...cmd('chief', ['Diretor regional do INEM', 'Vogal do conselho diretivo'], 'Presidente do INEM') },
      },
      dispatch: { name: 'Centro Operacional 112', employer: (c, s) => (s === 'PT-20' ? 'Centro Operacional 112 — Açores' : s === 'PT-30' ? 'Centro Operacional 112 — Madeira' : ['PT-13', 'PT-03'].includes(s) ? 'Centro Operacional 112 — Norte' : 'Centro Operacional 112 — Sul'), titles: { trainee: 'Operador em formação', telecommunicator: 'Operador do 112 (PSP)', senior: 'Operador sénior', training: 'Formador', supervisor: 'Chefe de sala', ...cmd('director', ['Coordenador do centro'], 'Diretor Nacional da PSP') } },
      prosecution: { name: 'Ministério Público', employer: (c) => `Procuradoria da República da Comarca de ${town(c)} (DIAP)`, titles: { clerk: 'Oficial de justiça', ada: 'Procurador da República (estagiário)', senior: 'Procurador da República', trial: 'Procurador da República (DIAP)', chiefDeputy: 'Procurador-Geral Adjunto', ...cmd('first', ['Vice-Procurador-Geral da República'], 'Procurador-Geral da República') } },
    }),
    NATIONAL_SERVICES: ['police'],
    POLICE_UNITS: { k9: 'Grupo Operacional Cinotécnico (PSP)', swat: 'GOE (Grupo de Operações Especiais, PSP)', traffic: 'Divisão de Trânsito (PSP) / Unidade Nacional de Trânsito (GNR)', narcotics: 'Brigada de Investigação Criminal (droga)', gang: 'Unidade Especial de Polícia (UEP)', negotiator: 'Negociador (GOE)', sro: 'Escola Segura (PSP)', instructor: 'Escola Prática de Polícia, Torres Novas', ia: 'Inspeção-Geral da Administração Interna (IGAI)', protection: 'Corpo de Segurança Pessoal (PSP)' },
    POLICE_BUREAUS: { homicide: 'Secção de Homicídios (PJ)', svu: 'Secção de crimes sexuais (PJ)', property: 'Brigada de Investigação Criminal (PSP)', robbery: 'Secção de Roubos (PJ)', cyber: 'Unidade Nacional de Combate ao Cibercrime (PJ)' },
    DIRECT_ENTRY: { police: [{ id: 'cadetInspector', name: 'Cadete (ISCPSI, five-year master\'s)', levelId: 'lieutenant', education: 'highschool', maxAge: 23, odds: 0.1, school: 'the Instituto Superior de Ciências Policiais e Segurança Interna (ISCPSI)' }] },

    /* The armed forces (Forças Armadas Portuguesas) */
    FORCES: {
      pay: 0.5, exposure: 0.1,
      // Conscription was suspended in 2004; everyone is called to the Dia da Defesa Nacional at eighteen.
      conscription: null,
      branches: {
        army: { name: 'Exército Português', icon: '🇵🇹', motto: 'Em perigos e guerras esforçados', basic: 'the curso de formação geral comum de praças at a regiment', officerSchool: 'the Academia Militar, Lisbon', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        navy: { name: 'Marinha Portuguesa', icon: '⚓', motto: 'A Pátria honrai, que a Pátria vos contempla', basic: 'the Escola de Tecnologias Navais, Alfeite', officerSchool: 'the Escola Naval, Alfeite', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        airforce: { name: 'Força Aérea Portuguesa', icon: '✈️', motto: 'Ex mero motu', basic: 'the Centro de Formação Militar e Técnica da Força Aérea, Ota', officerSchool: 'the Academia da Força Aérea, Sintra', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
        marines: { name: 'Corpo de Fuzileiros', icon: '⚓', motto: 'Braço às armas feitas', basic: 'the Escola de Fuzileiros, Vale do Zebro', officerSchool: 'the Escola Naval, Alfeite', enlisted: NAVY_ENLISTED, officer: NAVY_OFFICERS },
        guard: { name: 'Reserva de recrutamento (Exército)', icon: '🛡️', motto: 'Em perigos e guerras esforçados', basic: 'formação de reservistas', officerSchool: 'the Academia Militar (oficiais em regime de contrato)', enlisted: ARMY_ENLISTED, officer: ARMY_OFFICERS },
      },
      bases: {
        army: [['lisbon', 'Regimento de Comandos, Carregueira'], ['coimbra', 'Brigada de Intervenção, Coimbra'], ['porto', 'Regimento de Transmissões, Porto'], ['braga', 'Regimento de Cavalaria N.º 6, Braga']],
        navy: [['lisbon', 'Base Naval de Lisboa (Alfeite)'], ['pontadelgada', 'Comando da Zona Marítima dos Açores'], ['funchal', 'Comando da Zona Marítima da Madeira']],
        airforce: [['coimbra', 'Base Aérea N.º 5, Monte Real (F-16)'], ['lisbon', 'Base Aérea N.º 6, Montijo'], ['pontadelgada', 'Base Aérea N.º 4, Lajes (Terceira)']],
        marines: [['lisbon', 'Base de Fuzileiros, Alfeite'], ['lisbon', 'Escola de Fuzileiros, Vale do Zebro']],
        guard: [['lisbon', 'Regimento de Lanceiros N.º 2, Lisbon']],
      },
      overseas: {
        army: [['Central African Republic', 'MINUSCA quick reaction force', 1, false], ['Romania', 'NATO Forward Land Forces', 1, false], ['Mozambique', 'EU training mission (EUTM)', 1, false]],
        navy: [['Gulf of Guinea', 'Mar Aberto maritime-security patrol', 1, false], ['Mediterranean', 'Operation Irini', 1, false]],
        airforce: [['Lithuania', 'NATO Baltic Air Policing', 1, false]],
        marines: [['Gulf of Guinea', 'Mar Aberto boarding team', 1, false]],
      },
    },
    MIL_SPECIAL: {
      drill: { names: 'Instrutor de recrutas' },
      recruiter: { names: 'Centro de Recrutamento (Dia da Defesa Nacional)' },
      honorGuard: { names: 'Regimento de Lanceiros N.º 2 / Guarda de Honra da GNR', desc: 'The Palácio de Belém and state ceremonies in Lisbon.' },
      rotc: { names: { army: 'Instrutor, Colégio Militar' }, desc: 'Teach the pupils of the Colégio Militar.' },
      joint: { names: 'Oficial do Estado-Maior-General das Forças Armadas (EMGFA)' },
      fellow: { names: 'Investigador, Instituto da Defesa Nacional' },
      commissioning: 'the curso de formação de oficiais for sargentos',
      chiefs: { army: 'Chefe do Estado-Maior do Exército', navy: 'Chefe do Estado-Maior da Armada', airforce: 'Chefe do Estado-Maior da Força Aérea', marines: 'Comandante do Corpo de Fuzileiros' },
      chairman: 'Chefe do Estado-Maior-General das Forças Armadas',
    },
    PME: { enlisted: ['Curso de formação de sargentos (Escola de Sargentos do Exército, Caldas da Rainha)', 'Curso de promoção a sargento-ajudante', 'Curso de promoção a sargento-chefe', 'Curso de promoção a sargento-mor', 'Curso de sargento-mor de unidade'], officer: ['Curso de promoção a capitão', 'Curso de Estado-Maior Conjunto (Instituto Universitário Militar)', 'Curso de Promoção a Oficial General'] },
    QUALS: { airborne: 'Curso de paraquedismo (Regimento de Paraquedistas, Tancos)', rangerSchool: 'Curso de Operações Especiais (Lamego)', jumpmaster: 'Curso de chefe de salto', pathfinder: 'Curso de precursores', combatDiver: 'Curso de mergulhador de combate', dli: 'Curso de línguas', instructor: 'Curso de instrutor', sere: 'Curso de sobrevivência', expertBadge: 'Curso de Comandos' },
    SOF: {
      ranger: sf('Centro de Tropas de Operações Especiais (Rangers)', 'the Curso de Operações Especiais', 'CTOE, Lamego', 'boina verde', 'The Army\'s special operations troops, heirs of the colonial war\'s Rangers.', ['a mission with MINUSCA in the Central African Republic', 'a standby for evacuating Portuguese citizens']),
      seal: sf('Destacamento de Ações Especiais (DAE)', 'the DAE course', 'Destacamento de Ações Especiais, Alfeite', 'DAE badge', 'The Navy\'s special operations detachment.', ['a boarding in the Gulf of Guinea']),
      raider: sf('Comandos', 'the Curso de Comandos', 'Regimento de Comandos, Carregueira', 'boina vermelha', 'The Army\'s commandos, founded in Angola in 1962.', ['a quick-reaction deployment in Bangui']),
    },
    BILLETS: { ground: { member: 'Atirador', teamLeader: 'Cabo (chefe de esquadra)', squadLeader: 'Furriel (comandante de secção)', platoonSergeant: 'Sargento de pelotão', opsNco: 'Sargento de operações', firstSergeant: 'Primeiro-sargento de companhia', seniorStaffNco: 'Sargento-chefe do batalhão', csm: 'Sargento-mor da brigada', platoonLeader: 'Comandante de pelotão (alferes)', xo: 'Segundo-comandante de companhia', companyCommander: 'Comandante de companhia', staff: 'Oficial de operações', battalionCommander: 'Comandante de batalhão', higher: 'Estado-maior da brigada', units: { squad: 'Secção', platoon: 'Pelotão', company: 'Companhia', battalion: 'Batalhão' } } },
    MIL_UNITS: { ground: ['Brigada de Reação Rápida', 'Brigada Mecanizada', 'Brigada de Intervenção', 'Regimento de Comandos'], naval: ['NRP Bartolomeu Dias (frigate)', 'NRP D. Francisco de Almeida (frigate)', 'NRP Tridente (submarine)', 'NRP Sagres (training ship)'], air: ['Esquadra 201 Falcões (F-16)', 'Esquadra 301 Jaguares (F-16)', 'Esquadra 506 Rinocerontes (KC-390)'], marines: ['Batalhão de Fuzileiros N.º 1', 'Batalhão de Fuzileiros N.º 2'] },
    MIL_SUMMARY: 'a disciplinary penalty under the Regulamento de Disciplina Militar',
    SERVICE_TERMS: { maxYears: { enlisted: 18, officer: 40 }, ages: { enlisted: 45, officer: 60, flag: 65 }, join: { enlisted: [18, 24], officer: [17, 22] }, name: 'contrato' },
    MILITARY_JUSTICE: { code: 'the Código de Justiça Militar', court: 'the military sections of the ordinary courts', prison: 'the Estabelecimento Prisional Militar de Tomar', counsel: 'defensor' },
    VETTING: { form: 'credenciação de segurança (Gabinete Nacional de Segurança)', publicTrust: 'Reservado', secret: 'Secreto', topSecret: 'Muito Secreto' },
    CAMPUS: null,
    ACADEMY_NAMES: { army: 'Academia Militar', navy: 'Escola Naval', airforce: 'Academia da Força Aérea' },
    COMBAT_TEMPO: 0.08,
    MIL_PENSIONS: { name: 'Pensão de reforma militar (Caixa Geral de Aposentações)', rate: 0.02, cap: 0.8, vest: 15, immediate: { enlisted: 36, officer: 36 }, deferredAge: 66 },
    THEATERS: [
      { id: 'peacekeeping', name: 'a UN peacekeeping mission in the Central African Republic that turned into combat', adversary: 'armed groups', intensity: 1, home: 0, weight: 20 },
      { id: 'natoEast', name: 'a NATO war on the eastern flank', adversary: 'Russia', intensity: 2, home: 0.02, weight: 6, alliance: 'nato' },
    ],
    WAR_START_CHANCE: 0.003,
    MEDALS: {
      moh: { name: 'Ordem Militar da Torre e Espada, do Valor, Lealdade e Mérito', ribbon: R('#00205b', '#00205b') }, serviceCross: { name: 'Medalha de Valor Militar' }, silverStar: { name: 'Cruz de Guerra' },
      dsm: { name: 'Medalha de Serviços Distintos' }, legionOfMerit: { name: 'Medalha de Mérito Militar' }, bronzeStar: { name: 'Medalha de Mérito Militar (4.ª classe)' }, purpleHeart: null,
      msm: { name: 'Medalha de D. Afonso Henriques (Mérito do Exército)' }, commendation: { name: 'Louvor do Chefe do Estado-Maior' }, achievement: { name: 'Louvor' },
      combatAction: null, goodConduct: { name: 'Medalha de Comportamento Exemplar' }, humanitarian: null, expeditionary: { name: 'Medalha Comemorativa de Comissões de Serviços Especiais' }, ndsm: null,
    },
    // The Order of Merit, the Order of Prince Henry, the Order of Christ, the Order of Liberty (1976).
    ORDERS: {
      minAge: 35,
      tiers: [
        { id: 'meritoCav', name: 'Cavaleiro da Ordem do Mérito', min: 40, ribbon: R('#c8102e', '#fff', '#c8102e') },
        { id: 'infanteOf', name: 'Oficial da Ordem do Infante D. Henrique', min: 90, ribbon: R('#00205b', '#fff', '#00205b') },
        { id: 'infanteCom', name: 'Comendador da Ordem do Infante D. Henrique', min: 140, ribbon: R('#00205b', '#fff', '#00205b') },
        { id: 'cristoGO', name: 'Grande-Oficial da Ordem de Cristo', min: 200, ribbon: R('#c8102e') },
        { id: 'liberdadeGC', name: 'Grã-Cruz da Ordem da Liberdade', min: 270, ribbon: R('#ffd100', '#c8102e', '#ffd100') },
      ],
    },
    PARDON: 'the President of the Republic (indulto)',
    BENCHES: {
      route: 'career', appointedBy: 'the Conselho Superior da Magistratura', retire: 70,
      school: { name: 'the Centro de Estudos Judiciários (CEJ), Lisbon', exam: 'the CEJ entrance competition', years: 2.5, maxAge: 50, practiceInstead: 0, minSmarts: 65 },
      ladder: [
        { id: 'pazJuiz', name: 'Juiz de paz', icon: '🔨', salary: ppp(35000), minYears: 2, entry: true },
        { id: 'direito', name: 'Juiz de direito (Tribunal Judicial da Comarca)', icon: '⚖️', salary: ppp(45000), minYears: 2, entry: true },
        { id: 'desembargador', name: 'Juiz desembargador (Tribunal da Relação)', icon: '📜', salary: ppp(70000), minYears: 15 },
        { id: 'conselheiro', name: 'Juiz conselheiro (Supremo Tribunal de Justiça)', icon: '🏛️', salary: ppp(85000), minYears: 25 },
      ],
    },
  },
};
