/**
 * Rungs of the modern ladders in the words of their day: [modern title, period title, until].
 * Exact titles (whole words), the earlier era first, so 1870 gets the Victorian word and 1930 the
 * interwar one. Applied to job titles (Eras.periodTitle) and to rendered pages (Eras.periodText).
 */
import { JUDGE_RUNGS } from './JudicialLadders.js';

const R = (modern, ...pairs) => pairs.map(([old, until, from]) => (from == null ? [modern, old, until] : [modern, old, until, from]));

export const PERIOD_RUNGS = [
  // The services' back-office heads: a chief clerk before the corporate-services directors of the 1990s.
  ...R('Director of Resources', ['Chief Clerk', 1990]), ...R('Executive Director, Corporate Services', ['Chief Clerk', 1990]), ...R('Head of Business Support', ['Senior Clerk', 1990]),
  ...R('Manager, Corporate Services', ['Senior Clerk', 1990]), ...R('Director of Corporate Services', ['Chief Clerk', 1990]),
  // Civilians in the police, fire and defence services (careers-civilian.js), in the words of their day.
  ...R('Community Service Officer', ['Police Clerk', 1967]),
  ...R('Senior Records Specialist', ['Chief Records Clerk', 1970]),
  ...R('Crime Analyst', ['Statistical Clerk', 1970]),
  ...R('Senior Crime Analyst', ['Chief Statistical Clerk', 1970]),
  ...R('Civilian Services Manager', ['Chief Clerk', 1970]),
  ...R('Director of Administrative Services', ['Secretary to the Police Commissioners', 1950], ['Director of Administration', 1980]),
  ...R('Evidence Technician', ['Property Clerk', 1960]),
  ...R('Crime Scene Technician', ['Identification Bureau Photographer', 1965]),
  ...R('Crime Scene Investigator', ['Identification Officer', 1975]),
  ...R('Latent Print Examiner', ['Fingerprint Examiner', 1975]),
  ...R('Senior Crime Scene Investigator', ['Senior Identification Officer', 1975]),
  ...R('Crime Scene Unit Supervisor', ['Head of the Identification Bureau', 1975]),
  ...R('Forensic Services Manager', ['Superintendent of the Identification Bureau', 1975]),
  ...R('Fire Department Administrative Assistant', ['Fire Department Clerk', 1970]),
  ...R('Fire Prevention Specialist', ['Fire Prevention Clerk', 1960]),
  ...R('Fire Plans Examiner', ['Building Plans Checker', 1960]),
  ...R('Emergency Management Planner', ['Fire Department Secretary', 1950], ['Civil Defense Planner', 1979]),
  ...R('Fire Department Administrative Manager', ['Chief Clerk of the Fire Department', 1970]),
  ...R('Supply Clerk (GS-4)', ['Clerk of the Quartermaster Department', 1949]),
  ...R('Logistics Management Specialist (GS-7)', ['Storekeeper', 1949], ['Supply Specialist (GS-7)', 1975]),
  ...R('Program Analyst (GS-11)', ['Clerk (Principal)', 1949], ['Management Analyst (GS-11)', 1975]),
  ...R('Senior Program Analyst (GS-13)', ['Chief Clerk', 1949], ['Senior Management Analyst (GS-13)', 1975]),
  ...R('Contracting Officer (GS-13)', ['Purchasing Officer', 1949]),
  ...R('Supervisory Program Manager (GS-14)', ['Assistant Chief of Division', 1949]),
  ...R('Division Chief (GS-15)', ['Chief of Division', 1949]),
  ...R('Senior Executive Service (Deputy Assistant Secretary)', ['Chief Clerk of the Department', 1947], ['Deputy Assistant Secretary (supergrade)', 1979]),
  // Exams in the names of their day.
  ...R('Pass the Federal Occupational Assessment', ['Pass the federal civil-service examination', 2010]),
  ...R('UN Young Professionals Programme exam', ['Secretariat\'s competitive examination', 2011]),
  ...R('Foreign Service Officer Test (FSOT)', ['Foreign Service Examination', 2007]),
  ...R('SAG-AFTRA Membership', ['Screen Actors Guild card', 1952], ['SAG or AFTRA card', 2012]),
  // Licences in the names of their day.
  ...R('Pharmacist License (NAPLEX + MPJE)', ['Registered Pharmaceutical Chemist', 1979]),
  ...R('Veterinary License (NAVLE)', ['Veterinary Licence', 2000]),
  ...R('Registered Architect (ARE)', ['Registered Architect', 1965]),
  ...R('State Bar License', ['Admitted to the Bar', 1950]),
  ...R('State Teaching Certificate', ['Teacher\'s Certificate', 1950]),
  ...R('Third Mate License (Unlimited Tonnage)', ['Second Mate\'s Certificate', 1970]),
  ...R('Chief Mate License', ['First Mate\'s Certificate', 1970]),
  ...R('Master (Captain) License — Unlimited', ['Master\'s Certificate', 1970]),
  ...R('Third Assistant Engineer License', ['Engineer\'s Certificate (Second Class)', 1970]),
  ...R('Chief Engineer License — Unlimited', ['Engineer\'s Certificate (First Class)', 1970]),
  ...R('Journeyman Carpenter Card', ['Union Card (Carpenters)', 1950]),
  ...R('Journeyman Ironworker Card', ['Union Card (Ironworkers)', 1950]),
  // Corporate ladders: no vice-presidents of operations before the managerial age.
  ...R('VP of Retail Operations', ['Partner in the Firm', 1900], ['Merchandise Manager', 1960]),
  ...R('Regional VP of Operations', ['General Manager', 1960]),
  ...R('VP of Operations (dental group)', ['Senior Partner', 1980]),
  ...R('VP of Operations', ['General Manager', 1960]),
  ...R('VP of Manufacturing', ['Works Manager', 1920], ['Director of Manufacturing', 1960]),
  ...R('VP of Underwriting', ['Chief Underwriter', 1960]),
  ...R('VP of Property Operations', ['Estate Manager', 1970]),
  ...R('VP of Nutrition Services', ['Chief Dietitian', 1980]),
  ...R('VP of Rehabilitation', ['Head of Physiotherapy', 1980]),
  ...R('VP of Diagnostic Services', ['Chief Radiographer', 1980]),
  ...R('VP of Clinical Operations', ['Senior Partner', 1980]),
  ...R('Insurance CEO', ['Actuary and Manager', 1900], ['General Manager of the Company', 1960]),
  // Shops.
  ...R('Senior Sales Associate', ['Senior Shop Assistant', 1980]),
  ...R('Shift Lead', ['Floorwalker', 1960]),
  ...R('District Manager', ['Branch Inspector', 1940]),
  ...R('Regional Director', ['General Manager', 1950]),
  // Kitchens: the brigade (Escoffier, the 1890s), and the cook before it.
  ...R('Prep Cook', ['Kitchen Boy', 1920], ['Kitchen Porter', 1970]),
  ...R('Line Cook', ['Under-Cook', 1920], ['Cook', 1970]),
  ...R('Chef de Partie', ['Cook', 1890]),
  ...R('Pastry Chef', ['Pastry Cook', 1900]),
  ...R('Master Chef', ['Master Cook', 1900]),
  ...R('Sous Chef', ['Second Cook', 1890]),
  ...R('Chef de Cuisine', ['Head Cook', 1890]),
  ...R('Executive Chef', ['Head Cook', 1890], ['Head Chef', 1970]),
  ...R('Culinary Director', ['Head Cook', 1890], ['Chef de Cuisine', 1980]),
  // Factories.
  ...R('Assembler', ['Factory Hand', 1940]),
  ...R('Machine Operator', ['Machine Minder', 1940]),
  ...R('Tool & Die Maker', ['Toolmaker', 1920]),
  ...R('Quality Engineer', ['Inspector', 1950]),
  ...R('Production Supervisor', ['Foreman', 1950]),
  ...R('Plant Superintendent', ['Works Superintendent', 1950]),
  ...R('Plant Manager', ['Works Manager', 1950]),
  // Undertakers.
  ...R('Funeral Attendant', ['Undertaker\'s Man', 1930]),
  ...R('Removal Technician', ['Bearer', 1960]),
  ...R('Apprentice Funeral Director', ['Undertaker\'s Apprentice', 1930]),
  ...R('Funeral Director & Embalmer', ['Undertaker', 1900]),
  ...R('Senior Funeral Director', ['Master Undertaker', 1930]),
  ...R('Funeral Home Manager', ['Funeral Parlour Manager', 1950]),
  // Insurance and offices.
  ...R('Customer Service Rep', ['Junior Clerk', 1960]),
  ...R('Real Estate Assistant', ['Land Agent\'s Clerk', 1920]),
  ...R('Luxury Property Specialist', ['Agent for Country Houses', 1960]),
  ...R('Luxury Division Director', ['Senior Partner', 1960]),
  ...R('Top Producer', ['Senior Agent', 1970]),
  ...R('Staff Accountant', ['Junior Clerk', 1900], ['Audit Clerk', 1950]),
  ...R('Tax Specialist', ['Tax Clerk', 1950]),
  ...R('Forensic Accountant', ['Investigating Accountant', 1980]),
  ...R('Audit Manager', ['Audit Senior', 1950]),
  // Hotels.
  ...R('Front Desk Agent', ['Desk Clerk', 1960]),
  ...R('Night Auditor', ['Night Clerk', 1950]),
  ...R('Front Office Supervisor', ['Head Clerk', 1960]),
  ...R('Revenue Manager', ['Assistant Manager', 1985]),
  ...R('Director of Sales', ['Sales Manager', 1970]),
  ...R('Front Office Manager', ['Chief Clerk', 1950]),
  ...R('Director of Rooms', ['Resident Manager', 1970]),
  // Music and the stage.
  ...R('Gigging Musician', ['Jobbing Musician', 1950]),
  ...R('Music Producer', ['Recording Manager', 1960]),
  ...R('A&R Director', ['Recording Director', 1960]),
  ...R('Label President', ['Record Company Chairman', 1960]),
  ...R('Background Actor', ['Extra', 1960]),
  ...R('Studio Chief', ['Studio Head', 1960]),
  // Medicine: house officers and honorary physicians before the residency system.
  ...R('Medical Resident', ['House Surgeon', 1920]),
  ...R('Chief Resident', ['Senior House Surgeon', 1920]),
  ...R('Clinical Fellow', ['Assistant Physician', 1920]),
  ...R('Attending Physician', ['Physician', 1920]),
  ...R('Senior Attending', ['Senior Physician', 1920]),
  ...R('Renowned Specialist', ['Consulting Physician', 1920]),
  ...R('Vice Chair of Medicine', ['Senior Physician to the Hospital', 1950]),
  ...R('Chief of Medicine', ['Physician-in-Chief', 1950]),
  ...R('Chief Medical Officer', ['Medical Superintendent', 1960]),
  // Nursing: probationers, sisters and matrons.
  ...R('Certified Nursing Assistant', ['Probationer Nurse', 1940], ['Nursing Auxiliary', 1987]),
  ...R('Senior Staff Nurse', ['Staff Nurse', 1920]),
  ...R('ICU Nurse', ['Ward Sister', 1955]),
  ...R('Flight Nurse', ['Private Nurse', 1935]),
  ...R('Clinical Nurse Specialist', ['Senior Sister', 1960]),
  ...R('Nurse Practitioner', ['District Nurse', 1965]),
  ...R('Charge Nurse', ['Sister', 1950]),
  ...R('Nurse Manager', ['Assistant Matron', 1960]),
  ...R('Director of Nursing', ['Matron', 1970]),
  ...R('Chief Nursing Officer', ['Lady Superintendent', 1900], ['Chief Matron', 1970]),
  // Chemists and druggists.
  ...R('Pharmacy Intern', ['Chemist\'s Apprentice', 1950]),
  ...R('Staff Pharmacist', ['Dispensing Chemist', 1950]),
  ...R('Senior Pharmacist', ['Senior Dispensing Chemist', 1950]),
  ...R('Clinical Pharmacist Specialist', ['Hospital Chemist', 1970]),
  ...R('Lead Clinical Pharmacy Specialist', ['Chief Hospital Chemist', 1970]),
  ...R('Pharmacist in Charge', ['Proprietor Chemist', 1950]),
  ...R('District Pharmacy Manager', ['Branch Manager', 1950]),
  ...R('Chief Pharmacy Officer', ['Chief Pharmacist', 1980]),
  // Schools: pupil-teachers, head teachers and inspectors.
  ...R('Substitute Teacher', ['Pupil-Teacher', 1900], ['Supply Teacher', 1950]),
  ...R('Supply Teacher', ['Pupil-Teacher', 1900]),
  ...R('Senior Teacher', ['Head Assistant', 1920]),
  ...R('Instructional Coach', ['Senior Master', 1970]),
  ...R('Curriculum Specialist', ['Assistant Inspector', 1960]),
  ...R('District Director of Curriculum', ['School Inspector', 1960]),
  ...R('Network Superintendent', ['District Superintendent', 2000]),
  ...R('Chief Academic Officer', ['Deputy Superintendent', 1995]),
  ...R('Director of Children\'s Services', ['Chief Education Officer', 2004]),
  // Farms: bailiffs and stewards before agronomists.
  ...R('Equipment Operator / Ranch Hand', ['Ploughman / Ranch Hand', 1920]),
  ...R('Senior Agronomist', ['Land Steward', 1920]),
  ...R('Agronomist', ['Bailiff', 1920]),
  ...R('Director of Farm Operations', ['Land Agent', 1950]),
  // Libraries, surveys, the trades.
  ...R('Library Page', ['Library Boy', 1950]),
  ...R('Archivist & Special Collections Librarian', ['Keeper of Manuscripts', 1950]),
  ...R('Branch Manager', ['Branch Librarian', 1970]),
  ...R('Construction Project Manager', ['Clerk of Works', 1960]),
  ...R('Construction Superintendent', ['Master Builder', 1920]),
  ...R('Senior Estimator', ['Estimator', 1960]),
  ...R('Owner / President', ['Master Electrician and Contractor', 1960]),
  ...R('Senior Surveyor (GIS / Geodesy)', ['Senior Surveyor', 1990]),
  ...R('Professional Land Surveyor', ['Land Surveyor', 1940]),
  // Engineers: numbered grades are a post-war civil-service habit.
  ...R('Engineer I', ['Assistant Engineer', 1950]), ...R('Engineer II', ['Engineer', 1950]), ...R('Engineer III', ['Senior Engineer', 1950]),
  ...R('Mechanical Engineer I', ['Pupil Engineer', 1950]), ...R('Mechanical Engineer II', ['Assistant Engineer', 1950]),
  ...R('Electrical Engineer I', ['Pupil Engineer', 1950]), ...R('Electrical Engineer II', ['Assistant Engineer', 1950]),
  ...R('Structural Engineer I', ['Pupil Engineer', 1950]), ...R('Structural Engineer II', ['Assistant Engineer', 1950]),
  ...R('Process Engineer I', ['Works Chemist', 1950]), ...R('Process Engineer II', ['Assistant Works Chemist', 1950]),
  ...R('Engineering Fellow', ['Consulting Engineer', 1960]),
  ...R('Principal-in-Charge', ['Engineer-in-Chief', 1960]),
  // Law offices: articled clerks and managing clerks.
  ...R('Law Clerk', ['Articled Clerk', 1920]),
  ...R('Mid-Level Associate', ['Associate', 1960]),
  ...R('Of Counsel', ['Counsel', 1950]),
  ...R('Practice Group Chair', ['Senior Partner', 1970]),
  ...R('Legal Assistant', ['Copying Clerk', 1920]),
  ...R('Paralegal II', ['Senior Clerk', 1970]), ...R('Senior Paralegal', ['Managing Clerk', 1970]), ...R('Paralegal', ['Law Clerk', 1970]),
  ...R('Litigation Support Specialist', ['Litigation Clerk', 1985]), ...R('Trial Support Lead', ['Chief Clerk', 1985]),
  ...R('Paralegal Manager', ['Office Manager', 1975]), ...R('Senior Paralegal Manager', ['Office Manager', 1975]),
  ...R('Director of Legal Operations', ['Practice Manager', 2000]),
  // Uniformed and public posts of the day.
  ...R('Bus Operator Trainee', ['Horsecar Driver\'s Boy', 1900], ['Learner Driver', 1950]),
  ...R('Senior Bus Operator', ['Senior Driver', 1950]),
  ...R('Bus Operator', ['Horsecar Driver', 1900], ['Tram Driver', 1930]),
  ...R('Train Operator (Subway / Light Rail)', ['Motorman', 1960]),
  ...R('Rail Traffic Controller', ['Dispatcher', 1960]),
  ...R('Street Supervisor', ['Inspector', 1960]),
  ...R('City Carrier Assistant', ['Auxiliary Letter Carrier', 1970]),
  ...R('Senior Carrier (Bid Route)', ['Senior Letter Carrier', 1975]),
  ...R('Window & Distribution Clerk', ['Post Office Clerk', 1970]),
  ...R('Supervisor, Customer Service', ['Superintendent of Mails', 1970]),
  ...R('Processing Plant Manager', ['Superintendent of the Sorting Office', 1970]),
  ...R('Code Enforcement Officer', ['Inspector of Nuisances', 1920], ['Sanitary Inspector', 1960]),
  ...R('Plans Examiner', ['Building Surveyor', 1960]),
  ...R('Environmental Health Specialist (Health Inspector)', ['Inspector of Nuisances', 1900], ['Sanitary Inspector', 1960]),
  ...R('Epidemiologist', ['Assistant Medical Officer of Health', 1950]),
  ...R('Director of Public Health', ['Medical Officer of Health', 1970]),
  ...R('Operator in Training', ['Waterworks Labourer', 1940]),
  ...R('Water Treatment Operator', ['Waterworks Attendant', 1940]),
  ...R('Water Quality Lab Analyst', ['Water Analyst', 1960]),
  ...R('Director of Water Utilities', ['Water Engineer', 1960]),
  ...R('Forestry Technician', ['Woodman', 1930]),
  ...R('Fire Management Officer', ['Fire Warden', 1960]),
  ...R('Probation Officer Trainee', ['Police Court Missionary', 1910]),
  ...R('Trainee Probation Officer (PQiP)', ['Police Court Missionary', 1910], ['Trainee Probation Officer', 2010]),
  ...R('Probation Officer (MAPPA)', ['Senior Probation Officer', 2001]),
  ...R('Head of Probation Delivery Unit', ['Principal Probation Officer', 2010]),
  ...R('Records Clerk', ['Copying Clerk', 1920]),
  ...R('Budget Analyst', ['Accounts Clerk', 1950]), ...R('Senior Budget Analyst', ['Chief Accounts Clerk', 1950]),
  ...R('Finance Director', ['City Treasurer', 1970]),
  ...R('Court Staff Attorney', ['Clerk to the Justices', 1960]),
  ...R('Court Administrator', ['Chief Clerk of the Court', 1970]), ...R('Deputy State Court Administrator', ['Deputy Clerk of the Supreme Court', 1970]), ...R('State Court Administrator', ['Clerk of the Supreme Court', 1970]),
  ...R('Official Court Reporter', ['Court Stenographer', 1940]),
  ...R('Revenue Agent', ['Tax Collector', 1920]), ...R('Tax Auditor', ['Tax Assessor', 1940]),
  ...R('Tax Fraud Investigator', ['Revenue Inspector', 1950]), ...R('Senior Tax Policy Specialist', ['Senior Revenue Clerk', 1970]),
  ...R('Meteorologist Intern', ['Assistant Observer', 1950]), ...R('Graduate Meteorologist', ['Assistant Observer', 1950]),
  ...R('Science and Operations Officer', ['Chief Observer', 1980]), ...R('Meteorologist in Charge', ['Official in Charge', 1980]),
  ...R('Trainee Prison Officer', ['Assistant Warder', 1919]),
  ...R('Prison Officer', ['Warder', 1919]),
  ...R('Editor-in-Chief', ['Editor', 1930]),
  ...R('Columnist / Anchor', ['Leader Writer', 1950]),
  ...R('Sales Director', ['Sales Manager', 1950]),
  ...R('Dairy Director', ['Dairy Proprietor', 1950]),
  ...R('Dietetic Technician', ['Diet Cook', 1960]),
  ...R('Veterinary Technician', ['Veterinary Assistant', 1970]), ...R('Credentialed Veterinary Technician', ['Senior Veterinary Assistant', 1975]),
  ...R('Chief of Staff (specialty hospital)', ['Senior Partner', 1980]), ...R('Board-Certified Veterinary Specialist', ['Veterinary Specialist', 1980]),
  ...R('Chief Veterinary Officer (practice group)', ['Principal', 1990]), ...R('Regional Medical Director', ['Senior Partner', 1990]),
  ...R('Dental Specialist (Orthodontics / Oral Surgery)', ['Dental Surgeon', 1920]), ...R('Chief of Oral & Maxillofacial Surgery', ['Senior Dental Surgeon', 1950]),
  ...R('Associate Dentist', ['Assistant Dentist', 1950]),
];

