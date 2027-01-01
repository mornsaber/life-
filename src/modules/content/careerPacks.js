/**
 * Career packs, compiled into the profession catalog (career/JobTrees.js merges them in).
 * Kept apart from the event packs so the career catalog doesn't pull in the people and
 * life modules the events need.
 */
import { compileCareer, validateCareer } from './Careers.js';
import { CREDENTIALS } from '../credentials/CredentialRegistry.js';
import careersPrivate from './packs/careers-private.js';
import careersMore from './packs/careers-more.js';
import careersAllied from './packs/careers-allied.js';
import careersTransport from './packs/careers-transport.js';
import careersAcademic from './packs/careers-academic.js';
import careersAirport from './packs/careers-airport.js';
import careersForeignForces from './packs/careers-foreign-forces.js';
import careersReligiousOrders from './packs/careers-religious-orders.js';
import careersColonial from './packs/careers-colonial.js';
import careersFuture from './packs/careers-future.js';
import careersPeriod from './packs/careers-period.js';
import careersGendarmerie from './packs/careers-gendarmerie.js';
import careersTransit from './packs/careers-transit.js';
import careersEngineering from './packs/careers-engineering.js';
import careersJustice from './packs/careers-justice.js';
import careersCounty from './packs/careers-county.js';
import careersCivilian from './packs/careers-civilian.js';
import careersWorkforce from './packs/careers-workforce.js';
import careersHealthScience from './packs/careers-health-science.js';
import careersTrades from './packs/careers-trades.js';
import careersMunicipal from './packs/careers-municipal.js';
import careersState from './packs/careers-state.js';
import careersFederal from './packs/careers-federal.js';
import careersGovernment from './packs/careers-government.js';
import careersContractors from './packs/careers-contractors.js';
import careersIntel from './packs/careers-intel.js';
import careersIntlOrgs from './packs/careers-intl-orgs.js';
import careersPlaces from './packs/careers-places.js';
import careersCrafts from './packs/careers-crafts.js';
import careersFederalPolice from './packs/careers-federal-police.js';
import careersPublic from './packs/careers-public.js';
import careersNgo from './packs/careers-ngo.js';
import careersFashion from './packs/careers-fashion.js';
import careersRailwayStations from './packs/careers-railway-stations.js';
import careersDaywork from './packs/careers-daywork.js';

export const CAREER_PACKS = [careersCrafts, careersCivilian, careersPrivate, careersMore, careersAllied, careersTransport, careersAcademic, careersAirport, careersForeignForces, careersReligiousOrders, careersColonial, careersFuture, careersPeriod, careersGendarmerie, careersTransit, careersEngineering, careersJustice, careersCounty, careersWorkforce, careersHealthScience, careersTrades, careersMunicipal, careersState, careersFederal, careersGovernment, careersContractors, careersIntel, careersIntlOrgs, careersPlaces, careersFederalPolice, careersPublic, careersNgo];
CAREER_PACKS.push(careersFashion);
CAREER_PACKS.push(careersRailwayStations);
CAREER_PACKS.push(careersDaywork);

export const CAREER_PROBLEMS = [];
export const PACK_PROFESSIONS = {};
for (const pack of CAREER_PACKS) {
  for (const [id, def] of Object.entries(pack.careers ?? {})) {
    const problems = validateCareer(id, def, { known: new Set(Object.keys(PACK_PROFESSIONS)), credentials: CREDENTIALS });
    if (problems.length) { CAREER_PROBLEMS.push(...problems.map((p) => `${pack.id}: ${p}`)); continue; }
    PACK_PROFESSIONS[id] = compileCareer(id, def);
  }
}

/** The public-service catalogs by level of government, as packs (the job board and Gov view list them apart). */
const pick = (pack) => Object.fromEntries(Object.keys(pack.careers).map((id) => [id, PACK_PROFESSIONS[id]]).filter(([, p]) => p));
export const MUNICIPAL_PROFESSIONS = pick(careersMunicipal);
export const STATE_PROFESSIONS = pick(careersState);
export const FEDERAL_PROFESSIONS = pick(careersFederal);
export const CONTRACTOR_PROFESSIONS = pick(careersContractors);
export const INTL_ORG_PROFESSIONS = pick(careersIntlOrgs);
