/**
 * The peoples of Sub-Saharan Africa a life can be born into, and what each one's customs ask:
 * the lineage you belong to, how you are named, how a marriage is made, whether there is an
 * initiation and an age-set, who your traditional authority is, and the festival and funeral that
 * mark the year. Used by world/africa/AfricanLives.js and the Kin & Custom card.
 *
 * A people is drawn once, at the first year, from the city's mix (with faith tipping it: a
 * Christian born in Kano is most likely an Igbo trader's child in Sabon Gari). Approximation: each
 * city stands for its region, and the mixes are rough shares, not census figures. Rwanda, Burundi
 * and the eastern Congo are left without a drawn people on purpose: there, who is who was made
 * into a matter of life and death, and the game does not assign it.
 */

/** Sub-Saharan countries this applies to. */
export const SSA = ['NG', 'KE', 'ZA', 'GH', 'ET', 'TZ', 'UG', 'CD', 'SN', 'ZW', 'ZM', 'MW', 'CM', 'CI', 'ML', 'BW', 'LS', 'SZ', 'NA', 'MZ', 'AO', 'RW', 'BI', 'SL', 'LR', 'SS', 'BF', 'BJ', 'TG', 'GN', 'NE', 'TD', 'CF', 'CG', 'GA', 'GM', 'GW', 'ER', 'SO', 'DJ', 'MG', 'GQ', 'ST', 'CV', 'KM', 'MR', 'SD'];
/** The CFA franc zone (devalued by half on 12 January 1994). */
export const CFA = ['SN', 'CI', 'ML', 'BF', 'NE', 'TG', 'BJ', 'GW', 'CM', 'GA', 'CG', 'TD', 'CF', 'GQ'];
/** Labour-sending lands for South Africa's mines. */
export const MINE_SENDERS = ['LS', 'SZ', 'BW', 'MW', 'MZ'];

const P = (name, o) => ({ name, ...o });

/**
 * Each people: lineage (what you belong to), naming (at birth), wedding (groom's view / bride's),
 * initiation ({ name, ages, what, even? }), ageSet, festival, funeral, matrilineal.
 */
