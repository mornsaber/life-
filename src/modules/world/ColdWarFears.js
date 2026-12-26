/**
 * Cold War fears in daily life: the bomb as weather, felt at home rather than at the front.
 *
 *   The crisis    the Cuban missile week, October 1962, as lived in America (one choice), Cuba,
 *                 the West and the Soviet Union.
 *   Shelters      Switzerland's shelter places in every new home (federal law of 1963), Finland's
 *                 väestönsuoja in the basement. (America's backyard shelter of 1961–63 is
 *                 LivingHistory's; duck-and-cover drills are education/SchoolDays' and the decade
 *                 pack's.)
 *   Britain       Protect and Survive (May 1980), Threads (BBC Two, 23 September 1984), the
 *                 Aldermaston marches (Easter 1958–63, one choice), the great CND rallies in Hyde
 *                 Park (October 1981 and 1983), the women's peace camp at Greenham Common
 *                 (September 1981–2000, one choice).
 *   America       The Day After (ABC, 20 November 1983); loyalty oaths and the federal loyalty
 *                 programme for teachers, professors and public servants (1947–57, one choice);
 *                 the Army–McCarthy hearings on television (1954). (Hollywood's blacklist is
 *                 career/performing/PerformingArts'; the AEC security boards science/AtomicProject's.)
 *   Able Archer   the NATO exercise of November 1983 that nobody noticed at the time: you learn of
 *                 it only when the papers are declassified (2015).
 *   The East      the Western stations under the jammers (or West German television in the GDR);
 *                 a delegation trip to the West and the open door (one choice); the kitchen-table
 *                 rule; and, after the Wall, the Stasi Records Act (in force 29 December 1991,
 *                 reading rooms open 2 January 1992) and your file (one choice). (The Stasi's
 *                 approach and samizdat are HardTimes'; the Wall's own night is MoreEpisodes' and
 *                 CityScandals'; the peaceful revolution is civic/ProtestMovements'.)
 *
 * Gated by the real year and country, and by this world's Cold War (state.era.events.coldWar,
 * and sovietCollapse not yet past). Its own random stream.
 * state.coldWarFears = { seen: { key: year }, gdr, stasiFile, loyalty }
 */
import { Random } from '../../core/Random.js';
import { yearNow, cityStateOfDay } from './Eras.js';
import { arrive } from './Migration.js';

const cc = (s) => s.character.countryId ?? 'US';
const age = (s) => s.character.age;
const female = (s) => s.character.gender === 'female';
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const at = (s, id) => s.era?.events?.[id]?.year ?? null;
const rngOf = (s, salt = 0) => new Random((((s.world?.seed ?? 5) * 6271) ^ (s.character.age * 389 + 0x3c7 + salt)) >>> 0);
const ensure = (s) => (s.coldWarFears ??= { seen: {} });
const once = (s, k) => { const r = ensure(s); if (r.seen[k]) return false; r.seen[k] = yearNow(s); return true; };
const pending = (s) => s.prompts.some((p) => p.type?.startsWith('coldWarFears.'));
const lived = (s, id) => (s.lived ?? []).some((l) => l.id === id);
const record = (s, id, text, icon) => { (s.lived ??= []).push({ id, year: yearNow(s), text, icon }); };
/** The Cold War is on in this world in year y: begun, and the Soviet collapse not yet behind us. */
export const coldWarOn = (s, y) => hap(s, 'coldWar') && (!hap(s, 'sovietCollapse') || at(s, 'sovietCollapse') >= y);
const inGDR = (s) => /East Germany/.test(cityStateOfDay(s, s.character.regionId)?.name ?? '');
const employed = (s) => Boolean(s.career?.job) && (s.career.job.levelId ?? '') !== 'student';
const disarmer = (s) => s.civic?.activism?.cause === 'disarmament';

