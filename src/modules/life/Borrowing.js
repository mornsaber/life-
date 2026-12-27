/**
 * How ordinary people borrowed, by country and era: the Money tab's "Borrowing" card.
 *
 * DebtOfTheDay.js already asks, in a money crisis, whether you'll pawn something, see the
 * moneylender, buy on tick from the tally man or go on relief; CreditCards.js and Bankruptcy.js
 * are today's cards and courts; IndustrialLife.js has the company store and its scrip;
 * FaithOfTheDay.js the friendly society. This module is the rest: the places you could walk into
 * (or that knocked on your door) and borrow from on purpose, what it really cost, and what
 * happened when you couldn't pay.
 *
 *   The pawnshop     three golden balls; "uncle's" (Britain), the Mont-de-Piété / Crédit Municipal,
 *                    the Monte di Pietà, the Nacional Monte de Piedad, the shichiya, the state
 *                    lombard. A pledge, never a debt: miss the date and the shop sells it. And the
 *                    working-class week: the Sunday suit in on Monday, out again on Saturday.
 *   Moneylenders     the American salary lender (1880s–1916), the mob's shylock and his vig
 *                    (1930s–), Britain's licensed moneylender (Moneylenders Acts 1900, 1927: 48%
 *                    presumed excessive) and the illegal lender on the estate, the sarakin and the
 *                    yamikin, the sahukar.
 *   Small loans      the Morris Plan bank (Norfolk, Virginia, 1910); the licensed small-loan
 *                    company under the Uniform Small Loan Law (1916: 3½% a month on $300).
 *   Credit unions    Raiffeisen (Heddesdorf 1864), the caisse populaire (Desjardins, Lévis 1900),
 *                    St Mary's in Manchester NH and the Massachusetts law (1908–09), the Federal
 *                    Credit Union Act (1934), Ireland (1958), Britain (1964), India's co-operative
 *                    credit societies (1904), Japan's shinyō kumiai (1900).
 *   At the door      the Provident cheque (Bradford 1880 – 2021) and its weekly agent.
 *   Never-never      hire purchase in Britain and the Empire, the installment plan in America
 *                    (Singer's sewing machine 1856; the car, the wireless, the television).
 *   Payday           the American payday loan (1990s), Britain's online payday loan (Wonga
 *                    2007–2018) until the FCA cap (2015: 0.8% a day, never more than double).
 *   Pay later        buy now, pay later (Klarna 2005; Afterpay 2015; everywhere by 2020).
 *   Microfinance     Grameen Bank (1983) and the group loans that followed it.
 *   Savings circles  tontine, njangi, susu/esusu, partner and sou-sou, hui and hụi, chit fund,
 *                    tanomoshi and moai, gye, paluwagan, tanda, arisan, iqub, hagbad, gam'eya,
 *                    stokvel, chama; Britain's terminating building society (Ketley's, 1775).
 *   The news         the first card (Diners 1950, BankAmericard 1958, Barclaycard 1966), FICO (1989).
 *
 * Sums are today's dollars scaled to your own wage (the game converts them at display). Loan cash
 * is not income: it goes straight into your pocket, untaxed.
 *
 * state.borrowing = { loans: [loan], cu: age joined | null, circle: {...} | null, weekly: bool, news: [id] }
 * loan = { id, kind, name, icon, principal, owed, rate, pay, taken, due, missed, roll, cap, item? }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { creditBlock } from '../world/Regimes.js';
import { womenCreditBlock, creditInHusbandsName } from '../legal/Rights.js';
import { collectorsLine } from './DebtOfTheDay.js';

const cc = (state) => state.character?.countryId ?? 'US';
const has = (list, c) => list.includes(c);
const BRIT = ['GB', 'IE'];
const ANGLO = ['GB', 'IE', 'AU', 'NZ', 'CA'];
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'KG', 'TJ', 'TM', 'MD', 'EE', 'LV', 'LT'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP', 'LK'];
const MAX_LOANS = 4;
const soviet = (state) => has(SOVIET, cc(state)) && yearNow(state) >= 1930 && yearNow(state) < 1992;

/** This module's own random stream (seeded by the world, your age and how often it has rolled). */
function brng(state) {
  const b = (state.borrowing ??= blank());
  b.rolls = (b.rolls ?? 0) + 1;
  return new Random((((state.world?.seed ?? 1) * 9091) ^ (state.character.age * 1291 + b.rolls * 97 + 0x3b1)) >>> 0);
}
const blank = () => ({ loans: [], cu: null, circle: null, weekly: false, news: [] });

/** A year's wages, the yardstick for what a lender will hand over (a poor wage at the least). */
export function yearWage(state) {
  return Math.max(state.finances?.lastYear?.gross ?? 0, state.career?.job?.salary ?? 0, Math.round(15000 * priceLevel(state)));
}
const month = (state) => yearWage(state) / 12;
const working = (state) => Boolean(state.career?.job);

/**
 * The APR in words. Nobody quoted one before the disclosure laws: America's Truth in Lending Act
 * (1968, in force 1969), Britain's Consumer Credit Act (1974; APRs quoted from 1980).
 */
export function aprText(state, apr, how = '') {
  const y = yearNow(state);
  const c = cc(state);
  const pct = apr >= 10 ? `${Math.round(apr * 100).toLocaleString()}%` : `${Math.round(apr * 1000) / 10}%`;
  const quoted = c === 'US' ? y >= 1969 : BRIT.includes(c) ? y >= 1980 : y >= 1990;
  return `${quoted ? `${pct} APR` : `about ${pct} a year`}${how ? ` (${how})` : ''}${quoted ? '' : ' · nobody quoted an APR yet'}`;
}

