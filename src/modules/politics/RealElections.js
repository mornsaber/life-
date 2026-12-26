/**
 * History's general elections, for the ordinary voter (politics/VoterLife.js): the year, the parties
 * on the ballot, who won and who governed after. The game's own legislatures (Legislature.js) run
 * on their own; these are the real national contests, held in their year and reported as they fell.
 *
 *   US   presidential elections 1800–2024 (popular choice of electors from 1824)
 *   GB   general elections 1832–2024         CA  federal elections 1867–2025
 *   AU   federal elections 1901–2025         NZ  general elections 1890–2023
 *   IE   Dáil elections 1923–2024            DE  Reichstag 1919–1932, Bundestag 1949–2025
 *   FR   presidential elections 1965–2022    IT  Chamber elections 1948–2022
 *   ES   Cortes elections 1931–36, 1977–2023 IN  Lok Sabha elections 1952–2024
 *   JP   House of Representatives 1958–2024
 *
 * Everywhere else the game's generic ballot (Parties.js) stands in: no real names are invented.
 * "Winner" is the party that formed the government after the election (the note says when another
 * party won more seats). Two elections in one year share one entry.
 *
 * Also here: compulsory voting and its fines, how you voted (open voting, the booth, the lever
 * machine, the EVM), how the results reached you (bulletin boards, the wireless, television), and
 * when postal and early voting arrived.
 */

/** [from year, the main parties on the ballot] (in a fixed order, so the winner isn't given away). */
const ERAS = {
  US: [[1800, ['Democratic-Republican', 'Federalist']], [1828, ['Democratic', 'National Republican']], [1836, ['Democratic', 'Whig']], [1856, ['Democratic', 'Republican', 'American (Know Nothing)']], [1860, ['Republican', 'Northern Democratic', 'Southern Democratic', 'Constitutional Union']], [1864, ['National Union', 'Democratic']], [1868, ['Democratic', 'Republican']], [1892, ['Democratic', 'Republican', 'People\'s (Populist)']], [1896, ['Democratic', 'Republican']], [1912, ['Democratic', 'Republican', 'Progressive (Bull Moose)', 'Socialist']], [1916, ['Democratic', 'Republican', 'Socialist']], [1924, ['Democratic', 'Republican', 'Progressive']], [1928, ['Democratic', 'Republican']], [1948, ['Democratic', 'Republican', 'States\' Rights (Dixiecrat)', 'Progressive']], [1952, ['Democratic', 'Republican']], [1968, ['Democratic', 'Republican', 'American Independent']], [1972, ['Democratic', 'Republican']], [1992, ['Democratic', 'Republican', 'Independent (Perot)']], [1996, ['Democratic', 'Republican', 'Reform']], [2000, ['Democratic', 'Republican', 'Green']], [2004, ['Democratic', 'Republican']]],
  GB: [[1832, ['Whig', 'Tory']], [1835, ['Whig', 'Conservative']], [1859, ['Liberal', 'Conservative']], [1886, ['Liberal', 'Conservative', 'Liberal Unionist']], [1906, ['Liberal', 'Conservative', 'Labour']], [1918, ['Conservative', 'Labour', 'Liberal']], [1983, ['Conservative', 'Labour', 'SDP–Liberal Alliance']], [1992, ['Conservative', 'Labour', 'Liberal Democrats']], [2015, ['Conservative', 'Labour', 'Liberal Democrats', 'UKIP']], [2017, ['Conservative', 'Labour', 'Liberal Democrats']], [2019, ['Conservative', 'Labour', 'Liberal Democrats', 'Brexit Party']], [2024, ['Conservative', 'Labour', 'Liberal Democrats', 'Reform UK']]],
  CA: [[1867, ['Conservative', 'Liberal']], [1917, ['Unionist', 'Laurier Liberal']], [1921, ['Liberal', 'Conservative', 'Progressive']], [1935, ['Liberal', 'Conservative', 'CCF', 'Social Credit']], [1945, ['Liberal', 'Progressive Conservative', 'CCF', 'Social Credit']], [1962, ['Liberal', 'Progressive Conservative', 'NDP', 'Social Credit']], [1980, ['Liberal', 'Progressive Conservative', 'NDP']], [1993, ['Liberal', 'Progressive Conservative', 'Reform', 'Bloc Québécois', 'NDP']], [2000, ['Liberal', 'Canadian Alliance', 'Progressive Conservative', 'Bloc Québécois', 'NDP']], [2004, ['Liberal', 'Conservative', 'NDP', 'Bloc Québécois']]],
  AU: [[1901, ['Protectionist', 'Free Trade', 'Labour']], [1906, ['Protectionist', 'Anti-Socialist', 'Labour']], [1910, ['Commonwealth Liberal', 'Labour']], [1913, ['Commonwealth Liberal', 'Labor']], [1917, ['Nationalist', 'Labor']], [1922, ['Nationalist', 'Labor', 'Country']], [1931, ['United Australia', 'Labor', 'Country']], [1946, ['Liberal', 'Labor', 'Country']], [1955, ['Liberal', 'Labor', 'Country', 'Democratic Labor']], [1975, ['Liberal', 'Labor', 'National Country', 'Democratic Labor']], [1977, ['Liberal', 'Labor', 'National Country', 'Australian Democrats']], [1983, ['Liberal', 'Labor', 'National', 'Australian Democrats']], [2010, ['Liberal', 'Labor', 'National', 'Greens']]],
  NZ: [[1890, ['Liberal', 'Conservative']], [1911, ['Liberal', 'Reform']], [1919, ['Reform', 'Liberal', 'Labour']], [1928, ['United', 'Reform', 'Labour']], [1931, ['United–Reform Coalition', 'Labour']], [1938, ['Labour', 'National']], [1954, ['Labour', 'National', 'Social Credit']], [1993, ['National', 'Labour', 'Alliance', 'NZ First']], [2002, ['Labour', 'National', 'NZ First', 'Greens']], [2023, ['Labour', 'National', 'Greens', 'ACT', 'NZ First']]],
  IE: [[1923, ['Cumann na nGaedheal', 'Republicans (Sinn Féin)', 'Labour', 'Farmers\' Party']], [1927, ['Cumann na nGaedheal', 'Fianna Fáil', 'Labour']], [1937, ['Fianna Fáil', 'Fine Gael', 'Labour']], [1948, ['Fianna Fáil', 'Fine Gael', 'Labour', 'Clann na Poblachta']], [1957, ['Fianna Fáil', 'Fine Gael', 'Labour']], [1987, ['Fianna Fáil', 'Fine Gael', 'Labour', 'Progressive Democrats']], [2011, ['Fianna Fáil', 'Fine Gael', 'Labour', 'Sinn Féin']], [2020, ['Fianna Fáil', 'Fine Gael', 'Sinn Féin', 'Labour', 'Greens']]],
  DE: [[1919, ['SPD', 'Zentrum', 'DDP', 'DNVP']], [1924, ['SPD', 'Zentrum', 'DNVP', 'KPD']], [1930, ['SPD', 'Zentrum', 'KPD', 'NSDAP']], [1949, ['CDU/CSU', 'SPD', 'FDP']], [1983, ['CDU/CSU', 'SPD', 'FDP', 'Greens']], [2005, ['CDU/CSU', 'SPD', 'FDP', 'Greens', 'Die Linke']], [2017, ['CDU/CSU', 'SPD', 'Greens', 'FDP', 'AfD']]],
  IT: [[1948, ['Democrazia Cristiana', 'Fronte Democratico Popolare', 'Unità Socialista']], [1953, ['Democrazia Cristiana', 'PCI', 'PSI', 'MSI']], [1992, ['Democrazia Cristiana', 'PDS', 'PSI', 'Lega Nord']], [1994, ['Forza Italia', 'PDS', 'Alleanza Nazionale', 'Lega Nord']], [1996, ['L\'Ulivo', 'Polo per le Libertà', 'Lega Nord']], [2001, ['L\'Ulivo', 'Casa delle Libertà']], [2006, ['L\'Unione', 'Casa delle Libertà']], [2008, ['Partito Democratico', 'Popolo della Libertà', 'Lega Nord']], [2013, ['Partito Democratico', 'Popolo della Libertà', 'Movimento 5 Stelle', 'Scelta Civica']], [2018, ['Partito Democratico', 'Forza Italia', 'Movimento 5 Stelle', 'Lega']], [2022, ['Partito Democratico', 'Fratelli d\'Italia', 'Movimento 5 Stelle', 'Lega']]],
  ES: [[1931, ['PSOE', 'Partido Republicano Radical', 'Acción Republicana', 'Agrarians and Catholics']], [1933, ['PSOE', 'CEDA', 'Partido Republicano Radical', 'Esquerra Republicana']], [1936, ['Frente Popular', 'CEDA and the right', 'The centre']], [1977, ['UCD', 'PSOE', 'PCE', 'Alianza Popular']], [1986, ['PSOE', 'Coalición Popular', 'CDS', 'Izquierda Unida']], [1989, ['PSOE', 'PP', 'CDS', 'Izquierda Unida']], [1993, ['PSOE', 'PP', 'Izquierda Unida']], [2015, ['PSOE', 'PP', 'Podemos', 'Ciudadanos']], [2019, ['PSOE', 'PP', 'Vox', 'Unidas Podemos', 'Ciudadanos']], [2023, ['PSOE', 'PP', 'Vox', 'Sumar']]],
  IN: [[1952, ['Congress', 'CPI', 'Socialists', 'Jana Sangh']], [1977, ['Janata Party', 'Congress', 'CPI(M)']], [1980, ['Congress (I)', 'Janata Party', 'Janata (Secular)']], [1984, ['Congress', 'BJP', 'Telugu Desam', 'CPI(M)']], [1989, ['Congress', 'Janata Dal', 'BJP', 'CPI(M)']], [1998, ['BJP', 'Congress', 'CPI(M)']], [2004, ['Congress', 'BJP', 'CPI(M)', 'BSP']], [2014, ['BJP', 'Congress', 'BSP']], [2024, ['BJP', 'Congress', 'Samajwadi Party']]],
  JP: [[1958, ['LDP', 'Japan Socialist Party', 'Japanese Communist Party']], [1967, ['LDP', 'Japan Socialist Party', 'Kōmeitō', 'Japanese Communist Party']], [1993, ['LDP', 'Japan Socialist Party', 'Japan New Party', 'Shinseitō']], [1996, ['LDP', 'New Frontier Party', 'Democratic Party', 'Japanese Communist Party']], [2000, ['LDP', 'Democratic Party', 'Kōmeitō', 'Japanese Communist Party']], [2012, ['LDP', 'Democratic Party', 'Japan Restoration Party', 'Kōmeitō']], [2014, ['LDP', 'Democratic Party', 'Japan Innovation Party', 'Kōmeitō']], [2017, ['LDP', 'Constitutional Democratic Party', 'Party of Hope', 'Kōmeitō']], [2021, ['LDP', 'Constitutional Democratic Party', 'Nippon Ishin', 'Kōmeitō']]],
};

