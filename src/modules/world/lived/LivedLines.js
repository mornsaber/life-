/**
 * Everyday systems of the Middle East, North Africa, Indonesia and Bangladesh, 1850 to today, as a
 * life met them: dated, once-a-life lines, gated by country, year, age and sex (Lived.js picks at
 * most one a year). One-off choices for the great moments are the episode decks' (IrEgVnEpisodes,
 * TrThPkBdPhEpisodes, RegionalEpisodes, MoreEpisodes, CountryEpisodes); dress laws are
 * DressOfTheDay's; the Gulf and German contracts a player signs are ContractLabour's; transmigrasi
 * is InternalMigration's; Grameen's loans are Borrowing's. These lines are the years in between.
 *
 *   Egypt       the corvée and the canal (1859–64), the cotton famine boom (1861–65) and the corvée's end
 *               (1889–92), the kuttab, the family waqf abolished (1952), free schooling and the
 *               graduate's guaranteed post (1964), the High Dam and Nubia (1963–64), ration cards,
 *               the infitah's goods (1974–), the bread riots (1977), the pound floated (2016)
 *   Iran        the Great Famine (1870–72), the Literacy and Health Corps (1963–79), land reform's
 *               plots (1963–71); after 1979: the Komiteh, the war's coupons (1980–88), the
 *               universities closed (1980–83), segregated schools, satellite dishes banned (1995),
 *               the Guidance Patrol (from 2006)
 *   Indonesia   the Cultivation System (to 1870), Sarekat Islam (1912–), the Youth Pledge (1928),
 *               the rupiah redenominated (1965); the New Order: three parties (1973), the KORPRI's
 *               monoloyalty, the P4 courses (1978–98), the G30S film (1984–97), "clean environment"
 *               screening, family planning (BKKBN, 1970), Chinese names (1966) and Imlek (2000);
 *               Reformasi: 48 parties (1999), the first direct presidential vote (2004)
 *   Bangladesh  the zamindar's rent (Permanent Settlement), the Indigo Revolt (1859–60), the
 *               zamindari abolished (1950), BRAC's oral saline (1980–90), the 1988 and 1998 floods,
 *               the 1991 cyclone and the shelters, arsenic in the tube wells (1993–), the village
 *               phone (1997), hartals, bKash (2011), garment wages (2006–23), the Padma Bridge (2022)
 *   Turkey      the Tanzimat's conscription, the tekkes shut (1925), the Civil Code (1926), the Turkish
 *               ezan (1932–50), the Surname Law and women's vote (1934), Sunday off (1935), the
 *               Village Institutes (1940–54), the return bonus from Germany (1983–84), the headscarf
 *               at university (1997–2010)
 *   Others      Saudi Arabia (Aramco, the boom, the mutawwa, driving 2018), Morocco (the 1962 penal
 *               code's Ramadan article), Algeria (the Indigénat, 1881–1944; emigration stopped 1973),
 *               Iraq (the 1958 land reform, the sanctions ration, 1991–2003)
 *
 * Each line: { id, cc, y: [from, to], age?: [min, max], who?, muslim?, needs?(state, y), text, icon,
 *              kind?, stats?, odds? } — odds is the chance a year it fires once eligible (default 0.5).
 */

// A present-day life has no alternate history: what happened, happened.
const hap = (s, id) => !s.era || Boolean(s.era.events?.[id]);
const revIR = (s) => hap(s, 'iranRevolution');
const republicTR = (s) => hap(s, 'ottomanEnd');
const chinese = (s) => s.character.ancestry === 'chinese';
const job = (s) => Boolean(s.career?.job);
const govJob = (s) => ['municipal', 'state', 'federal', 'public'].includes(s.career?.job?.sector);
const degree = (s) => (s.education?.degrees ?? []).some((d) => ['bachelor', 'master', 'doctorate', 'professional'].includes(d.type));
const schooled = (s) => (s.education?.degrees?.length ?? 0) > 0 || s.k12?.graduated === true;
const married = (s) => (s.people?.list ?? []).some((p) => p.alive && p.relation === 'spouse');
const kids = (s) => (s.people?.list ?? []).some((p) => p.alive && p.relation === 'child' && s.character.age + p.ageOffset < 12);