/* ------------------------------------------------------------------ the pawnshop */
/** The pawnshop here: { name, apr, how } or null. */
export function pawnHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  // Approximation: the PRC closed private pawnshops in the socialist transformation of the mid-1950s;
  // the first reopened in Chengdu in 1987.
  if (c === 'CN' && y >= 1956 && y < 1987) return null;
  if (soviet(state)) return { name: 'the state lombard', apr: 0.12, how: 'a state pawnshop; rough figure' };
  if (BRIT.includes(c)) return y < 1975
    ? { name: 'uncle\'s (the pawnbroker\'s three brass balls)', apr: 0.25, how: 'Pawnbrokers Act 1872: ½d a month on every 2s lent' }
    : { name: 'a high-street pawnbroker', apr: 0.8, how: 'a rough figure' };
  if (has(['AU', 'NZ', 'CA'], c)) return { name: 'the pawnbroker\'s', apr: y < 1975 ? 0.3 : 0.9, how: 'a rough figure' };
  if (c === 'US') return y < 1960
    ? { name: 'the pawnshop (three gold balls)', apr: 0.36, how: 'the 3% a month of New York\'s 1883 law; rougher elsewhere' }
    : { name: 'the pawnshop', apr: 1.5, how: 'state caps vary; a rough figure' };
  if (c === 'FR') return { name: y < 1918 ? 'the Mont-de-Piété ("ma tante")' : 'the Crédit Municipal ("ma tante")', apr: 0.09, how: 'a municipal pawn bank; a rough figure' };
  if (c === 'IT') return { name: 'the Monte di Pietà', apr: 0.1, how: 'a rough figure' };
  if (c === 'ES') return { name: 'the Monte de Piedad', apr: 0.1, how: 'a rough figure' };
  if (c === 'MX') return { name: 'the Nacional Monte de Piedad', apr: 0.5, how: 'a rough figure' };
  if (has(['DE', 'AT', 'CH'], c)) return { name: 'the Pfandhaus', apr: 0.35, how: 'about 1% a month plus fees; a rough figure' };
  if (c === 'JP') return { name: 'the shichiya', apr: 0.6, how: 'a rough figure' };
  if (has(['CN', 'TW', 'HK', 'MO', 'SG', 'MY'], c)) return { name: 'the pawnshop (dangpu)', apr: 0.5, how: 'a rough figure' };
  if (has(SOUTH_ASIA, c)) return y >= 1990
    ? { name: 'a gold-loan company (against the family gold)', apr: 0.22, how: 'a rough figure' }
    : { name: 'the sahukar (against your wife\'s gold)', apr: 0.36, how: 'a rough figure' };
  return { name: 'the pawnshop', apr: 0.5, how: 'a rough figure' };
}

/** The working-class week (Britain, Ireland, America and the dominions until the 1950s): pawn on Monday, redeem on Saturday. */
export const weeklyPawnHere = (state) => yearNow(state) < 1955 && has([...ANGLO, 'US'], cc(state)) && Boolean(pawnHere(state));

/* ------------------------------------------------------------------ credit unions */
/** The credit union here: { name, from, apr, how } or null (null before its year). */
export function creditUnionHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const at = (from, name, apr, how) => (y >= from ? { name, from, apr, how } : null);
  switch (c) {
    case 'DE': return at(1864, y < 1900 ? 'the Raiffeisen loan society (Darlehnskassenverein)' : 'the Raiffeisenkasse', 0.05, 'members lend to members');
    case 'AT': return at(1886, 'the Raiffeisenkasse', 0.05, 'a rough figure');
    case 'CH': return at(1899, 'the Raiffeisenkasse', 0.05, 'a rough figure');
    case 'NL': return at(1896, 'the boerenleenbank (farmers\' loan bank)', 0.05, 'a rough figure');
    case 'IT': return at(1883, 'the cassa rurale', 0.06, 'a rough figure');
    case 'BE': return at(1892, 'the Raiffeisen caisse', 0.05, 'a rough figure');
    // Approximation: Desjardins' caisses were Quebec's (from Lévis, 1900); English Canada's credit unions began in the 1930s (Antigonish).
    case 'CA': return at(1900, y < 1932 ? 'the caisse populaire (Desjardins)' : 'the credit union or caisse populaire', 0.08, 'a rough figure');
    // Approximation: credit unions spread state by state after 1909; federal charters from 1934 (12% a year cap).
    case 'US': return at(1909, y < 1934 ? 'the parish credit union' : 'a federal credit union', y < 1980 ? 0.12 : 0.1, y < 1934 ? 'a rough figure' : 'Federal Credit Union Act: 1% a month at most');
    case 'IE': return at(1958, 'the credit union', 0.12, '1% a month');
    // Approximation: Northern Ireland's first was in Derry in 1960; Britain's in 1964; the Credit Unions Act came in 1979.
    case 'GB': return at(1964, 'the credit union', 0.12, '1% a month');
    case 'AU': return at(1946, 'the credit co-operative', 0.1, 'a rough figure');
    case 'NZ': return at(1955, 'the credit union', 0.1, 'a rough figure');
    case 'IN': return at(1904, 'the co-operative credit society', 0.09, 'Co-operative Credit Societies Act 1904; a rough figure');
    case 'JP': return at(1900, 'the credit co-operative (shinyō kumiai)', 0.08, 'a rough figure');
    case 'KR': return at(1960, 'the credit union (sinhyeop)', 0.1, 'a rough figure');
    case 'KE': return at(1964, 'the SACCO', 0.12, 'a rough figure');
    default: return null;
  }
}

