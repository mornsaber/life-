/**
 * Addiction of its day: how people got hooked, on what, and what help there was, by year and
 * country. (The drug trade itself is crime/Drugs.js; Prohibition's speakeasies and bootleggers are
 * legal/LawOfTheDay.js and life/LeisureOfTheDay.js; rehab is HealthEngine, the years after it
 * health/Recovery.js; temperance societies are community/FaithOfTheDay.js.)
 *
 *   Over the counter   laudanum and the soothing syrups for babies, until the drug laws (the
 *                      Harrison Act 1914, the Dangerous Drugs Act 1920 ...: world/Eras.js
 *                      drugTradeIllegal); Bayer's Heroin for coughs (1898–1913); coca wines and
 *                      cocaine tonics (Coca-Cola dropped its cocaine in 1903).
 *   Opium              the pipe in China until the People's Republic stamped it out (about 1952),
 *                      in the colonial opium monopolies of Hong Kong, Singapore, Malaya, the
 *                      Dutch Indies, Indochina and Siam, in the dens of San Francisco's Chinatown
 *                      (until the 1909 Smoking Opium Exclusion Act) and London's Limehouse;
 *                      China's opium laws: Lin Zexu at Humen (1839), the trade legalised (1858),
 *                      the Qing's ten-year ban (1906).
 *   Pep pills          the Benzedrine inhaler (US, 1933 until prescription-only in 1959),
 *                      Pervitin (Germany, 1938–41), Philopon (Japan, 1941–51), purple hearts
 *                      (Britain, until the 1964 Act).
 *   Mother's little helper  Valium from the GP, 1963 to the 1980s.
 *   Prohibition's drinkers  wood-alcohol liquor and the doctor's "medicinal whiskey".
 *   Crack              American cities, 1984–94; the 1986 Act's hundred-to-one sentences.
 *   OxyContin          from 1996: the prescription, then (after the 2010 reformulation) heroin,
 *                      then fentanyl.
 *   Meth               rural America from the mid-1990s; pseudoephedrine behind the counter (2005).
 *   Help               the Keeley "gold cure" (1879–1920s), Alcoholics Anonymous (Akron, 1935;
 *                      abroad after the war), methadone maintenance (New York, 1964, and after),
 *                      buprenorphine, needle exchanges (Amsterdam 1984), Portugal's
 *                      decriminalisation (2001).
 *
 * state.addictionEras = { seen: {}, mat: { kind, since } | null }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow, drugTradeIllegal } from '../world/Eras.js';
import { activeConditions, getCondition } from './Conditions.js';
import { lifestyleOf } from './Lifestyle.js';
import { MEDS, ofDay } from './MentalHealth.js';
import { regionOf } from '../life/Regions.js';
import { childrenOf, ageOf } from '../people/People.js';
import { prohibitionHere } from '../legal/LawOfTheDay.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 4241) ^ (state.character.age * 349 + 0x3d + salt)) >>> 0);
const ensure = (state) => (state.addictionEras ??= { seen: {}, mat: null });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('addictionEras.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const has = (state, id) => activeConditions(state).some((c) => c.id === id && !c.remission);
const hook = (ctx, id, severity) => ctx.emit('health:injury', { conditionId: id, severity });
const RICH = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'DE', 'FR', 'NL', 'BE', 'CH', 'AT', 'DK', 'SE', 'NO', 'FI', 'IT', 'ES', 'JP'];

/** Where and when an opium pipe was a shop counter away: [from, until]. */
export const OPIUM_SMOKING = { CN: [1800, 1952], HK: [1842, 1946], SG: [1819, 1946], MY: [1800, 1946], ID: [1800, 1942], VN: [1862, 1954], TH: [1800, 1959], MO: [1800, 1946], TW: [1800, 1945], US: [1870, 1909], GB: [1870, 1920], IN: [1800, 1950], MM: [1826, 1948] };
/** Pep pills sold freely, or handed out: [from, until, name]. */
const PEP = { US: [1933, 1959, 'a Benzedrine inhaler from the drugstore'], DE: [1938, 1941, 'Pervitin, sold at the chemist as a pick-me-up'], JP: [1941, 1951, 'Philopon (hiropon) tablets, sold openly in every pharmacy'], GB: [1951, 1964, '"purple hearts" (Drinamyl), from a doctor or a dealer in a Soho club'] };
/**
 * Methadone maintenance in general use, and buprenorphine. Approximation: the year programmes
 * were available beyond a few pilot clinics (New York's Dole–Nyswander programme began in 1964;
 * America's federal rules came in 1972).
 */