/**
 * [year, winning party, who led the government after (or null), note (or null), { candidate per party }].
 * Approximation: where a year's government was formed by coalition or after a hung count, the
 * note says so; the "winner" is the party at the head of the government.
 */
const E = (y, win, who = null, note = null, cands = null) => ({ y, win, who, note, cands });
const ELECTIONS = {
  US: [
    E(1800, 'Democratic-Republican', 'Thomas Jefferson', 'A tie in the Electoral College with Aaron Burr went to the House, which chose Jefferson on the 36th ballot.'),
    E(1804, 'Democratic-Republican', 'Thomas Jefferson'), E(1808, 'Democratic-Republican', 'James Madison'), E(1812, 'Democratic-Republican', 'James Madison'),
    E(1816, 'Democratic-Republican', 'James Monroe'), E(1820, 'Democratic-Republican', 'James Monroe', 'Monroe ran all but unopposed: the Era of Good Feelings.'),
    { y: 1824, win: 'Adams', who: 'John Quincy Adams', note: 'Jackson won the most votes, but no one had a majority of electors; the House chose Adams.', opts: ['Jackson', 'Adams', 'Crawford', 'Clay'] },
    E(1828, 'Democratic', 'Andrew Jackson', null, { Democratic: 'Jackson', 'National Republican': 'J. Q. Adams' }),
    E(1832, 'Democratic', 'Andrew Jackson', null, { Democratic: 'Jackson', 'National Republican': 'Clay' }),
    E(1836, 'Democratic', 'Martin Van Buren', null, { Democratic: 'Van Buren', Whig: 'W. H. Harrison and others' }),
    E(1840, 'Whig', 'William Henry Harrison', '"Tippecanoe and Tyler Too": the Log Cabin campaign.', { Democratic: 'Van Buren', Whig: 'Harrison' }),
    E(1844, 'Democratic', 'James K. Polk', null, { Democratic: 'Polk', Whig: 'Clay' }),
    E(1848, 'Whig', 'Zachary Taylor', null, { Democratic: 'Cass', Whig: 'Taylor' }),
    E(1852, 'Democratic', 'Franklin Pierce', null, { Democratic: 'Pierce', Whig: 'Scott' }),
    E(1856, 'Democratic', 'James Buchanan', null, { Democratic: 'Buchanan', Republican: 'Frémont', 'American (Know Nothing)': 'Fillmore' }),
    E(1860, 'Republican', 'Abraham Lincoln', 'Lincoln carried no slave state. South Carolina left the Union in December.', { Republican: 'Lincoln', 'Northern Democratic': 'Douglas', 'Southern Democratic': 'Breckinridge', 'Constitutional Union': 'Bell' }),
    E(1864, 'National Union', 'Abraham Lincoln', 'Soldiers in the field voted by absentee ballot in many states.', { 'National Union': 'Lincoln', Democratic: 'McClellan' }),
    E(1868, 'Republican', 'Ulysses S. Grant', null, { Democratic: 'Seymour', Republican: 'Grant' }),
    E(1872, 'Republican', 'Ulysses S. Grant', null, { Democratic: 'Greeley', Republican: 'Grant' }),
    E(1876, 'Republican', 'Rutherford B. Hayes', 'Tilden won the popular vote; a commission gave the disputed states to Hayes, and Reconstruction ended with the deal.', { Democratic: 'Tilden', Republican: 'Hayes' }),
    E(1880, 'Republican', 'James A. Garfield', null, { Democratic: 'Hancock', Republican: 'Garfield' }),
    E(1884, 'Democratic', 'Grover Cleveland', null, { Democratic: 'Cleveland', Republican: 'Blaine' }),
    E(1888, 'Republican', 'Benjamin Harrison', 'Cleveland won the popular vote and lost the Electoral College.', { Democratic: 'Cleveland', Republican: 'B. Harrison' }),
    E(1892, 'Democratic', 'Grover Cleveland', null, { Democratic: 'Cleveland', Republican: 'B. Harrison', 'People\'s (Populist)': 'Weaver' }),
    E(1896, 'Republican', 'William McKinley', null, { Democratic: 'Bryan', Republican: 'McKinley' }),
    E(1900, 'Republican', 'William McKinley', null, { Democratic: 'Bryan', Republican: 'McKinley' }),
    E(1904, 'Republican', 'Theodore Roosevelt', null, { Democratic: 'Parker', Republican: 'T. Roosevelt' }),
    E(1908, 'Republican', 'William Howard Taft', null, { Democratic: 'Bryan', Republican: 'Taft' }),
    E(1912, 'Democratic', 'Woodrow Wilson', 'Roosevelt\'s Bull Moose split the Republicans.', { Democratic: 'Wilson', Republican: 'Taft', 'Progressive (Bull Moose)': 'T. Roosevelt', Socialist: 'Debs' }),
    E(1916, 'Democratic', 'Woodrow Wilson', '"He kept us out of war."', { Democratic: 'Wilson', Republican: 'Hughes', Socialist: 'Benson' }),
    E(1920, 'Republican', 'Warren G. Harding', 'The first presidential election since the Nineteenth Amendment.', { Democratic: 'Cox', Republican: 'Harding', Socialist: 'Debs (from prison)' }),
    E(1924, 'Republican', 'Calvin Coolidge', null, { Democratic: 'Davis', Republican: 'Coolidge', Progressive: 'La Follette' }),
    E(1928, 'Republican', 'Herbert Hoover', null, { Democratic: 'Al Smith', Republican: 'Hoover' }),
    E(1932, 'Democratic', 'Franklin D. Roosevelt', null, { Democratic: 'F. D. Roosevelt', Republican: 'Hoover' }),
    E(1936, 'Democratic', 'Franklin D. Roosevelt', null, { Democratic: 'F. D. Roosevelt', Republican: 'Landon' }),
    E(1940, 'Democratic', 'Franklin D. Roosevelt', 'A third term: no president had sought one before.', { Democratic: 'F. D. Roosevelt', Republican: 'Willkie' }),
    E(1944, 'Democratic', 'Franklin D. Roosevelt', null, { Democratic: 'F. D. Roosevelt', Republican: 'Dewey' }),
    E(1948, 'Democratic', 'Harry S. Truman', '"Dewey Defeats Truman," said the Chicago Tribune. It was wrong.', { Democratic: 'Truman', Republican: 'Dewey', 'States\' Rights (Dixiecrat)': 'Thurmond', Progressive: 'Wallace' }),
    E(1952, 'Republican', 'Dwight D. Eisenhower', null, { Democratic: 'Stevenson', Republican: 'Eisenhower' }),
    E(1956, 'Republican', 'Dwight D. Eisenhower', null, { Democratic: 'Stevenson', Republican: 'Eisenhower' }),
    E(1960, 'Democratic', 'John F. Kennedy', null, { Democratic: 'Kennedy', Republican: 'Nixon' }),
    E(1964, 'Democratic', 'Lyndon B. Johnson', null, { Democratic: 'Johnson', Republican: 'Goldwater' }),
    E(1968, 'Republican', 'Richard Nixon', null, { Democratic: 'Humphrey', Republican: 'Nixon', 'American Independent': 'Wallace' }),
    E(1972, 'Republican', 'Richard Nixon', null, { Democratic: 'McGovern', Republican: 'Nixon' }),
    E(1976, 'Democratic', 'Jimmy Carter', null, { Democratic: 'Carter', Republican: 'Ford' }),
    E(1980, 'Republican', 'Ronald Reagan', null, { Democratic: 'Carter', Republican: 'Reagan' }),
    E(1984, 'Republican', 'Ronald Reagan', null, { Democratic: 'Mondale', Republican: 'Reagan' }),
    E(1988, 'Republican', 'George H. W. Bush', null, { Democratic: 'Dukakis', Republican: 'Bush' }),
    E(1992, 'Democratic', 'Bill Clinton', null, { Democratic: 'Clinton', Republican: 'Bush', 'Independent (Perot)': 'Perot' }),
    E(1996, 'Democratic', 'Bill Clinton', null, { Democratic: 'Clinton', Republican: 'Dole', Reform: 'Perot' }),
    E(2000, 'Republican', 'George W. Bush', 'Gore won the popular vote; Florida was decided by 537 votes and the Supreme Court (Bush v. Gore).', { Democratic: 'Gore', Republican: 'Bush', Green: 'Nader' }),
    E(2004, 'Republican', 'George W. Bush', null, { Democratic: 'Kerry', Republican: 'Bush' }),
    E(2008, 'Democratic', 'Barack Obama', null, { Democratic: 'Obama', Republican: 'McCain' }),
    E(2012, 'Democratic', 'Barack Obama', null, { Democratic: 'Obama', Republican: 'Romney' }),
    E(2016, 'Republican', 'Donald Trump', 'Clinton won the popular vote and lost the Electoral College.', { Democratic: 'H. Clinton', Republican: 'Trump' }),
    E(2020, 'Democratic', 'Joe Biden', 'A pandemic year: nearly half the country voted by mail.', { Democratic: 'Biden', Republican: 'Trump' }),
    E(2024, 'Republican', 'Donald Trump', null, { Democratic: 'Harris', Republican: 'Trump' }),
  ],
  GB: [
    E(1832, 'Whig', 'Earl Grey', 'The first election under the Reform Act.'), E(1835, 'Whig', 'Lord Melbourne', 'Peel\'s Conservatives gained, but Melbourne\'s Whigs came back to office.'),
    E(1837, 'Whig', 'Lord Melbourne'), E(1841, 'Conservative', 'Sir Robert Peel'),
    E(1847, 'Whig', 'Lord John Russell', 'The Conservatives, split over the Corn Laws, could not govern; Russell\'s Whigs stayed in.'),
    E(1852, 'Conservative', 'Lord Derby', 'Derby\'s minority government fell in December to Aberdeen\'s coalition of Whigs and Peelites.'),
    E(1857, 'Whig', 'Lord Palmerston'), E(1859, 'Liberal', 'Lord Palmerston', 'Whigs, Peelites and Radicals met at Willis\'s Rooms and became the Liberal Party.'),
    E(1865, 'Liberal', 'Lord Palmerston'), E(1868, 'Liberal', 'William Gladstone', 'The first election under the Second Reform Act.'),
    E(1874, 'Conservative', 'Benjamin Disraeli', 'The first general election by secret ballot.'), E(1880, 'Liberal', 'William Gladstone'),
    E(1885, 'Liberal', 'William Gladstone', 'A hung parliament, with the Irish Parliamentary Party holding the balance.'),
    E(1886, 'Conservative', 'Lord Salisbury', 'Irish Home Rule split the Liberals; the Liberal Unionists sided with Salisbury.'),
    E(1892, 'Liberal', 'William Gladstone', 'A minority Liberal government with Irish support.'), E(1895, 'Conservative', 'Lord Salisbury'),
    E(1900, 'Conservative', 'Lord Salisbury', 'The "khaki election", during the Boer War.'), E(1906, 'Liberal', 'Sir Henry Campbell-Bannerman', 'A Liberal landslide; 29 Labour MPs.'),
    E(1910, 'Liberal', 'H. H. Asquith', 'Two elections, January and December, over the People\'s Budget and the Lords: hung both times.'),
    E(1918, 'Conservative', 'David Lloyd George', 'The "coupon election": the Conservatives won most seats, but Lloyd George\'s coalition went on.'),
    E(1922, 'Conservative', 'Bonar Law'), E(1923, 'Labour', 'Ramsay MacDonald', 'The Conservatives won most seats, but Labour formed its first government.'),
    E(1924, 'Conservative', 'Stanley Baldwin'), E(1929, 'Labour', 'Ramsay MacDonald', 'The "flapper election": the first with women voting on the same terms as men.'),
    E(1931, 'Conservative', 'Ramsay MacDonald', 'The National Government, Conservative in all but its leader, won a landslide.'), E(1935, 'Conservative', 'Stanley Baldwin', 'The National Government returned.'),
    E(1945, 'Labour', 'Clement Attlee', 'A Labour landslide; Churchill was out.'), E(1950, 'Labour', 'Clement Attlee'), E(1951, 'Conservative', 'Winston Churchill'),
    E(1955, 'Conservative', 'Anthony Eden'), E(1959, 'Conservative', 'Harold Macmillan'), E(1964, 'Labour', 'Harold Wilson'), E(1966, 'Labour', 'Harold Wilson'),
    E(1970, 'Conservative', 'Edward Heath'), E(1974, 'Labour', 'Harold Wilson', 'Two elections, February (hung) and October.'),
    E(1979, 'Conservative', 'Margaret Thatcher'), E(1983, 'Conservative', 'Margaret Thatcher'), E(1987, 'Conservative', 'Margaret Thatcher'),
    E(1992, 'Conservative', 'John Major'), E(1997, 'Labour', 'Tony Blair', 'A Labour landslide.'), E(2001, 'Labour', 'Tony Blair'), E(2005, 'Labour', 'Tony Blair'),
    E(2010, 'Conservative', 'David Cameron', 'A hung parliament and a coalition with the Liberal Democrats.'), E(2015, 'Conservative', 'David Cameron'),
    E(2017, 'Conservative', 'Theresa May', 'A hung parliament; the DUP propped up the government.'), E(2019, 'Conservative', 'Boris Johnson', '"Get Brexit Done."'),
    E(2024, 'Labour', 'Keir Starmer'),
  ],
  CA: [
    E(1867, 'Conservative', 'Sir John A. Macdonald'), E(1872, 'Conservative', 'Sir John A. Macdonald'), E(1874, 'Liberal', 'Alexander Mackenzie', 'After the Pacific Scandal.'),
    E(1878, 'Conservative', 'Sir John A. Macdonald'), E(1882, 'Conservative', 'Sir John A. Macdonald'), E(1887, 'Conservative', 'Sir John A. Macdonald'), E(1891, 'Conservative', 'Sir John A. Macdonald'),
    E(1896, 'Liberal', 'Wilfrid Laurier'), E(1900, 'Liberal', 'Wilfrid Laurier'), E(1904, 'Liberal', 'Wilfrid Laurier'), E(1908, 'Liberal', 'Wilfrid Laurier'),
    E(1911, 'Conservative', 'Robert Borden', 'Fought over reciprocity with the United States.'), E(1917, 'Unionist', 'Robert Borden', 'The conscription election: soldiers\' wives, mothers and sisters voted.'),
    E(1921, 'Liberal', 'W. L. Mackenzie King'), E(1925, 'Liberal', 'W. L. Mackenzie King', 'Meighen\'s Conservatives won most seats, but King held on with the Progressives.'),
    E(1926, 'Liberal', 'W. L. Mackenzie King', 'After the King–Byng affair.'), E(1930, 'Conservative', 'R. B. Bennett'), E(1935, 'Liberal', 'W. L. Mackenzie King'),
    E(1940, 'Liberal', 'W. L. Mackenzie King'), E(1945, 'Liberal', 'W. L. Mackenzie King'), E(1949, 'Liberal', 'Louis St. Laurent'), E(1953, 'Liberal', 'Louis St. Laurent'),
    E(1957, 'Progressive Conservative', 'John Diefenbaker', 'A minority government.'), E(1958, 'Progressive Conservative', 'John Diefenbaker', 'The biggest majority yet.'),
    E(1962, 'Progressive Conservative', 'John Diefenbaker', 'A minority government.'), E(1963, 'Liberal', 'Lester B. Pearson'), E(1965, 'Liberal', 'Lester B. Pearson'),
    E(1968, 'Liberal', 'Pierre Trudeau', 'Trudeaumania.'), E(1972, 'Liberal', 'Pierre Trudeau', 'A minority government.'), E(1974, 'Liberal', 'Pierre Trudeau'),
    E(1979, 'Progressive Conservative', 'Joe Clark', 'A minority government.'), E(1980, 'Liberal', 'Pierre Trudeau'), E(1984, 'Progressive Conservative', 'Brian Mulroney'),
    E(1988, 'Progressive Conservative', 'Brian Mulroney', 'The free-trade election.'), E(1993, 'Liberal', 'Jean Chrétien', 'The Progressive Conservatives were cut to two seats.'),
    E(1997, 'Liberal', 'Jean Chrétien'), E(2000, 'Liberal', 'Jean Chrétien'), E(2004, 'Liberal', 'Paul Martin', 'A minority government.'),
    E(2006, 'Conservative', 'Stephen Harper', 'A minority government.'), E(2008, 'Conservative', 'Stephen Harper', 'A minority government.'), E(2011, 'Conservative', 'Stephen Harper'),
    E(2015, 'Liberal', 'Justin Trudeau'), E(2019, 'Liberal', 'Justin Trudeau', 'A minority government.'), E(2021, 'Liberal', 'Justin Trudeau', 'A minority government.'),
    E(2025, 'Liberal', 'Mark Carney'),
  ],
  AU: [
    E(1901, 'Protectionist', 'Edmund Barton', 'The first federal election.'), E(1903, 'Protectionist', 'Alfred Deakin', 'Three elevens: no party had a majority.'),
    E(1906, 'Protectionist', 'Alfred Deakin', 'Deakin governed with Labour\'s support.'), E(1910, 'Labour', 'Andrew Fisher', 'The first majority Labour government anywhere.'),
    E(1913, 'Commonwealth Liberal', 'Joseph Cook', 'A majority of one in the House.'), E(1914, 'Labor', 'Andrew Fisher'), E(1917, 'Nationalist', 'Billy Hughes', 'After Labor split over conscription.'),
    E(1919, 'Nationalist', 'Billy Hughes'), E(1922, 'Nationalist', 'Stanley Bruce', 'In coalition with the Country Party.'), E(1925, 'Nationalist', 'Stanley Bruce', 'The first federal election with compulsory voting.'),
    E(1928, 'Nationalist', 'Stanley Bruce'), E(1929, 'Labor', 'James Scullin', 'Bruce lost his own seat.'), E(1931, 'United Australia', 'Joseph Lyons'),
    E(1934, 'United Australia', 'Joseph Lyons'), E(1937, 'United Australia', 'Joseph Lyons'), E(1940, 'United Australia', 'Robert Menzies', 'A hung parliament; two independents held the balance.'),
    E(1943, 'Labor', 'John Curtin'), E(1946, 'Labor', 'Ben Chifley'), E(1949, 'Liberal', 'Robert Menzies'), E(1951, 'Liberal', 'Robert Menzies'), E(1954, 'Liberal', 'Robert Menzies'),
    E(1955, 'Liberal', 'Robert Menzies'), E(1958, 'Liberal', 'Robert Menzies'), E(1961, 'Liberal', 'Robert Menzies', 'Won by a single seat.'), E(1963, 'Liberal', 'Robert Menzies'),
    E(1966, 'Liberal', 'Harold Holt'), E(1969, 'Liberal', 'John Gorton'), E(1972, 'Labor', 'Gough Whitlam', '"It\'s Time."'), E(1974, 'Labor', 'Gough Whitlam'),
    E(1975, 'Liberal', 'Malcolm Fraser', 'After the Governor-General dismissed Whitlam.'), E(1977, 'Liberal', 'Malcolm Fraser'), E(1980, 'Liberal', 'Malcolm Fraser'),
    E(1983, 'Labor', 'Bob Hawke'), E(1984, 'Labor', 'Bob Hawke'), E(1987, 'Labor', 'Bob Hawke'), E(1990, 'Labor', 'Bob Hawke'), E(1993, 'Labor', 'Paul Keating', '"The sweetest victory of all."'),
    E(1996, 'Liberal', 'John Howard'), E(1998, 'Liberal', 'John Howard'), E(2001, 'Liberal', 'John Howard'), E(2004, 'Liberal', 'John Howard'),
    E(2007, 'Labor', 'Kevin Rudd'), E(2010, 'Labor', 'Julia Gillard', 'A hung parliament.'), E(2013, 'Liberal', 'Tony Abbott'), E(2016, 'Liberal', 'Malcolm Turnbull'),
    E(2019, 'Liberal', 'Scott Morrison'), E(2022, 'Labor', 'Anthony Albanese'), E(2025, 'Labor', 'Anthony Albanese'),
  ],
  NZ: [
    E(1890, 'Liberal', 'John Ballance'), E(1893, 'Liberal', 'Richard Seddon', 'The first national election anywhere in which women voted.'), E(1896, 'Liberal', 'Richard Seddon'),
    E(1899, 'Liberal', 'Richard Seddon'), E(1902, 'Liberal', 'Richard Seddon'), E(1905, 'Liberal', 'Richard Seddon'), E(1908, 'Liberal', 'Joseph Ward'),
    E(1911, 'Reform', 'William Massey', 'A hung result; Massey took office in 1912.'), E(1914, 'Reform', 'William Massey'), E(1919, 'Reform', 'William Massey'), E(1922, 'Reform', 'William Massey'),
    E(1925, 'Reform', 'Gordon Coates'), E(1928, 'United', 'Joseph Ward'), E(1931, 'United–Reform Coalition', 'George Forbes'),
    { y: 1935, win: 'Labour', who: 'Michael Joseph Savage', note: 'The first Labour government.', opts: ['Labour', 'United–Reform Coalition'] },
    E(1938, 'Labour', 'Michael Joseph Savage'), E(1943, 'Labour', 'Peter Fraser'), E(1946, 'Labour', 'Peter Fraser'), E(1949, 'National', 'Sidney Holland'), E(1951, 'National', 'Sidney Holland'),
    E(1954, 'National', 'Sidney Holland'), E(1957, 'Labour', 'Walter Nash'), E(1960, 'National', 'Keith Holyoake'), E(1963, 'National', 'Keith Holyoake'), E(1966, 'National', 'Keith Holyoake'),
    E(1969, 'National', 'Keith Holyoake'), E(1972, 'Labour', 'Norman Kirk'), E(1975, 'National', 'Robert Muldoon'), E(1978, 'National', 'Robert Muldoon'), E(1981, 'National', 'Robert Muldoon'),
    E(1984, 'Labour', 'David Lange'), E(1987, 'Labour', 'David Lange'), E(1990, 'National', 'Jim Bolger'), E(1993, 'National', 'Jim Bolger'),
    E(1996, 'National', 'Jim Bolger', 'The first election under MMP: National governed with NZ First.'), E(1999, 'Labour', 'Helen Clark'), E(2002, 'Labour', 'Helen Clark'), E(2005, 'Labour', 'Helen Clark'),
    E(2008, 'National', 'John Key'), E(2011, 'National', 'John Key'), E(2014, 'National', 'John Key'), E(2017, 'Labour', 'Jacinda Ardern', 'National won most seats; NZ First chose Labour.'),
    E(2020, 'Labour', 'Jacinda Ardern', 'An outright majority, the first under MMP.'), E(2023, 'National', 'Christopher Luxon'),
  ],
  IE: [
    E(1923, 'Cumann na nGaedheal', 'W. T. Cosgrave', 'Anti-Treaty Republicans won 44 seats and would not take them.'), E(1927, 'Cumann na nGaedheal', 'W. T. Cosgrave', 'Two elections, June and September; Fianna Fáil entered the Dáil.'),
    E(1932, 'Fianna Fáil', 'Éamon de Valera'), E(1933, 'Fianna Fáil', 'Éamon de Valera'), E(1937, 'Fianna Fáil', 'Éamon de Valera', 'Held with the plebiscite on the new Constitution.'),
    E(1938, 'Fianna Fáil', 'Éamon de Valera'), E(1943, 'Fianna Fáil', 'Éamon de Valera'), E(1944, 'Fianna Fáil', 'Éamon de Valera'),
    E(1948, 'Fine Gael', 'John A. Costello', 'Fianna Fáil won most seats; the first inter-party government took over.'), E(1951, 'Fianna Fáil', 'Éamon de Valera'),
    E(1954, 'Fine Gael', 'John A. Costello', 'The second inter-party government.'), E(1957, 'Fianna Fáil', 'Éamon de Valera'), E(1961, 'Fianna Fáil', 'Seán Lemass'), E(1965, 'Fianna Fáil', 'Seán Lemass'),
    E(1969, 'Fianna Fáil', 'Jack Lynch'), E(1973, 'Fine Gael', 'Liam Cosgrave', 'A Fine Gael–Labour coalition.'), E(1977, 'Fianna Fáil', 'Jack Lynch'), E(1981, 'Fine Gael', 'Garret FitzGerald', 'A Fine Gael–Labour coalition.'),
    E(1982, 'Fine Gael', 'Garret FitzGerald', 'Two elections: Charles Haughey in February, FitzGerald\'s coalition from November.'), E(1987, 'Fianna Fáil', 'Charles Haughey'), E(1989, 'Fianna Fáil', 'Charles Haughey', 'Coalition with the Progressive Democrats.'),
    E(1992, 'Fianna Fáil', 'Albert Reynolds', 'A Fianna Fáil–Labour coalition.'), E(1997, 'Fianna Fáil', 'Bertie Ahern'), E(2002, 'Fianna Fáil', 'Bertie Ahern'), E(2007, 'Fianna Fáil', 'Bertie Ahern'),
    E(2011, 'Fine Gael', 'Enda Kenny', 'After the bailout: Fianna Fáil fell from 77 seats to 20.'), E(2016, 'Fine Gael', 'Enda Kenny', 'A minority government.'),
    E(2020, 'Fianna Fáil', 'Micheál Martin', 'Sinn Féin topped the first-preference vote; Fianna Fáil, Fine Gael and the Greens formed a coalition.'), E(2024, 'Fianna Fáil', 'Micheál Martin'),
  ],
  DE: [
    E(1919, 'SPD', null, 'The National Assembly: the SPD was the largest party, and the Weimar Coalition governed.'), E(1920, 'SPD', null, 'The SPD stayed the largest party, but the Weimar Coalition lost its majority.'),
    E(1924, 'SPD', null, 'Two elections, May and December: the SPD stayed the largest party.'), E(1928, 'SPD', 'Hermann Müller', 'A grand coalition under Müller.'),
    E(1930, 'SPD', 'Heinrich Brüning', 'The SPD stayed largest, but the Nazis rose from 12 seats to 107; Brüning governed by emergency decree.'),
    E(1932, 'NSDAP', null, 'Two elections, July and November: the Nazis were the largest party. In January Hindenburg made Hitler Chancellor.'),
    E(1949, 'CDU/CSU', 'Konrad Adenauer'), E(1953, 'CDU/CSU', 'Konrad Adenauer'), E(1957, 'CDU/CSU', 'Konrad Adenauer', 'The only outright majority in the Bundestag\'s history.'), E(1961, 'CDU/CSU', 'Konrad Adenauer'),
    E(1965, 'CDU/CSU', 'Ludwig Erhard'), E(1969, 'SPD', 'Willy Brandt', 'The CDU/CSU won most seats, but the SPD and FDP formed a government.'), E(1972, 'SPD', 'Willy Brandt'),
    E(1976, 'SPD', 'Helmut Schmidt', 'The SPD–FDP coalition held on.'), E(1980, 'SPD', 'Helmut Schmidt'), E(1983, 'CDU/CSU', 'Helmut Kohl', 'The Greens entered the Bundestag.'),
    E(1987, 'CDU/CSU', 'Helmut Kohl'), E(1990, 'CDU/CSU', 'Helmut Kohl', 'The first all-German election since 1932.'), E(1994, 'CDU/CSU', 'Helmut Kohl'),
    E(1998, 'SPD', 'Gerhard Schröder', 'A red–green coalition with the Greens.'), E(2002, 'SPD', 'Gerhard Schröder'), E(2005, 'CDU/CSU', 'Angela Merkel', 'A grand coalition.'),
    E(2009, 'CDU/CSU', 'Angela Merkel'), E(2013, 'CDU/CSU', 'Angela Merkel'), E(2017, 'CDU/CSU', 'Angela Merkel', 'The AfD entered the Bundestag.'),
    E(2021, 'SPD', 'Olaf Scholz', 'A "traffic light" coalition with the Greens and FDP.'), E(2025, 'CDU/CSU', 'Friedrich Merz'),
  ],
  FR: [
    { y: 1965, win: 'UNR (de Gaulle)', who: 'Charles de Gaulle', note: 'The first direct presidential election since 1848: de Gaulle beat Mitterrand in the second round.', opts: ['UNR (de Gaulle)', 'The left (Mitterrand)', 'The centre (Lecanuet)'] },
    { y: 1969, win: 'UDR (Pompidou)', who: 'Georges Pompidou', opts: ['UDR (Pompidou)', 'The centre (Poher)', 'PCF (Duclos)'] },
    { y: 1974, win: 'RI (Giscard d\'Estaing)', who: 'Valéry Giscard d\'Estaing', note: '50.8 per cent in the second round.', opts: ['RI (Giscard d\'Estaing)', 'PS (Mitterrand)', 'UDR (Chaban-Delmas)'] },
    { y: 1981, win: 'PS (Mitterrand)', who: 'François Mitterrand', note: 'The left\'s first president of the Fifth Republic.', opts: ['PS (Mitterrand)', 'UDF (Giscard d\'Estaing)', 'RPR (Chirac)', 'PCF (Marchais)'] },
    { y: 1988, win: 'PS (Mitterrand)', who: 'François Mitterrand', opts: ['PS (Mitterrand)', 'RPR (Chirac)', 'UDF (Barre)', 'FN (Le Pen)'] },
    { y: 1995, win: 'RPR (Chirac)', who: 'Jacques Chirac', opts: ['RPR (Chirac)', 'PS (Jospin)', 'Balladur', 'FN (Le Pen)'] },
    { y: 2002, win: 'RPR (Chirac)', who: 'Jacques Chirac', note: 'Le Pen beat Jospin into the second round; Chirac won it with 82 per cent.', opts: ['RPR (Chirac)', 'PS (Jospin)', 'FN (Le Pen)'] },
    { y: 2007, win: 'UMP (Sarkozy)', who: 'Nicolas Sarkozy', opts: ['UMP (Sarkozy)', 'PS (Royal)', 'UDF (Bayrou)', 'FN (Le Pen)'] },
    { y: 2012, win: 'PS (Hollande)', who: 'François Hollande', opts: ['PS (Hollande)', 'UMP (Sarkozy)', 'FN (Marine Le Pen)', 'Front de gauche (Mélenchon)'] },
    { y: 2017, win: 'En Marche! (Macron)', who: 'Emmanuel Macron', note: 'Neither old party reached the second round.', opts: ['En Marche! (Macron)', 'FN (Marine Le Pen)', 'LR (Fillon)', 'LFI (Mélenchon)'] },
    { y: 2022, win: 'LREM (Macron)', who: 'Emmanuel Macron', opts: ['LREM (Macron)', 'RN (Marine Le Pen)', 'LFI (Mélenchon)', 'LR (Pécresse)'] },
  ],
  IT: [
    E(1948, 'Democrazia Cristiana', 'Alcide De Gasperi', 'The Cold War election: the Christian Democrats beat the Communist–Socialist front.'),
    ...[1953, 1958, 1963, 1968, 1972, 1976, 1979, 1983, 1987, 1992].map((y) => E(y, 'Democrazia Cristiana', null, y === 1976 ? 'The Communists came within four points of the DC.' : 'The Christian Democrats were the largest party again; prime ministers came and went.')),
    E(1994, 'Forza Italia', 'Silvio Berlusconi', 'After the Tangentopoli scandals swept the old parties away.'), E(1996, 'L\'Ulivo', 'Romano Prodi'), E(2001, 'Casa delle Libertà', 'Silvio Berlusconi'),
    E(2006, 'L\'Unione', 'Romano Prodi'), E(2008, 'Popolo della Libertà', 'Silvio Berlusconi'),
    E(2013, 'Partito Democratico', 'Enrico Letta', 'A three-way split; the Five Star Movement was the largest single party.'), E(2018, 'Movimento 5 Stelle', 'Giuseppe Conte', 'The Five Star Movement governed with the Lega.'),
    E(2022, 'Fratelli d\'Italia', 'Giorgia Meloni'),
  ],
  ES: [
    E(1931, 'PSOE', null, 'The Republican–Socialist coalition swept the Constituent Cortes; the PSOE was the largest party.'),
    E(1933, 'CEDA', null, 'Women voted for the first time. CEDA was the largest party; Lerroux\'s Radicals governed.'),
    E(1936, 'Frente Popular', null, 'The Popular Front won. Five months later the generals rose.'),
    E(1977, 'UCD', 'Adolfo Suárez', 'The first free election since 1936.'), E(1979, 'UCD', 'Adolfo Suárez'), { y: 1982, win: 'PSOE', who: 'Felipe González', note: 'A Socialist landslide.', opts: ['PSOE', 'Alianza Popular', 'UCD', 'PCE'] },
    E(1986, 'PSOE', 'Felipe González'), E(1989, 'PSOE', 'Felipe González'), E(1993, 'PSOE', 'Felipe González'), E(1996, 'PP', 'José María Aznar'), E(2000, 'PP', 'José María Aznar'),
    E(2004, 'PSOE', 'José Luis Rodríguez Zapatero', 'Three days after the Madrid train bombings.'), E(2008, 'PSOE', 'José Luis Rodríguez Zapatero'), E(2011, 'PP', 'Mariano Rajoy'),
    E(2015, 'PP', 'Mariano Rajoy', 'The PP was largest, but no one could form a government.'), E(2016, 'PP', 'Mariano Rajoy'),
    E(2019, 'PSOE', 'Pedro Sánchez', 'Two elections, April and November.'), E(2023, 'PSOE', 'Pedro Sánchez', 'The PP won most seats, but Sánchez kept power.'),
  ],
  IN: [
    E(1952, 'Congress', 'Jawaharlal Nehru', 'The first general election: 173 million voters, most of them unable to read, voting by party symbol.'), E(1957, 'Congress', 'Jawaharlal Nehru'), E(1962, 'Congress', 'Jawaharlal Nehru'),
    E(1967, 'Congress', 'Indira Gandhi', 'Congress lost ground in eight states.'), E(1971, 'Congress', 'Indira Gandhi', '"Garibi hatao": remove poverty.'),
    E(1977, 'Janata Party', 'Morarji Desai', 'After the Emergency: Congress out for the first time, Indira Gandhi lost her own seat.'), E(1980, 'Congress (I)', 'Indira Gandhi'),
    E(1984, 'Congress', 'Rajiv Gandhi', 'Weeks after Indira Gandhi\'s assassination: the biggest majority in the Lok Sabha\'s history.'),
    E(1989, 'Janata Dal', 'V. P. Singh', 'Congress won most seats; the National Front governed.'), E(1991, 'Congress', 'P. V. Narasimha Rao', 'Rajiv Gandhi was assassinated during the campaign.'),
    { y: 1996, win: 'Janata Dal', who: 'H. D. Deve Gowda', note: 'The BJP was largest, but Vajpayee\'s government lasted thirteen days; the United Front took over.', opts: ['Congress', 'BJP', 'Janata Dal', 'CPI(M)'] },
    E(1998, 'BJP', 'Atal Bihari Vajpayee'), E(1999, 'BJP', 'Atal Bihari Vajpayee'), E(2004, 'Congress', 'Manmohan Singh', 'The first election on electronic voting machines everywhere.'),
    E(2009, 'Congress', 'Manmohan Singh'), E(2014, 'BJP', 'Narendra Modi'), E(2019, 'BJP', 'Narendra Modi'), E(2024, 'BJP', 'Narendra Modi', 'The BJP lost its own majority and governed with its NDA allies.'),
  ],
  JP: [
    E(1958, 'LDP', 'Nobusuke Kishi'), E(1960, 'LDP', 'Hayato Ikeda'), E(1963, 'LDP', 'Hayato Ikeda'), E(1967, 'LDP', 'Eisaku Satō'), E(1969, 'LDP', 'Eisaku Satō'),
    E(1972, 'LDP', 'Kakuei Tanaka'), E(1976, 'LDP', null, 'After the Lockheed scandal the LDP lost its majority and kept power with independents.'), E(1979, 'LDP', 'Masayoshi Ōhira'),
    E(1980, 'LDP', 'Zenkō Suzuki', 'Ōhira died during the campaign; the sympathy vote gave the LDP a big win.'), E(1983, 'LDP', 'Yasuhiro Nakasone'), E(1986, 'LDP', 'Yasuhiro Nakasone'),
    E(1990, 'LDP', 'Toshiki Kaifu'), E(1993, 'Japan New Party', 'Morihiro Hosokawa', 'The LDP was largest but out of power for the first time since 1955: an eight-party coalition.'),
    E(1996, 'LDP', 'Ryūtarō Hashimoto'), E(2000, 'LDP', 'Yoshirō Mori'), E(2003, 'LDP', 'Jun\'ichirō Koizumi'), E(2005, 'LDP', 'Jun\'ichirō Koizumi', 'The postal privatisation election.'),
    E(2009, 'Democratic Party', 'Yukio Hatoyama', 'The LDP lost power.'), E(2012, 'LDP', 'Shinzō Abe'), E(2014, 'LDP', 'Shinzō Abe'), E(2017, 'LDP', 'Shinzō Abe'), E(2021, 'LDP', 'Fumio Kishida'),
    E(2024, 'LDP', 'Shigeru Ishiba', 'The LDP and Kōmeitō lost their majority.'),
  ],
};

