/**
 * Childbirth by the numbers, by country and year: how many mothers died, where babies were born,
 * how often a caesarean, forceps or an epidural. Pure data and interpolation, no state; the life of
 * a birth is people/Childbirth.js, and PeriodHealth.maternalRisk reads the mortality from here.
 *
 * Each table is [year, value] points, read by straight lines between them (flat before the first and
 * after the last). Countries not listed fall back on their tier ('rich' | 'middle' | 'poor', the
 * groups PeriodHealth uses for how late medicine arrives).
 *
 * Approximation throughout: the points are rounded from national series and WHO/UN estimates
 * (US: CDC, "Achievements in Public Health: Healthier Mothers and Babies", 1999, 6–9 deaths per
 * 1,000 births in 1900; England and Wales: Loudon, "Death in Childbirth", 1992; Sweden's midwife
 * record; WHO/UNICEF/UNFPA/World Bank trends for 1990 on). Where a country had no registration
 * (most of the world before 1950) the early points are a best guess at its tier.
 */

/** Read a curve of [year, value] points at a year. */
export function curve(points, y) {
  if (!points?.length) return 0;
  if (y <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [y1, v1] = points[i];
    if (y <= y1) {
      const [y0, v0] = points[i - 1];
      return v0 + ((v1 - v0) * (y - y0)) / (y1 - y0);
    }
  }
  return points[points.length - 1][1];
}

