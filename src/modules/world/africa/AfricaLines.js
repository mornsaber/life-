/**
 * The dated lines of Sub-Saharan African lives, 1850 to today: lineage and elders, market women,
 * the cash crops, chiefs under indirect rule, the mines, the one-party years, structural adjustment,
 * mobile money and the diaspora. Each is shown at most once a life, when its test passes.
 *
 * x (see AfricanLives.js): { c, y, a, f, m, pk, P, muslim, christian, rural, city, married, kids,
 * wealth, st (colonial stage or null), native, abroad }.
 *
 * Big public events already told elsewhere (Ghana Must Go, Saba Saba, Bantu Education, the
 * homelands, the coups, Mau Mau, Biafra, Ujamaa, the Swynnerton Plan, the M-Pesa and harambee
 * prompts) are left to those modules; these lines are the everyday side.
 */

const L = (id, when, text, icon = '📜', kind = 'info', fx = null) => ({ id, when, text, icon, kind, fx });
const is = (...ks) => (x) => ks.includes(x.pk);
const inC = (...cs) => (x) => cs.includes(x.c);
/** A year window; it remembers its length so short-lived events can be shown first. */
const span = (a, b) => Object.assign((x) => x.y >= a && x.y <= b, { len: b - a });
const and = (...fs) => Object.assign((x) => fs.every((f) => f(x)), { len: Math.min(...fs.map((f) => f.len ?? 99)) });
const age = (a, b = 200) => (x) => x.a >= a && x.a <= b;
const WEST = ['NG', 'GH', 'TG', 'BJ', 'SN', 'CI', 'ML', 'BF', 'GN', 'SL', 'LR', 'GM', 'CM', 'NE'];
/** Single-party years (Approximation: from the party's legal or de facto monopoly to the return of opposition parties). */
const ONE_PARTY = { CI: [1960, 1989], CM: [1966, 1989], GN: [1960, 1983], TG: [1969, 1990], GA: [1968, 1989] };
const WEST_GOODS = ['cloth: wax prints from Holland and, later, cheaper ones from China', 'pepper, onions and dried fish', 'smoked fish from the coast', 'enamelware and pots', 'kola nuts from the forest'];

/** People-flavoured lines: lineage, naming, festival, funeral. */
export const PEOPLE_LINES = [
  L('naming', Object.assign((x) => x.P?.naming && x.a <= 2, { len: 0 }), (x) => x.P.naming, '👶'),
  L('lineage', (x) => x.P?.lineage && x.a >= 6 && x.a <= 13, (x) => `Your grandmother told you who you are: ${x.P.lineage}.`, '🌳'),
  L('festival', (x) => x.P?.festival && x.a >= 5 && x.a <= 75 && x.y >= (x.P.festFrom ?? 0), (x) => x.P.festival, '🥁'),
  L('funeral', (x) => x.P?.funeral && x.a >= 12 && x.y >= (x.P.funeralFrom ?? 0), (x) => x.P.funeral, '🕯️'),
  L('matriline', (x) => x.P?.matrilineal && x.a >= 25 && x.a <= 60, () => 'Your mother\'s brother came to talk about land and school fees: in a matrilineal family, it is his word that counts, not your father\'s.', '🌳'),
];

