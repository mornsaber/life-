/**
 * Modern service work: what the platforms, the agencies and the sponsors did to the job.
 *
 *   The platforms    Where the apps came from (UberCab in San Francisco, 2010; Uber in London,
 *                    2012; Deliveroo, London 2013; TaskRabbit, Boston 2008 as RunMyErrand, bought
 *                    by IKEA in 2017) and the courts and laws that decided whether you were a
 *                    worker: California's Dynamex (2018), AB5 (2020) and Proposition 22 (Nov
 *                    2020); France's Cour de cassation on Take Eat Easy (Nov 2018) and Uber (March
 *                    2020); Spain's Supreme Court on Glovo (Sept 2020) and the Ley Rider (Aug 2021);
 *                    the UK Supreme Court in Uber v Aslam (Feb 2021) and IWGB v Deliveroo (Nov 2023);
 *                    the Dutch courts on Deliveroo (2021, Hoge Raad 2023) and Uber (Sept 2021);
 *                    Australia's "employee-like" workers (Aug 2024); the EU Platform Work Directive
 *                    (2024). GigWork.js runs the gig itself; this adds what the rulings changed.
 *   Zero-hours       Britain's zero-hours contracts in care, hospitality, retail and warehouses
 *                    (the 2013 row; exclusivity clauses banned from May 2015; the Employment
 *                    Rights Bill of October 2024); New Zealand banned them in April 2016, Ireland
 *                    (mostly) in March 2019. Weeks with no shifts, and no say.
 *   The warehouse    The big fulfilment centres: the rate, "time off task", peak season, the
 *                    scanner; the union drives (ver.di's strikes from 2013, Bessemer 2021, the
 *                    Amazon Labor Union's win at JFK8 on Staten Island in April 2022, Coventry's
 *                    first British Amazon strike in January 2023).
 *   Care work        Fifteen-minute visits and unpaid travel time; America's companionship
 *                    exemption (home care aides had no federal minimum wage or overtime until
 *                    2015); care homes in 2020; Britain's Health and Care Worker visa opened to
 *                    care workers (Feb 2022), dependants barred (March 2024), overseas recruitment
 *                    closed (July 2025); Japan's EPA caregivers (2008); Poland's live-in carers in
 *                    German homes after 2011.
 *   Domestic workers The maid's life under the kafala (world/ContractLabour.js signs you on): the
 *    abroad          passport, the phone, no day off and no labour law; ILO Convention 189 (2011);
 *                    Saudi Arabia's 2013 regulation, Kuwait's 2015 law, Qatar's 2017 law and its
 *                    2020 end of exit permits and the NOC, the QAR 1,000 minimum wage (March 2021);
 *                    the UAE's 2017 law; the Philippines' Kuwait deployment ban (2018).
 *
 * Its own random stream. state.serviceWork = { seen: { [id]: age } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { euMemberIn } from '../world/EuMembership.js';
import { selfEmploymentTax } from '../world/CountryLaw.js';
import { getProfession } from './JobTrees.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((Math.imul(state.world?.seed ?? 11, 2654435761) ^ (state.character.age * 1291 + 0x5e7 + salt)) >>> 0);
const sw = (state) => (state.serviceWork ??= { seen: {} });
const once = (state, id) => { const s = sw(state); if (s.seen[id] != null) return false; s.seen[id] = state.character.age; return true; };
const GULF = ['SA', 'AE', 'QA', 'KW', 'OM', 'BH'];

/* ------------------------------------------------------------------ */
/* The platforms                                                       */
/* ------------------------------------------------------------------ */