/* ------------------------------------------------------------------ savings circles */
/** The rotating savings circle here: { name, word, abscond } (abscond: the yearly chance the organiser runs off) or null. */
export function circleHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  const f = (name, abscond = 0.01) => ({ name, abscond });
  if (c === 'GB') return y >= 1775 && y < 1880 ? f('a terminating building society (members pay in and draw lots for house money)', 0.005) : null;
  if (c === 'CM') return f('a njangi (tontine)');
  if (has(['SN', 'CI', 'ML', 'BF', 'BJ', 'TG', 'NE', 'GA', 'CG', 'CD', 'TD', 'CF', 'GN', 'MG', 'HT'], c)) return f('a tontine');
  if (c === 'NG') return f('an esusu');
  if (has(['GH', 'LR', 'SL', 'GM'], c)) return f('a susu');
  if (c === 'JM') return f('a partner (pardna)');
  if (has(['TT', 'BB', 'GD', 'LC', 'VC', 'DM', 'GY'], c)) return f('a sou-sou');
  // Approximation: informal hui went underground in the PRC's collective years.
  if (c === 'CN') return y >= 1958 && y < 1979 ? null : f('a hui (rotating loan club)', 0.02);
  if (has(['TW', 'HK', 'MO', 'SG', 'MY'], c)) return f('a hui (rotating loan club)', 0.02);
  if (c === 'VN') return f('a hụi', 0.02);
  if (c === 'IN') return f(y >= 1982 ? 'a chit fund (registered under the Chit Funds Act 1982)' : 'a chit fund (kuri)', y >= 1982 ? 0.01 : 0.02);
  if (c === 'PK') return f('a committee');
  if (c === 'LK') return f('a seettu');
  if (c === 'NP') return f('a dhikuti');
  if (c === 'BD') return f('a samity savings circle');
  // Approximation: Japan's mujin companies became mutual (sōgo) banks in 1951; the informal circle lived on as Okinawa's moai.
  if (c === 'JP') return f(y < 1951 ? 'a tanomoshi-kō' : 'a moai');
  if (c === 'KR') return f('a gye', 0.02);
  if (c === 'PH') return f('a paluwagan');
  if (has(['MX', 'GT', 'SV', 'HN'], c)) return f('a tanda');
  if (c === 'PE') return f('a junta');
  if (c === 'BO') return f('a pasanaku');
  if (c === 'ID') return f('an arisan');
  if (c === 'SO') return f('a hagbad (ayuuto)');
  if (has(['ET', 'ER'], c)) return f('an iqub');
  if (c === 'EG') return f('a gam\'eya');
  if (c === 'ZA') return f('a stokvel');
  if (has(['KE', 'TZ', 'UG'], c)) return f('a chama (merry-go-round)');
  return null;
}

/* ------------------------------------------------------------------ microfinance */
const MICRO_1995 = ['PK', 'NP', 'LK', 'KE', 'UG', 'TZ', 'GH', 'NG', 'ET', 'PH', 'ID', 'KH', 'VN', 'PE', 'GT', 'HN', 'NI', 'SV', 'EC', 'CO', 'ML', 'SN', 'BF', 'RW', 'MW', 'ZM'];
function microHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'BD') return y >= 1983 ? { name: 'a Grameen Bank group loan', apr: 0.2, how: '20%, declining balance' } : null;
  if (c === 'MX') return y >= 1990 ? { name: 'a Compartamos group loan', apr: 0.8, how: 'a rough figure' } : null;
  if (c === 'BO') return y >= 1992 ? { name: 'a BancoSol group loan', apr: 0.3, how: 'a rough figure' } : null;
  // Approximation: India's microfinance institutions grew from the late 1990s (the self-help-group bank link began in 1992).
  if (c === 'IN') return y >= 1998 ? { name: 'a microfinance group loan', apr: 0.26, how: 'a rough figure' } : null;
  return has(MICRO_1995, c) && y >= 1995 ? { name: 'a microfinance group loan', apr: 0.3, how: 'a rough figure' } : null;
}

/* ------------------------------------------------------------------ hire purchase */
/** What you'd buy on the never-never this year, and what it costs in months of wages. */
function hpGoods(state) {
  const y = yearNow(state);
  if (y < 1900) return { item: 'a Singer sewing machine', months: 1.5 };
  if (y < 1925) return { item: 'a piano', months: 3 };
  if (y < 1950) return { item: y < 1935 ? 'a wireless set and a three-piece suite' : 'a wireless set', months: 2 };
  if (y < 1960) return { item: 'a television', months: 2.5 };
  if (y < 1975) return { item: 'a washing machine and a colour television', months: 3 };
  return { item: 'a new car', months: 6 };
}
function hpHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  // Singer sold sewing machines on instalments from 1856; Britain's Hire-Purchase Act 1938 stopped
  // the snatch-back once a third was paid. After the 1970s it is simply "finance".
  if (c === 'US' && y >= 1856 && y < 1990) return { name: 'the installment plan', apr: 0.2, how: 'a flat rate of about 10%; a rough figure' };
  if (c === 'CA' && y >= 1880 && y < 1990) return { name: 'the installment plan', apr: 0.2, how: 'a rough figure' };
  if (has(['GB', 'IE', 'AU', 'NZ'], c) && y >= 1880 && y < 1990) return { name: y >= 1920 ? 'hire purchase (the never-never)' : 'hire purchase', apr: 0.22, how: 'a flat rate of about 10%; a rough figure' };
  return null;
}

