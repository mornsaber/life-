/**
 * The young offender inside, and what the law did with children it sent away (the court itself is
 * legal/JuvenileCourt.js; the law of each country and year is legal/YouthJustice.js).
 *
 *   Sent among adults   before the youth courts, a child convicted in an adult court served in gaol.
 *                       In Britain from the Youthful Offenders Act 1854 a child under 16 served
 *                       fourteen days in prison and then two to five years in a reformatory school;
 *                       in America the houses of refuge (New York 1825) took children from the courts.
 *   Borstal             a youth of 16–20 in Britain given a short prison term from 1902 to 1982 was
 *                       sent to borstal instead (Rochester was the first), and released on licence;
 *                       youth custody from 1983, a young offender institution from 1988. In Ireland
 *                       St Patrick's Institution took 16–20-year-olds from 1956 to 2017.
 *   The year inside     one choice per sentence (keep your head down, learn a trade, or run), and a
 *                       line of the institution's own life each year: the housemaster and drill of
 *                       borstal, the "short, sharp shock" of the 1980s detention centres, the religious
 *                       orders of Ireland's industrial schools, the "White House" at Marianna.
 *   Children and the    America: from 1977 to 2004 a 16- or 17-year-old tried as an adult for murder
 *   gravest sentences   could be sentenced to death (Thompson v. Oklahoma barred it under 16 in 1988;
 *                       Roper v. Simmons ended it on 1 March 2005); from about 1990 most such children
 *                       got life without parole, until Miller v. Alabama (2012) ended it as a mandatory
 *                       sentence and Montgomery v. Louisiana (2016) made that retroactive.
 *   Afterwards          Ireland's survivors: the Taoiseach's apology (1999), the Residential
 *                       Institutions Redress Board (2002) and the Ryan Report (2009); Marianna's: the
 *                       "White House Boys" (2008), the graves found by the University of South Florida
 *                       (2016) and Florida's compensation law (2024).
 *
 * Its own random stream. state.youngOffenders = { seed, survivor: 'ie'|'dozier'|'gb'|null, seen: {} }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { regionOf, stateIdOf } from '../life/Regions.js';
import { deathPenaltyHere } from './JusticeSystem.js';
import { release } from './Prison.js';
import { youthFacility, youthCourtFrom } from './YouthJustice.js';
import { maxSecurityPrison, deathRowAt } from './prisons/PrisonNames.js';

const cc = (state) => state.character.countryId ?? 'US';
const yo = (state) => (state.youngOffenders ??= { seen: {} });
const rngOf = (state) => {
  const p = yo(state);
  p.seed = ((p.seed ?? (((state.world?.seed ?? 11) * 2654435761) ^ 0x5b1d)) * 1664525 + 1013904223) >>> 0;
  return new Random(p.seed);
};
const once = (state, key) => { const s = yo(state).seen; if (s[key]) return false; s[key] = true; return true; };
const behave = (inc, n) => { inc.goodBehavior = Math.max(0, (inc.goodBehavior ?? 0) + n); };
const BORSTALS = ['HM Borstal Rochester', 'HM Borstal Feltham', 'HM Borstal Portland', 'HM Borstal Hollesley Bay', 'HM Borstal Huntercombe'];

/* ------------------------------------------------------------------ */
/* Where the young were sent, after an adult court                      */
/* ------------------------------------------------------------------ */
function placeYoung(ctx, years) {
  const { state } = ctx;
  const inc = state.legal?.incarceration;
  if (!inc || inc.deathRow || inc.kind === 'juvenile' || inc.kind === 'foreign' || inc.transported || inc.political) return;
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  const offenseId = state.legal.record.at(-1)?.offenseId ?? '';
  const murder = /murder/i.test(offenseId) && offenseId !== 'drugInducedHomicide';
  const rng = rngOf(state);
  if (age < 18 && c === 'US' && murder && y >= 1977) {
    const dp = deathPenaltyHere(state);
    // A death sentence for a 16- or 17-year-old, 1977–2004 (approximation: about one in fifty such cases).
    if (y < 2005 && age >= 16 && dp && ['active', 'routine'].includes(dp.status) && rng.chance(0.06)) {
      inc.deathRow = { state: stateIdOf(state), sentencedAge: age, method: dp.method, where: dp.where, juvenile: true };
      inc.yearsLeft = inc.total = 99;
      inc.facility = deathRowAt(state) ?? `death row in ${dp.where}`;
      state.legal.record.at(-1).sentence = 'death sentence';
      return ctx.log(`At ${Math.floor(age)} you were sentenced to death, one of the few children in America to be. You were moved to ${inc.facility}.`, '⛓️', 'death');
    }
    // Life without parole for a child, until Miller (2012) and Montgomery (2016).
    if (y >= 1990 && y < 2012 && rng.chance(0.5)) {
      inc.yearsLeft = inc.total = 99;
      inc.jlwop = true;
      state.legal.record.at(-1).sentence = 'life without parole';
      return ctx.log(`Life without the possibility of parole. You were ${Math.floor(age)}: you would die in prison, the judge said, and the law gave him no other choice.`, '⛓️', 'death');
    }
    return;
  }
  const city = regionOf(state).name.split(',')[0];
  // Britain 1854–1933: fourteen days in gaol, then the reformatory.
  if (age < 16 && c === 'GB' && y >= 1854 && y < 1933 && years <= 10) {
    const term = clamp(years, 2, 5);
    Object.assign(inc, { facility: 'a reformatory school', kind: 'juvenile', youthEra: 'reformatory', yearsLeft: term, total: term });
    return ctx.log(`Under the Youthful Offenders Act you served fourteen days in gaol, and then were sent to a reformatory school for ${term} years.`, '🏫', 'bad');
  }
  // America: the house of refuge took children from the courts before the juvenile court did.
  if (age < 16 && c === 'US' && y >= 1825 && y < youthCourtFrom(state) && years <= 10) {
    const placed = youthFacility(state, { years, city, age });
    const term = clamp(years, 1, Math.max(1, 21 - Math.floor(age)));
    Object.assign(inc, { facility: placed.facility, kind: 'juvenile', youthEra: placed.era, yearsLeft: term, total: term });
    return ctx.log(`The judge sent you to ${placed.facility} rather than the penitentiary, until you came of age or were bound out as an apprentice.`, '🏫', 'bad');
  }
  // Borstal training for 16–20 in Britain (1902–82): indeterminate, usually a year or two, then licence.
  if (age >= 16 && age < 21 && c === 'GB' && y >= 1902 && years <= 3 && !murder) {
    const placed = youthFacility(state, { years, city, age });
    const facility = placed.era === 'borstal' && placed.facility === 'HM Borstal Institution' ? BORSTALS[y < 1909 ? 0 : rng.int(0, BORSTALS.length - 1)] : placed.facility;
    Object.assign(inc, { facility, kind: 'juvenile', youthEra: placed.era, yearsLeft: Math.min(inc.yearsLeft, placed.era === 'borstal' ? 2 : inc.yearsLeft), total: Math.min(inc.total, placed.era === 'borstal' ? 2 : inc.total) });
    if (placed.era === 'borstal') ctx.log(`Borstal training at ${facility}: a house, a housemaster, a trade, and release on licence when they judge you ready.`, '🏫', 'bad');
    return;
  }
  if (age >= 16 && age < 21 && c === 'IE' && y >= 1956 && y < 2017 && years <= 3 && !murder) {
    Object.assign(inc, { facility: 'St Patrick\'s Institution, Dublin', kind: 'juvenile', youthEra: 'yoi' });
  }
}

