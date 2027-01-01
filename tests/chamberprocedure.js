/**
 * Parliaments in their own terms (politics/ChamberProcedure.js, Legislature.js): the chamber's
 * name in its day, the kind of act, the procedure of the country and era, and one line a
 * session for the majority's laws instead of one generic line per law.
 *
 *   node tests/chamberprocedure.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { actKind, chamberNameAt, procedureNote, orderPaper, sessionLine, congressNumber, plural } from '../src/modules/politics/ChamberProcedure.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const lines = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text));

const tests = {
  'chambers carry their names in their day'() {
    assert.equal(chamberNameAt('JP', 'upper', 'House of Councillors', 1930), 'House of Peers');
    assert.equal(chamberNameAt('JP', 'lower', 'House of Representatives', 1880), null, 'no Diet before 1890');
    assert.equal(chamberNameAt('FR', 'lower', 'National Assembly', 1860), 'Corps législatif');
    assert.equal(chamberNameAt('FR', 'upper', 'Senate', 1950), 'Council of the Republic');
    assert.equal(chamberNameAt('DE', 'lower', 'Bundestag', 1925), 'Reichstag');
    assert.equal(chamberNameAt('KE', 'lower', 'National Assembly', 1955), 'Legislative Council');
    assert.equal(chamberNameAt('GB', 'lower', 'House of Commons', 1850), 'House of Commons');
  },
  'acts and procedures are the country\'s own'() {
    assert.equal(actKind('US', 'federal', 1950), 'Act of Congress');
    assert.equal(actKind('DE', 'federal', 1930), 'Reichsgesetz');
    assert.equal(actKind('DE', 'state', 1990), 'Landesgesetz');
    assert.equal(plural('Landesgesetz'), 'Landesgesetze');
    assert.equal(plural('Act of Parliament'), 'Acts of Parliament');
    assert.equal(congressNumber(1935), 74);
    const rng = new Random(1);
    const seen = new Set();
    for (let i = 0; i < 40; i++) seen.add(procedureNote('US', 'federal', 1950, rng));
    assert.ok([...seen].some((t) => /cloture, by two-thirds/.test(t)));
    assert.ok(![...seen].some((t) => /sixty senators|reconciliation/.test(t)), 'no 60-vote cloture or reconciliation in 1950');
    for (let i = 0; i < 40; i++) assert.ok(!/49\.3/.test(procedureNote('FR', 'federal', 1930, rng) ?? ''), 'no Article 49.3 before the Fifth Republic');
    assert.ok(orderPaper('GB', 1846).includes('the Corn Laws'));
    assert.match(sessionLine('GB', 'federal', 'House of Commons', ['Tariffs: Free trade'], 1846, new Random(2)), /^The House of Commons passed a new Act of Parliament: Tariffs: Free trade/);
  },
  'the majority\'s laws come one line a session, naming the chamber'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(8), modules: MODULES });
    const state = engine.newLife({ countryId: 'GB', startYear: 1950 });
    try {
      for (let i = 0; i < 40 && state.character.alive; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
      const all = lines(state);
      assert.deepEqual(all.filter((t) => /New (national|municipal|regional) law:/.test(t)), [], 'no generic law lines');
      const sessions = all.filter((t) => /^(🏛️ )?The House of Commons passed/.test(t));
      assert.ok(sessions.length > 0, 'Westminster sessions are told');
      assert.ok(sessions.every((t) => /Acts? of Parliament/.test(t)));
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
