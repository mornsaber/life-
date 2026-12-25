/**
 * Family gatherings: who comes, who isn't speaking, and the old relatives telling the history.
 *
 *   The scene      every reunion (FamilyFeuds.js) and every big family occasion gets a roll call:
 *                  the brothers and sisters, the grown children and the grandchildren, the cousin
 *                  who came from abroad, the empty chair of someone who wasn't asked or wouldn't
 *                  come, and the two who sat at opposite ends because of the feud.
 *   The stories    the eldest at the table tells what the family lived through: the events in
 *                  FamilyInHistory.js (the call-up, the emigration, the hyperinflation), or the
 *                  generations of your own line (Legacy.js lineage).
 *   Occasions      a parent's 70th, 80th or 90th birthday, and their golden wedding: organise it,
 *                  go, or stay away (remembered, Grudges.js). A feud can end at the cake — or
 *                  flare up when someone has had too much to drink.
 *
 * (The calendar of holidays lives elsewhere; this is about the family, not the date.)
 * state.gatherings = { held: [{ age, kind }] }
 * Its own random stream: the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { wageScale } from '../economy/EraEconomy.js';
import { yearNow } from '../world/Eras.js';
import { living, ageOf, byId, clampRel, parentsOf } from './People.js';
import { feudsOf, inFeud, startFeud } from './FamilyFeuds.js';
import { familyHistory } from './FamilyInHistory.js';
import { rememberOn, rememberFamily } from './Grudges.js';
import { COUNTRIES } from '../world/Countries.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 9) * 4127) ^ (state.character.age * 337 + 0x2f7 + salt)) >>> 0);
const pending = (state, type) => state.prompts.some((p) => p.type === type);
const KIN = ['mother', 'father', 'sibling', 'child', 'grandparent', 'aunt', 'uncle', 'cousin', 'spouse'];
const rel = (p) => ({ sibling: p.gender === 'female' ? 'your sister' : 'your brother', child: p.gender === 'female' ? 'your daughter' : 'your son', mother: 'your mother', father: 'your father', grandparent: p.gender === 'female' ? 'your grandmother' : 'your grandfather', aunt: 'your aunt', uncle: 'your uncle', cousin: 'your cousin', spouse: p.gender === 'female' ? 'your wife' : 'your husband' }[p.relation] ?? 'a relative');

/** Who would be at a family gathering, and who stays away. */
export function guestList(state) {
  const kin = living(state).filter((p) => KIN.includes(p.relation));
  const feuding = kin.filter((p) => inFeud(state, p.id));
  const abroad = kin.filter((p) => p.abroad || (p.livesIn && p.livesIn !== state.character.countryId));
  const came = kin.filter((p) => !feuding.includes(p));
  const grandkids = living(state).filter((p) => p.relation === 'child').reduce((n, p) => n + (p.kids?.length ?? 0), 0);
  const nieces = living(state).filter((p) => p.relation === 'sibling').reduce((n, p) => n + (p.sibLife?.kids ?? 0), 0);
  return { came, feuding, abroad, grandkids, nieces, total: came.length + grandkids + nieces + 1 };
}

/** A story the eldest tells: one of the family's own events, or the line's generations. */
export function eldersTale(state, rng) {
  const elder = living(state).filter((p) => KIN.includes(p.relation) && ageOf(state, p) >= 60).sort((a, b) => ageOf(state, b) - ageOf(state, a))[0];
  const events = familyHistory(state).filter((e) => e.year <= yearNow(state) - 5);
  const who = elder ? `${elder.firstName} (${rel(elder)}, ${ageOf(state, elder)})` : 'The oldest at the table';
  if (events.length) {
    const e = rng.pick(events);
    return `${who} told the story of ${e.year} again: ${e.text.replace(/\.$/, '').replace(/^Your /, 'how your ')}. The children had never heard it.`;
  }
  const anc = state.lineage?.ancestors ?? [];
  if (anc.length) {
    const a = rng.pick(anc);
    return `${who} talked about ${a.firstName ?? 'an ancestor'}${a.birthYear ? `, born in ${a.birthYear}` : ''}, as if they'd known them.`;
  }
  if (!elder) return null;
  const y = yearNow(state) - ageOf(state, elder) + 10;
  return `${who} remembered being a child around ${Math.round(y / 10) * 10}: ${rng.pick(['no running water and a tin bath on Fridays', 'walking miles to school', 'the first time they heard a wireless', 'the first car in the street', 'the war, which they still won\'t really talk about'].filter((s) => !(s.includes('wireless') && y < 1915) && !(s.includes('car') && y < 1905)))}.`;
}

