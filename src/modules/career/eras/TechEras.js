/**
 * Computing for a living, by era (the ladder is careers-private.js `tech`; the vocations page is
 * vocations/digital.js; equity, floats and collapses are career/CompanyLife.js; the dot-com
 * recession itself is world/History.js). This adds the years:
 *
 *   Mainframes   punched cards and overnight batch runs, IBM's dark suits and THINK signs, the
 *                System/360 (April 1964), COBOL (1959), programming as "women's work" in the
 *                1950s and 60s, and the share of women in the field falling from the mid-80s.
 *   The Valley   the Fairchild spin-offs (Fairchild 1957, Intel 1968), the PC (Apple II 1977,
 *                IBM PC 1981), the web (Netscape's float, 1995), Y2K, the iPhone (2007), the cloud.
 *   Startup bets an offer to leave for a young company for options, in its era: a chip spin-off
 *                (US 1959–75), a PC start-up (1977–89), a dot-com (1995–99, mostly dead by 2002),
 *                an app (2008–19, squeezed in 2022), an AI start-up (2023 on).
 *   Offshoring   India's IT boom after the 1991 reforms (Bangalore, Infosys, Wipro, TCS), the
 *                onsite stint in America on an H-1B (1990 on), and Western teams whose work went to
 *                Bangalore in the 2000s.
 *   Layoffs      the big-tech cuts of 2022–23, by email and a locked laptop.
 *   China        "996" (nine to nine, six days), ruled illegal in 2021.
 *
 * state.techEras = { seen: { id: year }, bet: { era, joined, employer, settleBy } | null }
 */
import { Random } from '../../../core/Random.js';
import { yearNow, PRESENT } from '../../world/Eras.js';
import { leaveJob, hire } from '../CareerEngine.js';
import { getProfession } from '../JobTrees.js';
import { createEmployer } from '../Employers.js';
import { corpOf } from '../CompanyLife.js';
import { severancePay } from '../../world/CountryLaw.js';

const TECH = ['tech', 'cybersecurity', 'dataScience', 'aiOps', 'gameDevelopment'];
const cc = (s) => s.character.countryId ?? 'US';
const female = (s) => s.character.gender === 'female';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 5309) ^ (state.character.age * 733 + 0x4b7)) >>> 0);
const inTech = (s) => TECH.includes(s.career?.job?.professionId);
const WEST = ['US', 'GB', 'CA', 'AU', 'IE', 'NZ'];
const IBM_LANDS = ['US', 'GB', 'DE', 'FR', 'NL', 'IT', 'JP', 'CA', 'AU', 'SE', 'CH', 'BE'];
const money = (n) => `$${Math.round(n).toLocaleString()}`;

