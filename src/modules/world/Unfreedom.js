/**
 * Unfree labour beyond chattel slavery (world/Bondage.js has that), and the choice slavery put to
 * those born on the other side of it.
 *
 *   Slaveholding families  a white heir in a slave society is left people in a will. Freeing them,
 *                          where the law still allowed it (Virginia made the freed leave the state from
 *                          1806; most of the Deep South forbade it without the legislature's leave by the
 *                          1850s, so the only way was to take them north, as Edward Coles did), or joining
 *                          the abolitionists (and leaving, as the Grimké sisters did); keeping them is
 *                          never a way to get ahead here: nothing is paid out for it.
 *   Serfdom                bound to the estate at birth: Russia (to 1861), the Habsburg lands (robot,
 *                          to 1848), Congress Poland and Romania (to 1864), Georgia (1864), the Baltic
 *                          provinces (1816–19), Prussia (Stein's edict, 1807); and the Roma held as slaves
 *                          in Wallachia and Moldavia until 1855–56. No leaving without the lord's leave.
 *   Indenture              the girmit: Indian labourers shipped on five-year contracts to Mauritius
 *                          (1834–1910), British Guiana, Trinidad and Jamaica (to 1917), Natal (1860–1911),
 *                          Suriname (1873–1916) and Fiji (1879–1916); Chinese "coolies" to Cuba and Peru
 *                          (1847–1874) on eight-year contracts; Pacific Islanders "blackbirded" to Queensland
 *                          (1863–1904).
 *   After emancipation     the American South: sharecropping and the settling-up ledger, debt peonage,
 *                          convict leasing of Black prisoners to mines, turpentine camps and plantations (to
 *                          1928 in Alabama), and the Great Migration north (1916–70).
 *   The twentieth century  Soviet dekulakization (1930–31) and the special settlements, the Great Terror
 *                          and the Gulag (1937–38, and again 1948–52), the Baltic deportations (1941, 1949);
 *                          Nazi Germany's Ostarbeiter (1942–44) and Japan's wartime labour mobilization of
 *                          Koreans (1939–45). France's STO is in WorldEpisodes; collectivisation of your
 *                          own farm in farm/FarmOfTheDay.js; the 1861 emancipation episode in WorldEpisodes.
 *
 * state.unfree = { status: 'serf'|'robi'|'indentured'|'settler'|null, since, until, bound (why you can't
 *                  leave), dest, seen: {} }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow, priceIndex } from './Eras.js';
import { stateIdOf, regionsInState, regionsIn, changeRegion, REGIONS } from '../life/Regions.js';
import { africanDescent } from '../people/Ancestry.js';
import { arrive } from './Migration.js';
import { hire, leaveJob } from '../career/CareerEngine.js';
import { getProfession } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';
import { COUNTRIES } from './Countries.js';
import { slaveSociety, isEnslaved } from './Bondage.js';
import { JIM_CROW } from './History.js';

const cc = (state) => state.character?.countryId ?? 'US';
const age = (state) => state.character.age;
const male = (state) => state.character.gender === 'male';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 6151) ^ ((state.character.birthYear ?? 1800) * 197 + state.character.age * 89 + salt)) >>> 0);
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const at = (s, id) => s.era?.events?.[id]?.year ?? null;
const money = (state, today) => `$${Math.max(1, Math.round(today * Math.max(0.01, priceIndex(yearNow(state))))).toLocaleString('en-US')}`;
const wealth = (state) => state.people?.wealth ?? 'low';
const seen = (state) => ((state.unfree ??= { status: null, seen: {} }).seen ??= {});
const busy = (state) => state.prompts.some((p) => String(p.type).startsWith('unfreedom.'));
const free = (state) => !state.legal?.incarceration && !state.military?.service && !isEnslaved(state);

/* ---------------------------------------------------------------- */
/* Serfdom                                                           */
/* ---------------------------------------------------------------- */

