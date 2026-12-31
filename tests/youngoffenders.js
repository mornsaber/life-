/**
 * Juvenile justice by country and era (legal/YouthJustice.js, legal/JuvenileCourt.js,
 * legal/YoungOffenders.js).
 *
 *   node tests/youngoffenders.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { regionsIn } from '../src/modules/life/Regions.js';
import { ageOfResponsibility, youthCourtHere, youthFacility, birchHere, doliIncapax } from '../src/modules/legal/YouthJustice.js';
import { juvenileCourt } from '../src/modules/legal/JuvenileCourt.js';
import { YoungOffendersModule } from '../src/modules/legal/YoungOffenders.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 1960, age = 15, gender = 'male', state: st = null, seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, gender });
  state.character.gender = gender;
  state.character.age = age;
  state.character.birthYear = year - age;
  if (st) state.character.regionId = regionsIn(countryId).find((r) => r.state === st).id;
  state.legal.record = []; state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const logs = (state) => state.log.flatMap((y) => y.entries.map((e) => e.text)).join('\n');
const at = (s, year, age) => { s.character.age = age; s.character.birthYear = year - age; };

const tests = {
  'the age of criminal responsibility moves with the law: England 7, 8 (1933), 10 (1963); Scotland 12 from 2021'() {
    const { state } = life({ countryId: 'GB', year: 1900, state: 'GB-ENG' });
    assert.equal(ageOfResponsibility(state), 7);
    at(state, 1950, 9); assert.equal(ageOfResponsibility(state), 8);
    at(state, 1980, 9); assert.equal(ageOfResponsibility(state), 10);
    const scot = life({ countryId: 'GB', year: 2015, state: 'GB-SCT' });
    assert.equal(ageOfResponsibility(scot.state), 8);
    at(scot.state, 2022, 11); assert.equal(ageOfResponsibility(scot.state), 12);
    const jp = life({ countryId: 'JP', year: 1990 });
    assert.equal(ageOfResponsibility(jp.state), 14);
    setCurrentCountry('US');
  },
  'a child below the age is sent home, not to court'() {
    const { state, ctx } = life({ countryId: 'GB', year: 1990, age: 9, state: 'GB-ENG' });
    assert.equal(juvenileCourt(ctx, { offenseId: 'shoplifting', context: '', evidence: 0.9 }), true);
    assert.equal(state.prompts.length, 0);
    assert.match(logs(state), /below the age of criminal responsibility/);
    setCurrentCountry('US');
  },
  'before the youth courts a child is tried as an adult; Cook County first in 1899'() {
    const { state, ctx } = life({ countryId: 'US', year: 1890, age: 14, state: 'IL' });
    assert.equal(youthCourtHere(state), false);
    assert.equal(juvenileCourt(ctx, { offenseId: 'shoplifting', context: '', evidence: 0.9 }), false);
    assert.equal(state.legal.flags.tryAsAdult, true);
    at(state, 1900, 14);
    assert.equal(youthCourtHere(state), true);
    setCurrentCountry('US');
  },
  'facilities by era: reformatory, approved school, borstal, YOI; Dozier in Florida; Ireland\'s industrial schools'() {
    const gb = life({ countryId: 'GB', year: 1880, age: 13, state: 'GB-ENG' });
    assert.match(youthFacility(gb.state, { years: 3 }).facility, /reformatory/);
    at(gb.state, 1950, 13); assert.match(youthFacility(gb.state, { years: 2 }).facility, /approved school/);
    at(gb.state, 1950, 17); assert.equal(youthFacility(gb.state).era, 'borstal');
    at(gb.state, 1995, 17); assert.match(youthFacility(gb.state).facility, /Young Offender Institution/);
    const fl = life({ countryId: 'US', year: 1970, age: 14, state: 'FL' });
    assert.match(youthFacility(fl.state).facility, /Dozier/);
    const ie = life({ countryId: 'IE', year: 1955, age: 12 });
    assert.equal(youthFacility(ie.state, { years: 1 }).era, 'industrial');
    setCurrentCountry('US');
  },
  'the birch: Britain to 1948, the Isle of Man to 1976; doli incapax until 1998 in England'() {
    const gb = life({ countryId: 'GB', year: 1930, age: 12, state: 'GB-ENG' });
    assert.ok(birchHere(gb.state));
    assert.equal(doliIncapax(gb.state), true);
    at(gb.state, 1950, 12); assert.equal(birchHere(gb.state), null);
    at(gb.state, 2005, 12); assert.equal(doliIncapax(gb.state), false);
    const im = life({ countryId: 'IM', year: 1970, age: 14 });
    assert.ok(birchHere(im.state));
    at(im.state, 1980, 14); assert.equal(birchHere(im.state), null);
    setCurrentCountry('US');
  },
  'after In re Gault the youth court gives a child a lawyer'() {
    const { state, ctx } = life({ countryId: 'US', year: 1975, age: 15, state: 'IL' });
    juvenileCourt(ctx, { offenseId: 'shoplifting', context: '', evidence: 0.9 });
    const q = state.prompts.at(-1);
    assert.equal(q.type, 'legal.juvenile');
    assert.match(q.options.find((o) => o.id === 'lawyer').hint, /Gault/);
    assert.equal(q.data.fee, 0);
    setCurrentCountry('US');
  },
  'a boy of 17 in 1950s England with a short term goes to borstal, and out on licence'() {
    const { state, ctx } = life({ countryId: 'GB', year: 1955, age: 17, state: 'GB-ENG' });
    state.legal.record.push({ offenseId: 'burglary', name: 'Burglary', age: 17 });
    state.legal.incarceration = { yearsLeft: 3, total: 3, facility: 'HM Prison Wandsworth', kind: 'state', served: 0 };
    ctx.emit('legal:incarcerated', { years: 3 });
    const inc = state.legal.incarceration;
    assert.match(inc.facility, /Borstal/);
    assert.equal(inc.kind, 'juvenile');
    assert.ok(inc.total <= 2);
    YoungOffendersModule.onAgeUp(ctx);
    assert.equal(state.prompts.at(-1).type, 'youngOffenders.stance');
    inc.youthStanceAsked = true; inc.youthStance = 'head'; inc.served = 1; inc.goodBehavior = 5;
    for (let i = 0; i < 6 && state.legal.incarceration; i++) YoungOffendersModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration, null, 'released on licence');
    setCurrentCountry('US');
  },
  'Roper ends a juvenile death sentence; Montgomery resentences a juvenile lifer'() {
    const { state, ctx } = life({ countryId: 'US', year: 2004, age: 25, state: 'TX' });
    state.legal.incarceration = { yearsLeft: 99, total: 99, facility: 'death row in Texas', kind: 'state', served: 8, deathRow: { juvenile: true, state: 'TX' } };
    at(state, 2005, 26);
    YoungOffendersModule.onAgeUp(ctx);
    assert.equal(state.legal.incarceration.deathRow, undefined);
    assert.match(logs(state), /Roper v. Simmons/);
    at(state, 2016, 37); state.legal.incarceration.served = 19;
    YoungOffendersModule.onAgeUp(ctx);
    assert.ok(!state.legal.incarceration || state.legal.incarceration.total < 30);
    assert.match(logs(state), /Montgomery/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