/* ------------------------------------------------------------------ everything else */
/** The moneylender or loan shark here. kind: 'salary' | 'shark' | 'lender' (licensed) | 'sahukar'. */
function moneylenderHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (soviet(state) || creditBlock(state)) return null;
  if (c === 'US') {
    // Approximation: salary lenders ran from the 1880s until the small-loan laws; the mob took over loan sharking in the 1930s.
    if (y >= 1880 && y < 1917) return { kind: 'salary', name: 'a salary lender', apr: 2.4, how: 'about 20% a month, against an assignment of your wages' };
    if (y >= 1930) return { kind: 'shark', name: y < 1990 ? 'a shylock (the mob\'s loan shark)' : 'a street loan shark', apr: 52, how: 'the vig: up to 20% a week, "six for five"' };
    return { kind: 'shark', name: 'an unlicensed lender', apr: 2.4, how: 'a rough figure' };
  }
  if (BRIT.includes(c)) {
    if (y < 1927) return { kind: 'lender', name: y >= 1900 ? 'a registered moneylender' : 'a moneylender', apr: 0.6, how: 'a rough figure' };
    if (y < 1975) return { kind: 'lender', name: 'a licensed moneylender', apr: 0.48, how: 'Moneylenders Act 1927: above 48% is presumed excessive' };
    return { kind: 'shark', name: 'an illegal moneylender on the estate', apr: 10, how: 'a rough figure; often far more' };
  }
  if (c === 'JP') {
    // The sarakin's ceiling under the Contributions Act: 109.5% until 1983, 73%, 54.75% (1986), 40.004% (1991), 29.2% (2000); 20% from 2010.
    if (y >= 1960 && y < 2010) {
      const cap = y < 1983 ? 1.095 : y < 1986 ? 0.73 : y < 1991 ? 0.5475 : y < 2000 ? 0.40004 : 0.292;
      return { kind: 'lender', name: 'a sarakin consumer lender', apr: cap, how: 'the legal ceiling of the day' };
    }
    if (y >= 2010) return { kind: 'shark', name: 'a yamikin (black-market lender)', apr: 10, how: '"tōichi": 10% every ten days' };
    return { kind: 'lender', name: 'a moneylender', apr: 0.6, how: 'a rough figure' };
  }
  if (has(SOUTH_ASIA, c)) return { kind: 'sahukar', name: 'the village moneylender (sahukar)', apr: 0.6, how: 'a rough figure' };
  return { kind: 'shark', name: 'a moneylender', apr: 1, how: 'a rough figure' };
}

function paydayHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  // Approximation: payday lending spread through the US in the 1990s (some states ban it).
  if (c === 'US' && y >= 1993) return { name: 'a payday loan', apr: 3.9, how: '$15 per $100 every two weeks' };
  if (c === 'GB') {
    if (y >= 2015) return { name: 'a payday loan', apr: 12.5, how: 'FCA cap: 0.8% a day, never more than double', capped: true };
    if (y >= 2007) return { name: 'an online payday loan (Wonga and its rivals)', apr: 58.53, how: 'Wonga\'s representative APR' };
    if (y >= 2000) return { name: 'a payday loan from the cash shop', apr: 10, how: 'a rough figure' };
  }
  if (has(['CA', 'AU'], c) && y >= 2000) return { name: 'a payday loan', apr: c === 'AU' && y >= 2013 ? 2 : 4, how: c === 'AU' && y >= 2013 ? 'small-amount cap: a 20% fee plus 4% a month' : 'a rough figure' };
  return null;
}

function bnplHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'SE' && y >= 2005) return { name: 'Klarna (pay later)' };
  if (has(['AU', 'NZ'], c) && y >= (c === 'AU' ? 2015 : 2017)) return { name: 'Afterpay (pay in four)' };
  if (has(['US', 'GB', 'DE', 'NO', 'FI', 'DK', 'NL', 'CA', 'IE', 'AT'], c) && y >= 2018) return { name: 'buy now, pay later (four interest-free instalments)' };
  return null;
}

/**
 * Every way to borrow here and now, as the Money tab offers them:
 *   [{ id, kind, name, icon, apr, how, amount, years, charge?, roll?, cap?, item?, ok, why }]
 * `charge` is a short loan's cost for its year; longer loans amortise at `apr` over `years`.
 */