/** [id, when(state, y, c), text, icon, stats] — each once a life. */
export const TECH_MOMENTS = [
  ['punchCards', (s, y) => y >= 1955 && y < 1980, 'You write your program on coding sheets, the keypunch operators turn it into a deck of cards, and you hand it in at the machine-room window. The printout comes back tomorrow, usually with an error on line 3.', '🗂️', { stress: 2 }],
  ['ibmSuit', (s, y, c) => IBM_LANDS.includes(c) && y >= 1955 && y < 1985 && !female(s), 'Dark suit, white shirt, sober tie: the dress of the computer business, set by IBM, with a THINK sign on half the desks you know.', '👔', {}],
  ['computerGirls', (s, y) => y >= 1955 && y < 1970 && female(s), 'Programming is thought of as women\'s work, like the switchboard: careful and patient. The magazines run pieces on "the computer girls", and the men run the department.', '👩‍💻', {}],
  ['cobol', (s, y) => y >= 1960 && y < 1970, 'The firm is rewriting its payroll in COBOL, the new business language written so that managers could read it. They can\'t.', '📄', { smarts: 1 }],
  ['system360', (s, y) => y >= 1964 && y <= 1967, 'IBM announced the System/360 in April 1964: one family of machines, large and small, that all run the same programs. Your shop is ordering one.', '🖥️', {}],
  ['fairchildren', (s, y, c) => c === 'US' && y >= 1959 && y < 1976, 'In the orchards south of San Francisco, every few months a group walks out of Fairchild or one of its offspring to start a chip company of their own. Intel was one, in 1968.', '🔬', {}],
  ['pc', (s, y) => y >= 1977 && y < 1986, 'Personal computers: first the Apple II (1977), then the IBM PC (1981). The machine on your desk is yours alone, and the mainframe men think it\'s a toy.', '💾', { happiness: 2 }],
  ['womenFall', (s, y) => y >= 1986 && y < 1996 && female(s), 'You\'re usually the only woman in the meeting now. The share of women studying computing peaked in the mid-1980s and has fallen every year since.', '📉', { happiness: -1 }],
  ['web', (s, y) => y >= 1994 && y < 1998, 'The web: everyone is building a home page, and when Netscape floated in August 1995 its shares doubled on the first day.', '🌐', { happiness: 2 }],
  ['iphone', (s, y) => y >= 2007 && y < 2011, 'The iPhone (2007), then the App Store (2008): suddenly every company wants an app, and your manager wants it by Christmas.', '📱', {}],
  ['cloud', (s, y) => y >= 2009 && y < 2014, 'Your company switched off its own server room and rents machines by the hour from the cloud.', '☁️', {}],
  ['remote', (s, y) => y >= 2020 && y <= 2021, 'The office is shut: stand-ups on video from the kitchen table, and some of your colleagues have moved to the mountains.', '🏠', { happiness: 1 }],
  ['genAI', (s, y) => y >= 2023, 'An AI assistant writes half the boilerplate now. Your manager asks whether the team needs to grow next year, and nobody likes the question.', '🤖', { stress: 2 }],
  // India's IT boom.
  ['bangalore', (s, y, c) => c === 'IN' && y >= 1991 && y < 2008, 'After the 1991 reforms the software firms boom: campuses in Bangalore\'s Electronic City, Infosys, Wipro and TCS hiring engineers by the thousand, and American clients asleep while you work.', '🌆', { happiness: 2 }],
  ['onsite', (s, y, c) => c === 'IN' && y >= 1995 && y < 2016, 'You\'re sent "onsite" to a client in America on an H-1B visa: a shared flat in New Jersey, dollars sent home, and your parents telling everyone at the temple.', '🛫', { happiness: 2, stress: 2 }],
  ['offshored', (s, y, c) => WEST.includes(c) && y >= 2002 && y < 2013, 'Your team\'s work is going offshore to Bangalore. You spend six months training the people who will replace you, on calls at midnight.', '🌏', { stress: 5, happiness: -3 }],
  ['nineNineSix', (s, y, c) => c === 'CN' && y >= 2015 && y < 2022, '"996": nine in the morning to nine at night, six days a week. The founder calls it a blessing. (The Supreme People\'s Court called it illegal in 2021.)', '⏰', { stress: 6, health: -1 }],
];