/** Country ladders of their day: the British civil service's divisions before the 1920 reorganisation. */
export const COUNTRY_RUNGS = {
  GB: [
    // No police community support officers before 2002: traffic wardens (from 1960), and before them, the police clerk.
    ...R('Police Community Support Officer', ['Police Clerk', 1960], ['Traffic Warden', 2002]),
    ...R('Intelligence Analyst', ['Collator', 1990]),
    ...R('Scenes of Crime Officer', ['Police Photographer', 1960]),
    ...R('Administrative Officer', ['Boy Clerk', 1920]),
    ...R('Executive Officer', ['Junior Clerk', 1876], ['Second Division Clerk', 1920]),
    ...R('Higher Executive Officer', ['Senior Clerk', 1876], ['Second Division Clerk (Higher Grade)', 1920]),
    ...R('Senior Executive Officer', ['Staff Clerk', 1920]),
    ...R('Senior Principal', ['First Class Clerk', 1920]),
    ...R('Director General', ['Assistant Under-Secretary', 1940]),
    ...R('Permanent Secretary', ['Permanent Under-Secretary', 1920]),
    ...R('Admitted to the Bar', ['Called to the Bar', 1950]), ...R('State Bar License', ['Called to the Bar', 9999]),
    ...R('Teacher\'s Certificate', ['Certificated Teacher', 1950]), ...R('State Teaching Certificate', ['Qualified Teacher Status', 9999]),
    ...R('Certified Public Accountant (CPA)', ['Chartered Accountant (ACA)', 9999]),
    ...R('Foreign Service Officer Test (FSOT)', ['Diplomatic Service examination', 9999]),
    ...R('SAG-AFTRA Membership', ['Equity card', 9999]),
    // No maritime academies: the cadet training ships (HMS Conway, HMS Worcester) until the colleges of the 1960s.
    ...R('Maritime Academy (B.S. + license track)', ['Cadetship in a Nautical Training Ship', 1970]),
    ...R('Maritime Academy Faculty & Staff', ['Nautical Training Ships', 1970]),
    ...R('Licensed Instructor', ['Seamanship Instructor', 1970]),
  ],
};

