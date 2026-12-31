/**
 * The statute book of history: changes that happened on a date because a law was passed —
 * Prohibition, abolishing the gallows, decriminalising sex between men, same-sex marriage,
 * divorce, deposit insurance, the old-age pension, Right to Buy, fair housing, the dominions'
 * honours, debtors' prisons, transportation.
 *
 * Each is a national law (a 'flag' in Laws.js). Its value follows history's date in that country
 * until a legislature in this world passes a bill to change it; from then on the bill decides.
 * The legislators of the game don't bring these up on their own (the background world keeps
 * history's dates); you can, from a seat in a legislature or as head of government.
 *
 * statuteIn(state, id, cc)  the law in force in country cc this year (true/false)
 */
import { yearNow, eraYear, PRESENT } from '../world/Eras.js';
import { SECTORS, historyShare } from '../world/OwnershipHistory.js';
import { stateIdHook } from '../life/StateIdHook.js';

/* ---- History's dates ---- */
/* ---- Dates of the laws other modules follow (moved here so a bill can change them) ---- */
export const WELFARE_FROM = { GB: 1948, IE: 1952, US: 1935, FR: 1945, DE: 1883, SE: 1913, NZ: 1938, AU: 1944, CA: 1940, JP: 1961, '*': 1950 };
export const COMP_FROM = { DE: 1884, GB: 1897, IE: 1897, FR: 1898, IT: 1898, US: 1911, JP: 1911, CA: 1914, AU: 1902, NZ: 1900, '*': 1920 };
export const CASUAL_UNTIL = { GB: 1967, IE: 1970, US: 1953, AU: 1967, '*': 1960 };
export const SECRET_BALLOT_FROM = { AU: 1856, NZ: 1870, GB: 1872, IE: 1872, CA: 1874, BE: 1877, NO: 1885, US: 1891, SE: 1866, DK: 1901, DE: 1903, FR: 1913, IT: 1912, ES: 1907, NL: 1849, '*': 1900 };
export const MEMBERS_PAID_FROM = { GB: 1911, IE: 1911, IT: 1912, DE: 1906, ES: 1931, PT: 1911, AU: 1901, NZ: 1884, CA: 1867, US: 1789, FR: 1848, '*': 1900 };
export const MERIT_FROM = { GB: 1870, IE: 1870, IN: 1855, US: 1883, CA: 1908, AU: 1902, NZ: 1912, FR: 1875, DE: 1800, AT: 1800, CH: 1850, JP: 1894, IT: 1908, ES: 1918, NL: 1850, SE: 1809, BE: 1846, '*': 1920 };
export const FREE_FROM = { GB: 1891, IE: 1892, US: 1870, FR: 1881, DE: 1888, AT: 1869, IT: 1877, NL: 1901, SE: 1842, JP: 1900, RU: 1918, ES: 1857, BE: 1914, CH: 1874, CA: 1871, AU: 1872, NZ: 1877 };
export const CANE_UNTIL = { GB: 1987, IE: 1982, FR: 1887, SE: 1958, NO: 1936, DK: 1967, FI: 1914, JP: 1947, DE: 1973, AT: 1974, IT: 1928, NL: 1920, PL: 1783, RU: 1917, NZ: 1990, AU: 1995, CA: 2004, ZA: 1996, IN: 2009, KR: 2011, US: 9999 };
export const NATIONAL_HEALTH_FROM = { DE: 1883, AT: 1888, JP: 1961, GB: 1948, FR: 1945, CA: 1966, AU: 1975, NZ: 1938, SE: 1955, NO: 1956, DK: 1960, IT: 1978, ES: 1986, KR: 1989, TW: 1995, CN: 2009, IN: 2018, MX: 2003, BR: 1988, IL: 1995, NL: 1941, BE: 1945, CH: 1996, IE: 1970 };
export const SICKNESS_FUND_FROM = { DE: 1883, AT: 1888, HU: 1891, LU: 1901, NO: 1909, GB: 1911, IE: 1911, RU: 1912, NL: 1941, JP: 1927, FR: 1930, IT: 1943, BE: 1944, CH: 1911, PL: 1920, CZ: 1919, SE: 1931, DK: 1892 };
export const REHAB_FROM = { GB: 1975, IE: 2016, AU: 1990, NZ: 2004, CA: 1970, IN: 1975, ZA: 2009 };
export const CIVIL_UNION_FROM = { DK: 1989, NO: 1993, SE: 1995, IS: 1996, NL: 1998, FR: 1999, BE: 2000, DE: 2001, FI: 2002, NZ: 2005, GB: 2005, CH: 2007, CZ: 2006, SI: 2006, HU: 2009, AT: 2010, IE: 2011, BR: 2011, CO: 2007, UY: 2008, AU: 2009, US: 2000, IT: 2016, GR: 2015, CL: 2015, EE: 2016, CY: 2015, HR: 2014, MT: 2014, '*': 9999 };
export const WOMEN_CREDIT_FROM = { US: 1974, GB: 1975, IE: 1976, CA: 1974, AU: 1984, NZ: 1977, FR: 1965, DE: 1958, IT: 1975, ES: 1975, PT: 1976, NL: 1957, BE: 1976, CH: 1988, AT: 1975, SE: 1921, NO: 1927, DK: 1925, JP: 1947, ZA: 1984, '*': 1975 };
export const INCOME_TAX_FROM = { IT: 1864, IN: 1886, JP: 1887, DE: 1891, NZ: 1891, AT: 1896, SE: 1902, NL: 1914, FR: 1914, AU: 1915, CH: 1915, RU: 1916, CA: 1917, MX: 1921, BR: 1922, ES: 1932, IE: 1922 };

