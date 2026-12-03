/**
 * The chief's office as politics. The head of a police, fire or ambulance service lives with the
 * politics around them (ChiefsOffice.js holds the year's hard call); this module adds the rest:
 *
 *   your master  a person, not a title: a mayor, commissioner, préfet or minister, who comes in at
 *                an election (or a reshuffle, where there are no free elections) with their own line.
 *                A law-and-order master funds the police and likes a firm hand; a reformer wants
 *                accountability and puts money into fire and ambulance; a cost-cutter wants savings.
 *                What you chose in the year's hard calls is judged by that line.
 *   the money    the chief's budget measure is the service's real budget (ServiceBudget.js), and
 *                the chief can go after more of it: in the press, through allies in the council or
 *                legislature, or privately with the master.
 *   inquiries    a commission looks at the whole service now and then (a Royal Commission in the
 *                Crown's realms, a blue-ribbon commission in America); cooperate or defend.
 *   afterwards   a chief who leaves with the public behind them is asked to stand for office,
 *                where elections are free.
 *
 * state.chief.master = { name, stance, since, elected }; state.chief.judgedTo, lobbied, inquiry
 */
import { Random, clamp } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { regimeOf } from '../world/Regimes.js';
import { getProfession } from '../career/JobTrees.js';
import { serviceOfJob } from './Uniformed.js';
import { budgetOf } from './ServiceBudget.js';
import { isServiceHead, chiefOf, masterOf } from './ChiefsOffice.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 9341) ^ (state.character.age * 271 + 0x3c7)) >>> 0);
const freeElections = (state) => regimeOf(cc(state)).elections === 'free';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const STANCES = {
  order: { name: 'law and order', likes: ['back', 'clean', 'comply', 'firm', 'overtime', 'polish'], money: { police: 0.04, fire: 0, ems: 0 } },
  reform: { name: 'a reformer', likes: ['suspend', 'outside', 'own', 'reform', 'move', 'candid', 'arbitrate', 'refuse'], money: { police: -0.02, fire: 0.03, ems: 0.03 } },
  savings: { name: 'a cost-cutter', likes: ['close', 'overtime', 'firm', 'blame', 'polish'], money: { police: -0.03, fire: -0.03, ems: -0.03 } },
};

/** The master's line follows the government of the day. */
function stanceFor(state, rng) {
  const gov = state.industry?.c?.[cc(state)]?.gov;
  if (gov === 'labor') return rng.chance(0.75) ? 'reform' : 'savings';
  if (gov === 'business') return rng.chance(0.6) ? 'order' : 'savings';
  return rng.pick(['order', 'reform', 'savings']);
}
function newMaster(state, rng) {
  const n = randomName(rng, rng.chance(yearNow(state) >= 1980 ? 0.35 : 0.05) ? 'female' : 'male');
  return { name: `${n.firstName} ${n.lastName}`, stance: stanceFor(state, rng), since: yearNow(state), elected: freeElections(state) };
}

/** The chief's budget measure is the service's real budget (0.6–1.35 → 0–100). */
export const budgetMeasure = (state, service) => Math.round(clamp(((budgetOf(state, service) - 0.6) / 0.75) * 100, 0, 100));
function shiftBudget(state, service, by) {
  const b = state.serviceBudget;
  if (!b || b[service] == null) return;
  b[service] = Math.round(clamp(b[service] + by, 0.6, 1.35) * 1000) / 1000;
}

/** Who holds the inquiry, by country. */
export function inquiryBody(c) {
  if (['GB', 'AU', 'NZ', 'CA'].includes(c)) return 'A Royal Commission';
  if (c === 'IE') return 'A tribunal of inquiry';
  if (c === 'US') return 'A blue-ribbon commission';
  if (['FR', 'IT', 'ES', 'DE', 'JP'].includes(c)) return 'A parliamentary commission of inquiry';
  return 'A government commission';
}

