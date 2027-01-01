/**
 * Egypt, everyday texture: work, the market, home, the street, the mosque and church, school, the
 * news and the seasons, 1850 to today. Each line once a life (Lived.js). Format: see texture/index.js.
 */
import { T, N } from './shape.js';

export const EG_TEXTURE = [
  // work
  T('work', 'eg.tarahil', [1880, 1970], 'The tarahil gangs left the village under their contractor for the big estates, to pick cotton at piece rates and sleep in the fields.'),
  T('work', 'eg.leafworm', [1900, 1990], 'Cotton-worm season: children from the village are hired to pick the infested leaves, row by row, under a foreman with a stick.', { age: [7, 14] }),
  T('work', 'eg.maslaha', [1920, 2026], 'At the government office the clerks drink tea, read the paper, and send you back for one more stamp.', { age: [18, 99] }),
  T('work', 'eg.twojobs', [1975, 2026], 'Your cousin works two jobs: a ministry desk in the morning and a taxi in the afternoon. One salary does not feed a family.', { age: [16, 99] }),
  T('work', 'eg.mahalla', [1930, 2026], 'The Misr spinning mill at Mahalla el-Kubra takes workers from all the villages around; you can hear the shift whistle across the fields.'),
  T('work', 'eg.craft', [1850, 2026], 'In the workshops of the old city the coppersmiths hammer all day, and the apprentices are boys of ten.', { age: [6, 99] }),
  T('work', 'eg.fellah', [1850, 2026], 'Your family\'s village lives by the canal: the sakia turned by a blindfolded buffalo, the shaduf, and the clover for the animals.'),
  // market and prices
  T('market', 'eg.ful', [1885, 1960], 'Ful medames from the cart at the corner for breakfast, with baladi bread and a pinch of cumin, for a few milliemes.'),
  T('market', 'eg.ful2', [1961, 2026], 'Ful and ta\'miyya from the cart at the corner for breakfast; it costs more piastres every year.'),
  T('market', 'eg.koshari', [1914, 2026], 'Koshari from the shop by the station: rice, lentils, macaroni and fried onions under a hot tomato sauce, the cheapest full meal in town.'),
  T('market', 'eg.coop', [1965, 1990], 'The state co-operative store has frozen chickens and cheap oil, if you are in the queue before it opens.', { age: [10, 99] }),
  T('market', 'eg.cloth', [1900, 2026], 'Your mother bargains for the Eid cloth in the market, walks away twice, and gets her price.'),
  T('market', 'eg.meat', [1980, 2026], 'The price of a kilo of meat is the talk of the family. Meat is for Fridays now.', { age: [10, 99] }),
  T('market', 'eg.dollar', [1975, 2003], 'The dollar has two prices: the bank\'s and the one whispered in the shops of Ataba.', { age: [16, 99] }),
  // home and family
  T('home', 'eg.tabliya', [1850, 2000], 'The family eats sitting round the tabliya, the low round table, from shared dishes, bread for a spoon.'),
  T('home', 'eg.zir', [1850, 1980], 'The zir, the porous clay water jar, stands on its frame in the hall; the water comes out cool even in August.'),
  T('home', 'eg.oven', [1850, 1975], 'Bread is baked once a week in the clay oven in the courtyard, the women up before dawn to knead it.'),
  T('home', 'eg.sebou', [1850, 2026], 'A sebou\' for a new baby in the family: seven days old, shaken gently in a sieve, a brass mortar beaten so the baby will not be afraid, and the children carrying candles.'),
  T('home', 'eg.bawwab', [1960, 2026], 'The bawwab, the doorman from Upper Egypt, knows everyone\'s business and carries the gas cylinder up five floors.'),
  T('home', 'eg.basket', [1930, 2026], 'A basket on a rope from the balcony: the grocer below puts in the bread and the change.'),
  T('home', 'eg.shabka', [1920, 2026], 'Wedding talk in the family: the shabka (the bride\'s gold), the flat, the furniture, and who pays for what.', { age: [16, 40] }),
  T('home', 'eg.mulukhiya', [1850, 2026], 'Mulukhiya on Friday, the fried garlic poured in at the last moment with a sharp intake of breath for luck.'),
  // the street
  T('street', 'eg.ahwa0', [1850, 1929], 'At the coffee house a poet with a rebab recites the epic of Abu Zayd al-Hilali, a little more each night.'),
  T('street', 'eg.ahwa', [1930, 2026], 'The ahwa on the corner: tawla and dominoes, the shisha, the radio loud, and the same men every evening.', { age: [12, 99] }),
  T('street', 'eg.sakka', [1850, 1920], 'The sakka, the water carrier, brings the household\'s water in a goatskin and marks the door with chalk for each load.'),
  T('street', 'eg.mawlid', [1850, 2026], 'For the Prophet\'s birthday the sweet shops sell sugar brides for the girls and sugar horsemen for the boys.', { age: [3, 99] }),
  T('street', 'eg.zaynab', [1850, 2026], 'The moulid of Sayyida Zaynab: Sufi orders in procession with their banners, dhikr all night, and swings for the children.'),
  T('street', 'eg.nessim', [1850, 2026], 'Sham el-Nessim: the whole town out in the gardens with fesikh, coloured eggs and green onions, Muslims and Copts alike.'),
  T('street', 'eg.tram', [1896, 1990], 'The tram from Ataba, crowded to the steps, boys riding on the outside for nothing.'),
  T('street', 'eg.microbus', [1985, 2026], 'A microbus driver shouts the destination out of the window; you jump in while it is still moving.'),
  // mosque and church
  T('faith', 'eg.jumua', [1850, 2026], 'Friday prayer: the khutba from the loudspeaker, and the street outside lined with mats for those who could not fit in.', { muslim: true, age: [7, 99] }),
  T('faith', 'eg.rifaat', [1934, 1950], 'Before dawn the radio plays Sheikh Muhammad Rifaat reciting the Qur\'an. Your grandfather says there will never be another voice like it.', { muslim: true }),
  T('faith', 'eg.abdulbasit', [1955, 2026], 'A cassette of Sheikh Abdul Basit reciting plays in the shop, the taxi, the barber\'s.'),
  T('faith', 'eg.coptfast', [1850, 2026], 'The Coptic fasts: no meat, eggs or milk for weeks before Christmas and Easter, and beans every day.', { notMuslim: true }),
  // school
  T('school', 'eg.school', [1955, 2026], 'School: the uniform, the morning line-up and the anthem, and seventy pupils in the class.', { age: [6, 14] }),
  T('school', 'eg.thanawiyya', [1950, 2026], 'The thanawiyya amma, the final school exam, decides everything: which faculty, which life. The whole family studies with you.', { age: [17, 18] }),
  T('school', 'eg.durus', [1975, 2026], 'Private lessons after school with your own teacher, who teaches the real material there, for a fee.', { age: [10, 17] }),
  // news
  T('news', 'eg.voice', [1953, 1967], 'The Voice of the Arabs from Cairo, the announcer\'s voice rising like a sermon, heard from Baghdad to Aden.'),
  T('news', 'eg.nasser', [1954, 1970], 'A speech by Nasser on the radio, hours long; the whole street stops to listen.'),
  T('news', 'eg.heikal', [1957, 1974], 'Al-Ahram on Friday: your father reads Heikal\'s column first, to know what the President thinks.', { age: [10, 99] }),
  T('news', 'eg.dish', [1997, 2026], 'A satellite dish on the roof: Al Jazeera, Gulf soap operas and films all night.'),
  T('news', 'eg.whatsapp', [2012, 2026], 'Your aunt forwards prayers and rumours on WhatsApp to the family group every morning.'),
  // food and seasons
  T('season', 'eg.khamaseen', [1850, 2026], 'The khamaseen: the hot spring wind from the desert, the shutters closed and dust on everything for days.'),
  T('season', 'eg.flood', [1850, 1964], 'In August the Nile flood spread over the basins and the villages stood like islands in a brown sea.'),
  T('season', 'eg.adha', [1850, 2026], 'Eid al-Adha: the sheep tethered on the roof for a week, then the butcher, and a third of the meat to the poor.'),
  T('season', 'eg.alex', [1930, 2026], 'Summer in Alexandria: the whole family in one rented flat, watermelon on the beach, and the corniche at night.', { cls: 'notLow' }),
  T('season', 'eg.kunafa', [1850, 2026], 'Qatayef and kunafa from the corner makers, who appear only for Ramadan.'),
];

