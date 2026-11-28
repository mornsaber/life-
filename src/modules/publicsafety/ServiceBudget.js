/**
 * The money behind the uniform: police, fire and ambulance budgets come from the state's revenue,
 * so they follow the economy and the tax laws, not the calendar.
 *
 *   budget     each service around 1: up in a boom and with an income tax to pay for it, down in
 *              a slump; a labour government favours the fire and ambulance services, a business
 *              one the police. Moves slowly (councils budget from last year)
 *   cuts       below 0.9: stations close, overtime is banned, posts go unfilled (the crew shrinks);
 *              above 1.1: new stations and new kit
 *   strikes    when pay falls behind prices and money is tight, public servants walk out: lawful
 *              where public servants may strike, a sick-out or work-to-rule where they may not;
 *              soldiers cover the fire engines
 *   the chief  at the top of a service, a cut means choosing what to close
 *
 * The safety model (SafetyModel.js) reads the budget: a starved police lets crime rise.
 *
 * state.serviceBudget = { year, police, fire, ems, history: [[y, p, f, e]], strike, closures }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { growthHere, crisisHere } from '../industry/IndustryEngine.js';
import { serviceOfJob } from './Uniformed.js';
import { isServiceHead, chiefOf } from './ChiefsOffice.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 8233) ^ (state.character.age * 349 + 0xb0d)) >>> 0);
const NAME = { police: 'police', fire: 'fire service', ems: 'ambulance service' };

/** This year's budget for a service (1 = as usual). */
export const budgetOf = (state, service) => state.serviceBudget?.[service] ?? 1;