export const PROHIBITION = { US: [1920, 1933], FI: [1919, 1932], NO: [1916, 1927], IS: [1915, 1935], RU: [1914, 1925] };
export const ABOLISHED = { GB: 1965, IE: 1990, FR: 1981, DE: 1949, AT: 1950, IT: 1948, ES: 1978, PT: 1867, NL: 1870, BE: 1996, SE: 1921, NO: 1905, DK: 1933, FI: 1949, CH: 1942, CA: 1976, AU: 1985, NZ: 1961, IS: 1928, LU: 1979, GR: 1993, ZA: 1995, MX: 1929, BR: 1889, AR: 1984, CO: 1910, VE: 1863, UY: 1907, CR: 1877, EC: 1906, BM: 2000, GI: 1983, JE: 1986, GG: 2003, IM: 1993, KY: 1991, FO: 1933, GL: 1954, HK: 1993, MO: 1976, PR: 1929, PL: 1997, HU: 1990, CZ: 1990, SK: 1990, RO: 1989, BG: 1998, SI: 1989, HR: 1990, EE: 1998, LT: 1998, LV: 1999, UA: 2000, RS: 2002, TR: 2004, CY: 2002, MT: 2000, AL: 2007, GE: 1997, AZ: 1998, AM: 2003, MD: 1995, PH: 2006, KH: 1989, NP: 1990, RW: 2007, SN: 2004, MN: 2017, FJ: 2015, CL: 2001, BO: 1997, PY: 1992, DO: 1924, HT: 1987, HN: 1956, PA: 1922, NI: 1979, GW: 1993, MZ: 1990, AO: 1992, NA: 1990, CI: 2000, DJ: 1995, BI: 2009, TG: 2009, GA: 2010, BJ: 2016, MG: 2012, KG: 2007, UZ: 2008, KZ: 2021, ME: 2002, MK: 1991, BA: 2001 };
export const SUSPENDED = { IT: [[1889, 1926]], NZ: [[1941, 1950]], RU: [[1947, 1950]], US: [[1972, 1976]], PH: [[1987, 1993]] };
export const DECRIMINALIZED = { GB: 1967, IE: 1993, US: 2003, CA: 1969, AU: 1990, NZ: 1986, DE: 1969, AT: 1971, CH: 1942, SE: 1944, DK: 1933, NO: 1972, FI: 1971, IS: 1940, ES: 1979, PT: 1982, IT: 1890, RU: 1993, UA: 1991, BY: 1994, PL: 1932, CZ: 1962, SK: 1962, HU: 1961, RO: 1996, BG: 1968, RS: 1994, HR: 1977, CN: 1997, IN: 2018, ZA: 1998, IL: 1988, CL: 1999, EC: 1997, CU: 1979, NI: 2008, SG: 2022, HK: 1991, TW: 1912 };
export const SAME_SEX_MARRIAGE = { NL: 2001, BE: 2003, ES: 2005, CA: 2005, ZA: 2006, NO: 2009, SE: 2009, PT: 2010, IS: 2010, AR: 2010, DK: 2012, BR: 2013, FR: 2013, UY: 2013, NZ: 2013, GB: 2014, LU: 2015, US: 2015, IE: 2015, CO: 2016, FI: 2017, MT: 2017, DE: 2017, AU: 2017, AT: 2019, TW: 2019, EC: 2019, CR: 2020, CL: 2022, CH: 2022, SI: 2022, MX: 2022, CU: 2022, AD: 2023, EE: 2024, GR: 2024, LI: 2025, TH: 2025 };
export const DIVORCE_FROM = { IE: 1996, IT: 1970, ES: 1981, PT: 1910, AR: 1987, BR: 1977, CL: 2004, MT: 2011, PH: 9999, CO: 1976, GB: 1857, FR: 1884, PY: 1991 };
export const INSURED_FROM = { US: 1934, DE: 1966, GB: 1979, FR: 1980, IT: 1987, ES: 1977, NL: 1979, BE: 1974, JP: 1971, CA: 1967, IN: 1962, AU: 2008, NZ: 2024, AR: 1995, IS: 1985 };
export const PENSION_FROM = { DE: 1889, GB: 1909, NZ: 1898, AU: 1909, FR: 1910, US: 1937, CA: 1927, SE: 1913, DK: 1891, JP: 1942, IT: 1919, NL: 1919, BE: 1900, IE: 1909, ES: 1919, BR: 1923, CL: 1924, AT: 1927, ZA: 1928, GR: 1934, NO: 1936, FI: 1937, MX: 1943, CH: 1948, CN: 1951, SG: 1955, RU: 1956, IL: 1957, KR: 1988, IN: 1995, HK: 2000 };
export const DEBTORS_UNTIL = { GB: 1869, IE: 1872, US: 1833, FR: 1867, DE: 1868, BE: 1871, NL: 1896, CA: 1870, AU: 1880 };
/** Until when adultery was a crime (9999: still is). Unlisted: never a crime by statute, or a matter for the states (US). */
export const ADULTERY_UNTIL = { IT: 1969, FR: 1975, ES: 1978, DE: 1969, AT: 1997, CH: 1989, KR: 2015, TW: 2020, JP: 1947, IN: 2018, BR: 2005, AR: 1995, MX: 2011, PT: 1982, GR: 1983, TR: 1996, PH: 9999, PK: 9999, SA: 9999, IR: 9999, AE: 9999, EG: 9999, ID: 9999 };
/** From when a marriage could end without proving fault (adultery, cruelty, desertion). */
export const NO_FAULT_FROM = { US: 1970, GB: 1969, CA: 1968, AU: 1975, NZ: 1980, FR: 1975, DE: 1977, SE: 1974, NL: 1971, IT: 1970, ES: 1981, IE: 1996, BE: 1974, DK: 1969, NO: 1918, JP: 1898, MX: 1917, RU: 1918, '*': 1975 };
/** When women could vote and stand in national elections (equal terms where it came in stages). */
export const SUFFRAGE_FROM = { NZ: 1893, AU: 1902, FI: 1906, NO: 1913, DK: 1915, IS: 1915, RU: 1917, CA: 1918, DE: 1918, AT: 1918, PL: 1918, IE: 1922, GB: 1928, NL: 1919, SE: 1919, US: 1920, ES: 1931, BR: 1932, TR: 1934, FR: 1944, IT: 1945, JP: 1945, AR: 1947, BE: 1948, KR: 1948, CN: 1949, IN: 1950, GR: 1952, MX: 1953, CH: 1971, PT: 1974, ZA: 1994, SA: 2015, '*': 1950 };
/** When a married woman could own her own property in law (the married women's property acts). */
export const WIVES_OWN = { GB: 1882, IE: 1882, US: 1880, CA: 1884, AU: 1890, NZ: 1884, ZA: 1953, IN: 1874, FR: 1965, BE: 1958, LU: 1972, IT: 1975, ES: 1975, PT: 1966, DE: 1958, AT: 1978, CH: 1988, NL: 1957, SE: 1921, NO: 1888, DK: 1925, FI: 1930, JP: 1947, KR: 1960, BR: 1962, AR: 1926, MX: 1928, CL: 1989, CN: 1950, RU: 1918 };
/** When conscientious objection to military service was recognised in law. */
// Korea's alternative service from October 2020 (the 2018 ruling), Taiwan's 2000, Russia's 2004 law, Ukraine's 1991, Finland's 1931; never (9999) in Singapore, Turkey, Israel (for men) and others.
export const OBJECTION_FROM = { GB: 1916, US: 1917, NZ: 1918, AU: 1939, CA: 1940, DE: 1949, NL: 1923, DK: 1917, SE: 1920, NO: 1922, FR: 1963, BE: 1964, IT: 1972, AT: 1974, ES: 1984, PT: 1976, CH: 1996, GR: 1997, KR: 2020, TW: 2000, RU: 2004, UA: 1991, FI: 1931, CY: 1992, SG: 9999, TR: 9999, IL: 9999, EG: 9999, IR: 9999, KP: 9999, CN: 9999, VN: 9999, TH: 9999, ER: 9999, CU: 9999, '*': 1990 };
/** Abortion lawful on broad grounds: [from, until] (9999: still). Unlisted: from 1980. */
export const ABORTION_LAWFUL = { GB: [1967, 9999], US: [1973, 9999], CA: [1969, 9999], AU: [1971, 9999], NZ: [1977, 9999], FR: [1975, 9999], DE: [1976, 9999], IT: [1978, 9999], ES: [1985, 9999], IE: [2018, 9999], NL: [1981, 9999], SE: [1938, 9999], DK: [1973, 9999], NO: [1978, 9999], JP: [1948, 9999], RU: [1955, 9999], CN: [1957, 9999], IN: [1971, 9999], BE: [1990, 9999], PT: [2007, 9999], AR: [2020, 9999], MX: [2021, 9999], BR: [9999, 9999], CL: [9999, 9999], PH: [9999, 9999], MT: [9999, 9999], PL: [1956, 1993], EG: [9999, 9999], NG: [9999, 9999], '*': [1980, 9999] };
/** How each dominion got its honours: [from, until, mode]. 'british' with titles, 'britishNoTitles', 'dual', 'national', 'none'. */
export const DOMINION_HONOURS = {
  CA: [[0, 1919, 'british'], [1919, 1933, 'none'], [1933, 1936, 'british'], [1936, 1943, 'none'], [1943, 1947, 'britishNoTitles'], [1947, 1967, 'none'], [1967, 9999, 'national']],
  AU: [[0, 1975, 'british'], [1975, 1992, 'dual'], [1992, 9999, 'national']],
  NZ: [[0, 1996, 'british'], [1996, 9999, 'national']],
  ZA: [[0, 1925, 'british'], [1925, 2002, 'none'], [2002, 9999, 'national']],
  IE: [[0, 1922, 'british'], [1922, 9999, 'national']],
  IN: [[0, 1947, 'british'], [1947, 1954, 'none'], [1954, 9999, 'national']],
};
export const dominionMode = (cc, y) => (DOMINION_HONOURS[cc] ?? []).find(([a, b]) => y >= a && y < b)?.[2] ?? null;

