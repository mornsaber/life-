/**
 * Military occupational specialties: the actual jobs (Army/Guard MOS, Marine
 * MOS, Navy ratings and designators, Air Force AFSCs, Coast Guard ratings).
 * Each maps onto one of the broad SPECIALTIES (which drive combat exposure,
 * clearances and combat-scenario bonuses) and can add its own exposure,
 * entry standards, civilian credentials earned in training, and — for the
 * professional corps — a direct commission at a rank that reflects civilian
 * experience.
 *
 * svc.mos holds the catalog id ('army.68W'); old saves without one fall back
 * to the broad specialty.
 *
 * MOS fields:
 *   specialty   broad category in SPECIALTIES
 *   exposure    overrides the specialty's combat exposure
 *   minSmarts / minFitness  entry standards (ASVAB line scores, PT test)
 *   selection   pass chance for an assessment pipeline (Special Forces, SEALs)
 *   grants      credentials earned on finishing training
 *   skill       { credentials, grade } — civilian credentials that earn an advanced enlisted rank
 *   pilot       logs flight hours toward FAA ratings
 *   direct      officer: a direct-commission program (DIRECT_COMMISSIONS)
 *   civilian    the civilian career this job leads to (shown as a hint)
 */
import { roleClosedToWomen } from './WomenRoles.js';
import { nursesOnly } from './WomensServices.js';
import { hasCredential } from '../credentials/LicensingEngine.js';
import { yearsInProfession, meetsEducation } from '../../core/State.js';
import { joinAges } from '../world/MilitaryLocal.js';
import { eraYear, PRESENT, yearNow } from '../world/Eras.js';

const M = (code, title, specialty, extra = {}) => ({ code, title, specialty, ...extra });

