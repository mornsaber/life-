/**
 * The many agencies of New York and Washington, year by year (data in CityAgencies.js):
 *   - an agency renamed keeps you, under its new name (the Executive Protective Service becomes the
 *     Secret Service Uniformed Division in 1977);
 *   - an agency merged takes you with it (the Housing and Transit police into the NYPD in 1995, the
 *     city's EMS into the FDNY in 1996, the Library of Congress Police into the Capitol Police in 2009),
 *     with its new ranks;
 *   - a career the city doesn't have (a sheriff, a state police in the District) is closed there.
 */
import { addEraWorkRule, yearNow } from './Eras.js';
import { agencyById, agencyName, successorOf, noneHere } from './CityAgencies.js';
import { getProfession } from '../career/JobTrees.js';
import { levelById } from '../career/Ladder.js';
import { applyLevel } from '../career/CareerEngine.js';

addEraWorkRule((state, profession) => noneHere(state.character?.regionId, profession?.template ?? profession?.id));

function agencyYear(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const a = agencyById(job?.employer?.agencyId);
  if (!a) return;
  const y = yearNow(state);
  const now = agencyName(a, y);
  if (now) {
    if (now !== job.employer.name) {
      const was = job.employer.name;
      job.employer.name = now;
      ctx.log(`${was} became the ${now}.`, '🏛️', 'info');
    }
    return;
  }
  const next = successorOf(a, y);
  if (!next) return;
  const was = job.employer.name;
  job.employer = { ...job.employer, name: agencyName(next, y), agencyId: next.id, size: next.size };
  if (next.titles) {
    job.titleMap = { ...next.titles };
    job.employer.titleMap = { ...next.titles };
    const level = levelById(getProfession(job.professionId), job.levelId);
    if (level) { const { yearsInLevel } = job; applyLevel(job, level); job.yearsInLevel = yearsInLevel; }
  }
  ctx.log(`The ${was} was merged into the ${job.employer.name}. Your seniority came with you; your rank is now ${job.title}.`, '🏛️', 'milestone');
}

export const CityAgencyModule = {
  id: 'cityAgency',
  // After the career's year (30).
  order: 30.3,
  onAgeUp(ctx) { agencyYear(ctx); },
};
