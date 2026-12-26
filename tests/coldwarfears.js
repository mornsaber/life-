/**
 * Cold War fears in daily life: the Cuban week, Protect and Survive and Threads, CND and
 * Greenham, loyalty oaths, Able Archer, the jammed radio, the open door, and the Stasi file.
 *
 *   node tests/coldwarfears.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { ColdWarFearsModule } from '../src/modules/world/ColdWarFears.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (year, cc = 'US', ageNow = 30, { seed = 2, cold = true, gender = null } = {}) => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - ageNow, ...(gender ? { gender } : {}) });
  state.character.age = ageNow;
  if (gender) state.character.gender = gender;
  state.prompts = [];
  state.era.events ??= {};
  if (cold) state.era.events.coldWar = { year: 1947 }; else delete state.era.events.coldWar;
  delete state.era.events.sovietCollapse;
  if (year > 1991 && cold) state.era.events.sovietCollapse = { year: 1991 };
  state.world.seed = seed;
  return { engine, state, ctx: engine.context() };
};
/** A professor's post, the real way (career/CareerEngine.js hire). */
const professor = ({ state, ctx }) => { state.career.job = null; hire(ctx, { professionId: 'university', levelId: 'assistant', employer: createEmployer(ctx.rng, state, getProfession('university'), state.character.regionId) }); assert.ok(state.career.job, 'hired'); };
const mine = (state) => state.prompts.find((p) => p.type?.startsWith('coldWarFears.'));
const logged = (state, re) => re.test(JSON.stringify(state.log ?? []));
/** Try a handful of worlds until one fires (the odds are per year). */
const someWorld = (make, test) => { for (let seed = 1; seed <= 60; seed++) { const w = make(seed); ColdWarFearsModule.onAgeUp(w.ctx); if (test(w.state)) return w; } return null; };

const tests = {
  'October 1962: an American adult chooses how to wait it out, and it is remembered'() {
    const { engine, state, ctx } = life(1962, 'US', 35);
    ColdWarFearsModule.onAgeUp(ctx);
    const p = mine(state);
    assert.equal(p?.type, 'coldWarFears.cuba');
    engine.resolvePrompt(p.id, 'stock');
    assert.ok(state.lived.some((l) => l.id === 'cw.cuba'));
    ColdWarFearsModule.onAgeUp(engine.context());
    assert.ok(!mine(state), 'only once');
  },
  'no missile crisis in a world without the Cold War, nor in 1963'() {
    const a = life(1962, 'US', 35, { cold: false });
    ColdWarFearsModule.onAgeUp(a.ctx);
    assert.ok(!mine(a.state));
    const b = life(1963, 'US', 35);
    ColdWarFearsModule.onAgeUp(b.ctx);
    assert.ok(b.state.prompts.every((p) => p.type !== 'coldWarFears.cuba'));
  },
  'Britain: Protect and Survive in 1980, Threads in 1984'() {
    const a = life(1980, 'GB', 30);
    ColdWarFearsModule.onAgeUp(a.ctx);
    assert.ok(logged(a.state, /Protect and Survive/));
    const b = life(1984, 'GB', 30);
    ColdWarFearsModule.onAgeUp(b.ctx);
    assert.ok(logged(b.state, /Threads/));
    const c = life(1984, 'US', 30);
    ColdWarFearsModule.onAgeUp(c.ctx);
    assert.ok(!logged(c.state, /Threads/), 'a BBC film');
  },
  'a CND member is asked to march from Aldermaston; Greenham asks women only'() {
    const w = someWorld((seed) => { const x = life(1960, 'GB', 25, { seed }); x.state.civic ??= {}; x.state.civic.activism = { cause: 'disarmament', influence: 5 }; return x; }, (s) => mine(s)?.type === 'coldWarFears.aldermaston');
    assert.ok(w, 'the march');
    w.engine.resolvePrompt(mine(w.state).id, 'march');
    assert.ok(w.state.lived.some((l) => l.id === 'cw.aldermaston'));
    const g = someWorld((seed) => { const x = life(1983, 'GB', 30, { seed, gender: 'female' }); x.state.civic ??= {}; x.state.civic.activism = { cause: 'disarmament', influence: 5 }; x.state.coldWarFears = { seen: { hydePark1983: 1983 } }; return x; }, (s) => mine(s)?.type === 'coldWarFears.greenham');
    assert.ok(g, 'the camp');
    const m = someWorld((seed) => { const x = life(1983, 'GB', 30, { seed, gender: 'male' }); x.state.civic ??= {}; x.state.civic.activism = { cause: 'disarmament', influence: 5 }; x.state.coldWarFears = { seen: { hydePark1983: 1983 } }; return x; }, (s) => mine(s)?.type === 'coldWarFears.greenham');
    assert.equal(m, null, 'only women stayed at Greenham');
  },
  'the loyalty oath: refuse and lose the job'() {
    const w = someWorld((seed) => { const x = life(1950, 'US', 40, { seed }); x.state.coldWarFears = { seen: { armyMcCarthy: 1 } }; professor(x); return x; }, (s) => mine(s)?.type === 'coldWarFears.loyalty');
    assert.ok(w, 'the oath');
    w.engine.resolvePrompt(mine(w.state).id, 'refuse');
    assert.equal(w.state.coldWarFears.loyalty, 'refuse');
    assert.equal(w.state.career.job, null, 'dismissed');
    const late = life(1960, 'US', 40);
    professor(late);
    for (let i = 0; i < 10; i++) ColdWarFearsModule.onAgeUp(late.ctx);
    assert.ok(!late.state.prompts.some((p) => p.type === 'coldWarFears.loyalty'), 'over by 1957');
  },
  'East Germany marks the life, and after 1991 the file can be read'() {
    const g = life(1975, 'DE', 30);
    g.state.character.regionId = 'leipzig';
    ColdWarFearsModule.onAgeUp(g.ctx);
    assert.equal(g.state.coldWarFears.gdr, true);
    const w = someWorld((seed) => { const x = life(1995, 'DE', 50, { seed }); x.state.coldWarFears = { seen: {}, gdr: true }; return x; }, (s) => mine(s)?.type === 'coldWarFears.file');
    assert.ok(w, 'the file');
    assert.match(mine(w.state).text, /Gauck/);
    w.engine.resolvePrompt(mine(w.state).id, 'apply');
    assert.equal(w.state.coldWarFears.stasiFile, 'apply');
    const early = life(1990, 'DE', 50);
    early.state.coldWarFears = { seen: {}, gdr: true };
    for (let i = 0; i < 6; i++) ColdWarFearsModule.onAgeUp(early.ctx);
    assert.ok(!early.state.prompts.some((p) => p.type === 'coldWarFears.file'), 'not before 1992');
  },
  'Able Archer surfaces only in 2015, for someone old enough in 1983'() {
    const w = someWorld((seed) => life(2015, 'GB', 60, { seed }), (s) => logged(s, /Able Archer/));
    assert.ok(w);
    const young = someWorld((seed) => life(2015, 'GB', 30, { seed }), (s) => logged(s, /Able Archer/));
    assert.equal(young, null);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); } finally { setCurrentCountry('US'); }
}
if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
