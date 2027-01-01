/**
 * Bangladesh (East Bengal before 1947, East Pakistan 1947–71), everyday texture and the year's
 * news. Format: texture/shape.js.
 */
import { T, N } from './shape.js';

export const BD_TEXTURE = [
  // work
  T('work', 'bd.aman', [1850, 2026], 'The aman harvest in late autumn: the paddy cut and carried home on poles, and bullocks treading it out on the beaten earth of the yard.'),
  T('work', 'bd.retting', [1850, 2026], 'Jute retting: the stalks sunk in the pond for weeks, the stink over the whole village, and the fibre stripped by hand.'),
  T('work', 'bd.rickshaw', [1945, 2026], 'Your neighbour pulls a rickshaw in town, rented by the shift; the owner is paid first, whatever the day brings.', { age: [8, 99] }),
  T('work', 'bd.walk', [1985, 2026], 'At dawn the lines of women walk to the garment factories, tiffin boxes in hand, and back after dark from the overtime.', { age: [10, 99] }),
  T('work', 'bd.brick', [1980, 2026], 'The brick-kiln season: whole families take an advance from the sardar and work the kilns from November to April.', { cls: 'low' }),
  T('work', 'bd.boat', [1850, 2026], 'The boatman at the ghat ferries the village across, his country boat patched and its sail made of old saris.'),
  T('work', 'bd.gher', [1985, 2026], 'In the south the rice fields have been flooded with salt water for shrimp ghers: the money is good for the owners, and the land will not grow rice again.'),
  T('work', 'bd.tutor', [1980, 2026], 'A private tutor comes every evening for the children\'s exams; half the young graduates in town live by tuition.', { age: [8, 99] }),
  // market
  T('market', 'bd.haat', [1850, 2026], 'The weekly haat: cattle, clay pots, betel leaf, a tea stall, and every man in the union there by noon.'),
  T('market', 'bd.ilish', [1850, 2026], 'The price of ilish in the monsoon, and the argument over whether the Padma\'s are better than the Meghna\'s.'),
  T('market', 'bd.tcb', [1975, 2026], 'The TCB truck is selling lentils, oil and sugar at the fair price, and the queue is round the block.', { age: [12, 99] }),
  T('market', 'bd.onion', [2019, 2026], 'India has stopped selling onions, and the price at the bazaar has quadrupled. The whole country is cooking without them.', { age: [12, 99] }),
  T('market', 'bd.paan', [1850, 2026], 'Paan after the meal: betel leaf, areca nut and lime, and your grandmother\'s teeth stained red.'),
  // home
  T('home', 'bd.pitha', [1850, 2026], 'Pitha in winter: rice cakes with date-palm molasses, made by the women at dawn in the kitchen hut.'),
  T('home', 'bd.bari', [1850, 2026], 'The bari: the household compound, the brothers\' families round one courtyard and one pond, and the grandmother over all of it.'),
  T('home', 'bd.holud', [1850, 2026], 'A wedding in the family: the gaye holud with turmeric paste and songs, the bride in red, and the groom\'s party fed for two days.'),
  T('home', 'bd.boishakh', [1850, 2026], 'Pohela Boishakh, the Bengali New Year: sweets, the shopkeepers opening their new ledgers (haal khata), and everyone in new clothes.'),
  T('home', 'bd.monsoon', [1850, 2026], 'The monsoon: the courtyard a pond, and the way to school by boat or on the raised path.'),
  T('home', 'bd.btv', [1975, 2000], 'The family\'s first television: the whole para crowds in for the Friday film on BTV.'),
  T('home', 'bd.stove', [1850, 2026], 'The clay stove fed with dried cow dung, jute sticks and leaves; the smoke stings your eyes.', { text: (s, y) => (y >= 2005 ? 'The clay stove fed with jute sticks and leaves; in town, the gas burner, when the gas pressure holds.' : 'The clay stove fed with dried cow dung, jute sticks and leaves; the smoke stings your eyes.') }),
  // street
  T('street', 'bd.chadokan', [1900, 2026], 'The tea stall at the corner: milk tea in small glasses, biscuits in jars, and politics until midnight.', { age: [10, 99] }),
  T('street', 'bd.jatra', [1850, 2026], 'A jatra troupe came to the village: open-air theatre all night by lantern, kings and demons and a comic.'),
  T('street', 'bd.lalon', [1891, 2026], 'The fair at Kushtia for Lalon Fakir\'s death anniversary: Baul singers with their ektaras, all night.'),
  T('street', 'bd.cricket', [1999, 2026], 'Cricket in every lane and field, since the Tigers beat Pakistan at the 1999 World Cup.', { age: [6, 40] }),
  T('street', 'bd.minar', [1972, 2026], 'Ekushey February: barefoot at dawn to the Shaheed Minar with flowers, singing "Amar bhaiyer rokte rangano".', { age: [6, 99] }),
  T('street', 'bd.victory', [1972, 2026], 'Victory Day, 16 December: flags everywhere and the songs of 1971 on the loudspeakers.'),
  T('street', 'bd.mangal', [1989, 2026], 'The Mangal Shobhajatra on New Year\'s morning: masks and giant figures from the Fine Arts Institute in Dhaka.'),
  // faith
  T('faith', 'bd.waz', [1950, 2026], 'A waz mahfil: a winter night of preaching in the school field, the loudspeakers on until dawn.', { muslim: true }),
  T('faith', 'bd.barat', [1850, 2026], 'Shab-e-Barat: halwa and roti sent to the neighbours, candles on the graves, and prayers all night.', { muslim: true }),
  T('faith', 'bd.puja', [1850, 2026], 'Durga Puja: the Hindu neighbours\' pandal with the goddess on her lion, and everyone goes to look.'),
  T('faith', 'bd.madrasa', [1850, 2026], 'A cousin from the poorer side of the family boards at the qawmi madrasa, learning the Qur\'an by heart.'),
  // school
  T('school', 'bd.ssc', [1965, 2026], 'The SSC results are posted at the school: the whole para gathers round the board.', { age: [15, 17] }),
  T('school', 'bd.stipend', [1994, 2026], 'Girls at secondary school get a stipend now, if they stay in school and unmarried.', { who: 'female', age: [11, 16] }),
  T('school', 'bd.wheat', [1993, 2002], 'Food for Education: every child at primary school takes home a ration of wheat for the family.', { age: [6, 11] }),
  T('school', 'bd.slate', [1850, 1990], 'School in a tin-roofed room: slates, chalk, and the multiplication tables chanted aloud.', { age: [5, 10] }),
  // news
  T('news', 'bd.radio', [1948, 1970], 'The radio: Radio Pakistan from Dhaka, and Akashvani from Calcutta for the songs.'),
  T('news', 'bd.prothom', [1998, 2026], 'Prothom Alo passed from hand to hand on the tea-stall bench.', { age: [12, 99] }),
  T('news', 'bd.mobile', [2005, 2026], 'A mobile phone in every hand, and two SIM cards in most.', { age: [12, 99] }),
  // seasons
  T('season', 'bd.kalbaishakhi', [1850, 2026], 'A kalbaishakhi, the spring storm: black sky at four in the afternoon, and roofs torn off in an hour.'),
  T('season', 'bd.mango', [1850, 2026], 'Mango season: Rajshahi\'s mangoes and Dinajpur\'s lychees, and the children sick from too many.'),
  T('season', 'bd.rosh', [1850, 2026], 'Winter fog, and the date-palm juice collected in clay pots overnight, drunk cold at dawn.'),
  T('season', 'bd.kacchi', [1900, 2026], 'Kacchi biryani from Old Dhaka for a wedding: mutton and rice cooked together under a sealed lid.'),
];

