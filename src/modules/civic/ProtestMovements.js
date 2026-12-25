/**
 * The great protest movements of history, as a member lives them: you join (or are asked to),
 * and each year the movement's real moments come to you — the march, the sit-in, the strike, the
 * night the army did or didn't shoot — with the risk of the place and the regime:
 *
 *   open         a democracy: a night in the cells, a fine, a record (commitOffense 'disorderly').
 *   harsh        a democracy that isn't one for you (the Jim Crow South, apartheid for White
 *                dissenters): beatings, jail, the sack.
 *   repressive   a one-party state or a dictatorship: interrogation, the loss of your job and a
 *                blacklist (Poland's "wolf ticket"), a travel ban, prison for organisers; a leader
 *                may be marked as persecuted, which opens asylum abroad (world/Exile.js).
 *
 * The movements: the suffragists and suffragettes (NUWSS 1897–1918, WSPU 1903–14) and America's
 * National Woman's Party (1913–20); the American civil rights movement (1955–68); the war against
 * the Vietnam War in the US (1965–73), Britain (VSC 1966–69), West Germany (the APO 1967–68) and
 * Australia (1965–72); the anti-apartheid movement in Britain (1959–94), America (1977–94) and New
 * Zealand (HART, 1969–81), and inside South Africa the UDF (1983–91); underground Solidarity
 * (1982–89); and 1989 in East Germany, Czechoslovakia and Romania.
 *
 * Already told elsewhere, and so not here: the Salt March and Quit India (world/Resistance.js),
 * Solidarity's first sixteen months, Soweto, the Baltic Way, Tahrir and the Arab Spring
 * (world/RegionalEpisodes.js), Tiananmen and May '68 (world/WorldEpisodes.js), Charter 77
 * (world/HardTimes.js), and founding a movement of your own (civic/Movements.js).
 *
 * Its own random stream. state.protest = { member: { id, since, standing, arrests, step }, past: [], asked: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow, cityStateOfDay } from '../world/Eras.js';
import { regimeHere } from '../world/Regimes.js';
import { repressive } from './Movements.js';
import { commitOffense } from '../legal/JusticeSystem.js';
import { stateIdOf } from '../life/Regions.js';
import { groupHere } from '../people/Ancestry.js';
import { flee } from '../world/Exile.js';

const cc = (s) => s.character.countryId ?? 'US';
const female = (s) => s.character.gender === 'female';
const rngOf = (s, salt = 0) => new Random((((s.world?.seed ?? 5) * 6151) ^ (s.character.age * 911 + 0x9e3 + salt)) >>> 0);
const hap = (s, id) => !s.era || Boolean(s.era?.events?.[id]);
const JIM_CROW = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA'];
const jimCrow = (s) => cc(s) === 'US' && JIM_CROW.includes(stateIdOf(s));
const inGDR = (s) => cc(s) === 'DE' && cityStateOfDay(s, s.character.regionId)?.kind === 'eastbloc';

/** An option: [id, label, hint, risk of arrest, standing gained, log, arrest log?]. */
const O = (id, label, hint, risk, standing, log, arrestLog) => ({ id, label, hint, risk, standing, log, arrestLog });
const QUIET = (log) => O('quiet', '🤝 Help quietly: envelopes, tea urns, money', 'Little risk', 0.01, 1, log);

/**
 * id: { name, icon, where, from, to, who(state) → reason|null, gate(state)?, severity(state)?,
 *       won: [year, text]?, lost: text?, events: { year: event | [event, ...] } }
 * event: { title, text, options: [O...] }. An array is a year of several moments, asked in turn.
 */
