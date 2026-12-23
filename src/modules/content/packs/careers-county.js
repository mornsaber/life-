/**
 * The county courthouse: the careers under the elected county offices (politics/Offices.js) and
 * the state trial bench. Each office's holder is the head of one of these ladders while in office
 * (politics/SheriffOffice.js), as the Sheriff heads the Sheriff's Office:
 *
 *   judiciary        the state trial bench: court commissioners and magistrates are hired; a trial
 *                    judgeship comes by election (or, where judges are appointed, by the governor)
 *   coroner          death investigators and the county Coroner (where the county has one: states
 *                    with a statewide or appointed medical examiner system have none)
 *   constable        Texas and Arizona precinct constables: licensed peace officers who serve
 *                    civil process and warrants, with deputies of their own
 *   countyClerk      records, deeds, marriage licences and (in many states) elections
 *   countyTreasurer  property-tax collection and the county's cash and investments
 *
 * The top rung of each is the office itself: reached only by winning (or being appointed to) it.
 */
import { L } from '../../career/Ladder.js';
import { yearsInProfession } from '../../../core/State.js';
import { COMMON_LAW } from '../../world/JudicialLadders.js';
import { NO_CORONER_STATES, NO_COUNTY_STATES, CONSTABLE_STATES } from '../../politics/CountyStates.js';

export { NO_CORONER_STATES, NO_COUNTY_STATES, CONSTABLE_STATES };

const COUNTY = { sector: 'municipal', countries: ['US'], background: 'standard', exam: 'municipal' };


const ALL_STATES = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'];
const except = (list) => ALL_STATES.filter((s) => !list.includes(s));

/** What each state calls its general trial court (New York's is, confusingly, the Supreme Court). */
const COURT_NAMES = {
  'Superior Court': ['AZ', 'CA', 'CT', 'DE', 'GA', 'IN', 'MA', 'ME', 'NC', 'NH', 'NJ', 'RI', 'VT', 'WA', 'DC', 'AK'],
  'Circuit Court': ['AL', 'AR', 'FL', 'HI', 'IL', 'KY', 'MD', 'MI', 'MO', 'MS', 'OR', 'SD', 'TN', 'VA', 'WI', 'WV'],
  'Court of Common Pleas': ['OH', 'PA', 'SC'],
  'Supreme Court': ['NY'],
};
export const trialCourtName = (stateId) => Object.entries(COURT_NAMES).find(([, l]) => l.includes(stateId))?.[0] ?? 'District Court';
const trialCourt = (city, stateId) => (stateId === 'DC' ? 'Superior Court of the District of Columbia' : `${city} County ${trialCourtName(stateId)}`);

