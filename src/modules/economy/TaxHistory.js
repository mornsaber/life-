/**
 * Taxes of their time: what the income tax was in this country and year, who paid it, what
 * else the state took (VAT and its forerunners, wealth taxes, contributions on wages), and the
 * year's real top rate. Finances asks eraIncomeTax for the year's bill; life/TaxEra.js runs the
 * news of new taxes, the wealth tax, tax havens and tax exile.
 *
 * Whether there is an income tax at all stays with world/Eras.eraTaxShare (and the StatuteBook
 * that lets a world's own parliament bring one in or repeal it). This file adds three things:
 *
 *   exemption   before income tax became a mass tax it fell on the well-off: Peel's 1842 tax
 *               began at £150 when a labourer earned perhaps £40 a year; America's 1913 tax at
 *               $3,000 when the average wage was under $700. Below the era's exemption (a
 *               multiple of the typical wage) nothing is due, and it is deducted above it.
 *   top rate    the real top marginal rate of the year (national rates; local taxes left out).
 *               Where it was far above today's (America's 94% in 1944, Britain's 98% on
 *               unearned income in 1974–79), very high incomes pay part of the difference.
 *   avoidance   an offshore arrangement or tax exile (life/TaxEra.js) takes a share off the bill.
 *
 * Approximation: the top rates are the headline statutory national rates, rounded; few people
 * ever paid them, because of shelters, capital gains and income averaging, so only half the
 * difference to today's top rate is charged (TOP_EFFECTIVE), and only above TOP_FROM typical
 * wages. Pre-1914 and wartime rates outside the US and Britain, Sweden's combined rates and
 * the dates of the smaller steps are rounded from the long-run series (Piketty, Saez, OECD).
 */
import { yearNow, eraTaxShare } from '../world/Eras.js';
import { wageScale } from './EraEconomy.js';

/** A typical full-time wage today, in the game's dollars (the anchor for exemptions and the top bracket). */
const TYPICAL_PAY = 60000;
/** The top bracket of the high-rate decades began at roughly 20 times the average wage (Approximation). */
export const TOP_FROM = 20;
/** Share of the gap between the era's top rate and today's that the very rich actually paid (Approximation). */
export const TOP_EFFECTIVE = 0.5;

