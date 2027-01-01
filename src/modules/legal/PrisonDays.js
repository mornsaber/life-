/**
 * The ordinary prison year in depth, by place and era (the camps, the bagne, the lease camps and
 * supermax have their own years in legal/PrisonEras.js; children's institutions are
 * legal/YoungOffenders.js; the actions you take inside are legal/Prison.js).
 *
 *   How you do your time  one choice per sentence: keep your head down, fall in with a gang, study,
 *                  or plan an escape. Under a dictatorship a political prisoner can also resist
 *                  (protest, hunger strike) or sign the declaration the regime wants.
 *   The routine    the separate system (Pentonville 1842; Eastern State Penitentiary 1829–1913) and
 *                  the silent system (Coldbath Fields; Auburn's lockstep and stripes, abolished in New
 *                  York in 1904); the treadmill, the crank, shot drill and oakum; the Prison Act of
 *                  1865 and the Carnarvon Committee's "hard labour, hard fare and hard board" (the
 *                  plank bed); the Prison Act of 1898 that ended unproductive labour; open prisons
 *                  (New Hall Camp, 1936); work release (Wisconsin's Huber Law, 1913; federal, 1965).
 *   Letters, food, cellmates, gangs, solitary, religion and study, each in the terms of its day.
 *   Remission      in Britain and Ireland there was no parole board before the Criminal Justice Act
 *                  1967 (first paroles 1968): convicts were released on licence ("ticket of leave",
 *                  1853) after about three-quarters of the term, and from 1940 local prisoners earned
 *                  a third off for good conduct.
 *   Release        gate money and a discharged prisoners' aid society (Britain 1862–1966, then NACRO);
 *                  a ticket-of-leave man reported to the police (Habitual Criminals Act 1869); the
 *                  Rehabilitation of Offenders Act 1974 made old convictions "spent".
 *   Riots          Dartmoor (January 1932), Hull (1976), Santa Fe (February 1980), Carandiru
 *                  (October 1992). Attica, Strangeways and Lucasville are in PrisonEras.js.
 *   Political      the named prisons of dictatorships for those convicted of political offences, and
 *   prisoners      the day the doors opened: the GDR's Bautzen and the Freikauf (1964–89), Franco's
 *                  Burgos and Carabanchel (amnesty 1977), Salazar's Peniche (25 April 1974), the
 *                  Greek junta's Gyaros (1974), Pinochet's camps, Argentina's Unit 9, Uruguay's
 *                  Penal de Libertad (1985), Brazil (amnesty 1979), Taiwan's Green Island, South
 *                  Korea's Seodaemun, Perm-36 (1987), Czechoslovakia's Jáchymov and Pankrác (1989–90),
 *                  Poland's internment (1981–82), Iran's Evin (the killings of 1988), Syria's
 *                  Tadmor and Sednaya (opened December 2024), Burma's Insein, Northern Ireland's
 *                  Maze (the hunger strike of 1981; release under the 1998 Agreement), Cuba's prisons
 *                  (the releases of 1979), North Korea's camps.
 *
 * Its own random stream. state.prisonDays = { seed, wasInside: { facility, served, licence } }
 */
import { Random } from '../../core/Random.js';
import { yearNow, cityStateOfDay } from '../world/Eras.js';
import { stateIdOf, regionsIn, changeRegion } from '../life/Regions.js';
import { OFFENSES } from './Offenses.js';
import { release } from './Prison.js';
import { regimeOf } from './PrisonEraRules.js';

const cc = (state) => state.character.countryId ?? 'US';
const sid = (state) => { try { return stateIdOf(state); } catch { return null; } };
const pd = (state) => (state.prisonDays ??= {});
const rngOf = (state) => {
  const p = pd(state);
  p.seed = ((p.seed ?? (((state.world?.seed ?? 13) * 2246822519) ^ 0x7e11)) * 1664525 + 1013904223) >>> 0;
  return new Random(p.seed);
};
const behave = (inc, n) => { inc.goodBehavior = Math.max(0, (inc.goodBehavior ?? 0) + n); };
const inGDR = (state) => cc(state) === 'DE' && /East Germany/.test(cityStateOfDay(state, state.character?.regionId)?.name ?? '');

