/**
 * Türkiye, Thailand, Pakistan, Bangladesh and the Philippines, lived: moments their full packs needed and
 * CountryEpisodes, RegionalEpisodes, MoreEpisodes and CoupDaysData (the coups) didn't yet have. Same shape
 * as CountryEpisodes (merged into it); effects: { log, icon, stats, cost, earn, risk, emigrate }. Amounts
 * are today's dollars.
 *
 *   Türkiye      the War of Independence (1919–22), the alphabet (1928), the first free election (1950),
 *                the lira's six zeros (2005), Gezi (2013), the earthquake of 6 February 2023
 *   Thailand     the revolution of 1932, Siam becomes Thailand (1939), 14 October 1973, Black May (1992),
 *                the King's death (2016)
 *   Pakistan     the 1965 war, the nuclear tests (1998), the floods (2010, 2022)
 *   Bangladesh   the Language Movement (21 February 1952), the famine (1974), 15 August 1975, Ershad's
 *                fall (1990), the July uprising (2024)
 *   Philippines  the Katipunan's revolution and Aguinaldo's republic (1898), the Commonwealth (1935),
 *                Bataan (1942), martial law (1972), Pinatubo (1991), Haiyan (2013)
 */
const cc = (s) => s.character.countryId ?? 'US';
const age = (s) => s.character.age;
const male = (s) => s.character.gender !== 'female';
const W = (ccs, from, to, min = 16, max = 99) => (s, y) => ccs.includes(cc(s)) && y >= from && y <= to && age(s) >= min && age(s) <= max;
const L = (log, icon, more = {}) => ({ log, icon, ...more });