const L = (id, cc, y, text, icon, more = {}) => ({ id, cc, y, text, icon, ...more });

export const LIVED_LINES = [
  /* ------------------------------------------------------------ Egypt */
  L('eg.corvee', ['EG'], [1859, 1864], 'The corvée has taken men from your family\'s village to dig the canal across the isthmus at Suez: unpaid, a month at a time, with baskets. Some do not come back.', '⛏️', { age: [16, 50], who: 'male', stats: { stress: 6, health: -3 }, kind: 'warn' }),
  L('eg.railway', ['EG'], [1856, 1860], 'The railway from Alexandria to Cairo is open (1856), the first in Africa: a day where the Nile boats took a week.', '🚂', { age: [8, 99], odds: 0.6 }),
  L('eg.cotton', ['EG'], [1862, 1865], 'America is at war with itself and Lancashire is starved of cotton: in the Delta the price of long-staple has quadrupled, and everyone with a feddan has planted it.', '🌱', { age: [12, 99] }),
  L('eg.cottonBust', ['EG'], [1866, 1868], 'The American war is over and the cotton price has collapsed. Men who borrowed from the Greek moneylenders to plant it are selling land.', '📉', { age: [16, 99], kind: 'warn' }),
  L('eg.kuttab', ['EG', 'MA', 'DZ', 'SA', 'IQ'], [1850, 1935], 'Mornings at the kuttab: the sheikh, the cane, the wooden slate, and the Qur\'an learned by heart in a singsong with twenty other children.', '📜', { age: [5, 8], muslim: true, odds: 0.8 }),
  L('eg.corveeEnds', ['EG'], [1889, 1892], 'The corvée for clearing the canals is being abolished: the British paid off the debt for it and the government now hires the labour. Your father no longer goes with the village gang each winter.', '🧺', { age: [8, 99] }),
  L('eg.malaria', ['EG'], [1942, 1944], 'Malaria has come down the Nile into Upper Egypt with a new mosquito from the Sudan: whole villages are sick at harvest, and tens of thousands have died.', '🦟', { age: [0, 99], odds: 0.5, kind: 'bad', stats: { health: -4 } }),
  L('eg.cholera47', ['EG'], [1947, 1947], 'Cholera, autumn 1947: the villages of the Delta are cordoned off, and the vaccinators go house to house. Some ten thousand died before it was stopped.', '🦠', { age: [0, 99], odds: 0.8, kind: 'bad', stats: { health: -3 } }),
  L('eg.waqf', ['EG'], [1952, 1954], 'The new regime\'s Law 180 of 1952 ends family endowments: the waqf your great-grandfather set up for his descendants is dissolved, and its land shared out among the heirs. The charitable waqfs go to the Ministry of Awqaf.', '📜', { age: [18, 99] }),
  L('eg.freeSchool', ['EG'], [1953, 1962], 'School is free now, the secondary schools too; from 1962 the universities as well. The classrooms hold sixty.', '🏫', { age: [7, 17], odds: 0.6 }),
  L('eg.graduateJob', ['EG'], [1964, 1995], (s, y) => `The state's promise to every graduate: a government post. Your letter of appointment from the Manpower ministry came ${y < 1975 ? 'within the year' : 'after a wait of years, as everyone\'s does now'}, at a desk with three others and little to do.`, '🗂️', { age: [21, 27], needs: degree, odds: 0.7 }),
  L('eg.nubia', ['EG'], [1963, 1964], 'The waters behind the High Dam are rising over Old Nubia: whole villages are being moved by boat and train to new concrete houses at Kom Ombo, far from the river.', '🌊', { age: [10, 99], odds: 0.7 }),
  L('eg.dam', ['EG'], [1971, 1976], 'The High Dam is finished. The Nile no longer floods: two crops and three, electricity in the villages, and no more silt on the fields.', '⚡', { age: [10, 99] }),
  L('eg.tamwin', ['EG'], [1942, 2026], (s, y) => `The ration card (bitaqat tamwin): ${y < 1960 ? 'sugar, oil and kerosene' : 'sugar, oil, rice and tea'} at the state price from the grocer, and the subsidised baladi bread${y >= 2014 ? ', now on a smart card' : ''}.`, '🎫', { age: [18, 99], odds: 0.25 }),
  L('eg.infitah', ['EG'], [1975, 1980], 'The open door, the infitah: imported televisions and Japanese cars in Port Said\'s free zone, new millionaires, and prices that the state salaries cannot follow.', '📺', { age: [14, 99] }),
  L('eg.bread', ['EG'], [1977, 1977], 'January 1977: the government cut the bread and sugar subsidies, and Cairo and Alexandria rose. After two days and dozens of dead, Sadat restored them. The army was in the streets.', '🥖', { age: [8, 99], odds: 1, kind: 'warn', stats: { stress: 5 } }),
  L('eg.umm', ['EG'], [1937, 1972], 'On the first Thursday of the month the whole street gathered round the radio for Umm Kulthum\'s concert: one song, for hours, the crowd calling for each line again.', '📻', { age: [8, 99], odds: 0.4 }),
  L('eg.tv', ['EG'], [1960, 1962], 'Egyptian television has begun broadcasting (July 1960). The café on the corner bought a set, and charges for a seat in front of it.', '📺', { age: [8, 99], odds: 0.6 }),
  L('eg.gamiya', ['EG'], [1900, 2026], 'You joined a gam\'iyya with the neighbours: ten people, a fixed sum each month, and each month one of you takes the pot. Yours came in the seventh month.', '🤝', { age: [20, 60], odds: 0.08 }),
  L('eg.float', ['EG'], [2016, 2017], 'November 2016: the pound is floated and halves overnight against the dollar. The price of everything imported doubles; savings in pounds are worth half.', '💸', { age: [18, 99], odds: 1, kind: 'warn' }),

  /* ------------------------------------------------------------ Iran */
  L('ir.famine', ['IR'], [1870, 1872], 'The rains failed two years running. Bread doubles, then trebles; in the towns people eat grass, and the dead lie in the lanes. The Great Famine will take perhaps a tenth of the country.', '🌾', { age: [0, 99], odds: 0.8, kind: 'bad', stats: { health: -6, happiness: -6 } }),
  L('ir.telegraph', ['IR'], [1865, 1872], 'The telegraph has reached the town: a wire on poles from Tehran, part of the British line to India. The governor now hears from the Shah in a day.', '📡', { age: [12, 99], odds: 0.5 }),
  L('ir.railway', ['IR'], [1938, 1940], 'The Trans-Iranian Railway is finished (1938), from the Caspian to the Gulf through the Zagros, paid for by a tax on tea and sugar.', '🚂', { age: [8, 99], odds: 0.6 }),
  L('ir.radio', ['IR'], [1940, 1945], 'Radio Tehran has begun broadcasting (April 1940). The teahouse has a set, and the men listen to the news and the Qur\'an.', '📻', { age: [8, 99], odds: 0.5 }),
  L('ir.bread42', ['IR'], [1942, 1943], 'The Allies hold the country and the railway carries their supplies to Russia: bread is short and adulterated, and in December 1942 Tehran rioted over it.', '🍞', { age: [6, 99], odds: 0.7, kind: 'warn', stats: { stress: 4 } }),
  L('ir.literacyCorps', ['IR'], [1963, 1978], 'Instead of a rifle, a blackboard: conscripted into the Literacy Corps (Sepah-e Danesh), you spent your service teaching village children to read in a room the villagers built.', '📚', { age: [18, 26], who: 'male', needs: schooled, odds: 0.4, stats: { happiness: 3 } }),
  L('ir.landPlots', ['IR'], [1964, 1971], 'In your family\'s village the land reform has reached the sharecroppers: the landlord\'s agent is gone, the plots are theirs, and the co-operative wants its instalments.', '🌾', { age: [12, 99] }),
  L('ir.komiteh', ['IR'], [1979, 1991], 'The Komiteh: young men with rifles at checkpoints at night, sniffing for alcohol, searching cars for cassettes, and stopping couples to ask if they\'re married.', '🚧', { age: [14, 99], needs: revIR, odds: 0.7 }),
  L('ir.coupons', ['IR'], [1980, 1988], 'The war rations: a booklet of coupons (kopon) for meat, oil, sugar, rice and soap, and a queue for each.', '🎫', { age: [12, 99], needs: revIR, odds: 0.7 }),
  L('ir.uniClosed', ['IR'], [1980, 1983], 'The Cultural Revolution has shut the universities: closed in June 1980, purged, their syllabuses Islamised, and reopened only in 1983.', '🏛️', { age: [17, 30], needs: revIR, odds: 1 }),
  L('ir.segregated', ['IR'], [1980, 2026], 'Boys\' schools and girls\' schools now: separate buildings, men teaching boys and women girls, and Qur\'an and religion on every timetable.', '🏫', { age: [7, 10], needs: revIR, odds: 0.8 }),
  L('ir.music', ['IR'], [1979, 1997], 'Pop music is gone from the radio; the singers are in Los Angeles. Their cassettes come in from Dubai and pass from hand to hand.', '📼', { age: [12, 45], needs: revIR }),
  L('ir.dish', ['IR'], [1995, 2026], 'A satellite dish on the roof, under a blanket: banned since 1995, and on half the roofs in town. Every so often the police take them down, and they go back up.', '📡', { age: [15, 99], needs: revIR, odds: 0.3 }),
  L('ir.ershad', ['IR'], [2006, 2023], (s) => (s.character.gender === 'female' ? 'The Guidance Patrol\'s white vans: a manteau too short or a scarf too far back and you are taken in for a "lesson" and a pledge.' : 'The Guidance Patrol stopped you for a haircut and tight trousers. A warning, this time.'), '🚐', { age: [15, 40], needs: revIR, odds: 0.3, stats: { stress: 3 } }),

  /* ------------------------------------------------------------ Indonesia */
  L('id.krakatau', ['ID'], [1883, 1883], 'August 1883: Krakatau has blown itself apart. The sky darkened in Batavia, and waves drowned more than thirty thousand on the coasts of Java and Sumatra.', '🌋', { age: [4, 99], odds: 1, kind: 'warn' }),
  L('id.cultuur', ['ID'], [1850, 1870], 'The Cultivation System: your family\'s village gives a fifth of its land, or sixty-six days\' labour a year, to sugar, coffee or indigo for the Dutch, through the regent and the village head.', '☕', { age: [10, 99], odds: 0.7, stats: { stress: 3 } }),
  L('id.agrarian', ['ID'], [1871, 1880], 'The Agrarian Law of 1870 has opened Java and Sumatra to private planters: long leases, Chinese and Javanese coolies on Deli tobacco, and wages in place of forced crops.', '🌿', { age: [14, 99] }),
  L('id.desa', ['ID'], [1907, 1930], 'The village school (sekolah desa) has opened: three years of reading and sums in Javanese or Malay, for a few cents a month.', '🏫', { age: [6, 9], odds: 0.4 }),
  L('id.sarekat', ['ID'], [1912, 1922], 'Sarekat Islam has a branch in town: batik traders first, then everyone. Hundreds of thousands have joined, and the Dutch are worried.', '☪️', { age: [16, 99] }),
  L('id.pledge', ['ID'], [1928, 1930], 'At the Youth Congress in Batavia the students swore one motherland, one nation, one language: Indonesia. "Indonesia Raya" was played on a violin.', '🇮🇩', { age: [14, 40], odds: 0.7 }),
  L('id.rupiah', ['ID'], [1965, 1966], 'December 1965: the new rupiah, one for a thousand old. Prices rose six-fold that year anyway.', '💸', { age: [16, 99], odds: 1, kind: 'warn' }),
  L('id.threeParties', ['ID'], [1973, 1997], 'Only three may stand now: Golkar, the PPP and the PDI. Every five years the "festival of democracy", and Golkar wins.', '🗳️', { age: [17, 99], odds: 0.4 }),
  L('id.korpri', ['ID'], [1971, 1998], 'As a civil servant you belong to KORPRI, and the corps owes Golkar its "monoloyalty". The ballot is secret; your section head makes sure of the result.', '🏛️', { age: [18, 60], needs: govJob, odds: 0.6 }),
  L('id.p4', ['ID'], [1978, 1998], 'A week of P4 indoctrination (Penataran P4): the five principles of Pancasila and their thirty-six points, a test at the end, and a certificate you\'ll need for the next promotion.', '📘', { age: [15, 55], needs: (s) => s.character.age < 19 || job(s), odds: 0.4 }),
  L('id.film', ['ID'], [1984, 1997], 'Every 30 September, the film: "Pengkhianatan G30S/PKI", four hours of the generals\' murder, on TVRI and in school. Children have nightmares after it.', '🎞️', { age: [8, 18], odds: 0.6 }),
  // Approximation: "clean environment" screening was formalised in the early 1980s; earlier vetting was informal.
  L('id.clean', ['ID'], [1975, 1998], 'Your application needed a letter of "clean environment" (bersih lingkungan) from the village: proof that no one in your family was touched by the PKI in 1965. Some of your classmates cannot get one, and do not apply.', '📄', { age: [18, 30], needs: job, odds: 0.5 }),
  L('id.kb', ['ID'], [1972, 1999], '"Dua anak cukup": two children are enough. The family-planning field worker (BKKBN) comes round with the pill and the IUD, and the village head keeps a chart of the couples who use them.', '👪', { age: [20, 40], needs: married, odds: 0.4 }),
  L('id.posyandu', ['ID'], [1985, 2026], 'Once a month at the posyandu: the babies weighed in a sling on a hook, a card with a growth chart, vitamin A, and the volunteer mothers of the PKK.', '⚖️', { age: [20, 40], needs: kids, odds: 0.4 }),
  L('id.tvri', ['ID'], [1978, 1989], 'Every evening at nine, TVRI\'s "Dunia Dalam Berita" on the only channel there is, and the president opening a dam somewhere.', '📺', { age: [8, 99], odds: 0.4 }),
  L('id.petrus', ['ID'], [1983, 1985], 'The "mysterious shootings" (petrus): tattooed men said to be gangsters are found shot and left in sacks by the roadside, to be seen. Men are having their tattoos burnt off.', '🔫', { age: [12, 99], odds: 0.6, stats: { stress: 3 } }),
  L('id.swasembada', ['ID'], [1984, 1986], 'Indonesia grows all its own rice now, the government says, and Pak Harto has gone to Rome to receive a medal from the FAO.', '🌾', { age: [10, 99], odds: 0.6 }),
  L('id.krismon', ['ID'], [1998, 1998], 'The krismon: the rupiah has fallen from 2,400 to the dollar to 16,000 at its worst. Rice and cooking oil have doubled, and there are queues for the cheap sembako.', '💸', { age: [10, 99], odds: 1, kind: 'warn', stats: { stress: 5 } }),
  L('id.chineseName', ['ID'], [1966, 1968], 'The government asks citizens of Chinese descent to take Indonesian names. Your family chose one that sounds like the old surname.', '🪪', { age: [6, 99], needs: chinese, odds: 1 }),
  L('id.imlek', ['ID'], [2000, 2003], 'Gus Dur has lifted the 1967 ban: Imlek, the Chinese New Year, may be kept in public again, with lion dances in the street. From 2003 it is a national holiday.', '🧧', { age: [6, 99], needs: chinese, odds: 1 }),
  L('id.reformasi', ['ID'], [1999, 1999], 'June 1999: forty-eight parties on one ballot, the first free election since 1955. You queued, voted, and dipped your finger in the ink.', '🗳️', { age: [17, 99], odds: 1 }),
  L('id.direct', ['ID'], [2004, 2004], 'For the first time Indonesians elect their president themselves, in two rounds. A retired general, Susilo Bambang Yudhoyono, won.', '🗳️', { age: [17, 99], odds: 1 }),

  /* ------------------------------------------------------------ Bangladesh (East Bengal) */
  L('bd.zamindar', ['BD'], [1850, 1950], 'The zamindar\'s naib came for the rent, as fixed by the Permanent Settlement of 1793, and for the extra cesses that weren\'t. Your family\'s landlord lives in Calcutta and has never seen the village.', '📜', { age: [12, 99], odds: 0.15 }),
  L('bd.rail', ['BD'], [1862, 1866], 'The Eastern Bengal Railway has reached Kushtia (1862): from there the steamers go on up the rivers. Calcutta is a day away.', '🚂', { age: [10, 99], odds: 0.5 }),
  L('bd.jute', ['BD'], [1906, 1925], 'Jute: the golden fibre. The Calcutta mills and Dundee take all the Bengal delta can grow, and in good years the cultivators can pay off the moneylender.', '🌾', { age: [12, 99], odds: 0.3 }),
  L('bd.juteCrash', ['BD'], [1930, 1933], 'The Depression has halved the price of jute. Cultivators who borrowed against the crop are losing their land to the moneylender.', '📉', { age: [14, 99], odds: 0.7, kind: 'warn' }),
  L('bd.indigo', ['BD'], [1859, 1861], 'The Indigo Revolt: the ryots of Jessore and Nadia refuse to sow indigo for the European planters on their advances. The planters\' men burn houses; the Indigo Commission of 1860 sides, at last, with the cultivators.', '🔵', { age: [14, 99], odds: 0.8 }),
  L('bd.zamindariEnds', ['BD'], [1951, 1956], 'The East Bengal State Acquisition and Tenancy Act of 1950 abolishes the zamindari: the rent is paid to the government now, and many of the Hindu landlords have gone to India.', '🌾', { age: [14, 99] }),
  L('bd.saline', ['BD'], [1980, 1990], 'A BRAC worker came to every house to teach the mothers "lobon-gur": a pinch of salt and a fistful of molasses in half a seer of water, for a child with diarrhoea. She came back to check you remembered.', '🥛', { age: [16, 50], who: 'female', odds: 0.6 }),
  L('bd.flood88', ['BD'], [1988, 1988], 'The flood of 1988: two-thirds of the country under water, Dhaka too, for weeks. You moved onto the roof, then to a school on higher ground.', '🌊', { age: [0, 99], odds: 1, kind: 'bad', stats: { health: -3, stress: 8 } }),
  L('bd.cyclone91', ['BD'], [1991, 1991], 'The night of 29 April 1991: the cyclone and its surge came in over Chittagong and the islands. About 140,000 died. The concrete cyclone shelters saved those who reached them.', '🌀', { age: [0, 99], odds: 1, kind: 'bad', stats: { stress: 8 } }),
  L('bd.arsenic', ['BD'], [1997, 2006], 'They tested the tube well everyone drinks from, the one UNICEF put in to end the cholera: its spout is painted red now, for arsenic. The green one is a twenty-minute walk.', '🚰', { age: [8, 99], odds: 0.6, stats: { health: -2 } }),
  L('bd.flood98', ['BD'], [1998, 1998], 'The flood of 1998 stayed for more than two months. Rice came on the government\'s VGF cards; the boats went down streets that had been roads.', '🌊', { age: [0, 99], odds: 1, kind: 'bad', stats: { stress: 6 } }),
  L('bd.villagePhone', ['BD'], [1997, 2006], 'The village has a phone now: a Grameen loan bought a "phone lady" a mobile, and she sells calls by the minute. You rang an uncle in Dubai.', '📱', { age: [10, 99], odds: 0.5 }),
  L('bd.hartal', ['BD'], [1991, 2014], 'Another hartal: the opposition has called a strike, so the shops are shut, the buses stay off the roads, and anyone who drives risks the pickets\' stones.', '🚫', { age: [10, 99], odds: 0.2 }),
  L('bd.sidr', ['BD'], [2007, 2007], 'Cyclone Sidr, November 2007: thousands died, far fewer than in 1991; the warnings and shelters worked. The Sundarbans took the worst of it.', '🌀', { age: [0, 99], odds: 1 }),
  L('bd.bkash', ['BD'], [2012, 2020], 'You sent money home by bKash: a code on the phone, a shop agent at the other end, and no bank.', '📲', { age: [16, 99], odds: 0.5 }),
  L('bd.wage', ['BD'], [2006, 2023], (s, y) => `The garment workers have won a new minimum wage: ${y < 2010 ? 'Tk 1,662.50 a month (2006)' : y < 2013 ? 'Tk 3,000 a month (2010)' : y < 2018 ? 'Tk 5,300 a month (2013)' : y < 2023 ? 'Tk 8,000 a month (2018)' : 'Tk 12,500 a month (2023)'}, after months of protest on the Dhaka–Ashulia road.`, '🧵', { age: [16, 60], odds: 0.3 }),
  L('bd.padma', ['BD'], [2022, 2023], 'The Padma Bridge is open: the south-west, half a day by ferry, is a few hours from Dhaka by road now.', '🌉', { age: [8, 99], odds: 1 }),

  /* ------------------------------------------------------------ Turkey (and the Ottoman lands) */
  L('tr.tanzimat', ['TR'], [1850, 1876], 'The Tanzimat\'s officials have counted the household for the conscription lottery: one son in several will be drawn for the army, for years.', '📋', { age: [16, 30], who: 'male', odds: 0.4 }),
  L('tr.censor', ['TR'], [1878, 1908], 'Abdülhamid\'s censors read every newspaper before it goes out, the word "constitution" may not be printed, and the palace\'s informers (jurnalcı) are in every coffee house.', '🗞️', { age: [16, 99], odds: 0.2 }),
  L('tr.1908', ['TR'], [1908, 1909], 'July 1908: the constitution is restored. Turks, Greeks, Armenians and Jews embraced in the streets, and the censors went home.', '📜', { age: [12, 99], odds: 1 }),
  L('tr.rail', ['TR'], [1892, 1895], 'The Anatolian Railway has reached Ankara (1892), built by German capital: grain from the plateau goes to Istanbul in a day.', '🚂', { age: [10, 99], odds: 0.5 }),
  L('tr.tekke', ['TR'], [1925, 1926], 'The tekkes and the Sufi lodges are closed by law (November 1925), the dervish orders banned, and the saints\' tombs shut. Your grandfather\'s order meets, if at all, in a house.', '🕌', { age: [12, 99], needs: republicTR, odds: 1 }),
  L('tr.civilCode', ['TR'], [1926, 1927], 'The new Civil Code, taken from Switzerland\'s: one wife only, marriage before the registrar, divorce in court, and daughters inheriting with sons.', '⚖️', { age: [14, 99], needs: republicTR, odds: 1 }),
  L('tr.ezan', ['TR'], [1932, 1950], (s, y) => (y >= 1950 ? 'June 1950: the new Democrat government lets the call to prayer be sung in Arabic again. The mosques of your town all did it the first evening.' : 'The call to prayer is sung in Turkish now, by order: "Tanrı uludur". Older people pray as before at home.'), '🕌', { age: [8, 99], needs: republicTR, odds: 0.6 }),
  L('tr.surname', ['TR'], [1934, 1935], 'The Surname Law: every family must register a surname by 1936. Yours was chosen at the registry office from the clerk\'s list. The Assembly named Mustafa Kemal "Atatürk".', '🪪', { age: [10, 99], needs: republicTR, odds: 1 }),
  L('tr.vote', ['TR'], [1934, 1935], 'Women may vote and stand for the Assembly (December 1934); in 1935 eighteen women took seats.', '🗳️', { age: [18, 99], who: 'female', needs: republicTR, odds: 1 }),
  L('tr.sunday', ['TR'], [1935, 1936], 'From 1935 the weekly day of rest is Sunday, not Friday: the offices and schools shut at the weekend like Europe\'s.', '📅', { age: [10, 99], needs: republicTR, odds: 1 }),
  L('tr.bread42', ['TR'], [1942, 1946], 'Turkey is not at war, but the army is mobilised and bread is rationed on cards: a black loaf with too much maize in it.', '🍞', { age: [6, 99], needs: republicTR, odds: 0.6, stats: { stress: 2 } }),
  L('tr.koyEnst', ['TR'], [1940, 1954], 'A Village Institute: the best village children board there for five years, build their own schoolrooms, farm, play the mandolin, and go home as the village teacher.', '🎻', { age: [12, 14], needs: republicTR, odds: 0.15 }),
  L('tr.headscarf', ['TR'], [1998, 2010], 'At the university gate a "persuasion room": take off your headscarf or go home. Some classmates wear wigs over theirs; some went to study in Vienna.', '🧕', { age: [17, 24], who: 'female', muslim: true, needs: (s) => Boolean(s.education?.enrolled), odds: 0.6, stats: { stress: 5 } }),

  /* ------------------------------------------------------------ the Gulf, the Maghreb, Iraq */
  L('sa.aramco', ['SA'], [1946, 1970], 'Aramco is hiring in Dhahran: Saudi men in the oil camps beside the Americans\' fenced suburb, with English lessons and a vocational school.', '🛢️', { age: [16, 40], who: 'male', odds: 0.3 }),
  L('sa.boom', ['SA'], [1974, 1982], 'The oil boom: the price has quadrupled, cranes everywhere, interest-free loans from the Real Estate Development Fund for a villa, and Egyptian teachers, Yemeni builders and Pakistani drivers.', '🏗️', { age: [14, 99], odds: 0.7 }),
  L('sa.mutawwa', ['SA'], [1980, 2015], 'The mutawwa of the Committee for the Promotion of Virtue went down the shops at prayer time with their canes, shutting the shutters.', '📿', { age: [12, 99], odds: 0.3 }),
  L('sa.driving', ['SA'], [2018, 2019], 'June 2018: women may drive. The driving schools are full.', '🚗', { age: [18, 99], who: 'female', odds: 1 }),
  L('ma.ramadanLaw', ['MA'], [1962, 2026], 'Article 222 of the penal code (1962): a known Muslim seen eating in public in Ramadan faces jail. Cafés open only after sunset.', '⚖️', { age: [16, 99], muslim: true, odds: 0.3 }),
  L('dz.indigenat', ['DZ'], [1881, 1944], 'The Code de l\'indigénat: as a "native" you can be fined or jailed by an administrator without trial, for leaving the commune without a permit, for "disrespect" to an official.', '📜', { age: [16, 99], odds: 0.3, stats: { stress: 3 } }),
  L('dz.stop', ['DZ'], [1973, 1975], 'September 1973: after murders of Algerians in Marseille, Boumediene suspends emigration to France.', '🛑', { age: [16, 99], odds: 1 }),
  L('iq.landReform', ['IQ'], [1958, 1960], 'The Agrarian Reform Law of September 1958 has taken the shaikhs\' great estates for the fellahin, and the old Tribal Disputes Code is abolished.', '🌾', { age: [14, 99], odds: 1 }),
  L('iq.ration', ['IQ'], [1991, 2003], 'Under the sanctions the ration card is the family\'s lifeline: flour, rice, sugar, tea and oil from the agent each month. The dinar is worth so little that salaries are counted in bricks of notes.', '🎫', { age: [8, 99], odds: 0.6, kind: 'warn' }),
];
