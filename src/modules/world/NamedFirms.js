/**
 * The big private employers by name, as they were in each year: airlines, banks, the accounting firms,
 * carmakers and steel, railroads, oil, shops, technology, carriers, private prisons and guards, the
 * press. A large firm you join may be one of them (small ones stay the invented local names), and
 * history happens to it while you work there:
 *
 *   renamed    Peat Marwick becomes KPMG (1987), Apple Computer plain Apple (2007);
 *   merged     Ernst & Whinney and Arthur Young into Ernst & Young (1989), TWA into American (2001),
 *              Bear Stearns into JPMorgan (2008): your job comes along, unless the merger cuts it;
 *   collapsed  Braniff (1982), Pan Am (1991), Barings (1995), Enron (2001), Arthur Andersen (2002),
 *              Lehman Brothers (2008), Woolworths in Britain (2009): out of work, with or without pay.
 *
 * Also here: the firm's scandal of the year (Bhopal, the Exxon Valdez, Enron, WorldCom, Deepwater
 * Horizon, Volkswagen's diesel cheat, Wells Fargo's fake accounts, the 737 MAX), divisions sold or
 * closed, union drives in non-union workplaces, the closed shop where it was law, and the titles and
 * liveries some firms gave their people. Dates are the companies' well-known ones; where we weren't
 * sure of a year we left the row out rather than guess.
 *
 * Firm: { id, profs, cc: [countries], names: [[from, until, name]], into?, layoff?, end?, weight?, titles?, livery? }
 *   into    the firm it became when its last name ended (absent: it collapsed, `end` says how)
 *   layoff  the chance a merger or rescue cut your job
 */
import { yearNow } from './Eras.js';
import { setFirmNamer } from '../career/Employers.js';
import { getProfession } from '../career/JobTrees.js';
import { leaveJob } from '../career/CareerEngine.js';
import { regimeHere } from './Regimes.js';
import { setLiveryHook } from '../../ui/UniformPatterns.js';
import { setGreatBuyer, setFirmLookup } from './FirmHooks.js';
import { clamp, Random } from '../../core/Random.js';
import { AIRLINE_FIRMS, airSizeAt, airStateAt } from './Airlines.js';
import { stateShare } from './Ownership.js';
import { cityName } from '../career/Employers.js';

/** Its own random stream (so this module's draws never shift anyone else's). */
const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 4021 + salt)) >>> 0);

const US = ['US'];
const GB = ['GB'];
const ANGLO = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE'];
const AIR = ['aviation', 'flightAttendant'];
const BANK = ['finance', 'corporate'];
const CAR = ['manufacturing', 'mechanicalEng', 'electricalEng', 'corporate'];
const PLANT = ['manufacturing', 'mechanicalEng', 'electricalEng'];
const F = (id, profs, cc, names, extra = {}) => ({ id, profs, cc, names, weight: 1, ...extra });
/** A charity: hires aid workers and charity staff unless told otherwise. */
const NGO = (id, cc, names, { profs = ['aidWorker', 'nonprofit'], ...extra } = {}) => [F(id, profs, cc, names, { ngo: true, ...extra })];

// The big accounting firms' titles (from the 1980s); a Japanese company's (shain to shachō).
const BIG_N = { staff: 'Associate', senior: 'Senior Associate', auditManager: 'Manager', seniorManager: 'Senior Manager', partner: 'Partner', managingPartner: 'Managing Partner' };
export const JP_CORPORATE = { jrAnalyst: 'Shain (staff)', analyst: 'Shunin (senior staff)', srAnalyst: 'Kakarichō (subsection chief)', specialist: 'Kakarichō (specialist)', teamLead: 'Kakarichō (team chief)', opsManager: 'Kachō (section chief)', principal: 'Kachō-dairi (deputy section chief)', director: 'Buchō (department head)', seniorDirector: 'Honbuchō (division head)', vp: 'Jōmu torishimariyaku (managing director)', fellow: 'Senmon-shoku (expert)', ceo: 'Shachō (president)' };

