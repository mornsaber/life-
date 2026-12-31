/**
 * The family tree screen: built from state across three played generations (the played line,
 * grandparents, parents, half-siblings, past marriages, adopted children, grandchildren, arms),
 * drawn without errors, capped for big families, and each person opens on their own screen.
 *
 *   node tests/familytree.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { buildFamilyTree, familyTreeSize } from '../src/modules/people/FamilyTree.js';
import { familyTreeHtml, familyTreeChild, TREE_CAPS } from '../src/ui/views/FamilyTreeView.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

/** Three lives: a grandfather with arms, two marriages and an adopted son; his daughter; her son. */
function dynasty() {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const s1 = engine.newLife({ countryId: 'GB', startYear: 1900 });
  Object.assign(s1.character, { age: 70, gender: 'male', firstName: 'Albert' });
  s1.prompts = []; s1.legal.record = [];
  const ln = s1.character.lastName;
  s1.arms = { granted: { age: 40, authority: 'the College of Arms', how: 'grant', lastName: ln } };
  s1.people.list.push(
    { id: 'ex1', firstName: 'Mabel', lastName: 'Hart', gender: 'female', relation: 'ex', since: 22, endedAge: 30, ageOffset: 0, alive: true, relationship: 30 },
    { id: 'sp1', firstName: 'Edith', lastName: 'Lane', gender: 'female', relation: 'spouse', since: 32, ageOffset: -2, alive: true, relationship: 80 },
    { id: 'k1', firstName: 'Clara', lastName: ln, gender: 'female', relation: 'child', ageOffset: -45, alive: true, relationship: 80, income: 0, otherParentId: 'sp1' },
    { id: 'k2', firstName: 'Harold', lastName: ln, gender: 'male', relation: 'child', ageOffset: -43, alive: true, relationship: 70, income: 0, otherParentId: 'ex1' },
    { id: 'k3', firstName: 'Ivy', lastName: ln, gender: 'female', relation: 'child', ageOffset: -40, alive: true, relationship: 70, income: 0, otherParentId: 'sp1', adopted: true },
  );
  engine.context().die('Old age');
  const s2 = engine.continueAsChild('k1');
  assert.ok(s2, 'continued as Clara');
  s2.character.age = 60; s2.prompts = []; s2.legal.record = [];
  s2.people.list = s2.people.list.filter((p) => p.relation !== 'child' && p.relation !== 'spouse');
  s2.people.list.push({ id: 'k4', firstName: 'Walter', lastName: s2.character.lastName, gender: 'male', relation: 'child', ageOffset: -30, alive: true, relationship: 80, income: 0, job: 'Engineer', kids: [{ firstName: 'Rose', gender: 'female', bornAge: 55 }] });
  engine.context().die('Old age');
  const s3 = engine.continueAsChild('k4');
  assert.ok(s3, 'continued as Walter');
  return { engine, s1, s2, s3 };
}

