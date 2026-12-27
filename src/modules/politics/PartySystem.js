/**
 * Real parties. A chamber's seats belong to parties, each with a name, colour, place on the
 * left–right line and a bloc: 'labor' (the left of its day) or 'business' (the right). The blocs
 * still decide how bills are voted (Legislature.js); the parties are who actually sits there.
 *
 *   Systems    'multi'     free elections: several parties, seats by the country's voting system
 *              'dominant'  controlled elections: one party wins, a tolerated opposition sits
 *              'one'       a single party rules (with satellite "allied" parties in some states);
 *                          every other party is banned
 *              'none'      no parties at all: a junta, an absolute monarchy, a colony's council —
 *                          the members sit as non-party appointees, and the parties are banned
 *   Voting     first-past-the-post (and two-round, and the alternative vote) rewards the big
 *              parties; proportional representation shares seats out; mixed systems sit between.
 *
 * Major countries have their real parties through history; everywhere else, the party families of
 * the day (social democrats, conservatives, liberals, communists, greens, nationalists) take the
 * country's own main party names where the packs give them.
 *
 * partySystem(state, cc) → { system, parties: [{ id, name, short, color, pos, bloc, weight, status }] }
 * body.parties = [{ id, seats }]   (largest first)   members carry m.party
 */
import { Random } from '../../core/Random.js';
import { eraYear, PRESENT } from '../world/Eras.js';
import { regimeOf } from '../world/Regimes.js';
import { regionStateAt } from '../world/HistoricalData.js';
import { COUNTRIES } from '../world/Countries.js';
import { STATES } from '../life/States.js';
import { REGIONS } from '../life/Regions.js';
import { PARTY_NAMES, periodParty } from './Parties.js';

/** [id, name, short, colour, position −100…100, bloc, from, until, weight (a typical vote share), opts] */
const P = (id, name, short, color, pos, bloc, from, until, weight, opts = {}) => ({ id, name, short, color, pos, bloc, from, until, weight, ...opts });
const L = 'labor';
const B = 'business';
const NOW = 9999;

