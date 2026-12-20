/**
 * Which states have which county offices (shared by the county careers and the elected offices;
 * no imports, so either can load first).
 *
 * Coroners: states with a statewide or otherwise appointed medical examiner system have no
 * elected county coroners. County government: D.C. has none, and Connecticut (1960) and Rhode
 * Island never kept county offices of this kind; Alaska has boroughs, not counties. Constables with deputies of their own are elected
 * by precinct in Texas and Arizona. Trial judges are appointed, not elected, in the states listed.
 * These are today's arrangements; several states changed systems during the twentieth century
 * (dates not modelled).
 */
export const NO_CORONER_STATES = ['CT', 'DC', 'DE', 'MA', 'MD', 'ME', 'NH', 'NJ', 'NM', 'OK', 'RI', 'UT', 'VA', 'VT'];
export const NO_COUNTY_STATES = ['CT', 'DC', 'RI'];
/** For the elected offices: Connecticut's go in 1960 and Alaska has none (politics/PoliticsOfTheDay.js NO_SUCH_OFFICE). */
export const NO_COUNTY_OFFICE_STATES = ['DC', 'RI'];
export const CONSTABLE_STATES = ['TX', 'AZ'];
export const APPOINTED_BENCH_STATES = ['CT', 'DE', 'HI', 'MA', 'ME', 'NH', 'NJ', 'RI', 'SC', 'VA', 'VT'];