const tests = {
  'the tree is built from a three-generation dynasty'() {
    const { s3 } = dynasty();
    const t = buildFamilyTree(s3);
    assert.equal(t.generation, 3);
    assert.deepEqual(t.lineage.map((n) => n.generation), [1, 2, 3]);
    assert.ok(t.lineage.at(-1).you && t.lineage.every((n) => n.played));
    // Generation 1 bore arms and the record says so.
    assert.equal(t.lineage[0].arms, true);
    assert.equal(t.lineage[0].spouses.length, 2, 'both marriages kept');
    assert.ok(t.lineage[0].spouses.some((s) => s.ended === 'divorced'));
    assert.ok(t.lineage[0].children.some((k) => k.adopted && k.name === 'Ivy'));
    // Your played mother is a parent in the tree, merged with her played record; your grandfather a grandparent.
    const parents = t.rows.find((r) => r.id === 'parents').people;
    const mum = parents.find((n) => n.plain.startsWith('Clara'));
    assert.ok(mum?.played && mum.generation === 2, 'played parent marked');
    const grand = t.rows.find((r) => r.id === 'grand').people;
    assert.ok(grand.some((n) => n.played && n.generation === 1), 'the life two back is a grandparent');
    assert.ok(t.byId.get('you'));
  },
  'half-siblings and adopted siblings are marked when the heir carries on'() {
    const { s2 } = dynasty();
    const t = buildFamilyTree(s2);
    const sibs = t.rows.find((r) => r.id === 'you').people.filter((n) => !n.you);
    const harold = sibs.find((n) => n.plain.startsWith('Harold'));
    const ivy = sibs.find((n) => n.plain.startsWith('Ivy'));
    assert.ok(harold.half && /Half-brother/.test(harold.relation), 'another marriage: a half-brother');
    assert.ok(ivy.adopted && !ivy.half, 'adopted full sister');
  },
  'children carry their own children, past marriages are listed'() {
    const s1 = (() => {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
      const st = engine.newLife({ countryId: 'US', startYear: 1950 });
      st.character.age = 60;
      st.people.list.push(
        { id: 'x', firstName: 'Pat', lastName: 'Ng', gender: 'female', relation: 'ex', since: 25, endedAge: 31, ageOffset: 1, alive: true },
        { id: 'w', firstName: 'Lou', lastName: 'Ng', gender: 'female', relation: 'spouse', since: 35, ageOffset: 0, alive: false, diedAge: 55 },
        { id: 'c', firstName: 'Max', lastName: 'Ng', gender: 'male', relation: 'child', ageOffset: -30, alive: true, otherParentId: 'x', kids: [{ firstName: 'Bea', gender: 'female', bornAge: 52 }, { firstName: 'Cy', gender: 'male', bornAge: 58 }] },
        { id: 'd', firstName: 'Ana', lastName: 'Ng', gender: 'female', relation: 'child', ageOffset: -22, alive: true, otherParentId: 'w' },
      );
      return st;
    })();
    const t = buildFamilyTree(s1);
    const sp = t.rows.find((r) => r.id === 'spouses').people;
    assert.deepEqual(sp.map((n) => n.ended), ['divorced', 'widowed']);
    assert.equal(sp[0].married, s1.character.birthYear + 25);
    const kids = t.rows.find((r) => r.id === 'kids').people;
    assert.equal(kids.find((k) => k.id === 'c').kids.length, 2);
    assert.ok(kids.every((k) => k.halfLine), 'two other parents: the children are half-siblings');
    assert.ok(t.byId.get('gk.c.0'));
    assert.equal(familyTreeSize(s1), t.size);
  },
  'the screen renders, opens one tap from the People tab, and each person opens'() {
    const { s3 } = dynasty();
    const list = VIEWS.people(s3, {});
    assert.match(list, /Family Tree/);
    const screen = VIEWS.people(s3, { sub: 'people:tree' });
    assert.match(screen, /ft-node/);
    assert.match(screen, /line of lives you played/);
    assert.match(screen, /data-arg="people:tree\/you"/);
    const me = VIEWS.people(s3, { sub: 'people:tree/you' });
    assert.match(me, /Generation 3 \(this life\)/);
    const gen1 = familyTreeChild(s3, 'gen1');
    assert.match(gen1.html, /Bore a coat of arms/);
    assert.match(gen1.html, /divorced/);
    assert.equal(familyTreeChild(s3, 'nobody'), null);
    assert.match(familyTreeChild(s3, 'all').html, /ft-node/);
  },
  'a big family is capped with a way to see everyone'() {
    const { s3 } = dynasty();
    for (let i = 0; i < 30; i += 1) s3.people.list.push({ id: `big${i}`, firstName: `Kid${i}`, lastName: 'X', gender: i % 2 ? 'male' : 'female', relation: 'child', ageOffset: -20 - (i % 10), alive: true, kids: Array.from({ length: 6 }, (_, j) => ({ firstName: `G${i}_${j}`, gender: 'female', bornAge: s3.character.age - 2 - j })) });
    const start = Date.now();
    const html = familyTreeHtml(s3);
    assert.ok(Date.now() - start < 500, 'quick to draw');
    const kidNodes = (html.match(/people:tree\/big\d+"/g) ?? []).length;
    assert.ok(kidNodes <= TREE_CAPS.row, `at most ${TREE_CAPS.row} children shown`);
    assert.match(html, /\+\d+ more children/);
    assert.match(html, /more grandchildren/);
    const all = familyTreeHtml(s3, { all: true });
    assert.equal((all.match(/people:tree\/big\d+"/g) ?? []).length, 30);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} family tree test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} family tree tests passed`);