/* ------------------------------------------------------------------ */
/* Political prisoners under regimes                                   */
/* ------------------------------------------------------------------ */
/**
 * { c, from, to, here?(state), prison(y), free?(y, rng) → text | null, die?: [yearFrom, yearTo, chance, cause], recant?: text }
 * The prison is the best-known for political prisoners in that place and time (approximation: many
 * others were held elsewhere).
 */
const POLITICAL = [
  { id: 'gdr', c: 'DE', from: 1950, to: 1989, here: inGDR, prison: () => 'the Stasi remand prison at Hohenschönhausen, then Bautzen II',
    free: (y, rng) => (y >= 1989 ? 'The amnesty of autumn 1989: the gates of Bautzen opened weeks before the Wall did.' : y >= 1964 && rng.chance(0.3) ? 'freikauf' : null),
    recant: 'You signed the statement renouncing your application to leave and promising loyalty to the Republic.' },
  { id: 'franco', c: 'ES', from: 1939, to: 1977, prison: (y) => (y < 1944 ? 'the Central Prison of Burgos' : 'Carabanchel Prison, Madrid'),
    free: (y) => (y >= 1977 ? 'The Amnesty Law of October 1977: the political prisoners of the dictatorship walked out of Carabanchel.' : null) },
  { id: 'salazar', c: 'PT', from: 1933, to: 1974, prison: () => 'the political prison in the fort at Peniche',
    free: (y) => (y >= 1974 ? '25 April 1974: the Carnation Revolution. Crowds came to the fort at Peniche and the PIDE\'s prisoners walked out.' : null) },
  { id: 'greekCivil', c: 'GR', from: 1947, to: 1958, prison: () => 'the island camp of Makronisos',
    free: (y, rng) => (rng.chance(0.15) ? 'You were released at last, under one of the measures of clemency after the civil war.' : null),
    recant: 'You signed the "declaration of repentance" and denounced your comrades in the newspaper of your home town.' },
  { id: 'junta', c: 'GR', from: 1967, to: 1974, prison: () => 'the prison island of Gyaros',
    free: (y) => (y >= 1974 ? 'July 1974: the junta fell after Cyprus, and the political prisoners came home from the islands.' : null) },
  { id: 'pinochet', c: 'CL', from: 1973, to: 1990, prison: (y) => (y === 1973 ? 'the Estadio Nacional, then the Chacabuco camp in the Atacama' : 'the Public Prison of Santiago'),
    free: (y, rng) => (y >= 1978 && rng.chance(0.35) ? 'Your sentence was commuted to exile under Decree 504: a plane out of Chile and a passport stamped for leaving.' : y >= 1990 ? 'Democracy returned in March 1990; the last political prisoners were released over the following years.' : null) },
  { id: 'argentina', c: 'AR', from: 1976, to: 1983, prison: () => 'Unit 9, La Plata, "at the disposal of the National Executive"',
    free: (y) => (y >= 1983 ? 'December 1983: the dictatorship ended and the prisoners held at the Executive\'s disposal were freed.' : null), die: [1976, 1978, 0.04, 'Taken from prison and disappeared during the military dictatorship'] },
  { id: 'uruguay', c: 'UY', from: 1973, to: 1985, prison: () => 'the Penal de Libertad (Military Prison No. 1)',
    free: (y) => (y >= 1985 ? 'March 1985: the amnesty law of the new democracy emptied the Penal de Libertad.' : null) },
  { id: 'brazil', c: 'BR', from: 1964, to: 1979, prison: () => 'the Tiradentes Prison, São Paulo, after the cells of the DOI-CODI',
    free: (y) => (y >= 1979 ? 'The Amnesty Law of August 1979: political prisoners and exiles alike were let go.' : null) },
  { id: 'whiteTerror', c: 'TW', from: 1951, to: 1987, prison: () => 'the prison on Green Island',
    free: (y) => (y >= 1987 ? 'Martial law was lifted in July 1987; the political prisoners of the White Terror were freed in the amnesties that followed.' : null) },
  { id: 'yushin', c: 'KR', from: 1972, to: 1987, prison: () => 'Seodaemun Prison, Seoul',
    free: (y) => (y >= 1987 ? 'After the June Struggle of 1987 an amnesty freed the political prisoners.' : null),
    recant: 'You signed the "ideological conversion" statement the prison demanded.' },
  { id: 'perm', c: 'RU', from: 1960, to: 1987, prison: (y) => (y < 1972 ? 'the Mordovian camps (Dubravlag)' : 'the strict-regime camp Perm-36'),
    free: (y) => (y >= 1987 ? 'February 1987: Gorbachev\'s pardons began to free the political prisoners of Perm and Mordovia.' : null),
    recant: 'You wrote the letter asking for a pardon and confessing your "mistakes".' },
  { id: 'czech', c: 'CZ', from: 1948, to: 1989, prison: (y) => (y < 1961 ? 'the uranium labour camps of Jáchymov' : 'Pankrác Prison, Prague'),
    free: (y) => (y >= 1990 ? 'President Havel\'s amnesty of 1 January 1990 opened the prisons.' : y >= 1960 && y <= 1962 ? 'The amnesty of 1960 freed most of the political prisoners of the 1950s.' : null) },
  { id: 'poland', c: 'PL', from: 1981, to: 1983, prison: () => 'the internment camp at Białołęka',
    free: (y) => (y >= 1982 ? 'You were released from internment as martial law was wound down.' : null) },
  { id: 'iran', c: 'IR', from: 1979, to: 2026, prison: () => 'Evin Prison, Tehran',
    free: (y, rng) => (rng.chance(0.1) ? 'Released on heavy bail, your passport kept by the court.' : null), die: [1988, 1988, 0.4, 'Executed in the prison massacres of 1988'] },
  { id: 'shah', c: 'IR', from: 1963, to: 1978, prison: () => 'Qasr Prison, Tehran',
    free: (y) => (y >= 1978 ? 'The revolution emptied the Shah\'s prisons: you walked out of Qasr in the crowds.' : null) },
  { id: 'syria', c: 'SY', from: 1980, to: 2024, prison: (y) => (y < 2001 ? 'Tadmor Military Prison, Palmyra' : 'Sednaya Military Prison'),
    free: (y) => (y >= 2024 ? '8 December 2024: the regime fell and the rebels broke open the cells of Sednaya.' : null), die: [1980, 2024, 0.04, 'Died under torture in a Syrian military prison'] },
  { id: 'burma', c: 'MM', from: 1962, to: 2011, prison: () => 'Insein Prison, Rangoon',
    free: (y) => (y >= 2011 ? 'The amnesties of 2011–12 freed hundreds of political prisoners from Insein.' : null) },
  { id: 'cuba', c: 'CU', from: 1959, to: 2026, prison: (y) => (y < 1967 ? 'the Presidio Modelo on the Isle of Pines' : 'the Combinado del Este, Havana'),
    free: (y, rng) => (y >= 1979 && y <= 1980 ? 'One of the 3,600 political prisoners released after the "dialogue" of 1978–79.' : rng.chance(0.05) ? 'Released on condition you leave the country.' : null) },
  { id: 'nkCamp', c: 'KP', from: 1959, to: 2026, prison: () => 'a kwalliso political prison camp in the mountains', die: [1959, 2026, 0.06, 'Died of hunger and overwork in a North Korean political prison camp'] },
  { id: 'maze', c: 'GB', from: 1972, to: 1998, here: (s) => sid(s) === 'GB-NIR', prison: (y) => (y < 1976 ? 'the compounds of Long Kesh (special category status)' : 'the H-Blocks of HM Prison Maze'),
    free: (y) => (y >= 1998 ? 'Under the Good Friday Agreement\'s early-release scheme you walked out of the Maze.' : null) },
];
const politicalFor = (state) => {
  const y = yearNow(state);
  return POLITICAL.find((p) => p.c === cc(state) && y >= p.from && y <= p.to && (!p.here || p.here(state))) ?? null;
};
const POLITICAL_IDS = Object.fromEntries(POLITICAL.map((p) => [p.id, p]));