export const TR_TH_PK_BD_PH_EPISODES = [
  // ---- Türkiye ----
  { id: 'tr.independence', icon: '🌙', title: 'The National Struggle', when: W(['TR'], 1920, 1922, 15),
    text: 'The Greek army has landed at Smyrna and the Allies sit in Constantinople. In Ankara a Grand National Assembly answers to Mustafa Kemal Pasha, not to the Sultan, and calls the country to arms.',
    options: [
      { id: 'fight', label: '🎖️ Join the nationalists', if: male, effect: L('You fought at Sakarya in the summer of 1921, and saw the Greek army driven to the sea a year later.', '🎖️', { stats: { stress: 15 }, risk: [0.2, 'You were wounded on the Sakarya.', { health: -20 }] }) },
      { id: 'carry', label: '🐂 Carry ammunition by ox-cart', effect: L('You hauled shells across Anatolia with the village women. The ox-carts kept the front alive.', '🐂', { stats: { stress: 8, fitness: 3 } }) },
      { id: 'wait', label: '🏠 Keep your head down', effect: L('You waited it out. In 1923 the Republic was proclaimed.', '🏠') },
    ] },
  { id: 'tr.alphabet', icon: '🔤', title: 'The New Letters', when: W(['TR'], 1928, 1929, 8),
    text: 'From November the Arabic script is gone: Turkish will be written in Latin letters. The Gazi himself tours the country with a blackboard. Nation\'s schools open for every adult who cannot read the new alphabet.',
    options: [
      { id: 'learn', label: '📖 Go to the evening classes', effect: L('You learned the new letters in a few weeks. Your grandparents\' books became hard to read.', '📖', { stats: { smarts: 3 } }) },
      { id: 'old', label: '📜 Keep your old books', effect: L('You kept the old books on a high shelf. Fewer and fewer people could read them.', '📜') },
    ] },
  { id: 'tr.election1950', icon: '🗳️', title: '14 May 1950', when: W(['TR'], 1950, 1950, 18),
    text: 'A secret ballot and an open count this time. The Democrat Party says "Enough! The word belongs to the nation!"',
    options: [
      { id: 'dp', label: '🐴 Vote Democrat', effect: L('The Democrats won by a landslide, and İnönü handed over power. Menderes would hang eleven years later.', '🐴', { stats: { happiness: 4 } }) },
      { id: 'chp', label: '🏹 Vote for the CHP', effect: L('The CHP lost the only election it had ever risked, and left office peacefully.', '🏹') },
    ] },
  { id: 'tr.lira2005', icon: '💸', title: 'Six Zeros', when: W(['TR'], 2005, 2005, 12),
    text: 'On 1 January the lira lost six zeros: a million old lira is one New Turkish Lira. A simit no longer costs 300,000.',
    options: [
      { id: 'fine', label: '🧮 Do the sums', effect: L('You stopped being a millionaire overnight, like everyone else.', '🧮') },
    ] },
  { id: 'tr.gezi', icon: '🌳', title: 'Gezi Park', when: W(['TR'], 2013, 2013, 16, 60),
    text: 'A sit-in to save the trees of Gezi Park beside Taksim Square was broken up with tear gas at dawn. Now the whole country is banging pots and pans from its windows.',
    options: [
      { id: 'park', label: '⛺ Go to the park', effect: L('You camped in Gezi for two weeks until the police cleared it with water cannon.', '⛺', { stats: { happiness: 4, stress: 8 }, risk: [0.15, 'A gas canister hit you.', { health: -10 }] }) },
      { id: 'pots', label: '🍳 Bang a pot at nine o\'clock', effect: L('You banged a saucepan from the balcony every night with the street.', '🍳') },
      { id: 'no', label: '📺 Watch the penguin documentary', effect: L('The news channels showed a documentary about penguins. You watched it.', '📺') },
    ] },
  { id: 'tr.quake2023', icon: '🏚️', title: '6 February', when: W(['TR'], 2023, 2023, 8),
    text: 'At 4:17 in the morning a magnitude 7.8 earthquake, and that afternoon a second, across eleven provinces from Hatay to Malatya. Fifty thousand dead under buildings that should not have fallen.',
    options: [
      { id: 'help', label: '🧱 Go south to dig', effect: L('You went with AKUT volunteers and dug with your hands in the cold.', '🧱', { stats: { stress: 15, happiness: 3 } }) },
      { id: 'give', label: '🎁 Give to the campaign', effect: L('You gave what you could. The whole country did.', '🎁', { cost: 200 }) },
    ] },
  // ---- Thailand ----
  { id: 'th.1932', icon: '📜', title: 'The Revolution of 1932', when: W(['TH'], 1932, 1932, 15),
    text: 'At dawn on 24 June the People\'s Party (Khana Ratsadon) — officers and civil servants trained in Europe — seized the Throne Hall while the King was at Hua Hin. Siam is to have a constitution.',
    options: [
      { id: 'cheer', label: '👏 Welcome the constitution', effect: L('King Prajadhipok accepted. The absolute monarchy was over, though the soldiers would be heard from again.', '👏', { stats: { happiness: 3 } }) },
      { id: 'loyal', label: '👑 Stay loyal to the throne', effect: L('You stayed a royalist. The Boworadet rebellion the next year failed.', '👑') },
    ] },
  { id: 'th.rename', icon: '🇹🇭', title: 'Siam Becomes Thailand', when: W(['TH'], 1939, 1942, 10),
    text: 'Field Marshal Phibun\'s cultural mandates: the country is Thailand now, "land of the free"; hats are to be worn, the national anthem stood for, and Thai products bought.',
    options: [
      { id: 'hat', label: '🎩 Buy a hat', effect: L('You wore a hat to the market as the mandate said.', '🎩', { cost: 10 }) },
      { id: 'ignore', label: '🤷 Carry on as before', effect: L('You carried on as before, and minded the police.', '🤷') },
    ] },
  { id: 'th.oct14', icon: '🎓', title: '14 October 1973', when: W(['TH'], 1973, 1973, 15, 40),
    text: 'Half a million people have marched down Ratchadamnoen Avenue behind the students demanding a constitution. At dawn the soldiers opened fire.',
    options: [
      { id: 'march', label: '✊ March with the students', effect: L('Seventy-seven died. The King told Thanom, Praphas and Narong to leave the country, and they did.', '✊', { stats: { stress: 12, happiness: 5 }, risk: [0.1, 'You were hurt near the Democracy Monument.', { health: -15 }] }) },
      { id: 'home', label: '🏠 Stay at home', effect: L('You heard the shooting on the radio. Three years of democracy followed.', '📻') },
    ] },
  { id: 'th.blackMay', icon: '📱', title: 'Black May', when: W(['TH'], 1992, 1992, 16, 60),
    text: 'General Suchinda, leader of last year\'s coup, has made himself Prime Minister after all. The crowds at Sanam Luang are office workers with mobile phones.',
    options: [
      { id: 'protest', label: '📱 Join the "mobile phone mob"', effect: L('The army fired on the crowd. Then the King summoned Suchinda and Chamlong to kneel before him on television, and Suchinda resigned.', '📱', { stats: { stress: 12 }, risk: [0.08, 'You were beaten in the crackdown.', { health: -12 }] }) },
      { id: 'home', label: '🏢 Stay at the office', effect: L('You stayed at your desk. The generals went back to the barracks, for a while.', '🏢') },
    ] },
  { id: 'th.king2016', icon: '🖤', title: 'The King Is Dead', when: W(['TH'], 2016, 2016, 8),
    text: 'King Bhumibol has died after seventy years on the throne, the only king most Thais have known. The country is in black; the television is in black and white.',
    options: [
      { id: 'mourn', label: '🖤 Wear black for the year', effect: L('You wore black, and queued at the Grand Palace to pay your respects.', '🖤', { stats: { happiness: -3 } }) },
    ] },
  // ---- Pakistan ----
  { id: 'pk.1965', icon: '🪖', title: 'September 1965', when: W(['PK'], 1965, 1965, 12),
    text: 'Indian tanks are across the border towards Lahore. The radio plays Noor Jehan\'s war songs between the communiqués.',
    options: [
      { id: 'blood', label: '🩸 Give blood', effect: L('You queued to give blood. After seventeen days the Soviets brokered a ceasefire at Tashkent.', '🩸', { stats: { happiness: 2 } }) },
      { id: 'shelter', label: '🕳️ Dig a trench in the yard', effect: L('You dug a slit trench and blacked out the windows.', '🕳️', { stats: { stress: 8 } }) },
    ] },
  { id: 'pk.chagai', icon: '☢️', title: 'Chagai', when: W(['PK'], 1998, 1998, 12),
    text: 'India tested its bombs at Pokhran two weeks ago. Now the mountains at Chagai have turned white: Pakistan has answered with five of its own. Sanctions are coming.',
    options: [
      { id: 'cheer', label: '🎉 Celebrate in the street', effect: L('You celebrated with the crowds. Then the foreign-currency accounts were frozen.', '🎉', { stats: { happiness: 3 } }) },
      { id: 'worry', label: '😟 Worry about the money', effect: L('Your dollar savings were frozen and paid back in rupees.', '😟', { cost: 300 }) },
    ] },
  { id: 'pk.flood2010', icon: '🌊', title: 'The Indus Rises', when: W(['PK'], 2010, 2010, 8),
    text: 'The monsoon has put a fifth of the country under water. The Indus has burst its banks from Khyber Pakhtunkhwa to Sindh; twenty million people have lost their homes.',
    options: [
      { id: 'help', label: '🍲 Help at a relief camp', effect: L('You cooked at an Edhi relief camp for a month.', '🍲', { stats: { happiness: 3, stress: 6 } }) },
      { id: 'give', label: '🎁 Give to the flood fund', effect: L('You gave to the relief funds.', '🎁', { cost: 100 }) },
    ] },
  { id: 'pk.flood2022', icon: '🌧️', title: 'A Third Under Water', when: W(['PK'], 2022, 2022, 8),
    text: 'The worst floods in the country\'s history: a third of Pakistan under water, the fields of Sindh a sea.',
    options: [
      { id: 'give', label: '🎁 Give what you can', effect: L('You gave what you could. The world pledged billions; the water took months to drain.', '🎁', { cost: 100 }) },
    ] },
  // ---- Bangladesh ----
  { id: 'bd.ekushey', icon: '🕯️', title: '21 February 1952', when: W(['BD'], 1952, 1952, 14),
    text: 'Urdu and only Urdu will be the state language, the Governor-General has said. At Dhaka University the students are breaking Section 144 to march for Bangla.',
    options: [
      { id: 'march', label: '✊ March for Bangla', effect: L('The police fired outside the Medical College. Salam, Barkat, Rafiq, Jabbar: Ekushey would be mourned every year.', '✊', { stats: { stress: 12 }, risk: [0.1, 'You were hurt in the firing.', { health: -15 }] }) },
      { id: 'home', label: '🏠 Stay home', effect: L('You stayed home. In 1956 Bengali became a state language.', '🏠') },
    ] },
  { id: 'bd.famine74', icon: '🍚', title: 'The Famine of 1974', when: W(['BD'], 1974, 1974, 8),
    text: 'The floods took the rice crop, and the price of rice has doubled and doubled again. The langarkhana (gruel kitchens) are crowded.',
    options: [
      { id: 'share', label: '🍚 Share what you have', effect: L('You shared your rice with the neighbours. Hundreds of thousands died that year.', '🍚', { stats: { health: -4 } }) },
      { id: 'city', label: '🚶 Walk to Dhaka for work', effect: L('You walked to the city and slept on the pavements outside the gruel kitchens.', '🚶', { stats: { health: -8, stress: 10 } }) },
    ] },
  { id: 'bd.aug75', icon: '📻', title: '15 August 1975', when: W(['BD'], 1975, 1975, 12),
    text: 'Before dawn, majors with tanks killed Sheikh Mujibur Rahman and most of his family at Road 32, Dhanmondi. The radio announces martial law.',
    options: [
      { id: 'quiet', label: '🤐 Stay off the streets', effect: L('You stayed home. There were three more coups before the year was out.', '🤐', { stats: { stress: 8 } }) },
    ] },
  { id: 'bd.ershad', icon: '✊', title: 'December 1990', when: W(['BD'], 1990, 1990, 16),
    text: 'The students, the Awami League and the BNP are on the streets together; the hartal has shut the country. General Ershad says he will resign.',
    options: [
      { id: 'march', label: '✊ Join the movement', effect: L('Ershad resigned on 6 December. The election of February 1991 was the freest the country had seen.', '✊', { stats: { happiness: 6 } }) },
      { id: 'home', label: '🏠 Wait for the hartal to end', effect: L('You waited at home. Democracy came back anyway.', '🏠') },
    ] },
  { id: 'bd.july2024', icon: '🩸', title: 'The July Uprising', when: W(['BD'], 2024, 2024, 14),
    text: 'The students\' protest against the job quotas has become a rising against Sheikh Hasina. The internet is off; the police are firing on the crowds.',
    options: [
      { id: 'march', label: '✊ March on Ganabhaban', effect: L('On 5 August the Prime Minister fled to India by helicopter. Hundreds had died; Muhammad Yunus came home to lead an interim government.', '✊', { stats: { stress: 15, happiness: 5 }, risk: [0.1, 'You were shot with pellets.', { health: -15 }] }) },
      { id: 'home', label: '🏠 Stay inside', effect: L('You stayed inside through the curfew, with no internet.', '🏠', { stats: { stress: 10 } }) },
    ] },
  // ---- The Philippines ----
  { id: 'ph.1898', icon: '🇵🇭', title: 'Kawit, 12 June 1898', when: W(['PH'], 1898, 1898, 12),
    text: 'From the window of his house at Kawit, General Aguinaldo has proclaimed the independence of the Philippines from Spain. The Americans, who sank the Spanish fleet in Manila Bay, have other plans.',
    options: [
      { id: 'join', label: '🎖️ Join the revolutionary army', if: male, effect: L('You fought the Spanish, then from 1899 the Americans, until Aguinaldo was captured in 1901.', '🎖️', { stats: { stress: 15 }, risk: [0.2, 'You were wounded in the fighting.', { health: -20 }] }) },
      { id: 'home', label: '🏠 Stay in the barrio', effect: L('You stayed in the barrio. The Americans came anyway.', '🏠') },
    ] },
  { id: 'ph.commonwealth', icon: '🏛️', title: 'The Commonwealth', when: W(['PH'], 1935, 1935, 14),
    text: 'Quezon is inaugurated President of the Commonwealth of the Philippines on the steps of the Legislative Building. Ten years, and then independence.',
    options: [
      { id: 'watch', label: '🎉 Join the crowds in Manila', effect: L('You watched the inauguration from the crowd on the Luneta.', '🎉', { stats: { happiness: 3 } }) },
    ] },
  { id: 'ph.bataan', icon: '🪖', title: 'Bataan', when: W(['PH'], 1942, 1942, 16, 45),
    text: 'Manila has fallen. The Filipino and American troops are starving on the Bataan peninsula, and in April they surrender. The prisoners are marched north to Camp O\'Donnell.',
    options: [
      { id: 'guerrilla', label: '⛰️ Join the guerrillas in the hills', effect: L('You joined a guerrilla band. MacArthur came back at Leyte in 1944.', '⛰️', { stats: { stress: 15 }, risk: [0.2, 'The Kempeitai caught you.', { health: -25 }] }) },
      { id: 'endure', label: '🍚 Keep your family fed', effect: L('You lived on the "Mickey Mouse money" the Japanese printed, which bought less every month.', '🍚', { stats: { stress: 10, health: -5 } }) },
    ] },
  { id: 'ph.martial', icon: '📻', title: 'Proclamation 1081', when: W(['PH'], 1972, 1972, 15),
    text: 'President Marcos has put the whole country under martial law. The newspapers are closed, the Congress padlocked, Senator Aquino arrested; there is a curfew from midnight.',
    options: [
      { id: 'quiet', label: '🤐 Keep your head down', effect: L('You kept your head down. Martial law lasted until 1981.', '🤐', { stats: { stress: 6 } }) },
      { id: 'resist', label: '✊ Join the underground', effect: L('You joined the underground. Thousands were detained, tortured or "salvaged".', '✊', { stats: { stress: 15 }, risk: [0.2, 'You were detained at Camp Crame.', { health: -15, happiness: -10 }] }) },
    ] },
  { id: 'ph.pinatubo', icon: '🌋', title: 'Pinatubo', when: W(['PH'], 1991, 1991, 8),
    text: 'Mount Pinatubo has erupted, the biggest eruption in a lifetime, and Typhoon Yunya has turned the ash into wet cement on the roofs. Clark Air Base is buried.',
    options: [
      { id: 'evac', label: '🚚 Evacuate the family', effect: L('You evacuated in time. The lahars kept coming for years.', '🚚', { stats: { stress: 10 } }) },
    ] },
  { id: 'ph.haiyan', icon: '🌀', title: 'Yolanda', when: W(['PH'], 2013, 2013, 8),
    text: 'Typhoon Yolanda (Haiyan), the strongest storm ever to make landfall, has hit Leyte and Samar. In Tacloban the storm surge was a wall of water.',
    options: [
      { id: 'help', label: '📦 Pack relief goods', effect: L('You packed relief goods at a DSWD warehouse for weeks. More than six thousand had died.', '📦', { stats: { happiness: 3 } }) },
      { id: 'give', label: '🎁 Give to the relief', effect: L('You gave to the Red Cross appeal.', '🎁', { cost: 100 }) },
    ] },
];