export const MOVEMENTS = {
  nuwss: {
    name: 'the National Union of Women\'s Suffrage Societies', short: 'the NUWSS', icon: '🗳️', where: ['GB'], from: 1897, to: 1918,
    who: () => null,
    won: [1918, 'The Representation of the People Act: women over thirty who meet the property qualification have the vote. Equal terms with men follow in 1928.'],
    events: {
      1907: { title: 'The Mud March', text: 'February: three thousand women are marching from Hyde Park to Exeter Hall in the rain and the mud, under the banners of forty societies.', options: [O('march', '🪧 March in the mud', 'Respectable, and soaked', 0.01, 3, 'You marched from Hyde Park Corner in the rain, skirts heavy with mud. The papers mocked it, and then they took it seriously.'), QUIET('You ran the stall and folded the leaflets.')] },
      1913: { title: 'The Great Pilgrimage', text: 'The law-abiding suffragists are walking to London from every corner of the country, by eight routes, to a rally in Hyde Park in July: to show they are not the window-smashers.', options: [O('walk', '🥾 Walk the pilgrimage route', 'Weeks on the road; jeers and eggs in some towns', 0.02, 4, 'You walked for weeks behind the banner, slept in church halls, and arrived in Hyde Park with fifty thousand others.'), QUIET('You put up pilgrims for the night and fed them.')] },
      1915: { title: 'The War', text: 'The war has split the union: Mrs Fawcett backs it, and many of the executive have resigned to work for peace.', options: [O('relief', '🩹 War relief work: the Scottish Women\'s Hospitals, the canteens', 'Proving women\'s worth', 0, 2, 'You threw yourself into war work. Nobody could say now that women could not do it.'), O('peace', '🕊️ Go with the peace women', 'Called unpatriotic', 0.03, 2, 'You went with the women who would not support the war. Old friends crossed the street.')] },
    },
  },
  wspu: {
    name: 'the Women\'s Social and Political Union', short: 'the WSPU', icon: '🟣', where: ['GB'], from: 1903, to: 1914,
    who: (s) => (female(s) ? null : 'The WSPU is for women only (men may join the Men\'s League or the NUWSS)'),
    won: [1918, 'Women over thirty have the vote, after the war. The window-smashers were not forgiven by everyone, but nobody forgot them.'],
    events: {
      1905: { title: 'Deeds, Not Words', text: 'Two women were dragged out of a Liberal meeting at the Free Trade Hall in Manchester for asking "Will the Liberal Government give votes to women?", and chose prison over a fine. The Pankhursts\' union wants women who will do the same.', options: [O('heckle', '📣 Heckle a Liberal minister\'s meeting', 'Thrown out, perhaps arrested', 0.35, 5, 'You stood up and shouted the question. The stewards threw you down the stairs.', 'You were arrested for disturbing the peace and chose a week in prison over the fine.'), QUIET('You sold the paper on the street corner.')] },
      1908: { title: 'Women\'s Sunday', text: 'The union is filling Hyde Park on 21 June: special trains from seventy towns, purple, white and green everywhere.', options: [O('park', '🟣 March to Hyde Park in the colours', 'The biggest meeting London has seen', 0.02, 3, 'You marched in white with a purple and green sash. Hundreds of thousands came. The Prime Minister was unmoved.'), O('rush', '🏛️ "Rush" the House of Commons', 'Holloway', 0.6, 6, 'You charged the police lines at Parliament Square with the others.', 'You were taken to Holloway in the Black Maria: second division, with the pickpockets.')] },
      1909: { title: 'The Hunger Strike', text: 'Suffragettes in Holloway are refusing food, demanding to be treated as political prisoners. Since September the prisons have been force-feeding them, through a tube.', options: [O('window', '🪨 Break a government window and go to prison', 'Hunger strike, and the tube', 0.75, 8, 'You threw a stone through a window in Whitehall and waited for the constable.', 'In Holloway you refused food. On the fifth day they held you down and fed you through a tube. You will be proud of it, and dream of it, for the rest of your life.'), QUIET('You wrote to the papers about the force-feeding.')] },
      1910: { title: 'Black Friday', text: 'The Conciliation Bill has been shelved. On 18 November three hundred women are marching on Parliament. The police have orders not to arrest, but to break them up.', options: [O('go', '🟣 March on Parliament', 'Six hours of beatings', 0.3, 6, 'For six hours police and men in the crowd punched, kicked and groped the women in Parliament Square. You went home with bruises you would not show your mother.', 'You were among the hundred and fifteen arrested at the end of it.'), QUIET('You nursed the women who came back from the Square.')] },
      1911: { title: 'The Census Boycott', text: 'On census night, 2 April, women are refusing to be counted: "If women don\'t count, neither shall they be counted." Some are hiding all night at a roller-skating rink.', options: [O('evade', '📋 Stay out all night and dodge the census', 'A small fine, if anything', 0.05, 3, 'You spent census night skating at the Aldwych rink with hundreds of others. The enumerator wrote "suffragette" on the form.'), O('fill', '🏠 Fill in the form', 'The law\'s the law', 0, 0, 'You filled in the form.')] },
      1912: { title: 'The Window-Smashing', text: 'March: at a signal, women are pulling hammers from their muffs and smashing the windows of the West End: Regent Street, Oxford Street, the Strand.', options: [O('smash', '🔨 Take a hammer to a shop window', 'Months in prison', 0.8, 8, 'At a quarter to six you took a hammer out of your muff and put it through a plate-glass window on Regent Street.', 'You got four months in Holloway. You went on hunger strike with the rest.'), O('no', '🙅 Not property: this goes too far', 'Some members left over it', 0, 0, 'You would not do it. Many left the union that spring, for the quieter suffragists.')] },
      1913: [
        { title: 'The Cat and Mouse Act', text: 'The government has a new law: hunger strikers are released when they grow weak, and re-arrested when they recover. The union is burning empty houses and pillar boxes now.', options: [O('arson', '🔥 Pour acid in a pillar box', 'Prison under the new Act', 0.5, 6, 'You dropped the bottle in the pillar box and walked on.', 'You were caught, released half-starved under the Cat and Mouse Act, and hunted for months after.'), O('mouse', '🐭 Hide a "mouse" on licence', 'Harbouring a fugitive', 0.15, 4, 'A woman out on licence slept in your spare room for a month and escaped the police in a veil.')] },
        { title: 'The Derby', text: '4 June: at Epsom, Emily Wilding Davison ran onto the course in front of the King\'s horse. She died four days later. Her funeral procession through London will be enormous.', options: [O('funeral', '🕯️ Walk in the funeral procession', 'Thousands of women in white and black', 0.01, 2, 'You walked in white behind the coffin, with thousands more, and crowds ten deep and silent.'), QUIET('You stayed home and wept for her.')] },
      ],
      1914: { title: 'The Truce', text: 'War with Germany. Mrs Pankhurst has called off the militancy; the prisoners are released, and the union is handing out white feathers now.', options: [O('war', '🇬🇧 Follow her into war work', 'The munitions and the land', 0, 2, 'You went into war work. In 1918 the vote came, for women over thirty.'), O('left', '🕊️ Go with Sylvia to the East End and work for peace', 'Called a traitor', 0.02, 2, 'You went to the East End with Sylvia Pankhurst\'s federation: milk depots, cost-price restaurants, and no white feathers.')] },
    },
  },
  nwp: {
    name: 'the National Woman\'s Party', short: 'the NWP', icon: '🟡', where: ['US'], from: 1913, to: 1920,
    who: (s) => (female(s) ? null : 'The National Woman\'s Party is for women (men march with NAWSA)'),
    won: [1920, 'The Nineteenth Amendment is ratified in August 1920: the vote can no longer be denied on account of sex. (In the South, Black women will be kept from the polls with Black men until 1965.)'],
    events: {
      1913: { title: 'The Procession', text: 'The day before Wilson\'s inauguration, 3 March: five thousand women will march down Pennsylvania Avenue. The organisers have asked Black women to walk at the back; Ida B. Wells has refused.', options: [O('march', '🟡 March down Pennsylvania Avenue', 'The crowd will turn ugly', 0.05, 4, 'You marched while drunken crowds spat and grabbed; the police stood by. A hundred women went to hospital. Congress held hearings.'), QUIET('You raised money for the procession.')] },
      1917: [
        { title: 'The Silent Sentinels', text: 'Since January, women have stood at the White House gates with banners: "Mr. President, how long must women wait for liberty?" Now that America is at war, they are being arrested for "obstructing traffic".', options: [O('picket', '🪧 Take a turn at the gates', 'Occoquan Workhouse', 0.6, 7, 'You stood at the White House gates with a banner, silent, while a crowd tore it from your hands.', 'You were sentenced to sixty days in the Occoquan Workhouse.'), QUIET('You sewed banners in the headquarters on Lafayette Square.')] },
        { title: 'The Night of Terror', text: '14 November: at Occoquan the guards have beaten the pickets, thrown them into cells, and chained one to the bars. The women are on hunger strike; the papers have the story.', options: [O('strike', '🍽️ Join the hunger strike for political-prisoner status', 'The tube again', 0.2, 6, 'You refused food with the others. Within weeks the courts freed you all, and the President came round to the amendment.'), QUIET('You took the story to every newspaper in town.')] },
      ],
      1919: { title: 'The Watchfires', text: 'Wilson is in Paris talking about democracy. The party is burning his speeches in an urn outside the White House: "watchfires of freedom".', options: [O('burn', '🔥 Feed the watchfire', 'Arrest, again', 0.4, 4, 'You dropped a copy of the President\'s speech on democracy into the flames.', 'You were arrested and given five days.'), QUIET('You kept the fire\'s fuel dry.')] },
    },
  },
  civilRights: {
    name: 'the civil rights movement', short: 'the movement', icon: '✊🏿', where: ['US'], from: 1955, to: 1968,
    who: () => null,
    severity: (s) => (jimCrow(s) ? 'harsh' : 'open'),
    won: [1965, 'The Civil Rights Act of 1964 ended legal segregation; the Voting Rights Act of 1965 put federal examiners in the South. In Selma, in Mississippi, people who had never voted are on the rolls.'],
    events: {
      1955: { title: 'The Bus Boycott', text: 'In Montgomery, Alabama, Rosa Parks has been arrested for refusing to give up her seat. The Black community has stopped riding the buses; a young minister, Martin Luther King Jr., leads the Montgomery Improvement Association.', options: [O('walk', '🚶 Walk, carpool, give rides: stay off the buses', 'Insurance cancelled, a job lost, a bomb on a porch', 0.08, 4, 'You walked to work for a year, or drove others in the carpool. In December 1956 the Supreme Court desegregated the buses.'), QUIET('You sent money to Montgomery for the carpools.')] },
      1957: { title: 'Little Rock', text: 'Nine Black students are trying to enter Central High School in Little Rock. The governor has sent the National Guard to keep them out; a mob screams at them. Eisenhower sends the 101st Airborne.', options: [O('stand', '🏫 Stand with the families, help the NAACP', 'Threats; your job', 0.05, 3, 'You raised money and stood with the families. The nine walked in under the bayonets of the 101st.'), QUIET('You wrote to your congressman.')] },
      1960: { title: 'The Sit-Ins', text: 'Four students sat down at the Woolworth\'s lunch counter in Greensboro on 1 February and asked to be served. Now the sit-ins have spread to fifty cities, and the students have founded SNCC.', options: [O('sit', '☕ Sit in at a lunch counter', 'Ketchup, cigarettes, fists, jail', 0.45, 6, 'You sat at the counter in your best clothes while men poured sugar and ketchup on your head. You did not hit back.', 'You were arrested for trespass and chose "jail, no bail".'), O('picket', '🪧 Picket Woolworth\'s in the North', 'Sympathy pickets', 0.05, 3, 'You picketed the Woolworth\'s on Main Street in sympathy, every Saturday.')] },
      1961: { title: 'The Freedom Rides', text: 'CORE is sending integrated groups on Greyhound and Trailways buses into the Deep South, to test the Supreme Court\'s ruling on interstate travel. At Anniston a bus was firebombed; at Birmingham the Klan had fifteen minutes alone with the riders.', options: [O('ride', '🚌 Ride to Jackson, Mississippi', 'Beatings; Parchman Penitentiary', 0.7, 8, 'You rode a bus into Mississippi with Black and white riders side by side.', 'You were arrested in Jackson for "breach of the peace" and spent weeks in Parchman Penitentiary, singing freedom songs through the bars.'), QUIET('You raised bail money for the riders.')] },
      1963: [
        { title: 'Birmingham', text: 'King says Birmingham is the most segregated city in America. In May the children are marching, and Bull Connor has turned the fire hoses and the police dogs on them.', options: [O('march', '✊ March in Birmingham', 'Hoses that strip bark from trees', 0.5, 7, 'You marched out of the Sixteenth Street Baptist Church into the hoses. The pictures went round the world.', 'You were jailed with hundreds of children in the city jail and the fairgrounds.'), QUIET('You sent money and watched it on the news.')] },
        { title: 'The March on Washington', text: '28 August: a quarter of a million people are going to the Lincoln Memorial for jobs and freedom.', options: [O('march', '🕊️ Go to Washington', 'A day nobody who was there forgets', 0.01, 3, 'You stood near the Reflecting Pool and heard him say "I have a dream." Strangers held hands.'), QUIET('You watched it on television.')] },
      ],
      1964: { title: 'Freedom Summer', text: 'A thousand volunteers, most of them white Northern students, are going to Mississippi to register Black voters and teach in Freedom Schools. In June three workers vanished near Philadelphia, Mississippi; their bodies were found in an earthen dam.', options: [O('go', '📋 Register voters in Mississippi', 'Shootings, bombings, the county jail', 0.4, 8, 'You knocked on doors on the back roads, sharecroppers asking you in and asking you to leave before dark.', 'A sheriff\'s deputy arrested you for a traffic violation that never happened. You spent four nights in a county jail.'), QUIET('You raised money for the Freedom Schools.')] },
      1965: { title: 'Selma', text: '7 March: six hundred people set off across the Edmund Pettus Bridge for Montgomery. State troopers met them with clubs and tear gas: Bloody Sunday. Now King is calling on people of conscience from everywhere to come.', options: [O('march', '🌉 March from Selma to Montgomery', 'Clubs, gas, and Klan rifles on the road', 0.25, 7, 'You crossed the bridge with twenty-five thousand people and walked five days to the Capitol at Montgomery. In August the Voting Rights Act was signed.', 'You were clubbed and arrested on the bridge before the march could finish.'), QUIET('You marched in a sympathy march at home.')] },
      1968: { title: 'After King', text: 'Martin Luther King was shot in Memphis on 4 April. Cities are burning. His Poor People\'s Campaign is going ahead anyway: Resurrection City, a camp of tents on the Mall.', options: [O('camp', '⛺ Live in Resurrection City', 'Mud, then the police', 0.2, 4, 'You lived in a plywood shelter on the Mall through six weeks of rain until the police cleared it.', 'You were arrested when the police cleared the camp in June.'), QUIET('You went to the memorial service and wept.')] },
    },
  },
  antiwarUS: {
    name: 'the movement against the war in Vietnam', short: 'the antiwar movement', icon: '☮️', where: ['US'], from: 1965, to: 1973,
    who: () => null, gate: (s) => hap(s, 'vietnamWar'),
    won: [1973, 'The Paris Peace Accords in January 1973: the last American combat troops are coming home, and the draft has ended.'],
    events: {
      1965: { title: 'The Teach-Ins', text: 'The bombing of North Vietnam has begun. Professors at Michigan held an all-night teach-in; in April SDS is bringing twenty thousand to Washington. Congress has just made burning a draft card a federal crime.', options: [O('dc', '🎓 Go to the teach-in and the march', 'Your name in an FBI file', 0.02, 3, 'You sat up all night at the teach-in and marched on Washington in April.'), O('card', '🔥 Burn your draft card', 'Up to five years', 0.4, 6, 'You held your draft card to a lighter in front of the cameras.', 'The FBI came to your door the next week.')] },
      1967: { title: 'The Pentagon', text: '21 October: a hundred thousand at the Lincoln Memorial, and thousands crossing the river to the Pentagon, where soldiers with fixed bayonets are waiting.', options: [O('pentagon', '🌸 Go up to the Pentagon steps', 'Hundreds arrested', 0.35, 5, 'You stood in front of the soldiers on the Pentagon steps. Someone put a flower in a rifle barrel.', 'You were arrested and spent the night in a federal lock-up in Occoquan.'), QUIET('You went to the rally and went home.')] },
      1968: { title: 'Chicago', text: 'August: the Democratic National Convention, and ten thousand protesters in Grant Park. Mayor Daley has twenty-three thousand police and Guardsmen. "The whole world is watching."', options: [O('chicago', '🚓 Go to Chicago', 'What a commission later called a police riot', 0.35, 5, 'In front of the Conrad Hilton the police waded in with clubs, on live television.', 'You were clubbed, gassed and charged with mob action.'), QUIET('You stayed home and campaigned for a peace candidate.')] },
      1969: { title: 'The Moratorium', text: '15 October: two million Americans are stopping work and school for a day against the war. In December the draft becomes a lottery, by birthday.', options: [O('moratorium', '🕯️ Strike for the Moratorium', 'A candlelit march', 0.02, 3, 'You walked out of work and carried a candle past the White House.'), O('resist', '🍁 Resist the draft: go to Canada', 'Exile; a felony warrant', 0, 5, 'You chose not to go.')] },
      1970: { title: 'Kent State', text: '4 May: the Ohio National Guard has fired on students at Kent State University and killed four. Hundreds of campuses are on strike.', options: [O('strike', '✊ Strike and occupy the campus', 'More Guard units', 0.25, 4, 'You joined the student strike, the biggest in American history.', 'You were arrested when the police cleared the administration building.'), QUIET('You wore a black armband.')] },
      1971: { title: 'Mayday', text: 'May: veterans have thrown their medals over a fence at the Capitol, and the Mayday Tribe means to shut down Washington by blocking the bridges.', options: [O('block', '🌉 Block a bridge at rush hour', 'The largest mass arrest in US history', 0.7, 5, 'You sat down on a bridge at dawn.', 'You were one of more than seven thousand arrested and held in a football practice field. Most charges were thrown out.'), QUIET('You stuffed envelopes for the veterans.')] },
    },
  },
  vsc: {
    name: 'the Vietnam Solidarity Campaign', short: 'the VSC', icon: '☮️', where: ['GB'], from: 1966, to: 1969, who: () => null, gate: (s) => hap(s, 'vietnamWar'),
    events: {
      1968: { title: 'Grosvenor Square', text: '17 March: ten thousand marchers are heading for the American embassy in Grosvenor Square. Mounted police are waiting on the grass.', options: [O('square', '🐎 Push towards the embassy', 'Truncheons and horses', 0.35, 5, 'You were in the crush when the mounted police charged. Marbles under the hooves, blood on the grass.', 'You were one of more than two hundred arrested.'), O('march', '🚶 March, and stay at the back', 'Safer', 0.03, 2, 'You marched and kept clear of the front.')] },
    },
  },
  apo: {
    name: 'the extra-parliamentary opposition', short: 'the APO', icon: '📣', where: ['DE'], from: 1967, to: 1968, who: () => null, gate: (s) => !inGDR(s),
    events: {
      1967: { title: 'The Second of June', text: 'At a protest against the Shah\'s visit to West Berlin a policeman shot a student, Benno Ohnesorg, dead. The student movement is out in every university town.', options: [O('march', '✊ March with the SDS', 'Water cannon', 0.2, 4, 'You marched behind the banners: "Benno Ohnesorg — murdered by the police."', 'You were picked up in a police kettle and booked.'), QUIET('You signed the petition.')] },
      1968: { title: 'Easter 1968', text: 'Rudi Dutschke has been shot in the head on the Kurfürstendamm. Students blame the Springer papers and are blockading their printing works; in May the Bundestag passes the Emergency Acts.', options: [O('springer', '🚫 Blockade the Springer presses', 'Riot police, prosecutions', 0.35, 5, 'You lay down in front of the Bild delivery vans.', 'You were charged with breach of the peace.'), QUIET('You went to the teach-ins.')] },
    },
  },
  moratoriumAU: {
    name: 'the movement against conscription and the war', short: 'the Moratorium', icon: '☮️', where: ['AU'], from: 1965, to: 1972, who: () => null, gate: (s) => hap(s, 'vietnamWar'),
    won: [1972, 'In December 1972 the new Whitlam government ended conscription, freed the draft resisters and brought the last troops home.'],
    events: {
      1965: { title: 'Save Our Sons', text: 'Twenty-year-olds are being called up by a birthday ballot, and conscripts can be sent to Vietnam. Mothers have founded Save Our Sons and stand outside the barracks.', options: [O('vigil', '🕯️ Stand vigil with Save Our Sons', 'Some went to prison for handing out leaflets', 0.1, 3, 'You stood outside the induction centre with a placard.', 'You were fined for leafleting at the barracks.'), QUIET('You wrote to the Minister.')] },
      1970: { title: 'The Moratorium', text: '8 May: a hundred thousand people are marching through Melbourne behind Jim Cairns; the city has stopped.', options: [O('sit', '🛑 Sit down in Bourke Street', 'Police, but it was peaceful', 0.05, 4, 'You sat down in the middle of the city with seventy thousand others.'), QUIET('You marched in your own town.')] },
    },
  },
  aamGB: {
    name: 'the Anti-Apartheid Movement', short: 'the AAM', icon: '✊', where: ['GB'], from: 1960, to: 1994, who: () => null,
    won: [1994, 'South Africa has voted as one nation. The Anti-Apartheid Movement winds itself up, its work done.'],
    events: {
      1970: { title: 'Stop the Seventy Tour', text: 'The all-white Springbok cricket team is due in the summer. Last winter protesters dug up pitches and ran onto the rugby grounds; now the Stop the Seventy Tour campaign is threatening to wreck every match.', options: [O('pitch', '🏏 Run onto the pitch', 'Stewards, police, the magistrates', 0.4, 5, 'You ran onto the field at the rugby with a banner. In May the cricket tour was called off.', 'You were fined for a breach of the peace.'), QUIET('You picketed the ground outside.')] },
      1976: { title: 'Boycott Barclays', text: 'Students are closing their accounts at Barclays, the biggest bank in South Africa, and boycotting Outspan oranges and Cape apples.', options: [O('boycott', '🍊 Boycott and picket', 'Your bank manager is unamused', 0.01, 2, 'You closed your account and never bought a Cape apple again. In 1986 Barclays pulled out of South Africa.'), QUIET('You stopped buying Outspan.')] },
      1988: { title: 'Mandela at Seventy', text: 'June: seventy thousand at Wembley and six hundred million watching on television for Nelson Mandela\'s seventieth birthday. A Freedom March is walking from Glasgow to London.', options: [O('march', '🎶 Walk the last miles of the Freedom March', 'Sore feet', 0, 3, 'You walked into Hyde Park with the marchers to a quarter of a million people.'), QUIET('You watched the concert on the BBC.')] },
      1990: { title: 'Free', text: '11 February: Mandela has walked out of Victor Verster prison, fist raised. Trafalgar Square, outside South Africa House, is full.', options: [O('square', '🎉 Dance in Trafalgar Square', '', 0, 2, 'You danced outside South Africa House, where the picket had stood for years.')] },
    },
  },
  aamUS: {
    name: 'the anti-apartheid divestment movement', short: 'the divestment movement', icon: '✊', where: ['US'], from: 1977, to: 1994, who: () => null,
    won: [1994, 'South Africa has voted as one nation, and Mandela is President.'],
    events: {
      1985: { title: 'The Embassy and the Shanties', text: 'Since Thanksgiving the Free South Africa Movement has been sitting in at the South African embassy and getting arrested on purpose. On campuses students are building shanty towns until their universities sell their South African stock.', options: [O('embassy', '🏛️ Get arrested at the embassy', 'Booked, then released', 0.7, 5, 'You sat down outside the South African embassy on Massachusetts Avenue and waited for the police.', 'You were arrested and booked, like the congressmen before you.'), O('shanty', '🏚️ Build a shanty on the quad', 'Disciplinary hearings', 0.1, 3, 'You slept in a shanty on the quad through the winter. Your university divested.')] },
      1986: { title: 'Sanctions', text: 'Congress has passed the Comprehensive Anti-Apartheid Act. The President has vetoed it, and the vote to override is coming.', options: [O('lobby', '📞 Phone and lobby every senator', '', 0, 3, 'You phoned and lobbied. On 2 October the Senate overrode the veto.'), QUIET('You wrote one letter.')] },
    },
  },
  hart: {
    name: 'Halt All Racist Tours', short: 'HART', icon: '🏉', where: ['NZ'], from: 1969, to: 1981, who: () => null,
    events: {
      1981: { title: 'The Springbok Tour', text: 'The Springboks are touring, and the country is split down the middle. At Hamilton on 25 July protesters have torn down the fence and taken the pitch; the game has been called off.', options: [O('pitch', '🏉 Take the pitch', 'The Red Squad\'s batons', 0.4, 6, 'You were on the pitch at Rugby Park when the game was called off; the crowd outside the gates wanted to kill you.', 'You were arrested and charged with unlawful assembly.'), O('helmet', '⛑️ March in a motorcycle helmet', 'Molesworth Street, the batons', 0.25, 4, 'You marched with a helmet and a shield made of a rubbish-bin lid. The Red Squad charged at Molesworth Street.', 'You were arrested at the Auckland test, with flour bombs falling on Eden Park.'), O('no', '🏉 Go to the game', 'Your rugby club expects it', 0, 0, 'You went to the game. Some friendships never recovered.')] },
    },
  },
  udf: {
    name: 'the United Democratic Front', short: 'the UDF', icon: '✊', where: ['ZA'], from: 1983, to: 1991, who: () => null, gate: (s) => hap(s, 'apartheid'),
    severity: (s) => (groupHere(s) === 'white' ? 'harsh' : 'repressive'),
    won: [1990, 'Mandela walked out of prison on 11 February 1990 and the bans are lifted. The UDF will disband in 1991, its job done.'],
    events: {
      1983: { title: 'Mitchells Plain', text: '20 August: a thousand organisations — civics, churches, unions, students, the End Conscription Campaign — have come together at Mitchells Plain against the new constitution. "Apartheid divides, the UDF unites."', options: [O('launch', '✊ Go to the launch', 'Special Branch will photograph everyone', 0.05, 4, 'You were in the hall at Mitchells Plain when twelve thousand people sang Nkosi Sikelel\' iAfrika.'), QUIET('You signed the million-signature campaign.')] },
      1985: { title: 'The State of Emergency', text: 'The townships are in revolt: rent boycotts, school boycotts, street committees. The government has declared a state of emergency: detention without trial, troops in the townships.', options: [O('street', '🏘️ Organise a street committee', 'Detention without trial', 0.4, 7, 'You organised your street: the boycott, the defence committee, the funerals that became rallies.', 'The security police took you at 3 a.m. You were held for months without charge at John Vorster Square.'), QUIET('You kept the boycott and hid a comrade for a night.')] },
      1989: { title: 'The Defiance Campaign', text: 'The UDF is banned, so the Mass Democratic Movement is defying the bans openly: walking into "whites only" hospitals and beaches. On 13 September thirty thousand are marching in Cape Town, led by Archbishop Tutu, and the police are letting them.', options: [O('beach', '🏖️ Walk onto a "whites only" beach', 'Whips and dogs, still', 0.3, 5, 'You walked onto the beach with the others and sat down on the sand.', 'The police came with dogs and sjamboks; you were arrested under the emergency regulations.'), O('march', '🕊️ March in Cape Town', 'Peaceful, this time', 0.03, 3, 'You marched in Cape Town with thirty thousand people, and the police did not stop you. Everyone knew something had changed.')] },
    },
  },
  solidarity: {
    name: 'underground Solidarity', short: 'Solidarność', icon: '✌️', where: ['PL'], from: 1982, to: 1989, who: () => null,
    won: [1989, 'The Round Table, then the election of 4 June 1989: Solidarity won every seat it was allowed to contest, and in September Poland had its first non-communist prime minister since the war.'],
    events: {
      1982: { title: 'The Thirty-First of August', text: 'Martial law, the union delegalised, its leaders interned. On the second anniversary of the Gdańsk accords the underground has called people into the streets of sixty cities.', options: [O('streets', '✌️ Go into the streets', 'ZOMO riot police, gas, internment', 0.4, 6, 'You marched with the V-sign raised while the ZOMO came at you with gas.', 'You were taken in, held for forty-eight hours, beaten and released.'), O('press', '🖨️ Run an underground press', 'Prison if they find it', 0.25, 6, 'You printed Tygodnik Mazowsze on a hidden duplicator in a cellar.', 'The SB found the press. You were charged.'), QUIET('You wore a resistor on your lapel and switched the TV off at the news.')] },
      1984: { title: 'Father Jerzy', text: 'Father Jerzy Popiełuszko, the priest of the Masses for the Homeland, has been abducted and murdered by security officers. A quarter of a million people are at his funeral.', options: [O('funeral', '⛪ Go to the funeral', 'Your face on an SB photograph', 0.05, 3, 'You stood in the crowd outside St Stanisław Kostka in silence.'), QUIET('You lit a candle in the window.')] },
      1988: { title: 'The Strikes', text: 'Prices are up forty per cent. The young workers at Nowa Huta and the Lenin Shipyard are striking again, demanding Solidarity back.', options: [O('strike', '🏭 Strike with them', 'The sack, or worse', 0.3, 6, 'You occupied the works with the young workers. In the autumn the government asked to talk.', 'You were sacked and your name put on the list.'), QUIET('You carried food to the strikers.')] },
      1989: { title: 'The Vote', text: 'After the Round Table: a semi-free election on 4 June. Every Solidarity candidate is on a poster with Wałęsa.', options: [O('campaign', '📋 Campaign for the Citizens\' Committee', '', 0, 4, 'You put up posters and ran a polling station. Solidarity won all 161 Sejm seats it could contest, and 99 of the 100 in the Senate.')] },
    },
  },
  gdr1989: {
    name: 'the peaceful revolution', short: 'the opposition', icon: '🕯️', where: ['DE'], from: 1989, to: 1989, who: () => null, gate: (s) => inGDR(s),
    won: [1989, 'The Wall is open. Within a year there will be one Germany.'],
    events: {
      1989: [
        { title: 'Monday Prayers', text: 'Every Monday after the peace prayers at the Nikolaikirche in Leipzig, the crowds are bigger: "We are the people!" On 9 October seventy thousand are going, and the Stasi have told hospitals to stock blood.', options: [O('march', '🕯️ Walk the ring road with a candle', 'Nobody knows if they will shoot', 0.3, 7, 'You walked round the ring with a candle in one hand. They did not shoot. After that night, everyone knew.', 'You were pulled out of the crowd and held overnight in a garage by the Volkspolizei.'), O('forum', '📝 Sign the call of the Neues Forum', 'A file at the Stasi', 0.2, 5, 'You signed your name and address under the Neues Forum\'s founding call.', 'The Stasi came to your workplace.'), QUIET('You stayed home and watched West German television.')] },
        { title: 'The Ninth of November', text: 'A Politburo spokesman has said, by mistake, that the borders are open "immediately". Crowds are at the checkpoints.', options: [O('wall', '🧱 Go to the Wall', '', 0, 2, 'You walked through Bornholmer Straße with thousands, crying, and a stranger in the West gave you a beer.')] },
      ],
    },
  },
  velvet: {
    name: 'the Velvet Revolution', short: 'Civic Forum', icon: '🔑', where: ['CZ', 'SK'], from: 1989, to: 1989, who: () => null,
    won: [1989, 'On 29 December Václav Havel was elected President. It took six weeks, and nobody died.'],
    events: {
      1989: [
        { title: 'Národní třída', text: '17 November: a permitted student march in Prague has been trapped by riot police on Národní třída and beaten. The theatres are on strike; Civic Forum (and in Bratislava, Public Against Violence) has been founded.', options: [O('square', '🔑 Go to Wenceslas Square and jingle your keys', 'Half a million people', 0.05, 5, 'You stood on Wenceslas Square every night with half a million people, jingling your keys: time to go.'), QUIET('You stayed home and listened to Radio Free Europe.')] },
        { title: 'The General Strike', text: '27 November: a two-hour general strike across the whole country.', options: [O('strike', '🏭 Down tools at noon', '', 0.02, 3, 'At noon the sirens went and the whole country stopped. Within days the Party gave up its leading role.')] },
      ],
    },
  },
  romania1989: {
    name: 'the Romanian revolution', short: 'the revolution', icon: '🇷🇴', where: ['RO'], from: 1989, to: 1989, who: () => null,
    severity: () => 'repressive',
    won: [1989, 'Ceaușescu fled by helicopter on 22 December and was shot on Christmas Day. More than a thousand people died in those ten days.'],
    events: {
      1989: [
        { title: 'Timișoara', text: '16 December: people in Timișoara are protecting a Hungarian pastor, László Tőkés, from eviction. Now the whole city is out, and the army and the Securitate are shooting.', options: [O('stand', '🔥 Stand in Opera Square', 'Live fire', 0.25, 7, 'You stood in Opera Square while the shooting went on in the streets around.', 'You were taken by the Securitate and beaten in a cellar for three days.'), QUIET('You kept indoors with the lights off.')] },
        { title: 'The Rally', text: '21 December: Ceaușescu\'s rally in Bucharest, broadcast live, and the crowd has started booing. He stopped mid-sentence. By night there are barricades in University Square.', options: [O('barricade', '🧱 Hold the barricade at University Square', 'Tanks, at night', 0.25, 8, 'You held the barricade at University Square through the night of shooting. In the morning the army changed sides.', 'You were arrested at the barricade in the night and released when the regime fell.'), QUIET('You watched the live broadcast go blank.')] },
      ],
    },
  },
};

