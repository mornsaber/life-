/**
 * Women at work (career/WomenAtWork.js, EraPay.js, WorkByEra.js): hiding a marriage under a bar,
 * the employers' own bars (London's teachers, the BBC, America's big offices), the laws in their
 * year, harassment before the law, and policewomen kept from promotion.
 *
 *   node tests/womenatwork.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire, levelCheck } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { marriageBar } from '../src/modules/career/EraPay.js';
import { WomenAtWorkModule } from '../src/modules/career/WomenAtWork.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function worker(countryId, year, professionId, { size = 'large', regionId = null, employerName = null, age = 28 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, gender: 'female' });
  state.character.age = age;
  state.legal.record = [];
  state.prompts = [];
  if (regionId) state.character.regionId = regionId;
  state.people.list = state.people.list.filter((p) => p.relation !== 'spouse');
  assert.equal(yearNow(state), year);
  let job = null;
  if (professionId) {
    const p = getProfession(professionId);
    const employer = createEmployer(new Random(5), state, p, state.character.regionId);
    employer.size = size;
    if (employerName) employer.name = employerName;
    job = hire(engine.context(), { professionId, levelId: p.levels[0].id, employer });
  }
  state.prompts = [];
  return { engine, state, ctx: engine.context(), job };
}
function marry(engine, state) {
  const spouse = { id: 'spouse-test', firstName: 'Sam', lastName: 'X', gender: 'male', relation: 'spouse', alive: true, ageOffset: 1, relationship: 80 };
  state.people.list.push(spouse);
  engine.context().emit('people:married', { personId: spouse.id });
}
const logged = (state, re) => state.log.some((y) => y.entries.some((e) => re.test(e.text)));
const done = () => setCurrentCountry('US');

const tests = {
  'London\'s teachers keep their posts from 1935; elsewhere the bar runs to 1944'() {
    const london = worker('GB', 1938, 'education', { regionId: 'london' });
    assert.equal(marriageBar(london.state, getProfession('education'), london.job), null);
    const leeds = worker('GB', 1938, 'education', { regionId: 'manchester' });
    assert.match(marriageBar(leeds.state, getProfession('education'), leeds.job)?.what ?? '', /teaching/);
    const early = worker('GB', 1930, 'education', { regionId: 'london' });
    assert.match(marriageBar(early.state, getProfession('education'), early.job)?.what ?? '', /London County Council/);
    done();
  },
  'the BBC and America\'s big offices had bars of their own'() {
    const bbc = worker('GB', 1936, 'journalism', { employerName: 'BBC' });
    assert.match(marriageBar(bbc.state, getProfession('journalism'), bbc.job)?.what ?? '', /BBC/);
    const pool = worker('US', 1935, 'typingPool', { size: 'enterprise' });
    assert.match(marriageBar(pool.state, getProfession('typingPool'), pool.job)?.what ?? '', /company/);
    assert.equal(marriageBar(pool.state, getProfession('typingPool')), null, 'not a bar on hiring everywhere');
    const small = worker('US', 1935, 'typingPool', { size: 'small' });
    assert.equal(marriageBar(small.state, getProfession('typingPool'), small.job), null);
    done();
  },
  'a marriage kept quiet under a bar: you stay on, until it comes out or the bar goes'() {
    const { engine, state, ctx, job } = worker('GB', 1940, 'education', { regionId: 'manchester' });
    assert.ok(job);
    marry(engine, state);
    const p = state.prompts.find((x) => x.type === 'workByEra.bar');
    assert.ok(p, 'resign or hide');
    engine.resolvePrompt(p.id, 'hide');
    assert.equal(state.career.job, job);
    assert.ok(job.marriageHidden);
    // A baby makes it very likely to come out: run until it does (or the bar lifts in 1944).
    for (let i = 0; i < 6 && state.career.job; i++) { state.people.expecting = { since: state.character.age }; state.character.age += 1; WomenAtWorkModule.onAgeUp(ctx); }
    assert.ok(!state.career.job?.marriageHidden, 'found out, or free to say so');
    assert.ok(logged(state, /dismissed|marriage bar has gone/));
    done();
  },
  'the laws arrive in their year: the Sex Discrimination Act, Meritor, France 1965'() {
    const gb = worker('GB', 1975, null);
    WomenAtWorkModule.onAgeUp(gb.ctx);
    assert.ok(logged(gb.state, /Sex Discrimination Act/));
    const us = worker('US', 1986, 'corporate');
    WomenAtWorkModule.onAgeUp(us.ctx);
    assert.ok(logged(us.state, /Meritor/));
    const fr = worker('FR', 1965, null);
    marry(fr.engine, fr.state);
    WomenAtWorkModule.onAgeUp(fr.ctx);
    assert.ok(logged(fr.state, /bank account of her own/));
    done();
  },
  'harassment before the law: complaining likely costs you the job'() {
    const { engine, state, ctx } = worker('GB', 1955, 'corporate');
    let p = null;
    for (let i = 0; i < 80 && !p; i++) { state.character.age = 28 + (i % 30); state.womenAtWork = { seen: {} }; state.world.seed = 100 + i; WomenAtWorkModule.onAgeUp(ctx); p = state.prompts.find((x) => x.type === 'womenAtWork.harassed'); }
    assert.ok(p, 'it happens');
    assert.equal(p.data.law, false);
    assert.match(p.text, /no word for it|nothing to say/);
    engine.resolvePrompt(p.id, 'endure');
    assert.ok(state.career.job, 'kept her head down and her job');
    done();
  },
  'American policewomen can\'t be made sergeant before 1965'() {
    const { state } = worker('US', 1955, 'police');
    if (!state.career.job) return done();
    const sgt = getProfession('police').levels.find((l) => l.id === 'sergeant');
    assert.ok(levelCheck(state, sgt).missing.some((m) => /policewomen/.test(m)));
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; setCurrentCountry('US'); console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
