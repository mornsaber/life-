/**
 * What the work was like, by era and country: lines, engines, buses and pipes; the plantation; the
 * market, the bench and the oven; the healer, the midwife, the street; the community college.
 * Format as in ./office.js.
 */
import { WEST_AFRICA, EAST_AFRICA, SOUTH_AFRICA, SOUTH_ASIA, LATAM, AFRICA } from './where.js';

const ANY = null;
const AIDS_BELT = ['KE', 'UG', 'TZ', 'ZA', 'ZW', 'MW', 'ZM', 'BW', 'LS', 'SZ', 'MZ', 'NA'];

export const HANDS_DAYS = {
  lineworker: {
    lines: [
      [1880, 1950, ANY, 'You climb with spurs and a leather belt; there is no bucket truck, and the pole is slick with creosote.', '🪵', { fitness: 1 }],
      [1890, 1935, ANY, 'Every old hand on the crew has a story about a man burned on the wires. Most of them have two.', '⚡'],
      [1936, 1956, ['US'], 'The rural electrification lines are going across the farm country; a family cried when their first bulb came on.', '💡', { happiness: 3 }],
      [1960, 9999, ANY, 'The bucket truck lifts you to the wire; the old hands still climb where the truck can\'t reach.', '🚚'],
      [1880, 9999, ANY, 'An ice storm: sixteen-hour shifts for nine days, sleeping in a church hall in between.', '🧊', { stress: 3 }],
      [1970, 9999, ['US', 'CA'], 'Mutual aid: your crew drives six hundred miles in convoy to rebuild the lines after a hurricane.', '🌀'],
      [1900, 9999, ANY, 'Test it dead, ground it, test again. The one time you skip it is the time it kills you.', '🧤'],
      [1900, 9999, ANY, 'A squirrel took out a transformer and half the town. You found it, black, at the foot of the pole.', '🐿️'],
    ],
    ask: {
      from: 1920, title: 'Christmas Eve Call-Out', text: 'A storm has taken down a feeder line on Christmas Eve. The foreman is asking for volunteers.',
      options: [
        { id: 'go', label: '🧥 Go out', text: 'Lights back on by midnight across three villages. Double time, and cold turkey on Boxing Day.', money: 900, perf: 3, coworkers: 3, stats: { happiness: -1 } },
        { id: 'lead', label: '🦺 Go, and take the new apprentice', text: 'He learned more in that night than in a month of classes.', perf: 4, coworkers: 4, stats: { stress: 2 } },
        { id: 'pass', label: '🎄 Stay home with the family', text: 'Someone else went. You were home for Christmas.', stats: { happiness: 3 } },
      ],
    },
  },

  automotive: {
    lines: [
      [1908, 1928, ['US', 'CA'], 'A Model T comes in on the back of a farm cart. You fix it with wire and a hammer, and the farmer pays in eggs as well.', '🚗'],
      [1910, 1960, ANY, 'No lift, just a pit: you lie on a board under the car with a lamp on a cable.', '🔦'],
      [1950, 1980, ANY, 'Points, plugs and condenser: you can do a tune-up in twenty minutes with your eyes shut.', '🔧'],
      [1960, 9999, ['GB'], 'MOT test day: the checklist, the brake tester, and a customer who swears it was fine last year.', '📋'],
      [1975, 1990, ['US'], 'Customers ask you to knock the catalytic converter out for more power. It\'s illegal, and you lose the ones you say no to.', '🚫'],
      [1985, 2000, ANY, 'The first computer diagnostic box arrives. The old-timers swear at it.', '💻'],
      [1996, 9999, ['US'], 'Every car now has a plug under the dashboard that tells you what\'s wrong, some of the time.', '🔌'],
      [1995, 9999, ANY, 'Flat-rate pay: the book says a water pump is 2.3 hours. If a bolt snaps, that\'s your problem.', '⏱️', { stress: 2 }],
      [2012, 9999, ANY, 'An electric car came in for tyres. You looked at the orange high-voltage cables and left them well alone.', '🔋'],
      [1910, 9999, ANY, 'A customer brings in a car "making a noise". It won\'t make the noise for you.', '🔊'],
    ],
    ask: {
      from: 1960, title: 'The Upsell Sheet', text: 'The service writer wants every car this month "recommended" for a fluid flush. Most don\'t need one.',
      options: [
        { id: 'honest', label: '🧰 Only recommend what the car needs', text: 'Your numbers were low. Your regulars ask for you by name.', perf: -1, boss: -2, stats: { happiness: 2 } },
        { id: 'flush', label: '💵 Recommend it on everything', text: 'A good month for your commission.', money: 800, perf: 2, risky: { chance: 0.15, text: 'A local TV consumer programme sent in a car that needed nothing. Your recommendation was on camera.', perf: -8, boss: -4 } },
        { id: 'skip', label: '📝 Note the mileage and let the writer decide', text: 'You wrote down what you saw and left the selling to the front desk.', perf: 0 },
      ],
    },
  },

  transit: {
    lines: [
      [1850, 1905, ANY, 'Horsecar driver: the horses are changed every few hours, and the company owns more horses than cars.', '🐎'],
      [1890, 1955, ANY, 'On the tram there are two of you: the motorman up front and the conductor taking fares and ringing the bell.', '🚋'],
      [1945, 1975, ['US'], 'The streetcar lines are torn up one by one; you are retrained on diesel buses.', '🚌'],
      [1950, 1990, ['GB'], 'Your conductor rings the bell twice to go. One-person buses are coming, and the union is fighting them.', '🔔'],
      [1990, 9999, ['US'], 'The wheelchair lift, the kneeling bus and calling out every stop: the new law is in your daily checklist.', '♿'],
      [1900, 9999, ANY, 'Split shift: four hours in the morning rush, four in the evening, and a long dull middle of the day.', '⏳'],
      [1920, 9999, ANY, 'A passenger had a seizure on the early run. You pulled over, called it in and held his head until the ambulance came.', '🚑'],
      [2005, 9999, ANY, 'Assaults on drivers are up; the new buses have a screen around your seat.', '🛡️'],
      [2015, 9999, ANY, 'The app tells riders you\'re four minutes late, and then they tell you.', '📱'],
    ],
    ask: {
      from: 1920, title: 'Short of the Fare', text: 'A man with a child gets on in the rain and is short of the fare by a few coins.',
      options: [
        { id: 'wave', label: '👋 Wave them on', text: 'They sat at the back, dripping. The child waved when they got off.', stats: { happiness: 2 } },
        { id: 'enforce', label: '🎫 Tell them the rules', text: 'They got off. You watched them in the mirror, at the stop, in the rain.', perf: 1, stats: { happiness: -3 } },
        { id: 'shrug', label: '🪙 Put in the coins yourself', text: 'Pocket change. You don\'t tell anyone.', stats: { happiness: 3 } },
      ],
    },
  },

  schoolBus: {
    lines: [
      [1920, 1950, ANY, 'Your route is dirt roads; the bus is a truck chassis with benches, and you wait at the end of farm lanes in the mud.', '🚜'],
      [1939, 1955, ['US', 'CA'], 'All the buses are the same shade of yellow now, agreed at a national conference, so drivers can see you coming.', '🟨'],
      [1971, 1990, ['US'], 'Busing to desegregate the schools: your route crosses town now, and some mornings there are protesters at the gate.', '🪧', { stress: 3 }],
      [1950, 9999, ANY, 'Pre-trip inspection at a quarter to six: lights, tyres, the emergency door, and the heater that never works.', '🔦'],
      [1990, 9999, ANY, 'A child was found asleep on the back seat at the depot, on another driver\'s bus. Since then you walk yours to the back every time.', '🚸'],
      [1950, 9999, ANY, 'A snow day called at five in the morning. You\'re already at the depot.', '❄️'],
      [1992, 9999, ['US'], 'A commercial licence, random drug tests and a medical every two years, to drive forty children to school.', '🪪'],
      [1950, 9999, ANY, 'A fight on the back seats. You pull over, put the hazards on and wait until it stops.', '🛑'],
      [1950, 9999, ANY, 'The last stop is a boy whose parents are never home. You wait until he\'s inside.', '🏠'],
    ],
    ask: {
      from: 1960, title: 'On the Back Seat', text: 'For a week you\'ve watched two older children pick on a small boy at the back of the bus.',
      options: [
        { id: 'report', label: '📝 Report it to the school', text: 'The school called the parents in. It stopped.', perf: 2 },
        { id: 'seat', label: '🪑 Move the boy up behind you', text: 'He sits behind you now and tells you about his dog every morning.', stats: { happiness: 2 } },
        { id: 'wait', label: '👀 Keep a closer eye on it', text: 'You watched in the mirror. They noticed you watching, and it eased off.', perf: 0 },
      ],
    },
  },

  airTrafficControl: {
    lines: [
      [1935, 1950, ANY, 'You track flights by pushing small markers across a table map, updated by telephone from the pilots\' position reports.', '🗺️'],
      [1950, 1980, ANY, 'A round radar scope, a grease pencil and flight strips in plastic holders.', '📡'],
      [1981, 1982, ['US'], 'Most controllers walked out with their union in August; the President fired more than eleven thousand of them. You are still at the scope, working six-day weeks.', '📜', { stress: 5 }],
      [1982, 1990, ['US'], 'The facility has been short-staffed since the strike; overtime is mandatory and nobody takes leave.', '⏰', { stress: 2 }],
      [1972, 9999, ['US'], 'The mandatory retirement age for controllers is fifty-six; the old hands count the years.', '🗓️'],
      [2013, 2014, ['US'], 'Budget cuts furloughed controllers for a week in April; flights backed up across the country until Congress fixed it.', '🏛️'],
      [2019, 2020, ['US'], 'The government shutdown: you worked five weeks without a paycheck.', '💸', { stress: 4 }],
      [1950, 9999, ANY, 'A line of thunderstorms closes half the sky, and you vector forty aircraft round it.', '⛈️', { stress: 2 }],
      [1950, 9999, ANY, 'You caught a pilot reading back the wrong altitude and corrected him before it mattered.', '🎧'],
      [1960, 9999, ANY, 'Two hours on position, then a break: the rule exists because the job eats concentration.', '☕'],
    ],
    ask: {
      from: 1960, title: 'A Tired Colleague', text: 'On the midnight shift, your colleague on the next position is nodding off between calls.',
      options: [
        { id: 'quiet', label: '☕ Wake him with a coffee and say nothing', text: 'He sat up, drank it, and thanked you at the end of the shift.', coworkers: 3 },
        { id: 'relieve', label: '🔁 Ask the supervisor to relieve him', text: 'The supervisor sent him on a break. He was embarrassed, and awake.', perf: 2 },
        { id: 'report', label: '📝 File a fatigue report', text: 'Your report went into the system. The schedule changed the next month.', perf: 2, coworkers: -2 },
      ],
    },
  },

  waterUtility: {
    lines: [
      [1850, 1910, ANY, 'Typhoid in the city again; the works is laying new sand beds to filter the river water.', '🦠'],
      [1908, 1930, ANY, 'The works has started dosing the water with chlorine. Typhoid deaths in the city fell within a year.', '🧪'],
      [1950, 1970, ['US'], 'The council votes on fluoride. A man at the hearing calls it a communist plot.', '🦷'],
      [1975, 1990, ['US'], 'The new federal drinking-water standards mean a new test every month and a lab report for the state.', '🧫'],
      [1985, 9999, ANY, 'The pumps and tanks are on a screen now. You still drive out to check them.', '🖥️'],
      [1850, 9999, ANY, 'A main burst at two in the morning in January. You stood in a hole of icy water until the valve was shut.', '🥶', { health: -1 }],
      [1900, 9999, ANY, 'The bacteria tests every morning: one positive means a boil-water notice for the whole town.', '🔬'],
      [1900, 9999, ANY, 'The sewage works smell gets into your clothes. You change before you go home.', '👃'],
      [2014, 2018, ['US'], 'Flint is on the news every night; customers call asking whether their pipes are lead.', '📞'],
      [2010, 9999, ANY, 'Half your senior operators retire within five years, and what they know goes with them.', '👴'],
    ],
    ask: {
      from: 1920, title: 'The Borderline Sample', text: 'One sample from the far end of the network came back just over the limit. It could be a dirty bottle.',
      options: [
        { id: 'notice', label: '📢 Issue a boil-water notice now', text: 'The notice went out. The resample was clean; the town grumbled, and was safe.', perf: 2, boss: -1 },
        { id: 'wait', label: '🔁 Resample today, notice if it\'s positive', text: 'The resample was clean. You reported both to the regulator.', perf: 2 },
        { id: 'bury', label: '🗑️ Leave it out of the report', text: 'Nobody noticed.', tone: 'danger', risky: { chance: 0.3, text: 'An audit found the missing result. A fine for the utility, and a disciplinary for you.', perf: -12, boss: -8 } },
      ],
    },
  },

  hvac: {
    lines: [
      [1900, 1955, ANY, 'Coal boilers and furnaces: half your work is converting houses from coal to oil.', '⚫'],
      [1950, 1975, ['US'], 'Window units and the first central air in the new suburbs: you can\'t keep up with the orders.', '❄️'],
      [1993, 9999, ['US'], 'You sat the federal refrigerant-handling certificate; venting it is now a fine.', '📜'],
      [1994, 1999, ANY, 'The old refrigerant is out of production; the last cans cost a fortune, and every old system needs converting.', '🧴'],
      [2010, 2021, ['US'], 'The old R-22 is being phased out; a recharge costs more every summer.', '💸'],
      [2018, 9999, ANY, 'The new installs are nearly all heat pumps now.', '♨️'],
      [1950, 9999, ANY, 'Heatwave: thirty calls a day, and every customer has a baby or a grandmother.', '🥵', { stress: 3 }],
      [1950, 9999, ANY, 'A crawlspace in August: spiders, insulation and a drain line full of sludge.', '🕷️'],
      [1900, 9999, ANY, 'A cold snap: you are the most popular person in the street.', '🥶'],
    ],
    ask: {
      from: 1960, title: 'Repair or Replace?', text: 'An old couple\'s twenty-year-old system has failed. A repair would do two more years; a new one would do twenty, at ten times the price.',
      options: [
        { id: 'repair', label: '🔧 Recommend the repair', text: 'They were grateful. They called you two years later for the new one.', perf: 1, stats: { happiness: 2 } },
        { id: 'sell', label: '💵 Sell them the new system', text: 'A big ticket and a bonus.', money: 700, perf: 3 },
        { id: 'pass', label: '📋 Give both quotes and let them decide', text: 'They took the repair, and sent their neighbours to you.', perf: 2 },
      ],
    },
  },

  logistics: {
    lines: [
      [1900, 1955, ANY, 'Everything is handled by hand: sacks on your shoulder and crates on a hand truck, all day.', '📦', { fitness: 1 }],
      [1950, 1985, ANY, 'Pallets and forklifts have changed the warehouse; three men do the work twenty did.', '🏗️'],
      [1975, 2000, ANY, 'Barcodes: everything you pick goes past a scanner, and the computer knows where it should have been.', '🏷️'],
      [2000, 9999, ANY, 'A scanner gun on your wrist tells you where to walk next and how many seconds you\'re behind.', '⌚', { stress: 2 }],
      [2012, 9999, ANY, 'Robots bring the shelves to you now. The floor is quieter and your feet hurt less.', '🤖'],
      [2020, 2022, ANY, 'The pandemic: the whole country shops online and you work six days a week in a mask.', '😷'],
      [1950, 9999, ANY, 'A pallet fell off a top rack two aisles over. Nobody was under it this time.', '⚠️'],
    ],
  },

  hawaiiSugar: {
    lines: [
      [1850, 1900, ANY, 'Your contract binds you for years under the masters and servants law; leave early and the law brings you back.', '📜', { happiness: -2 }],
      [1850, 1946, ANY, 'The luna rides the rows on horseback; he calls you by your bango number, the brass tag on your chest, not your name.', '🐎', { happiness: -1 }],
      [1909, 1910, ANY, 'The Japanese workers are on strike for the same pay as the Portuguese; the planters bring in strikebreakers.', '✊'],
      [1920, 1921, ANY, 'Filipino and Japanese workers strike together on Oʻahu; the planters evict the strikers from the camps in the middle of an epidemic.', '✊'],
      [1946, 1947, ANY, 'The ILWU\'s sugar strike: every plantation out for months, every race together, and you win.', '🏆', { happiness: 5 }],
      [1850, 2016, ANY, 'Hāpai kō: carrying bundles of cut cane up a plank into the rail car, all day in the sun.', '🎋', { fitness: 1 }],
      [1850, 1946, ANY, 'Payday at the plantation store, where half of it is already owed.', '🏪'],
      [1880, 1970, ANY, 'Camp life: the Japanese camp, the Filipino camp, the Portuguese camp; pidgin is how you all talk to each other.', '🏘️'],
      [1960, 2016, ANY, 'Mechanical harvesters now: fewer hands each year, and the old camps emptying.', '🚜'],
      [2009, 2017, ANY, 'The mills have closed one by one; the last one left on Maui is coming to the end.', '🏭', { happiness: -2 }],
    ],
    ask: {
      from: 1937, until: 1947, title: 'The Organiser in Camp', text: 'A union organiser is in camp after dark, signing people up. The luna has said anyone who joins is out.',
      options: [
        { id: 'sign', label: '✍️ Sign the card', text: 'You signed. You didn\'t tell your wife until the strike came.', coworkers: 5, boss: -4, stats: { stress: 2 } },
        { id: 'help', label: '🏘️ Sign, and take him round your camp', text: 'Half your camp signed that week.', coworkers: 8, boss: -8, risky: { chance: 0.2, text: 'The luna heard. You were moved to the worst field for a season.', perf: -4 } },
        { id: 'wait', label: '🤫 Wait and see', text: 'You kept your head down. When the strike came, you walked out with everyone.', perf: 0 },
      ],
    },
  },

  marketTrading: {
    lines: [
      [1850, 9999, ANY, 'Up at four to buy from the wholesalers before the good stock goes.', '🌅'],
      [1850, 9999, ANY, 'Rain on market day: you sold a quarter of what you hoped, and the fish won\'t keep.', '🌧️', { happiness: -1 }],
      [1850, 9999, WEST_AFRICA, 'The queen of your line sets the price for the day; nobody undercuts her twice.', '👑'],
      [1850, 9999, WEST_AFRICA, 'The susu collector comes round the stalls every day for your coins, and at the month\'s end gives you back a lump sum, less his day.', '🪙'],
      [1850, 1950, ['GB'], 'Your barrow on the kerb: costermongers shout, the police move you on, and you come back when they\'ve gone.', '🛒'],
      [1850, 9999, SOUTH_ASIA, 'The man from the municipality comes round on the first of the month for his "fee". It isn\'t on any receipt.', '🧾'],
      [1979, 1990, ['CN'], 'The free markets are open again: you sell vegetables from your own plot, at your own price.', '🥬', { happiness: 3 }],
      [2007, 9999, ['KE', 'TZ', 'UG', 'RW'], 'Customers pay you by phone money now; there are fewer coins in the tin every year.', '📱'],
      [1980, 9999, [...AFRICA, ...SOUTH_ASIA, ...LATAM], 'The council cleared the hawkers off the main road again. You were back the next week.', '🚧', { stress: 2 }],
    ],
    ask: {
      title: 'The Inspector\'s Fee', text: 'A market official says your pitch "isn\'t on the register" unless he gets something extra this month.',
      options: [
        { id: 'pay', label: '🪙 Pay him', text: 'You paid. Your pitch stayed where it was.', money: -40 },
        { id: 'refuse', label: '🙅 Refuse, with the other traders beside you', text: 'The traders on your row stood with you. He went away and didn\'t come back.', coworkers: 4, risky: { chance: 0.3, text: 'He came back with a council lorry and took your stock.', money: -120, stats: { stress: 4 } } },
        { id: 'pass', label: '🧺 Move to another corner for a while', text: 'You moved for a few weeks. He forgot about you.', perf: -1 },
      ],
    },
  },

  traditionalHealing: {
    lines: [
      [1850, 9999, ANY, 'A mother brings a feverish child. You give an infusion and tell her to go to the clinic if he isn\'t better by morning.', '🌿'],
      [1850, 9999, ANY, 'You walk into the hills at dawn for the roots. They are scarcer every year.', '⛰️', { fitness: 1 }],
      [1900, 1960, [...EAST_AFRICA, ...SOUTH_AFRICA, ...WEST_AFRICA], 'The colonial witchcraft ordinance makes divining a crime; you see your patients after dark.', '🌙', { stress: 2 }],
      [1990, 2012, AIDS_BELT, 'Many of your patients are thin young men and women with the same cough. You send them to the clinic, and some go.', '🕯️', { happiness: -3 }],
      [2004, 9999, ['ZA'], 'The new law on traditional health practitioners asks healers to register; you fill in a form in three languages.', '📝'],
      [1970, 9999, ['IN', 'PK', 'BD'], 'The government recognises the old systems now; a diploma hangs beside your teacher\'s books.', '📜'],
      [1968, 1982, ['CN'], 'The commune sent you to train as a barefoot doctor: needles, herbs and a few weeks of Western medicine.', '👣'],
      [1850, 9999, LATAM, 'A limpia with an egg and a branch of rue for a woman who says a neighbour has given her the evil eye.', '🥚'],
      [1850, 9999, ANY, 'A rival healer promises cures you know he can\'t deliver, and charges three times what you do.', '😠'],
    ],
    ask: {
      title: 'Beyond Your Herbs', text: 'A family brings an old man who is very sick. They don\'t trust the hospital, and say you are their last hope.',
      options: [
        { id: 'take', label: '🏥 Take him to the hospital yourself', text: 'You went with them. The doctors listened because you were there. He came home.', perf: 3, stats: { happiness: 3 } },
        { id: 'treat', label: '🌿 Treat him yourself', text: 'You did what you could.', risky: { chance: 0.5, text: 'He died in the night. The family did not blame you; you blamed yourself.', stats: { happiness: -6, stress: 4 } } },
        { id: 'pass', label: '🍵 Ease the fever and urge the hospital', text: 'You eased him and told them plainly to go. They went the next day.', perf: 1 },
      ],
    },
  },

  midwifery: {
    lines: [
      [1850, 1930, ANY, 'A husband at the door at night with a lantern. You take your bag and your own clean linen.', '🏮'],
      [1902, 1940, ['GB'], 'You\'re on the roll under the Midwives Act; the inspector checks your bag, your register and your fingernails.', '📋'],
      [1948, 1975, ['GB'], 'Your district rounds are by bicycle, and now the care is free on the National Health Service.', '🚲', { fitness: 1 }],
      [1910, 1940, ['US'], 'The doctors\' campaign against "the midwife problem": the state wants you licensed, or gone.', '⚖️', { stress: 2 }],
      [1850, 9999, SOUTH_ASIA, 'The family calls you, the dai; the government health worker arrives after it\'s all over.', '🤱'],
      [1960, 9999, ANY, 'Most women give birth in hospital now; you see them at home afterwards.', '🏥'],
      [1850, 9999, ANY, 'A breech birth. You\'ve done it before; you do it again, slowly, hands off until you must.', '👶', { stress: 3 }],
      [1850, 9999, ANY, 'A haemorrhage: you rub, you press, you send for help. She lives.', '🩸', { stress: 3 }],
      [1850, 1920, ANY, 'A wet-nursing place in a doctor\'s house: good food, and your own baby at your mother\'s.', '🍼', { happiness: -2 }],
    ],
    ask: {
      from: 1900, title: 'A Slow Labour', text: 'A first labour has gone on all night. The mother is tiring; the hospital is an hour away.',
      options: [
        { id: 'transfer', label: '🚑 Transfer her now', text: 'She went in. A healthy girl by morning, with a little help.', perf: 3 },
        { id: 'wait', label: '⏳ Give her another hour', text: 'Another hour, a change of position, and the baby came.', perf: 2, risky: { chance: 0.2, text: 'The baby\'s heartbeat dropped. A frightening transfer; both lived.', stats: { stress: 6 } } },
        { id: 'doctor', label: '📞 Send for the doctor to come to you', text: 'The doctor came with forceps. It was done at home.', perf: 1 },
      ],
    },
  },

  sexWork: {
    lines: [
      [1866, 1886, ['GB'], 'In garrison and port towns, the police can name any woman under the Contagious Diseases Acts and send her for a forced examination.', '🚔', { stress: 3 }],
      [1917, 1920, ['US'], 'The red-light districts are being shut down across the country "for the war effort". The work moves into back rooms.', '🚫'],
      [1985, 2000, ANY, 'Outreach workers hand out condoms and leaflets on the street. You take both.', '🎗️'],
      [1999, 9999, (st, y, c) => (c === 'SE' && y >= 1999) || (['NO', 'IS'].includes(c) && y >= 2009) || (c === 'FR' && y >= 2016) || (c === 'IE' && y >= 2017), 'Buying sex is a crime here now, selling it isn\'t. Your clients are nervous and want to meet in darker places.', '⚖️'],
      [2003, 9999, ['NZ'], 'The work was decriminalised: you can call the police about a bad client now, and some women do.', '📞'],
      [2005, 9999, ANY, 'Clients find you online now. The street is quieter, and more dangerous for the women still on it.', '💻'],
      [1850, 9999, ANY, 'A girl new to the street. You show her where to stand, and which cars not to get into.', '🤝'],
      [1850, 9999, ANY, 'Somebody stole a night\'s earnings from your room.', '💸', { happiness: -3 }],
      [1850, 9999, ANY, 'You put money aside every week, in a tin nobody knows about.', '🫙'],
    ],
    ask: {
      title: 'A Man the Others Warned About', text: 'A man the other women warned you about wants to book you for the night, and he\'s offering double.',
      options: [
        { id: 'decline', label: '🙅 Turn him down', text: 'You turned him away. He swore at you and left.', stats: { stress: -1 } },
        { id: 'friend', label: '👯 Take it, with a friend knowing where you are', text: 'Your friend called at midnight as agreed. He was rough, and paid.', money: 300, stats: { stress: 4 } },
        { id: 'warn', label: '📣 Turn him down and pass his description round', text: 'Every woman on your street knew him by the next night.', coworkers: 5 },
      ],
    },
  },

  shoemaking: {
    lines: [
      [1850, 1880, ANY, 'Saint Monday: like every shoemaker in your street, you don\'t work Mondays, and work through Friday night to catch up.', '🍺', { happiness: 2 }],
      [1860, 1900, ANY, 'The factory across town has sewing machines for soles; a pair that takes you a day takes them an hour.', '🏭', { stress: 2 }],
      [1914, 1919, ANY, 'The army orders boots by the hundred thousand; the workshop runs day and night.', '🥾'],
      [1940, 1946, ANY, 'Leather is rationed; you resole the same shoes for the third time, with whatever you can get.', '🪡'],
      [1950, 9999, ANY, 'Repairs are most of the trade now: heels, soles and cutting keys.', '🔑'],
      [1850, 9999, ANY, 'You fit a pair for a farmer whose right foot is an inch longer than his left. He says they are the first boots that never hurt.', '👢', { happiness: 2 }],
      [1850, 9999, ANY, 'Waxed thread, a bent back and a mouthful of tacks: the bench has shaped you as much as you shape the leather.', '🪑', { health: -1 }],
      [1850, 9999, ANY, 'The price of leather has doubled since the spring.', '📈'],
    ],
    ask: {
      title: 'The Rush Order', text: 'A wedding party wants six pairs in a week. It means nights at the bench and putting off your regulars.',
      options: [
        { id: 'take', label: '🕯️ Take it and work nights', text: 'Six pairs, on time, and a pair of sore eyes.', money: 400, stats: { stress: 4 } },
        { id: 'partner', label: '🤝 Take it with the shoemaker down the street', text: 'You split it with a rival. Both of you were paid, and he owes you a favour.', money: 200, coworkers: 3 },
        { id: 'decline', label: '🙅 Decline it', text: 'Your regulars got their repairs on time.', perf: 0 },
      ],
    },
  },

  baking: {
    lines: [
      [1850, 1900, ANY, 'You start at two in the morning in a cellar bakehouse, in heat and flour dust, and sleep on the sacks in the afternoon.', '🌙', { health: -1 }],
      [1942, 1957, ['GB'], 'The National Loaf: grey, wholesome and by law the only loaf you may bake.', '🍞'],
      [1939, 1950, ANY, 'Meat is rationed; the queue outside the shop starts before you open the shutters.', '🥩'],
      [1996, 1998, ['GB'], 'Mad cow disease: beef sales have collapsed, and every customer asks where each joint came from.', '🐄', { stress: 3 }],
      [1965, 9999, ANY, 'The supermarket sells sliced bread cheaper than you can make it.', '🛒'],
      [2010, 9999, ANY, 'Sourdough is back: young people queue on Saturdays for a loaf your grandfather would have called stale.', '🥖', { happiness: 2 }],
      [1850, 9999, ANY, 'Christmas orders: three nights without sleep, and a shop that smells of heaven.', '🎄', { stress: 3 }],
      [1850, 9999, ANY, 'A burnt batch. You start again before the first customers come.', '🔥'],
    ],
    ask: {
      title: 'Yesterday\'s Stock', text: 'A tray of yesterday\'s bread and pies is left over, and the owner says to sell it as fresh.',
      options: [
        { id: 'give', label: '🤲 Give it to the shelter instead', text: 'The shelter was grateful. The owner wasn\'t.', boss: -3, stats: { happiness: 3 } },
        { id: 'sell', label: '💰 Sell it as fresh', text: 'It sold.', boss: 2, risky: { chance: 0.2, text: 'A regular noticed. She told the whole street.', perf: -4 } },
        { id: 'pass', label: '🏷️ Mark it down as day-old', text: 'Day-old at half price. It went by ten.', perf: 1 },
      ],
    },
  },

  communityCollege: {
    lines: [
      [1946, 1956, ['US'], 'Your classroom is full of veterans on the GI Bill, older than you and in a hurry.', '🎖️'],
      [1960, 1975, ['US'], 'A new community college opens somewhere nearly every week; yours is in temporary buildings beside a parking lot.', '🏫'],
      [1985, 9999, ['US'], 'You teach on adjunct contracts at three campuses and eat your lunch in the car between them.', '🚗', { stress: 2 }],
      [2009, 2012, ['US'], 'The recession: enrolment has doubled, and every section has a waiting list.', '📈'],
      [2020, 2022, ['US'], 'Every class is a video call. Half the cameras are off, and one student logs on from his shift at the warehouse.', '💻'],
      [1960, 9999, ['US'], 'Your eight o\'clock class: a nurse off night shift, a veteran, and a seventeen-year-old taking credits early.', '🍎'],
      [1970, 9999, ['US'], 'A student tells you she\'s sleeping in her car. You walk her to the food pantry.', '🥫', { happiness: -1 }],
      [1970, 9999, ['US'], 'The accreditation self-study: a year of meetings, and a binder nobody reads.', '📘'],
    ],
    ask: {
      from: 1960, title: 'The Grade Appeal', text: 'A student who missed half the term asks you to change her F. Her financial aid depends on it.',
      options: [
        { id: 'hold', label: '📕 Keep the grade', text: 'You kept it. She was furious; the dean backed you.', perf: 1 },
        { id: 'incomplete', label: '📝 Offer an incomplete, with a plan', text: 'She finished the work over the summer and passed. She emailed you at graduation.', perf: 2, stats: { happiness: 3 } },
        { id: 'pass', label: '📨 Send her to the appeals process', text: 'The committee heard it. It took a term, and the grade stood.', perf: 0 },
      ],
    },
  },
};

