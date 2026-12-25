/**
 * Where an inventor files, by country and year, and who owns what an employee invents.
 *
 *   Offices      The patent office of the day (the U.S. Patent Office 1836, Britain's 1852, the
 *                Kaiserliches Patentamt 1877, Japan's 1885...), whether it examined applications
 *                or registered them "sans garantie du gouvernement" (France), the term it gave,
 *                and the countries that had no patents at all: the Netherlands abolished them
 *                1869–1912, Switzerland had none before 1888, the early Soviet state and Mao's
 *                China gave inventors a certificate and a reward instead of a monopoly.
 *   Employees    By the twentieth century a research worker's contract handed every invention to
 *                the employer (Bell Labs paid its staff a dollar a patent). Some countries made
 *                the employer pay: Germany's employee inventions act (1957), Britain's Patents
 *                Act 1977 (compensation for an "outstanding benefit"), Japan's "reasonable
 *                remuneration" (Article 35, since 1921).
 */
import { yearNow } from '../world/Eras.js';

const cc = (s) => s.character?.countryId ?? 'US';

/**
 * Offices by country: [untilYear, { name, kind, term, exam, feeMult }]. kind: 'patent' | 'none' |
 * 'certificate' (the state takes the invention; the inventor gets a reward). The first row whose
 * untilYear is after the year applies.
 */