export const FIRMS = [
  // Airlines, by country and year (world/Airlines.js).
  ...AIRLINE_FIRMS,

  // Banks and investment houses.
  F('jpmorgan', BANK, US, [[1895, 2000, 'J.P. Morgan & Co.']], { into: 'jpmc', layoff: 0.15 }),
  F('chase', BANK, US, [[1877, 1955, 'Chase National Bank'], [1955, 2000, 'Chase Manhattan Bank']], { into: 'jpmc', layoff: 0.15, weight: 2 }),
  F('jpmc', BANK, US, [[2000, 9999, 'JPMorgan Chase']], { weight: 3 }),
  F('citi', BANK, US, [[1865, 1955, 'National City Bank of New York'], [1955, 1976, 'First National City Bank'], [1976, 1998, 'Citibank'], [1998, 9999, 'Citigroup']], { weight: 3 }),
  F('goldman', BANK, US, [[1869, 1885, 'Marcus Goldman & Co.'], [1885, 9999, 'Goldman Sachs']]),
  F('lehman', BANK, US, [[1850, 2008, 'Lehman Brothers']], { end: 'Lehman Brothers filed for bankruptcy on 15 September 2008, the biggest in American history. You carried your desk out in a box past the cameras.' }),
  F('bear', BANK, US, [[1923, 2008, 'Bear Stearns']], { into: 'jpmc', layoff: 0.5 }),
  F('merrill', BANK, US, [[1915, 2009, 'Merrill Lynch']], { into: 'bofa', layoff: 0.3 }),
  F('bofa', BANK, US, [[1930, 9999, 'Bank of America']], { weight: 3 }),
  F('morganStanley', BANK, US, [[1935, 9999, 'Morgan Stanley']]),
  F('wells', BANK, US, [[1852, 9999, 'Wells Fargo']], { weight: 2 }),
  F('barclays', BANK, GB, [[1896, 9999, 'Barclays']], { weight: 3 }),
  F('midland', BANK, GB, [[1836, 1999, 'Midland Bank']], { into: 'hsbcUk', layoff: 0.05, weight: 2 }),
  F('hsbcUk', BANK, GB, [[1999, 9999, 'HSBC Bank']], { weight: 2 }),
  F('lloyds', BANK, GB, [[1865, 1995, 'Lloyds Bank'], [1995, 2013, 'Lloyds TSB'], [2013, 9999, 'Lloyds Bank']], { weight: 3 }),
  F('natwest', BANK, GB, [[1970, 2000, 'National Westminster Bank (NatWest)']], { into: 'rbs', layoff: 0.2, weight: 2 }),
  F('rbs', BANK, GB, [[1727, 2020, 'Royal Bank of Scotland'], [2020, 9999, 'NatWest Group']]),
  F('barings', BANK, GB, [[1762, 1995, 'Barings Bank']], { into: 'ingBarings', layoff: 0.4 }),
  F('ingBarings', BANK, GB, [[1995, 2001, 'ING Barings']], { hidden: true, end: 'ING broke up and sold off ING Barings in 2001.' }),
  F('deutsche', BANK, ['DE'], [[1870, 9999, 'Deutsche Bank']], { weight: 3 }),
  F('dresdner', BANK, ['DE'], [[1872, 2009, 'Dresdner Bank']], { into: 'commerz', layoff: 0.3, weight: 2 }),
  F('commerz', BANK, ['DE'], [[1870, 1940, 'Commerz- und Disconto-Bank'], [1940, 9999, 'Commerzbank']], { weight: 2 }),

  // The accounting firms: the Big Eight, Six, Five and Four.
  F('pmm', ['accounting'], ANGLO, [[1925, 1987, 'Peat, Marwick, Mitchell & Co.']], { into: 'kpmg', layoff: 0.1, titles: BIG_N }),
  F('kpmg', ['accounting'], ANGLO, [[1987, 9999, 'KPMG']], { titles: BIG_N, weight: 2 }),
  F('pw', ['accounting'], ANGLO, [[1874, 1998, 'Price Waterhouse']], { into: 'pwc', layoff: 0.1, titles: BIG_N }),
  F('coopers', ['accounting'], ANGLO, [[1854, 1973, 'Cooper Brothers & Co.'], [1973, 1998, 'Coopers & Lybrand']], { into: 'pwc', layoff: 0.1, titles: BIG_N }),
  F('pwc', ['accounting'], ANGLO, [[1998, 2010, 'PricewaterhouseCoopers'], [2010, 9999, 'PwC']], { titles: BIG_N, weight: 2 }),
  F('arthurYoung', ['accounting'], ANGLO, [[1894, 1989, 'Arthur Young & Co.']], { into: 'ey', layoff: 0.1, titles: BIG_N }),
  F('ernst', ['accounting'], US, [[1903, 1979, 'Ernst & Ernst'], [1979, 1989, 'Ernst & Whinney']], { into: 'ey', layoff: 0.1, titles: BIG_N }),
  F('ey', ['accounting'], ANGLO, [[1989, 2013, 'Ernst & Young'], [2013, 9999, 'EY']], { titles: BIG_N, weight: 2 }),
  F('dhs', ['accounting'], US, [[1895, 1978, 'Haskins & Sells'], [1978, 1989, 'Deloitte Haskins & Sells']], { into: 'deloitte', layoff: 0.1, titles: BIG_N }),
  F('touche', ['accounting'], US, [[1960, 1989, 'Touche Ross']], { into: 'deloitte', layoff: 0.1, titles: BIG_N }),
  F('deloitte', ['accounting'], ANGLO, [[1989, 2003, 'Deloitte & Touche'], [2003, 9999, 'Deloitte']], { titles: BIG_N, weight: 2 }),
  F('andersen', ['accounting'], US, [[1913, 2002, 'Arthur Andersen']], { titles: BIG_N, end: 'Arthur Andersen was convicted in June 2002 of obstructing justice over its shredding of Enron papers. The Supreme Court overturned the verdict in 2005, too late: the firm had already surrendered its licences and its 85,000 people had scattered.' }),

  // Cars, steel, engineering.
  F('ford', CAR, US, [[1903, 9999, 'Ford Motor Company']], { weight: 3 }),
  F('gm', CAR, US, [[1908, 9999, 'General Motors']], { weight: 3 }),
  F('chrysler', CAR, US, [[1925, 1998, 'Chrysler Corporation'], [1998, 2007, 'DaimlerChrysler'], [2007, 2009, 'Chrysler LLC'], [2009, 2014, 'Chrysler Group'], [2014, 2021, 'FCA US'], [2021, 9999, 'Stellantis North America']], { weight: 2 }),
  F('packard', CAR, US, [[1899, 1954, 'Packard Motor Car Company']], { into: 'studebaker', layoff: 0.3 }),
  F('studebaker', CAR, US, [[1902, 1954, 'Studebaker'], [1954, 1962, 'Studebaker-Packard'], [1962, 1966, 'Studebaker']], { end: 'Studebaker built its last car in March 1966. The South Bend plant had closed in 1963, and its workers\' pension plan with it, which is why Congress later passed ERISA.' }),
  F('amc', CAR, US, [[1954, 1987, 'American Motors (AMC)']], { into: 'chrysler', layoff: 0.3 }),
  F('ussteel', ['manufacturing', 'welding', 'ironworking'], US, [[1901, 9999, 'U.S. Steel']], { weight: 2 }),
  F('bethlehem', ['manufacturing', 'welding', 'ironworking'], US, [[1904, 2003, 'Bethlehem Steel']], { end: 'Bethlehem Steel, bankrupt since 2001, sold what was left in 2003; its retirees\' health cover went with it.' }),
  F('ge', ['manufacturing', 'electricalEng', 'corporate'], US, [[1892, 9999, 'General Electric']], { weight: 2 }),
  F('boeing', ['aerospaceEng', 'manufacturing', 'mechanicalEng'], US, [[1917, 1961, 'Boeing Airplane Company'], [1961, 9999, 'Boeing']], { weight: 2 }),
  F('dow', ['chemicalEng', 'manufacturing'], US, [[1897, 9999, 'Dow Chemical']]),
  F('carbide', ['chemicalEng', 'manufacturing'], US, [[1917, 2001, 'Union Carbide']], { into: 'dow', layoff: 0.3 }),
  F('austin', CAR, GB, [[1905, 1952, 'Austin Motor Company']], { into: 'bmc', layoff: 0.05 }),
  F('morris', CAR, GB, [[1919, 1952, 'Morris Motors']], { into: 'bmc', layoff: 0.05 }),
  F('bmc', CAR, GB, [[1952, 1966, 'British Motor Corporation (BMC)'], [1966, 1968, 'British Motor Holdings']], { into: 'bl', layoff: 0.1 }),
  F('bl', CAR, GB, [[1968, 1978, 'British Leyland'], [1978, 1986, 'BL'], [1986, 2000, 'Rover Group'], [2000, 2005, 'MG Rover Group']], { end: 'MG Rover went into administration in April 2005. Longbridge stopped, and 6,000 people were out of work in a week.' }),
  F('vw', CAR, ['DE'], [[1937, 9999, 'Volkswagen']], { weight: 3 }),
  F('daimler', CAR, ['DE'], [[1926, 1998, 'Daimler-Benz'], [1998, 2007, 'DaimlerChrysler'], [2007, 2022, 'Daimler'], [2022, 9999, 'Mercedes-Benz Group']], { weight: 2 }),
  F('bmw', CAR, ['DE'], [[1922, 9999, 'BMW']]),
  F('siemens', ['manufacturing', 'electricalEng', 'corporate'], ['DE'], [[1847, 1966, 'Siemens & Halske'], [1966, 9999, 'Siemens']], { weight: 2 }),
  F('krupp', ['manufacturing', 'ironworking', 'welding'], ['DE'], [[1811, 1999, 'Krupp']], { into: 'thyssenkrupp', layoff: 0.2 }),
  F('thyssenkrupp', ['manufacturing', 'ironworking', 'welding'], ['DE'], [[1999, 9999, 'ThyssenKrupp']]),
  F('toyota', [...CAR], ['JP'], [[1937, 9999, 'Toyota Motor']], { weight: 3, titles: JP_CORPORATE }),
  // The transplants: foreign carmakers' own plants in America and Britain (world/ForeignFirms.js gives them their parents' ways).
  // Plants, not head offices: they hire on the line and in engineering.
  F('hondaUS', PLANT, US, [[1982, 2021, 'Honda of America Mfg.'], [2021, 9999, 'Honda Development & Manufacturing of America']], { parent: 'JP' }),
  F('nissanUS', PLANT, US, [[1983, 9999, 'Nissan (Smyrna, Tennessee assembly plant)']], { parent: 'JP' }),
  F('nummi', PLANT, US, [[1984, 2010, 'New United Motor Manufacturing, Inc. (NUMMI)']], { parent: 'JP', end: 'NUMMI, the GM–Toyota plant in Fremont, built its last car in April 2010: GM had pulled out in its bankruptcy, and Toyota closed it.' }),
  F('toyotaKY', PLANT, US, [[1988, 9999, 'Toyota Motor Manufacturing Kentucky']], { parent: 'JP', weight: 2 }),
  F('bmwUS', PLANT, US, [[1994, 9999, 'BMW Manufacturing Co. (Spartanburg)']], { parent: 'DE' }),
  F('mercedesUS', PLANT, US, [[1997, 9999, 'Mercedes-Benz U.S. International (Vance, Alabama)']], { parent: 'DE' }),
  F('hyundaiUS', PLANT, US, [[2005, 9999, 'Hyundai Motor Manufacturing Alabama']], { parent: 'KR' }),
  F('nissanUK', PLANT, GB, [[1986, 9999, 'Nissan Motor Manufacturing (UK), Sunderland']], { parent: 'JP', weight: 2 }),
  F('toyotaUK', PLANT, GB, [[1992, 9999, 'Toyota Motor Manufacturing (UK), Burnaston']], { parent: 'JP' }),
  F('hondaUK', PLANT, GB, [[1992, 2021, 'Honda of the UK Manufacturing (Swindon)']], { parent: 'JP', end: 'Honda closed its Swindon car plant in July 2021, and its people with it.' }),
  F('nissan', [...CAR], ['JP'], [[1934, 9999, 'Nissan Motor']], { weight: 2, titles: JP_CORPORATE }),
  F('sony', ['manufacturing', 'electricalEng', 'corporate', 'tech'], ['JP'], [[1946, 1958, 'Tokyo Tsushin Kogyo'], [1958, 9999, 'Sony']], { weight: 2, titles: JP_CORPORATE }),
  F('matsushita', ['manufacturing', 'electricalEng', 'corporate'], ['JP'], [[1918, 2008, 'Matsushita Electric'], [2008, 9999, 'Panasonic']], { weight: 2, titles: JP_CORPORATE }),
  F('hitachi', ['manufacturing', 'electricalEng', 'corporate'], ['JP'], [[1910, 9999, 'Hitachi']], { titles: JP_CORPORATE }),
  F('peugeot', CAR, ['FR'], [[1896, 1976, 'Automobiles Peugeot'], [1976, 2021, 'PSA Peugeot Citroën'], [2021, 9999, 'Stellantis']], { weight: 2 }),
  F('michelin', ['manufacturing', 'chemicalEng'], ['FR'], [[1889, 9999, 'Michelin']]),

  // Railroads.
  F('prr', ['railroad'], US, [[1846, 1968, 'Pennsylvania Railroad']], { into: 'pennCentral', layoff: 0.1, weight: 2 }),
  F('nyCentral', ['railroad'], US, [[1853, 1968, 'New York Central Railroad']], { into: 'pennCentral', layoff: 0.1, weight: 2 }),
  F('pennCentral', ['railroad'], US, [[1968, 1976, 'Penn Central']], { into: 'conrail', layoff: 0.2 }),
  F('conrail', ['railroad'], US, [[1976, 1999, 'Conrail']], { into: 'csx', layoff: 0.15 }),
  F('csx', ['railroad'], US, [[1980, 9999, 'CSX']]),
  F('up', ['railroad'], US, [[1862, 9999, 'Union Pacific']], { weight: 2 }),
  F('santaFe', ['railroad'], US, [[1859, 1996, 'Atchison, Topeka and Santa Fe Railway']], { into: 'bnsf', layoff: 0.1 }),
  F('bn', ['railroad'], US, [[1970, 1996, 'Burlington Northern']], { into: 'bnsf', layoff: 0.1 }),
  F('bnsf', ['railroad'], US, [[1996, 9999, 'BNSF Railway']], { weight: 2 }),

  // Oil.
  F('standard', ['oilGas', 'petroleumEng'], US, [[1870, 1911, 'Standard Oil']], { into: 'jersey', layoff: 0 }),
  F('jersey', ['oilGas', 'petroleumEng'], US, [[1911, 1972, 'Standard Oil Company of New Jersey'], [1972, 1999, 'Exxon']], { into: 'exxonmobil', layoff: 0.1, weight: 2 }),
  F('mobil', ['oilGas', 'petroleumEng'], US, [[1911, 1931, 'Standard Oil Company of New York (Socony)'], [1931, 1955, 'Socony-Vacuum'], [1955, 1966, 'Socony Mobil'], [1966, 1999, 'Mobil']], { into: 'exxonmobil', layoff: 0.15 }),
  F('exxonmobil', ['oilGas', 'petroleumEng'], US, [[1999, 9999, 'ExxonMobil']], { weight: 2 }),
  F('enron', ['oilGas', 'finance', 'corporate'], US, [[1985, 2001, 'Enron']], { end: 'Enron filed for bankruptcy on 2 December 2001. Its staff\'s 401(k)s were mostly in Enron stock, frozen while it fell to nothing.', noSeverance: true }),
  F('bp', ['oilGas', 'petroleumEng', 'chemicalEng'], GB, [[1909, 1935, 'Anglo-Persian Oil Company'], [1935, 1954, 'Anglo-Iranian Oil Company'], [1954, 9999, 'British Petroleum (BP)']], { weight: 2 }),
  F('shell', ['oilGas', 'petroleumEng', 'chemicalEng'], ['GB', 'NL'], [[1907, 9999, 'Royal Dutch Shell']], { weight: 2 }),

  // Shops.
  F('sears', ['retail', 'logistics'], US, [[1893, 9999, 'Sears, Roebuck and Co.']], { weight: 2 }),
  F('woolworthUs', ['retail'], US, [[1879, 1997, 'F. W. Woolworth Company']], { end: 'Woolworth closed its last American five-and-dime stores in 1997.' }),
  F('ward', ['retail', 'logistics'], US, [[1872, 2001, 'Montgomery Ward']], { end: 'Montgomery Ward closed all its stores in 2001.' }),
  F('anp', ['retail'], US, [[1859, 2015, 'A&P (Great Atlantic & Pacific Tea Company)']], { end: 'A&P, once the biggest retailer in the world, sold or shut its last supermarkets in 2015.' }),
  F('walmart', ['retail', 'logistics'], US, [[1962, 2018, 'Wal-Mart Stores'], [2018, 9999, 'Walmart']], { weight: 4 }),
  F('kresge', ['retail'], US, [[1899, 1977, 'S. S. Kresge Company'], [1977, 9999, 'Kmart']]),
  F('woolworthsGb', ['retail'], GB, [[1909, 2009, 'Woolworths']], { weight: 2, end: 'Woolworths\' 807 shops closed in the first week of January 2009: 27,000 jobs gone after the pick \'n\' mix sold out.' }),
  F('marks', ['retail'], GB, [[1894, 9999, 'Marks & Spencer']], { weight: 2 }),
  F('sainsbury', ['retail'], GB, [[1869, 9999, 'J Sainsbury']], { weight: 2 }),
  F('tesco', ['retail', 'logistics'], GB, [[1924, 9999, 'Tesco']], { weight: 3 }),
  F('aldi', ['retail'], ['DE'], [[1962, 9999, 'Aldi']], { weight: 2 }),
  F('carrefour', ['retail'], ['FR'], [[1959, 9999, 'Carrefour']], { weight: 2 }),
  F('mitsukoshi', ['retail'], ['JP'], [[1904, 9999, 'Mitsukoshi']], { titles: JP_CORPORATE }),

  // Technology and the telephone.
  F('att', ['tech', 'switchboard', 'lineworker', 'electricalEng'], US, [[1885, 1984, 'AT&T (the Bell System)']], { into: 'att84', layoff: 0.2, weight: 4 }),
  F('att84', ['tech', 'switchboard', 'lineworker', 'electricalEng'], US, [[1984, 9999, 'AT&T']], { hidden: true }),
  F('worldcom', ['tech', 'lineworker'], US, [[1995, 2003, 'WorldCom'], [2003, 2006, 'MCI']], { into: 'verizon', layoff: 0.3 }),
  F('verizon', ['tech', 'lineworker'], US, [[2000, 9999, 'Verizon']], { weight: 2 }),
  F('ibm', ['tech', 'corporate', 'electricalEng'], US, [[1911, 1924, 'Computing-Tabulating-Recording Company'], [1924, 9999, 'IBM']], { weight: 3 }),
  F('dec', ['tech', 'electricalEng'], US, [[1957, 1998, 'Digital Equipment Corporation (DEC)']], { into: 'compaq', layoff: 0.3 }),
  F('compaq', ['tech'], US, [[1982, 2002, 'Compaq']], { into: 'hp', layoff: 0.3 }),
  F('hp', ['tech', 'electricalEng'], US, [[1939, 2015, 'Hewlett-Packard'], [2015, 9999, 'HP Inc.']], { weight: 2 }),
  F('xerox', ['tech', 'manufacturing'], US, [[1906, 1958, 'The Haloid Company'], [1958, 1961, 'Haloid Xerox'], [1961, 9999, 'Xerox']]),
  F('kodak', ['manufacturing', 'chemicalEng', 'tech'], US, [[1892, 9999, 'Eastman Kodak']]),
  F('microsoft', ['tech', 'gameDevelopment', 'dataScience', 'cybersecurity'], US, [[1975, 9999, 'Microsoft']], { weight: 3 }),
  F('apple', ['tech', 'design'], US, [[1976, 2007, 'Apple Computer'], [2007, 9999, 'Apple']], { weight: 2 }),
  F('google', ['tech', 'dataScience', 'aiOps', 'marketing'], US, [[1998, 9999, 'Google']], { weight: 3 }),
  F('amazon', ['tech', 'logistics', 'dataScience'], US, [[1995, 9999, 'Amazon']], { weight: 3 }),
  F('facebook', ['tech', 'dataScience', 'marketing'], US, [[2004, 2021, 'Facebook'], [2021, 9999, 'Meta']], { weight: 2 }),

  // Carriers.
  F('ups', ['logistics', 'trucking'], US, [[1907, 1919, 'American Messenger Company'], [1919, 9999, 'United Parcel Service (UPS)']], { weight: 3 }),
  F('fedex', ['logistics', 'trucking', 'aviation'], US, [[1971, 2000, 'Federal Express'], [2000, 9999, 'FedEx']], { weight: 2, air: { size: 'large', lh: 1989, cargo: true } }),
  F('wasteMgmt', ['trucking'], US, [[1968, 9999, 'Waste Management, Inc.']], { weight: 0.5 }),
  F('biffa', ['trucking'], GB, [[1912, 9999, 'Biffa']], { weight: 0.5 }),

  // Prisons, guards, ambulances and fire companies for hire.
  F('cca', ['privatePrisons'], US, [[1983, 2016, 'Corrections Corporation of America'], [2016, 9999, 'CoreCivic']], { weight: 3 }),
  F('geo', ['privatePrisons'], US, [[1984, 2003, 'Wackenhut Corrections'], [2003, 9999, 'GEO Group']], { weight: 3 }),
  F('group4', ['privatePrisons', 'privateSecurity'], GB, [[1992, 2004, 'Group 4'], [2004, 9999, 'G4S']], { weight: 2 }),
  F('serco', ['privatePrisons', 'paratransit', 'logistics'], GB, [[1987, 9999, 'Serco']], { weight: 2 }),
  F('pinkerton', ['privateSecurity', 'privateInvestigator', 'privatePolice'], US, [[1850, 1999, 'Pinkerton\'s']], { into: 'securitas', layoff: 0.1, weight: 2 }),
  F('securitas', ['privateSecurity'], US, [[1999, 9999, 'Securitas']], { weight: 2 }),
  F('wackenhut', ['privateSecurity'], US, [[1954, 2002, 'Wackenhut']], { into: 'g4sUs', layoff: 0.1 }),
  F('g4sUs', ['privateSecurity'], US, [[2002, 9999, 'G4S']], { hidden: true }),
  F('ruralMetro', ['privateFire', 'privateEms'], US, [[1948, 2015, 'Rural/Metro']], { into: 'amr', layoff: 0.2 }),
  F('amr', ['privateEms'], US, [[1992, 9999, 'American Medical Response']], { weight: 3 }),

  // Hotels, the press, insurance.
  F('hilton', ['hospitality'], US, [[1919, 9999, 'Hilton Hotels']], { weight: 2 }),
  F('holidayInn', ['hospitality'], US, [[1952, 9999, 'Holiday Inn']]),
  F('nyt', ['journalism'], US, [[1851, 1857, 'New-York Daily Times'], [1857, 9999, 'The New York Times']], { weight: 2 }),
  F('wapo', ['journalism'], US, [[1877, 9999, 'The Washington Post']]),
  F('times', ['journalism'], GB, [[1788, 9999, 'The Times']], { weight: 2 }),
  F('guardian', ['journalism'], GB, [[1821, 1959, 'The Manchester Guardian'], [1959, 9999, 'The Guardian']]),
  F('reuters', ['journalism'], ['GB', 'US'], [[1851, 9999, 'Reuters']]),
  F('metlife', ['insurance', 'actuary'], US, [[1868, 9999, 'Metropolitan Life (MetLife)']], { weight: 2 }),
  F('prudential', ['insurance', 'actuary'], US, [[1877, 9999, 'Prudential']], { weight: 2 }),
  F('lloydsLondon', ['insurance', 'actuary'], GB, [[1871, 9999, 'Lloyd\'s of London']], { weight: 2 }),
  F('allianz', ['insurance', 'actuary'], ['DE'], [[1890, 9999, 'Allianz']], { weight: 2 }),

  // Canada, Australia, India, Italy, Spain, Brazil, Mexico.
  F('cpr', ['railroad', 'steamRailway'], ['CA'], [[1881, 9999, 'Canadian Pacific Railway']], { weight: 3 }),
  F('rbc', BANK, ['CA'], [[1901, 9999, 'Royal Bank of Canada']], { weight: 3 }),
  F('bmo', BANK, ['CA'], [[1817, 9999, 'Bank of Montreal']], { weight: 2 }),
  F('td', BANK, ['CA'], [[1955, 9999, 'Toronto-Dominion Bank']], { weight: 2 }),
  F('hbc', ['retail'], ['CA'], [[1670, 9999, 'Hudson\'s Bay Company']], { weight: 2 }),
  F('bellCanada', ['tech', 'switchboard', 'lineworker'], ['CA'], [[1880, 9999, 'Bell Canada']], { weight: 3 }),
  F('bombardier', ['manufacturing', 'aerospaceEng', 'mechanicalEng'], ['CA'], [[1942, 9999, 'Bombardier']], { weight: 2 }),
  F('bhp', ['oilGas', 'manufacturing', 'coalMining', 'petroleumEng'], ['AU'], [[1885, 2001, 'BHP'], [2001, 2018, 'BHP Billiton'], [2018, 9999, 'BHP']], { weight: 3 }),
  F('holden', CAR, ['AU'], [[1931, 1998, 'General Motors-Holden\'s'], [1998, 2017, 'Holden']], { weight: 2, end: 'Holden closed its Elizabeth plant in October 2017, and with it the last car-making in Australia.' }),
  F('westpac', BANK, ['AU'], [[1817, 1982, 'Bank of New South Wales'], [1982, 9999, 'Westpac']], { weight: 3 }),
  F('woolworthsAu', ['retail'], ['AU'], [[1924, 9999, 'Woolworths']], { weight: 3 }),
  F('coles', ['retail'], ['AU'], [[1914, 9999, 'Coles']], { weight: 2 }),
  F('tataSteel', ['manufacturing', 'ironworking', 'welding'], ['IN'], [[1907, 2005, 'Tata Iron and Steel Company (TISCO)'], [2005, 9999, 'Tata Steel']], { weight: 3 }),
  F('tataMotors', CAR, ['IN'], [[1945, 2003, 'Tata Engineering and Locomotive Company (TELCO)'], [2003, 9999, 'Tata Motors']], { weight: 2 }),
  F('tcs', ['tech', 'corporate', 'dataScience'], ['IN'], [[1968, 9999, 'Tata Consultancy Services']], { weight: 3 }),
  F('infosys', ['tech', 'corporate'], ['IN'], [[1981, 9999, 'Infosys']], { weight: 3 }),
  F('reliance', ['oilGas', 'manufacturing', 'chemicalEng', 'petroleumEng'], ['IN'], [[1973, 9999, 'Reliance Industries']], { weight: 2 }),
  F('icici', BANK, ['IN'], [[1994, 9999, 'ICICI Bank']], { weight: 2 }),
  F('hdfc', BANK, ['IN'], [[1994, 9999, 'HDFC Bank']], { weight: 2 }),
  F('fiat', CAR, ['IT'], [[1899, 2014, 'Fiat'], [2014, 2021, 'Fiat Chrysler Automobiles'], [2021, 9999, 'Stellantis']], { weight: 3 }),
  F('olivetti', ['tech', 'manufacturing', 'design'], ['IT'], [[1908, 9999, 'Olivetti']], { weight: 2 }),
  F('pirelli', ['manufacturing', 'chemicalEng'], ['IT'], [[1872, 9999, 'Pirelli']]),
  F('parmalat', ['manufacturing', 'finance', 'accounting'], ['IT'], [[1961, 2003, 'Parmalat']], { end: 'Parmalat collapsed in December 2003 with a €14 billion hole in its accounts — a Cayman Islands bank account that did not exist.' }),
  F('generali', ['insurance', 'actuary'], ['IT'], [[1831, 9999, 'Assicurazioni Generali']], { weight: 2 }),
  F('santander', BANK, ['ES'], [[1857, 9999, 'Banco Santander']], { weight: 3 }),
  F('bbva', BANK, ['ES'], [[1857, 1988, 'Banco de Bilbao'], [1988, 1999, 'Banco Bilbao Vizcaya (BBV)'], [1999, 9999, 'BBVA']], { weight: 2 }),
  F('inditex', ['retail', 'design', 'logistics'], ['ES'], [[1975, 1985, 'Zara'], [1985, 9999, 'Inditex (Zara)']], { weight: 2 }),
  F('corteIngles', ['retail'], ['ES'], [[1940, 9999, 'El Corte Inglés']], { weight: 2 }),
  F('vale', ['manufacturing', 'coalMining', 'oilGas'], ['BR'], [[1997, 2007, 'Companhia Vale do Rio Doce'], [2007, 9999, 'Vale']], { weight: 2 }),
  F('bradesco', BANK, ['BR'], [[1943, 9999, 'Bradesco']], { weight: 3 }),
  F('embraer', ['aerospaceEng', 'manufacturing'], ['BR'], [[1994, 9999, 'Embraer']], { weight: 2 }),
  F('cemex', ['manufacturing', 'trades'], ['MX'], [[1931, 9999, 'Cemex']], { weight: 2 }),
  F('modelo', ['manufacturing'], ['MX'], [[1925, 9999, 'Grupo Modelo']]),
  F('bimbo', ['manufacturing', 'logistics'], ['MX'], [[1945, 9999, 'Grupo Bimbo']], { weight: 2 }),
  F('telmex', ['tech', 'lineworker', 'switchboard'], ['MX'], [[1990, 9999, 'Telmex']], { weight: 2 }),

  // South Korea, Turkey, Egypt, Nigeria, Argentina, Indonesia; China and Russia only after their planned years
  // (the namer names no private firm while the state owns everything).
  F('samsung', ['tech', 'electricalEng', 'manufacturing', 'corporate'], ['KR'], [[1938, 9999, 'Samsung']], { weight: 4 }),
  F('hyundai', CAR, ['KR'], [[1947, 9999, 'Hyundai']], { weight: 3 }),
  F('lg', ['tech', 'electricalEng', 'manufacturing', 'chemicalEng'], ['KR'], [[1947, 1983, 'Lucky Chemical (Lak-Hui)'], [1983, 1995, 'Lucky-Goldstar'], [1995, 9999, 'LG']], { weight: 2 }),
  F('daewoo', [...CAR, 'tech'], ['KR'], [[1967, 1999, 'Daewoo']], { weight: 2, end: 'Daewoo collapsed in 1999 under $80 billion of debt after the Asian financial crisis — the biggest corporate failure in history to that day.' }),
  F('koc', ['manufacturing', 'corporate', 'retail'], ['TR'], [[1926, 9999, 'Koç Holding']], { weight: 3 }),
  F('sabanci', ['manufacturing', 'finance', 'corporate'], ['TR'], [[1967, 9999, 'Sabancı Holding']], { weight: 2 }),
  F('orascom', ['trades', 'engineering', 'tech'], ['EG'], [[1976, 9999, 'Orascom']], { weight: 2 }),
  F('firstBank', BANK, ['NG'], [[1894, 1957, 'Bank of British West Africa'], [1957, 1965, 'Bank of West Africa'], [1965, 1979, 'Standard Bank of Nigeria'], [1979, 9999, 'First Bank of Nigeria']], { weight: 3 }),
  F('uac', ['retail', 'logistics', 'corporate', 'manufacturing'], ['NG', 'GH'], [[1929, 9999, 'United Africa Company (UAC)']], { weight: 3 }),
  F('dangote', ['manufacturing', 'corporate', 'logistics'], ['NG'], [[1981, 9999, 'Dangote Group']], { weight: 3 }),
  F('mtnNg', ['tech', 'lineworker', 'sales'], ['NG'], [[2001, 9999, 'MTN Nigeria']], { weight: 2 }),
  F('arcor', ['manufacturing'], ['AR'], [[1951, 9999, 'Arcor']], { weight: 2 }),
  F('techint', ['manufacturing', 'engineering', 'ironworking'], ['AR'], [[1945, 9999, 'Techint']], { weight: 2 }),
  F('astra', CAR, ['ID'], [[1957, 9999, 'Astra International']], { weight: 3 }),
  F('bca', BANK, ['ID'], [[1957, 9999, 'Bank Central Asia']], { weight: 2 }),
  F('gudangGaram', ['manufacturing'], ['ID'], [[1958, 9999, 'Gudang Garam']], { weight: 2 }),
  F('huawei', ['tech', 'electricalEng'], ['CN'], [[1987, 9999, 'Huawei']], { weight: 3 }),
  F('lenovo', ['tech', 'manufacturing'], ['CN'], [[1984, 2004, 'Legend'], [2004, 9999, 'Lenovo']], { weight: 2 }),
  F('haier', ['manufacturing', 'electricalEng'], ['CN'], [[1984, 9999, 'Haier']], { weight: 2 }),
  F('alibaba', ['tech', 'logistics', 'dataScience'], ['CN'], [[1999, 9999, 'Alibaba']], { weight: 3 }),
  F('tencent', ['tech', 'gameDevelopment', 'dataScience'], ['CN'], [[1998, 9999, 'Tencent']], { weight: 3 }),
  F('yukos', ['oilGas', 'petroleumEng'], ['RU'], [[1993, 2007, 'Yukos']], { weight: 2, end: 'Yukos was bankrupted in 2006–07 by back-tax claims after its owner, Mikhail Khodorkovsky, was jailed; its oilfields went to the state\'s Rosneft.' }),
  F('lukoil', ['oilGas', 'petroleumEng'], ['RU'], [[1991, 9999, 'Lukoil']], { weight: 3 }),
  F('yandex', ['tech', 'dataScience'], ['RU'], [[2000, 9999, 'Yandex']], { weight: 2 }),

  // Charities and NGOs (ngo: the relief and development agencies; kind: what they do).
  ...NGO('saveChildren', ['GB', 'US'], [[1919, 9999, 'Save the Children']], { kind: 'children', intl: true, weight: 3 }),
  ...NGO('oxfam', ['GB'], [[1942, 1965, 'Oxford Committee for Famine Relief'], [1965, 9999, 'Oxfam']], { kind: 'relief', intl: true, weight: 3 }),
  ...NGO('care', US, [[1945, 1953, 'CARE (Cooperative for American Remittances to Europe)'], [1953, 9999, 'CARE']], { kind: 'relief', intl: true, weight: 2 }),
  ...NGO('irc', US, [[1942, 9999, 'International Rescue Committee']], { kind: 'relief', intl: true, weight: 2 }),
  ...NGO('crs', US, [[1943, 9999, 'Catholic Relief Services']], { kind: 'relief', intl: true }),
  ...NGO('worldVision', US, [[1950, 9999, 'World Vision']], { kind: 'children', intl: true, weight: 2 }),
  ...NGO('christianAid', GB, [[1945, 1949, 'Christian Reconstruction in Europe'], [1949, 1964, 'Inter-Church Aid and Refugee Service'], [1964, 9999, 'Christian Aid']], { kind: 'relief', intl: true }),
  ...NGO('msf', ['FR', 'GB', 'US'], [[1971, 9999, 'Médecins Sans Frontières (MSF)']], { kind: 'relief', intl: true, weight: 2 }),
  ...NGO('mdm', ['FR'], [[1980, 9999, 'Médecins du Monde']], { kind: 'relief', intl: true }),
  ...NGO('welthunger', ['DE'], [[1962, 1967, 'Deutscher Ausschuss für den Kampf gegen den Hunger'], [1967, 9999, 'Deutsche Welthungerhilfe']], { kind: 'relief', intl: true }),
  ...NGO('brot', ['DE'], [[1959, 9999, 'Brot für die Welt']], { kind: 'relief', intl: true }),
  ...NGO('amnesty', ['GB', 'US', 'FR', 'DE', 'IN', 'RU'], [[1961, 9999, 'Amnesty International']], { kind: 'rights', intl: true, profs: ['nonprofit'], weight: 2 }),
  ...NGO('hrw', US, [[1978, 1988, 'Helsinki Watch'], [1988, 9999, 'Human Rights Watch']], { kind: 'rights', intl: true, profs: ['nonprofit'] }),
  ...NGO('greenpeace', ['CA', 'GB', 'US', 'DE', 'FR'], [[1972, 9999, 'Greenpeace']], { kind: 'environment', intl: true, profs: ['nonprofit'] }),
  ...NGO('wwf', GB, [[1961, 1986, 'World Wildlife Fund'], [1986, 9999, 'WWF (World Wide Fund for Nature)']], { kind: 'environment', intl: true, profs: ['nonprofit'] }),
  ...NGO('wwfUs', US, [[1961, 9999, 'World Wildlife Fund']], { kind: 'environment', intl: true, profs: ['nonprofit'] }),
  ...NGO('sierra', US, [[1892, 9999, 'Sierra Club']], { kind: 'environment', profs: ['nonprofit'] }),
  ...NGO('naacp', US, [[1909, 9999, 'NAACP']], { kind: 'rights', profs: ['nonprofit'] }),
  ...NGO('aclu', US, [[1920, 9999, 'American Civil Liberties Union (ACLU)']], { kind: 'rights', profs: ['nonprofit'] }),
  ...NGO('habitat', US, [[1976, 9999, 'Habitat for Humanity']], { kind: 'local', profs: ['nonprofit'] }),
  ...NGO('salvation', ['GB', 'US'], [[1865, 1878, 'The Christian Mission'], [1878, 9999, 'The Salvation Army']], { kind: 'faith', profs: ['nonprofit'], weight: 2 }),
  ...NGO('redCrossUs', US, [[1881, 9999, 'American Red Cross']], { kind: 'relief', profs: ['nonprofit', 'aidWorker'], weight: 2 }),
  ...NGO('redCrossGb', GB, [[1870, 1905, 'National Society for Aid to the Sick and Wounded in War'], [1905, 9999, 'British Red Cross']], { kind: 'relief', profs: ['nonprofit', 'aidWorker'], weight: 2 }),
  ...NGO('nspcc', GB, [[1884, 1889, 'London Society for the Prevention of Cruelty to Children'], [1889, 9999, 'NSPCC']], { kind: 'children', profs: ['nonprofit'] }),
  ...NGO('rspca', GB, [[1824, 1840, 'Society for the Prevention of Cruelty to Animals'], [1840, 9999, 'RSPCA']], { kind: 'local', profs: ['nonprofit'] }),
  ...NGO('barnardos', GB, [[1867, 1988, 'Dr Barnardo\'s'], [1988, 9999, 'Barnardo\'s']], { kind: 'children', profs: ['nonprofit'] }),
  ...NGO('caritas', ['DE'], [[1897, 9999, 'Deutscher Caritasverband']], { kind: 'faith', profs: ['nonprofit'], weight: 2 }),
  ...NGO('secoursPop', ['FR'], [[1945, 9999, 'Secours populaire français']], { kind: 'local', profs: ['nonprofit'] }),
  ...NGO('secoursCath', ['FR'], [[1946, 9999, 'Secours catholique']], { kind: 'faith', profs: ['nonprofit'] }),
  ...NGO('emmaus', ['FR'], [[1949, 9999, 'Emmaüs']], { kind: 'local', profs: ['nonprofit'] }),
  ...NGO('restos', ['FR'], [[1985, 9999, 'Les Restos du Cœur']], { kind: 'local', profs: ['nonprofit'] }),
  ...NGO('memorial', ['RU'], [[1989, 2022, 'Memorial']], { kind: 'rights', profs: ['nonprofit'], end: 'Russia\'s Supreme Court ordered Memorial dissolved in December 2021; it won the Nobel Peace Prize the following year.' }),
  ...NGO('kizilay', ['TR'], [[1868, 1877, 'Society for Helping Wounded and Sick Ottoman Soldiers'], [1877, 1923, 'Ottoman Red Crescent Society'], [1923, 1935, 'Turkish Red Crescent Society'], [1935, 9999, 'Kızılay (Turkish Red Crescent)']], { kind: 'relief', profs: ['nonprofit', 'aidWorker'], weight: 2 }),
  ...NGO('cry', ['IN'], [[1979, 9999, 'CRY (Child Rights and You)']], { kind: 'children', profs: ['nonprofit'] }),
  ...NGO('egRedCrescent', ['EG'], [[1911, 9999, 'Egyptian Red Crescent']], { kind: 'relief', profs: ['nonprofit', 'aidWorker'] }),
];
const BY_ID = Object.fromEntries(FIRMS.map((f) => [f.id, f]));
export const firmById = (id) => BY_ID[id] ?? null;
export const firmName = (f, y) => f?.names.find(([from, until]) => y >= from && y < until)?.[2] ?? null;

