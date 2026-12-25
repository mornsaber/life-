/**
 * Epidemics and medicine over time (health/Outbreaks.js, health/MedicineArrives.js and the
 * epidemic odds in health/PeriodHealth.js): who an epidemic hits hardest, the lived moments on
 * their dates, COVID lockdowns by country, HIV by era and place, medicine arriving, the pill and IVF.
 *
 *   node tests/outbreaks.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { epidemicsNow, epidemicAttack, epidemicCfr, epidemicPrompts, hivEra, treatedAcuteDeath } from '../src/modules/health/PeriodHealth.js';
import { lockdownText, outbreakMoments } from '../src/modules/health/Outbreaks.js';
import { ivfOpen, pillYear } from '../src/modules/health/MedicineArrives.js';
import { outbreakCard } from '../src/ui/views/OutbreakCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (opts, seed = 1) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'female', ...opts });
  return { engine, state };
};
const ids = (state) => epidemicsNow(state).map((e) => e.id);

const tests = {
  'epidemics on their dates and in their places'() {
    assert.deepEqual(ids(life({ countryId: 'FR', startYear: 1918 }).state), ['spanishFlu']);
    assert.deepEqual(ids(life({ countryId: 'AS', startYear: 1918 }).state), [], 'American Samoa kept it out');
    assert.ok(ids(life({ countryId: 'HT', startYear: 2011 }).state).includes('cholera2010'));
    assert.ok(ids(life({ countryId: 'LR', startYear: 2014 }).state).includes('ebola2014'));
    assert.ok(ids(life({ countryId: 'GB', startYear: 2009 }).state).includes('h1n1'));
    assert.ok(!ids(life({ countryId: 'GB', startYear: 2003 }).state).includes('sars'));
  },
  'the odds differ by country'() {
    const ws = life({ countryId: 'WS', startYear: 1918 }).state, fr = life({ countryId: 'FR', startYear: 1918 }).state;
    const flu = epidemicsNow(fr)[0];
    assert.ok(epidemicAttack(ws, flu) > epidemicAttack(fr, flu));
    assert.ok(epidemicCfr(ws, flu, 25) > 5 * epidemicCfr(fr, flu, 25));
    const covid = epidemicsNow(life({ countryId: 'PE', startYear: 2020 }).state).find((e) => e.id === 'covid');
    assert.ok(epidemicCfr(life({ countryId: 'PE', startYear: 2020 }).state, covid, 75) > epidemicCfr(life({ countryId: 'NZ', startYear: 2020 }).state, covid, 75) * 5);
  },
  'an epidemic already told as an episode is not asked about twice'() {
    const hk = life({ countryId: 'HK', startYear: 2003 }).state, tw = life({ countryId: 'TW', startYear: 2003 }).state;
    const sars = epidemicsNow(tw).find((e) => e.id === 'sars');
    assert.equal(epidemicPrompts(hk, sars), false);
    assert.equal(epidemicPrompts(tw, sars), true);
  },
  'COVID lockdowns by country'() {
    assert.match(lockdownText(life({ countryId: 'IN', startYear: 2020 }).state), /21 days/);
    assert.match(lockdownText(life({ countryId: 'SE', startYear: 2020 }).state), /did not lock down/);
    assert.equal(lockdownText(life({ countryId: 'MN', startYear: 2020 }).state), null);
  },
  'HIV belongs to its era and place'() {
    assert.equal(hivEra(life({ countryId: 'US', startYear: 1900 }).state), 0);
    assert.ok(hivEra(life({ countryId: 'ZA', startYear: 2000 }).state) > 20 * hivEra(life({ countryId: 'GB', startYear: 2000 }).state));
  },
  'sulfa drugs cut pneumonia deaths before penicillin'() {
    const pre = treatedAcuteDeath(life({ countryId: 'US', startYear: 1930 }).state, 'pneumonia');
    const sulfa = treatedAcuteDeath(life({ countryId: 'US', startYear: 1940 }).state, 'pneumonia');
    assert.ok(pre > sulfa && sulfa > 0);
  },
  'the pill and IVF arrive by country'() {
    assert.equal(pillYear(life({ countryId: 'JP', startYear: 1990 }).state), 1999);
    assert.equal(pillYear(life({ countryId: 'IE', startYear: 1970 }).state), 1979);
    assert.equal(ivfOpen(life({ countryId: 'US', startYear: 1979 }).state), false);
    assert.equal(ivfOpen(life({ countryId: 'GB', startYear: 1979 }).state), true);
    assert.equal(ivfOpen(life({ countryId: 'CR', startYear: 2005 }).state), false, 'Costa Rica banned it 2000–2016');
  },
  'a life through 1946–1962 in America meets polio and its vaccine, and medicine arriving'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1946 }, 3);
    for (let i = 0; i < 16 && state.character.alive; i++) { state.prompts = []; engine.ageUp(); }
    if (!state.character.alive) return;
    const seen = state.outbreaks.seen;
    assert.ok(seen.polioSummer || seen.polioPioneer || seen.salk1955, `polio moments: ${JSON.stringify(seen)}`);
    assert.ok(Object.keys(state.medicineArrives.known).length > 5);
    assert.ok(outbreakMoments().length > 40);
  },
  'the Health tab shows the odds of the outbreak'() {
    const html = outbreakCard(life({ countryId: 'GB', startYear: 1918 }).state);
    assert.match(html, /Spanish flu/);
    assert.match(html, /will catch it/);
    assert.doesNotMatch(html, /undefined|NaN/);
    assert.equal(outbreakCard(life({ countryId: 'GB', startYear: 1975 }).state), '');
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.stack.split('\n').slice(0, 4).join('\n  ')}`); }
}
if (failed) process.exit(1);