export const METHADONE = { US: 1970, CA: 1964, GB: 1968, NL: 1968, AU: 1970, NZ: 1972, CH: 1975, DK: 1970, SE: 1966, IT: 1975, ES: 1990, DE: 1992, FR: 1995, IE: 1992, PT: 1977, IR: 2002, CN: 2004, IN: 2010 };
export const BUPRENORPHINE = { FR: 1996, GB: 1999, AU: 2000, DE: 2000, US: 2002, CA: 2007, IE: 2010, NZ: 2005, NL: 2000, CH: 2000, IT: 1999 };
/** Alcoholics Anonymous: founded in Akron in 1935, the Big Book in 1939; groups abroad after it. */
export const AA_FROM = { US: 1937, CA: 1943, AU: 1945, IE: 1946, GB: 1947, NZ: 1946, NL: 1948, SE: 1948, NO: 1948, DE: 1953, FR: 1960, MX: 1946, BR: 1947, ZA: 1946, JP: 1975, IN: 1957 };
const NEEDLES = { NL: 1984, GB: 1987, AU: 1986, US: 1988, CA: 1989, NZ: 1988, DE: 1988, CH: 1986, FR: 1989, IE: 1989 };

export const methadoneHere = (state) => yearNow(state) >= (METHADONE[cc(state)] ?? 9999);
export const buprenorphineHere = (state) => yearNow(state) >= (BUPRENORPHINE[cc(state)] ?? 9999);
export const aaHere = (state) => yearNow(state) >= (AA_FROM[cc(state)] ?? 1965);
export const opiumSmokingHere = (state) => { const o = OPIUM_SMOKING[cc(state)]; const y = yearNow(state); return Boolean(o) && y >= o[0] && y < o[1]; };
export const overTheCounter = (state) => !drugTradeIllegal(state);

/** The chemist's shelf before the drug laws. */
function counter(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (!overTheCounter(state) || a < 16 || has(state, 'opioids')) return false;
  // A baby who won't stop crying.
  const baby = childrenOf(state).find((p) => p.alive !== false && ageOf(state, p) <= 1);
  if (baby && ['US', 'GB', 'CA', 'AU', 'IE', 'NZ'].includes(cc(state)) && y >= 1849 && y < 1912 && rng.chance(0.3) && once(state, 'syrup')) {
    ctx.log(`For ${baby.firstName}'s teething, a bottle of soothing syrup from the chemist. It worked wonders. Nobody wrote on the label that it was morphine.`, '🍼', 'warn');
    return true;
  }
  const sick = activeConditions(state).some((c) => ['arthritis', 'backInjury', 'tuberculosis', 'cancer', 'copd', 'asthma', 'depression', 'anxiety'].includes(c.id));
  if (!rng.chance(sick ? 0.12 : 0.03) || !once(state, `counter${Math.floor(y / 10)}`)) return false;
  const heroin = y >= 1898 && y < 1913 && ['DE', 'US', 'GB', 'FR', 'NL', 'AT', 'CH', 'IT', 'RU', 'CA'].includes(cc(state));
  ctx.prompt({
    type: 'addictionEras.counter', icon: heroin ? '💊' : '🧪', title: heroin ? 'For Your Cough' : 'Laudanum',
    text: heroin
      ? 'The doctor recommends a new remedy from the Bayer company in Elberfeld for coughs and sleeplessness: Heroin. Not habit-forming, the advertisement says, unlike morphine.'
      : `For your ${sick ? 'pains' : 'nerves and your sleeplessness'}, the chemist has laudanum: tincture of opium in brandy, a few pence a bottle, no questions asked${cc(state) === 'GB' && y >= 1868 ? ' (only the "Poison" label since the Pharmacy Act of 1868)' : ''}.`,
    options: [
      { id: 'daily', label: '🥄 A spoonful every night', hint: 'It helps. It always helps.', tone: 'danger' },
      { id: 'sometimes', label: '🤏 Only on bad days' },
      { id: 'no', label: '🙅 Do without' },
    ],
    data: { heroin },
  });
  return true;
}