/** What became of a firm by year y: the successor carrying your job, or null if it collapsed. */
export function firmSuccessor(f, y) {
  let cur = f;
  for (let i = 0; i < 8 && cur && !firmName(cur, y); i += 1) cur = cur.into ? BY_ID[cur.into] : null;
  return cur && firmName(cur, y) ? cur : null;
}

/** The named firms hiring for a career in a country in a year. */
export const firmsFor = (professionId, cc, y) => FIRMS.filter((f) => !f.hidden && f.profs.includes(professionId) && f.cc.includes(cc) && firmName(f, y));

/** Real scandals of the firms, in their year. */
const SCANDALS = [
  { firm: 'carbide', year: 1984, name: 'Bhopal', text: 'In the night of 2–3 December, gas leaked from Union Carbide\'s pesticide plant in Bhopal, India: thousands dead by morning, many more over the years. Your company\'s lawyers are already at work.' },
  { firm: 'jersey', year: 1989, name: 'The Exxon Valdez', text: 'An Exxon tanker has run aground in Prince William Sound and spilled some eleven million gallons of crude onto the Alaskan coast.' },
  { firm: 'enron', year: 2001, name: 'Enron\'s books', text: 'The off-the-books partnerships are coming out. The stock is falling by the day, and someone has started shredding.' },
  { firm: 'andersen', year: 2001, name: 'The Enron audit', text: 'Your firm audited Enron. The Houston office is shredding documents; the SEC is on its way.' },
  { firm: 'worldcom', year: 2002, name: 'WorldCom\'s accounts', text: 'Internal auditors have found billions in ordinary costs booked as capital spending. The fraud is the biggest in American history so far.' },
  { firm: 'bp', year: 2010, name: 'Deepwater Horizon', text: 'The Deepwater Horizon rig has exploded in the Gulf of Mexico. Eleven men are dead and oil is pouring from the well a mile down.' },
  { firm: 'vw', year: 2015, name: 'Dieselgate', text: 'American regulators say Volkswagen\'s diesels carried software that cheated emissions tests. Eleven million cars.' },
  { firm: 'wells', year: 2016, name: 'The fake accounts', text: 'Wells Fargo staff, pushed by sales quotas, opened millions of accounts customers never asked for. The regulators have fined the bank and the bosses are going.' },
  { firm: 'boeing', year: 2019, name: 'The 737 MAX', text: 'A second 737 MAX has crashed, in Ethiopia, five months after Lion Air. The plane is grounded worldwide and the questions are about the MCAS software and what the company knew.' },
  { firm: 'barings', year: 1995, name: 'Nick Leeson', text: 'A trader in Singapore, Nick Leeson, hid losses of £827 million in an error account. The bank cannot cover them.' },
];

