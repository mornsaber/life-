/**
 * Iran, everyday texture and the year's news, 1850 to today. Format: texture/shape.js.
 */
import { T, N } from './shape.js';

export const IR_TEXTURE = [
  // work
  T('work', 'ir.bazaar', [1850, 2026], 'Your uncle\'s shop in the covered bazaar: tea brought on a tray every hour, credit on a handshake, and the guild\'s news before the newspapers.'),
  T('work', 'ir.loom', [1850, 1990], 'The carpet loom at home: the girls knot from childhood, and a carpet a year goes to the dealer for less than it is worth.', { who: 'female', age: [8, 40] }),
  T('work', 'ir.copy', [1965, 2026], 'The office wants a photocopy of your shenasnameh, again, and a letter from somewhere else.', { age: [18, 99] }),
  T('work', 'ir.savari', [1970, 2005], 'Your cousin drives his Paykan as a shared taxi after his office job, four strangers on the back seat.', { age: [12, 99] }),
  T('work', 'ir.abadan', [1954, 1979], 'A job with the oil company at Abadan, the biggest refinery in the world, is the best a young man can hope for.', { who: 'male', age: [16, 30], shah: true }),
  T('work', 'ir.saffron', [1850, 2026], 'Saffron harvest in Khorasan: the crocus picked at dawn, and the women pull the red threads all morning.'),
  T('work', 'ir.twojobs', [1990, 2026], 'Two jobs to make the rent: a teacher by day, a Snapp driver by night.', { age: [20, 99], text: (s, y) => (y >= 2016 ? 'Two jobs to make the rent: a teacher by day, a ride-hailing driver at night.' : 'Two jobs to make the rent: a teacher by day, a shared-taxi driver at night.') }),
  // market
  T('market', 'ir.sangak', [1850, 2026], 'Sangak bread from the bakery, baked on hot pebbles, carried home over your arm.'),
  T('market', 'ir.rice', [1900, 2026], 'Your mother buys the fragrant rice from the north, by the sack, and complains about the price of the Pakistani kind.'),
  T('market', 'ir.ferdowsi', [1980, 2026], 'The dollar rate shouted by the money-changers in Ferdowsi Square is the number everyone watches.', { age: [14, 99] }),
  T('market', 'ir.chicken', [1990, 2026], 'The price of chicken is on every tongue; the government blames the speculators.', { age: [12, 99] }),
  T('market', 'ir.loan', [1850, 2026], 'A gharz al-hasaneh: an interest-free loan from the neighbourhood fund, repaid in instalments.', { age: [20, 99] }),
  // home
  T('home', 'ir.nowruz', [1850, 2026], 'Nowruz: the haft-sin laid out on the cloth, new clothes, and visits to every relative in order of age.'),
  T('home', 'ir.suri', [1850, 2026], 'Chaharshanbe Suri: jumping over the bonfires on the last Wednesday of the year, "my yellow to you, your red to me".'),
  T('home', 'ir.sizdah', [1850, 2026], 'Sizdah Bedar: on the thirteenth day of the year the whole family picnics outdoors and throws the sprouted wheat into running water.'),
  T('home', 'ir.yalda', [1850, 2026], 'Yalda, the longest night: pomegranates, watermelon, and your grandfather opening the Divan of Hafez at random for each of you.'),
  T('home', 'ir.korsi', [1850, 1975], 'Winter under the korsi: the whole family\'s legs under one quilt over a low table with a brazier beneath.'),
  T('home', 'ir.khastegari', [1850, 2026], 'A khastegari: a suitor\'s family came to ask for a daughter\'s hand, with sweets and flowers, and were given tea and no answer.', { age: [12, 99] }),
  T('home', 'ir.roof', [1850, 1970], 'In summer the family sleeps on the roof under the stars; in the courtyard the pool (hoz) keeps the watermelons cold.'),
  T('home', 'ir.tahdig', [1850, 2026], 'The tahdig: the crisp rice from the bottom of the pot, fought over at every meal.'),
  T('home', 'ir.fesenjan', [1850, 2026], 'Fesenjan for the guests: walnuts and pomegranate molasses, cooked half a day.'),
  // street
  T('street', 'ir.hammam', [1850, 1970], 'The public bathhouse: the dalak scrubs you raw with a rough glove; the women\'s hours are in the morning.'),
  T('street', 'ir.muharram', [1850, 2026], 'Muharram: the dasteh processions beating their chests and chains for Imam Husayn, and neighbours giving out nazri food from great pots.', { muslim: true }),
  T('street', 'ir.rowzeh', [1850, 2026], 'A rowzeh at your grandmother\'s: a preacher recites the martyrdom at Karbala, and the women weep into their chadors.', { muslim: true }),
  T('street', 'ir.zurkhaneh', [1850, 2026], 'The zurkhaneh: men swinging wooden clubs to the drum and the verses of the Shahnameh.', { who: 'male', age: [10, 99] }),
  T('street', 'ir.naqqal', [1850, 1960], 'In the coffee house a naqqal tells the Shahnameh before a painted canvas, Rostam and Sohrab, a little each night.'),
  T('street', 'ir.smog', [1995, 2026], 'Tehran\'s smog: the schools closed again for the air, and the mountains invisible for weeks.'),
  T('street', 'ir.cafe', [1955, 1978], 'Cafés and cinemas on Lalehzar Street; your cousins dance to Western records at parties.', { shah: true, age: [12, 40] }),
  // faith
  T('faith', 'ir.mashhad', [1957, 2026], 'A pilgrimage to Imam Reza at Mashhad: the overnight train, the golden dome, a rented room near the shrine.', { muslim: true }),
  T('faith', 'ir.qom', [1850, 2026], 'A visit to the shrine of Fatima Masumeh at Qom, and sohan, the saffron brittle, to take home.'),
  T('faith', 'ir.jomeh', [1980, 2026], 'Friday prayers on the radio from Tehran University: the chanting crowd, then the sermon.', { rev: true }),
  T('faith', 'ir.ashreshteh', [1850, 2026], 'Your mother cooked ash reshteh for a vow (nazr) and sent bowls to the neighbours.'),
  // school
  T('school', 'ir.maktab', [1850, 1930], 'The maktab: a mullah teaching the Qur\'an and Sa\'di\'s Golestan to the boys in a room of the mosque, with a switch.', { age: [6, 12] }),
  T('school', 'ir.shahbook', [1941, 1978], 'On the first page of every schoolbook, the Shah\'s portrait.', { age: [6, 14], shah: true }),
  T('school', 'ir.imambook', [1980, 2026], 'On the first page of every schoolbook, the Imam\'s portrait.', { age: [6, 14], rev: true }),
  T('school', 'ir.konkur', [1970, 2026], 'The konkur, the university entrance exam: a year of cramming classes, and your rank decides your field and your city.', { age: [17, 19] }),
  // news
  T('news', 'ir.bbc', [1940, 2026], 'BBC Persian on the shortwave, turned down low.', { age: [12, 99] }),
  T('news', 'ir.papers', [1942, 1979], 'Kayhan and Ettela\'at, the two evening papers, and the queue at the kiosk.', { age: [10, 99] }),
  T('news', 'ir.googoosh', [1970, 1978], 'Googoosh on the television, and every girl at school wants her haircut.', { age: [10, 30] }),
  T('news', 'ir.vpn', [2014, 2026], 'A VPN on every phone: Telegram, then Instagram, each until it too is filtered.', { age: [12, 99] }),
  // seasons
  T('season', 'ir.caspian', [1940, 2026], 'Summer at the Caspian: the rice paddies, the humidity, and the long drive over the Chalus road.'),
  T('season', 'ir.snow', [1850, 2026], 'Winter: snow on the Alborz, the roof shovelled clear, and hot beetroot sold from a cart.'),
];

