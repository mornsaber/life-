/**
 * Turkey (the Ottoman Empire before 1923), everyday texture and the year's news.
 * Format: texture/shape.js.
 */
import { T, N } from './shape.js';

export const TR_TEXTURE = [
  // work
  T('work', 'tr.kahve', [1850, 2026], 'Men looking for work wait in the coffee house at dawn; the foreman comes by and picks his day labourers.', { who: 'male', age: [12, 99] }),
  T('work', 'tr.gecekondu', [1950, 1995], 'Your relatives from the village built a gecekondu on state land at the city\'s edge, the roof on in one night so it could not be pulled down.'),
  T('work', 'tr.sumerbank', [1935, 1995], 'A job at the Sümerbank mill: a state wage, a lodging, and cheap cloth from the company shop.', { age: [12, 99] }),
  T('work', 'tr.tobacco', [1850, 2026], 'The tobacco harvest in the Aegean: the leaves strung on threads by the whole family and hung to dry under the eaves.'),
  T('work', 'tr.hazelnut', [1850, 2026], 'Hazelnut picking on the Black Sea slopes in August, and the seasonal workers from the east camped by the road.'),
  T('work', 'tr.dolmus', [1935, 2026], 'The dolmuş: the shared taxi that leaves when it is full, and the fare passed forward hand to hand.'),
  T('work', 'tr.simit', [1850, 2026], 'The simit seller with his tray of sesame rings on his head, calling down the street at breakfast.'),
  T('work', 'tr.esnaf', [1850, 2026], 'The tradesmen of the bazaar (esnaf) open their shutters with a prayer, and the first sale of the day is kissed for luck.'),
  // market
  T('market', 'tr.pazar', [1850, 2026], 'The weekly street market: tomatoes, cheese from the village, and cheap socks, the sellers shouting their prices.'),
  T('market', 'tr.inflation', [1975, 2001], 'Inflation: the grocer changes his prices in pencil every week, and your parents talk in millions.', { age: [10, 99] }),
  T('market', 'tr.shortage', [1977, 1980], 'Queues for cooking oil, sugar and cigarettes; the lights go off for hours every evening.', { age: [6, 99] }),
  T('market', 'tr.halkekmek', [1978, 2026], 'Bread from the municipal bakery\'s kiosk, cheaper than the baker\'s.'),
  T('market', 'tr.tea', [1950, 2026], 'Tea, always: from Rize, in tulip glasses, offered in every shop before any business.'),
  T('market', 'tr.coffee', [1850, 1949], 'Thick coffee in small cups, and the grounds turned over on the saucer for your fortune.'),
  T('market', 'tr.lira', [2018, 2026], 'The lira has fallen again; the shopkeepers price in dollars and the rent has doubled.', { age: [12, 99] }),
  // home
  T('home', 'tr.kurban', [1850, 2026], 'Kurban Bayramı: the sheep in the yard for a few days, then the butcher, and the meat divided in three.'),
  T('home', 'tr.ceyiz', [1850, 2026], 'The trousseau (çeyiz): lace, embroidered towels and copper pans in the chest, years of a mother\'s work.'),
  T('home', 'tr.kina', [1850, 2026], 'Kına gecesi, the henna night before a wedding: the women sing the bride\'s farewell until she weeps.'),
  T('home', 'tr.sunnet', [1850, 2026], 'A circumcision feast: the boy in a satin cape and a plumed cap, and a band.'),
  T('home', 'tr.soba', [1850, 2000], 'The soba, the stove in the living room: the only warm room in winter, and coal to carry up in buckets.'),
  T('home', 'tr.trt', [1968, 1989], 'TRT, the one channel: the whole family in front of the Sunday film, and the screen goes off at midnight with the anthem.'),
  T('home', 'tr.tarhana', [1850, 2026], 'Making tarhana in late summer: the paste of yoghurt and tomato spread to dry on cloths on the roof, crumbled for the winter\'s soup.'),
  // street
  T('street', 'tr.muhtar', [1850, 2026], 'The muhtar keeps the neighbourhood\'s register; the night watchman (bekçi) blows his whistle and taps his stick.'),
  T('street', 'tr.karagoz', [1850, 1950], 'Karagöz and Hacivat, the shadow puppets, in the coffee house on Ramadan nights.'),
  T('street', 'tr.hamam', [1850, 1990], 'The hammam on the women\'s day: food, gossip, and mothers looking over other people\'s daughters.'),
  T('street', 'tr.football', [1910, 2026], 'Galatasaray, Fenerbahçe or Beşiktaş: you were born to one, and you cannot change.', { age: [6, 99] }),
  T('street', 'tr.arabesk', [1970, 2005], 'Arabesk from every minibus: Orhan Gencebay and Müslüm Gürses, songs of the city\'s hard luck.'),
  T('street', 'tr.ferry', [1850, 2026], 'The ferry across the Bosphorus: tea and simit, and gulls following the stern for crumbs.'),
  // faith
  T('faith', 'tr.mevlit', [1850, 2026], 'A mevlit for the dead: forty days on, the Mevlid-i Şerif recited, and lokma sweets for everyone.'),
  T('faith', 'tr.kandil', [1850, 2026], 'A kandil night: the minarets lit, and sesame rings for the neighbours.', { muslim: true }),
  T('faith', 'tr.kuran', [1950, 2026], 'A summer Qur\'an course at the mosque, with the imam.', { muslim: true, age: [7, 12] }),
  // school
  T('school', 'tr.mektep', [1850, 1924], 'The neighbourhood school (mahalle mektebi): the hoca, the Qur\'an, and the stick.', { age: [5, 9] }),
  T('school', 'tr.andimiz', [1933, 2013], 'Every morning in the yard, the pupils\' oath: "I am a Turk, honest and hardworking."', { age: [7, 14] }),
  T('school', 'tr.dershane', [1975, 2026], 'The university exam: a year at the dershane, the cram school, and everything decided on one Sunday morning.', { age: [17, 18] }),
  T('school', 'tr.smock', [1950, 2026], 'Primary school in a black smock with a white collar, and a teacher who is a little feared.', { age: [7, 11], rep: true }),
  // news
  T('news', 'tr.radio', [1938, 1968], 'Radio Ankara: the news, the Turkish art music, and the football on Sunday.'),
  T('news', 'tr.hurriyet', [1948, 2026], 'The newspaper on the coffee-house table, read by ten men in turn.', { age: [10, 99] }),
  // seasons
  T('season', 'tr.lodos', [1850, 2026], 'The lodos, the south wind: the ferries stop, roofs fly, and everyone has a headache.'),
  T('season', 'tr.salca', [1850, 2026], 'Tomato paste in the sun: trays on every roof in August, stirred for days.'),
];

