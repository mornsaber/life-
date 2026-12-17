/**
 * The charity sector: what the law makes a charity in each country and year, and a charity worker's
 * year in it (the charities themselves are named in world/NamedFirms.js).
 *
 *   The law      America's tax exemption (1913), deductible gifts (1917) and the 501(c)(3) (1954);
 *                Britain's Charity Commission (1853), the register (1960) and Gift Aid (1990); France's
 *                associations of 1901; Germany's e.V. (1900); India's societies (1860) and its foreign-
 *                funding law (FCRA, 1976); Japan's NPO law (1998); in the planned economies, no
 *                independent charities at all, only the official public organisations.
 *   Governments  grants and contracts won and lost; a senior charity worker asked into government.
 *   Regimes      Russia's "foreign agents" (2012) and "undesirable organisations" (2015), India's FCRA
 *                licences cancelled, China's Overseas NGO Law (2017), and any dictatorship's treatment
 *                of human-rights groups.
 *   The field    aid workers posted to the crises of their day, from the Russian famine of 1921 to
 *                Ukraine and Gaza, with hardship pay and real danger.
 *
 * state.charity = { posting: { place, until, since }, postings: [], agent?: true }
 */
import { yearNow } from './Eras.js';
import { regimeHere } from './Regimes.js';
import { firmInfo as firmById } from './FirmHooks.js';
import { getProfession } from '../career/JobTrees.js';
import { leaveJob, hire } from '../career/CareerEngine.js';
import { createEmployer } from '../career/Employers.js';
import { clamp, Random } from '../../core/Random.js';

/** Its own random stream (so this module's draws never shift anyone else's). */
const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 5113 + salt)) >>> 0);

/** What makes a charity, by country: [from, text]. */
const LAW = {
  US: [[1894, 'Exempt from the new federal income tax (1894, struck down with the tax in 1895)'], [1913, 'Exempt from the federal income tax (Revenue Act of 1913)'], [1917, 'Exempt, and gifts to it deductible from income tax (War Revenue Act of 1917)'], [1954, 'A 501(c)(3) organization under the Internal Revenue Code of 1954: exempt, and gifts deductible']],
  GB: [[1601, 'A charity under the Statute of Charitable Uses (1601)'], [1853, 'A charity overseen by the Charity Commission (Charitable Trusts Act 1853)'], [1960, 'A registered charity (Charities Act 1960)'], [1990, 'A registered charity; donors\' gifts topped up through Gift Aid (1990)']],
  FR: [[1901, 'An association under the law of 1 July 1901']],
  DE: [[1900, 'An eingetragener Verein (e.V.) under the Civil Code of 1900, tax-exempt if gemeinnützig']],
  IN: [[1860, 'A society under the Societies Registration Act 1860'], [1976, 'A registered society; foreign money only with an FCRA licence (1976)']],
  JP: [[1998, 'A specified nonprofit corporation under the NPO Law (1998)']],
  RU: [[1992, 'A non-commercial organisation'], [2012, 'A non-commercial organisation; one with foreign money must call itself a "foreign agent" (2012)']],
  CN: [[1998, 'A social organisation registered with the Ministry of Civil Affairs'], [2017, 'A social organisation; foreign NGOs must register with the police (Overseas NGO Law, 2017)']],
};
export function charityLaw(state, cc = state.character.countryId ?? 'US', y = yearNow(state)) {
  if (regimeHere(state).business === 'state') return 'No independent charities: only the official public organisations, run under the Party.';
  const row = [...(LAW[cc] ?? [])].reverse().find(([from]) => y >= from);
  return row ? row[1] : 'A registered association under the country\'s law of associations';
}

