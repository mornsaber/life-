/**
 * The texture of the later years (60+), by era, country, faith and circumstance: the lines
 * people/LaterYears.js draws from, each at most once a life. Topics:
 *
 *   gk  grandparenting      minding the grandchildren, favourites, the one who stopped visiting
 *   wd  widowhood           the customs and laws of your day (mourning dress, remarriage, pensions)
 *   hm  where you live      with your children, alone, the poor farm, sheltered housing, care laws
 *   pn  pensions            the first of each country's (beyond the ones people/OldAgeOfTheDay.js
 *                           already tells), and what pension day was like
 *   ad  aids                spectacles, cataracts, hearing aids, false teeth, the hip
 *   mm  memory              forgetfulness as each era named it; dementia as lived
 *   fr  friends and funerals the funerals you go to, and the friends still left
 *   pt  pastimes            reunions, memoirs, hobbies, the old people's club, clearing out
 *   wl  wills               drawn up and revised, under the law of the place
 *   so  society             how the old were spoken of and treated
 *
 * Each entry: [id, topic, icon, when(E), text | (E, rng) => text]. E is built in LaterYears.js:
 * { y, c, age, female, widowed, kids, gk, faith, poor, rich, dementia, dentures, veteran, home, owner }
 */

export const ANGLO = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ'];
export const WESTERN = [...ANGLO, 'FR', 'DE', 'NL', 'BE', 'LU', 'SE', 'NO', 'DK', 'FI', 'IS', 'AT', 'CH', 'IT', 'ES', 'PT'];
const EAST_ASIA = ['CN', 'TW', 'KR', 'JP', 'VN'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP', 'LK'];
const EAST_AFRICA = ['KE', 'UG', 'TZ'];
const NORDIC = ['SE', 'NO', 'DK', 'FI', 'IS'];
const COMMONWEALTH = ['GB', 'IE', 'AU', 'NZ'];
const L = (id, topic, icon, when, text) => ({ id, topic, icon, when, text });
const any = () => true;

export const LINES = [
  /* ------------------------------------------------------------ grandparenting */
  L('gk.mill', 'gk', '🧺', (E) => E.gk && E.y < 1914 && WESTERN.includes(E.c), 'Your daughter went back to the mill when the baby was six weeks old, and the baby came to you: bread soaked in milk, a cradle by your chair, and a song your own mother sang.'),
  L('gk.fields', 'gk', '🌾', (E) => E.gk && E.y < 1960 && !WESTERN.includes(E.c), 'While the young ones work the fields the little ones are yours: the youngest on your back, the eldest learning from you the name of every plant and which ones heal.'),
  L('gk.leftBehind', 'gk', '🎒', (E) => E.gk && E.c === 'CN' && E.y >= 1990, 'Your son and his wife work in a factory city far away; their child lives with you, one of the "left-behind children", and they come home once a year at Spring Festival.'),
  L('gk.gate', 'gk', '🏫', (E) => E.gk && ['CN', 'TW', 'KR', 'JP'].includes(E.c) && E.y >= 1995, 'Grandparents crowd the school gate every afternoon: you are one of them, with a snack in your pocket and the schoolbag over your shoulder.'),
  L('gk.video', 'gk', '📱', (E) => E.gk && E.y >= 2011, 'A grandchild set up the tablet so you can see the little ones on a video call. You still hold it too close to your face, and talk to the ceiling.'),
  L('gk.favourite', 'gk', '⭐', (E) => E.gk >= 2, 'Everyone in the family knows which grandchild is your favourite. You deny it at every birthday, and give that one the bigger slice.'),
  L('gk.teach', 'gk', '🃏', (E) => E.gk, (E) => (E.y < 1950 ? 'You taught the eldest grandchild to knit, to whittle and to say their prayers properly, in that order.' : 'You taught the grandchildren to play cards, and then, when their parents weren\'t looking, how to cheat.')),
  L('gk.portrait', 'gk', '📷', (E) => E.gk && E.y >= 1880 && E.y < 1960, 'Four generations at the photographer\'s studio: you in the middle chair, the newest baby on your knee, and everyone told not to move.'),
  L('gk.pocket', 'gk', '🪙', (E) => E.gk && E.y >= 1920, 'A coin pressed into every small hand at the door: the grandchildren come for the pocket money and stay for the stories.'),
  L('gk.far', 'gk', '🚂', (E) => E.gk && E.y >= 1950, 'The grandchildren live hundreds of miles away now. You see them at the holidays, taller every time, and they call you by a name they made up as toddlers.'),
  L('gk.stopped', 'gk', '✉️', (E) => E.gk >= 2, 'One grandchild has stopped visiting since the row with their parent. You send a birthday card anyway, every year, with a note inside.'),
  L('gk.great', 'gk', '🍼', (E) => E.gk && E.age >= 76, 'Your first great-grandchild was born this year. You held the baby and could not, for once, think of anything to say.'),
  L('gk.babysit', 'gk', '🧸', (E) => E.gk && E.y >= 1960 && WESTERN.includes(E.c), 'Grandparents are the childcare now: two days a week while their parents work, and you are more tired on Thursday nights than you ever were at work.'),

  /* ------------------------------------------------------------ widowhood */
  L('wd.remarriageAct', 'wd', '🤍', (E) => E.widowed && E.female && E.c === 'IN' && E.faith === 'hindu' && E.y >= 1856 && E.y < 1956, 'The Hindu Widows\' Remarriage Act of 1856 says a widow may marry again, but almost none of your caste ever do: you live in your son\'s house in a white sari, without jewellery, and eat last.'),
  // Sati as history only: mentioned soberly, never as an event of the player's life.
  L('wd.satiMemory', 'wd', '🕯️', (E) => E.widowed && E.female && E.c === 'IN' && E.faith === 'hindu' && E.y >= 1829 && E.y < 1900, 'The oldest women still speak quietly of sati, the burning of widows that was outlawed in 1829. Nobody speaks of it to you. What is asked of you instead is a lifetime of fasting, prayer and keeping out of sight at weddings.'),
  L('wd.vrindavan', 'wd', '🪔', (E) => E.widowed && E.female && E.c === 'IN' && E.faith === 'hindu' && E.y < 1990, 'Some widows from the village have gone to Vrindavan to chant in the ashrams for a handful of rice and end their days there. Your sons keep you at home.'),
  L('wd.indiaPension', 'wd', '🏦', (E) => E.widowed && E.female && E.c === 'IN' && E.y >= 2009 && E.poor, 'You draw the widow\'s pension under the national scheme of 2009: a few hundred rupees a month, paid into a bank account a nephew helped you open.'),
  L('wd.colours', 'wd', '🧣', (E) => E.widowed && E.female && SOUTH_ASIA.includes(E.c) && E.faith === 'hindu' && E.y >= 1990, 'Your daughters-in-law tell you not to wear only white. You wear pale colours now, and a thin gold chain, and some of the old women purse their lips.'),
  L('wd.gb1925', 'wd', '📮', (E) => E.widowed && E.female && E.c === 'GB' && E.y >= 1926 && E.y < 1948, 'Your widow\'s pension under the 1925 Act, ten shillings a week, is collected at the post office with your book every Thursday.'),
  L('wd.usSurvivor', 'wd', '✉️', (E) => E.widowed && E.female && E.c === 'US' && E.y >= 1940 && E.age >= (E.y >= 1957 ? 62 : 65), 'You draw a widow\'s Social Security benefit on your husband\'s record, as the 1939 amendments allowed: smaller than his, and it comes every month.'),
  L('wd.cap', 'wd', '👒', (E) => E.widowed && E.female && COMMONWEALTH.includes(E.c) && E.y >= 1861 && E.y < 1901, 'A widow\'s cap of white muslin under your bonnet now, as the Queen has worn hers since the Prince Consort died.'),
  L('wd.widowerOld', 'wd', '🥧', (E) => E.widowed && !E.female && E.y < 1950, 'Neighbours bring you pies and a great deal of advice: a widower alone in a house is talked about, and so is any widow who calls on him.'),
  L('wd.widowerCook', 'wd', '🍳', (E) => E.widowed && !E.female && E.y >= 1950, 'You learnt to cook in your seventies: an egg, then a stew, then your late wife\'s soup, nearly right.'),
  // Approximation: widow inheritance (the levirate) varied by people; it was common among the Luo and others.
  L('wd.levirate', 'wd', '🛖', (E) => E.widowed && E.female && EAST_AFRICA.includes(E.c) && E.y < 1990 && !['catholic', 'protestant', 'muslim'].includes(E.faith), 'By your husband\'s people\'s custom one of his brothers was named to "inherit" you: to look after you, the children and the land. Some widows refuse; it costs them the land.'),
  L('wd.keSuccession', 'wd', '⚖️', (E) => E.widowed && E.female && E.c === 'KE' && E.y >= 1982, 'Under the Law of Succession Act of 1981 you keep a life interest in the house and the land. Your husband\'s brothers argued it at the chief\'s office all the same.'),
  L('wd.qingChaste', 'wd', '⛩️', (E) => E.widowed && E.female && E.c === 'CN' && E.y < 1912, 'A widow who does not remarry is praised as chaste, and the clan talks of petitioning for a memorial arch in your name. You keep your husband\'s tablet and his mother\'s house.'),
  L('wd.joseon', 'wd', '🏯', (E) => E.widowed && E.female && E.c === 'KR' && E.y < 1894, 'In a family of standing a widow may not remarry, and her sons could lose their place in the examinations if she did. You keep to the inner rooms, in white.'),
  L('wd.butsudan', 'wd', '🪷', (E) => E.widowed && E.c === 'JP', 'Every morning you set out rice and water at the household altar, light incense, and tell your late spouse the news.'),
  L('wd.muslim', 'wd', '🕌', (E) => E.widowed && E.female && E.faith === 'muslim' && E.age < 70, 'After the iddah the women of the family began to wonder aloud whether you might marry again: there is no shame in it for a widow, they say, and the Prophet married widows.'),
  L('wd.yahrzeit', 'wd', '🕯️', (E) => E.widowed && ['jewish', 'orthodoxJewish'].includes(E.faith), 'On the anniversary you lit the yahrzeit candle, and it burnt all night and all the next day in the kitchen.'),
  L('wd.anniversaryMass', 'wd', '✝️', (E) => E.widowed && E.faith === 'catholic', 'You had a Mass said on the anniversary, and the priest read the name out with the others.'),
  L('wd.secondYear', 'wd', '🪑', (E) => E.widowed, 'The second year was harder than the first: people stopped asking how you were.'),
  L('wd.side', 'wd', '🛏️', (E) => E.widowed, 'You still sleep on your own side of the bed.'),
  L('wd.lunch', 'wd', '🥂', (E) => E.widowed && E.female && WESTERN.includes(E.c) && E.y >= 1960, 'At the widows\' lunch half the table is on a second husband and one is on her third. They think you should get out more.'),
  L('wd.alone', 'wd', '📻', (E) => E.widowed && E.y >= 1925, 'The wireless is company: you talk back to it, and nobody minds.'),

  /* ------------------------------------------------------------ where you live */
  L('hm.poorFarm', 'hm', '🏚️', (E) => E.c === 'US' && E.y < 1935 && E.poor && !E.kids, 'You\'ve seen the wagon go up the hill to the county poor farm with another old man on it. You count your coins twice now.'),
  L('hm.sonsHouse', 'hm', '🏠', (E) => E.kids && [...EAST_ASIA, ...SOUTH_ASIA].includes(E.c) && E.y < 1980, 'You live in your son\'s house, as the old do: your daughter-in-law runs the kitchen now, and you run her.'),
  L('hm.aloneWest', 'hm', '🔑', (E) => E.kids && E.home !== 'moveIn' && WESTERN.includes(E.c) && E.y >= 1965, 'You live on your own, as most of your friends do now. The children ring and come at weekends, and you prefer it this way. Mostly.'),
  L('hm.sheltered', 'hm', '🔔', (E) => E.c === 'GB' && E.y >= 1965 && E.age >= 72, 'The council has sheltered housing round the corner: a flat with a pull-cord in every room and a warden on site. Your name has gone on the list.'),
  L('hm.grannyFlat', 'hm', '🏡', (E) => ['AU', 'NZ'].includes(E.c) && E.kids && E.y >= 1975, 'Your son-in-law has started talking about a granny flat at the bottom of their garden.'),
  L('hm.usHomes', 'hm', '🏥', (E) => E.c === 'US' && E.y >= 1967, 'Since Medicare and Medicaid, nursing homes have gone up on every edge of town. Two of your old bridge four are in one; you visit on Wednesdays.'),
  L('hm.jpTokuyo', 'hm', '🏥', (E) => E.c === 'JP' && E.y >= 1963 && E.y < 2000, 'Since the Law for the Welfare of the Elderly of 1963 there are special nursing homes, but the waiting lists are long, and the neighbours would talk.'),
  L('hm.jpKaigo', 'hm', '🧑‍⚕️', (E) => E.c === 'JP' && E.y >= 2000 && E.age >= 65, 'Under the long-term care insurance of 2000 a care manager came to assess you. A helper comes twice a week now, and a van takes you to day care on Tuesdays.'),
  L('hm.dePflege', 'hm', '🧑‍⚕️', (E) => E.c === 'DE' && E.y >= 1995 && E.age >= 70, 'The Pflegeversicherung, the care insurance of 1995, sent an assessor to grade how much help you need. A nurse comes every morning now.'),
  L('hm.krLtc', 'hm', '🧑‍⚕️', (E) => E.c === 'KR' && E.y >= 2008 && E.age >= 65, 'Under the long-term care insurance of 2008 a care worker comes in the mornings. Your children pay their share and visit on Sundays.'),
  L('hm.cnShame', 'hm', '🏮', (E) => E.c === 'CN' && E.y >= 1995, 'A care home is still a shame in your street: who would put their parents in a yanglaoyuan? Your children have not asked, and you have not offered.'),
  L('hm.nordicHelp', 'hm', '🧹', (E) => NORDIC.includes(E.c) && E.y >= 1960 && E.age >= 70, 'The home help from the municipality comes each morning, as it does for most old people in the country now: shopping, cleaning, and five minutes of talk.'),
  L('hm.compound', 'hm', '🌳', (E) => ['NG', 'GH', 'KE', 'SN', 'CI', 'TZ', 'UG', 'ET'].includes(E.c) && E.kids, 'You live in the family compound, among your sons\' houses; the grandchildren sleep in yours, and nobody would think of you living alone.'),
  L('hm.movedIn', 'hm', '🛋️', (E) => E.home === 'moveIn', 'Living with your child\'s family: the back bedroom, a chair that is yours, and the rows about the television you pretend not to hear.'),
  L('hm.near', 'hm', '🚶', (E) => E.home === 'near', 'Ten minutes\' walk from the family: close enough for Sunday lunch, far enough to shut your own door.'),
  L('hm.inHome', 'hm', '🛏️', (E) => E.home === 'home', 'Life in the home: the same faces at every meal, the day room television, and the one resident who still cheats at dominoes.'),
  L('hm.stayed', 'hm', '🏡', (E) => E.home === 'live', 'You stayed in your own home: the stairs are slower, the garden wilder, and every room still has something of everyone in it.'),

  /* ------------------------------------------------------------ pensions */
  L('pn.dk1891', 'pn', '🏛️', (E) => E.c === 'DK' && E.y >= 1891 && E.y < 1900, 'Denmark\'s old-age relief law of 1891: at sixty the deserving old may draw help from the parish without it counting as poor relief, so they keep the vote.'),
  L('pn.nz1898', 'pn', '🏛️', (E) => E.c === 'NZ' && E.y >= 1898 && E.y < 1906 && E.age >= 65, 'Seddon\'s Old-age Pensions Act of 1898: up to eighteen pounds a year at sixty-five, for those of good character with twenty-five years\' residence. The Chinese are shut out of it.'),
  L('pn.au1909', 'pn', '🏛️', (E) => E.c === 'AU' && E.y >= 1909 && E.y < 1915 && E.age >= 65, 'The Commonwealth old-age pension began in July 1909: ten shillings a week at sixty-five for the "deserving", though not for Aboriginal people or most Asians.'),
  L('pn.ie1909', 'pn', '📮', (E) => E.c === 'IE' && E.y >= 1909 && E.y < 1913 && E.age >= 70, 'The first old-age pension, five shillings a week at seventy. With no birth certificate, old people proved their age with the parish register, the 1841 census, or a memory of the Night of the Big Wind.'),
  L('pn.fr1910', 'pn', '🏛️', (E) => E.c === 'FR' && E.y >= 1911 && E.y < 1920 && E.age >= 60, 'The workers\' and peasants\' pension law of 1910 promises a pension at sixty-five. "A pension for the dead," the CGT jeered, since so few live to draw it.'),
  L('pn.se1913', 'pn', '🏛️', (E) => E.c === 'SE' && E.y >= 1914 && E.y < 1925 && E.age >= 67, 'Sweden\'s people\'s pension of 1913, the first for everyone whatever their trade: a small sum at sixty-seven, and the poor-relief board no longer the only door.'),
  L('pn.ca1927', 'pn', '🏛️', (E) => E.c === 'CA' && E.y >= 1927 && E.y < 1952 && E.age >= 70, 'Under the Old Age Pensions Act of 1927 you may claim up to twenty dollars a month at seventy, if you pass the means test and your province has joined the scheme.'),
  L('pn.ca1952', 'pn', '🏛️', (E) => E.c === 'CA' && E.y >= 1952 && E.y < 1960 && E.age >= 70, 'Old Age Security, from January 1952: forty dollars a month to everyone at seventy, with no means test and no inspector at the door.'),
  L('pn.gb1948', 'pn', '🏛️', (E) => E.c === 'GB' && E.y >= 1948 && E.y < 1955 && E.age >= (E.female ? 60 : 65), 'The new National Insurance retirement pension, from July 1948: twenty-six shillings a week for a single person, at sixty-five for men and sixty for women.'),
  L('pn.de1957', 'pn', '🏛️', (E) => E.c === 'DE' && E.y >= 1957 && E.y < 1964 && E.age >= 65, 'Adenauer\'s pension reform of 1957 ties pensions to wages: yours went up by more than half almost overnight.'),
  L('pn.nl1957', 'pn', '🏛️', (E) => E.c === 'NL' && E.y >= 1957 && E.y < 1965 && E.age >= 65, 'The AOW, the general old-age pension of 1957: a pension at sixty-five for everyone, after ten years of Drees\'s "emergency" scheme.'),
  // Approximation: the non-contributory old-age welfare pension of the 1959 National Pension Law began paying in late 1959.
  L('pn.jp1959', 'pn', '🏛️', (E) => E.c === 'JP' && E.y >= 1960 && E.y < 1970 && E.age >= 70, 'The old-age welfare pension under the National Pension Law of 1959: a small sum for those over seventy who never paid in. The younger ones pay in from 1961.'),
  L('pn.za1928', 'pn', '🏛️', (E) => E.c === 'ZA' && E.y >= 1928 && E.y < 1944 && E.age >= 60, 'The Old Age Pensions Act of 1928 pays a pension to white and Coloured people. Africans are left out of it altogether.'),
  L('pn.za1944', 'pn', '🏛️', (E) => E.c === 'ZA' && E.y >= 1944 && E.y < 1993 && E.age >= 60, 'Africans have had an old-age pension since 1944, but at a fraction of the white rate, paid out every two months at a trestle table in the township.'),
  L('pn.za1993', 'pn', '🏛️', (E) => E.c === 'ZA' && E.y >= 1993 && E.age >= 60, 'Since 1993 the old-age pension has been the same whatever your race. On pay day the queue at the pay point feeds whole households.'),
  L('pn.in1995', 'pn', '🏛️', (E) => E.c === 'IN' && E.y >= 1995 && E.age >= 65 && E.poor, 'Under the National Old Age Pension Scheme of 1995 the block office pays destitute old people a small sum each month, when the money arrives.'),
  L('pn.cn2009', 'pn', '🏛️', (E) => E.c === 'CN' && E.y >= 2009 && E.age >= 60, 'The new rural pension, from 2009: fifty-five yuan a month at sixty for country people who never had a pension. Your neighbours call it the first money the state ever gave them.'),
  L('pn.kr2008', 'pn', '🏛️', (E) => E.c === 'KR' && E.y >= 2008 && E.age >= 65, 'The basic old-age pension began in 2008: a modest monthly sum for most over sixty-five, a generation that raised families and built the country with no pension of its own.'),
  L('pn.br1991', 'pn', '🏛️', (E) => E.c === 'BR' && E.y >= 1992 && E.age >= (E.female ? 55 : 60), 'Since the rural pension laws of 1991 country people get a pension of one minimum wage at sixty (fifty-five for women), even without contributions. In many villages it is the steadiest money in the house.'),
  L('pn.mx2019', 'pn', '🏛️', (E) => E.c === 'MX' && E.y >= 2019 && E.age >= 68, 'The universal pension for older people, from 2019: every two months the Bienestar card is topped up, whoever you are.'),
  L('pn.medicare', 'pn', '🩺', (E) => E.c === 'US' && E.y >= 1966 && E.y < 1972 && E.age >= 65, 'Medicare began in July 1966: at sixty-five most of your hospital bill is the government\'s now, and the doctor\'s too if you took Part B.'),
  L('pn.postOffice', 'pn', '📮', (E) => COMMONWEALTH.includes(E.c) && E.y >= 1909 && E.y < 2005 && E.age >= 70, 'Pension day: the queue at the post office counter, the book stamped, and a chat with everyone you know.'),
  L('pn.check', 'pn', '✉️', (E) => E.c === 'US' && E.y >= 1940 && E.y < 1998 && E.age >= 65, 'The Social Security check came on the third of the month, as it always does. You walk to the mailbox for it.'),
  L('pn.direct', 'pn', '🏦', (E) => E.c === 'US' && E.y >= 1999 && E.age >= 65, 'Your Social Security goes straight into the bank now. You rather miss the envelope.'),
  L('pn.cola', 'pn', '📈', (E) => E.c === 'US' && E.y >= 1975 && E.age >= 65, 'The yearly cost-of-living rise in Social Security was announced in the autumn. The paper said it wouldn\'t keep up with groceries; it never does.'),
  L('pn.tripleLock', 'pn', '🔒', (E) => E.c === 'GB' && E.y >= 2011 && E.age >= 66, 'The "triple lock" raised your state pension again: by earnings, prices or two and a half per cent, whichever is highest. The young, the papers say, resent it.'),
  L('pn.none', 'pn', '🪙', (E) => E.poor && E.y < ({ DE: 1891, DK: 1891, NZ: 1898, GB: 1909, IE: 1909, AU: 1909, FR: 1911, SE: 1914, CA: 1927, US: 1940, NL: 1947, JP: 1960, IN: 1995, CN: 2009 })[E.c], 'There is no pension. You work while your hands let you, and after that you hope your children will feed you.'),
  L('pn.winterFuel', 'pn', '🔥', (E) => E.c === 'GB' && E.y >= 1998 && E.age >= 65, 'The winter fuel payment arrived in November, and you turned the heating up a notch without feeling guilty.'),

  /* ------------------------------------------------------------ aids */
  L('ad.pedlar', 'ad', '👓', (E) => E.y < 1900, 'You bought spectacles off a pedlar\'s tray, trying pair after pair on the doorstep until the print stopped swimming.'),
  L('ad.optician', 'ad', '👓', (E) => E.y >= 1900 && E.y < 1955 && !(E.c === 'GB' && E.y >= 1948 && E.y < 1951), 'The optician tested your eyes with a card of letters and fitted you for round reading spectacles. You keep losing them on top of your head.'),
  L('ad.nhsSpecs', 'ad', '👓', (E) => E.c === 'GB' && E.y >= 1948 && E.y < 1951, 'Free spectacles on the National Health: you queued at the optician with half the town, and wondered how you\'d read the paper all these years.'),
  L('ad.bifocals', 'ad', '👓', (E) => E.y >= 1955 && E.y < 1975, 'Bifocals at last: no more swapping spectacles to read the paper and then look up at the clock.'),
  L('ad.varifocals', 'ad', '👓', (E) => E.y >= 1975 && WESTERN.concat(['JP']).includes(E.c), 'Varifocals. The stairs swam for a fortnight, and then you forgot you were wearing them.'),
  L('ad.cataractOld', 'ad', '🌫️', (E) => E.y < 1950 && E.age >= 68, 'A cataract is clouding one eye. The surgeon could take the lens out, but you\'d need thick cataract glasses after, so you wait until you\'re nearly blind in it.'),
  L('ad.cataractLens', 'ad', '👁️', (E) => E.y >= 1985 && E.age >= 68, 'Cataract surgery: twenty minutes, a plastic lens in place of the cloudy one, and the colours came back. You hadn\'t known the kitchen was yellow.'),
  L('ad.trumpet', 'ad', '📯', (E) => E.y < 1910 && E.age >= 70, 'You hold an ear trumpet to the side of your head now. People shout into it, or don\'t bother, and you hear what you choose.'),
  L('ad.carbon', 'ad', '🔋', (E) => E.y >= 1910 && E.y < 1940 && E.age >= 70 && E.rich, 'An electric hearing aid with a carbon microphone, and a battery the size of a brick in your bag.'),
  L('ad.valve', 'ad', '🦻', (E) => E.y >= 1940 && E.y < 1958 && E.age >= 70 && !(E.c === 'GB' && E.y >= 1948), 'A hearing aid with valves: an earpiece on a wire to a box in your pocket that whistles whenever anyone hugs you.'),
  L('ad.medresco', 'ad', '🦻', (E) => E.c === 'GB' && E.y >= 1948 && E.y < 1975 && E.age >= 68, 'Your National Health Medresco hearing aid: free, beige, a box the size of a cigarette packet on a wire, and it picks up every rustle of your clothes.'),
  L('ad.bte', 'ad', '🦻', (E) => E.y >= 1958 && E.y < 1997 && E.age >= 68, 'A behind-the-ear hearing aid with transistors. The batteries cost a fortune and it squeals in church, so you turn it off at sermons.'),
  L('ad.digital', 'ad', '🦻', (E) => E.y >= 1997 && E.age >= 68, (E) => (E.y >= 2014 ? 'A digital hearing aid you can barely see, adjusted from your phone. The grandchildren were impressed, briefly.' : 'A digital hearing aid, nearly invisible. You heard birds outside the window you hadn\'t heard in years.')),
  L('ad.otc', 'ad', '🛒', (E) => E.c === 'US' && E.y >= 2023 && E.age >= 65, 'Hearing aids off the shelf at the pharmacy now, since the rules changed in 2022, for a fraction of the audiologist\'s price.'),
  L('ad.dentures', 'ad', '🦷', (E) => E.dentures === 'full', (E) => (E.y < 1950 ? 'Your false teeth sleep in a glass by the bed, and you take them out for the soup and put them in for visitors.' : 'Your dentures click when you eat apples. Fixative in the morning, a fizzing tablet at night, and nobody but you knows.')),
  L('ad.gums', 'ad', '🥣', (E) => !E.dentures && E.y < 1900 && E.age >= 70, 'Hardly a tooth left in your head: you live on porridge, bread soaked in tea, and soup.'),
  L('ad.hipBefore', 'ad', '🦯', (E) => E.age >= 70 && E.y < (E.c === 'GB' ? 1965 : 1972), 'Your hip is worn out. The doctor says nothing can be done at your age, so it\'s a stick, and then two, and then mostly the chair by the window.'),
  L('ad.charnley', 'ad', '🦴', (E) => E.age >= 65 && E.age < 86 && E.y >= (E.c === 'GB' ? 1965 : 1972) && E.y < 1990 && WESTERN.includes(E.c), 'A new hip: the operation the surgeon Charnley pioneered at Wrightington in the 1960s. Ten days in hospital, and you walked to the shops six weeks later.'),
  L('ad.hipNow', 'ad', '🦴', (E) => E.age >= 65 && E.y >= 1990 && (WESTERN.includes(E.c) || ['JP', 'KR'].includes(E.c)), 'A hip replacement: three nights in hospital and a physiotherapist who wouldn\'t take no for an answer.'),
  L('ad.knee', 'ad', '🦵', (E) => E.age >= 65 && E.y >= 1985 && WESTERN.includes(E.c), 'A new knee. The first fortnight was worse than the old one; the second was better than it had been in ten years.'),
  L('ad.frame', 'ad', '🦽', (E) => E.age >= 78 && E.y >= 1960, (E) => (E.c === 'GB' ? 'A Zimmer frame for the house now, though you leave it in the hall when visitors come.' : 'A walker for the house now, though you leave it in the hall when visitors come.')),
  L('ad.scooter', 'ad', '🛵', (E) => E.age >= 75 && E.y >= 1990 && WESTERN.includes(E.c), 'A mobility scooter, and suddenly the shops, the park and the pub are yours again. You have been warned about the speed on the pavement.'),

  /* ------------------------------------------------------------ memory */
  L('mm.dotage', 'mm', '🌀', (E) => !E.dementia && E.y < 1900, 'The family say you\'re getting into your dotage: you told the same story twice at supper, and the second time it was better.'),
  L('mm.senile', 'mm', '🌀', (E) => !E.dementia && E.y >= 1900 && E.y < 1975, '"Hardening of the arteries," the doctor said, when you lost your way home from the shops. "It comes to us all." He prescribed a tonic.'),
  L('mm.word', 'mm', '🌀', (E) => !E.dementia && E.y >= 1980, 'You lost the word for "kettle" for a full minute. Everyone has read about Alzheimer\'s now; you did the crossword twice the next day, to be sure.'),
  L('mm.names', 'mm', '🌀', (E) => !E.dementia, 'You called a grandchild by your brother\'s name, and then by the dog\'s, and then gave up and said "you".'),
  L('mm.lists', 'mm', '📝', (E) => !E.dementia && E.y >= 1920, 'Lists everywhere now: by the door, on the cupboard, and one in your pocket listing where the other lists are.'),
  L('mm.wander', 'mm', '🌫️', (E) => E.dementia && E.y < 1960, 'The family keep the door locked at night now, because you get up and go looking for a house you left fifty years ago. The doctor calls it senile decay.'),
  L('mm.someDays', 'mm', '🌫️', (E) => E.dementia, (E) => `Some days you know everyone. Some days you are ${E.female ? 'a girl' : 'a boy'} again, waiting for your mother to come home.`),
  L('mm.music', 'mm', '🎶', (E) => E.dementia && E.y >= 1950, 'Words slip away now, but the songs don\'t: when the old tunes come on you sing every verse, and everyone in the room goes quiet.'),

  /* ------------------------------------------------------------ friends and funerals */
  L('fr.wake', 'fr', '☕', (E) => E.c === 'IE' && E.faith === 'catholic', 'Another wake: the tea, the sandwiches, the corpse in the good room, and the old friends you only see at funerals now.'),
  L('fr.shiva', 'fr', '🕯️', (E) => ['jewish', 'orthodoxJewish'].includes(E.faith), (E) => (E.female ? 'You went to a shiva house for an old friend with a cake, and sat with the widow while the men prayed.' : 'You went to sit shiva for an old friend, and stayed to make up the minyan for the evening prayer.')),
  L('fr.tsuya', 'fr', '🏮', (E) => E.c === 'JP', 'The wake for an old colleague: black clothes, an envelope of condolence money, incense at the altar, and you counted how many from your year were left.'),
  L('fr.ghat', 'fr', '🔥', (E) => E.faith === 'hindu', 'You went to the cremation ground for an old friend\'s last rites. You are among the oldest there now, and the young men help you down the steps.'),
  L('fr.janazah', 'fr', '🕌', (E) => E.faith === 'muslim', (E) => (E.female ? 'You sat with an old friend\'s widow in the days of mourning, reading Qur\'an with the other women.' : 'You joined the funeral prayer for an old friend after Friday prayers, and walked behind as the men carried him to the graveyard.')),
  L('fr.victorian', 'fr', '🖤', (E) => ANGLO.includes(E.c) && E.y >= 1840 && E.y < 1915, 'Another funeral in black gloves. The box of black-edged memorial cards on your mantelpiece is getting full.'),
  L('fr.celebration', 'fr', '🎈', (E) => ANGLO.includes(E.c) && E.y >= 1995, 'Not a funeral but a "celebration of life": bright colours requested, a slideshow, and a song you didn\'t know they liked.'),
  L('fr.online', 'fr', '💻', (E) => E.y >= 2020 && E.y < 2022, 'An old friend\'s funeral watched on a laptop: the chapel half empty, and you dressed in black at the kitchen table.'),
  L('fr.column', 'fr', '📰', (E) => E.y >= 1880, 'You read the deaths column first in the paper now, before the news.'),
  L('fr.cardList', 'fr', '💌', (E) => WESTERN.includes(E.c) && E.y >= 1880, 'The list of cards you send at the end of the year gets shorter every year. You cross out a name and keep the address.'),
  L('fr.pact', 'fr', '🤝', any, 'You and an old friend made a pact: whoever goes first, the other says a few words at the funeral, and keeps them short.'),
  L('fr.ring', 'fr', '☎️', (E) => E.y >= 1950, 'Every Sunday evening you and your oldest friend ring each other, to check you\'re both still here.'),
  L('fr.bench', 'fr', '🪑', (E) => E.age >= 78, 'Of the old crowd who used to meet on the bench by the square, only two of you are left. You still go, and keep the others\' places.'),
  L('fr.newFriend', 'fr', '🫖', (E) => E.age >= 75, 'You made a new friend this year, at your age: a neighbour who moved in, also on her own, also fond of a sherry at five.'),

  /* ------------------------------------------------------------ pastimes, clubs, reunions */
  L('pt.regiment', 'pt', '🎖️', (E) => E.veteran, 'The old comrades\' reunion: fewer of you every year, the speeches shorter, the toasts to absent friends longer.'),
  L('pt.found', 'pt', '🔎', (E) => E.y >= 1900, (E) => (E.y >= 2008 ? 'An old school friend found you on the internet after sixty years. You wrote to each other every day for a month.' : 'An old school friend tracked you down through the school\'s old pupils\' magazine. You met for tea and talked for five hours.')),
  L('pt.memoir', 'pt', '✍️', (E) => E.age >= 68, (E) => (E.y >= 2005 ? 'You started writing about the old days online; a grandchild set it up, and strangers leave comments saying they remember it too.' : 'You wrote another chapter of your memoirs this winter, in a school exercise book: the year of the great snow.')),
  L('pt.genealogy', 'pt', '🌳', (E) => E.y >= 2002, 'Family history has taken over the spare room: old census returns online, and a great-great-grandfather nobody had mentioned.'),
  L('pt.darby', 'pt', '♟️', (E) => E.c === 'GB' && E.y >= 1946, 'The Darby and Joan club in the church hall: tea, a talk, a raffle, and a coach trip to the seaside every summer.'),
  L('pt.seniorCenter', 'pt', '🍲', (E) => E.c === 'US' && E.y >= 1950, (E) => (E.y >= 1973 ? 'The hot lunch at the senior center, paid for under the Older Americans Act: a dollar donation, a crowded table, and bingo after.' : 'The senior center opened downtown: cards, a lending library, and a dance on Fridays.')),
  L('pt.rojin', 'pt', '🍶', (E) => E.c === 'JP' && E.y >= 1963, (E) => (E.y >= 1975 ? 'The old people\'s club of your neighbourhood: gateball on the school ground, and a trip to the hot springs in autumn.' : 'The old people\'s club of your neighbourhood: go, a haiku circle, and a trip to the hot springs in autumn.')),
  L('pt.bowls', 'pt', '🎳', (E) => COMMONWEALTH.includes(E.c) && E.y >= 1880, 'Bowls on the green on summer evenings, in your whites, and a rivalry with the club across town that goes back forty years.'),
  L('pt.allotment', 'pt', '🥕', (E) => E.c === 'GB' && E.y >= 1918, 'Your allotment: runner beans, a shed, a kettle, and the man on the next plot who has opinions about your onions.'),
  L('pt.pigeons', 'pt', '🕊️', (E) => !E.female && ['GB', 'BE'].includes(E.c) && E.y >= 1880 && E.y < 1990, 'The pigeons: you race them still, and wait on the loft roof on Saturdays for them to come home from France.'),
  L('pt.bingo', 'pt', '🎱', (E) => E.c === 'GB' && E.y >= 1961, 'Bingo twice a week at the old cinema: eyes down, and the same seat for twenty years.'),
  L('pt.u3a', 'pt', '🎓', (E) => ['GB', 'FR', 'AU', 'NZ'].includes(E.c) && E.y >= (E.c === 'FR' ? 1974 : 1983), (E) => `Classes at the University of the Third Age${E.c === 'FR' ? ', which began in Toulouse in 1973' : ''}: local history on Mondays, a language on Thursdays, and nobody marks you.`),
  L('pt.petanque', 'pt', '⚪', (E) => E.c === 'FR' && !E.female, 'Pétanque under the plane trees every afternoon, and the same argument about the measuring every day.'),
  L('pt.taichi', 'pt', '☯️', (E) => ['CN', 'TW'].includes(E.c) && E.y >= 1960, 'Tai chi in the park at dawn with fifty others, then tea and the newspaper on the same bench.'),
  L('pt.squareDance', 'pt', '💃', (E) => E.c === 'CN' && E.y >= 2010, 'Square dancing every evening in the plaza with the other aunties and uncles, the music loud enough to annoy the whole block.'),
  L('pt.waterCalligraphy', 'pt', '🖌️', (E) => E.c === 'CN' && E.y >= 1995, 'You write poems on the paving stones of the park with a brush dipped in water. They dry and disappear in minutes, and that\'s the point.'),
  L('pt.mahjong', 'pt', '🀄', (E) => ['CN', 'TW', 'HK'].includes(E.c), 'Mahjong every afternoon with the same three, for small stakes and large grudges.'),
  L('pt.laughter', 'pt', '😂', (E) => E.c === 'IN' && E.y >= 1996, 'The laughter club in the park at six each morning, started in Mumbai in 1995 and now everywhere: you feel ridiculous, and then you feel wonderful.'),
  L('pt.dacha', 'pt', '🥒', (E) => ['RU', 'UA', 'BY'].includes(E.c) && E.y >= 1955, 'From May to September you live at the dacha: potatoes, cucumbers, jars and jars for the winter.'),
  L('pt.park', 'pt', '🧓', (E) => E.c === 'KR' && E.y >= 1960, 'Afternoons with the old men in the park: chess, soju from paper cups, and arguments about the war.'),
  L('pt.computer', 'pt', '💻', (E) => E.y >= 1997 && E.y < 2012, 'A computer class for the over-sixties at the library. You can send an e-mail now, and print it out to be sure it went.'),
  L('pt.garden', 'pt', '🌹', (E) => E.y >= 1850, 'The garden is your life now: roses, and a war with the slugs that you are losing.'),
  L('pt.knit', 'pt', '🧶', (E) => E.female, 'You knit for every new baby in the family, and for half the babies in the street.'),
  L('pt.whittle', 'pt', '🪵', (E) => !E.female, 'You make things in the shed: a bird box, a stool, a toy cart for the youngest grandchild.'),
  L('pt.clearOut', 'pt', '📦', (E) => E.y >= 1950 && E.owner, 'You started clearing out the house: forty years of things, the children\'s school reports, and a box of letters you read until midnight.'),
  L('pt.deathClean', 'pt', '🧹', (E) => WESTERN.includes(E.c) && E.y >= 2018, 'Swedish death cleaning, the book calls it: giving things away now so that nobody has to after. The grandchildren took the records and left the china.'),
  L('pt.oldMen', 'pt', '🪑', (E) => E.y < 1940 && !E.female, 'The old men gather on the bench by the square every afternoon to settle the affairs of the world. Nobody asks them, and they settle them anyway.'),
  L('pt.doorstep', 'pt', '🪑', (E) => E.y < 1940 && E.female, 'Summer evenings on the doorstep with the other old women, shelling peas and telling the street\'s business.'),

  /* ------------------------------------------------------------ wills */
  L('wl.codicil', 'wl', '📜', (E) => COMMONWEALTH.includes(E.c) && E.kids, 'You went to the solicitor and added a codicil to your will: something for each of the grandchildren, and the clock to the eldest.'),
  L('wl.usLawyer', 'wl', '📜', (E) => ['US', 'CA'].includes(E.c) && E.y >= 1900 && E.kids, 'You revised your will at the lawyer\'s office: the house to be sold and split, and your wedding ring to the granddaughter who asked for it.'),
  L('wl.holograph', 'wl', '✒️', (E) => E.c === 'FR' && E.kids, 'You rewrote your will in your own hand, dated and signed, as French law allows. You still can\'t cut the children out: the Code civil reserves them their share.'),
  L('wl.wasiyya', 'wl', '📜', (E) => E.faith === 'muslim', 'You made your wasiyya: no more than a third for anyone outside the fixed shares, and the rest to divide by the shares the Qur\'an sets.'),
  L('wl.eldestSon', 'wl', '🏯', (E) => E.kids && ((E.c === 'JP' && E.y < 1948) || (E.c === 'CN' && E.y < 1931) || (E.c === 'KR' && E.y < 1960)), 'The house, the land and the ancestral tablets go to the eldest son, as they must. You told the younger ones what they will have, which is not much.'),
  L('wl.hinduAct', 'wl', '📜', (E) => E.c === 'IN' && E.faith === 'hindu' && E.y >= 1957 && E.kids, (E) => (E.y >= 2005 ? 'Since the 2005 amendment your daughters are coparceners in the family property, equal with your sons. You made a will all the same, to keep the peace.' : 'Since the Hindu Succession Act of 1956 your daughters have a share in what you leave. You made a will all the same, to keep the peace between your sons.')),
  L('wl.again', 'wl', '📜', (E) => E.kids >= 2 && E.y >= 1850, 'You changed your will again after a family row, and then, a month later, changed it back.'),
  L('wl.nothing', 'wl', '🧺', (E) => E.poor && E.y < 1920, 'You have little to leave but the bed, the pots and your good coat. You told the family who gets what, in front of a neighbour, so there\'ll be no argument.'),
  L('wl.witnesses', 'wl', '✍️', (E) => E.y >= 1850 && !E.poor, 'Two neighbours witnessed your will at the kitchen table, and you gave them a glass of something for their trouble.'),

  /* ------------------------------------------------------------ society */
  L('so.youngToday', 'so', '🗣️', (E) => E.y < 1900, 'The young treat the old more roughly than they did in your day, you tell anyone who will listen. Your grandfather said the same.'),
  L('so.seniorCitizen', 'so', '🏷️', (E) => E.c === 'US' && E.y >= 1950 && E.y < 1990, '"Senior citizen" is the polite word now. You\'d rather be called old.'),
  L('so.oap', 'so', '🎟️', (E) => E.c === 'GB' && E.y >= 1950, '"OAP," the papers call you: an old-age pensioner, half price at the pictures on a weekday afternoon.'),
  L('so.grayPanthers', 'so', '✊', (E) => E.c === 'US' && E.y >= 1971 && E.y < 1990, 'The Gray Panthers are marching against age discrimination. You didn\'t march, but you wrote to your congressman.'),
  L('so.noRetireAge', 'so', '💼', (E) => E.c === 'US' && E.y >= 1987, 'Since 1986 most employers can\'t force anyone to retire at any age. Two of your friends are still working at seventy-five, and say they\'ll stop when they drop.'),
  L('so.keiro', 'so', '🎁', (E) => E.c === 'JP' && E.y >= 1966, 'Respect for the Aged Day, every September since 1966: the town sent a small gift and a letter from the mayor.'),
  L('so.chongyang', 'so', '🏔️', (E) => E.c === 'CN' && E.y >= 2013, 'The Double Ninth is Seniors\' Day by law now: the neighbourhood committee brought round cakes and a red certificate.'),
  L('so.sebae', 'so', '🙇', (E) => E.c === 'KR' && E.gk, 'On New Year\'s morning the grandchildren bowed to you to the floor, and you gave each of them money in an envelope and a word of advice.'),
  L('so.honour', 'so', '🏮', (E) => EAST_ASIA.includes(E.c) && E.y < 1950, 'Nothing is decided in this house without your word: age is a rank here, and you have earned it.'),
  L('so.youth', 'so', '🎸', (E) => WESTERN.includes(E.c) && E.y >= 1960 && E.y < 1975, 'Everything is for the young now: the music, the clothes, the television. Nobody asks the old what they think.'),
  L('so.boomer', 'so', '🤷', (E) => E.y >= 2019 && E.y < 2022 && E.y - E.age >= 1946 && E.y - E.age <= 1964, '"OK, boomer," a grandchild said, and you had to have it explained, and then you were cross about it for a week.'),
  L('so.shield', 'so', '🪟', (E) => E.y === 2020 || E.y === 2021, 'The old were told to shield and stay indoors. You waved at the grandchildren through the window and did a jigsaw of the Alps three times.'),
  L('so.canicule', 'so', '🌡️', (E) => E.c === 'FR' && E.y >= 2003 && E.y < 2006, 'The heatwave of August 2003 killed some fifteen thousand people in France, most of them old and alone. Your neighbour knocks every day now.'),
  L('so.burden', 'so', '⚖️', (E) => E.y < 1910 && E.poor, 'Some days you feel a burden: another mouth at the table, too slow for the field or the workshop, and nobody says it except with their eyes.'),
];
