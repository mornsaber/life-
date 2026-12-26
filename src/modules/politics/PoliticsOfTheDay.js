/**
 * Politics and government work of their day: how office was won and held, and how a government
 * job was got, before the rules we know.
 *
 *   The ballot     open voting until the secret ballot (Victoria 1856, Britain 1872, the US
 *                  states 1888–96, France's voting booth 1913): before it, "treating" the voters
 *                  with drink and dinners was how a seat was won, and bribery was common.
 *   Pay            British MPs were unpaid until 1911, Italian deputies until 1912, German
 *                  Reichstag members until 1906; British councillors until 1974. A seat was for
 *                  men of means.
 *   Qualification  a British MP had to own landed property until 1858.
 *   The Senate     US senators were chosen by state legislatures until the 17th Amendment (1913):
 *                  you courted the legislature, not the voters.
 *   Nomination     before direct primaries (Wisconsin 1903; most states by 1915) candidates were
 *                  chosen by party conventions and caucuses.
 *   Neutrality     the Hatch Act (1939) bars US federal employees from running; elsewhere civil
 *                  servants resign to stand. Serving officers sat in parliaments until the First
 *                  World War in Britain and much of Europe.
 *   Patronage      before merit hiring (Britain's open competition 1870, the Pendleton Act 1883,
 *                  Canada 1908...) a government post went to those with a patron: party, family,
 *                  standing. In the US "to the victor belong the spoils": a new administration
 *                  replaced federal clerks, postmasters and customs men with its own.
 */
import { Random } from '../../core/Random.js';
import { netWorth, isOnActiveDuty } from '../../core/State.js';
import { leaveJob } from '../career/CareerEngine.js';
import { yearNow } from '../world/Eras.js';
import { OFFICES } from './Offices.js';
import { stateIdOf } from '../life/Regions.js';
import { regionStateAt } from '../world/HistoricalData.js';
import { descentBar } from './Franchise.js';
import { africanDescent } from '../people/Ancestry.js';
import { priceLevel } from '../world/Countries.js';
import { wageScale } from '../economy/EraEconomy.js';
import { statuteIn, statuteOverride, SECRET_BALLOT_FROM, MEMBERS_PAID_FROM, MERIT_FROM } from './StatuteBook.js';
export { SECRET_BALLOT_FROM, MERIT_FROM };

const cc = (state) => state.character?.countryId ?? 'US';
const at = (table, c) => table[c] ?? table['*'];

export const secretBallot = (state) => statuteIn(state, 'secretBallot');

/** Members of the national legislature unpaid until: */
/** Local councillors unpaid until: */
const COUNCILLORS_PAID_FROM = { GB: 1974, IE: 1974, AU: 1990, NZ: 1974, '*': 1960, US: 1800 };

/** An office's salary (written in today's dollars) priced for the era, the country's wage level and the difficulty. */
export const officeSalary = (state, salary) => Math.round((salary ?? 0) * wageScale(state));
/** What an office pays this year (0 where it was unpaid). */
export function officePay(state, officeId, salary) {
  const o = OFFICES[officeId];
  salary = officeSalary(state, salary);
  if (!o) return salary;
  const y = yearNow(state);
  const c = cc(state);
  if (o.kind === 'legislative' && o.country && !statuteIn(state, 'paidLegislators', c)) return 0;
  if (['cityCouncil', 'schoolBoard'].includes(officeId) && y < at(COUNCILLORS_PAID_FROM, c)) return 0;
  return salary;
}
export const unpaidNote = (state, officeId) => (officePay(state, officeId, 1) ? null : 'Unpaid in this day: members lived on their own means');

/** US senators chosen by the state legislature. */
export const senateByLegislature = (state, officeId) => officeId === 'usSenator' && cc(state) === 'US' && yearNow(state) < 1913;
/** Nominated at a convention rather than in a primary. */
export const conventionEra = (state) => cc(state) === 'US' ? yearNow(state) < 1910 : true;

/**
 * America's states before statehood: [under US rule from, territorial legislature from, admitted,
 * name before US rule]. Before admission a territory had an appointed governor, a non-voting delegate
 * in Congress and no senators; before its legislature, no elected offices of its own. States not
 * listed were states (or the colonies that became them) throughout.
 */
