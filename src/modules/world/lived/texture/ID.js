/**
 * Indonesia (the Netherlands Indies before 1945), everyday texture and the year's news.
 * Format: texture/shape.js.
 */
import { T, N } from './shape.js';

export const ID_TEXTURE = [
  // work
  T('work', 'id.sawah', [1850, 2026], 'Planting out the rice seedlings: knee-deep in the mud of the sawah, the women in a line stepping backwards.'),
  T('work', 'id.aniani', [1850, 1975], 'Harvest with the ani-ani, the little palm knife, stalk by stalk, so as not to frighten Dewi Sri, the rice goddess.'),
  T('work', 'id.becak', [1945, 2026], 'Your neighbour pedals a becak, rented by the day from its owner; on a good day he takes home half.', { age: [8, 99] }),
  T('work', 'id.ojek', [1975, 2026], 'An ojek at the end of the lane: a motorbike taxi, the fare argued every time.', { text: (s, y) => (y >= 2015 ? 'Gojek on your phone: a motorbike taxi in green, or a meal, at the door in minutes.' : 'An ojek at the end of the lane: a motorbike taxi, the fare argued every time.') }),
  T('work', 'id.pasar', [1850, 2026], 'Your mother sells vegetables from a mat at the pasar before dawn, and is home by the time the heat comes.'),
  T('work', 'id.pns', [1975, 2026], 'A civil servant\'s post (pegawai negeri) is the job every family wants: low pay, a uniform, and a pension.', { age: [14, 99] }),
  T('work', 'id.factory', [1985, 2026], 'A factory job in the estates of Tangerang or Bekasi: shoes or garments for export, a rented room, and overtime.', { age: [16, 35], cls: 'low' }),
  T('work', 'id.jamu', [1850, 2026], 'The jamu seller comes down the lane with her bottles of herbal tonic in a basket on her back: turmeric for the women, bitter for the men.'),
  T('work', 'id.plantation', [1880, 1931], 'Recruiters (werek) in the villages sign up coolies for the plantations of Deli: a contract, an advance, and the penal sanction if you run.', { who: 'male', age: [16, 40] }),
  // market
  T('market', 'id.bulog', [1968, 2026], 'The price of rice is the price of everything; the Bulog warehouses are meant to hold it steady.', { age: [12, 99] }),
  T('market', 'id.tempe', [1850, 2026], 'Fried tempe and tahu from the cart, with a chilli, and a glass of sweet tea.'),
  T('market', 'id.warung', [1985, 2026], 'The warung at the corner sells everything one at a time: a single cigarette, a sachet of shampoo, a glass of coffee.'),
  T('market', 'id.kretek', [1910, 2026], 'Kretek: the clove cigarettes that crackle when they burn, the smell of every street.', { age: [14, 99] }),
  T('market', 'id.indomie', [1972, 2026], 'Indomie: instant noodles for students, for the end of the month, and for midnight.', { age: [8, 99] }),
  T('market', 'id.oil', [1998, 2026], 'Cooking oil has gone up again; the women queue for the cheap kind from the government trucks.', { age: [14, 99] }),
  // home
  T('home', 'id.arisan', [1950, 2026], 'Arisan: the monthly gathering where each woman puts in the same sum and one name is drawn for the pot.', { who: 'female', age: [18, 99] }),
  T('home', 'id.gotong', [1945, 2026], 'Gotong royong: the whole kampung turns out on Sunday morning to clear the drains and paint the gateway.'),
  T('home', 'id.selamatan', [1850, 2026], 'A selamatan: a ritual meal with the neighbours, a cone of yellow rice (tumpeng), prayers, and food to take home in banana leaves.'),
  T('home', 'id.sunatan', [1850, 2026], 'A circumcision feast for a boy of the family: the boy in a sarong, a gamelan, and the whole kampung fed.', { muslim: true }),
  T('home', 'id.mandi', [1900, 2026], 'The mandi: a tiled tub of cold water and a dipper, morning and evening.'),
  T('home', 'id.sarong', [1850, 2026], 'At home everyone wears a sarong; the batik for going out is folded in the cupboard with cloves.'),
  // street
  T('street', 'id.ronda', [1950, 2026], 'Your turn on the night watch (ronda) at the post with the kentongan drum, a glass of coffee and the other men.', { who: 'male', age: [17, 70] }),
  T('street', 'id.rt', [1945, 2026], 'The head of the RT, the neighbourhood, signs the letter you need for your ID card, and asks after your mother.', { age: [17, 99] }),
  T('street', 'id.wayang', [1850, 2026], 'Wayang kulit all night: the dalang behind the screen, the gamelan, and the clowns coming on at midnight.'),
  T('street', 'id.dangdut', [1973, 2005], 'Rhoma Irama\'s dangdut on every radio and at every wedding.'),
  T('street', 'id.keroncong', [1930, 1970], 'Keroncong on the radio: guitars, a ukulele, and a slow song about Bengawan Solo.'),
  T('street', 'id.banjir', [1900, 2026], 'Floods in the rainy season: the water up to your knees in the lane, and the furniture on bricks.'),
  T('street', 'id.haze', [1997, 2026], 'Smoke from the burning forests of Sumatra and Kalimantan: a yellow sky, masks, and the schools shut.'),
  // faith
  T('faith', 'id.pengajian', [1950, 2026], 'Pengajian at the mosque: Qur\'an study for the women, in white mukena.', { who: 'female', muslim: true, age: [12, 99] }),
  T('faith', 'id.nu', [1926, 2026], 'Your family is NU: tahlilan prayers for the dead and visits to the saints\' graves. The Muhammadiyah relatives frown on it.', { muslim: true }),
  T('faith', 'id.bedug', [1850, 2026], 'The bedug, the great drum at the mosque, beats before the call to prayer.'),
  T('faith', 'id.speaker', [1970, 2026], 'The mosque has loudspeakers now: the call five times a day, and the Qur\'an before dawn.'),
  T('faith', 'id.pesantren', [1850, 2026], 'Two years at a pesantren: the kiai\'s boarding school, the yellow books of Arabic grammar and law, and rice cooked by the students.', { muslim: true, age: [11, 17], odds: 0.3 }),
  // school
  T('school', 'id.uniform', [1982, 2026], 'School uniform: red and white at primary, blue and white at junior high, grey and white at senior high.', { age: [6, 17] }),
  T('school', 'id.upacara', [1960, 2026], 'Monday morning: the flag ceremony in the yard, the Pancasila recited, and someone faints in the sun.', { age: [6, 17] }),
  T('school', 'id.inpres', [1974, 1990], 'An Inpres school: one of the thousands of primary schools built with the oil money, a new one in your family\'s village.', { age: [6, 12] }),
  T('school', 'id.desa2', [1850, 1906], 'Children learn the Qur\'an at the langgar from the village teacher; few go to the government schools of the priyayi.', { age: [6, 12] }),
  // news
  T('news', 'id.unyil', [1981, 1993], 'Si Unyil, the puppet boy, on TVRI on Sunday mornings.', { age: [4, 12] }),
  T('news', 'id.sinetron', [1990, 2026], 'The sinetron every evening on the private channels: the rich families, the amnesia, and the slapped faces.'),
  T('news', 'id.hoax', [2014, 2026], 'The family WhatsApp group shares hoaxes before every election, and your uncle believes them.', { age: [14, 99] }),
  T('news', 'id.rri', [1945, 1980], 'RRI on the radio: the news, the wayang on Saturday night, and the songs of the struggle.'),
  // seasons
  T('season', 'id.rain', [1850, 2026], 'The rainy season from November: the afternoon downpour every day at four, the roof leaking into the buckets.'),
  T('season', 'id.durian', [1850, 2026], 'Durian season: the smell in the market, and arguments in the family over whether it is heaven or a sewer.'),
  T('season', 'id.rendang', [1850, 2026], 'Rendang for Lebaran, stirred for hours until the coconut milk is gone.'),
  T('season', 'id.sate', [1850, 2026], 'Sate from the night vendor, fanning his charcoal with a woven fan.'),
];