/* ------------------------------------------------------------------ */
/* Hiring                                                              */
/* ------------------------------------------------------------------ */

/**
 * An airline job: one of the country's airlines of the year, near the size drawn (a commuter line
 * for a small one, the flag carrier or a trunk line for the biggest), at the airline's own size —
 * so only the airlines that flew long-haul have long-haul captains. A state-owned employer is a
 * state airline of the day; a private one, where the state owns some, one the state didn't.
 */
const SIZES = ['micro', 'small', 'medium', 'large', 'enterprise', 'mega'];
function airlineFor(state, profession, cc, size, stateOwned) {
  const y = yearNow(state);
  let list = firmsFor(profession.id, cc, y).filter((f) => f.air);
  if (stateOwned) list = list.filter((f) => airStateAt(f, y));
  else if (stateShare(state, 'airline', cc, y) > 0) list = list.filter((f) => !airStateAt(f, y));
  state.firmDraws = (state.firmDraws ?? 0) + 1;
  const rng = sideRng(state, state.firmDraws * 131 + 17);
  // A small employer abroad may be a flying school rather than an airline (America keeps its own names).
  const school = cc !== 'US' && profession.id === 'aviation' && SIZES.indexOf(size) <= 1 && y >= 1915 && (!list.some((f) => airSizeAt(f, y) === 'small') || rng.chance(0.5));
  if (school && !stateOwned) return { name: `the ${cityName(state.character?.regionId)} ${y < 1950 ? 'aero club and flying school' : 'flying school'}`, size: 'small' };
  if (!list.length) return null;
  const want = SIZES.indexOf(size);
  const near = (f) => [3, 1, 0.25][Math.abs(SIZES.indexOf(airSizeAt(f, y)) - want)] ?? 0.05;
  const total = list.reduce((s, f) => s + f.weight * near(f), 0);
  let r = rng.float(0, total);
  const f = list.find((x) => { r -= x.weight * near(x); return r <= 0; }) ?? list[0];
  return { name: firmName(f, y), firmId: f.id, size: airSizeAt(f, y), titles: null };
}