export const STATEHOOD = {
  AK: [1867, 1913, 1959, 'Russian America'], HI: [1898, 1901, 1959, 'the Kingdom of Hawaii'],
  AZ: [1848, 1864, 1912, 'Mexico'], NM: [1848, 1851, 1912, 'Mexico'], OK: [1803, 1890, 1907, null],
  UT: [1848, 1851, 1896, 'Mexico'], WY: [1848, 1869, 1890, null], ID: [1846, 1863, 1890, null],
  WA: [1846, 1854, 1889, null], MT: [1803, 1864, 1889, null], ND: [1803, 1862, 1889, null], SD: [1803, 1862, 1889, null],
  CO: [1848, 1861, 1876, null], NV: [1848, 1861, 1864, 'Mexico'], NE: [1803, 1855, 1867, null], KS: [1803, 1855, 1861, null],
  OR: [1846, 1849, 1859, null], MN: [1803, 1849, 1858, null], CA: [1848, 1849, 1850, 'Mexico'], WI: [1800, 1836, 1848, null],
  IA: [1803, 1838, 1846, null], TX: [1845, 1845, 1845, 'Mexico, then the Republic of Texas'], FL: [1821, 1822, 1845, 'Spanish Florida'],
  MI: [1800, 1823, 1837, null], AR: [1803, 1819, 1836, null], MO: [1803, 1812, 1821, null], IL: [1800, 1812, 1818, null], AL: [1800, 1818, 1819, null], MS: [1800, 1800, 1817, null], IN: [1800, 1800, 1816, null], LA: [1803, 1804, 1812, null],
};
/** Offices a state's own government never had: Alaska has no counties (boroughs, from 1961), no
 * sheriffs (the State Troopers police it) and no elected district attorneys (the attorney general appoints them). */
const NO_SUCH_OFFICE = {
  AK: { countyCommissioner: 'Alaska has no counties: it is divided into boroughs (from 1961), governed by assemblies', countyClerk: 'Alaska has no counties (boroughs keep their own clerks, appointed)', countyTreasurer: 'Alaska has no counties', coroner: 'Alaska has no county coroners: the State Medical Examiner investigates deaths', sheriff: 'Alaska has no sheriffs: the State Troopers police it', districtAttorney: 'Alaska\'s district attorneys are appointed by the attorney general, not elected' },
  CT: { countyCommissioner: ['Connecticut abolished county government in 1960', 1960], countyClerk: ['Connecticut abolished county government in 1960: town clerks keep the records', 1960], countyTreasurer: ['Connecticut abolished county government in 1960', 1960] },
  RI: { countyCommissioner: 'Rhode Island has no county government', sheriff: 'Rhode Island\'s sheriffs are appointed by the state' },
  HI: { sheriff: 'Hawaii has no county sheriffs' },
};
const LOCAL = new Set(['schoolBoard', 'cityCouncil', 'countyCommissioner', 'countyClerk', 'countyTreasurer', 'coroner', 'constable', 'cityManager', 'sheriff', 'districtAttorney', 'mayor', 'judge']);

/** Whether this state (and year) had the office: a reason if not, or null. */
export function statehoodCheck(state, officeId) {
  if (cc(state) !== 'US') return null;
  const sid = stateIdOf(state);
  const y = yearNow(state);
  const name = stateNameOf(sid);
  const none = NO_SUCH_OFFICE[sid]?.[officeId];
  if (none) { const [why, from] = Array.isArray(none) ? none : [none, -Infinity]; if (y >= from) return why; }
  const h = STATEHOOD[sid];
  if (officeId === 'territorialDelegate') return inTerritory(state) ? null : `Only a territory sends a delegate to Congress${h && y >= admittedYear(state, sid) ? `: ${name} has been a state since ${admittedYear(state, sid)}` : ''}`;
  if (!h || ['president', 'vicePresident', 'cabinetSecretary'].includes(officeId)) return null;
  const [us, legislature, , before] = h;
  const admitted = admittedYear(state, sid);
  if (y < us) { const then = regionStateAt(state.character?.regionId, y)?.name ?? before; return `${name} is not yet American${then ? `: it is ${then.replace(/ \(.*\)$/, '')}` : ''}`; }
  if (y >= admitted) return null;
  if (officeId === 'governor') return `${name} is a territory until ${admitted}: its governor is appointed by the President`;
  if (officeId === 'usSenator') return `${name} has no senators until statehood (${admitted})`;
  if (officeId === 'usRep') return `${name} sends only a non-voting delegate to Congress until statehood (${admitted}): stand for Delegate instead`;
  if (y < legislature && (['stateRep', 'stateSenator'].includes(officeId) || LOCAL.has(officeId))) return `${name} has no elected government of its own until ${legislature}`;
  return null;
}
/** The year a territory became a state: history's, or sooner if its people (and you) pushed it through. */
export function admittedYear(state, sid = stateIdOf(state)) {
  const h = STATEHOOD[sid];
  if (!h) return -Infinity;
  return Math.min(h[2], state.world?.statehoodEarly?.[sid] ?? Infinity);
}
/** Living in an American territory (under US rule, not yet a state). */
export function inTerritory(state) {
  if (cc(state) !== 'US') return false;
  const sid = stateIdOf(state);
  const h = STATEHOOD[sid];
  const y = yearNow(state);
  return Boolean(h) && y >= h[0] && y < admittedYear(state, sid);
}
const TERRITORIAL_POSTS = ['territorialDelegate', 'stateRep', 'stateSenator', 'mayor'];
/**
 * The statehood campaign. A delegate (or a territorial legislator) can push: an enabling bill in
 * Congress, a constitutional convention at home, a referendum. Enough of it, late enough in the
 * territory's life, brings admission forward a few years. At statehood the territory's leading
 * figure is first in line for the new seats: the delegate is seated as its first Representative,
 * or runs for the Senate or the governorship with the whole territory knowing the name.
 */
