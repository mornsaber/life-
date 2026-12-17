/**
 * The years inside a posting (career/Assignments.js): the small moments of the work and, now and
 * then, a call that is yours to make. Postings with scenes of their own (SWAT, the dog unit, hazmat,
 * technical rescue, the air ambulance in career/Scenes.js; detective cases in DetectiveCases.js)
 * get only the moments here that those don't cover: the dog's retirement, the long service.
 *
 * Keyed by service family and posting id: { moments: [[text, icon, effects]], decision: { … } }.
 * Effects: perf (job performance), happy, health, stress (happiness down), money (a one-off sum).
 */
import { Random, clamp } from '../../core/Random.js';
import { getProfession } from './JobTrees.js';
import { assignmentsFor } from './Assignments.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x9057 + salt)) >>> 0);

const M = (text, icon, fx = {}) => [text, icon, fx];

/** Moments and decisions, by posting id (shared across services where the work is the same). */
const LIFE = {
  traffic: {
    moments: [
      M('You worked a crash on the ring road that took the fire brigade an hour to cut open. The driver lived.', '🚗', { perf: 3, stress: 2 }),
      M('A year of radar, breath tests and abandoned cars. Your clear-up figures were the best on the shift.', '📟', { perf: 4 }),
      M('You knocked on a mother\'s door at 3 a.m. to tell her about her son. You still remember the porch light.', '🚪', { stress: 5 }),
    ],
    decision: { title: 'The Councillor\'s Son', icon: '🍺', text: 'You stop a weaving car at midnight. The driver is the son of a city councillor, and he tells you so twice.', options: [
      { id: 'book', label: '📝 Breathalyse him like anyone else', fx: { perf: 4, stress: 2 }, log: 'Over the limit. The councillor called the chief; the chief backed you.' },
      { id: 'home', label: '🚕 Drive him home and say nothing', fx: { perf: -3, happy: -2 }, log: 'He got home safe. You didn\'t feel clean about it.', risk: { chance: 0.25, log: 'It came out: the paper ran it, and so did your file.', fx: { perf: -10 } } },
    ] },
  },
  special: {
    moments: [
      M('Months of surveillance on a group that never did anything. The file went into a cabinet with the others.', '🗂️', { stress: 1 }),
      M('You stood in the crowd behind a minister for a whole summer of rallies, watching hands, not faces.', '👀', { perf: 3 }),
      M('An informant you\'d run for two years stopped turning up. Nobody would say where he had gone.', '🕳️', { stress: 4 }),
    ],
    decision: { title: 'The Informant', icon: '🗣️', text: 'Your best informant inside the group wants out. He\'s scared, and he\'s asking for money to move his family.', options: [
      { id: 'pay', label: '💵 Get him the money and let him go', fx: { perf: -2, happy: 3 }, log: 'He moved away. The file on the group went quiet without him.' },
      { id: 'keep', label: '🔒 Persuade him to stay one more year', fx: { perf: 5, stress: 3 }, log: 'He stayed. What he brought you that year stopped a bombing.', risk: { chance: 0.3, log: 'They found him out. You heard about it from the morning briefing.', fx: { stress: 10, happy: -6 } } },
    ] },
  },
  training: {
    moments: [
      M('Your recruit class graduated. One of them shook your hand and said you were the reason they stuck it out.', '🎓', { happy: 4, perf: 2 }),
      M('You rewrote the course on report writing. Half the station still uses your template.', '📋', { perf: 3 }),
      M('You failed a recruit who couldn\'t keep calm. It was the right call; it didn\'t feel like it.', '✋', { stress: 2 }),
    ],
    decision: { title: 'The Weak Recruit', icon: '🎓', text: 'A recruit is a week from graduating and still freezes in the scenarios. The academy needs the numbers.', options: [
      { id: 'fail', label: '❌ Hold them back a class', fx: { perf: 2, stress: 1 }, log: 'They graduated the next class, steadier. They thanked you for it two years later.' },
      { id: 'pass', label: '✅ Pass them; the street will teach them', fx: { perf: -1 }, log: 'You signed the form.', risk: { chance: 0.25, log: 'They froze on a real call and someone got hurt. Your signature was on the form.', fx: { perf: -8, stress: 6 } } },
    ] },
  },
  investigation: {
    moments: [
      M('A warehouse fire you called arson in the first hour: the owner\'s debts and a timer in the ashes. He confessed.', '🔥', { perf: 5 }),
      M('You traced a run of bin fires to a boy of fourteen, and got him a place on a fire-setter programme instead of a record.', '🧒', { happy: 3 }),
      M('Weeks in a lab coat over burn patterns and the court\'s questions about them.', '🔬', { perf: 2 }),
    ],
    decision: { title: 'The Insurance Job', icon: '🧾', text: 'A restaurant burned in the night. The owner is broke, and well liked. The evidence is thin, but it points one way.', options: [
      { id: 'arson', label: '🔥 Rule it arson', fx: { perf: 4, stress: 2 }, log: 'The insurers refused the claim, and the prosecutors took the case.' },
      { id: 'undetermined', label: '❔ Call it undetermined', fx: { happy: 1 }, log: 'The claim paid. Maybe you were right to be careful.' },
    ] },
  },
  prevention: {
    moments: [
      M('A year of inspections: fire doors propped open, exits chained, extinguishers out of date. You wrote them all up.', '📋', { perf: 3 }),
      M('You gave the fire-safety talk at every primary school in town. A child wrote to say her family had made a plan.', '🏫', { happy: 4 }),
      M('A nightclub you had closed for overcrowding reopened under a new name. You closed it again.', '🚫', { perf: 2, stress: 2 }),
    ],
    decision: { title: 'The Envelope', icon: '✉️', text: 'A landlord whose building fails on every count slides an envelope across the desk. "For the widows and orphans fund."', options: [
      { id: 'refuse', label: '🚫 Refuse it and write the building up', fx: { perf: 4 }, log: 'You closed the top floors until the work was done.' },
      { id: 'take', label: '💵 Take it and give him time', fx: { money: 2000, perf: -2 }, log: 'You gave him six months.', risk: { chance: 0.3, log: 'The building burned before the six months were up. The envelope came out at the inquiry.', fx: { perf: -25, stress: 12 } } },
    ] },
  },
  tactical: {
    moments: [
      M('A year of 4 a.m. warrants in body armour, a trauma bag on your back, behind the shields.', '🛡️', { stress: 2, perf: 2 }),
      M('You put a tourniquet on an officer shot in a doorway. The surgeon said those minutes saved his leg.', '🩸', { perf: 5, stress: 4 }),
    ],
    decision: { title: 'Inside the Line', icon: '🩸', text: 'The suspect is down and bleeding in the hallway. The scene isn\'t cleared; the team leader says wait.', options: [
      { id: 'wait', label: '⏳ Wait for the all-clear', fx: { perf: 1 }, log: 'Two minutes. He lived anyway.' },
      { id: 'go', label: '🏃 Go to him now', fx: { perf: 3, stress: 3 }, log: 'You reached him under cover. It was the right call, and the team leader said so after.', risk: { chance: 0.15, log: 'A second man came out of the back room. You were hurt.', fx: { health: -20 } } },
    ] },
  },
  bortac: {
    moments: [
      M('A deployment abroad, training another country\'s border police. Three months of heat and bad coffee.', '✈️', { perf: 3, stress: 2 }),
      M('A stash house raid at dawn: forty people in two rooms, and the men who had held them.', '🏚️', { perf: 4, stress: 4 }),
    ],
    decision: { title: 'The Stash House', icon: '🏚️', text: 'Intelligence says the smugglers are moving the people tonight. The warrant isn\'t signed yet.', options: [
      { id: 'wait', label: '📝 Wait for the warrant', fx: { perf: 1 }, log: 'Signed at 2 a.m. You went in at 4. The house was empty.' },
      { id: 'exigent', label: '🚪 Go in now on exigent circumstances', fx: { perf: 4, stress: 3 }, log: 'You found them, alive. The lawyers argued about it for a year.', risk: { chance: 0.2, log: 'The judge threw the case out. The smugglers walked.', fx: { perf: -6 } } },
    ] },
  },
  borstar: {
    moments: [
      M('You found a man alive on the third day in the desert, hiding from the sun under a mesquite tree.', '🏜️', { happy: 5, perf: 4 }),
      M('A summer of recoveries. You learned to tell the families gently, in Spanish.', '🕯️', { stress: 6 }),
    ],
    decision: { title: 'The 911 Call', icon: '📞', text: 'A lost group calls from a mountain at dusk. The helicopter can\'t fly in the wind.', options: [
      { id: 'foot', label: '🧗 Go in on foot tonight', fx: { perf: 4, stress: 3 }, log: 'You reached them at 3 a.m. with water. All six walked out.', risk: { chance: 0.15, log: 'You fell on the scree in the dark.', fx: { health: -15 } } },
      { id: 'dawn', label: '🌅 Wait for first light', fx: { stress: 2 }, log: 'At dawn the helicopter found them. One had not made it through the night.' },
    ] },
  },
  horse: {
    moments: [
      M('Weeks in the saddle in country no truck could cross. You know every wash in your sector now.', '🐎', { perf: 3, health: 2 }),
      M('Your horse went lame on a patrol twenty miles out. You walked him home.', '🐴', { stress: 2 }),
    ],
  },
  gang: {
    moments: [
      M('You read every letter in and out of one tier for a year. One of them named a target; you moved him in time.', '✉️', { perf: 5 }),
      M('Your list of who belongs to whom became the one every prison in the state uses.', '🧢', { perf: 3 }),
    ],
    decision: { title: 'The Hit', icon: '🧢', text: 'An informant says a hit is ordered on the yard tomorrow. He won\'t say who carries the blade unless you move him to a better unit.', options: [
      { id: 'deal', label: '🤝 Move him and take the name', fx: { perf: 4 }, log: 'You searched the man at breakfast and found the shank.', risk: { chance: 0.2, log: 'The gang worked out who had talked.', fx: { stress: 6 } } },
      { id: 'lockdown', label: '🔒 Lock down the yard instead', fx: { perf: 1, stress: 2 }, log: 'Nobody was stabbed. Everyone was angry. The hit happened a month later.' },
    ] },
  },
  cert: {
    moments: [
      M('Cell extractions in full kit: the shield, the helmet, the man who has barricaded himself in with a mattress.', '🛡️', { stress: 3, perf: 2 }),
      M('A shakedown of a whole wing turned up phones, drugs and a homemade gun.', '🔦', { perf: 4 }),
    ],
    decision: { title: 'The Riot', icon: '🔥', text: 'A wing has taken a hostage, an officer you know. The governor wants to wait for negotiators.', options: [
      { id: 'wait', label: '⏳ Hold the line and wait', fx: { perf: 2, stress: 3 }, log: 'Twenty hours. They let him go for a promise about the food.' },
      { id: 'retake', label: '💥 Push to retake the wing now', fx: { perf: 3, stress: 5 }, log: 'You went in with the gas. He was out in ten minutes.', risk: { chance: 0.3, log: 'It went badly: men hurt on both sides, an inquiry after.', fx: { perf: -6, health: -10 } } },
    ] },
  },
  classification: {
    moments: [
      M('You kept two men who had sworn to kill each other on opposite sides of the prison for six years.', '🗂️', { perf: 3 }),
      M('A man you moved down to minimum security walked away from a work crew. It was in the papers.', '📰', { perf: -3, stress: 3 }),
    ],
  },
  reentry: {
    moments: [
      M('A man you helped find work and a flat came back to visit, two years out, with a photo of his daughter.', '🚪', { happy: 6 }),
      M('Half the men you prepared for release were back inside within three years. You kept going.', '🔁', { stress: 3 }),
    ],
  },
  aviation: {
    moments: [
      M('A winter of game counts from the air: elk on the snow like pepper on a tablecloth.', '🛩️', { happy: 3 }),
      M('You spotted a spotlight in a field at midnight and talked the ground team onto the poachers.', '🔦', { perf: 4 }),
    ],
    decision: { title: 'The Weather', icon: '🌫️', text: 'A hunter is lost in the mountains, and cloud is coming down. The search boss asks if you can still fly.', options: [
      { id: 'fly', label: '🛩️ Fly one more pass', fx: { perf: 4, stress: 3 }, log: 'You found his fire through a gap in the cloud.', risk: { chance: 0.12, log: 'The cloud closed in. You put down hard on a ridge and walked out with a broken wrist.', fx: { health: -20 } } },
      { id: 'ground', label: '🛬 Ground the aircraft', fx: { stress: 2 }, log: 'The ground teams found him at dawn, cold but alive.' },
    ] },
  },
  marine: {
    moments: [
      M('A summer of boat checks: life jackets, drunk skippers and undersized fish.', '🚤', { perf: 2 }),
      M('You pulled a boy out of the lake after his canoe tipped. His father couldn\'t stop shaking your hand.', '🛟', { perf: 4, happy: 4 }),
    ],
  },
};
// The wildlife and prison investigators share the fire investigator's key; their moments differ by service.
const BY_FAMILY = {
  border: {
    k9: { moments: [
      M('Your dog found a load of cocaine in a spare tyre that three agents had already searched.', '🐕', { perf: 4 }),
      M('At the checkpoint your dog sat down beside a lorry. Eleven people were inside the trailer, out of water.', '🚛', { perf: 4, stress: 3 }),
      M('You took the dog to a school. The children wanted to know if she had a badge too.', '🏫', { happy: 3 }),
    ] },
  },
  corrections: {
    investigation: { moments: [
      M('You traced a drone drop of phones and drugs back to an officer on nights.', '🔍', { perf: 5, stress: 2 }),
      M('A stabbing on the yard with forty witnesses and nobody who saw anything.', '🔪', { stress: 2 }),
    ] },
  },
  warden: {
    investigation: { moments: [
      M('Six months undercover buying bear gall bladders. The ring went down in three states at once.', '🐻', { perf: 6 }),
      M('A trophy elk on a wall, shot out of season on a ranch you could never get onto. You got onto it.', '🦌', { perf: 3 }),
    ] },
  },
};

