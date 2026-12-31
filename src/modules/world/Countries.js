/**
 * Countries you can be born in. The United States is the default and is
 * described by States.js and Regions.js; every other country is data here.
 *
 * Money: all simulation math stays in US dollars at purchasing-power parity
 * (PPP). `currency.perUsd` converts for display only (OECD 2023 PPP
 * conversion factors). Wage and price levels live in each city's `market`
 * and `col`, relative to the US average, so the same job pays what it
 * really does there in PPP terms.
 *
 * Every rate and threshold below is converted from local currency to PPP
 * dollars (local ÷ perUsd) and cites its year.
 *
 *   provinces  the legal and fiscal layer (STATES entries): provincial/state income tax,
 *              property and sales/VAT rates, minimum wage, cannabis, DUI rules, disasters
 *   cities     REGIONS entries: col, market, transit, size
 *   tax        national income tax brackets ([upper, marginal rate]), the allowance taxed at 0%,
 *              and payroll social contributions ([rate, from, to] on wages)
 *   pension    the national pension formula (see pensionFor)
 *   health     the national coverage plan
 *   childBenefit cash paid per child under 18 (income-tested where noted)
 *   closed     what non-citizens of the US can't do here (US federal jobs, US forces, US offices)
 */

import { SERVICE_ABROAD, SERVICE_TERMS } from './ServiceTerms.js';
import { KR, IT, MX, PH, IN } from './CountriesMore.js';
import { AU, FR } from './CountriesAUFR.js';
import { eraCountryName, eraCountryFlag, periodCurrency, moneyRulerOf, eraYear } from './Eras.js';
import { packCountries } from './packs/index.js';
import { MORE_NAMES } from './data/moreNames.js';
import { RURAL_TOWNS, ruralCities } from './RuralTowns.js';
import { HISTORIC_TOWNS, HISTORIC_PROVINCES } from './HistoricCities.js';
import { EDUCATION, educationTerms } from './Education.js';
import { CREDIT, SMALL_BIZ_LOAN, VETERANS, STOCK_INDEX, CADETS, FOREIGN_SERVICE_EXAM, PROSECUTORS, JUSTICE, volunteerTerms, nationalServiceTerms, workplaceTerms, equipmentTerms, ENTRANCE_EXAMS, ACCOUNTS, AVIATION_AUTHORITY, COUNTY } from './CountryLaw.js';
import { eraScale, countryWageFactor } from '../economy/EraEconomy.js';

/** Credit, small-business lending, veterans' groups and the stock index, by their local names. */
function lawTerms(cc) {
  const v = VETERANS[cc];
  const loan = SMALL_BIZ_LOAN[cc];
  const acc = ACCOUNTS[cc];
  const mcat = { GB: 'UCAT', AU: 'UCAT ANZ', IN: 'NEET', PH: 'NMAT', CA: 'MCAT' }[cc] ?? 'medical entrance exam';
  return {
    ...volunteerTerms(cc),
    ...nationalServiceTerms(cc),
    ...workplaceTerms(cc),
    ...equipmentTerms(cc),
    MCAT: mcat,
    ...(acc ? { 'Roth IRA': acc.roth?.name ?? 'tax-free savings', 'Traditional IRA': acc.traditional?.name ?? 'pension savings', IRA: acc.traditional?.name ?? 'pension savings', '401(k)': acc.dc, '457(b)': acc.dc, '403(b)': acc.dc, 'Thrift Savings Plan': acc.dc, TSP: acc.dc } : {}),
    ...(AVIATION_AUTHORITY[cc] ? { FAA: AVIATION_AUTHORITY[cc] } : {}),
    ...(COUNTY[cc] && COUNTY[cc] !== 'County' ? { 'appointed by the county commission': 'appointed by the local council', 'Appointed by the county commission': 'Appointed by the local council', County: COUNTY[cc], county: COUNTY[cc].toLowerCase() } : {}),
    ...(ENTRANCE_EXAMS[cc] ? { 'the SAT': `the ${ENTRANCE_EXAMS[cc].name}`, 'SAT prep': `${ENTRANCE_EXAMS[cc].name} prep` } : {}),
    ...(CREDIT[cc] && !CREDIT[cc].name.includes('credit score') ? { 'credit score': CREDIT[cc].name } : {}),
    ...(loan ? { 'SBA 7(a) loan': loan, 'SBA 504 loan': loan, 'SBA lenders': `${loan} lenders`, 'an SBA loan': `a ${loan}`, 'SBA loan': loan, '🏦 SBA': `🏦 ${loan}`, SBA: loan } : {}),
    ...(STOCK_INDEX[cc] ? { 'S&P 500': STOCK_INDEX[cc], 'S&P': STOCK_INDEX[cc] } : {}),
    ...(CADETS[cc]?.jrotc ? { JROTC: CADETS[cc].jrotc } : {}),
    ...(CADETS[cc]?.seaCadets ? { 'Sea Cadets': CADETS[cc].seaCadets } : {}),
    ...(FOREIGN_SERVICE_EXAM[cc] ? { 'Foreign Service Officer Test (FSOT)': FOREIGN_SERVICE_EXAM[cc], FSOT: FOREIGN_SERVICE_EXAM[cc] } : {}),
    ...(PROSECUTORS[cc] ? { "District Attorney's Office": PROSECUTORS[cc][0], "Public Defender's Office": PROSECUTORS[cc][1], 'Probation & Parole': PROSECUTORS[cc][2], 'public defender': JUSTICE[cc]?.legalAid ?? 'legal aid lawyer' } : {}),
    ...(v ? { '🇺🇸 American Legion': `🎖️ ${v.orgs[0]}`, 'American Legion': v.orgs[0], 'Veterans of Foreign Wars': v.orgs[1], VFW: v.orgs[1], 'VA care': `care from ${v.care}`, 'VA claim': 'veterans\' claim' } : {}),
  };
}

const ppp = (local, perUsd) => Math.round(local / perUsd);

/* ------------------------------------------------------------------ */
/* Canada                                                              */
/* ------------------------------------------------------------------ */