export const PARTIES = {
  US: [
    P('dr', 'Democratic-Republican Party', 'Dem-Rep', '#3a7d44', -10, L, 1792, 1828, 0.55),
    P('fed', 'Federalist Party', 'Fed', '#7a1f2b', 40, B, 1792, 1816, 0.4),
    P('nr', 'National Republican Party', 'NR', '#b5651d', 30, B, 1824, 1834, 0.42),
    P('dem', 'Democratic Party', 'Dem', '#2f5fb3', -30, L, 1828, NOW, 0.48),
    P('whig', 'Whig Party', 'Whig', '#e0a526', 30, B, 1834, 1856, 0.46),
    P('kn', 'American Party (Know-Nothings)', 'KN', '#8a6d3b', 60, B, 1854, 1860, 0.1),
    P('rep', 'Republican Party', 'GOP', '#c8322b', 40, B, 1854, NOW, 0.47),
    P('pop', 'People\'s Party (Populists)', 'Pop', '#6b8e23', -40, L, 1891, 1908, 0.06),
    P('soc', 'Socialist Party of America', 'Soc', '#b0123a', -75, L, 1901, 1972, 0.03),
    P('prog', 'Progressive Party (Bull Moose)', 'Prog', '#5a9e6f', -10, L, 1912, 1917, 0.15),
    P('lib', 'Libertarian Party', 'Lib', '#e8b923', 60, B, 1971, NOW, 0.01),
    P('grn', 'Green Party', 'Grn', '#3a9d3a', -70, L, 2001, NOW, 0.005),
  ],
  GB: [
    P('whig', 'Whigs', 'Whig', '#e8a33d', -5, L, 1678, 1859, 0.48),
    P('tory', 'Tories', 'Tory', '#1d4f91', 40, B, 1678, 1834, 0.5),
    P('con', 'Conservative Party', 'Con', '#0087dc', 40, B, 1834, NOW, 0.36),
    P('lib', 'Liberal Party', 'Lib', '#f6a01a', -5, L, 1859, 1988, 0.35),
    P('ipp', 'Irish Parliamentary Party', 'IPP', '#3c9c4a', -15, L, 1882, 1918, 0.1),
    P('lab', 'Labour Party', 'Lab', '#e4003b', -40, L, 1900, NOW, 0.35),
    P('cpgb', 'Communist Party of Great Britain', 'CPGB', '#a50000', -85, L, 1920, 1991, 0.005),
    P('buf', 'British Union of Fascists', 'BUF', '#222222', 90, B, 1932, 1941, 0.005, { banned: [[1940, 1941]] }),
    P('snp', 'Scottish National Party', 'SNP', '#e8e05a', -25, L, 1934, NOW, 0.03),
    P('pc', 'Plaid Cymru', 'PC', '#2a8a4a', -30, L, 1925, NOW, 0.006),
    P('sdp', 'Social Democratic Party', 'SDP', '#6a3d9a', -10, L, 1981, 1988, 0.12),
    P('ld', 'Liberal Democrats', 'LD', '#faa61a', -10, L, 1988, NOW, 0.12),
    P('grn', 'Green Party', 'Grn', '#6ab023', -60, L, 1990, NOW, 0.05),
    P('ukip', 'UK Independence Party', 'UKIP', '#70147a', 70, B, 1993, 2019, 0.08),
    P('ref', 'Reform UK', 'Ref', '#12b6cf', 70, B, 2019, NOW, 0.14),
  ],
  CA: [
    P('ref', 'Reformers', 'Ref', '#d71920', -10, L, 1840, 1867, 0.45),
    P('lib', 'Liberal Party', 'Lib', '#d71920', -15, L, 1867, NOW, 0.38),
    P('cons', 'Conservative Party', 'Con', '#1a4782', 35, B, 1867, 1942, 0.42),
    P('pc', 'Progressive Conservative Party', 'PC', '#1a4782', 30, B, 1942, 2003, 0.36),
    P('cpc', 'Conservative Party', 'CPC', '#1a4782', 40, B, 2003, NOW, 0.35),
    P('ccf', 'Co-operative Commonwealth Federation', 'CCF', '#f37021', -50, L, 1932, 1961, 0.12),
    P('ndp', 'New Democratic Party', 'NDP', '#f37021', -45, L, 1961, NOW, 0.16),
    P('bq', 'Bloc Québécois', 'BQ', '#33b2cc', -20, L, 1991, NOW, 0.07),
    P('refca', 'Reform Party', 'Ref', '#3cb371', 60, B, 1987, 2000, 0.15),
    P('grn', 'Green Party', 'Grn', '#3d9b35', -55, L, 1983, NOW, 0.04),
  ],
  AU: [
    P('prot', 'Protectionist Party', 'Prot', '#7a5c1e', -5, L, 1901, 1909, 0.3),
    P('ft', 'Free Trade Party', 'FT', '#1c4f9c', 30, B, 1901, 1909, 0.3),
    P('alp', 'Australian Labor Party', 'ALP', '#de3533', -35, L, 1901, NOW, 0.36),
    P('libAU', 'Commonwealth Liberal Party', 'Lib', '#1c4f9c', 30, B, 1909, 1917, 0.42),
    P('nat', 'Nationalist Party', 'Nat', '#1c4f9c', 35, B, 1917, 1931, 0.42),
    P('uap', 'United Australia Party', 'UAP', '#1c4f9c', 35, B, 1931, 1945, 0.38),
    P('lnp', 'Liberal Party', 'Lib', '#1c4f9c', 35, B, 1945, NOW, 0.33),
    P('cty', 'Country Party (Nationals)', 'Nat', '#006644', 45, B, 1920, NOW, 0.08),
    P('cpa', 'Communist Party of Australia', 'CPA', '#a50000', -85, L, 1920, 1991, 0.01),
    P('dlp', 'Democratic Labor Party', 'DLP', '#4b6e2f', 30, B, 1955, 1978, 0.07),
    P('dem', 'Australian Democrats', 'Dem', '#ffcc00', 0, L, 1977, 2015, 0.06),
    P('grn', 'Australian Greens', 'Grn', '#10c25b', -60, L, 1992, NOW, 0.11),
    P('on', 'One Nation', 'ON', '#f36c21', 75, B, 1997, NOW, 0.05),
  ],
  NZ: [
    P('libNZ', 'Liberal Party', 'Lib', '#f6a01a', -10, L, 1891, 1928, 0.45),
    P('reform', 'Reform Party', 'Ref', '#1c4f9c', 35, B, 1909, 1936, 0.4),
    P('lab', 'Labour Party', 'Lab', '#d82a20', -35, L, 1916, NOW, 0.38),
    P('nat', 'National Party', 'Nat', '#00529f', 35, B, 1936, NOW, 0.38),
    P('soc', 'Social Credit', 'SC', '#2e8b57', 0, B, 1953, 1985, 0.08),
    P('grn', 'Green Party', 'Grn', '#098137', -60, L, 1990, NOW, 0.08, { pr: 1996 }),
    P('nzf', 'New Zealand First', 'NZF', '#000000', 50, B, 1993, NOW, 0.07),
    P('act', 'ACT New Zealand', 'ACT', '#fdd80f', 60, B, 1994, NOW, 0.07),
    P('tpm', 'Te Pāti Māori', 'TPM', '#b2001a', -50, L, 2004, NOW, 0.03),
  ],
  IE: [
    P('ct', 'Cumann na nGaedheal', 'CnaG', '#5f84c3', 20, B, 1923, 1933, 0.38),
    P('ff', 'Fianna Fáil', 'FF', '#66bb66', 10, B, 1926, NOW, 0.38),
    P('fg', 'Fine Gael', 'FG', '#6699ff', 25, B, 1933, NOW, 0.3),
    P('lab', 'Labour Party', 'Lab', '#cc0000', -35, L, 1922, NOW, 0.1),
    P('sf', 'Sinn Féin', 'SF', '#326760', -40, L, 1905, NOW, 0.12),
    P('grn', 'Green Party', 'Grn', '#99cc33', -50, L, 1981, NOW, 0.04),
  ],
  DE: [
    P('cons', 'German Conservative Party', 'DKP', '#2d2d2d', 60, B, 1876, 1918, 0.15),
    P('nl', 'National Liberal Party', 'NL', '#c9a12b', 20, B, 1867, 1918, 0.15),
    P('zentrum', 'Centre Party (Zentrum)', 'Z', '#2a2a2a', 15, B, 1870, 1933, 0.18),
    P('spd', 'Social Democratic Party (SPD)', 'SPD', '#e3000f', -40, L, 1875, NOW, 0.3, { banned: [[1878, 1890], [1933, 1945]] }),
    P('fvp', 'Progressives (Fortschritt / DDP)', 'DDP', '#e6c229', -5, L, 1861, 1933, 0.1),
    P('kpd', 'Communist Party (KPD)', 'KPD', '#8b0000', -90, L, 1919, 1968, 0.1, { banned: [[1933, 1945], [1956, 1968]] }),
    P('dnvp', 'German National People\'s Party (DNVP)', 'DNVP', '#3f7bc1', 65, B, 1918, 1933, 0.12),
    P('nsdap', 'National Socialist German Workers\' Party', 'NSDAP', '#8b4513', 95, B, 1920, 1945, 0.2),
    P('cdu', 'CDU/CSU', 'Union', '#151518', 30, B, 1945, NOW, 0.3),
    P('fdp', 'Free Democratic Party (FDP)', 'FDP', '#ffed00', 20, B, 1948, NOW, 0.08),
    P('grn', 'Alliance 90/The Greens', 'Grüne', '#1aa037', -45, L, 1980, NOW, 0.11),
    P('linke', 'The Left (Die Linke)', 'Linke', '#be3075', -70, L, 1990, NOW, 0.06),
    P('afd', 'Alternative for Germany (AfD)', 'AfD', '#009ee0', 80, B, 2013, NOW, 0.17),
  ],
  FR: [
    P('legit', 'Legitimists and Orleanists', 'Roy', '#0b3d91', 60, B, 1815, 1880, 0.4),
    P('rep', 'Republicans', 'Rép', '#d4252e', -15, L, 1830, 1901, 0.45),
    P('radical', 'Radical Party', 'Rad', '#f0c800', -10, L, 1901, 1971, 0.2),
    P('sfio', 'Socialist Party (SFIO)', 'SFIO', '#e75480', -45, L, 1905, 1969, 0.2),
    P('pcf', 'French Communist Party', 'PCF', '#cc0000', -85, L, 1920, NOW, 0.15),
    P('fed', 'Republican Federation', 'FR', '#2a52be', 50, B, 1903, 1940, 0.2),
    P('mrp', 'Popular Republican Movement (MRP)', 'MRP', '#7da7d9', 15, B, 1944, 1967, 0.15),
    P('gaull', 'Gaullists (RPF, UNR, RPR, UMP, LR)', 'LR', '#0066cc', 35, B, 1947, NOW, 0.22),
    P('ps', 'Socialist Party (PS)', 'PS', '#e75480', -40, L, 1969, NOW, 0.18),
    P('udf', 'UDF / MoDem', 'Centre', '#ff9900', 5, B, 1978, NOW, 0.1),
    P('ren', 'Renaissance (En Marche)', 'Ren', '#ffeb00', 5, B, 2016, NOW, 0.2),
    P('fn', 'National Front / National Rally', 'RN', '#0d378a', 85, B, 1972, NOW, 0.18),
    P('lfi', 'La France Insoumise', 'LFI', '#cc2443', -70, L, 2016, NOW, 0.12),
    P('eelv', 'The Ecologists', 'Écolo', '#00c000', -50, L, 1984, NOW, 0.05),
  ],
  IT: [
    P('destra', 'Historical Right', 'Destra', '#1f4e9c', 40, B, 1861, 1876, 0.5),
    P('sinistra', 'Historical Left', 'Sinistra', '#c9a12b', -10, L, 1861, 1913, 0.5),
    P('psi', 'Italian Socialist Party', 'PSI', '#e2001a', -50, L, 1892, 1994, 0.15),
    P('ppi', 'Italian People\'s Party', 'PPI', '#5a7fbf', 15, B, 1919, 1926, 0.2),
    P('pnf', 'National Fascist Party', 'PNF', '#111111', 95, B, 1921, 1943, 0.2),
    P('dc', 'Christian Democracy (DC)', 'DC', '#5a7fbf', 20, B, 1943, 1994, 0.38),
    P('pci', 'Italian Communist Party (PCI)', 'PCI', '#c4161c', -75, L, 1921, 1991, 0.27, { banned: [[1926, 1943]] }),
    P('msi', 'Italian Social Movement (MSI)', 'MSI', '#2a2a2a', 85, B, 1946, 1995, 0.05),
    P('fi', 'Forza Italia', 'FI', '#0087dc', 35, B, 1994, NOW, 0.12),
    P('ln', 'Lega', 'Lega', '#008800', 70, B, 1991, NOW, 0.1),
    P('pd', 'Democratic Party (PD)', 'PD', '#ef1c27', -30, L, 2007, NOW, 0.22),
    P('m5s', 'Five Star Movement', 'M5S', '#ffeb3b', -10, L, 2009, NOW, 0.16),
    P('fdi', 'Brothers of Italy', 'FdI', '#03386a', 75, B, 2012, NOW, 0.26),
  ],
  ES: [
    P('cons', 'Conservative Party', 'Cons', '#1c4f9c', 40, B, 1876, 1923, 0.45),
    P('libES', 'Liberal Party', 'Lib', '#f6a01a', -5, L, 1876, 1923, 0.45),
    P('psoe', 'Spanish Socialist Workers\' Party (PSOE)', 'PSOE', '#e1001a', -40, L, 1879, NOW, 0.3, { banned: [[1923, 1930]] }),
    P('ceda', 'CEDA', 'CEDA', '#1f4e9c', 50, B, 1933, 1937, 0.25),
    P('pce', 'Communist Party of Spain', 'PCE', '#c00000', -85, L, 1921, NOW, 0.05),
    P('ucd', 'Union of the Democratic Centre', 'UCD', '#2e8b57', 10, B, 1977, 1983, 0.35),
    P('pp', 'People\'s Party (PP)', 'PP', '#1d84ce', 40, B, 1976, NOW, 0.33),
    P('iu', 'United Left / Sumar', 'IU', '#a40000', -70, L, 1986, NOW, 0.1),
    P('pod', 'Podemos', 'Pod', '#6a2c70', -65, L, 2014, NOW, 0.08),
    P('cs', 'Ciudadanos', 'Cs', '#eb6109', 10, B, 2006, 2023, 0.08),
    P('vox', 'Vox', 'Vox', '#63be21', 85, B, 2013, NOW, 0.12),
    P('erc', 'Catalan and Basque nationalists', 'Nac', '#ffb232', -10, L, 1931, NOW, 0.06),
  ],
  SE: [
    P('hogern', 'Right (Moderates)', 'M', '#52bdec', 40, B, 1904, NOW, 0.2),
    P('liberal', 'Liberals', 'L', '#006ab3', 10, B, 1900, NOW, 0.1),
    P('sap', 'Social Democrats', 'S', '#e8112d', -40, L, 1889, NOW, 0.35),
    P('c', 'Centre Party', 'C', '#009933', 15, B, 1913, NOW, 0.08),
    P('v', 'Left Party', 'V', '#da291c', -70, L, 1917, NOW, 0.07),
    P('kd', 'Christian Democrats', 'KD', '#000077', 40, B, 1964, NOW, 0.05),
    P('mp', 'Green Party', 'MP', '#83cf39', -45, L, 1981, NOW, 0.05),
    P('sd', 'Sweden Democrats', 'SD', '#dddd00', 75, B, 1988, NOW, 0.2),
  ],
  NL: [
    P('arp', 'Christian parties (ARP, KVP, CDA)', 'CDA', '#007b5f', 20, B, 1879, NOW, 0.2),
    P('lib', 'Liberals (VVD)', 'VVD', '#0a2cca', 35, B, 1885, NOW, 0.18),
    P('sdap', 'Labour (SDAP, PvdA, GL-PvdA)', 'PvdA', '#df111a', -35, L, 1894, NOW, 0.2),
    P('d66', 'Democrats 66', 'D66', '#00ae41', -5, L, 1966, NOW, 0.1),
    P('sp', 'Socialist Party', 'SP', '#ee2e22', -65, L, 1972, NOW, 0.06),
    P('pvv', 'Party for Freedom', 'PVV', '#0b2b5b', 80, B, 2006, NOW, 0.16),
    P('bbb', 'Farmer–Citizen Movement', 'BBB', '#95c11f', 40, B, 2019, NOW, 0.06),
  ],
  JP: [
    P('seiyukai', 'Rikken Seiyūkai', 'Seiyūkai', '#7a1f2b', 35, B, 1900, 1940, 0.45),
    P('minseito', 'Rikken Minseitō', 'Minseitō', '#2a52be', 10, L, 1927, 1940, 0.4),
    P('irsa', 'Imperial Rule Assistance Association', 'IRAA', '#555555', 80, B, 1940, 1945, 0.9),
    P('ldp', 'Liberal Democratic Party', 'LDP', '#3ca324', 35, B, 1955, NOW, 0.42),
    P('jsp', 'Japan Socialist Party / SDP', 'JSP', '#e9546b', -45, L, 1945, NOW, 0.2),
    P('jcp', 'Japanese Communist Party', 'JCP', '#db001c', -85, L, 1922, NOW, 0.07, { banned: [[1922, 1945]] }),
    P('komeito', 'Komeito', 'Kōmei', '#f55881', 10, B, 1964, NOW, 0.1),
    P('cdp', 'Constitutional Democratic Party', 'CDP', '#184589', -25, L, 2017, NOW, 0.18),
    P('ishin', 'Japan Innovation Party', 'Ishin', '#6fba2c', 45, B, 2015, NOW, 0.1),
  ],
  IN: [
    P('inc', 'Indian National Congress', 'INC', '#19aaed', -20, L, 1885, NOW, 0.4, { banned: [[1932, 1935], [1942, 1945]] }),
    P('ml', 'All-India Muslim League', 'ML', '#00873e', 30, B, 1906, 1947, 0.2),
    P('bjs', 'Bharatiya Jana Sangh / BJP', 'BJP', '#ff9933', 55, B, 1951, NOW, 0.3),
    P('cpi', 'Communist Party of India', 'CPI', '#cc0d0d', -75, L, 1925, NOW, 0.03, { banned: [[1934, 1942]] }),
    P('cpim', 'Communist Party of India (Marxist)', 'CPI(M)', '#b00000', -80, L, 1964, NOW, 0.05),
    P('janata', 'Janata Party / Janata Dal', 'JD', '#2e8b57', -5, L, 1977, NOW, 0.06),
    P('reg', 'Regional parties (DMK, TMC, SP, TDP…)', 'Reg', '#8b0000', -10, L, 1949, NOW, 0.12),
  ],
  MX: [
    P('pri', 'Institutional Revolutionary Party (PRI)', 'PRI', '#008f39', 0, L, 1929, NOW, 0.5),
    P('pan', 'National Action Party (PAN)', 'PAN', '#0049a3', 40, B, 1939, NOW, 0.25),
    P('prd', 'Party of the Democratic Revolution', 'PRD', '#ffcc00', -45, L, 1989, 2024, 0.1),
    P('morena', 'Morena', 'Morena', '#b5261e', -40, L, 2014, NOW, 0.4),
  ],
  BR: [
    P('psd', 'Social Democratic Party (PSD)', 'PSD', '#1c4f9c', 20, B, 1945, 1965, 0.35),
    P('udn', 'National Democratic Union (UDN)', 'UDN', '#4682b4', 45, B, 1945, 1965, 0.25),
    P('ptb', 'Brazilian Labour Party (PTB)', 'PTB', '#d40000', -35, L, 1945, 1965, 0.2),
    P('arena', 'National Renewal Alliance (ARENA)', 'ARENA', '#1c4f9c', 50, B, 1966, 1980, 0.6),
    P('mdb', 'Brazilian Democratic Movement (MDB)', 'MDB', '#3cb371', 5, L, 1966, NOW, 0.2),
    P('pt', 'Workers\' Party (PT)', 'PT', '#cc0000', -45, L, 1980, NOW, 0.18),
    P('psdb', 'Brazilian Social Democracy Party (PSDB)', 'PSDB', '#0080ff', 15, B, 1988, NOW, 0.1),
    P('pl', 'Liberal Party (PL)', 'PL', '#003399', 65, B, 2006, NOW, 0.18),
  ],
  // Argentina: the PAN's oligarchy until the Sáenz Peña law's secret ballot (1912) brought the Radicals
  // in (1916); Perón's party from 1946, proscribed 1955–72; the parties dissolved under the juntas.
  AR: [
    P('pan-ar', 'Partido Autonomista Nacional (PAN)', 'PAN', '#1f3a68', 40, B, 1874, 1916, 0.6),
    P('ucr', 'Unión Cívica Radical (UCR)', 'UCR', '#d10a11', 5, B, 1891, NOW, 0.3, { banned: [[1966, 1972], [1976, 1983]] }),
    P('ps-ar', 'Partido Socialista', 'PS', '#ff6a00', -50, L, 1896, NOW, 0.05, { banned: [[1966, 1972], [1976, 1983]] }),
    P('pdn', 'Partido Demócrata Nacional (the Concordancia)', 'PDN', '#25467a', 45, B, 1931, 1955, 0.35),
    P('pj', 'Partido Justicialista (Peronismo)', 'PJ', '#0f5ea8', -20, L, 1946, NOW, 0.4, { banned: [[1955, 1972], [1976, 1983]] }),
    P('pro', 'Propuesta Republicana (PRO)', 'PRO', '#fdd500', 40, B, 2005, NOW, 0.2),
    P('lla', 'La Libertad Avanza', 'LLA', '#753bbd', 70, B, 2021, NOW, 0.3),
  ],
  // Colombia: Liberals and Conservatives from 1848–49 (sharing power alone under the Frente Nacional, 1958–74), the Patriotic Union
  // (1985, exterminated), the 1991 constitution's new parties, Uribe's Centro Democrático (2013), the Pacto Histórico (2021).
  CO: [
    P('pl-co', 'Partido Liberal Colombiano', 'PL', '#e30613', -10, L, 1848, NOW, 0.45),
    P('pc-co', 'Partido Conservador Colombiano', 'PC', '#0033a0', 45, B, 1849, NOW, 0.45),
    P('anapo', 'Alianza Nacional Popular (ANAPO)', 'ANAPO', '#7b3f00', 0, L, 1961, 1998, 0.15),
    P('up-co', 'Unión Patriótica', 'UP', '#ffcc00', -55, L, 1985, NOW, 0.04, { banned: [[2002, 2013]] }),
    P('u-co', 'Partido de la U', 'U', '#f39200', 30, B, 2005, NOW, 0.15),
    P('cd-co', 'Centro Democrático', 'CD', '#1f3c88', 60, B, 2013, NOW, 0.2),
    P('ph-co', 'Pacto Histórico', 'PH', '#6a1b9a', -45, L, 2021, NOW, 0.25),
  ],
  // Chile: Conservatives, Liberals and Radicals in the nineteenth century; the Socialists (1933), the Communists (outlawed 1948–58),
  // the Christian Democrats (1957); all parties banned under the junta (1973–87); the Concertación and the right after 1990.
  CL: [
    P('pcon-cl', 'Partido Conservador', 'PCon', '#1f3a68', 50, B, 1857, 1966, 0.3),
    P('plib-cl', 'Partido Liberal', 'PL', '#f2c500', 25, B, 1849, 1966, 0.25),
    P('pr-cl', 'Partido Radical', 'PR', '#d40000', -5, L, 1863, NOW, 0.2, { banned: [[1973, 1987]] }),
    P('ps-cl', 'Partido Socialista de Chile', 'PS', '#e2001a', -45, L, 1933, NOW, 0.15, { banned: [[1973, 1987]] }),
    P('pc-cl', 'Partido Comunista de Chile', 'PC', '#b30000', -70, L, 1922, NOW, 0.1, { banned: [[1948, 1958], [1973, 1990]] }),
    P('pdc-cl', 'Partido Demócrata Cristiano', 'PDC', '#0066b3', 10, L, 1957, NOW, 0.3, { banned: [[1973, 1987]] }),
    P('pn-cl', 'Partido Nacional', 'PN', '#002f6c', 55, B, 1966, 1973, 0.25),
    P('udi', 'Unión Demócrata Independiente (UDI)', 'UDI', '#2a5caa', 60, B, 1983, NOW, 0.2),
    P('rn', 'Renovación Nacional', 'RN', '#0a3d91', 45, B, 1987, NOW, 0.18),
    P('fa-cl', 'Frente Amplio', 'FA', '#e94e1b', -40, L, 2017, NOW, 0.15),
    P('rep-cl', 'Partido Republicano', 'PRep', '#0d2c54', 75, B, 2019, NOW, 0.2),
  ],
  // Peru: Civilistas, APRA (1930, banned for long spells until 1956), Acción Popular (1956), Fujimori's movements, Fuerza Popular.
  PE: [
    P('pcivil', 'Partido Civil', 'PCiv', '#1f3a68', 40, B, 1871, 1930, 0.5),
    P('apra', 'Partido Aprista Peruano (APRA)', 'APRA', '#e30613', -20, L, 1930, NOW, 0.3, { banned: [[1932, 1945], [1948, 1956]] }),
    P('ap-pe', 'Acción Popular', 'AP', '#000000', 10, B, 1956, NOW, 0.25, { banned: [[1968, 1978]] }),
    P('ppc', 'Partido Popular Cristiano', 'PPC', '#00843d', 45, B, 1966, NOW, 0.1, { banned: [[1968, 1978]] }),
    P('iu-pe', 'Izquierda Unida', 'IU', '#c8102e', -55, L, 1980, 1995, 0.2),
    P('cambio90', 'Cambio 90 / Nueva Mayoría (Fujimori)', 'C90', '#f39200', 30, B, 1990, 2010, 0.35),
    P('fp-pe', 'Fuerza Popular', 'FP', '#f37021', 55, B, 2010, NOW, 0.2),
    P('pl-pe', 'Perú Libre', 'PL', '#c8102e', -60, L, 2016, NOW, 0.1),
  ],
  // Greece: Venizelos's Liberals and the royalist People's Party between the wars; the post-war Right (Papagos's Greek Rally, Karamanlis's
  // ERE), the Centre Union, the EDA of the banned KKE (outlawed 1947–74); after the junta New Democracy, PASOK, SYRIZA.
  GR: [
    P('lib-gr', 'Liberal Party (Venizelists)', 'KF', '#0067a5', 0, L, 1910, 1961, 0.4, { banned: [[1936, 1946]] }),
    P('laiko', 'People\'s Party (royalists)', 'LK', '#1f3a68', 50, B, 1920, 1951, 0.4, { banned: [[1936, 1946]] }),
    P('kke', 'Communist Party of Greece (KKE)', 'KKE', '#cc0000', -80, L, 1918, NOW, 0.08, { banned: [[1936, 1946], [1947, 1974]] }),
    P('ere', 'National Radical Union (ERE)', 'ERE', '#003f87', 45, B, 1955, 1967, 0.45),
    P('ek', 'Centre Union', 'EK', '#00a651', -5, L, 1961, 1967, 0.4),
    P('nd', 'New Democracy', 'ND', '#0057b8', 40, B, 1974, NOW, 0.35),
    P('pasok', 'PASOK', 'PASOK', '#009b3a', -25, L, 1974, NOW, 0.3),
    P('syriza', 'SYRIZA', 'SYRIZA', '#e30074', -45, L, 2004, NOW, 0.2),
  ],
  // Portugal: the Regeneradores and Progressistas who rotated under the monarchy; the Republicans (Democrats) of the First
  // Republic; the União Nacional, the Estado Novo's only legal party (1930–74); after 1974 the PS, PSD, CDS, PCP and Chega (2019).
  PT: [
    P('regen', 'Partido Regenerador', 'PRg', '#1f3a68', 40, B, 1851, 1910, 0.45),
    P('progr', 'Partido Progressista', 'PPg', '#3b7a57', 10, L, 1876, 1910, 0.45),
    P('prp', 'Partido Republicano Português (Democráticos)', 'PRP', '#00843d', -10, L, 1876, 1926, 0.45),
    P('un-pt', 'União Nacional / Ação Nacional Popular', 'UN', '#1f1f1f', 60, B, 1930, 1974, 0.9),
    P('pcp', 'Partido Comunista Português (PCP)', 'PCP', '#d40000', -75, L, 1921, NOW, 0.1, { banned: [[1926, 1974]] }),
    P('ps-pt', 'Partido Socialista (PS)', 'PS', '#ff66ff', -25, L, 1973, NOW, 0.35),
    P('psd-pt', 'Partido Social Democrata (PSD)', 'PSD', '#f68a21', 25, B, 1974, NOW, 0.35),
    P('cds', 'CDS – Partido Popular', 'CDS', '#0093dd', 50, B, 1974, NOW, 0.06),
    P('chega', 'Chega', 'CH', '#202056', 75, B, 2019, NOW, 0.2),
  ],
  // Colonies and their successors: the parties that fought the councils, then the elections.
  HK: [
    P('reform', 'Reform Club of Hong Kong', 'RC', '#7a5c2e', 15, B, 1949, 1995, 0.3),
    P('civicassoc', 'Hong Kong Civic Association', 'HKCA', '#2e5c7a', 25, B, 1954, 1995, 0.25),
    P('meeting', 'Meeting Point', 'MP', '#3a9d3a', -20, L, 1983, 1994, 0.15),
    P('udhk', 'United Democrats of Hong Kong', 'UDHK', '#1f8a3a', -25, L, 1990, 1994, 0.35),
    P('dem', 'Democratic Party', 'DP', '#1f8a3a', -25, L, 1994, NOW, 0.25),
    P('dab', 'Democratic Alliance for the Betterment and Progress of Hong Kong (DAB)', 'DAB', '#1d5fa8', 40, B, 1992, NOW, 0.25),
    P('lib', 'Liberal Party', 'LP', '#00a0e0', 50, B, 1993, NOW, 0.08),
    P('ftu', 'Hong Kong Federation of Trade Unions', 'FTU', '#d7261e', 20, L, 1985, NOW, 0.08),
    P('civic', 'Civic Party', 'CP', '#6a2c91', -20, L, 2006, 2023, 0.12),
    P('lsd', 'League of Social Democrats', 'LSD', '#b5121b', -50, L, 2006, NOW, 0.05),
    P('npp', 'New People\'s Party', 'NPP', '#2b4f9c', 35, B, 2011, NOW, 0.07),
    P('bpa', 'Business and Professionals Alliance for Hong Kong', 'BPA', '#0b3d91', 55, B, 2012, NOW, 0.1),
  ],
  MO: [
    P('adim', 'Association for the Defence of the Interests of Macau (ADIM)', 'ADIM', '#7a2e2e', 25, B, 1974, 1992, 0.35),
    P('cdm', 'Macau Democratic Centre (CDM)', 'CDM', '#2e7a4a', -10, L, 1974, 1984, 0.25),
    P('upp', 'Union for Promoting Progress (UPP)', 'UPP', '#d7261e', 15, L, 1988, NOW, 0.25),
    P('nma', 'New Macau Association', 'ANM', '#1f8a3a', -25, L, 1992, NOW, 0.2),
    P('upd', 'Union for Development', 'UPD', '#e8a33d', 20, L, 1996, NOW, 0.2),
    P('acum', 'United Citizens Association of Macau', 'ACUM', '#0b3d91', 35, B, 2001, NOW, 0.2),
  ],
  SG: [
    P('progressive', 'Progressive Party', 'PP', '#1c4f9c', 30, B, 1947, 1956, 0.35),
    P('labourfront', 'Labour Front', 'LF', '#e3000f', -20, L, 1954, 1960, 0.3),
    P('pap', 'People\'s Action Party', 'PAP', '#1d5fa8', 0, L, 1954, NOW, 0.5),
    P('barisan', 'Barisan Sosialis', 'BS', '#b00000', -70, L, 1961, 1988, 0.25),
    P('wp', 'Workers\' Party', 'WP', '#5c8fd6', -20, L, 1957, NOW, 0.1),
  ],
  KE: [
    P('kau', 'Kenya African Union', 'KAU', '#006600', -20, L, 1944, 1953, 0.5),
    P('kanu', 'Kenya African National Union (KANU)', 'KANU', '#cc0000', -5, L, 1960, NOW, 0.45),
    P('kadu', 'Kenya African Democratic Union (KADU)', 'KADU', '#1c4f9c', 20, B, 1960, 1964, 0.3),
    P('ford', 'FORD-Kenya', 'FORD', '#e8a33d', -10, L, 1991, NOW, 0.1),
    P('narc', 'National Rainbow Coalition (NARC)', 'NARC', '#00a651', 0, L, 2002, 2007, 0.35),
    P('odm', 'Orange Democratic Movement', 'ODM', '#f58220', -15, L, 2005, NOW, 0.3),
    P('jubilee', 'Jubilee Party', 'JP', '#c8102e', 20, B, 2016, NOW, 0.35),
    P('uda', 'United Democratic Alliance', 'UDA', '#ffd700', 20, B, 2021, NOW, 0.35),
  ],
  NG: [
    P('nndp', 'Nigerian National Democratic Party', 'NNDP', '#1c4f9c', -10, L, 1923, 1944, 0.4),
    P('nym', 'Nigerian Youth Movement', 'NYM', '#3a9d3a', -15, L, 1934, 1951, 0.3),
    P('ncnc', 'National Council of Nigeria and the Cameroons (NCNC)', 'NCNC', '#e3000f', -20, L, 1944, 1966, 0.3),
    P('npc', 'Northern People\'s Congress', 'NPC', '#006600', 30, B, 1949, 1966, 0.35),
    P('ag', 'Action Group', 'AG', '#1c4f9c', 0, L, 1951, 1966, 0.25),
    P('npn', 'National Party of Nigeria', 'NPN', '#006600', 25, B, 1978, 1983, 0.4),
    P('upn', 'Unity Party of Nigeria', 'UPN', '#1c4f9c', -15, L, 1978, 1983, 0.3),
    P('sdp', 'Social Democratic Party', 'SDP', '#e3000f', -10, L, 1989, 1993, 0.5),
    P('nrc', 'National Republican Convention', 'NRC', '#1c4f9c', 15, B, 1989, 1993, 0.45),
    P('pdp', 'People\'s Democratic Party', 'PDP', '#e3000f', 0, L, 1998, NOW, 0.4),
    P('apc', 'All Progressives Congress', 'APC', '#1c4f9c', 15, B, 2013, NOW, 0.4),
    P('lp', 'Labour Party', 'LP', '#3a9d3a', -25, L, 2002, NOW, 0.1),
  ],
  GH: [
    P('ugcc', 'United Gold Coast Convention', 'UGCC', '#1c4f9c', 25, B, 1947, 1951, 0.3),
    P('cpp', 'Convention People\'s Party', 'CPP', '#e3000f', -30, L, 1949, 1966, 0.55),
    P('nlm', 'National Liberation Movement', 'NLM', '#006600', 25, B, 1954, 1957, 0.25),
    P('pp', 'Progress Party', 'PP', '#1c4f9c', 25, B, 1969, 1972, 0.55),
    P('npp', 'New Patriotic Party', 'NPP', '#1c4f9c', 25, B, 1992, NOW, 0.45),
    P('ndc', 'National Democratic Congress', 'NDC', '#00a651', -15, L, 1992, NOW, 0.48),
  ],
  JM: [
    P('pnp', 'People\'s National Party', 'PNP', '#f58220', -20, L, 1938, NOW, 0.48),
    P('jlp', 'Jamaica Labour Party', 'JLP', '#00a651', 20, B, 1943, NOW, 0.48),
  ],
  LK: [
    P('cnc', 'Ceylon National Congress', 'CNC', '#1c4f9c', 10, B, 1919, 1946, 0.4),
    P('lssp', 'Lanka Sama Samaja Party', 'LSSP', '#e3000f', -70, L, 1935, NOW, 0.1),
    P('unp', 'United National Party', 'UNP', '#006600', 25, B, 1946, NOW, 0.4),
    P('slfp', 'Sri Lanka Freedom Party', 'SLFP', '#1d5fa8', -20, L, 1951, NOW, 0.35),
    P('tamil', 'Federal Party and the Tamil parties', 'ITAK', '#e8a33d', 0, L, 1949, NOW, 0.08),
    P('slpp', 'Sri Lanka Podujana Peramuna', 'SLPP', '#7a1f5c', 30, B, 2016, NOW, 0.3),
    P('jvp', 'Janatha Vimukthi Peramuna / National People\'s Power', 'NPP', '#b00000', -60, L, 1982, NOW, 0.05),
  ],
  MY: [
    P('umno', 'United Malays National Organisation (UMNO)', 'UMNO', '#e3000f', 30, B, 1946, NOW, 0.4),
    P('mca', 'Malayan Chinese Association', 'MCA', '#1c4f9c', 25, B, 1949, NOW, 0.1),
    P('mic', 'Malayan Indian Congress', 'MIC', '#006600', 20, B, 1946, NOW, 0.04),
    P('pas', 'Pan-Malaysian Islamic Party (PAS)', 'PAS', '#00a651', 50, B, 1951, NOW, 0.12),
    P('dap', 'Democratic Action Party', 'DAP', '#d7261e', -20, L, 1965, NOW, 0.12),
    P('pkr', 'People\'s Justice Party (PKR)', 'PKR', '#00aeef', -10, L, 1998, NOW, 0.15),
    P('mcp', 'Malayan Communist Party', 'MCP', '#b00000', -90, L, 1930, 1989, 0.02, { banned: [[1948, 1989]] }),
  ],
  ZA: [
    P('sap', 'South African Party', 'SAP', '#e8a33d', 30, B, 1911, 1934, 0.45),
    P('np', 'National Party', 'NP', '#ff6600', 80, B, 1914, 1997, 0.5),
    P('up', 'United Party / Progressive Federal Party', 'UP', '#1c4f9c', 20, B, 1934, 1989, 0.35),
    P('anc', 'African National Congress', 'ANC', '#009900', -40, L, 1912, NOW, 0.55, { banned: [[1960, 1990]] }),
    P('sacp', 'South African Communist Party', 'SACP', '#cc0000', -85, L, 1921, NOW, 0.01, { banned: [[1950, 1990]] }),
    P('da', 'Democratic Alliance', 'DA', '#005ba6', 25, B, 1989, NOW, 0.22),
    P('eff', 'Economic Freedom Fighters', 'EFF', '#c8102e', -80, L, 2013, NOW, 0.1),
    P('ifp', 'Inkatha Freedom Party', 'IFP', '#ffd700', 30, B, 1975, NOW, 0.04),
  ],
  KR: [
    P('dp', 'Democratic Party (and its forerunners)', 'DP', '#152484', -25, L, 1955, NOW, 0.42),
    P('ppp', 'People Power Party (and its forerunners)', 'PPP', '#e61e2b', 35, B, 1963, NOW, 0.42),
    P('jp', 'Justice Party', 'JP', '#ffcc00', -60, L, 2012, NOW, 0.05),
  ],
  RU: [
    P('kadet', 'Constitutional Democrats (Kadets)', 'Kadets', '#2a52be', 10, B, 1905, 1918, 0.25),
    P('octob', 'Octobrists', 'Oct', '#5b7c99', 40, B, 1905, 1917, 0.2),
    P('sr', 'Socialist Revolutionaries', 'SR', '#cc6600', -55, L, 1902, 1922, 0.3),
    P('bolsh', 'Bolsheviks (RSDLP)', 'Bolsh', '#cc0000', -90, L, 1903, 1918, 0.15),
    P('ur', 'United Russia', 'UR', '#2862b3', 50, B, 2001, NOW, 0.5),
    P('kprf', 'Communist Party of the Russian Federation', 'KPRF', '#cc0000', -80, L, 1993, NOW, 0.15),
    P('ldpr', 'Liberal Democratic Party of Russia', 'LDPR', '#3e6db5', 75, B, 1991, NOW, 0.1),
    P('yabloko', 'Yabloko', 'Yabl', '#32a852', -5, L, 1993, NOW, 0.02),
  ],
};

