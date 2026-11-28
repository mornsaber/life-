/**
 * Command that grows with rank, fought with the doctrine of the day.
 *
 *   echelon    what you command follows your rank: a section, a platoon (as its officer or its
 *              sergeant), a company, a battalion, a brigade, a division, then a whole theatre.
 *              The same operation reads differently from each
 *   doctrine   how armies fight follows what the world has invented and what its wars taught:
 *              close order and the bayonet; artillery and trench lines once steel and chemistry
 *              come; tanks and aircraft with the engine; infiltration and fire-and-movement after
 *              a great war's slaughter; precision and drones with the microchip. An outdated
 *              choice against a modern enemy costs lives
 *   operation  in war, once a year: a plan, then contact (something goes wrong), then the result,
 *              which moves the front (world/War.js), costs your crew (publicsafety/Crew.js) and
 *              is remembered on your record
 *
 * Its own random stream.
 *
 * svc.command = { ops: [{ year, war, echelon, doctrine, result }], doctrineSeen: [id] }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { techKnown, namedWars } from '../industry/IndustryEngine.js';
import { serviceWar, warContribution } from '../world/War.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 5683) ^ (state.character.age * 919 + 0x7c3)) >>> 0);

/** What you command at your rank (grade is 0-based: E-1/OR-1 = 0, O-1/OF-1 = 0). */
export function echelonOf(svc) {
  if (!svc) return null;
  const g = svc.grade ?? 0;
  if (svc.track === 'officer') return g >= 8 ? 'theatre' : g >= 7 ? 'division' : g >= 5 ? 'brigade' : g >= 4 ? 'battalion' : g >= 2 ? 'company' : 'platoon';
  if (svc.track === 'warrant') return 'specialist';
  return g >= 5 ? 'platoonSergeant' : g >= 3 ? 'section' : 'rifleman';
}
const ECHELON = {
  rifleman: { name: 'yourself and the men beside you', size: 'a few', scale: 0.3 },
  section: { name: 'a section of eight to ten', size: 'ten', scale: 0.5 },
  platoonSergeant: { name: 'a platoon, as its sergeant', size: 'thirty', scale: 0.7 },
  specialist: { name: 'your specialist team', size: 'a dozen', scale: 0.6 },
  platoon: { name: 'a platoon of thirty', size: 'thirty', scale: 0.8 },
  company: { name: 'a company of a hundred and fifty', size: 'a hundred and fifty', scale: 1 },
  battalion: { name: 'a battalion of six hundred', size: 'six hundred', scale: 1.3 },
  brigade: { name: 'a brigade of several thousand', size: 'several thousand', scale: 1.7 },
  division: { name: 'a division of fifteen thousand', size: 'fifteen thousand', scale: 2.2 },
  theatre: { name: 'the whole theatre', size: 'hundreds of thousands', scale: 3 },
};

/** The doctrines of the day: what the world has invented and what its wars have taught. */
export const DOCTRINES = {
  line: { name: 'Close order and the bayonet', icon: '🗡️', ready: () => true, age: 0 },
  firepower: { name: 'Artillery and trench lines', icon: '💥', ready: (s) => techKnown(s, 'steel') && techKnown(s, 'chemistry'), age: 1 },
  infiltration: { name: 'Infiltration and fire-and-movement', icon: '🐍', ready: (s) => techKnown(s, 'steel') && Object.values(namedWars(s)).some((w) => w.until != null && w.until <= yearNow(s)), age: 2 },
  armour: { name: 'Tanks and aircraft together', icon: '🛩️', ready: (s) => techKnown(s, 'automobile') && techKnown(s, 'aviation'), age: 3 },
  precision: { name: 'Precision strikes and drones', icon: '🛰️', ready: (s) => techKnown(s, 'semis') && techKnown(s, 'personalComputer'), age: 4 },
};
/** The doctrines your army knows now, newest last. */
export const doctrinesNow = (state) => Object.keys(DOCTRINES).filter((id) => DOCTRINES[id].ready(state));
const newest = (state) => doctrinesNow(state).reduce((best, id) => (DOCTRINES[id].age > DOCTRINES[best].age ? id : best), 'line');

const PLAN = {
  line: { label: '🗡️ Advance in close order and take it with the bayonet', text: 'The lines went forward shoulder to shoulder.' },
  firepower: { label: '💥 A long barrage first, then walk across behind it', text: 'The guns fired for days before the advance.' },
  infiltration: { label: '🐍 Small groups by the weak points, bypass the strongholds', text: 'Your men went forward in small groups, finding the gaps.' },
  armour: { label: '🛩️ Tanks forward with aircraft overhead, infantry following', text: 'The tanks went in with aircraft overhead.' },
  precision: { label: '🛰️ Strike from the air first, drones watching, then move in', text: 'The drones found the targets and the strikes came in before you moved.' },
};
const CONTACT = [
  { id: 'flank', text: 'Fire from a flank no one had seen. The attack is stalling.', options: [['push', '⚡ Push on regardless'], ['reroute', '🔀 Shift the attack to the other flank'], ['dig', '⛏️ Dig in and hold what you have']] },
  { id: 'counter', text: 'A counter-attack is coming in at dusk, stronger than expected.', options: [['hold', '🛡️ Stand and hold'], ['withdraw', '↩️ Pull back to the start line'], ['counter', '⚔️ Meet it with your reserve']] },
  { id: 'supplies', text: 'Ammunition and water are running out; the supply line is cut.', options: [['raid', '🏃 Take what you need from the enemy'], ['wait', '⏳ Hold on and wait for resupply'], ['withdraw', '↩️ Fall back while you can']] },
];