const CAD = 1.2; // OECD 2023 PPP, CAD per USD
const CA = {
  id: 'CA',
  name: 'Canada',
  flag: '🇨🇦',
  demonym: 'Canadian',
  capital: 'Ottawa',
  currency: { code: 'CAD', symbol: 'C$', perUsd: CAD },
  languages: ['English', 'French'],
  retirementAge: 65,
  tax: {
    // 2025 federal brackets: 15% to $57,375, 20.5% to $114,750, 26% to $177,882, 29% to $253,414, 33% above;
    // basic personal amount $16,129.
    allowance: ppp(16129, CAD),
    brackets: [[ppp(57375, CAD), 0.15], [ppp(114750, CAD), 0.205], [ppp(177882, CAD), 0.26], [ppp(253414, CAD), 0.29], [Infinity, 0.33]],
    // 2025 CPP 5.95% on $3,500–$71,300 (YMPE), CPP2 4% to $81,200; EI 1.64% to $65,700.
    contributions: [
      { name: 'CPP', rate: 0.0595, from: ppp(3500, CAD), to: ppp(71300, CAD) },
      { name: 'CPP2', rate: 0.04, from: ppp(71300, CAD), to: ppp(81200, CAD) },
      { name: 'EI', rate: 0.0164, from: 0, to: ppp(65700, CAD) },
    ],
    label: 'Canada Revenue Agency',
    // Base CPP and EI earn credits at the lowest rate; enhanced CPP is deductible: about half counts.
    contribDeductible: 0.5,
    // Provincial basic personal amount (Ontario 2025: $12,747).
    provincialAllowance: ppp(12747, CAD),
  },
  // CPP replaces 25% of average earnings up to the YMPE (2025 max about $16,375/yr at 65); OAS about $8,600/yr.
  pension: { kind: 'cpp', name: 'CPP + OAS', replace: 0.25, cap: ppp(71300, CAD), years: 39, flat: ppp(8600, CAD), ages: [60, 70] },
  health: { name: 'Provincial health insurance', short: 'Medicare (provincial)', deductible: 0, coinsurance: 0.05, oopMax: 900 },
  // Canada Child Benefit 2025: up to $7,787 under 6 / $6,570 6–17, reduced above about $37,000 family income.
  childBenefit: { amount: ppp(6000, CAD), phaseOutFrom: ppp(80000, CAD), name: 'Canada Child Benefit' },
  terms: { 'State government': 'Provincial government', 'State income tax': 'Provincial income tax', 'Social Security': 'CPP/OAS', '401(k)': 'RRSP', 'IRS': 'CRA', 'Medicaid': 'provincial health care', 'Medicare': 'provincial health care', 'GI Bill': 'veterans education benefit' },
  names: {
    male: ['Liam', 'Noah', 'William', 'Lucas', 'Benjamin', 'Ethan', 'Jacob', 'Logan', 'Félix', 'Mathis', 'Arjun', 'Owen', 'Nathan', 'Samuel', 'Wei', 'Thomas'],
    female: ['Olivia', 'Emma', 'Charlotte', 'Amelia', 'Chloé', 'Léa', 'Sophia', 'Ava', 'Maya', 'Florence', 'Harper', 'Priya', 'Zoé', 'Isla', 'Mei', 'Abigail'],
    last: ['Smith', 'Tremblay', 'Martin', 'Roy', 'Wilson', 'MacDonald', 'Gagnon', 'Brown', 'Lee', 'Singh', 'Côté', 'Campbell', 'Bouchard', 'Wong', 'Anderson', 'Gill'],
  },
  provinces: {
    'CA-ON': { name: 'Ontario', incomeTax: [[ppp(52886, CAD), 0.0505], [ppp(105775, CAD), 0.0915], [ppp(150000, CAD), 0.1116], [ppp(220000, CAD), 0.1216], [Infinity, 0.1316]], propertyTax: 0.008, salesTax: 0.13, rightToWork: false, cannabis: true, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: ppp(17.6, CAD), population: 'enterprise', disasters: { blizzard: 0.05, flood: 0.02 } },
    'CA-QC': { name: 'Quebec', incomeTax: [[ppp(53255, CAD), 0.14], [ppp(106495, CAD), 0.19], [ppp(129590, CAD), 0.24], [Infinity, 0.2575]], propertyTax: 0.008, salesTax: 0.14975, rightToWork: false, cannabis: true, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: ppp(16.1, CAD), population: 'large', disasters: { blizzard: 0.07, flood: 0.03 } },
    'CA-BC': { name: 'British Columbia', incomeTax: [[ppp(49279, CAD), 0.0506], [ppp(98560, CAD), 0.077], [ppp(113158, CAD), 0.105], [ppp(137407, CAD), 0.1229], [ppp(186306, CAD), 0.147], [ppp(259829, CAD), 0.168], [Infinity, 0.205]], propertyTax: 0.003, salesTax: 0.12, rightToWork: false, cannabis: true, dui: { fineMult: 1.3, suspendYears: 1 }, minWage: ppp(17.85, CAD), population: 'large', disasters: { wildfire: 0.08, earthquake: 0.02, flood: 0.03 } },
    'CA-AB': { name: 'Alberta', incomeTax: [[ppp(60000, CAD), 0.08], [ppp(151234, CAD), 0.1], [ppp(181481, CAD), 0.12], [ppp(241974, CAD), 0.13], [ppp(362961, CAD), 0.14], [Infinity, 0.15]], propertyTax: 0.0065, salesTax: 0.05, rightToWork: false, cannabis: true, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: ppp(15, CAD), population: 'large', disasters: { wildfire: 0.07, blizzard: 0.06, flood: 0.03 } },
    'CA-NS': { name: 'Nova Scotia', incomeTax: [[ppp(30507, CAD), 0.0879], [ppp(61015, CAD), 0.1495], [ppp(95883, CAD), 0.1667], [ppp(154650, CAD), 0.175], [Infinity, 0.21]], propertyTax: 0.012, salesTax: 0.14, rightToWork: false, cannabis: true, dui: { fineMult: 1.1, suspendYears: 1 }, minWage: ppp(16.5, CAD), population: 'medium', disasters: { hurricane: 0.04, blizzard: 0.07 } },
    'CA-SK': { name: 'Saskatchewan', incomeTax: [[ppp(53463, CAD), 0.105], [ppp(152750, CAD), 0.125], [Infinity, 0.145]], propertyTax: 0.01, salesTax: 0.11, rightToWork: false, cannabis: true, dui: { fineMult: 1.2, suspendYears: 1 }, minWage: ppp(15.35, CAD), population: 'medium', disasters: { blizzard: 0.09, tornado: 0.02, wildfire: 0.03 } },
  },
  cities: {
    toronto: { name: 'Toronto, ON', icon: '🏙️', type: 'Major metro', state: 'CA-ON', col: 1.35, market: 0.98, locality: 0.25, transit: 75, fare: ppp(156, CAD), walkable: true, size: 'enterprise', population: [2794000, 3025000] },
    ottawa: { name: 'Ottawa, ON', icon: '🍁', type: 'Capital region', state: 'CA-ON', col: 1.1, market: 0.95, locality: 0.25, transit: 50, fare: ppp(128, CAD), walkable: false, size: 'large', population: [1017000, 1017000] },
    montreal: { name: 'Montreal, QC', icon: '⚜️', type: 'Major metro', state: 'CA-QC', col: 0.98, market: 0.85, locality: 0.2, transit: 75, fare: ppp(97, CAD), walkable: true, size: 'enterprise', population: [1762000, 2004000] },
    vancouver: { name: 'Vancouver, BC', icon: '🌊', type: 'High-cost metro', state: 'CA-BC', col: 1.5, market: 0.96, locality: 0.25, transit: 65, fare: ppp(110, CAD), walkable: true, size: 'large', population: [662000, 2643000] },
    calgary: { name: 'Calgary, AB', icon: '🤠', type: 'Major metro', state: 'CA-AB', col: 1.08, market: 1.02, locality: 0.22, transit: 40, fare: ppp(115, CAD), walkable: false, size: 'large', population: [1306000, 1306000] },
    halifax: { name: 'Halifax, NS', icon: '⚓', type: 'Coastal metro', state: 'CA-NS', col: 0.98, market: 0.82, locality: 0.18, transit: 30, fare: ppp(82, CAD), walkable: false, size: 'medium', population: [440000, 440000] },
    moosejaw: { name: 'Moose Jaw, SK', icon: '🌾', type: 'Small town', state: 'CA-SK', col: 0.75, market: 0.82, locality: 0.17, transit: 5, fare: 0, walkable: false, size: 'small', population: [34000, 34000] },
    whitehorse: { name: 'Whitehorse, YT (via BC)', icon: '🏔️', type: 'Rural', state: 'CA-BC', col: 1.05, market: 0.95, locality: 0.2, transit: 5, fare: 0, walkable: false, size: 'small', population: [28000, 28000] },
    kamloops: { name: 'Kamloops, BC', icon: '🌲', type: 'Small town', state: 'CA-BC', col: 0.95, market: 0.86, locality: 0.18, transit: 15, fare: ppp(70, CAD), walkable: false, size: 'small', population: [98000, 98000] },
    thunderbay: { name: 'Thunder Bay, ON', icon: '🌊', type: 'Small town', state: 'CA-ON', col: 0.85, market: 0.85, locality: 0.18, transit: 15, fare: ppp(80, CAD), walkable: false, size: 'small', population: [108000, 120000] },
    gaspe: { name: 'Gaspé, QC', icon: '🐋', type: 'Rural', state: 'CA-QC', col: 0.75, market: 0.8, locality: 0.17, transit: 2, fare: 0, walkable: false, size: 'small', population: [15000, 15000] },
    reddeer: { name: 'Red Deer, AB', icon: '🦌', type: 'Small town', state: 'CA-AB', col: 0.9, market: 0.92, locality: 0.18, transit: 10, fare: ppp(70, CAD), walkable: false, size: 'small', population: [100000, 100000] },
    swiftcurrent: { name: 'Swift Current, SK', icon: '🌾', type: 'Rural', state: 'CA-SK', col: 0.72, market: 0.82, locality: 0.17, transit: 2, fare: 0, walkable: false, size: 'small', population: [17000, 17000] },
  },
  hometowns: ['toronto', 'toronto', 'montreal', 'vancouver', 'calgary', 'ottawa', 'halifax', 'moosejaw'],
};

/* ------------------------------------------------------------------ */
/* United Kingdom                                                      */
/* ------------------------------------------------------------------ */