/** Ruling parties of one-party states: [countries, from, until, name, short, colour, allied (parties that share the list)]. */
const RULING = [
  [['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'], 1918, 1992, 'Communist Party of the Soviet Union', 'CPSU', '#cc0000'],
  [['CN'], 1928, 1949, 'Kuomintang (Nationalist Party)', 'KMT', '#000095'],
  [['CN'], 1949, NOW, 'Chinese Communist Party', 'CCP', '#de2910', [['Eight democratic parties (the United Front)', 'UF', '#e8a33d', 0.3]]],
  [['TW'], 1949, 1987, 'Kuomintang', 'KMT', '#000095'],
  [['VN'], 1954, NOW, 'Communist Party of Vietnam', 'CPV', '#da251d'],
  [['KP'], 1948, NOW, 'Workers\' Party of Korea', 'WPK', '#c4161c', [['Korean Social Democratic Party and the Chondoist Chongu Party', 'Allied', '#e8a33d', 0.1]]],
  [['CU'], 1961, NOW, 'Communist Party of Cuba', 'PCC', '#cf142b'],
  [['LA'], 1975, NOW, 'Lao People\'s Revolutionary Party', 'LPRP', '#ce1126'],
  [['DE', 'AT'], 1933, 1946, 'National Socialist German Workers\' Party', 'NSDAP', '#8b4513'],
  [['IT'], 1926, 1944, 'National Fascist Party', 'PNF', '#111111'],
  [['ES'], 1939, 1977, 'FET y de las JONS (the National Movement)', 'Movimiento', '#2a2a2a'],
  [['PT'], 1933, 1974, 'National Union', 'UN', '#0b5394'],
  [['TR'], 1925, 1946, 'Republican People\'s Party', 'CHP', '#ed1c24'],
  [['PL'], 1948, 1990, 'Polish United Workers\' Party', 'PZPR', '#cc0000', [['United People\'s Party and Democratic Party', 'ZSL/SD', '#2e8b57', 0.35]]],
  [['CZ', 'SK'], 1948, 1990, 'Communist Party of Czechoslovakia', 'KSČ', '#cc0000', [['National Front parties', 'NF', '#2e8b57', 0.2]]],
  [['HU'], 1949, 1990, 'Hungarian Socialist Workers\' Party', 'MSZMP', '#cc0000'],
  [['RO'], 1947, 1990, 'Romanian Communist Party', 'PCR', '#cc0000'],
  [['BG'], 1946, 1990, 'Bulgarian Communist Party', 'BKP', '#cc0000', [['Bulgarian Agrarian National Union', 'BZNS', '#ff9900', 0.25]]],
  [['AL'], 1946, 1991, 'Party of Labour of Albania', 'PPSh', '#cc0000'],
  [['RS', 'HR', 'SI', 'BA', 'ME', 'MK'], 1945, 1990, 'League of Communists of Yugoslavia', 'SKJ', '#cc0000'],
  [['MN'], 1924, 1990, 'Mongolian People\'s Revolutionary Party', 'MPRP', '#cc0000'],
  [['KH'], 1975, 1979, 'Communist Party of Kampuchea', 'CPK', '#7a0000'],
  [['IQ'], 1968, 2003, 'Arab Socialist Ba\'ath Party', 'Ba\'ath', '#007a3d'],
  [['SY'], 1963, 2024, 'Arab Socialist Ba\'ath Party', 'Ba\'ath', '#007a3d'],
  [['EG'], 1953, 1977, 'Arab Socialist Union', 'ASU', '#ce1126'],
];
/** East Germany: the SED and the bloc parties of the National Front. */
const GDR = ['Socialist Unity Party (SED)', 'SED', '#d40000', [['Bloc parties (CDU, LDPD, NDPD, DBD) and mass organisations', 'Bloc', '#e8a33d', 0.55]]];