export const BD_NEWS = [
  N('bd.n1857', 1857, 'The sepoys have mutinied at Meerut; in Dacca the British disarm the native troops at the Lalbagh fort.'),
  N('bd.n1897', 1897, 'The great earthquake shakes all of Bengal and Assam.'),
  N('bd.n1905', 1905, 'Curzon has partitioned Bengal: Dacca is the capital of the new province of Eastern Bengal and Assam.'),
  N('bd.n1911', 1911, 'The partition of Bengal is annulled, and the capital of India moves to Delhi.'),
  N('bd.n1921', 1921, 'The University of Dacca opens its doors.'),
  N('bd.n1946', 1946, 'Direct Action Day in Calcutta, and the killings in Noakhali.'),
  N('bd.n1947', 1947, 'Partition: East Bengal is part of Pakistan now, a thousand miles from Karachi.'),
  N('bd.n1954', 1954, 'The United Front sweeps the Muslim League out of East Bengal in the provincial election.'),
  N('bd.n1966', 1966, 'Sheikh Mujib\'s Six Points: autonomy for East Pakistan.'),
  N('bd.n1969', 1969, 'The mass uprising: Ayub Khan falls, and Sheikh Mujib is released and named Bangabandhu.'),
  N('bd.n1970', 1970, 'The Awami League wins the election outright, and the generals will not hand over.'),
  N('bd.n1972', 1972, 'Sheikh Mujib comes home from a Pakistani prison to a free Bangladesh; the new constitution is adopted in November.'),
  N('bd.n1981', 1981, 'President Ziaur Rahman is killed in Chittagong.'),
  N('bd.n1982', 1982, 'General Ershad takes power under martial law.'),
  N('bd.n1996', 1996, 'A caretaker government holds the election, and Sheikh Hasina becomes prime minister.'),
  N('bd.n2001', 2001, 'Khaleda Zia and the BNP win the election.'),
  N('bd.n2006', 2006, 'Muhammad Yunus and the Grameen Bank win the Nobel Peace Prize.'),
  N('bd.n2007', 2007, 'The army-backed caretaker government has arrested both the Begums.'),
  N('bd.n2009', 2009, 'The Bangladesh Rifles mutiny at Pilkhana; dozens of officers are killed.'),
  N('bd.n2016', 2016, 'Gunmen kill twenty hostages at the Holey Artisan Bakery in Gulshan.'),
  N('bd.n2017', 2017, 'Hundreds of thousands of Rohingya flee across the Naf from Myanmar into the camps at Cox\'s Bazar.'),
];
