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
import { localizeMoney, countryOf, COUNTRIES } from '../src/modules/world/Countries.js';
import { setEraYear, periodCurrency, PRESENT } from '../src/modules/world/Eras.js';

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
  'money of the day elsewhere too, meeting today\'s money without a jump'() {
    setEraYear(1960);
    const de = periodCurrency('DE', COUNTRIES.DE.currency);
    assert.equal(de.code, 'DEM', 'Deutsche Marks in 1960');
    assert.ok(de.ofTheDay);
    for (const cc of ['GB', 'DE', 'FR', 'JP', 'IN', 'ZA', 'AU', 'CA', 'SE', 'ES', 'FI', 'GR', 'AT', 'PT', 'RU']) {
      setEraYear(PRESENT - 1);
      const last = periodCurrency(cc, COUNTRIES[cc].currency).perUsd;
      setEraYear(PRESENT);
      const now = periodCurrency(cc, COUNTRIES[cc].currency).perUsd;
      assert.ok(last / now > 0.85 && last / now < 1.2, `${cc}: last year ${last} vs today ${now}`);
      // No overnight jump from a devaluation alone: sterling in 1949, the rupee in 1966.
      for (const y of [1949, 1950, 1966, 1967]) {
        setEraYear(y - 1); const a = periodCurrency(cc, COUNTRIES[cc].currency);
        setEraYear(y); const b = periodCurrency(cc, COUNTRIES[cc].currency);
        if (a.code === b.code) assert.ok(b.perUsd / a.perUsd < 1.4, `${cc} ${y}: ×${(b.perUsd / a.perUsd).toFixed(2)}`);
      }
    }
  },
  'small sums in shillings and pence before decimalisation'() {
    assert.match(shown(1950, 150), /\d+s/);
    assert.doesNotMatch(shown(1985, 150), /\d+s/);
  },
  'eighteen more countries have money of the day, meeting today\'s without a jump'() {
    for (const cc of ['MX', 'BR', 'CN', 'PK', 'BD', 'KE', 'NG', 'ID', 'PH', 'EG', 'TR', 'TH', 'HK', 'SG', 'DK', 'NO', 'IL', 'KR']) {
      setEraYear(PRESENT - 1);
      const last = periodCurrency(cc, COUNTRIES[cc].currency).perUsd;
      setEraYear(PRESENT);
      const now = periodCurrency(cc, COUNTRIES[cc].currency).perUsd;
      assert.ok(last / now > 0.8 && last / now < 1.25, `${cc}: last year ${last} vs today ${now}`);
      setEraYear(1960);
      assert.ok(periodCurrency(cc, COUNTRIES[cc].currency)?.ofTheDay, `${cc}: 1960 in the money of the day`);
    }
    // The old currencies by name: Brazil's cruzeiro in 1960, Mexico's old peso in 1980, the Indian rupee in Karachi in 1940.
    setEraYear(1960); assert.equal(periodCurrency('BR', COUNTRIES.BR.currency).code, 'BRZ');
    setEraYear(1980); assert.equal(periodCurrency('MX', COUNTRIES.MX.currency).code, 'MXP');
    setEraYear(1940); assert.equal(periodCurrency('PK', COUNTRIES.PK.currency).code, 'INR');
    setEraYear(PRESENT);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