/**
 * The statutes. history(cc, y): the law as it stood in history. `where`: the countries it applies to.
 * lean: which bloc pushes it ('labor' the reformers, 'business' the conservatives), for votes.
 */
const MIN_WAGE_FROM = { NZ: 1894, AU: 1907, GB: 1909, US: 1938, CA: 1918, FR: 1950, IN: 1948, JP: 1959, IE: 2000, DE: 2015, AT: 9999, CH: 9999, SE: 9999, NO: 9999, DK: 9999, FI: 9999, IT: 9999, SG: 9999, NL: 1968, BE: 1975, ES: 1963, PT: 1974, GR: 1953, BR: 1940, MX: 1934, AR: 1964, CL: 1937, KR: 1988, CN: 1994, RU: 1918, ZA: 2019, IL: 1987, TR: 1951, PH: 1951, ID: 1970, TH: 1973, VN: 1993, PK: 1992, NG: 1981, KE: 1947, EG: 2014 };
export const STATUTES = {
  prohibition: { name: 'Prohibition of alcohol', icon: '🚱', lean: 'business', from: 1850,
    history: (cc, y) => { const p = PROHIBITION[cc]; return Boolean(p) && y >= p[0] && y < p[1]; },
    effect: 'Bans making and selling alcohol: the bars shut, the bootleggers move in.' },
  deathPenalty: { name: 'Capital punishment', icon: '⚰️', lean: 'business', where: (cc) => cc !== 'US',
    history: (cc, y) => !(ABOLISHED[cc] && y >= ABOLISHED[cc]) && !(SUSPENDED[cc] ?? []).some(([a, b]) => y >= a && y < b),
    effect: 'Whether murder can be punished by death.' },
  sodomyLaw: { name: 'Criminal law against sex between men', icon: '🚫', lean: 'business',
    history: (cc, y) => DECRIMINALIZED[cc] != null && y < DECRIMINALIZED[cc],
    effect: 'Makes sex between men a crime.' },
  sameSexMarriage: { name: 'Same-sex marriage', icon: '💍', lean: 'labor', from: 1970,
    history: (cc, y) => y >= PRESENT || y >= (SAME_SEX_MARRIAGE[cc] ?? Infinity),
    effect: 'Two men or two women may marry.' },
  divorce: { name: 'Divorce', icon: '💔', lean: 'labor',
    history: (cc, y) => !(DIVORCE_FROM[cc] && y < DIVORCE_FROM[cc]),
    effect: 'Married couples may divorce through the courts.' },
  depositInsurance: { name: 'Deposit insurance', icon: '🏦', lean: 'labor', from: 1900,
    history: (cc, y) => y >= (INSURED_FROM[cc] ?? 1995),
    effect: 'The state guarantees savings in the bank: no more runs.' },
  statePension: { name: 'State old-age pension', icon: '👵', lean: 'labor', from: 1880,
    history: (cc, y) => y >= (PENSION_FROM[cc] ?? 1950),
    effect: 'A pension from the state in old age.' },
  rightToBuy: { name: 'Right to Buy', icon: '🔑', lean: 'business', from: 1950,
    history: (cc, y) => cc === 'GB' && y >= 1980,
    effect: 'Council and social tenants may buy their homes at a discount.' },
  fairHousing: { name: 'Fair housing (no redlining)', icon: '🏘️', lean: 'labor', where: (cc) => cc === 'US', from: 1934,
    history: (cc, y) => y >= 1968,
    effect: 'Bans race discrimination in lending and housing: no redlined districts.' },
  imperialHonours: { name: 'British honours for citizens', icon: '🎖️', lean: 'business', where: (cc) => ['CA', 'AU', 'NZ', 'ZA'].includes(cc),
    history: (cc, y) => ['british', 'britishNoTitles', 'dual'].includes(dominionMode(cc, y)),
    effect: 'Whether the government recommends its citizens for British honours, knighthoods and peerages.' },
  adultery: { name: 'Adultery as a crime', icon: '🚨', lean: 'business', where: (cc) => cc !== 'US',
    history: (cc, y) => ADULTERY_UNTIL[cc] != null && y < ADULTERY_UNTIL[cc],
    effect: 'A betrayed spouse can bring a criminal complaint for adultery.' },
  noFaultDivorce: { name: 'No-fault divorce', icon: '📄', lean: 'labor',
    history: (cc, y) => y >= (NO_FAULT_FROM[cc] ?? NO_FAULT_FROM['*']),
    effect: 'A marriage can end without proving adultery, cruelty or desertion; without it, the one at fault comes off worse.' },
  womensSuffrage: { name: 'Votes for women', icon: '🗳️', lean: 'labor',
    history: (cc, y) => y >= (SUFFRAGE_FROM[cc] ?? SUFFRAGE_FROM['*']),
    effect: 'Women may vote, and stand for election.' },
  marriedWomensProperty: { name: 'Married women\'s property', icon: '👛', lean: 'labor',
    history: (cc, y) => y >= (WIVES_OWN[cc] ?? 1900),
    effect: 'A married woman owns her own property and earnings, instead of her husband holding them.' },
  conscientiousObjection: { name: 'Conscientious objection', icon: '🕊️', lean: 'labor',
    history: (cc, y) => y >= (OBJECTION_FROM[cc] ?? OBJECTION_FROM['*']),
    effect: 'Those called up may refuse to bear arms on grounds of conscience, and serve another way.' },
  abortion: { name: 'Legal abortion', icon: '🏥', lean: 'labor',
    history: (cc, y) => { const [a, b] = ABORTION_LAWFUL[cc] ?? ABORTION_LAWFUL['*']; return y >= a && y < b; },
    effect: 'A pregnancy may be ended lawfully, by a doctor.' },
  debtorsPrison: { name: 'Imprisonment for debt', icon: '⛓️', lean: 'business',
    history: (cc, y) => y < (DEBTORS_UNTIL[cc] ?? 0),
    effect: 'Unpaid debts can land you in prison until they are paid.' },
  transportation: { name: 'Transportation to the colonies', icon: '⛵', lean: 'business', where: (cc) => ['GB', 'IE'].includes(cc), to: 1868,
    history: (cc, y) => y < 1868,
    effect: 'Felons may be sentenced to transportation to Australia.' },
};

