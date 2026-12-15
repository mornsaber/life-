/**
 * The big cities' agencies in history: the days a whole department turned out (BIG_DAYS) and the
 * scandals, inquiries and turning points that reached everyone serving at the time (SCANDALS).
 *
 * BIG_DAYS[regionId]: { name, text, years? | every+from, profs? }  ({agency} is your employer).
 * SCANDALS: { id, year, agencies, name, text, options: [{ id, label, hint?, text, job?, stats?, fired?, tone? }] }
 *   job    changes to the job's meters (performance, boss, coworkers)
 *   stats  changes to your stats (happiness, stress, health)
 *   fired  a dismissal, with its reason
 */

const POLICE = ['police', 'transitPolice', 'statePolice', 'sheriff', 'federalPolice', 'airportPolice'];
const D = (name, text, when, profs = null) => ({ name, text, ...when, ...(profs ? { profs } : {}) });

export const BIG_DAYS = {
  nyc: [
    D('the Statue of Liberty centennial', 'Liberty Weekend: tall ships, the President, fireworks over the harbor and every officer the {agency} could spare.', { years: [1986] }),
    D('the World\'s Fair', 'The World\'s Fair in Flushing Meadows: crowds, dignitaries and lost children all summer.', { years: [1939, 1940, 1964, 1965] }),
    D('the UN General Assembly', 'UN week: motorcades, frozen avenues on the East Side, and heads of state who all want the same intersection.', { every: 1, from: 1952 }, POLICE),
    D('the New York City Marathon', 'Marathon Sunday: five boroughs, fifty thousand runners, posts on every bridge.', { every: 1, from: 1976 }),
    D('New Year\'s Eve in Times Square', 'New Year\'s Eve in Times Square: pens of revellers, the ball, and a long cold night on post.', { every: 1, from: 1907 }, POLICE),
  ],
  dc: [
    D('the March on Washington', 'The March on Washington: a quarter of a million people at the Lincoln Memorial, and not one arrest worth the name.', { years: [1963] }, POLICE),
    D('the Million Man March', 'The Million Man March on the Mall: a sea of people and a long day on the barricades.', { years: [1995] }, POLICE),
    D('the inauguration', 'Inauguration Day: the parade route, the Mall, and the whole federal city turned out under the {agency}\'s orders.', { every: 4, from: 1793 }),
  ],
  boston: [D('the Boston Marathon', 'Patriots\' Day: the marathon from Hopkinton to Boylston Street, posts along the whole route.', { every: 1, from: 1897 })],
  philadelphia: [
    D('the Centennial Exposition', 'The Centennial Exposition in Fairmount Park: ten million visitors and the Corliss engine.', { years: [1876] }),
    D('the Bicentennial', 'The Bicentennial: the Queen, the President and July Fourth at Independence Hall.', { years: [1976] }),
    D('the Pope\'s visit', 'The Pope\'s visit: the Parkway walled off for a Mass of a million.', { years: [1979, 2015] }),
    D('the convention', 'The national convention: delegates, protesters and a city on overtime.', { years: [2000, 2016] }, POLICE),
  ],
  chicago: [
    D('the World\'s Columbian Exposition', 'The White City: the World\'s Columbian Exposition, and every pickpocket in America in Jackson Park.', { years: [1893] }),
    D('the Century of Progress', 'The Century of Progress fair on the lakefront.', { years: [1933, 1934] }),
    D('the convention', 'The national convention at the United Center: protest zones, motorcades and no repeat of 1968.', { years: [1996, 2024] }, POLICE),
  ],
  losangeles: [D('the Olympics', 'The Olympic Games: the Coliseum, the freeways and the whole county on twelve-hour shifts.', { years: [1932, 1984, 2028] })],
  atlanta: [D('the Olympics', 'The Centennial Olympics: crowds, heat, and in Centennial Park a pipe bomb.', { years: [1996] })],
  seattle: [
    D('the World\'s Fair', 'Century 21: the World\'s Fair and the new Space Needle.', { years: [1962] }),
    D('the WTO conference', 'The WTO conference: tear gas downtown, the "Battle of Seattle", and a chief who resigned over it.', { years: [1999] }, POLICE),
  ],
  sf: [
    D('the earthquake', 'The earthquake and the fire: three days of firefighting with dynamite and broken mains, and a city that burned around you.', { years: [1906] }),
    D('the Panama-Pacific Exposition', 'The Panama-Pacific International Exposition: a rebuilt city shows itself off.', { years: [1915] }),
  ],
  neworleans: [D('Mardi Gras', 'Mardi Gras: parades, krewes and a French Quarter that doesn\'t sleep; every leave cancelled.', { every: 1, from: 1857 })],
  miami: [D('the Super Bowl', 'Super Bowl week: the stadium, the parties and the traffic.', { years: [1968, 1969, 1971, 1979, 1989, 1995, 1999, 2007, 2010, 2020] }, POLICE)],
  houston: [D('Hurricane Harvey', 'Harvey: four days of rain, high-water rescues from boats and dump trucks, a city underwater.', { years: [2017] })],
  london: [
    D('the coronation', 'Coronation Day: the procession from the Abbey, the crowds on the Mall, and the whole force on duty.', { years: [1902, 1911, 1937, 1953, 2023] }),
    D('the Olympic Games', 'The Olympic Games: the stadium, the crowds and the Tube.', { years: [1908, 1948, 2012] }),
    D('the Notting Hill Carnival', 'The Notting Hill Carnival: a million people, sound systems and a long August bank holiday on duty.', { every: 1, from: 1966 }, POLICE),
  ],
  paris: [
    D('the Liberation', 'August 1944: the Paris police rose against the Germans, seized the Préfecture and held it until Leclerc\'s tanks arrived.', { years: [1944] }, ['police']),
    D('the Olympic Games', 'The Olympic Games: Paris turned into a stadium.', { years: [1900, 1924, 2024] }),
    D('Bastille Day', 'The Fourteenth of July: the parade on the Champs-Élysées and fireworks at the Eiffel Tower.', { every: 1, from: 1880 }),
  ],
  tokyo: [D('the Olympic Games', 'The Olympic Games: the world in Tokyo.', { years: [1964, 2021] })],
  sydney: [D('the Olympic Games', 'The Sydney Olympics: the Games, the harbour and the trains running all night.', { years: [2000] })],
  toronto: [D('the Pan American Games', 'The Pan Am Games: venues across the city and road closures everywhere.', { years: [2015] })],
  berlin: [
    D('the Olympic Games', 'The 1936 Olympics: the regime\'s showpiece, the stadium and the Lustgarten.', { years: [1936] }),
    D('the night the Wall fell', 'The ninth of November: the crossings opened, and the city danced on the Wall.', { years: [1989] }, ['statePolice']),
    D('the World Cup', 'The World Cup: fan miles at the Brandenburg Gate.', { years: [2006] }),
  ],
  mumbai: [D('Ganesh Visarjan', 'Ganesh Visarjan: millions take the idols to the sea at Girgaum Chowpatty, and the force works through the night.', { every: 1, from: 1893 }, ['statePolice'])],
};