const GBP = 0.68; // OECD 2023 PPP, GBP per USD
// Bands on taxable income after the personal allowance: basic 20% on the first £37,700, higher 40% to £125,140, additional 45%.
const RUK_BANDS = [[ppp(37700, GBP), 0.2], [ppp(125140, GBP), 0.4], [Infinity, 0.45]];
const GB = {
  id: 'GB',
  name: 'United Kingdom',
  flag: '🇬🇧',
  demonym: 'British',
  capital: 'London',
  currency: { code: 'GBP', symbol: '£', perUsd: GBP },
  languages: ['English'],
  retirementAge: 66,
  tax: {
    // 2025/26 England, Wales and NI: personal allowance £12,570 (withdrawn £1 per £2 over £100,000),
    // basic 20% to £50,270, higher 40% to £125,140, additional 45%. Scotland sets its own bands (see GB-SCT).
    allowance: ppp(12570, GBP),
    brackets: RUK_BANDS,
    taperFrom: ppp(100000, GBP),
    // Class 1 National Insurance 2025/26: 8% on £12,570–£50,270, 2% above.
    contributions: [
      { name: 'National Insurance', rate: 0.08, from: ppp(12570, GBP), to: ppp(50270, GBP) },
      { name: 'National Insurance', rate: 0.02, from: ppp(50270, GBP), to: Infinity },
    ],
    label: 'HMRC',
  },
  // New State Pension 2025/26: £230.25 a week (£11,973/yr) with 35 qualifying years; 10 years minimum.
  pension: { kind: 'flat', name: 'State Pension', full: ppp(11973, GBP), years: 35, minYears: 10, ages: [66, 66] },
  health: { name: 'NHS', short: 'NHS', deductible: 0, coinsurance: 0.02, oopMax: 300 },
  // Child Benefit 2025/26: £26.05/week eldest, £17.25 others; clawed back from £60,000 income.
  childBenefit: { amount: ppp(1100, GBP), phaseOutFrom: ppp(60000, GBP), name: 'Child Benefit' },
  terms: { 'Federal government': 'National government', 'Federal income tax': 'Income tax', 'State income tax': 'Scottish income tax', 'Social Security': 'State Pension', '401(k)': 'workplace pension', 'IRA': 'ISA', 'IRS': 'HMRC', 'Medicaid': 'the NHS', 'Medicare': 'the NHS', 'GI Bill': 'Forces education support', 'high school': 'secondary school', deductible: 'excess', Deductible: 'Excess' },
  names: {
    male: ['Oliver', 'George', 'Harry', 'Jack', 'Noah', 'Muhammad', 'Leo', 'Arthur', 'Oscar', 'Charlie', 'Freddie', 'Alfie', 'Callum', 'Rhys', 'Finn', 'Kwame'],
    female: ['Olivia', 'Amelia', 'Isla', 'Ava', 'Lily', 'Freya', 'Grace', 'Sophie', 'Poppy', 'Ella', 'Aisha', 'Mia', 'Evie', 'Niamh', 'Eilidh', 'Ffion'],
    last: ['Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Davies', 'Evans', 'Thomas', 'Johnson', 'Roberts', 'Walker', 'Khan', 'Patel', 'Campbell', 'Murphy'],
  },
  provinces: {
    'GB-ENG': { name: 'England', incomeTax: [], propertyTax: 0.006, salesTax: 0.2, rightToWork: false, cannabis: false, dui: { fineMult: 1.3, suspendYears: 1 }, minWage: ppp(12.21, GBP), population: 'mega', disasters: { flood: 0.04 } },
    'GB-SCT': { name: 'Scotland', ownIncomeTax: true,
      // 2025/26 Scottish bands on non-savings income: starter 19% from £12,571, basic 20% from £15,398,
      // intermediate 21% from £27,492, higher 42% from £43,663, advanced 45% from £75,001, top 48% over £125,140.
      incomeTax: [[ppp(12570, GBP), 0], [ppp(15397, GBP), 0.19], [ppp(27491, GBP), 0.2], [ppp(43662, GBP), 0.21], [ppp(75000, GBP), 0.42], [ppp(125140, GBP), 0.45], [Infinity, 0.48]],
      propertyTax: 0.006, salesTax: 0.2, rightToWork: false, cannabis: false, dui: { fineMult: 1.3, suspendYears: 1 }, minWage: ppp(12.21, GBP), population: 'large', disasters: { flood: 0.04, blizzard: 0.03 } },
    'GB-WLS': { name: 'Wales', incomeTax: [], propertyTax: 0.007, salesTax: 0.2, rightToWork: false, cannabis: false, dui: { fineMult: 1.3, suspendYears: 1 }, minWage: ppp(12.21, GBP), population: 'medium', disasters: { flood: 0.05 } },
    'GB-NIR': { name: 'Northern Ireland', incomeTax: [], propertyTax: 0.006, salesTax: 0.2, rightToWork: false, cannabis: false, dui: { fineMult: 1.3, suspendYears: 1 }, minWage: ppp(12.21, GBP), population: 'medium', disasters: { flood: 0.03 } },
  },
  cities: {
    london: { name: 'London', icon: '🎡', type: 'High-cost metro', state: 'GB-ENG', col: 1.55, market: 1.12, locality: 0.3, transit: 95, fare: ppp(180, GBP), walkable: true, size: 'mega', population: [8866000, 9748000] },
    manchester: { name: 'Manchester', icon: '🐝', type: 'Major metro', state: 'GB-ENG', col: 1.0, market: 0.88, locality: 0.2, transit: 65, fare: ppp(80, GBP), walkable: true, size: 'large', population: [568000, 2867000] },
    birmingham: { name: 'Birmingham', icon: '🏭', type: 'Major metro', state: 'GB-ENG', col: 0.95, market: 0.86, locality: 0.2, transit: 55, fare: ppp(72, GBP), walkable: false, size: 'enterprise', population: [1145000, 2919000] },
    cornwall: { name: 'Truro, Cornwall', icon: '🌊', type: 'Small town', state: 'GB-ENG', col: 0.92, market: 0.76, locality: 0.17, transit: 10, fare: ppp(60, GBP), walkable: false, size: 'small', population: [21000, 575000] },
    edinburgh: { name: 'Edinburgh', icon: '🏰', type: 'Capital region', state: 'GB-SCT', col: 1.08, market: 0.92, locality: 0.2, transit: 60, fare: ppp(65, GBP), walkable: true, size: 'large', population: [514000, 514000] },
    glasgow: { name: 'Glasgow', icon: '🦄', type: 'Major metro', state: 'GB-SCT', col: 0.92, market: 0.85, locality: 0.18, transit: 55, fare: ppp(60, GBP), walkable: true, size: 'large', population: [632000, 1800000] },
    cardiff: { name: 'Cardiff', icon: '🐉', type: 'Capital region', state: 'GB-WLS', col: 0.9, market: 0.82, locality: 0.18, transit: 40, fare: ppp(65, GBP), walkable: true, size: 'medium', population: [372000, 372000] },
    belfast: { name: 'Belfast', icon: '🚢', type: 'Capital region', state: 'GB-NIR', col: 0.82, market: 0.78, locality: 0.17, transit: 35, fare: ppp(60, GBP), walkable: true, size: 'medium', population: [345000, 345000] },
    fortwilliam: { name: 'Fort William, Highlands', icon: '⛰️', type: 'Rural', state: 'GB-SCT', col: 0.85, market: 0.78, locality: 0.16, transit: 5, fare: 0, walkable: false, size: 'small', population: [10000, 235000] },
    kendal: { name: 'Kendal, Cumbria', icon: '🐑', type: 'Rural', state: 'GB-ENG', col: 0.9, market: 0.8, locality: 0.16, transit: 8, fare: 0, walkable: true, size: 'small', population: [29000, 500000] },
    lincoln: { name: 'Lincoln, Lincolnshire', icon: '🏰', type: 'Small town', state: 'GB-ENG', col: 0.82, market: 0.8, locality: 0.16, transit: 15, fare: ppp(50, GBP), walkable: true, size: 'small', population: [104000, 770000] },
    oxford: { name: 'Oxford, Oxfordshire', icon: '📚', type: 'Mid-size city', state: 'GB-ENG', col: 1.2, market: 1.0, locality: 0.2, transit: 45, fare: ppp(70, GBP), walkable: true, size: 'medium', population: [163000, 725000] },
    cambridge: { name: 'Cambridge, Cambridgeshire', icon: '🚣', type: 'Mid-size city', state: 'GB-ENG', col: 1.2, market: 1.02, locality: 0.2, transit: 40, fare: ppp(65, GBP), walkable: true, size: 'medium', population: [146000, 680000] },
    aberystwyth: { name: 'Aberystwyth, Ceredigion', icon: '🐉', type: 'Rural', state: 'GB-WLS', col: 0.8, market: 0.76, locality: 0.16, transit: 5, fare: 0, walkable: true, size: 'small', population: [19000, 71000] },
    enniskillen: { name: 'Enniskillen, Fermanagh', icon: '🏞️', type: 'Rural', state: 'GB-NIR', col: 0.75, market: 0.74, locality: 0.16, transit: 3, fare: 0, walkable: false, size: 'small', population: [14000, 117000] },
    inverness: { name: 'Inverness', icon: '🦌', type: 'Small town', state: 'GB-SCT', col: 0.88, market: 0.8, locality: 0.16, transit: 15, fare: ppp(55, GBP), walkable: true, size: 'small', population: [48000, 235000] },
  },
  hometowns: ['london', 'london', 'manchester', 'birmingham', 'edinburgh', 'glasgow', 'cardiff', 'belfast', 'cornwall'],
};

