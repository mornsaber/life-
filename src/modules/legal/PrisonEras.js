/**
 * Prison as it was lived in its place and year (the facility itself is chosen in LawOfTheDay.js,
 * Unfreedom.js and JusticeSystem.js; the regime is read in PrisonEraRules.js).
 *
 *   Convict lease   the US South after the war: a mine, a turpentine camp, a brickyard; the task,
 *                   the strap, the swamp and the dogs, and fever in the stockade.
 *   Chain gang      the county roads in leg irons, the sweatbox, the work songs, the water boy.
 *   Transportation  New South Wales and Van Diemen's Land (assignment to a settler until 1840, then
 *                   the probation gangs), Western Australia (1850–68: public works at Fremantle);
 *                   the triangle; bolting for the bush, and the places of secondary punishment
 *                   (Norfolk Island to 1855, Port Arthur to 1877).
 *   The bagne       French Guiana: fever, the timber camps, "la belle" (escape by pirogue to
 *                   Venezuela or Dutch Guiana), the solitary cells of Saint-Joseph; doublage on
 *                   release (the law of 1854: under eight years, stay as many again; eight or
 *                   more, for life); repatriation after the law of 1946 closed it (last in 1953).
 *   The Gulag       the norm and the ration, "tufta", the blatnye, a trusty's post indoors; the
 *                   amnesty of March 1953 (ordinary prisoners, not politicals), the strikes at
 *                   Norilsk and Vorkuta (1953) and Kengir (1954); the review commissions of
 *                   1954–56 that freed and rehabilitated the politicals.
 *   Robben Island   for men convicted of political offences, 1962–1991: the lime quarry, the D-group
 *                   letter every six months, study by correspondence with UNISA, hunger strikes;
 *                   freed with the political prisoners in 1990–91.
 *   Supermax        a security housing unit: USP Marion's lockdown (1983), Pelican Bay SHU (1989),
 *                   ADX Florence (1994); to "debrief" or wait; California's hunger strikes (2011,
 *                   2013) and the Ashker v. Brown settlement (2015) that ended indefinite SHU terms.
 *   Riots           Attica (September 1971), Strangeways (April 1990), Lucasville (April 1993):
 *                   where you were when the yard was taken, and what came after (the Woolf Report
 *                   of 1991 that ended slopping out; the Attica settlement of 2000).
 *   Federal time    after 1 November 1987 no federal parole: release at about 85% of the term.
 *
 * Its own random stream. state.prisonEras = { seed, riots: [ids], attica, doublage, robbenStudy }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { ancestryOf } from '../people/Ancestry.js';
import { OFFENSES } from './Offenses.js';
import { release } from './Prison.js';
import { regimeOf, paroleBar } from './PrisonEraRules.js';

const cc = (state) => state.character.countryId ?? 'US';
const pe = (state) => (state.prisonEras ??= { riots: [] });
const rngOf = (state) => {
  const p = pe(state);
  p.seed = ((p.seed ?? (((state.world?.seed ?? 7) * 2246822519) ^ 0x9a15)) * 1664525 + 1013904223) >>> 0;
  return new Random(p.seed);
};
const behave = (inc, n) => { inc.goodBehavior = Math.max(0, (inc.goodBehavior ?? 0) + n); };
const addYears = (inc, n) => { inc.yearsLeft += n; inc.total += n; };
const violentRecord = (state) => (state.legal.record ?? []).some((r) => OFFENSES[r.offenseId]?.violent);

/** Out over the wall, the fence or the sea: a fugitive, far from the law that sent you. */
function escaped(ctx, text) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  state.legal.fugitive = { yearsLeft: inc.yearsLeft, deathRow: false };
  state.legal.incarceration = null;
  ctx.stat('stress', 12);
  ctx.log(text, '🏃', 'warn');
}

/* ------------------------------------------------------------------ */
/* The year inside, by regime                                          */
/* ------------------------------------------------------------------ */
/**
 * Each event: { id, title, text(state, inc), when?(state, inc), options: [{ id, label, hint?, tone?, out }] }.
 * out: { text, health, stress, happiness, smarts, behavior, years, escape: [chance, text, failText], die: [chance, cause] }
 */