// Laws other modules follow (work, welfare, politics, schools, rights, tax): history's date, unless a bill changes it.
const since = (t, d) => (cc, y) => y >= (t[cc] ?? t['*'] ?? d);
const until = (t, d) => (cc, y) => y < (t[cc] ?? t['*'] ?? d);
/** The first year of a 48-hour week, and of holidays with pay (WorkingConditions.js keeps the hours themselves). */
export const HOURS48_FROM = { GB: 1919, US: 1920, FR: 1919, DE: 1918, JP: 1947, '*': 1919 };
export const HOLIDAY_FROM = { GB: 1938, US: 1940, FR: 1936, DE: 1919, '*': 1940 };
Object.assign(STATUTES, {
  // A legal minimum wage: New Zealand's arbitration awards (1894), Australia's Harvester judgment (1907), Britain's trade
  // boards (1909; a national minimum only from 1999), America's Fair Labor Standards Act (1938), France's SMIG (1950).
  minimumWage: { name: 'A legal minimum wage', icon: '💵', lean: 'labor', from: 1894, history: since(MIN_WAGE_FROM, 1960),
    effect: 'Puts a floor under pay.' },
  workmensCompensation: { name: 'Workmen\'s compensation', icon: '🩹', lean: 'labor', from: 1870, history: since(COMP_FROM, 1920),
    effect: 'Employers must compensate a worker hurt on the job.' },
  fortyEightHourWeek: { name: 'The 48-hour week', icon: '⏰', lean: 'labor', from: 1840, history: since(HOURS48_FROM, 1919),
    effect: 'Caps the standard working week at 48 hours (later laws cut it further).' },
  holidaysWithPay: { name: 'Holidays with pay', icon: '🏖️', lean: 'labor', from: 1900, history: since(HOLIDAY_FROM, 1940),
    effect: 'Workers are entitled to paid annual holiday.' },
  dockDecasualisation: { name: 'Decasualisation of dock labour', icon: '⚓', lean: 'labor', from: 1890, history: since(CASUAL_UNTIL, 1960),
    effect: 'Ends hiring dockers by the half-day at the gate: registered, regular work.' },
  nationalInsurance: { name: 'National insurance (the welfare state)', icon: '🛟', lean: 'labor', from: 1880, history: since(WELFARE_FROM, 1950),
    effect: 'The state pays sick pay, unemployment benefit and a decent funeral, where friendly societies used to.' },
  sicknessInsurance: { name: 'Compulsory sickness insurance', icon: '🩺', lean: 'labor', from: 1880, history: (cc, y) => SICKNESS_FUND_FROM[cc] != null && y >= SICKNESS_FUND_FROM[cc],
    effect: 'Workers and employers pay into a sickness fund that covers the doctor and sick pay.' },
  nationalHealth: { name: 'A national health service', icon: '🏥', lean: 'labor', from: 1880, where: (cc) => cc !== 'US', history: (cc, y) => y >= 1950 && !(NATIONAL_HEALTH_FROM[cc] > y),
    effect: 'Healthcare for everyone, paid for by the state or national insurance.' },
  secretBallot: { name: 'The secret ballot', icon: '🗳️', lean: 'labor', from: 1830, history: since(SECRET_BALLOT_FROM, 1900),
    effect: 'Votes are cast in secret: no more buying them, or watching how a tenant votes.' },
  paidLegislators: { name: 'Payment of members', icon: '💷', lean: 'labor', from: 1800, history: since(MEMBERS_PAID_FROM, 1900),
    effect: 'Members of the legislature are paid a salary, so working people can afford to sit.' },
  meritCivilService: { name: 'Civil service by open competition', icon: '📝', lean: 'labor', from: 1800, history: since(MERIT_FROM, 1920),
    effect: 'Government posts go by examination and merit, not patronage.' },
  freeSchooling: { name: 'Free elementary schooling', icon: '🏫', lean: 'labor', from: 1830, history: since(FREE_FROM, 0),
    effect: 'No fees at the state elementary school.' },
  schoolCane: { name: 'Corporal punishment in schools', icon: '🪵', lean: 'business', from: 1800, history: until(CANE_UNTIL, 1980),
    effect: 'Teachers may cane or strap pupils.' },
  spentConvictions: { name: 'Rehabilitation of offenders', icon: '⚖️', lean: 'labor', from: 1950, history: since(REHAB_FROM, 1990),
    effect: 'Old convictions become spent: you need not declare them after a crime-free spell.' },
  civilPartnerships: { name: 'Civil partnerships', icon: '💞', lean: 'labor', from: 1985, history: since(CIVIL_UNION_FROM, 9999),
    effect: 'Same-sex couples can register a partnership with most of the rights of marriage.' },
  womensCredit: { name: 'Equal credit for women', icon: '💳', lean: 'labor', from: 1900, history: since(WOMEN_CREDIT_FROM, 1975),
    effect: 'A woman can open a bank account, borrow and take a mortgage in her own name.' },
  incomeTax: { name: 'Income tax', icon: '🧾', lean: 'labor', from: 1798,
    history: (cc, y) => (cc === 'US' ? (y >= 1862 && y < 1873) || y >= 1913 : cc === 'GB' ? (y >= 1799 && y < 1817) || y >= 1842 : y >= (INCOME_TAX_FROM[cc] ?? 1890)),
    effect: 'A tax on incomes: without it the state lives on customs, excise and land.' },
});