/** Coca wine and the cocaine tonics. */
function coca(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (y < 1885 || y >= 1914 || !['US', 'FR', 'GB', 'IT', 'DE'].includes(cc(state)) || state.character.age < 16 || !rng.chance(0.06) || !once(state, 'coca')) return false;
  ctx.log(cc(state) === 'US' && y < 1903 ? 'A glass of Coca-Cola at the soda fountain, "the ideal brain tonic": made, as everyone knew, from the coca leaf.' : 'A bottle of Vin Mariani, the coca wine the Pope himself endorses. You felt marvellous, for an hour.', '🍷', 'info');
  ctx.stat('happiness', 2);
  return true;
}

/** China's opium laws, as they came. */
function chinaOpium(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  if (cc(state) !== 'CN' || state.character.age < 10) return false;
  const news = { 1839: 'Commissioner Lin Zexu had the foreigners\' opium seized at Canton and destroyed in pits at Humen: more than a thousand tons, mixed with lime and salt and washed into the sea. The British will not let it rest.', 1858: 'The Treaty of Tianjin: after a second war, the opium trade is legal. The foreign ships unload in daylight now.', 1906: 'An imperial edict: opium is to be stamped out within ten years. Smokers must register; the dens are to close.', 1950: 'The new government has declared war on opium: smokers registered and sent for cure, dealers shot. Within a few years the dens are gone.' }[y];
  if (!news || !once(state, `cn${y}`)) return false;
  ctx.log(news, '🌺', 'info');
  return true;
}

function opiumDen(ctx, rng) {
  const { state } = ctx;
  const a = state.character.age;
  if (!opiumSmokingHere(state) || a < 16 || has(state, 'opioids')) return false;
  const common = ['CN', 'HK', 'SG', 'MY', 'ID', 'VN', 'TH', 'MO', 'TW', 'MM'].includes(cc(state));
  if (!rng.chance(common ? 0.08 : 0.015) || !once(state, `den${Math.floor(yearNow(state) / 10)}`)) return false;
  const colonial = { HK: 'the government opium monopoly', SG: 'the government opium farm', MY: 'the government opium farm', ID: 'the Dutch opium régie', VN: 'the French opium régie', MO: 'the licensed opium farm', TW: 'the Japanese government monopoly', MM: 'the licensed opium shops' }[cc(state)];
  ctx.prompt({
    type: 'addictionEras.den', icon: '🌺', title: 'The Opium Pipe',
    text: `${cc(state) === 'US' ? 'Down a Chinatown alley, a room of bunks and lamp smoke.' : cc(state) === 'GB' ? 'A room above a shop in Limehouse, by the docks: bunks, lamps, and the sweet smoke.' : `A friend takes you to a smoking house${colonial ? ` licensed by ${colonial}, which earns the government a fortune` : ''}.`} The pipe is offered; the lamp is lit.`,
    options: [
      { id: 'smoke', label: '🌫️ Lie down and smoke', tone: 'danger', hint: 'Easy to start. Few stop.' },
      { id: 'no', label: '🚶 Leave' },
    ],
    data: {},
  });
  return true;
}

function pepPills(ctx, rng) {
  const { state } = ctx;
  const p = PEP[cc(state)];
  const y = yearNow(state);
  const a = state.character.age;
  if (!p || y < p[0] || y >= p[1] || a < 16 || a > 40 || has(state, 'stimulants') || !rng.chance(0.06) || !once(state, 'pep')) return false;
  ctx.prompt({
    type: 'addictionEras.pep', icon: '⚡', title: 'A Pick-Me-Up',
    text: `Exams, night shifts, or just the long week: everyone you know is using ${p[2]}. Awake all night, and sharp with it.`,
    options: [{ id: 'yes', label: '⚡ Take them', tone: 'danger' }, { id: 'no', label: '😴 Sleep instead' }],
    data: {},
  });
  return true;
}