/** The crises aid workers were sent to: [from, until, place, what]. */
const CRISES = [
  [1921, 1923, 'the Volga', 'the Russian famine'], [1936, 1939, 'Spain', 'the civil war\'s refugees and children'], [1945, 1949, 'occupied Germany and Central Europe', 'the displaced persons\' camps'],
  [1950, 1954, 'Korea', 'the war\'s refugees'], [1956, 1958, 'Austria', 'the Hungarian refugees'], [1960, 1964, 'the Congo', 'the crisis after independence'],
  [1968, 1971, 'Biafra', 'the blockade famine'], [1971, 1973, 'Bangladesh', 'the war and the cyclone'], [1979, 1981, 'the Thai-Cambodian border', 'the camps after the Khmer Rouge'],
  [1984, 1986, 'Ethiopia', 'the famine'], [1991, 1992, 'northern Iraq', 'the Kurdish refugees'], [1992, 1994, 'Somalia', 'the famine and the war'],
  [1992, 1996, 'Bosnia', 'the war and the sieges'], [1994, 1997, 'Rwanda and Goma', 'the genocide and the camps'], [1999, 2000, 'Kosovo and Albania', 'the refugees'],
  [2001, 2021, 'Afghanistan', 'the war and the drought'], [2004, 2009, 'Darfur', 'the camps'], [2005, 2006, 'Aceh and Sri Lanka', 'the tsunami'],
  [2010, 2012, 'Haiti', 'the earthquake and cholera'], [2012, 9999, 'Jordan and Lebanon', 'the Syrian refugees'], [2013, 9999, 'South Sudan', 'the civil war'],
  [2015, 9999, 'Yemen', 'the war and the hunger'], [2017, 9999, 'Cox\'s Bazar', 'the Rohingya camps'], [2022, 9999, 'Ukraine', 'the war'], [2023, 9999, 'Gaza', 'the war'],
];
export const crisesIn = (y) => CRISES.filter(([from, until]) => y >= from && y < until);

/** Do you work for a charity? */
export function charityJob(state) {
  const job = state.career?.job;
  if (!job) return null;
  const firm = firmById(job.employer?.firmId);
  if (firm?.ngo || ['nonprofit', 'aidWorker'].includes(job.professionId)) return { job, firm: firm?.ngo ? firm : null };
  return null;
}

const ch = (state) => (state.charity ??= { postings: [] });

/** Regimes lean on charities, foreign-funded and human-rights ones first. */
function pressure(ctx) {
  const { state } = ctx;
  const c = charityJob(state);
  if (!c) return;
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  const rng = sideRng(state, 17);
  const foreign = Boolean(c.firm?.intl);
  const rights = c.firm?.kind === 'rights' || c.firm?.kind === 'environment';
  const close = (text) => { ctx.log(text, '🚫', 'bad'); leaveJob(ctx, 'The charity was closed down by the government', { fired: false }); ctx.emit('career:laidOff', { reason: 'closure' }); };
  if (cc === 'RU' && y >= 2012 && (foreign || rights) && !ch(state).agent && !state.prompts.some((p) => p.type === 'charity.agent')) {
    ch(state).agent = true;
    return ctx.prompt({ type: 'charity.agent', icon: '🏷️', title: 'A "Foreign Agent"', text: `Under the law of 2012, ${c.job.employer.name} must register as a "foreign agent" and print the words on everything it publishes — the old Soviet word for a spy.`, options: [{ id: 'register', label: '🏷️ Register and carry on', hint: 'Inspections, audits, and donors who stop calling' }, { id: 'refuse', label: '✊ Refuse', hint: 'Fines, a court case, perhaps closure' }], data: {} });
  }
  if (cc === 'RU' && y >= 2015 && foreign && rng.chance(0.12)) return close(`${c.job.employer.name} was declared an "undesirable organisation" and banned from Russia. Working for it became a crime overnight.`);
  if (cc === 'IN' && y >= 2014 && foreign && rng.chance(0.06)) return close(`The Home Ministry cancelled ${c.job.employer.name}'s licence to receive foreign money under the FCRA. Its accounts were frozen and its staff let go.`);
  if (cc === 'CN' && y >= 2017 && foreign && rng.chance(0.1)) return close(`${c.job.employer.name} could not find the official sponsor the Overseas NGO Law demanded and closed its office in China.`);
  const kind = regimeHere(state).kind;
  if (kind && kind !== 'democracy' && rights && rng.chance(0.05)) {
    if (rng.chance(0.25)) { ctx.stat('happiness', -10); ctx.stat('health', -5); ctx.log('Police raided the office at dawn. You spent three nights in a cell before a lawyer got you out.', '🚔', 'bad'); }
    return close(`The government closed ${c.job.employer.name} for "activities against the state".`);
  }
  return undefined;
}

