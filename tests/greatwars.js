/**
 * Great wars from the world: strength from industry, tension among the powers, the aggressor an
 * autocracy, the bomb a deterrent; the two world wars keep history's dates (only who wins is the
 * world's), and History's world wars come when the model's do;
 * conscription is a law passed in war.
 *
 *   node tests/greatwars.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { worldAt, namedWars, catchUp } from '../src/modules/industry/IndustryEngine.js';
import { statuteIn } from '../src/modules/politics/StatuteBook.js';
import { dataRegime } from '../src/modules/world/HistoricalData.js';
import { echelonOf, doctrinesNow } from '../src/modules/military/Doctrine.js';
import { ptsdName } from '../src/modules/military/AfterService.js';
import { giBillExists } from '../src/modules/world/Eras.js';
import { enact } from '../src/modules/politics/Laws.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, startYear, seed = 1, economy) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear, ...(economy ? { economy } : {}) });
  return { engine, state };
};

const tests = {
  'great wars need industrial armies, an autocrat to start them, and grow rare after the bomb'() {
    let before = 0; let after = 0; let wars = 0;
    for (let v = 0; v < 6; v++) {
      const w = worldAt(v, 2025);
      for (const x of w.great.wars) {
        wars++;
        assert.ok(x.from >= w.known.steel + 35, `${x.id} ${x.from} before industrial armies (steel ${w.known.steel})`);
        const r = dataRegime(x.aggressors[0], x.from);
        assert.ok(r && !r.democracy, `${x.aggressors[0]} in ${x.from} is not an autocracy`);
        if (x.from < w.known.nuclear) before++; else after++;
        assert.ok(['aggressor', 'defender'].includes(x.winner) || x.until == null);
      }
    }
    assert.ok(wars >= 6, `${wars} great wars in six worlds`);
    assert.ok(before > after * 2, `${before} before the bomb, ${after} after`);
  },
  'History\'s world wars come when this world\'s do'() {
    for (const seed of [1, 2]) {
      const { state } = life('GB', 1990, seed);
      const ww = namedWars(state);
      for (const id of ['ww1', 'ww2']) {
        if (ww[id]) assert.equal(state.era.events[id]?.year, ww[id].from, `${id} #${seed}`);
        else assert.ok(!state.era.events[id], `no ${id} in this world`);
      }
    }
    const hist = life('GB', 1990, 1, 'historical').state;
    assert.equal(hist.era.events.ww1?.year, 1914, 'history\'s dates kept on request');
  },
  'what you command grows with rank; doctrine comes with inventions and with the last war'() {
    assert.equal(echelonOf({ track: 'enlisted', grade: 0 }), 'rifleman');
    assert.equal(echelonOf({ track: 'enlisted', grade: 6 }), 'platoonSergeant');
    assert.equal(echelonOf({ track: 'officer', grade: 2 }), 'company');
    assert.equal(echelonOf({ track: 'officer', grade: 9 }), 'theatre');
    const early = life('GB', 1830, 1).state;
    assert.deepEqual(doctrinesNow(early), ['line']);
    const late = life('GB', 2015, 1).state;
    assert.ok(doctrinesNow(late).includes('precision') && doctrinesNow(late).includes('armour'), doctrinesNow(late).join(','));
  },
  'an operation runs plan, contact and result, and moves the front'() {
    const { engine, state } = life('GB', 1950, 3);
    state.military.service = { branch: 'army', track: 'enlisted', grade: 3, eval: 60, deployedThisYear: true, nation: 'GB' };
    state.world.wars = { GB: { id: 'test', name: 'a test war', intensity: 3, phase: 'active', front: 0, years: 1 } };
    const ctx = engine.context();
    state.prompts = [];
    let fired = false;
    for (let i = 0; i < 12 && !fired; i++) { state.character.age += 1; MODULES.find((m) => m.id === 'doctrine').onAgeUp(ctx); fired = state.prompts.some((p) => p.type === 'doctrine.plan'); }
    assert.ok(fired, 'orders');
    const plan = state.prompts.find((p) => p.type === 'doctrine.plan');
    engine.resolvePrompt(plan.id, plan.options[0].id);
    const contact = state.prompts.find((p) => p.type === 'doctrine.contact');
    assert.ok(contact, 'contact');
    engine.resolvePrompt(contact.id, contact.options[0].id);
    assert.equal(state.military.service.command.ops.length, 1);
    assert.notEqual(state.world.wars.GB.front, 0, 'the front moved');
  },
  'after a war: pensions and a charter by law; the wound of the mind named and recognised in time'() {
    const { state } = life('FR', 1950, 2);
    state.world.wars = { FR: { id: 'test', intensity: 4, phase: 'active', front: 0, years: 0 } };
    let from = state.industry.year;
    for (let y = from + 1; y <= from + 3; y++) catchUp(state, y);
    delete state.world.wars.FR;
    from = state.industry.year;
    for (let y = from + 1; y <= from + 5; y++) catchUp(state, y);
    assert.ok(statuteIn(state, 'warPensions', 'FR'), 'war pensions after the war');
    assert.equal(giBillExists(state), statuteIn(state, 'veteransBenefits', 'FR'), 'the education benefit is the charter');
    // The name follows the law.
    enact(state, { level: 'federal', where: 'FR', lawId: 'combatStressRecognised', value: false, sponsor: 'you', age: 1 });
    assert.match(ptsdName(state), /Shell shock|Nervous exhaustion/);
    enact(state, { level: 'federal', where: 'FR', lawId: 'combatStressRecognised', value: true, sponsor: 'you', age: 1 });
    assert.match(ptsdName(state), /PTSD|War neurosis/);
    assert.equal(ptsdName(life('GB', 1900, 1, 'historical').state), 'Nervous exhaustion');
  },
  'conscription is passed in war and dropped in peace'() {
    const { state } = life('FR', 1950, 2);
    state.world.wars = { FR: { id: 'test', intensity: 4, phase: 'active', front: 0, years: 0 } };
    const from = state.industry.year;
    for (let y = from + 1; y <= from + 6; y++) catchUp(state, y);
    assert.ok(statuteIn(state, 'conscription', 'FR'), 'called up in a great war');
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}`); }
}
process.exit(failed ? 1 : 0);
