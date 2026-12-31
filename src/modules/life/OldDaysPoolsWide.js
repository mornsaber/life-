/**
 * The widest layer of the everyday, 1800–1919 (format: OldDaysPools.js). Lines that fit nearly
 * any life of the period, worded for each country where the words differ, then a further handful
 * for each country whose pools were thinnest (West and East Africa, Southeast Asia, South Asia,
 * the Middle East, East Asia, Latin America, eastern Europe). Approximation: common experience,
 * not every family's. The timeless ones (weather, neighbours, family, old age) run on to 1939, so
 * the old age of a life born in the 1800s keeps its everyday too.
 */
import { V, settler } from './OldDaysPools.js';

const NORTH_NG = ['kano', 'abuja', 'wudil', 'kwali'];
const north = (s) => NORTH_NG.includes(s.character.regionId);
const COIN = (c) => V(c, { GB: 'a penny', IE: 'a penny', US: 'a nickel', CA: 'a nickel', AU: 'a penny', FR: 'a sou', DE: 'a groschen', IT: 'a soldo', ES: 'a real', RU: 'a kopeck', UA: 'a kopeck', PL: 'a grosz', TR: 'a para', EG: 'a piastre', IR: 'a shahi', IN: 'a pice', PK: 'a pice', BD: 'a pice', CN: 'a copper cash', JP: 'a sen', KR: 'a copper', VN: 'a string of cash', ID: 'a duit', PH: 'a centavo', MX: 'a centavo', BR: 'a vintém', AR: 'a centavo', CO: 'a centavo', NG: 'a string of cowries', KE: 'a pice', ZA: 'a penny' }, 'a copper');
const WEDDING = (c) => V(c, { CATH: 'a Mass, a procession behind a fiddler, and three days of eating and dancing', PROT: 'the church, a breakfast at the bride\'s mother\'s, and the couple off to their own two rooms', ORTH: 'crowns held over the couple, bread and salt at the door, and a feast that ran for days', MUSL: 'the contract signed before the imam, the bride taken to her husband\'s house in procession with drums', SASIA: 'the procession with the groom on a horse, the fires, the priest, and the whole village fed', EASIA: 'the bride carried in a red sedan chair, firecrackers, and bows to the groom\'s ancestors', SEASIA: 'betel nuts and gifts exchanged, a feast for the village, and the couple bowing before the altar', AFR: 'the bride wealth counted, drumming, dancing and palm wine for two days' }, 'a feast and a dance');

