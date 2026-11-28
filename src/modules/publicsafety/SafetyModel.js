/**
 * Crime, fire and emergencies, made by the world rather than a table: how much of each your town
 * has this year, from what it lives by and the laws in force.
 *
 *   crime     closures and a slump put men on the street; prohibition makes gangs rich; a paid
 *             police, welfare and a well-funded force bring it down; bigger cities have more
 *   fire      timber and candles in a poor country, mills, chemical works and timber yards; a
 *             building code cuts it, electric light (no more candles and gas jets) cuts it again
 *   calls     the work of ambulances and rescue: dangerous trades, the motor car on the roads,
 *             an ageing people, an epidemic
 *
 * Each is an index around 1 (0.3 … 2.5). Police, fire and ambulance lives scale their calls,
 * fires and risks by them; a great fire or a riot in your country (decided with the other laws in
 * IndustryPolicy.js) reaches you here: in the papers, and at work if you wear the uniform.
 *
 * state.safety = { year, crime, fire, calls, history: [[y, crime, fire, calls]], greatFires, riots }
 */
import { clamp, Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { crisisHere, growthHere, techKnown, industryShare, emergent } from '../industry/IndustryEngine.js';
import { townTrade } from '../industry/Sync.js';
import { cityPopulation } from '../org/Staffing.js';
import { demographyAt } from '../world/HistoricalData.js';
import { serviceOfJob } from './Uniformed.js';
import { COUNTRIES } from '../world/Countries.js';

const cc = (state) => state.character?.countryId ?? 'US';
const income = (state) => (demographyAt(cc(state), yearNow(state))?.gdp ?? 2000) / 52591;
const law = (state, id) => statuteIn(state, id, cc(state));
const FIREY = { textiles: 0.35, chemicals: 0.4, timber: 0.35, oilGas: 0.3, coal: 0.15, ironSteel: 0.2, shipbuilding: 0.15 };
const HAZARD = { coal: 0.35, metalMining: 0.3, ironSteel: 0.2, shipbuilding: 0.2, fishing: 0.25, timber: 0.2, construction: 0.15, oilGas: 0.2, chemicals: 0.2, railways: 0.15 };

/** How big the place is, as a factor (a village 0.5, a great city 1.3). */
function sizeFactor(state) {
  const pop = cityPopulation(state.character?.regionId);
  return clamp(Math.log10(Math.max(2000, pop)) / 5.2, 0.5, 1.35);
}

/** Crime here this year (≈1 normal). */
export function crimeIndex(state) {
  const t = townTrade(state);
  const crisis = crisisHere(state);
  let x = 0.85;
  x += Math.max(0, -(t?.jobs ?? 0)) * 0.6;
  x += crisis ? 0.25 : Math.max(0, -growthHere(state)) * 3;
  if (law(state, 'prohibition')) x += 0.3;
  if (law(state, 'professionalPolice')) x -= 0.15;
  if (law(state, 'nationalInsurance')) x -= 0.08;
  x *= 1.15 - 0.15 * clamp(state.serviceBudget?.police ?? 1, 0.5, 1.5);
  return Math.round(clamp(x * sizeFactor(state), 0.3, 2.5) * 100) / 100;
}

/** Fires here this year (≈1 normal). */
export function fireIndex(state) {
  const rich = clamp(income(state) * 4, 0, 1);
  let x = 1.25 - 0.55 * rich;
  const t = townTrade(state);
  x += FIREY[t?.id] ?? 0;
  if (law(state, 'buildingCode')) x *= 0.7;
  if (techKnown(state, 'electricLight')) x -= 0.12;
  x *= 1.1 - 0.1 * clamp(state.serviceBudget?.fire ?? 1, 0.5, 1.5);
  return Math.round(clamp(x * sizeFactor(state), 0.3, 2.5) * 100) / 100;
}

/** Emergency calls here this year (≈1 normal). */
export function callsIndex(state) {
  let x = 0.6;
  const t = townTrade(state);
  x += HAZARD[t?.id] ?? 0;
  if (techKnown(state, 'automobile')) x += 0.2 + 0.1 * clamp(industryShare(state, 'automobile') * 20, 0, 1);
  const life = demographyAt(cc(state), yearNow(state))?.life ?? 50;
  x += clamp((life - 50) / 60, 0, 0.4);
  if (state.world?.pandemic?.active) x += 0.35;
  if (law(state, 'emergencyNumber')) x += 0.15; // people call when they can
  return Math.round(clamp(x * sizeFactor(state), 0.3, 2.5) * 100) / 100;
}

/** The town's year, for the screens: { crime, fire, calls } and how they compare with ten years ago. */
export function safetyNow(state) {
  const s = state.safety;
  if (!s) return null;
  const old = s.history.find(([y]) => y <= s.year - 10) ?? s.history[0];
  return { crime: s.crime, fire: s.fire, calls: s.calls, was: old ? { crime: old[1], fire: old[2], calls: old[3] } : null };
}

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 7297) ^ (state.character.age * 613 + 0x5af)) >>> 0);
const FIRE_TEXT = [
  'A fire that started in a bakery took the old town: a thousand houses of timber and pitch, whole streets in a night.',
  'A great fire swept the warehouse district and the lodging houses beside it. The death toll is still being counted.',
  'Fire broke out in a mill and leapt from roof to roof across the poor quarter. The brigades could only watch.',
];
const RIOT_TEXT = {
  hunger: 'Hungry crowds broke shop windows and fought the constables in the market square.',
  strike: 'Striking workers, with no lawful union to speak for them, fought the police at the works gates.',
};