export const ID_NEWS = [
  N('id.n1883', 1883, 'Krakatau news everywhere: ash in the sky, red sunsets.'),
  N('id.n1904', 1904, 'The Dutch say the Aceh War is over, after thirty years.'),
  N('id.n1908', 1908, 'Students at the Batavia medical school have founded Budi Utomo.'),
  N('id.n1926', 1926, 'A communist rising in Banten and West Sumatra is crushed; the leaders are sent to Boven-Digoel in New Guinea.'),
  N('id.n1942', 1942, 'The Japanese have landed. The Dutch surrender at Kalijati in March.'),
  N('id.n1945', 1945, '17 August: Sukarno and Hatta proclaim independence. In November, the battle for Surabaya.'),
  N('id.n1949', 1949, 'At The Hague the Dutch agree to hand over sovereignty.'),
  N('id.n1955', 1955, 'The Asian-African Conference at Bandung, and the first general election.'),
  N('id.n1957', 1957, 'Dutch firms are seized and Dutch citizens told to leave.'),
  N('id.n1962', 1962, 'The Asian Games in Jakarta, and the Gelora Bung Karno stadium.'),
  N('id.n1963', 1963, 'Western New Guinea passes to Indonesia; "Confrontation" with Malaysia begins.'),
  N('id.n1966', 1966, 'The Order of 11 March: Sukarno hands power to General Suharto.'),
  N('id.n1974', 1974, 'Malari: riots in Jakarta during the Japanese prime minister\'s visit.'),
  N('id.n1975', 1975, 'Indonesian troops invade East Timor.'),
  N('id.n1976', 1976, 'Palapa, Indonesia\'s own satellite, carries television to the islands.'),
  N('id.n1992', 1992, 'Susi Susanti and Alan Budikusuma win badminton gold in Barcelona, Indonesia\'s first Olympic golds.'),
  N('id.n1999', 1999, 'East Timor votes to leave; the militias burn Dili.'),
  N('id.n2002', 2002, 'Bombs in the nightclubs of Kuta, Bali: 202 dead.'),
  N('id.n2005', 2005, 'Peace in Aceh, signed in Helsinki after the tsunami.'),
  N('id.n2006', 2006, 'An earthquake at Yogyakarta; and in Sidoarjo the Lapindo mud volcano begins to swallow the villages.'),
  N('id.n2014', 2014, 'Joko Widodo, a furniture-maker and mayor of Solo, is elected president.'),
  N('id.n2018', 2018, 'An earthquake and tsunami at Palu; the Asian Games in Jakarta and Palembang.'),
  N('id.n2024', 2024, 'Prabowo Subianto is elected president.'),
];