const O = (id, label, out, extra = {}) => ({ id, label, out, ...extra });
const TASKS = ['forty tons of coal hand-dug a day', 'a hundred turpentine trees chipped by sundown', 'two thousand bricks moulded and stacked', 'a mile of track bed graded'];
const REGIMES = {
  lease: [
    { id: 'task', title: 'The Day\'s Task', text: (s, inc) => `The camp boss has set the task: ${TASKS[(inc.served ?? 0) % TASKS.length]}. Men who fall short get the strap at night.`, options: [
      O('work', '⛏️ Make the task', { text: 'You made the task, every day, and your hands never healed.', health: -6, behavior: 1 }),
      O('slow', '🐢 Work at a man\'s pace', { text: 'You fell short. The whipping boss used the strap, in front of the others.', health: -10, stress: 6 }, { tone: 'danger' })] },
    { id: 'run', title: 'Two Miles to the Railroad', text: () => 'A man on your chain says the swamp is only two miles across to the railroad, and the dogs can\'t follow in water.', options: [
      O('run', '🏃 Run for it', { escape: [0.12, 'You crossed the swamp in the dark and caught a freight north. You never went back to the state, and never used your name again.', 'The dogs found you by noon. You were brought back in the wagon, beaten, and your time was lengthened.'], years: 2, health: -15 }, { tone: 'danger' }),
      O('stay', '⛓️ Stay on the chain', { text: 'You stayed. He went alone; you never heard what happened to him.', stress: 4 })] },
    { id: 'fever', title: 'Fever in the Stockade', text: () => 'Fever is going through the stockade. The company doctor came once, and left.', options: [
      O('endure', '🤒 Work through it', { text: 'You worked through it, because the sick list cost the company money.', health: -10, die: [0.05, 'Died of fever in a convict lease camp'] }),
      O('nurse', '🫂 Nurse the men on your bunk row', { text: 'You carried water to the men too sick to stand. Not all of them lived.', health: -6, happiness: 2, die: [0.03, 'Died of fever in a convict lease camp'] })] },
  ],
  chaingang: [
    { id: 'sweatbox', title: 'The Sweatbox', text: () => 'You talked back to the road captain. The sweatbox is a tin box in the sun, too small to sit down in.', options: [
      O('sorry', '🙇 Say "yes, Cap\'n" and take it back', { text: 'You took it back. He let you off with a day on bread and water.', stress: 5 }),
      O('silent', '🧱 Say nothing', { text: 'Two days in the box. The others called you a hard man after that.', health: -10, behavior: -1 }, { tone: 'danger' })] },
    { id: 'songs', title: 'The Work Songs', text: () => 'The gang swings its hammers to the songs: a leader calls, the men answer, the hammers fall together.', options: [
      O('sing', '🎶 Sing with them', { text: 'The songs got you through the heat. Years later you still knew every verse.', happiness: 4, stress: -3 }),
      O('quiet', '🤐 Keep quiet and keep time', { text: 'You kept time without a word.', stress: 2 })] },
    { id: 'water', title: 'The Water Boy', text: () => 'The captain needs a water boy: a man trusted off the chain, carrying the bucket and the dipper down the line.', options: [
      O('take', '🪣 Carry the water', { text: 'Off the chain for the first time in a year. The men watched to see whose side you were on.', behavior: 2, health: 3 }),
      O('decline', '⛓️ Stay with the men', { text: 'You stayed on the chain.', stress: 2 })] },
  ],
  transport: [
    { id: 'assigned', when: (s) => yearNow(s) < 1840 && (s.lawDay?.transported?.where ?? 'New South Wales') !== 'Western Australia', title: 'Assigned', text: (s) => `You were assigned as a servant to a settler in ${s.lawDay?.transported?.where ?? 'the colony'}: a hut, rations, and his word against yours before the magistrate.`, options: [
      O('work', '🐑 Work for him and keep your nose clean', { text: 'You worked his land. A good master meant a good word when your ticket of leave came up.', behavior: 2, health: -2 }),
      O('bolt', '🏃 Bolt for the bush', { escape: [0.15, 'You took to the bush with two others, living off what you could steal. A bushranger now, with a price on your head.', 'The mounted police brought you in. The magistrate sent you on to a place of secondary punishment.'], years: 3, health: -12, secondary: true }, { tone: 'danger' })] },
    { id: 'gang', title: 'The Gang', text: (s) => ({ 'Western Australia': 'Public works: the walls of the Convict Establishment at Fremantle, the roads and bridges of the Swan River Colony.', 'Van Diemen\'s Land': 'The probation gangs of Van Diemen\'s Land: clearing, quarrying, road-making, a station in the bush for each stage of good conduct.' }[s.lawDay?.transported?.where] ?? 'The road gang over the Blue Mountains, in irons, sleeping in boxes on wheels.'), options: [
      O('work', '🪨 Do the work', { text: 'Stone by stone. Your conduct record stayed clean.', behavior: 2, health: -4 }),
      O('shirk', '😤 Do as little as the overseer will let you', { text: 'The overseer reported you for idleness. Twenty-five lashes at the triangle.', health: -10, behavior: -2 })] },
    { id: 'triangle', title: 'The Triangle', text: () => 'The overseer has charged you with insolence. The magistrate can order fifty lashes at the triangle.', options: [
      O('take', '🧱 Take it without a sound', { text: 'Fifty lashes, the scourger counting aloud. Your back healed in ridges.', health: -12, stress: 6 }),
      O('beg', '🙏 Plead before the magistrate', { text: 'He halved it, and wrote "insolent" in your record anyway.', health: -6, behavior: -1 })] },
  ],
  bagne: [
    { id: 'belle', title: '"La Belle"', text: () => 'A libéré with a pirogue says he can take three men up the coast to Venezuela, or across the Maroni to Dutch Guiana, for money.', options: [
      O('go', '🛶 Go with him', { escape: [0.18, 'Eleven days at sea and a landing on the Venezuelan coast. You were free, nameless and very far from France.', 'The current turned the boat back. You were caught on the beach and given two years in the silent cells of Saint-Joseph.'], years: 2, health: -12, die: [0.15, 'Drowned escaping from the penal colony of Guiana'], cost: 800 }, { tone: 'danger' }),
      O('stay', '🧱 Stay', { text: 'You stayed. Most who went were caught, or drowned, or killed for their money.', stress: 3 })] },
    { id: 'camp', title: 'The Forest Camp', text: () => 'You have been sent upriver from Saint-Laurent-du-Maroni to a timber camp: a cubic metre of hardwood a day, or no ration.', options: [
      O('work', '🪓 Cut the norm', { text: 'You cut it, most days. Many around you did not, and died of it.', health: -8, behavior: 1 }),
      O('trade', '💱 Make trinkets to sell in town', { text: 'Carved coconuts and butterfly pictures for the guards\' wives. A little money is a little life.', happiness: 3, health: -3 })] },
  ],
  gulag: [
    { id: 'norm', title: 'The Norm', text: () => 'The brigade didn\'t make its norm. The brigadier says the ration will be cut to the punishment "kettle" unless the figures improve.', options: [
      O('push', '🪓 Work harder', { text: 'You made the norm and lost more weight doing it. "It\'s not the small ration that kills, it\'s the big one."', health: -7, behavior: 1 }),
      O('tufta', '📝 Help the brigadier fake the figures', { text: 'Tufta: the timber counted twice. The brigade ate.', health: 2, risk: [0.3, 'The count was checked. Ten days in the punishment cell.', -10] }, { tone: 'danger' })] },
    { id: 'urki', title: 'The Blatnye', text: () => 'The professional criminals who run the barracks want the parcel your family sent: bacon, sugar, warm socks.', options: [
      O('give', '📦 Hand it over', { text: 'You handed it over. You were cold all winter.', happiness: -5, health: -3 }),
      O('fight', '👊 Refuse', { text: 'They beat you, and took it anyway, but now they think twice.', health: -12, stress: 5 }, { tone: 'danger' })] },
    { id: 'trusty', title: 'A Post Indoors', text: () => 'There is a clerk\'s post in the camp office: a trusty\'s job, indoors, out of the frost. Others want it too.', options: [
      O('seek', '🗂️ Try for it', { check: 'smarts', text: 'You got it. A desk by the stove, and the knowledge that you\'d live.', fail: 'Someone with a better patron got it.', health: 8 }),
      O('no', '🧱 Stay with your brigade', { text: 'You stayed in the brigade.', stress: 2 })] },
  ],
  robben: [
    { id: 'quarry', title: 'The Lime Quarry', text: () => 'The lime quarry: picks and shovels in the white glare off the rock, warders above with rifles.', options: [
      O('work', '⛏️ Work', { text: 'Dust in your lungs and the glare in your eyes. Your sight was never quite the same.', health: -5 }),
      O('teach', '📖 Turn the quarry into a classroom', { text: 'Between the warders\' rounds, men taught each other history and economics in whispers. They called the island the University.', smarts: 3, happiness: 3 })] },
    { id: 'study', title: 'Correspondence Courses', text: () => 'Political prisoners may study by correspondence with the University of South Africa, a privilege the authorities give and take away.', options: [
      O('enrol', '🎓 Enrol', { text: 'Course books arrived months late and censored. You studied by the light in the passage.', smarts: 4, study: true }),
      O('no', '🧱 Not this year', { text: 'Not this year.', stress: 1 })] },
    { id: 'letters', title: 'D-Group', text: () => 'As a D-group prisoner you may have one visitor and one letter every six months, censored, sometimes cut to ribbons.', options: [
      O('write', '✉️ Write your letter', { text: 'Five hundred words for six months. You rewrote it a dozen times.', happiness: 3 }),
      O('protest', '✊ Join the demand for reclassification', { text: 'The men pushed together, cell by cell, and over the years the rules eased.', behavior: -1, happiness: 4 })] },
    { id: 'hunger', title: 'A Hunger Strike', text: () => 'The prisoners are planning a hunger strike over the food and the warders\' assaults.', options: [
      O('join', '✊ Join it', { text: 'Days without food, the warders eating in front of you. The worst warders were moved off the section.', health: -6, happiness: 4, behavior: -1 }),
      O('no', '🍲 Keep eating', { text: 'You kept eating, and kept your head down.', stress: 3 })] },
  ],
  supermax: [
    { id: 'shu', title: 'The Hole', text: (s, inc) => `${inc.facility}: twenty-two and a half hours a day in a concrete cell, a slot in the door for meals, an hour alone in a walled yard. To get out early, you can debrief: tell what you know about the gang.`, options: [
      O('debrief', '🗣️ Debrief', { text: 'You debriefed and were moved to a protective unit. Your old friends would kill you on sight now.', leaveShu: true, risk: [0.25, 'Word reached the yard anyway. You were stabbed in a protective-custody unit.', -18] }, { tone: 'danger' }),
      O('wait', '⏳ Do the time', { text: 'Another year in the cell. You talked to the man next door through the vent.', stress: 6, happiness: -4 })] },
  ],
};

