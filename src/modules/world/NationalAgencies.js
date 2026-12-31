import { fromPacks } from './packs/index.js';
/**
 * National government careers abroad. Each entry maps a US federal career
 * (the template whose ladder, pay grades and events it reuses) to the
 * country's real counterpart: { name, employers, titles? }. JobTrees.js
 * builds the professions (id `${cc}_${template}`, e.g. `ca_fbi`); they are
 * open only to that country's citizens living there.
 *
 * `titles` renames ladder levels where the country's ranks differ.
 */

const POLICE_INVESTIGATOR = { trainee: 'Trainee Investigator', agent: 'Investigator', senior: 'Senior Investigator', ssa: 'Team Leader', asac: 'Unit Commander', sac: 'Director' };

export const AGENCIES = {
  SG: {
    ministry: { name: 'Singapore Administrative Service', employers: ['Ministry of Finance', "Prime Minister's Office", 'Ministry of Trade and Industry'] },
  },
  IE: {
    ministry: { name: 'Irish Civil Service', employers: ['Department of Finance', 'Department of the Taoiseach', 'Department of Social Protection'], titles: {'analyst': 'Executive Officer', 'specialist': 'Higher Executive Officer', 'senior': 'Administrative Officer', 'expert': 'Principal Officer (Adviser)', 'lead': 'Assistant Principal', 'chief': 'Principal Officer', 'das': 'Assistant Secretary', 'director': 'Deputy Secretary', 'permSec': 'Secretary General'} },
  },
  NZ: {
    ministry: { name: 'New Zealand Public Service', employers: ['The Treasury', 'Department of the Prime Minister and Cabinet', 'Ministry of Social Development'] },
  },
  CA: {
    defenseCivilian: { name: 'Department of National Defence (civilian)', employers: ['National Defence Headquarters', 'CFB Esquimalt (civilian staff)', 'Assistant Deputy Minister (Materiel)'], titles: { clerk: 'Clerk (CR-04)', specialist: 'Supply Officer (PG-02)', analyst: 'Program Analyst (EC-04)', senior: 'Senior Analyst (EC-06)', contracting: 'Procurement Officer (PG-05)', supervisor: 'Manager (EX-01)', chief: 'Director (EX-02)', ses: 'Assistant Deputy Minister' } },
    ministry: { name: 'Federal Public Service', employers: ['Finance Canada', 'Privy Council Office', 'Treasury Board Secretariat', 'Employment and Social Development Canada'], titles: {'analyst': 'Junior Policy Analyst', 'specialist': 'Policy Analyst', 'senior': 'Senior Policy Analyst', 'expert': 'Senior Policy Advisor', 'lead': 'Manager', 'chief': 'Director', 'das': 'Director General', 'director': 'Assistant Deputy Minister', 'permSec': 'Deputy Minister'} },
    fbi: { name: 'Royal Canadian Mounted Police', employers: ['RCMP — Federal Policing', 'RCMP — Major Crime Unit'], titles: { trainee: 'Cadet (Depot Division)', agent: 'Constable', senior: 'Corporal', ssa: 'Sergeant', asac: 'Inspector', sac: 'Chief Superintendent' } },
    usss: { name: 'RCMP Protective Policing', employers: ['RCMP — Protective Policing'], titles: { trainee: 'Cadet (Depot Division)', agent: 'Constable', senior: 'Corporal', ssa: 'Sergeant', asac: 'Inspector', sac: 'Chief Superintendent' } },
    borderPatrol: { name: 'Canada Border Services Agency', employers: ['CBSA — Port of Entry', 'CBSA — Inland Enforcement'], titles: { trainee: 'Officer Trainee', agent: 'Border Services Officer', senior: 'Senior Border Services Officer', bortac: 'Inland Enforcement Officer', supervisory: 'Superintendent', watch: 'Chief of Operations', pail: 'District Director', chiefPatrol_cmd1: 'Regional Director General', chiefPatrol_cmd2: 'Vice-President, Operations', chiefPatrol_cmd3: 'Executive Vice-President', chiefPatrol: 'President of the CBSA' } },
    tsa: { name: 'CATSA Screening', employers: ['CATSA — Toronto Pearson', 'CATSA — Vancouver International'] },
    federalPrisons: { name: 'Correctional Service Canada', employers: ['CSC — Millhaven Institution', 'CSC — Kent Institution'], titles: { trainee: 'Correctional Officer Recruit (Correctional Training Program)', officer: 'Correctional Officer I (CX-01)', senior: 'Correctional Officer II (CX-02)', caseManager: 'Parole Officer (Institutional)', sis: 'Security Intelligence Officer', lieutenant: 'Correctional Manager', captain: 'Assistant Warden, Operations', associateWarden: 'Deputy Warden', warden: 'Warden', regional_cmd1: 'Associate Assistant Deputy Commissioner', regional_cmd2: 'Regional Deputy Commissioner', regional_cmd3: 'Senior Deputy Commissioner', regional: 'Commissioner of Corrections' } },
    postal: { name: 'Canada Post', employers: ['Canada Post — Delivery Depot'] },
    benefitsClaims: { name: 'Service Canada', employers: ['Service Canada Centre'] },
    caseOfficer: { name: 'CSIS Intelligence Officer', employers: ['Canadian Security Intelligence Service'] },
    sigint: { name: 'Communications Security Establishment', employers: ['CSE — Ottawa'] },
    intelligence: { name: 'Intelligence Analysis (CSIS · PCO)', employers: ['CSIS Intelligence Assessments', 'Privy Council Office'] },
    meteorology: { name: 'Meteorological Service of Canada', employers: ['Environment and Climate Change Canada'] },
    regulatory: { name: 'Federal Regulator (OSFI · CRA)', employers: ['Office of the Superintendent of Financial Institutions', 'Canada Revenue Agency'] },
    foreignService: { name: 'Global Affairs Canada', employers: ['Global Affairs Canada'] },
    parkService: { name: 'Parks Canada', employers: ['Banff National Park', 'Jasper National Park'] },
    airTrafficControl: { name: 'NAV CANADA', employers: ['NAV CANADA — Toronto Area Control Centre'] },
    nationalLab: { name: 'National Research Council Canada', employers: ['NRC — Ottawa'] },
    oig: { name: 'Office of the Auditor General', employers: ['Auditor General of Canada'] },
  },
  GB: {
    defenseCivilian: { name: 'Ministry of Defence (civil service)', employers: ['Ministry of Defence — Main Building', 'Defence Equipment & Support, Abbey Wood', 'HM Naval Base Devonport (civilian)', 'Defence Infrastructure Organisation'], titles: { clerk: 'Administrative Officer', specialist: 'Executive Officer', analyst: 'Higher Executive Officer', senior: 'Senior Executive Officer', contracting: 'Commercial Officer', supervisor: 'Grade 7', chief: 'Grade 6', ses: 'Director (Senior Civil Service)' } },
    ministry: { name: 'Home Civil Service', employers: ['HM Treasury', 'Home Office', 'Cabinet Office', 'Department for Education', 'Department of Health'], titles: {'analyst': 'Executive Officer', 'specialist': 'Higher Executive Officer', 'senior': 'Senior Executive Officer', 'expert': 'Senior Principal', 'lead': 'Principal', 'chief': 'Assistant Secretary', 'das': 'Director', 'director': 'Director General', 'permSec': 'Permanent Secretary'} },
    fbi: { name: 'National Crime Agency', employers: ['NCA — Investigations', 'NCA — Organised Crime'], titles: { trainee: 'Trainee NCA Officer', agent: 'NCA Officer', senior: 'Senior NCA Officer', ssa: 'Team Leader', asac: 'Branch Commander', sac: 'Director' } },
    borderPatrol: { name: 'UK Border Force', employers: ['Border Force — Heathrow', 'Border Force — Dover'], titles: { trainee: 'Assistant Officer', agent: 'Border Force Officer', senior: 'Higher Officer', bortac: 'Border Force Officer (Cutter Crew)', supervisory: 'Senior Officer', watch: 'Assistant Director', pail: 'Deputy Director', chiefPatrol_cmd1: 'Regional Director', chiefPatrol_cmd2: 'Director, Border Force Operations', chiefPatrol_cmd3: 'Deputy Director General', chiefPatrol: 'Director General, Border Force' } },
    federalPrisons: { name: 'HM Prison and Probation Service', employers: ['HMP Wandsworth', 'HMP Manchester'], titles: { trainee: 'Prison Officer (in training)', officer: 'Prison Officer', senior: 'Prison Officer (Specialist)', caseManager: 'Offender Supervisor', sis: 'Security Intelligence Officer', lieutenant: 'Supervising Officer', captain: 'Custodial Manager', associateWarden: 'Deputy Governor', warden: 'Governing Governor', regional_cmd1: 'Prison Group Director', regional_cmd2: 'Deputy Director of Custody', regional_cmd3: 'Director General of Prisons', regional: 'Chief Executive of the Prison Service' } },
    postal: { name: 'Royal Mail', employers: ['Royal Mail Delivery Office'] },
    maritimeFaculty: { name: 'Nautical Training Ships', employers: ['the training ship HMS Conway', 'the Thames Nautical Training College (HMS Worcester)', 'the training ship Mercury'], titles: { instructor: 'Seamanship Instructor', professor: 'Navigation Master', trainingShipMaster: 'Chief Officer of the Training Ship', deptHead: 'Head Master', commandant: 'Chief Officer', superintendent: 'Captain-Superintendent', superintendent_cmd1: 'Staff Commander', superintendent_cmd2: 'Commander of the Ship', superintendent_cmd3: 'Deputy Captain-Superintendent' } },
    benefitsClaims: { name: 'Department for Work and Pensions', employers: ['Jobcentre Plus', 'The Pension Service'] },
    caseOfficer: { name: 'Secret Intelligence Service (MI6)', employers: ['SIS — Vauxhall Cross'] },
    sigint: { name: 'GCHQ', employers: ['GCHQ — Cheltenham'] },
    intelligence: { name: 'Security Service (MI5)', employers: ['MI5 — Thames House'] },
    meteorology: { name: 'Met Office', employers: ['Met Office — Exeter'] },
    regulatory: { name: 'Financial Regulation (FCA · HMRC)', employers: ['Financial Conduct Authority', 'HM Revenue & Customs'] },
    foreignService: { name: 'Foreign, Commonwealth & Development Office', employers: ['FCDO — King Charles Street'] },
    parkService: { name: 'National Park Ranger', employers: ['Lake District National Park', 'Peak District National Park'] },
    airTrafficControl: { name: 'NATS Air Traffic Control', employers: ['NATS — Swanwick'] },
    nationalLab: { name: 'UKRI Research Institutes', employers: ['Rutherford Appleton Laboratory'] },
    oig: { name: 'National Audit Office', employers: ['National Audit Office'] },
  },
  DE: {
    defenseCivilian: { name: 'Bundeswehrverwaltung', employers: ['Bundesamt für Ausrüstung, Informationstechnik und Nutzung der Bundeswehr', 'Bundeswehrdienstleistungszentrum', 'Bundesministerium der Verteidigung (Verwaltung)'], titles: { clerk: 'Verwaltungsangestellter', specialist: 'Regierungssekretär', analyst: 'Regierungsinspektor', senior: 'Regierungsamtmann', contracting: 'Beschaffungsreferent', supervisor: 'Regierungsrat', chief: 'Regierungsdirektor', ses: 'Ministerialdirigent' } },
    ministry: { name: 'Bundesverwaltung (Ministerien)', employers: ['Bundesministerium der Finanzen', 'Bundesministerium des Innern', 'Bundesministerium für Arbeit und Soziales', 'Bundesministerium für Wirtschaft'], titles: {'analyst': 'Regierungsinspektor', 'specialist': 'Regierungsamtmann', 'senior': 'Regierungsrat', 'expert': 'Oberregierungsrat', 'lead': 'Regierungsdirektor', 'chief': 'Ministerialrat (Referatsleiter)', 'das': 'Ministerialdirigent', 'director': 'Ministerialdirektor (Abteilungsleiter)', 'permSec': 'Staatssekretär'} },
    fbi: { name: 'Bundeskriminalamt (BKA)', employers: ['BKA — Wiesbaden', 'BKA — Berlin'], titles: { trainee: 'Kriminalkommissaranwärter', agent: 'Kriminalkommissar', senior: 'Kriminaloberkommissar', ssa: 'Kriminalhauptkommissar', asac: 'Kriminalrat', sac: 'Kriminaldirektor' } },
    usss: { name: 'BKA Sicherungsgruppe', employers: ['BKA — Sicherungsgruppe'], titles: { trainee: 'Kommissaranwärter', agent: 'Kommissar', senior: 'Oberkommissar', ssa: 'Hauptkommissar', asac: 'Polizeirat', sac: 'Polizeidirektor' } },
    borderPatrol: { name: 'Bundespolizei', employers: ['Bundespolizei — Flughafen Frankfurt', 'Bundespolizei — Grenzschutz'], titles: { trainee: 'Polizeimeisteranwärter', agent: 'Polizeimeister', senior: 'Polizeiobermeister', bortac: 'Beamter der GSG 9', supervisory: 'Polizeihauptmeister', watch: 'Polizeikommissar', pail: 'Polizeihauptkommissar', chiefPatrol_cmd1: 'Polizeirat', chiefPatrol_cmd2: 'Polizeioberrat', chiefPatrol_cmd3: 'Polizeidirektor', chiefPatrol: 'Präsident des Bundespolizeipräsidiums' } },
    tsa: { name: 'Luftsicherheit (Bundespolizei)', employers: ['Luftsicherheit — Frankfurt Airport'] },
    postal: { name: 'Deutsche Post', employers: ['Deutsche Post — Zustellbasis'] },
    benefitsClaims: { name: 'Bundesagentur für Arbeit / Rentenversicherung', employers: ['Jobcenter', 'Deutsche Rentenversicherung'] },
    caseOfficer: { name: 'Bundesnachrichtendienst (BND)', employers: ['BND — Pullach'] },
    sigint: { name: 'BND Technical Reconnaissance', employers: ['BND — Bad Aibling'] },
    intelligence: { name: 'Bundesamt für Verfassungsschutz', employers: ['BfV — Köln'] },
    meteorology: { name: 'Deutscher Wetterdienst', employers: ['DWD — Offenbach'] },
    regulatory: { name: 'BaFin', employers: ['BaFin — Bonn', 'Bundeskartellamt'] },
    foreignService: { name: 'Auswärtiges Amt', employers: ['Auswärtiges Amt — Berlin'] },
    airTrafficControl: { name: 'DFS Deutsche Flugsicherung', employers: ['DFS — Langen'] },
    nationalLab: { name: 'Max Planck & Helmholtz Research', employers: ['Max-Planck-Institut', 'Deutsches Zentrum für Luft- und Raumfahrt'] },
    oig: { name: 'Bundesrechnungshof', employers: ['Bundesrechnungshof — Bonn'] },
  },
  JP: {
    ministry: { name: 'National Public Service (Kasumigaseki ministries)', employers: ['Ministry of Finance', 'Ministry of Economy, Trade and Industry', 'Ministry of Health, Labour and Welfare', 'Ministry of Land, Infrastructure and Transport'], titles: {'analyst': 'Kakari-in (Section Staff)', 'specialist': 'Kakarichō (Unit Chief)', 'senior': 'Kachō-hosa (Deputy Director)', 'expert': 'Kikakukan (Senior Planner)', 'lead': 'Shitsuchō (Office Director)', 'chief': 'Kachō (Division Director)', 'das': 'Shingikan (Deputy Director-General)', 'director': 'Kyokuchō (Director-General)', 'permSec': 'Jimu-jikan (Administrative Vice-Minister)'} },
    fbi: { name: 'National Police Agency', employers: ['NPA — Kasumigaseki'], titles: { trainee: 'Police Academy Trainee', agent: 'Assistant Inspector', senior: 'Inspector', ssa: 'Superintendent', asac: 'Senior Superintendent', sac: 'Chief Superintendent' } },
    usss: { name: 'Imperial Guard', employers: ['Imperial Guard Headquarters'] },
    borderPatrol: { name: 'Japan Coast Guard', employers: ['JCG — 3rd Regional Headquarters'], titles: { trainee: 'Coast Guard Cadet', agent: 'Sankyū Kaijō Hoanshi', senior: 'Nikyū Kaijō Hoanshi', bortac: 'Special Security Team member', supervisory: 'Ikkyū Kaijō Hoanshi', watch: 'Santō Kaijō Hoanshō', pail: 'Nitō Kaijō Hoanshō', chiefPatrol_cmd1: 'Ittō Kaijō Hoanshō', chiefPatrol_cmd2: 'Santō Kaijō Hoankan', chiefPatrol_cmd3: 'Ittō Kaijō Hoankan', chiefPatrol: 'Commandant of the Japan Coast Guard' } },
    federalPrisons: { name: 'Correction Bureau (Ministry of Justice)', employers: ['Fuchu Prison', 'Osaka Prison'], titles: { trainee: 'Keimukan trainee', officer: 'Kanshu (Prison Officer)', senior: 'Kanshu Buchō (Senior Officer)', caseManager: 'Classification Officer', sis: 'Security Officer', lieutenant: 'Fuku-kanshuchō', captain: 'Kanshuchō', associateWarden: 'Kyōsei Fukuchō (Deputy Warden)', warden: 'Prison Warden (Kyōseichō)', regional_cmd1: 'Regional Correction Director', regional_cmd2: 'Deputy Director-General, Correction Bureau', regional_cmd3: 'Kyōseikan (Correctional Superintendent)', regional: 'Director-General, Correction Bureau' } },
    postal: { name: 'Japan Post', employers: ['Japan Post — Delivery Office'] },
    benefitsClaims: { name: 'Japan Pension Service', employers: ['Nenkin Jimusho'] },
    sigint: { name: 'Cabinet Satellite Intelligence Center', employers: ['CSICE — Tokyo'] },
    intelligence: { name: 'Public Security Intelligence Agency', employers: ['PSIA — Tokyo'] },
    meteorology: { name: 'Japan Meteorological Agency', employers: ['JMA — Tokyo'] },
    regulatory: { name: 'Financial Services Agency', employers: ['FSA — Tokyo'] },
    foreignService: { name: 'Ministry of Foreign Affairs', employers: ['MOFA — Kasumigaseki'] },
    parkService: { name: 'National Park Ranger (Ministry of the Environment)', employers: ['Nikko National Park', 'Fuji-Hakone-Izu National Park'] },
    airTrafficControl: { name: 'JCAB Air Traffic Control', employers: ['Tokyo Area Control Center'] },
    nationalLab: { name: 'RIKEN & JAXA', employers: ['RIKEN', 'JAXA — Tsukuba'] },
  },
  KR: {
    ministry: { name: 'National Civil Service (Ministries)', employers: ['Ministry of Economy and Finance', 'Ministry of the Interior and Safety', 'Ministry of Education'] },
    fbi: { name: 'National Investigation Headquarters (KNPA)', employers: ['KNPA — National Investigation HQ'], titles: POLICE_INVESTIGATOR },
    usss: { name: 'Presidential Security Service', employers: ['Presidential Security Service'] },
    borderPatrol: { name: 'Korea Coast Guard', employers: ['KCG — Incheon'] },
    federalPrisons: { name: 'Korea Correctional Service', employers: ['Seoul Detention Center'], titles: { trainee: 'Gyodo (trainee correctional officer)', officer: 'Gyodo (correctional officer)', senior: 'Gyosa (senior correctional officer)', caseManager: 'Gyosa (classification)', sis: 'Gyosa (security)', lieutenant: 'Gyogam (correctional inspector)', captain: 'Gyjeong (correctional superintendent)', associateWarden: 'Bujeonggwan (deputy warden)', warden: 'Gyodoso-jang (warden)', regional_cmd1: 'Regional Correctional Headquarters Chief', regional_cmd2: 'Director-General, Correctional Policy', regional_cmd3: 'Deputy Commissioner, Correctional Service', regional: 'Commissioner, Korea Correctional Service' } },
    postal: { name: 'Korea Post', employers: ['Korea Post — Delivery'] },
    benefitsClaims: { name: 'National Pension Service', employers: ['NPS — Branch Office'] },
    caseOfficer: { name: 'National Intelligence Service', employers: ['NIS — Naegok-dong'] },
    intelligence: { name: 'NIS Analysis Directorate', employers: ['NIS — Naegok-dong'] },
    meteorology: { name: 'Korea Meteorological Administration', employers: ['KMA — Seoul'] },
    regulatory: { name: 'Financial Supervisory Service', employers: ['FSS — Yeouido'] },
    foreignService: { name: 'Ministry of Foreign Affairs', employers: ['MOFA — Seoul'] },
    airTrafficControl: { name: 'Incheon Area Control Center', employers: ['Incheon ACC'] },
    nationalLab: { name: 'KIST & KAIST Research', employers: ['Korea Institute of Science and Technology'] },
  },
  IT: {
    gendarmerie: { name: 'Arma dei Carabinieri', employers: ['Comando Provinciale Carabinieri', 'Comando Stazione Carabinieri'], titles: { gendarme: 'Carabiniere', corporal: 'Appuntato', sergeant: 'Brigadiere', adjutant: 'Maresciallo', lieutenant: 'Tenente', captain: 'Capitano', major: 'Maggiore', ltColonel: 'Tenente colonnello', colonel: 'Colonnello', general: "Generale di corpo d'armata" } },
    fbi: { name: 'Polizia di Stato (Squadra Mobile)', employers: ['Questura di Roma', 'Questura di Milano'], titles: { trainee: 'Allievo Agente', agent: 'Agente', senior: 'Ispettore', ssa: 'Commissario', asac: 'Vice Questore', sac: 'Questore' } },
    usms: { name: 'Arma dei Carabinieri', employers: ['Comando Provinciale Carabinieri'], titles: { trainee: 'Allievo Carabiniere', agent: 'Carabiniere', senior: 'Brigadiere', ssa: 'Maresciallo', asac: 'Capitano', sac: 'Colonnello' } },
    borderPatrol: { name: 'Guardia di Finanza', employers: ['Comando Provinciale Guardia di Finanza'], titles: { trainee: 'Allievo finanziere', agent: 'Finanziere', senior: 'Appuntato', bortac: 'Finanziere (ATPI, antiterrorismo)', supervisory: 'Brigadiere', watch: 'Maresciallo', pail: 'Capitano', chiefPatrol_cmd1: 'Colonnello', chiefPatrol_cmd2: 'Generale di brigata', chiefPatrol_cmd3: 'Generale di corpo d\'armata', chiefPatrol: 'Comandante generale della Guardia di Finanza' } },
    federalPrisons: { name: 'Polizia Penitenziaria', employers: ['Casa Circondariale di Rebibbia'], titles: { trainee: 'Allievo agente', officer: 'Agente', senior: 'Assistente', caseManager: 'Funzionario giuridico-pedagogico', sis: 'Nucleo investigativo centrale', lieutenant: 'Sovrintendente', captain: 'Ispettore', associateWarden: 'Commissario', warden: "Direttore dell'istituto", regional_cmd1: 'Provveditore regionale aggiunto', regional_cmd2: 'Provveditore regionale', regional_cmd3: 'Vice Capo del DAP', regional: "Capo del Dipartimento dell'Amministrazione Penitenziaria" } },
    postal: { name: 'Poste Italiane', employers: ['Poste Italiane — Centro di Recapito'] },
    benefitsClaims: { name: 'INPS', employers: ['INPS — Sede Provinciale'] },
    caseOfficer: { name: 'AISE (foreign intelligence)', employers: ['AISE — Forte Braschi'] },
    intelligence: { name: 'AISI (domestic intelligence)', employers: ['AISI — Rome'] },
    meteorology: { name: 'Servizio Meteorologico (Aeronautica Militare)', employers: ['Centro Operativo Meteo — Pratica di Mare'] },
    regulatory: { name: 'CONSOB / Banca d\'Italia', employers: ['CONSOB', 'Banca d\'Italia'] },
    foreignService: { name: 'Farnesina (MAECI)', employers: ['Ministero degli Affari Esteri'] },
    airTrafficControl: { name: 'ENAV', employers: ['ENAV — Area Control Centre Roma'] },
    nationalLab: { name: 'CNR & INFN Research', employers: ['Consiglio Nazionale delle Ricerche'] },
  },
  MX: {
    gendarmerie: { name: 'Guardia Nacional', employers: ['Coordinación Estatal de la Guardia Nacional'], titles: { gendarme: 'Guardia', corporal: 'Cabo', sergeant: 'Sargento', adjutant: 'Suboficial', lieutenant: 'Teniente', captain: 'Capitán', major: 'Mayor', ltColonel: 'Teniente coronel', colonel: 'Coronel', general: 'General' }, fromYear: 2019 },
    fbi: { name: 'Fiscalía General de la República (AIC)', employers: ['FGR — Agencia de Investigación Criminal'], titles: POLICE_INVESTIGATOR },
    borderPatrol: { name: 'Guardia Nacional', employers: ['Guardia Nacional — Coordinación Estatal'] },
    usss: { name: 'Presidential Security (Ayudantía)', employers: ['Ayudantía de la Presidencia'] },
    federalPrisons: { name: 'Prevención y Readaptación Social', employers: ['CEFERESO No. 1 Altiplano'], titles: { trainee: 'Custodio penitenciario en formación', officer: 'Custodio penitenciario', senior: 'Custodio penitenciario primero', caseManager: 'Técnico penitenciario', sis: 'Analista de inteligencia penitenciaria', lieutenant: 'Jefe de turno', captain: 'Subdirector de seguridad', associateWarden: 'Subdirector técnico', warden: 'Director del CEFERESO', regional_cmd1: 'Coordinador de centros federales', regional_cmd2: 'Titular de la Unidad de Centros Federales', regional_cmd3: 'Jefe de unidad', regional: 'Comisionado del Órgano Administrativo Desconcentrado de Prevención y Readaptación Social' } },
    postal: { name: 'Correos de México', employers: ['Correos de México — Centro de Distribución'] },
    benefitsClaims: { name: 'IMSS', employers: ['IMSS — Subdelegación'] },
    caseOfficer: { name: 'Centro Nacional de Inteligencia', employers: ['CNI — Mexico City'] },
    intelligence: { name: 'CNI Analysis', employers: ['CNI — Mexico City'] },
    meteorology: { name: 'Servicio Meteorológico Nacional', employers: ['SMN — CONAGUA'] },
    regulatory: { name: 'CNBV / SAT', employers: ['Comisión Nacional Bancaria y de Valores', 'Servicio de Administración Tributaria'] },
    foreignService: { name: 'Servicio Exterior Mexicano (SRE)', employers: ['Secretaría de Relaciones Exteriores'] },
    airTrafficControl: { name: 'SENEAM', employers: ['SENEAM — Centro de Control México'] },
    nationalLab: { name: 'CINVESTAV', employers: ['CINVESTAV — Zacatenco'] },
  },
  PH: {
    gendarmerie: { name: 'Philippine Constabulary', employers: ['PC Provincial Command'], titles: { gendarme: 'Constable', corporal: 'Corporal', sergeant: 'Sergeant', adjutant: 'Master Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', major: 'Major', ltColonel: 'Lieutenant Colonel', colonel: 'Colonel', general: 'Major General' }, untilYear: 1991 },
    fbi: { name: 'National Bureau of Investigation', employers: ['NBI — Manila'], titles: { trainee: 'Agent Trainee', agent: 'Special Investigator', senior: 'Senior Agent', ssa: 'Supervising Agent', asac: 'Assistant Regional Director', sac: 'Regional Director' } },
    dea: { name: 'Philippine Drug Enforcement Agency', employers: ['PDEA — Regional Office'] },
    usss: { name: 'Presidential Security Command', employers: ['PSC — Malacañang'] },
    borderPatrol: { name: 'Bureau of Immigration', employers: ['BI — NAIA'] },
    federalPrisons: { name: 'Bureau of Corrections', employers: ['New Bilibid Prison'], titles: { trainee: 'Corrections Officer I (trainee)', officer: 'Corrections Officer I', senior: 'Corrections Officer III', caseManager: 'Reformation Officer', sis: 'Intelligence Officer', lieutenant: 'Senior Inspector', captain: 'Chief Inspector', associateWarden: 'Assistant Superintendent', warden: 'Superintendent (Prison and Penal Farm)', regional_cmd1: 'Director of Operations', regional_cmd2: 'Deputy Director General', regional_cmd3: 'Deputy Director General for Operations', regional: 'Director General, Bureau of Corrections' } },
    postal: { name: 'PHLPost', employers: ['PHLPost — Manila Central'] },
    benefitsClaims: { name: 'SSS / GSIS', employers: ['Social Security System — Branch'] },
    caseOfficer: { name: 'National Intelligence Coordinating Agency', employers: ['NICA — Quezon City'] },
    meteorology: { name: 'PAGASA', employers: ['PAGASA — Quezon City'] },
    regulatory: { name: 'Bangko Sentral / SEC', employers: ['Bangko Sentral ng Pilipinas', 'Securities and Exchange Commission'] },
    foreignService: { name: 'Department of Foreign Affairs', employers: ['DFA — Pasay'] },
    airTrafficControl: { name: 'CAAP Air Traffic Service', employers: ['CAAP — Manila ACC'] },
    parkService: { name: 'DENR Protected Areas', employers: ['Puerto Princesa Underground River', 'Mount Apo Natural Park'] },
  },
  AU: {
    defenseCivilian: { name: 'Department of Defence (APS)', employers: ['Department of Defence — Russell Offices', 'Capability Acquisition and Sustainment Group', 'Estate and Infrastructure Group'], titles: { clerk: 'APS 2 Administration Officer', specialist: 'APS 4 Logistics Officer', analyst: 'APS 6 Policy Officer', senior: 'EL1 Assistant Director', contracting: 'EL1 Contracting Officer', supervisor: 'EL2 Director', chief: 'SES Band 1 First Assistant Secretary', ses: 'SES Band 2 Deputy Secretary' } },
    ministry: { name: 'Australian Public Service', employers: ['Department of the Treasury', 'Department of the Prime Minister and Cabinet', 'Department of Finance', 'Department of Social Services'], titles: {'analyst': 'APS 4 Officer', 'specialist': 'APS 6 Policy Officer', 'senior': 'Executive Level 1', 'expert': 'Executive Level 2 (Senior Adviser)', 'lead': 'Executive Level 2 (Director)', 'chief': 'Assistant Secretary', 'das': 'First Assistant Secretary', 'director': 'Deputy Secretary', 'permSec': 'Departmental Secretary'} },
    fbi: { name: 'Australian Federal Police', employers: ['AFP — Investigations', 'AFP — Counter Terrorism'], titles: { trainee: 'Recruit (AFP College)', agent: 'Federal Agent', senior: 'Senior Federal Agent', ssa: 'Detective Sergeant', asac: 'Superintendent', sac: 'Commander' } },
    usss: { name: 'AFP Protection', employers: ['AFP — Protection Operations'] },
    borderPatrol: { name: 'Australian Border Force', employers: ['ABF — Sydney Airport', 'ABF — Maritime Border Command'], titles: { trainee: 'Border Force Recruit', agent: 'Border Force Officer', senior: 'Senior Border Force Officer', bortac: 'Border Force Officer (Marine Unit)', supervisory: 'Border Force Supervisor', watch: 'Inspector', pail: 'Superintendent', chiefPatrol_cmd1: 'Commander', chiefPatrol_cmd2: 'Assistant Commissioner', chiefPatrol_cmd3: 'Deputy Commissioner', chiefPatrol: 'ABF Commissioner' } },
    tsa: { name: 'Aviation Security Screening', employers: ['Sydney Airport Security'] },
    postal: { name: 'Australia Post', employers: ['Australia Post — Delivery Centre'] },
    benefitsClaims: { name: 'Services Australia (Centrelink)', employers: ['Centrelink Service Centre'] },
    caseOfficer: { name: 'Australian Secret Intelligence Service (ASIS)', employers: ['ASIS — Canberra'] },
    sigint: { name: 'Australian Signals Directorate', employers: ['ASD — Canberra'] },
    intelligence: { name: 'ASIO', employers: ['ASIO — Ben Chifley Building'] },
    meteorology: { name: 'Bureau of Meteorology', employers: ['Bureau of Meteorology — Melbourne'] },
    regulatory: { name: 'Financial Regulation (ASIC · APRA · ATO)', employers: ['ASIC', 'APRA', 'Australian Taxation Office'] },
    foreignService: { name: 'Department of Foreign Affairs and Trade', employers: ['DFAT — R. G. Casey Building'] },
    parkService: { name: 'Parks Australia Ranger', employers: ['Kakadu National Park', 'Uluru-Kata Tjuta National Park'] },
    airTrafficControl: { name: 'Airservices Australia ATC', employers: ['Airservices — Melbourne Centre'] },
    nationalLab: { name: 'CSIRO', employers: ['CSIRO — Black Mountain'] },
    oig: { name: 'Australian National Audit Office', employers: ['ANAO'] },
  },
  FR: {
    defenseCivilian: { name: 'Agents civils des armées', employers: ['Ministère des Armées — Balard', 'Direction générale de l\'armement', 'Service du commissariat des armées'], titles: { clerk: 'Adjoint administratif', specialist: 'Secrétaire administratif', analyst: 'Attaché d\'administration', senior: 'Attaché principal', contracting: 'Acheteur public', supervisor: 'Directeur adjoint', chief: 'Sous-directeur', ses: 'Directeur d\'administration centrale' } },
    ministry: { name: "Fonction publique d'État (administration centrale)", employers: ["Ministère de l'Économie et des Finances", "Ministère de l'Intérieur", "Ministère de l'Éducation nationale", 'Ministère du Travail'], titles: {'analyst': 'Secrétaire administratif', 'specialist': "Attaché d'administration", 'senior': 'Attaché principal', 'expert': 'Conseiller technique', 'lead': 'Administrateur civil', 'chief': 'Sous-directeur', 'das': 'Chef de service', 'director': "Directeur d'administration centrale", 'permSec': 'Secrétaire général du ministère'} },
    gendarmerie: { name: 'Gendarmerie nationale', employers: ['Groupement de gendarmerie départementale', 'Garde républicaine'], titles: { gendarme: 'Gendarme', corporal: 'Brigadier-chef', sergeant: 'Maréchal des logis-chef', adjutant: 'Adjudant-chef', lieutenant: 'Lieutenant', captain: 'Capitaine', major: "Chef d'escadron", ltColonel: 'Lieutenant-colonel', colonel: 'Colonel', general: "Général d'armée" } },
    fbi: { name: 'Police judiciaire (DNPJ)', employers: ['Office central de lutte contre le crime organisé', 'Brigade criminelle, Paris'], titles: { trainee: 'Élève gardien de la paix', agent: 'Gardien de la paix', senior: 'Brigadier', ssa: 'Lieutenant de police', asac: 'Commandant de police', sac: 'Commissaire divisionnaire' } },
    dea: { name: 'Office anti-stupéfiants (OFAST)', employers: ['OFAST — Nanterre'] },
    usms: { name: 'Gendarmerie nationale', employers: ['Gendarmerie — brigade territoriale', 'GIGN — Satory'], titles: { trainee: 'Élève gendarme', agent: 'Gendarme', senior: 'Maréchal des logis-chef', ssa: 'Adjudant', asac: 'Capitaine', sac: 'Colonel' } },
    borderPatrol: { name: 'Police aux frontières / Douane', employers: ['PAF — Roissy-Charles-de-Gaulle', 'Douane — Calais'], titles: { trainee: 'Élève gardien de la paix', agent: 'Gardien de la paix', senior: 'Brigadier', bortac: 'Gardien de la paix (unité d\'intervention)', supervisory: 'Brigadier-chef', watch: 'Capitaine de police', pail: 'Commandant de police', chiefPatrol_cmd1: 'Commissaire de police', chiefPatrol_cmd2: 'Commissaire divisionnaire', chiefPatrol_cmd3: 'Directeur zonal de la PAF', chiefPatrol: 'Directeur central de la Police aux frontières' } },
    federalPrisons: { name: 'Administration pénitentiaire', employers: ['Centre pénitentiaire de Fresnes', 'Maison centrale de Clairvaux'], titles: { trainee: 'Élève surveillant', officer: 'Surveillant pénitentiaire', senior: 'Surveillant brigadier', caseManager: "Conseiller pénitentiaire d'insertion et de probation", sis: 'Agent du renseignement pénitentiaire', lieutenant: 'Premier surveillant', captain: 'Lieutenant pénitentiaire', associateWarden: 'Directeur adjoint des services pénitentiaires', warden: "Chef d'établissement", regional_cmd1: 'Directeur interrégional adjoint', regional_cmd2: 'Directeur interrégional des services pénitentiaires', regional_cmd3: "Directeur adjoint de l'administration pénitentiaire", regional: "Directeur de l'administration pénitentiaire" } },
    postal: { name: 'La Poste', employers: ['La Poste — plateforme de distribution'] },
    benefitsClaims: { name: 'CAF / CNAV', employers: ['Caisse d\'allocations familiales', 'Assurance retraite'] },
    caseOfficer: { name: 'DGSE', employers: ['DGSE — boulevard Mortier'] },
    sigint: { name: 'DGSE Direction technique', employers: ['DGSE — Direction technique'] },
    intelligence: { name: 'DGSI', employers: ['DGSI — Levallois-Perret'] },
    meteorology: { name: 'Météo-France', employers: ['Météo-France — Toulouse'] },
    regulatory: { name: 'Financial Regulation (AMF · ACPR · DGFiP)', employers: ['Autorité des marchés financiers', 'ACPR', 'DGFiP'] },
    foreignService: { name: 'Ministère de l\'Europe et des Affaires étrangères', employers: ['Quai d\'Orsay'] },
    parkService: { name: 'Office français de la biodiversité', employers: ['Parc national des Écrins', 'Parc national des Calanques'] },
    airTrafficControl: { name: 'DSNA air traffic control', employers: ['CRNA Est — Reims', 'CRNA Paris — Athis-Mons'] },
    nationalLab: { name: 'CNRS / CEA', employers: ['CNRS', 'CEA Saclay'] },
    oig: { name: 'Cour des comptes', employers: ['Cour des comptes'] },
  },
  IN: {
    ministry: { name: 'Indian Administrative Service', employers: ['Ministry of Finance', 'Ministry of Home Affairs', 'State Government Secretariat', 'District Administration'], titles: {'analyst': 'Assistant Collector (Probationer)', 'specialist': 'Sub-Divisional Magistrate', 'senior': 'Collector and District Magistrate', 'expert': 'Director, Government of India', 'lead': 'Special Secretary (State)', 'chief': 'Joint Secretary', 'das': 'Additional Secretary', 'director': 'Secretary to the Government of India', 'permSec': 'Cabinet Secretary'} },
    gendarmerie: { name: 'Central Reserve Police Force', employers: ['CRPF Battalion', 'CRPF Group Centre'], titles: { gendarme: 'Constable', corporal: 'Head Constable', sergeant: 'Assistant Sub-Inspector', adjutant: 'Sub-Inspector', lieutenant: 'Assistant Commandant', captain: 'Deputy Commandant', major: 'Second-in-Command', ltColonel: 'Commandant', colonel: 'Deputy Inspector General', general: 'Director General' } },
    fbi: { name: 'Central Bureau of Investigation', employers: ['CBI — New Delhi'], titles: { trainee: 'Sub-Inspector (trainee)', agent: 'Sub-Inspector', senior: 'Inspector', ssa: 'Deputy Superintendent', asac: 'Superintendent of Police', sac: 'Deputy Inspector General' } },
    dea: { name: 'Narcotics Control Bureau', employers: ['NCB — Zonal Unit'] },
    usms: { name: 'Central Reserve Police Force', employers: ['CRPF — Battalion'] },
    usss: { name: 'Special Protection Group', employers: ['SPG — New Delhi'] },
    borderPatrol: { name: 'Border Security Force', employers: ['BSF — Frontier HQ'], titles: { trainee: 'Constable (recruit)', agent: 'Constable', senior: 'Head Constable', bortac: 'Constable (Commando)', supervisory: 'Sub-Inspector', watch: 'Inspector', pail: 'Assistant Commandant', chiefPatrol_cmd1: 'Commandant', chiefPatrol_cmd2: 'Deputy Inspector General', chiefPatrol_cmd3: 'Inspector General', chiefPatrol: 'Director General, BSF' } },
    tsa: { name: 'CISF Aviation Security', employers: ['CISF — Delhi Airport'] },
    // Tihar's warders and superintendents, as in the state prison services (opened 1958).
    federalPrisons: { name: 'Tihar Prisons', employers: ['Tihar Jail'], titles: { trainee: 'Warder (trainee)', officer: 'Warder', senior: 'Head Warder', caseManager: 'Welfare Officer', sis: 'Prison Intelligence Officer', lieutenant: 'Assistant Superintendent', captain: 'Deputy Superintendent', associateWarden: 'Additional Superintendent', warden: 'Superintendent (Jail)', regional_cmd1: 'Deputy Inspector General (Prisons)', regional_cmd2: 'Additional Inspector General (Prisons)', regional_cmd3: 'Inspector General (Prisons)', regional: 'Director General (Prisons), Delhi' } },
    postal: { name: 'India Post', employers: ['India Post — Head Post Office'] },
    benefitsClaims: { name: 'EPFO', employers: ['EPFO — Regional Office'] },
    caseOfficer: { name: 'Research and Analysis Wing (R&AW)', employers: ['R&AW — CGO Complex'] },
    intelligence: { name: 'Intelligence Bureau', employers: ['IB — New Delhi'] },
    sigint: { name: 'National Technical Research Organisation', employers: ['NTRO — New Delhi'] },
    meteorology: { name: 'India Meteorological Department', employers: ['IMD — New Delhi'] },
    regulatory: { name: 'SEBI / RBI', employers: ['Securities and Exchange Board of India', 'Reserve Bank of India'] },
    foreignService: { name: 'Indian Foreign Service (MEA)', employers: ['Ministry of External Affairs'] },
    airTrafficControl: { name: 'Airports Authority of India ATC', employers: ['AAI — Delhi ACC'] },
    nationalLab: { name: 'ISRO & DRDO', employers: ['ISRO — Bengaluru', 'DRDO — New Delhi'] },
  },
  ES: {
    gendarmerie: { name: 'Guardia Civil', employers: ['Comandancia de la Guardia Civil', 'Puesto de la Guardia Civil'], titles: { gendarme: 'Guardia civil', corporal: 'Cabo', sergeant: 'Sargento', adjutant: 'Brigada', lieutenant: 'Teniente', captain: 'Capitán', major: 'Comandante', ltColonel: 'Teniente coronel', colonel: 'Coronel', general: 'Teniente general' } },
  },
  NL: {
    gendarmerie: { name: 'Koninklijke Marechaussee', employers: ['Brigade Koninklijke Marechaussee Schiphol', 'District Koninklijke Marechaussee'], titles: { gendarme: 'Marechaussee', corporal: 'Wachtmeester', sergeant: 'Opperwachtmeester', adjutant: 'Adjudant', lieutenant: 'Luitenant', captain: 'Kapitein', major: 'Majoor', ltColonel: 'Luitenant-kolonel', colonel: 'Kolonel', general: 'Luitenant-generaal' } },
  },
  TR: {
    gendarmerie: { name: 'Jandarma', employers: ['Jandarma Bölge Komutanlığı', 'İl Jandarma Komutanlığı'], titles: { gendarme: 'Jandarma Er', corporal: 'Onbaşı', sergeant: 'Astsubay Çavuş', adjutant: 'Astsubay Kıdemli Başçavuş', lieutenant: 'Teğmen', captain: 'Yüzbaşı', major: 'Binbaşı', ltColonel: 'Yarbay', colonel: 'Albay', general: 'Orgeneral' } },
  },
  AR: {
    gendarmerie: { name: 'Gendarmería Nacional Argentina', employers: ['Agrupación de Gendarmería'], titles: { gendarme: 'Gendarme', corporal: 'Cabo', sergeant: 'Sargento', adjutant: 'Suboficial Mayor', lieutenant: 'Teniente', captain: 'Capitán', major: 'Mayor', ltColonel: 'Comandante Principal', colonel: 'Comandante Mayor', general: 'Comandante General' } },
  },
  RU: {
    gendarmerie: { name: 'Rosgvardiya', employers: ['Rosgvardiya District Command'], titles: { gendarme: 'Ryadovoy', corporal: 'Yefreytor', sergeant: 'Serzhant', adjutant: 'Praporshchik', lieutenant: 'Leytenant', captain: 'Kapitan', major: 'Mayor', ltColonel: 'Podpolkovnik', colonel: 'Polkovnik', general: 'General armii' }, fromYear: 2016 },
  },
  PK: {
    gendarmerie: { name: 'Pakistan Rangers', employers: ['Rangers Wing (Punjab)', 'Rangers Wing (Sindh)'], titles: { gendarme: 'Sepoy', corporal: 'Lance Naik', sergeant: 'Havildar', adjutant: 'Subedar', lieutenant: 'Lieutenant', captain: 'Captain', major: 'Major', ltColonel: 'Lieutenant Colonel', colonel: 'Brigadier', general: 'Major General' } },
  },
  BR: {
    gendarmerie: { name: 'Polícia Militar', employers: ['Batalhão de Polícia Militar'], titles: { gendarme: 'Soldado', corporal: 'Cabo', sergeant: 'Sargento', adjutant: 'Subtenente', lieutenant: 'Tenente', captain: 'Capitão', major: 'Major', ltColonel: 'Tenente-coronel', colonel: 'Coronel', general: 'Coronel Comandante-Geral' } },
  },
  RO: {
    gendarmerie: { name: 'Jandarmeria Română', employers: ['Inspectoratul de Jandarmi Județean'], titles: { gendarme: 'Jandarm', corporal: 'Caporal', sergeant: 'Sergent', adjutant: 'Plutonier', lieutenant: 'Locotenent', captain: 'Căpitan', major: 'Maior', ltColonel: 'Locotenent-colonel', colonel: 'Colonel', general: 'General' } },
  },
  MA: {
    gendarmerie: { name: 'Gendarmerie Royale', employers: ['Compagnie de la Gendarmerie Royale'], titles: { gendarme: 'Gendarme', corporal: 'Brigadier', sergeant: 'Maréchal des logis', adjutant: 'Adjudant', lieutenant: 'Lieutenant', captain: 'Capitaine', major: 'Commandant', ltColonel: 'Lieutenant-colonel', colonel: 'Colonel', general: "Général de corps d'armée" } },
  },
  SN: {
    gendarmerie: { name: 'Gendarmerie nationale sénégalaise', employers: ['Légion de gendarmerie territoriale'], titles: { gendarme: 'Gendarme', corporal: 'Brigadier', sergeant: 'Maréchal des logis', adjutant: 'Adjudant', lieutenant: 'Lieutenant', captain: 'Capitaine', major: "Chef d'escadron", ltColonel: 'Lieutenant-colonel', colonel: 'Colonel', general: 'Général de division' } },
  },
  CI: {
    gendarmerie: { name: "Gendarmerie nationale de Côte d'Ivoire", employers: ['Légion de gendarmerie'], titles: { gendarme: 'Gendarme', corporal: 'Brigadier', sergeant: 'Maréchal des logis', adjutant: 'Adjudant', lieutenant: 'Lieutenant', captain: 'Capitaine', major: "Chef d'escadron", ltColonel: 'Lieutenant-colonel', colonel: 'Colonel', general: "Général de corps d'armée" } },
  },
  CN: {
    ministry: { name: 'Civil Service (State Council ministries)', employers: ['Ministry of Finance', 'National Development and Reform Commission', 'Ministry of Commerce', 'Ministry of Civil Affairs'], titles: {'analyst': 'Section Member (Keyuan)', 'specialist': 'Deputy Section Chief', 'senior': 'Section Chief (Kezhang)', 'expert': 'Researcher (Diaoyanyuan)', 'lead': 'Deputy Division Director', 'chief': 'Division Director (Chuzhang)', 'das': 'Deputy Bureau Director', 'director': 'Bureau Director (Sizhang)', 'permSec': 'Vice-Minister'} },
    gendarmerie: { name: "People's Armed Police", employers: ['PAP Provincial Corps'], titles: { gendarme: 'Private', corporal: 'Corporal', sergeant: 'Sergeant', adjutant: 'Master Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', major: 'Major', ltColonel: 'Lieutenant Colonel', colonel: 'Senior Colonel', general: 'General' } },
  },
  IL: {
    gendarmerie: { name: 'Border Police (Magav)', employers: ['Border Police District'], titles: { gendarme: 'Shoter', corporal: 'Rav-Shoter', sergeant: 'Samal', adjutant: 'Rav-Samal', lieutenant: 'Mefake', captain: 'Pakad', major: 'Sgan-Nitzav', ltColonel: 'Nitzav-Mishne', colonel: 'Tat-Nitzav', general: 'Nitzav' } },
  },
  AT: {
    gendarmerie: { name: 'Bundesgendarmerie', employers: ['Landesgendarmeriekommando'], titles: { gendarme: 'Gendarm', corporal: 'Revierinspektor', sergeant: 'Gruppeninspektor', adjutant: 'Bezirksinspektor', lieutenant: 'Leutnant', captain: 'Oberleutnant', major: 'Major', ltColonel: 'Oberstleutnant', colonel: 'Oberst', general: 'Gendarmeriegeneral' }, untilYear: 2005 },
  },
  BE: {
    gendarmerie: { name: 'Gendarmerie / Rijkswacht', employers: ['Groupe territorial de gendarmerie'], titles: { gendarme: 'Gendarme', corporal: 'Brigadier', sergeant: 'Maréchal des logis', adjutant: 'Adjudant', lieutenant: 'Lieutenant', captain: 'Capitaine', major: 'Major', ltColonel: 'Lieutenant-colonel', colonel: 'Colonel', general: 'Lieutenant-général' }, untilYear: 2001 },
  },
};
// Türkiye and Pakistan are full packs (packs/TR.js, PK.js) that carry their own agencies, the Jandarma and the Rangers included.
for (const cc of ['TR', 'PK']) delete AGENCIES[cc];
fromPacks(AGENCIES, 'AGENCIES');