const WEST = ['GB', 'CA', 'DE', 'FR', 'IT', 'NL', 'BE', 'IE', 'AU', 'NZ', 'SE', 'NO', 'DK', 'CH', 'AT', 'ES', 'PT'];
/** The Soviet bloc proper (the GDR is told apart by its cities: inGDR). */
const BLOC = ['RU', 'UA', 'BY', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG'];
/** Where a delegation from the bloc might be sent, and what a defector met there. */
const WEST_CITIES = [['AT', 'Vienna'], ['FR', 'Paris'], ['GB', 'London'], ['SE', 'Stockholm'], ['US', 'New York']];

/* ------------------------------------------------------------ October 1962 */
function cuba(ctx, rng, y) {
  const { state } = ctx;
  if (y !== 1962 || !coldWarOn(state, y)) return false;
  const c = cc(state);
  const a = age(state);
  // Approximation: tied to the real dates (16–28 October 1962) wherever this world's Cold War is on.
  if (c === 'US' && a >= 17 && once(state, 'cuba')) {
    ctx.prompt({
      type: 'coldWarFears.cuba', icon: '🚀', title: 'Thirteen Days',
      text: 'Monday 22 October: the President on every channel. Soviet missiles in Cuba, ninety miles from Florida, and a naval "quarantine" around the island. The supermarkets are emptying of canned goods and bottled water.',
      options: [
        { id: 'stock', label: '🥫 Stock up', hint: 'Cans, water, batteries for the transistor' },
        { id: 'church', label: '🙏 Go to church', hint: 'The pews are full on a weekday' },
        { id: 'carry', label: '☕ Go to work as usual', hint: 'What else is there to do?' },
      ],
      data: {},
    });
    return true;
  }
  if (c === 'US' && a >= 6 && once(state, 'cuba')) {
    ctx.log('That week the drills were not a game. The teacher kept looking at the sky; some kids were kept home, and nobody said why. On Sunday it was over.', '🚀', 'warn');
    ctx.stat('stress', 4);
    return true;
  }
  if (c === 'CU' && a >= 14 && once(state, 'cuba')) {
    ctx.log('La Crisis de Octubre: the militias called up, anti-aircraft guns along the Malecón, and Fidel on the radio. Then Moscow took its missiles home without asking Havana.', '🇨🇺', 'warn');
    ctx.stat('stress', 6);
    record(state, 'cw.cuba', 'Lived through the October Crisis in Cuba, 1962.', '🚀');
    return true;
  }
  if (c === 'RU' && a >= 16 && once(state, 'cuba')) {
    // Approximation: Soviet papers did report "American aggression" against Cuba; how near it came was not told.
    ctx.log('Pravda thundered about American piracy in the Caribbean, and then it was over. How close it had come, you learned years later.', '📰', 'info');
    return true;
  }
  if (WEST.includes(c) && a >= 14 && once(state, 'cuba')) {
    ctx.log('A week in October with the wireless on every hour: the Soviet ships steaming towards the blockade line. On Sunday the 28th Khrushchev said he would take the missiles home. You slept that night.', '📻', 'warn');
    ctx.stat('stress', 4);
    record(state, 'cw.cuba', 'Waited out the Cuban missile crisis, October 1962.', '🚀');
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ Shelters */
function shelters(ctx, rng, y) {
  const { state } = ctx;
  const c = cc(state);
  if (age(state) < 18) return false;
  // The Federal Act of 4 October 1963 on structural civil defence: a shelter place for every
  // inhabitant, built into new homes. Approximation: we let it show from 1964, when building to it began.
  if (c === 'CH' && y >= 1964 && rng.chance(0.25) && once(state, 'schutzraum')) {
    ctx.log(y >= 1992
      ? 'The Schutzraum in the cellar: a steel door half a metre thick, bunk frames, a ventilator you crank by hand. The Cold War is over; the law still wants a shelter place for everyone in Switzerland. Yours holds the skis.'
      : 'The Schutzraum in the cellar: a steel door half a metre thick, bunk frames, a ventilator you crank by hand. Since 1963 every new home in Switzerland must have one, a shelter place for every inhabitant. Yours holds the apples and the skis.', '🚪', 'info');
    return true;
  }
  // Approximation: Finland's civil-defence law has long required shelters in larger new buildings;
  // we show it loosely from 1960.
  if (c === 'FI' && y >= 1960 && rng.chance(0.2) && once(state, 'vss')) {
    ctx.log('The väestönsuoja in the basement of your block: a blast door, a decontamination corner, and the residents\' bicycles. Helsinki has shelters cut into the rock big enough for the whole city.', '🚪', 'info');
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ Britain */
function britain(ctx, rng, y) {
  const { state } = ctx;
  if (cc(state) !== 'GB' || !coldWarOn(state, y)) return false;
  const a = age(state);
  if (y === 1980 && a >= 12 && once(state, 'protectSurvive')) {
    ctx.log('The government has published Protect and Survive: whitewash the windows, take the doors off and lean them against an inside wall to make a refuge, fill the bath, and when someone dies, wrap them in polythene and label them. People laughed, mostly.', '📘', 'warn');
    ctx.stat('stress', 3);
    return true;
  }
  if (y === 1984 && a >= 12 && once(state, 'threads')) {
    ctx.log('Sunday 23 September: BBC Two showed Threads, a bomb on Sheffield and the years after it. Nobody in the house said anything when it ended. You didn\'t sleep.', '📺', 'warn');
    ctx.stat('stress', 5);
    return true;
  }
  // The first march (Easter 1958) went from London to the weapons establishment; from 1959 CND
  // marched the other way, from Aldermaston to Trafalgar Square. The last of the series was 1963.
  if (y >= 1958 && y <= 1963 && a >= 15 && a <= 50 && !pending(state) && rng.chance(disarmer(state) ? 0.6 : 0.05) && once(state, 'aldermaston')) {
    ctx.prompt({
      type: 'coldWarFears.aldermaston', icon: '☮️', title: 'The Aldermaston March',
      text: y === 1958
        ? 'Easter: a march from Trafalgar Square fifty miles to the Atomic Weapons Research Establishment at Aldermaston, four days in the rain, behind a new symbol nobody has seen before.'
        : 'Easter: the Campaign for Nuclear Disarmament marches from Aldermaston to Trafalgar Square, four days, duffel coats, jazz bands and the new symbol on every banner.',
      options: [
        { id: 'march', label: '🚶 March', hint: 'Four days on foot, church halls at night' },
        { id: 'no', label: '🏠 Watch it on the news', hint: '' },
      ],
      data: {},
    });
    return true;
  }
  if ((y === 1981 || y === 1983) && a >= 15 && rng.chance(disarmer(state) ? 0.8 : 0.08) && once(state, `hydePark${y}`)) {
    ctx.log(y === 1981
      ? 'October: a quarter of a million people in Hyde Park for CND, against the cruise missiles. You were one of them.'
      : 'October: CND\'s biggest rally yet in Hyde Park, weeks before the cruise missiles arrive. You were one of them.', '☮️', 'good');
    ctx.stat('happiness', 3);
    return true;
  }
  // The Women's Peace Camp outside RAF Greenham Common, from 5 September 1981; the cruise missiles
  // came in November 1983 and left in 1991. The camp itself lasted until 2000.
  if (female(state) && y >= 1981 && y <= 1991 && a >= 17 && a <= 75 && !pending(state) && rng.chance(disarmer(state) ? 0.5 : 0.03) && once(state, 'greenham')) {
    ctx.prompt({
      type: 'coldWarFears.greenham', icon: '🧶', title: 'Greenham Common',
      text: y === 1982
        ? 'The women camped outside RAF Greenham Common are calling for thirty thousand women to embrace the base on 12 December: hands joined round the nine miles of fence, before the cruise missiles come.'
        : 'Women have been camped at the gates of RAF Greenham Common since 1981, in benders of plastic sheeting, to stop the American cruise missiles. Men may visit; only women stay.',
      options: [
        { id: 'visit', label: '🧶 Go for a weekend', hint: 'Weave wool and photographs into the fence' },
        { id: 'stay', label: '⛺ Live at the camp', hint: 'Evictions, mud, arrests', tone: 'danger' },
        { id: 'no', label: '🏠 Not for you', hint: '' },
      ],
      data: {},
    });
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ America */
function america(ctx, rng, y) {
  const { state } = ctx;
  if (cc(state) !== 'US' || !coldWarOn(state, y)) return false;
  const a = age(state);
  if (y === 1983 && a >= 10 && once(state, 'dayAfter')) {
    ctx.log('Sunday 20 November: ABC showed The Day After, Lawrence, Kansas, under the mushroom cloud. A hundred million people watched; schools had sent notes home about it. Afterwards the anchorman hosted a panel, and you went to bed with the lights on.', '📺', 'warn');
    ctx.stat('stress', 4);
    return true;
  }
  if (y === 1954 && a >= 18 && rng.chance(0.5) && once(state, 'armyMcCarthy')) {
    ctx.log('The Army–McCarthy hearings on television all spring: the Senator\'s list, the points of order, and the Army\'s lawyer asking "Have you no sense of decency, sir?" By December the Senate had censured him.', '📺', 'info');
    return true;
  }
  // The loyalty programme: Truman's Executive Order 9835 (March 1947) for federal employees,
  // Eisenhower's 10450 (1953); state oaths for teachers and public servants (New York's Feinberg
  // Law 1949, the University of California oath 1949–51, California's Levering Act 1950...).
  // Approximation: one oath for every public job and teacher, any state, 1947–57.
  const job = state.career?.job;
  const teacher = ['education', 'university', 'college'].includes(job?.professionId);
  const publicJob = ['federal', 'state', 'municipal', 'public'].includes(job?.sector);
  if (y >= 1947 && y <= 1957 && employed(state) && (teacher || publicJob) && !pending(state) && rng.chance(0.3) && once(state, 'loyalty')) {
    const federal = job.sector === 'federal';
    ctx.prompt({
      type: 'coldWarFears.loyalty', icon: '📜', title: 'The Loyalty Oath',
      text: federal
        ? `The loyalty programme has reached your office: a form listing every organisation you have ever joined, a fingerprint card, and an FBI name check against the Attorney General's list of "subversive" organisations.${y >= 1953 ? ' Under the new order, being a "security risk" is enough.' : ''}`
        : 'Every teacher and public employee must sign an oath that they are not, and have not been, a member of the Communist Party or any group that advocates overthrowing the government. Some colleagues are refusing on principle.',
      options: [
        { id: 'sign', label: '✍️ Sign', hint: 'Everyone else is' },
        { id: 'refuse', label: '✋ Refuse', hint: 'On principle: and lose the job', tone: 'danger' },
      ],
      data: { federal },
    });
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ Able Archer */
function ableArcher(ctx, rng, y) {
  const { state } = ctx;
  // The President's Foreign Intelligence Advisory Board's 1990 review was declassified in October 2015.
  if (y !== 2015 || !hap(state, 'coldWar') || (hap(state, 'sovietCollapse') && at(state, 'sovietCollapse') < 1984)) return false;
  if (!['US', 'GB', 'DE', 'RU', 'FR', 'NL', 'BE', 'IT', 'CA'].includes(cc(state)) || age(state) - (y - 1983) < 12) return false;
  if (!rng.chance(0.4) || !once(state, 'ableArcher')) return false;
  ctx.log('A newly declassified report says that in November 1983 a NATO command-post exercise, Able Archer 83, looked so real to Moscow that Soviet nuclear-armed aircraft in East Germany and Poland were put on alert. You remember that November as an ordinary month.', '🗂️', 'info');
  return true;
}

/* ------------------------------------------------------------ The East */
function east(ctx, rng, y) {
  const { state } = ctx;
  const c = cc(state);
  const a = age(state);
  const gdr = inGDR(state);
  if (gdr) ensure(state).gdr = true;
  if (a < 14 || !coldWarOn(state, y)) return false;
  if (!gdr && !BLOC.includes(c)) return false;
  // Listening to the West. Soviet jamming of Western broadcasts began in 1949 and ended in 1987–88
  // (Radio Liberty last, 30 November 1988); the Voice of America and the BBC were left clear
  // 1963–68 and 1973–80. Radio Free Europe broadcast to the satellites from 1950–51.
  // Approximation: one window for every bloc country.
  if (y >= 1951 && y <= 1988 && rng.chance(0.12) && once(state, 'westRadio')) {
    if (gdr) {
      ctx.log(y >= 1973
        ? 'Eight o\'clock: the Tagesschau from the West, the aerial on the roof turned towards Berlin. Everyone watches; since Honecker nobody pretends otherwise. Only round Dresden, the "Valley of the Clueless", can\'t get it.'
        : 'The aerial on the roof is turned towards the West. The Free German Youth come round to turn it back; you turn it again. At school the teacher asks innocently which clock the newsreader had.', '📺', 'info');
      return true;
    }
    const soviet = ['RU', 'UA', 'BY'].includes(c);
    const clear = (y >= 1963 && y <= 1968) || (y >= 1973 && y <= 1980);
    const station = soviet ? (clear ? 'the Voice of America and the BBC Russian Service' : 'Radio Liberty and the BBC') : 'Radio Free Europe';
    ctx.log(`Late at night, the short-wave set under a blanket: ${station}, ${soviet && clear ? 'coming through clear for once, the jammers switched off for détente.' : 'under the howl and warble of the jammers.'} You never told anyone at work what you had heard.`, '📻', 'info');
    return true;
  }
  if (a >= 18 && y >= 1950 && rng.chance(0.05) && once(state, 'kitchen')) {
    ctx.log(gdr
      ? 'The rule in your family: jokes about the Party only in the kitchen, with the radio on. Someone at work is surely writing reports; you just don\'t know who.'
      : 'The rule in your family: politics only in the kitchen, and never in front of the children, who might repeat it at school.', '🫖', 'info');
    return true;
  }
  // A trip to the West. Approximation: most bloc citizens never went; we give the chance only to
  // the employed (delegations, tours, trade fairs) and not to the GDR, whose Wall is its own story.
  if (!gdr && y >= 1957 && y <= 1988 && a >= 22 && a <= 55 && employed(state) && !pending(state) && rng.chance(0.006) && once(state, 'defect')) {
    const [dest, city] = rng.pick(WEST_CITIES);
    ctx.prompt({
      type: 'coldWarFears.defect', icon: '🚪', title: 'The Open Door',
      text: `A delegation trip to ${city}, the first time you have been out. The minder counts heads at breakfast and keeps the passports. One afternoon you are alone on a street with a police station on the corner. You could walk in and ask for asylum.`,
      options: [
        { id: 'stay', label: '🚪 Walk in', hint: 'Never see home again; your family will pay for it', tone: 'danger' },
        { id: 'home', label: '🧳 Get on the bus home', hint: 'Your family, your language, your life' },
      ],
      data: { dest, city },
    });
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ The file */
function stasiFile(ctx, rng, y) {
  const { state } = ctx;
  const r = ensure(state);
  if (!r.gdr || cc(state) !== 'DE' || age(state) < 25 || y < 1992 || y > 2015) return false;
  // In this world the files open the second year after the Wall (in ours: the Wall 1989, the GDR's
  // end 1990, the Act at the end of 1991).
  if (hap(state, 'sovietCollapse') && y < at(state, 'sovietCollapse') + 1) return false;
  // HardTimes (an approached informer) and MoreEpisodes (the Wall) tell their own file story.
  if (state.hardTimes?.stasi || lived(state, 'eb.wall') || lived(state, 'fu.de.file')) return false;
  if (pending(state) || !rng.chance(0.25) || !once(state, 'file')) return false;
  // The Federal Commissioner for the Stasi Records: Joachim Gauck to 2000, Marianne Birthler to
  // 2011, Roland Jahn after. Approximation: the names keep our dates whatever this world's.
  const who = y < 2000 ? 'the Gauck authority' : y < 2011 ? 'the Birthler authority' : 'the Stasi Records Agency';
  ctx.prompt({
    type: 'coldWarFears.file', icon: '📂', title: 'Your Stasi File',
    text: `Since January 1992 anyone may ask ${who} to see the file the Ministry for State Security kept on them, and learn the real names behind the informers' code names. People queue for it; some marriages and friendships have not survived the reading room.`,
    options: [
      { id: 'apply', label: '📂 Apply to read it', hint: 'The wait is years, and then you will know' },
      { id: 'leave', label: '🚪 Let it lie', hint: 'Some things are better not known' },
    ],
    data: {},
  });
  return true;
}

export const ColdWarFearsModule = {
  id: 'coldWarFears',
  order: 14.96,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const y = yearNow(state);
    const rng = rngOf(state, y);
    for (const step of [cuba, stasiFile, east, britain, america, shelters, ableArcher]) if (step(ctx, rng, y)) return;
  },
  resolvers: {
    cuba(ctx, data, optionId) {
      const { state } = ctx;
      record(state, 'cw.cuba', 'Lived through the Cuban missile crisis, October 1962.', '🚀');
      if (optionId === 'stock') {
        ctx.spend(ctx.today(120), 'Canned goods and water, October 1962', { allowDebt: true });
        return ctx.log('You filled the cellar with cans, jugs of water and batteries. On Sunday Khrushchev backed down, and you ate the beans for a year.', '🥫', 'info');
      }
      if (optionId === 'church') { ctx.stat('stress', -2); return ctx.log('You prayed in a church as full as Easter. On Sunday Khrushchev said the missiles would go home.', '🙏', 'info'); }
      ctx.stat('stress', 5);
      return ctx.log('You went to work. Nobody worked. On Sunday the 28th it was over, and the country breathed out.', '☕', 'info');
    },
    aldermaston(ctx, data, optionId) {
      if (optionId === 'no') return ctx.log('You watched the marchers on the news: duffel coats, clergymen, babies in prams.', '📺', 'info');
      ctx.stat('happiness', 4);
      ctx.stat('health', 1);
      record(ctx.state, 'cw.aldermaston', 'Walked the Aldermaston march for nuclear disarmament.', '☮️');
      return ctx.log('Four days on foot in the Easter rain, sleeping on church-hall floors, the jazz band playing "When the Saints". At Trafalgar Square there were tens of thousands of you.', '☮️', 'good');
    },
    greenham(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You followed Greenham in the papers, which mostly sneered.', '📰', 'info');
      record(state, 'cw.greenham', 'Went to the women\'s peace camp at Greenham Common.', '🧶');
      if (optionId === 'visit') { ctx.stat('happiness', 4); return ctx.log('A weekend at the fence: wool, ribbons and children\'s drawings woven through the wire, songs round the fire at Yellow Gate, and the soldiers watching from inside.', '🧶', 'good'); }
      const rng = rngOf(state, 11);
      if (employed(state)) ctx.emit('career:resign', { reason: 'Left to live at Greenham Common' });
      ctx.stat('health', -5);
      ctx.stat('happiness', 5);
      if (rng.chance(0.5)) {
        ctx.emit('legal:offense', { offenseId: 'trespass', context: 'cutting the fence at RAF Greenham Common', caught: true, evidence: 0.9 });
        return ctx.log('You lived at the camp through a winter: the bailiffs\' dawn evictions, the mud, and a night in the cells for cutting the fence. You would do it again.', '⛺', 'warn');
      }
      return ctx.log('You lived at the camp through a winter of evictions and mud, and followed the missile convoys out on their night exercises.', '⛺', 'warn');
    },
    loyalty(ctx, data, optionId) {
      const { state } = ctx;
      ensure(state).loyalty = optionId;
      if (optionId === 'sign') { ctx.stat('stress', 2); return ctx.log('You signed. So did nearly everyone. A colleague who had once joined the wrong committee in the thirties was gone by spring.', '✍️', 'info'); }
      ctx.emit('career:resign', { reason: 'Dismissed for refusing the loyalty oath', fired: true });
      ctx.stat('happiness', -6);
      return ctx.log(data.federal
        ? 'You would not answer for your associations. The loyalty board found "reasonable grounds" and you were let go, with no right to see the evidence.'
        : 'You would not sign, and you were let go. The courts would strike down most of these oaths in time; that did not pay the rent.', '✋', 'bad');
    },
    defect(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'home') { ctx.stat('stress', 2); return ctx.log(`You got on the bus. At the border the minder counted heads one last time, and you thought about that street in ${data.city} for years.`, '🧳', 'info'); }
      record(state, 'cw.defect', `Asked for asylum in ${data.city}.`, '🚪');
      // Approximation: tried in absentia as a traitor, the family questioned and held back at work.
      ctx.stat('happiness', -8);
      ctx.stat('stress', 10);
      try { arrive(ctx, data.dest, { visa: 'asylum', reason: 'defection from the Soviet bloc' }); } catch { /* */ }
      return ctx.log('You walked in and said the word. At home you were tried in your absence; your family was questioned and your brother lost his place at the institute. Letters came opened, if at all.', '🚪', 'warn');
    },
    file(ctx, data, optionId) {
      const { state } = ctx;
      const r = ensure(state);
      r.stasiFile = optionId;
      if (optionId === 'leave') return ctx.log('You never applied. Some friendships are better kept than checked.', '🚪', 'info');
      const rng = rngOf(state, 13);
      record(state, 'cw.file', 'Read your Stasi file.', '📂');
      if (rng.chance(0.4)) return ctx.log('After two years\' wait, a letter: no file was found in your name. You were almost disappointed.', '📂', 'info');
      ctx.stat('happiness', -6);
      ctx.stat('stress', 6);
      return ctx.log(rng.pick([
        'A slim file: your letters to an aunt in the West, copied, and three reports from an informer at work. You asked for the real name behind the code name. It was a colleague you had lent money to.',
        'A thick file: photographs of your front door, your phone calls typed up, and reports from someone close. When the name came, it was a neighbour who used to babysit your children.',
        'Half the file was torn up by hand in the last weeks of 1989 and lies in sacks of scraps. What is left is enough: someone in your own family reported on you.',
      ]), '📂', 'bad');
    },
  },
};
