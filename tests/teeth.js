/**
 * Your own teeth by era (health/Teeth.js): decay with the sugar of the day, brushing, fluoride
 * toothpaste and water; the dentist of the day (anaesthetic, drill, who pays); the 21st-birthday
 * full clearance in Britain; and the Teeth card.
 *
 *   node tests/teeth.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { sugarLevel, waterFluoride, fluoridePaste, anaesthetic, drill, dentalCover, chairOptions, decayRate, clearanceGiftDue, implantsOk, whiteningOk, teethOf, looksTarget, dentistHere } from '../src/modules/health/Teeth.js';
import { lifestyleTab } from '../src/ui/views/HealthView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (opts, seed = 1) => {
  setCurrentCountry(opts.countryId ?? 'US');
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'female', ...opts });
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
};
const at = (opts, age, seed) => {
  const l = life({ ...opts, startYear: opts.year - age }, seed);
  l.state.character.age = age;
  return l;
};

const tests = {
  'sugar rises through the 1800s and sweets rationing in Britain cuts it'() {
    const a = life({ countryId: 'GB', startYear: 1810 }).state;
    const b = at({ countryId: 'GB', year: 1935 }, 0).state;
    const war = at({ countryId: 'GB', year: 1948 }, 0).state;
    const after = at({ countryId: 'GB', year: 1955 }, 0).state;
    assert.ok(sugarLevel(a) < sugarLevel(b), 'more sugar by the 1930s');
    assert.ok(sugarLevel(war) < sugarLevel(after), 'sweets on the ration until 1953');
  },
  'fluoridated water: Grand Rapids 1945, Ireland by law, most of Europe never, the Dutch stop'() {
    assert.equal(waterFluoride(at({ countryId: 'US', year: 1940 }, 0).state), 0);
    assert.ok(waterFluoride(at({ countryId: 'US', year: 1990 }, 0).state) > 0.5);
    assert.ok(waterFluoride(at({ countryId: 'IE', year: 2000 }, 0).state) > 0.6);
    assert.equal(waterFluoride(at({ countryId: 'FR', year: 2000 }, 0).state), 0);
    assert.ok(waterFluoride(at({ countryId: 'NL', year: 1970 }, 0).state) > 0.3);
    assert.equal(waterFluoride(at({ countryId: 'NL', year: 1980 }, 0).state), 0);
    setCurrentCountry('US');
  },
  'fluoride toothpaste: Crest in America 1956, later in Britain'() {
    assert.equal(fluoridePaste(at({ countryId: 'US', year: 1955 }, 30).state), false);
    assert.equal(fluoridePaste(at({ countryId: 'US', year: 1960 }, 30).state), true);
    assert.equal(fluoridePaste(at({ countryId: 'GB', year: 1960 }, 30).state), false);
    const old = at({ countryId: 'GB', year: 1925 }, 20).state;
    const now = at({ countryId: 'GB', year: 2015 }, 20).state;
    assert.ok(decayRate(old) > decayRate(now) * 1.4, `${decayRate(old)} vs ${decayRate(now)}`);
    setCurrentCountry('US');
  },
  'the chair of the day: pain relief and the drill by era; implants and whitening only lately'() {
    assert.equal(anaesthetic(at({ countryId: 'US', year: 1835 }, 20).state).id, 'none');
    assert.equal(anaesthetic(at({ countryId: 'US', year: 1890 }, 30).state).id, 'cocaine');
    assert.equal(anaesthetic(at({ countryId: 'US', year: 1920 }, 30).state).id, 'novocain');
    assert.equal(anaesthetic(at({ countryId: 'US', year: 1960 }, 30).state).id, 'lidocaine');
    assert.match(drill(at({ countryId: 'US', year: 1880 }, 30).state), /treadle/);
    assert.match(drill(at({ countryId: 'US', year: 1980 }, 30).state), /air-turbine/);
    const s1970 = at({ countryId: 'US', year: 1970 }, 30).state;
    assert.equal(implantsOk(s1970), false);
    assert.equal(whiteningOk(s1970), false);
    assert.equal(implantsOk(at({ countryId: 'US', year: 2000 }, 30).state), true);
    assert.equal(dentistHere(at({ countryId: 'GB', year: 1850 }, 20).state), false);
  },
  'who pays: free NHS dentistry 1948, then charges; US out of pocket'() {
    const nhs = at({ countryId: 'GB', year: 1949 }, 30).state;
    assert.equal(dentalCover(nhs, 'clearance').share, 0);
    const later = at({ countryId: 'GB', year: 1960 }, 30).state;
    assert.ok(dentalCover(later, 'clearance').share > 0, 'denture charge from 1951');
    assert.equal(dentalCover(later, 'whiten').share, 1);
    const us = at({ countryId: 'US', year: 1950 }, 30).state;
    us.career.job = null;
    assert.equal(dentalCover(us, 'fill').share, 1);
    setCurrentCountry('US');
  },
  'a yearly visit: choose a treatment, pay, and the teeth change'() {
    const { engine, state } = at({ countryId: 'US', year: 1990 }, 30);
    state.finances.cash = 100000;
    state.teeth = { ...teethOf(state), decay: 60 };
    engine.dispatch('teeth.visit');
    const q = state.prompts.find((p) => p.type === 'teeth.chair');
    assert.ok(q, 'in the chair');
    assert.ok(q.options.some((o) => o.id === 'fill'));
    const before = state.finances.cash;
    engine.resolvePrompt(q.id, 'fill');
    assert.ok(state.teeth.decay <= 10);
    assert.ok(state.teeth.fillings > 0);
    assert.ok(state.finances.cash < before, 'paid the dentist');
    engine.dispatch('teeth.visit');
    assert.equal(state.prompts.filter((p) => p.type === 'teeth.chair').length, 0, 'once a year');
  },
  'decay and lost teeth over years without a dentist, 1900s Britain'() {
    const { engine, state } = at({ countryId: 'GB', year: 1905 }, 6, 4);
    state.teeth = { ...teethOf(state), brush: 'rarely' };
    for (let i = 0; i < 20 && state.character.alive; i++) { state.prompts = []; engine.ageUp(); }
    assert.ok(state.teeth.missing > 0 || state.teeth.decay >= 50, JSON.stringify(state.teeth));
    assert.ok(looksTarget(state) <= 0);
  },
  'the 21st-birthday full clearance (Britain, before the 1960s), not in modern America'() {
    const gb = at({ countryId: 'GB', year: 1935 }, 21).state;
    assert.equal(clearanceGiftDue(gb), 'birthday');
    const us = at({ countryId: 'US', year: 1935 }, 21).state;
    assert.equal(clearanceGiftDue(us), null);
    const { engine, state } = at({ countryId: 'GB', year: 1935 }, 20);
    state.prompts = [];
    engine.ageUp();
    const q = state.prompts.find((p) => p.type === 'teeth.gift');
    assert.ok(q, 'offered at 21');
    engine.resolvePrompt(q.id, 'yes');
    assert.equal(state.teeth.dentures, 'full');
    assert.ok(chairOptions(state).length >= 1);
    setCurrentCountry('US');
  },
  'the Teeth card on the Lifestyle tab'() {
    const { state } = at({ countryId: 'US', year: 1995 }, 25);
    const html = lifestyleTab(state);
    assert.match(html, /Teeth/);
    assert.match(html, /teeth\.visit/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