/** Where your app came from: [gigId, country or '*', from year, text]. Logged once, the first year you work it. */
const ORIGINS = [
  ['rideshare', 'US', 2010, 'The app began as UberCab in San Francisco in 2010; Lyft followed in 2012. Taxi medallions that sold for a fortune were losing value by the month.'],
  ['rideshare', 'GB', 2012, 'Uber came to London in 2012. In 2014 the black-cab drivers jammed Trafalgar Square in protest; it made the app the most downloaded in the country.'],
  ['rideshare', 'FR', 2015, 'June 2015: Paris taxi drivers blocked the périphérique against UberPop, which used drivers with no licence at all. It was suspended that July.'],
  ['delivery', 'GB', 2013, 'The riders in teal are Deliveroo\'s, founded in London in 2013. You own the bike, the phone and the risk.'],
  ['delivery', '*', 2014, 'Takeaways that never delivered now arrive in twenty minutes, on the back of a bike, through an app that takes a cut from both ends.'],
  ['handyman', 'US', 2008, 'The task app began in Boston in 2008 as RunMyErrand (TaskRabbit soon after); IKEA bought it in 2017, so half your jobs are flat-pack wardrobes.'],
];

/**
 * The rulings: [id, country, year, gigs it touches, text, effect?]. Effects:
 *   holiday  a share of net pay as holiday pay (worker status)
 *   employee you're on the payroll: no self-employed contributions
 *   stipend  a health-care stipend for full-timers (Proposition 22)
 *   region   the ruling applies only in this US state
 */
const RULINGS = [
  ['dynamex', 'US', 2018, ['rideshare', 'delivery', 'shopper', 'handyman'], 'April 2018: California\'s Supreme Court decided Dynamex. To call someone a contractor, a company now has to pass the "ABC test". The apps say it doesn\'t apply to them.', { region: 'CA' }],
  ['ab5', 'US', 2020, ['rideshare', 'delivery', 'shopper'], 'January 2020: Assembly Bill 5 writes the ABC test into California law. Uber and Lyft refuse to reclassify their drivers and threaten to leave the state.', { region: 'CA' }],
  ['prop22', 'US', 2021, ['rideshare', 'delivery', 'shopper'], 'Proposition 22, passed in November 2020 after the costliest ballot campaign in California\'s history, keeps app drivers as contractors, with a pay floor for time on a trip and a health-care stipend for those who work enough hours.', { region: 'CA', stipend: 4000 }],
  ['takeEatEasy', 'FR', 2018, ['delivery'], 'November 2018: the Cour de cassation ruled that a Take Eat Easy courier, tracked by GPS and penalised by the app, was in a relationship of subordination: an employee in all but name.'],
  ['uberFr', 'FR', 2020, ['rideshare'], 'March 2020: the Cour de cassation ruled that an Uber driver\'s status as an independent was "fictitious". Each driver still has to go to the prud\'hommes to prove it for himself.'],
  ['glovo', 'ES', 2020, ['delivery'], 'September 2020: Spain\'s Supreme Court ruled that a Glovo rider was an employee, not an autónomo.'],
  ['leyRider', 'ES', 2021, ['delivery'], 'August 2021: the Ley Rider presumes that delivery riders working through an algorithm are employees, and makes the platforms tell workers\' representatives how the algorithm decides. Deliveroo left Spain rather than comply.', { employee: true }],
  ['aslam', 'GB', 2021, ['rideshare'], 'February 2021: the Supreme Court ruled in Uber v Aslam that drivers are "workers", entitled to the minimum wage and holiday pay. A month later Uber said it would pay both.', { holiday: 0.12 }],
  ['iwgb', 'GB', 2023, ['delivery'], 'November 2023: the Supreme Court ruled against the riders\' union in IWGB v Deliveroo. Because a rider may send a substitute, riders are not workers and have no right to bargain collectively.'],
  ['deliverooNl', 'NL', 2021, ['delivery'], 'February 2021: the Amsterdam Court of Appeal confirmed that Deliveroo riders are employees under the transport collective agreement. Deliveroo left the Netherlands in 2022; the Hoge Raad upheld the ruling in 2023.', { employee: true }],
  ['uberNl', 'NL', 2021, ['rideshare'], 'September 2021: an Amsterdam court ruled that Uber\'s drivers are employees, covered by the taxi collective agreement.', { employee: true }],
  ['closingLoopholes', 'AU', 2024, ['rideshare', 'delivery', 'shopper', 'handyman'], 'August 2024: the Closing Loopholes laws let the Fair Work Commission set minimum standards for "employee-like" gig workers.'],
];
const EU_DIRECTIVE = 'October 2024: the EU adopted the Platform Work Directive. If an app controls how you work, the law will presume you are its employee; member states have until December 2026 to write it into their own law.';