export const TR_NEWS = [
  N('tr.n1854', 1854, 'War with Russia: the British and French have come to fight beside the Sultan, in the Crimea.'),
  N('tr.n1876', 1876, 'Abdülhamid II is sultan, and a constitution is proclaimed. Two years later he shuts the parliament.'),
  N('tr.n1878', 1878, 'Russia\'s armies at San Stefano, at the gates of Istanbul; refugees from the Balkans fill the mosques.'),
  N('tr.n1894', 1894, 'An earthquake shakes Istanbul; the Covered Bazaar is damaged.'),
  N('tr.n1912', 1912, 'The Balkan War: the Bulgarians at Çatalca, and the cholera among the refugees.'),
  N('tr.n1915', 1915, 'Gallipoli: the Allied landings are held. In the east, the Armenians are deported.'),
  N('tr.n1918', 1918, 'The armistice of Mudros: the Allied fleets anchor off Istanbul.'),
  N('tr.n1923', 1923, 'The Treaty of Lausanne, Ankara the capital, and on 29 October the Republic is proclaimed.'),
  N('tr.n1924', 1924, 'The caliphate is abolished, and the Ottoman family sent abroad.'),
  N('tr.n1938', 1938, 'Atatürk is dead; at 9:05 on 10 November the whole country stopped.'),
  N('tr.n1939', 1939, 'The Erzincan earthquake: more than thirty thousand dead in a winter night.'),
  N('tr.n1955', 1955, 'The riots of 6–7 September: Greek, Armenian and Jewish shops in Istanbul smashed and burned.'),
  N('tr.n1960', 1960, 'The army has taken power. In 1961 Prime Minister Menderes is hanged.'),
  N('tr.n1971', 1971, 'The army\'s memorandum brings down the government.'),
  N('tr.n1973', 1973, 'The Bosphorus Bridge is open, on the Republic\'s fiftieth anniversary.'),
  N('tr.n1974', 1974, 'Turkish troops have landed in Cyprus.'),
  N('tr.n1980', 1980, '12 September: the generals take over. Martial law, mass arrests, and the parties closed.'),
  N('tr.n1983', 1983, 'Turgut Özal\'s Motherland Party wins the election: imports, colour television and credit cards.'),
  N('tr.n1999', 1999, 'The İzmit earthquake in August: seventeen thousand dead.'),
  N('tr.n2002', 2002, 'Turkey third at the World Cup; and the AK Party wins the election.'),
  N('tr.n2016', 2016, 'The night of 15 July: a coup attempt, tanks on the Bosphorus Bridge, and the crowds against them.'),
];