/** What the contest is called, and what the winner becomes. */
const KIND = {
  US: ['presidential election', 'President'], FR: ['presidential election', 'President'], DE: ['federal election', 'Chancellor'],
  IN: ['Lok Sabha election', 'Prime Minister'], IE: ['general election', 'Taoiseach'], ES: ['general election', 'Prime Minister'],
  CA: ['federal election', 'Prime Minister'], AU: ['federal election', 'Prime Minister'],
};
export const contestName = (cc, y) => (cc === 'DE' && y < 1949 ? 'Reichstag election' : (KIND[cc] ?? ['general election'])[0]);
export const leaderTitle = (cc, y) => (cc === 'IE' && y < 1938 ? 'President of the Executive Council' : cc === 'DE' && y < 1949 ? 'Chancellor' : (KIND[cc] ?? [null, 'Prime Minister'])[1]);

export const COVERED = Object.keys(ELECTIONS);
/** The ballot's main parties in this country in this year. */
export function partiesFor(cc, y) {
  let out = null;
  for (const [from, list] of ERAS[cc] ?? []) if (y >= from) out = list;
  return out;
}
/** History's election in this country this year, with its ballot (or null). */
export function electionIn(cc, y) {
  const e = (ELECTIONS[cc] ?? []).find((x) => x.y === y);
  if (!e) return null;
  return { cc, ...e, opts: e.opts ?? partiesFor(cc, y) ?? [] };
}
/** Whether this country's real elections are told in this year's span (the generic ballot stands down). */
export function coversYear(cc, y) {
  const list = ELECTIONS[cc];
  if (!list) return false;
  // Inside the span of the data, with a gap of no more than a decade (the Reich, wartime Spain).
  const prev = [...list].reverse().find((e) => e.y <= y);
  const next = list.find((e) => e.y >= y);
  return Boolean(prev && (next ? next.y - prev.y <= 10 : y - prev.y <= 5));
}
/** Every election in the tables (for tests and the audit). */
export const allElections = () => Object.entries(ELECTIONS).flatMap(([cc, list]) => list.map((e) => electionIn(cc, e.y)));