export function lendersHere(state) {
  const out = [];
  const age = state.character.age;
  const y = yearNow(state);
  const m = month(state);
  const woman = womenCreditBlock(state);
  const formal = creditBlock(state);
  const held = new Set((state.borrowing?.loans ?? []).map((l) => l.kind));
  const add = (o) => {
    let why = null;
    if (held.has(o.kind)) why = 'You already have one';
    else if ((state.borrowing?.loans?.length ?? 0) >= MAX_LOANS) why = 'Nobody else will lend to you';
    else if (age < (o.minAge ?? 18)) why = `${o.minAge ?? 18}+`;
    else if (o.formal && formal) why = formal;
    else if (o.formal && woman) why = woman;
    else if (o.job && !working(state)) why = 'Needs a steady job';
    else if (o.member && state.borrowing?.cu == null) why = 'Join first';
    else if (o.member && age - state.borrowing.cu < 1) why = 'Members borrow after a year of saving';
    out.push({ ...o, amount: Math.round(o.amount), ok: !why, why });
  };
  const pawn = pawnHere(state);
  if (pawn) add({ id: 'pawn', kind: 'pawn', icon: '🏷️', name: pawn.name, apr: pawn.apr, how: pawn.how, amount: m * 0.6, years: 1, charge: pawn.apr, minAge: y < 1950 ? 14 : 18 });
  const lender = moneylenderHere(state);
  if (lender) {
    const charge = lender.kind === 'shark' ? 1 : lender.kind === 'salary' ? 1.2 : null;
    add({ id: 'lender', kind: lender.kind, icon: lender.kind === 'shark' ? '🦈' : '💰', name: lender.name, apr: lender.apr, how: lender.how, amount: m * (lender.kind === 'shark' ? 1.5 : 1), years: charge ? 1 : 2, charge, roll: 1, cap: 6, job: lender.kind === 'salary' });
  }
  const c = cc(state);
  if (c === 'US' && y >= 1910 && y < 1960) add({ id: 'morris', kind: 'morris', icon: '🏦', name: 'a Morris Plan bank', apr: 0.18, how: '6% discount plus fees; a rough figure', amount: m * 2, years: 1, formal: true, job: true });
  // The Uniform Small Loan Law (1916): states adopted it one by one. Approximation: everywhere from 1917.
  if (c === 'US' && y >= 1917) add({ id: 'small', kind: 'small', icon: '🏢', name: y < 1970 ? 'a licensed small-loan company' : 'a consumer finance company', apr: y < 1970 ? 0.42 : 0.3, how: y < 1970 ? 'Uniform Small Loan Law: 3½% a month on $300' : 'a rough figure', amount: Math.min(m * 2, 9000 * priceLevel(state)), years: 2, formal: true, job: true });
  const cu = creditUnionHere(state);
  if (cu) add({ id: 'cu', kind: 'cu', icon: '🤝', name: cu.name, apr: cu.apr, how: cu.how, amount: m * 3, years: 3, formal: true, member: true });
  if (BRIT.includes(c) && y >= 1880 && y < 2021) add({ id: 'doorstep', kind: 'doorstep', icon: '🚪', name: 'a Provident cheque (the agent calls weekly)', apr: y < 1974 ? 1.6 : 2.7, how: 'about 82p back on every £1, over a year; a rough figure', amount: m * 0.8, years: 1, charge: 0.82, roll: 0.3, cap: 3 });
  const hp = hpHere(state);
  if (hp) { const g = hpGoods(state); add({ id: 'hp', kind: 'hp', icon: '📺', name: `${g.item}, on ${hp.name}`, apr: hp.apr, how: hp.how, amount: m * g.months, years: 2, formal: true, job: true, item: g.item }); }
  const pd = paydayHere(state);
  if (pd) add({ id: 'payday', kind: 'payday', icon: '💸', name: pd.name, apr: pd.apr, how: pd.how, amount: Math.min(m * 0.4, 1200 * priceLevel(state)), years: 1, charge: pd.capped ? 0.8 : 1.4, roll: pd.capped ? 0.2 : 1, cap: pd.capped ? 2 : 5, formal: true, job: true });
  const bn = bnplHere(state);
  if (bn) add({ id: 'bnpl', kind: 'bnpl', icon: '🛒', name: bn.name, apr: 0, how: 'interest-free; late fees', amount: m * 0.5, years: 1, charge: 0, roll: 0.1, cap: 1.3, formal: true });
  const mf = microHere(state);
  if (mf) add({ id: 'micro', kind: 'micro', icon: '👥', name: mf.name, apr: mf.apr, how: `${mf.how}; five borrowers answer for each other`, amount: m * 2, years: 1 });
  return out;
}

const annuity = (p, r, n) => (r <= 0 ? p / n : (p * r) / (1 - (1 + r) ** -n));

/** What one option costs you in all, at its normal term (for the button's hint). */
export function totalCost(o) {
  if (o.kind === 'hp' || o.charge == null) return Math.round(annuity(o.amount, o.apr, o.years) * o.years - o.amount);
  return Math.round(o.amount * o.charge);
}

/* ------------------------------------------------------------------ the news */
const NEWS = [
  { id: 'raiffeisen', y: 1864, c: ['DE'], text: 'At Heddesdorf, Friedrich Wilhelm Raiffeisen founded a loan society for poor farmers: the members lend to one another, at fair interest.' },
  { id: 'provident', y: 1880, c: ['GB'], text: 'In Bradford the Provident Clothing and Supply Company began: vouchers for clothes, paid back weekly to an agent at the door.' },
  { id: 'desjardins', y: 1900, c: ['CA'], text: 'At Lévis, Quebec, the first caisse populaire opened: the people\'s savings, lent to the people.' },
  { id: 'stmarys', y: 1909, c: ['US'], text: 'Massachusetts passed the first credit-union law; in Manchester, New Hampshire, French-Canadian mill workers had already founded St Mary\'s Cooperative Credit Association.' },
  { id: 'morris', y: 1910, c: ['US'], text: 'In Norfolk, Virginia, the first Morris Plan bank opened: loans to working men on their character and two co-signers.' },
  { id: 'usll', y: 1916, c: ['US'], text: 'The Russell Sage Foundation published a Uniform Small Loan Law: licensed lenders may charge 3½% a month on loans up to $300. The states begin to adopt it, and the salary lenders are on notice.' },
  { id: 'fcu', y: 1934, c: ['US'], text: 'The Federal Credit Union Act: any group with a common bond can charter a credit union, lending at no more than 1% a month.' },
  { id: 'hpa', y: 1938, c: ['GB'], text: 'The Hire-Purchase Act: once a third is paid, the furniture can\'t be snatched back without a court order.' },
  { id: 'diners', y: 1950, c: ['US'], text: 'Diners Club issued the first charge card: dinner at New York restaurants, settled at the end of the month.' },
  { id: 'bankamericard', y: 1958, c: ['US'], text: 'Bank of America mailed 60,000 BankAmericards, unasked, to households in Fresno: credit for ordinary people, in the post.' },
  { id: 'barclaycard', y: 1966, c: ['GB'], text: 'Barclays launched Barclaycard, Britain\'s first credit card.' },
  { id: 'tila', y: 1968, c: ['US'], text: 'The Truth in Lending Act: from next year every lender must tell you the annual percentage rate.' },
  { id: 'cca', y: 1974, c: ['GB'], text: 'The Consumer Credit Act: lenders licensed, and every loan to show its true APR.' },
  { id: 'grameen', y: 1983, c: ['BD'], text: 'Muhammad Yunus\'s Grameen Bank became a bank of its own: small loans to groups of village women, with no collateral.' },
  { id: 'fico', y: 1989, c: ['US'], text: 'FICO launched its general-purpose credit score: a number from 300 to 850 now decides who gets a loan.' },
  { id: 'klarna', y: 2005, c: ['SE'], text: 'In Stockholm, Klarna began: buy online now, pay the invoice later.' },
  { id: 'wonga', y: 2007, c: ['GB'], text: 'Wonga began lending online: a few hundred pounds in minutes, at a representative APR in the thousands.' },
  { id: 'fcacap', y: 2015, c: ['GB'], text: 'The FCA\'s cap on payday loans came in: 0.8% a day, and never more than double what you borrowed.' },
  { id: 'wongafall', y: 2018, c: ['GB'], text: 'Wonga collapsed into administration, buried under compensation claims.' },
  { id: 'bnpl', y: 2020, c: ['US', 'GB', 'AU', 'NZ', 'DE', 'SE', 'CA'], text: 'Buy now, pay later boomed in the pandemic: four interest-free instalments at every checkout.' },
];

