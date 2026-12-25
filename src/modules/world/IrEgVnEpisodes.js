/**
 * Iran, Egypt and Vietnam, lived: the moments their full packs needed and CountryEpisodes,
 * RegionalEpisodes and History.js didn't yet have. Same shape as CountryEpisodes (merged into it);
 * effects: { log, icon, stats, cost, earn, risk, emigrate }. Amounts are today's dollars.
 *
 *   Iran     the Tobacco Protest (1891–92), Reza Khan's coup and the new Shah (1921–25), surnames
 *            and identity papers (1925–28), compulsory hijab (1981–83), the War of the Cities (1988),
 *            the sanctions and the rial (2012, 2018), "Woman, Life, Freedom" (2022)
 *   Egypt    the Urabi revolt and the British occupation (1882), Dinshaway (1906), the 1923
 *            constitution, the land reform (1952), women's vote (1956), the Crossing (1973), 2013
 *   Vietnam  the famine and the August Revolution (1945), partition and the 300 days (1954–55),
 *            the northern land reform (1955–56), Tet (1968), 30 April 1975, the border war (1979)
 */
const cc = (s) => s.character.countryId ?? 'US';
const age = (s) => s.character.age;
const male = (s) => s.character.gender !== 'female';
const female = (s) => s.character.gender === 'female';
const W = (ccs, from, to, min = 16, max = 99) => (s, y) => ccs.includes(cc(s)) && y >= from && y <= to && age(s) >= min && age(s) <= max;
const L = (log, icon, more = {}) => ({ log, icon, ...more });

