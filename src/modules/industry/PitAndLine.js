/**
 * The pit and the line: the history that came for miners and railwaymen by name. The model's
 * own disasters, short time, strikes and closures are industry/IndustrialLife.js; the danger, the
 * dust and the company scrip career/WorkingConditions.js; the 1984–85 strike and the pit closures
 * after it world/StateEnterprises.js. This is the rest:
 *
 *   The pit      the great disasters on their days (Monongah 1907, Courrières 1906, Senghenydd 1913,
 *                Gresford 1934, Benxihu 1942, Marcinelle 1956, Coalbrook 1960, Mitsui Miike 1963,
 *                Chasnala 1975, Upper Big Branch 2010, Soma 2014) and Aberfan (1966); women barred
 *                from underground (Britain's Mines Act of 1842 until 1990, and the rest); the tin
 *                bath and the pithead baths; the 1926 lockout; the American coal wars (Ludlow 1914,
 *                Matewan 1920, Blair Mountain 1921); black lung, and what the law paid for it.
 *   The line     the Grouping (1923) and British Railways (1948); Beeching (1963); the last steam
 *                (1968); Rule 55 in the signal box; the Great Strike of 1877 and Pullman (1894);
 *                the diesel firemen (1963) and Amtrak (1971); the Indian railway strike (1974).
 *
 * Its own random stream, so the rest of the year falls as it would have.
 */
import { Random } from '../../core/Random.js';
import { yearNow, addEraWorkRule } from '../world/Eras.js';
import { getProfession } from '../career/JobTrees.js';
import { leaveJob } from '../career/CareerEngine.js';
import { stateIdHook } from '../life/StateIdHook.js';
import { getCondition } from '../health/Conditions.js';

const cc = (state) => state.character?.countryId ?? 'US';
const tplOf = (id) => { const p = getProfession(id); return p?.template ?? p?.id ?? id; };
const RAIL = ['railroad', 'steamRailway', 'railwayStations'];
const rngOf = (state) => new Random(((state.world?.seed ?? 3) * 7919 + state.character.age * 211 + 0x5a1) >>> 0);
const pl = (state) => (state.pitAndLine ??= { seen: {}, pitYears: 0 });
const once = (state, id) => { const m = pl(state); if (m.seen[id] != null) return false; m.seen[id] = yearNow(state); return true; };
const region = (state) => { try { return stateIdHook.of(state); } catch { return null; } };

/* ---- Who may go underground, and on the footplate ---- */

/** Women barred from work below ground: [from, until]. Approximations where noted. */
export const WOMEN_UNDERGROUND_BARRED = {
  GB: [1842, 1990], // the Mines and Collieries Act 1842; repealed by the Employment Act 1989
  IE: [1842, 1990],
  FR: [1874, 1990], // loi du 19 mai 1874; approximation for the end (France left ILO Convention 45 later)
  BE: [1911, 1990], // the law of 1911 (in force from 1914); approximation for the end
  DE: [1878, 2009], // the Gewerbeordnung amendment of 1878; approximation: Germany dropped the ban with ILO C45 in 2009
  JP: [1933, 1986], // the women-underground ban of 1928, in force 1933; approximation: equal-opportunity law of 1986
  IN: [1937, 2019], // the Mines Act regulations of 1937 (lifted in wartime 1943–46); women allowed underground again in 2019
  US: [1800, 1973], // state laws and custom: the first women hired underground in 1973
  AU: [1800, 1986], NZ: [1800, 1986], CA: [1800, 1978], ZA: [1911, 1996], // approximations
};
/** Wartime: women taken on at the stations and in the boxes (and let go after). */
const WAR_YEARS = (y) => (y >= 1915 && y <= 1919) || (y >= 1939 && y <= 1946);
addEraWorkRule((state, profession) => {
  if (state.character?.gender !== 'female' || !profession) return null;
  const id = profession.template ?? profession.id;
  const y = yearNow(state);
  const c = cc(state);
  if (id === 'coalMining') {
    const bar = WOMEN_UNDERGROUND_BARRED[c];
    if (bar && y >= bar[0] && y < bar[1]) return c === 'GB' || c === 'IE' ? 'Women have been barred from work underground since the Mines Act of 1842 (the pit-brow lasses work only on the surface)' : `Women are barred from work underground (until about ${bar[1]})`;
    return null;
  }
  // The footplate stayed men's work for the whole age of steam (women cleaners in the Second World War aside).
  if (id === 'steamRailway' && !(y >= 1940 && y <= 1945)) return 'The footplate is men\'s work';
  if (id === 'railwayStations' && !WAR_YEARS(y) && y < (c === 'GB' || c === 'IE' ? 1975 : 1970)) return `Women are taken on at the stations only in wartime (open from about ${c === 'GB' || c === 'IE' ? 1975 : 1970})`;
  return null;
});