function statehoodYear(ctx) {
  const { state } = ctx;
  const p = state.politics;
  const held = p?.office?.id;
  if (cc(state) !== 'US' || !held) return;
  const sid = stateIdOf(state);
  const h = STATEHOOD[sid];
  if (!h) return;
  const y = yearNow(state);
  const admitted = admittedYear(state, sid);
  const name = stateNameOf(sid);
  // Statehood day: first in line for the new seats.
  if (y === admitted && TERRITORIAL_POSTS.includes(held) && !p.statehoodDay) {
    p.statehoodDay = y;
    p.recognition = Math.min(100, (p.recognition ?? 0) + 25);
    p.firstInLine = { sid, year: y };
    ctx.log(`${name} is a state. Bonfires on the hills, a new star on the flag, and two Senate seats, a governorship and its own Representatives to fill.`, '⭐', 'milestone');
    return void ctx.prompt({ type: 'politicsOfTheDay.statehoodDay', icon: '⭐', title: `The State of ${name}`, text: `The territory everyone knows you fought for is a state. What now?`, options: [
      ...(held === 'territorialDelegate' ? [{ id: 'house', label: '🇺🇸 Take your seat as its first Representative', hint: 'The delegate is seated with a vote at last' }] : []),
      { id: 'senate', label: '🦅 Run for one of the new Senate seats', hint: 'Your name is the best known in the state' },
      { id: 'governor', label: '⭐ Run for its first elected governor' },
      { id: 'stay', label: '🏠 Stay where you are' },
    ], data: { sid } });
  }
  if (held === 'territorialDelegate' && y > admitted) return void ctx.emit('politics:leave', { reason: 'The territory became a state: its delegate\'s seat ended' });
  if (!inTerritory(state) || !TERRITORIAL_POSTS.includes(held) || y < h[1]) return;
  if ((p.statehoodAsked ?? -9) > y - 2 || state.prompts.some((q) => q.type.startsWith('politicsOfTheDay.statehood'))) return;
  p.statehoodAsked = y;
  const push = p.statehoodPush?.[sid] ?? 0;
  ctx.prompt({ type: 'politicsOfTheDay.statehood', icon: '🗺️', title: 'Statehood for ' + name, text: `${name} is still a territory: a governor sent from Washington, ${held === 'territorialDelegate' ? 'and you a delegate who may speak in Congress but not vote' : 'and a delegate in Congress who cannot vote'}. ${push ? `The cause has been building (${push} push${push === 1 ? '' : 'es'} so far).` : 'Many here want statehood.'}`, options: [
    { id: 'bill', label: '📜 Push an enabling act through Congress', hint: held === 'territorialDelegate' ? 'Your bill, your friends in the House' : 'Lobby the delegate and the committees' },
    { id: 'convention', label: '🏛️ Call a constitutional convention', hint: 'Write the state constitution before you are asked' },
    { id: 'referendum', label: '🗳️ Put statehood to the voters', hint: 'A big majority is hard to ignore' },
    { id: 'wait', label: '⏳ Not this year' },
  ], data: { sid } });
}
const STATE_NAMES = { AK: 'Alaska', HI: 'Hawaii', AZ: 'Arizona', NM: 'New Mexico', OK: 'Oklahoma', UT: 'Utah', WY: 'Wyoming', ID: 'Idaho', WA: 'Washington', MT: 'Montana', ND: 'North Dakota', SD: 'South Dakota', CO: 'Colorado', NV: 'Nevada', NE: 'Nebraska', KS: 'Kansas', OR: 'Oregon', MN: 'Minnesota', CA: 'California', WI: 'Wisconsin', IA: 'Iowa', TX: 'Texas', FL: 'Florida', MI: 'Michigan', AR: 'Arkansas', MO: 'Missouri', IL: 'Illinois', AL: 'Alabama', MS: 'Mississippi', IN: 'Indiana', LA: 'Louisiana', CT: 'Connecticut', RI: 'Rhode Island' };
const stateNameOf = (sid) => STATE_NAMES[sid] ?? sid;