function placePolitical(ctx) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  if (!inc || inc.deathRow || inc.robben || regimeOf(state, inc) || inc.kind === 'foreign') return;
  const last = state.legal.record.at(-1);
  if (!OFFENSES[last?.offenseId]?.political) return;
  const p = politicalFor(state);
  if (!p) return;
  Object.assign(inc, { political: true, polKey: p.id, facility: p.prison(yearNow(state)) });
  ctx.log(`A political prisoner: ${inc.facility}.`, '👁️', 'bad');
}

function politicalYear(ctx, inc) {
  const { state } = ctx;
  const p = POLITICAL_IDS[inc.polKey];
  if (!p) return false;
  const y = yearNow(state);
  const rng = rngOf(state);
  if (p.die && y >= p.die[0] && y <= p.die[1] && rng.chance(p.die[2] * (inc.stance === 'resist' ? 1.5 : 1))) { ctx.die(p.die[3]); return true; }
  // The 1981 hunger strike in the Maze.
  if (p.id === 'maze' && y === 1981 && inc.stance === 'resist' && !inc.hungerStrike) {
    inc.hungerStrike = true;
    ctx.stat('health', -25);
    if (rng.chance(0.3)) { ctx.die('Died on hunger strike in the Maze Prison'); return true; }
    ctx.log('You joined the hunger strike for political status. Ten men died before it was called off in October; your family took you off it when you lost consciousness.', '✊', 'bad');
  }
  const text = p.free?.(y, rng);
  if (text === 'freikauf') {
    release(ctx, 'Bought free: the Federal Republic paid the GDR for your release. A bus with blanked-out windows took you over the border at Herleshausen to the West.');
    const west = regionsIn('DE').find((r) => !/East Germany/.test(cityStateOfDay(state, r.id)?.name ?? ''));
    if (west) changeRegion(ctx, west.id, 'Freikauf:', { voluntary: false });
    return true;
  }
  if (text) { release(ctx, text); return true; }
  if (inc.stance === 'recant' && (inc.served ?? 0) >= 1 && rng.chance(0.5)) { release(ctx, 'Your signed declaration was accepted. You were let out, watched, and never trusted again.'); return true; }
  return false;
}