/* ---- The disasters ---- */

/**
 * [id, cc, year, region (where it was), dead, what happened, what came after].
 * Region null: a small coalfield where your pit could be anywhere in it.
 */
export const PIT_DISASTERS = [
  ['courrieres', 'FR', 1906, 'FR-HDF', 1099, 'On 10 March a coal-dust explosion tore through the Courrières mines in the Pas-de-Calais: 1,099 dead, the worst in Europe\'s history.', 'German rescue teams came from Westphalia; twenty days later thirteen survivors walked out of the dark. The coalfield came out on strike against the company.'],
  ['monongah', 'US', 1907, 'WV', 362, 'On 6 December explosions wrecked Monongah Mines No. 6 and No. 8 in West Virginia: 362 dead by the official count, many of them Italian immigrants.', 'It was the worst mine disaster in American history. Congress set up the Bureau of Mines in 1910.'],
  ['senghenydd', 'GB', 1913, 'GB-WLS', 439, 'On 14 October an explosion at the Universal Colliery, Senghenydd, killed 439 men and boys: the worst mining disaster in Britain.', 'The manager and the company were fined for breaches of the Coal Mines Act: about a shilling a life, the papers said.'],
  ['gresford', 'GB', 1934, 'GB-WLS', 266, 'On 22 September an explosion and fire in the Dennis section at Gresford, near Wrexham, killed 266. The district was sealed with most of the dead still inside.', 'The inquiry found the safety rules broken for years. The colliery bands still play the hymn "Gresford".'],
  ['benxihu', 'CN', 1942, 'CN-LN', 1549, 'On 26 April a gas and coal-dust explosion at Honkeiko (Benxihu), run by the Japanese in occupied Manchuria, killed 1,549 Chinese miners: the worst coal-mine disaster ever.', 'The ventilation was shut off to starve the fire, with men still below.'],
  ['marcinelle', 'BE', 1956, null, 262, 'On 8 August a fire at the Bois du Cazier, Marcinelle, killed 262 miners, 136 of them Italians who had come under the men-for-coal agreement.', 'Italy stopped sending miners to Belgium.'],
  ['coalbrook', 'ZA', 1960, null, 435, 'On 21 January the pillars at Coalbrook North colliery collapsed: 435 dead, almost all Black miners, who were never brought out.', 'The rescue drill could not reach them.'],
  ['miike', 'JP', 1963, null, 458, 'On 9 November a coal-dust explosion at Mitsui\'s Miike Mikawa pit killed 458. More than 800 survivors were left brain-damaged by carbon monoxide.', 'The families fought the company in the courts for decades.'],
  ['chasnala', 'IN', 1975, null, 375, 'On 27 December an explosion at Chasnala near Dhanbad broke into old flooded workings: water filled the pit and 375 miners drowned.', 'The pumps had to be flown in from abroad; it took weeks to reach the dead.'],
  ['upperBigBranch', 'US', 2010, 'WV', 29, 'On 5 April an explosion at Massey Energy\'s Upper Big Branch mine in Raleigh County, West Virginia, killed 29 miners.', 'Investigators blamed the company\'s disregard of the safety rules; its chief executive went to prison for a year for conspiring to break them.'],
  ['soma', 'TR', 2014, null, 301, 'On 13 May a fire at the Soma coal mine in Manisa filled the galleries with carbon monoxide: 301 dead, the worst in Turkey\'s history.', 'There were protests across the country over the safety of the mines.'],
];

