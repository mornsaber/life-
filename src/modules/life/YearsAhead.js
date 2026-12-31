/**
 * The years after today (2027 on). SPECULATION: none of this is history. A life can run past the
 * present, and the world's big turns are History.js's "loose futures" (aiWave, selfDriving,
 * climateTipping, longevity...). This module only adds everyday texture that follows trends already
 * under way: technology spreading from the few to the many, ageing societies and rising pension
 * ages, adapting to heat, floods and dearer insurance, and software and machines reshaping jobs.
 *
 * Rules kept here on purpose: no named or dated real-world events, no real people, no invented
 * laws or products. Every line is generic and could be wrong in detail; it says what a trend would
 * feel like, not what happened. Lines that depend on a loose future wait for that future to arrive
 * in this world (futureOn).
 *
 * One line a year, by chance (now and then two), each once a life (a few seasonal ones may come back after
 * some years). The first year past the present says plainly that the history books end here.
 *
 * state.yearsAhead = { seen: { [id]: year } }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT, futureOn } from '../world/Eras.js';

const cc = (s) => s.character.countryId ?? 'US';
const rngOf = (s) => new Random((((s.world?.seed ?? 5) * 4987) ^ ((s.character.birthYear ?? 1990) * 53 + s.character.age * 271 + 0x7a1)) >>> 0);
const working = (s) => Boolean(s.career?.job);

// Speculation: groupings by today's circumstances, used only to choose which trend fits.
const RICH = ['US', 'CA', 'GB', 'IE', 'FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'AT', 'CH', 'SE', 'NO', 'DK', 'FI', 'IS', 'AU', 'NZ', 'JP', 'KR', 'TW', 'SG', 'IL', 'AE', 'QA', 'SA', 'KW', 'LU', 'CZ', 'SI', 'EE', 'PL', 'HU', 'GR'];
const AGEING = ['JP', 'KR', 'TW', 'IT', 'ES', 'PT', 'GR', 'DE', 'AT', 'PL', 'HU', 'CZ', 'BG', 'RO', 'HR', 'FI', 'CN', 'RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'SI', 'TH', 'CU', 'FR', 'NL', 'BE', 'CH', 'SE', 'DK', 'NO', 'GB', 'CA'];
const HOT = ['IN', 'PK', 'BD', 'EG', 'SA', 'AE', 'QA', 'KW', 'IQ', 'IR', 'NG', 'ML', 'NE', 'SD', 'MX', 'US', 'AU', 'ES', 'IT', 'GR', 'TR', 'PT', 'TH', 'VN', 'PH', 'ID', 'BR', 'IL', 'JO', 'MA', 'DZ', 'TN'];
const LOW_COAST = ['NL', 'BD', 'VN', 'ID', 'PH', 'EG', 'NG', 'TH', 'MV', 'FJ', 'US', 'GB', 'BE', 'DK', 'IT', 'CN', 'JP', 'KR', 'MZ', 'GY', 'SR'];
const FIRE = ['US', 'CA', 'AU', 'GR', 'PT', 'ES', 'TR', 'IT', 'CL', 'FR', 'ZA', 'IL'];
const rich = (c) => RICH.includes(c);

/** [id, when(s, y, c, a), text, icon, stats, repeatAfter?] — all speculative (see header). */
export const AHEAD = [
  /* Technology spreading */
  ['assistant', (s, y, c, a) => a >= 12, 'Nearly everyone you know asks an AI assistant before they ask a person: about a rash, a recipe, a rental contract, a row with a friend.', '💬', {}],
  ['cashGone', (s, y, c, a) => a >= 14 && y >= 2029, 'Fewer and fewer places take cash. The last bank branch in your part of town has closed; the old man who lives below you still keeps notes in a biscuit tin.', '💳', {}],
  ['screenDoctor', (s, y, c, a) => a >= 18 && y >= 2028, 'Most of your appointments with the doctor are on a screen now. A nurse comes by for the blood tests, and the pharmacy delivers.', '🩺', {}],
  ['evStreet', (s, y, c, a) => rich(c) && y >= 2033 && a >= 16, 'On your street the petrol cars are the odd ones out now. The old filling station has become a row of chargers and a coffee bar.', '🔌', {}],
  ['scooters', (s, y, c, a) => !rich(c) && y >= 2032 && a >= 14, 'Electric motorbikes and three-wheelers have taken over the roads in town: quieter, and the air is a little better on a still day.', '🛵', {}],
  ['solarRoofs', (s, y, c, a) => y >= 2030 && a >= 18, (s) => (rich(cc(s)) ? 'Half the roofs in your neighbourhood have solar panels, and the houses with batteries kept their lights on in the last power cut.' : 'Solar panels and a battery have replaced the diesel generator in your district; the shop at the corner charges phones for a coin.'), '☀️', {}],
  ['translate', (s, y, c, a) => a >= 14 && y >= 2029, 'Earbuds that translate as people speak are cheap now. Your neighbour from abroad talks to the whole street, a half-second behind.', '🎧', {}],
  ['robotsPavement', (s, y, c, a) => rich(c) && y >= 2035 && a >= 10, 'Small delivery robots trundle along the pavement, stop at the kerb and wait for the lights. Children kick them; dogs bark at them.', '🤖', {}],
  ['oldPhone', (s, y, c, a) => a >= 70, 'Your grandchildren laugh at the way you hold your phone, and set it up for you again every time it updates itself.', '📱', {}],

  /* Ageing societies */
  ['pensionAge', (s, y, c, a) => (rich(c) || AGEING.includes(c)) && a >= 35 && a <= 62, 'The pension age has been put up again. You will be working longer than your parents did, and your children longer than you.', '⏳', { stress: 2 }],
  ['schoolShut', (s, y, c, a) => AGEING.includes(c) && a >= 25, 'The primary school you went to has closed for want of children. The building is a day centre for the old now.', '🏫', { happiness: -1 }],
  ['careAbroad', (s, y, c, a) => (rich(c) || AGEING.includes(c)) && a >= 40, 'The care home at the end of your road is staffed mostly by people from abroad, and there is still a waiting list for a bed.', '🧓', {}],
  ['grandAlone', (s, y, c, a) => AGEING.includes(c) && a >= 30, 'In your building there are more old people living alone than children. A volunteer knocks on their doors once a week.', '🚪', {}],
  ['stillWorking', (s, y, c, a) => a >= 66 && working(s), 'You are well past the age your grandparents retired, and still at work. So are half the people your age you know.', '👓', {}],
  ['careRobot', (s, y, c, a) => (rich(c) || ['CN'].includes(c)) && a >= 55 && y >= 2036, 'A care home you visited has machines that help lift the residents and remind them of their pills. The staff say it saves their backs; the residents say it isn\'t company.', '🦾', {}],

  /* Living with the heat, the water and the insurers */
  ['heatSummer', (s, y, c, a) => HOT.includes(c), 'Another summer of record heat: the schools shut on the worst days, outdoor work stopped at noon, and the cooling centres stayed open all night.', '🌡️', { health: -1, stress: 2 }, 6],
  ['aircon', (s, y, c, a) => ['IN', 'PK', 'BD', 'NG', 'EG', 'ID', 'VN', 'PH', 'BR', 'MX'].includes(c) && a >= 18, 'An air conditioner has gone from a luxury to something nearly every family on your street saves for. On the hottest nights the power cuts out.', '❄️', {}],
  ['insurance', (s, y, c, a) => rich(c) && a >= 25, 'Your home insurance has doubled. The insurer has redrawn its flood maps, and your street is on the wrong side of the line.', '🏠', { stress: 3 }, 8],
  ['seaWall', (s, y, c, a) => LOW_COAST.includes(c) && a >= 12, 'They are raising the sea wall again along the front; the engineers talk about the next fifty years as if they were next week.', '🌊', {}],
  ['flood', (s, y, c, a) => a >= 8, 'A week of rain like no one remembers: the river came over the road, the ground floor of the school flooded, and the clear-up took the summer.', '🌧️', { stress: 2 }, 9],
  ['smoke', (s, y, c, a) => FIRE.includes(c) && a >= 6, 'Smoke from the fires drifted over for days: an orange sky at noon, masks on the bus, and the children kept inside at break.', '🔥', { health: -1 }, 7],
  ['waterRules', (s, y, c, a) => a >= 16, 'Water restrictions all summer: no hoses, timed showers, and a neighbour reported for filling a paddling pool.', '🚰', {}, 8],
  ['newCrops', (s, y, c, a) => a >= 20 && /farm|agri|rural/i.test(`${s.career?.job?.professionId ?? ''} ${s.character.regionId ?? ''}`), 'The farmers around you have switched to crops and breeds that stand the heat; your grandfather would not recognise half the fields.', '🌾', {}],
  ['shadeTrees', (s, y, c, a) => a >= 10 && y >= 2030, 'The council has planted trees along every street and painted the school roof white. In August you walk on the shady side, like everyone.', '🌳', {}],

  /* Software and machines at work */
  ['jobRewritten', (s, y, c, a) => working(s), 'Your job description was rewritten around the software: half of what you used to do, you now check rather than do.', '🧾', { stress: 1 }],
  ['retrain', (s, y, c, a) => working(s) && a >= 30 && a <= 60 && y >= 2029, 'Your employer paid for a retraining course: six evenings of learning to work alongside the new systems, and a certificate nobody asks to see.', '🎓', { smarts: 1 }],
  ['checkout', (s, y, c, a) => rich(c) && a >= 10 && y >= 2030, 'There isn\'t a cashier left at the supermarket: you walk out and the cameras bill you. One woman in a tabard is there to help the old.', '🛒', {}],
  ['gig', (s, y, c, a) => a >= 18 && a <= 40, 'Half your friends have two or three jobs at once, found and paid through apps, and none of them with a pension.', '📲', {}],
  ['aiFriends', (s, y, c, a) => futureOn(s, 'aiWave') && a >= 20, 'Since the machines took on so much office work, people you know have gone back to training as electricians, nurses and plumbers: jobs with hands.', '🔧', {}],
  ['driverless', (s, y, c, a) => futureOn(s, 'selfDriving') && a >= 12, 'Taxis with no one at the wheel are ordinary now. The first time felt like a fairground ride; the tenth felt like nothing.', '🚕', {}],
  ['robotsWarehouse', (s, y, c, a) => futureOn(s, 'humanoidRobots') && a >= 16, 'Robots on two legs unload the lorries at the depot by your house, through the night, with the lights off.', '🦿', {}],
  ['hotter', (s, y, c, a) => futureOn(s, 'climateTipping') && a >= 12, 'People talk about the weather differently now: not "nice day" but "how bad will it be this year".', '🌡️', {}],
  ['longLives', (s, y, c, a) => futureOn(s, 'longevity') && a >= 50, 'Your doctor talks about your nineties as if they were a plan, not a hope.', '💊', {}],
  /* Everyday life, a little further on */
  ['remoteDays', (s, y, c, a) => working(s) && rich(c), 'You go into the office two days a week; on the other days the morning trains are half empty and the sandwich shop has shut.', '🏡', {}],
  ['heatPump', (s, y, c, a) => rich(c) && a >= 25 && y >= 2030, 'The old gas boiler has gone; a heat pump hums outside the kitchen window, and the bills come with a chart.', '♨️', {}],
  ['plantMeat', (s, y, c, a) => a >= 14 && y >= 2032, 'Half the "meat" at the supermarket never had a face. Your uncle refuses to eat it, and can\'t tell the difference.', '🍔', {}],
  ['phoneBan', (s, y, c, a) => a >= 25, 'The school has banned phones from the gate to the last bell, and the parents argue about it on their phones.', '📵', {}],
  ['fakeVideo', (s, y, c, a) => a >= 16, 'A video of a neighbour saying things he never said went round the local chat. It took a week to convince people it was made by a machine.', '🎭', {}],
  ['fewBabies', (s, y, c, a) => AGEING.includes(c) && a >= 25, 'Among your friends one child is usual and none is common. The maternity ward at the local hospital has closed; the nearest is an hour away.', '👶', {}],
  ['fevers', (s, y, c, a) => a >= 6, 'Mosquito-borne fevers have turned up in places that never had them. The clinic is handing out nets and the council is spraying the ditches.', '🦟', {}],
  ['grid', (s, y, c, a) => rich(c) && a >= 18, 'The power company messages you when to run the washing machine: cheap when the wind blows, dear on a still evening.', '🌬️', {}],
  ['newNeighbours', (s, y, c, a) => rich(c) && a >= 16, 'New neighbours have come from a country where the summers became too hot to work outside. Their children are top of the class by spring.', '🏘️', {}],
  ['goneJob', (s, y, c, a) => a >= 62, 'The work you trained for in your youth hardly exists any more; you describe it to the grandchildren like a story from another century.', '🗂️', {}],
];

export const YearsAheadModule = {
  id: 'yearsAhead',
  order: 33.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    if (!state.era || y <= PRESENT || !state.character.alive || state.character.age < 6) return;
    const ya = (state.yearsAhead ??= { seen: {} });
    if (!ya.seen.unwritten) {
      ya.seen.unwritten = y;
      ctx.log('From here on no history book can tell you what happens: the years ahead are unwritten.', '📖', 'muted');
      return;
    }
    const rng = rngOf(state);
    if (!rng.chance(0.7)) return;
    const c = cc(state);
    const a = state.character.age;
    const fits = AHEAD.filter(([id, when, , , , again]) => (ya.seen[id] == null || (again && y - ya.seen[id] >= again)) && when(state, y, c, a));
    if (!fits.length) return;
    // Usually one line; now and then a second.
    const picks = rng.shuffle([...fits]).slice(0, rng.chance(0.35) ? 2 : 1);
    for (const [id, , text, icon, stats] of picks) {
      ya.seen[id] = y;
      ctx.log(typeof text === 'function' ? text(state) : text, icon, 'info');
      for (const [k, v] of Object.entries(stats)) ctx.stat(k, v);
    }
  },
};