/* ------------------------------------------------------------------ */
/* How you do your time                                                */
/* ------------------------------------------------------------------ */
function studyLabel(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (y < 1900) return '📖 Learn your letters with the chaplain\'s schoolmaster';
  if (c === 'GB' && y >= 1972) return '📚 Study with the Open University';
  if (c === 'US' && y >= 1942) return '📚 Study: the GED, then college if there is any';
  return '📚 Read everything in the prison library';
}
function stancePrompt(ctx, inc) {
  const { state } = ctx;
  const y = yearNow(state);
  inc.stanceAsked = true;
  const p = inc.political ? POLITICAL_IDS[inc.polKey] : null;
  const options = [
    { id: 'head', label: '🙇 Keep your head down', hint: 'Do your time, earn your remission' },
    ...(inc.political ? [] : y >= 1920 ? [{ id: 'gang', label: '🦂 Fall in with a gang', hint: 'Protection, at a price', tone: 'danger' }] : []),
    { id: 'study', label: studyLabel(state), hint: 'Leave with more than you came in with' },
    ...(p ? [{ id: 'resist', label: '✊ Keep resisting: protests, strikes, smuggled letters', hint: 'The guards will make you pay', tone: 'danger' }] : []),
    ...(p?.recant ? [{ id: 'recant', label: '✍️ Sign what they want you to sign', hint: 'An earlier way out' }] : []),
    { id: 'escape', label: '🏃 Plan an escape', hint: 'Almost never works', tone: 'danger' },
  ];
  ctx.prompt({ type: 'prisonDays.stance', icon: '🔒', title: 'How Will You Do Your Time?', text: `${inc.facility}: ${inc.yearsLeft} year${inc.yearsLeft === 1 ? '' : 's'} ahead of you.`, data: {}, options });
}