/** Systems where the big parties win nearly every seat (first-past-the-post, two-round, alternative vote). */
const MAJORITARIAN = ['US', 'GB', 'CA', 'IN', 'AU', 'FR', 'NG', 'KE', 'GH', 'PK', 'BD', 'MY', 'SG', 'JM', 'TT', 'BS', 'BB', 'ZM', 'ZW', 'MW', 'UG', 'TZ', 'BW'];
const MIXED = ['JP', 'KR', 'MX', 'RU', 'HU', 'IT', 'TW', 'PH', 'TH', 'LT'];
/** Proportional with a threshold: parties under it win nothing. */
const THRESHOLD = { DE: 0.05, NZ: 0.05, SE: 0.04, TR: 0.07, PL: 0.05, RU: 0.05, ES: 0.03, IL: 0.0325, AT: 0.04 };
export function votingSystem(cc, y) {
  if (cc === 'NZ') return y >= 1996 ? 'mmp' : 'fptp';
  if (cc === 'FR') return y >= 1958 || y < 1945 ? 'fptp' : 'pr';
  if (cc === 'IT') return y >= 1994 ? 'mixed' : 'pr';
  if (cc === 'JP') return y >= 1996 ? 'mixed' : 'pr';
  if (MAJORITARIAN.includes(cc)) return 'fptp';
  if (MIXED.includes(cc)) return 'mixed';
  if (cc === 'DE') return 'mmp';
  return 'pr';
}
const EXPONENT = { fptp: 2.2, mixed: 1.4, mmp: 1, pr: 1 };
/** Appointed upper houses: the share sitting as crossbenchers or independents, and parties that take no seats there. */
const APPOINTED_UPPER = {
  GB: { cross: 0.25, laterCross: 0.25, none: ['snp', 'ref', 'ukip', 'sf', 'pc'] },
  CA: { cross: 0.05, laterCross: 0.75, independentFrom: 2016, none: ['bq', 'ndp', 'ccf', 'grn', 'refca'] },
};

