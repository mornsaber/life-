/**
 * The cities with many agencies. New York and Washington are policed, protected and served not by one
 * department each but by a crowd of them, each with its own name, history, ranks and patch:
 *
 *   New York   the NYPD (with the Housing Authority and Transit police until they were merged into it
 *              in 1995), the Port Authority Police, the MTA Police (1998, from the Long Island Rail Road
 *              and Metro-North forces), the DEP Police guarding the water supply, the Parks Enforcement
 *              Patrol, the Sheriff, the Department of Correction, the FDNY (and its EMS from 1996, before
 *              it the Health and Hospitals ambulance service), CUNY's Public Safety, Amtrak's police.
 *   Washington the Metropolitan Police Department; the federal city's own forces (the Park Police, the
 *              Capitol Police, the Secret Service Uniformed Division, the Supreme Court Police, the
 *              Library of Congress Police until 2009, the Pentagon's), the Metro Transit Police, the
 *              airports authority, the Housing Authority police; DC Fire and EMS; DC Corrections. No
 *              sheriff (the U.S. Marshals serve the courts) and no state police.
 *
 *   Chicago, Los Angeles, Boston, Philadelphia  the big department (CPD, LAPD, BPD, PPD) and the forces
 *              beside it: park, housing, school, port and transit police (the Chicago Park District
 *              Police into the CPD in 1959, Philadelphia's Fairmount Park Guard into the PPD in 1972,
 *              Boston's MDC Police into the State Police in 1992, LA's transit police into the
 *              Sheriff's Department in 1997), the county sheriffs and jails, the fire departments
 *              and their EMS, the universities' police, the Mint Police in Philadelphia.
 *
 *   Abroad     London (the Met, the City of London Police, BTP, the MoD Police), Paris (the Préfecture de
 *              police, the Garde républicaine, the soldier-firefighters of the BSPP; Marseille's sailor-
 *              firefighters), Tokyo, Toronto, Sydney, divided Berlin, Mumbai.
 *
 * Agency: { id, prof, names: [[from, until, name]], size, weight, abbr, titles?, into?, hidden?, pay?, union?, note? }
 *   pay, union, note  its pay against the career's scale, its union, a line about it
 *   hidden  reached only by a merger, not offered to applicants
 *   prof    the career it hires for (a template: police, fire, ems, jail, federalPolice…)
 *   into    the agency it was merged into when its last name ended (its people go with it)
 *   titles  its own rank names, by rung (the NYPD's Deputy Inspector, the Capitol Police's Private)
 *   unit    a unit of a city department politics can close or create ('sanitation.police')
 */

