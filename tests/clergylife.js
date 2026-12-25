/**
 * Clergy life (community/ClergyLife.js, ClergyCalling.js): women's ordination by church and
 * year, the patron's living, the abuse inquiries as they broke, missions by era and society,
 * broadcasting, and the state's imams.
 *
 *   node tests/clergylife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire, applicationEligibility, levelCheck } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { womenAdmitted } from '../src/modules/career/WorkByEra.js';
import { ClergyLifeModule, clergyLifeSummary } from '../src/modules/community/ClergyLife.js';
import { missionFields, societyFor, mediumFor, inquiriesFor } from '../src/modules/community/ClergyCalling.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { clergyLifeCard } from '../src/ui/views/ClergyLifeCard.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life of the given faith, `age` years old in `year`. */
function life({ countryId = 'US', gender = 'male', traditionId, year, age = 40 }, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, gender, startYear: year - age });
  state.character.age = age;
  state.legal.record = [];
  state.prompts = [];
  state.people.list = state.people.list.filter((p) => p.relation !== 'spouse');
  state.community.faith = { traditionId, congregation: 'Test House', attendance: 'devout', devoutYears: 10, joinedAge: 0, raised: true, role: null };
  assert.equal(yearNow(state), year);
  return { engine, state, ctx: engine.context() };
}
const job = (engine, professionId, levelId) => {
  const p = getProfession(professionId);
  const j = hire(engine.context(), { professionId, levelId, employer: createEmployer(new Random(1), engine.state, p, engine.state.character.regionId) });
  engine.state.prompts = [];
  return j;
};
const year = (engine) => ClergyLifeModule.onAgeUp(engine.context());

const tests = {
  'women rabbis from 1972 (Reform) and 1985 (Conservative); Nigeria ordains no women priests'() {
    const early = life({ gender: 'female', traditionId: 'reformJewish', year: 1965 });
    const r = applicationEligibility(early.state, 'clergy');
    assert.equal(r.ok, false);
    assert.match(r.reason, /1972/);
    const later = life({ gender: 'female', traditionId: 'reformJewish', year: 1980 });
    assert.ok(!/ordain women/.test(applicationEligibility(later.state, 'clergy').reason ?? ''), 'open by 1980');
    const cons = life({ gender: 'female', traditionId: 'conservativeJewish', year: 1980 });
    assert.match(applicationEligibility(cons.state, 'clergy').reason ?? '', /1985/);
    const st = { character: { countryId: 'NG', gender: 'female', birthYear: 1970, age: 40 } };
    assert.equal(womenAdmitted(st, getProfession('anglicanClergy')), 9999);
  },
  'a woman archdeacon in England can be made a bishop only from 2015'() {
    setCurrentCountry('GB');
    try {
      const { engine, state } = life({ countryId: 'GB', gender: 'female', traditionId: 'anglican', year: 2010 });
      job(engine, 'anglicanClergy', 'archdeacon');
      const suffragan = getProfession('anglicanClergy').levels.find((l) => l.id === 'suffragan');
      assert.ok(levelCheck(state, suffragan).missing.some((m) => /women bishops \(from 2015\)/.test(m)));
      const later = life({ countryId: 'GB', gender: 'female', traditionId: 'anglican', year: 2016 });
      job(later.engine, 'anglicanClergy', 'archdeacon');
      assert.ok(!levelCheck(later.state, suffragan).missing.some((m) => /women bishops/.test(m)));
    } finally { setCurrentCountry('US'); }
  },
  'a Victorian curate buys the next presentation and is instituted to a living'() {
    setCurrentCountry('GB');
    try {
      const { engine, state } = life({ countryId: 'GB', traditionId: 'anglican', year: 1880, age: 30 }, 7);
      const j = job(engine, 'anglicanClergy', 'curate');
      j.yearsInLevel = 3;
      state.finances.cash = 1e7;
      let q = null;
      for (let i = 0; i < 30 && !q; i++) {
        state.clergyLife = { seen: {}, standing: 50, living: null, broadcast: null, contractDue: null };
        state.prompts = [];
        year(engine);
        q = state.prompts.find((p) => p.type === 'clergyLife.living');
        if (!q) state.world.seed = (state.world.seed ?? 1) + 1;
      }
      assert.ok(q, 'offered a living');
      assert.ok(q.options.some((o) => o.id === 'buy'), 'the next presentation could be sold before 1898');
      engine.resolvePrompt(q.id, 'buy');
      assert.equal(state.career.job.levelId, 'vicar');
      assert.ok(state.clergyLife.living);
      assert.ok(clergyLifeSummary(state).living.tithe, 'the tithe rentcharge');
      assert.match(clergyLifeCard(state), /Parish &amp; Ministry|Parish & Ministry/);
    } finally { setCurrentCountry('US'); }
  },
  'the Ryan Report reaches an Irish parish priest in 2009, once'() {
    setCurrentCountry('IE');
    try {
      const { engine, state } = life({ countryId: 'IE', traditionId: 'catholic', year: 2009 });
      job(engine, 'catholicClergy', 'pastor');
      year(engine);
      const q = state.prompts.find((p) => p.type === 'clergyLife.inquiry');
      assert.ok(q, 'asked what to say');
      engine.resolvePrompt(q.id, 'name');
      assert.ok(state.clergyLife.standing > 50);
      assert.ok(inquiriesFor('catholic', 'IE', 2009).length === 2, 'Ryan and Murphy');
      assert.equal(inquiriesFor('catholic', 'US', 2009).length, 0);
    } finally { setCurrentCountry('US'); }
  },
  'missions by era: China closed after 1950; the societies of each church and year'() {
    assert.ok(missionFields('catholic', 'IE', 1930).includes('CN'));
    assert.ok(!missionFields('catholic', 'IE', 1960).includes('CN'));
    assert.ok(!missionFields('mainline', 'US', 1943).includes('JP'), 'closed in the Pacific War');
    assert.equal(societyFor('baptist', 'US', 2000), 'the International Mission Board');
    assert.equal(societyFor('baptist', 'US', 1900), 'the Foreign Mission Board of the Southern Baptist Convention');
    assert.match(societyFor('catholic', 'US', 1950), /Maryknoll/);
    assert.equal(societyFor('reformJewish', 'US', 1950), null, 'no missionary societies');
  },
  'a preacher goes on the air: satellite in 1985 America; no airtime for sale in 1970 Britain'() {
    const { engine, state } = life({ traditionId: 'evangelical', year: 1985 });
    job(engine, 'clergy', 'minister');
    state.finances.cash = 1e6;
    engine.dispatch('clergyLife.broadcast');
    assert.equal(state.clergyLife.broadcast?.medium, 'satellite');
    assert.equal(mediumFor('GB', 1970), null);
    assert.equal(mediumFor('US', 1930), 'radio');
    const cash = state.finances.cash;
    state.character.age += 1;
    year(engine);
    assert.ok(state.finances.cash > cash, 'gifts came in');
  },
  'a Turkish imam is a civil servant of the Diyanet, and the call to prayer was in Turkish 1932–50'() {
    setCurrentCountry('TR');
    try {
      const { engine, state } = life({ countryId: 'TR', traditionId: 'sunni', year: 1940 });
      job(engine, 'clergy', 'minister');
      year(engine);
      const text = JSON.stringify(state.log);
      assert.match(text, /Diyanet/);
      assert.match(text, /Turkish, not Arabic/);
      assert.equal(clergyLifeSummary(state).stateImam.body.includes('Diyanet'), true);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
