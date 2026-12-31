/**
 * The recurring round of an African life: decks of lines drawn a card at a time, no card twice.
 * A deck is open while its test passes, and is drawn from at most once every `every` years.
 * x is the context from AfricanLives.js (contextOf). A card is a line, or [first year, line].
 *
 * Approximation: these are the common experiences of each setting, not any one village's story;
 * the colonial ones are told by ruler, the later ones by decade.
 */

const D = (id, when, every, cards, icon = '🌳') => ({ id, when, every, cards, icon });
const kinYears = (x) => x.a >= 18;

export const DECKS = [
  D('farmRound', (x) => x.rural && x.a >= 8, 3, [
    'The first rains came late, and the whole family planted in one long week, the children dropping seed into the holes behind the hoes.',
    'The hungry season: the granary is low before the harvest, and there is one meal a day until the new maize is in.',
    'A good harvest. The granary is full, there is beer for the work party that helped bring it in, and a debt is paid off.',
    'Weeding, weeding, weeding: weeks bent double in the fields under the sun.',
    'The rains failed in the middle of the season and half the crop withered. Your uncle sold a cow to buy grain.',
    'Locusts came over in a cloud that darkened the sky, and what they left, the birds took.',
    'A work party: the neighbours came to clear your family\'s new field, and were fed and given beer at the end of the day, as you will feed them.',
    'The cattle went out to the dry-season grazing with the young men, and came back thin but alive.',
  ], '🌾'),
  D('childhood', (x) => x.a >= 5 && x.a <= 13, 2, [
    'You were sent to fetch firewood with the other children, and came back with less wood than stories.',
    'Moonlight tales in the compound: your grandmother told how the tortoise tricked the animals, and sang the song in the middle that everyone joins.',
    'You herded the goats with your cousins, and lost one, and found it again before anyone knew.',
    'An aunt took you to market for the first time and let you hold the money.',
    'Your grandmother made you greet every elder properly, by kneeling or bowing, until you did it without thinking.',
    [1970, 'You made a football out of rags and plastic bags and played barefoot in the dust until dark.'],
    'You were sent to live with an aunt for a year, to help in her house; it is what children do in families like yours.',
  ], '🧒'),
  D('schoolColonial', (x) => x.st && x.a >= 6 && x.a <= 16 && x.y >= 1900, 2, [
    'At school the teacher caned anyone who spoke their own language in class.',
    'You walked eight kilometres to school and eight back, with a slate and a piece of cassava for lunch.',
    'The catechist taught reading from the Bible and arithmetic from a board, and the older boys built the classroom.',
    'The inspector came from the district, and the whole school recited for him.',
  ], '🏫'),
  D('schoolLater', (x) => !x.st && x.y >= 1965 && x.a >= 6 && x.a <= 18 && !['ZA', 'NA'].includes(x.c), 2, [
    'Sixty in the class, three to a desk, and a textbook for every four.',
    'Morning assembly: the anthem, the pledge, and a list of the late, who cut the grass.',
    'The national exams at the end of primary school decided who went on. You studied by a kerosene lamp.',
    'Boarding school: the bell at five, cold water, beans and maize for supper, and letters home asking for pocket money.',
    'Your school fees were late again, and you were sent home until they were paid.',
  ], '🏫'),
  D('faithChristian', (x) => x.christian && x.a >= 10 && x.y >= 1900, 4, [
    [1900, 'The church harvest thanksgiving: everyone dancing to the front with their offering, the families competing to give most.'],
    [1960, 'A crusade on the football field: a visiting preacher, a sound system, and the sick lining up to be prayed for.'],
    [1920, 'The women\'s fellowship in their uniforms led the singing, and the service went on for four hours.'],
    [1970, 'An all-night vigil: prayer, songs and preaching until dawn.'],
  ], '⛪'),
  D('faithMuslim', (x) => x.muslim && x.a >= 10, 4, [
    'Eid: a ram slaughtered in the compound, new clothes, and the meat sent round to the neighbours and the poor.',
    'Ramadan: the fast in the heat, the evening meal of porridge and dates, and the night prayers at the mosque.',
    'You read the Qur\'an through with the mallam, and the family held a small feast for the completion.',
    'A cousin went on the Hajj, and came home with a new title, a white cap and gifts for everyone.',
  ], '🕌'),
  D('healing', (x) => x.a >= 16, 5, [
    [1930, 'When the fever would not break, your mother took you to the herbalist before the clinic; it was cheaper, and closer.'],
    'The family consulted a diviner about a run of bad luck, and were told to make an offering to the ancestors.',
    [1920, 'A relative had the cough for months, and the family argued about whether it was TB or something sent by someone.'],
    [1950, 'The mission hospital: a long queue on the veranda from dawn, and a nurse in white who shouted names.'],
  ], '🌿'),
  D('elder', (x) => x.a >= 58, 3, [
    'You are an elder now. People come to you to settle quarrels, and you are expected to speak last.',
    'Your grandchildren were left with you while their parents work in town. The house is loud again.',
    'At a family meeting everyone waited for you to give your view before they would decide.',
    'You poured a libation at a naming and gave the blessing, as your own grandfather did.',
    'The young people in the family don\'t know the old praises and greetings any more. You taught them to one of the grandchildren.',
  ], '👴'),
  D('township', (x) => x.c === 'ZA' && !x.rural && x.y >= 1950 && x.y < 1994 && x.a >= 14, 3, [
    'A township morning: the queue for the train at five, the third-class carriage packed, and the white suburb\'s kitchens by seven.',
    'A stokvel party on Saturday: music, meat on the fire and the month\'s pay-out to one member.',
    'Your house is a four-room "matchbox" with no electricity, a coal stove, and the toilet in the yard.',
    [1987, 'The kombi taxi wars: rival associations shot at each other at the rank.'],
    [1984, 'Funerals every weekend in the 1980s: tents, buses, speeches and the songs of the struggle.'],
  ], '🏘️'),
  D('southAfricaNew', (x) => x.c === 'ZA' && x.y >= 1995 && x.a >= 16, 3, [
    'An RDP house at last: two rooms, a tap and a toilet inside, on a street of houses just like it.',
    'The social grant pays for the children\'s school shoes, and half the street\'s groceries.',
    'Your cousin moved to a suburb that was whites-only when he was born, and his children speak English at home.',
    'Unemployment: your nephew has a diploma and no job, and stands at the corner with the others.',
  ], '🏠'),
  D('naija', (x) => x.c === 'NG' && !x.rural && x.y >= 1975 && x.a >= 14, 3, [
    '"Up NEPA!": the whole street cheered when the power came back on. It went off again an hour later.',
    'A Saturday owambe: a party for someone\'s mother\'s seventieth, with a live band, aso ebi, and money sprayed on the dancers.',
    'The danfo conductor shouted the stops and refused to give you change.',
    'Everyone on the street runs a generator; the noise and fumes never stop.',
    'A police checkpoint on the road, and "something for the boys" to get through.',
  ], '🇳🇬'),
  D('kenyaTown', (x) => x.c === 'KE' && !x.rural && x.y >= 1965 && x.a >= 14, 3, [
    'Nairobi on payday: the matatus full, the butcheries busy, and nyama choma and beer at the bar.',
    [1990, 'The "shags" trip upcountry at Christmas: the whole city empties onto the buses.'],
    'A tea break at work: chai, mandazi and gossip about the boss.',
    'You moved estates for cheaper rent: further out, a longer matatu ride, and no water two days a week.',
  ], '🇰🇪'),
  D('kin', kinYears, 3, [
    [1900, 'A cousin from home arrived with one bag to stay "for a few weeks" while he looks for work. That was months ago.'],
    'A family meeting about the land: who farms which field now that your grandfather is gone. It went on late and settled nothing.',
    [1920, 'Your aunt asked you to help with a nephew\'s school fees. You could not say no; nobody can.'],
    'An elder settled a quarrel between two of your relatives under the tree, with a goat as the fine.',
    'You went home for the burial of a great-uncle, and were reminded, by everyone, that you do not visit enough.',
    [1920, 'A relative in trouble with the police: the family gathered money for the lawyer, and the policeman.'],
    'Your mother\'s people sent word: a daughter of the family is to marry, and you are expected at the talks.',
    'The family\'s eldest member was asked to bless a new house, and you carried the drink he poured for the ancestors.',
    [1920, 'You took in a relative\'s child to raise and school in town, as you were once taken in.'],
  ], '🌳'),
  D('ageMates', (x) => x.initiated && x.a >= 20, 5, [
    'Your age-mates gathered to bury one of their own. You stood together at the grave, as you have since the initiation.',
    'An age-mate\'s wedding: the men of your set danced at the front, as is their right.',
    'Your age-set was called out to repair the road to the river: your year\'s work, as each set before you has done.',
    'An age-mate came to you in trouble, and you could not refuse him: that is what an age-set is for.',
    'The age-set held its gathering. Fewer of you now, louder than ever.',
  ], '🌿'),
  D('colonyBritish', (x) => x.st?.ruler === 'GB' && x.a >= 14, 3, [
    'The District Commissioner came through on tour, with his clerk, his interpreter and his tent. The chief had the road swept.',
    'Tax time: the tax receipt must be shown to any messenger who asks, and men without one are taken for road work.',
    'The census men came to count the huts and the people, and nobody was sure why, except that it meant more tax.',
    'The mission held a big service at the station: the bishop, a choir in white, and new converts baptised in the river.',
    [1905, 'Empire Day at the school: the flag, the anthem, a march past the District Officer, and buns.'],
    'The agricultural officer says the cattle must be dipped, the terraces dug, the hillsides left alone. Nobody asked the farmers.',
    'The court messenger came with a summons in English that nobody in the house could read.',
  ], '🇬🇧'),
  D('colonyFrench', (x) => x.st?.ruler === 'FR' && x.a >= 14, 3, [
    'The commandant de cercle came on tour, and the chef de canton made the village line the road to greet him.',
    'L\'impôt de capitation, the head tax: every adult owes it, in francs, and the chef de canton must deliver his quota.',
    'Prestation: the days of unpaid labour each man owes the administration on the roads.',
    'Under the indigénat, a man can be jailed by the commandant for "disrespect" without a trial.',
    'The 14th of July in the cercle town: tirailleurs on parade, and dances for the commandant.',
  ], '🇫🇷'),
  D('colonyIberian', (x) => ['PT', 'BE'].includes(x.st?.ruler) && x.a >= 14, 3, [
    'The administrator came through on tour, and the chief had the road swept and the people waiting in rows.',
    'The head tax is due, in cash, and the cotton must go to the company at its price.',
    'The mission fathers counted the baptised and the married, and lectured the rest.',
    'A few men in town carry the papers of the "civilised": they may wear shoes in the office, and sit at the front.',
  ], '🏛️'),
  D('mines', (x) => x.mines && x.m && x.a >= 18 && x.a <= 50 && x.y >= 1890 && x.y <= 2000, 2, [
    'Another contract on the Rand: the train from the recruiting depot, the medical, the compound with its concrete bunks, and the shaft.',
    'Underground they speak Fanagalo, the mines\' own pidgin, and the boss boy shouts it at you all day.',
    'A man from your room was killed by a rock fall at the face. His things were sent home in a box.',
    'You came home at the end of the contract with the deferred pay: two cattle bought, a new roof, and gifts for everyone.',
    'On Sundays at the compound there were the mine dances, team against team, and a crowd of whites watching from the stands.',
    'The cough from the dust will not go away. The mine doctor sent you home with a little compensation and a diagnosis: phthisis.',
    'Your wife ran the homestead alone again this year, as the wives of migrants do: the fields, the children, the cattle.',
  ], '⛏️'),
  D('market', (x) => x.f && x.a >= 18 && x.a <= 72, 3, [
    'Market day: you were at your stall before dawn and sold out by noon, and walked home with your money in your headscarf.',
    'Prices went up again: you bought less from the wholesaler and sold it in smaller heaps.',
    'You took your turn as the collector in the market women\'s savings circle, and walked home carrying everyone\'s money.',
    'A council officer came round for the market dues, and the women shouted him down until he took half.',
    'Your daughter has started sitting at your stall after school, learning the prices and the patter.',
    'You lent stock on credit to a younger trader starting out, as an older woman once did for you.',
  ], '🧺'),
  D('modern60s', (x) => !x.st && !['ZA', 'NA', 'ZW', 'ET', 'LR'].includes(x.c) && x.y >= 1960 && x.y < 1975 && x.a >= 14, 3, [
    'Independence: the new flag at the school, a new anthem to learn, and the President\'s photograph on every office wall.',
    'A new secondary school has opened in the district, and every family wants a son, or a daughter, in it.',
    'The first in your family to go to the university came home in a suit, and the whole village came to look at him.',
    'The government has built a clinic two hours\' walk away, the first anyone here has had.',
    'In town, Africans are doing the jobs Europeans did: the district officer, the bank manager, the headmaster.',
  ], '🇺🇳'),
  D('modern80s', (x) => !['ZA', 'BW'].includes(x.c) && x.y >= 1978 && x.y < 1996 && x.a >= 14, 3, [
    'Shortages: no sugar, no soap, no cooking oil in the shops, and everyone knows a man who knows a man.',
    'The teacher has not been paid for three months, and the class sits under the tree while he farms.',
    'The bus fare doubled, and you walk.',
    'A cousin was retrenched from the ministry and now sells second-hand clothes, mitumba or bend-down boutique, from a tarpaulin.',
    'The hospital had no drugs: the doctor wrote a prescription for the pharmacy outside, which the family paid for.',
    'AIDS: another funeral of someone young, and the family says it was a long illness.',
  ], '📉'),
  D('modern2000s', (x) => x.y >= 2000 && x.a >= 14, 3, [
    [2005, 'A Chinese company is building the new road, and the dust and the jobs come with it.'],
    'Satellite television at the bar: the Premier League on Saturday, and the whole town cheering for Arsenal or Manchester United.',
    'A cousin sent pictures of his new life abroad, and everyone back home asked him for money.',
    'Power cut again. The generators started up all down the street.',
    [2012, 'You paid the school fees, the electricity and your mother\'s medicine from your phone, without leaving the house.'],
    'A Nollywood film on the bus television, a family drama with witchcraft and a wedding, and the whole bus arguing over the ending.',
  ], '📱'),
];