const lifeFor = (fam, id) => BY_FAMILY[fam]?.[id] ?? LIFE[id];

function apply(ctx, fx = {}) {
  const job = ctx.state.career?.job;
  if (fx.perf && job) job.performance = clamp((job.performance ?? 60) + fx.perf, 0, 100);
  if (fx.happy) ctx.stat('happiness', fx.happy);
  if (fx.stress) ctx.stat('happiness', -fx.stress);
  if (fx.health) ctx.stat('health', fx.health);
  if (fx.money) ctx.earn(fx.money, 'An envelope', { wage: false });
}

/** The service family of the job (as in Assignments.js): read off the posting's own list. */
function familyOf(state) {
  const job = state.career?.job;
  const prof = job ? getProfession(job.professionId) : null;
  const id = prof?.template ?? prof?.id;
  return { police: 'police', transitPolice: 'police', airportPolice: 'police', universityPolice: 'police', sheriff: 'police', statePolice: 'police', fire: 'fire', airportFire: 'fire', stateFire: 'fire', ems: 'ems', borderPatrol: 'border', corrections: 'corrections', jail: 'corrections', gameWarden: 'warden' }[id] ?? null;
}

export const PostingLifeModule = {
  id: 'postingLife',
  order: 9.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    const a = job?.assignment;
    if (!a || state.character.age <= (a.since ?? state.character.age)) return;
    if (!assignmentsFor(state).some((o) => o.def.id === a.id)) return;
    const fam = familyOf(state);
    const rng = rngOf(state);
    const years = state.character.age - a.since;
    // A working dog retires after eight or nine years; most handlers keep theirs.
    if (a.id === 'k9' && years >= 8 && !a.dogRetired && rng.chance(0.5)) {
      a.dogRetired = true;
      ctx.stat('happiness', 4);
      return void ctx.log('Your dog retired after eight years on the job. She came home with you for good, grey in the muzzle, and slept by the door.', '🐕', 'milestone');
    }
    const life = lifeFor(fam, a.id);
    if (!life || !rng.chance(0.45)) return;
    if (life.decision && rng.chance(0.35) && (a.decided ?? -9) < state.character.age - 3) {
      a.decided = state.character.age;
      const d = life.decision;
      return void ctx.prompt({ type: 'postingLife.choice', icon: d.icon, title: d.title, text: d.text, data: { fam, id: a.id }, options: d.options.map((o) => ({ id: o.id, label: o.label, tone: o.tone })) });
    }
    const [text, icon, fx] = rng.pick(life.moments);
    apply(ctx, fx);
    ctx.log(text, icon);
  },
  resolvers: {
    choice(ctx, data, optionId) {
      const d = lifeFor(data?.fam, data?.id)?.decision;
      const o = d?.options.find((x) => x.id === optionId);
      if (!o) return;
      apply(ctx, o.fx);
      ctx.log(o.log, d.icon);
      const rng = rngOf(ctx.state, 31);
      if (o.risk && rng.chance(o.risk.chance)) {
        apply(ctx, o.risk.fx);
        ctx.log(o.risk.log, d.icon, 'bad');
      }
    },
  },
};
