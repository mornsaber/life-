/**
 * Cosmetic surgery by era: what was on offer when and where, what it cost, what went wrong,
 * medical tourism, the PIP scandal and the agent's suggestion.
 *
 *   node tests/cosmeticsurgery.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { menu, canHave, procName, abroadFor, costOf, undergo, risk, CosmeticSurgeryModule } from '../src/modules/health/CosmeticSurgery.js';
import { lifestyleTab } from '../src/ui/views/HealthView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ year = 2005, countryId = 'US', age = 30, gender = null, seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age;
  state.character.birthYear = year - age;
  if (gender) state.character.gender = gender;
  state.prompts = [];
  state.finances.cash = 500000;
  state.stats.looks = 50;
  return { engine, state, ctx: engine.context() };
}
/** A dice that rolls true only for chances at least `at` (so tiny death odds never fire). */
const dice = (at) => ({ chance: (p) => p >= at, int: (a) => a, float: (a) => a, pick: (xs) => xs[0] });
const ids = (state) => menu(state).map((r) => r.id);

const tests = {
  'the era decides what is on offer'() {
    try {
      let { state } = life({ year: 1890, countryId: 'US' });
      assert.deepEqual(ids(state), [], 'nothing cosmetic in 1890s America');
      ({ state } = life({ year: 1900, countryId: 'DE' }));
      assert.ok(ids(state).includes('rhinoplasty'), 'Jacques Joseph, Berlin 1898');
      ({ state } = life({ year: 2001, countryId: 'US' }));
      assert.ok(!canHave(state, 'botox').ok, 'FDA approval came in 2002');
      ({ state } = life({ year: 2001, countryId: 'CA' }));
      assert.ok(canHave(state, 'botox').ok, 'Health Canada, 2001');
      ({ state } = life({ year: 1981, countryId: 'US' }));
      assert.ok(!ids(state).includes('liposuction'), 'liposuction reached the US in 1982');
      ({ state } = life({ year: 1983, countryId: 'US' }));
      assert.ok(ids(state).includes('liposuction'));
    } finally { setCurrentCountry('US'); }
  },
  'names change with the times: saline only under the FDA moratorium, collagen before hyaluronic'() {
    try {
      let { state } = life({ year: 1995, countryId: 'US', gender: 'female' });
      assert.match(procName(state, 'breastAug'), /saline only/);
      assert.match(procName(state, 'fillers'), /Collagen/);
      assert.match(procName(state, 'hair'), /plugs/);
      ({ state } = life({ year: 2010, countryId: 'KR' }));
      assert.equal(procName(state, 'eyelids'), 'Double-eyelid surgery');
    } finally { setCurrentCountry('US'); }
  },
  'gates: age, sex, BMI, one operation a year'() {
    try {
      const { state, ctx } = life({ year: 2015, age: 30, gender: 'male' });
      assert.ok(!canHave(state, 'facelift').ok, 'too young for a facelift');
      assert.ok(!canHave(state, 'breastAug').ok);
      assert.ok(!canHave(state, 'bariatric').ok, 'BMI too low');
      state.health.lifestyle = { ...(state.health.lifestyle ?? {}), bmi: 41 };
      assert.ok(canHave(state, 'bariatric').ok);
      assert.equal(undergo(ctx, 'rhinoplasty', 'home', dice(1)), 'ok');
      assert.ok(!canHave(state, 'hair').ok, 'one operation a year');
      assert.ok(canHave(state, 'botox').ok, 'injections are not operations');
    } finally { setCurrentCountry('US'); }
  },
  'a good result: money spent, looks and a face job up; a bad one costs both'() {
    try {
      const { state, ctx } = life({ year: 2005 });
      state.career.job = { professionId: 'modelling', performance: 60 };
      const cash = state.finances.cash;
      assert.equal(undergo(ctx, 'rhinoplasty', 'home', dice(1)), 'ok');
      assert.ok(state.finances.cash < cash, 'paid');
      assert.ok(state.stats.looks > 50);
      assert.ok(state.career.job.performance > 60);
      const b = life({ year: 2005, seed: 7 });
      b.state.career.job = { professionId: 'acting', performance: 60 };
      assert.equal(undergo(b.ctx, 'rhinoplasty', 'home', dice(0.05)), 'botched');
      assert.ok(b.state.stats.looks < 50);
      assert.ok(b.state.career.job.performance < 60);
    } finally { setCurrentCountry('US'); }
  },
  'risks: worse before antibiotics, and a death is possible'() {
    try {
      const { state } = life({ year: 1925, countryId: 'DE' });
      const now = life({ year: 2020, countryId: 'DE' });
      assert.ok(risk(state, 'rhinoplasty').infection > risk(now.state, 'rhinoplasty').infection);
      assert.ok(risk(state, 'rhinoplasty').death > risk(now.state, 'rhinoplasty').death);
      assert.equal(undergo(now.ctx, 'rhinoplasty', 'home', dice(0)), 'died');
      assert.equal(now.state.character.alive, false);
    } finally { setCurrentCountry('US'); }
  },
  'medical tourism: Istanbul hair transplants, cheaper than at home'() {
    try {
      const { state, ctx } = life({ year: 2016, countryId: 'GB', gender: 'male' });
      const d = abroadFor(state, 'hair');
      assert.equal(d?.id, 'TR');
      assert.ok(costOf(state, 'hair', 'TR') < costOf(state, 'hair'));
      assert.ok(risk(state, 'hair', 'TR').infection > risk(state, 'hair').infection, 'aftercare at a distance');
      assert.equal(undergo(ctx, 'hair', 'TR', dice(1)), 'ok');
      const early = life({ year: 2005, countryId: 'GB', gender: 'male' });
      assert.notEqual(abroadFor(early.state, 'hair')?.id, 'TR', 'not yet a destination');
      const us = life({ year: 1997, countryId: 'US' });
      assert.equal(abroadFor(us.state, 'lasik')?.id, 'CA', 'Americans went to Canada for LASIK before 1999');
    } finally { setCurrentCountry('US'); }
  },
  'PIP implants: the 2010 recall asks what to do'() {
    try {
      const { engine, state, ctx } = life({ year: 2010, countryId: 'FR', gender: 'female' });
      state.cosmetic = { done: [], seen: {}, temp: 0, implant: { year: 2005, where: 'home', pip: true } };
      CosmeticSurgeryModule.onAgeUp(ctx);
      const q = state.prompts.find((p) => p.type === 'cosmetic.pip');
      assert.ok(q, 'asked');
      engine.resolvePrompt(q.id, 'remove');
      assert.ok(state.cosmetic.implant.removed);
    } finally { setCurrentCountry('US'); }
  },
  'botox wears off within the year'() {
    try {
      const { state, ctx } = life({ year: 2010 });
      undergo(ctx, 'botox', 'home', dice(1));
      assert.ok(state.stats.looks > 50);
      CosmeticSurgeryModule.onAgeUp(ctx);
      assert.equal(state.stats.looks, 50);
    } finally { setCurrentCountry('US'); }
  },
  'the card shows in the Lifestyle tab and books through one action'() {
    try {
      const { engine, state } = life({ year: 2010 });
      const html = lifestyleTab(state);
      assert.match(html, /Cosmetic Surgery/);
      engine.dispatch('cosmetic.book', 'laser');
      assert.equal(state.cosmetic.done.at(-1).id, 'laser');
      const old = life({ year: 1880 });
      assert.doesNotMatch(lifestyleTab(old.state), /Cosmetic Surgery/);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