export const SafetyModule = {
  id: 'safety',
  order: 1.1,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character?.alive || !state.industry) return;
    const y = yearNow(state);
    const s = (state.safety ??= { year: y, crime: 1, fire: 1, calls: 1, history: [] });
    s.year = y;
    s.crime = crimeIndex(state);
    s.fire = fireIndex(state);
    s.calls = callsIndex(state);
    s.history = [...s.history.slice(-29), [y, s.crime, s.fire, s.calls]];
    // A great fire or a riot in your country this year.
    const here = (state.industry.yearEvents ?? []).filter((e) => e.cc === cc(state));
    const rng = rngOf(state);
    const service = serviceOfJob(state.career?.job);
    const country = COUNTRIES[cc(state)]?.name ?? 'the country';
    for (const e of here) {
      if (e.kind === 'greatFire') {
        s.greatFires = [...(s.greatFires ?? []).slice(-4), y];
        const text = rng.pick(FIRE_TEXT);
        ctx.emit('news:story', { tier: 'national', headline: `Great fire: ${text.split(':')[0].replace(/^A /, 'a ')}`, weight: 8, icon: '🔥' });
        if (service === 'fire') ctx.prompt({ type: 'safety.greatFire', icon: '🔥', title: 'The Great Fire', text: `${text} Every engine in ${country} that can get here is coming. You're at the front of it.`, options: [
          { id: 'line', label: '🚒 Hold the line at the firebreak', hint: 'Save the rest of the city' },
          { id: 'search', label: '🧗 Go house to house for the trapped', hint: 'The most dangerous work there is' },
          { id: 'blow', label: '💥 Blow up houses to make a firebreak', hint: 'Old and brutal; it works' },
        ], data: {} });
        else ctx.log(`${text} ${emergent(state) ? 'People are calling for building rules and a proper brigade.' : ''}`, '🔥', 'warn');
      }
      if (e.kind === 'riot') {
        s.riots = [...(s.riots ?? []).slice(-4), y];
        ctx.emit('news:story', { tier: 'national', headline: e.why === 'strike' ? 'Strikers fight the police at the works gates' : 'Bread riots in the towns', weight: 7, icon: '🪨' });
        if (service === 'police') ctx.prompt({ type: 'safety.riot', icon: '🪨', title: e.why === 'strike' ? 'Trouble at the Gates' : 'The Riot', text: `${RIOT_TEXT[e.why] ?? RIOT_TEXT.hunger} You're in the line with a truncheon and a helmet.`, options: [
          { id: 'hold', label: '🛡️ Hold the line', hint: 'Bricks and bottles' },
          { id: 'charge', label: '🏃 Charge with the others', hint: 'Clear the street, crack heads' },
          { id: 'talk', label: '🗣️ Talk to the ringleaders', hint: 'They know you from the beat' },
        ], data: { why: e.why } });
        else if (!state.prompts.some((p) => p.type === 'safety.riot')) ctx.log(RIOT_TEXT[e.why] ?? RIOT_TEXT.hunger, '🪨', 'warn');
      }
    }
  },
  resolvers: {
    greatFire(ctx, data, optionId) {
      const rng = rngOf(ctx.state);
      const job = ctx.state.career?.job;
      ctx.stat('stress', 10);
      ctx.emit('health:trauma', { amount: 8, source: 'the great fire' });
      if (optionId === 'search' && rng.chance(0.3)) { ctx.stat('health', -rng.int(10, 25)); return ctx.log('You went into the burning streets for the trapped. You brought a family out through the roof before the stairs went, and the smoke nearly finished you.', '🧗', 'warn'); }
      if (job) job.performance = clamp((job.performance ?? 60) + (optionId === 'line' ? 6 : 8), 0, 100);
      ctx.log({ line: 'You held the firebreak for two days on no sleep. The fire stopped at your street.', search: 'You went house to house through the smoke and brought the living out. Your name was in the papers.', blow: 'You laid powder in the houses at the edge of the fire and blew them down. The fire burned up to the gap and stopped.' }[optionId] ?? 'You fought the great fire with everyone else.', '🔥', 'milestone');
    },
    riot(ctx, data, optionId) {
      const rng = rngOf(ctx.state);
      const job = ctx.state.career?.job;
      ctx.stat('stress', 8);
      if (optionId === 'talk') {
        if (rng.chance(0.5)) { if (job) job.performance = clamp((job.performance ?? 60) + 6, 0, 100); return ctx.log('You knew the men at the front from your beat. You talked them down, and the crowd went home before anyone was killed.', '🗣️', 'good'); }
        ctx.stat('health', -rng.int(5, 15));
        return ctx.log('You tried to talk to them. A brick answered for them.', '🪨', 'warn');
      }
      if (optionId === 'charge') {
        ctx.emit('health:trauma', { amount: 6, source: 'the riot' });
        if (job) { job.performance = clamp((job.performance ?? 60) + 3, 0, 100); job.complaints = (job.complaints ?? 0) + 1; }
        return ctx.log('The line charged and the street cleared in minutes. Some of the men you hit were your neighbours; the papers called it a police riot.', '🏃', 'warn');
      }
      ctx.emit('health:trauma', { amount: 4, source: 'the riot' });
      ctx.log('You held the line all night under a hail of bricks. At dawn the crowd drifted home.', '🛡️', 'info');
    },
  },
};
