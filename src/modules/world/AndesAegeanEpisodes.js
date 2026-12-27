/**
 * Colombia, Chile, Peru, Greece and Portugal, lived: moments their full packs needed and CountryEpisodes,
 * RegionalEpisodes, MoreEpisodes and LatinAmericaEpisodes didn't yet have. Same shape as CountryEpisodes
 * (merged into it); effects: { log, icon, stats, cost, earn, risk, emigrate }. Amounts are today's dollars.
 *
 *   Colombia  the Thousand Days' War (1899–1902), Panama (1903), Armero and the Palace of Justice (1985),
 *             the 1991 constitution
 *   Chile     the Valdivia earthquake (1960), Allende's election (1970), the return of democracy (1990)
 *   Peru      Velasco's land reform (1969), the inti's hyperinflation (1988–90), the self-coup (1992),
 *             the Japanese ambassador's residence (1996–97)
 *   Greece    the Asia Minor catastrophe (1922), Ochi Day (1940), the famine (1941–42), the civil war
 *             (1946–49), the bailouts and the 2015 referendum
 *   Portugal  the regicide (1908) and 5 October 1910, joining the EEC (1986), the troika (2011)
 */
const cc = (s) => s.character.countryId ?? 'US';
const age = (s) => s.character.age;
const W = (ccs, from, to, min = 16, max = 99) => (s, y) => ccs.includes(cc(s)) && y >= from && y <= to && age(s) >= min && age(s) <= max;
const L = (log, icon, more = {}) => ({ log, icon, ...more });