// Only men of draft age carried draft cards, or could resist the draft.
for (const [y, id] of [[1965, 'card'], [1969, 'resist']]) MOVEMENTS.antiwarUS.events[y].options.find((o) => o.id === id).draftAge = true;
const draftAge = (s) => s.character.gender === 'male' && s.character.age >= 18 && s.character.age <= 26;

/** How hard the state comes down here: 'open' | 'harsh' | 'repressive'. */
export function severityHere(state, mv) {
  const s = mv?.severity?.(state);
  if (s) return s;
  return repressive(state) ? 'repressive' : 'open';
}

const live = (state, mv, y) => mv.where.includes(cc(state)) && y >= mv.from && y <= mv.to && (!mv.gate || mv.gate(state));
/** Why you can't join this movement here and now, or null. */
export function joinBar(state, id) {
  const mv = MOVEMENTS[id];
  const y = yearNow(state);
  if (!mv) return 'No such movement';
  if (state.character.age < 14) return 'Too young';
  if (!live(state, mv, y)) return 'Not here, not now';
  if (state.protest?.member) return 'You are already in a movement';
  if ((state.protest?.past ?? []).some((p) => p.id === id)) return 'You have been part of it already';
  return mv.who(state);
}
/** Movements you could join here this year. */
export const movementsNow = (state) => Object.keys(MOVEMENTS).filter((id) => !joinBar(state, id));
export const protestOf = (state) => (state.protest ??= { member: null, past: [], asked: {} });