/* ------------------------------------------------------------------ */
/* Compulsory voting                                                   */
/* ------------------------------------------------------------------ */
/**
 * [from, until, fine in today's US dollars (0: a mark, not a fine), what happens].
 * Approximation: fines are the usual first-offence sums, converted; enforcement varied.
 */
const COMPULSORY = {
  AU: [[1925, 9999, 14, 'The Australian Electoral Commission fines you for not voting (since the Act of 1924).']],
  BE: [[1894, 9999, 50, 'Voting has been compulsory in Belgium since 1893: a fine from the police court.']],
  NL: [[1918, 1970, 10, 'Attendance at the polls is compulsory in the Netherlands (1917 to 1970): a small fine.']],
  LU: [[1919, 9999, 100, 'Voting is compulsory in Luxembourg: a fine.']],
  AR: [[1912, 9999, 30, 'The Sáenz Peña Law of 1912 makes voting compulsory: a fine, and trouble with officialdom until it\'s paid.']],
  BR: [[1932, 9999, 5, 'Voting is compulsory in Brazil: a small fine, and no passport or public job until you justify your absence.']],
  IT: [[1946, 1993, 0, 'Voting is a civic duty in Italy: "did not vote" can be stamped on your certificate of good conduct.']],
  CL: [[1925, 2012, 40, 'Voting is compulsory for the registered in Chile: a fine.'], [2022, 9999, 40, 'Voting is compulsory again in Chile: a fine.']],
  SG: [[1959, 9999, 0, 'Voting is compulsory in Singapore: miss it and you are struck off the register until you pay to be restored.']],
};
export function compulsoryVoting(cc, y) {
  const r = (COMPULSORY[cc] ?? []).find(([from, until]) => y >= from && y < until);
  return r ? { fine: r[2], text: r[3] } : null;
}