/** [from year, top marginal rate (0 = no income tax), what it was]. The last row is today's. */
export const TOP_RATES = {
  US: [
    [1800, 0, 'No federal income tax: the Union lives on customs duties and the sale of public land.'],
    [1862, 0.05, 'The Revenue Act of 1862: the Civil War income tax, 3% over $600 and 5% over $10,000.'],
    [1864, 0.1, 'The Civil War income tax at its height: 10% over $10,000.'],
    [1867, 0.05, 'The war over, the income tax is cut to 5% over $1,000.'],
    [1871, 0.025, 'The income tax is down to 2.5%, and Congress lets it lapse after 1872.'],
    [1873, 0, 'No federal income tax: the Civil War tax lapsed in 1872.'],
    [1894, 0, 'Congress passed a 2% income tax in 1894; the Supreme Court struck it down (Pollock v. Farmers\' Loan & Trust, 1895) before it was collected.'],
    [1913, 0.07, 'The Sixteenth Amendment (1913): a 1% normal tax over $3,000, and a surtax up to 7% over $500,000.'],
    [1916, 0.15, 'The Revenue Act of 1916 doubles the rates for preparedness.'],
    [1917, 0.67, 'The War Revenue Act: the First World War is paid for by the rich.'],
    [1918, 0.77, 'The First World War top rate: 77%.'],
    [1919, 0.73, 'Peace, and the top rate comes down a little: 73%.'],
    [1922, 0.58, 'The Mellon tax cuts begin: 58%.'],
    [1924, 0.46, 'The Mellon cuts continue: 46%.'],
    [1925, 0.25, 'The Mellon cuts: 25% at the top, and most families pay no income tax at all.'],
    [1932, 0.63, 'The Revenue Act of 1932: the Depression budget raises the top rate to 63%.'],
    [1936, 0.79, 'The "soak the rich" Revenue Act: 79%.'],
    [1941, 0.81, 'Rearmament: 81%.'],
    [1942, 0.88, 'The Revenue Act of 1942 and the 5% Victory Tax: income tax becomes a mass tax.'],
    [1944, 0.94, '94% over $200,000; since July 1943 tax is withheld from every paycheck (the Current Tax Payment Act).'],
    [1946, 0.86, 'The war over, the top rate eases to 86.45%.'],
    [1951, 0.91, 'Korea: 91% at the top, through the 1950s.'],
    [1964, 0.77, 'The Kennedy–Johnson tax cut begins: 77%.'],
    [1965, 0.7, 'The Revenue Act of 1964: a 70% top rate, which lasts until 1981.'],
    [1982, 0.5, 'The Economic Recovery Tax Act of 1981: 50%.'],
    [1987, 0.385, 'The Tax Reform Act of 1986 phases in: 38.5%.'],
    [1988, 0.28, 'The Tax Reform Act of 1986: two brackets, and a 28% top rate.'],
    [1991, 0.31, 'The 1990 budget deal: 31%.'],
    [1993, 0.396, 'The 1993 budget: 39.6%.'],
    [2001, 0.391, 'The Bush tax cuts begin: 39.1%.'],
    [2003, 0.35, 'The Bush tax cuts: 35%.'],
    [2013, 0.396, 'The fiscal cliff deal: 39.6% again.'],
    [2018, 0.37, 'The Tax Cuts and Jobs Act: 37%.'],
  ],
  GB: [
    [1700, 0, 'No income tax: the state lives on customs, excise and the land tax.'],
    [1799, 0.1, 'Pitt\'s income tax (1799): two shillings in the pound, 10% on incomes over £200, to pay for the war with France.'],
    [1803, 0.05, 'Addington\'s income tax, deducted at source, after the Peace of Amiens broke down.'],
    [1806, 0.1, 'The war tax at 10% again.'],
    [1817, 0, 'No income tax: Parliament abolished it after Waterloo (1816) and had the records pulped.'],
    [1842, 0.029, 'Peel brought income tax back (1842): 7d in the pound, about 3%, on incomes over £150, "for three years".'],
    [1854, 0.067, 'The Crimean War doubles the income tax: 1s 4d in the pound.'],
    [1858, 0.029, 'Income tax at a few pence in the pound; Gladstone still hopes to abolish it.'],
    [1900, 0.05, 'The Boer War: a shilling in the pound.'],
    [1909, 0.083, 'Lloyd George\'s People\'s Budget: a supertax on incomes over £5,000.'],
    [1915, 0.34, 'The First World War: the standard rate and the supertax climb year by year.'],
    [1918, 0.525, 'The war\'s top rate: 52.5% with supertax.'],
    [1920, 0.6, 'Supertax and the standard rate: 60% at the top.'],
    [1939, 0.75, 'Rearmament and war: 75%.'],
    [1941, 0.975, 'The war: a standard rate of 10s in the pound (50%) and surtax, 97.5% at the top; PAYE takes tax from wages from 1944.'],
    [1953, 0.925, 'Surtax eases a little: 92.5%.'],
    [1960, 0.8875, 'Surtax: 88.75% at the top.'],
    [1965, 0.9125, '91.25% at the top.'],
    [1972, 0.75, 'The Barber reforms: 75%.'],
    [1974, 0.83, 'Healey\'s budget: 83% on earned income, 98% on unearned with the investment income surcharge — the tax-exile years.'],
    [1979, 0.6, 'Howe\'s first budget: 60%.'],
    [1988, 0.4, 'Lawson\'s 1988 budget: one 40% higher rate.'],
    [2010, 0.5, 'The 50p rate on incomes over £150,000.'],
    [2013, 0.45, 'The additional rate: 45%.'],
  ],
  SE: [
    [1800, 0, 'No national income tax worth the name: the crown lives on land, customs and excise.'],
    [1902, 0.04, 'A progressive state income tax (1902) on top of the municipal tax.'],
    [1920, 0.3, 'War and the defence tax: about 30% at the top.'],
    [1939, 0.5, 'The war years: about half at the top, state and municipal together.'],
    [1950, 0.7, 'The folkhem: about 70% at the top, state and municipal together.'],
    [1971, 0.8, 'About 80% at the top, and separate taxation of husband and wife.'],
    [1976, 0.85, 'About 85% at the top; once employer contributions are counted, some self-employed pay over 100% at the margin (the Pomperipossa case, 1976).'],
    [1983, 0.8, 'The "wonderful night" deal of 1981 starts to bring the top rate down.'],
    [1991, 0.51, 'The "tax reform of the century" (1990–91): about 51% at the top.'],
    [2020, 0.52, 'About 52% at the top, municipal and state together.'],
  ],
  FR: [
    [1800, 0, 'No income tax: the state lives on the "four old ladies": land, doors and windows, the patente and the personal tax.'],
    [1914, 0.02, 'Caillaux\'s impôt sur le revenu, voted in July 1914: 2% at the top, first collected in 1916.'],
    [1917, 0.125, 'The war: 12.5%.'],
    [1918, 0.2, 'The war: 20%.'],
    [1920, 0.5, 'Paying for the war: 50%.'],
    [1924, 0.72, 'The franc crisis: 72%.'],
    [1925, 0.6, '60%.'],
    [1928, 0.333, 'Poincaré\'s stabilisation: 33%.'],
    [1936, 0.4, 'The Popular Front: 40%.'],
    [1937, 0.48, '48%.'],
    [1945, 0.7, 'The Liberation: 70%.'],
    [1946, 0.6, '60%, with the family quotient for couples and children.'],
    [1959, 0.65, 'The 1959 reform (IRPP): about 65% at the top.'],
    [1982, 0.65, 'Mitterrand: 65%, and a wealth tax.'],
    [1987, 0.568, '56.8%.'],
    [2000, 0.54, '54%.'],
    [2006, 0.4, '40%.'],
    [2013, 0.45, '45%.'],
  ],
  DE: [
    [1800, 0, 'No income tax in the German states: land, trades and excise.'],
    [1891, 0.04, 'Miquel\'s Prussian income tax (1891): 0.6% to 4%, on a declaration.'],
    [1920, 0.6, 'Erzberger\'s reform (1920): one Reich income tax, up to 60%, withheld from wages.'],
    [1925, 0.4, 'After the inflation: 40%.'],
    [1934, 0.5, 'About 50% at the top, with war surcharges later.'],
    [1946, 0.95, 'The Allied Control Council\'s tax law: up to 95%.'],
    [1953, 0.7, 'West Germany\'s first reforms: about 70%.'],
    [1958, 0.53, 'The 1958 reform: 53%, and income splitting for couples.'],
    [1975, 0.56, '56%.'],
    [1990, 0.53, '53%.'],
    [2001, 0.485, '48.5%.'],
    [2005, 0.42, '42%.'],
    [2007, 0.45, 'The "rich man\'s tax" (Reichensteuer): 45%.'],
  ],
  JP: [
    [1800, 0, 'No income tax: the land tax pays for the state.'],
    [1887, 0.03, 'The income tax law of 1887: 1% to 3%, on the few with incomes over 300 yen.'],
    [1920, 0.36, 'About 36% at the top.'],
    [1940, 0.65, 'The 1940 reform and the war: withholding from wages, and about 65% at the top.'],
    [1950, 0.55, 'The Shoup reforms: 55%.'],
    [1953, 0.65, '65%.'],
    [1974, 0.75, '75% national tax at the top.'],
    [1984, 0.7, '70%.'],
    [1987, 0.6, '60%.'],
    [1989, 0.5, '50%, and the new consumption tax.'],
    [1999, 0.37, '37%.'],
    [2007, 0.4, '40%.'],
    [2015, 0.45, '45%.'],
  ],
  CA: [
    [1800, 0, 'No income tax: the Dominion lives on customs duties.'],
    [1917, 0.25, 'The Income War Tax Act (1917), a "temporary" wartime measure that was never repealed.'],
    [1920, 0.4, 'The surtax after the war: about 40%.'],
    [1943, 0.84, 'The Second World War: about 84% federal at the top.'],
    [1949, 0.8, 'About 80% federal at the top.'],
    [1972, 0.47, 'The 1971 reform: 47% federal.'],
    [1982, 0.34, '34% federal.'],
    [1988, 0.29, 'The 1987 reform: 29% federal.'],
    [2016, 0.33, '33% federal.'],
  ],
  AU: [
    [1800, 0, 'No federal income tax: the colonies and states tax income themselves, lightly.'],
    [1915, 0.25, 'The federal income tax (1915), to pay for the war.'],
    [1942, 0.75, 'Uniform taxation (1942): Canberra takes over income tax from the states.'],
    [1984, 0.6, '60%.'],
    [1987, 0.49, '49%.'],
    [1990, 0.47, '47%.'],
    [2007, 0.45, '45%.'],
  ],
  IN: [
    [1800, 0, 'No income tax: the land revenue pays for the government (James Wilson tried one in 1860–65, after the Mutiny).'],
    [1886, 0.05, 'The income tax of 1886, on the few with incomes over 500 rupees.'],
    [1922, 0.3, 'The Income-tax Act 1922: about 30% at the top with super-tax.'],
    [1940, 0.6, 'The war: about 60% at the top.'],
    [1971, 0.9775, '97.75% at the top with surcharge.'],
    [1976, 0.77, '77%.'],
    [1985, 0.5, '50%.'],
    [1992, 0.4, '40%.'],
    [1997, 0.3, '30% (plus surcharge on high incomes).'],
  ],
};
/** The rows in year order. */
const ROWS_SORTED = Object.fromEntries(Object.entries(TOP_RATES).map(([cc, rows]) => [cc, [...rows].sort((a, b) => a[0] - b[0])]));