const NYPD_TITLES = {
  recruit: 'Probationary Police Officer', officer: 'Police Officer', senior: 'Police Officer (Field Training)', detective: 'Detective Third Grade', seniorDetective: 'Detective First Grade',
  detSergeant: 'Sergeant (Detective Squad)', detLieutenant: 'Lieutenant (Detective Squad Commander)', detCaptain: 'Captain (Detective Borough)', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain',
  deputyChief: 'Deputy Inspector', chief_cmd1: 'Inspector', chief_cmd2: 'Deputy Chief', chief_cmd3: 'Assistant Chief', chief_cmd4: 'Chief of Department', chief: 'Police Commissioner',
};
const FDNY_TITLES = {
  recruit: 'Probationary Firefighter', firefighter: 'Firefighter', engineer: 'Firefighter (Chauffeur)', inspector: 'Fire Protection Inspector', investigator: 'Fire Marshal',
  lieutenant: 'Lieutenant', captain: 'Captain', battalion: 'Battalion Chief', deputyChief: 'Deputy Chief', chief_cmd1: 'Assistant Chief', chief_cmd2: 'Chief of Operations', chief_cmd3: 'Chief of Department', chief: 'Fire Commissioner',
};
const FDNY_EMS_TITLES = { emt: 'EMT', paramedic: 'Paramedic', supervisor: 'Lieutenant (EMS)', captain: 'Captain (EMS)', deputy: 'Deputy Chief (EMS)', chief_cmd1: 'Division Chief (EMS)', chief_cmd2: 'Assistant Chief (EMS)', chief_cmd3: 'Chief of EMS', chief: 'Chief of EMS Operations' };
const NYC_DOC_TITLES = { trainee: 'Correction Officer Recruit', officer: 'Correction Officer', senior: 'Correction Officer (Steady Post)', sergeant: 'Captain', lieutenant: 'Assistant Deputy Warden', commander: 'Deputy Warden', administrator_cmd1: 'Warden', administrator_cmd2: 'Bureau Chief', administrator_cmd3: 'Chief of Department', administrator: 'Commissioner of Correction' };
const PAPD_TITLES = { recruit: 'Police Recruit', officer: 'Port Authority Police Officer', senior: 'Police Officer (ARFF-qualified)', detective: 'Detective', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', chief_cmd1: 'Inspector', chief_cmd2: 'Deputy Chief', chief_cmd3: 'Assistant Chief', chief_cmd4: 'Chief of Department', chief: 'Superintendent of Police' };
const MPD_TITLES = {
  recruit: 'Recruit Officer', officer: 'Officer', senior: 'Master Patrol Officer', detective: 'Detective Grade 2', seniorDetective: 'Detective Grade 1', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain',
  deputyChief: 'Inspector', chief_cmd1: 'Commander', chief_cmd2: 'Assistant Chief', chief_cmd3: 'Assistant Chief', chief_cmd4: 'Executive Assistant Chief', chief: 'Chief of Police',
};
const USCP_TITLES = { recruit: 'Private (recruit)', officer: 'Private', senior: 'Private First Class', detective: 'Investigator', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', major: 'Inspector', deputyChief: 'Deputy Chief', chief_cmd1: 'Assistant Chief', chief_cmd2: 'Assistant Chief of Operations', chief_cmd3: 'Assistant Chief of Police', chief: 'Chief of the Capitol Police' };
const USPP_TITLES = { recruit: 'Private (recruit)', officer: 'Private', senior: 'Private (Master Patrol)', detective: 'Detective', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', major: 'Major', deputyChief: 'Deputy Chief', chief_cmd1: 'Deputy Chief (Field Operations)', chief_cmd2: 'Assistant Chief', chief_cmd3: 'Assistant Chief of Police', chief: 'Chief of the Park Police' };
const UD_TITLES = { recruit: 'Officer Trainee', officer: 'Officer', senior: 'Officer (Technician)', detective: 'Investigator', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', major: 'Inspector', deputyChief: 'Deputy Chief', chief_cmd1: 'Deputy Chief (Operations)', chief_cmd2: 'Assistant Chief', chief_cmd3: 'Assistant Chief (Uniformed Division)', chief: 'Chief of the Uniformed Division' };

const CPD_TITLES = {
  recruit: 'Probationary Police Officer', officer: 'Police Officer', senior: 'Police Officer (Field Training Officer)', detective: 'Detective', seniorDetective: 'Detective (Area)',
  sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', deputyChief: 'Commander', chief_cmd1: 'Deputy Chief', chief_cmd2: 'Chief', chief_cmd3: 'Chief of Patrol', chief_cmd4: 'First Deputy Superintendent', chief: 'Superintendent of Police',
};
const LAPD_TITLES = {
  recruit: 'Police Officer I (recruit)', officer: 'Police Officer II', senior: 'Police Officer III', detective: 'Detective I', seniorDetective: 'Detective III', detSergeant: 'Sergeant II (detectives)', detLieutenant: 'Lieutenant II (detectives)', detCaptain: 'Captain III (Detective Bureau)',
  sergeant: 'Sergeant I', lieutenant: 'Lieutenant I', captain: 'Captain I', deputyChief: 'Commander', chief_cmd1: 'Deputy Chief', chief_cmd2: 'Deputy Chief II', chief_cmd3: 'Assistant Chief', chief_cmd4: 'Assistant Chief (Director of the Office of Operations)', chief: 'Chief of Police',
};
const LASD_TITLES = { recruit: 'Deputy Sheriff Trainee', deputy: 'Deputy Sheriff', court: 'Deputy Sheriff (Court Services)', investigator: 'Deputy Sheriff (Detective)', detSergeant: 'Sergeant (Detective Division)', detLieutenant: 'Lieutenant (Homicide Bureau)', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', undersheriff_cmd1: 'Commander', undersheriff_cmd2: 'Division Chief', undersheriff_cmd3: 'Assistant Sheriff', undersheriff_cmd4: 'Assistant Sheriff (Patrol Operations)', undersheriff: 'Undersheriff' };
const BPD_TITLES = {
  recruit: 'Student Officer', officer: 'Police Officer', senior: 'Police Officer (Field Training)', detective: 'Detective', detSergeant: 'Sergeant Detective', detLieutenant: 'Lieutenant Detective', detCaptain: 'Captain (Bureau of Investigative Services)',
  sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain', deputyChief: 'Deputy Superintendent', chief_cmd1: 'Superintendent', chief_cmd2: 'Superintendent (Bureau Chief)', chief_cmd3: 'Superintendent-in-Chief', chief_cmd4: 'Superintendent-in-Chief', chief: 'Police Commissioner',
};
const PPD_TITLES = {
  recruit: 'Police Recruit', officer: 'Police Officer', senior: 'Corporal', detective: 'Detective', sergeant: 'Sergeant', lieutenant: 'Lieutenant', captain: 'Captain',
  deputyChief: 'Staff Inspector', chief_cmd1: 'Inspector', chief_cmd2: 'Chief Inspector', chief_cmd3: 'Deputy Commissioner', chief_cmd4: 'First Deputy Commissioner', chief: 'Police Commissioner',
};
const CFD_TITLES = { recruit: 'Candidate Firefighter', firefighter: 'Firefighter', engineer: 'Engineer', investigator: 'Fire Marshal (Office of Fire Investigation)', lieutenant: 'Lieutenant', captain: 'Captain', battalion: 'Battalion Chief', deputyChief: 'Deputy District Chief', chief_cmd1: 'District Chief', chief_cmd2: 'Assistant Deputy Fire Commissioner', chief_cmd3: 'Deputy Fire Commissioner', chief: 'Fire Commissioner' };
const LAFD_TITLES = { recruit: 'Firefighter I (recruit)', firefighter: 'Firefighter III', engineer: 'Engineer', investigator: 'Arson Investigator', lieutenant: 'Captain I', captain: 'Captain II', battalion: 'Battalion Chief', deputyChief: 'Assistant Chief', chief_cmd1: 'Deputy Chief', chief_cmd2: 'Deputy Chief (Bureau Commander)', chief_cmd3: 'Chief Deputy', chief: 'Fire Chief' };

const BSPP_TITLES = { recruit: 'Sapeur de 2e classe', firefighter: 'Sapeur de 1re classe', engineer: 'Caporal (conducteur)', inspector: 'Caporal-chef (prévention)', investigator: 'Sergent (enquêtes)', lieutenant: 'Sergent-chef', captain: 'Adjudant', battalion: 'Capitaine', deputyChief: 'Commandant', chief_cmd1: 'Lieutenant-colonel', chief_cmd2: 'Colonel', chief_cmd3: 'Général de brigade', chief: 'Général commandant la BSPP' };
const BMPM_TITLES = { recruit: 'Matelot (élève marin-pompier)', firefighter: 'Matelot', engineer: 'Quartier-maître', inspector: 'Second-maître (prévention)', investigator: 'Maître (enquêtes)', lieutenant: 'Maître', captain: 'Premier maître', battalion: 'Lieutenant de vaisseau', deputyChief: 'Capitaine de corvette', chief_cmd1: 'Capitaine de frégate', chief_cmd2: 'Capitaine de vaisseau', chief_cmd3: 'Contre-amiral', chief: 'Contre-amiral commandant le BMPM' };

const COURT_OFFICER_TITLES = { recruit: 'Court Officer Trainee', officer: 'Court Officer', senior: 'Senior Court Officer', detective: 'Senior Court Officer (Investigations)', sergeant: 'Court Officer-Sergeant', lieutenant: 'Court Officer-Lieutenant', captain: 'Court Officer-Captain', deputyChief: 'Court Officer-Major', chief_cmd1: 'Deputy Chief', chief_cmd2: 'Assistant Chief', chief_cmd3: 'Chief of the Court Officers', chief_cmd4: 'Chief of Public Safety', chief: 'Chief of Public Safety' };
const PEACE_TITLES = { recruit: 'Special Officer Trainee', officer: 'Special Officer', senior: 'Senior Special Officer', detective: 'Special Officer (Investigations)', sergeant: 'Supervising Special Officer', lieutenant: 'Lieutenant', captain: 'Captain', deputyChief: 'Deputy Chief', chief_cmd1: 'Deputy Chief', chief_cmd2: 'Assistant Chief', chief_cmd3: 'Chief', chief_cmd4: 'Chief', chief: 'Director of Police' };
const SANPOLICE_TITLES = { ...PEACE_TITLES, recruit: 'Sanitation Police Trainee', officer: 'Sanitation Police Officer', senior: 'Sanitation Police Officer (Senior)', detective: 'Sanitation Police (Illegal Dumping Task Force)', chief: 'Chief of the Sanitation Police' };

/** London's two forces are led by Commissioners, with Commanders and Assistant Commissioners below (not Chief Constables). */
const LONDON_TOP = { chief_cmd1: 'Chief Superintendent', chief_cmd2: 'Commander', chief_cmd3: 'Assistant Commissioner', chief: 'Commissioner' };
/** A handful of constables: a chief officer at the head, not a Chief Constable (a generic title; the forces' own varied). */
const SMALL_FORCE = { chief: 'Chief Officer' };
const A = (id, prof, names, size, weight, abbr, extra = {}) => ({ id, prof, names, size, weight, abbr, ...extra });

export const CITY_AGENCIES = {
  nyc: [
    A('nypd', 'police', [[1845, 1857, 'New York Municipal Police'], [1857, 1870, 'Metropolitan Police (New York)'], [1870, 9999, 'New York City Police Department']], 'enterprise', 10, 'NYPD', { titles: NYPD_TITLES, union: 'Police Benevolent Association of the City of New York (PBA)', note: 'The biggest police department in America: a city within the city, with its own politics, its own press and a commissioner the mayor appoints.' }),
    A('nychapd', 'police', [[1952, 1995, 'New York City Housing Authority Police Department']], 'large', 2, 'Housing Police', { into: 'nypd' }),
    A('dep', 'police', [[1908, 1983, 'Bureau of Water Supply Police'], [1983, 9999, 'New York City DEP Police']], 'medium', 1, 'DEP Police'),
    A('pep', 'police', [[1981, 9999, 'NYC Parks Enforcement Patrol']], 'medium', 0.6, 'Parks Enforcement', { unit: 'parks.enforcement' }),
    A('transitNY', 'transitPolice', [[1953, 1995, 'New York City Transit Police Department']], 'large', 4, 'Transit Police', { into: 'nypdTransit' }),
    A('nypdTransit', 'transitPolice', [[1995, 9999, 'NYPD Transit Bureau']], 'enterprise', 4, 'NYPD Transit', { titles: NYPD_TITLES }),
    A('lirr', 'transitPolice', [[1949, 1998, 'Long Island Rail Road Police Department']], 'medium', 1, 'LIRR Police', { into: 'mta' }),
    A('mnr', 'transitPolice', [[1983, 1998, 'Metro-North Railroad Police Department']], 'medium', 1, 'Metro-North Police', { into: 'mta' }),
    A('mta', 'transitPolice', [[1998, 9999, 'MTA Police Department']], 'large', 2, 'MTA Police'),
    A('amtrakNY', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('papd', 'airportPolice', [[1928, 1972, 'Port of New York Authority Police'], [1972, 9999, 'Port Authority Police Department']], 'large', 3, 'PAPD', { titles: PAPD_TITLES, pay: 1.06, union: 'Port Authority Police Benevolent Association', note: 'Two states\' police: the airports, the bridges and tunnels, the bus terminal, PATH and the World Trade Center.' }),
    A('nycSheriff', 'sheriff', [[1626, 1942, 'New York County Sheriff\'s Office'], [1942, 9999, 'New York City Sheriff\'s Office']], 'medium', 1, 'Sheriff'),
    A('nycDoc', 'jail', [[1860, 1895, 'Department of Public Charities and Correction'], [1895, 9999, 'New York City Department of Correction']], 'enterprise', 1, 'DOC', { titles: NYC_DOC_TITLES }),
    A('fdny', 'fire', [[1737, 1865, 'New York Volunteer Fire Department'], [1865, 1898, 'Metropolitan Fire Department'], [1898, 9999, 'Fire Department of the City of New York']], 'enterprise', 1, 'FDNY', { titles: FDNY_TITLES, union: 'Uniformed Firefighters Association', note: 'The Bravest: the biggest fire department in the country.' }),
    A('hhcEms', 'ems', [[1869, 1970, 'Bellevue Hospital Ambulance Service'], [1970, 1996, 'New York City EMS (Health and Hospitals Corporation)']], 'large', 1, 'NYC EMS', { into: 'fdnyEms' }),
    A('fdnyEms', 'ems', [[1996, 9999, 'FDNY Emergency Medical Service']], 'enterprise', 1, 'FDNY EMS', { titles: FDNY_EMS_TITLES }),
    // The city's other peace-officer forces. The Sanitation Police's founding date is not certain (it
    // was a small unit of the department by the 1980s); 1980 is used. It can be abolished or grown by
    // City Hall (unit: see GovDepartments.js), as can the Parks Enforcement Patrol.
    A('dsnyPolice', 'police', [[1980, 9999, 'DSNY Sanitation Police']], 'medium', 0.4, 'Sanitation Police', { unit: 'sanitation.police', titles: SANPOLICE_TITLES, note: 'Peace officers of the Department of Sanitation: illegal dumping, commercial waste theft, recycling and street-vending violations, and the department\'s own internal investigations.' }),
    A('hhcPolice', 'police', [[1970, 2015, 'HHC Hospital Police'], [2015, 9999, 'NYC Health + Hospitals Police']], 'large', 0.6, 'Hospital Police', { unit: 'hospitals.police', titles: PEACE_TITLES, note: 'The city hospitals\' own peace officers: Bellevue, Kings County, Elmhurst, the emergency rooms and the prison wards.' }),
    A('dhsPolice', 'police', [[1993, 9999, 'NYC Department of Homeless Services Police']], 'medium', 0.4, 'DHS Police', { unit: 'homeless.police', titles: PEACE_TITLES, note: 'Peace officers of the city\'s shelter system: the intake centers and the shelters, under a department born in 1993.' }),
    A('nysCourts', 'police', [[1978, 9999, 'New York State Court Officers (Unified Court System)']], 'large', 1, 'Court Officers', { titles: COURT_OFFICER_TITLES, union: 'New York State Court Officers Association', note: 'The state\'s court police since the Unified Court System of 1978: the courtrooms, the judges and the prisoners in the pens.' }),
    A('nycDob', 'councilInspector', [[1898, 9999, 'New York City Department of Buildings']], 'large', 6, 'Buildings'),
    A('tlc', 'councilInspector', [[1971, 9999, 'NYC Taxi and Limousine Commission — Enforcement']], 'medium', 2, 'TLC Enforcement', { note: 'Uniformed inspectors of the yellow cabs, the livery cars and, from the 2010s, the app cars.' }),
    A('cuny', 'universityPolice', [[1970, 9999, 'CUNY Public Safety Department']], 'large', 1, 'CUNY Public Safety'),
    A('papdArff', 'airportFire', [[1948, 9999, 'Port Authority Aircraft Rescue and Firefighting']], 'large', 1, 'PA ARFF'),
    A('usppNY', 'federalPolice', [[1974, 9999, 'U.S. Park Police — New York Field Office']], 'large', 1, 'Park Police', { titles: USPP_TITLES }),
    A('fpsNY', 'federalPolice', [[1971, 9999, 'Federal Protective Service — New York']], 'large', 1, 'FPS'),
  ],
  chicago: [
    A('cpd', 'police', [[1835, 9999, 'Chicago Police Department']], 'enterprise', 10, 'CPD', { titles: CPD_TITLES, union: 'Fraternal Order of Police, Chicago Lodge 7', note: 'Districts, wards and aldermen: a department long tied to the city\'s machine.' }),
    A('parkPoliceChi', 'police', [[1934, 1959, 'Chicago Park District Police']], 'medium', 1, 'Park District Police', { into: 'cpd' }),
    A('chaPolice', 'police', [[1989, 1999, 'Chicago Housing Authority Police Department']], 'medium', 1, 'CHA Police', { into: 'cpd' }),
    A('forestPreserve', 'police', [[1930, 9999, 'Forest Preserve District of Cook County Police']], 'medium', 1, 'Forest Preserve Police'),
    A('metra', 'transitPolice', [[1984, 9999, 'Metra Police Department']], 'medium', 2, 'Metra Police'),
    A('amtrakChi', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('cdaPolice', 'airportPolice', [[1955, 9999, 'Chicago Department of Aviation Police']], 'large', 1, 'Aviation Police'),
    A('cookSheriff', 'sheriff', [[1831, 9999, 'Cook County Sheriff\'s Office']], 'enterprise', 1, 'Cook County Sheriff'),
    A('cookJail', 'jail', [[1871, 1969, 'Cook County Jail (Sheriff of Cook County)'], [1969, 9999, 'Cook County Department of Corrections']], 'enterprise', 1, 'Cook County Corrections'),
    A('cfd', 'fire', [[1858, 9999, 'Chicago Fire Department']], 'enterprise', 1, 'CFD', { titles: CFD_TITLES }),
    A('cfdEms', 'ems', [[1974, 9999, 'Chicago Fire Department — Emergency Medical Services']], 'large', 1, 'CFD EMS'),
    A('uchicago', 'universityPolice', [[1989, 9999, 'University of Chicago Police Department']], 'medium', 1, 'UChicago Police'),
    A('uic', 'universityPolice', [[1965, 9999, 'University of Illinois Chicago Police']], 'medium', 1, 'UIC Police'),
    A('fpsChi', 'federalPolice', [[1971, 9999, 'Federal Protective Service — Chicago']], 'large', 1, 'FPS'),
  ],
  losangeles: [
    A('lapd', 'police', [[1869, 9999, 'Los Angeles Police Department']], 'enterprise', 10, 'LAPD', { titles: LAPD_TITLES, pay: 1.08, union: 'Los Angeles Police Protective League', note: 'Few officers for a sprawling city: cars over beats, and a reputation built on Parker\'s professional model.' }),
    A('portPoliceLA', 'police', [[1945, 9999, 'Port of Los Angeles Police']], 'medium', 1, 'Port Police'),
    A('laspd', 'police', [[1948, 9999, 'Los Angeles School Police Department']], 'large', 2, 'School Police'),
    A('gsPolice', 'police', [[1985, 2012, 'Los Angeles General Services Police']], 'medium', 1, 'General Services Police', { into: 'lapd' }),
    A('laxPolice', 'airportPolice', [[1946, 1984, 'Department of Airports Security Police'], [1984, 9999, 'Los Angeles Airport Police']], 'large', 1, 'Airport Police'),
    A('rtdPolice', 'transitPolice', [[1978, 1993, 'Southern California Rapid Transit District Police'], [1993, 1997, 'Los Angeles County MTA Transit Police']], 'large', 2, 'Transit Police', { into: 'lasdTransit' }),
    A('lasdTransit', 'transitPolice', [[1997, 9999, 'LASD Transit Services Bureau']], 'large', 2, 'LASD Transit'),
    A('amtrakLA', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('lasd', 'sheriff', [[1850, 9999, 'Los Angeles County Sheriff\'s Department']], 'enterprise', 1, 'LASD', { titles: LASD_TITLES }),
    A('lasdCustody', 'jail', [[1850, 9999, 'Los Angeles County Sheriff\'s Department — Custody Division']], 'enterprise', 1, 'LASD Custody'),
    A('lafd', 'fire', [[1886, 9999, 'Los Angeles Fire Department']], 'enterprise', 3, 'LAFD', { titles: LAFD_TITLES }),
    A('lacofd', 'fire', [[1923, 9999, 'Los Angeles County Fire Department']], 'enterprise', 2, 'County Fire'),
    A('laEms', 'ems', [[1900, 1970, 'Los Angeles Receiving Hospital Ambulance Service'], [1970, 9999, 'Los Angeles Fire Department — EMS Bureau']], 'large', 1, 'LAFD EMS'),
    A('ucla', 'universityPolice', [[1947, 9999, 'UCLA Police Department']], 'medium', 1, 'UCLA Police'),
    A('usc', 'universityPolice', [[1984, 9999, 'USC Department of Public Safety']], 'medium', 1, 'USC Public Safety'),
    A('fpsLA', 'federalPolice', [[1971, 9999, 'Federal Protective Service — Los Angeles']], 'large', 1, 'FPS'),
  ],
  boston: [
    A('bpd', 'police', [[1854, 9999, 'Boston Police Department']], 'enterprise', 10, 'BPD', { titles: BPD_TITLES, union: 'Boston Police Patrolmen\'s Association', note: 'America\'s first paid day police (1838), and the strike of 1919.' }),
    A('mdc', 'police', [[1893, 1992, 'Metropolitan District Commission Police']], 'large', 2, 'MDC Police', { into: 'mspMdc' }),
    // (Reached only by the 1992 merger: the MDC's officers became state troopers.)
    A('mspMdc', 'police', [[1992, 9999, 'Massachusetts State Police (former MDC Police)']], 'large', 1, 'State Police (MDC)', { hidden: true }),
    A('mbta', 'transitPolice', [[1968, 9999, 'MBTA Transit Police Department']], 'large', 3, 'MBTA Police'),
    A('amtrakBos', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('troopF', 'airportPolice', [[1974, 9999, 'Massachusetts State Police — Troop F (Logan Airport)']], 'large', 1, 'Troop F'),
    A('suffolkSheriff', 'sheriff', [[1692, 9999, 'Suffolk County Sheriff\'s Department']], 'large', 1, 'Suffolk Sheriff'),
    A('suffolkJail', 'jail', [[1851, 1990, 'Charles Street Jail (Suffolk County Sheriff)'], [1990, 9999, 'Suffolk County Sheriff\'s Department — Nashua Street Jail']], 'large', 1, 'Suffolk Jail'),
    A('bfd', 'fire', [[1837, 9999, 'Boston Fire Department']], 'enterprise', 1, 'BFD'),
    A('bostonEms', 'ems', [[1895, 1996, 'Boston City Hospital Ambulance Service'], [1996, 9999, 'Boston EMS']], 'large', 1, 'Boston EMS'),
    A('harvard', 'universityPolice', [[1975, 9999, 'Harvard University Police Department']], 'medium', 1, 'Harvard Police'),
    A('bu', 'universityPolice', [[1970, 9999, 'Boston University Police Department']], 'medium', 1, 'BU Police'),
    A('mitPolice', 'universityPolice', [[1960, 9999, 'MIT Police']], 'medium', 1, 'MIT Police'),
    A('fpsBos', 'federalPolice', [[1971, 9999, 'Federal Protective Service — Boston']], 'large', 1, 'FPS'),
  ],
  philadelphia: [
    A('ppd', 'police', [[1854, 9999, 'Philadelphia Police Department']], 'enterprise', 10, 'PPD', { titles: PPD_TITLES, union: 'Fraternal Order of Police, Lodge 5' }),
    A('fairmount', 'police', [[1868, 1972, 'Fairmount Park Guard']], 'medium', 1, 'Park Guard', { into: 'ppd' }),
    A('septa', 'transitPolice', [[1981, 9999, 'SEPTA Transit Police Department']], 'large', 3, 'SEPTA Police'),
    A('amtrakPhl', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('phlSheriff', 'sheriff', [[1682, 9999, 'Philadelphia Sheriff\'s Office']], 'large', 1, 'Sheriff'),
    A('phlPrisons', 'jail', [[1896, 2018, 'Philadelphia Prison System'], [2018, 9999, 'Philadelphia Department of Prisons']], 'large', 1, 'Prisons'),
    A('pfd', 'fire', [[1871, 9999, 'Philadelphia Fire Department']], 'enterprise', 1, 'PFD'),
    A('pfdEms', 'ems', [[1969, 9999, 'Philadelphia Fire Department — EMS']], 'large', 1, 'PFD EMS'),
    A('penn', 'universityPolice', [[1970, 9999, 'University of Pennsylvania Police Department']], 'medium', 1, 'Penn Police'),
    A('temple', 'universityPolice', [[1970, 9999, 'Temple University Police Department']], 'medium', 1, 'Temple Police'),
    A('mintPolice', 'federalPolice', [[1792, 9999, 'United States Mint Police — Philadelphia Mint']], 'medium', 1, 'Mint Police'),
    A('fpsPhl', 'federalPolice', [[1971, 9999, 'Federal Protective Service — Philadelphia']], 'large', 1, 'FPS'),
  ],
  london: [
    A('met', 'police', [[1829, 9999, 'Metropolitan Police Service']], 'enterprise', 10, 'The Met', { titles: LONDON_TOP, union: 'Metropolitan Police Federation', note: 'Britain\'s biggest force: 32 boroughs, Scotland Yard, the Royal and Diplomatic Protection groups.' }),
    A('colp', 'police', [[1839, 9999, 'City of London Police']], 'large', 2, 'City Police', { titles: LONDON_TOP, pay: 1.04, note: 'The Square Mile\'s own force since 1839, and the national lead on fraud. Red-and-white checked bands.' }),
    A('rpc', 'police', [[1872, 2006, 'Royal Parks Constabulary']], 'medium', 1, 'Royal Parks', { into: 'met' }),
    A('plap', 'police', [[1909, 1992, 'Port of London Authority Police']], 'medium', 1, 'PLA Police', { into: 'tilbury' }),
    A('tilbury', 'police', [[1992, 9999, 'Port of Tilbury London Police']], 'small', 1, 'Tilbury Police', { titles: SMALL_FORCE, note: 'What was left of the PLA Police when the port was privatized in 1992: a small private force with constables\' powers.' }),
    A('kew', 'police', [[1847, 9999, 'Royal Botanic Gardens Kew Constabulary']], 'micro', 1, 'Kew Constabulary', { titles: SMALL_FORCE, note: 'One of the smallest forces in Britain: a few constables keeping the gardens at Kew.' }),
    A('modp', 'police', [[1949, 1971, 'Admiralty Constabulary'], [1971, 9999, 'Ministry of Defence Police']], 'large', 1, 'MoD Police', { note: 'Armed guards of defence sites, the nuclear deterrent and the dockyards.' }),
    A('cnc', 'police', [[1955, 2005, 'UKAEA Constabulary'], [2005, 9999, 'Civil Nuclear Constabulary']], 'large', 1, 'Nuclear Constabulary'),
    A('btp', 'transitPolice', [[1949, 1962, 'British Transport Commission Police'], [1962, 9999, 'British Transport Police']], 'large', 3, 'BTP', { note: 'The railways\' and the Underground\'s police, across England, Wales and Scotland.' }),
    A('lfb', 'fire', [[1833, 1866, 'London Fire Engine Establishment'], [1866, 1904, 'Metropolitan Fire Brigade'], [1904, 9999, 'London Fire Brigade']], 'enterprise', 1, 'LFB'),
    A('las', 'ems', [[1930, 1965, 'London County Council Ambulance Service'], [1965, 9999, 'London Ambulance Service']], 'enterprise', 1, 'LAS'),
  ],
  paris: [
    A('ppp', 'police', [[1800, 9999, 'Préfecture de police de Paris']], 'enterprise', 10, 'Préfecture de police', { note: 'The Prefect of Police runs Paris\'s police directly for the state, as since Napoleon: no mayor commands it.' }),
    A('pmParis', 'police', [[2021, 9999, 'Police municipale de Paris']], 'large', 1, 'Police municipale'),
    A('gardeRep', 'gendarmerie', [[1802, 1848, 'Garde municipale de Paris'], [1848, 1871, 'Garde de Paris'], [1871, 9999, 'Garde républicaine']], 'large', 1, 'Garde républicaine', { note: 'The gendarmerie\'s ceremonial and security regiments: the Élysée, the Assemblies, the mounted escort.' }),
    A('suge', 'transitPolice', [[1939, 9999, 'SNCF — Surveillance générale (SUGE)']], 'large', 1, 'SUGE'),
    A('gpsr', 'transitPolice', [[1994, 9999, 'RATP — Groupe de protection et de sécurisation des réseaux']], 'large', 1, 'GPSR'),
    A('bspp', 'fire', [[1811, 1867, 'Bataillon de sapeurs-pompiers de Paris'], [1867, 1967, 'Régiment de sapeurs-pompiers de Paris'], [1967, 9999, 'Brigade de sapeurs-pompiers de Paris']], 'enterprise', 1, 'BSPP', { titles: BSPP_TITLES, note: 'Paris\'s firefighters are soldiers: an engineer brigade of the French Army since Napoleon, after the Austrian embassy fire of 1810.' }),
    A('samuParis', 'ems', [[1972, 9999, 'SAMU de Paris']], 'large', 1, 'SAMU'),
  ],
  marseille: [
    A('bmpm', 'fire', [[1939, 9999, 'Bataillon de marins-pompiers de Marseille']], 'enterprise', 1, 'BMPM', { titles: BMPM_TITLES, note: 'Marseille\'s firefighters are sailors of the French Navy, since the Nouvelles Galeries fire of 1938.' }),
  ],
  tokyo: [
    A('mpdTokyo', 'statePolice', [[1874, 9999, 'Tokyo Metropolitan Police Department (Keishichō)']], 'enterprise', 10, 'Keishichō'),
    A('kogu', 'statePolice', [[1886, 9999, 'Imperial Guard Police (Kōgū Keisatsu)']], 'large', 1, 'Imperial Guard Police', { note: 'The palace\'s own police: the Imperial family, the palaces and the imperial villas.' }),
    A('tfd', 'fire', [[1881, 1948, 'Metropolitan Police Fire Brigade (Keishichō Shōbōbu)'], [1948, 9999, 'Tokyo Fire Department']], 'enterprise', 1, 'Tokyo Fire'),
  ],
  toronto: [
    A('tps', 'police', [[1834, 1957, 'Toronto Police Department'], [1957, 1995, 'Metropolitan Toronto Police'], [1995, 9999, 'Toronto Police Service']], 'enterprise', 10, 'TPS'),
    A('tchc', 'police', [[2002, 9999, 'Toronto Community Housing Special Constables']], 'medium', 1, 'Housing Specials'),
    A('ttcSc', 'transitPolice', [[1997, 9999, 'TTC Special Constable Service']], 'medium', 1, 'TTC Specials'),
    A('utoronto', 'universityPolice', [[1970, 9999, 'University of Toronto Campus Police']], 'medium', 1, 'U of T Police'),
    A('tfs', 'fire', [[1874, 1998, 'Toronto Fire Department'], [1998, 9999, 'Toronto Fire Services']], 'enterprise', 1, 'Toronto Fire'),
    A('tems', 'ems', [[1975, 1998, 'Metropolitan Toronto Ambulance Service'], [1998, 2013, 'Toronto EMS'], [2013, 9999, 'Toronto Paramedic Services']], 'large', 1, 'Paramedics'),
  ],
  sydney: [
    A('nswpf', 'statePolice', [[1862, 1990, 'New South Wales Police'], [1990, 2002, 'New South Wales Police Service'], [2002, 9999, 'NSW Police Force']], 'enterprise', 10, 'NSW Police'),
    A('frnsw', 'fire', [[1884, 1910, 'Metropolitan Fire Brigade (Sydney)'], [1910, 2011, 'New South Wales Fire Brigades'], [2011, 9999, 'Fire and Rescue NSW']], 'enterprise', 3, 'Fire and Rescue'),
    A('rfs', 'stateFire', [[1997, 9999, 'NSW Rural Fire Service']], 'large', 1, 'RFS'),
    A('nswAmb', 'ems', [[1895, 1976, 'Civil Ambulance and Transport Brigade'], [1976, 2013, 'Ambulance Service of New South Wales'], [2013, 9999, 'NSW Ambulance']], 'large', 1, 'NSW Ambulance'),
  ],
  berlin: [
    A('polBerlin', 'statePolice', [[1809, 1948, 'Polizeipräsidium Berlin'], [1990, 9999, 'Polizei Berlin']], 'enterprise', 10, 'Polizei Berlin'),
    // The game's Berlin is the West German Land; the Volkspresidium is kept for the record (and the 1990 merger), not offered.
    A('polWest', 'statePolice', [[1948, 1990, 'Der Polizeipräsident in Berlin (West-Berlin)']], 'enterprise', 5, 'West-Berlin', { into: 'polBerlin' }),
    A('vpBerlin', 'statePolice', [[1948, 1990, 'Volkspolizei-Präsidium Berlin (Ost-Berlin)']], 'enterprise', 5, 'Volkspolizei', { into: 'polBerlin', hidden: true }),
    A('bfw', 'fire', [[1851, 9999, 'Berliner Feuerwehr']], 'enterprise', 1, 'Berliner Feuerwehr', { note: 'Germany\'s first professional fire brigade (1851).' }),
  ],
  mumbai: [
    A('mumbaiPolice', 'statePolice', [[1864, 1995, 'Bombay City Police'], [1995, 9999, 'Mumbai Police']], 'enterprise', 10, 'Mumbai Police', { note: 'Headed by its own Commissioner since 1864, apart from the rest of the state\'s police.' }),
    A('grpMumbai', 'statePolice', [[1867, 1995, 'Government Railway Police, Bombay'], [1995, 9999, 'Government Railway Police, Mumbai']], 'large', 2, 'Railway Police'),
    A('mfb', 'fire', [[1887, 1995, 'Bombay Fire Brigade'], [1995, 9999, 'Mumbai Fire Brigade']], 'enterprise', 1, 'Fire Brigade'),
  ],
  miami: [
    A('miamiPD', 'police', [[1896, 9999, 'Miami Police Department']], 'large', 5, 'Miami PD'),
    A('mdpd', 'police', [[1957, 1981, 'Dade County Public Safety Department'], [1981, 1997, 'Metro-Dade Police Department'], [1997, 2025, 'Miami-Dade Police Department'], [2025, 9999, 'Miami-Dade Sheriff\'s Office']], 'enterprise', 6, 'Miami-Dade'),
    A('mbpd', 'police', [[1915, 9999, 'Miami Beach Police Department']], 'medium', 2, 'Miami Beach PD'),
    A('dadeSheriff', 'sheriff', [[1836, 1966, 'Dade County Sheriff\'s Office']], 'large', 1, 'Sheriff'),
    A('miamiFire', 'fire', [[1896, 9999, 'City of Miami Fire-Rescue']], 'large', 2, 'Miami Fire-Rescue'),
    A('mdfr', 'fire', [[1935, 1997, 'Dade County Fire Department'], [1997, 9999, 'Miami-Dade Fire Rescue']], 'enterprise', 3, 'Miami-Dade Fire'),
    A('mdcr', 'jail', [[1990, 9999, 'Miami-Dade Corrections and Rehabilitation']], 'large', 1, 'Corrections'),
  ],
  sf: [
    A('sfpd', 'police', [[1849, 9999, 'San Francisco Police Department']], 'enterprise', 10, 'SFPD', { union: 'San Francisco Police Officers Association' }),
    A('bart', 'transitPolice', [[1972, 9999, 'BART Police Department']], 'large', 3, 'BART Police'),
    A('sfso', 'sheriff', [[1850, 9999, 'San Francisco Sheriff\'s Department']], 'large', 1, 'Sheriff'),
    A('sfJail', 'jail', [[1850, 9999, 'San Francisco Sheriff\'s Department — County Jails']], 'large', 1, 'County Jails'),
    A('sffd', 'fire', [[1866, 9999, 'San Francisco Fire Department']], 'enterprise', 1, 'SFFD'),
    A('sfEms', 'ems', [[1909, 1997, 'Central Emergency Hospital Ambulance Service'], [1997, 9999, 'SFFD Emergency Medical Services']], 'large', 1, 'SFFD EMS'),
    A('ucsf', 'universityPolice', [[1970, 9999, 'UCSF Police Department']], 'medium', 1, 'UCSF Police'),
    A('usppSF', 'federalPolice', [[1974, 9999, 'U.S. Park Police — San Francisco Field Office']], 'large', 1, 'Park Police', { titles: USPP_TITLES }),
  ],
  neworleans: [
    A('nopd', 'police', [[1852, 9999, 'New Orleans Police Department']], 'enterprise', 10, 'NOPD'),
    A('harborNO', 'police', [[1896, 9999, 'Port of New Orleans Harbor Police']], 'medium', 1, 'Harbor Police'),
    A('levee', 'police', [[1960, 9999, 'Orleans Levee District Police']], 'medium', 1, 'Levee Police'),
    A('opso', 'sheriff', [[1880, 2010, 'Orleans Parish Criminal Sheriff\'s Office'], [2010, 9999, 'Orleans Parish Sheriff\'s Office']], 'large', 1, 'OPSO'),
    A('nofd', 'fire', [[1891, 9999, 'New Orleans Fire Department']], 'large', 1, 'NOFD'),
    A('noEms', 'ems', [[1980, 9999, 'New Orleans EMS']], 'medium', 1, 'NOEMS'),
    A('tulane', 'universityPolice', [[1970, 9999, 'Tulane University Police Department']], 'medium', 1, 'Tulane Police'),
  ],
  seattle: [
    A('spd', 'police', [[1886, 9999, 'Seattle Police Department']], 'enterprise', 10, 'SPD'),
    A('kcso', 'sheriff', [[1852, 9999, 'King County Sheriff\'s Office']], 'large', 1, 'King County Sheriff'),
    A('portSea', 'airportPolice', [[1961, 9999, 'Port of Seattle Police Department']], 'large', 1, 'Port of Seattle Police'),
    A('sfdSea', 'fire', [[1889, 9999, 'Seattle Fire Department']], 'large', 1, 'Seattle Fire'),
    A('medicOne', 'ems', [[1970, 9999, 'Seattle Fire Department — Medic One']], 'medium', 1, 'Medic One', { note: 'Medic One (1970): the first fire-department paramedics in America, and CPR taught to half the city.' }),
    A('uw', 'universityPolice', [[1970, 9999, 'University of Washington Police Department']], 'medium', 1, 'UW Police'),
  ],
  houston: [
    A('hpd', 'police', [[1841, 9999, 'Houston Police Department']], 'enterprise', 10, 'HPD'),
    A('constable1', 'police', [[1837, 9999, 'Harris County Constable, Precinct 1']], 'large', 2, 'Constable Pct. 1', { note: 'Texas still elects constables: each precinct has its own deputies, patrol cars and warrants.' }),
    A('hisd', 'police', [[1976, 9999, 'Houston ISD Police Department']], 'medium', 1, 'HISD Police'),
    A('hcso', 'sheriff', [[1837, 9999, 'Harris County Sheriff\'s Office']], 'enterprise', 1, 'Harris County Sheriff'),
    A('metroHou', 'transitPolice', [[1982, 9999, 'METRO Police Department']], 'medium', 1, 'METRO Police'),
    A('hfd', 'fire', [[1895, 9999, 'Houston Fire Department']], 'enterprise', 1, 'HFD'),
    A('hfdEms', 'ems', [[1971, 9999, 'Houston Fire Department — EMS']], 'large', 1, 'HFD EMS'),
    A('uh', 'universityPolice', [[1970, 9999, 'University of Houston Police Department']], 'medium', 1, 'UH Police'),
  ],
  detroit: [
    A('dpd', 'police', [[1865, 9999, 'Detroit Police Department']], 'enterprise', 10, 'DPD'),
    A('wcso', 'sheriff', [[1796, 9999, 'Wayne County Sheriff\'s Office']], 'large', 1, 'Wayne County Sheriff'),
    A('dfd', 'fire', [[1867, 9999, 'Detroit Fire Department']], 'enterprise', 1, 'DFD'),
    A('detEms', 'ems', [[1975, 9999, 'Detroit Fire Department — EMS Division']], 'large', 1, 'Detroit EMS'),
    A('wsu', 'universityPolice', [[1966, 9999, 'Wayne State University Police Department']], 'medium', 1, 'Wayne State Police'),
  ],
  atlanta: [
    A('apd', 'police', [[1873, 9999, 'Atlanta Police Department']], 'enterprise', 10, 'APD'),
    A('fcso', 'sheriff', [[1853, 9999, 'Fulton County Sheriff\'s Office']], 'large', 1, 'Fulton County Sheriff'),
    A('marta', 'transitPolice', [[1979, 9999, 'MARTA Police Department']], 'large', 2, 'MARTA Police'),
    A('afd', 'fire', [[1882, 2000, 'Atlanta Fire Department'], [2000, 9999, 'Atlanta Fire Rescue Department']], 'large', 1, 'Atlanta Fire'),
    A('gatech', 'universityPolice', [[1970, 9999, 'Georgia Tech Police Department']], 'medium', 1, 'Georgia Tech Police'),
    A('gsu', 'universityPolice', [[1970, 9999, 'Georgia State University Police']], 'medium', 1, 'GSU Police'),
  ],
  dc: [
    A('mpd', 'police', [[1861, 9999, 'Metropolitan Police Department of the District of Columbia']], 'enterprise', 10, 'MPD', { titles: MPD_TITLES, union: 'DC Police Union (FOP Lodge 1)', note: 'The city\'s police, in a capital where Congress holds the purse and a dozen federal forces share the streets.' }),
    A('dchapd', 'police', [[1995, 9999, 'DC Housing Authority Police Department']], 'medium', 1, 'Housing Police'),
    A('wmata', 'transitPolice', [[1976, 9999, 'Metro Transit Police Department']], 'large', 3, 'Metro Transit Police'),
    A('amtrakDC', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('mwaa', 'airportPolice', [[1941, 1987, 'Washington National Airport Police (FAA)'], [1987, 9999, 'Metropolitan Washington Airports Authority Police']], 'large', 1, 'Airports Police'),
    A('mwaaFire', 'airportFire', [[1987, 9999, 'MWAA Fire and Rescue Department']], 'large', 1, 'MWAA Fire'),
    A('uspp', 'federalPolice', [[1791, 1919, 'Park Watchmen (Office of Public Buildings and Grounds)'], [1919, 9999, 'United States Park Police']], 'large', 3, 'Park Police', { titles: USPP_TITLES }),
    A('uscp', 'federalPolice', [[1828, 9999, 'United States Capitol Police']], 'large', 4, 'Capitol Police', { titles: USCP_TITLES, pay: 1.08, union: 'U.S. Capitol Police Labor Committee (FOP)', note: 'The Congress\'s police: the Capitol, the office buildings, the members.' }),
    A('usssud', 'federalPolice', [[1922, 1930, 'White House Police Force'], [1930, 1970, 'White House Police (U.S. Secret Service)'], [1970, 1977, 'Executive Protective Service'], [1977, 9999, 'Secret Service Uniformed Division']], 'large', 3, 'Uniformed Division', { titles: UD_TITLES, pay: 1.1, note: 'The White House fence line, the Vice President\'s residence and the embassies.' }),
    A('scpd', 'federalPolice', [[1935, 9999, 'Supreme Court of the United States Police']], 'medium', 1, 'Supreme Court Police'),
    A('locpd', 'federalPolice', [[1950, 2009, 'Library of Congress Police']], 'medium', 1, 'Library of Congress Police', { into: 'uscp' }),
    A('pfpa', 'federalPolice', [[1987, 2002, 'Defense Protective Service'], [2002, 9999, 'Pentagon Force Protection Agency']], 'large', 1, 'Pentagon Police'),
    A('fpsDC', 'federalPolice', [[1971, 9999, 'Federal Protective Service — National Capital Region']], 'large', 1, 'FPS'),
    A('dcfd', 'fire', [[1871, 2002, 'District of Columbia Fire Department'], [2002, 9999, 'DC Fire and Emergency Medical Services Department']], 'enterprise', 1, 'DC Fire'),
    A('dcEms', 'ems', [[1900, 2002, 'District of Columbia Fire Department Ambulance Service'], [2002, 9999, 'DC Fire and EMS Department — Emergency Medical Services']], 'large', 1, 'DC EMS'),
    A('dcdoc', 'jail', [[1946, 9999, 'District of Columbia Department of Corrections']], 'large', 1, 'DC Corrections'),
    A('udc', 'universityPolice', [[1977, 9999, 'University of the District of Columbia Police']], 'medium', 1, 'UDC Police'),
    A('howard', 'universityPolice', [[1970, 9999, 'Howard University Department of Public Safety']], 'medium', 1, 'Howard Public Safety'),
    A('gu', 'universityPolice', [[1970, 9999, 'Georgetown University Police Department']], 'medium', 1, 'Georgetown Police'),
    A('ouc', 'dispatch', [[2004, 9999, 'Office of Unified Communications']], 'large', 1, 'OUC'),
  ],
};

/** Careers a city does not have, and why. */
const NONE_HERE = {
  philadelphia: { airportPolice: 'Philadelphia International Airport is policed by the Philadelphia Police Department\'s Airport Unit' },
  dc: { sheriff: 'The District has no sheriff: the U.S. Marshals serve its courts', statePolice: 'The District has no state police: the Metropolitan Police Department covers it' },
};

const BY_ID = Object.fromEntries(Object.values(CITY_AGENCIES).flat().map((a) => [a.id, a]));
/**
 * Politics can close an agency's unit (a sanitation police abolished) or open one the city never had
 * (world/GovDepartments.js registers these): allow(regionId, agency, y) and extra(regionId, y).
 */
const HOOKS = { allow: null, extra: null, byId: null };
export const setAgencyHooks = (h) => Object.assign(HOOKS, h);
export const agencyById = (id) => BY_ID[id] ?? HOOKS.byId?.(id) ?? null;
/** Every agency of a city in a year, its political units included (whatever the career). */
export const allCityAgencies = (regionId, y) => [...(CITY_AGENCIES[regionId] ?? []), ...(HOOKS.extra?.(regionId, y) ?? [])].filter((a) => (!HOOKS.allow || HOOKS.allow(regionId, a, y)));
export const agencyName = (a, y) => a?.names.find(([from, until]) => y >= from && y < until)?.[2] ?? null;

/** The agencies hiring for a career in a city in a year (several, or none). */
export function cityAgencies(regionId, professionId, y) {
  return allCityAgencies(regionId, y).filter((a) => a.prof === professionId && !a.hidden && agencyName(a, y));
}
/** Why a career doesn't exist in this city (or null). */
export const noneHere = (regionId, professionId) => NONE_HERE[regionId]?.[professionId] ?? null;

/** Pick one: the one asked for, or by weight (most recruits join the big department). */
export function pickAgency(rng, list, id = null) {
  if (!list.length) return null;
  const asked = id && list.find((a) => a.id === id);
  if (asked) return asked;
  const total = list.reduce((s, a) => s + a.weight, 0);
  let r = rng.float(0, total);
  for (const a of list) { r -= a.weight; if (r <= 0) return a; }
  return list[0];
}

/** Where an agency's people went when it ended (following a chain of mergers), in year y. */
export function successorOf(a, y) {
  let cur = a;
  for (let i = 0; i < 5 && cur && !agencyName(cur, y); i += 1) cur = cur.into ? agencyById(cur.into) : null;
  return cur && agencyName(cur, y) ? cur : null;
}
