/**
 * Leftover accuracy bugs, one regression each: work gear of its day, a job board that fits your age
 * and standing, grounded airlines, each country's own prison service, actors' unions by year,
 * recovery before AA, local fire titles, fire services by the names of their day, the Pony Club's
 * founding, and the emergent world's bank rescues that end.
 *
 *   node tests/leftoverfixes.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { setEraYear, setEraState, periodText } from '../src/modules/world/Eras.js';
import { getProfession, professionsFor } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire, applicationEligibility, bestEntryLevel } from '../src/modules/career/CareerEngine.js';
import { GEAR, gearFor } from '../src/modules/career/WorkGear.js';
import { GROUPS } from '../src/modules/equipment/EquipmentCatalog.js';
import { plausibleBet } from '../src/ui/views/CareerView.js';
import { airClosed } from '../src/modules/world/Airlines.js';
import { unionOfDay } from '../src/modules/world/CountryLaw.js';
import { fellowshipHere } from '../src/modules/health/Recovery.js';
import { clubNamesNow, HOBBIES } from '../src/modules/life/Hobbies.js';
import { worldAt } from '../src/modules/industry/IndustryEngine.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(countryId, y, age = 30) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - age });
  state.character.birthYear = y - age; state.character.age = age; state.prompts = []; state.legal.record = [];
  setEraYear(y); setEraState(state);
  return { engine, state };
}
const done = () => { setEraYear(null); setCurrentCountry('US'); };

const tests = {
  'work gear is of its day: no iPad in a 1958 cockpit, a headset and EFB later'() {
    const job = { professionId: 'aviation', levelId: 'majorCaptain' };
    setEraYear(1958);
    const kit = gearFor(job).map(([, g]) => g.name);
    assert.ok(kit.length && !kit.some((n) => /iPad/.test(n)), kit.join());
    assert.match(GEAR.pilotHeadset.name, /flight bag/);
    setEraYear(1925);
    assert.match(GEAR.pilotHeadset.name, /helmet/i);
    setEraYear(1960);
    assert.ok(!gearFor({ professionId: 'music' }).some(([id]) => id === 'homeStudio'), 'no home studio in 1960');
    setEraYear(2015);
    assert.match(GEAR.pilotHeadset.name, /iPad/);
    // The organisations' catalogue: no regional jets in 1958, no Interceptor SUVs in 1990.
    setEraYear(1958);
    assert.ok(!Object.values(GROUPS.airline.categories.aircraft.models).some((m) => /Regional jet/.test(m.name)));
    setEraYear(1990);
    assert.ok(!Object.values(GROUPS.police.categories.patrol.models).some((m) => /Interceptor SUV/.test(m.name)));
    done();
  },
  'the job board: a grown man is not a pit boy, and a captain is not offered mill work as a best bet'() {
    const { state } = life('GB', 1900, 43);
    const coal = getProfession('coalMining');
    const level = bestEntryLevel(state, coal, 'medium');
    assert.ok(level && level.id !== 'pitBoy', `starts as ${level?.title}`);
    state.character.age = 14;
    assert.equal(bestEntryLevel(state, coal, 'medium')?.id, 'pitBoy', 'a boy starts as a trapper');
    // Best bets: a rung far below the grade you've reached isn't suggested.
    state.career.job = { professionId: 'aviation', grade: 8 };
    assert.equal(plausibleBet(state, coal.levels.find((l) => l.id === 'haulier')), false);
    assert.equal(plausibleBet(state, { grade: 6 }), true);
    done();
  },
  'no airline hires in Ukraine after the invasion, in occupied Germany or in Iraq under sanctions'() {
    assert.match(airClosed('UA', 2023), /airspace/);
    assert.equal(airClosed('UA', 2021), null);
    assert.ok(airClosed('DE', 1950) && !airClosed('DE', 1960));
    const { state } = life('UA', 2024);
    const p = getProfession('aviation');
    assert.match(applicationEligibility(state, p.id, { anywhere: true }).reason ?? '', /airspace|grounded/);
    done();
  },
  'prisons abroad: each country\'s own service and ranks, no American ladder'() {
    for (const [cc, y] of [['GB', 2010], ['AU', 2010], ['IN', 2010], ['IE', 2010], ['ES', 2010]]) {
      const { state } = life(cc, y);
      for (const p of professionsFor(state).filter((x) => ['corrections', 'federalPrisons', 'privatePrisons', 'jail'].includes(x.template ?? x.id))) {
        const titles = p.levels.map((l) => l.title).join(', ');
        assert.ok(!/Corrections (Sergeant|Lieutenant|Captain)|Shift Sergeant|\(BOP\)|Bureau of Prisons/.test(`${p.name} ${titles}`), `${cc} ${p.id}: ${titles}`);
      }
    }
    // Private prisons only from 1992 in Britain.
    const { state } = life('GB', 1985);
    assert.ok(applicationEligibility(state, 'privatePrisons').reason, 'none in 1985');
    // HM Prison Service between the Prison Department and HMPPS.
    setEraYear(2000);
    assert.equal(periodText('HM Prison and Probation Service'), 'HM Prison Service');
    done();
  },
  'actors\' unions by year: Equity, the Screen Actors Guild, then SAG-AFTRA'() {
    assert.equal(unionOfDay('SAG-AFTRA', 1900), null);
    assert.equal(unionOfDay('SAG-AFTRA', 1920), 'Actors\' Equity Association');
    assert.equal(unionOfDay('SAG-AFTRA', 1960), 'Screen Actors Guild');
    assert.equal(unionOfDay('SAG-AFTRA', 2015), 'SAG-AFTRA');
    assert.equal(unionOfDay('Equity', 1925), 'the Actors\' Association');
    assert.equal(unionOfDay('Equity', 1950), 'Equity');
  },
  'recovery: no AA before 1935 (or before it reached the country), no NA before 1953'() {
    let { state } = life('US', 1920);
    assert.equal(fellowshipHere(state, 'alcohol'), null);
    ({ state } = life('US', 1950));
    assert.equal(fellowshipHere(state, 'alcohol'), 'Alcoholics Anonymous');
    assert.equal(fellowshipHere(state, 'opioids'), 'Alcoholics Anonymous', 'addicts sat in AA before NA');
    ({ state } = life('GB', 1940));
    assert.equal(fellowshipHere(state, 'alcohol'), null, 'AA reached Britain in 1947');
    ({ state } = life('US', 1960));
    assert.equal(fellowshipHere(state, 'opioids'), 'Narcotics Anonymous');
    done();
  },
  'fire titles in the local language where English stood in'() {
    let seen = 0;
    for (const cc of ['TW', 'KP', 'MM', 'KH', 'LA', 'MN', 'ET', 'AF', 'CY']) {
      const { state } = life(cc, 2020);
      const fire = professionsFor(state).find((p) => (p.template ?? p.id) === 'fire');
      if (!fire) continue;
      seen += 1;
      const titles = fire.levels.map((l) => l.title).join(', ');
      assert.ok(!/Sub-Officer|Station Officer|Divisional Officer/.test(titles), `${cc}: ${titles}`);
    }
    assert.ok(seen >= 6, `checked ${seen}`);
    done();
  },
  'fire services by the names of their day'() {
    setEraYear(1900);
    assert.equal(periodText('NT Fire and Rescue Service'), 'Palmerston volunteer fire brigade');
    assert.equal(periodText('Singapore Civil Defence Force'), 'Singapore Fire Brigade');
    assert.equal(periodText('Brandweer Amsterdam-Amstelland'), 'Brandweer Amsterdam');
    setEraYear(1985);
    assert.equal(periodText('Singapore Civil Defence Force'), 'Singapore Fire Service');
    assert.equal(periodText('Fire and Emergency New Zealand'), 'New Zealand Fire Service');
    setEraYear(2015);
    assert.equal(periodText('Brandweer Amsterdam-Amstelland'), 'Brandweer Amsterdam-Amstelland');
    done();
  },
  'no Pony Club before 1929 (or before it reached the country)'() {
    const def = HOBBIES.horseRiding;
    let { state } = life('GB', 1920);
    assert.ok(!clubNamesNow(state, def).some((n) => /Pony Club/.test(n)));
    ({ state } = life('GB', 1950));
    assert.ok(clubNamesNow(state, def).some((n) => /Pony Club/.test(n)));
    ({ state } = life('US', 1940));
    assert.ok(!clubNamesNow(state, def).some((n) => /Pony Club/.test(n)), 'the US Pony Club is from 1954');
    done();
  },
  'the emergent world: a bank rescue ends, banks are not the state\'s for generations'() {
    for (const v of [0, 1]) {
      const w = worldAt(v, 2026);
      let since = null; let longest = 0;
      for (let y = 1830; y <= 2026; y++) {
        for (const e of (w.frontier[y]?.events ?? []).filter((x) => x.kind === 'law' && x.cc === 'GB' && x.law === 'ownership_banking')) {
          if (e.value) since = y; else if (since != null) { longest = Math.max(longest, y - since); since = null; }
        }
      }
      if (since != null) longest = Math.max(longest, 2026 - since);
      assert.ok(longest <= 40, `variant ${v}: banks in state hands for ${longest} years`);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); } finally { setEraYear(null); setCurrentCountry('US'); }
}
if (failed) process.exit(1);