/** Grants and contracts: won and lost. */
function funding(ctx) {
  const { state } = ctx;
  const c = charityJob(state);
  if (!c || state.prompts.some((p) => p.type?.startsWith('charity.'))) return;
  const y = yearNow(state);
  const cc = state.character.countryId ?? 'US';
  if (y < (cc === 'US' ? 1965 : cc === 'GB' ? 1990 : 1980) || regimeHere(state).business === 'state') return;
  const rng = sideRng(state, 34);
  if (!rng.chance(0.07)) return;
  const who = cc === 'US' ? (y >= 1987 && c.job.professionId === 'nonprofit' ? 'the city\'s homeless-services contract' : 'a federal grant') : cc === 'GB' ? 'a council contract' : 'a government grant';
  if (rng.chance(0.55)) {
    c.job.performance = clamp((c.job.performance ?? 55) + 5, 0, 100);
    ctx.earn(Math.round((c.job.salary ?? 0) * 0.04), 'Bonus — the new grant', { wage: true });
    return ctx.log(`${c.job.employer.name} won ${who}: three years of money, and your program is in it. The whole office went out for a drink.`, '💰', 'good');
  }
  ctx.prompt({ type: 'charity.cut', icon: '✂️', title: 'The Grant Ran Out', text: `${c.job.employer.name} lost ${who}. Your program is unfunded from next quarter unless the fundraisers find the money.`, options: [{ id: 'stay', label: '🤞 Stay and hope', hint: 'Maybe the money turns up' }, { id: 'leave', label: '🚪 Look for another job now' }], data: {} });
}

/** A senior charity worker asked into government (and the other way, in CivilServiceLife's revolving door). */
function intoGovernment(ctx) {
  const { state } = ctx;
  const c = charityJob(state);
  if (!c || (c.job.grade ?? 0) < 6 || state.prompts.some((p) => p.type?.startsWith('charity.'))) return;
  if (regimeHere(state).kind !== 'democracy' || !sideRng(state, 51).chance(0.02)) return;
  const to = c.job.professionId === 'aidWorker' ? 'socialWork' : 'publicHealth';
  if (!getProfession(to)) return;
  ctx.prompt({ type: 'charity.government', icon: '🏛️', title: 'An Offer from Government', text: 'A minister\'s office wants someone who knows the work from the other side to run a program in government. The pay is better; the freedom is less.', options: [{ id: 'go', label: '🏛️ Join the government', hint: 'Public pay and pension; a bureaucracy' }, { id: 'stay', label: '💚 Stay in the charity' }], data: { to } });
}