/* ------------------------------------------------------------------ */
/* Germany                                                             */
/* ------------------------------------------------------------------ */

const EUR = 0.72; // OECD 2023 PPP, EUR per USD (Germany)
const DE = {
  id: 'DE',
  name: 'Germany',
  flag: '🇩🇪',
  demonym: 'German',
  capital: 'Berlin',
  currency: { code: 'EUR', symbol: '€', perUsd: EUR },
  languages: ['German'],
  retirementAge: 67,
  tax: {
    // 2025 Grundtarif: basic allowance €12,096; marginal rate rises 14%→24% to €17,443, 24%→42% to €68,480,
    // 42% to €277,825, 45% above (linear zones approximated in steps). Länder levy no income tax of their own.
    allowance: 0,
    brackets: [[ppp(12096, EUR), 0], [ppp(17443, EUR), 0.19], [ppp(30000, EUR), 0.27], [ppp(45000, EUR), 0.32], [ppp(68480, EUR), 0.38], [ppp(277825, EUR), 0.42], [Infinity, 0.45]],
    // 2025 employee shares: pension 9.3% and unemployment 1.3% to €96,600; health ~8.55% and care 1.8% to €66,150.
    contributions: [
      { name: 'Rentenversicherung', rate: 0.093, from: 0, to: ppp(96600, EUR) },
      { name: 'Arbeitslosenversicherung', rate: 0.013, from: 0, to: ppp(96600, EUR) },
      { name: 'Krankenversicherung', rate: 0.0855, from: 0, to: ppp(66150, EUR) },
      { name: 'Pflegeversicherung', rate: 0.018, from: 0, to: ppp(66150, EUR) },
    ],
    label: 'Finanzamt',
    // Pension, health and care contributions are largely deductible (Vorsorgeaufwendungen), plus the €1,230 work allowance.
    contribDeductible: 0.8,
    workAllowance: ppp(1230, EUR),
  },
  // Points pension: one Entgeltpunkt per year at average earnings (€50,493 in 2025), worth €40.79/month (July 2025).
  pension: { kind: 'points', name: 'Gesetzliche Rente', average: ppp(50493, EUR), pointValue: ppp(40.79 * 12, EUR), cap: ppp(96600, EUR), ages: [63, 67] },
  health: { name: 'Gesetzliche Krankenversicherung', short: 'GKV', deductible: 0, coinsurance: 0.02, oopMax: 600 },
  // Kindergeld 2025: €255 a month per child, not income-tested.
  childBenefit: { amount: ppp(3060, EUR), phaseOutFrom: Infinity, name: 'Kindergeld' },
  terms: { 'State government': 'Land government', 'Federal income tax': 'Income tax', 'Social Security': 'Gesetzliche Rente', '401(k)': 'Betriebsrente', 'IRA': 'Riester plan', 'IRS': 'Finanzamt', 'Medicaid': 'statutory health insurance', 'Medicare': 'statutory health insurance', 'GI Bill': 'Bundeswehr education support' },
  names: {
    male: ['Lukas', 'Leon', 'Finn', 'Jonas', 'Paul', 'Felix', 'Maximilian', 'Elias', 'Ben', 'Noah', 'Emil', 'Mehmet', 'Tobias', 'Moritz', 'Niklas', 'Jan'],
    female: ['Emma', 'Mia', 'Hannah', 'Sophia', 'Lena', 'Lea', 'Marie', 'Emilia', 'Clara', 'Anna', 'Lina', 'Elif', 'Johanna', 'Laura', 'Katharina', 'Greta'],
    last: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Koch', 'Richter', 'Yılmaz', 'Wolf', 'Neumann', 'Braun'],
  },
  provinces: {
    'DE-BE': { name: 'Berlin', incomeTax: [], propertyTax: 0.0035, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'large', disasters: { flood: 0.01 } },
    'DE-BY': { name: 'Bavaria', incomeTax: [], propertyTax: 0.003, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'enterprise', disasters: { flood: 0.03, blizzard: 0.04 } },
    'DE-HE': { name: 'Hesse', incomeTax: [], propertyTax: 0.0035, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'large', disasters: { flood: 0.02 } },
    'DE-HH': { name: 'Hamburg', incomeTax: [], propertyTax: 0.0035, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'medium', disasters: { flood: 0.03 } },
    'DE-NW': { name: 'North Rhine-Westphalia', incomeTax: [], propertyTax: 0.004, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'mega', disasters: { flood: 0.04 } },
    'DE-RP': { name: 'Rhineland-Palatinate', incomeTax: [], propertyTax: 0.0035, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'medium', disasters: { flood: 0.03 } },
    'DE-SL': { name: 'Saarland', incomeTax: [], propertyTax: 0.0035, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'medium', disasters: { flood: 0.03 } },
    'DE-BW': { name: 'Baden-Württemberg', incomeTax: [], propertyTax: 0.0035, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'enterprise', disasters: { flood: 0.02 } },
    'DE-SN': { name: 'Saxony', incomeTax: [], propertyTax: 0.003, salesTax: 0.19, rightToWork: false, cannabis: true, dui: { fineMult: 1.4, suspendYears: 1 }, minWage: ppp(12.82, EUR), population: 'large', disasters: { flood: 0.04 } },
  },
  cities: {
    berlin: { name: 'Berlin', icon: '🐻', type: 'Capital region', state: 'DE-BE', col: 1.05, market: 0.9, locality: 0.22, transit: 90, fare: ppp(58, EUR), walkable: true, size: 'enterprise', population: [3878000, 3878000] },
    munich: { name: 'Munich', icon: '🍺', type: 'High-cost metro', state: 'DE-BY', col: 1.35, market: 1.08, locality: 0.25, transit: 85, fare: ppp(58, EUR), walkable: true, size: 'large', population: [1510000, 1510000] },
    grafenwoehr: { name: 'Grafenwöhr, Bavaria', icon: '🌲', type: 'Rural', state: 'DE-BY', col: 0.82, market: 0.8, locality: 0.17, transit: 15, fare: ppp(58, EUR), walkable: false, size: 'small', population: [6600, 72000] },
    frankfurt: { name: 'Frankfurt', icon: '🏦', type: 'Major metro', state: 'DE-HE', col: 1.2, market: 1.06, locality: 0.25, transit: 85, fare: ppp(58, EUR), walkable: true, size: 'large', population: [773000, 773000] },
    hamburg: { name: 'Hamburg', icon: '⚓', type: 'Coastal metro', state: 'DE-HH', col: 1.15, market: 1.0, locality: 0.22, transit: 85, fare: ppp(58, EUR), walkable: true, size: 'large', population: [1892000, 1892000] },
    cologne: { name: 'Cologne', icon: '⛪', type: 'Major metro', state: 'DE-NW', col: 1.05, market: 0.95, locality: 0.2, transit: 80, fare: ppp(58, EUR), walkable: true, size: 'large', population: [1084000, 1084000] },
    kaiserslautern: { name: 'Kaiserslautern', icon: '✈️', type: 'Mid-size city', state: 'DE-RP', col: 0.88, market: 0.86, locality: 0.18, transit: 40, fare: ppp(58, EUR), walkable: false, size: 'medium', population: [101000, 101000] },
    saarbruecken: { name: 'Saarbrücken', icon: '⛏️', type: 'Mid-size city', state: 'DE-SL', col: 0.88, market: 0.86, locality: 0.18, transit: 40, fare: ppp(58, EUR), walkable: false, size: 'medium', population: [101000, 101000] },
    stuttgart: { name: 'Stuttgart', icon: '🚗', type: 'Major metro', state: 'DE-BW', col: 1.2, market: 1.06, locality: 0.24, transit: 75, fare: ppp(58, EUR), walkable: true, size: 'large', population: [633000, 633000] },
    leipzig: { name: 'Leipzig', icon: '🎼', type: 'Mid-size city', state: 'DE-SN', col: 0.82, market: 0.78, locality: 0.18, transit: 70, fare: ppp(58, EUR), walkable: true, size: 'medium', population: [619000, 619000] },
  },
  hometowns: ['berlin', 'munich', 'hamburg', 'cologne', 'frankfurt', 'stuttgart', 'leipzig', 'kaiserslautern', 'grafenwoehr'],
};

/* ------------------------------------------------------------------ */
/* Japan                                                               */
/* ------------------------------------------------------------------ */