/** Elected offices a popular former chief is asked to stand for. */
function officeFor(state, service) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'US') return service === 'police' ? 'mayor' : 'the city council';
  if (c === 'GB' && service === 'police' && y >= 2012) return 'Police and Crime Commissioner';
  if (c === 'GB' && y >= 2000) return 'mayor';
  return 'parliament';
}

export const ChiefPoliticsModule = {
  id: 'chiefPolitics',
  order: 31.4,
  setup(engine) {
    // A chief who leaves with the public behind them: the parties come calling.
    engine.bus.on('career:separated', ({ ctx, job, reason }) => {
      if (!ctx || !job || /terminated|dismiss|fired|removed|misconduct/i.test(reason ?? '')) return;
      const { state } = ctx;
      const service = serviceOfJob(job);
      if (!['police', 'fire', 'ems'].includes(service)) return;
      if (getProfession(job.professionId)?.levels.at(-1)?.id !== job.levelId) return;
      if ((state.chief?.public ?? 0) < 65 || !freeElections(state) || state.character.age > 70 || state.politics?.office) return;
      const office = officeFor(state, service);
      ctx.prompt({ type: 'chiefPolitics.stand', icon: '🗳️', title: 'Stand for Office?', text: `You leave with the public behind you. A party asks whether you would stand for ${office}.`, options: [
        { id: 'yes', label: '🗳️ Say yes', hint: 'Your name will carry; file in Politics' },
        { id: 'no', label: '🙅 Retire quietly' },
      ], data: { office } });
    });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!isServiceHead(state)) return;
    const service = serviceOfJob(state.career.job);
    const c = chiefOf(state);
    const rng = rngOf(state);
    const y = yearNow(state);
    const age = state.character.age;
    // The master: an election every four years, a reshuffle every few where there are none.
    const turnover = freeElections(state) ? y % 4 === 0 && rng.chance(0.45) : rng.chance(0.22);
    if (!c.master || (turnover && c.master.since < y)) {
      const was = c.master;
      c.master = newMaster(state, rng);
      if (was) {
        c.confidence = Math.round(c.confidence * 0.5 + 25);
        ctx.log(`${freeElections(state) ? 'After the election' : 'After a reshuffle'}, you answer to a new ${masterOf(state).replace(/^the /, '')}: ${c.master.name}, ${STANCES[c.master.stance].name}.`, '🏛️', 'info');
      } else ctx.log(`You answer to ${masterOf(state)}, ${c.master.name}: ${STANCES[c.master.stance].name}.`, '🏛️', 'info');
    }
    const stance = STANCES[c.master.stance];
    // The master's line shows up in your budget.
    shiftBudget(state, service, stance.money[service] ?? 0);
    // Last year's calls, judged by that line.
    for (const r of c.record.filter((x) => x.age > (c.judgedTo ?? -1) && x.age < age)) {
      if (stance.likes.includes(r.choice)) c.confidence = clamp(c.confidence + 6, 0, 100);
      if (r.id === 'budget' && r.choice === 'close') shiftBudget(state, service, 0.03);
      if (r.id === 'budget' && r.choice === 'fight' && c.public >= 55) shiftBudget(state, service, 0.04);
      if (r.id === 'contract' && r.choice === 'concede') shiftBudget(state, service, -0.03);
    }
    c.judgedTo = age - 1;
    c.budget = budgetMeasure(state, service);
    if (state.prompts.some((p) => /^(chiefsOffice|chiefPolitics|serviceBudget)\./.test(p.type))) return;
    // An inquiry into the whole service.
    if ((c.inquiry ?? -99) < y - 10 && y >= 1900 && rng.chance(0.05 + (c.record.some((r) => r.flag) ? 0.08 : 0))) {
      c.inquiry = y;
      return void ctx.prompt({ type: 'chiefPolitics.inquiry', icon: '⚖️', title: 'An Inquiry', text: `${inquiryBody(cc(state))} is to examine your service: its culture, its leadership and its money. You will be its first witness.`, options: [
        { id: 'open', label: '📂 Open the books', hint: 'Reforms, maybe money; some of it will hurt' },
        { id: 'defend', label: '🛡️ Defend your people', hint: 'The union will thank you' },
      ], data: { service } });
    }
    // Making the case for money when it's short.
    if (budgetOf(state, service) < 0.97 && (c.lobbied ?? -99) < y - 3 && rng.chance(0.3)) {
      c.lobbied = y;
      ctx.prompt({ type: 'chiefPolitics.lobby', icon: '💷', title: 'The Case for Money', text: `The money is short. ${cap(masterOf(state))}, ${c.master.name}, sets the budget. How do you make your case?`, options: [
        { id: 'press', label: '📣 Go to the press', hint: 'Works if the public is with you; your master won\'t like it' },
        { id: 'allies', label: `🏛️ Work your allies in ${freeElections(state) ? 'the council and the chamber' : 'the ministry'}` },
        { id: 'private', label: `🤝 Make the case privately to ${c.master.name}`, hint: 'Works if they trust you' },
      ], data: { service } });
    }
  },
  resolvers: {
    lobby(ctx, data, optionId) {
      const { state } = ctx;
      const c = chiefOf(state);
      const rng = rngOf(state);
      const s = data.service;
      if (optionId === 'press') {
        c.confidence = clamp(c.confidence - 8, 0, 100);
        if (c.public >= 55 && rng.chance(0.65)) { shiftBudget(state, s, 0.06); c.budget = budgetMeasure(state, s); return ctx.log('The headlines did it: the money was found. Your master hasn\'t forgiven the ambush.', '📣', 'good'); }
        return ctx.log('The press ran it for a day and moved on. Your master remembered longer.', '📣', 'warn');
      }
      if (optionId === 'allies') {
        if (rng.chance(0.5)) { shiftBudget(state, s, 0.04); c.budget = budgetMeasure(state, s); if (state.politics) state.politics.recognition = (state.politics.recognition ?? 0) + 2; return ctx.log('Your allies tabled the amendment and it passed: a little more money.', '🏛️', 'good'); }
        return ctx.log('Your allies tried; the votes weren\'t there.', '🏛️', 'info');
      }
      if (rng.chance(c.confidence / 110)) { shiftBudget(state, s, 0.035); c.budget = budgetMeasure(state, s); c.confidence = clamp(c.confidence + 3, 0, 100); return ctx.log(`${c.master.name} heard you out and found some money.`, '🤝', 'good'); }
      ctx.log(`${c.master.name} listened politely. Nothing changed.`, '🤝', 'info');
    },
    inquiry(ctx, data, optionId) {
      const { state } = ctx;
      const c = chiefOf(state);
      const rng = rngOf(state);
      if (optionId === 'open') {
        c.public = clamp(c.public + 8, 0, 100);
        c.union = clamp(c.union - 8, 0, 100);
        const job = state.career?.job;
        if (job) job.performance = clamp((job.performance ?? 60) + 5, 0, 100);
        if (rng.chance(0.5)) shiftBudget(state, data.service, 0.04);
        return ctx.log('The inquiry\'s report was hard reading, and it bears your fingerprints: reforms, and some money to pay for them.', '⚖️', 'good');
      }
      c.union = clamp(c.union + 8, 0, 100);
      c.public = clamp(c.public - 6, 0, 100);
      if (c.record.some((r) => r.flag) && rng.chance(0.4)) { c.confidence = clamp(c.confidence - 15, 0, 100); return ctx.log('The inquiry found what you had buried. Its report names you.', '⚖️', 'bad'); }
      ctx.log('You defended your people from the witness chair. The report was critical; your officers were grateful.', '⚖️', 'info');
    },
    stand(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'yes') return ctx.log('You turned the party down and took your pension.', '🏡', 'info');
      state.politics ??= { office: null, campaign: null, history: [], recognition: 0 };
      state.politics.recognition = (state.politics.recognition ?? 0) + 25;
      ctx.log(`You said yes. Your name carries: file to stand for ${data.office} in Politics when the race opens.`, '🗳️', 'milestone');
    },
  },
};