/** Era rules on who may stand: a reason, or null. */
export function standCheck(state, officeId) {
  const o = OFFICES[officeId];
  if (!o) return null;
  const y = yearNow(state);
  const c = cc(state);
  const statehood = statehoodCheck(state, officeId);
  if (statehood) return statehood;
  // Barred from the rolls by descent or the Jim Crow laws: not an elector, so not a candidate.
  const elector = descentBar(state) ?? (/poll tax|Black men/.test(voteBar(state) ?? '') ? voteBar(state) : null);
  if (elector) return `Only electors may stand: ${elector.charAt(0).toLowerCase()}${elector.slice(1)}`;
  if (officeId === 'gb_mp' && y < 1858) {
    const landed = (state.housing?.properties ?? []).length || (state.farm?.acres ?? 0) > 0;
    if (!landed || netWorth(state) < 40000) return 'A Member must own landed property (the qualification lasted until 1858)';
  }
  if (senateByLegislature(state, officeId)) {
    const held = [state.politics?.office?.id, ...(state.politics?.history ?? []).map((h) => h.officeId)];
    if (!held.some((id) => ['stateRep', 'stateSenator', 'governor', 'usRep', 'mayor'].includes(id)) && (state.politics?.recognition ?? 0) < 50) return 'Senators are chosen by the state legislature (until 1913): you need standing in the state party first';
  }
  return null;
}

/** Whether a public job here and now asks you to stay out of elections, and why. */
export function neutralityBar(state) {
  const job = state.career?.job;
  const y = yearNow(state);
  const c = cc(state);
  if (isOnActiveDuty(state)) {
    if (y < 1918 && c !== 'US') return null;
    return c === 'US' ? 'Members of the armed forces on active duty can\'t run for office' : 'Serving members of the armed forces can\'t stand for election';
  }
  if (!job || !['federal', 'state', 'public'].includes(job.sector)) return null;
  if (c === 'US') return job.sector === 'federal' && y >= 1939 ? 'Federal employees can\'t run (Hatch Act)' : null;
  return 'Civil servants must resign before they stand';
}

/** When government posts began to be filled on merit (open competition or a civil-service law). */
const MUNICIPAL_LAG = { US: 1910, '*': 0 };
export function meritHere(state, sector) {
  const c = cc(state);
  const y = yearNow(state);
  if (!statuteIn(state, 'meritCivilService', c)) return false;
  // American city halls kept the spoils system a generation after the Pendleton Act.
  if (sector === 'municipal' && c === 'US' && statuteOverride(state, 'meritCivilService', c) == null) return y >= MUNICIPAL_LAG.US;
  return true;
}

/** The hiring bonus (or penalty) of patronage for a public post before merit hiring. */
export function patronageBonus(state, profession) {
  const sector = profession?.sector;
  if (!['federal', 'state', 'municipal', 'public'].includes(sector) || meritHere(state, sector)) return 0;
  let b = -0.15;
  if (state.civic?.party) b += 0.2;
  if ((state.society?.standing ?? 0) >= 40) b += 0.1;
  if (state.character.style?.peerage || state.nobility?.rank) b += 0.1;
  if (state.politics?.office || (state.politics?.history ?? []).length) b += 0.1;
  return b;
}
export const patronageNote = (state, profession) => (['federal', 'state', 'municipal', 'public'].includes(profession?.sector) && !meritHere(state, profession.sector) ? (state.civic?.party ? 'Patronage: your party connections help' : 'Patronage: posts go to those with a patron (join a party)') : null);