/** Rungs whose old name depends on the line of work (a coal "Area General Manager" was a colliery agent). */
export const PROFESSION_RUNGS = {
  coalMining: [...R('Area General Manager', ['Colliery Agent', 1947]), ...R('Colliery Manager', ['Certificated Manager', 1872])],
  // The traffic grades in the words of their day (approximation: Britain's dates, applied everywhere the career is found).
  railwayStations: [...R('Junior Station Assistant', ['Lad Porter', 1985]), ...R('Station Assistant', ['Porter', 1985]), ...R('Senior Station Assistant', ['Leading Porter', 1985]), ...R('Signaller', ['Signalman', 2003]), ...R('Senior Signaller', ['Class 1 Signalman', 2003]), ...R('Station Supervisor', ['Station Foreman', 1985]), ...R('Station Manager', ['Stationmaster', 1975]), ...R('Area Station Manager', ['Stationmaster of a Principal Station', 1975]), ...R('Route Operations Director', ['District Traffic Superintendent', 1990]), ...R('Operations Director', ['Superintendent of the Line', 1990])],
  hospitality: R('Area General Manager', ['District Manager', 1970]),
  postal: [
    ...R('Senior Plant Manager', ['Postal Inspector', 1971]), ...R('Area Manager', ['Division Superintendent of Mails', 1971]),
    ...R('Area Vice President', ['Chief Post Office Inspector', 1971]), ...R('District Manager', ['Assistant Postmaster General', 1971]),
  ],
  maritimeFaculty: R('Professor of Marine Transportation', ['Instructor in Seamanship', 1950]),
  // The Foreign Service's grades in the titles: classes 1–8 (Rogers Act, 1924), FSO-1 to FSO-8 (1946), FS and FE (1980).
  foreignService: [
    ...R('Foreign Service Officer (FS-6)', ['Foreign Service Officer, Class 8', 1946], ['Foreign Service Officer (FSO-7)', 1980]),
    ...R('Second Secretary (FS-4)', ['Second Secretary (Class 6)', 1946], ['Second Secretary (FSO-5)', 1980]),
    ...R('First Secretary (FS-3)', ['First Secretary (Class 4)', 1946], ['First Secretary (FSO-4)', 1980]),
    ...R('Political Counselor (FS-2)', ['Counselor of Embassy (Class 3)', 1946], ['Political Counselor (FSO-3)', 1980]),
    ...R('Counselor (FS-1)', ['Counselor of Embassy (Class 2)', 1946], ['Counselor (FSO-2)', 1980]),
    ...R('Minister-Counselor (FE-MC)', ['Foreign Service Officer, Class 1', 1946], ['Foreign Service Officer (FSO-1)', 1980]),
  ],
  // The European civil service's A grades (A8 at entry to A1 for directors-general) until the 2004 reform.
  euInstitutions: [
    ...R('Administrator (AD5)', ['Administrator (A8)', 2004]), ...R('Administrator (AD7)', ['Administrator (A7)', 2004]), ...R('Administrator (AD8)', ['Principal Administrator (A6)', 2004]),
    ...R('Policy Officer (AD9)', ['Principal Administrator (A5)', 2004]), ...R('Principal Administrator (AD11)', ['Principal Administrator (A4)', 2004]), ...R('Adviser (AD13)', ['Adviser (A3)', 2004]),
    ...R('Head of Unit (AD9–AD12)', ['Head of Unit (A4–A3)', 2004]), ...R('Director (AD14)', ['Director (A2)', 2004]), ...R('Director-General (AD15–AD16)', ['Director-General (A1)', 2004]),
  ],
  // A central bank before its economists (the Bank of England's first economic adviser came in 1926): clerks, cashiers and inspectors.
  centralBank: [
    ...R('Research Assistant', ['Junior Clerk', 1920]), ...R('Bank Examiner', ['Inspector of Branches', 1920]), ...R('Economist', ['Senior Clerk', 1920]),
    ...R('Senior Economist', ['Principal Clerk', 1920]), ...R('Principal Economist', ['Chief Clerk', 1920]), ...R('Adviser to the Board', ['Adviser to the Governors', 1926]),
    ...R('Section Chief', ['Head of Office', 1920]), ...R('Assistant Director', ['Deputy Chief Cashier', 1920]), ...R('Division Director', ['Chief Accountant', 1920]), ...R('Executive Director', ['Chief Cashier', 1920]),
  ],
  // U.S. Customs: inspectors until CBP (2003); the collectors of customs ran the ports until 1966.
  customs: [
    ...R('CBP Officer Trainee', ['Customs Inspector Trainee', 2003]), ...R('CBP Officer', ['Customs Inspector', 2003]), ...R('Senior CBP Officer', ['Senior Customs Inspector', 2003]),
    ...R('CBP Agriculture Specialist', ['Plant Quarantine Inspector (USDA)', 2003]), ...R('Supervisory CBP Officer', ['Supervisory Customs Inspector', 2003]),
    ...R('Chief CBP Officer', ['Chief Inspector', 2003]), ...R('Assistant Port Director', ['Deputy Collector of Customs', 1966]),
    ...R('Port Director', ['Collector of Customs', 1966]), ...R('Director of Field Operations', ['Collector of Customs (Port of New York)', 1966], ['Regional Commissioner of Customs', 2003]),
    ...R('Import Specialist', ['Customs Appraiser', 1970]),
  ],
  // The immigration service: immigrant inspectors, then the INS's inspectors and examiners; asylum officers from 1991.
  immigration: [
    ...R('Immigration Services Officer Trainee', ['Immigrant Inspector Trainee', 1940], ['Immigration Inspector Trainee', 2003]),
    ...R('Immigration Services Officer', ['Immigrant Inspector', 1940], ['Immigration Inspector', 2003]),
    ...R('Senior Immigration Services Officer', ['Senior Immigrant Inspector', 1940], ['Senior Immigration Inspector', 2003]),
    ...R('Asylum Officer', ['Board of Special Inquiry Member', 1952], ['Immigration Examiner', 1991]),
    ...R('Adjudications Officer', ['Naturalization Examiner', 2003]),
    ...R('Supervisory Immigration Services Officer', ['Chief Inspector', 2003]),
    ...R('Field Office Director', ['Officer in Charge', 2003]),
    ...R('District Director', ['Commissioner of Immigration (station)', 1933]),
  ],
  // Playgrounds and parks before "recreation": park keepers and playground directors.
  parksRecreation: [
    ...R('Recreation Aide', ['Playground Assistant', 1945]), ...R('Recreation Leader', ['Playground Director', 1945]), ...R('Park Ranger', ['Park Keeper', 1950]),
    ...R('Recreation Specialist', ['Playground Supervisor', 1945]), ...R('Commissioner of Parks and Recreation', ['Commissioner of Parks', 1945]),
    ...R('Deputy Commissioner of Parks', ['Chief Engineer of Parks', 1920]),
  ],
};

