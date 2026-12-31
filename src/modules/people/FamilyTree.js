/**
 * The family tree across generations: who the player's people are, read from state (no yearly
 * logic, so no module and no random stream of its own).
 *
 *   buildFamilyTree(state) → {
 *     lineage:  [node]  the line of played lives, founder first, you last
 *     rows:     [{ id, label, people: [node] }]  grandparents → parents → you → spouses → children
 *                (each child node carries `kids`: its own children, your grandchildren)
 *     byId:     Map id → node (for the details screen)
 *     generation, founderYear, size
 *   }
 *
 * A node: { id, name, gender, relation, born, died, alive, age, country, occupation, played,
 *           generation?, adopted?, step?, half?, arms?, heir?, ended?, otherParent?, facts: [] }
 *
 * The played line comes from state.lineage.ancestors (people/Legacy.js), one per life played.
 * Approximation: a played ancestor is matched to a living relative by name, and a life continued
 * as a grandchild (lineage.skipped) is only known for the current generation, so earlier lives are
 * drawn as one chain rather than placed at exact depths.
 */
import { people, RELATION_LABEL, fullName, byId } from './People.js';
import { currentYear } from '../../core/State.js';
import { bearsArms } from '../world/Heraldry.js';
import { styledName } from '../world/Honours.js';
import { rankOf } from '../military/MilitaryEngine.js';

