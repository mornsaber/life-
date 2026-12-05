/**
 * The other side of the badge: being policed, by the law and the habits of the day.
 *
 *   Stopped     young men are stopped most, and Black and brown young men far more than others:
 *               Britain's "sus" law (the Vagrancy Act of 1824, used to stop and search on suspicion
 *               until it was repealed in 1981; then stop and search under PACE from 1984);
 *               America's Terry stops (1968), and New York's stop-and-frisk at its height (2002–2013).
 *   Jim Crow    in the segregated South before the Civil Rights Act, a Black person's every road
 *               and sidewalk was policed: step off the kerb, say "sir", or worse.
 *   Raids       in a colony, joining the independence movement brings the police to the door at night.
 *   Complaint   after a bad stop you can complain: to the station sergeant (nothing happens) before
 *               civilian review — New York's Civilian Complaint Review Board (1953, independent from
 *               1993), Britain's Police Complaints Board (1977), its Independent Police Complaints
 *               Commission (2004).
 *
 * Its own random stream (it doesn't shift the rest of the year). state.policed = { stops, complaints, raids }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonialHere } from '../world/Eras.js';
import { jimCrowHere } from '../world/History.js';
import { skinToneOf } from '../people/SkinTone.js';
import { serviceOfJob } from '../publicsafety/Uniformed.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 5) * 7919) ^ (state.character.age * 389 + 0x9011)) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';

/** How likely a stop is this year: by place and law of the day, age, sex and colour. */
export function stopOdds(state) {
  const y = yearNow(state);
  const age = state.character.age;
  if (age < 14 || age > 45 || state.legal?.incarceration || serviceOfJob(state.career?.job) === 'police') return 0;
  let base = 0;
  if (cc(state) === 'GB') base = y < 1981 && y >= 1824 ? 0.04 : y >= 1984 ? 0.03 : 0;
  else if (cc(state) === 'US') base = y >= 2002 && y <= 2013 ? 0.05 : y >= 1968 ? 0.025 : 0;
  if (!base) return 0;
  const tone = skinToneOf(state) ?? 2;
  const male = state.character.gender !== 'female';
  return base * (male ? 1 : 0.3) * (age <= 25 ? 1.6 : 1) * (tone >= 4 ? 4 : tone === 3 ? 2 : 1);
}
const lawOf = (state) => {
  const y = yearNow(state);
  if (cc(state) === 'GB') return y < 1981 ? 'on "sus", the old Vagrancy Act' : 'under the stop-and-search powers';
  return y >= 2002 && y <= 2013 ? 'in a stop-and-frisk' : 'in a street stop';
};
/** Where a complaint goes, by country and year. */
export function complaintsBody(state) {
  const y = yearNow(state);
  if (cc(state) === 'GB') return y >= 2018 ? 'the Independent Office for Police Conduct' : y >= 2004 ? 'the Independent Police Complaints Commission' : y >= 1985 ? 'the Police Complaints Authority' : y >= 1977 ? 'the Police Complaints Board' : null;
  if (cc(state) === 'US') return y >= 1993 ? 'the Civilian Complaint Review Board' : y >= 1953 ? 'the department\'s complaint review board' : null;
  return null;
}

export const PolicedModule = {
  id: 'policed',
  order: 60.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.prompts.some((p) => p.type?.startsWith('policed.'))) return;
    const rng = rngOf(state);
    const p = (state.policed ??= { stops: 0, complaints: 0, raids: 0 });
    // Jim Crow: the policing of everyday life.
    if (jimCrowHere(state) && state.character.age >= 12 && rng.chance(0.12)) {
      p.stops += 1;
      return void ctx.prompt({ type: 'policed.jimcrow', icon: '🚔', title: 'The Sheriff\'s Car', text: 'A sheriff\'s car slowed beside you on the road into town. "Where you going, boy?" There is no right answer, only a safe one.', options: [
        { id: 'sir', label: '🙇 "Yes, sir." Eyes down, and keep walking', hint: 'You get home' },
        { id: 'stand', label: '🧍 Look him in the eye and answer as a man', hint: 'Dignity, and real danger', tone: 'danger' },
      ], data: {} });
    }
    // A raid at night: the movement in a colony.
    const colony = colonialHere(state);
    const movement = state.era?.colonies?.[cc(state)]?.joined;
    if (colony && movement && rng.chance(0.15)) {
      p.raids += 1;
      ctx.stat('stress', 8);
      return void ctx.log(`The colonial police came at three in the morning, turned the house over for pamphlets, and took down the names of everyone at the last meeting.${p.raids > 1 ? ' Again.' : ''}`, '🚨', 'bad');
    }
    // A street stop.
    if (!rng.chance(stopOdds(state))) return;
    p.stops += 1;
    const body = complaintsBody(state);
    ctx.prompt({ type: 'policed.stop', icon: '👮', title: 'Stopped', text: `Two officers stopped you ${lawOf(state)}, hands on the wall, pockets out.${p.stops > 2 ? ` It's the ${p.stops > 3 ? 'umpteenth' : 'third'} time.` : ''} They found nothing.`, options: [
      { id: 'comply', label: '🤐 Say nothing, and go home', hint: 'It\'s over sooner' },
      ...(yearNow(state) >= 1970 ? [{ id: 'number', label: '🪪 Ask for their names and numbers', hint: 'Your right; they may not like it' }] : []),
      ...(body ? [{ id: 'complain', label: `📝 Complain to ${body}`, hint: 'Months of forms; sometimes something changes' }] : []),
      { id: 'argue', label: '🗣️ Tell them what you think of them', hint: 'Satisfying, and risky', tone: 'danger' },
    ], data: {} });
  },
  resolvers: {
    stop(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      ctx.stat('stress', 4);
      ctx.stat('happiness', -3);
      if (optionId === 'comply') return ctx.log('You said nothing and went home. You walk a different way now.', '🤐', 'info');
      if (optionId === 'number') return ctx.log('You asked for their names and numbers. One of them told you, slowly; the other just stared.', '🪪', 'info');
      if (optionId === 'complain') {
        state.policed.complaints += 1;
        const upheld = rng.chance(0.12);
        return ctx.log(upheld ? `Months later, a letter from ${complaintsBody(state)}: your complaint was upheld, and the officer was given "words of advice".` : `Months later, a letter from ${complaintsBody(state)}: "insufficient evidence to substantiate the allegation".`, '📝', upheld ? 'good' : 'info');
      }
      if (rng.chance(0.4)) {
        ctx.emit('legal:offense', { offenseId: 'disorderly', context: 'mouthing off during a stop', caught: true, evidence: 0.8 });
        return ctx.log('You told them what you thought of them. They arrested you for it.', '🚓', 'bad');
      }
      return ctx.log('You told them what you thought of them. They laughed, and drove off.', '🗣️', 'warn');
    },
    jimcrow(ctx, data, optionId) {
      const { state } = ctx;
      ctx.stat('stress', 6);
      if (optionId === 'sir') { ctx.stat('happiness', -4); return ctx.log('You said "yes, sir" and kept walking. You got home. You always do the arithmetic of getting home.', '🙇', 'info'); }
      if (rngOf(state).chance(0.4)) { ctx.stat('health', -12); return ctx.log('You answered him as a man. He got out of the car. You were beaten at the roadside and told to be gone by dark.', '🩸', 'bad'); }
      ctx.stat('happiness', 2);
      return ctx.log('You answered him as a man. He looked at you a long time, and drove on. Your hands shook all the way home.', '🧍', 'warn');
    },
  },
};