/* Countries' own qualifications and exams for what the ladders name in American terms (every year). */
const A = (pairs) => pairs.map(([modern, local]) => [modern, local, 9999]);
const EXAMS = (state, municipal, federal, safety) => [['Pass the State Civil Service Exam', state], ['Pass the Municipal Civil Service Exam', municipal], ['Pass the Federal Occupational Assessment', federal], ['Pass the federal civil-service examination', federal], ['Pass the Public Safety Entrance Exam', safety]];
const LOCAL = {
  FR: [['State Bar License', 'Avocat inscrit au barreau (CAPA)'], ['Admitted to the Bar', 'Avocat inscrit au barreau'], ['State Teaching Certificate', 'CAPES (professeur certifié)'], ['Teacher\'s Certificate', 'Brevet supérieur (instituteur)'],
    ['Certified Public Accountant (CPA)', 'Expert-comptable (DEC)'], ['Medical License (MD)', 'Inscription à l\'Ordre des médecins'], ['Registered Nurse (RN)', 'Diplôme d\'État d\'infirmier'],
    ['Pharmacist License (NAPLEX + MPJE)', 'Diplôme d\'État de pharmacien'], ['Registered Pharmaceutical Chemist', 'Pharmacien diplômé'], ['Dental License (DDS/DMD)', 'Diplôme de chirurgien-dentiste'], ['Veterinary License (NAVLE)', 'Diplôme de docteur vétérinaire'], ['Veterinary Licence', 'Diplôme de vétérinaire'],
    ['Professional Engineer (PE)', 'Diplôme d\'ingénieur (CTI)'], ['Registered Architect (ARE)', 'Architecte DPLG (Ordre des architectes)'], ['Registered Architect', 'Architecte DPLG'], ['Real Estate Salesperson License', 'Carte professionnelle (loi Hoguet)'],
    ...EXAMS('Pass the concours (fonction publique d\'État)', 'Pass the concours (fonction publique territoriale)', 'Pass the concours administratif', 'Pass the concours de gardien de la paix'),
    ['Third Mate License (Unlimited Tonnage)', 'Brevet d\'officier chef de quart'], ['Second Mate\'s Certificate', 'Brevet de lieutenant au long cours'], ['Master (Captain) License — Unlimited', 'Brevet de capitaine de première classe'], ['Master\'s Certificate', 'Brevet de capitaine au long cours'],
    ['FAA Certified Professional Controller', 'Licence de contrôleur aérien (DGAC)'], ['Airline Transport Pilot (ATP)', 'Licence de pilote de ligne (ATPL)'], ['Commercial Pilot (CPL)', 'Licence de pilote professionnel'], ['USCG Master License (Fishing Vessels)', 'Brevet de patron de pêche'],
    ['Peace Officer (POST Basic Academy)', 'École nationale de police'], ['FBI Academy (Quantico)', 'École nationale supérieure de la police'], ['Driver\'s License (Class D)', 'Permis B']],
  DE: [['State Bar License', 'Zweites Staatsexamen (Rechtsanwalt)'], ['Admitted to the Bar', 'Zulassung zur Rechtsanwaltschaft'], ['State Teaching Certificate', 'Zweites Staatsexamen (Lehramt)'], ['Teacher\'s Certificate', 'Lehrerprüfung'],
    ['Certified Public Accountant (CPA)', 'Wirtschaftsprüfer (WP-Examen)'], ['Medical License (MD)', 'Approbation als Arzt'], ['Registered Nurse (RN)', 'Staatlich geprüfte Krankenpflege'], ['Pharmacist License (NAPLEX + MPJE)', 'Approbation als Apotheker'],
    ['Registered Pharmaceutical Chemist', 'Approbierter Apotheker'], ['Dental License (DDS/DMD)', 'Approbation als Zahnarzt'], ['Veterinary License (NAVLE)', 'Approbation als Tierarzt'], ['Veterinary Licence', 'Approbation als Tierarzt'],
    ['Professional Engineer (PE)', 'Diplom-Ingenieur'], ['Registered Architect (ARE)', 'Eintragung in die Architektenliste'], ['Registered Architect', 'Eintragung in die Architektenliste'],
    ...EXAMS('Pass the Laufbahnprüfung (Landesbeamte)', 'Pass the Laufbahnprüfung (Kommunalbeamte)', 'Pass the Laufbahnprüfung (Bundesbeamte)', 'Pass the Polizei-Einstellungstest'),
    ['Journeyman Electrician License', 'Gesellenbrief (Elektriker)'], ['Master Electrician License', 'Meisterbrief (Elektrotechnik)'], ['Journeyman Plumber License', 'Gesellenbrief (Installateur)'], ['Master Plumber License', 'Meisterbrief (Installateur)'],
    ['FAA Certified Professional Controller', 'Fluglotsenlizenz (DFS)'], ['Airline Transport Pilot (ATP)', 'Verkehrspilotenlizenz (ATPL)'], ['Peace Officer (POST Basic Academy)', 'Polizeiausbildung (Landespolizeischule)'],
    ['FBI Academy (Quantico)', 'Ausbildung beim Bundeskriminalamt'], ['Driver\'s License (Class D)', 'Führerschein (Klasse B)'], ['Master (Captain) License — Unlimited', 'Kapitänspatent (AG)'], ['Master\'s Certificate', 'Kapitänspatent']],
  JP: [['State Bar License', 'Passed the national bar examination (shihō shiken)'], ['Admitted to the Bar', 'Registered as a bengoshi'], ['State Teaching Certificate', 'Teacher\'s licence (kyōin menkyo)'], ['Certified Public Accountant (CPA)', 'Certified public accountant (kōnin kaikeishi)'],
    ['Medical License (MD)', 'National medical licence (ishi menkyo)'], ['Registered Nurse (RN)', 'National nursing licence (kangoshi)'], ['Pharmacist License (NAPLEX + MPJE)', 'National pharmacist licence (yakuzaishi)'],
    ['Dental License (DDS/DMD)', 'National dental licence'], ['Veterinary License (NAVLE)', 'National veterinary licence'], ['Professional Engineer (PE)', 'Professional engineer (gijutsushi)'], ['Registered Architect (ARE)', 'First-class architect (ikkyū kenchikushi)'],
    ['Real Estate Salesperson License', 'Real estate transaction specialist (takken)'], ['Real Estate Broker License', 'Real estate brokerage licence'],
    ...EXAMS('Pass the national public service examination', 'Pass the local public service examination', 'Pass the national public service examination', 'Pass the prefectural police examination'),
    ['Peace Officer (POST Basic Academy)', 'Prefectural police academy'], ['FBI Academy (Quantico)', 'National Police Academy'], ['Driver\'s License (Class D)', 'Driving licence (ordinary)'], ['Airline Transport Pilot (ATP)', 'Airline transport pilot (JCAB)']],
  IN: [['State Bar License', 'Enrolled as an advocate (Bar Council)'], ['Admitted to the Bar', 'Enrolled as a pleader'], ['State Teaching Certificate', 'B.Ed. and teacher eligibility test'], ['Certified Public Accountant (CPA)', 'Chartered Accountant (ICAI)'],
    ['Medical License (MD)', 'Registered with the Medical Council (MBBS)'], ['Registered Nurse (RN)', 'Registered nurse (Nursing Council)'], ['Pharmacist License (NAPLEX + MPJE)', 'Registered pharmacist (Pharmacy Council)'],
    ['Professional Engineer (PE)', 'Chartered engineer (Institution of Engineers)'],
    ...EXAMS('Pass the State Public Service Commission examination', 'Pass the staff selection examination', 'Pass the UPSC civil services examination', 'Pass the police constable recruitment examination'),
    ['Peace Officer (POST Basic Academy)', 'Police Training College'], ['FBI Academy (Quantico)', 'National Police Academy (Hyderabad)'], ['Driver\'s License (Class D)', 'Driving licence (LMV)']],
  CA: [['State Bar License', 'Called to the bar (law society)'], ['State Teaching Certificate', 'Provincial teaching certificate'], ['Professional Engineer (PE)', 'Professional Engineer (P.Eng.)'],
    ...EXAMS('Pass the provincial public service examination', 'Pass the municipal selection', 'Pass the Public Service Commission examination', 'Pass the police constable selection'), ['FBI Academy (Quantico)', 'RCMP Academy (Depot, Regina)']],
  AU: [['State Bar License', 'Admitted as a legal practitioner'], ['Certified Public Accountant (CPA)', 'Chartered Accountant (CA ANZ)'], ['State Teaching Certificate', 'Teacher registration'], ['Professional Engineer (PE)', 'Chartered Professional Engineer (Engineers Australia)'],
    ...EXAMS('Pass the state public service selection', 'Pass the council selection', 'Pass the Commonwealth public service selection', 'Pass the police recruit selection'), ['Driver\'s License (Class D)', 'Driver licence (C class)'], ['FBI Academy (Quantico)', 'AFP College (Canberra)']],
  IT: [['State Bar License', 'Esame di Stato da avvocato'], ['State Teaching Certificate', 'Abilitazione all\'insegnamento'], ['Certified Public Accountant (CPA)', 'Dottore commercialista'], ['Medical License (MD)', 'Abilitazione alla professione medica'],
    ['Professional Engineer (PE)', 'Esame di Stato da ingegnere'], ['Registered Architect (ARE)', 'Esame di Stato da architetto'], ...EXAMS('Pass the concorso pubblico (regionale)', 'Pass the concorso pubblico (comunale)', 'Pass the concorso pubblico (statale)', 'Pass the concorso per la Polizia di Stato'), ['Driver\'s License (Class D)', 'Patente B']],
  ES: [['State Bar License', 'Colegiado en el Colegio de Abogados'], ['State Teaching Certificate', 'Oposiciones al cuerpo de maestros'], ['Certified Public Accountant (CPA)', 'Auditor de cuentas (ROAC)'], ['Professional Engineer (PE)', 'Ingeniero colegiado'],
    ...EXAMS('Pass the oposiciones (comunidad autónoma)', 'Pass the oposiciones (ayuntamiento)', 'Pass the oposiciones (Estado)', 'Pass the oposiciones a Policía Nacional'), ['Driver\'s License (Class D)', 'Permiso B']],
  GB: [['Medical License (MD)', 'Registered with the General Medical Council'], ['Professional Engineer (PE)', 'Chartered Engineer (CEng)'], ['Registered Architect (ARE)', 'Registered Architect (ARB)'],
    ...EXAMS('Pass the Civil Service Commission examination', 'Pass the council\'s selection', 'Pass the Civil Service Commission examination', 'Pass the police entrance examination'),
    ['Peace Officer (POST Basic Academy)', 'Police Training Centre'], ['FBI Academy (Quantico)', 'Police Staff College (Bramshill)'], ['Driver\'s License (Class D)', 'Driving licence'], ['Airline Transport Pilot (ATP)', 'Airline Transport Pilot\'s Licence (CAA)'],
    ['FAA Certified Professional Controller', 'Air traffic control licence (CAA)'], ['USCG Master License (Fishing Vessels)', 'Skipper\'s certificate (fishing)']],
};
// The Royal Hong Kong Police Force (1969–97): "Royal" for its part in the 1967 riots.
LOCAL.HK = [];
COUNTRY_RUNGS.HK = [['Hong Kong Police Force', 'Royal Hong Kong Police Force', 1997, 1969]];
LOCAL.IE = LOCAL.GB; LOCAL.NZ = LOCAL.AU; LOCAL.AT = LOCAL.DE; LOCAL.BE = LOCAL.FR;
for (const [cc, pairs] of Object.entries(LOCAL)) COUNTRY_RUNGS[cc] = [...(COUNTRY_RUNGS[cc] ?? []), ...A(pairs)];

