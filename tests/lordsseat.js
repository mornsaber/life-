/**
 * The House of Lords by right of an hereditary peerage (world/Peerage.js): an heir who succeeds takes
 * the seat from 21, peeresses in their own right only from 1963, and the House of Lords Act 1999
 * takes it (but for 92); hereditary by-elections only from 2003. A peer can't sit in the Commons or
 * be Prime Minister; an MP who succeeds leaves the Commons before 1963 and may disclaim after it.
 *
 *   node tests/lordsseat.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PeerageModule } from '../src/modules/world/Peerage.js';
import { peerBarredFromCommons } from '../src/modules/politics/Campaigns.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** An heir whose father has just died, in year y at the given age. */
function heir(y, age, gender = 'male', seed = 4) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'GB', startYear: y - age, gender });
  state.character.birthYear = y - age; state.character.age = age; state.prompts = [];
  state.people.list.push({ id: 'old-earl', relation: 'parent', firstName: 'Henry', alive: false });
  state.noble = { ...(state.noble ?? {}), heir: true, holderId: 'old-earl', rank: 'earl', place: 'Ashby', cc: 'GB' };
  return { engine, state, ctx: engine.context() };
}
const year = (engine, state) => { state.prompts = []; PeerageModule.onAgeUp(engine.context()); };

const tests = {
  'an heir who succeeds in 1950 takes his seat in the Lords'() {
    const { engine, state } = heir(1950, 30);
    year(engine, state);
    assert.equal(state.character.peerage?.kind, 'hereditary');
    assert.equal(state.character.peerage.seat, true);
  },
  'an heir under 21 waits for his seat'() {
    const { engine, state } = heir(1950, 18);
    year(engine, state);
    assert.equal(state.character.peerage.seat, false);
    state.character.age = 21; state.character.birthYear = 1932;
    year(engine, state);
    assert.equal(state.character.peerage.seat, true, 'seated at 21');
  },
  'a peeress in her own right sits only from 1963'() {
    const { engine, state } = heir(1955, 40, 'female');
    year(engine, state);
    assert.equal(state.character.peerage.seat, false);
    state.character.age = 48; // 1963
    year(engine, state);
    assert.equal(state.character.peerage.seat, true);
  },
  'after the 1999 Act an heir inherits the title, not the seat, and may stand for the Commons'() {
    const { engine, state } = heir(2010, 40);
    year(engine, state);
    assert.equal(state.character.peerage.seat, false);
    assert.equal(peerBarredFromCommons(state), false);
  },
  'the 1999 Act unseats a sitting hereditary peer unless elected among the 92'() {
    const { engine, state } = heir(1990, 40);
    year(engine, state);
    assert.equal(state.character.peerage.seat, true);
    state.character.age = 50; // 2000
    year(engine, state);
    const p = state.character.peerage;
    assert.ok(p.elected92 ? p.seat : !p.seat && p.excluded, 'either one of the 92 or out');
  },
  'a sitting peer is barred from the Commons and Downing Street'() {
    const { engine, state } = heir(1950, 30);
    year(engine, state);
    assert.equal(peerBarredFromCommons(state), true);
    engine.context().emit('politics:take', { officeId: 'gb_pm', appointed: true });
    assert.notEqual(state.politics?.office?.id, 'gb_pm', 'no peer made Prime Minister');
  },
  'an MP who succeeds before 1963 must leave the Commons'() {
    const { engine, state, ctx } = heir(1955, 40);
    ctx.emit('politics:take', { officeId: 'gb_mp', appointed: true });
    assert.equal(state.politics.office?.id, 'gb_mp');
    year(engine, state);
    assert.notEqual(state.politics.office?.id, 'gb_mp');
  },
  'an MP who succeeds after 1963 is offered the disclaimer'() {
    const { engine, state, ctx } = heir(1975, 40);
    ctx.emit('politics:take', { officeId: 'gb_mp', appointed: true });
    state.prompts = [];
    PeerageModule.onAgeUp(engine.context());
    assert.ok(state.prompts.some((p) => p.type === 'peerage.succeedMP'));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