/* ------------------------------------------------------------------ */
/* The year inside                                                     */
/* ------------------------------------------------------------------ */
/** A line of the institution's own life: [era(s), text, { trauma, survivor }]. */
const LINES = [
  ['reformatory', 'The reformatory day: up at six, prayers, the school-room in the morning and the workshops in the afternoon: tailoring, shoemaking, the farm.'],
  ['reformatory', 'A boy who ran was brought back by the police and caned in front of the school.', { trauma: 3 }],
  ['industrial', 'The Brothers ran the school by the strap. You learned to read the mood of a man by the sound of his footsteps in the corridor.', { trauma: 8, survivor: 'ie' }],
  ['industrial', 'You were known by a number, not your name. The food was bread and dripping and cocoa, and never enough.', { trauma: 5, survivor: 'ie' }],
  ['industrial', 'Hours in the laundry, the farm and the bootmaking shop: the school was paid for each child by the state, and made the children work.', { trauma: 3, survivor: 'ie' }],
  ['dozier', 'The White House: a small concrete building where boys were taken at night and beaten with a leather strap. You could hear it from the dormitory.', { trauma: 10, survivor: 'dozier' }],
  ['dozier', 'The cottages were segregated: white boys on the south side, Black boys on the north, and the Black boys worked the fields.', { trauma: 4, survivor: 'dozier' }],
  ['refuge', 'The House of Refuge: silence at meals, contract work making shoes and cane chairs, and the threat of being indentured out to a farmer far away.', { trauma: 3 }],
  ['reform', 'The reform school ran on the "cottage plan": forty boys to a house, a married couple as house parents, the farm and the band.'],
  ['training', 'The training school: a uniform, a cottage, classes half the day and work details the other half. The older boys ran the cottage after lights out.', { trauma: 3 }],
  ['borstal', 'Borstal: houses named after admirals and poets, PT on the parade ground, a trade in the workshops, and the housemaster\'s report deciding when you go home.'],
  ['borstal', 'The borstal boys said you did your time "on the grade": good conduct moved you up through the stages to the privileges of the top grade, and to licence.'],
  ['approved', 'The approved school: a headmaster, a classroom, the cane for absconding, and a list of boys who had run and been brought back.', { trauma: 3, survivor: 'gb' }],
  ['detention', y => (y >= 1980 ? 'The detention centre\'s "short, sharp shock": drill, the parade ground at a run, scrubbing floors, and no talking.' : 'The detention centre: a few months of hard routine, drill and PT for boys the courts wanted to frighten straight.')],
  ['home', 'The community home: social workers instead of masters, and boys who had been in care since they were small.'],
  ['yoi', 'A young offender institution: a cell to yourself or a shared one, education in the mornings, gym, and the older lads\' rules on the wing.'],
  ['modern', 'Juvenile detention: school in the unit every morning, a caseworker, group therapy, and fights over nothing in the dayroom.'],
  ['modern', 'Room confinement after a fight: hours alone in your cell, the door shut, a school worksheet slid underneath.', { trauma: 3 }],
  ['gaol', 'You shared the gaol yard with thieves three times your age. They taught you more about the trade than you had ever known.'],
];

