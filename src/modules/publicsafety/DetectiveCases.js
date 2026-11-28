/**
 * Detective work as years, not moments: cases that stay open, go cold, and come back when the
 * science catches up; convictions that were wrong and surface decades later; and the syndicate
 * that grows where prohibition makes gangsters rich.
 *
 *   cases      a murder, a robbery, a fire set for the insurance: suspects (one of them guilty, or
 *              none), leads, and the evidence the science of the day can read
 *   forensics  fingerprints, blood groups, ballistics, the camera on the street, the telephone
 *              exchange's records, DNA, the phone in a pocket: each arrives when the world has
 *              invented what it needs, not on a date. A new one reopens cold cases
 *   pressure   pressing a suspect gets confessions, some of them false, more so where no one
 *              outside the force looks at complaints. A wrong man convicted stays a secret until
 *              the science that clears him arrives, and then it is yours, even in retirement
 *   syndicate  under prohibition, or where the town's crime runs high, an organised gang with a
 *              boss: its money reaches your colleagues; you can build a case against it for years
 *
 * One case decision a year. Its own random stream.
 *
 * state.investigations = { open: [case], cold: [case], solved, wrongful: [{ name, year, cleared }], syndicate, forensics: [id] }
 * case = { id, kind, victim, year, leads, evidence, suspects: [{ name, guilty }], charged }
 */
import { Random, clamp } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { techKnown } from '../industry/IndustryEngine.js';
import { isCop, isDetective } from './PoliceLife.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 9001) ^ (state.character.age * 733 + 0x1de)) >>> 0);
const law = (state, id) => statuteIn(state, id, cc(state));

/** The science of the day: each when the world has what it needs. */
export const FORENSICS = {
  fingerprints: { name: 'Fingerprints', icon: '🖐️', ready: (s) => law(s, 'professionalPolice') && techKnown(s, 'telegraph'), power: 0.25 },
  ballistics: { name: 'Ballistics', icon: '🔫', ready: (s) => techKnown(s, 'chemistry') && law(s, 'professionalPolice'), power: 0.15 },
  bloodGroups: { name: 'Blood groups', icon: '🩸', ready: (s) => techKnown(s, 'chemistry') && techKnown(s, 'antibiotics'), power: 0.15 },
  phoneRecords: { name: 'Telephone records', icon: '☎️', ready: (s) => techKnown(s, 'telephone') && law(s, 'emergencyNumber'), power: 0.15 },
  cctv: { name: 'Street cameras', icon: '📹', ready: (s) => techKnown(s, 'tv') && techKnown(s, 'personalComputer'), power: 0.2 },
  dna: { name: 'DNA profiling', icon: '🧬', ready: (s) => techKnown(s, 'personalComputer') && techKnown(s, 'semis') && techKnown(s, 'antibiotics'), power: 0.45, clears: true },
  phones: { name: 'Mobile phone data', icon: '📱', ready: (s) => techKnown(s, 'internet'), power: 0.3 },
};
const KINDS = {
  murder: { name: 'murder', icon: '🔪', weight: 1 },
  robbery: { name: 'armed robbery', icon: '💰', weight: 2 },
  arson: { name: 'fire set for the insurance', icon: '🔥', weight: 0.7 },
  fraud: { name: 'fraud', icon: '🧾', weight: 1.2 },
};

const inv = (state) => (state.investigations ??= { open: [], cold: [], solved: 0, wrongful: [], forensics: [] });
/** The science you can use now. */
export const forensicsNow = (state) => Object.keys(FORENSICS).filter((id) => FORENSICS[id].ready(state));
const evidencePower = (state) => forensicsNow(state).reduce((s, id) => s + FORENSICS[id].power, 0);

function newCase(state, rng) {
  const y = yearNow(state);
  const kinds = Object.entries(KINDS);
  let x = rng.next() * kinds.reduce((s, [, k]) => s + k.weight, 0);
  const [kind] = kinds.find(([, k]) => (x -= k.weight) <= 0) ?? kinds[0];
  const v = randomName(rng, rng.pick(['male', 'female']));
  const n = rng.int(2, 3);
  const guilty = rng.chance(0.85) ? rng.int(0, n - 1) : -1; // sometimes it's none of them
  const suspects = Array.from({ length: n }, (_, i) => { const s = randomName(rng, rng.chance(0.8) ? 'male' : 'female'); return { name: `${s.firstName} ${s.lastName}`, guilty: i === guilty }; });
  return { id: `case${y}${rng.int(100, 999)}`, kind, victim: `${v.firstName} ${v.lastName}`, year: y, leads: 0, evidence: 0, suspects };
}

