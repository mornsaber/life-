/**
 * Fraud from below: Ponzi's 1920 boom, Madoff's collapse and the trustee's clawback, the
 * shareholders of Enron, insider trading by the law of the year, and dated whistleblower laws.
 *
 *   node tests/fraudyears.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { fitsEra } from '../src/modules/world/Eras.js';
import { FraudYearsModule, SCHEMES, COLLAPSES, insiderLaw } from '../src/modules/crime/FraudYears.js';
import { CASES } from '../src/modules/law/BigCases.js';
import { regulatorsHere } from '../src/modules/crime/WhiteCollar.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', born = 1960, age = 40, cash = 50000, regionId } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: born });
  state.character.age = age; state.legal.record = []; state.prompts = [];
  if (regionId) state.character.regionId = regionId;
  state.finances.cash = cash;
  return { engine, state };
}
const tick = (engine) => FraudYearsModule.onAgeUp(engine.context());
const lines = (state) => state.log.flatMap((b) => b.entries ?? []).map((e) => e.text);

const tests = {
  'a Bostonian in 1920 is offered Ponzi\'s notes; a Chicagoan is not'() {
    const { engine, state } = life({ born: 1880, age: 40, regionId: 'boston' });
    let q;
    for (let i = 0; i < 12 && !q; i += 1) { state.fraudYears.seen = []; tick(engine); q = state.prompts.find((p) => p.type === 'fraudYears.scheme'); }
    assert.ok(q, 'offered');
    assert.equal(q.data.id, 'ponzi1920');
    const far = life({ born: 1880, age: 40, regionId: 'chicago' });
    for (let i = 0; i < 12; i += 1) { far.state.fraudYears.seen = []; tick(far.engine); }
    assert.ok(!far.state.prompts.some((p) => p.data?.id === 'ponzi1920'));
  },
  'Madoff: money in by 2007, gone in December 2008, part of it back years later'() {
    const { engine, state } = life({ born: 1950, age: 56, cash: 4000000 });
    let q;
    for (let i = 0; i < 20 && !q; i += 1) { state.fraudYears.seen = []; tick(engine); q = state.prompts.find((p) => p.type === 'fraudYears.scheme'); }
    assert.equal(q?.data.id, 'madoff2008');
    engine.resolvePrompt(q.id, 'in');
    const stake = state.fraudYears.stakes.madoff2008;
    assert.ok(stake && stake.amount > 0);
    state.character.age = 58; tick(engine);
    assert.ok(lines(state).some((t) => /11 December 2008/.test(t)));
    const cash = state.finances.cash;
    state.character.age = 66; tick(engine);
    assert.ok(state.finances.cash > cash, 'the trustee paid something back');
  },
  'shareholders lose a slice of their stocks to Enron in 2001 (sometimes)'() {
    let hit = 0;
    for (let seed = 1; seed <= 12; seed += 1) {
      const { engine, state } = life({ born: 1950, age: 51 });
      state.world.seed = seed; state.fraudYears.seed = undefined;
      state.investing.holdings.energy = { value: 100000, basis: 80000, lastBuyAge: 40 };
      tick(engine);
      if (state.investing.holdings.energy.value < 100000) hit += 1;
    }
    assert.ok(hit > 0 && hit < 12, `hit ${hit}/12`);
  },
  'insider trading: legal, grey or a crime by the year and country'() {
    assert.equal(insiderLaw('US', 1925), 'legal');
    assert.equal(insiderLaw('US', 1950), 'grey');
    assert.equal(insiderLaw('US', 1970), 'crime');
    assert.equal(insiderLaw('GB', 1975), 'legal');
    assert.equal(insiderLaw('GB', 1985), 'crime');
    assert.equal(insiderLaw('DE', 1990), 'grey');
    assert.equal(insiderLaw('JP', 1985), 'legal');
    assert.equal(insiderLaw('NL', 1995), 'crime');
  },
  'regulators and whistleblower awards by year'() {
    const at = (countryId, y) => regulatorsHere(life({ countryId, born: y - 40 }).state);
    assert.equal(at('US', 1925).markets, 'the state securities commissioner');
    assert.equal(at('US', 1990).markets, 'the SEC');
    assert.equal(at('US', 1990).award, null);
    assert.ok(at('US', 2015).award);
    assert.equal(at('GB', 2005).markets, 'the Financial Services Authority');
    assert.equal(at('GB', 2020).markets, 'the Financial Conduct Authority');
    assert.equal(at('DE', 1990).markets.includes('BaFin'), false);
    setCurrentCountry('US');
  },
  'every line fits its era'() {
    const lives = {};
    const check = (countryId, y, texts) => {
      const state = (lives[countryId] ??= life({ countryId }).state);
      state.character.birthYear = y - state.character.age;
      for (const t of texts.filter((x) => typeof x === 'string')) assert.ok(fitsEra(state, t), `${y} ${countryId}: ${t}`);
    };
    for (const s of Object.values(SCHEMES)) {
      const state = (lives.US ??= life().state);
      check('US', s.offer[0], [typeof s.text === 'function' ? s.text(state) : s.text, s.earlyText]);
      check('US', s.falls, [s.fallText]);
    }
    for (const c of Object.values(COLLAPSES)) check(c.cc[0], c.year, [c.text, c.recover?.text]);
    for (const c of Object.values(CASES)) check(c.cc[0], c.join[0], [c.text, ...c.progress, ...Object.values(c.outcome)]);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
