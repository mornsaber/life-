/**
 * Terrorism as lived events (world/TerrorYears.js): the day's news for the country it struck,
 * 9/11 for everyone, being nearby (trauma and injury through the health system, one prompt after),
 * the job on the day, and the rules that stayed.
 *
 *   node tests/terroryears.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { TerrorYearsModule, ATTACKS, SECURITY } from '../src/modules/world/TerrorYears.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, region, seed = 7) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 30, gender: 'female' });
  state.character.age = 30;
  if (region) state.character.regionId = region;
  state.prompts = [];
  const ctx = engine.context();
  assert.equal(yearNow(state), year);
  return { engine, state, ctx };
}
const logText = (state) => (state.log ?? []).flatMap((b) => b.entries ?? [b]).map((l) => l.text ?? '').join('\n');
const run = (ctx) => TerrorYearsModule.onAgeUp(ctx);

const tests = {
  'the data: unique ids, real years, countries listed'() {
    const ids = new Set();
    for (const e of [...ATTACKS, ...SECURITY]) {
      assert.ok(!ids.has(e.id), `duplicate ${e.id}`);
      ids.add(e.id);
      assert.ok(e.y >= 1900 && e.y <= 2026, e.id);
      assert.ok(e.cc.length > 0, e.id);
    }
    assert.equal(ATTACKS.find((e) => e.id === 'oklahomaCity').y, 1995);
    assert.equal(ATTACKS.find((e) => e.id === 'london05').y, 2005);
    assert.equal(ATTACKS.find((e) => e.id === 'bologna').y, 1980);
  },
  'September 11th in America: the day, the Era timeline, and the weeks after'() {
    const { state, ctx } = life('US', 2001, 'midcity');
    run(ctx);
    assert.match(logText(state), /2,977 killed/);
    assert.ok(state.lived.some((l) => l.id === 'terror.sept11' && l.year === 2001));
    const p = state.prompts.find((x) => x.type === 'terrorYears.after911');
    assert.ok(p, 'the weeks after');
    TerrorYearsModule.resolvers.after911(ctx, {}, 'blood');
    run(ctx);
    assert.equal((logText(state).match(/2,977/g) ?? []).length, 1, 'told once');
  },
  'September 11th abroad, and nothing for countries an attack did not strike'() {
    const gb = life('GB', 2001, 'london');
    run(gb.ctx);
    assert.match(logText(gb.state), /Sixty-seven of the dead were British/);
    assert.doesNotMatch(logText(gb.state), /2,977/);
    const fr = life('FR', 2004, 'paris');
    run(fr.ctx);
    assert.doesNotMatch(logText(fr.state), /Atocha/, 'Madrid is told in Spain');
    const es = life('ES', 2004, 'madrid');
    es.state.terrorYears = { seen: {}, near: {} };
    ATTACKS.find((e) => e.id === 'madrid04').cities.madrid = 0; // no chance of nearby here
    run(es.ctx);
    ATTACKS.find((e) => e.id === 'madrid04').cities.madrid = 0.04;
    assert.match(logText(es.state), /Atocha/);
    setCurrentCountry('US');
  },
  'nearby: trauma and an injury through the health system, then one prompt'() {
    const ev = ATTACKS.find((e) => e.id === 'london05');
    const was = { ...ev.cities, hurt: ev.hurt };
    ev.cities.london = 1; ev.hurt = 1;
    try {
      const { state, ctx } = life('GB', 2005, 'london');
      const before = state.health.trauma ?? 0;
      run(ctx);
      assert.ok(state.health.trauma > before, 'the shock reaches the health system');
      assert.ok(state.terrorYears.near.london05, 'remembered');
      const p = state.prompts.find((x) => x.type === 'terrorYears.after');
      assert.ok(p, 'afterwards');
      const t = state.health.trauma;
      TerrorYearsModule.resolvers.after(ctx, p.data, 'talk');
      assert.ok(state.health.trauma < t, 'talking helps');
    } finally {
      ev.cities.london = was.london; ev.hurt = was.hurt;
      setCurrentCountry('US');
    }
  },
  'the job: an American airline crew after 9/11'() {
    const { state, ctx } = life('US', 2001, 'chicago');
    const p = PROFESSIONS.flightAttendant;
    hire(ctx, { professionId: 'flightAttendant', levelId: p.levels[0].id, employer: createEmployer(new Random(4), state, p, state.character.regionId) });
    state.prompts = [];
    run(ctx);
    assert.match(logText(state), /furlough|pay cuts/);
  },
  'the rules: liquids in 2006, by country'() {
    const us = life('US', 2006, 'midcity');
    run(us.ctx);
    assert.match(logText(us.state), /3-1-1/);
    const gb = life('GB', 2006, 'manchester');
    run(gb.ctx);
    assert.match(logText(gb.state), /100 ml/);
    const jp = life('JP', 2006, 'osaka');
    run(jp.ctx);
    assert.doesNotMatch(logText(jp.state), /100 ml/, 'Japan followed in 2007');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
