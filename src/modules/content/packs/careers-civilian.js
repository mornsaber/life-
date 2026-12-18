/**
 * Civilian careers inside the uniformed agencies: the people who aren't sworn officers,
 * firefighters or soldiers but without whom the service doesn't run.
 *
 *   policeStaff     records, front counter, community service officers (US, from 1967) and police
 *                   community support officers (England and Wales, from 2002), crime and intelligence
 *                   analysts (from the 1970s), up to the civilian director of administration
 *   crimeScene      evidence and crime-scene technicians: the identification bureau's photographers
 *                   and fingerprint clerks first, civilian CSIs from the 1970s
 *   fireCivilian    fire prevention specialists, plans examiners, fire protection engineers and the
 *                   department's emergency planners and administrators
 *   defenseCivilian the defence department's civilian workforce: depots, shipyards, arsenals and
 *                   headquarters (the US Army and Navy's civilians, the War Department's clerks, the
 *                   General Schedule from 1949, the Department of Defense from 1947)
 *
 * Which rungs exist is the law's business (politics/StatuteBook.js, changeable by a bill): a rung
 * marked `statute` is skipped on the way up until that law is in force: civilian analysts and
 * managers after civilianisation, community support officers after their act, civilian fire
 * safety officers after the fire prevention acts, a senior executive service after its reform.
 *
 * They are hired by the same agency as the sworn staff (org/OrgTypes.js: the police department's
 * civilian divisions, the defence department's installations), so a civilian analyst works for the
 * same chief and the same organisation chart. Ladders and period words (world/PeriodRungs.js)
 * follow the US; abroad each country's local names come from world/LocalAgencies.js and
 * world/NationalAgencies.js.
 */
const LOCAL = { sector: 'municipal', background: 'strict', exam: 'municipal' };

