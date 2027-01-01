/**
 * What the work was like, by era and country: police, sheriffs, dispatch, guards and contractors.
 * Format as in ./office.js.
 */
import { EU, SOUTH_AFRICA } from './where.js';

const ANY = null;

export const SAFETY_DAYS = {
  police: {
    lines: [
      [1829, 1885, ANY, 'You walk your beat with a lantern and a wooden rattle; the sergeant checks you at the fixed points, and you are fined for being late to one.', '🏮'],
      [1885, 1940, ANY, 'Twenty miles a night on foot, a whistle on a chain, and the sergeant waiting at the corner to sign your notebook.', '🚶', { fitness: 1 }],
      [1900, 1965, ANY, 'You ring in to the station from the police box on the corner every hour; a light on top means they want you.', '☎️'],
      [1930, 1975, ANY, 'The new radio cars: two of you in a car, and a set under the dashboard that crackles out calls across the city.', '📻'],
      [1966, 9999, ['US'], 'You read the rights off a printed card before every interview; a case was thrown out last year because someone didn\'t.', '🪪'],
      [1950, 1995, ANY, 'Reports in triplicate on a manual typewriter at the end of every shift, with carbon paper on your fingers.', '⌨️'],
      [1990, 9999, ANY, 'Community policing: you\'re told to get out of the car and know the shopkeepers on your beat by name.', '🤝'],
      [2014, 9999, ['US', 'GB', 'CA', 'AU'], 'Body cameras on every officer: every word you say at a stop is evidence now.', '📹'],
      [1880, 9999, ANY, 'A domestic call at two in the morning. The neighbours who phoned won\'t open their door.', '🚪', { stress: 2 }],
      [1900, 9999, ANY, 'Court on your day off: four hours on a bench outside, and you were never called.', '⚖️'],
    ],
    ask: {
      title: 'A Favour for a Friend', text: 'An old school friend asks you to "make a ticket go away" for his son.',
      options: [
        { id: 'decline', label: '🙅 Tell him his son will have to pay it', text: 'He was cold for a while. He got over it.', perf: 0 },
        { id: 'explain', label: '📄 Explain how to contest it properly', text: 'You walked him through the appeal. The son got it reduced, fair and square.', perf: 1, stats: { happiness: 1 } },
        { id: 'fix', label: '📞 Make a call', text: 'You made a call. The ticket vanished.', tone: 'danger', coworkers: -2, risky: { chance: 0.25, text: 'An audit of cancelled tickets found yours. A disciplinary hearing, and a stain on your record.', perf: -12, boss: -8 } },
      ],
    },
  },

  sheriff: {
    lines: [
      [1850, 1930, ['US'], 'The sheriff\'s wife cooks for the prisoners in the county jail; the meal allowance is half the jail\'s budget.', '🍲'],
      [1920, 1934, ['US'], 'Prohibition: you bust stills up in the hollows, and you know whose they are before you find them.', '🥃'],
      [1850, 9999, ['US'], 'Serving civil papers: an eviction notice on a Tuesday morning, a woman crying on the porch.', '📜', { happiness: -2 }],
      [1900, 9999, ['US'], 'A prisoner transport across the state: four hours in the car with a man who won\'t stop talking.', '🚔'],
      [1900, 9999, ['US'], 'Election year: every deputy is expected to put the sheriff\'s sign in his yard.', '🗳️'],
      [1930, 9999, ['US'], 'Out in the county, the nearest backup is forty minutes away. You learn to talk people down.', '🌾'],
      [1985, 9999, ['US'], 'Court security: eight hours at the metal detector, taking pocket knives off grandmothers.', '🔍'],
      [1970, 9999, ['US'], 'The county jail is full again. Two to a cell built for one.', '🔒', { stress: 2 }],
    ],
    ask: {
      from: 1975, title: 'The Eviction', text: 'You\'re to serve an eviction on an old woman who lives alone. She says her son is bringing the rent on Friday.',
      options: [
        { id: 'serve', label: '📜 Serve it as ordered', text: 'You served it. The landlord had his order; you had a bad night.', perf: 2, stats: { happiness: -2 } },
        { id: 'wait', label: '🗓️ Come back Friday', text: 'The son came Friday with the money. The landlord withdrew.', perf: 0, boss: -1, stats: { happiness: 2 } },
        { id: 'call', label: '☎️ Call adult protective services first', text: 'Social services found her a place and a caseworker before the order took effect.', perf: 1 },
      ],
    },
  },

  dispatch: {
    lines: [
      [1900, 1968, ['US', 'CA'], 'Calls come in on the station switchboard; you send a car by radio and stamp the time on a card.', '🗂️'],
      [1937, 9999, ['GB'], 'A 999 call: the operator puts it through and a voice says "Police, what\'s the address?" That voice is you.', '☎️'],
      [1968, 1990, ['US', 'CA'], 'The city has the new number, 911, but half the calls still come in on the old seven-digit line.', '☎️'],
      [1990, 9999, ['US', 'CA'], 'The caller\'s address comes up on your screen with the call, unless they\'re on a mobile phone.', '🖥️'],
      [2000, 9999, ANY, 'Most calls come from mobile phones now. You ask, again and again, "Where are you right now?"', '📍'],
      [2014, 9999, ['US'], 'Text messages to 911 have come to your centre: a woman hiding in a cupboard texts you her address.', '💬'],
      [2022, 9999, ['US'], 'The new 988 line takes some of the mental-health calls off your board.', '📞'],
      [1991, 9999, EU, 'The European 112 number rings through to your room now, in four languages.', '🇪🇺'],
      [1960, 9999, ANY, 'A boy calls because Mum won\'t wake up. You talk him through chest compressions until the crew arrives.', '❤️', { stress: 3 }],
      [1960, 9999, ANY, 'A silent call. You call back. Nobody answers. You send a car anyway.', '🔇'],
      [1960, 9999, ANY, 'Sixteen hours on the console, eating at the desk, because two people called in sick.', '⏰', { stress: 3 }],
    ],
    ask: {
      from: 1965, title: 'After the Call', text: 'The call last night ended badly, and you heard all of it. The supervisor offers a debrief with the peer-support team.',
      options: [
        { id: 'debrief', label: '🫂 Go to the debrief', text: 'It helped to hear the crew say you did everything right.', stats: { stress: -5, happiness: 2 } },
        { id: 'day', label: '🏡 Take a day off', text: 'A day at home. It still comes back at night, but less.', stats: { stress: -3 } },
        { id: 'skip', label: '🎧 Go back on the console', text: 'You went back on. You\'re fine. You tell yourself you\'re fine.', perf: 1, stats: { stress: 3 } },
      ],
    },
  },

  privateSecurity: {
    lines: [
      [1855, 1925, ['US'], 'The agency\'s men are hired by the railroads and the mine owners; strikers call you Pinkertons, and worse.', '🕵️'],
      [1850, 1965, ANY, 'Night watchman: a lantern, a clock on a strap, and a key at every station to prove you walked the round.', '🕰️'],
      [1975, 9999, ANY, 'A bank of monitors, mostly showing empty corridors at three in the morning.', '📺'],
      [1985, 9999, ANY, 'A shoplifter runs. Policy says you let her go at the door.', '🏃'],
      [2004, 9999, ['GB'], 'The new licence: training, a criminal-record check and a badge on a lanyard you must show on demand.', '🪪'],
      [2001, 2005, ['US'], 'After September 11th every lobby wants guards, identity checks and a sign-in book.', '🏢'],
      [1990, 9999, SOUTH_AFRICA, 'Armed response: you answer house alarms in a bakkie with a shotgun; your company has more guards than the police have officers.', '🚨'],
      [1900, 9999, ANY, 'Twelve hours on a building-site gate. You sign in fourteen lorries and read a whole paperback.', '📖'],
      [1900, 9999, ANY, 'Christmas Day guarding an empty car park while everyone else is at home.', '🎄', { happiness: -2 }],
    ],
    ask: {
      from: 1950, title: 'Search Her Bag', text: 'The store manager tells you to search a cashier\'s bag as she leaves. There\'s no sign she took anything.',
      options: [
        { id: 'decline', label: '🙅 Say you need a reason first', text: 'You said no without a reason. The manager complained; your supervisor backed you.', perf: 0, boss: -2 },
        { id: 'search', label: '👜 Ask her to open it', text: 'She opened it. Nothing. She cried in the car park.', perf: 1, coworkers: -4, stats: { happiness: -2 } },
        { id: 'call', label: '📞 Call your own supervisor', text: 'Your supervisor told the manager to put it in writing. He didn\'t.', perf: 1 },
      ],
    },
  },

  privatePolice: {
    lines: [
      [1860, 1945, ['US'], 'Railroad police: you walk the freight yards at night with a lantern, pulling men off the boxcars.', '🚂'],
      [1929, 1941, ['US'], 'Hard times: every freight train out of the yard has men riding it. Some of them are boys.', '🎒', { happiness: -2 }],
      [1850, 9999, ANY, 'Your powers are good on the company\'s property and not one inch past the fence.', '🚧'],
      [1970, 9999, ANY, 'A city officer calls you a rent-a-cop. On this property, you have the same powers he has.', '😤'],
      [1960, 9999, ANY, 'A shift at the hospital: a drunk in casualty, a fight in the car park, a lost father looking for the maternity ward.', '🏥'],
      [1990, 9999, ANY, 'Radio, cuffs and a notebook; your reports go to the city prosecutor like any officer\'s.', '📓'],
      [1900, 9999, ANY, 'A long quiet night checking doors. Every one locked.', '🔑'],
    ],
    ask: {
      from: 1900, title: 'Off the Property', text: 'A man you saw breaking into a car runs across the road, off the property where your powers end.',
      options: [
        { id: 'pass', label: '🛑 Stop at the line and call it in', text: 'You stopped at the fence and called the city police. They picked him up an hour later.', perf: 2 },
        { id: 'follow', label: '👀 Follow at a distance, on the radio', text: 'You kept him in sight until the patrol car arrived.', perf: 3, check: 'fitness' },
        { id: 'chase', label: '🏃 Chase him down', text: 'You caught him two streets away.', tone: 'danger', perf: 1, risky: { chance: 0.3, text: 'Off the property you were just a citizen. His lawyer filed an assault complaint.', perf: -8, boss: -6 } },
      ],
    },
  },

  transitPolice: {
    lines: [
      [1900, 9999, ANY, 'Fare-evasion sweeps at the turnstiles at rush hour: forty tickets before nine.', '🎫'],
      [1975, 1990, ['US'], 'The trains are covered in graffiti inside and out; you chase kids with spray cans through the yards at night.', '🎨'],
      [1995, 1997, ['JP'], 'Since the gas attack on the subway, every unattended bag on your line is treated as a bomb.', '⚠️', { stress: 2 }],
      [2005, 2008, ['GB'], 'Since the July bombings, you stand at the ticket gates with a dog and everyone looks at their bags.', '🐕'],
      [2004, 2007, ['ES'], 'Since the train bombings in Madrid, you patrol the commuter platforms in pairs, armed.', '🚆'],
      [2001, 9999, ANY, 'An unattended bag on the platform: evacuate the station, wait for the bomb team, and find a forgotten gym kit.', '🎒'],
      [1900, 9999, ANY, 'A person on the tracks. The power is cut, the trains stop, and you talk him back up.', '🛤️', { stress: 3 }],
      [1900, 9999, ANY, 'Pickpockets work the crush at rush hour; you know their faces better than your neighbours\'.', '👛'],
      [2020, 2022, ANY, 'Masks on the trains: half your shift is asking people to put them on.', '😷'],
    ],
    ask: {
      from: 1950, title: 'On the Platform Edge', text: 'A young woman stands too close to the edge, crying, as the next train is announced.',
      options: [
        { id: 'talk', label: '🗣️ Walk over slowly and talk', text: 'You talked, she stepped back, and you waited with her for the crisis team.', perf: 4, check: 'smarts', stats: { stress: 2 } },
        { id: 'hold', label: '🚦 Radio to hold the train first', text: 'The train stopped short. You reached her. Delays across the network; nobody complained.', perf: 3 },
        { id: 'wait', label: '📞 Call the mental-health team and keep watch', text: 'The team came in ten minutes. She went with them.', perf: 1 },
      ],
    },
  },

  communityOfficer: {
    lines: [
      [1970, 9999, ['US'], 'Traffic control at a broken signal in the rain, for three hours, in a reflective vest.', '🚦'],
      [1970, 9999, ['US'], 'A cold burglary report: you take the list of what was stolen so the family can claim the insurance.', '📝'],
      [1970, 9999, ['US'], 'An abandoned car with four flat tyres and a tree growing through the floor. You tag it for towing.', '🚗'],
      [1970, 9999, ['US'], 'A loose dog on the highway verge. It takes you an hour and a sandwich.', '🐕'],
      [1980, 9999, ['US'], 'Parking enforcement outside the school: every parent is "only going to be a minute".', '🅿️'],
      [1970, 9999, ['US'], 'You don\'t carry a gun. People talk to you more easily because of it.', '🤝'],
      [2000, 9999, ['US'], 'A fender-bender report so the sworn officers can stay on patrol.', '💥'],
    ],
    ask: {
      from: 1970, title: 'The Abandoned Car', text: 'The car you tagged a week ago is still there. A man comes out of a house: it\'s his late wife\'s car, and he hasn\'t been able to move it.',
      options: [
        { id: 'tow', label: '🚛 Have it towed as the rules say', text: 'It was towed. He watched from the window.', perf: 1, stats: { happiness: -3 } },
        { id: 'wait', label: '🗓️ Give him two more weeks', text: 'Two weeks later his nephew drove it away. He waved at you from his porch.', perf: 0, stats: { happiness: 3 } },
        { id: 'help', label: '🤝 Find someone to help him move it', text: 'A neighbour with a licence drove it into the man\'s garage. He sent a card to the station.', perf: 2, coworkers: 2 },
      ],
    },
  },

  privateFire: {
    lines: [
      [1800, 1866, ['GB'], 'Your brigade is paid by the insurance office: houses with its fire mark on the wall come first.', '🔥'],
      [1850, 9999, ANY, 'Foam drill at the refinery tank farm: the works brigade has bigger appliances than the town does.', '🛢️'],
      [1970, 9999, ANY, 'Fire watch: eight hours walking a building with welding going on. Eight hours of nothing, and a minute of everything.', '👀'],
      [2008, 9999, ['US'], 'An insurer\'s wildfire crew: you protect the clients\' houses in the hills while the public crews fight the fire.', '🌲'],
      [1960, 9999, ANY, 'A day checking extinguishers floor by floor, each one tagged and dated.', '🧯'],
      [1990, 9999, ANY, 'Contract airport crash rescue: the three-minute response drill, again, with a stopwatch.', '✈️', { fitness: 1 }],
      [1900, 9999, ANY, 'The plant manager wants the alarm test at a quieter time. There is never a quieter time.', '🔔'],
    ],
    ask: {
      from: 1950, title: 'The Blocked Exit', text: 'On your round you find a fire exit chained shut "to stop theft". The client\'s manager says it\'s only for the weekend.',
      options: [
        { id: 'cut', label: '⛓️ Insist it\'s opened now', text: 'It was opened within the hour. The manager put in a complaint about your tone.', perf: 3, boss: -1 },
        { id: 'report', label: '📝 Report it to the fire authority', text: 'The inspectors came. The client was fined, and wasn\'t happy with your company.', perf: 2, boss: -3 },
        { id: 'pass', label: '📨 Log it for your supervisor', text: 'You logged it. It was unchained on Monday.', perf: 0 },
      ],
    },
  },

  privateMilitary: {
    lines: [
      [1990, 2003, ANY, 'Your company is training a foreign army under a government contract; the classroom is a tent and the rifles are older than the recruits.', '🎯'],
      [2003, 2009, ANY, 'Convoy security on the airport road in Baghdad: the most dangerous few miles in the country.', '🚙', { stress: 4 }],
      [2007, 2009, ANY, 'After the shooting in Nisour Square, every contractor convoy is watched, and the rules of the contract tighten.', '📜'],
      [2008, 9999, ANY, 'The new international code of conduct comes with a training day and a signature.', '✍️'],
      [2009, 2013, ANY, 'Armed guards on a tanker through the Gulf of Aden, watching for skiffs.', '🚢'],
      [2010, 2015, ANY, 'Static guard at a base in Afghanistan: dust, boredom and the occasional rocket.', '🏜️'],
      [1990, 9999, ANY, 'Six weeks on, three off. Your family has learned to live without you, and then with you again.', '🏡', { happiness: -2 }],
      [1990, 9999, ANY, 'The morning threat brief changes every day. The coffee doesn\'t.', '☕'],
    ],
    ask: {
      from: 1995, title: 'The Client\'s Order', text: 'The client\'s site manager wants cars that don\'t stop at the checkpoint to be fired upon. That\'s not in your rules of engagement.',
      options: [
        { id: 'refuse', label: '📜 Stick to the rules of engagement', text: 'You stuck to the rules. The client complained to your company, and your company backed you.', perf: 2, boss: -2 },
        { id: 'barrier', label: '🚧 Add barriers and warning signs instead', text: 'You built a proper chicane. Cars slowed; nobody was shot.', perf: 4, check: 'smarts' },
        { id: 'pass', label: '📨 Escalate it to your team leader', text: 'It went up the chain and stayed there. The rules didn\'t change.', perf: 0 },
      ],
    },
  },

  dea: {
    lines: [
      [1973, 1976, ['US'], 'The agency is new, put together from the old narcotics bureaus; half your squad still argues about which one did it right.', '🦅'],
      [1979, 1987, ['US'], 'Miami: the cocaine trade fills the morgue and your office works eighty-hour weeks.', '🌴', { stress: 4 }],
      [1985, 1987, ['US'], 'An agent in Guadalajara, Enrique Camarena, was kidnapped and murdered. Every agent carries it.', '🕯️', { stress: 2 }],
      [1986, 1995, ['US'], 'Crack: the cases are smaller, younger and far more violent.', '💥'],
      [2007, 2015, ['US'], 'Pill mills: doctors\' offices with armed guards and a queue out the door.', '💊'],
      [2015, 9999, ['US'], 'Fentanyl: you handle every seizure with gloves and a naloxone kit in your pocket.', '☠️'],
      [1973, 9999, ['US'], 'A wiretap: weeks of listening to men talk about football, and one sentence that matters.', '🎧'],
      [1973, 9999, ['US'], 'A seizure takes ten minutes. The paperwork takes three days.', '📑'],
    ],
    ask: {
      from: 1973, title: 'The Informant\'s Price', text: 'Your best informant wants more money and says he\'ll go to another agency if he doesn\'t get it.',
      options: [
        { id: 'pay', label: '💵 Push for the raise', text: 'You got it approved. His next tip was worth it.', perf: 3 },
        { id: 'cut', label: '✂️ Cut him loose', text: 'He walked. Your case slowed for six months.', perf: -2 },
        { id: 'wait', label: '🗓️ Tell him you\'ll see what you can do', text: 'You stalled him a month. He stayed, grumbling.', perf: 0 },
      ],
    },
  },

  gurkhaContingent: {
    lines: [
      [1949, 9999, ['SG'], 'Mount Vernon Camp is a small Nepal: dal bhat, festivals, and children who have never seen the hills of home.', '🏔️'],
      [1949, 9999, ['SG'], 'Your selection was at the British Gurkha camp in Nepal: the race uphill with a basket of rocks on your back.', '🧺', { fitness: 1 }],
      [1964, 1966, ['SG'], 'The race riots: the Contingent stands between the crowds, and nobody can say you took a side.', '🛡️', { stress: 3 }],
      [1949, 9999, ['SG'], 'Guard duty at a key installation: eight hours, perfectly still.', '💂'],
      [1949, 2000, ['SG'], 'Dashain in camp: tika from your officer, and a telephone call home that costs a week\'s pay.', '📞'],
      [2000, 9999, ['SG'], 'Dashain in camp, and a video call to your mother in the hills.', '📱', { happiness: 2 }],
      [1949, 9999, ['SG'], 'The rule is clear: when your service ends, you go back to Nepal. You may not settle here.', '✈️'],
      [1949, 9999, ['SG'], 'The kukri at your side, and the training never to draw it in anger.', '🗡️'],
    ],
    ask: {
      from: 1960, title: 'Home Leave', text: 'Your long home leave to Nepal comes up. Your father is old, but a senior NCO course starts the same month.',
      options: [
        { id: 'home', label: '🏔️ Go home to Nepal', text: 'Months in the village. Your father knew you; that was enough.', stats: { happiness: 6 }, perf: -1 },
        { id: 'course', label: '🎖️ Take the course', text: 'You came top of the course. The letter home was long.', perf: 5, stats: { happiness: -2 } },
        { id: 'wait', label: '🗓️ Ask to defer the leave a year', text: 'Deferred. Your father said, on the phone, that he would wait.', perf: 1 },
      ],
    },
  },

  probation: {
    lines: [
      [1907, 1935, ['GB'], 'Your service grew out of the police-court missionaries of the temperance societies; the old hands still call it "the mission".', '⛪'],
      [1878, 1930, ['US'], 'Probation is still new; the judge asks you, in court, whether the young man in front of him can be trusted.', '⚖️'],
      [1950, 9999, ANY, 'Home visits: stairwells, dogs, and a mother who says he\'s at work.', '🏚️'],
      [1985, 9999, ['US'], 'Ankle monitors: your clients\' movements come up on a screen in the office, and so do the batteries that die.', '📡'],
      [1999, 9999, ['GB'], 'Electronic tags for curfews: a box by the bed, and calls at midnight when it loses signal.', '📡'],
      [2014, 2021, ['GB'], 'Your service was split in two, and the low-risk cases went to private companies. Nobody is sure who has which file.', '✂️', { stress: 2 }],
      [1950, 9999, ANY, 'A pre-sentence report due at nine tomorrow. You write it at the kitchen table.', '📝'],
      [1950, 9999, ANY, 'A client you supervised years ago waves at you from behind the counter of his own shop.', '🏪', { happiness: 3 }],
    ],
  },

  countyClerk: {
    lines: [
      [1850, 1960, ['US'], 'Deeds are copied into the big ledger books by hand, in a script the next clerk will have to read.', '📖'],
      [1960, 1995, ['US'], 'The old ledgers go to microfilm; you spend a summer feeding pages to a camera.', '🎞️'],
      [2000, 9999, ['US'], 'Deeds arrive electronically now; the title searchers still come in person for the old books.', '💻'],
      [2000, 2001, ['US'], 'After the Florida recount, every county is looking hard at its punch-card ballots.', '🗳️'],
      [2002, 2008, ['US'], 'New voting machines under the federal law: training sessions for every poll worker in the county.', '🗳️'],
      [2015, 2016, ['US'], 'Since the Supreme Court ruling, your office issues marriage licences to same-sex couples; the first couple in line have waited thirty years.', '💍', { happiness: 2 }],
      [2020, 2023, ['US'], 'Election officials are threatened: the county puts a panic button under the counter.', '🚨', { stress: 3 }],
      [1850, 9999, ['US'], 'A couple rushes in five minutes before closing for a marriage licence. You stay.', '💒'],
    ],
    ask: {
      from: 1900, title: 'Two Minutes Late', text: 'A candidate\'s filing papers arrive two minutes after the deadline. He says the traffic was terrible.',
      options: [
        { id: 'reject', label: '⏰ Reject them: the deadline is the deadline', text: 'You rejected them. He threatened to sue and didn\'t.', perf: 2 },
        { id: 'pass', label: '⚖️ Ask the county attorney', text: 'The attorney said the law was clear. The papers were rejected, and not by you.', perf: 1 },
        { id: 'accept', label: '📥 Stamp them in anyway', text: 'You stamped them.', tone: 'danger', risky: { chance: 0.4, text: 'His opponent challenged it in court. The judge ruled against the county and named your office.', perf: -10, boss: -8 } },
      ],
    },
  },
};
