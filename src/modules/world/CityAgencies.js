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
 * Agency: { id, prof, names: [[from, until, name]], size, weight, abbr, titles?, into?, hidden? }
 *   hidden  reached only by a merger, not offered to applicants
 *   prof    the career it hires for (a template: police, fire, ems, jail, federalPolice…)
 *   into    the agency it was merged into when its last name ended (its people go with it)
 *   titles  its own rank names, by rung (the NYPD's Deputy Inspector, the Capitol Police's Private)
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

const A = (id, prof, names, size, weight, abbr, extra = {}) => ({ id, prof, names, size, weight, abbr, ...extra });

export const CITY_AGENCIES = {
  nyc: [
    A('nypd', 'police', [[1845, 1857, 'New York Municipal Police'], [1857, 1870, 'Metropolitan Police (New York)'], [1870, 9999, 'New York City Police Department']], 'enterprise', 10, 'NYPD', { titles: NYPD_TITLES }),
    A('nychapd', 'police', [[1952, 1995, 'New York City Housing Authority Police Department']], 'large', 2, 'Housing Police', { into: 'nypd' }),
    A('dep', 'police', [[1908, 1983, 'Bureau of Water Supply Police'], [1983, 9999, 'New York City DEP Police']], 'medium', 1, 'DEP Police'),
    A('pep', 'police', [[1981, 9999, 'NYC Parks Enforcement Patrol']], 'medium', 1, 'Parks Enforcement'),
    A('transitNY', 'transitPolice', [[1953, 1995, 'New York City Transit Police Department']], 'large', 4, 'Transit Police', { into: 'nypdTransit' }),
    A('nypdTransit', 'transitPolice', [[1995, 9999, 'NYPD Transit Bureau']], 'enterprise', 4, 'NYPD Transit', { titles: NYPD_TITLES }),
    A('lirr', 'transitPolice', [[1949, 1998, 'Long Island Rail Road Police Department']], 'medium', 1, 'LIRR Police', { into: 'mta' }),
    A('mnr', 'transitPolice', [[1983, 1998, 'Metro-North Railroad Police Department']], 'medium', 1, 'Metro-North Police', { into: 'mta' }),
    A('mta', 'transitPolice', [[1998, 9999, 'MTA Police Department']], 'large', 2, 'MTA Police'),
    A('amtrakNY', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('papd', 'airportPolice', [[1928, 1972, 'Port of New York Authority Police'], [1972, 9999, 'Port Authority Police Department']], 'large', 3, 'PAPD', { titles: PAPD_TITLES }),
    A('nycSheriff', 'sheriff', [[1626, 1942, 'New York County Sheriff\'s Office'], [1942, 9999, 'New York City Sheriff\'s Office']], 'medium', 1, 'Sheriff'),
    A('nycDoc', 'jail', [[1860, 1895, 'Department of Public Charities and Correction'], [1895, 9999, 'New York City Department of Correction']], 'enterprise', 1, 'DOC', { titles: NYC_DOC_TITLES }),
    A('fdny', 'fire', [[1737, 1865, 'New York Volunteer Fire Department'], [1865, 1898, 'Metropolitan Fire Department'], [1898, 9999, 'Fire Department of the City of New York']], 'enterprise', 1, 'FDNY', { titles: FDNY_TITLES }),
    A('hhcEms', 'ems', [[1869, 1970, 'Bellevue Hospital Ambulance Service'], [1970, 1996, 'New York City EMS (Health and Hospitals Corporation)']], 'large', 1, 'NYC EMS', { into: 'fdnyEms' }),
    A('fdnyEms', 'ems', [[1996, 9999, 'FDNY Emergency Medical Service']], 'enterprise', 1, 'FDNY EMS', { titles: FDNY_EMS_TITLES }),
    A('cuny', 'universityPolice', [[1970, 9999, 'CUNY Public Safety Department']], 'large', 1, 'CUNY Public Safety'),
    A('papdArff', 'airportFire', [[1948, 9999, 'Port Authority Aircraft Rescue and Firefighting']], 'large', 1, 'PA ARFF'),
    A('usppNY', 'federalPolice', [[1974, 9999, 'U.S. Park Police — New York Field Office']], 'large', 1, 'Park Police', { titles: USPP_TITLES }),
    A('fpsNY', 'federalPolice', [[1971, 9999, 'Federal Protective Service — New York']], 'large', 1, 'FPS'),
  ],
  chicago: [
    A('cpd', 'police', [[1835, 9999, 'Chicago Police Department']], 'enterprise', 10, 'CPD', { titles: CPD_TITLES }),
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
    A('lapd', 'police', [[1869, 9999, 'Los Angeles Police Department']], 'enterprise', 10, 'LAPD', { titles: LAPD_TITLES }),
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
    A('bpd', 'police', [[1854, 9999, 'Boston Police Department']], 'enterprise', 10, 'BPD', { titles: BPD_TITLES }),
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
    A('ppd', 'police', [[1854, 9999, 'Philadelphia Police Department']], 'enterprise', 10, 'PPD', { titles: PPD_TITLES }),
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
  dc: [
    A('mpd', 'police', [[1861, 9999, 'Metropolitan Police Department of the District of Columbia']], 'enterprise', 10, 'MPD', { titles: MPD_TITLES }),
    A('dchapd', 'police', [[1995, 9999, 'DC Housing Authority Police Department']], 'medium', 1, 'Housing Police'),
    A('wmata', 'transitPolice', [[1976, 9999, 'Metro Transit Police Department']], 'large', 3, 'Metro Transit Police'),
    A('amtrakDC', 'transitPolice', [[1971, 9999, 'Amtrak Police Department']], 'large', 1, 'Amtrak Police'),
    A('mwaa', 'airportPolice', [[1941, 1987, 'Washington National Airport Police (FAA)'], [1987, 9999, 'Metropolitan Washington Airports Authority Police']], 'large', 1, 'Airports Police'),
    A('mwaaFire', 'airportFire', [[1987, 9999, 'MWAA Fire and Rescue Department']], 'large', 1, 'MWAA Fire'),
    A('uspp', 'federalPolice', [[1791, 1919, 'Park Watchmen (Office of Public Buildings and Grounds)'], [1919, 9999, 'United States Park Police']], 'large', 3, 'Park Police', { titles: USPP_TITLES }),
    A('uscp', 'federalPolice', [[1828, 9999, 'United States Capitol Police']], 'large', 4, 'Capitol Police', { titles: USCP_TITLES }),
    A('usssud', 'federalPolice', [[1922, 1930, 'White House Police Force'], [1930, 1970, 'White House Police (U.S. Secret Service)'], [1970, 1977, 'Executive Protective Service'], [1977, 9999, 'Secret Service Uniformed Division']], 'large', 3, 'Uniformed Division', { titles: UD_TITLES }),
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
export const agencyById = (id) => BY_ID[id] ?? null;
export const agencyName = (a, y) => a?.names.find(([from, until]) => y >= from && y < until)?.[2] ?? null;

/** The agencies hiring for a career in a city in a year (several, or none). */
export function cityAgencies(regionId, professionId, y) {
  return (CITY_AGENCIES[regionId] ?? []).filter((a) => a.prof === professionId && !a.hidden && agencyName(a, y));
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
  for (let i = 0; i < 5 && cur && !agencyName(cur, y); i += 1) cur = cur.into ? BY_ID[cur.into] : null;
  return cur && agencyName(cur, y) ? cur : null;
}