function regimeYear(ctx, regime) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  const rng = rngOf(state);
  if (regime === 'lease' && rng.chance(0.03)) return ctx.die('Died in a convict lease camp');
  if (regime === 'supermax') { ctx.stat('stress', 6); ctx.stat('happiness', -5); }
  if (!rng.chance(regime === 'supermax' ? 0.7 : 0.55)) return;
  const pool = REGIMES[regime].filter((e) => !e.when || e.when(state, inc));
  if (!pool.length) return;
  const e = rng.pick(pool);
  ctx.prompt({ type: 'prisonEras.inside', icon: '⛓️', title: e.title, text: e.text(state, inc), data: { regime, id: e.id }, options: e.options.map(({ id, label, hint, tone, out }) => ({ id, label, ...(hint ? { hint } : {}), ...(tone ? { tone } : {}), ...(out.cost ? { hint: 'Everything you have saved, to the boatman' } : {}) })) });
}

function resolveInside(ctx, data, optionId) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  const o = REGIMES[data.regime]?.find((e) => e.id === data.id)?.options.find((x) => x.id === optionId);
  if (!inc || !o) return;
  const out = o.out;
  const rng = rngOf(state);
  if (out.cost) ctx.spend(ctx.today(out.cost), 'Paid for an escape', { allowDebt: true });
  if (out.die && rng.chance(out.die[0])) return ctx.die(out.die[1]);
  if (out.escape) {
    if (rng.chance(out.escape[0])) return escaped(ctx, out.escape[1]);
    addYears(inc, out.years ?? 1);
    behave(inc, -3);
    ctx.stat('health', out.health ?? -8);
    // Norfolk Island (to 1855) and Port Arthur (1830–77): the places of secondary punishment.
    if (out.secondary) inc.facility = state.lawDay?.transported?.where === 'Van Diemen\'s Land' || yearNow(state) >= 1855 ? 'Port Arthur' : 'Norfolk Island';
    return ctx.log(out.escape[2], '🚨', 'bad');
  }
  if (out.check) {
    if (!rng.chance(clamp(state.stats.smarts / 110, 0.15, 0.75))) return ctx.log(out.fail, '🗂️', 'info');
  }
  if (out.risk && rng.chance(out.risk[0])) { ctx.stat('health', out.risk[2]); return ctx.log(out.risk[1], '🚨', 'bad'); }
  for (const k of ['health', 'stress', 'happiness', 'smarts']) if (out[k]) ctx.stat(k, out[k]);
  if (out.behavior) behave(inc, out.behavior);
  if (out.study) pe(state).robbenStudy = (pe(state).robbenStudy ?? 0) + 1;
  if (out.leaveShu) leaveShu(inc);
  ctx.log(out.text, '⛓️', 'info');
}