/* ---- The civilian side of the uniformed services (career/CivilianStaff.js) ---- */
/**
 * Civilianisation: the law that let forces employ civilians beyond the clerk's desk (analysts,
 * scenes-of-crime examiners, civilian managers). England's Police Act 1964 (s.10), America's Omnibus
 * Crime Control and Safe Streets Act 1968 (the LEAA's money), Japan's Police Law 1954, Sweden's
 * national police 1965, France's police technique et scientifique 1985, Spain's 1986 organic law,
 * the Netherlands' Police Act 1993, Ireland's Garda Síochána Act 2005.
 */
export const POLICE_CIVILIANS_FROM = { GB: 1964, IE: 2005, US: 1968, CA: 1970, AU: 1971, NZ: 1972, DE: 1970, AT: 1975, CH: 1975, FR: 1985, NL: 1993, BE: 1998, JP: 1954, KR: 1991, IT: 1981, ES: 1986, PT: 1987, SE: 1965, NO: 1995, DK: 1973, FI: 1973, IN: 1990, ZA: 1995, '*': 1980 };
/** Uniformed civilian patrol staff: America's community service officers (after the 1967 President's Commission), Dutch stadswachten (1994), French adjoints de sécurité (1997), German Wachpolizei (2000), England's PCSOs (Police Reform Act 2002), Victoria's protective services officers (2011). */
export const SUPPORT_OFFICERS_FROM = { US: 1970, NL: 1994, FR: 1997, DE: 2000, GB: 2002, AU: 2011, '*': 9999 };
/** Fire safety by civilians: America's Federal Fire Prevention and Control Act 1974 (after "America Burning"), Ireland's Fire Services Act 1981, Britain's Fire and Rescue Services Act 2004. */
export const FIRE_SAFETY_FROM = { US: 1974, CA: 1975, NZ: 1975, AU: 1980, IE: 1981, DE: 1980, FR: 1980, GB: 2004, '*': 1985 };
/** Veterans first for public jobs: America's Veterans' Preference Act 1944, Canada's Civil Service Act 1918, Australia's Re-establishment acts (1920). */
export const VETERANS_PREFERENCE_FROM = { US: 1944, CA: 1918, AU: 1920, '*': 9999 };
/** A senior executive service: America's Civil Service Reform Act 1978, Australia's SES 1984, Britain's Senior Civil Service 1996. */
/** A law against race discrimination at work and in housing: America's Civil Rights Act 1964, Britain's Race Relations Act 1968 (public places from 1965), New Zealand 1971, France's loi Pleven 1972, Australia 1975, Canada 1977, the Netherlands 1994, Germany's AGG 2006. */
export const RACE_RELATIONS_FROM = { US: 1964, GB: 1968, NZ: 1971, FR: 1972, AU: 1975, CA: 1977, NL: 1994, BE: 1981, SE: 1986, IE: 1998, DE: 2006, IT: 1993, ES: 2003, '*': 2000 };
export const SENIOR_EXECUTIVE_FROM = { US: 1979, AU: 1984, CA: 1981, GB: 1996, NZ: 1988, '*': 1960 };
Object.assign(STATUTES, {
  policeCivilians: { name: 'Civilian police staff', icon: '🗂️', lean: 'business', from: 1900, history: since(POLICE_CIVILIANS_FROM, 1980),
    effect: 'Forces may employ civilians as analysts, scenes-of-crime examiners and managers, freeing officers for the street.' },
  communitySupportOfficers: { name: 'Community support officers', icon: '🦺', lean: 'business', from: 1960, history: since(SUPPORT_OFFICERS_FROM, 9999),
    effect: 'Uniformed civilian patrol staff with limited designated powers: detain for half an hour, issue fixed penalties, seize alcohol.' },
  fireSafetyCivilians: { name: 'Civilian fire safety officers', icon: '📐', lean: 'labor', from: 1900, history: since(FIRE_SAFETY_FROM, 1985),
    effect: 'Fire prevention, inspection and plans review by civilian specialists, not only uniformed officers.' },
  veteransPreference: { name: 'Veterans\' preference', icon: '🎖️', lean: 'labor', from: 1865, history: since(VETERANS_PREFERENCE_FROM, 9999),
    effect: 'Veterans go to the front of the list for public jobs, the defence department\'s civilian posts first.' },
  raceRelations: { name: 'A race relations act', icon: '🤝', lean: 'labor', from: 1940, history: since(RACE_RELATIONS_FROM, 2000),
    effect: 'Makes it unlawful to refuse a job, a promotion, a home or service because of colour or race.' },
  seniorExecutiveService: { name: 'A senior executive service', icon: '🏛️', lean: 'business', from: 1900, history: since(SENIOR_EXECUTIVE_FROM, 1960),
    effect: 'A corps of senior career civil servants above the graded service, movable between departments.' },
});