/* ---- Strikes and the coal wars ---- */
const STRIKES = {
  // Britain, 1926: the lockout and the General Strike.
  lockout: { cc: 'GB', years: [1926], who: 'coal', title: 'Not a Penny Off the Pay', icon: '⛏️',
    text: 'The owners want lower wages and a longer day. The men are locked out from 1 May, and the TUC has called a General Strike in support: "Not a penny off the pay, not a minute on the day."',
    options: [['out', '✊ Stay out to the end', 'No pay; the soup kitchens and the coal tips'], ['back', '🚶 Drift back when others do', 'The Nottinghamshire men went back first']] },
  generalStrike: { cc: 'GB', years: [1926], who: 'rail', title: 'The General Strike', icon: '🚂',
    text: 'At midnight on 3 May the TUC calls out the railwaymen, the dockers and the printers for the locked-out miners. Volunteers are already offering to drive the trains.',
    options: [['out', '✊ Come out with the union', 'Nine days; the companies may not take everyone back'], ['work', '🚶 Report for work', 'Blackleg: they will remember']] },
  ludlow: { cc: 'US', years: [1913, 1914], region: 'CO', who: 'coal', title: 'The Tent Colony', icon: '⛺',
    text: 'The United Mine Workers have called the southern Colorado field out against Colorado Fuel & Iron. Evicted from the company houses, the families are living in tents at Ludlow; the company\'s guards have a machine gun on an armoured car.',
    options: [['colony', '⛺ Stay in the colony with the strikers', 'The militia is coming'], ['town', '🏠 Take the family to town', 'Out of the line of fire']] },
  blairMountain: { cc: 'US', years: [1920, 1921], region: 'WV', who: 'coal', title: 'The Coal Wars', icon: '🔫',
    text: 'In Matewan last May the police chief and the miners shot it out with the Baldwin-Felts agents evicting strikers. Now thousands of armed miners in red bandanas are marching on Logan County, where the operators\' deputies are dug in on Blair Mountain.',
    options: [['march', '🔫 March with them', 'The biggest armed rising since the Civil War'], ['home', '🏠 Stay home', 'The march will go on without you']] },
  greatStrike: { cc: 'US', years: [1877], who: 'rail', title: 'The Great Strike', icon: '🔥',
    text: 'The Baltimore & Ohio has cut wages by ten per cent, the second cut in a year. At Martinsburg the brakemen stopped the trains; the strike is running down the lines from Baltimore to Pittsburgh and Chicago.',
    options: [['out', '✊ Stop the trains', 'The militia and then federal troops'], ['work', '🚶 Keep working', 'The yards are full of angry men']] },
  pullman: { cc: 'US', years: [1894], who: 'rail', title: 'The Pullman Boycott', icon: '🛏️',
    text: 'The American Railway Union will not handle Pullman cars until Pullman restores its workers\' wages. The railroads are firing every man who refuses, and the courts have issued an injunction against the union.',
    options: [['out', '✊ Refuse the Pullman cars', 'Blacklisted if it fails'], ['work', '🚶 Handle the cars', 'Keep your job']] },
  india74: { cc: 'IN', years: [1974], who: 'rail', title: 'The Railway Strike', icon: '✊',
    text: 'On 8 May the railway unions\' joint committee calls an all-India strike for an eight-hour day and parity of pay. The government has begun arresting the union leaders before it starts.',
    options: [['out', '✊ Strike', 'Arrests and dismissals are threatened'], ['work', '🚶 Report for duty', 'Under police protection']] },
};

/* ---- One-off history: [id, where, years, trades, text, icon] ---- */
const RAIL_HISTORY = [
  ['grouping', 'GB', 1923, 'The Railways Act has grouped a hundred and twenty companies into four: the Great Western, the LMS, the LNER and the Southern.', '🚂'],
  ['br1948', 'GB', 1948, 'On 1 January the Big Four became British Railways, owned by the nation under the Transport Act. The engines will be repainted; the work is the same.', '🇬🇧'],
  ['beeching', 'GB', 1963, 'Dr Beeching\'s report, "The Reshaping of British Railways", proposes closing a third of the network: some 2,300 stations and 5,000 miles of line.', '✂️'],
  ['lastSteam', 'GB', 1968, 'On 11 August the "Fifteen Guinea Special" ran the last main-line steam train on British Rail. The sheds are full of engines waiting for the scrapyard.', '🚂'],
  ['firemen', 'US', 1963, 'The arbitration board has ruled: most firemen on diesel freight and yard engines are to go. The brotherhoods call it the end of the second man in the cab.', '⚖️'],
  ['amtrak', 'US', 1971, 'On 1 May Amtrak took over the country\'s passenger trains, and half of them stopped running. The railroads keep their freight.', '🚆'],
  ['indiaScale', 'IN', 0, 'Indian Railways is one of the largest employers in the world: a railway colony of quarters in every junction town, its own schools and hospitals, and a staff of well over a million.', '🚉'],
];