/**
 * The civil services of the states that came out of the British and French empires, built on the
 * colonial administrations they inherited: District Officers and Provincial Commissioners in
 * Nairobi and Accra; sous-préfets and préfets in Dakar and Abidjan. (Countries with a service of
 * their own above keep it.)
 */
const COMMONWEALTH_SERVICE = { analyst: 'Administrative Officer', specialist: 'Senior Administrative Officer', senior: 'District Commissioner', expert: 'Senior Assistant Secretary', lead: 'Under Secretary', chief: 'Provincial Commissioner', das: 'Deputy Secretary', director: 'Permanent Secretary', permSec: 'Head of the Civil Service' };
const FRANCOPHONE_SERVICE = { analyst: 'Attaché d\'administration', specialist: 'Administrateur civil', senior: 'Sous-préfet', expert: 'Chargé de mission', lead: 'Sous-directeur', chief: 'Préfet', das: 'Directeur général', director: 'Secrétaire général du ministère', permSec: 'Secrétaire général du gouvernement' };
const COMMONWEALTH = { KE: 'Kenya', NG: 'Nigerian', GH: 'Ghana', UG: 'Uganda', TZ: 'Tanzania', ZM: 'Zambia', MW: 'Malawi', ZW: 'Zimbabwe', BW: 'Botswana', SL: 'Sierra Leone', GM: 'Gambia', MY: 'Malaysian', LK: 'Ceylon', BD: 'Bangladesh', JM: 'Jamaica', TT: 'Trinidad and Tobago', BB: 'Barbados', BS: 'Bahamas', CY: 'Cyprus', MT: 'Malta', FJ: 'Fiji', BZ: 'Belize', GY: 'Guyana', MU: 'Mauritius', SC: 'Seychelles', SD: 'Sudan', LS: 'Lesotho', SZ: 'Eswatini', NA: 'Namibia', PG: 'Papua New Guinea', MM: 'Burma' };
const FRANCOPHONE = { SN: 'sénégalaise', CI: 'ivoirienne', ML: 'malienne', BF: 'burkinabè', NE: 'nigérienne', TD: 'tchadienne', CM: 'camerounaise', GA: 'gabonaise', CG: 'congolaise', MG: 'malgache', BJ: 'béninoise', TG: 'togolaise', GN: 'guinéenne', MR: 'mauritanienne', TN: 'tunisienne', MA: 'marocaine', DZ: 'algérienne', CF: 'centrafricaine' };
for (const [cc, adj] of Object.entries(COMMONWEALTH)) {
  AGENCIES[cc] ??= {};
  AGENCIES[cc].ministry ??= { name: `${adj} Civil Service`, employers: ['Office of the President', 'Ministry of Finance', 'Ministry of Home Affairs', 'Provincial Administration', 'Ministry of Health'], titles: COMMONWEALTH_SERVICE };
}
for (const [cc, adj] of Object.entries(FRANCOPHONE)) {
  AGENCIES[cc] ??= {};
  AGENCIES[cc].ministry ??= { name: `Fonction publique ${adj}`, employers: ['Présidence de la République', 'Ministère des Finances', 'Ministère de l\'Intérieur', 'Préfecture', 'Ministère de la Santé'], titles: FRANCOPHONE_SERVICE };
}