function stancePrompt(ctx, inc) {
  const { state } = ctx;
  const era = inc.youthEra ?? 'modern';
  const where = inc.facility;
  inc.youthStanceAsked = true;
  ctx.prompt({
    type: 'youngOffenders.stance', icon: '🏫', title: 'Inside, at Your Age',
    text: `${where}. ${era === 'borstal' ? 'The housemaster says good conduct gets you on licence sooner.' : era === 'industrial' || era === 'dozier' ? 'The older boys say the only way through is not to be noticed.' : 'Some of the boys here are trying to get out quickly. Some are trying to get out at all.'}`,
    data: {},
    options: [
      { id: 'head', label: '🙇 Keep your head down', hint: 'Earlier release' },
      { id: 'trade', label: era === 'modern' || era === 'yoi' ? '📚 Do the schoolwork' : '🔧 Learn the trade in the workshops', hint: 'Something to leave with' },
      { id: 'run', label: '🏃 Run', hint: 'Most are brought back', tone: 'danger' },
    ],
  });
}

function insideYear(ctx, inc) {
  const { state } = ctx;
  const rng = rngOf(state);
  const y = yearNow(state);
  if (!inc.youthStanceAsked) return stancePrompt(ctx, inc);
  if (inc.youthStance === 'head') behave(inc, 1);
  if (inc.youthStance === 'trade') { ctx.stat('smarts', 1); state.legal.flags.prisonTrade = true; }
  // Aged out: a youth institution does not hold an adult.
  if (state.character.age >= 21 && inc.yearsLeft > 0) return release(ctx, `At 21 you were too old for ${inc.facility}. They let you go.`);
  // Borstal and the reformatories released on licence when the governor judged you ready.
  if (['borstal', 'reformatory', 'approved', 'refuge', 'reform', 'training'].includes(inc.youthEra) && (inc.served ?? 0) >= 1 && (inc.goodBehavior ?? 0) >= 2 && rng.chance(0.5)) {
    return release(ctx, inc.youthEra === 'borstal' ? 'Released from borstal on licence: an after-care officer from the Borstal Association, and a job found for you.' : 'Released on licence to your family, with an officer who would call.');
  }
  if (!rng.chance(0.6)) return undefined;
  const pool = LINES.filter(([era]) => era === inc.youthEra);
  if (!pool.length) return undefined;
  const [, text, fx = {}] = rng.pick(pool);
  if (fx.trauma) ctx.emit('health:trauma', { amount: fx.trauma, source: 'a children\'s institution' });
  if (fx.survivor && !yo(state).survivor) yo(state).survivor = fx.survivor;
  ctx.stat('happiness', -2);
  return ctx.log(typeof text === 'function' ? text(y) : text, '🏫', fx.trauma ? 'bad' : 'info');
}

