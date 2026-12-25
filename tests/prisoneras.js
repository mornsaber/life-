/**
 * Prison by place and year (legal/PrisonEras.js, legal/PrisonEraRules.js) and the policing
 * scandals lived from the street (world/PolicingScandals.js).
 *
 *   node tests/prisoneras.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { paroleEligibility, PrisonActions } from '../src/modules/legal/Prison.js';
import { regimeOf, paroleBar, collegeBar } from '../src/modules/legal/PrisonEraRules.js';
import { PrisonErasModule } from '../src/modules/legal/PrisonEras.js';
import { PolicingScandalsModule } from '../src/modules/world/PolicingScandals.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 1960, age = 30, gender = 'male', regionId = null, seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, gender });
  state.character.gender = gender;
  state.character.age = age;
  state.character.birthYear = year - age;
  if (regionId) state.character.regionId = regionId;
  state.legal.record = []; state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const jail = (state, inc) => { state.legal.incarceration = { served: 0, goodBehavior: 0, ...inc }; return state.legal.incarceration; };
const logs = (state) => state.log.flatMap((y) => y.entries.map((e) => e.text)).join('\n');

const tests = {
  'the amnesty of 1953 frees an ordinary prisoner of the camps, not a political'() {
    const { state, ctx } = life({ countryId: 'RU', year: 1953 });
    jail(state, { yearsLeft: 3, total: 4, facility: 'a Gulag labour camp', kind: 'state' });
    assert.equal(regimeOf(state), 'gulag');
    assert.match(paroleBar(state), /No parole board in the camps/);
    PrisonErasModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration, null, 'released under the amnesty');
    assert.match(logs(state), /amnesty of March 1953/);

    const pol = life({ countryId: 'RU', year: 1953, seed: 9 });
    jail(pol.state, { yearsLeft: 6, total: 10, facility: 'a corrective labour camp of the Gulag (Kolyma)', kind: 'prison', political: true });
    PrisonErasModule.onAgeUp(pol.ctx);
    assert.ok(pol.state.legal.incarceration, 'politicals stayed behind');
    pol.state.character.birthYear += 3; // 1956
    PrisonErasModule.onAgeUp(pol.ctx);
    assert.equal(pol.state.legal.incarceration, null, 'freed by a review commission by 1956');
    assert.match(logs(pol.state), /rehabilitated/);
    setCurrentCountry('US');
  },
  'Robben Island: a political prisoner, no parole, freed in 1991'() {
    const { state, ctx } = life({ countryId: 'ZA', year: 1965 });
    state.character.ancestry = 'native';
    state.legal.record.push({ offenseId: 'antiState', name: 'Anti-state activity', age: 30 });
    jail(state, { yearsLeft: 20, total: 20, facility: 'Pretoria Central Prison', kind: 'state' });
    ctx.emit('legal:incarcerated', { years: 20 });
    assert.equal(state.legal.incarceration.facility, 'Robben Island');
    assert.equal(regimeOf(state), 'robben');
    assert.equal(paroleEligibility(state).ok, false);
    state.character.birthYear += 26; // 1991
    PrisonErasModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration, null);
    setCurrentCountry('US');
  },
  'a white political prisoner is not sent to the island'() {
    const { state, ctx } = life({ countryId: 'ZA', year: 1965 });
    state.character.ancestry = 'white';
    state.legal.record.push({ offenseId: 'antiState', name: 'Anti-state activity', age: 30 });
    jail(state, { yearsLeft: 5, total: 5, facility: 'Pretoria Central Prison', kind: 'state' });
    ctx.emit('legal:incarcerated', { years: 5 });
    assert.notEqual(state.legal.incarceration.facility, 'Robben Island');
    setCurrentCountry('US');
  },
  'federal time after 1987: no parole, release at about 85%'() {
    const { state, ctx } = life({ year: 1995 });
    const inc = jail(state, { yearsLeft: 10, total: 10, facility: 'Federal Correctional Institution', kind: 'federal' });
    ctx.emit('legal:incarcerated', { years: 10 });
    assert.equal(inc.since, 1995);
    assert.match(paroleEligibility(state).reason, /No federal parole/);
    inc.served = 8; inc.yearsLeft = 2;
    PrisonErasModule.onAgeUp(ctx);
    assert.ok(state.legal.incarceration, 'still in at 80%');
    inc.served = 9; inc.yearsLeft = 1;
    PrisonErasModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration, null, 'out on good-conduct time');
    // A state prisoner keeps the parole board.
    const s2 = life({ year: 1995 });
    jail(s2.state, { yearsLeft: 6, total: 9, served: 3, facility: 'State Correctional Institution', kind: 'state' });
    assert.equal(paroleBar(s2.state), null);
  },
  'no Pell grants for prisoners from 1995 to 2022'() {
    const { state, ctx } = life({ year: 2005 });
    assert.ok(collegeBar(state));
    state.education.degrees.push({ type: 'highschool' });
    const inc = jail(state, { yearsLeft: 4, total: 5, facility: 'State Correctional Institution', kind: 'state' });
    PrisonActions.prisonStudy(ctx);
    assert.ok(!inc.collegeYears, 'no college credit');
    state.character.birthYear += 20; // 2025
    assert.equal(collegeBar(state), null);
  },
  'Attica: a New York prisoner in 1971 can be in D Yard'() {
    let found = null;
    for (let seed = 1; seed < 80 && !found; seed += 1) {
      const { state, ctx } = life({ year: 1971, regionId: 'nyc', seed });
      jail(state, { yearsLeft: 4, total: 5, served: 1, facility: 'State Correctional Institution', kind: 'state' });
      state.prisonEras = { riots: [], seed };
      PrisonErasModule.onAgeUp(ctx);
      const q = state.prompts.find((p) => p.type === 'prisonEras.riot');
      if (q) found = { state, q };
    }
    assert.ok(found, 'some New York prisoner was at Attica');
    assert.equal(found.state.legal.incarceration.facility, 'Attica Correctional Facility');
    assert.deepEqual(found.q.options.map((o) => o.id), ['yard', 'guard', 'cell']);
  },
  'convict leasing and the bagne have their own years, not the modern ones'() {
    const { state } = life({ year: 1880 });
    jail(state, { yearsLeft: 4, total: 5, facility: 'leased by the state to a coal mine', kind: 'state', leased: true });
    assert.equal(regimeOf(state), 'lease');
    const fr = life({ countryId: 'FR', year: 1925 });
    jail(fr.state, { yearsLeft: 8, total: 10, facility: 'the penal colony in French Guiana (Devil\'s Island)', kind: 'state' });
    assert.equal(regimeOf(fr.state), 'bagne');
    assert.ok(paroleBar(fr.state));
    for (let i = 0; i < 6; i += 1) PrisonErasModule.onAgeUp(fr.ctx);
    const asked = fr.state.prompts.filter((p) => p.type === 'prisonEras.inside');
    assert.ok(asked.length, 'a year in the bagne asks something');
    assert.ok(asked.every((p) => !/phone/i.test(p.text)));
    setCurrentCountry('US');
  },
  'Los Angeles, 1992: the riots reach a resident; Hillsborough and its long aftermath'() {
    const { state, ctx, engine } = life({ year: 1992, regionId: 'losangeles' });
    PolicingScandalsModule.onAgeUp(ctx);
    const q = state.prompts.find((p) => p.type === 'policingScandals.event');
    assert.ok(q, 'asked about the riots');
    assert.ok(!q.options.some((o) => o.id === 'shop'), 'no shop to guard');
    engine.resolvePrompt(q.id, 'home');
    assert.match(logs(state), /Sixty-three people died/);

    const gb = life({ countryId: 'GB', year: 1989, regionId: 'london' });
    gb.state.fandom = { sport: 'football', club: 'Town' };
    PolicingScandalsModule.onAgeUp(gb.ctx);
    assert.match(logs(gb.state), /Hillsborough/);
    gb.state.character.birthYear += 27; // 2016
    PolicingScandalsModule.onAgeUp(gb.ctx);
    assert.match(logs(gb.state), /unlawfully killed/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