const JPY = 96; // OECD 2023 PPP, JPY per USD
const JP = {
  id: 'JP',
  name: 'Japan',
  flag: '🇯🇵',
  demonym: 'Japanese',
  capital: 'Tokyo',
  currency: { code: 'JPY', symbol: '¥', perUsd: JPY },
  languages: ['Japanese'],
  retirementAge: 65,
  tax: {
    // National income tax 2025: 5% to ¥1.95M, 10% to ¥3.3M, 20% to ¥6.95M, 23% to ¥9M, 33% to ¥18M,
    // 40% to ¥40M, 45% above, ×1.021 reconstruction surtax. Basic and employment-income deductions
    // average about ¥1.5M for a salaried worker.
    allowance: ppp(1500000, JPY),
    brackets: [[ppp(1950000, JPY), 0.051], [ppp(3300000, JPY), 0.102], [ppp(6950000, JPY), 0.204], [ppp(9000000, JPY), 0.235], [ppp(18000000, JPY), 0.337], [ppp(40000000, JPY), 0.408], [Infinity, 0.459]],
    // Employee shares 2025: welfare pension 9.15% to ¥7.8M a year, health ~5%, employment insurance 0.55%.
    contributions: [
      { name: 'Kōsei nenkin', rate: 0.0915, from: 0, to: ppp(7800000, JPY) },
      { name: 'Kenkō hoken', rate: 0.05, from: 0, to: ppp(16680000, JPY) },
      { name: 'Koyō hoken', rate: 0.0055, from: 0, to: Infinity },
    ],
    label: 'National Tax Agency',
    // Social insurance premiums are fully deductible (shakai hoken-ryō kōjo) from both income and resident tax.
    contribDeductible: 1,
    // Resident-tax deductions for a salaried worker (basic ¥430,000 + employment-income deduction) ≈ ¥1.43M.
    provincialAllowance: ppp(1430000, JPY),
  },
  // Basic pension 2025: ¥831,700/yr for 40 years of contributions; the employees' pension adds
  // average annual earnings × 0.5481% per year covered.
  pension: { kind: 'tiered', name: 'National + Employees\' Pension', basic: ppp(831700, JPY), years: 40, accrual: 0.005481, cap: ppp(7800000, JPY), ages: [60, 75] },
  health: { name: 'National Health Insurance', short: 'NHI', deductible: 0, coinsurance: 0.3, oopMax: 4000 },
  // Child allowance (jidō teate) from 2024: ¥10,000–15,000 a month, no income cap.
  childBenefit: { amount: ppp(144000, JPY), phaseOutFrom: Infinity, name: 'Child allowance' },
  terms: { 'Federal government': 'National government', 'State government': 'Prefectural government', 'Federal income tax': 'National income tax', 'State income tax': 'Resident tax', 'Social Security': 'national pension', '401(k)': 'iDeCo', 'IRA': 'NISA', 'IRS': 'National Tax Agency', 'Medicaid': 'national health insurance', 'Medicare': 'national health insurance', 'GI Bill': 'SDF education support' },
  names: {
    male: ['Haruto', 'Sota', 'Yuto', 'Riku', 'Ren', 'Hinata', 'Minato', 'Sora', 'Kaito', 'Takumi', 'Daiki', 'Kenji', 'Hiroshi', 'Yuki', 'Shota', 'Ryota'],
    female: ['Yui', 'Himari', 'Mei', 'Aoi', 'Sakura', 'Rin', 'Hina', 'Yuna', 'Mio', 'Akari', 'Emi', 'Haruka', 'Nanami', 'Miyu', 'Kaede', 'Saki'],
    last: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato', 'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue'],
  },
  provinces: {
    // Resident tax (jūminzei): 10% flat (6% municipal + 4% prefectural) on the same base.
    'JP-13': { name: 'Tokyo', incomeTax: [[Infinity, 0.1]], propertyTax: 0.014, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 2, suspendYears: 2 }, minWage: ppp(1226, JPY), population: 'mega', disasters: { earthquake: 0.05, hurricane: 0.04, flood: 0.02 } },
    'JP-14': { name: 'Kanagawa', incomeTax: [[Infinity, 0.1]], propertyTax: 0.014, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 2, suspendYears: 2 }, minWage: ppp(1225, JPY), population: 'enterprise', disasters: { earthquake: 0.05, hurricane: 0.04 } },
    'JP-27': { name: 'Osaka', incomeTax: [[Infinity, 0.1]], propertyTax: 0.014, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 2, suspendYears: 2 }, minWage: ppp(1177, JPY), population: 'enterprise', disasters: { earthquake: 0.03, hurricane: 0.05 } },
    'JP-40': { name: 'Fukuoka', incomeTax: [[Infinity, 0.1]], propertyTax: 0.014, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 2, suspendYears: 2 }, minWage: ppp(1057, JPY), population: 'large', disasters: { hurricane: 0.06, flood: 0.04 } },
    'JP-01': { name: 'Hokkaido', incomeTax: [[Infinity, 0.1]], propertyTax: 0.014, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 2, suspendYears: 2 }, minWage: ppp(1075, JPY), population: 'large', disasters: { blizzard: 0.08, earthquake: 0.03 } },
    'JP-47': { name: 'Okinawa', incomeTax: [[Infinity, 0.1]], propertyTax: 0.014, salesTax: 0.1, rightToWork: false, cannabis: false, dui: { fineMult: 2, suspendYears: 2 }, minWage: ppp(1023, JPY), population: 'medium', disasters: { hurricane: 0.12 } },
  },
  cities: {
    tokyo: { name: 'Tokyo', icon: '🗼', type: 'High-cost metro', state: 'JP-13', col: 1.15, market: 0.85, locality: 0.22, transit: 98, fare: ppp(10000, JPY), walkable: true, size: 'mega', population: [14180000, 14180000] },
    yokosuka: { name: 'Yokosuka, Kanagawa', icon: '⚓', type: 'Coastal metro', state: 'JP-14', col: 1.0, market: 0.78, locality: 0.2, transit: 80, fare: ppp(9000, JPY), walkable: true, size: 'medium', population: [383000, 383000] },
    osaka: { name: 'Osaka', icon: '🏯', type: 'Major metro', state: 'JP-27', col: 1.0, market: 0.8, locality: 0.2, transit: 92, fare: ppp(9000, JPY), walkable: true, size: 'enterprise', population: [2750000, 2750000] },
    fukuoka: { name: 'Fukuoka', icon: '🍜', type: 'Major metro', state: 'JP-40', col: 0.88, market: 0.74, locality: 0.18, transit: 75, fare: ppp(8000, JPY), walkable: true, size: 'large', population: [1640000, 1640000] },
    sapporo: { name: 'Sapporo, Hokkaido', icon: '❄️', type: 'Major metro', state: 'JP-01', col: 0.85, market: 0.72, locality: 0.18, transit: 70, fare: ppp(8000, JPY), walkable: true, size: 'large', population: [1960000, 1960000] },
    okinawa: { name: 'Okinawa City', icon: '🌺', type: 'Coastal metro', state: 'JP-47', col: 0.82, market: 0.66, locality: 0.17, transit: 20, fare: ppp(6000, JPY), walkable: false, size: 'medium', population: [142000, 142000] },
  },
  hometowns: ['tokyo', 'tokyo', 'osaka', 'fukuoka', 'sapporo', 'yokosuka', 'okinawa'],
};

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

export const US = {
  id: 'US',
  name: 'United States',
  flag: '🇺🇸',
  demonym: 'American',
  capital: 'Washington, D.C.',
  currency: { code: 'USD', symbol: '$', perUsd: 1 },
  languages: ['English'],
  retirementAge: 67,
};

/** Playable countries, in picker order. */
// Countries from packs (world/packs/) join after the built-in ones.
export const COUNTRIES = { US, CA, GB, AU, DE, FR, IT, JP, KR, MX, PH, IN, ...packCountries() };
// Wider name pools where a dozen names made every family the same (data/moreNames.js).
for (const [id, extra] of Object.entries(MORE_NAMES)) {
  const n = COUNTRIES[id]?.names;
  if (!n) continue;
  for (const k of ['male', 'female', 'last']) n[k] = [...new Set([...(n[k] ?? []), ...(extra[k] ?? [])])];
}
// A country's name reads as it did in the year being played (the Russian Empire, Siam, British India);
// `baseName` is always today's.
for (const [id, c] of Object.entries(COUNTRIES)) {
  const base = c.name;
  Object.defineProperty(c, 'baseName', { value: base, enumerable: false });
  Object.defineProperty(c, 'name', { get: () => eraCountryName(id, base), set: () => {}, enumerable: true, configurable: true });
  // Its flag too: the Soviet hammer, the Reich's eagle, the Union Jack over a colony.
  const flag = c.flag;
  Object.defineProperty(c, 'baseFlag', { value: flag, enumerable: false });
  Object.defineProperty(c, 'flag', { get: () => eraCountryFlag(id, flag), set: () => {}, enumerable: true, configurable: true });
}
// Schools, school stages and license names join each country's display swaps.
for (const c of Object.values(COUNTRIES)) {
  if (c.id === 'US') continue;
  c.terms = { ...educationTerms(c.id), ...lawTerms(c.id), ...(c.terms ?? {}) };
  c.education = EDUCATION[c.id];
}