/* ------------------------------------------------------------------ */
/* At the polling station                                              */
/* ------------------------------------------------------------------ */
/** How you cast the vote, for the country and year. `secret` is whether the ballot was secret yet. */
export function pollingText(cc, y, secret) {
  if (!secret) {
    if (cc === 'US') return 'There is no official ballot: each party prints its own ticket, in its own colour, and the party men at the polls watch which one you drop in the box.';
    if (cc === 'GB' || cc === 'IE') return 'Voting is open: you call out your choice to the poll clerk at the hustings, in front of the crowd and your landlord\'s agent, and it is printed in the poll book for anyone to read.';
    return 'Voting is open: you give your vote aloud before the officials, and everyone knows how you voted.';
  }
  if (cc === 'US') {
    if (y < 1900) return 'The state prints the ballot now, with every candidate on it, and you mark it alone in a booth.';
    // Approximation: lever machines spread from the 1890s and were the commonest way to vote by the 1930s–60s.
    if (y < 1966) return 'Behind the curtain of the voting machine you pull the little levers, then the big handle that records your vote and opens the curtain.';
    if (y < 2002) return 'A punch-card ballot, or the old lever machine, depending on the county.';
    return 'A paper ballot: fill in the ovals and feed it into the scanner (since the Help America Vote Act of 2002).';
  }
  if (cc === 'IN') return y >= 2004 ? 'An electronic voting machine: press the button beside your party\'s symbol, and the polling officer inks your finger.' : 'A paper ballot with the parties\' symbols on it: stamp your choice, and the polling officer marks your finger with indelible ink.';
  if (cc === 'AU') return y >= 1919 ? 'Number every square on the ballot paper in order of preference.' : 'A pencil, a booth and a ballot paper.';
  if (cc === 'IE') return 'Number the candidates in order of preference: the single transferable vote.';
  if (cc === 'FR') return 'Take a paper for each candidate, step into the isoloir, slip your choice into an envelope and drop it in the transparent urn: "A voté!"';
  if (cc === 'DE') return y >= 1953 ? 'Two crosses: the first vote for your constituency\'s member, the second for a party\'s list.' : 'A cross beside the party on a long list.';
  if (cc === 'JP') return 'Write the candidate\'s name by hand on the blank ballot.';
  if (cc === 'IT') return 'A cross over the party\'s symbol.';
  if (cc === 'ES') return 'A party\'s closed list, sealed in an envelope.';
  return 'A pencil on a string, a cardboard booth, a ballot folded twice into the box.';
}