export const DoctrineModule = {
  id: 'doctrine',
  order: 30.9,
  onAgeUp(ctx) {
    const { state } = ctx;
    const svc = state.military?.service;
    if (!svc || state.prompts.some((p) => p.type.startsWith('doctrine.'))) return;
    const war = serviceWar(state, svc);
    const cmd = (svc.command ??= { ops: [], doctrineSeen: [] });
    // New doctrine reaches the army.
    const known = doctrinesNow(state);
    const fresh = known.filter((id) => !cmd.doctrineSeen.includes(id));
    if (fresh.length && cmd.doctrineSeen.length) ctx.log(`The army is teaching a new way of fighting: ${DOCTRINES[fresh.at(-1)].name.toLowerCase()}. ${fresh.at(-1) === 'infiltration' ? 'The last war\'s slaughter taught it.' : 'The new weapons demand it.'}`, DOCTRINES[fresh.at(-1)].icon, 'info');
    cmd.doctrineSeen = known;
    if (!war || !svc.deployedThisYear) return;
    // Majors and above fight their battalion's battle in career/Command.js.
    if (svc.track === 'officer' && (svc.grade ?? 0) >= 3) return;
    const rng = rngOf(state);
    if (!rng.chance(0.6)) return;
    const ech = echelonOf(svc);
    const E = ECHELON[ech];
    ctx.prompt({ type: 'doctrine.plan', icon: '🗺️', title: ech === 'theatre' ? 'The Offensive' : ech === 'rifleman' ? 'The Attack' : 'Your Orders', text: `${ech === 'rifleman' ? `The attack goes in at dawn. You go with ${E.name}.` : `You command ${E.name}. Your objective: ${['a ridge held by the enemy', 'a river crossing', 'a town astride the road', 'a line of fortified villages'][rng.int(0, 3)]}.`} ${war.name ? `It is ${war.name}.` : ''} How will you do it?`, options: known.map((id) => ({ id, label: PLAN[id].label, ...(id === newest(state) ? { hint: 'The latest doctrine' } : DOCTRINES[id].age < DOCTRINES[newest(state)].age - 1 ? { hint: 'An older way of fighting' } : {}) })), data: { ech } });
  },
  resolvers: {
    plan(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const c = rng.pick(CONTACT);
      ctx.log(PLAN[optionId]?.text ?? 'You went in.', DOCTRINES[optionId]?.icon ?? '⚔️', 'info');
      ctx.prompt({ type: 'doctrine.contact', icon: '💥', title: 'Contact', text: c.text, options: c.options.map(([id, label]) => ({ id, label })), data: { ech: data.ech, doctrine: optionId, contact: c.id } });
    },
    contact(ctx, data, optionId) {
      const { state } = ctx;
      const svc = state.military?.service;
      if (!svc) return;
      const rng = rngOf(state);
      const war = serviceWar(state, svc);
      const E = ECHELON[data.ech] ?? ECHELON.company;
      // Outdated doctrine against a modern enemy costs; skill and good judgement in contact help.
      const lag = DOCTRINES[newest(state)].age - (DOCTRINES[data.doctrine]?.age ?? 0);
      const judgement = { push: data.contact === 'counter' ? -0.1 : 0.05, reroute: 0.1, dig: 0, hold: 0.05, withdraw: -0.05, counter: 0.08, raid: 0.05, wait: -0.05 }[optionId] ?? 0;
      const p = clamp(0.5 + ((svc.eval ?? 60) - 60) / 200 - lag * 0.12 + judgement + (war?.front ?? 0) / 400, 0.1, 0.9);
      const success = rng.chance(p);
      const losses = clamp(0.05 + lag * 0.08 + (optionId === 'push' ? 0.08 : 0) - (success ? 0.03 : 0), 0.02, 0.5);
      // The front moves with what you won or lost, more the more you command.
      for (let i = 0; i < Math.max(1, Math.round(E.scale)); i++) warContribution(state, svc, success);
      svc.eval = clamp((svc.eval ?? 60) + (success ? 6 : -5) * Math.min(1.5, E.scale), 0, 100);
      ctx.stat('stress', 8);
      ctx.emit('health:trauma', { amount: Math.round(6 + losses * 20), source: 'combat' });
      // Your own crew pays for it.
      const crew = (state.crew?.members ?? []).filter((m) => m.alive && !m.left);
      if (crew.length && rng.chance(losses * 1.5)) {
        const m = rng.pick(crew);
        m.alive = false; m.left = yearNow(state);
        state.crew.wall = [...(state.crew.wall ?? []).slice(-11), { name: `${m.firstName} ${m.lastName}`, year: yearNow(state), how: 'killed in action' }];
        ctx.stat('happiness', -6);
        ctx.log(`${m.firstName} ${m.lastName} was killed in the attack.`, '🕯️', 'bad');
      }
      const pct = Math.round(losses * 100);
      (svc.command ??= { ops: [], doctrineSeen: [] }).ops = [...(svc.command.ops ?? []).slice(-9), { year: yearNow(state), war: war?.name ?? null, echelon: data.ech, doctrine: data.doctrine, result: success ? 'taken' : 'failed' }];
      ctx.log(success
        ? `The objective was taken. ${data.ech === 'rifleman' ? 'You came through.' : `You lost about ${pct}% of ${E.size}; your report went up the chain with your name on it.`}`
        : `The attack failed. ${data.ech === 'rifleman' ? 'You made it back to the start line.' : `About ${pct}% of ${E.size} were lost.`}${lag >= 2 ? ' The old way of fighting cost dearly against modern weapons.' : ''}`, success ? '🏴' : '💀', success ? 'milestone' : 'bad');
    },
  },
};
