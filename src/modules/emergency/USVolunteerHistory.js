/**
 * American volunteer fire companies and rescue squads in their day: the data behind
 * USVolunteerLife.js (dates and sums; sums are in today's US dollars, shown in the money of the year).
 *
 *   1736  Benjamin Franklin's Union Fire Company, Philadelphia: the model of the volunteer company.
 *   1853  Cincinnati: the first full-time paid department (and a working steam fire engine).
 *         Big cities went paid by about 1870 (New York's Metropolitan Fire Department, 1865); towns
 *         and the countryside stayed volunteer, and most American firefighters still are.
 *   1928  The Roanoke Life Saving and First Aid Crew: the first volunteer rescue squad. Until the
 *         1970s much of the country's ambulance work was done by funeral homes, in a combination
 *         hearse-ambulance.
 *   1966  "Accidental Death and Disability" (the National Academy of Sciences white paper); the
 *         national EMT-Ambulance curriculum (1969–71) and the National Registry of EMTs (1970).
 *   1973  "America Burning" (the National Commission on Fire Prevention and Control); the US Fire
 *         Administration (1974); NFPA 1001, the Firefighter I and II standard (first edition 1974);
 *         the National Fire Academy at Emmitsburg (classes from 1979).
 *   1976  The Public Safety Officers' Benefits Act: a federal death benefit, volunteers included.
 *   1984– Volunteer numbers fall: about 898,000 volunteer firefighters in 1984, about 677,000 by
 *         2020 (NFPA, U.S. Fire Department Profile), while call volume roughly tripled.
 */

/** How the call reached you. [from, id, text] — the newest that has begun. */
export const ALERTING = [
  [1700, 'bell', 'When there is a fire the bell in the firehouse tower (or the church bell) rings, and you run to the engine house.'],
  [1870, 'telegraph', 'The town has a fire-alarm telegraph: a pull box on a street corner taps the box number out on the bell, and every member knows the numbers by heart.'],
  // Approximation: motor sirens spread through the 1920s; the daily test at noon was near universal.
  [1922, 'siren', 'An electric siren on the firehouse roof calls the company. It is tested every day at noon, and the whole town sets its watches by it.'],
  // Plectron tone-alert home receivers (1950s–70s).
  [1955, 'plectron', 'The company issued you a Plectron: a radio receiver on the kitchen counter that stays silent until the dispatcher\'s tone sets it off, day or night.'],
  // Approximation: Motorola's Minitor voice pagers spread from the mid-1970s.
  [1976, 'pager', 'You carry a Minitor pager on your belt: two tones, then the dispatcher\'s voice. It goes off at dinner, at church and at 3 a.m.'],
  // Response apps (IamResponding and others) from about 2008.
  [2010, 'app', 'Calls come on a pager and a phone app: you tap "responding" and the station sees who is coming. The siren still blows at noon in some towns.'],
];
export const alertingFor = (y) => [...ALERTING].reverse().find(([from]) => y >= from);

/**
 * The engine the company votes to buy: [from, until, name, cost]. Costs are approximations in
 * today's dollars (a hand engine cost about $1,000–1,500 in the 1840s; an Amoskeag steamer about
 * $4,000–5,000 in the 1870s; a 1920s motor pumper about $10,000–12,000).
 */
export const APPARATUS = {
  fire: [
    [1700, 1866, 'a new hand engine — a "hand tub" with long brakes for twenty men to pump', 45000],
    [1866, 1915, 'a horse-drawn steam fire engine from Amoskeag or Silsby, and a team of horses', 140000],
    [1915, 1950, 'a motor pumper from American LaFrance, Seagrave or Mack, to replace the horses for good', 220000],
    [1950, 1990, 'a new pumper with an enclosed cab and a 1,000-gallon-a-minute pump', 380000],
    [1990, 9999, 'a new custom engine — four-door cab, foam system, room for SCBA in every seat', 750000],
  ],
  ambulance: [
    // Before the 1970s squads ran converted station wagons and Cadillac or Packard coaches.
    [1928, 1975, 'a Cadillac ambulance coach, like the funeral homes ran, with a stretcher and oxygen', 70000],
    [1975, 9999, 'a modular box ambulance built to the federal KKK-A-1822 specification', 260000],
  ],
};
export const apparatusFor = (serviceId, y) => (APPARATUS[serviceId] ?? []).find(([from, until]) => y >= from && y < until) ?? null;

