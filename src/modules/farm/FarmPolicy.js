/**
 * Farm policy through history. Farm.js pays today's schemes (Price Loss Coverage, the CAP's basic
 * income support, the Sustainable Farming Incentive, AgriStability, PM-KISAN); before those
 * existed, a farmer was paid what the policy of the day paid, or nothing at all.
 *
 *   United States  nothing before the New Deal; the Agricultural Adjustment Act (May 1933) paid
 *                  farmers to take land out of corn, wheat, cotton and rice (struck down in
 *                  United States v. Butler, January 1936); soil-conserving payments under the Soil
 *                  Conservation and Domestic Allotment Act (1936); the Commodity Credit
 *                  Corporation's non-recourse loans at a support price (the 1938 Act, to 1973);
 *                  target prices and deficiency payments (1973 to 1995); Freedom to Farm's
 *                  production flexibility contracts (1996 to 2001) and the emergency market-loss
 *                  payments of 1998 to 2001; direct and counter-cyclical payments (2002 to 2013).
 *   The EEC/EU     the founding six from the first common market organisations (1962); Britain,
 *                  Ireland and Denmark from 1973, Greece 1981, Spain and Portugal 1986, Sweden,
 *                  Finland and Austria 1995. Intervention buying held prices up until the
 *                  MacSharry reform (1992) cut them and paid per hectare instead; decoupled single
 *                  payments from 2005, the Basic Payment Scheme from 2015, today's scheme from 2023.
 *   Britain        the Corn Production Act's guaranteed wheat and oats prices (1917, repealed 1921),
 *                  the Wheat Act's deficiency payments (1932), the Agriculture Act of 1947's
 *                  guaranteed prices fixed at the Annual Review; the CAP from 1973 (1 January); the
 *                  Sustainable Farming Incentive from 2022.
 *   Elsewhere      Canada's NISA (1991) and CAIS (2003) before AgriStability (2007); Australia's
 *                  Exceptional Circumstances drought relief (1992) before the Farm Household
 *                  Allowance (2014); Japan's Food Control Act rice price (1942 to 1995) and the
 *                  paddy-diversion payments of gentan (from 1971); Korea's government rice purchase
 *                  (from 1950) before direct payments (2005); China's grain subsidies (2004);
 *                  India's PM-KISAN (2019); New Zealand's supplementary minimum prices (1978 to
 *                  1984), ended with every other farm subsidy in 1984 to 1987.
 *
 * Approximation: amounts are written as shares of the farm's normal revenue (s.base) or per acre at
 * the scale Farm.js uses, not reconstructed from each programme's rates; dates are the year the
 * programme first paid, rounded to the calendar year.
 */
import { yearNow } from '../world/Eras.js';

/** When each country's farmers came under the CAP (as members of the EEC/EU). */
export const CAP_FROM = { FR: 1962, DE: 1962, IT: 1962, NL: 1962, BE: 1962, LU: 1962, GB: 1973, IE: 1973, DK: 1973, GR: 1981, ES: 1986, PT: 1986, SE: 1995, FI: 1995, AT: 1995, PL: 2004, CZ: 2004, HU: 2004, SK: 2004, SI: 2004, LT: 2004, LV: 2004, EE: 2004, CY: 2004, MT: 2004, RO: 2007, BG: 2007, HR: 2013 };
/** Britain left the CAP's direct payments behind from 2021 (England's phase-out began then). */
const capYears = (cc, y) => CAP_FROM[cc] != null && y >= CAP_FROM[cc] && !(cc === 'GB' && y >= 2021);

const PROGRAM = ['corn', 'wheat', 'cotton', 'rice', 'barley', 'soybeans'];
const BASIC = ['corn', 'wheat', 'cotton', 'rice'];

/** The CAP of a given year, in its phases. */
function capOfDay(y, f, s, add, acres) {
  const arable = s.crops.filter((c) => ['cereal', 'broadleaf', 'legume'].includes(c.group ?? '') || ['wheat', 'barley', 'corn', 'canola', 'soybeans', 'rice', 'potatoes'].includes(c.id));
  if (y < 1993) {
    // Intervention buying: the Community buys at the intervention price, so prices rarely fall.
    for (const c of arable) if (['wheat', 'barley', 'corn', 'rice', 'canola'].includes(c.id) && c.price < 1) add('CAP intervention price', c.base * (1 - c.price) * 0.9);
    if (f.herd?.head && ['dairy', 'beef'].includes(f.herd.kind) && (f.prices?.[f.herd.kind] ?? 1) < 1) add('CAP intervention (butter, skimmed milk and beef)', s.herdBase * (1 - (f.prices[f.herd.kind] ?? 1)) * 0.8);
    return;
  }
  if (y < 2005) {
    // MacSharry: lower support prices, compensated per hectare of arable crops (with set-aside).
    for (const c of arable) if (['wheat', 'barley', 'corn', 'canola', 'soybeans'].includes(c.id)) add('CAP arable area payment', c.acres * 70);
    if (f.herd?.head && f.herd.kind === 'beef') add('CAP suckler cow premium', f.herd.head * 90);
    if (f.herd?.head && f.herd.kind === 'sheep') add('CAP ewe premium', f.herd.head * 18);
    return;
  }
  add(y < 2015 ? 'CAP Single Payment' : 'CAP Basic Payment', acres * 95);
  if (y >= 2015 && (f.practices?.cover || f.practices?.noTill || f.practices?.organic != null)) add('CAP greening payment', acres * 25);
}

/**
 * The payments a farm drew in a past year, as Farm.js's lines ({ label, amount }), or null when
 * today's scheme (Farm.js's own) is in force. s: { crops, weather, base, net, rng, herdBase }.
 */