/** Where serfdom bound peasants at birth, until when, and roughly what share of the rural poor it bound. */
export const SERFDOM = {
  RU: { until: 1861, share: 0.5, word: 'a serf', lord: 'the barin', labour: 'barshchina, three days a week on the lord\'s fields' },
  UA: { until: 1861, share: 0.5, word: 'a serf', lord: 'the pan', labour: 'panshchyna, days of labour on the lord\'s fields' },
  BY: { until: 1861, share: 0.5, word: 'a serf', lord: 'the pan', labour: 'days of labour on the lord\'s fields' },
  LT: { until: 1861, share: 0.5, word: 'a serf', lord: 'the lord', labour: 'lažas, days of labour on the manor' },
  AT: { until: 1848, share: 0.55, word: 'a subject peasant (Untertan)', lord: 'the Grundherr', labour: 'the Robot, days of unpaid labour for the manor' },
  CZ: { until: 1848, share: 0.6, word: 'a subject peasant', lord: 'the lord of the manor', labour: 'the robota, days of unpaid labour for the manor' },
  HU: { until: 1848, share: 0.6, word: 'a jobbágy, a serf', lord: 'the landlord', labour: 'robot, days of unpaid labour and the ninth of the harvest' },
  SK: { until: 1848, share: 0.6, word: 'a serf', lord: 'the landlord', labour: 'robota and the ninth of the harvest' },
  PL: { until: 1864, share: 0.5, word: 'a peasant bound to labour rent', lord: 'the dziedzic', labour: 'pańszczyzna, days of labour on the manor' },
  RO: { until: 1864, share: 0.55, word: 'a clăcaș, bound to labour rent', lord: 'the boyar', labour: 'the clacă, days of unpaid labour for the boyar' },
  GE: { until: 1864, share: 0.5, word: 'a serf (qma)', lord: 'the prince', labour: 'labour and a share of every harvest' },
  EE: { until: 1816, share: 0.7, word: 'a serf', lord: 'the Baltic German baron', labour: 'corvée days at the manor' },
  LV: { until: 1819, share: 0.7, word: 'a serf', lord: 'the Baltic German baron', labour: 'corvée days at the manor' },
  DE: { until: 1807, share: 0.2, word: 'a hereditary serf (Erbuntertan) east of the Elbe', lord: 'the Junker', labour: 'labour service on the estate' },
};
const FREED = {
  RU: 'The Emancipation Manifesto is read in church: you are no longer anyone\'s property. The land comes with redemption payments for forty-nine years.',
  UA: 'The Tsar\'s Emancipation Manifesto is read in church: the serfs are free, though the land must be paid for.',
  BY: 'The Tsar\'s Emancipation Manifesto is read in church: the serfs are free, though the land must be paid for.',
  LT: 'The Tsar\'s Emancipation Manifesto is read in church: the serfs are free, though the land must be paid for.',
  AT: 'The Reichstag has passed Hans Kudlich\'s law: the Robot is abolished. Your labour is your own.',
  CZ: 'The revolution has ended the robota: the Reichstag\'s law frees the peasants from labour for the manor.',
  HU: 'The April Laws end serfdom: the jobbágy is a free man on his own land.',
  SK: 'The April Laws end serfdom: the land you work is yours.',
  PL: 'The Tsar\'s ukase gives the peasants of the Kingdom of Poland the land they work, with no more pańszczyzna.',
  RO: 'Prince Cuza\'s rural law ends the clacă and gives the peasants land of their own.',
  GE: 'The serfs of Georgia are freed, on terms their lords set.',
  EE: 'The Estonian peasants are declared free, though the land stays with the barons.',
  LV: 'The Livonian peasants are declared free, though the land stays with the barons.',
  DE: 'Stein\'s October Edict: "After Martinmas 1810 there will be only free people." Hereditary serfdom is over.',
};
/** The Roma of Wallachia and Moldavia, held as slaves (robi) of boyars and monasteries until 1855–56. */
const ROMA_FREED = 1856;

function bindAtBirth(state) {
  const c = cc(state);
  const y = state.character.birthYear;
  const s = SERFDOM[c];
  const rng = new Random((((state.world?.seed ?? 7) * 7349) ^ (y * 37 + 0x5e4f)) >>> 0);
  if (c === 'RO' && y < ROMA_FREED && rng.chance(0.06)) return { status: 'robi', since: y, until: ROMA_FREED, bound: 'You are held as a slave (rob): you cannot leave without your owner\'s word', seen: {} };
  if (!s || y >= s.until) return null;
  const odds = { low: s.share, middle: s.share * 0.25, upper: 0 }[wealth(state)] ?? 0;
  if (!rng.chance(odds)) return null;
  return { status: 'serf', since: y, until: s.until, bound: `You are ${s.word}: you cannot leave the estate without ${s.lord}'s pass`, seen: {} };
}

