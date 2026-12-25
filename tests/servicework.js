/**
 * Modern service work: the platform rulings (Uber v Aslam, the Ley Rider), zero-hours contracts
 * (Britain; New Zealand's 2016 ban), the maid under the kafala, and the au pair year.
 *
 *   node tests/servicework.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { ServiceWorkModule } from '../src/modules/career/ServiceWork.js';
import { AuPairModule, auPairOptions } from '../src/modules/world/AuPair.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 2021, age = 30, gender = 'female', seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, gender });
  state.character.gender = gender;
  state.character.age = age; state.legal.record = []; state.prompts = [];
  if (state.career.job) state.career.job = null;
  return { engine, state, ctx: engine.context() };
}
const logText = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text)).join('\n');
const expenses = (state, re) => state.finances.ledger.expenses.filter((e) => re.test(e.reason));
const incomes = (state, re) => state.finances.ledger.income.filter((e) => re.test(e.source));
function job(ctx, state, professionId, levelId) {
  const p = getProfession(professionId);
  hire(ctx, { professionId, levelId: levelId ?? p.levels[0].id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
  return state.career.job;
}

const tests = {
  'Uber v Aslam: a British rideshare driver in 2021 gets the ruling and holiday pay'() {
    const { state, ctx } = life({ countryId: 'GB', year: 2021 });
    state.gig.active = { gigId: 'rideshare', hours: 'full', rating: 4.9, since: 28 };
    state.gig.lastYear = { gross: 40000, expenses: 15000, net: 25000 };
    ServiceWorkModule.onAgeUp(ctx);
    assert.match(logText(state), /Uber v Aslam/);
    assert.match(logText(state), /Uber came to London in 2012/);
    assert.equal(incomes(state, /Holiday pay/)[0]?.amount, 3000, 'holiday pay earned');
    setCurrentCountry('US');
  },
  'before the ruling, nothing; a Spanish rider is an employee after the Ley Rider'() {
    const early = life({ countryId: 'GB', year: 2019 });
    early.state.gig.active = { gigId: 'rideshare', hours: 'side', rating: 4.9, since: 28 };
    early.state.gig.lastYear = { gross: 10000, expenses: 3000, net: 7000 };
    ServiceWorkModule.onAgeUp(early.ctx);
    assert.doesNotMatch(logText(early.state), /Aslam/);
    const { state, ctx } = life({ countryId: 'ES', year: 2022 });
    state.gig.active = { gigId: 'delivery', hours: 'full', rating: 4.9, since: 28 };
    state.gig.lastYear = { gross: 20000, expenses: 6000, net: 14000 };
    ServiceWorkModule.onAgeUp(ctx);
    assert.match(logText(state), /Glovo/);
    assert.match(logText(state), /Ley Rider/);
    setCurrentCountry('US');
  },
  'zero hours: a British care worker loses shifts; New Zealand\'s 2016 ban ends it'() {
    const { state, ctx } = life({ countryId: 'GB', year: 2016 });
    const j = job(ctx, state, 'caregiving');
    j.zeroHours = true;
    ServiceWorkModule.onAgeUp(ctx);
    assert.ok(expenses(state, /zero-hours/).length, 'shifts not offered');
    assert.match(logText(state), /zero hours/);
    const nz = life({ countryId: 'NZ', year: 2017 });
    const k = job(nz.ctx, nz.state, 'caregiving');
    k.zeroHours = true;
    ServiceWorkModule.onAgeUp(nz.ctx);
    assert.equal(k.zeroHours, false);
    assert.match(logText(nz.state), /New Zealand banned zero-hours/);
    // An American job is never on one.
    const us = life({ countryId: 'US', year: 2010 });
    const u = job(us.ctx, us.state, 'caregiving');
    ServiceWorkModule.onAgeUp(us.ctx);
    assert.ok(!u.zeroHours);
    assert.match(logText(us.state), /companions/);
  },
  'a maid under the kafala: the reforms, the house, and the run to the shelter'() {
    const { state, ctx, engine } = life({ countryId: 'SA', year: 2012, age: 28 });
    job(ctx, state, 'domesticService');
    if (!state.career.job) return; // no domestic service ladder here and now
    state.contract = { id: 'kafala', home: 'PH', to: 'SA', since: 2011, ends: 30, renewals: 0 };
    let asked = null;
    for (let i = 0; i < 80 && !asked; i++) {
      state.prompts = [];
      ServiceWorkModule.onAgeUp(ctx);
      asked = state.prompts.find((p) => p.type === 'serviceWork.runaway');
      state.world.seed = (state.world.seed ?? 1) + 1;
    }
    assert.match(logText(state), /ILO adopted Convention 189/);
    assert.ok(asked, 'the house, sooner or later');
    engine.resolvePrompt(asked.id, 'shelter');
    assert.equal(state.contract.ends, state.character.age, 'the contract ends now');
    setCurrentCountry('US');
  },
  'the au pair year: who can go where, the year abroad and home again'() {
    const { state, engine } = life({ countryId: 'ES', year: 1995, age: 20 });
    assert.ok(auPairOptions(state).includes('GB') && auPairOptions(state).includes('US'));
    const us = life({ countryId: 'US', year: 1980, age: 20 });
    assert.ok(!auPairOptions(us.state).includes('US') && auPairOptions(us.state).includes('FR'));
    setCurrentCountry('ES');
    let offer = null;
    for (let i = 0; i < 60 && !offer; i++) {
      state.prompts = []; state.auPair = null;
      AuPairModule.onAgeUp(engine.context());
      offer = state.prompts.find((p) => p.type === 'auPair.offer');
      state.world.seed = (state.world.seed ?? 1) + 1;
    }
    assert.ok(offer, 'an au pair offer');
    const to = offer.data.to;
    engine.resolvePrompt(offer.id, 'go');
    assert.equal(state.character.countryId ?? 'US', to);
    assert.ok(state.auPair.active);
    state.character.age += 1;
    state.prompts = [];
    AuPairModule.onAgeUp(engine.context());
    const end = state.prompts.find((p) => p.type === 'auPair.end');
    assert.ok(end, 'the year is up');
    engine.resolvePrompt(end.id, 'home');
    assert.equal(state.character.countryId, 'ES');
    assert.equal(state.auPair.active, false);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