/* ------------------------------------------------------------------ */
/* Supermax                                                            */
/* ------------------------------------------------------------------ */
function shuName(state) {
  const y = yearNow(state);
  if (state.legal.incarceration.kind === 'federal') return y >= 1994 ? 'ADX Florence, Colorado' : 'USP Marion, Illinois (under permanent lockdown)';
  if (stateIdOf(state) === 'CA') return 'the Security Housing Unit at Pelican Bay';
  return 'the state\'s supermax unit'; // Approximation: most states opened one in the 1990s.
}
function leaveShu(inc) {
  inc.facility = inc.shu?.prev ?? inc.facility;
  delete inc.shu;
}
function supermaxCheck(ctx) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  const y = yearNow(state);
  if (inc.shu) {
    // Ashker v. Brown (September 2015): no more indefinite SHU terms for gang validation in California.
    if (y >= 2015 && /Pelican Bay/.test(inc.facility)) {
      leaveShu(inc);
      return ctx.log('The Ashker v. Brown settlement ended indefinite terms in the SHU for gang validation. You were moved to a general-population yard and saw the sky without a wall around it.', '🌤️', 'good');
    }
    if (y - inc.shu.since >= 3 && (inc.goodBehavior ?? 0) >= 2 && rngOf(state).chance(0.35)) {
      leaveShu(inc);
      return ctx.log('A classification committee stepped you down out of segregation.', '🚪', 'good');
    }
    if ((y === 2011 || y === 2013) && /Pelican Bay/.test(inc.facility)) ctx.log('The SHU went on hunger strike against indefinite isolation; in 2013 some 30,000 prisoners across California refused meals.', '✊', 'info');
    return;
  }
  if (cc(state) !== 'US' || !['state', 'federal', 'private'].includes(inc.kind)) return;
  const from = inc.kind === 'federal' ? 1983 : stateIdOf(state) === 'CA' ? 1989 : 1990;
  if (y < from || !(inc.gang || violentRecord(state))) return;
  if (!rngOf(state).chance(inc.gang ? 0.08 : 0.03)) return;
  const where = shuName(state);
  inc.shu = { since: y, prev: inc.facility };
  inc.facility = where;
  ctx.log(`${inc.gang ? 'Validated as a gang associate on the word of an informant and a drawing in your cell' : 'After a fight on the tier'}, you were sent to ${where}: solitary confinement with no end date.`, '🧱', 'bad');
}