function serfYear(ctx) {
  const { state } = ctx;
  const u = state.unfree;
  const y = yearNow(state);
  const c = cc(state);
  const s = SERFDOM[c] ?? SERFDOM.RU;
  const rng = rngOf(state, 0x5e4f);
  if (y >= u.until) {
    const was = u.status;
    Object.assign(u, { status: null, bound: null, freedYear: y, was });
    ctx.stat('happiness', 8);
    // Russia's emancipation has its own episode (WorldEpisodes): the free/stay choice comes there.
    return ctx.log(was === 'robi' ? 'The prince\'s law frees the Roma: no one can be bought or sold in this land any more. Your owner was paid compensation; you were paid nothing.' : FREED[c] ?? 'Serfdom is abolished.', '🕊️', 'milestone');
  }
  if (age(state) === 12) ctx.log(u.status === 'robi' ? 'At twelve you were put to work for the boyar\'s household, as your parents had been.' : `At twelve you began the ${s.labour}.`, '🌾', 'info');
  if (age(state) < 14 || busy(state)) return;
  // The year's burdens.
  if (rng.chance(0.18)) {
    const lines = u.status === 'robi'
      ? ['Your owner sold a family from your settlement at the fair. The children went with a different buyer.', 'The monastery hired you out to a neighbouring estate for the season.']
      : c === 'RU' || c === 'UA' || c === 'BY'
        ? ['The barin raised the obrok again: the rent in money every serf household owes.', 'The barin lost three households of serfs at cards in Petersburg; they were sent to the new owner in the spring.', 'The steward had a man flogged in front of the village for working slowly.']
        : [`The steward added two days to the ${s.labour.split(',')[0]} for the harvest.`, 'The manor court fined your household for gathering wood in the lord\'s forest.'];
    ctx.log(rng.pick(lines), '⛓️', 'bad');
    ctx.stat('happiness', -3);
  }
  // Russia's recruit levy: the landlord chose who went to the army for twenty-five years.
  if (['RU', 'UA', 'BY', 'LT'].includes(c) && u.status === 'serf' && !seen(state).levy && rng.chance(0.06)) {
    seen(state).levy = 1;
    const sib = (state.people?.list ?? []).find((p) => p.relation === 'sibling' && p.gender === 'male' && p.alive !== false && !p.away);
    if (sib) {
      sib.away = true;
      return void ctx.log(`The barin chose your brother ${sib.firstName} for the recruit levy: ${y < 1834 ? 'twenty-five years' : 'twenty years'} in the army. The village keened for him as if he had died.`, '🪖', 'bad');
    }
  }
  if (rng.chance(0.07)) {
    return void ctx.prompt({ type: 'unfreedom.serf', icon: '⛓️', title: u.status === 'robi' ? 'Held as a Slave' : 'Bound to the Land', text: `${u.status === 'robi' ? 'The boyar owns you as he owns his horses. Some have run to the towns, or over the mountains.' : `Another year of ${s.labour}. Some have run: ${['RU', 'UA', 'BY'].includes(c) ? 'to the Don, to the new lands in the south, to Siberia' : 'to the towns, where no one asks questions'}.`}`, options: [
      { id: 'endure', label: '🫂 Endure, for the family' },
      { id: 'petition', label: '📜 Petition against the steward', hint: 'Petitions were often punished' },
      { id: 'run', label: '🏃 Run', hint: 'Caught runaways were flogged and returned', tone: 'danger' },
    ], data: {} });
  }
}

/* ---------------------------------------------------------------- */
/* Indenture                                                         */
/* ---------------------------------------------------------------- */

/** [destination, from, until, the place in the recruiter's words, years of contract] */
const GIRMIT = [
  ['MU', 1834, 1910, 'the sugar estates of Mauritius', 5], ['GY', 1838, 1917, 'the sugar estates of British Guiana (Demerara)', 5],
  ['TT', 1845, 1917, 'the cane and cocoa estates of Trinidad', 5], ['JM', 1845, 1917, 'the estates of Jamaica', 5],
  ['ZA', 1860, 1911, 'the sugar estates of Natal', 5], ['SR', 1873, 1916, 'the plantations of Suriname (Sri Ram, the recruiters called it)', 5],
  ['FJ', 1879, 1916, 'the sugar estates of Fiji', 5],
];
const COOLIE = [['CU', 1847, 1874, 'the sugar estates of Cuba', 8], ['PE', 1849, 1874, 'the haciendas and the guano islands of Peru', 8]];
const BLACKBIRD = [['AU', 1863, 1904, 'the cane fields of Queensland', 3]];
const recruiting = (state) => {
  const c = cc(state);
  const y = yearNow(state);
  const table = c === 'IN' ? GIRMIT : c === 'CN' ? COOLIE : ['SB', 'VU'].includes(c) ? BLACKBIRD : [];
  return table.filter(([to, from, until]) => y >= from && y < until && COUNTRIES[to]);
};

function indentureYear(ctx) {
  const { state } = ctx;
  const u = state.unfree;
  const y = yearNow(state);
  const rng = rngOf(state, 0x91e7);
  if (y >= u.until) {
    u.status = null;
    u.bound = null;
    u.served = (u.served ?? 0) + 1;
    const ten = y - u.since >= 10;
    return void ctx.prompt({ type: 'unfreedom.served', icon: '📜', title: 'Your Contract Is Served', text: `Your indenture is over. You are a free labourer in ${COUNTRIES[cc(state)]?.name ?? 'the colony'}.${u.coolie ? ' The planters want you to sign again; the law here makes a Chinese worker without a contract liable to be taken up as a vagrant.' : ten ? ' You have been here ten years: the return passage is owed to you.' : ' A free passage home is owed only after ten years here; before that, you would pay your own.'}`, options: [
      { id: 'stay', label: '🏡 Stay, and make a life here', hint: 'A plot of land, a shop, a family: most stayed' },
      { id: 'again', label: '✍️ Sign another contract', hint: 'A bounty, and the same work' },
      ...(u.home ? [{ id: 'home', label: `🚢 Go home to ${COUNTRIES[u.home]?.name ?? 'your country'}`, hint: ten || u.coolie ? 'The passage is owed' : `About ${money(state, 60)} for the passage` }] : []),
    ], data: { ten } });
  }
  if (busy(state)) return;
  ctx.stat('stress', 4);
  if (rng.chance(0.35)) {
    const lines = u.coolie
      ? ['The overseer\'s whip and the sugar mill\'s eighteen-hour days at harvest: men in your barracks hanged themselves rather than go on.', 'Your wages were docked for "idleness" again; the contract\'s wage was four pesos a month, less the clothes and food they charged against it.', 'On the guano islands the dust burned your lungs; men jumped from the cliffs.']
      : ['You were docked a day\'s pay for an unfinished task: the overseer set tasks no one could finish.', 'Off the estate without a pass, you were arrested and fined, the "desertion" law.', 'The barracks of the coolie lines: one room per family, a mud floor, the latrine a ditch.', 'Holi in the lines: the drums came out, and for one night it was nearly home.'];
    ctx.log(rng.pick(lines), u.coolie ? '⛓️' : '🌾', 'warn');
    ctx.stat('health', -rng.int(1, 4));
  }
}