export const PEOPLES = {
  yoruba: P('Yoruba', {
    lineage: 'your father\'s idílé, the lineage that shares the family compound and its oríkì, the praise poetry',
    naming: 'A week after you were born the family gathered for your naming. An elder touched water, salt, honey, palm oil and kola to your lips, each with a prayer, and gave you your names: one for the day, one your parents chose, and an oríkì, a praise name.',
    wedding: ['First the introduction, the two families meeting; then the engagement, where your people brought the list her family sent: yams, kola, bitter kola, honey, cloth and a holy book, and the bride price, much of which her father handed back. A Yoruba father does not sell his daughter.', 'At the engagement your husband\'s people prostrated before your parents and brought the list: yams, kola, honey, cloth and a holy book. Your father handed back most of the bride price; he was not selling his daughter.'],
    festival: 'Egungun season: the masquerades of the ancestors came out of the compound in layers of cloth, and the children ran shrieking from their whips.',
    funeral: 'An elder of the compound died at a great age. That is a celebration, not a grief: the family in matching aso ebi cloth, talking drums, and a party that went on all night.',
    chief: 'oba',
  }),
  igbo: P('Igbo', {
    lineage: 'your umunna, your father\'s kindred, who meet, judge and bury their own',
    naming: 'Some weeks after you were born the umunna came to see you named. Kola was broken, palm wine poured for the ancestors, and an elder said your name aloud for the first time.',
    wedding: ['Your kinsmen went with you to "knock" at her father\'s door, then haggled the bride price, which in the end was a token sum. At the igba nkwu, the wine-carrying, she walked through the crowd with a cup of palm wine looking for you, found you, and knelt to give it to you.', 'At your igba nkwu your father filled a cup with palm wine and sent you into the crowd to find your husband. You found him, knelt, and he drank.'],
    festival: 'The New Yam festival (iri ji): no new yam may be eaten until the oldest man of the village has offered it to the ancestors. Then roast yam and palm oil for everyone.',
    funeral: 'When your grandfather died the umunna buried him, and the family went into debt, as custom asks, for the second ceremony that sends an elder to the ancestors.',
    chief: 'elders',
  }),
  hausa: P('Hausa', {
    lineage: 'your father\'s gida, the household behind the compound walls, and the wider Hausa-Fulani world of the emirates',
    naming: 'On your seventh day a ram was slaughtered for your suna, your naming, and the mallam whispered your name into your ear after the call to prayer.',
    wedding: ['You paid the sadaki, the marriage gift, before the imam at the mosque; her family filled her room with the kayan daki, enamel bowls and cloth stacked to the ceiling.', 'Your husband paid your sadaki before the imam. Your mother had been collecting the kayan daki for years: enamel bowls and painted pots, stacked to the ceiling of your room.'],
    festival: 'Sallah: the Durbar. The emir\'s horsemen in quilted armour and turbans charged past the palace, and pulled up just short of the crowd.',
    funeral: 'A death in the family was buried before nightfall, as Islam asks, wrapped in white. Three days of visitors followed.',
    chief: 'emir',
  }),
  ijaw: P('Ijaw', {
    lineage: 'your father\'s house, a canoe house of the old trading states of the Delta',
    festival: 'The creek villages held their water masquerades: dancers on the canoes, and a regatta of war canoes paddled by forty men.',
    chief: 'amanyanabo',
  }),
  ogoni: P('Ogoni', {
    lineage: 'your father\'s family on the small Ogoni plain, crowded with farms and, since 1958, with oil wells',
    chief: 'elders',
  }),
  gbagyi: P('Gbagyi', {
    lineage: 'your father\'s village people, farmers of the hills and plains around the old Kwali and Abuja',
    chief: 'chief',
  }),
  kikuyu: P('Kikuyu', {
    lineage: 'your father\'s mbari, the sub-clan that holds the land, within the nine clans that descend, the story says, from Gĩkũyũ and Mũmbi',
    naming: 'You were named by the old rule: a first son after his father\'s father, a first daughter after her father\'s mother, and the next children after the mother\'s parents. Your grandparent\'s name came back into the house with you.',
    wedding: ['Ruracio: your family went to hers with goats and gourds of beer (money and crates of soda, later), and the elders talked over the bride price across several visits.', 'Your husband\'s family came for the ruracio with goats and gourds of beer, and the elders of both sides talked over the bride price across several visits.'],
    initiation: { name: 'irua', ages: [14, 20], what: 'You went through irua, circumcision, with the other boys of the season, and came out of seclusion a man of your riika, your age-set.' },
    ageSet: 'riika',
    chief: 'elders',
  }),
  luo: P('Luo', {
    lineage: 'your father\'s dhoot, the lineage, and the clan above it, which owns the land by the lake',
    naming: 'As Luo children are, you were named for the moment you came: Omondi or Amondi at dawn, Ochieng or Achieng when the sun was high, Odhiambo or Adhiambo in the evening, Otieno or Atieno in the night.',
    wedding: ['Your family\'s elders took cattle to hers for the bride wealth, in a run of visits; the last ones were driven over before the wedding.', 'Your husband\'s family drove cattle to yours for the bride wealth, in a run of visits by the elders.'],
    funeral: 'A Luo is buried at home, by his father\'s house. You went up-country for a funeral of many days, with dancing and the tero buru, the driving of the cattle.',
    chief: 'elders',
  }),
  luhya: P('Luhya', {
    lineage: 'your father\'s clan, one of the many among the Luhya, each with its own taboos',
    wedding: ['Your clan and hers counted out the bride wealth in cows, and the elders checked that you shared no clan, which would forbid the marriage.', 'Your husband\'s clan brought cows for the bride wealth, once the elders were sure your clans were not the same.'],
    initiation: { name: 'imbalu', ages: [12, 18], even: true, what: 'Imbalu: in August of an even year, as the Bukusu hold it, you were smeared with mud, danced through the villages with the other boys to the beat of the bells, and stood still before the crowd for the knife. You did not flinch.' },
    ageSet: 'age-set',
    chief: 'elders',
  }),
  kalenjin: P('Kalenjin', {
    lineage: 'your father\'s oret, the clan, each with its totem animal',
    wedding: ['Your family gave cattle to hers for the bride wealth, as Kalenjin families do.', 'Your husband\'s family gave cattle to yours for the bride wealth.'],
    initiation: { name: 'tumdo', ages: [14, 20], what: 'You went through tumdo, the initiation, and spent the weeks of seclusion in the forest learning what men are taught. You came out with an age-set name you will carry for life.' },
    ageSet: 'ibinda',
    chief: 'elders',
  }),
  kamba: P('Kamba', {
    lineage: 'your father\'s mbai, the clan',
    wedding: ['Your family took goats and cattle to hers for the bride wealth, over several visits.', 'Your husband\'s family brought goats and cattle for the bride wealth.'],
    chief: 'elders',
  }),
  maasai: P('Maasai', {
    lineage: 'your father\'s clan and his age-set\'s brothers, who share the herds\' fortunes',
    wedding: ['The marriage was arranged between the families, with cattle given to hers over the years.', 'The marriage was arranged by your father; cattle went from your husband\'s family to yours.'],
    initiation: { name: 'emuratare', ages: [14, 20], what: 'Emuratare: you were circumcised at dawn before the age-mates and elders, and became a moran, a warrior of the new age-set. Years of the manyatta, red ochre and the herds lie ahead, until eunoto makes you an elder.' },
    ageSet: 'age-set',
    chief: 'laibon',
  }),
  swahili: P('Swahili', {
    lineage: 'your father\'s family of the old stone town, Muslim and coastal, with kin up and down the shore from Lamu to Zanzibar',
    naming: 'On your seventh day the sheikh whispered your name, and a goat was slaughtered for the aqiqa.',
    wedding: ['You paid the mahari at the nikah before the kadhi; then the women\'s celebrations, the taarab band and the henna, went on for days.', 'At your nikah the kadhi read the contract; then came the women\'s days of henna and taarab.'],
    festival: 'Maulidi: the Prophet\'s birthday sung through the night in the mosques and squares, and in Lamu pilgrims came from all down the coast.',
    chief: 'liwali',
  }),
  mijikenda: P('Mijikenda', {
    lineage: 'your father\'s clan among the nine Mijikenda peoples, whose kaya, the sacred forest villages on the ridges, the elders still keep',
    chief: 'elders',
  }),
  zulu: P('Zulu', {
    lineage: 'your isibongo, your clan name, with its izithakazelo, the praises your elders greet you by',
    naming: 'When you were a few months old a goat was slaughtered for your imbeleko, introducing you to the ancestors; its skin was to have carried you on your mother\'s back.',
    wedding: ['Your uncles went as abakhongi, the negotiators, to talk lobola with her family: eleven cattle, or their price in rand, was asked and haggled. Then umembeso, gifts to her family, and umabo, the wedding with its dancing and the slaughter of a cow.', 'Your husband\'s uncles came to negotiate the lobola, cattle or their worth in cash. At umembeso his family dressed yours in gifts; at umabo you danced.'],
    festFrom: 1954,
    festival: 'Shaka Day, on 24 September: the amabutho in skins and with shields gathered at kwaDukuza, where King Shaka was killed in 1828.',
    funeral: 'A year after the funeral the family unveiled the tombstone and slaughtered for umbuyiso, the bringing home of the spirit.',
    chief: 'inkosi',
  }),
  xhosa: P('Xhosa', {
    lineage: 'your isiduko, your clan name, which elders greet you by and which you may not marry inside',
    naming: 'When you were a few months old a goat was slaughtered for your imbeleko, to introduce you to the ancestors.',
    wedding: ['Your uncles negotiated the lobola, counted in cattle (each one cash, these days) and argued long into the evening; her family sent you away to come back with more.', 'Your husband\'s uncles came to negotiate the lobola, counted in cattle. Your uncles sent them away once to come back with more.'],
    initiation: { name: 'ulwaluko', ages: [16, 24], what: 'Ulwaluko: you went to the bush as an umkhwetha, were circumcised by the ingcibi, and stayed weeks in the grass hut, smeared with white clay, with a guardian (ikhankatha). When the hut was burned you came back an indoda, a man, and wore new clothes as an ikrwala for months.' },
    ageSet: 'initiation class',
    chief: 'inkosi',
  }),
  sotho: P('Sotho', {
    lineage: 'your seboko, your totem: the Bakwena are people of the crocodile, the Bataung of the lion',
    wedding: ['Your family paid bohali in cattle, about twenty head on paper, with some of it in cash, and her family slaughtered for the wedding feast.', 'Your husband\'s family paid bohali, cattle and cash, and your family slaughtered for the feast.'],
    initiation: { name: 'lebollo', ages: [15, 24], what: 'Lebollo: months at the initiation lodge in the mountains with the other boys, learning the lithoko, the praise poems, and the duties of a man. You came down in new blankets.' },
    ageSet: 'mophato (initiation class)',
    chief: 'morena',
  }),
  tswana: P('Tswana', {
    lineage: 'your seboko, your totem, and your ward of the town, which meets under its headman',
    wedding: ['Your family paid bogadi, the cattle that bind the marriage, after long talks between the uncles.', 'Your husband\'s family paid bogadi in cattle.'],
    chief: 'kgosi',
  }),
  pedi: P('Pedi', {
    lineage: 'your father\'s family under the Bapedi paramountcy of Sekhukhune\'s line',
    initiation: { name: 'koma', ages: [15, 24], what: 'You went to the koma, the initiation lodge, with the boys of your year, and came back a man of a named regiment.' },
    ageSet: 'regiment',
    chief: 'kgoshi',
  }),
  tsonga: P('Tsonga', {
    lineage: 'your father\'s family, Tsonga-Shangaan people whose men have gone to the mines for generations',
    chief: 'hosi',
  }),
  akan: P('Akan', {
    matrilineal: true,
    lineage: 'your mother\'s abusua, the matrilineage: among the Akan, you inherit from your mother\'s brother, not your father',
    naming: 'On your eighth day you were outdoored: carried out under the sky at dawn and given your names. Your day name came first, for the day you were born, Kwame or Ama for Saturday, Kofi or Afua for Friday.',
    wedding: ['You went with your family to knock (kɔkɔɔkɔ) at her family\'s door with drinks, then brought the "head drink" and the list for the engagement: cloth, a Bible, money for her mother and brothers.', 'Your husband\'s family came knocking with drinks, then brought the head drink and the list: cloth, a Bible, and money for your mother and brothers.'],
    festival: 'Akwasidae, every forty-two days: the chief sat in state, the drums talked, and the ancestors\' stools were fed.',
    funeralFrom: 1960,
    funeral: 'The funeral was the biggest thing the family did that year: a Saturday in red and black cloth, a band, a printed poster of the dead on every wall, and the donations read out.',
    chief: 'ohene',
  }),
  ga: P('Ga', {
    lineage: 'your father\'s we, the house, in the old Ga towns along the shore',
    naming: 'On your eighth day you were outdoored (kpodziemo): at dawn an elder sprinkled you with water and said your name to the sky.',
    wedding: ['You knocked at her family\'s door with drinks, then brought the list for the engagement.', 'Your husband\'s family came knocking with drinks, then brought the list for your engagement.'],
    festival: 'Homowo, "hooting at hunger": the drumming ban lifted, kpekple and palm-nut soup in every house, and the chiefs sprinkling it on the streets.',
    funeralFrom: 1960,
    funeral: 'A carpenter in Teshie built the coffin in the shape of the dead man\'s life: a fishing boat for a fisherman, a cocoa pod for a farmer.',
    chief: 'mantse',
  }),
  ewe: P('Ewe', {
    lineage: 'your father\'s family among the Ewe, divided since 1914 by the border with Togo',
    festFrom: 1962,
    festival: 'Hogbetsotso at Anloga: the chiefs in procession, remembering the flight from the tyrant of Notsie.',
    chief: 'chief',
  }),
  dagomba: P('Dagomba', {
    lineage: 'your father\'s family of the Dagbon kingdom, under the Ya Na at Yendi',
    festival: 'The Damba festival: the chiefs on horseback, the drummers reciting the history of Dagbon.',
    chief: 'naa',
  }),
  amhara: P('Amhara', {
    lineage: 'your family on both your father\'s and your mother\'s side, reckoned back seven generations and through the land you can claim',
    naming: 'You were christened in the Orthodox church at your fortieth day, as boys are (girls at eighty), with your baptismal name beside the one your parents call you.',
    wedding: ['Your family sent shimagile, respected elders, to ask for her. They agreed the terms, and the wedding was a feast of injera, wat and tej for days.', 'Your suitor\'s family sent shimagile, elders, to ask your father. After the terms were agreed came days of feasting.'],
    festival: 'Timket: the tabot carried out of every church to the water in procession, and the crowd sprinkled at dawn. At Meskel the bonfires burned in every square.',
    chief: 'lord',
  }),
  oromo: P('Oromo', {
    lineage: 'your father\'s gosa, the clan, and the gadaa, the old Oromo order of eight-year grades that made men leaders in turn',
    festival: 'Irreecha: after the rains, at the lakes and rivers, people dipped fresh grass in the water and gave thanks.',
    ageSet: 'gadaa grade',
    chief: 'abba gadaa',
  }),
  tigrayan: P('Tigrayan', {
    lineage: 'your family on both sides, reckoned by the land each line can claim',
    festival: 'Ashenda: the girls in their braids and dresses went from house to house singing for coins.',
    chief: 'lord',
  }),
  baganda: P('Baganda', {
    lineage: 'your father\'s ekika, the clan, with its totem you may never eat, one of about fifty clans of Buganda',
    naming: 'At the clan\'s naming ceremony your paternal relatives tested your legitimacy in the old way, then gave you a name from your clan\'s own stock.',
    wedding: ['At the kwanjula, the introduction, you sat on the mat before her family with your gifts, and her aunt, the senga, presented you.', 'At your kwanjula your senga, your father\'s sister, presented the man you would marry; he and his people came with gifts heaped on trucks.'],
    chief: 'kabaka',
  }),
  acholi: P('Acholi', {
    lineage: 'your father\'s kaka, the clan, under its rwot',
    wedding: ['Your family paid the luk and the bride wealth, cows and goats or their cash.', 'Your husband\'s family paid the bride wealth, cows and goats or their cash.'],
    chief: 'rwot',
  }),
  banyankole: P('Banyankole', {
    lineage: 'your father\'s clan in Ankole, where wealth was always counted in long-horned cattle',
    wedding: ['Your family gave cattle as bride wealth.', 'Your husband\'s family gave cattle as bride wealth.'],
    chief: 'omugabe',
  }),
  basoga: P('Basoga', {
    lineage: 'your father\'s clan in Busoga, under its chiefs and the Kyabazinga',
    chief: 'kyabazinga',
  }),
  sukuma: P('Sukuma', {
    lineage: 'your father\'s family among the Sukuma, the farmers and herders south of the lake',
    festival: 'The dance societies competed: the snake dancers and the porcupine dancers each drew a crowd at harvest.',
    chief: 'ntemi',
  }),
  chagga: P('Chagga', {
    lineage: 'your father\'s clan on the slopes of Kilimanjaro, where every family keeps its kihamba, the banana and coffee garden',
    chief: 'mangi',
  }),
  gogo: P('Gogo', {
    lineage: 'your father\'s family on the dry plains of Ugogo',
    chief: 'chief',
  }),
  wolof: P('Wolof', {
    lineage: 'your father\'s family, and the Sufi brotherhood your family follows, the Mourides or the Tijaniyya',
    naming: 'On your eighth day, the ngente: your head shaved, a ram slaughtered, and your name whispered to you by the marabout.',
    wedding: ['You paid the bride price before the imam; the families exchanged gifts for weeks.', 'Your husband paid the bride price before the imam; the families traded gifts for weeks.'],
    festFrom: 1928,
    festival: 'The Grand Magal of Touba: a million pilgrims to the mosque of Amadou Bamba, on the day he was sent into exile.',
    chief: 'marabout',
  }),
  serer: P('Serer', {
    lineage: 'your mother\'s and father\'s lineages, both of which you inherit from',
    chief: 'elders',
  }),
  jola: P('Jola', {
    lineage: 'your father\'s family in a Casamance rice village, where each household keeps its paddies',
    initiation: { name: 'bukut', ages: [10, 40], what: 'Your village held the bukut, the initiation that comes only once a generation: weeks in the sacred forest with every uninitiated man of the village.' },
    chief: 'elders',
  }),
  shona: P('Shona', {
    lineage: 'your mutupo, the totem of your clan: the lion, the eland, the zebra',
    wedding: ['Your family sent a munyai, a go-between, to negotiate the roora with hers, item by item, over a whole day.', 'Your husband\'s family sent a munyai to negotiate the roora with yours, item by item.'],
    chief: 'mambo',
  }),
  ndebele: P('Ndebele', {
    lineage: 'your isibongo, your clan name, from the people Mzilikazi led north',
    wedding: ['Your family paid lobola in cattle.', 'Your husband\'s family paid lobola in cattle.'],
    chief: 'inkosi',
  }),
  bemba: P('Bemba', {
    matrilineal: true,
    lineage: 'your mother\'s clan, for the Bemba are matrilineal, under the Chitimukulu',
    chief: 'chitimukulu',
  }),
  chewa: P('Chewa', {
    matrilineal: true,
    lineage: 'your mother\'s mbumba, the sisters and their children, with their brother as its head',
    wedding: ['As is common among the Chewa, you moved to your wife\'s village (chikamwini), where her uncle watched how you worked.', 'Your husband came to live in your village, as is the Chewa way, under your uncle\'s eye.'],
    festival: 'The Nyau came out for the funeral: masked dancers of the Gule Wamkulu, the great dance, who are spirits, not men, while they dance.',
    chief: 'chief',
  }),
  swazi: P('Swazi', {
    lineage: 'your isibongo, your clan, and the nation under the Ngwenyama',
    wedding: ['Your family paid lobola in cattle to hers.', 'Your husband\'s family paid lobola in cattle.'],
    festival: 'Incwala, the kingship ceremony, at the summer solstice; and in late winter the Umhlanga, the reed dance, when girls bring reeds to the Queen Mother.',
    chief: 'ngwenyama',
  }),
  kongo: P('Kongo', {
    matrilineal: true,
    lineage: 'your mother\'s kanda, the matrilineal clan, for the Bakongo inherit through the mother\'s line',
    chief: 'chief',
  }),
  luba: P('Luba', {
    lineage: 'your father\'s family among the Luba and Lunda of Katanga, whose men work the copper mines',
    chief: 'mwami',
  }),
};

