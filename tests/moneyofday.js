/**
 * British money is shown as it was in the year (world/data/currencies.js PERIOD_FX): a 1930 factory
 * wage in the low hundreds of pounds, not today's thousands; shillings and pence before 1971;
 * today's pounds today.
 *
 *   node tests/moneyofday.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { localizeMoney, countryOf } from '../src/modules/world/Countries.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function shown(year, usd) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
  const state = engine.newLife({ countryId: 'GB', startYear: year - 25 });
  state.character.age = 24;
  engine.ageUp();
  return localizeMoney(`$${usd}`, countryOf(state));
}
const pounds = (s) => Number(String(s).match(/£([\d,]+)/)?.[1]?.replace(/,/g, '') ?? 0);

const tests = {
  'a factory wage reads as the money of its day'() {
    assert.ok(pounds(shown(1930, 11500)) > 60 && pounds(shown(1930, 11500)) < 300, `1930: ${shown(1930, 11500)}`);
    assert.ok(pounds(shown(1955, 11500)) > 250 && pounds(shown(1955, 11500)) < 900, `1955: ${shown(1955, 11500)}`);
    assert.ok(pounds(shown(1880, 6000)) < 100, `1880: ${shown(1880, 6000)}`);
    assert.ok(pounds(shown(2026, 11500)) > 7000, 'today, today\'s pounds');
  },
  'small sums in shillings and pence before decimalisation'() {
    assert.match(shown(1950, 150), /\d+s/);
    assert.doesNotMatch(shown(1985, 150), /\d+s/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
