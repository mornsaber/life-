/**
 * Guarding someone else: a Secret Service agent, a police protection officer (the police's
 * dignitary-protection unit, Britain's Royalty and Specialist Protection), a national protection
 * service abroad. Your year turns on your principal: who they are, the danger to them (the
 * national alert of the day, their prominence), and the money (overtime follows the police budget).
 *
 *   principal  assigned when you start protection work, reassigned every few years
 *   the year   overtime or its absence, the travel, and now and then a crowd that surges, a man
 *              with a gun: you shield your principal or you don't
 *
 * state.protectionDuty = { principal: { name, kind, prominence }, since, saves, injuries }
 */
import { Random, clamp } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { alertOf } from '../life/Protection.js';
import { budgetOf } from './ServiceBudget.js';
import { regimeOf } from '../world/Regimes.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 7723) ^ (state.character.age * 389 + 0x5e1)) >>> 0);

/** Is this job protection work? */
export function onProtection(state) {
  const job = state.career?.job;
  if (!job) return false;
  if (/(^|_)usss$/.test(job.professionId ?? '')) return true;
  return state.police?.unit === 'protection';
}

/** The principals of the day, by country: [kind, prominence 1–3, monarchy only?]. */
function principalsHere(state) {
  const c = cc(state);
  const crowned = Boolean(state.world?.crowns?.[c]) || ['GB', 'NL', 'BE', 'ES', 'SE', 'NO', 'DK', 'JP', 'TH'].includes(c);
  const head = c === 'US' ? 'the President' : regimeOf(c)?.leader ?? 'the head of government';
  return [
    [head, 3], [c === 'US' ? 'the Vice President' : 'a senior minister', 2], ['a cabinet minister', 1], ['a visiting head of state', 2],
    ...(crowned ? [['the sovereign', 3], ['a senior royal', 2]] : []), ...(c === 'US' ? [['a former president', 2], ['a presidential candidate', 2]] : [['a former prime minister', 1]]),
  ];
}
function assign(state, rng) {
  const [kind, prominence] = rng.pick(principalsHere(state));
  const n = randomName(rng, rng.chance(0.3) ? 'female' : 'male');
  const named = /^a /.test(kind) ? `${kind}, ${n.firstName} ${n.lastName}` : kind;
  return { name: named, kind, prominence };
}

/** The danger to your principal this year (0–100). */
export function principalThreat(state) {
  const d = state.protectionDuty;
  if (!d?.principal) return 0;
  const alert = alertOf(cc(state), yearNow(state))?.[3] ?? 1;
  return Math.round(clamp(d.principal.prominence * 22 * alert, 0, 100));
}

export const ProtectionDutyModule = {
  id: 'protectionDuty',
  order: 30.3,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!onProtection(state)) { if (state.protectionDuty && !state.career?.job) state.protectionDuty = null; return; }
    const rng = rngOf(state);
    const d = (state.protectionDuty ??= { principal: null, since: state.character.age, saves: 0, injuries: 0 });
    if (!d.principal || state.character.age - (d.assignedAge ?? 0) >= rng.int(3, 5)) {
      const was = d.principal?.name;
      d.principal = assign(state, rng);
      d.assignedAge = state.character.age;
      ctx.log(was ? `You were moved from ${was}'s detail to ${d.principal.name}'s.` : `You were assigned to protect ${d.principal.name}.`, '🕴️', 'info');
    }
    // The money: overtime follows the budget; cuts mean longer shifts and no extra pay.
    const job = state.career.job;
    const budget = budgetOf(state, 'police');
    const ot = Math.round((job.salary ?? 0) * clamp(0.25 * budget - 0.1, 0, 0.25));
    if (ot > 0) ctx.earn(ot, 'Protection overtime', { wage: true });
    else ctx.log('Budget cuts ended paid overtime on the detail: the same hours, for the base salary.', '✂️', 'warn');
    ctx.stat('stress', 2 + d.principal.prominence);
    const threat = principalThreat(state);
    if (state.prompts.some((p) => p.type.startsWith('protectionDuty.'))) return;
    // A moment: a crowd that surges, or a gun.
    if (rng.chance(threat / 400)) {
      return void ctx.prompt({ type: 'protectionDuty.attack', icon: '🔫', title: 'Shots', text: `On a walkabout with ${d.principal.name}, a man in the crowd raises a pistol.`, options: [
        { id: 'shield', label: '🛡️ Put yourself between them', hint: 'What you trained for' },
        { id: 'evacuate', label: '🚗 Bundle the principal into the car', hint: 'Get them out' },
      ], data: {} });
    }
    if (rng.chance(0.18)) {
      return void ctx.prompt({ type: 'protectionDuty.crowd', icon: '👥', title: 'The Crowd Surges', text: `A crowd presses in around ${d.principal.name}, too close, too fast.`, options: [
        { id: 'push', label: '🧱 Hold the line and move them on', hint: 'Safe; the papers call it heavy-handed' },
        { id: 'let', label: '🤝 Let the principal work the crowd', hint: 'They want the pictures' },
      ], data: {} });
    }
  },
  resolvers: {
    attack(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const d = state.protectionDuty;
      const job = state.career?.job;
      if (optionId === 'shield') {
        d.saves += 1;
        if (job) job.performance = clamp((job.performance ?? 60) + 15, 0, 100);
        if (rng.chance(0.35)) { d.injuries += 1; ctx.stat('health', -rng.int(15, 35)); ctx.log(`You took a bullet meant for ${d.principal.name}. They were unhurt. The surgeons say you'll walk again.`, '🩸', 'bad'); }
        else ctx.log(`You covered ${d.principal.name} with your body as the shots went wide. The gunman was on the ground in seconds.`, '🛡️', 'good');
        ctx.emit('fame:buzz', { amount: 8 });
        return;
      }
      if (rng.chance(0.85)) { if (job) job.performance = clamp((job.performance ?? 60) + 8, 0, 100); return ctx.log(`You had ${d.principal.name} in the car and away before the second shot.`, '🚗', 'good'); }
      if (job) job.performance = clamp((job.performance ?? 60) - 25, 0, 100);
      ctx.log(`${d.principal.name} was hit before you reached the car. They lived; the inquiry will ask about your seconds.`, '🚑', 'bad');
    },
    crowd(ctx, data, optionId) {
      const { state } = ctx;
      const d = state.protectionDuty;
      const job = state.career?.job;
      if (optionId === 'push') return ctx.log('You moved the crowd back. One newspaper ran a photograph of your elbow.', '🧱', 'info');
      if (rngOf(state).chance(0.8)) { if (job) job.performance = clamp((job.performance ?? 60) + 3, 0, 100); return ctx.log(`${d.principal.name} got their pictures, and nobody got hurt.`, '📸', 'good'); }
      ctx.stat('stress', 6);
      ctx.log('Someone threw an egg, then a punch. You got your principal out with a bruise and a reprimand.', '🥚', 'warn');
    },
  },
};
