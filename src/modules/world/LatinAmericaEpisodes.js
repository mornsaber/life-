/**
 * Latin America, lived: the region's twentieth century as personal choices, country by country.
 * Same shape as RegionalEpisodes (merged into it); effects: { log, icon, stats, cost, earn, risk,
 * emigrate }. Each moment is tied to its years; dates are the well-attested ones (a coup's day, a
 * vote, an earthquake), and the stories are typical of their time rather than any one person's.
 *
 *   Argentina   the 1978 World Cup under the junta, the Malvinas (1982), hyperinflation (1989)
 *   Chile       Allende's shortages (1972–73), the plebiscite (1988), the 27F earthquake (2010),
 *               the estallido (2019)
 *   Colombia    the kidnappings and extortion (1996–2005), the peace plebiscite (2016)
 *   Cuba        the literacy campaign and Playa Girón (1961), Mariel (1980), the rafters (1994)
 *   Venezuela   the oil boom (1974–81), the Caracazo (1989)
 *   Mexico      the Zapatistas (1994), the drug war's extortion (2008–)
 *   Brazil      Diretas Já (1984), the Plano Real (1994), the landless movement (1985–)
 *   Central America and the Andes  the Nicaraguan revolution (1979) and the draft (1983–89),
 *               Archbishop Romero (1980), the invasion of Panama (1989), Bolivia's hyperinflation
 *               (1985) and gas war (2003)
 *
 * (The Bogotazo, the cartel years, Shining Path, the Fujishock, Tlatelolco, the 1985 earthquake and
 * the tequila crisis are told elsewhere: MoreEpisodes, CountryEpisodes, RegionalEpisodes.)
 */
const cc = (s) => s.character.countryId ?? 'US';
const age = (s) => s.character.age;
/** In one of these countries, between these years, between these ages. */
const W = (ccs, from, to, min = 16, max = 99) => (s, y) => ccs.includes(cc(s)) && y >= from && y <= to && age(s) >= min && age(s) <= max;
/** …and a man of these ages (the conscription of the day). */
const WM = (ccs, from, to, min, max) => (s, y) => W(ccs, from, to, min, max)(s, y) && s.character.gender === 'male';
const L = (log, icon, more = {}) => ({ log, icon, ...more });