export const PoliticsOfTheDayModule = {
  id: 'politicsOfTheDay',
  order: 40.5,
  actions: {
    /** Buy a pocket borough seat from its patron (Britain before 1832). */
    buySeat(ctx) {
      const { state } = ctx;
      if (!pocketBoroughs(state)) return ctx.toast('No seats for sale: the Reform Act did for the pocket boroughs', 'warn');
      if (state.politics?.office) return ctx.toast('You already hold office', 'warn');
      const price = seatPrice(state);
      if (state.character.age < 21) return ctx.toast('From 21', 'warn');
      if (!ctx.spend(price, 'The price of a pocket borough', { credit: false })) return ctx.toast('A seat costs a fortune', 'warn');
      ctx.emit('politics:take', { officeId: 'gb_mp' });
      return ctx.log('You bought a seat from its patron: forty electors, all his tenants, voted as they were told. You are a Member of Parliament.', '🏛️', 'milestone');
    },
    /** Join the machine, or work for it this year. */
    machine(ctx) {
      const { state, rng } = ctx;
      if (!machineHere(state)) return ctx.toast('No machine to join here', 'warn');
      const m = (state.politics ??= {}).machine ??= { rank: -1, votes: 0, since: state.character.age };
      if (state.yearly?.['politics.machine']) return ctx.toast('Once a year', 'warn');
      (state.yearly ??= {})['politics.machine'] = 1;
      if (m.rank < 0) { m.rank = 0; return ctx.log('You joined the machine as a ward heeler: coal for widows at Christmas, a word with the judge, a job on the city payroll, and in return, votes.', '🎩', 'good'); }
      const delivered = rng.int(50, 400) * (m.rank + 1);
      m.votes += delivered;
      state.politics.recognition = Math.min(100, (state.politics.recognition ?? 0) + 3 + m.rank);
      ctx.earn(Math.round((Math.round(2000 * (m.rank + 1))) * wageScale(ctx.state)), 'The machine\'s thanks (a city sinecure)', {});
      if (m.votes >= 1500 * (m.rank + 1) && m.rank < MACHINE_RANKS.length - 1) { m.rank += 1; m.votes = 0; ctx.log(`You delivered your district. The organisation made you ${MACHINE_RANKS[m.rank].toLowerCase()}.`, '🎩', 'milestone'); }
      else ctx.log(`You got out ${delivered} votes for the ticket.`, '🗳️', 'info');
      if (rng.chance(0.06 + m.rank * 0.02)) ctx.emit('fame:scandal', { ctx, severity: 7, headline: 'a reform newspaper exposed the machine\'s padded payroll' });
      return undefined;
    },
  },
  resolvers: {
    statehood(ctx, data, optionId) {
      const { state } = ctx;
      const p = state.politics;
      const sid = data.sid;
      if (optionId === 'wait') return ctx.log('You let the statehood question rest for the year.', '⏳', 'info');
      const rng = new Random(((state.world?.seed ?? 5) * 7919 + yearNow(state) * 31) >>> 0);
      const gain = { bill: p.office?.id === 'territorialDelegate' ? 2 : 1, convention: 1, referendum: rng.chance(0.75) ? 2 : 0 }[optionId] ?? 0;
      (p.statehoodPush ??= {})[sid] = (p.statehoodPush[sid] ?? 0) + gain;
      p.recognition = Math.min(100, (p.recognition ?? 0) + 3 + gain);
      const h = STATEHOOD[sid];
      const y = yearNow(state);
      const lines = { bill: 'Your enabling bill went to the Committee on Territories.', convention: 'The delegates met for six weeks and wrote a constitution for a state that did not yet exist.', referendum: gain ? 'The territory voted for statehood by a landslide.' : 'The referendum passed, narrowly: Washington noticed the margin.' };
      // Enough pushing, late in the territory's life, and Congress moves sooner than it would have.
      const early = admittedYear(state, sid);
      if (h && p.statehoodPush[sid] >= 4 && early - y <= 8 && early - y > 1 && y - h[1] >= 10 && rng.chance(0.4)) {
        (state.world.statehoodEarly ??= {})[sid] = y + 1;
        return ctx.log(`${lines[optionId]} Then Congress passed the enabling act and the President signed it: ${stateNameOf(sid)} will be admitted next year, ${early - y - 1} year${early - y - 1 === 1 ? '' : 's'} sooner than it might have been.`, '⭐', 'milestone');
      }
      ctx.log(`${lines[optionId]} Statehood is a little closer.`, '🗺️', 'good');
    },
    statehoodDay(ctx, data, optionId) {
      const { state } = ctx;
      const p = state.politics;
      if (optionId === 'house') { ctx.emit('politics:take', { officeId: 'usRep', appointed: true }); return ctx.log('You were sworn in as the new state\'s first Representative, with a vote at last.', '🇺🇸', 'milestone'); }
      // The delegate's seat ends with the territory.
      if (p.office?.id === 'territorialDelegate') ctx.emit('politics:leave', { reason: 'The territory became a state: its delegate\'s seat ended' });
      if (optionId === 'senate' || optionId === 'governor') { p.recognition = Math.min(100, (p.recognition ?? 0) + 15); p.firstInLine.office = optionId === 'senate' ? 'usSenator' : 'governor'; return ctx.log(`You declared for ${optionId === 'senate' ? 'the Senate' : 'governor'} the week the state was born. File in Politics: your name carries.`, '🗳️', 'milestone'); }
      ctx.log('You stayed where you were and let others take the new seats.', '🏠', 'info');
    },
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    statehoodYear(ctx);
    const job = state.career?.job;
    const y = yearNow(state);
    // The spoils system: a new administration rewards its own.
    if (!job || cc(state) !== 'US' || !['federal', 'municipal'].includes(job.sector) || meritHere(state, job.sector) || y % 4 !== 1) return;
    const rng = new Random(((state.world?.seed ?? 3) * 40503 + y * 17) >>> 0);
    if (!rng.chance(0.5)) return; // the same party held on
    const odds = state.civic?.party ? 0.45 : 0.7;
    if (!rng.chance(odds)) return ctx.log('The new administration came in and swept out half the office. You kept your post.', '🧹', 'info');
    leaveJob(ctx, 'Replaced by the new administration (the spoils system)', { fired: true });
    ctx.log(`The new administration gave your post to one of its own: ${job.sector === 'federal' ? '"to the victor belong the spoils."' : 'the ward boss had a nephew.'}`, '🧹', 'bad');
  },
};