const inWindow = (r, y) => y >= r.from && y < r.until;
const bannedThen = (r, y) => (r.banned ?? []).some(([a, b]) => y >= a && y < b);

/** The parties of the day by family, for countries without their own list. */
function familyParties(cc, y) {
  // The main parties of the day where the history has them; today's names only for recent years.
  const today = y >= PRESENT - 35 ? PARTY_NAMES[cc] ?? {} : {};
  const names = { labor: periodParty(cc, 'labor') ?? today.labor, business: periodParty(cc, 'business') ?? today.business };
  const out = [];
  if (y >= 1890) out.push(P('left', names.labor ?? (y < 1920 ? 'Radical Party' : 'Social Democratic Party'), 'SD', '#e3000f', -35, L, 0, NOW, 0.32));
  else out.push(P('left', names.labor ?? 'Liberal Party', 'Lib', '#e8a33d', -10, L, 0, NOW, 0.45));
  out.push(P('right', names.business ?? 'Conservative Party', 'Con', '#1c4f9c', 35, B, 0, NOW, y >= 1890 ? 0.32 : 0.45));
  if (y >= 1890 && !/liberal/i.test(`${names.labor} ${names.business}`)) out.push(P('lib', 'Liberal Party', 'Lib', '#f6a01a', 10, B, 0, NOW, 0.1));
  if (y >= 1920 && y < 1992) out.push(P('comm', 'Communist Party', 'Comm', '#b00000', -85, L, 0, NOW, 0.07));
  if (y >= 1980) out.push(P('grn', 'Green Party', 'Grn', '#3a9d3a', -55, L, 0, NOW, 0.06));
  if (y >= 1990) out.push(P('nat', 'National Front', 'Nat', '#24324a', 75, B, 0, NOW, 0.08));
  return out;
}