const careers = {
  policeStaff: {
    ...LOCAL,
    id: 'policeStaff', name: 'Police Civilian Staff', icon: '🗂️', payMultiplier: 0.82, minAge: 18,
    union: { chance: 0.55, name: 'Police Civilian Employees Association', strike: false },
    benefits: { pension: 'municipal' },
    employerName: (city) => `${city} Police Department`,
    entry: { education: { level: 'highschool' } },
    ladder: [
      ['clerk', 'Police Records Clerk', 2],
      ['senior', 'Senior Records Specialist', 4],
      ['analyst', 'Crime Analyst', 5, { track: 'ic', minSize: 'medium', statute: 'policeCivilians' }],
      ['seniorAnalyst', 'Senior Crime Analyst', 6, { track: 'ic', minSize: 'large', statute: 'policeCivilians' }],
      ['supervisor', 'Records & Support Supervisor', 5, { track: 'mgmt', abilities: ['supervise'], reports: 12 }],
      ['manager', 'Civilian Services Manager', 6, { track: 'mgmt', minSize: 'medium', abilities: ['supervise', 'budget'], reports: 40, statute: 'policeCivilians' }],
      ['director', 'Director of Administrative Services', 8, { track: 'mgmt', minSize: 'large', abilities: ['supervise', 'hire', 'budget', 'delegate', 'policy'], reports: 200, statute: 'policeCivilians' }],
    ],
  },

  // Uniformed civilian patrol: America's community service officers (after the 1967 President's
  // Commission) and England and Wales's police community support officers (2002), on the beat
  // without a constable's powers. Their own grades; abroad the names come from world/LocalAgencies.js.
  communityOfficer: {
    ...LOCAL,
    id: 'communityOfficer', name: 'Community Service Officer', icon: '🦺', payMultiplier: 0.78, minAge: 18,
    union: { chance: 0.55, name: 'Police Civilian Employees Association', strike: false },
    benefits: { pension: 'municipal' },
    employerName: (city) => `${city} Police Department`,
    entry: { education: { level: 'highschool' } },
    ladder: [
      ['trainee', 'Community Service Officer Trainee', 2],
      ['officer', 'Community Service Officer', 3, { years: 1 }],
      ['senior', 'Senior Community Service Officer', 4, { years: 4 }],
      ['supervisor', 'Community Service Officer Supervisor', 5, { track: 'mgmt', abilities: ['supervise'], reports: 12 }],
      ['coordinator', 'Community Services Coordinator', 6, { track: 'mgmt', minSize: 'medium', abilities: ['supervise', 'budget'], reports: 40 }],
    ],
  },

  crimeScene: {
    ...LOCAL,
    id: 'crimeScene', name: 'Crime Scene & Evidence', icon: '🧤', payMultiplier: 0.95, minAge: 20,
    union: { chance: 0.5, name: 'Police Civilian Employees Association', strike: false },
    benefits: { pension: 'municipal' },
    employerName: (city) => `${city} Police Department — Crime Scene Unit`,
    entry: { education: { level: 'highschool' } },
    ladder: [
      ['evidence', 'Evidence Technician', 3],
      ['tech', 'Crime Scene Technician', 4, { years: 1 }],
      ['csi', 'Crime Scene Investigator', 5, { statute: 'policeCivilians' }],
      ['latent', 'Latent Print Examiner', 6, { track: 'ic', minSize: 'medium', statute: 'policeCivilians' }],
      ['senior', 'Senior Crime Scene Investigator', 6, { track: 'ic', statute: 'policeCivilians' }],
      ['supervisor', 'Crime Scene Unit Supervisor', 6, { track: 'mgmt', abilities: ['supervise'], reports: 10, statute: 'policeCivilians' }],
      ['manager', 'Forensic Services Manager', 7, { track: 'mgmt', minSize: 'large', abilities: ['supervise', 'hire', 'budget'], reports: 40, statute: 'policeCivilians' }],
    ],
  },

  fireCivilian: {
    ...LOCAL,
    id: 'fireCivilian', name: 'Fire Service Civilian Staff', icon: '📐', payMultiplier: 0.95, minAge: 18,
    union: { chance: 0.45, name: 'Fire Department Civilian Employees', strike: false },
    benefits: { pension: 'municipal' },
    employerName: (city) => `${city} Fire Department`,
    entry: { education: { level: 'highschool' } },
    ladder: [
      ['clerk', 'Fire Department Administrative Assistant', 2],
      ['prevention', 'Fire Prevention Specialist', 3, { statute: 'fireSafetyCivilians' }],
      ['inspector', 'Fire Inspector (civilian)', 4, { years: 1, statute: 'fireSafetyCivilians' }],
      ['plans', 'Fire Plans Examiner', 5, { track: 'ic', statute: 'fireSafetyCivilians' }],
      ['engineer', 'Fire Protection Engineer', 6, { track: 'ic', minSize: 'medium', statute: 'fireSafetyCivilians' }],
      ['planner', 'Emergency Management Planner', 5, { track: 'ic', minSize: 'medium' }],
      ['manager', 'Fire Department Administrative Manager', 6, { track: 'mgmt', abilities: ['supervise', 'budget'], reports: 20 }],
      ['director', 'Deputy Director of Administration', 7, { track: 'mgmt', minSize: 'large', abilities: ['supervise', 'hire', 'budget', 'delegate'], reports: 80 }],
    ],
  },

  defenseCivilian: {
    sector: 'federal', sizes: { large: 1, enterprise: 1 }, background: 'strict', exam: 'federal',
    id: 'defenseCivilian', name: 'Defense Department Civilian', icon: '🗃️', payMultiplier: 1.0, minAge: 18,
    union: { chance: 0.35, name: 'American Federation of Government Employees', strike: false },
    benefits: { pension: 'fers' },
    employers: ['Department of the Army (civilian)', 'Department of the Navy (civilian)', 'Department of the Air Force (civilian)', 'Defense Logistics Agency'],
    entry: { education: { level: 'highschool' } },
    ladder: [
      ['clerk', 'Supply Clerk (GS-4)', 2],
      ['specialist', 'Logistics Management Specialist (GS-7)', 3, { years: 1 }],
      ['analyst', 'Program Analyst (GS-11)', 5],
      ['senior', 'Senior Program Analyst (GS-13)', 6, { track: 'ic' }],
      ['contracting', 'Contracting Officer (GS-13)', 6, { track: 'ic', minSize: 'enterprise' }],
      ['supervisor', 'Supervisory Program Manager (GS-14)', 7, { track: 'mgmt', abilities: ['supervise', 'budget'], reports: 30 }],
      ['chief', 'Division Chief (GS-15)', 8, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'delegate'], reports: 150 }],
      ['ses', 'Senior Executive Service (Deputy Assistant Secretary)', 10, { statute: 'seniorExecutiveService', track: 'mgmt', minSize: 'enterprise', abilities: ['supervise', 'hire', 'budget', 'delegate', 'policy', 'sign'], reports: 2000 }],
    ],
  },
};

export default { id: 'careers-civilian', version: 1, careers };