setFirmNamer((state, profession, cc, size, { stateOwned = false } = {}) => {
  if (regimeHere(state).business === 'state') return null;
  if (AIR.includes(profession.id)) return airlineFor(state, profession, cc, size, stateOwned);
  if (stateOwned) return null;
  if (!['large', 'enterprise', 'mega'].includes(size)) {
    // A small Japanese firm still has its kakarichō and buchō.
    return cc === 'JP' && profession.id === 'corporate' ? { titles: JP_CORPORATE } : null;
  }
  const y = yearNow(state);
  const list = firmsFor(profession.id, cc, y);
  state.firmDraws = (state.firmDraws ?? 0) + 1;
  const rng = sideRng(state, state.firmDraws * 131 + profession.id.length);
  if (!list.length || !rng.chance(0.65)) return cc === 'JP' && profession.id === 'corporate' ? { titles: JP_CORPORATE } : null;
  const total = list.reduce((s, f) => s + f.weight, 0);
  let r = rng.float(0, total);
  const f = list.find((x) => { r -= x.weight; return r <= 0; }) ?? list[0];
  // The Big Eight's associates were "staff accountants" before the 1980s.
  const titles = f.titles === BIG_N && y < 1980 ? null : f.titles ?? (cc === 'JP' && profession.id === 'corporate' ? JP_CORPORATE : null);
  return { name: firmName(f, y), firmId: f.id, titles, ...(f.parent ? { parent: f.parent } : {}) };
});