/* ------------------------------------------------------------------ the module */
export const BorrowingModule = {
  id: 'borrowing',
  order: 63.6,
  init(state) { state.borrowing ??= blank(); },
  onAgeUp(ctx) {
    const { state } = ctx;
    const b = (state.borrowing ??= blank());
    if (state.character.age < 14 || state.legal?.incarceration) return;
    news(ctx, b);
    if (b.weekly) weeklyPawn(ctx, b);
    if (b.circle) circleYear(ctx, b);
    for (const loan of [...b.loans]) loanYear(ctx, b, loan);
  },
  actions: {
    take(ctx, id) {
      const { state } = ctx;
      const o = lendersHere(state).find((x) => x.id === id);
      if (!o) return ctx.toast('Nobody lends that way here.', 'warn');
      if (!o.ok) return ctx.toast(o.why, 'warn');
      const b = (state.borrowing ??= blank());
      const age = state.character.age;
      const amortised = o.charge == null;
      const owed = amortised ? o.amount : Math.round(o.amount * (1 + o.charge));
      const loan = {
        id: `ln${age}${o.kind}`, kind: o.kind, name: o.name, icon: o.icon, apr: o.apr, principal: o.amount, owed,
        rate: amortised ? o.apr : 0, pay: amortised ? Math.round(annuity(o.amount, o.apr, o.years)) : owed,
        taken: age, due: age + o.years, missed: 0, roll: o.roll ?? 0, cap: o.cap ?? 3, ...(o.item ? { item: o.item } : {}),
      };
      b.loans.push(loan);
      if (o.kind === 'hp') {
        ctx.stat('happiness', 4);
        ctx.log(`${o.item[0].toUpperCase()}${o.item.slice(1)} arrived on ${o.name.split(', on ')[1]}: ${money(loan.pay)} a year for two years, and it isn't yours until the last payment.`, o.icon, 'info');
      } else {
        // A loan is not income: straight into your pocket, untaxed.
        state.finances.cash += o.amount;
        ctx.log(takeLine(state, o, loan), o.icon, o.kind === 'shark' || o.kind === 'payday' ? 'warn' : 'info');
      }
      if (o.formal && creditInHusbandsName(state)) ctx.log('They wanted your husband\'s signature: the agreement is in his name.', '✍️', 'info');
      if (['small', 'cu', 'payday', 'morris'].includes(o.kind)) ctx.emit('credit:event', { type: 'inquiry' });
    },
    /** Pay a loan off (or redeem a pledge) in full. */
    repay(ctx, id) {
      const { state } = ctx;
      const b = state.borrowing;
      const loan = b?.loans.find((l) => l.id === id);
      if (!loan) return;
      if (state.finances.cash < loan.owed) return ctx.toast(`You need ${money(loan.owed)} in hand.`, 'warn');
      ctx.spend(loan.owed, `${loan.name} repaid`);
      b.loans = b.loans.filter((l) => l !== loan);
      ctx.log(loan.kind === 'pawn' ? `You redeemed your pledge from ${loan.name}: ${money(loan.owed)}, ticket and all.` : `You paid off ${loan.name}: ${money(loan.owed)}.`, '✅', 'good');
    },
    /** Join the credit union: a share to start, and loans after a year of saving. */
    join(ctx) {
      const { state } = ctx;
      const cu = creditUnionHere(state);
      const b = (state.borrowing ??= blank());
      if (!cu || b.cu != null) return;
      if (state.character.age < 16) return ctx.toast('16+', 'warn');
      if (creditBlock(state)) return ctx.toast(creditBlock(state), 'warn');
      const share = Math.round(month(state) * 0.1);
      if (!ctx.spend(share, `${cu.name} share`)) return ctx.toast(`The first share is ${money(share)}.`, 'warn');
      b.cu = state.character.age;
      ctx.log(`You joined ${cu.name} with a ${money(share)} share. Members who save can borrow from each other${cu.from >= 1934 || cu.name.includes('credit union') ? ', at a fair rate' : ''}.`, '🤝', 'good');
    },
    /** Join the savings circle: a share every week, and the pot once, in your turn. */
    circle(ctx) {
      const { state } = ctx;
      const c = circleHere(state);
      const b = (state.borrowing ??= blank());
      if (!c || b.circle || state.character.age < 16) return;
      const rng = brng(state);
      const members = rng.int(5, 12);
      const share = Math.round(month(state) * 0.8);
      b.circle = { name: c.name, members, share, turn: rng.int(1, members), year: 0, got: false, abscond: c.abscond };
      ctx.log(`You joined ${c.name}: ${members} members, each paying in ${money(share)} over the year; you take the whole pot in year ${b.circle.turn}.`, '🫙', 'info');
    },
    /** The Monday pawn: the Sunday clothes in, the week's food out; back on Saturday when the wages come. */
    weekly(ctx) {
      const { state } = ctx;
      const b = (state.borrowing ??= blank());
      if (!weeklyPawnHere(state) && !b.weekly) return;
      b.weekly = !b.weekly;
      ctx.toast(b.weekly ? 'Every Monday, the Sunday suit goes to uncle\'s; every Saturday, it comes home.' : 'No more Monday pawning.', 'info');
    },
  },
};