export const ANDES_AEGEAN_EPISODES = [
  // ---- Colombia ----
  { id: 'co.milDias', icon: '⚔️', title: 'The Thousand Days\' War', when: W(['CO'], 1899, 1902, 15, 50),
    text: 'The Liberals have risen against the Conservative government. Recruiting parties sweep the villages, the paper peso is worth less every month, and the country is dying by tens of thousands.',
    options: [
      { id: 'liberal', label: '🔴 Join the Liberal guerrillas', effect: L('You rode with the Liberal bands in the hills. They lost, and you came home thinner than your father.', '🔴', { stats: { stress: 10 }, risk: [0.2, 'You were wounded in a skirmish and carried home on a mule.', { health: -15 }] }) },
      { id: 'hide', label: '🌾 Hide from the recruiters', effect: L('You slept in the cane fields whenever the recruiters came. The war ended in 1902; your coffee did not survive it.', '🌾', { cost: 400 }) },
    ] },
  { id: 'co.panama', icon: '🚢', title: 'Panama', when: W(['CO'], 1903, 1904, 16),
    text: 'November 1903: with American gunboats offshore, Panama has declared itself independent. Bogotá learns of it by telegram. The canal will be dug by someone else.',
    options: [
      { id: 'rage', label: '😠 Curse the Yankees', effect: L('You cursed Roosevelt with the rest of the café. Colombia would be paid $25 million, eighteen years later.', '😠') },
      { id: 'shrug', label: '🤷 Get on with your life', effect: L('Panama was very far from your village.', '🤷') },
    ] },
  { id: 'co.armero', icon: '🌋', title: 'November 1985', when: W(['CO'], 1985, 1985, 10),
    text: 'In one week: the M-19 seizes the Palace of Justice and the Army retakes it with tanks, and half the Supreme Court dies; then the Nevado del Ruiz erupts and a mudflow buries Armero. Omayra Sánchez dies on television.',
    options: [
      { id: 'give', label: '🎗️ Give to the Red Cross for Armero', effect: L('You gave what you could. Twenty-three thousand were dead under the mud.', '🎗️', { cost: 100, stats: { happiness: 2 } }) },
      { id: 'numb', label: '📺 Turn off the television', effect: L('You turned it off. You could not turn off the picture of the girl in the water.', '📺', { stats: { stress: 6 } }) },
    ] },
  { id: 'co.constitucion', icon: '📜', title: 'The 1991 Constitution', when: W(['CO'], 1990, 1991, 16),
    text: 'Students started it with a "séptima papeleta" in the 1990 elections. Now a Constituent Assembly, with former M-19 guerrillas in it, is writing a new constitution: the tutela, a Constitutional Court, freedom of religion.',
    options: [
      { id: 'vote', label: '🗳️ Vote for the Assembly', effect: L('You voted. The tutela you helped win would get your mother her operation, years later.', '🗳️', { stats: { happiness: 3 } }) },
      { id: 'doubt', label: '🤨 Doubt it changes anything', effect: L('You doubted it. The war went on, but so did the Constitutional Court.', '🤨') },
    ] },
  // ---- Chile ----
  { id: 'cl.valdivia', icon: '🌊', title: '22 May 1960', when: W(['CL'], 1960, 1960, 6),
    text: 'The strongest earthquake ever measured: magnitude 9.5 under Valdivia. The sea withdraws and comes back as a wall; the Riñihue lake threatens to burst over the town.',
    options: [
      { id: 'higher', label: '⛰️ Run for the hills', effect: L('You ran for the hills when the sea went out. Those who went to look at the empty bay did not come back.', '⛰️', { stats: { stress: 8 } }) },
      { id: 'dig', label: '🛠️ Dig the drain at Riñihue', effect: L('You joined the men digging the channel to drain Riñihue by hand. Valdivia was saved.', '🛠️', { stats: { health: -3, happiness: 5 } }) },
    ] },
  { id: 'cl.allende', icon: '🚩', title: 'September 1970', when: W(['CL'], 1970, 1970, 21),
    text: 'Salvador Allende of the Unidad Popular has won the presidential election with 36% of the vote. Congress must confirm him. Copper will be nationalised; the haciendas expropriated.',
    options: [
      { id: 'celebrate', label: '🎉 Celebrate on the Alameda', effect: L('You danced on the Alameda all night. "El pueblo unido jamás será vencido."', '🎉', { stats: { happiness: 5 } }) },
      { id: 'dollars', label: '💵 Move your savings into dollars', effect: L('You changed your escudos into dollars on the black market. Your neighbours called you a momio.', '💵', { cost: 200 }) },
    ] },
  { id: 'cl.democracia', icon: '🕊️', title: 'March 1990', when: W(['CL'], 1990, 1990, 16),
    text: 'Patricio Aylwin takes office: the first elected president in seventeen years. Pinochet stays as Commander-in-Chief of the Army. The Rettig Commission will count the dead and disappeared.',
    options: [
      { id: 'stadium', label: '🏟️ Go to the Estadio Nacional', effect: L('You went to the stadium, once a prison camp, to hear Aylwin speak. People wept in the stands.', '🏟️', { stats: { happiness: 5 } }) },
      { id: 'testify', label: '🗂️ Give testimony to the Rettig Commission', effect: L('You told them about the night your brother was taken. His name went into the report.', '🗂️', { stats: { stress: 6, happiness: 2 } }) },
    ] },
  // ---- Peru ----
  { id: 'pe.reforma', icon: '🌾', title: 'The Land Reform', when: W(['PE'], 1969, 1975, 16),
    text: '"Campesino, el patrón ya no comerá más de tu pobreza." General Velasco has expropriated the great haciendas and handed them to cooperatives. Quechua is to be an official language.',
    options: [
      { id: 'coop', label: '🤝 Join the cooperative', effect: L('You joined the cooperative on the old hacienda. The patrón\'s house became the office.', '🤝', { stats: { happiness: 4 } }) },
      { id: 'lima', label: '🚌 Move to Lima instead', effect: L('You took the bus down to Lima and built a house of mats on a hill that became a pueblo joven.', '🚌', { cost: 150 }) },
    ] },
  { id: 'pe.inti', icon: '📉', title: 'The Inti', when: W(['PE'], 1988, 1990, 18),
    text: 'Prices doubled last month and will again. The inti, introduced at a thousand soles in 1985, is worth nothing; shops close rather than sell. Inflation in 1990 will run over 7,000%.',
    options: [
      { id: 'dollars', label: '💵 Buy dollars from the cambistas on the street', effect: L('You changed your pay into dollars the moment you got it, on the corner of Ocoña street.', '💵', { cost: 300 }) },
      { id: 'olla', label: '🍲 Join the comedor popular', effect: L('The women of your barrio cooked together in the comedor popular. Nobody starved on your street.', '🍲', { stats: { happiness: 2 } }) },
    ] },
  { id: 'pe.autogolpe', icon: '🪖', title: '5 April 1992', when: W(['PE'], 1992, 1992, 18),
    text: 'President Fujimori has dissolved Congress on television and sent the tanks to the courts. Most Peruvians, tired of terror and inflation, say they approve.',
    options: [
      { id: 'approve', label: '👍 Approve: order at last', effect: L('You approved, like most. Guzmán was captured that September; the bill came later.', '👍') },
      { id: 'protest', label: '✊ Protest the coup', effect: L('You protested, and a man in a leather jacket photographed you.', '✊', { stats: { stress: 6 } }) },
    ] },
  { id: 'pe.embajada', icon: '🏠', title: 'The Ambassador\'s Residence', when: W(['PE'], 1996, 1997, 12),
    text: 'December 1996: the MRTA has taken the Japanese ambassador\'s residence in Lima during a party, with hundreds of hostages. For four months the city watches the walls. In April commandos tunnel in.',
    options: [
      { id: 'watch', label: '📺 Watch the siege on television', effect: L('You watched the operation Chavín de Huántar live. Seventy-one hostages walked out.', '📺') },
      { id: 'pray', label: '🕯️ Pray for the hostages', effect: L('You lit a candle at the cathedral every Sunday until they came out.', '🕯️') },
    ] },
  // ---- Greece ----
  { id: 'gr.mikrasia', icon: '🔥', title: 'The Asia Minor Catastrophe', when: W(['GR'], 1922, 1923, 12),
    text: 'The army has collapsed in Anatolia; Smyrna is burning. A million and more refugees are coming off the boats at Piraeus and Thessaloniki, and the exchange of populations will make it permanent.',
    options: [
      { id: 'take', label: '🏠 Take a refugee family in', effect: L('A family from Smyrna slept in your front room for a year. Their daughter taught yours the songs of Asia Minor.', '🏠', { cost: 200, stats: { happiness: 3 } }) },
      { id: 'refugee', label: '⛺ Work at the refugee camps', effect: L('You worked in the tents at Kokkinia. Typhus took many; the rest built Nea Smyrni.', '⛺', { stats: { health: -3, happiness: 3 } }) },
    ] },
  { id: 'gr.ochi', icon: '🇬🇷', title: 'Ochi', when: W(['GR'], 1940, 1940, 14),
    text: '28 October 1940, three in the morning: the Italian ambassador demands passage for Mussolini\'s troops. Metaxas answers no. By dawn the whole country is in the streets, and the men are going to the Albanian front.',
    options: [
      { id: 'front', label: '🪖 Go to the front', effect: L('You fought in the snows of the Pindus and drove the Italians back into Albania.', '🪖', { stats: { stress: 10, happiness: 5 }, risk: [0.2, 'Frostbite took two of your toes in the mountains.', { health: -10 }] }) },
      { id: 'knit', label: '🧶 Knit socks for the soldiers', effect: L('You knitted socks for the front with every woman in the street.', '🧶', { stats: { happiness: 3 } }) },
    ] },
  { id: 'gr.peina', icon: '🥖', title: 'The Great Famine', when: W(['GR'], 1941, 1942, 6),
    text: 'The occupiers have taken the harvest. In Athens people die in the streets of hunger; the municipal carts collect the bodies at dawn. A loaf of bread costs a fortune in drachmas.',
    options: [
      { id: 'village', label: '🚶 Walk to the village for food', effect: L('You walked to your grandmother\'s village and carried back oil and chickpeas on your back.', '🚶', { stats: { health: -4 } }) },
      { id: 'blackmarket', label: '💍 Sell your gold on the black market', effect: L('You traded your mother\'s ring for flour. You were alive in the spring.', '💍', { cost: 500 }) },
    ] },
  { id: 'gr.emfylios', icon: '⛰️', title: 'The Civil War', when: W(['GR'], 1946, 1949, 16),
    text: 'The Democratic Army holds the mountains; the government, with American aid, holds the cities. Villages are evacuated; children are taken across the border; men are sent to Makronisos to sign declarations of repentance.',
    options: [
      { id: 'mountains', label: '⛰️ Join the Democratic Army', effect: L('You went to the mountains. The war ended at Grammos in 1949, and you crossed into Albania and exile.', '⛰️', { stats: { stress: 12 }, emigrate: 'AL' }) },
      { id: 'army', label: '🪖 Serve in the National Army', effect: L('You were called up and fought in the Grammos. Your cousin was on the other side.', '🪖', { stats: { stress: 10 } }) },
      { id: 'head', label: '🤐 Keep your head down in the city', effect: L('You kept your head down and signed what they asked you to sign.', '🤐', { stats: { stress: 5 } }) },
    ] },
  { id: 'gr.mnimonio', icon: '🏦', title: 'The Memoranda', when: W(['GR'], 2010, 2015, 18),
    text: 'The bailout: pensions cut, salaries cut, taxes up, the troika in the ministries. Unemployment heads for 27%. In July 2015 the banks are shut, ATMs give €60 a day, and there is a referendum: Oxi or Nai.',
    options: [
      { id: 'oxi', label: '✖️ Vote Oxi in the referendum', effect: L('You voted Oxi with 61% of the country. A week later the government signed a third memorandum anyway.', '✖️', { stats: { stress: 6 } }) },
      { id: 'leave', label: '✈️ Leave for work abroad', effect: L('You joined the brain drain and took a job in Germany.', '✈️', { emigrate: 'DE' }) },
      { id: 'endure', label: '🧾 Endure it', effect: L('Your pay was cut by a third. You moved back in with your parents.', '🧾', { cost: 2000, stats: { stress: 8 } }) },
    ] },
  // ---- Portugal ----
  { id: 'pt.regicidio', icon: '👑', title: 'The Regicide', when: W(['PT'], 1908, 1910, 14),
    text: 'February 1908: King Carlos and the heir were shot dead in an open carriage on the Terreiro do Paço. On 5 October 1910 the Republic is proclaimed from the balcony of Lisbon\'s city hall; King Manuel sails for England.',
    options: [
      { id: 'republic', label: '🟢 Cheer the Republic', effect: L('You cheered the Republic in the Praça do Município. The new flag was green and red.', '🟢', { stats: { happiness: 4 } }) },
      { id: 'king', label: '👑 Stay loyal to the King', effect: L('You kept the King\'s portrait in the parlour, turned to the wall when visitors came.', '👑') },
    ] },
  { id: 'pt.cee', icon: '🇪🇺', title: 'Europe', when: W(['PT'], 1986, 1992, 18),
    text: 'Portugal has joined the European Community. Motorways and structural funds are coming; the escudo will one day give way to the euro. Your village gets a roundabout and a sports pavilion.',
    options: [
      { id: 'train', label: '📚 Take a course paid by the European funds', effect: L('You took a course funded by Brussels. Half your class never saw the trainer twice.', '📚', { stats: { smarts: 2 } }) },
      { id: 'build', label: '🏗️ Work on the new motorways', effect: L('You worked on the A1 and the bridges. Good money for ten years.', '🏗️', { earn: 1500 }) },
    ] },
  { id: 'pt.troika', icon: '📉', title: 'The Troika', when: W(['PT'], 2011, 2014, 18),
    text: 'Portugal has asked for a bailout. The troika\'s programme: the Christmas and holiday bonuses suspended for public servants, taxes raised, the young told to emigrate. In September 2012 a million people march: "Que se lixe a troika!"',
    options: [
      { id: 'march', label: '✊ March against the troika', effect: L('You marched down the Avenida with a million others.', '✊', { stats: { happiness: 2 } }) },
      { id: 'emigrate', label: '✈️ Emigrate, as you were told to', effect: L('You left for work abroad, like a hundred thousand others that year.', '✈️', { emigrate: 'GB' }) },
    ] },
];