/** This year's row for the country: { from, rate, note } or null where there's no table. */
export function topRateRow(cc, y) {
  const rows = ROWS_SORTED[cc];
  if (!rows) return null;
  const row = rows.filter(([from]) => y >= from).at(-1);
  if (!row) return { from: 0, rate: 0, note: 'No income tax yet.' };
  return { from: row[0], rate: row[1], note: row[2] };
}
/** Today's top rate (the table's last row). */
export const todayTopRate = (cc) => ROWS_SORTED[cc]?.at(-1)?.[1] ?? null;

/**
 * The exemption, in typical wages, while income tax was a tax on the well-off: [from, multiple],
 * null once it was a mass tax (the modern allowances in Finances apply). America's $3,000 in
 * 1913, $1,000 single and $2,000 married from 1917, $800 in 1940, the Victory Tax on everyone
 * over $624 in 1942; Britain's £60–200 under Pitt, £150 from Peel to 1914, then a falling
 * threshold until PAYE (1944). Elsewhere a rough default: before 1914 a tax on the rich, between
 * the wars on the middle class, mass after 1940. Approximation: one multiple per span.
 */
const EXEMPTION = {
  US: [[0, 2.5], [1913, 4], [1917, 1.5], [1925, 2], [1932, 1.2], [1940, 0.6], [1942, 0.3], [1944, null]],
  GB: [[0, 2], [1842, 3], [1915, 1.3], [1920, 1], [1939, 0.6], [1944, null]],
  '*': [[0, 2.5], [1914, 1], [1940, null]],
};
export function exemptionMultiple(cc, y) {
  const rows = EXEMPTION[cc] ?? EXEMPTION['*'];
  return rows.filter(([from]) => y >= from).at(-1)?.[1] ?? null;
}
const typicalPay = (state) => TYPICAL_PAY * wageScale(state);