function eventFor(mv, y, step = 0) {
  const e = mv.events?.[y];
  if (!e) return null;
  return Array.isArray(e) ? e[step] ?? null : step === 0 ? e : null;
}

function ask(ctx, id, step) {
  const { state } = ctx;
  const mv = MOVEMENTS[id];
  const e = eventFor(mv, yearNow(state), step);
  if (!e) return false;
  const sev = severityHere(state, mv);
  ctx.prompt({ type: 'protestMovements.moment', icon: mv.icon, title: e.title, text: e.text, data: { id, step }, options: [
    ...e.options.filter((o) => !o.draftAge || draftAge(state)).map((o) => ({ id: o.id, label: o.label, ...(o.hint ? { hint: o.hint } : {}), ...(o.risk >= 0.35 || (sev === 'repressive' && o.risk >= 0.2) ? { tone: 'danger' } : {}) })),
    ...(e.options.some((o) => o.id === 'no' || o.id === 'quiet') ? [] : [{ id: 'away', label: '🏠 Not this time' }]),
  ] });
  return true;
}

function leave(state, outcome) {
  const P = protestOf(state);
  const m = P.member;
  if (!m) return;
  P.past = [...P.past, { id: m.id, since: m.since, until: yearNow(state), arrests: m.arrests, standing: m.standing, outcome }].slice(-8);
  P.member = null;
}