export const LATAM_EPISODES = [
  // ---- Argentina ----
  { id: 'ar.mundial78', icon: '⚽', title: 'The World Cup at Home', when: W(['AR'], 1978, 1978, 10),
    text: 'Argentina is hosting the World Cup. The stadiums are full a few blocks from where people are being held without trial.',
    options: [
      { id: 'cheer', label: '🇦🇷 Pack the streets when Argentina wins', effect: L('Argentina beat the Netherlands in the final, and the whole country poured into the streets. Some remembered later what else was happening that June.', '⚽', { stats: { happiness: 6 } }) },
      { id: 'away', label: '🤐 Stay home and keep your head down', effect: L('You watched on television with the volume low. You thought about the people who weren\'t there to watch.', '🤐', { stats: { happiness: -1 } }) },
    ] },
  { id: 'ar.malvinas', icon: '🪖', title: 'Las Malvinas', when: WM(['AR'], 1982, 1982, 18, 20),
    text: 'The junta has landed troops on the Malvinas. Your conscript class has been called up and is being flown south.',
    options: [
      { id: 'serve', label: '🪖 Go with your class', effect: L('You spent the southern autumn in a waterlogged foxhole above Puerto Argentino, cold and hungry, until the surrender in June.', '🪖', { stats: { stress: 15, happiness: -6 }, risk: [0.1, 'You came home wounded, to a country that didn\'t want to talk about it.', { health: -20 }] }) },
      { id: 'hide', label: '🏚️ Hide at a relative\'s in the country', effect: L('You hid at an uncle\'s farm until it was over.', '🏚️', { stats: { stress: 6 }, risk: [0.3, 'The military police came for you. You spent the war in a guardhouse instead.', { happiness: -8 }] }) },
    ] },
  { id: 'ar.hyper', icon: '💸', title: 'Hyperinflation', when: W(['AR'], 1989, 1990, 18),
    text: 'Prices are doubling in weeks. Supermarket staff relabel the shelves twice a day.',
    options: [
      { id: 'spend', label: '🛒 Spend your pay the day it arrives', effect: L('You spent every peso the day you were paid: rice, oil, anything that wouldn\'t spoil.', '🛒', { cost: 200 }) },
      { id: 'dollars', label: '💵 Change it into dollars on the street', effect: L('You changed your wages into dollars with the arbolitos on Calle Florida and kept them under the mattress.', '💵', { cost: 50, risk: [0.15, 'One batch of dollars turned out to be forged.', { happiness: -4 }] }) },
    ] },
  // ---- Chile ----
  { id: 'cl.queues', icon: '🧺', title: 'The Queues', when: W(['CL'], 1972, 1973, 16),
    text: 'Bread, oil and cigarettes are short. The government blames hoarders and sabotage; the opposition blames the government.',
    options: [
      { id: 'jap', label: '🧺 Register with the neighbourhood supply committee', effect: L('You collected your ration from the JAP on the corner and argued politics in the queue.', '🧺', { stats: { stress: 3 } }) },
      { id: 'black', label: '💰 Buy on the black market', effect: L('You paid three times the price on the black market and didn\'t ask where it came from.', '💰', { cost: 250 }) },
    ] },
  { id: 'cl.plebiscite', icon: '🗳️', title: 'Sí o No', when: W(['CL'], 1988, 1988, 18),
    text: 'The plebiscite of October 5 asks whether General Pinochet should rule eight more years. The No campaign\'s rainbow is on every wall.',
    options: [
      { id: 'no', label: '🌈 Vote No', effect: L('You voted No. That night the results came in slowly, and then the No had won. People danced in the Alameda.', '🌈', { stats: { happiness: 8 } }) },
      { id: 'si', label: '✔️ Vote Sí', effect: L('You voted Sí, for order. The No won anyway.', '✔️') },
    ] },
  { id: 'cl.quake2010', icon: '🌋', title: 'The 27F Earthquake', when: W(['CL'], 2010, 2010, 6),
    text: 'At 3:34 in the morning on February 27 the ground shook for nearly three minutes. On the coast the sea pulled back.',
    options: [
      { id: 'hills', label: '⛰️ Run for the hills', effect: L('You ran uphill in the dark with your neighbours. The wave came in behind you.', '⛰️', { stats: { stress: 10 } }) },
      { id: 'help', label: '🧱 Dig through the rubble for neighbours', effect: L('You dug with your hands until the firemen came, and pulled a child out alive.', '🧱', { stats: { stress: 12, happiness: 4 }, risk: [0.12, 'An aftershock brought a wall down on you.', { health: -15 }] }) },
    ] },
  { id: 'cl.estallido', icon: '🔥', title: 'El Estallido', when: W(['CL'], 2019, 2020, 15),
    text: 'A thirty-peso metro fare rise set off the biggest protests since the dictatorship. "It\'s not thirty pesos, it\'s thirty years."',
    options: [
      { id: 'march', label: '✊ March in Plaza Italia', effect: L('You marched with a million people. Some of the protesters lost eyes to the riot police\'s pellets.', '✊', { stats: { stress: 6 }, risk: [0.06, 'A pellet hit you in the face.', { health: -12 }] }) },
      { id: 'home', label: '🏠 Stay home through the curfew', effect: L('You stayed home through the curfews and banged a pot from the balcony.', '🏠') },
    ] },
  // ---- Colombia ----
  { id: 'co.kidnap', icon: '⛓️', title: 'La Vacuna', when: W(['CO'], 1996, 2005, 25),
    text: 'A man from the guerrilla visits your business with a demand: a monthly "vaccination" payment, or you, or your family, will be taken.',
    options: [
      { id: 'pay', label: '💵 Pay', effect: L('You paid the vacuna every month and told no one.', '💵', { cost: 1200, stats: { stress: 6 } }) },
      { id: 'refuse', label: '🚔 Go to the GAULA', effect: L('You went to the army\'s anti-kidnapping unit.', '🚔', { stats: { stress: 10 }, risk: [0.15, 'Your brother was taken at a roadblock and held in the jungle for two years.', { happiness: -18 }] }) },
    ] },
  { id: 'co.peaceVote', icon: '🕊️', title: 'The Peace Plebiscite', when: W(['CO'], 2016, 2016, 18),
    text: 'The government and the FARC have signed a peace deal after half a century of war. On October 2 the country votes on it.',
    options: [
      { id: 'yes', label: '🕊️ Vote Sí', effect: L('You voted Sí. The No won by a fraction of a point; the deal was renegotiated and passed by Congress.', '🕊️') },
      { id: 'no', label: '✋ Vote No', effect: L('You voted No: too soft on the FARC. Your side won by a fraction of a point.', '✋') },
    ] },
  // ---- Cuba ----
  { id: 'cu.literacy', icon: '📖', title: 'The Literacy Brigades', when: W(['CU'], 1961, 1961, 12, 20),
    text: 'The revolution is sending a hundred thousand young people to the countryside to teach the peasants to read.',
    options: [
      { id: 'go', label: '📖 Join a brigade', effect: L('You spent the year in a bohío in the Sierra with a lantern and a primer. The old man you taught wrote his name for the first time.', '📖', { stats: { happiness: 6, smarts: 2 } }) },
      { id: 'no', label: '🏠 Stay in school in the city', effect: L('You stayed in school. Your parents didn\'t like the revolution\'s plans for you.', '🏠') },
    ] },
  { id: 'cu.giron', icon: '🪖', title: 'Playa Girón', when: W(['CU'], 1961, 1961, 16),
    text: 'Exiles trained by the Americans have landed at the Bay of Pigs. The militias are being called out.',
    options: [
      { id: 'militia', label: '🪖 Report to your militia', effect: L('You went to the Zapata swamp with your militia. In three days it was over.', '🪖', { stats: { stress: 8 }, risk: [0.05, 'You were hit by shrapnel near Playa Larga.', { health: -15 }] }) },
      { id: 'quiet', label: '🤐 Keep your head down', effect: L('You kept your head down. The CDR on your block noted who hadn\'t turned out.', '🤐', { stats: { stress: 4 } }) },
    ] },
  { id: 'cu.mariel', icon: '⛵', title: 'Mariel', when: W(['CU'], 1980, 1980, 16),
    text: 'The government says anyone who wants to leave can go from the port of Mariel. Boats from Miami are filling the harbour.',
    options: [
      { id: 'go', label: '⛵ Get on a boat', effect: L('You left from Mariel with a hundred and twenty-five thousand others, through crowds shouting "¡Que se vayan!"', '⛵', { emigrate: 'US', stats: { stress: 8 } }) },
      { id: 'stay', label: '🏠 Stay', effect: L('You stayed. Some of your neighbours didn\'t.', '🏠') },
    ] },
  { id: 'cu.balseros', icon: '🛟', title: 'The Rafters', when: W(['CU'], 1994, 1994, 16, 55),
    text: 'The Special Period has emptied the shelves, and this summer the coast guard isn\'t stopping the rafts.',
    options: [
      { id: 'raft', label: '🛟 Build a raft from inner tubes', effect: L('You pushed off from Cojímar on a raft of inner tubes and planks.', '🛟', { emigrate: 'US', stats: { stress: 15 }, risk: [0.15, 'You were picked up at sea and spent months in a camp at Guantánamo first.', { happiness: -8 }] }) },
      { id: 'stay', label: '🏠 Stay and get by', effect: L('You stayed, and got by on rations and what came from family abroad.', '🏠', { stats: { happiness: -3 } }) },
    ] },
  // ---- Venezuela ----
  { id: 've.saudita', icon: '🛢️', title: 'Venezuela Saudita', when: W(['VE'], 1974, 1981, 18),
    text: 'Oil prices have quadrupled. Caracas is building, importing, flying to Miami for the weekend: "¡Está barato, dame dos!"',
    options: [
      { id: 'spend', label: '🛍️ Go shopping in Miami', effect: L('You flew to Miami and came home with two of everything.', '🛍️', { cost: 800, stats: { happiness: 5 } }) },
      { id: 'save', label: '🏦 Save it', effect: L('You put money aside. When the bolívar was devalued in 1983, you were glad you had.', '🏦', { earn: 400 }) },
    ] },
  { id: 've.caracazo', icon: '🔥', title: 'El Caracazo', when: W(['VE'], 1989, 1989, 14),
    text: 'Bus fares doubled overnight with the IMF package. The barrios came down the hills; the army has been sent in.',
    options: [
      { id: 'inside', label: '🏠 Stay inside behind the door', effect: L('You stayed inside for a week while the shooting went on. Hundreds died.', '🏠', { stats: { stress: 10 } }) },
      { id: 'street', label: '🛒 Go down with the crowds', effect: L('You went down with the crowds when the shops were broken open.', '🛒', { stats: { stress: 8 }, risk: [0.1, 'Soldiers opened fire on your street.', { health: -15 }] }) },
    ] },
  // ---- Mexico ----
  { id: 'mx.zapatistas', icon: '🌽', title: 'Ya Basta', when: W(['MX'], 1994, 1994, 15),
    text: 'On New Year\'s Day masked Zapatistas took San Cristóbal de las Casas, the day NAFTA came into force.',
    options: [
      { id: 'caravan', label: '🚌 Take supplies to Chiapas with a caravan', effect: L('You went south with a civilian caravan of food and medicine.', '🚌', { cost: 150, stats: { happiness: 3 } }) },
      { id: 'watch', label: '📺 Watch it on the news', effect: L('You watched the masked spokesman on the news like everyone else.', '📺') },
    ] },
  { id: 'mx.narco', icon: '🔫', title: 'Cobro de Piso', when: W(['MX'], 2008, 2020, 22),
    text: 'Men from the cartel have told every shop on your street to pay a weekly "floor fee". One shop that refused was burned.',
    options: [
      { id: 'pay', label: '💵 Pay', effect: L('You paid the cuota every week and said nothing.', '💵', { cost: 1000, stats: { stress: 8 } }) },
      { id: 'move', label: '🚚 Close up and move to another city', effect: L('You closed up and moved the family to another city.', '🚚', { cost: 1500, stats: { happiness: -4 } }) },
    ] },
  // ---- Brazil ----
  { id: 'br.diretas', icon: '🟡', title: 'Diretas Já', when: W(['BR'], 1984, 1984, 16),
    text: 'A million people in yellow are filling the squares to demand the right to vote for president.',
    options: [
      { id: 'rally', label: '🟡 Join the rally in Anhangabaú', effect: L('You stood in the crowd singing. The amendment failed in Congress, but the generals\' time was ending.', '🟡', { stats: { happiness: 5 } }) },
      { id: 'no', label: '🏠 Stay out of politics', effect: L('You stayed out of politics, as you had for twenty years.', '🏠') },
    ] },
  { id: 'br.real', icon: '💰', title: 'O Real', when: W(['BR'], 1994, 1994, 18),
    text: 'A new currency, the real, has replaced the cruzeiro real. Inflation was over two thousand percent a year; now prices are staying put.',
    options: [
      { id: 'trust', label: '🏦 Trust it, and open a savings account', effect: L('For the first time in your adult life, money you saved was still worth something a year later.', '🏦', { earn: 300 }) },
      { id: 'doubt', label: '🛒 Spend it fast, out of habit', effect: L('Out of habit you spent your pay the day it came. It took a year to unlearn.', '🛒', { cost: 150 }) },
    ] },
  { id: 'br.mst', icon: '🚜', title: 'The Landless', when: W(['BR'], 1985, 2005, 18),
    text: 'The Landless Workers\' Movement is organising an occupation of an unused estate. Families are gathering with black plastic tents.',
    options: [
      { id: 'join', label: '⛺ Join the encampment', effect: L('You lived under black plastic by the roadside for three years until the estate was expropriated and you got a plot.', '⛺', { stats: { stress: 10 }, risk: [0.08, 'Gunmen hired by the landowner fired on the camp.', { health: -15 }] }) },
      { id: 'no', label: '🏙️ Look for work in the city instead', effect: L('You went to the city for work instead.', '🏙️') },
    ] },
  // ---- Central America, Panama and Bolivia ----
  { id: 'ni.triunfo', icon: '🔴', title: 'El Triunfo', when: W(['NI'], 1979, 1979, 14),
    text: 'Somoza has fled. The Sandinistas have entered Managua, and the plaza is a sea of red-and-black flags.',
    options: [
      { id: 'celebrate', label: '🔴 Go to the plaza', effect: L('You stood in the plaza on July 19 with half the city.', '🔴', { stats: { happiness: 6 } }) },
      { id: 'leave', label: '✈️ Leave for Miami', effect: L('You left for Miami with the Somocistas\' families.', '✈️', { emigrate: 'US' }) },
    ] },
  { id: 'ni.smp', icon: '🪖', title: 'Servicio Militar Patriótico', when: WM(['NI'], 1983, 1989, 17, 25),
    text: 'The draft has come for your age group. The Contras are attacking from Honduras.',
    options: [
      { id: 'serve', label: '🪖 Report for duty', effect: L('You served two years in the mountains of the north against the Contras.', '🪖', { stats: { stress: 14 }, risk: [0.1, 'You were wounded in an ambush.', { health: -20 }] }) },
      { id: 'flee', label: '🛶 Slip across to Costa Rica', effect: L('You crossed into Costa Rica to avoid the draft.', '🛶', { emigrate: 'CR' }) },
    ] },
  { id: 'sv.romero', icon: '⛪', title: 'Monseñor Romero', when: W(['SV'], 1980, 1980, 12),
    text: 'Archbishop Romero, who had begged the soldiers to stop killing, was shot dead while saying Mass. At his funeral the crowd came under fire.',
    options: [
      { id: 'funeral', label: '⛪ Go to the funeral', effect: L('You went to the funeral in the cathedral plaza. When the shooting started you ran into the church.', '⛪', { stats: { stress: 15 }, risk: [0.05, 'You were hurt in the stampede.', { health: -10 }] }) },
      { id: 'home', label: '🏠 Pray at home', effect: L('You prayed for him at home. The war came anyway.', '🏠', { stats: { happiness: -4 } }) },
    ] },
  { id: 'pa.justCause', icon: '🚁', title: 'The Invasion', when: W(['PA'], 1989, 1989, 10),
    text: 'In the night of December 20 American troops invaded to remove General Noriega. El Chorrillo is burning.',
    options: [
      { id: 'shelter', label: '🏠 Shelter with your family', effect: L('You sheltered under the stairs while the helicopters went over. In the morning the neighbourhood was gone.', '🏠', { stats: { stress: 12 } }) },
      { id: 'help', label: '🩹 Help the wounded', effect: L('You carried the wounded to the Santo Tomás hospital.', '🩹', { stats: { stress: 12, happiness: 3 } }) },
    ] },
  { id: 'bo.hyper', icon: '💸', title: 'Hyperinflation and the Tin Crash', when: W(['BO'], 1985, 1986, 18),
    text: 'Inflation has passed ten thousand percent, and the tin price has collapsed. The state mines are closing.',
    options: [
      { id: 'chapare', label: '🌿 Move to the Chapare to farm', effect: L('Like thousands of laid-off miners, you moved to the lowlands to farm.', '🌿', { stats: { stress: 6 } }) },
      { id: 'march', label: '✊ March on La Paz with the miners', effect: L('You marched for life with the miners. The army turned the column back.', '✊', { stats: { stress: 8 } }) },
    ] },
  { id: 'bo.gasWar', icon: '🔥', title: 'The Gas War', when: W(['BO'], 2003, 2003, 15),
    text: 'El Alto has risen against a plan to export the country\'s gas through Chile. The roads into La Paz are blocked.',
    options: [
      { id: 'block', label: '🧱 Join the blockades', effect: L('You stood on the blockades for weeks. The president resigned and fled.', '🧱', { stats: { stress: 8 }, risk: [0.08, 'Soldiers fired on the blockade.', { health: -15 }] }) },
      { id: 'home', label: '🏠 Wait it out', effect: L('You waited it out with rice and candles.', '🏠') },
    ] },
];