/** Who could endorse you, by the year their kind existed. */
const ENDORSE_FROM = { labor: { US: 1869, GB: 1868, '*': 1880 }, veterans: { US: 1866, '*': 1919 }, lawEnforcement: { '*': 1960 }, party: { '*': 0 }, editorial: { '*': 0 }, bar: { US: 1878, '*': 1880 }, parents: { US: 1897, '*': 1950 }, activists: { '*': 0 } };
export const endorsementNow = (state, id) => yearNow(state) >= at(ENDORSE_FROM[id] ?? { '*': 0 }, cc(state));
const ENDORSE_NAME = { labor: (y) => (y < 1900 ? 'The trades unions' : null), lawEnforcement: () => null, parents: (y) => (y < 1925 ? 'The Mothers\' Congress' : null), editorial: (y) => (y < 1900 ? 'The party newspapers' : null) };
export const endorsementName = (state, id, fallback) => ENDORSE_NAME[id]?.(yearNow(state)) ?? fallback;

/** The campaign's tools in the words of the day. */
export function campaignWords(state) {
  const y = yearNow(state);
  const c = cc(state);
  const tv = y >= (c === 'US' ? 1952 : c === 'GB' ? 1959 : 1965);
  const radio = y >= 1924;
  return {
    ad: tv ? '📺 Run a TV ad' : radio ? '📻 Buy radio time' : '🪧 Posters and handbills',
    attack: tv ? '🗡️ Attack ad' : radio ? '🗡️ A radio broadside' : '🗞️ A broadside in the party paper',
    adLog: tv ? 'Your ad is on every channel.' : radio ? 'Your voice was on the wireless across the district.' : 'Your posters went up on every wall and your handbills into every hand.',
    fundraise: y < 1900 ? '🎩 Call on the party\'s subscribers' : y < 1960 ? '🍽️ A fundraising dinner' : '📞 Fundraise',
    canvass: y < 1900 ? '🍺 Speak at the hustings and taverns' : '🚪 Canvass',
    debate: y < 1960 ? '🎤 Debate on the stump' : '🎤 Debate',
    nominated: conventionEra(state) ? 'the party convention' : 'the primary',
    treat: !secretBallot(state),
  };
}