export const EG_NEWS = [
  N('eg.n1869', 1869, 'The Suez Canal is opened with fireworks, the Empress Eugénie, and an opera house in Cairo built for the occasion.'),
  N('eg.n1876', 1876, 'Egypt is bankrupt: the Khedive\'s debts are now managed by a European commission, the Caisse de la Dette.'),
  N('eg.n1879', 1879, 'Khedive Ismail is deposed by the Sultan at the Powers\' demand; his son Tawfiq rules in his place.'),
  N('eg.n1898', 1898, 'Kitchener\'s army has taken Omdurman; Sudan is to be ruled jointly by Britain and Egypt.'),
  N('eg.n1902', 1902, 'The first Aswan dam is finished: more water in summer for the cotton.'),
  N('eg.n1914', 1914, 'Britain declares a protectorate over Egypt and deposes the Khedive; the country is ruled under martial law for the war.'),
  N('eg.n1922', 1922, 'Britain declares Egypt independent, with reservations; Fuad becomes king. In November, Carter opens Tutankhamun\'s tomb.'),
  N('eg.n1936', 1936, 'The young King Faruq comes to the throne, and the Anglo-Egyptian treaty is signed.'),
  N('eg.n1942', 1942, 'Rommel is at El Alamein, sixty miles from Alexandria. British tanks surround the palace to force the King\'s choice of government.'),
  N('eg.n1948', 1948, 'War in Palestine: the army is sent in, and comes back defeated, with stories of faulty weapons.'),
  N('eg.n1952', 1952, 'January: Cairo burns. July: the Free Officers take power and King Faruq sails into exile.'),
  N('eg.n1956', 1956, 'Nasser nationalises the Suez Canal. Britain, France and Israel invade, and are made to withdraw.'),
  N('eg.n1958', 1958, 'Egypt and Syria unite as the United Arab Republic.'),
  N('eg.n1961', 1961, 'The July Laws nationalise the banks, the big firms and the press; Syria breaks away from the union.'),
  N('eg.n1967', 1967, 'Six days in June: Sinai lost, the air force destroyed on the ground. Nasser resigns, and the crowds bring him back.'),
  N('eg.n1970', 1970, 'Nasser is dead. Five million people follow the coffin through Cairo.'),
  N('eg.n1979', 1979, 'Sadat signs a peace treaty with Israel; the Arab League expels Egypt and moves to Tunis.'),
  N('eg.n1981', 1981, 'Sadat is shot at the October parade. Hosni Mubarak becomes president, and the emergency law begins.'),
  N('eg.n1992', 1992, 'An earthquake in October: old buildings in Cairo collapse, schools among them.'),
  N('eg.n1997', 1997, 'Gunmen kill fifty-eight tourists at Hatshepsut\'s temple at Luxor.'),
  N('eg.n2011', 2011, 'Eighteen days in Tahrir Square, and Mubarak is gone.'),
  N('eg.n2012', 2012, 'Mohamed Morsi of the Muslim Brotherhood is elected president.'),
  N('eg.n2015', 2015, 'A second channel of the Suez Canal opens, dug in a year.'),
  N('eg.n2023', 2023, 'Inflation passes thirty per cent, and the pound falls again.'),
];