/* ------------------------------------------------------------------ */
/* Riots                                                               */
/* ------------------------------------------------------------------ */
const RIOTS = {
  attica: { year: 1971, here: (s) => cc(s) === 'US' && stateIdOf(s) === 'NY', odds: 0.2, facility: 'Attica Correctional Facility', title: 'Attica',
    text: 'September 1971: the men have taken D Yard and hold guards and civilian workers hostage. Their demands: decent food, more than one shower a week, an end to the beatings, and amnesty. The negotiations are going nowhere.',
    options: [
      O('yard', '✊ Stand with the men in D Yard', { text: 'Four days in the yard. On the fifth morning helicopters dropped tear gas and state troopers came in shooting: 29 prisoners and 10 hostages were killed. Afterwards the guards stripped the men and drove them through a gauntlet of clubs.', die: [0.025, 'Killed in the retaking of Attica'], health: -12, flag: 'yard' }),
      O('guard', '🛡️ Help protect the hostages', { text: 'You were one of the men who stood around the hostages. On the morning of the retaking the bullets came anyway. Afterwards one of them told the inquiry you had kept him alive.', die: [0.025, 'Killed in the retaking of Attica'], health: -10, behavior: 3, flag: 'yard' }),
      O('cell', '🚪 Stay in your block', { text: 'You stayed in your block and listened to the gunfire on the thirteenth of September. Forty-three people died at Attica that week.', stress: 10 })] },
  lucasville: { year: 1993, here: (s) => cc(s) === 'US' && stateIdOf(s) === 'OH', odds: 0.08, facility: 'Southern Ohio Correctional Facility, Lucasville', title: 'Lucasville',
    text: 'Easter Sunday, 1993: prisoners have taken L Block at Lucasville. It will last eleven days.',
    options: [
      O('join', '✊ Join the men holding the block', { text: 'Eleven days. Nine prisoners and an officer were killed. Prosecutors charged the leaders with murder; you were charged with rioting.', years: 3, health: -8, behavior: -4 }, { tone: 'danger' }),
      O('out', '🚪 Get out to the yard and surrender', { text: 'You got out on the first night and spent eleven days in the yard waiting for it to end.', stress: 8 })] },
  strangeways: { year: 1990, here: (s) => cc(s) === 'GB' && s.character.regionId === 'manchester', odds: 0.7, facility: 'HM Prison Manchester (Strangeways)', title: 'Strangeways',
    text: 'April Fool\'s Day, 1990: the chapel service at Strangeways has erupted. Prisoners have the keys, the wings are burning, and men are climbing onto the roof.',
    options: [
      O('roof', '🏚️ Go up on the roof', { text: 'Twenty-five days on the roof, throwing slates and shouting to the television cameras about slopping out and three to a cell. When it ended you were charged with riot.', years: 2, behavior: -4, stress: 10 }, { tone: 'danger' }),
      O('out', '🚪 Give yourself up on the first day', { text: 'You walked out to the officers on the first day, like most of the men. Then you were bussed across the country to whatever prison had a bed.', stress: 6 })] },
};