// The bench in the words of its day (world/JudicialLadders.js), by country and nation.
for (const [cc, list] of Object.entries(JUDGE_RUNGS)) COUNTRY_RUNGS[cc] = [...(COUNTRY_RUNGS[cc] ?? []), ...list.map(([modern, old, until, from = 0, states = null]) => [modern, old, until, from, states, ['judiciary']])];

/** The legislature's own staff (careers-public.js) under each parliament's titles: the Westminster clerks, the heads elsewhere. */
const CLERKS = ['Committee Assistant', 'Assistant Clerk', 'Senior Clerk', 'Principal Clerk of Public Bills', "Speaker's Counsel", 'Deputy Principal Clerk', 'Principal Clerk', 'Clerk Assistant'];
const LEGISLATURE_STAFF = ['Legislative Research Assistant', 'Legislative Research Analyst', 'Senior Legislative Research Analyst', 'Senior Specialist in Legislation', 'Legislative Attorney', 'Legislative Section Head', 'Assistant Director of Legislative Research', 'Deputy Clerk of the Legislature'];
const westminster = (top) => [...LEGISLATURE_STAFF.map((t, i) => [t, CLERKS[i]]), ['Clerk of the Legislature', top]];
const PARLIAMENTS = {
  GB: westminster('Clerk of the House of Commons'), IE: westminster('Clerk of the Dáil'), CA: westminster('Clerk of the House of Commons'),
  AU: westminster('Clerk of the House of Representatives'), NZ: westminster('Clerk of the House of Representatives'),
  US: [['Deputy Clerk of the Legislature', 'Deputy Director'], ['Clerk of the Legislature', 'Director of the Congressional Research Service']],
  IN: [['Deputy Clerk of the Legislature', 'Additional Secretary, Lok Sabha Secretariat'], ['Clerk of the Legislature', 'Secretary-General of the Lok Sabha']],
  DE: [['Deputy Clerk of the Legislature', 'Ministerialdirektor beim Bundestag'], ['Clerk of the Legislature', 'Direktor beim Deutschen Bundestag']],
  FR: [['Deputy Clerk of the Legislature', 'Secrétaire général adjoint'], ['Clerk of the Legislature', "Secrétaire général de l'Assemblée nationale"]],
  JP: [['Deputy Clerk of the Legislature', 'Deputy Secretary-General'], ['Clerk of the Legislature', 'Secretary-General of the House of Representatives']],
};
// The elections office in Britain and Ireland: electoral services under the council's registration officer.
const ELECTORAL = [['Poll Worker', 'Poll Clerk'], ['Elections Clerk', 'Electoral Services Assistant'], ['Elections Specialist', 'Electoral Services Officer'], ['Elections Supervisor', 'Senior Electoral Services Officer'], ['Deputy Registrar of Voters', 'Deputy Electoral Registration Officer'], ['Registrar of Voters', 'Electoral Services Manager']];
PARLIAMENTS.GB.push(...ELECTORAL); PARLIAMENTS.IE.push(...ELECTORAL);
for (const [cc, pairs] of Object.entries(PARLIAMENTS)) COUNTRY_RUNGS[cc] = [...(COUNTRY_RUNGS[cc] ?? []), ...A(pairs)];

/*
 * Police and fire services by the names and ranks of their day. Rows run earliest first; a row's
 * fourth value says from when it holds (the Ordnungspolizei 1936–45, the Volkspolizei 1949–90).
 */