const hasDust = (state) => Boolean(getCondition(state, 'copd') || state.conditions?.seen?.['disease.copd'] != null);

export const PitAndLineModule = {
  id: 'pitAndLine',
  order: 29.3,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const m = pl(state);
    const y = yearNow(state);
    const c = cc(state);
    const rng = rngOf(state);
    const job = state.career?.job;
    const t = job ? tplOf(job.professionId) : null;
    const coal = t === 'coalMining';
    const rail = RAIL.includes(t);
    if (coal) m.pitYears += 1;
    // Black lung outlasts the job: the claim can come in retirement.
    if (m.pitYears >= 8 && hasDust(state)) blackLung(ctx, m, c, y, rng);
    // Aberfan reached everyone in Wales, and every pit in Britain.
    if (c === 'GB' && y === 1966 && (coal || region(state) === 'GB-WLS') && state.character.age >= 8 && once(state, 'aberfan')) {
      ctx.stat('happiness', -4);
      ctx.log('On 21 October a colliery spoil tip slid down onto Aberfan and buried Pantglas Junior School: 144 dead, 116 of them children. The tribunal blamed the National Coal Board; the Board took £150,000 from the disaster fund to clear the tips above the village.', '🕯️', 'bad');
    }
    if (!job || (!coal && !rail)) return;
    if (state.prompts.some((p) => p.type.startsWith('pitAndLine.'))) return;
    if (coal) return void pit(ctx, m, c, y, rng);
    line(ctx, m, c, y, rng, t, job);
  },
  resolvers: {
    disaster(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      if (optionId === 'rescue') {
        ctx.stat('stress', 12);
        if (rng.chance(0.2)) { ctx.stat('health', -rng.int(8, 22)); return ctx.log('You went down with the rescue teams in the afterdamp. You brought men out, living and dead, and came up yourself barely breathing.', '⛑️', 'warn'); }
        ctx.stat('happiness', 2);
        return ctx.log('You went down with the rescue teams and worked till you were sent up. The village will not forget who went down.', '⛑️', 'milestone');
      }
      if (optionId === 'leave') {
        ctx.stat('stress', 4);
        leaveJob(ctx, 'Left the pit after the disaster');
        return ctx.log('After the funerals you could not go down again. You gave in your lamp and looked for work above ground.', '🕯️', 'warn');
      }
      ctx.stat('stress', 6);
      ctx.log('You followed the coffins with the whole village. The pit was working again within the month.', '🕯️', 'info');
    },
    strike(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const job = state.career?.job;
      const s = STRIKES[data.id];
      if (!s) return;
      const wk = (n) => Math.round(((job?.salary ?? 0) / 52) * n);
      const pay = (n, why) => { const v = wk(n); if (v > 0) ctx.spend(v, why, { allowDebt: true }); };
      const worked = ['back', 'work', 'town', 'home'].includes(optionId);
      if (data.id === 'lockout') {
        if (worked) { pay(16, 'The lockout (unpaid)'); ctx.stat('happiness', -4); return ctx.log('You held out till the autumn and went back when the men around you did, on longer hours and lower pay. Some called it a betrayal; most were hungry.', '🚶', 'warn'); }
        pay(30, 'Seven months locked out'); ctx.stat('stress', 12);
        return ctx.log('You stayed out to the end, picking coal off the tips to keep warm. In late November the men went back beaten, on the owners\' terms, district by district.', '✊', 'milestone');
      }
      if (data.id === 'ludlow') {
        if (worked) return ctx.log('You took the family into town. On 20 April the militia raked the Ludlow colony with machine guns and burned it; two women and eleven children died in a pit dug under a tent. The strike ended in December, without the union.', '🏠', 'warn');
        ctx.stat('stress', 20); ctx.stat('happiness', -10);
        if (rng.chance(0.1)) { ctx.stat('health', -20); return ctx.log('You were in the colony on 20 April when the militia opened fire and set the tents alight. You were shot, and lived; others did not. Ten days of war in the coalfield followed.', '⛺', 'bad'); }
        return ctx.log('You were in the colony on 20 April when the militia opened fire and set the tents alight. Two women and eleven children died in a pit dug under a tent. Ten days of war in the coalfield followed; the strike ended in December, without the union.', '⛺', 'bad');
      }
      if (data.id === 'blairMountain') {
        if (worked) return ctx.log('You stayed home. The fighting on Blair Mountain went on for days until federal troops came, and the miners laid down their guns rather than fight the army.', '🏠', 'info');
        ctx.stat('stress', 15);
        if (rng.chance(0.15)) { ctx.stat('happiness', -8); return ctx.log('You marched on Blair Mountain. When the troops came you gave up your rifle; afterwards you were one of hundreds indicted, some of them for treason against the state. The union in the southern field was finished for a decade.', '🔫', 'bad'); }
        return ctx.log('You marched on Blair Mountain and lay in the woods under the deputies\' machine guns until federal troops arrived. The miners went home; the union in the southern field was finished for a decade.', '🔫', 'warn');
      }
      if (worked) { ctx.stat('happiness', -3); return ctx.log(data.id === 'india74' ? 'You reported for duty under police guard. Within three weeks the strike was broken.' : 'You kept working through it. Some of your mates have not spoken to you since.', '🚶', 'warn'); }
      if (data.id === 'generalStrike') {
        pay(2, 'The General Strike (unpaid)');
        if (rng.chance(0.35) && job) { job.performance = Math.max(0, (job.performance ?? 60) - 15); return ctx.log('You were out the nine days until the TUC called it off. The company took you back, but at a lower grade and without your seniority, and made you sign that you had done wrong.', '✊', 'warn'); }
        return ctx.log('You were out the nine days until the TUC called it off. You were taken back; the miners stayed out alone.', '✊', 'info');
      }
      if (data.id === 'india74') {
        pay(3, 'The railway strike (unpaid)'); ctx.stat('stress', 10);
        if (rng.chance(0.25)) { leaveJob(ctx, 'Dismissed after the 1974 railway strike'); return ctx.log('The strike was broken in three weeks; tens of thousands were arrested and you were dismissed. (The Janata government took most of the dismissed men back in 1977.)', '✊', 'bad'); }
        return ctx.log('You were out until the strike was called off on 27 May, with tens of thousands of your mates in jail. You kept your post, and a break in your service.', '✊', 'warn');
      }
      // 1877 and 1894: the troops broke both, and the blacklist came after.
      pay(4, 'On strike (unpaid)'); ctx.stat('stress', 10);
      if (rng.chance(data.id === 'pullman' ? 0.4 : 0.25)) { leaveJob(ctx, data.id === 'pullman' ? 'Blacklisted after the Pullman strike' : 'Fired after the 1877 strike'); return ctx.log(data.id === 'pullman' ? 'Federal troops ran the trains and the union\'s leaders went to jail for defying the injunction. Your name went on the railroads\' blacklist.' : 'The troops broke the strike; a hundred died in the streets. The company fired the ringleaders, and counted you among them.', '✊', 'bad'); }
      ctx.log(data.id === 'pullman' ? 'The troops broke the boycott and the union. You were lucky: your foreman needed you, and kept you on.' : 'The troops broke the strike in a fortnight; a hundred died in the streets. You went back on the old wages.', '✊', 'warn');
    },
    beeching(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (!job) return;
      if (optionId === 'redundancy') {
        ctx.earn(Math.round((job.salary ?? 0) * 0.4), 'Redundancy pay (British Railways)');
        leaveJob(ctx, 'Made redundant when the line closed');
        return ctx.log('The last train ran with a wreath on the smokebox and the whole village on the platform. You took the redundancy money.', '✂️', 'warn');
      }
      ctx.stat('stress', 5);
      ctx.log('The line closed; you moved to a main-line station two counties away, on the same grade. The house went with the old job.', '🚉', 'info');
    },
    rule55(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (optionId === 'collar') { if (job) job.performance = Math.min(100, (job.performance ?? 60) + 3); return ctx.log('You dropped a lever collar over the signal and booked the train in the register. When the fireman came up to the box he found it already done.', '🚦', 'good'); }
      if (rngOf(state).chance(0.3)) {
        if (job) job.performance = Math.max(0, (job.performance ?? 60) - 20);
        ctx.stat('stress', 15);
        return ctx.log('You pulled off for the express before you remembered the goods standing on the main. The driver saw the tail lamp and stopped short; the inspector\'s report went on your record.', '🚦', 'bad');
      }
      ctx.stat('stress', 3);
      ctx.log('You trusted your memory. The goods pulled away and nothing happened, this time.', '🚦', 'info');
    },
    blackLung(ctx, data, optionId) {
      const { state } = ctx;
      const m = pl(state);
      if (optionId !== 'claim') return ctx.log('You didn\'t file. Men said the lawyers and the doctors were all on the company\'s side.', '🫁', 'muted');
      // Approximation: most claims were denied, more so after the 1981 amendments.
      const approved = rngOf(state).chance(yearNow(state) < 1981 ? 0.45 : 0.15);
      if (!approved) return ctx.log('The Department of Labor denied your claim: the company\'s doctor read your X-rays as clear. You can try again in a year.', '🫁', 'bad');
      m.blackLungBenefit = true;
      ctx.log('Your black lung claim came through: a monthly benefit from the trust fund the coal companies pay into.', '🫁', 'good');
    },
  },
};