/** How the results reached you on election night. Approximation: the radio and TV years outside the US and Britain are when coverage was common, not the first broadcast. */
const RADIO = { US: 1920, GB: 1922, CA: 1925, AU: 1925, NZ: 1928, IE: 1927, '*': 1930 };
const TV = { US: 1952, GB: 1950, CA: 1953, AU: 1958, NZ: 1963, IE: 1965, DE: 1957, FR: 1965, IT: 1958, JP: 1958, ES: 1977, IN: 1984, '*': 1965 };
export function electionNight(cc, y) {
  if (y < 1846) return 'The results came in over the days that followed, by stagecoach, rider and the newspapers.';
  if (y < (RADIO[cc] ?? RADIO['*'])) return 'You waited in the crowd outside the newspaper office as the telegraphed results went up on the bulletin board.';
  if (y < (TV[cc] ?? TV['*'])) return cc === 'US' && y === 1920 ? 'Some heard the results over the wireless: KDKA in Pittsburgh broadcast them, the first commercial station on the air.' : 'You sat up by the wireless as the results came in.';
  if (y < 2008) return cc === 'GB' && y >= 1959 ? 'You sat up with the television and the swingometer until the small hours.' : cc === 'US' && y === 1952 ? 'You watched on television as CBS\'s UNIVAC computer predicted the result from early returns.' : 'You sat up with the results on television.';
  return 'You followed the count on your phone, refreshing the map until you fell asleep.';
}

/** A postal or early vote, if one could be had: who could use it in this country and year. Approximation: the broad dates. */
export function postalNote(cc, y) {
  if (cc === 'US') return y >= 1998 ? 'You can vote early or by mail.' : y >= 1978 ? 'Some states let anyone vote absentee now.' : null;
  if (cc === 'GB') return y >= 2001 ? 'Anyone can ask for a postal vote now.' : null;
  if (cc === 'AU') return y >= 1984 ? 'You can vote early at a pre-poll centre.' : null;
  if (cc === 'CA') return y >= 1993 ? 'Advance polls are open to anyone.' : null;
  if (cc === 'NZ') return y >= 1990 ? 'You can vote early.' : null;
  if (cc === 'DE') return y >= 1957 ? 'You can vote by Briefwahl, by post.' : null;
  return null;
}