function platformTick(ctx, rng) {
  const { state } = ctx;
  const a = state.gig?.active;
  if (!a) return;
  const y = yearNow(state);
  const here = cc(state);
  for (const [gigId, c, from, text] of ORIGINS) {
    if (gigId === a.gigId && (c === here || (c === '*' && !ORIGINS.some((o) => o[0] === gigId && o[1] === here))) && y >= from && once(state, `origin.${gigId}`)) { ctx.log(text, '📱', 'info'); break; }
  }
  let employee = false;
  for (const [id, c, year, gigs, text, fx = {}] of RULINGS) {
    if (c !== here || y < year || !gigs.includes(a.gigId)) continue;
    if (fx.region && stateIdOf(state) !== fx.region) continue;
    if (once(state, `ruling.${id}`)) ctx.log(text, '⚖️', fx.holiday || fx.employee || fx.stipend ? 'good' : 'info');
    const net = state.gig.lastYear?.net ?? 0;
    // Approximation: a ruling against one platform applied to the trade, as the rivals followed (or were sued) within a year or two.
    if (fx.holiday && net > 0) ctx.earn(Math.round(net * fx.holiday), 'Holiday pay (worker status)', { wage: true });
    if (fx.stipend && a.hours === 'full') ctx.earn(ctx.today(fx.stipend), 'Health-care stipend (Proposition 22)', {});
    if (fx.employee) employee = true;
  }
  // On the payroll now: the self-employed contributions GigWork just took come back as the employer's.
  if (employee && state.gig.lastYear?.net > 0) {
    const back = selfEmploymentTax(state.character.countryId, state.gig.lastYear.net);
    if (back) ctx.earn(back, 'Social security paid by the platform (employee status)', {});
  }
  if (euMemberIn(here, y) && y >= 2024 && once(state, 'ruling.euDirective')) ctx.log(EU_DIRECTIVE, '🇪🇺', 'info');
  if (rng.chance(0.25)) ctx.log(rng.pick([
    'The app changed the pay formula overnight. Nobody could explain the new one, including the support chat.',
    'You turned down three jobs in a row and the app stopped offering you the good ones.',
    'Your acceptance rate is "at risk", says a notification at midnight.',
    'Twelve hours logged in, seven of them paid. The waiting time is yours to absorb.',
  ]), '📱', 'warn');
}

/* ------------------------------------------------------------------ */
/* Zero-hours and on-call scheduling                                   */
/* ------------------------------------------------------------------ */

/** Share of jobs at the bottom of each ladder on a zero-hours contract (Approximation: from Skills for Care and ONS orders of magnitude). */
const ZH_ODDS = { caregiving: 0.45, hospitality: 0.25, culinary: 0.25, logistics: 0.15, retail: 0.12, childcare: 0.08 };
/** Where and when: country → [from, banned]. Britain's existed before 2000, but were rare. */
const ZH_WHERE = { GB: [2000, 9999], NZ: [2005, 2016], IE: [2000, 2019] };

const lowRung = (job) => {
  const levels = getProfession(job.professionId)?.levels ?? [];
  const i = levels.findIndex((l) => l.id === job.levelId);
  return i >= 0 && i <= 1;
};