/** Dated lines, by country and people. */
export const LINES = [
  // ---------------- Nigeria ----------------
  L('ng.lagos1851', and(inC('NG'), span(1851, 1852), (x) => ['lagos', 'epe', 'badagry'].includes(x.city), age(8)), 'British warships bombarded Lagos in December 1851 and put Akitoye back on the throne, on condition that the slave trade end.', '⚓', 'warn'),
  L('ng.lagos1861', and(inC('NG'), span(1861, 1863), (x) => ['lagos', 'epe', 'badagry'].includes(x.city), age(8)), 'Lagos is a British colony now: King Dosunmu signed the cession in August 1861, under the guns of the navy.', '🇬🇧'),
  L('ng.yorubaWars', and(is('yoruba'), span(1850, 1885), age(8)), 'The Yoruba wars go on: Ibadan against the Egba and the Ijebu and, from 1877, the Ekiti alliance. The towns are walled, farms are kept close to them, and the caravans travel armed.', '⚔️', 'warn'),
  L('ng.kiriji', and(is('yoruba'), span(1886, 1888), age(10)), 'The governor at Lagos brokered a treaty between Ibadan and the Ekitiparapo in 1886, though the war camps at Kiriji were not finally broken up until 1893.', '🕊️'),
  L('ng.palmOil', and(is('igbo', 'ijaw'), span(1850, 1905), age(8)), 'Palm oil is the trade, now that slaves are not: the women boil and press the fruit, and the oil goes downriver by canoe to the European hulks in the Delta.', '🌴'),
  L('ng.caliphate', and(is('hausa'), span(1850, 1902), age(10)), 'The emir\'s officials collect the kharaj on the farm and the jangali on the cattle, for the caliphate that Usman dan Fodio founded at Sokoto.', '🕌'),
  L('ng.kano1903', and(is('hausa'), span(1903, 1904), age(6)), 'The British have taken Kano (February 1903), and then Sokoto. The emirs stay on, but now they rule for the High Commissioner: indirect rule.', '🇬🇧', 'warn'),
  L('ng.aro', and(is('igbo'), span(1901, 1903), age(8)), 'The British Aro Expedition has destroyed the Ibini Ukpabi, the Long Juju of Arochukwu, the oracle whose agents the Aro traders were across Igboland.', '🔥', 'warn'),
  L('ng.amalgamation', and(inC('NG'), span(1914, 1915), age(10)), 'The Northern and Southern Protectorates have been joined into one Colony and Protectorate of Nigeria, under Lugard (1 January 1914).', '🗺️'),
  L('ng.warrantChief', and(is('igbo'), span(1905, 1928), age(16)), 'The warrant chief, a man the British gave a paper to, sits in the Native Court and calls out men for the roads. Nobody here had a chief before.', '📜', 'warn'),
  L('ng.nativeAuthority', and(is('hausa', 'yoruba'), span(1914, 1959), age(18)), (x) => `Indirect rule: your tax goes to the Native Authority treasury, collected by the ${x.pk === 'hausa' ? 'emir\'s district heads' : 'oba\'s chiefs'}, and a British District Officer goes over its books.`, '🏛️'),
  L('ng.cocoaAgents', and(is('yoruba'), span(1900, 1946), (x) => x.city !== 'lagos', age(14)), 'Cocoa: the family\'s trees in the forest farm send their beans to the European firms\' buying agents, at whatever price Liverpool sets.', '🍫'),
  L('ng.marketingBoard', and(is('yoruba'), span(1947, 1985), (x) => x.city !== 'lagos', age(16)), 'The Cocoa Marketing Board buys the whole crop at a fixed price, below the world price. The difference built the region\'s schools and roads and, people say, its politicians.', '🍫'),
  L('ng.pyramids', and(is('hausa'), span(1950, 1972), age(6)), 'At harvest the groundnut sacks were stacked into pyramids at Kano, dozens of them, waiting for the railway to the coast.', '🥜'),
  L('ng.upe1955', and(is('yoruba'), span(1955, 1957), (x) => x.a <= 12 || x.kids), 'The Western Region has made primary school free (January 1955). The classrooms are overflowing, and new teachers are trained in a year.', '🏫', 'good'),
  L('ng.oloibiri', and(is('ijaw', 'ogoni'), span(1956, 1960), age(8)), 'Shell-BP has struck oil at Oloibiri in the creeks (1956). Men came with drilling rigs, and the elders were told it would make the Delta rich.', '🛢️'),
  L('ng.flares', and(is('ijaw', 'ogoni'), span(1965, 2030), age(8)), 'The gas flares at the flow station burn day and night. The creeks smell of crude, and there are fewer fish than your father remembers.', '🔥', 'warn'),
  L('ng.udoji', and(inC('NG'), span(1975, 1976), age(20)), 'The Udoji award has doubled government salaries, with arrears, and market prices went up the same week.', '💸'),
  L('ng.ofn', and(inC('NG'), span(1976, 1979), age(12)), 'Operation Feed the Nation: the radio tells everyone to grow food, and civil servants are planting maize in their compounds.', '🌽'),
  L('ng.fct', and(is('gbagyi'), span(1976, 1985), age(8)), 'A Federal Capital Territory has been decreed around your villages (1976). Surveyors have come; the Gbagyi on the land are to be resettled to make way for Abuja.', '📐', 'warn'),
  L('ng.abuja', and(inC('NG'), span(1991, 1993), age(10)), 'The seat of government has moved from Lagos to Abuja (December 1991).', '🏛️'),
  L('ng.sap', and(inC('NG'), span(1986, 1991), age(18)), 'The Structural Adjustment Programme: the naira has been floated and is falling, imports cost double, and the commodity boards have been abolished. A salary buys half what it did.', '📉', 'warn', { stress: 3 }),
  L('ng.ogoniDay', and(is('ogoni'), span(1993, 1994), age(10)), 'Ogoni Day, 4 January 1993: the Ogoni marched with MOSOP and Ken Saro-Wiwa against Shell and the government, more than a quarter of the people.', '✊'),
  L('ng.saroWiwa', and(is('ogoni', 'ijaw'), span(1995, 1996), age(10)), 'Ken Saro-Wiwa and eight other Ogoni leaders were hanged in Port Harcourt on 10 November 1995 after a military tribunal. Nigeria has been suspended from the Commonwealth.', '🕯️', 'bad', { happiness: -4 }),
  L('ng.fuelQueue', and(inC('NG'), span(2000, 2015), age(18)), 'Another petrol queue, a whole day long, in an oil country: the refineries hardly work, and boys sell jerrycans at the roadside.', '⛽'),
  L('ng.occupy', and(inC('NG'), span(2012, 2012), age(16)), 'The fuel subsidy was removed on New Year\'s Day 2012: petrol doubled overnight, and Occupy Nigeria filled the streets until it was partly restored.', '✊'),
  L('ng.pos', and(inC('NG'), span(2017, 2030), age(16)), 'The POS agent under the umbrella at the junction does what the banks don\'t: transfers, withdrawals and airtime, for a small fee.', '📱'),
  L('ng.cashCrunch', and(inC('NG'), span(2023, 2023), age(16)), 'The new naira notes: the old ones were withdrawn faster than the new ones arrived (early 2023), and there was no cash anywhere. You paid POS agents a cut to get your own money.', '💵', 'warn'),
  L('ng.japa', and(inC('NG'), span(2021, 2030), age(18, 40)), 'Japa: half your friends are working out how to leave, for nursing jobs in Britain or study visas in Canada. The group chat is all visa appointments.', '✈️'),
  L('ng.almajiri', and(is('hausa'), (x) => x.m, age(6, 12)), 'Boys from the compound were sent to a mallam\'s Qur\'anic school, the tsangaya, as almajirai: they learn the Qur\'an by heart and beg for their food.', '📿'),
  L('ng.sabonGari', and(is('igbo'), (x) => x.city === 'kano', span(1913, 2030), age(8)), 'You grew up in Sabon Gari, the "new town" outside Kano\'s walls where southerners live: churches, Igbo traders\' shops, and highlife from the bars.', '🏘️'),

  // ---------------- Kenya ----------------
  L('ke.caravan', and(is('kamba'), span(1850, 1890), age(10)), 'Kamba caravans carry ivory to the coast at Mombasa and come back with cloth, beads and brass wire.', '🐘'),
  L('ke.rinderpest', and(is('maasai', 'kikuyu', 'kamba', 'kalenjin'), span(1891, 1893), age(5)), 'The cattle plague, rinderpest, has swept the plains. Herds are dying in their thousands, and smallpox and famine are following.', '🐄', 'bad', { happiness: -3 }),
  L('ke.railway', and(inC('KE'), span(1896, 1902), age(10)), 'The Uganda Railway is creeping up from Mombasa toward the lake, built by thousands of indentured labourers brought from India.', '🚂'),
  L('ke.koitalel', and(is('kalenjin'), span(1905, 1906), age(10)), 'Koitalel arap Samoei, the Nandi orkoiyot who led ten years of resistance to the railway, was shot by a British officer at a meeting called to make peace (October 1905).', '🕯️', 'bad'),
  L('ke.maasaiMove', and(is('maasai'), span(1911, 1914), age(8)), 'The Maasai of Laikipia have been moved south into the reserve under the Agreement of 1911, to make room for settlers.', '🐄', 'warn'),
  L('ke.squatter', and(is('kikuyu', 'kalenjin'), span(1918, 1952), (x) => ['nakuru', 'naivasha', 'molo', 'eldoret', 'moiben', 'limuru'].includes(x.city), age(12)), 'Your family are squatters on a settler\'s farm in the Highlands: a plot and a few goats, in return for 180 days of labour a year, and more as the years go on.', '🌾', 'warn'),
  L('ke.coffeeBan', and(is('kikuyu', 'luhya', 'kamba'), span(1920, 1950), age(16)), 'Africans may not grow coffee: the settlers say it would spread disease, and take away their labour.', '☕'),
  L('ke.lnc', and(inC('KE'), span(1925, 1932), age(18), (x) => x.m), 'A Local Native Council meets at the district headquarters now: elected men and appointed chiefs under the District Commissioner, voting money for roads and schools.', '🏛️'),
  L('ke.chief', and(inC('KE'), span(1902, 1962), age(16)), 'The chief, appointed by the District Commissioner, collects the tax, calls out men for road work, and settles quarrels with a stick at his side.', '📜'),
  L('ke.circumcisionCrisis', and(is('kikuyu'), span(1929, 1932), age(10)), 'The missions have told their Kikuyu members to renounce the circumcision of girls or leave. Thousands have left the mission churches and schools, and the Kikuyu are opening independent schools of their own.', '⛪'),
  L('ke.villages', and(is('kikuyu'), span(1954, 1956), age(6)), 'The Emergency: your family\'s homestead was burned and everyone moved into a fenced village with a ditch round it, guarded by the Home Guard. Curfew, and communal labour every day.', '🚧', 'bad', { stress: 6 }),
  L('ke.baraza', and(inC('KE'), span(1963, 2030), (x) => x.rural, age(20)), 'The chief called a baraza under the tree: notices from the district officer, a land quarrel, and a warning about illicit brew.', '🌳'),
  L('ke.nyayoMilk', and(inC('KE'), span(1979, 1999), age(6, 13)), 'Nyayo milk: every primary pupil gets a little packet of milk at break, the President\'s gift.', '🥛'),
  L('ke.oneParty', and(inC('KE'), span(1982, 1983), age(18)), 'Parliament has made Kenya a one-party state by law, Section 2A of the constitution (June 1982). KANU is the only party.', '🏛️', 'warn'),
  L('ke.mlolongo', and(inC('KE'), span(1988, 1988), age(18)), 'The KANU nominations were by mlolongo: voters queued behind their candidate\'s picture to be counted. Some queues looked longer than they were declared.', '🧍'),
  L('ke.multiparty', and(inC('KE'), span(1992, 1992), age(16)), 'Section 2A was repealed in December 1991. There are opposition parties again, and the first multiparty election since independence is this December.', '🗳️', 'good'),
  L('ke.costSharing', and(inC('KE'), span(1989, 1997), (x) => x.kids || x.a <= 20), 'Cost-sharing: under the adjustment programme the hospital charges for a visit, and the school wants a building fund on top of the uniform.', '🏥', 'warn'),
  L('ke.otieno', and(is('luo', 'kikuyu'), span(1987, 1987), age(14)), 'The S. M. Otieno burial case: his Kikuyu widow wanted him buried in Nairobi, his Luo clan at home in Siaya. The courts gave the body to the clan.', '⚖️'),
  L('ke.mpesa', and(inC('KE'), span(2007, 2009), age(14)), 'M-Pesa (launched March 2007): the kiosk agent takes your cash and texts it to your mother up-country in seconds.', '📱', 'good'),
  L('ke.pev', and(inC('KE'), span(2008, 2008), age(8)), 'After the disputed election of December 2007 the killing spread through the Rift Valley and the slums of Nairobi: more than a thousand dead, hundreds of thousands driven from their homes.', '🔥', 'bad', { stress: 6 }),
  L('ke.constitution', and(inC('KE'), span(2010, 2011), age(18)), 'Kenyans voted in August 2010 for a new constitution: forty-seven counties with their own governors, and a bill of rights.', '📜', 'good'),
  L('ke.fgmAct', and(inC('KE'), span(2011, 2013), age(16)), 'The Prohibition of Female Genital Mutilation Act (2011) has made the cutting of girls a crime, wherever it is done.', '⚖️'),
  L('ke.fuliza', and(inC('KE'), span(2019, 2030), age(18)), 'Fuliza: when your M-Pesa runs dry, it lets you overdraw for a fee. Most of your friends are a little in the red.', '📱'),

  // ---------------- South Africa (and its labour reserves) ----------------
  L('za.cattleKilling', and(is('xhosa'), span(1856, 1858), age(6)), 'Nongqawuse, a girl at the Gxarha river, said the ancestors would rise and sweep the whites into the sea if the people killed their cattle and burned their grain. They did. Tens of thousands starved, and the survivors went to the colony to work.', '🐄', 'bad', { health: -6, happiness: -6 }),
  L('za.moshoeshoe', and(is('sotho'), span(1850, 1867), age(8)), 'Moshoeshoe holds the mountain of Thaba Bosiu against the Free State Boers, but the lowlands west of the Caledon are being lost, farm by farm.', '⛰️'),
  L('za.basutoland', and(is('sotho'), span(1868, 1869), age(8)), 'Moshoeshoe asked the Queen for protection: Basutoland became British in March 1868, and the war with the Free State is over.', '🇬🇧'),
  L('za.diamonds', and(inC('ZA', 'LS'), is('sotho', 'pedi', 'tsonga', 'tswana', 'xhosa'), span(1871, 1890), age(16), (x) => x.m), 'Men from the village walk to the diamond fields at Kimberley to earn the price of a gun and some cattle, and come home months later.', '💎'),
  L('za.zuluWar', and(is('zulu'), span(1879, 1879), age(6)), 'The British invaded Zululand in January 1879. At Isandlwana the king\'s regiments overran a British camp; by July Ulundi was burned, and Cetshwayo was taken prisoner.', '🛡️', 'bad'),
  L('za.sekhukhune', and(is('pedi'), span(1879, 1880), age(8)), 'Sekhukhune\'s stronghold fell to the British and their Swazi allies in December 1879. The paramount is a prisoner in Pretoria.', '🛡️', 'bad'),
  L('za.glenGrey', and(is('xhosa'), span(1894, 1900), age(18), (x) => x.m), 'Rhodes\'s Glen Grey Act: a ten-shilling labour tax on any man who has not worked for wages this year, and land cut into one-man plots.', '📜', 'warn'),
  L('za.landAct', and(inC('ZA'), span(1913, 1914), age(12)), 'The Natives Land Act (1913) forbids Africans to buy or rent land outside the reserves, about a fourteenth of the country. "The South African native found himself, not actually a slave, but a pariah in the land of his birth," wrote Sol Plaatje.', '📜', 'bad'),
  L('za.trustLand', and(inC('ZA'), span(1936, 1937), age(14)), 'The Native Trust and Land Act (1936) promises to enlarge the reserves to about an eighth of the country; the same year the Cape\'s African voters are taken off the common roll.', '📜', 'warn'),
  L('za.minerFather', and((x) => x.mines, span(1890, 1994), age(6, 14)), 'Your father is at the mines eleven months of the year. He comes home at Christmas with a blanket, a radio and money for the cattle.', '⛏️'),
  L('za.1946', and(inC('ZA'), span(1946, 1946), age(18), (x) => x.m && x.city === 'johannesburg'), 'The African Mine Workers\' Union struck in August 1946: some 70,000 men. Police drove them back down the shafts, and at least nine were killed.', '⛏️', 'bad'),
  L('za.shebeen', and(inC('ZA'), span(1928, 1961), (x) => !x.rural, age(18)), 'The shebeen queen down the street brews skokiaan and sells it in her back room. Africans may not buy liquor legally, and the police raid on Fridays.', '🍺'),
  L('za.sophiatown', and(inC('ZA'), span(1955, 1959), (x) => x.city === 'johannesburg', age(8)), 'Sophiatown is being cleared, from February 1955: families loaded on lorries with their furniture and taken to Meadowlands, in what will be Soweto.', '🚚', 'bad'),
  L('za.bantuAuthorities', and(inC('ZA'), span(1952, 1960), (x) => x.rural, age(16)), 'Under the Bantu Authorities Act (1951) the chief is now Pretoria\'s man, paid to carry out its rules: cattle culling, the dipping, the passes.', '📜', 'warn'),
  L('za.durban1973', and(is('zulu'), span(1973, 1973), (x) => x.city === 'durban', age(16)), 'The Durban strikes, January 1973: a hundred thousand workers walked out of the factories for higher wages, and won some.', '✊'),
  L('za.num1987', and(inC('ZA', 'LS', 'MZ', 'SZ', 'BW', 'MW'), span(1987, 1987), age(18), (x) => x.m && (x.mines || x.c === 'ZA')), 'The National Union of Mineworkers struck in August 1987: more than 300,000 men out for three weeks. Fifty thousand were dismissed.', '⛏️'),
  L('za.tradLeaders', and(inC('ZA'), span(2004, 2006), age(18)), 'The Traditional Leadership and Governance Framework Act (2003) recognises kings and chiefs with their own councils, beside the elected municipalities.', '👑'),
  L('za.circumcisionAct', and(is('xhosa'), span(2001, 2003), age(14), (x) => x.m), 'The Eastern Cape\'s circumcision law (2001): initiation schools must be registered and the ingcibi licensed, after another season of boys dying in the bush.', '⚖️'),
  L('za.xenophobia', and(inC('ZA'), span(2008, 2008), age(10)), 'May 2008: mobs in Alexandra and beyond attacked people from Zimbabwe, Mozambique and Malawi. Sixty-two died, and tens of thousands were in camps.', '🔥', 'bad'),
  L('za.pensionDay', and(inC('ZA'), span(1994, 2030), age(60)), 'Pension day: the old-age grant is paid out at the pay point, and the whole household\'s groceries come out of it.', '💳'),
  L('ls.blanket', and(is('sotho'), age(10)), 'The Basotho blanket over the shoulders, summer and winter, and the cone-shaped mokorotlo hat on market day.', '🧣'),

  // ---------------- Ghana ----------------
  L('gh.prempeh', and(is('akan'), span(1896, 1897), age(8)), 'The British took Kumasi without a fight and exiled the Asantehene, Prempeh I (1896), first to Elmina and later to the Seychelles.', '👑', 'bad'),
  L('gh.goldenStool', and(is('akan'), span(1900, 1900), age(8)), 'The governor demanded to sit on the Golden Stool, the soul of the Asante. Yaa Asantewaa, queen mother of Ejisu, has led the Asante to war; the British fort at Kumasi is under siege.', '🪑', 'warn'),
  L('gh.prempehBack', and(is('akan'), span(1924, 1926), age(10)), 'Prempeh I is home from the Seychelles (1924), as Kumasihene. The Asante wait for the Confederacy to be restored, which comes in 1935.', '👑', 'good'),
  L('gh.cocoa', and(inC('GH'), is('akan', 'ewe'), span(1911, 1976), age(14)), (x) => `Cocoa: ${x.y < 1957 ? 'the Gold Coast' : 'Ghana'} grows more than any country in the world, and the family\'s trees on the forest farm pay for school fees and a tin roof.`, '🍫'),
  L('gh.holdUp', and(inC('GH'), span(1937, 1938), age(16)), 'The cocoa hold-up: the farmers refuse to sell to the European firms\' buying pool, and the towns boycott their goods.', '🍫'),
  L('gh.swollenShoot', and(is('akan'), span(1946, 1955), age(16)), 'Swollen shoot: the government\'s gangs cut out diseased cocoa trees, whole farms of them, and pay little. It is one of the grievances behind the riots of 1948.', '🪓', 'warn'),
  L('gh.makola', and(inC('GH'), span(1979, 1979), (x) => x.city === 'accra', age(14)), 'August 1979: the soldiers dynamited Makola No. 1 market, saying the market queens were hoarding (kalabule). The traders lost everything.', '💥', 'bad'),
  L('gh.rawlingsChain', and(inC('GH'), span(1983, 1983), age(6)), 'The hunger of 1983: drought, bushfires, and a million people back from Nigeria. People call their sticking-out collarbones the "Rawlings chain".', '🌾', 'bad', { health: -3 }),
  L('gh.erp', and(inC('GH'), span(1984, 1990), age(18)), 'The Economic Recovery Programme with the IMF: the cedi is devalued again and again. The queues for imported goods are gone, because the goods cost too much.', '📉', 'warn'),
  L('gh.burger', and(inC('GH'), span(1985, 2005), age(18)), 'A cousin home from Hamburg, a "burger", is building a house on the edge of town in stages, a room each time he sends money.', '🏗️'),
  L('gh.momo', and(inC('GH'), span(2012, 2030), age(16)), 'Mobile money: the MoMo vendor\'s umbrella at the corner is where wages, school fees and the family\'s help all pass through.', '📱'),

  // ---------------- Ethiopia, Eritrea ----------------
  L('et.tewodros', and(is('amhara', 'tigrayan'), span(1855, 1858), age(8)), 'Kassa of Qwara has had himself crowned Emperor Tewodros (1855), and means to end the age of the princes.', '👑'),
  L('et.magdala', and(is('amhara', 'tigrayan'), span(1868, 1868), age(8)), 'A British army stormed Magdala in April 1868; Tewodros shot himself rather than be taken.', '🏰', 'bad'),
  L('et.famine', and(inC('ET', 'ER'), span(1888, 1892), age(4)), 'The Great Famine, the "evil days": the cattle plague killed the oxen, and without oxen no one could plough.', '🌾', 'bad', { health: -5 }),
  L('et.conquest', and(is('oromo'), span(1881, 1900), age(10)), 'Menelik\'s armies have brought the south under Shewa: the land is parcelled out to his soldiers and lords, and your family made gebbar, owing them tribute and labour.', '⚔️', 'bad'),
  L('et.tenant', and(is('amhara', 'tigrayan', 'oromo'), span(1900, 1974), (x) => x.rural || x.pk === 'oromo', age(16)), (x) => x.pk === 'oromo' ? 'The landlord\'s agent took half the harvest, as tenants in the south pay, and the church its tithe.' : 'The lord\'s agents took their share of the harvest, and the church its tithe; your family holds its rist land by descent, and guards the claim in court.', '🌾'),
  L('et.landReform', and(inC('ET'), span(1975, 1976), age(14)), 'The Derg has nationalised all rural land (March 1975): "land to the tiller". The landlords are gone, and peasant associations divide the fields.', '🌾', 'good'),
  L('et.kebele', and(inC('ET'), span(1976, 1991), (x) => !x.rural, age(16)), 'Your kebele, the urban dwellers\' association, issues your papers, your ration of sugar and oil, and your permission to travel.', '🗂️'),
  L('et.villagisation', and(inC('ET'), span(1985, 1990), (x) => x.rural, age(8)), 'Villagisation: families ordered to take down their homesteads and rebuild them in new grid villages.', '🏘️', 'warn'),
  L('et.coffee', and(inC('ET', 'ER'), age(12)), 'The coffee ceremony at your mother\'s: green beans roasted in a pan, the smoke wafted to each guest, frankincense, and three rounds poured from the clay jebena.', '☕'),
  L('et.federal', and(inC('ET'), span(1995, 1996), age(18)), 'The new constitution (1995) divides Ethiopia into regions by nation and people, each with the right, on paper, to secede.', '📜'),

  // ---------------- Tanzania ----------------
  L('tz.knuc', and(is('chagga'), span(1933, 1965), age(14)), 'The family\'s coffee goes to the Kilimanjaro Native Co-operative Union, founded in 1933, the African growers\' own.', '☕'),
  L('tz.groundnut', and(inC('TZ'), span(1947, 1951), age(14)), 'The British groundnut scheme at Kongwa: bulldozers clearing the bush for peanuts that will not grow in this soil. It was given up in 1951.', '🥜'),
  L('tz.chiefs', and(inC('TZ'), span(1963, 1964), age(14)), 'The chiefdoms have been abolished (1963): the mangi, the ntemi and the rest are private citizens now.', '👑'),
  L('tz.oneParty', and(inC('TZ'), span(1965, 1966), age(18)), 'The interim constitution of 1965 makes TANU the only party on the mainland.', '🏛️'),
  L('tz.arusha', and(inC('TZ'), span(1967, 1968), age(14)), 'The Arusha Declaration (February 1967): the banks and the big firms are nationalised, and ujamaa, familyhood, is the national creed.', '📜'),
  L('tz.multiparty', and(inC('TZ'), span(1992, 1993), age(18)), 'Multiparty politics is legal again (1992), on the Nyalali Commission\'s advice, though most people told the commission they wanted one party.', '🗳️'),
  L('tz.mpesa', and(inC('TZ'), span(2008, 2012), age(16)), 'M-Pesa came to Tanzania in 2008: money sent home to the village by phone, and an agent in every kiosk.', '📱'),

  // ---------------- Uganda ----------------
  L('ug.cotton', and(is('baganda', 'basoga'), span(1905, 1960), age(14)), 'Cotton: every family is expected to grow some for cash, and the ginneries, most of them owned by Indian businessmen, buy it.', '🌱'),
  L('ug.kabakaExile', and(is('baganda'), span(1953, 1955), age(8)), 'The governor deported Kabaka Mutesa II to London in 1953. Buganda is in uproar until he comes home in 1955.', '👑', 'warn'),
  L('ug.mengo', and(is('baganda'), span(1966, 1966), age(8)), 'Obote\'s army under Idi Amin stormed the Kabaka\'s palace at Mengo (May 1966); Mutesa escaped over the wall into exile.', '💥', 'bad'),
  L('ug.kingdoms', and(inC('UG'), span(1967, 1968), age(10)), 'The 1967 constitution has abolished the kingdoms: no Kabaka, no Omugabe, no Kyabazinga.', '👑'),
  L('ug.mutebi', and(is('baganda'), span(1993, 1993), age(8)), 'Ronald Mutebi was crowned Kabaka in July 1993: the kingdom is restored, as a cultural institution.', '👑', 'good'),
  L('ug.movement', and(inC('UG'), span(1987, 2005), age(18)), 'The "Movement" system: parties exist but may not campaign, and every village has its elected council, the RC (LC1 from 1995).', '🏛️'),
  L('ug.aids', and(inC('UG'), span(1988, 1996), age(15)), '"Zero grazing": the government talks openly about AIDS on the radio, in churches and in schools, and the infection rate is starting to fall.', '🎗️'),
  L('ug.camps', and(is('acholi'), span(1996, 2006), age(4)), 'The camps: the government has moved the Acholi into "protected villages" against the LRA. Children walk into town every evening to sleep in safety: the night commuters.', '🏕️', 'bad', { stress: 5 }),
  L('ug.matoOput', and(is('acholi'), span(2007, 2015), age(14)), 'Mato oput, the drinking of the bitter root: a family whose son killed in the war was reconciled with the dead man\'s clan.', '🕊️'),

  // ---------------- Senegal, francophone West Africa ----------------
  L('sn.groundnut', and(is('wolof', 'serer'), span(1890, 1980), age(14)), 'Groundnuts: the family grows them for the French trading houses, and navétanes, migrant farmhands from upcountry, come for the season.', '🥜'),
  L('sn.diagne', and(inC('SN'), span(1916, 1917), (x) => x.city === 'dakar', age(14)), 'The Blaise Diagne law (1916): the people of the Four Communes are French citizens, and their sons may be drafted like any Frenchman.', '🇫🇷'),
  L('sn.casamance', and(is('jola'), span(1983, 2014), age(10)), 'The Casamance conflict: since the march of December 1982 the MFDC has fought for independence, and some bush roads are mined.', '⚠️', 'warn'),
  L('cfa.1994', and((x) => ['SN', 'CI', 'ML', 'BF', 'NE', 'TG', 'BJ', 'GW', 'CM', 'GA', 'CG', 'TD', 'CF', 'GQ'].includes(x.c), span(1994, 1994), age(16)), '12 January 1994: the CFA franc has been devalued by half overnight. Imported rice, the staple, costs twice as much.', '📉', 'bad', { stress: 3 }),
  L('tg.nanaBenz', and(inC('TG'), span(1965, 1990), (x) => x.f, age(16)), 'The Nana Benz of Lomé\'s Grand Marché, the cloth queens who buy Dutch wax print by the container, drive their Mercedes past your stall.', '🚘'),

  // ---------------- Southern and Central Africa ----------------
  L('zw.chimurenga', and(is('shona', 'ndebele'), span(1896, 1898), age(8)), 'The Ndebele and then the Shona have risen against the Company (1896). The spirit medium Nehanda is among the leaders; she was hanged in 1898.', '⚔️', 'bad'),
  L('zw.landApportionment', and(inC('ZW'), span(1930, 1934), age(14)), 'The Land Apportionment Act (1930) gives half the land to the settlers, and the reserves to everyone else.', '📜', 'bad'),
  L('zw.gukurahundi', and(is('ndebele'), span(1983, 1987), age(8)), 'Gukurahundi: the Fifth Brigade is in Matabeleland. Villages are beaten and burned, and thousands of civilians have been killed.', '🕯️', 'bad', { stress: 8 }),
  L('zw.diaspora', and(inC('ZW'), span(2003, 2015), age(20)), 'Half your relatives are in South Africa or Britain now, and the money they send keeps the household fed.', '✈️'),
  L('zm.copperbelt', and(is('bemba'), span(1935, 1935), age(14)), 'The Copperbelt strike of 1935, against a rise in the tax: at Roan Antelope the police fired on the crowd and six were killed.', '⛏️', 'bad'),
  L('zm.oneParty', and(inC('ZM'), span(1972, 1973), age(18)), 'One-party participatory democracy (1972): UNIP is the only party.', '🏛️'),
  L('mw.lifePresident', and(inC('MW'), span(1971, 1992), age(16)), 'Banda is Life President (1971). The Young Pioneers check party cards on the buses, and women may not wear trousers.', '🏛️', 'warn'),
  L('mw.referendum', and(inC('MW'), span(1993, 1993), age(18)), 'The referendum of June 1993: Malawians voted to end the one-party state.', '🗳️', 'good'),
  L('cd.kimbangu', and(is('kongo'), span(1921, 1922), age(10)), 'The prophet Simon Kimbangu healed the sick at Nkamba and drew crowds. The Belgians arrested him (September 1921), and he will die in prison thirty years later.', '⛪'),
  L('cd.katanga', and(is('luba'), span(1960, 1963), age(10)), 'Katanga has seceded under Tshombe (July 1960), with Union Minière\'s money and Belgian officers.', '⚠️', 'warn'),
  L('cd.zaire', and(inC('CD'), span(1971, 1974), age(10)), 'Authenticité: the country is Zaire now (1971). Christian names are dropped, and men wear the abacost instead of a suit and tie.', '👔'),
  L('bw.seretse', and(is('tswana'), inC('BW'), span(1950, 1956), age(12)), 'Seretse Khama, heir to the Bangwato, married an Englishwoman, and Britain has exiled him (1951) to please South Africa.', '💍'),
  L('bw.kgotla', and(is('tswana'), age(18)), 'The kgotla met under the big tree: any man could speak before the chief, and the chief decided only when everyone had.', '🌳'),
  L('sz.decree', and(inC('SZ'), span(1973, 1974), age(18)), 'King Sobhuza\'s decree of April 1973 has suspended the constitution and banned political parties.', '👑'),

  // ---------------- Market women ----------------
  L('mkt.trader', and((x) => WEST.includes(x.c), (x) => x.f, age(18, 70)), (x, rng) => `You trade in the market as your mother did: ${rng.pick(WEST_GOODS)}. Your place is yours by right, and you give credit only to women you trust.`, '🧺'),
  L('mkt.iyaloja', and(is('yoruba'), (x) => x.f, age(20)), 'The Iyaloja, head of the market women, settled a quarrel over stall space. Her word holds in the market as the oba\'s does in the town.', '👑'),
  L('mkt.pelewura', and(inC('NG'), (x) => x.city === 'lagos', span(1940, 1948), (x) => x.f, age(16)), 'Madam Alimotu Pelewura and the Lagos Market Women\'s Association have marched against the income tax on women and the wartime price controls.', '✊'),
  L('mkt.abeokuta', and(is('yoruba'), span(1947, 1949), (x) => x.f, age(16)), 'In Abeokuta, Funmilayo Ransome-Kuti\'s women\'s union has besieged the Alake\'s palace over the tax on women; in January 1949 he gave up his throne and left.', '✊'),
  L('mkt.mamaMboga', and(inC('KE'), span(1970, 2030), (x) => x.f && !x.rural, age(20, 70)), 'Mama mboga: you sell sukuma wiki and tomatoes from a table at the roadside, and the council askari want their fee.', '🥬'),
  L('mkt.maendeleo', and(inC('KE'), span(1952, 1962), (x) => x.f, age(18)), 'The Maendeleo ya Wanawake club meets at the chief\'s camp: hygiene, knitting and cookery, and, in these years, a careful eye on whose husband is in the forest.', '🧶'),
  L('mkt.womensGroup', and(inC('KE', 'TZ', 'UG'), span(1975, 2030), (x) => x.f, age(25)), 'Your women\'s group: twenty members, a contribution every month, a goat project, and a plan for a water tank at every house.', '👭'),

  // ---------------- Everywhere south of the Sahara ----------------
  L('gen.water', and((x) => x.rural, span(1850, 2010), age(6, 13)), (x) => `Before school you walk to the ${x.y < 1960 ? 'river' : 'borehole'} with a container on your head, and again after.`, '💧'),
  L('gen.radio', and(span(1956, 1985), age(10)), 'A transistor radio in the compound: the news in your own language, football commentary, and the latest highlife, rumba and mbaqanga.', '📻'),
  L('gen.flash', and(span(2003, 2012), age(14)), 'Your first mobile phone, bought second-hand. You "flash" people, ringing once and hanging up, so that they will call you back.', '📱'),
  L('gen.schoolFees', and(span(1960, 2030), (x) => x.kids, age(25, 55)), 'School fees time again: a bag of maize sold, a goat, a loan from your brother-in-law.', '🎒'),
  L('gen.homeArea', and(span(1950, 2030), (x) => !x.rural, age(25)), 'A funeral contribution again: everyone from your home area working in town gave toward the coffin and the bus to take the body home.', '🚌'),
  L('gen.remit', and(span(1990, 2030), age(25)), (x) => `Your brother abroad sends money home for school fees, a roof, a burial${x.y >= 2015 ? ', by phone now, where it once went by Western Union' : ', through the Western Union counter at the bank'}.`, '💸'),
  L('gen.sap', and((x) => !['NG', 'GH', 'KE', 'ZA', 'BW'].includes(x.c), span(1985, 1996), age(18)), 'Structural adjustment: under the IMF\'s programme the government has frozen hiring and charges fees at the clinics and schools. A cousin in the civil service has been "retrenched".', '📉', 'warn'),
  L('gen.oneParty', and((x) => x.y >= (ONE_PARTY[x.c]?.[0] ?? 9999) && x.y <= ONE_PARTY[x.c][1], age(18)), 'The party is the only party: your membership card is checked at the office, and the party\'s cloth with the president\'s face is worn on his birthday.', '🏛️'),
];