/** A startup of the era: when it's offered, the odds it pays, and when it settles. */
export const BET_ERAS = [
  { id: 'chips', from: 1959, until: 1976, where: ['US'], label: 'a chip start-up', pitch: 'A few of your colleagues are walking out to start a semiconductor company, with money from a New York investor. They want you, for stock and less pay.', win: 0.3, years: [5, 9] },
  { id: 'pc', from: 1977, until: 1990, where: ['US', 'GB', 'CA', 'JP', 'DE'], label: 'a personal-computer start-up', pitch: 'A start-up making software for the new personal computers wants you. Two rooms over a shop, and options instead of a pension.', win: 0.2, years: [4, 8] },
  { id: 'dotcom', from: 1995, until: 2000, where: ['US', 'GB', 'CA', 'DE', 'SE', 'FR', 'IL', 'IN', 'AU', 'IE', 'NL', 'FI'], label: 'a dot-com', pitch: 'A dot-com with venture money, beanbags and a launch party wants you. Less salary, a fistful of options, and they say the float is a year off.', win: 0.12, crash: [2000, 2002] },
  { id: 'apps', from: 2008, until: 2020, where: ['US', 'GB', 'CA', 'DE', 'SE', 'FR', 'IL', 'IN', 'AU', 'IE', 'NL', 'SG', 'CN', 'BR'], label: 'an app start-up', pitch: 'A start-up with a seed round and an app it swears will be the next big thing wants you. Options, free lunch, a ping-pong table.', win: 0.15, years: [3, 7], squeeze: [2022, 2023] },
  { id: 'ai', from: 2023, until: 9999, where: ['US', 'GB', 'CA', 'FR', 'DE', 'IL', 'IN', 'SG', 'CN'], label: 'an AI start-up', pitch: 'An AI start-up that raised a fortune on a demo wants you. Options worth millions on paper, and a model you\'d build on someone else\'s.', win: 0.2, years: [3, 6] },
];
export const betEra = (y, c) => BET_ERAS.find((b) => y >= b.from && y < b.until && b.where.includes(c)) ?? null;

function moments(ctx, rng, y, c) {
  const { state } = ctx;
  const seen = state.techEras.seen;
  const fits = TECH_MOMENTS.filter(([id, when]) => !seen[id] && when(state, y, c));
  if (!fits.length || !rng.chance(0.5)) return;
  const [id, , text, icon, stats] = rng.pick(fits);
  seen[id] = y;
  ctx.log(text, icon, 'info');
  for (const [k, v] of Object.entries(stats)) ctx.stat(k, v);
}

function offerBet(ctx, rng, y, c) {
  const { state } = ctx;
  const t = state.techEras;
  const job = state.career.job;
  const era = betEra(y, c);
  if (!era || t.bet || t.seen[`bet_${era.id}`] || (job.grade ?? 1) < 2 || state.prompts.some((p) => p.type === 'techEras.bet') || !rng.chance(0.18)) return;
  t.seen[`bet_${era.id}`] = y;
  ctx.prompt({
    type: 'techEras.bet', icon: '🚀', title: 'A Start-up Calls',
    text: era.pitch,
    options: [{ id: 'join', label: `🚀 Join ${era.label}`, hint: 'Most start-ups fail' }, { id: 'stay', label: `🏢 Stay at ${job.employer.name}` }],
    data: { era: era.id },
  });
}

/** How a bet ends: a sale before you're out, or the company folds. */
function settleBet(ctx, rng, y) {
  const { state } = ctx;
  const bet = state.techEras.bet;
  if (!bet) return;
  const era = BET_ERAS.find((b) => b.id === bet.era);
  const job = state.career.job;
  const here = job?.employer?.name === bet.employer;
  // Left already: the options lapsed with the job (CompanyLife counts what was vested).
  if (!here) { state.techEras.bet = null; return; }
  // CompanyLife already floated or sold it: the options paid out there.
  const c = corpOf(state, job);
  if (c && (c.listed || c.parent)) { state.techEras.bet = null; return; }
  let due = y >= bet.settleBy;
  let odds = era.win;
  if (era.crash && y >= era.crash[0]) { due = y >= era.crash[1] || rng.chance(0.6); }
  if (era.squeeze && y >= era.squeeze[0] && y <= era.squeeze[1]) { due = due || rng.chance(0.5); odds *= 0.5; }
  if (!due) return;
  state.techEras.bet = null;
  if (rng.chance(odds)) {
    const pay = ctx.today(rng.int(150, 1500) * 1000);
    ctx.earn(pay, 'Start-up sold: your options', { ltcg: true });
    ctx.log(`${bet.employer} was bought by a bigger company. Your options came to ${money(pay)}.`, '💰', 'milestone');
    ctx.stat('happiness', 10);
    return;
  }
  const why = era.crash && y >= era.crash[0] ? 'when the dot-com money ran out' : era.squeeze && y >= era.squeeze[0] ? 'when the venture money dried up' : 'when the money ran out';
  leaveJob(ctx, `${bet.employer} went bust ${why}`);
  ctx.log(`${bet.employer} went bust ${why}. The options were worth nothing; the beanbags were sold at auction.`, '🪦', 'bad');
  ctx.stat('happiness', -6);
  ctx.stat('stress', 6);
}