function zeroHoursTick(ctx, job, rng) {
  const { state } = ctx;
  const here = cc(state);
  const y = yearNow(state);
  const w = ZH_WHERE[here];
  const odds = ZH_ODDS[job.professionId];
  if (job.zeroHours && (!w || y >= w[1])) {
    job.zeroHours = false;
    if (here === 'NZ') ctx.log('April 2016: New Zealand banned zero-hours contracts. Your contract now says how many hours you\'ll get, and the boss can\'t cancel a shift without notice or pay.', '📄', 'good');
    else if (here === 'IE') ctx.log('March 2019: Ireland\'s new law banned zero-hours contracts in most jobs and gave you a band of guaranteed hours.', '📄', 'good');
    return;
  }
  if (!w || !odds || y < w[0] || y >= w[1]) return;
  if (job.zeroHours == null) job.zeroHours = lowRung(job) && rng.chance(odds);
  if (!job.zeroHours) return;
  if (once(state, 'zh.first')) ctx.log('Your contract guarantees you nothing: zero hours. The rota comes out on a Thursday by text, and you take what you\'re given.', '📄', 'warn');
  ctx.spend(Math.round((job.salary ?? 20000) * rng.float(0.05, 0.22)), 'Shifts not offered (zero-hours contract)', { allowDebt: true });
  ctx.stat('stress', 2);
  if (here === 'GB' && y >= 2013 && y <= 2014 && once(state, 'zh.row')) ctx.log('Zero-hours contracts are front-page news: the official count has just been revised up by hundreds of thousands, and there are more in care than anywhere.', '📰', 'info');
  if (here === 'GB' && y >= 2015 && once(state, 'zh.exclusivity')) ctx.log('From May 2015 an employer can\'t stop a zero-hours worker taking other work. You picked up a second job for the empty days.', '📄', 'info');
  if (here === 'GB' && y >= 2024 && once(state, 'zh.erb')) ctx.log('October 2024: the Employment Rights Bill promises a right to guaranteed hours that match the hours you actually work.', '📰', 'info');
}

/** America's version: on-call and "clopening" shifts, until Oregon's statewide Fair Workweek law (2017). */
function onCallTick(ctx, job, rng) {
  const { state } = ctx;
  if (cc(state) !== 'US' || yearNow(state) < 2005 || !['retail', 'culinary', 'hospitality'].includes(job.professionId) || !lowRung(job)) return;
  if (stateIdOf(state) === 'OR' && yearNow(state) >= 2018) {
    if (once(state, 'oncall.oregon')) ctx.log('Oregon\'s predictive scheduling law: your schedule now comes a week ahead (two weeks from 2020), and a shift changed at the last minute pays extra.', '📅', 'good');
    return;
  }
  if (rng.chance(0.3)) { ctx.stat('stress', 2); ctx.log(rng.pick(['On call Saturday: you kept the day free, rang in at seven, and were told not to come.', 'Close at eleven, open at six: a "clopening", again.', 'The scheduling software cut your hours the week sales dipped.']), '📅', 'warn'); }
}

/* ------------------------------------------------------------------ */
/* The fulfilment centre                                               */
/* ------------------------------------------------------------------ */

const WAREHOUSE_NEWS = [
  ['DE', 2013, 'ver.di called the first strike at Amazon\'s German warehouses, in Bad Hersfeld in May 2013 and then Leipzig, for the retail pay agreement. It would strike again every Christmas for a decade.'],
  ['US', 2021, 'April 2021: Amazon workers in Bessemer, Alabama voted against a union, after months of meetings the company made them attend.'],
  ['US', 2022, 'April 2022: workers at Amazon\'s JFK8 warehouse on Staten Island voted for the Amazon Labor Union, an independent union started by a fired worker. Talk in your break room turned to cards and petitions.'],
  ['GB', 2023, 'January 2023: GMB members at Amazon\'s Coventry warehouse walked out, the first strike at Amazon in Britain, over a 50p pay rise.'],
];

function warehouseTick(ctx, job, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (job.professionId !== 'logistics' || y < 2000 || !['large', 'enterprise'].includes(job.employer?.size)) return;
  for (const [c, year, text] of WAREHOUSE_NEWS) if (c === cc(state) && y >= year && y <= year + 1 && once(state, `wh.${c}${year}`)) ctx.log(text, '📦', 'info');
  if (y >= 2010 && once(state, 'wh.rate')) ctx.log('The scanner on your wrist counts every pick. Fall below the rate, or log too much "time off task", and a written warning prints itself.', '📦', 'warn');
  if (rng.chance(0.35)) {
    ctx.stat('stress', 3);
    ctx.log(rng.pick(['Peak: mandatory overtime from Black Friday to Christmas. Sixty-hour weeks, and ten miles a shift on the concrete.', 'They raised the rate again. The ones who could keep up got a sticker.', 'A robot drive unit now brings the shelves to you. You stand in one square metre for ten hours.']), '📦', 'warn');
  }
  if (rng.chance(0.03)) { ctx.emit('health:injury', { ctx, conditionId: 'backInjury', severity: 25 }); ctx.log('Your back went on a lift at the end of a ten-hour shift. The on-site clinic gave you ice and sent you back to work.', '🩹', 'bad'); }
}

