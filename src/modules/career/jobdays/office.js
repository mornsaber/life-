/**
 * What the work was like, by era and country: offices, screens, studios and the trades of the
 * modern city (career/JobDays.js plays them).
 *
 * lines: [from, until, where, text, icon, stats?]  from ≤ year < until; where: null (anywhere),
 *        a list of countries, or a function (state, year, country) → boolean. Each once a life.
 * ask:   one rare decision: { from?, until?, where?, title, text, options } with option fields
 *        text, perf, boss, coworkers, stats, money (today's dollars), risky { chance, text, ... }.
 *        Every ask has a quiet answer (an id from core/Routine.js QUIET).
 */
import { GDPR } from './where.js';

const ANY = null;

export const OFFICE_DAYS = {
  marketing: {
    lines: [
      [1900, 1960, ANY, 'The agency\'s copywriters are men in shirtsleeves; the layouts are drawn by hand and the type is set by the printer, so a change costs a day.', '🖋️'],
      [1950, 1975, ANY, 'Television changes the business: one minute on a popular evening programme costs more than the client\'s whole press budget used to.', '📺'],
      [1920, 1990, ANY, 'The account men take the client to a three-hour lunch; the studio works until midnight pasting up the layouts with rubber cement and a scalpel.', '✂️', { stress: 2 }],
      [1985, 2005, ANY, 'An evening behind a one-way mirror, watching eight strangers in a focus group eat snacks and dislike your slogan.', '🪞'],
      [1995, 2003, ANY, 'The boss wants "a presence on the World Wide Web". Nobody knows what it\'s for; you end up with a page and a spinning logo.', '🌐'],
      [2006, 9999, ANY, 'The quarterly report is clicks, impressions and cost per acquisition. Nobody asks whether the advertisement was any good.', '📈'],
      [2010, 9999, ANY, 'A post you wrote for the brand\'s social account was picked up for the wrong reason. Twelve hours of apologising to strangers.', '📱', { stress: 3 }],
      [2018, 9999, GDPR, 'Data-protection rules arrive: half your mailing list has to be asked again whether they want to hear from you. Most never answer.', '🔐'],
      [1900, 9999, ANY, 'The client\'s chairman wants his own face in the campaign. You talk him down to his voice.', '🎙️'],
      [1950, 9999, ANY, 'Pitch week: three agencies, one account, and a presentation you rebuilt at three in the morning.', '🌙', { stress: 2 }],
    ],
    ask: {
      from: 1960, title: '"Clinically Proven"', text: 'The client wants the new campaign to say "clinically proven". The study behind it had forty people and no control group.',
      options: [
        { id: 'reword', label: '✍️ Rewrite it so it\'s true and still sells', text: 'You found a line that was honest and still sold. The client grumbled, then approved it.', perf: 3, boss: 2, check: 'smarts' },
        { id: 'run', label: '📣 Run it as the client wants', text: 'The campaign ran. Sales rose.', perf: 2, risky: { chance: 0.25, text: 'The advertising regulator upheld a complaint. The campaign was pulled and your name was on the brief.', perf: -8, boss: -6 } },
        { id: 'pass', label: '🤷 Leave it to the account director', text: 'You flagged it to the account director and left it with her.', perf: 0 },
      ],
    },
  },

  dataScience: {
    lines: [
      [1990, 2008, ANY, 'They call it "data mining". You call it waiting for the overnight database job to finish, then finding it failed at four.', '⏳'],
      [1995, 2012, ANY, 'The statistics software licence costs more than your car, and only two machines in the building have it.', '💾'],
      [2011, 2017, ANY, 'Your title changed from analyst to data scientist. Your pay rose by a third; your work didn\'t change at all.', '🏷️', { happiness: 2 }],
      [2005, 9999, ANY, 'Nine-tenths of the job is cleaning data: dates in four formats, a column called "misc2", and a customer born in 1900.', '🧹'],
      [2012, 9999, ANY, 'A dashboard you built is on a screen outside the chief executive\'s office. Nobody can tell you one decision it changed.', '📊'],
      [2014, 9999, ANY, 'A model looked brilliant until you found it had quietly learned the customer ID. Back to the start.', '🤦'],
      [2015, 9999, ANY, 'A two-hour meeting about which programming language the team should use. No decision.', '🐍'],
      [2018, 9999, GDPR, 'Data-protection rules arrive: every dataset needs a lawful basis, a retention date and someone who signed for it.', '🔐'],
      [2023, 9999, ANY, 'Everyone wants a chatbot now. Your forecasting work is pushed back to next quarter, again.', '🤖'],
      [1995, 9999, ANY, 'The result came in just short of significance. Your manager asks if you could "try a few more cuts".', '🎲'],
    ],
    ask: {
      from: 2005, title: 'The Convenient Number', text: 'A vice-president wants last month\'s test called a win for the board pack. The lift is inside the noise.',
      options: [
        { id: 'honest', label: '📉 Report it as inconclusive', text: 'You reported it straight. The VP was cool with you for a month; the analysts trusted you more.', perf: 1, boss: -4, coworkers: 4 },
        { id: 'shade', label: '📈 Pick the segment where it won', text: 'The board pack had a nice green arrow.', perf: 3, boss: 5, risky: { chance: 0.3, text: 'The rollout flopped and someone reran your numbers. It was not a good meeting.', perf: -8, boss: -8 } },
        { id: 'wait', label: '⏱️ Ask to run the test two more weeks', text: 'Two more weeks settled it either way, and nobody could argue with the answer.', perf: 2 },
      ],
    },
  },

  tech: {
    lines: [
      [1955, 1978, ANY, 'Punched cards: you hand your deck in at the window and collect the printout next morning, with one error on card forty.', '🗂️'],
      [1970, 1992, ANY, 'You work on a terminal to the mainframe; it is only fast at night, once the accountants have gone home.', '🖥️'],
      [1985, 2002, ANY, 'A bug you shipped is on three hundred thousand floppy disks. The fix will go out with the next version.', '💾', { stress: 2 }],
      [1997, 2000, ANY, 'The year 2000 problem: the bank\'s code stores years in two digits, and you are paid handsomely to go through it line by line.', '📅'],
      [2000, 2003, ANY, 'Share options that were worth a house in March were worth a lunch by October. Half the start-ups on your street have closed.', '📉', { happiness: -2 }],
      [2004, 9999, ANY, 'On-call week: your phone goes off at three in the morning because a disk filled up.', '📟', { stress: 2 }],
      [2008, 9999, ANY, 'Stand-ups, sprints and a wall of sticky notes. The deadline is the same one as before.', '🗒️'],
      [2020, 9999, ANY, 'The whole team works from home now. The office plants have died.', '🪴'],
      [2022, 2025, ANY, 'Layoffs across the industry: your best friend at work was let go by an email at six in the morning.', '📧', { stress: 3 }],
      [2023, 9999, ANY, 'An assistant writes half your boilerplate now. You spend the time it saved checking what it got wrong.', '🤖'],
    ],
    ask: {
      from: 1975, title: 'Ship It Untested?', text: 'The release is due Friday. The tests for the payment code aren\'t written, and the product manager says "we\'ll add them after".',
      options: [
        { id: 'ship', label: '🚀 Ship it', text: 'It went out on Friday. Everyone clapped.', perf: 2, boss: 3, risky: { chance: 0.3, text: 'A weekend outage: customers double-charged. The post-mortem had your commit in it.', perf: -8, stats: { stress: 6 } } },
        { id: 'weekend', label: '💻 Write the tests over the weekend', text: 'You wrote them, found two bugs and shipped on time. Your weekend was gone.', perf: 5, stats: { stress: 4, happiness: -2 } },
        { id: 'wait', label: '🗓️ Ask for one more week', text: 'You argued for a week and got it. Nobody remembers the delay now.', perf: 0, boss: -2 },
      ],
    },
  },

  sales: {
    lines: [
      [1880, 1950, ANY, 'Your territory is three counties by train and then by car, with a sample case and an order book on your knee.', '🧳'],
      [1950, 1985, ANY, 'A card index of every buyer\'s name, birthday and golf handicap, and an expense account for lunch.', '📇'],
      [1980, 2000, ANY, 'Contracts go back and forth by fax; the signed page comes out of the machine warm and curling.', '📠'],
      [2000, 9999, ANY, 'If it isn\'t in the customer database, it didn\'t happen. You spend Friday afternoons logging calls you made on Tuesday.', '🗃️'],
      [2010, 9999, ANY, 'Cold calls are dead; cold messages on professional networks are just as dead, but quieter.', '💬'],
      [2020, 2023, ANY, 'Every meeting is a video call now. You closed the biggest deal of your year from your kitchen.', '🎥'],
      [1900, 9999, ANY, 'End of quarter: the deal you counted on slips into next quarter, and your commission with it.', '📆', { stress: 3 }],
      [1950, 9999, ANY, 'You made your target, and next year\'s territory was cut in half.', '✂️', { happiness: -2 }],
      [1900, 9999, ANY, 'A buyer you\'ve sold to for years moves to a competitor and takes you to lunch to say sorry.', '🍽️'],
    ],
    ask: {
      from: 1960, title: 'The Side Letter', text: 'A buyer will sign this quarter if you promise, off the contract, that he can return the lot in ninety days.',
      options: [
        { id: 'sign', label: '✍️ Write him the side letter', text: 'The deal closed. Your number looked great.', money: 4000, perf: 3, risky: { chance: 0.3, text: 'He sent it all back. Finance found the letter and the commission was clawed back.', perf: -10, boss: -8 } },
        { id: 'straight', label: '📄 Offer a proper trial clause in the contract', text: 'Legal approved a trial clause. He signed next quarter, for more.', perf: 2, check: 'smarts' },
        { id: 'pass', label: '🙅 Pass on the deal this quarter', text: 'You let it go. You missed the quarter and slept fine.', perf: -1 },
      ],
    },
  },

  architecture: {
    lines: [
      [1850, 1965, ANY, 'Drawing board, T-square and ink on linen: a mistake means scraping it off with a razor blade.', '📐'],
      [1930, 1990, ANY, 'The prints come out of the machine smelling of ammonia; you can tell an architect\'s office from the corridor.', '🗞️'],
      [1945, 1975, ['GB', 'FR', 'DE', 'NL', 'BE', 'IT', 'PL', 'RU', 'UA'], 'Post-war rebuilding: your office is drawing a thousand homes at once, and speed and cost come before everything.', '🏗️'],
      [1985, 2005, ANY, 'Computer drafting arrives on a beige machine in the corner; the senior partner still won\'t touch it.', '🖥️'],
      [2005, 9999, ANY, 'The building model knows every door in the project; the client still changes them.', '🚪'],
      [1850, 9999, ANY, 'The client cut the budget by a third after the design was finished.', '💸', { stress: 3 }],
      [1850, 9999, ANY, 'A site visit in the rain: the contractor has built the stair the wrong way round.', '🪜'],
      [1900, 9999, ANY, 'A competition entry: three weeks of nights for a project you probably won\'t win. You don\'t.', '🏆'],
      [1991, 9999, ['US'], 'Every plan goes through the accessibility checklist now: ramps, door widths and turning circles.', '♿'],
    ],
    ask: {
      from: 1960, title: 'Value Engineering', text: 'The contractor proposes a cheaper cladding panel "of equal performance". The data sheet is thin.',
      options: [
        { id: 'hold', label: '📋 Hold the specification', text: 'You held the spec. The contractor sulked; the client paid; the building is sound.', perf: 2, boss: -2 },
        { id: 'accept', label: '✅ Accept the swap', text: 'The client saved a lot of money and thanked you.', perf: 3, boss: 3, risky: { chance: 0.2, text: 'Years later a fire test failed that panel. Your signature is on the change.', perf: -10, stats: { stress: 8 } } },
        { id: 'wait', label: '🔬 Ask for the fire-test certificates first', text: 'The certificates never came, and the swap quietly died.', perf: 2 },
      ],
    },
  },

  journalism: {
    lines: [
      [1850, 1910, ANY, 'You file by telegraph, paid by the word; the subeditor cuts your adjectives anyway.', '📠'],
      [1880, 1985, ANY, 'Hot metal: the compositors set your story in lead downstairs, and at deadline the whole building shakes with the presses.', '🗞️'],
      [1920, 1975, ANY, 'You phone the story in from a call box to the rewrite desk, spelling every name twice.', '☎️'],
      [1986, 1988, ['GB'], 'The papers moved overnight to new plants in the Docklands; the printers picket outside the wire at Wapping.', '🚧'],
      [1980, 1995, ANY, 'The newsroom goes over to computers. The typewriters sit in a corner for a year before anyone dares throw them out.', '⌨️'],
      [2000, 9999, ANY, 'The editor wants the story up online before it\'s in the paper, and updated every hour after.', '🌐'],
      [2008, 9999, ['US', 'GB', 'CA', 'AU'], 'Another round of buyouts: the newsroom is half the size it was five years ago.', '📉', { stress: 3 }],
      [1850, 9999, ANY, 'A source won\'t go on the record, and your editor won\'t run it without one.', '🤐'],
      [1900, 9999, ANY, 'The lawyer reads your story line by line at ten at night and strikes out the best paragraph.', '⚖️'],
      [1900, 9999, ANY, 'A council meeting: four hours, and one paragraph of news.', '🏛️'],
    ],
    ask: {
      from: 1900, title: 'The Police Want Your Notes', text: 'Detectives want your notebook from an interview with a protester. Without it, your source stays anonymous.',
      options: [
        { id: 'refuse', label: '🛡️ Refuse, and say so in print', text: 'You refused. The paper backed you; other papers wrote about it.', perf: 4, risky: { chance: 0.2, text: 'A judge held you in contempt. A night in the cells, a fine, and a reputation.', perf: 2, stats: { stress: 6 } } },
        { id: 'hand', label: '📓 Hand it over', text: 'You handed it over. Your source hasn\'t spoken to you since, and neither have two others.', perf: -4, coworkers: -4 },
        { id: 'pass', label: '⚖️ Let the paper\'s lawyers handle it', text: 'The lawyers wrote letters for months. The police lost interest.', perf: 1 },
      ],
    },
  },

  photography: {
    lines: [
      [1845, 1862, ANY, 'Daguerreotypes: your sitter holds still for half a minute with an iron stand clamped behind the head.', '📸'],
      [1855, 1890, ANY, 'Wet plates: coat the glass, expose it and develop it within ten minutes, in a dark tent that reeks of ether.', '🧪', { health: -1 }],
      [1890, 1915, ANY, 'Everyone has a box camera now; the amateurs are cutting into your portrait trade.', '📦'],
      [1914, 1919, ANY, 'The studio is full of young men in uniform having their picture taken before they go.', '🎖️', { happiness: -2 }],
      [1930, 1960, ANY, 'Press work: a big press camera, a pocket full of flashbulbs and a burnt thumb from changing them.', '💡'],
      [1939, 1946, ANY, 'Wartime: film is rationed, and half your commissions are soldiers\' portraits and wedding photographs taken in a hurry.', '🎖️'],
      [1998, 2010, ANY, 'Digital: your darkroom is a computer now, and the lab that printed your film has closed.', '💻'],
      [2010, 9999, ANY, 'Everyone has a camera in their phone. Weddings keep you going.', '💍'],
      [1860, 9999, ANY, 'At a wedding the bride\'s mother rearranged every group photograph twice.', '👰'],
      [1850, 2010, ANY, 'Hours in the red light of the darkroom, hands in the developer until they crack.', '🔴'],
    ],
    ask: {
      from: 1900, title: 'The Grieving Family', text: 'After a fatal crash, the picture desk wants a photograph of the family at their door. They have asked to be left alone.',
      options: [
        { id: 'leave', label: '🚶 Leave them alone', text: 'You went back empty-handed. The desk was unimpressed; you could live with it.', perf: -2, stats: { happiness: 2 } },
        { id: 'shoot', label: '📸 Take it from across the street', text: 'It ran on page one.', perf: 4, money: 300, stats: { happiness: -3 } },
        { id: 'decline', label: '🖼️ Ask them for a family photograph instead', text: 'They gave you a smiling picture of the one they lost. It ran, and they thanked you.', perf: 2 },
      ],
    },
  },

  athletics: {
    lines: [
      [1870, 1960, ANY, 'Away games are a long train ride: cards in the smoking car, and sleeping sitting up.', '🚂'],
      [1900, 1975, ANY, 'In the off-season you work a job like everyone else; the sport doesn\'t pay enough all year.', '🔧'],
      [1976, 9999, ['US'], 'Free agency: players can move for money now, and the owners are furious about it.', '📝'],
      [1995, 9999, ['GB', 'FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'PT', 'IE', 'AT', 'SE', 'DK'], 'Since the Bosman ruling, a player out of contract walks for free, and your agent reminds you of it every week.', '⚖️'],
      [1990, 9999, ANY, 'Ice baths, film sessions and a nutritionist who weighs your breakfast.', '🧊'],
      [1990, 9999, ANY, 'Your agent calls about an offer you weren\'t supposed to know about.', '📞'],
      [2008, 9999, ANY, 'After a bad game, your phone fills up with abuse from strangers.', '📱', { happiness: -3 }],
      [1900, 9999, ANY, 'A boy at the supermarket asks for your autograph, and his father asks why you missed that chance on Saturday.', '✍️'],
      [1900, 9999, ANY, 'Pre-season: running until you are sick, again.', '🏃', { fitness: 2 }],
    ],
    ask: {
      title: 'Playing Hurt', text: 'Your hamstring is tight before the big game. The coach wants you out there.',
      options: [
        { id: 'play', label: '💪 Strap it and play', text: 'You played, and played well.', perf: 4, risky: { chance: 0.35, text: 'It went in the second half. Six weeks out.', perf: -6, stats: { health: -6, happiness: -4 } } },
        { id: 'sit', label: '🪑 Sit it out', text: 'You sat. The coach was short with you all week.', perf: -2, boss: -4, stats: { health: 2 } },
        { id: 'wait', label: '🩻 Ask the physio for a scan first', text: 'The scan was clear. You played the second half only.', perf: 2 },
      ],
    },
  },

  intlFinance: {
    lines: [
      [1946, 1970, ANY, 'The institution is small enough that you know the President\'s secretary by name.', '🏛️'],
      [1946, 9999, ANY, 'Mission: three weeks in a capital, meetings at the finance ministry by day and spreadsheets in the hotel by night.', '✈️', { stress: 2 }],
      [1980, 2000, ANY, 'Structural adjustment: your programme cut a food subsidy, and there were riots in the capital the month after.', '🔥', { stress: 3 }],
      [1997, 1999, ANY, 'The Asian crisis: Thailand, Indonesia and Korea in a few months. You sleep in the office.', '📉', { stress: 4 }],
      [2000, 9999, ANY, 'Protesters fill the streets outside the spring meetings.', '📢'],
      [2010, 2016, ANY, 'Greece: the talks run through the night in Athens, and the numbers never quite add up.', '🇬🇷'],
      [2020, 2022, ANY, 'Emergency financing for dozens of countries in a few weeks, all of it over video calls.', '💻'],
      [1946, 9999, ANY, 'The wording of your report is negotiated with the government, word by word.', '📝'],
      [1946, 9999, ANY, 'The board meets; the executive directors read their capitals\' statements. The decision was made a week ago.', '🪑'],
    ],
    ask: {
      from: 1960, title: 'The Rosy Forecast', text: 'The finance minister wants your growth forecast raised a point before it\'s published. His budget depends on it.',
      options: [
        { id: 'hold', label: '📉 Hold your number', text: 'You held it. The ministry complained to your division chief, who backed you.', perf: 3, boss: 2 },
        { id: 'meet', label: '🤝 Meet him halfway', text: 'Half a point. Everyone was a little unhappy, which is how it usually ends.', perf: 1 },
        { id: 'pass', label: '📨 Pass it up to your division chief', text: 'Your chief took the call. The number stayed where it was.', perf: 0 },
      ],
    },
  },

  planning: {
    lines: [
      [1916, 1940, ['US'], 'Zoning is new: the city has its first ordinance, and every lot owner in town wants an exception.', '🗺️'],
      [1947, 1960, ['GB'], 'The new planning act means every building now needs permission; the forms pile up on your desk.', '📑'],
      [1949, 1974, ['US'], 'Urban renewal: federal money wants whole blocks cleared, and the expressway on your map runs through a neighbourhood people still live in.', '🚧', { stress: 2 }],
      [1970, 9999, ['US'], 'Environmental review adds a binder the size of a telephone directory to every large project.', '📚'],
      [1990, 9999, ANY, 'The zoning map is a computer layer now, not a sheet of film on a light table.', '🖥️'],
      [2010, 9999, ANY, 'Every meeting is about housing: "not in my back yard" and "build more homes" in the same room, often from the same people.', '🏘️'],
      [1920, 9999, ANY, 'A public hearing: a hundred residents, three hours, and one man who brought a model.', '🏛️'],
      [1920, 9999, ANY, 'A developer wants two more storeys than the plan allows. The neighbours want you to say no.', '🏢'],
      [1930, 9999, ANY, 'The master plan you worked on for three years went on a shelf.', '📘', { happiness: -2 }],
    ],
    ask: {
      from: 1920, title: 'Lunch at the Club', text: 'A developer with an application on your desk invites you to lunch at his club "to talk about the town\'s future".',
      options: [
        { id: 'decline', label: '🙅 Decline politely', text: 'You declined. He took it well; the application went through on its merits.', perf: 1 },
        { id: 'go', label: '🍽️ Go, and pay for your own lunch', text: 'You paid your own bill and learned a lot about what he really wants.', perf: 2, check: 'smarts' },
        { id: 'treat', label: '🥂 Let him pay', text: 'An excellent lunch.', tone: 'danger', risky: { chance: 0.25, text: 'A councillor heard about it. An ethics complaint, and a note on your file.', perf: -8, boss: -6 } },
      ],
    },
  },

  environmental: {
    lines: [
      [1970, 1982, ANY, 'The agency is new. You inspect works that have been pouring into the river for a century and never seen an inspector.', '🏭'],
      [1978, 1986, ['US'], 'After Love Canal every county has a list of old dumps, and you\'re sent to walk them with a sampling kit.', '🛢️'],
      [1989, 1991, ['US'], 'The oil spill in Alaska is on every screen; your own agency\'s spill-response plan is dusted off and rewritten.', '🛢️'],
      [1990, 2010, ANY, 'Acid rain: stack tests on the power station, standing on a platform two hundred feet up.', '🌧️'],
      [1970, 9999, ANY, 'A complaint about a smell. You drive out, smell it, and spend three weeks proving where it\'s from.', '👃'],
      [1990, 9999, ANY, 'The permit backlog is longer than the time the factories have to wait. Everyone is angry with you.', '📑', { stress: 2 }],
      [2016, 9999, ANY, '"Forever chemicals": you sample wells near an air base and the results make the local news.', '💧'],
      [1970, 9999, ANY, 'Waders, a sample bottle and a cooler of ice: a day on the creek below the plant.', '🥾', { fitness: 1 }],
    ],
    ask: {
      from: 1970, title: 'A Friendly Plant Manager', text: 'The plant manager asks you to hold your violation notice a month; he promises to fix the discharge and the town needs the jobs.',
      options: [
        { id: 'write', label: '📝 Write the notice today', text: 'You wrote it up. He fixed it in three weeks, under protest.', perf: 3, boss: 1 },
        { id: 'wait', label: '🗓️ Give him thirty days and re-test', text: 'You came back in thirty days. The discharge was fixed.', perf: 1, risky: { chance: 0.25, text: 'It wasn\'t fixed. A fish kill downstream, and questions about why you waited.', perf: -8 } },
        { id: 'pass', label: '📨 Refer it to your supervisor', text: 'Your supervisor took it. You went back to your queue.', perf: 0 },
      ],
    },
  },
};