/* ------------------------------------------------------------------ */
/* The courts change the sentences of children                         */
/* ------------------------------------------------------------------ */
function supremeCourt(ctx, inc) {
  const { state } = ctx;
  const y = yearNow(state);
  if (inc.deathRow?.juvenile && y >= 2005) {
    delete inc.deathRow;
    inc.yearsLeft = inc.total = 99;
    inc.jlwop = true;
    inc.facility = maxSecurityPrison(state) ?? 'a maximum-security prison';
    return ctx.log('Roper v. Simmons, 1 March 2005: the Supreme Court held that executing anyone for a crime committed before the age of 18 is cruel and unusual punishment. Your death sentence became life.', '⚖️', 'good');
  }
  // Miller v. Alabama (2012), retroactive under Montgomery v. Louisiana (2016): resentenced.
  if (inc.jlwop && y >= 2016) {
    delete inc.jlwop;
    const more = rngOf(state).int(0, 4);
    inc.total = (inc.served ?? 0) + more;
    inc.yearsLeft = more;
    state.legal.record.filter((r) => r.sentence === 'life without parole').forEach((r) => { r.sentence = 'life (resentenced)'; });
    if (!more) return release(ctx, 'Montgomery v. Louisiana made Miller retroactive. At your resentencing the judge heard who you had become, and set you free on parole.');
    return ctx.log(`Montgomery v. Louisiana (2016) made Miller v. Alabama retroactive: no child may be sentenced to die in prison without a judge weighing their youth. Resentenced; parole in ${more} year${more === 1 ? '' : 's'}.`, '⚖️', 'good');
  }
  return undefined;
}