/** Whether you are already held in the prison the riot broke out in (its first word: Attica, Strangeways…). */
const inside = (inc, r) => new RegExp(r.title.split(' ')[0]).test(inc.facility ?? '');

function riots(ctx) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  const y = yearNow(state);
  const p = pe(state);
  for (const [id, r] of Object.entries(RIOTS)) {
    if (r.year !== y || p.riots.includes(id) || inc.kind === 'juvenile' || inc.kind === 'federal' || inc.shu || !r.here(state) || !rngOf(state).chance(inside(inc, r) ? 0.9 : r.odds)) continue;
    p.riots.push(id);
    inc.facility = r.facility;
    ctx.prompt({ type: 'prisonEras.riot', icon: '🔥', title: r.title, text: r.text, data: { id }, options: r.options.map(({ id: oid, label, tone }) => ({ id: oid, label, ...(tone ? { tone } : {}) })) });
    return true;
  }
  return false;
}

function resolveRiot(ctx, data, optionId) {
  const { state } = ctx;
  const out = RIOTS[data.id]?.options.find((o) => o.id === optionId)?.out;
  const inc = state.legal.incarceration;
  if (!out) return;
  if (out.die && rngOf(state).chance(out.die[0])) return ctx.die(out.die[1]);
  for (const k of ['health', 'stress']) if (out[k]) ctx.stat(k, out[k]);
  if (inc && out.years) addYears(inc, out.years);
  if (inc && out.behavior) behave(inc, out.behavior);
  if (out.flag) pe(state).attica = out.flag;
  ctx.emit('health:trauma', { amount: 10, source: 'a prison riot' });
  ctx.log(out.text, '🔥', 'bad');
}