/** Where a body sits: its country. */
export function bodyCountry(body) {
  if (body.level === 'federal') return body.where ?? 'US';
  if (body.level === 'state') return STATES[body.where]?.country ?? 'US';
  return REGIONS[body.where]?.country ?? 'US';
}

/** The party system in a country now (regionId: for divided countries, East or West). */
export function partySystem(cc, y = eraYear(), regionId = null) {
  const r = regimeOf(cc);
  const gdr = regionId && regionStateAt(regionId, y);
  const own = (PARTIES[cc] ?? []).filter((p) => inWindow(p, y)).map((p) => ({ ...p, weight: weightAt(cc, p, y) }));
  const base = own.length >= 2 ? own : familyParties(cc, y);
  const ruling = gdr?.kind === 'eastbloc' && /German Democratic/.test(gdr.name) ? GDR : RULING.find(([ccs, a, b]) => ccs.includes(cc) && y >= a && y < b)?.slice(3);
  const one = r?.party || r?.kind === 'oneParty' || r?.kind === 'totalitarian' || r?.elections === 'sham' || (ruling && r?.elections !== 'free');
  if (one) {
    const [name, short, color, allied = []] = ruling ?? [`${COUNTRIES[cc]?.name ?? cc}'s ruling party`, 'Ruling', '#7a0000'];
    const rulingParty = P('ruling', name, short, color, 0, L, 0, NOW, 1, { status: 'ruling' });
    const sats = allied.map(([n, s, c, w], i) => P(`allied${i}`, n, s, c, 10, B, 0, NOW, w, { status: 'allied' }));
    // Only the country's own real parties are named as banned (no invented ones).
    const banned = own.filter((p) => p.name !== name && p.short !== short).map((p) => ({ ...p, status: 'banned' }));
    return { system: 'one', parties: [rulingParty, ...sats, ...banned] };
  }
  // A colony: the parties that organised under the Governor were legal unless he banned them (Congress in 1932 and 1942, the KAU in 1953).
  if (r?.kind === 'colony') return { system: 'colonial', parties: own.map((p) => ({ ...p, status: bannedThen(p, y) ? 'banned' : 'legal' })) };
  if (r?.elections === 'none') return { system: 'none', parties: own.map((p) => ({ ...p, status: 'banned' })) };
  const parties = base.map((p) => ({ ...p, status: bannedThen(p, y) ? 'banned' : 'legal' }));
  return { system: r?.elections === 'controlled' ? 'dominant' : 'multi', parties };
}