/** Valium from the GP: "mother's little helper". */
function helper(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (state.character.gender !== 'female' || y < 1963 || y >= 1986 || a < 25 || a > 60 || !RICH.includes(cc(state))) return false;
  const anx = getCondition(state, 'anxiety');
  if (!((anx && !anx.remission) || (state.stats.stress ?? 0) >= 65) || !rng.chance(0.15) || !once(state, 'valium')) return false;
  ctx.log('The doctor listened for four minutes and wrote a prescription for Valium. Half the women on your street have the same little yellow pills.', '💤', 'warn');
  ctx.stat('stress', -6);
  if (anx && !anx.remission && anx.diagnosed && !anx.care?.meds && ofDay(state, MEDS.benzo)) {
    anx.care ??= { therapy: null, meds: null, fit: 1, inNetwork: true, medYears: 0 };
    anx.care.meds = 'benzo';
    anx.care.medYears = 0;
    anx.treated = true;
  }
  return true;
}

function prohibitionDrink(ctx, rng) {
  const { state } = ctx;
  if (!prohibitionHere(state) || state.character.age < 18) return false;
  const l = state.health?.lifestyle;
  if (!(l?.drinking === 'heavy' || has(state, 'alcohol')) || !rng.chance(0.15) || !once(state, `dry${Math.floor(yearNow(state) / 5)}`)) return false;
  if (cc(state) === 'US' && rng.chance(0.4)) {
    ctx.log('Your doctor wrote you a prescription for "medicinal whiskey": a pint every ten days, perfectly legal, from the drugstore.', '🥃', 'info');
    return true;
  }
  ctx.stat('health', -rng.int(5, 15));
  ctx.log(rng.chance(0.5) ? 'A bottle from a man in a garage: industrial alcohol, badly "cleaned". You were sick for three days and your eyes have never been right since.' : 'Bathtub gin with a kick that wasn\'t the juniper. Wood alcohol: a man at the next table went blind.', '☠️', 'bad');
  return true;
}

function crack(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (cc(state) !== 'US') return false;
  if (y === 1986 && (has(state, 'stimulants') || state.legal?.crime) && once(state, 'ada1986')) {
    ctx.log('The Anti-Drug Abuse Act: five grams of crack now carries the same five-year minimum as five hundred grams of powder cocaine.', '⚖️', 'warn');
    return true;
  }
  const city = !['Rural', 'Small town'].includes(regionOf(state).type);
  if (y < 1984 || y > 1994 || a < 15 || a > 45 || !city || has(state, 'stimulants') || !rng.chance((state.finances?.lastYear?.gross ?? 0) < 25000 ? 0.05 : 0.015) || !once(state, 'crack')) return false;
  ctx.prompt({
    type: 'addictionEras.crack', icon: '⚡', title: 'Rock',
    text: 'Crack has come to the neighbourhood: cheap, five or ten dollars a rock, and a high that lasts ten minutes and leaves you wanting the next.',
    options: [{ id: 'yes', label: '🔥 Try it', tone: 'danger' }, { id: 'no', label: '🚶 Walk away' }],
    data: {},
  });
  return true;
}

