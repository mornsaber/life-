/**
 * Contract labour: the schemes that moved millions to work for a term and (the governments hoped)
 * go home again. A recruiter's offer, a contract, the work, the money sent home, and the choice
 * at the end: renew, go home, or stay.
 *
 *   Bracero Program    Mexico → the United States, farm work, 1942–64 (the 10% withheld)
 *   Gastarbeiter       Italy, Spain, Greece, Turkey, Portugal, Morocco, Tunisia, Yugoslavia →
 *                      West Germany, 1955 to the recruitment stop of November 1973; also the
 *                      Netherlands, Belgium and Austria
 *   The mine contracts Mozambique, Lesotho, Malawi, Botswana, Swaziland → South Africa's mines,
 *                      through the WNLA ("Wenela"), 1900–1994: the compound, deferred pay
 *   The kafala         South Asia, the Philippines, Egypt → the Gulf, from the oil boom of 1973:
 *                      the recruiter's fee, the sponsor holds your passport
 *   Japan → Brazil     the Kasato Maru (1908) and the coffee fazendas, to 1941
 *
 * state.contract = { id, home, to, since, ends, renewals }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';
import { hire } from '../career/CareerEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 4049) ^ (state.character.age * 733 + 0xc0 + salt)) >>> 0);
const YU = ['RS', 'HR', 'BA', 'MK', 'SI', 'ME'];

/**
 * from: { country: first year }. to: [country, …]. years. term: contract length. jobs: by gender.
 * stay: may you stay on at the end (and from when). fee: the recruiter's fee (today's dollars).
 */
export const SCHEMES = {
  bracero: { name: 'the Bracero Program', from: { MX: 1942 }, to: ['US'], years: [1942, 1964], term: 1, ages: [18, 45], gender: 'male', jobs: { male: 'agriculture' }, withheld: 0.1,
    text: 'The government is recruiting men for the harvests in California and Texas. Contracts at the Bracero centre in Empalme: a medical, the delousing spray, and a bus north.' },
  gastarbeiter: { name: 'the guest-worker programme', from: { IT: 1955, ES: 1960, GR: 1960, TR: 1961, MA: 1963, PT: 1964, TN: 1965, ...Object.fromEntries(YU.map((c) => [c, 1968])) }, to: ['DE', 'DE', 'DE', 'NL', 'BE', 'AT'], years: [1955, 1973], term: 2, ages: [18, 45], jobs: { male: 'manufacturing', female: 'manufacturing' }, stay: 1973,
    text: 'The German Liaison Office is hiring. A medical in a hall full of men in their underwear, a number, and a special train north to Munich. "Gastarbeiter": a guest, they say.' },
  mines: { name: 'the mine contracts (WNLA)', from: { MZ: 1900, LS: 1900, MW: 1903, BW: 1900, SZ: 1900 }, to: ['ZA'], years: [1900, 1994], term: 1, ages: [18, 50], gender: 'male', jobs: { male: 'coalMining' }, deferred: 0.6,
    text: 'The Wenela recruiter has set up under the tree by the trading store. A contract on the gold mines of the Rand: nine months underground, the pay held back until you come home.' },
  kafala: { name: 'a Gulf work visa (the kafala)', from: { IN: 1973, PK: 1973, BD: 1976, NP: 1990, LK: 1976, PH: 1975, EG: 1973, ID: 1983 }, to: ['SA', 'AE', 'QA', 'KW', 'OM', 'BH'], years: [1973, 2100], term: 2, ages: [20, 45], jobs: { male: 'trades', female: 'domesticService' }, fee: 2000,
    text: 'A recruiting agent in town has a visa for the Gulf: a sponsor, a two-year contract, wages many times what you earn here. The agent\'s fee is due before you fly.' },
  japanBrazil: { name: 'emigration to the coffee fazendas', from: { JP: 1908 }, to: ['BR'], years: [1908, 1941], term: 3, ages: [16, 45], jobs: { male: 'agriculture', female: 'agriculture' }, stay: 1908,
    text: 'The emigration company is filling a ship for São Paulo: families to pick coffee on the fazendas. The posters show trees heavy with gold.' },
};

const pending = (state) => state.prompts.some((p) => p.type?.startsWith('contract.'));

