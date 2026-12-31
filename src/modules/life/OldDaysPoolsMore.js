/**
 * More of the everyday, 1800–1919 (see OldDaysPools.js for the format): childhood everywhere, then
 * each of the thirty countries the content sweep measured, in its own terms. Approximation:
 * the common experience of the period and place, not every family's.
 */
import { stateIdOf } from './Regions.js';
import { settler } from './OldDaysPools.js';

const NORTH_NG = ['kano', 'abuja', 'wudil', 'kwali'];
const north = (s) => NORTH_NG.includes(s.character.regionId);
const SOUTH_US = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA'];

export const MORE_LINES = [
  /* ---------------- Childhood, everywhere ---------------- */
  ['home', 'kidGames', 1800, 1939, { a: [6, 11] }, 'You play in the street or the yard with whatever there is: knucklebones, a hoop and stick, a ball of rags, and games with rules older than anyone.', '🪀'],
  ['home', 'kidChores', 1800, 1939, { a: [6, 12] }, 'Before you play there are jobs: fetching, carrying, sweeping, minding the little ones and feeding the animals.', '🧺'],
  ['home', 'handMeDowns', 1800, 1939, { a: [6, 14], cls: 'poor' }, 'Your clothes were your brother\'s or sister\'s before you, and will be the next one\'s after; your boots are for winter only.', '👞'],
  ['town', 'schoolOrNot', 1800, 1880, { a: [7, 12], cls: 'poor', not: ['DE', 'NL', 'SE', 'NO', 'DK', 'CH'] }, 'You go to school when there is no work for you at home, which is not often; you can write your name and a little more.', '📝'],
  ['town', 'dameSchool', 1800, 1870, { c: ['GB', 'IE', 'US'], a: [4, 8] }, 'You learned your letters at a dame school, in an old woman\'s kitchen, for a penny or two a week, while she shelled peas.', '🔤'],
  ['town', 'schoolSlate', 1840, 1919, { a: [6, 12], not: ['AFR'] }, 'At school you write on a slate with a squeaky pencil and spit to rub it out; the master has a cane and uses it.', '🧑‍🏫'],
  ['town', 'volksschule', 1800, 1919, { c: ['DE', 'AT', 'CH'], a: [6, 14] }, 'School is compulsory and the teacher is a figure in the village: reading, writing, sums, the catechism and the Kaiser\'s birthday.', '🏫'],
  ['home', 'kidWonder', 1800, 1939, { a: [6, 10] }, 'You were told the old stories by the fire: the ghost at the crossroads, the treasure under the hill, the child taken by the fairies or the djinn.', '👻'],
  ['health', 'kidFever', 1800, 1939, { a: [6, 12] }, 'You had a fever that lasted a week; your mother sat up with you every night, and the neighbours brought broth.', '🤒'],
  ['town', 'kidFair', 1800, 1939, { a: [6, 13] }, 'At the fair you spent the only coin you had on a sugar stick, and watched a man swallow fire.', '🍭'],

  /* ---------------- United States ---------------- */
  ['home', 'usQuilting', 1800, 1899, { c: ['US'], sex: 'f', a: [12, 80] }, 'A quilting bee: the women of the district round a frame in somebody\'s parlour for a day, the talk as important as the stitching.', '🧵'],
  ['work', 'usBarnRaising', 1800, 1899, { c: ['US', 'CA'], p: 'rural', a: [12, 70] }, 'A barn raising: every man in the district came, the frame went up in a day, and the women fed fifty people.', '🛖'],
  ['town', 'usGeneralStore', 1800, 1919, { c: ['US'], p: 'rural' }, 'The general store is also the post office: crackers in the barrel, a stove in the middle, and the same old men round it all winter.', '🏪'],
  ['money', 'usMailOrder', 1890, 1919, { c: ['US'], p: 'rural', a: [12, 90] }, 'The Sears, Roebuck catalogue came: a thousand pages of everything in the world, and you can order it by mail. The old copy goes to the privy.', '📕'],
  ['town', 'usFourth', 1800, 1919, { c: ['US'], a: [6, 90] }, 'On the Fourth the Declaration is read aloud from the courthouse steps; then firecrackers, a picnic, and a fistfight by evening.', '🎆'],
  ['work', 'usCotton', 1866, 1919, { c: ['US'], p: 'rural', t: (s) => SOUTH_US.includes(stateIdOf(s)) }, 'Sharecropping: the landowner gives the land, the mule and the seed on credit at the store, and at settling time after the cotton there\'s never anything left.', '🌱'],
  ['town', 'usChautauqua', 1874, 1919, { c: ['US'], a: [10, 90] }, 'The Chautauqua came to town: a big tent, a week of lectures, a temperance speaker, a Swiss bell-ringer and a famous orator.', '⛺'],
  ['travel', 'usWagonWest', 1840, 1869, { c: ['US'], a: [8, 60] }, 'A neighbour family has sold up and gone west by wagon on the Oregon Trail, with a cow tied behind and everything they own.', '🐂'],
  ['town', 'usImmigrants', 1880, 1914, { c: ['US'], p: 'urban' }, 'On your street you hear Italian, Yiddish, Polish and German, and the signs over the shops are in four alphabets.', '🗽'],

  /* ---------------- Britain ---------------- */
  ['town', 'gbWakes', 1800, 1914, { c: ['GB'], a: [8, 80], t: (s) => ['manchester', 'skipton', 'kendal', 'birmingham'].includes(s.character.regionId) }, 'Wakes Week: the mills shut, the whole town takes its holiday the same week, and half of it goes to Blackpool.', '🎡'],
  ['home', 'gbSunday', 1800, 1919, { c: ['GB'], a: [6, 90] }, 'Sunday dinner is the meal of the week: a bit of meat if there is one, and what\'s left of it cold on Monday and in a pie on Tuesday.', '🍖'],
  ['money', 'gbPoorRate', 1800, 1899, { c: ['GB'], cls: 'notPoor', a: [21, 90] }, 'The poor rate has gone up again; the ratepayers grumble at the vestry meeting about the idle poor.', '📜'],
  ['town', 'gbAllotment', 1840, 1919, { c: ['GB'], sex: 'm', a: [20, 85] }, 'You have an allotment on the edge of town: potatoes, beans and a shed, and a running feud with the man on the next plot about his leeks.', '🥬'],
  ['town', 'gbBrassBand', 1840, 1919, { c: ['GB'], sex: 'm', a: [12, 70] }, 'You play in the works brass band; the contest at Belle Vue is the great day of the year.', '🎺'],
  ['town', 'gbPigeons', 1850, 1919, { c: ['GB'], sex: 'm', a: [14, 85] }, 'The pigeon men on your street race their birds every Saturday, and wait on the rooftops with watches in their hands.', '🕊️'],
  ['home', 'gbFishChips', 1870, 1919, { c: ['GB'], p: 'urban' }, 'There\'s a fried fish shop on the corner now: fish and chips wrapped in newspaper, the cheapest hot supper there is.', '🐟'],

  /* ---------------- Ireland and Canada and Australia ---------------- */
  ['town', 'ieWake', 1800, 1919, { c: ['IE'], a: [8, 99] }, 'A wake in the townland: the body laid out on the table, clay pipes and snuff for all, keening women, and games in the kitchen until dawn.', '🕯️'],
  ['money', 'ieRent', 1800, 1899, { c: ['IE'], p: 'rural', cls: 'poor' }, 'Gale day: the half-year\'s rent is due to the agent, and a family who can\'t pay may see the roof pulled off their cabin.', '🏚️'],
  ['town', 'ieHedgeSchool', 1800, 1840, { c: ['IE'], a: [6, 13] }, 'You learned your letters at the hedge school, from a travelling master in a barn: Latin, arithmetic and a little Greek.', '📚'],
  ['home', 'caWinter', 1800, 1919, { c: ['CA'] }, 'Winter shuts everything: the sleighs come out, the river freezes into a road, and the bodies of the dead wait in the vault for the spring thaw.', '❄️'],
  ['town', 'caFrench', 1800, 1919, { c: ['CA'], t: (s) => s.character.regionId === 'montreal' || /QC/.test(s.character.regionId ?? '') }, 'The curé is the most important man in the parish: he blesses the fields, preaches on large families, and tells the men how to vote.', '⛪'],
  ['home', 'auDrought', 1800, 1919, { c: ['AU'], p: 'rural' }, 'Drought: the creek a string of mud holes, the sheep dying in the paddocks, and the whole family praying for rain on Sunday.', '☀️'],
  ['town', 'auShow', 1860, 1919, { c: ['AU', 'NZ'], a: [6, 90] }, 'The agricultural show: prize rams, the woodchop, a buckjump rider, and scones judged in the pavilion.', '🐏'],

  /* ---------------- France ---------------- */
  ['home', 'frVeillee', 1800, 1899, { c: ['FR'], p: 'rural' }, 'The veillée: winter evenings in one neighbour\'s stable for the warmth of the beasts, the women spinning, the old telling tales.', '🐄'],
  ['work', 'frWetNurse', 1800, 1899, { c: ['FR'], sex: 'f', a: [18, 40], cls: 'poor', p: 'rural' }, 'Babies from the city are brought to the village to be wet-nursed; the women of your village take one each, for the money.', '🍼'],
  ['town', 'frPatois', 1800, 1899, { c: ['FR'], p: 'rural', a: [6, 14] }, 'At home you speak the patois; at school you are punished for it, and must wear the "symbol" round your neck until you catch someone else.', '🗣️'],
  ['work', 'frVendange', 1800, 1919, { c: ['FR', 'IT', 'ES'], p: 'rural', a: [8, 70] }, 'The grape harvest: the whole village in the vines, baskets on the back, the treading in the vats, and a feast at the end.', '🍇'],
  ['health', 'frPhylloxera', 1870, 1895, { c: ['FR', 'ES', 'IT'], p: 'rural', a: [12, 90] }, 'The phylloxera, a louse no one can see, is killing the vines; families who lived from wine for generations are pulling them up.', '🍂'],
  ['town', 'frConscription', 1800, 1872, { c: ['FR'], sex: 'm', a: [20, 21] }, 'The draw for the conscription: the young men of the canton draw numbers from an urn, and a bad number means seven years. Families club together to buy a replacement.', '🎲'],

  /* ---------------- Germany ---------------- */
  ['town', 'deVerein', 1840, 1919, { c: ['DE', 'AT'], a: [16, 80] }, 'You belong to a Verein, as every German does: the choral society, the gymnastics club, the shooting club, with its banner and its annual feast.', '🎶'],
  ['home', 'deChristmas', 1820, 1919, { c: ['DE'], a: [4, 90] }, 'Christmas Eve: a fir tree with candles and apples, carols, carp or goose, and the presents brought by the Christ Child.', '🎄'],
  ['money', 'deMarks', 1873, 1876, { c: ['DE'], a: [14, 90] }, 'The new Reich has one money now: the Mark, of a hundred Pfennig. The old thalers and gulden are being changed at the bank.', '🪙'],
  ['work', 'deRuhr', 1860, 1919, { c: ['DE'], sex: 'm', a: [16, 50], cls: 'poor', p: 'rural' }, 'Young men from your village are going to the pits and steelworks of the Ruhr, where the money is, and come home at Christmas in town clothes.', '🏭'],

  /* ---------------- Italy and Spain ---------------- */
  ['home', 'itPellagra', 1800, 1914, { c: ['IT'], p: 'rural', cls: 'poor' }, 'Polenta three times a day, and the pellagra follows: cracked skin in spring, then the wandering mind. Half the asylum is peasants.', '🌽'],
  ['town', 'itPiazza', 1800, 1919, { c: ['IT', 'ES'] }, 'The evening passeggiata: the whole town walks up and down the main street in its best, looking, being looked at, and arranging marriages.', '🚶'],
  ['work', 'itMezzadria', 1800, 1919, { c: ['IT'], p: 'rural', a: [14, 75] }, 'Your family farms as mezzadri: half of everything to the landowner, the chickens counted at Christmas and Easter, and his agent watching the threshing.', '🌾'],
  ['work', 'esJornalero', 1800, 1919, { c: ['ES'], p: 'rural', cls: 'poor', a: [14, 65] }, 'You stand in the square at dawn hoping the overseer of the great estate picks you for a day in the olive groves; most days he doesn\'t.', '🫒'],
  ['town', 'esBulls', 1800, 1919, { c: ['ES'], a: [8, 90] }, 'The bullfight for the fiesta: the square boarded up, the whole town on the balconies, and a young man from the village trying his luck.', '🐂'],

  /* ---------------- Russia, Ukraine, Poland ---------------- */
  ['home', 'ruBanya', 1800, 1919, { c: ['RU', 'UA'] }, 'Saturday is banya day: the bathhouse heated with stones, birch twigs to beat yourself with, and a roll in the snow afterwards.', '🧖'],
  ['home', 'ruSamovar', 1820, 1919, { c: ['RU'] }, 'The samovar is on all day; tea through a sugar lump held in your teeth, and a guest is never let go without a glass.', '🫖'],
  ['work', 'ruOtkhod', 1830, 1919, { c: ['RU', 'UA'], p: 'rural', sex: 'm', a: [16, 50] }, 'In winter the men go off to the towns for seasonal work, as carters, builders and factory hands, with a passport from the commune.', '🧳'],
  ['town', 'ruZemstvo', 1864, 1919, { c: ['RU', 'UA'], p: 'rural', a: [7, 12] }, 'The zemstvo has opened a school in the village, with a teacher from the town; a feldsher comes twice a month to see the sick.', '🏫'],
  ['home', 'plWigilia', 1800, 1919, { c: ['PL'], a: [4, 99] }, 'Wigilia: twelve meatless dishes on Christmas Eve when the first star rises, hay under the tablecloth, and Midnight Mass in the snow.', '⭐'],
  ['work', 'plSachsen', 1880, 1914, { c: ['PL'], p: 'rural', a: [15, 40], cls: 'poor' }, 'Every spring a gang from your village goes to Saxony or Prussia for the beet harvest, "na saksy", and comes back in the autumn with a little money.', '🥬'],
  ['town', 'uaShevchenko', 1840, 1919, { c: ['UA'], a: [10, 99] }, 'Someone in the village has a copy of the Kobzar, Shevchenko\'s poems, and reads them aloud; the authorities do not like the Ukrainian language printed.', '📖'],

  /* ---------------- Turkey, Egypt, Iran ---------------- */
  ['home', 'trHamam', 1800, 1919, { c: ['TR', 'EG', 'IR'] }, 'The bathhouse: the steam, the scrubbing with a rough mitt, and for the women a whole day there with food and gossip; it\'s where mothers look over brides.', '🛁'],
  ['town', 'trBekci', 1800, 1919, { c: ['TR'], p: 'urban' }, 'The night watchman walks the lanes with his iron-shod staff, and shouts "Fire!" and the name of the quarter when he sees one.', '🔥'],
  ['town', 'trKaragoz', 1800, 1919, { c: ['TR'], a: [6, 90] }, 'In Ramadan nights the Karagöz shadow puppets play in the coffeehouse: the bumpkin and the gentleman, rude jokes and all.', '🎭'],
  ['town', 'trMuezzin', 1800, 1919, { c: ['TR', 'EG', 'IR', 'PK', 'BD', 'ID'] }, 'Five times a day the call to prayer from the minaret orders the day; the shopkeepers close their shutters for the noon prayer.', '🕌'],
  ['work', 'egCorvee', 1800, 1889, { c: ['EG'], p: 'rural', sex: 'm', a: [15, 50] }, 'Every year the men are called out for the corvée, to clear the canals; those who can, pay a substitute, and the others go with their own baskets.', '⛏️'],
  ['home', 'egNile', 1800, 1919, { c: ['EG'] }, 'The flood: the Nile rises in August and spreads over the land, the villages on their mounds like islands, and everyone waits for the water to fall.', '🌊'],
  ['town', 'egMulid', 1800, 1919, { c: ['EG'], a: [6, 90] }, 'The mulid of the local saint: tents, Sufi dancers turning, sweets, swings, and pilgrims sleeping in the street.', '🎪'],
  ['town', 'irTaziyeh', 1800, 1919, { c: ['IR'], a: [6, 99] }, 'In Muharram the taziyeh: the martyrdom of Husayn played out in the courtyard, men beating their chests, and everyone weeping.', '🖤'],
  ['home', 'irNowruz', 1800, 1919, { c: ['IR'], a: [4, 99] }, 'On the thirteenth day of the new year the whole family picnics outside, and throws the sprouted wheat into running water for luck.', '🌱'],
  ['work', 'irQanat', 1800, 1919, { c: ['IR'], p: 'rural', sex: 'm', a: [14, 60] }, 'The qanat diggers, a family trade, clean the underground channels that bring water from the mountains; a collapse can bury a man.', '💧'],

  /* ---------------- West and East Africa, South Africa ---------------- */
  ['town', 'ngMasquerade', 1800, 1919, { c: ['NG'], a: [6, 99], t: (s) => !north(s) }, 'The masquerades came out for the festival: spirits of the ancestors in raffia and cloth, and women and children must keep out of their way.', '🎭'],
  ['home', 'ngCompound', 1800, 1919, { c: ['NG'], a: [6, 99] }, 'The compound is crowded: your father\'s brothers and their wives and children, everyone eating from the same pots in the evening.', '🏘️'],
  ['work', 'ngIron', 1800, 1919, { c: ['NG'], sex: 'm', a: [14, 60] }, 'The blacksmith\'s guild is a lineage: your uncle forges hoes and cutlasses, and the bellows are worked by the boys.', '⚒️'],
  ['town', 'ngKano', 1800, 1919, { c: ['NG'], t: north }, 'The market at Kano: Tuareg traders with salt and camels from the desert, cloth from the dye pits, kola nuts from the forest country.', '🐪'],
  ['town', 'ngAge', 1800, 1919, { c: ['NG', 'KE'], a: [12, 20] }, 'You and the boys and girls born in the same years make an age-set: you will work together, celebrate together and be called on together all your lives.', '👥'],
  ['work', 'keMaize', 1800, 1919, { c: ['KE'], sex: 'f', a: [10, 70] }, 'The women work the fields: millet and sorghum, with maize more each year, and they grind it on the stone at dawn.', '🌽'],
  ['home', 'keCircumcision', 1800, 1919, { c: ['KE'], a: [14, 18] }, 'The initiation season: the young people of your age go through the ceremonies together and come out as adults, with new names and new duties.', '🔱'],
  ['work', 'keHut', 1902, 1919, { c: ['KE'], a: [18, 70], sex: 'm' }, 'The hut tax must be paid in rupees, and the only way to get rupees is to work for the settlers\' farms or on the railway.', '💰'],
  ['town', 'zaDiggings', 1871, 1919, { c: ['ZA'], sex: 'm', a: [16, 45] }, 'Men from all over go to the diamond fields at Kimberley or the gold mines, to work for wages for a season; they come back with guns, blankets and stories.', '⛏️'],
  ['home', 'zaFarm', 1800, 1919, { c: ['ZA'], t: settler }, 'The family\'s day revolves round the farm: coffee at dawn on the stoep, the prayer book in the evening, and the nearest neighbour an hour\'s ride away.', '☕'],
  ['work', 'zaPassLaw', 1800, 1919, { c: ['ZA'], a: [16, 70], sex: 'm', t: (s) => !settler(s) }, 'An African man must carry a pass to go from one district to another; the police at the crossing ask to see it.', '📃'],

  /* ---------------- South Asia ---------------- */
  ['home', 'inJoint', 1800, 1919, { c: ['IN', 'PK', 'BD'], sex: 'f', a: [14, 40] }, 'As the newest wife in the house you rise first, cook last, eat last, and keep your face covered before your husband\'s elder brother.', '🪔'],
  ['town', 'inCaste', 1800, 1919, { c: ['IN'], a: [8, 99] }, 'Everyone knows everyone\'s caste: who may draw from which well, who may cook for whom, and which street the sweepers live on.', '🚰'],
  ['work', 'inMonsoon', 1800, 1919, { c: ['IN', 'PK', 'BD'], p: 'rural', a: [8, 90] }, 'Everyone watches the sky for the monsoon: if it is late the sowing waits, the price of grain rises, and the moneylender smiles.', '🌧️'],
  ['town', 'inMela', 1800, 1919, { c: ['IN', 'PK', 'BD'], a: [6, 90] }, 'The mela: cattle traders, jugglers, a wooden Ferris wheel, and a holy man with his arm held up for twelve years.', '🎡'],
  ['work', 'inWeaver', 1800, 1880, { c: ['IN', 'BD'], a: [12, 70] }, 'The handloom weavers in your district are ruined: cheap cloth from the mills of Lancashire undercuts them in their own bazaar.', '🧵'],
  ['town', 'inSahib', 1830, 1919, { c: ['IN', 'PK', 'BD'], p: 'urban' }, 'The English live in the cantonment and the civil lines, with their own church, club and polo ground; you see them on horseback, or in their carriages.', '🐎'],
  ['work', 'pkCanal', 1850, 1919, { c: ['PK'], p: 'rural', a: [14, 70] }, 'The canal water is given out by turns, so many hours for each field, and men sit up all night with spades to see it isn\'t stolen.', '🌊'],
  ['home', 'bdFlood', 1800, 1919, { c: ['BD'], a: [6, 99] }, 'The rivers rose in the rains as they always do; the family lived on the plinth for a month, with the cow, and the fields came back richer.', '🌊'],

  /* ---------------- China, Japan, Korea ---------------- */
  ['home', 'cnLineage', 1800, 1919, { c: ['CN'] }, 'Your lineage hall keeps the genealogy, runs a school for the clan\'s boys and settles quarrels; your name is written in its book.', '📜'],
  ['town', 'cnLantern', 1800, 1919, { c: ['CN'], a: [4, 90] }, 'The Lantern Festival: paper lanterns along the street, riddles pasted on them, and dragon dancers going from shop to shop.', '🏮'],
  ['work', 'cnSilk', 1800, 1919, { c: ['CN'], sex: 'f', p: 'rural', a: [8, 60] }, 'Silkworm season: the trays of worms fed mulberry leaves round the clock, the house quiet so as not to upset them, and the cocoons sold to the filatures.', '🐛'],
  ['town', 'cnMissionary', 1860, 1919, { c: ['CN'], a: [8, 90] }, 'A foreign missionary has opened a dispensary in the town; people go for the medicine and leave before the sermon.', '✝️'],
  ['home', 'jpFurouro', 1800, 1919, { c: ['JP'], p: 'urban' }, 'Every evening to the public bath: the whole neighbourhood in the steam, gossip, and the old men in the hottest water.', '♨️'],
  ['town', 'jpHanami', 1800, 1919, { c: ['JP'], a: [6, 90] }, 'Cherry blossom: the whole family under the trees with rice balls and sake, poems, and a drunk uncle singing.', '🌸'],
  ['town', 'jpKabuki', 1800, 1919, { c: ['JP'], p: 'urban', a: [10, 90] }, 'A day at the kabuki: from morning to night, food brought to your box, and shouts of the actor\'s house name at the great moments.', '🎭'],
  ['work', 'jpFilature', 1872, 1919, { c: ['JP'], sex: 'f', a: [12, 25], cls: 'poor', p: 'rural' }, 'Girls from your village have been sent to the silk mills on contract: fourteen hours a day, the dormitory locked at night, and wages paid to their fathers.', '🏭'],
  ['home', 'krKimjang', 1800, 1919, { c: ['KR'], sex: 'f', a: [10, 80] }, 'Kimjang: in late autumn the women of the neighbourhood make the winter\'s kimchi together, hundreds of cabbages, buried in pots in the yard.', '🥬'],
  ['town', 'krYangban', 1800, 1919, { c: ['KR'], a: [10, 99] }, 'The yangban gentry do not work with their hands; they walk slowly in their horsehair hats, and everyone else bows.', '🎩'],
  ['town', 'krMarket', 1800, 1919, { c: ['KR'], a: [10, 99] }, 'The peddlers\' guild carries goods from market to market on A-frames, every five days in a different town.', '🎒'],

  /* ---------------- Southeast Asia ---------------- */
  ['town', 'vnVillage', 1800, 1919, { c: ['VN'], a: [10, 99] }, '"The emperor\'s law yields to the village custom": the communal house, the bamboo hedge, and the council of notables run everything inside it.', '🏯'],
  ['home', 'vnAncestor', 1800, 1919, { c: ['VN'], a: [6, 99] }, 'On the anniversary of your grandfather\'s death the whole family gathers for the offering: rice, chicken, incense, and paper clothes burned.', '🔥'],
  ['work', 'vnRubber', 1905, 1919, { c: ['VN'], sex: 'm', a: [16, 40], cls: 'poor' }, 'Recruiters are taking men from the north on contracts for the rubber plantations of the south; few of those who go come back.', '🌳'],
  ['town', 'idWayang', 1800, 1919, { c: ['ID'], a: [6, 99] }, 'A wayang performance for a wedding: the shadow puppets of the Mahabharata behind the lamp, the gamelan, all night until dawn.', '🎭'],
  ['work', 'idGotongRoyong', 1800, 1919, { c: ['ID'], p: 'rural', a: [12, 70] }, 'The village works together on the irrigation, on a house for a newly married couple, on the harvest; that is how it has always been done.', '🤝'],
  ['town', 'idDutch', 1830, 1919, { c: ['ID'], p: 'urban' }, 'The Dutch live apart in white houses with verandas, and the Chinese have their quarter by the market; the regent rides out under a gilded umbrella.', '☂️'],
  ['town', 'phSabong', 1800, 1919, { c: ['PH'], sex: 'm', a: [14, 90] }, 'Sunday after Mass the men go to the cockpit: bets shouted across the ring, and the winning bird\'s owner the hero of the afternoon.', '🐓'],
  ['town', 'phFiesta', 1800, 1919, { c: ['PH'], a: [6, 90] }, 'The Simbang Gabi: nine dawn Masses before Christmas, and rice cakes and ginger tea outside the church after each one.', '🍙'],
  ['town', 'phFriar', 1800, 1898, { c: ['PH'], a: [10, 99] }, 'The friar is the power in the town: the priest, the landlord of the estate, and the one who reports who is a troublemaker.', '⛪'],

  /* ---------------- Latin America ---------------- */
  ['home', 'mxTortillas', 1800, 1919, { c: ['MX'], sex: 'f', a: [10, 80] }, 'The women are up before dawn grinding the soaked maize on the metate for the day\'s tortillas, hours of work every single day.', '🫓'],
  ['town', 'mxFiesta', 1800, 1919, { c: ['MX', 'CO'], a: [6, 90] }, 'The mayordomo of the fiesta this year will spend more than he has on rockets, music, food and drink; it\'s the honour of a lifetime and a debt for life.', '🎆'],
  ['town', 'mxRurales', 1880, 1910, { c: ['MX'], p: 'rural', a: [12, 90] }, 'The rurales rode through in their grey charro suits; the hacienda had called them over a boundary stone moved in the night.', '🤠'],
  ['work', 'brSlavesNeighbour', 1800, 1888, { c: ['BR'], a: [8, 99], t: (s) => !(s.bondage?.status === 'enslaved') }, 'Slavery is everywhere around you: porters carrying loads in the streets, the cane fields, the house servants, and the auctions in the port.', '⛓️'],
  ['town', 'brCapoeira', 1800, 1919, { c: ['BR'], p: 'urban', a: [12, 50], sex: 'm' }, 'The young men play capoeira in the square to the berimbau; the police break it up as a crime.', '🥁'],
  ['home', 'brFeijoada', 1800, 1919, { c: ['BR'] }, 'Black beans and manioc flour every day, and on Saturday a feijoada with whatever cuts of pork there are.', '🍲'],
  ['work', 'arGaucho', 1800, 1919, { c: ['AR'], p: 'rural', sex: 'm', a: [12, 60] }, 'You ride with the gauchos at the roundup: the branding, the bolas, mate by the fire and a guitar after.', '🐎'],
  ['town', 'arTango', 1880, 1919, { c: ['AR'], p: 'urban', a: [16, 50] }, 'The tango has come out of the dance halls by the port; respectable people say it is indecent, and everyone is learning it.', '💃'],
  ['work', 'coMule', 1800, 1919, { c: ['CO'], a: [12, 60], sex: 'm' }, 'The arrieros drive mule trains over the Andes with coffee and cloth; a journey to Bogotá takes weeks on the mountain paths.', '🫏'],
  ['town', 'coViolence', 1800, 1899, { c: ['CO'], a: [12, 99] }, 'Liberal or Conservative: every family is born one or the other, and in the civil wars the neighbours settle old scores.', '🔴'],
];