/** An arrest, by the rules of the place. */
function arrest(ctx, mv, o) {
  const { state, rng } = ctx;
  const m = protestOf(state).member;
  m.arrests += 1;
  const sev = severityHere(state, mv);
  ctx.log(o.arrestLog ?? 'You were arrested.', '🚓', 'bad');
  ctx.stat('stress', 8);
  if (sev === 'open') return commitOffense(ctx, { offenseId: 'disorderly', caught: true, evidence: 0.9, context: `protesting with ${mv.short}` });
  ctx.stat('health', -rng.int(3, 12));
  const job = state.career?.job;
  if (sev === 'harsh') {
    if (job && rng.chance(0.35)) ctx.emit('career:resign', { reason: `Fired after your arrest with ${mv.short}`, fired: true });
    return commitOffense(ctx, { offenseId: 'disorderly', caught: true, evidence: 0.9, context: `protesting with ${mv.short}` });
  }
  // Repressive: the file, the job, the passport, and for organisers the courts.
  const reg = regimeHere(state);
  state.regime ??= { songbun: null, dissent: 0, reported: 0, sanctioned: null, travelBan: false };
  state.regime.dissent = (state.regime.dissent ?? 0) + 1;
  if (reg.exit && reg.exit !== 'free') state.regime.travelBan = true;
  if (job && rng.chance(0.5)) {
    const pid = job.professionId;
    ctx.emit('career:resign', { reason: `Dismissed as politically unreliable (${mv.short})`, fired: true });
    (state.workLife ??= { references: {} }).blacklist = { professionId: pid, until: state.character.age + 8 };
    ctx.log(cc(state) === 'PL' ? 'You were sacked with a "wolf ticket": no state employer will take you on.' : 'You were dismissed, and your file follows you: no state employer will take you on.', '📋', 'bad');
  }
  if (m.standing >= 15 || m.arrests >= 2) {
    state.legal.flags ??= {};
    state.legal.flags.persecuted = cc(state);
    if (rng.chance(0.35)) return commitOffense(ctx, { offenseId: 'antiState', caught: true, evidence: 0.85, context: `organising for ${mv.short}` });
    ctx.log('They told you that next time it would be prison. Friends say you should get out while you can.', '👁️', 'warn');
  }
  return undefined;
}

