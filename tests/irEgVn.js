/**
 * Iran, Egypt and Vietnam as full packs: one pack each (no leftover nation() entry), their own
 * institutions, governments of their day (the Qajars, Reza Shah, Nasser, the reunified state before
 * Đổi Mới), the kran before the rial, and their episodes.
 *
 *   node tests/irEgVn.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PACKS } from '../src/modules/world/packs/index.js';
import { eraLayer } from '../src/modules/world/Eras.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { FORCES } from '../src/modules/world/NationalForces.js';
import { LOCAL_AGENCIES } from '../src/modules/world/LocalAgencies.js';
import { COUNTRY_EPISODES } from '../src/modules/world/CountryEpisodes.js';
import { CURRENCY_HISTORY, PERIOD_FX } from '../src/modules/world/data/currencies.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const lifeIn = (countryId, year, age = 30) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  return engine.newLife({ countryId, startYear: year - age, gender: 'male' });
};

const tests = {
  'one full pack each, none left as a nation() sketch'() {
    for (const id of ['IR', 'EG', 'VN']) {
      const mine = PACKS.filter((p) => p.id === id);
      assert.equal(mine.length, 1, `${id} listed once`);
      assert.ok(!mine[0].nation, `${id} is a full pack`);
      assert.equal(mine[0].basedOn, 'PH');
    }
    assert.equal(COUNTRIES.IR.capital, 'Tehran');
    assert.match(FORCES.IR.branches.marines.name, /Revolutionary Guard/);
    assert.match(LOCAL_AGENCIES.EG.police.name, /Egyptian National Police/);
    assert.match(LOCAL_AGENCIES.VN.fire.name, /Fire Prevention/);
    assert.equal(FORCES.VN.conscription.months, 24);
  },
  'governments of their day'() {
    const at = (cc, y) => eraLayer(lifeIn(cc, y, 0))[cc]?.name ?? '';
    assert.match(at('IR', 1890), /Qajar/);
    assert.match(at('IR', 1912), /1906 constitution/);
    assert.match(at('IR', 1932), /Reza Shah/);
    assert.match(at('EG', 1962), /Nasser/);
    assert.match(at('EG', 2000), /Mubarak/);
    assert.match(at('VN', 1980), /reunified/);
  },
  'the kran, then the rial of the day'() {
    assert.equal(CURRENCY_HISTORY.IR[0][3], 'kran (qiran)');
    assert.ok(PERIOD_FX.IR.some(([y, r]) => y === 1957 && r === 75.75));
  },
  'episodes for 1882, 1945, 1954, 1975 and 2022'() {
    const ids = new Set(COUNTRY_EPISODES.map((e) => e.id));
    for (const id of ['eg.urabi', 'eg.crossing', 'vn.august', 'vn.300days', 'vn.saigon', 'ir.tobacco', 'ir.wlf']) assert.ok(ids.has(id), id);
    assert.equal(ids.size, COUNTRY_EPISODES.length, 'episode ids are unique');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`ok - ${name}`); } catch (e) { failed++; console.log(`not ok - ${name}\n  ${e.stack.split('\n').slice(0, 4).join('\n  ')}`); }
}
if (failed) { console.log(`${failed} failed`); process.exit(1); }