/**
 * Plain titles for the US ladder levels a country leaves unnamed, so a foreign
 * agency never shows a US-only post (a Behavioral Analysis Unit Agent, an FS-4,
 * a Federal Air Marshal). A country's own `titles` win over these.
 */
export const NEUTRAL_TITLES = {
  ministry: { analyst: 'Administrative Officer', specialist: 'Senior Administrative Officer', senior: 'Principal Officer', expert: 'Senior Adviser', lead: 'Assistant Director', chief: 'Director', das: 'Director-General', director: 'Deputy Secretary', permSec: 'Permanent Secretary' },
  fbi: { trainee: 'Trainee Investigator', agent: 'Investigator', senior: 'Senior Investigator', bau: 'Behavioural Analyst', ssa: 'Team Leader', asac: 'Deputy Head of Investigations', sac_cmd1: 'Head of Unit', sac_cmd2: 'Deputy Director', sac_cmd3: 'Director of Operations', sac: 'Director' },
  dea: { trainee: 'Trainee Drugs Investigator', agent: 'Drugs Investigator', senior: 'Senior Drugs Investigator', undercover: 'Undercover Officer', ssa: 'Team Leader', asac: 'Deputy Head of Investigations', sac_cmd1: 'Head of Unit', sac_cmd2: 'Deputy Director', sac_cmd3: 'Director of Operations', sac: 'Director' },
  usms: { trainee: 'Trainee Officer', agent: 'Officer', senior: 'Senior Officer', fugitive: 'Fugitive Task Force Officer', ssa: 'Team Leader', asac: 'Deputy Commander', sac: 'Commander', usMarshal_cmd1: 'Head of Unit', usMarshal_cmd2: 'Deputy Director', usMarshal: 'Director-General' },
  caseOfficer: { trainee: 'Trainee Intelligence Officer', officer: 'Intelligence Officer', senior: 'Senior Intelligence Officer', dcos: 'Deputy Head of Station', cos: 'Head of Station', divisionChief_cmd1: 'Head of Unit', divisionChief_cmd2: 'Deputy Director', divisionChief_cmd3: 'Director of Operations', divisionChief: 'Head of Operations' },
  usss: { trainee: 'Trainee Protection Officer', agent: 'Protection Officer', senior: 'Senior Protection Officer', protective: 'Close Protection Officer (head of government)', ssa: 'Protection Team Leader', asac: 'Deputy Head of Protection', sac_cmd1: 'Head of Unit', sac_cmd2: 'Deputy Director', sac_cmd3: 'Director of Operations', sac: 'Head of Protection' },
  borderPatrol: { trainee: 'Trainee Border Officer', agent: 'Border Officer', senior: 'Senior Border Officer', bortac: 'Border Tactical Team Officer', supervisory: 'Border Supervisor', watch: 'Duty Manager', pail: 'Port Director', chiefPatrol_cmd1: 'Head of Unit', chiefPatrol_cmd2: 'Deputy Director', chiefPatrol_cmd3: 'Director of Operations', chiefPatrol: 'Director General' },
  tsa: { trainee: 'Trainee Screening Officer', officer: 'Screening Officer', lead: 'Lead Screening Officer', bdo: 'Behaviour Detection Officer', inspector: 'Aviation Security Inspector', airMarshal: 'Air Marshal', supervisor: 'Screening Supervisor', manager: 'Security Manager', fsd_cmd1: 'Head of Unit', fsd_cmd2: 'Deputy Director', fsd_cmd3: 'Director of Operations', fsd: 'Head of Aviation Security' },
  postal: { cca: 'Casual Postie', carrier: 'Postie', bid: 'Senior Postie (own round)', clerk: 'Counter Clerk', supervisor: 'Delivery Supervisor', postmaster: 'Delivery Office Manager', plantManager: 'Mail Centre Manager', district_cmd1: 'Head of Unit', district_cmd2: 'Deputy Director', district_cmd3: 'Director of Operations', district: 'Regional Manager' },
  benefitsClaims: { trainee: 'Trainee Case Officer', specialist: 'Case Officer', senior: 'Senior Case Officer', rater: 'Medical Assessor', alj: 'Appeals Officer', supervisor: 'Team Leader', manager: 'Office Manager', regional_cmd1: 'Head of Unit', regional_cmd2: 'Deputy Director', regional_cmd3: 'Director of Operations', regional: 'Regional Director' },
  sigint: { intern: 'Graduate Analyst', analyst: 'Signals Analyst', senior: 'Senior Signals Analyst', technicalDirector: 'Technical Director', branchChief: 'Branch Head', deputyChief: 'Deputy Head of Operations', director_cmd1: 'Head of Unit', director_cmd2: 'Deputy Director', director_cmd3: 'Director of Operations', director: 'Director-General' },
  intelligence: { analyst: 'Intelligence Analyst', senior: 'Senior Analyst', sio: 'Senior Intelligence Officer', nio: 'Head of Assessments', branchChief: 'Branch Head', divisionChief: 'Division Head', deputyDirector_cmd1: 'Head of Unit', deputyDirector_cmd2: 'Deputy Director', deputyDirector_cmd3: 'Director of Operations', deputyDirector: 'Deputy Director-General' },
  meteorology: { intern: 'Graduate Meteorologist', forecaster: 'Forecaster', senior: 'Senior Forecaster', soo: 'Science Lead', mic: 'Chief Forecaster', regional_cmd1: 'Head of Unit', regional_cmd2: 'Deputy Director', regional_cmd3: 'Director of Operations', regional: 'Director' },
  regulatory: { administrator_cmd1: 'Head of Unit', administrator_cmd2: 'Deputy Director', administrator_cmd3: 'Director of Supervision', administrator: 'Chief Executive' },
  foreignService: { fs6: 'Third Secretary', fs4: 'Second Secretary', fs3: 'First Secretary', fs2: 'Counsellor', fs1: 'Minister-Counsellor', consul: 'Consul-General', dcm: 'Deputy Head of Mission', ambassador_cmd1: 'Director', ambassador_cmd2: 'Deputy Secretary', ambassador_cmd3: 'Secretary-General', ambassador: 'Ambassador' },
  parkService: { seasonal: 'Seasonal Ranger', ranger: 'Ranger', interp: 'Senior Ranger (visitor programmes)', leRanger: 'Compliance Ranger', isb: 'Wildlife Crime Investigator', district: 'District Ranger', chief: 'Chief Ranger', superintendent_cmd1: 'Head of Unit', superintendent_cmd2: 'Deputy Director', superintendent_cmd3: 'Director of Operations', superintendent: 'Director-General' },
  airTrafficControl: { trainee: 'Trainee Air Traffic Controller', cpc: 'Air Traffic Controller', center: 'Area Controller', supervisor: 'Watch Supervisor', manager_cmd1: 'Head of Unit', manager_cmd2: 'Deputy Director', manager_cmd3: 'Director of Operations', manager: 'Chief Executive' },
  oig: { investigator: 'Fraud Investigator', specialAgent: 'Senior Fraud Investigator', aig: 'Assistant Auditor-General', ig_cmd1: 'Head of Unit', ig_cmd2: 'Deputy Director', ig_cmd3: 'Deputy Auditor-General', ig: 'Auditor-General' },
  federalPrisons: { trainee: 'Trainee Prison Officer', officer: 'Prison Officer', senior: 'Senior Prison Officer', caseManager: 'Sentence Manager', sis: 'Security Intelligence Officer', lieutenant: 'Assistant Chief Officer', captain: 'Chief Officer', associateWarden: 'Deputy Governor', warden: 'Prison Governor', regional_cmd1: 'Area Manager', regional_cmd2: 'Deputy Director', regional_cmd3: 'Director of Operations', regional: 'Director-General' },
};
export const nationalProfessionId = (countryId, templateId) => `${countryId.toLowerCase()}_${templateId}`;