export const ProtestMovementsResolvers = {
  invite(ctx, data, optionId) {
    const { state } = ctx;
    const mv = MOVEMENTS[data.id];
    if (!mv) return;
    if (optionId === 'join') {
      if (joinBar(state, data.id)) return;
      protestOf(state).member = { id: data.id, since: yearNow(state), standing: 0, arrests: 0 };
      ctx.log(`You joined ${mv.name}.`, mv.icon, 'milestone');
      ask(ctx, data.id, 0);
      return;
    }
    if (optionId === 'sympathise') return ctx.log(`You gave money to ${mv.short} and kept your name off its lists.`, mv.icon, 'info');
    ctx.log(`You kept out of ${mv.short}.`, '🏠', 'info');
  },
  moment(ctx, data, optionId) {
    const { state, rng } = ctx;
    const m = protestOf(state).member;
    const mv = MOVEMENTS[data.id];
    if (!m || !mv || m.id !== data.id) return;
    const e = eventFor(mv, yearNow(state), data.step);
    const o = e?.options.find((x) => x.id === optionId);
    if (o) {
      m.standing += o.standing;
      if (o.log) ctx.log(o.log, mv.icon, o.standing >= 5 ? 'milestone' : 'info');
      if (o.standing >= 6) ctx.emit('fame:buzz', { amount: 2 });
      if (o.id === 'resist') {
        // A draft resister's exile (world/Exile.js picks it up abroad).
        state.legal.flags ??= {};
        state.legal.flags.exileFrom = cc(state);
        leave(state, 'exile');
        return flee(ctx, 'CA', { why: 'draft resistance', reason: 'You crossed into Canada with a duffel bag. There is a warrant for you at home; Toronto is full of others like you.' });
      }
      const mult = { open: 1, harsh: 1.2, repressive: 1.1 }[severityHere(state, mv)];
      if (o.risk && rng.chance(Math.min(0.95, o.risk * mult))) arrest(ctx, mv, o);
    } else ctx.log('You sat this one out.', '🏠', 'info');
    if (!state.legal?.incarceration && protestOf(state).member) ask(ctx, data.id, (data.step ?? 0) + 1);
  },
};