/** Are you the one investigating? */
const detectiveNow = (state) => isCop(state.career?.job) && (isDetective(state.career.job) || Boolean(state.police?.bureau));

export const DetectiveCasesModule = {
  id: 'detectiveCases',
  order: 31.45,
  onAgeUp(ctx) {
    const { state } = ctx;
    const i = inv(state);
    const rng = rngOf(state);
    const y = yearNow(state);
    // The science moves on: a new method reopens cold cases (even after you've left).
    const now = forensicsNow(state);
    const fresh = now.filter((id) => !i.forensics.includes(id));
    i.forensics = now;
    const first = i.year == null; // the year the book opens: what is known already is not news
    i.year = y;
    if (fresh.length && !first) {
      const f = FORENSICS[fresh[0]];
      // A wrong man convicted on your evidence, cleared by the new science.
      const wrong = f.clears && i.wrongful.find((w) => !w.cleared);
      if (wrong) {
        wrong.cleared = y;
        ctx.stat('stress', 10); ctx.stat('happiness', -8);
        ctx.emit('news:story', { tier: 'national', headline: `${f.name} clears ${wrong.name} after ${y - wrong.year} years in prison`, weight: 8, icon: '⚖️' });
        ctx.log(`${f.name} has cleared ${wrong.name}, the man you put away for a ${wrong.kind} in ${wrong.year}. ${y - wrong.year} years of his life. ${law(state, 'policeOversight') ? 'The complaints body wants to talk to you about how he came to confess.' : 'The papers want to know how he came to confess.'}`, '⚖️', 'bad');
        if (detectiveNow(state) && state.career.job) state.career.job.performance = clamp((state.career.job.performance ?? 60) - 15, 0, 100);
      }
      if (detectiveNow(state) && i.cold.length && !state.prompts.some((p) => p.type.startsWith('detectiveCases.'))) {
        const c = i.cold[0];
        return void ctx.prompt({ type: 'detectiveCases.coldCase', icon: f.icon, title: 'The Cold Case Review', text: `${f.name} has come to the force. The ${KINDS[c.kind].name} of ${c.victim} in ${c.year} went cold; the exhibits are still in a box in the basement.`, options: [
          { id: 'reopen', label: `${f.icon} Send the old exhibits for testing`, hint: 'It may finally name someone' },
          { id: 'leave', label: '🗂️ Leave it; the living cases come first' },
        ], data: { id: c.id, forensic: fresh[0] } });
      }
    }
    if (!detectiveNow(state)) return;
    // A syndicate, where prohibition or high crime makes organised crime pay.
    const crime = state.safety?.crime ?? 1;
    if (!i.syndicate && (law(state, 'prohibition') || crime > 1.4) && rng.chance(0.25)) {
      const b = randomName(rng, 'male');
      i.syndicate = { boss: `${b.firstName} ${b.lastName}`, since: y, evidence: 0, reach: rng.int(1, 3) };
      ctx.log(`A name keeps coming up in your cases: ${b.firstName} ${b.lastName}. Bootlegging, protection, the bookmakers: half the crime in the city pays him, and some of your colleagues do too.`, '🕴️', 'warn');
    }
    // New cases with the crime of the day.
    if (i.open.length < 4 && rng.chance(clamp(0.5 * crime, 0.2, 0.9))) i.open.push(newCase(state, rng));
    // Open cases go cold after three years.
    for (const c of [...i.open]) if (y - c.year >= 3 && !c.charged) { i.open = i.open.filter((x) => x !== c); i.cold = [...i.cold.slice(-7), c]; }
    if (state.prompts.some((p) => p.type.startsWith('detectiveCases.'))) return;
    // The syndicate: build the case, or take the money.
    if (i.syndicate && rng.chance(0.3)) {
      const s = i.syndicate;
      return void ctx.prompt({ type: 'detectiveCases.syndicate', icon: '🕴️', title: s.evidence >= 3 ? 'The Raid' : `${s.boss}`, text: s.evidence >= 3 ? `You have enough on ${s.boss} for warrants: the ledgers, two witnesses, a bookkeeper who will talk. If anyone tips him off, it's over.` : `${s.boss}'s man stops you outside the station. An envelope every month, and ${s.boss} would take it as a kindness if your cases went elsewhere.`, options: s.evidence >= 3 ? [
        { id: 'raid', label: '🚨 Go in at dawn, telling no one until the last minute' },
        { id: 'wait', label: '⏳ Wait for more' },
      ] : [
        { id: 'build', label: '📒 Refuse, and keep building the case', hint: 'He will know' },
        { id: 'take', label: '💰 Take the envelope', hint: 'Half the station does' },
      ], data: {} });
    }
    // One decision on an open case.
    const c = i.open.find((x) => !x.charged);
    if (!c) return;
    const power = evidencePower(state);
    const known = forensicsNow(state).map((id) => FORENSICS[id].name.toLowerCase());
    ctx.prompt({ type: 'detectiveCases.case', icon: KINDS[c.kind].icon, title: `The ${KINDS[c.kind].name} of ${c.victim}`, text: `${c.year === y ? 'A new case: the' : `Still open since ${c.year}: the`} ${KINDS[c.kind].name} of ${c.victim}. Suspects: ${c.suspects.map((s) => s.name).join(', ')}. ${c.leads ? `${c.leads} solid lead${c.leads > 1 ? 's' : ''}. ` : ''}${known.length ? `You have ${known.join(', ')} to work with.` : 'There is no science to help you: only witnesses and what they say.'}`, options: [
      { id: 'canvass', label: '🚪 Knock on every door again', hint: 'Slow, honest' },
      ...(power > 0 ? [{ id: 'science', label: '🔬 Put the evidence to the laboratory', hint: `${known[0] ?? 'the lab'} and the rest` }] : []),
      { id: 'press', label: `😠 Bring in ${c.suspects[0].name} and press hard`, hint: law(state, 'policeOversight') ? 'Tapes run in the interview room now' : 'No one is watching the interview room' },
      ...(c.leads + c.evidence >= 2 ? [{ id: 'charge', label: '⚖️ Charge your best suspect', hint: 'Go to court' }] : []),
    ], data: { id: c.id } });
  },
  resolvers: {
    case(ctx, data, optionId) {
      const { state } = ctx;
      const i = inv(state);
      const c = i.open.find((x) => x.id === data.id);
      const rng = rngOf(state);
      const job = state.career?.job;
      if (!c) return;
      const guilty = c.suspects.find((s) => s.guilty);
      if (optionId === 'canvass') { ctx.stat('stress', 3); if (rng.chance(0.5)) { c.leads += 1; return ctx.log(`Weeks of doors. A neighbour remembered something about the night ${c.victim} died.`, '🚪', 'info'); } return ctx.log('Weeks of doors, and nothing.', '🚪', 'info'); }
      if (optionId === 'science') { if (rng.chance(clamp(evidencePower(state), 0.15, 0.85))) { c.evidence += guilty ? 2 : 0; return ctx.log(guilty ? `The laboratory came back: it points at ${guilty.name}.` : 'The laboratory came back: none of your suspects. Someone else did this.', '🔬', guilty ? 'good' : 'warn'); } return ctx.log('The laboratory found nothing it could use.', '🔬', 'info'); }
      if (optionId === 'press') {
        const s = c.suspects[0];
        const tapes = law(state, 'policeOversight');
        ctx.stat('stress', 4);
        // A confession, true or false; false ones more often where nobody watches.
        if (rng.chance(s.guilty ? 0.5 : tapes ? 0.08 : 0.25)) { c.leads += 2; c.confessed = s.name; return ctx.log(`After a long night, ${s.name} confessed.`, '😠', 'info'); }
        if (tapes && rng.chance(0.2)) { if (job) job.performance = clamp((job.performance ?? 60) - 8, 0, 100); return ctx.log(`${s.name}'s solicitor complained about the interview, and the tape backed them up.`, '📼', 'warn'); }
        return ctx.log(`${s.name} gave you nothing but a lawyer's name.`, '😠', 'info');
      }
      // Charge: the best suspect is the confessor, or the one the evidence points at.
      const accused = c.suspects.find((x) => x.name === c.confessed) ?? (c.evidence ? guilty : null) ?? rng.pick(c.suspects);
      c.charged = true;
      i.open = i.open.filter((x) => x !== c);
      const strength = c.leads + c.evidence;
      if (!rng.chance(clamp(0.3 + strength * 0.12, 0.3, 0.9))) { if (job) job.performance = clamp((job.performance ?? 60) - 4, 0, 100); return ctx.log(`${accused.name} was acquitted. The jury didn't believe it.`, '⚖️', 'warn'); }
      i.solved += 1;
      if (job) job.performance = clamp((job.performance ?? 60) + 7, 0, 100);
      if (!accused.guilty) i.wrongful = [...i.wrongful.slice(-5), { name: accused.name, year: yearNow(state), kind: KINDS[c.kind].name, cleared: null }];
      ctx.log(`${accused.name} was convicted of the ${KINDS[c.kind].name} of ${c.victim}. Case closed.`, '⚖️', 'good');
    },
    coldCase(ctx, data, optionId) {
      const { state } = ctx;
      const i = inv(state);
      const c = i.cold.find((x) => x.id === data.id);
      const rng = rngOf(state);
      if (!c || optionId === 'leave') return ctx.log('The box went back on the shelf.', '🗂️', 'info');
      i.cold = i.cold.filter((x) => x !== c);
      const guilty = c.suspects.find((s) => s.guilty);
      if (guilty && rng.chance(FORENSICS[data.forensic].power + 0.3)) {
        i.solved += 1;
        if (state.career?.job) state.career.job.performance = clamp((state.career.job.performance ?? 60) + 10, 0, 100);
        ctx.emit('news:story', { tier: 'local', headline: `Cold case solved: ${guilty.name} charged with the ${KINDS[c.kind].name} of ${c.victim}`, weight: 6, icon: '🧊' });
        return ctx.log(`${FORENSICS[data.forensic].name} named ${guilty.name}, ${yearNow(state) - c.year} years on. You told ${c.victim}'s family yourself.`, '🧊', 'milestone');
      }
      ctx.log(`The tests found nothing that pointed anywhere. ${c.victim}'s case stays open in name only.`, '🧊', 'info');
    },
    syndicate(ctx, data, optionId) {
      const { state } = ctx;
      const i = inv(state);
      const s = i.syndicate;
      const rng = rngOf(state);
      const job = state.career?.job;
      if (!s) return;
      if (optionId === 'take') { ctx.earn(Math.round((job?.salary ?? 1000) * 0.15), 'An envelope', { retained: true }); ctx.emit('legal:offense', { offenseId: 'briberyOfficer', context: `taking ${s.boss}'s money`, discovery: law(state, 'policeOversight') ? 0.2 : 0.08, evidence: 0.5 }); return ctx.log(`You took ${s.boss}'s envelope. Now he owns a piece of you.`, '💰', 'warn'); }
      if (optionId === 'build') { s.evidence += 1; ctx.stat('stress', 5); return ctx.log(`You turned the envelope down and went back to the ledgers. ${s.boss} will know by tonight.`, '📒', 'info'); }
      if (optionId === 'wait') return ctx.log('You waited for more. Every week you wait is a week for a leak.', '⏳', 'info');
      // The raid: tipped off by someone on the take, or the end of him.
      const bent = (state.crew?.members ?? []).some((m) => m.alive && !m.left && m.temper === 'bent');
      if (rng.chance(bent ? 0.45 : 0.2)) { s.evidence = 1; return ctx.log(`Somebody tipped ${s.boss} off. The warehouse was empty when you went in; the bookkeeper was found in the river a week later.`, '🚨', 'bad'); }
      delete i.syndicate;
      i.solved += 1;
      if (job) job.performance = clamp((job.performance ?? 60) + 15, 0, 100);
      ctx.emit('news:story', { tier: 'national', headline: `Dawn raids: ${s.boss} arrested, his empire broken`, weight: 8, icon: '🚨' });
      ctx.log(`You went in at dawn. ${s.boss} was arrested in his dressing gown; the ledgers did the rest. The papers have your name.`, '🚨', 'milestone');
    },
  },
};