/** City -> [[people, weight, faith tilt]]: tilt 'M' (Muslim more likely), 'C' (Christian more likely). */
export const CITY_PEOPLES = {
  lagos: [['yoruba', 80], ['igbo', 15, 'C'], ['hausa', 5, 'M']], epe: [['yoruba', 100]], badagry: [['yoruba', 85], ['ewe', 15]], ibadan: [['yoruba', 92], ['hausa', 8, 'M']], saki: [['yoruba', 100]],
  kano: [['hausa', 95, 'M'], ['igbo', 5, 'C']], wudil: [['hausa', 100]], enugu: [['igbo', 100]], nsukka: [['igbo', 100]],
  portharcourt: [['igbo', 45], ['ijaw', 40], ['ogoni', 15]], bori: [['ogoni', 100]], abuja: [['gbagyi', 30], ['hausa', 30, 'M'], ['yoruba', 20], ['igbo', 20, 'C']], kwali: [['gbagyi', 100]],
  nairobi: [['kikuyu', 40], ['luo', 20], ['luhya', 20], ['kamba', 20]], thika: [['kikuyu', 100]], limuru: [['kikuyu', 100]], kisumu: [['luo', 90], ['luhya', 10]], ahero: [['luo', 100]],
  mombasa: [['swahili', 45, 'M'], ['mijikenda', 40], ['kamba', 15]], nakuru: [['kikuyu', 60], ['kalenjin', 40]], naivasha: [['kikuyu', 60], ['maasai', 40]], molo: [['kalenjin', 60], ['kikuyu', 40]],
  eldoret: [['kalenjin', 65], ['luhya', 35]], moiben: [['kalenjin', 100]],
  johannesburg: [['zulu', 30], ['sotho', 20], ['tswana', 15], ['xhosa', 15], ['pedi', 10], ['tsonga', 10]], pretoria: [['tswana', 35], ['pedi', 30], ['zulu', 15], ['tsonga', 20]], cullinan: [['pedi', 50], ['tswana', 50]],
  durban: [['zulu', 90], ['xhosa', 10]], eshowe: [['zulu', 100]], ladysmith: [['zulu', 100]], capetown: [['xhosa', 100]], oudtshoorn: [['xhosa', 100]], clanwilliam: [['xhosa', 100]],
  gqeberha: [['xhosa', 100]], mthatha: [['xhosa', 100]], graaffreinet: [['xhosa', 100]], bloemfontein: [['sotho', 70], ['tswana', 30]], clarens: [['sotho', 100]],
  accra: [['ga', 45], ['akan', 35], ['ewe', 20]], tema: [['ga', 50], ['akan', 30], ['ewe', 20]], kumasi: [['akan', 92], ['dagomba', 8, 'M']], tamale: [['dagomba', 100]],
  addisababa: [['amhara', 55], ['oromo', 35], ['tigrayan', 10]], adama: [['oromo', 100]], bahirdar: [['amhara', 100]], mekelle: [['tigrayan', 100]],
  dodoma: [['gogo', 100]], daressalaam: [['swahili', 50, 'M'], ['chagga', 25], ['sukuma', 25]], mwanza: [['sukuma', 100]], arusha: [['chagga', 50], ['maasai', 50]], zanzibar: [['swahili', 100]],
  kampala: [['baganda', 100]], gulu: [['acholi', 100]], mbarara: [['banyankole', 100]], jinja: [['basoga', 100]],
  dakar: [['wolof', 75], ['serer', 25]], thies: [['wolof', 60], ['serer', 40]], kaolack: [['wolof', 70], ['serer', 30]], ziguinchor: [['jola', 100]],
  harare: [['shona', 100]], mutare: [['shona', 100]], gweru: [['shona', 70], ['ndebele', 30]], bulawayo: [['ndebele', 100]],
  ndola: [['bemba', 100]], kitwe: [['bemba', 100]], lilongwe: [['chewa', 100]], dedza: [['chewa', 100]], blantyre: [['chewa', 100]],
  maseru: [['sotho', 100]], teyateyaneng: [['sotho', 100]], mafeteng: [['sotho', 100]], gaborone: [['tswana', 100]], francistown: [['tswana', 100]], maun: [['tswana', 100]],
  mbabane: [['swazi', 100]], manzini: [['swazi', 100]], lobamba: [['swazi', 100]], kinshasa: [['kongo', 100]], lubumbashi: [['luba', 100]],
};

/** The people a life is born into here, or null. */
export function drawPeople(cityId, muslim, rng) {
  const mix = CITY_PEOPLES[cityId];
  if (!mix) return null;
  const w = mix.map(([, n, tilt]) => n * (tilt === 'M' ? (muslim ? 6 : 0.3) : tilt === 'C' ? (muslim ? 0.2 : 2) : 1));
  let r = rng.next() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < mix.length; i++) { r -= w[i]; if (r <= 0) return mix[i][0]; }
  return mix[0][0];
}
