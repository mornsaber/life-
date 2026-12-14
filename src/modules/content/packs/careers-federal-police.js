/**
 * Federal uniformed police: the forces that guard the federal city and federal property. In
 * Washington, D.C. each is its own department (world/CityAgencies.js names them by year): the U.S.
 * Park Police, the Capitol Police, the Secret Service Uniformed Division, the Supreme Court Police,
 * the Library of Congress Police, the Pentagon's force. Elsewhere, the Federal Protective Service at
 * federal buildings and the VA Police at veterans' hospitals.
 *
 * Officers, not special agents: a police academy at FLETC, patrol and posts, sergeants and
 * lieutenants, and a chief appointed by the agency (the Capitol Police Board, the Secretary of the
 * Interior, the Director of the Secret Service).
 */
import { L } from '../../career/Ladder.js';
import { yearNow, getEraState } from '../../world/Eras.js';

const careers = {
  federalPolice: {
    id: 'federalPolice', name: 'Federal Police (uniformed)', icon: '🏛️', sector: 'federal', exam: 'federal', background: 'strict', payMultiplier: 1.08, minAge: 21,
    countries: ['US'], academy: 'fletc',
    sizes: { large: 2, enterprise: 1 },
    union: { chance: 0.7, name: 'Fraternal Order of Police (federal lodge)', strike: false },
    benefits: { pension: 'fers' },
    // Outside a city roster: the guards of federal buildings and of veterans' hospitals.
    employerName: (city, rng) => {
      const y = yearNow(getEraState() ?? { character: { birthYear: 2000, age: 25 } });
      return rng.pick(y >= 1971 ? [`Federal Protective Service — ${city}`, `VA Police — ${city} VA Medical Center`] : [`Federal Guard Force (General Services Administration) — ${city}`]);
    },
    entry: { education: { level: 'highschool' }, credentials: ['driverLicense'], fitness: 45 },
    valued: ['cit', 'emt', 'fto'],
    levels: [
      L('recruit', 'Police Officer Recruit', 3, { years: 1 }),
      L('officer', 'Police Officer', 4, { abilities: ['arrest'], years: 3 }),
      L('senior', 'Private First Class', 5, { abilities: ['arrest'] }),
      L('detective', 'Investigator', 6, { track: 'ic', abilities: ['arrest', 'audit'] }),
      L('sergeant', 'Sergeant', 5, { track: 'mgmt', abilities: ['arrest', 'supervise'], reports: 10 }),
      L('lieutenant', 'Lieutenant', 6, { track: 'mgmt', abilities: ['arrest', 'supervise', 'command'], reports: 30 }),
      L('captain', 'Captain', 7, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'command'], reports: 90 }),
      L('major', 'Inspector', 8, { track: 'mgmt', abilities: ['supervise', 'hire', 'budget', 'command'], reports: 250 }),
      L('deputyChief', 'Deputy Chief', 8, { track: 'mgmt', minSize: 'large', req: { education: { level: 'bachelor' } }, abilities: ['supervise', 'hire', 'budget', 'delegate'], reports: 500 }),
      L('chief', 'Chief of Police', 9, { track: 'mgmt', minSize: 'large', req: { education: { level: 'bachelor' } }, appointed: true, abilities: ['supervise', 'hire', 'budget', 'delegate', 'exec', 'policy'], reports: 1500 }),
    ],
  },
};

export default { id: 'careers-federal-police', version: 1, careers };