/**
 * Vote shares through history for the parties whose fortunes swung most ([year, share], read
 * between the points): the National Socialists from fringe to 37% in 1932; Labour overtaking the
 * Liberals in the 1920s; the Communists' highs. Other parties start small in their first years
 * and grow into their usual share, so no party founded last year takes the chamber.
 */
const CURVES = {
  DE: {
    spd: [[1890, 0.2], [1912, 0.35], [1919, 0.38], [1920, 0.22], [1928, 0.3], [1932, 0.2], [1949, 0.29], [1972, 0.46], [1998, 0.41], [2009, 0.23], [2021, 0.26]],
    nsdap: [[1920, 0.002], [1924, 0.03], [1928, 0.026], [1930, 0.18], [1932, 0.37], [1933, 0.44]],
    kpd: [[1919, 0.02], [1924, 0.12], [1928, 0.106], [1932, 0.168], [1949, 0.057], [1953, 0.022]],
    zentrum: [[1871, 0.19], [1912, 0.16], [1919, 0.2], [1924, 0.13], [1932, 0.12]],
    dnvp: [[1919, 0.1], [1924, 0.2], [1928, 0.14], [1932, 0.06]],
    cdu: [[1949, 0.31], [1957, 0.5], [1972, 0.45], [1998, 0.35], [2021, 0.24]],
    afd: [[2013, 0.047], [2017, 0.126], [2021, 0.103], [2025, 0.208]],
  },
  GB: {
    lab: [[1900, 0.013], [1906, 0.048], [1918, 0.21], [1924, 0.33], [1929, 0.37], [1945, 0.48], [1983, 0.28], [1997, 0.43], [2010, 0.29], [2024, 0.34]],
    lib: [[1859, 0.45], [1906, 0.49], [1918, 0.13], [1924, 0.18], [1929, 0.23], [1935, 0.06], [1951, 0.025], [1974, 0.18], [1983, 0.25], [1988, 0.2]],
  },
  HK: {
    dem: [[1995, 0.3], [2008, 0.2], [2016, 0.15], [2021, 0.002]],
    civic: [[2006, 0.1], [2016, 0.1], [2021, 0.002]],
    dab: [[1995, 0.15], [2016, 0.25], [2021, 0.4]],
  },
  MO: { nma: [[1992, 0.1], [2009, 0.2], [2021, 0.01]] },
  KE: { kanu: [[1960, 0.6], [1997, 0.4], [2002, 0.29], [2007, 0.05]], jubilee: [[2016, 0.45], [2021, 0.35], [2023, 0.05]] },
  LK: { jvp: [[1982, 0.03], [2019, 0.03], [2024, 0.6]], slpp: [[2016, 0.3], [2020, 0.6], [2024, 0.03]] },
  FR: {
    pcf: [[1920, 0.05], [1924, 0.1], [1936, 0.15], [1946, 0.28], [1981, 0.16], [2002, 0.05], [2017, 0.03]],
  },
};
const along = (pts, y) => {
  if (y <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [y0, v0] = pts[i - 1]; const [y1, v1] = pts[i]; return v0 + ((v1 - v0) * (y - y0)) / (y1 - y0); }
  return pts.at(-1)[1];
};
/** A party's typical share in a year: its curve, or its usual weight once it has grown into it. */
export function weightAt(cc, p, y) {
  const curve = CURVES[cc]?.[p.id];
  if (curve) return along(curve, y);
  const age = y - (p.from ?? 0);
  return p.from > 1830 && age >= 0 && age < 6 ? p.weight * (0.2 + (0.8 * age) / 6) : p.weight;
}