export const ServiceBudgetModule = {
  id: 'serviceBudget',
  order: 1.05,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character?.alive || !state.industry?.c?.[cc(state)]) return;
    const y = yearNow(state);
    const b = (state.serviceBudget ??= { year: y, police: 1, fire: 1, ems: 1, history: [] });
    const growth = growthHere(state);
    const crisis = crisisHere(state);
    const gov = state.industry.c[cc(state)].gov;
    const tax = statuteIn(state, 'incomeTax', cc(state)) ? 0.04 : -0.06;
    const base = 1 + clamp(growth * 2.5, -0.15, 0.1) - (crisis ? 0.1 : 0) + tax;
    for (const s of ['police', 'fire', 'ems']) {
      const lean = gov === 'labor' ? (s === 'police' ? -0.02 : 0.04) : gov === 'business' ? (s === 'police' ? 0.04 : -0.03) : 0;
      b[s] = Math.round(clamp(b[s] * 0.7 + (base + lean) * 0.3, 0.6, 1.35) * 1000) / 1000;
    }
    b.year = y;
    b.history = [...b.history.slice(-24), [y, b.police, b.fire, b.ems]];
    const mine = serviceOfJob(state.career?.job);
    if (!['police', 'fire', 'ems'].includes(mine)) {
      // A soldier covers the fire engines in a firefighters' strike.
      if (state.military?.service && b.strike?.year === y - 1 && b.strike.service === 'fire') ctx.log('The firefighters are out, and your unit has been turned out with old army fire engines to cover. Kids cheer you; the pickets don\'t.', '🚒', 'info');
      return;
    }
    const rng = rngOf(state);
    const money = b[mine];
    const job = state.career.job;
    if (state.prompts.some((p) => p.type.startsWith('serviceBudget.'))) return;
    // The chief decides what a cut means.
    if (isServiceHead(state) && money < 0.9 && rng.chance(0.5)) {
      return void ctx.prompt({ type: 'serviceBudget.cuts', icon: '✂️', title: 'The Cuts', text: `Revenue is down and the ${NAME[mine]}'s budget is to be cut by ${Math.round((1 - money) * 100)}%. You have to say where.`, options: [
        { id: 'close', label: '🏚️ Close stations', hint: 'Slower response in the outskirts' },
        { id: 'overtime', label: '⏰ Ban overtime and freeze hiring', hint: 'Your people will hate it' },
        { id: 'fight', label: '📣 Fight it in public', hint: 'You may win; you may be out' },
      ], data: { service: mine } });
    }
    // A strike when pay lags prices and the money is tight.
    const lag = (state.economy?.inflation ?? 0) > 0.05 && money < 0.97;
    const lawful = statuteIn(state, 'publicSectorStrike', cc(state));
    if (lag && !isServiceHead(state) && (b.strike?.year ?? -99) < y - 6 && rng.chance(mine === 'police' && !lawful ? 0.04 : 0.15)) {
      b.strike = { year: y, service: mine };
      return void ctx.prompt({ type: 'serviceBudget.strike', icon: '🪧', title: lawful ? 'The Union Calls a Strike' : 'An Unlawful Walkout', text: `Prices have run away from pay, and the ${NAME[mine]}'s budget won't stretch to a rise. ${lawful ? 'The union has balloted for a strike, with emergency cover only.' : 'Striking is unlawful for you; the union talks of a sick-out, or working strictly to rule.'}`, options: [
        { id: 'strike', label: lawful ? '🪧 Strike with the others' : '🤒 Join the sick-out', hint: lawful ? 'Weeks without pay; you may win a rise' : 'Dismissal if they pick you as an example' },
        { id: 'rule', label: '📋 Work strictly to rule', hint: 'Slow, lawful pressure' },
        { id: 'work', label: '🚶 Keep working', hint: 'The crew will remember' },
      ], data: { service: mine, lawful } });
    }
    // Cuts and booms felt on the floor.
    if (money < 0.88 && (b.closures ?? -99) < y - 4 && rng.chance(0.4)) {
      b.closures = y;
      const crew = state.crew?.members?.filter((m) => m.alive && !m.left) ?? [];
      if (crew.length > 5) { const m = crew.at(-1); m.left = y; }
      ctx.stat('stress', 4);
      return void ctx.log(`Budget cuts: ${mine === 'police' ? 'the station on the estate is closing, overtime is banned and posts go unfilled' : mine === 'fire' ? 'a station across town is closing and its crew is split up' : 'fewer ambulances on the road and longer waits'}.${crew.length > 5 ? ' Someone from your crew wasn\'t replaced.' : ''}`, '✂️', 'warn');
    }
    if (money > 1.12 && (b.closures ?? -99) < y - 4 && rng.chance(0.25)) {
      b.closures = y;
      if (job) job.performance = clamp((job.performance ?? 60) + 2, 0, 100);
      ctx.log(`Money is flowing: a new ${mine === 'police' ? 'station and new cars' : mine === 'fire' ? 'station and new engines' : 'fleet of ambulances'}.`, '🆕', 'good');
    }
  },
  resolvers: {
    cuts(ctx, data, optionId) {
      const { state } = ctx;
      const chief = chiefOf(state);
      const rng = rngOf(state);
      if (optionId === 'close') { chief.public = clamp(chief.public - 10, 0, 100); chief.confidence = clamp(chief.confidence + 5, 0, 100); return ctx.log('You closed the stations on the edges. Response times in the outskirts doubled; the council balanced its books.', '🏚️', 'warn'); }
      if (optionId === 'overtime') { chief.union = clamp(chief.union - 15, 0, 100); chief.confidence = clamp(chief.confidence + 3, 0, 100); return ctx.log('You banned overtime and froze hiring. The union called you the council\'s poodle.', '⏰', 'warn'); }
      if (rng.chance(0.45)) { const b = state.serviceBudget; b[data.service] = Math.min(1, b[data.service] + 0.08); chief.public = clamp(chief.public + 10, 0, 100); chief.confidence = clamp(chief.confidence - 8, 0, 100); return ctx.log('You took it to the papers and the public. The council backed down on most of the cut.', '📣', 'good'); }
      chief.confidence = clamp(chief.confidence - 20, 0, 100);
      ctx.log('You fought the cuts in public and lost. Your masters will not forget it.', '📣', 'bad');
    },
    strike(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const job = state.career?.job;
      const crew = state.crew?.members?.filter((m) => m.alive && !m.left) ?? [];
      if (optionId === 'work') { for (const m of crew) m.trust = clamp(m.trust - 20, 0, 100); ctx.stat('happiness', -5); return ctx.log('You crossed the picket line. Your crew have long memories.', '🚶', 'warn'); }
      if (optionId === 'rule') { if (rng.chance(0.4) && job) { job.salary = Math.round(job.salary * 1.03); return ctx.log('Months of working strictly to rule, and in the end a small rise.', '📋', 'good'); } return ctx.log('You worked to rule for months. Nothing much changed.', '📋', 'info'); }
      const weeks = rng.int(2, 10);
      if (job) ctx.spend(Math.round((job.salary / 52) * weeks), 'Pay lost on strike', { credit: true });
      for (const m of crew) m.trust = clamp(m.trust + 6, 0, 100);
      if (!data.lawful && rng.chance(0.15)) { if (job) job.performance = clamp((job.performance ?? 60) - 25, 0, 100); return ctx.log(`You joined the sick-out. The service made an example of a few; you were one, with a final warning in your file.`, '🤒', 'bad'); }
      const won = rng.chance(0.5);
      if (won && job) job.salary = Math.round(job.salary * 1.06);
      ctx.log(`${weeks} weeks out. ${won ? 'In the end the government found the money: a real rise.' : 'Hardship sent you back on the old terms.'}`, '🪧', won ? 'good' : 'warn');
    },
  },
};