export const IR_NEWS = [
  N('ir.n1852', 1852, 'After the attempt on the Shah\'s life, the Babis are hunted down and killed in Tehran.'),
  N('ir.n1896', 1896, 'Naser al-Din Shah is shot dead at the shrine of Shah Abdol-Azim, after almost fifty years on the throne.'),
  N('ir.n1906', 1906, 'The Shah has granted a constitution: there is to be a Majlis.'),
  N('ir.n1908', 1908, 'Oil is struck at Masjed Soleyman, and the Shah\'s Cossacks shell the Majlis.'),
  N('ir.n1941', 1941, 'British and Soviet troops invade; Reza Shah abdicates for his son and is sent into exile.'),
  N('ir.n1951', 1951, 'Prime Minister Mosaddegh nationalises the oil industry. The British leave Abadan.'),
  N('ir.n1953', 1953, 'August: a coup, backed by the Americans and the British, overthrows Mosaddegh. The Shah returns.'),
  N('ir.n1962', 1962, 'An earthquake at Bou\'in Zahra kills twelve thousand.'),
  N('ir.n1967', 1967, 'The Shah crowns himself and his empress, twenty-six years after he came to the throne.', { shah: true }),
  N('ir.n1971', 1971, 'At Persepolis the Shah celebrates 2,500 years of monarchy with tents, Maxim\'s of Paris and the world\'s royalty.', { shah: true }),
  N('ir.n1978', 1978, 'The Cinema Rex in Abadan burns with hundreds inside; Black Friday in Jaleh Square. Strikes everywhere.'),
  N('ir.n1979', 1979, 'The Shah has left. Khomeini is back. The Islamic Republic is voted in, and students seize the American embassy.', { rev: true }),
  N('ir.n1980', 1980, 'Iraq has invaded Khuzestan. Khorramshahr is besieged.', { rev: true }),
  N('ir.n1981', 1981, 'A bomb at the party headquarters kills Beheshti and dozens more; the executions of the opposition begin.', { rev: true }),
  N('ir.n1988', 1988, 'The war is over: Khomeini drinks the "poisoned chalice" of the ceasefire.', { rev: true }),
  N('ir.n1989', 1989, 'Khomeini is dead. Ten million at the funeral.', { rev: true }),
  N('ir.n1990', 1990, 'The Manjil earthquake in the north: tens of thousands dead.'),
  N('ir.n1997', 1997, 'Khatami wins the presidency by a landslide: young people and women voted for change.', { rev: true }),
  N('ir.n1998', 1998, 'Iran beat the United States at the World Cup in France, and the streets fill all night.'),
  N('ir.n2003', 2003, 'The Bam earthquake: the old citadel falls, and more than twenty-five thousand die.'),
  N('ir.n2009', 2009, 'The election result: "Where is my vote?" Millions march in green, and the Basij answer.', { rev: true }),
  N('ir.n2015', 2015, 'The nuclear deal is signed in Vienna; people dance in the streets of Tehran.', { rev: true }),
  N('ir.n2019', 2019, 'Petrol prices tripled overnight in November; the protests are put down and the internet is cut for a week.', { rev: true }),
  N('ir.n2020', 2020, 'General Soleimani killed by an American drone; days later a Ukrainian airliner is shot down over Tehran.', { rev: true }),
];