/** The company's social year: what the fair or the fundraiser was called in its day. */
export const SOCIAL = [
  // Musters (hand-tub competitions) from the mid-1800s, New England and New York especially.
  [1700, 1900, 'the firemen\'s muster and parade', 'Companies from the whole county drag their hand engines through town in dress uniform, then pump against each other to see whose stream goes farthest.'],
  [1900, 1950, 'the firemen\'s fair', 'A week of games of chance, a band, a Ferris wheel on the ballfield and the Ladies\' Auxiliary\'s pie table.'],
  [1950, 1985, 'the firemen\'s carnival', 'Rides, a beer tent, the chicken barbecue and the parade on the Fourth with the antique engine at the front.'],
  [1985, 9999, 'the pancake breakfast and boot drive', 'Pancakes at the firehouse on Sunday and members with boots at the traffic light on Saturday.'],
];
export const socialFor = (y) => SOCIAL.find(([from, until]) => y >= from && y < until);

/**
 * Mutual aid: real disasters that called American volunteer companies out of their own district.
 * states: where the volunteers came from (or '*': a national call, with lower odds that it is you).
 * cancer: the dust of the site raised later cancer risk (the World Trade Center).
 */
export const MUTUAL_AID = [
  { id: 'chicago1871', year: 1871, states: ['IL', 'WI', 'IN'], services: ['fire'], icon: '🔥', name: 'the Great Chicago Fire',
    text: 'Chicago is burning. Engines are going by rail from Milwaukee and every town on the line, and your company has been asked to send its engine and a crew.' },
  { id: 'johnstown1889', year: 1889, states: ['PA'], services: ['fire'], icon: '🌊', name: 'the Johnstown Flood',
    text: 'The South Fork Dam has burst and Johnstown is gone under the water. Companies from all over western Pennsylvania are taking the trains in to search and to fight the fire burning in the wreckage at the stone bridge.' },
  { id: 'galveston1900', year: 1900, states: ['TX'], services: ['fire'], icon: '🌀', name: 'the Galveston hurricane',
    text: 'The hurricane has drowned Galveston. Volunteers from the mainland towns are crossing to dig through the wreckage.' },
  { id: 'sf1906', year: 1906, states: ['CA'], services: ['fire'], icon: '🏚️', name: 'the San Francisco earthquake and fire',
    text: 'San Francisco has been shaken down and is burning, and the water mains are broken. Companies from around the Bay are crossing on the ferries with their engines.' },
  { id: 'newEngland1938', year: 1938, states: ['CT', 'RI', 'MA', 'NY', 'NH', 'VT'], services: ['fire', 'ambulance'], icon: '🌀', name: 'the New England hurricane of 1938',
    text: 'A hurricane nobody saw coming has torn through Long Island and New England. The shore towns are flattened and flooded, and your company is going to help.' },
  { id: 'maine1947', year: 1947, states: ['ME', 'NH', 'MA'], services: ['fire'], icon: '🌲', name: 'the Maine fires of October 1947',
    text: 'After a dry summer and fall the woods of Maine are burning — Bar Harbor, Brownfield, the coast. Companies from three states are being called to the fire lines.' },
  { id: 'agnes1972', year: 1972, states: ['PA', 'NY', 'MD', 'VA'], services: ['fire', 'ambulance'], icon: '🌊', name: 'the Hurricane Agnes floods',
    text: 'Agnes has stalled and the Susquehanna is over the dikes at Wilkes-Barre. Squads and companies from across the region are going in by boat.' },
  { id: 'yellowstone1988', year: 1988, states: ['MT', 'WY', 'ID'], services: ['fire'], icon: '🔥', name: 'the Yellowstone fires',
    text: 'The Yellowstone fires have run for weeks and now threaten the gateway towns. Structural crews are being asked to protect West Yellowstone, Cooke City and the Old Faithful Inn.' },
  { id: 'andrew1992', year: 1992, states: ['FL'], services: ['fire', 'ambulance'], icon: '🌀', name: 'Hurricane Andrew',
    text: 'Andrew has flattened Homestead and south Dade County. Companies and squads from across Florida are sending crews south.' },
  { id: 'flood1993', year: 1993, states: ['MO', 'IA', 'IL', 'MN', 'WI', 'KS', 'NE'], services: ['fire', 'ambulance'], icon: '🌊', name: 'the Great Flood of 1993',
    text: 'The Mississippi and the Missouri are over the levees for hundreds of miles. Volunteers are sandbagging and pulling people off rooftops.' },
  { id: 'wtc2001', year: 2001, states: ['NY', 'NJ', 'CT'], services: ['fire', 'ambulance'], icon: '🗽', name: 'the World Trade Center attack', cancer: true,
    text: 'The towers have fallen. Volunteer companies from Long Island, Westchester and New Jersey are covering city firehouses and heading to Ground Zero to dig.' },
  { id: 'katrina2005', year: 2005, states: ['LA', 'MS', 'AL'], national: 0.08, services: ['fire', 'ambulance'], icon: '🌊', name: 'Hurricane Katrina',
    text: 'The levees have failed and the Gulf Coast is underwater. The state is sending strike teams, and FEMA has called for a thousand firefighters from across the country.' },
  { id: 'sandy2012', year: 2012, states: ['NJ', 'NY', 'CT'], services: ['fire', 'ambulance'], icon: '🌊', name: 'Hurricane Sandy',
    text: 'Sandy\'s surge has flooded the shore towns. Several volunteer firehouses are themselves underwater, and the county is calling for every company that can roll.' },
  { id: 'camp2018', year: 2018, states: ['CA'], services: ['fire'], icon: '🔥', name: 'the Camp Fire',
    text: 'The Camp Fire has burned through Paradise in a morning. Engines are coming from all over California under the state mutual-aid plan.' },
];