function stanceYear(ctx, inc) {
  const { state } = ctx;
  const rng = rngOf(state);
  const y = yearNow(state);
  switch (inc.stance) {
    case 'head': behave(inc, 1); ctx.stat('stress', -1); break;
    case 'gang': if (rng.chance(0.15)) { ctx.stat('health', -rng.int(5, 15)); ctx.log('A war between the gangs on the block: you were cut in the yard, and gave as good as you got.', '🔪', 'bad'); } break;
    case 'study':
      ctx.stat('smarts', rng.int(1, 2));
      inc.studyYears = (inc.studyYears ?? 0) + 1;
      if (cc(state) === 'US' && y >= 1942 && !state.education.degrees.some((d) => ['highschool', 'ged'].includes(d.type)) && inc.studyYears >= 2) ctx.emit('education:grantDiploma', { type: 'ged', note: 'You passed the GED in the prison school.' });
      else if (cc(state) === 'GB' && y >= 1972 && inc.studyYears === 4) { state.legal.flags.openUniversity = true; ctx.log('Four years of Open University courses by post and cassette: your credits added up to a degree, earned in a cell.', '🎓', 'milestone'); }
      break;
    case 'resist': ctx.stat('health', -3); ctx.stat('stress', 3); if (rng.chance(0.2)) { inc.yearsLeft += 1; inc.total += 1; ctx.log('For organising a protest on the wing you were given months in the punishment cells and time added to your sentence.', '✊', 'bad'); } break;
    case 'escape':
      if ((inc.served ?? 0) < 1 || inc.escapeTried) break;
      inc.escapeTried = true;
      if (rng.chance(y < 1900 ? 0.15 : y < 1960 ? 0.1 : 0.04)) {
        state.legal.fugitive = { yearsLeft: inc.yearsLeft, deathRow: false };
        state.legal.incarceration = null;
        ctx.stat('stress', 12);
        ctx.log(y < 1900 ? 'Over the wall on a rope of knotted blankets, and away before the morning count.' : 'A year of planning, a cut fence and a car waiting on the road. You were out, and every police force was looking for you.', '🏃', 'warn');
        return true;
      }
      inc.yearsLeft += 2; inc.total += 2;
      behave(inc, -3);
      ctx.stat('health', -6);
      inc.stance = 'head';
      ctx.log(`You were caught at the wall. ${y < 1900 ? 'The dark cell on bread and water' : 'Months in solitary confinement'}, and two years added for the attempt.`, '🚨', 'bad');
      break;
    default: break;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* A line of the year inside, by era                                   */
/* ------------------------------------------------------------------ */
const isGB = (s) => ['GB', 'IE'].includes(cc(s));
const isUS = (s) => cc(s) === 'US';
/** [id, when(state, y), text(state, y)] */
const DAYS = [
  ['separate', (s, y) => isGB(s) && y >= 1842 && y < 1900, () => 'The separate system: alone in your cell for months, working at a loom; a peaked mask over your face in the exercise yard, and a box stall in chapel so you could see only the chaplain.'],
  ['silent', (s, y) => isGB(s) && y >= 1834 && y < 1898, () => 'The silent system: you worked among other men and could be punished for a word or a glance. The bread-and-water punishment cell for whispering.'],
  ['treadmill', (s, y) => isGB(s) && y < 1899, () => 'Hard labour: hours on the treadmill, stepping on a wheel that ground nothing, or the crank in your cell, ten thousand turns before supper.'],
  ['oakum', (s, y) => isGB(s) && y < 1922, () => 'Picking oakum: old tarred ship\'s rope, unpicked by hand into fibre, so many pounds a day. Your fingertips split and bled.'],
  ['shotDrill', (s, y) => isGB(s) && y < 1899, () => 'Shot drill: lifting a cannonball, carrying it three paces, setting it down, for an hour at a time in the yard.'],
  ['hardBoard', (s, y) => isGB(s) && y >= 1865 && y < 1899, () => '"Hard labour, hard fare and hard board": under the Prison Act of 1865 your first month was on a plank bed with no mattress.'],
  ['skilly', (s, y) => isGB(s) && y < 1900, () => 'The food: skilly (a thin oatmeal gruel), a pint of cocoa, bread weighed to the ounce, and suet pudding on Sundays.'],
  ['letters', (s, y) => isGB(s) && y < 1920, () => 'The first letter you were allowed to send was after three months; then one letter and one twenty-minute visit, behind a wire screen, each quarter.'],
  ['openPrison', (s, y) => isGB(s) && y >= 1936 && (s.legal.incarceration?.goodBehavior ?? 0) >= 3, () => 'You were moved to an open prison: no wall, a farm to work, and a roll-call that was a matter of trust.'],
  ['porridge', (s, y) => isGB(s) && y >= 1900 && y < 1990, () => 'Porridge for breakfast, slopping out, the workshop sewing mailbags, an hour\'s association, and bang-up by six.'],
  ['threeToACell', (s, y) => isGB(s) && y >= 1970 && y < 1995, () => 'Three men in a cell built for one in the Victorian wing, two bunks and a mattress on the floor, for twenty-three hours a day.'],
  ['auburn', (s, y) => isUS(s) && y < 1904, () => 'The Auburn system: silence, striped uniforms, the lockstep from cell to workshop, a hand on the shoulder of the man in front.'],
  ['eastern', (s, y) => isUS(s) && sid(s) === 'PA' && y >= 1829 && y < 1913, () => 'Eastern State Penitentiary: your own cell and your own walled exercise yard, a hood over your head whenever you were moved, and the Bible for company.'],
  ['contractLabor', (s, y) => isUS(s) && y < 1930, () => 'Contract labour: the warden hired your work out to a company making shoes, brooms and harness, and the company kept the profit.'],
  ['messHall', (s, y) => isUS(s) && y >= 1904 && y < 1970, () => 'The mess hall at a bell: beans, bread, coffee, silence at the tables, and the gun gallery overhead.'],
  ['conjugal', (s, y) => isUS(s) && sid(s) === 'MS' && y >= 1918 && y < 2014, () => 'Parchman Farm let married men have visits from their wives in the "red houses" on Sundays: the oldest conjugal visiting in America.'],
  ['nation', (s, y) => isUS(s) && y >= 1955 && y < 1975, () => 'The Nation of Islam was recruiting on the yard: discipline, no pork, no drink, and men who read. The warden called it a cult; the courts (Cooper v. Pate, 1964) said they could worship.'],
  ['gangs', (s, y) => isUS(s) && y >= 1965, () => 'The yard is divided by race and by gang: the Mexican Mafia, the Aryan Brotherhood, the Black Guerrilla Family. Where you sit in the chow hall is a decision.'],
  ['doubleBunk', (s, y) => isUS(s) && y >= 1980, () => 'Double-bunked in a cell built for one: the mass incarceration years, more than two million behind bars by 2000.'],
  ['ramen', (s, y) => isUS(s) && y >= 1990, () => 'Commissary: ramen noodles became the currency of the yard, worth more than stamps.'],
  ['workRelease', (s, y) => isUS(s) && y >= 1965 && (s.legal.incarceration?.yearsLeft ?? 9) <= 1, () => 'Work release: out to a job in town by day, back behind the fence by night, your wages paid to the institution first.'],
  ['videoVisit', (s, y) => y >= 2014 && isUS(s), () => 'Visits went to video screens: twenty minutes with your family on a monitor, at a dollar a minute.'],
  ['phones', (s, y) => y >= 1990, () => 'Phone calls home, collect, at rates that cost your family more than the rent some months.'],
  ['solitary', (s, y) => (s.legal.incarceration?.goodBehavior ?? 0) === 0, (s, y) => (y < 1900 ? 'The dark cell: days in a black stone room on bread and water for breaking the rules.' : 'The hole: thirty days in segregation for a fight you didn\'t start.')],
  ['chaplain', () => true, (s, y) => (y < 1900 ? 'The chaplain visited every cell with tracts and the Bible; the Sunday sermon was the only time you heard a voice for more than a minute.' : 'The chaplaincy: a quiet room, a man who listened, and a reason to leave the wing on Sundays.')],
  ['cellmate', (s, y) => y >= 1900, () => 'A new cellmate who talked all night about the appeal that would get him out. It never did.'],
];

function dayLine(ctx, inc) {
  const { state } = ctx;
  const y = yearNow(state);
  const rng = rngOf(state);
  if (!rng.chance(0.6)) return;
  inc.daysSeen ??= [];
  const pool = DAYS.filter(([id, when]) => !inc.daysSeen.includes(id) && when(state, y));
  if (!pool.length) return;
  const [id, , text] = rng.pick(pool);
  inc.daysSeen.push(id);
  ctx.log(text(state, y), '🔒', 'info');
}

/* ------------------------------------------------------------------ */
/* Remission and licence before the parole board (Britain and Ireland)   */
/* ------------------------------------------------------------------ */
export function remissionFraction(state, inc) {
  const y = yearNow(state);
  if (!isGB(state) || y >= 1968) return null;
  if (y < 1853) return 0;
  if ((inc.total ?? 0) >= 3) return 0.25; // penal servitude: licence after about three-quarters
  return y >= 1940 ? 1 / 3 : y >= 1898 ? 1 / 6 : 0;
}
function remission(ctx, inc) {
  const { state } = ctx;
  const f = remissionFraction(state, inc);
  if (!f || inc.political || (inc.goodBehavior ?? 0) < 1 || inc.total >= 25) return false;
  if ((inc.served ?? 0) < Math.ceil(inc.total * (1 - f)) || inc.yearsLeft <= 0) return false;
  const y = yearNow(state);
  pd(state).licence = inc.total >= 3 && y >= 1853;
  release(ctx, inc.total >= 3 ? 'Released on licence with your remission: a ticket-of-leave man, to report to the police until the end of your term.' : 'Released with your remission for good conduct.');
  return true;
}

/* ------------------------------------------------------------------ */
/* Riots                                                               */
/* ------------------------------------------------------------------ */
const RIOTS = [
  { id: 'dartmoor', year: 1932, here: (s) => isGB(s) && cc(s) === 'GB' && ['GB-ENG', 'GB-WLS'].includes(sid(s)) && (s.legal.incarceration?.total ?? 0) >= 3, odds: 0.1, facility: 'HM Prison Dartmoor',
    text: 'January 1932, Dartmoor: the convicts mutinied over the porridge, set the administration block on fire and held the yard until the police and warders retook it with batons. Some of the men who led it got more years.' },
  { id: 'hull', year: 1976, here: (s) => cc(s) === 'GB' && sid(s) === 'GB-ENG', odds: 0.03, facility: 'HM Prison Hull',
    text: 'August 1976, Hull: prisoners took the roof for three days. When it ended, prison officers beat the men in reprisal; some were later convicted for it.' },
  { id: 'santafe', year: 1980, here: (s) => isUS(s) && sid(s) === 'NM', odds: 0.3, facility: 'the Penitentiary of New Mexico, Santa Fe',
    text: 'February 1980, Santa Fe: thirty-six hours in which prisoners held the penitentiary and killed thirty-three men, many of them informers, with blowtorches and bars. You hid in a cell and listened.' },
  { id: 'carandiru', year: 1992, here: (s) => cc(s) === 'BR', odds: 0.05, facility: 'the Carandiru Penitentiary, São Paulo',
    text: '2 October 1992, Carandiru: a fight in Pavilion 9 became a riot, and the military police went in. When they came out, 111 prisoners were dead. You survived by lying among the bodies.', die: 0.08 },
];
function riot(ctx, inc) {
  const { state } = ctx;
  const y = yearNow(state);
  const p = pd(state);
  for (const r of RIOTS) {
    if (r.year !== y || (p.riots ?? []).includes(r.id) || !r.here(state) || !rngOf(state).chance(new RegExp(r.facility.replace(/^(the |HM Prison )/, '').split(/[ ,]/)[0]).test(inc.facility ?? '') ? 0.9 : r.odds)) continue;
    (p.riots ??= []).push(r.id);
    inc.facility = r.facility;
    if (r.die && rngOf(state).chance(r.die)) { ctx.die('Killed in the Carandiru massacre'); return true; }
    ctx.stat('health', -6);
    ctx.emit('health:trauma', { amount: 10, source: 'a prison riot' });
    ctx.log(r.text, '🔥', 'bad');
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Release: the gate, and the record                                   */
/* ------------------------------------------------------------------ */
function released(ctx, was) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  if (was.political) return;
  if (isGB(state)) {
    if (y < 1967 && y >= 1862) ctx.log(`At the gate: your own clothes back, a few shillings of gratuity, and a man from the Discharged Prisoners' Aid Society with a railway warrant${was.licence ? '. As a ticket-of-leave man you must report to the police every month' : ''}.`, '🚪', 'info');
    else if (y >= 1967) ctx.log(`At the gate: a discharge grant, a travel warrant, and the address of a probation office.${c === 'GB' && y >= 1975 ? ' Under the Rehabilitation of Offenders Act your conviction will be "spent" after enough clean years, and you need not declare it to most employers.' : ''}`, '🚪', 'info');
    return;
  }
  if (c === 'US') {
    if (y < 1960) ctx.log('At the gate: a cheap suit, a bus ticket and ten dollars in gate money. Employers asked if you had "ever been in trouble", and checked.', '🚪', 'info');
    else if (y >= 2010) ctx.log('At the gate: a clear plastic bag of your things and a debit card with your gate money. Some cities now "ban the box" on applications; the background check still finds you.', '🚪', 'info');
    else ctx.log('At the gate: forty dollars of gate money and a bus ticket. Every job application asked about felony convictions.', '🚪', 'info');
  }
}

export const PrisonDaysModule = {
  id: 'prisonDays',
  order: 61.8,
  setup(engine) {
    engine.bus.on('legal:incarcerated', ({ ctx }) => { if (ctx.state.legal?.incarceration) placePolitical(ctx); });
  },
  init(state) { pd(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.legal || !state.character.alive) return;
    const p = pd(state);
    let inc = state.legal.incarceration;
    const ordinary = inc && !inc.deathRow && !['juvenile', 'brig'].includes(inc.kind) && !inc.robben && !regimeOf(state, inc);
    if (ordinary) {
      p.wasInside = { facility: inc.facility, political: Boolean(inc.political) };
      if (!inc.stanceAsked && (inc.total > 1 || inc.political)) { stancePrompt(ctx, inc); return; }
      if (riot(ctx, inc) || !state.character.alive) return;
      if (inc.political && politicalYear(ctx, inc)) { if (state.character.alive) released(ctx, p.wasInside); delete p.wasInside; return; }
      if (stanceYear(ctx, inc)) { delete p.wasInside; return; }
      if (remission(ctx, inc)) { released(ctx, { ...p.wasInside, licence: p.licence }); delete p.wasInside; return; }
      inc = state.legal.incarceration;
      if (inc) dayLine(ctx, inc);
      return;
    }
    // Released since last year (by the parole board, at the end of the term, or on appeal).
    if (p.wasInside && !inc) { released(ctx, p.wasInside); delete p.wasInside; }
  },
  resolvers: {
    stance(ctx, data, optionId) {
      const inc = ctx.state.legal.incarceration;
      if (!inc) return;
      inc.stance = optionId;
      const y = yearNow(ctx.state);
      const LINES = {
        head: 'You learned the rules of the wing: who to avoid, what not to say, and how to make a day pass.',
        gang: 'You were taken in by a gang. They will watch your back on the yard, and they will tell you when to watch someone else\'s.',
        study: y < 1900 ? 'The schoolmaster came to your cell twice a week with a slate and a primer.' : 'You put your name down for every class there was.',
        resist: 'You kept faith with your comrades: the protests, the smuggled notes, the refusals.',
        recant: 'You told the governor you were ready to sign.',
        escape: 'You began watching the routine: the count, the shift change, the blind spot by the wall.',
      };
      if (optionId === 'gang') { inc.gang = true; behave(inc, -2); }
      if (optionId === 'head') behave(inc, 1);
      if (optionId === 'recant') { ctx.stat('happiness', -10); ctx.log(POLITICAL_IDS[inc.polKey]?.recant ?? LINES.recant, '✍️', 'warn'); return; }
      ctx.log(LINES[optionId] ?? LINES.head, '🔒', optionId === 'gang' || optionId === 'escape' ? 'warn' : 'info');
    },
  },
};

export { POLITICAL, politicalFor };