/* ------------------------------------------------------------------ */
/* The camps and the island: amnesties, strikes, release               */
/* ------------------------------------------------------------------ */
function gulagYear(ctx) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  const y = yearNow(state);
  const political = Boolean(inc.political) || /Article 58|antiState/.test(state.legal.record?.at(-1)?.offenseId ?? state.legal.record?.at(-1)?.name ?? '');
  if (y === 1953 && !political && !inc.amnestied) {
    inc.amnestied = true;
    if (inc.total <= 5) return release(ctx, 'The amnesty of March 1953, weeks after Stalin\'s death: sentences of five years or less were cancelled. A million ordinary prisoners went home; the politicals stayed behind.');
    inc.yearsLeft = Math.max(1, Math.ceil(inc.yearsLeft / 2));
    return ctx.log('The amnesty of March 1953 halved what was left of your sentence. The politicals got nothing.', '📜', 'good');
  }
  if (!political) return;
  if (y === 1953 && /Norilsk|Vorkuta/.test(inc.facility) && !pe(state).strike) {
    pe(state).strike = true;
    return ctx.prompt({ type: 'prisonEras.strike', icon: '✊', title: 'The Strike', text: `Summer 1953: Beria has been arrested, the amnesty left the politicals out, and the camp at ${/Norilsk/.test(inc.facility) ? 'Norilsk' : 'Vorkuta'} has stopped work. The strike committee wants a commission from Moscow, the numbers off your clothes and the bars off the barrack windows.`, data: {}, options: [{ id: 'join', label: '✊ Strike', tone: 'danger' }, { id: 'work', label: '🪓 Go back to work' }] });
  }
  if (y === 1954 && !pe(state).kengir) { pe(state).kengir = true; ctx.log('Word came of the rising at Kengir in Kazakhstan: forty days of a free camp, ended by tanks.', '📻', 'info'); }
  // The review commissions of 1954–56: most politicals freed, and many rehabilitated.
  if (y >= 1954 && (y >= 1956 || rngOf(state).chance(0.3))) {
    release(ctx, y >= 1956 ? 'After the Twentieth Party Congress a review commission came to the camp and heard your case in ten minutes. Released, and rehabilitated: "for lack of the elements of a crime".' : 'A review commission reconsidered your case. Released, with a certificate you would have to show for the rest of your life.');
  }
}

function robbenYear(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  if (y === 1990) ctx.log('Nelson Mandela walked out of Victor Verster prison on 11 February. On the island the men listened on smuggled radios.', '📻', 'info');
  if (y >= 1991 || (y === 1990 && rngOf(state).chance(0.4))) {
    const study = pe(state).robbenStudy ?? 0;
    release(ctx, `Released with the political prisoners under the agreements of 1990–91. The boat to Cape Town, and a crowd at the quay.${study >= 3 ? ' You left with the courses you had passed by candle and passage light.' : ''}`);
  }
}

/** Under the law of 1854 a freed convict of the bagne stayed in Guiana (doublage). */
function bagneRelease(ctx) {
  const { state } = ctx;
  const p = pe(state);
  const inc = state.legal.incarceration;
  if (inc && regimeOf(state, inc) === 'bagne') { p.inBagne = { total: inc.total }; return; }
  if (!p.inBagne) return;
  const y = yearNow(state);
  const until = p.inBagne.total >= 8 ? 1953 : Math.min(1953, y + p.inBagne.total); // Approximation: the libérés came home by 1953.
  delete p.inBagne;
  if (inc || until <= y) return;
  p.doublage = until;
  ctx.log(`Free, and not free: a libéré must stay in Guiana ${until >= 1953 ? 'for life' : `another ${until - y} years`}. No work to be had, no passage home.`, '🏝️', 'warn');
}

function repatriation(ctx) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  const y = yearNow(state);
  if (y < 1947 || !rngOf(state).chance(y >= 1952 ? 1 : 0.3)) return;
  inc.facility = 'a prison in metropolitan France';
  ctx.log('The bagne is closing: you came home on one of the convoys and finished your sentence in France.', '🚢', 'good');
}