function oxy(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (!['US', 'CA'].includes(cc(state))) return false;
  if (has(state, 'opioids') && y >= 2011 && once(state, 'pillsToHeroin')) {
    ctx.log(y >= 2015 ? 'The pills got hard to get after the reformulation and the crackdown. Heroin was cheaper; now every bag might be fentanyl.' : 'The new OxyContin can\'t be crushed, and the pill mills are closing. Heroin is cheaper, and easy to find.', '💉', 'bad');
    return true;
  }
  const pain = activeConditions(state).some((c) => ['backInjury', 'arthritis', 'cancer'].includes(c.id));
  if (y < 1996 || y > 2016 || a < 20 || a > 70 || has(state, 'opioids') || !rng.chance(pain ? 0.2 : 0.03) || !once(state, 'oxy')) return false;
  ctx.prompt({
    type: 'addictionEras.oxy', icon: '💊', title: 'OxyContin',
    text: `${pain ? 'For your pain' : 'After a minor operation'}, the doctor prescribes OxyContin, sixty tablets. The sales rep told him the risk of addiction is less than one percent.`,
    options: [
      { id: 'take', label: '💊 Take them as prescribed', hint: 'And the refills' },
      { id: 'few', label: '🤏 A few, then ibuprofen' },
      { id: 'no', label: '🙅 Don\'t fill it' },
    ],
    data: {},
  });
  return true;
}

function meth(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (cc(state) !== 'US' || y < 1995 || y > 2012 || a < 16 || a > 45 || has(state, 'stimulants')) return false;
  if (!['Rural', 'Small town'].includes(regionOf(state).type) || !rng.chance(0.04) || !once(state, 'meth')) return false;
  ctx.prompt({
    type: 'addictionEras.meth', icon: '🧪', title: 'Crank',
    text: `A cousin cooks it in a trailer out past the county road${y >= 2006 ? ', with cold pills bought a box at a time at a dozen pharmacies, since the 2005 law put them behind the counter' : ''}. It keeps you awake through double shifts, he says.`,
    options: [{ id: 'yes', label: '🧪 Try it', tone: 'danger' }, { id: 'no', label: '🚶 No' }],
    data: {},
  });
  return true;
}

/** Help of its day, for someone who needs it. */
function help(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  if (has(state, 'opioids') && !s.mat && (methadoneHere(state) || buprenorphineHere(state)) && rng.chance(0.3) && once(state, `matOffer${Math.floor(y / 5)}`)) {
    const bup = buprenorphineHere(state);
    ctx.prompt({
      type: 'addictionEras.mat', icon: '🏥', title: 'A Clinic',
      text: `${bup ? 'A doctor can prescribe buprenorphine (Suboxone, Subutex), or there\'s the methadone clinic' : 'There is a methadone clinic: a daily dose in a paper cup, taken in front of the nurse'}. It isn't "getting clean", people say. It is staying alive.`,
      options: [
        ...(bup ? [{ id: 'bup', label: '💊 Buprenorphine from a doctor', hint: 'A prescription, not a queue' }] : []),
        { id: 'methadone', label: '🥤 The methadone programme', hint: 'Every morning, in the line' },
        { id: 'no', label: '🙅 Not yet' },
      ],
      data: {},
    });
    return true;
  }
  if (has(state, 'alcohol') && rng.chance(0.25) && once(state, `drinkHelp${Math.floor(y / 10)}`)) {
    if (aaHere(state)) {
      ctx.prompt({
        type: 'addictionEras.aa', icon: '🪑', title: 'A Meeting',
        text: `A church basement, folding chairs, bad coffee. "My name is ..., and I'm an alcoholic." ${y < 1960 ? 'Alcoholics Anonymous: a fellowship started by two drunks in Akron, Ohio, in 1935.' : 'Alcoholics Anonymous meets here three nights a week.'}`,
        options: [{ id: 'go', label: '🪑 Keep coming back', hint: 'Twelve steps' }, { id: 'no', label: '🚪 Not for you' }],
        data: {},
      });
      return true;
    }
    if (cc(state) === 'US' && y >= 1879 && y < 1925) {
      ctx.prompt({
        type: 'addictionEras.keeley', icon: '💉', title: 'The Gold Cure',
        text: 'The Keeley Institute promises to cure drunkenness in four weeks: injections of "bichloride of gold" four times a day. Thousands swear by it.',
        options: [{ id: 'go', label: '💉 Take the cure', hint: 'It costs' }, { id: 'pledge', label: '🚱 Sign the temperance pledge instead' }, { id: 'no', label: '🙅 Neither' }],
        data: {},
      });
      return true;
    }
  }
  const l = state.health?.lifestyle;
  if (l?.injecting && yearNow(state) >= (NEEDLES[cc(state)] ?? 9999) && once(state, 'needles')) {
    ctx.log('A needle exchange opened near you: clean works, no names, and someone who asks how you are. Fewer people will get HIV and hepatitis C here.', '🩹', 'info');
    return true;
  }
  if (cc(state) === 'PT' && y === 2001 && (has(state, 'opioids') || has(state, 'stimulants')) && once(state, 'pt2001')) {
    ctx.log('Portugal has decriminalised the possession of drugs for personal use: no more arrests, a "dissuasion commission" and an offer of treatment instead.', '🇵🇹', 'good');
    return true;
  }
  return false;
}