export const ProtestMovementsActions = {
  join(ctx, id) {
    const why = joinBar(ctx.state, id);
    if (why) return ctx.toast(why, 'warn');
    ProtestMovementsResolvers.invite(ctx, { id }, 'join');
  },
  leave(ctx) {
    const m = protestOf(ctx.state).member;
    if (!m) return;
    leave(ctx.state, 'left');
    ctx.log(`You stepped back from ${MOVEMENTS[m.id]?.short ?? 'the movement'}.`, '🕊️', 'info');
  },
};

export const ProtestMovementsModule = {
  id: 'protestMovements',
  order: 40.6,
  actions: ProtestMovementsActions,
  resolvers: ProtestMovementsResolvers,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.character.age < 14) return;
    const P = protestOf(state);
    const y = yearNow(state);
    const m = P.member;
    if (m) {
      const mv = MOVEMENTS[m.id];
      if (!mv) { P.member = null; return; }
      if (mv.won && y >= mv.won[0] && !m.triumph) {
        m.triumph = y;
        ctx.stat('happiness', 12);
        ctx.emit('fame:buzz', { amount: Math.min(12, 2 + Math.round(m.standing / 4)) });
        if (state.politics) state.politics.recognition = Math.min(100, (state.politics.recognition ?? 0) + Math.min(15, Math.round(m.standing / 2)));
        ctx.log(`${mv.won[1]} You were part of it${m.arrests ? `, and have the arrest record to prove it` : ''}.`, '🏆', 'milestone');
      }
      if (!mv.where.includes(cc(state))) { leave(state, 'abroad'); return ctx.log(`Abroad, you followed ${mv.short} in the papers.`, mv.icon, 'info'); }
      if (y > mv.to || (mv.won && y > mv.won[0])) { leave(state, m.triumph ? 'won' : 'ended'); return ctx.log(m.triumph ? `${mv.short[0].toUpperCase()}${mv.short.slice(1)} is history now, and so are you, a little.` : `${mv.short[0].toUpperCase()}${mv.short.slice(1)} wound down. You still have the badge.`, mv.icon, 'info'); }
      if (state.legal?.incarceration || state.prompts.some((p) => p.type?.startsWith('protestMovements.'))) return;
      if (!ask(ctx, m.id, 0)) {
        m.standing += 1;
        ctx.log(`A year with ${mv.short}: meetings, leaflets, the newsletter.`, mv.icon, 'info');
      }
      return;
    }
    if (state.legal?.incarceration || state.prompts.some((p) => p.type?.startsWith('protestMovements.'))) return;
    const rng = rngOf(state, y);
    // An invitation, once per movement, in a year when something is happening.
    const id = movementsNow(state).find((k) => !P.asked[k] && MOVEMENTS[k].events?.[y]);
    if (!id || !rng.chance(0.6)) return;
    P.asked[id] = y;
    const mv = MOVEMENTS[id];
    const sev = severityHere(state, mv);
    ctx.prompt({ type: 'protestMovements.invite', icon: mv.icon, title: `Join ${mv.short}?`, text: `A friend is in ${mv.name}. ${eventFor(mv, y).text}`, data: { id }, options: [
      { id: 'join', label: `${mv.icon} Join`, hint: sev === 'repressive' ? 'Your job, your passport, perhaps your freedom' : sev === 'harsh' ? 'The police here do not play by the rules' : 'A record, perhaps' , ...(sev !== 'open' ? { tone: 'danger' } : {}) },
      { id: 'sympathise', label: '🤝 Give money, quietly' },
      { id: 'no', label: '🏠 Keep out of it' },
    ] });
  },
};