/**
 * VAT (or GST) by country: [from, name]. Before it, consumption was taxed by excise, turnover or
 * purchase taxes (Germany's Umsatzsteuer from 1918, Britain's purchase tax 1940–73), and America's
 * state sales taxes began with Mississippi's in 1932.
 */
export const VAT_FROM = {
  FR: [1954, 'TVA (taxe sur la valeur ajoutée), Maurice Lauré\'s invention'], DK: [1967, 'moms'], DE: [1968, 'Mehrwertsteuer'], SE: [1969, 'moms'], NL: [1969, 'BTW'],
  BE: [1971, 'TVA/BTW'], IE: [1972, 'VAT'], GB: [1973, 'VAT, replacing purchase tax on joining the EEC'], IT: [1973, 'IVA'], AT: [1973, 'Mehrwertsteuer'], NO: [1970, 'merverdiavgift'],
  KR: [1977, 'VAT'], MX: [1980, 'IVA'], PT: [1986, 'IVA'], ES: [1986, 'IVA'], NZ: [1986, 'GST'], JP: [1989, 'consumption tax (shōhizei), 3%'], CA: [1991, 'GST, replacing the manufacturers\' sales tax'],
  ZA: [1991, 'VAT'], RU: [1992, 'VAT (NDS)'], CN: [1994, 'VAT'], CH: [1995, 'VAT (MWST/TVA)'], AU: [2000, 'GST'], IN: [2017, 'GST (state VATs from 2005)'],
  BR: [1967, 'ICM, a state value-added tax'], AR: [1975, 'IVA'], PL: [1993, 'VAT'], IL: [1976, 'VAT'], TR: [1985, 'KDV'], SG: [1994, 'GST'],
};
/** Before VAT, the share of today's consumption tax that excise, turnover and purchase taxes came to (Approximation). */
const PRE_VAT_SHARE = 0.4;
/** The consumption tax in force: today's rate, or the share of it the older taxes came to. */
export function eraSalesTax(state, rate) {
  if (!state?.era) return rate;
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  // America: no state sales tax before Mississippi's (1932), but tariffs and excise weighed as
  // heavily on what people bought (Approximation: today's rate kept throughout).
  if (cc === 'US') return rate;
  const vat = VAT_FROM[cc];
  return vat && y < vat[0] ? rate * PRE_VAT_SHARE : rate;
}