setFirmLookup({
  byId: (id) => BY_ID[id] ?? null,
  nameOf: (id, y) => firmName(BY_ID[id], y),
  boards: (cc, y, ngo) => FIRMS.filter((f) => !f.hidden && Boolean(f.ngo) === Boolean(ngo) && f.cc.includes(cc) && firmName(f, y)).map((f) => firmName(f, y)),
});
// The great firms of the day buy businesses in their line (business/BusinessEngine.js).
setGreatBuyer((professions, cc, y, i) => {
  const list = [...new Set(professions.flatMap((pid) => firmsFor(pid, cc, y)))].filter((f) => !f.ngo);
  return list.length ? firmName(list[i % list.length], y) : null;
});

/** The company uniform of the firm, if it is known (Braniff's Pucci). */
setLiveryHook((job, y) => liveryOf(job, y));
export function liveryOf(job, y) {
  const f = BY_ID[job?.employer?.firmId];
  const row = f?.livery ? [...f.livery].reverse().find(([from]) => y >= from) : null;
  return row ? row[1] : null;
}

/* ------------------------------------------------------------------ */
/* The firm's year                                                     */
/* ------------------------------------------------------------------ */

const severance = (job) => Math.round((job.salary ?? 0) * Math.min(1, 0.04 * (job.yearsAtEmployer ?? 1) + 0.08));