/** Moments of the service's history, logged once to members (or the whole community where noted). */
export const MILESTONES = [
  { id: 'paidCities', year: 1865, services: ['fire'], text: 'New York has replaced its volunteer companies with the paid Metropolitan Fire Department, as Cincinnati did in 1853. The cities go paid; towns like yours stay volunteer.' },
  { id: 'whitePaper', year: 1966, services: ['ambulance', 'fire'], text: 'A National Academy of Sciences report calls accidental death "the neglected disease of modern society": ambulance crews, it says, are often untrained. Federal standards for ambulance attendants are coming.' },
  { id: 'americaBurning', year: 1973, services: ['fire'], text: 'The national commission\'s report, "America Burning", says the country has the worst fire record in the industrial world. Training standards, a US Fire Administration and a national fire academy will follow.' },
  { id: 'nfpa1001', year: 1975, services: ['fire'], text: 'Your state has adopted NFPA 1001: from now on a firefighter is certified as Firefighter I, then II, after a set course and a state test.' },
  { id: 'psob', year: 1976, services: ['fire', 'ambulance'], text: 'Congress passed the Public Safety Officers\' Benefits Act: if a volunteer dies in the line of duty, the family receives a federal death benefit, the same as a paid firefighter\'s.' },
  { id: 'nfa', year: 1979, services: ['fire'], text: 'The National Fire Academy has opened at Emmitsburg, Maryland. Its weekend courses come to the state fire school too.' },
  { id: 'decline', year: 1988, services: ['fire', 'ambulance'], text: 'Fewer people volunteer every year: two-income families, longer commutes and hundreds of hours of training. The company runs more calls with fewer members, and daytime calls are hard to cover.' },
  { id: 'west2013', year: 2013, services: ['fire', 'ambulance'], states: ['TX'], text: 'The fertilizer plant at West, Texas, exploded while the volunteer fire department fought the fire. Twelve of the fifteen dead were first responders, most of them volunteers.' },
];

/** The Ladies' Auxiliary: what it did in its day. */
export const AUXILIARY_LINES = [
  'The Auxiliary ran the coffee wagon at a barn fire until 4 a.m.: sandwiches, coffee and dry socks.',
  'The Auxiliary\'s pie table took in more at the fair than the games of chance.',
  'The Auxiliary sewed the company\'s new parade banner.',
  'The Auxiliary organised the Christmas party for the members\' children.',
  'The Auxiliary laid out the memorial service for a member who died this year.',
];
/** Junior firefighters and Explorers: a teenager's year. */
export const JUNIOR_LINES = [
  'You washed the engines, rolled hose and learned every knot in the book.',
  'You went to the junior firefighter camp at the state fire school.',
  'You marched with the juniors in the Memorial Day parade.',
  'You practised hose and ladder evolutions with the juniors on drill night.',
  'You worked the firemen\'s fair and sold more raffle tickets than anyone.',
];