/** Years after: what the state finally admitted. */
function afterwards(ctx) {
  const { state } = ctx;
  const p = yo(state);
  const y = yearNow(state);
  const rng = rngOf(state);
  if (p.survivor === 'ie') {
    if (y === 1999 && once(state, 'ie1999')) ctx.log('May 1999: the Taoiseach apologised in the Dáil to the victims of childhood abuse in the industrial schools, "for our collective failure to intervene".', '🇮🇪', 'info');
    if (y >= 2003 && y <= 2011 && once(state, 'ieRedress')) {
      ctx.earn(ctx.today(rng.int(40000, 90000)), 'Residential Institutions Redress Board award');
      ctx.log('You gave evidence to the Residential Institutions Redress Board. The award came with a waiver: you could not sue the order or the State.', '⚖️', 'warn');
    }
    if (y === 2009 && once(state, 'ryan')) ctx.log('The Ryan Report, May 2009: abuse in the industrial schools had been "endemic". You read the chapter on the school you were in, and put the paper down.', '📜', 'info');
  }
  if (p.survivor === 'dozier') {
    if (y === 2008 && once(state, 'whiteHouse')) ctx.log('Five men who had been boys at Marianna went public as the "White House Boys". Hundreds more came forward.', '📰', 'info');
    if (y === 2016 && once(state, 'usf')) ctx.log('Forensic anthropologists from the University of South Florida found 55 burials on the grounds of the Dozier School, more than the official count.', '🦴', 'info');
    // Approximation: Florida's 2024 law set aside $20 million for survivors; individual shares varied.
    if (y >= 2024 && y <= 2025 && once(state, 'flComp')) {
      ctx.earn(ctx.today(rng.int(30000, 60000)), 'Dozier School compensation');
      ctx.log('Florida apologised in law and paid compensation to the boys of Dozier and Okeechobee who were still alive.', '⚖️', 'warn');
    }
  }
  if (p.survivor === 'gb' && y === 2015 && once(state, 'iicsa')) ctx.log('An Independent Inquiry into Child Sexual Abuse opened in England and Wales; the approved schools were among the institutions it examined.', '📜', 'info');
}

export const YoungOffendersModule = {
  id: 'youngOffenders',
  order: 61.75,
  setup(engine) {
    engine.bus.on('legal:incarcerated', ({ ctx, years }) => {
      if (!ctx.state.legal?.incarceration || !ctx.state.character.alive) return;
      placeYoung(ctx, years ?? ctx.state.legal.incarceration.total);
    });
  },
  init(state) { yo(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.legal || !state.character.alive) return;
    const inc = state.legal.incarceration;
    if (inc && (inc.deathRow?.juvenile || inc.jlwop)) supremeCourt(ctx, inc);
    else if (inc?.kind === 'juvenile') insideYear(ctx, inc);
    if (!state.legal.incarceration) afterwards(ctx);
  },
  resolvers: {
    stance(ctx, data, optionId) {
      const { state } = ctx;
      const inc = state.legal.incarceration;
      if (!inc) return;
      inc.youthStance = optionId;
      const rng = rngOf(state);
      if (optionId === 'head') { behave(inc, 2); return ctx.log('You learned the rules, said "yes, sir", and stayed out of the way.', '🙇', 'info'); }
      if (optionId === 'trade') { ctx.stat('smarts', 2); return ctx.log(inc.youthEra === 'modern' || inc.youthEra === 'yoi' ? 'You did the schoolwork. A teacher said you were better at it than you let on.' : 'You were put in the workshops, and found you were good with your hands.', '🔧', 'good'); }
      // Running: most absconders were brought back within days.
      if (rng.chance(0.2)) {
        state.legal.fugitive = { yearsLeft: inc.yearsLeft, deathRow: false };
        state.legal.incarceration = null;
        ctx.stat('stress', 8);
        return ctx.log('You went over the wall at night and kept going. Nobody came looking very hard.', '🏃', 'warn');
      }
      inc.yearsLeft += 1; inc.total += 1;
      behave(inc, -2);
      ctx.stat('health', -4);
      ctx.emit('health:trauma', { amount: 4, source: 'being brought back' });
      const era = inc.youthEra;
      return ctx.log(`The police picked you up two days later${['reformatory', 'approved', 'industrial', 'dozier', 'refuge', 'reform', 'training'].includes(era) && yearNow(state) < 1987 ? ' and brought you back to be beaten in front of the others' : ' and brought you back to a locked unit'}. Your time was lengthened.`, '🚨', 'bad');
    },
  },
};
