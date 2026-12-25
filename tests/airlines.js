/**
 * Airlines by country and year (world/Airlines.js), the pilot's ladder in the words of its day
 * (world/PeriodRungs.js) and the licensing authority (world/AviationAuthorities.js).
 *
 *   node tests/airlines.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { yearNow, periodTitle } from '../src/modules/world/Eras.js';
import { AIRLINE_FIRMS, airlinesIn, airSizeAt, airlineName, longHaulAt } from '../src/modules/world/Airlines.js';
import { firmById, firmSuccessor } from '../src/modules/world/NamedFirms.js';
import { aviationRegulator } from '../src/modules/world/AviationAuthorities.js';
import { flagCarrier } from '../src/modules/career/eras/Aviation.js';
import { TRANSPORT } from '../src/modules/career/vocations/transport.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life of 25 in country cc in year y. */
function life(cc, y, economy) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: y - 25, ...(economy ? { economy } : {}) });
  for (let i = 0; i < 25; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
  return { engine, state };
}
const hires = (cc, y, economy, prof = 'aviation', n = 40) => {
  const { engine, state } = life(cc, y, economy);
  const ctx = engine.context();
  const out = Array.from({ length: n }, () => createEmployer(ctx.rng, state, getProfession(prof), state.character.regionId));
  return { state, out };
};

const tests = {
  'every airline row is well formed'() {
    const ids = new Set();
    for (const f of AIRLINE_FIRMS) {
      assert.ok(!ids.has(f.id), `duplicate ${f.id}`); ids.add(f.id);
      for (const [a, b, n] of f.names) assert.ok(a < b && n, `${f.id} names`);
      if (f.into) assert.ok(AIRLINE_FIRMS.some((g) => g.id === f.into) || firmById(f.into), `${f.id} into ${f.into}`);
    }
  },
  'Australian airline jobs are not all Qantas: 1960 and 2010'() {
    for (const [y, economy] of [[1960, 'historical'], [1960, undefined], [2010, 'historical'], [2010, undefined]]) {
      const { state, out } = hires('AU', y, economy);
      assert.equal(yearNow(state), y);
      const names = new Set(out.map((e) => e.name));
      assert.ok([...names].filter((n) => !/Qantas/.test(n)).length >= 3, `${y} ${economy}: ${[...names].join(', ')}`);
      assert.ok(![...names].some((n) => /TransAmerica|SkyBridge|Pacific Crest|Bluewing|privatised/.test(n)), [...names].join(', '));
    }
    const at = (y) => airlinesIn('AU', y).map((f) => airlineName(f, y));
    assert.ok(at(1960).includes('Trans Australia Airlines (TAA)') && at(1960).includes('Ansett-ANA'));
    assert.ok(at(2010).includes('Virgin Blue') && at(2010).includes('Jetstar') && at(2010).includes('Regional Express (Rex)'));
    assert.ok(!at(1990).includes('Jetstar') && !at(2005).includes('Ansett Australia'));
    setCurrentCountry('US');
  },
  'mergers and collapses: TAA into Qantas, Ansett gone, BOAC into BA'() {
    assert.equal(firmSuccessor(firmById('taa'), 1994).id, 'qantas');
    assert.equal(firmSuccessor(firmById('ansett'), 2002), null);
    assert.equal(firmSuccessor(firmById('boac'), 1975).id, 'ba');
    assert.equal(firmSuccessor(firmById('twa'), 2002).id, 'american');
  },
  'in state hands the employer is a state airline, by name'() {
    const { out } = hires('GB', 1965, 'historical');
    for (const e of out.filter((x) => x.ownership === 'state')) assert.match(e.name, /BOAC|BEA/);
    for (const e of out.filter((x) => x.ownership !== 'state' && x.firmId)) assert.ok(!/BOAC|BEA/.test(e.name), e.name);
    setCurrentCountry('US');
  },
  'only airlines flying long-haul have long-haul captains'() {
    for (const f of AIRLINE_FIRMS) for (const y of [1930, 1960, 1990, 2015]) if (airlineName(f, y) && airSizeAt(f, y) === 'enterprise') assert.ok(longHaulAt(f, y), `${f.id} ${y}`);
    assert.equal(airSizeAt(firmById('taa'), 1970), 'large', 'TAA flew only at home');
    assert.equal(airSizeAt(firmById('qantas'), 1970), 'enterprise');
    assert.equal(airSizeAt(firmById('southwest'), 2000), 'large');
  },
  'no wide-body rung before the 747; American words only in America'() {
    life('US', 1958);
    assert.equal(periodTitle('International Widebody Captain', 'male', 'aviation'), 'International Captain');
    assert.equal(periodTitle('Regional Captain', 'male', 'aviation'), 'Local Service Captain');
    life('US', 1955);
    assert.equal(periodTitle('Check Airman / Simulator Instructor', 'male', 'aviation'), 'Check Pilot / Link Trainer Instructor');
    life('US', 1990);
    assert.equal(periodTitle('International Widebody Captain', 'male', 'aviation'), 'International Widebody Captain');
    life('GB', 1958);
    assert.equal(periodTitle('International Widebody Captain', 'male', 'aviation'), 'Long-haul Captain');
    assert.equal(periodTitle('Check Airman / Simulator Instructor', 'male', 'aviation'), 'Training Captain');
    assert.equal(periodTitle('Regional First Officer', 'male', 'aviation'), 'First Officer');
    life('GB', 1950);
    assert.equal(periodTitle('International Widebody Captain', 'male', 'aviation'), 'Captain, Overseas Routes');
    life('AU', 2010);
    assert.equal(periodTitle('Check Airman / Simulator Instructor', 'male', 'aviation'), 'Check and Training Captain');
    assert.equal(periodTitle('Major Airline Captain', 'male', 'aviation'), 'Senior Captain');
    setCurrentCountry('US');
  },
  'the licensing authority by country and year'() {
    assert.match(aviationRegulator('US', 1950).name, /Civil Aeronautics Administration/);
    assert.match(aviationRegulator('US', 1990).name, /FAA/);
    assert.match(aviationRegulator('GB', 1960).name, /Ministry of Aviation/);
    assert.match(aviationRegulator('GB', 1980).name, /Civil Aviation Authority/);
    assert.match(aviationRegulator('AU', 1960).name, /Department of Civil Aviation/);
    assert.match(aviationRegulator('AU', 2000).name, /CASA/);
    assert.equal(aviationRegulator('DE', 1950), null, 'no German civil flying under occupation');
    const { state } = life('AU', 1965);
    state.career.job = { professionId: 'aviation', levelId: 'captain' };
    assert.match(TRANSPORT.regulator(state).name, /Department of Civil Aviation/);
    setCurrentCountry('US');
  },
  'flag carriers of their day'() {
    assert.equal(flagCarrier('AU', 1950), 'Qantas Empire Airways');
    assert.equal(flagCarrier('CH', 1990), 'Swissair');
    assert.equal(flagCarrier('CH', 2005), 'Swiss International Air Lines');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
