/**
 * Justice in history: a part in a famous trial (legal/FamousTrials.js) and death row deepened
 * (legal/DeathRow.js): Furman, execution dates and stays, DNA exonerations, who grants clemency.
 *
 *   node tests/famoustrials.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { partsFor, offerPart, FamousTrialsModule, TRIALS } from '../src/modules/legal/FamousTrials.js';
import { DeathRowModule, furmanApplies } from '../src/modules/legal/DeathRow.js';
import { clemencyFrom } from '../src/modules/legal/Clemency.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age = 40, { gender = 'male', regionId, job, seed = 2 } = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  state.prompts = [];
  state.legal.record = [];
  if (regionId) state.character.regionId = regionId;
  if (job) state.career.job = { professionId: job[0], levelId: job[1], employer: { name: 'x', benefits: {} }, salary: 60000, performance: 60 };
  return { engine, state, ctx: engine.context() };
};
const logs = (state) => state.log.flatMap((b) => b.entries ?? []).map((l) => l.text).join('\n');
const deathRow = (state, stateId, sentencedAge) => {
  state.legal.incarceration = { yearsLeft: 99, total: 99, facility: 'death row', kind: 'state', served: 1, deathRow: { state: stateId, sentencedAge, method: 'lethal injection', where: 'x' } };
};

const tests = {
  'juries only where there were juries, of the people who could sit on them'() {
    assert.ok(partsFor(life('US', 1925, 40, { regionId: 'nashville' }).state, 'scopes').includes('juror'), 'a Tennessee man in 1925');
    assert.ok(!partsFor(life('US', 1925, 40, { regionId: 'nashville', gender: 'female' }).state, 'scopes').includes('juror'), 'the Scopes jury was all men');
    assert.ok(!partsFor(life('US', 1925, 40, { regionId: 'chicago' }).state, 'scopes').includes('juror'), 'drawn locally');
    assert.ok(!partsFor(life('US', 1926, 40, { regionId: 'nashville' }).state, 'scopes').length, 'only in its year');
    assert.ok(partsFor(life('GB', 1960, 40, { regionId: 'london', gender: 'female' }).state, 'chatterley').includes('juror'), 'women on English juries by 1960');
    assert.ok(!partsFor(life('GB', 1895, 40, { regionId: 'london', gender: 'female' }).state, 'wilde').includes('juror'), 'but not in 1895');
    assert.ok(!partsFor(life('FR', 1898, 25, { regionId: 'paris' }).state, 'zola').includes('juror'), 'French jurors were 30 or older');
    assert.ok(!TRIALS.nuremberg.jury && !TRIALS.eichmann.jury, 'tribunals and Israeli courts sit without juries');
    setCurrentCountry('US');
  },
  'the work you do decides the part: an interpreter at Nuremberg, a barrister at the Old Bailey'() {
    assert.deepEqual(partsFor(life('US', 1946, 30, { job: ['interpreter', 'x'] }).state, 'nuremberg'), ['interpreter']);
    assert.ok(partsFor(life('GB', 1960, 30, { job: ['law', 'associate'], regionId: 'manchester' }).state, 'chatterley').includes('lawyer'));
    assert.ok(!partsFor(life('GB', 1960, 30, { job: ['law', 'managingPartner'], regionId: 'manchester' }).state, 'chatterley').includes('lawyer'), 'juniors only');
    assert.ok(partsFor(life('GB', 1960, 50, { job: ['anglicanClergy', 'x'], regionId: 'manchester' }).state, 'chatterley').includes('witness'));
    setCurrentCountry('US');
  },
  'a part is offered once, and the verdict is history\'s'() {
    const { engine, state, ctx } = life('US', 1995, 40, { regionId: 'losangeles' });
    offerPart(ctx, 'oj', 'juror');
    const p = state.prompts.find((x) => x.type === 'famousTrials.part');
    assert.ok(p);
    engine.resolvePrompt(p.id, 'serve');
    assert.match(logs(state), /acquitted O\. J\. Simpson/);
    assert.equal(state.famousTrials.parts[0].role, 'juror');
    assert.equal(partsFor(state, 'oj').length > 0, true);
    for (let i = 0; i < 50; i++) FamousTrialsModule.onAgeUp(ctx);
    assert.ok(!state.prompts.some((x) => x.type === 'famousTrials.part'), 'not offered again');
  },
  'Furman v. Georgia empties American death row in 1972'() {
    const { state, ctx } = life('US', 1972, 40, { regionId: 'nashville' });
    deathRow(state, 'TN', 37);
    assert.ok(furmanApplies(state, state.legal.incarceration.deathRow));
    DeathRowModule.onAgeUp(ctx);
    assert.ok(!state.legal.incarceration.deathRow, 'commuted to life');
    assert.match(logs(state), /Furman/);
    const later = life('US', 1985, 40, { regionId: 'nashville' }).state;
    deathRow(later, 'TN', 38);
    assert.ok(!furmanApplies(later, later.legal.incarceration.deathRow), 'a sentence under the new laws stands');
  },
  'an execution date, and a stay'() {
    const { engine, state, ctx } = life('US', 2005, 45, { regionId: 'nashville' });
    deathRow(state, 'TN', 30);
    for (let i = 0; i < 60 && !state.prompts.some((p) => p.type === 'deathRow.warrant'); i++) DeathRowModule.onAgeUp(ctx);
    const p = state.prompts.find((x) => x.type === 'deathRow.warrant');
    assert.ok(p, 'a warrant was signed');
    assert.match(p.text, /Governor of Tennessee/);
    engine.resolvePrompt(p.id, 'letters');
    assert.ok(state.legal.incarceration.deathRow.stayUntil > state.character.age, 'stayed');
  },
  'the wrongly convicted walk free on DNA, from 1989'() {
    const { state, ctx } = life('US', 1995, 40, { regionId: 'nashville' });
    state.legal.incarceration = { yearsLeft: 15, total: 20, facility: 'x', kind: 'state', served: 6 };
    state.legal.flags.wronglyConvicted = true;
    for (let i = 0; i < 200 && state.legal.incarceration; i++) DeathRowModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration, null);
    assert.match(logs(state), /Exonerated after 6 years/);
    const early = life('US', 1975, 40, { regionId: 'nashville' });
    early.state.legal.incarceration = { yearsLeft: 15, total: 20, facility: 'x', kind: 'state', served: 6 };
    early.state.legal.flags.wronglyConvicted = true;
    for (let i = 0; i < 100; i++) DeathRowModule.onAgeUp(early.ctx);
    assert.ok(early.state.legal.incarceration, 'no DNA testing in 1975');
  },
  'clemency comes from the right hands'() {
    assert.equal(clemencyFrom(life('US', 2000, 40, { regionId: 'nashville' }).state, { state: 'TN' }), 'The Governor of Tennessee');
    assert.equal(clemencyFrom(life('GB', 1950, 40).state, {}), 'The Home Secretary');
    assert.match(clemencyFrom(life('FR', 1970, 40).state, {}), /President of the Republic/);
    setCurrentCountry('US');
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
