/**
 * The ordinary prison year by era, remission, release and political prisoners (legal/PrisonDays.js).
 *
 *   node tests/prisondays.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { regionsIn } from '../src/modules/life/Regions.js';
import { paroleBar } from '../src/modules/legal/PrisonEraRules.js';
import { PrisonDaysModule, remissionFraction } from '../src/modules/legal/PrisonDays.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 1960, age = 30, st = null, seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, gender: 'male' });
  state.character.gender = 'male';
  state.character.age = age;
  state.character.birthYear = year - age;
  if (st) state.character.regionId = regionsIn(countryId).find((r) => r.state === st).id;
  state.legal.record = []; state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const logs = (state) => state.log.flatMap((y) => y.entries.map((e) => e.text)).join('\n');
const jail = (state, inc) => { state.legal.incarceration = { served: 0, goodBehavior: 0, ...inc }; return state.legal.incarceration; };

const tests = {
  'one choice per sentence, then the Victorian routine of its day'() {
    const { engine, state, ctx } = life({ countryId: 'GB', year: 1870, st: 'GB-ENG' });
    const inc = jail(state, { yearsLeft: 2, total: 2, facility: 'Pentonville Prison (the separate system)', kind: 'state' });
    PrisonDaysModule.onAgeUp(ctx);
    const q = state.prompts.at(-1);
    assert.equal(q.type, 'prisonDays.stance');
    assert.ok(!q.options.some((o) => o.id === 'gang'), 'no gangs under the silent system');
    engine.resolvePrompt(q.id, 'head');
    assert.equal(inc.stance, 'head');
    for (let i = 0; i < 4; i++) PrisonDaysModule.onAgeUp(ctx);
    assert.match(logs(state), /separate system|silent system|treadmill|oakum|Shot drill|plank bed|skilly|letter|chaplain|dark cell/);
    setCurrentCountry('US');
  },
  'no parole board in Britain before 1968: remission and licence instead'() {
    const { state, ctx } = life({ countryId: 'GB', year: 1900, st: 'GB-ENG' });
    const inc = jail(state, { yearsLeft: 1, total: 4, facility: 'HM Prison Wandsworth', kind: 'state', served: 3, goodBehavior: 3, stanceAsked: true, stance: 'head' });
    assert.match(paroleBar(state, inc), /No parole board until 1967/);
    assert.equal(remissionFraction(state, inc), 0.25);
    PrisonDaysModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration, null);
    assert.match(logs(state), /ticket-of-leave/);
    assert.match(logs(state), /Discharged Prisoners' Aid Society/);
    const later = life({ countryId: 'GB', year: 1980, st: 'GB-ENG' });
    assert.equal(paroleBar(later.state, { total: 4, kind: 'state', facility: 'x' }), null);
    setCurrentCountry('US');
  },
  'a political prisoner of Franco is held at Carabanchel and freed by the amnesty of 1977'() {
    const { state, ctx } = life({ countryId: 'ES', year: 1970 });
    state.legal.record.push({ offenseId: 'antiState', name: 'Anti-state activity', age: 30 });
    jail(state, { yearsLeft: 12, total: 12, facility: 'a prison', kind: 'state' });
    ctx.emit('legal:incarcerated', { years: 12 });
    const inc = state.legal.incarceration;
    assert.match(inc.facility, /Carabanchel/);
    assert.match(paroleBar(state, inc), /political prisoners/);
    inc.stanceAsked = true; inc.stance = 'head';
    state.character.birthYear += 7; // 1977
    PrisonDaysModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration, null);
    assert.match(logs(state), /Amnesty Law of October 1977/);
    setCurrentCountry('US');
  },
  'no named political prison in a democracy'() {
    const { state, ctx } = life({ countryId: 'ES', year: 1990 });
    state.legal.record.push({ offenseId: 'antiState', name: 'Anti-state activity', age: 30 });
    jail(state, { yearsLeft: 5, total: 5, facility: 'Soto del Real', kind: 'state' });
    ctx.emit('legal:incarcerated', { years: 5 });
    assert.equal(state.legal.incarceration.facility, 'Soto del Real');
    setCurrentCountry('US');
  },
  'an American released after 2010 gets gate money and the box'() {
    const { state, ctx } = life({ countryId: 'US', year: 2015 });
    jail(state, { yearsLeft: 2, total: 3, facility: 'State Correctional Institution', kind: 'state', stanceAsked: true, stance: 'study' });
    PrisonDaysModule.onAgeUp(ctx);
    state.legal.incarceration = null;
    PrisonDaysModule.onAgeUp(ctx);
    assert.match(logs(state), /ban the box/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