// Public ownership of each sector of the economy: nationalise it, or sell it (Ownership.js).
for (const [id, sec] of Object.entries(SECTORS)) {
  STATUTES[`ownership_${id}`] = { name: `Public ownership of ${sec.label}`, icon: sec.icon, lean: 'labor', from: sec.from,
    history: (cc, y) => historyShare(id, cc, y) >= 0.5,
    effect: `Puts ${sec.label} in state hands (a vote against sells them to private owners).` };
}

// Money and labour laws the industry model can pass (IndustryPolicy.js). Their history here is only
// used when a life runs on history's dates (state.industry.mode 'historical').
Object.assign(STATUTES, {
  goldStandard: { name: 'The gold standard', icon: '🪙', lean: 'business', from: 1800, history: (cc, y) => y >= 1873 && y < 1914,
    effect: 'The currency is backed by gold: steady prices in good times, and a crash abroad comes home harder.' },
  lenderOfLastResort: { name: 'A central bank as lender of last resort', icon: '🏛️', lean: 'business', from: 1800, history: (cc, y) => y >= 1870,
    effect: 'In a panic the central bank lends to sound banks freely: crashes end sooner.' },
  tradeUnionsLegal: { name: 'Lawful trade unions', icon: '✊', lean: 'labor', from: 1800, history: (cc, y) => y >= 1875,
    effect: 'Workers may combine in unions and strike; without it, organising is conspiracy.' },
});
// The services themselves, and the rules they work under (publicsafety/SafetyModel.js decides them
// in a life whose world runs itself; history's dates only for a life on history's dates).
const POLICE_FROM = { GB: 1856, IE: 1836, US: 1860, FR: 1829, DE: 1848, '*': 1870 };
const BRIGADE_FROM = { GB: 1866, US: 1870, FR: 1811, DE: 1875, '*': 1890 };
const AMBULANCE_FROM = { GB: 1948, US: 1970, FR: 1965, DE: 1960, '*': 1965 };
const NUMBER_FROM = { GB: 1937, US: 1968, NZ: 1958, AU: 1961, CA: 1972, '*': 1975 };
const OVERSIGHT_FROM = { GB: 1977, US: 1975, '*': 1990 };
const CODE_FROM = { GB: 1844, US: 1871, '*': 1900 };
const WOMEN_UNIFORM_FROM = { GB: 1919, US: 1920, '*': 1950 };
Object.assign(STATUTES, {
  professionalPolice: { name: 'A professional police force', icon: '👮', lean: 'business', from: 1800, history: since(POLICE_FROM, 1870),
    effect: 'Paid, uniformed, full-time police under a chief, instead of parish constables and night watchmen.' },
  buildingCode: { name: 'Building and fire codes', icon: '🧱', lean: 'labor', from: 1800, history: since(CODE_FROM, 1900),
    effect: 'Brick party walls, fire escapes and inspections: fewer fires, and fewer that spread.' },
  municipalFireBrigade: { name: 'A public fire brigade', icon: '🚒', lean: 'labor', from: 1800, history: since(BRIGADE_FROM, 1890),
    effect: 'A paid brigade for everyone, instead of insurance companies\' engines and volunteer companies.' },
  publicAmbulance: { name: 'A public ambulance service', icon: '🚑', lean: 'labor', from: 1880, history: since(AMBULANCE_FROM, 1965),
    effect: 'Ambulances for everyone, paid for by the state, instead of the undertaker\'s wagon and charity volunteers.' },
  emergencyNumber: { name: 'An emergency telephone number', icon: '☎️', lean: 'labor', from: 1900, history: since(NUMBER_FROM, 1975),
    effect: 'One number for police, fire and ambulance: help comes in minutes, not when someone runs for it.' },
  policeOversight: { name: 'Independent police complaints', icon: '🔍', lean: 'labor', from: 1900, history: since(OVERSIGHT_FROM, 1990),
    effect: 'Complaints against officers go to a body outside the force: fewer cover-ups, more scrutiny.' },
  womenInUniform: { name: 'Women in the uniformed services', icon: '👩‍🚒', lean: 'labor', from: 1880, history: since(WOMEN_UNIFORM_FROM, 1950),
    effect: 'Women may join the police, fire and ambulance services on the same terms as men.' },
  combatStressRecognised: { name: 'War neuroses recognised as war wounds', icon: '🌫️', lean: 'labor', from: 1900, history: (cc, y) => y >= 1980,
    effect: 'A mind broken by war is a wound: treatment and a pension, instead of a charge of cowardice.' },
  warPensions: { name: 'War disability pensions', icon: '🎖️', lean: 'labor', from: 1800, history: (cc, y) => y >= 1918,
    effect: 'The state pays a pension to those disabled in its wars, and to their widows.' },
  veteransBenefits: { name: 'A veterans\' charter', icon: '🎓', lean: 'labor', from: 1900, history: (cc, y) => y >= 1944,
    effect: 'Returning servicemen get college or training paid for, cheap loans for a house or a business, and help finding work.' },
  conscription: { name: 'Conscription', icon: '🪖', lean: 'business', from: 1800, history: () => false,
    effect: 'Young men (and, where the law says so, women) are called up to serve in the armed forces.' },
  publicSectorStrike: { name: 'The right of public servants to strike', icon: '🪧', lean: 'labor', from: 1880, history: (cc, y) => cc !== 'US' && y >= 1960,
    effect: 'Firefighters, ambulance crews and (where allowed) police may strike; without it, a walkout is unlawful.' },
});