/* ------------------------------------------------------------------ */
/* Care work                                                           */
/* ------------------------------------------------------------------ */

function careTick(ctx, job, rng) {
  const { state } = ctx;
  if (job.professionId !== 'caregiving') return;
  const y = yearNow(state);
  const here = cc(state);
  if (here === 'US' && y < 2015 && y >= 1975 && once(state, 'care.companionship')) ctx.log('Home care aides are "companions" under the 1974 amendments to the Fair Labor Standards Act: no federal minimum wage and no overtime, however many hours you work.', '🤲', 'warn');
  if (here === 'US' && y >= 2015 && state.serviceWork.seen['care.companionship'] != null && once(state, 'care.flsa2015')) ctx.log('From 2015 the Labor Department\'s new rule covers agency home care aides: the minimum wage, and time and a half after forty hours.', '🤲', 'good');
  if (here === 'GB' && y >= 2010 && once(state, 'care.15min')) ctx.log('The council commissions fifteen-minute visits: wash, dress, breakfast, medication, and the next client is across town. The travel between them is not paid.', '⏱️', 'warn');
  if (y === 2020 && once(state, 'care.2020')) {
    ctx.stat('stress', 8);
    ctx.log('Spring 2020: the virus is in the care homes. Patients sent back from hospital untested, masks you bought yourself, residents dying without their families. Then the clapping on Thursdays.', '😷', 'bad');
  }
  if (here === 'GB' && y >= 2022 && y <= 2023 && once(state, 'care.visa2022')) ctx.log('Care workers can now come on the Health and Care Worker visa. Half the new starters at the agency are from Kerala, Zimbabwe and Nigeria, sponsored by the employer.', '🛂', 'info');
  if (here === 'GB' && y >= 2024 && y <= 2025 && once(state, 'care.visa2024')) ctx.log('From March 2024 overseas care workers can no longer bring their families; from July 2025 the route closes to new overseas recruits. The rota has gaps again.', '🛂', 'info');
  if (here === 'JP' && y >= 2008 && once(state, 'care.epa')) ctx.log('The first caregiver candidates from Indonesia have arrived under the Economic Partnership Agreement. They have four years to pass the national exam in Japanese, or go home.', '🛂', 'info');
  if (here === 'DE' && y >= 2011 && once(state, 'care.24h')) ctx.log('Since 2011 Polish workers can work in Germany freely. Families now hire a live-in carer from Poland for their parents, "24-hour care", for less than a home place.', '🏠', 'info');
  if (rng.chance(0.25)) ctx.log(rng.pick(['A double shift because two carers rang in sick. You held a hand at three in the morning.', 'A client\'s daughter complained you were four minutes late. Your car had been in a ditch.', 'Paid by the visit, not the hour. Your payslip is worse than your hours.']), '🤲', 'info');
}

/* ------------------------------------------------------------------ */
/* Domestic workers abroad (the kafala)                                */
/* ------------------------------------------------------------------ */

const GULF_REFORMS = [
  ['*', 2011, 'June 2011: the ILO adopted Convention 189 on domestic workers: a day off a week, a written contract, the right to keep your own passport. None of the Gulf states ratified it.'],
  ['SA', 2013, '2013: a Saudi regulation gave domestic workers nine hours\' rest a day and a weekly day off, on paper. There is no labour court you can reach from inside the villa.'],
  ['KW', 2015, '2015: Kuwait\'s domestic workers law: a twelve-hour day, a weekly day off, a month\'s leave a year, and wages paid each month.'],
  ['AE', 2017, '2017: the UAE\'s new law on domestic workers: a day off a week, a contract, and you may keep your own passport.'],
  ['QA', 2017, '2017: Qatar\'s domestic workers law: no more than ten hours a day, a weekly rest day, three weeks\' leave.'],
  ['QA', 2020, '2020: Qatar ended the exit permit, and from September workers can change employer without the sponsor\'s "no objection certificate". The ILO calls it the end of the kafala; enforcement is another matter.'],
  ['QA', 2021, 'March 2021: Qatar\'s minimum wage, 1,000 riyals a month plus food and housing, applies to domestic workers too.'],
  ['SA', 2021, 'March 2021: Saudi Arabia\'s labour reform lets workers change jobs and leave the country without the sponsor\'s permission. Domestic workers are left out of it.'],
];