const money = (n) => `$${Math.round(n).toLocaleString()}`;

function takeLine(state, o, loan) {
  const m = money(o.amount);
  switch (o.kind) {
    case 'pawn': return `You pawned ${yearNow(state) < 1950 ? 'the Sunday clothes and the clock' : 'your watch and a ring'} at ${o.name} for ${m}. Redeem the ticket within the year for ${money(loan.owed)}, or the shop sells them.`;
    case 'shark': return `${o.name[0].toUpperCase()}${o.name.slice(1)} counted out ${m}. "Pay the vig every week. You know what happens if you don't." By next year it's ${money(loan.owed)}.`;
    case 'salary': return `The salary lender advanced ${m} against your next wages. You signed an assignment: if you don't pay, he goes to your employer.`;
    case 'sahukar': return `The sahukar wrote ${m} in his ledger, in his hand, not yours.`;
    case 'payday': return `${m} landed in your account in minutes. ${money(loan.owed)} by this time next year, if it rolls over the way most do.`;
    case 'bnpl': return `You split ${m} of shopping into four interest-free instalments.`;
    case 'doorstep': return `The Provident agent left a cheque for ${m}, good at the shops in town. He'll call every week for ${money(loan.owed / 52)}.`;
    case 'micro': return `Your group of five signed together for ${m}. Every week, the meeting; every week, the repayment, in front of everyone.`;
    case 'morris': return `The Morris Plan bank lent you ${m}, on your character and two friends' signatures.`;
    default: return `You borrowed ${m} from ${o.name}: ${money(loan.pay)} a year.`;
  }
}

function news(ctx, b) {
  const { state } = ctx;
  if (state.character.age < 16) return;
  const y = yearNow(state);
  for (const n of NEWS) {
    if (b.news.includes(n.id) || !n.c.includes(cc(state)) || y < n.y || y > n.y + 1) continue;
    b.news.push(n.id);
    ctx.log(`📰 ${n.text}`, '📰', 'info');
  }
}

function weeklyPawn(ctx, b) {
  const { state } = ctx;
  if (!weeklyPawnHere(state)) { b.weekly = false; return; }
  // About 52 tickets a year at the smallest charge: a penny or two a week on a suit (approximate).
  ctx.spend(Math.round(yearWage(state) * 0.008), 'Weekly pawn tickets', { allowDebt: true });
  ctx.stat('stress', -2);
  if (brng(state).chance(0.15)) ctx.log('Saturday came and the wages were short: the suit stayed at uncle\'s, and you went to chapel in your work clothes.', '🏷️', 'info');
}

function circleYear(ctx, b) {
  const { state } = ctx;
  const c = b.circle;
  const rng = brng(state);
  c.year += 1;
  if (!c.got && rng.chance(c.abscond)) {
    ctx.log(`The organiser of ${c.name} vanished with the pot. Everything you'd paid in is gone.`, '🏃', 'bad');
    ctx.stat('happiness', -6);
    b.circle = null;
    return;
  }
  if (state.finances.cash < c.share) {
    ctx.log(c.got ? `You couldn't pay your share into ${c.name} after you'd taken the pot. Everyone in the circle knows, and so does everyone they know.` : `You couldn't keep up your share in ${c.name}, and dropped out. Half of what you'd paid came back, at the end.`, '🫙', c.got ? 'bad' : 'warn');
    if (c.got) { ctx.stat('happiness', -8); ctx.spend(c.share, `${c.name} (owed)`, { allowDebt: true }); }
    else state.finances.cash += Math.round(c.share * (c.year - 1) * 0.5);
    b.circle = null;
    return;
  }
  ctx.spend(c.share, `${c.name} share`);
  if (c.year === c.turn) {
    const pot = c.share * c.members;
    state.finances.cash += pot;
    c.got = true;
    ctx.log(`Your turn in ${c.name}: the whole pot, ${money(pot)}, interest-free${c.turn < c.members / 2 ? ', early: in effect a loan from your neighbours' : ''}.`, '🫙', 'good');
  }
  if (c.year >= c.members) {
    ctx.log(`${c.name[0].toUpperCase()}${c.name.slice(1)} went round its last turn and closed.`, '🫙', 'info');
    b.circle = null;
  }
}

function loanYear(ctx, b, loan) {
  const { state } = ctx;
  const age = state.character.age;
  if (age <= loan.taken) return;
  const drop = () => { b.loans = b.loans.filter((l) => l !== loan); };
  // The pawn ticket: redeem it, or the shop sells the pledge. Never a debt.
  if (loan.kind === 'pawn') {
    if (age < loan.due) return;
    if (state.finances.cash >= loan.owed + yearWage(state) * 0.05) {
      ctx.spend(loan.owed, 'Pawn ticket redeemed');
      ctx.log(`You redeemed your pledge from ${loan.name} for ${money(loan.owed)}.`, '🏷️', 'info');
    } else {
      ctx.log(`The pawn ticket ran out. ${loan.name[0].toUpperCase()}${loan.name.slice(1)} sold your things; the money you got for them is all you'll ever see.`, '🏷️', 'warn');
      ctx.stat('happiness', -3);
    }
    return drop();
  }
  if (loan.rate) loan.owed = Math.round(loan.owed * (1 + loan.rate));
  const due = age >= loan.due ? loan.owed : Math.min(loan.owed, loan.pay);
  if (state.finances.cash >= due) {
    ctx.spend(due, `${loan.name} repayment`);
    loan.owed -= due;
    if (loan.owed <= 0) {
      drop();
      ctx.log(loan.kind === 'hp' ? `The last payment: ${loan.item} is yours at last.` : `You paid off ${loan.name}.`, '✅', 'good');
    }
    return;
  }
  missed(ctx, b, loan, drop);
}