function firmYear(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const f = BY_ID[job?.employer?.firmId];
  if (!f) return;
  const y = yearNow(state);
  const now = firmName(f, y);
  // An airline grows into its size (Qantas of 1925 was a few biplanes); it never shrinks your rung away.
  if (f.air && now && SIZES.indexOf(airSizeAt(f, y)) > SIZES.indexOf(job.employer.size)) job.employer.size = airSizeAt(f, y);
  if (now) {
    if (now !== job.employer.name) {
      const was = job.employer.name;
      job.employer.name = now;
      ctx.log(`${was} is now ${now}.`, '🏢', 'info');
    }
    return;
  }
  const next = firmSuccessor(f, y);
  const rng = sideRng(state, 34);
  if (next) {
    const was = job.employer.name;
    job.employer = { ...job.employer, name: firmName(next, y), firmId: next.id, ...(next.air && SIZES.indexOf(airSizeAt(next, y)) > SIZES.indexOf(job.employer.size) ? { size: airSizeAt(next, y) } : {}), ...(next.air ? { ownership: airStateAt(next, y) ? 'state' : null } : {}) };
    if (rng.chance(f.layoff ?? 0.15)) {
      const pay = severance(job);
      ctx.log(`${was} became part of ${job.employer.name}, and the merger had two of everything. Your job was one of the ones cut.`, '📦', 'bad');
      leaveJob(ctx, `Made redundant in the ${was} merger`, { fired: false });
      ctx.earn(pay, 'Severance pay', { wage: true });
      ctx.emit('career:laidOff', { reason: 'merger' });
      return;
    }
    ctx.log(`${was} became part of ${job.employer.name}. New badge, new logo, the same desk — for now.`, '🤝', 'milestone');
    return;
  }
  // It collapsed.
  const was = job.employer.name;
  ctx.log(f.end ?? `${was} went out of business.`, '💥', 'bad');
  leaveJob(ctx, `${was} collapsed`, { fired: false });
  if (!f.noSeverance) ctx.earn(Math.round(severance({ ...job, yearsAtEmployer: Math.min(2, job.yearsAtEmployer ?? 1) })), 'What the administrators paid out', { wage: true });
  ctx.emit('career:laidOff', { reason: 'collapse' });
}

function scandal(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  const y = yearNow(state);
  const s = SCANDALS.find((x) => x.year === y && x.firm === job?.employer?.firmId);
  if (!s || (job.firmScandals ?? []).includes(s.name) || state.prompts.some((p) => p.type === 'firms.scandal')) return;
  job.firmScandals = [...(job.firmScandals ?? []), s.name];
  ctx.prompt({ type: 'firms.scandal', icon: '📰', title: s.name, text: s.text, options: SCANDAL_OPTIONS, data: { name: s.name } });
}
const SCANDAL_OPTIONS = [
  { id: 'loyal', label: '🤐 Keep your head down', hint: 'Say nothing; the lawyers will handle it' },
  { id: 'cooperate', label: '🗂️ Cooperate with the investigators', hint: 'Tell them what you know when they ask' },
  { id: 'whistle', label: '📣 Blow the whistle', hint: 'Go to the regulator, or the press, first' },
];

/**
 * Private-equity houses by the year they began buying companies and where they mostly bought.
 * Approximation: founding years of the buyout funds, not every rename (Schroder Ventures became Permira in 1997).
 */
const PE_FIRMS = [
  ['KKR', 1976, '*'], ['Bain Capital', 1984, '*'], ['Blackstone', 1985, '*'], ['The Carlyle Group', 1987, '*'], ['Apollo', 1990, 'US'],
  ['TPG', 1992, '*'], ['Hellman & Friedman', 1984, 'US'], ['Warburg Pincus', 1971, '*'], ['Silver Lake', 1999, '*'], ['Advent International', 1984, '*'],
  ['3i', 1983, 'EU'], ['Cinven', 1977, 'EU'], ['CVC Capital Partners', 1981, 'EU'], ['Apax Partners', 1981, 'EU'], ['BC Partners', 1986, 'EU'],
  ['Permira', 1997, 'EU'], ['EQT', 1994, 'EU'], ['PAI Partners', 2001, 'EU'], ['Bridgepoint', 2000, 'EU'], ['Ardian', 2013, 'EU'],
  ['PAG', 2002, 'ASIA'], ['MBK Partners', 2005, 'ASIA'], ['Unison Capital', 1998, 'ASIA'], ['Hillhouse', 2005, 'ASIA'],
];
const EUROPE = ['GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'ES', 'PT', 'IT', 'SE', 'NO', 'DK', 'FI', 'AT', 'CH', 'PL', 'CZ', 'GR'];
const ASIA = ['JP', 'KR', 'CN', 'HK', 'SG', 'TW', 'IN', 'ID', 'TH', 'MY', 'PH', 'VN'];
function privateEquityOf(state, rng) {
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const zone = EUROPE.includes(cc) ? 'EU' : ASIA.includes(cc) ? 'ASIA' : 'US';
  const open = PE_FIRMS.filter(([, from, where]) => y >= from && (where === '*' || where === zone));
  return open.length ? rng.pick(open)[0] : 'a private-equity firm';
}
/** The company a sold division becomes: the old name's first word and a carve-out's suffix. */
function carveOutName(parent, rng) {
  const stem = String(parent ?? '').replace(/^The /, '').replace(/\s*\(.*\)$/, '').split(/[\s,&]+/).filter((w) => /^[A-Z]/.test(w) && !/^(Inc|Ltd|Co|Corp|Company|Group|PLC|AG|SA|NV|GmbH|plc)\.?$/i.test(w))[0] ?? 'Newco';
  return `${stem} ${rng.pick(['Holdings', 'Solutions', 'Services', 'Group', 'Industries', 'Technologies'])}`;
}

/** Divisions bought, sold and shut: a large company reorganizes around you now and then. */
function divisions(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job || job.sector !== 'private' || !['large', 'enterprise', 'mega'].includes(job.employer?.size) || state.prompts.some((p) => p.type?.startsWith('firms.'))) return;
  // A state railway or post office isn't carved up for sale: privatisation has its own story (world/Ownership.js).
  if (job.employer?.ownership === 'state' || job.employer?.stateOwned || /\b(State|National|Government|Federal|Royal Mail|Post Office)\b/.test(job.employer?.name ?? '')) return;
  const y = yearNow(state);
  if (y < 1900 || regimeHere(state).business === 'state') return;
  const rng = sideRng(state, 51);
  const r = rng.float(0, 1);
  if (r < 0.01) {
    const pe = y >= 1980 && rng.chance(0.5) ? privateEquityOf(state, rng) : null;
    const buyer = pe ?? 'a rival';
    const newco = pe ? carveOutName(job.employer.name, rng) : null;
    ctx.prompt({ type: 'firms.divisionSold', icon: '🏷️', title: 'Your Division Is Being Sold', text: `${job.employer.name} is selling your division to ${buyer}${newco ? `; it will trade as ${newco}` : ''}. Everyone transfers on the same terms, at least for a year; after that, nobody is promising anything.`, options: [{ id: 'go', label: '🚚 Go with the division', hint: 'The same job under a new owner; cuts likely later' }, { id: 'stay', label: '🔁 Ask for a transfer inside the company', hint: 'A job elsewhere in the firm, if there is one' }], data: { buyer, newco } });
  } else if (r < 0.017) {
    ctx.prompt({ type: 'firms.divisionClosed', icon: '🚪', title: 'Your Division Is Closing', text: `${job.employer.name} is closing your division: the market moved, the numbers didn't. There is a redeployment pool and there is a redundancy package.`, options: [{ id: 'redeploy', label: '🔁 Try the redeployment pool', hint: 'Maybe a job elsewhere in the company' }, { id: 'package', label: '📦 Take the package', hint: 'Severance and the door' }], data: {} });
  } else if (r < 0.027 && (job.performance ?? 55) >= 60) {
    ctx.log(`${job.employer.name} set up a new division and asked for people who could start things. Your name was on the list; it looks good on a record.`, '🌱', 'good');
    job.performance = Math.min(100, (job.performance ?? 55) + 4);
  }
}