/** Laws that, in a life whose economy runs itself, only a government in this world changes. */
export const REACTIVE = new Set(['goldStandard', 'lenderOfLastResort', 'depositInsurance', 'tradeUnionsLegal', 'workmensCompensation', 'fortyEightHourWeek', 'holidaysWithPay', 'dockDecasualisation', 'incomeTax', 'sicknessInsurance', 'statePension', 'nationalInsurance', 'professionalPolice', 'buildingCode', 'municipalFireBrigade', 'publicAmbulance', 'emergencyNumber', 'policeOversight', 'womenInUniform', 'publicSectorStrike', 'conscription', 'combatStressRecognised', 'warPensions', 'veteransBenefits', ...Object.keys(STATUTES).filter((id) => id.startsWith('ownership_'))]);
const reactiveWorld = (state) => Boolean(state?.industry) && (state.industry.mode ?? 'emergent') === 'emergent';

/** Laws the country packs write as today's rules: tax bands, contributions, the pension, and women in the forces (open almost everywhere now). */
const PRESENT_FISCAL = new Set(['incomeTax', 'statePension', 'nationalInsurance', 'womenInUniform']);
const presentStart = (state) => Boolean(state?.character) && (state.era?.start ?? state.character.birthYear ?? PRESENT) >= PRESENT;
const changedInLife = (state, id, cc) => (state.laws?.enacted ?? []).some((r) => r.lawId === id && (r.where ?? 'US') === cc && (r.age ?? 0) > 0);
/** The book of national laws for a country in this life (enacted bills). */
const bookOf = (state, cc) => (cc === 'US' ? state.laws?.federal : state.laws?.nations?.[cc]);
/** Whether a bill in this world has set the statute (and to what): undefined when history still rules. */
export function statuteOverride(state, id, cc = state.character?.countryId ?? 'US') {
  const b = bookOf(state, cc);
  return b && id in b ? b[id] : undefined;
}
/** The statute in force in country cc this year: the bill passed in this world, or history's law. */
export function statuteIn(state, id, cc = state.character?.countryId ?? 'US', y = yearNow(state)) {
  const o = statuteOverride(state, id, cc);
  // A life started today pays today's taxes and draws today's pension (the country packs' rules): the
  // world model's backstory, written into the book at birth, doesn't take them away.
  // What governments do during the life, and what you do, still counts.
  if (o === false && PRESENT_FISCAL.has(id) && presentStart(state) && !changedInLife(state, id, cc) && STATUTES[id]?.history(cc, y)) return true;
  if (o !== undefined && o !== null) return Boolean(o);
  // In a world that runs itself a reactive law exists only once a government here passed it (but a
  // life started today begins from today's tax and pension law everywhere).
  if (REACTIVE.has(id) && reactiveWorld(state) && !(PRESENT_FISCAL.has(id) && presentStart(state))) return false;
  return Boolean(STATUTES[id]?.history(cc, y));
}

