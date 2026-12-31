/**
 * Fixes from the content sweep: the Home view with no mortgages to quote (China before 1998), an
 * acting-up offer answered after a change of trade, a crisis answered after leaving office, four
 * anachronisms, and the Chamber tab folded for those it doesn't concern.
 *
 *   node tests/sweepfixes.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire, promote } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { AdvancementModule } from '../src/modules/career/Advancement.js';
import { GovernmentDeskModule } from '../src/modules/politics/GovernmentDesk.js';
import { laterLifeTick } from '../src/modules/people/LaterLife.js';
import { HOLIDAYS } from '../src/modules/community/Holidays.js';
import { ACTIVITIES, womanDoctorShare } from '../src/modules/life/Activities.js';
import { setEraYear, setEraState, periodText } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { setFolds } from '../src/ui/Components.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1950, age = 30, seed = 3 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.character.age = age; state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
function employ(state, ctx, professionId, levelId, seed = 3) {
  const employer = createEmployer(new Random(seed), state, getProfession(professionId), state.character.regionId);
  employer.size = 'large';
  hire(ctx, { professionId, levelId, employer });
  state.prompts = [];
  return state.career.job;
}

const tests = {
  'China before 1998: the Home view lists houses for cash, without throwing'() {
    try {
      const { engine, state } = life({ countryId: 'CN', startYear: 1872, age: 22 });
      for (let i = 0; i < 2; i++) { state.prompts = []; engine.ageUp(); }
      state.prompts = [];
      state.housing.listings = [{ id: 'l1', type: 'starter', regionId: state.character.regionId, price: 20000, condition: 70 }];
      const html = VIEWS.home(state, {});
      assert.match(html, /Cash only here/);
    } finally { setCurrentCountry('US'); }
  },
  'an acting-up offer answered after a change of job does nothing, and an old one lapses'() {
    try {
      const { state, ctx } = life({ age: 40 });
      Object.assign(state.stats, { smarts: 85, health: 90 });
      state.education.degrees.push({ type: 'bachelor', programId: 'bachelor', major: 'business', year: 22 }, { type: 'professional', programId: 'jd', major: 'law', year: 25 });
      const old = employ(state, ctx, 'corporate', 'srAnalyst');
      const offer = { levelId: 'specialist', title: 'Specialist', professionId: old.professionId, employer: old.employer.name };
      const job = employ(state, ctx, 'law', 'senior', 5);
      AdvancementModule.resolvers.acting(ctx, offer, 'accept');
      assert.equal(job.acting ?? null, null, 'not acting in a post at the old job');
      // A save from before the fix: an acting rung from another ladder.
      job.acting = { levelId: 'specialist', title: 'Specialist', until: state.character.age };
      assert.doesNotThrow(() => AdvancementModule.onAgeUp(ctx));
      assert.equal(state.career.job.professionId, 'law');
      assert.equal(promote(ctx, 'noSuchRung'), false, 'a rung not on this ladder promotes to nothing');
    } finally { setCurrentCountry('US'); }
  },
  'a crisis answered after leaving office is the successor\'s'() {
    try {
      const { state, ctx } = life({ countryId: 'PL', startYear: 1850, age: 50 });
      state.politics.office = null;
      state.politics.desk = { groups: {}, crisis: { id: 'strike', act: 2 }, relations: {}, deals: [], legacy: [] };
      assert.doesNotThrow(() => GovernmentDeskModule.resolvers.crisis(ctx, { id: 'strike', worked: true }, 'credit'));
      assert.equal(state.politics.desk.crisis, null);
      assert.equal(state.politics.desk.legacy.length, 0);
    } finally { setCurrentCountry('US'); }
  },
  'no personal alarm pendant before 1980; a handrail and a neighbour instead'() {
    for (const [year, alarm] of [[1900, false], [1990, true]]) {
      const { state, ctx } = life({ startYear: year - 75, age: 75 });
      state.character.age = 75;
      for (let n = 0; n < 60 && !state.prompts.some((p) => p.title === 'A Fall'); n++) { state.prompts = []; state.character.age = 75 + (n % 20); laterLifeTick(ctx); }
      const fall = state.prompts.find((p) => p.title === 'A Fall');
      assert.ok(fall, `a fall in ${year}`);
      assert.equal(fall.options.some((o) => o.id === 'alarm'), alarm, `alarm offered in ${year}?`);
      assert.equal(fall.options.some((o) => o.id === 'rails'), !alarm);
    }
  },
  'Taiwan\'s All-out Defense Mobilization reserve only from 2022'() {
    const { state } = life({ countryId: 'TW', startYear: 1930, age: 30 });
    try {
      for (const [y, re] of [[1960, /Armed Forces reserve/], [2023, /All-out Defense Mobilization reserve/]]) {
        setEraState(state); setEraYear(y);
        assert.match(periodText('You were discharged into the All-out Defense Mobilization reserve.'), re, String(y));
      }
    } finally { setEraYear(null); setEraState(null); setCurrentCountry('US'); }
  },
  'Diwali abroad: no phone call home in 1888'() {
    const { state } = life({ countryId: 'GB', startYear: 1860, age: 28 });
    state.character.religion = 'hindu';
    const note = (y) => HOLIDAYS.diwali.note(state, y, 'GB');
    assert.doesNotMatch(note(1888), /phone/);
    assert.match(note(2000), /phone call home/);
    setCurrentCountry('US');
  },
  'activity outcomes speak of their day: no gym or woman doctor in 1850'() {
    try {
      const run = (id, year, gender = 'male') => {
        const { state, ctx } = life({ startYear: year - 30, age: 30 });
        state.character.gender = gender;
        const lines = new Set();
        for (let a = 30; a < 60; a++) { state.character.age = a; lines.add(ACTIVITIES.find((x) => x.id === id).run(ctx)); }
        return [...lines].join(' | ');
      };
      assert.doesNotMatch(run('gym', 1850), /gym|training block/i);
      assert.doesNotMatch(run('doctor', 1850), /\bshe\b|checkup/);
      assert.match(run('salon', 1850, 'female'), /hair/);
      assert.doesNotMatch(run('salon', 1850, 'female'), /barber/);
      assert.match(run('gym', 2010), /gym/);
      const { state } = life({ startYear: 1820, age: 30 });
      assert.equal(womanDoctorShare(state), 0);
    } finally { setCurrentCountry('US'); }
  },
  'the Chamber tab folds the seating chart for those not in politics'() {
    try {
      const { engine, state } = life({ countryId: 'GB', startYear: 1960, age: 30 });
      for (let i = 0; i < 2; i++) { state.prompts = []; engine.ageUp(); }
      state.prompts = [];
      setFolds({});
      const outside = VIEWS.chamber(state);
      state.politics.office = { id: 'gb_mp', startAge: 28 };
      const inside = VIEWS.chamber(state);
      setFolds(null);
      assert.ok(!/<circle/.test(outside), 'no seat dots drawn for an outsider');
      assert.ok(outside.length < 12000, `outsider's chamber ${outside.length} chars`);
      assert.ok(inside.length > outside.length * 2, `member sees the chart (${inside.length})`);
    } finally { setFolds(null); setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