/** The scene at a gathering, in one or two sentences. Uses its own stream; touches nothing. */
export function gatheringScene(state, salt = 0) {
  const rng = rngOf(state, 0x91 + salt);
  const g = guestList(state);
  const parts = [`${g.total} of you round the table${g.grandkids + g.nieces ? `, ${g.grandkids + g.nieces} of them children underfoot` : ''}.`];
  const far = g.abroad.find((p) => !g.feuding.includes(p));
  if (far) parts.push(`${far.firstName} came all the way from ${COUNTRIES[far.abroad ?? far.livesIn]?.name ?? 'abroad'}.`);
  if (g.feuding.length) parts.push(`${g.feuding.map((p) => p.firstName).join(' and ')} ${g.feuding.length === 1 ? 'wasn\'t' : 'weren\'t'} there, and nobody said why.`);
  const tale = eldersTale(state, rng);
  if (tale && rng.chance(0.7)) parts.push(tale);
  return parts.join(' ');
}

const OCCASIONS = {
  birthday: (p, n) => `${p.firstName}'s ${n}th Birthday`,
  golden: () => 'Your Parents\' Golden Wedding',
};

function occasionsYear(ctx) {
  const { state } = ctx;
  if (!state.character.alive || state.character.age < 16 || pending(state, 'gatherings.occasion')) return;
  const rng = rngOf(state);
  const parents = parentsOf(state).filter((p) => p.alive);
  const held = ((state.gatherings ??= { held: [] }).held);
  // A parent's milestone birthday.
  for (const p of parents) {
    const n = ageOf(state, p);
    if (![70, 80, 90].includes(n) || held.some((h) => h.kind === `bday:${p.id}:${n}`)) continue;
    held.push({ age: state.character.age, kind: `bday:${p.id}:${n}` });
    return ask(ctx, OCCASIONS.birthday(p, n), `${p.firstName} turns ${n} this year. The family wants to mark it${feudsOf(state).length ? ', and the question of who gets invited is already causing trouble' : ''}.`, p.id);
  }
  // A golden wedding: both parents alive and the elder 72–80 (approximation: they married in their twenties).
  const [m, f] = [parents.find((p) => p.relation === 'mother'), parents.find((p) => p.relation === 'father')];
  if (m && f && !held.some((h) => h.kind === 'golden') && Math.min(ageOf(state, m), ageOf(state, f)) >= 72 && rng.chance(0.25)) {
    held.push({ age: state.character.age, kind: 'golden' });
    return ask(ctx, OCCASIONS.golden(), `Fifty years married. ${m.firstName} and ${f.firstName} say they don't want a fuss. They want a fuss.`, m.id);
  }
  return undefined;
}

function ask(ctx, title, text, personId) {
  ctx.prompt({
    type: 'gatherings.occasion', icon: '🎂', title, text,
    options: [
      { id: 'organise', label: '📋 Organise it', hint: `≈$${Math.round(ctx.today(2500)).toLocaleString()}` },
      { id: 'go', label: '🚗 Go' },
      { id: 'skip', label: '🙅 Can\'t make it', hint: 'It will be remembered' },
    ],
    data: { personId },
  });
}

export const GatheringsModule = {
  id: 'gatherings',
  order: 9.8,
  onAgeUp(ctx) { occasionsYear(ctx); },
  resolvers: {
    occasion(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 0x33);
      const honoree = byId(state, data.personId);
      if (optionId === 'skip') {
        if (honoree) {
          honoree.relationship = clampRel(honoree.relationship - 8);
          rememberOn(state, honoree, 'missed', 'bad', 'You didn\'t come to the party for them.');
        }
        return ctx.log('You didn\'t go. Someone sent photos; you\'re not in them.', '🙅', 'warn');
      }
      if (optionId === 'organise') {
        ctx.spend(Math.round(2500 * wageScale(state)), 'A family party', { credit: true });
        rememberFamily(state, 'organised', 'good', 'You organised the big family party.', ['mother', 'father', 'sibling']);
      }
      for (const p of guestList(state).came) p.relationship = clampRel(p.relationship + (optionId === 'organise' ? 5 : 2));
      ctx.stat('happiness', 4);
      ctx.log(gatheringScene(state, 7), '🎂', 'good');
      // A feud, at the party: ended over cake, or a scene.
      const f = feudsOf(state)[0];
      if (f && rng.chance(0.3)) {
        state.family.feuds = state.family.feuds.filter((x) => x !== f);
        const p = byId(state, f.personId);
        p.relationship = clampRel(p.relationship + 12);
        return ctx.log(`${p.firstName} turned up after all. You ended up outside together, and when you came back in the feud was over.`, '🕊️', 'good');
      }
      const strained = living(state).filter((p) => ['sibling', 'cousin'].includes(p.relation) && p.relationship < 40 && !inFeud(state, p.id) && ageOf(state, p) >= 18);
      if (strained.length && rng.chance(0.15)) {
        startFeud(ctx, rng.pick(strained), 'slight');
        return undefined;
      }
      return undefined;
    },
  },
};
