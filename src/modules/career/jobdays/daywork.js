/**
 * What the work was like in the occupations of the day (content/packs/careers-daywork.js): lines
 * only, no decisions. Format as in ./office.js.
 */
import { SOUTH_ASIA, WEST_AFRICA } from './where.js';

const ANY = null;

export const DAYWORK_DAYS = {
  carting: {
    lines: [
      [1800, 9999, ANY, 'Up before five to feed, water and harness the horse; it eats before you do.', '🐴'],
      [1850, 1930, ANY, 'A frozen hill: you walk beside the horse with a sack of grit, scattering it under her hooves.', '🧊'],
      [1900, 1950, ANY, 'A motor lorry overtook you on the high road carrying three times your load. The carrier\'s yard has bought one too.', '🚚', { stress: 2 }],
      [1800, 9999, ANY, 'The horse went lame on the far side of town; you led her home at walking pace and lost the day\'s pay.', '🐎', { happiness: -1 }],
      [1950, 9999, SOUTH_ASIA, 'Your bullock cart shares the road with lorries, buses and cycle rickshaws; the bullocks don\'t hurry for any of them.', '🐂'],
    ],
  },
  cooperage: {
    lines: [
      [1800, 9999, ANY, 'Raising a cask: the staves in the hoop, the fire inside to bend them, and the smoke in your eyes.', '🔥'],
      [1800, 9999, ANY, 'The master checks your cask for leaks with a bucket of water. One weeps at the chime; you take it apart.', '💧'],
      [1850, 1960, ANY, 'The brewery\'s drays come for the barrels every morning; the yard rings with mallets until dark.', '🍺'],
      [1920, 1934, ['US'], 'Prohibition: the breweries are shut, and the cooperage makes barrels for pickles and nails.', '🥒', { happiness: -2 }],
      [1800, 1930, ANY, 'A farmer\'s cartwheel to rebuild: new felloes, new spokes, and the iron tyre shrunk on hot in a cloud of steam.', '🛞'],
    ],
  },
  iceTrade: {
    lines: [
      [1820, 1940, ANY, 'January on the lake: the ice is a foot and a half thick, and you saw it into blocks until your hands stop feeling the cold.', '🧊', { health: -1 }],
      [1820, 1940, ANY, 'A man went through the ice by the channel. They got him out with a pike pole; he was back the next day.', '🥶', { stress: 2 }],
      [1850, 1940, ANY, 'The summer round: a block on your shoulder, a leather pad, and children running after the wagon for the chips.', '🚚'],
      [1900, 1940, ANY, 'The new ice plant in town makes ice with machines, in any weather. The lake company is worried.', '🏭'],
      [1930, 1940, ANY, 'Electric refrigerators in the shop windows. Fewer cards in the windows asking for ice every week.', '🧊', { happiness: -1 }],
    ],
  },
  chimneySweep: {
    lines: [
      [1800, 1880, ['GB'], 'The law now forbids sending boys up the chimneys; your master says some sweeps still do it.', '⚖️'],
      [1800, 9999, ANY, 'Brushes on canes, a sheet over the fireplace, and soot in every crease of your skin by noon.', '🧹', { health: -1 }],
      [1800, 9999, ANY, 'A bride asks you to shake her hand for luck as you pass the church.', '💒', { happiness: 2 }],
      [1850, 9999, ANY, 'A chimney fire in the night: you are there before the brigade, and it is out before they arrive.', '🔥'],
      [1950, 9999, ['DE', 'AT', 'CH'], 'Your district is yours by law: every chimney in it inspected twice a year, in a top hat for the festivals.', '🎩'],
    ],
  },
  busConductor: {
    lines: [
      [1830, 1910, ANY, 'On the back step of a horse bus, calling the stops, with the fares in a leather bag and the driver up on the roof.', '🐎'],
      [1915, 1919, ['GB', 'FR', 'AU'], 'With the men at the front, the company has taken on women conductors; the passengers call you a "clippie".', '🎫'],
      [1920, 2005, ANY, 'Two rings on the bell to go, one to stop. You punch tickets with one hand and hold the pole with the other.', '🔔'],
      [1950, 9999, SOUTH_ASIA, 'Thirty standing in the aisle and a dozen on the footboard; you collect every fare and remember who hasn\'t paid.', '🚌'],
      [1970, 9999, [...WEST_AFRICA, 'KE', 'UG', 'TZ'], 'You hang from the door calling the destination at every stop, filling the last seat before the driver pulls away.', '📢'],
      [1830, 9999, ANY, 'A drunk refused to pay and would not get off. The driver stopped the bus until he did.', '🍺'],
    ],
  },
  laundry: {
    lines: [
      [1800, 1950, ANY, 'Monday is washday: the copper lit at five, the mangle, and arms red to the elbow by dinner.', '🧺', { health: -1 }],
      [1800, 9999, SOUTH_ASIA, 'At the dhobi ghat at dawn, beating the clothes on the stones; each family\'s bundle has its own secret mark.', '🪨'],
      [1880, 1960, ANY, 'The steam laundry in town does a week\'s washing in an afternoon. Some of your customers have gone to it.', '🏭'],
      [1800, 9999, ANY, 'Rain all week and no drying: the kitchen is hung with sheets, and the customers want them back on Saturday.', '🌧️', { stress: 2 }],
      [1800, 1960, ANY, 'Charring: a doctor\'s house in the mornings, an office in the evenings, floors on your knees in both.', '🧽'],
    ],
  },
  muleteer: {
    lines: [
      [1800, 9999, ANY, 'A dawn start on the mountain road: forty mules, each loaded and roped, and the bell mare out in front.', '🔔'],
      [1800, 9999, ANY, 'A mule fell on the narrow path above the gorge; you saved the animal and lost the load.', '⛰️', { stress: 2 }],
      [1850, 1950, ['MX', 'PE', 'BO', 'CO', 'BR'], 'The railway has reached the valley; the mule trains now run only to the towns beyond it.', '🚂'],
      [1800, 9999, ANY, 'Nights by the fire at the inn yard, songs and stories with muleteers from three provinces.', '🔥', { happiness: 2 }],
    ],
  },
  caravanPorter: {
    lines: [
      [1850, 1925, ANY, 'Sixty pounds on your head, fifteen miles a day, and the caravan drum beating the rhythm of the march.', '🥁', { fitness: 2 }],
      [1850, 1925, ANY, 'Crossing the dry country: water rationed by the headman, and the ivory and cloth counted every night.', '💧'],
      [1890, 1925, ANY, 'The railway from the coast now carries what a hundred porters did; the caravan masters are hiring fewer.', '🚂'],
      [1914, 1919, ANY, 'The war: the colonial armies are carrying their supplies on men\'s heads, and the carrier corps are dying of disease.', '🪖', { stress: 4 }],
    ],
  },
  griot: {
    lines: [
      [1800, 9999, ANY, 'At a naming ceremony you sing the family\'s lineage back twelve generations, and the father presses money into your hand.', '🪕', { happiness: 2 }],
      [1800, 9999, ANY, 'Your teacher makes you repeat the epic of Sunjata until you can sing it without a word out of place.', '📜', { smarts: 1 }],
      [1950, 9999, ANY, 'The national radio records your songs; people in the capital know your voice.', '📻'],
      [1990, 9999, ANY, 'A festival in Europe: you play the kora for an audience that doesn\'t understand a word and listens anyway.', '🌍'],
      [1800, 9999, ANY, 'A quarrel between two families is settled because you remember how their grandfathers settled the last one.', '🤝'],
    ],
  },
  zemstvo: {
    lines: [
      [1864, 1918, ANY, 'The zemstvo school: forty peasant children, one room, and parents who want them home for the harvest.', '🏫'],
      [1864, 1918, ANY, 'A cholera year: the zemstvo doctor and his feldshers go village to village, and some villages won\'t let them in.', '🦠', { stress: 3 }],
      [1880, 1918, ANY, 'House-to-house statistics: you count the cows, the ploughs and the children in every household of the district.', '📊'],
      [1890, 1905, ANY, 'The governor has cut the zemstvo\'s powers again; the board meets and protests politely.', '🏛️'],
      [1905, 1907, ANY, 'The revolution of 1905: the zemstvo men are talking about a constitution, and the police are listening.', '🔥'],
    ],
  },
  sovietArtel: {
    lines: [
      [1921, 1929, ANY, 'The New Economic Policy: the artel sells in the open market, and there is meat in the shops again.', '🥩', { happiness: 2 }],
      [1930, 1961, ANY, 'The plan for the quarter: so many coats, so many pairs of boots, whether the cloth and the leather come or not.', '📊', { stress: 2 }],
      [1941, 1946, ANY, 'The war: the artel sews greatcoats and quilted jackets for the front, day and night.', '🧥'],
      [1956, 1961, ANY, 'The artels are being taken into the state: yours becomes a state factory workshop, and the chairman becomes a director.', '🏭'],
    ],
  },
  bytService: {
    lines: [
      [1960, 1992, ANY, 'A queue out the door for the atelier: the state shops\' coats don\'t fit, so everyone comes to you.', '🧥'],
      [1960, 1992, ANY, 'A spare part for a watch is "not in the plan". You find it through a friend, for a box of chocolates.', '⌚'],
      [1970, 1992, ANY, 'The Dom byta has a new sign in neon; half the letters don\'t light.', '💡'],
      [1986, 1992, ANY, 'Perestroika: a co-operative opens across the street doing repairs faster and charging three times as much.', '🔄'],
    ],
  },
  schoolmistress: {
    lines: [
      [1846, 1908, ['GB'], 'Pupil-teacher: you teach the infants by day and study for the Queen\'s Scholarship at night.', '📖', { smarts: 1 }],
      [1800, 1950, ANY, 'Forty children in one room, a coal stove, slates and chalk, and the inspector due next week.', '🏫', { stress: 2 }],
      [1800, 1950, ANY, 'A girl who couldn\'t read in September reads the psalm aloud in church in June.', '📚', { happiness: 3 }],
      [1870, 1945, ANY, 'The managers remind you that a mistress who marries must leave.', '💍'],
      [1914, 1919, ANY, 'Half your older boys\' fathers are at the front. Some won\'t come back, and you have to tell the class.', '🕯️', { happiness: -2 }],
    ],
  },
  boardingHouse: {
    lines: [
      [1850, 1970, ANY, 'Breakfast at seven sharp, no visitors after ten, and a lodger who is always behind with the rent.', '🍳'],
      [1850, 1970, ANY, 'A touring theatre company takes every room for a week and sings on the stairs until one.', '🎭'],
      [1850, 1970, ANY, 'A lodger died in his room in the night. You wrote to his sister, whose address you found in his Bible.', '🕯️', { happiness: -2 }],
      [1850, 1970, ANY, 'The rates and the coal bill came the same week. You let the attic to a second lodger.', '🧾', { stress: 2 }],
    ],
  },
  fishTrade: {
    lines: [
      [1850, 1970, ANY, 'Gutting on the quay in a crew of three: two gutters and a packer, a barrel filled every few minutes, your fingers bound in rags.', '🐟'],
      [1850, 1960, ['GB', 'IE'], 'You follow the herring fleet down the coast from Shetland to Yarmouth, season by season, in a hut with five other girls.', '🚂'],
      [1850, 1970, ANY, 'A fishwife\'s creel on your back, round the streets crying the catch at every corner.', '🧺', { fitness: 1 }],
      [1850, 1970, ANY, 'The boats came in empty for a week. No fish, no pay.', '🌊', { happiness: -2 }],
    ],
  },
  munitionsGreatWar: {
    lines: [
      [1914, 1919, ANY, 'Filling shells with TNT: your skin has turned yellow, and the girls call you a canary.', '💛', { health: -2 }],
      [1914, 1919, ANY, 'Better money than you have ever had in your life, and a football team at the factory on Saturdays.', '⚽', { happiness: 2 }],
      [1914, 1919, ANY, 'An explosion in the filling shed at another works killed dozens. Everybody checks their hairpins twice now.', '💥', { stress: 4 }],
      [1918, 1919, ANY, 'The war is over. The notice on the gate thanks you and tells you the men will need their jobs back.', '📜'],
    ],
  },
  munitionsWar: {
    lines: [
      [1939, 1946, ANY, 'Twelve-hour shifts on the line, and the radio playing dance music over the noise of the rivets.', '📻'],
      [1940, 1946, ANY, 'A night raid: the shift goes down to the shelter, then back to the machines when the all-clear goes.', '✈️', { stress: 3 }],
      [1941, 1946, ['RU', 'UA'], 'Your factory was moved east by rail, machines and workers together, and it was producing again in a few weeks in a field in the Urals.', '🚂', { stress: 3 }],
      [1939, 1946, ANY, 'You learned to read a blueprint and set a lathe. Nobody will tell you after the war that you can\'t.', '🔧', { smarts: 1 }],
    ],
  },
  landArmy: {
    lines: [
      [1917, 1951, ANY, 'Breeches, a jumper and gumboots, and a farmer who doesn\'t think a girl can do the work.', '👢'],
      [1917, 1951, ANY, 'Milking at five, muck-spreading till noon, and harvest by moonlight when the weather holds.', '🐄', { fitness: 2 }],
      [1939, 1951, ANY, 'You drove the tractor into the ditch the first week. By the end of the summer you could plough a straight furrow.', '🚜'],
      [1939, 1951, ANY, 'Rat-catching with the pest-control gang: the farm paid by the tail.', '🐀'],
    ],
  },
  mtsTractor: {
    lines: [
      [1929, 1959, ANY, 'The first tractor in the district: the whole kolkhoz comes out to watch you plough, and an old man crosses himself.', '🚜'],
      [1930, 1959, ANY, 'Spring sowing: you sleep in the field wagon for three weeks, and the brigade\'s norm is chalked on a board.', '📊', { stress: 2 }],
      [1933, 1959, ANY, 'The MTS political department checks on the kolkhoz as well as the machines; everyone is careful what they say.', '👁️'],
      [1958, 1959, ANY, 'The MTS is being wound up: the kolkhozes must buy the tractors, and you go with yours.', '📜'],
    ],
  },
  feldsher: {
    lines: [
      [1918, 9999, ANY, 'The village medical post: you are the doctor, the midwife and the chemist for three villages.', '🩺'],
      [1918, 9999, ANY, 'A winter call on a horse sledge, twenty kilometres, to a child with croup.', '🛷', { stress: 2 }],
      [1950, 1992, ANY, 'At the ambulance station: a shift of heart attacks, drunks and a birth in the back of the van.', '🚑'],
      [1960, 1992, ANY, 'The polyclinic queue starts at seven; the forms are in triplicate, and the medicine you need is "expected".', '📋'],
    ],
  },
  partyApparatus: {
    lines: [
      [1920, 1992, ANY, 'A meeting to discuss the decisions of the last plenum, then a meeting to discuss the meeting.', '🗣️'],
      [1930, 1954, ANY, 'Someone is denounced at the meeting. Everyone raises a hand to condemn him, and so do you.', '✋', { stress: 4 }],
      [1950, 1992, ANY, 'You organised the Komsomol subbotnik: a Saturday of unpaid work, and a photograph for the district paper.', '🧹'],
      [1960, 1992, ANY, 'A special food order for the apparatus: sausage and oranges that the shops haven\'t seen all year.', '🍊'],
      [1985, 1992, ANY, 'Glasnost: people at meetings now say things that would have ended a career five years ago.', '📰'],
    ],
  },
};