/** Countries already in the story (postings, embassies, spouses' homelands) that aren't playable yet. */
/** Countries in the story that aren't playable yet (none left: kept for the picker). */
export const PLANNED = {};

/** Why a US-only path is closed to a life abroad. */
export const US_ONLY = {
  federalJobs: 'U.S. federal jobs require U.S. citizenship',
  military: 'The U.S. armed forces enlist U.S. citizens and green-card holders',
  office: 'A U.S. office',
  service: 'A U.S. program, for U.S. residents',
};
/** Offices a life abroad can hold (local government works much the same everywhere). */
export const LOCAL_OFFICES = ['schoolBoard', 'cityCouncil', 'mayor', 'cityManager'];

export const countryOf = (state) => COUNTRIES[state?.character?.countryId ?? 'US'] ?? US;
/** Countries whose passport you hold (born-in country unless you've naturalized or been born to citizens). */
export const citizenshipsOf = (state) => state?.character?.citizenships ?? [state?.character?.countryId ?? 'US'];
export const isCitizen = (state, countryId) => citizenshipsOf(state).includes(countryId);

export const isAbroad = (state) => (state?.character?.countryId ?? 'US') !== 'US';

/** Province populations (2023–24 estimates), for sizing provincial agencies. */
export const PROVINCE_POPULATION = {
  'CA-ON': 15.6e6, 'CA-QC': 9e6, 'CA-BC': 5.6e6, 'CA-AB': 4.8e6, 'CA-NS': 1.07e6, 'CA-SK': 1.2e6,
  'GB-ENG': 57e6, 'GB-SCT': 5.5e6, 'GB-WLS': 3.1e6, 'GB-NIR': 1.9e6,
  'DE-BE': 3.9e6, 'DE-BY': 13.4e6, 'DE-HE': 6.4e6, 'DE-HH': 1.9e6, 'DE-NW': 18.1e6, 'DE-RP': 4.2e6, 'DE-SL': 1.0e6, 'DE-BW': 11.3e6, 'DE-SN': 4.1e6,
  'JP-13': 14.2e6, 'JP-14': 9.2e6, 'JP-27': 8.8e6, 'JP-40': 5.1e6, 'JP-01': 5.1e6, 'JP-47': 1.47e6,
  ...KR.population, ...IT.population, ...MX.population, ...PH.population, ...IN.population, ...AU.population, ...FR.population,
  ...Object.assign({}, ...Object.values(packCountries()).map((c) => c.population ?? {})),
};

// Rural towns everywhere (RuralTowns.js), priced from their province's cities.
for (const [cc, towns] of Object.entries(RURAL_TOWNS)) {
  const c = COUNTRIES[cc];
  if (!c?.cities) continue;
  const fresh = Object.fromEntries(Object.entries(towns).filter(([id]) => !c.cities[id]));
  Object.assign(c.cities, ruralCities(cc, fresh, c.cities));
}

// Provinces and cities of historical and breakaway states (HistoricCities.js).
for (const [cc, provs] of Object.entries(HISTORIC_PROVINCES)) {
  const c = COUNTRIES[cc];
  if (!c?.provinces) continue;
  for (const [id, { like, name }] of Object.entries(provs)) if (!c.provinces[id]) c.provinces[id] = { ...(c.provinces[like] ?? {}), name };
}
for (const [cc, towns] of Object.entries(HISTORIC_TOWNS)) {
  const c = COUNTRIES[cc];
  if (!c?.cities) continue;
  const fresh = Object.fromEntries(Object.entries(towns).filter(([id]) => !c.cities[id]));
  Object.assign(c.cities, Object.fromEntries(Object.entries(ruralCities(cc, fresh, c.cities)).map(([id, t]) => [id, { ...t, type: fresh[id].type ?? t.type, size: fresh[id].type ? 'medium' : t.size }])));
}

/** Every foreign province and city, keyed by id, tagged with its country. */
export const FOREIGN_PROVINCES = Object.fromEntries(Object.values(COUNTRIES).flatMap((c) => Object.entries(c.provinces ?? {}).map(([id, p]) => [id, { ...p, country: c.id }])));
export const FOREIGN_CITIES = Object.fromEntries(Object.values(COUNTRIES).flatMap((c) => Object.entries(c.cities ?? {}).map(([id, r]) => [id, { id, ...r, country: c.id }])));

const PRICE_LEVELS = {};
/**
 * What local services (lawyers, fines, court awards) cost relative to the US: the country's
 * average wage level. Goods and homes are priced through each city already.
 */
export function priceLevel(state) {
  return countryPriceLevel(state) * eraScale(state, 'living') * countryWageFactor(state);
}
/**
 * What a year's pay is worth here against the US today: the era's wage level, the country's, and
 * its cities' (the same three a player's salary carries). Pay for everyone else follows it.
 */
export function localWage(state) {
  return eraScale(state, 'wage') * countryWageFactor(state) * countryPriceLevel(state);
}
/** The country's price level alone, without the era (for converting between countries). */
export function countryPriceLevel(state) {
  const cc = state?.character?.countryId;
  if (!cc) return 1;
  if (PRICE_LEVELS[cc] == null) {
    const cities = Object.values(FOREIGN_CITIES).filter((r) => r.country === cc);
    PRICE_LEVELS[cc] = cities.length ? cities.reduce((s, r) => s + r.market, 0) / cities.length : 1;
  }
  return PRICE_LEVELS[cc];
}

/** The country a region or province belongs to. */
export const countryOfRegion = (regionId) => FOREIGN_CITIES[regionId]?.country ?? 'US';

/* ------------------------------------------------------------------ */
/* Money and words, for display                                        */
/* ------------------------------------------------------------------ */

/** Pounds, shillings and pence: twenty shillings to the pound and twelve pence to the shilling (until decimalisation). */
export function lsd(pounds) {
  const neg = pounds < 0;
  const totalPence = Math.round(Math.abs(pounds) * 240);
  const l = Math.floor(totalPence / 240);
  const sh = Math.floor((totalPence % 240) / 12);
  const d = totalPence % 12;
  const parts = l >= 100 ? [`£${Math.round(Math.abs(pounds)).toLocaleString('en-US')}`] : [l ? `£${l}` : '', sh || (l && d && l < 10) ? `${sh}s` : '', d && l < 10 ? `${d}d` : ''].filter(Boolean);
  return `${neg ? '−' : ''}${parts.join(' ') || '1d'}`;
}
/** Which pounds still counted in shillings and pence, and until when. */
const LSD_UNTIL = { GBP: 1971, IEP: 1971, AUP: 1966, NZP: 1967, ZAP: 1961, JMP: 1969, NGP: 1973, GHP: 1965, KEP: 1966, RHP: 1970, CYP: 1955, MTP: 1972 };
function formatLocal(usd, currency) {
  const v = usd * currency.perUsd;
  // A pound before decimalisation: small sums in shillings and pence, not "£0".
  if (currency.symbol === '£' && Math.abs(v) < 100 && eraYear() < (LSD_UNTIL[currency.code] ?? (currency.ofTheDay ? 1971 : 0))) return lsd(v);
  const digits = currency.code === 'JPY' ? -3 : 0;
  const rounded = digits < 0 && Math.abs(v) >= 10000 ? Math.round(v / 1000) * 1000 : Math.round(v);
  // Small sums in a decimal currency keep their cents, not "€0".
  if (Math.abs(v) < 10 && Math.abs(v) >= 0.005 && Math.abs(v - Math.round(v)) >= 0.05 && digits === 0 && !['JPY', 'KRW', 'IDR', 'VND', 'IRR'].includes(currency.code)) return `${currency.symbol}${v.toFixed(2)}`;
  return `${currency.symbol}${rounded.toLocaleString('en-US')}`;
}

/** Convert "$12,345", "$1.2M", "$45K" in display text into the country's currency. */
export function localizeMoney(text, country) {
  if (!country || country.id === 'US') return text;
  const ruler = moneyRulerOf(country.id);
  const mc = ruler && COUNTRIES[ruler]?.currency ? COUNTRIES[ruler] : country;
  const cur = periodCurrency(mc.id, mc.currency);
  return text.replace(/(-?)\$(\d[\d,]*(?:\.\d+)?)([KMBkmb])?(?![A-Za-z0-9])/g, (m, sign, num, suffix) => {
    const n = Number(num.replace(/,/g, ''));
    if (!Number.isFinite(n)) return m;
    if (suffix) {
      const v = n * cur.perUsd;
      return `${sign}${cur.symbol}${v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(1).replace(/\.0$/, '')}${suffix}`;
    }
    return sign + formatLocal(n, cur);
  });
}