const NORDIC = ['SE', 'NO', 'DK', 'FI', 'IS'];
const SOVIET = ['RU', 'UA', 'BY', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MD', 'EE', 'LV', 'LT'];
const LATAM = ['MX', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'CU', 'DO', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'PR'];
const pick = (table, c, tier) => table[c] ?? (NORDIC.includes(c) ? table.nordic : SOVIET.includes(c) ? table.soviet : null) ?? table[tier] ?? table.poor;

/* ------------------------------------------------------------ maternal mortality */
/** Maternal deaths per 100,000 live births. */
export const MATERNAL_MORTALITY = {
  // The US rose in the 2000s partly because death certificates gained a pregnancy checkbox (2003–17).
  US: [[1800, 900], [1900, 750], [1915, 610], [1930, 670], [1936, 570], [1940, 376], [1945, 207], [1950, 83], [1960, 37], [1970, 22], [1980, 9], [1990, 8], [2000, 10], [2010, 17], [2020, 24], [2023, 19]],
  GB: [[1800, 800], [1850, 550], [1900, 480], [1935, 410], [1940, 280], [1945, 180], [1950, 87], [1960, 40], [1970, 18], [1980, 11], [1990, 8], [2005, 7], [2020, 10]],
  IE: [[1800, 900], [1900, 500], [1940, 300], [1950, 120], [1970, 25], [1990, 6], [2020, 5]],
  NL: [[1800, 700], [1900, 300], [1935, 280], [1950, 105], [1960, 40], [1970, 15], [1990, 10], [2020, 5]],
  nordic: [[1800, 900], [1850, 550], [1900, 230], [1930, 250], [1950, 50], [1960, 25], [1970, 10], [1990, 5], [2020, 4]],
  JP: [[1900, 400], [1930, 270], [1950, 176], [1960, 131], [1970, 52], [1980, 20], [1990, 8], [2000, 6], [2020, 3]],
  soviet: [[1800, 1000], [1900, 800], [1940, 400], [1960, 100], [1980, 50], [1990, 63], [2000, 45], [2020, 17]],
  CN: [[1800, 1500], [1950, 1500], [1970, 250], [1990, 110], [2000, 59], [2010, 30], [2020, 23]],
  IN: [[1800, 2000], [1950, 1500], [1970, 800], [1990, 556], [2000, 370], [2010, 180], [2020, 103]],
  NG: [[1800, 2000], [1960, 1500], [1990, 1200], [2000, 1200], [2010, 1050], [2020, 1047]],
  BR: [[1800, 1000], [1950, 400], [1970, 200], [1990, 104], [2000, 70], [2010, 65], [2020, 72]],
  MX: [[1800, 1000], [1950, 500], [1990, 90], [2010, 50], [2020, 59]],
  rich: [[1800, 850], [1850, 600], [1900, 450], [1935, 400], [1940, 300], [1950, 90], [1960, 40], [1970, 20], [1980, 11], [1990, 8], [2020, 6]],
  middle: [[1800, 1000], [1900, 800], [1950, 400], [1970, 180], [1990, 90], [2010, 45], [2020, 35]],
  poor: [[1800, 1200], [1900, 1200], [1950, 1100], [1970, 900], [1990, 700], [2010, 450], [2020, 350]],
};
/** A mother's chance of dying in a birth here, this year (deaths per birth, not per 100,000). */
export const maternalMortality = (y, c, tier) => curve(pick(MATERNAL_MORTALITY, c, tier), y) / 100000;

/* ------------------------------------------------------------ where babies were born */
/** Share of births in a hospital or maternity home (the rest at home). */
export const HOSPITAL_SHARE = {
  // US: under 5% in 1900, about half by 1938, 88% by 1950, 99% by 1970.
  US: [[1880, 0.01], [1900, 0.05], [1920, 0.2], [1938, 0.5], [1945, 0.79], [1950, 0.88], [1960, 0.97], [1970, 0.99], [1990, 0.99]],
  // England and Wales: about a third still born at home in the 1950s (Cranbrook report, 1959), ~1–2% by the 1990s.
  GB: [[1880, 0.01], [1900, 0.02], [1927, 0.15], [1937, 0.35], [1946, 0.54], [1958, 0.64], [1970, 0.87], [1980, 0.98], [1990, 0.99], [2005, 0.975]],
  IE: [[1900, 0.02], [1940, 0.2], [1955, 0.6], [1970, 0.9], [1980, 0.99]],
  // The Netherlands kept the home birth: two-thirds at home in the mid-1960s, about a third in 2000, an eighth by 2020.
  NL: [[1900, 0.03], [1950, 0.25], [1965, 0.32], [1980, 0.65], [2000, 0.7], [2010, 0.8], [2020, 0.87]],
  nordic: [[1900, 0.05], [1930, 0.3], [1946, 0.8], [1960, 0.98], [1980, 0.995]],
  JP: [[1900, 0.01], [1950, 0.05], [1960, 0.5], [1970, 0.96], [1980, 0.995]],
  // The Soviet roddom (maternity home): most births in towns by the 1940s, nearly all by 1970.
  soviet: [[1900, 0.02], [1920, 0.1], [1940, 0.5], [1960, 0.9], [1970, 0.98]],
  CN: [[1900, 0.01], [1950, 0.02], [1985, 0.44], [2000, 0.73], [2010, 0.98]],
  IN: [[1900, 0.01], [1950, 0.02], [1992, 0.26], [2005, 0.39], [2015, 0.79], [2020, 0.89]],
  NG: [[1900, 0.01], [1960, 0.1], [1990, 0.31], [2018, 0.39]],
  BR: [[1900, 0.02], [1940, 0.1], [1970, 0.6], [1996, 0.92], [2010, 0.98]],
  rich: [[1880, 0.01], [1900, 0.03], [1930, 0.2], [1950, 0.55], [1960, 0.8], [1975, 0.97], [1990, 0.99]],
  middle: [[1900, 0.02], [1920, 0.03], [1950, 0.2], [1970, 0.5], [1990, 0.85], [2010, 0.97]],
  poor: [[1900, 0.01], [1950, 0.03], [1970, 0.15], [1990, 0.35], [2010, 0.6], [2020, 0.75]],
};
export const hospitalShare = (y, c, tier) => curve(pick(HOSPITAL_SHARE, c, tier), y);

/* ------------------------------------------------------------ how they were born */
/** Caesarean births as a share of all births. Before the 1880s (Sänger's sutured uterus, 1882) one was a last resort that most mothers died of. */
export const CAESAREAN = {
  US: [[1880, 0.001], [1900, 0.002], [1930, 0.02], [1950, 0.04], [1970, 0.055], [1980, 0.165], [1988, 0.247], [1996, 0.207], [2009, 0.329], [2020, 0.318]],
  GB: [[1880, 0.001], [1900, 0.002], [1950, 0.03], [1970, 0.05], [1980, 0.09], [1990, 0.12], [2000, 0.21], [2010, 0.25], [2022, 0.35]],
  NL: [[1900, 0.002], [1950, 0.02], [1970, 0.03], [1990, 0.07], [2020, 0.16]],
  nordic: [[1900, 0.002], [1950, 0.03], [1980, 0.12], [2020, 0.17]],
  BR: [[1900, 0.002], [1950, 0.05], [1970, 0.15], [1990, 0.32], [2000, 0.38], [2010, 0.52], [2020, 0.57]],
  CN: [[1900, 0.001], [1970, 0.02], [1990, 0.05], [2000, 0.2], [2010, 0.35], [2020, 0.39]],
  IN: [[1900, 0.001], [1970, 0.01], [1990, 0.025], [2005, 0.085], [2015, 0.17], [2020, 0.215]],
  NG: [[1900, 0.001], [1990, 0.02], [2018, 0.027]],
  rich: [[1880, 0.001], [1900, 0.002], [1950, 0.03], [1970, 0.05], [1980, 0.1], [2000, 0.22], [2020, 0.28]],
  middle: [[1900, 0.001], [1950, 0.02], [1980, 0.1], [2000, 0.25], [2020, 0.35]],
  poor: [[1900, 0.001], [1960, 0.01], [2000, 0.03], [2020, 0.07]],
};
export const caesareanRate = (y, c, tier) => curve(pick(CAESAREAN, c, tier), y);

/** Forceps (later the vacuum too) among births a doctor attends: America's routine "prophylactic forceps" (DeLee, 1920) to the 1960s. Approximation. */
export const FORCEPS = {
  US: [[1880, 0.05], [1920, 0.15], [1930, 0.3], [1950, 0.4], [1965, 0.35], [1980, 0.18], [2000, 0.06], [2020, 0.03]],
  rich: [[1880, 0.04], [1950, 0.1], [1970, 0.12], [1990, 0.08], [2020, 0.06]],
  middle: [[1880, 0.03], [1950, 0.06], [1990, 0.05], [2020, 0.04]],
  poor: [[1880, 0.02], [2020, 0.02]],
};
export const forcepsRate = (y, c, tier) => curve(pick(FORCEPS, c, tier), y);

/** Share of labours with an epidural. Lumbar epidurals spread from the late 1960s; Dutch and British midwives used far fewer than American and French hospitals. */
export const EPIDURAL = {
  US: [[1970, 0], [1975, 0.05], [1981, 0.22], [1997, 0.5], [2008, 0.61], [2020, 0.73]],
  GB: [[1970, 0], [1975, 0.05], [1990, 0.2], [2020, 0.3]],
  FR: [[1970, 0], [1981, 0.04], [1998, 0.58], [2016, 0.82]],
  NL: [[1980, 0], [2000, 0.08], [2020, 0.25]],
  rich: [[1972, 0], [1980, 0.1], [2000, 0.3], [2020, 0.5]],
  middle: [[1985, 0], [1995, 0.05], [2020, 0.25]],
  poor: [[1990, 0], [2020, 0.03]],
};
export const epiduralShare = (y, c, tier) => curve(pick(EPIDURAL, c, tier), y);

/** Days a mother was kept in after a hospital birth: two weeks before the war, ten days in 1950s Britain, a day by the 2010s. */
export const HOSPITAL_STAY = {
  // America's "drive-through deliveries" (24 hours) led to the Newborns' and Mothers' Health Protection Act of 1996: 48 hours.
  US: [[1900, 14], [1930, 12], [1950, 5], [1970, 4], [1990, 2], [1995, 1], [1997, 2], [2020, 2]],
  // Dutch hospital births were often poliklinisch, home within hours, the kraamverzorgster taking over.
  NL: [[1900, 10], [1950, 10], [1970, 7], [1985, 3], [2000, 1]],
  rich: [[1900, 14], [1940, 14], [1950, 10], [1970, 7], [1980, 5], [1990, 2], [2010, 1]],
  middle: [[1900, 10], [1960, 7], [1990, 3], [2020, 2]],
  poor: [[1900, 7], [2020, 1]],
};
export const hospitalStay = (y, c, tier) => Math.max(1, Math.round(curve(pick(HOSPITAL_STAY, c, tier), y)));

export const isLatinAmerican = (c) => LATAM.includes(c) || c === 'BR';
export const isSovietLand = (c) => SOVIET.includes(c);
export const isNordic = (c) => NORDIC.includes(c);
