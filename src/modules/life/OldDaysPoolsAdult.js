/**
 * The everyday of grown-up and old life, 1800–1939 (format: OldDaysPools.js): raising children and
 * marrying them off, burying parents, keeping a house, standing godparent, the body wearing out,
 * and old age before pensions. The earlier pools lean to childhood and youth; these keep the
 * middle and the end of a life of the period as full. Approximation: common experience.
 */
import { V, settler } from './OldDaysPools.js';

const GAME = (c) => V(c, { CN: 'mahjong or Chinese chess', JP: 'go or shogi', KR: 'baduk', VN: 'Chinese chess', TR: 'backgammon', EG: 'backgammon and dominoes', IR: 'backgammon', IN: 'chaupar or cards', PK: 'cards', BD: 'cards', LATAM: 'dominoes', FR: 'boules or cards', IT: 'bocce or scopa', ES: 'cards', RU: 'draughts', UA: 'draughts', PL: 'cards', DE: 'skat', AT: 'tarock', NG: 'ayo', KE: 'bao', ZA: 'draughts' }, 'dominoes or cards');
const SAVINGS = (c) => V(c, { SASIA: 'in the gold and silver of the women\'s jewellery', EASIA: 'in a jar under the floor', MUSL: 'in the women\'s gold bracelets', AFR: 'in cattle and cloth', LATAM: 'in a clay pot in the wall' }, 'in a stocking under the mattress');
const OFFICE = (c) => V(c, { CATH: 'a member of the confraternity, walking in its robes at the procession', PROT: 'an elder of the church, taking the collection on Sunday', ORTH: 'the church elder, keeping the candles and the accounts', MUSL: 'one of the elders of the mosque', SASIA: 'one of the elders of the village', EASIA: 'one of the elders of the lineage, keeping the hall\'s accounts', SEASIA: 'one of the village notables', AFR: 'one of the elders who hear disputes' }, 'one of the village elders');
const SHROUD = (c) => V(c, { CN: 'Your coffin has been bought and stands in the side room, a comfort, as is proper for a parent', KR: 'Your burial clothes of hemp have been sewn and are put by in the chest', JP: 'Your white burial clothes are put by in the chest', IE: 'Your habit and the brown scapular are folded in the drawer for your laying out', MUSL: 'The white cloth for your shroud is put by in the chest', SASIA: 'The family knows which cloth and which ghat; you have told them' }, 'Your burial clothes are folded in the chest, ready, with pennies for your eyes');