const nameOf = (p) => `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim();
const born = (state, p) => (state.character.birthYear ?? currentYear(state) - state.character.age) - (p.ageOffset ?? 0);

/** A relative from state.people.list. */
function personNode(state, p, relation) {
  const b = born(state, p);
  const alive = p.alive !== false;
  const died = alive ? null : p.diedAge != null ? b + p.diedAge : null;
  const now = currentYear(state);
  return {
    id: p.id, name: fullName(p), plain: nameOf(p), gender: p.gender, relation: relation ?? RELATION_LABEL[p.relation] ?? p.relation,
    born: b, died, alive, age: alive ? now - b : p.diedAge ?? null,
    country: p.nationality ?? p.bornIn ?? state.character.countryId ?? 'US',
    occupation: p.job ?? (p.retired ? 'Retired' : null),
    played: false, adopted: Boolean(p.adopted), step: Boolean(p.step) || p.relation === 'stepchild', half: Boolean(p.half),
    cause: alive ? null : p.cause ?? p.causeOfDeath ?? null, facts: [],
  };
}

/** A life played before, from state.lineage.ancestors. */
function ancestorNode(a) {
  return {
    id: `gen${a.generation}`, name: a.styled ?? a.name, plain: a.name, gender: a.gender, relation: `Generation ${a.generation}`,
    born: a.born ?? null, died: a.died ?? null, alive: false, age: a.age ?? null, country: a.country ?? 'US',
    occupation: a.career ?? a.military ?? null, played: true, generation: a.generation, arms: Boolean(a.arms), cause: a.cause ?? null,
    epithet: a.epithet ?? null, netWorth: a.netWorth ?? null,
    facts: [a.education ? `🎓 ${a.education}` : null, a.military && a.career ? `🎖️ ${a.military}` : null, a.honours?.length ? `🏅 ${a.honours.join(', ')}` : null, a.businesses?.length ? `🏪 ${a.businesses.join(', ')}` : null].filter(Boolean),
    spouses: a.spouses ?? (a.spouse ? [{ name: a.spouse, ended: null }] : []),
    children: a.children ?? [],
  };
}

/** You. */
function selfNode(state) {
  const c = state.character;
  const gen = state.lineage?.generation ?? 1;
  const job = state.career?.job;
  const svc = state.military?.service ?? null;
  return {
    id: 'you', name: styledName(state) || `${c.firstName} ${c.lastName}`, plain: `${c.firstName} ${c.lastName}`, gender: c.gender, relation: 'You',
    born: c.birthYear ?? currentYear(state) - c.age, died: c.alive === false ? currentYear(state) : null, alive: c.alive !== false, age: c.age,
    country: c.countryId ?? 'US', occupation: job?.title ?? (svc ? rankOf(svc)?.title : null) ?? (state.retirement?.retired ? 'Retired' : null),
    played: true, you: true, generation: gen, adopted: Boolean(state.adoptee), arms: bearsArms(state).yes, facts: [],
  };
}

/** Merge a played ancestor's record into the relative who is the same person. */
function mergePlayed(node, anc) {
  Object.assign(node, { played: true, generation: anc.generation, arms: node.arms || anc.arms, epithet: anc.epithet, netWorth: anc.netWorth, facts: anc.facts, spouses: anc.spouses, children: anc.children, ancestorId: anc.id });
  if (!node.occupation) node.occupation = anc.occupation;
  if (!node.cause) node.cause = anc.cause;
  if (anc.born != null) node.born = anc.born;
  if (anc.died != null) node.died = anc.died;
  anc.personId = node.id;
}

const byBorn = (a, b) => (a.born ?? 0) - (b.born ?? 0);

export function buildFamilyTree(state) {
  const list = people(state);
  const lin = state.lineage ?? {};
  const lineage = (lin.ancestors ?? []).map(ancestorNode);
  const me = selfNode(state);
  const byIdMap = new Map([[me.id, me], ...lineage.map((n) => [n.id, n])]);
  const add = (n) => { byIdMap.set(n.id, n); return n; };
  const of = (...rel) => list.filter((p) => rel.includes(p.relation));

  // Grandparents and parents (and, when you carried on as a grandchild, aunts and uncles).
  const grand = of('grandparent').map((p) => add(personNode(state, p, p.gender === 'female' ? 'Grandmother' : p.gender === 'male' ? 'Grandfather' : 'Grandparent')));
  const parents = of('mother', 'father', 'guardian').map((p) => add(personNode(state, p)));
  const aunts = of('aunt', 'uncle').map((p) => add(personNode(state, p)));
  // A played ancestor is one of them, by name, nearest generation first.
  const pool = [...parents, ...grand];
  for (const anc of [...lineage].reverse()) {
    const hit = pool.find((n) => !n.played && (n.plain === anc.plain || n.name === anc.name));
    if (hit) mergePlayed(hit, anc);
  }
  // The life two back is a grandparent even when no relative of that name is kept.
  const parentGen = lin.skipped ? null : lineage.at(-1);
  const grandGen = lin.skipped ? lineage.at(-1) : lineage.at(-2);
  if (grandGen && !grandGen.personId) grand.push(grandGen);
  if (parentGen && !parentGen.personId && !parents.length) parents.push(parentGen);
  // Where the heir was an adopted child, the previous life recorded it.
  const lastChildren = lineage.at(-1)?.children ?? [];
  if (lastChildren.some((k) => k.heir && k.adopted)) me.adopted = true;

  // You, your brothers and sisters, and every marriage.
  const sibs = of('sibling').map((p) => add(personNode(state, p, p.half ? `Half-${p.gender === 'female' ? 'sister' : p.gender === 'male' ? 'brother' : 'sibling'}` : p.gender === 'female' ? 'Sister' : p.gender === 'male' ? 'Brother' : 'Sibling')));
  const spouses = of('spouse', 'partner', 'fiance', 'ex').filter((p) => p.relation !== 'ex' || p.since != null).map((p) => {
    const n = add(personNode(state, p, p.relation === 'ex' ? 'Former spouse' : p.relation === 'spouse' ? (p.alive === false ? 'Late spouse' : 'Spouse') : RELATION_LABEL[p.relation]));
    const y0 = me.born;
    n.married = p.since != null ? y0 + p.since : null;
    n.ended = p.relation === 'ex' ? 'divorced' : p.relation === 'spouse' && p.alive === false ? 'widowed' : null;
    n.endedYear = p.endedAge != null ? y0 + p.endedAge : n.ended === 'widowed' ? n.died : null;
    n.partnerOnly = !['spouse', 'ex'].includes(p.relation);
    return n;
  }).sort((a, b) => (a.married ?? 9999) - (b.married ?? 9999));
  // Elder siblings to your left, younger to your right.
  const youRow = [...sibs, me].sort((a, b) => (a === me ? me.born + 0.5 : a.born) - (b === me ? me.born + 0.5 : b.born));

  // Children (and stepchildren), each with their own children: your grandchildren.
  const kids = of('child', 'stepchild').map((p) => {
    const n = add(personNode(state, p, p.relation === 'stepchild' ? `Step${p.gender === 'female' ? 'daughter' : p.gender === 'male' ? 'son' : 'child'}` : p.gender === 'female' ? 'Daughter' : p.gender === 'male' ? 'Son' : 'Child'));
    const other = p.otherParentId ? byId(state, p.otherParentId) : null;
    if (other) n.otherParent = { id: other.id, name: nameOf(other), ex: other.relation === 'ex' };
    n.kids = (p.kids ?? []).map((k, i) => {
      const b = me.born + (k.bornAge ?? 0);
      const g = add({
        id: `gk.${p.id}.${i}`, name: `${k.firstName} ${k.lastName ?? p.lastName ?? ''}`.trim(), plain: k.firstName, gender: k.gender,
        relation: k.gender === 'female' ? 'Granddaughter' : k.gender === 'male' ? 'Grandson' : 'Grandchild',
        born: b, died: k.alive === false && k.diedAge != null ? b + k.diedAge : null, alive: k.alive !== false, age: currentYear(state) - b,
        country: k.nationality ?? n.country, occupation: k.job ?? null, played: false, adopted: Boolean(k.adopted), parentId: p.id, facts: [],
      });
      return g;
    }).filter((g) => g.born <= currentYear(state)).sort(byBorn);
    return n;
  }).sort(byBorn);
  // Half-siblings among your own children: more than one other parent.
  const otherParents = new Set(kids.filter((k) => k.relation !== 'Stepson' && k.relation !== 'Stepdaughter').map((k) => k.otherParent?.id ?? null));
  if (otherParents.size > 1) for (const k of kids) k.halfLine = true;

  // The played line ends with you; every played node marks the heir it passed to.
  for (const n of lineage) n.heir = true;
  const rows = [
    { id: 'grand', label: 'Grandparents', people: grand.sort(byBorn) },
    { id: 'parents', label: aunts.length ? 'Parents, aunts and uncles' : 'Parents', people: [...parents.sort(byBorn), ...aunts.sort(byBorn)] },
    { id: 'you', label: sibs.length ? 'You and your siblings' : 'You', people: youRow },
    { id: 'spouses', label: spouses.some((s) => !s.partnerOnly) ? 'Marriages' : 'Partner', people: spouses },
    { id: 'kids', label: 'Children and grandchildren', people: kids },
  ].filter((r) => r.people.length);
  const size = byIdMap.size;
  return { lineage: [...lineage, me], rows, byId: byIdMap, generation: lin.generation ?? 1, founderYear: lin.founderYear ?? me.born, size };
}

/** How many people the tree holds, cheaply (for the People tab's row subtitle). */
export function familyTreeSize(state) {
  const kin = people(state).filter((p) => ['grandparent', 'mother', 'father', 'guardian', 'aunt', 'uncle', 'sibling', 'spouse', 'partner', 'fiance', 'child', 'stepchild'].includes(p.relation) || (p.relation === 'ex' && p.since != null));
  const gks = kin.reduce((s, p) => s + (p.kids?.length ?? 0), 0);
  return 1 + kin.length + gks + (state.lineage?.ancestors?.length ?? 0);
}