/* ------------------------------------------------------------------ */
/* The module                                                          */
/* ------------------------------------------------------------------ */
export const PrisonErasModule = {
  id: 'prisonEras',
  order: 61.7,
  setup(engine) {
    engine.bus.on('legal:incarcerated', ({ ctx, years }) => {
      const { state } = ctx;
      const inc = state.legal?.incarceration;
      if (!inc) return;
      const y = yearNow(state);
      inc.since ??= y;
      // Robben Island held men of colour convicted of political offences, 1962–1991.
      const last = state.legal.record?.at(-1);
      if (cc(state) === 'ZA' && y >= 1962 && y <= 1990 && !inc.deathRow && (years ?? inc.total) >= 2 && last?.offenseId === 'antiState' && state.character.gender === 'male' && ancestryOf(state) !== 'white') {
        Object.assign(inc, { facility: 'Robben Island', robben: true, political: true });
        ctx.log(`A ferry across Table Bay to Robben Island: a single cell, a mat on the floor, ${['black', 'native'].includes(ancestryOf(state)) ? 'the short trousers they gave African prisoners, ' : ''}and a prison number.`, '🏝️', 'bad');
      }
    });
  },
  init(state) { pe(state); },
  guard(state, actionId) {
    const d = state.prisonEras?.doublage;
    if (d && yearNow(state) < d && ['region.move', 'migration.emigrate'].includes(actionId)) return 'A libéré of the bagne may not leave French Guiana';
    return null;
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.legal || !state.character.alive) return;
    const p = pe(state);
    const y = yearNow(state);
    bagneRelease(ctx);
    if (p.doublage && y >= p.doublage) { delete p.doublage; ctx.log('The libérés have been brought home: you are allowed to leave Guiana at last.', '🚢', 'good'); }
    // The Attica settlement (2000): $8 million for the men in D Yard.
    if (p.attica && y === 2000 && !p.atticaPaid) {
      p.atticaPaid = true;
      ctx.earn(ctx.today(rngOf(state).int(12000, 45000)), 'Attica settlement');
      ctx.log('Twenty-nine years on, New York State settled the Attica prisoners\' lawsuit for $8 million. Your share came in a cheque.', '⚖️', 'good');
    }
    if (y === 1991 && p.riots.includes('strangeways')) ctx.log('The Woolf Report on Strangeways blamed overcrowding, slopping out and a lack of justice inside; the government promised to end slopping out by 1994.', '📜', 'info');
    const inc = state.legal.incarceration;
    if (!inc || inc.deathRow || inc.kind === 'juvenile') return;
    // Federal time after 1987: release at about 85% with good-conduct credit.
    if (inc.kind === 'federal' && paroleBar(state, inc)?.startsWith('No federal parole') && inc.total < 25 && (inc.served ?? 0) >= Math.ceil(inc.total * 0.85) && inc.yearsLeft > 0) {
      return release(ctx, 'Released on good-conduct time after about 85% of your sentence: there is no federal parole any more, only fifty-four days a year off for keeping out of trouble.');
    }
    // Slopping out in England and Wales, to 1996.
    if (cc(state) === 'GB' && y < 1996 && y >= 1900 && !inc.sloppedOut && ['state', 'jail'].includes(inc.kind) && ['GB-ENG', 'GB-WLS'].includes(stateIdOf(state))) {
      inc.sloppedOut = true;
      ctx.log('Slopping out: a plastic pot in the cell all night, two or three men to a cell, and a queue at the recess every morning with the smell on the whole landing.', '🪣', 'bad');
    }
    if (riots(ctx)) return;
    let regime = regimeOf(state, inc);
    if (regime === 'gulag') { gulagYear(ctx); if (!state.legal.incarceration) return; }
    if (regime === 'robben') { robbenYear(ctx); if (!state.legal.incarceration) return; }
    if (regime === 'bagne') repatriation(ctx);
    if (!regime || regime === 'supermax') supermaxCheck(ctx);
    regime = regimeOf(state, inc);
    if (regime && state.character.alive && state.legal.incarceration) regimeYear(ctx, regime);
  },
  resolvers: {
    inside: resolveInside,
    riot: resolveRiot,
    strike(ctx, data, optionId) {
      if (optionId !== 'join') { ctx.stat('stress', 6); return ctx.log('You went back to work. The strikers were shot, or broken up and shipped to other camps; some of their demands were granted anyway.', '🪓', 'info'); }
      if (rngOf(ctx.state).chance(0.06)) return ctx.die('Shot when troops broke the camp strike');
      ctx.stat('health', -6);
      ctx.stat('happiness', 6);
      return ctx.log('Weeks of strike, then the troops came and fired into the crowd at the gate. But afterwards the numbers came off the clothes, the bars came off the windows, and letters came more often.', '✊', 'warn');
    },
  },
};