/** A union drive in a non-union workplace (where the law lets one happen). */
function unionDrive(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job || job.sector !== 'private' || job.employer?.union || job.unionMember || state.prompts.some((p) => p.type?.startsWith('firms.'))) return;
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const regime = regimeHere(state);
  if (regime.business === 'state' || (regime.kind && !['democracy'].includes(regime.kind))) return;
  if (y < (cc === 'US' ? 1935 : 1875)) return;
  const level = getProfession(job.professionId)?.levels?.find((l) => l.id === job.levelId);
  if (level?.track === 'mgmt' || !sideRng(state, 68).chance(0.012)) return;
  ctx.prompt({ type: 'firms.unionDrive', icon: '✊', title: 'A Union Drive', text: `Some of your coworkers at ${job.employer.name} are signing cards for a union. Management has hired consultants and called meetings you must attend.`, options: [{ id: 'lead', label: '✊ Lead the drive', hint: 'Respect from your coworkers; management will know your name' }, { id: 'sign', label: '✍️ Sign a card', hint: 'Quietly support it' }, { id: 'no', label: '🙅 Stay out of it' }], data: {} });
}

/** The closed shop: in a unionized workplace you joined, by law or by contract (US 1935–47; Britain until 1990). */
function closedShop(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job?.employer?.union || job.unionMember || job.sector !== 'private') return;
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const closed = (cc === 'US' && y >= 1935 && y < 1947) || (cc === 'GB' && y >= 1900 && y < 1990);
  if (!closed || !sideRng(state, 85).chance(0.5)) return;
  job.unionMember = true;
  ctx.log(`It's a closed shop at ${job.employer.name}: the shop steward came round with the forms on your first week, and that was that. You're in the ${job.employer.union.name}.`, '✊', 'info');
}

export const FirmsModule = {
  id: 'firms',
  // After the career's year (30) and the agencies (30.3–30.4).
  order: 30.5,
  onAgeUp(ctx) {
    firmYear(ctx);
    if (!ctx.state.career?.job) return;
    closedShop(ctx);
    scandal(ctx);
    divisions(ctx);
    unionDrive(ctx);
  },
  actions: {},
  resolvers: {
    scandal(ctx, data, optionId) {
      const job = ctx.state.career?.job;
      if (!job) return undefined;
      if (optionId === 'whistle') {
        ctx.stat('happiness', -4);
        if (ctx.rng.chance(0.4)) {
          ctx.log(`You went to the regulators about ${data.name}. They were grateful; your employer was not. You were let go within the month — and later called to testify.`, '📣', 'warn');
          return leaveJob(ctx, 'Pushed out after blowing the whistle', { fired: false });
        }
        job.performance = clamp((job.performance ?? 55) - 5, 0, 100);
        return ctx.log(`You blew the whistle on ${data.name}. The investigators used what you gave them. At work, people stopped talking when you came in.`, '📣', 'info');
      }
      if (optionId === 'cooperate') return ctx.log('You told the investigators what you knew when they asked. Your lawyer said you did fine.', '🗂️');
      if (ctx.rng.chance(0.15)) {
        ctx.stat('happiness', -6);
        return ctx.log(`You kept your head down through ${data.name}. A deposition came anyway: what did you know, and when?`, '🤐', 'warn');
      }
      return ctx.log(`You kept your head down through ${data.name}. The storm went over your head, mostly.`, '🤐');
    },
    divisionSold(ctx, data, optionId) {
      const job = ctx.state.career?.job;
      if (!job) return undefined;
      if (optionId === 'stay' && ctx.rng.chance(0.5)) return ctx.log(`You found a place elsewhere in ${job.employer.name}. Your old team went with the sale.`, '🔁', 'good');
      const was = job.employer.name;
      // No `owner: undefined` key when the employer had no owner: a save drops it, and the reloaded life must equal this one.
      const owner = data.newco ? data.buyer : job.employer.owner;
      job.employer = { ...job.employer, name: data.newco ?? `${was.replace(/^The /, '')} (division sold to ${data.buyer})`, ...(owner != null ? { owner } : {}), firmId: null };
      return ctx.log(`Your division went to ${data.buyer}${data.newco ? ` and became ${data.newco}` : ''}${optionId === 'stay' ? ' — there was no place for you inside the old company' : ''}. The same work, a new owner, and a new set of numbers to hit.`, '🏷️', 'info');
    },
    divisionClosed(ctx, data, optionId) {
      const job = ctx.state.career?.job;
      if (!job) return undefined;
      if (optionId === 'redeploy' && ctx.rng.chance(0.45)) return ctx.log('The redeployment pool found you a job in another division. A new boss, and you count yourself lucky.', '🔁', 'good');
      const pay = severance(job);
      leaveJob(ctx, 'Made redundant when the division closed', { fired: false });
      ctx.earn(pay, 'Redundancy package', { wage: true });
      ctx.emit('career:laidOff', { reason: 'rif' });
      return ctx.log(`You took the package when the division closed: $${pay.toLocaleString()}.`, '📦', 'warn');
    },
    unionDrive(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (!job || optionId === 'no') return ctx.log('You kept out of the union drive.', '🙅');
      const y = yearNow(state);
      const wins = ctx.rng.chance(optionId === 'lead' ? 0.45 : 0.35);
      if (optionId === 'lead' && !wins && ctx.rng.chance(state.character.countryId === 'US' || !state.character.countryId ? 0.3 : 0.15)) {
        ctx.log(`The drive at ${job.employer.name} lost the vote. Six weeks later you were fired for "attendance". The labor board case will take years.`, '✊', 'bad');
        return leaveJob(ctx, 'Fired after leading a union drive', { fired: true });
      }
      if (!wins) return ctx.log(`The union lost the vote at ${job.employer.name}. The consultants went home; the managers remembered who wore the badges.`, '✊', 'warn');
      job.employer.union = { name: y >= 1955 && (state.character.countryId ?? 'US') === 'US' ? 'a new AFL-CIO local' : 'a new union branch', strike: true, duesRate: 0.013, contractYearsLeft: 2 };
      job.unionMember = true;
      return ctx.log(`The union won the vote at ${job.employer.name}.${optionId === 'lead' ? ' Your coworkers thanked you for it.' : ''} The first contract will take a year to bargain.`, '✊', 'milestone');
    },
  },
};