function blackLung(ctx, m, c, y, rng) {
  const { state } = ctx;
  if (c === 'US' && m.blackLungBenefit) return void ctx.earn(ctx.today(8400), 'Black lung benefits');
  if (c === 'US' && y >= 1970 && (m.blackLungClaimed ?? -99) < y - 1 && !state.prompts.some((p) => p.type === 'pitAndLine.blackLung')) {
    m.blackLungClaimed = y;
    return void ctx.prompt({ type: 'pitAndLine.blackLung', icon: '🫁', title: 'Black Lung Benefits', text: 'The Federal Coal Mine Health and Safety Act of 1969 pays benefits to miners disabled by black lung. You have the cough and the shortness of breath; the claim goes to the government, and the company will contest it.', options: [
      { id: 'claim', label: '📝 File the claim', hint: 'X-rays, breathing tests, and a long wait' },
      { id: 'no', label: '🙅 Don\'t bother' },
    ] });
  }
  if (c === 'GB' && y >= 1948) {
    if (once(state, 'pneumoPanel')) ctx.log('The Pneumoconiosis Medical Panel examined your chest and assessed you as partly disabled by the dust: a disablement pension under the industrial injuries scheme.', '🫁', 'warn');
    ctx.earn(ctx.today(2600), 'Industrial injuries disablement pension');
    // The 1998 High Court ruling on bronchitis and emphysema: the biggest personal-injury scheme in British history.
    if (y >= 1999 && y <= 2004 && rng.chance(0.4) && once(state, 'coalHealthScheme')) {
      ctx.earn(ctx.today(9000), 'British Coal respiratory disease compensation');
      ctx.log('After the High Court ruled in 1998 that British Coal had failed to protect its miners from the dust, the government\'s compensation scheme paid out on your claim. Approximation of the sum: most miners got a few thousand pounds.', '⚖️', 'info');
    }
  }
}