function signOn(ctx, dest) {
  const { state } = ctx;
  const [to, , , place, years] = dest;
  const from = cc(state);
  const rng = rngOf(state, 0x51f9);
  const voyage = from === 'CN' ? 'Months in the hold of a ship out of Macau, a hundred and more dead on the way.' : from === 'IN' ? 'Weeks in the depot at Garden Reach, then three months across the kala pani, the black water that cost you your caste.' : 'The recruiting ship carried you south with men from other islands, none of whom spoke your language.';
  try { arrive(ctx, to, { reason: 'indenture' }); } catch { /* the move's own rules */ }
  if (cc(state) !== to) return ctx.log('The emigration agent turned you away at the depot.', '🚢', 'info');
  ctx.stat('health', -rng.int(4, 10));
  state.unfree = { ...(state.unfree ?? {}), status: 'indentured', since: yearNow(state), until: yearNow(state) + years, dest: to, home: from, coolie: from === 'CN', bound: `Under indenture until ${yearNow(state) + years}: you may not leave the estate without a pass`, seen: seen(state) };
  try {
    const prof = getProfession('plantation') ?? getProfession('agriculture');
    if (prof) hire(ctx, { professionId: prof.id, levelId: prof.levels[0].id, employer: createEmployer(rng, state, prof, state.character.regionId) });
  } catch { /* the hiring rules of the day */ }
  ctx.log(`${voyage} You landed for ${years} years' indenture on ${place}.`, '🚢', 'milestone');
}

/* ---------------------------------------------------------------- */
/* The American South after slavery                                  */
/* ---------------------------------------------------------------- */

/** The year each state ended convict leasing (Alabama last, in 1928); chain gangs went on after. */
const LEASE_ENDS = { MS: 1890, TN: 1896, SC: 1897, LA: 1901, VA: 1904, GA: 1908, AR: 1913, TX: 1912, FL: 1923, AL: 1928, NC: 1933, KY: 1886, OK: 1909 };
const southernBlack = (state) => cc(state) === 'US' && JIM_CROW.includes(stateIdOf(state)) && africanDescent(state);
const NORTH = [['IL', 'Chicago'], ['MI', 'Detroit'], ['NY', 'New York, Harlem'], ['PA', 'Philadelphia or Pittsburgh'], ['OH', 'Cleveland'], ['CA', 'Los Angeles or Oakland']];

function convictLease(ctx) {
  const { state } = ctx;
  const inc = state.legal?.incarceration;
  const y = yearNow(state);
  if (!inc || inc.leased || inc.deathRow || inc.kind === 'juvenile' || inc.kind === 'brig') return;
  if (!southernBlack(state) || y < 1866) return;
  const ends = LEASE_ENDS[stateIdOf(state)] ?? 1910;
  const rng = rngOf(state, 0x1ea5);
  if (y < ends) {
    inc.leased = true;
    inc.facility = `leased by the state to ${rng.pick(['a coal mine', 'a turpentine camp', 'a brickyard', 'a cotton plantation', 'a railroad grading camp'])}`;
    ctx.log(`The state leased you out as convict labour: ${inc.facility.replace('leased by the state to ', '')}, worked in chains under a guard with a shotgun. The company pays the state; you are paid nothing. "One dies, get another."`, '⛓️', 'bad');
  } else if (y < 1955) {
    inc.leased = true;
    inc.facility = 'a county chain gang';
    ctx.log('You were sent to the chain gang, working the county roads in leg irons.', '⛓️', 'bad');
  }
}

/* ---------------------------------------------------------------- */
/* The year                                                          */
/* ---------------------------------------------------------------- */

const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'KG', 'TJ', 'TM'];
const BALTIC = ['EE', 'LV', 'LT'];
const CAMPS = ['Kolyma', 'Vorkuta', 'Norilsk', 'Karlag in Kazakhstan', 'the White Sea Canal', 'Dalstroi on the Pacific coast', 'Ukhta-Pechora'];
const EXILE_TO = ['novosibirsk', 'yekaterinburg', 'karaganda'];

function exile(ctx, text, until) {
  const { state } = ctx;
  const rng = rngOf(state, 0xe711);
  state.unfree = { ...(state.unfree ?? {}), status: 'settler', since: yearNow(state), until, bound: 'A special settler: you must report to the commandant and may not leave the settlement', seen: seen(state) };
  state.people.wealth = 'low';
  state.finances.cash = 0;
  if (state.career?.job) try { leaveJob(ctx, 'Deported'); } catch { /* */ }
  const to = EXILE_TO.map((id) => REGIONS[id]).filter(Boolean).find(() => rng.chance(0.5)) ?? REGIONS.novosibirsk;
  if (to) state.character.regionId = to.id;
  ctx.stat('health', -10);
  ctx.stat('happiness', -20);
  ctx.log(text, '🚂', 'bad');
}