/** The Länder of the GDR (East Berlin aside: Berlin's police were divided). */
const EAST_LAENDER = ['DE-SN', 'DE-TH', 'DE-BB', 'DE-ST', 'DE-MV'];
const SERVICES = {
  GB: [
    // The tutor constable is a 1980s role; the force amalgamations of 1965–74; the fire services' names.
    ...R('Police Constable (Tutor)', ['Police Constable (senior)', 1985]),
    ...R('Metropolitan Police Service', ['Metropolitan Police', 1989]),
    ...R('Greater Manchester Police', ['Manchester City Police', 1968], ['Manchester and Salford Police', 1974]),
    ...R('West Midlands Police', ['Birmingham City Police', 1974]),
    ...R('South Wales Police', ['Cardiff City Police', 1969]),
    ...R('Thames Valley Police', ['Oxford City Police', 1968]),
    ...R('Northumbria Police', ['Northumberland County Constabulary', 1974]),
    ...R('North Wales Police', ['Caernarvonshire Constabulary', 1950], ['Gwynedd Constabulary', 1974]),
    ...R('North Yorkshire Police', ['West Riding Constabulary', 1974]),
    ...R('Cumbria Constabulary', ['Westmorland Constabulary', 1967], ['Cumberland, Westmorland and Carlisle Constabulary', 1974]),
    ...R('Lincolnshire Police', ['Lincoln City Police', 1967], ['Lincolnshire Constabulary', 1974]),
    ...R('Cambridgeshire Constabulary', ['Cambridge Borough Police', 1965], ['Mid-Anglia Constabulary', 1974]),
    ...R('Devon and Cornwall Police', ['Devon and Cornwall Constabulary', 2002, 1967]),
    ...R('London Fire Brigade', ['London Fire Engine Establishment', 1866], ['Metropolitan Fire Brigade', 1904]),
    ...R('Greater Manchester Fire and Rescue Service', ['Manchester Fire Brigade', 1974], ['Greater Manchester County Fire Service', 2004]),
    ...R('West Midlands Fire Service', ['Birmingham Fire Brigade', 1974]),
    ...R('South Wales Fire and Rescue Service', ['Cardiff City Fire Brigade', 1974], ['South Glamorgan Fire Service', 1996], ['South Wales Fire Service', 2004]),
    ...R('Mid and West Wales Fire and Rescue Service', ['Mid Wales Fire Brigade', 1974], ['Dyfed Fire Brigade', 1996], ['Mid and West Wales Fire Brigade', 2004]),
    ...R('North Wales Fire and Rescue Service', ['Caernarvonshire Fire Brigade', 1974], ['Gwynedd Fire Service', 1996], ['North Wales Fire Service', 2004]),
    ...R('Devon and Somerset Fire and Rescue Service', ['Devon Fire Brigade', 1987], ['Devon Fire and Rescue Service', 2007]),
    ...R('Cumbria Fire and Rescue Service', ['Westmorland Fire Brigade', 1974], ['Cumbria Fire Service', 2004]),
    ...R('North Yorkshire Fire and Rescue Service', ['West Riding Fire Brigade', 1974], ['North Yorkshire Fire Brigade', 2004]),
  ],
  // American city government before the reforms: boards of police and fire commissioners, the mayor's
  // city hall (council-manager government from 1913), the city engineer before planning departments.
  US: [
    ...R('Department of Public Safety', ['Police and Fire Departments', 1910]),
    ...R('Public Safety Commissioner', ['President of the Board of Police and Fire Commissioners', 1910]),
    ...R('Police Division', ['Police Department', 1910]), ...R('Fire Division', ['Fire Department', 1910]),
    ...R('Department of Planning & Development', ['City Engineer\'s Office', 1920]), ...R('Planning Director', ['City Engineer', 1920]),
    ...R('Code Enforcement & Inspections', ['Building Inspector\'s Office', 1950]), ...R('Building Official', ['Building Inspector', 1950]),
    ...R('City Administration', ['City Clerk\'s Office', 1913]), ...R('Assistant City Manager', ['City Clerk', 1913]), ...R('City Manager', ['Mayor', 1913]),
    ...R('Water & Sewer Utilities', ['Water Works', 1930]), ...R('Director of Water Utilities', ['Superintendent of Water Works', 1930]),
    ...R('Emergency Medical Services', ['City Ambulance Service', 1970]), ...R('Emergency Communications', ['Police and Fire Alarm Telegraph', 1930], ['Radio Dispatch', 1970]),
  ],
  IE: [...R('Garda (Tutor)', ['Garda (senior)', 1990])],
  NZ: [...R('Fire and Emergency New Zealand', ['Metropolitan Fire Board', 1976], ['New Zealand Fire Service', 2017])],
  AU: [...R('Senior Constable (Tutor)', ['Senior Constable', 1990])],
  IN: [
    ...R('Uttar Pradesh Police', ['North-Western Provinces and Oudh Police', 1902], ['United Provinces Police', 1950]),
    ...R('Maharashtra Police', ['Bombay Presidency Police', 1950], ['Bombay State Police', 1960]),
    ...R('Tamil Nadu Police', ['Madras Presidency Police', 1950], ['Madras State Police', 1969]),
    ...R('Karnataka State Police', ['Mysore State Police', 1973]),
    ...R('West Bengal Police', ['Bengal Police', 1947]),
    // The state's police was headed by an Inspector-General until the DGP posts of the 1970s–80s.
    ...R('Director General of Police', ['Inspector-General of Police', 1980]),
  ],
  DE: [
    // The Deutsche Volkspolizei (East Germany, 1949–90): army-style ranks "der VP", and the Kriminalpolizei
    // with the same ranks. Listed first, so they win over the Federal Republic's names in the East.
    ...[['Polizeimeisteranwärter', 'VP-Anwärter'], ['Polizeimeister', 'Wachtmeister der VP'], ['Polizeiobermeister', 'Oberwachtmeister der VP'],
      ['Polizeihauptmeister', 'Hauptwachtmeister der VP'], ['Polizeikommissar', 'Leutnant der VP'], ['Polizeihauptkommissar', 'Hauptmann der VP'],
      ['Polizeirat', 'Major der VP'], ['Polizeioberrat', 'Oberstleutnant der VP'], ['Leitender Polizeidirektor', 'Generalmajor der VP'], ['Polizeidirektor', 'Oberst der VP'],
      ['Polizeivizepräsident', 'Stellvertreter des Chefs der Bezirksbehörde der VP'], ['Polizeipräsident', 'Chef der Bezirksbehörde der Deutschen Volkspolizei'],
      ['Kriminaloberkommissar', 'Oberleutnant der VP (Kriminalpolizei)'], ['Kriminalhauptkommissar', 'Hauptmann der VP (Kriminalpolizei)'],
      ['Erster Kriminalhauptkommissar (Kommissariatsleiter)', 'Major der VP (Leiter des Kommissariats)'], ['Kriminalrat (Inspektionsleiter)', 'Oberstleutnant der VP (Leiter der Kriminalpolizei im Kreis)'],
      ['Kriminaldirektor (Leiter der Kriminalpolizei)', 'Oberst der VP (Leiter der Kriminalpolizei im Bezirk)'], ['Landespolizei', 'Deutsche Volkspolizei'],
    ].map(([modern, old]) => [modern, old, 1990, 1949, EAST_LAENDER]),
    // Imperial police (to 1919), the Schutzpolizei of Weimar and the Reich (to 1949), then today's ranks.
    ...R('Polizeimeisteranwärter', ['Polizeianwärter', 1919], ['Unterwachtmeister der Schutzpolizei', 1949]),
    ...R('Polizeimeister', ['Schutzmann', 1919], ['Wachtmeister der Schutzpolizei', 1949]),
    ...R('Polizeiobermeister', ['Oberschutzmann', 1919], ['Oberwachtmeister der Schutzpolizei', 1949]),
    ...R('Polizeihauptmeister', ['Polizeiwachtmeister', 1919], ['Hauptwachtmeister der Schutzpolizei', 1949]),
    ...R('Polizeikommissar', ['Polizeileutnant', 1919], ['Leutnant der Schutzpolizei', 1949]),
    ...R('Polizeihauptkommissar', ['Polizeihauptmann', 1919], ['Hauptmann der Schutzpolizei', 1949]),
    ...R('Polizeirat', ['Polizeimajor', 1919], ['Major der Schutzpolizei', 1949]),
    ...R('Polizeioberrat', ['Polizeioberstleutnant', 1919], ['Oberstleutnant der Schutzpolizei', 1949]),
    ...R('Leitender Polizeidirektor', ['Polizeioberst', 1919], ['Generalmajor der Polizei', 1949]),
    ...R('Polizeidirektor', ['Polizeioberst', 1919], ['Oberst der Schutzpolizei', 1949]),
    ...R('Kriminaloberkommissar', ['Kriminalschutzmann', 1919], ['Kriminalsekretär', 1949]),
    ...R('Kriminalhauptkommissar', ['Kriminalwachtmeister', 1919], ['Kriminalobersekretär', 1949]),
    ...R('Erster Kriminalhauptkommissar (Kommissariatsleiter)', ['Kriminalkommissar (Kommissariatsleiter)', 1949]),
    ...R('Bayerische Polizei', ['Königlich Bayerische Polizei', 1919], ['Bayerische Landespolizei', 1936], ['Ordnungspolizei (Bayern)', 1945, 1936]),
    ...R('Polizei Berlin', ['Königliches Polizeipräsidium Berlin', 1919], ['Polizeipräsidium Berlin', 1936], ['Ordnungspolizei Berlin', 1945, 1936]),
    ...R('Polizei Hamburg', ['Polizeibehörde Hamburg', 1936], ['Ordnungspolizei Hamburg', 1945, 1936]),
    ...['Baden-Württemberg', 'Bremen', 'Hessen', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Schleswig-Holstein'].flatMap((l) => R(`Polizei ${l}`, [`Polizeiverwaltung ${l}`, 1919], [`Landespolizei ${l}`, 1936], [`Ordnungspolizei (${l})`, 1945, 1936])),
    // The East German Länder: the Volkspolizei from 1949 to reunification.
    ...['Sachsen', 'Thüringen', 'Brandenburg', 'Sachsen-Anhalt', 'Mecklenburg-Vorpommern'].flatMap((l) => R(`Polizei ${l}`, [`Polizeiverwaltung ${l}`, 1919], [`Landespolizei ${l}`, 1936], [`Ordnungspolizei (${l})`, 1945, 1936], [`Deutsche Volkspolizei (${l})`, 1990, 1949])),
  ],
};
/*
 * Fire ranks by their day, scoped to the fire service (the sixth value), so a police or council text keeps its words.
 *   Britain    the 2004–06 roles (Crew, Watch, Station, Group, Area Manager; Brigade Managers) replaced
 *              Leading Fireman, Sub-Officer, Station Officer, ADO, DO, SDO and the Assistant and Chief
 *              Officers rung for rung (Eras.js renames the managers; the brigade managers here). Scotland's
 *              brigades were headed by a Firemaster until 2005. Before about 1920 the Victorian and
 *              Edwardian brigades' names. Approximation: those names are the Metropolitan Fire Brigade's
 *              (Engineer, Foreman, Superintendent, Second Officer, Chief Officer); provincial brigades,
 *              many of them police branches, varied.
 *   Australia  the state brigades' heads were Chief Officers until the commissioners of the 1990s
 *              (approximation: the date differs by state; NSW's from the 1990s).
 *   Germany    the professional brigades' own names before the Federal Republic's career grades, and the
 *              Feuerschutzpolizei's police ranks (1938–45). Approximation: city brigades' names varied.
 *   Japan      before the fire services were taken out of the police (1948), the police's fire ranks.
 */
const FIRE_ERAS = {
  GB: [
    ...R('Crew Manager', ['Engineer', 1920]), ...R('Watch Manager', ['Foreman', 1920]),
    ...R('Group Manager', ['Superintendent', 1920]), ...R('Area Manager', ['District Superintendent', 1920]),
    ...R('Assistant Chief Fire Officer', ['Principal Officer', 1920], ['Senior Divisional Officer', 2006]),
    ...R('Deputy Chief Fire Officer', ['Second Officer', 1920], ['Assistant Chief Officer', 2006]),
    ...R('Chief Fire Officer', ['Chief Officer', 1948]),
    ['Chief Fire Officer', 'Firemaster', 2005, 1948, ['GB-SCT']], ['Chief Officer', 'Firemaster', 2005, 1948, ['GB-SCT']],
  ],
  AU: [...R('Commissioner', ['Chief Officer', 1990]), ...R('Deputy Commissioner', ['Deputy Chief Officer', 1990]), ...R('Assistant Commissioner', ['Assistant Chief Officer', 1990])],
  DE: [
    ...R('Brandmeisteranwärter', ['Feuerwehranwärter', 1938], ['Anwärter der Feuerschutzpolizei', 1945, 1938]),
    ...R('Brandmeister', ['Feuerwehrmann', 1938], ['Wachtmeister der Feuerschutzpolizei', 1945, 1938]),
    ...R('Oberbrandmeister (Maschinist)', ['Oberfeuerwehrmann (Maschinist)', 1938], ['Oberwachtmeister der Feuerschutzpolizei (Maschinist)', 1945, 1938]),
    ...R('Hauptbrandmeister', ['Oberfeuerwehrmann', 1938], ['Hauptwachtmeister der Feuerschutzpolizei', 1945, 1938]),
    ...R('Brandinspektor', ['Brandmeister', 1938], ['Leutnant der Feuerschutzpolizei', 1945, 1938]),
    ...R('Brandamtmann', ['Oberbrandmeister', 1938], ['Hauptmann der Feuerschutzpolizei', 1945, 1938]),
    ...R('Brandrat', ['Brandinspektor', 1938], ['Major der Feuerschutzpolizei', 1945, 1938]),
    ...R('Brandoberrat', ['Baurat (Brandrat)', 1938], ['Oberstleutnant der Feuerschutzpolizei', 1945, 1938]),
    ...R('Branddirektor', ['Branddirektor', 1938], ['Oberst der Feuerschutzpolizei', 1945, 1938]),
    ...R('Leitender Branddirektor', ['Oberbranddirektor', 1938], ['Generalmajor der Feuerschutzpolizei', 1945, 1938]),
    ...R('Leiter der Berufsfeuerwehr', ['Leiter der Berufsfeuerwehr (Branddirektor)', 1938], ['Kommandeur der Feuerschutzpolizei', 1945, 1938]),
  ],
  // New Zealand: the fire boards (to 1976), the New Zealand Fire Service (1976–2017), then FENZ's new names.
  // Approximation: the boards' chief officers stand in for the national ranks before 1976.
  NZ: [
    ...R('District Manager', ['Superintendent', 1976], ['Area Commander', 2017]), ...R('Region Manager', ['Deputy Chief Fire Officer', 1976], ['Fire Region Commander', 2017]),
    ...R('Deputy National Commander', ['Chief Fire Officer', 1976]), ...R('National Commander', ['Chief Fire Officer (metropolitan board)', 1976]),
    ...R('Chief Executive, FENZ', ['Inspector of Fire Brigades', 1976], ['Chief Executive and National Commander, NZFS', 2017]),
  ],
  // Sweden: brandchefer until the Räddningstjänstlag of 1986, brandförmän until the crew leaders of the 2000s.
  SE: [...R('Räddningschef', ['Brandchef', 1986]), ...R('Biträdande räddningschef', ['Biträdande brandchef', 1986]), ...R('Styrkeledare', ['Brandförman', 2004])],
  // The Netherlands: the rank names before the functional names of about 2014 (approximation: the
  // municipal brigades' usual grades; the safety regions themselves date from 2010).
  NL: [
    ...R('Manschap', ['Brandwacht', 2014]), ...R('Chauffeur/pompbediende', ['Hoofdbrandwacht', 2014]), ...R('Bevelvoerder', ['Brandmeester', 2014]),
    ...R('Officier van dienst', ['Hoofdbrandmeester', 2014]), ...R('Hoofdofficier van dienst', ['Commandeur', 2014]), ...R('Sectorhoofd', ['Adjunct-commandant', 2014]),
    ...R('Clustercommandant', ['Plaatsvervangend commandant der brandweer', 2014]), ...R('Plaatsvervangend regionaal commandant', ['Commandant der brandweer', 2010]), ...R('Regionaal commandant brandweer', ['Hoofdcommandant der brandweer (grote stad)', 2010]),
  ],
  JP: [
    ...R('Shōbōshi (Firefighter)', ['Shōbōshu (Fireman)', 1948]), ...R('Shōbōfukushichō (Senior Firefighter)', ['Shōbōshu (senior fireman)', 1948]),
    ...R('Shōbōshichō (Fire Sergeant)', ['Shōbō Kogashira (fire foreman)', 1948]), ...R('Shōbōshireiho (Fire Lieutenant)', ['Shōbōshi (fire officer)', 1948]),
    ...R('Shōbōshirei (Fire Captain)', ['Shōbō Shirei (fire commander)', 1948]),
  ],
};
for (const [cc, rows] of Object.entries(FIRE_ERAS)) COUNTRY_RUNGS[cc] = [...rows.map(([modern, old, until, from = 0, states = null]) => [modern, old, until, from, states, ['fire', 'airportFire']]), ...(COUNTRY_RUNGS[cc] ?? [])];
// Rendered text has already turned "Fire and Rescue Service" into "Fire Brigade" before 2004 (Eras.js): match that too.
const withBrigade = (rows) => rows.flatMap((r) => (/Fire and Rescue Service$/.test(r[0]) ? [r, [r[0].replace(/Fire and Rescue Service$/, 'Fire Brigade'), ...r.slice(1)]] : [r]));
for (const [cc, rows] of Object.entries(SERVICES)) COUNTRY_RUNGS[cc] = [...withBrigade(rows), ...(COUNTRY_RUNGS[cc] ?? [])];

/** The refuse collectors and street cleaners (sanitation, careers-public.js) by their country's names. */
const REFUSE = {
  US: [...R('Sanitation Worker', ['Street Cleaner', 1900], ['Sanitationman', 1975]), ...R('Mechanical Broom Operator', ['Street Sweeper', 1915]), ...R('Sanitation Enforcement Agent', ['Sanitation Inspector', 1975])],
  GB: [
    ...R('Sanitation Worker', ['Scavenger', 1875], ['Dustman', 1975], ['Refuse Collector', 9999]), ...R('Sanitation Driver', ['Dust-cart Driver', 1950], ['Refuse Vehicle Driver', 9999]),
    ...R('Mechanical Broom Operator', ['Road Sweeper', 9999]), ...R('Sanitation Enforcement Agent', ['Sanitary Inspector', 1990], ['Litter Enforcement Officer', 9999]),
    ...R('Sanitation Supervisor', ['Charge Hand', 1975], ['Refuse Supervisor', 9999]), ...R('General Superintendent', ['Cleansing Foreman', 1975], ['Waste Services Team Leader', 9999]),
    ...R('District Superintendent', ['Cleansing Inspector', 1975], ['Waste Services Manager', 9999]), ...R('Borough Chief', ['Deputy Cleansing Superintendent', 1990], ['Head of Waste Operations', 9999]),
    ...R('Chief of Operations', ['Cleansing Superintendent', 1990], ['Assistant Director, Environmental Services', 9999]), ...R('Commissioner of Sanitation', ['Cleansing Superintendent', 1974], ['Director of Environmental Services', 9999]),
    ...R('Bureau Chief', ['Head of Cleansing Services', 1990], ['Head of Waste and Street Services', 9999]), ...R('Assistant Commissioner', ['Deputy Cleansing Superintendent', 1990], ['Assistant Director of Environment', 9999]),
    ...R('First Deputy Commissioner', ['Deputy City Cleansing Superintendent', 1990], ['Deputy Director of Environmental Services', 9999]),
  ],
  DE: A([['Sanitation Worker', 'Müllwerker'], ['Sanitation Driver', 'Müllwagenfahrer'], ['Mechanical Broom Operator', 'Straßenkehrer'], ['Sanitation Enforcement Agent', 'Ordnungsamt-Außendienst (Abfall)'], ['Sanitation Supervisor', 'Kolonnenführer'], ['General Superintendent', 'Betriebshofleiter'], ['District Superintendent', 'Bereichsleiter'], ['Borough Chief', 'Bezirksleiter'], ['Chief of Operations', 'Betriebsleiter'], ['Bureau Chief', 'Abteilungsleiter'], ['Assistant Commissioner', 'Bereichsdirektor'], ['First Deputy Commissioner', 'Stellvertretender Leiter der Stadtreinigung'], ['Commissioner of Sanitation', 'Leiter der Stadtreinigung']]),
  FR: A([['Sanitation Worker', 'Éboueur'], ['Sanitation Driver', 'Conducteur de benne'], ['Mechanical Broom Operator', 'Balayeur'], ['Sanitation Enforcement Agent', 'Inspecteur de la propreté'], ['Sanitation Supervisor', 'Chef d\'équipe'], ['General Superintendent', 'Chef de division'], ['District Superintendent', 'Chef de secteur'], ['Borough Chief', 'Chef de la division d\'arrondissement'], ['Chief of Operations', 'Chef du service opérationnel'], ['Bureau Chief', 'Sous-directeur'], ['Assistant Commissioner', 'Directeur adjoint'], ['First Deputy Commissioner', 'Directeur adjoint principal'], ['Commissioner of Sanitation', 'Directeur de la propreté']]),
};
// India's municipal conservancy: the safai karmachari, the mukadam, the sanitary inspector, the engineers of solid waste.
REFUSE.IN = A([['Sanitation Worker', 'Safai Karmachari'], ['Sanitation Driver', 'Refuse Lorry Driver'], ['Mechanical Broom Operator', 'Road Sweeper'], ['Sanitation Enforcement Agent', 'Clean-up Marshal'], ['Sanitation Supervisor', 'Mukadam'], ['General Superintendent', 'Sanitary Inspector'], ['District Superintendent', 'Senior Sanitary Inspector'], ['Borough Chief', 'Ward Officer (Solid Waste)'], ['Chief of Operations', 'Executive Engineer (Solid Waste Management)'], ['Bureau Chief', 'Deputy Chief Engineer (SWM)'], ['Assistant Commissioner', 'Chief Engineer (Solid Waste Management)'], ['First Deputy Commissioner', 'Deputy Municipal Commissioner (SWM)'], ['Commissioner of Sanitation', 'Additional Municipal Commissioner']]);
// Japan's city cleansing bureaus.
REFUSE.JP = A([['Sanitation Worker', 'Seisō Sagyōin (sanitation worker)'], ['Sanitation Driver', 'Seisōsha Untenshu (collection-truck driver)'], ['Mechanical Broom Operator', 'Dōro Seisōin (street cleaner)'], ['Sanitation Enforcement Agent', 'Fuhō Tōki Kanshiin (dumping inspector)'], ['Sanitation Supervisor', 'Hanchō (crew chief)'], ['General Superintendent', 'Kakarichō (subsection chief)'], ['District Superintendent', 'Seisō Jimushochō (cleansing office chief)'], ['Borough Chief', 'Kachō (section chief)'], ['Chief of Operations', 'Buchō (department head)'], ['Bureau Chief', 'Jichō (deputy director)'], ['Assistant Commissioner', 'Kyokuchō-dairi (acting director)'], ['First Deputy Commissioner', 'Fuku-kyokuchō (deputy director-general)'], ['Commissioner of Sanitation', 'Seisōkyokuchō (director of cleansing)']]);
REFUSE.IE = REFUSE.GB; REFUSE.AU = REFUSE.GB; REFUSE.NZ = REFUSE.GB; REFUSE.BE = REFUSE.FR; REFUSE.AT = REFUSE.DE;
// Scoped to the sanitation career (a sixth value), so "Assistant Commissioner" stays a police rank elsewhere.
for (const [cc, rows] of Object.entries(REFUSE)) COUNTRY_RUNGS[cc] = [...(COUNTRY_RUNGS[cc] ?? []), ...rows.map(([modern, old, until, from]) => [modern, old, until, from ?? 0, null, ['sanitation']])];

/*
 * The airline pilot's ladder (careers-private.js) in the words of the country and the year. Its own
 * words are America's today: regional airlines (the Regional Airline Association's word, about
 * 1981; "commuter airlines" from deregulation in 1978), the majors (the trunk lines of the Civil
 * Aeronautics Board, 1938–78; the local-service carriers beside them, 1945–78), the FAA's "check
 * airman", and the wide-bodies (the 747 entered service in January 1970). Everywhere else a pilot
 * is a first officer, senior first officer or captain, flies long-haul, and is checked by a
 * training captain (Australia's check-and-training captains, Canada's check pilots).
 */
const PILOT_US = [
  ...R('Regional First Officer', ['Co-pilot', 1945], ['Local Service First Officer', 1979, 1945], ['Commuter First Officer', 1985, 1979]),
  ...R('Regional Captain', ['Captain', 1945], ['Local Service Captain', 1979, 1945], ['Commuter Captain', 1985, 1979]),
  ...R('Major Airline First Officer', ['Senior Co-pilot', 1945], ['Trunk Line First Officer', 1979, 1945]),
  ...R('Major Airline Captain', ['Senior Captain', 1945], ['Trunk Line Captain', 1979, 1945]),
  // Before the 747, Pan Am's and TWA's ocean captains.
  ...R('International Widebody Captain', ['International Captain', 1970]),
  // The Link trainer (1934) before the jet-age flight simulator.
  ...R('Check Airman / Simulator Instructor', ['Check Pilot', 1934], ['Check Pilot / Link Trainer Instructor', 1958, 1934]),
];
const PILOT_ABROAD = [
  ...R('Regional First Officer', ['First Officer', 9999]),
  ...R('Regional Captain', ['Captain', 9999]),
  ...R('Major Airline First Officer', ['Senior First Officer', 9999]),
  ...R('Major Airline Captain', ['Senior Captain', 9999]),
  ...R('International Widebody Captain', ['Captain, Overseas Routes', 1958], ['Long-haul Captain', 9999, 1958]),
  ...R('Check Airman / Simulator Instructor', ['Training Captain', 9999]),
];
COUNTRY_RUNGS.US = [...(COUNTRY_RUNGS.US ?? []), ...PILOT_US];
COUNTRY_RUNGS['*'] = [...(COUNTRY_RUNGS['*'] ?? []), ...PILOT_ABROAD];
// Britain's (and Ireland's) "flying instructor" until the European licences of 1999–2000 made it "flight instructor".
for (const cc of ['GB', 'IE']) COUNTRY_RUNGS[cc] = [...(COUNTRY_RUNGS[cc] ?? []), ...R('Flight Instructor', ['Flying Instructor', 2000]).map((r) => [...r.slice(0, 3), 0, null, ['aviation', 'charterAviation']])];
for (const cc of ['AU', 'NZ']) COUNTRY_RUNGS[cc] = [...(COUNTRY_RUNGS[cc] ?? []), ...R('Check Airman / Simulator Instructor', ['Check and Training Captain', 9999])];
COUNTRY_RUNGS.CA = [...(COUNTRY_RUNGS.CA ?? []), ...R('Check Airman / Simulator Instructor', ['Check Pilot', 9999])];
