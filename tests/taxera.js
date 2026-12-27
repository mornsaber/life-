/**
 * Taxes by era: the year's real top rate, the exemption that kept wage earners out of income tax
 * before it became a mass tax, the era's top rates for the very rich, VAT's arrival, the wealth
 * tax, offshore accounts and their exposure, and tax exile.
 *
 *   node tests/taxera.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { sync } from '../src/modules/world/History.js';
import { topRateRow, todayTopRate, eraIncomeTax, eraSalesTax, wealthTaxHere, exemptionMultiple } from '../src/modules/economy/TaxHistory.js';
import { TaxEraModule, exposureOdds } from '../src/modules/life/TaxEra.js';
import { taxEraCard } from '../src/ui/views/TaxEraCard.js';
import { wageScale } from '../src/modules/economy/EraEconomy.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, y, opts = {}) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: y - 40, economy: 'historical', firstName: 'Ada', lastName: 'Vale', gender: 'female', ...opts });
  state.character.age = 40; state.prompts = []; sync(state);
  return { engine, state };
}
let n = 0;
const t = (name, fn) => { try { fn(); } finally { setCurrentCountry('US'); } n += 1; console.log(`  ✔ ${name}`); };

t('the real top rate by country and year', () => {
  assert.equal(topRateRow('US', 1900).rate, 0);
  assert.equal(topRateRow('US', 1863).rate, 0.05);
  assert.match(topRateRow('US', 1895).note, /Pollock/);
  assert.equal(topRateRow('US', 1913).rate, 0.07);
  assert.equal(topRateRow('US', 1918).rate, 0.77);
  assert.equal(topRateRow('US', 1944).rate, 0.94);
  assert.equal(topRateRow('US', 1970).rate, 0.7);
  assert.equal(topRateRow('US', 1988).rate, 0.28);
  assert.equal(topRateRow('US', 2025).rate, todayTopRate('US'));
  assert.equal(topRateRow('GB', 1790).rate, 0);
  assert.equal(topRateRow('GB', 1800).rate, 0.1);
  assert.equal(topRateRow('GB', 1830).rate, 0);
  assert.match(topRateRow('GB', 1843).note, /Peel/);
  assert.match(topRateRow('GB', 1910).note, /supertax/);
  assert.match(topRateRow('GB', 1976).note, /98%/);
  assert.equal(topRateRow('GB', 1990).rate, 0.4);
  assert.match(topRateRow('SE', 1977).note, /Pomperipossa/);
  assert.match(topRateRow('DE', 1921).note, /Erzberger/);
  assert.match(topRateRow('CA', 1918).note, /temporary/);
  assert.equal(topRateRow('ZZ', 1950), null);
});

t('before the mass income tax, wage earners paid nothing; afterwards the modern bill stands', () => {
  const { state } = life('US', 1928);
  const pay = 60000 * wageScale(state);
  assert.ok(exemptionMultiple('US', 1928) >= 1);
  assert.equal(eraIncomeTax(state, 1000, pay), 0, 'a typical wage is below the exemption');
  assert.ok(eraIncomeTax(state, 50000, pay * 10) > 0, 'the well-off pay');
  const now = life('US', 2025).state;
  assert.equal(eraIncomeTax(now, 12345, 80000), 12345, 'a present-day bill is unchanged');
});

t('the very rich pay part of the era\'s top rate', () => {
  const { state } = life('US', 1955);
  const pay = 60000 * wageScale(state);
  const ordinary = pay * 60;
  const tax = eraIncomeTax(state, 100000, ordinary);
  assert.ok(tax > 100000, 'more than today\'s brackets take');
  assert.ok(state.taxEra.last.surcharge > 0);
  assert.equal(eraIncomeTax(state, 5000, pay), 5000, 'a typical earner in 1955 pays the ordinary bill');
});

t('VAT arrives on its date', () => {
  const gb = life('GB', 1965).state;
  assert.ok(Math.abs(eraSalesTax(gb, 0.2) - 0.08) < 1e-9);
  const later = life('GB', 1980).state;
  assert.equal(eraSalesTax(later, 0.2), 0.2);
  const jp = life('JP', 1985).state;
  assert.ok(eraSalesTax(jp, 0.1) < 0.1, 'no consumption tax in Japan before 1989');
});

t('France\'s wealth tax: the IGF, a gap, the ISF, then only property', () => {
  assert.match(wealthTaxHere(life('FR', 1984).state).name, /grandes fortunes/);
  assert.equal(wealthTaxHere(life('FR', 1988).state), null);
  assert.match(wealthTaxHere(life('FR', 2000).state).name, /ISF/);
  assert.equal(wealthTaxHere(life('FR', 2019).state), null);
  const { engine, state } = life('FR', 2000);
  state.finances.cash = 20000000;
  const before = state.finances.cash;
  state.taxEra.declined = { offshore: 1, exile: 1 };
  TaxEraModule.onAgeUp(engine.context());
  assert.ok(state.taxEra.wealthPaid > 0 && state.finances.cash < before);
});

t('a secret account: tax dodged builds up, the Panama Papers expose it, and coming clean is open', () => {
  const { engine, state } = life('GB', 2016);
  state.taxEra.offshore = { kind: 'secret', haven: 'panama', since: 30 };
  state.taxEra.hidden = 40000;
  assert.equal(exposureOdds(state), 0.5);
  assert.match(taxEraCard(state), /dodged/);
  const debt = state.finances.tax.debt;
  engine.dispatch('taxEra.disclose');
  assert.equal(state.taxEra.offshore, null);
  assert.equal(state.finances.tax.debt, debt + 48000);
  // Exposure, run until it lands.
  let exposed = false;
  for (let i = 0; i < 12 && !exposed; i++) {
    state.taxEra.offshore = { kind: 'secret', haven: 'panama', since: 30 };
    state.taxEra.hidden = 10000;
    state.world.seed = (state.world.seed ?? 1) + i;
    TaxEraModule.onAgeUp(engine.context());
    exposed = !state.taxEra.offshore;
  }
  assert.ok(exposed, 'the leak found the company');
  assert.ok(state.legal.investigations.some((x) => x.offenseId === 'taxEvasion'));
});

t('tax exile: offered at Britain\'s 1970s rates, not to Americans', () => {
  const { engine, state } = life('GB', 1975);
  state.finances.lastYear = { gross: 60000 * wageScale(state) * 40 };
  state.finances.cash = 0;
  let q;
  for (let i = 0; i < 20 && !q; i++) { state.world.seed = 100 + i; state.prompts = []; TaxEraModule.onAgeUp(engine.context()); q = state.prompts.find((p) => p.type === 'taxEra.exile'); }
  assert.ok(q, 'the accountant proposes exile');
  assert.match(q.text, /Rolling Stones/);
  const big = 60000 * wageScale(state) * 40;
  const atHome = eraIncomeTax(state, 100000, big);
  engine.resolvePrompt(q.id, q.options[0].id);
  assert.ok(state.taxEra.exile);
  assert.ok(eraIncomeTax(state, 100000, big) < atHome * 0.5, 'less tax as a non-resident');
  engine.dispatch('taxEra.comeHome');
  assert.equal(state.taxEra.exile, null);
  const us = life('US', 1955);
  us.state.finances.lastYear = { gross: 60000 * wageScale(us.state) * 40 };
  for (let i = 0; i < 10; i++) { us.state.world.seed = 200 + i; us.state.prompts = []; TaxEraModule.onAgeUp(us.engine.context()); }
  assert.ok(!us.state.prompts.some((p) => p.type === 'taxEra.exile'));
});

t('the money screen shows the year\'s top rate', () => {
  const { state } = life('US', 1944);
  const html = taxEraCard(state);
  assert.match(html, /Tax of 1944/);
  assert.match(html, /94%/);
});

t('a few years of a well-off life run cleanly', () => {
  const { engine, state } = life('GB', 1972);
  state.finances.cash = 5000000;
  for (let i = 0; i < 4; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
  assert.ok(state.character.alive);
});

console.log(`taxera: ${n} passed`);