export const IR_EG_VN_EPISODES = [
  // ---- Iran ----
  { id: 'ir.tobacco', icon: '🚬', title: 'The Tobacco Protest', when: W(['IR'], 1891, 1892, 14),
    text: 'The Shah has sold a British company the whole country\'s tobacco trade. Now a fatwa from Samarra says smoking is forbidden until the concession goes. Even the women of the harem have broken their water pipes.',
    options: [
      { id: 'boycott', label: '🚭 Smash your qalyan', effect: L('You gave up tobacco with everyone else. In January 1892 the Shah cancelled the concession.', '🚭', { stats: { health: 1, happiness: 3 } }) },
      { id: 'smoke', label: '🌿 Smoke in secret', effect: L('You smoked behind closed doors, and kept it to yourself.', '🌿') },
    ] },
  { id: 'ir.rezaKhan', icon: '👑', title: 'The New Shah', when: W(['IR'], 1925, 1926, 16),
    text: 'Reza Khan, the Cossack officer who marched on Tehran in 1921, has had the Majlis depose the last Qajar. He will be crowned Reza Shah Pahlavi: railways, conscription, schools and no arguments.',
    options: [
      { id: 'enlist', label: '🎖️ Join the new army', if: male, effect: L('You joined Reza Shah\'s new national army. Conscription came a few months later for everyone.', '🎖️', { stats: { fitness: 3 } }) },
      { id: 'shrug', label: '🫖 Watch from the teahouse', effect: L('You watched the coronation from a distance. The teahouse talked of nothing else.', '🫖') },
    ] },
  { id: 'ir.surname', icon: '🪪', title: 'A Family Name', when: W(['IR'], 1925, 1928, 14),
    text: 'The new civil registry wants every household to choose a family name and carry an identity booklet, a shenasnameh. Men must also wear the Pahlavi cap from 1928.',
    options: [
      { id: 'town', label: '🏘️ Take the name of your town', effect: L('You registered under the name of your home town, like half the country.', '🏘️') },
      { id: 'trade', label: '🔨 Take the name of your trade', effect: L('You registered under your father\'s trade. Your grandchildren would carry it.', '🔨') },
    ] },
  { id: 'ir.hijab', icon: '🧕', title: 'The Headscarf Law', when: (s, y) => cc(s) === 'IR' && female(s) && y >= 1981 && y <= 1983 && age(s) >= 9,
    text: 'The hijab is now compulsory for every woman in public, Iranian or not. Komiteh patrols stop women for a strand of hair or lipstick; offices refuse women who are "badly veiled".',
    options: [
      { id: 'comply', label: '🧕 Wear the manteau and scarf', effect: L('You wore the manteau and the scarf, like every woman, whatever she believed.', '🧕') },
      { id: 'push', label: '💇 Push the scarf back', effect: L('You wore it pushed back off your hair.', '💇', { risk: [0.2, 'A Komiteh patrol detained you overnight.', { happiness: -8, stress: 8 }] }) },
    ] },
  { id: 'ir.cities', icon: '🚀', title: 'The War of the Cities', when: W(['IR'], 1988, 1988, 0),
    text: 'Iraqi missiles are falling on Tehran, two or three a day. The sirens go, the lights go out, and a quarter of the city has left for the north.',
    options: [
      { id: 'north', label: '🚗 Leave for the Caspian', effect: L('You spent the spring with relatives by the Caspian. In August the war ended in a ceasefire.', '🚗', { cost: 400 }) },
      { id: 'stay', label: '🏠 Stay and sleep in the basement', effect: L('You stayed. You learned to tell a Scud from a jet by the sound.', '🏠', { stats: { stress: 10 }, risk: [0.03, 'A missile hit your street.', { health: -25 }] }) },
    ] },
  { id: 'ir.rial', icon: '💸', title: 'The Rial Collapses', when: (s, y) => cc(s) === 'IR' && [2012, 2018].includes(y) && age(s) >= 18,
    text: 'Sanctions have hit the oil and the banks. The rial has lost half its value against the dollar in months; prices in the bazaar change every week.',
    options: [
      { id: 'gold', label: '🪙 Turn your savings into gold coins', effect: L('You bought Bahar Azadi gold coins. They held their value; the rial did not.', '🪙', { cost: 300 }) },
      { id: 'hold', label: '🏦 Leave it in the bank', effect: L('You left your savings in rials and watched them shrink.', '🏦', { cost: 600 }) },
    ] },
  { id: 'ir.wlf', icon: '✊', title: 'Woman, Life, Freedom', when: W(['IR'], 2022, 2022, 14),
    text: 'September: a young Kurdish woman, Mahsa (Jina) Amini, has died in the custody of the morality police. Schoolgirls are taking off their scarves; the chant is "Zan, zendegi, azadi".',
    options: [
      { id: 'march', label: '✊ Go out into the street', effect: L('You went out. The security forces fired on the crowds; thousands were arrested.', '✊', { stats: { stress: 12 }, risk: [0.15, 'You were arrested and held for weeks.', { health: -10, happiness: -15 }] }) },
      { id: 'honk', label: '🚗 Honk from your car at night', effect: L('You drove through the city at night, honking with everyone else.', '🚗', { stats: { stress: 5 } }) },
      { id: 'home', label: '🏠 Stay home', effect: L('You stayed home and watched it on Instagram, through a VPN.', '🏠') },
    ] },

  // ---- Egypt ----
  { id: 'eg.urabi', icon: '💥', title: '1882', when: W(['EG'], 1882, 1882, 14),
    text: 'Colonel Ahmed Urabi stood up to the Khedive and his European creditors: "Egypt for the Egyptians." Now British warships have shelled Alexandria, and an army is landing at Ismailia.',
    options: [
      { id: 'fight', label: '⚔️ Join Urabi\'s army', if: male, effect: L('You marched to Tel el-Kebir. The British attacked before dawn in September; it was over in an hour, and the occupation began.', '⚔️', { risk: [0.2, 'You were wounded at Tel el-Kebir.', { health: -25 }] }) },
      { id: 'flee', label: '🏚️ Get the family out of the city', effect: L('You took the family to the village until it was over. The British stayed for seventy years.', '🏚️', { cost: 100 }) },
    ] },
  { id: 'eg.dinshaway', icon: '🕊️', title: 'Dinshaway', when: W(['EG'], 1906, 1906, 14),
    text: 'British officers out shooting pigeons near a Delta village set a threshing floor on fire; in the fight an officer died. A special tribunal has hanged four villagers in front of their families.',
    options: [
      { id: 'nationalist', label: '📰 Read Mustafa Kamil\'s paper', effect: L('You read Al-Liwa every day after that. Dinshaway made a nationalist of half the country.', '📰', { stats: { smarts: 1 } }) },
      { id: 'silent', label: '🤐 Keep quiet', effect: L('You kept quiet. Everyone remembered.', '🤐') },
    ] },
  { id: 'eg.wafd', icon: '🗳️', title: 'The First Parliament', when: W(['EG'], 1923, 1924, 21),
    text: 'Egypt is a kingdom now, with a constitution and elections for a parliament. Saad Zaghlul is back from exile, and his Wafd is sweeping the country. Only men may vote.',
    options: [
      { id: 'vote', label: '🗳️ Vote Wafd', if: male, effect: L('You voted for the Wafd. Zaghlul became prime minister in January 1924.', '🗳️', { stats: { happiness: 3 } }) },
      { id: 'watch', label: '📻 Follow it in the papers', effect: L('You followed the elections in Al-Ahram.', '📻') },
    ] },
  { id: 'eg.landReform', icon: '🌾', title: 'The Land Reform', when: W(['EG'], 1952, 1953, 16),
    text: 'September: the Free Officers have capped holdings at 200 feddans. The pashas\' estates are being divided among the fellahin who work them, a few feddans each.',
    options: [
      { id: 'claim', label: '🌱 Put in for a plot', effect: L('You got three feddans and a place in the cooperative. For the first time the land was your family\'s.', '🌱', { stats: { happiness: 5 }, earn: 300 }) },
      { id: 'city', label: '🏙️ Go to Cairo instead', effect: L('You went to Cairo, where the new republic was hiring.', '🏙️') },
    ] },
  { id: 'eg.vote', icon: '🗳️', title: 'Women Vote', when: (s, y) => cc(s) === 'EG' && female(s) && y === 1956 && age(s) >= 18,
    text: 'The new constitution gives women the vote and the right to stand for parliament, the first in the Arab world. Women must register to vote, men are registered automatically.',
    options: [
      { id: 'register', label: '🗳️ Register and vote', effect: L('You registered and voted in the plebiscite. In 1957 two women took seats in parliament.', '🗳️', { stats: { happiness: 4 } }) },
      { id: 'no', label: '🏠 Leave it', effect: L('You didn\'t register. Few women did that first year.', '🏠') },
    ] },
  { id: 'eg.crossing', icon: '🌉', title: 'The Crossing', when: (s, y) => cc(s) === 'EG' && y === 1973 && age(s) >= 16,
    text: '6 October, Yom Kippur and Ramadan: Egyptian engineers are blasting the sand rampart of the Bar Lev line with water cannon, and the army is crossing the canal.',
    options: [
      { id: 'cross', label: '🪖 Cross with your unit', if: (s) => male(s) && age(s) <= 35, effect: L('You crossed the canal on the first day. "Allahu akbar" carried across the water.', '🪖', { stats: { stress: 10 }, risk: [0.12, 'You were wounded on the east bank.', { health: -30 }] }) },
      { id: 'radio', label: '📻 Listen at home', effect: L('You listened to the communiqués with the whole street. For once the radio told the truth.', '📻', { stats: { happiness: 6 } }) },
    ] },
  { id: 'eg.2013', icon: '🟥', title: 'June 30', when: W(['EG'], 2013, 2013, 16),
    text: 'Millions are in the streets against President Morsi; the Brotherhood\'s supporters are camped at Rabaa. On 3 July the army removes him. In August the camps are cleared, and hundreds are killed.',
    options: [
      { id: 'tamarod', label: '🟥 Sign the Tamarod petition', effect: L('You signed the petition and went to Tahrir on 30 June.', '🟥', { stats: { stress: 5 } }) },
      { id: 'rabaa', label: '✋ Sit in at Rabaa', effect: L('You sat in at Rabaa al-Adawiya.', '✋', { stats: { stress: 15 }, risk: [0.25, 'You were caught in the dispersal on 14 August.', { health: -25, happiness: -15 }] }) },
      { id: 'home', label: '🏠 Stay home', effect: L('You stayed home through the curfew.', '🏠') },
    ] },

  // ---- Vietnam ----
  { id: 'vn.famine', icon: '🍚', title: 'The Famine', when: W(['VN'], 1945, 1945, 0),
    text: 'The Japanese and the French have taken the rice for the war and made the peasants plant jute. In the north, a million people or more are starving; carts collect the dead from the roads of Hanoi.',
    options: [
      { id: 'share', label: '🍚 Share what you have', effect: L('You shared your rice with the neighbours and went hungry yourself.', '🍚', { stats: { health: -8, happiness: 2 } }) },
      { id: 'granary', label: '🔥 Join the attack on a granary', effect: L('You followed the Viet Minh to break open a Japanese rice store.', '🔥', { risk: [0.15, 'Japanese soldiers fired on the crowd.', { health: -20 }] }) },
    ] },
  { id: 'vn.august', icon: '⭐', title: 'Independence Day', when: W(['VN'], 1945, 1945, 12),
    text: '2 September: in Ba Đình Square, a thin man in a khaki jacket reads a declaration of independence that begins with the American one. The Emperor Bảo Đại has abdicated.',
    options: [
      { id: 'square', label: '🇻🇳 Go to Ba Đình', effect: L('You stood in the crowd when Hồ Chí Minh asked, "Can you hear me clearly, compatriots?"', '🇻🇳', { stats: { happiness: 6 } }) },
      { id: 'wait', label: '🏠 Wait and see', effect: L('You waited. The French came back the next year, and the war with them.', '🏠') },
    ] },
  { id: 'vn.300days', icon: '🚢', title: 'The 300 Days', when: W(['VN'], 1954, 1955, 14),
    text: 'Geneva has divided the country at the 17th parallel, with elections promised for 1956. For 300 days anyone may go north or south. Whole Catholic parishes are leaving for the south on French and American ships.',
    options: [
      { id: 'south', label: '⛪ Go south', effect: L('You went south with the parish and started again near Saigon.', '⛪', { cost: 200 }) },
      { id: 'north', label: '⭐ Go north (or stay north)', effect: L('You stayed with the new Democratic Republic. The elections never happened.', '⭐') },
      { id: 'stay', label: '🏡 Stay where you are', effect: L('You stayed with the family graves, whatever came.', '🏡') },
    ] },
  { id: 'vn.landReform', icon: '⚖️', title: 'The Land Reform', when: W(['VN'], 1955, 1956, 16),
    text: 'In the north, cadres are classifying every villager: landlord, rich peasant, poor peasant. People\'s tribunals are denouncing landlords, sometimes with quotas to fill. Thousands have been executed.',
    options: [
      { id: 'quiet', label: '🤐 Keep your head down', effect: L('You kept your head down. In 1956 the Party admitted "errors" and Hồ Chí Minh apologised.', '🤐', { stats: { stress: 6 } }) },
      { id: 'cadre', label: '📕 Join the reform team', effect: L('You joined the reform team and sat on a tribunal. You never talked about it afterwards.', '📕', { stats: { happiness: -6 } }) },
    ] },
  { id: 'vn.tet', icon: '🧨', title: 'Tết Mậu Thân', when: W(['VN'], 1968, 1968, 12),
    text: 'The Lunar New Year truce is broken in the night: attacks on Saigon, on the US embassy, on a hundred towns. In Huế the fighting lasts a month, and mass graves are found afterwards.',
    options: [
      { id: 'shelter', label: '🏚️ Shelter with the family', effect: L('You sheltered under the house while the city burned. The war went on seven more years.', '🏚️', { stats: { stress: 12 }, risk: [0.08, 'Your house was hit.', { health: -20 }, 400] }) },
      { id: 'flee', label: '🛵 Get out to the countryside', effect: L('You got out of the city to relatives in the country.', '🛵', { cost: 100 }) },
    ] },
  { id: 'vn.saigon', icon: '🚁', title: '30 April', when: W(['VN'], 1975, 1975, 12),
    text: 'Tanks are rolling towards the Independence Palace. Helicopters are lifting people off rooftops; crowds are at the gates of the US embassy and the docks.',
    options: [
      { id: 'flee', label: '🚁 Try to get out', effect: L('You got onto a boat out to the American fleet, and from there to a camp on Guam.', '🚁', { emigrate: 'US', cost: 500 }) },
      { id: 'stay', label: '🏠 Stay', effect: L('You stayed. Saigon became Ho Chi Minh City; officers of the old army went to re-education camps.', '🏠', { stats: { stress: 8 } }) },
    ] },
  { id: 'vn.border', icon: '🪖', title: 'The Northern Border', when: W(['VN'], 1979, 1979, 16),
    text: 'February: China has invaded the six northern border provinces "to teach Vietnam a lesson" for Cambodia. Lạng Sơn is being destroyed street by street.',
    options: [
      { id: 'front', label: '🪖 Go to the front', if: (s) => male(s) && age(s) <= 35, effect: L('You went north with your unit. The Chinese withdrew in March, leaving the towns in ruins.', '🪖', { stats: { stress: 12 }, risk: [0.12, 'You were wounded near Lạng Sơn.', { health: -30 }] }) },
      { id: 'home', label: '📻 Follow it on the radio', effect: L('You followed the war on the radio. Ethnic Chinese neighbours were leaving by boat.', '📻') },
    ] },
];