/**
 * Wealth taxes: [from, until, name]. A yearly charge on net wealth above a threshold. France's
 * impôt sur les grandes fortunes 1982–86, the ISF 1989–2017 (property only, the IFI, from 2018);
 * Sweden's förmögenhetsskatt to 2007; West Germany's Vermögensteuer, not levied after 1996 (the
 * Constitutional Court's 1995 ruling); Spain's from 1978, suspended 2008–2010; Norway's and the
 * Swiss cantons' throughout; India's Wealth Tax Act 1957–2015; the Netherlands' to 2001; Denmark's
 * to 1997. Approximation: one threshold (WEALTH_FROM, today's dollars) and one rate.
 */
export const WEALTH_TAX = {
  FR: [[1982, 1987, 'impôt sur les grandes fortunes'], [1989, 2018, 'impôt de solidarité sur la fortune (ISF)']],
  SE: [[1911, 2007, 'förmögenhetsskatt']], DE: [[1923, 1997, 'Vermögensteuer']], ES: [[1978, 2008, 'impuesto sobre el patrimonio'], [2011, 9999, 'impuesto sobre el patrimonio']],
  NO: [[1892, 9999, 'formuesskatt']], CH: [[1848, 9999, 'cantonal wealth tax']], IN: [[1957, 2016, 'wealth tax (Wealth Tax Act 1957)']], NL: [[1892, 2001, 'vermogensbelasting']], DK: [[1903, 1997, 'formueskat']],
};
export const WEALTH_FROM = 1500000;
export const WEALTH_RATE = 0.007;
export function wealthTaxHere(state) {
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const row = (WEALTH_TAX[cc] ?? []).find(([from, until]) => y >= from && y < until);
  return row ? { name: row[2], from: row[0], until: row[1] } : null;
}

/** Social contributions on wages began with the state pension: Bismarck's 1889, Britain's National Insurance 1911, America's Social Security tax 1937. */
const PAYROLL_FROM = { US: [1937, 'the Social Security tax (1% each from worker and employer in 1937)'], GB: [1911, 'National Insurance stamps (1911)'], DE: [1884, 'Bismarck\'s sickness and old-age insurance'], FR: [1930, 'the assurances sociales (1928–30)'], JP: [1942, 'the workers\' pension insurance'], SE: [1913, 'the national pension contribution'], CA: [1966, 'Canada Pension Plan contributions (unemployment insurance from 1940)'], AU: [1942, 'the payroll tax (1941) and the social services contribution'] };
export const payrollTaxNote = (state) => {
  const cc = state.character.countryId ?? 'US';
  const row = PAYROLL_FROM[cc];
  return row && yearNow(state) >= row[0] ? row[1] : null;
};

/** What an offshore arrangement or tax exile takes off the bill (life/TaxEra.js sets them). */
export function avoidanceFactor(state) {
  const T = state.taxEra;
  if (!T) return 1;
  let k = 1;
  // A non-resident pays only on income earned at home (Approximation: 60% off).
  if (T.exile) k *= 0.4;
  if (T.offshore?.kind === 'legal') k *= 0.9;
  if (T.offshore?.kind === 'secret') k *= 0.75;
  return k;
}

/**
 * The year's income tax: today's bill (`bill`, already worked out from the country's brackets)
 * scaled to its era, with the era's exemption and top rate, less any avoidance. `ordinary` is the
 * year's taxable income (ordinary pay and capital gains); `contributions` (part of the bill) are social contributions on
 * wages, which every worker paid from the start, so the exemption doesn't touch them. Records
 * what it did on state.taxEra.last.
 */
export function eraIncomeTax(state, bill, ordinary, contributions = 0) {
  const share = eraTaxShare(state);
  const T = state.taxEra;
  if (!share || bill <= 0) {
    if (T) T.last = { share, surcharge: 0, saved: 0, bill: 0 };
    return 0;
  }
  const cc = state.character.countryId ?? 'US';
  const y = yearNow(state);
  const pay = typicalPay(state);
  const social = Math.min(bill, Math.max(0, contributions)) * share;
  let tax = bill * share - social;
  const ex = state.era ? exemptionMultiple(cc, y) : null;
  if (ex) tax *= Math.max(0, 1 - (ex * pay) / Math.max(1, ordinary));
  tax += social;
  let surcharge = 0;
  const top = state.era ? topRateRow(cc, y) : null;
  const now = todayTopRate(cc);
  if (top && top.rate > now) surcharge = (top.rate - now) * TOP_EFFECTIVE * Math.max(0, ordinary - TOP_FROM * pay);
  tax += surcharge;
  const final = Math.round(tax * avoidanceFactor(state));
  if (T) T.last = { share, surcharge: Math.round(surcharge), saved: Math.round(tax) - final, bill: final };
  return final;
}