/** The big-tech layoffs of 2022–23. */
function bigTechLayoff(ctx, rng, y, c) {
  const { state } = ctx;
  const job = state.career.job;
  const t = state.techEras;
  if (y < 2022 || y > 2023 || t.seen.layoff2022 || !['US', 'GB', 'CA', 'IE', 'IN'].includes(c) || !['large', 'enterprise', 'mega'].includes(job.employer?.size)) return false;
  if (!rng.chance(0.12)) return false;
  t.seen.layoff2022 = y;
  const years = job.yearsAtEmployer ?? 0;
  // US big tech paid about 16 weeks plus two a year; elsewhere the law's minimum.
  const sev = c === 'US' ? Math.round((job.salary / 52) * (16 + 2 * years)) : severancePay(c, job.salary, years);
  leaveJob(ctx, `Laid off in ${job.employer.name}'s ${y} job cuts`);
  if (sev > 0) ctx.earn(sev, 'Severance pay', { wage: true });
  ctx.log(`You learned you'd been laid off when your laptop wouldn't log in at 6 a.m. An email followed: ${job.employer.name} was cutting thousands of jobs "to become leaner".${sev > 0 ? ` Severance: ${money(sev)}.` : ''}`, '📧', 'bad');
  ctx.stat('happiness', -8);
  ctx.stat('stress', 8);
  return true;
}

/** Y2K: old COBOL hands are worth a fortune for two years. */
function y2k(ctx, y) {
  const { state } = ctx;
  const t = state.techEras;
  if (y < 1998 || y > 1999 || t.seen.y2k || state.character.age < 45) return;
  t.seen.y2k = y;
  const bonus = ctx.today(15000);
  ctx.earn(bonus, 'Y2K retention bonus', { wage: true });
  ctx.log(`The millennium bug: decades of programs store the year in two digits. Anyone who still reads COBOL is suddenly precious, and you were paid ${money(bonus)} to stay until January 2000.`, '🐛', 'good');
}

export const TechErasModule = {
  id: 'techEras',
  order: 29.8,

  onAgeUp(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    if (!state.era || y > PRESENT || state.legal?.incarceration) return;
    state.techEras ??= { seen: {}, bet: null };
    const rng = sideRng(state);
    settleBet(ctx, rng, y);
    if (!inTech(state)) return;
    const c = cc(state);
    if (bigTechLayoff(ctx, rng, y, c)) return;
    y2k(ctx, y);
    offerBet(ctx, rng, y, c);
    moments(ctx, rng, y, c);
  },

  resolvers: {
    bet(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      const era = BET_ERAS.find((b) => b.id === data.era);
      if (!job || !era) return;
      if (optionId !== 'join') return ctx.log(`You stayed at ${job.employer.name}.`, '🏢');
      const rng = sideRng(state);
      const profession = getProfession(job.professionId);
      const employer = createEmployer(rng, state, profession, state.character.regionId);
      employer.size = 'small';
      if (era.id === 'dotcom' && !/\.com$/.test(employer.name)) employer.name = `${employer.name.split(' ')[0]}.com`;
      const levelId = job.levelId;
      const next = hire(ctx, { professionId: job.professionId, levelId, employer });
      if (!next) return;
      next.salary = Math.round(next.salary * 0.85);
      const c = corpOf(state, next);
      if (c) { c.young = true; c.listed = false; }
      const y = yearNow(state);
      state.techEras.bet = { era: era.id, joined: y, employer: employer.name, settleBy: y + (era.years ? rng.int(...era.years) : 99) };
      ctx.log(`You joined ${employer.name}: less pay, more options, and nobody goes home before nine.`, '🚀', 'good');
    },
  },
};