/** Medication-assisted treatment: a year on it. */
function matTick(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  if (!s.mat) return;
  const c = getCondition(state, 'opioids');
  if (!c || c.remission) { s.mat = null; return; }
  c.severity = Math.round(clamp(c.severity - 12, 0, 100));
  const l = lifestyleOf(state);
  if (l) l.injecting = false;
  ctx.spend(ctx.today(s.mat.kind === 'bup' ? 1200 : 900), s.mat.kind === 'bup' ? 'Buprenorphine prescription' : 'Methadone programme', { allowDebt: true });
  const years = state.character.age - s.mat.since;
  if (years >= 3 && c.severity <= 10) {
    c.remission = true;
    c.treated = false;
    s.mat = null;
    ctx.log('After years on maintenance you tapered off, slowly, with your doctor. You are in recovery.', '🌱', 'good');
  }
}

export const AddictionErasModule = {
  id: 'addictionEras',
  order: 43.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || !state.health) return;
    if (state.legal?.incarceration) return;
    matTick(ctx);
    if (pending(state)) return;
    const rng = rngOf(state);
    help(ctx, rng) || chinaOpium(ctx) || counter(ctx, rng) || opiumDen(ctx, rng) || coca(ctx, rng) || pepPills(ctx, rng) || helper(ctx, rng) || prohibitionDrink(ctx, rng) || crack(ctx, rng) || oxy(ctx, rng) || meth(ctx, rng);
  },
  resolvers: {
    counter(ctx, data, optionId) {
      const rng = rngOf(ctx.state, 1);
      if (optionId === 'no') return ctx.log('You did without. The nights were long.', '🙅', 'info');
      ctx.stat('stress', -4);
      if (rng.chance(optionId === 'daily' ? (data.heroin ? 0.45 : 0.35) : 0.08)) {
        hook(ctx, 'opioids', rng.int(25, 40));
        return ctx.log(`One spoonful became two, then the bottle. Without it you sweat and shake and ache in every bone: you are, as the doctors put it, a ${data.heroin ? 'heroin' : 'laudanum'} habitué.`, '🥄', 'bad');
      }
      return ctx.log('It took the edge off. You were careful, or lucky.', '🥄', 'info');
    },
    den(ctx, _data, optionId) {
      if (optionId !== 'smoke') return ctx.log('You left the smoke behind you.', '🚶', 'info');
      const rng = rngOf(ctx.state, 2);
      ctx.stat('happiness', 3);
      if (rng.chance(0.3)) { hook(ctx, 'opioids', rng.int(30, 45)); return ctx.log('You went back the next night, and the next. The pipe owns your evenings now, and your wages.', '🌫️', 'bad'); }
      return ctx.log('A long, warm dream of a night. You didn\'t go back. Many did.', '🌫️', 'warn');
    },
    pep(ctx, _data, optionId) {
      if (optionId !== 'yes') return ctx.log('You slept on it instead.', '😴', 'info');
      const rng = rngOf(ctx.state, 3);
      ctx.stat('smarts', 1);
      if (rng.chance(0.15)) { hook(ctx, 'stimulants', rng.int(25, 40)); return ctx.log('A few pills became a few a day. You can\'t get up without them, or sleep with them.', '⚡', 'bad'); }
      return ctx.log('Two days without sleep and a crash like falling down stairs. You left them alone after that.', '⚡', 'warn');
    },
    crack(ctx, _data, optionId) {
      if (optionId !== 'yes') return ctx.log('You walked away. Some of your friends didn\'t.', '🚶', 'info');
      const rng = rngOf(ctx.state, 4);
      if (rng.chance(0.35)) { hook(ctx, 'stimulants', rng.int(35, 55)); return ctx.log('Ten minutes of the best you ever felt, and then the chase. Within months it was all you thought about.', '🔥', 'bad'); }
      return ctx.log('It scared you how much you wanted another. You never touched it again.', '🔥', 'warn');
    },
    oxy(ctx, _data, optionId) {
      if (optionId === 'no') return ctx.log('You didn\'t fill the prescription and managed on ibuprofen and stubbornness.', '🙅', 'info');
      const rng = rngOf(ctx.state, 5);
      ctx.stat('stress', -3);
      if (rng.chance(optionId === 'take' ? 0.12 : 0.02)) { hook(ctx, 'opioids', rng.int(25, 40)); return ctx.log('The pain went, and something else came: the refills ran out before the month did. You started seeing a second doctor, then a third.', '💊', 'bad'); }
      return ctx.log('The pills did their job, and you stopped when the bottle was empty.', '💊', 'info');
    },
    meth(ctx, _data, optionId) {
      if (optionId !== 'yes') return ctx.log('You said no. Your cousin lost his teeth, then his trailer.', '🚶', 'info');
      const rng = rngOf(ctx.state, 6);
      if (rng.chance(0.3)) { hook(ctx, 'stimulants', rng.int(30, 50)); return ctx.log('Three days awake, then a week of it, then a year. You don\'t recognise yourself in the mirror.', '🧪', 'bad'); }
      return ctx.log('You were awake for two days and felt like death on the third. Once was enough.', '🧪', 'warn');
    },
    mat(ctx, _data, optionId) {
      const s = ensure(ctx.state);
      if (optionId === 'no') return ctx.log('Not yet, you told the outreach worker. She left you her card.', '🙅', 'info');
      s.mat = { kind: optionId === 'bup' ? 'bup' : 'methadone', since: ctx.state.character.age };
      const c = getCondition(ctx.state, 'opioids');
      if (c) c.treated = true;
      return ctx.log(optionId === 'bup' ? 'You started buprenorphine. The cravings quietened; you could think about something else for the first time in years.' : 'You joined the methadone programme: the line every morning, the paper cup, the nurse watching you swallow. No more chasing, no more needles.', '🏥', 'good');
    },
    aa(ctx, _data, optionId) {
      if (optionId !== 'go') return ctx.log('You sat at the back, and didn\'t go back.', '🚪', 'info');
      const rng = rngOf(ctx.state, 7);
      const c = getCondition(ctx.state, 'alcohol');
      if (!c) return;
      c.severity = Math.max(0, c.severity - 15);
      if (rng.chance(0.25)) { c.remission = true; return ctx.log('Ninety meetings in ninety days, a sponsor, a coin. You are a sober alcoholic now, one day at a time.', '🪑', 'good'); }
      return ctx.log('You keep going. Some weeks you drink anyway. You keep going.', '🪑', 'warn');
    },
    keeley(ctx, _data, optionId) {
      const rng = rngOf(ctx.state, 8);
      const c = getCondition(ctx.state, 'alcohol');
      if (optionId === 'no' || !c) return ctx.log('You carried on as you were.', '🙅', 'info');
      if (optionId === 'pledge') {
        if (rng.chance(0.12)) { c.remission = true; return ctx.log('You signed the pledge in front of the whole hall, and kept it.', '🚱', 'good'); }
        return ctx.log('You signed the pledge, and broke it by Christmas.', '🚱', 'warn');
      }
      ctx.spend(ctx.today(2500), 'The Keeley cure', { allowDebt: true });
      if (rng.chance(0.15)) { c.remission = true; return ctx.log('Four weeks of gold injections (they were mostly alcohol, strychnine and atropine, it turned out). Whatever did it, you came home sober.', '💉', 'good'); }
      return ctx.log('Four weeks of injections and lectures. You were drinking again within the year.', '💉', 'bad');
    },
  },
};