const careers = {
  judiciary: {
    // Every country has a bench (its own ladder abroad: world/JudicialLadders.js).
    ...COUNTY, countries: null, sector: 'state', id: 'judiciary', name: 'State Judiciary', icon: '⚖️', payMultiplier: 1.15, minAge: 30, background: 'strict', exam: null,
    benefits: { pension: 'stateGov', ssCovered: true },
    employerName: (city, _rng, _stateName, stateId) => trialCourt(city, stateId),
    entry: { education: { program: 'jd' }, credentials: ['barLicense'] },
    // In the common-law countries the bench is filled from the senior bar: years in practice first.
    eligible: (state) => {
      const cc = state?.character?.countryId ?? 'US';
      if (cc === 'US' || !COMMON_LAW.includes(cc)) return { ok: true };
      return yearsInProfession(state, ['law', 'prosecution', 'publicDefender', 'intlJustice']) >= 7 ? { ok: true } : { ok: false, reason: 'Seven years in practice at the bar first: judges here are appointed from experienced lawyers' };
    },
    ladder: [
      ['hearingOfficer', 'Hearing Officer', 6, { req: { credentials: ['barLicense'] }, abilities: ['represent'] }],
      ['commissioner', 'Court Commissioner', 7, { req: { credentials: ['barLicense'] }, abilities: ['represent', 'sign'] }],
      ['magistrate', 'Magistrate Judge', 7, { req: { credentials: ['barLicense'] }, abilities: ['sign'] }],
      ['judge', 'Judge', 8, { appointed: true, abilities: ['sign', 'policy'] }],
      ['presidingJudge', 'Presiding Judge', 9, { track: 'mgmt', appointed: true, abilities: ['sign', 'supervise', 'policy'], reports: 40 }],
    ],
  },

  coroner: {
    ...COUNTY, id: 'coroner', name: 'County Coroner\'s Office', icon: '🩻', payMultiplier: 0.9, minAge: 21, provinces: except([...NO_CORONER_STATES, 'AK']),
    union: { chance: 0.3, name: 'AFSCME County Employees', strike: false },
    employerName: (city) => `${city} County Coroner's Office`,
    entry: { education: { level: 'highschool' } },
    valued: ['emt'],
    ladder: [
      ['investigator', 'Death Investigator', 3, { abilities: ['inspect'] }],
      ['senior', 'Senior Death Investigator', 4, { req: { education: { level: 'associate' } }, abilities: ['inspect', 'audit'] }],
      ['pathologist', 'Forensic Pathologist', 8, { track: 'ic', req: { credentials: ['medicalLicense'] }, abilities: ['inspect', 'sign'] }],
      ['chiefInvestigator', 'Chief Investigator', 5, { track: 'mgmt', abilities: ['inspect', 'supervise'], reports: 10 }],
      ['chiefDeputy', 'Chief Deputy Coroner', 6, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'sign'], reports: 30 }],
      ['coroner', 'Coroner', 8, { track: 'mgmt', appointed: true, abilities: ['supervise', 'budget', 'delegate', 'sign', 'policy'], reports: 40 }],
    ],
  },

  constable: {
    ...COUNTY, id: 'constable', name: 'Constable\'s Office (precinct)', icon: '⭐', payMultiplier: 0.85, minAge: 21, provinces: CONSTABLE_STATES, background: 'strict', exam: 'publicSafety',
    union: { chance: 0.3, name: 'Deputy Constables\' Association', strike: false },
    benefits: { pension: 'publicSafety', ssCovered: true },
    employerName: (city, rng) => `${city} County Constable, Precinct ${rng ? rng.int(1, 8) : 1}`,
    entry: { education: { level: 'highschool' }, credentials: ['driverLicense'], fitness: 40 },
    valued: ['postReserve', 'cit'],
    levels: [
      L('recruit', 'Deputy Constable Recruit', 3, { years: 1 }),
      L('deputy', 'Deputy Constable', 4, { entry: true, req: { credentials: ['post'] }, abilities: ['arrest'], years: 3 }),
      L('civil', 'Civil Process Deputy', 4, { abilities: ['arrest'] }),
      L('investigator', 'Constable\'s Investigator', 5, { track: 'ic', abilities: ['arrest', 'audit'] }),
      L('sergeant', 'Sergeant', 5, { track: 'mgmt', abilities: ['arrest', 'supervise'], reports: 8 }),
      L('lieutenant', 'Lieutenant', 6, { track: 'mgmt', abilities: ['arrest', 'supervise', 'command'], reports: 25 }),
      L('chiefDeputy', 'Chief Deputy', 7, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'command'], reports: 80 }),
      L('constable', 'Constable', 8, { track: 'mgmt', appointed: true, abilities: ['arrest', 'supervise', 'budget', 'delegate', 'policy'], reports: 120 }),
    ],
  },

  countyClerk: {
    ...COUNTY, id: 'countyClerk', name: 'County Clerk\'s Office', icon: '📚', payMultiplier: 0.8, minAge: 18, provinces: except([...NO_COUNTY_STATES, 'AK']),
    union: { chance: 0.4, name: 'AFSCME County Employees', strike: false },
    employerName: (city) => `${city} County Clerk's Office`,
    entry: { education: { level: 'highschool' } },
    ladder: [
      ['clerk', 'Deputy County Clerk', 2],
      ['recorder', 'Recording Clerk (Deeds)', 3, { abilities: ['audit'] }],
      ['elections', 'Elections Coordinator', 4, { track: 'ic', abilities: ['audit'] }],
      ['supervisor', 'Clerk Supervisor', 4, { track: 'mgmt', abilities: ['supervise'], reports: 10 }],
      ['chiefDeputy', 'Chief Deputy Clerk', 6, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'sign'], reports: 40 }],
      ['countyClerk', 'County Clerk', 7, { track: 'mgmt', appointed: true, abilities: ['supervise', 'budget', 'delegate', 'sign', 'policy'], reports: 60 }],
    ],
  },

  countyTreasurer: {
    ...COUNTY, id: 'countyTreasurer', name: 'County Treasurer\'s Office', icon: '🏦', payMultiplier: 0.85, minAge: 18, provinces: except([...NO_COUNTY_STATES, 'AK']),
    union: { chance: 0.35, name: 'AFSCME County Employees', strike: false },
    employerName: (city) => `${city} County Treasurer's Office`,
    entry: { education: { level: 'highschool' } },
    valued: ['cpa', 'cgfm'],
    ladder: [
      ['taxClerk', 'Tax Collection Clerk', 2],
      ['accountant', 'Treasury Accountant', 4, { req: { education: { level: 'bachelor' } }, abilities: ['audit'] }],
      ['investment', 'Investment Officer', 6, { track: 'ic', req: { education: { level: 'bachelor' } }, abilities: ['audit'] }],
      ['supervisor', 'Collections Supervisor', 4, { track: 'mgmt', abilities: ['supervise'], reports: 10 }],
      ['chiefDeputy', 'Chief Deputy Treasurer', 6, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'sign'], reports: 30 }],
      ['treasurer', 'County Treasurer', 7, { track: 'mgmt', appointed: true, abilities: ['supervise', 'budget', 'delegate', 'sign', 'policy'], reports: 40 }],
    ],
  },
};

export default { id: 'careers-county', version: 1, careers };