export function policyOfDay(state, f, s, scheme, acres) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const lines = [];
  const add = (label, amount) => {
    if (!(amount > 0)) return;
    const l = lines.find((x) => x.label === label);
    if (l) l.amount += Math.round(amount);
    else lines.push({ label, amount: Math.round(amount) });
  };
  const disaster = s.weather?.disaster;
  switch (scheme) {
    case 'us':
      if (y >= 2014) return null;
      if (y < 1933) return lines;
      if (y < 1936) { for (const c of s.crops) if (BASIC.includes(c.id)) add('AAA acreage-reduction payment', c.base * 0.12); return lines; }
      if (y < 1938) { for (const c of s.crops) if (PROGRAM.includes(c.id)) add('Soil-conserving payment (Soil Conservation and Domestic Allotment Act)', c.base * 0.06); return lines; }
      if (y < 1974) { for (const c of s.crops) if (BASIC.includes(c.id) && c.price < 0.9) add('CCC price-support loan', c.base * (0.9 - c.price)); return lines; }
      if (y < 1996) { for (const c of s.crops) if (['corn', 'wheat', 'cotton', 'rice', 'barley'].includes(c.id) && c.price < 0.95) add('Deficiency payment (target price)', c.base * (0.95 - c.price) * 0.85); }
      else if (y < 2002) {
        for (const c of s.crops) if (['corn', 'wheat', 'cotton', 'rice', 'barley'].includes(c.id)) add('Production flexibility contract payment', c.acres * 25);
        if (y >= 1998) for (const c of s.crops) if (PROGRAM.includes(c.id) && c.price < 0.9) add('Market loss assistance', c.base * (0.9 - c.price) * 0.7);
      } else {
        for (const c of s.crops) if (PROGRAM.includes(c.id)) add('Direct payment', c.acres * 20);
        for (const c of s.crops) if (PROGRAM.includes(c.id) && c.price < 0.9) add('Counter-cyclical payment', c.base * (0.9 - c.price) * 0.8);
      }
      if (y >= 1986 && f.practices?.cover) add('Conservation Reserve / stewardship payment', acres * 15);
      if (disaster && y >= 1973 && s.rng.chance(0.5)) add('Federal disaster payment', s.base * 0.12);
      return lines;
    case 'eu':
      if (y >= 2023 && capYears(cc, y)) return null;
      if (capYears(cc, y)) capOfDay(y, f, s, add, acres);
      return lines;
    case 'gb':
      if (y >= 2022) return null;
      if (capYears(cc, y)) { capOfDay(y, f, s, add, acres); return lines; }
      if (y >= 2021) { add('Basic Payment (being phased out)', acres * 95 * 0.8); return lines; }
      if (y >= 1917 && y < 1921) { for (const c of s.crops) if (['wheat', 'barley'].includes(c.id) && c.price < 1) add('Corn Production Act guaranteed price', c.base * (1 - c.price)); return lines; }
      if (y >= 1932 && y < 1947) { for (const c of s.crops) if (c.id === 'wheat' && c.price < 1) add('Wheat Act deficiency payment', c.base * (1 - c.price) * 0.9); return lines; }
      if (y >= 1947) {
        for (const c of s.crops) if (['wheat', 'barley', 'potatoes'].includes(c.id) && c.price < 1.05) add('Deficiency payment (Annual Review guaranteed price)', c.base * (1.05 - c.price) * 0.9);
        if (f.herd?.head && f.herd.kind !== 'dairy') add(f.herd.kind === 'sheep' ? 'Hill sheep subsidy' : 'Beef cow subsidy', f.herd.head * (f.herd.kind === 'sheep' ? 6 : 50));
      }
      return lines;
    case 'ca':
      if (y >= 2007) return null;
      if (y < 1991) return lines;
      {
        const avg = f.history?.length >= 3 ? f.history.slice(-5).reduce((a, h) => a + h.net, 0) / Math.min(5, f.history.length) : null;
        if (avg != null && avg > 0 && s.net < avg * 0.7) add(y < 2003 ? 'NISA withdrawal (Net Income Stabilization Account)' : 'CAIS (Canadian Agricultural Income Stabilization)', (avg * 0.7 - s.net) * 0.5);
      }
      return lines;
    case 'au':
      if (y >= 2014) return null;
      if (y >= 1992 && s.weather?.dry && s.net < 0) add('Exceptional Circumstances drought relief', 12000);
      return lines;
    case 'jp':
      if (cc === 'KR') {
        if (y >= 2005) return null;
        if (y >= 1950) for (const c of s.crops) if (c.id === 'rice' && c.price < 1.1) add('Government rice purchase price', c.base * (1.1 - c.price) * 0.8);
        return lines;
      }
      if (y >= 2010) return null;
      if (y >= 1942 && y < 1996) for (const c of s.crops) if (c.id === 'rice' && c.price < 1.15) add('Government rice price (Food Control Act)', c.base * (1.15 - c.price) * 0.85);
      if (y >= 1971) for (const c of s.crops) if (c.id !== 'rice' && ['wheat', 'soybeans'].includes(c.id)) add('Paddy-diversion payment (gentan)', c.acres * 150);
      return lines;
    case 'cn':
      return y >= 2004 ? null : lines;
    case 'in':
      return y >= 2019 ? null : lines;
    case 'none':
      if (cc === 'NZ' && y >= 1978 && y < 1985 && f.herd?.head && ['sheep', 'beef'].includes(f.herd.kind) && (f.prices?.[f.herd.kind] ?? 1) < 1.05) add('Supplementary minimum price', s.herdBase * (1.05 - (f.prices[f.herd.kind] ?? 1)));
      return lines;
    default:
      return null;
  }
}