const OFFICES = {
  US: [
    [1793, { name: 'the Patent Board in Philadelphia', kind: 'patent', term: 14, exam: true, feeMult: 0.5 }],
    // 1793–1836: patents were registered by the State Department without examination.
    [1836, { name: 'the State Department (patents registered unexamined)', kind: 'patent', term: 14, exam: false, feeMult: 0.5 }],
    [1861, { name: 'the U.S. Patent Office', kind: 'patent', term: 14, exam: true, feeMult: 0.6 }],
    [1975, { name: 'the U.S. Patent Office', kind: 'patent', term: 17, exam: true, feeMult: 1 }],
    [1995, { name: 'the U.S. Patent and Trademark Office', kind: 'patent', term: 17, exam: true, feeMult: 1 }],
    [9999, { name: 'the U.S. Patent and Trademark Office', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  GB: [
    // Before 1852 a patent passed through seven offices under the Crown and cost hundreds of pounds.
    [1852, { name: 'the Crown, by letters patent', kind: 'patent', term: 14, exam: false, feeMult: 6 }],
    [1884, { name: 'the Patent Office', kind: 'patent', term: 14, exam: false, feeMult: 2 }],
    // The Patents Act 1902 brought a search for novelty from 1905.
    [1905, { name: 'the Patent Office', kind: 'patent', term: 14, exam: false, feeMult: 0.7 }],
    [1919, { name: 'the Patent Office', kind: 'patent', term: 14, exam: true, feeMult: 0.7 }],
    [1978, { name: 'the Patent Office', kind: 'patent', term: 16, exam: true, feeMult: 1 }],
    [9999, { name: 'the Patent Office', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  FR: [
    [1951, { name: 'the brevet registry ("sans garantie du gouvernement")', kind: 'patent', term: 15, exam: false, feeMult: 0.8 }],
    [1968, { name: 'the Institut national de la propriété industrielle (INPI)', kind: 'patent', term: 15, exam: false, feeMult: 0.8 }],
    [9999, { name: 'the Institut national de la propriété industrielle (INPI)', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  DE: [
    [1877, { name: 'the patent office of your German state', kind: 'patent', term: 10, exam: false, feeMult: 1.2 }],
    [1919, { name: 'the Kaiserliches Patentamt in Berlin', kind: 'patent', term: 15, exam: true, feeMult: 1 }],
    // Approximation: the 1923 amendment lengthened the term to 18 years.
    [1923, { name: 'the Reichspatentamt in Berlin', kind: 'patent', term: 15, exam: true, feeMult: 1 }],
    [1945, { name: 'the Reichspatentamt in Berlin', kind: 'patent', term: 18, exam: true, feeMult: 1 }],
    [1949, { name: 'no patent office (it closed with the Reich in 1945)', kind: 'none' }],
    [1978, { name: 'the Deutsches Patentamt in Munich', kind: 'patent', term: 18, exam: true, feeMult: 1 }],
    [9999, { name: 'the German Patent and Trade Mark Office in Munich', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  NL: [
    [1869, { name: 'the Dutch patent registry', kind: 'patent', term: 15, exam: false, feeMult: 1 }],
    [1912, { name: 'no patent office (the Netherlands abolished patents in 1869)', kind: 'none' }],
    [9999, { name: 'the Octrooiraad', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  CH: [
    [1888, { name: 'no patent office (Switzerland had no patent law until 1888)', kind: 'none' }],
    [9999, { name: 'the Federal Office for Intellectual Property in Bern', kind: 'patent', term: 20, exam: false, feeMult: 1 }],
  ],
  JP: [
    [1885, { name: 'no patent office (Japan\'s first patent law came in 1885)', kind: 'none' }],
    [9999, { name: 'the Japan Patent Office', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  RU: [
    [1896, { name: 'the Department of Trade and Manufactures (a privilege from the Tsar)', kind: 'patent', term: 10, exam: true, feeMult: 2 }],
    [1919, { name: 'the Committee for Technical Affairs', kind: 'patent', term: 15, exam: true, feeMult: 1.5 }],
    [1924, { name: 'the Committee on Inventions (inventions belong to the state)', kind: 'certificate' }],
    [1931, { name: 'the Committee on Inventions', kind: 'patent', term: 15, exam: true, feeMult: 1 }],
    // From 1931 the author's certificate (avtorskoe svidetelstvo) all but replaced the patent.
    [1992, { name: 'the State Committee for Inventions and Discoveries (an author\'s certificate)', kind: 'certificate' }],
    [9999, { name: 'Rospatent', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  CN: [
    [1912, { name: 'no patent office (the Qing granted few privileges)', kind: 'none' }],
    [1949, { name: 'the Ministry of Industry and Commerce', kind: 'patent', term: 15, exam: true, feeMult: 1 }],
    // Approximation: the 1950 regulations issued a handful of inventor's certificates; none were granted 1963–1985.
    [1985, { name: 'the State Science and Technology Commission (an inventor\'s certificate)', kind: 'certificate' }],
    [2018, { name: 'the Chinese Patent Office', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
    [9999, { name: 'the China National Intellectual Property Administration', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  IN: [
    [1856, { name: 'no patent office (patents came to India in 1856)', kind: 'none' }],
    [1911, { name: 'the Government of India\'s patent registry', kind: 'patent', term: 14, exam: false, feeMult: 1 }],
    [9999, { name: 'the Indian Patent Office', kind: 'patent', term: 20, exam: true, feeMult: 1 }],
  ],
  IT: [[1859, { name: 'the patent registry of your Italian state', kind: 'patent', term: 15, exam: false, feeMult: 1 }], [9999, { name: 'the Italian Patent Office', kind: 'patent', term: 20, exam: false, feeMult: 1 }]],
  CA: [[1869, { name: 'the patent registry of your province', kind: 'patent', term: 14, exam: false, feeMult: 1 }], [9999, { name: 'the Canadian Patent Office', kind: 'patent', term: 17, exam: true, feeMult: 1 }]],
  AU: [[1904, { name: 'the patent office of your colony', kind: 'patent', term: 14, exam: false, feeMult: 1 }], [9999, { name: 'the Commonwealth Patent Office', kind: 'patent', term: 16, exam: true, feeMult: 1 }]],
};
const DEFAULT_OFFICE = [[1880, { name: 'no patent office (this country grants no patents yet)', kind: 'none' }], [9999, { name: 'the national patent office', kind: 'patent', term: 20, exam: true, feeMult: 1 }]];
/** Members of the European Patent Organisation from its opening in 1978 (an approximation: the founders and the 1980s joiners). */
const EPO = ['DE', 'FR', 'GB', 'NL', 'BE', 'LU', 'CH', 'SE', 'IT', 'AT', 'LI', 'ES', 'GR', 'DK', 'PT', 'IE', 'FI', 'PL', 'CZ', 'HU', 'NO', 'TR'];
const EPO_FROM = { DE: 1978, FR: 1978, GB: 1978, NL: 1978, BE: 1978, LU: 1978, CH: 1978, SE: 1978, IT: 1978, AT: 1979, LI: 1980, ES: 1986, GR: 1986, DK: 1990, PT: 1992, IE: 1992, FI: 1996, PL: 2004, CZ: 2002, HU: 2003, NO: 2008, TR: 2000 };

/** The patent office an inventor here and now would file with. */
export function patentOfficeOf(state, country = cc(state), y = yearNow(state)) {
  const rows = OFFICES[country] ?? DEFAULT_OFFICE;
  const o = (rows.find(([until]) => y < until) ?? rows.at(-1))[1];
  const europe = EPO.includes(country) && y >= (EPO_FROM[country] ?? 9999);
  return { ...o, europe, term: o.term ?? 0, exam: o.exam ?? false, feeMult: o.feeMult ?? 1 };
}

/** Professions whose contracts assign inventions to the employer. */
export const RD_PROFESSIONS = ['research', 'nationalLab', 'engineering', 'mechanicalEng', 'electricalEng', 'chemicalEng', 'aerospaceEng', 'petroleumEng', 'nuclearEng', 'structuralEng', 'tech', 'dataScience', 'aiOps', 'spaceIndustry', 'manufacturing', 'pharmacy'];

/**
 * Does your job own what you invent? Returns null, or { rule, pay } where pay says what the law
 * makes the employer give: 'dollar' (a token sum), 'statutory' (fair compensation by law),
 * 'outstanding' (only if it brings the firm an outstanding benefit), 'state' (a state reward).
 */
export function employerClaim(state) {
  const job = state.career?.job;
  if (!job || !RD_PROFESSIONS.includes(job.professionId)) return null;
  const y = yearNow(state);
  const c = cc(state);
  // Approximation: written assignment clauses became routine in industrial research around 1900.
  if (y < 1900) return null;
  if (c === 'DE') return y >= 1957 ? { rule: 'Under the Employee Inventions Act (1957), the firm takes the invention but must pay you fair compensation.', pay: 'statutory' } : { rule: 'Your contract gives the firm every invention you make.', pay: 'dollar' };
  if (c === 'JP') return { rule: 'Under Article 35 of the Patent Act the firm may take the invention, but owes you "reasonable remuneration".', pay: 'statutory' };
  if (c === 'GB') return y >= 1978 ? { rule: 'Under the Patents Act 1977 an invention made in the course of your duties belongs to your employer; you can claim compensation if it brings an outstanding benefit.', pay: 'outstanding' } : { rule: 'Your service agreement assigns every invention to the company.', pay: 'dollar' };
  if (c === 'RU' && y >= 1919 && y < 1992) return { rule: 'Inventions belong to the state. You will get an author\'s certificate and a reward from the savings it brings.', pay: 'state' };
  if (c === 'CN' && y >= 1949 && y < 1985) return { rule: 'Inventions belong to the state; the work unit registers it, and you may get a reward.', pay: 'state' };
  if (['SE', 'NO', 'DK', 'FI'].includes(c) && y >= 1949) return { rule: 'Under the Nordic employee inventions acts the firm may take the invention but must pay you reasonable compensation.', pay: 'statutory' };
  return { rule: y < 1940 ? 'Your contract assigns every invention to the company, for a dollar.' : 'Your employment agreement assigns your inventions to the company. The usual token is a dollar and a plaque.', pay: 'dollar' };
}