function domesticAbroadTick(ctx, job, rng) {
  const { state } = ctx;
  const c = state.contract;
  const here = cc(state);
  if (!c || c.over || c.id !== 'kafala' || !GULF.includes(here)) return;
  const y = yearNow(state);
  for (const [where, year, text] of GULF_REFORMS) if ((where === '*' || where === here) && y >= year && once(state, `gulf.${where}${year}`)) { ctx.log(text, '📜', 'info'); break; }
  if (job.professionId !== 'domesticService') {
    if (here === 'QA' && y >= 2011 && y <= 2022 && once(state, 'gulf.worldCup')) ctx.log('Qatar won the 2022 World Cup in December 2010. Your site is one of hundreds building the stadiums, the metro and the hotels, in the summer heat.', '🏟️', 'info');
    return;
  }
  if (c.home === 'PH' && here === 'KW' && y === 2018 && once(state, 'gulf.phBan')) ctx.log('February 2018: after a Filipina maid was found dead in a freezer in a Kuwait apartment, Manila banned new deployments to Kuwait. Your embassy sent a text: call this number.', '🇵🇭', 'warn');
  if (once(state, 'gulf.maid')) ctx.log('You live in the house: a room off the kitchen, on call from six until the family sleeps. Madam keeps your passport and, for the first months, your phone.', '🧹', 'warn');
  const reformed = (here === 'QA' && y >= 2020) || (here === 'AE' && y >= 2017);
  const roll = rng.next();
  if (roll < (reformed ? 0.04 : 0.1) && !state.prompts.some((p) => p.type === 'serviceWork.runaway')) {
    ctx.prompt({
      type: 'serviceWork.runaway', icon: '🚪', title: 'The House',
      text: 'Four months\' wages unpaid, and last night Madam hit you. The embassy runs a shelter for maids who leave their employers; the agency\'s office is across the city.',
      options: [
        { id: 'stay', label: '🙇 Stay and endure it', hint: 'Your family needs the money' },
        { id: 'shelter', label: '🏃 Run to the embassy shelter', hint: 'Lose the unpaid wages; a flight home', tone: 'danger' },
      ],
    });
  } else if (roll < 0.35) ctx.log(rng.pick(['Six months without a day off. On the video call your daughter asked when you were coming home.', 'The family took you to their summer house in the mountains, to work.', 'Your wages were paid, all of them, and you sent nearly all of it home.']), '🧹', 'info');
}

export const ServiceWorkModule = {
  id: 'serviceWork',
  order: 32.6, // after GigWork (32.5) has paid the year
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.legal?.incarceration) return;
    const rng = rngOf(state);
    sw(state);
    platformTick(ctx, rng);
    const job = state.career?.job;
    if (!job || state.character.age < 16) return;
    zeroHoursTick(ctx, job, rng);
    onCallTick(ctx, job, rng);
    warehouseTick(ctx, job, rng);
    careTick(ctx, job, rng);
    domesticAbroadTick(ctx, job, rng);
  },
  resolvers: {
    runaway(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId !== 'shelter') {
        ctx.stat('happiness', -6);
        ctx.stat('stress', 6);
        return ctx.log('You stayed. The wages came, in the end, most of them.', '🙇', 'warn');
      }
      // Ends the contract early: ContractLabour's own "contract is up" prompt takes you home.
      if (state.contract) state.contract.ends = state.character.age;
      ctx.stat('stress', 10);
      return ctx.log('You climbed out at dawn with a plastic bag of clothes. The shelter held two hundred women on mattresses; the embassy got you a travel document, a ticket, and none of what you were owed.', '🏃', 'bad');
    },
  },
};