function pit(ctx, m, c, y, rng) {
  const { state } = ctx;
  // The great disasters, on their days.
  const d = PIT_DISASTERS.find(([, dc, dy]) => dc === c && dy === y);
  if (d && once(state, `disaster.${d[0]}`)) {
    const [, , , where, , text, after] = d;
    const reg = region(state);
    const mine = where ? reg === where && rng.chance(0.35) : rng.chance(0.12);
    if (mine) return void ctx.prompt({ type: 'pitAndLine.disaster', icon: '🚨', title: 'Disaster at the Pit', text: `${text} It was your pit; you were on the shift before. ${after}`, options: [
      { id: 'rescue', label: '⛑️ Volunteer for the rescue teams', hint: 'Afterdamp and fire; the village will remember' },
      { id: 'funerals', label: '🕯️ Bury the dead, and go back down', hint: 'The pit is the only work there is' },
      { id: 'leave', label: '🚪 Give in your lamp', hint: 'Look for work above ground' },
    ] });
    if (!where || reg === where) { ctx.stat('stress', 3); ctx.log(`${text} ${after}`, '🕯️', 'bad'); }
    else ctx.log(`News from another coalfield: ${text}`, '📰', 'warn');
    return;
  }
  // The strikes and the coal wars.
  const s = Object.entries(STRIKES).find(([, v]) => v.who === 'coal' && v.cc === c && v.years.includes(y) && (!v.region || v.region === region(state)));
  if (s && once(state, `strike.${s[0]}`)) return void strikePrompt(ctx, s[0], s[1], y);
  // The pit village: the tin bath by the fire, then the pithead baths.
  if (c === 'GB' && y < 1950 && once(state, 'tinBath')) return void ctx.log('You come home black from the pit, and your mother fills the tin bath in front of the fire. Your back is never washed: the old men say it weakens it.', '🛁', 'info');
  if (c === 'GB' && y >= 1925 && m.seen.tinBath != null && m.seen.pitheadBaths == null && rng.chance(y >= 1955 ? 1 : 0.15) && once(state, 'pitheadBaths')) {
    ctx.stat('happiness', 2);
    return void ctx.log('The pithead baths have opened at your colliery, paid for by the Miners\' Welfare: hot showers and a clean locker. You go home in your own clothes.', '🚿', 'good');
  }
  if (c === 'GB' && y >= 1880 && y < 1995 && m.pitYears >= 3 && once(state, 'welfare')) ctx.log('The pit village runs on the Miners\' Welfare: the institute with its library and billiard hall, the colliery band, the rugby on Saturday and the chapel on Sunday.', '🎺', 'info');
}