/** Wording every country outside the US shares (parties pick candidates; laws are regional or national). */
const ABROAD_TERMS = {
  // Offences: most countries don't split crimes into felonies and misdemeanors.
  Felonies: 'Serious offences', felonies: 'serious offences', Felony: 'Serious offence', felony: 'serious offence',
  Misdemeanors: 'Minor offences', misdemeanors: 'minor offences', Misdemeanor: 'Minor offence', misdemeanor: 'minor offence',
  'federal felony': 'serious offence', 'Violent federal serious offence': 'Violent serious offence', 'federal wire fraud': 'wire fraud', 'a federal crime': 'a crime', 'The FBI solves most of these': 'The police solve most of these',
  'county courthouse': 'courthouse', 'at the county': 'at the local council', 'County Jail': 'Remand Prison', 'County Public Health': 'Local Public Health', 'Public EMS (City / County)': 'Public Ambulance Service',
  'Federal Law Enforcement': 'National Law Enforcement', 'Intelligence Community': 'Intelligence Services', 'Federal corporate tax rate': 'Corporate tax rate', 'State corporate tax surcharge': 'Regional business tax surcharge', 'of the state rate': 'of the regional rate',
  'Your congressional nomination interview went nowhere this year.': 'You missed the cut in the academy\'s entrance selection this year.',
  'High-school GPA': 'School grade average', 'high-school GPA': 'school grades', GPA: 'grade average',
  HOA: 'owners\' association fees',
  'a county jail cell': 'a police cell', 'county jail': 'remand prison', 'the SEC': 'the financial regulator', 'Dignity Memorial': 'the funeral home',
  // Tax arrears: every country has a tax authority, not the IRS.
  'You Owe the IRS': 'You Owe Back Taxes', 'IRS Audit': 'Tax Audit', 'IRS wage levy': 'Tax arrears deducted from wages', 'IRS installment': 'Tax payment-plan', 'IRS payment': 'Tax arrears payment', 'an IRS audit': 'a tax audit', 'IRS debt': 'tax debt', 'federal tax lien': 'tax charge', 'The IRS': 'The tax authority', 'the IRS': 'the tax authority', 'New city ordinance': 'New local bylaw', '401(k) contribution': 'Pension contribution', '401(k)': 'workplace pension',
  // State-police events: national and state forces abroad don't call their officers troopers.
  // Laws, events and offices with US names.
  'Standard (OSHA)': 'Standard', 'Forklift Operator Certification (OSHA)': 'Forklift operator licence', OSHA: 'the workplace-safety regulator',
  'Federal employees can\'t run (Hatch Act)': 'Civil servants must resign to stand for office', 'Active duty can\'t run (Hatch Act)': 'Serving forces members can\'t stand for office',
  'Hatch Act: you\'re running for office': 'Civil servants can\'t campaign for office', 'misled Congress': 'misled Parliament', 'The FBI traced the bitcoin': 'Cybercrime detectives traced the bitcoin', 'Report it to the FBI': 'Report it to the police', 'USERRA protects your job': 'Reservist employment law protects your job',
  'Presidential Early Career Award for Scientists and Engineers': 'National Early-Career Research Award', 'The U.S. government\'s highest honor for early-career researchers.': 'The government\'s highest honour for early-career researchers.',
  'Presented by the President at the White House.': 'Presented by the head of state.', 'Lasker Award': 'National Medical Research Prize', 'America\'s top prize in medical research.': 'The nation\'s top prize in medical research.', '"America\'s Nobel."': '"the nation\'s Nobel."', 'DAISY Award for Extraordinary Nurses': 'Nurse of the Year Award', 'National Medal of Science': 'National Science Medal', 'Pulitzer Prize in History': 'National History Book Prize', 'For a distinguished book on American history.': 'For a distinguished book on the nation\'s history.', 'The FBI has your picture.': 'The police have your picture.', 'Twenty-dollar ride.': 'A cheap ride home.',
  'State Active Duty: ': 'Domestic call-out: ', 'The governor activated your Guard unit for': 'The government called out your reserve unit for', 'The governor activated your unit for the unrest in': 'The government called out your unit for the unrest in',
  'State active duty pay': 'Call-out pay', 'State active duty —': 'Domestic call-out —', 'Counterfeiting U.S. Currency': 'Counterfeiting banknotes', ' (Military Selective Service Act)': '',
  'every spare dollar': 'every spare penny', 'every dollar': 'every penny',
  'the FBI traced the bitcoin': 'cybercrime detectives traced the bitcoin', 'an ATF trace of a crime gun': 'a police trace of a crime gun', 'An ATF trace of a crime gun': 'A police trace of a crime gun',
  ' (18 U.S.C. § 1708)': '', ' (18 U.S.C. § 794)': '', 'Straw purchases, sold up the I-95 "iron pipeline"': 'Straw purchases, sold on to gangs',
  'You moved guns bought in loose-law states to buyers up north.': 'You had straw buyers purchase guns and sold them on to gangs.',
  'packed for the Fourth of July': 'packed for the holiday weekend', 'Thanksgiving was frosty.': 'The holidays were frosty.', 'Thanksgiving waiting': 'the holidays waiting', 'The DEA audited': 'The medicines regulator audited',
  'one of the governor\'s biggest donors': 'one of the governing party\'s biggest donors', 'at the pleasure of the governor': 'at the pleasure of the minister',
  'Paid Fire Chief': 'Full-time Chief Fire Officer', 'Paid Chief of Operations': 'Full-time Head of Operations',
  'A Fellow Trooper': 'A Fellow Officer', 'off-duty trooper': 'off-duty officer', 'Call a trooper': 'Call for backup',
  'Police Purple Heart': 'Injured on Duty award', 'Police Medal of Valor': 'Police Medal for Gallantry', 'Fire Department Medal of Valor': 'Fire Service Gallantry Award', 'Medal of Valor': 'Medal for Gallantry',
  'NSF Graduate Research Fellowship': 'national doctoral research fellowship', 'NSF Graduate Research Fellow': 'National doctoral research fellow', 'NSF GRFP': 'doctoral fellowship', 'Presidential Rank Award': 'Senior civil service award',
  'revenue, CPS, natural resources, DOT, courts': 'revenue, child protection, environment, transport, courts',
  'laid off from the county': 'laid off from the council',
  // Professional exams by function rather than by US brand.
  'USMLE Step 1': 'the first medical licensing exam', 'USMLE Step 2 CK': 'the final medical licensing exam', 'USMLE Step 3': 'the last licensing exam', 'Match Day': 'Training-post allocation day', 'the Match': 'the specialty-training allocation',
  NCLEX: 'the nursing licensure exam', NAPLEX: 'the pharmacy licensing exam', 'Series 7': 'the securities licence exam', FINRA: 'the financial regulator', NREMT: 'the paramedic registration exam',
  'the Fed is raising rates': 'the central bank is raising rates', 'the Fed': 'the central bank', 'The Fed': 'The central bank', 'Highway patrol': 'Traffic police', 'your state housing agency\'s first-time homebuyer program': 'a first-home buyer scheme', 'state intestacy law decides': 'the law of succession decides', 'Federal and foreign convictions can only be pardoned': 'Convictions abroad can only be pardoned', 'Scales the state income tax everyone in the state pays.': 'Scales the regional income tax everyone in the region pays.',
  'Appointed by the governor': 'Appointed by the regional government', 'appointed by the governor': 'appointed by the regional government', 'Governors appoint judges and agency heads.': 'Regional and national governments appoint agency heads; judges are career appointments.',
  'Signals Intelligence (NSA)': 'signals intelligence', 'Clandestine Service (CIA Operations)': 'the clandestine service', 'Intelligence Analysis (CIA · DIA · NGA)': 'intelligence analysis',
  'FAA Part 135 Air Carrier Certificate': 'Air Operator Certificate (AOC)', 'DEA Registration': 'controlled-drugs licence', 'Board of Pharmacy permit plus DEA registration': 'Pharmacy regulator premises registration plus a controlled-drugs licence', 'DEA registration': 'a controlled-drugs licence', 'Payroll tax (FICA)': 'Employer contributions',
  'Your congressional representative nominated you to the service academies!': 'You passed the military academy\'s entrance selection!', 'U.S. Military Academy (West Point)': 'the national military academy', 'U.S. Naval Academy (Annapolis)': 'the naval academy', 'U.S. Air Force Academy': 'the air force academy', 'New state law': 'New regional law', 'New federal law': 'New national law', 'lost the primary for': 'weren\'t picked as your party\'s candidate for', 'won the primary for': 'were picked as your party\'s candidate for',
  'An extra state tax on corporate profits.': 'An extra regional tax on corporate profits.', '2 points per dollar': '2 points per unit of currency spent', 'Federal student loans are paused while you serve.': 'Student loans are paused while you serve.', 'plus an edge in federal hiring': 'plus an edge in public-sector hiring', 'State income tax': 'Regional income tax', 'Legal to buy at a dispensary under state law (still federally illegal).': 'Legal to buy at licensed shops.' };