function arrest(ctx, why) {
  const { state } = ctx;
  const rng = rngOf(state, 0x9a1a);
  const years = rng.pick([5, 8, 10, 10]);
  if (state.career?.job) try { leaveJob(ctx, 'Arrested by the NKVD', { fired: true }); } catch { /* */ }
  state.legal.incarceration = { yearsLeft: years, total: years, facility: `a corrective labour camp of the Gulag (${rng.pick(CAMPS)})`, kind: 'prison', served: 0, political: true };
  (state.legal.record ??= []).push({ name: 'Counter-revolutionary activity (Article 58)', age: age(state), sentence: `${years} yr camp`, political: true });
  ctx.stat('happiness', -25);
  ctx.log(`${why} Three men came at night. An "NKVD troika" gave you ${years} years under Article 58 without a trial you were present for. A cattle truck east, then the camp.`, '🚪', 'bad');
}

function worldYear(ctx) {
  const { state } = ctx;
  const c = cc(state);
  const y = yearNow(state);
  const a = age(state);
  const rng = rngOf(state, 0xa11);
  const sn = seen(state);
  if (busy(state) || isEnslaved(state)) return;

  // An heir in a slave society: the will.
  if (slaveSociety(state) && !africanDescent(state) && a >= 21 && a <= 50 && !sn.heir && free(state)) {
    const odds = { upper: 0.25, middle: 0.06, low: 0 }[wealth(state)] ?? 0;
    if (rng.chance(odds)) {
      sn.heir = 1;
      const n = wealth(state) === 'upper' ? rng.int(8, 40) : rng.int(1, 4);
      const sid = stateIdOf(state);
      const law = c !== 'US' ? 'the law allows a carta de alforria, a letter of freedom'
        : ['MS', 'AL', 'GA', 'SC', 'LA', 'TX', 'AR'].includes(sid) && y >= 1850 ? 'the law here forbids freeing anyone without an act of the legislature: the only way is to take them north and free them there'
          : sid === 'VA' && y >= 1806 ? 'Virginia law makes anyone freed leave the state within a year'
            : 'the law allows a deed of manumission';
      return void ctx.prompt({ type: 'unfreedom.heir', icon: '📜', title: 'The Will', text: `${rng.chance(0.5) ? 'Your father' : 'An uncle'} has died, and the will leaves you ${n === 1 ? 'a person' : `${n} people`} held in slavery: men, women and children with names, whose families are on the same place. Here ${law}.`, options: [
        { id: 'free', label: c === 'US' && /forbids/.test(law) ? '🕊️ Take them north and free them' : '🕊️ Free them', hint: 'Your family and your neighbours will not forgive it' },
        ...(c === 'US' && y >= 1831 ? [{ id: 'abolition', label: '✊ Free them, and join the abolitionists', hint: 'In the South, it means leaving' }] : []),
        { id: 'keep', label: '⛓️ Keep them', tone: 'danger' },
      ], data: { n, north: c === 'US' && /forbids|leave the state/.test(law) } });
    }
  }

  // Indenture recruiters in the bazaars and the treaty ports.
  if (a >= 18 && a <= 32 && wealth(state) === 'low' && !sn.recruiter && !state.unfree?.status && free(state) && !state.education?.enrolled && (c !== 'CN' || male(state)) && (state.career?.job?.grade ?? 0) <= 2) {
    const open = recruiting(state);
    if (open.length && rng.chance(c === 'IN' ? 0.04 : 0.03)) {
      sn.recruiter = 1;
      const dest = rng.pick(open);
      const who = c === 'IN' ? 'An arkati, a recruiter for the emigration agent, found you at the market' : c === 'CN' ? 'A crimp from the Macau barracoons offered you work abroad' : 'A recruiting ship anchored off the village';
      return void ctx.prompt({ type: 'unfreedom.recruit', icon: '🚢', title: c === 'IN' ? 'The Arkati' : c === 'CN' ? 'Work Overseas' : 'The Recruiting Ship', text: `${who}. ${dest[4]} years' work on ${dest[3]}, wages, rations, a passage. ${c === 'IN' ? '"It is near Calcutta," he says. "The work is light." The ones who came back say otherwise.' : c === 'CN' ? 'He does not say that a man sold into the barracoons is locked in until the ship sails.' : 'Men who went before came back with axes, cloth and tobacco; some did not come back.'}`, options: [
        { id: 'sign', label: `✍️ Sign (${dest[4]} years)`, hint: 'A thumbprint on a paper you can\'t read' },
        { id: 'no', label: '🙅 Refuse' },
      ], data: { dest } });
    }
  }

  // The American South: sharecropping, the ledger and the road north.
  if (southernBlack(state) && y >= 1866 && y < 1970 && a >= 18 && a <= 50 && free(state)) {
    const job = state.career?.job;
    const farming = !job || ['agriculture', 'plantation'].includes(job.professionId);
    if (farming && y < 1950 && rng.chance(0.1)) {
      const owed = rng.int(20, 150);
      return void ctx.prompt({ type: 'unfreedom.settle', icon: '📒', title: 'Settling Time', text: `The cotton is ginned and sold, and the landlord has done the figuring. By his books, after your half of the crop, the furnish from the commissary at his prices and the interest, you owe him ${money(state, owed)}. Nobody has ever seen those books. You can't leave owing; the sheriff sees to that.`, options: [
        { id: 'stay', label: '🫂 Stay another year and try to work it off' },
        { id: 'dispute', label: '📒 Dispute the figures', hint: 'A Black tenant who questions a white man\'s books takes his life in his hands', tone: 'danger' },
        { id: 'night', label: '🌙 Leave by night with the family', hint: 'Under the "false pretences" laws, a debtor who leaves can be arrested' },
        ...(y >= 1916 ? [{ id: 'north', label: '🚂 Take the train north', hint: 'The Great Migration: the Chicago Defender says the mills are hiring' }] : []),
      ], data: { owed } });
    }
    if (((y >= 1916 && y < 1930) || (y >= 1940 && y < 1970)) && a <= 40 && !sn.migration && rng.chance(0.07)) {
      sn.migration = 1;
      return void ctx.prompt({ type: 'unfreedom.north', icon: '🚂', title: 'Bound for the Promised Land', text: `${y < 1930 ? 'The Chicago Defender is passed hand to hand: the packing houses and the mills up north are hiring, and paying in a day what you make here in a week. Labor agents are on the platforms, and the police are pulling them off the trains.' : 'Half the people you grew up with are in Chicago, Detroit or Los Angeles now. The war plants and the auto plants are hiring.'}`, options: [
        { id: 'go', label: '🚂 Go north', hint: 'The Illinois Central, the Seaboard, the Greyhound' },
        { id: 'stay', label: '🏡 Stay home' },
      ], data: {} });
    }
  }

  // The Soviet Union: dekulakization, the Terror, the deportations.
  const soviet = SOVIET.includes(c) && hap(state, 'russianRevolution');
  if (soviet && y >= 1930 && y <= 1931 && !sn.kulak && !state.farm?.acres && !state.unfree?.status) {
    sn.kulak = 1;
    const odds = { upper: 0.4, middle: 0.15, low: 0.02 }[wealth(state)] ?? 0;
    if (rng.chance(odds)) return exile(ctx, `The brigade came for ${a < 18 ? 'your family' : 'you'}: listed as kulaks, the farm and the animals taken for the collective, and an hour to pack. A cattle wagon east to a "special settlement" in ${rng.pick(['the Urals', 'the Narym marshes', 'the steppe of Kazakhstan', 'the northern forests'])}, where you dug the first winter's shelters out of the ground.`, a < 18 ? Math.max(y + 2, Math.min(1938, state.character.birthYear + 18)) : 1947);
  }
  if (soviet && a >= 22 && a <= 70 && free(state) && !state.legal?.incarceration) {
    const job = state.career?.job;
    const exposed = (job?.grade ?? 0) >= 5 || state.party?.member || state.military?.officer;
    const p = (y >= 1937 && y <= 1938 ? 0.012 : y >= 1948 && y <= 1952 ? 0.004 : 0) * (exposed ? 3 : 1) * (wealth(state) === 'upper' ? 1.5 : 1);
    if (p && rng.chance(p)) return arrest(ctx, y <= 1938 ? `A colleague, arrested last month, gave your name.` : 'Someone denounced you as a "rootless cosmopolitan".');
  }
  if (BALTIC.includes(c) && hap(state, 'ww2') && !state.era.events.ww2.axisWon && !sn.deport && free(state) && ((y === 1941 && at(state, 'ww2') <= 1940) || y === 1949)) {
    sn.deport = 1;
    if (rng.chance({ upper: 0.35, middle: 0.08, low: 0.02 }[wealth(state)] ?? 0)) return exile(ctx, `${y === 1941 ? 'On the night of 14 June' : 'In the March deportations'}, the trucks came: ${y === 1941 ? 'as "enemies of the people"' : 'as kulaks and "bandit" families'}, you were put in cattle wagons for Siberia.`, y === 1941 ? 1956 : 1958);
  }
  // Released from the camps after Stalin.
  const inc = state.legal?.incarceration;
  if (inc?.political && y >= 1956) {
    state.legal.incarceration = null;
    return void ctx.log('The Twentieth Party Congress has heard Khrushchev\'s secret speech. Your case was reviewed and you were released, rehabilitated "for lack of the elements of a crime". The years are not given back.', '🕊️', 'milestone');
  }

  // The Second World War: forced labour for the Reich and for Japan.
  if (hap(state, 'ww2') && a >= 16 && a <= 40 && free(state) && !sn.wartime) {
    const w0 = at(state, 'ww2') ?? 1939;
    if (['PL', 'UA', 'BY', 'RU'].includes(c) && y >= w0 + 3 && y <= w0 + 5 && rng.chance(c === 'RU' ? 0.04 : 0.1)) {
      sn.wartime = 1;
      return void ctx.prompt({ type: 'unfreedom.ost', icon: '🏭', title: 'The Labour Office', text: `${c === 'PL' ? 'The German labour office has posted your name: every Pole of your year is to report for work in the Reich.' : 'The Germans are rounding up young people in the market square to send them to the Reich as Ostarbeiter.'} Those who don't report have their families' ration cards taken; those caught hiding are shot or sent to a camp.`, options: [
        { id: 'go', label: '🚂 Go', hint: 'A badge on your chest (P, or OST), factories under the bombing, starvation rations' },
        { id: 'hide', label: '🏚️ Hide', hint: 'With relatives in the country, or the forest', tone: 'danger' },
        { id: 'partisans', label: '🌲 Join the partisans', tone: 'danger' },
      ], data: {} });
    }
    if (c === 'KR' && male(state) && y >= Math.max(w0, 1939) && y <= 1945 && rng.chance(0.06)) {
      sn.wartime = 1;
      ctx.stat('health', -12);
      ctx.stat('happiness', -18);
      return void ctx.log(`The village headman had a quota to fill. You were "mobilized" for labour in Japan: ${rng.pick(['the coal mines of Kyushu', 'the Hashima undersea mine', 'a munitions plant in Osaka', 'the Sakhalin mines'])}, working twelve-hour shifts for wages kept back "as savings" you never saw.`, '⛏️', 'bad');
    }
  }
}