function eligible(state, s, y) {
  const home = cc(state);
  const g = state.character.gender;
  const a = state.character.age;
  if (!(s.from[home] <= y) || y < s.years[0] || y > s.years[1]) return false;
  if (s.gender && s.gender !== g) return false;
  if (!s.jobs[g]) return false;
  if (a < s.ages[0] || a > s.ages[1]) return false;
  return true;
}

function startWork(ctx, s) {
  const { state } = ctx;
  const g = state.character.gender;
  const pid = s.jobs[g];
  const p = PROFESSIONS[pid];
  if (!p) return false;
  try {
    hire(ctx, { professionId: pid, levelId: p.levels[0].id, employer: createEmployer(rngOf(state, 5), state, p, state.character.regionId) });
  } catch { return false; }
  return Boolean(state.career.job);
}

export const ContractLabourModule = {
  id: 'contract',
  order: 14.9,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state) || state.legal?.incarceration) return;
    const y = yearNow(state);
    const c = state.contract;
    const rng = rngOf(state);
    contractAfterlife(ctx);
    if (c && !c.over) {
      const s = SCHEMES[c.id];
      const job = state.career.job;
      // Money home: the reason for all of it.
      if (job?.salary) {
        const home = Math.round(job.salary * (s.deferred ?? 0.3));
        if (home > 0) { ctx.spend(home, s.deferred ? 'Deferred pay, held for your return' : 'Sent home to the family', { allowDebt: false }); c.sent = (c.sent ?? 0) + home; }
        if (s.withheld) c.withheld = (c.withheld ?? 0) + Math.round(job.salary * s.withheld);
      }
      if (rng.chance(0.35)) ctx.log(rng.pick({
        bracero: ['Twelve hours stooped over the short-handled hoe. The camp boss docked you for the blanket.', 'Lettuce in the Salinas valley. The growers called you "the boys".'],
        gastarbeiter: ['Night shift on the line at Ford in Cologne. Eight men to a room in the company barracks.', 'You learned German from the foreman and the television. "Guest" turned out to mean years.'],
        mines: ['Two miles under the Rand: the heat, the drilling, the dust. Twenty men to a concrete bunk room in the compound.', 'A rockfall on the level below took three men from your village.'],
        kafala: ['Your sponsor keeps your passport "for safekeeping". The labour camp is an hour from the site by bus.', 'The heat on the site at noon. Wages were three months late again.'],
        japanBrazil: ['Coffee from dawn. The fazenda store kept you in debt. The family that came on the ship with you ran away to the city.', 'You learned Portuguese, and to cook beans.'],
      }[c.id] ?? ['Another year on the contract.']), '🧳', 'info');
      if (state.character.age >= c.ends) {
        c.over = true;
        const after = s.years[1] < y ? 'ended' : 'open';
        const options = [
          { id: 'home', label: `🏡 Go home to ${COUNTRIES[c.home]?.name ?? 'your country'}`, hint: s.deferred ? 'Collect your deferred pay' : 'With what you saved' },
          ...(after === 'open' && !(c.id === 'gastarbeiter' && y >= 1973) ? [{ id: 'renew', label: '✍️ Sign on again', hint: `Another ${s.term > 1 ? `${s.term} years` : 'season'}` }] : []),
          ...((s.stay && y >= s.stay) || c.id === 'gastarbeiter' ? [{ id: 'stay', label: '🏠 Stay, and bring the family', hint: c.id === 'gastarbeiter' && y >= 1973 ? 'The recruitment stop: leave now and you can\'t come back' : 'Make this home' }] : []),
          ...(c.id === 'bracero' ? [{ id: 'stay', label: '🌙 Stay on without papers', hint: 'Work where you can', tone: 'danger' }] : []),
        ];
        ctx.prompt({ type: 'contract.term', icon: '📄', title: 'The Contract Is Up', text: `Your contract under ${s.name} has run its term${c.sent ? `. You have sent home about $${c.sent.toLocaleString()}` : ''}.`, options, data: { id: c.id } });
      }
      return;
    }
    if (c?.over) return;
    if (state.character.age < 18 || (state.career.job?.salary ?? 0) > 0 && rng.chance(0.6)) return;
    for (const [id, s] of Object.entries(SCHEMES)) {
      if (!eligible(state, s, y) || !rng.chance(0.15)) continue;
      const to = rng.pick(s.to);
      const fee = s.fee ? ctx.today(s.fee) : 0;
      ctx.prompt({
        type: 'contract.recruit', icon: '🧳', title: `A Contract in ${COUNTRIES[to]?.name ?? to}`, text: s.text,
        options: [
          { id: 'no', label: '🏡 Stay home', hint: 'Make do here' },
          { id: 'sign', label: `✍️ Sign${fee ? ` (agent's fee ≈ $${fee.toLocaleString()})` : ''}`, hint: `${s.term > 1 ? `${s.term} years` : 'A season'} away from home` },
        ],
        data: { id, to, fee },
      });
      return;
    }
  },
  resolvers: {
    recruit(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'sign') return ctx.log('You turned the recruiter down.', '🏡', 'info');
      const s = SCHEMES[data.id];
      if (data.fee) ctx.spend(data.fee, 'Recruitment agent\'s fee', { allowDebt: true });
      const home = cc(state);
      try { arrive(ctx, data.to, { visa: 'contract', reason: s.name }); } catch { return undefined; }
      if (state.career.job) ctx.emit('career:resign', { reason: 'Left on a labour contract' });
      startWork(ctx, s);
      state.contract = { id: data.id, home, to: data.to, since: yearNow(state), ends: state.character.age + s.term, renewals: 0 };
      ctx.stat('stress', 6);
      return ctx.log(`You signed on with ${s.name}. ${data.id === 'kafala' ? 'At the airport your sponsor\'s man took your passport.' : 'A last meal at home, and the long journey.'}`, '✍️', 'warn');
    },
    term(ctx, data, optionId) {
      const { state } = ctx;
      const c = state.contract;
      if (!c) return undefined;
      const s = SCHEMES[c.id];
      if (optionId === 'renew') {
        Object.assign(c, { over: false, ends: state.character.age + s.term, renewals: c.renewals + 1 });
        if (s.fee) ctx.spend(ctx.today(s.fee * 0.5), 'Visa renewal through the agent', { allowDebt: true });
        return ctx.log('You signed on again.', '✍️', 'info');
      }
      if (optionId === 'stay') {
        c.stayed = yearNow(state);
        if (c.id === 'bracero') {
          const res = state.migration?.residences?.[c.to];
          if (res) Object.assign(res, { status: 'undocumented', visa: 'irregular', overstaySince: state.character.age, irregular: true });
          return ctx.log('You let the bus leave without you. Now you work where nobody asks for papers.', '🌙', 'warn');
        }
        const res = state.migration?.residences?.[c.to];
        if (res) Object.assign(res, { status: 'permanent', visa: 'resident' });
        return ctx.log(c.id === 'gastarbeiter' ? 'You stayed. Your wife and children came on the train with cardboard suitcases; the children went to German schools and answered you in German.' : 'You stayed. This is home now.', '🏠', 'good');
      }
      // Home, with what was saved.
      if (s.deferred && c.sent) ctx.earn(c.sent, 'Deferred pay, collected at home');
      if (state.career.job) ctx.emit('career:resign', { reason: 'Contract ended' });
      try { arrive(ctx, c.home, { reason: 'the end of a labour contract' }); } catch { /* */ }
      if (c.id === 'bracero' && c.withheld) c.unpaid = c.withheld;
      return ctx.log(c.id === 'bracero' ? 'You went home. The 10% they withheld for your "savings fund" never arrived.' : c.id === 'mines' ? 'Home with a suitcase, a blanket and a bicycle from the compound store, and your deferred pay.' : 'You went home and built a house with what you had sent: the house the whole village knows was built abroad.', '🏡', 'good');
    },
  },
};

/** Late in life: the bracero savings settlement (2008), the Gastarbeiter's pension. */
export function contractAfterlife(ctx) {
  const { state } = ctx;
  const c = state.contract;
  if (!c || c.paid) return;
  if (c.id === 'bracero' && c.unpaid && yearNow(state) >= 2008) {
    c.paid = true;
    ctx.earn(3500 /* fixed sum: the 2008 settlement */, 'Bracero Justice Fund settlement');
    ctx.log('Sixty years late, the Mexican government settled with the braceros: $3,500 for the withheld wages.', '✉️', 'info');
  }
}