export const WIDE_LINES = [
  /* ---- Seasons and weather ---- */
  ['home', 'hardWinter', 1800, 1939, { not: ['SEASIA', 'NG', 'KE', 'IN', 'BD', 'BR', 'CO'] }, 'A hard winter: the water frozen in the jug, the well frozen, the animals brought into the house, and old people dying in their beds.', '❄️'],
  ['home', 'drySummer', 1800, 1939, { p: 'rural' }, 'A dry summer: the crops thin, the price of hay up, and the priest leading a procession through the fields to pray for rain.', '☀️'],
  ['home', 'storm', 1800, 1939, {}, 'A great storm in the night took off half the roof and the big tree by the road. Everyone was out at dawn mending and gathering wood.', '🌪️'],
  ['home', 'locusts', 1800, 1939, { c: ['EG', 'IR', 'TR', 'PK', 'IN', 'NG', 'KE', 'ZA', 'AR'] }, 'Locusts came, a cloud that darkened the sun; people banged pots and lit fires, and in two days the fields were bare.', '🦗'],
  ['home', 'earthquake', 1800, 1939, { c: ['JP', 'IR', 'TR', 'IT', 'CO', 'PH', 'ID', 'MX', 'CN'] }, 'The earth shook in the night. The walls cracked, the lamps swung, and people slept outside for a week for fear it would come again.', '🌋'],
  ['home', 'goodHarvest', 1800, 1939, { p: 'rural', a: [8, 90] }, 'A good harvest at last: the barns full, debts paid off, a new dress or a pair of boots, and a harvest home with dancing.', '🌾'],
  ['home', 'typhoon', 1800, 1939, { c: ['PH', 'VN', 'JP', 'CN', 'BD', 'KR'] }, 'The typhoon came in off the sea: houses flattened, boats smashed, and the rice lying flat in the fields.', '🌀'],

  /* ---- Animals ---- */
  ['home', 'pigKilling', 1800, 1939, { p: 'rural', not: ['MUSL', 'IN', 'NG'] }, 'The pig was killed in November: the whole family at work, the blood for black pudding, the hams salted, and fresh meat shared with the neighbours.', '🐖'],
  ['home', 'wolves', 1800, 1899, { c: ['RU', 'UA', 'PL', 'ES', 'IT', 'TR'], p: 'rural' }, 'Wolves came down to the village in the snow and took a sheep from the fold. The men sat up with guns for a week.', '🐺'],
  ['home', 'tiger', 1800, 1939, { c: ['IN', 'BD', 'VN', 'ID'], p: 'rural' }, 'A tiger has taken a buffalo calf at the edge of the village; nobody goes out after dark, and the women go to the river in groups.', '🐅'],
  ['home', 'snakebite', 1800, 1939, { c: ['IN', 'BD', 'PK', 'AU', 'BR', 'NG', 'KE', 'ZA', 'VN', 'ID', 'PH'], p: 'rural' }, 'A neighbour\'s boy was bitten by a snake in the field; the snake charmer was sent for, and the boy lived, or the snake was not poisonous.', '🐍'],
  ['home', 'horseBought', 1800, 1939, { p: 'rural', a: [20, 70], cls: 'notPoor' }, 'Your father bought a horse at the fair after an hour of haggling, slapping hands and walking away twice.', '🐴'],
  ['home', 'cowDied', 1800, 1939, { p: 'rural', cls: 'poor' }, 'The cow died. It was the family\'s milk, butter and savings, and it will be years before there is another.', '🐄'],

  /* ---- Neighbours and the village ---- */
  ['town', 'weddingFeast', 1800, 1939, { a: [6, 90] }, (s, y, c) => `A neighbour\'s wedding: ${WEDDING(c)}.`, '💒'],
  ['town', 'neighbourQuarrel', 1800, 1939, { a: [10, 90] }, 'A quarrel with the neighbours over a hen that laid in the wrong yard went on for a whole summer; the women of the two houses still don\'t speak.', '🐓'],
  ['town', 'oldestDied', 1800, 1939, { a: [8, 90] }, 'The oldest woman in the village died, who remembered the old days; she was buried with half the village following.', '⚱️'],
  ['town', 'scandal', 1800, 1939, { a: [14, 90] }, 'A scandal: a girl from the next street is expecting and won\'t name the father. The women talk of nothing else at the well.', '🤫'],
  ['town', 'soldierHome', 1800, 1939, { a: [8, 90] }, 'A soldier came home after years away, thin, brown and with one arm, and sat in the inn telling stories of places nobody had heard of.', '🎖️'],
  ['town', 'pedlar', 1800, 1914, { p: 'rural' }, (s, y, c) => `The pedlar came round with his pack: needles, ribbons, cheap prints, ${V(c, { EASIA: 'medicines and almanacs', SASIA: 'glass bangles and spices', MUSL: 'kohl, henna and amulets', AFR: 'beads, salt and cloth' }, 'ballads and almanacs')}, and all the news of the district.`, '🎒'],
  ['town', 'roma', 1800, 1919, { c: ['GB', 'FR', 'DE', 'IT', 'ES', 'RU', 'UA', 'PL', 'TR', 'AT', 'HU'], p: 'rural' }, 'Travellers camped at the crossroads with their horses and wagons; they mend pots, trade horses and tell fortunes, and the farmers count their hens.', '🐎'],
  ['town', 'thief', 1800, 1939, { a: [10, 90] }, 'A thief was caught in the market and beaten by the crowd before the watch could reach him.', '👊'],
  ['town', 'fightFair', 1800, 1939, { sex: 'm', a: [16, 40] }, 'There was a fight at the fair between the young men of your village and the next one over, as there is every year.', '🥊'],
  ['town', 'smugglers', 1800, 1899, { c: ['GB', 'IE', 'FR', 'ES', 'IT', 'NL'], p: 'rural' }, 'Everyone knows who brings in the brandy and tobacco by night, and nobody tells the excise men.', '🛶'],
  ['town', 'poachers', 1800, 1899, { c: ['GB', 'IE', 'DE', 'FR', 'AT'], p: 'rural', sex: 'm', a: [14, 60] }, 'A man from the village was taken by the gamekeepers with two rabbits in his coat; poaching from the squire\'s land means prison.', '🐇'],
  ['town', 'strangerArrives', 1800, 1939, { p: 'rural' }, 'A stranger came to the village and stayed a week, and nobody could find out what he wanted. When he left they talked about him for a year.', '🧥'],
  ['town', 'priestVisit', 1800, 1939, { a: [6, 90] }, (s, y, c) => `${V(c, { CATH: 'The priest', PROT: 'The minister', ORTH: 'The priest', MUSL: 'The imam', SASIA: 'The family priest', EASIA: 'A monk from the temple', SEASIA: 'A monk', AFR: 'The elder' }, 'The priest')} called at the house and drank tea, and asked after everyone, and noticed what was new.`, '🫖'],
  ['town', 'letterCame', 1800, 1939, { a: [10, 90] }, 'A letter came, which is an event: everyone gathered while somebody who could read opened it at the table.', '✉️'],
  ['town', 'firstPhotograph', 1860, 1919, { a: [6, 90], c: ['WEST', 'EEU', 'LATAM', 'JP', 'IN', 'TR', 'EG'] }, 'A travelling photographer set up in the square, and the family was photographed in its best, everyone holding still and stern.', '📷'],
  ['town', 'sawSea', 1800, 1939, { a: [8, 40] }, 'You saw the sea for the first time, or a city, and couldn\'t stop talking about it for a month.', '🌊'],
  ['town', 'almsDay', 1800, 1939, { a: [6, 90] }, 'On the feast day the better-off families give alms at the door: bread, coins and old clothes, and the poor line up for them.', '🥖'],
  ['town', 'warRumour', 1800, 1939, { a: [12, 90] }, 'Rumours of war run through the market: soldiers on the roads, the price of salt up, and the young men nervous.', '📢'],
  ['town', 'electionDay', 1830, 1919, { c: ['GB', 'US', 'FR', 'CA', 'AU', 'NZ', 'BE', 'NL', 'IT', 'ES', 'MX', 'AR', 'CO', 'BR'], sex: 'm', a: [21, 90] }, 'Election day: beer for voters at the candidate\'s inn, rosettes, a brass band, and a fight or two by evening.', '🗳️'],
  ['town', 'execution', 1800, 1899, { c: ['CN', 'JP', 'KR', 'VN', 'IR', 'TR', 'EG'] }, 'A public execution in the market square, the head shown afterwards on a pole as a warning; people went to look and came home quiet.', '⚔️'],
  ['town', 'officialsPass', 1800, 1919, { c: ['EASIA', 'SASIA', 'SEASIA', 'MUSL', 'AFR', 'EEU'] }, (s, y, c) => `${V(c, { CN: 'The magistrate', JP: 'The daimyo\'s procession', KR: 'The governor', VN: 'The mandarin', ID: 'The Dutch Resident', PH: 'The governor', IN: 'The Collector', PK: 'The Deputy Commissioner', BD: 'The Collector', EG: 'The mudir', IR: 'The governor', TR: 'The kaymakam', NG: 'The chief', KE: 'The District Officer', RU: 'The district police chief', UA: 'The district police chief', PL: 'The district police chief' }, 'The governor')} passed along the road with his men, and everyone stood back and bowed, or got out of the way.`, '🏇'],

  /* ---- Adult life ---- */
  ['money', 'firstWage', 1800, 1939, { a: [12, 18], job: true }, 'You brought your first wages home and put them on the table; your mother gave you back a little for yourself.', '💵'],
  ['money', 'lostPurse', 1800, 1939, { a: [14, 90] }, (s, y, c) => `You lost your purse at the market, down to the last ${COIN(c).replace(/^an? /, '')}. You went over the ground three times.`, '👛'],
  ['money', 'debtPaid', 1800, 1939, { a: [20, 90], cls: 'poor' }, 'You paid off a debt that had hung over the family for years, and went to bed feeling rich.', '🧾'],
  ['money', 'coin', 1800, 1939, { a: [6, 12] }, (s, y, c) => `Someone gave you ${COIN(c)} for running an errand, the first money of your own, and you thought hard about what to spend it on.`, '🪙'],
  ['home', 'mourning', 1800, 1939, { a: [16, 90] }, (s, y, c) => `${V(c, { EASIA: 'The family wore white', SASIA: 'The widow put on white and broke her bangles', MUSL: 'The family received mourners for three days', AFR: 'The family shaved their heads in mourning' }, 'The family went into black: armbands, crape on the hat, and a year without parties')} after a death in the family.`, '🖤'],
  ['home', 'parentsAge', 1800, 1939, { a: [30, 55] }, 'Your parents are getting old; one of you will take them in, and everyone knows who it will be.', '👵'],
  ['home', 'moveHouse', 1800, 1939, { a: [18, 70], p: 'urban' }, 'You moved house: everything on a handcart, three streets away, the clock carried by hand so as not to break it.', '🛒'],
  ['home', 'newBaby', 1800, 1939, { a: [8, 16] }, 'A new baby in the house, again; you are the one who rocks the cradle while your mother works.', '👶'],
  ['work', 'injury', 1800, 1939, { a: [16, 65], job: true }, 'A man you work with was crushed; there is no pay while he is off, and the men passed round a hat for his family.', '🎩'],

  /* ---- Old age ---- */
  ['home', 'grandchildren', 1800, 1939, { a: [55, 99] }, 'You mind the grandchildren while their parents work: stories, rhymes, and the same warnings your grandmother gave you.', '👧'],
  ['town', 'doorstep', 1800, 1939, { a: [60, 99] }, 'You sit at your door in the evening with the other old people and watch the street; you know everyone\'s business and their parents\' too.', '🪑'],
  ['home', 'friendsGone', 1800, 1939, { a: [60, 99] }, 'Of the children you grew up with, only two or three are left. You go to a funeral most months now.', '🕯️'],
  ['home', 'oldSongs', 1800, 1939, { a: [55, 99] }, 'You sing the old songs, the ones nobody young knows the words to any more.', '🎵'],
  ['home', 'willMade', 1800, 1939, { a: [55, 99], cls: 'notPoor' }, 'You had your will written: who gets the house, the clock and the good china. The family pretended not to be interested.', '📜'],
  ['home', 'oldDependence', 1800, 1939, { a: [65, 99], cls: 'poor' }, 'You live with your married daughter now, in the corner by the fire, and try to be no trouble.', '🔥'],

  /* ---- Nigeria ---- */
  ['town', 'ngMarketWomen', 1800, 1919, { c: ['NG'], sex: 'f', a: [14, 80], t: (s) => !north(s) }, 'The market women\'s association decides prices, settles quarrels, and has a leader the chiefs themselves listen to; you trade cloth on your own account.', '🧺'],
  ['town', 'ngTalkingDrum', 1800, 1919, { c: ['NG'], t: (s) => !north(s) }, 'The talking drum speaks in the oba\'s courtyard: praise names, news, and summons that everyone who knows the tones can understand.', '🥁'],
  ['town', 'ngDurbar', 1800, 1919, { c: ['NG'], t: north }, 'At the Sallah festival the horsemen ride at a gallop to the emir and stop dead before him, in quilted armour and bright robes.', '🐎'],
  ['work', 'ngKola', 1800, 1919, { c: ['NG'] }, 'Kola nuts are broken to welcome every guest; the traders carry them north to Kano by donkey and bring back cattle and cloth.', '🌰'],
  ['home', 'ngNaming', 1800, 1919, { c: ['NG'], a: [12, 80] }, 'A naming ceremony for a new baby in the compound on the eighth day: names given by each grandparent, and honey, salt and kola touched to its lips.', '👶'],
  ['work', 'ngPalmWine', 1800, 1919, { c: ['NG'], sex: 'm', a: [14, 70], t: (s) => !north(s) }, 'You climb the palm trees with a loop of rope to tap the wine at dawn, before it turns sour in the sun.', '🌴'],
  ['town', 'ngColonial', 1900, 1919, { c: ['NG'], a: [12, 90] }, 'The British have a District Officer now, ruling through the chiefs: taxes, road work, and a court where your case is heard through an interpreter.', '🇬🇧'],
  ['town', 'ngSlaveRaid', 1800, 1870, { c: ['NG'], a: [8, 90] }, 'Raiders took people from a farming village nearby; the men go armed to the fields, and the children are kept inside the walls.', '⛓️'],

  /* ---- Kenya ---- */
  ['town', 'keDance', 1800, 1919, { c: ['KE'], a: [12, 40] }, 'The young men and women dance in the moonlight in the open ground, the warriors leaping, the girls in their beads.', '💃'],
  ['work', 'keHerdsRaid', 1800, 1899, { c: ['KE'], sex: 'm', a: [16, 35] }, 'The warriors of the next people raided the herds in the night; your age-set followed their trail for three days to take them back.', '🐄'],
  ['home', 'keMilkGourd', 1800, 1919, { c: ['KE'] }, 'Milk is kept in gourds cleaned with charcoal smoke, and drunk with blood from the cattle in hard times.', '🥛'],
  ['town', 'keCoast', 1800, 1919, { c: ['KE'], t: (s) => s.character.regionId === 'mombasa' }, 'On the coast the dhows come in on the monsoon from Arabia and India, with dates and cloth, and leave with mangrove poles and ivory.', '⛵'],
  ['town', 'keMission', 1890, 1919, { c: ['KE'], a: [8, 20] }, 'The mission station has a school where they teach reading in Swahili or English; some families send a son to learn the white men\'s ways.', '📖'],
  ['home', 'keFamine1898', 1898, 1900, { c: ['KE'], a: [4, 99] }, 'The famine of the rupee years: the rains failed after the cattle plague and the smallpox, and people walked to the railway and the mission for food.', '🌾'],
  ['town', 'keSettlers', 1904, 1919, { c: ['KE'], a: [12, 90] }, 'White settlers are taking up land in the highlands with the government\'s leave; families who grazed and farmed there are told to move.', '🏚️'],
  ['money', 'keRupees', 1900, 1919, { c: ['KE'], a: [12, 90] }, 'Rupees and pice are the money now for the hut tax and the shops of the Indian traders along the railway.', '🪙'],

  /* ---- Egypt, Turkey, Iran ---- */
  ['home', 'egFellahDress', 1800, 1919, { c: ['EG'], p: 'rural' }, 'The men wear a blue galabiya and a skullcap; the women a black robe, a veil in town, and silver anklets.', '👘'],
  ['town', 'egAzhar', 1800, 1919, { c: ['EG'], sex: 'm', a: [12, 25], cls: 'notPoor' }, 'A cousin has gone to study at al-Azhar in Cairo, sitting at the foot of a column with his teacher for years.', '📚'],
  ['town', 'egRailwayCairo', 1867, 1919, { c: ['EG'], p: 'urban' }, 'The Khedive\'s Cairo: new boulevards, an opera house, gas lamps, and the old city left behind its gates.', '🏛️'],
  ['work', 'egCottonPick', 1830, 1919, { c: ['EG'], p: 'rural', a: [8, 60] }, 'Cotton picking in the autumn: children taken out of school to strip the bolls, and the sacks weighed by the merchant\'s agent.', '🌱'],
  ['town', 'trLetterWriter', 1800, 1919, { c: ['TR', 'EG', 'IR'], a: [14, 90] }, 'You went to the letter writer by the mosque to send word to a relative; he wrote it in his finest hand and read it back to you.', '✍️'],
  ['home', 'trCoffee', 1800, 1919, { c: ['TR'] }, 'Coffee is made in a little pot on the brazier, and the grounds read for fortunes by the old women when the cup is turned over.', '☕'],
  ['work', 'trConscription', 1843, 1919, { c: ['TR'], sex: 'm', a: [20, 25] }, 'You were taken for the army by lot; the service is years long, in Yemen or the Balkans, and many never come back.', '🪖'],
  ['town', 'trFez', 1829, 1919, { c: ['TR'], sex: 'm', a: [12, 99] }, 'You wear the fez, as every man does since the Sultan ordered it instead of the turban.', '🎩'],
  ['home', 'irChador', 1800, 1919, { c: ['IR'], sex: 'f', a: [10, 99] }, 'You go out only in the chador, with an older woman, to the bathhouse, the shrine or a relative\'s house.', '🧕'],
  ['town', 'irBazaar', 1800, 1919, { c: ['IR'], p: 'urban' }, 'The bazaar is the city: the guilds, the merchants, the mosque, and when the bazaar shuts its shutters the Shah himself listens.', '🏺'],
  ['work', 'irOpium', 1860, 1919, { c: ['IR'], p: 'rural', a: [12, 70] }, 'The landlord has put the fields under opium for export instead of wheat; the poppy pays, but when the harvest fails there is no bread.', '🌺'],

  /* ---- South Asia ---- */
  ['town', 'inDak', 1837, 1919, { c: ['IN', 'PK', 'BD'], a: [10, 90] }, 'The dak runner with his spear and bells brings the mail along the road, relay by relay; the postmaster reads letters aloud for the villagers who can\'t.', '📯'],
  ['home', 'inChildMarriage', 1800, 1919, { c: ['IN', 'BD', 'PK'], a: [8, 14] }, 'A cousin your age has been married; she will stay at home until she is older and then go to her husband\'s family.', '💍'],
  ['work', 'inSepoy', 1800, 1919, { c: ['IN', 'PK'], sex: 'm', a: [16, 40] }, (s, y) => `Men from your district enlist in ${y < 1858 ? 'the Company\'s army' : 'the Indian Army'} as sepoys: steady pay, a pension, and honour in the village.`, '🪖'],
  ['home', 'inHoli', 1800, 1919, { c: ['IN'], a: [4, 70] }, 'Holi: coloured powder and water thrown at everyone, caste and age forgotten for one day, and bhang in the sweets.', '🌈'],
  ['work', 'bdIndigoField', 1800, 1860, { c: ['BD', 'IN'], p: 'rural', a: [14, 70] }, 'The planter\'s men have marked your best field for indigo; the advance you were forced to take means you can never pay off the debt.', '🌿'],
  ['home', 'pkWinter', 1800, 1919, { c: ['PK'], a: [6, 99] }, 'In winter the family sleeps under heavy quilts with the brazier in the room, and in summer on the roof under the stars.', '🌙'],
  ['town', 'pkSufi', 1800, 1919, { c: ['PK', 'BD', 'IN'], a: [8, 99] }, 'The urs of the saint at his shrine: qawwali through the night, lamps, and pilgrims tying threads to the screen for wishes.', '🎶'],

  /* ---- East Asia ---- */
  ['town', 'cnTeahouse', 1800, 1919, { c: ['CN'], sex: 'm', a: [16, 99] }, 'The old men take their songbirds in cages to the teahouse in the morning and hang them up to sing while they talk.', '🐦'],
  ['work', 'cnGrandCanal', 1800, 1899, { c: ['CN'], sex: 'm', a: [16, 50] }, 'The grain boats go up the Grand Canal to Peking; the boatmen\'s guilds are a power, and when the canal silts the towns along it die.', '🛶'],
  ['home', 'cnKitchenGod', 1800, 1919, { c: ['CN'], a: [4, 90] }, 'At the year\'s end the kitchen god\'s paper picture is burned with honey on his lips, so he speaks sweetly of the family in heaven.', '🍯'],
  ['town', 'cnTaipingRefugees', 1853, 1866, { c: ['CN'], a: [6, 99] }, 'Refugees from the rebellion along the Yangtze crowd the roads, whole towns emptied and the fields gone to weeds.', '🧳'],
  ['town', 'jpTerakoya', 1800, 1872, { c: ['JP'], a: [6, 12] }, 'You learn to read and write at the terakoya, a temple school, copying characters with a brush until your fingers are black.', '🖌️'],
  ['home', 'jpOshogatsu', 1800, 1919, { c: ['JP'], a: [4, 99] }, 'New Year: the house cleaned top to bottom, rice cakes pounded with mallets, pine and bamboo at the gate, and the first shrine visit.', '🎍'],
  ['town', 'jpModernHair', 1880, 1919, { c: ['JP'], p: 'urban', a: [10, 99] }, 'In town men wear bowler hats with their kimono, and the post office, the police and the schools are all in Western-style buildings.', '🎩'],
  ['town', 'krPansori', 1800, 1919, { c: ['KR'], a: [10, 99] }, 'A pansori singer performed in the market with a drummer: one voice for every character, for hours, and the crowd shouting encouragement.', '🎤'],
  ['home', 'krSeollal', 1800, 1919, { c: ['KR'], a: [4, 99] }, 'New Year: everyone in new clothes, bowing to the grandparents, rice-cake soup, and kites flown until the fifteenth day.', '🪁'],

  /* ---- Southeast Asia ---- */
  ['town', 'vnWaterPuppets', 1800, 1919, { c: ['VN'], a: [4, 99] }, 'Water puppets at the village pond: dragons and fishermen dancing on the water, the puppeteers hidden behind a bamboo screen up to their waists.', '🐉'],
  ['work', 'vnCorvee', 1800, 1919, { c: ['VN'], sex: 'm', a: [18, 55] }, 'The men owe days of labour on the dykes and the roads each year; under the French it is worse, and the head tax higher.', '⛏️'],
  ['home', 'vnBetel', 1800, 1919, { c: ['VN', 'ID', 'PH', 'IN', 'BD'], a: [16, 99] }, 'Everyone chews betel: lime, areca nut and leaf, teeth stained black and lips red, and it is offered to every guest.', '🍃'],
  ['town', 'vnFrench', 1870, 1919, { c: ['VN'], p: 'urban', a: [10, 99] }, 'The French have built a cathedral, a post office and an opera house in the city; Vietnamese may only enter some places as servants.', '🏛️'],
  ['work', 'idRiceTerraces', 1800, 1919, { c: ['ID'], p: 'rural', a: [10, 70] }, 'The subak, the water temple society, decides when each terrace gets water, and the priests set the planting days.', '🌾'],
  ['home', 'idSlametan', 1800, 1919, { c: ['ID'], a: [6, 99] }, 'A slametan for a birth: neighbours sit in a circle for prayers, and the rice cone and dishes are shared out to take home.', '🍚'],
  ['town', 'idHaj', 1850, 1919, { c: ['ID'], a: [20, 80] }, 'A neighbour has come back from Mecca on the steamship, a hajji in white cap and robe; the Dutch watch the returned pilgrims closely.', '🕌'],
  ['work', 'phAbaca', 1800, 1919, { c: ['PH'], p: 'rural', a: [12, 70] }, 'You strip abaca fibre or plant tobacco for the merchants, who lend against the crop and buy it at their own price.', '🌿'],
  ['town', 'phSenakulo', 1800, 1919, { c: ['PH'], a: [6, 99] }, 'Holy Week: the pasyon chanted day and night from a book, the passion play in the plaza, and penitents whipping themselves in the street.', '✝️'],
  ['town', 'phAmerican', 1901, 1919, { c: ['PH'], a: [6, 30] }, 'American teachers, the Thomasites, have come to teach in English; your lessons are about George Washington and snow.', '🍎'],

  /* ---- Latin America ---- */
  ['town', 'mxMariachi', 1800, 1919, { c: ['MX'], a: [10, 99] }, 'Musicians with violins and guitars came to sing at a window at dawn for a saint\'s day; the whole street woke up.', '🎻'],
  ['work', 'mxMine', 1800, 1919, { c: ['MX'], sex: 'm', a: [14, 50], cls: 'poor' }, 'The silver mines take men from the villages; they climb out on notched poles with the ore on their backs.', '⛏️'],
  ['town', 'mxRevolution', 1910, 1919, { c: ['MX'], a: [8, 99] }, 'The revolution: armies of one general and then another through the town, horses taken, trains blown up, and nobody knows who will be in charge next month.', '🔥'],
  ['town', 'brFesta', 1800, 1919, { c: ['BR'], a: [4, 90] }, 'The June festivals of Saint John: bonfires, quadrille dances in straw hats, and hot corn and peanuts.', '🔥'],
  ['work', 'brSugar', 1800, 1919, { c: ['BR'], p: 'rural', a: [12, 70] }, 'The sugar mill grinds day and night at harvest; the boiling house roars, and accidents at the rollers take hands.', '🍬'],
  ['town', 'arPulperia', 1800, 1919, { c: ['AR'], p: 'rural', sex: 'm', a: [14, 80] }, 'At the pulpería on the plain the gauchos drink, play cards, sing payadas and sometimes fight with knives.', '🔪'],
  ['work', 'arWheat', 1880, 1919, { c: ['AR'], p: 'rural', a: [14, 60] }, 'Italian tenant families are breaking the pampa for wheat on short leases; the harvest goes by rail to the port at Rosario.', '🌾'],
  ['town', 'coArepa', 1800, 1919, { c: ['CO'], a: [6, 99] }, 'On Sundays the town gathers in the plaza after Mass: market stalls, chicha, a band, and everyone in their best.', '⛪'],
  ['work', 'coGold', 1800, 1919, { c: ['CO'], p: 'rural', a: [14, 60] }, 'Families wash gold in the rivers with wooden pans, as their grandparents did, and sell the dust to the merchant in town.', '✨'],

  /* ---- Eastern Europe ---- */
  ['home', 'ruMaslenitsa', 1800, 1919, { c: ['RU', 'UA'], a: [4, 90] }, 'Maslenitsa, butter week before Lent: pancakes every day, sledging, fist fights between villages, and a straw doll burned at the end.', '🥞'],
  ['town', 'ruTsarPortrait', 1800, 1919, { c: ['RU', 'UA', 'PL'], a: [10, 99] }, 'The Tsar\'s portrait hangs in the school, the post station and the inn; the priest prays for him at every service.', '🖼️'],
  ['work', 'uaChumak', 1800, 1880, { c: ['UA'], sex: 'm', a: [16, 60] }, 'The chumaky set off with ox wagons for the Crimea for salt and fish, a journey of months, singing their road songs.', '🐂'],
  ['town', 'plGentry', 1800, 1919, { c: ['PL'], a: [10, 99] }, 'The manor house is where the szlachta live: sabres on the wall, Polish spoken proudly, and the peasants still not sure they are the same nation.', '🏰'],
  ['home', 'plMushrooms', 1800, 1919, { c: ['PL', 'RU', 'UA'], p: 'rural', a: [6, 90] }, 'In autumn the whole family goes to the forest for mushrooms; they are dried on strings by the stove for the winter.', '🍄'],

  /* ---- Spain, Italy, Australia, Canada, South Africa ---- */
  ['town', 'esRomeria', 1800, 1919, { c: ['ES'], a: [6, 90] }, 'The romería: the whole village walks out to the hermitage of its Virgin, with carts, food, guitars and dancing on the way back.', '🛤️'],
  ['town', 'itEmigrantReturn', 1890, 1919, { c: ['IT'], a: [10, 99] }, 'A man has come back from America with gold teeth and a watch chain, and built the biggest house in the village: "the American".', '🏠'],
  ['town', 'auMates', 1850, 1919, { c: ['AU'], sex: 'm', a: [16, 70] }, 'Your mates are everything: you would go without for them, and they for you. The bosses and the squatters are another kind of people.', '🤝'],
  ['town', 'caHockey', 1880, 1919, { c: ['CA'], sex: 'm', a: [8, 50] }, 'Every winter the pond is flooded for a rink, and hockey games go on until it\'s too dark to see the puck.', '🏒'],
  ['town', 'zaNagmaal', 1800, 1919, { c: ['ZA'], a: [6, 99], t: settler }, 'Nagmaal: farm families trek by wagon to town for the communion, camp round the church for days, and do a year\'s shopping and courting.', '⛪'],
];