const ARMY = {
  enlisted: [
    M('11B', 'Infantryman', 'infantry', { minFitness: 45, civilian: 'police' }),
    M('18X', 'Special Forces Candidate', 'infantry', { exposure: 2.0, minFitness: 65, minSmarts: 50, selection: 0.35, clearance: 'secret', desc: 'Green Beret pipeline: brutal selection, the most dangerous deployments.' }),
    M('13B', 'Cannon Crewmember', 'infantry', { exposure: 1.2 }),
    M('19D', 'Cavalry Scout', 'infantry', { exposure: 1.5, minFitness: 40 }),
    M('12B', 'Combat Engineer', 'engineer'),
    M('68W', 'Combat Medic Specialist', 'medic', { grants: ['emt'], skill: { credentials: ['paramedic'], grade: 3 }, civilian: 'ems' }),
    M('15T', 'UH-60 Helicopter Repairer', 'aviation', { exposure: 0.6, civilian: 'aviation' }),
    M('35F', 'Intelligence Analyst', 'intel'),
    M('35P', 'Cryptologic Linguist', 'intel', { grants: ['languageProficiency'], minSmarts: 60 }),
    M('17C', 'Cyber Operations Specialist', 'cyber', { grants: ['securityPlus'], skill: { credentials: ['cissp'], grade: 3 }, civilian: 'tech' }),
    M('25B', 'Information Technology Specialist', 'logistics', { exposure: 0.4, grants: ['securityPlus'], skill: { credentials: ['securityPlus', 'awsCert'], grade: 2 }, civilian: 'tech' }),
    M('31B', 'Military Police', 'infantry', { exposure: 0.9, civilian: 'police' }),
    M('88M', 'Motor Transport Operator', 'logistics', { exposure: 0.8, grants: ['cdlA'], skill: { credentials: ['cdlA'], grade: 2 }, civilian: 'trucking' }),
    M('92Y', 'Unit Supply Specialist', 'logistics'),
    M('27D', 'Paralegal Specialist', 'legal', { skill: { credentials: ['paralegalCP'], grade: 2 }, civilian: 'legalSupport' }),
    M('56M', 'Religious Affairs Specialist', 'chaplain'),
  ],
  officer: [
    M('11A', 'Infantry Officer', 'infantry', { minFitness: 45 }),
    M('18A', 'Special Forces Officer', 'infantry', { exposure: 2.0, minFitness: 65, selection: 0.4, desc: 'Lead a Green Beret A-team.' }),
    M('12A', 'Engineer Officer', 'engineer', { civilian: 'engineering' }),
    M('15A', 'Aviator (Helicopter Pilot)', 'aviation', { pilot: true, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation' }),
    M('35D', 'Military Intelligence Officer', 'intel'),
    M('17A', 'Cyber Operations Officer', 'cyber', { civilian: 'tech' }),
    M('90A', 'Logistics Officer', 'logistics', { civilian: 'corporate' }),
    M('31A', 'Military Police Officer', 'infantry', { exposure: 0.9, civilian: 'police' }),
    M('70B', 'Medical Service Officer', 'medic', { exposure: 0.8 }),
    M('17D', 'Cyber Direct Commission', 'cyber', { direct: 'cyber' }),
    M('27A', 'Judge Advocate', 'legal', { direct: 'jag', civilian: 'law' }),
    M('61N', 'Flight Surgeon', 'medical', { direct: 'medical', civilian: 'medical' }),
    M('62B', 'Field Surgeon / Physician', 'medical', { direct: 'medical', civilian: 'medical' }),
    M('66H', 'Medical-Surgical Nurse', 'medical', { direct: 'nurse', civilian: 'nursing' }),
    M('67E', 'Pharmacist', 'medical', { direct: 'pharmacy', exposure: 0.3, civilian: 'pharmacy' }),
    M('56A', 'Chaplain', 'chaplain', { direct: 'chaplain', civilian: 'clergy' }),
  ],
};

const MARINES = {
  enlisted: [
    M('0311', 'Rifleman', 'infantry', { minFitness: 50, civilian: 'police' }),
    M('0331', 'Machine Gunner', 'infantry', { minFitness: 50 }),
    M('0321', 'Reconnaissance Marine', 'infantry', { exposure: 1.9, minFitness: 65, selection: 0.4 }),
    M('0372', 'Critical Skills Operator (MARSOC)', 'infantry', { exposure: 2.0, minFitness: 70, minSmarts: 50, selection: 0.3, clearance: 'secret' }),
    M('1371', 'Combat Engineer', 'engineer'),
    M('6046', 'Aircraft Maintenance Admin', 'aviation', { exposure: 0.5 }),
    M('0231', 'Intelligence Specialist', 'intel'),
    M('1721', 'Cyberspace Warfare Operator', 'cyber', { grants: ['securityPlus'], civilian: 'tech' }),
    M('3531', 'Motor Vehicle Operator', 'logistics', { exposure: 0.8, grants: ['cdlA'], skill: { credentials: ['cdlA'], grade: 2 }, civilian: 'trucking' }),
    M('3043', 'Supply Administration', 'logistics'),
    M('5811', 'Military Police', 'infantry', { exposure: 0.9, civilian: 'police' }),
    M('4421', 'Legal Services Specialist', 'legal', { civilian: 'legalSupport' }),
  ],
  officer: [
    M('0302', 'Infantry Officer', 'infantry', { minFitness: 55 }),
    M('7599', 'Student Naval Aviator (Marine Pilot)', 'aviation', { pilot: true, minSmarts: 55, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation' }),
    M('1302', 'Combat Engineer Officer', 'engineer'),
    M('0202', 'Intelligence Officer', 'intel'),
    M('1702', 'Cyberspace Officer', 'cyber'),
    M('0402', 'Logistics Officer', 'logistics'),
    M('4402', 'Judge Advocate', 'legal', { direct: 'jag', civilian: 'law' }),
  ],
};

const NAVY = {
  enlisted: [
    M('SO', 'Special Warfare Operator (SEAL)', 'infantry', { exposure: 2.0, minFitness: 70, selection: 0.25, clearance: 'secret' }),
    M('HM', 'Hospital Corpsman', 'medic', { grants: ['emt'], skill: { credentials: ['paramedic'], grade: 3 }, civilian: 'ems' }),
    M('CE', 'Construction Electrician (Seabee)', 'engineer', { grants: ['journeymanElectrician'], civilian: 'trades' }),
    M('UT', 'Utilitiesman (Seabee)', 'engineer', { grants: ['journeymanPlumber'], civilian: 'plumbing' }),
    M('AD', 'Aviation Machinist\'s Mate', 'aviation', { exposure: 0.6, civilian: 'aviation' }),
    M('AW', 'Naval Aircrewman', 'aviation', { pilot: true }),
    M('IS', 'Intelligence Specialist', 'intel'),
    M('CTN', 'Cryptologic Technician (Networks)', 'cyber', { grants: ['securityPlus'], civilian: 'tech' }),
    M('ET', 'Electronics Technician (Nuclear)', 'engineer', { exposure: 0.5, minSmarts: 65, desc: 'Nuclear power school; elite reactor operators.' }),
    M('BM', 'Boatswain\'s Mate', 'logistics', { exposure: 0.8, grants: ['coxswain'], civilian: 'merchantMarine' }),
    M('LS', 'Logistics Specialist', 'logistics'),
    M('MA', 'Master-at-Arms', 'infantry', { exposure: 0.8, civilian: 'police' }),
    M('CS', 'Culinary Specialist', 'logistics', { exposure: 0.4, grants: ['servSafe'], civilian: 'culinary' }),
    M('LN', 'Legalman', 'legal', { civilian: 'legalSupport' }),
  ],
  officer: [
    M('1130', 'Special Warfare Officer (SEAL)', 'infantry', { exposure: 2.0, minFitness: 70, selection: 0.3 }),
    M('1110', 'Surface Warfare Officer', 'logistics', { exposure: 0.8, civilian: 'merchantMarine' }),
    M('1665', 'Strategic Sealift Officer', 'logistics', { exposure: 0.6, direct: 'sealift', reserveOnly: true, civilian: 'merchantMarine', desc: 'Licensed merchant officers in the Navy Reserve: in war you crew the sealift ships.' }),
    M('1120', 'Submarine Officer', 'engineer', { exposure: 0.4, minSmarts: 65, desc: 'Nuclear-trained; months under the sea.' }),
    M('1310', 'Naval Aviator', 'aviation', { pilot: true, minSmarts: 55, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation' }),
    M('1830', 'Intelligence Officer', 'intel'),
    M('1840', 'Cyber Warfare Engineer', 'cyber'),
    M('3100', 'Supply Corps Officer', 'logistics', { civilian: 'corporate' }),
    M('2500', 'Judge Advocate', 'legal', { direct: 'jag', civilian: 'law' }),
    M('2100', 'Medical Corps Physician', 'medical', { direct: 'medical', civilian: 'medical' }),
    M('2900', 'Nurse Corps Officer', 'medical', { direct: 'nurse', civilian: 'nursing' }),
    M('2300', 'Medical Service Corps (Pharmacist)', 'medical', { direct: 'pharmacy', exposure: 0.3, civilian: 'pharmacy' }),
    M('4100', 'Chaplain Corps', 'chaplain', { direct: 'chaplain', civilian: 'clergy' }),
  ],
};

const AIRFORCE = {
  enlisted: [
    M('1Z2', 'Pararescue', 'aviation', { exposure: 2.0, minFitness: 70, selection: 0.25, grants: ['paramedic'], desc: 'PJs: combat rescue, trained to paramedic level.' }),
    M('1Z1', 'Tactical Air Control Party', 'infantry', { exposure: 1.6, minFitness: 55 }),
    M('3P0', 'Security Forces', 'infantry', { exposure: 0.9, civilian: 'police' }),
    M('4N0', 'Aerospace Medical Technician', 'medic', { grants: ['emt'], civilian: 'ems' }),
    M('3E7', 'Fire Protection', 'engineer', { exposure: 0.7, grants: ['ff1', 'ff2', 'hazmatOps'], skill: { credentials: ['ff2'], grade: 2 }, civilian: 'fire' }),
    M('3E0', 'Electrical Systems', 'engineer', { exposure: 0.6, grants: ['journeymanElectrician'], civilian: 'trades' }),
    M('2A5', 'Aircraft Maintenance', 'aviation', { exposure: 0.5, civilian: 'aviation' }),
    M('1A1', 'Flight Engineer', 'aviation', { pilot: true }),
    M('1C1', 'Air Traffic Control', 'aviation', { exposure: 0.3, minSmarts: 55 }),
    M('1N0', 'All-Source Intelligence Analyst', 'intel'),
    M('1B4', 'Cyber Warfare Operations', 'cyber', { grants: ['securityPlus'], skill: { credentials: ['cissp'], grade: 3 }, civilian: 'tech' }),
    M('2T1', 'Vehicle Operations', 'logistics', { grants: ['cdlA'], skill: { credentials: ['cdlA'], grade: 2 }, civilian: 'trucking' }),
    M('2S0', 'Materiel Management', 'logistics'),
    M('5J0', 'Paralegal', 'legal', { civilian: 'legalSupport' }),
  ],
  officer: [
    M('11F', 'Fighter Pilot', 'aviation', { exposure: 1.1, pilot: true, minSmarts: 60, minFitness: 50, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation' }),
    M('11M', 'Mobility Pilot (Airlift/Tanker)', 'aviation', { exposure: 0.6, pilot: true, minSmarts: 55, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation' }),
    M('13N', 'Nuclear and Missile Operations', 'intel', { exposure: 0.2 }),
    M('14N', 'Intelligence Officer', 'intel'),
    M('17D', 'Cyberspace Operations Officer', 'cyber'),
    M('17S', 'Cyber Direct Commission', 'cyber', { direct: 'cyber' }),
    M('32E', 'Civil Engineer', 'engineer', { civilian: 'engineering' }),
    M('21R', 'Logistics Readiness Officer', 'logistics'),
    M('31P', 'Security Forces Officer', 'infantry', { exposure: 0.9 }),
    M('51J', 'Judge Advocate', 'legal', { direct: 'jag', civilian: 'law' }),
    M('44M', 'Internist / Physician', 'medical', { direct: 'medical', civilian: 'medical' }),
    M('46N', 'Clinical Nurse', 'medical', { direct: 'nurse', civilian: 'nursing' }),
    M('43P', 'Pharmacist', 'medical', { direct: 'pharmacy', exposure: 0.3, civilian: 'pharmacy' }),
    M('52R', 'Chaplain', 'chaplain', { direct: 'chaplain', civilian: 'clergy' }),
  ],
};

/** Space Force: small, technical and selective (Guardians). */
const SPACEFORCE = {
  enlisted: [
    M('5S0', 'Space Systems Operations', 'intel', { exposure: 0.15, minSmarts: 55, clearance: 'topSecret', desc: 'Satellite command and control, missile warning, space domain awareness.' }),
    M('5C0', 'Cyberspace Operations', 'cyber', { exposure: 0.15, grants: ['securityPlus'], skill: { credentials: ['cissp'], grade: 3 }, civilian: 'tech' }),
    M('5I0', 'Intelligence', 'intel', { exposure: 0.15 }),
    M('5S0-EW', 'Electromagnetic Warfare Operator', 'cyber', { exposure: 0.3, minSmarts: 60, desc: 'Jamming and counter-jamming satellite links.' }),
  ],
  officer: [
    M('13S', 'Space Operations Officer', 'intel', { exposure: 0.15, minSmarts: 55, desc: 'Crew commander for satellites, launch ranges and missile warning.' }),
    M('17S', 'Cyberspace Effects Officer', 'cyber', { exposure: 0.15, civilian: 'tech' }),
    M('14N', 'Intelligence Officer', 'intel', { exposure: 0.15 }),
    M('62E', 'Developmental Engineer', 'engineer', { exposure: 0.05, minSmarts: 60, majors: ['engineering', 'computerScience', 'mathematics'], civilian: 'engineering', desc: 'Design and test the next generation of satellites.' }),
    M('63A', 'Acquisition Manager', 'logistics', { exposure: 0.05, civilian: 'corporate' }),
  ],
};

const COASTGUARD = {
  enlisted: [
    M('BM', 'Boatswain\'s Mate', 'infantry', { exposure: 0.8, grants: ['boatCrew', 'coxswain'], civilian: 'merchantMarine' }),
    M('ME', 'Maritime Enforcement Specialist', 'infantry', { exposure: 1.1, civilian: 'police' }),
    M('AST', 'Aviation Survival Technician (Rescue Swimmer)', 'aviation', { exposure: 1.3, minFitness: 70, selection: 0.4, grants: ['emt'] }),
    M('AMT', 'Aviation Maintenance Technician', 'aviation', { exposure: 0.6, civilian: 'aviation' }),
    M('HS', 'Health Services Technician', 'medic', { grants: ['emt'], civilian: 'ems' }),
    M('DC', 'Damage Controlman', 'engineer', { grants: ['ff1', 'hazmatOps'], civilian: 'fire' }),
    M('MK', 'Machinery Technician', 'engineer', { civilian: 'merchantMarine' }),
    M('IS', 'Intelligence Specialist', 'intel'),
    M('CMS', 'Cyber Mission Specialist', 'cyber', { civilian: 'tech' }),
    M('SK', 'Storekeeper', 'logistics'),
  ],
  officer: [
    M('DECK', 'Cutterman (Deck Watch Officer)', 'logistics', { exposure: 0.8, civilian: 'merchantMarine' }),
    M('AVI', 'Coast Guard Aviator', 'aviation', { pilot: true, minSmarts: 55, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation' }),
    M('RESP', 'Response Officer (Law Enforcement)', 'infantry', { exposure: 1.0 }),
    M('INTEL', 'Intelligence Officer', 'intel'),
    M('ENG', 'Naval Engineer', 'engineer'),
    M('JAG', 'Judge Advocate', 'legal', { direct: 'jag', civilian: 'law' }),
  ],
};

/** USPHS categories: every officer is a health professional with constructive credit for experience. */
const USPHS = {
  enlisted: [],
  officer: [
    M('MO', 'Medical Officer', 'medical', { direct: 'medical', exposure: 0, civilian: 'medical', desc: 'Physicians at the Indian Health Service, CDC, FDA, NIH and federal prisons.' }),
    M('NO', 'Nurse Officer', 'medical', { direct: 'nurse', exposure: 0, civilian: 'nursing' }),
    M('PHARM', 'Pharmacist Officer', 'medical', { direct: 'pharmacy', exposure: 0, civilian: 'pharmacy' }),
    M('ENG', 'Engineer Officer', 'publicHealth', { direct: 'engineer', civilian: 'engineering', desc: 'Water systems and sanitation on tribal lands; medical-device review at FDA.' }),
    M('EHO', 'Environmental Health Officer', 'publicHealth', { direct: 'environmental', civilian: 'environmental', desc: 'Outbreak investigations, food safety, toxic exposures.' }),
    M('SCI', 'Scientist Officer (Epidemic Intelligence Service)', 'publicHealth', { direct: 'scientist', desc: 'CDC disease detectives.' }),
    M('HSO', 'Health Services Officer (Behavioral Health)', 'publicHealth', { direct: 'behavioral', civilian: 'socialWork' }),
  ],
};

const STEM = ['engineering', 'computerScience', 'biology', 'environmentalScience', 'nursing', 'marineTransportation', 'aviation'];
/** NOAA Corps: STEM graduates who run the nation's research ships and hurricane-hunter aircraft. */
const NOAA = {
  enlisted: [],
  officer: [
    M('SHIP', 'Shipboard Officer (Deck Watch)', 'science', { majors: STEM, grants: ['mmc'], civilian: 'merchantMarine', desc: 'Fisheries surveys and ocean exploration at sea.' }),
    M('HYDRO', 'Hydrographic Survey Officer', 'science', { majors: STEM, desc: 'Map the seafloor for the nation\'s nautical charts.' }),
    M('AVI', 'NOAA Aviator (Hurricane Hunter)', 'aviation', { majors: STEM, exposure: 0.2, pilot: true, minSmarts: 55, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation', desc: 'Fly into hurricanes for the forecasters.' }),
    M('DIVE', 'Diving Officer', 'science', { majors: STEM, minFitness: 55, desc: 'Coral reef and shipwreck research dives.' }),
  ],
};

/**
 * Warrant officers: technical experts and (in the Army) most helicopter
 * pilots. `feeder` lists the enlisted specialties a candidate must come from
 * (none: open to anyone, like Army flight school, which even takes civilians).
 */
const WARRANT = {
  army: [
    M('153A', 'Rotary Wing Aviator (Warrant)', 'aviation', { pilot: true, minSmarts: 55, minFitness: 45, grants: ['commercialPilot', 'instrumentRating'], civilian: 'aviation', flight: true, desc: 'Army flight school: Black Hawks, Apaches and Chinooks. Civilians can apply straight in.' }),
    M('170A', 'Cyber Operations Technician', 'cyber', { minSmarts: 60, feeder: ['cyber', 'intel'], clearance: 'topSecret', civilian: 'tech' }),
    M('350F', 'All-Source Intelligence Technician', 'intel', { minSmarts: 55, feeder: ['intel'], clearance: 'topSecret' }),
    M('255A', 'Information Services Technician', 'logistics', { exposure: 0.4, feeder: ['logistics', 'cyber'], civilian: 'tech' }),
    M('311A', 'CID Special Agent', 'infantry', { exposure: 0.6, feeder: ['infantry'], civilian: 'police', desc: 'Felony investigations as an Army criminal investigator.' }),
    M('920A', 'Property Accounting Technician', 'logistics', { feeder: ['logistics'] }),
    M('180A', 'Special Forces Warrant Officer', 'infantry', { exposure: 2.0, minFitness: 60, sofOnly: 'greenBeret', desc: 'Assistant detachment commander of a Green Beret A-team.' }),
  ],
  marines: [
    M('0306', 'Infantry Weapons Officer (Gunner)', 'infantry', { minFitness: 55, feeder: ['infantry'] }),
    M('0204', 'Counterintelligence / HUMINT Officer', 'intel', { feeder: ['intel'], clearance: 'topSecret' }),
    M('1705', 'Cyberspace Warfare Development Officer', 'cyber', { minSmarts: 60, feeder: ['cyber', 'intel'], civilian: 'tech' }),
    M('3510', 'Motor Transport Maintenance Officer', 'logistics', { feeder: ['logistics'] }),
  ],
  navy: [
    M('715X', 'Special Warfare Technician', 'infantry', { exposure: 1.8, sofOnly: 'seal' }),
    M('784X', 'Cyber Warrior (CWO)', 'cyber', { minSmarts: 60, feeder: ['cyber', 'intel'], clearance: 'topSecret', civilian: 'tech' }),
    M('711X', 'Boatswain (CWO)', 'logistics', { feeder: ['logistics'], civilian: 'merchantMarine' }),
    M('733X', 'Aviation Maintenance Technician (CWO)', 'aviation', { feeder: ['aviation'], civilian: 'aviation' }),
  ],
  airforce: [
    M('17W', 'Cyber Warfare Warrant Officer', 'cyber', { minSmarts: 60, feeder: ['cyber', 'intel'], clearance: 'topSecret', civilian: 'tech', desc: 'The Air Force brought back warrant officers in 2024 for cyber and IT.' }),
  ],
  coastguard: [
    M('BOSN', 'Boatswain (CWO)', 'logistics', { feeder: ['infantry', 'logistics'], civilian: 'merchantMarine' }),
    M('ISM', 'Information Systems Management (CWO)', 'cyber', { feeder: ['cyber', 'logistics'], civilian: 'tech' }),
    M('INV', 'CGIS Special Agent (CWO)', 'infantry', { exposure: 0.5, feeder: ['infantry'], civilian: 'police' }),
  ],
};

const RAW = { army: ARMY, guard: ARMY, marines: MARINES, navy: NAVY, airforce: AIRFORCE, spaceforce: SPACEFORCE, coastguard: COASTGUARD, usphs: USPHS, noaa: NOAA };

/** Flat lookup: 'army.68W' → MOS entry (with id, branch, track). */
for (const [branch, list] of Object.entries(WARRANT)) RAW[branch] = { ...RAW[branch], warrant: list };
RAW.guard = { ...RAW.guard, warrant: WARRANT.army };

export const MOS = {};
for (const [branch, tracks] of Object.entries(RAW)) {
  for (const [track, list] of Object.entries(tracks)) {
    for (const m of list) {
      const id = `${branch}.${m.code}`;
      MOS[id] = { ...m, id, branch, track };
    }
  }
}

/**
 * Military jobs of their time: no helicopter mechanics before helicopters, no cyber operators
 * before the internet, no Green Berets before 1952. [pattern on the title or specialty, first year]
 */
const MOS_FROM = [
  [/cyber/i, 2009], [/Drone|Unmanned|\bUAS\b|\bRPA\b|MQ-/i, 2001], [/Information Technology|Computer|Network|Information Systems/i, 1980],
  [/Satellite|Space|Missile Warning|Orbital/i, 1960], [/Helicopter|UH-60|AH-64|CH-47|Rotary/i, 1955], [/Missile|ICBM|Patriot/i, 1950],
  [/Nuclear/i, 1950], [/Radar|Air Defense|Air Traffic/i, 1940], [/Special Forces|Green Beret/i, 1952], [/\bSEAL\b|Special Warfare/i, 1962],
  [/Pararescue|Paratroop|Airborne|Parachut|Combat Control/i, 1940], [/Tank|Armor|M1 |Abrams|Mechanized/i, 1917], [/Explosive Ordnance|\bEOD\b/i, 1942],
  [/Electronic Warfare|Sonar|Signals Intelligence|Cryptolog/i, 1917], [/Intelligence Analyst|Imagery/i, 1940], [/Paralegal|Religious Affairs/i, 1970],
  [/Aviator|Pilot|Aircraft|Aviation|Aircrew|Flight|Air Crew|Loadmaster/i, 1910], [/Submarine/i, 1900], [/Linguist/i, 1917], [/Seabee/i, 1942], [/Intelligence Specialist/i, 1940], [/Nurse/i, 1901],
];
/** Old names for old jobs: [pattern, title, used until]. */
const MOS_OLD_TITLES = [
  [/^Combat Medic Specialist$/, 'Hospital Steward', 1887], [/^Combat Medic Specialist$/, 'Hospital Corps Private', 1950], [/^Hospital Corpsman/, 'Sick Berth Attendant', 1916],
  [/^Motor Transport Operator$/, 'Wagoner', 1915], [/^Motor Transport Operator$/, 'Motor Transport Driver', 1950], [/^Military Police$/, 'Provost Guard', 1917],
  [/^Combat Engineer$/, 'Sapper', 1940], [/^Cannon Crewmember$/, 'Artilleryman', 1950], [/^Cavalry Scout$/, 'Cavalry Trooper', 1942], [/^Unit Supply Specialist$/, 'Quartermaster Clerk', 1950],
  [/^Logistics Specialist$/, 'Storekeeper', 2009], [/^Culinary Specialist$/, 'Ship\'s Cook', 2004], [/^Legalman$/, 'Yeoman', 1972],
  [/^Military Police Officer$/, 'Provost Officer', 1941], [/^Military Intelligence Officer$/, 'Intelligence Officer', 1962],
  [/^Infantry Officer$/, 'Officer of Infantry', 1920], [/^Engineer Officer$/, 'Officer of Engineers', 1920], [/^Logistics Officer$/, 'Quartermaster Officer', 1950],
];
/** A military job's title in the year being played. */
export function periodMosTitle(title) {
  const y = eraYear();
  if (y >= PRESENT) return title;
  return MOS_OLD_TITLES.find(([re, , until]) => re.test(title) && y < until)?.[1] ?? title;
}
const withTitle = (m) => { if (!m) return m; const t = periodMosTitle(m.title); return t === m.title ? m : { ...m, title: t }; };
export const mosInEra = (m) => {
  const y = eraYear();
  if (y >= PRESENT) return true;
  const text = `${m.title} ${m.specialty}`;
  return !MOS_FROM.some(([re, from]) => re.test(text) && y < from);
};
/** The jobs a branch and track offer in the year being played (all of them, if none fit). */
export const mosFor = (branch, track) => {
  const all = Object.values(MOS).filter((m) => m.branch === branch && m.track === track);
  const fit = all.filter(mosInEra);
  return (fit.length ? fit : all).map(withTitle);
};
export const mosOf = (svc) => (svc?.mos ? withTitle(MOS[svc.mos]) ?? null : null);

/** The first job in a broad specialty — used for old saves and specialty-only requests. */
export function defaultMos(branch, track, specialty) {
  const list = mosFor(branch, track).filter((m) => !m.direct && !m.selection);
  return list.find((m) => m.specialty === specialty) ?? null;
}

/* ------------------------------------------------------------------ */
/* Direct commissions: professionals enter at a rank that reflects     */
/* their civilian experience (constructive service credit).            */
/* ------------------------------------------------------------------ */

/*
 * Constructive service credit (DoDI 1312.03): professional school and
 * qualifying civilian experience count as years of commissioned service,
 * and the credit sets the entry grade the way time in service sets
 * promotion: O-2 at 2 years, O-3 at 4, O-4 at 10, O-5 at 16, O-6 at 22.
 * Each corps caps the result, and active duty caps lower than the
 * Reserve for most corps (the Army brought tech executives into the
 * Reserve as lieutenant colonels; senior surgeons can enter at O-6).
 *
 * credit(state) returns years of credit, or null if not qualified.
 * cap: { active, reserve } as 0-based grades (O-1 = 0).
 */
export const CREDIT_FOR_GRADE = [0, 2, 4, 10, 16, 22];
export const gradeForCredit = (years) => CREDIT_FOR_GRADE.reduce((g, need, i) => (years >= need ? i : g), 0);
const hasDegree = (state, programIds) => state.education.degrees.some((d) => programIds.includes(d.programId));

export const DIRECT_COMMISSIONS = {
  jag: {
    name: 'Judge Advocate General\'s Corps', school: 'the Direct Commission Course and JAG School', maxAge: 50,
    needs: 'A law degree and an active bar license',
    cap: { active: 3, reserve: 4 },
    credit(state) {
      if (!hasCredential(state, 'barLicense')) return null;
      return 3 + yearsInProfession(state, ['law', 'prosecution', 'publicDefender']);
    },
  },
  medical: {
    name: 'Medical Corps', school: 'the Direct Commission Course and Officer Basic', maxAge: 60,
    needs: 'An MD and a state medical license',
    cap: { active: 5, reserve: 5 },
    credit(state) {
      if (!hasCredential(state, 'medicalLicense')) return null;
      return 4 + yearsInProfession(state, ['medical']) + (hasCredential(state, 'boardCertified') ? 1 : 0);
    },
    bonus: 120000,
  },
  nurse: {
    name: 'Nurse Corps', school: 'the Direct Commission Course and Officer Basic', maxAge: 55,
    needs: 'An RN license (and, from 1980, a BSN)',
    cap: { active: 3, reserve: 4 },
    credit(state) {
      // Hospital-diploma nurses were commissioned until the services asked for a degree (about 1980; approximate).
      if (!hasCredential(state, 'rn') || (yearNow(state) >= 1980 && !meetsEducation(state, { level: 'bachelor' }))) return null;
      const advanced = hasCredential(state, 'crnaLicense') ? 3 : hasCredential(state, 'np') ? 1 : 0;
      return advanced + yearsInProfession(state, ['nursing', 'travelNursing']);
    },
    bonus: 30000,
  },
  pharmacy: {
    name: 'Medical Service Corps (Pharmacy)', school: 'the Direct Commission Course', maxAge: 55,
    needs: 'A Pharm.D. and a pharmacist license',
    cap: { active: 3, reserve: 4 },
    credit(state) {
      if (!hasCredential(state, 'pharmacistLicense')) return null;
      return 2 + yearsInProfession(state, ['pharmacy']);
    },
  },
  chaplain: {
    name: 'Chaplain Corps', school: 'the Chaplain Basic Officer Leader Course', maxAge: 55,
    needs: 'A Master of Divinity and two years of ordained ministry',
    cap: { active: 2, reserve: 3 },
    credit(state) {
      if (!hasDegree(state, ['seminary'])) return null;
      const yrs = yearsInProfession(state, ['clergy', 'catholicClergy', 'anglicanClergy']);
      if (yrs < 2) return null;
      return 2 + Math.floor(yrs / 2);
    },
  },
  engineer: {
    name: 'USPHS Engineer Category', school: 'the USPHS Officer Basic Course', maxAge: 55,
    needs: 'An engineering degree and an FE or PE license',
    cap: { active: 4, reserve: 4 },
    credit(state) {
      if (!hasCredential(state, 'fe') && !hasCredential(state, 'pe')) return null;
      return (meetsEducation(state, { level: 'master' }) ? 1 : 0) + (hasCredential(state, 'pe') ? 1 : 0) + yearsInProfession(state, ['engineering', 'publicWorks', 'dot']);
    },
  },
  environmental: {
    name: 'USPHS Environmental Health Category', school: 'the USPHS Officer Basic Course', maxAge: 55,
    needs: 'A bachelor\'s in environmental science, biology or engineering',
    cap: { active: 3, reserve: 3 },
    credit(state) {
      if (!meetsEducation(state, { level: 'bachelor', majors: ['environmentalScience', 'biology', 'engineering'] })) return null;
      const edu = state.education.degrees.some((d) => d.type === 'doctorate') ? 3 : meetsEducation(state, { level: 'master' }) ? 1 : 0;
      return edu + yearsInProfession(state, ['environmental', 'publicHealth']);
    },
  },
  scientist: {
    name: 'USPHS Scientist Category', school: 'the USPHS Officer Basic Course and the EIS summer course', maxAge: 55,
    needs: 'A Ph.D.',
    cap: { active: 4, reserve: 4 },
    credit(state) {
      if (!state.education.degrees.some((d) => d.type === 'doctorate')) return null;
      return 3 + yearsInProfession(state, ['university', 'research', 'nationalLab', 'environmental', 'regulatory', 'publicHealth']);
    },
  },
  behavioral: {
    name: 'USPHS Health Services Category', school: 'the USPHS Officer Basic Course', maxAge: 55,
    needs: 'An LCSW license',
    cap: { active: 4, reserve: 4 },
    credit(state) {
      if (!hasCredential(state, 'lcsw')) return null;
      return 2 + yearsInProfession(state, ['socialWork', 'cps']);
    },
  },
  sealift: {
    name: 'Strategic Sealift Officer Program', school: 'the Strategic Sealift Officer indoctrination course', maxAge: 42,
    needs: 'A merchant officer\'s licence (deck or engineering) or a maritime academy degree',
    cap: { active: 0, reserve: 4 },
    credit(state) {
      const lic = (id) => hasCredential(state, id);
      const academy = hasDegree(state, ['maritimeAcademy']);
      if (!academy && !lic('mateLicense') && !lic('engineerLicense')) return null;
      // Ensign out of the academy; a chief mate or chief engineer comes in a few grades up.
      const top = lic('masterLicense') || lic('chiefEngineerLicense') ? 10 : lic('chiefMateLicense') ? 4 : 0;
      return Math.max(top, Math.floor(yearsInProfession(state, ['merchantMarine']) / 3));
    },
  },
  cyber: {
    name: 'Cyber Direct Commission', school: 'the Direct Commission Course and Cyber School', maxAge: 50,
    needs: 'Four years in tech and a security certification (Security+, CISSP or cloud)',
    cap: { active: 2, reserve: 4 },
    credit(state) {
      const yrs = yearsInProfession(state, ['tech', 'cybersecurity', 'dataScience']);
      const cert = ['cissp', 'securityPlus', 'awsCert'].some((c) => hasCredential(state, c));
      if (yrs < 4 || !cert) return null;
      // Civilian tech experience counts at a discount; a graduate degree and the CISSP add a year each.
      return Math.floor(yrs * 0.6) + (meetsEducation(state, { level: 'master' }) ? 1 : 0) + (hasCredential(state, 'cissp') ? 1 : 0);
    },
  },
};
for (const dc of Object.values(DIRECT_COMMISSIONS)) {
  dc.grade = (state, component = 'reserve') => {
    const years = dc.credit(state);
    if (years == null) return null;
    return Math.min(gradeForCredit(years), dc.cap[component] ?? dc.cap.reserve);
  };
}

/** Entry grade (0-based) for a direct-commission job, or null if not qualified. */
export function directGrade(state, mos, component = 'reserve') {
  return mos?.direct ? DIRECT_COMMISSIONS[mos.direct].grade(state, component) : null;
}

/** Years of constructive credit and whether the corps' cap held the rank down. */
export function directCredit(state, mos, component = 'reserve') {
  if (!mos?.direct) return null;
  const dc = DIRECT_COMMISSIONS[mos.direct];
  const years = dc.credit(state);
  if (years == null) return null;
  const cap = dc.cap[component] ?? dc.cap.reserve;
  return { years, grade: Math.min(gradeForCredit(years), cap), capped: gradeForCredit(years) > cap, cap };
}

/** Starting enlisted grade from education and civilian credentials (0-based; E-1 = 0). */
export function enlistedStartGrade(state, branch, mos) {
  let grade = 0;
  if (meetsEducation(state, { level: 'bachelor' })) grade = branch === 'army' || branch === 'guard' ? 3 : 2;
  else if (meetsEducation(state, { level: 'associate' })) grade = 2;
  // JROTC (and Sea Cadets, for the sea services) graduates enlist a grade or two up.
  const jrotc = state.k12?.jrotcYears ?? 0;
  const sea = state.k12?.seaCadetYears ?? 0;
  if (jrotc >= 3 || (sea >= 2 && ['navy', 'coastguard'].includes(branch))) grade = Math.max(grade, 2);
  else if (jrotc >= 2 || sea >= 2) grade = Math.max(grade, 1);
  const skill = mos?.skill;
  if (skill && skill.credentials.some((c) => hasCredential(state, c))) grade = Math.max(grade, skill.grade);
  return grade;
}

/** Can this person take this job? Returns { ok, reason }. */
export function mosEligibility(state, mos, { smartsFloor = 0 } = {}) {
  // Roles not yet open to women in this country and year (military/WomenRoles.js).
  if (state.character?.gender === 'female') {
    const why = roleClosedToWomen(state.character.countryId ?? 'US', mos.branch, mos.specialty, yearNow(state));
    if (why) return { ok: false, reason: why };
    // Before the women's corps, only the nursing service.
    if (mos.direct !== 'nurse' && nursesOnly(state.character.countryId ?? 'US', mos.branch, yearNow(state))) return { ok: false, reason: 'Women serve only as nurses so far' };
  }
  const smarts = Math.max(mos.minSmarts ?? 0, smartsFloor);
  if (smarts && state.stats.smarts < smarts) return { ok: false, reason: `Needs ${smarts}+ smarts` };
  if (mos.minFitness && state.stats.fitness < mos.minFitness) return { ok: false, reason: `Needs ${mos.minFitness}+ fitness` };
  if (mos.majors && !meetsEducation(state, { level: 'bachelor', majors: mos.majors })) return { ok: false, reason: 'Needs a STEM bachelor\'s (science, engineering, math or computing)' };
  const branchMax = { usphs: 44, noaa: 42 }[mos.branch];
  if (mos.direct) {
    const dc = DIRECT_COMMISSIONS[mos.direct];
    const maxAge = Math.max(dc.maxAge, branchMax ?? 0);
    if (state.character.age > maxAge) return { ok: false, reason: `Direct commissions: age ${maxAge} or under` };
    if (directGrade(state, mos) == null) return { ok: false, reason: dc.needs };
  } else if (mos.track === 'officer' && (state.character.countryId ?? 'US') === 'US') {
    // (Abroad, each force's own officer ages apply at enlistment.)
    const max = branchMax ?? (joinAges(null, mos.branch, 'officer')?.[1] ?? 39) + state.military.history.reduce((n, h) => n + (h.yearsOfService ?? 0), 0);
    if (state.character.age > max) return { ok: false, reason: `Officers: age 19–${max}` };
  }
  return { ok: true };
}

/** The oldest anyone can take a direct commission (with an age waiver). */
export const DIRECT_MAX_AGE = Math.max(...Object.values(DIRECT_COMMISSIONS).map((d) => d.maxAge));

/** Is anyone over 39 eligible for some direct commission in this branch? */
export function hasDirectPath(state, branch) {
  return mosFor(branch, 'officer').some((m) => m.direct && mosEligibility(state, m).ok);
}

/** The closest job in another branch or track (same corps, else same specialty). */
/** The uniformed services that aren't armed forces (and their equivalents abroad). */
export const HEALTH_AND_OCEAN = ['usphs', 'noaa'];
/**
 * An officer's nearest specialty across the line between the armed forces and the USPHS / NOAA
 * Corps: a doctor stays a doctor, a pilot a pilot, an engineer an engineer, a ship's officer a
 * ship's officer; NOAA takes STEM officers into hydrographic survey. Null: no equivalent.
 */
export function crossMos(svc, branch) {
  const old = mosOf(svc);
  const list = mosFor(branch, 'officer');
  if (!old) return null;
  const engineer = (m) => m.specialty === 'engineer' || m.direct === 'engineer';
  const ship = (m) => /\.(SHIP|DECK|1110)$/.test(m.id);
  return (old.direct && list.find((m) => m.direct === old.direct))
    ?? (old.pilot ? list.find((m) => m.pilot) : null)
    ?? (engineer(old) ? list.find(engineer) : null)
    ?? (ship(old) || old.specialty === 'science' ? list.find(ship) : null)
    ?? (['medical', 'medic', 'publicHealth'].includes(old.specialty) ? list.find((m) => ['medical', 'medic', 'publicHealth'].includes(m.specialty) && !m.direct) : null)
    ?? (branch === 'noaa' ? list.find((m) => m.id.endsWith('.HYDRO')) : null)
    ?? null;
}

export function equivalentMos(svc, branch, track = svc.track) {
  const old = mosOf(svc);
  const list = mosFor(branch, track);
  return (old && list.find((m) => m.title === old.title))
    ?? (old?.direct && list.find((m) => m.direct === old.direct))
    ?? list.find((m) => m.specialty === svc.specialty && !m.direct && !m.selection)
    ?? null;
}