/** Aid workers in the field. */
function field(ctx) {
  const { state } = ctx;
  const c = charityJob(state);
  const d = ch(state);
  const age = state.character.age;
  if (d.posting && (!c || c.job.professionId !== 'aidWorker' || age >= d.posting.until)) {
    if (c) ctx.log(`Your posting in ${d.posting.place} ended. You came home thinner, with a box of photographs you don't show people.`, '🧳', 'info');
    d.postings = [...(d.postings ?? []), { place: d.posting.place, since: d.posting.since }].slice(-10);
    delete d.posting;
    return;
  }
  if (!c || c.job.professionId !== 'aidWorker') return;
  const rng = sideRng(state, 68);
  if (d.posting) {
    ctx.earn(Math.round((c.job.salary ?? 0) * 0.15), `Hardship pay — ${d.posting.place}`, { wage: true });
    ctx.stat('happiness', -2);
    if (rng.chance(0.04)) { ctx.stat('health', -15); ctx.log(`In ${d.posting.place} your convoy came under fire. You were hurt, and evacuated.`, '🚑', 'bad'); d.posting.until = age; }
    return;
  }
  if ((c.job.grade ?? 0) > 6 || state.prompts.some((p) => p.type?.startsWith('charity.'))) return;
  const list = crisesIn(yearNow(state));
  if (!list.length || !rng.chance(0.3)) return;
  const [, , place, what] = rng.pick(list);
  ctx.prompt({ type: 'charity.posting', icon: '🌍', title: `A Posting: ${place}`, text: `${c.job.employer.name} needs people in ${place} for ${what}. Twelve to twenty-four months, hardship pay, a satellite phone and a security briefing you'll want to forget.`, options: [{ id: 'go', label: '🌍 Go', hint: 'Hardship pay, hard work, real danger' }, { id: 'stay', label: '🏠 Stay at headquarters' }], data: { place } });
}

export const CharitiesModule = {
  id: 'charity',
  order: 30.6,
  onAgeUp(ctx) {
    if (!ctx.state.career?.job && !ctx.state.charity?.posting) return;
    field(ctx);
    pressure(ctx);
    if (!ctx.state.career?.job) return;
    funding(ctx);
    intoGovernment(ctx);
  },
  actions: {},
  resolvers: {
    agent(ctx, data, optionId) {
      const c = charityJob(ctx.state);
      if (!c) return undefined;
      if (optionId === 'register') { ctx.stat('happiness', -4); return ctx.log('You registered as a "foreign agent". The label went on every leaflet; the inspectors came every year.', '🏷️', 'warn'); }
      if (ctx.rng.chance(0.5)) { ctx.log('The court fined the charity until it could not pay, then dissolved it.', '⚖️', 'bad'); return leaveJob(ctx, 'The charity was dissolved by a court', { fired: false }); }
      return ctx.log('You refused the label and fought it in court. The fines piled up; the work went on, for now.', '✊', 'info');
    },
    cut(ctx, data, optionId) {
      const job = ctx.state.career?.job;
      if (!job) return undefined;
      if (optionId === 'leave') return leaveJob(ctx, 'Left when the program lost its funding', { fired: false });
      if (ctx.rng.chance(0.5)) return ctx.log('The fundraisers found the money, just. Your program lives another year.', '🤞', 'good');
      ctx.emit('career:laidOff', { reason: 'rif' });
      return leaveJob(ctx, 'Laid off when the program lost its funding', { fired: false });
    },
    government(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (!job || optionId !== 'go') return ctx.log('You stayed with the charity.', '💚');
      const p = getProfession(data.to);
      const level = [...p.levels].filter((l) => !l.appointed && (l.grade ?? 0) <= (job.grade ?? 1)).sort((a, b) => b.grade - a.grade)[0] ?? p.levels[0];
      leaveJob(ctx, 'Joined the government', { fired: false });
      const nj = hire(ctx, { professionId: p.id, levelId: level.id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
      return nj ? ctx.log(`You crossed over to the ${nj.employer.name} as ${nj.title}.`, '🏛️', 'milestone') : undefined;
    },
    posting(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('You stayed at headquarters this time.', '🏠');
      const d = ch(ctx.state);
      d.posting = { place: data.place, since: yearNow(ctx.state), until: ctx.state.character.age + ctx.rng.int(1, 2) };
      ctx.stat('happiness', 2);
      return ctx.log(`You flew out to ${data.place}. The first week you didn't sleep; by the second you knew everyone's name.`, '🌍', 'milestone');
    },
  },
};