function strikePrompt(ctx, id, s, y) {
  const text = id === 'ludlow' && y === 1914 ? s.text.replace('have called', 'have had').replace('out against', 'out since September against') : id === 'blairMountain' && y === 1920 ? 'In Matewan on 19 May the police chief and the miners shot it out with the Baldwin-Felts agents who were evicting strikers\' families. The coalfield is arming; the operators\' deputies are digging in.' : s.text;
  ctx.prompt({ type: 'pitAndLine.strike', icon: s.icon, title: s.title, text, data: { id }, options: s.options.map(([oid, label, hint]) => ({ id: oid, label, hint })) });
}

function line(ctx, m, c, y, rng, t, job) {
  const { state } = ctx;
  for (const [id, where, yr, text, icon] of RAIL_HISTORY) {
    if (where !== c || (yr && yr !== y) || (!yr && y < 1960)) continue;
    if (id === 'firemen' && t === 'railwayStations') continue;
    if (once(state, `rail.${id}`)) return void ctx.log(text, icon, 'info');
  }
  const s = Object.entries(STRIKES).find(([, v]) => v.who === 'rail' && v.cc === c && v.years.includes(y));
  if (s && once(state, `strike.${s[0]}`)) return void strikePrompt(ctx, s[0], s[1], y);
  // Beeching's closures came to the country stations, 1963–70.
  if (c === 'GB' && t === 'railwayStations' && y >= 1963 && y <= 1970 && rng.chance(0.12) && once(state, 'beechingAxe')) {
    return void ctx.prompt({ type: 'pitAndLine.beeching', icon: '✂️', title: 'The Axe Falls', text: `Your branch line is on the Beeching list. The last train runs at the end of the month, and ${job.employer?.name ?? 'the railway'} has no work here after that.`, options: [
      { id: 'transfer', label: '🚉 Take a transfer to the main line', hint: 'Same grade, a long way from home' },
      { id: 'redundancy', label: '💵 Take the redundancy money', hint: 'Out of the railway' },
    ] });
  }
  // Rule 55: the train standing at your signal, and Quintinshill.
  if (t === 'railwayStations' && ['signaller', 'seniorSignaller'].includes(job.levelId) && ['GB', 'IE'].includes(c) && y >= 1900 && y < 1990 && rng.chance(0.15) && (m.rule55 ?? -99) < y - 4) {
    m.rule55 = y;
    ctx.prompt({ type: 'pitAndLine.rule55', icon: '🚦', title: 'Rule 55', text: `A goods train has been standing at your home signal for some minutes, and its fireman hasn't come to the box to remind you, as Rule 55 says he must. The bell rings: the express is offered from the box in rear.${y > 1915 ? ' Every signalman knows what happened at Quintinshill in 1915, when a train standing on the main line was forgotten: 226 dead.' : ''}`, options: [
      { id: 'collar', label: '🔒 Put a collar on the lever and book it', hint: 'The book way' },
      { id: 'memory', label: '🧠 You know it\'s there', hint: 'Every signalman thinks so' },
    ] });
  }
}