const blueWall = (who) => [
  { id: 'testify', label: '🗣️ Tell the investigators what you know', hint: 'The right thing; the squad won\'t forget', text: `You told the investigators what you'd seen. ${who} The silence in the locker room afterwards was its own sentence.`, job: { coworkers: -25, boss: -10 }, stats: { happiness: 4, stress: 10 }, tone: 'warn' },
  { id: 'silent', label: '🤐 Keep your head down', hint: 'The blue wall of silence', text: 'You saw nothing, heard nothing, and said so. The squad looked after its own; you slept less well than you used to.', job: { coworkers: 6 }, stats: { stress: 8, happiness: -4 } },
];

export const SCANDALS = [
  // New York
  { id: 'lexow', year: 1894, agencies: ['nypd'], name: 'The Lexow Committee', text: 'A state Senate committee led by Clarence Lexow is taking testimony on police payoffs: protection money from saloons, brothels and gambling dens, promotions bought for cash.', options: blueWall('Theodore Roosevelt came in as Police Commissioner the next year to clean house.') },
  { id: 'knapp', year: 1970, agencies: ['nypd', 'transitNY', 'nychapd'], name: 'The Knapp Commission', text: 'After Frank Serpico and David Durk went to the New York Times, the Knapp Commission is investigating corruption across the department: the "grass-eaters" who take what\'s offered and the "meat-eaters" who go looking for it.', options: blueWall('Serpico was shot in a drug raid a few months later; many believed his own colleagues set him up.') },
  { id: 'mollen', year: 1992, agencies: ['nypd', 'transitNY', 'nychapd'], name: 'The Mollen Commission', text: 'Officer Michael Dowd of the 75th Precinct has been arrested for running a cocaine ring. The Mollen Commission is examining corruption and brutality in the precincts.', options: blueWall('The commission found a department that had stopped looking for its own corruption.') },
  { id: 'louima', year: 1997, agencies: ['nypd'], name: 'The Louima case', text: 'Abner Louima was tortured in the bathroom of the 70th Precinct station house. Investigators are asking who saw what.', options: blueWall('Officers who testified broke the blue wall; Justin Volpe was sentenced to thirty years.') },
  { id: 'floyd', year: 2013, agencies: ['nypd'], name: 'Floyd v. City of New York', text: 'A federal judge has ruled the department\'s stop-and-frisk practice unconstitutional and appointed a monitor. Stops are to be documented and justified.', options: [{ id: 'adapt', label: '📝 Adapt', text: 'You learned the new forms and the new rules. Stops fell from hundreds of thousands a year to a few thousand.', job: { performance: 2 } }, { id: 'grumble', label: '😤 Grumble', text: 'You complained in the locker room. The paperwork came anyway.', stats: { stress: 4 } }] },
  { id: 'sept11', year: 2001, agencies: ['nypd', 'fdny', 'fdnyEms', 'papd', 'nypdTransit'], icon: '🕯️', name: 'September 11', text: 'Two planes have struck the World Trade Center. Every unit in the city is being sent downtown.', options: [{ id: 'respond', label: '🚨 Respond', text: 'You were at the towers and then at the pile for months. 343 firefighters, 37 Port Authority officers and 23 NYPD officers died that day; many more were sickened by the dust in the years after.', stats: { health: -10, stress: 25, happiness: -15 }, job: { coworkers: 10 }, tone: 'bad' }] },
  // Los Angeles
  { id: 'bloodyXmas', year: 1951, agencies: ['lapd'], name: 'Bloody Christmas', text: 'Seven prisoners were beaten in the Central Station lockup on Christmas morning. A grand jury is asking officers what they saw.', options: blueWall('Chief Parker had eight officers indicted; dozens were transferred or suspended.') },
  { id: 'watts', year: 1965, agencies: ['lapd', 'lasd'], icon: '🔥', name: 'Watts', text: 'A traffic stop on 116th Street has become six days of rioting in Watts: 34 dead, the National Guard on the streets.', options: [{ id: 'line', label: '🛡️ Hold the line', text: 'Twelve-hour shifts behind the barricades, the Guard at your back. The McCone Commission later blamed joblessness, schools and policing alike.', stats: { stress: 15 }, job: { performance: 3 } }] },
  { id: 'christopher', year: 1991, agencies: ['lapd'], name: 'Rodney King and the Christopher Commission', text: 'A bystander\'s video of officers beating Rodney King has been seen around the world. The Christopher Commission is reading the patrol cars\' messages.', options: blueWall('The commission named a small number of repeat offenders the department had never touched; Chief Gates retired.') },
  { id: 'riots92', year: 1992, agencies: ['lapd', 'lasd'], icon: '🔥', name: 'The 1992 riots', text: 'The officers who beat Rodney King have been acquitted. Florence and Normandie is burning.', options: [{ id: 'line', label: '🛡️ Report for duty', text: 'Six days: fires, looting, 63 dead, the Guard and the Marines in the streets. The department was blamed for pulling back the first night.', stats: { stress: 20 } }] },
  { id: 'rampart', year: 1999, agencies: ['lapd'], name: 'The Rampart scandal', text: 'Officer Rafael Pérez, caught stealing cocaine from the evidence room, is naming members of the Rampart CRASH anti-gang unit who framed, beat and shot people.', options: blueWall('More than a hundred convictions were overturned; a federal consent decree followed in 2001.') },
  // Chicago
  { id: 'summerdale', year: 1960, agencies: ['cpd'], name: 'The Summerdale scandal', text: 'A burglar named Richard Morrison has told prosecutors that officers of the Summerdale district were his partners, hauling loot away in squad cars.', options: blueWall('Mayor Daley brought in Professor O.W. Wilson to run the department; the old ward-run police began to change.') },
  { id: 'dnc68', year: 1968, agencies: ['cpd'], icon: '🎥', name: 'The 1968 Democratic Convention', text: 'Protesters in Grant Park and Michigan Avenue, the cameras rolling, the order to clear the streets.', options: [{ id: 'restraint', label: '🧍 Keep your discipline', text: 'You held your post while others waded in. The Walker Report later called it a "police riot".', job: { boss: -5 } }, { id: 'charge', label: '🏃 Go in with the others', text: 'The nightsticks came out on camera. The Walker Report later called it a "police riot".', job: { coworkers: 5 }, stats: { stress: 8 } }] },
  { id: 'burge', year: 1993, agencies: ['cpd'], name: 'Jon Burge', text: 'Commander Jon Burge has been fired after the department\'s own investigators found that his men at Area 2 tortured suspects into confessions for nearly twenty years.', options: blueWall('The city later paid reparations to the survivors, the first city in America to do so.') },
  { id: 'mcdonald', year: 2015, agencies: ['cpd'], name: 'Laquan McDonald', text: 'The dashcam video of Officer Jason Van Dyke shooting Laquan McDonald sixteen times has been released, a year after the city fought to keep it secret.', options: blueWall('The superintendent was fired, Van Dyke convicted of murder, and a federal consent decree followed in 2019.') },
  // Boston
  { id: 'strike1919', year: 1919, agencies: ['bpd'], icon: '✊', name: 'The Boston Police Strike', text: 'The Boston Social Club has affiliated with the AFL to win better pay and conditions. The commissioner has suspended its leaders; the men are voting to walk out.', options: [
    { id: 'strike', label: '✊ Walk out with the men', hint: 'Governor Coolidge: "no right to strike against the public safety"', text: 'You walked out with three-quarters of the force. Looting followed, the State Guard came in, and every striker was dismissed.', fired: 'Dismissed for striking (the Boston Police Strike)' },
    { id: 'stay', label: '🛡️ Stay on duty', text: 'You stayed on the job with the few hundred loyal men. The new force hired to replace the strikers got the raise the strikers had asked for.', job: { boss: 20, coworkers: -15 } }] },
  // Philadelphia
  { id: 'move85', year: 1985, agencies: ['ppd', 'pfd'], icon: '🔥', name: 'The MOVE bombing', text: 'A police helicopter has dropped a bomb on the MOVE house on Osage Avenue. The fire is being let burn.', options: [{ id: 'orders', label: '📋 Follow orders', text: 'Eleven people died, five of them children; sixty-one homes burned. The city\'s commission called the decision to let the fire burn unconscionable.', stats: { stress: 20, happiness: -10 } }] },
  // Washington
  { id: 'riots68', year: 1968, agencies: ['mpd'], icon: '🔥', name: 'The 1968 riots', text: 'Dr. King has been assassinated. Fourteenth Street and H Street are burning; troops are guarding the Capitol.', options: [{ id: 'line', label: '🛡️ Report for duty', text: 'Four days: fires, curfews and thirteen thousand federal troops in the capital.', stats: { stress: 18 } }] },
  { id: 'jan6', year: 2021, agencies: ['uscp', 'mpd'], icon: '🏛️', name: 'January 6', text: 'A crowd from the rally on the Ellipse has broken through the barricades at the Capitol while Congress counts the electoral votes.', options: [{ id: 'hold', label: '🛡️ Hold the line', text: 'Hours of hand-to-hand fighting at the Lower West Terrace tunnel and the doors. Some 140 officers were injured; officers died in the days that followed.', stats: { health: -8, stress: 25 }, job: { coworkers: 10 }, tone: 'bad' }] },
  // New Orleans
  { id: 'katrina', year: 2005, agencies: ['nopd', 'nofd', 'noEms'], icon: '🌊', name: 'Katrina', text: 'The levees have failed and the city is underwater. Radios are dead, the stations flooded, and some officers have left their posts to find their families.', options: [
    { id: 'stay', label: '🛶 Stay at your post', text: 'You stayed: rescues by boat, the Convention Center, days without relief. The Danziger Bridge shootings that week sent officers to federal prison years later.', stats: { stress: 25, health: -5 }, job: { boss: 10 } },
    { id: 'family', label: '🏃 Go to your family', text: 'You went to find your family. The department fired dozens who left their posts.', fired: 'Dismissed for leaving your post during Katrina' }] },
  // Detroit and Miami
  { id: 'detroit67', year: 1967, agencies: ['dpd'], icon: '🔥', name: 'The 1967 rebellion', text: 'A raid on an after-hours club on 12th Street has become five days of uprising. The Army\'s paratroopers are in the city; at the Algiers Motel three young men are dead.', options: blueWall('The Algiers Motel officers were acquitted; the Kerner Commission named the police among the causes.') },
  { id: 'mcduffie', year: 1980, agencies: ['mdpd', 'miamiPD'], icon: '🔥', name: 'The McDuffie riots', text: 'An all-white jury has acquitted the Metro-Dade officers who beat Arthur McDuffie to death after a chase. Liberty City is in flames.', options: [{ id: 'line', label: '🛡️ Report for duty', text: 'Three days of rioting, 18 dead. The county created an independent review panel.', stats: { stress: 15 } }] },
  // Abroad
  { id: 'trialDetectives', year: 1877, agencies: ['met'], name: 'The Trial of the Detectives', text: 'Three of the four chief inspectors of Scotland Yard\'s detective branch are on trial at the Old Bailey for taking bribes from turf swindlers.', options: blueWall('Out of the scandal came the Criminal Investigation Department (1878).') },
  { id: 'metStrike', year: 1919, agencies: ['met', 'colp'], icon: '✊', name: 'The police strike', text: 'The National Union of Police and Prison Officers has called a strike against the Police Bill, which will ban police unions.', options: [
    { id: 'strike', label: '✊ Strike', text: 'You struck with about a thousand men in London. Every striker was dismissed and never reinstated; the Police Federation took the union\'s place.', fired: 'Dismissed for striking (the 1919 police strike)' },
    { id: 'stay', label: '🛡️ Stay on duty', text: 'You stayed. Pay rose under the Desborough Committee, and police unions were banned.', job: { boss: 10 } }] },
  { id: 'countryman', year: 1978, agencies: ['met', 'colp'], name: 'Operation Countryman', text: 'Officers from Dorset are investigating corruption in the City of London and Metropolitan police.', options: blueWall('Countryman complained of obstruction at every turn; few were ever convicted.') },
  { id: 'macpherson', year: 1999, agencies: ['met'], name: 'The Macpherson Report', text: 'The inquiry into the investigation of Stephen Lawrence\'s murder has found the Met "institutionally racist".', options: [{ id: 'reform', label: '📚 Take the training', text: 'Race and diversity training, new rules on stop and search, and a long argument in every canteen.', job: { performance: 2 } }] },
  { id: 'velDhiv', year: 1942, agencies: ['ppp'], icon: '✡️', name: 'The Vel d\'Hiv roundup', text: 'Orders for the sixteenth and seventeenth of July: the Paris police are to arrest Jewish families, foreigners first, and take them to the Vélodrome d\'Hiver.', options: [
    { id: 'obey', label: '📋 Carry out the arrests', text: 'You knocked on the doors. Thirteen thousand were arrested, four thousand of them children; almost none came back from Auschwitz.', stats: { happiness: -20, stress: 15 } },
    { id: 'warn', label: '🤫 Warn the families on your round', hint: 'Some officers did; it saved lives', text: 'You let it be known on your round the night before. Some families on your street were gone when the teams came.', stats: { happiness: 5, stress: 20 } },
    { id: 'refuse', label: '🚫 Refuse', text: 'You refused the order and were dismissed.', fired: 'Dismissed for refusing the Vel d\'Hiv roundup' }] },
  { id: 'paris1961', year: 1961, agencies: ['ppp'], name: 'The seventeenth of October', text: 'Algerians are marching in Paris against the curfew imposed on them. The Prefect of Police, Maurice Papon, has ordered the march broken up.', options: blueWall('Dozens were killed, some thrown into the Seine; the state did not acknowledge it until 2012.') },
  { id: 'ohnesorg', year: 1967, agencies: ['polWest'], name: 'Benno Ohnesorg', text: 'A plain-clothes officer has shot dead the student Benno Ohnesorg at the protest against the Shah\'s visit.', options: blueWall('The officer was acquitted; decades later he was found to have worked for the Stasi.') },
  { id: 'sarin', year: 1995, agencies: ['mpdTokyo', 'tfd'], icon: '☣️', name: 'The sarin attack', text: 'Aum Shinrikyo has released sarin on the Tokyo subway at rush hour.', options: [{ id: 'respond', label: '🚑 Respond', text: 'Thirteen dead, thousands sickened, among them the first responders who carried them out.', stats: { health: -5, stress: 18 } }] },
  { id: 'mumbai26', year: 2008, agencies: ['mumbaiPolice', 'grpMumbai'], icon: '🕯️', name: 'The 26/11 attacks', text: 'Gunmen are attacking the Taj and the Oberoi, the Chhatrapati Shivaji terminus and the Leopold Cafe.', options: [{ id: 'respond', label: '🚨 Respond', text: 'Three days. Among the 166 dead were Hemant Karkare, Ashok Kamte and Vijay Salaskar of the Mumbai Police, and Tukaram Omble, who held on to the gunman Kasab.', stats: { stress: 25, happiness: -10 } }] },
  { id: 'g20', year: 2010, agencies: ['tps'], name: 'The G20 summit', text: 'Protesters in the streets for the G20; orders to "take back the streets" and to kettle a crowd at Queen and Spadina in the rain.', options: blueWall('More than a thousand arrests, the largest in Canadian history; most were released without charge.') },
  { id: 'wood', year: 1997, agencies: ['nswpf'], name: 'The Wood Royal Commission', text: 'The Royal Commission into the NSW Police Service has found entrenched corruption, the "green light" for criminals in Kings Cross.', options: blueWall('Hundreds of officers left the force; the commission\'s Police Integrity Commission was set up to watch it.') },
];