/** Split `n` seats by weights (largest remainder). */
function share(n, items) {
  const total = items.reduce((s, x) => s + x.w, 0);
  if (!total || n <= 0) return items.map((x) => ({ id: x.id, seats: 0 }));
  const raw = items.map((x) => ({ id: x.id, q: (n * x.w) / total }));
  const out = raw.map((x) => ({ id: x.id, seats: Math.floor(x.q), r: x.q - Math.floor(x.q) }));
  let left = n - out.reduce((s, x) => s + x.seats, 0);
  for (const x of [...out].sort((a, b) => b.r - a.r)) { if (left <= 0) break; x.seats += 1; left -= 1; }
  return out.map(({ id, seats }) => ({ id, seats }));
}

/**
 * Give a chamber's seats to parties: the left bloc's seats among the left's legal parties and the
 * right's among the right's, by vote share bent by the voting system (and a little mood that
 * shifts at each election). One-party chambers: the Party and its allies; no-party chambers: none.
 */
export function allocateSeats(body, y = eraYear()) {
  const cc = bodyCountry(body);
  const sys = partySystem(cc, y, body.level === 'city' ? body.where : null);
  body.system = sys.system;
  const mood = body.partyMood ?? {};
  if (sys.system === 'none') {
    body.parties = [{ id: 'nonparty', seats: body.seats }];
    return body.parties;
  }
  if (sys.system === 'one') {
    const allied = sys.parties.filter((p) => p.status === 'allied');
    const alliedShare = allied.reduce((s, p) => s + p.weight, 0);
    const indep = Math.round(body.seats * (alliedShare ? 0.03 : 0.08));
    const alliedSeats = Math.round((body.seats - indep) * alliedShare);
    body.parties = [{ id: 'ruling', seats: body.seats - indep - alliedSeats }, ...share(alliedSeats, allied.map((p) => ({ id: p.id, w: p.weight }))), { id: 'nonparty', seats: indep }].filter((x) => x.seats > 0);
    return body.parties;
  }
  const appointed = APPOINTED_UPPER[cc] && String(body.kind ?? '').startsWith('upper_');
  if (appointed) {
    const a = APPOINTED_UPPER[cc];
    const cross = Math.round(body.seats * (y >= (a.independentFrom ?? 9999) ? a.laterCross : a.cross));
    const ps = sys.parties.filter((p) => p.status === 'legal' && !(a.none ?? []).includes(p.id) && p.weight >= 0.04);
    body.parties = [...share(body.seats - cross, ps.map((p) => ({ id: p.id, w: p.weight ** 1.3 }))), { id: 'nonparty', seats: cross }].filter((x) => x.seats > 0).sort((a2, b2) => b2.seats - a2.seats);
    return body.parties;
  }
  const vs = votingSystem(cc, y);
  const exp = body.level === 'city' ? 1.6 : EXPONENT[vs];
  const thresh = THRESHOLD[cc] ?? 0;
  const legal = sys.parties.filter((p) => p.status === 'legal');
  // Under the threshold, a party wins nothing; the voting system bends the rest.
  const side = (bloc) => legal.filter((p) => p.bloc === bloc).map((p) => ({ id: p.id, w: p.weight < thresh ? 0 : (p.weight * (mood[p.id] ?? 1)) ** exp }));
  const left = side(L).filter((x) => x.w > 0);
  const right = side(B).filter((x) => x.w > 0);
  let out;
  if (!left.length && !right.length) out = [{ id: 'nonparty', seats: body.seats }];
  else if (!left.length) out = share(body.seats, right);
  else if (!right.length) out = share(body.seats, left);
  else out = [...share(body.labor, left), ...share(body.seats - body.labor, right)];
  body.parties = out.filter((x) => x.seats > 0).sort((a, b) => b.seats - a.seats);
  return body.parties;
}

/** Shift the parties' fortunes a little at an election (within each bloc). */
export function electionMood(body) {
  // Its own stream (by chamber and election), so the legislature's other rolls are untouched.
  body.moodSeed = (((body.moodSeed ?? [...String(body.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 17)) * 1664525) + 1013904223) >>> 0;
  const rng = new Random(body.moodSeed);
  const sys = partySystem(bodyCountry(body));
  body.partyMood = Object.fromEntries(sys.parties.map((p) => [p.id, Math.max(0.5, Math.min(1.6, (body.partyMood?.[p.id] ?? 1) * rng.float(0.85, 1.18)))]));
}

/** A party's details by id in a body's country (nonparty: the independents and appointees). */
export function partyInfo(body, id, y = eraYear()) {
  if (id === 'nonparty') return { id, name: body.system === 'one' ? 'Non-Party deputies' : body.system === 'none' ? 'Appointed members (no parties)' : body.kind === 'upper_GB' ? 'Crossbenchers and bishops' : body.kind === 'upper_CA' ? 'Independent and non-affiliated senators' : 'Independents', short: 'Ind', color: '#9aa0a6', pos: 0, bloc: B, status: 'legal' };
  const sys = partySystem(bodyCountry(body), y, body.level === 'city' ? body.where : null);
  return sys.parties.find((p) => p.id === id) ?? { id, name: id, short: id, color: '#9aa0a6', pos: 0, bloc: B, status: 'legal' };
}

/** The government side: the largest party and, without a majority, the smallest set of same-bloc partners that makes one. */
export function governingParties(body) {
  const ps = body.parties ?? [];
  if (!ps.length) return [];
  const half = body.seats / 2;
  const lead = ps[0];
  if (lead.seats > half || body.system === 'one') return body.system === 'one' ? ps.filter((p) => p.id !== 'nonparty').map((p) => p.id) : [lead.id];
  const leadInfo = partyInfo(body, lead.id);
  const near = ps.slice(1).filter((p) => p.id !== 'nonparty').map((p) => ({ ...p, info: partyInfo(body, p.id) }))
    .filter((p) => p.info.bloc === leadInfo.bloc || Math.abs(p.info.pos - leadInfo.pos) <= 30)
    .sort((a, b) => (Math.abs(a.info.pos) >= 75) - (Math.abs(b.info.pos) >= 75) || Math.abs(a.info.pos - leadInfo.pos) - Math.abs(b.info.pos - leadInfo.pos));
  const gov = [lead.id];
  let seats = lead.seats;
  for (const p of near) {
    if (seats > half) break;
    if (Math.abs(p.info.pos) >= 75 && Math.abs(leadInfo.pos) < 60) break;
    gov.push(p.id);
    seats += p.seats;
  }
  return gov;
}

/** Members carry a party from their bloc, weighted by seats; leaders and you keep theirs. */
export function assignMemberParties(body) {
  const byBloc = { [L]: [], [B]: [] };
  for (const p of body.parties ?? []) { const info = partyInfo(body, p.id); (byBloc[info.bloc] ??= []).push(p); }
  const pickFor = (m) => {
    const pool = (byBloc[m.caucus] ?? []).length ? byBloc[m.caucus] : body.parties ?? [];
    if (!pool.length) return 'nonparty';
    const total = pool.reduce((s, p) => s + p.seats, 0);
    let h = [...(m.name ?? 'x')].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % Math.max(1, total);
    for (const p of pool) { if (h < p.seats) return p.id; h -= p.seats; }
    return pool[0].id;
  };
  const valid = new Set((body.parties ?? []).map((p) => p.id));
  for (const m of [...(body.members ?? []), ...Object.values(body.leaders ?? {}).filter(Boolean)]) {
    if (m.you && m.party && valid.has(m.party)) continue;
    if (!m.party || !valid.has(m.party) || (m.party !== 'nonparty' && partyInfo(body, m.party).bloc !== m.caucus && body.system === 'multi')) m.party = pickFor(m);
  }
}

/** The largest legal party in a bloc where you live (what "the labor party" means here and now). */
export function mainPartyOf(cc, bloc, y = eraYear()) {
  const sys = partySystem(cc, y);
  if (sys.system === 'one') return sys.parties[0];
  return sys.parties.filter((p) => p.bloc === bloc && p.status === 'legal').sort((a, b) => b.weight - a.weight)[0] ?? null;
}

/** Parties you could join where you live: legal ones (and the ruling party). */
export const joinableParties = (cc, y = eraYear()) => partySystem(cc, y).parties.filter((p) => ['legal', 'ruling'].includes(p.status));
export const historicYear = (y) => y < PRESENT;