export const UnfreedomModule = {
  id: 'unfreedom',
  order: 6.5,
  init(state) {
    if (state.unfree !== undefined) return;
    state.unfree = { status: null, seen: {} };
    if ((state.character.age ?? 0) > 0 || state.bondage?.status === 'enslaved') return;
    const bound = bindAtBirth(state);
    if (bound) state.unfree = bound;
  },
  guard(state, actionId) {
    if (state.unfree?.bound && (actionId === 'region.move' || actionId === 'migration.emigrate')) return state.unfree.bound;
    return null;
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    state.unfree ??= { status: null, seen: {} };
    convictLease(ctx);
    const st = state.unfree.status;
    if (st === 'serf' || st === 'robi') serfYear(ctx);
    else if (st === 'indentured') indentureYear(ctx);
    else if (st === 'settler' && yearNow(state) >= state.unfree.until) {
      Object.assign(state.unfree, { status: null, bound: null });
      ctx.log('Your name is struck from the register of special settlers. You may live where you like, except the big cities, and you need not report to the commandant any more.', '🕊️', 'milestone');
    }
    worldYear(ctx);
  },
  resolvers: {
    serf(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0x5e40);
      if (optionId === 'endure') { ctx.stat('happiness', -2); return ctx.log('You kept your head down. The harvest came in.', '🫂', 'info'); }
      if (optionId === 'petition') {
        if (rng.chance(0.5)) { ctx.stat('health', -6); return ctx.log('The petition was returned to the steward unread, and the signers were flogged.', '⛓️', 'bad'); }
        return ctx.log('The petition reached the governor. Nothing changed, but the steward was more careful for a while.', '📜', 'info');
      }
      if (rng.chance(0.3)) {
        Object.assign(state.unfree, { status: null, bound: null, ran: yearNow(state) });
        ctx.stat('happiness', 10);
        return ctx.log(`You ran, and were not found: ${['RU', 'UA', 'BY'].includes(cc(state)) ? 'among the Cossacks of the Don, where no one asks where a man came from' : 'in the town, under another name'}.`, '🏃', 'milestone');
      }
      ctx.stat('health', -12);
      ctx.stat('happiness', -8);
      ctx.log('You were caught on the road, flogged before the village and sent back to the fields.', '⛓️', 'bad');
    },
    recruit(ctx, data, optionId) {
      if (optionId !== 'sign') return ctx.log('You turned the recruiter away.', '🙅', 'info');
      signOn(ctx, data.dest);
    },
    served(ctx, data, optionId) {
      const { state } = ctx;
      const u = state.unfree;
      const rng = rngOf(state, 0x5e7d);
      if (optionId === 'again') {
        u.status = 'indentured';
        u.until = yearNow(state) + (u.coolie ? 4 : 5);
        u.bound = `Under indenture until ${u.until}: you may not leave the estate without a pass`;
        return ctx.log('You signed again, for the bounty and because there was nothing else.', '✍️', 'info');
      }
      if (optionId === 'home') {
        if (!data.ten && !u.coolie) ctx.spend(Math.round(60), 'Passage home', { allowDebt: false });
        try { arrive(ctx, u.home, { reason: 'returning from indenture' }); } catch { /* */ }
        return ctx.log('You went home, years older, to a village that had half forgotten you.', '🚢', 'milestone');
      }
      ctx.stat('happiness', 6);
      ctx.log(u.coolie ? 'You stayed. In time you opened a bodega with two other men from your barracks.' : rng.chance(0.5) ? 'You stayed, rented a few acres of your own to grow cane and rice, and sent for a wife.' : 'You stayed, and opened a small shop in the village that grew up beside the estate.', '🏡', 'good');
    },
    heir(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0x4e1a);
      const family = (state.people?.list ?? []).filter((p) => ['mother', 'father', 'sibling'].includes(p.relation) && p.alive !== false);
      if (optionId === 'keep') {
        (state.unfree.seen ??= {}).held = data.n;
        ctx.stat('happiness', -4);
        return ctx.log(`You kept them. ${data.n === 1 ? 'A person' : `${data.n} people`} worked your land for nothing, and every one of them knew exactly what you were. History will say it plainly too.`, '⛓️', 'bad');
      }
      for (const p of family) p.relationship = clamp((p.relationship ?? 60) - 30, 0, 100);
      ctx.stat('stress', 8);
      if (optionId === 'abolition') {
        const r = ['PA', 'MA', 'NY', 'OH'].flatMap((s) => regionsInState(s));
        if (r.length) changeRegion(ctx, rng.pick(r).id, 'Threatened by your neighbours, you left the South.', { voluntary: true });
        state.unfree.seen.abolitionist = yearNow(state);
        return ctx.log(`You freed ${data.n === 1 ? 'the one person' : `all ${data.n}`} you were left, and went north to speak and write for the anti-slavery societies. Your family has disowned you; the South calls you a traitor to your class.`, '✊', 'milestone');
      }
      if (data.north) {
        const r = ['OH', 'PA', 'IL', 'IN'].flatMap((s) => regionsInState(s));
        if (r.length) changeRegion(ctx, rng.pick(r).id, 'You took them north.', { voluntary: true });
      }
      ctx.log(`You signed the deeds of manumission for ${data.n === 1 ? 'the person' : `all ${data.n} people`} you were left${data.north ? ', in a free state, where the law would let you' : ''}. Your relatives contested the will and your neighbours stopped calling.`, '🕊️', 'milestone');
    },
    settle(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0x5e77);
      if (optionId === 'stay') { ctx.stat('happiness', -4); ctx.stat('stress', 5); return ctx.log('Another year on the place, another year in his books.', '📒', 'info'); }
      if (optionId === 'dispute') {
        if (rng.chance(0.35)) { ctx.stat('health', -15); ctx.stat('happiness', -10); return ctx.log('Night riders came to your cabin the week after. The figures stood.', '🔥', 'bad'); }
        return ctx.log('He grumbled, and knocked a little off. You made sure not to win again.', '📒', 'info');
      }
      if (optionId === 'night') {
        if (rng.chance(0.3)) {
          state.legal.incarceration = { yearsLeft: 1, total: 1, facility: 'the county jail', kind: 'jail', served: 0 };
          return ctx.log('The sheriff caught you at the county line, charged under the false-pretences law: obtaining an advance with intent to defraud. The court fined you a sum you could not pay.', '🚓', 'bad');
        }
        const r = JIM_CROW.filter((s) => s !== stateIdOf(state)).flatMap((s) => regionsInState(s));
        if (r.length) changeRegion(ctx, rng.pick(r).id, 'You left by night with what you could carry.', { voluntary: true });
        return undefined;
      }
      return goNorth(ctx, rng);
    },
    north(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('You stayed home, near your people and the church.', '🏡', 'info');
      return goNorth(ctx, rngOf(ctx.state, 0x4041));
    },
    ost(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0x0517);
      if (optionId === 'go') {
        ctx.stat('health', -14);
        ctx.stat('happiness', -18);
        return ctx.log(`You spent the rest of the war in ${rng.pick(['a munitions plant in the Ruhr', 'a farm in Bavaria', 'the Krupp works in Essen', 'an aircraft factory near Berlin'])}, a cloth badge on your chest, behind barbed wire at night, bombed by your own allies. ${cc(state) === 'RU' || cc(state) === 'UA' || cc(state) === 'BY' ? 'When you came home the NKVD screened you as a possible traitor.' : ''}`, '🏭', 'bad');
      }
      if (rng.chance(optionId === 'partisans' ? 0.2 : 0.15)) { ctx.stat('health', -20); return ctx.log('A neighbour informed. You escaped the round-up wounded; your family paid for it.', '🔥', 'bad'); }
      ctx.stat('stress', 10);
      return ctx.log(optionId === 'partisans' ? 'You went to the forest and joined the partisans.' : 'You hid in a relative\'s barn until the front passed.', optionId === 'partisans' ? '🌲' : '🏚️', 'warn');
    },
  },
};

function goNorth(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const opts = NORTH.filter(([s]) => (s !== 'CA' || y >= 1940) && regionsInState(s).length);
  const [sid, city] = rng.pick(opts.length ? opts : NORTH);
  const r = regionsInState(sid);
  if (r.length) changeRegion(ctx, rng.pick(r).id, `You went north, to ${city}, with a cardboard suitcase and a shoebox lunch.`, { voluntary: true });
  ctx.stat('happiness', 6);
  ctx.log(y < 1930 ? 'Up north there was no sign over the water fountain, though there was a line in the housing you would not be allowed to cross.' : 'Up north the plants paid union wages, and the restrictive covenants kept you to the South Side.', '🚂', 'milestone');
}