/** The statutes as laws in the law book (Laws.js): national flags, history's value by default. */
export function statuteLaws() {
  return Object.fromEntries(Object.entries(STATUTES).map(([id, s]) => [id, {
    name: s.name, icon: s.icon, kind: 'flag', levels: ['federal'], lean: s.lean, combine: 'federal', statute: true,
    where: s.where, from: s.from ?? 1800, to: s.to,
    base: { federal: (cc) => Boolean(s.history(cc ?? 'US', eraYear())) },
    effect: s.effect,
  }]));
}

/**
 * Votes for women in America before the Nineteenth Amendment (1920) went state by state, and
 * territory by territory: Wyoming's territorial legislature in 1869, Utah's in 1870 (taken away by
 * Congress in 1887, back with statehood in 1896), Washington for good in 1910, California 1911,
 * Alaska's first territorial legislature in 1913, New York 1917. [from, until] spans.
 */
export const STATE_SUFFRAGE = {
  WY: [[1869]], UT: [[1870, 1887], [1896]], CO: [[1893]], ID: [[1896]], WA: [[1883, 1887], [1910]],
  CA: [[1911]], OR: [[1912]], KS: [[1912]], AZ: [[1912]], AK: [[1913]], MT: [[1914]], NV: [[1914]],
  NY: [[1917]], MI: [[1918]], SD: [[1918]], OK: [[1918]],
};
/** Whether women may vote and stand where you live: the national statute, or in America the state's own law first. */
export function womenVoteHere(state) {
  if (statuteIn(state, 'womensSuffrage')) return true;
  if ((state.character?.countryId ?? 'US') !== 'US') return false;
  const y = yearNow(state);
  return (STATE_SUFFRAGE[stateIdHook.of(state)] ?? []).some(([from, until = Infinity]) => y >= from && y < until);
}
/** The year women here got the vote, for "until 1920"-style notes. */
export function suffrageYearHere(state) {
  const c = state.character?.countryId ?? 'US';
  const y = yearNow(state);
  if (c === 'US') { const next = (STATE_SUFFRAGE[stateIdHook.of(state)] ?? []).map(([f]) => f).find((f) => f > y); return Math.min(next ?? 1920, 1920); }
  return SUFFRAGE_FROM[c] ?? SUFFRAGE_FROM['*'];
}