/** "Primary" in the words of the day: a party convention before direct primaries. */
export const nomWord = (state, cap = false) => (cc(state) === 'US' && conventionEra(state) ? (cap ? 'Convention' : 'convention') : cap ? 'Primary' : 'primary');

/**
 * What a race costs in the money of its day, against today's figure: American campaigns before
 * broadcast advertising cost a fraction of today's; an unreformed British election before the
 * Corrupt Practices Act (1883) was ruinous (treating, transport, "head money"), and capped after.
 */
export function raceCostFactor(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'US') return y < 1920 ? 0.12 : y < 1952 ? 0.25 : y < 1975 ? 0.5 : y < 2000 ? 0.75 : 1;
  if (c === 'GB' || c === 'IE') return y < 1883 ? 2.5 : 1;
  return y < 1920 ? 0.3 : y < 1960 ? 0.5 : y < 1990 ? 0.8 : 1;
}
export const raceCost = (state, office) => Math.round((office?.cost ?? 0) * raceCostFactor(state));

/* ------------------------------------------------------------------ */
/* Who may vote                                                        */
/* ------------------------------------------------------------------ */
export const VOTING_AGE_18_FROM = { US: 1971, GB: 1970, FR: 1974, DE: 1970, IT: 1975, JP: 2016, CA: 1970, AU: 1973, IN: 1989, '*': 1972 };
const JIM_CROW_STATES = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA', 'OK', 'KY'];
/**
 * Why you can't vote here and now (or null): the voting age (21 until about 1970; 20 in Japan to
 * 2016), the property franchise (Britain: freeholders before 1832, £10 householders to 1867, men of
 * household to 1918), and in the Jim Crow South, the poll tax and literacy test until 1965.
 * Women's suffrage is the statute book's (politics/StatuteBook.js).
 */
export function voteBar(state) {
  const y = yearNow(state);
  const c = cc(state);
  const age = state.character.age;
  const voteAge = y < (VOTING_AGE_18_FROM[c] ?? VOTING_AGE_18_FROM['*']) ? (c === 'JP' ? 20 : 21) : 18;
  if (age < voteAge) return `The voting age is ${voteAge}`;
  const descent = descentBar(state);
  if (descent) return descent;
  if (c === 'GB' || c === 'IE') {
    const owns = (state.housing?.properties ?? []).length > 0 || (state.farm?.acres ?? 0) > 0;
    const householder = owns || (!state.housing?.withParents && (state.housing?.rental || owns));
    if (y < 1832 && (!owns || netWorth(state) < 20000)) return 'Only freeholders and the old borough franchise vote (until the Reform Act of 1832)';
    if (y < 1867 && !householder) return 'Only £10 householders vote (until 1867)';
    if (y < 1918 && !householder) return 'Only householders and lodgers of standing vote (until 1918)';
  }
  if (c === 'US' && y < 1965 && JIM_CROW_STATES.includes(stateIdOf(state)) && africanDescent(state)) {
    return y < 1870 ? 'Black men cannot vote here' : 'The poll tax and the literacy test keep Black voters off the rolls (until the Voting Rights Act, 1965)';
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Pocket boroughs and the machine                                     */
/* ------------------------------------------------------------------ */
/** Before the Reform Act (1832) a patron's borough seat could be bought outright. */
export const pocketBoroughs = (state) => cc(state) === 'GB' && yearNow(state) < 1832;
export const seatPrice = (state) => Math.round(500000 * priceLevel(state));
/** City machines (Tammany Hall and its cousins), about 1850–1960: you climb by delivering votes. */
export const MACHINE_RANKS = ['Ward heeler', 'Precinct captain', 'District leader', 'Ward boss', 'Boss of the machine'];
/** The big-city machines: Tammany, Chicago's Democrats, Philadelphia's Republicans, Pendergast,
 * Hague, Crump, the Old Regulars; not a frontier town or a farm county. */
const MACHINE_CITIES = new Set(['nyc', 'chicago', 'philadelphia', 'boston', 'pittsburgh', 'detroit', 'neworleans', 'sf', 'losangeles', 'midcity', 'dayton', 'minneapolis', 'atlanta', 'nashville', 'sanantonio', 'houston', 'dallas', 'dc', 'norfolk']);
export const machineHere = (state) => cc(state) === 'US' && yearNow(state) >= 1850 && yearNow(state) < 1965 && MACHINE_CITIES.has(state.character.regionId);