/** The emergency number to dial (where it isn't 911). Packs set `country.emergency`. */
const EMERGENCY_NUMBER = { GB: '999', IE: '112', AU: '000', NZ: '111', DE: '112', FR: '112', IT: '112', ES: '112', JP: '119', KR: '119', IN: '112' };

/** Swap US institution names in display text for the country's own. */
const TERMS_MEMO = new WeakMap();
export function localizeTerms(text, country) {
  if (!country?.terms) return text;
  // A page asks for the same lines render after render: remember each country's answers (a pure lookup).
  let memo = TERMS_MEMO.get(country);
  if (!memo) TERMS_MEMO.set(country, memo = new Map());
  const hit = memo.get(text);
  if (hit !== undefined) return hit;
  const out = localizeTermsUncached(text, country);
  if (memo.size > 6000) memo.clear();
  memo.set(text, out);
  return out;
}
function localizeTermsUncached(text, country) {
  let out = text;
  // Longest phrases first, so "high-school diploma" wins over "high school".
  // Police, fire and veterans' words (world/ServiceTerms.js), under the country's own swaps.
  const pairs = country.sortedTerms ??= Object.entries({ ...ABROAD_TERMS, ...SERVICE_ABROAD, ...SERVICE_TERMS[country.id], ...country.terms }).sort((a, b) => b[0].length - a[0].length);
  for (const [us, local] of pairs) if (out.includes(us)) out = out.split(us).join(local);
  // 911 as a number on its own (not inside an amount like 1,911).
  const dial = country.emergency ?? EMERGENCY_NUMBER[country.id];
  if (dial && out.includes('911')) out = out.replace(/(?<![\d,.$])911(?![\d,])/g, dial);
  return out;
}

/**
 * Localize the text between tags of an HTML string (never attributes or button arguments).
 * `moneyCountry`: whose money to show, when it isn't your country's (posted abroad: world/Posting.js).
 */
export function localizeHtml(html, country, moneyCountry = country) {
  if (moneyCountry && moneyCountry !== country) return localizeHtml(String(html).replace(/>([^<]+)</g, (m, text) => `>${localizeMoney(text, moneyCountry)}<`), country, null);
  if (!country || country.id === 'US') return html;
  // <span data-raw>…</span> is shown as written (a foreign degree keeps its school's own name).
  const raw = [];
  const kept = html.replace(/<span data-raw>([^<]*)<\/span>/g, (m) => `\u0000${raw.push(m) - 1}\u0000`);
  // (Apostrophes arrive escaped; terms are written with plain ones.)
  const money = moneyCountry === null ? (t) => t : (t) => localizeMoney(t, country);
  return kept.replace(/>([^<]+)</g, (m, text) => `>${localizeTerms(money(text.replace(/&#39;/g, '\'')), country).replace(/'/g, '&#39;')}<`).replace(/\u0000(\d+)\u0000/g, (m, i) => raw[Number(i)]);
}

/* ------------------------------------------------------------------ */
/* Systems                                                             */
/* ------------------------------------------------------------------ */

function bracketTax(brackets, amount) {
  let remaining = Math.max(0, amount);
  let lower = 0;
  let tax = 0;
  for (const [upper, rate] of brackets) {
    if (remaining <= 0) break;
    const span = Math.min(remaining, upper - lower);
    tax += span * rate;
    remaining -= span;
    lower = upper;
  }
  return Math.round(tax);
}

/**
 * National income tax on taxable income. Provinces that set their own bands in place of the
 * national ones (Scotland) return 0 here and tax through STATES.
 */
export function nationalIncomeTax(country, taxable, province = null) {
  const t = country.tax;
  if (province?.ownIncomeTax) return 0;
  // The UK withdraws the personal allowance £1 for every £2 over £100,000.
  const allowance = t.taperFrom ? Math.max(0, (t.allowance ?? 0) - Math.max(0, taxable - t.taperFrom) / 2) : t.allowance ?? 0;
  const base = Math.max(0, taxable - allowance);
  // India's section 87A rebate: no tax at all up to the threshold.
  if (t.rebateUpTo && base <= t.rebateUpTo) return 0;
  // Korea's local income tax is a 10% surtax on the national tax.
  return Math.round(bracketTax(t.brackets, base) * (1 + (t.surtax ?? 0)));
}

/** Share of private jobs that are informal (cash, no contract, no contributions or pension credit). */
export const informality = (country) => country?.informality ?? 0;

/** Payroll social contributions on wages (CPP/EI, National Insurance, Sozialversicherung, shakai hoken). */
export function socialContributions(country, wages) {
  return Math.round((country.tax?.contributions ?? []).reduce((sum, c) => sum + Math.max(0, Math.min(wages, c.to) - c.from) * c.rate, 0));
}

/** Child benefit for this many children, tapered above the threshold. */
export function childBenefit(country, children, income) {
  const cb = country.childBenefit;
  if (!cb || !children) return 0;
  const full = cb.amount * children;
  if (income <= cb.phaseOutFrom) return Math.round(full);
  return Math.round(Math.max(0, full * (1 - (income - cb.phaseOutFrom) / cb.phaseOutFrom)));
}

/**
 * The national pension at the standard age, from a record of covered earnings by year
 * (the same `ssEarnings` list the US system keeps).
 */
export function nationalPension(country, earnings) {
  const p = country.pension;
  if (!p) return 0;
  const years = earnings.filter((e) => e > 0);
  if (p.kind === 'flat') {
    if (years.length < p.minYears) return 0;
    return Math.round(p.full * Math.min(1, years.length / p.years));
  }
  if (p.kind === 'cpp') {
    const best = [...years].map((e) => Math.min(e, p.cap)).sort((a, b) => b - a).slice(0, p.years);
    const avg = best.reduce((s, e) => s + e, 0) / p.years;
    return Math.round(avg * p.replace + p.flat);
  }
  if (p.kind === 'points') {
    const points = years.reduce((s, e) => s + Math.min(e, p.cap) / p.average, 0);
    return Math.round(points * p.pointValue);
  }
  if (p.kind === 'avgReplace') {
    // Korea's NPS: a share of career-average earnings for a full career, pro rata for fewer years.
    if (years.length < p.minYears) return 0;
    const capped = years.map((e) => Math.min(e, p.cap));
    const avg = capped.reduce((s, e) => s + e, 0) / capped.length;
    return Math.round(avg * p.replace * Math.min(1, capped.length / p.years));
  }
  if (p.kind === 'notional') {
    // Italy's contribution-based pension: 33% of every year's pay into a notional account, converted at retirement.
    if (years.length < p.minYears) return 0;
    const account = years.reduce((s, e) => s + Math.min(e, p.cap) * p.rate, 0);
    return Math.round(account * p.coefficient);
  }
  if (p.kind === 'account') {
    // Mexico's AFORE: contributions grow in an individual account, annuitized; plus the universal flat pension.
    let account = 0;
    for (const e of years) account = account * (1 + p.growth) + Math.min(e, p.cap) * p.rate;
    return Math.round(account / p.annuity + p.flat);
  }
  if (p.kind === 'sss') {
    // Philippine SSS: ₱300 + 20% of the average monthly salary credit + 2% a year past 10, or 40% if higher.
    if (years.length < p.minYears) return 0;
    const avg = years.map((e) => Math.min(e, p.cap)).reduce((s, e) => s + e, 0) / years.length;
    return Math.round(Math.max(p.base + avg * (0.2 + 0.02 * Math.max(0, years.length - 10)), avg * 0.4));
  }
  if (p.kind === 'eps') {
    // India's EPS: pensionable salary (capped) × years ÷ 70.
    if (years.length < p.minYears) return 0;
    const capped = years.map((e) => Math.min(e, p.cap));
    const avg = capped.reduce((s, e) => s + e, 0) / capped.length;
    return Math.round((avg * capped.length) / p.divisor);
  }
  if (p.kind === 'tiered') {
    const basic = p.basic * Math.min(1, years.length / p.years);
    const capped = years.map((e) => Math.min(e, p.cap));
    const avg = capped.reduce((s, e) => s + e, 0) / Math.max(1, capped.length);
    return Math.round(basic + avg * p.accrual * capped.length);
  }
  return 0;
}

/** The railway companies of a country outside the US: the national passenger railway and its freight arm. */
export const railwaysAbroad = (cc) => [`${COUNTRIES[cc]?.name ?? 'National'} Railways`, `${COUNTRIES[cc]?.name ?? 'National'} Rail Freight`];
