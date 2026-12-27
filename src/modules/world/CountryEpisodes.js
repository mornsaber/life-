/**
 * Moments for the most-played countries that had too few of their own: India, Japan, Russia,
 * Mexico, Egypt, Iran, Turkey, Poland and Italy. Same shape as MoreEpisodes (merged into
 * LivingHistory.ALL_EPISODES); effects: { log, icon, stats, cost, earn, risk, emigrate }.
 * Amounts are today's dollars, priced for the era and country when spent.
 */
import { IR_EG_VN_EPISODES } from './IrEgVnEpisodes.js';
import { TR_TH_PK_BD_PH_EPISODES } from './TrThPkBdPhEpisodes.js';
import { ANDES_AEGEAN_EPISODES } from './AndesAegeanEpisodes.js';
const cc = (s) => s.character.countryId ?? 'US';
const age = (s) => s.character.age;
const male = (s) => s.character.gender !== 'female';
const W = (ccs, from, to, min = 16, max = 99) => (s, y) => ccs.includes(cc(s)) && y >= from && y <= to && age(s) >= min && age(s) <= max;
const L = (log, icon, more = {}) => ({ log, icon, ...more });

export const COUNTRY_EPISODES = [
  // ---- India ----
  { id: 'in.swadeshi', icon: '🧵', title: 'Swadeshi', when: W(['IN', 'BD'], 1905, 1908, 14),
    text: 'Curzon has partitioned Bengal. The answer is swadeshi: burn your Manchester cloth, buy Indian, boycott British goods. Bonfires in the squares.',
    options: [
      { id: 'burn', label: '🔥 Throw your foreign cloth on the fire', effect: L('You burned your best English coat in the square and wore coarse khadi after.', '🔥', { stats: { happiness: 4 } }) },
      { id: 'trade', label: '🏪 Stock Indian goods in the shop', effect: L('You switched to Bombay mill cloth and Indian matches. Business was good.', '🏪', { earn: 600 }) },
      { id: 'no', label: '🤐 Stay out of politics', effect: L('You kept your head down; your cousins called you a loyalist.', '🤐') },
    ] },
  { id: 'in.amritsar', icon: '🩸', title: 'Jallianwala Bagh', when: W(['IN', 'PK'], 1919, 1919, 12),
    text: 'April: General Dyer\'s soldiers fired into a crowd in a walled garden in Amritsar until their ammunition ran out. Hundreds dead. The Punjab is under martial law; Indians are made to crawl down one street.',
    options: [
      { id: 'protest', label: '✊ Join the protests', effect: L('You marched, and were beaten with lathis. Tagore gave back his knighthood.', '✊', { stats: { stress: 6 }, risk: [0.15, 'You were arrested under martial law.', { happiness: -8 }] }) },
      { id: 'mourn', label: '🕯️ Mourn quietly', effect: L('You lit a lamp for the dead. Something in the country changed that year.', '🕯️') },
    ] },
  { id: 'in.green', icon: '🌾', title: 'The Green Revolution', when: W(['IN', 'PK'], 1967, 1975, 18),
    text: 'New dwarf wheat from Mexico, fertiliser, tube wells: the Punjab\'s harvests are doubling. The village moneylender has a new rival in the cooperative bank.',
    options: [
      { id: 'adopt', label: '🌾 Plant the new seed', effect: L('Your yield doubled in three years. You bought a tractor on credit.', '🌾', { earn: 1500 }) },
      { id: 'wait', label: '🐂 Stick with the old ways', effect: L('Your neighbours got rich. You got a smaller share of a bigger market.', '🐂') },
    ] },
  { id: 'in.mandal', icon: '📜', title: 'Mandal', when: W(['IN'], 1990, 1990, 16, 30),
    text: 'The government will reserve 27% of central government jobs for the "Other Backward Classes". Upper-caste students are burning themselves in protest; others are celebrating.',
    options: [
      { id: 'march', label: '✊ March', effect: L('You marched. Which side depended on your caste, as everyone knew.', '✊') },
      { id: 'study', label: '📚 Study for the exams', effect: L('You went back to the coaching centre and the civil service exam.', '📚', { stats: { smarts: 2 } }) },
    ] },
  { id: 'in.liberalisation', icon: '📈', title: '1991', when: W(['IN'], 1991, 1993, 18, 50),
    text: 'India nearly ran out of foreign exchange and flew its gold to London. Now Manmohan Singh is dismantling the licence raj. Multinationals are coming.',
    options: [
      { id: 'private', label: '💼 Leave government service for a private firm', effect: L('You left a safe job for a multinational in Bangalore. Your father thought you had lost your mind.', '💼', { earn: 1200 }) },
      { id: 'stay', label: '🏛️ Keep the safe job', effect: L('You kept the government job, the pension and the quarters.', '🏛️') },
    ] },
  { id: 'in.1984', icon: '🔥', title: 'November 1984', when: W(['IN'], 1984, 1984, 10),
    text: 'Mrs Gandhi has been shot by her Sikh bodyguards. In Delhi, mobs with voter lists are hunting Sikhs; the police watch.',
    options: [
      { id: 'hide', label: '🏠 Hide a Sikh family', effect: L('You hid your Sikh neighbours in the attic for three days. The mob passed the house twice.', '🏠', { stats: { stress: 10, happiness: 4 } }) },
      { id: 'indoors', label: '🚪 Stay indoors', effect: L('You kept your doors locked and the radio on. Three thousand dead in Delhi.', '🚪', { stats: { stress: 6 } }) },
    ] },
  // ---- Japan ----
  { id: 'jp.ampo', icon: '📣', title: 'Anpo', when: W(['JP'], 1960, 1960, 16, 35),
    text: 'The security treaty with America is being forced through the Diet. Hundreds of thousands surround it; Zengakuren students storm the gates; a student, Kanba Michiko, is killed.',
    options: [
      { id: 'march', label: '✊ Join the demonstration', effect: L('You marched around the Diet every night for a month. The treaty passed anyway.', '✊', { stats: { stress: 4 } }) },
      { id: 'no', label: '🏢 Go to work', effect: L('You went to work. The prime minister resigned; the boom went on.', '🏢') },
    ] },
  { id: 'jp.olympics', icon: '🏟️', title: 'Tokyo 1964', when: W(['JP'], 1964, 1964, 6),
    text: 'The Shinkansen opens ten days before the Olympics. The world is watching Tokyo, rebuilt.',
    options: [
      { id: 'watch', label: '📺 Buy a colour television', effect: L('You bought a colour set for the Games. The whole street came to watch the women\'s volleyball final.', '📺', { cost: 400, stats: { happiness: 5 } }) },
      { id: 'train', label: '🚄 Ride the bullet train', effect: L('Tokyo to Osaka in four hours. It felt like the future.', '🚄', { cost: 60, stats: { happiness: 4 } }) },
    ] },
  { id: 'jp.salaryman', icon: '🍶', title: 'Company Man', when: (s, y) => cc(s) === 'JP' && y >= 1960 && y <= 1990 && age(s) >= 24 && age(s) <= 45 && Boolean(s.career?.job),
    text: 'The section chief expects everyone at the izakaya after work, again. The last train is at midnight.',
    options: [
      { id: 'go', label: '🍶 Go drinking with the section', effect: L('Nomikai, karaoke, the last train. Your wife put your dinner in the fridge.', '🍶', { cost: 80, stats: { health: -2 } }) },
      { id: 'home', label: '🏠 Go home to your family', effect: L('You went home. At the next review, the section chief remembered.', '🏠', { stats: { happiness: 3 } }) },
    ] },
  { id: 'jp.bubble', icon: '🫧', title: 'The Bubble', when: W(['JP'], 1987, 1990, 22, 60),
    text: 'The land under the Imperial Palace is worth more than California. Everyone is buying shares and golf-club memberships with borrowed money.',
    options: [
      { id: 'buy', label: '📈 Buy into the boom', effect: L('You bought. When the Nikkei fell from 39,000 it kept falling for twenty years.', '📈', { cost: 2000, stats: { stress: 6 } }) },
      { id: 'no', label: '🏦 Keep it in the postal savings', effect: L('You kept your savings in the post office at almost no interest. Twenty years later that looked wise.', '🏦') },
    ] },
  { id: 'jp.kobe', icon: '🏚️', title: 'Kobe, 1995', when: W(['JP'], 1995, 1995, 8),
    text: 'January: the Great Hanshin earthquake. Kobe\'s expressway lies on its side. Then in March, sarin gas on the Tokyo subway.',
    options: [
      { id: 'volunteer', label: '🤝 Volunteer in Kobe', effect: L('You went to Kobe with a million other volunteers, the year Japan discovered volunteering.', '🤝', { stats: { happiness: 4 } }) },
      { id: 'no', label: '📺 Watch from afar', effect: L('You watched on television and gave to the collection at work.', '📺', { cost: 50 }) },
    ] },
  { id: 'jp.tohoku', icon: '🌊', title: '3.11', when: W(['JP'], 2011, 2011, 6),
    text: 'The ground shook for six minutes. Then the tsunami, and the reactors at Fukushima Daiichi.',
    options: [
      { id: 'help', label: '🤝 Go north to help', effect: L('You shovelled mud in Ishinomaki for two weeks.', '🤝', { stats: { happiness: 3 } }) },
      { id: 'leave', label: '🚄 Take the children west', effect: L('You took the children to relatives in Osaka until the radiation readings came down.', '🚄', { cost: 300 }) },
    ] },
  // ---- Russia ----
  { id: 'ru.bloodySunday', icon: '❄️', title: 'Bloody Sunday', when: W(['RU'], 1905, 1905, 14),
    text: 'January: Father Gapon led the workers to the Winter Palace with icons and a petition to the Tsar. The Guards fired. Now there are strikes everywhere, and soviets.',
    options: [
      { id: 'strike', label: '✊ Join the strike', effect: L('You struck for six weeks. The October Manifesto promised a Duma.', '✊', { stats: { stress: 6 }, risk: [0.1, 'The Cossacks broke up the meeting with whips.', { health: -8 }] }) },
      { id: 'no', label: '🏠 Keep working', effect: L('You kept working. The foreman wrote down who didn\'t.', '🏠') },
    ] },
  { id: 'ru.nep', icon: '🛒', title: 'NEP', when: W(['RU', 'UA'], 1922, 1927, 18),
    text: 'Lenin\'s New Economic Policy: small trade is legal again. The "Nepmen" are opening shops and cafés.',
    options: [
      { id: 'trade', label: '🛒 Open a stall', effect: L('You traded for five good years. In 1928 the tax inspectors came, and you were a "class enemy".', '🛒', { earn: 800, risk: [0.2, 'You were exiled as a Nepman.', { happiness: -10 }] }) },
      { id: 'party', label: '☭ Join the Komsomol instead', effect: L('You joined the Komsomol and went to the workers\' faculty.', '☭', { stats: { smarts: 2 } }) },
    ] },
  { id: 'ru.terror', icon: '🚪', title: '1937', when: W(['RU', 'UA', 'BY', 'KZ', 'GE'], 1937, 1938, 18),
    text: 'The black cars come at night. A colleague has been arrested as an "enemy of the people", and the Party meeting wants denunciations.',
    options: [
      { id: 'denounce', label: '🗣️ Speak against him at the meeting', effect: L('You spoke against him. You kept your job. He got ten years without the right of correspondence, which meant a bullet.', '🗣️', { stats: { happiness: -10 } }) },
      { id: 'silent', label: '🤐 Say nothing', effect: L('You said nothing, and kept a packed suitcase by the door for a year.', '🤐', { stats: { stress: 10 }, risk: [0.08, 'They came for you too: ten years in Kolyma.', { health: -25, happiness: -25 }] }) },
    ] },
  { id: 'ru.virgin', icon: '🌾', title: 'The Virgin Lands', when: W(['RU', 'UA', 'BY'], 1954, 1958, 17, 30),
    text: 'Khrushchev is calling young people to plough the steppe of Kazakhstan: tents, tractors, and a Komsomol putyovka.',
    options: [
      { id: 'go', label: '🚜 Go east', effect: L('You lived in a tent on the steppe and brought in the 1956 harvest.', '🚜', { stats: { fitness: 3, happiness: 3 } }) },
      { id: 'stay', label: '🏙️ Stay', effect: L('You stayed home. Half your class went.', '🏙️') },
    ] },
  { id: 'ru.queue', icon: '🧾', title: 'The Queue', when: W(['RU', 'UA', 'BY'], 1970, 1990, 18),
    text: 'They\'ve "thrown out" Finnish boots at the department store. The queue is already round the block.',
    options: [
      { id: 'queue', label: '⏳ Join the queue', effect: L('Four hours. You got the last pair, two sizes too big, and traded them for coffee.', '⏳', { cost: 40 }) },
      { id: 'blat', label: '🤝 Use blat', effect: L('Your friend in the store put a pair aside for you. You owe her a favour.', '🤝', { cost: 60 }) },
    ] },
  { id: 'ru.1991', icon: '🛡️', title: 'August 1991', when: W(['RU'], 1991, 1991, 16),
    text: 'The hardliners have arrested Gorbachev. Tanks in Moscow, Swan Lake on every channel. Yeltsin is on a tank outside the White House.',
    options: [
      { id: 'barricade', label: '🛡️ Go to the barricades', effect: L('You stood at the barricades for three nights. The tanks turned round.', '🛡️', { stats: { happiness: 6 } }) },
      { id: 'home', label: '📺 Watch Swan Lake', effect: L('You stayed home. By Christmas there was no Soviet Union.', '📺') },
    ] },
  // ---- Mexico ----
  { id: 'mx.cristero', icon: '✝️', title: 'The Cristero War', when: W(['MX'], 1926, 1929, 15),
    text: 'The government has closed the churches; the priests are in hiding. In Jalisco the Cristeros are fighting under the banner of Christ the King.',
    options: [
      { id: 'fight', label: '✝️ Join the Cristeros', effect: L('"¡Viva Cristo Rey!" You fought in the hills until the arreglos of 1929.', '✝️', { risk: [0.2, 'You were wounded in a skirmish with the federales.', { health: -15 }] }) },
      { id: 'mass', label: '🕯️ Hide a priest for secret Masses', effect: L('Masses at night in your kitchen.', '🕯️', { stats: { stress: 8 } }) },
      { id: 'no', label: '🤐 Stay out of it', effect: L('You stayed out of it.', '🤐') },
    ] },
  { id: 'mx.oil', icon: '🛢️', title: '18 March 1938', when: W(['MX'], 1938, 1938, 10),
    text: 'Cárdenas has nationalised the foreign oil companies. To pay the compensation, women are bringing their wedding rings and chickens to the Palacio de Bellas Artes.',
    options: [
      { id: 'give', label: '💍 Give something', effect: L('You gave what you could. It became a national holiday.', '💍', { cost: 50, stats: { happiness: 5 } }) },
      { id: 'watch', label: '🇲🇽 Cheer in the Zócalo', effect: L('You cheered in the Zócalo with two hundred thousand others.', '🇲🇽', { stats: { happiness: 4 } }) },
    ] },
  { id: 'mx.tlatelolco', icon: '🩸', title: 'Tlatelolco', when: W(['MX'], 1968, 1968, 15, 30),
    text: '2 October, ten days before the Olympics: the students are rallying in the Plaza of the Three Cultures. Flares fall from a helicopter.',
    options: [
      { id: 'go', label: '✊ Go to the rally', effect: L('The army and the Olympia battalion opened fire. You ran. Nobody would say how many died.', '🩸', { stats: { stress: 15 }, risk: [0.08, 'You were taken to Military Camp One.', { health: -10, happiness: -15 }] }) },
      { id: 'no', label: '🏠 Stay home', effect: L('You stayed home. The newspapers said there had been a shoot-out with "agitators".', '🏠') },
    ] },
  { id: 'mx.peso', icon: '📉', title: 'The Tequila Crisis', when: W(['MX'], 1995, 1995, 20),
    text: 'The peso has lost half its value since December. Interest on your loans is 100%. Banks are repossessing houses.',
    options: [
      { id: 'barzon', label: '✊ Join El Barzón debtors\' movement', effect: L('You marched with El Barzón; the banks restructured some loans.', '✊') },
      { id: 'north', label: '🧭 Go north for work', effect: L('You went to work in the United States and sent the money home.', '🧭', { emigrate: 'US' }) },
      { id: 'endure', label: '💸 Tighten your belt', effect: L('You sold the car and held on.', '💸', { cost: 500 }) },
    ] },
  // ---- Egypt ----
  { id: 'eg.1919', icon: '🇪🇬', title: 'The 1919 Revolution', when: W(['EG'], 1919, 1919, 14),
    text: 'The British have exiled Saad Zaghlul to Malta. Students, lawyers, peasants, and women in veils are marching together; crescent and cross on one flag.',
    options: [
      { id: 'march', label: '✊ March', effect: L('You marched behind Huda Sha\'arawi\'s women. Egypt got its independence, of a sort, in 1922.', '✊', { stats: { happiness: 4 }, risk: [0.1, 'British soldiers fired on the crowd.', { health: -15 }] }) },
      { id: 'no', label: '🏠 Stay home', effect: L('You stayed home.', '🏠') },
    ] },
  { id: 'eg.cairoFire', icon: '🔥', title: 'Black Saturday', when: W(['EG'], 1952, 1952, 10),
    text: 'January: after the British killed fifty policemen at Ismailia, Cairo is burning: Shepheard\'s Hotel, the cinemas, the Turf Club. In July the Free Officers take power.',
    options: [
      { id: 'watch', label: '📻 Listen to the radio', effect: L('In July the radio announced the Free Officers\' movement. The King sailed away on his yacht.', '📻') },
      { id: 'cheer', label: '🎉 Cheer the officers', effect: L('You cheered Neguib and Nasser in Tahrir Square.', '🎉', { stats: { happiness: 4 } }) },
    ] },
  { id: 'eg.dam', icon: '🏗️', title: 'The High Dam', when: W(['EG'], 1960, 1970, 18, 45),
    text: 'The Aswan High Dam: Soviet engineers, tens of thousands of workers, and the Nubian villages to be flooded.',
    options: [
      { id: 'work', label: '🏗️ Work on the dam', effect: L('You worked on the dam for three years in the heat.', '🏗️', { earn: 800, stats: { fitness: 2 } }) },
      { id: 'no', label: '🏠 Stay home', effect: L('You stayed home and read about it in Al-Ahram.', '🏠') },
    ] },
  { id: 'eg.naksa', icon: '🕯️', title: 'The Setback', when: W(['EG'], 1967, 1967, 10),
    text: 'June: the air force destroyed on the ground in a morning. Sinai lost in six days. Nasser resigns on television; millions in the streets beg him to stay.',
    options: [
      { id: 'streets', label: '🗣️ Go into the streets for Nasser', effect: L('You went out into the streets with everyone, weeping. He stayed.', '🗣️', { stats: { happiness: -5 } }) },
      { id: 'home', label: '🏠 Stay home in shock', effect: L('You stayed home. The radio had said all week that we were winning.', '🏠', { stats: { happiness: -8 } }) },
    ] },
  { id: 'eg.infitah', icon: '🏦', title: 'Infitah', when: W(['EG'], 1974, 1980, 18, 50),
    text: 'Sadat\'s "open door": foreign banks, imports, and a new class of fat cats. A cousin has a visa for the Gulf.',
    options: [
      { id: 'gulf', label: '✈️ Go to work in the Gulf', effect: L('You worked in Kuwait for six years and came home to build a house with a second floor.', '✈️', { earn: 3000 }) },
      { id: 'stay', label: '🏛️ Stay in your government job', effect: L('You kept the government job; it paid less each year.', '🏛️') },
    ] },
  // ---- Iran ----
  { id: 'ir.constitution', icon: '📜', title: 'The Constitutional Revolution', when: W(['IR'], 1906, 1906, 15),
    text: 'Merchants and clerics have taken sanctuary in the British legation garden, fourteen thousand of them, until the Shah grants a parliament.',
    options: [
      { id: 'bast', label: '⛺ Join the sit-in', effect: L('You sat in the legation garden for weeks. The Shah granted the Majlis.', '⛺', { stats: { happiness: 4 } }) },
      { id: 'no', label: '🏪 Keep the shop open', effect: L('You kept the shop open while the bazaar was shut.', '🏪', { earn: 200 }) },
    ] },
  { id: 'ir.mosaddegh', icon: '🛢️', title: 'Mosaddegh', when: W(['IR'], 1951, 1953, 15),
    text: 'Mosaddegh has nationalised the oil. In August 1953 the CIA and MI6 pay crowds to march; the Shah comes back.',
    options: [
      { id: 'support', label: '✊ March for Mosaddegh', effect: L('You marched for Mosaddegh. After the coup, his supporters were arrested.', '✊', { risk: [0.15, 'You were arrested after the coup.', { happiness: -10 }] }) },
      { id: 'no', label: '🤐 Keep out of it', effect: L('You kept out of it.', '🤐') },
    ] },
  { id: 'ir.white', icon: '🌾', title: 'The White Revolution', when: W(['IR'], 1963, 1970, 15),
    text: 'The Shah\'s land reform, the vote for women, the literacy corps. The landlords and the mullahs are furious.',
    options: [
      { id: 'corps', label: '📚 Join the Literacy Corps', effect: L('You taught in a village as a Literacy Corps conscript.', '📚', { stats: { smarts: 2, happiness: 3 } }) },
      { id: 'no', label: '🏠 Carry on', effect: L('You carried on.', '🏠') },
    ] },
  { id: 'ir.unveiling', icon: '🧕', title: 'Kashf-e Hijab', when: W(['IR'], 1936, 1936, 12),
    text: 'Reza Shah has banned the chador. Police are pulling veils off women in the street; officials must bring their wives to receptions unveiled.',
    options: [
      { id: 'comply', label: '👒 Go out in a European hat', effect: L('You went out in a hat and a coat. Your mother didn\'t leave the house for five years.', '👒') },
      { id: 'home', label: '🏠 Stay indoors', effect: L('You stayed indoors rather than go out bareheaded, as many women did until 1941.', '🏠', { stats: { happiness: -4 } }) },
    ] },
  { id: 'ir.green', icon: '💚', title: 'Where Is My Vote?', when: W(['IR'], 2009, 2009, 16),
    text: 'The election has been called for Ahmadinejad before the count could be finished. Three million people are marching silently down Azadi Street wearing green.',
    options: [
      { id: 'march', label: '💚 March in silence', effect: L('You marched. The Basij came at night on motorbikes. Neda Agha-Soltan was shot on camera.', '💚', { stats: { stress: 10 }, risk: [0.15, 'You were taken to Kahrizak detention centre.', { health: -15, happiness: -15 }] }) },
      { id: 'roof', label: '🌙 Shout "Allahu Akbar" from the rooftop at night', effect: L('Every night at ten, the rooftops of Tehran shouted.', '🌙', { stats: { stress: 4 } }) },
    ] },
  // ---- Turkey ----
  { id: 'tr.surname', icon: '🪪', title: 'The Surname Law', when: W(['TR'], 1934, 1934, 10),
    text: 'Every citizen must take a surname. The registrar is waiting; the neighbours have taken all the good ones.',
    options: [
      { id: 'trade', label: '🔨 Take your trade as a name', effect: L('You became "Demirci", the smith. Your cousins became "Yılmaz".', '🪪') },
      { id: 'proud', label: '🦅 Choose something heroic', effect: L('You chose "Öztürk", the pure Turk, like half the country.', '🦅') },
    ] },
  { id: 'tr.varlik', icon: '💰', title: 'The Wealth Tax', when: W(['TR'], 1942, 1943, 18),
    text: 'The Varlık Vergisi: a wartime tax assessed by committees, and non-Muslims are charged five or ten times as much. Those who can\'t pay go to the labour camp at Aşkale.',
    options: [
      { id: 'pay', label: '💸 Pay it', effect: L('You paid it. If you were Greek, Armenian or Jewish, it took the business.', '💸', { cost: 1500 }) },
      { id: 'sell', label: '🏪 Sell the shop to pay', effect: L('You sold the shop at a fraction of its value to a Muslim buyer the committee knew.', '🏪', { stats: { happiness: -8 } }) },
    ] },
  { id: 'tr.istanbul1955', icon: '🔥', title: 'The September Events', when: W(['TR'], 1955, 1955, 10),
    text: 'A false report that Atatürk\'s birthplace in Salonika was bombed: mobs are smashing the Greek shops, churches and cemeteries of Istanbul.',
    options: [
      { id: 'shelter', label: '🏠 Shelter a Greek family', effect: L('You hid the Greek family upstairs while the mob went down the street.', '🏠', { stats: { stress: 8, happiness: 4 } }) },
      { id: 'indoors', label: '🚪 Stay indoors', effect: L('You stayed indoors. Within ten years most of the city\'s Greeks had left.', '🚪') },
    ] },
  { id: 'tr.coup1980', icon: '🪖', title: '12 September', when: W(['TR'], 1980, 1980, 15),
    text: 'The army has taken power to end the street war between left and right. Curfew, mass arrests, the Diyarbakır prison.',
    options: [
      { id: 'quiet', label: '🤐 Keep quiet', effect: L('You burned your books and kept quiet.', '🤐') },
      { id: 'leftist', label: '📕 Keep your political ties', effect: L('Your old comrades were being picked up.', '📕', { risk: [0.2, 'You were detained and tortured in Mamak.', { health: -15, happiness: -15 }] }) },
    ] },
  // ---- Poland ----
  { id: 'pl.1920', icon: '⚔️', title: 'The Miracle on the Vistula', when: (s, y) => cc(s) === 'PL' && y === 1920 && age(s) >= 17 && age(s) <= 40 && male(s),
    text: 'The Red Army is at the gates of Warsaw. Volunteers are being called up.',
    options: [
      { id: 'volunteer', label: '🎖️ Volunteer', effect: L('You fought on the Vistula. The Bolsheviks were thrown back.', '🎖️', { stats: { stress: 8 }, risk: [0.15, 'You were wounded at Radzymin.', { health: -20 }] }) },
      { id: 'no', label: '🏠 Wait to be called', effect: L('You waited. Warsaw held.', '🏠') },
    ] },
  { id: 'pl.katyn', icon: '🕯️', title: 'Katyń', when: W(['PL'], 1943, 1943, 12),
    text: 'The Germans announce they have found mass graves of Polish officers in the Katyń forest, shot by the NKVD in 1940. Your family has had no letter from the camp since then.',
    options: [
      { id: 'grieve', label: '🕯️ Grieve, and say nothing', effect: L('Under the communists it was a lie to say who did it. You said nothing for fifty years.', '🕯️', { stats: { happiness: -6 } }) },
    ] },
  { id: 'pl.march68', icon: '📚', title: 'March 1968', when: W(['PL'], 1968, 1968, 15),
    text: 'Students protesting the banning of a play are beaten; the Party blames "Zionists". Jewish Poles are being purged from their jobs and pushed to emigrate.',
    options: [
      { id: 'protest', label: '✊ Join the students', effect: L('You marched at the university. The ORMO "workers\' activists" beat you with clubs.', '✊', { stats: { stress: 8 } }) },
      { id: 'quiet', label: '🤐 Keep quiet', effect: L('You kept quiet. Thirteen thousand Jews left Poland with one-way travel documents.', '🤐') },
    ] },
  { id: 'pl.pope', icon: '⛪', title: 'Nine Days', when: W(['PL'], 1979, 1979, 8),
    text: 'June: the Polish Pope has come home. A million people on Victory Square: "Let your Spirit descend and renew the face of the earth. This land."',
    options: [
      { id: 'mass', label: '⛪ Go to the Mass', effect: L('You stood in the crowd. People who were there say Solidarity began that week.', '⛪', { stats: { happiness: 8 } }) },
      { id: 'tv', label: '📺 Watch on television', effect: L('The state television showed only the Pope, never the crowd.', '📺', { stats: { happiness: 3 } }) },
    ] },
  { id: 'pl.1989', icon: '🗳️', title: 'June 1989', when: W(['PL'], 1989, 1989, 18),
    text: 'The first partly free election: Solidarity\'s candidates have their photo with Lech Wałęsa on every poster.',
    options: [
      { id: 'vote', label: '🗳️ Vote, and cross out every Party name', effect: L('Solidarity won every seat it could. By September Poland had a non-communist prime minister.', '🗳️', { stats: { happiness: 8 } }) },
    ] },
  { id: 'pl.balcerowicz', icon: '💸', title: 'Shock Therapy', when: W(['PL'], 1990, 1991, 18),
    text: 'The Balcerowicz plan: prices freed overnight, the zloty convertible, the state factories on their own. Inflation is 600%; the shops are suddenly full.',
    options: [
      { id: 'trade', label: '🛒 Trade at the Stadium market', effect: L('You sold jeans from a camp bed at the Tenth-Anniversary Stadium, the biggest market in Europe.', '🛒', { earn: 800 }) },
      { id: 'job', label: '🏭 Hold onto your factory job', effect: L('The factory was "restructured". Unemployment reached 16%.', '🏭', { stats: { stress: 6 } }) },
      { id: 'west', label: '🧭 Go to work in Germany', effect: L('You picked asparagus in Germany every spring.', '🧭', { earn: 600 }) },
    ] },
  { id: 'pl.september', icon: '✈️', title: 'September 1939', when: (s, y) => cc(s) === 'PL' && y === 1939 && Boolean(s.era?.events?.ww2) && age(s) >= 12,
    text: 'The German armies crossed the border on the first; on the seventeenth the Red Army came from the east. The roads are full of refugees and the Luftwaffe is bombing them.',
    options: [
      { id: 'stay', label: '🏠 Stay at home and wait', effect: L('You stayed. The occupation began with a list of hostages pasted on the walls.', '🏠', { stats: { stress: 12 } }) },
      { id: 'flee', label: '🛤️ Flee east with the crowds', effect: L('You walked east until you met the Soviets coming the other way, and turned back.', '🛤️', { stats: { stress: 15, health: -4 } }) },
      { id: 'fight', label: '🎖️ Report to the army', effect: L('You fought until Warsaw capitulated on the twenty-eighth.', '🎖️', { stats: { stress: 15 }, risk: [0.2, 'You were wounded on the Bzura.', { health: -20 }] }) },
    ] },
  { id: 'pl.smolensk', icon: '🕯️', title: 'Smolensk', when: W(['PL'], 2010, 2010, 12),
    text: 'April: the President\'s plane has crashed in fog at Smolensk, on its way to the Katyń memorial. Ninety-six dead, the head of state and much of the country\'s elite among them. Candles fill the street outside the Presidential Palace.',
    options: [
      { id: 'candle', label: '🕯️ Bring a candle to Krakowskie Przedmieście', effect: L('You stood in the crowd for hours. Within a year the country was arguing about what had happened, and never stopped.', '🕯️', { stats: { happiness: -4 } }) },
      { id: 'home', label: '📺 Watch it on the news', effect: L('You watched the coffins come home on television.', '📺') },
    ] },
  // ---- Ukraine ----
  { id: 'ua.universal', icon: '📜', title: 'The Fourth Universal', when: (s, y) => cc(s) === 'UA' && y === 1918 && Boolean(s.era?.events?.russianRevolution) && age(s) >= 15,
    text: 'The Central Rada in Kyiv has declared the Ukrainian People\'s Republic "independent, subject to no one". The Bolsheviks are marching on the city; students and cadets are going out to meet them at Kruty.',
    options: [
      { id: 'kruty', label: '🎖️ Go with the students to Kruty', effect: L('Three hundred went out against four thousand. You came back; many did not.', '🎖️', { stats: { stress: 12 }, risk: [0.25, 'You were wounded at Kruty.', { health: -20 }] }) },
      { id: 'home', label: '🏠 Stay off the streets', effect: L('Kyiv changed hands five times that year. You learned to keep several flags in a drawer.', '🏠', { stats: { stress: 6 } }) },
    ] },
  { id: 'ua.referendum', icon: '🗳️', title: '1 December 1991', when: (s, y) => cc(s) === 'UA' && y === 1991 && Boolean(s.era?.events?.sovietCollapse) && age(s) >= 18,
    text: 'The referendum on the Act of Declaration of Independence. Even in Crimea and the Donbas the ballots say yes.',
    options: [
      { id: 'yes', label: '✅ Vote "Tak" (yes)', effect: L('Ninety-two per cent voted yes. A week later the Soviet Union was gone.', '🇺🇦', { stats: { happiness: 8 } }) },
      { id: 'no', label: '❌ Vote no', effect: L('You voted no. The country went the other way.', '❌') },
    ] },
  { id: 'ua.orange', icon: '🍊', title: 'The Orange Revolution', when: W(['UA'], 2004, 2004, 16),
    text: 'The run-off was stolen, the exit polls say. Hundreds of thousands are camped on the Maidan in the snow, in orange scarves, and will not go home.',
    options: [
      { id: 'maidan', label: '⛺ Join the tent city on the Maidan', effect: L('You stood in the cold for seventeen days. The Supreme Court ordered the run-off held again, and Yushchenko won it.', '🍊', { stats: { happiness: 6, health: -2 } }) },
      { id: 'home', label: '🏠 Watch it on Channel 5', effect: L('You watched from home. The revolution\'s promises soured within a few years.', '📺') },
    ] },
  { id: 'ua.maidan', icon: '🔥', title: 'The Revolution of Dignity', when: W(['UA'], 2014, 2014, 16),
    text: 'The President refused to sign the agreement with the EU; the students who protested were beaten, and the Maidan rose. Now the snipers are firing from the hotels on Instytutska Street.',
    options: [
      { id: 'maidan', label: '🛡️ Go to the barricades', effect: L('You carried tyres and paving stones. A hundred people were killed; Yanukovych fled to Russia. Then Russia took Crimea, and the war in the Donbas began.', '🛡️', { stats: { stress: 15 }, risk: [0.12, 'You were hit by a rubber bullet on Hrushevskoho Street.', { health: -15 }] }) },
      { id: 'help', label: '🍲 Cook and carry supplies', effect: L('You brought soup, warm clothes and medicine to the Maidan every night.', '🍲', { stats: { happiness: 4 } }) },
      { id: 'no', label: '🤐 Keep out of it', effect: L('You kept out of it. By spring the country was at war.', '🤐') },
    ] },
  { id: 'ua.invasion', icon: '🚨', title: '24 February', when: W(['UA'], 2022, 2022, 8),
    text: 'Explosions before dawn: Russia has invaded from the north, the east and the south. The air-raid sirens do not stop. The trains west are packed; the queues at the recruiting offices are longer.',
    options: [
      { id: 'stay', label: '🏠 Stay, and sleep in the metro', effect: L('You stayed. You learned the sirens, the shelter, the generator, the water in the bathtub.', '🏠', { stats: { stress: 15 } }) },
      { id: 'west', label: '🚆 Take the train west', effect: L('You stood for twenty hours on the evacuation train to Lviv. Then Poland, a borrowed room, a PESEL number.', '🚆', { stats: { stress: 12 }, emigrate: 'PL' }) },
      { id: 'volunteer', label: '🤝 Volunteer: drive, cook, deliver', effect: L('You drove medicine and bulletproof vests to the front for a year.', '🤝', { stats: { stress: 10, happiness: 4 } }) },
    ] },
  // ---- Italy ----
  { id: 'it.march', icon: '⚫', title: 'The March on Rome', when: W(['IT'], 1922, 1922, 15),
    text: 'The Blackshirts are converging on Rome. The King refuses to sign the state of siege, and asks Mussolini to form a government.',
    options: [
      { id: 'join', label: '⚫ Join the Fascists', effect: L('You put on the black shirt. It got you a job at the post office.', '⚫', { earn: 300 }) },
      { id: 'resist', label: '🚩 Stand with the socialists', effect: L('The squadristi made socialists drink castor oil.', '🚩', { risk: [0.2, 'You were beaten by a squad and dosed with castor oil.', { health: -10 }] }) },
      { id: 'no', label: '🤐 Keep out of it', effect: L('You kept out of it, and a Party card became necessary for every job anyway.', '🤐') },
    ] },
  { id: 'it.leggi', icon: '🚫', title: 'The Racial Laws', when: W(['IT'], 1938, 1938, 10),
    text: 'Mussolini\'s racial laws: Jews expelled from schools, universities, the professions, the army, the Party.',
    options: [
      { id: 'help', label: '🤝 Quietly help a Jewish colleague', effect: L('You put your name on the practice so your Jewish partner could keep working.', '🤝', { stats: { stress: 4 } }) },
      { id: 'no', label: '🤐 Look away', effect: L('You looked away.', '🤐') },
    ] },
  { id: 'it.referendum', icon: '🗳️', title: '2 June 1946', when: W(['IT'], 1946, 1946, 21),
    text: 'The referendum: monarchy or republic? And women vote for the first time.',
    options: [
      { id: 'republic', label: '🇮🇹 Republic', effect: L('The republic won, 54 to 46. The King left for Portugal.', '🗳️') },
      { id: 'monarchy', label: '👑 Monarchy', effect: L('The South voted for the King, and lost.', '👑') },
    ] },
  { id: 'it.lead', icon: '💣', title: 'The Years of Lead', when: W(['IT'], 1969, 1980, 16),
    text: 'Piazza Fontana, the Red Brigades, kneecappings, the Bologna station bomb. Aldo Moro\'s body in the boot of a Renault.',
    options: [
      { id: 'careful', label: '🚶 Change your route every day', effect: L('You changed your route to work every day for ten years.', '🚶', { stats: { stress: 6 } }) },
      { id: 'politics', label: '📣 Stay active in politics', effect: L('You stayed in politics. Friends of yours were shot in the legs.', '📣', { stats: { stress: 10 } }) },
    ] },
  { id: 'it.maxi', icon: '⚖️', title: 'The Maxi Trial', when: W(['IT'], 1986, 1992, 16),
    text: 'Falcone and Borsellino have put 475 mafiosi on trial in a bunker in Palermo. In 1992 the Mafia blows them both up.',
    options: [
      { id: 'sheets', label: '🏳️ Hang a sheet from your balcony', effect: L('After Capaci, Palermo hung white sheets from its balconies: "Out with the Mafia".', '🏳️', { stats: { happiness: 3 } }) },
      { id: 'pizzo', label: '🤐 Keep paying the pizzo', effect: L('You kept paying the protection money. Everyone did.', '🤐', { cost: 300 }) },
    ] },
  ...IR_EG_VN_EPISODES,
  ...TR_TH_PK_BD_PH_EPISODES,
  ...ANDES_AEGEAN_EPISODES,
];