/** You couldn't pay. What happened depended entirely on who you'd borrowed from. */
function missed(ctx, b, loan, drop) {
  const { state } = ctx;
  const rng = brng(state);
  const c = cc(state);
  loan.missed += 1;
  loan.due = state.character.age + 1;
  const grow = () => { loan.owed = Math.min(Math.round(loan.owed * (1 + loan.roll)), Math.round(loan.principal * loan.cap)); };
  const toCollectors = (line) => {
    ctx.spend(loan.owed, `${loan.name} (in collections)`, { allowDebt: true });
    ctx.log(line ?? collectorsLine(state, Math.max(0, -state.finances.cash), 'and counting'), '📞', 'bad');
    drop();
  };
  switch (loan.kind) {
    case 'hp': {
      const paidThird = loan.owed <= loan.principal * 0.7;
      ctx.log(`You fell behind on ${loan.item}. ${BRIT.includes(c) && yearNow(state) >= 1938 && paidThird ? 'The finance company took you to the county court, and then' : 'The man from the finance company came, and'} took it away. Every payment you'd made was lost.`, '🚚', 'bad');
      ctx.stat('happiness', -5);
      ctx.emit('credit:event', { type: 'late' });
      return drop();
    }
    case 'shark': {
      grow();
      ctx.stat('stress', 10);
      ctx.stat('health', -4);
      // The collectors, through the crime system's own confrontation (walk away, fight, or worse).
      ctx.prompt({
        type: 'crime.confrontation', icon: '🦈', title: 'The Collector',
        text: `The loan shark's collectors are waiting outside your door. You owe ${money(loan.owed)}, and they want it tonight.`,
        options: [{ id: 'walk', label: '🚶 Promise to pay and take the slap', hint: 'Swallow it' }, { id: 'fight', label: '👊 Fight', tone: 'danger' }],
        data: { who: 'debt' },
      });
      if (rng.chance(0.4)) ctx.emit('health:acute', { id: 'beating' });
      if (loan.missed >= 2) {
        ctx.log('They took what they could find, your wages at the gate, and told you that you still owe them.', '🦈', 'bad');
        ctx.spend(loan.owed, 'Loan shark (taken)', { allowDebt: true });
        drop();
      }
      return;
    }
    case 'salary':
      ctx.log('The salary lender went to your employer with your wage assignment. Your foreman read it aloud, and part of your wages goes to him now.', '📄', 'bad');
      ctx.stat('happiness', -6);
      if (rng.chance(0.25) && state.career?.job) ctx.log('Your employer didn\'t keep men who borrowed from salary lenders. You were let go at the end of the week.', '📄', 'bad');
      return toCollectors('The rest of what you owe the salary lender comes out of your wages, week by week.');
    case 'sahukar':
      grow();
      if (loan.missed >= 2) {
        ctx.log('You couldn\'t pay the sahukar. Now you work his fields for nothing to keep the interest down: bonded, like your father before you.', '⛓️', 'bad');
        ctx.stat('happiness', -10);
        return toCollectors('The ledger still says you owe him, and it always will.');
      }
      ctx.log(`The sahukar added the interest to the ledger: you owe him ${money(loan.owed)} now.`, '📒', 'warn');
      return;
    case 'payday':
      grow();
      ctx.stat('stress', 6);
      ctx.emit('credit:event', { type: 'late' });
      if (loan.missed >= 2) return toCollectors();
      ctx.log(`You couldn't clear the payday loan, so it rolled over, and again, and again. You owe ${money(loan.owed)} on ${money(loan.principal)} borrowed.${c === 'GB' && yearNow(state) >= 2015 ? ' The FCA cap means it can never be more than double.' : ''}`, '💸', 'bad');
      return;
    case 'doorstep':
      grow();
      ctx.stat('stress', 3);
      if (loan.missed >= 3) return toCollectors();
      ctx.log('The Provident agent still calls every Friday. You pay what you can on the doorstep, and he offers you another cheque to tide you over.', '🚪', 'warn');
      return;
    case 'bnpl':
      grow();
      ctx.emit('credit:event', { type: 'late' });
      if (loan.missed >= 2) return toCollectors();
      ctx.log('You missed the pay-later instalments: late fees, and the app froze your account.', '🛒', 'warn');
      return;
    case 'micro':
      ctx.stat('happiness', -6);
      if (loan.missed >= 2) {
        ctx.log('Your group covered your repayments twice, and then voted you out. The loan officer still comes.', '👥', 'bad');
        return toCollectors('You owe the microfinance group what they paid for you.');
      }
      ctx.log('You couldn\'t make the week\'s repayment. The other four women in your group paid it for you, and made sure everyone at the meeting knew.'.replace(' women', state.character.gender === 'female' ? ' women' : ''), '👥', 'warn');
      return;
    case 'morris':
      ctx.log('You missed your Morris Plan payments. The bank went to your two co-signers, and they paid. They don\'t speak to you now.', '🏦', 'bad');
      ctx.stat('happiness', -5);
      ctx.emit('credit:event', { type: 'default' });
      return drop();
    default: // cu, small, lender
      ctx.emit('credit:event', { type: 'late' });
      if (loan.missed >= 3) {
        ctx.emit('credit:event', { type: 'default' });
        return toCollectors();
      }
      ctx.log(loan.kind === 'cu' ? `The credit committee called you in about your missed payments to ${loan.name}. They gave you another year.` : `You missed your payment to ${loan.name}. The letters started.`, '✉️', 'warn');
  }
}
