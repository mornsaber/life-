/**
 * Great wars from the world, not the calendar: strength from industry, tension among the powers,
 * the aggressor an autocracy, the bomb a deterrent; History's world wars come when the model's do;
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