export const ADULT_LINES = [
  /* ---- Raising a family ---- */
  ['home', 'childSickNights', 1800, 1939, { a: [22, 50] }, 'Your youngest was ill all winter with a cough; you sat up with the child night after night and went to work in the morning anyway.', '🤒'],
  ['home', 'eldestWorks', 1800, 1939, { a: [32, 55], cls: 'poor' }, 'Your eldest has started work and brings the wages home; for the first time in years there is a little to spare at the end of the week.', '💵'],
  ['home', 'childPlace', 1800, 1939, { a: [38, 60] }, (s, y, c) => `You found a place for your son: ${V(c, { EASIA: 'an apprenticeship with a shopkeeper of your own lineage', SASIA: 'work with your brother-in-law in the city', AFR: 'a place with a trader, through his uncle' }, 'an apprenticeship to a master in the next street, with a premium paid and a good word put in')}.`, '🛠️'],
  ['home', 'daughterMatch', 1800, 1939, { a: [38, 62] }, (s, y, c) => `${V(c, { SASIA: 'The family priest has matched your daughter\'s horoscope with a boy\'s from the next district', EASIA: 'The go-between has brought the eight characters of a young man\'s birth to compare with your daughter\'s', MUSL: 'The women of a good family came to look at your daughter at the bathhouse', AFR: 'A young man\'s family has come to open talks about the bride wealth for your daughter' }, 'A young man has asked for your daughter, and sat stiffly in the parlour while you looked him over')}.`, '💍'],
  ['home', 'childMarried', 1800, 1939, { a: [40, 70] }, 'Your child was married this year. The house is quieter; there is one less mouth, and one less pair of hands.', '💒'],
  ['home', 'childLeft', 1800, 1939, { a: [40, 70] }, 'Your son has gone to the city to find work; a letter comes at Christmas, and once a parcel.', '🧳'],
  ['home', 'grandchildBorn', 1800, 1939, { a: [40, 75] }, 'A grandchild was born, and named after you. You held it at the christening, or the naming, and felt old for the first time.', '👶'],
  ['home', 'parentDied', 1800, 1939, { a: [25, 60] }, (s, y, c) => `Your ${s.character.age % 2 ? 'father' : 'mother'} died, at home, with the family round the bed. ${V(c, { EASIA: 'You wore mourning and kept the rites for the full term.', SASIA: 'Your hair was shaved, and the rites were done for thirteen days.', MUSL: 'They were buried before the next sunset.' }, 'The clock was stopped, the mirrors covered, and the neighbours came to sit.')}`, '🕯️'],
  ['home', 'hostFeast', 1800, 1939, { a: [30, 70] }, 'It was your turn to have the family for the feast day: borrowed chairs, borrowed plates, and your sister-in-law noticing everything.', '🍗'],
  ['church', 'godparent', 1800, 1939, { a: [18, 60], c: ['CATH', 'ORTH', 'PROT', 'LATAM', 'PH'] }, 'You stood godparent to a neighbour\'s child, which makes you family to them for life: compadres, with a say in the child\'s future.', '🕊️'],
  ['home', 'familyQuarrel', 1800, 1939, { a: [25, 80] }, 'A quarrel between your brothers over the old people\'s things split the family; at the next funeral they stood on opposite sides of the grave.', '😠'],
  ['home', 'widowNext', 1800, 1939, { a: [30, 90] }, 'A neighbour was widowed with five children; the street takes it in turns to bring her a meal and mind the little ones.', '🥣'],

  /* ---- Keeping a house ---- */
  ['home', 'roofLeak', 1800, 1939, { a: [25, 80], cls: 'poor' }, 'The roof leaked all winter, with a bucket under the worst of it, until you could afford the thatcher or the slater in spring.', '🪣'],
  ['money', 'hiddenSavings', 1800, 1939, { a: [28, 85], cls: 'poor' }, (s, y, c) => `What savings there are are kept ${SAVINGS(c)}, and only you know exactly how much.`, '🫙'],
  ['home', 'clockBought', 1840, 1939, { a: [25, 80], cls: 'notPoor', c: ['WEST', 'EEU', 'LATAM', 'JP'] }, 'You bought a clock for the mantelpiece, the first in the family, and wind it every Sunday night; it will be left to your eldest.', '🕰️'],
  ['home', 'glassWindow', 1840, 1919, { p: 'rural', cls: 'poor', c: ['WEST', 'EEU'] }, 'You put glass in the window at last, in place of the oiled paper and the shutter: daylight in the house all winter.', '🪟'],
  ['home', 'newPots', 1800, 1939, { a: [25, 70], sex: 'f' }, 'You bought a new cooking pot from the tinker after the old one went through: a small thing, but you remember the day.', '🍳'],
  ['home', 'lodger', 1800, 1939, { a: [28, 70], p: 'urban', cls: 'poor' }, 'You took in a lodger to help with the rent: a young man from the country who sleeps in the back room and eats at your table.', '🛏️'],
  ['money', 'lentMoney', 1800, 1939, { a: [25, 80] }, 'You lent a cousin money for a cow or a cart. You will see it again, the family says, when the hens have teeth.', '🤝'],

  /* ---- The village and the town, grown up ---- */
  ['church', 'office', 1800, 1939, { a: [40, 75], sex: 'm', cls: 'notPoor' }, (s, y, c) => `You have been made ${OFFICE(c)}.`, '⛪'],
  ['town', 'boundary', 1800, 1939, { a: [30, 75], p: 'rural' }, 'A boundary dispute with a neighbour went before the magistrate; the lawyer cost more than the strip of land was worth, and you won.', '⚖️'],
  ['town', 'gameNights', 1800, 1939, { a: [30, 95], sex: 'm' }, (s, y, c) => `In the evenings you play ${GAME(c)} with the same three men, and the same arguments, year after year.`, '🎲'],
  ['town', 'womensTalk', 1800, 1939, { a: [25, 95], sex: 'f' }, (s, y, c) => `The women gather ${V(c, { MUSL: 'in one another\'s courtyards in the afternoon', SASIA: 'at the well and the river ghat', EASIA: 'by the doorsteps with their sewing', AFR: 'at the stream and the market' }, 'on the doorsteps in the evening')}, and everything that happens in the place is known there first.`, '🗣️'],
  ['town', 'birthHelper', 1800, 1939, { a: [40, 85], sex: 'f' }, 'The neighbours send for you now when a baby is coming, as they once sent for your mother: you have seen enough to know what to do.', '🤲'],
  ['town', 'layingOut', 1800, 1939, { a: [40, 90], sex: 'f' }, 'You washed and laid out a neighbour who died, as the older women do: coins on the eyes, the jaw bound up, and the best nightdress.', '🕯️'],
  ['town', 'coffinBearer', 1800, 1939, { a: [25, 65], sex: 'm' }, 'You helped carry a neighbour\'s coffin to the burial ground, and stood afterwards with the men, not talking much.', '⚰️'],
  ['town', 'newAgent', 1800, 1939, { a: [25, 80], p: 'rural' }, 'A new agent has come to manage the estate: a hard man from outside, who knows nobody and has already raised the rents.', '📋'],
  ['money', 'taxRise', 1800, 1939, { a: [25, 85] }, 'Taxes have gone up again, on salt, on tobacco, on whatever the government thought of this year.', '🧂'],
  ['town', 'conscriptSon', 1800, 1939, { a: [40, 65], c: ['FR', 'DE', 'IT', 'ES', 'AT', 'RU', 'UA', 'PL', 'TR', 'JP', 'EG'] }, 'Your son was called for the army; the family walked with him to the edge of the village, and your wife hasn\'t slept since.', '🪖'],
  ['town', 'hostTraveller', 1800, 1939, { a: [25, 80], p: 'rural' }, 'A traveller caught by the dark asked for a bed, and you gave him the floor by the fire, as you would want for your own son.', '🛖'],
  ['town', 'marketStall', 1800, 1939, { a: [20, 70], sex: 'f' }, 'You sell eggs, butter or vegetables at the market each week; the money is yours, and it is what keeps the family when the work is slack.', '🥚'],
  ['town', 'readsPaper', 1830, 1939, { a: [20, 90], cls: 'notPoor', not: ['AFR'] }, 'You read the newspaper every week, the leaders and the prices and the court reports, and the street asks your opinion.', '📰'],

  /* ---- The body ---- */
  ['health', 'backGoing', 1800, 1939, { a: [40, 70], cls: 'poor' }, 'Your back is going, from years of carrying and bending; some mornings you can hardly get up from the bed.', '🦴'],
  ['health', 'eyesGoing', 1800, 1939, { a: [45, 85] }, 'Your eyes are going. You bought spectacles from a pedlar\'s tray, trying pair after pair until the print came clear.', '👓'],
  ['health', 'teethGone', 1800, 1939, { a: [40, 85] }, 'Most of your back teeth are gone; you eat bread soaked in tea or soup, and smile with your mouth closed.', '🦷'],
  ['health', 'fevers40', 1800, 1939, { a: [30, 70] }, 'A fever laid you up for three weeks. Nobody earned and nobody paid, and the family lived on what the neighbours brought.', '🌡️'],
  ['health', 'remedy', 1800, 1939, { a: [25, 90] }, (s, y, c) => `You keep the old remedies: ${V(c, { EASIA: 'ginger, ginseng and moxa burned on the skin', SASIA: 'turmeric, neem leaves and ghee', MUSL: 'black seed, honey and cupping', AFR: 'bark, roots and a charm', LATAM: 'herbs from the market woman and a candle to the saint', EEU: 'vodka and pepper, mustard plasters, and the bathhouse' }, 'goose grease, mustard plasters, onion poultices and camphor')}.`, '🌿'],
  ['health', 'nearDeath', 1800, 1939, { a: [35, 80] }, 'You were so ill that the priest was called and the family gathered; then the fever broke, and you asked for soup.', '⛪'],

  /* ---- Old age ---- */
  ['money', 'noPension', 1800, 1908, { a: [60, 99], cls: 'poor', c: ['WEST', 'EEU', 'LATAM'] }, 'There is no pension. You work as long as you can, then the children keep you, and if there are no children there is the parish.', '🪙'],
  ['home', 'shroud', 1800, 1939, { a: [65, 99] }, (s, y, c) => `${SHROUD(c)}.`, '🧺'],
  ['home', 'stick', 1800, 1939, { a: [65, 99] }, 'You walk with a stick now, and the walk to church or market takes twice as long; people stop to talk, which helps.', '🦯'],
  ['home', 'deafness', 1800, 1939, { a: [65, 99] }, 'You have gone a little deaf; the grandchildren shout, and you hear perfectly well what you aren\'t meant to.', '👂'],
  ['home', 'oldStories', 1800, 1939, { a: [60, 99] }, 'You tell the grandchildren about when you were young: the hard winter, the famous fair, the soldiers coming through. They have heard it before.', '📖'],
  ['home', 'outlived', 1800, 1939, { a: [65, 99] }, 'You have outlived most of the people you knew; when you say a name at the table, the young ones look blank.', '🕯️'],
  ['town', 'elderRespect', 1800, 1939, { a: [60, 99], c: ['EASIA', 'SASIA', 'AFR', 'MUSL', 'SEASIA'] }, 'The young bow to you now, and your word carries weight in a family quarrel or a village dispute; age has its rights here.', '🙇'],
  ['home', 'lastHarvest', 1800, 1939, { a: [65, 99], p: 'rural' }, 'This was the first harvest you watched from the edge of the field instead of working it. You told them they were doing it wrong.', '🌾'],
  ['church', 'devotion', 1800, 1939, { a: [60, 99] }, 'You pray more than you did, and go to every service; the old sit near the front, and know all the words.', '🙏'],
  ['home', 'chimneyCorner', 1800, 1939, { a: [70, 99] }, 'You have the best chair, nearest the fire, and you sleep in it more than you mean to.', '🪑'],

  /* ---- Country by country, grown-up life in the thinnest pools ---- */
  ['work', 'zaMigrantMine', 1890, 1939, { c: ['ZA'], sex: 'm', a: [18, 45], t: (s) => !settler(s) }, 'You signed for nine months on the mines through the recruiters, lived in the compound with men from a dozen peoples, and came home with a plough.', '⛏️'],
  ['home', 'zaLobola', 1800, 1939, { c: ['ZA'], a: [18, 60], t: (s) => !settler(s) }, 'The lobola talks for a marriage: the families\' men sat for a whole day counting and arguing cattle, and agreed in the end.', '🐄'],
  ['work', 'zaWool', 1840, 1939, { c: ['ZA'], p: 'rural', a: [18, 70], t: settler }, 'The wool clip goes by wagon to the coast; when the price at Port Elizabeth falls, the whole district feels it.', '🐑'],
  ['church', 'zaSettlerChurch', 1800, 1939, { c: ['ZA'], a: [10, 99], t: settler }, 'The predikant is the most important man in the district, and the church in town is where the farms meet each quarter.', '⛪'],
  ['town', 'phCompadrazgo', 1800, 1939, { c: ['PH'], a: [25, 70] }, 'You have many compadres now, through every baptism and wedding: a web of obligation that finds jobs, lends money and settles quarrels.', '🤝'],
  ['work', 'phFishing', 1800, 1939, { c: ['PH'], sex: 'm', a: [14, 60] }, 'You go out in the banca at night with lamps for the fish, and sell the catch on the beach to the women at dawn.', '🎣'],
  ['home', 'phNovena', 1800, 1939, { c: ['PH'], a: [20, 99] }, 'After a death the novena: nine nights of prayers in the house, food for everyone who comes, and gambling outside to keep the mourners awake.', '🕯️'],
  ['home', 'krJesa', 1800, 1939, { c: ['KR'], a: [20, 99] }, 'The ancestral rites at midnight on the anniversaries: the eldest son\'s house, the table laid by rule, and the men bowing in order of age.', '🍶'],
  ['work', 'krTenancy', 1800, 1939, { c: ['KR'], p: 'rural', a: [20, 70], cls: 'poor' }, 'Half the harvest to the landlord, and the landlord\'s overseer at the threshing floor counting every sheaf.', '🌾'],
  ['work', 'mxEjido', 1800, 1919, { c: ['MX'], p: 'rural', a: [20, 70] }, 'The hacienda has taken in the village\'s common lands; your family now rents back the fields its grandparents owned.', '🌽'],
  ['town', 'mxCompadre', 1800, 1939, { c: ['MX', 'CO', 'AR', 'BR'], a: [25, 75] }, 'Your compadre stood godfather to your eldest; you would do anything for him, and he for you, and the whole town knows it.', '🤝'],
  ['work', 'coCoffeeSmall', 1880, 1939, { c: ['CO'], p: 'rural', a: [20, 70] }, 'Your family has cleared a coffee plot on the mountainside; the beans go by mule to the town buyer, and it is the first money the family has had of its own.', '☕'],
  ['work', 'arEstancia', 1800, 1939, { c: ['AR'], p: 'rural', a: [18, 70] }, 'On the estancia the owner lives in Buenos Aires or Paris; the foreman runs everything, and you see the master once a year.', '🏰'],
  ['work', 'brColono', 1885, 1939, { c: ['BR'], p: 'rural', a: [18, 70] }, 'As colonos on the coffee estate your family tends so many thousand trees for a yearly wage, and grows its own maize and beans between the rows.', '☕'],
  ['town', 'jpTonarigumi', 1800, 1939, { c: ['JP'], a: [25, 90] }, 'The neighbourhood association passes round its noticeboard, organises the fire watch and the funerals, and knows everything about everybody.', '📋'],
  ['home', 'jpIe', 1800, 1939, { c: ['JP'], a: [25, 70] }, 'The house, the name and the family grave go to the eldest son; younger sons leave or are adopted into a family with no heir.', '🏯'],
  ['town', 'plParish', 1800, 1939, { c: ['PL'], a: [20, 99] }, 'The parish priest is the one man everyone trusts with Polish matters: the school, the savings society, the reading room and the choir.', '⛪'],
  ['work', 'plManorWork', 1800, 1864, { c: ['PL'], p: 'rural', a: [16, 70] }, 'Your family owes days of labour on the manor, the pańszczyzna, and the steward marks them in his book.', '🌾'],
  ['town', 'trGuild', 1800, 1919, { c: ['TR', 'EG', 'IR'], p: 'urban', job: true, a: [18, 70] }, 'Your guild has its own street in the bazaar, its own elder and its own prayers; nobody opens a shop in it without the guild\'s leave.', '🏺'],
  ['home', 'egOldAge', 1800, 1939, { c: ['EG', 'TR', 'IR'], a: [55, 99] }, 'You sit by the door of the house with your prayer beads; your sons\' wives bring you tea, and the grandchildren kiss your hand.', '📿'],
  ['town', 'ngAdult', 1800, 1939, { c: ['NG'], a: [30, 80] }, 'You have taken a title in the town, which cost a feast and a great deal of money, and now you sit with the elders at every ceremony.', '🪶'],
  ['home', 'keAdult', 1800, 1939, { c: ['KE'], a: [30, 80] }, 'You have joined the elders\' age-grade: you sit under the tree to settle disputes, and the beer is brought to you first.', '🍺'],
  ['work', 'inAdult', 1800, 1939, { c: ['IN', 'BD', 'PK'], a: [30, 70], sex: 'm' }, 'The family\'s land has been divided again between brothers; each strip is smaller, and the moneylender holds the papers for two of them.', '📜'],
  ['home', 'vnAdult', 1800, 1939, { c: ['VN'], a: [30, 80] }, 'You bought a plot of land for your parents\' tomb on high ground, chosen by a geomancer for the good of your descendants.', '🪦'],
  ['home', 'idAdult', 1800, 1939, { c: ['ID'], a: [30, 80] }, 'You hosted the circumcision feast for your son with a wayang performance; it took the family\'s savings and the whole kampung came.', '🎉'],
  ['home', 'cnAdult', 1800, 1939, { c: ['CN'], a: [30, 70] }, 'As the eldest son you keep your parents in your house and your wife serves your mother; when your mother speaks, nobody argues.', '🏮'],
];
